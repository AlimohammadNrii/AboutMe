import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { surfaceMaterial, type SurfaceKind } from '../pbr';

/* ──────────────────────────────────────────────────────────────
   Geometry helpers shared by every procedural furniture model.
   All measurements are metres; +Y is up and the object's front
   faces +Z, so the room placement rotation maps 1:1.
   ────────────────────────────────────────────────────────────── */

export const DENSITY = 1.6; // texture repeats per metre

export type BuildArgs = {
  w: number;
  h: number;
  d: number;
  /** Upholstery / body colour chosen by the user. */
  color: string;
  /** Secondary palette colour (cushions, accents). */
  accent: string;
  /** Default timber tone for frames and legs. */
  wood: string;
  fabricKind: SurfaceKind;
  materialId?: string | null;
  config?: Record<string, unknown>;
};

export function scaleUV(geometry: THREE.BufferGeometry, su: number, sv: number) {
  const uv = geometry.attributes.uv as THREE.BufferAttribute | undefined;
  if (!uv) return geometry;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  }
  uv.needsUpdate = true;
  return geometry;
}

export function boxGeometry(w: number, h: number, d: number, radius = 0) {
  const geometry =
    radius > 0
      ? new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, Math.min(w, h, d) / 2 - 0.001))
      : new THREE.BoxGeometry(w, h, d);
  return scaleUV(geometry, Math.max(1, w * DENSITY), Math.max(1, h * DENSITY));
}

type Vec3 = [number, number, number];

export function mesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: Vec3 = [0, 0, 0],
  rotation: Vec3 = [0, 0, 0],
): THREE.Mesh {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...position);
  m.rotation.set(...rotation);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function box(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  position: Vec3 = [0, 0, 0],
  rotation: Vec3 = [0, 0, 0],
  radius = 0,
) {
  return mesh(boxGeometry(w, h, d, radius), material, position, rotation);
}

export function cyl(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  material: THREE.Material,
  position: Vec3 = [0, 0, 0],
  rotation: Vec3 = [0, 0, 0],
  segments = 28,
) {
  return mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material, position, rotation);
}

export function sphere(radius: number, material: THREE.Material, position: Vec3 = [0, 0, 0], scale: Vec3 = [1, 1, 1]) {
  const m = mesh(new THREE.SphereGeometry(radius, 24, 18), material, position);
  m.scale.set(...scale);
  return m;
}

export function lathe(profile: [number, number][], material: THREE.Material, position: Vec3 = [0, 0, 0], segments = 32) {
  const points = profile.map(([x, y]) => new THREE.Vector2(x, y));
  return mesh(new THREE.LatheGeometry(points, segments), material, position);
}

/** Tapered square leg with a soft edge — reads as solid timber, not a stick. */
export function leg(height: number, material: THREE.Material, position: Vec3, thickness = 0.045, rotation: Vec3 = [0, 0, 0]) {
  const geometry = new THREE.CylinderGeometry(thickness * 0.72, thickness, height, 4, 1);
  const m = mesh(geometry, material, position, rotation);
  m.rotation.y += Math.PI / 4;
  return m;
}

export function legsAt(w: number, d: number, height: number, material: THREE.Material, inset = 0.09, thickness = 0.045) {
  const group = new THREE.Group();
  const x = Math.max(0.02, w / 2 - inset);
  const z = Math.max(0.02, d / 2 - inset);
  const corners: Vec3[] = [
    [-x, height / 2, -z],
    [x, height / 2, -z],
    [-x, height / 2, z],
    [x, height / 2, z],
  ];
  corners.forEach((corner) => group.add(leg(height, material, corner, thickness)));
  return group;
}

/** A soft upholstered volume: rounded box, slightly wider than tall. */
export function cushion(w: number, h: number, d: number, material: THREE.Material, position: Vec3, radius = 0.05, rotation: Vec3 = [0, 0, 0]) {
  return box(w, h, d, material, position, rotation, radius);
}

export function group(...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  children.forEach((child) => g.add(child));
  return g;
}

export const mat = surfaceMaterial;

export function timber(color: string, kind: SurfaceKind = 'wood', roughness = 0.52) {
  return surfaceMaterial({ kind, color, roughness, clearcoat: 0.12, clearcoatRoughness: 0.4 });
}

export function metal(color: string, roughness = 0.3, metalness = 0.9) {
  return surfaceMaterial({ kind: 'metal', color, roughness, metalness });
}

export function upholstery(color: string, kind: SurfaceKind = 'fabric', roughness = 0.92) {
  return surfaceMaterial({ kind, color, roughness, bumpScale: 0.006 });
}

export function stoneSurface(color: string, roughness = 0.24, kind: SurfaceKind = 'marble') {
  return surfaceMaterial({ kind, color, roughness, clearcoat: 0.5, clearcoatRoughness: 0.2, bumpScale: 0.004 });
}

export function painted(color: string, roughness = 0.6) {
  return surfaceMaterial({ kind: 'plaster', color, roughness, bumpScale: 0.002 });
}

export function glass(color = '#DDE3E0', opacity = 0.35) {
  return surfaceMaterial({ kind: 'glass', color, opacity, transparent: true });
}

export function glow(color: string, intensity = 1.2) {
  return new THREE.MeshStandardMaterial({
    color: '#FFF8EC',
    emissive: new THREE.Color(color),
    emissiveIntensity: intensity,
    roughness: 0.5,
    metalness: 0,
  });
}

/** Add a fine contact shadow gradient plane under an object (cheap fake AO). */
export function aoPlane(w: number, d: number, y = 0.004) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 8, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(0,0,0,0.42)');
  gradient.addColorStop(0.6, 'rgba(0,0,0,0.16)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    blending: THREE.MultiplyBlending,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.4, d * 1.4), material);
  plane.rotation.x = -Math.PI / 2;
  plane.position.y = y;
  plane.renderOrder = 1;
  return plane;
}
