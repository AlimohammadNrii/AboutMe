import { Fragment, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { patch } from '../../lib/api';
import { formatDate, formatPrice } from '../../lib/format';
import type { OrderDto } from '../../lib/types';
import { EmptyState, SectionHeading, Select, Spinner, StatusPill } from '../../components/ui/primitives';

type OrdersData = { orders: OrderDto[] };

const ORDER_STATUSES = ['QUOTE_REQUESTED', 'CONFIRMED', 'FULFILLED'];

const STATUS_LABEL: Record<string, [string, string]> = {
  QUOTE_REQUESTED: ['Quote requested', 'درخواست پیش‌فاکتور'],
  CONFIRMED: ['Confirmed', 'تأیید شده'],
  FULFILLED: ['Fulfilled', 'تحویل شده'],
};

export default function AdminOrders() {
  const { fa } = useI18n();
  const { data, loading, error, reload } = useFetch<OrdersData>('/admin/orders');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const orders = data?.orders ?? [];

  const updateStatus = async (id: string, status: string) => {
    setBusyId(id);
    setRowError(null);
    try {
      await patch(`/admin/orders/${id}`, { status });
      await reload();
    } catch {
      setRowError(fa ? 'تغییر وضعیت سفارش با خطا مواجه شد.' : 'Could not update the order.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeading
        eyebrow={fa ? 'مدیریت استودیو' : 'Studio admin'}
        title={fa ? 'سفارش‌ها' : 'Orders'}
        body={
          fa
            ? 'درخواست‌های پیش‌فاکتور و سفارش‌های تأییدشدهٔ مشتریان.'
            : 'Quote requests coming from the studio and their confirmed orders.'
        }
      />

      {error && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">
          {fa ? 'خطا در دریافت داده‌ها:' : 'Failed to load data:'} {error}
        </p>
      )}
      {rowError && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">{rowError}</p>
      )}

      {loading && !data ? (
        <div className="mt-12 flex justify-center">
          <Spinner label={fa ? 'در حال بارگذاری…' : 'Loading…'} />
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-12">
          <EmptyState title={fa ? 'سفارشی وجود ندارد' : 'No orders yet'} />
        </div>
      ) : (
        <div className="mt-10 border border-line bg-cream">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="w-8 px-2 py-3" />
                <th className="px-4 py-3 text-start label">{fa ? 'مشتری' : 'Client'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'اقلام' : 'Items'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'مبلغ کل' : 'Total'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'وضعیت' : 'Status'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'تاریخ ایجاد' : 'Created'}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isOpen = expanded === order.id;
                return (
                  <Fragment key={order.id}>
                    <tr className="border-b border-line last:border-b-0">
                      <td className="px-2 py-3">
                        <button
                          onClick={() => setExpanded(isOpen ? null : order.id)}
                          aria-label={isOpen ? (fa ? 'بستن فهرست اقلام' : 'Hide items') : fa ? 'نمایش اقلام' : 'Show items'}
                          className="text-stone transition-colors hover:text-charcoal"
                        >
                          {isOpen ? <ChevronDown size={14} strokeWidth={1.5} /> : <ChevronRight size={14} strokeWidth={1.5} />}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <span className="block font-medium text-charcoal">{order.user?.name ?? '—'}</span>
                        <span className="block text-[11px] text-stone">{order.user?.email ?? ''}</span>
                      </td>
                      <td className="px-4 py-3 text-charcoal/70">{order.items?.length ?? 0}</td>
                      <td className="px-4 py-3 text-charcoal/70">{formatPrice(order.total ?? 0, fa)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <StatusPill
                            status={order.status}
                            label={STATUS_LABEL[order.status] ? (fa ? STATUS_LABEL[order.status][1] : STATUS_LABEL[order.status][0]) : order.status}
                          />
                          <Select
                            value={order.status}
                            disabled={busyId === order.id}
                            onChange={(e) => void updateStatus(order.id, e.target.value)}
                            className="w-40"
                            aria-label={fa ? 'وضعیت سفارش' : 'Order status'}
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {fa ? STATUS_LABEL[status][1] : STATUS_LABEL[status][0]}
                              </option>
                            ))}
                          </Select>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[12px] text-stone">{formatDate(order.createdAt, fa)}</td>
                    </tr>
                    {isOpen && (
                      <tr className="border-b border-line bg-ivory last:border-b-0">
                        <td colSpan={6} className="px-6 py-4">
                          <p className="label mb-3 text-stone">{fa ? 'اقلام سفارش' : 'Order items'}</p>
                          {order.items?.length ? (
                            <ul className="divide-y divide-line border border-line">
                              {order.items.map((item) => (
                                <li key={item.id} className="flex items-center justify-between gap-4 px-3 py-2 text-[12px]">
                                  <span className="text-charcoal">
                                    {item.name}
                                    <span className="ms-2 text-stone">× {item.qty}</span>
                                  </span>
                                  <span className="text-charcoal/70">{formatPrice((item.price ?? 0) * (item.qty ?? 1), fa)}</span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="text-[12px] text-stone">{fa ? 'این سفارش قلمی ندارد.' : 'This order has no items.'}</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
