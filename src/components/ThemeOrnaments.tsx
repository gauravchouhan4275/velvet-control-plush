import type { OrnamentType } from '../data/themes';

interface OrnamentProps {
  type: OrnamentType;
  slot: 'music-top' | 'connectivity-corner' | 'focus-badge';
  compact?: boolean;
}

/** 3D Satin Ribbon Bow */
export function SatinBowSVG({
  primary = '#e68fa6',
  secondary = '#f8ced9',
  shadow = '#8f3952',
  className = 'w-12 h-8',
}: {
  primary?: string;
  secondary?: string;
  shadow?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 80 50" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`bow-${primary.replace('#', '')}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={secondary} />
          <stop offset="55%" stopColor={primary} />
          <stop offset="100%" stopColor={shadow} />
        </linearGradient>
      </defs>
      {/* Tails */}
      <path d="M36 28 C28 36, 22 44, 17 48 L27 46 L39 30 Z" fill={shadow} opacity="0.88" />
      <path d="M44 28 C52 36, 58 44, 63 48 L53 46 L41 30 Z" fill={shadow} opacity="0.88" />
      {/* Left loop */}
      <path
        d="M38 24 C26 8, 6 10, 8 24 C10 36, 28 34, 38 26 Z"
        fill={`url(#bow-${primary.replace('#', '')})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.2"
      />
      {/* Right loop */}
      <path
        d="M42 24 C54 8, 74 10, 72 24 C70 36, 52 34, 42 26 Z"
        fill={`url(#bow-${primary.replace('#', '')})`}
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.2"
      />
      {/* Center knot */}
      <rect
        x="34"
        y="18"
        width="12"
        height="13"
        rx="5"
        fill={`url(#bow-${primary.replace('#', '')})`}
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1"
      />
    </svg>
  );
}

/** 3D White or Pink Plush Daisy */
export function PlushDaisySVG({
  petalColor = '#ffffff',
  centerColor = '#f7c948',
  className = 'w-7 h-7',
}: {
  petalColor?: string;
  centerColor?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <g filter="drop-shadow(0 2px 3px rgba(40,25,50,0.22))">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <ellipse
            key={angle}
            cx="24"
            cy="11"
            rx="5.2"
            ry="9.2"
            fill={petalColor}
            stroke="rgba(180,160,190,0.28)"
            strokeWidth="0.7"
            transform={`rotate(${angle} 24 24)`}
          />
        ))}
        <circle cx="24" cy="24" r="6.8" fill={centerColor} />
        <circle cx="22.3" cy="22.3" r="2.2" fill="rgba(255,255,255,0.55)" />
      </g>
    </svg>
  );
}

/** 3D Fluffy Heart */
export function FluffyHeartSVG({
  color = '#ff7eb3',
  highlight = '#ffd6e8',
  className = 'w-6 h-6',
}: {
  color?: string;
  highlight?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 40 38" className={className} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`heart-${color.replace('#', '')}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor={highlight} />
          <stop offset="65%" stopColor={color} />
          <stop offset="100%" stopColor={color} />
        </radialGradient>
      </defs>
      <path
        d="M20 34 C18 32.5, 4 23.2, 4 13 C4 7.5, 8.2 3.5, 13.4 3.5 C16.6 3.5, 18.8 5.1, 20 7.1 C21.2 5.1, 23.4 3.5, 26.6 3.5 C31.8 3.5, 36 7.5, 36 13 C36 23.2, 22 32.5, 20 34 Z"
        fill={`url(#heart-${color.replace('#', '')})`}
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function ThemeOrnament({ type, slot, compact = false }: OrnamentProps) {
  const scale = compact ? 'scale-75' : 'scale-100';

  if (slot === 'music-top') {
    switch (type) {
      case 'satin-bow':
        return (
          <div className={`pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 ${scale}`}>
            <SatinBowSVG primary="#d97b96" secondary="#fce0e8" shadow="#8a3852" className="w-14 h-9 drop-shadow-md" />
          </div>
        );
      case 'white-daisies':
        return (
          <div className={`pointer-events-none absolute -top-2.5 right-2 z-20 flex items-center gap-0.5 ${scale}`}>
            <PlushDaisySVG petalColor="#ffffff" centerColor="#f7cc54" className="w-7 h-7" />
            <PlushDaisySVG petalColor="#fffdf7" centerColor="#f5c044" className="w-5 h-5 -ml-2 mt-2" />
          </div>
        );
      case 'starry-moon':
        return (
          <div className={`pointer-events-none absolute -top-2 right-2.5 z-20 flex items-center gap-1 ${scale}`}>
            <svg viewBox="0 0 42 32" className="w-10 h-8 drop-shadow-[0_0_8px_rgba(250,215,112,0.7)]" aria-hidden="true">
              <path d="M22 4 A11 11 0 1 0 32 21 A8.5 8.5 0 1 1 22 4 Z" fill="#fae08c" />
              <polygon points="8,10 9.5,13 13,13.5 10.5,16 11,19.5 8,17.8 5,19.5 5.5,16 3,13.5 6.5,13" fill="#ffe9a6" />
              <circle cx="35" cy="9" r="2" fill="#ffe9a6" />
            </svg>
          </div>
        );
      case 'obsidian-floral':
        return (
          <div className={`pointer-events-none absolute -top-1.5 right-2 z-20 ${scale}`}>
            <svg viewBox="0 0 44 36" className="w-10 h-8 opacity-90" aria-hidden="true">
              <g stroke="#d5d9e6" strokeWidth="1.2" fill="#232229">
                <circle cx="24" cy="18" r="5" />
                <ellipse cx="24" cy="10" rx="3.5" ry="5" />
                <ellipse cx="24" cy="26" rx="3.5" ry="5" />
                <ellipse cx="16" cy="18" rx="5" ry="3.5" />
                <ellipse cx="32" cy="18" rx="5" ry="3.5" />
              </g>
              <circle cx="24" cy="18" r="2.2" fill="#e6e9f5" />
            </svg>
          </div>
        );
      case 'bat-moon':
        return (
          <div className={`pointer-events-none absolute -top-2.5 right-2 z-20 ${scale}`}>
            <svg viewBox="0 0 56 32" className="w-12 h-7 drop-shadow-[0_0_8px_rgba(255,120,25,0.75)]" aria-hidden="true">
              <circle cx="40" cy="15" r="9" fill="#ff9a3c" opacity="0.9" />
              <path
                d="M6 16 C11 10, 17 11, 21 15 L24 11 L27 15 C31 11, 37 10, 42 16 C36 17, 32 21, 28 24 L24 19 L20 24 C16 21, 12 17, 6 16 Z"
                fill="#191315"
                stroke="#ff8524"
                strokeWidth="1.2"
              />
            </svg>
          </div>
        );
      case 'cotton-candy-stitch':
        return (
          <div className={`pointer-events-none absolute -top-2.5 right-2 z-20 ${scale}`}>
            <SatinBowSVG primary="#f598c1" secondary="#bff0e0" shadow="#82b8f2" className="w-11 h-7 drop-shadow" />
          </div>
        );
      case 'quilted-hearts':
        return (
          <div className={`pointer-events-none absolute -top-2.5 right-2 z-20 flex items-center ${scale}`}>
            <FluffyHeartSVG color="#f266a0" highlight="#ffd6e8" className="w-7 h-7 drop-shadow" />
            <FluffyHeartSVG color="#ff9ec7" highlight="#fff0f6" className="w-4 h-4 -ml-1.5 mt-2" />
          </div>
        );
      case 'panda-teacup':
        return (
          <div className={`pointer-events-none absolute -top-3 right-2 z-20 flex items-end gap-1 ${scale}`}>
            {/* Cute Embroidered Panda Badge */}
            <svg viewBox="0 0 42 40" className="w-9 h-9 drop-shadow-md" aria-hidden="true">
              <circle cx="11" cy="11" r="5" fill="#1e1529" />
              <circle cx="31" cy="11" r="5" fill="#1e1529" />
              <circle cx="21" cy="21" r="13" fill="#fcf9ff" stroke="#d5beff" strokeWidth="1.4" />
              <ellipse cx="15.5" cy="20" rx="3.4" ry="4.2" transform="rotate(-15 15.5 20)" fill="#1e1529" />
              <ellipse cx="26.5" cy="20" rx="3.4" ry="4.2" transform="rotate(15 26.5 20)" fill="#1e1529" />
              <circle cx="16" cy="19" r="1.2" fill="#ffffff" />
              <circle cx="26" cy="19" r="1.2" fill="#ffffff" />
              <ellipse cx="21" cy="24.5" rx="2.2" ry="1.4" fill="#1e1529" />
              <circle cx="12.5" cy="24.5" r="2" fill="#f5a6c9" opacity="0.65" />
              <circle cx="29.5" cy="24.5" r="2" fill="#f5a6c9" opacity="0.65" />
            </svg>
          </div>
        );
      case 'knit-red-bow':
        return (
          <div className={`pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 ${scale}`}>
            <SatinBowSVG primary="#bf1f32" secondary="#ed6474" shadow="#6e0d18" className="w-14 h-9 drop-shadow-md" />
          </div>
        );
      case 'leopard-floral-bow':
        return (
          <div className={`pointer-events-none absolute -top-3 right-2 z-20 flex items-center ${scale}`}>
            <SatinBowSVG primary="#c48a52" secondary="#f2dab8" shadow="#593315" className="w-12 h-8 drop-shadow" />
            <PlushDaisySVG petalColor="#fff3de" centerColor="#c96e32" className="w-5 h-5 -ml-2 mt-1" />
          </div>
        );
      case 'melting-chocolate':
        return (
          <div className="pointer-events-none absolute top-0 left-0 right-0 z-20 overflow-hidden rounded-t-[20px]">
            <svg viewBox="0 0 180 28" className="w-full h-6" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M0,0 L180,0 L180,10 C168,10 166,22 156,22 C146,22 146,9 134,9 C122,9 120,26 108,26 C96,26 95,11 82,11 C68,11 66,21 55,21 C44,21 42,8 28,8 C16,8 14,18 6,18 L0,14 Z"
                fill="#2e1307"
                opacity="0.88"
              />
              <path
                d="M12,3 C24,4 38,4 52,3 M92,4 C112,5 128,4 148,3"
                stroke="rgba(255,220,185,0.42)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        );
      case 'ice-crystal':
        return (
          <div className={`pointer-events-none absolute -top-2 right-2.5 z-20 ${scale}`}>
            <svg viewBox="0 0 36 36" className="w-7 h-7 drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]" aria-hidden="true">
              <path
                d="M18 3 L21 15 L33 18 L21 21 L18 33 L15 21 L3 18 L15 15 Z"
                fill="rgba(255,255,255,0.92)"
                stroke="#8bc2eb"
                strokeWidth="1"
              />
            </svg>
          </div>
        );
      case 'kitty-ears':
        return (
          <div className={`pointer-events-none absolute -top-4 left-0 right-0 z-20 flex items-end justify-between px-4 ${scale}`}>
            <svg viewBox="0 0 34 26" className="w-8 h-6 drop-shadow-sm" aria-hidden="true">
              <path d="M3 25 C4 12, 10 3, 16 3 C22 3, 29 14, 31 25 Z" fill="#fff9ef" stroke="#f0dfd0" strokeWidth="1.4" />
              <path d="M9 23 C10 15, 13 9, 16 9 C19 9, 23 15, 24 23 Z" fill="#f7b5ca" />
            </svg>
            <SatinBowSVG primary="#f288ab" secondary="#ffd9e6" shadow="#c25178" className="w-9 h-6 -mb-1" />
            <svg viewBox="0 0 34 26" className="w-8 h-6 drop-shadow-sm" aria-hidden="true">
              <path d="M3 25 C5 14, 12 3, 18 3 C24 3, 30 12, 31 25 Z" fill="#fff9ef" stroke="#f0dfd0" strokeWidth="1.4" />
              <path d="M10 23 C11 15, 15 9, 18 9 C21 9, 24 15, 25 23 Z" fill="#f7b5ca" />
            </svg>
          </div>
        );
      case 'love-felt':
        return (
          <div className={`pointer-events-none absolute -top-2 right-2.5 z-20 ${scale}`}>
            <FluffyHeartSVG color="#f2abc5" highlight="#ffeef4" className="w-6 h-6" />
          </div>
        );
      case 'cloud-sun-hearts':
        return (
          <div className={`pointer-events-none absolute -top-2.5 right-2 z-20 flex items-center gap-0.5 ${scale}`}>
            <FluffyHeartSVG color="#7cc0f7" highlight="#e3f3ff" className="w-5 h-5" />
            <FluffyHeartSVG color="#a4d4fa" highlight="#ffffff" className="w-3.5 h-3.5 mt-2" />
          </div>
        );
      case 'pink-daisy':
        return (
          <div className={`pointer-events-none absolute -top-3 right-2 z-20 ${scale}`}>
            <PlushDaisySVG petalColor="#ffb8d1" centerColor="#ffe270" className="w-8 h-8" />
          </div>
        );
      case 'emerald-jester':
        return (
          <div className={`pointer-events-none absolute -top-2 right-2.5 z-20 ${scale}`}>
            <svg viewBox="0 0 40 30" className="w-9 h-7 drop-shadow" aria-hidden="true">
              <rect x="2" y="3" width="36" height="24" rx="12" fill="#f5edd8" stroke="#e8782c" strokeWidth="1.5" />
              <circle cx="14" cy="13" r="2.2" fill="#0f5439" />
              <circle cx="26" cy="13" r="2.2" fill="#0f5439" />
              <path d="M12 18 Q20 25 28 18" stroke="#e8782c" strokeWidth="2.4" strokeLinecap="round" fill="none" />
            </svg>
          </div>
        );
      case 'pink-leopard-check':
        return (
          <div className={`pointer-events-none absolute -top-2.5 right-2.5 z-20 ${scale}`}>
            <FluffyHeartSVG color="#f28ab8" highlight="#ffe0ee" className="w-6 h-6" />
          </div>
        );
      default:
        return null;
    }
  }

  if (slot === 'connectivity-corner') {
    if (type === 'white-daisies') {
      return (
        <div className={`pointer-events-none absolute -top-2 -left-1.5 z-20 ${scale}`}>
          <PlushDaisySVG petalColor="#ffffff" centerColor="#f7cc54" className="w-6 h-6" />
        </div>
      );
    }
    if (type === 'panda-teacup') {
      return (
        <div className={`pointer-events-none absolute -bottom-2 -right-1.5 z-20 ${scale}`}>
          {/* Tiny Embroidered Teacup */}
          <svg viewBox="0 0 36 32" className="w-7 h-7 drop-shadow" aria-hidden="true">
            <path d="M7 12 H24 V20 C24 25, 19 28, 15.5 28 C12 28, 7 25, 7 20 Z" fill="#f9f2ff" stroke="#c39cf7" strokeWidth="1.4" />
            <path d="M24 14 C29 14, 29 22, 24 22" stroke="#f9f2ff" strokeWidth="2.2" fill="none" />
            <path d="M12 8 C12 6, 14 6, 14 4 M18 8 C18 6, 20 6, 20 4" stroke="#e3ceff" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </div>
      );
    }
    if (type === 'knit-red-bow') {
      return (
        <div className={`pointer-events-none absolute -bottom-2 -left-1 z-20 ${scale}`}>
          <SatinBowSVG primary="#bf1f32" secondary="#eb5e6e" shadow="#6e0d18" className="w-9 h-6" />
        </div>
      );
    }
    if (type === 'pink-daisy') {
      return (
        <div className={`pointer-events-none absolute -bottom-2 -left-1.5 z-20 ${scale}`}>
          <PlushDaisySVG petalColor="#ffbdd4" centerColor="#ffe066" className="w-6 h-6" />
        </div>
      );
    }
    if (type === 'starry-moon') {
      return (
        <div className={`pointer-events-none absolute -bottom-1.5 -left-1.5 z-20 ${scale}`}>
          <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
            <polygon points="12,2 14.8,8.5 22,9.2 16.5,14 18.2,21 12,17.2 5.8,21 7.5,14 2,9.2 9.2,8.5" fill="#f7d87c" />
          </svg>
        </div>
      );
    }
    if (type === 'tricolor-sport') {
      return (
        <div className="pointer-events-none absolute top-2 right-2 z-20 flex gap-1">
          <span className="h-2 w-2 rounded-full bg-[#243a5e]" />
          <span className="h-2 w-2 rounded-full bg-[#b54630]" />
          <span className="h-2 w-2 rounded-full bg-[#dea533]" />
        </div>
      );
    }
    if (type === 'neon-sport') {
      return (
        <div className="pointer-events-none absolute top-2 right-2.5 z-20 flex gap-1">
          <span className="h-1.5 w-4 rounded-full bg-[#66fa4b] shadow-[0_0_8px_#66fa4b]" />
        </div>
      );
    }
  }

  return null;
}
