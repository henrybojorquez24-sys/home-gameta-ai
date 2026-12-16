import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Camera,
  Check,
  CreditCard,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Network,
  Phone,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import { SISTEMOBILE_DC_URL, SISTEMOBILE_URL } from '../../data/botAirportData';
import type { AuthUserSession } from '../auth/AuthGateView';

export type ProfileProvider = 'sistemobile' | 'google';

export interface UserProfileData {
  provider: ProfileProvider;
  displayName: string;
  googleEmail: string;
  simusaHandle: string;
  bio: string;
  avatarDataUrl: string | null;
}

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  authToken: string;
  authUser: AuthUserSession;
  avatarDataUrl: string | null;
  onUpdateAvatar: (dataUrl: string | null) => void;
  onUserUpdated: (user: AuthUserSession) => void;
  userTier: 'free' | 'pro' | 'vip';
  onOpenSubscription: () => void;
  onSignOut: () => void;
  passwordWarningBeforeLogout?: boolean;
  airportDevicesCount: number;
  connectedNetworksCount: number;
  injectedModulesCount: number;
}

export function getProfileInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'HG';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

async function resizeImageToDataUrl(file: File, maxSize = 384): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Archivo de imagen vacío.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Formato de imagen no compatible.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

const WWSMOBILE_URL = 'https://wwsmobile.ai.studio/';
const CHATLDS_RBOT_URL = 'https://chatlds-ai-rbot.ai.studio/';

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  authToken,
  authUser,
  avatarDataUrl,
  onUpdateAvatar,
  onUserUpdated,
  userTier,
  onOpenSubscription,
  onSignOut,
  passwordWarningBeforeLogout = false,
  airportDevicesCount,
  connectedNetworksCount,
  injectedModulesCount,
}) => {
  const [provider, setProvider] = useState<ProfileProvider>(authUser.provider);
  const [displayName, setDisplayName] = useState<string>(authUser.displayName);
  const [googleEmail, setGoogleEmail] = useState<string>(authUser.googleEmail);
  const [simusaHandle, setSimusaHandle] = useState<string>(authUser.simusaHandle);
  const [bio, setBio] = useState<string>(authUser.bio);

  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState<boolean>(false);

  const [profileError, setProfileError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setProvider(authUser.provider);
      setDisplayName(authUser.displayName);
      setGoogleEmail(authUser.googleEmail);
      setSimusaHandle(authUser.simusaHandle);
      setBio(authUser.bio);
      setPhotoError(null);
      setProfileError(null);
      setPasswordError(null);
      setPasswordStatus(null);
      setSavedNotice(false);
    }
  }, [isOpen, authUser]);

  if (!isOpen) return null;

  const persistProfilePatch = async (patch: Partial<AuthUserSession>) => {
    setProfileError(null);
    setIsSavingProfile(true);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { user?: AuthUserSession; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error || 'No se pudo actualizar el perfil.');
      }
      onUserUpdated(data.user);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2200);
    } catch (err: unknown) {
      setProfileError(err instanceof Error ? err.message : 'Error al guardar perfil.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePickFromGallery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Selecciona una imagen válida desde tu galería (JPG, PNG o WebP).');
      return;
    }

    try {
      setPhotoError(null);
      const dataUrl = await resizeImageToDataUrl(file);
      onUpdateAvatar(dataUrl);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2200);
    } catch (err: unknown) {
      setPhotoError(
        err instanceof Error ? err.message : 'No se pudo cargar la foto desde la galería.'
      );
    }
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistProfilePatch({
      provider,
      displayName: displayName.trim() || 'Usuario Sistemobile',
      googleEmail: googleEmail.trim(),
      simusaHandle: simusaHandle.trim(),
      bio: bio.trim(),
    });
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordStatus(null);

    if (newPassword.length < 6) {
      setPasswordError('La contraseña de acceso debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Las contraseñas no coinciden.');
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await fetch('/api/auth/set-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ password: newPassword }),
      });
      const data = (await res.json()) as { user?: AuthUserSession; error?: string };
      if (!res.ok || !data.user) {
        throw new Error(data.error || 'No se pudo registrar la contraseña.');
      }
      onUserUpdated(data.user);
      setNewPassword('');
      setConfirmPassword('');
      setPasswordStatus(
        'Contraseña de acceso registrada. Ahora podrás entrar con tu Correo de Google o tu nombre@SIMusa.ai.'
      );
    } catch (err: unknown) {
      setPasswordError(
        err instanceof Error ? err.message : 'Error al guardar la contraseña de acceso.'
      );
    } finally {
      setIsSavingPassword(false);
    }
  };

  const initials = getProfileInitials(displayName || authUser.displayName);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Perfil de usuario Sistemobile y Google"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#090814]/95 border border-purple-500/35 rounded-2xl shadow-2xl shadow-purple-950/50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-neutral-800/90 flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="text-xs text-cyan-300 font-mono">
              {provider === 'google' ? 'Perfil de Google' : 'Cuenta Sistemobile'} · Home-Gameta AI
            </div>
            <h2 className="text-lg font-bold text-neutral-100 mt-0.5">
              Perfil del Usuario y Registros
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar perfil de usuario"
            className="p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1 text-xs">
          {passwordWarningBeforeLogout && !authUser.hasPassword && (
            <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-600/60 text-amber-200 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold">
                  Registra tu contraseña de acceso antes de cerrar sesión
                </div>
                <p className="text-[11px] text-amber-200/80">
                  Cuando cierres sesión aparecerá el cuadro de inicio de sesión para entrar con tu Correo de Google o tu nombre@SIMusa.ai y esta contraseña.
                </p>
              </div>
            </div>
          )}

          {/* Avatar + Gallery Upload */}
          <div className="p-4 rounded-xl bg-neutral-950/90 border border-neutral-800 flex flex-col sm:flex-row items-center gap-4">
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                aria-label="Cambiar foto de perfil desde la galería"
                className="group relative w-20 h-20 rounded-full overflow-hidden border-2 border-purple-400/70 hover:border-cyan-400 bg-gradient-to-tr from-rose-600 via-purple-600 to-cyan-500 flex items-center justify-center transition-colors"
              >
                {avatarDataUrl ? (
                  <img
                    src={avatarDataUrl}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-white tracking-tight">
                    {initials}
                  </span>
                )}
                <span className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </span>
              </button>
            </div>

            <div className="flex-1 text-center sm:text-left space-y-2">
              <div>
                <div className="text-sm font-semibold text-neutral-100">
                  {displayName || 'Usuario Sistemobile'}
                </div>
                <div className="text-[11px] text-cyan-300 font-mono">
                  {simusaHandle || authUser.simusaHandle}
                </div>
                <div className="text-[11px] text-neutral-400 mt-0.5">
                  {googleEmail || authUser.msnEmail}
                </div>
              </div>

              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handlePickFromGallery}
                className="hidden"
              />

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Cambiar foto en galería</span>
                </button>

                {avatarDataUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdateAvatar(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Quitar foto</span>
                  </button>
                )}
              </div>

              {photoError && (
                <div className="text-[11px] text-rose-400">{photoError}</div>
              )}
            </div>
          </div>

          {/* Registered Credentials Summary (msn-correodigital + wwsmobile) */}
          <div className="p-4 rounded-xl bg-neutral-950/90 border border-cyan-500/30 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-neutral-100 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Tus registros iniciales (Home-Gameta AI)</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-300">
                Confirmado con 4 dígitos en wwsmobile
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
              <div className="p-2.5 rounded-lg bg-neutral-900/90 border border-neutral-800 space-y-0.5">
                <div className="text-neutral-500 flex items-center gap-1">
                  <Mail className="w-3 h-3 text-cyan-400" />
                  <span>Correo msn-correodigital</span>
                </div>
                <div className="font-mono text-neutral-100 break-all">
                  {authUser.msnEmail}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-neutral-900/90 border border-neutral-800 space-y-0.5">
                <div className="text-neutral-500 flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3 text-purple-400" />
                    <span>Número wwsmobile</span>
                  </span>
                  <a
                    href={WWSMOBILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-0.5"
                  >
                    <span>wwsmobile</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
                <div className="font-mono text-neutral-100">
                  {authUser.wwsmobilePhone}
                </div>
              </div>
            </div>

            <div className="text-[11px] text-neutral-500 font-mono">
              Fecha de registro: {new Date(authUser.registeredAt).toLocaleString()}
            </div>
          </div>

          {/* Register Access Password Section */}
          <form
            onSubmit={handleSavePassword}
            className="p-4 rounded-xl bg-neutral-950/90 border border-purple-500/35 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-neutral-100 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-amber-400" />
                <span>Registrar contraseña de acceso</span>
              </div>
              <span
                className={`text-[10px] font-mono ${
                  authUser.hasPassword ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {authUser.hasPassword
                  ? 'Contraseña registrada activa'
                  : 'Pendiente de registrar'}
              </span>
            </div>

            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Esta contraseña se usará cada vez que cierres sesión e inicies sesión con tu <strong className="text-neutral-200">Correo de Google / Cuenta</strong> o tu identificador <strong className="text-cyan-300 font-mono">nombre@SIMusa.ai</strong>.
            </p>

            {passwordError && (
              <div className="p-2.5 rounded-lg bg-rose-950/50 border border-rose-700/60 text-[11px] text-rose-200">
                {passwordError}
              </div>
            )}
            {passwordStatus && (
              <div className="p-2.5 rounded-lg bg-emerald-950/50 border border-emerald-700/60 text-[11px] text-emerald-200">
                {passwordStatus}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-[11px] text-neutral-400">Nueva contraseña de acceso</span>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full pl-3 pr-9 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-200"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] text-neutral-400">Confirmar contraseña</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite la contraseña"
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-amber-500"
                />
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSavingPassword}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-semibold transition-colors"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {isSavingPassword
                    ? 'Guardando...'
                    : authUser.hasPassword
                    ? 'Actualizar contraseña de acceso'
                    : 'Registrar contraseña de acceso'}
                </span>
              </button>
            </div>
          </form>

          {/* Account Source Selector */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-neutral-200">
              Origen del perfil conectado
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setProvider('sistemobile');
                  void persistProfilePatch({ provider: 'sistemobile' });
                }}
                className={`p-3 rounded-xl border text-left transition-colors flex items-center gap-2.5 ${
                  provider === 'sistemobile'
                    ? 'border-cyan-500/70 bg-indigo-950/40 text-neutral-100'
                    : 'border-neutral-800 bg-neutral-950/80 text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <div className="font-semibold">Cuenta Sistemobile</div>
                  <div className="text-[10px] text-neutral-400">sistemobile.ai.studio</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setProvider('google');
                  void persistProfilePatch({ provider: 'google' });
                }}
                className={`p-3 rounded-xl border text-left transition-colors flex items-center gap-2.5 ${
                  provider === 'google'
                    ? 'border-purple-500/70 bg-purple-950/35 text-neutral-100'
                    : 'border-neutral-800 bg-neutral-950/80 text-neutral-400 hover:text-neutral-200'
                }`}
              >
                <Mail className="w-4 h-4 text-rose-400 shrink-0" />
                <div>
                  <div className="font-semibold">Perfil de Google</div>
                  <div className="text-[10px] text-neutral-400">Cuenta Google conectada</div>
                </div>
              </button>
            </div>
          </div>

          {/* User Profile Information Form */}
          <form
            onSubmit={handleSaveDetails}
            className="space-y-3 p-4 rounded-xl bg-neutral-950/90 border border-neutral-800"
          >
            <div className="flex items-center justify-between">
              <div className="font-semibold text-neutral-200 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-purple-400" />
                <span>Información del perfil del usuario</span>
              </div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                  <Check className="w-3.5 h-3.5" />
                  <span>Guardado</span>
                </span>
              )}
            </div>

            {profileError && (
              <div className="p-2.5 rounded-lg bg-rose-950/50 border border-rose-700/60 text-[11px] text-rose-200">
                {profileError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1 block">
                <span className="text-[11px] text-neutral-400">Nombre de perfil</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Tu nombre o alias"
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-cyan-500"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-[11px] text-neutral-400">Correo de Google / Cuenta</span>
                <input
                  type="email"
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="correo@gmail.com"
                  className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-cyan-500"
                />
              </label>
            </div>

            <label className="space-y-1 block">
              <span className="text-[11px] text-neutral-400">
                Identificador Sistema Musa AI (nombre@SIMusa.ai)
              </span>
              <input
                type="text"
                value={simusaHandle}
                onChange={(e) => setSimusaHandle(e.target.value)}
                placeholder="nombre@SIMusa.ai"
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-500"
              />
            </label>

            <label className="space-y-1 block">
              <span className="text-[11px] text-neutral-400">
                Nota / Rol del usuario en la estancia
              </span>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ej. Creador conectado con Aeropuerto de bots y Sistemobile"
                className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-cyan-500"
              />
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold transition-colors"
              >
                {isSavingProfile ? 'Guardando...' : 'Guardar información del perfil'}
              </button>
            </div>
          </form>

          {/* Live User Ecosystem Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-[11px]">
            <div className="p-3 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
              <div className="text-neutral-500 flex items-center gap-1">
                <CreditCard className="w-3 h-3 text-amber-400" />
                <span>Plan</span>
              </div>
              <div className="font-bold text-neutral-100 uppercase">{userTier}</div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
              <div className="text-neutral-500 flex items-center gap-1">
                <Smartphone className="w-3 h-3 text-cyan-400" />
                <span>Aeropuerto</span>
              </div>
              <div className="font-bold text-emerald-400 tabular-nums">
                {airportDevicesCount} en línea
              </div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
              <div className="text-neutral-500 flex items-center gap-1">
                <Network className="w-3 h-3 text-purple-400" />
                <span>Redes</span>
              </div>
              <div className="font-bold text-neutral-100 tabular-nums">
                {connectedNetworksCount} activas
              </div>
            </div>
            <div className="p-3 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
              <div className="text-neutral-500 flex items-center gap-1">
                <Bot className="w-3 h-3 text-indigo-400" />
                <span>Módulos AI</span>
              </div>
              <div className="font-bold text-cyan-300 tabular-nums">
                {injectedModulesCount} activos
              </div>
            </div>
          </div>

          {/* Account Links, Plan & Sign Out */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-800">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={SISTEMOBILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-cyan-300 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Ir a Sistemobile</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={SISTEMOBILE_DC_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-purple-300 transition-colors"
              >
                <span>sistemobile DC</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a
                href={CHATLDS_RBOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-cyan-300 transition-colors"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Ir a chaTLDs AI Rbot</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSubscription();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/40 text-amber-300 font-semibold transition-colors"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Planes Mercado Pago</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-700/60 text-rose-200 font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
