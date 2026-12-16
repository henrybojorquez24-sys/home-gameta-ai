import React, { useState } from 'react';
import {
  Bot,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Flame,
  HelpCircle,
  Info,
  Lock,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CyberBackdropSettings } from './CyberSpaceMatrixBackdrop';
import { SettingsPage } from './SectionsDirectoryModal';
import { SISTEMOBILE_DC_URL, SISTEMOBILE_URL } from '../../data/botAirportData';

interface LeftSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activePage: SettingsPage;
  onSelectPage: (page: SettingsPage) => void;
  backdropSettings: CyberBackdropSettings;
  onUpdateBackdropSettings: (next: CyberBackdropSettings) => void;
  userTier: 'free' | 'pro' | 'vip';
  onOpenSubscription: () => void;
  injectedModulesCount: number;
  airportDevicesCount: number;
}

export const LeftSettingsDrawer: React.FC<LeftSettingsDrawerProps> = ({
  isOpen,
  onClose,
  activePage,
  onSelectPage,
  backdropSettings,
  onUpdateBackdropSettings,
  userTier,
  onOpenSubscription,
  injectedModulesCount,
  airportDevicesCount,
}) => {
  const [confirmClear, setConfirmClear] = useState<boolean>(false);
  const [clearedNotice, setClearedNotice] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleClearLocalData = () => {
    try {
      window.localStorage.removeItem('omnicraft_airport_devices_v1');
      window.localStorage.removeItem('omnicraft_airport_networks_v1');
      window.localStorage.removeItem('omnicraft_home_bot_soul_v1');
      window.localStorage.removeItem('omnicraft_chatld_messages_v1');
      setConfirmClear(false);
      setClearedNotice(true);
      setTimeout(() => setClearedNotice(false), 3500);
    } catch {
      setConfirmClear(false);
    }
  };

  const navItems: Array<{ id: SettingsPage; label: string; icon: React.ReactNode }> = [
    { id: 'settings', label: 'Ajustes', icon: <Settings className="w-3.5 h-3.5" /> },
    { id: 'info', label: 'Información de la App', icon: <Info className="w-3.5 h-3.5" /> },
    { id: 'help', label: 'Ayuda', icon: <HelpCircle className="w-3.5 h-3.5" /> },
    { id: 'security', label: 'Seguridad y Privacidad', icon: <Shield className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Panel izquierdo de ajustes, información, ayuda y privacidad"
      className="fixed inset-0 z-50 flex justify-start bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#080712]/95 border-r border-purple-500/35 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-neutral-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono text-purple-300">
              Sistema Musa AI · Panel Izquierdo
            </div>
            <h2 className="text-base font-bold text-neutral-100 mt-0.5">
              Ajustes, Información y Seguridad
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de ajustes"
            className="p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-pages navigation */}
        <div className="p-3 border-b border-neutral-800 grid grid-cols-2 gap-2 bg-neutral-950/70">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectPage(item.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors text-left ${
                activePage === item.id
                  ? 'bg-gradient-to-r from-rose-600/80 via-purple-600/80 to-blue-600/80 text-white border border-purple-400/50'
                  : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800'
              }`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Body Content per page */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {activePage === 'settings' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-neutral-100">
                  Ajustes del Fondo Universal Cyber Space Matrix
                </h3>
                <p className="text-neutral-400 mt-1">
                  Controla las capas visuales de neón rojizo, lila, azul espacial, llamas de fuego y constelaciones.
                </p>
              </div>

              <div className="space-y-3">
                <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 cursor-pointer">
                  <div>
                    <div className="font-semibold text-neutral-200">Lluvia Matrix Cyber</div>
                    <div className="text-[11px] text-neutral-400">
                      Columnas digitales en tonos rojo neón, lila y azul
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={backdropSettings.matrixRain}
                    onChange={(e) =>
                      onUpdateBackdropSettings({
                        ...backdropSettings,
                        matrixRain: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-purple-500"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 cursor-pointer">
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold text-neutral-200">Constelaciones y Estrellas</div>
                      <div className="text-[11px] text-neutral-400">
                        Brillo estelar con enlaces de constelaciones en el espacio
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={backdropSettings.constellations}
                    onChange={(e) =>
                      onUpdateBackdropSettings({
                        ...backdropSettings,
                        constellations: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-cyan-500"
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 cursor-pointer">
                  <div className="flex items-start gap-2">
                    <Flame className="w-4 h-4 text-orange-400 mt-0.5 shrink-0" />
                    <div>
                      <div className="font-semibold text-neutral-200">Aura de Fuego y Llamas</div>
                      <div className="text-[11px] text-neutral-400">
                        Resplandor inferior en tono fuego y brasas ascendentes
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={backdropSettings.flameAura}
                    onChange={(e) =>
                      onUpdateBackdropSettings({
                        ...backdropSettings,
                        flameAura: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-orange-500"
                  />
                </label>
              </div>

              <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-2.5">
                <div className="font-semibold text-neutral-200">Intensidad del Brillo Neón</div>
                <div className="grid grid-cols-3 gap-2">
                  {(['low', 'medium', 'high'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() =>
                        onUpdateBackdropSettings({ ...backdropSettings, glowIntensity: level })
                      }
                      className={`py-2 rounded-lg font-medium border transition-colors ${
                        backdropSettings.glowIntensity === level
                          ? 'bg-purple-600/80 border-purple-400 text-white'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                      }`}
                    >
                      {level === 'low' ? 'Suave' : level === 'medium' ? 'Equilibrado' : 'Intenso'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Plan actual</span>
                  <span className="font-mono uppercase text-amber-400 font-bold">{userTier}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenSubscription();
                  }}
                  className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Gestionar Suscripción Mercado Pago</span>
                </button>
              </div>
            </div>
          )}

          {activePage === 'info' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-neutral-100">
                  Información de la Aplicación
                </h3>
                <p className="text-neutral-400 mt-1 leading-relaxed">
                  <strong>Home-Gameta AI · Estancia chaTLD</strong> es la plataforma central donde los dispositivos móviles (iOS/Android) y Mac se conectan con el <strong>✈️ Aeropuerto de bots</strong>, las redes de empresa y la <strong>Home AI Bot (Mus meta §✦)</strong>.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-2.5 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Ecosistema</span>
                  <span className="text-cyan-300">Sistema Musa AI (SIMusa.ai)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Dispositivos en Aeropuerto</span>
                  <span className="text-emerald-400 tabular-nums">{airportDevicesCount} activos</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Módulos de Alma/Memoria</span>
                  <span className="text-purple-300 tabular-nums">{injectedModulesCount} inyectados</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Motor Home AI Bot</span>
                  <span className="text-neutral-200">Gemini 4 Hydrogen</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Pasarela de Pagos</span>
                  <span className="text-emerald-400">Mercado Pago</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-2">
                <div className="font-semibold text-neutral-200">Portales Conectados</div>
                <div className="flex flex-col gap-2">
                  <a
                    href={SISTEMOBILE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-indigo-300 border border-neutral-800"
                  >
                    <span>Sistemobile ({SISTEMOBILE_URL})</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={SISTEMOBILE_DC_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-cyan-300 border border-neutral-800"
                  >
                    <span>sistemobile DC ({SISTEMOBILE_DC_URL})</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {activePage === 'help' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-neutral-100">
                  Centro de Ayuda
                </h3>
                <p className="text-neutral-400 mt-1">
                  Guía práctica para operar los bots, el Aeropuerto de bots y la Home AI Bot.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
                  <div className="font-semibold text-cyan-300 flex items-center gap-1.5">
                    <Bot className="w-3.5 h-3.5" />
                    <span>1. Conectar celular o Mac al Aeropuerto de bots</span>
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    En <strong>Estancia chaTLD</strong> o <strong>Cloud Vault</strong>, pulsa <em>Incorporar al Aeropuerto</em> en tu dispositivo. Al quedar en línea mostrará <strong>(Aeropuerto de bots)</strong> y podrá enviar mensajes a chaTLD.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
                  <div className="font-semibold text-purple-300">
                    2. Redes de empresa y formato nombre@SIMusa.ai
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Cada dispositivo opera su red (Google, Apple iCloud, Dropbox, OneDrive, Tauros IA) para acceder a los bots de esas empresas. Los bots mensajeros usan <code>msn/tele-bot@telegram.ai</code>, <code>@whatsapp.ai</code>, <code>@facebook.ai</code> y <code>@instagram.ai</code>, y cada suscriptor coloca su nombre antes de la <code>@</code> con el formato <strong>nombre@SIMusa.ai</strong>.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
                  <div className="font-semibold text-emerald-300">
                    3. Inyectar archivos de Alma y Memoria
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    En la columna derecha de <strong>Estancia chaTLD</strong> puedes activar o pausar los archivos inyectados (<code>SOUL.md</code>, <code>MEMORY.md</code>, <code>IDENTITY.md</code>, <code>Tauros IA</code>, <code>Siri Classic</code>) o cargar nuevos archivos <code>.md</code>, <code>.json</code> o <code>.txt</code>.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
                  <div className="font-semibold text-amber-300">
                    4. Suscripciones en Mercado Pago y cifras DEMO
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Al suscribirse y completar el pago en Mercado Pago se confirma la activación del plan (no es automática ni inmediata). Las cifras del panel de analítica están marcadas como <strong>DEMO</strong> hasta contar con suscriptores reales.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activePage === 'security' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-neutral-100">
                  Seguridad y Privacidad
                </h3>
                <p className="text-neutral-400 mt-1 leading-relaxed">
                  Políticas de protección de datos, cifrado y resguardo de sesiones en Home-Gameta AI.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
                  <div className="font-semibold text-emerald-400 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Cifrado AES-256-GCM y Bóveda E2E</span>
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Los documentos escaneados, plantillas y nodos sincronizados en la bóveda operan bajo arquitectura de conocimiento cero.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
                  <div className="font-semibold text-cyan-300">
                    Resguardo de claves en servidor
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Todas las consultas de la <strong>Home AI Bot</strong> en chaTLD pasan por la ruta segura del servidor (<code>/api/home-bot/chat</code>); ninguna clave API privada se expone en el navegador.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-1">
                  <div className="font-semibold text-purple-300">
                    Pagos externos seguros con Mercado Pago
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Los pagos de los planes Pro Creator ($9.99) y VIP Studio ($24.99) se procesan directamente en los enlaces oficiales de Mercado Pago con SSL de 256 bits. La aplicación no almacena datos bancarios ni tarjetas.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-950/90 border border-neutral-800 space-y-2.5">
                  <div className="font-semibold text-neutral-200">
                    Control de datos locales en este navegador
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Tus dispositivos añadidos al Aeropuerto, estados de red e historial local de chaTLD se guardan únicamente en este navegador.
                  </p>
                  {!confirmClear ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClear(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800/70 text-rose-300 font-medium transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Restablecer datos locales</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleClearLocalData}
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold"
                      >
                        Confirmar borrado local
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300"
                      >
                        Cancelar
                      </button>
                    </div>
                  )}
                  {clearedNotice && (
                    <div className="flex items-center gap-1.5 text-emerald-400 pt-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Datos locales restablecidos. Recarga si deseas restaurar valores iniciales.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
