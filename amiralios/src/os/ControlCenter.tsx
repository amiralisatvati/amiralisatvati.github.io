import {
  CloudRain,
  Droplets,
  Eye,
  EyeOff,
  Globe,
  Moon,
  MoonStar,
  RotateCcw,
  Snowflake,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React from 'react';
import { osAudio } from './audioEngine';
import type { DayTimeMode, SeasonMode } from './PixelSkyCanvas';

export interface ControlWallpaper {
  id: string;
  name: string;
  nameFa: string;
  bg: string;
  live?: boolean;
  image?: string;
}

interface ControlCenterProps {
  open: boolean;
  locale: 'en' | 'fa';
  isDark: boolean;
  wallpapers: ControlWallpaper[];
  wallIdx: number;
  accentColor: string;
  glassBlur: number;
  muted: boolean;
  masterVolume: number;
  ambientRain: boolean;
  showCompanion: boolean;
  seasonMode: SeasonMode;
  dayTimeMode: DayTimeMode;
  recentCount: number;
  onClose: () => void;
  onSelectWallpaper: (idx: number) => void;
  onOpenStudyRoom: () => void;
  onSelectAccent: (hex: string) => void;
  onChangeBlur: (px: number) => void;
  onToggleMute: () => void;
  onChangeMasterVolume: (volume: number) => void;
  onToggleRain: () => void;
  onToggleLocale: () => void;
  onToggleCompanion: () => void;
  onChangeSeason: (mode: SeasonMode) => void;
  onChangeDayTime: (mode: DayTimeMode) => void;
  onPreviewIdleSnow: () => void;
  onClearRecent: () => void;
  onResetDesktop: () => void;
}

const ACCENTS = [
  { hex: '#0F766E', label: 'Teal' },
  { hex: '#D97706', label: 'Amber' },
  { hex: '#4F46E5', label: 'Indigo' },
  { hex: '#E11D48', label: 'Rose' },
];

export function ControlCenter({
  open,
  locale,
  isDark,
  wallpapers,
  wallIdx,
  accentColor,
  glassBlur,
  muted,
  masterVolume,
  ambientRain,
  showCompanion,
  seasonMode,
  dayTimeMode,
  recentCount,
  onClose,
  onSelectWallpaper,
  onOpenStudyRoom,
  onSelectAccent,
  onChangeBlur,
  onToggleMute,
  onChangeMasterVolume,
  onToggleRain,
  onToggleLocale,
  onToggleCompanion,
  onChangeSeason,
  onChangeDayTime,
  onPreviewIdleSnow,
  onClearRecent,
  onResetDesktop,
}: ControlCenterProps) {
  if (!open) return null;
  const isRtl = locale === 'fa';

  return (
    <div
      className="fixed inset-0 z-[55]"
      onClick={onClose}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className={`pixel-frame fixed top-10 end-3 w-[min(320px,calc(100vw-1.5rem))] max-h-[calc(100svh-5rem)] overflow-y-auto p-4 backdrop-blur-2xl ${
          isDark
            ? 'border-[#0D0B18] bg-[#141122]/94 text-[#F5F2EB]'
            : 'border-[#0D0B18] bg-[#FAF8F3]/95 text-[#141122]'
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-pixel text-[10px] tracking-wide opacity-90">
            {isRtl ? 'مرکز کنترل سیستم' : 'CONTROL CENTER'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close control center"
            className="cursor-pointer rounded-[3px] p-1 opacity-70 hover:bg-current/10 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Audio & Environment toggles */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              osAudio.blip(muted ? 640 : 420);
              onToggleMute();
            }}
            className={`pixel-btn flex cursor-pointer items-center gap-2 border-[#0D0B18] px-3 py-2 text-[11px] font-medium ${
              !muted
                ? 'text-white'
                : isDark ? 'bg-white/10 text-white/80' : 'bg-white text-[#141122]/80'
            }`}
            style={!muted ? { backgroundColor: accentColor } : undefined}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{muted ? (isRtl ? 'بی‌صدا' : 'Muted') : isRtl ? 'صدا روشن' : 'Sound On'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleRain}
            className={`pixel-btn flex cursor-pointer items-center gap-2 border-[#0D0B18] px-3 py-2 text-[11px] font-medium ${
              ambientRain
                ? 'text-white'
                : isDark ? 'bg-white/10 text-white/80' : 'bg-white text-[#141122]/80'
            }`}
            style={ambientRain ? { backgroundColor: accentColor } : undefined}
          >
            <CloudRain className="h-3.5 w-3.5" />
            <span>{isRtl ? 'باران شب' : 'Rain Audio'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLocale}
            className={`pixel-btn flex cursor-pointer items-center gap-2 border-[#0D0B18] px-3 py-2 text-[11px] font-medium ${
              isDark ? 'bg-white/10 hover:bg-white/16' : 'bg-white hover:bg-[#E8E2D4]'
            }`}
          >
            <Globe className="h-3.5 w-3.5" style={{ color: accentColor }} />
            <span>{isRtl ? 'English' : 'فارسی'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              osAudio.blip(580);
              onToggleCompanion();
            }}
            className={`pixel-btn flex cursor-pointer items-center gap-2 border-[#0D0B18] px-3 py-2 text-[11px] font-medium ${
              showCompanion
                ? isDark ? 'bg-white/14' : 'bg-white'
                : isDark ? 'bg-white/6 opacity-65' : 'bg-black/5 opacity-65'
            }`}
          >
            {showCompanion ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>{isRtl ? (showCompanion ? 'گربه روشن' : 'گربه مخفی') : showCompanion ? 'Cat Visible' : 'Cat Hidden'}</span>
          </button>
        </div>

        {/* Master sound mixer */}
        <section className={`mt-3 rounded-[4px] border-2 border-[#0D0B18]/40 p-2.5 ${isDark ? 'bg-white/6' : 'bg-black/4'}`}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold">
              <Volume2 className="h-3.5 w-3.5" style={{ color: accentColor }} />
              {isRtl ? 'میکسر صدا' : 'SOUND MIXER'}
            </span>
            <span className="font-mono text-[10px] tabular-nums opacity-75">{masterVolume}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={masterVolume}
            onChange={(e) => onChangeMasterVolume(Number(e.target.value))}
            aria-label={isRtl ? 'بلندی صدای کلی' : 'Master volume'}
            className="h-2 w-full cursor-pointer accent-[#0F766E]"
            style={{ accentColor }}
          />
          <div className="mt-1 flex items-center justify-between text-[9px] opacity-60">
            <span>{isRtl ? 'کم' : 'LOW'}</span>
            <span>{isRtl ? 'زیاد' : 'HIGH'}</span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-[9.5px] leading-relaxed opacity-65">
              {isRtl ? 'گربه · پادکست · باران · افکت‌ها' : 'Cat · podcast · rain · UI sounds'}
            </span>
            <button
              type="button"
              disabled={muted || masterVolume === 0}
              onClick={() => {
                osAudio.unlockAndBoot();
                osAudio.chirp();
              }}
              className="pixel-btn inline-flex shrink-0 cursor-pointer items-center gap-1 border-[#0D0B18] bg-[#FAF8F3] px-2 py-1 font-pixel text-[8px] font-bold text-[#141122] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Volume2 className="h-3 w-3" />
              {isRtl ? 'تست صدا' : 'TEST'}
            </button>
          </div>
        </section>

        {/* 4-Season & Day/Night Live Sky Controls */}
        <div className={`mt-3 rounded-[4px] border-2 border-[#0D0B18]/40 p-2.5 ${isDark ? 'bg-white/6' : 'bg-black/4'}`}>
          <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-medium">
            <span className="opacity-80">{isRtl ? 'فصل و زمان آسمان' : 'Season & Time'}</span>
            <button
              type="button"
              onClick={() => {
                osAudio.sparkle();
                onPreviewIdleSnow();
              }}
              title={isRtl ? 'تست نشستن برف/برگ روی دسکتاپ' : 'Preview idle snow/leaf accumulation'}
              className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#14B8A6]/20 px-1.5 py-0.5 text-[9.5px] font-bold hover:bg-[#14B8A6]/35"
              style={{ color: isDark ? '#5EEAD4' : '#0F766E' }}
            >
              <Snowflake className="h-3 w-3" />
              <span>{isRtl ? 'تست نشستن برف' : 'Test Wipe'}</span>
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1 text-[9.5px]">
            {([
              { id: 'auto', fa: 'خودکار', en: 'Auto' },
              { id: 'spring', fa: 'بهار', en: 'Spr' },
              { id: 'summer', fa: 'تابستان', en: 'Sum' },
              { id: 'autumn', fa: 'پاییز', en: 'Aut' },
              { id: 'winter', fa: 'زمستان', en: 'Win' },
            ] as const).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  osAudio.blip(600);
                  onChangeSeason(s.id);
                }}
                className={`cursor-pointer rounded-[3px] border border-[#0D0B18]/40 py-1 font-semibold ${
                  seasonMode === s.id
                    ? 'bg-[#0F766E] text-white'
                    : isDark ? 'bg-white/8 hover:bg-white/15' : 'bg-white hover:bg-[#E8E2D4]'
                }`}
              >
                {isRtl ? s.fa : s.en}
              </button>
            ))}
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1 text-[9.5px]">
            {([
              { id: 'auto', fa: 'خودکار', en: 'Auto', Icon: Globe },
              { id: 'day', fa: 'روز', en: 'Day', Icon: Sun },
              { id: 'night', fa: 'شب', en: 'Night', Icon: Moon },
            ] as const).map(({ id, fa, en, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  osAudio.blip(id === 'day' ? 720 : 480);
                  onChangeDayTime(id);
                }}
                className={`inline-flex cursor-pointer items-center justify-center gap-1 rounded-[3px] border border-[#0D0B18]/40 py-1 font-semibold ${
                  dayTimeMode === id
                    ? 'bg-[#F59E0B] text-[#141122]'
                    : isDark ? 'bg-white/8 hover:bg-white/15' : 'bg-white hover:bg-[#E8E2D4]'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{isRtl ? fa : en}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Window Glass Blur Slider */}
        <div className={`mt-3 rounded-[4px] border-2 border-[#0D0B18]/40 p-3 ${isDark ? 'bg-white/6' : 'bg-black/4'}`}>
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5 opacity-80">
              <Droplets className="h-3.5 w-3.5" style={{ color: accentColor }} />
              {isRtl ? 'شفافیت شیشه پنجره‌ها' : 'Window Glass Blur'}
            </span>
            <span className="font-mono tabular-nums opacity-70">{glassBlur}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={24}
            step={2}
            value={glassBlur}
            onChange={(e) => onChangeBlur(Number(e.target.value))}
            aria-label="Global window backdrop blur"
            className="w-full cursor-pointer"
            style={{ accentColor }}
          />
        </div>

        {/* Accent Color Swatches */}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[11px] font-medium opacity-75">
            {isRtl ? 'رنگ اصلی سیستم' : 'Accent Color'}
          </span>
          <div className="flex items-center gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.hex}
                type="button"
                onClick={() => {
                  osAudio.tick();
                  onSelectAccent(a.hex);
                }}
                aria-label={a.label}
                className={`h-5 w-5 cursor-pointer rounded-full transition-transform hover:scale-110 ${
                  accentColor === a.hex ? 'ring-2 ring-offset-2 ring-current' : ''
                }`}
                style={{ backgroundColor: a.hex }}
              />
            ))}
          </div>
        </div>

        {/* Wallpaper thumbnails + Study Room shortcut */}
        <div className="mt-3 border-t border-current/10 pt-3">
          <div className="mb-2 flex items-center justify-between text-[11px] font-medium">
            <span className="opacity-75">{isRtl ? 'والپیپر و فضا' : 'Wallpaper & Space'}</span>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenStudyRoom();
              }}
              className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold hover:underline"
              style={{ color: accentColor }}
            >
              <MoonStar className="h-3 w-3" />
              <span>{isRtl ? 'اتاق مطالعه شب' : 'Chill Room'}</span>
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {wallpapers.map((w, idx) => (
              <button
                key={w.id}
                type="button"
                onClick={() => onSelectWallpaper(idx)}
                title={isRtl ? w.nameFa : w.name}
                className={`relative h-10 cursor-pointer overflow-hidden rounded-[3px] border-2 transition-transform hover:scale-105 ${
                  idx === wallIdx ? 'border-current shadow-[0_0_0_1px_rgba(255,255,255,0.4)]' : 'border-[#0D0B18]/60'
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
                  <span className="absolute right-1 bottom-1 border border-[#0D0B18] bg-[#14B8A6] px-1 font-pixel text-[7px] text-[#0D0B18]">
                    LIVE
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Maintenance actions */}
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-current/10 pt-3 text-[11px]">
          <button
            type="button"
            onClick={onClearRecent}
            disabled={recentCount === 0}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 opacity-75 hover:bg-current/10 hover:opacity-100 disabled:cursor-default disabled:opacity-35"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{isRtl ? 'پاک کردن تاریخچه' : 'Clear History'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onResetDesktop();
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1.5 opacity-80 hover:bg-current/10 hover:opacity-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isRtl ? 'بازنشانی' : 'Reset Desk'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
