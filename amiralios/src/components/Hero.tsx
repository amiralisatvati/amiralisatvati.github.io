import { ArrowDownRight, ArrowLeft, ArrowRight } from 'lucide-react';
import React, { useState } from 'react';
import { BUNDLED_IMAGES } from '../assets/assetUrls';
import { UI_COPY } from '../data/content';
import { Locale } from '../types';
import { MagneticButton } from './MagneticButton';
import { StatisticalCanvas } from './StatisticalCanvas';

interface HeroProps {
  locale: Locale;
}

const HERO_IMAGE = BUNDLED_IMAGES.heroDataArt;

export function Hero({ locale }: HeroProps) {
  const isRtl = locale === 'fa';
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [imgFailed, setImgFailed] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 14, y: ny * 10 });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <section
      id="top"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#111318] pt-24 text-[#F3F0E8] md:pt-28"
    >
      {/* Subtle interactive statistical canvas backdrop */}
      <StatisticalCanvas />

      {/* Quiet floating mathematical symbols */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <span className="animate-glyph font-mono absolute start-[6%] top-[24%] text-sm text-[#F3F0E8]/20">
          ∑ xᵢ
        </span>
        <span
          className="animate-glyph font-mono absolute end-[8%] top-[19%] text-sm text-[#F59E0B]/30"
          style={{ animationDelay: '-3s' }}
        >
          μ · σ
        </span>
        <span
          className="animate-glyph font-mono absolute start-[44%] bottom-[16%] text-xs text-[#0F766E]/45"
          style={{ animationDelay: '-5s' }}
        >
          E[Y | X]
        </span>
        <span
          className="animate-glyph font-mono absolute end-[18%] bottom-[13%] text-sm text-[#E8795A]/30"
          style={{ animationDelay: '-2s' }}
        >
          ρ
        </span>
      </div>

      {/* Main split composition */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-12 px-6 py-10 md:px-10 lg:grid-cols-12 lg:items-stretch lg:gap-10 lg:py-16">
        {/* Left typographic anchor */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="mb-6 text-xs font-medium tracking-[0.04em] text-[#F3F0E8]/65 md:text-sm">
            {UI_COPY.hero.kicker[locale]}
          </p>

          <h1
            className={`font-display max-w-2xl text-[clamp(2.5rem,5.2vw,4.6rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#F3F0E8] ${
              isRtl ? 'leading-[1.2] tracking-normal' : ''
            }`}
          >
            {UI_COPY.hero.headline[locale]}
          </h1>

          <p className="mt-7 max-w-xl text-base leading-relaxed text-[#F3F0E8]/72 md:text-lg">
            {UI_COPY.hero.support[locale]}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <MagneticButton
              href="#work"
              className="inline-flex min-h-[48px] items-center gap-2.5 whitespace-nowrap rounded-sm bg-[#F3F0E8] px-7 py-3 text-sm font-medium text-[#111318] transition-colors hover:bg-[#F59E0B]"
            >
              <span>{UI_COPY.hero.primaryCta[locale]}</span>
              {isRtl ? (
                <ArrowLeft className="h-4 w-4 shrink-0" />
              ) : (
                <ArrowRight className="h-4 w-4 shrink-0" />
              )}
            </MagneticButton>

            <MagneticButton
              href="#contact"
              className="inline-flex min-h-[48px] items-center gap-2 whitespace-nowrap border-b border-[#F3F0E8]/35 px-1 py-2.5 text-sm font-medium text-[#F3F0E8]/85 transition-colors hover:border-[#E8795A] hover:text-[#F3F0E8]"
            >
              <span>{UI_COPY.hero.secondaryCta[locale]}</span>
              <ArrowDownRight className="h-4 w-4 shrink-0" />
            </MagneticButton>
          </div>
        </div>

        {/* Right framed sculptural data-art composition */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div
            style={{
              transform: `translate3d(${-tilt.x * 0.6}px, ${-tilt.y * 0.6}px, 0)`,
              transition: 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="relative"
          >
            {/* Delicate geometric frame registration marks */}
            <div className="relative overflow-hidden rounded-sm border border-[#F3F0E8]/15 bg-[#181B22]">
              <div className="aspect-[4/3] w-full lg:aspect-[4/3.6]">
                {!imgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Sculptural frosted glass probability wave and brass geometric constellation illuminated in teal, amber, and coral on deep charcoal"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#181B22] p-8">
                    <svg viewBox="0 0 320 240" className="h-full w-full" fill="none">
                      <path
                        d="M10 180 C80 180, 100 50, 160 50 C220 50, 240 180, 310 180"
                        stroke="#0F766E"
                        strokeWidth="2"
                      />
                      <path
                        d="M10 180 C80 180, 120 90, 180 90 C240 90, 260 180, 310 180"
                        stroke="#F59E0B"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                )}
              </div>

              {/* Subtle bottom gradient scrim for legible caption */}
              <div className="flex items-center justify-between border-t border-[#F3F0E8]/10 bg-[#111318]/90 px-4 py-3 text-[11px] text-[#F3F0E8]/65">
                <span>{UI_COPY.hero.figureLabel[locale]}</span>
                <span className="font-mono tabular-nums text-[#F59E0B]/85">01</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom full-width editorial baseline strip */}
      <div className="relative z-10 border-t border-[#F3F0E8]/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-6 py-4 text-xs text-[#F3F0E8]/60 sm:flex-row sm:items-center md:px-10">
          <span>{UI_COPY.hero.caption[locale]}</span>
          <span className="font-mono tabular-nums text-[#F3F0E8]/45">
            R · Python · Power BI · SPSS
          </span>
        </div>
      </div>
    </section>
  );
}
