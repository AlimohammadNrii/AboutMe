import * as THREE from 'three';
import { MATERIAL_BY_ID } from '../../data/materials';

/* ──────────────────────────────────────────────────────────────
   Physically based surface library.
   Every map is generated procedurally (colour + bump + roughness)
   so the studio renders real PBR surfaces with no external assets.
   ────────────────────────────────────────────────────────────── */

export type SurfaceKind =
  | 'wood'
  | 'marble'
  | 'stone'
  | 'concrete'
  | 'fabric'
  | 'velvet'
  | 'leather'
  | 'metal'
  | 'glass'
  | 'ceramic'
  | 'plaster'
  | 'terrazzo'
  | 'carpet'
  | 'rattan';

const TEX_KIND: Record<string, SurfaceKind> = {
  WOOD: 'wood',
  MARBLE: 'marble',
  GRANITE: 'stone',
  QUARTZ: 'marble',
  CERAMIC: 'ceramic',
  PORCELAIN: 'ceramic',
  CONCRETE: 'concrete',
  STONE: 'stone',
  GLASS: 'glass',
  METAL: 'metal',
  FABRIC: 'fabric',
  LEATHER: 'leather',
  WALLPAPER: 'plaster',
  PAINT: 'plaster',
  TERRAZZO: 'terrazzo',
};

const SIZE = 320;
const cache = new Map<string, { map: THREE.Texture; bump: THREE.Texture; rough: THREE.Texture }>();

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

const shade = (hex: string, amount: number) => {
  const color = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  color.getHSL(hsl);
  color.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + amount)));
  return `#${color.getHexString()}`;
};

const surface = (size = SIZE) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  return canvas;
};

function toTexture(canvas: HTMLCanvasElement, srgb: boolean) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/* ── individual surface painters ─────────────────────────────── */

function paintWood(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number) {
  const random = rng(seed);
  const dark = secondary || shade(color, -0.1);
  const light = shade(color, 0.09);
  const plank = 64;
  for (let y = 0; y < SIZE; y += plank) {
    ctx.fillStyle = shade(color, (random() - 0.5) * 0.07);
    ctx.fillRect(0, y, SIZE, plank);
    bump.fillStyle = `rgb(${120 + Math.round(random() * 40)},${120 + Math.round(random() * 40)},${120})`;
    bump.fillRect(0, y, SIZE, plank);

    // grain: long catmull-ish strokes following the plank direction
    for (let i = 0; i < 34; i++) {
      const gy = y + 4 + random() * (plank - 8);
      const alpha = 0.05 + random() * 0.14;
      ctx.strokeStyle = i % 3 === 0 ? light : dark;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 0.6 + random() * 1.5;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const amp = 1 + random() * 3;
      const freq = 0.012 + random() * 0.02;
      for (let x = 0; x <= SIZE; x += 8) {
        ctx.lineTo(x, gy + Math.sin(x * freq + i) * amp);
      }
      ctx.stroke();

      bump.strokeStyle = i % 3 === 0 ? 'rgb(170,170,170)' : 'rgb(80,80,80)';
      bump.globalAlpha = alpha * 1.6;
      bump.lineWidth = 0.6 + random() * 1.6;
      bump.beginPath();
      bump.moveTo(0, gy);
      for (let x = 0; x <= SIZE; x += 8) {
        bump.lineTo(x, gy + Math.sin(x * freq + i) * amp);
      }
      bump.stroke();
    }

    // occasional knot
    if (random() > 0.72) {
      const kx = random() * SIZE;
      const ky = y + plank / 2;
      const r = 3 + random() * 6;
      const grad = ctx.createRadialGradient(kx, ky, 0, kx, ky, r * 2.4);
      grad.addColorStop(0, shade(dark, -0.08));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(kx, ky, r * 2.4, r * 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // board seam
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = shade(dark, -0.14);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(SIZE, y + 0.5);
    ctx.stroke();
    bump.globalAlpha = 0.9;
    bump.strokeStyle = 'rgb(20,20,20)';
    bump.lineWidth = 2;
    bump.beginPath();
    bump.moveTo(0, y + 0.5);
    bump.lineTo(SIZE, y + 0.5);
    bump.stroke();
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

function paintMarble(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number) {
  const random = rng(seed);
  const vein = secondary || shade(color, -0.2);
  const warm = shade(color, 0.03);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);

  for (let i = 0; i < 14; i++) {
    const g = ctx.createRadialGradient(random() * SIZE, random() * SIZE, 0, random() * SIZE, random() * SIZE, 80 + random() * 160);
    g.addColorStop(0, warm);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SIZE, SIZE);
  }

  const drawVein = (width: number, alpha: number, tone: string) => {
    ctx.strokeStyle = tone;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    let x = random() * SIZE;
    let y = -10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    while (y < SIZE + 10) {
      x += (random() - 0.5) * 40;
      y += 6 + random() * 14;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    bump.strokeStyle = 'rgb(90,90,90)';
    bump.lineWidth = width * 1.4;
    bump.globalAlpha = alpha;
    bump.beginPath();
    ctx.lineWidth = width;
    bump.moveTo(x, 0);
    bump.stroke();
  };

  for (let i = 0; i < 7; i++) drawVein(0.8 + random() * 2.6, 0.14 + random() * 0.24, vein);
  for (let i = 0; i < 22; i++) drawVein(0.4 + random() * 0.9, 0.05 + random() * 0.12, shade(vein, 0.08));

  // hairline speckle
  for (let i = 0; i < 1400; i++) {
    ctx.globalAlpha = 0.03 + random() * 0.06;
    ctx.fillStyle = random() > 0.5 ? shade(vein, 0.1) : shade(color, 0.12);
    ctx.fillRect(random() * SIZE, random() * SIZE, 1, 1);
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

function paintStone(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number, slabs: boolean) {
  const random = rng(seed);
  const dark = secondary || shade(color, -0.12);
  const light = shade(color, 0.1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);

  for (let i = 0; i < 3200; i++) {
    ctx.globalAlpha = 0.04 + random() * 0.1;
    ctx.fillStyle = random() > 0.5 ? dark : light;
    const r = 0.6 + random() * 2.6;
    ctx.beginPath();
    ctx.arc(random() * SIZE, random() * SIZE, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // soft mottling
  for (let i = 0; i < 26; i++) {
    const g = ctx.createRadialGradient(random() * SIZE, random() * SIZE, 0, random() * SIZE, random() * SIZE, 40 + random() * 90);
    g.addColorStop(0, random() > 0.5 ? light : dark);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SIZE, SIZE);
  }
  if (slabs) {
    for (let y = 0; y < SIZE; y += 170) {
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = shade(dark, -0.12);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(SIZE, y + 0.5);
      ctx.stroke();
      bump.globalAlpha = 0.9;
      bump.strokeStyle = 'rgb(30,30,30)';
      bump.lineWidth = 2;
      bump.beginPath();
      bump.moveTo(0, y + 0.5);
      bump.lineTo(SIZE, y + 0.5);
      bump.stroke();
    }
  }
  for (let i = 0; i < 900; i++) {
    bump.globalAlpha = 0.05 + random() * 0.12;
    bump.fillStyle = random() > 0.5 ? 'rgb(190,190,190)' : 'rgb(70,70,70)';
    bump.fillRect(random() * SIZE, random() * SIZE, 1 + random() * 2, 1 + random() * 2);
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

function paintFabric(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number, velvet: boolean) {
  const random = rng(seed);
  const dark = secondary || shade(color, -0.09);
  const light = shade(color, 0.07);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);
  bump.fillStyle = 'rgb(128,128,128)';
  bump.fillRect(0, 0, SIZE, SIZE);

  const step = velvet ? 6 : 4;
  for (let x = 0; x < SIZE; x += step) {
    for (let y = 0; y < SIZE; y += step) {
      const over = ((x / step) + (y / step)) % 2 === 0;
      ctx.globalAlpha = 0.1 + random() * 0.06;
      ctx.fillStyle = over ? light : dark;
      ctx.fillRect(x, y, step - 0.6, step - 0.6);
      bump.globalAlpha = 0.55;
      bump.fillStyle = over ? 'rgb(210,210,210)' : 'rgb(60,60,60)';
      bump.fillRect(x, y, step - 0.6, step - 0.6);
    }
  }
  // slub / yarn irregularity
  for (let i = 0; i < 2200; i++) {
    ctx.globalAlpha = 0.03 + random() * 0.07;
    ctx.strokeStyle = random() > 0.5 ? light : dark;
    const x = random() * SIZE;
    const y = random() * SIZE;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (random() > 0.5 ? step : 0), y + (random() > 0.5 ? 0 : step));
    ctx.stroke();
  }
  if (velvet) {
    for (let i = 0; i < 40; i++) {
      const g = ctx.createLinearGradient(0, random() * SIZE, SIZE, random() * SIZE);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.07)');
      g.addColorStop(1, 'rgba(0,0,0,0.06)');
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, SIZE, SIZE);
    }
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

function paintLeather(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number) {
  const random = rng(seed);
  const dark = secondary || shade(color, -0.12);
  const light = shade(color, 0.08);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);
  bump.fillStyle = 'rgb(128,128,128)';
  bump.fillRect(0, 0, SIZE, SIZE);

  for (let i = 0; i < 2400; i++) {
    const x = random() * SIZE;
    const y = random() * SIZE;
    const r = 1.6 + random() * 4.4;
    ctx.globalAlpha = 0.1 + random() * 0.12;
    ctx.fillStyle = random() > 0.5 ? light : dark;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.6 + random() * 0.5), random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();

    bump.globalAlpha = 0.5;
    bump.strokeStyle = 'rgb(60,60,60)';
    bump.lineWidth = 1;
    bump.beginPath();
    bump.ellipse(x, y, r, r * 0.8, random() * Math.PI, 0, Math.PI * 2);
    bump.stroke();
    bump.fillStyle = 'rgb(190,190,190)';
    bump.beginPath();
    bump.ellipse(x, y, r * 0.8, r * 0.6, 0, 0, Math.PI * 2);
    bump.fill();
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

function paintMetal(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number) {
  const random = rng(seed);
  const light = shade(color, 0.12);
  const dark = secondary || shade(color, -0.1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);
  bump.fillStyle = 'rgb(128,128,128)';
  bump.fillRect(0, 0, SIZE, SIZE);
  for (let x = 0; x < SIZE; x += 1) {
    const a = 0.04 + random() * 0.12;
    ctx.globalAlpha = a;
    ctx.strokeStyle = random() > 0.5 ? light : dark;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (random() - 0.5) * 2, SIZE);
    ctx.stroke();
    bump.globalAlpha = a;
    bump.strokeStyle = random() > 0.5 ? 'rgb(200,200,200)' : 'rgb(70,70,70)';
    bump.beginPath();
    bump.moveTo(x, 0);
    bump.lineTo(x, SIZE);
    bump.stroke();
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

function paintCeramic(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number) {
  const random = rng(seed);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);
  bump.fillStyle = 'rgb(128,128,128)';
  bump.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 2400; i++) {
    ctx.globalAlpha = 0.02 + random() * 0.04;
    ctx.fillStyle = random() > 0.5 ? shade(color, 0.08) : (secondary || shade(color, -0.06));
    ctx.fillRect(random() * SIZE, random() * SIZE, 2, 2);
    bump.globalAlpha = 0.04;
    bump.fillStyle = random() > 0.5 ? 'rgb(180,180,180)' : 'rgb(80,80,80)';
    bump.fillRect(random() * SIZE, random() * SIZE, 2, 2);
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

function paintTerrazzo(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number) {
  const random = rng(seed);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);
  bump.fillStyle = 'rgb(128,128,128)';
  bump.fillRect(0, 0, SIZE, SIZE);
  const palette = [secondary || '#C9B9A3', shade(color, -0.2), '#8B8478', '#C9A579', '#EFEBE4', '#3A352E'];
  for (let i = 0; i < 900; i++) {
    const x = random() * SIZE;
    const y = random() * SIZE;
    const r = 2 + random() * 7;
    ctx.globalAlpha = 0.55 + random() * 0.35;
    ctx.fillStyle = palette[Math.floor(random() * palette.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.5 + random() * 0.5), random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    bump.globalAlpha = 0.4;
    bump.fillStyle = 'rgb(170,170,170)';
    bump.beginPath();
    bump.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2);
    bump.fill();
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

function paintCarpet(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number) {
  const random = rng(seed);
  const dark = secondary || shade(color, -0.08);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);
  bump.fillStyle = 'rgb(128,128,128)';
  bump.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 16000; i++) {
    const x = random() * SIZE;
    const y = random() * SIZE;
    ctx.globalAlpha = 0.06 + random() * 0.14;
    ctx.strokeStyle = random() > 0.5 ? shade(color, 0.1) : dark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (random() - 0.5) * 3, y + 2 + random() * 3);
    ctx.stroke();
    bump.globalAlpha = 0.3;
    bump.strokeStyle = random() > 0.5 ? 'rgb(200,200,200)' : 'rgb(60,60,60)';
    bump.beginPath();
    bump.moveTo(x, y);
    bump.lineTo(x + (random() - 0.5) * 3, y + 2 + random() * 3);
    bump.stroke();
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

function paintRattan(ctx: CanvasRenderingContext2D, bump: CanvasRenderingContext2D, color: string, secondary: string, seed: number) {
  const random = rng(seed);
  const dark = secondary || shade(color, -0.14);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, SIZE, SIZE);
  bump.fillStyle = 'rgb(128,128,128)';
  bump.fillRect(0, 0, SIZE, SIZE);
  const band = 22;
  for (let y = 0; y < SIZE; y += band) {
    for (let x = 0; x < SIZE; x += band) {
      const horiz = (x / band + y / band) % 2 === 0;
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = horiz ? shade(color, 0.08) : dark;
      ctx.fillRect(x, y, band - 2, band - 2);
      bump.globalAlpha = 0.5;
      bump.fillStyle = horiz ? 'rgb(200,200,200)' : 'rgb(70,70,70)';
      bump.fillRect(x, y, band - 2, band - 2);
    }
  }
  ctx.globalAlpha = 1;
  bump.globalAlpha = 1;
}

/* ── texture set + material factory ──────────────────────────── */

export function surfaceMaps(kind: SurfaceKind | string, color: string, secondary?: string | null) {
  const k = (kind in TEX_KIND ? TEX_KIND[kind] : kind) as SurfaceKind;
  const key = `${k}:${color}:${secondary ?? ''}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const c = surface();
  const b = surface();
  const r = surface();
  const ctx = c.getContext('2d')!;
  const bctx = b.getContext('2d')!;
  const rctx = r.getContext('2d')!;
  const seed = hash(key);
  const sec = secondary || shade(color, -0.12);

  switch (k) {
    case 'wood':
      paintWood(ctx, bctx, color, sec, seed);
      break;
    case 'marble':
      paintMarble(ctx, bctx, color, sec, seed);
      break;
    case 'stone':
      paintStone(ctx, bctx, color, sec, seed, true);
      break;
    case 'concrete':
      paintStone(ctx, bctx, color, sec, seed, false);
      break;
    case 'velvet':
      paintFabric(ctx, bctx, color, sec, seed, true);
      break;
    case 'fabric':
      paintFabric(ctx, bctx, color, sec, seed, false);
      break;
    case 'leather':
      paintLeather(ctx, bctx, color, sec, seed);
      break;
    case 'metal':
      paintMetal(ctx, bctx, color, sec, seed);
      break;
    case 'terrazzo':
      paintTerrazzo(ctx, bctx, color, sec, seed);
      break;
    case 'carpet':
      paintCarpet(ctx, bctx, color, sec, seed);
      break;
    case 'rattan':
      paintRattan(ctx, bctx, color, sec, seed);
      break;
    default:
      paintCeramic(ctx, bctx, color, sec, seed);
  }

  // roughness: fine-grained variance derived from the bump map
  rctx.drawImage(b, 0, 0);
  rctx.globalAlpha = 0.55;
  rctx.fillStyle = '#8a8a8a';
  rctx.fillRect(0, 0, SIZE, SIZE);
  rctx.globalAlpha = 1;

  const set = { map: toTexture(c, true), bump: toTexture(b, false), rough: toTexture(r, false) };
  cache.set(key, set);
  return set;
}

export type SurfaceOptions = {
  kind?: SurfaceKind | string;
  color?: string;
  secondary?: string | null;
  roughness?: number;
  metalness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  bumpScale?: number;
  opacity?: number;
  transparent?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
  side?: THREE.Side;
  texture?: boolean;
};

/** A physically based material. Textures are shared and cached; materials are per-object. */
export function surfaceMaterial({
  kind = 'fabric',
  color = '#CFC1AC',
  secondary,
  roughness = 0.72,
  metalness = 0,
  clearcoat = 0,
  clearcoatRoughness = 0.2,
  bumpScale = 0.02,
  opacity = 1,
  transparent,
  emissive,
  emissiveIntensity = 0,
  side = THREE.FrontSide,
  texture = true,
}: SurfaceOptions): THREE.MeshPhysicalMaterial {
  const k = (kind in TEX_KIND ? TEX_KIND[kind] : kind) as SurfaceKind;

  if (k === 'glass') {
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.03,
      metalness: 0,
      transmission: 0.92,
      thickness: 0.04,
      ior: 1.5,
      transparent: true,
      opacity: 0.6,
      side,
      envMapIntensity: 1.4,
    });
  }

  const maps = texture ? surfaceMaps(k, color, secondary) : null;
  const material = new THREE.MeshPhysicalMaterial({
    color: maps ? '#ffffff' : color,
    map: maps?.map ?? null,
    bumpMap: maps && bumpScale > 0 ? maps.bump : null,
    bumpScale,
    roughnessMap: maps ? maps.rough : null,
    roughness,
    metalness,
    clearcoat,
    clearcoatRoughness,
    side,
    transparent: transparent ?? opacity < 1,
    opacity,
    emissive: emissive ? new THREE.Color(emissive) : new THREE.Color('#000000'),
    emissiveIntensity,
    envMapIntensity: 1,
  });
  return material;
}

export function surfaceKindOf(materialId?: string | null, fallback: SurfaceKind = 'fabric'): SurfaceKind {
  const def = materialId ? MATERIAL_BY_ID[materialId] : undefined;
  if (!def) return fallback;
  return TEX_KIND[def.kind] ?? (def.texture as SurfaceKind) ?? fallback;
}

/** Material for an override id (from the material library) or a plain colour + kind. */
export function materialFor(
  materialId: string | null | undefined,
  color: string | null | undefined,
  fallbackKind: SurfaceKind = 'fabric',
): THREE.MeshPhysicalMaterial {
  const def = materialId ? MATERIAL_BY_ID[materialId] : undefined;
  if (def) {
    return surfaceMaterial({
      kind: TEX_KIND[def.kind] ?? (def.texture as SurfaceKind) ?? fallbackKind,
      color: color ?? def.color,
      secondary: def.secondary,
      roughness: def.roughness,
      metalness: def.metalness,
      clearcoat: def.category === 'STONE' ? 0.35 : 0,
      clearcoatRoughness: 0.25,
    });
  }
  return surfaceMaterial({ kind: fallbackKind, color: color ?? '#CFC1AC' });
}

/** Guess an upholstery surface from a product's material string. */
export function upholsteryKind(material: string | undefined): SurfaceKind {
  if (!material) return 'fabric';
  if (/leather/i.test(material)) return 'leather';
  if (/velvet/i.test(material)) return 'velvet';
  if (/wool|boucl|linen|fabric|weave|cotton|textile/i.test(material)) return 'fabric';
  return 'fabric';
}

/** Free geometries + materials inside a built model, keeping shared textures alive. */
export function disposeModel(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (!material) return;
    const list = Array.isArray(material) ? material : [material];
    list.forEach((item) => item.dispose());
  });
}
