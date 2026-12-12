export type AndroidSystemAction =
  | 'wifi'
  | 'bluetooth'
  | 'airplane'
  | 'mobile-data'
  | 'settings'
  | 'camera'
  | 'calculator'
  | 'clock'
  | 'battery'
  | 'sound'
  | 'display'
  | 'qr';

declare global {
  interface Window {
    showRewardedAd?: (
      themeId?: string,
      onReward?: () => void
    ) => Promise<boolean | void> | boolean | void;
    Android?: {
      openIntent?: (intentUri: string) => void;
      launchApp?: (packageName: string) => void;
      pinShortcut?: (packageName: string, label: string, iconDataUrl: string) => boolean;
      setTorch?: (enabled: boolean) => boolean;
    };
    Capacitor?: {
      isNativePlatform?: () => boolean;
      Plugins?: {
        Torch?: {
          enable?: () => Promise<void>;
          disable?: () => Promise<void>;
          toggle?: () => Promise<void>;
        };
        CapacitorFlash?: {
          switchOn?: (opts?: { intensity?: number }) => Promise<void>;
          switchOff?: () => Promise<void>;
        };
        AppLauncher?: {
          openUrl?: (opts: { url: string }) => Promise<{ completed?: boolean }>;
        };
      };
    };
  }
}

export const ANDROID_SETTINGS_INTENTS: Record<AndroidSystemAction, string> = {
  wifi: 'intent:#Intent;action=android.settings.WIFI_SETTINGS;end',
  bluetooth: 'intent:#Intent;action=android.settings.BLUETOOTH_SETTINGS;end',
  airplane: 'intent:#Intent;action=android.settings.AIRPLANE_MODE_SETTINGS;end',
  'mobile-data': 'intent:#Intent;action=android.settings.DATA_ROAMING_SETTINGS;end',
  settings: 'intent:#Intent;action=android.settings.SETTINGS;end',
  camera: 'intent:#Intent;action=android.media.action.STILL_IMAGE_CAMERA;end',
  calculator:
    'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_CALCULATOR;end',
  clock: 'intent:#Intent;action=android.intent.action.SHOW_ALARMS;end',
  battery: 'intent:#Intent;action=android.intent.action.POWER_USAGE_SUMMARY;end',
  sound: 'intent:#Intent;action=android.settings.SOUND_SETTINGS;end',
  display: 'intent:#Intent;action=android.settings.DISPLAY_SETTINGS;end',
  qr: 'intent:#Intent;action=android.media.action.STILL_IMAGE_CAMERA;end',
};

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent);
}

export function isNativeAppWrapper(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.Android || window.Capacitor?.isNativePlatform?.());
}

/** Light Android haptic feedback on tactile plush press */
export function triggerHaptic(durationMs = 12): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // ignore unsupported vibration API
  }
}

/**
 * Safely fires an Android `intent:` URI via an anchor click (avoids window.open
 * popups and prevents navigating non-Android desktop browsers to broken URIs).
 */
export function dispatchAndroidIntent(intentUri: string): boolean {
  if (typeof window === 'undefined') return false;

  // 1. Native Android WebView JS Interface
  if (typeof window.Android?.openIntent === 'function') {
    try {
      window.Android.openIntent(intentUri);
      return true;
    } catch {
      // fall through
    }
  }

  // 2. Capacitor AppLauncher Plugin
  if (typeof window.Capacitor?.Plugins?.AppLauncher?.openUrl === 'function') {
    window.Capacitor.Plugins.AppLauncher.openUrl({ url: intentUri }).catch(() => {});
    return true;
  }

  // 3. Standard Android Chrome / WebView Intent URI
  if (isAndroidDevice()) {
    try {
      const anchor = document.createElement('a');
      anchor.href = intentUri;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      window.setTimeout(() => anchor.remove(), 120);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

/** Opens a real Android system panel or app; returns true if Android intent fired */
export function openAndroidSystemAction(action: AndroidSystemAction): boolean {
  triggerHaptic(14);
  const intentUri = ANDROID_SETTINGS_INTENTS[action];
  return dispatchAndroidIntent(intentUri);
}

/**
 * Launches a real Android app by package name (e.g. com.whatsapp,
 * com.instagram.android, com.google.android.youtube) or system action intent.
 */
export function launchAndroidPackage(
  packageName: string,
  actionIntent?: string
): { launched: boolean; intentUri: string } {
  triggerHaptic(16);
  const intentUri =
    actionIntent ||
    `intent:#Intent;package=${packageName};action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;end`;

  if (typeof window !== 'undefined' && typeof window.Android?.launchApp === 'function') {
    try {
      window.Android.launchApp(packageName);
      return { launched: true, intentUri };
    } catch {
      // fall through to URI dispatch
    }
  }

  const launched = dispatchAndroidIntent(intentUri);
  return { launched, intentUri };
}

/* -------------------------------------------------------------------------- */
/* Real Camera Torch Controller (Capacitor -> MediaDevices -> Screen Flash)   */
/* -------------------------------------------------------------------------- */
let activeTorchStream: MediaStream | null = null;
let activeTorchTrack: MediaStreamTrack | null = null;

export interface TorchToggleResult {
  enabled: boolean;
  mode: 'hardware-torch' | 'capacitor-torch' | 'screen-flash' | 'off';
}

export async function setRealTorch(enable: boolean): Promise<TorchToggleResult> {
  triggerHaptic(18);

  // Turning OFF
  if (!enable) {
    try {
      if (typeof window.Android?.setTorch === 'function') {
        window.Android.setTorch(false);
      }
      if (window.Capacitor?.Plugins?.Torch?.disable) {
        await window.Capacitor.Plugins.Torch.disable();
      }
      if (window.Capacitor?.Plugins?.CapacitorFlash?.switchOff) {
        await window.Capacitor.Plugins.CapacitorFlash.switchOff();
      }
    } catch {
      // ignore plugin cleanup errors
    }

    if (activeTorchTrack) {
      try {
        await activeTorchTrack.applyConstraints({
          advanced: [{ torch: false } as MediaTrackConstraintSet],
        });
      } catch {
        // ignore
      }
      activeTorchTrack.stop();
      activeTorchTrack = null;
    }
    if (activeTorchStream) {
      activeTorchStream.getTracks().forEach((t) => t.stop());
      activeTorchStream = null;
    }
    return { enabled: false, mode: 'off' };
  }

  // Turning ON — 1. Native Android WebView bridge
  if (typeof window.Android?.setTorch === 'function') {
    try {
      if (window.Android.setTorch(true)) {
        return { enabled: true, mode: 'capacitor-torch' };
      }
    } catch {
      // fall through
    }
  }

  // 2. Capacitor Torch / Flash plugin
  if (window.Capacitor?.Plugins?.Torch?.enable) {
    try {
      await window.Capacitor.Plugins.Torch.enable();
      return { enabled: true, mode: 'capacitor-torch' };
    } catch {
      // fall through
    }
  }
  if (window.Capacitor?.Plugins?.CapacitorFlash?.switchOn) {
    try {
      await window.Capacitor.Plugins.CapacitorFlash.switchOn({ intensity: 1 });
      return { enabled: true, mode: 'capacitor-torch' };
    } catch {
      // fall through
    }
  }

  // 3. Browser / Android WebView MediaDevices Hardware Torch
  if (
    typeof navigator !== 'undefined' &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  ) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
        },
        audio: false,
      });
      const [track] = stream.getVideoTracks();
      if (track) {
        const capabilities =
          typeof track.getCapabilities === 'function'
            ? (track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean })
            : undefined;

        if (capabilities && capabilities.torch) {
          await track.applyConstraints({
            advanced: [{ torch: true } as MediaTrackConstraintSet],
          });
          activeTorchStream = stream;
          activeTorchTrack = track;
          return { enabled: true, mode: 'hardware-torch' };
        }
      }
      // Track exists but has no hardware torch — release camera cleanly
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      // Camera permission denied or unavailable — fall back to bright screen flash
    }
  }

  // 4. Universal Bright Screen Flash fallback
  return { enabled: true, mode: 'screen-flash' };
}

/* -------------------------------------------------------------------------- */
/* AdMob Rewarded Ad Hook (`window.showRewardedAd`)                           */
/* -------------------------------------------------------------------------- */
export function hasNativeRewardedAd(): boolean {
  return typeof window !== 'undefined' && typeof window.showRewardedAd === 'function';
}

/**
 * Invokes `window.showRewardedAd()` if exposed by the Android APK/AAB AdMob bridge.
 * Supports Promise-based, callback-based, or synchronous boolean return values.
 */
export async function invokeNativeRewardedAd(themeId: string): Promise<boolean> {
  if (!hasNativeRewardedAd() || !window.showRewardedAd) {
    return false;
  }

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (granted: boolean) => {
      if (settled) return;
      settled = true;
      resolve(granted);
    };

    try {
      const result = window.showRewardedAd!(themeId, () => finish(true));

      if (result && typeof (result as Promise<boolean | void>).then === 'function') {
        (result as Promise<boolean | void>)
          .then((val) => finish(val !== false))
          .catch(() => finish(false));
      } else if (typeof result === 'boolean') {
        finish(result);
      } else {
        // Wait briefly for callback-style bridge, else grant after 2.5s safety timeout
        window.setTimeout(() => finish(true), 2500);
      }
    } catch {
      finish(false);
    }
  });
}
