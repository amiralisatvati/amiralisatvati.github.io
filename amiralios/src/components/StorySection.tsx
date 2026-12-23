import { STORY_MILESTONES, UI_COPY } from '../data/content';
import { Locale } from '../types';
import { Reveal } from './Reveal';

interface StorySectionProps {
  locale: Locale;
}

export function StorySection({ locale }: StorySectionProps) {
  const isRtl = locale === 'fa';
  const marqueeItems = UI_COPY.marquee.items[locale];

  return (
    <>
      {/* Editorial marquee ribbon divider */}
      <div className="marquee-wrapper overflow-hidden border-y border-[#111318]/10 bg-[#F3F0E8] py-4">
        <div className={isRtl ? 'animate-marquee-rtl' : 'animate-marquee'}>
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="mx-8 flex shrink-0 items-center gap-8 text-xs font-medium tracking-[0.06em] text-[#111318]/65 md:text-sm"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="text-[#0F766E]">
                ·
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* About Me — My Story */}
      <section
        id="story"
        className="texture-grid-light relative bg-[#F3F0E8] py-24 text-[#111318] md:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
            {/* Editorial statement column */}
            <div className="lg:col-span-5">
              <Reveal>
                <p className="mb-5 text-xs font-medium tracking-[0.04em] text-[#0F766E]">
                  {UI_COPY.story.kicker[locale]}
                </p>

                <blockquote
                  className={`font-display text-[clamp(1.85rem,3vw,2.65rem)] font-semibold leading-[1.18] tracking-[-0.025em] text-[#111318] ${
                    isRtl ? 'leading-[1.35] tracking-normal' : ''
                  }`}
                >
                  “{UI_COPY.story.quote[locale]}”
                </blockquote>

                <p className="mt-7 max-w-md text-[15px] leading-[1.75] text-[#111318]/75">
                  {UI_COPY.story.lead[locale]}
                </p>

                {/* Subtle decorative normal curve illustration */}
                <div className="mt-10 max-w-xs" aria-hidden="true">
                  <svg viewBox="0 0 320 72" className="h-auto w-full" fill="none">
                    <line
                      x1="0"
                      y1="62"
                      x2="320"
                      y2="62"
                      stroke="#111318"
                      strokeOpacity="0.16"
                    />
                    <path
                      d="M 8 61 C 62 61, 102 10, 160 10 C 218 10, 258 61, 312 61"
                      stroke="#0F766E"
                      strokeWidth="1.5"
                    />
                    <line
                      x1="160"
                      y1="10"
                      x2="160"
                      y2="62"
                      stroke="#F59E0B"
                      strokeDasharray="3 4"
                      strokeWidth="1"
                    />
                    <circle cx="160" cy="10" r="3" fill="#F59E0B" />
                    <text
                      x="160"
                      y="71"
                      textAnchor="middle"
                      fill="#111318"
                      fillOpacity="0.45"
                      fontFamily="IBM Plex Mono, monospace"
                      fontSize="9"
                    >
                      μ
                    </text>
                  </svg>
                </div>

                {/* Areas of interest rendered cleanly without pill boxes */}
                <div className="mt-10 border-t border-[#111318]/12 pt-6">
                  <p className="mb-3 text-xs font-medium text-[#111318]/55">
                    {UI_COPY.story.interestsLabel[locale]}
                  </p>
                  <p className="text-sm leading-7 text-[#111318]/80">
                    {UI_COPY.story.interests[locale].join(' · ')}
                  </p>
                </div>
              </Reveal>
            </div>

            {/* Editorial timeline column */}
            <div className="lg:col-span-7">
              <div className="divide-y divide-[#111318]/12 border-y border-[#111318]/12">
                {STORY_MILESTONES.map((step, i) => (
                  <Reveal key={step.index} delayMs={i * 70}>
                    <article className="group grid grid-cols-1 gap-4 py-8 transition-colors sm:grid-cols-12 sm:items-baseline sm:gap-6 md:py-10">
                      <div className="flex items-baseline gap-3 sm:col-span-3">
                        <span
                          className="font-mono text-sm font-medium tabular-nums"
                          style={{ color: step.accent }}
                        >
                          {step.index}
                        </span>
                        <span className="text-xs font-medium text-[#111318]/55">
                          {step.kicker[locale]}
                        </span>
                      </div>

                      <div className="sm:col-span-9">
                        <h3 className="font-display text-xl font-semibold tracking-[-0.015em] text-[#111318] md:text-2xl">
                          {step.title[locale]}
                        </h3>
                        <p className="mt-3 max-w-xl text-[15px] leading-[1.7] text-[#111318]/72">
                          {step.body[locale]}
                        </p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
