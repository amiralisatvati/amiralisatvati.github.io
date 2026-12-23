import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { osAudio } from './audioEngine';

export interface CertEntry {
  id: string;
  title: string;
  titleFa?: string;
  issuer: string;
  issuerFa?: string;
  date: string;
  duration?: string;
  category: string;
  verified?: boolean;
  fileUrl?: string;
  fileType?: 'image' | 'pdf';
  isLocal?: boolean;
}

const CATEGORIES: Array<{ key: string; fa: string; accent: string }> = [
  { key: 'All', fa: 'همه', accent: '#141122' },
  { key: 'Statistics', fa: 'آمار', accent: '#0F766E' },
  { key: 'Data Analysis', fa: 'تحلیل داده', accent: '#E8795A' },
  { key: 'BI', fa: 'هوش تجاری', accent: '#D97706' },
  { key: 'AI', fa: 'هوش مصنوعی', accent: '#4F46E5' },
  { key: 'Machine Learning', fa: 'یادگیری ماشین', accent: '#7C3AED' },
  { key: 'Design', fa: 'طراحی', accent: '#E11D48' },
  { key: 'Soft Skills', fa: 'مهارت نرم', accent: '#2563EB' },
  { key: 'Activities', fa: 'فعالیت‌ها', accent: '#059669' },
];

const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

interface CredentialsWindowProps {
  locale: 'en' | 'fa';
}

export function CredentialsWindow({ locale }: CredentialsWindowProps) {
  const isRtl = locale === 'fa';
  const [certs, setCerts] = useState<CertEntry[]>([]);
  const [filter, setFilter] = useState('All');
  const [uploadCat, setUploadCat] = useState('Statistics');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const urlsRef = useRef<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/data/certificates.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.certificates)) {
          setCerts(data.certificates as CertEntry[]);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const filtered = filter === 'All' ? certs : certs.filter((c) => c.category === filter);
  const activeIdx = filtered.findIndex((c) => c.id === activeId && c.fileUrl);
  const activeCert = activeIdx >= 0 ? filtered[activeIdx] : null;

  useEffect(() => {
    if (!activeCert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
        setZoomed(false);
      }
      if (e.key === 'ArrowRight' && filtered.length > 1) {
        setZoomed(false);
        setActiveId(filtered[(activeIdx + 1) % filtered.length].id);
      }
      if (e.key === 'ArrowLeft' && filtered.length > 1) {
        setZoomed(false);
        setActiveId(filtered[(activeIdx - 1 + filtered.length) % filtered.length].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCert, activeIdx, filtered]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const added: CertEntry[] = [];
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      urlsRef.current.push(url);
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      added.push({
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: file.name.replace(/\.[^/.]+$/, ''),
        issuer: isRtl ? 'پیش‌نمایش محلی مرورگر' : 'Local browser preview',
        date: new Date().toISOString().slice(0, 10),
        duration: isPdf ? 'PDF' : 'Image',
        category: uploadCat,
        fileUrl: url,
        fileType: isPdf ? 'pdf' : 'image',
        isLocal: true,
      });
    });
    osAudio.playWin();
    setCerts((prev) => [...added, ...prev]);
    if (added[0]) setActiveId(added[0].id);
    e.target.value = '';
  };

  const removeCert = (id: string) => {
    setCerts((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
    osAudio.blip(400);
  };

  const labelForCat = (key: string) => (isRtl ? CATEGORY_MAP[key]?.fa ?? key : key);

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="bg-[#F4EFE4] p-4 text-[#111318]">
      {/* Header + local preview uploader */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#0D0B18] pb-3">
        <div>
          <p className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#0F766E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>
              {isRtl
                ? `${certs.length} مدرک و فعالیت تأییدشده · بدون اطلاعات حساس`
                : `${certs.length} VERIFIED ENTRIES · PRIVACY REDACTED`}
            </span>
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-bold tracking-[-0.02em]">
            {isRtl ? 'مدارک و گواهینامه‌ها' : 'Credentials Vault'}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value)}
            aria-label={isRtl ? 'دسته‌بندی فایل محلی' : 'Category for uploaded certificate'}
            className="h-8 rounded-[3px] border-2 border-[#0D0B18] bg-[#FAF8F3] px-2 font-mono text-[10px] font-semibold"
          >
            {CATEGORIES.slice(1).map((c) => (
              <option key={c.key} value={c.key}>
                {isRtl ? c.fa : c.key}
              </option>
            ))}
          </select>

          <input
            ref={fileRef}
            type="file"
            accept="image/*,.pdf"
            multiple
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="pixel-btn inline-flex h-8 cursor-pointer items-center gap-1.5 border-[#0D0B18] bg-[#F59E0B] px-3 font-pixel text-[9px] font-bold"
          >
            <Upload className="h-3 w-3" />
            <span>{isRtl ? 'پیش‌نمایش محلی' : 'PREVIEW FILE'}</span>
          </button>
        </div>
      </div>

      {/* Privacy assurance strip */}
      <div className="mt-3 rounded-[4px] border border-[#0F766E]/35 bg-[#0F766E]/8 px-3 py-2 text-[11px] leading-relaxed text-[#0F766E]">
        {isRtl
          ? 'برای حفظ حریم خصوصی، کد ملی، شماره تماس، ایمیل، کدهای رهگیری/سریال و تصاویر اسکن مدارک نمایش داده نمی‌شوند.'
          : 'For privacy, national ID, phone, email, serial/tracking codes, QR codes, signatures, and raw certificate scans are excluded.'}
      </div>

      {/* Category tabs */}
      <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => {
              osAudio.blip(590);
              setFilter(cat.key);
            }}
            className={`pixel-btn shrink-0 cursor-pointer border-[#0D0B18] px-2.5 py-1 font-pixel text-[9px] font-semibold whitespace-nowrap ${
              filter === cat.key
                ? 'bg-[#141122] text-[#FDE68A]'
                : 'bg-[#FAF8F3] text-[#141122] hover:bg-[#E8795A]'
            }`}
          >
            {isRtl ? cat.fa : cat.key}
          </button>
        ))}
      </div>

      {/* Verified Credential Cards Grid */}
      {filtered.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {filtered.map((c) => {
            const catMeta = CATEGORY_MAP[c.category];
            const accent = catMeta?.accent ?? '#0F766E';
            const displayTitle = isRtl ? c.titleFa || c.title : c.title;
            const displayIssuer = isRtl ? c.issuerFa || c.issuer : c.issuer;

            return (
              <article
                key={c.id}
                className="pixel-frame flex flex-col justify-between border-[#0D0B18] bg-[#FAF8F3] p-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1 border border-[#0D0B18] px-1.5 py-0.5 font-pixel text-[8px] font-bold text-white"
                      style={{ backgroundColor: accent }}
                    >
                      <Award className="h-2.5 w-2.5" />
                      <span>{labelForCat(c.category)}</span>
                    </span>

                    {c.isLocal ? (
                      <button
                        type="button"
                        onClick={() => removeCert(c.id)}
                        aria-label={isRtl ? 'حذف پیش‌نمایش محلی' : 'Remove local preview'}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-sm text-[#111318]/55 hover:bg-[#E8795A] hover:text-[#111318]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : c.verified ? (
                      <span
                        title={isRtl ? 'تأییدشده (حریم خصوصی رعایت شده)' : 'Verified (redacted)'}
                        className="inline-flex items-center gap-0.5 font-mono text-[9.5px] font-bold text-[#0F766E]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-2 font-display text-[13px] font-bold leading-snug text-[#111318]">
                    {displayTitle}
                  </h3>
                  <p className="mt-1 text-[11px] text-[#111318]/70">{displayIssuer}</p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#111318]/12 pt-2 font-mono text-[10px] text-[#111318]/60">
                  <span>{c.date}</span>
                  <div className="flex items-center gap-2">
                    {c.duration && (
                      <span className="rounded bg-[#EFECE2] px-1.5 py-0.5 font-semibold text-[#111318]/80">
                        {c.duration}
                      </span>
                    )}
                    {c.fileUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          osAudio.blip(680);
                          setZoomed(false);
                          setActiveId(c.id);
                        }}
                        className="inline-flex cursor-pointer items-center gap-0.5 font-bold text-[#0F766E] hover:underline"
                      >
                        <FileText className="h-3 w-3" />
                        <span>{isRtl ? 'مشاهده' : 'VIEW'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-sm border-2 border-dashed border-[#111318]/30 bg-[#FAF8F3] p-6 text-center text-xs text-[#111318]/60">
          {isRtl ? 'مدرکی در این دسته ثبت نشده است.' : 'No entries in this category yet.'}
        </div>
      )}

      {/* Lightbox strictly for user's own local file previews */}
      {activeCert && activeCert.fileUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] flex flex-col bg-[#111318]/94 p-4 text-[#F3F0E8]"
          onClick={() => setActiveId(null)}
        >
          <div
            className="flex items-center justify-between gap-4 border-b border-[#F3F0E8]/15 pb-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="font-display text-lg font-bold">
                {isRtl ? activeCert.titleFa || activeCert.title : activeCert.title}
              </p>
              <p className="font-mono text-[11px] text-[#F3F0E8]/60">
                {labelForCat(activeCert.category)} · {isRtl ? activeCert.issuerFa || activeCert.issuer : activeCert.issuer} · {activeCert.date}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {activeCert.fileType === 'image' && (
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-[#F3F0E8]/25 hover:bg-[#F59E0B] hover:text-[#111318]"
                  aria-label={isRtl ? 'بزرگ‌نمایی' : 'Toggle zoom'}
                >
                  {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                </button>
              )}
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setZoomed(false);
                      setActiveId(filtered[(activeIdx - 1 + filtered.length) % filtered.length].id);
                    }}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-[#F3F0E8]/25"
                    aria-label={isRtl ? 'قبلی' : 'Previous'}
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoomed(false);
                      setActiveId(filtered[(activeIdx + 1) % filtered.length].id);
                    }}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm border border-[#F3F0E8]/25"
                    aria-label={isRtl ? 'بعدی' : 'Next'}
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setActiveId(null)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm bg-[#F3F0E8] text-[#111318]"
                aria-label={isRtl ? 'بستن' : 'Close viewer'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            className="flex flex-1 items-center justify-center overflow-auto pt-4"
            onClick={(e) => e.stopPropagation()}
          >
            {activeCert.fileType === 'image' ? (
              <img
                src={activeCert.fileUrl}
                alt={activeCert.title}
                onClick={() => setZoomed((z) => !z)}
                className={`max-h-[78svh] rounded-sm bg-white object-contain transition-transform duration-300 ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              />
            ) : (
              <iframe
                src={activeCert.fileUrl}
                title={activeCert.title}
                className="h-[80svh] w-full max-w-4xl rounded-sm bg-white"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
