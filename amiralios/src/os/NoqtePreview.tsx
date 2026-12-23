import { ArrowUpRight, Github } from 'lucide-react';
import React, { useState } from 'react';
import { osAudio } from './audioEngine';

const PROMPTS = [
  { fa: 'لحظه‌ای نفس بکش.', en: 'Take one slow breath.' },
  { fa: 'سکوت، قابِ معنای تازه است.', en: 'Silence frames the next thought.' },
  { fa: 'روی نقطه ضربه بزن و مکث کن.', en: 'Tap the dot and pause for a beat.' },
  { fa: 'سادگی، اوجِ ظرافت است.', en: 'Simplicity carries the clearest signal.' },
];

export function NoqtePreview({ locale }: { locale: 'en' | 'fa' }) {
  const isRtl = locale === 'fa';
  const [step, setStep] = useState(0);
  const [ripples, setRipples] = useState<number[]>([]);

  const tapDot = () => {
    osAudio.blip(480 + step * 55);
    setStep((s) => (s + 1) % PROMPTS.length);
    const id = Date.now();
    setRipples((r) => [...r.slice(-3), id]);
    window.setTimeout(() => {
      setRipples((r) => r.filter((x) => x !== id));
    }, 1100);
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative flex h-full min-h-[420px] flex-col items-center justify-center overflow-hidden bg-[#F7F5F0] p-6 text-[#141122]"
      style={{
        backgroundImage:
          'radial-gradient(rgba(20,17,34,0.06) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* Top badge */}
      <div className="mb-8 font-pixel text-[10px] tracking-wide text-[#E8795A]">
        {isRtl ? 'نقطه مکث · تجربه تعاملی وب' : 'NOQTE MAKS · INTERACTIVE WEB'}
      </div>

      {/* Breathing Interactive Black Dot */}
      <div className="relative flex h-44 w-44 items-center justify-center">
        {ripples.map((id) => (
          <span
            key={id}
            aria-hidden="true"
            className="absolute h-24 w-24 animate-ping rounded-full border-2 border-[#E8795A]/60"
          />
        ))}
        <span
          aria-hidden="true"
          className="absolute h-28 w-28 animate-pulse rounded-full border border-[#141122]/15"
        />
        <button
          type="button"
          onClick={tapDot}
          aria-label={isRtl ? 'ضربه روی نقطه مکث' : 'Tap Noqte dot'}
          className="relative h-16 w-16 cursor-pointer rounded-full bg-[#141122] shadow-[0_10px_28px_rgba(20,17,34,0.28)] transition-transform duration-200 hover:scale-110 active:scale-95"
        />
      </div>

      <p className="mt-8 max-w-sm text-center text-base font-medium text-[#141122]/85">
        {isRtl ? PROMPTS[step].fa : PROMPTS[step].en}
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <a
          href="https://github.com/amiralisatvati/noqte-maks"
          target="_blank"
          rel="noreferrer"
          className="pixel-btn inline-flex items-center gap-2 border-[#0D0B18] bg-[#141122] px-4 py-2 font-pixel text-[10px] text-[#FDE68A] hover:bg-[#0F766E]"
        >
          <Github className="h-3.5 w-3.5" />
          <span>{isRtl ? 'سورس کد در گیت‌هاب' : 'GITHUB REPO'}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
