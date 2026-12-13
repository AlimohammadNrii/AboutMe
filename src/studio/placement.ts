import type { Placement, Product, Room } from '../lib/types';
import { PRODUCT_BY_ID } from '../data/catalog';
import { clamp, uid } from '../lib/format';
import { polygonArea, rectPoints } from '../lib/geometry';

export const roomBounds = (room: Room) => {
  const xs = room.points.map((p) => p[0]);
  const zs = room.points.map((p) => p[1]);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minZ: Math.min(...zs),
    maxZ: Math.max(...zs),
    width: Math.max(...xs) - Math.min(...xs),
    depth: Math.max(...zs) - Math.min(...zs),
  };
};

export const roomArea = (room: Room) => polygonArea(room.points);

export type Slot =
  | 'sofa'
  | 'armchair'
  | 'tv'
  | 'console'
  | 'coffee'
  | 'rug'
  | 'plant'
  | 'lamp'
  | 'pendant'
  | 'bed'
  | 'nightstand'
  | 'wardrobe'
  | 'table'
  | 'chair'
  | 'desk'
  | 'storage'
  | 'decor'
  | 'generic';

export const slotOf = (kind: string): Slot => {
  switch (kind) {
    case 'sofa':
    case 'sectional':
      return 'sofa';
    case 'armchair':
      return 'armchair';
    case 'tv':
      return 'tv';
    case 'tv-console':
      return 'console';
    case 'coffee-table':
    case 'side-table':
      return 'coffee';
    case 'rug':
      return 'rug';
    case 'plant':
    case 'tree':
      return 'plant';
    case 'floor-lamp':
    case 'table-lamp':
    case 'sconce':
      return 'lamp';
    case 'pendant':
    case 'chandelier':
    case 'ceiling-light':
    case 'track-light':
    case 'led-strip':
      return 'pendant';
    case 'bed':
      return 'bed';
    case 'nightstand':
      return 'nightstand';
    case 'wardrobe':
    case 'dresser':
      return 'wardrobe';
    case 'dining-table':
    case 'round-table':
    case 'kitchen-island':
      return 'table';
    case 'chair':
    case 'stool':
    case 'office-chair':
    case 'bench':
    case 'ottoman':
      return 'chair';
    case 'desk':
      return 'desk';
    case 'cabinet':
    case 'bookshelf':
    case 'sideboard':
    case 'filing':
      return 'storage';
    case 'artwork':
    case 'mirror':
    case 'vase':
    case 'decor':
    case 'clock':
    case 'cushion':
      return 'decor';
    default:
      return 'generic';
  }
};

export type SlotPlacement = { x: number; z: number; rotation: number; y?: number };

/**
 * Deterministic slot-based placement inside a room polygon.
 * Uses the room's bounding box and wall thickness so objects sit against walls
 * and never outside the room.
 */
export function placeInRoom(
  room: Room,
  product: { procedural: string; width: number; height: number; depth: number },
  index: number,
  existing: Placement[] = [],
): SlotPlacement {
  const b = roomBounds(room);
  const t = room.wallThickness || 0.12;
  const cx = (b.minX + b.maxX) / 2;
  const cz = (b.minZ + b.maxZ) / 2;
  const slot = slotOf(product.procedural);
  const w = product.width / 200;
  const d = product.depth / 200;
  const inner = { minX: b.minX + t, maxX: b.maxX - t, minZ: b.minZ + t, maxZ: b.maxZ - t };
  const fit = (x: number, z: number): SlotPlacement => ({
    x: clamp(x, inner.minX + Math.min(w, (inner.maxX - inner.minX) / 2), inner.maxX - Math.min(w, (inner.maxX - inner.minX) / 2)),
    z: clamp(z, inner.minZ + Math.min(d, (inner.maxZ - inner.minZ) / 2), inner.maxZ - Math.min(d, (inner.maxZ - inner.minZ) / 2)),
    rotation: 0,
  });

  switch (slot) {
    case 'sofa': {
      const p = fit(cx, inner.minZ + d + 0.04);
      return { ...p, rotation: 0 };
    }
    case 'tv': {
      // Wall-mounted: the placement's Y is the bottom edge, 1.05 m above the floor.
      const p = fit(cx, inner.maxZ - 0.12);
      return { ...p, rotation: Math.PI, y: 1.05 };
    }
    case 'console': {
      const p = fit(cx, inner.maxZ - d - 0.02);
      return { ...p, rotation: Math.PI, y: 0 };
    }
    case 'coffee':
      return fit(cx, cz + 0.1);
    case 'rug':
      return { ...fit(cx, cz), rotation: 0, y: 0.004 };
    case 'plant':
      return fit(index % 2 === 0 ? inner.maxX - 0.35 : inner.minX + 0.35, inner.minZ + 0.35);
    case 'lamp':
      return fit(index % 2 === 0 ? inner.minX + 0.3 : inner.maxX - 0.3, inner.minZ + 0.3);
    case 'pendant':
      return { ...fit(cx, cz), rotation: 0, y: Math.max(1.9, room.height - 0.45) };
    case 'bed':
      return { ...fit(cx, inner.minZ + d + 0.02), rotation: 0 };
    case 'nightstand': {
      const bed = existing.find((p) => slotOf(p.kind) === 'bed');
      const offset = bed ? bed.width / 2 + 0.28 : 0.9;
      const side = existing.filter((p) => slotOf(p.kind) === 'nightstand').length % 2 === 0 ? -1 : 1;
      return fit(cx + side * offset, inner.minZ + d + 0.05);
    }
    case 'wardrobe': {
      const p = fit(inner.maxX - d - 0.02, cz);
      return { ...p, rotation: -Math.PI / 2 };
    }
    case 'table':
      return fit(cx, cz);
    case 'chair': {
      const count = existing.filter((p) => slotOf(p.kind) === 'chair').length;
      const radius = 0.75;
      const angle = (Math.PI / 2) * (count % 4);
      return {
        x: clamp(cx + Math.cos(angle) * radius, inner.minX + w, inner.maxX - w),
        z: clamp(cz + Math.sin(angle) * radius, inner.minZ + d, inner.maxZ - d),
        rotation: -angle + Math.PI / 2,
      };
    }
    case 'desk':
      return { ...fit(cx, inner.minZ + d + 0.05), rotation: 0 };
    case 'storage': {
      const p = fit(inner.minX + d + 0.02, cz);
      return { ...p, rotation: Math.PI / 2 };
    }
    case 'decor': {
      const p = fit(inner.maxX - 0.08, cz);
      return { ...p, rotation: -Math.PI / 2, y: product.height / 200 + 0.6 };
    }
    case 'armchair':
      return { ...fit(inner.minX + d + 0.1, cz - 0.2), rotation: Math.PI / 2 };
    default: {
      const angle = (index * Math.PI) / 3;
      return fit(cx + Math.cos(angle) * 0.7, cz + Math.sin(angle) * 0.7);
    }
  }
}

export function makePlacement(
  room: Room,
  product: Product,
  position: SlotPlacement,
  existing: Placement[] = [],
): Placement {
  return {
    id: uid('obj'),
    roomId: room.id,
    productId: product.id,
    kind: product.procedural,
    label: product.name,
    x: position.x,
    y: position.y ?? 0,
    z: position.z,
    rotation: position.rotation,
    scale: 1,
    width: product.width / 100,
    height: product.height / 100,
    depth: product.depth / 100,
    color: null,
    material: null,
    config: {},
  };
}

export function addProductToRoom(room: Room, productId: string, existing: Placement[]): Placement | null {
  const product = PRODUCT_BY_ID[productId];
  if (!product) return null;
  const roomPlacements = existing.filter((p) => p.roomId === room.id);
  const slot = placeInRoom(room, product, roomPlacements.length, roomPlacements);
  return makePlacement(room, product, slot, roomPlacements);
}

/** Snap an object flush against the nearest wall, facing into the room. */
export function snapToWall(room: Room, placement: Placement): Partial<Placement> {
  const b = roomBounds(room);
  const t = room.wallThickness || 0.12;
  const inner = { minX: b.minX + t, maxX: b.maxX - t, minZ: b.minZ + t, maxZ: b.maxZ - t };
  // Rotated 90° the object's depth runs along X and its width along Z.
  const northSouth = { halfX: placement.width / 2, halfZ: placement.depth / 2 };
  const eastWest = { halfX: placement.depth / 2, halfZ: placement.width / 2 };
  const options: { distance: number; x: number; z: number; rotation: number; halfX: number; halfZ: number }[] = [
    { distance: placement.z - inner.minZ, x: placement.x, z: inner.minZ + placement.depth / 2, rotation: 0, ...northSouth },
    { distance: inner.maxZ - placement.z, x: placement.x, z: inner.maxZ - placement.depth / 2, rotation: Math.PI, ...northSouth },
    { distance: placement.x - inner.minX, x: inner.minX + placement.depth / 2, z: placement.z, rotation: -Math.PI / 2, ...eastWest },
    { distance: inner.maxX - placement.x, x: inner.maxX - placement.depth / 2, z: placement.z, rotation: Math.PI / 2, ...eastWest },
  ];
  options.sort((a, c) => a.distance - c.distance);
  const best = options[0];
  return {
    rotation: best.rotation,
    x: clamp(best.x, inner.minX + best.halfX, inner.maxX - best.halfX),
    z: clamp(best.z, inner.minZ + best.halfZ, inner.maxZ - best.halfZ),
  };
}

export function normalizeRoom(room: Room): Room {
  if (room.shape === 'RECT') {
    return { ...room, points: rectPoints(room.width, room.depth), ox: room.ox ?? 0, oz: room.oz ?? 0 };
  }
  return { ...room, ox: room.ox ?? 0, oz: room.oz ?? 0 };
}

export const defaultRoom = (overrides: Partial<Room> & { name: string; type: string }): Room => {
  const w = overrides.width ?? 4;
  const d = overrides.depth ?? 3.6;
  return {
    ...overrides,
    id: overrides.id ?? uid('room'),
    name: overrides.name,
    type: overrides.type,
    shape: overrides.shape ?? 'RECT',
    width: w,
    depth: d,
    height: overrides.height ?? 2.8,
    wallThickness: overrides.wallThickness ?? 0.12,
    points: overrides.points ?? rectPoints(w, d),
    doors:
      overrides.doors ??
      [{ id: uid('door'), edge: 3, offset: Math.min(0.9, w / 2), width: 0.9, height: 2.1, swing: 'in' }],
    windows:
      overrides.windows ??
      [{ id: uid('win'), edge: 0, offset: d / 2, width: Math.min(1.6, d * 0.5), height: 1.4, sill: 0.9 }],
    floorMaterial: overrides.floorMaterial ?? 'oak-natural',
    wallMaterial: overrides.wallMaterial ?? 'paint-ivory',
    ceilingColor: overrides.ceilingColor ?? '#F5F1E9',
    wallColor: overrides.wallColor ?? '#EFE7DA',
    lighting: overrides.lighting ?? { daylight: 0.85, warmth: 2700, night: false, lamps: true },
    ox: overrides.ox ?? 0,
    oz: overrides.oz ?? 0,
  };
};
