import { useEffect, useState } from 'react';

interface IntroCurtainProps {
  ready: boolean;
}

export function IntroCurtain({ ready }: IntroCurtainProps) {
  const [progress, setProgress] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 680;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else if (ready) {
        window.setTimeout(() => setDismissed(true), 120);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  useEffect(() => {
    if (progress === 100 && ready) {
      const id = window.setTimeout(() => setDismissed(true), 120);
      return () => window.clearTimeout(id);
    }
  }, [progress, ready]);

  if (dismissed) return null;

  const isLeaving = progress === 100 && ready;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[60] flex flex-col justify-between bg-[#0B0D11] p-6 text-[#F3F0E8] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:p-10"
      style={{
        transform: isLeaving ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
        opacity: isLeaving ? 0.92 : 1,
        pointerEvents: isLeaving ? 'none' : 'auto',
      }}
    >
      <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.08em] text-[#F3F0E8]/55">
        <span>AMIRALI</span>
        <span>36.29° N · 59.60° E</span>
      </div>

      <div className="flex flex-col items-start gap-4">
        <p className="font-display text-[clamp(2.4rem,6vw,5.4rem)] font-semibold leading-none tracking-[-0.04em] text-[#F3F0E8]">
          DATA × CRAFT
        </p>
        <div className="h-px w-full max-w-md bg-[#F3F0E8]/15">
          <div
            className="h-full bg-[#F59E0B] transition-transform duration-100 ease-out"
            style={{
              transformOrigin: 'left center',
              transform: `scaleX(${progress / 100})`,
            }}
          />
        </div>
      </div>

      <div className="flex items-end justify-between font-mono text-xs tabular-nums text-[#F3F0E8]/55">
        <span>INTERACTIVE SPACE</span>
        <span className="text-2xl text-[#F3F0E8]">{String(progress).padStart(3, '0')}</span>
      </div>
    </div>
  );
}
