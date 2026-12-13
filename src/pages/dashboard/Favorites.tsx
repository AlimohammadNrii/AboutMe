import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { ButtonLink, EmptyState, Spinner } from '../../components/ui/primitives';
import { ProductCard } from '../../components/site/ProductCard';
import type { Product } from '../../lib/types';

type FavoritesResponse = { favorites: { id: string; productId: string }[]; products: Product[] };

export default function Favorites() {
  const { t, fa } = useI18n();
  const { data, loading, error, reload } = useFetch<FavoritesResponse>('/favorites');

  const favorites = data?.favorites ?? [];
  const products = data?.products ?? [];
  const savedIds = new Set(favorites.map((favorite) => favorite.productId));
  const savedProducts = products.filter((product) => savedIds.has(product.id));

  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow">{t('dash.favorites')}</p>
        <h2 className="display mt-3 text-3xl">
          {fa ? 'علاقه‌مندی‌ها' : 'Favourites'}
          <span className="text-charcoal/40"> ({savedProducts.length})</span>
        </h2>
        <p className="lede mt-4 max-w-xl">
          {fa
            ? 'مبلمان و متریال‌هایی که برای پروژه‌های بعدی نگه داشته‌اید. با دکمه قلب هر کارت، از فهرست بیرون می‌آید.'
            : 'Pieces and materials you have kept for future rooms. The heart button on each card removes it from this list.'}
        </p>
      </div>

      {error && (
        <p className="border border-red-900/20 bg-red-900/5 p-4 text-[12px] text-red-900">
          {fa ? 'بارگذاری علاقه‌مندی‌ها ناموفق بود.' : 'Could not load your favourites.'}{' '}
          <button className="underline" onClick={() => void reload()}>
            {t('common.retry')}
          </button>
        </p>
      )}

      <div>
        {loading && !savedProducts.length ? (
          <Spinner label={t('common.loading')} />
        ) : savedProducts.length ? (
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
            {savedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                favorited
                onToggleFavorite={(_id, next) => {
                  if (!next) void reload();
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title={fa ? 'علاقه‌مندی ندارید' : 'No favourites yet'}
            body={t('dash.noFavorites')}
            action={<ButtonLink to="/catalog" className="mt-2">{t('nav.catalog')}</ButtonLink>}
          />
        )}
      </div>
    </div>
  );
}
