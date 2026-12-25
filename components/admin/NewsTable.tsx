'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { NewsItem } from '@/lib/types';
import { formatDateFa } from '@/lib/utils';

export default function NewsTable({ initial }: { initial: NewsItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function remove(item: NewsItem) {
    setError('');
    const response = await fetch(`/api/admin/news/${item.id}`, { method: 'DELETE' });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data?.error || 'حذف مقاله ناموفق بود.');
      setConfirmingId(null);
      return;
    }
    setItems((previous) => previous.filter((entry) => entry.id !== item.id));
    setConfirmingId(null);
    router.refresh();
  }

  if (items.length === 0) {
    return <p className="admin-hint">هنوز مقاله‌ای منتشر نشده است.</p>;
  }

  return (
    <>
      {error ? <p className="admin-error">{error}</p> : null}
      <table className="admin-table">
        <thead>
          <tr>
            <th>تصویر</th>
            <th>عنوان</th>
            <th>تاریخ انتشار</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                {item.cover_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="admin-thumb" src={item.cover_image} alt="" />
                ) : (
                  <span className="admin-thumb" />
                )}
              </td>
              <td>
                <strong>{item.title}</strong>
                <div className="admin-hint" dir="ltr" style={{ textAlign: 'right' }}>
                  {item.slug}
                </div>
              </td>
              <td>{item.published_at ? formatDateFa(item.published_at) : '—'}</td>
              <td>
                <div className="admin-actions">
                  <Link href={`/news/${encodeURIComponent(item.slug)}`} target="_blank" className="admin-btn">
                    مشاهده
                  </Link>
                  <Link href={`/admin/news/${item.id}`} className="admin-btn">
                    ویرایش
                  </Link>
                  {confirmingId === item.id ? (
                    <>
                      <button type="button" className="admin-btn admin-btn--danger" onClick={() => remove(item)}>
                        تأیید حذف
                      </button>
                      <button type="button" className="admin-btn" onClick={() => setConfirmingId(null)}>
                        انصراف
                      </button>
                    </>
                  ) : (
                    <button type="button" className="admin-btn admin-btn--danger" onClick={() => setConfirmingId(item.id)}>
                      حذف
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
