import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import {
  COLORWAY_STYLES,
  PLUSH_APP_ICONS,
  downloadPlushIcon192PNG,
  renderPlushIcon192Base64,
  type PlushAppIcon,
  type PlushColorway,
} from '../data/plushIcons';
import { TEXTURE_URLS, type ControlTheme } from '../data/themes';
import {
  getInstalledPhoneApps,
  launchAndroidPackage,
  launchInstalledAndroidApp,
  pinAndroidNativeShortcut,
  triggerHaptic,
  type InstalledPhoneApp,
} from '../utils/androidBridge';
import { PlushIconTile } from './PlushIconTile';
import { FluffyHeartSVG, PlushDaisySVG, SatinBowSVG } from './ThemeOrnaments';

interface PlushIconsViewProps {
  activeTheme: ControlTheme;
  addedIconIds: string[];
  onToggleHomeIcon: (icon: PlushAppIcon, customLabel: string) => void;
  onApplyAllIcons: (syncWithTheme: boolean) => void;
  onToast: (message: string) => void;
}

/**
 * Renders any arbitrary installed Android app inside a clean, full-size
 * theme-synced 3D velvet/plush icon tile with ZERO mini app badge.
 */
function InstalledAppPlushTile({
  app,
  matchedIcon,
  theme,
  syncWithTheme,
  index,
}: {
  app: InstalledPhoneApp;
  matchedIcon?: PlushAppIcon;
  theme: ControlTheme;
  syncWithTheme: boolean;
  index: number;
}) {
  if (matchedIcon) {
    return (
      <PlushIconTile
        icon={matchedIcon}
        size="md"
        theme={theme}
        syncWithTheme={syncWithTheme}
        index={index}
      />
    );
  }

  // Generic installed app rendered in the exact active velvet/fur/felt/glass aesthetic
  const paletteSlot =
    theme.quickButtonPalette?.[index % (theme.quickButtonPalette.length || 1)];
  const surfaceBg = paletteSlot
    ? paletteSlot
    : index % 2 === 0
    ? theme.tileBg
    : theme.tileAltBg;

  const isDarkTile =
    theme.isDarkSurface ||
    paletteSlot === '#243a5e' ||
    paletteSlot === '#b54630' ||
    paletteSlot === '#29252b' ||
    paletteSlot === '#615c63';

  const depthClass =
    theme.material === 'chocolateGlass'
      ? 'plush-choco-3d gloss-specular'
      : theme.material === 'iceGlass'
      ? 'plush-glass-3d gloss-specular backdrop-blur-md'
      : isDarkTile
      ? 'plush-pillow-dark'
      : 'plush-icon-3d';

  const stitchClass = theme.stitched
    ? isDarkTile
      ? 'stitched-inner-dark'
      : 'stitched-inner'
    : '';

  const showHeartCharm =
    theme.ornament === 'quilted-hearts' ||
    theme.ornament === 'love-felt' ||
    theme.ornament === 'pink-leopard-check';

  const normalizedIconSrc = app.iconBase64
    ? app.iconBase64.startsWith('data:')
      ? app.iconBase64
      : `data:image/png;base64,${app.iconBase64}`
    : null;

  return (
    <div
      className={`relative flex h-[68px] w-[68px] select-none items-center justify-center rounded-[22px] transition-[background,border-color,box-shadow] duration-300 ${depthClass} ${stitchClass}`}
      style={{
        background: surfaceBg,
        border: `1.5px solid ${theme.tileBorder}`,
      }}
    >
      {/* Checkered fur pattern when active */}
      {theme.material === 'checkeredFur' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(45deg, #f29bc0 25%, transparent 25%), linear-gradient(-45deg, #f29bc0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #69626b 75%), linear-gradient(-45deg, transparent 75%, #231f24 75%)',
            backgroundSize: '20px 20px',
            backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0',
          }}
        />
      )}

      {/* Macro plush/velvet/knit/felt texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        style={{
          backgroundImage: `url(${TEXTURE_URLS[theme.material]})`,
          backgroundSize: theme.material === 'knit' ? '90px 90px' : '115px 115px',
          opacity: Math.max(0.3, theme.textureOpacity),
          mixBlendMode: theme.textureBlend,
        }}
      />

      {/* Center cushion holding either clean native app icon or monogram (zero corner mini badge) */}
      <div
        className="relative z-10 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full backdrop-blur-[2px]"
        style={{
          background: isDarkTile ? theme.iconActiveBg : 'rgba(255, 255, 255, 0.82)',
          boxShadow: isDarkTile
            ? '0 4px 12px rgba(0,0,0,0.35), inset 0 1.5px 3px rgba(255,255,255,0.45)'
            : 'inset 0 2px 4px rgba(255,255,255,0.9), 0 4px 10px rgba(45,30,60,0.18)',
        }}
      >
        {normalizedIconSrc ? (
          <img
            src={normalizedIconSrc}
            alt={app.name}
            referrerPolicy="no-referrer"
            className="h-7 w-7 rounded-lg object-contain"
          />
        ) : (
          <span
            className="font-display text-lg font-bold leading-none"
            style={{
              color: isDarkTile ? theme.iconActiveColor : theme.textColor,
            }}
          >
            {app.name.slice(0, 1).toUpperCase()}
          </span>
        )}
      </div>

      {/* Subtle matching charm */}
      {index % 2 === 0 ? (
        <div className="pointer-events-none absolute -right-1.5 -top-1.5 z-20">
          {showHeartCharm ? (
            <FluffyHeartSVG
              color={theme.accentHex}
              highlight="#ffe3f0"
              className="h-5 w-5"
            />
          ) : (
            <PlushDaisySVG
              petalColor={theme.ornament === 'pink-daisy' ? '#ffb8d1' : '#ffffff'}
              centerColor={theme.accentHex}
              className="h-5 w-5"
            />
          )}
        </div>
      ) : (
        <div className="pointer-events-none absolute -bottom-1.5 left-1/2 z-20 -translate-x-1/2">
          <SatinBowSVG
            primary={theme.accentHex}
            secondary="#fff4f8"
            shadow={isDarkTile ? '#1c1418' : theme.textColor}
            className="h-4 w-7"
          />
        </div>
      )}
    </div>
  );
}

export function PlushIconsView({
  activeTheme,
  addedIconIds,
  onToggleHomeIcon,
  onApplyAllIcons,
  onToast,
}: PlushIconsViewProps) {
  const [sectionTab, setSectionTab] = useState<'installed' | 'pack'>('installed');
  const [syncWithTheme, setSyncWithTheme] = useState(true);
  const [colorFilter, setColorFilter] = useState<'all' | PlushColorway>('all');
  const [query, setQuery] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<PlushAppIcon | null>(null);
  const [customLabel, setCustomLabel] = useState('');
  const [installState, setInstallState] = useState<'configure' | 'pinning' | 'installed'>('configure');
  const [badgePreviewUrl, setBadgePreviewUrl] = useState<string>('');
  const [appliedAllPulse, setAppliedAllPulse] = useState(false);

  // Real installed Android phone apps from window.AndroidNative.getInstalledApps()
  const [installedApps, setInstalledApps] = useState<InstalledPhoneApp[]>([]);
  const [loadedFromNative, setLoadedFromNative] = useState(false);

  const loadDeviceApps = (notify = false) => {
    const { apps, fromNative } = getInstalledPhoneApps();
    if (fromNative && apps.length > 0) {
      setInstalledApps(apps);
      setLoadedFromNative(true);
      if (notify) onToast(`Loaded ${apps.length} installed phone apps`);
    } else {
      // Preview fallback populated with real Android app packages so grid is immediately usable
      setInstalledApps(
        PLUSH_APP_ICONS.map((item) => ({
          name: item.name,
          packageName: item.packageName,
        }))
      );
      setLoadedFromNative(false);
      if (notify) onToast('Refreshed app drawer list');
    }
  };

  useEffect(() => {
    loadDeviceApps(false);
  }, []);

  const iconByPackage = useMemo(() => {
    const map = new Map<string, PlushAppIcon>();
    for (const icon of PLUSH_APP_ICONS) {
      map.set(icon.packageName.toLowerCase(), icon);
    }
    return map;
  }, []);

  const filteredInstalledApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return installedApps;
    return installedApps.filter(
      (app) =>
        app.name.toLowerCase().includes(q) ||
        app.packageName.toLowerCase().includes(q)
    );
  }, [installedApps, query]);

  const filteredIcons = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLUSH_APP_ICONS.filter((item) => {
      const matchColor =
        syncWithTheme || colorFilter === 'all' || item.colorway === colorFilter;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.packageName.toLowerCase().includes(q);
      return matchColor && matchQuery;
    });
  }, [colorFilter, query, syncWithTheme]);

  const allApplied = addedIconIds.length >= PLUSH_APP_ICONS.length;

  const openModal = (icon: PlushAppIcon) => {
    triggerHaptic(10);
    setSelectedIcon(icon);
    setCustomLabel(icon.name);
    setInstallState('configure');
    setBadgePreviewUrl('');
  };

  const handleApplyAllClick = () => {
    triggerHaptic(20);
    onApplyAllIcons(syncWithTheme);
    setAppliedAllPulse(true);
    window.setTimeout(() => setAppliedAllPulse(false), 750);
  };

  const handleLaunchInstalledApp = (app: InstalledPhoneApp) => {
    const matched = iconByPackage.get(app.packageName.toLowerCase());
    const launched = launchInstalledAndroidApp(app.packageName, matched?.actionIntent);
    onToast(
      launched
        ? `Launching ${app.name}`
        : `Opening ${app.name} (${app.packageName})`
    );
  };

  /**
   * Draws the exact 3D plush icon onto a 192x192 <canvas> as a base64 PNG
   * and invokes `window.AndroidNative.pinShortcut(appName, packageName, iconBase64)`.
   */
  const handleInstallShortcut = async () => {
    if (!selectedIcon || installState === 'pinning') return;
    triggerHaptic(16);
    setInstallState('pinning');

    const appName = customLabel.trim() || selectedIcon.name;
    const themeForExport = syncWithTheme ? activeTheme : undefined;

    try {
      const iconBase64 = await renderPlushIcon192Base64(selectedIcon, themeForExport);
      setBadgePreviewUrl(iconBase64);

      const nativePinned = pinAndroidNativeShortcut(
        appName,
        selectedIcon.packageName,
        iconBase64
      );

      onToggleHomeIcon(selectedIcon, appName);
      setInstallState('installed');

      if (nativePinned) {
        onToast(`Pinned "${appName}" velvet icon to your Home Screen!`);
      } else {
        if (iconBase64) {
          const link = document.createElement('a');
          link.download = `${selectedIcon.id}-velvet-192.png`;
          link.href = iconBase64;
          link.click();
        }
        onToast(`Saved 192×192 "${appName}" icon & added to Home preview`);
      }
    } catch {
      setInstallState('configure');
      onToast('Could not generate plush icon PNG. Please try again.');
    }
  };

  const handleLaunchAppOnly = () => {
    if (!selectedIcon) return;
    const { launched } = launchAndroidPackage(
      selectedIcon.packageName,
      selectedIcon.actionIntent
    );
    onToast(
      launched
        ? `Launching ${selectedIcon.name} (${selectedIcon.packageName})`
        : `Android intent ready: ${selectedIcon.packageName}`
    );
  };

  const handleDownloadOnly = async () => {
    if (!selectedIcon) return;
    const url = await downloadPlushIcon192PNG(
      selectedIcon,
      syncWithTheme ? activeTheme : undefined
    );
    setBadgePreviewUrl(url);
    onToast(`Downloaded 192×192 "${customLabel.trim() || selectedIcon.name}" PNG`);
  };

  return (
    <section className="mx-auto w-full max-w-5xl pb-6">
      {/* Section Header + One-Tap Apply All Plush Icons */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl text-balance">
            Velvet Home Launcher & Plush Icons
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {sectionTab === 'installed'
              ? `${filteredInstalledApps.length} installed phone apps · Auto-styled in ${activeTheme.name} · Tap to launch directly`
              : syncWithTheme
              ? `24 custom plush icons synced to ${activeTheme.name}`
              : 'Classic Pastel Pack · Lavender, baby blue, and cream fur'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleApplyAllClick}
          className="tactile-press relative flex h-12 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-2xl px-5 text-sm font-semibold shadow-md"
          style={{
            background: activeTheme.ctaGradient,
            color: activeTheme.ctaTextColor,
            boxShadow: `0 10px 24px -6px ${activeTheme.accentGlow}`,
          }}
        >
          {appliedAllPulse && (
            <span
              aria-hidden="true"
              className="animate-theme-ripple pointer-events-none absolute left-1/2 top-1/2 h-24 w-24 rounded-full bg-white/45"
            />
          )}
          {allApplied ? (
            <Check className="h-4 w-4" strokeWidth={2.6} />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          <span className="whitespace-nowrap">
            {allApplied ? 'All 24 Plush Icons Active' : 'Apply All Plush Icons'}
          </span>
        </button>
      </div>

      {/* View Switcher (Installed Phone Apps vs 24 Custom Shortcuts) + Search */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-2xl bg-stone-200/70 p-1">
            <button
              type="button"
              onClick={() => setSectionTab('installed')}
              className={`min-h-[38px] whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                sectionTab === 'installed'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Installed Phone Apps ({installedApps.length})
            </button>
            <button
              type="button"
              onClick={() => setSectionTab('pack')}
              className={`min-h-[38px] whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                sectionTab === 'pack'
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              24 Pin Shortcuts
            </button>
          </div>

          {/* Sync Mode Toggle */}
          <div className="inline-flex items-center gap-1 rounded-2xl bg-stone-200/70 p-1">
            <button
              type="button"
              onClick={() => setSyncWithTheme(true)}
              className={`min-h-[38px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors ${
                syncWithTheme
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Synced
            </button>
            <button
              type="button"
              onClick={() => setSyncWithTheme(false)}
              className={`min-h-[38px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors ${
                !syncWithTheme
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Pastel
            </button>
          </div>

          {sectionTab === 'pack' && !syncWithTheme && (
            <div className="inline-flex items-center gap-1 rounded-2xl bg-stone-200/70 p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'lavender', label: 'Lavender' },
                  { id: 'baby-blue', label: 'Blue' },
                  { id: 'cream', label: 'Cream' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setColorFilter(tab.id)}
                  className={`min-h-[38px] whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition-colors ${
                    colorFilter === tab.id
                      ? 'bg-white text-stone-900 shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                sectionTab === 'installed' ? 'Search installed apps...' : 'Search shortcuts...'
              }
              aria-label="Search apps"
              className="h-11 w-full rounded-2xl border border-stone-200/90 bg-white pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none"
            />
          </div>

          {sectionTab === 'installed' && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                loadDeviceApps(true);
              }}
              aria-label="Refresh installed phone apps"
              title="Refresh installed phone apps"
              className="tactile-press flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-stone-200/90 bg-white text-stone-700 hover:bg-stone-50"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* SECTION A: Installed Phone Apps Grid (Direct Native Launch, ZERO mini app badge!) */}
      {sectionTab === 'installed' ? (
        <div>
          <div className="mb-3 flex items-center justify-between text-xs text-stone-500">
            <span>
              {loadedFromNative
                ? 'Live apps from Android device · Zero shortcut watermark'
                : 'Device launcher preview · Connects to AndroidNative.getInstalledApps() on APK'}
            </span>
          </div>

          {filteredInstalledApps.length === 0 ? (
            <div className="rounded-3xl border border-stone-200 bg-white/80 py-14 text-center">
              <p className="text-sm font-medium text-stone-600">
                No installed apps match "{query}".
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-x-2.5 gap-y-5 sm:grid-cols-5 md:grid-cols-6">
              {filteredInstalledApps.map((app, idx) => {
                const matched = iconByPackage.get(app.packageName.toLowerCase());
                return (
                  <button
                    key={app.packageName}
                    type="button"
                    onClick={() => handleLaunchInstalledApp(app)}
                    className="tactile-press group flex flex-col items-center rounded-2xl p-1.5 text-center transition-colors hover:bg-white/75 focus-visible:outline-2 focus-visible:outline-stone-900"
                  >
                    <InstalledAppPlushTile
                      app={app}
                      matchedIcon={matched}
                      theme={activeTheme}
                      syncWithTheme={syncWithTheme}
                      index={idx}
                    />
                    <span className="mt-2 w-full truncate text-xs font-semibold text-stone-800">
                      {app.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : /* SECTION B: 24 Custom Plush Shortcuts Pack (Pin 192x192 Icon Modal) */
      filteredIcons.length === 0 ? (
        <div className="rounded-3xl border border-stone-200 bg-white/80 py-14 text-center">
          <p className="text-sm font-medium text-stone-600">
            No icons match "{query}".
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setColorFilter('all');
            }}
            className="mt-3 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 md:grid-cols-6">
          {filteredIcons.map((icon, idx) => {
            const isAdded = addedIconIds.includes(icon.id);
            return (
              <button
                key={icon.id}
                type="button"
                onClick={() => openModal(icon)}
                className="tactile-press group flex flex-col items-center rounded-2xl p-2 text-center transition-colors hover:bg-white/75 focus-visible:outline-2 focus-visible:outline-stone-900"
              >
                <div className="relative">
                  <PlushIconTile
                    icon={icon}
                    size="md"
                    theme={activeTheme}
                    syncWithTheme={syncWithTheme}
                    index={idx}
                  />
                  {isAdded && (
                    <span
                      title="Active on Home Screen"
                      className="absolute -bottom-1 -right-1 z-30 flex h-5 w-5 items-center justify-center rounded-full bg-stone-900 text-white shadow-sm"
                    >
                      <Check className="h-3 w-3" strokeWidth={2.8} />
                    </span>
                  )}
                </div>
                <span className="mt-2.5 w-full truncate text-xs font-semibold text-stone-800">
                  {icon.name}
                </span>
                <span className="text-[11px] text-stone-500">
                  {syncWithTheme
                    ? activeTheme.name.split(' ')[0]
                    : COLORWAY_STYLES[icon.colorway].label.replace(' Fur', '')}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* One-Tap "Apply & Add to Home Screen" Shortcut Modal */}
      {selectedIcon && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plush-icon-modal-title"
          onClick={() => setSelectedIcon(null)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[28px] bg-[#fbf8f5] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-stone-300 sm:hidden" />

            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="plush-icon-modal-title"
                  className="font-display text-xl font-semibold text-stone-900"
                >
                  {installState === 'installed'
                    ? 'Plush Icon Pinned'
                    : 'Add Icon to Home Screen'}
                </h2>
                <p className="mt-0.5 truncate text-xs text-stone-500">
                  192×192 PNG · {selectedIcon.packageName}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setSelectedIcon(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-stone-200/75 text-stone-700 hover:bg-stone-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className="mt-4 flex flex-col items-center justify-center rounded-3xl py-6"
              style={{ background: activeTheme.wallpaperGradient }}
            >
              {installState === 'installed' && badgePreviewUrl ? (
                <img
                  src={badgePreviewUrl}
                  alt={`${customLabel || selectedIcon.name} 192x192 plush icon`}
                  referrerPolicy="no-referrer"
                  className="h-28 w-28 rounded-[28px] shadow-xl"
                />
              ) : (
                <PlushIconTile
                  icon={selectedIcon}
                  size="lg"
                  theme={activeTheme}
                  syncWithTheme={syncWithTheme}
                />
              )}
              <span className="mt-3 text-sm font-semibold text-white drop-shadow-sm">
                {customLabel.trim() || selectedIcon.name}
              </span>
            </div>

            <div className="mt-4">
              <label
                htmlFor="shortcut-label"
                className="block text-xs font-semibold text-stone-700"
              >
                Home Screen App Name
              </label>
              <input
                id="shortcut-label"
                type="text"
                maxLength={18}
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-stone-200 bg-white px-3.5 text-sm font-medium text-stone-900 focus:border-stone-500 focus:outline-none"
              />
            </div>

            <div className="mt-4 rounded-2xl border border-stone-200/80 bg-white p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-900">
                <Smartphone className="h-4 w-4 text-stone-600" />
                <span>Direct Home Screen Shortcut</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                Renders this exact 3D plush icon at <strong className="text-stone-900">192×192px</strong> and pins a shortcut linked to{' '}
                <span className="font-mono text-[11px] text-stone-800">{selectedIcon.packageName}</span> onto your Android home screen.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={installState === 'pinning'}
                onClick={() => void handleInstallShortcut()}
                className="tactile-press flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow-md disabled:opacity-70"
                style={{
                  background: activeTheme.ctaGradient,
                  color: activeTheme.ctaTextColor,
                }}
              >
                {installState === 'pinning' ? (
                  <span className="whitespace-nowrap">Rendering 192×192 Icon...</span>
                ) : installState === 'installed' ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                    <span className="whitespace-nowrap">Applied to Home Screen · Pin Again</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span className="whitespace-nowrap">Apply & Add to Home Screen</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleLaunchAppOnly}
                  className="tactile-press flex h-11 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="truncate">Open {selectedIcon.name}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleDownloadOnly()}
                  className="tactile-press flex h-11 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="whitespace-nowrap">Save 192px PNG</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
