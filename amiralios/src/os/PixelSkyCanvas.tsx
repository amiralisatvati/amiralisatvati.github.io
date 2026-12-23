import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  tint: string;
}

interface Cloud {
  x: number;
  y: number;
  w: number;
  h: number;
  speed: number;
  layer: 0 | 1;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
  color: string;
}

interface SnowFlake {
  x: number;
  y: number;
  vy: number;
  drift: number;
  phase: number;
  size: number;
  alpha: number;
}

interface CabinWin {
  x: number;
  y: number;
  w: number;
  h: number;
  phase: number;
}

/**
 * Coded live animated 512px HD pixel-art winter night sky wallpaper.
 * Renders a crisp high-density virtual pixel grid (scale ~2px for ~512px+ vertical detail
 * on desktop and super-sharp mobile scaling) with aurora ribbons, shooting stars,
 * drifting layered clouds, twinkling constellations, snow ridges, village lights & snowfall.
 */
export function PixelSkyCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let vw = 640;
    let vh = 360;
    // Crisp 512px-class pixel density (~540 vertical px on 1080p, silky smooth 60fps on mobile)
    const getScale = () => (window.innerWidth < 640 ? 1.5 : 2);

    const resize = () => {
      const pxScale = getScale();
      vw = Math.max(240, Math.min(960, Math.ceil(window.innerWidth / pxScale)));
      vh = Math.max(320, Math.min(600, Math.ceil(window.innerHeight / pxScale)));
      canvas.width = vw;
      canvas.height = vh;
      ctx.imageSmoothingEnabled = false;
    };
    resize();

    const starTints = ['#FFFDF7', '#E0F2FE', '#FDE68A', '#C4B5FD', '#99F6E4'];
    const stars: Star[] = Array.from({ length: 165 }, (_, i) => ({
      x: Math.random() * vw,
      y: Math.random() * vh * 0.66,
      size: i % 15 === 0 ? 2 : 1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 2.1,
      tint: starTints[i % starTints.length],
    }));

    const clouds: Cloud[] = [
      { x: 0.08 * vw, y: 0.22 * vh, w: 96, h: 16, speed: 0.06, layer: 0 },
      { x: 0.56 * vw, y: 0.16 * vh, w: 112, h: 18, speed: 0.045, layer: 0 },
      { x: 0.84 * vw, y: 0.34 * vh, w: 84, h: 14, speed: 0.055, layer: 0 },
      { x: 0.26 * vw, y: 0.42 * vh, w: 126, h: 20, speed: 0.11, layer: 1 },
      { x: 0.72 * vw, y: 0.47 * vh, w: 102, h: 17, speed: 0.095, layer: 1 },
    ];

    const cabins: CabinWin[] = Array.from({ length: 32 }, (_, i) => ({
      x: (i / 32) * 0.94 + 0.03 + (Math.random() - 0.5) * 0.015,
      y: 0.84 + Math.random() * 0.09,
      w: Math.random() > 0.45 ? 2 : 1,
      h: Math.random() > 0.45 ? 2 : 1,
      phase: Math.random() * Math.PI * 2,
    }));

    const snow: SnowFlake[] = Array.from({ length: 70 }, () => ({
      x: Math.random() * vw,
      y: Math.random() * vh,
      vy: 14 + Math.random() * 18,
      drift: 6 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2,
      size: Math.random() > 0.76 ? 2 : 1,
      alpha: 0.22 + Math.random() * 0.4,
    }));

    const fireflyColors = ['#FDE68A', '#5EEAD4', '#FDA4AF', '#BAE6FD'];
    const fireflies: Firefly[] = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * vw,
      y: vh * (0.5 + Math.random() * 0.48),
      vx: (Math.random() - 0.5) * 0.16,
      vy: -0.05 - Math.random() * 0.12,
      phase: Math.random() * Math.PI * 2,
      size: i % 5 === 0 ? 2 : 1,
      color: fireflyColors[i % fireflyColors.length],
    }));

    let shootingStar: ShootingStar | null = null;
    let nextShoot = 2.6;

    const drawRidge = (
      yBase: number,
      amp: number,
      freq: number,
      phase: number,
      color: string,
      snowColor?: string
    ) => {
      ctx.fillStyle = color;
      for (let x = 0; x < vw; x++) {
        const nx = x / vw;
        const h =
          Math.sin(nx * Math.PI * freq + phase) * amp +
          Math.sin(nx * Math.PI * freq * 2.3 + phase * 1.7) * (amp * 0.42) +
          Math.cos(nx * Math.PI * freq * 4.1) * (amp * 0.15);
        const topY = Math.round(yBase - Math.abs(h));
        ctx.fillRect(x, topY, 1, vh - topY);
        if (snowColor && topY < yBase - amp * 0.5) {
          ctx.fillStyle = snowColor;
          ctx.fillRect(x, topY, 1, 2);
          ctx.fillStyle = color;
        }
      }
    };

    const drawCloud = (c: Cloud) => {
      const x = Math.round(c.x);
      const y = Math.round(c.y);
      const body = c.layer === 0 ? 'rgba(56, 62, 118, 0.46)' : 'rgba(42, 54, 98, 0.62)';
      const rim = c.layer === 0 ? 'rgba(148, 163, 232, 0.25)' : 'rgba(110, 231, 214, 0.18)';
      ctx.fillStyle = body;
      ctx.fillRect(x, y + 6, c.w, c.h - 6);
      ctx.fillRect(x + 12, y + 2, c.w - 26, c.h - 3);
      ctx.fillRect(x + 26, y - 3, c.w - 54, 8);
      ctx.fillStyle = rim;
      ctx.fillRect(x + 14, y + 2, c.w - 30, 1);
      ctx.fillRect(x + 28, y - 3, c.w - 58, 1);
    };

    let raf = 0;
    let t = 0;
    let last = performance.now();

    const renderFrame = (dt: number) => {
      t += dt;

      // 1. Deep 512px twilight sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, vh * 0.86);
      sky.addColorStop(0, '#060816');
      sky.addColorStop(0.28, '#0E1433');
      sky.addColorStop(0.56, '#182150');
      sky.addColorStop(0.78, '#173A5B');
      sky.addColorStop(1, '#124959');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, vw, vh);

      // 2. Undulating Aurora Borealis curtains (teal + indigo)
      for (let x = 0; x < vw; x += 2) {
        const wave =
          Math.sin(x * 0.018 + t * 0.42) * 18 +
          Math.cos(x * 0.011 - t * 0.25) * 12;
        const baseY = Math.round(vh * 0.21 + wave);
        const h1 = 24 + Math.round(Math.sin(x * 0.04 + t * 0.65) * 8);
        const alpha1 = 0.065 + (Math.sin(x * 0.025 + t * 0.48) + 1) * 0.036;
        ctx.fillStyle = `rgba(45, 212, 191, ${alpha1.toFixed(3)})`;
        ctx.fillRect(x, baseY, 2, h1);
        ctx.fillStyle = `rgba(139, 92, 246, ${(alpha1 * 0.65).toFixed(3)})`;
        ctx.fillRect(x, baseY - 12, 2, 14);
      }

      // 3. Twinkling 512px starfield
      for (const s of stars) {
        const tw = 0.35 + (Math.sin(t * s.speed + s.phase) + 1) * 0.325;
        ctx.globalAlpha = tw;
        ctx.fillStyle = s.tint;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
        if (s.size === 2 && tw > 0.78) {
          ctx.fillRect(Math.round(s.x) - 2, Math.round(s.y), 6, 1);
          ctx.fillRect(Math.round(s.x), Math.round(s.y) - 2, 1, 6);
        }
      }
      ctx.globalAlpha = 1;

      // 4. Crescent Moon with breathing halo
      const mx = Math.round(vw * 0.78);
      const my = Math.round(vh * 0.19);
      const haloPulse = 1 + Math.sin(t * 0.85) * 0.065;
      ctx.fillStyle = 'rgba(253, 230, 138, 0.07)';
      ctx.beginPath();
      ctx.arc(mx, my, 36 * haloPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(253, 230, 138, 0.13)';
      ctx.beginPath();
      ctx.arc(mx, my, 22 * haloPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(mx - 8, my - 11, 16, 22);
      ctx.fillRect(mx - 11, my - 8, 22, 16);
      ctx.fillStyle = '#111839';
      ctx.fillRect(mx - 3, my - 10, 14, 17);
      ctx.fillRect(mx - 1, my - 12, 11, 19);
      ctx.fillStyle = '#FFFDF7';
      ctx.fillRect(mx - 8, my - 8, 4, 7);

      // 5. Shooting stars
      if (!reduced) {
        nextShoot -= dt;
        if (nextShoot <= 0 && !shootingStar) {
          shootingStar = {
            x: vw * (0.14 + Math.random() * 0.56),
            y: vh * (0.04 + Math.random() * 0.22),
            vx: 155 + Math.random() * 65,
            vy: 56 + Math.random() * 34,
            life: 0,
            maxLife: 0.95,
          };
          nextShoot = 3.8 + Math.random() * 5.8;
        }
        if (shootingStar) {
          shootingStar.life += dt;
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          const p = 1 - shootingStar.life / shootingStar.maxLife;
          if (p <= 0) {
            shootingStar = null;
          } else {
            for (let i = 0; i < 18; i++) {
              ctx.globalAlpha = p * (1 - i / 18);
              ctx.fillStyle = i < 3 ? '#FFFFFF' : '#7DD3FC';
              ctx.fillRect(
                Math.round(shootingStar.x - i * shootingStar.vx * 0.013),
                Math.round(shootingStar.y - i * shootingStar.vy * 0.013),
                i < 3 ? 2 : 1,
                i < 3 ? 2 : 1
              );
            }
            ctx.globalAlpha = 1;
          }
        }
      }

      // 6. Far clouds & snow-capped ridges
      for (const c of clouds) {
        if (c.layer === 0) {
          if (!reduced) c.x += c.speed;
          if (c.x > vw + 16) c.x = -c.w - 10;
          drawCloud(c);
        }
      }
      drawRidge(vh * 0.78, vh * 0.2, 2.2, 0.8, '#172342', 'rgba(186,230,253,0.36)');
      for (const c of clouds) {
        if (c.layer === 1) {
          if (!reduced) c.x += c.speed;
          if (c.x > vw + 16) c.x = -c.w - 10;
          drawCloud(c);
        }
      }
      drawRidge(vh * 0.85, vh * 0.14, 3.1, 2.1, '#101830', 'rgba(148,197,232,0.24)');

      // 7. Foreground hills & cozy village lights
      drawRidge(vh * 0.94, vh * 0.07, 4.2, 0.3, '#0B0F20');
      ctx.fillStyle = '#080B18';
      ctx.fillRect(0, Math.round(vh * 0.92), vw, Math.round(vh * 0.12));

      for (const win of cabins) {
        const glow = 0.35 + (Math.sin(t * 1.15 + win.phase) + 1) * 0.33;
        ctx.fillStyle = `rgba(253, 210, 118, ${glow.toFixed(3)})`;
        ctx.fillRect(Math.round(win.x * vw), Math.round(win.y * vh), win.w, win.h);
      }

      // 8. Soft continuous pixel snowfall
      for (const fl of snow) {
        if (!reduced) {
          fl.y += fl.vy * dt;
          fl.x += Math.sin(t * 0.8 + fl.phase) * fl.drift * dt;
          if (fl.y > vh) {
            fl.y = -2;
            fl.x = Math.random() * vw;
          }
          if (fl.x < 0) fl.x = vw;
          if (fl.x > vw) fl.x = 0;
        }
        ctx.fillStyle = `rgba(232, 242, 255, ${fl.alpha})`;
        ctx.fillRect(Math.round(fl.x), Math.round(fl.y), fl.size, fl.size);
      }

      // 9. Floating pixel fireflies
      for (const f of fireflies) {
        if (!reduced) {
          f.x += f.vx + Math.sin(t * 1.2 + f.phase) * 0.09;
          f.y += f.vy;
          if (f.y < vh * 0.45) {
            f.y = vh * 0.98;
            f.x = Math.random() * vw;
          }
          if (f.x < 0) f.x = vw;
          if (f.x > vw) f.x = 0;
        }
        const a = 0.28 + (Math.sin(t * 2.2 + f.phase) + 1) * 0.3;
        ctx.globalAlpha = a;
        ctx.fillStyle = f.color;
        ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      renderFrame(dt);
      raf = window.requestAnimationFrame(tick);
    };

    renderFrame(0.016);
    if (!reduced) {
      raf = window.requestAnimationFrame(tick);
    }

    const onResize = () => {
      resize();
      if (reduced) renderFrame(0);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
