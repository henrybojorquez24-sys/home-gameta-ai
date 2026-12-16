import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';

export interface AuthUserSession {
  id: string;
  msnEmail: string;
  wwsmobilePhone: string;
  googleEmail: string;
  simusaHandle: string;
  displayName: string;
  bio: string;
  provider: 'sistemobile' | 'google';
  hasPassword: boolean;
  registeredAt: string;
  verifiedViaWwsmobile: boolean;
}

interface AuthGateViewProps {
  initialMode: 'new-registration' | 'returning-login';
  onAuthenticated: (payload: {
    token: string;
    user: AuthUserSession;
    isFirstRegistration: boolean;
  }) => void;
}

const WWSMOBILE_URL = 'https://wwsmobile.ai.studio/';

export const AuthGateView: React.FC<AuthGateViewProps> = ({
  initialMode,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'new-registration' | 'returning-login'>(initialMode);

  // New-user 1-time registration state
  const [msnEmail, setMsnEmail] = useState<string>('');
  const [wwsmobilePhone, setWwsmobilePhone] = useState<string>('');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [deliveryMode, setDeliveryMode] = useState<'webhook' | 'bridge'>('bridge');
  const [wwsmobileCodeNotice, setWwsmobileCodeNotice] = useState<string | null>(null);
  const [fourDigitCode, setFourDigitCode] = useState<string>('');

  // Returning user login state
  const [loginIdentifier, setLoginIdentifier] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [showLoginPassword, setShowLoginPassword] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRequestRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/register-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          msnEmail: msnEmail.trim(),
          wwsmobilePhone: wwsmobilePhone.trim(),
        }),
      });
      const data = (await res.json()) as {
        pendingId?: string;
        deliveryMode?: 'webhook' | 'bridge';
        wwsmobileCodeNotice?: string;
        error?: string;
      };

      if (!res.ok || !data.pendingId) {
        throw new Error(data.error || 'No se pudo enviar el registro.');
      }

      setPendingId(data.pendingId);
      setDeliveryMode(data.deliveryMode ?? 'bridge');
      setWwsmobileCodeNotice(data.wwsmobileCodeNotice ?? null);
      setFourDigitCode('');
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al enviar la solicitud de registro.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmFourDigits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !pendingId) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/verify-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pendingId,
          code: fourDigitCode.trim(),
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthUserSession;
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'No se pudo validar la contraseña de 4 dígitos.');
      }

      onAuthenticated({
        token: data.token,
        user: data.user,
        isFirstRegistration: true,
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error al confirmar el código de 4 dígitos.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturningLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: loginIdentifier.trim(),
          password: loginPassword,
        }),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: AuthUserSession;
        error?: string;
      };

      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'No se pudo iniciar sesión.');
      }

      onAuthenticated({
        token: data.token,
        user: data.user,
        isFirstRegistration: false,
      });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al iniciar sesión.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md bg-[#090814]/90 backdrop-blur-xl border border-purple-500/35 rounded-2xl shadow-2xl shadow-purple-950/60 overflow-hidden">
        {/* Top Brand Header */}
        <div className="p-6 border-b border-neutral-800/80 space-y-3">
          <div className="flex flex-col items-center text-center gap-2">
            <img
              src="/assets/aistudio/1000012446_1_eure_028b95ab.png"
              alt="Logo Home-Gameta AI"
              className="w-28 h-28 object-contain"
            />
            <div>
              <h1 className="text-lg font-bold tracking-tight text-neutral-100">
                Home-Gameta AI
              </h1>
              <p className="text-[11px] text-cyan-300 font-mono">
                {mode === 'new-registration'
                  ? 'Registro inicial único · msn-correodigital & wwsmobile'
                  : 'Inicio de sesión · Cuenta registrada'}
              </p>
            </div>
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed">
            {mode === 'new-registration'
              ? 'Para entrar por primera vez a Home-Gameta AI, ingresa tu correo de msn-correodigital y tu número registrado en wwsmobile. Esta pantalla aparece solo una vez para usuarios nuevos.'
              : 'Ingresa con tu Correo de Google / Cuenta o tu Identificador Sistema Musa AI (nombre@SIMusa.ai) y la contraseña registrada en tu perfil.'}
          </p>
        </div>

        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-700/70 text-xs text-rose-200 leading-relaxed">
              {errorMsg}
            </div>
          )}

          {mode === 'new-registration' ? (
            !pendingId ? (
              <form onSubmit={handleRequestRegistration} className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-neutral-200 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Correo de msn-correodigital</span>
                  </span>
                  <input
                    type="email"
                    required
                    value={msnEmail}
                    onChange={(e) => setMsnEmail(e.target.value)}
                    placeholder="ejemplo@msndigital.com"
                    className="w-full px-3.5 py-2.5 bg-neutral-950/90 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-cyan-500"
                  />
                </label>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="wwsmobile-phone"
                      className="text-xs font-medium text-neutral-200 flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-purple-400" />
                      <span>Número registrado en wwsmobile</span>
                    </label>
                    <a
                      href={WWSMOBILE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1 underline underline-offset-2"
                    >
                      <span>Abrir wwsmobile</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <input
                    id="wwsmobile-phone"
                    type="tel"
                    required
                    value={wwsmobilePhone}
                    onChange={(e) => setWwsmobilePhone(e.target.value)}
                    placeholder="+52 55 0000 0000"
                    className="w-full px-3.5 py-2.5 bg-neutral-950/90 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800 text-[11px] text-neutral-400 leading-relaxed">
                  Al pulsar <strong className="text-neutral-200">Enviar registro</strong>, se generará un código de <strong className="text-cyan-300">4 dígitos</strong> para tu cuenta telefónica en{' '}
                  <a
                    href={WWSMOBILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-300 underline underline-offset-2"
                  >
                    wwsmobile.ai.studio
                  </a>
                  . Esos 4 dígitos serán tu contraseña inicial para entrar a tu perfil.
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-rose-600 via-purple-600 to-cyan-600 hover:brightness-110 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                >
                  <span>{isSubmitting ? 'Enviando registro...' : 'Enviar registro'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmFourDigits} className="space-y-4">
                <div className="p-3.5 rounded-xl bg-emerald-950/35 border border-emerald-700/50 space-y-2 text-xs">
                  <div className="font-semibold text-emerald-300 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    <span>Mensaje de 4 dígitos para wwsmobile</span>
                  </div>
                  <p className="text-[11px] text-neutral-300 leading-relaxed">
                    {deliveryMode === 'webhook' ? (
                      <>
                        Se envió el código de 4 dígitos por mensaje a tu cuenta registrada ({wwsmobilePhone}) en{' '}
                        <a
                          href={WWSMOBILE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-300 underline"
                        >
                          wwsmobile.ai.studio
                        </a>
                        .
                      </>
                    ) : (
                      <>
                        Bandeja de enlace para tu número <span className="font-mono text-neutral-100">{wwsmobilePhone}</span> en{' '}
                        <a
                          href={WWSMOBILE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-300 underline inline-flex items-center gap-1"
                        >
                          <span>wwsmobile.ai.studio</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        :
                      </>
                    )}
                  </p>

                  {wwsmobileCodeNotice && (
                    <div className="p-2.5 rounded-lg bg-neutral-950/90 border border-cyan-500/40 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-neutral-400">
                        Contraseña de 4 dígitos:
                      </span>
                      <span className="text-base font-bold font-mono tracking-[0.25em] text-cyan-300 tabular-nums">
                        {wwsmobileCodeNotice}
                      </span>
                    </div>
                  )}
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-neutral-200 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Ingresa la contraseña de 4 dígitos</span>
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={fourDigitCode}
                    onChange={(e) => setFourDigitCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="0000"
                    className="w-full px-4 py-3 bg-neutral-950/90 border border-neutral-800 rounded-xl text-center text-lg font-mono tracking-[0.4em] text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-cyan-500"
                  />
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingId(null);
                      setErrorMsg(null);
                    }}
                    className="px-3.5 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs text-neutral-300 transition-colors"
                  >
                    Corregir datos
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || fourDigitCode.length !== 4}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:brightness-110 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isSubmitting ? 'Verificando...' : 'Entrar a mi perfil'}</span>
                  </button>
                </div>
              </form>
            )
          ) : (
            <form onSubmit={handleReturningLogin} className="space-y-4">
              <div className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800 text-[11px] text-neutral-400 space-y-1">
                <div className="font-semibold text-neutral-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Acceso con cuenta y contraseña de perfil</span>
                </div>
                <p>
                  Usa tu <strong className="text-neutral-200">Correo de Google / Cuenta</strong> o tu{' '}
                  <strong className="text-cyan-300 font-mono">nombre@SIMusa.ai</strong> junto con la contraseña que registraste en tu perfil.
                </p>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-neutral-200 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-purple-400" />
                  <span>Correo de Google / Cuenta o nombre@SIMusa.ai</span>
                </span>
                <input
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  placeholder="correo@gmail.com o nombre@SIMusa.ai"
                  className="w-full px-3.5 py-2.5 bg-neutral-950/90 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-purple-500"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-neutral-200 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Contraseña registrada en tu perfil</span>
                </span>
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Tu contraseña de acceso"
                    className="w-full pl-3.5 pr-10 py-2.5 bg-neutral-950/90 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={showLoginPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-200"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 hover:brightness-110 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all"
              >
                <span>{isSubmitting ? 'Iniciando sesión...' : 'Iniciar sesión en Home-Gameta AI'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Switch Mode Footer */}
          <div className="pt-3 border-t border-neutral-800/80 text-center">
            {mode === 'new-registration' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('returning-login');
                  setErrorMsg(null);
                }}
                className="text-[11px] text-neutral-400 hover:text-cyan-300 transition-colors"
              >
                ¿Ya registraste tu cuenta? Iniciar sesión con Correo de Google o nombre@SIMusa.ai
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode('new-registration');
                  setPendingId(null);
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1.5 text-[11px] text-neutral-400 hover:text-cyan-300 transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>¿Usuario nuevo? Registrar correo msn-correodigital y wwsmobile</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
