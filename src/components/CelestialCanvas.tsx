import { useEffect, useRef } from 'react';
import { ParticleStyle } from '../data/astrologyData';

interface CelestialCanvasProps {
  particleStyle: ParticleStyle;
  accentColor: string;
  isDarkMode: boolean;
}

interface ParticleSeed {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
}

const SEEDS: ParticleSeed[] = Array.from({ length: 64 }, (_, i) => {
  const s = (Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 1;
  const r1 = Math.abs(s);
  const r2 = Math.abs((Math.sin(i * 93.989 + 11.13) * 24634.6345) % 1);
  const r3 = Math.abs((Math.sin(i * 45.123 + 3.7) * 15731.743) % 1);
  return {
    x: r1,
    y: r2,
    size: 1.2 + r3 * 2.8,
    speed: 0.25 + r1 * 0.75,
    phase: r2 * Math.PI * 2,
  };
});

export function CelestialCanvas({
  particleStyle,
  accentColor,
  isDarkMode,
}: CelestialCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let startTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (now: number) => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const elapsed = reducedMotion ? 0 : (now - startTime) / 1000;
      const progress = (elapsed % 28) / 28;
      const t = progress * Math.PI * 2;

      ctx.clearRect(0, 0, width, height);

      if (particleStyle === 'aurora') {
        for (let wave = 0; wave < 3; wave++) {
          ctx.beginPath();
          const baseY = height * (0.24 + wave * 0.22);
          ctx.moveTo(0, baseY);
          for (let x = 0; x <= width; x += 32) {
            const y = baseY + Math.sin((x / width) * Math.PI * 2 + t + wave * 1.4) * 36;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(width, height);
          ctx.lineTo(0, height);
          ctx.closePath();

          const grad = ctx.createLinearGradient(0, baseY - 40, 0, baseY + 200);
          grad.addColorStop(0, accentColor);
          grad.addColorStop(1, 'transparent');
          ctx.save();
          ctx.globalAlpha = isDarkMode ? 0.12 : 0.08;
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.restore();
        }
      }

      for (const p of SEEDS) {
        const driftY = ((p.y + progress * p.speed * 0.45) % 1) * height;
        const driftX = ((p.x + Math.sin(t + p.phase) * 0.025 + 1) % 1) * width;
        const twinkle = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 2.2 + p.phase));

        ctx.save();
        if (particleStyle === 'stars') {
          ctx.globalAlpha = isDarkMode ? twinkle * 0.8 : twinkle * 0.45;
          ctx.fillStyle = isDarkMode ? '#FFFFFF' : accentColor;
          ctx.beginPath();
          ctx.arc(driftX, driftY, p.size * 0.75, 0, Math.PI * 2);
          ctx.fill();

          if (p.size > 3.0) {
            ctx.globalAlpha = twinkle * 0.5;
            ctx.strokeStyle = accentColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(driftX - 5, driftY);
            ctx.lineTo(driftX + 5, driftY);
            ctx.moveTo(driftX, driftY - 5);
            ctx.lineTo(driftX, driftY + 5);
            ctx.stroke();
          }
        } else if (particleStyle === 'goldenDust') {
          const dustY =
            (((1 - p.y - progress * p.speed * 0.35) % 1) + 1) % 1 * height;
          ctx.globalAlpha = twinkle * 0.65;
          ctx.fillStyle = accentColor;
          ctx.beginPath();
          ctx.arc(driftX, dustY, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (particleStyle === 'petals') {
          ctx.globalAlpha = twinkle * 0.48;
          ctx.fillStyle = isDarkMode ? '#F3B8C2' : accentColor;
          ctx.translate(driftX, driftY);
          ctx.rotate(t * 0.6 + p.phase);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 2.4, p.size * 1.2, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = twinkle * 0.35;
          ctx.fillStyle = accentColor;
          ctx.beginPath();
          ctx.arc(driftX, driftY, p.size * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [particleStyle, accentColor, isDarkMode]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="celestial-particle-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
