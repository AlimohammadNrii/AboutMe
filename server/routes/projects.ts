import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../db.js';
import { isStaff, requireUser } from '../auth.js';

const router = Router();

export const jparse = <T,>(value: string | null | undefined, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

export function shapeRoom(r: {
  id: string;
  projectId: string;
  floorId: string | null;
  name: string;
  type: string;
  shape: string;
  width: number;
  depth: number;
  height: number;
  wallThickness: number;
  points: string;
  doors: string;
  windows: string;
  floorMaterial: string;
  wallMaterial: string;
  ceilingColor: string;
  wallColor: string;
  lighting: string;
  ox: number;
  oz: number;
  order: number;
}) {
  return {
    id: r.id,
    projectId: r.projectId,
    floorId: r.floorId,
    name: r.name,
    type: r.type,
    shape: r.shape,
    width: r.width,
    depth: r.depth,
    height: r.height,
    wallThickness: r.wallThickness,
    points: jparse<number[][]>(r.points, []),
    doors: jparse<unknown[]>(r.doors, []),
    windows: jparse<unknown[]>(r.windows, []),
    floorMaterial: r.floorMaterial,
    wallMaterial: r.wallMaterial,
    ceilingColor: r.ceilingColor,
    wallColor: r.wallColor,
    lighting: jparse<Record<string, unknown>>(r.lighting, {}),
    ox: r.ox,
    oz: r.oz,
    order: r.order,
  };
}

export function shapePlacement(p: {
  id: string;
  roomId: string;
  productId: string;
  kind: string;
  label: string | null;
  x: number;
  y: number;
  z: number;
  rotation: number;
  scale: number;
  width: number;
  height: number;
  depth: number;
  color: string | null;
  material: string | null;
  config: string;
}) {
  return {
    id: p.id,
    roomId: p.roomId,
    productId: p.productId,
    kind: p.kind,
    label: p.label,
    x: p.x,
    y: p.y,
    z: p.z,
    rotation: p.rotation,
    scale: p.scale,
    width: p.width,
    height: p.height,
    depth: p.depth,
    color: p.color,
    material: p.material,
    config: jparse<Record<string, unknown>>(p.config, {}),
  };
}

async function loadProject(id: string) {
  const project = await db.project.findUnique({
    where: { id },
    include: {
      rooms: { orderBy: { order: 'asc' } },
      placements: { orderBy: { createdAt: 'asc' } },
      versions: { orderBy: { createdAt: 'desc' }, select: { id: true, name: true, createdAt: true } },
      user: { select: { id: true, name: true, email: true } },
    },
  });
  if (!project) return null;
  const { rooms, placements, versions, ...meta } = project;
  return {
    project: {
      ...meta,
      rooms: rooms.map(shapeRoom),
      placements: placements.map(shapePlacement),
      versions,
    },
  };
}

function canAccess(project: { userId: string }, user: { id: string; role: string }) {
  return project.userId === user.id || isStaff(user.role);
}

router.get('/', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const projects = await db.project.findMany({
    where: isStaff(user.role) && req.query.scope === 'all' ? {} : { userId: user.id },
    orderBy: { updatedAt: 'desc' },
    include: { _count: { select: { rooms: true, placements: true } } },
  });
  res.json({ projects });
});

router.post('/', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const b = req.body ?? {};
  const name = typeof b.name === 'string' && b.name.trim() ? b.name.trim() : 'Untitled project';
  const project = await db.project.create({
    data: {
      userId: user.id,
      name,
      propertyType: typeof b.propertyType === 'string' ? b.propertyType : 'apartment',
      totalArea: Number(b.totalArea) || 0,
      floors: Number(b.floors) || 1,
      unit: typeof b.unit === 'string' ? b.unit : 'm',
      style: typeof b.style === 'string' ? b.style : 'modern-warm',
      country: typeof b.country === 'string' ? b.country : null,
      city: typeof b.city === 'string' ? b.city : null,
      description: typeof b.description === 'string' ? b.description : null,
      levels: { create: { name: 'Ground floor', level: 0, height: 2.8 } },
    },
  });
  res.json({ project });
});

router.get('/:id', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const found = await loadProject(req.params.id);
  if (!found) return res.status(404).json({ error: 'NOT_FOUND' });
  if (!canAccess(found.project, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  res.json(found);
});

router.patch('/:id', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const project = await db.project.findUnique({ where: { id: req.params.id } });
  if (!project) return res.status(404).json({ error: 'NOT_FOUND' });
  if (!canAccess(project, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const b = req.body ?? {};
  const data: Record<string, unknown> = {};
  for (const key of ['name', 'propertyType', 'style', 'unit', 'country', 'city', 'description', 'status', 'notes', 'cover']) {
    if (typeof b[key] === 'string') data[key] = b[key];
  }
  for (const key of ['totalArea', 'floors', 'planScale', 'planX', 'planZ', 'planOpacity']) {
    if (b[key] !== undefined && !Number.isNaN(Number(b[key]))) data[key] = Number(b[key]);
  }
  if (typeof b.planImage === 'string' || b.planImage === null) data.planImage = b.planImage;
  if (typeof b.designerId === 'string' || b.designerId === null) data.designerId = b.designerId;
  if (typeof b.shareEnabled === 'boolean') {
    data.shareEnabled = b.shareEnabled;
    if (b.shareEnabled && !project.shareToken) data.shareToken = crypto.randomBytes(12).toString('base64url');
  }
  const updated = await db.project.update({ where: { id: project.id }, data });
  res.json({ project: updated });
});

router.delete('/:id', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const project = await db.project.findUnique({ where: { id: req.params.id } });
  if (!project) return res.status(404).json({ error: 'NOT_FOUND' });
  if (project.userId !== user.id && !isStaff(user.role)) return res.status(403).json({ error: 'FORBIDDEN' });
  await db.project.delete({ where: { id: project.id } });
  res.json({ ok: true });
});

router.post('/:id/duplicate', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const found = await loadProject(req.params.id);
  if (!found) return res.status(404).json({ error: 'NOT_FOUND' });
  if (!canAccess(found.project, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const src = found.project;
  const copy = await db.project.create({
    data: {
      userId: user.id,
      name: `${src.name} (copy)`,
      propertyType: src.propertyType,
      totalArea: src.totalArea,
      floors: src.floors,
      unit: src.unit,
      style: src.style,
      country: src.country,
      city: src.city,
      description: src.description,
      status: 'DRAFT',
      levels: { create: { name: 'Ground floor', level: 0, height: 2.8 } },
    },
  });
  const idMap = new Map<string, string>();
  for (const room of src.rooms) {
    const created = await db.room.create({
      data: {
        projectId: copy.id,
        name: room.name,
        type: room.type,
        shape: room.shape,
        width: room.width,
        depth: room.depth,
        height: room.height,
        wallThickness: room.wallThickness,
        points: JSON.stringify(room.points),
        doors: JSON.stringify(room.doors),
        windows: JSON.stringify(room.windows),
        floorMaterial: room.floorMaterial,
        wallMaterial: room.wallMaterial,
        ceilingColor: room.ceilingColor,
        wallColor: room.wallColor,
        lighting: JSON.stringify(room.lighting),
        ox: room.ox,
        oz: room.oz,
        order: room.order,
      },
    });
    idMap.set(room.id, created.id);
  }
  for (const p of src.placements) {
    const roomId = idMap.get(p.roomId);
    if (!roomId) continue;
    await db.placement.create({
      data: {
        projectId: copy.id,
        roomId,
        productId: p.productId,
        kind: p.kind,
        label: p.label,
        x: p.x,
        y: p.y,
        z: p.z,
        rotation: p.rotation,
        scale: p.scale,
        width: p.width,
        height: p.height,
        depth: p.depth,
        color: p.color,
        material: p.material,
        config: JSON.stringify(p.config),
      },
    });
  }
  res.json({ project: copy });
});

/** Authoritative bulk save for rooms + placements (studio autosave, version restore). */
export async function saveState(projectId: string, rooms: any[], placements: any[]) {
  const keepRoomIds = new Set(rooms.map((r: { id: string }) => String(r.id)).filter(Boolean));
  await db.room.deleteMany({
    where: { projectId, id: { notIn: Array.from(keepRoomIds) as string[] } },
  });

  for (const [index, r] of rooms.entries()) {
    const data = {
      projectId,
      name: String(r.name ?? 'Room'),
      type: String(r.type ?? 'custom'),
      shape: String(r.shape ?? 'RECT'),
      width: Number(r.width) || 1,
      depth: Number(r.depth) || 1,
      height: Number(r.height) || 2.8,
      wallThickness: Number(r.wallThickness) || 0.12,
      points: JSON.stringify(r.points ?? []),
      doors: JSON.stringify(r.doors ?? []),
      windows: JSON.stringify(r.windows ?? []),
      floorMaterial: String(r.floorMaterial ?? 'oak-natural'),
      wallMaterial: String(r.wallMaterial ?? 'paint-ivory'),
      ceilingColor: String(r.ceilingColor ?? '#F5F1E9'),
      wallColor: String(r.wallColor ?? '#EFE7DA'),
      lighting: JSON.stringify(r.lighting ?? {}),
      ox: Number(r.ox) || 0,
      oz: Number(r.oz) || 0,
      order: index,
    };
    await db.room.upsert({
      where: { id: String(r.id) },
      create: { id: String(r.id), ...data },
      update: data,
    });
  }

  await db.placement.deleteMany({ where: { projectId } });
  const roomIds = new Set(rooms.map((r: { id: string }) => String(r.id)));
  const valid = placements.filter((p: { roomId: string }) => roomIds.has(String(p.roomId)));
  if (valid.length) {
    await db.placement.createMany({
      data: valid.map((p: Record<string, unknown>) => ({
        id: String(p.id),
        projectId,
        roomId: String(p.roomId),
        productId: String(p.productId),
        kind: String(p.kind ?? 'decor'),
        label: p.label ? String(p.label) : null,
        x: Number(p.x) || 0,
        y: Number(p.y) || 0,
        z: Number(p.z) || 0,
        rotation: Number(p.rotation) || 0,
        scale: Number(p.scale) || 1,
        width: Number(p.width) || 0.5,
        height: Number(p.height) || 0.5,
        depth: Number(p.depth) || 0.5,
        color: p.color ? String(p.color) : null,
        material: p.material ? String(p.material) : null,
        config: JSON.stringify(p.config ?? {}),
      })),
    });
  }

  await db.project.update({ where: { id: projectId }, data: { updatedAt: new Date() } });
  return { rooms: rooms.length, placements: valid.length };
}

router.put('/:id/state', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const project = await db.project.findUnique({ where: { id: req.params.id } });
  if (!project) return res.status(404).json({ error: 'NOT_FOUND' });
  if (project.userId !== user.id && !isStaff(user.role)) return res.status(403).json({ error: 'FORBIDDEN' });
  const rooms = Array.isArray(req.body?.rooms) ? req.body.rooms : [];
  const placements = Array.isArray(req.body?.placements) ? req.body.placements : [];
  const result = await saveState(project.id, rooms, placements);
  res.json({ ok: true, savedAt: new Date().toISOString(), ...result });
});

router.get('/:id/versions', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const project = await db.project.findUnique({ where: { id: req.params.id } });
  if (!project) return res.status(404).json({ error: 'NOT_FOUND' });
  if (!canAccess(project, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const versions = await db.designVersion.findMany({
    where: { projectId: project.id },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ versions });
});

router.post('/:id/versions', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const project = await db.project.findUnique({ where: { id: req.params.id } });
  if (!project) return res.status(404).json({ error: 'NOT_FOUND' });
  if (!canAccess(project, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  const version = await db.designVersion.create({
    data: {
      projectId: project.id,
      name: typeof req.body?.name === 'string' && req.body.name ? req.body.name : `Version ${new Date().toLocaleString('en-GB')}`,
      snapshot: JSON.stringify({ rooms: req.body?.rooms ?? [], placements: req.body?.placements ?? [] }),
    },
  });
  res.json({ version });
});

router.post('/:id/versions/:versionId/restore', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const project = await db.project.findUnique({ where: { id: req.params.id } });
  if (!project) return res.status(404).json({ error: 'NOT_FOUND' });
  if (project.userId !== user.id && !isStaff(user.role)) return res.status(403).json({ error: 'FORBIDDEN' });
  const version = await db.designVersion.findUnique({ where: { id: req.params.versionId } });
  if (!version || version.projectId !== project.id) return res.status(404).json({ error: 'NOT_FOUND' });
  const snapshot = jparse<{ rooms: unknown[]; placements: unknown[] }>(version.snapshot, {
    rooms: [],
    placements: [],
  });
  await saveState(project.id, snapshot.rooms, snapshot.placements);
  res.json({ ok: true });
});

router.get('/:id/estimate', async (req, res) => {
  const user = requireUser(req, res);
  if (!user) return;
  const found = await loadProject(req.params.id);
  if (!found) return res.status(404).json({ error: 'NOT_FOUND' });
  if (!canAccess(found.project, user)) return res.status(403).json({ error: 'FORBIDDEN' });
  res.json({ rooms: found.project.rooms.length, placements: found.project.placements.length });
});

export default router;
