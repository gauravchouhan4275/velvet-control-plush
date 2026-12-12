import { useMemo, useState } from 'react';
import { Check, Lock, Play, Sparkles, Unlock } from 'lucide-react';
import { CONTROL_THEMES, TEXTURE_URLS, type ControlTheme } from '../data/themes';
import { ThemeOrnament } from './ThemeOrnaments';

interface ThemeGalleryViewProps {
  activeThemeId: string;
  unlockedIds: string[];
  onSelectTheme: (theme: ControlTheme) => void;
  onRequestUnlock: (theme: ControlTheme) => void;
  onUnlockAll: () => void;
}

type ThemeFilter = 'all' | 'free' | 'rewarded' | 'unlocked';

function MiniControlPreview({ theme }: { theme: ControlTheme }) {
  const textureUrl = TEXTURE_URLS[theme.material];
  return (
    <div
      className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] p-3"
      style={{ background: theme.wallpaperGradient }}
    >
      {/* Mini 2-column tactile control cluster */}
      <div className="grid h-full grid-cols-12 gap-2">
        {/* Left mini connectivity & focus */}
        <div className="col-span-5 flex flex-col gap-2">
          <div
            className="relative flex-1 overflow-hidden rounded-2xl p-2"
            style={{
              background: theme.tileBg,
              border: `1px solid ${theme.tileBorder}`,
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: `url(${textureUrl})`,
                backgroundSize: '90px 90px',
                opacity: theme.textureOpacity,
                mixBlendMode: theme.textureBlend,
              }}
            />
            <div className="relative z-10 grid h-full grid-cols-2 gap-1.5">
              <span
                className="rounded-full"
                style={{ background: theme.iconActiveBg }}
              />
              <span
                className="rounded-full"
                style={{ background: theme.iconInactiveBg }}
              />
              <span
                className="rounded-full"
                style={{ background: theme.iconActiveBg }}
              />
              <span
                className="rounded-full"
                style={{ background: theme.iconActiveBg }}
              />
            </div>
          </div>

          <div
            className="relative h-6 overflow-hidden rounded-xl"
            style={{
              background: theme.tileAltBg,
              border: `1px solid ${theme.tileBorder}`,
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage: `url(${textureUrl})`,
                backgroundSize: '80px 80px',
                opacity: theme.textureOpacity,
                mixBlendMode: theme.textureBlend,
              }}
            />
          </div>
        </div>

        {/* Center mini music tile with bespoke ornament */}
        <div className="col-span-4 flex flex-col gap-2">
          <div
            className="relative flex-1 rounded-2xl p-2"
            style={{
              background: theme.tileAltBg,
              border: `1px solid ${theme.tileBorder}`,
            }}
          >
            <ThemeOrnament type={theme.ornament} slot="music-top" compact />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
              style={{
                backgroundImage: `url(${textureUrl})`,
                backgroundSize: '90px 90px',
                opacity: theme.textureOpacity,
                mixBlendMode: theme.textureBlend,
              }}
            />
            <div className="relative z-10 flex h-full flex-col justify-end gap-1">
              <div
                className="h-1.5 w-3/4 rounded-full opacity-75"
                style={{ background: theme.textColor }}
              />
              <div
                className="h-1 w-1/2 rounded-full opacity-45"
                style={{ background: theme.textColor }}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="aspect-square rounded-full"
                style={{
                  background:
                    theme.quickButtonPalette?.[i] ||
                    (i === 0 ? theme.tileBg : theme.tileAltBg),
                  border: `1px solid ${theme.tileBorder}`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Right vertical mini sliders */}
        <div className="col-span-3 grid grid-cols-2 gap-1.5">
          <div
            className="relative overflow-hidden rounded-xl"
            style={{
              background: theme.sliderTrackBg,
              border: `1px solid ${theme.tileBorder}`,
            }}
          >
            <div
              className="absolute bottom-0 left-0 right-0 h-[72%]"
              style={{ background: theme.sliderFillBrightness }}
            />
          </div>
          <div
            className="relative overflow-hidden rounded-xl"
            style={{
              background: theme.sliderTrackBg,
              border: `1px solid ${theme.tileBorder}`,
            }}
          >
            <div
              className="absolute bottom-0 left-0 right-0 h-[58%]"
              style={{ background: theme.sliderFillVolume }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ThemeGalleryView({
  activeThemeId,
  unlockedIds,
  onSelectTheme,
  onRequestUnlock,
  onUnlockAll,
}: ThemeGalleryViewProps) {
  const [filter, setFilter] = useState<ThemeFilter>('all');

  const filteredThemes = useMemo(() => {
    return CONTROL_THEMES.filter((t) => {
      const unlocked = unlockedIds.includes(t.id);
      if (filter === 'free') return t.isFree;
      if (filter === 'rewarded') return !t.isFree;
      if (filter === 'unlocked') return unlocked;
      return true;
    });
  }, [filter, unlockedIds]);

  const allUnlocked = unlockedIds.length >= CONTROL_THEMES.length;

  return (
    <section className="mx-auto w-full max-w-6xl pb-6">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl text-balance">
            Curated Plush & Velvet Themes
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            3 free starter themes · 17 viral themes unlockable free with a quick reward preview
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-stone-500 tabular-nums">
            {unlockedIds.length} / {CONTROL_THEMES.length} unlocked
          </span>
          {!allUnlocked && (
            <button
              type="button"
              onClick={onUnlockAll}
              className="tactile-press flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border border-stone-300 bg-white px-3 text-xs font-semibold text-stone-800 hover:bg-stone-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              <span>Unlock All Preview</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Segmented Control */}
      <div className="mb-6 inline-flex items-center gap-1 overflow-x-auto rounded-2xl bg-stone-200/70 p-1 no-scrollbar max-w-full">
        {(
          [
            { id: 'all', label: `All Themes (${CONTROL_THEMES.length})` },
            { id: 'free', label: 'Free Starter (3)' },
            { id: 'rewarded', label: 'Rewarded Viral (17)' },
            { id: 'unlocked', label: `Unlocked (${unlockedIds.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition-colors ${
              filter === tab.id
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Theme Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredThemes.map((theme) => {
          const isUnlocked = unlockedIds.includes(theme.id);
          const isActive = activeThemeId === theme.id;

          return (
            <article
              key={theme.id}
              className={`flex flex-col rounded-[26px] border bg-white p-3.5 transition-shadow ${
                isActive
                  ? 'border-stone-900 shadow-[0_14px_30px_-12px_rgba(30,22,25,0.22)]'
                  : 'border-stone-200/80 shadow-xs hover:shadow-md'
              }`}
            >
              {/* Clickable Live Preview Thumbnail */}
              <button
                type="button"
                onClick={() => onSelectTheme(theme)}
                className="tactile-press block w-full text-left focus-visible:outline-2 focus-visible:outline-stone-900 rounded-[20px]"
                aria-label={`Preview ${theme.name}`}
              >
                <MiniControlPreview theme={theme} />
              </button>

              {/* Editorial Card Copy (Zero Static Pills) */}
              <div className="mt-3.5 flex flex-1 flex-col">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="truncate text-[15px] font-semibold text-stone-900">
                    {String(theme.number).padStart(2, '0')}. {theme.name}
                  </h2>
                </div>

                <p className="mt-0.5 text-xs text-stone-500">
                  {theme.materialLabel} ·{' '}
                  {theme.isFree
                    ? 'Free Starter'
                    : isUnlocked
                    ? 'Unlocked'
                    : 'Reward Unlock'}
                </p>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-stone-600">
                  {theme.subtitle}
                </p>

                {/* Action Row */}
                <div className="mt-auto flex items-center gap-2 pt-3.5">
                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onSelectTheme(theme)}
                      className={`tactile-press flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold whitespace-nowrap ${
                        isActive
                          ? 'bg-stone-900 text-white'
                          : 'text-white shadow-sm'
                      }`}
                      style={
                        isActive
                          ? undefined
                          : {
                              background: theme.ctaGradient,
                              color: theme.ctaTextColor,
                            }
                      }
                    >
                      {isActive ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Theme Active</span>
                        </>
                      ) : (
                        <span>Apply & Activate</span>
                      )}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onSelectTheme(theme)}
                        className="tactile-press flex h-10 items-center justify-center rounded-xl bg-stone-100 px-3 text-xs font-semibold text-stone-800 hover:bg-stone-200 whitespace-nowrap"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestUnlock(theme)}
                        className="tactile-press flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-white whitespace-nowrap"
                        style={{
                          background: theme.ctaGradient,
                          color: theme.ctaTextColor,
                        }}
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>Unlock Free</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Quiet lock status footnote */}
      <div className="mt-6 flex items-center justify-center gap-2 text-xs text-stone-500">
        {allUnlocked ? (
          <>
            <Unlock className="h-3.5 w-3.5" />
            <span>All {CONTROL_THEMES.length} themes are unlocked and saved on this device.</span>
          </>
        ) : (
          <>
            <Lock className="h-3.5 w-3.5" />
            <span>Tap Preview to test any theme live before unlocking via reward.</span>
          </>
        )}
      </div>
    </section>
  );
}
