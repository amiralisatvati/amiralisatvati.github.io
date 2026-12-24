import {
  ArrowUpRight,
  Briefcase,
  Clock,
  Columns,
  Disc3,
  Gamepad2,
  Github,
  Globe,
  KeyRound,
  LayoutGrid,
  Linkedin,
  Minimize2,
  MoonStar,
  Palette,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  StickyNote,
  Terminal,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { BUNDLED_IMAGES } from './assets/assetUrls';
import { MINI_PROJECTS, RESUME_SUMMARY } from './concepts/data';
import { AppIcon, AppIconId } from './os/AppIcons';
import { ArcadeWindow } from './os/ArcadeWindow';
import { osAudio } from './os/audioEngine';
import { BrowserWindow } from './os/BrowserWindow';
import { BootSequence } from './os/BootSequence';
import { ChatWindow } from './os/ChatWindow';
import { CommandPalette, PaletteAction } from './os/CommandPalette';
import { CompanionCat } from './os/CompanionCat';
import { ControlCenter } from './os/ControlCenter';
import { CredentialsWindow } from './os/CredentialsWindow';
import {
  AirQualitySummary,
  describeAqi,
  describeWeatherCode,
  fetchMashhadAirQuality,
  fetchMashhadWeather,
  WeatherSummary,
} from './os/liveApis';
import { LiveDataTab, LiveDataWindow } from './os/LiveDataWindow';
import {
  DayTimeMode,
  PixelSkyCanvas,
  resolveIsNight,
  resolveSeason,
  SeasonMode,
} from './os/PixelSkyCanvas';
import { ProjectsExplorerWindow } from './os/ProjectsExplorerWindow';
import { RecruiterView } from './os/RecruiterView';
import { SecretsWindow } from './os/SecretsWindow';
import { StudyRoom } from './os/StudyRoom';
import { TapeDeckWindow } from './os/TapeDeckWindow';
import { TerminalWindow } from './os/TerminalWindow';
import { WelcomeModal } from './os/WelcomeModal';
import { getSnapRect, SnapZone, WindowFrame } from './os/WindowFrame';

type WinId = AppIconId;

interface WinState {
  id: WinId;
  title: string;
  barColor: string;
  darkText?: boolean;
  allowMaximize?: boolean;
  maximized?: boolean;
  snapZone?: SnapZone;
  workspace: 1 | 2;
  x: number;
  y: number;
  width: number;
  open: boolean;
  minimized: boolean;
  z: number;
}

interface IconPos {
  x: number;
  y: number;
  rot: number;
}

interface StickyItem {
  id: string;
  x: number;
  y: number;
  rot: number;
  color: string;
  text: string;
  isDefault?: boolean;
}

interface SparkleBurst {
  id: number;
  x: number;
  y: number;
  color: string;
}

interface WallpaperOption {
  id: string;
  name: string;
  nameFa: string;
  dark: boolean;
  bg: string;
  live?: boolean;
  image?: string;
  pattern?: string;
  size?: string;
}

const WALLPAPERS: WallpaperOption[] = [
  {
    id: 'live-sky-256',
    name: '512px Live Sky',
    nameFa: 'آسمان زنده ۵۱۲',
    dark: true,
    bg: '#090D22',
    live: true,
  },
  {
    id: 'pixel-study',
    name: '512px Study',
    nameFa: 'اتاق ۵۱۲',
    dark: true,
    bg: '#161326',
    image: BUNDLED_IMAGES.studyNight,
  },
  {
    id: 'studio-dark',
    name: 'Studio Teal',
    nameFa: 'استودیو شب',
    dark: true,
    bg: '#0E1C1D',
    image: BUNDLED_IMAGES.wallpaperStudio,
  },
  {
    id: 'studio-day',
    name: 'Warm Daylight',
    nameFa: 'نور روز',
    dark: false,
    bg: '#F3EFE6',
    image: BUNDLED_IMAGES.wallpaperDaylight,
  },
  {
    id: 'blueprint',
    name: 'Blueprint Grid',
    nameFa: 'بلوپرینت',
    dark: true,
    bg: '#112E33',
    pattern:
      'linear-gradient(to right, rgba(243,240,232,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,240,232,0.06) 1px, transparent 1px)',
    size: '34px 34px',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Dots',
    nameFa: 'شب ذغالی',
    dark: true,
    bg: '#11141B',
    pattern: 'radial-gradient(rgba(245,158,11,0.12) 1px, transparent 1px)',
    size: '28px 28px',
  },
];

const DESKTOP_APPS: Array<{ id: WinId; label: string; labelFa: string }> = [
  { id: 'web', label: 'amirali.web', labelFa: 'وب‌سایت من' },
  { id: 'projects', label: 'projects', labelFa: 'پروژه‌ها' },
  { id: 'data', label: 'data.app', labelFa: 'داده زنده' },
  { id: 'chat', label: 'chat.app', labelFa: 'چت' },
  { id: 'terminal', label: 'terminal', labelFa: 'ترمینال' },
  { id: 'credentials', label: 'credentials', labelFa: 'مدارکم' },
  { id: 'arcade', label: 'stats.ml', labelFa: 'آمار و ML' },
  { id: 'deck', label: 'podcast.deck', labelFa: 'پادکست' },
  { id: 'about', label: 'amirali.txt', labelFa: 'درباره من' },
  { id: 'contact', label: 'contact.app', labelFa: 'ارتباط' },
];

const WIN_TITLES: Record<WinId, { en: string; fa: string }> = {
  web: { en: 'amirali.web — personal site', fa: 'amirali.web — وب‌سایت من' },
  projects: { en: '~/projects — GitHub & Live Work', fa: '~/projects — پروژه‌های گیت‌هاب' },
  data: { en: 'data.app — World Bank · GitHub · Weather', fa: 'data.app — داده زنده: بانک جهانی، گیت‌هاب، مشهد' },
  chat: { en: 'chat.app — Portfolio Guide', fa: 'chat.app — چت راهنمای پورتفولیو' },
  terminal: { en: 'terminal.app — amirali@os', fa: 'terminal.app — ترمینال' },
  deck: { en: 'podcast.deck — Project Episodes', fa: 'podcast.deck — پادکست پروژه‌ها' },
  credentials: { en: 'credentials/ — 19 Verified', fa: 'credentials/ — ۱۹ مدرک تأییدشده' },
  arcade: { en: 'stats.ml — Games Lab', fa: 'stats.ml — آزمایشگاه آمار و ML' },
  about: { en: 'amirali.txt — Short CV', fa: 'amirali.txt — خلاصه رزومه' },
  contact: { en: 'contact.app — Links', fa: 'contact.app — راه‌های ارتباط' },
};

// Neat, straight, aligned grid by default — still freely draggable anywhere!
function getTidyIconPositions(): Record<WinId, IconPos> {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const cols = vw < 560 ? 3 : vw < 900 ? 4 : 2;
  const out = {} as Record<WinId, IconPos>;
  DESKTOP_APPS.forEach((app, idx) => {
    const col = vw < 900 ? idx % cols : Math.floor(idx / 5);
    const row = vw < 900 ? Math.floor(idx / cols) : idx % 5;
    out[app.id] = { x: 24 + col * 104, y: 56 + row * 98, rot: 0 };
  });
  return out;
}

function getScatteredIconPositions(): Record<WinId, IconPos> {
  return getTidyIconPositions();
}

function getDefaultWindows(): Record<WinId, WinState> {
  const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const isCompact = w < 900;
  const webW = Math.min(760, Math.max(320, w - 360));

  return {
    web: {
      id: 'web',
      title: 'amirali.web — personal site',
      barColor: '#0F766E',
      allowMaximize: true,
      maximized: false,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 10 : 148,
      y: isCompact ? 44 : 56,
      width: isCompact ? w - 20 : webW,
      open: false,
      minimized: false,
      z: 17,
    },
    projects: {
      id: 'projects',
      title: '~/projects — Folder Explorer',
      barColor: '#2563EB',
      allowMaximize: true,
      maximized: false,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 12 : 196,
      y: isCompact ? 54 : 88,
      width: Math.min(640, w - 32),
      open: false,
      minimized: false,
      z: 16,
    },
    data: {
      id: 'data',
      title: 'data.app — Live Public APIs',
      barColor: '#0F766E',
      allowMaximize: true,
      maximized: false,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 12 : 184,
      y: isCompact ? 48 : 66,
      width: Math.min(680, w - 28),
      open: false,
      minimized: false,
      z: 19,
    },
    chat: {
      id: 'chat',
      title: 'chat.app — Portfolio Guide',
      barColor: '#0F766E',
      allowMaximize: true,
      maximized: false,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 12 : Math.max(120, w - 470),
      y: isCompact ? 52 : 68,
      width: Math.min(440, w - 28),
      open: false,
      minimized: false,
      z: 18,
    },
    terminal: {
      id: 'terminal',
      title: 'terminal.app — amirali@os',
      barColor: '#16A34A',
      allowMaximize: true,
      maximized: false,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 12 : 240,
      y: isCompact ? 56 : 96,
      width: Math.min(600, w - 28),
      open: false,
      minimized: false,
      z: 15,
    },
    deck: {
      id: 'deck',
      title: 'podcast.deck — Project Episodes',
      barColor: '#F59E0B',
      darkText: true,
      allowMaximize: true,
      maximized: false,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 12 : Math.max(24, w - 372),
      y: isCompact ? 62 : 70,
      width: Math.min(344, w - 24),
      open: false,
      minimized: false,
      z: 14,
    },
    credentials: {
      id: 'credentials',
      title: 'credentials/ — Archive',
      barColor: '#E8795A',
      darkText: true,
      allowMaximize: true,
      maximized: false,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 12 : 220,
      y: isCompact ? 60 : 96,
      width: Math.min(600, w - 32),
      open: false,
      minimized: false,
      z: 13,
    },
    arcade: {
      id: 'arcade',
      title: 'stats.ml — Games Lab',
      barColor: '#7C3AED',
      allowMaximize: true,
      maximized: false,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 12 : 220,
      y: isCompact ? 56 : 86,
      width: Math.min(540, w - 28),
      open: false,
      minimized: false,
      z: 12,
    },
    about: {
      id: 'about',
      title: 'amirali.txt',
      barColor: '#111318',
      allowMaximize: true,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 14 : 210,
      y: isCompact ? 72 : 130,
      width: 350,
      open: false,
      minimized: false,
      z: 11,
    },
    contact: {
      id: 'contact',
      title: 'contact.app',
      barColor: '#0F766E',
      allowMaximize: true,
      snapZone: null,
      workspace: 1,
      x: isCompact ? 16 : 290,
      y: isCompact ? 80 : 148,
      width: 340,
      open: false,
      minimized: false,
      z: 10,
    },
  };
}

function getMashhadNow() {
  const now = new Date();
  return {
    time: now.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Tehran',
      hour: '2-digit',
      minute: '2-digit',
    }),
    dateEn: now.toLocaleDateString('en-US', {
      timeZone: 'Asia/Tehran',
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }),
    dateFa: now.toLocaleDateString('fa-IR', {
      timeZone: 'Asia/Tehran',
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }),
  };
}

const DOODLES = [
  { glyph: 'μ', left: '46%', top: '18%', rot: -12, delay: '0s' },
  { glyph: 'σ', left: '62%', top: '34%', rot: 14, delay: '1.2s' },
  { glyph: '∑', left: '54%', top: '58%', rot: -8, delay: '2.1s' },
  { glyph: 'π', left: '72%', top: '62%', rot: 9, delay: '0.7s' },
  { glyph: '✦', left: '40%', top: '42%', rot: 0, delay: '1.8s' },
  { glyph: 'β', left: '78%', top: '48%', rot: -14, delay: '2.7s' },
];

export default function App() {
  const sparkleIdRef = useRef(1);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [locale, setLocale] = useState<'en' | 'fa'>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('amirali_locale') : null;
    return saved === 'en' ? 'en' : 'fa';
  });
  const [wallIdx, setWallIdx] = useState<number>(() => {
    const saved = typeof window !== 'undefined' ? Number(window.localStorage.getItem('amirali_wall') || 0) : 0;
    return Number.isInteger(saved) && saved >= 0 && saved < WALLPAPERS.length ? saved : 0;
  });
  const [glassBlur, setGlassBlur] = useState<number>(() => {
    const saved = typeof window !== 'undefined' ? Number(window.localStorage.getItem('amirali_glass_blur') || 14) : 14;
    return Number.isFinite(saved) && saved >= 0 && saved <= 24 ? saved : 14;
  });
  const [iconPositions, setIconPositions] = useState<Record<WinId, IconPos>>(() => {
    try {
      const saved = window.localStorage.getItem('amirali_icon_pos');
      if (saved) {
        const parsed = JSON.parse(saved) as Record<WinId, IconPos>;
        if (parsed.web && parsed.terminal) {
          // Keep user's custom dragged positions while straightening every icon to 0deg!
          const straight = {} as Record<WinId, IconPos>;
          DESKTOP_APPS.forEach((app) => {
            const p = parsed[app.id];
            straight[app.id] = p
              ? { x: p.x, y: p.y, rot: 0 }
              : getTidyIconPositions()[app.id];
          });
          return straight;
        }
      }
    } catch {
      // Fallback to neat straight grid
    }
    return getTidyIconPositions();
  });
  const [iconDrag, setIconDrag] = useState<{
    id: WinId;
    ox: number;
    oy: number;
    sx: number;
    sy: number;
    moved: boolean;
  } | null>(null);

  const [workspace, setWorkspace] = useState<1 | 2>(1);
  const [accentColor, setAccentColor] = useState<string>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('amirali_accent') : null;
    return saved || '#0F766E';
  });
  const [showCompanion, setShowCompanion] = useState<boolean>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('amirali_show_companion') : null;
    return saved !== '0';
  });
  const [seasonMode, setSeasonMode] = useState<SeasonMode>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('amirali_season') : null;
    return saved === 'spring' || saved === 'summer' || saved === 'autumn' || saved === 'winter' ? saved : 'auto';
  });
  const [dayTimeMode, setDayTimeMode] = useState<DayTimeMode>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('amirali_daytime') : null;
    return saved === 'day' || saved === 'night' ? saved : 'auto';
  });
  const [idlePreviewNonce, setIdlePreviewNonce] = useState(0);
  const [catPets, setCatPets] = useState<number>(() => {
    const saved = typeof window !== 'undefined' ? Number(window.localStorage.getItem('amirali_cat_pets') || 0) : 0;
    return Number.isFinite(saved) && saved >= 0 ? saved : 0;
  });
  const [recentApps, setRecentApps] = useState<WinId[]>(() => {
    try {
      const raw = window.localStorage.getItem('amirali_recent');
      if (raw) return JSON.parse(raw) as WinId[];
    } catch {
      // Fallback
    }
    return [];
  });
  const [wins, setWins] = useState<Record<WinId, WinState>>(getDefaultWindows);
  const [topZ, setTopZ] = useState(20);
  const [selectedIcon, setSelectedIcon] = useState<WinId | null>(null);
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ambientRain, setAmbientRain] = useState(false);
  const [autoPodcastNonce, setAutoPodcastNonce] = useState(0);
  const [muted, setMuted] = useState(false);
  const [masterVolume, setMasterVolume] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem('amirali_master_volume');
      if (saved === null) return 78;
      const value = Number(saved);
      return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 78;
    } catch {
      return 78;
    }
  });
  const [startOpen, setStartOpen] = useState(false);
  const [controlOpen, setControlOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [bootComplete, setBootComplete] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('amirali_welcome_dismissed') !== '1';
    } catch {
      return false;
    }
  });
  const [recruiterWin, setRecruiterWin] = useState({ open: false, x: 180, y: 74, z: 22 });
  const [secretsWin, setSecretsWin] = useState({ open: false, x: 260, y: 120, z: 21 });
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);
  const [deepLinkProject, setDeepLinkProject] = useState<string | null>(null);
  const [snapPreview, setSnapPreview] = useState<SnapZone>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [sparkles, setSparkles] = useState<SparkleBurst[]>([]);
  const [stickies, setStickies] = useState<StickyItem[]>(() => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1280;
    if (w < 760) return [];
    const initLocale = typeof window !== 'undefined' && window.localStorage.getItem('amirali_locale') === 'en' ? 'en' : 'fa';
    return [
      {
        id: 's-welcome',
        x: Math.min(w - 300, Math.max(420, Math.round(w * 0.45))),
        y: Math.round((typeof window !== 'undefined' ? window.innerHeight : 720) * 0.56),
        rot: -3.5,
        color: '#FDE68A',
        isDefault: true,
        text:
          initLocale === 'fa'
            ? 'در حال یادگیری: R · Python · ML\nسر بزن به اتاق مطالعه شب (میز ۲) ♥'
            : 'Learning: R · Python · ML\nVisit Night Study Room (Desk 02) ♥',
      },
    ];
  });
  const [stickyDrag, setStickyDrag] = useState<{ id: string; ox: number; oy: number } | null>(null);
  const [marquee, setMarquee] = useState<{ sx: number; sy: number; ex: number; ey: number } | null>(null);
  const [nowInfo, setNowInfo] = useState(getMashhadNow);
  const [liveDataTab, setLiveDataTab] = useState<LiveDataTab>('wb');
  const [mashhadWeather, setMashhadWeather] = useState<WeatherSummary | null>(null);
  const [mashhadAir, setMashhadAir] = useState<AirQualitySummary | null>(null);

  const isRtl = locale === 'fa';
  const activeTrack = MINI_PROJECTS[trackIdx];
  const wallpaper = WALLPAPERS[wallIdx];
  const effectiveSeason = resolveSeason(seasonMode);
  const effectiveIsNight = resolveIsNight(dayTimeMode);
  const isDark = wallpaper.live ? effectiveIsNight : wallpaper.dark;

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  const popSparkle = (x: number, y: number, color = '#FBBF24') => {
    const id = ++sparkleIdRef.current;
    setSparkles((prev) => [...prev.slice(-6), { id, x, y, color }]);
    window.setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => s.id !== id));
    }, 650);
  };

  useEffect(() => {
    window.localStorage.setItem('amirali_locale', locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'fa' ? 'rtl' : 'ltr';
    document.title =
      locale === 'fa'
        ? 'AMIRALI.OS — سیستم‌عامل پیکسلی و پورتفولیوی آمار'
        : 'AMIRALI.OS — Pixel Statistics & Data Science OS';
    setStickies((prev) =>
      prev.map((s) =>
        s.isDefault
          ? {
              ...s,
              text:
                locale === 'fa'
                  ? 'در حال یادگیری: R · Python · ML\nسر بزن به اتاق مطالعه شب (میز ۲) ♥'
                  : 'Learning: R · Python · ML\nVisit Night Study Room (Desk 02) ♥',
            }
          : s
      )
    );
  }, [locale]);

  useEffect(() => {
    osAudio.setMasterVolume(masterVolume / 100);
    window.localStorage.setItem('amirali_master_volume', String(masterVolume));
  }, [masterVolume]);

  useEffect(() => {
    window.localStorage.setItem('amirali_wall', String(wallIdx));
  }, [wallIdx]);

  useEffect(() => {
    window.localStorage.setItem('amirali_glass_blur', String(glassBlur));
  }, [glassBlur]);

  useEffect(() => {
    try {
      window.localStorage.setItem('amirali_icon_pos', JSON.stringify(iconPositions));
    } catch {
      // Ignore storage error
    }
  }, [iconPositions]);

  useEffect(() => {
    window.localStorage.setItem('amirali_accent', accentColor);
  }, [accentColor]);

  useEffect(() => {
    window.localStorage.setItem('amirali_show_companion', showCompanion ? '1' : '0');
  }, [showCompanion]);

  useEffect(() => {
    window.localStorage.setItem('amirali_season', seasonMode);
  }, [seasonMode]);

  useEffect(() => {
    window.localStorage.setItem('amirali_daytime', dayTimeMode);
  }, [dayTimeMode]);

  useEffect(() => {
    window.localStorage.setItem('amirali_cat_pets', String(catPets));
  }, [catPets]);

  useEffect(() => {
    try {
      window.localStorage.setItem('amirali_recent', JSON.stringify(recentApps));
    } catch {
      // Ignore
    }
  }, [recentApps]);

  useEffect(() => {
    const t = window.setInterval(() => setNowInfo(getMashhadNow()), 15000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    let active = true;
    fetchMashhadWeather(false)
      .then((res) => {
        if (active) setMashhadWeather(res);
      })
      .catch(() => {
        // Silent graceful fallback if offline
      });
    fetchMashhadAirQuality(false)
      .then((res) => {
        if (active) setMashhadAir(res);
      })
      .catch(() => {
        // Silent graceful fallback if offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(
    () => () => {
      osAudio.stopGroove();
      osAudio.stopAmbientRain();
    },
    []
  );

  useEffect(() => {
    osAudio.setMuted(muted);
    if (playing && !muted) osAudio.startGroove(trackIdx);
    else osAudio.stopGroove();
    if (ambientRain && !muted) osAudio.startAmbientRain();
    else osAudio.stopAmbientRain();
  }, [playing, trackIdx, muted, ambientRain]);

  const toggleAmbientRain = () => {
    osAudio.unlockAndBoot();
    setAmbientRain((prev) => {
      const next = !prev;
      if (next && muted) setMuted(false);
      notify(next ? (isRtl ? 'صدای باران زمستانی روشن شد' : 'Winter rain audio on') : isRtl ? 'صدای باران قطع شد' : 'Rain audio off');
      return next;
    });
  };

  const handlePetCat = () => {
    setCatPets((c) => c + 1);
  };

  const openRecruiter = () => {
    osAudio.unlockAndBoot();
    osAudio.windowOpen();
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setRecruiterWin((prev) => ({
      ...prev,
      open: true,
      x: Math.max(12, Math.min(window.innerWidth - 520, prev.x)),
      z: nextZ,
    }));
    setStartOpen(false);
    setControlOpen(false);
    setCtxMenu(null);
  };

  const openSecrets = () => {
    osAudio.unlockAndBoot();
    osAudio.sparkle();
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setSecretsWin((prev) => ({
      ...prev,
      open: true,
      x: Math.max(12, Math.min(window.innerWidth - 380, prev.x)),
      z: nextZ,
    }));
    setStartOpen(false);
    setControlOpen(false);
    setCtxMenu(null);
  };

  const dismissWelcome = (dontShowAgain: boolean) => {
    if (dontShowAgain) {
      try {
        window.localStorage.setItem('amirali_welcome_dismissed', '1');
      } catch {
        // Ignore
      }
    }
    setWelcomeOpen(false);
  };

  const switchWorkspace = (ws: 1 | 2) => {
    osAudio.unlockAndBoot();
    osAudio.blip(ws === 1 ? 560 : 680);
    setWorkspace(ws);
    setStartOpen(false);
    setCtxMenu(null);
    notify(
      ws === 2
        ? isRtl ? 'اتاق مطالعه شبانه (میز ۲)' : 'Desk 02 — Cozy Study Room'
        : isRtl ? 'میزکار حرفه‌ای (میز ۱)' : 'Desk 01 — Workspace'
    );
  };

  const openWindowsAll = (Object.values(wins) as WinState[]).filter((w) => w.open);
  const visibleWindows = openWindowsAll.filter((w) => !w.minimized && w.workspace === workspace);
  const activeWin = visibleWindows.sort((a, b) => b.z - a.z)[0] ?? null;

  const focusWin = (id: WinId) => {
    osAudio.unlockAndBoot();
    setRecentApps((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 4));
    setWins((prev) => {
      const wasClosed = !prev[id].open || prev[id].minimized;
      if (wasClosed) osAudio.windowOpen();
      const nextZ = topZ + 1;
      setTopZ(nextZ);
      return {
        ...prev,
        [id]: { ...prev[id], open: true, minimized: false, workspace, z: nextZ },
      };
    });
    setStartOpen(false);
    setControlOpen(false);
    setCtxMenu(null);
  };

  const snapWin = (id: string, zone: SnapZone) => {
    const wid = id as WinId;
    setWins((prev) => ({
      ...prev,
      [wid]: { ...prev[wid], snapZone: zone, maximized: zone === 'maximize' },
    }));
    if (zone) notify(isRtl ? `چیدمان: ${zone}` : `Snapped: ${zone}`);
  };

  const toggleMaximize = (id: string) => {
    const wid = id as WinId;
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWins((prev) => {
      const isTiled = prev[wid].maximized || prev[wid].snapZone !== null;
      return {
        ...prev,
        [wid]: {
          ...prev[wid],
          maximized: !isTiled,
          snapZone: isTiled ? null : 'maximize',
          open: true,
          minimized: false,
          z: nextZ,
        },
      };
    });
  };

  const tileVisibleWindows = () => {
    const vis = (Object.values(wins) as WinState[]).filter(
      (w) => w.open && !w.minimized && w.workspace === workspace
    );
    if (vis.length === 0) {
      notify(isRtl ? 'پنجره بازی نیست!' : 'Open a window first to tile');
      return;
    }
    const zones: SnapZone[] =
      vis.length === 1
        ? ['maximize']
        : vis.length === 2
          ? ['left', 'right']
          : vis.length === 3
            ? ['left', 'top-right', 'bottom-right']
            : ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

    osAudio.snap();
    setWins((prev) => {
      const next = { ...prev };
      vis.slice(0, 4).forEach((w, idx) => {
        const z = zones[idx];
        next[w.id] = { ...next[w.id], snapZone: z, maximized: z === 'maximize' };
      });
      return next;
    });
    notify(isRtl ? 'پنجره‌ها مرتب شدند' : 'Windows tiled');
  };

  const scatterIconsRandomly = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const next = {} as Record<WinId, IconPos>;
    DESKTOP_APPS.forEach((app) => {
      next[app.id] = {
        x: Math.round(28 + Math.random() * Math.max(120, vw - 220)),
        y: Math.round(58 + Math.random() * Math.max(140, vh - 210)),
        rot: 0,
      };
    });
    setIconPositions(next);
    osAudio.sparkle();
    notify(isRtl ? 'آیکون‌ها جابه‌جا شدند' : 'Icons rearranged!');
  };

  const tidyIcons = () => {
    setIconPositions(getTidyIconPositions());
    osAudio.snap();
    notify(isRtl ? 'آیکون‌ها مرتب شدند' : 'Icons tidied');
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        osAudio.unlockAndBoot();
        osAudio.menuBloom();
        setStartOpen(false);
        setPaletteOpen((p) => !p);
      } else if (e.key === 'Escape') {
        if (paletteOpen || ctxMenu || startOpen || controlOpen) {
          setPaletteOpen(false);
          setCtxMenu(null);
          setStartOpen(false);
          setControlOpen(false);
        } else if (recruiterWin.open && recruiterWin.z >= (activeWin?.z ?? 0) && recruiterWin.z >= (secretsWin.open ? secretsWin.z : 0)) {
          setRecruiterWin((prev) => ({ ...prev, open: false }));
        } else if (secretsWin.open && secretsWin.z >= (activeWin?.z ?? 0)) {
          setSecretsWin((prev) => ({ ...prev, open: false }));
        } else if (activeWin) {
          osAudio.windowClose();
          closeWin(activeWin.id);
        }
      } else if (e.altKey && activeWin) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          osAudio.snap();
          snapWin(activeWin.id, 'left');
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          osAudio.snap();
          snapWin(activeWin.id, 'right');
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          osAudio.snap();
          snapWin(activeWin.id, 'maximize');
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          osAudio.blip(480);
          snapWin(activeWin.id, null);
        }
      } else if (
        e.key.toLowerCase() === 'm' &&
        (e.target as HTMLElement)?.tagName !== 'INPUT' &&
        (e.target as HTMLElement)?.tagName !== 'TEXTAREA'
      ) {
        setMuted((m) => !m);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const toggleFromDock = (id: WinId) => {
    osAudio.unlockAndBoot();
    const w = wins[id];
    if (!w.open || w.minimized || w.workspace !== workspace) {
      focusWin(id);
    } else if (activeWin?.id === id) {
      osAudio.windowMinimize();
      setWins((prev) => ({ ...prev, [id]: { ...prev[id], minimized: true } }));
    } else {
      osAudio.blip(640);
      focusWin(id);
    }
    setStartOpen(false);
  };

  const showDesktop = () => {
    osAudio.windowMinimize();
    setStartOpen(false);
    setCtxMenu(null);
    setWins((prev) => {
      const next = { ...prev };
      (Object.keys(next) as WinId[]).forEach((k) => {
        if (next[k].open && next[k].workspace === workspace) {
          next[k] = { ...next[k], minimized: true };
        }
      });
      return next;
    });
  };

  const moveWin = (id: string, x: number, y: number) => {
    const wid = id as WinId;
    setWins((prev) => ({ ...prev, [wid]: { ...prev[wid], x, y } }));
  };

  const minimizeWin = (id: string) => {
    const wid = id as WinId;
    setWins((prev) => ({ ...prev, [wid]: { ...prev[wid], minimized: true } }));
  };

  const closeWin = (id: string) => {
    const wid = id as WinId;
    setWins((prev) => ({
      ...prev,
      [wid]: { ...prev[wid], open: false, maximized: false, snapZone: null },
    }));
  };

  const playProjectPodcast = (index: number) => {
    setTrackIdx(index);
    setAutoPodcastNonce((n) => n + 1);
    focusWin('deck');
    osAudio.chirp();
  };

  const openProjectsFolder = (projectId?: string) => {
    setDeepLinkProject(projectId ?? null);
    focusWin('projects');
  };

  const addSticky = (x = 240 + Math.random() * 200, y = 160 + Math.random() * 140) => {
    const colors = ['#FDE68A', '#F9B49D', '#9FE2D5', '#E9D5FF'];
    setStickies((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}`,
        x: Math.min(x, window.innerWidth - 220),
        y: Math.min(y, window.innerHeight - 160),
        rot: Number(((Math.random() - 0.5) * 7).toFixed(1)),
        color: colors[prev.length % colors.length],
        text: isRtl ? 'یادداشت جدید...' : 'New note...',
      },
    ]);
    osAudio.sparkle();
  };

  const setWallpaper = (index: number) => {
    osAudio.unlockAndBoot();
    osAudio.wallpaperSwoosh();
    const nextIdx = index % WALLPAPERS.length;
    setWallIdx(nextIdx);
    notify(isRtl ? `والپیپر: ${WALLPAPERS[nextIdx].nameFa}` : WALLPAPERS[nextIdx].name);
  };

  const cycleWallpaper = () => setWallpaper((wallIdx + 1) % WALLPAPERS.length);

  const resetLayout = () => {
    osAudio.chirp();
    setDeepLinkProject(null);
    setWins(getDefaultWindows());
    setIconPositions(getScatteredIconPositions());
    setSelectedIcon(null);
    setStartOpen(false);
    setWorkspace(1);
    notify(isRtl ? 'دسکتاپ بازنشانی شد' : 'Desktop reset');
  };

  const onDesktopPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    osAudio.unlockAndBoot();
    if (e.target !== e.currentTarget) return;
    setCtxMenu(null);
    setStartOpen(false);
    setSelectedIcon(null);
    popSparkle(e.clientX, e.clientY, isDark ? '#FDA4AF' : '#0F766E');
    setMarquee({ sx: e.clientX, sy: e.clientY, ex: e.clientX, ey: e.clientY });
  };

  const onDesktopPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (iconDrag) {
      const moved =
        iconDrag.moved || Math.hypot(e.clientX - iconDrag.sx, e.clientY - iconDrag.sy) > 5;
      if (moved !== iconDrag.moved) {
        setIconDrag((d) => (d ? { ...d, moved: true } : null));
      }
      if (moved) {
        const nx = Math.max(8, Math.min(window.innerWidth - 96, e.clientX - iconDrag.ox));
        const ny = Math.max(40, Math.min(window.innerHeight - 135, e.clientY - iconDrag.oy));
        setIconPositions((prev) => ({
          ...prev,
          [iconDrag.id]: { x: nx, y: ny, rot: 0 },
        }));
      }
      return;
    }
    if (stickyDrag) {
      setStickies((prev) =>
        prev.map((s) =>
          s.id === stickyDrag.id
            ? {
                ...s,
                x: Math.max(8, Math.min(window.innerWidth - 200, e.clientX - stickyDrag.ox)),
                y: Math.max(40, Math.min(window.innerHeight - 120, e.clientY - stickyDrag.oy)),
              }
            : s
        )
      );
      return;
    }
    if (marquee) {
      setMarquee((m) => (m ? { ...m, ex: e.clientX, ey: e.clientY } : null));
    }
  };

  const onDesktopPointerUp = () => {
    setIconDrag(null);
    setStickyDrag(null);
    setMarquee(null);
  };

  const paletteActions: PaletteAction[] = [
    { id: 'p-room', label: isRtl ? 'اتاق مطالعه شبانه (پومودورو، برف، گربه)' : 'Enter Cozy Study Room (Desk 02)', group: isRtl ? 'فضا' : 'Space', keywords: 'chill pulse room study night snow cat pomodoro todo اتاق مطالعه برف پومودورو', run: () => switchWorkspace(2) },
    { id: 'p-desk1', label: isRtl ? 'بازگشت به میزکار حرفه‌ای (میز ۱)' : 'Go to Workspace (Desk 01)', group: isRtl ? 'فضا' : 'Space', keywords: 'workspace desk 1 میزکار', run: () => switchWorkspace(1) },
    { id: 'p-rec', label: isRtl ? 'نمای استخدام و خلاصه رزومه' : 'Open Recruiter Mode & Short CV', group: isRtl ? 'شغلی' : 'Career', keywords: 'recruiter resume hire cv استخدام رزومه کارفرما', run: openRecruiter },
    { id: 'p-ctrl', label: isRtl ? 'مرکز کنترل سیستم' : 'Open Control Center', group: isRtl ? 'سیستم' : 'System', keywords: 'control settings theme blur rain accent تنظیمات کنترل تم صدا', run: () => setControlOpen(true) },
    { id: 'p-wel', label: isRtl ? 'راهنمای خوش‌آمدگویی (WELCOME.txt)' : 'Open Welcome Center (WELCOME.txt)', group: isRtl ? 'راهنما' : 'Guide', keywords: 'welcome guide help راهنما خوش آمد', run: () => setWelcomeOpen(true) },
    { id: 'p-sec', label: isRtl ? 'پوشه مخفی secrets/' : 'Open Hidden secrets/ Folder', group: isRtl ? 'مخفی' : 'Secret', keywords: 'secret easter egg hidden cat مخفی گربه راز', run: openSecrets },
    { id: 'p-term', label: isRtl ? 'باز کردن ترمینال (CLI)' : 'Open terminal.app (CLI)', group: isRtl ? 'ابزار' : 'Dev', keywords: 'cli shell command ترمینال خط فرمان', run: () => focusWin('terminal') },
    { id: 'p-chat', label: isRtl ? 'باز کردن چت راهنمای پورتفولیو' : 'Open chat.app (Portfolio Chat)', group: isRtl ? 'برنامه' : 'App', keywords: 'chat ask message چت گفتگو سوال پیام', run: () => focusWin('chat') },
    { id: 'p-web', label: isRtl ? 'باز کردن وب‌سایت من' : 'Open amirali.web', group: isRtl ? 'برنامه' : 'App', keywords: 'website portfolio وبسایت سایت', run: () => focusWin('web') },
    { id: 'p-data', label: isRtl ? 'داده زنده (بانک جهانی، گیت‌هاب، هوای مشهد)' : 'Open data.app (World Bank, GitHub, Weather)', group: isRtl ? 'داده' : 'Data', keywords: 'api world bank github weather mashhad live داده بانک جهانی هوا مشهد گیت هاب', run: () => { setLiveDataTab('wb'); focusWin('data'); } },
    { id: 'p-proj', label: isRtl ? 'باز کردن پوشه پروژه‌ها' : 'Open projects/ folders', group: isRtl ? 'برنامه' : 'App', keywords: 'projects github ml python r bi پروژه ها', run: () => openProjectsFolder() },
    { id: 'p-arc', label: isRtl ? 'باز کردن بازی‌های آمار و ML' : 'Open stats.ml (OLS, r, GD, K-Means)', group: 'ML', keywords: 'game arcade regression kmeans آمار بازی یادگیری ماشین', run: () => focusWin('arcade') },
    { id: 'p-deck', label: isRtl ? 'باز کردن پادکست پروژه‌ها' : 'Open podcast.deck (Episodes)', group: isRtl ? 'صدا' : 'Audio', keywords: 'podcast cassette music پادکست کاست موزیک', run: () => focusWin('deck') },
    { id: 'p-cred', label: isRtl ? 'باز کردن مدارک و گواهینامه‌ها' : 'Open credentials/ vault (19 verified)', group: isRtl ? 'برنامه' : 'App', keywords: 'certificates مدارک گواهی', run: () => focusWin('credentials') },
    { id: 'p-rain', label: isRtl ? 'روشن/خاموش کردن صدای باران' : 'Toggle Ambient Winter Rain', group: isRtl ? 'صدا' : 'Audio', keywords: 'rain sound ambient باران صدا', run: toggleAmbientRain },
    { id: 'p-scatter', label: isRtl ? 'پخش خلاقانه آیکون‌ها' : 'Scatter Desktop Icons Playfully', group: isRtl ? 'میزکار' : 'Desk', keywords: 'scatter پخش آیکون', run: scatterIconsRandomly },
    { id: 'p-tidy', label: isRtl ? 'مرتب کردن آیکون‌ها' : 'Tidy Icons Into Grid', group: isRtl ? 'میزکار' : 'Desk', keywords: 'tidy grid مرتب', run: tidyIcons },
    { id: 'p-tile', label: isRtl ? 'چیدمان پنجره‌های باز' : 'Tile Open Windows', group: isRtl ? 'میزکار' : 'Desk', keywords: 'tile snap چیدمان پنجره', run: tileVisibleWindows },
    { id: 'p-sticky', label: isRtl ? 'یادداشت جدید' : 'New Sticky Note', group: isRtl ? 'میزکار' : 'Desk', keywords: 'note sticky یادداشت', run: () => addSticky() },
    { id: 'p-wall', label: isRtl ? `تعویض والپیپر (${wallpaper.nameFa})` : `Switch Wallpaper (${wallpaper.name})`, group: isRtl ? 'میزکار' : 'Desk', keywords: 'wallpaper theme والپیپر', run: cycleWallpaper },
    { id: 'p-reset', label: isRtl ? 'بازنشانی دسکتاپ' : 'Reset Desktop', group: isRtl ? 'میزکار' : 'Desk', keywords: 'reset بازنشانی', run: resetLayout },
  ];

  const glassSurface = isDark
    ? 'bg-[#10141C]/62 text-[#F5F2EB] border-white/12'
    : 'bg-white/68 text-[#111318] border-[#111318]/10';

  const desktopBgStyle: React.CSSProperties = wallpaper.image
    ? {
        backgroundColor: wallpaper.bg,
        backgroundImage: `url(${wallpaper.image})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }
    : {
        backgroundColor: wallpaper.bg,
        backgroundImage: wallpaper.pattern,
        backgroundSize: wallpaper.size,
      };

  return (
    <div
      onPointerDown={onDesktopPointerDown}
      onPointerMove={onDesktopPointerMove}
      onPointerUp={onDesktopPointerUp}
      onContextMenu={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        osAudio.menuBloom();
        setStartOpen(false);
        setCtxMenu({
          x: Math.min(e.clientX, window.innerWidth - 220),
          y: Math.min(e.clientY, window.innerHeight - 330),
        });
      }}
      className="relative h-[100svh] w-screen overflow-hidden transition-[background-image,background-color] duration-500"
      style={desktopBgStyle}
    >
      {/* Desk 02: Full-bleed Cozy Chill Pulse Pixel-Art Night Study Room */}
      {workspace === 2 ? (
        <StudyRoom
          locale={locale}
          trackIdx={trackIdx}
          playing={playing}
          ambientRain={ambientRain}
          catPets={catPets}
          muted={muted}
          volume={masterVolume / 100}
          onTogglePlay={() => {
            osAudio.unlockAndBoot();
            setPlaying((p) => !p);
          }}
          onSelectTrack={(i) => {
            osAudio.unlockAndBoot();
            setTrackIdx(i);
            osAudio.blip(660);
          }}
          onPlayPodcast={playProjectPodcast}
          onToggleAmbientRain={toggleAmbientRain}
          onPetCat={handlePetCat}
          onSwitchWorkspace={() => switchWorkspace(1)}
          onOpenApp={(id) => focusWin(id as WinId)}
          onOpenRecruiter={openRecruiter}
          onOpenSecrets={openSecrets}
        />
      ) : (
        <>
          {/* Live Animated 4-Season Day/Night 512px Pixel Wallpaper with Idle Snow/Leaf Wipe */}
          {wallpaper.live && (
            <PixelSkyCanvas
              season={effectiveSeason}
              isNight={effectiveIsNight}
              previewNonce={idlePreviewNonce}
            />
          )}

          {/* Ambient scrim */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0"
            style={{
              background: isDark
                ? 'radial-gradient(circle at 20% 20%, rgba(10,16,20,0.08), rgba(6,10,14,0.22))'
                : 'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.12), rgba(243,239,230,0.16))',
            }}
          />

          {/* Subtle Floating Math & Sparkle Doodles */}
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden select-none">
            {DOODLES.map((d) => (
              <span
                key={d.glyph}
                className="animate-glyph fixed font-display text-3xl font-light"
                style={{
                  left: d.left,
                  top: d.top,
                  transform: `rotate(${d.rot}deg)`,
                  animationDelay: d.delay,
                  color: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(17,19,24,0.09)',
                }}
              >
                {d.glyph}
              </span>
            ))}
          </div>

          {/* Ambient Desktop Clock + Live Mashhad Weather (always pinned to the right edge) */}
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className={`fixed top-14 right-8 z-[4] hidden text-right select-none md:block ${
              isDark
                ? 'text-white/92 drop-shadow-[0_4px_18px_rgba(0,0,0,0.48)]'
                : 'text-[#111318]/90 drop-shadow-[0_1px_10px_rgba(255,255,255,0.7)]'
            }`}
          >
            <div className="pointer-events-none font-led text-[clamp(3.6rem,6.5vw,5.6rem)] leading-none tracking-[0.06em] tabular-nums">
              {nowInfo.time}
            </div>
            <div className="pointer-events-none mt-1 text-sm font-medium opacity-85">
              {isRtl ? nowInfo.dateFa : nowInfo.dateEn}
            </div>
            {(mashhadWeather || mashhadAir) && (
              <div className="mt-2 flex flex-wrap justify-end gap-1.5">
                {mashhadWeather && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      osAudio.unlockAndBoot();
                      osAudio.blip(640);
                      setLiveDataTab('weather');
                      focusWin('data');
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition-transform hover:scale-105 ${
                      isDark
                        ? 'border-white/25 bg-[#10141C]/55 text-white/92'
                        : 'border-[#111318]/20 bg-white/65 text-[#111318]'
                    }`}
                  >
                    <span className="font-mono font-bold tabular-nums">
                      {Math.round(mashhadWeather.tempC)}°C
                    </span>
                    <span>·</span>
                    <span>{describeWeatherCode(mashhadWeather.code, locale)}</span>
                    <span>·</span>
                    <span className="opacity-80">{isRtl ? 'مشهد' : 'Mashhad'}</span>
                  </button>
                )}
                {mashhadAir && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      osAudio.unlockAndBoot();
                      osAudio.blip(680);
                      setLiveDataTab('air');
                      focusWin('data');
                    }}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border px-2 py-1 text-[10.5px] font-semibold backdrop-blur-md transition-transform hover:scale-105 ${
                      isDark
                        ? 'border-white/25 bg-[#10141C]/55 text-white/92'
                        : 'border-[#111318]/20 bg-white/65 text-[#111318]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: describeAqi(mashhadAir.usAqi, locale).color }}
                    />
                    <span className="font-mono font-bold tabular-nums">AQI {mashhadAir.usAqi}</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* Playful Click Sparkle Bursts */}
      {sparkles.map((sp) => (
        <span
          key={sp.id}
          aria-hidden="true"
          className="pointer-events-none fixed z-[75] h-3 w-3 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full"
          style={{ left: sp.x, top: sp.y, backgroundColor: sp.color }}
        />
      ))}

      {/* Live Snap Preview Overlay */}
      {snapPreview && (
        <div
          aria-hidden="true"
          style={getSnapRect(snapPreview)}
          className="pointer-events-none fixed z-[25] rounded-[4px] border-2 border-[#2DD4BF] bg-[#14B8A6]/18 backdrop-blur-sm transition-all duration-100"
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`pointer-events-none fixed top-12 left-1/2 z-[70] -translate-x-1/2 rounded-full border px-4 py-1.5 text-xs font-medium backdrop-blur-xl shadow-lg ${glassSurface}`}
        >
          {toast}
        </div>
      )}

      {/* Drag selection marquee */}
      {marquee && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 rounded-[3px] border border-[#38BDF8]/80 bg-[#38BDF8]/20"
          style={{
            left: Math.min(marquee.sx, marquee.ex),
            top: Math.min(marquee.sy, marquee.ey),
            width: Math.abs(marquee.ex - marquee.sx),
            height: Math.abs(marquee.ey - marquee.sy),
          }}
        />
      )}

      {/* Top OS Menu Bar (compact touch bar on phones, sleek slim bar on desktop) */}
      <header
        className={`fixed inset-x-0 top-0 z-40 flex h-10 items-center justify-between border-b px-2.5 text-[12px] backdrop-blur-xl transition-colors duration-300 sm:h-8 sm:px-3.5 ${
          workspace === 2
            ? 'border-white/10 bg-[#0B0914]/78 text-white/92'
            : glassSurface
        }`}
      >
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              osAudio.unlockAndBoot();
              osAudio.menuBloom();
              setControlOpen(false);
              setStartOpen((o) => !o);
              setCtxMenu(null);
            }}
            className="flex cursor-pointer items-center gap-1.5 font-pixel text-[11px] font-bold whitespace-nowrap hover:opacity-85"
          >
            <img
              src="/assets/pixel-cat-512.png"
              alt="Amirali"
              className="pixel-art h-5 w-5 border border-[#0D0B18] bg-[#0B0E1D] object-cover"
            />
            <span>AMIRALI.OS</span>
          </button>

          {/* Two Distinct Virtual Spaces */}
          <div className="flex items-center gap-0.5 rounded-md bg-current/10 p-0.5">
            <button
              type="button"
              onClick={() => switchWorkspace(1)}
              className={`cursor-pointer rounded px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap transition-colors ${
                workspace === 1 ? 'text-white' : 'opacity-65 hover:opacity-100'
              }`}
              style={workspace === 1 ? { backgroundColor: accentColor } : undefined}
            >
              {isRtl ? 'میزکار' : 'Desk 01'}
            </button>
            <button
              type="button"
              onClick={() => switchWorkspace(2)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap transition-colors ${
                workspace === 2 ? 'bg-[#F59E0B] text-[#161326]' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <MoonStar className="h-3 w-3" />
              <span>{isRtl ? 'اتاق شب' : 'Chill Room'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openRecruiter}
            title={isRtl ? 'نمای استخدام و رزومه' : 'Recruiter CV'}
            className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 whitespace-nowrap bg-current/10 text-[10.5px] font-semibold hover:opacity-100"
          >
            <Briefcase className="h-3 w-3 shrink-0" />
            <span className="hidden min-[420px]:inline">{isRtl ? 'استخدام' : 'CV'}</span>
          </button>

          {workspace === 1 && (
            <>
              <button
                type="button"
                onClick={scatterIconsRandomly}
                title={isRtl ? 'پخش خلاقانه آیکون‌ها' : 'Scatter icons'}
                className="hidden cursor-pointer items-center gap-1 opacity-75 hover:opacity-100 md:inline-flex"
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>{isRtl ? 'پخش' : 'Scatter'}</span>
              </button>

              <button
                type="button"
                onClick={tileVisibleWindows}
                className="hidden cursor-pointer items-center gap-1 opacity-75 hover:opacity-100 md:inline-flex"
              >
                <Columns className="h-3.5 w-3.5" />
                <span>{isRtl ? 'چیدمان' : 'Tile'}</span>
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              osAudio.unlockAndBoot();
              osAudio.menuBloom();
              setControlOpen(false);
              setPaletteOpen(true);
            }}
            aria-label="Open Spotlight Search"
            className="inline-flex cursor-pointer items-center gap-1 opacity-80 hover:opacity-100"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden text-[11px] sm:inline">⌘K</span>
          </button>

          <button
            type="button"
            onClick={() => {
              osAudio.unlockAndBoot();
              osAudio.menuBloom();
              setStartOpen(false);
              setControlOpen((o) => !o);
            }}
            title={isRtl ? 'مرکز کنترل' : 'Control Center'}
            aria-label="Open Control Center"
            className="inline-flex cursor-pointer items-center opacity-85 hover:opacity-100"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              osAudio.unlockAndBoot();
              osAudio.blip(620);
              setLocale((l) => (l === 'en' ? 'fa' : 'en'));
            }}
            className={`cursor-pointer rounded px-1.5 py-0.5 text-[10.5px] font-semibold ${
              isDark || workspace === 2 ? 'bg-white/14 hover:bg-white/22' : 'bg-[#111318]/10 hover:bg-[#111318]/18'
            }`}
          >
            {isRtl ? 'EN' : 'فا'}
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex cursor-pointer items-center opacity-85 hover:opacity-100"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          <span className="hidden font-medium tabular-nums opacity-85 sm:inline">
            {nowInfo.time}
          </span>
        </div>
      </header>

      {/* Desk 01 Icons — Clean Mobile Home-Screen Grid on phones, draggable straight icons on desktop */}
      {workspace === 1 && isMobile ? (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-x-0 top-12 bottom-16 z-[6] flex flex-col overflow-y-auto px-4 pt-3 pb-6"
        >
          <div
            className={`mb-5 text-center select-none ${
              isDark
                ? 'text-white/92 drop-shadow-[0_3px_14px_rgba(0,0,0,0.5)]'
                : 'text-[#111318]/90 drop-shadow-[0_1px_10px_rgba(255,255,255,0.7)]'
            }`}
          >
            <div className="font-led text-6xl leading-none tracking-[0.06em] tabular-nums">
              {nowInfo.time}
            </div>
            <div className="mt-1 text-xs font-medium opacity-85">
              {isRtl ? nowInfo.dateFa : nowInfo.dateEn}
            </div>
            {mashhadWeather && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  osAudio.unlockAndBoot();
                  setLiveDataTab('weather');
                  focusWin('data');
                }}
                className={`mt-2 inline-flex cursor-pointer items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[10.5px] font-semibold backdrop-blur-md ${
                  isDark
                    ? 'border-white/25 bg-[#10141C]/55 text-white'
                    : 'border-[#111318]/20 bg-white/68 text-[#111318]'
                }`}
              >
                <span className="font-mono font-bold tabular-nums">
                  {Math.round(mashhadWeather.tempC)}°C
                </span>
                <span>·</span>
                <span>{describeWeatherCode(mashhadWeather.code, locale)}</span>
                <span>·</span>
                <span>{isRtl ? 'مشهد' : 'Mashhad'}</span>
              </button>
            )}
          </div>

          <div className="mx-auto grid w-full max-w-[380px] grid-cols-3 gap-x-2 gap-y-5 min-[420px]:grid-cols-4">
            {DESKTOP_APPS.map(({ id, label, labelFa }) => (
              <button
                key={id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  osAudio.unlockAndBoot();
                  popSparkle(e.clientX, e.clientY, accentColor);
                  if (id === 'projects') openProjectsFolder();
                  else focusWin(id);
                }}
                className="flex min-h-[82px] cursor-pointer flex-col items-center justify-start gap-1.5 rounded-lg p-1.5 active:scale-95"
              >
                <span className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.42)]">
                  <AppIcon id={id} size={52} />
                </span>
                <span
                  className={`max-w-full truncate text-center text-[11px] font-semibold ${
                    isDark
                      ? 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]'
                      : 'text-[#111318] drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]'
                  }`}
                >
                  {isRtl ? labelFa : label.split('.')[0]}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        workspace === 1 &&
        DESKTOP_APPS.map(({ id, label, labelFa }) => {
          const p = iconPositions[id] ?? { x: 40, y: 60, rot: 0 };
          const isSelected = selectedIcon === id;
          const isDraggingThis = iconDrag?.id === id && iconDrag.moved;
          return (
            <button
              key={id}
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                osAudio.unlockAndBoot();
                setSelectedIcon(id);
                setIconDrag({
                  id,
                  ox: e.clientX - p.x,
                  oy: e.clientY - p.y,
                  sx: e.clientX,
                  sy: e.clientY,
                  moved: false,
                });
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                popSparkle(e.clientX, e.clientY, accentColor);
                if (id === 'projects') openProjectsFolder();
                else focusWin(id);
              }}
              style={{
                left: `${p.x}px`,
                top: `${p.y}px`,
                transform: `scale(${isDraggingThis ? 1.08 : 1})`,
                zIndex: isDraggingThis ? 18 : isSelected ? 9 : 6,
              }}
              className={`group fixed flex w-[88px] cursor-grab flex-col items-center gap-1.5 rounded-[4px] border-2 border-transparent px-1.5 py-2 transition-[box-shadow,background-color,border-color] duration-150 select-none active:cursor-grabbing ${
                isSelected
                  ? isDark
                    ? 'border-[#FDE68A]/70 bg-white/15 backdrop-blur-sm'
                    : 'border-[#0D0B18]/50 bg-[#0F766E]/14 backdrop-blur-sm'
                  : isDark
                    ? 'hover:border-white/25 hover:bg-white/10'
                    : 'hover:border-[#0D0B18]/25 hover:bg-black/6'
              }`}
            >
              <span className="transition-transform duration-150 drop-shadow-[0_6px_12px_rgba(0,0,0,0.42)] group-hover:scale-108 group-hover:-translate-y-0.5">
                <AppIcon id={id} size={54} />
              </span>
              <span
                className={`max-w-full truncate rounded-[3px] px-1.5 py-0.5 text-center text-[10.5px] font-semibold ${
                  isDark
                    ? 'text-white drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)]'
                    : 'text-[#111318] drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]'
                }`}
              >
                {isRtl ? labelFa : label}
              </span>
            </button>
          );
        })
      )}

      {/* Tilted Draggable Sticky Notes (Desktop only) */}
      {workspace === 1 && !isMobile && stickies.map((s) => (
        <div
          key={s.id}
          style={{
            left: s.x,
            top: s.y,
            backgroundColor: s.color,
            transform: `rotate(${s.rot}deg)`,
          }}
          className="pixel-frame fixed z-[11] w-52 overflow-hidden border-[#0D0B18] text-[#111318]"
        >
          <div
            onPointerDown={(e) => {
              // Never capture pointer when clicking the delete button
              if ((e.target as HTMLElement).closest('button')) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              setStickyDrag({ id: s.id, ox: e.clientX - s.x, oy: e.clientY - s.y });
            }}
            className="flex cursor-grab items-center justify-between border-b border-[#111318]/12 px-2.5 py-1.5 active:cursor-grabbing"
          >
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold opacity-65">
              <Sparkles className="h-3 w-3" />
              {isRtl ? 'یادداشت' : 'Note'}
            </span>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                osAudio.blip(380);
                setStickies((prev) => prev.filter((x) => x.id !== s.id));
              }}
              title={isRtl ? 'حذف یادداشت' : 'Delete note'}
              aria-label={isRtl ? 'حذف یادداشت' : 'Delete note'}
              className="cursor-pointer rounded p-1 text-[#111318]/65 transition-colors hover:bg-[#DC2626]/15 hover:text-[#DC2626]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <textarea
            dir={isRtl ? 'rtl' : 'ltr'}
            value={s.text}
            onChange={(e) =>
              setStickies((prev) =>
                prev.map((x) =>
                  x.id === s.id ? { ...x, text: e.target.value, isDefault: false } : x
                )
              )
            }
            rows={3}
            className="w-full resize-none bg-transparent p-2.5 text-[12px] leading-relaxed outline-none"
          />
        </div>
      ))}

      {/* Start Menu */}
      {startOpen && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`pixel-frame fixed bottom-16 start-2 z-[60] max-h-[calc(100svh-7.5rem)] w-[min(320px,calc(100vw-16px))] overflow-y-auto border-[#0D0B18] p-3.5 backdrop-blur-2xl sm:start-3 ${glassSurface}`}
        >
          <button
            type="button"
            onClick={() => {
              setStartOpen(false);
              setPaletteOpen(true);
            }}
            className={`mb-3 flex w-full cursor-pointer items-center gap-2 rounded-[3px] border-2 px-3 py-2 text-xs opacity-85 hover:opacity-100 ${
              isDark ? 'border-white/15 bg-white/8' : 'border-[#0D0B18]/25 bg-black/5'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span>{isRtl ? 'جست‌وجو... (⌘K)' : 'Search apps... (⌘K)'}</span>
          </button>

          <div className="grid grid-cols-4 gap-2">
            {DESKTOP_APPS.map(({ id, label, labelFa }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (id === 'projects') openProjectsFolder();
                  else focusWin(id);
                }}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-[4px] border border-transparent p-1.5 transition-colors ${
                  isDark ? 'hover:border-white/20 hover:bg-white/10' : 'hover:border-[#0D0B18]/20 hover:bg-black/6'
                }`}
              >
                <AppIcon id={id} size={42} />
                <span className="truncate text-[10px] font-medium">
                  {isRtl ? labelFa : label.split('.')[0]}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-3 border-t border-current/12 pt-3">
            <div className="grid grid-cols-3 gap-1.5">
              {WALLPAPERS.map((w, idx) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWallpaper(idx)}
                  title={isRtl ? w.nameFa : w.name}
                  className={`relative h-9 cursor-pointer overflow-hidden rounded-[3px] border-2 transition-transform hover:scale-105 ${
                    idx === wallIdx ? 'border-[#14B8A6]' : 'border-transparent'
                  }`}
                  style={
                    w.image
                      ? { backgroundImage: `url(${w.image})`, backgroundSize: 'cover', backgroundPosition: 'center' }
                      : w.live
                        ? { background: 'linear-gradient(180deg, #070918 0%, #1B2352 55%, #124959 100%)' }
                        : { backgroundColor: w.bg }
                  }
                >
                  {w.live && (
                    <span className="absolute right-0.5 bottom-0.5 bg-[#14B8A6] px-1 font-pixel text-[6.5px] text-[#0D0B18]">
                      LIVE
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-current/12 pt-2.5 text-[11px]">
            <button
              type="button"
              onClick={openRecruiter}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 font-medium opacity-85 hover:bg-current/10"
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>{isRtl ? 'استخدام' : 'Recruiter'}</span>
            </button>
            <button
              type="button"
              onClick={openSecrets}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 opacity-75 hover:bg-current/10"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>{isRtl ? 'مخفی' : 'secrets/'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStartOpen(false);
                setWelcomeOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 opacity-75 hover:bg-current/10"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isRtl ? 'راهنما' : 'WELCOME'}</span>
            </button>
          </div>

          {recentApps.length > 0 && (
            <div className="mt-2.5 border-t border-current/12 pt-2">
              <div className="mb-1 flex items-center gap-1 text-[10px] font-medium opacity-55">
                <Clock className="h-3 w-3" />
                <span>{isRtl ? 'اخیراً باز شده' : 'Recent'}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {recentApps.map((rid) => (
                  <button
                    key={rid}
                    type="button"
                    onClick={() => focusWin(rid)}
                    className="cursor-pointer rounded bg-current/10 px-2 py-0.5 text-[10px] font-medium hover:bg-current/18"
                  >
                    {DESKTOP_APPS.find((a) => a.id === rid)?.[isRtl ? 'labelFa' : 'label'] ?? rid}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-2.5 flex items-center justify-between border-t border-current/12 pt-2 text-[11px]">
            <button
              type="button"
              onClick={scatterIconsRandomly}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 opacity-80 hover:bg-current/10"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{isRtl ? 'پخش' : 'Scatter'}</span>
            </button>
            <button
              type="button"
              onClick={tidyIcons}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 opacity-80 hover:bg-current/10"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>{isRtl ? 'مرتب' : 'Tidy'}</span>
            </button>
            <button
              type="button"
              onClick={() => addSticky()}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 opacity-80 hover:bg-current/10"
            >
              <StickyNote className="h-3.5 w-3.5" />
              <span>{isRtl ? 'یادداشت' : 'Note'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Right-Click Context Menu */}
      {ctxMenu && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          style={{ left: ctxMenu.x, top: ctxMenu.y }}
          className={`pixel-frame fixed z-[65] w-52 overflow-hidden border-[#0D0B18] p-1.5 backdrop-blur-2xl ${glassSurface}`}
        >
          {[
            { label: isRtl ? 'پخش خلاقانه آیکون‌ها' : 'Scatter Icons', Icon: Shuffle, fn: scatterIconsRandomly },
            { label: isRtl ? 'مرتب کردن آیکون‌ها' : 'Tidy Icon Grid', Icon: LayoutGrid, fn: tidyIcons },
            { label: isRtl ? 'باز کردن ترمینال' : 'Open Terminal', Icon: Terminal, fn: () => focusWin('terminal') },
            { label: isRtl ? 'آمار و ML آرکید' : 'Open Stats & ML Lab', Icon: Gamepad2, fn: () => focusWin('arcade') },
            { label: isRtl ? 'پادکست پروژه‌ها' : 'Open Podcast Deck', Icon: Disc3, fn: () => focusWin('deck') },
            { label: isRtl ? 'چیدمان پنجره‌ها' : 'Tile Open Windows', Icon: Columns, fn: tileVisibleWindows },
            { label: isRtl ? 'یادداشت جدید' : 'New Sticky Note', Icon: StickyNote, fn: () => addSticky(ctxMenu.x, ctxMenu.y) },
            { label: isRtl ? 'تعویض والپیپر' : 'Next Wallpaper', Icon: Palette, fn: cycleWallpaper },
            { label: isRtl ? 'نمایش دسکتاپ' : 'Show Desktop', Icon: Minimize2, fn: showDesktop },
            { label: isRtl ? 'بازنشانی' : 'Reset Desktop', Icon: RotateCcw, fn: resetLayout },
          ].map(({ label, Icon, fn }) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                fn();
                setCtxMenu(null);
              }}
              className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-[12px] font-medium transition-colors ${
                isDark ? 'hover:bg-white/14' : 'hover:bg-[#0F766E]/12'
              }`}
            >
              <Icon className="h-3.5 w-3.5 opacity-80" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Windows */}
      {wins.web.open && !wins.web.minimized && wins.web.workspace === workspace && (
        <WindowFrame
          {...wins.web}
          title={isRtl ? WIN_TITLES.web.fa : WIN_TITLES.web.en}
          zIndex={wins.web.z}
          active={activeWin?.id === 'web'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('web')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <BrowserWindow
            locale={locale}
            blurAmount={glassBlur}
            trackIdx={trackIdx}
            playing={playing}
            ambientRain={ambientRain}
            catPets={catPets}
            muted={muted}
            onBlurChange={setGlassBlur}
            onOpenFolder={openProjectsFolder}
            onPlayOnDeck={playProjectPodcast}
            onTogglePlay={() => {
              osAudio.unlockAndBoot();
              setPlaying((p) => !p);
            }}
            onSelectTrack={(i) => {
              osAudio.unlockAndBoot();
              setTrackIdx(i);
              osAudio.blip(660);
            }}
            onToggleAmbientRain={toggleAmbientRain}
            onPetCat={handlePetCat}
            onOpenFullStudyRoom={() => switchWorkspace(2)}
          />
        </WindowFrame>
      )}

      {wins.projects.open && !wins.projects.minimized && wins.projects.workspace === workspace && (
        <WindowFrame
          {...wins.projects}
          title={isRtl ? WIN_TITLES.projects.fa : WIN_TITLES.projects.en}
          zIndex={wins.projects.z}
          active={activeWin?.id === 'projects'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('projects')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <ProjectsExplorerWindow
            locale={locale}
            initialProjectId={deepLinkProject}
            onPlayOnDeck={playProjectPodcast}
          />
        </WindowFrame>
      )}

      {wins.data.open && !wins.data.minimized && wins.data.workspace === workspace && (
        <WindowFrame
          {...wins.data}
          title={isRtl ? WIN_TITLES.data.fa : WIN_TITLES.data.en}
          zIndex={wins.data.z}
          active={activeWin?.id === 'data'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('data')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <LiveDataWindow locale={locale} initialTab={liveDataTab} />
        </WindowFrame>
      )}

      {wins.chat.open && !wins.chat.minimized && wins.chat.workspace === workspace && (
        <WindowFrame
          {...wins.chat}
          title={isRtl ? WIN_TITLES.chat.fa : WIN_TITLES.chat.en}
          zIndex={wins.chat.z}
          active={activeWin?.id === 'chat'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('chat')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <ChatWindow
            locale={locale}
            onOpenApp={(id) => {
              if (id === 'projects') openProjectsFolder();
              else focusWin(id as WinId);
            }}
            onOpenRecruiter={openRecruiter}
            onEnterStudyRoom={() => switchWorkspace(2)}
          />
        </WindowFrame>
      )}

      {wins.terminal.open && !wins.terminal.minimized && wins.terminal.workspace === workspace && (
        <WindowFrame
          {...wins.terminal}
          title={isRtl ? WIN_TITLES.terminal.fa : WIN_TITLES.terminal.en}
          zIndex={wins.terminal.z}
          active={activeWin?.id === 'terminal'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('terminal')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <TerminalWindow
            locale={locale}
            openWindowCount={openWindowsAll.length}
            wallpaperName={wallpaper.name}
            onOpenApp={(id) => focusWin(id as WinId)}
            onOpenProject={(pid) => openProjectsFolder(pid)}
            onPlayPodcast={playProjectPodcast}
            onSetWallpaper={setWallpaper}
            onTile={tileVisibleWindows}
            onEnterRoom={() => switchWorkspace(2)}
            onOpenRecruiter={openRecruiter}
            onOpenSecrets={openSecrets}
            onOpenWelcome={() => setWelcomeOpen(true)}
          />
        </WindowFrame>
      )}

      {wins.credentials.open && !wins.credentials.minimized && wins.credentials.workspace === workspace && (
        <WindowFrame
          {...wins.credentials}
          title={isRtl ? WIN_TITLES.credentials.fa : WIN_TITLES.credentials.en}
          zIndex={wins.credentials.z}
          active={activeWin?.id === 'credentials'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('credentials')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <CredentialsWindow locale={locale} />
        </WindowFrame>
      )}

      {wins.arcade.open && !wins.arcade.minimized && wins.arcade.workspace === workspace && (
        <WindowFrame
          {...wins.arcade}
          title={isRtl ? WIN_TITLES.arcade.fa : WIN_TITLES.arcade.en}
          zIndex={wins.arcade.z}
          active={activeWin?.id === 'arcade'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('arcade')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <ArcadeWindow locale={locale} />
        </WindowFrame>
      )}

      {wins.deck.open && !wins.deck.minimized && wins.deck.workspace === workspace && (
        <WindowFrame
          {...wins.deck}
          title={isRtl ? WIN_TITLES.deck.fa : WIN_TITLES.deck.en}
          zIndex={wins.deck.z}
          active={activeWin?.id === 'deck'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('deck')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <TapeDeckWindow
            trackIdx={trackIdx}
            playing={playing}
            autoPodcastNonce={autoPodcastNonce}
            muted={muted}
            volume={masterVolume / 100}
            onUnmute={() => setMuted(false)}
            locale={locale}
            onSelectTrack={(i) => {
              setTrackIdx(i);
              osAudio.blip(680);
            }}
            onTogglePlay={() => {
              setPlaying((p) => !p);
              osAudio.blip(playing ? 460 : 660);
            }}
          />
        </WindowFrame>
      )}

      {wins.about.open && !wins.about.minimized && wins.about.workspace === workspace && (
        <WindowFrame
          {...wins.about}
          title={isRtl ? WIN_TITLES.about.fa : WIN_TITLES.about.en}
          zIndex={wins.about.z}
          active={activeWin?.id === 'about'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('about')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="bg-[#FAF8F3] p-5 font-mono text-xs leading-relaxed text-[#111318]"
          >
            <div className="mb-2 flex items-center gap-1.5 text-[#0F766E]">
              <Terminal className="h-3.5 w-3.5" />
              <span>whoami</span>
            </div>
            <p className="font-display text-2xl font-bold tracking-[-0.02em]">
              {RESUME_SUMMARY[locale].name}
            </p>
            <p className="mt-0.5 text-[11px] font-bold text-[#0F766E]">
              {RESUME_SUMMARY[locale].metrics}
            </p>
            <p className="mt-2.5 text-[11px] leading-relaxed text-[#111318]/75">
              {RESUME_SUMMARY[locale].bio}
            </p>
            <div className="mt-3.5 space-y-1 border-t border-[#111318]/15 pt-3 text-[11px]">
              {RESUME_SUMMARY[locale].skills.map((sk) => (
                <p key={sk}>• {sk}</p>
              ))}
            </div>
          </div>
        </WindowFrame>
      )}

      {wins.contact.open && !wins.contact.minimized && wins.contact.workspace === workspace && (
        <WindowFrame
          {...wins.contact}
          title={isRtl ? WIN_TITLES.contact.fa : WIN_TITLES.contact.en}
          zIndex={wins.contact.z}
          active={activeWin?.id === 'contact'}
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => focusWin('contact')}
          onMove={moveWin}
          onSnap={snapWin}
          onSnapPreview={setSnapPreview}
          onMinimize={minimizeWin}
          onToggleMaximize={toggleMaximize}
          onClose={closeWin}
        >
          <div className="divide-y divide-[#111318]/12 bg-[#FAF8F3] p-2 text-[#111318]">
            {[
              { href: 'https://linkedin.com/in/amirali-satvati/', label: 'LinkedIn', Icon: Linkedin },
              { href: 'https://github.com/amiralisatvati', label: 'GitHub', Icon: Github },
              { href: 'https://amiralisatvati.github.io/', label: 'Portfolio', Icon: Globe },
            ].map(({ href, label, Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-semibold transition-colors hover:bg-[#0F766E]/10"
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            ))}
          </div>
        </WindowFrame>
      )}

      {/* Recruiter Mode Floating Window */}
      {recruiterWin.open && (
        <WindowFrame
          id="recruiter"
          title={isRtl ? 'خلاصه اجرایی · استخدام' : 'Recruiter Mode — Executive Snapshot'}
          barColor={accentColor}
          x={recruiterWin.x}
          y={recruiterWin.y}
          width={Math.min(540, typeof window !== 'undefined' ? window.innerWidth - 28 : 540)}
          zIndex={recruiterWin.z}
          active
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => {
            const nextZ = topZ + 1;
            setTopZ(nextZ);
            setRecruiterWin((prev) => ({ ...prev, z: nextZ }));
          }}
          onMove={(_, x, y) => setRecruiterWin((prev) => ({ ...prev, x, y }))}
          onMinimize={() => setRecruiterWin((prev) => ({ ...prev, open: false }))}
          onClose={() => setRecruiterWin((prev) => ({ ...prev, open: false }))}
        >
          <RecruiterView
            locale={locale}
            onOpenProject={(pid) => {
              setRecruiterWin((prev) => ({ ...prev, open: false }));
              openProjectsFolder(pid);
            }}
            onOpenCredentials={() => {
              setRecruiterWin((prev) => ({ ...prev, open: false }));
              focusWin('credentials');
            }}
          />
        </WindowFrame>
      )}

      {/* Hidden secrets/ Easter Egg Window */}
      {secretsWin.open && (
        <WindowFrame
          id="secrets"
          title={isRtl ? 'secrets/ — بخش‌های مخفی' : 'secrets/ — Easter Eggs'}
          barColor="#F59E0B"
          darkText
          x={secretsWin.x}
          y={secretsWin.y}
          width={Math.min(380, typeof window !== 'undefined' ? window.innerWidth - 28 : 380)}
          zIndex={secretsWin.z}
          active
          blurAmount={glassBlur}
          onBlurChange={setGlassBlur}
          onFocus={() => {
            const nextZ = topZ + 1;
            setTopZ(nextZ);
            setSecretsWin((prev) => ({ ...prev, z: nextZ }));
          }}
          onMove={(_, x, y) => setSecretsWin((prev) => ({ ...prev, x, y }))}
          onMinimize={() => setSecretsWin((prev) => ({ ...prev, open: false }))}
          onClose={() => setSecretsWin((prev) => ({ ...prev, open: false }))}
        >
          <SecretsWindow
            locale={locale}
            catPets={catPets}
            onOpenStudyRoom={() => {
              setSecretsWin((prev) => ({ ...prev, open: false }));
              switchWorkspace(2);
            }}
          />
        </WindowFrame>
      )}

      {/* Desk 01 Single 512px Talking Pixel Cat & Taskbar */}
      {workspace === 1 && (
        <>
          <CompanionCat
            vibing={playing}
            trackTitle={isRtl ? activeTrack.titleFa : activeTrack.title}
            locale={locale}
            accent={activeTrack.accent}
            muted={muted}
            volume={masterVolume / 100}
            onUnmute={() => setMuted(false)}
            darkWallpaper={isDark}
            compact={isMobile}
            hidden={!showCompanion || (isMobile && (!!activeWin || recruiterWin.open || secretsWin.open))}
          />

          <nav
            aria-label="Taskbar"
            className={`fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-between border-t px-2.5 backdrop-blur-2xl transition-colors duration-300 sm:h-13 sm:px-3 ${glassSurface}`}
          >
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto sm:gap-1.5">
              <button
                type="button"
                onClick={() => {
                  osAudio.unlockAndBoot();
                  osAudio.menuBloom();
                  setControlOpen(false);
                  setStartOpen((o) => !o);
                  setCtxMenu(null);
                }}
                aria-label="Start Menu"
                style={startOpen ? { backgroundColor: accentColor } : undefined}
                className={`flex min-h-[42px] min-w-[42px] shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors sm:h-9 sm:w-9 sm:min-h-0 sm:min-w-0 ${
                  startOpen
                    ? 'text-white'
                    : isDark
                      ? 'hover:bg-white/14'
                      : 'hover:bg-black/8'
                }`}
              >
                <LayoutGrid className="h-4.5 w-4.5" />
              </button>

              <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-current/15" />

              {DESKTOP_APPS.map(({ id, label, labelFa }) => {
                const win = wins[id];
                const isActive = activeWin?.id === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleFromDock(id)}
                    title={isRtl ? labelFa : label}
                    className={`group relative flex min-h-[42px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg px-1.5 transition-all sm:h-9 sm:min-h-0 sm:min-w-0 ${
                      isActive
                        ? isDark
                          ? 'bg-white/18'
                          : 'bg-black/10'
                        : win.open
                          ? isDark
                            ? 'bg-white/8 hover:bg-white/14'
                            : 'bg-black/4 hover:bg-black/8'
                          : isDark
                            ? 'hover:bg-white/12'
                            : 'hover:bg-black/8'
                    }`}
                  >
                    <span className="transition-transform group-hover:scale-110">
                      <AppIcon id={id} size={28} />
                    </span>
                    {win.open && (
                      <span className="hidden max-w-20 truncate text-[11px] font-medium xl:inline">
                        {isRtl ? labelFa : label.split('.')[0]}
                      </span>
                    )}
                    {win.open && (
                      <span
                        aria-hidden="true"
                        style={isActive ? { backgroundColor: accentColor } : undefined}
                        className={`absolute bottom-0.5 left-1/2 h-[2.5px] -translate-x-1/2 rounded-full transition-all ${
                          isActive ? 'w-4' : 'w-1.5 bg-current opacity-55'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-2.5 ps-2">
              {playing && (
                <button
                  type="button"
                  onClick={() => focusWin('deck')}
                  className="hidden cursor-pointer items-center gap-1.5 rounded-lg bg-[#F59E0B]/20 px-2.5 py-1 text-[11px] font-medium lg:inline-flex"
                >
                  <span>♫</span>
                  <span className="max-w-24 truncate">{activeTrack.title}</span>
                </button>
              )}
              <div className="hidden flex-col items-end leading-tight sm:flex">
                <span className="text-[11px] font-semibold tabular-nums">{nowInfo.time}</span>
                <span className="text-[9.5px] opacity-65">{isRtl ? 'مشهد' : 'Mashhad'}</span>
              </div>
              <button
                type="button"
                onClick={showDesktop}
                title={isRtl ? 'نمایش دسکتاپ' : 'Show Desktop'}
                aria-label="Show Desktop"
                className={`h-8 w-2 cursor-pointer rounded-sm border-s transition-colors ${
                  isDark
                    ? 'border-white/20 hover:bg-white/20'
                    : 'border-[#111318]/20 hover:bg-[#111318]/15'
                }`}
              />
            </div>
          </nav>
        </>
      )}

      {/* Unified Control Center Panel */}
      <ControlCenter
        open={controlOpen}
        locale={locale}
        isDark={isDark || workspace === 2}
        wallpapers={WALLPAPERS}
        wallIdx={wallIdx}
        accentColor={accentColor}
        glassBlur={glassBlur}
        muted={muted}
        masterVolume={masterVolume}
        ambientRain={ambientRain}
        showCompanion={showCompanion}
        seasonMode={seasonMode}
        dayTimeMode={dayTimeMode}
        recentCount={recentApps.length}
        onClose={() => setControlOpen(false)}
        onSelectWallpaper={(idx) => {
          setWallpaper(idx);
          if (workspace === 2) setWorkspace(1);
        }}
        onOpenStudyRoom={() => switchWorkspace(2)}
        onSelectAccent={setAccentColor}
        onChangeBlur={setGlassBlur}
        onToggleMute={() => setMuted((m) => !m)}
        onChangeMasterVolume={setMasterVolume}
        onToggleRain={toggleAmbientRain}
        onToggleLocale={() => setLocale((l) => (l === 'en' ? 'fa' : 'en'))}
        onToggleCompanion={() => setShowCompanion((s) => !s)}
        onChangeSeason={(mode) => {
          setSeasonMode(mode);
          if (wallIdx !== 0) setWallpaper(0);
          if (workspace === 2) setWorkspace(1);
          const labels: Record<SeasonMode, { fa: string; en: string }> = {
            auto: { fa: 'فصل: خودکار', en: 'Season: Auto' },
            spring: { fa: 'فصل: بهار', en: 'Season: Spring' },
            summer: { fa: 'فصل: تابستان', en: 'Season: Summer' },
            autumn: { fa: 'فصل: پاییز', en: 'Season: Autumn' },
            winter: { fa: 'فصل: زمستان', en: 'Season: Winter' },
          };
          notify(labels[mode][locale]);
        }}
        onChangeDayTime={(mode) => {
          setDayTimeMode(mode);
          if (wallIdx !== 0) setWallpaper(0);
          if (workspace === 2) setWorkspace(1);
          const labels: Record<DayTimeMode, { fa: string; en: string }> = {
            auto: { fa: 'زمان آسمان: خودکار', en: 'Sky time: Auto' },
            day: { fa: 'زمان آسمان: روز', en: 'Sky time: Day' },
            night: { fa: 'زمان آسمان: شب', en: 'Sky time: Night' },
          };
          notify(labels[mode][locale]);
        }}
        onPreviewIdleSnow={() => {
          if (wallIdx !== 0) setWallpaper(0);
          if (workspace === 2) setWorkspace(1);
          setControlOpen(false);
          setIdlePreviewNonce((n) => n + 1);
          notify(
            isRtl
              ? 'ماوس یا انگشتت را روی صفحه بکش تا تمیز شود!'
              : 'Swipe mouse or finger across desktop to wipe it clean!'
          );
        }}
        onClearRecent={() => {
          setRecentApps([]);
          notify(isRtl ? 'تاریخچه پاک شد' : 'History cleared');
        }}
        onResetDesktop={resetLayout}
      />

      {/* First-Visit Welcome Center */}
      <WelcomeModal
        open={welcomeOpen}
        locale={locale}
        accentColor={accentColor}
        onEnterWorkspace={(d) => {
          dismissWelcome(d);
          switchWorkspace(1);
        }}
        onEnterStudyRoom={(d) => {
          dismissWelcome(d);
          switchWorkspace(2);
        }}
        onEnterRecruiter={(d) => {
          dismissWelcome(d);
          openRecruiter();
        }}
        onClose={dismissWelcome}
      />

      {/* Spotlight Command Palette */}
      <CommandPalette
        open={paletteOpen}
        locale={locale}
        actions={paletteActions}
        onClose={() => setPaletteOpen(false)}
      />

      {!bootComplete && (
        <BootSequence locale={locale} onComplete={() => setBootComplete(true)} />
      )}
    </div>
  );
}
