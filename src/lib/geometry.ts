import type { Door, Room, WindowOpening } from './types';

export type Pt = [number, number];

/** Shoelace area of a polygon in m². */
export function polygonArea(points: Pt[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[(i + 1) % points.length];
    sum += x1 * z2 - x2 * z1;
  }
  return Math.abs(sum) / 2;
}

export function polygonPerimeter(points: Pt[]): number {
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[(i + 1) % points.length];
    total += Math.hypot(x2 - x1, z2 - z1);
  }
  return total;
}

export function centroid(points: Pt[]): Pt {
  if (!points.length) return [0, 0];
  const sum = points.reduce((acc, [x, z]) => [acc[0] + x, acc[1] + z], [0, 0]);
  return [sum[0] / points.length, sum[1] / points.length];
}

export function pointInPolygon(point: Pt, polygon: Pt[]): boolean {
  const [x, z] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, zi] = polygon[i];
    const [xj, zj] = polygon[j];
    const intersect = zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export type WallSegment = {
  index: number;
  a: Pt;
  b: Pt;
  length: number;
  angle: number; // radians, direction a -> b
  normal: Pt; // inward normal
};

export function wallsOf(points: Pt[]): WallSegment[] {
  const segments: WallSegment[] = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    if (length < 1e-6) continue;
    const angle = Math.atan2(dz, dx);
    const mid: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const c = centroid(points);
    // pick the normal that points toward the centroid (inward)
    let nx = -Math.sin(angle);
    let nz = Math.cos(angle);
    const toCenter: Pt = [c[0] - mid[0], c[1] - mid[1]];
    if (nx * toCenter[0] + nz * toCenter[1] < 0) {
      nx = -nx;
      nz = -nz;
    }
    segments.push({ index: i, a, b, length, angle, normal: [nx, nz] });
  }
  return segments;
}

export function pointOnWall(segment: WallSegment, offset: number, inset = 0): Pt {
  const t = segment.length === 0 ? 0 : offset / segment.length;
  return [
    segment.a[0] + (segment.b[0] - segment.a[0]) * t + segment.normal[0] * inset,
    segment.a[1] + (segment.b[1] - segment.a[1]) * t + segment.normal[1] * inset,
  ];
}

/** Rectangular room points helper. */
export const rectPoints = (w: number, d: number): Pt[] => [
  [0, 0],
  [w, 0],
  [w, d],
  [0, d],
];

export const lShapePoints = (w: number, d: number, cutW: number, cutD: number): Pt[] => [
  [0, 0],
  [w, 0],
  [w, d - cutD],
  [w - cutW, d - cutD],
  [w - cutW, d],
  [0, d],
];

/** Wall surface area (both faces) minus openings, plus ceiling. */
export function roomSurfaces(room: Room) {
  const perimeter = polygonPerimeter(room.points);
  const openings = [...room.doors, ...room.windows].reduce(
    (sum, o) => sum + o.width * o.height,
    0,
  );
  const wallArea = Math.max(0, perimeter * room.height - openings);
  const floorArea = polygonArea(room.points);
  return {
    perimeter,
    floorArea,
    wallArea,
    ceilingArea: floorArea,
    volume: floorArea * room.height,
  };
}

/** Total material requirements derived from the surfaces. */
export function materialQuantities(room: Room) {
  const s = roomSurfaces(room);
  return {
    floor: s.floorArea,
    ceiling: s.ceilingArea,
    walls: s.wallArea,
    skirting: Math.max(0, s.perimeter - room.doors.reduce((sum, d) => sum + d.width, 0)),
  };
}

export const rotatePoint = (x: number, z: number, angle: number): Pt => [
  x * Math.cos(angle) - z * Math.sin(angle),
  x * Math.sin(angle) + z * Math.cos(angle),
];

/** Axis-aligned bounding box of a rotated footprint. */
export function footprint(placement: { x: number; z: number; width: number; depth: number; rotation: number }) {
  const hw = placement.width / 2;
  const hd = placement.depth / 2;
  const corners: Pt[] = [
    [-hw, -hd],
    [hw, -hd],
    [hw, hd],
    [-hw, hd],
  ].map(([x, z]) => {
    const [rx, rz] = rotatePoint(x, z, placement.rotation);
    return [placement.x + rx, placement.z + rz];
  });
  return corners;
}

/** Wall openings sorted along their wall, with the solid spans between them. */
export function wallSpans(
  segment: WallSegment,
  doors: Door[],
  windows: WindowOpening[],
): { start: number; end: number }[] {
  const holes = [...doors, ...windows]
    .filter((o) => o.edge === segment.index)
    .map((o) => [Math.max(0, o.offset - o.width / 2), Math.min(segment.length, o.offset + o.width / 2)])
    .sort((a, b) => a[0] - b[0]);
  const spans: { start: number; end: number }[] = [];
  let cursor = 0;
  for (const [start, end] of holes) {
    if (start > cursor) spans.push({ start: cursor, end: start });
    cursor = Math.max(cursor, end);
  }
  if (cursor < segment.length) spans.push({ start: cursor, end: segment.length });
  return spans;
}
