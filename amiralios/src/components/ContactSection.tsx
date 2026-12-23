import { ArrowUpRight, Github, Globe, Linkedin } from 'lucide-react';
import { UI_COPY } from '../data/content';
import { Locale } from '../types';
import { MagneticButton } from './MagneticButton';
import { Reveal } from './Reveal';

interface ContactSectionProps {
  locale: Locale;
}

export function ContactSection({ locale }: ContactSectionProps) {
  const links = [
    {
      href: 'https://linkedin.com/in/amirali-satvati/',
      label: UI_COPY.contact.linkedinLabel[locale],
      sub: UI_COPY.contact.linkedinSub[locale],
      Icon: Linkedin,
      accent: '#0F766E',
    },
    {
      href: 'https://github.com/amiralisatvati',
      label: UI_COPY.contact.githubLabel[locale],
      sub: UI_COPY.contact.githubSub[locale],
      Icon: Github,
      accent: '#F59E0B',
    },
    {
      href: 'https://amiralisatvati.github.io/',
      label: UI_COPY.contact.portfolioLabel[locale],
      sub: UI_COPY.contact.portfolioSub[locale],
      Icon: Globe,
      accent: '#E8795A',
    },
  ];

  return (
    <section
      id="contact"
      className="relative border-t border-[#F3F0E8]/10 bg-[#111318] pt-24 text-[#F3F0E8] md:pt-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-medium tracking-[0.04em] text-[#E8795A]">
              {UI_COPY.contact.kicker[locale]}
            </p>
            <h2 className="font-display text-[clamp(2.4rem,4.8vw,4.25rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#F3F0E8]">
              {UI_COPY.contact.headline[locale]}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F3F0E8]/72 md:text-lg">
              {UI_COPY.contact.support[locale]}
            </p>
          </div>
        </Reveal>

        {/* Clean contact links row */}
        <div className="mt-16 grid grid-cols-1 gap-6 border-y border-[#F3F0E8]/12 py-10 md:grid-cols-3">
          {links.map(({ href, label, sub, Icon }) => (
            <MagneticButton
              key={href}
              href={href}
              target="_blank"
              rel="noreferrer"
              strength={0.08}
              className="group flex w-full items-center justify-between rounded-sm border border-[#F3F0E8]/14 bg-[#181B22]/70 px-6 py-5 transition-colors hover:border-[#F3F0E8]/40 hover:bg-[#181B22]"
            >
              <div className="flex items-center gap-4">
                <Icon className="h-5 w-5 shrink-0 text-[#F3F0E8]/75 transition-colors group-hover:text-[#F59E0B]" />
                <div className="text-start">
                  <p className="font-display text-lg font-semibold text-[#F3F0E8]">
                    {label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#F3F0E8]/55">{sub}</p>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#F3F0E8]/55 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#F3F0E8]" />
            </MagneticButton>
          ))}
        </div>

        {/* Minimal quiet footer */}
        <footer className="flex flex-col items-start justify-between gap-4 py-10 text-xs text-[#F3F0E8]/55 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>{UI_COPY.footer.copyright[locale]}</span>
            <span aria-hidden="true">·</span>
            <span>{UI_COPY.footer.note[locale]}</span>
          </div>

          <div className="flex items-center gap-6">
            <a
              href="#top"
              className="transition-colors hover:text-[#F3F0E8]"
            >
              {locale === 'en' ? 'Back to top' : 'بازگشت به بالا'}
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
}
