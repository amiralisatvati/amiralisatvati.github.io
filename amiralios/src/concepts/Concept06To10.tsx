import { ArrowUpRight, Pause, Play, SkipForward } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../three/audio';
import { MINI_PROJECTS } from './data';

/* -------------------------------------------------------------------------- */
/* 06 · DARKROOM 35MM — Negative film strip revealed under enlarger light     */
/* -------------------------------------------------------------------------- */
export function Concept06Darkroom() {
  const [light, setLight] = useState({ x: 50, y: 50 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setLight({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    });
  };

  return (
    <div
      onPointerMove={onMove}
      className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#0D0E11] px-6 text-[#F3F0E8] select-none md:px-14"
    >
      {/* Dim safe-light film strip */}
      <div className="relative border-y border-[#F3F0E8]/15 py-6">
        {/* Sprocket holes top */}
        <div className="mb-4 flex justify-between gap-3 overflow-hidden opacity-30">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="h-3 w-5 shrink-0 rounded-[2px] bg-[#F3F0E8]" />
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {MINI_PROJECTS.map((p) => (
            <div key={p.id} className="group relative">
              <div className="aspect-[3/4] overflow-hidden border border-[#F3F0E8]/20 bg-[#181B22]">
                <img
                  src={p.image}
                  alt={p.title}
                  className="h-full w-full object-cover opacity-35 brightness-75 contrast-125 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                />
              </div>
              <p className="mt-2 flex justify-between font-mono text-[10px] text-[#E8795A]">
                <span>{p.index}A</span>
                <span className="text-[#F3F0E8]/70">{p.title}</span>
              </p>
            </div>
          ))}
        </div>

        {/* Sprocket holes bottom */}
        <div className="mt-4 flex justify-between gap-3 overflow-hidden opacity-30">
          {Array.from({ length: 24 }).map((_, i) => (
            <span key={i} className="h-3 w-5 shrink-0 rounded-[2px] bg-[#F3F0E8]" />
          ))}
        </div>
      </div>

      {/* Moving red/amber darkroom enlarger glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle 220px at ${light.x}% ${light.y}%, rgba(232,121,90,0.22), rgba(245,158,11,0.06) 45%, rgba(13,14,17,0.45) 85%)`,
          mixBlendMode: 'screen',
        }}
      />

      <p className="mt-8 text-center font-mono text-[11px] tracking-[0.14em] text-[#E8795A]/80">
        35MM KODAK TRI-X · MOVE LIGHT TO DEVELOP
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 07 · TAPE DECK — Collectible cassettes & mechanical spinning player        */
/* -------------------------------------------------------------------------- */
export function Concept07TapeDeck() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const active = MINI_PROJECTS[activeIdx];

  const loadTape = (idx: number) => {
    setActiveIdx(idx);
    setPlaying(true);
    soundEngine.enabled = true;
    soundEngine.playSelect(idx + 1);
  };

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-8 overflow-auto bg-[#18181B] px-6 py-20 text-[#F3F0E8]">
      {/* Working cassette player deck */}
      <div className="w-full max-w-xl rounded-md border border-[#F3F0E8]/20 bg-[#111318] p-6 shadow-2xl">
        <div className="flex items-center justify-between font-mono text-[11px] text-[#F3F0E8]/55">
          <span>DECK 01 · AMIRALI AUDIO</span>
          <span style={{ color: active.accent }}>{playing ? 'PLAYING' : 'PAUSED'}</span>
        </div>

        {/* Loaded tape body */}
        <div
          className="mt-4 rounded-sm border-2 border-[#111318] p-4 text-[#111318] transition-colors duration-300"
          style={{ backgroundColor: active.accent }}
        >
          <div className="flex items-center justify-between rounded-sm bg-[#F3F0E8] px-3 py-2">
            <span className="font-display text-lg font-bold">{active.title}</span>
            <span className="font-mono text-xs">SIDE A · {active.index}</span>
          </div>

          <div className="mt-4 flex items-center justify-center gap-12 rounded-sm bg-[#111318]/90 py-5">
            {[0, 1].map((reel) => (
              <div
                key={reel}
                className={`flex h-14 w-14 items-center justify-center rounded-full border-4 border-[#F3F0E8]/70 ${
                  playing ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '2.8s' }}
              >
                <div className="h-2.5 w-8 rounded-full bg-[#F3F0E8]/70" />
              </div>
            ))}
          </div>
        </div>

        {/* Controls + equalizer */}
        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause' : 'Play'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm bg-[#F3F0E8] text-[#111318] hover:bg-[#F59E0B]"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => loadTape((activeIdx + 1) % MINI_PROJECTS.length)}
              aria-label="Next tape"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#F3F0E8]/25 text-[#F3F0E8] hover:bg-[#F3F0E8]/10"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="flex h-7 items-end gap-1">
            {[0.4, 0.9, 0.6, 1, 0.5, 0.8, 0.35, 0.75].map((h, i) => (
              <span
                key={i}
                className="w-1.5 rounded-t-sm transition-all duration-300"
                style={{
                  height: playing ? `${h * 100}%` : '20%',
                  backgroundColor: active.accent,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Cassette rack */}
      <div className="grid w-full max-w-xl grid-cols-3 gap-2.5 sm:grid-cols-6">
        {MINI_PROJECTS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => loadTape(i)}
            className={`cursor-pointer rounded-sm border px-2 py-3 text-center font-mono text-[10px] transition-transform hover:-translate-y-1 ${
              i === activeIdx
                ? 'border-transparent text-[#111318]'
                : 'border-[#F3F0E8]/20 bg-[#111318] text-[#F3F0E8]/75'
            }`}
            style={i === activeIdx ? { backgroundColor: p.accent } : undefined}
          >
            <span className="block font-bold">{p.index}</span>
            <span className="mt-0.5 block truncate">{p.title.split(' ')[0]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 08 · TOPOGRAPHIC INDEX — Live contour canvas + Swiss hairline hover list   */
/* -------------------------------------------------------------------------- */
export function Concept08Topographic() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(0);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(15, 118, 110, 0.22)';
      ctx.lineWidth = 1;

      const lines = 16;
      const px = pointerRef.current.x * w;
      const py = pointerRef.current.y * h;

      for (let i = 0; i < lines; i++) {
        ctx.beginPath();
        const baseY = (i / (lines - 1)) * h;
        for (let x = 0; x <= w; x += 24) {
          const dist = Math.hypot(x - px, baseY - py);
          const ripple = Math.exp(-dist / 190) * Math.sin(dist * 0.045 - t * 2) * 28;
          const wave = Math.sin(x * 0.008 + t + i * 0.6) * 14;
          const y = baseY + wave + ripple;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      t += 0.015;
      raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const hovered = hoverIdx !== null ? MINI_PROJECTS[hoverIdx] : null;

  return (
    <div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - r.left) / r.width,
          y: (e.clientY - r.top) / r.height,
        };
      }}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F2F1ED] px-6 text-[#111318] md:px-14"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      <div className="relative z-10 grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {MINI_PROJECTS.map((p, i) => (
            <div
              key={p.id}
              onMouseEnter={() => setHoverIdx(i)}
              className="group flex cursor-pointer items-baseline justify-between border-b border-[#111318]/20 py-4 transition-colors hover:border-[#0F766E] md:py-5"
            >
              <div className="flex items-baseline gap-5">
                <span className="font-mono text-xs tabular-nums text-[#0F766E]">
                  {p.index}
                </span>
                <span className="font-display text-2xl font-semibold tracking-[-0.025em] transition-transform duration-200 group-hover:translate-x-2 md:text-4xl">
                  {p.title}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#111318]/55">
                {p.tag}
              </span>
            </div>
          ))}
        </div>

        <div className="hidden lg:col-span-5 lg:block">
          {hovered && (
            <div className="overflow-hidden border border-[#111318]/18 bg-white p-3">
              <div className="aspect-[4/3] overflow-hidden bg-[#111318]">
                <img
                  src={hovered.image}
                  alt={hovered.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-xs">
                <span>{hovered.stack}</span>
                {hovered.github && <ArrowUpRight className="h-4 w-4 text-[#0F766E]" />}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 09 · PINBOARD STUDIO — Draggable Polaroids linked by live SVG red threads  */
/* -------------------------------------------------------------------------- */
interface PinCard {
  id: string;
  x: number;
  y: number;
  rot: number;
  title: string;
  index: string;
  image?: string;
}

const PIN_LINKS: Array<[string, string]> = [
  ['rview', 'research'],
  ['filimo', 'hr'],
  ['ml', 'research'],
  ['rview', 'ml'],
  ['hr', 'noqte'],
];

export function Concept09Pinboard() {
  const [pins, setPins] = useState<PinCard[]>([
    { id: 'rview', x: 14, y: 18, rot: -5, title: 'RView', index: '01', image: MINI_PROJECTS[0].image },
    { id: 'filimo', x: 44, y: 14, rot: 4, title: 'Filimo', index: '02', image: MINI_PROJECTS[1].image },
    { id: 'noqte', x: 74, y: 20, rot: -3, title: 'Noqte Maks', index: '06', image: MINI_PROJECTS[5].image },
    { id: 'research', x: 22, y: 54, rot: 3, title: 'Biofilm', index: '04', image: MINI_PROJECTS[3].image },
    { id: 'hr', x: 56, y: 52, rot: -4, title: 'HR Analytics', index: '03', image: MINI_PROJECTS[2].image },
    { id: 'ml', x: 78, y: 58, rot: 5, title: 'ML Practice', index: '05', image: MINI_PROJECTS[4].image },
  ]);
  const [drag, setDrag] = useState<{ id: string; ox: number; oy: number } | null>(null);

  const onDown = (e: React.PointerEvent, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.parentElement!.getBoundingClientRect();
    const p = pins.find((x) => x.id === id)!;
    setDrag({
      id,
      ox: ((e.clientX - r.left) / r.width) * 100 - p.x,
      oy: ((e.clientY - r.top) / r.height) * 100 - p.y,
    });
  };

  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 100;
    const py = ((e.clientY - r.top) / r.height) * 100;
    setPins((prev) =>
      prev.map((p) =>
        p.id === drag.id
          ? {
              ...p,
              x: Math.max(8, Math.min(90, px - drag.ox)),
              y: Math.max(12, Math.min(82, py - drag.oy)),
            }
          : p
      )
    );
  };

  return (
    <div
      onPointerMove={onMove}
      onPointerUp={() => setDrag(null)}
      className="relative h-full w-full overflow-hidden bg-[#E7E1D4] text-[#111318] select-none"
      style={{
        backgroundImage: 'radial-gradient(rgba(17,19,24,0.08) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    >
      {/* Dynamic SVG red threads connecting Polaroid pin heads */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
        {PIN_LINKS.map(([a, b]) => {
          const pa = pins.find((p) => p.id === a);
          const pb = pins.find((p) => p.id === b);
          if (!pa || !pb) return null;
          return (
            <line
              key={`${a}-${b}`}
              x1={pa.x}
              y1={pa.y}
              x2={pb.x}
              y2={pb.y}
              stroke="#C83E2B"
              strokeWidth="0.32"
              strokeOpacity="0.85"
            />
          );
        })}
      </svg>

      {pins.map((p) => (
        <div
          key={p.id}
          onPointerDown={(e) => onDown(e, p.id)}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            transform: `translate(-50%, 0) rotate(${drag?.id === p.id ? 0 : p.rot}deg)`,
            zIndex: drag?.id === p.id ? 30 : 10,
          }}
          className="absolute w-32 cursor-grab bg-[#FAF8F3] p-2 pb-4 shadow-lg active:cursor-grabbing sm:w-40"
        >
          {/* Red thumbtack pin centered at exact thread anchor */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#7A1E12] bg-[#C83E2B] shadow"
          />
          <div className="aspect-square overflow-hidden bg-[#111318]">
            <img src={p.image} alt={p.title} draggable={false} className="h-full w-full object-cover" />
          </div>
          <p className="mt-2 flex items-center justify-between font-mono text-[10px]">
            <span className="font-bold">{p.title}</span>
            <span className="text-[#C83E2B]">#{p.index}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 10 · KINETIC SPLIT — Opposite typography + 3D holographic foil cards       */
/* -------------------------------------------------------------------------- */
function HoloCard({ project }: { project: (typeof MINI_PROJECTS)[0] }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    setTilt({
      rx: (0.5 - ny) * 20,
      ry: (nx - 0.5) * 22,
      gx: nx * 100,
      gy: ny * 100,
    });
  };

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      className="relative overflow-hidden rounded-lg border border-[#111318]/18 bg-[#111318] p-2.5 text-[#F3F0E8] shadow-xl transition-transform duration-150 ease-out"
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
        <img src={project.image} alt={project.title} className="h-full w-full object-cover" />
        {/* Iridescent metallic holographic glare */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 mix-blend-color-dodge"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.85), rgba(15,118,110,0.5) 28%, rgba(245,158,11,0.4) 55%, rgba(232,121,90,0.3) 78%, transparent)`,
          }}
        />
      </div>
      <div className="mt-2.5 flex items-baseline justify-between px-1">
        <span className="font-display text-base font-semibold">{project.title}</span>
        <span className="font-mono text-[10px]" style={{ color: project.accent }}>
          {project.index} · {project.tag}
        </span>
      </div>
    </div>
  );
}

export function Concept10KineticSplit() {
  return (
    <div className="grid h-full w-full grid-cols-1 overflow-hidden lg:grid-cols-2">
      {/* Left dark kinetic bilingual poster */}
      <div className="flex flex-col justify-between bg-[#111318] p-8 text-[#F3F0E8] md:p-14">
        <p className="font-mono text-[11px] tracking-[0.08em] text-[#F59E0B]">
          EDITION · 2026
        </p>

        <div className="space-y-2">
          <p className="font-display text-[clamp(2.6rem,5.5vw,5rem)] font-bold leading-[0.94] tracking-[-0.04em]">
            AMIRALI
            <br />
            <span className="text-[#0F766E]">DATA</span> × ART
          </p>
          <p
            dir="rtl"
            className="font-[Vazirmatn] text-[clamp(1.8rem,3.6vw,3rem)] font-bold text-[#F3F0E8]/85"
          >
            امیرعلی
          </p>
        </div>

        <p className="font-mono text-xs text-[#F3F0E8]/55">
          R · PYTHON · POWER BI · SPSS
        </p>
      </div>

      {/* Right warm ivory collectible holographic card gallery */}
      <div className="grid grid-cols-2 content-center gap-4 overflow-y-auto bg-[#F3F0E8] p-6 md:gap-6 md:p-10">
        {MINI_PROJECTS.slice(0, 4).map((p) => (
          <HoloCard key={p.id} project={p} />
        ))}
      </div>
    </div>
  );
}
