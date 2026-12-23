import React, { useEffect, useState } from 'react';
import { osAudio } from './audioEngine';

export const PIXEL_CAT_512_SRC = '/assets/pixel-cat-512.png';

/**
 * Crisp 512px pixel-art orange tabby cat sprite (transparent RGBA PNG).
 * Supports idle breathing, sleeping nap tint, horizontal facing flip, and hop bounce.
 */
export function PixelCatSprite({
  frame = 0,
  sleeping = false,
  facing = 1,
  size = 64,
}: {
  frame?: number;
  sleeping?: boolean;
  facing?: 1 | -1;
  size?: number;
}) {
  const bob = sleeping ? 0 : frame % 2 === 0 ? 0 : -2;
  const stretchY = sleeping ? 0.94 : frame % 2 === 0 ? 1 : 1.03;

  return (
    <img
      src={PIXEL_CAT_512_SRC}
      alt="512px pixel art orange tabby cat"
      width={size}
      height={size}
      draggable={false}
      style={{
        width: size,
        height: size,
        imageRendering: 'pixelated',
        transform: `translateY(${bob}px) scaleX(${facing}) scaleY(${stretchY})`,
        filter: sleeping
          ? 'brightness(0.86) saturate(0.85) drop-shadow(0 6px 10px rgba(0,0,0,0.45))'
          : 'drop-shadow(0 8px 14px rgba(0,0,0,0.48))',
      }}
      className="pointer-events-none select-none object-contain transition-transform duration-150"
    />
  );
}

export function RoamingPixelCat({ locale = 'fa' }: { locale?: 'en' | 'fa' }) {
  const isRtl = locale === 'fa';
  const [xPct, setXpct] = useState(58);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [frame, setFrame] = useState(0);
  const [sleeping, setSleeping] = useState(false);
  const [hop, setHop] = useState(false);
  const [heart, setHeart] = useState(false);

  useEffect(() => {
    const t = window.setInterval(() => {
      setFrame((f) => f + 1);
      setSleeping((isSleep) => {
        if (Math.random() < 0.03) return !isSleep;
        return isSleep;
      });
    }, 380);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (sleeping) return;
    const t = window.setInterval(() => {
      setXpct((prev) => {
        const next = prev + facing * 0.55;
        if (next >= 80) {
          setFacing(-1);
          return 80;
        }
        if (next <= 24) {
          setFacing(1);
          return 24;
        }
        return next;
      });
    }, 180);
    return () => window.clearInterval(t);
  }, [facing, sleeping]);

  const petCat = (e: React.MouseEvent) => {
    e.stopPropagation();
    osAudio.unlockAndBoot();
    osAudio.meow();
    setSleeping(false);
    setHop(true);
    setHeart(true);
    window.setTimeout(() => setHop(false), 320);
    window.setTimeout(() => setHeart(false), 1100);
  };

  return (
    <button
      type="button"
      onClick={petCat}
      title={isRtl ? 'ناز کردن گربه پیکسلی!' : 'Pet the 512px pixel cat!'}
      aria-label={isRtl ? 'گربه پیکسلی ۵۱۲ بیتی' : 'Cute 512px pixel cat companion'}
      className="fixed bottom-[48px] z-[35] hidden cursor-pointer flex-col items-center transition-transform duration-200 select-none sm:flex"
      style={{
        left: `${xPct}%`,
        transform: `translate(-50%, ${hop ? -16 : 0}px)`,
      }}
    >
      {heart && (
        <span className="animate-bounce text-sm font-bold text-[#FB7185] drop-shadow">
          ♥
        </span>
      )}
      {sleeping && !heart && (
        <span className="animate-pulse font-pixel text-[9px] font-bold text-[#FDE68A] drop-shadow">
          zZ
        </span>
      )}
      {/* Facing in generated art is front-left, so flip when walking right */}
      <PixelCatSprite
        frame={frame}
        sleeping={sleeping}
        facing={facing === 1 ? -1 : 1}
        size={64}
      />
    </button>
  );
}
