import { useEffect, useState } from 'react';
import { ZODIAC_SIGNS } from '../data/astrologyData';
import { renderGlyphPaths } from './ZodiacGlyph';

interface ZodiacWheel3DProps {
  accentColor: string;
  isDarkMode: boolean;
  size?: number;
}

export function ZodiacWheel3D({
  accentColor,
  isDarkMode,
  size = 240,
}: ZodiacWheel3DProps) {
  const [angleDeg, setAngleDeg] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      setAngleDeg((elapsed * 14) % 360);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const rad = (angleDeg * Math.PI) / 180;
  const tiltX = Math.sin(rad) * 14;
  const tiltY = Math.cos(rad) * 14;

  const center = size / 2;
  const outerR = size / 2 - 8;
  const midR = outerR * 0.72;
  const innerR = outerR * 0.36;
  const glyphSize = size * 0.08;

  return (
    <div
      data-testid="zodiac-wheel-3d"
      className="relative flex items-center justify-center select-none"
      style={{
        width: size,
        height: size,
        perspective: '900px',
      }}
    >
      <div
        className="w-full h-full transition-transform duration-75 will-change-transform"
        style={{
          transform: `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(${angleDeg.toFixed(2)}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label="Rotating 3D zodiac wheel"
        >
          <defs>
            <radialGradient id="zodiacHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.22" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx={center} cy={center} r={outerR} fill="url(#zodiacHalo)" />

          <circle
            cx={center}
            cy={center}
            r={outerR}
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.82"
            strokeWidth="1.5"
          />
          <circle
            cx={center}
            cy={center}
            r={midR}
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.72"
            strokeWidth="1.25"
          />
          <circle
            cx={center}
            cy={center}
            r={innerR}
            fill="none"
            stroke={accentColor}
            strokeOpacity="0.45"
            strokeWidth="1"
          />

          {ZODIAC_SIGNS.map((sign, i) => {
            const spokeAngle = (i * 30 * Math.PI) / 180;
            const x1 = center + Math.cos(spokeAngle) * innerR;
            const y1 = center + Math.sin(spokeAngle) * innerR;
            const x2 = center + Math.cos(spokeAngle) * outerR;
            const y2 = center + Math.sin(spokeAngle) * outerR;

            const glyphAngle = ((i * 30 + 15) * Math.PI) / 180;
            const gx = center + Math.cos(glyphAngle) * (outerR * 0.855);
            const gy = center + Math.sin(glyphAngle) * (outerR * 0.855);

            return (
              <g key={sign.id}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={accentColor}
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
                <svg
                  x={gx - glyphSize / 2}
                  y={gy - glyphSize / 2}
                  width={glyphSize}
                  height={glyphSize}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={isDarkMode ? '#F9FAFB' : '#1E1926'}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {renderGlyphPaths(sign.id)}
                </svg>
              </g>
            );
          })}

          {/* Eight-point central star */}
          <polygon
            points={Array.from({ length: 16 }, (_, idx) => {
              const r = idx % 2 === 0 ? innerR * 0.62 : innerR * 0.24;
              const a = (idx * Math.PI) / 8 - Math.PI / 2;
              return `${(center + Math.cos(a) * r).toFixed(1)},${(center + Math.sin(a) * r).toFixed(1)}`;
            }).join(' ')}
            fill={accentColor}
            fillOpacity="0.22"
            stroke={accentColor}
            strokeOpacity="0.85"
            strokeWidth="1.2"
          />
        </svg>
      </div>
    </div>
  );
}
