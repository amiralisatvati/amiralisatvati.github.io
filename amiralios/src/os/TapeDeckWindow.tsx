import { ArrowUpRight, Mic, Pause, Play, SkipBack, SkipForward, Square } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MINI_PROJECTS } from '../concepts/data';
import { osAudio } from './audioEngine';
import { speakWithBrowser, stopBrowserSpeech } from './ttsClient';

interface TapeDeckWindowProps {
  trackIdx: number;
  playing: boolean;
  autoPodcastNonce?: number;
  muted?: boolean;
  onUnmute?: () => void;
  onSelectTrack: (idx: number) => void;
  onTogglePlay: () => void;
  onSpeakingChange?: (speaking: boolean) => void;
  locale: 'en' | 'fa';
}

const PODCAST_SCRIPTS: Record<string, { fa: string; en: string }> = {
  'data-analysis': {
    fa: 'قسمت اول، تحلیل داده با آر: پردازش تصویر و ساخت گیف با پکیج مجیک، وب‌اسکریپینگ شعر فارسی و تحلیل متن و شبکه.',
    en: 'Episode one, Data Analysis in R: image processing and GIF pipelines with magick, Persian poetry scraping, and network analysis.',
  },
  ml: {
    fa: 'قسمت دوم، نوت‌بوک‌های یادگیری ماشین: تمرین‌های عملی پایتون با سایکیت‌لرن برای مدل‌سازی با نظارت و بدون نظارت و ارزیابی مدل.',
    en: 'Episode two, Machine Learning Notebooks: hands-on Python and scikit-learn exercises covering supervised and unsupervised models.',
  },
  hr: {
    fa: 'قسمت سوم، داشبورد منابع انسانی: تبدیل داده‌های کارکنان در پاور بی‌آی و دکس به شاخص‌های روشن مدیریتی.',
    en: 'Episode three, HR Analytics: transforming workforce data in Power BI and DAX into crisp management KPIs.',
  },
  simulation: {
    fa: 'قسمت چهارم، آزمایشگاه شبیه‌سازی: پیاده‌سازی مولدهای تصادفی، تبدیل باکس-مولر و مونت‌کارلو با زبان آر.',
    en: 'Episode four, Simulation Lab: random generators, Box-Muller transforms, and Monte Carlo methods implemented in R.',
  },
  shiny: {
    fa: 'قسمت پنجم، اپلیکیشن آر شایْنی: ساخت و انتشار یک وب‌اپلیکیشن آماری تعاملی برای بررسی زنده داده‌ها.',
    en: 'Episode five, R Shiny App: a live deployed interactive statistical web application built with R and Shiny.',
  },
  'uni-codes': {
    fa: 'قسمت ششم، کدهای دانشگاهی: بیش از چهل اسکریپت آر از دروس آمار شامل رگرسیون، واریانس‌تورم، کی‌ان‌ان و داده‌های پزشکی.',
    en: 'Episode six, University Codes: over forty R scripts from Statistics coursework covering regression, VIF, KNN, and medical datasets.',
  },
  'python-r': {
    fa: 'قسمت هفتم، اسکریپت‌های پایتون و آر: پیاده‌سازی‌های مشترک و مقایسه‌ای تحلیل داده در دو زبان محبوب آمار.',
    en: 'Episode seven, Python & R Scripts: side-by-side statistical analysis and coding implementations across Python and R.',
  },
  noqte: {
    fa: 'قسمت هشتم، نقطه‌مکث: یک تجربه وب خلاقانه و فارسی که مخاطب را به درنگ، نفس عمیق و مشاهده دقیق دعوت می‌کند.',
    en: 'Episode eight, Noqte Maks: a poetic Persian creative web build inviting visitors to pause, breathe, and look closer.',
  },
  filimo: {
    fa: 'قسمت نهم، داشبورد فیلیمو: کشف الگوهای محتوایی و رفتار مخاطبان با پاور بی‌آی و دکس.',
    en: 'Episode nine, Filimo BI: exploring content patterns and audience metrics using Power BI and DAX.',
  },
  'forage-cba': {
    fa: 'قسمت دهم، شبیه‌سازی کامن‌ولث بنک: تجربه مجازی علم داده شامل تجمیع داده، ناشناس‌سازی و طراحی پایگاه داده.',
    en: 'Episode ten, Commonwealth Bank Simulation: Forage data science virtual experience covering aggregation, anonymisation, and database design.',
  },
  rview: {
    fa: 'قسمت یازدهم، پکیج آر ویو: یک پکیج گزارش‌سازی برای زبان آر که خروجی تحلیل‌های آماری را به گزارش‌های اچ‌تی‌ام‌ال منظم، ساختاریافته و خوانا تبدیل می‌کند تا ارائه نتایج به ساده‌ترین شکل انجام شود.',
    en: 'Episode eleven, RView Package: an open-source R reporting package that turns statistical outputs and summaries into clean, structured HTML reports ready to share.',
  },
};

export function TapeDeckWindow({
  trackIdx,
  playing,
  autoPodcastNonce = 0,
  muted = false,
  onUnmute,
  onSelectTrack,
  onTogglePlay,
  onSpeakingChange,
  locale,
}: TapeDeckWindowProps) {
  const isRtl = locale === 'fa';
  const active = MINI_PROJECTS[trackIdx] ?? MINI_PROJECTS[0];
  const activeTitle = isRtl ? active.titleFa : active.title;
  const script = PODCAST_SCRIPTS[active.id]?.[locale] ?? `${activeTitle} — ${active.stack}`;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [podStatus, setPodStatus] = useState<'idle' | 'playing' | 'blocked'>('idle');
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [barTick, setBarTick] = useState(0);

  useEffect(() => {
    const isSpeaking = podStatus === 'playing';
    onSpeakingChange?.(isSpeaking);
    osAudio.setDucking(isSpeaking);
    if (!isSpeaking) return;
    const t = window.setInterval(() => setBarTick((n) => n + 1), 130);
    return () => window.clearInterval(t);
  }, [podStatus, onSpeakingChange]);

  useEffect(() => {
    if (muted && audioRef.current) {
      audioRef.current.pause();
      setPodStatus((s) => (s === 'playing' ? 'idle' : s));
    }
  }, [muted]);

  useEffect(() => {
    const el = audioRef.current;
    return () => {
      stopBrowserSpeech();
      osAudio.setDucking(false);
      el?.pause();
    };
  }, []);

  const stopPodcast = () => {
    stopBrowserSpeech();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore before metadata loads
      }
    }
    setProgress(0);
    setPodStatus('idle');
  };

  const playPodcastFor = (idx: number, fromUserGesture: boolean) => {
    const proj = MINI_PROJECTS[idx] ?? MINI_PROJECTS[0];
    const title = isRtl ? proj.titleFa : proj.title;
    const text = PODCAST_SCRIPTS[proj.id]?.[locale] ?? `${title} — ${proj.stack}`;
    stopBrowserSpeech();
    if (fromUserGesture && muted) onUnmute?.();

    if (import.meta.env.PROD) {
      setProgress(0);
      setDuration(0);
      const started = speakWithBrowser(
        text,
        locale,
        () => setPodStatus('idle'),
        () => setPodStatus('blocked')
      );
      setPodStatus(started ? 'playing' : 'blocked');
      return;
    }

    const audio = audioRef.current;
    if (!audio) {
      setPodStatus('blocked');
      return;
    }

    const src = `/audio/podcast/${locale}-${proj.id}.mp3`;
    audio.pause();
    audio.muted = false;
    audio.volume = 1;
    audio.src = src;
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore before ready
    }
    setProgress(0);

    audio.onloadedmetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    audio.ontimeupdate = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setProgress(audio.currentTime / audio.duration);
      }
    };
    audio.onplay = () => setPodStatus('playing');
    audio.onended = () => {
      setProgress(0);
      setPodStatus('idle');
    };
    audio.onerror = () => {
      // Fall back to browser speech ONLY if the saved MP3 fails to load
      const started = speakWithBrowser(
        text,
        locale,
        () => setPodStatus('idle'),
        () => setPodStatus('blocked')
      );
      setPodStatus(started ? 'playing' : 'blocked');
    };

    setPodStatus('playing');
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setPodStatus('blocked');
      });
    }
  };

  useEffect(() => {
    if (autoPodcastNonce > 0) {
      playPodcastFor(trackIdx, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPodcastNonce]);

  const handleSelectTape = (idx: number) => {
    onSelectTrack(idx);
    playPodcastFor(idx, true);
  };

  const isActiveSpin = playing || podStatus === 'playing';
  const fmtSec = (s: number) =>
    s > 0 ? `0:${String(Math.floor(s)).padStart(2, '0')}` : '0:10';

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="bg-[#161326] p-4 text-[#F3F0E8]">
      {/* Persistent mounted audio element for reliable cross-browser / mobile playback */}
      <audio
        ref={audioRef}
        playsInline
        preload="auto"
        src={`/audio/podcast/${locale}-${active.id}.mp3`}
        className="hidden"
      />

      <div className="pixel-frame border-[#0D0B18] bg-[#0E0B1A] p-3.5">
        <div className="flex items-center justify-between font-pixel text-[9px] text-[#F3F0E8]/70">
          <span className="flex items-center gap-1.5">
            <Mic className="h-3 w-3" style={{ color: active.accent }} />
            <span>{isRtl ? `پادکست پروژه · ${active.index}` : `PROJECT PODCAST · ${active.index}`}</span>
          </span>
          <span style={{ color: active.accent }}>
            {podStatus === 'playing'
              ? isRtl
                ? 'در حال پخش'
                : 'ON AIR'
              : podStatus === 'blocked'
                ? isRtl
                  ? 'دکمه پخش را بزن'
                  : 'TAP PLAY'
                : playing
                  ? isRtl
                    ? 'موزیک'
                    : 'MUSIC'
                  : isRtl
                    ? 'ذخیره‌شده'
                    : 'SAVED AUDIO'}
          </span>
        </div>

        <div
          className="mt-2.5 rounded-[4px] border-2 border-[#0D0B18] p-3 text-[#111318] shadow-[inset_0_2px_0_rgba(255,255,255,0.3)] transition-colors duration-300"
          style={{ backgroundColor: active.accent }}
        >
          <div className="flex items-center justify-between rounded-[3px] border-2 border-[#0D0B18] bg-[#FAF8F3] px-2.5 py-1.5">
            <span className="truncate font-pixel text-xs font-bold">{activeTitle}</span>
            <span className="shrink-0 font-mono text-[10px] font-bold">EP·{active.index}</span>
          </div>

          <div className="mt-2.5 flex items-center justify-center gap-8 rounded-[3px] border-2 border-[#0D0B18] bg-[#141122] py-3">
            {[0, 1].map((reel) => (
              <div
                key={reel}
                className={`flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-[#F3F0E8]/85 ${
                  isActiveSpin ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '2.2s' }}
              >
                <div className="h-1.5 w-5 rounded-[1px] bg-[#F3F0E8]/85" />
              </div>
            ))}
          </div>
        </div>

        {/* Saved audio progress bar */}
        <div className="mt-2.5 flex items-center gap-2 font-mono text-[10px] text-white/60">
          <div className="h-1.5 flex-1 overflow-hidden rounded-[2px] border border-[#0D0B18] bg-[#19152E]">
            <div
              className="h-full transition-[width] duration-150"
              style={{
                width: `${Math.min(100, Math.max(0, progress * 100))}%`,
                backgroundColor: active.accent,
              }}
            />
          </div>
          <span className="tabular-nums">{fmtSec(duration)}</span>
        </div>

        <div className="mt-2 rounded-[4px] border-2 border-[#0D0B18] bg-[#19152E] px-3 py-2 text-[11.5px] leading-relaxed text-[#F3F0E8]/90">
          {script}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSelectTape((trackIdx - 1 + MINI_PROJECTS.length) % MINI_PROJECTS.length)}
              aria-label={isRtl ? 'اپیزود قبلی' : 'Previous tape'}
              className="pixel-btn inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center border-[#0D0B18] bg-[#241E3E] hover:bg-[#332B54]"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (podStatus === 'playing') stopPodcast();
                else playPodcastFor(trackIdx, true);
              }}
              className="pixel-btn inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 border-[#0D0B18] px-3 font-pixel text-[9.5px] font-bold text-[#141122]"
              style={{ backgroundColor: active.accent }}
            >
              {podStatus === 'playing' ? (
                <Square className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Mic className="h-3.5 w-3.5" />
              )}
              <span>
                {podStatus === 'playing'
                  ? isRtl
                    ? 'توقف'
                    : 'STOP'
                  : isRtl
                    ? 'پخش پادکست'
                    : 'PODCAST'}
              </span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              title={isRtl ? 'موسیقی پس‌زمینه' : 'Background groove'}
              aria-label={playing ? (isRtl ? 'توقف موزیک' : 'Pause music') : isRtl ? 'پخش موزیک' : 'Play music'}
              className="pixel-btn inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center border-[#0D0B18] bg-[#241E3E] hover:bg-[#332B54]"
            >
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => handleSelectTape((trackIdx + 1) % MINI_PROJECTS.length)}
              aria-label={isRtl ? 'اپیزود بعدی' : 'Next tape'}
              className="pixel-btn inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center border-[#0D0B18] bg-[#241E3E] hover:bg-[#332B54]"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="flex h-5 items-end gap-1" aria-hidden="true">
            {[0.4, 0.9, 0.6, 1, 0.5, 0.8].map((h, i) => {
              const dynamic =
                podStatus === 'playing'
                  ? 0.25 + ((Math.sin(barTick * 0.8 + i * 1.4) + 1) / 2) * 0.75
                  : playing
                    ? h
                    : 0.2;
              return (
                <span
                  key={i}
                  className="w-1.5 transition-all duration-150"
                  style={{ height: `${dynamic * 100}%`, backgroundColor: active.accent }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between font-mono text-[10px] text-[#F3F0E8]/65">
        <span className="truncate">{active.stack}</span>
        {(active.github || active.liveUrl) && (
          <a
            href={active.github || active.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="ms-2 inline-flex shrink-0 items-center gap-0.5 text-[#FDE68A] hover:underline"
          >
            {active.github ? 'GitHub' : isRtl ? 'دمو زنده' : 'Live'}
            <ArrowUpRight className="h-3 w-3" />
          </a>
        )}
      </div>

      <div className="mt-2.5 grid max-h-44 grid-cols-2 gap-1.5 overflow-y-auto sm:grid-cols-3">
        {MINI_PROJECTS.map((p, i) => {
          const isCurr = i === trackIdx;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => handleSelectTape(i)}
              className={`pixel-btn cursor-pointer border-[#0D0B18] px-2 py-2 text-start font-mono text-[10px] ${
                isCurr ? 'text-[#141122]' : 'bg-[#0E0B1A] text-[#F3F0E8]/85 hover:bg-[#241E3E]'
              }`}
              style={isCurr ? { backgroundColor: p.accent } : undefined}
            >
              <span className="block font-pixel text-[8.5px] font-bold">EP {p.index}</span>
              <span className="mt-0.5 block truncate">{isRtl ? p.titleFa : p.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
