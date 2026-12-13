import { useMemo, useState } from 'react';
import { Plus, Search, Maximize2 } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { CATEGORIES, PRODUCTS, type Product } from '../data/catalog';
import { ROOM_TOOL_CATEGORIES, roomType } from '../data/rooms';
import { Input, cx } from '../components/ui/primitives';
import { formatPrice, parseList } from '../lib/format';
import { ProductThumb } from './three/ProductThumb';
import { ProductPreview3D } from './three/ProductPreview3D';

export function CatalogPanel({ initialCategory }: { initialCategory?: string }) {
  const { fa, t } = useI18n();
  const { rooms, activeRoomId, addPlacement, placements, updatePlacement } = useStudio();
  const room = rooms.find((r) => r.id === activeRoomId);
  const roomCategory = room ? roomType(room.type).category : 'LIVING';
  const suggested = ROOM_TOOL_CATEGORIES[roomCategory] ?? ['LIVING'];

  const [category, setCategory] = useState(initialCategory ?? suggested[0]);
  const [query, setQuery] = useState('');
  const [preview, setPreview] = useState<Product | null>(null);

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      if (category !== 'ALL' && product.category !== category) return false;
      if (q) {
        const hay = `${product.name} ${product.nameFa} ${product.brand} ${product.code} ${product.tags}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).slice(0, 60);
  }, [category, query]);

  const countInRoom = (productId: string) =>
    placements.filter((p) => p.roomId === activeRoomId && p.productId === productId).length;

  const addToRoom = (productId: string, color?: string, materialId?: string | null) => {
    if (!activeRoomId) return;
    addPlacement(activeRoomId, productId);
    const createdId = useStudio.getState().selected[0];
    if (createdId && (color || materialId)) {
      updatePlacement(createdId, { color: color ?? null, material: materialId ?? null });
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line p-3">
        <div className="relative">
          <Search size={13} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-stone" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('common.search')}
            className="!py-2 !ps-8 !text-[12px]"
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {CATEGORIES.filter((c) => suggested.includes(c.key) || c.key === category)
            .concat(CATEGORIES.filter((c) => !suggested.includes(c.key) && c.key !== category).slice(0, 3))
            .map((c) => (
              <button
                key={c.key}
                onClick={() => setCategory(c.key)}
                className={cx(
                  'border px-2 py-1 text-[10px] transition-colors',
                  category === c.key ? 'border-charcoal bg-charcoal text-ivory' : 'border-line text-charcoal/60 hover:border-charcoal/40',
                )}
              >
                {fa ? c.fa : c.en}
              </button>
            ))}
        </div>
      </div>

      <div className="thin-scrollbar flex-1 overflow-y-auto p-2">
        {!activeRoomId && <p className="p-3 text-[11px] text-stone">{t('studio.needRoom')}</p>}
        <div className="grid grid-cols-2 gap-2">
          {products.map((product) => {
            const colors = parseList<string>(product.colors);
            return (
              <div
                key={product.id}
                role="button"
                tabIndex={0}
                onClick={() => activeRoomId && setPreview(product)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && activeRoomId) setPreview(product);
                }}
                className={cx(
                  'group relative cursor-pointer border border-line bg-cream p-1.5 text-start transition-all duration-300 hover:-translate-y-0.5 hover:border-charcoal/40 hover:shadow-soft',
                  !activeRoomId && 'pointer-events-none opacity-50',
                )}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE9DE]">
                  <ProductThumb
                    kind={product.procedural}
                    width={product.width}
                    height={product.height}
                    depth={product.depth}
                    colors={colors}
                    material={product.material}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.06]"
                  />
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-charcoal/70 py-1 text-[9px] uppercase tracking-[0.14em] text-ivory opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Maximize2 size={9} /> {fa ? 'پیش‌نمایش سه‌بعدی' : '3D preview'}
                  </span>
                </div>
                <button
                  onClick={(event) => {
                    event.stopPropagation();
                    addToRoom(product.id);
                  }}
                  title={fa ? 'افزودن سریع' : 'Quick add'}
                  className="absolute end-2 top-2 z-10 flex h-6 w-6 items-center justify-center bg-charcoal text-ivory opacity-0 transition-all duration-200 hover:bg-brass group-hover:opacity-100"
                >
                  <Plus size={12} />
                </button>
                {countInRoom(product.id) > 0 && (
                  <span className="absolute start-2 top-2 bg-brass px-1.5 py-0.5 text-[9px] text-ivory">×{countInRoom(product.id)}</span>
                )}
                <p className="mt-1.5 truncate text-[11px] font-medium">{fa ? product.nameFa : product.name}</p>
                <p className="truncate text-[9px] uppercase tracking-[0.1em] text-stone">{product.brand}</p>
                <div className="mt-1 flex items-center justify-between text-[10px] text-charcoal/70">
                  <span dir="ltr">
                    {product.width}×{product.depth}
                  </span>
                  <span>{formatPrice(product.price, fa)}</span>
                </div>
              </div>
            );
          })}
        </div>
        {!products.length && <p className="p-3 text-[11px] text-stone">{t('studio.noProducts')}</p>}
      </div>

      <ProductPreview3D
        product={preview}
        open={!!preview}
        onClose={() => setPreview(null)}
        onAdd={(color, materialId) => preview && addToRoom(preview.id, color, materialId)}
      />
    </div>
  );
}
