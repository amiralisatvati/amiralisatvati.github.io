import { RotateCcw, SkipForward, Volume2, VolumeX, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { osAudio } from './audioEngine';
import { PIXEL_CAT_512_SRC } from './PixelCat';

interface CompanionCatProps {
  vibing: boolean;
  trackTitle: string;
  locale: 'en' | 'fa';
  accent: string;
  muted: boolean;
  volume?: number;
  onUnmute: () => void;
  darkWallpaper: boolean;
  compact?: boolean;
  hidden?: boolean;
}

export const CAT_LINES = {
  fa: [
    'سلام! من گربه پیکسلی امیرعلی هستم؛ دانشجوی ترم آخر کارشناسی آمار دانشگاه فردوسی مشهد.',
    'تمرکز اصلی امیرعلی روی آمار کاربردی، برنامه‌نویسی با R، پایتون و ساخت داشبوردهای Power BI است.',
    'از پروژه‌های مهمش میشه به پکیج گزارش‌سازی RView، اپلیکیشن زنده Shiny و داشبوردهای منابع انسانی و فیلیمو اشاره کرد.',
    'عضو فعال انجمن علمی آمار و از اعضای کادر اجرایی سومین سمینار تخصصی علم داده بوده است.',
    'آماده همکاری در تحلیل داده پایان‌نامه، طراحی داشبوردهای مدیریتی و پروژه‌های آماری است.',
  ],
  en: [
    'Hi! I introduce Amirali, a final-year B.Sc. Statistics student at Ferdowsi University of Mashhad.',
    'His main focus is applied statistics, R, Python, SPSS, and interactive Power BI dashboards.',
    'Key builds include the RView reporting package, a live R Shiny app, and HR & Filimo BI dashboards.',
    'He is an active Statistics Association member and joined the 3rd Data Science Seminar team.',
    'He is available for thesis data analysis, KPI dashboards, and R or Python analytics projects.',
  ],
};

export const CAT_PROFILE_SUMMARY = {
  fa: 'کارشناسی آمار فردوسی · ۱۲۰ واحد · معدل کل ۱۵.۳۲ · ترم آخر ۱۸.۲۹',
  en: 'FUM B.Sc. Statistics · 120 Credits · GPA 15.32 · Last Term 18.29',
};

/**
 * Floating transparent-background 512px pixel cat anchored cleanly on the
 * taskbar floor. Introduces Amirali with speech-synced typewriter subtitle text
 * locked to real <audio> playback progress. Petting lives exclusively in the
 * Night Study Room.
 */
export function CompanionCat({
  vibing,
  trackTitle,
  locale,
  accent,
  muted,
  volume = 1,
  onUnmute,
  darkWallpaper,
  compact = false,
  hidden = false,
}: CompanionCatProps) {
  const isRtl = locale === 'fa';
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [lineIdx, setLineIdx] = useState(-1);
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [hop, setHop] = useState(false);
  const [audioWarn, setAudioWarn] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [idleHint, setIdleHint] = useState(false);
  const [activityTick, setActivityTick] = useState(0);

  const lines = CAT_LINES[locale];
  const displayIdx = lineIdx < 0 ? 0 : lineIdx % lines.length;
  const fullLine = lines[displayIdx];
  const visibleText = fullLine.slice(0, typedCount);

  useEffect(() => {
    if (bubbleOpen || speaking) {
      setIdleHint(false);
      return;
    }
    const timer = window.setTimeout(() => setIdleHint(true), 42000);
    return () => window.clearTimeout(timer);
  }, [bubbleOpen, speaking, lineIdx, locale, trackTitle, activityTick]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = Math.min(1, Math.max(0, volume));
  }, [volume]);

  useEffect(() => {
    if (muted && audioRef.current) {
      audioRef.current.pause();
      setSpeaking(false);
    }
  }, [muted]);

  // Synchronize subtitle reveal directly to real <audio> playback timing
  useEffect(() => {
    if (!bubbleOpen) return;
    const total = fullLine.length;
    if (total === 0) return;
    if (!speaking) {
      if (audioWarn) setTypedCount(total);
      return;
    }

    let raf = 0;
    const tick = () => {
      const el = audioRef.current;
      if (el && Number.isFinite(el.duration) && el.duration > 0) {
        const ratio = Math.min(1, el.currentTime / (el.duration * 0.96));
        setTypedCount(Math.max(1, Math.round(ratio * total)));
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [bubbleOpen, speaking, audioWarn, lineIdx, locale, fullLine]);

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
    };
  }, []);

  // Generous auto-hide ONLY after audio finishes so text never disappears mid-speech
  useEffect(() => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (!bubbleOpen || speaking) return;
    hideTimerRef.current = window.setTimeout(() => {
      setBubbleOpen(false);
    }, 10000);
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [bubbleOpen, speaking, lineIdx]);

  const playClip = (idx: number, lang: 'en' | 'fa') => {
    const el = audioRef.current;
    if (!el) return;
    setTypedCount(0);
    const src = `/audio/cat/${lang}-${idx % 5}.mp3`;
    if (el.getAttribute('src') !== src) {
      el.setAttribute('src', src);
      el.load();
    } else {
      el.currentTime = 0;
    }
    el.muted = false;
    el.volume = Math.min(1, Math.max(0, volume));
    const promise = el.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => {
          setAudioWarn(false);
          setSpeaking(true);
        })
        .catch(() => {
          setAudioWarn(true);
          setSpeaking(false);
          setTypedCount(CAT_LINES[lang][idx % 5].length);
        });
    }
  };

  const speakLine = (idx: number) => {
    osAudio.unlockAndBoot();
    if (muted) onUnmute();
    setLineIdx(idx);
    setBubbleOpen(true);
    setHop(true);
    window.setTimeout(() => setHop(false), 380);
    playClip(idx, locale);
  };

  const handleCatClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setActivityTick((n) => n + 1);
    osAudio.meow();
    const nextIdx = (lineIdx + 1) % lines.length;
    speakLine(nextIdx);
  };

  const handleReplay = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    speakLine(displayIdx);
  };

  const handleNext = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    speakLine((displayIdx + 1) % lines.length);
  };

  const handleClose = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setBubbleOpen(false);
    setSpeaking(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  if (hidden) return null;

  return (
    <div
      dir="ltr"
      className={`pointer-events-none fixed z-[35] flex flex-col items-end gap-1 select-none ${
        compact ? 'right-2 bottom-[58px]' : 'right-6 bottom-[52px]'
      }`}
    >
      {/* Persistent mounted audio element for reliable mobile + desktop playback */}
      <audio
        ref={audioRef}
        playsInline
        preload="auto"
        onEnded={() => {
          setTypedCount(fullLine.length);
          setSpeaking(false);
        }}
        onPause={() => setSpeaking(false)}
        onError={() => {
          setAudioWarn(true);
          setTypedCount(fullLine.length);
          setSpeaking(false);
        }}
      />

      {/* Crisp Live Subtitle Speech Bubble — always visible when talking */}
      {bubbleOpen && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          role="status"
          aria-live="polite"
          className={`pointer-events-auto pixel-frame relative mb-1.5 w-[min(286px,calc(100vw-24px))] border-[#0D0B18] p-3 shadow-[4px_4px_0_#0D0B18] ${
            darkWallpaper ? 'bg-[#17132A]/96 text-[#F5F2EB]' : 'bg-[#FAF8F3]/98 text-[#141122]'
          }`}
        >
          {/* Header row: speaking badge + close */}
          <div className="mb-1.5 flex items-center justify-between gap-2 border-b border-current/12 pb-1 text-[10px]">
            <span className="inline-flex items-center gap-1.5 font-bold">
              {speaking ? (
                <>
                  <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
                    <span className="h-2.5 w-[2.5px] animate-pulse rounded-xs" style={{ backgroundColor: accent }} />
                    <span className="h-3.5 w-[2.5px] animate-pulse rounded-xs delay-75" style={{ backgroundColor: accent }} />
                    <span className="h-2 w-[2.5px] animate-pulse rounded-xs delay-150" style={{ backgroundColor: accent }} />
                  </span>
                  <span style={{ color: accent }}>
                    {isRtl ? 'گربه در حال صحبت...' : 'Cat is speaking...'}
                  </span>
                </>
              ) : audioWarn ? (
                <span className="inline-flex items-center gap-1 text-[#F59E0B]">
                  <VolumeX className="h-3 w-3" />
                  <span>{isRtl ? 'متن آماده · لمس برای صدا' : 'Subtitle · tap for audio'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 opacity-75">
                  <Volume2 className="h-3 w-3" />
                  <span>
                    {isRtl ? `گربه ۵۱۲ · ${displayIdx + 1}/۵` : `Cat 512 · ${displayIdx + 1}/5`}
                  </span>
                </span>
              )}
            </span>

            <button
              type="button"
              onClick={handleClose}
              aria-label={isRtl ? 'بستن متن' : 'Close subtitle'}
              className="cursor-pointer rounded p-0.5 opacity-65 transition-opacity hover:bg-current/12 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Synchronized spoken text locked to real audio progress */}
          <p className="min-h-[2.8em] text-[12px] leading-relaxed font-medium sm:text-[12.5px]">
            {visibleText}
            {typedCount < fullLine.length && (
              <span
                aria-hidden="true"
                className="ms-0.5 inline-block h-3 w-1.5 animate-pulse align-middle"
                style={{ backgroundColor: accent }}
              />
            )}
          </p>

          {/* Compact verified academic stats strip */}
          <div className="mt-2 rounded-[2px] border border-current/12 bg-current/[0.045] px-2 py-1 font-mono text-[9.5px] font-semibold opacity-85">
            {CAT_PROFILE_SUMMARY[locale]}
          </div>

          {/* Footer controls: bio label + Replay + Next */}
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-current/12 pt-1.5 text-[10px]">
            <span className="truncate opacity-70">
              {vibing ? `♪ ${trackTitle}` : isRtl ? 'معرفی کوتاه امیرعلی' : 'About Amirali'}
            </span>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleReplay}
                title={isRtl ? 'پخش دوباره' : 'Replay'}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-current/25 px-1.5 py-0.5 font-semibold hover:bg-current/12"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                <span>{isRtl ? 'تکرار' : 'Replay'}</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                title={isRtl ? 'جمله بعدی' : 'Next line'}
                className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#0D0B18] px-1.5 py-0.5 font-bold text-[#141122]"
                style={{ backgroundColor: accent }}
              >
                <span>{isRtl ? 'بعدی' : 'Next'}</span>
                <SkipForward className="h-2.5 w-2.5" />
              </button>
            </div>
          </div>

          {/* Pixel speech tail pointing straight down to the cat */}
          <span
            aria-hidden="true"
            className={`absolute -bottom-1.5 right-7 h-2.5 w-2.5 rotate-45 border-r-2 border-b-2 border-[#0D0B18] ${
              darkWallpaper ? 'bg-[#17132A]' : 'bg-[#FAF8F3]'
            }`}
          />
        </div>
      )}

      {/* Subtle idle cue pill when bubble closed so visitors know cat talks! */}
      {!bubbleOpen && !compact && (
        <span
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`pointer-events-none mb-0.5 rounded-[3px] border border-[#0D0B18] px-1.5 py-0.5 text-[9.5px] font-bold shadow-[2px_2px_0_#0D0B18] transition-opacity ${
            darkWallpaper ? 'bg-[#17132A]/90 text-[#FDE68A]' : 'bg-[#FAF8F3]/95 text-[#141122]'
          }`}
        >
          {idleHint
            ? vibing
              ? isRtl ? `داریم گوش می‌کنیم: ${trackTitle}` : `Now playing: ${trackTitle}`
              : isRtl ? 'یک پروژه را باز کن؛ معرفیش می‌کنم ✦' : 'Open a project for its audio intro ✦'
            : isRtl ? 'معرفی امیرعلی ✦' : 'About Amirali ✦'}
        </span>
      )}

      {/* Uncropped floating 512px pixel cat sitting right on the taskbar floor */}
      <button
        type="button"
        onClick={handleCatClick}
        onMouseEnter={() => {
          setIdleHint(false);
          setActivityTick((n) => n + 1);
        }}
        aria-label={isRtl ? 'معرفی کوتاه امیرعلی با گربه پیکسلی' : 'Short bio of Amirali via 512px pixel cat'}
        title={isRtl ? 'برای شنیدن و دیدن معرفی امیرعلی کلیک کن!' : 'Click to hear a short intro of Amirali!'}
        className={`pointer-events-auto group relative flex cursor-pointer items-end justify-center bg-transparent p-0 transition-transform duration-200 focus:outline-none ${
          hop ? '-translate-y-3 scale-105' : 'hover:-translate-y-1 hover:scale-105'
        }`}
      >
        <img
          src={PIXEL_CAT_512_SRC}
          alt={isRtl ? 'گربه پیکسلی ۵۱۲ بیتی' : '512px pixel cat'}
          className={`pixel-art object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.52)] ${
            compact ? 'h-14 w-14' : 'h-20 w-20'
          }`}
          style={{
            animation: vibing
              ? 'cat-vibe 0.6s ease-in-out infinite alternate'
              : 'cat-breathe 3.6s ease-in-out infinite',
          }}
        />
        {vibing && (
          <span
            aria-hidden="true"
            className="absolute -top-1 left-0 rounded-[2px] border border-[#0D0B18] px-1 font-pixel text-[8px] font-bold text-[#141122] shadow-[1px_1px_0_#0D0B18]"
            style={{ backgroundColor: accent }}
          >
            ♪
          </span>
        )}
      </button>
    </div>
  );
}
