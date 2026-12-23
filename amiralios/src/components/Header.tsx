import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { UI_COPY } from '../data/content';
import { Locale } from '../types';

interface HeaderProps {
  locale: Locale;
  onToggleLocale: () => void;
}

export function Header({ locale, onToggleLocale }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '#story', label: UI_COPY.nav.story[locale] },
    { href: '#work', label: UI_COPY.nav.work[locale] },
    { href: '#toolbox', label: UI_COPY.nav.toolbox[locale] },
    { href: '#credentials', label: UI_COPY.nav.archive[locale] },
    { href: '#contact', label: UI_COPY.nav.contact[locale] },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-[#F3F0E8]/10 bg-[#111318]/90 backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-6 md:h-[72px] md:px-10">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="font-display shrink-0 whitespace-nowrap text-base font-semibold tracking-tight text-[#F3F0E8] md:text-lg"
        >
          {UI_COPY.brand[locale]}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-[#F3F0E8]/75 md:flex"
        >
          {links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="group relative shrink-0 whitespace-nowrap py-1 transition-colors hover:text-[#F3F0E8]"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-px origin-center scale-x-0 bg-[#F59E0B] transition-transform duration-200 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action (Language Switcher EN / FA) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleLocale}
            aria-label={locale === 'en' ? 'Switch language to Persian' : 'تغییر زبان به انگلیسی'}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-sm border border-[#F3F0E8]/25 px-3.5 py-2 text-xs font-medium tracking-wide text-[#F3F0E8] transition-colors hover:border-[#F59E0B] hover:bg-[#F59E0B] hover:text-[#111318]"
          >
            {locale === 'en' ? 'فارسی' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#F3F0E8]/20 text-[#F3F0E8] md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-[#F3F0E8]/10 bg-[#111318] px-6 py-5 md:hidden"
        >
          <div className="flex flex-col gap-4">
            {links.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="py-1 text-base font-medium text-[#F3F0E8]/85 transition-colors hover:text-[#F59E0B]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
