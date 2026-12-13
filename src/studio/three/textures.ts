import * as THREE from 'three';

const cache = new Map<string, THREE.Texture>();

const hash = (value: string) => {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const rng = (seed: number) => {
  let s = seed || 1;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
};

function shade(hex: string, amount: number) {
  const color = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  color.getHSL(hsl);
  color.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + amount)));
  return `#${color.getHexString()}`;
}

/**
 * Procedural surface textures: no external assets, no broken images.
 * Each texture is generated once per material + colour and cached.
 */
export function surfaceTexture(kind: string, color: string, secondary?: string | null): THREE.Texture {
  const key = `${kind}:${color}:${secondary ?? ''}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const random = rng(hash(key));
  const dark = secondary ?? shade(color, -0.12);
  const light = shade(color, 0.1);

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);

  if (kind === 'wood') {
    const plankHeight = 42;
    for (let y = 0; y < size; y += plankHeight) {
      ctx.fillStyle = shade(color, (random() - 0.5) * 0.06);
      ctx.fillRect(0, y, size, plankHeight);
      ctx.strokeStyle = dark;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
      for (let i = 0; i < 26; i++) {
        const gy = y + random() * plankHeight;
        ctx.globalAlpha = 0.08 + random() * 0.1;
        ctx.strokeStyle = i % 2 ? dark : light;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        for (let x = 0; x <= size; x += 16) {
          ctx.lineTo(x, gy + Math.sin((x + i * 20) / 24) * 1.4);
        }
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  } else if (kind === 'marble') {
    for (let i = 0; i < 9; i++) {
      ctx.strokeStyle = i % 2 ? dark : light;
      ctx.globalAlpha = 0.18 + random() * 0.25;
      ctx.lineWidth = 0.6 + random() * 2.2;
      ctx.beginPath();
      let x = random() * size;
      let y = 0;
      ctx.moveTo(x, y);
      while (y < size) {
        x += (random() - 0.5) * 34;
        y += 10 + random() * 18;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (kind === 'stone' || kind === 'concrete') {
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = random() > 0.5 ? dark : light;
      ctx.globalAlpha = 0.05 + random() * 0.12;
      const r = random() * 2.4;
      ctx.beginPath();
      ctx.arc(random() * size, random() * size, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (kind === 'stone') {
      for (let y = 0; y < size; y += 18) {
        ctx.globalAlpha = 0.08;
        ctx.strokeStyle = dark;
        ctx.beginPath();
        ctx.moveTo(0, y + random() * 4);
        ctx.lineTo(size, y + random() * 4);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  } else if (kind === 'fabric') {
    ctx.globalAlpha = 0.12;
    for (let x = 0; x < size; x += 4) {
      ctx.strokeStyle = x % 8 === 0 ? dark : light;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    for (let y = 0; y < size; y += 4) {
      ctx.strokeStyle = y % 8 === 0 ? light : dark;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (kind === 'terrazzo') {
    for (let i = 0; i < 420; i++) {
      const palette = [dark, light, '#8B8478', '#C9A579', '#EFEBE4'];
      ctx.fillStyle = palette[Math.floor(random() * palette.length)];
      ctx.globalAlpha = 0.4 + random() * 0.4;
      const w = 2 + random() * 7;
      ctx.beginPath();
      ctx.ellipse(random() * size, random() * size, w, w * (0.4 + random() * 0.6), random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (kind === 'metal') {
    for (let x = 0; x < size; x += 1) {
      ctx.strokeStyle = random() > 0.5 ? light : dark;
      ctx.globalAlpha = 0.05 + random() * 0.08;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (kind === 'ceramic' || kind === 'plaster' || kind === 'paint') {
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = random() > 0.5 ? light : dark;
      ctx.globalAlpha = 0.03 + random() * 0.05;
      ctx.fillRect(random() * size, random() * size, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  cache.set(key, texture);
  return texture;
}

export function textureFor(materialId: string, color: string, kind: string, secondary?: string | null) {
  const texture = surfaceTexture(kind, color, secondary);
  const clone = texture.clone();
  clone.needsUpdate = true;
  clone.wrapS = THREE.RepeatWrapping;
  clone.wrapT = THREE.RepeatWrapping;
  clone.repeat.set(3, 3);
  return clone;
}
