import React, { useEffect, useRef, useState } from 'react';

interface BootSequenceProps {
  locale: 'fa' | 'en';
  onComplete: () => void;
}

export function BootSequence({ locale, onComplete }: BootSequenceProps) {
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);
  const isRtl = locale === 'fa';

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const startedAt = Date.now();
    let finishTimer = 0;
    const timer = window.setInterval(() => {
      const next = Math.min(100, Math.round(((Date.now() - startedAt) / 3100) * 100));
      setProgress(next);
      if (next >= 100) {
        window.clearInterval(timer);
        finishTimer = window.setTimeout(() => onCompleteRef.current(), 280);
      }
    }, 32);

    return () => {
      window.clearInterval(timer);
      if (finishTimer) window.clearTimeout(finishTimer);
    };
  }, []);

  const phase = progress < 24
    ? (isRtl ? 'روشن‌سازی هستهٔ سیستم' : 'POWERING SYSTEM KERNEL')
    : progress < 56
      ? (isRtl ? 'بارگذاری محیط دسکتاپ' : 'MOUNTING DESKTOP ENVIRONMENT')
      : progress < 88
        ? (isRtl ? 'آماده‌سازی ابزارها و پروژه‌ها' : 'INITIALIZING APPS & PROJECTS')
        : (isRtl ? 'آمادهٔ ورود' : 'WORKSPACE READY');

  const logs = [
    { at: 16, fa: 'هستهٔ AMIRALI.OS فعال شد', en: 'AMIRALI.OS kernel initialized' },
    { at: 43, fa: 'محیط پیکسلی بارگذاری شد', en: 'Pixel desktop mounted' },
    { at: 68, fa: 'کتابخانهٔ پروژه‌ها آماده است', en: 'Project library is ready' },
    { at: 91, fa: 'همهٔ سامانه‌ها آماده‌اند', en: 'All systems operational' },
  ];

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#080D19] px-4 py-8 text-[#F3F0E8]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 50% 38%, rgba(15,118,110,0.24), transparent 48%), linear-gradient(rgba(148,163,184,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.045) 1px, transparent 1px)',
          backgroundSize: 'auto, 32px 32px, 32px 32px',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute left-[12%] top-[18%] h-1 w-1 bg-[#F59E0B] shadow-[0_0_18px_5px_rgba(245,158,11,0.24)]" />
      <div aria-hidden="true" className="pointer-events-none absolute right-[17%] bottom-[24%] h-1.5 w-1.5 bg-[#2DD4BF] shadow-[0_0_18px_5px_rgba(45,212,191,0.2)]" />

      <div className="relative w-full max-w-xl border-2 border-[#31515D] bg-[#0B1221]/95 p-5 shadow-[0_0_0_5px_rgba(8,13,25,0.7),0_24px_90px_rgba(0,0,0,0.55)] sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-3 font-mono text-[9px] tracking-[0.18em] text-[#8BA8B1]">
          <span>AMIRALI SYSTEMS · 512PX</span>
          <span className="inline-flex items-center gap-1.5" dir="ltr">
            <span className="h-1.5 w-1.5 animate-pulse bg-[#2DD4BF]" />
            POWER ON
          </span>
        </div>

        <div className="flex items-center gap-4 sm:gap-5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden border-2 border-[#F59E0B] bg-[#111827] shadow-[4px_4px_0_#071018] sm:h-24 sm:w-24">
            <img
              src="/assets/aistudio/image_ca0c7dce.png"
              alt="Amirali pixel portrait"
              className="h-full w-full object-cover"
            />
            <span className="absolute bottom-0 left-0 right-0 h-1 bg-[#0F766E]" />
          </div>
          <div className="min-w-0">
            <div className="font-pixel text-xl font-bold tracking-wide text-[#FDE68A] sm:text-2xl">AMIRALI.OS</div>
            <div className="mt-2 font-mono text-[10px] leading-relaxed text-[#A7C2C9] sm:text-xs">
              {isRtl ? 'ایستگاه کاری شخصی · آمار و علم داده' : 'PERSONAL WORKSTATION · STATISTICS & DATA'}
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 border border-[#0F766E]/60 bg-[#0F766E]/15 px-2 py-1 font-mono text-[9px] text-[#5EEAD4]" dir="ltr">
              <span className="h-1.5 w-1.5 animate-pulse bg-[#5EEAD4]" />
              SYSTEM BOOT SEQUENCE
            </div>
          </div>
        </div>

        <div className="mt-8">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] font-semibold tracking-wide text-[#5EEAD4]">{phase}</span>
            <span className="font-mono text-xs tabular-nums text-[#FDE68A]" dir="ltr">{progress}%</span>
          </div>
          <div className="h-3 overflow-hidden border border-[#55717A] bg-[#071018] p-[2px]">
            <div
              className="h-full transition-[width] duration-100"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #0F766E 0%, #2DD4BF 62%, #F59E0B 100%)',
                boxShadow: '0 0 14px rgba(45,212,191,0.36)',
              }}
            />
          </div>
          <div className="mt-5 space-y-2 font-mono text-[9.5px] leading-relaxed text-[#8BA8B1] sm:text-[10px]" dir="ltr">
            {logs.map((log) => (
              <div key={log.at} className="flex items-center gap-2">
                <span className="w-8 shrink-0 text-[#5EEAD4]">{progress >= log.at ? '[OK]' : '[  ]'}</span>
                <span className={progress >= log.at ? 'text-[#C7D9D8]' : 'text-[#607781]'}>
                  {isRtl ? log.fa : log.en}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-7 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <span className="font-mono text-[9px] text-[#607781]" dir="ltr">BUILD 2026 · PERSONAL EDITION</span>
          <button
            type="button"
            onClick={onComplete}
            className="cursor-pointer border border-[#D6A84F]/70 bg-[#F59E0B]/10 px-3 py-2 font-semibold text-[10px] text-[#FDE68A] transition-colors hover:bg-[#F59E0B]/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FDE68A]"
          >
            {isRtl ? 'ورود سریع به دسکتاپ ←' : 'SKIP TO DESKTOP →'}
          </button>
        </div>
      </div>
    </div>
  );
}
