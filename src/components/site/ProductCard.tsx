import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../lib/auth';
import { post } from '../../lib/api';
import { categoryLabel } from '../../data/catalog';
import { formatPrice } from '../../lib/format';
import { cx } from '../ui/primitives';
import { ProductThumb } from '../../studio/three/ProductThumb';
import type { Product } from '../../lib/types';

export function ProductCard({
  product,
  favorited,
  onToggleFavorite,
  compact,
}: {
  product: Product;
  favorited?: boolean;
  onToggleFavorite?: (id: string, next: boolean) => void;
  compact?: boolean;
}) {
  const { fa, t } = useI18n();
  const { user } = useAuth();
  const [saved, setSaved] = useState(!!favorited);
  const colors = JSON.parse(product.colors || '[]') as string[];

  const toggle = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) return;
    const next = !saved;
    setSaved(next);
    try {
      await post(`/favorites/${product.id}`);
      onToggleFavorite?.(product.id, next);
    } catch {
      setSaved(!next);
    }
  };

  return (
    <Link to={`/catalog/${product.id}`} className="group block">
      <div className="relative">
        <div className={cx('relative overflow-hidden border border-line bg-[#EFE9DE] transition-colors group-hover:border-charcoal/25', compact ? 'aspect-square' : 'aspect-[4/3]')}>
          <ProductThumb
            kind={product.procedural}
            width={product.width}
            height={product.height}
            depth={product.depth}
            colors={colors}
            material={product.material}
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
        {user && (
          <button
            onClick={toggle}
            aria-label={saved ? t('common.favorited') : t('common.favorite')}
            className={cx(
              'absolute end-2 top-2 flex h-8 w-8 items-center justify-center border transition-colors',
              saved
                ? 'border-charcoal bg-charcoal text-ivory'
                : 'border-charcoal/15 bg-cream/80 text-charcoal/60 backdrop-blur hover:border-charcoal',
            )}
          >
            <Heart size={13} fill={saved ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>
      <div className="mt-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[10px] uppercase tracking-[0.16em] text-stone">
              {categoryLabel(product.category, fa)} · {product.brand}
            </p>
            <h3 className="mt-1 truncate text-[14px] font-medium text-charcoal">
              {fa ? product.nameFa : product.name}
            </h3>
          </div>
          <p className="shrink-0 text-[13px] text-charcoal/80">{formatPrice(product.price, fa)}</p>
        </div>
        <p className="mt-1 text-[11px] text-stone" dir="ltr">
          {product.width} × {product.depth} × {product.height} cm
        </p>
      </div>
    </Link>
  );
}
