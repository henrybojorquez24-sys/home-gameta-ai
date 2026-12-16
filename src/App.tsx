/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  LogOut,
  MoreVertical,
  Settings,
} from 'lucide-react';
import { AnalyticsDashboard } from './components/dashboard/AnalyticsDashboard';
import { DesignCanvas } from './components/studio/DesignCanvas';
import { CreatorCommunityFeed } from './components/community/CreatorCommunityFeed';
import { CloudVaultView } from './components/vault/CloudVaultView';
import { SubscriptionModal } from './components/monetization/SubscriptionModal';
import { AirportPane, BotAirportHub } from './components/airport/BotAirportHub';
import { useBotAirportState } from './hooks/useBotAirportState';
import {
  CyberBackdropSettings,
  CyberSpaceMatrixBackdrop,
} from './components/layout/CyberSpaceMatrixBackdrop';
import {
  AppTab,
  SectionsDirectoryModal,
  SettingsPage,
} from './components/layout/SectionsDirectoryModal';
import { LeftSettingsDrawer } from './components/layout/LeftSettingsDrawer';
import {
  getProfileInitials,
  UserProfileModal,
} from './components/profile/UserProfileModal';
import {
  AuthGateView,
  AuthUserSession,
} from './components/auth/AuthGateView';

const BACKDROP_STORAGE_KEY = 'omnicraft_cyber_backdrop_v1';
const REGISTERED_ONCE_KEY = 'home_gameta_registered_v1';
const AVATAR_STORAGE_PREFIX = 'home_gameta_avatar_';

const DEFAULT_BACKDROP_SETTINGS: CyberBackdropSettings = {
  matrixRain: true,
  constellations: true,
  flameAura: true,
  glowIntensity: 'medium',
};

const TAB_LABELS: Record<AppTab, string> = {
  airport: 'Estancia chaTLD · Aeropuerto de bots',
  analytics: 'Pro Analytics Dashboard (DEMO)',
  studio: 'Design & Scanner Studio',
  community: 'Creator Feed & Community',
  vault: 'Cloud Vault & Redes',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('airport');
  const [activeAirportPane, setActiveAirportPane] = useState<AirportPane>('chatld');
  const [userTier, setUserTier] = useState<'free' | 'pro' | 'vip'>('pro');
  const [isSubModalOpen, setIsSubModalOpen] = useState<boolean>(false);
  const [isSectionsOpen, setIsSectionsOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [logoutWarnInProfile, setLogoutWarnInProfile] = useState<boolean>(false);
  const [settingsPage, setSettingsPage] = useState<SettingsPage>('settings');

  // Auth session kept strictly in React memory (never persisted in localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUserSession | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(true);
  const [hasRegisteredBefore, setHasRegisteredBefore] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(REGISTERED_ONCE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);

  const [backdropSettings, setBackdropSettings] = useState<CyberBackdropSettings>(() => {
    try {
      const raw = window.localStorage.getItem(BACKDROP_STORAGE_KEY);
      if (!raw) return DEFAULT_BACKDROP_SETTINGS;
      return { ...DEFAULT_BACKDROP_SETTINGS, ...(JSON.parse(raw) as Partial<CyberBackdropSettings>) };
    } catch {
      return DEFAULT_BACKDROP_SETTINGS;
    }
  });

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { hasAnyRegisteredUser?: boolean } | null) => {
        if (!active || !data) return;
        if (data.hasAnyRegisteredUser) {
          setHasRegisteredBefore(true);
          try {
            window.localStorage.setItem(REGISTERED_ONCE_KEY, 'true');
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch(() => {
        // fallback to local flag
      })
      .finally(() => {
        if (active) setIsCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authUser) {
      setAvatarDataUrl(null);
      return;
    }
    try {
      const saved = window.localStorage.getItem(`${AVATAR_STORAGE_PREFIX}${authUser.id}`);
      setAvatarDataUrl(saved || null);
    } catch {
      setAvatarDataUrl(null);
    }
  }, [authUser]);

  const handleUpdateAvatar = (nextUrl: string | null) => {
    setAvatarDataUrl(nextUrl);
    if (!authUser) return;
    try {
      const key = `${AVATAR_STORAGE_PREFIX}${authUser.id}`;
      if (nextUrl) {
        window.localStorage.setItem(key, nextUrl);
      } else {
        window.localStorage.removeItem(key);
      }
    } catch {
      // ignore storage quota errors
    }
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(BACKDROP_STORAGE_KEY, JSON.stringify(backdropSettings));
    } catch {
      // ignore storage quota errors
    }
  }, [backdropSettings]);

  const {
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
  } = useBotAirportState();

  const openSettingsAtPage = (page: SettingsPage) => {
    setSettingsPage(page);
    setIsSettingsOpen(true);
  };

  const handleAuthenticated = ({
    token,
    user,
    isFirstRegistration,
  }: {
    token: string;
    user: AuthUserSession;
    isFirstRegistration: boolean;
  }) => {
    setAuthToken(token);
    setAuthUser(user);
    setHasRegisteredBefore(true);
    setLogoutWarnInProfile(false);
    try {
      window.localStorage.setItem(REGISTERED_ONCE_KEY, 'true');
    } catch {
      // ignore storage errors
    }
    if (isFirstRegistration) {
      setIsProfileOpen(true);
    }
  };

  const performSignOut = async () => {
    const tokenSnapshot = authToken;
    setIsProfileOpen(false);
    setIsSectionsOpen(false);
    setIsSettingsOpen(false);
    setIsSubModalOpen(false);
    setLogoutWarnInProfile(false);
    setAuthToken(null);
    setAuthUser(null);
    setHasRegisteredBefore(true);

    if (tokenSnapshot) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${tokenSnapshot}` },
        });
      } catch {
        // local session cleared already
      }
    }
  };

  const handleFooterSignOutClick = () => {
    if (authUser && !authUser.hasPassword) {
      setLogoutWarnInProfile(true);
      setIsProfileOpen(true);
      return;
    }
    void performSignOut();
  };

  if (isCheckingAuth) {
    return (
      <div className="relative min-h-screen text-neutral-100 flex items-center justify-center">
        <CyberSpaceMatrixBackdrop settings={backdropSettings} />
        <div className="relative z-10 px-5 py-3 rounded-xl bg-[#090814]/85 border border-purple-500/30 text-xs text-neutral-300 font-mono">
          Conectando con Home-Gameta AI...
        </div>
      </div>
    );
  }

  if (!authToken || !authUser) {
    return (
      <div className="relative min-h-screen text-neutral-100 selection:bg-purple-500 selection:text-white">
        <CyberSpaceMatrixBackdrop settings={backdropSettings} />
        <div className="relative z-10">
          <AuthGateView
            initialMode={hasRegisteredBefore ? 'returning-login' : 'new-registration'}
            onAuthenticated={handleAuthenticated}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen text-neutral-100 flex flex-col selection:bg-purple-500 selection:text-white">
      {/* Universal Cyber Space Matrix Backdrop */}
      <CyberSpaceMatrixBackdrop settings={backdropSettings} />

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Clean Minimal Top Bar: Left Settings Button + Brand + Right 3-Dots Sections Trigger + Profile */}
        <header className="sticky top-0 z-40 bg-[#070512]/75 backdrop-blur-md border-b border-purple-500/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            {/* Left Side: Settings Trigger + Brand */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => openSettingsAtPage('settings')}
                aria-label="Abrir ajustes, información, ayuda y privacidad"
                title="Ajustes, Información, Ayuda y Seguridad"
                className="p-2.5 rounded-lg bg-neutral-900/85 hover:bg-neutral-800 border border-purple-500/35 text-purple-200 transition-colors shrink-0"
              >
                <Settings className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/assets/aistudio/1000012446_1_eure_028b95ab.png"
                  alt="Logo Home-Gameta AI"
                  className="w-11 h-11 rounded-lg object-contain bg-[#060814]/80 border border-cyan-500/30 p-0.5 shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm tracking-tight text-neutral-100 truncate">
                    Home-Gameta AI
                  </div>
                  <div className="text-[11px] text-neutral-400 truncate">
                    {TAB_LABELS[activeTab]}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: 3-Dots Sections Menu Trigger + Profile Circle */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsSectionsOpen(true)}
                aria-label="Abrir cuadro de secciones"
                title="Secciones"
                className="p-2.5 rounded-lg bg-neutral-900/85 hover:bg-neutral-800 border border-cyan-500/40 text-cyan-300 transition-colors shrink-0"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setLogoutWarnInProfile(false);
                  setIsProfileOpen(true);
                }}
                aria-label="Abrir perfil de usuario Sistemobile o Google y cambiar foto de galería"
                title={`Perfil (${authUser.provider === 'google' ? 'Google' : 'Sistemobile'}): ${authUser.displayName}`}
                className="relative w-9 h-9 rounded-full overflow-hidden border-2 border-purple-400/70 hover:border-cyan-400 bg-gradient-to-tr from-rose-600 via-purple-600 to-cyan-500 flex items-center justify-center transition-colors shrink-0 focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
              >
                {avatarDataUrl ? (
                  <img
                    src={avatarDataUrl}
                    alt={authUser.displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-bold text-white tracking-tight">
                    {getProfileInitials(authUser.displayName)}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Main Body Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'airport' && (
            <BotAirportHub
              devices={devices}
              networks={networks}
              soulModules={soulModules}
              messages={messages}
              activePane={activeAirportPane}
              onToggleDeviceAirport={toggleDeviceAirport}
              onAddDevice={addDevice}
              onToggleNetwork={toggleNetworkConnection}
              onToggleSoulModule={toggleSoulModule}
              onAddCustomSoulModule={addCustomSoulModule}
              onAppendMessage={appendMessage}
              onResetChaTld={resetChaTld}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard
              onOpenStudio={() => setActiveTab('studio')}
              onUpgradePlan={() => setIsSubModalOpen(true)}
              userTier={userTier}
            />
          )}

          {activeTab === 'studio' && (
            <DesignCanvas
              userTier={userTier}
              onNavigateToDashboard={() => setActiveTab('analytics')}
            />
          )}

          {activeTab === 'community' && (
            <CreatorCommunityFeed
              userTier={userTier}
              onUpgradePlan={() => setIsSubModalOpen(true)}
            />
          )}

          {activeTab === 'vault' && (
            <CloudVaultView
              devices={devices}
              networks={networks}
              onToggleDeviceAirport={toggleDeviceAirport}
              onToggleNetwork={toggleNetworkConnection}
              onOpenAirportHub={() => setActiveTab('airport')}
            />
          )}
        </main>

        {/* Paginated Sections Directory Modal (3-dots button) */}
        <SectionsDirectoryModal
          isOpen={isSectionsOpen}
          onClose={() => setIsSectionsOpen(false)}
          activeTab={activeTab}
          activeAirportPane={activeAirportPane}
          userTier={userTier}
          onNavigateTab={(tab, pane) => {
            setActiveTab(tab);
            if (pane) setActiveAirportPane(pane);
          }}
          onOpenSubscription={() => setIsSubModalOpen(true)}
          onOpenSettingsPage={(page) => openSettingsAtPage(page)}
        />

        {/* Left Settings, App Info, Help, Security & Privacy Drawer */}
        <LeftSettingsDrawer
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          activePage={settingsPage}
          onSelectPage={(page) => setSettingsPage(page)}
          backdropSettings={backdropSettings}
          onUpdateBackdropSettings={setBackdropSettings}
          userTier={userTier}
          onOpenSubscription={() => setIsSubModalOpen(true)}
          injectedModulesCount={soulModules.filter((m) => m.active).length}
          airportDevicesCount={devices.filter((d) => d.inAirport).length}
        />

        {/* Subscription & Monetization Modal */}
        <SubscriptionModal
          isOpen={isSubModalOpen}
          onClose={() => setIsSubModalOpen(false)}
          currentTier={userTier}
          onSelectTier={(newTier) => setUserTier(newTier)}
        />

        {/* Sistemobile / Google User Profile, Registrations, Password & Gallery Avatar Modal */}
        <UserProfileModal
          isOpen={isProfileOpen}
          onClose={() => {
            setLogoutWarnInProfile(false);
            setIsProfileOpen(false);
          }}
          authToken={authToken}
          authUser={authUser}
          avatarDataUrl={avatarDataUrl}
          onUpdateAvatar={handleUpdateAvatar}
          onUserUpdated={setAuthUser}
          userTier={userTier}
          onOpenSubscription={() => setIsSubModalOpen(true)}
          onSignOut={() => void performSignOut()}
          passwordWarningBeforeLogout={logoutWarnInProfile}
          airportDevicesCount={devices.filter((d) => d.inAirport).length}
          connectedNetworksCount={networks.filter((n) => n.connected).length}
          injectedModulesCount={soulModules.filter((m) => m.active).length}
        />

        {/* Bottom Bar with Visible Sign Out Button */}
        <footer className="border-t border-purple-500/20 bg-[#070512]/75 backdrop-blur-sm py-4 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-400">
            <span>
              Home-Gameta AI · Sesión activa: <strong className="text-neutral-200">{authUser.simusaHandle}</strong>
            </span>
            <button
              type="button"
              onClick={handleFooterSignOutClick}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-950/65 hover:bg-rose-900/75 border border-rose-700/60 text-rose-200 font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
