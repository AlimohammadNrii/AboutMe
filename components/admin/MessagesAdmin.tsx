'use client';

import { useState } from 'react';
import type { ContactMessage } from '@/lib/types';
import { formatDateFa } from '@/lib/utils';

export default function MessagesAdmin({ initial }: { initial: ContactMessage[] }) {
  const [items, setItems] = useState(initial);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function toggleRead(message: ContactMessage) {
    setError('');
    const response = await fetch(`/api/admin/messages/${message.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ read: !message.read }),
    });
    if (!response.ok) {
      setError('به‌روزرسانی وضعیت پیام ناموفق بود.');
      return;
    }
    setItems((previous) => previous.map((item) => (item.id === message.id ? { ...item, read: !item.read } : item)));
  }

  async function remove(message: ContactMessage) {
    setError('');
    const response = await fetch(`/api/admin/messages/${message.id}`, { method: 'DELETE' });
    if (!response.ok) {
      setError('حذف پیام ناموفق بود.');
      setConfirmingId(null);
      return;
    }
    setItems((previous) => previous.filter((item) => item.id !== message.id));
    setConfirmingId(null);
  }

  if (items.length === 0) {
    return <p className="admin-hint">هنوز پیامی از فرم تماس ثبت نشده است.</p>;
  }

  return (
    <>
      {error ? <p className="admin-error">{error}</p> : null}
      {items.map((message) => (
        <article key={message.id} className={`admin-msg${message.read ? '' : ' is-unread'}`}>
          <div className="admin-msg__head">
            <div>
              <span className="admin-msg__name">{message.name}</span>
              <div className="admin-msg__meta">
                <span dir="ltr">{message.phone}</span>
                <span>{formatDateFa(message.created_at)}</span>
                {message.subject ? <span>موضوع: {message.subject}</span> : null}
              </div>
            </div>
            <div className="admin-actions">
              <span className={message.read ? 'admin-badge admin-badge--muted' : 'admin-badge admin-badge--dark'}>
                {message.read ? 'خوانده‌شده' : 'جدید'}
              </span>
              <button type="button" className="admin-btn" onClick={() => toggleRead(message)}>
                {message.read ? 'علامت‌گذاری به‌عنوان جدید' : 'علامت‌گذاری به‌عنوان خوانده‌شده'}
              </button>
              {confirmingId === message.id ? (
                <>
                  <button type="button" className="admin-btn admin-btn--danger" onClick={() => remove(message)}>
                    تأیید حذف
                  </button>
                  <button type="button" className="admin-btn" onClick={() => setConfirmingId(null)}>
                    انصراف
                  </button>
                </>
              ) : (
                <button type="button" className="admin-btn admin-btn--danger" onClick={() => setConfirmingId(message.id)}>
                  حذف
                </button>
              )}
            </div>
          </div>
          {message.body ? <p className="admin-msg__body">{message.body}</p> : null}
        </article>
      ))}
    </>
  );
}
