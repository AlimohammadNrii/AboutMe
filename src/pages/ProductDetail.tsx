import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart, ShoppingBag } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useFetch } from '../lib/useFetch';
import { useAuth } from '../lib/auth';
import { api, post } from '../lib/api';
import { Button, ButtonLink, Spinner, cx } from '../components/ui/primitives';
import { ProductThumb } from '../studio/three/ProductThumb';
import { ProductCard } from '../components/site/ProductCard';
import { categoryLabel } from '../data/catalog';
import { formatPrice, parseList } from '../lib/format';
import type { Product } from '../lib/types';

type ProductResponse = { product: Product; related: Product[] };

export default function ProductDetail() {
  const { id } = useParams();
  const { t, fa } = useI18n();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading } = useFetch<ProductResponse>(id ? `/products/${id}` : null, [id]);
  const [saved, setSaved] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeColor, setActiveColor] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    api<{ favorites: { productId: string }[] }>('/favorites')
      .then((res) => setSaved(res.favorites.some((f) => f.productId === id)))
      .catch(() => undefined);
  }, [user, id]);

  if (loading) {
    return (
      <div className="container-x py-24">
        <Spinner label={t('common.loading')} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container-x py-24">
        <h1 className="display h2">{fa ? 'محصول یافت نشد' : 'Product not found'}</h1>
        <ButtonLink to="/catalog" className="mt-6">
          {t('nav.catalog')}
        </ButtonLink>
      </div>
    );
  }

  const { product, related } = data;
  const colors = parseList<string>(product.colors);
  const currentColor = activeColor ?? colors[0];

  const requireAuth = () => {
    if (!user) {
      navigate(`/login?next=/catalog/${product.id}`);
      return false;
    }
    return true;
  };

  const toggleFavorite = async () => {
    if (!requireAuth()) return;
    try {
      const res = await post<{ favorited: boolean }>(`/favorites/${product.id}`);
      setSaved(res.favorited);
    } catch {
      setError(t('common.error'));
    }
  };

  const addToCart = async () => {
    if (!requireAuth()) return;
    try {
      await post(`/cart/${product.id}`, { qty: 1 });
      setAdded(true);
    } catch {
      setError(t('common.error'));
    }
  };

  return (
    <div>
      <div className="container-x py-8">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-stone hover:text-charcoal"
        >
          <ArrowLeft size={13} className="rtl:rotate-180" />
          {t('nav.catalog')}
        </Link>
      </div>

      <section className="container-x grid gap-10 pb-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div>
          <div className="aspect-[4/3] w-full overflow-hidden border border-line bg-[#EFE9DE]">
            <ProductThumb
              kind={product.procedural}
              width={product.width}
              height={product.height}
              depth={product.depth}
              colors={colors}
              material={product.material}
              className="h-full w-full object-contain"
              eager
            />
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {colors.map((color, index) => (
              <button
                key={color}
                onClick={() => setActiveColor(color)}
                className={cx(
                  'relative flex aspect-square items-center justify-center border transition-colors',
                  activeColor === color ? 'border-charcoal' : 'border-line hover:border-charcoal/40',
                )}
                style={{ background: color }}
                aria-label={`Colour ${index + 1}`}
              />
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow">
            {categoryLabel(product.category, fa)} · {product.subcategory}
          </p>
          <h1 className="display h1 mt-4 text-[clamp(2rem,3.4vw,3rem)]">{fa ? product.nameFa : product.name}</h1>
          <p className="mt-2 text-[12px] uppercase tracking-[0.16em] text-stone">
            {product.brand} · {product.code}
          </p>
          <p className="mt-5 font-display text-2xl">{formatPrice(product.price, fa)}</p>
          <p className="mt-1 text-[12px] text-stone">
            {product.availability === 'IN_STOCK'
              ? t('common.inStock')
              : product.availability === 'MADE_TO_ORDER'
                ? t('common.madeToOrder')
                : t('common.outOfStock')}
          </p>

          <p className="mt-6 max-w-lg text-[14px] leading-relaxed text-charcoal/70">
            {fa ? product.descriptionFa : product.description}
          </p>

          <dl className="mt-8 divide-y divide-line border-y border-line">
            {[
              [fa ? 'عرض' : 'Width', `${product.width} cm`],
              [fa ? 'عمق' : 'Depth', `${product.depth} cm`],
              [fa ? 'ارتفاع' : 'Height', `${product.height} cm`],
              [t('common.material'), fa ? product.materialFa : product.material],
              [t('common.style'), product.style],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center justify-between py-3 text-[13px]">
                <dt className="text-charcoal/55">{label}</dt>
                <dd className="font-medium" dir={label === t('common.style') ? undefined : 'ltr'}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button onClick={addToCart} className="flex-1 sm:flex-none">
              {added ? (
                <>
                  <Check size={14} /> {fa ? 'به استعلام افزوده شد' : 'Added to quote'}
                </>
              ) : (
                <>
                  <ShoppingBag size={14} /> {fa ? 'افزودن به استعلام' : 'Add to quote'}
                </>
              )}
            </Button>
            <Button variant="ghost" onClick={toggleFavorite}>
              <Heart size={14} fill={saved ? 'currentColor' : 'none'} />
              {saved ? t('common.favorited') : t('common.favorite')}
            </Button>
          </div>
          {error && <p className="mt-3 text-[12px] text-red-800">{error}</p>}

          <div className="mt-6 border border-line bg-cream p-5">
            <p className="text-[12px] font-medium">{fa ? 'این محصول را در خانه خود ببینید' : 'Place it in your own home'}</p>
            <p className="mt-1 text-[12px] leading-relaxed text-charcoal/60">
              {fa
                ? 'در استودیو، این محصول را با ابعاد واقعی داخل اتاق قرار دهید و در سه‌بعدی بررسی کنید.'
                : 'In the studio this product is placed at true scale inside your room and reviewed in 3D.'}
            </p>
            <ButtonLink to="/new-project" variant="quiet" size="sm" className="mt-4">
              {t('common.startDesigning')}
            </ButtonLink>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-cream">
          <div className="container-x py-14">
            <h2 className="display h3">{fa ? 'محصولات مرتبط' : 'Related products'}</h2>
            <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
