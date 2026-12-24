import { Droplets, Maximize2, Minimize2, Minus, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { osAudio } from './audioEngine';

export type SnapZone =
  | null
  | 'left'
  | 'right'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'maximize';

interface WindowFrameProps {
  id: string;
  title: string;
  barColor: string;
  darkText?: boolean;
  x: number;
  y: number;
  width: number;
  zIndex: number;
  maximized?: boolean;
  snapZone?: SnapZone;
  allowMaximize?: boolean;
  active?: boolean;
  blurAmount?: number;
  onBlurChange?: (px: number) => void;
  onFocus: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onSnap?: (id: string, zone: SnapZone) => void;
  onSnapPreview?: (zone: SnapZone) => void;
  onMinimize: (id: string) => void;
  onToggleMaximize?: (id: string) => void;
  onClose: (id: string) => void;
  children: React.ReactNode;
}

export function detectSnapZone(clientX: number, clientY: number): SnapZone {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const edge = 28;
  const corner = 110;

  if (clientY <= 44) {
    if (clientX <= corner) return 'top-left';
    if (clientX >= vw - corner) return 'top-right';
    return 'maximize';
  }
  if (clientX <= edge) {
    if (clientY <= corner + 32) return 'top-left';
    if (clientY >= vh - corner - 52) return 'bottom-left';
    return 'left';
  }
  if (clientX >= vw - edge) {
    if (clientY <= corner + 32) return 'top-right';
    if (clientY >= vh - corner - 52) return 'bottom-right';
    return 'right';
  }
  return null;
}

export function getSnapRect(zone: Exclude<SnapZone, null>): {
  left: string;
  top: string;
  width: string;
  height: string;
} {
  const topPx = 38;
  const bottomPx = 60;
  const gap = 8;
  const usableH = `calc(100svh - ${topPx + bottomPx + gap}px)`;
  const halfH = `calc((100svh - ${topPx + bottomPx + gap * 2}px) / 2)`;
  const halfW = `calc((100vw - ${gap * 3}px) / 2)`;

  switch (zone) {
    case 'maximize':
      return {
        left: `${gap}px`,
        top: `${topPx}px`,
        width: `calc(100vw - ${gap * 2}px)`,
        height: usableH,
      };
    case 'left':
      return { left: `${gap}px`, top: `${topPx}px`, width: halfW, height: usableH };
    case 'right':
      return {
        left: `calc(50vw + ${gap / 2}px)`,
        top: `${topPx}px`,
        width: halfW,
        height: usableH,
      };
    case 'top-left':
      return { left: `${gap}px`, top: `${topPx}px`, width: halfW, height: halfH };
    case 'top-right':
      return {
        left: `calc(50vw + ${gap / 2}px)`,
        top: `${topPx}px`,
        width: halfW,
        height: halfH,
      };
    case 'bottom-left':
      return {
        left: `${gap}px`,
        top: `calc(${topPx}px + ${halfH} + ${gap}px)`,
        width: halfW,
        height: halfH,
      };
    case 'bottom-right':
      return {
        left: `calc(50vw + ${gap / 2}px)`,
        top: `calc(${topPx}px + ${halfH} + ${gap}px)`,
        width: halfW,
        height: halfH,
      };
  }
}

export function WindowFrame({
  id,
  title,
  barColor,
  darkText = false,
  x,
  y,
  width,
  zIndex,
  maximized = false,
  snapZone = null,
  allowMaximize = false,
  active = false,
  blurAmount = 14,
  onBlurChange,
  onFocus,
  onMove,
  onSnap,
  onSnapPreview,
  onMinimize,
  onToggleMaximize,
  onClose,
  children,
}: WindowFrameProps) {
  const dragRef = useRef<{ ox: number; oy: number; zone: SnapZone; dragged: boolean } | null>(null);
  const [hovered, setHovered] = useState(false);
  const [blurOpen, setBlurOpen] = useState(false);
  const [localBlur, setLocalBlur] = useState(blurAmount);
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() =>
    typeof window !== 'undefined'
      ? { w: window.innerWidth, h: window.innerHeight }
      : { w: 1280, h: 720 }
  );
  const isMobile = viewport.w < 768;

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isTiled = maximized || snapZone !== null;
  const effectiveBlur = onBlurChange ? blurAmount : localBlur;
  const bodyAlpha = Math.max(0.76, 1 - (effectiveBlur / 28) * 0.22);
  const titleAlpha = Math.max(0.72, (active ? 0.95 : 0.88) - (effectiveBlur / 28) * 0.16);
  const safeW = Math.min(width, Math.max(280, viewport.w - 16));
  const safeX = Math.max(8, Math.min(viewport.w - safeW - 8, x));
  const safeY = Math.max(40, Math.min(viewport.h - 110, y));

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile) {
      onFocus(id);
      return;
    }
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input')) {
      return;
    }
    onFocus(id);
    e.currentTarget.setPointerCapture(e.pointerId);
    const ox = isTiled ? Math.min(safeW / 2, 160) : e.clientX - safeX;
    const oy = isTiled ? 18 : e.clientY - safeY;
    dragRef.current = { ox, oy, zone: null, dragged: false };
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d) return;
    if (!d.dragged) {
      d.dragged = true;
      if (isTiled && onSnap) onSnap(id, null);
    }
    const maxW = Math.min(width, Math.max(280, window.innerWidth - 16));
    const nx = Math.max(8, Math.min(window.innerWidth - maxW - 8, e.clientX - d.ox));
    const ny = Math.max(40, Math.min(window.innerHeight - 110, e.clientY - d.oy));
    onMove(id, nx, ny);

    const z = allowMaximize ? detectSnapZone(e.clientX, e.clientY) : null;
    if (z !== d.zone) {
      d.zone = z;
      onSnapPreview?.(z);
    }
  };

  const stopDrag = () => {
    const d = dragRef.current;
    dragRef.current = null;
    if (d?.zone && onSnap) {
      osAudio.snap();
      onSnap(id, d.zone);
    }
    onSnapPreview?.(null);
  };

  const handleSetBlur = (val: number) => {
    if (onBlurChange) onBlurChange(val);
    else setLocalBlur(val);
  };

  const frameStyle: React.CSSProperties = isMobile
    ? {
        left: '0px',
        right: '0px',
        top: '40px',
        bottom: '56px',
        width: '100vw',
        zIndex,
        backgroundColor: `rgba(250, 248, 243, ${Math.max(0.94, bodyAlpha)})`,
        backdropFilter: `blur(${Math.min(18, effectiveBlur)}px) saturate(135%)`,
        WebkitBackdropFilter: `blur(${Math.min(18, effectiveBlur)}px) saturate(135%)`,
        borderColor: '#0D0B18',
      }
    : {
        ...(maximized
          ? getSnapRect('maximize')
          : snapZone
            ? getSnapRect(snapZone)
            : {
                left: `${safeX}px`,
                top: `${safeY}px`,
                width: `${safeW}px`,
              }),
        zIndex,
        backgroundColor: `rgba(250, 248, 243, ${bodyAlpha})`,
        backdropFilter: `blur(${effectiveBlur}px) saturate(140%)`,
        WebkitBackdropFilter: `blur(${effectiveBlur}px) saturate(140%)`,
        borderColor: hovered ? barColor : active ? '#0D0B18' : 'rgba(13,11,24,0.75)',
        boxShadow: hovered
          ? `5px 5px 0 rgba(13,11,24,0.85), 0 0 22px ${barColor}55`
          : active
            ? '5px 5px 0 rgba(13,11,24,0.8)'
            : '3px 3px 0 rgba(13,11,24,0.58)',
      };

  return (
    <section
      onPointerDown={() => onFocus(id)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setBlurOpen(false);
      }}
      style={frameStyle}
      className={`fixed flex flex-col overflow-hidden transition-[box-shadow,border-color,width,height] duration-200 ease-out ${
        isMobile ? 'rounded-none border-y-2 border-x-0' : 'rounded-[4px] border-2'
      }`}
    >
      {/* 512px HD Pixel Title Bar */}
      <div
        onPointerDown={startDrag}
        onPointerMove={handleMove}
        onPointerUp={stopDrag}
        onDoubleClick={() => {
          if (!isMobile && allowMaximize && onToggleMaximize) {
            osAudio.windowMaximize();
            onToggleMaximize(id);
          }
        }}
        style={{
          backgroundColor: active
            ? `rgba(244, 241, 234, ${titleAlpha})`
            : `rgba(233, 229, 220, ${titleAlpha})`,
          backdropFilter: `blur(${Math.max(4, effectiveBlur)}px)`,
          WebkitBackdropFilter: `blur(${Math.max(4, effectiveBlur)}px)`,
        }}
        className={`relative flex shrink-0 items-center justify-between border-b-2 border-[#0D0B18] px-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] select-none ${
          isMobile ? 'h-11' : 'h-10 cursor-grab active:cursor-grabbing'
        }`}
      >
        {/* Crisp always-visible window controls (large touch targets on mobile) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              osAudio.windowClose();
              onClose(id);
            }}
            title={`Close ${title}`}
            aria-label={`Close ${title}`}
            className={`inline-flex cursor-pointer items-center justify-center rounded-[3px] border-2 border-[#0D0B18] bg-[#FF5F57] shadow-[1px_1px_0_#0D0B18] transition-transform hover:scale-110 active:translate-y-[1px] ${
              isMobile ? 'h-8 w-8' : 'h-6 w-6'
            }`}
          >
            <X className={isMobile ? 'h-4 w-4 stroke-[2.6] text-[#2A0504]' : 'h-3.5 w-3.5 stroke-[2.8] text-[#2A0504]'} />
          </button>
          <button
            type="button"
            onClick={() => {
              osAudio.windowMinimize();
              onMinimize(id);
            }}
            title={`Minimize ${title}`}
            aria-label={`Minimize ${title}`}
            className={`inline-flex cursor-pointer items-center justify-center rounded-[3px] border-2 border-[#0D0B18] bg-[#FEBC2E] shadow-[1px_1px_0_#0D0B18] transition-transform hover:scale-110 active:translate-y-[1px] ${
              isMobile ? 'h-7 w-7' : 'h-5 w-5'
            }`}
          >
            <Minus className={isMobile ? 'h-3.5 w-3.5 stroke-[2.6] text-[#3F2900]' : 'h-3 w-3 stroke-[2.6] text-[#3F2900]'} />
          </button>
          {!isMobile &&
            (allowMaximize && onToggleMaximize ? (
              <button
                type="button"
                onClick={() => {
                  osAudio.windowMaximize();
                  onToggleMaximize(id);
                }}
                title={isTiled ? `Restore ${title}` : `Maximize ${title}`}
                aria-label={isTiled ? `Restore ${title}` : `Maximize ${title}`}
                className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-[3px] border-2 border-[#0D0B18] bg-[#28C840] shadow-[1px_1px_0_#0D0B18] transition-transform hover:scale-110 active:translate-y-[1px]"
              >
                {isTiled ? (
                  <Minimize2 className="h-3 w-3 stroke-[2.4] text-[#06360D]" />
                ) : (
                  <Maximize2 className="h-3 w-3 stroke-[2.4] text-[#06360D]" />
                )}
              </button>
            ) : null)}
        </div>

        {/* Centered window title */}
        <div className="flex min-w-0 items-center gap-2 px-3">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 shrink-0 border border-[#0D0B18] transition-shadow duration-300"
            style={{
              backgroundColor: barColor,
              boxShadow: hovered ? `0 0 10px ${barColor}` : 'none',
            }}
          />
          <span
            className={`font-pixel truncate text-[10.5px] font-bold ${
              darkText ? 'text-[#111318]' : 'text-[#111318]/90'
            }`}
          >
            {title}
          </span>
        </div>

        {/* Adjustable Backdrop Blur Trigger */}
        <div className="flex w-12 shrink-0 items-center justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              osAudio.blip(660);
              setBlurOpen((o) => !o);
            }}
            title={`Backdrop blur: ${effectiveBlur}px`}
            aria-label="Adjust window blur"
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[#111318]/55 transition-colors hover:bg-[#111318]/8 hover:text-[#111318]"
          >
            <Droplets className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Compact Frosted Blur Popover */}
        {blurOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="pixel-frame absolute end-2 top-10 z-30 flex w-48 items-center gap-2.5 border-[#0D0B18] bg-[#FAF8F3]/95 px-3 py-2 text-[#111318] backdrop-blur-xl"
          >
            <span className="shrink-0 font-mono text-[10px] font-semibold">
              {effectiveBlur}px
            </span>
            <input
              type="range"
              min={0}
              max={24}
              step={2}
              value={effectiveBlur}
              onChange={(e) => handleSetBlur(Number(e.target.value))}
              aria-label="Backdrop blur intensity"
              className="w-full accent-[#0F766E]"
            />
          </div>
        )}
      </div>

      {/* Window body */}
      <div
        className={
          isMobile || isTiled
            ? 'flex-1 overflow-y-auto overscroll-contain'
            : 'max-h-[74svh] overflow-y-auto'
        }
      >
        {children}
      </div>
    </section>
  );
}
