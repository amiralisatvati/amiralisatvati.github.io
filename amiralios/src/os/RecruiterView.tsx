import { ArrowUpRight, Award, FolderKanban, Github, Globe, Linkedin, Printer } from 'lucide-react';
import React from 'react';
import { MINI_PROJECTS, RESUME_SUMMARY, SKILL_EVIDENCE } from '../concepts/data';

interface RecruiterViewProps {
  locale: 'en' | 'fa';
  onOpenProject: (id: string) => void;
  onOpenCredentials: () => void;
}

const FEATURED_IDS = ['data-analysis', 'rview', 'ml', 'hr', 'simulation', 'shiny', 'noqte'];

export function RecruiterView({
  locale,
  onOpenProject,
  onOpenCredentials,
}: RecruiterViewProps) {
  const isRtl = locale === 'fa';
  const cv = RESUME_SUMMARY[locale];
  const featured = MINI_PROJECTS.filter((p) => FEATURED_IDS.includes(p.id));

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="bg-[#FAF8F3] p-5 text-[#111318]">
      {/* Executive Header */}
      <div className="border-b-2 border-[#0D0B18] pb-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-pixel text-[9px] font-bold text-[#0F766E]">
              {isRtl ? 'خلاصه رزومه · ویژه مدیران و استخدام' : 'EXECUTIVE CV SNAPSHOT'}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">{cv.name}</h2>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="pixel-btn inline-flex cursor-pointer items-center gap-1.5 border-[#0D0B18] bg-[#FAF8F3] px-2.5 py-1.5 font-pixel text-[9px] font-bold text-[#111318] hover:bg-[#FDE68A]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{isRtl ? 'چاپ / PDF' : 'PRINT / PDF'}</span>
          </button>
        </div>
        <p className="mt-1 text-xs font-semibold text-[#111318]/85">{cv.degree}</p>
        <p className="mt-0.5 font-mono text-[11px] font-bold text-[#0F766E]">{cv.metrics}</p>
        <p className="mt-2 rounded-[3px] border border-[#0F766E]/35 bg-[#0F766E]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F766E]">
          {cv.cta}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[#111318]/72">{cv.bio}</p>
      </div>

      {/* Top University Courses */}
      <div className="mt-4">
        <h3 className="font-pixel text-[9px] font-bold text-[#111318]/65">
          {isRtl ? 'برترین دروس تخصصی' : 'TOP COURSES'}
        </h3>
        <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {cv.topCourses.map((c) => (
            <div
              key={c.label}
              className="flex items-center justify-between border border-[#0D0B18]/20 bg-[#EFECE2] px-2.5 py-1.5 text-[11px]"
            >
              <span className="truncate font-medium">{c.label}</span>
              <span className="ms-1.5 shrink-0 font-mono font-bold text-[#0F766E]">{c.grade}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Evidence-Backed Toolkit (zero arbitrary percentages) */}
      <div className="mt-4">
        <h3 className="font-pixel text-[9px] font-bold text-[#111318]/65">
          {isRtl ? 'مهارت‌ها با پشتوانه پروژه و مدرک' : 'EVIDENCE-BACKED TOOLKIT'}
        </h3>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SKILL_EVIDENCE.map((sk) => (
            <div
              key={sk.tool}
              className="rounded-[3px] border-2 border-[#0D0B18] bg-white p-2.5 shadow-[2px_2px_0_#0D0B18]"
            >
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 border border-[#0D0B18]" style={{ backgroundColor: sk.accent }} />
                <span className="font-pixel text-[10px] font-bold">{sk.tool}</span>
              </div>
              <p className="mt-1 text-[10.5px] leading-snug text-[#111318]/80">
                {isRtl ? sk.evidenceFa : sk.evidenceEn}
              </p>
              <p className="mt-1 font-mono text-[9.5px] font-semibold text-[#0F766E]">
                {isRtl ? sk.courseNoteFa : sk.courseNoteEn}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Activities */}
      <div className="mt-4">
        <h3 className="font-pixel text-[9px] font-bold text-[#111318]/65">
          {isRtl ? 'فعالیت‌های اجرایی و آموزشی' : 'ACTIVITIES & TEACHING'}
        </h3>
        <ul className="mt-1.5 space-y-1 text-xs text-[#111318]/80">
          {cv.activities.map((a) => (
            <li key={a} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#E8795A]" />
              <span>{a}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Featured Real GitHub & Live Projects */}
      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-pixel text-[9px] font-bold text-[#111318]/65">
            {isRtl ? 'پروژه‌های مهم گیت‌هاب و دموهای زنده' : 'FEATURED GITHUB & LIVE WORK'}
          </h3>
          <button
            type="button"
            onClick={() => onOpenProject(featured[0]?.id ?? 'data-analysis')}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#0F766E] hover:underline"
          >
            <FolderKanban className="h-3.5 w-3.5" />
            <span>{isRtl ? 'مشاهده همه در پوشه' : 'Browse folder'}</span>
          </button>
        </div>

        <div className="divide-y divide-[#111318]/10 border-y border-[#111318]/15">
          {featured.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onOpenProject(p.id)}
                  className="cursor-pointer text-start font-display text-xs font-bold text-[#111318] hover:text-[#0F766E]"
                >
                  {isRtl ? p.titleFa : p.title}
                </button>
                <p className="mt-0.5 truncate text-[10.5px] text-[#111318]/60">{p.stack}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2 text-[11px] font-semibold">
                {p.github && (
                  <a
                    href={p.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-[#111318]/80 hover:text-[#0F766E]"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
                {p.liveUrl && (
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-[#E8795A] hover:underline"
                  >
                    <span>{isRtl ? 'زنده' : 'Live'}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Credentials Vault CTA */}
      <div className="pixel-frame mt-4 flex items-center justify-between gap-3 border-[#0D0B18] bg-[#EFECE2] px-3.5 py-2.5">
        <div className="text-xs text-[#111318]/85">
          {isRtl
            ? '۱۹ گواهینامه و فعالیت تأییدشده (بدون اطلاعات حساس).'
            : '19 verified certificates & activities (privacy redacted).'}
        </div>
        <button
          type="button"
          onClick={onOpenCredentials}
          className="pixel-btn inline-flex shrink-0 cursor-pointer items-center gap-1 border-[#0D0B18] bg-[#141122] px-3 py-1.5 font-pixel text-[9px] font-medium text-[#FDE68A] hover:bg-[#0F766E]"
        >
          <Award className="h-3.5 w-3.5" />
          <span>{isRtl ? 'مدارک' : 'VAULT'}</span>
        </button>
      </div>

      {/* Real Public Links ONLY (no phone / email) */}
      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#111318]/12 pt-3.5 text-xs font-semibold">
        <a
          href="https://github.com/amiralisatvati"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[#111318] hover:text-[#0F766E]"
        >
          <Github className="h-4 w-4" />
          <span>GitHub</span>
        </a>
        <a
          href="https://linkedin.com/in/amirali-satvati/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[#111318] hover:text-[#0F766E]"
        >
          <Linkedin className="h-4 w-4" />
          <span>LinkedIn</span>
        </a>
        <a
          href="https://amiralisatvati.github.io/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-[#111318] hover:text-[#0F766E]"
        >
          <Globe className="h-4 w-4" />
          <span>{isRtl ? 'پورتفولیو' : 'Portfolio'}</span>
        </a>
      </div>
    </div>
  );
}
