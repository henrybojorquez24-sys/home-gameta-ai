import React, { useMemo, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileText,
  Laptop,
  Network,
  Plane,
  Plus,
  RotateCcw,
  Send,
  Smartphone,
  Upload,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  AirportDeviceNode,
  ChaTldMessage,
  CompanyNetworkBridge,
  DevicePlatform,
  InjectedSoulModule,
  NetworkProviderId,
  SISTEMOBILE_DC_URL,
  SISTEMOBILE_URL,
} from '../../data/botAirportData';

export type AirportPane = 'chatld' | 'devices' | 'soul';

interface BotAirportHubProps {
  devices: AirportDeviceNode[];
  networks: CompanyNetworkBridge[];
  soulModules: InjectedSoulModule[];
  messages: ChaTldMessage[];
  activePane?: AirportPane;
  onToggleDeviceAirport: (deviceId: string) => void;
  onAddDevice: (newDevice: Omit<AirportDeviceNode, 'id' | 'ip' | 'lastActive'>) => AirportDeviceNode;
  onToggleNetwork: (networkId: CompanyNetworkBridge['id']) => void;
  onToggleSoulModule: (moduleId: string) => void;
  onAddCustomSoulModule: (mod: Omit<InjectedSoulModule, 'id' | 'active'>) => void;
  onAppendMessage: (msg: ChaTldMessage) => void;
  onResetChaTld: () => void;
}

export const BotAirportHub: React.FC<BotAirportHubProps> = ({
  devices,
  networks,
  soulModules,
  messages,
  activePane = 'chatld',
  onToggleDeviceAirport,
  onAddDevice,
  onToggleNetwork,
  onToggleSoulModule,
  onAddCustomSoulModule,
  onAppendMessage,
  onResetChaTld,
}) => {
  const airportOnlineDevices = useMemo(
    () => devices.filter((d) => d.inAirport),
    [devices]
  );
  const connectedNetworks = useMemo(
    () => networks.filter((n) => n.connected),
    [networks]
  );
  const activeSoulModules = useMemo(
    () => soulModules.filter((m) => m.active),
    [soulModules]
  );

  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(
    airportOnlineDevices[0]?.id ?? ''
  );
  const [inputText, setInputText] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null);

  // Add device form state
  const [showAddDevice, setShowAddDevice] = useState<boolean>(false);
  const [newDevName, setNewDevName] = useState<string>('');
  const [newDevPlatform, setNewDevPlatform] = useState<DevicePlatform>('iOS Mobile');
  const [newDevNetwork, setNewDevNetwork] = useState<NetworkProviderId>('icloud');
  const [newDevBot, setNewDevBot] = useState<string>('Siri / Home AI Bot');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeSenderDevice =
    airportOnlineDevices.find((d) => d.id === selectedDeviceId) ??
    airportOnlineDevices[0] ??
    null;

  const formatDeviceDisplayName = (dev: AirportDeviceNode) =>
    dev.inAirport ? `${dev.baseName} (Aeropuerto de bots)` : dev.baseName;

  const handleSendToChaTld = async (promptOverride?: string) => {
    const text = (promptOverride ?? inputText).trim();
    if (!text || isSending) return;

    if (!activeSenderDevice) {
      setChatError(
        'No hay ningún dispositivo en línea con el Aeropuerto de bots. Incorpora un celular o Mac al aeropuerto para acceder a chaTLD.'
      );
      return;
    }

    setChatError(null);
    if (!promptOverride) setInputText('');

    const senderLabel = formatDeviceDisplayName(activeSenderDevice);
    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMsg: ChaTldMessage = {
      id: `msg-user-${Date.now()}`,
      senderType: 'user',
      senderName: activeSenderDevice.companyBot,
      deviceLabel: senderLabel,
      networkLabel: activeSenderDevice.networkLabel,
      timestamp: nowLabel,
      content: text,
    };
    onAppendMessage(userMsg);
    setIsSending(true);

    try {
      const historyForApi = messages
        .filter((m) => m.senderType === 'user' || m.senderType === 'bot')
        .slice(-10)
        .map((m) => ({
          role: m.senderType === 'user' ? ('user' as const) : ('model' as const),
          text: m.content,
        }));

      const res = await fetch('/api/home-bot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          deviceLabel: senderLabel,
          networkLabel: activeSenderDevice.networkLabel,
          activeModules: activeSoulModules.map((m) => ({
            title: m.title,
            kind: m.kind,
            content: m.content,
          })),
          connectedNetworks: connectedNetworks.map((n) => ({
            name: n.name,
            providerCompany: n.providerCompany,
            exposedBots: n.exposedBots,
          })),
          airportDevices: airportOnlineDevices.map((d) => ({
            name: formatDeviceDisplayName(d),
            platform: d.platform,
            networkLabel: d.networkLabel,
            companyBot: d.companyBot,
          })),
          history: historyForApi,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || `Error HTTP ${res.status} al consultar la Home AI Bot.`
        );
      }

      const botMsg: ChaTldMessage = {
        id: `msg-bot-${Date.now()}`,
        senderType: 'bot',
        senderName: 'Mus meta §✦ (Home AI Bot)',
        deviceLabel: 'Home AI Bot · Sistemobile Core',
        networkLabel: `${activeSoulModules.length} módulos inyectados`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        content: data.reply,
      };
      onAppendMessage(botMsg);
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error ? err.message : 'No se pudo conectar con la Home AI Bot.';
      setChatError(errMessage);
    } finally {
      setIsSending(false);
    }
  };

  const handleCreateDevice = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDevName.trim();
    if (!trimmed) return;

    const netObj = networks.find((n) => n.id === newDevNetwork);
    const created = onAddDevice({
      baseName: trimmed,
      platform: newDevPlatform,
      inAirport: true,
      networkId: newDevNetwork,
      networkLabel: netObj?.name ?? 'Red de Compañía',
      companyBot: newDevBot.trim() || 'Bot Móvil',
      sistemobileTarget:
        newDevPlatform === 'macOS / Web' || newDevPlatform === 'Linux armv81'
          ? SISTEMOBILE_DC_URL
          : SISTEMOBILE_URL,
    });
    setSelectedDeviceId(created.id);
    setNewDevName('');
    setShowAddDevice(false);
  };

  const handleUploadSoulFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (const file of Array.from(files)) {
      const content = await file.text();
      const lower = file.name.toLowerCase();
      const kind = lower.includes('soul')
        ? 'soul'
        : lower.includes('memory')
        ? 'memory'
        : lower.includes('identity')
        ? 'identity'
        : lower.endsWith('.json')
        ? 'backup'
        : 'prompt';

      onAddCustomSoulModule({
        filename: file.name,
        title: file.name.replace(/\.[^/.]+$/, ''),
        kind,
        assetUrl: '',
        summary: `Archivo inyectado desde el equipo (${Math.max(1, Math.round(file.size / 1024))} KB).`,
        content: content.slice(0, 8000),
      });
    }
    e.target.value = '';
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-purple-500/20 pb-4 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
          <span>Estancia de Bots</span>
          <span aria-hidden="true">·</span>
          <span>✈️ Aeropuerto de bots</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-emerald-400">
            {airportOnlineDevices.length} dispositivos en chaTLD
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-cyan-400">
            {activeSoulModules.length}/{soulModules.length} archivos inyectados
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-100 text-balance">
          Estancia chaTLD, Redes de Dispositivos y Home AI Bot
        </h1>
        <p className="text-xs text-neutral-400 leading-relaxed max-w-4xl">
          Los dispositivos con etiqueta <span className="text-neutral-200 font-medium">(Aeropuerto de bots)</span> están en línea con el aeropuerto para acceder a <span className="text-neutral-200 font-medium">chaTLD</span>. Cada celular o Mac opera su red (Google, Apple iCloud, Dropbox, OneDrive, Tauros IA) conectada con{' '}
          <a
            href={SISTEMOBILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 hover:text-cyan-200 underline underline-offset-2 inline-flex items-center gap-1"
          >
            <span>Sistemobile</span>
            <ExternalLink className="w-3 h-3" />
          </a>{' '}
          y{' '}
          <a
            href={SISTEMOBILE_DC_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-300 hover:text-purple-200 underline underline-offset-2 inline-flex items-center gap-1"
          >
            <span>sistemobile DC</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          . Usa el icono de 3 puntos superior para cambiar de sección sin deslizar.
        </p>
      </div>

      {/* Main 3-Column Workspace (mobile displays activePane only; desktop xl shows all 3 columns) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Airport Devices & Company OS Networks */}
        <div className={`${activePane === 'devices' ? 'block' : 'hidden xl:block'} xl:col-span-4 space-y-6`}>
          {/* Devices Panel */}
          <section className={`bg-neutral-900/80 backdrop-blur-sm border rounded-xl p-5 space-y-4 ${activePane === 'devices' ? 'border-cyan-500/45' : 'border-neutral-800'}`}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-neutral-100 flex items-center gap-2">
                  <Plane className="w-4 h-4 text-cyan-400" />
                  <span>Dispositivos · Aeropuerto de bots</span>
                </h2>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Solo los dispositivos en línea con el aeropuerto acceden a chaTLD.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddDevice((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Incorporar</span>
              </button>
            </div>

            {showAddDevice && (
              <form
                onSubmit={handleCreateDevice}
                className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-lg space-y-2.5"
              >
                <div className="text-xs font-semibold text-neutral-200">
                  Incorporar celular o Mac al Aeropuerto
                </div>
                <input
                  type="text"
                  value={newDevName}
                  onChange={(e) => setNewDevName(e.target.value)}
                  placeholder="Ej. Galaxy A9+ o Mac Studio"
                  className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-md text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-indigo-500"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newDevPlatform}
                    onChange={(e) => setNewDevPlatform(e.target.value as DevicePlatform)}
                    className="px-2.5 py-1.5 bg-neutral-900 border border-neutral-800 rounded-md text-xs text-neutral-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="iOS Mobile">iOS Mobile</option>
                    <option value="Android Mobile">Android Mobile</option>
                    <option value="macOS / Web">macOS / Web</option>
                    <option value="Tablet">Tablet</option>
                    <option value="Linux armv81">Linux armv81</option>
                  </select>
                  <select
                    value={newDevNetwork}
                    onChange={(e) => setNewDevNetwork(e.target.value as NetworkProviderId)}
                    className="px-2.5 py-1.5 bg-neutral-900 border border-neutral-800 rounded-md text-xs text-neutral-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="icloud">Apple iCloud</option>
                    <option value="google">Google Network</option>
                    <option value="tauros">Tauros IA 128-bit</option>
                    <option value="dropbox">Dropbox</option>
                    <option value="onedrive">Microsoft OneDrive</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={newDevBot}
                  onChange={(e) => setNewDevBot(e.target.value)}
                  placeholder="Bot asociado (ej. Gadrael / Siri)"
                  className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-md text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-indigo-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddDevice(false)}
                    className="px-3 py-1.5 text-xs text-neutral-400 hover:text-neutral-200"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-md"
                  >
                    Conectar al Aeropuerto
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-neutral-800">
              {devices.map((dev) => {
                const isSelected = activeSenderDevice?.id === dev.id;
                return (
                  <div key={dev.id} className="py-3 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="p-2 bg-neutral-950 border border-neutral-800 rounded-lg shrink-0 mt-0.5">
                          {dev.platform === 'macOS / Web' ? (
                            <Laptop className="w-4 h-4 text-indigo-400" />
                          ) : dev.platform === 'Linux armv81' ? (
                            <Cpu className="w-4 h-4 text-amber-400" />
                          ) : (
                            <Smartphone className="w-4 h-4 text-cyan-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-neutral-100 break-words">
                            {formatDeviceDisplayName(dev)}
                          </div>
                          <div className="text-[11px] text-neutral-400 font-mono tabular-nums mt-0.5">
                            {dev.platform} · {dev.networkLabel}
                          </div>
                          <div className="text-[11px] text-neutral-500 mt-0.5">
                            Bot: <span className="text-neutral-300">{dev.companyBot}</span> ·{' '}
                            <span className={dev.inAirport ? 'text-emerald-400' : 'text-neutral-500'}>
                              {dev.inAirport ? 'En línea · chaTLD habilitado' : 'Fuera de chaTLD'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pl-10">
                      <button
                        type="button"
                        onClick={() => onToggleDeviceAirport(dev.id)}
                        className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                          dev.inAirport
                            ? 'bg-neutral-950 border-neutral-700 text-neutral-300 hover:bg-neutral-800'
                            : 'bg-emerald-950/60 border-emerald-700 text-emerald-300 hover:bg-emerald-900/60'
                        }`}
                      >
                        {dev.inAirport ? 'Desconectar Aeropuerto' : 'Incorporar al Aeropuerto'}
                      </button>

                      {dev.inAirport && (
                        <button
                          type="button"
                          onClick={() => setSelectedDeviceId(dev.id)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                          }`}
                        >
                          {isSelected ? 'Emisor chaTLD activo' : 'Usar en chaTLD'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Company Device Networks Panel */}
          <section className="bg-neutral-900/80 backdrop-blur-sm border border-neutral-800 rounded-xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-neutral-100 flex items-center gap-2">
                <Network className="w-4 h-4 text-emerald-400" />
                <span>Redes del Sistema Operativo (Google, iCloud, etc.)</span>
              </h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                La red de la compañía accede mediante estas redes para comunicarse con los bots creados por esas empresas.
              </p>
            </div>

            <div className="divide-y divide-neutral-800">
              {networks.map((net) => (
                <div key={net.id} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-neutral-100 flex items-center gap-1.5">
                        {net.connected ? (
                          <Wifi className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <WifiOff className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                        )}
                        <span className="truncate">{net.name}</span>
                      </div>
                      <div className="text-[11px] text-neutral-400 font-mono tabular-nums">
                        {net.providerCompany} · {net.storageUsed}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleNetwork(net.id)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                        net.connected
                          ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300 hover:bg-emerald-900/50'
                          : 'bg-neutral-800 border-neutral-700 text-neutral-300 hover:bg-neutral-700'
                      }`}
                    >
                      {net.connected ? 'Conectada' : 'Conectar'}
                    </button>
                  </div>

                  <p className="text-[11px] text-neutral-500">{net.osRouteSummary}</p>
                  <div className="text-[11px] text-neutral-400">
                    Bots accesibles: <span className="text-neutral-200">{net.exposedBots.join(' · ')}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Center Column: chaTLD Live Communication Room */}
        <section className={`${activePane === 'chatld' ? 'flex' : 'hidden xl:flex'} xl:col-span-5 bg-neutral-900/80 backdrop-blur-sm border rounded-xl flex-col min-h-[540px] ${activePane === 'chatld' ? 'border-cyan-500/45' : 'border-neutral-800'}`}>
          <div className="p-4 sm:p-5 border-b border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span>Canal chaTLD</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400 font-mono">Home AI Bot (Mus meta §✦)</span>
              </div>
              <h2 className="text-base font-bold text-neutral-100 mt-0.5">
                Estancia de Comunicación chaTLD
              </h2>
            </div>

            <button
              type="button"
              onClick={onResetChaTld}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar sala</span>
            </button>
          </div>

          {/* Active Sender Device Selector */}
          <div className="px-4 sm:px-5 py-3 bg-neutral-950 border-b border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label htmlFor="chatld-sender" className="text-xs text-neutral-400 shrink-0">
              Dispositivo emisor en Aeropuerto:
            </label>
            {airportOnlineDevices.length > 0 ? (
              <select
                id="chatld-sender"
                value={activeSenderDevice?.id ?? ''}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="flex-1 sm:max-w-xs px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-neutral-100 focus:outline-none focus:border-indigo-500"
              >
                {airportOnlineDevices.map((dev) => (
                  <option key={dev.id} value={dev.id}>
                    {formatDeviceDisplayName(dev)} · {dev.networkLabel}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs text-amber-400">
                Sin dispositivos en el Aeropuerto de bots
              </span>
            )}
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-4 sm:p-5 space-y-4 overflow-y-auto max-h-[460px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                  msg.senderType === 'user'
                    ? 'bg-indigo-950/40 border-indigo-800/60 ml-4 sm:ml-8'
                    : msg.senderType === 'system'
                    ? 'bg-neutral-950 border-neutral-800 text-neutral-300'
                    : 'bg-neutral-950 border-neutral-800 mr-4 sm:mr-8'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-400">
                  <span className="font-semibold text-neutral-200 flex items-center gap-1.5">
                    {msg.senderType === 'bot' && <Bot className="w-3.5 h-3.5 text-cyan-400" />}
                    <span>{msg.senderName}</span>
                  </span>
                  <span className="font-mono tabular-nums">{msg.timestamp}</span>
                </div>
                <div className="text-[11px] text-neutral-500 font-mono">
                  {msg.deviceLabel} · {msg.networkLabel}
                </div>
                <div className="text-neutral-200 leading-relaxed whitespace-pre-wrap pt-1">
                  {msg.content}
                </div>
              </div>
            ))}

            {isSending && (
              <div className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-950 text-xs text-neutral-400 mr-8">
                Home AI Bot (Mus meta §✦) procesando memoria y alma inyectada...
              </div>
            )}
          </div>

          {/* Quick Actions + Error Notice + Input */}
          <div className="p-4 sm:p-5 border-t border-neutral-800 space-y-3">
            {chatError && (
              <div className="p-3 bg-rose-950/50 border border-rose-800 rounded-lg text-xs text-rose-200">
                {chatError}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isSending}
                onClick={() =>
                  handleSendToChaTld(
                    'Confirma qué dispositivos están en línea con el Aeropuerto de bots y qué redes de empresa (Google, iCloud, Tauros IA) están enlazando bots hacia sistemobile.ai.studio.'
                  )
                }
                className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] rounded-md transition-colors disabled:opacity-50"
              >
                Estado del Aeropuerto y redes
              </button>
              <button
                type="button"
                disabled={isSending}
                onClick={() =>
                  handleSendToChaTld(
                    'Resume los archivos de alma artificial, identidad y memoria que tienes inyectados ahora mismo como Home AI Bot.'
                  )
                }
                className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[11px] rounded-md transition-colors disabled:opacity-50"
              >
                Verificar alma y memoria inyectada
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendToChaTld();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Escribe un mensaje en chaTLD para la Home AI Bot..."
                className="flex-1 px-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={isSending || !inputText.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar</span>
              </button>
            </form>
          </div>
        </section>

        {/* Right Column: Injected Soul, Memory & Identity Files */}
        <section className={`${activePane === 'soul' ? 'block' : 'hidden xl:block'} xl:col-span-3 bg-neutral-900/80 backdrop-blur-sm border rounded-xl p-5 space-y-4 ${activePane === 'soul' ? 'border-cyan-500/45' : 'border-neutral-800'}`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-neutral-100 flex items-center gap-2">
                <Bot className="w-4 h-4 text-indigo-400" />
                <span>Home AI Bot · Alma y Memoria</span>
              </h2>
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Archivos inyectados para darle identidad, alma artificial y memoria al bot.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".md,.txt,.json"
              multiple
              onChange={handleUploadSoulFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Inyectar</span>
            </button>
          </div>

          <div className="divide-y divide-neutral-800 max-h-[560px] overflow-y-auto pr-1">
            {soulModules.map((mod) => {
              const isExpanded = expandedModuleId === mod.id;
              return (
                <div key={mod.id} className="py-3 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-neutral-100 break-words">
                        {mod.title}
                      </div>
                      <div className="text-[11px] text-neutral-500 font-mono truncate">
                        {mod.filename}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSoulModule(mod.id)}
                      className={`px-2 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
                        mod.active
                          ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-500 hover:text-neutral-300'
                      }`}
                    >
                      {mod.active ? 'Inyectado' : 'Pausado'}
                    </button>
                  </div>

                  <p className="text-[11px] text-neutral-400 leading-relaxed">{mod.summary}</p>

                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setExpandedModuleId(isExpanded ? null : mod.id)}
                      className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium"
                    >
                      <FileText className="w-3 h-3" />
                      <span>{isExpanded ? 'Ocultar contenido' : 'Ver contenido'}</span>
                    </button>

                    {mod.assetUrl && (
                      <a
                        href={mod.assetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-medium"
                      >
                        <span>Archivo original</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {isExpanded && (
                    <pre className="p-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-[11px] text-neutral-300 whitespace-pre-wrap break-words max-h-44 overflow-y-auto">
                      {mod.content}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-neutral-800 flex items-center gap-2 text-[11px] text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              {activeSoulModules.length} archivos listos en el núcleo de la Home AI Bot.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
