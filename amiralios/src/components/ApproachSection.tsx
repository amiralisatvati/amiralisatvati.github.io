import { APPROACH_STEPS, UI_COPY } from '../data/content';
import { Locale } from '../types';
import { Reveal } from './Reveal';

interface ApproachSectionProps {
  locale: Locale;
}

export function ApproachSection({ locale }: ApproachSectionProps) {
  return (
    <section
      id="approach"
      className="relative border-t border-[#111318]/10 bg-[#F3F0E8] py-24 text-[#111318] md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <Reveal>
          <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-4 text-xs font-medium tracking-[0.04em] text-[#0F766E]">
                {UI_COPY.approach.kicker[locale]}
              </p>
              <h2 className="font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#111318]">
                {UI_COPY.approach.heading[locale]}
              </h2>
            </div>
            <p className="max-w-sm text-[15px] leading-relaxed text-[#111318]/70">
              {UI_COPY.approach.sub[locale]}
            </p>
          </div>
        </Reveal>

        {/* Subtle regression-arc connector across desktop */}
        <div className="relative">
          <svg
            viewBox="0 0 1200 60"
            preserveAspectRatio="none"
            className="pointer-events-none mb-2 hidden h-10 w-full lg:block"
            aria-hidden="true"
          >
            <path
              d="M 20 42 C 240 12, 420 52, 620 26 C 820 4, 1000 44, 1180 18"
              stroke="#0F766E"
              strokeOpacity="0.35"
              strokeWidth="1.5"
              fill="none"
            />
            {[20, 250, 480, 710, 940, 1180].map((cx, i) => {
              const ys = [42, 26, 37, 20, 32, 18];
              const colors = ['#0F766E', '#F59E0B', '#E8795A', '#0F766E', '#F59E0B', '#E8795A'];
              return (
                <circle key={cx} cx={cx} cy={ys[i]} r="4.5" fill={colors[i]} />
              );
            })}
          </svg>

          <div className="grid grid-cols-1 gap-x-8 gap-y-10 border-t border-[#111318]/12 pt-8 sm:grid-cols-2 lg:grid-cols-6">
            {APPROACH_STEPS.map((step, i) => (
              <Reveal key={step.index} delayMs={i * 55}>
                <div className="flex h-full flex-col">
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono text-sm font-medium tabular-nums"
                      style={{ color: step.accent }}
                    >
                      {step.index}
                    </span>
                    <span
                      className="h-px flex-1 bg-[#111318]/12"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display mt-4 text-xl font-semibold tracking-[-0.015em] text-[#111318]">
                    {step.title[locale]}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#111318]/50">
                    {step.subtitle[locale]}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#111318]/75">
                    {step.description[locale]}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
