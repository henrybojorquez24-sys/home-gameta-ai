import { useEffect, useState } from 'react';
import {
  AirportDeviceNode,
  ChaTldMessage,
  CompanyNetworkBridge,
  InjectedSoulModule,
  initialAirportDevices,
  initialChaTldMessages,
  initialNetworkBridges,
  initialSoulModules,
} from '../data/botAirportData';

const STORAGE_KEY_DEVICES = 'omnicraft_airport_devices_v1';
const STORAGE_KEY_NETWORKS = 'omnicraft_airport_networks_v1';
const STORAGE_KEY_SOUL = 'omnicraft_home_bot_soul_v1';
const STORAGE_KEY_CHATLD = 'omnicraft_chatld_messages_v1';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useBotAirportState() {
  const [devices, setDevices] = useState<AirportDeviceNode[]>(() =>
    readStored(STORAGE_KEY_DEVICES, initialAirportDevices)
  );
  const [networks, setNetworks] = useState<CompanyNetworkBridge[]>(() =>
    readStored(STORAGE_KEY_NETWORKS, initialNetworkBridges)
  );
  const [soulModules, setSoulModules] = useState<InjectedSoulModule[]>(() =>
    readStored(STORAGE_KEY_SOUL, initialSoulModules)
  );
  const [messages, setMessages] = useState<ChaTldMessage[]>(() =>
    readStored(STORAGE_KEY_CHATLD, initialChaTldMessages)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_DEVICES, JSON.stringify(devices));
    } catch {
      // ignore storage quota errors
    }
  }, [devices]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_NETWORKS, JSON.stringify(networks));
    } catch {
      // ignore storage quota errors
    }
  }, [networks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_SOUL, JSON.stringify(soulModules));
    } catch {
      // ignore storage quota errors
    }
  }, [soulModules]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_CHATLD, JSON.stringify(messages));
    } catch {
      // ignore storage quota errors
    }
  }, [messages]);

  const toggleDeviceAirport = (deviceId: string) => {
    setDevices((prev) =>
      prev.map((dev) =>
        dev.id === deviceId
          ? {
              ...dev,
              inAirport: !dev.inAirport,
              lastActive: !dev.inAirport ? 'En línea' : dev.lastActive,
            }
          : dev
      )
    );
  };

  const addDevice = (newDevice: Omit<AirportDeviceNode, 'id' | 'ip' | 'lastActive'>) => {
    const octet = Math.floor(110 + Math.random() * 130);
    const created: AirportDeviceNode = {
      ...newDevice,
      id: `dev-${Date.now()}`,
      ip: `192.168.1.${octet}`,
      lastActive: newDevice.inAirport ? 'En línea' : 'Registrado',
    };
    setDevices((prev) => [created, ...prev]);
    return created;
  };

  const toggleNetworkConnection = (networkId: CompanyNetworkBridge['id']) => {
    setNetworks((prev) =>
      prev.map((net) =>
        net.id === networkId
          ? {
              ...net,
              connected: !net.connected,
              storageUsed:
                !net.connected && net.storageUsed === 'No vinculado'
                  ? 'Sincronizado'
                  : net.storageUsed,
            }
          : net
      )
    );
  };

  const toggleSoulModule = (moduleId: string) => {
    setSoulModules((prev) =>
      prev.map((mod) => (mod.id === moduleId ? { ...mod, active: !mod.active } : mod))
    );
  };

  const addCustomSoulModule = (mod: Omit<InjectedSoulModule, 'id' | 'active'>) => {
    const created: InjectedSoulModule = {
      ...mod,
      id: `soul-custom-${Date.now()}`,
      active: true,
    };
    setSoulModules((prev) => [created, ...prev]);
  };

  const appendMessage = (msg: ChaTldMessage) => {
    setMessages((prev) => [...prev, msg]);
  };

  const resetChaTld = () => {
    setMessages(initialChaTldMessages);
  };

  return {
    devices,
    networks,
    soulModules,
    messages,
    toggleDeviceAirport,
    addDevice,
    toggleNetworkConnection,
    toggleSoulModule,
    addCustomSoulModule,
    appendMessage,
    resetChaTld,
  };
}
