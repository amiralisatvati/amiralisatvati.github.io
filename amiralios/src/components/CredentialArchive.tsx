import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  FileText,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { CERTIFICATE_CATEGORIES, UI_COPY } from '../data/content';
import { CertificateCategory, CertificateItem, Locale } from '../types';
import { Reveal } from './Reveal';

interface CredentialArchiveProps {
  locale: Locale;
  certificates: CertificateItem[];
}

export function CredentialArchive({
  locale,
  certificates: remoteCertificates,
}: CredentialArchiveProps) {
  const isRtl = locale === 'fa';
  const [category, setCategory] = useState<CertificateCategory>('All');
  const [localPreviews, setLocalPreviews] = useState<CertificateItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const allCertificates = [...remoteCertificates, ...localPreviews];
  const filtered =
    category === 'All'
      ? allCertificates
      : allCertificates.filter((c) => c.category === category);

  const activeIndex = filtered.findIndex((c) => c.id === activeId);
  const activeCert = activeIndex >= 0 ? filtered[activeIndex] : null;

  const localUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      localUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      localUrlsRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (!activeCert) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
        setZoomed(false);
      }
      if (e.key === 'ArrowRight' && filtered.length > 1) {
        setZoomed(false);
        setActiveId(filtered[(activeIndex + 1) % filtered.length].id);
      }
      if (e.key === 'ArrowLeft' && filtered.length > 1) {
        setZoomed(false);
        setActiveId(filtered[(activeIndex - 1 + filtered.length) % filtered.length].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeCert, activeIndex, filtered]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const url = URL.createObjectURL(file);
    localUrlsRef.current.push(url);
    const chosenCat: Exclude<CertificateCategory, 'All'> =
      category === 'All' ? 'Statistics' : category;

    const newEntry: CertificateItem = {
      id: `local-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      issuer: UI_COPY.credentials.localTag[locale],
      date: new Date().toISOString().slice(0, 10),
      category: chosenCat,
      fileUrl: url,
      fileType: isPdf ? 'pdf' : 'image',
      isLocalPreview: true,
    };

    setLocalPreviews((prev) => [newEntry, ...prev]);
    setActiveId(newEntry.id);
    e.target.value = '';
  };

  const clearLocalPreviews = () => {
    localUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    localUrlsRef.current = [];
    setLocalPreviews([]);
    setActiveId(null);
  };

  const archivalDisciplines = CERTIFICATE_CATEGORIES.filter((c) => c.key !== 'All');
  const visibleSlots =
    category === 'All'
      ? archivalDisciplines
      : archivalDisciplines.filter((c) => c.key === category);

  return (
    <section
      id="credentials"
      className="relative border-t border-[#111318]/10 bg-[#EAE5D9] py-24 text-[#111318] md:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="mb-4 text-xs font-medium tracking-[0.04em] text-[#0F766E]">
                {UI_COPY.credentials.kicker[locale]}
              </p>
              <h2 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-[#111318]">
                {UI_COPY.credentials.heading[locale]}
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#111318]/72">
                {UI_COPY.credentials.sub[locale]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload local certificate file for preview"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm border border-[#111318]/25 bg-[#F3F0E8] px-4 py-2.5 text-xs font-medium text-[#111318] transition-colors hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-[#F3F0E8]"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{UI_COPY.credentials.previewLocalBtn[locale]}</span>
              </button>

              {localPreviews.length > 0 && (
                <button
                  type="button"
                  onClick={clearLocalPreviews}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-sm px-3 py-2 text-xs font-medium text-[#111318]/65 transition-colors hover:text-[#E8795A]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{UI_COPY.credentials.clearLocalBtn[locale]}</span>
                </button>
              )}
            </div>
          </div>
        </Reveal>

        {/* Filter bar */}
        <div className="no-scrollbar mt-10 flex items-center gap-1 overflow-x-auto border-y border-[#111318]/12 py-4">
          {CERTIFICATE_CATEGORIES.map((cat) => {
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-sm px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#111318] text-[#F3F0E8]'
                    : 'text-[#111318]/68 hover:bg-[#111318]/6 hover:text-[#111318]'
                }`}
              >
                {cat.label[locale]}
              </button>
            );
          })}
        </div>

        {/* Real loaded certificates (from certificates.json or user local preview) */}
        {filtered.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((cert) => (
              <article
                key={cert.id}
                onClick={() => {
                  setZoomed(false);
                  setActiveId(cert.id);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setZoomed(false);
                    setActiveId(cert.id);
                  }
                }}
                className="group cursor-pointer"
              >
                <div className="texture-paper relative aspect-[4/3] overflow-hidden rounded-sm border border-[#111318]/15 p-3 transition-transform duration-300 group-hover:-translate-y-1">
                  {cert.fileType === 'image' ? (
                    <img
                      src={cert.fileUrl}
                      alt={cert.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center border border-[#111318]/10 bg-[#F3F0E8] p-6 text-center">
                      <FileText className="h-10 w-10 text-[#0F766E]" />
                      <span className="mt-3 text-xs font-medium text-[#111318]/70">
                        PDF Document
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 border-b border-[#111318]/12 pb-4">
                  <p className="text-xs text-[#111318]/55">
                    <span>{cert.category}</span>
                    <span aria-hidden="true" className="mx-2">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">{cert.date}</span>
                  </p>
                  <h3 className="font-display mt-1 text-lg font-semibold text-[#111318] transition-colors group-hover:text-[#0F766E]">
                    {isRtl && cert.titleFa ? cert.titleFa : cert.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#111318]/65">
                    {isRtl && cert.issuerFa ? cert.issuerFa : cert.issuer}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Honest, paper-textured archival folio grid — zero fake certificates */
          <div className="mt-10">
            <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#111318]/12 pb-6 md:flex-row md:items-center">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#111318]">
                  {UI_COPY.credentials.emptyTitle[locale]}
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#111318]/70">
                  {UI_COPY.credentials.emptyBody[locale]}
                </p>
              </div>
              <span className="font-mono shrink-0 text-xs text-[#0F766E]">
                /data/certificates.json
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleSlots.map((slot, idx) => (
                <div
                  key={slot.key}
                  className="texture-paper relative flex aspect-[4/3] flex-col justify-between rounded-sm border border-[#111318]/14 p-6"
                >
                  {/* Archival corner crop ticks */}
                  <span
                    aria-hidden="true"
                    className="absolute start-3 top-3 h-2.5 w-2.5 border-s border-t border-[#111318]/25"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute end-3 top-3 h-2.5 w-2.5 border-e border-t border-[#111318]/25"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 start-3 h-2.5 w-2.5 border-b border-s border-[#111318]/25"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 end-3 h-2.5 w-2.5 border-b border-e border-[#111318]/25"
                  />

                  <div className="flex items-center justify-between text-[11px] text-[#111318]/45">
                    <span className="font-mono tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{UI_COPY.credentials.slotReady[locale]}</span>
                  </div>

                  <div>
                    <p className="font-display text-xl font-semibold tracking-[-0.015em] text-[#111318]/80">
                      {slot.label[locale]}
                    </p>
                    <p className="mt-1.5 font-mono text-[11px] text-[#111318]/45">
                      assets/certificates/
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Certificate Lightbox Viewer */}
      {activeCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.title}
          className="fixed inset-0 z-50 flex flex-col bg-[#111318]/92 backdrop-blur-sm"
          onClick={() => {
            setActiveId(null);
            setZoomed(false);
          }}
        >
          {/* Lightbox top bar */}
          <div
            className="flex items-center justify-between gap-4 border-b border-[#F3F0E8]/12 px-6 py-4 text-[#F3F0E8]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="truncate font-display text-base font-semibold md:text-lg">
                {isRtl && activeCert.titleFa ? activeCert.titleFa : activeCert.title}
              </p>
              <p className="text-xs text-[#F3F0E8]/60">
                <span>
                  {isRtl && activeCert.issuerFa ? activeCert.issuerFa : activeCert.issuer}
                </span>
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
                <span className="font-mono tabular-nums">{activeCert.date}</span>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {activeCert.fileType === 'image' && (
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#F3F0E8]/20 text-[#F3F0E8] transition-colors hover:border-[#F59E0B] hover:text-[#F59E0B]"
                >
                  {zoomed ? (
                    <ZoomOut className="h-4 w-4" />
                  ) : (
                    <ZoomIn className="h-4 w-4" />
                  )}
                </button>
              )}

              {activeCert.credentialUrl && (
                <a
                  href={activeCert.credentialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-sm border border-[#F3F0E8]/20 px-3.5 text-xs font-medium text-[#F3F0E8] transition-colors hover:border-[#0F766E] hover:bg-[#0F766E]"
                >
                  <span>{UI_COPY.credentials.viewCredential[locale]}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveId(null);
                  setZoomed(false);
                }}
                aria-label="Close lightbox"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm bg-[#F3F0E8] text-[#111318] transition-colors hover:bg-[#F59E0B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Lightbox media stage */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-auto p-6 md:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    setActiveId(
                      filtered[(activeIndex - 1 + filtered.length) % filtered.length].id
                    );
                  }}
                  aria-label="Previous certificate"
                  className="absolute start-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm bg-[#111318]/80 text-[#F3F0E8] transition-colors hover:bg-[#0F766E]"
                >
                  {isRtl ? (
                    <ArrowRight className="h-4 w-4" />
                  ) : (
                    <ArrowLeft className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    setActiveId(filtered[(activeIndex + 1) % filtered.length].id);
                  }}
                  aria-label="Next certificate"
                  className="absolute end-4 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm bg-[#111318]/80 text-[#F3F0E8] transition-colors hover:bg-[#0F766E]"
                >
                  {isRtl ? (
                    <ArrowLeft className="h-4 w-4" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </button>
              </>
            )}

            {activeCert.fileType === 'image' ? (
              <img
                src={activeCert.fileUrl}
                alt={activeCert.title}
                referrerPolicy="no-referrer"
                onClick={() => setZoomed((z) => !z)}
                className={`max-h-[76svh] rounded-sm bg-[#F3F0E8] object-contain transition-transform duration-300 ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              />
            ) : (
              <iframe
                src={activeCert.fileUrl}
                title={activeCert.title}
                className="h-[78svh] w-full max-w-4xl rounded-sm bg-white"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
