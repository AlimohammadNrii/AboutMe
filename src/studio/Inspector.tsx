import { Copy, Link2, Maximize2, Move, RotateCw, Trash2 } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { PRODUCT_BY_ID, PRODUCTS } from '../data/catalog';
import { MATERIALS, materialLabel } from '../data/materials';
import { ROOM_TYPES, roomType } from '../data/rooms';
import { formatArea, formatLength, parseList } from '../lib/format';
import { lShapePoints, polygonPerimeter, rectPoints, roomSurfaces } from '../lib/geometry';
import { roomArea, snapToWall } from './placement';
import { Button, Field, Input, Select, cx } from '../components/ui/primitives';
import { Link } from 'react-router-dom';

export function Inspector() {
  const { fa, t } = useI18n();
  const {
    rooms,
    placements,
    activeRoomId,
    selected,
    updateRoom,
    updatePlacement,
    deleteSelected,
    duplicateSelected,
    rotateSelected,
    deleteRoom,
    select,
    beginHistory,
    transformMode,
    setTransformMode,
  } = useStudio();

  const room = rooms.find((r) => r.id === activeRoomId);
  const selection = placements.filter((p) => selected.includes(p.id));

  if (selection.length === 1) {
    const placement = selection[0];
    const product = PRODUCT_BY_ID[placement.productId];
    const sameCategory = PRODUCTS.filter((p) => p.category === product?.category).slice(0, 12);
    return (
      <div className="thin-scrollbar h-full overflow-y-auto">
        <div className="border-b border-line p-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.inspector')}</p>
          <p className="mt-1 text-[13px] font-medium leading-snug">{fa ? product?.nameFa : product?.name}</p>
          <p className="text-[10px] uppercase tracking-[0.12em] text-stone">
            {product?.brand} · {product?.code}
          </p>
          {product && (
            <Link
              to={`/catalog/${product.id}`}
              className="mt-1 inline-flex items-center gap-1 text-[10px] text-brass hover:underline"
            >
              <Link2 size={10} /> {t('common.learnMore')}
            </Link>
          )}
        </div>

        <div className="space-y-3 border-b border-line p-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.position')}</p>
          <div className="grid grid-cols-2 gap-2">
            <Field label="X (m)">
              <Input
                type="number"
                step={0.05}
                value={Number(placement.x.toFixed(2))}
                onChange={(e) => updatePlacement(placement.id, { x: Number(e.target.value) })}
                className="!py-1.5 !text-[11px]"
              />
            </Field>
            <Field label="Z (m)">
              <Input
                type="number"
                step={0.05}
                value={Number(placement.z.toFixed(2))}
                onChange={(e) => updatePlacement(placement.id, { z: Number(e.target.value) })}
                className="!py-1.5 !text-[11px]"
              />
            </Field>
          </div>
          <Field label={`${t('studio.height')} Y (m)`}>
            <Input
              type="number"
              step={0.05}
              value={Number(placement.y.toFixed(2))}
              onChange={(e) => updatePlacement(placement.id, { y: Number(e.target.value) })}
              className="!py-1.5 !text-[11px]"
            />
          </Field>
          <div>
            <div className="flex items-center justify-between">
              <span className="label !mb-0">{t('studio.rotation')}</span>
              <span className="text-[10px] text-charcoal/60">{Math.round((placement.rotation * 180) / Math.PI)}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              step={5}
              value={((placement.rotation * 180) / Math.PI + 360) % 360}
              onChange={(e) => updatePlacement(placement.id, { rotation: (Number(e.target.value) * Math.PI) / 180 })}
              className="mt-1 w-full accent-charcoal"
            />
          </div>
          <div className="flex gap-1">
            {([
              { key: 'translate', icon: Move, label: fa ? 'جابه‌جایی' : 'Move' },
              { key: 'rotate', icon: RotateCw, label: fa ? 'چرخش' : 'Rotate' },
              { key: 'scale', icon: Maximize2, label: fa ? 'مقیاس' : 'Scale' },
            ] as const).map((mode) => (
              <button
                key={mode.key}
                onClick={() => setTransformMode(mode.key)}
                className={cx(
                  'flex flex-1 items-center justify-center gap-1 border px-1 py-1.5 text-[9px] uppercase tracking-[0.08em]',
                  transformMode === mode.key ? 'border-charcoal bg-charcoal text-ivory' : 'border-line text-charcoal/60 hover:border-charcoal/40',
                )}
              >
                <mode.icon size={10} /> {mode.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1">
            <button
              className="studio-btn"
              onClick={() => {
                if (!room) return;
                beginHistory();
                updatePlacement(placement.id, snapToWall(room, placement));
              }}
            >
              {fa ? 'چسباندن به دیوار' : 'Snap to wall'}
            </button>
            <button
              className="studio-btn"
              onClick={() => {
                beginHistory();
                updatePlacement(placement.id, { y: 0 });
              }}
            >
              {fa ? 'قرارگیری روی زمین' : 'Drop to floor'}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Field label={t('studio.width')}>
              <Input
                type="number"
                step={0.05}
                min={0.1}
                value={Number(placement.width.toFixed(2))}
                onChange={(e) => updatePlacement(placement.id, { width: Math.max(0.1, Number(e.target.value)) })}
                className="!px-1.5 !py-1.5 !text-[11px]"
              />
            </Field>
            <Field label={t('studio.depth')}>
              <Input
                type="number"
                step={0.05}
                min={0.1}
                value={Number(placement.depth.toFixed(2))}
                onChange={(e) => updatePlacement(placement.id, { depth: Math.max(0.1, Number(e.target.value)) })}
                className="!px-1.5 !py-1.5 !text-[11px]"
              />
            </Field>
            <Field label={t('studio.height')}>
              <Input
                type="number"
                step={0.05}
                min={0.05}
                value={Number(placement.height.toFixed(2))}
                onChange={(e) => updatePlacement(placement.id, { height: Math.max(0.05, Number(e.target.value)) })}
                className="!px-1.5 !py-1.5 !text-[11px]"
              />
            </Field>
          </div>
        </div>

        {product && (
          <div className="space-y-3 border-b border-line p-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.color')}</p>
            <div className="flex flex-wrap gap-1.5">
              {parseList<string>(product.colors).map((color) => (
                <button
                  key={color}
                  onClick={() => updatePlacement(placement.id, { color })}
                  className={cx(
                    'h-7 w-7 border',
                    (placement.color ?? product.colors[0]) === color ? 'border-charcoal ring-1 ring-charcoal' : 'border-line',
                  )}
                  style={{ background: color }}
                />
              ))}
              <input
                type="color"
                value={placement.color ?? parseList<string>(product.colors)[0] ?? '#D9CBB6'}
                onChange={(e) => updatePlacement(placement.id, { color: e.target.value })}
                className="h-7 w-8 cursor-pointer border border-line"
              />
            </div>
            <Field label={t('studio.materialOverride')}>
              <Select
                value={placement.material ?? ''}
                onChange={(e) => updatePlacement(placement.id, { material: e.target.value || null })}
                className="!py-1.5 !text-[11px]"
              >
                <option value="">{fa ? 'متریال اصلی محصول' : 'Product material'}</option>
                {MATERIALS.map((material) => (
                  <option key={material.id} value={material.id}>
                    {materialLabel(material.id, fa)}
                  </option>
                ))}
              </Select>
            </Field>
            {placement.kind === 'tv' && (
              <Field label={t('studio.placement')}>
                <Select
                  value={String(placement.config?.mount ?? 'wall')}
                  onChange={(e) =>
                    updatePlacement(placement.id, {
                      config: { ...placement.config, mount: e.target.value },
                      y: e.target.value === 'wall' ? 1.1 : 0.55,
                    })
                  }
                  className="!py-1.5 !text-[11px]"
                >
                  <option value="wall">{t('studio.wallMounted')}</option>
                  <option value="stand">{fa ? 'روی کنسول' : 'On a console'}</option>
                </Select>
              </Field>
            )}
            <Field label={t('studio.replace')}>
              <Select
                value=""
                onChange={(e) => {
                  const next = PRODUCTS.find((p) => p.id === e.target.value);
                  if (!next) return;
                  updatePlacement(placement.id, {
                    productId: next.id,
                    kind: next.procedural,
                    label: next.name,
                    width: next.width / 100,
                    height: next.height / 100,
                    depth: next.depth / 100,
                  });
                }}
                className="!py-1.5 !text-[11px]"
              >
                <option value="">{t('studio.selectProduct')}</option>
                {sameCategory.map((item) => (
                  <option key={item.id} value={item.id}>
                    {fa ? item.nameFa : item.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}

        <div className="flex gap-1 p-3">
          <Button size="sm" variant="quiet" className="flex-1" onClick={duplicateSelected}>
            <Copy size={11} /> {t('common.duplicate')}
          </Button>
          <Button size="sm" variant="danger" className="flex-1" onClick={deleteSelected}>
            <Trash2 size={11} /> {t('common.delete')}
          </Button>
        </div>
      </div>
    );
  }

  if (selection.length > 1) {
    return (
      <div className="p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.inspector')}</p>
        <p className="mt-2 text-[13px]">
          {selection.length} {t('studio.selected')}
        </p>
        <div className="mt-3 space-y-1">
          <button className="studio-btn w-full" onClick={() => rotateSelected(Math.PI / 12)}>
            {t('studio.rotate')} 15°
          </button>
          <button className="studio-btn w-full" onClick={() => rotateSelected(-Math.PI / 12)}>
            {t('studio.rotate')} −15°
          </button>
          <button className="studio-btn w-full" onClick={duplicateSelected}>
            {t('common.duplicate')}
          </button>
          <button className="studio-btn w-full" onClick={deleteSelected}>
            {t('common.delete')}
          </button>
          <button className="studio-btn w-full" onClick={() => select([])}>
            {t('common.cancel')}
          </button>
        </div>
      </div>
    );
  }

  if (!room) {
    return <p className="p-4 text-[11px] text-stone">{t('studio.needRoom')}</p>;
  }

  const surfaces = roomSurfaces(room);
  const kind = roomType(room.type);

  return (
    <div className="thin-scrollbar h-full overflow-y-auto">
      <div className="border-b border-line p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.roomName')}</p>
        <Input
          value={room.name}
          onChange={(e) => updateRoom(room.id, { name: e.target.value })}
          className="mt-1 !py-1.5 !text-[12px]"
        />
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Field label={t('studio.roomType')}>
            <Select
              value={room.type}
              onChange={(e) => updateRoom(room.id, { type: e.target.value })}
              className="!py-1.5 !text-[11px]"
            >
              {ROOM_TYPES.map((item) => (
                <option key={item.key} value={item.key}>
                  {fa ? item.fa : item.en}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={fa ? 'شکل' : 'Shape'}>
            <Select
              value={room.shape}
              onChange={(e) => {
                const shape = e.target.value;
                if (shape === 'RECT') updateRoom(room.id, { shape, points: rectPoints(room.width, room.depth) });
                else if (shape === 'LSHAPE')
                  updateRoom(room.id, {
                    shape,
                    points: lShapePoints(room.width, room.depth, room.width * 0.4, room.depth * 0.4),
                  });
                else updateRoom(room.id, { shape });
              }}
              className="!py-1.5 !text-[11px]"
            >
              <option value="RECT">{fa ? 'مستطیل / مربع' : 'Rectangle / square'}</option>
              <option value="LSHAPE">{fa ? 'ال شکل' : 'L-shape'}</option>
              <option value="POLYGON">{fa ? 'چندضلعی سفارشی' : 'Custom polygon'}</option>
            </Select>
          </Field>
        </div>
        <p className="mt-1 text-[10px] text-stone">
          {fa ? kind.fa : kind.en} · {formatArea(roomArea(room), fa)}
        </p>
      </div>

      <div className="space-y-2 border-b border-line p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('common.dimensions')}</p>
        <div className="grid grid-cols-2 gap-2">
          <Field label={`${t('studio.width')} (m)`}>
            <Input
              type="number"
              step={0.05}
              min={0.5}
              value={Number(room.width.toFixed(2))}
              onChange={(e) => updateRoom(room.id, { width: Number(e.target.value), shape: 'RECT' })}
              className="!py-1.5 !text-[11px]"
            />
          </Field>
          <Field label={`${t('studio.depth')} (m)`}>
            <Input
              type="number"
              step={0.05}
              min={0.5}
              value={Number(room.depth.toFixed(2))}
              onChange={(e) => updateRoom(room.id, { depth: Number(e.target.value), shape: 'RECT' })}
              className="!py-1.5 !text-[11px]"
            />
          </Field>
          <Field label={`${t('studio.wallHeight')} (m)`}>
            <Input
              type="number"
              step={0.05}
              min={2}
              max={6}
              value={Number(room.height.toFixed(2))}
              onChange={(e) => updateRoom(room.id, { height: Number(e.target.value) })}
              className="!py-1.5 !text-[11px]"
            />
          </Field>
          <Field label={`${t('studio.wallThickness')} (m)`}>
            <Input
              type="number"
              step={0.01}
              min={0.05}
              max={0.5}
              value={Number(room.wallThickness.toFixed(2))}
              onChange={(e) => updateRoom(room.id, { wallThickness: Number(e.target.value) })}
              className="!py-1.5 !text-[11px]"
            />
          </Field>
        </div>

        {room.shape === 'POLYGON' && (
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'نقاط دیوار' : 'Wall points'}</p>
            {room.points.map((point, index) => (
              <div key={index} className="flex items-center gap-1">
                <span className="w-4 text-[9px] text-stone">{index + 1}</span>
                <Input
                  type="number"
                  step={0.05}
                  value={Number(point[0].toFixed(2))}
                  onChange={(e) =>
                    updateRoom(room.id, {
                      points: room.points.map((p, i) => (i === index ? [Number(e.target.value), p[1]] : p)),
                    })
                  }
                  className="!px-1 !py-1 !text-[10px]"
                />
                <Input
                  type="number"
                  step={0.05}
                  value={Number(point[1].toFixed(2))}
                  onChange={(e) =>
                    updateRoom(room.id, {
                      points: room.points.map((p, i) => (i === index ? [p[0], Number(e.target.value)] : p)),
                    })
                  }
                  className="!px-1 !py-1 !text-[10px]"
                />
                <button
                  className="px-1 text-stone hover:text-red-800 disabled:opacity-30"
                  disabled={room.points.length <= 3}
                  onClick={() => updateRoom(room.id, { points: room.points.filter((_, i) => i !== index) })}
                >
                  ×
                </button>
              </div>
            ))}
            <button
              className="studio-btn mt-1 w-full"
              onClick={() => {
                const last = room.points[room.points.length - 1];
                const first = room.points[0];
                updateRoom(room.id, { points: [...room.points, [(last[0] + first[0]) / 2, (last[1] + first[1]) / 2]] });
              }}
            >
              {fa ? 'افزودن قطعه دیوار' : 'Add wall segment'}
            </button>
          </div>
        )}
      </div>

      <div className="space-y-1.5 border-b border-line p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.surfaces')}</p>
        {[
          [t('studio.area'), formatArea(surfaces.floorArea, fa)],
          [t('studio.perimeter'), formatLength(surfaces.perimeter, 'm', fa)],
          [t('studio.wallArea'), formatArea(surfaces.wallArea, fa)],
          [t('studio.volume'), `${surfaces.volume.toFixed(2)} m³`],
        ].map(([label, value]) => (
          <div key={label} className="flex items-center justify-between text-[11px]">
            <span className="text-charcoal/55">{label}</span>
            <span>{value}</span>
          </div>
        ))}
      </div>

      <div className="border-b border-line p-3 text-[11px]">
        <div className="flex items-center justify-between">
          <span className="text-charcoal/55">{fa ? 'درها' : 'Doors'}</span>
          <span>{room.doors.length}</span>
        </div>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-charcoal/55">{fa ? 'پنجره‌ها' : 'Windows'}</span>
          <span>{room.windows.length}</span>
        </div>
        <div className="mt-1 flex items-center justify-between">
          <span className="text-charcoal/55">{fa ? 'محیط آزاد' : 'Perimeter'}</span>
          <span>{polygonPerimeter(room.points).toFixed(2)} m</span>
        </div>
      </div>

      <div className="p-3">
        <Button
          size="sm"
          variant="danger"
          className="w-full"
          disabled={rooms.length <= 1}
          onClick={() => {
            if (confirm(fa ? 'این اتاق حذف شود؟' : 'Delete this room?')) deleteRoom(room.id);
          }}
        >
          <Trash2 size={11} /> {fa ? 'حذف اتاق' : 'Delete room'}
        </Button>
      </div>
    </div>
  );
}
