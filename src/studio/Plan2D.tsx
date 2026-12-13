import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Grid2x2, Maximize, Minus, MousePointer2, PencilRuler, Plus, Ruler, SquareDashed } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStudio, productOf } from './store';
import { roomArea, roomBounds } from './placement';
import { MATERIAL_BY_ID } from '../data/materials';
import { PRODUCT_BY_ID } from '../data/catalog';
import { formatArea, formatLength, parseList, uid } from '../lib/format';
import { wallsOf, type Pt } from '../lib/geometry';
import type { Door, Room, WindowOpening } from '../lib/types';
import { cx } from '../components/ui/primitives';

type View = { x: number; y: number; scale: number };
type Drag =
  | { kind: 'pan'; startX: number; startY: number; view: View }
  | { kind: 'move'; start: Pt; originals: { id: string; x: number; z: number }[] }
  | { kind: 'draw'; start: Pt; current: Pt }
  | null;

const GRID = 0.05;

export function Plan2D() {
  const { fa, t } = useI18n();
  const {
    rooms,
    placements,
    activeRoomId,
    selected,
    tool,
    showGrid,
    showDims,
    snapGrid,
    planImage,
    setActiveRoom,
    select,
    toggleSelect,
    updatePlacement,
    updateRoom,
    addRoom,
    beginHistory,
    setTool,
    commit,
  } = useStudio();

  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 900, h: 620 });
  const [view, setView] = useState<View>({ x: 80, y: 80, scale: 70 });
  const [drag, setDrag] = useState<Drag>(null);
  const [space, setSpace] = useState(false);
  const [measure, setMeasure] = useState<Pt[]>([]);
  const [imgAspect, setImgAspect] = useState(1);
  const [hoverWall, setHoverWall] = useState<{ roomId: string; edge: number; offset: number } | null>(null);

  const activeRoom = rooms.find((room) => room.id === activeRoomId) ?? null;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      setSize({ w: el.clientWidth, h: el.clientHeight });
    });
    observer.observe(el);
    setSize({ w: el.clientWidth, h: el.clientHeight });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpace(true);
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpace(false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    if (!planImage?.url) return;
    const img = new Image();
    img.onload = () => setImgAspect(img.naturalHeight / img.naturalWidth || 1);
    img.src = planImage.url;
  }, [planImage?.url]);

  const fit = useCallback(() => {
    const all = rooms.length ? rooms : [];
    if (!all.length) {
      setView({ x: size.w / 2 - 3 * 70, y: size.h / 2 - 2.5 * 70, scale: 70 });
      return;
    }
    const minX = Math.min(...all.map((r) => r.ox));
    const minZ = Math.min(...all.map((r) => r.oz));
    const maxX = Math.max(...all.map((r) => r.ox + roomBounds(r).width));
    const maxZ = Math.max(...all.map((r) => r.oz + roomBounds(r).depth));
    const w = Math.max(1, maxX - minX);
    const h = Math.max(1, maxZ - minZ);
    const scale = Math.min((size.w - 160) / w, (size.h - 140) / h);
    setView({
      scale,
      x: (size.w - w * scale) / 2 - minX * scale,
      y: (size.h - h * scale) / 2 - minZ * scale,
    });
  }, [rooms, size.h, size.w]);

  useEffect(() => {
    fit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h]);

  const worldFromEvent = useCallback(
    (e: React.PointerEvent | PointerEvent): Pt => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return [0, 0];
      return [(e.clientX - rect.left - view.x) / view.scale, (e.clientY - rect.top - view.y) / view.scale];
    },
    [view],
  );

  const snap = useCallback(
    (point: Pt): Pt => {
      if (!snapGrid) return [Number(point[0].toFixed(3)), Number(point[1].toFixed(3))];
      return [Math.round(point[0] / GRID) * GRID, Math.round(point[1] / GRID) * GRID];
    },
    [snapGrid],
  );

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const scale = Math.min(400, Math.max(12, view.scale * factor));
    setView({
      scale,
      x: px - (px - view.x) * (scale / view.scale),
      y: py - (py - view.y) * (scale / view.scale),
    });
  };

  const nearestWall = (point: Pt) => {
    let best: { roomId: string; edge: number; offset: number; distance: number } | null = null;
    for (const room of rooms) {
      const segments = wallsOf(room.points);
      for (const segment of segments) {
        const ax = room.ox + segment.a[0];
        const az = room.oz + segment.a[1];
        const bx = room.ox + segment.b[0];
        const bz = room.oz + segment.b[1];
        const dx = bx - ax;
        const dz = bz - az;
        const lengthSq = dx * dx + dz * dz;
        if (!lengthSq) continue;
        const t = Math.max(0, Math.min(1, ((point[0] - ax) * dx + (point[1] - az) * dz) / lengthSq));
        const px = ax + t * dx;
        const pz = az + t * dz;
        const distance = Math.hypot(point[0] - px, point[1] - pz);
        if (distance < 0.28 && (!best || distance < best.distance)) {
          best = { roomId: room.id, edge: segment.index, offset: t * segment.length, distance };
        }
      }
    }
    return best;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const point = worldFromEvent(e);
    if (e.button === 1 || space) {
      setDrag({ kind: 'pan', startX: e.clientX, startY: e.clientY, view });
      return;
    }
    if (tool === 'room' || tool === 'polygon') {
      const start = snap(point);
      setDrag({ kind: 'draw', start, current: start });
      return;
    }
    if (tool === 'door' || tool === 'window') {
      const wall = nearestWall(point);
      if (wall) {
        const room = rooms.find((r) => r.id === wall.roomId);
        if (room) {
          if (tool === 'door') {
            const door: Door = {
              id: uid('door'),
              edge: wall.edge,
              offset: wall.offset,
              width: 0.9,
              height: 2.1,
              swing: 'in',
            };
            updateRoom(room.id, { doors: [...room.doors, door] });
          } else {
            const win: WindowOpening = {
              id: uid('win'),
              edge: wall.edge,
              offset: wall.offset,
              width: Math.min(1.6, Math.max(0.8, wall.offset)),
              height: 1.4,
              sill: 0.9,
            };
            updateRoom(room.id, { windows: [...room.windows, win] });
          }
        }
      }
      return;
    }
    if (tool === 'measure') {
      setMeasure((prev) => (prev.length >= 2 ? [snap(point)] : [...prev, snap(point)]));
      return;
    }
    setDrag({ kind: 'pan', startX: e.clientX, startY: e.clientY, view });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const point = worldFromEvent(e);
    if (tool === 'door' || tool === 'window') {
      const wall = nearestWall(point);
      setHoverWall(wall ? { roomId: wall.roomId, edge: wall.edge, offset: wall.offset } : null);
    }
    if (!drag) return;
    if (drag.kind === 'pan') {
      setView({
        ...drag.view,
        x: drag.view.x + (e.clientX - drag.startX),
        y: drag.view.y + (e.clientY - drag.startY),
      });
      return;
    }
    if (drag.kind === 'draw') {
      setDrag({ ...drag, current: snap(point) });
      return;
    }
    if (drag.kind === 'move') {
      const dx = point[0] - drag.start[0];
      const dz = point[1] - drag.start[1];
      for (const original of drag.originals) {
        const room = rooms.find((r) => r.id === placements.find((p) => p.id === original.id)?.roomId);
        let nx = original.x + dx;
        let nz = original.z + dz;
        if (room) {
          const b = roomBounds(room);
          const placement = placements.find((p) => p.id === original.id);
          if (placement) {
            nx = Math.min(Math.max(nx, b.minX + placement.width / 2), b.maxX - placement.width / 2);
            nz = Math.min(Math.max(nz, b.minZ + placement.depth / 2), b.maxZ - placement.depth / 2);
          }
        }
        updatePlacement(original.id, { x: Number(nx.toFixed(3)), z: Number(nz.toFixed(3)) });
      }
    }
  };

  const onPointerUp = () => {
    if (drag?.kind === 'draw') {
      const x1 = Math.min(drag.start[0], drag.current[0]);
      const z1 = Math.min(drag.start[1], drag.current[1]);
      const w = Math.abs(drag.current[0] - drag.start[0]);
      const d = Math.abs(drag.current[1] - drag.start[1]);
      if (w > 0.6 && d > 0.6) {
        addRoom({ name: fa ? 'اتاق جدید' : 'New room', type: 'custom', width: w, depth: d, ox: x1, oz: z1 });
      }
    }
    setDrag(null);
  };

  const startMove = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    if (tool !== 'select') return;
    const placement = placements.find((p) => p.id === id);
    if (!placement) return;
    const nextSelection = e.shiftKey
      ? selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id]
      : selected.includes(id)
        ? selected
        : [id];
    if (e.shiftKey) toggleSelect(id);
    else if (!selected.includes(id)) select([id]);
    const originals = placements
      .filter((p) => nextSelection.includes(p.id) || p.id === id)
      .map((p) => ({ id: p.id, x: p.x, z: p.z }));
    beginHistory();
    setDrag({ kind: 'move', start: worldFromEvent(e), originals });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      const state = useStudio.getState();
      if (e.key === 'Escape') {
        state.select([]);
        setMeasure([]);
        state.setTool('select');
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected.length) {
        e.preventDefault();
        state.deleteSelected();
      }
      if (e.key.toLowerCase() === 'r' && state.selected.length) {
        state.rotateSelected(e.shiftKey ? Math.PI / 2 : Math.PI / 12);
      }
      if (e.key.toLowerCase() === 'd' && state.selected.length && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        state.duplicateSelected();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) state.redo();
        else state.undo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        state.redo();
      }
      if (e.key === 'v') state.setTool('select');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const gridStep = view.scale < 26 ? 1 : 0.25;
  const visible = {
    x0: -view.x / view.scale,
    y0: -view.y / view.scale,
    x1: (size.w - view.x) / view.scale,
    y1: (size.h - view.y) / view.scale,
  };
  const lines = useMemo(() => {
    const result: { x?: number; y?: number; major: boolean }[] = [];
    const startX = Math.floor(visible.x0 / gridStep) * gridStep;
    for (let x = startX; x <= visible.x1; x += gridStep) {
      result.push({ x, major: Math.abs(x / 1 - Math.round(x)) < 1e-6 });
    }
    const startY = Math.floor(visible.y0 / gridStep) * gridStep;
    for (let z = startY; z <= visible.y1; z += gridStep) {
      result.push({ y: z, major: Math.abs(z - Math.round(z)) < 1e-6 });
    }
    return result.slice(0, 400);
  }, [visible.x0, visible.x1, visible.y0, visible.y1, gridStep]);

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden bg-[#F1ECE2]">
      <svg
        ref={svgRef}
        className={cx('h-full w-full touch-none select-none', space ? 'cursor-grab' : tool === 'select' ? 'cursor-default' : 'cursor-crosshair')}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
          {showGrid && (
            <g stroke="#8B8478" strokeOpacity={0.16} vectorEffect="non-scaling-stroke">
              {lines.map((line, index) =>
                line.x !== undefined ? (
                  <line
                    key={`x${index}`}
                    x1={line.x}
                    y1={visible.y0}
                    x2={line.x}
                    y2={visible.y1}
                    strokeOpacity={line.major ? 0.28 : 0.1}
                  />
                ) : (
                  <line
                    key={`y${index}`}
                    x1={visible.x0}
                    y1={line.y}
                    x2={visible.x1}
                    y2={line.y}
                    strokeOpacity={line.major ? 0.28 : 0.1}
                  />
                ),
              )}
            </g>
          )}

          {planImage && (
            <image
              href={planImage.url}
              x={planImage.x}
              y={planImage.z}
              width={planImage.width}
              height={planImage.width * imgAspect}
              opacity={planImage.opacity}
              preserveAspectRatio="none"
            />
          )}

          {rooms.map((room) => (
            <RoomShape
              key={room.id}
              room={room}
              active={room.id === activeRoomId}
              onActivate={() => setActiveRoom(room.id)}
              showDims={showDims}
              hoverWall={hoverWall?.roomId === room.id ? hoverWall : null}
            />
          ))}

          {placements.map((placement) => {
            const isSelected = selected.includes(placement.id);
            const product = PRODUCT_BY_ID[placement.productId];
            const color = placement.color ?? parseList<string>(product?.colors)[0] ?? '#C9A579';
            const width = placement.width;
            const depth = placement.depth;
            return (
              <g
                key={placement.id}
                transform={`translate(${placement.x} ${placement.z}) rotate(${(placement.rotation * 180) / Math.PI})`}
                opacity={rooms.find((r) => r.id === placement.roomId)?.id === activeRoomId ? 1 : 0.62}
                style={{ cursor: tool === 'select' ? 'move' : 'inherit' }}
                onPointerDown={(e) => startMove(e, placement.id)}
              >
                <rect
                  x={-width / 2}
                  y={-depth / 2}
                  width={width}
                  height={depth}
                  fill={color}
                  fillOpacity={0.55}
                  stroke={isSelected ? '#26221E' : '#26221E'}
                  strokeOpacity={isSelected ? 1 : 0.4}
                  strokeWidth={isSelected ? 0.03 : 0.012}
                />
                <line x1={0} y1={0} x2={0} y2={-depth / 2} stroke="#26221E" strokeOpacity={0.5} strokeWidth={0.015} />
                <text
                  x={0}
                  y={0}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={Math.min(0.16, Math.max(0.09, width / 6))}
                  fill="#26221E"
                  fillOpacity={0.75}
                  style={{ pointerEvents: 'none' }}
                >
                  {placement.kind}
                </text>
                {isSelected && (
                  <>
                    <rect
                      x={-width / 2 - 0.05}
                      y={-depth / 2 - 0.05}
                      width={width + 0.1}
                      height={depth + 0.1}
                      fill="none"
                      stroke="#A17F45"
                      strokeWidth={0.012}
                      strokeDasharray="0.08 0.06"
                    />
                    <circle cx={0} cy={-depth / 2 - 0.18} r={0.06} fill="#A17F45" />
                  </>
                )}
              </g>
            );
          })}

          {drag?.kind === 'draw' && (
            <rect
              x={Math.min(drag.start[0], drag.current[0])}
              y={Math.min(drag.start[1], drag.current[1])}
              width={Math.abs(drag.current[0] - drag.start[0])}
              height={Math.abs(drag.current[1] - drag.start[1])}
              fill="#A17F45"
              fillOpacity={0.12}
              stroke="#A17F45"
              strokeWidth={0.015}
              strokeDasharray="0.1 0.06"
            />
          )}

          {measure.length > 0 && (
            <g>
              {measure.map((point, index) => (
                <circle key={index} cx={point[0]} cy={point[1]} r={0.05} fill="#A17F45" />
              ))}
              {measure.length === 2 && (
                <>
                  <line
                    x1={measure[0][0]}
                    y1={measure[0][1]}
                    x2={measure[1][0]}
                    y2={measure[1][1]}
                    stroke="#A17F45"
                    strokeWidth={0.015}
                    strokeDasharray="0.08 0.05"
                  />
                  <text
                    x={(measure[0][0] + measure[1][0]) / 2}
                    y={(measure[0][1] + measure[1][1]) / 2 - 0.1}
                    textAnchor="middle"
                    fontSize={0.15}
                    fill="#26221E"
                  >
                    {formatLength(Math.hypot(measure[1][0] - measure[0][0], measure[1][1] - measure[0][1]), 'm', fa)}
                  </text>
                </>
              )}
            </g>
          )}
        </g>
      </svg>

      {/* toolbar */}
      <div className="absolute left-3 top-3 flex flex-col gap-1 border border-line bg-cream/95 p-1 backdrop-blur">
        {[
          { key: 'select' as const, icon: MousePointer2, label: t('studio.toolSelect') },
          { key: 'room' as const, icon: SquareDashed, label: t('studio.toolRoom') },
          { key: 'door' as const, icon: PencilRuler, label: t('studio.toolDoor') },
          { key: 'window' as const, icon: Grid2x2, label: t('studio.toolWindow') },
          { key: 'measure' as const, icon: Ruler, label: t('studio.toolMeasure') },
        ].map((item) => (
          <button
            key={item.key}
            title={item.label}
            onClick={() => {
              setTool(item.key);
              setMeasure([]);
            }}
            className={cx('flex h-8 w-8 items-center justify-center transition-colors', tool === item.key ? 'bg-charcoal text-ivory' : 'text-charcoal/60 hover:bg-sand')}
          >
            <item.icon size={14} />
          </button>
        ))}
      </div>

      {/* zoom */}
      <div className="absolute bottom-3 left-3 flex items-center gap-1 border border-line bg-cream/95 p-1 backdrop-blur">
        <button className="flex h-7 w-7 items-center justify-center text-charcoal/70 hover:bg-sand" onClick={() => setView({ ...view, scale: Math.min(400, view.scale * 1.2) })} title={t('studio.zoomIn')}>
          <Plus size={13} />
        </button>
        <button className="flex h-7 w-7 items-center justify-center text-charcoal/70 hover:bg-sand" onClick={() => setView({ ...view, scale: Math.max(12, view.scale / 1.2) })} title={t('studio.zoomOut')}>
          <Minus size={13} />
        </button>
        <button className="flex h-7 w-7 items-center justify-center text-charcoal/70 hover:bg-sand" onClick={fit} title={t('studio.fit')}>
          <Maximize size={13} />
        </button>
        <span className="px-2 text-[10px] text-stone">{Math.round(view.scale)}%</span>
      </div>

      <div className="pointer-events-none absolute bottom-3 right-3 flex flex-col items-end gap-1 text-[10px] text-stone">
        <span className="bg-cream/80 px-2 py-1">{t('studio.dragHint')}</span>
        {activeRoom && (
          <span className="bg-cream/80 px-2 py-1">
            {activeRoom.name} · {formatArea(roomArea(activeRoom), fa)}
          </span>
        )}
      </div>
    </div>
  );
}

function RoomShape({
  room,
  active,
  onActivate,
  showDims,
  hoverWall,
}: {
  room: Room;
  active: boolean;
  onActivate: () => void;
  showDims: boolean;
  hoverWall: { edge: number; offset: number } | null;
}) {
  const { fa, t } = useI18n();
  const material = MATERIAL_BY_ID[room.floorMaterial];
  const segments = wallsOf(room.points);
  const area = roomArea(room);
  const unit = 'm' as const;
  const polygon = room.points.map(([x, z]) => `${x + room.ox},${z + room.oz}`).join(' ');

  return (
    <g>
      <polygon
        points={polygon}
        fill={material?.color ?? '#D9CBB6'}
        fillOpacity={active ? 0.32 : 0.18}
        stroke="#26221E"
        strokeOpacity={active ? 0.9 : 0.35}
        strokeWidth={room.wallThickness}
        strokeLinejoin="miter"
        onPointerDown={(e) => {
          e.stopPropagation();
          onActivate();
        }}
        style={{ cursor: 'pointer' }}
      />
      <polygon
        points={polygon}
        fill="transparent"
        stroke="#F7F3EC"
        strokeOpacity={0.5}
        strokeWidth={room.wallThickness * 0.45}
        strokeLinejoin="miter"
        pointerEvents="none"
      />

      {segments.map((segment) => {
        const ax = room.ox + segment.a[0];
        const az = room.oz + segment.a[1];
        const bx = room.ox + segment.b[0];
        const bz = room.oz + segment.b[1];
        const openings = [
          ...room.doors.filter((d) => d.edge === segment.index).map((d) => ({ ...d, type: 'door' as const })),
          ...room.windows.filter((w) => w.edge === segment.index).map((w) => ({ ...w, type: 'window' as const })),
        ];
        return (
          <g key={`${room.id}-${segment.index}`}>
            {openings.map((opening) => {
              const t0 = (opening.offset - opening.width / 2) / segment.length;
              const t1 = (opening.offset + opening.width / 2) / segment.length;
              const x0 = ax + (bx - ax) * t0;
              const z0 = az + (bz - az) * t0;
              const x1 = ax + (bx - ax) * t1;
              const z1 = az + (bz - az) * t1;
              return (
                <g key={opening.id}>
                  <line
                    x1={x0}
                    y1={z0}
                    x2={x1}
                    y2={z1}
                    stroke="#F1ECE2"
                    strokeWidth={room.wallThickness * 1.25}
                  />
                  {opening.type === 'door' ? (
                    <path
                      d={`M ${x0} ${z0} L ${x0 + (x1 - x0) * 0.15} ${z0 + (z1 - z0) * 0.15 + opening.width * 0.9}`}
                      stroke="#8B8478"
                      strokeWidth={0.012}
                      fill="none"
                    />
                  ) : (
                    <line
                      x1={x0}
                      y1={z0}
                      x2={x1}
                      y2={z1}
                      stroke="#7FA0A6"
                      strokeWidth={room.wallThickness * 0.6}
                    />
                  )}
                </g>
              );
            })}
            {showDims && (
              <g>
                <line
                  x1={ax}
                  y1={az}
                  x2={bx}
                  y2={bz}
                  stroke="#A17F45"
                  strokeOpacity={0.55}
                  strokeWidth={0.008}
                  strokeDasharray="0.05 0.05"
                  transform={`translate(${-segment.normal[0] * 0.28} ${-segment.normal[1] * 0.28})`}
                />
                <text
                  x={(ax + bx) / 2 - segment.normal[0] * 0.38}
                  y={(az + bz) / 2 - segment.normal[1] * 0.38}
                  textAnchor="middle"
                  fontSize={0.14}
                  fill="#6A4A34"
                  transform={`rotate(${(segment.angle * 180) / Math.PI} ${(ax + bx) / 2 - segment.normal[0] * 0.38} ${(az + bz) / 2 - segment.normal[1] * 0.38})`}
                >
                  {formatLength(segment.length, unit, fa)}
                </text>
              </g>
            )}
          </g>
        );
      })}

      {hoverWall && segments[hoverWall.edge] && (
        <circle
          cx={room.ox + segments[hoverWall.edge].a[0] + (segments[hoverWall.edge].b[0] - segments[hoverWall.edge].a[0]) * (hoverWall.offset / segments[hoverWall.edge].length)}
          cy={room.oz + segments[hoverWall.edge].a[1] + (segments[hoverWall.edge].b[1] - segments[hoverWall.edge].a[1]) * (hoverWall.offset / segments[hoverWall.edge].length)}
          r={0.09}
          fill="#A17F45"
          fillOpacity={0.8}
        />
      )}

      <text
        x={room.ox + room.points.reduce((sum, p) => sum + p[0], 0) / room.points.length}
        y={room.oz + room.points.reduce((sum, p) => sum + p[1], 0) / room.points.length - 0.1}
        textAnchor="middle"
        fontSize={0.2}
        fill="#26221E"
        fillOpacity={0.85}
        style={{ pointerEvents: 'none' }}
      >
        {room.name}
      </text>
      <text
        x={room.ox + room.points.reduce((sum, p) => sum + p[0], 0) / room.points.length}
        y={room.oz + room.points.reduce((sum, p) => sum + p[1], 0) / room.points.length + 0.14}
        textAnchor="middle"
        fontSize={0.13}
        fill="#8B8478"
        style={{ pointerEvents: 'none' }}
      >
        {formatArea(area, fa)}
      </text>
    </g>
  );
}

export function usePlacementLabel() {
  const { fa } = useI18n();
  return (productId: string) => {
    const product = PRODUCT_BY_ID[productId];
    return product ? (fa ? product.nameFa : product.name) : productId;
  };
}

export { productOf };
