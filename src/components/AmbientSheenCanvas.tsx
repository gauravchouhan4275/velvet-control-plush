import { useEffect, useRef } from 'react';

interface AmbientSheenCanvasProps {
  accentHex: string;
  isDarkSurface: boolean;
}

interface Orb {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
}

/**
 * Lightweight ambient velvet sheen canvas.
 * Caps devicePixelRatio at 1.25 for consistent 60 FPS mobile performance.
 */
export function AmbientSheenCanvas({ accentHex, isDarkSurface }: AmbientSheenCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const orbs: Orb[] = Array.from({ length: 14 }, (_, i) => ({
      x: ((i * 73) % 100) * 0.01 * (width || 360),
      y: ((i * 41) % 100) * 0.01 * (height || 640),
      r: 14 + (i % 5) * 14,
      vx: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 3) * 0.06),
      vy: -0.08 - (i % 4) * 0.05,
      alpha: 0.07 + (i % 4) * 0.035,
    }));

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      for (const orb of orbs) {
        if (!prefersReduced) {
          orb.x += orb.vx;
          orb.y += orb.vy;
          if (orb.x < -orb.r) orb.x = width + orb.r;
          if (orb.x > width + orb.r) orb.x = -orb.r;
          if (orb.y < -orb.r) orb.y = height + orb.r;
          if (orb.y > height + orb.r) orb.y = -orb.r;
        }

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0, isDarkSurface ? `${accentHex}55` : '#ffffff88');
        grad.addColorStop(0.5, `${accentHex}22`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');

        ctx.globalAlpha = orb.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        animId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', resize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, [accentHex, isDarkSurface]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
