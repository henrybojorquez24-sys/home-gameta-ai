import React, { useEffect, useRef } from 'react';

export interface CyberBackdropSettings {
  matrixRain: boolean;
  constellations: boolean;
  flameAura: boolean;
  glowIntensity: 'low' | 'medium' | 'high';
}

interface CyberSpaceMatrixBackdropProps {
  settings: CyberBackdropSettings;
}

interface StarNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
  color: string;
}

interface FlameEmber {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
  color: string;
}

const MATRIX_GLYPHS = '01§✦アイウエオカキクケコサシスセソタチツテトナニヌネノABCDEF79';

export const CyberSpaceMatrixBackdrop: React.FC<CyberSpaceMatrixBackdropProps> = ({
  settings,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const intensityFactor =
      settings.glowIntensity === 'high'
        ? 1.15
        : settings.glowIntensity === 'low'
        ? 0.55
        : 0.85;

    const setupSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();

    // Matrix columns setup
    const fontSize = 14;
    let colCount = Math.max(12, Math.floor(width / 26));
    let drops = Array.from({ length: colCount }, () => Math.random() * -40);
    const matrixPalette = [
      'rgba(244, 63, 94, 0.42)', // neon rojo-rosa
      'rgba(192, 132, 252, 0.42)', // lila neón
      'rgba(56, 189, 248, 0.40)', // azul ciber
      'rgba(129, 140, 248, 0.38)', // índigo azulado
    ];

    // Constellation stars setup
    const starPalette = ['#f43f5e', '#c084fc', '#60a5fa', '#38bdf8', '#fde68a'];
    const starCount = Math.min(85, Math.max(36, Math.floor((width * height) / 22000)));
    const stars: StarNode[] = Array.from({ length: starCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.16,
      vy: (Math.random() - 0.5) * 0.16,
      radius: 0.9 + Math.random() * 1.9,
      alpha: 0.45 + Math.random() * 0.55,
      twinkleSpeed: 0.015 + Math.random() * 0.03,
      phase: Math.random() * Math.PI * 2,
      color: starPalette[idx % starPalette.length],
    }));

    // Flame aura embers setup
    const flameColors = [
      'rgba(251, 146, 60, 0.55)',
      'rgba(239, 68, 68, 0.50)',
      'rgba(245, 158, 11, 0.45)',
      'rgba(244, 63, 94, 0.45)',
    ];
    const embers: FlameEmber[] = Array.from({ length: 34 }, (_, idx) => ({
      x: Math.random() * width,
      y: height * (0.45 + Math.random() * 0.55),
      vy: -(0.35 + Math.random() * 0.85),
      vx: (Math.random() - 0.5) * 0.35,
      size: 1.5 + Math.random() * 2.8,
      alpha: 0.25 + Math.random() * 0.5,
      color: flameColors[idx % flameColors.length],
    }));

    const handleResize = () => {
      setupSize();
      colCount = Math.max(12, Math.floor(width / 26));
      drops = Array.from({ length: colCount }, () => Math.random() * -40);
    };
    window.addEventListener('resize', handleResize);

    let tick = 0;

    const renderFrame = () => {
      tick += 1;

      // Clear frame cleanly so CSS cosmic nebulae remain crisp
      ctx.clearRect(0, 0, width, height);

      // 1. Matrix Cyber Columns
      if (settings.matrixRain) {
        ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
        for (let i = 0; i < colCount; i += 1) {
          const x = i * 26 + 8;
          const y = drops[i] * fontSize;
          const color = matrixPalette[i % matrixPalette.length];

          // Draw short vertical cyber trail (5 glyphs)
          for (let trail = 0; trail < 5; trail += 1) {
            const gy = y - trail * fontSize;
            if (gy > 0 && gy < height) {
              const char =
                MATRIX_GLYPHS[
                  Math.floor((tick * 0.15 + i * 7 + trail * 3) % MATRIX_GLYPHS.length)
                ];
              ctx.globalAlpha = Math.max(0.05, (0.34 - trail * 0.06) * intensityFactor);
              ctx.fillStyle = trail === 0 ? '#f0abfc' : color;
              ctx.fillText(char, x, gy);
            }
          }

          if (!prefersReducedMotion) {
            drops[i] += 0.34 + (i % 3) * 0.08;
            if (y - 5 * fontSize > height && Math.random() > 0.96) {
              drops[i] = -Math.random() * 14;
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      // 2. Constellations & Twinkling Stars
      if (settings.constellations) {
        const maxLinkDist = 145;
        for (let i = 0; i < stars.length; i += 1) {
          const a = stars[i];
          if (!prefersReducedMotion) {
            a.x += a.vx;
            a.y += a.vy;
            a.phase += a.twinkleSpeed;
            if (a.x < 0) a.x = width;
            if (a.x > width) a.x = 0;
            if (a.y < 0) a.y = height;
            if (a.y > height) a.y = 0;
          }

          // Connect nearby stars into constellations
          for (let j = i + 1; j < stars.length; j += 1) {
            const b = stars[j];
            const dx = a.x - b.x;
            const dy = a.y - b.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < maxLinkDist * maxLinkDist) {
              const dist = Math.sqrt(distSq);
              const lineAlpha = (1 - dist / maxLinkDist) * 0.24 * intensityFactor;
              ctx.strokeStyle =
                (i + j) % 2 === 0
                  ? `rgba(168, 85, 247, ${lineAlpha})`
                  : `rgba(56, 189, 248, ${lineAlpha})`;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }

          // Draw star glow + core
          const twinkle = 0.55 + 0.45 * Math.sin(a.phase);
          ctx.globalAlpha = Math.min(1, a.alpha * twinkle * intensityFactor);
          ctx.fillStyle = a.color;
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
          ctx.fill();

          if (a.radius > 2.0) {
            ctx.globalAlpha = 0.28 * twinkle * intensityFactor;
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.radius * 3.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      // 3. Fire-Flame Aura Embers
      if (settings.flameAura) {
        for (let i = 0; i < embers.length; i += 1) {
          const e = embers[i];
          if (!prefersReducedMotion) {
            e.y += e.vy;
            e.x += e.vx + Math.sin(tick * 0.03 + i) * 0.25;
            if (e.y < height * 0.15) {
              e.y = height + 10;
              e.x = Math.random() * width;
            }
          }
          ctx.globalAlpha = e.alpha * intensityFactor;
          ctx.fillStyle = e.color;
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
    };
  }, [settings]);

  const auraOpacityClass =
    settings.glowIntensity === 'high'
      ? 'opacity-95'
      : settings.glowIntensity === 'low'
      ? 'opacity-45'
      : 'opacity-75';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#040308]"
    >
      {/* Negro neón arrojozado + lila + azul ciber space nebulae */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${auraOpacityClass}`}
        style={{
          backgroundImage: [
            'radial-gradient(circle at 14% 18%, rgba(225, 29, 72, 0.28) 0%, rgba(159, 18, 57, 0.09) 34%, transparent 62%)',
            'radial-gradient(circle at 54% 26%, rgba(168, 85, 247, 0.26) 0%, rgba(126, 34, 206, 0.08) 38%, transparent 65%)',
            'radial-gradient(circle at 86% 22%, rgba(37, 99, 235, 0.30) 0%, rgba(6, 182, 212, 0.10) 36%, transparent 64%)',
            'radial-gradient(circle at 28% 82%, rgba(192, 38, 211, 0.18) 0%, transparent 55%)',
            'radial-gradient(circle at 78% 76%, rgba(56, 189, 248, 0.18) 0%, transparent 52%)',
          ].join(', '),
        }}
      />

      {/* Aura de color de fuego y llamas */}
      {settings.flameAura && (
        <div
          className={`absolute inset-x-0 -bottom-24 h-80 blur-3xl transition-opacity duration-300 ${auraOpacityClass}`}
          style={{
            background:
              'radial-gradient(ellipse 75% 85% at 50% 100%, rgba(249, 115, 22, 0.38) 0%, rgba(239, 68, 68, 0.26) 38%, rgba(168, 85, 247, 0.14) 68%, transparent 100%)',
          }}
        />
      )}

      {/* Subtle Matrix cyber grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(139, 92, 246, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.10) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Animated Matrix + Constellations + Embers Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
