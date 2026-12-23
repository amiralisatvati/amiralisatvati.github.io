import * as THREE from 'three';

/**
 * Generates procedural canvas textures with zero external image requests.
 */
export function createDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.fillStyle = '#14171E';
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric rings
  const radii = [470, 415, 315, 210, 120];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx === 1 ? 'rgba(245, 158, 11, 0.36)' : 'rgba(243, 240, 232, 0.14)';
    ctx.lineWidth = idx === 0 ? 3 : 1.5;
    ctx.stroke();
  });

  // Fine azimuth tick marks
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const major = i % 10 === 0;
    const mid = i % 5 === 0;
    const rOuter = 466;
    const rInner = major ? 426 : mid ? 442 : 454;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * rInner, c + Math.sin(a) * rInner);
    ctx.lineTo(c + Math.cos(a) * rOuter, c + Math.sin(a) * rOuter);
    ctx.strokeStyle = major
      ? 'rgba(245, 158, 11, 0.72)'
      : 'rgba(243, 240, 232, 0.25)';
    ctx.lineWidth = major ? 2.5 : 1.2;
    ctx.stroke();

    if (major) {
      const deg = String((i / 120) * 360).padStart(3, '0');
      ctx.save();
      ctx.translate(c + Math.cos(a) * 388, c + Math.sin(a) * 388);
      ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = 'rgba(243, 240, 232, 0.58)';
      ctx.font = '500 20px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(deg, 0, 0);
      ctx.restore();
    }
  }

  // Orthogonal crosshairs
  ctx.strokeStyle = 'rgba(15, 118, 110, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(c - 400, c);
  ctx.lineTo(c + 400, c);
  ctx.moveTo(c, c - 400);
  ctx.lineTo(c, c + 400);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createFloorGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0B0D11';
  ctx.fillRect(0, 0, size, size);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(243, 240, 232, 0.045)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Tiny intersection ticks
  ctx.fillStyle = 'rgba(243, 240, 232, 0.14)';
  for (let x = 0; x <= size; x += step * 2) {
    for (let y = 0; y <= size; y += step * 2) {
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(22, 22);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createContactShadowTexture(color = 'rgba(0, 0, 0, 0.65)'): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 120);
  g.addColorStop(0, color);
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createGlowDiscTexture(hex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = new THREE.Color(hex);
  const r = Math.round(c.r * 255);
  const g = Math.round(c.g * 255);
  const b = Math.round(c.b * 255);

  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.45)`);
  grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.14)`);
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
