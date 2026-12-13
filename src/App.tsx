import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Grid2x2,
  Lock,
  Palette,
  SlidersHorizontal,
} from 'lucide-react';
import {
  PLUSH_APP_ICONS,
  renderPlushIcon192Base64,
  type PlushAppIcon,
} from './data/plushIcons';
import {
  CONTROL_THEMES,
  FREE_THEME_IDS,
  type ControlTheme,
} from './data/themes';
import {
  applyFullAndroidTheme,
  pinAndroidNativeShortcut,
  setRealTorch,
  triggerHaptic,
} from './utils/androidBridge';
import {
  ControlCenterView,
  INITIAL_CC_STATE,
  type ControlCenterState,
} from './components/ControlCenterView';
import {
  ActivatedOverlayModal,
  MiniCalculatorModal,
  QuickSettingsModal,
  RewardUnlockModal,
  ScreenFlashOverlay,
} from './components/Modals';
import { PlushIconsView } from './components/PlushIconsView';
import { ThemeGalleryView } from './components/ThemeGalleryView';

type AppTab = 'control' | 'themes' | 'icons';

const STORAGE_UNLOCKED_KEY = 'velvet_cc_unlocked_v1';
const STORAGE_ACTIVE_KEY = 'velvet_cc_active_v1';
const STORAGE_ACTIVATED_KEY = 'velvet_cc_activated_v1';
const STORAGE_ICONS_KEY = 'velvet_cc_home_icons_v1';

const DEFAULT_HOME_ICONS = PLUSH_APP_ICONS.slice(0, 6).map((i) => ({
  id: i.id,
  label: i.name,
}));

function loadStoredArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('control');
  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_ACTIVE_KEY) || CONTROL_THEMES[0].id;
    } catch {
      return CONTROL_THEMES[0].id;
    }
  });

  const [activatedThemeId, setActivatedThemeId] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_ACTIVATED_KEY) || CONTROL_THEMES[0].id;
    } catch {
      return CONTROL_THEMES[0].id;
    }
  });

  const [activationRippleKey, setActivationRippleKey] = useState(0);

  const [unlockedIds, setUnlockedIds] = useState<string[]>(() => {
    const stored = loadStoredArray<string>(STORAGE_UNLOCKED_KEY, FREE_THEME_IDS);
    return Array.from(new Set([...FREE_THEME_IDS, ...stored]));
  });

  const [homeIcons, setHomeIcons] = useState<{ id: string; label: string }[]>(() =>
    loadStoredArray(STORAGE_ICONS_KEY, DEFAULT_HOME_ICONS)
  );

  const [ccState, setCcState] = useState<ControlCenterState>(INITIAL_CC_STATE);
  const [unlockModalTheme, setUnlockModalTheme] = useState<ControlTheme | null>(null);
  const [activatedOverlayOpen, setActivatedOverlayOpen] = useState(false);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Track right-edge swipe touch start so users can genuinely swipe edge to open anytime
  const edgeSwipeStartX = useRef<number | null>(null);

  const activeTheme = useMemo(
    () => CONTROL_THEMES.find((t) => t.id === activeThemeId) || CONTROL_THEMES[0],
    [activeThemeId]
  );

  const activatedTheme = useMemo(
    () => CONTROL_THEMES.find((t) => t.id === activatedThemeId) || CONTROL_THEMES[0],
    [activatedThemeId]
  );

  const isCurrentUnlocked = unlockedIds.includes(activeTheme.id);
  const isCurrentActivated =
    isCurrentUnlocked && activatedThemeId === activeTheme.id;

  // Release camera torch cleanly if app unmounts
  useEffect(() => {
    return () => {
      void setRealTorch(false);
    };
  }, []);

  // Global Right-Edge Swipe Detector ("Swipe Edge to Open Anytime")
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      if (touch.clientX >= window.innerWidth - 28) {
        edgeSwipeStartX.current = touch.clientX;
      } else {
        edgeSwipeStartX.current = null;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (edgeSwipeStartX.current === null) return;
      const touch = e.touches[0];
      if (!touch) return;
      if (edgeSwipeStartX.current - touch.clientX > 44) {
        edgeSwipeStartX.current = null;
        triggerHaptic(18);
        setActivatedOverlayOpen(true);
      }
    };

    const handleTouchEnd = () => {
      edgeSwipeStartX.current = null;
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  // Persist user customizations locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ACTIVE_KEY, activeThemeId);
    } catch {
      // ignore
    }
  }, [activeThemeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ACTIVATED_KEY, activatedThemeId);
    } catch {
      // ignore
    }
  }, [activatedThemeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_UNLOCKED_KEY, JSON.stringify(unlockedIds));
    } catch {
      // ignore
    }
  }, [unlockedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_ICONS_KEY, JSON.stringify(homeIcons));
    } catch {
      // ignore
    }
  }, [homeIcons]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const id = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(id);
  }, [toastMsg]);

  /**
   * One-Tap "Apply Theme & Activate" Magic:
   * Calls `window.AndroidNative.applyFullTheme(JSON.stringify(activeTheme))` so Android
   * prompts to set Velvet Control as the Home Theme Launcher (transforming all installed
   * phone apps into matching plush/velvet icons) and activates the floating edge overlay.
   */
  const applyAndActivateTheme = (theme: ControlTheme, openOverlayIfAlreadyActive = false) => {
    triggerHaptic(22);
    const wasAlreadyActivated = activatedThemeId === theme.id && activeThemeId === theme.id;
    setActiveThemeId(theme.id);
    setActivatedThemeId(theme.id);
    setActivationRippleKey((k) => k + 1);
    setActiveTab('control');

    const { launcherPrompted } = applyFullAndroidTheme(theme);

    if (wasAlreadyActivated && openOverlayIfAlreadyActive) {
      setActivatedOverlayOpen(true);
    } else if (launcherPrompted) {
      showToast('Velvet Home Launcher active! All phone apps styled.');
    } else {
      showToast('Theme Applied! Swipe from Right Edge Anytime');
    }
  };

  const handleSelectThemeFromGallery = (theme: ControlTheme) => {
    if (unlockedIds.includes(theme.id)) {
      applyAndActivateTheme(theme, false);
    } else {
      triggerHaptic(12);
      setActiveThemeId(theme.id);
      setActiveTab('control');
      showToast(`Live previewing ${theme.name}`);
    }
  };

  const handleQuickSwitchTheme = (theme: ControlTheme) => {
    triggerHaptic(10);
    setActiveThemeId(theme.id);
    setActivationRippleKey((k) => k + 1);
  };

  const handleUnlockComplete = (theme: ControlTheme) => {
    setUnlockedIds((prev) => Array.from(new Set([...prev, theme.id])));
    setUnlockModalTheme(null);
    applyAndActivateTheme(theme, false);
  };

  const handleUnlockAll = () => {
    setUnlockedIds(CONTROL_THEMES.map((t) => t.id));
    showToast(`All ${CONTROL_THEMES.length} plush & velvet themes unlocked`);
  };

  const handleResetUnlocks = () => {
    setUnlockedIds(FREE_THEME_IDS);
    if (!FREE_THEME_IDS.includes(activeThemeId)) {
      setActiveThemeId(CONTROL_THEMES[0].id);
      setActivatedThemeId(CONTROL_THEMES[0].id);
    }
    setSettingsOpen(false);
    showToast('Reset to the 3 Free Starter themes');
  };

  const handleToggleHomeIcon = (icon: PlushAppIcon, customLabel: string) => {
    setHomeIcons((prev) => {
      const exists = prev.some((item) => item.id === icon.id);
      if (exists) {
        return prev.map((item) =>
          item.id === icon.id ? { ...item, label: customLabel } : item
        );
      }
      return [{ id: icon.id, label: customLabel }, ...prev];
    });
  };

  const handleApplyAllIcons = (syncWithTheme: boolean) => {
    const allEntries = PLUSH_APP_ICONS.map((icon) => ({
      id: icon.id,
      label: icon.name,
    }));
    setHomeIcons(allEntries);

    const themeForExport = syncWithTheme ? activeTheme : undefined;

    // Render exact 192x192 base64 PNGs and pin via window.AndroidNative.pinShortcut
    void (async () => {
      let pinnedCount = 0;
      for (const icon of PLUSH_APP_ICONS) {
        const iconBase64 = await renderPlushIcon192Base64(icon, themeForExport);
        if (pinAndroidNativeShortcut(icon.name, icon.packageName, iconBase64)) {
          pinnedCount += 1;
        }
      }
      if (pinnedCount > 0) {
        showToast(`Pinned ${pinnedCount} ${activeTheme.name} plush icons to Home Screen!`);
      } else {
        showToast(`All 24 ${activeTheme.name} plush icons synced & ready!`);
      }
    })();
  };

  const handleTurnOffScreenFlash = () => {
    void setRealTorch(false);
    setCcState((p) => ({
      ...p,
      flashlight: false,
      screenFlashActive: false,
    }));
    showToast('Flashlight turned off');
  };

  const isMobileFullscreenControl = activeTab === 'control';

  return (
    <div className="min-h-[100dvh] w-full max-w-[100vw] overflow-x-hidden bg-[#f6f2ee] text-stone-900">
      {/* Subtle Right-Edge Swipe Handle to open Active Control Center anytime */}
      {!activatedOverlayOpen && (
        <button
          type="button"
          onClick={() => {
            triggerHaptic(16);
            setActivatedOverlayOpen(true);
          }}
          aria-label="Swipe or tap edge to open active Control Center"
          title="Open Active Control Center"
          className="fixed right-0 top-1/2 z-30 flex h-24 w-2.5 -translate-y-1/2 items-center justify-center rounded-l-full opacity-75 transition-all hover:w-4 hover:opacity-100"
          style={{
            background: activatedTheme.ctaGradient,
            boxShadow: `-2px 0 12px ${activatedTheme.accentGlow}`,
          }}
        >
          <span className="h-8 w-[3px] rounded-full bg-white/80" />
        </button>
      )}

      {/* Top Bar: Hidden on mobile fullscreen Control Center tab for clean edge-to-edge height */}
      <header
        className={`sticky top-0 z-30 border-b border-stone-200/80 bg-[#f6f2ee]/92 backdrop-blur-md ${
          isMobileFullscreenControl ? 'hidden lg:block' : 'block'
        }`}
      >
        <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('control')}
            className="font-display shrink-0 whitespace-nowrap text-lg font-semibold tracking-tight text-stone-900"
          >
            Velvet Control
          </button>

          {/* Desktop Inline Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-stone-600 md:flex"
          >
            {(
              [
                { id: 'control', label: 'Control Center' },
                { id: 'themes', label: '19 Themes' },
                { id: 'icons', label: 'Plush Icons' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 whitespace-nowrap py-1 transition-colors ${
                  activeTab === item.id
                    ? 'border-b-2 border-stone-900 font-semibold text-stone-900'
                    : 'hover:text-stone-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Contextual single action */}
          <button
            type="button"
            onClick={() =>
              isCurrentUnlocked
                ? applyAndActivateTheme(activeTheme, true)
                : setUnlockModalTheme(activeTheme)
            }
            className="tactile-press shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-semibold shadow-xs"
            style={{
              background: activeTheme.ctaGradient,
              color: activeTheme.ctaTextColor,
            }}
          >
            {isCurrentUnlocked ? 'Apply & Activate' : 'Unlock Free'}
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main
        className={
          isMobileFullscreenControl
            ? 'mx-auto w-full max-w-[100vw] pb-16 lg:max-w-6xl lg:px-6 lg:pb-24 lg:pt-8'
            : 'mx-auto max-w-6xl px-4 pb-24 pt-5 sm:px-6 lg:pt-8'
        }
      >
        {activeTab === 'control' && (
          <div className="grid grid-cols-1 items-start lg:grid-cols-12 lg:gap-10">
            {/* Primary Focal Anchor: Fullscreen Mobile Edge-to-Edge / Desktop Portrait Frame */}
            <div className="w-full lg:col-span-6 xl:col-span-5">
              <ControlCenterView
                theme={activeTheme}
                isUnlocked={isCurrentUnlocked}
                isThemeActivated={isCurrentActivated}
                activationRippleKey={activationRippleKey}
                ccState={ccState}
                setCcState={setCcState}
                onActivate={() => applyAndActivateTheme(activeTheme, true)}
                onOpenLiveOverlay={() => setActivatedOverlayOpen(true)}
                onRequestUnlock={(t) => setUnlockModalTheme(t)}
                onOpenCalculator={() => setCalculatorOpen(true)}
                onOpenSettings={() => setSettingsOpen(true)}
                onToast={showToast}
              />

              {/* Mobile Quick-Switch Texture Rail directly below fullscreen Control Center */}
              <div className="bg-[#f6f2ee] px-4 pb-6 pt-4 lg:hidden">
                <div className="mb-2.5 flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-stone-700">
                    Quick Switch Textures
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('themes')}
                    className="text-xs font-semibold text-stone-900 underline underline-offset-4"
                  >
                    View all {CONTROL_THEMES.length}
                  </button>
                </div>

                <div className="flex gap-2.5 overflow-x-auto pb-2 no-scrollbar">
                  {CONTROL_THEMES.map((t) => {
                    const selected = t.id === activeTheme.id;
                    const unlocked = unlockedIds.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleQuickSwitchTheme(t)}
                        className={`tactile-press relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl transition-transform ${
                          selected
                            ? 'ring-2 ring-stone-900 ring-offset-2 ring-offset-[#f6f2ee]'
                            : ''
                        }`}
                        style={{ background: t.wallpaperGradient }}
                        aria-label={t.name}
                        title={t.name}
                      >
                        <span
                          className="h-6 w-6 rounded-lg shadow-sm"
                          style={{
                            background: t.tileBg,
                            border: `1px solid ${t.tileBorder}`,
                          }}
                        />
                        {!unlocked && (
                          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-black/55 text-white">
                            <Lock className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Desktop Editorial Studio Companion Column */}
            <aside className="hidden lg:col-span-6 lg:block xl:col-span-7">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-stone-500">
                  Theme {String(activeTheme.number).padStart(2, '0')} of{' '}
                  {CONTROL_THEMES.length} · {activeTheme.materialLabel} ·{' '}
                  {isCurrentActivated
                    ? 'Active on Device'
                    : activeTheme.isFree
                    ? 'Free Starter'
                    : isCurrentUnlocked
                    ? 'Unlocked'
                    : 'Reward Unlock'}
                </p>

                <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight text-stone-900 text-balance">
                  {activeTheme.name}
                </h1>

                <p className="mt-3 text-base leading-relaxed text-stone-600">
                  {activeTheme.subtitle}
                </p>

                <div className="my-6 h-px w-full bg-stone-200/90" />

                {/* Interactive Theme Swatch Wall (All 20 Themes) */}
                <div>
                  <div className="mb-3.5 flex items-baseline justify-between">
                    <h2 className="text-sm font-semibold text-stone-900">
                      Instant Texture Switcher
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('themes')}
                      className="text-xs font-semibold text-stone-600 hover:text-stone-900"
                    >
                      Open full gallery →
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-2.5 xl:grid-cols-5">
                    {CONTROL_THEMES.map((t) => {
                      const selected = t.id === activeTheme.id;
                      const unlocked = unlockedIds.includes(t.id);
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleQuickSwitchTheme(t)}
                          className={`tactile-press group flex flex-col items-start rounded-2xl border p-2 text-left transition-all ${
                            selected
                              ? 'border-stone-900 bg-white shadow-sm'
                              : 'border-stone-200/80 bg-white/60 hover:bg-white'
                          }`}
                        >
                          <div
                            className="relative h-12 w-full rounded-xl p-1.5"
                            style={{ background: t.wallpaperGradient }}
                          >
                            <div
                              className="h-full w-2/3 rounded-lg shadow-xs"
                              style={{
                                background: t.tileBg,
                                border: `1px solid ${t.tileBorder}`,
                              }}
                            />
                            {selected ? (
                              <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-stone-900 text-white">
                                <Check className="h-2.5 w-2.5" strokeWidth={2.8} />
                              </span>
                            ) : !unlocked ? (
                              <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/55 text-white">
                                <Lock className="h-2.5 w-2.5" />
                              </span>
                            ) : null}
                          </div>
                          <span className="mt-1.5 w-full truncate text-[11px] font-semibold text-stone-800">
                            {t.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Auto-Synced 3D Plush Icons Callout */}
                <div className="mt-7 flex items-center justify-between border-t border-stone-200/90 pt-6">
                  <div>
                    <h2 className="text-sm font-semibold text-stone-900">
                      24 Plush App Icons Auto-Synced to {activeTheme.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-600">
                      Icons automatically adapt their texture and colors whenever you switch themes.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('icons')}
                    className="tactile-press shrink-0 whitespace-nowrap rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-900 hover:bg-stone-50"
                  >
                    Open Plush Icons
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'themes' && (
          <ThemeGalleryView
            activeThemeId={activatedThemeId}
            unlockedIds={unlockedIds}
            onSelectTheme={handleSelectThemeFromGallery}
            onRequestUnlock={(t) => setUnlockModalTheme(t)}
            onUnlockAll={handleUnlockAll}
          />
        )}

        {activeTab === 'icons' && (
          <PlushIconsView
            activeTheme={activeTheme}
            addedIconIds={homeIcons.map((i) => i.id)}
            onToggleHomeIcon={handleToggleHomeIcon}
            onApplyAllIcons={handleApplyAllIcons}
            onToast={showToast}
          />
        )}
      </main>

      {/* Fixed Bottom Navigation Bar (3 Tabs — Thumb-Zone Ergonomics) */}
      <nav
        aria-label="Bottom tab navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-stone-200/90 bg-white/92 backdrop-blur-md pb-safe"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-3 items-center px-2">
          {(
            [
              {
                id: 'control',
                label: 'Control Center',
                icon: SlidersHorizontal,
              },
              {
                id: 'themes',
                label: '19 Themes',
                icon: Palette,
              },
              {
                id: 'icons',
                label: 'Plush Icons',
                icon: Grid2x2,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl transition-colors ${
                  active ? 'text-stone-950' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <Icon
                  className="h-[21px] w-[21px]"
                  strokeWidth={active ? 2.4 : 1.9}
                  style={active ? { color: activeTheme.accentHex } : undefined}
                />
                <span
                  className={`mt-1 whitespace-nowrap text-[11px] tracking-tight ${
                    active ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Subtle Ephemeral Action Toast */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed bottom-20 left-1/2 z-50 max-w-[90vw] -translate-x-1/2 truncate rounded-2xl bg-stone-900/92 px-4 py-2.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md"
        >
          {toastMsg}
        </div>
      )}

      {/* Bright Screen Flash Fallback Overlay */}
      <ScreenFlashOverlay
        active={ccState.screenFlashActive}
        onTurnOff={handleTurnOffScreenFlash}
      />

      {/* Interactive Modals */}
      <RewardUnlockModal
        theme={unlockModalTheme}
        onClose={() => setUnlockModalTheme(null)}
        onUnlockComplete={handleUnlockComplete}
      />

      <ActivatedOverlayModal
        open={activatedOverlayOpen}
        onClose={() => setActivatedOverlayOpen(false)}
        theme={activatedTheme}
        ccState={ccState}
        setCcState={setCcState}
        homeIcons={homeIcons}
        onOpenCalculator={() => setCalculatorOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onToast={showToast}
      />

      <MiniCalculatorModal
        open={calculatorOpen}
        onClose={() => setCalculatorOpen(false)}
        theme={activeTheme}
      />

      <QuickSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        unlockedCount={unlockedIds.length}
        totalCount={CONTROL_THEMES.length}
        onResetUnlocks={handleResetUnlocks}
        onUnlockAll={handleUnlockAll}
      />
    </div>
  );
}
