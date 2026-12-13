import { PRODUCT_BY_ID } from '../data/catalog';
import { MATERIAL_BY_ID } from '../data/materials';
import { roomSurfaces } from '../lib/geometry';
import type { Placement, Room } from '../lib/types';

export type BudgetLine = { key: string; label: string; labelFa: string; amount: number };

export function estimateRoom(room: Room, placements: Placement[]): { lines: BudgetLine[]; total: number } {
  const surfaces = roomSurfaces(room);
  const furniture = placements.reduce((sum, p) => sum + (PRODUCT_BY_ID[p.productId]?.price ?? 0), 0);
  const floorMaterial = MATERIAL_BY_ID[room.floorMaterial];
  const wallMaterial = MATERIAL_BY_ID[room.wallMaterial];
  const floor = Math.round(surfaces.floorArea * (floorMaterial?.pricePerSqm ?? 0));
  const walls = Math.round(surfaces.wallArea * (wallMaterial?.pricePerSqm ?? 18));
  const ceiling = Math.round(surfaces.ceilingArea * 16);
  const lighting = placements.filter((p) => ['pendant', 'chandelier', 'floor-lamp', 'table-lamp', 'ceiling-light'].includes(p.kind)).length
    ? 0
    : Math.round(surfaces.floorArea * 22);

  const lines: BudgetLine[] = [
    { key: 'furniture', label: 'Furniture & products', labelFa: 'مبلمان و محصولات', amount: furniture },
    { key: 'floor', label: 'Floor finish', labelFa: 'پوشش کف', amount: floor },
    { key: 'walls', label: 'Wall finish', labelFa: 'پوشش دیوار', amount: walls },
    { key: 'ceiling', label: 'Ceiling', labelFa: 'سقف', amount: ceiling },
  ];
  if (lighting) lines.push({ key: 'lighting', label: 'Lighting allowance', labelFa: 'برآورد روشنایی', amount: lighting });

  return { lines, total: lines.reduce((sum, line) => sum + line.amount, 0) };
}

export function estimateProject(rooms: Room[], placements: Placement[]) {
  const perRoom = rooms.map((room) => ({
    room,
    ...estimateRoom(room, placements.filter((p) => p.roomId === room.id)),
  }));
  const total = perRoom.reduce((sum, r) => sum + r.total, 0);
  return { perRoom, total };
}
