import { Briefcase, LayoutGrid, MoonStar, X } from 'lucide-react';
import React, { useState } from 'react';
import { BUNDLED_IMAGES } from '../assets/assetUrls';

interface WelcomeModalProps {
  open: boolean;
  locale: 'en' | 'fa';
  accentColor: string;
  onEnterWorkspace: (dontShowAgain: boolean) => void;
  onEnterStudyRoom: (dontShowAgain: boolean) => void;
  onEnterRecruiter: (dontShowAgain: boolean) => void;
  onClose: (dontShowAgain: boolean) => void;
}

export function WelcomeModal({
  open,
  locale,
  accentColor,
  onEnterWorkspace,
  onEnterStudyRoom,
  onEnterRecruiter,
  onClose,
}: WelcomeModalProps) {
  const [dontShow, setDontShow] = useState(true);
  if (!open) return null;
  const isRtl = locale === 'fa';

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={() => onClose(dontShow)}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
        className="pixel-frame max-h-[88svh] w-full max-w-lg overflow-y-auto border-[#0D0B18] bg-[#141122]/96 text-[#F5F2EB]"
      >
        {/* Top 512px pixel art band */}
        <div className="relative h-32 w-full overflow-hidden border-b-2 border-[#0D0B18]">
          <img
            src={BUNDLED_IMAGES.studyNight}
            alt="Amirali 512px study room"
            referrerPolicy="no-referrer"
            className="pixel-art h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141122] via-[#141122]/30 to-transparent" />
          <img
            src="/assets/aistudio/image_ca0c7dce.png"
            alt="Amirali"
            className="pixel-art absolute start-4 bottom-2 h-12 w-12 border-2 border-[#FDE68A] bg-[#0B0E1D] object-cover shadow-[3px_3px_0_#0D0B18]"
          />
          <button
            type="button"
            onClick={() => onClose(dontShow)}
            aria-label="Close welcome dialog"
            className="pixel-btn absolute top-3 end-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center border-[#0D0B18] bg-[#141122]/85 text-white/90 hover:bg-black"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 pb-6 pt-3">
          <p className="font-pixel text-[9px] text-[#5EEAD4]">
            {isRtl ? 'راهنمای سریع · WELCOME.txt' : 'QUICK GUIDE · WELCOME.txt'}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
            {isRtl ? 'به AMIRALI.OS خوش آمدی' : 'Welcome to AMIRALI.OS'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-white/75">
            {isRtl
              ? 'اینجا دو فضای مستقل داری: میزکار حرفه‌ای برای پروژه‌ها و وب‌سایت، و اتاق مطالعه شبانه پیکسلی در تب دوم مرورگر یا میز ۰۲ برای تمرکز، موسیقی لوفی و تایمر.'
              : 'Explore two distinct spaces: a clean Workspace for projects and portfolio, and a cozy pixel-art Night Study Room in its own browser tab or Desk 02 with live lofi radio, Pomodoro, and stopwatch.'}
          </p>

          <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onEnterWorkspace(dontShow)}
              style={{ backgroundColor: accentColor }}
              className="pixel-btn flex cursor-pointer flex-col items-start gap-1.5 border-[#0D0B18] px-3.5 py-3 text-start text-white"
            >
              <LayoutGrid className="h-4 w-4" />
              <span className="font-pixel text-[9.5px]">
                {isRtl ? 'میزکار ۱' : 'WORKSPACE'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onEnterStudyRoom(dontShow)}
              className="pixel-btn flex cursor-pointer flex-col items-start gap-1.5 border-[#0D0B18] bg-[#241E3E] px-3.5 py-3 text-start text-white hover:bg-[#312954]"
            >
              <MoonStar className="h-4 w-4 text-[#FDE68A]" />
              <span className="font-pixel text-[9.5px]">
                {isRtl ? 'اتاق مطالعه' : 'STUDY ROOM'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onEnterRecruiter(dontShow)}
              className="pixel-btn flex cursor-pointer flex-col items-start gap-1.5 border-[#0D0B18] bg-[#241E3E] px-3.5 py-3 text-start text-white hover:bg-[#312954]"
            >
              <Briefcase className="h-4 w-4 text-[#5EEAD4]" />
              <span className="font-pixel text-[9.5px]">
                {isRtl ? 'نمای استخدام' : 'RECRUITER'}
              </span>
            </button>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs text-white/65">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={dontShow}
                onChange={(e) => setDontShow(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#14B8A6]"
              />
              <span>{isRtl ? 'دفعه بعد نشان نده' : "Don't show again"}</span>
            </label>
            <button
              type="button"
              onClick={() => onClose(dontShow)}
              className="cursor-pointer font-medium hover:text-white"
            >
              {isRtl ? 'بستن' : 'Skip'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
