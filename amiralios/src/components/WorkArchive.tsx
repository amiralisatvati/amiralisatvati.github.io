import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Github,
  LayoutGrid,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PROJECT_CATEGORIES, UI_COPY } from '../data/content';
import { Locale, ProjectCategory, ProjectItem } from '../types';
import { ProjectVisual } from './ProjectVisual';
import { Reveal } from './Reveal';

interface WorkArchiveProps {
  locale: Locale;
  projects: ProjectItem[];
}

export function WorkArchive({ locale, projects }: WorkArchiveProps) {
  const isRtl = locale === 'fa';
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [viewMode, setViewMode] = useState<'showcase' | 'grid'>('showcase');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const railRef = useRef<HTMLDivElement>(null);

  const filtered =
    category === 'All'
      ? projects
      : projects.filter((p) => p.category === category);

  const selectedIndex = filtered.findIndex((p) => p.id === selectedId);
  const selectedProject = selectedIndex >= 0 ? filtered[selectedIndex] : null;

  useEffect(() => {
    if (!selectedProject) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
      if (e.key === 'ArrowRight' && filtered.length > 1) {
        const nextIdx = (selectedIndex + 1) % filtered.length;
        setSelectedId(filtered[nextIdx].id);
      }
      if (e.key === 'ArrowLeft' && filtered.length > 1) {
        const prevIdx = (selectedIndex - 1 + filtered.length) % filtered.length;
        setSelectedId(filtered[prevIdx].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedProject, selectedIndex, filtered]);

  const scrollRail = (direction: 'prev' | 'next') => {
    const rail = railRef.current;
    if (!rail) return;
    const cardStep = Math.min(rail.clientWidth * 0.78, 560);
    const sign = direction === 'next' ? 1 : -1;
    const rtlFactor = isRtl ? -1 : 1;
    rail.scrollBy({ left: sign * rtlFactor * cardStep, behavior: 'smooth' });
  };

  return (
    <section
      id="work"
      className="relative bg-[#F3F0E8] py-24 text-[#111318] md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        {/* Section header + display mode toggle */}
        <Reveal>
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="mb-4 text-xs font-medium tracking-[0.04em] text-[#0F766E]">
                {UI_COPY.work.kicker[locale]}
              </p>
              <h2 className="font-display text-[clamp(2rem,3.8vw,3.25rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#111318]">
                {UI_COPY.work.heading[locale]}
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#111318]/72">
                {UI_COPY.work.sub[locale]}
              </p>
            </div>

            {/* Segmented View Mode Control */}
            <div className="flex shrink-0 items-center gap-1 self-start rounded-sm border border-[#111318]/12 bg-[#EAE5D9] p-1 md:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('showcase')}
                className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm px-3.5 py-2 text-xs font-medium transition-colors ${
                  viewMode === 'showcase'
                    ? 'bg-[#111318] text-[#F3F0E8]'
                    : 'text-[#111318]/70 hover:text-[#111318]'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{UI_COPY.work.viewShowcase[locale]}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm px-3.5 py-2 text-xs font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#111318] text-[#F3F0E8]'
                    : 'text-[#111318]/70 hover:text-[#111318]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>{UI_COPY.work.viewGrid[locale]}</span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Functional Category Filter Tabs + Horizontal Navigation Arrows */}
        <div className="mt-10 flex flex-col justify-between gap-4 border-y border-[#111318]/12 py-4 lg:flex-row lg:items-center">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
            {PROJECT_CATEGORIES.map((cat) => {
              const active = category === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-sm px-3 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#0F766E] text-[#F3F0E8]'
                      : 'text-[#111318]/68 hover:bg-[#111318]/6 hover:text-[#111318]'
                  }`}
                >
                  {cat.label[locale]}
                </button>
              );
            })}
          </div>

          {viewMode === 'showcase' && filtered.length > 1 && (
            <div className="flex shrink-0 items-center gap-2 self-end lg:self-auto">
              <span className="font-mono me-2 text-xs tabular-nums text-[#111318]/50">
                {String(filtered.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => scrollRail('prev')}
                aria-label="Scroll previous projects"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#111318]/18 text-[#111318] transition-colors hover:border-[#111318] hover:bg-[#111318] hover:text-[#F3F0E8]"
              >
                {isRtl ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => scrollRail('next')}
                aria-label="Scroll next projects"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#111318]/18 text-[#111318] transition-colors hover:border-[#111318] hover:bg-[#111318] hover:text-[#F3F0E8]"
              >
                {isRtl ? (
                  <ChevronLeft className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            </div>
          )}
        </div>

        {/* Empty filter state */}
        {filtered.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#111318]/60">
            {UI_COPY.work.empty[locale]}
          </div>
        ) : viewMode === 'showcase' ? (
          /* Cinematic Horizontal Showcase Rail */
          <div
            ref={railRef}
            className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-8 overflow-x-auto pb-6"
          >
            {filtered.map((project) => (
              <article
                key={project.id}
                onClick={() => setSelectedId(project.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(project.id);
                  }
                }}
                className="group w-[86vw] shrink-0 cursor-pointer snap-start sm:w-[70vw] md:w-[540px] lg:w-[600px]"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-[#111318]/12 bg-[#181B22]">
                  <ProjectVisual project={project} />
                </div>

                <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-[#111318]/12 pb-5">
                  <div className="min-w-0">
                    <p className="text-xs text-[#111318]/55">
                      <span className="font-mono tabular-nums text-[#0F766E]">
                        {project.index}
                      </span>
                      <span aria-hidden="true" className="mx-2">
                        ·
                      </span>
                      <span>{isRtl ? project.categoryFa : project.category}</span>
                    </p>
                    <h3 className="font-display mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-[#111318] transition-colors group-hover:text-[#0F766E] md:text-[26px]">
                      {isRtl ? project.titleFa : project.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 max-w-lg text-sm leading-relaxed text-[#111318]/72">
                      {isRtl ? project.summaryFa : project.summary}
                    </p>
                    <p className="mt-3 text-xs text-[#111318]/55">
                      {(isRtl ? project.technologiesFa : project.technologies).join(' · ')}
                    </p>
                  </div>

                  <span
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#111318]/15 text-[#111318] transition-colors group-hover:border-[#0F766E] group-hover:bg-[#0F766E] group-hover:text-[#F3F0E8]"
                    aria-hidden="true"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Editorial Grid Mode */
          <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => (
              <Reveal key={project.id} delayMs={idx * 45}>
                <article
                  onClick={() => setSelectedId(project.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(project.id);
                    }
                  }}
                  className="group flex h-full cursor-pointer flex-col"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-[#111318]/12 bg-[#181B22]">
                    <ProjectVisual project={project} />
                  </div>

                  <div className="mt-4 flex flex-1 flex-col border-b border-[#111318]/12 pb-5">
                    <p className="text-xs text-[#111318]/55">
                      <span className="font-mono tabular-nums text-[#0F766E]">
                        {project.index}
                      </span>
                      <span aria-hidden="true" className="mx-2">
                        ·
                      </span>
                      <span>{isRtl ? project.categoryFa : project.category}</span>
                    </p>
                    <h3 className="font-display mt-1.5 text-xl font-semibold tracking-[-0.015em] text-[#111318] transition-colors group-hover:text-[#0F766E]">
                      {isRtl ? project.titleFa : project.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#111318]/72">
                      {isRtl ? project.summaryFa : project.summary}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#111318]/60">
                      <span className="truncate">
                        {(isRtl ? project.technologiesFa : project.technologies).join(' · ')}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#0F766E]">
                        <span>{UI_COPY.work.openCaseStudy[locale]}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* Detailed Case Study Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/80 p-4 backdrop-blur-sm md:p-8"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="relative max-h-[92svh] w-full max-w-4xl overflow-y-auto rounded-sm border border-[#111318]/15 bg-[#F3F0E8] text-[#111318]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal top bar */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#111318]/12 bg-[#F3F0E8]/95 px-6 py-4 backdrop-blur-sm md:px-8">
              <div className="text-xs text-[#111318]/60">
                <span className="font-mono tabular-nums text-[#0F766E]">
                  {selectedProject.index}
                </span>
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
                <span>
                  {isRtl ? selectedProject.categoryFa : selectedProject.category}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {filtered.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedId(
                          filtered[(selectedIndex - 1 + filtered.length) % filtered.length]
                            .id
                        )
                      }
                      aria-label="Previous project"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-[#111318]/15 text-[#111318] transition-colors hover:bg-[#111318] hover:text-[#F3F0E8]"
                    >
                      {isRtl ? (
                        <ArrowRight className="h-4 w-4" />
                      ) : (
                        <ArrowLeft className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedId(
                          filtered[(selectedIndex + 1) % filtered.length].id
                        )
                      }
                      aria-label="Next project"
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-[#111318]/15 text-[#111318] transition-colors hover:bg-[#111318] hover:text-[#F3F0E8]"
                    >
                      {isRtl ? (
                        <ArrowLeft className="h-4 w-4" />
                      ) : (
                        <ArrowRight className="h-4 w-4" />
                      )}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label={UI_COPY.work.modal.close[locale]}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm bg-[#111318] text-[#F3F0E8] transition-colors hover:bg-[#0F766E]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Hero image */}
            <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#111318]/10 bg-[#181B22]">
              <ProjectVisual project={selectedProject} />
            </div>

            {/* Body */}
            <div className="p-6 md:p-10">
              <h3
                id="case-study-title"
                className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#111318] md:text-4xl"
              >
                {isRtl ? selectedProject.titleFa : selectedProject.title}
              </h3>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#111318]/78">
                {isRtl ? selectedProject.summaryFa : selectedProject.summary}
              </p>

              {/* Problem & Methodology split */}
              <div className="mt-9 grid grid-cols-1 gap-8 border-y border-[#111318]/12 py-8 md:grid-cols-2">
                <div>
                  <h4 className="text-xs font-semibold text-[#0F766E]">
                    {UI_COPY.work.modal.problem[locale]}
                  </h4>
                  <p className="mt-2.5 text-sm leading-[1.75] text-[#111318]/80">
                    {isRtl ? selectedProject.problemFa : selectedProject.problem}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-[#0F766E]">
                    {UI_COPY.work.modal.methodology[locale]}
                  </h4>
                  <p className="mt-2.5 text-sm leading-[1.75] text-[#111318]/80">
                    {isRtl
                      ? selectedProject.methodologyFa
                      : selectedProject.methodology}
                  </p>
                </div>
              </div>

              {/* Extended notes */}
              <div className="mt-8">
                <h4 className="text-xs font-semibold text-[#111318]/55">
                  {UI_COPY.work.modal.notes[locale]}
                </h4>
                <div className="mt-3 space-y-3 text-[15px] leading-[1.75] text-[#111318]/80">
                  {(isRtl
                    ? selectedProject.caseStudyFa
                    : selectedProject.caseStudy
                  ).map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              </div>

              {/* Technologies & real links */}
              <div className="mt-10 flex flex-col justify-between gap-6 border-t border-[#111318]/12 pt-6 sm:flex-row sm:items-end">
                <div>
                  <h4 className="text-xs font-medium text-[#111318]/50">
                    {UI_COPY.work.modal.stack[locale]}
                  </h4>
                  <p className="mt-2 text-sm text-[#111318]/85">
                    {(isRtl
                      ? selectedProject.technologiesFa
                      : selectedProject.technologies
                    ).join(' · ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {selectedProject.githubUrl ? (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-sm bg-[#111318] px-5 py-2.5 text-xs font-medium text-[#F3F0E8] transition-colors hover:bg-[#0F766E]"
                    >
                      <Github className="h-4 w-4" />
                      <span>{UI_COPY.work.modal.github[locale]}</span>
                    </a>
                  ) : null}

                  {selectedProject.liveUrl ? (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-sm border border-[#111318]/25 px-5 py-2.5 text-xs font-medium text-[#111318] transition-colors hover:border-[#111318]"
                    >
                      <span>{UI_COPY.work.modal.live[locale]}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  ) : null}

                  {!selectedProject.githubUrl && !selectedProject.liveUrl && (
                    <p className="max-w-xs text-xs leading-relaxed text-[#111318]/55">
                      {UI_COPY.work.modal.noLinks[locale]}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
