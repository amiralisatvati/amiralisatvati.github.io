import { useEffect, useRef, useState } from 'react';
import { Station } from '../three/sceneConfig';

interface CustomCursorProps {
  hoveredStation: Station | null;
}

export function CustomCursor({ hoveredStation }: CustomCursorProps) {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [activePointer, setActivePointer] = useState(false);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      setVisible(true);
      const target = e.target as HTMLElement | null;
      const isUi = Boolean(
        target && (target.closest('button') || target.closest('a'))
      );
      setActivePointer(isUi);
    };

    const onLeave = () => setVisible(false);

    const loop = () => {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  if (!visible) return null;

  const isExpanded = Boolean(hoveredStation) || activePointer;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 hidden md:block"
    >
      <div
        ref={ringRef}
        className="absolute left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,border-color,background-color] duration-200 ease-out"
        style={{
          width: isExpanded ? 54 : 30,
          height: isExpanded ? 54 : 30,
          borderColor: hoveredStation
            ? hoveredStation.accent
            : activePointer
            ? '#F59E0B'
            : 'rgba(243, 240, 232, 0.38)',
          backgroundColor: hoveredStation
            ? 'rgba(11, 13, 17, 0.35)'
            : 'transparent',
        }}
      >
        {hoveredStation && (
          <span
            className="absolute left-full ms-3 whitespace-nowrap rounded-sm border border-[#F3F0E8]/15 bg-[#0B0D11]/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] text-[#F3F0E8]"
            style={{ borderColor: hoveredStation.accent }}
          >
            {hoveredStation.index} · {hoveredStation.title}
          </span>
        )}
      </div>

      <div
        ref={dotRef}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#F3F0E8]"
        style={{
          backgroundColor: hoveredStation ? hoveredStation.accent : '#F3F0E8',
        }}
      />
    </div>
  );
}
