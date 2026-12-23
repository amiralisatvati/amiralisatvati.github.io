import { ArrowUpRight, RotateCcw, Shuffle, Terminal, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { MINI_PROJECTS } from './data';

/* -------------------------------------------------------------------------- */
/* 01 · CANVAS ZERO — Infinite Figma-like board with draggable cards/stickers */
/* -------------------------------------------------------------------------- */
interface BoardItem {
  id: string;
  x: number;
  y: number;
  rot: number;
  kind: 'card' | 'sticker';
  label: string;
  sub?: string;
  color: string;
  image?: string;
}

const INITIAL_BOARD: BoardItem[] = [
  { id: 'c1', x: 10, y: 18, rot: -4, kind: 'card', label: 'RView', sub: '01 · R Package', color: '#0F766E', image: MINI_PROJECTS[0].image },
  { id: 'c2', x: 35, y: 14, rot: 3, kind: 'card', label: 'Filimo', sub: '02 · Power BI', color: '#F59E0B', image: MINI_PROJECTS[1].image },
  { id: 'c3', x: 63, y: 20, rot: -2, kind: 'card', label: 'Noqte Maks', sub: '06 · Creative Web', color: '#E8795A', image: MINI_PROJECTS[5].image },
  { id: 'c4', x: 22, y: 54, rot: 2.5, kind: 'card', label: 'Biofilm', sub: '04 · Research', color: '#0F766E', image: MINI_PROJECTS[3].image },
  { id: 'c5', x: 54, y: 56, rot: -3.5, kind: 'card', label: 'HR Analytics', sub: '03 · Data Analysis', color: '#E8795A', image: MINI_PROJECTS[2].image },
  { id: 's1', x: 4, y: 74, rot: -12, kind: 'sticker', label: 'R', color: '#0F766E' },
  { id: 's2', x: 51, y: 12, rot: 14, kind: 'sticker', label: 'μ', color: '#F59E0B' },
  { id: 's3', x: 83, y: 52, rot: -9, kind: 'sticker', label: 'Py', color: '#111318' },
  { id: 's4', x: 78, y: 14, rot: 8, kind: 'sticker', label: 'نقطه', color: '#E8795A' },
  { id: 's5', x: 42, y: 76, rot: 6, kind: 'sticker', label: 'BI', color: '#F59E0B' },
];

export function Concept01CanvasZero() {
  const [items, setItems] = useState<BoardItem[]>(INITIAL_BOARD);
  const [drag, setDrag] = useState<{ id: string; ox: number; oy: number } | null>(null);
  const [topId, setTopId] = useState<string>('c1');

  const handleDown = (e: React.PointerEvent, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const parent = e.currentTarget.parentElement!.getBoundingClientRect();
    const item = items.find((i) => i.id === id)!;
    const px = ((e.clientX - parent.left) / parent.width) * 100;
    const py = ((e.clientY - parent.top) / parent.height) * 100;
    setDrag({ id, ox: px - item.x, oy: py - item.y });
    setTopId(id);
  };

  const handleMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const parent = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - parent.left) / parent.width) * 100;
    const py = ((e.clientY - parent.top) / parent.height) * 100;
    setItems((prev) =>
      prev.map((it) =>
        it.id === drag.id
          ? {
              ...it,
              x: Math.max(2, Math.min(86, px - drag.ox)),
              y: Math.max(8, Math.min(82, py - drag.oy)),
            }
          : it
      )
    );
  };

  const scatter = () => {
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        x: 6 + Math.random() * 72,
        y: 12 + Math.random() * 64,
        rot: Math.random() * 24 - 12,
      }))
    );
  };

  return (
    <div
      onPointerMove={handleMove}
      onPointerUp={() => setDrag(null)}
      className="relative h-full w-full overflow-hidden bg-[#F4F1EA] text-[#111318] select-none"
      style={{
        backgroundImage: 'radial-gradient(rgba(17,19,24,0.16) 1.2px, transparent 1.2px)',
        backgroundSize: '28px 28px',
      }}
    >
      {/* Subtle big canvas label */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <p className="font-display text-[clamp(3.2rem,10vw,9rem)] font-bold tracking-[-0.04em] text-[#111318]/[0.06]">
          AMIRALI
        </p>
      </div>

      {items.map((item) => {
        const active = item.id === topId;
        const dragging = drag?.id === item.id;
        return (
          <div
            key={item.id}
            onPointerDown={(e) => handleDown(e, item.id)}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              zIndex: active ? 25 : 10,
              transform: `rotate(${dragging ? 0 : item.rot}deg) scale(${dragging ? 1.06 : 1})`,
              transition: dragging ? 'none' : 'transform 220ms cubic-bezier(0.16,1,0.3,1)',
            }}
            className="absolute cursor-grab active:cursor-grabbing"
          >
            {item.kind === 'card' ? (
              <div className="w-40 overflow-hidden rounded-md border-2 border-[#111318] bg-white shadow-[5px_5px_0_#111318] sm:w-52">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#111318]">
                  <img
                    src={item.image}
                    alt={item.label}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between px-3 py-2">
                  <div>
                    <p className="font-display text-sm font-bold leading-tight">{item.label}</p>
                    <p className="font-mono text-[10px] text-[#111318]/55">{item.sub}</p>
                  </div>
                  <span
                    className="h-3 w-3 rounded-full border border-[#111318]"
                    style={{ backgroundColor: item.color }}
                  />
                </div>
              </div>
            ) : (
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#111318] font-display text-lg font-bold text-[#F3F0E8] shadow-[4px_4px_0_#111318] sm:h-20 sm:w-20 sm:text-xl"
                style={{ backgroundColor: item.color }}
              >
                {item.label}
              </div>
            )}
          </div>
        );
      })}

      {/* Board utility controls */}
      <div className="absolute bottom-20 end-6 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={scatter}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border-2 border-[#111318] bg-white px-3 py-2 font-mono text-xs font-medium shadow-[3px_3px_0_#111318] transition-transform active:translate-y-0.5"
        >
          <Shuffle className="h-3.5 w-3.5" /> SCATTER
        </button>
        <button
          type="button"
          onClick={() => setItems(INITIAL_BOARD)}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border-2 border-[#111318] bg-[#F59E0B] px-3 py-2 font-mono text-xs font-medium shadow-[3px_3px_0_#111318] transition-transform active:translate-y-0.5"
        >
          <RotateCcw className="h-3.5 w-3.5" /> RESET
        </button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 02 · NOQTE WORLD — Single black dot morphing through 4 Swiss/Persian states */
/* -------------------------------------------------------------------------- */
export function Concept02NoqteWorld() {
  const [stage, setStage] = useState(0);
  const stages = ['PAUSE', 'GEOMETRY', 'SIGNAL', 'ARCHIVE'];

  return (
    <div
      onClick={() => setStage((s) => (s + 1) % 4)}
      className="relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#F7F5F0] text-[#111318] select-none"
    >
      {/* Expanding radial Persian girih rings in stage 1 */}
      <svg
        viewBox="0 0 600 600"
        className="pointer-events-none absolute h-[min(85vw,600px)] w-[min(85vw,600px)] transition-all duration-700 ease-out"
        style={{
          opacity: stage === 1 ? 1 : 0,
          transform: stage === 1 ? 'scale(1) rotate(0deg)' : 'scale(0.3) rotate(-45deg)',
        }}
        fill="none"
      >
        {[80, 140, 200, 260].map((r, i) => (
          <circle
            key={r}
            cx="300"
            cy="300"
            r={r}
            stroke={i === 1 ? '#0F766E' : '#111318'}
            strokeOpacity={i === 1 ? 0.7 : 0.16}
            strokeWidth="1"
            strokeDasharray={i === 2 ? '6 8' : undefined}
          />
        ))}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={300 + Math.cos(a) * 40}
              y1={300 + Math.sin(a) * 40}
              x2={300 + Math.cos(a) * 260}
              y2={300 + Math.sin(a) * 260}
              stroke="#111318"
              strokeOpacity="0.14"
            />
          );
        })}
        <polygon
          points="300,100 473,200 473,400 300,500 127,400 127,200"
          stroke="#E8795A"
          strokeWidth="1.2"
        />
        <polygon
          points="300,100 473,400 127,400"
          stroke="#0F766E"
          strokeWidth="1"
          strokeOpacity="0.5"
        />
        <polygon
          points="300,500 473,200 127,200"
          stroke="#0F766E"
          strokeWidth="1"
          strokeOpacity="0.5"
        />
      </svg>

      {/* Scatter / Regression Wave in stage 2 */}
      <svg
        viewBox="0 0 800 360"
        className="pointer-events-none absolute w-[min(92vw,820px)] transition-all duration-700"
        style={{
          opacity: stage === 2 ? 1 : 0,
          transform: stage === 2 ? 'scale(1)' : 'scale(0.6)',
        }}
        fill="none"
      >
        <path
          d="M 40 290 C 210 260, 300 90, 480 140 C 620 180, 690 70, 760 60"
          stroke="#0F766E"
          strokeWidth="2.5"
        />
        {Array.from({ length: 24 }).map((_, i) => {
          const x = 60 + i * 29;
          const y = 260 - i * 8 + Math.sin(i * 1.4) * 52;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i % 4 === 0 ? 7 : 4}
              fill={i % 3 === 0 ? '#E8795A' : i % 2 === 0 ? '#0F766E' : '#111318'}
            />
          );
        })}
      </svg>

      {/* Stage 3 Archive Index */}
      {stage === 3 ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="z-10 w-full max-w-2xl px-8"
        >
          <div className="mb-6 flex items-baseline justify-between border-b border-[#111318] pb-3">
            <span className="font-display text-2xl font-semibold">ARCHIVE</span>
            <button
              type="button"
              onClick={() => setStage(0)}
              className="cursor-pointer font-mono text-xs underline underline-offset-4"
            >
              RETURN TO DOT
            </button>
          </div>
          {MINI_PROJECTS.map((p) => (
            <div
              key={p.id}
              className="group flex items-center justify-between border-b border-[#111318]/15 py-4 transition-colors hover:border-[#111318]"
            >
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-xs text-[#111318]/45">{p.index}</span>
                <span className="font-display text-xl font-semibold transition-transform group-hover:translate-x-2">
                  {p.title}
                </span>
              </div>
              <span className="font-mono text-xs text-[#111318]/55">{p.tag}</span>
            </div>
          ))}
        </div>
      ) : (
        /* The Single Living Black Dot */
        <div className="relative z-10 flex flex-col items-center gap-6">
          <div
            className="rounded-full bg-[#111318] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              width: stage === 0 ? 110 : stage === 1 ? 34 : 18,
              height: stage === 0 ? 110 : stage === 1 ? 34 : 18,
            }}
          />
          <div className="text-center">
            <p className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-4xl">
              {stages[stage]}
            </p>
            <p dir="rtl" className="mt-1 font-[Vazirmatn] text-sm text-[#111318]/55">
              نقطه‌ای برای مکث · کلیک کنید
            </p>
          </div>
        </div>
      )}

      {/* Stage dots indicator */}
      <div className="absolute bottom-20 flex items-center gap-3">
        {stages.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStage(i);
            }}
            className={`cursor-pointer rounded-full transition-all ${
              i === stage ? 'h-2.5 w-8 bg-[#111318]' : 'h-2.5 w-2.5 bg-[#111318]/25'
            }`}
            aria-label={label}
          />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03 · METRO ATLAS — Interactive Transit Map with gliding tram marker        */
/* -------------------------------------------------------------------------- */
const METRO_STATIONS = [
  { ...MINI_PROJECTS[0], x: 16, y: 58, line: 'Statistical' },
  { ...MINI_PROJECTS[1], x: 32, y: 34, line: 'BI Line' },
  { ...MINI_PROJECTS[2], x: 48, y: 60, line: 'BI Line' },
  { ...MINI_PROJECTS[3], x: 64, y: 34, line: 'Statistical' },
  { ...MINI_PROJECTS[4], x: 76, y: 64, line: 'Modeling' },
  { ...MINI_PROJECTS[5], x: 86, y: 36, line: 'Creative' },
];

export function Concept03MetroAtlas() {
  const [idx, setIdx] = useState(0);
  const current = METRO_STATIONS[idx];

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#F3F0E8] px-6 text-[#111318]">
      <div className="relative aspect-[16/9] w-full max-w-5xl rounded-sm border border-[#111318]/12 bg-[#FAF8F3] p-4 shadow-sm">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
          {/* Subtle grid */}
          {[20, 40, 60, 80].map((v) => (
            <line key={v} x1={v} y1={0} x2={v} y2={100} stroke="#111318" strokeOpacity="0.05" strokeWidth="0.3" />
          ))}

          {/* Main transit lines */}
          <path
            d="M 8 58 L 16 58 L 32 34 L 64 34 L 86 36 L 95 36"
            stroke="#0F766E"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M 16 58 L 48 60 L 76 64 L 86 36"
            stroke="#F59E0B"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M 32 34 L 48 60 L 64 34"
            stroke="#E8795A"
            strokeWidth="1.2"
            strokeDasharray="2 1.6"
            fill="none"
          />
        </svg>

        {/* Station nodes */}
        {METRO_STATIONS.map((s, i) => {
          const active = i === idx;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setIdx(i)}
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer"
            >
              <span
                className={`block rounded-full border-[3px] border-[#111318] transition-all duration-300 ${
                  active ? 'h-7 w-7 scale-110' : 'h-5 w-5 bg-white hover:scale-110'
                }`}
                style={{ backgroundColor: active ? s.accent : '#FAF8F3' }}
              />
              <span
                className={`mt-1.5 block whitespace-nowrap rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold sm:text-xs ${
                  active ? 'bg-[#111318] text-[#F3F0E8]' : 'bg-[#FAF8F3]/90 text-[#111318]'
                }`}
              >
                {s.index} {s.title}
              </span>
            </button>
          );
        })}

        {/* Gliding train indicator ring */}
        <div
          style={{ left: `${current.x}%`, top: `${current.y}%`, borderColor: current.accent }}
          className="pointer-events-none absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        />
      </div>

      {/* Live station readout strip */}
      <div className="mt-5 flex w-full max-w-5xl items-center justify-between border-t border-[#111318]/15 pt-3 font-mono text-xs">
        <div className="flex items-center gap-3">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: current.accent }}
          />
          <span className="font-bold">{current.title}</span>
          <span className="text-[#111318]/50">· {current.line} · {current.stack}</span>
        </div>
        {current.github && (
          <a
            href={current.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-4"
          >
            REPO <ArrowUpRight className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04 · PLAYFUL OS — Modern Editorial Desktop with draggable crisp windows    */
/* -------------------------------------------------------------------------- */
interface OsWin {
  id: string;
  title: string;
  x: number;
  y: number;
  w: number;
  open: boolean;
}

export function Concept04PlayfulOS() {
  const [wins, setWins] = useState<OsWin[]>([
    { id: 'projects', title: 'projects/', x: 10, y: 16, w: 320, open: true },
    { id: 'about', title: 'amirali.txt', x: 46, y: 24, w: 280, open: true },
    { id: 'clock', title: 'mashhad.time', x: 64, y: 58, w: 220, open: true },
  ]);
  const [topId, setTopId] = useState('about');
  const [drag, setDrag] = useState<{ id: string; ox: number; oy: number } | null>(null);
  const [timeStr, setTimeStr] = useState(() =>
    new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Tehran' })
  );

  useEffect(() => {
    const t = window.setInterval(
      () =>
        setTimeStr(
          new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Tehran' })
        ),
      1000
    );
    return () => window.clearInterval(t);
  }, []);

  const startDrag = (e: React.PointerEvent, id: string) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const parent = (e.currentTarget.closest('[data-os-desk]') as HTMLElement).getBoundingClientRect();
    const w = wins.find((item) => item.id === id)!;
    const px = ((e.clientX - parent.left) / parent.width) * 100;
    const py = ((e.clientY - parent.top) / parent.height) * 100;
    setDrag({ id, ox: px - w.x, oy: py - w.y });
    setTopId(id);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const parent = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - parent.left) / parent.width) * 100;
    const py = ((e.clientY - parent.top) / parent.height) * 100;
    setWins((prev) =>
      prev.map((w) =>
        w.id === drag.id
          ? { ...w, x: Math.max(2, Math.min(72, px - drag.ox)), y: Math.max(10, Math.min(70, py - drag.oy)) }
          : w
      )
    );
  };

  const toggleWin = (id: string) => {
    setWins((prev) => prev.map((w) => (w.id === id ? { ...w, open: !w.open } : w)));
    setTopId(id);
  };

  return (
    <div
      data-os-desk
      onPointerMove={onMove}
      onPointerUp={() => setDrag(null)}
      className="relative h-full w-full overflow-hidden bg-[#E6E2D8] text-[#111318] select-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(17,19,24,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,19,24,0.06) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      {/* Desktop icons */}
      <div className="absolute start-6 top-20 flex flex-col gap-5 font-mono text-[11px]">
        {wins.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => toggleWin(w.id)}
            className="flex cursor-pointer flex-col items-center gap-1.5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-md border-2 border-[#111318] bg-[#F3F0E8] shadow-[3px_3px_0_#111318]">
              {w.id === 'projects' ? '📁' : w.id === 'about' ? '📄' : '⏱'}
            </span>
            <span className="bg-[#E6E2D8]/90 px-1 font-medium">{w.title}</span>
          </button>
        ))}
      </div>

      {/* Draggable windows */}
      {wins
        .filter((w) => w.open)
        .map((w) => (
          <div
            key={w.id}
            style={{
              left: `${w.x}%`,
              top: `${w.y}%`,
              width: `min(${w.w}px, 86vw)`,
              zIndex: topId === w.id ? 30 : 15,
            }}
            onPointerDown={() => setTopId(w.id)}
            className="absolute overflow-hidden rounded-md border-2 border-[#111318] bg-[#FAF8F3] shadow-[6px_6px_0_#111318]"
          >
            <div
              onPointerDown={(e) => startDrag(e, w.id)}
              className="flex cursor-grab items-center justify-between border-b-2 border-[#111318] bg-[#F59E0B] px-3 py-1.5 active:cursor-grabbing"
              style={{
                backgroundColor:
                  w.id === 'projects' ? '#0F766E' : w.id === 'clock' ? '#E8795A' : '#F59E0B',
                color: w.id === 'projects' ? '#F3F0E8' : '#111318',
              }}
            >
              <span className="font-mono text-xs font-semibold">{w.title}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWin(w.id);
                }}
                aria-label="Close window"
                className="cursor-pointer rounded-sm p-0.5 hover:bg-black/15"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {w.id === 'projects' && (
              <div className="divide-y divide-[#111318]/12 p-2">
                {MINI_PROJECTS.map((p) => (
                  <div key={p.id} className="flex items-center justify-between px-2 py-2 text-xs">
                    <span className="font-semibold">{p.index} · {p.title}</span>
                    <span className="font-mono text-[10px] text-[#111318]/55">{p.tag}</span>
                  </div>
                ))}
              </div>
            )}

            {w.id === 'about' && (
              <div className="p-4 font-mono text-xs leading-relaxed">
                <div className="mb-2 flex items-center gap-1.5 text-[#0F766E]">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>whoami</span>
                </div>
                <p>Amirali</p>
                <p className="text-[#111318]/65">B.Sc. Statistics · FUM</p>
                <p className="mt-2 text-[#111318]/65">R · Python · Power BI · SPSS</p>
              </div>
            )}

            {w.id === 'clock' && (
              <div className="p-5 text-center">
                <p className="font-mono text-3xl font-bold tabular-nums">{timeStr}</p>
                <p className="mt-1 font-mono text-[10px] text-[#111318]/55">MASHHAD · IRST</p>
              </div>
            )}
          </div>
        ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 05 · RISOGRAPH ZINE — 2-color overprint horizontal magazine + halftone     */
/* -------------------------------------------------------------------------- */
export function Concept05RisographZine() {
  return (
    <div className="relative flex h-full w-full flex-col justify-center overflow-hidden bg-[#F4EFE4] text-[#111318]">
      <div className="px-8 pb-5 md:px-14">
        <div className="relative inline-block">
          <h2 className="font-display text-[clamp(2.4rem,6vw,4.8rem)] font-bold leading-none tracking-[-0.04em] text-[#0F766E] mix-blend-multiply">
            ISSUE 01 — ARCHIVE
          </h2>
          <h2
            aria-hidden="true"
            className="font-display absolute start-1 top-1 text-[clamp(2.4rem,6vw,4.8rem)] font-bold leading-none tracking-[-0.04em] text-[#E8795A] opacity-80 mix-blend-multiply"
          >
            ISSUE 01 — ARCHIVE
          </h2>
        </div>
      </div>

      {/* Horizontal overprint gallery rail */}
      <div className="no-scrollbar flex snap-x gap-8 overflow-x-auto px-8 pb-12 md:px-14">
        {MINI_PROJECTS.map((p, i) => (
          <article
            key={p.id}
            className="group relative w-[76vw] max-w-[380px] shrink-0 snap-start"
          >
            <div className="relative aspect-[4/3] overflow-hidden border-2 border-[#111318] bg-[#0F766E]">
              <img
                src={p.image}
                alt={p.title}
                className="h-full w-full object-cover grayscale contrast-125 transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
              />
              {/* 2-color risograph screen layer that dissolves on hover */}
              <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-0"
                style={{
                  backgroundColor: i % 2 === 0 ? '#0F766E' : '#E8795A',
                  mixBlendMode: 'screen',
                  opacity: 0.72,
                }}
              />
              <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-0"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(17,19,24,0.42) 1.5px, transparent 1.5px)',
                  backgroundSize: '7px 7px',
                }}
              />
            </div>

            <div className="mt-3 flex items-baseline justify-between border-b-2 border-[#111318] pb-2">
              <div className="relative">
                <span className="font-display text-2xl font-bold text-[#0F766E] mix-blend-multiply">
                  {p.title}
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-[#E8795A]">
                №{p.index}
              </span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-[#111318]/65">{p.stack}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
