import * as THREE from 'three';
import {
  aoPlane,
  box,
  cushion,
  cyl,
  group,
  leg,
  legsAt,
  mesh,
  metal,
  painted,
  sphere,
  timber,
  upholstery,
  type BuildArgs,
} from './core';
import { materialFor } from '../pbr';

const DARK_METAL = '#2B2823';

/** Feet: slim tapered timber or blackened steel depending on the piece. */
function feet(w: number, d: number, material: THREE.Material, inset = 0.1, height = 0.08) {
  const g = new THREE.Group();
  const x = Math.max(0.03, w / 2 - inset);
  const z = Math.max(0.03, d / 2 - inset);
  [
    [-x, -z],
    [x, -z],
    [-x, z],
    [x, z],
  ].forEach(([px, pz]) => g.add(leg(height, material, [px, height / 2, pz], 0.03)));
  return g;
}

function throwPillow(w: number, h: number, material: THREE.Material, position: [number, number, number], rotation: [number, number, number]) {
  const g = new THREE.Group();
  g.add(cushion(w, h, 0.13, material, [0, 0, 0], Math.min(w, h) * 0.3));
  g.position.set(...position);
  g.rotation.set(...rotation);
  return g;
}

export function buildSofa(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, o.fabricKind);
  const accent = upholstery(o.accent, o.fabricKind, 0.95);
  const frameWood = timber(o.wood, 'wood', 0.45);
  const g = new THREE.Group();

  const plinthH = 0.1;
  const seatH = h * 0.42;
  const armW = Math.min(0.19, w * 0.09);
  const seatW = w - armW * 2;
  const seatDepth = d * 0.72;
  const seatZ = d / 2 - seatDepth / 2 - 0.02;
  const backH = h - seatH;

  g.add(box(w - 0.02, plinthH, d - 0.04, frameWood, [0, plinthH / 2, 0], [0, 0, 0], 0.02));
  g.add(feet(w, d, metal(DARK_METAL, 0.45, 0.7), 0.1, 0.06));

  // seat platform
  g.add(box(w, seatH * 0.5, d - 0.02, body, [0, plinthH + seatH * 0.25, 0], [0, 0, 0], 0.03));

  // back frame, slightly reclined
  const back = cushion(w, backH * 1.05, 0.2, body, [0, plinthH + seatH + backH * 0.46, -d / 2 + 0.1], 0.05, [-0.1, 0, 0]);
  g.add(back);

  // seat cushions
  const count = w > 2.1 ? 3 : 2;
  const cushionW = (seatW - 0.04 * (count - 1)) / count;
  for (let i = 0; i < count; i++) {
    const x = -seatW / 2 + cushionW / 2 + i * (cushionW + 0.04);
    g.add(cushion(cushionW, 0.17, seatDepth, body, [x, plinthH + seatH * 0.62 + 0.085, seatZ], 0.055));
    // back cushion leans against the frame
    g.add(cushion(cushionW, backH * 0.62, 0.19, body, [x, plinthH + seatH + backH * 0.34, -d / 2 + 0.21], 0.06, [-0.12, 0, 0]));
  }

  // arms
  [-1, 1].forEach((side) => {
    g.add(cushion(armW, seatH * 1.18, d * 0.98, body, [side * (w / 2 - armW / 2), plinthH + seatH * 0.59, 0], 0.055));
    // arm top roll
    const roll = cyl(armW * 0.5, armW * 0.5, d * 0.96, body, [side * (w / 2 - armW / 2), plinthH + seatH * 1.18, 0], [Math.PI / 2, 0, 0], 18);
    g.add(roll);
  });

  // decorative cushions
  g.add(throwPillow(Math.min(0.42, w * 0.18), Math.min(0.42, w * 0.18), accent, [-w * 0.24, plinthH + seatH + backH * 0.32, -d / 2 + 0.3], [0.18, 0.24, 0.1]));
  g.add(throwPillow(Math.min(0.4, w * 0.17), Math.min(0.4, w * 0.17), accent, [w * 0.22, plinthH + seatH + backH * 0.3, -d / 2 + 0.31], [0.16, -0.2, -0.08]));

  g.add(aoPlane(w, d));
  return g;
}

export function buildSectional(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, o.fabricKind);
  const accent = upholstery(o.accent, o.fabricKind, 0.95);
  const g = new THREE.Group();

  const chaiseW = Math.min(1.1, w * 0.36);
  const mainW = w - chaiseW;
  const mainD = d * 0.55;
  const plinthH = 0.1;
  const seatH = h * 0.44;

  g.add(box(w, plinthH, mainD, timber(o.wood, 'wood', 0.45), [0, plinthH / 2, -d / 2 + mainD / 2], [0, 0, 0], 0.02));
  g.add(box(chaiseW, plinthH, d, timber(o.wood, 'wood', 0.45), [w / 2 - chaiseW / 2, plinthH / 2, 0], [0, 0, 0], 0.02));
  g.add(feet(w, mainD, metal(DARK_METAL, 0.45, 0.7), 0.1, 0.06));

  // main run
  g.add(box(mainW, seatH * 0.5, mainD, body, [-chaiseW / 2, plinthH + seatH * 0.25, -d / 2 + mainD / 2], [0, 0, 0], 0.03));
  g.add(cushion(mainW - 0.1, 0.18, mainD - 0.34, body, [-chaiseW / 2, plinthH + seatH * 0.6 + 0.09, -d / 2 + mainD / 2 + 0.1], 0.06));
  g.add(cushion(mainW, h * 0.5, 0.2, body, [-chaiseW / 2, plinthH + seatH + h * 0.24, -d / 2 + 0.1], 0.06, [-0.1, 0, 0]));

  // chaise
  g.add(box(chaiseW, seatH * 0.5, d - 0.02, body, [w / 2 - chaiseW / 2, plinthH + seatH * 0.25, 0], [0, 0, 0], 0.03));
  g.add(cushion(chaiseW - 0.14, 0.18, d - 0.3, body, [w / 2 - chaiseW / 2, plinthH + seatH * 0.6 + 0.09, 0.06], 0.06));
  g.add(cushion(0.2, h * 0.48, d - 0.1, body, [w / 2 - 0.11, plinthH + seatH + h * 0.23, 0], 0.06, [0, 0, 0.1]));

  // corner arm
  g.add(cushion(0.19, seatH * 1.15, mainD, body, [-w / 2 + 0.095, plinthH + seatH * 0.58, -d / 2 + mainD / 2], 0.055));

  g.add(throwPillow(0.4, 0.4, accent, [-w * 0.28, plinthH + seatH + h * 0.2, -d / 2 + 0.3], [0.16, 0.3, 0.08]));
  g.add(throwPillow(0.38, 0.38, accent, [w * 0.12, plinthH + seatH + h * 0.18, -d / 2 + 0.31], [0.14, -0.24, -0.06]));

  g.add(aoPlane(w, d));
  return g;
}

export function buildArmchair(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, o.fabricKind);
  const frame = timber(o.wood, 'wood', 0.42);
  const g = new THREE.Group();

  const legH = 0.16;
  g.add(legsAt(w * 0.86, d * 0.86, legH, frame, 0.1, 0.036));

  // shell: seat + wrap-around back
  g.add(cushion(w, 0.16, d * 0.92, body, [0, legH + 0.08, 0.01], 0.06));
  g.add(cushion(w * 0.96, h * 0.56, 0.18, body, [0, legH + h * 0.34, -d / 2 + 0.12], 0.07, [-0.16, 0, 0]));

  [-1, 1].forEach((side) => {
    g.add(cushion(0.12, h * 0.3, d * 0.86, body, [side * (w / 2 - 0.06), legH + h * 0.2, 0], 0.05));
    // bent timber arm
    const arm = box(w * 0.06, 0.05, d * 0.9, frame, [side * (w / 2 - 0.05), legH + h * 0.36, 0.02], [0, 0, 0], 0.02);
    g.add(arm);
  });

  // lumbar cushion
  g.add(cushion(w * 0.5, 0.2, 0.12, upholstery(o.accent, o.fabricKind, 0.95), [0, legH + h * 0.4, -d / 2 + 0.24], 0.06, [-0.2, 0, 0]));

  g.add(aoPlane(w, d));
  return g;
}

export function buildChair(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, o.fabricKind);
  const frame = timber(o.wood, 'wood', 0.44);
  const g = new THREE.Group();

  const seatH = h * 0.47;
  g.add(legsAt(w * 0.92, d * 0.92, seatH, frame, 0.07, 0.028));
  g.add(box(w, 0.06, d, frame, [0, seatH, 0], [0, 0, 0], 0.012));
  g.add(cushion(w - 0.06, 0.06, d - 0.08, body, [0, seatH + 0.06, 0.01], 0.025));

  // back: two stiles + slats
  const backH = h - seatH;
  [-1, 1].forEach((side) => {
    g.add(box(0.045, backH, 0.045, frame, [side * (w / 2 - 0.05), seatH + backH / 2, -d / 2 + 0.05], [-0.08, 0, 0], 0.012));
  });
  for (let i = 0; i < 3; i++) {
    g.add(box(w - 0.12, 0.045, 0.03, frame, [0, seatH + backH * (0.42 + i * 0.22), -d / 2 + 0.06 + i * 0.004], [-0.08, 0, 0], 0.01));
  }
  g.add(box(w - 0.1, 0.05, 0.035, frame, [0, seatH + backH * 0.98, -d / 2 + 0.08], [-0.08, 0, 0], 0.02));

  g.add(aoPlane(w, d));
  return g;
}

export function buildStool(o: BuildArgs): THREE.Group {
  const { w, h } = o;
  const seat = materialFor(o.materialId, o.color, o.fabricKind);
  const steel = metal(DARK_METAL, 0.35, 0.85);
  const g = new THREE.Group();

  g.add(cyl(w / 2, w / 2 - 0.01, 0.07, seat, [0, h - 0.035, 0], [0, 0, 0], 40));
  // splayed legs
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const radius = w * 0.34;
    const l = cyl(0.012, 0.016, h * 0.92, steel, [Math.cos(angle) * radius * 0.72, h * 0.46, Math.sin(angle) * radius * 0.72], [0, 0, 0], 12);
    l.rotation.z = Math.cos(angle) * 0.13;
    l.rotation.x = -Math.sin(angle) * 0.13;
    g.add(l);
  }
  // footrest ring
  g.add(mesh(new THREE.TorusGeometry(w * 0.3, 0.01, 8, 32), steel, [0, h * 0.3, 0], [Math.PI / 2, 0, 0]));
  g.add(aoPlane(w, w));
  return g;
}

export function buildOfficeChair(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, o.fabricKind);
  const steel = metal('#3A3733', 0.32, 0.9);
  const g = new THREE.Group();

  // 5-star base + casters
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const arm = box(0.05, 0.035, 0.3, steel, [Math.cos(angle) * 0.16, 0.06, Math.sin(angle) * 0.16], [0, -angle, 0], 0.015);
    g.add(arm);
    g.add(sphere(0.032, metal('#1C1A18', 0.5, 0.4), [Math.cos(angle) * 0.29, 0.035, Math.sin(angle) * 0.29], [1, 0.9, 1]));
  }
  g.add(cyl(0.045, 0.05, 0.28, steel, [0, 0.2, 0], [0, 0, 0], 20));
  g.add(box(0.26, 0.04, 0.24, steel, [0, 0.34, 0], [0, 0, 0], 0.01));

  const seatH = h * 0.5;
  g.add(cushion(w, 0.09, d * 0.9, body, [0, seatH, 0.01], 0.035));
  // reclined back with lumbar support
  g.add(cushion(w * 0.92, h * 0.52, 0.1, body, [0, seatH + h * 0.26, -d / 2 + 0.1], 0.045, [-0.12, 0, 0]));
  [-1, 1].forEach((side) => {
    g.add(box(0.035, 0.02, 0.26, steel, [side * (w / 2 - 0.02), seatH + 0.14, 0], [0, 0, 0], 0.01));
    g.add(box(0.03, 0.14, 0.03, steel, [side * (w / 2 - 0.02), seatH + 0.07, 0.1], [0, 0, 0], 0.01));
  });
  g.add(aoPlane(w * 1.3, d));
  return g;
}

export function buildOttoman(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, o.fabricKind);
  const g = new THREE.Group();
  const legH = 0.12;
  g.add(legsAt(w, d, legH, timber(o.wood, 'wood', 0.45), 0.07, 0.03));
  g.add(cushion(w, h - legH, d, body, [0, legH + (h - legH) / 2, 0], 0.06));
  // tufted buttons
  const cols = w > 0.7 ? 3 : 2;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < 2; j++) {
      const x = -w / 2 + (w / (cols + 1)) * (i + 1);
      const z = -d / 2 + (d / 3) * (j + 1);
      g.add(sphere(0.012, body, [x, h - 0.004, z], [1, 0.4, 1]));
    }
  }
  g.add(aoPlane(w, d));
  return g;
}

export function buildBench(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const body = materialFor(o.materialId, o.color, o.fabricKind);
  const g = new THREE.Group();
  const legH = 0.16;
  g.add(box(w, legH, d, timber(o.wood, 'wood', 0.45), [0, legH / 2, 0], [0, 0, 0], 0.02));
  g.add(cushion(w, 0.12, d, body, [0, legH + 0.06, 0], 0.05));
  g.add(aoPlane(w, d));
  return g;
}

export function buildBed(o: BuildArgs): THREE.Group {
  const { w, h, d } = o;
  const linen = upholstery('#F4F0E7', 'fabric', 0.95);
  const duvet = upholstery(o.accent, o.fabricKind, 0.96);
  const head = materialFor(o.materialId, o.color, o.fabricKind);
  const frame = timber(o.wood, 'wood', 0.45);
  const g = new THREE.Group();

  const baseH = 0.16;
  const mattressH = 0.24;
  const headH = Math.max(0.9, h);

  // plinth base with recessed shadow gap
  g.add(box(w + 0.04, baseH, d, frame, [0, baseH / 2, 0], [0, 0, 0], 0.02));
  // mattress
  g.add(cushion(w, mattressH, d - 0.04, linen, [0, baseH + mattressH / 2, 0.01], 0.07));
  // duvet covering the lower two thirds
  g.add(cushion(w + 0.02, 0.1, d * 0.62, duvet, [0, baseH + mattressH + 0.02, d * 0.16], 0.06));
  g.add(cushion(w + 0.02, 0.09, d * 0.2, duvet, [0, baseH + mattressH + 0.03, d * 0.44], 0.05));
  // channel-stitched headboard
  const channels = w > 1.5 ? 5 : 4;
  const cw = w / channels;
  for (let i = 0; i < channels; i++) {
    const x = -w / 2 + cw / 2 + i * cw;
    g.add(cushion(cw - 0.02, headH, 0.14, head, [x, baseH + mattressH + headH / 2 - 0.02, -d / 2 - 0.02], 0.05));
  }
  g.add(box(w + 0.06, headH + 0.06, 0.05, frame, [0, baseH + mattressH + headH / 2, -d / 2 - 0.1], [0, 0, 0], 0.015));

  // pillows
  const pillowW = Math.min(0.62, w * 0.42);
  [-1, 1].forEach((side) => {
    g.add(cushion(pillowW, 0.16, 0.36, linen, [side * (w * 0.24), baseH + mattressH + 0.09, -d / 2 + 0.3], 0.06, [-0.18, side * 0.04, 0]));
    g.add(cushion(pillowW * 0.86, 0.14, 0.32, linen, [side * (w * 0.24), baseH + mattressH + 0.2, -d / 2 + 0.34], 0.06, [-0.3, 0, 0]));
  });
  // folded throw at the foot
  g.add(cushion(w * 0.9, 0.07, d * 0.16, upholstery(o.color, o.fabricKind, 0.95), [0, baseH + mattressH + 0.08, d * 0.36], 0.04));

  g.add(aoPlane(w, d));
  return g;
}
