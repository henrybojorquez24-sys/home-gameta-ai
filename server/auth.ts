import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';

export type ProfileProvider = 'sistemobile' | 'google';

export interface StoredUserRecord {
  id: string;
  msnEmail: string;
  wwsmobilePhone: string;
  googleEmail: string;
  simusaHandle: string;
  displayName: string;
  bio: string;
  provider: ProfileProvider;
  passwordHash: string | null;
  hasPassword: boolean;
  registeredAt: string;
  verifiedViaWwsmobile: boolean;
}

export interface PendingRegistration {
  id: string;
  msnEmail: string;
  wwsmobilePhone: string;
  codeHash: string;
  attempts: number;
  expiresAt: number;
  createdAt: string;
}

interface AuthStoreData {
  users: StoredUserRecord[];
  pending: PendingRegistration[];
}

export interface SanitizedUser {
  id: string;
  msnEmail: string;
  wwsmobilePhone: string;
  googleEmail: string;
  simusaHandle: string;
  displayName: string;
  bio: string;
  provider: ProfileProvider;
  hasPassword: boolean;
  registeredAt: string;
  verifiedViaWwsmobile: boolean;
}

export interface AuthenticatedRequest extends Request {
  authUser?: StoredUserRecord;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.resolve(DATA_DIR, 'auth-store.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const CODE_TTL_MS = 1000 * 60 * 15; // 15 minutes
const MAX_CODE_ATTEMPTS = 5;

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const revokedTokenHashes = new Set<string>();

function ensureStore(): AuthStoreData {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_FILE)) {
      const empty: AuthStoreData = { users: [], pending: [] };
      fs.writeFileSync(STORE_FILE, JSON.stringify(empty, null, 2), { mode: 0o600 });
      return empty;
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AuthStoreData>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      pending: Array.isArray(parsed.pending) ? parsed.pending : [],
    };
  } catch {
    return { users: [], pending: [] };
  }
}

function saveStore(data: AuthStoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const now = Date.now();
  const pruned: AuthStoreData = {
    users: data.users,
    pending: data.pending.filter((item) => item.expiresAt > now),
  };
  fs.writeFileSync(STORE_FILE, JSON.stringify(pruned, null, 2), { mode: 0o600 });
}

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(secret, salt, keyBuf.length);
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: userId,
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): string | null {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  if (revokedTokenHashes.has(tokenHash)) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    if (!decoded.sub || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.sub;
  } catch {
    return null;
  }
}

export function sanitizeUser(user: StoredUserRecord): SanitizedUser {
  return {
    id: user.id,
    msnEmail: user.msnEmail,
    wwsmobilePhone: user.wwsmobilePhone,
    googleEmail: user.googleEmail,
    simusaHandle: user.simusaHandle,
    displayName: user.displayName,
    bio: user.bio,
    provider: user.provider,
    hasPassword: user.hasPassword,
    registeredAt: user.registeredAt,
    verifiedViaWwsmobile: user.verifiedViaWwsmobile,
  };
}

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d+]/g, '').trim();
}

function deriveDefaultHandle(msnEmail: string): string {
  const local = msnEmail.split('@')[0]?.replace(/[^a-z0-9._-]/gi, '') || 'usuario';
  return `${local}@SIMusa.ai`;
}

function deriveDefaultName(msnEmail: string): string {
  const local = msnEmail.split('@')[0] || 'Usuario';
  return local
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

async function dispatchWwsmobileWebhook(
  phone: string,
  msnEmail: string,
  code: string
): Promise<'webhook' | 'bridge'> {
  const rawUrl = process.env.WWSMOBILE_WEBHOOK_URL?.trim();
  if (!rawUrl) return 'bridge';

  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.protocol !== 'https:' ||
      parsed.hostname !== 'wwsmobile.ai.studio'
    ) {
      return 'bridge';
    }
    const resp = await fetch(parsed.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        msnEmail,
        code,
        message: `Home-Gameta AI: tu contraseña de 4 dígitos es ${code}`,
      }),
      signal: AbortSignal.timeout(4000),
    });
    return resp.ok ? 'webhook' : 'bridge';
  } catch {
    return 'bridge';
  }
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesión no iniciada o token ausente.' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  const userId = verifySessionToken(token);
  if (!userId) {
    res.status(401).json({ error: 'Tu sesión expiró. Inicia sesión nuevamente.' });
    return;
  }

  const store = ensureStore();
  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    res.status(401).json({ error: 'Usuario no encontrado en la sesión actual.' });
    return;
  }

  req.authUser = user;
  next();
}

export function handleAuthStatus(_req: Request, res: Response): void {
  const store = ensureStore();
  res.json({
    hasAnyRegisteredUser: store.users.length > 0,
  });
}

export async function handleRegisterRequest(req: Request, res: Response): Promise<void> {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const rawEmail = typeof body.msnEmail === 'string' ? body.msnEmail : '';
  const rawPhone = typeof body.wwsmobilePhone === 'string' ? body.wwsmobilePhone : '';

  const msnEmail = normalizeEmail(rawEmail);
  const wwsmobilePhone = normalizePhone(rawPhone);

  if (!msnEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(msnEmail)) {
    res.status(400).json({
      error: 'Ingresa un correo válido de msn-correodigital (ejemplo: nombre@msndigital.com).',
    });
    return;
  }

  const digitCount = wwsmobilePhone.replace(/\D/g, '').length;
  if (digitCount < 7 || digitCount > 15) {
    res.status(400).json({
      error: 'Ingresa un número telefónico válido registrado en wwsmobile (7 a 15 dígitos).',
    });
    return;
  }

  const store = ensureStore();
  const existing = store.users.find(
    (u) => u.msnEmail === msnEmail || u.wwsmobilePhone === wwsmobilePhone
  );
  if (existing) {
    res.status(409).json({
      error:
        'Esta cuenta ya completó su registro inicial. Inicia sesión con tu correo/identificador y tu contraseña registrada.',
    });
    return;
  }

  const code = crypto.randomInt(1000, 10000).toString();
  const pendingId = crypto.randomUUID();
  const now = Date.now();

  const filteredPending = store.pending.filter(
    (p) => p.msnEmail !== msnEmail && p.wwsmobilePhone !== wwsmobilePhone && p.expiresAt > now
  );
  filteredPending.push({
    id: pendingId,
    msnEmail,
    wwsmobilePhone,
    codeHash: hashSecret(code),
    attempts: 0,
    expiresAt: now + CODE_TTL_MS,
    createdAt: new Date(now).toISOString(),
  });

  saveStore({ users: store.users, pending: filteredPending });

  const deliveryMode = await dispatchWwsmobileWebhook(wwsmobilePhone, msnEmail, code);

  res.json({
    pendingId,
    msnEmail,
    wwsmobilePhone,
    deliveryMode,
    wwsmobileCodeNotice: deliveryMode === 'bridge' ? code : undefined,
    expiresInMinutes: 15,
  });
}

export function handleVerifyRegistration(req: Request, res: Response): void {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const pendingId = typeof body.pendingId === 'string' ? body.pendingId.trim() : '';
  const code = typeof body.code === 'string' ? body.code.trim() : '';

  if (!pendingId || !/^\d{4}$/.test(code)) {
    res.status(400).json({
      error: 'Ingresa la contraseña de 4 dígitos enviada para confirmar tu registro.',
    });
    return;
  }

  const store = ensureStore();
  const idx = store.pending.findIndex((p) => p.id === pendingId);
  if (idx === -1) {
    res.status(404).json({
      error: 'El registro pendiente expiró o no existe. Solicita un nuevo código de 4 dígitos.',
    });
    return;
  }

  const pending = store.pending[idx];
  if (pending.expiresAt < Date.now()) {
    store.pending.splice(idx, 1);
    saveStore(store);
    res.status(410).json({
      error: 'El código de 4 dígitos expiró. Envía el registro nuevamente.',
    });
    return;
  }

  if (pending.attempts >= MAX_CODE_ATTEMPTS) {
    store.pending.splice(idx, 1);
    saveStore(store);
    res.status(429).json({
      error: 'Demasiados intentos fallidos. Solicita un nuevo código de 4 dígitos.',
    });
    return;
  }

  if (!verifySecret(code, pending.codeHash)) {
    pending.attempts += 1;
    saveStore(store);
    res.status(401).json({
      error: 'El código de 4 dígitos no coincide. Verifica el mensaje de wwsmobile.',
    });
    return;
  }

  const duplicate = store.users.find(
    (u) => u.msnEmail === pending.msnEmail || u.wwsmobilePhone === pending.wwsmobilePhone
  );
  if (duplicate) {
    store.pending.splice(idx, 1);
    saveStore(store);
    res.status(409).json({
      error: 'Este correo o número ya está registrado. Inicia sesión con tu contraseña.',
    });
    return;
  }

  const newUser: StoredUserRecord = {
    id: crypto.randomUUID(),
    msnEmail: pending.msnEmail,
    wwsmobilePhone: pending.wwsmobilePhone,
    googleEmail: '',
    simusaHandle: deriveDefaultHandle(pending.msnEmail),
    displayName: deriveDefaultName(pending.msnEmail),
    bio: 'Conectado a Sistemobile, Aeropuerto de bots y chaTLD',
    provider: 'sistemobile',
    passwordHash: null,
    hasPassword: false,
    registeredAt: new Date().toISOString(),
    verifiedViaWwsmobile: true,
  };

  store.pending.splice(idx, 1);
  store.users.push(newUser);
  saveStore(store);

  const token = createSessionToken(newUser.id);
  res.json({
    token,
    user: sanitizeUser(newUser),
  });
}

export function handleLogin(req: Request, res: Response): void {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const rawIdentifier = typeof body.identifier === 'string' ? body.identifier.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!rawIdentifier || !password) {
    res.status(400).json({
      error: 'Ingresa tu cuenta (Correo de Google o nombre@SIMusa.ai) y tu contraseña.',
    });
    return;
  }

  const normalized = rawIdentifier.toLowerCase();
  const store = ensureStore();
  const user = store.users.find(
    (u) =>
      (u.googleEmail && u.googleEmail.toLowerCase() === normalized) ||
      u.simusaHandle.toLowerCase() === normalized ||
      u.msnEmail.toLowerCase() === normalized
  );

  if (!user) {
    res.status(401).json({
      error: 'No encontramos ninguna cuenta registrada con ese correo o identificador.',
    });
    return;
  }

  if (!user.passwordHash || !user.hasPassword) {
    res.status(403).json({
      error:
        'Esta cuenta aún no tiene una contraseña de acceso registrada en su perfil.',
    });
    return;
  }

  if (!verifySecret(password, user.passwordHash)) {
    res.status(401).json({
      error: 'Contraseña incorrecta. Verifica tu contraseña registrada en tu perfil.',
    });
    return;
  }

  const token = createSessionToken(user.id);
  res.json({
    token,
    user: sanitizeUser(user),
  });
}

export function handleLogout(req: Request, res: Response): void {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    if (token) {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      revokedTokenHashes.add(tokenHash);
    }
  }
  res.json({ ok: true });
}

export function handleGetMe(req: AuthenticatedRequest, res: Response): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Sesión no válida.' });
    return;
  }
  res.json({ user: sanitizeUser(req.authUser) });
}

export function handleUpdateProfile(req: AuthenticatedRequest, res: Response): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Sesión no válida.' });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const store = ensureStore();
  const user = store.users.find((u) => u.id === req.authUser?.id);
  if (!user) {
    res.status(404).json({ error: 'Usuario no encontrado.' });
    return;
  }

  if (typeof body.displayName === 'string' && body.displayName.trim()) {
    user.displayName = body.displayName.trim().slice(0, 80);
  }
  if (typeof body.googleEmail === 'string') {
    const candidate = normalizeEmail(body.googleEmail);
    if (candidate && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate)) {
      res.status(400).json({ error: 'El correo de Google no tiene un formato válido.' });
      return;
    }
    if (
      candidate &&
      store.users.some((u) => u.id !== user.id && u.googleEmail.toLowerCase() === candidate)
    ) {
      res.status(409).json({ error: 'Ese correo de Google ya pertenece a otra cuenta.' });
      return;
    }
    user.googleEmail = candidate;
  }
  if (typeof body.simusaHandle === 'string' && body.simusaHandle.trim()) {
    const rawHandle = body.simusaHandle.trim();
    const formatted = rawHandle.includes('@') ? rawHandle : `${rawHandle}@SIMusa.ai`;
    if (
      store.users.some(
        (u) => u.id !== user.id && u.simusaHandle.toLowerCase() === formatted.toLowerCase()
      )
    ) {
      res.status(409).json({ error: 'Ese identificador @SIMusa.ai ya está en uso.' });
      return;
    }
    user.simusaHandle = formatted.slice(0, 80);
  }
  if (typeof body.bio === 'string') {
    user.bio = body.bio.trim().slice(0, 180);
  }
  if (body.provider === 'sistemobile' || body.provider === 'google') {
    user.provider = body.provider;
  }

  saveStore(store);
  res.json({ user: sanitizeUser(user) });
}

export function handleSetPassword(req: AuthenticatedRequest, res: Response): void {
  if (!req.authUser) {
    res.status(401).json({ error: 'Sesión no válida.' });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const password = typeof body.password === 'string' ? body.password : '';

  if (password.length < 6 || password.length > 128) {
    res.status(400).json({
      error: 'La contraseña de acceso debe tener entre 6 y 128 caracteres.',
    });
    return;
  }

  const store = ensureStore();
  const user = store.users.find((u) => u.id === req.authUser?.id);
  if (!user) {
    res.status(404).json({ error: 'Usuario no encontrado.' });
    return;
  }

  user.passwordHash = hashSecret(password);
  user.hasPassword = true;
  saveStore(store);

  res.json({
    ok: true,
    user: sanitizeUser(user),
  });
}
