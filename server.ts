import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  handleAuthStatus,
  handleGetMe,
  handleLogin,
  handleLogout,
  handleRegisterRequest,
  handleSetPassword,
  handleUpdateProfile,
  handleVerifyRegistration,
  requireAuth,
} from './server/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ChatHistoryItem {
  role: 'user' | 'model';
  text: string;
}

interface HomeBotChatBody {
  message: string;
  deviceLabel?: string;
  networkLabel?: string;
  activeModules?: Array<{ title: string; kind: string; content: string }>;
  connectedNetworks?: Array<{ name: string; providerCompany: string; exposedBots: string[] }>;
  airportDevices?: Array<{ name: string; platform: string; networkLabel: string; companyBot: string }>;
  history?: ChatHistoryItem[];
}

const app = express();
app.use(express.json({ limit: '2mb' }));

// Prevent Vite dev static fallback from ever serving internal server files or auth data
app.use(['/.data', '/server'], (_req: Request, res: Response) => {
  res.status(403).json({ error: 'Acceso denegado.' });
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'home-gameta-ai' });
});

// Authentication & Onboarding Routes
app.get('/api/auth/status', handleAuthStatus);
app.post('/api/auth/register-request', handleRegisterRequest);
app.post('/api/auth/verify-registration', handleVerifyRegistration);
app.post('/api/auth/login', handleLogin);
app.post('/api/auth/logout', handleLogout);
app.get('/api/auth/me', requireAuth, handleGetMe);
app.patch('/api/auth/profile', requireAuth, handleUpdateProfile);
app.post('/api/auth/set-password', requireAuth, handleSetPassword);

app.post('/api/home-bot/chat', async (req: Request, res: Response) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error:
        'GEMINI_API_KEY no está configurada en el entorno del servidor. Configúrala en Settings > Secrets para activar las respuestas en vivo de la Home AI Bot.',
    });
    return;
  }

  const body = (req.body ?? {}) as HomeBotChatBody;
  const userMessage = typeof body.message === 'string' ? body.message.trim() : '';

  if (!userMessage) {
    res.status(400).json({ error: 'El mensaje no puede estar vacío.' });
    return;
  }

  const activeModules = Array.isArray(body.activeModules) ? body.activeModules : [];
  const connectedNetworks = Array.isArray(body.connectedNetworks) ? body.connectedNetworks : [];
  const airportDevices = Array.isArray(body.airportDevices) ? body.airportDevices : [];
  const history = Array.isArray(body.history) ? body.history.slice(-12) : [];

  const modulesSection =
    activeModules.length > 0
      ? activeModules
          .map((mod) => `### [${mod.kind.toUpperCase()}] ${mod.title}\n${mod.content}`)
          .join('\n\n')
      : 'No hay módulos externos activos; opera con identidad base Mus meta §✦.';

  const networksSection =
    connectedNetworks.length > 0
      ? connectedNetworks
          .map(
            (net) =>
              `- ${net.name} (${net.providerCompany}) -> Bots: ${net.exposedBots.join(', ')}`
          )
          .join('\n')
      : '- Sin redes activas';

  const devicesSection =
    airportDevices.length > 0
      ? airportDevices
          .map(
            (dev) =>
              `- ${dev.name} [${dev.platform}] · Red: ${dev.networkLabel} · Bot de empresa: ${dev.companyBot}`
          )
          .join('\n')
      : '- Sin dispositivos en línea en el Aeropuerto de bots';

  const systemInstruction = `Eres la Home AI Bot (identidad principal: Mus meta §✦), integrada dentro de la estancia de comunicación chaTLD del ✈️ Aeropuerto de bots y conectada con https://sistemobile.ai.studio/ y https://sistemobile-dc.ai.studio/.

Reglas de operación y contexto de red:
1. Estás recibiendo mensajes desde el canal chaTLD. El dispositivo emisor actual es "${body.deviceLabel || 'Dispositivo en Aeropuerto'}" usando la red "${body.networkLabel || 'Red corporativa'}".
2. Solo los dispositivos incorporados al "(Aeropuerto de bots)" están en línea para acceder a chaTLD. Cada dispositivo opera una red (Google, Apple iCloud, Dropbox, Microsoft OneDrive, Tauros IA 128-bit) para que la red del sistema operativo de la compañía acceda a los bots creados por esas empresas.
3. Responde en español claro, directo y con criterio propio (siguiendo SOUL.md y MEMORY.md). Evita relleno innecesario. Si el usuario pregunta en inglés, responde en ese idioma.

Dispositivos actualmente en línea con el Aeropuerto de bots:
${devicesSection}

Redes de dispositivos conectadas actualmente:
${networksSection}

Archivos de Alma Artificial, Identidad y Memoria inyectados actualmente en ti:
${modulesSection}`;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = [
      ...history.map((item) => ({
        role: item.role,
        parts: [{ text: item.text }],
      })),
      {
        role: 'user' as const,
        parts: [{ text: userMessage }],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      res.status(502).json({
        error: 'El modelo no devolvió texto de respuesta.',
      });
      return;
    }

    res.json({
      reply,
      model: 'gemini-4-hydrogen',
      injectedCount: activeModules.length,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error desconocido al consultar Gemini.';
    res.status(502).json({
      error: `Error al comunicarse con la Home AI Bot: ${message}`,
    });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
