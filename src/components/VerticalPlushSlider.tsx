import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { Sun, Volume2, VolumeX } from 'lucide-react';
import { TEXTURE_URLS, type ControlTheme } from '../data/themes';
import { FluffyHeartSVG } from './ThemeOrnaments';

interface VerticalPlushSliderProps {
  kind: 'brightness' | 'volume';
  value: number; // 0..100
  onChange: (value: number) => void;
  theme: ControlTheme;
}

export function VerticalPlushSlider({
  kind,
  value,
  onChange,
  theme,
}: VerticalPlushSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientY = (clientY: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.height <= 0) return;
    const ratio = 1 - (clientY - rect.top) / rect.height;
    const clamped = Math.max(0, Math.min(100, Math.round(ratio * 100)));
    onChange(clamped);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    updateFromClientY(e.clientY);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientY(e.clientY);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    draggingRef.current = false;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault();
      onChange(Math.min(100, value + 5));
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault();
      onChange(Math.max(0, value - 5));
    }
  };

  const fillBg = kind === 'brightness' ? theme.sliderFillBrightness : theme.sliderFillVolume;
  const isPinkLeopardVolume = kind === 'volume' && theme.sliderVariant === 'pink-leopard';
  const isFluffyHeart = theme.sliderVariant === 'fluffy-heart';
  const isSunCloudBrightness = kind === 'brightness' && theme.sliderVariant === 'sun-cloud';
  const isMeltingChoco = theme.sliderVariant === 'melting-choco';

  const IconComp = kind === 'brightness' ? Sun : value === 0 ? VolumeX : Volume2;

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={kind === 'brightness' ? 'Screen brightness' : 'Media volume'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className="relative h-full min-h-[144px] w-full cursor-ns-resize select-none touch-none overflow-hidden rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      style={{
        background: theme.sliderTrackBg,
        border: `1.5px solid ${theme.tileBorder}`,
        boxShadow:
          'inset 0 3px 8px rgba(0,0,0,0.28), inset 0 -1px 2px rgba(255,255,255,0.22), 0 8px 18px -6px rgba(15,10,15,0.26)',
      }}
    >
      {/* Subtle material grain on track */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `url(${TEXTURE_URLS[theme.material]})`,
          backgroundSize: '120px 120px',
          opacity: 0.2,
          mixBlendMode: 'soft-light',
        }}
      />

      {/* Dynamic vertical fill */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 transition-[height] duration-75 ease-out"
        style={{
          height: `${Math.max(8, value)}%`,
          background: fillBg,
          boxShadow: 'inset 0 3px 6px rgba(255,255,255,0.52)',
        }}
      >
        {/* Pink Leopard Print overlay specifically for Pink & Grey Leopard Fur Volume Slider */}
        {isPinkLeopardVolume && (
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-65"
            style={{
              backgroundImage: `url(${TEXTURE_URLS.leopard})`,
              backgroundSize: '96px 96px',
              mixBlendMode: 'multiply',
            }}
          />
        )}

        {/* Standard plush texture sheen on fill */}
        {!isPinkLeopardVolume && (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${TEXTURE_URLS[theme.material]})`,
              backgroundSize: '110px 110px',
              opacity: theme.material === 'chocolateGlass' ? 0.12 : 0.28,
              mixBlendMode: theme.textureBlend,
            }}
          />
        )}

        {/* Melting Chocolate wave edge at top of fill */}
        {isMeltingChoco && (
          <svg
            viewBox="0 0 80 14"
            className="absolute -top-2 left-0 w-full h-3.5"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,14 L0,6 C14,0 24,11 40,5 C56,0 68,10 80,4 L80,14 Z"
              fill={kind === 'brightness' ? '#ffe0bc' : '#a65d33'}
            />
          </svg>
        )}

        {/* Top tactile handle bar or themed charm */}
        {isFluffyHeart ? (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <FluffyHeartSVG color="#f05a98" highlight="#ffe3f0" className="w-6 h-6 drop-shadow-md" />
          </div>
        ) : isSunCloudBrightness ? (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-amber-300 shadow-[0_0_12px_rgba(255,210,70,0.9)]">
            <Sun className="h-3.5 w-3.5 text-amber-900" strokeWidth={2.4} />
          </div>
        ) : (
          <div className="mx-auto mt-1.5 h-1 w-6 rounded-full bg-white/65 shadow-sm" />
        )}
      </div>

      {/* Bottom icon & tabular percentage */}
      <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex flex-col items-center gap-0.5">
        <IconComp
          className="h-4 w-4 drop-shadow-sm"
          style={{
            color: value > 28 ? (theme.isDarkSurface && theme.sliderVariant === 'melting-choco' && kind === 'volume' ? '#fff3e6' : '#261b20') : '#ffffff',
          }}
          strokeWidth={2.2}
        />
        <span
          className="text-[10px] font-semibold tabular-nums"
          style={{
            color: value > 28 ? (theme.isDarkSurface && theme.sliderVariant === 'melting-choco' && kind === 'volume' ? '#fff3e6' : '#261b20') : '#ffffff',
          }}
        >
          {value}%
        </span>
      </div>
    </div>
  );
}
