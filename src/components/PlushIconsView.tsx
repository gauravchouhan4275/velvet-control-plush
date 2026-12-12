import { useMemo, useState } from 'react';
import {
  Check,
  Download,
  ExternalLink,
  Plus,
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
import type { ControlTheme } from '../data/themes';
import {
  launchAndroidPackage,
  pinAndroidNativeShortcut,
  triggerHaptic,
} from '../utils/androidBridge';
import { PlushIconTile } from './PlushIconTile';

interface PlushIconsViewProps {
  activeTheme: ControlTheme;
  addedIconIds: string[];
  onToggleHomeIcon: (icon: PlushAppIcon, customLabel: string) => void;
  onApplyAllIcons: (syncWithTheme: boolean) => void;
  onToast: (message: string) => void;
}

export function PlushIconsView({
  activeTheme,
  addedIconIds,
  onToggleHomeIcon,
  onApplyAllIcons,
  onToast,
}: PlushIconsViewProps) {
  const [syncWithTheme, setSyncWithTheme] = useState(true);
  const [colorFilter, setColorFilter] = useState<'all' | PlushColorway>('all');
  const [query, setQuery] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<PlushAppIcon | null>(null);
  const [customLabel, setCustomLabel] = useState('');
  const [installState, setInstallState] = useState<'configure' | 'pinning' | 'installed'>('configure');
  const [badgePreviewUrl, setBadgePreviewUrl] = useState<string>('');
  const [appliedAllPulse, setAppliedAllPulse] = useState(false);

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

  /**
   * Draws the exact 3D plush icon onto a 192x192 <canvas> as a base64 PNG
   * and invokes `window.AndroidNative.pinShortcut(appName, packageName, iconBase64)`
   * so Android places the custom velvet/plush icon right onto the Home Screen.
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

      // 1. Call real Android native shortcut pinner: window.AndroidNative.pinShortcut(appName, packageName, iconBase64)
      const nativePinned = pinAndroidNativeShortcut(
        appName,
        selectedIcon.packageName,
        iconBase64
      );

      // 2. Save to in-app Active Home Screen layout
      onToggleHomeIcon(selectedIcon, appName);
      setInstallState('installed');

      if (nativePinned) {
        onToast(`Pinned "${appName}" velvet icon to your Home Screen!`);
      } else {
        // Web preview fallback: download the crisp 192x192 base64 PNG shortcut badge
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
            3D Plush App Icons
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {syncWithTheme
              ? `Auto-synced to ${activeTheme.name} · Tap any icon to pin 192×192 shortcut`
              : 'Classic Pastel Pack · Tap any icon to pin 192×192 shortcut'}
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

      {/* Theme Sync Mode Selector + Search Row */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-2xl bg-stone-200/70 p-1">
            <button
              type="button"
              onClick={() => setSyncWithTheme(true)}
              className={`min-h-[38px] whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                syncWithTheme
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Synced to Theme
            </button>
            <button
              type="button"
              onClick={() => setSyncWithTheme(false)}
              className={`min-h-[38px] whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                !syncWithTheme
                  ? 'bg-white text-stone-900 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Classic Pastel
            </button>
          </div>

          {!syncWithTheme && (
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

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search app icons..."
            aria-label="Search app icons"
            className="h-11 w-full rounded-2xl border border-stone-200/90 bg-white pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-400 focus:outline-none"
          />
        </div>
      </div>

      {/* 24 Theme-Synced Plush Icons Grid */}
      {filteredIcons.length === 0 ? (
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

      {/* One-Tap "Apply / Add to Home Screen" Modal */}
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

            {/* Zoomed Theme-Synced 3D Icon Preview (shows actual 192x192 rendered canvas PNG once pinned) */}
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

            {/* Shortcut Label Input */}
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

            {/* Concise Android Native Pinning Note */}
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

            {/* Action Buttons */}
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
