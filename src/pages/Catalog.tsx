import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useFetch } from '../lib/useFetch';
import { ProductCard } from '../components/site/ProductCard';
import { Input, Select, cx } from '../components/ui/primitives';
import { CATEGORIES, categoryLabel } from '../data/catalog';
import { DESIGN_STYLES } from '../data/rooms';
import type { Product } from '../lib/types';

type ProductsResponse = { products: Product[]; brands: string[] };

export default function Catalog() {
  const { t, fa } = useI18n();
  const { data, loading } = useFetch<ProductsResponse>('/products');
  const [category, setCategory] = useState('ALL');
  const [style, setStyle] = useState('ALL');
  const [brand, setBrand] = useState('ALL');
  const [material, setMaterial] = useState('ALL');
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(9000);
  const [sort, setSort] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);

  const products = data?.products ?? [];
  const materials = useMemo(() => Array.from(new Set(products.map((p) => p.material))), [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category !== 'ALL' && p.category !== category) return false;
      if (style !== 'ALL' && p.style !== style) return false;
      if (brand !== 'ALL' && p.brand !== brand) return false;
      if (material !== 'ALL' && p.material !== material) return false;
      if (p.price > maxPrice) return false;
      if (q) {
        const haystack = `${p.name} ${p.nameFa} ${p.brand} ${p.code} ${p.tags}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    if (sort === 'name') list.sort((a, b) => (fa ? a.nameFa.localeCompare(b.nameFa, 'fa') : a.name.localeCompare(b.name)));
    return list;
  }, [products, category, style, brand, material, maxPrice, query, sort, fa]);

  return (
    <div>
      <section className="border-b border-line">
        <div className="container-x py-14 lg:py-20">
          <p className="eyebrow">{t('nav.catalog')}</p>
          <h1 className="display h1 mt-5 max-w-3xl">
            {fa ? (
              <>
                کاتالوگ مبلمان، <span className="text-charcoal/45">با ابعاد واقعی.</span>
              </>
            ) : (
              <>
                A furniture catalogue, <span className="text-charcoal/45">with real dimensions.</span>
              </>
            )}
          </h1>
          <p className="lede mt-6 max-w-2xl">
            {fa
              ? 'هر محصول با عرض، عمق، ارتفاع و متریال دقیق ثبت شده است — همان ابعادی که در استودیو و پلان دوبعدی استفاده می‌شود.'
              : 'Every product carries exact width, depth, height and material — the same dimensions used in the studio and the 2D plan.'}
          </p>
        </div>
      </section>

      <section className="container-x py-8">
        <div className="flex flex-col gap-4 border-b border-line pb-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-stone" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={fa ? 'جست‌وجوی محصول، برند یا کد…' : 'Search product, brand or code…'}
                className="ps-9"
              />
            </div>
            <Select value={sort} onChange={(e) => setSort(e.target.value)} className="w-auto min-w-[160px]">
              <option value="featured">{fa ? 'پیشنهادی' : 'Featured'}</option>
              <option value="price-asc">{fa ? 'ارزان‌ترین' : 'Price: low to high'}</option>
              <option value="price-desc">{fa ? 'گران‌ترین' : 'Price: high to low'}</option>
              <option value="name">{fa ? 'نام' : 'Name'}</option>
            </Select>
            <button className="chip lg:hidden" onClick={() => setShowFilters((v) => !v)}>
              <SlidersHorizontal size={13} />
              {t('common.filters')}
            </button>
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            <button className={cx('chip whitespace-nowrap', category === 'ALL' && 'chip-active')} onClick={() => setCategory('ALL')}>
              {t('common.all')}
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                className={cx('chip whitespace-nowrap', category === c.key && 'chip-active')}
                onClick={() => setCategory(c.key)}
              >
                {fa ? c.fa : c.en}
              </button>
            ))}
          </div>

          <div className={cx('grid gap-4 sm:grid-cols-3', showFilters ? 'grid' : 'hidden lg:grid')}>
            <Select value={style} onChange={(e) => setStyle(e.target.value)}>
              <option value="ALL">{fa ? 'همه سبک‌ها' : 'All styles'}</option>
              {DESIGN_STYLES.map((s) => (
                <option key={s.key} value={s.key}>
                  {fa ? s.fa : s.en}
                </option>
              ))}
            </Select>
            <Select value={brand} onChange={(e) => setBrand(e.target.value)}>
              <option value="ALL">{fa ? 'همه برندها' : 'All brands'}</option>
              {(data?.brands ?? []).map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </Select>
            <Select value={material} onChange={(e) => setMaterial(e.target.value)}>
              <option value="ALL">{fa ? 'همه متریال‌ها' : 'All materials'}</option>
              {materials.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
            <label className="flex items-center gap-3 sm:col-span-3">
              <span className="whitespace-nowrap text-[11px] text-stone">
                {fa ? 'حداکثر قیمت' : 'Max price'} €{maxPrice}
              </span>
              <input
                type="range"
                min={90}
                max={9000}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-charcoal"
              />
            </label>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-stone">
          <span>
            {filtered.length} {fa ? 'محصول' : 'products'}
            {category !== 'ALL' && ` · ${categoryLabel(category, fa)}`}
          </span>
          <button
            onClick={() => {
              setCategory('ALL');
              setStyle('ALL');
              setBrand('ALL');
              setMaterial('ALL');
              setQuery('');
              setMaxPrice(9000);
            }}
            className="hover:text-charcoal"
          >
            {fa ? 'بازنشانی' : 'Reset'}
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-5 pb-16 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {!loading && !filtered.length && (
          <p className="py-16 text-center text-sm text-stone">{t('studio.noProducts')}</p>
        )}
        {loading && <p className="py-16 text-center text-sm text-stone">{t('common.loading')}</p>}
      </section>
    </div>
  );
}
