import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildFurniture, type ModelOptions } from './models';
import { aoPlane } from './models/core';
import { disposeModel, materialFor, surfaceKindOf } from './pbr';

/* ──────────────────────────────────────────────────────────────
   Shared offscreen renderer. Catalogue cards and material swatches
   are real renders of the same 3D assets used in the studio, so no
   flat illustration appears anywhere in the design experience.
   ────────────────────────────────────────────────────────────── */

type Renderer = {
  gl: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
};

let rig: Renderer | null = null;
const cache = new Map<string, string>();
const queue: (() => void)[] = [];
let draining = false;

function ensureRig(): Renderer | null {
  if (typeof window === 'undefined') return null;
  if (rig) return rig;

  const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  gl.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    rig = null;
  });
  gl.setPixelRatio(1);
  gl.setSize(480, 360, false);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.15;
  gl.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(gl);
  const environment = new RoomEnvironment();
  scene.environment = pmrem.fromScene(environment, 0.04).texture;
  environment.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight('#FFF4E6', 2.4);
  key.position.set(2.6, 4.2, 3.2);
  scene.add(key);
  const fill = new THREE.DirectionalLight('#DCE6F2', 0.85);
  fill.position.set(-3.4, 1.8, -2.6);
  scene.add(fill);
  scene.add(new THREE.AmbientLight('#FFFFFF', 0.45));

  const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.02, 60);
  rig = { gl, scene, camera };
  return rig;
}

function drain() {
  if (draining) return;
  draining = true;
  const run = () => {
    const job = queue.shift();
    if (job) {
      try {
        job();
      } catch {
        // A lost context must never stall the rest of the queue.
      }
    }
    if (queue.length) {
      window.setTimeout(run, 24);
    } else {
      draining = false;
    }
  };
  window.setTimeout(run, 0);
}

function schedule(job: () => void) {
  queue.push(job);
  drain();
}

function renderModel(model: THREE.Group, material?: THREE.Material | null): string | null {
  const active = ensureRig();
  if (!active) return null;
  const { gl, scene, camera } = active;

  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  model.position.set(-center.x, -box.min.y, -center.z);

  const radius = Math.max(size.x, size.y, size.z) * 0.5;
  const distance = (radius / Math.sin((camera.fov * Math.PI) / 360)) * 1.22;
  camera.position.set(distance * 0.58, size.y * 0.55 + distance * 0.34, distance * 0.82);
  camera.lookAt(0, size.y * 0.44, 0);

  const stage = new THREE.Group();
  stage.add(model);
  const shadow = aoPlane(Math.max(size.x, 0.2) * 1.15, Math.max(size.z, 0.2) * 1.15, 0.001);
  stage.add(shadow);
  scene.add(stage);

  gl.clear();
  gl.render(scene, camera);
  const url = gl.domElement.toDataURL('image/png');

  scene.remove(stage);
  stage.remove(model);
  shadow.geometry.dispose();
  (shadow.material as THREE.Material).dispose();
  disposeModel(model);
  if (material) material.dispose();
  return url;
}

export function productThumbKey(args: { kind: string; w: number; h: number; d: number; colors: string[]; material?: string; materialId?: string | null }) {
  return [args.kind, args.w, args.h, args.d, args.colors.join(','), args.material ?? '', args.materialId ?? ''].join('|');
}

function buildArgsFromKey(args: {
  kind: string;
  w: number;
  h: number;
  d: number;
  colors: string[];
  material?: string;
  materialId?: string | null;
}): ModelOptions {
  const color = args.colors[0] ?? '#CFC1AC';
  return {
    kind: args.kind,
    w: args.w / 100,
    h: args.h / 100,
    d: args.d / 100,
    color,
    accent: args.colors[1] ?? color,
    wood: /walnut|oak|teak|ash|mahogany|wood|timber/i.test(args.material ?? '') ? color : '#8B6B4C',
    fabricKind: /leather/i.test(args.material ?? '') ? 'leather' : 'fabric',
    materialId: args.materialId ?? null,
    config: {},
  };
}

export function requestProductThumb(
  args: { kind: string; w: number; h: number; d: number; colors: string[]; material?: string; materialId?: string | null },
  onReady: (url: string) => void,
) {
  const key = productThumbKey(args);
  const cached = cache.get(key);
  if (cached) {
    onReady(cached);
    return;
  }
  schedule(() => {
    if (cache.has(key)) {
      onReady(cache.get(key)!);
      return;
    }
    const model = buildFurniture(buildArgsFromKey(args));
    let url: string | null = null;
    try {
      url = renderModel(model);
    } catch {
      url = null;
    }
    if (url) {
      cache.set(key, url);
      onReady(url);
    }
  });
}

export function materialSwatch(materialId: string, onReady: (url: string) => void) {
  const key = `swatch:${materialId}`;
  const cached = cache.get(key);
  if (cached) {
    onReady(cached);
    return;
  }
  schedule(() => {
    if (cache.has(key)) {
      onReady(cache.get(key)!);
      return;
    }
    const material = materialFor(materialId, null, surfaceKindOf(materialId, 'fabric'));
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), material);
    const group = new THREE.Group();
    group.add(mesh);
    let url: string | null = null;
    try {
      url = renderModel(group, material);
    } catch {
      url = null;
    }
    if (url) {
      cache.set(key, url);
      onReady(url);
    }
  });
}

export function ProductThumb({
  kind,
  width,
  height,
  depth,
  colors,
  material,
  materialId,
  className,
  eager,
}: {
  kind: string;
  width: number;
  height: number;
  depth: number;
  colors: string[];
  material?: string;
  materialId?: string | null;
  className?: string;
  eager?: boolean;
}) {
  const [src, setSrc] = useState<string | null>(() => cache.get(productThumbKey({ kind, w: width, h: height, d: depth, colors, material, materialId })) ?? null);

  useEffect(() => {
    let alive = true;
    const args = { kind, w: width, h: height, d: depth, colors, material, materialId };
    if (eager) {
      requestProductThumb(args, (url) => alive && setSrc(url));
    } else {
      const timer = window.setTimeout(() => requestProductThumb(args, (url) => alive && setSrc(url)), 30);
      return () => {
        alive = false;
        window.clearTimeout(timer);
      };
    }
    return () => {
      alive = false;
    };
  }, [kind, width, height, depth, colors.join('|'), material, materialId, eager]);

  if (!src) {
    return <div className={className} aria-hidden />;
  }
  return <img src={src} alt="" className={className} draggable={false} />;
}

export function MaterialSwatch({ materialId, className }: { materialId: string; className?: string }) {
  const [src, setSrc] = useState<string | null>(() => cache.get(`swatch:${materialId}`) ?? null);
  useEffect(() => {
    let alive = true;
    materialSwatch(materialId, (url) => alive && setSrc(url));
    return () => {
      alive = false;
    };
  }, [materialId]);
  return src ? <img src={src} alt="" className={className} draggable={false} /> : <div className={className} aria-hidden />;
}
