import { useEffect, useRef } from 'react';

interface Point {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  r: number;
  color: string;
  phase: number;
  speed: number;
}

/**
 * Delicate interactive canvas background for the Hero section.
 * Draws a calm scatter plot, faint regression curve, and subtle Gaussian halo
 * that gently react to pointer position without distracting from typography.
 */
export function StatisticalCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let animId = 0;
    let time = 0;
    const pointer = { x: -9999, y: -9999, active: false };
    let points: Point[] = [];

    const palette = [
      'rgba(243, 240, 232, 0.34)',
      'rgba(15, 118, 110, 0.55)',
      'rgba(245, 158, 11, 0.42)',
      'rgba(232, 121, 90, 0.42)',
    ];

    const seedPoints = () => {
      const count = width < 768 ? 34 : 62;
      points = [];
      for (let i = 0; i < count; i++) {
        // Cluster softly along a rising diagonal regression curve
        const t = i / Math.max(1, count - 1);
        const spread = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const spreadNorm = spread - Math.floor(spread) - 0.5;
        const curveY = 0.78 - 0.52 * t + Math.sin(t * Math.PI * 1.8) * 0.08;
        const x = (0.04 + t * 0.92 + spreadNorm * 0.08) * width;
        const y = (curveY + spreadNorm * 0.28) * height;
        points.push({
          x,
          y,
          baseX: x,
          baseY: y,
          r: 1.5 + (i % 3) * 0.9,
          color: palette[i % palette.length],
          phase: i * 0.7,
          speed: 0.4 + (i % 5) * 0.14,
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedPoints();
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Faint coordinate axes lines
      ctx.strokeStyle = 'rgba(243, 240, 232, 0.05)';
      ctx.lineWidth = 1;
      const axisY = height * 0.82;
      const axisX = width * 0.08;
      ctx.beginPath();
      ctx.moveTo(axisX, height * 0.12);
      ctx.lineTo(axisX, axisY);
      ctx.lineTo(width * 0.94, axisY);
      ctx.stroke();

      // Tick marks
      for (let i = 1; i <= 8; i++) {
        const tx = axisX + ((width * 0.86) / 8) * i;
        ctx.beginPath();
        ctx.moveTo(tx, axisY);
        ctx.lineTo(tx, axisY + 5);
        ctx.stroke();
      }

      // Subtle smooth regression line
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(15, 118, 110, 0.34)';
      ctx.lineWidth = 1.5;
      const steps = 60;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = (0.06 + t * 0.88) * width;
        const wave = Math.sin(t * Math.PI * 1.8 + time * 0.4) * 0.015;
        const py =
          (0.78 - 0.52 * t + Math.sin(t * Math.PI * 1.8) * 0.08 + wave) * height;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Faint upper confidence band curve
      ctx.beginPath();
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = 'rgba(243, 240, 232, 0.09)';
      ctx.lineWidth = 1;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = (0.06 + t * 0.88) * width;
        const py =
          (0.68 - 0.52 * t + Math.sin(t * Math.PI * 1.8) * 0.08) * height;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Scatter points and delicate pointer-reactive residual links
      for (const p of points) {
        const driftX = prefersReduced ? 0 : Math.cos(time * p.speed + p.phase) * 5;
        const driftY = prefersReduced ? 0 : Math.sin(time * p.speed + p.phase) * 6;
        let targetX = p.baseX + driftX;
        let targetY = p.baseY + driftY;

        if (pointer.active) {
          const dx = targetX - pointer.x;
          const dy = targetY - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 0.1) {
            const force = (1 - dist / 140) * 14;
            targetX += (dx / dist) * force;
            targetY += (dy / dist) * force;

            ctx.beginPath();
            ctx.strokeStyle = `rgba(245, 158, 11, ${(1 - dist / 140) * 0.25})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(targetX, targetY);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        p.x = targetX;
        p.y = targetY;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
    };

    const tick = () => {
      time += 0.016;
      drawFrame();
      animId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active =
        pointer.x >= 0 &&
        pointer.x <= rect.width &&
        pointer.y >= 0 &&
        pointer.y <= rect.height;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    resize();
    drawFrame();

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    if (!prefersReduced) {
      animId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
