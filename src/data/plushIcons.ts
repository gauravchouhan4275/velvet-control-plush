export type PlushColorway = 'lavender' | 'baby-blue' | 'cream';

export interface PlushAppIcon {
  id: string;
  name: string;
  category: string;
  colorway: PlushColorway;
  symbolColor: string;
  ribbonColor: string;
  hasDaisy: boolean;
  hasRibbon: boolean;
  packageName: string;
  actionIntent?: string;
  iconKey:
    | 'whatsapp'
    | 'instagram'
    | 'youtube'
    | 'camera'
    | 'settings'
    | 'phone'
    | 'messages'
    | 'chrome'
    | 'maps'
    | 'music'
    | 'gallery'
    | 'calculator'
    | 'clock'
    | 'calendar'
    | 'files'
    | 'mail'
    | 'notes'
    | 'weather'
    | 'spotify'
    | 'tiktok'
    | 'pinterest'
    | 'wallet'
    | 'compass'
    | 'health';
}

export const COLORWAY_STYLES: Record<
  PlushColorway,
  {
    label: string;
    gradient: string;
    border: string;
    innerShadow: string;
    exportBgTop: string;
    exportBgBottom: string;
  }
> = {
  lavender: {
    label: 'Lavender Fur',
    gradient: 'linear-gradient(145deg, #ede5ff 0%, #d4c2fa 56%, #baa2f0 100%)',
    border: 'rgba(255, 255, 255, 0.88)',
    innerShadow: 'rgba(104, 78, 166, 0.28)',
    exportBgTop: '#ede5ff',
    exportBgBottom: '#baa2f0',
  },
  'baby-blue': {
    label: 'Baby Blue Fur',
    gradient: 'linear-gradient(145deg, #e3f3ff 0%, #c1e2fc 56%, #9ecdf5 100%)',
    border: 'rgba(255, 255, 255, 0.9)',
    innerShadow: 'rgba(54, 107, 158, 0.26)',
    exportBgTop: '#e3f3ff',
    exportBgBottom: '#9ecdf5',
  },
  cream: {
    label: 'Cream Fur',
    gradient: 'linear-gradient(145deg, #fffdf8 0%, #f7ebd7 58%, #ead8ba 100%)',
    border: 'rgba(255, 255, 255, 0.94)',
    innerShadow: 'rgba(138, 111, 78, 0.24)',
    exportBgTop: '#fffdf8',
    exportBgBottom: '#ead8ba',
  },
};

export const PLUSH_APP_ICONS: PlushAppIcon[] = [
  // 16 explicitly requested icons first
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'Social',
    colorway: 'cream',
    symbolColor: '#3a9b68',
    ribbonColor: '#f2a2bf',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.whatsapp',
    iconKey: 'whatsapp',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    category: 'Social',
    colorway: 'lavender',
    symbolColor: '#b5569b',
    ribbonColor: '#f7b2cc',
    hasDaisy: true,
    hasRibbon: true,
    packageName: 'com.instagram.android',
    iconKey: 'instagram',
  },
  {
    id: 'youtube',
    name: 'YouTube',
    category: 'Media',
    colorway: 'cream',
    symbolColor: '#d94c5b',
    ribbonColor: '#f5a9bc',
    hasDaisy: false,
    hasRibbon: true,
    packageName: 'com.google.android.youtube',
    iconKey: 'youtube',
  },
  {
    id: 'camera',
    name: 'Camera',
    category: 'Photo',
    colorway: 'baby-blue',
    symbolColor: '#3e628a',
    ribbonColor: '#b7a6f2',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.android.camera2',
    actionIntent: 'intent:#Intent;action=android.media.action.STILL_IMAGE_CAMERA;end',
    iconKey: 'camera',
  },
  {
    id: 'settings',
    name: 'Settings',
    category: 'System',
    colorway: 'lavender',
    symbolColor: '#614c8c',
    ribbonColor: '#a6ccf5',
    hasDaisy: false,
    hasRibbon: true,
    packageName: 'com.android.settings',
    actionIntent: 'intent:#Intent;action=android.settings.SETTINGS;end',
    iconKey: 'settings',
  },
  {
    id: 'phone',
    name: 'Phone',
    category: 'Core',
    colorway: 'baby-blue',
    symbolColor: '#35856c',
    ribbonColor: '#f2b8cf',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.google.android.dialer',
    actionIntent: 'intent:#Intent;action=android.intent.action.DIAL;end',
    iconKey: 'phone',
  },
  {
    id: 'messages',
    name: 'Messages',
    category: 'Core',
    colorway: 'cream',
    symbolColor: '#4e8a6b',
    ribbonColor: '#b5a2f0',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.google.android.apps.messaging',
    actionIntent:
      'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_MESSAGING;end',
    iconKey: 'messages',
  },
  {
    id: 'chrome',
    name: 'Chrome',
    category: 'Web',
    colorway: 'baby-blue',
    symbolColor: '#4879bd',
    ribbonColor: '#f5b8c9',
    hasDaisy: true,
    hasRibbon: true,
    packageName: 'com.android.chrome',
    iconKey: 'chrome',
  },
  {
    id: 'maps',
    name: 'Maps',
    category: 'Travel',
    colorway: 'cream',
    symbolColor: '#4c88b8',
    ribbonColor: '#9ecbf2',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.google.android.apps.maps',
    iconKey: 'maps',
  },
  {
    id: 'music',
    name: 'Music',
    category: 'Media',
    colorway: 'lavender',
    symbolColor: '#c2578a',
    ribbonColor: '#f7acc7',
    hasDaisy: false,
    hasRibbon: true,
    packageName: 'com.google.android.apps.youtube.music',
    iconKey: 'music',
  },
  {
    id: 'gallery',
    name: 'Gallery',
    category: 'Photo',
    colorway: 'baby-blue',
    symbolColor: '#5c75bd',
    ribbonColor: '#f5b8cf',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.google.android.apps.photos',
    iconKey: 'gallery',
  },
  {
    id: 'calculator',
    name: 'Calculator',
    category: 'Utility',
    colorway: 'cream',
    symbolColor: '#7d5e4a',
    ribbonColor: '#c3b2f5',
    hasDaisy: false,
    hasRibbon: true,
    packageName: 'com.google.android.calculator',
    actionIntent:
      'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.APP_CALCULATOR;end',
    iconKey: 'calculator',
  },
  {
    id: 'clock',
    name: 'Clock',
    category: 'Utility',
    colorway: 'lavender',
    symbolColor: '#5c4d8a',
    ribbonColor: '#f5c0d2',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.google.android.deskclock',
    actionIntent: 'intent:#Intent;action=android.intent.action.SHOW_ALARMS;end',
    iconKey: 'clock',
  },
  {
    id: 'calendar',
    name: 'Calendar',
    category: 'Utility',
    colorway: 'cream',
    symbolColor: '#c7586c',
    ribbonColor: '#a6cef5',
    hasDaisy: true,
    hasRibbon: true,
    packageName: 'com.google.android.calendar',
    iconKey: 'calendar',
  },
  {
    id: 'files',
    name: 'Files',
    category: 'Utility',
    colorway: 'baby-blue',
    symbolColor: '#3f76b5',
    ribbonColor: '#d3bef7',
    hasDaisy: false,
    hasRibbon: true,
    packageName: 'com.google.android.apps.nbu.files',
    iconKey: 'files',
  },
  {
    id: 'mail',
    name: 'Mail',
    category: 'Core',
    colorway: 'baby-blue',
    symbolColor: '#4272b8',
    ribbonColor: '#f5adc8',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.google.android.gm',
    iconKey: 'mail',
  },
  // 8 curated companion icons to complete the 24-icon pack
  {
    id: 'notes',
    name: 'Notes',
    category: 'Utility',
    colorway: 'cream',
    symbolColor: '#b58438',
    ribbonColor: '#f5b8cf',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.google.android.keep',
    iconKey: 'notes',
  },
  {
    id: 'weather',
    name: 'Weather',
    category: 'Utility',
    colorway: 'baby-blue',
    symbolColor: '#4a85c7',
    ribbonColor: '#f7d374',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.google.android.googlequicksearchbox',
    iconKey: 'weather',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'Media',
    colorway: 'cream',
    symbolColor: '#388f5b',
    ribbonColor: '#b8a8f2',
    hasDaisy: false,
    hasRibbon: true,
    packageName: 'com.spotify.music',
    iconKey: 'spotify',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    category: 'Social',
    colorway: 'lavender',
    symbolColor: '#564180',
    ribbonColor: '#f29bc0',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.zhiliaoapp.musically',
    iconKey: 'tiktok',
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    category: 'Social',
    colorway: 'cream',
    symbolColor: '#c4455a',
    ribbonColor: '#f5acc5',
    hasDaisy: true,
    hasRibbon: true,
    packageName: 'com.pinterest',
    iconKey: 'pinterest',
  },
  {
    id: 'wallet',
    name: 'Wallet',
    category: 'Finance',
    colorway: 'lavender',
    symbolColor: '#665094',
    ribbonColor: '#9fc8f2',
    hasDaisy: false,
    hasRibbon: true,
    packageName: 'com.google.android.apps.walletnfcrel',
    iconKey: 'wallet',
  },
  {
    id: 'compass',
    name: 'Compass',
    category: 'Travel',
    colorway: 'baby-blue',
    symbolColor: '#3a6da3',
    ribbonColor: '#f5b5cc',
    hasDaisy: true,
    hasRibbon: false,
    packageName: 'com.google.android.apps.maps',
    iconKey: 'compass',
  },
  {
    id: 'health',
    name: 'Health',
    category: 'Wellness',
    colorway: 'lavender',
    symbolColor: '#cf537f',
    ribbonColor: '#f7b2cc',
    hasDaisy: true,
    hasRibbon: true,
    packageName: 'com.google.android.apps.fitness',
    iconKey: 'health',
  },
];

/**
 * Generates a high-res downloadable/installable 3D plush shortcut badge data URL
 * synced to the active Control Center theme, using devicePixelRatio capped at 1.25.
 */
export function renderPlushBadgeDataUrl(
  icon: PlushAppIcon,
  customLabel: string,
  activeTheme?: { accentHex: string; wallpaperTint: string; isDarkSurface: boolean }
): string {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  const size = 288;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const style = COLORWAY_STYLES[icon.colorway];

  // Soft outer cushion rounded squircle
  const pad = 10;
  const r = 68;
  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(size - pad - r, pad);
  ctx.quadraticCurveTo(size - pad, pad, size - pad, pad + r);
  ctx.lineTo(size - pad, size - pad - r);
  ctx.quadraticCurveTo(size - pad, size - pad, size - pad - r, size - pad);
  ctx.lineTo(pad + r, size - pad);
  ctx.quadraticCurveTo(pad, size - pad, pad, size - pad - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 0, size, size);
  if (activeTheme) {
    grad.addColorStop(0, activeTheme.wallpaperTint);
    grad.addColorStop(1, activeTheme.accentHex);
  } else {
    grad.addColorStop(0, style.exportBgTop);
    grad.addColorStop(1, style.exportBgBottom);
  }
  ctx.fillStyle = grad;
  ctx.fill();

  // Tactile stitched inner seam
  ctx.strokeStyle = activeTheme?.isDarkSurface
    ? 'rgba(255,255,255,0.45)'
    : 'rgba(255,255,255,0.82)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([8, 7]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Center plush cushion medallion
  ctx.fillStyle = activeTheme?.isDarkSurface
    ? 'rgba(255,255,255,0.18)'
    : 'rgba(255,255,255,0.86)';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2 - 14, 62, 0, Math.PI * 2);
  ctx.fill();

  // Center app monogram
  ctx.fillStyle = activeTheme?.isDarkSurface ? '#ffffff' : icon.symbolColor;
  ctx.font = '700 62px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(customLabel.slice(0, 1).toUpperCase(), size / 2, size / 2 - 12);

  // Subtle embroidered app label along bottom inside badge
  ctx.fillStyle = activeTheme?.isDarkSurface ? '#ffffff' : '#2a1f24';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(customLabel.slice(0, 14), size / 2, size - 44);

  // Tiny 3D daisy ornament
  if (icon.hasDaisy) {
    const cx = size - 56;
    const cy = 56;
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, 9.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f7ca48';
    ctx.beginPath();
    ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny satin bow
  if (icon.hasRibbon) {
    ctx.fillStyle = activeTheme ? activeTheme.accentHex : icon.ribbonColor;
    ctx.beginPath();
    ctx.ellipse(size / 2 - 16, 42, 14, 8, -0.2, 0, Math.PI * 2);
    ctx.ellipse(size / 2 + 16, 42, 14, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size / 2, 42, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toDataURL('image/png');
}

export function downloadPlushIconPNG(
  icon: PlushAppIcon,
  customLabel: string,
  activeTheme?: { accentHex: string; wallpaperTint: string; isDarkSurface: boolean }
): string {
  const dataUrl = renderPlushBadgeDataUrl(icon, customLabel, activeTheme);
  if (!dataUrl) return '';
  const link = document.createElement('a');
  link.download = `${icon.id}-plush-shortcut.png`;
  link.href = dataUrl;
  link.click();
  return dataUrl;
}
