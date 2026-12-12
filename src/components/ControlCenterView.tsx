import { useEffect, useState } from 'react';
import {
  BatteryCharging,
  Bell,
  BellOff,
  Bluetooth,
  Calculator,
  Camera,
  Check,
  Disc,
  Flashlight,
  Lock,
  Moon,
  Pause,
  Plane,
  Play,
  QrCode,
  Radio,
  RotateCcw,
  Settings,
  Signal,
  SkipBack,
  SkipForward,
  Timer,
  Unlock,
  Wifi,
} from 'lucide-react';
import { FOCUS_MODES, MUSIC_TRACKS, type ControlTheme } from '../data/themes';
import {
  isAndroidDevice,
  openAndroidSystemAction,
  setRealTorch,
  triggerHaptic,
} from '../utils/androidBridge';
import { AmbientSheenCanvas } from './AmbientSheenCanvas';
import { PlushTile } from './PlushTile';
import { ThemeOrnament } from './ThemeOrnaments';
import { VerticalPlushSlider } from './VerticalPlushSlider';

export interface ControlCenterState {
  airplane: boolean;
  cellular: boolean;
  wifi: boolean;
  bluetooth: boolean;
  isPlaying: boolean;
  trackIndex: number;
  rotateLock: boolean;
  silent: boolean;
  focusIndex: number;
  brightness: number;
  volume: number;
  flashlight: boolean;
  screenFlashActive: boolean;
  timerRunning: boolean;
  timerSeconds: number;
  recording: boolean;
  recordSeconds: number;
  lowPower: boolean;
  batteryPct: number;
}

export const INITIAL_CC_STATE: ControlCenterState = {
  airplane: false,
  cellular: true,
  wifi: true,
  bluetooth: true,
  isPlaying: true,
  trackIndex: 0,
  rotateLock: false,
  silent: false,
  focusIndex: 0,
  brightness: 78,
  volume: 64,
  flashlight: false,
  screenFlashActive: false,
  timerRunning: false,
  timerSeconds: 300,
  recording: false,
  recordSeconds: 0,
  lowPower: false,
  batteryPct: 86,
};

interface ControlCenterViewProps {
  theme: ControlTheme;
  isUnlocked: boolean;
  isThemeActivated: boolean;
  activationRippleKey: number;
  ccState: ControlCenterState;
  setCcState: React.Dispatch<React.SetStateAction<ControlCenterState>>;
  onActivate: () => void;
  onOpenLiveOverlay: () => void;
  onRequestUnlock: (theme: ControlTheme) => void;
  onOpenCalculator: () => void;
  onOpenSettings: () => void;
  onToast: (message: string) => void;
  isOverlayMode?: boolean;
  onCloseOverlay?: () => void;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function ControlCenterView({
  theme,
  isUnlocked,
  isThemeActivated,
  activationRippleKey,
  ccState,
  setCcState,
  onActivate,
  onOpenLiveOverlay,
  onRequestUnlock,
  onOpenCalculator,
  onOpenSettings,
  onToast,
  isOverlayMode = false,
  onCloseOverlay,
}: ControlCenterViewProps) {
  const [timeStr, setTimeStr] = useState('9:41');
  const [torchBusy, setTorchBusy] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const h = now.getHours() % 12 || 12;
      const m = now.getMinutes();
      setTimeStr(`${h}:${m < 10 ? '0' : ''}${m}`);
    };
    updateClock();
    const id = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(id);
  }, []);

  // Tick live countdown timer & screen recorder
  useEffect(() => {
    if (!ccState.timerRunning && !ccState.recording) return;
    const id = window.setInterval(() => {
      setCcState((prev) => ({
        ...prev,
        timerSeconds: prev.timerRunning
          ? prev.timerSeconds > 1
            ? prev.timerSeconds - 1
            : 300
          : prev.timerSeconds,
        timerRunning: prev.timerRunning && prev.timerSeconds > 1,
        recordSeconds: prev.recording ? prev.recordSeconds + 1 : 0,
      }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [ccState.timerRunning, ccState.recording, setCcState]);

  const currentTrack = MUSIC_TRACKS[ccState.trackIndex];
  const currentFocus = FOCUS_MODES[ccState.focusIndex];

  const handleToggleAirplane = () => {
    const next = !ccState.airplane;
    setCcState((prev) => ({
      ...prev,
      airplane: next,
      cellular: next ? false : true,
      wifi: next ? false : prev.wifi,
    }));
    const fired = openAndroidSystemAction('airplane');
    onToast(
      fired
        ? 'Opening Android Airplane Mode settings'
        : next
        ? 'Airplane Mode enabled'
        : 'Airplane Mode disabled'
    );
  };

  const handleToggleConnectivity = (key: 'cellular' | 'wifi' | 'bluetooth') => {
    const next = !ccState[key];
    setCcState((prev) => ({
      ...prev,
      airplane: key === 'cellular' && next ? false : prev.airplane,
      [key]: next,
    }));

    const actionMap = {
      cellular: 'mobile_data',
      wifi: 'wifi',
      bluetooth: 'bluetooth',
    } as const;

    const labelMap = {
      cellular: 'Mobile Data',
      wifi: 'Wi-Fi',
      bluetooth: 'Bluetooth',
    };

    const fired = openAndroidSystemAction(actionMap[key]);
    onToast(
      fired
        ? `Opening Android ${labelMap[key]} settings`
        : `${labelMap[key]} ${next ? 'connected' : 'off'}`
    );
  };

  const handleFlashlightToggle = async () => {
    if (torchBusy) return;
    setTorchBusy(true);
    try {
      const targetEnable = !ccState.flashlight;
      const result = await setRealTorch(targetEnable);

      setCcState((prev) => ({
        ...prev,
        flashlight: result.enabled,
        screenFlashActive: result.mode === 'screen-flash',
      }));

      if (!result.enabled) {
        onToast('Flashlight turned off');
      } else if (
        result.mode === 'android-native' ||
        result.mode === 'hardware-torch' ||
        result.mode === 'capacitor-torch'
      ) {
        onToast('Camera LED flashlight turned on');
      } else {
        onToast('Screen flash illumination active');
      }
    } finally {
      setTorchBusy(false);
    }
  };

  const quickActions = [
    {
      id: 'flashlight',
      label: 'Flashlight',
      icon: Flashlight,
      active: ccState.flashlight,
      sublabel: undefined,
      onClick: () => {
        void handleFlashlightToggle();
      },
    },
    {
      id: 'camera',
      label: 'Camera',
      icon: Camera,
      active: false,
      sublabel: undefined,
      onClick: () => {
        const fired = openAndroidSystemAction('camera');
        onToast(
          fired ? 'Opening Android Camera' : 'Camera intent ready (Android device)'
        );
      },
    },
    {
      id: 'timer',
      label: 'Timer & Clock',
      icon: Timer,
      active: ccState.timerRunning,
      sublabel: ccState.timerRunning ? formatClock(ccState.timerSeconds) : undefined,
      onClick: () => {
        const nextRunning = !ccState.timerRunning;
        setCcState((p) => ({
          ...p,
          timerRunning: nextRunning,
          timerSeconds: p.timerSeconds <= 1 ? 300 : p.timerSeconds,
        }));
        const fired = openAndroidSystemAction('clock');
        if (fired) {
          onToast('Opening Android Clock & Alarms');
        } else {
          onToast(nextRunning ? '5-minute timer started' : 'Timer paused');
        }
      },
    },
    {
      id: 'calculator',
      label: 'Calculator',
      icon: Calculator,
      active: false,
      sublabel: undefined,
      onClick: () => {
        const fired = openAndroidSystemAction('calculator');
        if (fired) {
          onToast('Opening Android Calculator');
        } else {
          onOpenCalculator();
        }
      },
    },
    {
      id: 'screen-record',
      label: 'Screen Record',
      icon: Disc,
      active: ccState.recording,
      sublabel: ccState.recording ? formatClock(ccState.recordSeconds) : undefined,
      onClick: () => {
        triggerHaptic(16);
        setCcState((p) => ({
          ...p,
          recording: !p.recording,
          recordSeconds: 0,
        }));
        onToast(ccState.recording ? 'Screen recording saved' : 'Screen recording started');
      },
    },
    {
      id: 'qr',
      label: 'QR Scanner',
      icon: QrCode,
      active: false,
      sublabel: undefined,
      onClick: () => {
        const fired = openAndroidSystemAction('qr');
        onToast(fired ? 'Launching Camera QR Scanner' : 'QR scanner ready on Android');
      },
    },
    {
      id: 'battery',
      label: 'Battery',
      icon: BatteryCharging,
      active: ccState.lowPower,
      sublabel: `${ccState.batteryPct}%`,
      onClick: () => {
        const nextLowPower = !ccState.lowPower;
        setCcState((p) => ({ ...p, lowPower: nextLowPower }));
        const fired = openAndroidSystemAction('battery');
        onToast(
          fired
            ? 'Opening Android Battery settings'
            : nextLowPower
            ? 'Low Power Mode enabled'
            : 'Low Power Mode off'
        );
      },
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      active: false,
      sublabel: undefined,
      onClick: () => {
        const fired = openAndroidSystemAction('settings');
        if (fired) {
          onToast('Opening Android System Settings');
        } else {
          onOpenSettings();
        }
      },
    },
  ];

  // Brightness subtly modulates the canvas luminance for tactile realism
  const brightnessFilter = 0.62 + (ccState.brightness / 100) * 0.44;
  const androidDetected = isAndroidDevice();

  return (
    <div className="flex w-full flex-col items-center">
      {/*
        Mobile (< lg): Fullscreen edge-to-edge canvas with NO desktop bezel and NO double status bar.
        Desktop (>= lg): Sleek vertical Portrait device frame with simulated status bar.
      */}
      <div
        className={`relative w-full overflow-hidden lg:max-w-[374px] lg:rounded-[44px] lg:p-[9px] lg:shadow-[0_24px_60px_-15px_rgba(24,16,22,0.42)] ${
          isOverlayMode ? 'min-h-[100dvh] lg:min-h-0' : ''
        }`}
        style={{
          background:
            'linear-gradient(155deg, #2d2629 0%, #161214 52%, #2b2326 100%)',
        }}
      >
        {/* Inner Tactile Control Center Surface */}
        <div
          className={`relative flex w-full flex-col justify-between overflow-hidden px-4 pb-6 pt-4 transition-[filter] duration-150 lg:rounded-[36px] lg:pb-5 lg:pt-3 ${
            isOverlayMode ? 'min-h-[100dvh] lg:min-h-0' : 'min-h-[calc(100dvh-118px)] lg:min-h-0'
          }`}
          style={{
            background: theme.wallpaperGradient,
            filter: `brightness(${brightnessFilter.toFixed(2)})`,
          }}
        >
          {/* Ambient 60FPS DPR-capped sheen canvas */}
          <AmbientSheenCanvas
            accentHex={theme.accentHex}
            isDarkSurface={theme.isDarkSurface}
          />

          {/* Smooth 60 FPS GPU-composited ripple wave when activating a theme */}
          {activationRippleKey > 0 && (
            <div
              key={activationRippleKey}
              aria-hidden="true"
              className="animate-theme-ripple pointer-events-none absolute left-1/2 top-1/2 z-30 h-64 w-64 rounded-full"
              style={{
                background: `radial-gradient(circle, rgba(255,255,255,0.85) 0%, ${theme.accentHex}99 45%, transparent 72%)`,
              }}
            />
          )}

          {/* Flashlight Warm Beam Aura */}
          {ccState.flashlight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 left-1/2 h-44 w-64 -translate-x-1/2 rounded-full opacity-55 blur-2xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,248,214,0.95) 0%, rgba(255,220,150,0.35) 60%, transparent 100%)',
              }}
            />
          )}

          {/* Desktop-ONLY Status Bar + Dynamic Island (Hidden on mobile to eliminate double status bars on Android!) */}
          <div className="relative z-20 mb-4 hidden items-center justify-between px-1.5 text-[11px] font-semibold text-white/95 lg:flex">
            <span className="tabular-nums tracking-tight drop-shadow-sm">
              {timeStr}
            </span>

            {/* Dynamic Island */}
            <div className="flex h-[22px] w-[88px] items-center justify-center gap-1.5 rounded-full bg-black/88 px-2.5 shadow-inner">
              {ccState.recording ? (
                <span className="text-[9px] font-semibold text-rose-400 tabular-nums">
                  REC {formatClock(ccState.recordSeconds)}
                </span>
              ) : ccState.isPlaying ? (
                <div className="flex h-2.5 items-end gap-[2px]">
                  <span className="h-2 w-[2px] animate-pulse rounded-full bg-white/80" />
                  <span className="h-2.5 w-[2px] animate-pulse rounded-full bg-white/95" />
                  <span className="h-1.5 w-[2px] animate-pulse rounded-full bg-white/75" />
                </div>
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-700" />
              )}
            </div>

            <div className="flex items-center gap-1.5 drop-shadow-sm">
              <Signal
                className={`h-3.5 w-3.5 ${ccState.cellular && !ccState.airplane ? 'opacity-100' : 'opacity-35'}`}
              />
              <Wifi
                className={`h-3.5 w-3.5 ${ccState.wifi && !ccState.airplane ? 'opacity-100' : 'opacity-35'}`}
              />
              <span
                className={`text-[10px] font-bold tabular-nums ${
                  ccState.lowPower ? 'text-amber-300' : 'text-white'
                }`}
              >
                {ccState.batteryPct}%
              </span>
            </div>
          </div>

          {/* Mobile Edge-to-Edge Subtle Theme Header (No duplicate phone clock/battery bar!) */}
          <div className="relative z-20 mb-3 flex items-center justify-between px-0.5 lg:hidden">
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold text-white drop-shadow-sm">
                {theme.name}
              </p>
              <p className="truncate text-[11px] font-medium text-white/80">
                {theme.materialLabel}
                {androidDetected ? ' · Android Native Ready' : ''}
              </p>
            </div>
            {isOverlayMode && onCloseOverlay && (
              <button
                type="button"
                onClick={onCloseOverlay}
                className="ml-3 shrink-0 rounded-full bg-black/35 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md"
              >
                Home
              </button>
            )}
          </div>

          {/* Active Confirmation Banner or Preview Lock Indicator */}
          {!isUnlocked ? (
            <div className="relative z-20 mb-3 flex items-center justify-between rounded-2xl bg-black/45 px-3 py-2 text-white backdrop-blur-md">
              <div className="flex min-w-0 items-center gap-2">
                <Lock className="h-3.5 w-3.5 shrink-0 text-amber-200" />
                <span className="truncate text-[11px] font-medium">
                  Live Preview · Unlock free via reward
                </span>
              </div>
              <button
                type="button"
                onClick={() => onRequestUnlock(theme)}
                className="tactile-press ml-2 shrink-0 whitespace-nowrap rounded-xl bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-900"
              >
                Unlock
              </button>
            </div>
          ) : isThemeActivated && !isOverlayMode ? (
            <div className="relative z-20 mb-3 flex items-center justify-between rounded-2xl bg-black/40 px-3 py-2 text-white backdrop-blur-md">
              <div className="flex min-w-0 items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-300" strokeWidth={2.8} />
                <span className="truncate text-[11px] font-semibold">
                  Theme Applied! Swipe from Right Edge Anytime
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenLiveOverlay}
                className="tactile-press ml-2 shrink-0 whitespace-nowrap rounded-xl bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-stone-900"
              >
                Try Edge
              </button>
            </div>
          ) : null}

          {/* Control Tiles Container — centered neatly with max width for large portrait phones */}
          <div className="relative z-10 mx-auto w-full max-w-[390px]">
            {/* ROW 1: Top-Left 2x2 Connectivity Tile + Top-Right Music Player Tile */}
            <div className="grid grid-cols-2 gap-3.5">
              {/* 2x2 Connectivity Tile */}
              <PlushTile theme={theme} className="aspect-square p-3">
                <ThemeOrnament type={theme.ornament} slot="connectivity-corner" />
                <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-2.5">
                  {[
                    {
                      id: 'airplane',
                      label: 'Airplane Mode',
                      icon: Plane,
                      active: ccState.airplane,
                      onClick: handleToggleAirplane,
                    },
                    {
                      id: 'cellular',
                      label: 'Mobile Data',
                      icon: Radio,
                      active: ccState.cellular,
                      onClick: () => handleToggleConnectivity('cellular'),
                    },
                    {
                      id: 'wifi',
                      label: 'Wi-Fi',
                      icon: Wifi,
                      active: ccState.wifi,
                      onClick: () => handleToggleConnectivity('wifi'),
                    },
                    {
                      id: 'bluetooth',
                      label: 'Bluetooth',
                      icon: Bluetooth,
                      active: ccState.bluetooth,
                      onClick: () => handleToggleConnectivity('bluetooth'),
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-label={item.label}
                        aria-pressed={item.active}
                        onClick={item.onClick}
                        className="tactile-press flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
                        style={{
                          background: item.active
                            ? theme.iconActiveBg
                            : theme.iconInactiveBg,
                          color: item.active
                            ? theme.iconActiveColor
                            : theme.iconInactiveColor,
                          boxShadow: item.active
                            ? `${theme.iconActiveGlow}, inset 0 2px 4px rgba(255,255,255,0.45)`
                            : 'inset 0 1px 2px rgba(255,255,255,0.28), 0 3px 6px rgba(0,0,0,0.12)',
                        }}
                      >
                        <Icon className="h-[19px] w-[19px]" strokeWidth={2.2} />
                      </button>
                    );
                  })}
                </div>
              </PlushTile>

              {/* Music Player Tile */}
              <PlushTile theme={theme} altSurface className="aspect-square p-3">
                <ThemeOrnament type={theme.ornament} slot="music-top" />
                <div className="flex h-full flex-col justify-between">
                  {/* Album badge & Track info */}
                  <div className="flex items-start gap-2 pt-0.5">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm"
                      style={{
                        background: theme.iconActiveBg,
                        color: theme.iconActiveColor,
                        boxShadow: ccState.isPlaying ? theme.iconActiveGlow : undefined,
                      }}
                    >
                      <Disc
                        className={`h-5 w-5 ${ccState.isPlaying ? 'animate-spin' : ''}`}
                        style={{ animationDuration: '6s' }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-[12px] font-bold leading-tight"
                        style={{ color: theme.textColor }}
                      >
                        {currentTrack.title}
                      </p>
                      <p
                        className="mt-0.5 truncate text-[10px] font-medium leading-tight"
                        style={{ color: theme.mutedTextColor }}
                      >
                        {currentTrack.artist}
                      </p>
                    </div>
                  </div>

                  {/* Tactile Progress Bar */}
                  <div className="my-1">
                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full"
                      style={{ background: theme.iconInactiveBg }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: ccState.isPlaying ? '62%' : '38%',
                          background: theme.iconActiveBg,
                        }}
                      />
                    </div>
                  </div>

                  {/* Playback Controls */}
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      aria-label="Previous track"
                      onClick={() => {
                        triggerHaptic(10);
                        setCcState((p) => ({
                          ...p,
                          trackIndex:
                            (p.trackIndex - 1 + MUSIC_TRACKS.length) %
                            MUSIC_TRACKS.length,
                        }));
                      }}
                      className="tactile-press flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
                      style={{
                        color: theme.textColor,
                        background: theme.iconInactiveBg,
                      }}
                    >
                      <SkipBack className="h-4 w-4 fill-current" />
                    </button>

                    <button
                      type="button"
                      aria-label={ccState.isPlaying ? 'Pause music' : 'Play music'}
                      onClick={() => {
                        triggerHaptic(14);
                        setCcState((p) => ({ ...p, isPlaying: !p.isPlaying }));
                      }}
                      className="tactile-press flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
                      style={{
                        background: theme.iconActiveBg,
                        color: theme.iconActiveColor,
                        boxShadow: ccState.isPlaying ? theme.iconActiveGlow : undefined,
                      }}
                    >
                      {ccState.isPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 translate-x-[1px] fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      aria-label="Next track"
                      onClick={() => {
                        triggerHaptic(10);
                        setCcState((p) => ({
                          ...p,
                          trackIndex: (p.trackIndex + 1) % MUSIC_TRACKS.length,
                        }));
                      }}
                      className="tactile-press flex h-9 w-9 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
                      style={{
                        color: theme.textColor,
                        background: theme.iconInactiveBg,
                      }}
                    >
                      <SkipForward className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                </div>
              </PlushTile>
            </div>

            {/* ROW 2: Middle Pills (Left) & Vertical Brightness / Volume Sliders (Right) */}
            <div className="mt-3.5 grid grid-cols-2 gap-3.5">
              {/* Left Column: Rotate Lock + Silent Bell + Focus Pill */}
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-2 gap-3">
                  {/* Rotate Lock */}
                  <button
                    type="button"
                    aria-label="Rotation lock"
                    aria-pressed={ccState.rotateLock}
                    onClick={() => {
                      const next = !ccState.rotateLock;
                      setCcState((p) => ({ ...p, rotateLock: next }));
                      const fired = openAndroidSystemAction('display');
                      onToast(
                        fired
                          ? 'Opening Android Display settings'
                          : next
                          ? 'Portrait orientation locked'
                          : 'Auto-rotate unlocked'
                      );
                    }}
                    className="tactile-press rounded-[22px] text-left focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <PlushTile
                      theme={theme}
                      roundedClass="rounded-[22px]"
                      className="flex aspect-square items-center justify-center p-2"
                    >
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-full transition-all"
                        style={{
                          background: ccState.rotateLock
                            ? theme.iconActiveBg
                            : theme.iconInactiveBg,
                          color: ccState.rotateLock
                            ? theme.iconActiveColor
                            : theme.iconInactiveColor,
                          boxShadow: ccState.rotateLock
                            ? theme.iconActiveGlow
                            : undefined,
                        }}
                      >
                        <RotateCcw className="h-5 w-5" strokeWidth={2.2} />
                      </div>
                    </PlushTile>
                  </button>

                  {/* Silent Bell */}
                  <button
                    type="button"
                    aria-label="Silent mode"
                    aria-pressed={ccState.silent}
                    onClick={() => {
                      const next = !ccState.silent;
                      setCcState((p) => ({ ...p, silent: next }));
                      const fired = openAndroidSystemAction('sound');
                      onToast(
                        fired
                          ? 'Opening Android Sound settings'
                          : next
                          ? 'Silent mode active'
                          : 'Ringer sound active'
                      );
                    }}
                    className="tactile-press rounded-[22px] text-left focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <PlushTile
                      theme={theme}
                      altSurface
                      roundedClass="rounded-[22px]"
                      className="flex aspect-square items-center justify-center p-2"
                    >
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-full transition-all"
                        style={{
                          background: ccState.silent
                            ? theme.iconActiveBg
                            : theme.iconInactiveBg,
                          color: ccState.silent
                            ? theme.iconActiveColor
                            : theme.iconInactiveColor,
                          boxShadow: ccState.silent
                            ? theme.iconActiveGlow
                            : undefined,
                        }}
                      >
                        {ccState.silent ? (
                          <BellOff className="h-5 w-5" strokeWidth={2.2} />
                        ) : (
                          <Bell className="h-5 w-5" strokeWidth={2.2} />
                        )}
                      </div>
                    </PlushTile>
                  </button>
                </div>

                {/* Focus Pill: Mode: Plush Tranquility */}
                <button
                  type="button"
                  aria-label="Switch Focus Mode"
                  onClick={() => {
                    triggerHaptic(12);
                    setCcState((p) => ({
                      ...p,
                      focusIndex: (p.focusIndex + 1) % FOCUS_MODES.length,
                    }));
                  }}
                  className="tactile-press flex-1 rounded-[22px] text-left focus-visible:outline-2 focus-visible:outline-white"
                >
                  <PlushTile
                    theme={theme}
                    roundedClass="rounded-[22px]"
                    className="flex h-full min-h-[66px] items-center gap-2.5 px-3 py-2.5"
                  >
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                      style={{
                        background:
                          currentFocus.id !== 'off'
                            ? theme.iconActiveBg
                            : theme.iconInactiveBg,
                        color:
                          currentFocus.id !== 'off'
                            ? theme.iconActiveColor
                            : theme.iconInactiveColor,
                        boxShadow:
                          currentFocus.id !== 'off'
                            ? theme.iconActiveGlow
                            : undefined,
                      }}
                    >
                      <Moon className="h-4 w-4" strokeWidth={2.2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p
                        className="truncate text-[11px] font-bold leading-snug"
                        style={{ color: theme.textColor }}
                      >
                        {currentFocus.label}
                      </p>
                      <p
                        className="truncate text-[10px] font-medium"
                        style={{ color: theme.mutedTextColor }}
                      >
                        Tap to cycle focus
                      </p>
                    </div>
                  </PlushTile>
                </button>
              </div>

              {/* Right Column: Vertical Brightness & Volume Sliders */}
              <div className="grid grid-cols-2 gap-3">
                <VerticalPlushSlider
                  kind="brightness"
                  value={ccState.brightness}
                  onChange={(val) =>
                    setCcState((p) => ({ ...p, brightness: val }))
                  }
                  theme={theme}
                />
                <VerticalPlushSlider
                  kind="volume"
                  value={ccState.volume}
                  onChange={(val) => setCcState((p) => ({ ...p, volume: val }))}
                  theme={theme}
                />
              </div>
            </div>

            {/* ROW 3: Bottom Quick Action Circular Plush Buttons (8 buttons, 2 rows of 4) */}
            <div className="mt-3.5 grid grid-cols-4 gap-3">
              {quickActions.map((action, idx) => {
                const Icon = action.icon;
                const paletteColor = theme.quickButtonPalette?.[idx];
                const letterBadge = theme.quickButtonLetters?.[idx];
                const isDarkCustomTile =
                  paletteColor === '#243a5e' ||
                  paletteColor === '#b54630' ||
                  paletteColor === '#29252b' ||
                  paletteColor === '#615c63' ||
                  paletteColor === '#7798bf';

                const buttonIconColor = action.active
                  ? theme.iconActiveColor
                  : paletteColor
                  ? isDarkCustomTile
                    ? '#ffffff'
                    : '#2d2028'
                  : theme.iconInactiveColor;

                return (
                  <button
                    key={action.id}
                    type="button"
                    aria-label={action.label}
                    aria-pressed={action.active}
                    onClick={action.onClick}
                    className="tactile-press group flex flex-col items-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <PlushTile
                      theme={theme}
                      altSurface={idx % 2 === 1}
                      customBg={
                        action.active
                          ? theme.iconActiveBg
                          : paletteColor || undefined
                      }
                      roundedClass="rounded-full"
                      className="flex aspect-square min-h-[56px] w-full flex-col items-center justify-center"
                      style={{
                        boxShadow: action.active
                          ? `${theme.iconActiveGlow}, inset 0 2px 4px rgba(255,255,255,0.5)`
                          : undefined,
                      }}
                    >
                      {letterBadge ? (
                        <div className="flex flex-col items-center justify-center">
                          <span
                            className="font-display text-base font-bold leading-none"
                            style={{ color: buttonIconColor }}
                          >
                            {letterBadge}
                          </span>
                          <Icon
                            className="mt-0.5 h-3 w-3 opacity-80"
                            style={{ color: buttonIconColor }}
                            strokeWidth={2.2}
                          />
                        </div>
                      ) : (
                        <>
                          <Icon
                            className="h-[19px] w-[19px]"
                            style={{ color: buttonIconColor }}
                            strokeWidth={2.1}
                          />
                          {action.sublabel && (
                            <span
                              className="mt-0.5 text-[9px] font-bold leading-none tabular-nums"
                              style={{ color: buttonIconColor }}
                            >
                              {action.sublabel}
                            </span>
                          )}
                        </>
                      )}
                    </PlushTile>
                  </button>
                );
              })}
            </div>

            {/* Mobile Edge-to-Edge Primary Apply Theme & Activate Button */}
            {!isOverlayMode && (
              <div className="mt-5 lg:hidden">
                {isUnlocked ? (
                  <button
                    type="button"
                    onClick={onActivate}
                    className="tactile-press flex h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-[15px] font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    style={{
                      background: theme.ctaGradient,
                      color: theme.ctaTextColor,
                      boxShadow: `0 12px 30px -6px ${theme.accentGlow}, inset 0 1.5px 2px rgba(255,255,255,0.42)`,
                    }}
                  >
                    <Check className="h-4 w-4" strokeWidth={2.6} />
                    <span className="whitespace-nowrap">
                      {isThemeActivated
                        ? 'Theme Active · Re-Apply & Open'
                        : 'Apply Theme & Activate'}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRequestUnlock(theme)}
                    className="tactile-press flex h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-[15px] font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    style={{
                      background: theme.ctaGradient,
                      color: theme.ctaTextColor,
                      boxShadow: `0 12px 30px -6px ${theme.accentGlow}, inset 0 1.5px 2px rgba(255,255,255,0.42)`,
                    }}
                  >
                    <Unlock className="h-4 w-4" strokeWidth={2.4} />
                    <span className="whitespace-nowrap">Unlock & Activate Theme</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Desktop-only Home Indicator (or Overlay close handle) */}
          <div className="relative z-20 mt-4 flex justify-center">
            {isOverlayMode && onCloseOverlay ? (
              <button
                type="button"
                onClick={onCloseOverlay}
                aria-label="Return to Home Screen"
                className="flex flex-col items-center gap-1 py-1 text-[11px] font-semibold text-white/90"
              >
                <span className="h-1.5 w-28 rounded-full bg-white/80" />
                <span>Tap to return to Home Screen</span>
              </button>
            ) : (
              <span className="hidden h-1 w-28 rounded-full bg-white/60 lg:block" />
            )}
          </div>
        </div>
      </div>

      {/* Desktop CTA Button below Phone Frame */}
      {!isOverlayMode && (
        <div className="mt-5 hidden w-full max-w-[374px] lg:block">
          {isUnlocked ? (
            <button
              type="button"
              onClick={onActivate}
              className="tactile-press flex h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-[15px] font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
              style={{
                background: theme.ctaGradient,
                color: theme.ctaTextColor,
                boxShadow: `0 12px 30px -6px ${theme.accentGlow}, inset 0 1.5px 2px rgba(255,255,255,0.42)`,
              }}
            >
              <Check className="h-4 w-4" strokeWidth={2.6} />
              <span className="whitespace-nowrap">
                {isThemeActivated
                  ? 'Theme Active · Re-Apply & Open'
                  : 'Apply Theme & Activate'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onRequestUnlock(theme)}
              className="tactile-press flex h-[54px] w-full items-center justify-center gap-2.5 rounded-2xl px-6 text-[15px] font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
              style={{
                background: theme.ctaGradient,
                color: theme.ctaTextColor,
                boxShadow: `0 12px 30px -6px ${theme.accentGlow}, inset 0 1.5px 2px rgba(255,255,255,0.42)`,
              }}
            >
              <Unlock className="h-4 w-4" strokeWidth={2.4} />
              <span className="whitespace-nowrap">Unlock & Activate Theme</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
