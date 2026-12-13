import * as THREE from 'three';
import {
  aoPlane,
  box,
  cushion,
  cyl,
  leg,
  legsAt,
  mesh,
  metal,
  painted,
  stoneSurface,
  timber,
  upholstery,
  type BuildArgs,
} from './core';
import { materialFor } from '../pbr';

const BRASS = '#B08A5E';
const STEEL = '#2B2823';

const BOOK_COLORS = ['#6E3B33', '#3E4A56', '#8A7B5E', '#2F3A33', '#A98F6A', '#4A3F4E', '#C4B39A'];

function slab(w: number, d: number, thickness: number, material: THREE.Material, y: number, radius = 0.008) {
  return box(w, thickness, d, material, [0, y, 0], [0, 0, 0], radius);
}

export function buildCoffeeTable(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const top = materialFor(o.materialId, o.color, 'marble');
  const g = new THREE.Group();
  g.add(slab(w, d, 0.045, top, h - 0.0225, 0.012));
  // solid plinth, inset so the top appears to float
  g.add(box(w * 0.66, h - 0.045, d * 0.62, stoneSurface(o.color, 0.4), [0, (h - 0.045) / 2, 0], [0, 0, 0], 0.01));
  g.add(box(w * 0.7, 0.012, d * 0.66, timber(o.wood, 'wood', 0.5), [0, 0.012, 0], [0, 0, 0], 0.006));
  g.add(aoPlane(w, d));
  return g;
}

export function buildSideTable(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const top = materialFor(o.materialId, o.color, 'stone');
  const g = new THREE.Group();
  g.add(cyl(w / 2, w / 2, 0.035, top, [0, h - 0.0175, 0], [0, 0, 0], 40));
  g.add(cyl(0.022, 0.022, h - 0.035, metal(BRASS, 0.28, 0.95), [0, (h - 0.035) / 2, 0], [0, 0, 0], 18));
  g.add(cyl(w * 0.3, w * 0.34, 0.02, metal(BRASS, 0.28, 0.95), [0, 0.01, 0], [0, 0, 0], 32));
  g.add(aoPlane(w, w));
  return g;
}

export function buildDiningTable(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const top = materialFor(o.materialId, o.color, 'wood');
  const frame = timber(o.wood, 'wood', 0.5);
  const g = new THREE.Group();
  const topH = 0.05;
  g.add(slab(w, d, topH, top, h - topH / 2, 0.01));
  // apron
  g.add(box(w - 0.14, 0.07, d - 0.14, frame, [0, h - topH - 0.035, 0], [0, 0, 0], 0.008));
  // tapered legs at the corners
  const x = w / 2 - 0.11;
  const z = d / 2 - 0.11;
  [
    [-x, -z],
    [x, -z],
    [-x, z],
    [x, z],
  ].forEach(([px, pz]) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, h - topH, 4), frame);
    l.position.set(px, (h - topH) / 2, pz);
    l.rotation.y = Math.PI / 4;
    l.castShadow = true;
    l.receiveShadow = true;
    g.add(l);
  });
  g.add(aoPlane(w, d));
  return g;
}

export function buildRoundTable(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const top = materialFor(o.materialId, o.color, 'stone');
  const frame = timber(o.wood, 'wood', 0.5);
  const g = new THREE.Group();
  g.add(cyl(w / 2, w / 2, 0.045, top, [0, h - 0.0225, 0], [0, 0, 0], 48));
  g.add(cyl(0.055, 0.075, h - 0.06, frame, [0, (h - 0.06) / 2, 0], [0, 0, 0], 20));
  g.add(cyl(w * 0.3, w * 0.34, 0.03, frame, [0, 0.015, 0], [0, 0, 0], 40));
  g.add(aoPlane(w, w));
  return g;
}

export function buildDesk(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const top = materialFor(o.materialId, o.color, 'wood');
  const frame = timber(o.wood, 'wood', 0.46);
  const g = new THREE.Group();
  g.add(slab(w, d, 0.045, top, h - 0.0225, 0.008));
  // side panels
  g.add(box(0.04, h - 0.045, d - 0.06, frame, [-w / 2 + 0.05, (h - 0.045) / 2, 0], [0, 0, 0], 0.006));
  // drawer pedestal
  const pedW = Math.min(0.42, w * 0.34);
  g.add(box(pedW, h - 0.1, d - 0.08, frame, [w / 2 - pedW / 2 - 0.03, (h - 0.1) / 2, 0], [0, 0, 0], 0.008));
  for (let i = 0; i < 3; i++) {
    g.add(box(pedW - 0.02, 0.005, 0.004, metal(STEEL, 0.4, 0.6), [w / 2 - pedW / 2 - 0.03, h * (0.3 + i * 0.2), d / 2 - 0.04], [0, 0, 0], 0.001));
    g.add(box(0.12, 0.014, 0.02, metal(BRASS, 0.3, 0.9), [w / 2 - pedW / 2 - 0.03, h * (0.3 + i * 0.2) + 0.04, d / 2 - 0.03], [0, 0, 0], 0.006));
  }
  g.add(aoPlane(w, d));
  return g;
}

export function buildConsole(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const top = materialFor(o.materialId, o.color, 'wood');
  const frame = timber(o.wood, 'wood', 0.46);
  const g = new THREE.Group();
  g.add(slab(w, d, 0.035, top, h - 0.0175, 0.006));
  g.add(box(w - 0.06, 0.16, d - 0.08, frame, [0, h - 0.12, 0], [0, 0, 0], 0.006));
  g.add(legsAt(w * 0.94, d * 0.8, h - 0.02, metal(BRASS, 0.32, 0.9), 0.05, 0.016));
  g.add(aoPlane(w, d));
  return g;
}

export function buildSideboard(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const frame = timber(o.wood, 'wood', 0.46);
  const g = new THREE.Group();
  const legH = 0.16;
  g.add(box(w, h - legH, d, body, [0, legH + (h - legH) / 2, 0], [0, 0, 0], 0.01));
  // fluted front
  const flutes = Math.max(10, Math.round(w / 0.045));
  for (let i = 0; i < flutes; i++) {
    const x = -w / 2 + (w / flutes) * (i + 0.5);
    g.add(cyl(0.012, 0.012, h - legH - 0.06, body, [x, legH + (h - legH) / 2, d / 2 + 0.004], [0, 0, 0], 8));
  }
  g.add(box(w + 0.02, 0.02, d + 0.02, stoneSurface('#E7E1D6', 0.3), [0, h - 0.01, 0], [0, 0, 0], 0.004));
  g.add(legsAt(w * 0.94, d * 0.9, legH, metal(BRASS, 0.3, 0.9), 0.06, 0.014));
  g.add(aoPlane(w, d));
  return g;
}

export function buildCabinet(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const g = new THREE.Group();
  const plinth = 0.08;
  g.add(box(w, h - plinth, d, body, [0, plinth + (h - plinth) / 2, 0], [0, 0, 0], 0.008));
  g.add(box(w - 0.04, plinth, d - 0.04, metal(STEEL, 0.5, 0.4), [0, plinth / 2, 0], [0, 0, 0], 0.004));
  const doors = w > 1.4 ? 3 : 2;
  for (let i = 0; i < doors; i++) {
    const x = -w / 2 + (w / doors) * (i + 0.5);
    g.add(box(w / doors - 0.006, h - plinth - 0.04, 0.008, body, [x, plinth + (h - plinth) / 2, d / 2 + 0.004], [0, 0, 0], 0.003));
    g.add(cyl(0.008, 0.008, 0.16, metal(BRASS, 0.3, 0.9), [x + (i % 2 === 0 ? w / doors * 0.32 : -w / doors * 0.32), h * 0.55, d / 2 + 0.03], [0, 0, 0], 10));
  }
  g.add(aoPlane(w, d));
  return g;
}

export function buildBookshelf(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const frame = timber(o.wood, 'wood', 0.46);
  const g = new THREE.Group();
  const t = 0.028;
  g.add(box(t, h, d, body, [-w / 2 + t / 2, h / 2, 0], [0, 0, 0], 0.003));
  g.add(box(t, h, d, body, [w / 2 - t / 2, h / 2, 0], [0, 0, 0], 0.003));
  g.add(box(w, t, d, body, [0, h - t / 2, 0], [0, 0, 0], 0.003));
  g.add(box(w, t, d, body, [0, t / 2, 0], [0, 0, 0], 0.003));
  g.add(box(w - t * 2, h - t * 2, 0.012, painted(o.color, 0.85), [0, h / 2, -d / 2 + 0.006], [0, 0, 0], 0.002));

  const shelves = Math.max(2, Math.round(h / 0.38));
  for (let i = 1; i < shelves; i++) {
    const y = (h / shelves) * i;
    g.add(box(w - t * 2, t, d - 0.01, body, [0, y, 0], [0, 0, 0], 0.003));
    // books
    let x = -w / 2 + t + 0.02;
    let index = 0;
    while (x < w / 2 - t - 0.06) {
      const bw = 0.02 + ((i * 7 + index * 3) % 4) * 0.008;
      const bh = 0.18 + ((i * 5 + index * 2) % 5) * 0.022;
      g.add(
        box(
          bw,
          bh,
          0.15 + ((index + i) % 3) * 0.02,
          painted(BOOK_COLORS[(i * 3 + index) % BOOK_COLORS.length], 0.75),
          [x + bw / 2, y + t / 2 + bh / 2, 0],
          [0, 0, 0],
          0.002,
        ),
      );
      x += bw + 0.006;
      index++;
    }
  }
  g.add(aoPlane(w, d));
  return g;
}

export function buildWardrobe(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const g = new THREE.Group();
  const plinth = 0.07;
  g.add(box(w, h - plinth, d, body, [0, plinth + (h - plinth) / 2, 0], [0, 0, 0], 0.008));
  g.add(box(w - 0.03, plinth, d - 0.03, metal(STEEL, 0.5, 0.3), [0, plinth / 2, 0], [0, 0, 0], 0.003));
  const doors = Math.max(2, Math.round(w / 0.6));
  for (let i = 0; i < doors; i++) {
    const x = -w / 2 + (w / doors) * (i + 0.5);
    g.add(box(w / doors - 0.004, h - plinth - 0.02, 0.01, body, [x, plinth + (h - plinth) / 2, d / 2 + 0.005], [0, 0, 0], 0.003));
    const handleX = x + (i % 2 === 0 ? w / doors * 0.36 : -w / doors * 0.36);
    g.add(cyl(0.007, 0.007, 0.42, metal(BRASS, 0.3, 0.9), [handleX, h * 0.58, d / 2 + 0.028], [0, 0, 0], 10));
  }
  // warm interior light at the top
  g.add(
    box(w - 0.1, 0.012, 0.02, new THREE.MeshStandardMaterial({ color: '#FFF6E4', emissive: new THREE.Color('#FFE3B0'), emissiveIntensity: 0.9 }), [0, h - 0.06, d / 2 - 0.04], [0, 0, 0], 0.004),
  );
  g.add(aoPlane(w, d));
  return g;
}

export function buildDresser(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const g = new THREE.Group();
  const legH = 0.14;
  g.add(box(w, h - legH, d, body, [0, legH + (h - legH) / 2, 0], [0, 0, 0], 0.008));
  const drawers = 3;
  for (let i = 0; i < drawers; i++) {
    const y = legH + ((h - legH) / drawers) * (i + 0.5);
    g.add(box(w - 0.03, (h - legH) / drawers - 0.012, 0.01, body, [0, y, d / 2 + 0.004], [0, 0, 0], 0.004));
    g.add(box(w * 0.24, 0.014, 0.02, metal(BRASS, 0.3, 0.9), [0, y, d / 2 + 0.022], [0, 0, 0], 0.005));
  }
  g.add(legsAt(w * 0.94, d * 0.9, legH, timber(o.wood, 'wood', 0.45), 0.05, 0.016));
  g.add(aoPlane(w, d));
  return g;
}

export function buildNightstand(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const g = new THREE.Group();
  const legH = 0.12;
  g.add(box(w, h - legH, d, body, [0, legH + (h - legH) / 2, 0], [0, 0, 0], 0.008));
  g.add(box(w - 0.02, 0.006, 0.01, metal(STEEL, 0.4, 0.5), [0, legH + (h - legH) * 0.55, d / 2 + 0.003], [0, 0, 0], 0.002));
  g.add(box(w * 0.2, 0.012, 0.018, metal(BRASS, 0.3, 0.9), [0, legH + (h - legH) * 0.55, d / 2 + 0.018], [0, 0, 0], 0.004));
  g.add(legsAt(w * 0.9, d * 0.9, legH, metal(STEEL, 0.4, 0.6), 0.04, 0.012));
  g.add(aoPlane(w, d));
  return g;
}

export function buildFiling(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'metal');
  const g = new THREE.Group();
  g.add(box(w, h, d, body, [0, h / 2, 0], [0, 0, 0], 0.01));
  for (let i = 0; i < 3; i++) {
    const y = h * (0.22 + i * 0.28);
    g.add(box(w - 0.04, h * 0.22, 0.008, body, [0, y, d / 2 + 0.004], [0, 0, 0], 0.004));
    g.add(box(w * 0.3, 0.016, 0.022, metal(STEEL, 0.35, 0.85), [0, y + h * 0.06, d / 2 + 0.02], [0, 0, 0], 0.006));
  }
  g.add(aoPlane(w, d));
  return g;
}

export function buildTvConsole(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const g = new THREE.Group();
  const plinth = 0.09;
  g.add(box(w, h - plinth, d, body, [0, plinth + (h - plinth) / 2, 0], [0, 0, 0], 0.01));
  const flutes = Math.max(12, Math.round(w / 0.04));
  for (let i = 0; i < flutes; i++) {
    const x = -w / 2 + (w / flutes) * (i + 0.5);
    g.add(cyl(0.011, 0.011, h - plinth - 0.05, body, [x, plinth + (h - plinth) / 2, d / 2 + 0.004], [0, 0, 0], 8));
  }
  g.add(box(w - 0.06, plinth, d - 0.06, metal(STEEL, 0.5, 0.3), [0, plinth / 2, 0], [0, 0, 0], 0.004));
  g.add(aoPlane(w, d));
  return g;
}

export function buildKitchenIsland(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const top = stoneSurface('#EFEBE4', 0.18);
  const g = new THREE.Group();
  const topH = 0.06;
  g.add(box(w, h - topH, d, body, [0, (h - topH) / 2, 0], [0, 0, 0], 0.01));
  g.add(box(w + 0.04, topH, d + 0.04, top, [0, h - topH / 2, 0], [0, 0, 0], 0.01));
  // waterfall edge
  g.add(box(0.04, h, d + 0.04, top, [-w / 2 - 0.02, h / 2, 0], [0, 0, 0], 0.006));
  // cabinet seams + handles
  const doors = Math.max(2, Math.round(w / 0.6));
  for (let i = 0; i < doors; i++) {
    const x = -w / 2 + (w / doors) * (i + 0.5);
    g.add(box(0.006, h - topH - 0.06, 0.008, painted('#00000022', 0.9), [x, (h - topH) / 2, d / 2 + 0.003], [0, 0, 0], 0.002));
    g.add(box(w / doors * 0.5, 0.012, 0.02, metal(BRASS, 0.3, 0.9), [x, h - topH - 0.08, d / 2 + 0.018], [0, 0, 0], 0.004));
  }
  g.add(aoPlane(w, d));
  return g;
}

export function buildCountertop(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const top = stoneSurface('#EDE9E2', 0.2);
  const g = new THREE.Group();
  const topH = 0.05;
  const plinth = 0.1;
  g.add(box(w, h - topH - plinth, d, body, [0, plinth + (h - topH - plinth) / 2, 0], [0, 0, 0], 0.008));
  g.add(box(w - 0.04, plinth, d - 0.06, metal(STEEL, 0.5, 0.3), [0, plinth / 2, 0], [0, 0, 0], 0.003));
  g.add(box(w + 0.02, topH, d + 0.02, top, [0, h - topH / 2, 0], [0, 0, 0], 0.006));
  // backsplash
  g.add(box(w + 0.02, 0.5, 0.02, top, [0, h + 0.25, -d / 2], [0, 0, 0], 0.004));
  const doors = Math.max(3, Math.round(w / 0.6));
  for (let i = 0; i < doors; i++) {
    const x = -w / 2 + (w / doors) * (i + 0.5);
    g.add(box(0.005, h - topH - plinth - 0.04, 0.006, painted('#00000022', 0.9), [x, plinth + (h - topH - plinth) / 2, d / 2 + 0.003], [0, 0, 0], 0.002));
    g.add(box(w / doors * 0.42, 0.01, 0.018, metal(BRASS, 0.3, 0.9), [x, h - topH - 0.07, d / 2 + 0.016], [0, 0, 0], 0.004));
  }
  g.add(aoPlane(w, d));
  return g;
}

export function buildDivider(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, 'wood');
  const g = new THREE.Group();
  const slats = Math.max(6, Math.round(w / 0.075));
  for (let i = 0; i < slats; i++) {
    const x = -w / 2 + (w / slats) * (i + 0.5);
    g.add(box((w / slats) * 0.55, h, d, body, [x, h / 2, 0], [0, 0, 0], 0.006));
  }
  g.add(box(w, 0.04, d, body, [0, h - 0.02, 0], [0, 0, 0], 0.008));
  g.add(aoPlane(w, d));
  return g;
}
