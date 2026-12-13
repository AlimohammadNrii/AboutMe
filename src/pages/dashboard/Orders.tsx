import { useState } from 'react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { post, del } from '../../lib/api';
import {
  Button,
  EmptyState,
  Spinner,
  StatusPill,
} from '../../components/ui/primitives';
import { formatDateTime, formatPrice } from '../../lib/format';
import type { OrderDto, Product } from '../../lib/types';

type OrdersResponse = { orders: OrderDto[] };
type CartItem = { id: string; productId: string; qty: number; product: Product | null };
type CartResponse = { items: CartItem[] };

export default function Orders() {
  const { t, fa } = useI18n();
  const ordersQuery = useFetch<OrdersResponse>('/orders');
  const cartQuery = useFetch<CartResponse>('/cart');
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const orders = ordersQuery.data?.orders ?? [];
  const cartItems = cartQuery.data?.items ?? [];
  const cartTotal = cartItems.reduce((sum, item) => sum + (item.product?.price ?? 0) * item.qty, 0);

  const run = async (key: string, work: () => Promise<unknown>) => {
    setBusy(key);
    setActionError(null);
    try {
      await work();
      await Promise.all([ordersQuery.reload(), cartQuery.reload()]);
    } catch {
      setActionError(fa ? 'اقدام انجام نشد — دوباره تلاش کنید.' : 'That action failed — please try again.');
    } finally {
      setBusy(null);
    }
  };

  const requestQuote = () => run('quote', () => post('/orders', {}));
  const removeItem = (productId: string) => run(`remove-${productId}`, () => del(`/cart/${productId}`));

  return (
    <div className="space-y-14">
      <div>
        <p className="eyebrow">{t('dash.orders')}</p>
        <h2 className="display mt-3 text-3xl">{fa ? 'درخواست‌های قیمت' : 'Quote requests'}</h2>
        <p className="lede mt-4 max-w-xl">
          {fa
            ? 'پرداختی آنلاین وصل نیست؛ سبد شما به یک درخواست قیمت رسمی تبدیل می‌شود و استودیو پاسخ می‌دهد.'
            : 'No checkout is connected — your cart becomes a formal quote request and the studio replies with pricing.'}
        </p>
      </div>

      {actionError && <p className="border border-red-900/20 bg-red-900/5 p-4 text-[12px] text-red-900">{actionError}</p>}

      <section>
        <h3 className="display text-2xl">
          {fa ? 'سبد فعلی' : 'Current cart'}
          <span className="text-charcoal/40"> ({cartItems.length})</span>
        </h3>
        <div className="mt-6">
          {cartQuery.loading && !cartItems.length ? (
            <Spinner label={t('common.loading')} />
          ) : cartItems.length ? (
            <div className="border border-line bg-cream">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4 last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] text-charcoal">
                      {item.product ? (fa ? item.product.nameFa : item.product.name) : item.productId}
                    </p>
                    <p className="mt-1 text-[11px] text-stone" dir="ltr">
                      {t('common.quantity')}: {item.qty} · {formatPrice(item.product?.price ?? 0, fa)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-[13px] text-charcoal/80" dir="ltr">
                      {formatPrice((item.product?.price ?? 0) * item.qty, fa)}
                    </p>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={busy === `remove-${item.productId}`}
                      onClick={() => void removeItem(item.productId)}
                    >
                      {t('common.remove')}
                    </Button>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-charcoal/20 bg-ivory px-6 py-5">
                <p className="text-[11px] uppercase tracking-[0.14em]">{t('common.total')}</p>
                <div className="flex items-center gap-6">
                  <p className="display text-xl" dir="ltr">
                    {formatPrice(cartTotal, fa)}
                  </p>
                  <Button disabled={busy === 'quote'} onClick={() => void requestQuote()}>
                    {busy === 'quote' ? t('common.loading') : fa ? 'درخواست قیمت' : 'Request quote'}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <EmptyState
              title={fa ? 'سبد خالی است' : 'Your cart is empty'}
              body={fa
                ? 'از کاتالوگ، قطعه‌های مورد نظر را به سبد اضافه کنید و درخواست قیمت بدهید.'
                : 'Add pieces from the catalogue and request a quote from the studio.'}
            />
          )}
        </div>
      </section>

      <section>
        <h3 className="display text-2xl">
          {fa ? 'درخواست‌های قبلی' : 'Past requests'}
          <span className="text-charcoal/40"> ({orders.length})</span>
        </h3>
        <div className="mt-6">
          {ordersQuery.loading && !orders.length ? (
            <Spinner label={t('common.loading')} />
          ) : ordersQuery.error && !orders.length ? (
            <p className="border border-red-900/20 bg-red-900/5 p-4 text-[12px] text-red-900">
              {fa ? 'بارگذاری سفارش‌ها ناموفق بود.' : 'Could not load your quote requests.'}{' '}
              <button className="underline" onClick={() => void ordersQuery.reload()}>
                {t('common.retry')}
              </button>
            </p>
          ) : orders.length ? (
            <div className="space-y-px border border-line bg-line">
              {orders.map((order) => (
                <article key={order.id} className="bg-cream p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="eyebrow">#{order.id.slice(-8).toUpperCase()}</p>
                      <p className="mt-2 text-[12px] text-stone">{formatDateTime(order.createdAt, fa)}</p>
                    </div>
                    <StatusPill status={order.status} label={t(`status.${order.status}`)} />
                  </div>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[480px] border-collapse text-[13px]">
                      <thead>
                        <tr className="border-b border-line text-start text-[10px] uppercase tracking-[0.14em] text-stone">
                          <th className="py-2 text-start font-medium">{fa ? 'قطعه' : 'Item'}</th>
                          <th className="py-2 text-start font-medium">{t('common.quantity')}</th>
                          <th className="py-2 text-end font-medium">{t('common.price')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((item) => (
                          <tr key={item.id} className="border-b border-line/60 last:border-b-0">
                            <td className="py-2.5 pe-4 text-charcoal">{item.name}</td>
                            <td className="py-2.5 pe-4 text-charcoal/70" dir="ltr">
                              {fa ? new Intl.NumberFormat('fa-IR').format(item.qty) : item.qty}
                            </td>
                            <td className="py-2.5 text-end text-charcoal/80" dir="ltr">
                              {formatPrice(item.price, fa)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-4 flex items-center justify-between border-t border-line pt-4 text-[13px]">
                    <span className="text-[11px] uppercase tracking-[0.14em]">{t('common.total')}</span>
                    <span className="display text-lg" dir="ltr">
                      {formatPrice(order.total, fa)}
                    </span>
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title={fa ? 'درخواست قیمت ندارید' : 'No quote requests yet'} body={t('dash.noOrders')} />
          )}
        </div>
      </section>
    </div>
  );
}
