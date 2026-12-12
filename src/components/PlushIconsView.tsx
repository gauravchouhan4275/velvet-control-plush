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
  downloadPlushIconPNG,
  renderPlushBadgeDataUrl,
  type PlushAppIcon,
  type PlushColorway,
} from '../data/plushIcons';
import type { ControlTheme } from '../data/themes';
import { launchAndroidPackage, triggerHaptic } from '../utils/androidBridge';
import { PlushIconTile } from './PlushIconTile';

interface PlushIconsViewProps {
  activeTheme: ControlTheme;
  addedIconIds: string[];
  onToggleHomeIcon: (icon: PlushAppIcon, customLabel: string) => void;
  onApplyAllIcons: () => void;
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
  const [installState, setInstallState] = useState<'configure' | 'installed'>('configure');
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
    onApplyAllIcons();
    setAppliedAllPulse(true);
    window.setTimeout(() => setAppliedAllPulse(false), 750);
  };

  const handleInstallShortcut = () => {
    if (!selectedIcon) return;
    triggerHaptic(16);
    const label = customLabel.trim() || selectedIcon.name;
    const exportTheme = syncWithTheme ? activeTheme : undefined;

    // 1. Render & download the installable theme-matched 3D Plush Shortcut Badge PNG
    const dataUrl = downloadPlushIconPNG(selectedIcon, label, exportTheme);
    setBadgePreviewUrl(
      dataUrl || renderPlushBadgeDataUrl(selectedIcon, label, exportTheme)
    );

    // 2. Pin directly via Android native shortcut bridge if available in APK
    let nativePinned = false;
    if (typeof window !== 'undefined' && typeof window.Android?.pinShortcut === 'function') {
      try {
        nativePinned = Boolean(
          window.Android.pinShortcut(selectedIcon.packageName, label, dataUrl)
        );
      } catch {
        nativePinned = false;
      }
    }

    // 3. Save to in-app Active Home Screen layout
    onToggleHomeIcon(selectedIcon, label);

    // 4. Launch real Android package intent on Android devices
    const { launched } = launchAndroidPackage(
      selectedIcon.packageName,
      selectedIcon.actionIntent
    );

    setInstallState('installed');

    if (nativePinned) {
      onToast(`Pinned "${label}" to Android Home Screen`);
    } else if (launched) {
      onToast(`Shortcut saved & opening ${selectedIcon.name}`);
    } else {
      onToast(`"${label}" added & shortcut PNG saved`);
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

  const handleDownloadOnly = () => {
    if (!selectedIcon) return;
    const label = customLabel.trim() || selectedIcon.name;
    const url = downloadPlushIconPNG(
      selectedIcon,
      label,
      syncWithTheme ? activeTheme : undefined
    );
    setBadgePreviewUrl(url);
    onToast(`Downloaded "${label}" shortcut PNG`);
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
              ? `Auto-synced to ${activeTheme.name} · ${activeTheme.materialLabel}`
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

      {/* Theme Sync Mode Selector + Search Row */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {/* Auto-Sync vs Classic Pastel Segmented Control */}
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

          {/* Colorway filter shown when Classic Pastel is selected */}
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

      {/* One-Tap "Add Icon to Home Screen" Modal */}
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
                    ? 'Icon Ready for Home Screen'
                    : 'Add Icon to Home Screen'}
                </h2>
                <p className="mt-0.5 truncate text-xs text-stone-500">
                  {syncWithTheme ? activeTheme.name : 'Classic Pastel'} · {selectedIcon.packageName}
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

            {/* Zoomed Theme-Synced 3D Icon Preview */}
            <div
              className="mt-4 flex flex-col items-center justify-center rounded-3xl py-6"
              style={{ background: activeTheme.wallpaperGradient }}
            >
              {installState === 'installed' && badgePreviewUrl ? (
                <img
                  src={badgePreviewUrl}
                  alt={`${customLabel || selectedIcon.name} plush shortcut badge`}
                  referrerPolicy="no-referrer"
                  className="h-28 w-28 rounded-[30px] shadow-xl"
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
                Shortcut Label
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

            {/* 1-Tap Android Shortcut Setup Guide */}
            <div className="mt-4 rounded-2xl border border-stone-200/80 bg-white p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-stone-900">
                <Smartphone className="h-4 w-4 text-stone-600" />
                <span>1-Tap Android Shortcut Setup</span>
              </div>
              <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-stone-600">
                <li>
                  1. Tap <strong className="text-stone-900">Add Icon to Home Screen</strong> to pin the icon badge and link <span className="font-mono text-[11px] text-stone-800">{selectedIcon.packageName}</span>.
                </li>
                <li>
                  2. On launchers without direct pinning, long-press your Home Screen, pick <strong className="text-stone-900">Widgets</strong>, and choose the saved plush badge.
                </li>
              </ol>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleInstallShortcut}
                className="tactile-press flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-white shadow-md"
                style={{
                  background: activeTheme.ctaGradient,
                  color: activeTheme.ctaTextColor,
                }}
              >
                {installState === 'installed' ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                    <span className="whitespace-nowrap">Added to Home Screen · Re-save</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span className="whitespace-nowrap">Add Icon to Home Screen</span>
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
                  onClick={handleDownloadOnly}
                  className="tactile-press flex h-11 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-800 hover:bg-stone-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="whitespace-nowrap">Save PNG</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
