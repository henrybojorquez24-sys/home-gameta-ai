import React, { useState } from 'react';
import {
  ShieldCheck,
  Cloud,
  Smartphone,
  Monitor,
  CheckCircle2,
  RefreshCw,
  Cpu,
  MessageSquare,
} from 'lucide-react';
import {
  AirportDeviceNode,
  CompanyNetworkBridge,
  SISTEMOBILE_DC_URL,
  SISTEMOBILE_URL,
} from '../../data/botAirportData';

interface CloudVaultViewProps {
  devices: AirportDeviceNode[];
  networks: CompanyNetworkBridge[];
  onToggleDeviceAirport: (deviceId: string) => void;
  onToggleNetwork: (networkId: CompanyNetworkBridge['id']) => void;
  onOpenAirportHub: () => void;
}

export const CloudVaultView: React.FC<CloudVaultViewProps> = ({
  devices,
  networks,
  onToggleDeviceAirport,
  onToggleNetwork,
  onOpenAirportHub,
}) => {
  const [syncing, setSyncing] = useState<boolean>(false);
  const [lastSynced, setLastSynced] = useState<string>('Just now');

  const handleSyncAll = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setLastSynced(
        new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    }, 900);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <span>Security & Storage</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-400 font-mono text-[11px] flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> AES-256-GCM End-to-End Encrypted
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[11px] text-neutral-400">
              Sync: {lastSynced}
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-100 mt-0.5">
            Cloud Vault & Multi-Device Sync Hub
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Zero-knowledge encryption for all shared design templates, scanned legal documents, and exclusive media.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAirportHub}
            className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Abrir chaTLD & Home AI</span>
          </button>

          <button
            onClick={handleSyncAll}
            disabled={syncing}
            className="flex items-center gap-2 px-3.5 py-2 bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 text-neutral-200 text-xs font-semibold rounded-lg transition-colors active:scale-98 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Syncing Nodes...' : 'Force Sync All Devices'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Device Sync Matrix & Aeropuerto de bots */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-200">
              ✈️ Aeropuerto de bots (iOS, Android & Mac)
            </h3>
            <span className="text-xs text-indigo-400 font-mono">Sistemobile & DC</span>
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed">
            Los dispositivos con <span className="text-neutral-200 font-medium">(Aeropuerto de bots)</span> están en línea con el aeropuerto para acceder a <span className="text-neutral-200 font-medium">chaTLD</span> a través de{' '}
            <a
              href={SISTEMOBILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-300 underline font-semibold"
            >
              Sistemobile
            </a>{' '}
            y{' '}
            <a
              href={SISTEMOBILE_DC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:text-cyan-300 underline font-semibold"
            >
              sistemobile DC
            </a>
            .
          </p>

          <div className="flex items-center gap-2 pt-1 pb-1">
            <a
              href={SISTEMOBILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 bg-indigo-600/80 hover:bg-indigo-600 text-white font-medium text-[11px] rounded transition-colors"
            >
              Sistemobile ↗
            </a>
            <a
              href={SISTEMOBILE_DC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 bg-cyan-700/80 hover:bg-cyan-700 text-white font-medium text-[11px] rounded transition-colors"
            >
              sistemobile DC ↗
            </a>
          </div>

          <div className="space-y-3 pt-2 border-t border-neutral-800">
            {devices.map((dev) => (
              <div
                key={dev.id}
                className="p-3 bg-neutral-950 border border-neutral-850 rounded-lg flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 bg-neutral-900 rounded-md text-neutral-400 shrink-0">
                    {dev.platform === 'macOS / Web' ? (
                      <Monitor className="w-4 h-4 text-indigo-400" />
                    ) : dev.platform === 'Linux armv81' ? (
                      <Cpu className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Smartphone className="w-4 h-4 text-cyan-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-neutral-200 truncate">
                      {dev.baseName} {dev.inAirport ? '(Aeropuerto de bots)' : ''}
                    </div>
                    <div className="text-[11px] text-neutral-500 font-mono truncate">
                      {dev.platform} · {dev.networkLabel} · {dev.lastActive}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleDeviceAirport(dev.id)}
                  className={`flex items-center gap-1.5 font-mono text-[11px] px-2 py-1 rounded border transition-colors whitespace-nowrap shrink-0 ${
                    dev.inAirport
                      ? 'text-emerald-400 border-emerald-800/60 bg-emerald-950/30 hover:bg-emerald-950/60'
                      : 'text-neutral-400 border-neutral-700 bg-neutral-900 hover:bg-neutral-800'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{dev.inAirport ? 'chaTLD Online' : 'Conectar'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Cloud Storage & Company OS Network Bridges */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-200">
              Redes de Dispositivos & Cloud Integrations
            </h3>
            <span className="text-xs text-cyan-400 font-mono">OS Bot Bridge</span>
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed">
            Cada dispositivo maneja su red (Google, Apple iCloud, Dropbox, OneDrive, Tauros IA) para que la red del sistema operativo de la compañía acceda a los bots creados por esas empresas.
          </p>

          <div className="space-y-3">
            {networks.map((prov) => (
              <div
                key={prov.id}
                className="p-3 bg-neutral-950 border border-neutral-850 rounded-lg flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 bg-neutral-900 rounded-md text-cyan-400 shrink-0">
                    <Cloud className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium text-neutral-200 truncate">{prov.name}</div>
                    <div className="text-[11px] text-neutral-500 font-mono truncate">
                      {prov.storageUsed} · Bots: {prov.exposedBots.join(', ')}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleNetwork(prov.id)}
                  className="shrink-0"
                >
                  {prov.connected ? (
                    <span className="text-emerald-400 font-mono text-[11px] flex items-center gap-1 whitespace-nowrap">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Connected
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded text-[11px] transition-colors whitespace-nowrap">
                      Link Account
                    </span>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
