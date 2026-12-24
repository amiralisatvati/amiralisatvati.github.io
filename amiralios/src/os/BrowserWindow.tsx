import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CircleDot,
  Disc3,
  Droplets,
  ExternalLink,
  FolderOpen,
  Github,
  Globe,
  Linkedin,
  MoonStar,
  RotateCw,
  Terminal,
} from 'lucide-react';
import { useState } from 'react';
import { BLOG_ARTICLES, MINI_PROJECTS, RESUME_SUMMARY, SKILL_EVIDENCE } from '../concepts/data';
import { osAudio } from './audioEngine';
import { NoqtePreview } from './NoqtePreview';
import { StudyRoom } from './StudyRoom';

type BrowserTab = 'site' | 'study' | 'hr' | 'shiny' | 'noqte';
type PageKey = 'home' | 'work' | 'blog' | 'about' | 'contact';

const EXTERNAL_TABS: Record<'hr' | 'shiny', { url: string; titleFa: string; titleEn: string; accent: string }> = {
  hr: {
    url: 'https://www.tahlilgary.com/powerbi-portfolio/project/hr-management-amirali-satvati',
    titleFa: 'داشبورد منابع انسانی',
    titleEn: 'HR · Power BI',
    accent: '#E8795A',
  },
  shiny: {
    url: 'https://7z3yh3-amirali-satvati.shinyapps.io/Desktop/',
    titleFa: 'اپلیکیشن با R',
    titleEn: 'R Shiny App',
    accent: '#2563EB',
  },
};

interface BrowserWindowProps {
  locale: 'en' | 'fa';
  blurAmount?: number;
  trackIdx: number;
  playing: boolean;
  ambientRain: boolean;
  catPets: number;
  muted: boolean;
  onBlurChange?: (px: number) => void;
  onOpenFolder: (folderId?: string) => void;
  onPlayOnDeck: (index: number) => void;
  onTogglePlay: () => void;
  onSelectTrack: (index: number) => void;
  onToggleAmbientRain: () => void;
  onPetCat: () => void;
  onOpenFullStudyRoom: () => void;
}

const ROUTES: Record<PageKey, { path: string; en: string; fa: string }> = {
  home: { path: '/', en: 'Home', fa: 'خانه' },
  work: { path: '/work', en: 'Work', fa: 'پروژه‌ها' },
  blog: { path: '/blog', en: 'Notes', fa: 'مقالات' },
  about: { path: '/about', en: 'About', fa: 'درباره' },
  contact: { path: '/contact', en: 'Contact', fa: 'تماس' },
};

const AMIRALI_AVATAR = '/assets/aistudio/image_ca0c7dce.png';

export function BrowserWindow({
  locale,
  blurAmount = 14,
  trackIdx,
  playing,
  ambientRain,
  catPets,
  muted,
  onBlurChange,
  onOpenFolder,
  onPlayOnDeck,
  onTogglePlay,
  onSelectTrack,
  onToggleAmbientRain,
  onPetCat,
  onOpenFullStudyRoom,
}: BrowserWindowProps) {
  const isRtl = locale === 'fa';
  const [activeTab, setActiveTab] = useState<BrowserTab>('site');
  const [history, setHistory] = useState<PageKey[]>(['home']);
  const [histIdx, setHistIdx] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [glassMenuOpen, setGlassMenuOpen] = useState(false);
  const [localBlur, setLocalBlur] = useState(blurAmount);
  const effectiveBlur = onBlurChange ? blurAmount : localBlur;
  const setBlur = (v: number) => (onBlurChange ? onBlurChange(v) : setLocalBlur(v));
  const surfaceOpacity = Math.max(0.84, 1 - (effectiveBlur / 28) * 0.14);

  const page = history[histIdx];

  const switchTab = (next: BrowserTab) => {
    if (next === activeTab) return;
    osAudio.blip(next === 'study' ? 660 : 580);
    setActiveTab(next);
  };

  const navigate = (next: PageKey) => {
    if (activeTab !== 'site') setActiveTab('site');
    if (next === page) return;
    osAudio.blip(600);
    const trimmed = history.slice(0, histIdx + 1);
    setHistory([...trimmed, next]);
    setHistIdx(trimmed.length);
  };

  const goBack = () => {
    if (activeTab === 'study' || histIdx <= 0) return;
    osAudio.blip(500);
    setHistIdx((i) => i - 1);
  };

  const goForward = () => {
    if (activeTab === 'study' || histIdx >= history.length - 1) return;
    osAudio.blip(640);
    setHistIdx((i) => i + 1);
  };

  const refresh = () => {
    osAudio.blip(720);
    setSpinning(true);
    window.setTimeout(() => setSpinning(false), 450);
  };

  const addressUrl =
    activeTab === 'study'
      ? 'study.room/night-focus'
      : activeTab === 'hr'
        ? EXTERNAL_TABS.hr.url
        : activeTab === 'shiny'
          ? EXTERNAL_TABS.shiny.url
          : activeTab === 'noqte'
            ? 'github.com/amiralisatvati/noqte-maks'
            : `amiralisatvati.github.io${ROUTES[page].path}`;

  const isDarkChrome = activeTab === 'study';
  const liveExternalUrl =
    activeTab === 'hr'
      ? EXTERNAL_TABS.hr.url
      : activeTab === 'shiny'
        ? EXTERNAL_TABS.shiny.url
        : activeTab === 'noqte'
          ? 'https://github.com/amiralisatvati/noqte-maks'
          : 'https://amiralisatvati.github.io/';

  return (
    <div
      className="flex h-full flex-col text-[#141122] transition-[background-color] duration-200"
      style={{
        backgroundColor: isDarkChrome
          ? '#0E0C1B'
          : `rgba(244, 239, 228, ${surfaceOpacity})`,
      }}
    >
      {/* 512px HD Pixel Browser Tab Strip (Scrollable 5 Live Tabs) */}
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="no-scrollbar flex items-end gap-1 overflow-x-auto border-b-2 border-[#0D0B18] bg-[#1D1932] px-2 pt-2"
      >
        <button
          type="button"
          onClick={() => switchTab('site')}
          className={`flex shrink-0 cursor-pointer items-center gap-1.5 border-2 border-b-0 px-2.5 py-1.5 transition-colors ${
            activeTab === 'site'
              ? 'border-[#0D0B18] bg-[#E8E2D4] text-[#141122] shadow-[inset_0_2px_0_rgba(255,255,255,0.75)]'
              : 'border-[#0D0B18]/70 bg-[#2C2747] text-[#E6E2F5]/78 hover:bg-[#3A335C] hover:text-white'
          }`}
        >
          <img
            src={AMIRALI_AVATAR}
            alt=""
            className="pixel-art h-3.5 w-3.5 shrink-0 border border-[#0D0B18] object-cover"
          />
          <span className="whitespace-nowrap font-pixel text-[9px]">
            {isRtl ? 'سایت من' : 'amirali.web'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('study')}
          className={`flex shrink-0 cursor-pointer items-center gap-1.5 border-2 border-b-0 px-2.5 py-1.5 transition-colors ${
            activeTab === 'study'
              ? 'border-[#0D0B18] bg-[#151229] text-[#FDE68A] shadow-[inset_0_2px_0_rgba(253,230,138,0.3)]'
              : 'border-[#0D0B18]/70 bg-[#2C2747] text-[#E6E2F5]/78 hover:bg-[#3A335C] hover:text-[#FDE68A]'
          }`}
        >
          <MoonStar className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
          <span className="whitespace-nowrap font-pixel text-[9px]">
            {isRtl ? 'اتاق شب' : 'study.room'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('hr')}
          className={`flex shrink-0 cursor-pointer items-center gap-1.5 border-2 border-b-0 px-2.5 py-1.5 transition-colors ${
            activeTab === 'hr'
              ? 'border-[#0D0B18] bg-[#E8E2D4] text-[#141122]'
              : 'border-[#0D0B18]/70 bg-[#2C2747] text-[#E6E2F5]/78 hover:bg-[#3A335C] hover:text-white'
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5 shrink-0 text-[#E8795A]" />
          <span className="whitespace-nowrap font-pixel text-[9px]">
            {isRtl ? 'پاور بی‌آی HR' : 'HR · BI'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('shiny')}
          className={`flex shrink-0 cursor-pointer items-center gap-1.5 border-2 border-b-0 px-2.5 py-1.5 transition-colors ${
            activeTab === 'shiny'
              ? 'border-[#0D0B18] bg-[#E8E2D4] text-[#141122]'
              : 'border-[#0D0B18]/70 bg-[#2C2747] text-[#E6E2F5]/78 hover:bg-[#3A335C] hover:text-white'
          }`}
        >
          <Terminal className="h-3.5 w-3.5 shrink-0 text-[#60A5FA]" />
          <span className="whitespace-nowrap font-pixel text-[9px]">
            {isRtl ? 'اپ R' : 'R App'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => switchTab('noqte')}
          className={`flex shrink-0 cursor-pointer items-center gap-1.5 border-2 border-b-0 px-2.5 py-1.5 transition-colors ${
            activeTab === 'noqte'
              ? 'border-[#0D0B18] bg-[#F7F5F0] text-[#141122]'
              : 'border-[#0D0B18]/70 bg-[#2C2747] text-[#E6E2F5]/78 hover:bg-[#3A335C] hover:text-white'
          }`}
        >
          <CircleDot className="h-3.5 w-3.5 shrink-0 text-[#FDA4AF]" />
          <span className="whitespace-nowrap font-pixel text-[9px]">
            {isRtl ? 'نقطه مکث' : 'Noqte'}
          </span>
        </button>
      </div>

      {/* 512px HD Pixel Browser Chrome Bar */}
      <div
        className={`sticky top-0 z-20 flex items-center gap-2 border-b-2 border-[#0D0B18] px-3 py-2 transition-[box-shadow,border-color] duration-200 ${
          activeTab === 'study'
            ? 'bg-[#151229] text-[#F3F0E8]'
            : 'text-[#141122] hover:shadow-[0_4px_18px_rgba(15,118,110,0.16)]'
        }`}
        style={
          activeTab === 'site'
            ? {
                backgroundColor: `rgba(232, 226, 212, ${Math.max(0.8, surfaceOpacity - 0.04)})`,
                backdropFilter: `blur(${effectiveBlur}px) saturate(135%)`,
                WebkitBackdropFilter: `blur(${effectiveBlur}px) saturate(135%)`,
              }
            : undefined
        }
      >
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goBack}
            disabled={activeTab === 'study' || histIdx <= 0}
            aria-label="Browser back"
            className={`pixel-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-35 ${
              activeTab === 'study'
                ? 'border-[#0D0B18] bg-[#252042] text-[#F3F0E8]'
                : 'border-[#0D0B18] bg-[#FAF8F3] text-[#141122]'
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={activeTab === 'study' || histIdx >= history.length - 1}
            aria-label="Browser forward"
            className={`pixel-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center disabled:cursor-not-allowed disabled:opacity-35 ${
              activeTab === 'study'
                ? 'border-[#0D0B18] bg-[#252042] text-[#F3F0E8]'
                : 'border-[#0D0B18] bg-[#FAF8F3] text-[#141122]'
            }`}
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={refresh}
            aria-label="Reload page"
            className={`pixel-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center ${
              activeTab === 'study'
                ? 'border-[#0D0B18] bg-[#252042] text-[#F3F0E8]'
                : 'border-[#0D0B18] bg-[#FAF8F3] text-[#141122]'
            }`}
          >
            <RotateCw
              className={`h-3.5 w-3.5 transition-transform duration-500 ${
                spinning ? 'rotate-360' : ''
              }`}
            />
          </button>
        </div>

        <div
          className={`flex min-w-0 flex-1 items-center gap-2 border-2 border-[#0D0B18] px-2.5 py-1 font-mono text-[11px] transition-shadow ${
            activeTab === 'study'
              ? 'bg-[#0C0A18] text-[#FDE68A]'
              : 'bg-white text-[#141122] hover:shadow-[0_0_12px_rgba(15,118,110,0.25)]'
          }`}
        >
          {activeTab === 'study' ? (
            <MoonStar className="h-3 w-3 shrink-0 text-[#F59E0B]" />
          ) : (
            <Globe className="h-3 w-3 shrink-0 text-[#0F766E]" />
          )}
          <span className="truncate">{addressUrl}</span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              osAudio.blip(640);
              setGlassMenuOpen((o) => !o);
            }}
            title={isRtl ? `تاری شیشه: ${effectiveBlur}px` : `Glass blur: ${effectiveBlur}px`}
            aria-label={isRtl ? 'تنظیم تاری شیشه مرورگر' : 'Adjust browser blur'}
            className={`pixel-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center ${
              activeTab === 'study'
                ? 'border-[#0D0B18] bg-[#252042] text-[#5EEAD4]'
                : 'border-[#0D0B18] bg-[#FAF8F3] text-[#0F766E]'
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
          </button>
          {glassMenuOpen && (
            <div className="absolute end-0 top-9 z-30 flex w-44 items-center gap-2 border-2 border-[#0D0B18] bg-[#FAF8F3] px-3 py-2 text-[#141122] shadow-[3px_3px_0_#0D0B18]">
              <span className="shrink-0 font-mono text-[10px] font-semibold">
                {effectiveBlur}px
              </span>
              <input
                type="range"
                min={0}
                max={24}
                step={2}
                value={effectiveBlur}
                onChange={(e) => setBlur(Number(e.target.value))}
                aria-label="Browser backdrop blur"
                className="w-full accent-[#0F766E]"
              />
            </div>
          )}
        </div>

        {activeTab === 'study' ? (
          <button
            type="button"
            onClick={onOpenFullStudyRoom}
            className="pixel-btn inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 border-[#0D0B18] bg-[#F59E0B] px-2.5 font-pixel text-[9px] text-[#141122] hover:bg-[#FBBF24]"
          >
            <span className="hidden sm:inline">{isRtl ? 'تمام‌صفحه' : 'FULL'}</span>
            <ArrowUpRight className="h-3 w-3" />
          </button>
        ) : (
          <a
            href={liveExternalUrl}
            target="_blank"
            rel="noreferrer"
            title={isRtl ? 'باز کردن سایت اصلی در تب جدید' : 'Open live site in new tab'}
            className="pixel-btn inline-flex h-7 shrink-0 items-center gap-1 border-[#0D0B18] bg-[#141122] px-2.5 font-pixel text-[9px] text-[#FDE68A] hover:bg-[#0F766E]"
          >
            <span className="hidden sm:inline">{isRtl ? 'زنده' : 'LIVE'}</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        )}
      </div>

      {/* TAB 2 — Separate Browser Tab for the Animated Night Study Room */}
      {activeTab === 'study' ? (
        <div className="flex h-[520px] min-h-[420px] flex-1 flex-col bg-[#0E0C1B] sm:h-[540px]">
          <StudyRoom
            embedded
            locale={locale}
            trackIdx={trackIdx}
            playing={playing}
            ambientRain={ambientRain}
            catPets={catPets}
            muted={muted}
            onTogglePlay={onTogglePlay}
            onSelectTrack={onSelectTrack}
            onPlayPodcast={onPlayOnDeck}
            onToggleAmbientRain={onToggleAmbientRain}
            onPetCat={onPetCat}
            onExpandFullscreen={onOpenFullStudyRoom}
          />
        </div>
      ) : activeTab === 'hr' || activeTab === 'shiny' ? (
        /* TAB 3 & TAB 4 — Embedded Live External Sites with Instant Open Bar */
        <div className="flex min-h-[380px] flex-1 flex-col bg-[#FAF8F3] sm:min-h-[460px]">
          <div
            dir={isRtl ? 'rtl' : 'ltr'}
            className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0D0B18] bg-[#EFECE2] px-4 py-2 text-xs"
          >
            <span className="font-medium text-[#141122]/80">
              {isRtl
                ? 'اگر سایت در کادر نمایش داده نشد، از دکمه مقابل در تب جدید باز کنید:'
                : 'If the site restricts embedding, open it directly in a new tab:'}
            </span>
            <a
              href={EXTERNAL_TABS[activeTab].url}
              target="_blank"
              rel="noreferrer"
              className="pixel-btn inline-flex items-center gap-1.5 border-[#0D0B18] px-3 py-1 font-pixel text-[9px] text-white"
              style={{ backgroundColor: EXTERNAL_TABS[activeTab].accent }}
            >
              <ExternalLink className="h-3 w-3" />
              <span>{isRtl ? 'باز کردن سایت اصلی' : 'OPEN LIVE'}</span>
            </a>
          </div>
          <iframe
            key={activeTab}
            src={EXTERNAL_TABS[activeTab].url}
            title={isRtl ? EXTERNAL_TABS[activeTab].titleFa : EXTERNAL_TABS[activeTab].titleEn}
            className="min-h-[430px] w-full flex-1 bg-white"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          />
        </div>
      ) : activeTab === 'noqte' ? (
        /* TAB 5 — Interactive Noqte Maks Preview + Real GitHub Link */
        <div className="min-h-[380px] flex-1 sm:min-h-[460px]">
          <NoqtePreview locale={locale} />
        </div>
      ) : (
        /* TAB 1 — Pure Personal Portfolio Website (NO Study Room inside) */
        <div
          dir={isRtl ? 'rtl' : 'ltr'}
          className="flex-1"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(20,17,34,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,17,34,0.045) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        >
          {/* Website Top Nav */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0D0B18] bg-[#FAF8F3]/95 px-4 py-3 md:px-6">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex cursor-pointer items-center gap-2.5 font-pixel text-xs font-bold"
            >
              <img
                src={AMIRALI_AVATAR}
                alt="Amirali"
                className="pixel-art h-8 w-8 border-2 border-[#0D0B18] object-cover shadow-[2px_2px_0_#0D0B18]"
              />
              <span>AMIRALI</span>
            </button>

            <nav className="no-scrollbar flex items-center gap-3 overflow-x-auto font-pixel text-[10px]">
              {(['home', 'work', 'blog', 'about', 'contact'] as PageKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigate(key)}
                  className={`cursor-pointer border-b-2 pb-0.5 whitespace-nowrap transition-colors ${
                    page === key
                      ? 'border-[#E8795A] text-[#0F766E]'
                      : 'border-transparent text-[#141122]/65 hover:text-[#141122]'
                  }`}
                >
                  {isRtl ? ROUTES[key].fa : ROUTES[key].en}
                </button>
              ))}
            </nav>
          </div>

          {/* HOME — Clean Personal Portfolio Landing */}
          {page === 'home' && (
            <div className="p-5 md:p-8">
              <div className="grid grid-cols-1 items-center gap-7 md:grid-cols-12">
                <div className="md:col-span-7">
                  <p className="font-pixel text-[10px] text-[#0F766E]">
                    {isRtl ? 'آمار · تحلیل داده · پیکسلی ۵۱۲' : 'STATISTICS · DATA · 512PX PIXEL'}
                  </p>

                  <h1 className="mt-2.5 font-display text-[clamp(1.65rem,3.4vw,2.6rem)] font-bold leading-[1.18] text-[#141122]">
                    {isRtl
                      ? 'داده، داستان پنهانش را می‌گوید.'
                      : 'Data meets 512px pixel craft.'}
                  </h1>

                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#141122]/78">
                    {isRtl
                      ? 'امیرعلی — دانشجوی کارشناسی آمار، دانشگاه فردوسی مشهد. تمرکز من بر تحلیل داده، هوش تجاری و ساخت تجربه‌های وب تمیز و تعاملی است.'
                      : 'Amirali — B.Sc. Statistics, Ferdowsi University of Mashhad. Focused on statistical analysis, business intelligence, and crisp interactive web experiences.'}
                  </p>
                  <p className="mt-2.5 inline-block rounded-[3px] border border-[#0F766E]/35 bg-[#0F766E]/10 px-2.5 py-1 text-[11px] font-semibold text-[#0F766E]">
                    {RESUME_SUMMARY[locale].cta}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate('work')}
                      className="pixel-btn inline-flex cursor-pointer items-center gap-2 border-[#0D0B18] bg-[#0F766E] px-4 py-2 font-pixel text-[10px] text-[#FAF8F3] hover:bg-[#115E59]"
                    >
                      <span>{isRtl ? 'مشاهده پروژه‌ها' : 'VIEW WORK'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenFolder()}
                      className="pixel-btn inline-flex cursor-pointer items-center gap-2 border-[#0D0B18] bg-[#FAF8F3] px-4 py-2 font-pixel text-[10px] text-[#141122] hover:bg-[#F59E0B]"
                    >
                      <FolderOpen className="h-3.5 w-3.5" />
                      <span>{isRtl ? 'فولدر پروژه‌ها' : 'PROJECTS/'}</span>
                    </button>
                  </div>
                </div>

                {/* Amirali's Crisp 512px Pixel Portrait Card */}
                <div className="md:col-span-5">
                  <div className="pixel-frame mx-auto max-w-[270px] overflow-hidden border-[#0D0B18] bg-[#0B0E1D]">
                    <img
                      src={AMIRALI_AVATAR}
                      alt={isRtl ? 'پرتره پیکسلی ۵۱۲ امیرعلی' : 'Amirali 512px pixel portrait'}
                      className="pixel-art aspect-square w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Clean Selected Toolkit & Quick Highlights */}
              <div className="mt-8 grid grid-cols-2 gap-3 border-t-2 border-[#0D0B18] pt-6 sm:grid-cols-4">
                {[
                  { name: 'R', sub: isRtl ? 'محاسبات آماری' : 'Stats & Packages', accent: '#0F766E' },
                  { name: 'Python', sub: isRtl ? 'تحلیل و ML' : 'Data & ML', accent: '#F59E0B' },
                  { name: 'Power BI', sub: isRtl ? 'داشبورد و DAX' : 'BI & DAX', accent: '#E8795A' },
                  { name: 'SPSS', sub: isRtl ? 'آزمون فرض' : 'Research Stats', accent: '#3B82F6' },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="pixel-frame border-[#0D0B18] bg-[#FAF8F3] p-3"
                  >
                    <span
                      className="mb-2 block h-1.5 w-8 border border-[#0D0B18]"
                      style={{ backgroundColor: item.accent }}
                    />
                    <p className="font-pixel text-[11px] font-bold">{item.name}</p>
                    <p className="mt-1 text-[11px] text-[#141122]/65">{item.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'work' && (
            <div className="p-5 md:p-7">
              <div className="mb-4 flex items-end justify-between border-b-2 border-[#0D0B18] pb-3">
                <h2 className="font-pixel text-lg font-bold text-[#0F766E]">
                  {isRtl ? 'آرشیو پروژه‌ها' : 'PROJECT ARCHIVE'}
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenFolder()}
                  className="inline-flex cursor-pointer items-center gap-1.5 font-pixel text-[10px] underline underline-offset-4 hover:text-[#0F766E]"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  <span>{isRtl ? 'نمای فولدری' : 'FOLDERS'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {MINI_PROJECTS.map((p, i) => (
                  <article
                    key={p.id}
                    className="pixel-frame group overflow-hidden border-[#0D0B18] bg-[#FAF8F3] transition-transform hover:-translate-y-0.5"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#141122]">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t-2 border-[#0D0B18] p-3">
                      <div>
                        <p className="font-pixel text-xs font-bold">{isRtl ? p.titleFa : p.title}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-[#141122]/65">
                          {p.index} · {p.stack}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPlayOnDeck(i)}
                          title={isRtl ? 'پخش اپیزود پادکست' : 'Play podcast episode'}
                          className="pixel-btn inline-flex h-8 w-8 cursor-pointer items-center justify-center border-[#0D0B18] bg-[#F59E0B] text-[#141122]"
                        >
                          <Disc3 className="h-3.5 w-3.5" />
                        </button>
                        {(p.github || p.liveUrl) && (
                          <a
                            href={p.github || p.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${isRtl ? p.titleFa : p.title} link`}
                            className="pixel-btn inline-flex h-8 w-8 items-center justify-center border-[#0D0B18] bg-[#141122] text-[#FAF8F3] hover:bg-[#0F766E]"
                          >
                            {p.github ? <Github className="h-3.5 w-3.5" /> : <ExternalLink className="h-3.5 w-3.5" />}
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {page === 'blog' && (
            <div className="p-5 md:p-7">
              <div className="mb-4 flex items-center justify-between border-b-2 border-[#0D0B18] pb-3">
                <div>
                  <p className="font-pixel text-[9px] font-bold text-[#0F766E]">
                    {isRtl ? 'یادداشت‌های کوتاه آماری' : 'SHORT STATS NOTES'}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-[#141122]">
                    {isRtl ? 'مقالات کاربردی آمار و R' : 'Practical Statistics & R Guides'}
                  </h2>
                </div>
                <BookOpen className="h-5 w-5 text-[#0F766E]" />
              </div>

              <div className="space-y-4">
                {BLOG_ARTICLES.map((art) => (
                  <article
                    key={art.id}
                    className="pixel-frame border-[#0D0B18] bg-[#FAF8F3] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
                      <span className="font-bold" style={{ color: art.accent }}>
                        {isRtl ? art.dateFa : art.dateEn}
                      </span>
                      <span className="text-[#141122]/55">
                        {isRtl ? art.readTimeFa : art.readTimeEn}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-base font-bold text-[#141122]">
                      {isRtl ? art.titleFa : art.titleEn}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#141122]/75">
                      {isRtl ? art.summaryFa : art.summaryEn}
                    </p>
                    <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#141122]/85">
                      {(isRtl ? art.paragraphsFa : art.paragraphsEn).map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                    {art.code && (
                      <pre
                        dir="ltr"
                        className="mt-3 overflow-x-auto rounded-[3px] border-2 border-[#0D0B18] bg-[#141122] px-3 py-2 font-mono text-[11px] leading-relaxed text-[#7EE787]"
                      >
                        <code>{art.code}</code>
                      </pre>
                    )}
                  </article>
                ))}
              </div>
            </div>
          )}

          {page === 'about' && (
            <div className="p-6 md:p-8">
              <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                <img
                  src={AMIRALI_AVATAR}
                  alt={isRtl ? 'پرتره پیکسلی امیرعلی' : 'Amirali pixel portrait'}
                  className="pixel-art h-24 w-24 border-2 border-[#0D0B18] bg-[#0B0E1D] object-cover shadow-[4px_4px_0_#0D0B18]"
                />
                <div>
                  <h2 className="font-display text-2xl font-bold">
                    {RESUME_SUMMARY[locale].name}
                  </h2>
                  <p className="mt-1 font-mono text-xs font-semibold text-[#0F766E]">
                    {RESUME_SUMMARY[locale].degree}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] font-bold text-[#E8795A]">
                    {RESUME_SUMMARY[locale].metrics}
                  </p>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-[#141122]/78">
                    {RESUME_SUMMARY[locale].bio}
                  </p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2 border-t-2 border-[#0D0B18] pt-4 sm:grid-cols-3">
                {RESUME_SUMMARY[locale].topCourses.map((c) => (
                  <div
                    key={c.label}
                    className="pixel-frame flex items-center justify-between border-[#0D0B18] bg-[#FAF8F3] px-2.5 py-2 text-[11px]"
                  >
                    <span className="truncate font-semibold">{c.label}</span>
                    <span className="ms-1 font-mono font-bold text-[#0F766E]">{c.grade}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 grid grid-cols-1 gap-2 border-t-2 border-[#0D0B18] pt-4 sm:grid-cols-2">
                {SKILL_EVIDENCE.map((sk) => (
                  <div
                    key={sk.tool}
                    className="pixel-frame border-[#0D0B18] bg-white p-2.5"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 border border-[#0D0B18]" style={{ backgroundColor: sk.accent }} />
                      <span className="font-pixel text-[9.5px] font-bold">{sk.tool}</span>
                    </div>
                    <p className="mt-1 text-[10.5px] leading-snug text-[#141122]/80">
                      {isRtl ? sk.evidenceFa : sk.evidenceEn}
                    </p>
                    <p className="mt-1 font-mono text-[9.5px] font-semibold text-[#0F766E]">
                      {isRtl ? sk.courseNoteFa : sk.courseNoteEn}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-1.5 border-t border-[#141122]/12 pt-3 text-xs text-[#141122]/80">
                {RESUME_SUMMARY[locale].activities.map((a) => (
                  <p key={a} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#0F766E]" />
                    <span>{a}</span>
                  </p>
                ))}
              </div>
            </div>
          )}

          {page === 'contact' && (
            <div className="p-6 md:p-8">
              <h2 className="font-display text-2xl font-bold">
                {isRtl ? 'در ارتباط باشیم.' : "Let's connect."}
              </h2>
              <div className="mt-5 space-y-2.5">
                {[
                  { href: 'https://linkedin.com/in/amirali-satvati/', label: 'LinkedIn', Icon: Linkedin, accent: '#2563EB' },
                  { href: 'https://github.com/amiralisatvati', label: 'GitHub', Icon: Github, accent: '#141122' },
                  { href: 'https://amiralisatvati.github.io/', label: 'amiralisatvati.github.io', Icon: Globe, accent: '#0F766E' },
                ].map(({ href, label, Icon, accent }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="pixel-frame flex items-center justify-between border-[#0D0B18] bg-[#FAF8F3] px-4 py-3.5 text-sm font-bold transition-transform hover:-translate-y-0.5 hover:bg-white"
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center border-2 border-[#0D0B18] text-white"
                        style={{ backgroundColor: accent }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span>{label}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
