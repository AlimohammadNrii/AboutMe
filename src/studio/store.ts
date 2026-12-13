import { create } from 'zustand';
import type { Placement, Project, Room } from '../lib/types';
import { PRODUCT_BY_ID } from '../data/catalog';
import { uid } from '../lib/format';
import { addProductToRoom, defaultRoom, normalizeRoom, roomBounds } from './placement';
import { rectPoints } from '../lib/geometry';

export type Tool = 'select' | 'room' | 'polygon' | 'door' | 'window' | 'measure';
export type ViewMode = '2d' | '3d';
export type CameraMode = 'perspective' | 'top' | 'front' | 'side' | 'walk';
export type SaveStatus = 'saved' | 'saving' | 'dirty' | 'error';
export type TransformMode = 'translate' | 'rotate' | 'scale';
export type Quality = 'high' | 'balanced' | 'low';

type Snapshot = { rooms: Room[]; placements: Placement[] };

type StudioState = {
  project: Project | null;
  rooms: Room[];
  placements: Placement[];
  activeRoomId: string | null;
  selected: string[];
  tool: Tool;
  view: ViewMode;
  camera: CameraMode;
  showGrid: boolean;
  snapGrid: boolean;
  showDims: boolean;
  saveStatus: SaveStatus;
  savedAt: string | null;
  past: Snapshot[];
  future: Snapshot[];
  /** Objects currently playing their exit animation before removal. */
  exiting: string[];
  /** Object attached to the pointer while it is being placed in 3D. */
  placing: string | null;
  transformMode: TransformMode;
  quality: Quality;
  setPlacing: (id: string | null) => void;
  setTransformMode: (mode: TransformMode) => void;
  setQuality: (quality: Quality) => void;
  finishExit: (ids: string[]) => void;
  planImage: { url: string; width: number; x: number; z: number; opacity: number } | null;
  init: (project: Project) => void;
  setPlanImage: (image: StudioState['planImage']) => void;
  commit: (mutator: (draft: Snapshot) => void, options?: { history?: boolean }) => void;
  beginHistory: () => void;
  undo: () => void;
  redo: () => void;
  addRoom: (room?: Partial<Room> & { name: string; type: string }) => void;
  updateRoom: (id: string, patch: Partial<Room>) => void;
  deleteRoom: (id: string) => void;
  setActiveRoom: (id: string) => void;
  select: (ids: string[]) => void;
  toggleSelect: (id: string) => void;
  addPlacement: (roomId: string, productId: string) => void;
  addPlacements: (roomId: string, placements: Placement[]) => void;
  updatePlacement: (id: string, patch: Partial<Placement>) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
  rotateSelected: (radians: number) => void;
  setTool: (tool: Tool) => void;
  setView: (view: ViewMode) => void;
  setCamera: (camera: CameraMode) => void;
  setSaveStatus: (status: SaveStatus) => void;
  markSaved: (at?: string) => void;
  replaceAll: (rooms: Room[], placements: Placement[]) => void;
};

const LIMIT = 60;

export const useStudio = create<StudioState>()((set, get) => ({
  project: null,
  rooms: [],
  placements: [],
  activeRoomId: null,
  selected: [],
  tool: 'select',
  view: '2d',
  camera: 'perspective',
  showGrid: true,
  snapGrid: true,
  showDims: true,
  saveStatus: 'saved',
  savedAt: null,
  past: [],
  future: [],
  planImage: null,
  exiting: [],
  placing: null,
  transformMode: 'translate',
  quality: 'high',

  setPlacing: (placing) => set({ placing }),
  setTransformMode: (transformMode) => set({ transformMode }),
  setQuality: (quality) => set({ quality }),

  finishExit: (ids) => {
    set({ exiting: get().exiting.filter((id) => !ids.includes(id)) });
  },

  init: (project) => {
    const rooms = project.rooms.map(normalizeRoom);
    set({
      project,
      rooms,
      placements: project.placements,
      activeRoomId: rooms[0]?.id ?? null,
      selected: [],
      past: [],
      future: [],
      exiting: [],
      placing: null,
      saveStatus: 'saved',
      savedAt: project.updatedAt,
      planImage: project.planImage
        ? { url: project.planImage, width: project.planScale ?? 8, x: project.planX ?? 0, z: project.planZ ?? 0, opacity: project.planOpacity ?? 0.45 }
        : null,
    });
  },

  setPlanImage: (planImage) => set({ planImage }),

  commit: (mutator, options) => {
    const state = get();
    const draft: Snapshot = {
      rooms: state.rooms.map((room) => ({ ...room, points: room.points.map((p) => [...p] as [number, number]) })),
      placements: state.placements.map((placement) => ({ ...placement })),
    };
    mutator(draft);
    const withHistory = options?.history !== false;
    set({
      rooms: draft.rooms,
      placements: draft.placements,
      past: withHistory ? [...state.past, { rooms: state.rooms, placements: state.placements }].slice(-LIMIT) : state.past,
      future: withHistory ? [] : state.future,
      saveStatus: 'dirty',
    });
  },

  beginHistory: () => {
    const { past, rooms, placements } = get();
    set({ past: [...past, { rooms, placements }].slice(-LIMIT), future: [] });
  },

  undo: () => {
    const { past, rooms, placements, future } = get();
    if (!past.length) return;
    const previous = past[past.length - 1];
    set({
      rooms: previous.rooms,
      placements: previous.placements,
      past: past.slice(0, -1),
      future: [{ rooms, placements }, ...future].slice(0, LIMIT),
      saveStatus: 'dirty',
      selected: [],
    });
  },

  redo: () => {
    const { future, rooms, placements, past } = get();
    if (!future.length) return;
    const next = future[0];
    set({
      rooms: next.rooms,
      placements: next.placements,
      future: future.slice(1),
      past: [...past, { rooms, placements }].slice(-LIMIT),
      saveStatus: 'dirty',
      selected: [],
    });
  },

  addRoom: (room) => {
    const state = get();
    const bounds = state.rooms.map((r) => ({ ...roomBounds(r), ox: r.ox, oz: r.oz }));
    const maxX = bounds.length ? Math.max(...bounds.map((b) => b.ox + b.width)) : 0;
    const template = defaultRoom({
      name: room?.name ?? 'New room',
      type: room?.type ?? 'custom',
      ox: room?.ox ?? (state.rooms.length ? maxX + 0.6 : 0),
      oz: room?.oz ?? 0,
      ...room,
    });
    const created = normalizeRoom(template);
    get().commit((draft) => {
      draft.rooms.push(created);
    });
    set({ activeRoomId: created.id, selected: [] });
  },

  updateRoom: (id, patch) => {
    get().commit((draft) => {
      draft.rooms = draft.rooms.map((room) => {
        if (room.id !== id) return room;
        const next = { ...room, ...patch };
        if (next.shape === 'RECT' && (patch.width !== undefined || patch.depth !== undefined || patch.shape)) {
          next.points = rectPoints(next.width, next.depth);
        }
        if (patch.points) next.points = patch.points;
        return next;
      });
    });
  },

  deleteRoom: (id) => {
    const state = get();
    get().commit((draft) => {
      draft.rooms = draft.rooms.filter((room) => room.id !== id);
      draft.placements = draft.placements.filter((placement) => placement.roomId !== id);
    });
    if (state.activeRoomId === id) {
      const next = state.rooms.find((room) => room.id !== id);
      set({ activeRoomId: next?.id ?? null, selected: [] });
    }
  },

  setActiveRoom: (id) => set({ activeRoomId: id, selected: [] }),

  select: (ids) => set({ selected: ids }),

  toggleSelect: (id) => {
    const selected = get().selected;
    set({ selected: selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id] });
  },

  addPlacement: (roomId, productId) => {
    const room = get().rooms.find((r) => r.id === roomId);
    if (!room) return;
    const placement = addProductToRoom(room, productId, get().placements);
    if (!placement) return;
    get().commit((draft) => {
      draft.placements.push(placement);
    });
    set({ selected: [placement.id], activeRoomId: roomId, tool: 'select', placing: placement.id });
  },

  addPlacements: (roomId, placements) => {
    get().commit((draft) => {
      draft.placements = [...draft.placements.filter((p) => p.roomId !== roomId || p.kind === 'rug'), ...placements];
    });
    set({ selected: placements.map((p) => p.id), activeRoomId: roomId });
  },

  updatePlacement: (id, patch) => {
    get().commit(
      (draft) => {
        draft.placements = draft.placements.map((placement) =>
          placement.id === id ? { ...placement, ...patch } : placement,
        );
      },
      { history: false },
    );
  },

  deleteSelected: () => {
    const selected = get().selected;
    if (!selected.length) return;
    // Play the exit animation first, then remove from the saved model.
    set({ exiting: Array.from(new Set([...get().exiting, ...selected])), selected: [], placing: null });
    window.setTimeout(() => {
      get().commit((draft) => {
        draft.placements = draft.placements.filter((placement) => !selected.includes(placement.id));
      });
      get().finishExit(selected);
    }, 420);
  },

  duplicateSelected: () => {
    const { selected, placements } = get();
    if (!selected.length) return;
    const clones = placements
      .filter((placement) => selected.includes(placement.id))
      .map((placement) => ({
        ...placement,
        id: uid('obj'),
        x: placement.x + 0.25,
        z: placement.z + 0.25,
        config: { ...placement.config },
      }));
    get().commit((draft) => {
      draft.placements.push(...clones);
    });
    set({ selected: clones.map((clone) => clone.id) });
  },

  rotateSelected: (radians) => {
    const selected = get().selected;
    if (!selected.length) return;
    get().commit((draft) => {
      draft.placements = draft.placements.map((placement) =>
        selected.includes(placement.id)
          ? { ...placement, rotation: Number((placement.rotation + radians).toFixed(4)) }
          : placement,
      );
    });
  },

  setTool: (tool) => set({ tool }),
  setView: (view) => set({ view }),
  setCamera: (camera) => set({ camera }),
  setSaveStatus: (saveStatus) => set({ saveStatus }),
  markSaved: (at) => set({ saveStatus: 'saved', savedAt: at ?? new Date().toISOString() }),

  replaceAll: (rooms, placements) =>
    set({ rooms, placements, selected: [], past: [], future: [], saveStatus: 'dirty' }),
}));

export const productOf = (placement: Placement) => PRODUCT_BY_ID[placement.productId];
