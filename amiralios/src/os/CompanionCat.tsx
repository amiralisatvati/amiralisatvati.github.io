import { SkipForward, Square, Volume2, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { osAudio } from './audioEngine';
import { PixelCatSprite } from './PixelCat';
import { speakWithBrowser, stopBrowserSpeech } from './ttsClient';

interface CompanionCatProps {
  vibing: boolean;
  trackTitle: string;
  locale: 'en' | 'fa';
  accent: string;
  muted: boolean;
  darkWallpaper?: boolean;
  hidden?: boolean;
  compact?: boolean;
  onSpeakingChange?: (speaking: boolean) => void;
}

const CAT_LINES = {
  fa: [
    'سلام! خوش اومدی به دسکتاپ امیرعلی؛ آمار و خلاقیت کنار هم.',
    'تحلیل دقیق، طراحی تمیز — دنیای امیرعلی همینه!',
    'با آر، پایتون و پاور بی‌آی عددها جون می‌گیرن.',
    'یه سر به پوشه پروژه‌ها بزن، کلی ایده جالب اینجاست.',
    'آمار دانشگاه فردوسی مشهد، با یه حس و حال تازه!',
  ],
  en: [
    'Hey! Welcome to Amirali’s desk — where statistics meets playful design.',
    'Clean analysis, sharp visuals — that is the vibe here.',
    'R, Python, and Power BI turned into clear stories.',
    'Open the projects folder and explore the craft.',
    'Ferdowsi University Statistics, built beyond templates.',
  ],
};

/**
 * Pure 512px pixel-art orange tabby cat companion.
 * Uses the browser's built-in speech synthesis so the static GitHub Pages build
 * does not depend on private audio files or a server-side voice endpoint.
 */
export function CompanionCat({
  vibing,
  trackTitle,
  locale,
  accent,
  muted,
  darkWallpaper = true,
  hidden = false,
  compact = false,
  onSpeakingChange,
}: CompanionCatProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const mouthTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);

  const [catFrame, setCatFrame] = useState(0);
  const [tilt, setTilt] = useState(0);
  const [hop, setHop] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  const [lineIdx, setLineIdx] = useState(0);
  const [activeText, setActiveText] = useState<string | null>(null);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [status, setStatus] = useState<'idle' | 'speaking'>('idle');
  const [mouthOpen, setMouthOpen] = useState(0);
  const [hasSpokenOnce, setHasSpokenOnce] = useState(false);
  const [sleepy, setSleepy] = useState(false);

  const isRtl = locale === 'fa';

  useEffect(() => {
    const t = window.setInterval(() => setCatFrame((f) => f + 1), 340);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      setTilt(Math.max(-8, Math.min(8, dx / 55)));
      setSleepy(false);
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => setSleepy(true), 35000);
    };
    idleTimerRef.current = window.setTimeout(() => setSleepy(true), 35000);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const isSpeaking = status === 'speaking';
    onSpeakingChange?.(isSpeaking);
    osAudio.setDucking(isSpeaking);
    if (isSpeaking) {
      mouthTimerRef.current = window.setInterval(() => {
        setMouthOpen(0.35 + Math.random() * 0.65);
      }, 105);
    } else {
      setMouthOpen(0);
      if (mouthTimerRef.current !== null) {
        window.clearInterval(mouthTimerRef.current);
        mouthTimerRef.current = null;
      }
    }
    return () => {
      if (mouthTimerRef.current !== null) {
        window.clearInterval(mouthTimerRef.current);
        mouthTimerRef.current = null;
      }
    };
  }, [status, onSpeakingChange]);

  useEffect(() => {
    if (muted) {
      stopBrowserSpeech();
      setStatus('idle');
    }
  }, [muted]);

  useEffect(() => {
    if (vibing && status === 'idle' && !bubbleDismissed) {
      const msg = `♫ ${trackTitle}`;
      setActiveText(msg);
      const t = window.setTimeout(() => {
        setActiveText((curr) => (curr === msg ? null : curr));
      }, 2400);
      return () => window.clearTimeout(t);
    }
  }, [vibing, trackTitle, status, bubbleDismissed]);

  useEffect(() => {
    return () => {
      stopBrowserSpeech();
      osAudio.setDucking(false);
    };
  }, []);

  const stopSpeech = () => {
    stopBrowserSpeech();
    setStatus('idle');
  };

  const speakIntro = (forcedIndex?: number) => {
    const lines = CAT_LINES[locale];
    const idx = forcedIndex !== undefined ? forcedIndex % lines.length : lineIdx % lines.length;
    const line = lines[idx];

    stopSpeech();
    setBubbleDismissed(false);
    setHasSpokenOnce(true);
    setActiveText(line);
    setLineIdx((idx + 1) % lines.length);

    osAudio.unlockAndBoot();
    if (!muted) osAudio.meow();
    setHop(true);
    window.setTimeout(() => setHop(false), 360);

    if (muted) {
      setStatus('idle');
      return;
    }

    const started = speakWithBrowser(
      line,
      locale,
      () => setStatus('idle'),
      () => setStatus('idle')
    );
    setStatus(started ? 'speaking' : 'idle');
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (compact || (e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      sx: e.clientX,
      sy: e.clientY,
      ox: e.clientX - r.left,
      oy: e.clientY - r.top,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 5) d.moved = true;
    if (!d.moved) return;
    const nx = Math.max(8, Math.min(window.innerWidth - 136, e.clientX - d.ox));
    const ny = Math.max(48, Math.min(window.innerHeight - 170, e.clientY - d.oy));
    setPos({ x: nx, y: ny });
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const d = dragRef.current;
    dragRef.current = null;
    if (compact || (d && !d.moved)) {
      speakIntro();
    }
  };

  const posStyle: React.CSSProperties =
    !compact && pos
      ? { left: `${pos.x}px`, top: `${pos.y}px` }
      : compact
        ? { right: '14px', bottom: '70px' }
        : { right: '26px', bottom: '68px' };

  if (hidden) return null;

  const spriteSize = compact ? 74 : 114;
  const showBubble = !bubbleDismissed && (activeText || (!hasSpokenOnce && !compact));

  return (
    <div
      ref={ref}
      style={posStyle}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      role="button"
      tabIndex={0}
      aria-label={isRtl ? 'گربه سخنگوی پیکسلی ۵۱۲' : '512px talking pixel cat companion'}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          speakIntro();
        }
      }}
      className={`fixed z-30 flex flex-col items-end select-none ${
        compact ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      {/* Crisp bilingual frosted speech bubble */}
      {showBubble && (
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`mb-2 rounded-2xl border px-3 py-2 backdrop-blur-xl transition-all duration-200 ${
            compact ? 'max-w-[215px]' : 'max-w-[260px]'
          } ${
            darkWallpaper
              ? 'border-white/15 bg-[#121620]/88 text-[#F5F2EB] shadow-[0_14px_34px_rgba(0,0,0,0.42)]'
              : 'border-[#111318]/12 bg-white/92 text-[#111318] shadow-[0_14px_30px_rgba(17,19,24,0.16)]'
          }`}
        >
          {!activeText && !hasSpokenOnce ? (
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <Volume2 className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
              <span>{isRtl ? 'روی گربه بزن تا صحبت کنه!' : 'Tap the cat to hear it!'}</span>
            </div>
          ) : (
            <>
              <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold opacity-75">
                <span className="flex items-center gap-1.5">
                  {status === 'speaking' && (
                    <span className="flex h-2.5 items-end gap-[2px]">
                      {[0.5, 1, 0.7].map((h, idx) => (
                        <span
                          key={idx}
                          className="w-[2px] rounded-full transition-all duration-100"
                          style={{
                            height: `${Math.max(3, (h * 0.4 + mouthOpen * 0.6) * 10)}px`,
                            backgroundColor: accent,
                          }}
                        />
                      ))}
                    </span>
                  )}
                  <span>
                    {status === 'speaking'
                      ? isRtl
                        ? 'در حال پخش صدا'
                        : 'Speaking'
                      : isRtl
                        ? 'صدای ذخیره‌شده'
                        : 'Saved voice'}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    stopSpeech();
                    setBubbleDismissed(true);
                  }}
                  aria-label={isRtl ? 'بستن پیام' : 'Dismiss bubble'}
                  className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>

              <p className="text-[11.5px] leading-snug">{activeText}</p>

              <div className="mt-2 flex items-center justify-end gap-1.5">
                {status === 'speaking' && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      stopSpeech();
                    }}
                    aria-label={isRtl ? 'توقف' : 'Stop'}
                    className={`inline-flex min-h-[28px] min-w-[28px] cursor-pointer items-center justify-center rounded-md px-2 py-0.5 text-[10px] font-medium ${
                      darkWallpaper ? 'bg-white/12 text-white' : 'bg-[#111318]/10 text-[#111318]'
                    }`}
                  >
                    <Square className="h-2.5 w-2.5 fill-current" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakIntro();
                  }}
                  style={{ backgroundColor: accent }}
                  className="inline-flex min-h-[28px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-0.5 text-[10.5px] font-semibold text-[#111318]"
                >
                  <SkipForward className="h-3 w-3" />
                  <span>{isRtl ? 'بعدی' : 'Next'}</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Pure 512px Pixel-Art Orange Tabby Cat */}
      <div
        className="relative flex items-center justify-center self-center transition-transform duration-200 ease-out"
        style={{
          transform: `rotate(${tilt * 0.4}deg) translateY(${hop ? -16 : 0}px) scale(${hop ? 1.07 : 1})`,
        }}
      >
        {status === 'speaking' && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute h-20 w-20 animate-ping rounded-full opacity-20 sm:h-28 sm:w-28"
            style={{ backgroundColor: '#FDA4AF' }}
          />
        )}

        {status === 'speaking' && (
          <span className="pointer-events-none absolute -top-2 -start-1 animate-bounce text-sm text-[#FDA4AF]">
            ♥
          </span>
        )}

        {sleepy && status === 'idle' && !vibing && (
          <span className="pointer-events-none absolute -top-3 end-0 animate-pulse font-mono text-[10px] font-bold text-[#FDE68A] drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
            zZz
          </span>
        )}

        <div className={vibing || status === 'speaking' ? 'animate-cat-bob' : ''}>
          <PixelCatSprite
            frame={status === 'speaking' || vibing ? catFrame : Math.floor(catFrame / 2)}
            sleeping={sleepy && status === 'idle' && !vibing}
            facing={tilt >= 0 ? -1 : 1}
            size={spriteSize}
          />
        </div>
      </div>
    </div>
  );
}
