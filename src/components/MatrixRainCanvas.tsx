import React, { useEffect, useRef } from 'react';

interface MatrixRainCanvasProps {
  isDarkActive: boolean;
  subtle?: boolean;
}

interface RainColumn {
  x: number;
  y: number;
  speed: number;
  fontSize: number;
  layer: 0 | 1 | 2;
  glyph: string;
}

const MATRIX_GLYPHS =
  'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function pickGlyph(): string {
  return MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
}

export const MatrixRainCanvas: React.FC<MatrixRainCanvasProps> = ({
  isDarkActive,
  subtle = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let columns: RainColumn[] = [];
    let rafId = 0;
    let lastFrame = 0;

    const setupGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      columns = [];
      // Layer 0 (distant fine background streams) + Layer 1 (mid streams) + Layer 2 (foreground crisp streams)
      const layerSpecs: Array<{
        layer: 0 | 1 | 2;
        stepX: number;
        fontSize: number;
        minSpeed: number;
        maxSpeed: number;
      }> = [
        { layer: 0, stepX: 16, fontSize: 11, minSpeed: 0.35, maxSpeed: 0.65 },
        { layer: 1, stepX: 18, fontSize: 15, minSpeed: 0.6, maxSpeed: 1.05 },
        { layer: 2, stepX: 44, fontSize: 19, minSpeed: 0.85, maxSpeed: 1.35 },
      ];

      for (const spec of layerSpecs) {
        const count = Math.max(4, Math.floor(width / spec.stepX));
        const rows = Math.ceil(height / spec.fontSize);
        for (let i = 0; i < count; i++) {
          const jitter = spec.layer === 2 ? (Math.random() - 0.5) * 16 : 0;
          columns.push({
            x: i * spec.stepX + jitter,
            y: Math.random() * rows * -1.4,
            speed: spec.minSpeed + Math.random() * (spec.maxSpeed - spec.minSpeed),
            fontSize: spec.fontSize,
            layer: spec.layer,
            glyph: pickGlyph(),
          });
        }
      }

      if (reduceMotion) {
        ctx.textBaseline = 'top';
        for (let c = 0; c < width; c += 24) {
          for (let r = 0; r < height; r += 34) {
            if ((c + r) % 2 === 0) {
              ctx.font = '600 14px "IBM Plex Mono", monospace';
              ctx.fillStyle = isDarkActive
                ? subtle
                  ? 'rgba(0, 255, 65, 0.08)'
                  : 'rgba(0, 255, 65, 0.16)'
                : subtle
                  ? 'rgba(5, 122, 46, 0.06)'
                  : 'rgba(5, 122, 46, 0.11)';
              ctx.fillText(
                MATRIX_GLYPHS[(c * 13 + r * 7) % MATRIX_GLYPHS.length],
                c,
                r
              );
            }
          }
        }
      }
    };

    setupGrid();

    if (reduceMotion) {
      window.addEventListener('resize', setupGrid);
      return () => window.removeEventListener('resize', setupGrid);
    }

    const fadeFill = isDarkActive
      ? subtle
        ? 'rgba(2, 6, 3, 0.12)'
        : 'rgba(2, 6, 3, 0.08)'
      : subtle
        ? 'rgba(244, 250, 245, 0.14)'
        : 'rgba(244, 250, 245, 0.1)';

    const step = (ts: number) => {
      if (document.hidden) {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      if (ts - lastFrame < 44) {
        rafId = window.requestAnimationFrame(step);
        return;
      }
      lastFrame = ts;

      ctx.fillStyle = fadeFill;
      ctx.fillRect(0, 0, width, height);
      ctx.textBaseline = 'top';

      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
        const py = col.y * col.fontSize;

        if (py >= -col.fontSize && py < height + col.fontSize) {
          if (Math.random() > 0.35) {
            col.glyph = pickGlyph();
          }
          const trailGlyph = pickGlyph();

          ctx.font = `${col.layer === 2 ? 600 : 500} ${col.fontSize}px "IBM Plex Mono", monospace`;

          if (isDarkActive) {
            if (col.layer === 0) {
              ctx.shadowBlur = 0;
              ctx.fillStyle = subtle
                ? 'rgba(0, 200, 50, 0.14)'
                : 'rgba(0, 215, 55, 0.24)';
              ctx.fillText(col.glyph, col.x, py);
            } else if (col.layer === 1) {
              ctx.shadowBlur = 0;
              if (py - col.fontSize >= 0) {
                ctx.fillStyle = subtle
                  ? 'rgba(0, 235, 60, 0.24)'
                  : 'rgba(0, 245, 64, 0.48)';
                ctx.fillText(trailGlyph, col.x, py - col.fontSize);
              }
              ctx.fillStyle = subtle
                ? 'rgba(170, 255, 192, 0.42)'
                : 'rgba(215, 255, 224, 0.86)';
              ctx.fillText(col.glyph, col.x, py);
            } else {
              // Foreground luminous rain with crisp phosphor bloom
              if (py - col.fontSize >= 0) {
                ctx.shadowBlur = 0;
                ctx.fillStyle = subtle
                  ? 'rgba(0, 255, 65, 0.3)'
                  : 'rgba(0, 255, 65, 0.62)';
                ctx.fillText(trailGlyph, col.x, py - col.fontSize);
              }
              ctx.shadowColor = subtle
                ? 'rgba(0, 255, 65, 0.35)'
                : 'rgba(0, 255, 65, 0.85)';
              ctx.shadowBlur = subtle ? 5 : 11;
              ctx.fillStyle = subtle
                ? 'rgba(215, 255, 225, 0.5)'
                : 'rgba(240, 255, 244, 0.96)';
              ctx.fillText(col.glyph, col.x, py);
              ctx.shadowBlur = 0;
            }
          } else {
            ctx.shadowBlur = 0;
            if (col.layer === 0) {
              ctx.fillStyle = subtle
                ? 'rgba(5, 122, 46, 0.08)'
                : 'rgba(5, 122, 46, 0.14)';
              ctx.fillText(col.glyph, col.x, py);
            } else if (col.layer === 1) {
              if (py - col.fontSize >= 0) {
                ctx.fillStyle = subtle
                  ? 'rgba(5, 122, 46, 0.15)'
                  : 'rgba(5, 122, 46, 0.25)';
                ctx.fillText(trailGlyph, col.x, py - col.fontSize);
              }
              ctx.fillStyle = subtle
                ? 'rgba(4, 92, 34, 0.26)'
                : 'rgba(4, 92, 34, 0.44)';
              ctx.fillText(col.glyph, col.x, py);
            } else {
              if (py - col.fontSize >= 0) {
                ctx.fillStyle = subtle
                  ? 'rgba(0, 168, 50, 0.18)'
                  : 'rgba(0, 168, 50, 0.34)';
                ctx.fillText(trailGlyph, col.x, py - col.fontSize);
              }
              ctx.fillStyle = subtle
                ? 'rgba(4, 78, 28, 0.32)'
                : 'rgba(4, 78, 28, 0.58)';
              ctx.fillText(col.glyph, col.x, py);
            }
          }
        }

        col.y += col.speed;
        if (py > height && Math.random() > 0.962) {
          col.y = -Math.random() * 14;
        }
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    window.addEventListener('resize', setupGrid);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', setupGrid);
    };
  }, [isDarkActive, subtle]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 ${
        subtle ? 'opacity-55' : 'opacity-95'
      }`}
    />
  );
};
