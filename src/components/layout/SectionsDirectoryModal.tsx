import React, { useState } from 'react';
import {
  BarChart3,
  Bot,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  Globe,
  HardDrive,
  HelpCircle,
  Info,
  Network,
  Palette,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { SISTEMOBILE_DC_URL, SISTEMOBILE_URL } from '../../data/botAirportData';
import type { AirportPane } from '../airport/BotAirportHub';

export type AppTab = 'analytics' | 'studio' | 'community' | 'vault' | 'airport';
export type SettingsPage = 'settings' | 'info' | 'help' | 'security';

interface SectionsDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: AppTab;
  activeAirportPane: AirportPane;
  userTier: 'free' | 'pro' | 'vip';
  onNavigateTab: (tab: AppTab, airportPane?: AirportPane) => void;
  onOpenSubscription: () => void;
  onOpenSettingsPage: (page: SettingsPage) => void;
}

interface DirectoryItem {
  id: string;
  title: string;
  description: string;
  badge: string;
  icon: React.ReactNode;
  actionType: 'tab' | 'modal' | 'settings' | 'external';
  tab?: AppTab;
  airportPane?: AirportPane;
  settingsPage?: SettingsPage;
  href?: string;
}

interface SectionGroup {
  sectionTitle: string;
  items: DirectoryItem[];
}

interface DirectoryPage {
  title: string;
  subtitle: string;
  groups: SectionGroup[];
}

export const SectionsDirectoryModal: React.FC<SectionsDirectoryModalProps> = ({
  isOpen,
  onClose,
  activeTab,
  activeAirportPane,
  userTier,
  onNavigateTab,
  onOpenSubscription,
  onOpenSettingsPage,
}) => {
  const [pageIndex, setPageIndex] = useState<number>(0);

  if (!isOpen) return null;

  const pages: DirectoryPage[] = [
    {
      title: 'Página 1 · Estancia chaTLD, Aeropuerto y Redes',
      subtitle: 'Comunicación de bots, dispositivos en línea y enlaces a portales.',
      groups: [
        {
          sectionTitle: 'Sección · Estancia chaTLD y Aeropuerto de bots',
          items: [
            {
              id: 'sec-airport-chatld',
              title: 'Sala de Comunicación chaTLD',
              description:
                'Canal directo con Home AI Bot (Mus meta §✦) usando tu dispositivo conectado al aeropuerto.',
              badge: 'chaTLD',
              icon: <Bot className="w-4 h-4 text-cyan-400" />,
              actionType: 'tab',
              tab: 'airport',
              airportPane: 'chatld',
            },
            {
              id: 'sec-airport-devices',
              title: 'Dispositivos y Redes del Sistema',
              description:
                'Celulares iOS/Android, Mac y redes Google, iCloud, Dropbox, OneDrive y Tauros IA.',
              badge: 'Aeropuerto',
              icon: <Network className="w-4 h-4 text-purple-400" />,
              actionType: 'tab',
              tab: 'airport',
              airportPane: 'devices',
            },
            {
              id: 'sec-airport-soul',
              title: 'Home AI Bot · Alma y Memoria',
              description:
                'Archivos de identidad, alma artificial y memoria inyectados en el núcleo del bot.',
              badge: 'Núcleo AI',
              icon: <Bot className="w-4 h-4 text-indigo-400" />,
              actionType: 'tab',
              tab: 'airport',
              airportPane: 'soul',
            },
            {
              id: 'sec-vault',
              title: 'Cloud Vault & Redes de Dispositivos',
              description:
                'Panel completo de bóveda cifrada, nodos sincronizados y enlaces de compañía.',
              badge: 'Vault',
              icon: <HardDrive className="w-4 h-4 text-emerald-400" />,
              actionType: 'tab',
              tab: 'vault',
            },
          ],
        },
        {
          sectionTitle: 'Sección · Portales Sistemobile',
          items: [
            {
              id: 'sec-sistemobile',
              title: 'Sistemobile',
              description: 'Acceso directo al sitio oficial de dispositivos y bots conectados.',
              badge: 'Externo',
              icon: <Globe className="w-4 h-4 text-indigo-400" />,
              actionType: 'external',
              href: SISTEMOBILE_URL,
            },
            {
              id: 'sec-sistemobile-dc',
              title: 'sistemobile DC',
              description: 'Centro de datos y sincronización para nodos Mac y móviles.',
              badge: 'Externo',
              icon: <Network className="w-4 h-4 text-purple-400" />,
              actionType: 'external',
              href: SISTEMOBILE_DC_URL,
            },
          ],
        },
      ],
    },
    {
      title: 'Página 2 · Analítica, Estudio Creativo y Comunidad',
      subtitle: 'Superagentes DEMO, editor visual y comunidad de creadores.',
      groups: [
        {
          sectionTitle: 'Sección · Analítica y Superagentes',
          items: [
            {
              id: 'sec-analytics',
              title: 'Pro Analytics Dashboard (DEMO)',
              description:
                'Desempeño diario de superagentes del Aeropuerto de bots, bots mensajeros y formato nombre@SIMusa.ai.',
              badge: 'DEMO',
              icon: <BarChart3 className="w-4 h-4 text-indigo-400" />,
              actionType: 'tab',
              tab: 'analytics',
            },
          ],
        },
        {
          sectionTitle: 'Sección · Diseño y Comunidad',
          items: [
            {
              id: 'sec-studio',
              title: 'Design & Scanner Studio',
              description:
                'Lienzo interactivo tipo Canva, escáner multiángulo iOS/Android y exportación profesional.',
              badge: 'Estudio',
              icon: <Palette className="w-4 h-4 text-cyan-400" />,
              actionType: 'tab',
              tab: 'studio',
            },
            {
              id: 'sec-community',
              title: 'Creator Feed & Community',
              description:
                'Publicaciones de creadores, votos, plantillas compartidas y propinas.',
              badge: 'Comunidad',
              icon: <Users className="w-4 h-4 text-rose-400" />,
              actionType: 'tab',
              tab: 'community',
            },
          ],
        },
      ],
    },
    {
      title: 'Página 3 · Suscripciones, Ajustes, Ayuda y Privacidad',
      subtitle: 'Planes de Mercado Pago y panel izquierdo de sistema y seguridad.',
      groups: [
        {
          sectionTitle: 'Sección · Membresías Mercado Pago',
          items: [
            {
              id: 'sec-sub',
              title: `Suscripciones y Planes (Plan actual: ${userTier.toUpperCase()})`,
              description:
                'Planes Free, Pro Creator ($9.99/mes) y VIP Studio ($24.99/mes) conectados a Mercado Pago.',
              badge: userTier.toUpperCase(),
              icon: <CreditCard className="w-4 h-4 text-amber-400" />,
              actionType: 'modal',
            },
          ],
        },
        {
          sectionTitle: 'Sección · Ajustes, Información, Ayuda y Seguridad',
          items: [
            {
              id: 'sec-settings',
              title: 'Ajustes del Espacio Ciber',
              description:
                'Configura Matrix, constelaciones, estrellas y aura de fuego neón.',
              badge: 'Ajustes',
              icon: <Settings className="w-4 h-4 text-purple-400" />,
              actionType: 'settings',
              settingsPage: 'settings',
            },
            {
              id: 'sec-info',
              title: 'Información de la App',
              description:
                'Detalles del Sistema Musa AI, formato nombre@SIMusa.ai y módulos activos.',
              badge: 'Info',
              icon: <Info className="w-4 h-4 text-cyan-400" />,
              actionType: 'settings',
              settingsPage: 'info',
            },
            {
              id: 'sec-help',
              title: 'Ayuda',
              description:
                'Guía rápida para conectar dispositivos al Aeropuerto de bots e inyectar memoria.',
              badge: 'Ayuda',
              icon: <HelpCircle className="w-4 h-4 text-emerald-400" />,
              actionType: 'settings',
              settingsPage: 'help',
            },
            {
              id: 'sec-security',
              title: 'Seguridad y Privacidad',
              description:
                'Cifrado AES-256, resguardo en servidor y control de datos locales.',
              badge: 'Privacidad',
              icon: <Shield className="w-4 h-4 text-rose-400" />,
              actionType: 'settings',
              settingsPage: 'security',
            },
          ],
        },
      ],
    },
  ];

  const currentPage = pages[pageIndex];

  const handleItemClick = (item: DirectoryItem) => {
    if (item.actionType === 'tab' && item.tab) {
      onNavigateTab(item.tab, item.airportPane);
      onClose();
    } else if (item.actionType === 'modal') {
      onClose();
      onOpenSubscription();
    } else if (item.actionType === 'settings' && item.settingsPage) {
      onClose();
      onOpenSettingsPage(item.settingsPage);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cuadro de secciones"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-[#090814]/95 border border-purple-500/35 rounded-2xl shadow-2xl shadow-purple-950/50 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-neutral-800/90 flex items-start justify-between gap-4 shrink-0">
          <div>
            <div className="text-xs text-purple-300 font-mono">
              Ordenado por sección · Página {pageIndex + 1} de {pages.length}
            </div>
            <h2 className="text-lg font-bold text-neutral-100 mt-1">
              {currentPage.title}
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">{currentPage.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar cuadro de secciones"
            className="p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Page Tabs Selector */}
        <div className="px-5 pt-3.5 pb-1 flex flex-wrap items-center gap-2 shrink-0">
          {pages.map((page, idx) => (
            <button
              key={page.title}
              type="button"
              onClick={() => setPageIndex(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                pageIndex === idx
                  ? 'bg-gradient-to-r from-rose-600/80 via-purple-600/80 to-blue-600/80 text-white border border-purple-400/50'
                  : 'bg-neutral-900/90 text-neutral-400 hover:text-neutral-200 border border-neutral-800'
              }`}
            >
              Página {idx + 1}
            </button>
          ))}
        </div>

        {/* Ordered Groups */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1">
          {currentPage.groups.map((group) => (
            <div key={group.sectionTitle} className="space-y-2.5">
              <div className="text-xs font-semibold text-purple-200 border-b border-neutral-800/80 pb-1.5">
                {group.sectionTitle}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {group.items.map((item) => {
                  const isActive =
                    item.actionType === 'tab' &&
                    item.tab === activeTab &&
                    (!item.airportPane || item.airportPane === activeAirportPane);

                  if (item.actionType === 'external' && item.href) {
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-950/80 hover:border-cyan-500/60 hover:bg-neutral-900/90 transition-colors flex flex-col justify-between gap-2 text-left"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800">
                              {item.icon}
                            </div>
                            <span className="text-xs font-semibold text-neutral-100">
                              {item.title}
                            </span>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        </div>
                        <p className="text-[11px] text-neutral-400 leading-relaxed">
                          {item.description}
                        </p>
                      </a>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={`p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-2 text-left ${
                        isActive
                          ? 'border-cyan-500/70 bg-indigo-950/40'
                          : 'border-neutral-800 bg-neutral-950/80 hover:border-purple-500/60 hover:bg-neutral-900/90'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 w-full">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800">
                            {item.icon}
                          </div>
                          <span className="text-xs font-semibold text-neutral-100">
                            {item.title}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-neutral-400 shrink-0">
                          {isActive ? 'Activa' : item.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 leading-relaxed">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Pagination Controls */}
        <div className="px-5 py-3.5 bg-neutral-950/90 border-t border-neutral-800 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setPageIndex((prev) => (prev - 1 + pages.length) % pages.length)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs text-neutral-200 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Página anterior</span>
          </button>

          <div className="text-[11px] font-mono text-neutral-400 tabular-nums">
            {pageIndex + 1} / {pages.length}
          </div>

          <button
            type="button"
            onClick={() => setPageIndex((prev) => (prev + 1) % pages.length)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs text-neutral-200 transition-colors"
          >
            <span>Siguiente página</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
