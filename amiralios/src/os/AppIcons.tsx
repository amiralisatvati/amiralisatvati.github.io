import React from 'react';

export type AppIconId =
  | 'web'
  | 'projects'
  | 'terminal'
  | 'credentials'
  | 'arcade'
  | 'deck'
  | 'about'
  | 'chat'
  | 'data'
  | 'contact';

/**
 * Shared 512px HD pixel-art squircle badge frame with crisp dark outline,
 * multi-stop beveled shading, subtle corner dithering, and specular top rim.
 */
function PixelBadgeBase({
  id,
  top,
  mid,
  baseBottom,
  rim,
  children,
}: {
  id: string;
  top: string;
  mid: string;
  baseBottom: string;
  rim: string;
  children: React.ReactNode;
}) {
  const gradId = `px512-bg-${id}`;
  return (
    <>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={top} />
          <stop offset="54%" stopColor={mid} />
          <stop offset="100%" stopColor={baseBottom} />
        </linearGradient>
      </defs>

      {/* Stepped 512px-style outer pixel outline (#0D0B18) */}
      <path
        d="M20 4 H108 V8 H114 V14 H118 V20 H122 V108 H118 V114 H114 V118 H108 V122 H20 V118 H14 V114 H10 V108 H6 V20 H10 V14 H14 V8 H20 Z"
        fill="#0D0B18"
      />
      {/* Subtle grounded bottom drop band */}
      <path
        d="M20 120 H108 V124 H20 Z"
        fill="#05040B"
        opacity="0.65"
      />

      {/* Richly shaded inner face */}
      <path
        d="M22 10 H106 V14 H112 V20 H116 V106 H112 V112 H106 V116 H22 V112 H16 V106 H12 V20 H16 V14 H22 Z"
        fill={`url(#${gradId})`}
      />

      {/* Crisp top specular pixel bevel */}
      <rect x="22" y="10" width="84" height="4" fill={rim} opacity="0.82" />
      <rect x="16" y="14" width="6" height="4" fill={rim} opacity="0.65" />
      <rect x="106" y="14" width="6" height="4" fill={rim} opacity="0.65" />
      <rect x="28" y="14" width="38" height="2" fill="#FFFFFF" opacity="0.38" />

      {/* Bottom inner shadow bevel */}
      <rect x="22" y="110" width="84" height="6" fill="#0D0B18" opacity="0.34" />
      <rect x="16" y="106" width="6" height="4" fill="#0D0B18" opacity="0.24" />
      <rect x="106" y="106" width="6" height="4" fill="#0D0B18" opacity="0.24" />

      {/* Fine pixel dither texture in corners */}
      <g fill="#FFFFFF" opacity="0.12">
        <rect x="18" y="22" width="2" height="2" />
        <rect x="22" y="26" width="2" height="2" />
        <rect x="108" y="22" width="2" height="2" />
        <rect x="104" y="26" width="2" height="2" />
      </g>
      <g fill="#0D0B18" opacity="0.16">
        <rect x="18" y="96" width="2" height="2" />
        <rect x="22" y="100" width="2" height="2" />
        <rect x="108" y="96" width="2" height="2" />
        <rect x="104" y="100" width="2" height="2" />
      </g>

      {children}
    </>
  );
}

/**
 * High-detail 512px HD pixel-art SVG icons matching Amirali's crisp pixel portrait style.
 */
export function AppIcon({ id, size = 48 }: { id: AppIconId; size?: number }) {
  const s = size;

  switch (id) {
    case 'web':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="web" top="#14B8A6" mid="#0F766E" baseBottom="#094246" rim="#99F6E4">
            {/* Soft shadow under mini browser window */}
            <rect x="24" y="34" width="84" height="68" fill="#062B2E" opacity="0.6" />
            {/* Mini browser outer frame */}
            <rect x="20" y="28" width="88" height="70" fill="#0D0B18" />
            <rect x="24" y="32" width="80" height="62" fill="#FAF8F3" />
            {/* Title bar */}
            <rect x="24" y="32" width="80" height="14" fill="#CBD5E1" />
            <rect x="24" y="44" width="80" height="2" fill="#0D0B18" />
            <rect x="28" y="36" width="6" height="6" fill="#EF4444" />
            <rect x="38" y="36" width="6" height="6" fill="#F59E0B" />
            <rect x="48" y="36" width="6" height="6" fill="#22C55E" />
            <rect x="60" y="36" width="38" height="6" fill="#FFFFFF" />
            <rect x="62" y="38" width="20" height="2" fill="#64748B" />
            {/* Detailed 512px-style pixel globe */}
            <rect x="48" y="52" width="32" height="36" fill="#0D0B18" />
            <rect x="44" y="56" width="40" height="28" fill="#0D0B18" />
            <rect x="48" y="56" width="32" height="28" fill="#0EA5E9" />
            <rect x="52" y="54" width="24" height="32" fill="#0EA5E9" />
            {/* Ocean shading & highlights */}
            <rect x="50" y="56" width="16" height="10" fill="#7DD3FC" />
            <rect x="54" y="58" width="8" height="4" fill="#E0F2FE" />
            <rect x="50" y="76" width="28" height="8" fill="#0369A1" opacity="0.7" />
            {/* Continents */}
            <rect x="52" y="60" width="10" height="6" fill="#22C55E" />
            <rect x="54" y="66" width="8" height="8" fill="#16A34A" />
            <rect x="68" y="58" width="10" height="10" fill="#22C55E" />
            <rect x="66" y="68" width="8" height="6" fill="#15803D" />
            <rect x="74" y="72" width="6" height="6" fill="#16A34A" />
            {/* Longitude / latitude fine grid */}
            <rect x="63" y="54" width="2" height="32" fill="#0C4A6E" opacity="0.45" />
            <rect x="48" y="69" width="32" height="2" fill="#0C4A6E" opacity="0.45" />
            {/* Warm coral notification star */}
            <rect x="86" y="20" width="20" height="20" fill="#0D0B18" />
            <rect x="88" y="22" width="16" height="16" fill="#F97316" />
            <rect x="90" y="24" width="12" height="4" fill="#FDBA74" />
            <rect x="94" y="26" width="4" height="8" fill="#FFFFFF" />
            <rect x="92" y="28" width="8" height="4" fill="#FFFFFF" />
          </PixelBadgeBase>
        </svg>
      );

    case 'projects':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="projects" top="#3B82F6" mid="#1D4ED8" baseBottom="#172554" rim="#BFDBFE">
            {/* Ground shadow */}
            <rect x="24" y="96" width="84" height="6" fill="#0B1638" opacity="0.65" />
            {/* Back folder wall & tab */}
            <rect x="20" y="30" width="42" height="16" fill="#0D0B18" />
            <rect x="24" y="34" width="34" height="12" fill="#D97706" />
            <rect x="26" y="36" width="30" height="4" fill="#FDE68A" opacity="0.7" />
            <rect x="20" y="40" width="88" height="58" fill="#0D0B18" />
            <rect x="24" y="44" width="80" height="50" fill="#B45309" />
            {/* Stacked crisp charts & papers peeking out */}
            <rect x="30" y="36" width="34" height="32" fill="#0D0B18" />
            <rect x="32" y="38" width="30" height="28" fill="#FAF8F3" />
            <rect x="36" y="50" width="4" height="12" fill="#0F766E" />
            <rect x="44" y="44" width="4" height="18" fill="#14B8A6" />
            <rect x="52" y="40" width="4" height="22" fill="#E8795A" />

            <rect x="58" y="30" width="40" height="34" fill="#0D0B18" />
            <rect x="60" y="32" width="36" height="30" fill="#FFFFFF" />
            <rect x="64" y="38" width="24" height="3" fill="#2563EB" />
            <rect x="64" y="45" width="28" height="2" fill="#94A3B8" />
            <rect x="64" y="51" width="20" height="2" fill="#94A3B8" />

            {/* Beveled golden front folder flap */}
            <rect x="20" y="54" width="88" height="44" fill="#0D0B18" />
            <rect x="24" y="58" width="80" height="36" fill="#F59E0B" />
            <rect x="24" y="58" width="80" height="6" fill="#FCD34D" />
            <rect x="28" y="60" width="32" height="2" fill="#FEF9C3" />
            <rect x="24" y="64" width="80" height="20" fill="#FBBF24" />
            <rect x="24" y="88" width="80" height="6" fill="#D97706" />
            {/* Folder embossed label plate */}
            <rect x="48" y="72" width="32" height="12" fill="#92400E" />
            <rect x="50" y="74" width="28" height="8" fill="#FEF3C7" />
            <rect x="54" y="77" width="20" height="2" fill="#B45309" />
            {/* Corner pixel sheen */}
            <rect x="28" y="68" width="4" height="4" fill="#FEF3C7" opacity="0.6" />
            <rect x="96" y="68" width="4" height="4" fill="#FEF3C7" opacity="0.45" />
          </PixelBadgeBase>
        </svg>
      );

    case 'terminal':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="terminal" top="#475569" mid="#1E293B" baseBottom="#0F172A" rim="#94A3B8">
            {/* Monitor outer chassis */}
            <rect x="18" y="24" width="92" height="72" fill="#0D0B18" />
            <rect x="22" y="28" width="84" height="64" fill="#334155" />
            <rect x="22" y="28" width="84" height="4" fill="#64748B" />
            {/* Top window LED strip */}
            <rect x="26" y="34" width="6" height="6" fill="#EF4444" />
            <rect x="36" y="34" width="6" height="6" fill="#F59E0B" />
            <rect x="46" y="34" width="6" height="6" fill="#22C55E" />
            <rect x="76" y="36" width="26" height="2" fill="#94A3B8" opacity="0.6" />
            {/* Deep recessed CRT terminal screen */}
            <rect x="24" y="44" width="80" height="44" fill="#0D0B18" />
            <rect x="26" y="46" width="76" height="40" fill="#060B14" />
            {/* Subtle phosphor glow & scanlines */}
            <rect x="26" y="46" width="76" height="10" fill="#0F2E28" opacity="0.45" />
            <rect x="26" y="54" width="76" height="2" fill="#10B981" opacity="0.08" />
            <rect x="26" y="64" width="76" height="2" fill="#10B981" opacity="0.08" />
            <rect x="26" y="74" width="76" height="2" fill="#10B981" opacity="0.08" />
            {/* Crisp chevron prompt >_ */}
            <rect x="32" y="52" width="4" height="4" fill="#4ADE80" />
            <rect x="36" y="56" width="4" height="4" fill="#4ADE80" />
            <rect x="40" y="60" width="4" height="4" fill="#4ADE80" />
            <rect x="36" y="64" width="4" height="4" fill="#4ADE80" />
            <rect x="32" y="68" width="4" height="4" fill="#4ADE80" />
            {/* Glowing amber cursor block */}
            <rect x="48" y="68" width="14" height="4" fill="#FDE047" />
            {/* Mini colorful code lines */}
            <rect x="52" y="54" width="22" height="3" fill="#38BDF8" />
            <rect x="78" y="54" width="14" height="3" fill="#F472B6" />
            <rect x="52" y="61" width="34" height="3" fill="#A7F3D0" opacity="0.8" />
            <rect x="32" y="78" width="40" height="3" fill="#64748B" />
            {/* Diagonal glass reflection */}
            <rect x="86" y="46" width="12" height="4" fill="#FFFFFF" opacity="0.1" />
            <rect x="92" y="50" width="8" height="4" fill="#FFFFFF" opacity="0.08" />
            {/* Monitor chin & power LED */}
            <rect x="44" y="96" width="40" height="8" fill="#0D0B18" />
            <rect x="48" y="96" width="32" height="4" fill="#475569" />
            <rect x="92" y="90" width="6" height="2" fill="#22C55E" />
          </PixelBadgeBase>
        </svg>
      );

    case 'credentials':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="credentials" top="#E11D48" mid="#9F1239" baseBottom="#4C0519" rim="#FDA4AF">
            {/* Ribbon tails behind diploma */}
            <rect x="44" y="78" width="14" height="30" fill="#0D0B18" />
            <rect x="46" y="78" width="10" height="24" fill="#F59E0B" />
            <rect x="46" y="78" width="4" height="22" fill="#FDE047" />
            <rect x="70" y="78" width="14" height="30" fill="#0D0B18" />
            <rect x="72" y="78" width="10" height="24" fill="#D97706" />
            <rect x="76" y="78" width="4" height="22" fill="#FBBF24" />
            {/* Framed cream certificate */}
            <rect x="26" y="22" width="76" height="62" fill="#0D0B18" />
            <rect x="30" y="26" width="68" height="54" fill="#FEF3C7" />
            <rect x="34" y="30" width="60" height="46" fill="#FAF8F3" />
            <rect x="32" y="28" width="64" height="2" fill="#D97706" />
            <rect x="32" y="74" width="64" height="2" fill="#D97706" />
            <rect x="32" y="28" width="2" height="48" fill="#D97706" />
            <rect x="94" y="28" width="2" height="48" fill="#D97706" />
            {/* Header & fine text lines */}
            <rect x="42" y="36" width="44" height="5" fill="#9F1239" />
            <rect x="40" y="46" width="48" height="3" fill="#64748B" />
            <rect x="44" y="53" width="40" height="3" fill="#94A3B8" />
            <rect x="40" y="60" width="22" height="3" fill="#94A3B8" />
            {/* Ornate golden wax rosette medal */}
            <rect x="50" y="58" width="28" height="28" fill="#0D0B18" />
            <rect x="46" y="62" width="36" height="20" fill="#0D0B18" />
            <rect x="50" y="62" width="28" height="20" fill="#F59E0B" />
            <rect x="54" y="60" width="20" height="24" fill="#F59E0B" />
            <rect x="54" y="64" width="20" height="16" fill="#FDE047" />
            <rect x="58" y="66" width="12" height="12" fill="#D97706" />
            <rect x="60" y="68" width="8" height="8" fill="#FEF08A" />
            {/* Sparkle dots */}
            <rect x="86" y="34" width="4" height="4" fill="#FFFFFF" />
            <rect x="24" y="20" width="4" height="4" fill="#FEF08A" />
            <rect x="102" y="68" width="4" height="4" fill="#FDA4AF" />
          </PixelBadgeBase>
        </svg>
      );

    case 'arcade':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="arcade" top="#7C3AED" mid="#5B21B6" baseBottom="#2E1065" rim="#C4B5FD">
            {/* Handheld console shadow */}
            <rect x="30" y="22" width="72" height="88" fill="#180A33" opacity="0.65" />
            {/* Classic retro handheld shell */}
            <rect x="26" y="18" width="76" height="88" fill="#0D0B18" />
            <rect x="30" y="22" width="68" height="80" fill="#E2E8F0" />
            <rect x="30" y="22" width="68" height="4" fill="#FFFFFF" />
            <rect x="30" y="96" width="68" height="6" fill="#94A3B8" />
            <rect x="92" y="26" width="6" height="72" fill="#CBD5E1" />
            {/* Recessed screen bezel */}
            <rect x="34" y="28" width="60" height="38" fill="#0D0B18" />
            <rect x="36" y="30" width="56" height="34" fill="#334155" />
            {/* Power LED */}
            <rect x="39" y="42" width="4" height="4" fill="#EF4444" />
            {/* Glowing backlit pixel game screen */}
            <rect x="46" y="34" width="42" height="26" fill="#0F172A" />
            {/* Tiny stats & bar chart arcade sprite */}
            <rect x="50" y="52" width="6" height="6" fill="#34D399" />
            <rect x="58" y="46" width="6" height="12" fill="#2DD4BF" />
            <rect x="66" y="42" width="6" height="16" fill="#FDE047" />
            <rect x="74" y="38" width="6" height="20" fill="#F97316" />
            <rect x="50" y="38" width="4" height="4" fill="#F472B6" />
            <rect x="58" y="38" width="4" height="2" fill="#FFFFFF" opacity="0.6" />
            {/* D-Pad cross with highlights */}
            <rect x="42" y="72" width="8" height="22" fill="#0D0B18" />
            <rect x="35" y="79" width="22" height="8" fill="#0D0B18" />
            <rect x="44" y="74" width="4" height="18" fill="#334155" />
            <rect x="37" y="81" width="18" height="4" fill="#334155" />
            <rect x="44" y="81" width="4" height="4" fill="#0F172A" />
            {/* Action buttons A / B */}
            <rect x="70" y="82" width="10" height="10" fill="#0D0B18" />
            <rect x="72" y="84" width="6" height="6" fill="#EC4899" />
            <rect x="72" y="84" width="3" height="2" fill="#FBCFE8" />
            <rect x="82" y="73" width="10" height="10" fill="#0D0B18" />
            <rect x="84" y="75" width="6" height="6" fill="#F59E0B" />
            <rect x="84" y="75" width="3" height="2" fill="#FEF08A" />
            {/* Angled speaker slits */}
            <g fill="#64748B">
              <rect x="58" y="92" width="2" height="6" />
              <rect x="62" y="92" width="2" height="6" />
              <rect x="66" y="92" width="2" height="6" />
            </g>
          </PixelBadgeBase>
        </svg>
      );

    case 'deck':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="deck" top="#F59E0B" mid="#B45309" baseBottom="#451A03" rim="#FDE68A">
            {/* Ground shadow */}
            <rect x="20" y="92" width="90" height="6" fill="#2A0F02" opacity="0.65" />
            {/* Outer cassette body */}
            <rect x="16" y="32" width="96" height="62" fill="#0D0B18" />
            <rect x="20" y="36" width="88" height="54" fill="#292524" />
            <rect x="20" y="36" width="88" height="4" fill="#57534E" />
            {/* Corner screws */}
            <g fill="#A8A29E">
              <rect x="23" y="39" width="4" height="4" />
              <rect x="101" y="39" width="4" height="4" />
              <rect x="23" y="83" width="4" height="4" />
              <rect x="101" y="83" width="4" height="4" />
            </g>
            {/* Vintage cream label */}
            <rect x="26" y="42" width="76" height="36" fill="#0D0B18" />
            <rect x="28" y="44" width="72" height="32" fill="#FAF8F3" />
            {/* Colored label stripes */}
            <rect x="28" y="44" width="72" height="7" fill="#E8795A" />
            <rect x="28" y="51" width="72" height="3" fill="#0F766E" />
            {/* Mini title bars */}
            <rect x="34" y="46" width="24" height="3" fill="#FAF8F3" />
            <rect x="84" y="46" width="10" height="3" fill="#FEF08A" />
            {/* Smoked glass tape window */}
            <rect x="34" y="57" width="60" height="16" fill="#0D0B18" />
            <rect x="36" y="59" width="56" height="12" fill="#1C1917" />
            {/* Left reel */}
            <rect x="42" y="61" width="12" height="8" fill="#FAF8F3" />
            <rect x="44" y="60" width="8" height="10" fill="#FAF8F3" />
            <rect x="46" y="63" width="4" height="4" fill="#1C1917" />
            {/* Right reel */}
            <rect x="74" y="61" width="12" height="8" fill="#FAF8F3" />
            <rect x="76" y="60" width="8" height="10" fill="#FAF8F3" />
            <rect x="78" y="63" width="4" height="4" fill="#1C1917" />
            {/* Amber tape bar */}
            <rect x="57" y="62" width="14" height="6" fill="#F59E0B" />
            <rect x="59" y="64" width="10" height="2" fill="#FEF08A" />
            {/* Bottom trapezoid head cutout */}
            <rect x="32" y="80" width="64" height="10" fill="#0D0B18" />
            <rect x="36" y="82" width="56" height="8" fill="#1C1917" />
            <rect x="44" y="84" width="6" height="4" fill="#78716C" />
            <rect x="78" y="84" width="6" height="4" fill="#78716C" />
            <rect x="60" y="84" width="8" height="4" fill="#A8A29E" />
          </PixelBadgeBase>
        </svg>
      );

    case 'about':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="about" top="#64748B" mid="#475569" baseBottom="#1E293B" rim="#CBD5E1">
            {/* Sheet shadow */}
            <rect x="28" y="24" width="76" height="86" fill="#0F172A" opacity="0.6" />
            {/* Crisp cream dossier sheet */}
            <rect x="24" y="20" width="78" height="86" fill="#0D0B18" />
            <rect x="28" y="24" width="70" height="78" fill="#FAF8F3" />
            {/* Dog-ear folded corner */}
            <rect x="82" y="20" width="20" height="20" fill="#475569" />
            <rect x="82" y="24" width="16" height="16" fill="#0D0B18" />
            <rect x="84" y="26" width="12" height="12" fill="#CBD5E1" />
            <rect x="84" y="26" width="8" height="4" fill="#FFFFFF" />
            {/* Teal header bar */}
            <rect x="34" y="32" width="38" height="8" fill="#0F766E" />
            {/* Mini Amirali pixel portrait avatar inside card */}
            <rect x="34" y="46" width="28" height="28" fill="#0D0B18" />
            <rect x="36" y="48" width="24" height="24" fill="#0B1228" />
            {/* Hair */}
            <rect x="42" y="51" width="12" height="6" fill="#18121E" />
            {/* Face & neck */}
            <rect x="44" y="56" width="8" height="8" fill="#E6A16B" />
            {/* Glasses */}
            <rect x="43" y="57" width="4" height="3" fill="#0D0B18" />
            <rect x="49" y="57" width="4" height="3" fill="#0D0B18" />
            <rect x="47" y="58" width="2" height="1" fill="#0D0B18" />
            {/* Denim jacket shoulders */}
            <rect x="40" y="65" width="16" height="7" fill="#2563EB" />
            <rect x="45" y="65" width="6" height="7" fill="#E2E8F0" />
            {/* Structured resume lines */}
            <rect x="66" y="48" width="24" height="4" fill="#1E293B" />
            <rect x="66" y="56" width="22" height="3" fill="#0F766E" />
            <rect x="66" y="63" width="18" height="3" fill="#94A3B8" />
            <rect x="66" y="70" width="24" height="3" fill="#94A3B8" />
            <rect x="34" y="80" width="56" height="3" fill="#CBD5E1" />
            <rect x="34" y="87" width="44" height="3" fill="#CBD5E1" />
            <rect x="34" y="94" width="32" height="3" fill="#E8795A" />
          </PixelBadgeBase>
        </svg>
      );

    case 'chat':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="chat" top="#10B981" mid="#059669" baseBottom="#064E3B" rim="#A7F3D0">
            {/* Back bubble */}
            <rect x="44" y="24" width="60" height="40" fill="#0D0B18" />
            <rect x="48" y="28" width="52" height="32" fill="#FEF3C7" />
            <rect x="54" y="38" width="38" height="4" fill="#059669" />
            <rect x="54" y="46" width="26" height="4" fill="#94A3B8" />
            {/* Front main speech bubble */}
            <rect x="20" y="42" width="76" height="48" fill="#0D0B18" />
            <rect x="24" y="46" width="68" height="40" fill="#FAF8F3" />
            <rect x="24" y="46" width="68" height="6" fill="#FFFFFF" />
            {/* Bubble tail */}
            <rect x="28" y="88" width="16" height="10" fill="#0D0B18" />
            <rect x="28" y="96" width="8" height="8" fill="#0D0B18" />
            <rect x="32" y="84" width="10" height="10" fill="#FAF8F3" />
            <rect x="32" y="92" width="4" height="6" fill="#FAF8F3" />
            {/* Typing dots */}
            <rect x="38" y="62" width="8" height="8" fill="#0F766E" />
            <rect x="54" y="62" width="8" height="8" fill="#F59E0B" />
            <rect x="70" y="62" width="8" height="8" fill="#E8795A" />
          </PixelBadgeBase>
        </svg>
      );

    case 'data':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="data" top="#14B8A6" mid="#0F766E" baseBottom="#042F2E" rim="#99F6E4">
            {/* Dark pixel chart screen */}
            <rect x="18" y="24" width="92" height="76" fill="#0D0B18" />
            <rect x="22" y="28" width="84" height="68" fill="#0B1324" />
            {/* Grid lines */}
            <g fill="#1E293B">
              <rect x="24" y="44" width="80" height="2" />
              <rect x="24" y="62" width="80" height="2" />
              <rect x="24" y="80" width="80" height="2" />
            </g>
            {/* Glowing live signal bars */}
            <rect x="30" y="72" width="10" height="18" fill="#38BDF8" />
            <rect x="46" y="56" width="10" height="34" fill="#14B8A6" />
            <rect x="62" y="64" width="10" height="26" fill="#F59E0B" />
            <rect x="78" y="40" width="10" height="50" fill="#5EEAD4" />
            <rect x="92" y="34" width="6" height="6" fill="#FB7185" />
            {/* Trend line dots */}
            <rect x="34" y="60" width="6" height="4" fill="#FDE68A" />
            <rect x="48" y="46" width="6" height="4" fill="#FDE68A" />
            <rect x="64" y="52" width="6" height="4" fill="#FDE68A" />
            <rect x="80" y="32" width="6" height="4" fill="#FDE68A" />
          </PixelBadgeBase>
        </svg>
      );

    case 'contact':
      return (
        <svg width={s} height={s} viewBox="0 0 128 128" shapeRendering="crispEdges" className="pixel-art">
          <PixelBadgeBase id="contact" top="#38BDF8" mid="#0284C7" baseBottom="#0C4A6E" rim="#BAE6FD">
            {/* Envelope drop shadow */}
            <rect x="20" y="88" width="90" height="8" fill="#06293F" opacity="0.6" />
            {/* Cream envelope body */}
            <rect x="16" y="32" width="96" height="62" fill="#0D0B18" />
            <rect x="20" y="36" width="88" height="54" fill="#FAF8F3" />
            {/* Bottom fold shading */}
            <rect x="20" y="80" width="88" height="10" fill="#E2E8F0" />
            {/* Diagonal teal envelope fold lines */}
            <g fill="#0F766E">
              <rect x="22" y="38" width="8" height="6" />
              <rect x="28" y="42" width="8" height="6" />
              <rect x="34" y="46" width="8" height="6" />
              <rect x="40" y="50" width="8" height="6" />
              <rect x="46" y="54" width="8" height="6" />
              <rect x="52" y="58" width="8" height="6" />
              <rect x="58" y="62" width="12" height="6" />
              <rect x="68" y="58" width="8" height="6" />
              <rect x="74" y="54" width="8" height="6" />
              <rect x="80" y="50" width="8" height="6" />
              <rect x="86" y="46" width="8" height="6" />
              <rect x="92" y="42" width="8" height="6" />
              <rect x="98" y="38" width="8" height="6" />
            </g>
            {/* Inner bottom corner creases */}
            <g fill="#CBD5E1">
              <rect x="24" y="78" width="10" height="4" />
              <rect x="32" y="74" width="10" height="4" />
              <rect x="94" y="78" width="10" height="4" />
              <rect x="86" y="74" width="10" height="4" />
            </g>
            {/* Glowing coral wax seal stamp */}
            <rect x="50" y="52" width="28" height="26" fill="#0D0B18" />
            <rect x="54" y="50" width="20" height="30" fill="#0D0B18" />
            <rect x="54" y="54" width="20" height="22" fill="#E8795A" />
            <rect x="52" y="56" width="24" height="18" fill="#E8795A" />
            <rect x="56" y="56" width="16" height="6" fill="#FDBA74" />
            <rect x="60" y="62" width="8" height="6" fill="#FFF7ED" />
            <rect x="62" y="60" width="4" height="10" fill="#FFF7ED" />
            {/* Tiny corner stamp */}
            <rect x="86" y="72" width="14" height="12" fill="#94A3B8" opacity="0.55" />
          </PixelBadgeBase>
        </svg>
      );
  }
}
