import { ArrowUpRight, Github } from 'lucide-react';
import { useState } from 'react';
import { BUNDLED_IMAGES } from '../assets/assetUrls';
import { UI_COPY } from '../data/content';
import { Locale } from '../types';
import { MagneticButton } from './MagneticButton';
import { Reveal } from './Reveal';

interface CreativeCornerProps {
  locale: Locale;
}

const NOQTE_IMAGE = BUNDLED_IMAGES.projectNoqte;

const MOODS = [
  { color: '#F59E0B', verse: 'مکثی کوتاه میان دو خط' },
  { color: '#0F766E', verse: 'سکوتِ پیش از معنا' },
  { color: '#E8795A', verse: 'نقطه‌ای برای نفس کشیدن' },
];

export function CreativeCorner({ locale }: CreativeCornerProps) {
  const [moodIdx, setMoodIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const mood = MOODS[moodIdx];

  return (
    <section
      id="creative"
      className="texture-dots-dark relative border-t border-[#F3F0E8]/10 bg-[#111318] py-24 text-[#F3F0E8] md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Editorial copy */}
          <div className="lg:col-span-5">
            <Reveal>
              <p className="mb-4 text-xs font-medium tracking-[0.04em] text-[#F59E0B]">
                {UI_COPY.creative.kicker[locale]}
              </p>

              <h2 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.12] tracking-[-0.025em] text-[#F3F0E8]">
                {UI_COPY.creative.heading[locale]}
              </h2>

              <p className="mt-5 max-w-md text-[15px] leading-[1.75] text-[#F3F0E8]/72">
                {UI_COPY.creative.body[locale]}
              </p>

              {/* Featured Noqte Maks block */}
              <div className="mt-10 border-t border-[#F3F0E8]/14 pt-7">
                <p className="text-xs font-medium text-[#F3F0E8]/55">
                  {UI_COPY.creative.featuredLabel[locale]}
                </p>

                <div className="mt-3 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setMoodIdx((i) => (i + 1) % MOODS.length)}
                    aria-label="Shift Noqte Maks ink mood"
                    className="group inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#F3F0E8]/25 transition-transform duration-200 hover:scale-105"
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full transition-colors duration-300"
                      style={{ backgroundColor: mood.color }}
                    />
                  </button>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-[#F3F0E8]">
                      {UI_COPY.creative.noqteTitle[locale]}
                    </h3>
                    <p
                      dir="rtl"
                      className="mt-0.5 font-[Vazirmatn] text-sm transition-colors duration-300"
                      style={{ color: mood.color }}
                    >
                      {mood.verse}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-[1.75] text-[#F3F0E8]/70">
                  {UI_COPY.creative.noqteDesc[locale]}
                </p>

                <p className="mt-2 text-xs text-[#F3F0E8]/45">
                  {UI_COPY.creative.pauseCaption[locale]}
                </p>

                <div className="mt-7">
                  <MagneticButton
                    href="https://github.com/amiralisatvati/noqte-maks"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2.5 whitespace-nowrap rounded-sm border border-[#F3F0E8]/25 px-5 py-2.5 text-sm font-medium text-[#F3F0E8] transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#111318]"
                  >
                    <Github className="h-4 w-4 shrink-0" />
                    <span>{UI_COPY.creative.repoCta[locale]}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0" />
                  </MagneticButton>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Poetic editorial photograph */}
          <div className="lg:col-span-7">
            <Reveal delayMs={100}>
              <div className="relative overflow-hidden rounded-sm border border-[#F3F0E8]/14 bg-[#181B22]">
                <div className="aspect-[4/3] w-full">
                  {!imgFailed ? (
                    <img
                      src={NOQTE_IMAGE}
                      alt="Handmade deckle-edge ivory cotton paper with a single black ink pause dot and antique brass fountain pen nib on matte charcoal stone"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#181B22]">
                      <span
                        className="h-10 w-10 rounded-full transition-colors duration-300"
                        style={{ backgroundColor: mood.color }}
                      />
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-[#F3F0E8]/10 bg-[#111318]/92 px-5 py-3.5 text-xs text-[#F3F0E8]/60">
                  <span dir="rtl" className="font-[Vazirmatn]">
                    نقطه مکث · ادبیات و شعر فارسی
                  </span>
                  <span
                    className="h-2 w-2 rounded-full transition-colors duration-300"
                    style={{ backgroundColor: mood.color }}
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
