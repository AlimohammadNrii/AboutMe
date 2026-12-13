import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useStudio } from './store';
import { CATEGORIES, PRODUCTS } from '../data/catalog';
import { ROOM_TOOL_CATEGORIES, roomType } from '../data/rooms';
import { ProductVisual } from '../components/site/visuals';
import { Input, cx } from '../components/ui/primitives';
import { formatPrice, parseList } from '../lib/format';

export function CatalogPanel({ initialCategory }: { initialCategory?: string }) {
  const { fa, t } = useI18n();
  const { rooms, activeRoomId, addPlacement, select, placements } = useStudio();
  const room = rooms.find((r) => r.id === activeRoomId);
  const roomCategory = room ? roomType(room.type).category : 'LIVING';
  const suggested = ROOM_TOOL_CATEGORIES[roomCategory] ?? ['LIVING'];

  const [category, setCategory] = useState(initialCategory ?? suggested[0]);
  const [query, setQuery] = useState('');

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      if (category !== 'ALL' && product.category !== category) return false;
      if (q) {
        const hay = `${product.name} ${product.nameFa} ${product.brand} ${product.code} ${product.tags}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).slice(0, 80);
  }, [category, query]);

  const countInRoom = (productId: string) => placements.filter((p) => p.roomId === activeRoomId && p.productId === productId).length;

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
        {!activeRoomId && (
          <p className="p-3 text-[11px] text-stone">{t('studio.needRoom')}</p>
        )}
        <div className="grid grid-cols-2 gap-2">
          {products.map((product) => (
            <button
              key={product.id}
              onClick={() => {
                if (!activeRoomId) return;
                addPlacement(activeRoomId, product.id);
                select([]);
              }}
              disabled={!activeRoomId}
              className="group relative border border-line bg-cream p-1.5 text-start transition-colors hover:border-charcoal/40 disabled:opacity-50"
            >
              <ProductVisual
                kind={product.procedural}
                colors={parseList<string>(product.colors)}
                code={product.code}
                className="aspect-[4/3] w-full"
              />
              <span className="absolute end-2 top-2 flex h-5 w-5 items-center justify-center bg-charcoal text-ivory opacity-0 transition-opacity group-hover:opacity-100">
                <Plus size={11} />
              </span>
              {countInRoom(product.id) > 0 && (
                <span className="absolute start-2 top-2 bg-brass px-1.5 py-0.5 text-[9px] text-ivory">
                  ×{countInRoom(product.id)}
                </span>
              )}
              <p className="mt-1.5 truncate text-[11px] font-medium">{fa ? product.nameFa : product.name}</p>
              <p className="truncate text-[9px] uppercase tracking-[0.1em] text-stone">{product.brand}</p>
              <div className="mt-1 flex items-center justify-between text-[10px] text-charcoal/70">
                <span dir="ltr">
                  {product.width}×{product.depth}
                </span>
                <span>{formatPrice(product.price, fa)}</span>
              </div>
            </button>
          ))}
        </div>
        {!products.length && <p className="p-3 text-[11px] text-stone">{t('studio.noProducts')}</p>}
      </div>
    </div>
  );
}
