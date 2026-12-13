import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { FLOOR_MATERIALS, MATERIALS, WALL_MATERIALS, materialLabel } from '../data/materials';
import { cx } from '../components/ui/primitives';
import { PRODUCT_BY_ID } from '../data/catalog';
import { parseList } from '../lib/format';
import { MaterialSwatch } from './three/ProductThumb';

const WALL_COLORS = ['#F5F1E9', '#EFE7DA', '#E4DCCD', '#D9CBB6', '#CFC4B3', '#B9A88F', '#6A4A34', '#3A352E', '#6E7A5A', '#8A5A3B'];

export function MaterialPanel() {
  const { fa, t } = useI18n();
  const { rooms, activeRoomId, updateRoom, placements, selected, updatePlacement } = useStudio();
  const room = rooms.find((r) => r.id === activeRoomId);
  const placement = placements.find((p) => p.id === selected[0]);
  const product = placement ? PRODUCT_BY_ID[placement.productId] : undefined;

  if (!room) return <p className="p-4 text-[11px] text-stone">{t('studio.needRoom')}</p>;

  return (
    <div className="thin-scrollbar h-full overflow-y-auto">
      <div className="border-b border-line p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.floorMaterial')}</p>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {FLOOR_MATERIALS.map((material) => (
            <button
              key={material.id}
              onClick={() => updateRoom(room.id, { floorMaterial: material.id })}
              title={materialLabel(material.id, fa)}
              className={cx(
                'group relative aspect-square overflow-hidden border transition-all duration-300',
                room.floorMaterial === material.id
                  ? 'border-charcoal ring-1 ring-charcoal'
                  : 'border-line hover:-translate-y-0.5 hover:border-charcoal/40',
              )}
            >
              <MaterialSwatch materialId={material.id} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <span className="absolute inset-x-0 bottom-0 truncate bg-cream/85 px-1 py-0.5 text-[8px] text-charcoal/70 opacity-0 transition-opacity group-hover:opacity-100">
                {materialLabel(material.id, fa)}
              </span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-stone">{materialLabel(room.floorMaterial, fa)}</p>
      </div>

      <div className="border-b border-line p-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.wallColor')}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {WALL_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => updateRoom(room.id, { wallColor: color })}
              className={cx(
                'h-7 w-7 border transition-transform',
                room.wallColor.toLowerCase() === color.toLowerCase()
                  ? 'border-charcoal ring-1 ring-charcoal'
                  : 'border-line hover:scale-105',
              )}
              style={{ background: color }}
              aria-label={color}
            />
          ))}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <input
            type="color"
            value={room.wallColor}
            onChange={(e) => updateRoom(room.id, { wallColor: e.target.value })}
            className="h-8 w-10 cursor-pointer border border-line bg-cream"
          />
          <input
            value={room.wallColor}
            onChange={(e) => updateRoom(room.id, { wallColor: e.target.value })}
            className="input !py-1.5 !text-[11px]"
            dir="ltr"
          />
        </div>
        <div className="mt-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.ceilingColor')}</p>
          <div className="mt-2 flex items-center gap-2">
            <input
              type="color"
              value={room.ceilingColor}
              onChange={(e) => updateRoom(room.id, { ceilingColor: e.target.value })}
              className="h-8 w-10 cursor-pointer border border-line bg-cream"
            />
            <input
              value={room.ceilingColor}
              onChange={(e) => updateRoom(room.id, { ceilingColor: e.target.value })}
              className="input !py-1.5 !text-[11px]"
              dir="ltr"
            />
          </div>
        </div>
        <div className="mt-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'متریال دیوار' : 'Wall material'}</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {WALL_MATERIALS.map((material) => (
              <button
                key={material.id}
                onClick={() => updateRoom(room.id, { wallMaterial: material.id })}
                className={cx(
                  'border px-1 py-1.5 text-[9px] transition-colors',
                  room.wallMaterial === material.id
                    ? 'border-charcoal bg-charcoal text-ivory'
                    : 'border-line text-charcoal/65 hover:border-charcoal/40',
                )}
              >
                {materialLabel(material.id, fa)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {placement && product && (
        <div className="p-3">
          <p className="text-[10px] uppercase tracking-[0.16em] text-stone">
            {fa ? 'شیء انتخاب‌شده' : 'Selected object'}
          </p>
          <p className="mt-1 truncate text-[12px] font-medium">{fa ? product.nameFa : product.name}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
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
          <div className="mt-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.materialOverride')}</p>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {MATERIALS.filter((m) => ['FABRIC', 'WOOD', 'METAL', 'STONE'].includes(m.category)).slice(0, 8).map((material) => (
                <button
                  key={material.id}
                  onClick={() => updatePlacement(placement.id, { material: material.id, color: material.color })}
                  className={cx(
                    'flex items-center gap-1.5 border px-1.5 py-1 text-[9px] transition-colors',
                    placement.material === material.id ? 'border-charcoal' : 'border-line hover:border-charcoal/40',
                  )}
                >
                  <MaterialSwatch materialId={material.id} className="h-5 w-5 shrink-0 object-cover" />
                  <span className="truncate">{materialLabel(material.id, fa)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
