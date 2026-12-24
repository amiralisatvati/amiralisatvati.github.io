import {
  ArrowLeft,
  ArrowUpRight,
  Disc3,
  ExternalLink,
  FileCode2,
  Folder,
  FolderOpen,
  GitFork,
  Github,
  LayoutGrid,
  List,
  Star,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { MINI_PROJECTS } from '../concepts/data';
import { osAudio } from './audioEngine';
import {
  extractGitHubRepoName,
  fetchGitHubData,
  GitHubRepoStats,
  GitHubSummary,
} from './liveApis';

interface FolderDef {
  id: string;
  slug: string;
  name: string;
  fa: string;
  color: string;
  projectIds: string[];
}

export const PROJECT_FOLDERS: FolderDef[] = [
  {
    id: 'r-stats',
    slug: 'r-and-statistics',
    name: 'r-and-statistics',
    fa: 'آمار-و-R',
    color: '#0F766E',
    projectIds: ['data-analysis', 'rview', 'simulation', 'shiny', 'uni-codes'],
  },
  {
    id: 'ml',
    slug: 'python-and-ml',
    name: 'python-and-ml',
    fa: 'پایتون-و-ML',
    color: '#F59E0B',
    projectIds: ['ml', 'python-r'],
  },
  {
    id: 'bi',
    slug: 'power-bi-analytics',
    name: 'power-bi-analytics',
    fa: 'هوش-تجاری-BI',
    color: '#E8795A',
    projectIds: ['hr', 'filimo', 'forage-cba'],
  },
  {
    id: 'creative',
    slug: 'creative-web',
    name: 'creative-web',
    fa: 'وب-خلاقانه',
    color: '#7C3AED',
    projectIds: ['noqte'],
  },
];

interface ProjectsExplorerWindowProps {
  locale: 'en' | 'fa';
  initialProjectId?: string | null;
  onPlayOnDeck: (index: number) => void;
}

export function ProjectsExplorerWindow({
  locale,
  initialProjectId = null,
  onPlayOnDeck,
}: ProjectsExplorerWindowProps) {
  const isRtl = locale === 'fa';
  const [folderId, setFolderId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [gh, setGh] = useState<GitHubSummary | null>(null);

  useEffect(() => {
    let active = true;
    fetchGitHubData(false)
      .then((res) => {
        if (active) setGh(res);
      })
      .catch(() => {
        // Stay gracefully silent when offline or rate-limited
      });
    return () => {
      active = false;
    };
  }, []);

  const getRepoStats = (url?: string): GitHubRepoStats | null => {
    if (!gh) return null;
    const slug = extractGitHubRepoName(url);
    return slug ? gh.repoMap[slug] ?? null : null;
  };

  useEffect(() => {
    if (!initialProjectId) return;
    const owner = PROJECT_FOLDERS.find((f) => f.projectIds.includes(initialProjectId));
    if (owner) {
      setFolderId(owner.id);
      setSelectedProjectId(initialProjectId);
    }
  }, [initialProjectId]);

  const activeFolder = PROJECT_FOLDERS.find((f) => f.id === folderId) ?? null;
  const folderProjects = activeFolder
    ? MINI_PROJECTS.filter((p) => activeFolder.projectIds.includes(p.id))
    : [];
  const activeProject = MINI_PROJECTS.find((p) => p.id === selectedProjectId) ?? null;
  const activeRepo = activeProject ? getRepoStats(activeProject.github) : null;

  const goUp = () => {
    osAudio.blip(490);
    if (activeProject) {
      setSelectedProjectId(null);
    } else if (activeFolder) {
      setFolderId(null);
    }
  };

  const countLabel = (n: number) => (isRtl ? `${n} مورد` : `${n} ${n === 1 ? 'item' : 'items'}`);

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="flex h-full flex-col bg-[#FAF8F3] text-[#111318]">
      {/* Explorer Breadcrumb & View Toolbar */}
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b-2 border-[#0D0B18] bg-[#E8E2D4] px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={goUp}
            disabled={!activeFolder && !activeProject}
            aria-label={isRtl ? 'بازگشت به پوشه قبل' : 'Go up directory'}
            className="pixel-btn inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border-[#0D0B18] bg-[#FAF8F3] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowLeft className={`h-3.5 w-3.5 ${isRtl ? 'rotate-180' : ''}`} />
          </button>

          <div
            dir="ltr"
            className="flex min-w-0 items-center gap-1 truncate font-mono text-[11px] font-semibold"
          >
            <button
              type="button"
              onClick={() => {
                osAudio.blip(520);
                setFolderId(null);
                setSelectedProjectId(null);
              }}
              className="cursor-pointer hover:text-[#0F766E]"
            >
              ~/projects
            </button>
            {activeFolder && (
              <>
                <span className="opacity-45">/</span>
                <button
                  type="button"
                  onClick={() => setSelectedProjectId(null)}
                  className="cursor-pointer truncate hover:text-[#0F766E]"
                >
                  {activeFolder.slug}
                </button>
              </>
            )}
            {activeProject && (
              <>
                <span className="opacity-45">/</span>
                <span className="truncate text-[#0F766E]">{activeProject.id}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setView('grid')}
            aria-label={isRtl ? 'نمای شبکه‌ای' : 'Grid view'}
            className={`pixel-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center border-[#0D0B18] ${
              view === 'grid' ? 'bg-[#141122] text-[#FDE68A]' : 'bg-[#FAF8F3]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setView('list')}
            aria-label={isRtl ? 'نمای لیستی' : 'List view'}
            className={`pixel-btn inline-flex h-7 w-7 cursor-pointer items-center justify-center border-[#0D0B18] ${
              view === 'list' ? 'bg-[#141122] text-[#FDE68A]' : 'bg-[#FAF8F3]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-4">
        {activeProject ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <div className="pixel-frame relative aspect-[4/3] overflow-hidden border-[#0D0B18] bg-[#141122]">
                <img
                  src={activeProject.image}
                  alt={isRtl ? activeProject.titleFa : activeProject.title}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col justify-between sm:col-span-7">
              <div>
                <p
                  className="font-pixel text-[10px] font-bold"
                  style={{ color: activeProject.accent }}
                >
                  {activeProject.index} · {isRtl ? activeProject.tagFa : activeProject.tag}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em]">
                  {isRtl ? activeProject.titleFa : activeProject.title}
                </h3>
                <p className="mt-1.5 font-mono text-[11px] font-semibold text-[#111318]/65">
                  {activeProject.stack}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#111318]/80">
                  {isRtl ? activeProject.summaryFa : activeProject.summary}
                </p>
                {activeRepo && (
                  <div dir="ltr" className="mt-2.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px] font-bold">
                    {activeRepo.language && (
                      <span className="rounded-[2px] border border-[#0D0B18]/40 bg-[#EFECE2] px-1.5 py-0.5 text-[#111318]">
                        {activeRepo.language}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#D97706]/50 bg-[#FEF3C7] px-1.5 py-0.5 text-[#92400E]">
                      <Star className="h-3 w-3" />
                      {activeRepo.stargazers_count}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#2563EB]/40 bg-[#DBEAFE] px-1.5 py-0.5 text-[#1E40AF]">
                      <GitFork className="h-3 w-3" />
                      {activeRepo.forks_count}
                    </span>
                    <span className="text-[9.5px] font-normal text-[#111318]/50">
                      live GitHub API
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const idx = MINI_PROJECTS.findIndex((m) => m.id === activeProject.id);
                    if (idx >= 0) onPlayOnDeck(idx);
                  }}
                  title={isRtl ? 'معرفی صوتی این پروژه را پخش کن' : 'Play this project introduction'}
                  aria-label={isRtl ? 'پخش معرفی صوتی پروژه' : 'Play project audio introduction'}
                  className="pixel-btn inline-flex cursor-pointer items-center gap-1.5 border-[#0D0B18] px-3 py-1.5 font-pixel text-[9.5px] font-bold text-[#141122]"
                  style={{ backgroundColor: activeProject.accent }}
                >
                  <Disc3 className="h-3.5 w-3.5" />
                  <span>{isRtl ? 'شنیدن معرفی صوتی' : 'LISTEN TO INTRO'}</span>
                </button>
                {activeProject.github && (
                  <a
                    href={activeProject.github}
                    target="_blank"
                    rel="noreferrer"
                    className="pixel-btn inline-flex items-center gap-1.5 border-[#0D0B18] bg-[#141122] px-3 py-1.5 font-pixel text-[9.5px] font-semibold text-[#FDE68A] hover:bg-[#0F766E]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>{isRtl ? 'مخزن گیت‌هاب' : 'GITHUB'}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pixel-btn inline-flex items-center gap-1.5 border-[#0D0B18] bg-[#E8795A] px-3 py-1.5 font-pixel text-[9.5px] font-semibold text-[#141122] hover:bg-[#F59E0B]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{isRtl ? 'دمو زنده' : 'OPEN LIVE'}</span>
                  </a>
                )}
            </div>
            </div>

            <div className="grid grid-cols-1 gap-2 border-t-2 border-[#0D0B18] pt-3 sm:col-span-12 sm:grid-cols-2">
              {[
                { label: isRtl ? 'مسئله' : 'PROBLEM', val: activeProject.problem[locale], color: '#E8795A' },
                { label: isRtl ? 'داده' : 'DATA', val: activeProject.data[locale], color: '#2563EB' },
                { label: isRtl ? 'روش تحلیل' : 'METHOD', val: activeProject.method[locale], color: '#0F766E' },
                { label: isRtl ? 'نتیجه' : 'RESULT', val: activeProject.result[locale], color: '#D97706' },
              ].map((block) => (
                <div
                  key={block.label}
                  className="rounded-[3px] border-2 border-[#0D0B18] bg-white p-2.5 shadow-[2px_2px_0_#0D0B18]"
                >
                  <p className="font-pixel text-[8.5px] font-bold" style={{ color: block.color }}>
                    {block.label}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#111318]/85">{block.val}</p>
                </div>
              ))}
            </div>
          </div>
        ) : !activeFolder ? (
          view === 'grid' ? (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#111318]/65">
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    {isRtl
                      ? 'پروژه‌های واقعی گیت‌هاب و دموهای زنده امیرعلی'
                      : 'Real public GitHub repos & live portfolio apps'}
                  </span>
                  {gh && (
                    <span
                      dir="ltr"
                      className="inline-flex items-center gap-2 rounded-[3px] border border-[#0D0B18]/25 bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-[#111318]"
                    >
                      <span>{gh.publicRepos} repos</span>
                      <span className="inline-flex items-center gap-0.5 text-[#D97706]">
                        <Star className="h-2.5 w-2.5" />
                        {gh.totalStars}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#2563EB]">
                        <GitFork className="h-2.5 w-2.5" />
                        {gh.totalForks}
                      </span>
                    </span>
                  )}
                </div>
                <a
                  href="https://github.com/amiralisatvati"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-bold text-[#0F766E] hover:underline"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>amiralisatvati</span>
                </a>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {PROJECT_FOLDERS.map((folder) => (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => {
                      osAudio.blip(620);
                      setFolderId(folder.id);
                    }}
                    className="group flex cursor-pointer flex-col items-center gap-2 rounded-[4px] border-2 border-transparent p-3 text-center transition-all hover:border-[#0D0B18] hover:bg-[#E8E2D4]"
                  >
                    <span
                      className="pixel-frame flex h-14 w-16 items-center justify-center border-[#0D0B18] transition-transform group-hover:-translate-y-0.5"
                      style={{ backgroundColor: folder.color }}
                    >
                      <Folder className="h-7 w-7 text-[#141122]" />
                    </span>
                    <span className="font-mono text-[11px] font-semibold leading-tight">
                      {isRtl ? folder.fa : folder.name}
                    </span>
                    <span className="font-mono text-[10px] text-[#111318]/50">
                      {countLabel(folder.projectIds.length)}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="divide-y divide-[#111318]/12">
              {PROJECT_FOLDERS.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => {
                    osAudio.blip(620);
                    setFolderId(folder.id);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between px-2 py-2.5 text-start font-mono text-xs transition-colors hover:bg-[#EFECE2]"
                >
                  <span className="flex items-center gap-2.5 font-semibold">
                    <FolderOpen className="h-4 w-4" style={{ color: folder.color }} />
                    <span>{isRtl ? folder.fa : folder.name}/</span>
                  </span>
                  <span className="text-[10px] text-[#111318]/50">
                    {countLabel(folder.projectIds.length)}
                  </span>
                </button>
              ))}
            </div>
          )
        ) : view === 'grid' ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {folderProjects.map((p) => {
              const repo = getRepoStats(p.github);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    osAudio.blip(680);
                    setSelectedProjectId(p.id);
                  }}
                  className="group cursor-pointer overflow-hidden rounded-[4px] border-2 border-[#0D0B18] bg-white text-start shadow-[3px_3px_0_#0D0B18] transition-transform hover:-translate-y-0.5"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#111318]">
                    <img
                      src={p.image}
                      alt={isRtl ? p.titleFa : p.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {repo && (
                      <div
                        dir="ltr"
                        className="absolute right-1.5 bottom-1.5 flex items-center gap-1.5 rounded-[2px] border border-[#0D0B18] bg-[#141122]/90 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-white"
                      >
                        <span className="inline-flex items-center gap-0.5 text-[#FDE68A]">
                          <Star className="h-2.5 w-2.5" />
                          {repo.stargazers_count}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-[#93C5FD]">
                          <GitFork className="h-2.5 w-2.5" />
                          {repo.forks_count}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-bold leading-tight">
                        {isRtl ? p.titleFa : p.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[10px] text-[#111318]/55">
                        {repo?.language ? `${repo.language} · ${p.stack}` : p.stack}
                      </p>
                    </div>
                    <FileCode2 className="h-4 w-4 shrink-0" style={{ color: p.accent }} />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-[#111318]/12">
            {folderProjects.map((p) => {
              const repo = getRepoStats(p.github);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    osAudio.blip(680);
                    setSelectedProjectId(p.id);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 px-2 py-3 text-start font-mono text-xs hover:bg-[#EFECE2]"
                >
                  <span className="flex min-w-0 items-center gap-2.5 font-semibold">
                    <FileCode2 className="h-4 w-4 shrink-0" style={{ color: p.accent }} />
                    <span className="truncate">{isRtl ? p.titleFa : p.title}</span>
                  </span>
                  <span dir="ltr" className="flex shrink-0 items-center gap-2 text-[10px] text-[#111318]/55">
                    {repo && (
                      <>
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#D97706]">
                          <Star className="h-2.5 w-2.5" />
                          {repo.stargazers_count}
                        </span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#2563EB]">
                          <GitFork className="h-2.5 w-2.5" />
                          {repo.forks_count}
                        </span>
                      </>
                    )}
                    <span className="hidden sm:inline">{p.stack}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
