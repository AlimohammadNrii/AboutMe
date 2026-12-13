import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { PRODUCTS } from '../data/catalog';
import { parseList } from '../lib/format';
import { ProductThumb } from './three/ProductThumb';
import { cx } from '../components/ui/primitives';

const LIGHT_KINDS = ['pendant', 'chandelier', 'ceiling-light', 'sconce', 'floor-lamp', 'table-lamp', 'led-strip', 'track-light'];

export function LightingPanel() {
  const { fa, t } = useI18n();
  const { rooms, activeRoomId, updateRoom, addPlacement, placements, selected, updatePlacement } = useStudio();
  const room = rooms.find((r) => r.id === activeRoomId);
  if (!room) return <p className="p-4 text-[11px] text-stone">{t('studio.needRoom')}</p>;
  const lighting = room.lighting;
  const placement = placements.find((p) => p.id === selected[0]);

  const lights = PRODUCTS.filter((p) => LIGHT_KINDS.includes(p.procedural));

  return (
    <div className="thin-scrollbar h-full overflow-y-auto">
      <div className="space-y-4 border-b border-line p-3">
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.daylight')}</p>
            <span className="text-[10px] text-charcoal/60">{Math.round(lighting.daylight * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={lighting.daylight}
            onChange={(e) => updateRoom(room.id, { lighting: { ...lighting, daylight: Number(e.target.value) } })}
            className="mt-1 w-full accent-charcoal"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('studio.warmth')}</p>
            <span className="text-[10px] text-charcoal/60">{lighting.warmth} K</span>
          </div>
          <input
            type="range"
            min={2200}
            max={5000}
            step={100}
            value={lighting.warmth}
            onChange={(e) => updateRoom(room.id, { lighting: { ...lighting, warmth: Number(e.target.value) } })}
            className="mt-1 w-full accent-charcoal"
          />
          <div className="mt-1 flex justify-between text-[9px] text-stone">
            <span>{fa ? 'گرم' : 'Warm'}</span>
            <span>{fa ? 'خنثی' : 'Neutral'}</span>
            <span>{fa ? 'سرد' : 'Cool'}</span>
          </div>
        </div>
        <label className="flex items-center justify-between border-t border-line pt-3 text-[11px]">
          {t('studio.lamps')}
          <input
            type="checkbox"
            checked={lighting.lamps}
            onChange={(e) => updateRoom(room.id, { lighting: { ...lighting, lamps: e.target.checked } })}
            className="h-4 w-4 accent-charcoal"
          />
        </label>
        <label className="flex items-center justify-between text-[11px]">
          {t('studio.nightMode')}
          <input
            type="checkbox"
            checked={lighting.night}
            onChange={(e) => updateRoom(room.id, { lighting: { ...lighting, night: e.target.checked } })}
            className="h-4 w-4 accent-charcoal"
          />
        </label>
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'نوردهی' : 'Exposure'}</p>
            <span className="text-[10px] text-charcoal/60">{(lighting.exposure ?? 1.05).toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.6}
            max={1.7}
            step={0.05}
            value={lighting.exposure ?? 1.05}
            onChange={(e) => updateRoom(room.id, { lighting: { ...lighting, exposure: Number(e.target.value) } })}
            className="mt-1 w-full accent-charcoal"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'جهت نور خورشید' : 'Sun direction'}</p>
            <span className="text-[10px] text-charcoal/60">{Math.round(lighting.sunAzimuth ?? 40)}°</span>
          </div>
          <input
            type="range"
            min={0}
            max={360}
            step={5}
            value={lighting.sunAzimuth ?? 40}
            onChange={(e) => updateRoom(room.id, { lighting: { ...lighting, sunAzimuth: Number(e.target.value) } })}
            className="mt-1 w-full accent-charcoal"
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'شدت نور چراغ‌ها' : 'Lamp intensity'}</p>
            <span className="text-[10px] text-charcoal/60">{Math.round((lighting.lampIntensity ?? 1) * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={2}
            step={0.05}
            value={lighting.lampIntensity ?? 1}
            onChange={(e) => updateRoom(room.id, { lighting: { ...lighting, lampIntensity: Number(e.target.value) } })}
            className="mt-1 w-full accent-charcoal"
          />
        </div>
        {placement && (
          <div className="border-t border-line pt-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'ارتفاع نصب' : 'Mount height'}</p>
            <input
              type="range"
              min={0}
              max={room.height}
              step={0.05}
              value={placement.y}
              onChange={(e) => updatePlacement(placement.id, { y: Number(e.target.value) })}
              className="mt-1 w-full accent-charcoal"
            />
            <p className="text-[10px] text-charcoal/60">{placement.y.toFixed(2)} m</p>
          </div>
        )}
      </div>

      <div className="p-2">
        <p className="px-1 pb-2 text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'افزودن چراغ' : 'Add lighting'}</p>
        <div className="grid grid-cols-2 gap-2">
          {lights.map((product) => (
            <button
              key={product.id}
              onClick={() => addPlacement(room.id, product.id)}
              className={cx('group border border-line bg-cream p-1.5 text-start transition-colors hover:border-charcoal/40')}
            >
              <ProductThumb
                kind={product.procedural}
                width={product.width}
                height={product.height}
                depth={product.depth}
                colors={parseList<string>(product.colors)}
                material={product.material}
                className="aspect-[4/3] w-full object-contain transition-transform duration-500 group-hover:scale-105"
              />
              <p className="mt-1 truncate text-[10px]">{fa ? product.nameFa : product.name}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
