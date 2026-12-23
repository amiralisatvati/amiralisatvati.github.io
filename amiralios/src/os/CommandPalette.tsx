import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export interface PaletteAction {
  id: string;
  label: string;
  group: string;
  keywords?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  locale: 'en' | 'fa';
  actions: PaletteAction[];
  onClose: () => void;
}

export function CommandPalette({ open, locale, actions, onClose }: CommandPaletteProps) {
  const isRtl = locale === 'fa';
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = actions.filter((a) =>
    `${a.label} ${a.group} ${a.keywords ?? ''}`.toLowerCase().includes(q)
  );

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center bg-black/45 px-4 pt-24 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        dir={isRtl ? 'rtl' : 'ltr'}
        className="pixel-frame w-full max-w-lg overflow-hidden border-[#0D0B18] bg-[#141122]/96 text-[#F5F2EB] backdrop-blur-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b-2 border-[#0D0B18] bg-[#1E1933] px-4 py-3">
          <Search className="h-4 w-4 text-[#2DD4BF]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isRtl
                ? 'جست‌وجوی اپ، بازی، پادکست، چیدمان، والپیپر...'
                : 'Search apps, games, podcasts, tiling, wallpapers...'
            }
            className="w-full bg-transparent text-sm text-[#F5F2EB] placeholder:text-white/45 outline-none"
          />
          <span className="border border-white/25 bg-[#0D0B18] px-1.5 py-0.5 font-pixel text-[8px] text-[#FDE68A]">
            ESC
          </span>
        </div>

        <div className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-xs opacity-50">
              {isRtl ? 'موردی پیدا نشد' : 'No matches found'}
            </p>
          ) : (
            filtered.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  a.run();
                  onClose();
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-[3px] px-3 py-2.5 text-start text-xs transition-colors hover:bg-white/12"
              >
                <span className="font-medium">{a.label}</span>
                <span className="border border-white/15 bg-white/8 px-1.5 py-0.5 font-pixel text-[8px] opacity-75">
                  {a.group}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
