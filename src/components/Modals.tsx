import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  FlashlightOff,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { PLUSH_APP_ICONS } from '../data/plushIcons';
import { TEXTURE_URLS, type ControlTheme } from '../data/themes';
import {
  hasNativeRewardedAd,
  invokeNativeRewardedAd,
  launchAndroidPackage,
} from '../utils/androidBridge';
import { ControlCenterView, type ControlCenterState } from './ControlCenterView';
import { PlushIconTile } from './PlushIconTile';

/* -------------------------------------------------------------------------- */
/* 1. Rewarded-Ad Theme Unlock Modal (`window.showRewardedAd` + 2s fallback)  */
/* -------------------------------------------------------------------------- */
interface RewardUnlockModalProps {
  theme: ControlTheme | null;
  onClose: () => void;
  onUnlockComplete: (theme: ControlTheme) => void;
}

export function RewardUnlockModal({
  theme,
  onClose,
  onUnlockComplete,
}: RewardUnlockModalProps) {
  const [phase, setPhase] = useState<'ready' | 'watching' | 'done' | 'declined'>('ready');
  const [progress, setProgress] = useState(0);
  const nativeAdAvailable = hasNativeRewardedAd();

  useEffect(() => {
    setPhase('ready');
    setProgress(0);
  }, [theme?.id]);

  // 2-second instant unlock fallback when `window.showRewardedAd` is not present (preview mode)
  useEffect(() => {
    if (phase !== 'watching' || !theme || nativeAdAvailable) return;
    const start = performance.now();
    const duration = 2000;
    let raf = 0;

    const step = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(step);
      } else {
        setPhase('done');
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase, theme, nativeAdAvailable]);

  if (!theme) return null;

  const handleStartReward = async () => {
    if (nativeAdAvailable) {
      setPhase('watching');
      const granted = await invokeNativeRewardedAd(theme.id);
      if (granted) {
        setProgress(100);
        setPhase('done');
      } else {
        setPhase('declined');
      }
    } else {
      setPhase('watching');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reward-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[28px] bg-[#fbf8f5] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-stone-300 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="reward-modal-title"
              className="font-display text-xl font-semibold text-stone-900"
            >
              Unlock {theme.name}
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              {theme.materialLabel} ·{' '}
              {nativeAdAvailable ? 'AdMob Rewarded Unlock' : 'Free 2s Preview Unlock'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close unlock modal"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-200/75 text-stone-700 hover:bg-stone-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Rich Tactile Swatch Preview */}
        <div
          className="relative mt-5 overflow-hidden rounded-3xl p-6 text-center"
          style={{ background: theme.wallpaperGradient }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: `url(${TEXTURE_URLS[theme.material]})`,
              backgroundSize: '150px 150px',
              opacity: 0.25,
              mixBlendMode: 'soft-light',
            }}
          />
          <div className="relative z-10 flex flex-col items-center">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg"
              style={{
                background: theme.tileBg,
                border: `1.5px solid ${theme.tileBorder}`,
                color: theme.textColor,
              }}
            >
              {phase === 'done' ? (
                <Check className="h-8 w-8" strokeWidth={2.5} />
              ) : (
                <Sparkles className="h-7 w-7" />
              )}
            </div>
            <p className="mt-3 text-sm font-semibold text-white drop-shadow-sm">
              {phase === 'ready'
                ? nativeAdAvailable
                  ? 'Watch a short rewarded ad to unlock permanently'
                  : 'Tap below for a quick 2-second instant unlock'
                : phase === 'watching'
                ? nativeAdAvailable
                  ? 'Loading Rewarded Ad...'
                  : 'Unlocking your velvet & plush theme...'
                : phase === 'declined'
                ? 'Reward ad was closed early — try again to unlock'
                : 'Theme unlocked and saved to your device'}
            </p>

            {phase === 'watching' && !nativeAdAvailable && (
              <div className="mt-4 w-full max-w-[240px]">
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/35">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-75"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] font-medium text-white/90 tabular-nums">
                  {Math.round(progress)}%
                </p>
              </div>
            )}
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-stone-600">
          {theme.subtitle}
        </p>

        {/* Footer CTA */}
        <div className="mt-5 flex gap-2.5">
          {(phase === 'ready' || phase === 'declined') && (
            <button
              type="button"
              onClick={() => void handleStartReward()}
              className="tactile-press flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-md"
              style={{
                background: theme.ctaGradient,
                color: theme.ctaTextColor,
              }}
            >
              <Play className="h-4 w-4 fill-current" />
              <span className="whitespace-nowrap">
                {phase === 'declined' ? 'Try Reward Again' : 'Unlock Theme'}
              </span>
            </button>
          )}

          {phase === 'watching' && (
            <button
              type="button"
              disabled
              className="flex h-12 flex-1 items-center justify-center rounded-xl bg-stone-200 px-5 text-sm font-semibold text-stone-500"
            >
              Unlocking Theme...
            </button>
          )}

          {phase === 'done' && (
            <button
              type="button"
              onClick={() => onUnlockComplete(theme)}
              className="tactile-press flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold shadow-md"
              style={{
                background: theme.ctaGradient,
                color: theme.ctaTextColor,
              }}
            >
              <Check className="h-4 w-4" strokeWidth={2.6} />
              <span className="whitespace-nowrap">Apply {theme.name}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Activated Control Center Live Fullscreen Overlay                        */
/* -------------------------------------------------------------------------- */
interface ActivatedOverlayModalProps {
  open: boolean;
  onClose: () => void;
  theme: ControlTheme;
  ccState: ControlCenterState;
  setCcState: React.Dispatch<React.SetStateAction<ControlCenterState>>;
  homeIcons: { id: string; label: string }[];
  onOpenCalculator: () => void;
  onOpenSettings: () => void;
  onToast: (msg: string) => void;
}

export function ActivatedOverlayModal({
  open,
  onClose,
  theme,
  ccState,
  setCcState,
  homeIcons,
  onOpenCalculator,
  onOpenSettings,
  onToast,
}: ActivatedOverlayModalProps) {
  const [pulledDown, setPulledDown] = useState(true);

  useEffect(() => {
    if (open) setPulledDown(true);
  }, [open]);

  if (!open) return null;

  const displayedIcons = homeIcons
    .map((entry) => {
      const icon = PLUSH_APP_ICONS.find((i) => i.id === entry.id);
      return icon ? { icon, label: entry.label } : null;
    })
    .filter((x): x is { icon: (typeof PLUSH_APP_ICONS)[number]; label: string } => Boolean(x))
    .slice(0, 12);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md lg:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Activated Control Center live mode"
    >
      <div className="relative flex h-full w-full flex-col items-center lg:h-auto lg:max-w-[390px]">
        {/* Desktop-only top exit header */}
        <div className="mb-3 hidden w-full items-center justify-between text-white lg:flex">
          <div>
            <p className="text-sm font-semibold">{theme.name} Active</p>
            <p className="text-xs text-white/75">
              {pulledDown
                ? 'Control Center active · Tap bottom bar for Home Screen'
                : 'Tap pull handle to slide down Control Center'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Exit live mode"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {pulledDown ? (
          <div className="relative h-full w-full overflow-y-auto lg:h-auto">
            <ControlCenterView
              theme={theme}
              isUnlocked={true}
              isThemeActivated={true}
              activationRippleKey={0}
              ccState={ccState}
              setCcState={setCcState}
              onActivate={() => {}}
              onOpenLiveOverlay={() => {}}
              onRequestUnlock={() => {}}
              onOpenCalculator={onOpenCalculator}
              onOpenSettings={onOpenSettings}
              onToast={onToast}
              isOverlayMode
              onCloseOverlay={() => setPulledDown(false)}
            />
          </div>
        ) : (
          /* Fullscreen Mobile / Portrait Desktop Plush Home Screen */
          <div
            className="relative flex h-full w-full flex-col overflow-hidden lg:h-auto lg:max-w-[374px] lg:rounded-[44px] lg:p-[9px] lg:shadow-2xl"
            style={{
              background:
                'linear-gradient(155deg, #2d2629 0%, #161214 52%, #2b2326 100%)',
            }}
          >
            <div
              className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden px-5 pb-8 pt-5 lg:min-h-[630px] lg:rounded-[36px] lg:pb-6 lg:pt-3"
              style={{ background: theme.wallpaperGradient }}
            >
              {/* Top Controls */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={onClose}
                  className="tactile-press flex h-9 items-center gap-1 rounded-full bg-black/30 px-3 text-xs font-semibold text-white backdrop-blur-md"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Exit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPulledDown(true)}
                  className="tactile-press flex h-9 items-center gap-1 rounded-full bg-white/25 px-3.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/35"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                  <span>Pull Control Center</span>
                </button>
              </div>

              {/* Plush Home Screen Icons Grid — auto-synced to active theme & launches real Android intents */}
              <div className="my-auto grid grid-cols-3 gap-x-4 gap-y-5 py-6">
                {displayedIcons.map(({ icon, label }, idx) => (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => {
                      const { launched } = launchAndroidPackage(
                        icon.packageName,
                        icon.actionIntent
                      );
                      onToast(
                        launched
                          ? `Launching ${label}`
                          : `Opened ${label} (${icon.packageName})`
                      );
                    }}
                    className="tactile-press flex flex-col items-center"
                  >
                    <PlushIconTile
                      icon={icon}
                      size="sm"
                      theme={theme}
                      syncWithTheme={true}
                      index={idx}
                    />
                    <span className="mt-1.5 w-full truncate text-center text-[11px] font-semibold text-white drop-shadow-sm">
                      {label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Re-open Control Center Handle */}
              <button
                type="button"
                onClick={() => setPulledDown(true)}
                className="mx-auto rounded-2xl bg-black/35 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md"
              >
                Open {theme.name} Control Center
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Bright Screen Flash Fallback Overlay (when camera torch is unavailable) */
/* -------------------------------------------------------------------------- */
interface ScreenFlashOverlayProps {
  active: boolean;
  onTurnOff: () => void;
}

export function ScreenFlashOverlay({ active, onTurnOff }: ScreenFlashOverlayProps) {
  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-end bg-white pb-12"
      role="dialog"
      aria-modal="true"
      aria-label="Screen Flashlight Active"
    >
      <button
        type="button"
        onClick={onTurnOff}
        className="tactile-press flex h-14 items-center gap-2.5 rounded-full bg-stone-900 px-7 text-sm font-semibold text-white shadow-2xl"
      >
        <FlashlightOff className="h-5 w-5" />
        <span>Turn Off Flashlight</span>
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Interactive Tactile Calculator Modal                                    */
/* -------------------------------------------------------------------------- */
interface MiniCalculatorModalProps {
  open: boolean;
  onClose: () => void;
  theme: ControlTheme;
}

export function MiniCalculatorModal({
  open,
  onClose,
  theme,
}: MiniCalculatorModalProps) {
  const [display, setDisplay] = useState('0');
  const [prevVal, setPrevVal] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(false);

  if (!open) return null;

  const inputDigit = (d: string) => {
    if (resetNext || display === '0') {
      setDisplay(d === '.' ? '0.' : d);
      setResetNext(false);
    } else {
      if (d === '.' && display.includes('.')) return;
      setDisplay(display.length < 10 ? display + d : display);
    }
  };

  const applyOp = (nextOp: string) => {
    const current = parseFloat(display);
    if (prevVal !== null && op && !resetNext) {
      const res =
        op === '+'
          ? prevVal + current
          : op === '-'
          ? prevVal - current
          : op === '×'
          ? prevVal * current
          : current !== 0
          ? prevVal / current
          : 0;
      const formatted = String(Number(res.toFixed(6)));
      setDisplay(formatted);
      setPrevVal(res);
    } else {
      setPrevVal(current);
    }
    setOp(nextOp);
    setResetNext(true);
  };

  const evaluate = () => {
    if (prevVal === null || !op) return;
    const current = parseFloat(display);
    const res =
      op === '+'
        ? prevVal + current
        : op === '-'
        ? prevVal - current
        : op === '×'
        ? prevVal * current
        : current !== 0
        ? prevVal / current
        : 0;
    setDisplay(String(Number(res.toFixed(6))));
    setPrevVal(null);
    setOp(null);
    setResetNext(true);
  };

  const clear = () => {
    setDisplay('0');
    setPrevVal(null);
    setOp(null);
    setResetNext(false);
  };

  const buttons = [
    ['C', '÷', '×', '-'],
    ['7', '8', '9', '+'],
    ['4', '5', '6', '='],
    ['1', '2', '3', '0'],
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Calculator"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[300px] rounded-[28px] p-5 shadow-2xl"
        style={{ background: theme.wallpaperGradient }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between text-white">
          <span className="text-xs font-semibold">Plush Calculator</span>
          <button
            type="button"
            aria-label="Close calculator"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-4 rounded-2xl bg-black/35 px-4 py-3 text-right font-display text-3xl font-semibold text-white tabular-nums backdrop-blur-md">
          {display}
        </div>

        <div className="grid grid-cols-4 gap-2">
          {buttons.flat().map((btn) => {
            const isOp = ['÷', '×', '-', '+', '='].includes(btn);
            return (
              <button
                key={btn}
                type="button"
                onClick={() => {
                  if (btn === 'C') clear();
                  else if (btn === '=') evaluate();
                  else if (isOp) applyOp(btn);
                  else inputDigit(btn);
                }}
                className="tactile-press flex h-12 items-center justify-center rounded-2xl text-sm font-bold shadow-sm"
                style={{
                  background: isOp ? theme.iconActiveBg : theme.tileBg,
                  color: isOp ? theme.iconActiveColor : theme.textColor,
                  border: `1px solid ${theme.tileBorder}`,
                }}
              >
                {btn}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Quick Control Center Settings Modal                                     */
/* -------------------------------------------------------------------------- */
interface QuickSettingsModalProps {
  open: boolean;
  onClose: () => void;
  unlockedCount: number;
  totalCount: number;
  onResetUnlocks: () => void;
  onUnlockAll: () => void;
}

export function QuickSettingsModal({
  open,
  onClose,
  unlockedCount,
  totalCount,
  onResetUnlocks,
  onUnlockAll,
}: QuickSettingsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Control Center Settings"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[28px] bg-[#fbf8f5] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-stone-900">
              Control Center Preferences
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Android native intents & 60 FPS tactile rendering
            </p>
          </div>
          <button
            type="button"
            aria-label="Close settings"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-200/75 text-stone-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 divide-y divide-stone-200/80 rounded-2xl border border-stone-200/80 bg-white">
          <div className="flex items-center justify-between px-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-stone-900">
                Display Pixel Ratio Cap
              </p>
              <p className="text-xs text-stone-500">
                Locked at 1.25x for smooth zero-lag Android animations
              </p>
            </div>
            <span className="text-xs font-semibold text-stone-700 tabular-nums">
              1.25x max
            </span>
          </div>

          <div className="flex items-center justify-between px-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-stone-900">
                Rewarded Ad Bridge
              </p>
              <p className="text-xs text-stone-500">
                {hasNativeRewardedAd()
                  ? 'Connected to window.showRewardedAd()'
                  : 'Preview mode (2-second instant unlock fallback)'}
              </p>
            </div>
            <span className="text-xs font-semibold text-stone-700">
              {hasNativeRewardedAd() ? 'AdMob' : 'Preview'}
            </span>
          </div>

          <div className="flex items-center justify-between px-4 py-3.5">
            <div>
              <p className="text-sm font-semibold text-stone-900">
                Unlocked Theme Collection
              </p>
              <p className="text-xs text-stone-500">
                {unlockedCount} of {totalCount} velvet & plush themes ready
              </p>
            </div>
            <button
              type="button"
              onClick={onUnlockAll}
              className="rounded-xl bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Unlock All
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onResetUnlocks}
            className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to 3 Starter Themes</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-stone-200 px-4 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-300"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
