import { TEXTURE_URLS, type ControlTheme } from './themes';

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

const loadedTextureCache = new Map<string, HTMLImageElement>();

function loadTextureImage(url: string): Promise<HTMLImageElement | null> {
  const cached = loadedTextureCache.get(url);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedTextureCache.set(url, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function drawRoundedSquircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawAppVectorGlyph(
  ctx: CanvasRenderingContext2D,
  iconKey: PlushAppIcon['iconKey'],
  cx: number,
  cy: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (iconKey) {
    case 'whatsapp':
    case 'messages': {
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 22, 0.35 * Math.PI, 2.15 * Math.PI);
      ctx.lineTo(cx - 21, cy + 21);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 8, cy - 2, 2.5, 0, Math.PI * 2);
      ctx.arc(cx, cy - 2, 2.5, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'instagram': {
      drawRoundedSquircle(ctx, cx - 20, cy - 20, 40, 40, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 12, cy - 12, 2.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'youtube': {
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy - 16);
      ctx.lineTo(cx + 18, cy);
      ctx.lineTo(cx - 12, cy + 16);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'camera': {
      drawRoundedSquircle(ctx, cx - 22, cy - 14, 44, 30, 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 14);
      ctx.lineTo(cx - 6, cy - 21);
      ctx.lineTo(cx + 6, cy - 21);
      ctx.lineTo(cx + 10, cy - 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 1, 9, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'settings': {
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 15, cy + Math.sin(a) * 15);
        ctx.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22);
        ctx.stroke();
      }
      break;
    }
    case 'phone': {
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - 16);
      ctx.quadraticCurveTo(cx - 20, cy, cx + 14, cy + 18);
      ctx.lineTo(cx + 20, cy + 10);
      ctx.lineTo(cx + 10, cy + 4);
      ctx.lineTo(cx + 4, cy + 8);
      ctx.quadraticCurveTo(cx - 6, cy + 2, cx - 8, cy - 6);
      ctx.lineTo(cx - 4, cy - 12);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'chrome':
    case 'compass': {
      ctx.beginPath();
      ctx.arc(cx, cy, 21, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx, cy, 9, 21, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy);
      ctx.lineTo(cx + 20, cy);
      ctx.stroke();
      break;
    }
    case 'maps': {
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 14, Math.PI, 0);
      ctx.quadraticCurveTo(cx + 14, cy + 8, cx, cy + 22);
      ctx.quadraticCurveTo(cx - 14, cy + 8, cx - 14, cy - 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'music':
    case 'spotify':
    case 'tiktok': {
      ctx.beginPath();
      ctx.moveTo(cx - 6, cy + 12);
      ctx.lineTo(cx - 6, cy - 16);
      ctx.lineTo(cx + 15, cy - 20);
      ctx.lineTo(cx + 15, cy + 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 11, cy + 13, 6.5, 0, Math.PI * 2);
      ctx.arc(cx + 10, cy + 8, 6.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'gallery': {
      drawRoundedSquircle(ctx, cx - 21, cy - 17, 42, 34, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy + 12);
      ctx.lineTo(cx - 4, cy - 2);
      ctx.lineTo(cx + 5, cy + 7);
      ctx.lineTo(cx + 12, cy);
      ctx.lineTo(cx + 18, cy + 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 9, cy - 8, 3.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'calculator': {
      drawRoundedSquircle(ctx, cx - 17, cy - 21, 34, 42, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 11);
      ctx.lineTo(cx + 10, cy - 11);
      ctx.stroke();
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 3; c++) {
          ctx.beginPath();
          ctx.arc(cx - 8 + c * 8, cy + 1 + r * 10, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'clock': {
      ctx.beginPath();
      ctx.arc(cx, cy, 21, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 12);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + 9, cy + 5);
      ctx.stroke();
      break;
    }
    case 'calendar': {
      drawRoundedSquircle(ctx, cx - 20, cy - 16, 40, 36, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy - 4);
      ctx.lineTo(cx + 20, cy - 4);
      ctx.moveTo(cx - 10, cy - 22);
      ctx.lineTo(cx - 10, cy - 12);
      ctx.moveTo(cx + 10, cy - 22);
      ctx.lineTo(cx + 10, cy - 12);
      ctx.stroke();
      break;
    }
    case 'files': {
      ctx.beginPath();
      ctx.moveTo(cx - 21, cy - 14);
      ctx.lineTo(cx - 5, cy - 14);
      ctx.lineTo(cx, cy - 8);
      ctx.lineTo(cx + 21, cy - 8);
      ctx.lineTo(cx + 21, cy + 16);
      ctx.lineTo(cx - 21, cy + 16);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'mail': {
      drawRoundedSquircle(ctx, cx - 22, cy - 15, 44, 30, 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy - 12);
      ctx.lineTo(cx, cy + 3);
      ctx.lineTo(cx + 20, cy - 12);
      ctx.stroke();
      break;
    }
    case 'health': {
      ctx.beginPath();
      ctx.moveTo(cx, cy + 18);
      ctx.bezierCurveTo(cx - 26, cy + 2, cx - 22, cy - 20, cx, cy - 7);
      ctx.bezierCurveTo(cx + 22, cy - 20, cx + 26, cy + 2, cx, cy + 18);
      ctx.fill();
      break;
    }
    default: {
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(iconKey.slice(0, 1).toUpperCase(), cx, cy + 1);
      break;
    }
  }

  ctx.restore();
}

/**
 * Draws the exact 3D velvet/plush app icon onto a 192x192 <canvas>
 * and returns a base64 PNG (`data:image/png;base64,...`) ready for
 * `window.AndroidNative.pinShortcut(appName, packageName, iconBase64)`.
 */
export async function renderPlushIcon192Base64(
  icon: PlushAppIcon,
  activeTheme?: ControlTheme
): Promise<string> {
  const size = 192;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const style = COLORWAY_STYLES[icon.colorway];
  const isDark = Boolean(activeTheme?.isDarkSurface);

  // Load real macro tactile texture image (cached after first load)
  const texUrl = activeTheme ? TEXTURE_URLS[activeTheme.material] : TEXTURE_URLS.fur;
  const texImg = await loadTextureImage(texUrl);

  // Outer 3D plush squircle path
  const pad = 8;
  const rad = 46;
  drawRoundedSquircle(ctx, pad, pad, size - pad * 2, size - pad * 2, rad);

  // Base gradient synced to active theme or pastel fur colorway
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

  // Clip inside squircle for real plush/velvet/knit/felt texture & 3D bevel shading
  ctx.save();
  drawRoundedSquircle(ctx, pad, pad, size - pad * 2, size - pad * 2, rad);
  ctx.clip();

  if (activeTheme?.material === 'checkeredFur') {
    const cell = 24;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        const odd = ((x / cell) + (y / cell)) % 2 === 1;
        ctx.fillStyle = odd ? 'rgba(242,155,192,0.34)' : 'rgba(35,31,36,0.28)';
        ctx.fillRect(x, y, cell, cell);
      }
    }
  }

  if (texImg) {
    ctx.globalAlpha = activeTheme ? Math.max(0.32, activeTheme.textureOpacity) : 0.42;
    ctx.globalCompositeOperation = isDark ? 'soft-light' : 'multiply';
    ctx.drawImage(texImg, 0, 0, size, size);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  // Top-left 3D pillow highlight + bottom inner depth shadow
  const topHighlight = ctx.createLinearGradient(0, pad, 0, size * 0.48);
  topHighlight.addColorStop(
    0,
    activeTheme?.glossy ? 'rgba(255,255,255,0.52)' : 'rgba(255,255,255,0.34)'
  );
  topHighlight.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = topHighlight;
  ctx.fillRect(0, 0, size, size * 0.5);

  const bottomShade = ctx.createLinearGradient(0, size * 0.65, 0, size);
  bottomShade.addColorStop(0, 'rgba(0,0,0,0)');
  bottomShade.addColorStop(1, isDark ? 'rgba(0,0,0,0.45)' : 'rgba(40,20,35,0.22)');
  ctx.fillStyle = bottomShade;
  ctx.fillRect(0, size * 0.65, size, size * 0.35);

  ctx.restore();

  // Glowing outer rim border
  drawRoundedSquircle(ctx, pad, pad, size - pad * 2, size - pad * 2, rad);
  ctx.strokeStyle = activeTheme ? activeTheme.tileBorder : 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Tactile stitched inner seam
  if (!activeTheme || activeTheme.stitched) {
    drawRoundedSquircle(ctx, pad + 7, pad + 7, size - (pad + 7) * 2, size - (pad + 7) * 2, rad - 6);
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.68)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Center frosted 3D medallion cushion
  ctx.save();
  ctx.shadowColor = isDark ? 'rgba(0,0,0,0.4)' : 'rgba(50,35,60,0.22)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = isDark ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.88)';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp 3D App Vector Glyph inside center cushion
  const glyphColor = activeTheme
    ? isDark
      ? activeTheme.wallpaperTint
      : activeTheme.textColor
    : icon.symbolColor;
  drawAppVectorGlyph(ctx, icon.iconKey, size / 2, size / 2, glyphColor);

  // Tiny 3D Daisy in top-right corner
  if (icon.hasDaisy) {
    const cx = size - 36;
    const cy = 36;
    ctx.fillStyle = activeTheme?.ornament === 'pink-daisy' ? '#ffb8d1' : '#ffffff';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, 6.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = activeTheme ? activeTheme.accentHex : '#f7ca48';
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny 3D Satin Ribbon Bow at bottom center
  if (icon.hasRibbon) {
    const bx = size / 2;
    const by = size - 24;
    ctx.fillStyle = activeTheme ? activeTheme.accentHex : icon.ribbonColor;
    ctx.beginPath();
    ctx.ellipse(bx - 13, by, 12, 7, -0.22, 0, Math.PI * 2);
    ctx.ellipse(bx + 13, by, 12, 7, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5f8';
    ctx.beginPath();
    ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toDataURL('image/png');
}

export async function downloadPlushIcon192PNG(
  icon: PlushAppIcon,
  activeTheme?: ControlTheme
): Promise<string> {
  const dataUrl = await renderPlushIcon192Base64(icon, activeTheme);
  if (!dataUrl) return '';
  const link = document.createElement('a');
  link.download = `${icon.id}-velvet-192.png`;
  link.href = dataUrl;
  link.click();
  return dataUrl;
}
