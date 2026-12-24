import {
  BookOpen,
  Briefcase,
  Check,
  CheckSquare,
  Clock,
  CloudRain,
  ExternalLink,
  Flag,
  Gamepad2,
  KeyRound,
  LampDesk,
  Maximize2,
  Menu,
  Mic,
  Minimize2,
  Pause,
  PenLine,
  Play,
  Plus,
  Radio,
  RotateCcw,
  Save,
  SkipBack,
  SkipForward,
  Terminal,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { BUNDLED_IMAGES } from '../assets/assetUrls';
import { MINI_PROJECTS } from '../concepts/data';
import { osAudio } from './audioEngine';
import { EXTERNAL_LOFI_SITES, LOFI_STATIONS } from './lofiRadio';

interface StudyRoomProps {
  locale: 'en' | 'fa';
  trackIdx: number;
  playing: boolean;
  ambientRain: boolean;
  catPets: number;
  muted: boolean;
  volume?: number;
  embedded?: boolean;
  onTogglePlay: () => void;
  onSelectTrack: (idx: number) => void;
  onPlayPodcast: (idx: number) => void;
  onToggleAmbientRain: () => void;
  onPetCat: () => void;
  onSwitchWorkspace?: () => void;
  onOpenApp?: (id: string) => void;
  onOpenRecruiter?: () => void;
  onOpenSecrets?: () => void;
  onExpandFullscreen?: () => void;
}

type ToolPanel = null | 'notes' | 'reading' | 'todo' | 'pomodoro' | 'stopwatch' | 'radio';

interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

interface TimeSession {
  id: string;
  label: string;
  ms: number;
  at: string;
}

// Cohesive pixel-locked 512px cel-animation frames bundled by Vite for production
const STUDY_FRAMES = [
  BUNDLED_IMAGES.studyNight, // 0: writing, looking down
  BUNDLED_IMAGES.studyFrame02, // 1: gentle blink, S-curve steam
  BUNDLED_IMAGES.studyFrame03, // 2: calm warm glance at viewer
  BUNDLED_IMAGES.studyFrame04, // 3: glancing at tea mug, double steam, cat smiling
  BUNDLED_IMAGES.studyFrame05, // 4: pen advancing, relaxed half-blink
];

// Natural cozy lo-fi animation timeline (index into STUDY_FRAMES + hold ms)
const FRAME_TIMELINE: Array<{ frame: number; ms: number }> = [
  { frame: 0, ms: 1900 },
  { frame: 1, ms: 260 },
  { frame: 0, ms: 1400 },
  { frame: 3, ms: 1100 },
  { frame: 4, ms: 1500 },
  { frame: 2, ms: 1850 },
  { frame: 1, ms: 240 },
  { frame: 4, ms: 1200 },
  { frame: 0, ms: 1650 },
  { frame: 3, ms: 900 },
];

const EXPLORING_ITEMS = {
  fa: [
    { label: 'R و آمار کاربردی', note: 'توسعه پکیج‌های گزارش‌سازی و آزمون‌های فرض' },
    { label: 'Python & ML', note: 'تمرین مدل‌های پیش‌بینی و خوشه‌بندی' },
    { label: 'Power BI & DAX', note: 'طراحی داشبوردهای تمیز و داستان‌گویی با داده' },
    { label: 'SPSS', note: 'تحلیل داده‌های پژوهشی و دانشگاهی' },
    { label: 'وب پیکسلی ۵۱۲', note: 'ترکیب آمار با انیمیشن فریم‌به‌فریم و فضای دنج' },
  ],
  en: [
    { label: 'R & Applied Stats', note: 'Building readable report packages & hypothesis testing' },
    { label: 'Python & ML', note: 'Practicing predictive modeling & clustering workflows' },
    { label: 'Power BI & DAX', note: 'Crafting clean KPI dashboards & visual narratives' },
    { label: 'SPSS', note: 'Statistical analysis for academic & lab datasets' },
    { label: '512px Pixel Web', note: 'Blending data craft with frame-animated pixel worlds' },
  ],
};

function formatCountdown(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatStopwatch(ms: number) {
  const totalTenths = Math.floor(ms / 100);
  const tenths = totalTenths % 10;
  const totalSec = Math.floor(totalTenths / 10);
  const s = totalSec % 60;
  const m = Math.floor(totalSec / 60) % 60;
  const h = Math.floor(totalSec / 3600);
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
}

export function StudyRoom({
  locale,
  trackIdx,
  playing,
  ambientRain,
  catPets,
  muted,
  volume = 1,
  embedded = false,
  onTogglePlay,
  onSelectTrack,
  onPlayPodcast,
  onToggleAmbientRain,
  onPetCat,
  onSwitchWorkspace,
  onOpenApp,
  onOpenRecruiter,
  onOpenSecrets,
  onExpandFullscreen,
}: StudyRoomProps) {
  const isRtl = locale === 'fa';
  const activeTrack = MINI_PROJECTS[trackIdx] ?? MINI_PROJECTS[0];
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const radioAudioRef = useRef<HTMLAudioElement | null>(null);

  const [isPortrait, setIsPortrait] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const [frameErrors, setFrameErrors] = useState<Record<number, boolean>>({});
  const [animStep, setAnimStep] = useState(0);
  const [animPaused, setAnimPaused] = useState(false);
  const [clock24h, setClock24h] = useState(true);
  const [timeStr, setTimeStr] = useState(() =>
    new Date().toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Tehran',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
  );
  const [lampOn, setLampOn] = useState(true);
  const [catReact, setCatReact] = useState(false);
  const catReactTimerRef = useRef<number | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<ToolPanel>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const heartBurstRef = useRef<Array<{ x: number; y: number; vy: number; life: number }>>([]);
  const liveStateRef = useRef({ lampOn: true, musicOn: false });

  // Live Lofi Radio state
  const [stationIdx, setStationIdx] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem('amirali_lofi_station') || 0);
      return Number.isInteger(saved) && saved >= 0 && saved < LOFI_STATIONS.length ? saved : 0;
    } catch {
      return 0;
    }
  });
  const [radioActive, setRadioActive] = useState(false);
  const [radioStatus, setRadioStatus] = useState<'idle' | 'loading' | 'live' | 'fallback'>('idle');
  const activeStation = LOFI_STATIONS[stationIdx] ?? LOFI_STATIONS[0];

  // Notes (localStorage)
  const [noteText, setNoteText] = useState(() => {
    try {
      const saved = window.localStorage.getItem('amirali_study_notes');
      if (typeof saved === 'string') return saved;
    } catch {
      // Fallback
    }
    return isRtl
      ? '• مرور رگرسیون خطی و باقی‌مانده‌ها\n• تمیزسازی دیتاست در R\n• تمرکز با رادیو لوفی...'
      : '• Review OLS residuals\n• Clean dataset in R\n• Deep focus with lofi radio...';
  });

  // To-Do checklist (localStorage)
  const [todos, setTodos] = useState<TodoItem[]>(() => {
    try {
      const raw = window.localStorage.getItem('amirali_study_todos');
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (x): x is TodoItem =>
              Boolean(x) &&
              typeof (x as TodoItem).id === 'string' &&
              typeof (x as TodoItem).text === 'string' &&
              typeof (x as TodoItem).done === 'boolean'
          );
        }
      }
    } catch {
      // Fallback
    }
    return isRtl
      ? [
          { id: 't1', text: 'مرور پروژه‌ها در پوشه projects', done: false },
          { id: 't2', text: 'یک دور پومودورو ۲۵ دقیقه‌ای', done: false },
          { id: 't3', text: 'تست رادیو لوفی زنده', done: false },
        ]
      : [
          { id: 't1', text: 'Browse the projects folder', done: false },
          { id: 't2', text: 'Complete one 25-min Pomodoro', done: false },
          { id: 't3', text: 'Tune into live lofi radio', done: false },
        ];
  });
  const [newTodo, setNewTodo] = useState('');

  // Pomodoro state
  const [pomoMode, setPomoMode] = useState<'focus' | 'short' | 'long'>('focus');
  const [customMin, setCustomMin] = useState(25);
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [pomoCount, setPomoCount] = useState<number>(() => {
    try {
      const n = Number(window.localStorage.getItem('amirali_pomo_count') || 0);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
    } catch {
      return 0;
    }
  });

  // Stopwatch state
  const [swMs, setSwMs] = useState(0);
  const [swRunning, setSwRunning] = useState(false);
  const [swLabel, setSwLabel] = useState('');
  const [swLaps, setSwLaps] = useState<number[]>([]);
  const [savedSessions, setSavedSessions] = useState<TimeSession[]>(() => {
    try {
      const raw = window.localStorage.getItem('amirali_time_sessions');
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (x): x is TimeSession =>
              Boolean(x) &&
              typeof (x as TimeSession).id === 'string' &&
              typeof (x as TimeSession).label === 'string' &&
              Number.isFinite((x as TimeSession).ms)
          );
        }
      }
    } catch {
      // Fallback
    }
    return [];
  });
  const swStartRef = useRef<number | null>(null);
  const swBaseRef = useRef(0);

  // Preload all 5 animation frames once so swaps are instant with zero flicker
  useEffect(() => {
    STUDY_FRAMES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Frame-by-frame cel animation loop (honors prefers-reduced-motion)
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || animPaused) return;

    const current = FRAME_TIMELINE[animStep % FRAME_TIMELINE.length];
    const t = window.setTimeout(() => {
      setAnimStep((s) => (s + 1) % FRAME_TIMELINE.length);
    }, current.ms);
    return () => window.clearTimeout(t);
  }, [animStep, animPaused]);

  // Sync live Mashhad clock
  useEffect(() => {
    const updateClock = () => {
      setTimeStr(
        new Date().toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Tehran',
          hour: '2-digit',
          minute: '2-digit',
          hour12: !clock24h,
        })
      );
    };
    updateClock();
    const t = window.setInterval(updateClock, 5000);
    return () => window.clearInterval(t);
  }, [clock24h]);

  useEffect(() => {
    try { window.localStorage.setItem('amirali_study_notes', noteText); } catch {}
  }, [noteText]);
  useEffect(() => {
    try { window.localStorage.setItem('amirali_study_todos', JSON.stringify(todos)); } catch {}
  }, [todos]);
  useEffect(() => {
    try { window.localStorage.setItem('amirali_pomo_count', String(pomoCount)); } catch {}
  }, [pomoCount]);
  useEffect(() => {
    try { window.localStorage.setItem('amirali_lofi_station', String(stationIdx)); } catch {}
  }, [stationIdx]);
  useEffect(() => {
    try { window.localStorage.setItem('amirali_time_sessions', JSON.stringify(savedSessions)); } catch {}
  }, [savedSessions]);

  useEffect(() => {
    if (radioAudioRef.current) radioAudioRef.current.volume = Math.min(1, Math.max(0, volume));
  }, [volume]);

  // Manage real live Lofi Radio stream + automatic local synth fallback
  useEffect(() => {
    const audio = radioAudioRef.current;
    if (!audio) return;

    if (!radioActive || muted) {
      audio.pause();
      if (radioStatus !== 'idle') setRadioStatus('idle');
      if (muted && radioActive) osAudio.stopGroove();
      return;
    }

    if (!activeStation.url) {
      audio.pause();
      setRadioStatus('fallback');
      osAudio.startGroove(trackIdx);
      return;
    }

    osAudio.stopGroove();
    setRadioStatus('loading');
    audio.src = activeStation.url;
    audio.volume = Math.min(1, Math.max(0, volume));
    audio
      .play()
      .then(() => setRadioStatus('live'))
      .catch(() => {
        setRadioStatus('fallback');
        osAudio.startGroove(trackIdx);
      });

    return () => {
      audio.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [radioActive, stationIdx, muted]);

  useEffect(() => {
    return () => {
      radioAudioRef.current?.pause();
      if (catReactTimerRef.current) window.clearTimeout(catReactTimerRef.current);
    };
  }, []);

  // Pomodoro countdown
  useEffect(() => {
    if (!pomoRunning) return;
    const t = window.setInterval(() => {
      setPomoSeconds((s) => {
        if (s <= 1) {
          setPomoRunning(false);
          osAudio.playChime();
          if (pomoMode === 'focus') setPomoCount((c) => c + 1);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [pomoRunning, pomoMode]);

  // Stopwatch loop
  useEffect(() => {
    if (!swRunning) {
      swStartRef.current = null;
      return;
    }
    swStartRef.current = performance.now();
    swBaseRef.current = swMs;
    const t = window.setInterval(() => {
      if (swStartRef.current !== null) {
        setSwMs(swBaseRef.current + (performance.now() - swStartRef.current));
      }
    }, 60);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swRunning]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    liveStateRef.current = { lampOn, musicOn: playing || radioActive };
  }, [lampOn, playing, radioActive]);

  useEffect(() => {
    if (!catReact) return;
    for (let i = 0; i < 6; i++) {
      heartBurstRef.current.push({
        x: 0.81 + Math.random() * 0.1,
        y: 0.74 + Math.random() * 0.05,
        vy: 0.08 + Math.random() * 0.07,
        life: 1,
      });
    }
  }, [catReact, catPets]);

  // Track container orientation so mobile portrait uses an uncropped 16:9 stage
  useEffect(() => {
    const box = containerRef.current;
    if (!box) return;
    const update = () => {
      const w = box.clientWidth || window.innerWidth;
      const h = box.clientHeight;
      if (h < 20) {
        setIsPortrait(w < 640);
        return;
      }
      setIsPortrait(w < 640 || w / h < 1.05);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  // CODED LIVE ANIMATED WINDOW SKY & ATMOSPHERE CANVAS
  // Aurora shimmer, twinkling stars, shooting stars, moon halo, glowing village cabins,
  // multi-depth falling snowfall, delicate rising steam wisps, lamp glow & pet hearts.
  useEffect(() => {
    const canvas = skyCanvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      canvas.width = stage.clientWidth || 640;
      canvas.height = stage.clientHeight || 360;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const getCoverRect = (cw: number, ch: number) => {
      const natRatio = 16 / 9;
      const boxRatio = cw / (ch || 1);
      if (boxRatio > natRatio) {
        const dw = cw;
        const dh = cw / natRatio;
        return { ox: 0, oy: (ch - dh) / 2, dw, dh };
      }
      const dh = ch;
      const dw = ch * natRatio;
      return { ox: (cw - dw) / 2, oy: 0, dw, dh };
    };

    const flakes = Array.from({ length: 48 }, () => ({
      u: 0.34 + Math.random() * 0.32,
      v: 0.08 + Math.random() * 0.52,
      size: Math.random() > 0.72 ? 3 : 2,
      vy: 0.05 + Math.random() * 0.07,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.3 + Math.random() * 0.45,
    }));

    const steam = Array.from({ length: 8 }, (_, i) => ({
      age: i / 8,
      drift: (Math.random() - 0.5) * 0.012,
      size: 2.8 + Math.random() * 3.2,
    }));

    const notes = Array.from({ length: 3 }, (_, i) => ({
      age: i / 3,
      side: i % 2 === 0 ? -1 : 1,
      glyph: i % 2 === 0 ? '♪' : '♫',
    }));

    const stars = [
      { u: 0.391, v: 0.135, p: 0.2 },
      { u: 0.448, v: 0.195, p: 1.5 },
      { u: 0.365, v: 0.23, p: 2.7 },
      { u: 0.422, v: 0.125, p: 3.9 },
      { u: 0.542, v: 0.11, p: 0.8 },
      { u: 0.625, v: 0.17, p: 2.1 },
      { u: 0.57, v: 0.245, p: 4.1 },
    ];

    const cabins = [
      { u: 0.382, v: 0.548, p: 0.4 },
      { u: 0.415, v: 0.558, p: 1.8 },
      { u: 0.568, v: 0.448, p: 2.6 },
      { u: 0.614, v: 0.472, p: 0.9 },
    ];

    let shoot: { u: number; v: number; vu: number; vv: number; life: number } | null = null;
    let nextShoot = 4.2;

    let last = performance.now();
    let t = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      const cw = canvas.width;
      const ch = canvas.height;
      if (cw < 4 || ch < 4) {
        raf = window.requestAnimationFrame(draw);
        return;
      }
      ctx.clearRect(0, 0, cw, ch);

      const { ox, oy, dw, dh } = getCoverRect(cw, ch);
      const px = (u: number) => ox + u * dw;
      const py = (v: number) => oy + v * dh;
      const { lampOn: isLamp, musicOn } = liveStateRef.current;

      // Helper clip for left & right window glass panes
      const clipWindowPanes = () => {
        ctx.beginPath();
        ctx.rect(px(0.34), py(0.075), dw * 0.144, dh * 0.53);
        ctx.rect(px(0.516), py(0.075), dw * 0.144, dh * 0.53);
        ctx.clip();
      };

      // 1. Coded animated aurora ribbons strictly inside window panes
      ctx.save();
      clipWindowPanes();
      for (let i = 0; i < 24; i++) {
        const u = 0.34 + (i / 24) * 0.32;
        const vBase = 0.14 + Math.sin(u * 28 + t * 0.65) * 0.035;
        const a = 0.045 + (Math.sin(t * 0.9 + i * 0.5) + 1) * 0.035;
        const grad = ctx.createLinearGradient(0, py(vBase - 0.06), 0, py(vBase + 0.12));
        grad.addColorStop(0, 'rgba(45, 212, 191, 0)');
        grad.addColorStop(0.5, `rgba(45, 212, 191, ${a.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(px(u), py(vBase - 0.06), dw * 0.018, dh * 0.18);
      }

      // 2. Coded shooting star passing behind the winter trees
      nextShoot -= dt;
      if (nextShoot <= 0 && !shoot) {
        shoot = {
          u: 0.345 + Math.random() * 0.12,
          v: 0.09 + Math.random() * 0.12,
          vu: 0.24,
          vv: 0.075,
          life: 0,
        };
        nextShoot = 6.5 + Math.random() * 7;
      }
      if (shoot) {
        shoot.life += dt;
        shoot.u += shoot.vu * dt;
        shoot.v += shoot.vv * dt;
        const p = 1 - shoot.life / 0.85;
        if (p <= 0) {
          shoot = null;
        } else {
          for (let i = 0; i < 10; i++) {
            ctx.fillStyle = `rgba(224, 242, 254, ${(p * (1 - i / 10) * 0.85).toFixed(3)})`;
            ctx.fillRect(
              Math.round(px(shoot.u - i * shoot.vu * 0.025)),
              Math.round(py(shoot.v - i * shoot.vv * 0.025)),
              i < 2 ? 3 : 2,
              i < 2 ? 3 : 2
            );
          }
        }
      }

      // 3. Soft moon halo breathing gently
      const moonPulse = 1 + Math.sin(t * 0.72) * 0.065;
      const mx = px(0.585);
      const my = py(0.165);
      const moonGrad = ctx.createRadialGradient(mx, my, 2, mx, my, dw * 0.06 * moonPulse);
      moonGrad.addColorStop(0, 'rgba(254, 243, 199, 0.24)');
      moonGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.07)');
      moonGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(mx, my, dw * 0.06 * moonPulse, 0, Math.PI * 2);
      ctx.fill();

      // 4. Twinkling coded window stars
      for (const s of stars) {
        const a = 0.22 + (Math.sin(t * 1.6 + s.p) + 1) * 0.34;
        ctx.fillStyle = `rgba(255, 252, 230, ${a.toFixed(3)})`;
        ctx.fillRect(Math.round(px(s.u)), Math.round(py(s.v)), 2, 2);
      }

      // 5. Distant cabin windows gently glowing
      for (const cb of cabins) {
        const g = 0.16 + (Math.sin(t * 1.1 + cb.p) + 1) * 0.15;
        const cx = px(cb.u);
        const cy = py(cb.v);
        const rad = dw * 0.014;
        const cg = ctx.createRadialGradient(cx, cy, 1, cx, cy, rad);
        cg.addColorStop(0, `rgba(253, 212, 118, ${g.toFixed(3)})`);
        cg.addColorStop(1, 'rgba(253, 212, 118, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Continuous multi-depth pixel snowfall strictly inside window panes
      for (const f of flakes) {
        f.v += f.vy * dt;
        if (f.v > 0.61) {
          f.v = 0.075;
          f.u = 0.34 + Math.random() * 0.32;
        }
        const sx = Math.round(px(f.u + Math.sin(t * 0.8 + f.phase) * 0.008));
        const sy = Math.round(py(f.v));
        ctx.fillStyle = `rgba(232, 242, 255, ${f.alpha})`;
        ctx.fillRect(sx, sy, f.size, f.size);
      }
      ctx.restore();

      // 7. Gentle breathing golden desk lamp cone when lamp is ON
      if (isLamp) {
        const lp = 0.09 + Math.sin(t * 1.1) * 0.018;
        const lx = px(0.285);
        const ly = py(0.5);
        const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, dw * 0.22);
        lg.addColorStop(0, `rgba(255, 206, 112, ${lp.toFixed(3)})`);
        lg.addColorStop(1, 'rgba(255, 190, 90, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, dw * 0.22, 0, Math.PI * 2);
        ctx.fill();
      }

      // 8. Soft continuous steam wisps above teal mug (subtle complement to frame steam)
      for (const st of steam) {
        st.age = (st.age + dt * 0.22) % 1;
        const su = 0.703 + Math.sin(st.age * Math.PI * 2 + t * 0.9) * 0.007 + st.drift * st.age;
        const sv = 0.72 - st.age * 0.14;
        const sa = Math.sin(st.age * Math.PI) * 0.16;
        const size = st.size + st.age * 5;
        ctx.fillStyle = `rgba(240, 249, 255, ${sa.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px(su), py(sv), Math.max(1.5, (size / 640) * dw), 0, Math.PI * 2);
        ctx.fill();
      }

      // 9. Pet heart bursts strictly on click
      const remaining: Array<{ x: number; y: number; vy: number; life: number }> = [];
      for (const h of heartBurstRef.current) {
        h.y -= h.vy * dt;
        h.life -= dt * 0.85;
        if (h.life > 0) {
          remaining.push(h);
          ctx.font = `700 ${Math.max(13, Math.round(dw * 0.015))}px sans-serif`;
          ctx.fillStyle = `rgba(253, 164, 175, ${Math.min(1, h.life).toFixed(3)})`;
          ctx.fillText('♥', px(h.x), py(h.y));
        }
      }
      heartBurstRef.current = remaining;

      // 10. Floating musical notes when music is playing
      if (musicOn) {
        ctx.textAlign = 'center';
        for (const n of notes) {
          n.age = (n.age + dt * 0.18) % 1;
          const nu = 0.5 + n.side * (0.1 + n.age * 0.03) + Math.sin(t * 1.4 + n.age * 3) * 0.006;
          const nv = 0.42 - n.age * 0.14;
          const na = Math.sin(n.age * Math.PI) * 0.55;
          ctx.font = `700 ${Math.max(12, Math.round(dw * 0.013))}px monospace`;
          ctx.fillStyle = `rgba(94, 234, 212, ${na.toFixed(3)})`;
          ctx.fillText(n.glyph, px(nu), py(nv));
        }
      }

      raf = window.requestAnimationFrame(draw);
    };

    raf = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [isPortrait]);

  const switchPomoMode = (mode: 'focus' | 'short' | 'long', overrideMin?: number) => {
    setPomoMode(mode);
    setPomoRunning(false);
    const mins = overrideMin ?? (mode === 'focus' ? customMin : mode === 'short' ? 5 : 15);
    setPomoSeconds(mins * 60);
    osAudio.blip(600);
  };

  const toggleMainPlay = () => {
    osAudio.unlockAndBoot();
    if (radioActive) {
      setRadioActive(false);
      setRadioStatus('idle');
    } else if (playing) {
      onTogglePlay();
    } else {
      setRadioActive(true);
    }
  };

  const saveStopwatchSession = () => {
    if (swMs < 1000) return;
    const label =
      swLabel.trim() ||
      (isRtl ? `جلسه مطالعه #${savedSessions.length + 1}` : `Focus Session #${savedSessions.length + 1}`);
    const entry: TimeSession = {
      id: `sw-${Date.now()}`,
      label,
      ms: swMs,
      at: new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Asia/Tehran',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setSavedSessions((prev) => [entry, ...prev.slice(0, 11)]);
    setSwRunning(false);
    setSwMs(0);
    setSwLaps([]);
    setSwLabel('');
    osAudio.playWin();
  };

  const toggleFullscreen = () => {
    if (embedded && onExpandFullscreen) {
      onExpandFullscreen();
      return;
    }
    osAudio.blip(580);
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleCatClick = (e?: React.MouseEvent<HTMLButtonElement>) => {
    e?.stopPropagation();
    osAudio.unlockAndBoot();
    if (!muted) osAudio.meow();
    onPetCat();
    setCatReact(true);
    if (catReactTimerRef.current) window.clearTimeout(catReactTimerRef.current);
    catReactTimerRef.current = window.setTimeout(() => setCatReact(false), 950);
  };

  const handleLampClick = () => {
    osAudio.unlockAndBoot();
    if (!muted) osAudio.lampClick();
    setLampOn((v) => !v);
  };

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newTodo.trim();
    if (!text) return;
    setTodos((prev) => [...prev, { id: `t-${Date.now()}`, text, done: false }]);
    setNewTodo('');
    osAudio.blip(660);
  };

  const rawFrameIdx = FRAME_TIMELINE[animStep % FRAME_TIMELINE.length].frame;
  const currentFrameIdx = frameErrors[rawFrameIdx] ? 0 : rawFrameIdx;
  const totalForMode = (pomoMode === 'focus' ? customMin : pomoMode === 'short' ? 5 : 15) * 60;
  const pomoProgress = totalForMode > 0 ? 1 - pomoSeconds / totalForMode : 0;
  const isAudioPlaying = radioActive || playing;

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col overflow-hidden bg-[#100D1E] select-none ${
        embedded
          ? 'h-full min-h-[420px] w-full flex-1 rounded-[2px] border-2 border-[#0D0B18]'
          : 'h-full min-h-[100svh] w-full'
      }`}
    >
      <audio ref={radioAudioRef} playsInline preload="none" className="hidden" />

      {/* Subtle night backdrop behind portrait mobile stage */}
      {isPortrait && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 24%, #1E2146 0%, #121027 52%, #0A0816 100%)',
          }}
        />
      )}

      {/* Responsive Toolbar Row: flex bar on portrait mobile, floating top row on desktop (no display: contents) */}
      <div
        className={
          isPortrait
            ? `relative z-20 flex shrink-0 items-center justify-between gap-2 px-2.5 pb-2 ${
                embedded ? 'pt-2' : 'pt-12'
              }`
            : `pointer-events-none absolute inset-x-0 z-20 flex items-center justify-between px-2.5 sm:px-5 ${
                embedded ? 'top-2.5' : 'top-12'
              }`
        }
      >
        {/* Start Controls: Animation Play/Pause + Live Radio badge */}
        <div className="pointer-events-auto flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setAnimPaused((p) => !p);
              osAudio.blip(580);
            }}
            title={
              animPaused
                ? isRtl
                  ? 'پخش انیمیشن اتاق'
                  : 'Resume room animation'
                : isRtl
                  ? 'مکث انیمیشن اتاق'
                  : 'Pause room animation'
            }
            className="pixel-btn inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 border-[#0D0B18] bg-[#120F1F]/88 px-2 font-pixel text-[9px] text-[#FDE68A] hover:bg-[#1E1A33]"
          >
            {animPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span className="hidden sm:inline">
              {animPaused ? (isRtl ? 'پخش' : 'LIVE') : isRtl ? 'زنده' : 'ANIM'}
            </span>
          </button>

          {radioActive && (
            <button
              type="button"
              onClick={() => setActiveTool('radio')}
              className="flex min-h-[36px] min-w-0 cursor-pointer items-center gap-1.5 border-2 border-[#0D0B18] bg-[#120F1F]/90 px-2 font-pixel text-[9px] text-[#5EEAD4] shadow-[2px_2px_0_#0D0B18]"
            >
              <span className="h-2 w-2 shrink-0 bg-[#FB7185]" />
              <span className="max-w-[90px] truncate sm:max-w-[120px]">
                {radioStatus === 'live'
                  ? activeStation.name
                  : radioStatus === 'loading'
                    ? isRtl
                      ? 'اتصال...'
                      : 'TUNING'
                    : isRtl
                      ? 'سینث'
                      : 'SYNTH'}
              </span>
            </button>
          )}
        </div>

        {/* End 5-Icon Tool Bar */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
          {(
            [
              { id: 'notes', Icon: PenLine, title: isRtl ? 'یادداشت' : 'Notes' },
              { id: 'reading', Icon: BookOpen, title: isRtl ? 'ابزارها' : 'Exploring' },
              { id: 'todo', Icon: CheckSquare, title: isRtl ? 'کارها' : 'To-Do' },
              { id: 'pomodoro', Icon: Timer, title: isRtl ? 'پومودورو' : 'Pomodoro' },
              { id: 'stopwatch', Icon: Clock, title: isRtl ? 'گرفتن تایم' : 'Stopwatch' },
            ] as const
          ).map(({ id, Icon, title }) => {
            const isOpen = activeTool === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  osAudio.unlockAndBoot();
                  osAudio.blip(isOpen ? 460 : 680);
                  setActiveTool((curr) => (curr === id ? null : id));
                }}
                title={title}
                aria-label={title}
                className={`pixel-btn relative inline-flex cursor-pointer items-center justify-center border-[#0D0B18] ${
                  isPortrait ? 'h-9 w-9' : embedded ? 'h-9 w-9' : 'h-9 w-9 sm:h-10 sm:w-10'
                } ${
                  isOpen
                    ? 'bg-[#F59E0B] text-[#161326]'
                    : 'bg-[#120F1F]/85 text-white hover:bg-[#1E1A33]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {id === 'pomodoro' && pomoRunning && !isOpen && (
                  <span className="font-led absolute -bottom-2 border border-[#0D0B18] bg-[#F59E0B] px-1 text-[11px] leading-none text-[#161326] tabular-nums">
                    {Math.ceil(pomoSeconds / 60)}m
                  </span>
                )}
                {id === 'stopwatch' && swRunning && !isOpen && (
                  <span className="absolute -top-1 -end-1 h-2.5 w-2.5 border border-[#0D0B18] bg-[#14B8A6]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Animated Scene Stage: uncropped 16:9 on portrait phones, full-bleed on desktop */}
      <div
        className={
          isPortrait
            ? `relative z-10 flex flex-1 flex-col items-center justify-start gap-3 overflow-y-auto px-2.5 pt-1 ${
                embedded ? 'pb-14' : 'pb-16'
              }`
            : 'relative flex min-h-[360px] w-full flex-1 flex-col'
        }
      >
        <div
          ref={stageRef}
          className={
            isPortrait
              ? 'pixel-frame relative aspect-[16/9] w-full max-w-[560px] shrink-0 overflow-hidden border-[#0D0B18] bg-[#161326]'
              : 'relative h-full min-h-[360px] w-full flex-1 overflow-hidden bg-[#161326]'
          }
        >
          {/* REAL Frame-by-Frame 512px Pixel-Art Study Room Sequence */}
          {STUDY_FRAMES.map((src, i) => (
            <img
              key={src}
              src={src}
              loading="eager"
              onError={() => {
                if (i !== 0) setFrameErrors((prev) => ({ ...prev, [i]: true }));
              }}
              alt={
                isRtl
                  ? 'اتاق مطالعه شبانه پیکسلی ۵۱۲ امیرعلی'
                  : "Amirali's 512px frame-animated night study room"
              }
              referrerPolicy="no-referrer"
              className={`pixel-art absolute inset-0 h-full w-full object-center transition-[filter] duration-500 ${
                isPortrait ? 'object-contain' : 'object-cover'
              } ${i === 0 ? 'z-0' : 'z-[1]'}`}
              style={{
                opacity: i === 0 || currentFrameIdx === i ? 1 : 0,
                filter: lampOn
                  ? 'brightness(1) contrast(1.03)'
                  : 'brightness(0.56) saturate(0.84) hue-rotate(-6deg)',
              }}
            />
          ))}

          {/* Coded Lamp vs Midnight Scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              background: lampOn
                ? 'radial-gradient(circle at 27% 55%, rgba(255,196,102,0.14) 0%, rgba(255,172,72,0.03) 34%, rgba(16,14,32,0.14) 84%)'
                : 'radial-gradient(circle at 50% 30%, rgba(130,165,255,0.14) 0%, rgba(10,8,24,0.46) 72%)',
            }}
          />

          {/* Coded Live Animated Background Canvas locked 1:1 to stageRef */}
          <canvas
            ref={skyCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2]"
          />

          {/* Interactive Desk Lamp Hotspot */}
          <button
            type="button"
            onClick={handleLampClick}
            title={isRtl ? 'روشن/خاموش کردن چراغ' : 'Toggle desk lamp'}
            aria-label={lampOn ? 'Turn off desk lamp' : 'Turn on desk lamp'}
            className="group absolute top-[28%] left-[14%] z-[5] flex h-[28%] w-[18%] cursor-pointer items-start justify-end rounded-[2px] focus-visible:outline-2 focus-visible:outline-[#F59E0B]"
          >
            <span className="mt-1 me-1 inline-flex items-center gap-1 border border-[#F59E0B] bg-[#120F1F]/85 px-1.5 py-0.5 font-pixel text-[9px] text-[#FDE68A] opacity-0 transition-opacity group-hover:opacity-100">
              <LampDesk className="h-3 w-3" />
              <span>{lampOn ? (isRtl ? 'روشن' : 'ON') : isRtl ? 'شب' : 'DIM'}</span>
            </span>
          </button>

          {/* Desktop LED Desk Clock (on portrait phones it sits cleanly in the Focus Dock below) */}
          {!isPortrait && (
            <button
              type="button"
              onClick={() => {
                setClock24h((v) => !v);
                osAudio.blip(640);
              }}
              title={isRtl ? 'تغییر قالب ۱۲/۲۴ ساعته' : 'Toggle 12h / 24h'}
              className={`absolute z-[6] cursor-pointer border-2 border-[#0D0B18] bg-[#151320]/95 shadow-[3px_3px_0_rgba(13,11,24,0.75)] transition-transform hover:-translate-y-0.5 ${
                embedded
                  ? 'bottom-[15%] left-[18%] px-2.5 py-0.5'
                  : 'bottom-[12%] left-[24%] px-3.5 py-1'
              }`}
            >
              <span
                className={`font-led block leading-none tracking-[0.1em] text-[#FDE68A] tabular-nums drop-shadow-[0_0_8px_rgba(253,230,138,0.45)] ${
                  embedded ? 'text-2xl' : 'text-[clamp(1.6rem,3.2vw,2.6rem)]'
                }`}
              >
                {swRunning ? formatStopwatch(swMs).slice(0, 5) : timeStr}
              </span>
              {swRunning && (
                <span className="font-pixel block text-center text-[8px] text-[#5EEAD4]">
                  {isRtl ? 'تایمر' : 'REC'}
                </span>
              )}
            </button>
          )}

          {/* Interactive Sleeping Orange Pixel Cat Hotspot — pure cute pet reaction only */}
          <button
            type="button"
            onClick={handleCatClick}
            title={isRtl ? 'کلیک کن تا گربه ناز بشه!' : 'Click to pet the cat!'}
            aria-label={isRtl ? 'گربه اتاق شب — کلیک برای ناز کردن' : 'Pet the sleeping cat'}
            className="group absolute right-[4%] bottom-[6%] z-[6] h-[28%] w-[20%] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FDA4AF]"
          >
            {catReact ? (
              <span className="font-pixel pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 animate-bounce text-[11px] whitespace-nowrap text-[#FDA4AF] drop-shadow-[2px_2px_0_#0D0B18]">
                {isRtl ? `میو! ♥ ${catPets}` : `Meow! ♥ ${catPets}`}
              </span>
            ) : (
              <span className="font-pixel pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 border border-[#FDA4AF]/70 bg-[#120F1F]/85 px-1.5 py-0.5 text-[9px] whitespace-nowrap text-[#FDE68A] opacity-0 transition-opacity group-hover:opacity-100">
                {isRtl ? `ناز کن · ♥ ${catPets}` : `PET · ♥ ${catPets}`}
              </span>
            )}
          </button>
        </div>

        {/* Dedicated Mobile Portrait Focus Dock — zero clipping, crisp touch controls */}
        {isPortrait && (
          <div dir={isRtl ? 'rtl' : 'ltr'} className="w-full max-w-[560px] space-y-2.5">
            <div className="pixel-frame flex items-center justify-between gap-3 border-[#0D0B18] bg-[#151226]/92 px-3.5 py-2.5">
              <button
                type="button"
                onClick={() => {
                  setClock24h((v) => !v);
                  osAudio.blip(640);
                }}
                className="cursor-pointer text-start"
              >
                <span className="font-led block text-4xl leading-none tracking-[0.08em] text-[#FDE68A] tabular-nums drop-shadow-[0_0_8px_rgba(253,230,138,0.35)]">
                  {swRunning ? formatStopwatch(swMs).slice(0, 5) : timeStr}
                </span>
                <span className="mt-0.5 block font-pixel text-[8px] text-[#5EEAD4]">
                  {swRunning
                    ? isRtl
                      ? 'کرنومتر فعال'
                      : 'STOPWATCH LIVE'
                    : isRtl
                      ? 'مشهد · لمس برای ۱۲/۲۴'
                      : 'MASHHAD · TAP 12/24H'}
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleLampClick}
                  className={`pixel-btn inline-flex h-10 cursor-pointer items-center gap-1 border-[#0D0B18] px-2.5 font-pixel text-[9px] ${
                    lampOn ? 'bg-[#F59E0B] text-[#161326]' : 'bg-[#211C38] text-white/85'
                  }`}
                >
                  <LampDesk className="h-3.5 w-3.5" />
                  <span>{lampOn ? (isRtl ? 'روشن' : 'ON') : isRtl ? 'شب' : 'DIM'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCatClick}
                  title={isRtl ? 'کلیک برای ناز کردن گربه' : 'Tap to pet the cat'}
                  className="pixel-btn inline-flex h-10 cursor-pointer items-center gap-1 border-[#0D0B18] bg-[#211C38] px-2.5 font-pixel text-[9px] text-[#FDA4AF]"
                >
                  <span>♥</span>
                  <span className="tabular-nums">{catPets}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveTool((t) => (t === 'pomodoro' ? null : 'pomodoro'))}
                className={`pixel-btn flex min-h-[46px] cursor-pointer items-center justify-between border-[#0D0B18] px-3 py-2 text-start ${
                  activeTool === 'pomodoro'
                    ? 'bg-[#F59E0B] text-[#161326]'
                    : 'bg-[#151226]/90 text-white'
                }`}
              >
                <span className="flex items-center gap-1.5 font-pixel text-[9.5px]">
                  <Timer className="h-3.5 w-3.5" />
                  <span>{isRtl ? 'پومودورو' : 'POMODORO'}</span>
                </span>
                <span className="font-led text-xl tabular-nums">
                  {formatCountdown(pomoSeconds)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTool((t) => (t === 'stopwatch' ? null : 'stopwatch'))}
                className={`pixel-btn flex min-h-[46px] cursor-pointer items-center justify-between border-[#0D0B18] px-3 py-2 text-start ${
                  activeTool === 'stopwatch'
                    ? 'bg-[#14B8A6] text-[#0D0B18]'
                    : 'bg-[#151226]/90 text-white'
                }`}
              >
                <span className="flex items-center gap-1.5 font-pixel text-[9.5px]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{isRtl ? 'تایمر' : 'TIMER'}</span>
                </span>
                <span className="font-led text-xl tabular-nums">
                  {formatStopwatch(swMs).slice(0, 5)}
                </span>
              </button>

              {!embedded && (
                <button
                  type="button"
                  onClick={() => onPlayPodcast(trackIdx)}
                  className="pixel-btn col-span-2 flex min-h-[42px] cursor-pointer items-center justify-center gap-2 border-[#0D0B18] bg-[#211C38]/92 px-3 py-2 font-pixel text-[9.5px] text-[#FDE68A]"
                >
                  <Mic className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span className="truncate">
                    {isRtl
                      ? `پادکست: ${activeTrack.titleFa}`
                      : `Podcast: ${activeTrack.title}`}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Active Floating Study Tool Panel (Responsive Bottom-Sheet on Phones, Corner Card on Desktop) */}
      {activeTool && (
        <aside
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`absolute z-30 overflow-hidden border-2 border-[#0D0B18] bg-[#151226]/96 text-[#F5F2EB] shadow-[4px_4px_0_rgba(10,8,22,0.88)] ${
            embedded
              ? 'inset-x-2 bottom-13 max-h-[calc(100%-6.2rem)] overflow-y-auto sm:inset-x-auto sm:end-3 sm:top-14 sm:bottom-auto sm:w-[300px]'
              : 'inset-x-2.5 bottom-15 max-h-[62svh] overflow-y-auto sm:inset-x-auto sm:end-5 sm:top-24 sm:bottom-auto sm:w-[320px]'
          }`}
        >
          <div className="flex items-center justify-between border-b-2 border-[#0D0B18] bg-[#211C38] px-3 py-2">
            <span className="font-pixel text-[10px] text-[#FDE68A]">
              {activeTool === 'notes'
                ? isRtl ? 'دفترچه یادداشت' : 'JOURNAL'
                : activeTool === 'reading'
                  ? isRtl ? 'ابزارها و مطالعه' : 'EXPLORING'
                  : activeTool === 'todo'
                    ? isRtl ? 'لیست کارها' : 'TO-DO LIST'
                    : activeTool === 'pomodoro'
                      ? isRtl ? `پومودورو · ${pomoCount} دور` : `POMODORO · ${pomoCount}`
                      : activeTool === 'radio'
                        ? isRtl ? 'رادیو لوفی زنده' : 'LIVE LOFI RADIO'
                        : isRtl ? 'گرفتن تایم' : 'STOPWATCH'}
            </span>
            <button
              type="button"
              onClick={() => setActiveTool(null)}
              aria-label="Close panel"
              className="cursor-pointer p-1 text-white/65 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {activeTool === 'notes' && (
            <div className="p-3">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={5}
                placeholder={isRtl ? 'یادداشت‌های مطالعه...' : 'Write your study notes...'}
                className="w-full resize-none border-2 border-[#0D0B18] bg-[#0E0B1A] p-2.5 text-xs leading-relaxed text-[#F5F2EB] placeholder:text-white/35 outline-none focus:border-[#F59E0B]"
              />
              <p className="mt-1.5 text-[10px] text-white/50">
                {isRtl ? 'خودکار ذخیره می‌شود.' : 'Auto-saved in browser.'}
              </p>
            </div>
          )}

          {activeTool === 'reading' && (
            <div className="divide-y divide-white/10 p-1.5">
              {EXPLORING_ITEMS[locale].map((item) => (
                <div key={item.label} className="px-2.5 py-2">
                  <div className="text-xs font-semibold text-[#FDE68A]">{item.label}</div>
                  <div className="mt-0.5 text-[11px] leading-relaxed text-white/70">{item.note}</div>
                </div>
              ))}
            </div>
          )}

          {activeTool === 'todo' && (
            <div className="p-3">
              <form onSubmit={addTodo} className="mb-2.5 flex gap-1.5">
                <input
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  placeholder={isRtl ? 'کار جدید...' : 'New task...'}
                  className="w-full border-2 border-[#0D0B18] bg-[#0E0B1A] px-2.5 py-1.5 text-xs text-white placeholder:text-white/40 outline-none focus:border-[#F59E0B]"
                />
                <button
                  type="submit"
                  aria-label="Add task"
                  className="pixel-btn inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border-[#0D0B18] bg-[#F59E0B] text-[#161326]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
              <div className="max-h-48 space-y-1.5 overflow-y-auto">
                {todos.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 border border-white/10 bg-[#0E0B1A]/75 px-2.5 py-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setTodos((prev) =>
                          prev.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x))
                        );
                        osAudio.tick();
                      }}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-start text-xs"
                    >
                      <span
                        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center border ${
                          t.done ? 'border-[#14B8A6] bg-[#14B8A6] text-[#111318]' : 'border-white/35'
                        }`}
                      >
                        {t.done && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                      <span className={`truncate ${t.done ? 'line-through opacity-45' : ''}`}>
                        {t.text}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTodos((prev) => prev.filter((x) => x.id !== t.id))}
                      aria-label="Delete task"
                      className="cursor-pointer p-1 text-white/40 hover:text-[#FDA4AF]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'pomodoro' && (
            <div className="p-3.5 text-center">
              <div className="mb-3 flex gap-1 text-[10px]">
                {(
                  [
                    { id: 'focus', label: isRtl ? 'تمرکز' : 'FOCUS' },
                    { id: 'short', label: isRtl ? 'کوتاه ۵' : '5m' },
                    { id: 'long', label: isRtl ? 'بلند ۱۵' : '15m' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => switchPomoMode(m.id)}
                    className={`min-h-[34px] flex-1 cursor-pointer border-2 border-[#0D0B18] py-1 font-pixel whitespace-nowrap ${
                      pomoMode === m.id ? 'bg-[#F59E0B] text-[#161326]' : 'bg-[#0E0B1A] text-white/75'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="font-led text-6xl leading-none text-[#FDE68A] tabular-nums drop-shadow-[0_0_10px_rgba(253,230,138,0.3)]">
                {formatCountdown(pomoSeconds)}
              </div>

              <div className="mt-2 flex items-center justify-center gap-2 text-[10.5px] text-white/65">
                <label className="inline-flex items-center gap-1.5">
                  <span>{isRtl ? 'دقیقه تمرکز:' : 'Focus min:'}</span>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={customMin}
                    onChange={(e) => {
                      const v = Math.max(1, Math.min(90, Number(e.target.value) || 25));
                      setCustomMin(v);
                      if (pomoMode === 'focus' && !pomoRunning) setPomoSeconds(v * 60);
                    }}
                    className="w-12 border border-white/20 bg-[#0E0B1A] px-1.5 py-0.5 text-center font-mono text-white outline-none"
                  />
                </label>
              </div>

              <div className="mx-auto mt-3 h-2 w-full border border-[#0D0B18] bg-[#0E0B1A]">
                <div
                  className="h-full bg-[#F59E0B] transition-[width] duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, pomoProgress * 100))}%` }}
                />
              </div>

              <div className="mt-3.5 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    osAudio.unlockAndBoot();
                    osAudio.blip(pomoRunning ? 460 : 700);
                    if (pomoSeconds === 0) switchPomoMode(pomoMode);
                    setPomoRunning((r) => !r);
                  }}
                  className="pixel-btn inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 border-[#0D0B18] bg-[#F59E0B] px-4 py-1.5 font-pixel text-[10px] text-[#161326]"
                >
                  {pomoRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{pomoRunning ? (isRtl ? 'توقف' : 'PAUSE') : isRtl ? 'شروع' : 'START'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchPomoMode(pomoMode)}
                  aria-label="Reset Pomodoro"
                  className="pixel-btn inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center border-[#0D0B18] bg-[#211C38] text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {activeTool === 'stopwatch' && (
            <div className="p-3.5">
              <div className="text-center">
                <div className="font-led text-5xl leading-none text-[#5EEAD4] tabular-nums drop-shadow-[0_0_10px_rgba(94,234,212,0.3)]">
                  {formatStopwatch(swMs)}
                </div>
                <input
                  value={swLabel}
                  onChange={(e) => setSwLabel(e.target.value)}
                  placeholder={isRtl ? 'نام این جلسه (مثلاً: تمرین R)' : 'Session label (e.g. R practice)'}
                  className="mt-2.5 w-full border border-white/15 bg-[#0E0B1A] px-2.5 py-1.5 text-center text-xs text-white placeholder:text-white/35 outline-none focus:border-[#5EEAD4]"
                />
              </div>

              <div className="mt-3 flex items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    osAudio.unlockAndBoot();
                    osAudio.blip(swRunning ? 450 : 690);
                    setSwRunning((r) => !r);
                  }}
                  className="pixel-btn inline-flex min-h-[38px] cursor-pointer items-center gap-1 border-[#0D0B18] bg-[#14B8A6] px-3 py-1.5 font-pixel text-[10px] text-[#0D0B18]"
                >
                  {swRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{swRunning ? (isRtl ? 'مکث' : 'STOP') : isRtl ? 'شروع' : 'GO'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (swMs > 0) setSwLaps((prev) => [swMs, ...prev.slice(0, 4)]);
                    osAudio.tick();
                  }}
                  title={isRtl ? 'ثبت دور' : 'Lap'}
                  className="pixel-btn inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center border-[#0D0B18] bg-[#211C38] text-[#FDE68A]"
                >
                  <Flag className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={saveStopwatchSession}
                  disabled={swMs < 1000}
                  title={isRtl ? 'ذخیره جلسه' : 'Save session'}
                  className="pixel-btn inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center border-[#0D0B18] bg-[#F59E0B] text-[#161326] disabled:opacity-35"
                >
                  <Save className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSwRunning(false);
                    setSwMs(0);
                    setSwLaps([]);
                    osAudio.blip(380);
                  }}
                  aria-label="Reset stopwatch"
                  className="pixel-btn inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center border-[#0D0B18] bg-[#211C38] text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              {swLaps.length > 0 && (
                <div className="mt-2.5 flex flex-wrap justify-center gap-1.5 font-mono text-[10px] text-[#FDE68A]">
                  {swLaps.map((lap, idx) => (
                    <span key={idx} className="border border-white/15 bg-[#0E0B1A] px-1.5 py-0.5 tabular-nums">
                      L{swLaps.length - idx}: {formatStopwatch(lap)}
                    </span>
                  ))}
                </div>
              )}

              {savedSessions.length > 0 && (
                <div className="mt-3 border-t border-white/10 pt-2">
                  <div className="mb-1 flex items-center justify-between text-[10px] text-white/55">
                    <span>{isRtl ? 'جلسه‌های ذخیره‌شده' : 'Saved Sessions'}</span>
                    <button
                      type="button"
                      onClick={() => setSavedSessions([])}
                      className="cursor-pointer hover:text-[#FDA4AF]"
                    >
                      {isRtl ? 'پاک کردن' : 'Clear'}
                    </button>
                  </div>
                  <div className="max-h-28 space-y-1 overflow-y-auto text-[11px]">
                    {savedSessions.map((s) => (
                      <div key={s.id} className="flex items-center justify-between bg-[#0E0B1A]/75 px-2 py-1">
                        <span className="truncate">{s.label}</span>
                        <span className="ms-2 shrink-0 font-mono text-[#5EEAD4] tabular-nums">
                          {formatStopwatch(s.ms)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTool === 'radio' && (
            <div className="p-3">
              <p className="mb-2 text-[10.5px] text-white/65">
                {isRtl
                  ? 'پخش زنده ایستگاه‌های لوفی (در صورت قطع بودن شبکه، سینث آفلاین خودکار پخش می‌شود):'
                  : 'Live free lofi streams (auto-falls back to local synth if blocked):'}
              </p>
              <div className="space-y-1.5">
                {LOFI_STATIONS.map((st, i) => {
                  const active = i === stationIdx;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        osAudio.unlockAndBoot();
                        setStationIdx(i);
                        setRadioActive(true);
                      }}
                      className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between border-2 border-[#0D0B18] px-2.5 py-2 text-start text-xs ${
                        active ? 'bg-[#14B8A6] font-semibold text-[#0D0B18]' : 'bg-[#0E0B1A] text-white/85 hover:bg-[#1E1A33]'
                      }`}
                    >
                      <span>{isRtl ? st.nameFa : st.name}</span>
                      <span className="font-mono text-[9.5px] opacity-75">{st.genre}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 border-t border-white/10 pt-2.5">
                <p className="mb-1.5 text-[10px] text-white/50">
                  {isRtl ? 'سایت‌های لوفی محبوب:' : 'More lofi web players:'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {EXTERNAL_LOFI_SITES.map((site) => (
                    <a
                      key={site.url}
                      href={site.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 border border-white/15 bg-[#0E0B1A] px-2 py-1 text-[10.5px] text-[#FDE68A] hover:border-[#F59E0B]"
                    >
                      <span>{site.name}</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Room Quick Menu Popover */}
      {menuOpen && !embedded && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="absolute bottom-15 start-3 z-30 w-56 overflow-hidden border-2 border-[#0D0B18] bg-[#120F1F]/95 p-1.5 text-white shadow-[4px_4px_0_rgba(10,8,22,0.85)]"
        >
          {[
            onSwitchWorkspace && { label: isRtl ? 'بازگشت به میزکار ۱' : 'Back to Desk 01', Icon: LampDesk, fn: onSwitchWorkspace },
            onOpenRecruiter && { label: isRtl ? 'حالت استخدام' : 'Recruiter Mode', Icon: Briefcase, fn: onOpenRecruiter },
            onOpenApp && { label: isRtl ? 'آزمایشگاه آمار و ML' : 'Stats & ML Arcade', Icon: Gamepad2, fn: () => onOpenApp('arcade') },
            onOpenApp && { label: isRtl ? 'ترمینال سیستم' : 'Terminal CLI', Icon: Terminal, fn: () => onOpenApp('terminal') },
            onOpenSecrets && { label: isRtl ? 'پوشه مخفی secrets/' : 'Open secrets/', Icon: KeyRound, fn: onOpenSecrets },
          ]
            .filter(Boolean)
            .map((item) => {
              const { label, Icon, fn } = item as { label: string; Icon: typeof LampDesk; fn: () => void };
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    fn();
                  }}
                  className="flex min-h-[40px] w-full cursor-pointer items-center gap-2.5 px-2.5 py-2 text-start text-xs font-medium text-white/90 hover:bg-white/12"
                >
                  <Icon className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>{label}</span>
                </button>
              );
            })}
        </div>
      )}

      {/* Responsive 512px Pixel Bottom Lofi & Media Bar */}
      <footer
        className={`absolute inset-x-0 bottom-0 z-20 flex items-center justify-between border-t-2 border-[#0D0B18] bg-[#0B0914]/94 px-2.5 text-white/92 sm:px-4 ${
          embedded ? 'h-12' : 'h-14'
        }`}
      >
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {!embedded && (
            <button
              type="button"
              onClick={() => {
                osAudio.menuBloom();
                setMenuOpen((o) => !o);
              }}
              aria-label="Open study room menu"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center hover:bg-white/12"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTool((t) => (t === 'radio' ? null : 'radio'))}
            title={isRtl ? 'انتخاب ایستگاه لوفی' : 'Select lofi radio station'}
            className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-2 font-pixel text-[9px] ${
              radioActive ? 'bg-[#14B8A6] text-[#0D0B18]' : 'bg-white/8 text-[#FDE68A]'
            }`}
          >
            <Radio className="h-3.5 w-3.5" />
            <span className="hidden max-w-[115px] truncate sm:inline">
              {radioActive ? activeStation.name : isRtl ? 'لوفی' : 'LOFI'}
            </span>
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                if (radioActive) setStationIdx((i) => (i - 1 + LOFI_STATIONS.length) % LOFI_STATIONS.length);
                else onSelectTrack((trackIdx - 1 + MINI_PROJECTS.length) % MINI_PROJECTS.length);
              }}
              aria-label="Previous"
              className="inline-flex h-9 w-8 cursor-pointer items-center justify-center hover:bg-white/12"
            >
              <SkipBack className="h-3.5 w-3.5 fill-current" />
            </button>
            <button
              type="button"
              onClick={toggleMainPlay}
              aria-label={isAudioPlaying ? 'Pause' : 'Play live lofi'}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[#0D0B18] bg-[#FDE68A] text-[#0B0914] transition-transform hover:scale-105"
            >
              {isAudioPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ms-0.5 h-4 w-4 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (radioActive) setStationIdx((i) => (i + 1) % LOFI_STATIONS.length);
                else onSelectTrack((trackIdx + 1) % MINI_PROJECTS.length);
              }}
              aria-label="Next"
              className="inline-flex h-9 w-8 cursor-pointer items-center justify-center hover:bg-white/12"
            >
              <SkipForward className="h-3.5 w-3.5 fill-current" />
            </button>
          </div>

          {!embedded && (
            <button
              type="button"
              onClick={() => onPlayPodcast(trackIdx)}
              title={isRtl ? 'پادکست کوتاه پروژه' : 'Narrate project episode'}
              className="hidden cursor-pointer items-center gap-1 border border-white/15 bg-white/8 px-2.5 py-1.5 text-[10.5px] font-medium whitespace-nowrap hover:bg-white/15 md:inline-flex"
            >
              <Mic className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>{isRtl ? activeTrack.titleFa : activeTrack.title}</span>
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleAmbientRain}
            title={isRtl ? 'صدای باران زمستانی' : 'Ambient rain'}
            aria-label="Toggle ambient rain"
            className={`inline-flex h-9 cursor-pointer items-center gap-1 border border-white/15 px-2 text-[10px] font-medium ${
              ambientRain ? 'bg-[#14B8A6] text-[#0D0B18]' : 'text-white/80 hover:bg-white/12'
            }`}
          >
            <CloudRain className="h-4 w-4" />
            <span className="hidden sm:inline">{isRtl ? 'باران' : 'Rain'}</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title={embedded ? (isRtl ? 'باز کردن تمام‌صفحه' : 'Open full room') : isFullscreen ? (isRtl ? 'خروج از تمام‌صفحه' : 'Exit fullscreen') : isRtl ? 'تمام‌صفحه' : 'Fullscreen'}
            aria-label="Toggle fullscreen"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-white/85 hover:bg-white/12"
          >
            {isFullscreen && !embedded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </footer>
    </div>
  );
}
