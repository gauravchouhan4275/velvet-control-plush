import {
  Bookmark,
  Calculator,
  Calendar,
  Camera,
  Clock,
  CloudSun,
  Compass,
  FileText,
  Folder,
  Globe,
  Headphones,
  Heart,
  Image,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Music,
  Phone,
  Play,
  Settings,
  Video,
  Wallet,
} from 'lucide-react';
import {
  COLORWAY_STYLES,
  type PlushAppIcon,
} from '../data/plushIcons';
import { TEXTURE_URLS, type ControlTheme } from '../data/themes';
import { FluffyHeartSVG, PlushDaisySVG, SatinBowSVG } from './ThemeOrnaments';

interface PlushIconTileProps {
  icon: PlushAppIcon;
  size?: 'sm' | 'md' | 'lg';
  theme?: ControlTheme;
  syncWithTheme?: boolean;
  index?: number;
}

function renderAppGlyph(icon: PlushAppIcon, iconClass: string, glyphColor: string) {
  const props = {
    className: iconClass,
    style: { color: glyphColor },
    strokeWidth: 2.2,
  };

  switch (icon.iconKey) {
    case 'whatsapp':
      return <MessageCircle {...props} />;
    case 'instagram':
      return <Instagram {...props} />;
    case 'youtube':
      return <Play {...props} fill={glyphColor} />;
    case 'camera':
      return <Camera {...props} />;
    case 'settings':
      return <Settings {...props} />;
    case 'phone':
      return <Phone {...props} />;
    case 'messages':
      return <MessageSquare {...props} />;
    case 'chrome':
      return <Globe {...props} />;
    case 'maps':
      return <MapPin {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'gallery':
      return <Image {...props} />;
    case 'calculator':
      return <Calculator {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'calendar':
      return <Calendar {...props} />;
    case 'files':
      return <Folder {...props} />;
    case 'mail':
      return <Mail {...props} />;
    case 'notes':
      return <FileText {...props} />;
    case 'weather':
      return <CloudSun {...props} />;
    case 'spotify':
      return <Headphones {...props} />;
    case 'tiktok':
      return <Video {...props} />;
    case 'pinterest':
      return <Bookmark {...props} />;
    case 'wallet':
      return <Wallet {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'health':
      return <Heart {...props} fill={glyphColor} />;
  }
}

export function PlushIconTile({
  icon,
  size = 'md',
  theme,
  syncWithTheme = true,
  index = 0,
}: PlushIconTileProps) {
  const palette = COLORWAY_STYLES[icon.colorway];
  const isSynced = Boolean(syncWithTheme && theme);

  const dimClass =
    size === 'sm'
      ? 'h-14 w-14 rounded-[18px]'
      : size === 'lg'
      ? 'h-28 w-28 rounded-[34px]'
      : 'h-[68px] w-[68px] rounded-[22px]';

  const glyphSize =
    size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-11 w-11' : 'h-7 w-7';

  const innerBadgeSize =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-[68px] w-[68px]' : 'h-11 w-11';

  // Compute theme-synced surface, texture, border, and high-contrast glyph colors
  const paletteSlot = theme?.quickButtonPalette?.[index % (theme.quickButtonPalette.length || 1)];
  const surfaceBg = isSynced && theme
    ? paletteSlot
      ? paletteSlot
      : index % 2 === 0
      ? theme.tileBg
      : theme.tileAltBg
    : palette.gradient;

  const surfaceBorder = isSynced && theme ? theme.tileBorder : palette.border;
  const textureUrl = isSynced && theme ? TEXTURE_URLS[theme.material] : TEXTURE_URLS.fur;
  const textureOpacity = isSynced && theme ? Math.max(0.3, theme.textureOpacity) : 0.45;
  const textureBlend = isSynced && theme ? theme.textureBlend : 'multiply';

  const isDarkTile =
    isSynced && theme
      ? theme.isDarkSurface ||
        paletteSlot === '#243a5e' ||
        paletteSlot === '#b54630' ||
        paletteSlot === '#29252b' ||
        paletteSlot === '#615c63'
      : false;

  const glyphColor =
    isSynced && theme
      ? isDarkTile
        ? theme.iconActiveColor === '#19223d' ||
          theme.iconActiveColor === '#141418' ||
          theme.iconActiveColor === '#1a0b04' ||
          theme.iconActiveColor === '#09240f' ||
          theme.iconActiveColor === '#291005' ||
          theme.iconActiveColor === '#260b17'
          ? theme.iconActiveColor
          : theme.textColor
        : theme.textColor
      : icon.symbolColor;

  const medallionBg =
    isSynced && theme
      ? isDarkTile
        ? theme.iconActiveBg
        : 'rgba(255, 255, 255, 0.78)'
      : 'rgba(255, 255, 255, 0.78)';

  const depthClass =
    isSynced && theme?.material === 'chocolateGlass'
      ? 'plush-choco-3d gloss-specular'
      : isSynced && theme?.material === 'iceGlass'
      ? 'plush-glass-3d gloss-specular backdrop-blur-md'
      : isDarkTile
      ? 'plush-pillow-dark'
      : 'plush-icon-3d';

  const stitchClass =
    isSynced && theme
      ? theme.stitched
        ? isDarkTile
          ? 'stitched-inner-dark'
          : 'stitched-inner'
        : ''
      : 'stitched-inner';

  const ribbonPrimary = isSynced && theme ? theme.accentHex : icon.ribbonColor;
  const showHeartCharm =
    isSynced &&
    theme &&
    (theme.ornament === 'quilted-hearts' ||
      theme.ornament === 'love-felt' ||
      theme.ornament === 'pink-leopard-check');

  return (
    <div
      className={`relative flex select-none items-center justify-center transition-[background,border-color,box-shadow] duration-300 ${depthClass} ${stitchClass} ${dimClass}`}
      style={{
        background: surfaceBg,
        border: `1.5px solid ${surfaceBorder}`,
      }}
    >
      {/* Checkered fur overlay when synced to Pink & Grey Leopard Fur */}
      {isSynced && theme?.material === 'checkeredFur' && (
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

      {/* Real macro tactile texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        style={{
          backgroundImage: `url(${textureUrl})`,
          backgroundSize: theme?.material === 'knit' ? '90px 90px' : '115px 115px',
          opacity: textureOpacity,
          mixBlendMode: textureBlend,
        }}
      />

      {/* Soft glossy 3D center medallion */}
      <div
        className={`relative z-10 flex items-center justify-center rounded-full backdrop-blur-[2px] ${innerBadgeSize}`}
        style={{
          background: medallionBg,
          boxShadow: isDarkTile
            ? `0 4px 12px rgba(0,0,0,0.35), inset 0 1.5px 3px rgba(255,255,255,0.45)`
            : `inset 0 2px 4px rgba(255,255,255,0.9), 0 4px 10px ${palette.innerShadow}`,
        }}
      >
        {renderAppGlyph(icon, glyphSize, glyphColor)}
      </div>

      {/* Tiny 3D Daisy or Fluffy Heart Accent */}
      {icon.hasDaisy && (
        <div
          className={`pointer-events-none absolute z-20 ${
            size === 'lg'
              ? '-right-2 -top-2'
              : size === 'sm'
              ? '-right-1 -top-1'
              : '-right-1.5 -top-1.5'
          }`}
        >
          {showHeartCharm ? (
            <FluffyHeartSVG
              color={theme?.accentHex || '#f266a0'}
              highlight="#ffe3f0"
              className={
                size === 'lg' ? 'h-8 w-8' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'
              }
            />
          ) : (
            <PlushDaisySVG
              petalColor={theme?.ornament === 'pink-daisy' ? '#ffb8d1' : '#ffffff'}
              centerColor={theme?.accentHex || '#f7cc54'}
              className={
                size === 'lg' ? 'h-9 w-9' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'
              }
            />
          )}
        </div>
      )}

      {/* Tiny 3D Satin Ribbon */}
      {icon.hasRibbon && (
        <div
          className={`pointer-events-none absolute z-20 ${
            size === 'lg'
              ? '-bottom-2 left-1/2 -translate-x-1/2'
              : '-bottom-1.5 left-1/2 -translate-x-1/2'
          }`}
        >
          <SatinBowSVG
            primary={ribbonPrimary}
            secondary="#fff4f8"
            shadow={isDarkTile ? '#1c1418' : icon.symbolColor}
            className={
              size === 'lg' ? 'h-7 w-11' : size === 'sm' ? 'h-3.5 w-6' : 'h-4 w-7'
            }
          />
        </div>
      )}
    </div>
  );
}
