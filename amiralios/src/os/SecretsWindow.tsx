import { Heart, Keyboard, MoonStar, Sparkles } from 'lucide-react';
import React from 'react';
import { osAudio } from './audioEngine';
import { PIXEL_CAT_512_SRC } from './PixelCat';

interface SecretsWindowProps {
  locale: 'en' | 'fa';
  catPets: number;
  onOpenStudyRoom: () => void;
}

export function SecretsWindow({
  locale,
  catPets,
  onOpenStudyRoom,
}: SecretsWindowProps) {
  const isRtl = locale === 'fa';

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="bg-[#13111E] p-5 text-[#F5F2EB]">
      <div className="flex items-center gap-2 text-[#FDE68A]">
        <Sparkles className="h-4 w-4" />
        <h2 className="font-mono text-sm font-semibold">secrets/</h2>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-white/70">
        {isRtl
          ? 'آفرین! پوشه مخفی سیستم‌عامل رو پیدا کردی. اینجا گربه ۵۱۲ بیتی و میانبرهای مخفی قرار دارند.'
          : 'You found the hidden Easter egg folder. Here are the 512px pixel cat and shortcuts inside AMIRALI.OS.'}
      </p>

      {/* Interactive 512px Pixel Cat Pet Counter */}
      <div className="pixel-frame mt-4 flex items-center justify-between gap-3 border-[#0D0B18] bg-[#1F1A36] px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src={PIXEL_CAT_512_SRC}
            alt="512px pixel cat"
            className="pixel-art h-12 w-12 shrink-0 object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]"
          />
          <div>
            <p className="text-xs font-semibold text-white">
              {isRtl ? 'تعداد ناز کردن گربه در اتاق شب' : 'Study Room Cat Pets'}
            </p>
            <p className="mt-0.5 font-led text-2xl font-bold text-[#FDA4AF] tabular-nums">
              {catPets}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            osAudio.blip(600);
            onOpenStudyRoom();
          }}
          className="pixel-btn inline-flex cursor-pointer items-center gap-1.5 border-[#0D0B18] bg-[#FDA4AF] px-3 py-2 font-pixel text-[9.5px] font-bold text-[#13111E] hover:bg-[#FECDD3]"
        >
          <Heart className="h-3.5 w-3.5 fill-current" />
          <span>{isRtl ? 'ناز در اتاق شب' : 'PET IN ROOM'}</span>
        </button>
      </div>

      {/* Shortcuts Cheat-sheet */}
      <div className="pixel-frame mt-4 border-[#0D0B18] bg-[#0D0A18] p-3.5">
        <div className="mb-2 flex items-center gap-1.5 font-pixel text-[10px] text-[#5EEAD4]">
          <Keyboard className="h-3.5 w-3.5" />
          <span>{isRtl ? 'میانبرهای مخفی' : 'SHORTCUTS'}</span>
        </div>
        <div className="space-y-1.5 font-mono text-[11px] text-white/78">
          <div className="flex justify-between">
            <span>Ctrl / ⌘ + K</span>
            <span>{isRtl ? 'جست‌وجوی سریع' : 'Spotlight'}</span>
          </div>
          <div className="flex justify-between">
            <span>Alt + ← / → / ↑</span>
            <span>{isRtl ? 'چسباندن پنجره به لبه' : 'Snap / Tile Window'}</span>
          </div>
          <div className="flex justify-between">
            <span>M</span>
            <span>{isRtl ? 'قطع و وصل صدا' : 'Toggle Mute'}</span>
          </div>
          <div className="flex justify-between">
            <span>terminal: room</span>
            <span>{isRtl ? 'ورود به اتاق مطالعه شب' : 'Enter Study Room'}</span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenStudyRoom}
        className="pixel-btn mt-4 flex w-full cursor-pointer items-center justify-center gap-2 border-[#0D0B18] bg-[#F59E0B] px-4 py-2.5 font-pixel text-[10px] font-bold text-[#13111E] hover:bg-[#FBBF24]"
      >
        <MoonStar className="h-4 w-4" />
        <span>{isRtl ? 'رفتن به اتاق مطالعه شبانه' : 'STUDY ROOM'}</span>
      </button>
    </div>
  );
}
