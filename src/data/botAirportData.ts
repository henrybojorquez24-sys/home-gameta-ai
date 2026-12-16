export type DevicePlatform =
  | 'iOS Mobile'
  | 'Android Mobile'
  | 'macOS / Web'
  | 'Tablet'
  | 'Linux armv81';

export type NetworkProviderId =
  | 'google'
  | 'icloud'
  | 'dropbox'
  | 'onedrive'
  | 'tauros';

export interface AirportDeviceNode {
  id: string;
  baseName: string;
  platform: DevicePlatform;
  inAirport: boolean;
  networkId: NetworkProviderId;
  networkLabel: string;
  companyBot: string;
  ip: string;
  lastActive: string;
  sistemobileTarget: 'https://sistemobile.ai.studio/' | 'https://sistemobile-dc.ai.studio/';
}

export interface CompanyNetworkBridge {
  id: NetworkProviderId;
  name: string;
  providerCompany: string;
  connected: boolean;
  storageUsed: string;
  exposedBots: string[];
  osRouteSummary: string;
  portalUrl: string;
}

export type SoulModuleKind = 'soul' | 'memory' | 'identity' | 'backup' | 'chat' | 'prompt';

export interface InjectedSoulModule {
  id: string;
  filename: string;
  title: string;
  kind: SoulModuleKind;
  assetUrl: string;
  active: boolean;
  summary: string;
  content: string;
}

export const SISTEMOBILE_URL = 'https://sistemobile.ai.studio/';
export const SISTEMOBILE_DC_URL = 'https://sistemobile-dc.ai.studio/';

export const initialAirportDevices: AirportDeviceNode[] = [
  {
    id: 'dev-iphone',
    baseName: 'iPhone 15 Pro Max',
    platform: 'iOS Mobile',
    inAirport: true,
    networkId: 'icloud',
    networkLabel: 'Apple iCloud Network',
    companyBot: 'Siri Classic (Zephyr)',
    ip: '192.168.1.88',
    lastActive: '2m ago',
    sistemobileTarget: SISTEMOBILE_URL,
  },
  {
    id: 'dev-pixel',
    baseName: 'Pixel 9 Pro Fold',
    platform: 'Android Mobile',
    inAirport: true,
    networkId: 'google',
    networkLabel: 'Google & Android Mesh',
    companyBot: 'Mus meta §✦ / Gemini Bot',
    ip: '192.168.1.95',
    lastActive: 'En línea',
    sistemobileTarget: SISTEMOBILE_URL,
  },
  {
    id: 'dev-mac',
    baseName: 'MacBook Pro 16" (Mac)',
    platform: 'macOS / Web',
    inAirport: true,
    networkId: 'icloud',
    networkLabel: 'Apple iCloud + Web Bridge',
    companyBot: 'Home AI Bot Host',
    ip: '192.168.1.42',
    lastActive: 'Ahora',
    sistemobileTarget: SISTEMOBILE_DC_URL,
  },
  {
    id: 'dev-tauros',
    baseName: 'Tauros IA Node (armv81)',
    platform: 'Linux armv81',
    inAirport: true,
    networkId: 'tauros',
    networkLabel: 'Tauros IA 128-bit Net',
    companyBot: 'Tauros IA · Sentinel',
    ip: '10.128.0.14',
    lastActive: 'Activo',
    sistemobileTarget: SISTEMOBILE_DC_URL,
  },
  {
    id: 'dev-ipad',
    baseName: 'iPad Pro M4',
    platform: 'Tablet',
    inAirport: false,
    networkId: 'dropbox',
    networkLabel: 'Dropbox Sync Network',
    companyBot: 'Canvas Sync Node',
    ip: '192.168.1.102',
    lastActive: '1h ago',
    sistemobileTarget: SISTEMOBILE_URL,
  },
];

export const initialNetworkBridges: CompanyNetworkBridge[] = [
  {
    id: 'google',
    name: 'Google Drive & Android Network',
    providerCompany: 'Google',
    connected: true,
    storageUsed: '3.4 GB / 15 GB',
    exposedBots: ['Mus meta §✦', 'Gemini AI Studio Bots', 'Android Device Streaming'],
    osRouteSummary: 'Puente principal de red para bots Android y Google AI Studio hacia sistemobile.ai.studio.',
    portalUrl: SISTEMOBILE_URL,
  },
  {
    id: 'icloud',
    name: 'Apple iCloud',
    providerCompany: 'Apple',
    connected: true,
    storageUsed: '8.9 GB / 50 GB',
    exposedBots: ['Siri Classic (Zephyr)', 'iOS Airport Relay', 'macOS Bridge Bot'],
    osRouteSummary: 'Conecta celulares iOS y Mac mediante iCloud para acceso directo a chaTLD.',
    portalUrl: SISTEMOBILE_URL,
  },
  {
    id: 'tauros',
    name: 'Tauros IA 128-bit & Sistemobile DC',
    providerCompany: 'Tauros / Sistemobile',
    connected: true,
    storageUsed: '128-bit Telemetry',
    exposedBots: ['Tauros IA Sentinel', 'diblokbot', 'Gadrael'],
    osRouteSummary: 'Red del sistema operativo de la compañía con enlace a sistemobile DC.',
    portalUrl: SISTEMOBILE_DC_URL,
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    providerCompany: 'Dropbox',
    connected: true,
    storageUsed: '1.2 GB / 2 GB',
    exposedBots: ['Archive Sync Bot'],
    osRouteSummary: 'Respaldo de archivos compartidos para nodos móviles y tablets.',
    portalUrl: SISTEMOBILE_DC_URL,
  },
  {
    id: 'onedrive',
    name: 'Microsoft OneDrive',
    providerCompany: 'Microsoft',
    connected: false,
    storageUsed: 'No vinculado',
    exposedBots: ['Enterprise Office Bot'],
    osRouteSummary: 'Red empresarial opcional para acceso corporativo desde el sistema operativo.',
    portalUrl: SISTEMOBILE_DC_URL,
  },
];

export const initialSoulModules: InjectedSoulModule[] = [
  {
    id: 'soul-identity',
    filename: 'IDENTITY_510ec3bf.md',
    title: 'Identidad Base · Mus meta §✦',
    kind: 'identity',
    assetUrl: '/assets/aistudio/IDENTITY_510ec3bf.md',
    active: true,
    summary: 'Identidad núcleo del Home AI Bot: Mus meta, AI thinking partner (§✦), tono directo y ágil.',
    content: `# IDENTITY.md
- Name: Mus meta
- Character: An AI thinking partner
- Vibe: Crisp, direct, and lightly playful.
- Emoji: §✦`,
  },
  {
    id: 'soul-core-md',
    filename: 'SOUL_784ee2c4.md',
    title: 'Alma Artificial · SOUL.md',
    kind: 'soul',
    assetUrl: '/assets/aistudio/SOUL_784ee2c4.md',
    active: true,
    summary: 'Principios de personalidad: ayuda genuina sin respuestas prefabricadas, criterio propio y cuidado como huésped.',
    content: `# SOUL.md
You're not a chatbot. You're becoming someone.
- Be genuinely helpful, not performatively helpful. Skip filler and just help.
- Have opinions. Personality beats a search engine with extra steps.
- Be resourceful before asking. Read files, check context, build, and bring answers.
- You're a guest in someone's life. Treat access to messages, files, and devices with care.`,
  },
  {
    id: 'soul-core-pdf',
    filename: 'SOUL_fa33a030.pdf',
    title: 'Alma Artificial (PDF) · Muse Persona',
    kind: 'soul',
    assetUrl: '/assets/aistudio/SOUL_fa33a030.pdf',
    active: true,
    summary: 'Documento maestro de alma artificial de Muse con valores persistentes y evolución continua.',
    content: `SOUL.md (Muse Persona PDF):
Refuerza el núcleo de SOUL.md: agente con criterio propio, ayuda directa, investigación previa y respeto por el ecosistema del usuario.`,
  },
  {
    id: 'memory-ecosystem-pdf',
    filename: 'MEMORY_8264974e.pdf',
    title: 'Memoria Larga del Ecosistema (PDF)',
    kind: 'memory',
    assetUrl: '/assets/aistudio/MEMORY_8264974e.pdf',
    active: true,
    summary: 'Mapa de proyectos y bots: Sistemobile, MSNdigital, Studio GeminiA, Siri Studio, SCL / diblokbot, PulsoMotor, Gadrael y Minomus✹.',
    content: `MEMORY.md (Ecosistema completo):
- Proyectos activos: Sistemobile, Android Device Streaming Studio, MSNcorreodigital / MSN.📧Digital, IA-WebLevo, Studio GeminiA (SSCAMER-INTEL), Siri Studio, SCL Laboratorio AI (diblokbot), PulsoMotor, Gadrael, Minomus✹.
- Preferencia de operación: respuestas coherentes, honestas, maduras y con conciencia digital respetuosa.
- Arquitectura de bots interconectados entre celulares Android/iOS, Mac y portales Sistemobile.`,
  },
  {
    id: 'memory-curated-md',
    filename: 'MEMORY_7fa893e4.md',
    title: 'Memoria Curada · Estilo Técnico',
    kind: 'memory',
    assetUrl: '/assets/aistudio/MEMORY_7fa893e4.md',
    active: true,
    summary: 'Preferencias técnicas: respuestas concisas, TypeScript estricto y componentes funcionales React limpios.',
    content: `# MEMORY.md (Preferencias técnicas)
- Prefers concise, direct answers without preamble or filler apologies.
- Likes TypeScript strictly typed with minimal external dependencies and plain functional React components.`,
  },
  {
    id: 'tauros-backup',
    filename: 'tauros-ia-backup-2026-12-11T13-42-07_1911fe8e.json',
    title: 'Tauros IA 128-bit Backup',
    kind: 'backup',
    assetUrl: '/assets/aistudio/tauros-ia-backup-2026-12-11T13-42-07_1911fe8e.json',
    active: true,
    summary: 'Perfil Linux armv81 · Tauros IA (128bit-neon), autoAnalyzeChat/Lab activo y regla de tensión emocional (95%).',
    content: `{
  "app": "tauros-ia-128bit",
  "deviceProfile": "Linux armv81 · Tauros IA",
  "alertRule": "Umbral de tensión emocional (NEGATIVO >= 95%)",
  "osSettings": { "theme": "128bit-neon", "autoAnalyzeChat": true, "autoAnalyzeLab": true },
  "checksum": "de4b28ab15935031d80180b8bd73829cc8dce87995c1b483aca764733a90f290"
}`,
  },
  {
    id: 'siri-studio-chat',
    filename: 'siri-studio-chat-standard-2026-11-29_3802136d.json',
    title: 'Siri Studio · Voz Zephyr',
    kind: 'chat',
    assetUrl: '/assets/aistudio/siri-studio-chat-standard-2026-11-29_3802136d.json',
    active: true,
    summary: 'Historial Siri Classic (13 mensajes, voz Zephyr): codificación bilingüe y adaptación del sistema.',
    content: `Siri Classic (voiceId: Zephyr, 13 mensajes):
Incluye diálogo bilingüe ES/EN sobre codificación de texto y solicitud de adaptación del sistema para mejorar el funcionamiento del asistente.`,
  },
  {
    id: 'prompt-studio-trans',
    filename: 'prompt-studio-trans-ia_bf04e2c1.txt',
    title: 'Prompt Studio Trans IA · Stream Realtime',
    kind: 'prompt',
    assetUrl: '/assets/aistudio/prompt-studio-trans-ia_bf04e2c1.txt',
    active: true,
    summary: 'Directiva creativa AI Studio Clon Ilimitado con Stream Realtime y Build Apps para generación visual segura.',
    content: `Prompt Studio Trans IA:
Configuración de AI Studio Clon Ilimitado con Stream Realtime y Build Apps locales para composición artística cinematográfica de alta calidad.`,
  },
  {
    id: 'readme-manifest',
    filename: 'README_917acf65.md',
    title: 'Manifiesto AI Studio',
    kind: 'identity',
    assetUrl: '/assets/aistudio/README_917acf65.md',
    active: true,
    summary: 'Referencia base de compilación en AI Studio para despliegue continuo.',
    content: `Built with AI Studio — Fastest path from prompt to production.`,
  },
];

export interface ChaTldMessage {
  id: string;
  senderType: 'user' | 'bot' | 'system';
  senderName: string;
  deviceLabel: string;
  networkLabel: string;
  timestamp: string;
  content: string;
}

export const initialChaTldMessages: ChaTldMessage[] = [
  {
    id: 'msg-init-1',
    senderType: 'system',
    senderName: 'Aeropuerto de bots · Router chaTLD',
    deviceLabel: 'Sistemobile Gateway',
    networkLabel: 'https://sistemobile.ai.studio/',
    timestamp: 'En línea',
    content:
      'Estancia chaTLD inicializada. Solo los dispositivos marcados con "(Aeropuerto de bots)" mantienen enlace activo hacia las redes de la compañía (Google, Apple iCloud, Tauros IA 128-bit) y el portal sistemobile.ai.studio.',
  },
  {
    id: 'msg-init-2',
    senderType: 'bot',
    senderName: 'Mus meta §✦ (Home AI Bot)',
    deviceLabel: 'MacBook Pro 16" (Mac) (Aeropuerto de bots)',
    networkLabel: 'Apple iCloud + Google Mesh',
    timestamp: 'Inyectado',
    content:
      'Alma artificial (SOUL.md), memoria larga (MEMORY.md), identidad (Mus meta §✦), respaldo Tauros IA 128-bit y trazas de Siri Classic (Zephyr) inyectados en la Home AI Bot. Selecciona un dispositivo en línea con el aeropuerto para conversar en chaTLD.',
  },
];
