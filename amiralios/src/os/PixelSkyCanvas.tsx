import { useEffect, useRef } from 'react';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type SeasonMode = 'auto' | Season;
export type DayTimeMode = 'auto' | 'day' | 'night';

export function resolveSeason(mode: SeasonMode): Season {
  if (mode !== 'auto') return mode;
  const m = new Date().getMonth();
  if (m >= 2 && m <= 4) return 'spring';
  if (m >= 5 && m <= 7) return 'summer';
  if (m >= 8 && m <= 10) return 'autumn';
  return 'winter';
}

export function resolveIsNight(mode: DayTimeMode): boolean {
  if (mode === 'day') return false;
  if (mode === 'night') return true;
  try {
    const hourStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Tehran',
      hour: '2-digit',
      hour12: false,
    }).format(new Date());
    const h = Number(hourStr);
    return h < 6 || h >= 19;
  } catch {
    const h = new Date().getHours();
    return h < 6 || h >= 19;
  }
}

interface PixelSkyCanvasProps {
  season: Season;
  isNight: boolean;
  /** Increment to trigger immediate floor snow/petal/leaf pile preview */
  previewNonce?: number;
}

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

interface Flake {
  x: number;
  y: number;
  vy: number;
  drift: number;
  phase: number;
  alpha: number;
  color: string;
}

interface CabinWin {
  x: number;
  y: number;
  w: number;
  h: number;
  phase: number;
}

interface WipePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface Palette {
  sky: [string, string, string, string, string];
  ridge1: string;
  ridge1Cap?: string;
  ridge2: string;
  ridge2Cap?: string;
  ridge3: string;
  ground: string;
  cloud0: string;
  cloud0Rim: string;
  cloud1: string;
  cloud1Rim: string;
  particles: string[];
  driftTop: string;
  driftMid: string;
  driftBase: string;
  aurora?: boolean;
  village?: boolean;
}

function getPalette(season: Season, isNight: boolean): Palette {
  if (season === 'spring') {
    return isNight
      ? {
          sky: ['#0D1026', '#1A1C44', '#2C2B5C', '#3B426E', '#305B64'],
          ridge1: '#23354A',
          ridge1Cap: 'rgba(249,168,212,0.28)',
          ridge2: '#172E3A',
          ridge3: '#10242A',
          ground: '#0B191D',
          cloud0: 'rgba(84, 72, 128, 0.45)',
          cloud0Rim: 'rgba(249, 168, 212, 0.25)',
          cloud1: 'rgba(62, 58, 106, 0.58)',
          cloud1Rim: 'rgba(167, 243, 208, 0.18)',
          particles: ['#FBCFE8', '#F9A8D4', '#FFF1F2', '#FDE68A'],
          driftTop: '#FDF2F8',
          driftMid: '#FBCFE8',
          driftBase: '#F472B6',
          village: true,
        }
      : {
          sky: ['#38BDF8', '#7DD3FC', '#BAE6FD', '#FCE7F3', '#FEF3C7'],
          ridge1: '#6EE7B7',
          ridge1Cap: 'rgba(255,255,255,0.45)',
          ridge2: '#34D399',
          ridge3: '#059669',
          ground: '#047857',
          cloud0: 'rgba(255, 255, 255, 0.72)',
          cloud0Rim: 'rgba(255, 255, 255, 0.92)',
          cloud1: 'rgba(254, 242, 242, 0.82)',
          cloud1Rim: 'rgba(255, 255, 255, 0.96)',
          particles: ['#FBCFE8', '#F9A8D4', '#FFFFFF', '#FDE68A'],
          driftTop: '#FFF1F2',
          driftMid: '#FBCFE8',
          driftBase: '#EC4899',
        };
  }
  if (season === 'summer') {
    return isNight
      ? {
          sky: ['#050C1F', '#0B1D3B', '#123156', '#164E63', '#0F766E'],
          ridge1: '#0E2E3A',
          ridge2: '#09222C',
          ridge3: '#061820',
          ground: '#041016',
          cloud0: 'rgba(38, 72, 110, 0.44)',
          cloud0Rim: 'rgba(94, 234, 212, 0.2)',
          cloud1: 'rgba(24, 54, 86, 0.56)',
          cloud1Rim: 'rgba(253, 230, 138, 0.2)',
          particles: ['#FDE68A', '#5EEAD4', '#FEF08A', '#99F6E4'],
          driftTop: '#FEF9C3',
          driftMid: '#FDE68A',
          driftBase: '#CA8A04',
          village: true,
        }
      : {
          sky: ['#0284C7', '#0EA5E9', '#38BDF8', '#7DD3FC', '#FEF08A'],
          ridge1: '#22C55E',
          ridge2: '#16A34A',
          ridge3: '#15803D',
          ground: '#166534',
          cloud0: 'rgba(255, 255, 255, 0.78)',
          cloud0Rim: 'rgba(254, 249, 195, 0.96)',
          cloud1: 'rgba(255, 251, 235, 0.88)',
          cloud1Rim: 'rgba(255, 255, 255, 0.98)',
          particles: ['#FEF08A', '#FDE68A', '#FFFFFF', '#BAE6FD'],
          driftTop: '#FEFCE8',
          driftMid: '#FDE047',
          driftBase: '#EAB308',
        };
  }
  if (season === 'autumn') {
    return isNight
      ? {
          sky: ['#160B1E', '#2B1531', '#4A2136', '#6B3032', '#7C3E2A'],
          ridge1: '#3C1D2A',
          ridge1Cap: 'rgba(251,146,60,0.28)',
          ridge2: '#2A1420',
          ridge3: '#1C0D16',
          ground: '#12090F',
          cloud0: 'rgba(92, 46, 62, 0.48)',
          cloud0Rim: 'rgba(253, 186, 116, 0.25)',
          cloud1: 'rgba(66, 32, 46, 0.6)',
          cloud1Rim: 'rgba(251, 146, 60, 0.22)',
          particles: ['#FB923C', '#F59E0B', '#EF4444', '#FDE68A'],
          driftTop: '#FDBA74',
          driftMid: '#EA580C',
          driftBase: '#9A3412',
          village: true,
        }
      : {
          sky: ['#475569', '#94A3B8', '#FDBA74', '#FB923C', '#FDE68A'],
          ridge1: '#C2410C',
          ridge1Cap: 'rgba(253,230,138,0.38)',
          ridge2: '#9A3412',
          ridge3: '#7C2D12',
          ground: '#431407',
          cloud0: 'rgba(254, 215, 170, 0.68)',
          cloud0Rim: 'rgba(255, 247, 237, 0.9)',
          cloud1: 'rgba(255, 237, 213, 0.78)',
          cloud1Rim: 'rgba(255, 255, 255, 0.94)',
          particles: ['#EA580C', '#DC2626', '#F59E0B', '#FBBF24'],
          driftTop: '#FDE68A',
          driftMid: '#EA580C',
          driftBase: '#991B1B',
        };
  }
  // Winter
  return isNight
    ? {
        sky: ['#060816', '#0E1433', '#182150', '#173A5B', '#124959'],
        ridge1: '#172342',
        ridge1Cap: 'rgba(224,242,254,0.52)',
        ridge2: '#101830',
        ridge2Cap: 'rgba(186,230,253,0.38)',
        ridge3: '#0B0F20',
        ground: '#080B18',
        cloud0: 'rgba(56, 62, 118, 0.46)',
        cloud0Rim: 'rgba(148, 163, 232, 0.25)',
        cloud1: 'rgba(42, 54, 98, 0.62)',
        cloud1Rim: 'rgba(110, 231, 214, 0.18)',
        particles: ['#FFFFFF', '#E0F2FE', '#F0F9FF', '#BAE6FD'],
        driftTop: '#FFFFFF',
        driftMid: '#E0F2FE',
        driftBase: '#93C5FD',
        aurora: true,
        village: true,
      }
    : {
        sky: ['#64748B', '#94A3B8', '#CBD5E1', '#E2E8F0', '#F1F5F9'],
        ridge1: '#94A3B8',
        ridge1Cap: 'rgba(255,255,255,0.9)',
        ridge2: '#64748B',
        ridge2Cap: 'rgba(248,250,252,0.8)',
        ridge3: '#475569',
        ground: '#334155',
        cloud0: 'rgba(255, 255, 255, 0.74)',
        cloud0Rim: 'rgba(255, 255, 255, 0.96)',
        cloud1: 'rgba(241, 245, 249, 0.84)',
        cloud1Rim: 'rgba(255, 255, 255, 0.98)',
        particles: ['#FFFFFF', '#F0F9FF', '#E2E8F0', '#BAE6FD'],
        driftTop: '#FFFFFF',
        driftMid: '#E2E8F0',
        driftBase: '#94A3B8',
      };
}

const IDLE_THRESHOLD_MS = 10000;

/**
 * 4-season day/night 512px pixel-art sky wallpaper with **fine 1px snowflakes**
 * that physically fall and settle into a sculpted heightmap snowdrift RIGHT ON
 * THE DESKTOP FLOOR above the taskbar — swipe your mouse or finger to brush it away!
 */
export function PixelSkyCanvas({ season, isNight, previewNonce = 0 }: PixelSkyCanvasProps) {
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const floorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const forcePileRef = useRef<boolean>(false);
  const prevPreviewRef = useRef<number>(previewNonce);

  useEffect(() => {
    if (previewNonce !== prevPreviewRef.current) {
      prevPreviewRef.current = previewNonce;
      forcePileRef.current = true;
      lastActivityRef.current = Date.now() - IDLE_THRESHOLD_MS - 1000;
    }
  }, [previewNonce]);

  useEffect(() => {
    const skyCanvas = skyCanvasRef.current;
    const floorCanvas = floorCanvasRef.current;
    if (!skyCanvas || !floorCanvas) return;
    const ctx = skyCanvas.getContext('2d');
    const fctx = floorCanvas.getContext('2d');
    if (!ctx || !fctx) return;

    const palette = getPalette(season, isNight);
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let vw = 640;
    let vh = 360;
    let taskbarPx = 28; // virtual px reserved for taskbar height (~52-56 real px)
    let floorY = vh - taskbarPx;
    let snowH = new Float32Array(vw);

    const resize = () => {
      const pxScale = window.innerWidth < 640 ? 1.5 : 2;
      vw = Math.max(240, Math.min(960, Math.ceil(window.innerWidth / pxScale)));
      vh = Math.max(320, Math.min(600, Math.ceil(window.innerHeight / pxScale)));
      taskbarPx = Math.ceil((window.innerWidth < 640 ? 56 : 52) / pxScale);
      floorY = vh - taskbarPx;
      skyCanvas.width = vw;
      skyCanvas.height = vh;
      floorCanvas.width = vw;
      floorCanvas.height = vh;
      ctx.imageSmoothingEnabled = false;
      fctx.imageSmoothingEnabled = false;
      snowH = new Float32Array(vw);
    };
    resize();

    const seedFloorDrift = () => {
      const base = season === 'winter' ? 18 : season === 'autumn' ? 11 : season === 'spring' ? 10 : 7;
      for (let x = 0; x < vw; x++) {
        const wave =
          Math.sin((x / vw) * Math.PI * 3.5) * 6 +
          Math.sin((x / vw) * Math.PI * 9.0 + 1.2) * 3 +
          Math.cos((x / vw) * Math.PI * 19.0) * 1.5;
        snowH[x] = Math.max(4, Math.min(44, base + wave));
      }
    };

    if (forcePileRef.current) {
      seedFloorDrift();
      forcePileRef.current = false;
    }

    const starTints = ['#FFFDF7', '#E0F2FE', '#FDE68A', '#C4B5FD', '#99F6E4'];
    const stars: Star[] = Array.from({ length: 165 }, (_, i) => ({
      x: Math.random() * vw,
      y: Math.random() * vh * 0.66,
      size: i % 20 === 0 ? 2 : 1,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 2.1,
      tint: starTints[i % starTints.length],
    }));

    const clouds: Cloud[] = [
      { x: 0.08 * vw, y: 0.2 * vh, w: 96, h: 16, speed: 0.055, layer: 0 },
      { x: 0.56 * vw, y: 0.15 * vh, w: 112, h: 18, speed: 0.045, layer: 0 },
      { x: 0.84 * vw, y: 0.32 * vh, w: 84, h: 14, speed: 0.05, layer: 0 },
      { x: 0.26 * vw, y: 0.4 * vh, w: 126, h: 20, speed: 0.1, layer: 1 },
      { x: 0.72 * vw, y: 0.45 * vh, w: 102, h: 17, speed: 0.09, layer: 1 },
    ];

    const cabins: CabinWin[] = Array.from({ length: 30 }, (_, i) => ({
      x: (i / 30) * 0.94 + 0.03 + (Math.random() - 0.5) * 0.014,
      y: 0.82 + Math.random() * 0.08,
      w: Math.random() > 0.5 ? 2 : 1,
      h: Math.random() > 0.5 ? 2 : 1,
      phase: Math.random() * Math.PI * 2,
    }));

    // Fine delicate 1px particles!
    const flakeCount = season === 'winter' ? 140 : 75;
    const flakes: Flake[] = Array.from({ length: flakeCount }, (_, i) => ({
      x: Math.random() * vw,
      y: Math.random() * floorY,
      vy: season === 'summer' ? -6 - Math.random() * 9 : 14 + Math.random() * 20,
      drift: season === 'autumn' ? 12 + Math.random() * 16 : 5 + Math.random() * 9,
      phase: Math.random() * Math.PI * 2,
      alpha: season === 'summer' ? 0.35 + Math.random() * 0.45 : 0.45 + Math.random() * 0.5,
      color: palette.particles[i % palette.particles.length],
    }));

    let shootingStar: ShootingStar | null = null;
    let nextShoot = 3.2;
    let puffs: WipePuff[] = [];

    const addSnowAt = (colX: number, amount: number) => {
      const ci = Math.max(0, Math.min(vw - 1, Math.round(colX)));
      const maxH = season === 'winter' ? 48 : 26;
      snowH[ci] = Math.min(maxH, snowH[ci] + amount);
      // Natural tiny pixel avalanche smoothing with neighbors
      if (ci > 0 && snowH[ci] - snowH[ci - 1] > 1.8) {
        snowH[ci - 1] = Math.min(maxH, snowH[ci - 1] + amount * 0.55);
      }
      if (ci < vw - 1 && snowH[ci] - snowH[ci + 1] > 1.8) {
        snowH[ci + 1] = Math.min(maxH, snowH[ci + 1] + amount * 0.55);
      }
    };

    const sweepFloor = (clientX: number, clientY: number) => {
      const gx = (clientX / window.innerWidth) * vw;
      const gy = (clientY / window.innerHeight) * vh;
      const brushR = window.innerWidth < 640 ? 22 : 30;
      let cleared = false;

      for (let x = Math.max(0, Math.floor(gx - brushR)); x <= Math.min(vw - 1, Math.ceil(gx + brushR)); x++) {
        const h = snowH[x];
        if (h <= 0.1) continue;
        const snowTopY = floorY - h;
        const dx = x - gx;
        const span = Math.sqrt(Math.max(0, brushR * brushR - dx * dx));
        const cursorBottom = gy + span;
        if (cursorBottom >= snowTopY) {
          // Carve down smoothly to the cursor sweep edge
          const nextH = Math.max(0, Math.min(h, floorY - cursorBottom));
          if (nextH < h) {
            snowH[x] = nextH;
            cleared = true;
          }
        }
      }

      if (cleared && puffs.length < 48) {
        for (let i = 0; i < 3; i++) {
          puffs.push({
            x: gx + (Math.random() - 0.5) * 14,
            y: Math.min(floorY - 2, gy + (Math.random() - 0.5) * 6),
            vx: (Math.random() - 0.5) * 44,
            vy: -18 - Math.random() * 28,
            life: 0.42,
            color: palette.driftTop,
          });
        }
      }
      lastActivityRef.current = Date.now();
    };

    const onPointerMove = (e: PointerEvent) => sweepFloor(e.clientX, e.clientY);
    const onPointerDown = (e: PointerEvent) => sweepFloor(e.clientX, e.clientY);
    const onKey = () => {
      lastActivityRef.current = Date.now();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKey, { passive: true });

    const drawRidge = (
      yBase: number,
      amp: number,
      freq: number,
      phase: number,
      color: string,
      capColor?: string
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
        if (capColor && topY < yBase - amp * 0.45) {
          ctx.fillStyle = capColor;
          ctx.fillRect(x, topY, 1, 2);
          ctx.fillStyle = color;
        }
      }
    };

    const drawCloud = (c: Cloud) => {
      const x = Math.round(c.x);
      const y = Math.round(c.y);
      ctx.fillStyle = c.layer === 0 ? palette.cloud0 : palette.cloud1;
      ctx.fillRect(x, y + 6, c.w, c.h - 6);
      ctx.fillRect(x + 12, y + 2, c.w - 26, c.h - 3);
      ctx.fillRect(x + 26, y - 3, c.w - 54, 8);
      ctx.fillStyle = c.layer === 0 ? palette.cloud0Rim : palette.cloud1Rim;
      ctx.fillRect(x + 14, y + 2, c.w - 30, 1);
      ctx.fillRect(x + 28, y - 3, c.w - 58, 1);
    };

    const renderFloorDrift = () => {
      fctx.clearRect(0, 0, vw, vh);
      for (let x = 0; x < vw; x++) {
        const h = Math.round(snowH[x]);
        if (h <= 0) continue;
        const top = floorY - h;
        // Ground shadow/base layer
        fctx.fillStyle = palette.driftBase;
        fctx.fillRect(x, floorY - Math.min(h, Math.max(2, Math.floor(h * 0.35))), 1, Math.min(h, Math.max(2, Math.floor(h * 0.35))));
        // Soft mid body
        if (h > 2) {
          fctx.fillStyle = palette.driftMid;
          fctx.fillRect(x, top + 2, 1, Math.max(1, h - 2 - Math.floor(h * 0.3)));
        }
        // Crisp 1px bright pixel crust on top
        fctx.fillStyle = palette.driftTop;
        fctx.fillRect(x, top, 1, Math.min(2, h));
        // Subtle 1px sparkle grain dither
        if ((x * 7 + h) % 11 === 0 && h > 4) {
          fctx.fillStyle = palette.driftTop;
          fctx.fillRect(x, top + 4, 1, 1);
        }
      }
    };

    let raf = 0;
    let t = 0;
    let last = performance.now();

    const renderFrame = (dt: number) => {
      t += dt;

      // 1. Seasonal Day/Night sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, vh * 0.88);
      sky.addColorStop(0, palette.sky[0]);
      sky.addColorStop(0.28, palette.sky[1]);
      sky.addColorStop(0.56, palette.sky[2]);
      sky.addColorStop(0.78, palette.sky[3]);
      sky.addColorStop(1, palette.sky[4]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, vw, vh);

      // 2. Aurora (winter night)
      if (palette.aurora && isNight) {
        for (let x = 0; x < vw; x += 2) {
          const wave = Math.sin(x * 0.018 + t * 0.42) * 18 + Math.cos(x * 0.011 - t * 0.25) * 12;
          const baseY = Math.round(vh * 0.2 + wave);
          const h1 = 22 + Math.round(Math.sin(x * 0.04 + t * 0.65) * 8);
          const alpha1 = 0.06 + (Math.sin(x * 0.025 + t * 0.48) + 1) * 0.032;
          ctx.fillStyle = `rgba(45, 212, 191, ${alpha1.toFixed(3)})`;
          ctx.fillRect(x, baseY, 2, h1);
          ctx.fillStyle = `rgba(139, 92, 246, ${(alpha1 * 0.62).toFixed(3)})`;
          ctx.fillRect(x, baseY - 12, 2, 14);
        }
      }

      // 3. Stars (night) or sun (day)
      if (isNight) {
        for (const s of stars) {
          const tw = 0.35 + (Math.sin(t * s.speed + s.phase) + 1) * 0.325;
          ctx.globalAlpha = tw;
          ctx.fillStyle = s.tint;
          ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
        }
        ctx.globalAlpha = 1;

        const mx = Math.round(vw * 0.78);
        const my = Math.round(vh * 0.19);
        const haloPulse = 1 + Math.sin(t * 0.85) * 0.065;
        ctx.fillStyle = season === 'autumn' ? 'rgba(251, 146, 60, 0.11)' : 'rgba(253, 230, 138, 0.08)';
        ctx.beginPath();
        ctx.arc(mx, my, 36 * haloPulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = season === 'autumn' ? '#FED7AA' : '#FEF3C7';
        ctx.fillRect(mx - 8, my - 11, 16, 22);
        ctx.fillRect(mx - 11, my - 8, 22, 16);
        ctx.fillStyle = palette.sky[1];
        ctx.fillRect(mx - 3, my - 10, 14, 17);
        ctx.fillRect(mx - 1, my - 12, 11, 19);
        ctx.fillStyle = '#FFFDF7';
        ctx.fillRect(mx - 8, my - 8, 4, 7);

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
            nextShoot = 4.2 + Math.random() * 6;
          }
          if (shootingStar) {
            shootingStar.life += dt;
            shootingStar.x += shootingStar.vx * dt;
            shootingStar.y += shootingStar.vy * dt;
            const p = 1 - shootingStar.life / shootingStar.maxLife;
            if (p <= 0) shootingStar = null;
            else {
              for (let i = 0; i < 16; i++) {
                ctx.globalAlpha = p * (1 - i / 16);
                ctx.fillStyle = i < 3 ? '#FFFFFF' : '#7DD3FC';
                ctx.fillRect(
                  Math.round(shootingStar.x - i * shootingStar.vx * 0.013),
                  Math.round(shootingStar.y - i * shootingStar.vy * 0.013),
                  1,
                  1
                );
              }
              ctx.globalAlpha = 1;
            }
          }
        }
      } else {
        const sx = Math.round(vw * (season === 'autumn' ? 0.72 : 0.78));
        const sy = Math.round(vh * (season === 'autumn' ? 0.34 : 0.2));
        const pulse = 1 + Math.sin(t * 0.9) * 0.07;
        ctx.fillStyle = season === 'winter' ? 'rgba(255,255,255,0.22)' : 'rgba(254,240,138,0.26)';
        ctx.beginPath();
        ctx.arc(sx, sy, 38 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = season === 'autumn' ? '#FDE68A' : '#FFFBEB';
        ctx.fillRect(sx - 10, sy - 10, 20, 20);
        ctx.fillRect(sx - 13, sy - 7, 26, 14);
        ctx.fillRect(sx - 7, sy - 13, 14, 26);
      }

      // 4. Layered clouds & ridges
      for (const c of clouds) {
        if (c.layer === 0) {
          if (!reduced) c.x += c.speed;
          if (c.x > vw + 16) c.x = -c.w - 10;
          drawCloud(c);
        }
      }
      drawRidge(vh * 0.78, vh * 0.2, 2.2, 0.8, palette.ridge1, palette.ridge1Cap);
      for (const c of clouds) {
        if (c.layer === 1) {
          if (!reduced) c.x += c.speed;
          if (c.x > vw + 16) c.x = -c.w - 10;
          drawCloud(c);
        }
      }
      drawRidge(vh * 0.85, vh * 0.14, 3.1, 2.1, palette.ridge2, palette.ridge2Cap);
      drawRidge(vh * 0.94, vh * 0.07, 4.2, 0.3, palette.ridge3);
      ctx.fillStyle = palette.ground;
      ctx.fillRect(0, Math.round(vh * 0.92), vw, Math.round(vh * 0.12));

      if (palette.village && isNight) {
        for (const win of cabins) {
          const glow = 0.38 + (Math.sin(t * 1.15 + win.phase) + 1) * 0.31;
          ctx.fillStyle = `rgba(253, 210, 118, ${glow.toFixed(3)})`;
          ctx.fillRect(Math.round(win.x * vw), Math.round(win.y * vh), win.w, win.h);
        }
      }

      // 5. Fine 1px falling seasonal flakes — physically land & build the floor drift when idle!
      const isIdle = Date.now() - lastActivityRef.current > IDLE_THRESHOLD_MS;
      for (const fl of flakes) {
        if (!reduced) {
          fl.y += fl.vy * dt;
          fl.x += Math.sin(t * 0.9 + fl.phase) * fl.drift * dt;
          if (season === 'summer') {
            if (fl.y < vh * 0.25) {
              fl.y = floorY - 2;
              fl.x = Math.random() * vw;
            }
          } else {
            const ci = Math.max(0, Math.min(vw - 1, Math.round(fl.x)));
            const groundLine = floorY - snowH[ci];
            if (fl.y >= groundLine) {
              if (isIdle) {
                addSnowAt(fl.x, season === 'winter' ? 1.15 : 0.7);
              }
              fl.y = -2;
              fl.x = Math.random() * vw;
            }
          }
          if (fl.x < 0) fl.x = vw - 1;
          if (fl.x >= vw) fl.x = 0;
        }
        ctx.globalAlpha = fl.alpha;
        ctx.fillStyle = fl.color;
        // Strict crisp 1px fine pixel snowflake!
        ctx.fillRect(Math.round(fl.x), Math.round(fl.y), 1, 1);
      }
      ctx.globalAlpha = 1;

      // Extra gentle fine snowfall accumulation while idle
      if (!reduced && isIdle && season !== 'summer') {
        const dropRate = season === 'winter' ? 14 : 6;
        for (let i = 0; i < dropRate; i++) {
          addSnowAt(Math.random() * vw, season === 'winter' ? 0.28 : 0.16);
        }
      }

      // 6. Render fine-pixel floor snowdrift right on top of the taskbar edge
      renderFloorDrift();

      // 7. Tiny 1px wipe puffs on brush
      if (puffs.length > 0) {
        puffs = puffs.filter((p) => {
          p.life -= dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 45 * dt; // soft gravity
          if (p.life <= 0) return false;
          ctx.globalAlpha = Math.max(0, p.life * 2.2);
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
          return true;
        });
        ctx.globalAlpha = 1;
      }
    };

    renderFrame(0.016);
    if (!reduced) {
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        renderFrame(dt);
        raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
    }

    const onResize = () => {
      resize();
      renderFrame(0);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [season, isNight, previewNonce]);

  return (
    <>
      <canvas
        ref={skyCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        style={{ imageRendering: 'pixelated' }}
      />
      <canvas
        ref={floorCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9] h-full w-full"
        style={{ imageRendering: 'pixelated' }}
      />
    </>
  );
}
