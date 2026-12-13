import * as THREE from 'three';
import {
  aoPlane,
  box,
  cushion,
  cyl,
  glow,
  group,
  lathe,
  leg,
  legsAt,
  mesh,
  metal,
  painted,
  sphere,
  stoneSurface,
  timber,
  upholstery,
  type BuildArgs,
} from './core';
import { materialFor, surfaceMaterial } from '../pbr';

const BRASS = '#B08A5E';
const STEEL = '#2B2823';

/* ── screens & media ─────────────────────────────────────────── */

export function buildTv(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const g = new THREE.Group();
  const bezel = metal('#171512', 0.35, 0.5);
  g.add(box(w, h, Math.max(0.03, d * 0.5), bezel, [0, h / 2, 0], [0, 0, 0], 0.006));
  const screen = surfaceMaterial({ kind: 'glass', color: '#0A0D10', opacity: 1, transparent: false });
  screen.roughness = 0.06;
  screen.metalness = 0.1;
  screen.envMapIntensity = 1.6;
  screen.emissive = new THREE.Color('#0E1720');
  screen.emissiveIntensity = 0.35;
  g.add(box(w - 0.03, h - 0.03, 0.004, screen, [0, h / 2, d * 0.25 + 0.003], [0, 0, 0], 0.002));
  // rear housing + wall bracket
  g.add(box(w * 0.4, h * 0.4, 0.05, painted('#201D1A', 0.6), [0, h / 2, -d * 0.3], [0, 0, 0], 0.008));
  g.add(box(0.1, h * 0.5, 0.02, metal(STEEL, 0.4, 0.7), [0, h / 2, -d * 0.42], [0, 0, 0], 0.004));
  return g;
}

export function buildRug(o: BuildArgs): THREE.Group {
  const { w, d } = o;
  const pile = materialFor(o.materialId, o.color, 'carpet');
  const g = new THREE.Group();
  g.add(box(w, 0.014, d, pile, [0, 0.007, 0], [0, 0, 0], 0.004));
  // border
  const border = upholstery(o.accent, 'fabric', 0.98);
  g.add(box(w - 0.04, 0.002, 0.02, border, [0, 0.015, d / 2 - 0.06], [0, 0, 0], 0.001));
  g.add(box(w - 0.04, 0.002, 0.02, border, [0, 0.015, -d / 2 + 0.06], [0, 0, 0], 0.001));
  g.add(box(0.02, 0.002, d - 0.04, border, [w / 2 - 0.06, 0.015, 0], [0, 0, 0], 0.001));
  g.add(box(0.02, 0.002, d - 0.04, border, [-w / 2 + 0.06, 0.015, 0], [0, 0, 0], 0.001));
  // fringe
  const fringe = painted(o.accent, 0.95);
  const count = Math.max(12, Math.round(w / 0.05));
  for (let i = 0; i < count; i++) {
    const x = -w / 2 + (w / count) * (i + 0.5);
    [-1, 1].forEach((side) => {
      g.add(cyl(0.004, 0.004, 0.05, fringe, [x, 0.006, side * (d / 2 + 0.02)], [Math.PI / 2, 0, 0], 5));
    });
  }
  return g;
}

/* ── greenery ────────────────────────────────────────────────── */

function leaf(material: THREE.Material, position: [number, number, number], rotation: [number, number, number], size: number) {
  const m = mesh(new THREE.SphereGeometry(size, 10, 8), material, position, rotation);
  m.scale.set(1, 0.14, 0.55);
  return m;
}

export function buildPlant(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const potH = Math.min(0.42, h * 0.34);
  const pot = materialFor(o.materialId, o.color, 'ceramic');
  g.add(lathe([[0, 0], [w * 0.34, 0], [w * 0.42, potH * 0.9], [w * 0.44, potH], [w * 0.4, potH]], pot, [0, 0, 0], 36));
  g.add(cyl(w * 0.38, w * 0.38, 0.02, painted('#3A2E24', 0.95), [0, potH - 0.01, 0], [0, 0, 0], 24));

  const stemMat = timber('#4C5B3C', 'wood', 0.8);
  const leafMat = surfaceMaterial({ kind: 'fabric', color: '#3F5A38', roughness: 0.72, bumpScale: 0.004 });
  const leafMat2 = surfaceMaterial({ kind: 'fabric', color: '#55704A', roughness: 0.75, bumpScale: 0.004 });

  const crownH = h - potH;
  const stems = 5;
  for (let i = 0; i < stems; i++) {
    const angle = (i / stems) * Math.PI * 2;
    const lean = 0.1 + (i % 2) * 0.1;
    const height = crownH * (0.7 + ((i * 7) % 5) * 0.06);
    const x = Math.cos(angle) * 0.04;
    const z = Math.sin(angle) * 0.04;
    const stem = cyl(0.008, 0.011, height, stemMat, [x, potH + height / 2, z], [0, 0, 0], 8);
    stem.rotation.z = Math.cos(angle) * lean * 0.6;
    stem.rotation.x = -Math.sin(angle) * lean * 0.6;
    g.add(stem);
    for (let j = 0; j < 4; j++) {
      const t = 0.35 + j * 0.2;
      const lx = x + Math.cos(angle) * lean * t * height * 0.8;
      const lz = z + Math.sin(angle) * lean * t * height * 0.8;
      const size = w * (0.3 - j * 0.03);
      g.add(
        leaf(
          j % 2 ? leafMat : leafMat2,
          [lx + Math.cos(angle + 1.2) * size * 0.6, potH + height * t, lz + Math.sin(angle + 1.2) * size * 0.6],
          [Math.sin(angle) * 0.4, angle + 1.2, 0.5],
          size,
        ),
      );
    }
  }
  g.add(aoPlane(w * 1.4, w * 1.4));
  return g;
}

export function buildTree(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const trunk = timber('#5B4636', 'wood', 0.85);
  g.add(cyl(w * 0.045, w * 0.075, h * 0.62, trunk, [0, h * 0.31, 0], [0, 0, 0], 14));
  const canopy = surfaceMaterial({ kind: 'fabric', color: '#3F5A38', roughness: 0.9, bumpScale: 0.01 });
  const canopy2 = surfaceMaterial({ kind: 'fabric', color: '#4E6B42', roughness: 0.9, bumpScale: 0.01 });
  const blobs: [number, number, number, number][] = [
    [0, h * 0.74, 0, w * 0.42],
    [w * 0.24, h * 0.66, w * 0.12, w * 0.28],
    [-w * 0.26, h * 0.68, -w * 0.1, w * 0.26],
    [w * 0.06, h * 0.88, -w * 0.14, w * 0.24],
  ];
  blobs.forEach(([x, y, z, r], index) => {
    const m = mesh(new THREE.IcosahedronGeometry(r, 2), index % 2 ? canopy2 : canopy, [x, y, z]);
    m.scale.set(1, 0.86, 1);
    g.add(m);
  });
  g.add(aoPlane(w, w));
  return g;
}

/* ── lighting fixtures ───────────────────────────────────────── */

/** Pendants hang down from their mount point (the placement's Y). */
export function buildPendant(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const shadeMat = materialFor(o.materialId, o.color, 'metal');
  const g = new THREE.Group();
  const drop = Math.max(0.3, Number(o.config?.drop) || 0.72);
  g.add(cyl(0.004, 0.004, drop, metal(STEEL, 0.4, 0.6), [0, -drop / 2, 0], [0, 0, 0], 8));
  g.add(cyl(0.05, 0.05, 0.025, metal(STEEL, 0.4, 0.5), [0, -0.012, 0], [0, 0, 0], 20));
  g.add(
    lathe(
      [
        [0.012, -drop],
        [w * 0.18, -drop - h * 0.05],
        [w * 0.42, -drop - h * 0.7],
        [w * 0.5, -drop - h * 0.96],
        [w * 0.52, -drop - h],
      ],
      shadeMat,
      [0, 0, 0],
      40,
    ),
  );
  g.add(sphere(Math.min(0.06, w * 0.16), glow('#FFD9A0', 2.4), [0, -drop - h * 0.55, 0]));
  return g;
}

export function buildChandelier(o: BuildArgs): THREE.Group {
  const { w } = o;
  const g = new THREE.Group();
  const brass = metal(BRASS, 0.28, 0.95);
  const drop = Math.max(0.3, Number(o.config?.drop) || 0.85);
  g.add(cyl(0.005, 0.005, drop, brass, [0, -drop / 2, 0], [0, 0, 0], 8));
  g.add(cyl(0.05, 0.06, 0.05, brass, [0, -drop + 0.025, 0], [0, 0, 0], 20));
  const arms = 6;
  for (let i = 0; i < arms; i++) {
    const angle = (i / arms) * Math.PI * 2;
    const x = Math.cos(angle) * w * 0.4;
    const z = Math.sin(angle) * w * 0.4;
    const arm = cyl(0.008, 0.008, w * 0.42, brass, [x * 0.5, -drop, z * 0.5], [0, 0, 0], 8);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = -angle;
    g.add(arm);
    g.add(cyl(0.02, 0.02, 0.08, brass, [x, -drop + 0.04, z], [0, 0, 0], 12));
    g.add(sphere(Math.min(0.05, w * 0.09), glow('#FFD9A0', 2.2), [x, -drop + 0.1, z]));
  }
  g.add(cyl(w * 0.42, w * 0.42, 0.012, brass, [0, -drop, 0], [0, 0, 0], 40));
  return g;
}

export function buildCeilingLight(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const trim = metal('#D8D2C7', 0.35, 0.5);
  g.add(cyl(w / 2, w / 2, 0.03, trim, [0, -0.015, 0], [0, 0, 0], 40));
  const diffuser = surfaceMaterial({ kind: 'ceramic', color: '#FFF8EC', roughness: 0.4, emissive: '#FFE9C7', emissiveIntensity: 1.6 });
  g.add(cyl(w / 2 - 0.02, w / 2 - 0.02, Math.max(0.02, h * 0.4), diffuser, [0, -h * 0.2 - 0.02, 0], [0, 0, 0], 40));
  return g;
}

export function buildTrackLight(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const trim = metal(STEEL, 0.4, 0.6);
  g.add(box(w, 0.04, 0.06, trim, [0, -0.02, 0], [0, 0, 0], 0.008));
  const count = Math.max(2, Math.round(w / 0.5));
  for (let i = 0; i < count; i++) {
    const x = -w / 2 + (w / count) * (i + 0.5);
    g.add(cyl(0.045, 0.055, 0.14, trim, [x, -0.1, 0], [0, 0, 0], 20));
    g.add(cyl(0.04, 0.04, 0.005, glow('#FFD9A0', 2), [x, -0.17, 0], [0, 0, 0], 20));
  }
  return g;
}

export function buildSconce(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const trim = metal(BRASS, 0.3, 0.9);
  g.add(box(w * 0.3, h * 0.3, 0.02, trim, [0, 0, 0.01], [0, 0, 0], 0.004));
  g.add(cyl(w * 0.12, w * 0.12, h * 0.8, surfaceMaterial({ kind: 'ceramic', color: '#FFF8EC', roughness: 0.35, emissive: '#FFD9A0', emissiveIntensity: 1.5 }), [0, 0, h * 0.22], [0, 0, 0], 20));
  return g;
}

export function buildFloorLamp(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const brass = metal(BRASS, 0.3, 0.9);
  g.add(cyl(w * 0.3, w * 0.34, 0.025, brass, [0, 0.0125, 0], [0, 0, 0], 32));
  g.add(cyl(0.012, 0.012, h * 0.82, brass, [0, h * 0.41, 0], [0, 0, 0], 12));
  const shade = materialFor(o.materialId, o.color, 'fabric');
  g.add(lathe([[w * 0.28, 0], [w * 0.4, h * 0.2], [w * 0.42, h * 0.22], [w * 0.3, h * 0.22]], shade, [0, h * 0.78, 0], 36));
  g.add(sphere(0.05, glow('#FFD9A0', 2.2), [0, h * 0.88, 0]));
  g.add(aoPlane(w, w));
  return g;
}

export function buildTableLamp(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const base = materialFor(o.materialId, o.color, 'ceramic');
  g.add(lathe([[0, 0], [w * 0.28, 0], [w * 0.34, h * 0.3], [w * 0.18, h * 0.46], [w * 0.1, h * 0.5], [w * 0.1, h * 0.52]], base, [0, 0, 0], 32));
  g.add(cyl(0.01, 0.01, h * 0.16, metal(BRASS, 0.3, 0.9), [0, h * 0.58, 0], [0, 0, 0], 10));
  g.add(lathe([[w * 0.2, 0], [w * 0.34, h * 0.26], [w * 0.36, h * 0.28], [w * 0.22, h * 0.28]], upholstery('#F6EFE2', 'fabric', 0.9), [0, h * 0.64, 0], 32));
  g.add(sphere(0.045, glow('#FFD9A0', 2), [0, h * 0.78, 0]));
  return g;
}

export function buildLedStrip(o: BuildArgs): THREE.Group {
  const { w } = o;
  const g = new THREE.Group();
  g.add(box(w, 0.016, 0.016, glow('#FFE3B0', 2.6), [0, 0, 0], [0, 0, 0], 0.004));
  g.add(box(w, 0.022, 0.03, metal('#B9B4AA', 0.5, 0.4), [0, 0.02, 0], [0, 0, 0], 0.004));
  return g;
}

export function buildOutdoorLight(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const post = metal('#3A3733', 0.45, 0.7);
  g.add(cyl(0.05, 0.07, 0.12, post, [0, 0.06, 0], [0, 0, 0], 16));
  g.add(cyl(0.018, 0.022, h, post, [0, h / 2, 0], [0, 0, 0], 12));
  g.add(box(w * 0.5, h * 0.18, w * 0.5, glow('#FFD9A0', 1.8), [0, h, 0], [0, 0, 0], 0.01));
  g.add(box(w * 0.58, 0.02, w * 0.58, post, [0, h + h * 0.1, 0], [0, 0, 0], 0.004));
  return g;
}

/* ── decoration ──────────────────────────────────────────────── */

export function buildMirror(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const frame = materialFor(o.materialId, o.color, 'wood');
  const g = new THREE.Group();
  g.add(box(w + 0.05, h + 0.05, 0.03, frame, [0, h / 2, -0.015], [0, 0, 0], 0.008));
  const glassMat = surfaceMaterial({ kind: 'metal', color: '#DDE3E0', roughness: 0.02, metalness: 1 });
  glassMat.envMapIntensity = 2.2;
  g.add(box(w, h, 0.006, glassMat, [0, h / 2, 0.003], [0, 0, 0], 0.002));
  return g;
}

function artworkTexture(color: string, accent: string, seed: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#F3EEE4';
  ctx.fillRect(0, 0, 256, 320);
  let s = seed || 7;
  const random = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < 9; i++) {
    ctx.globalAlpha = 0.25 + random() * 0.6;
    ctx.fillStyle = i % 3 === 0 ? accent : color;
    const w = 30 + random() * 150;
    const h = 30 + random() * 190;
    ctx.beginPath();
    ctx.ellipse(random() * 256, random() * 320, w / 2, h / 2, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, 260);
  ctx.bezierCurveTo(90, 120, 160, 240, 236, 90);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function buildArtwork(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const frame = metal('#3A352E', 0.5, 0.4);
  g.add(box(w, h, 0.035, frame, [0, h / 2, 0], [0, 0, 0], 0.004));
  const canvasMat = new THREE.MeshStandardMaterial({
    map: artworkTexture(o.color, o.accent, Math.round(w * 1000 + h * 77)),
    roughness: 0.92,
    metalness: 0,
  });
  g.add(box(w - 0.07, h - 0.07, 0.008, canvasMat, [0, h / 2, 0.022], [0, 0, 0], 0.002));
  g.add(box(w - 0.05, h - 0.05, 0.002, painted('#F6F1E7', 0.95), [0, h / 2, 0.016], [0, 0, 0], 0.001));
  return g;
}

export function buildVase(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const body = materialFor(o.materialId, o.color, 'ceramic');
  const g = new THREE.Group();
  g.add(
    lathe(
      [
        [0, 0],
        [w * 0.32, 0],
        [w * 0.46, h * 0.28],
        [w * 0.42, h * 0.62],
        [w * 0.24, h * 0.9],
        [w * 0.26, h],
        [w * 0.22, h],
      ],
      body,
      [0, 0, 0],
      40,
    ),
  );
  // dried stems
  const stem = painted('#8A7B5E', 0.9);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const s = cyl(0.003, 0.004, h * 0.9, stem, [Math.cos(angle) * 0.03, h + h * 0.4, Math.sin(angle) * 0.03], [0, 0, 0], 5);
    s.rotation.z = Math.cos(angle) * 0.14;
    s.rotation.x = -Math.sin(angle) * 0.14;
    g.add(s);
  }
  return g;
}

export function buildClock(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  const rim = materialFor(o.materialId, o.color, 'metal');
  g.add(cyl(w / 2, w / 2, 0.035, rim, [0, h / 2, 0], [Math.PI / 2, 0, 0], 40));
  g.add(cyl(w / 2 - 0.03, w / 2 - 0.03, 0.038, painted('#F6F1E7', 0.85), [0, h / 2, 0.001], [Math.PI / 2, 0, 0], 40));
  g.add(box(0.008, h * 0.3, 0.004, painted('#26221E', 0.7), [0, h * 0.56, 0.022], [0, 0, 0], 0.001));
  g.add(box(w * 0.24, 0.008, 0.004, painted('#26221E', 0.7), [w * 0.09, h * 0.5, 0.022], [0, 0, 0], 0.001));
  return g;
}

export function buildCushion(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, o.fabricKind);
  const g = new THREE.Group();
  g.add(cushion(w, h, d, body, [0, h / 2, 0], Math.min(w, h, d) * 0.34));
  return g;
}

export function buildCurtain(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const fabric = materialFor(o.materialId, o.color, 'fabric');
  const g = new THREE.Group();
  g.add(cyl(0.012, 0.012, w + 0.1, metal(STEEL, 0.4, 0.7), [0, h, 0], [0, 0, Math.PI / 2], 12));
  const folds = Math.max(6, Math.round(w / 0.12));
  for (let i = 0; i < folds; i++) {
    const x = -w / 2 + (w / folds) * (i + 0.5);
    const depth = 0.05 + (i % 3) * 0.012;
    const fold = mesh(new THREE.CylinderGeometry(depth, depth, h, 12, 1, true), fabric, [x, h / 2, 0]);
    fold.scale.z = 0.55;
    g.add(fold);
  }
  return g;
}

export function buildBlind(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const fabric = materialFor(o.materialId, o.color, 'fabric');
  const g = new THREE.Group();
  const slats = Math.max(8, Math.round(h / 0.06));
  for (let i = 0; i < slats; i++) {
    const y = h - (h / slats) * (i + 0.5);
    g.add(box(w, 0.006, 0.045, fabric, [0, y, 0], [0.12, 0, 0], 0.002));
  }
  g.add(box(w, 0.04, 0.06, metal(STEEL, 0.4, 0.6), [0, h, 0], [0, 0, 0], 0.006));
  return g;
}

/* ── bathroom ────────────────────────────────────────────────── */

export function buildBathtub(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const shell = materialFor(o.materialId, o.color, 'ceramic');
  const g = new THREE.Group();
  g.add(box(w, h, d, shell, [0, h / 2, 0], [0, 0, 0], Math.min(h * 0.35, 0.12)));
  const inner = stoneSurface('#F2F5F4', 0.08, 'ceramic');
  g.add(box(w - 0.14, h * 0.62, d - 0.14, inner, [0, h * 0.72, 0], [0, 0, 0], 0.05));
  const water = surfaceMaterial({ kind: 'glass', color: '#BFD8D8', opacity: 0.55 });
  g.add(box(w - 0.2, 0.01, d - 0.2, water, [0, h * 0.56, 0], [0, 0, 0], 0.01));
  g.add(cyl(0.02, 0.02, 0.22, metal('#C9C6C0', 0.15, 0.95), [-w / 2 + 0.18, h + 0.11, -d / 2 + 0.14], [0, 0, 0], 12));
  g.add(box(0.16, 0.02, 0.03, metal('#C9C6C0', 0.15, 0.95), [-w / 2 + 0.24, h + 0.22, -d / 2 + 0.14], [0, 0, 0], 0.008));
  return g;
}

export function buildShower(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const g = new THREE.Group();
  const tile = materialFor(o.materialId, o.color, 'stone');
  g.add(box(w, 0.06, d, tile, [0, 0.03, 0], [0, 0, 0], 0.01));
  // tray lip
  g.add(box(w, 0.02, d, stoneSurface('#E7E1D6', 0.2), [0, 0.07, 0], [0, 0, 0], 0.01));
  const glassPanel = surfaceMaterial({ kind: 'glass', color: '#DCE7E6', opacity: 0.32 });
  g.add(box(w - 0.02, h - 0.1, 0.012, glassPanel, [0, h / 2, d / 2 - 0.006], [0, 0, 0], 0.002));
  g.add(box(0.012, h - 0.1, d - 0.02, glassPanel, [-w / 2 + 0.006, h / 2, 0], [0, 0, 0], 0.002));
  const chrome = metal('#C9C6C0', 0.12, 0.98);
  g.add(box(w - 0.02, 0.02, 0.03, chrome, [0, h - 0.08, d / 2 - 0.01], [0, 0, 0], 0.006));
  g.add(cyl(0.09, 0.09, 0.02, chrome, [0, h - 0.12, 0], [0, 0, 0], 24));
  g.add(cyl(0.012, 0.012, 0.3, chrome, [-w / 2 + 0.14, h * 0.55, -d / 2 + 0.1], [0, 0, 0], 10));
  return g;
}

export function buildToilet(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const china = materialFor(o.materialId, o.color, 'ceramic');
  const g = new THREE.Group();
  g.add(box(w * 0.62, h * 0.4, d * 0.7, china, [0, h * 0.2, 0.02], [0, 0, 0], 0.08));
  g.add(cyl(w * 0.36, w * 0.3, h * 0.2, china, [0, h * 0.44, 0.02], [0, 0, 0], 28));
  g.add(box(w * 0.66, 0.04, d * 0.5, china, [0, h * 0.54, 0.04], [0, 0, 0], 0.03));
  g.add(box(w * 0.7, h * 0.46, d * 0.26, china, [0, h * 0.5, -d * 0.34], [0, 0, 0], 0.04));
  g.add(box(0.09, 0.02, 0.03, metal('#C9C6C0', 0.15, 0.95), [0, h * 0.72, -d * 0.34], [0, 0, 0], 0.008));
  return g;
}

export function buildSink(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const china = materialFor(o.materialId, o.color, 'ceramic');
  const g = new THREE.Group();
  g.add(lathe([[0, 0], [w * 0.32, 0], [w * 0.46, h * 0.5], [w * 0.5, h * 0.9], [w * 0.46, h], [w * 0.4, h]], china, [0, 0, 0], 40));
  g.add(cyl(w * 0.42, w * 0.42, 0.01, stoneSurface('#EDEFEE', 0.1, 'ceramic'), [0, h * 0.55, 0], [0, 0, 0], 32));
  const chrome = metal('#C9C6C0', 0.12, 0.98);
  g.add(cyl(0.014, 0.014, 0.24, chrome, [0, h + 0.12, -w * 0.32], [0, 0, 0], 12));
  g.add(box(0.03, 0.024, 0.16, chrome, [0, h + 0.23, -w * 0.32 + 0.07], [0, 0, 0], 0.008));
  return g;
}

export function buildWashbasin(o: BuildArgs): THREE.Group {
  return buildSink(o);
}

export function buildVanity(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const top = stoneSurface('#EFEBE4', 0.18);
  const g = new THREE.Group();
  g.add(box(w, h * 0.78, d, body, [0, h * 0.39, 0], [0, 0, 0], 0.008));
  g.add(box(w + 0.02, 0.045, d + 0.02, top, [0, h * 0.8, 0], [0, 0, 0], 0.008));
  const china = stoneSurface('#F4F2ED', 0.12, 'ceramic');
  g.add(lathe([[0, 0], [w * 0.16, 0], [w * 0.22, 0.05], [w * 0.22, 0.12], [w * 0.18, 0.14]], china, [0, h * 0.82, 0], 32));
  const chrome = metal('#C9C6C0', 0.12, 0.98);
  g.add(cyl(0.012, 0.012, 0.18, chrome, [0, h * 0.9, -d * 0.22], [0, 0, 0], 10));
  g.add(box(0.025, 0.02, 0.12, chrome, [0, h * 0.99, -d * 0.22 + 0.05], [0, 0, 0], 0.006));
  g.add(box(w * 0.9, h * 0.5, 0.02, surfaceMaterial({ kind: 'metal', color: '#DDE3E0', roughness: 0.02, metalness: 1 }), [0, h * 1.25, -d / 2 + 0.01], [0, 0, 0], 0.004));
  g.add(aoPlane(w, d));
  return g;
}

export function buildFaucet(o: BuildArgs): THREE.Group {
  const { h } = o;
  const chrome = materialFor(o.materialId, o.color, 'metal');
  const g = new THREE.Group();
  g.add(cyl(0.02, 0.024, h * 0.7, chrome, [0, h * 0.35, 0], [0, 0, 0], 16));
  g.add(box(0.032, 0.028, h * 0.4, chrome, [0, h * 0.68, h * 0.18], [0, 0, 0], 0.008));
  return g;
}

/* ── appliances ──────────────────────────────────────────────── */

export function buildFridge(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const steel = materialFor(o.materialId, o.color, 'metal');
  const g = new THREE.Group();
  g.add(box(w, h, d, steel, [0, h / 2, 0], [0, 0, 0], 0.012));
  g.add(box(w - 0.01, 0.004, 0.004, painted('#1E1C19', 0.6), [0, h * 0.62, d / 2 + 0.002], [0, 0, 0], 0.001));
  [-1, 1].forEach((side) => {
    g.add(cyl(0.008, 0.008, h * 0.4, metal('#B9B4AA', 0.25, 0.95), [side * 0.06, h * (side > 0 ? 0.3 : 0.78), d / 2 + 0.03], [0, 0, 0], 10));
  });
  g.add(aoPlane(w, d));
  return g;
}

export function buildOven(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const steel = materialFor(o.materialId, o.color, 'metal');
  const g = new THREE.Group();
  g.add(box(w, h, d, steel, [0, h / 2, 0], [0, 0, 0], 0.01));
  const glassMat = surfaceMaterial({ kind: 'glass', color: '#12100E', opacity: 1, transparent: false });
  glassMat.roughness = 0.08;
  glassMat.metalness = 0.2;
  g.add(box(w * 0.84, h * 0.56, 0.01, glassMat, [0, h * 0.42, d / 2 + 0.003], [0, 0, 0], 0.004));
  g.add(cyl(0.012, 0.012, w * 0.8, metal('#C9C6C0', 0.2, 0.95), [0, h * 0.76, d / 2 + 0.03], [0, 0, Math.PI / 2], 12));
  g.add(box(w * 0.9, h * 0.12, 0.006, painted('#0E0C0A', 0.5), [0, h * 0.9, d / 2 + 0.004], [0, 0, 0], 0.002));
  return g;
}

export function buildMicrowave(o: BuildArgs): THREE.Group {
  return buildOven(o);
}

export function buildWasher(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const enamel = materialFor(o.materialId, o.color, 'ceramic');
  const g = new THREE.Group();
  g.add(box(w, h, d, enamel, [0, h / 2, 0], [0, 0, 0], 0.02));
  g.add(cyl(w * 0.3, w * 0.3, 0.02, metal('#2A2724', 0.2, 0.6), [0, h * 0.44, d / 2], [Math.PI / 2, 0, 0], 36));
  const drum = surfaceMaterial({ kind: 'glass', color: '#7FA0A6', opacity: 0.45 });
  g.add(cyl(w * 0.24, w * 0.24, 0.03, drum, [0, h * 0.44, d / 2 + 0.01], [Math.PI / 2, 0, 0], 36));
  g.add(box(w * 0.8, h * 0.1, 0.006, painted('#1E1C19', 0.5), [0, h * 0.82, d / 2 + 0.004], [0, 0, 0], 0.002));
  g.add(cyl(0.03, 0.03, 0.01, metal('#C9C6C0', 0.2, 0.9), [w * 0.28, h * 0.82, d / 2 + 0.012], [Math.PI / 2, 0, 0], 24));
  return g;
}

export function buildDishwasher(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const steel = materialFor(o.materialId, o.color, 'metal');
  const g = new THREE.Group();
  g.add(box(w, h, d, steel, [0, h / 2, 0], [0, 0, 0], 0.01));
  g.add(box(w * 0.96, h * 0.86, 0.008, steel, [0, h * 0.46, d / 2 + 0.004], [0, 0, 0], 0.006));
  g.add(cyl(0.01, 0.01, w * 0.7, metal('#C9C6C0', 0.2, 0.95), [0, h * 0.86, d / 2 + 0.03], [0, 0, Math.PI / 2], 12));
  return g;
}

export function buildCoffeeMachine(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const steel = materialFor(o.materialId, o.color, 'metal');
  const g = new THREE.Group();
  g.add(box(w, h * 0.86, d, steel, [0, h * 0.43, 0], [0, 0, 0], 0.02));
  g.add(box(w * 0.7, h * 0.16, 0.01, painted('#1E1C19', 0.5), [0, h * 0.72, d / 2 + 0.004], [0, 0, 0], 0.002));
  g.add(cyl(0.03, 0.03, 0.05, metal('#C9C6C0', 0.2, 0.9), [0, h * 0.34, d / 2 + 0.03], [Math.PI / 2, 0, 0], 16));
  g.add(box(w * 0.9, 0.012, d * 0.5, metal('#B9B4AA', 0.3, 0.8), [0, 0.006, d * 0.2], [0, 0, 0], 0.004));
  return g;
}

export function buildProjector(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const shell = materialFor(o.materialId, o.color, 'ceramic');
  const g = new THREE.Group();
  g.add(box(w, h, d, shell, [0, h / 2, 0], [0, 0, 0], 0.02));
  g.add(cyl(0.04, 0.045, 0.02, metal('#0B0F14', 0.15, 0.5), [0, h / 2, d / 2 + 0.005], [Math.PI / 2, 0, 0], 24));
  return g;
}

export function buildSpeaker(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const shell = materialFor(o.materialId, o.color, 'metal');
  const grille = surfaceMaterial({ kind: 'fabric', color: '#3A3733', roughness: 0.95, bumpScale: 0.006 });
  const g = new THREE.Group();
  g.add(box(w, h, d, shell, [0, h / 2, 0], [0, 0, 0], 0.012));
  g.add(box(w * 0.9, h * 0.86, 0.008, grille, [0, h / 2, d / 2 + 0.004], [0, 0, 0], 0.006));
  return g;
}

/* ── outdoor ─────────────────────────────────────────────────── */

export function buildUmbrella(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const g = new THREE.Group();
  g.add(cyl(0.03, 0.035, h * 0.9, timber('#6B5541', 'wood', 0.8), [0, h * 0.45, 0], [0, 0, 0], 12));
  const fabric = materialFor(o.materialId, o.color, 'fabric');
  g.add(lathe([[0.02, h * 0.98], [w * 0.28, h * 0.94], [w * 0.5, h * 0.84], [w * 0.5, h * 0.82]], fabric, [0, 0, 0], 32));
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const rib = cyl(0.006, 0.006, w * 0.5, metal('#3A3733', 0.5, 0.6), [Math.cos(angle) * w * 0.25, h * 0.89, Math.sin(angle) * w * 0.25], [0, 0, 0], 6);
    rib.rotation.z = Math.PI / 2;
    rib.rotation.y = -angle;
    rib.rotation.x = 0.2;
    g.add(rib);
  }
  g.add(cyl(w * 0.16, w * 0.18, 0.1, stoneSurface('#CFC4B3', 0.6, 'stone'), [0, 0.05, 0], [0, 0, 0], 24));
  return g;
}

export function buildPool(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const g = new THREE.Group();
  g.add(box(w + 0.4, h, d + 0.4, stoneSurface('#D6CCBC', 0.7, 'stone'), [0, h / 2, 0], [0, 0, 0], 0.02));
  const water = surfaceMaterial({ kind: 'glass', color: '#8FC0C8', opacity: 0.75 });
  g.add(box(w, 0.02, d, water, [0, h - 0.02, 0], [0, 0, 0], 0.01));
  g.add(box(w - 0.1, 0.02, d - 0.1, painted('#5E9AA6', 0.3), [0, h * 0.5, 0], [0, 0, 0], 0.01));
  return g;
}

export function buildDeck(o: BuildArgs): THREE.Group {
  const { w, d } = o;
  const plankMat = materialFor(o.materialId, o.color, 'wood');
  const g = new THREE.Group();
  const planks = Math.max(3, Math.round(d / 0.14));
  for (let i = 0; i < planks; i++) {
    const z = -d / 2 + (d / planks) * (i + 0.5);
    g.add(box(w, 0.035, d / planks - 0.008, plankMat, [0, 0.0175, z], [0, 0, 0], 0.006));
  }
  return g;
}

export function buildPathway(o: BuildArgs): THREE.Group {
  const { w, d } = o;
  const slabMat = materialFor(o.materialId, o.color, 'stone');
  const g = new THREE.Group();
  const count = Math.max(2, Math.round(d / 0.7));
  for (let i = 0; i < count; i++) {
    const z = -d / 2 + (d / count) * (i + 0.5);
    g.add(box(w, 0.04, d / count - 0.12, slabMat, [0, 0.02, z], [0, 0, 0], 0.008));
  }
  return g;
}

export function buildDecor(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const body = materialFor(o.materialId, o.color, 'ceramic');
  const g = new THREE.Group();
  g.add(lathe([[0, 0], [w * 0.4, 0], [w * 0.48, h * 0.3], [w * 0.3, h * 0.8], [w * 0.34, h], [w * 0.28, h]], body, [0, 0, 0], 36));
  return g;
}

export function buildGeneric(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, o.fabricKind);
  const g = new THREE.Group();
  g.add(box(w, h, d, body, [0, h / 2, 0], [0, 0, 0], 0.03));
  return g;
}

