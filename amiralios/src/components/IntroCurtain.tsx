import { useEffect, useState } from 'react';

interface IntroCurtainProps {
  ready: boolean;
}

export function IntroCurtain({ ready }: IntroCurtainProps) {
  const [progress, setProgress] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 620 : 2050;
    const startedAt = performance.now();
    let frame = 0;
    let hideTimer = 0;

    const tick = (now: number) => {
      const t = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(eased * 100);
      setProgress(next);

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else if (ready) {
        hideTimer = window.setTimeout(() => setDismissed(true), reduced ? 80 : 720);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(hideTimer);
    };
  }, [ready]);

  if (dismissed) return null;

  const leaving = progress === 100 && ready;
  const phase =
    progress < 24 ? 'POWERING ON WORKSPACE' :
    progress < 49 ? 'CHECKING SYSTEM MODULES' :
    progress < 76 ? 'LOADING DESKTOP ENVIRONMENT' :
    progress < 100 ? 'RESTORING PERSONAL SPACE' :
    'SYSTEM READY';

  const checks = [
    { label: 'KERNEL', state: progress > 18 },
    { label: 'INTERFACE', state: progress > 48 },
    { label: 'DESKTOP', state: progress > 76 },
  ];

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[60] overflow-hidden bg-[#090D22] text-[#F3F0E8] transition-transform duration-[760ms] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
      style={{
        transform: leaving ? 'translate3d(0, -100%, 0)' : 'translate3d(0, 0, 0)',
        pointerEvents: leaving ? 'none' : 'auto',
      }}
    >
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(243,240,232,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(243,240,232,.16) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
      <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-[#0F766E]/20 blur-[100px]" />
      <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#F59E0B]/10 blur-[110px]" />

      <div dir="ltr" className="relative mx-auto flex h-full w-full max-w-6xl flex-col justify-between px-6 py-7 sm:px-10 sm:py-9">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono text-[10px] tracking-[0.18em] text-white/45 sm:text-xs">
          <span>AMIRALI SYSTEM BIOS <span className="text-[#F59E0B]">v1.0.0</span></span>
          <span>PERSONAL WORKSPACE / 2026</span>
        </div>

        <div className="w-full max-w-2xl">
          <div className="mb-7 flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center border-2 border-[#F59E0B] bg-[#0F766E]/30 font-mono text-2xl font-bold text-[#F3F0E8] shadow-[4px_4px_0_rgba(245,158,11,.35)] sm:h-16 sm:w-16 sm:text-3xl">
              A
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.24em] text-[#F59E0B] sm:text-xs">BOOT SEQUENCE</p>
              <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-5xl">AMIRALI.OS</h1>
              <p className="mt-1 text-xs text-white/50 sm:text-sm">Statistics · Data · Creative Computing</p>
            </div>
          </div>

          <div className="mb-5 space-y-2 font-mono text-[10px] sm:text-xs">
            {checks.map((item) => (
              <div key={item.label} className="flex items-center justify-between border-b border-white/[0.07] pb-2">
                <span className="tracking-[0.15em] text-white/45">{item.label}</span>
                <span className={item.state ? 'text-[#5EEAD4]' : 'text-white/25'}>
                  {item.state ? 'OK' : 'WAIT'}
                </span>
              </div>
            ))}
          </div>

          <div className="mb-3 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.14em] sm:text-xs">
            <span className="text-[#F59E0B]">{phase}</span>
            <span className="tabular-nums text-white">{String(progress).padStart(3, '0')}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden border border-white/20 bg-white/5 p-[2px]">
            <div
              className="h-full bg-gradient-to-r from-[#0F766E] via-[#5EEAD4] to-[#F59E0B] transition-[width] duration-100 ease-out"
              style={{ width: progress + '%' }}
            />
          </div>
          <p className="mt-3 font-mono text-[9px] tracking-[0.1em] text-white/30 sm:text-[10px]">
            MOUNTING PROJECTS / RESTORING SETTINGS / STARTING DESKTOP
          </p>
        </div>

        <div className="flex items-end justify-between border-t border-white/10 pt-4 font-mono text-[9px] tracking-[0.14em] text-white/35 sm:text-[10px]">
          <span>AMIRALI SATVATI</span>
          <span>PRESS ANY KEY TO EXPLORE <span className="text-[#F59E0B]">▰</span></span>
        </div>
      </div>
    </div>
  );
}
