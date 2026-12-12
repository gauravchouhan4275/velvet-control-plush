import type { CSSProperties, ReactNode } from 'react';
import { TEXTURE_URLS, type ControlTheme } from '../data/themes';

interface PlushTileProps {
  theme: ControlTheme;
  altSurface?: boolean;
  customBg?: string;
  roundedClass?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Renders a hyper-realistic 3D tactile tile layering generated photographic
 * material textures (velvet, plush fur, cable-knit, wool felt, leopard fur, glass)
 * with realistic pillow elevation, stitched seams, and specular rim lighting.
 */
export function PlushTile({
  theme,
  altSurface = false,
  customBg,
  roundedClass = 'rounded-[24px]',
  className = '',
  style,
  children,
}: PlushTileProps) {
  const textureUrl = TEXTURE_URLS[theme.material];
  const depthClass =
    theme.material === 'chocolateGlass'
      ? 'plush-choco-3d'
      : theme.material === 'iceGlass'
      ? 'plush-glass-3d backdrop-blur-md'
      : theme.isDarkSurface
      ? 'plush-pillow-dark'
      : 'plush-pillow';

  const stitchClass = theme.stitched
    ? theme.isDarkSurface
      ? 'stitched-inner-dark'
      : 'stitched-inner'
    : '';

  const glossClass = theme.glossy ? 'gloss-specular' : '';

  return (
    <div
      className={`relative ${roundedClass} ${depthClass} ${stitchClass} ${glossClass} ${className}`}
      style={{
        background: customBg || (altSurface ? theme.tileAltBg : theme.tileBg),
        border: `1.5px solid ${theme.tileBorder}`,
        boxShadow: theme.tileRimGlow
          ? `${theme.tileRimGlow}, ${
              theme.isDarkSurface
                ? 'inset 0 1.5px 3px rgba(255,255,255,0.18), inset 0 -4px 10px rgba(0,0,0,0.45), 0 10px 22px -6px rgba(0,0,0,0.52)'
                : 'inset 0 2px 4px rgba(255,255,255,0.58), inset 0 -4px 8px rgba(0,0,0,0.14), 0 8px 18px -6px rgba(20,12,16,0.24)'
            }`
          : undefined,
        ...style,
      }}
    >
      {/* Checkered Fur pattern layer for Pink & Grey Leopard Fur */}
      {theme.material === 'checkeredFur' && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 overflow-hidden ${roundedClass} opacity-45`}
          style={{
            backgroundImage:
              'linear-gradient(45deg, #f29bc0 25%, transparent 25%), linear-gradient(-45deg, #f29bc0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #69626b 75%), linear-gradient(-45deg, transparent 75%, #231f24 75%)',
            backgroundSize: '28px 28px',
            backgroundPosition: '0 0, 0 14px, 14px -14px, -14px 0',
          }}
        />
      )}

      {/* Photographic Macro Tactile Texture Layer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${roundedClass}`}
        style={{
          backgroundImage: `url(${textureUrl})`,
          backgroundSize: theme.material === 'knit' ? '125px 125px' : '150px 150px',
          backgroundRepeat: 'repeat',
          opacity: theme.textureOpacity,
          mixBlendMode: theme.textureBlend,
        }}
      />

      {/* Content */}
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
