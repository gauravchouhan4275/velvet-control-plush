export type AndroidSystemAction =
  | 'wifi'
  | 'bluetooth'
  | 'airplane'
  | 'mobile_data'
  | 'flashlight'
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
    /** Primary Android WebView JavascriptInterface bridge */
    AndroidNative?: {
      applyFullTheme?: (themeJson: string) => void;
      activateOverlay?: (themeJson: string) => void;
      pinShortcut?: (
        appName: string,
        packageName: string,
        iconBase64: string
      ) => boolean | void;
      openSetting?: (actionName: string) => void;
      getInstalledApps?: () => string | InstalledAndroidAppRaw[];
      launchApp?: (packageName: string) => void;
    };
    /** Legacy/alternate Android bridge aliases */
    Android?: {
      openIntent?: (intentUri: string) => void;
      launchApp?: (packageName: string) => void;
      pinShortcut?: (
        packageName: string,
        label: string,
        iconDataUrl: string
      ) => boolean;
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
  mobile_data: 'intent:#Intent;action=android.settings.DATA_ROAMING_SETTINGS;end',
  flashlight: 'intent:#Intent;action=android.media.action.STILL_IMAGE_CAMERA;end',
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

export function hasAndroidNativeBridge(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.AndroidNative);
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

export interface InstalledAndroidAppRaw {
  name?: string;
  appName?: string;
  label?: string;
  packageName?: string;
  package?: string;
  icon?: string;
  iconBase64?: string;
}

export interface InstalledPhoneApp {
  name: string;
  packageName: string;
  iconBase64?: string;
}

/**
 * 1. Full Velvet Home Launcher & Theme Engine activation:
 * Calls `window.AndroidNative.applyFullTheme(JSON.stringify(activeTheme))` so Android
 * prompts to set Velvet Control as the Home Theme Launcher (transforming all installed
 * apps into matching plush/velvet icons) and also invokes `activateOverlay` if present.
 */
export function applyFullAndroidTheme(activeTheme: unknown): {
  launcherPrompted: boolean;
  overlayActivated: boolean;
} {
  const payload = JSON.stringify(activeTheme);
  let launcherPrompted = false;
  let overlayActivated = false;

  if (typeof window !== 'undefined') {
    if (typeof window.AndroidNative?.applyFullTheme === 'function') {
      try {
        window.AndroidNative.applyFullTheme(payload);
        launcherPrompted = true;
      } catch {
        // ignore bridge error
      }
    }

    if (typeof window.AndroidNative?.activateOverlay === 'function') {
      try {
        window.AndroidNative.activateOverlay(payload);
        overlayActivated = true;
      } catch {
        // ignore bridge error
      }
    }
  }

  return { launcherPrompted, overlayActivated };
}

/**
 * Legacy helper kept for compatibility — delegates to `window.AndroidNative.activateOverlay`.
 */
export function activateAndroidOverlay(activeTheme: unknown): boolean {
  if (
    typeof window !== 'undefined' &&
    typeof window.AndroidNative?.activateOverlay === 'function'
  ) {
    try {
      window.AndroidNative.activateOverlay(JSON.stringify(activeTheme));
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Loads real installed Android phone apps from `window.AndroidNative.getInstalledApps()`.
 * Supports both JSON string return values and direct JS arrays.
 */
export function getInstalledPhoneApps(): {
  apps: InstalledPhoneApp[];
  fromNative: boolean;
} {
  if (
    typeof window !== 'undefined' &&
    typeof window.AndroidNative?.getInstalledApps === 'function'
  ) {
    try {
      const raw = window.AndroidNative.getInstalledApps();
      const parsed: unknown = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed)) {
        const normalized: InstalledPhoneApp[] = parsed
          .map((item: InstalledAndroidAppRaw) => {
            const pkg = (item?.packageName || item?.package || '').trim();
            const label = (item?.name || item?.appName || item?.label || pkg).trim();
            const iconBase64 = item?.iconBase64 || item?.icon;
            if (!pkg) return null;
            return {
              name: label || pkg,
              packageName: pkg,
              ...(iconBase64 ? { iconBase64 } : {}),
            };
          })
          .filter((entry): entry is InstalledPhoneApp => Boolean(entry));

        return { apps: normalized, fromNative: true };
      }
    } catch {
      // fall through to empty/fallback
    }
  }

  return { apps: [], fromNative: false };
}

/**
 * Launches any installed phone app directly via `window.AndroidNative.launchApp(packageName)`
 * with a clean Android intent fallback.
 */
export function launchInstalledAndroidApp(
  packageName: string,
  actionIntent?: string
): boolean {
  triggerHaptic(14);

  if (
    typeof window !== 'undefined' &&
    typeof window.AndroidNative?.launchApp === 'function'
  ) {
    try {
      window.AndroidNative.launchApp(packageName);
      return true;
    } catch {
      // fall through
    }
  }

  return launchAndroidPackage(packageName, actionIntent).launched;
}

/**
 * 2. Pins a custom 192x192 3D velvet/plush app icon shortcut directly onto the
 * Android Home Screen via `window.AndroidNative.pinShortcut(appName, packageName, iconBase64)`.
 */
export function pinAndroidNativeShortcut(
  appName: string,
  packageName: string,
  iconBase64: string
): boolean {
  if (
    typeof window !== 'undefined' &&
    typeof window.AndroidNative?.pinShortcut === 'function'
  ) {
    try {
      const res = window.AndroidNative.pinShortcut(
        appName,
        packageName,
        iconBase64
      );
      return res !== false;
    } catch {
      return false;
    }
  }

  if (
    typeof window !== 'undefined' &&
    typeof window.Android?.pinShortcut === 'function'
  ) {
    try {
      return Boolean(window.Android.pinShortcut(packageName, appName, iconBase64));
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Safely fires an Android `intent:` URI via an anchor click (avoids window.open
 * popups and prevents navigating desktop browsers to broken URIs).
 */
export function dispatchAndroidIntent(intentUri: string): boolean {
  if (typeof window === 'undefined') return false;

  if (typeof window.Android?.openIntent === 'function') {
    try {
      window.Android.openIntent(intentUri);
      return true;
    } catch {
      // fall through
    }
  }

  if (typeof window.Capacitor?.Plugins?.AppLauncher?.openUrl === 'function') {
    window.Capacitor.Plugins.AppLauncher.openUrl({ url: intentUri }).catch(() => {});
    return true;
  }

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

/**
 * 3. Opens a real Android system panel or app.
 * First invokes `window.AndroidNative.openSetting(actionName)`, then falls back
 * to Android intent URIs on mobile browsers.
 */
export function openAndroidSystemAction(action: AndroidSystemAction): boolean {
  triggerHaptic(14);

  if (
    typeof window !== 'undefined' &&
    typeof window.AndroidNative?.openSetting === 'function'
  ) {
    try {
      window.AndroidNative.openSetting(action);
      return true;
    } catch {
      // fall through to intent URI
    }
  }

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
      // fall through
    }
  }

  const launched = dispatchAndroidIntent(intentUri);
  return { launched, intentUri };
}

/* -------------------------------------------------------------------------- */
/* Real Camera Torch Controller (AndroidNative -> Capacitor -> Media -> Flash)*/
/* -------------------------------------------------------------------------- */
let activeTorchStream: MediaStream | null = null;
let activeTorchTrack: MediaStreamTrack | null = null;

export interface TorchToggleResult {
  enabled: boolean;
  mode: 'android-native' | 'hardware-torch' | 'capacitor-torch' | 'screen-flash' | 'off';
}

export async function setRealTorch(enable: boolean): Promise<TorchToggleResult> {
  triggerHaptic(18);

  // 1. Primary AndroidNative.openSetting('flashlight') hook
  if (
    typeof window !== 'undefined' &&
    typeof window.AndroidNative?.openSetting === 'function'
  ) {
    try {
      window.AndroidNative.openSetting('flashlight');
      return { enabled: enable, mode: enable ? 'android-native' : 'off' };
    } catch {
      // fall through to WebRTC/Capacitor torch
    }
  }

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
      // ignore cleanup errors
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

  // Turning ON — legacy Android bridge
  if (typeof window.Android?.setTorch === 'function') {
    try {
      if (window.Android.setTorch(true)) {
        return { enabled: true, mode: 'capacitor-torch' };
      }
    } catch {
      // fall through
    }
  }

  // Capacitor Torch / Flash plugin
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

  // MediaDevices Hardware Torch
  if (
    typeof navigator !== 'undefined' &&
    navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  ) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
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
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      // fall back to bright screen flash
    }
  }

  // Bright Screen Flash fallback
  return { enabled: true, mode: 'screen-flash' };
}

/* -------------------------------------------------------------------------- */
/* AdMob Rewarded Ad Hook (`window.showRewardedAd`)                           */
/* -------------------------------------------------------------------------- */
export function hasNativeRewardedAd(): boolean {
  return typeof window !== 'undefined' && typeof window.showRewardedAd === 'function';
}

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
        window.setTimeout(() => finish(true), 2500);
      }
    } catch {
      finish(false);
    }
  });
}
