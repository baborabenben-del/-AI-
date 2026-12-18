import { useEffect, useRef } from 'react';

interface RippleWaveSource {
  x: number;
  y: number;
  startTime: number;
  duration: number;
  maxRadius: number;
  seedAngle: number;
}

interface ThemeRgbPalette {
  accentRgb: [number, number, number];
  secondaryRgb: [number, number, number];
  isLight: boolean;
}

function parseRgbTriplet(raw: string, fallback: [number, number, number]): [number, number, number] {
  const parts = raw
    .split(',')
    .map((p) => Number.parseInt(p.trim(), 10))
    .filter((n) => Number.isFinite(n) && n >= 0 && n <= 255);
  if (parts.length >= 3) {
    return [parts[0], parts[1], parts[2]];
  }
  return fallback;
}

function readThemePalette(): ThemeRgbPalette {
  const root = document.documentElement;
  const styles = window.getComputedStyle(root);
  const accentRgb = parseRgbTriplet(styles.getPropertyValue('--orb-glow-rgb'), [20, 200, 255]);
  const secondaryRgb = parseRgbTriplet(styles.getPropertyValue('--neon-rgb-b'), [129, 140, 248]);
  const isLight = root.dataset.skin === 'ivory';
  return { accentRgb, secondaryRgb, isLight };
}

export function FullScreenWaterRipple() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Offscreen low-res canvas for smooth liquid height-field refraction
    const fieldCanvas = document.createElement('canvas');
    const fieldCtx = fieldCanvas.getContext('2d', { willReadFrequently: false });
    if (!fieldCtx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // 2D damped wave grid (coarse mesh scaled smoothly onto full viewport)
    const CELL_PX = 6;
    let cols = Math.max(32, Math.ceil(width / CELL_PX));
    let rows = Math.max(32, Math.ceil(height / CELL_PX));
    let prev = new Float32Array(cols * rows);
    let curr = new Float32Array(cols * rows);
    let next = new Float32Array(cols * rows);
    let fieldImg = fieldCtx.createImageData(cols, rows);

    let palette = readThemePalette();
    const waveSources: RippleWaveSource[] = [];
    let rafId: number | null = null;
    let hasFieldEnergy = false;

    const syncCanvasSize = () => {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      const nextCols = Math.max(32, Math.ceil(width / CELL_PX));
      const nextRows = Math.max(32, Math.ceil(height / CELL_PX));
      if (nextCols !== cols || nextRows !== rows) {
        cols = nextCols;
        rows = nextRows;
        prev = new Float32Array(cols * rows);
        curr = new Float32Array(cols * rows);
        next = new Float32Array(cols * rows);
        fieldCanvas.width = cols;
        fieldCanvas.height = rows;
        fieldImg = fieldCtx.createImageData(cols, rows);
        hasFieldEnergy = false;
      } else if (fieldCanvas.width !== cols || fieldCanvas.height !== rows) {
        fieldCanvas.width = cols;
        fieldCanvas.height = rows;
      }
    };

    syncCanvasSize();

    const injectWaterDrop = (clientX: number, clientY: number) => {
      const gx = Math.round((clientX / width) * (cols - 1));
      const gy = Math.round((clientY / height) * (rows - 1));
      const dropRadius = 5;
      const strength = 240;

      for (let dy = -dropRadius; dy <= dropRadius; dy += 1) {
        const py = gy + dy;
        if (py <= 1 || py >= rows - 2) continue;
        for (let dx = -dropRadius; dx <= dropRadius; dx += 1) {
          const px = gx + dx;
          if (px <= 1 || px >= cols - 2) continue;
          const dist = Math.hypot(dx, dy);
          if (dist <= dropRadius) {
            const falloff = Math.cos((dist / dropRadius) * (Math.PI * 0.5));
            curr[py * cols + px] += strength * falloff * falloff;
          }
        }
      }
      hasFieldEnergy = true;
    };

    const spawnRippleAt = (clientX: number, clientY: number) => {
      palette = readThemePalette();

      // Distance from click point to the farthest viewport corner ensures ripples cover 100% of screen
      const maxCornerX = Math.max(clientX, width - clientX);
      const maxCornerY = Math.max(clientY, height - clientY);
      const maxRadius = Math.hypot(maxCornerX, maxCornerY) * 1.12;

      if (!prefersReducedMotion) {
        injectWaterDrop(clientX, clientY);
      }

      if (waveSources.length >= 10) {
        waveSources.shift();
      }
      waveSources.push({
        x: clientX,
        y: clientY,
        startTime: performance.now(),
        duration: prefersReducedMotion ? 420 : 2500,
        maxRadius,
        seedAngle: Math.atan2(height * 0.5 - clientY, width * 0.5 - clientX),
      });

      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stepWaveField = (): number => {
      const damping = 0.986;
      let maxEnergy = 0;

      for (let y = 1; y < rows - 1; y += 1) {
        const rowOffset = y * cols;
        for (let x = 1; x < cols - 1; x += 1) {
          const i = rowOffset + x;
          const val =
            ((curr[i - 1] + curr[i + 1] + curr[i - cols] + curr[i + cols]) * 0.5 - prev[i]) *
            damping;
          next[i] = val;
          const absVal = val < 0 ? -val : val;
          if (absVal > maxEnergy) maxEnergy = absVal;
        }
      }

      // Softly reflect waves at viewport edges so water washes back across the whole panel
      for (let x = 1; x < cols - 1; x += 1) {
        next[x] = next[cols + x] * 0.55;
        next[(rows - 1) * cols + x] = next[(rows - 2) * cols + x] * 0.55;
      }
      for (let y = 1; y < rows - 1; y += 1) {
        next[y * cols] = next[y * cols + 1] * 0.55;
        next[y * cols + (cols - 1)] = next[y * cols + (cols - 2)] * 0.55;
      }

      const swap = prev;
      prev = curr;
      curr = next;
      next = swap;

      return maxEnergy;
    };

    const renderWaveField = () => {
      const data = fieldImg.data;
      const [ar, ag, ab] = palette.accentRgb;
      const [sr, sg, sb] = palette.secondaryRgb;
      const isLight = palette.isLight;

      for (let y = 1; y < rows - 1; y += 1) {
        const rowOffset = y * cols;
        for (let x = 1; x < cols - 1; x += 1) {
          const i = rowOffset + x;
          const slopeX = curr[i - 1] - curr[i + 1];
          const slopeY = curr[i - cols] - curr[i + cols];
          const lightNormal = slopeX * 0.72 + slopeY * 0.72;
          const mag = Math.min(1, Math.abs(lightNormal) / 26);
          const p = i * 4;

          if (mag < 0.015) {
            data[p + 3] = 0;
            continue;
          }

          if (lightNormal >= 0) {
            // Specular wave crest highlight
            if (isLight) {
              data[p] = Math.round(ar * 0.45 + 255 * 0.55);
              data[p + 1] = Math.round(ag * 0.45 + 255 * 0.55);
              data[p + 2] = Math.round(ab * 0.45 + 255 * 0.55);
              data[p + 3] = Math.round(mag * 82);
            } else {
              data[p] = Math.round(ar * 0.65 + 255 * 0.35);
              data[p + 1] = Math.round(ag * 0.65 + 255 * 0.35);
              data[p + 2] = Math.round(ab * 0.65 + 255 * 0.35);
              data[p + 3] = Math.round(mag * 68);
            }
          } else {
            // Refracted trough shimmer
            if (isLight) {
              data[p] = Math.round(ar * 0.65 + 15 * 0.35);
              data[p + 1] = Math.round(ag * 0.65 + 45 * 0.35);
              data[p + 2] = Math.round(ab * 0.65 + 90 * 0.35);
              data[p + 3] = Math.round(mag * 54);
            } else {
              data[p] = sr;
              data[p + 1] = sg;
              data[p + 2] = sb;
              data[p + 3] = Math.round(mag * 52);
            }
          }
        }
      }

      fieldCtx.putImageData(fieldImg, 0, 0);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(fieldCanvas, 0, 0, width, height);
      ctx.restore();
    };

    const renderConcentricWaves = (now: number) => {
      const [ar, ag, ab] = palette.accentRgb;
      const [sr, sg, sb] = palette.secondaryRgb;
      const isLight = palette.isLight;

      for (let i = waveSources.length - 1; i >= 0; i -= 1) {
        const src = waveSources[i];
        const elapsed = now - src.startTime;
        const progress = elapsed / src.duration;

        if (progress >= 1) {
          waveSources.splice(i, 1);
          continue;
        }

        if (prefersReducedMotion) {
          const alpha = (1 - progress) * (isLight ? 0.16 : 0.2);
          const rad = 64 + progress * 48;
          const grad = ctx.createRadialGradient(src.x, src.y, 0, src.x, src.y, rad);
          grad.addColorStop(0, `rgba(${ar}, ${ag}, ${ab}, ${alpha})`);
          grad.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(src.x, src.y, rad, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        // Smooth deceleration curve as wave spreads across the entire screen
        const eased = 1 - Math.pow(1 - progress, 2.15);
        const leadRadius = eased * src.maxRadius;

        // Broad full-panel liquid wash band around the leading wavefront
        const bandHalf = Math.max(46, src.maxRadius * 0.12);
        const innerR = Math.max(0, leadRadius - bandHalf);
        const outerR = leadRadius + bandHalf;
        const washAlpha = Math.sin(progress * Math.PI) * (isLight ? 0.085 : 0.105);

        if (washAlpha > 0.004) {
          const wash = ctx.createRadialGradient(src.x, src.y, innerR, src.x, src.y, outerR);
          wash.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, 0)`);
          wash.addColorStop(0.42, `rgba(${ar}, ${ag}, ${ab}, ${washAlpha * 0.65})`);
          wash.addColorStop(0.56, `rgba(${isLight ? 255 : ar}, ${isLight ? 255 : ag}, ${isLight ? 255 : ab}, ${washAlpha})`);
          wash.addColorStop(0.75, `rgba(${sr}, ${sg}, ${sb}, ${washAlpha * 0.45})`);
          wash.addColorStop(1, `rgba(${sr}, ${sg}, ${sb}, 0)`);
          ctx.fillStyle = wash;
          ctx.fillRect(0, 0, width, height);
        }

        // Origin droplet bloom on impact
        if (progress < 0.24) {
          const dropT = progress / 0.24;
          const dropR = 10 + dropT * 46;
          const dropAlpha = (1 - dropT) * (isLight ? 0.28 : 0.34);
          const dropGrad = ctx.createRadialGradient(src.x, src.y, 0, src.x, src.y, dropR);
          dropGrad.addColorStop(0, `rgba(255, 255, 255, ${dropAlpha})`);
          dropGrad.addColorStop(0.55, `rgba(${ar}, ${ag}, ${ab}, ${dropAlpha * 0.65})`);
          dropGrad.addColorStop(1, `rgba(${ar}, ${ag}, ${ab}, 0)`);
          ctx.fillStyle = dropGrad;
          ctx.beginPath();
          ctx.arc(src.x, src.y, dropR, 0, Math.PI * 2);
          ctx.fill();
        }

        // 5 concentric wave crests rippling outward from the click point across the entire screen
        const ringRatios = [1.0, 0.84, 0.68, 0.52, 0.34];
        for (let rIdx = 0; rIdx < ringRatios.length; rIdx += 1) {
          const ringRadius = leadRadius * ringRatios[rIdx];
          if (ringRadius < 4) continue;

          const ringDecay = Math.pow(1 - progress, 1.35) * (1 - rIdx * 0.14);
          if (ringDecay <= 0.01) continue;

          // Primary wave crest stroke
          const crestAlpha = ringDecay * (isLight ? 0.32 : 0.38);
          ctx.beginPath();
          ctx.arc(src.x, src.y, ringRadius, 0, Math.PI * 2);
          ctx.strokeStyle =
            rIdx % 2 === 0
              ? `rgba(${ar}, ${ag}, ${ab}, ${crestAlpha})`
              : `rgba(${sr}, ${sg}, ${sb}, ${crestAlpha * 0.85})`;
          ctx.lineWidth = Math.max(1, (3.2 - rIdx * 0.45) * (1 - progress * 0.45));
          ctx.stroke();

          // Bright top-left specular caustic arc on the leading ripples
          if (rIdx <= 2) {
            const specAlpha = ringDecay * (isLight ? 0.36 : 0.42);
            const arcStart = src.seedAngle - Math.PI * 0.42;
            const arcEnd = src.seedAngle + Math.PI * 0.42;
            ctx.beginPath();
            ctx.arc(src.x, src.y, Math.max(2, ringRadius - 1.5), arcStart, arcEnd);
            ctx.strokeStyle = `rgba(255, 255, 255, ${specAlpha})`;
            ctx.lineWidth = Math.max(0.8, 1.8 - rIdx * 0.35);
            ctx.stroke();
          }
        }
      }
    };

    const tick = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      let maxFieldAmp = 0;
      if (hasFieldEnergy && !prefersReducedMotion) {
        stepWaveField();
        maxFieldAmp = stepWaveField();
        renderWaveField();
        if (maxFieldAmp < 0.12) {
          hasFieldEnergy = false;
          prev.fill(0);
          curr.fill(0);
          next.fill(0);
        }
      }

      if (waveSources.length > 0) {
        renderConcentricWaves(now);
      }

      if (hasFieldEnergy || waveSources.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      spawnRippleAt(event.clientX, event.clientY);
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        hasFieldEnergy = false;
        prev.fill(0);
        curr.fill(0);
        next.fill(0);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: true });
    window.addEventListener('resize', syncCanvasSize, { passive: true });
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, { capture: true });
      window.removeEventListener('resize', syncCanvasSize);
      motionQuery.removeEventListener('change', handleMotionChange);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-50"
    />
  );
}
