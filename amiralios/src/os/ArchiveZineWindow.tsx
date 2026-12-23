import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Github,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { MINI_PROJECTS, MiniProject } from '../concepts/data';
import { osAudio } from './audioEngine';

interface ArchiveZineWindowProps {
  locale: 'en' | 'fa';
  onPlayOnDeck: (index: number) => void;
}

const FILTER_MAP = [
  { key: 'All', en: 'All', fa: 'همه' },
  { key: 'R Package', en: 'R', fa: 'R' },
  { key: 'Power BI', en: 'BI', fa: 'BI' },
  { key: 'Data Analysis', en: 'Data', fa: 'داده' },
  { key: 'Research', en: 'Research', fa: 'پژوهش' },
  { key: 'Machine Learning', en: 'ML', fa: 'ML' },
  { key: 'Creative Web', en: 'Web', fa: 'وب' },
];

export function ArchiveZineWindow({
  locale,
  onPlayOnDeck,
}: ArchiveZineWindowProps) {
  const isRtl = locale === 'fa';
  const [filter, setFilter] = useState('All');
  const [activeProject, setActiveProject] = useState<MiniProject | null>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const visible =
    filter === 'All'
      ? MINI_PROJECTS
      : MINI_PROJECTS.filter((p) => p.tag === filter);

  const scrollRail = (dir: -1 | 1) => {
    railRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
    osAudio.blip(dir > 0 ? 640 : 520);
  };

  if (activeProject) {
    const projectIdx = MINI_PROJECTS.findIndex((p) => p.id === activeProject.id);
    return (
      <div className="bg-[#F4EFE4] p-5 text-[#111318]">
        <div className="mb-4 flex items-center justify-between border-b-2 border-[#111318] pb-3">
          <button
            type="button"
            onClick={() => {
              osAudio.blip(500);
              setActiveProject(null);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs font-semibold hover:text-[#0F766E]"
          >
            {isRtl ? <ArrowRight className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
            <span>{isRtl ? 'بازگشت به مجله' : 'BACK TO ZINE'}</span>
          </button>
          <span className="font-mono text-xs font-bold text-[#E8795A]">
            №{activeProject.index}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden border-2 border-[#111318] bg-[#111318]">
              <img
                src={activeProject.image}
                alt={activeProject.title}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between sm:col-span-6">
            <div>
              <p className="font-mono text-[11px] font-semibold" style={{ color: activeProject.accent }}>
                {activeProject.tag}
              </p>
              <h3 className="mt-1 font-display text-3xl font-bold tracking-[-0.03em]">
                {activeProject.title}
              </h3>
              <p className="mt-3 font-mono text-xs text-[#111318]/70">
                {activeProject.stack}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onPlayOnDeck(projectIdx)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm border-2 border-[#111318] px-3.5 py-2 font-mono text-xs font-bold text-[#111318] shadow-[3px_3px_0_#111318] transition-transform active:translate-y-0.5"
                style={{ backgroundColor: activeProject.accent }}
              >
                <Disc3 className="h-3.5 w-3.5" />
                <span>{isRtl ? 'پخش در کاست' : 'PLAY ON DECK'}</span>
              </button>

              {activeProject.github && (
                <a
                  href={activeProject.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-sm border-2 border-[#111318] bg-[#111318] px-3.5 py-2 font-mono text-xs font-semibold text-[#F3F0E8] shadow-[3px_3px_0_#0F766E] transition-colors hover:bg-[#0F766E]"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>REPO</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4EFE4] p-5 text-[#111318]">
      {/* Risograph 2-color overprint header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#111318] pb-4">
        <div className="relative">
          <h2 className="font-display text-3xl font-bold leading-none tracking-[-0.04em] text-[#0F766E] mix-blend-multiply sm:text-4xl">
            {isRtl ? 'آرشیو ریسو' : 'RISO ARCHIVE'}
          </h2>
          <h2
            aria-hidden="true"
            className="font-display absolute start-[3px] top-[2px] text-3xl font-bold leading-none tracking-[-0.04em] text-[#E8795A] opacity-75 mix-blend-multiply sm:text-4xl"
          >
            {isRtl ? 'آرشیو ریسو' : 'RISO ARCHIVE'}
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Scroll left"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border-2 border-[#111318] bg-[#FAF8F3] hover:bg-[#F59E0B]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Scroll right"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border-2 border-[#111318] bg-[#FAF8F3] hover:bg-[#F59E0B]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="no-scrollbar mt-3 flex items-center gap-1 overflow-x-auto pb-1">
        {FILTER_MAP.map((f) => {
          const active = filter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => {
                osAudio.blip(600);
                setFilter(f.key);
              }}
              className={`shrink-0 cursor-pointer rounded-sm border border-[#111318] px-2.5 py-1 font-mono text-[10px] font-semibold transition-colors ${
                active
                  ? 'bg-[#111318] text-[#F3F0E8]'
                  : 'bg-[#FAF8F3] text-[#111318] hover:bg-[#F59E0B]'
              }`}
            >
              {isRtl ? f.fa : f.en}
            </button>
          );
        })}
      </div>

      {/* Horizontal 2-color Risograph Halftone gallery */}
      <div
        ref={railRef}
        className="no-scrollbar mt-4 flex snap-x gap-5 overflow-x-auto pb-2"
      >
        {visible.map((p, i) => {
          const masterIdx = MINI_PROJECTS.findIndex((m) => m.id === p.id);
          return (
            <article
              key={p.id}
              onClick={() => {
                osAudio.blip(680);
                setActiveProject(p);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setActiveProject(p);
                }
              }}
              className="group w-[240px] shrink-0 cursor-pointer snap-start sm:w-[270px]"
            >
              <div className="relative aspect-[4/3] overflow-hidden border-2 border-[#111318] bg-[#0F766E] shadow-[4px_4px_0_#111318] transition-transform duration-200 group-hover:-translate-y-1">
                <img
                  src={p.image}
                  alt={p.title}
                  className="h-full w-full object-cover grayscale contrast-125 transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
                />
                {/* Risograph overprint ink screen (dissolves on hover!) */}
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-0"
                  style={{
                    backgroundColor: i % 2 === 0 ? '#0F766E' : '#E8795A',
                    mixBlendMode: 'screen',
                    opacity: 0.72,
                  }}
                />
                {/* Halftone dot screen */}
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-0"
                  style={{
                    backgroundImage:
                      'radial-gradient(rgba(17,19,24,0.48) 1.4px, transparent 1.4px)',
                    backgroundSize: '6px 6px',
                  }}
                />
              </div>

              <div className="mt-2.5 flex items-baseline justify-between border-b-2 border-[#111318] pb-1.5">
                <span className="font-display text-lg font-bold tracking-[-0.02em] text-[#0F766E] mix-blend-multiply group-hover:text-[#111318]">
                  {p.title}
                </span>
                <span className="font-mono text-[11px] font-bold text-[#E8795A]">
                  №{p.index}
                </span>
              </div>

              <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] text-[#111318]/65">
                <span>{p.stack}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPlayOnDeck(masterIdx);
                  }}
                  aria-label={`Play ${p.title} on deck`}
                  className="cursor-pointer font-bold text-[#111318] hover:text-[#0F766E]"
                >
                  ♫
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
