'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Service } from '@/lib/types';

interface Row {
  key: string;
  id?: number;
  title: string;
  description: string;
  icon: string;
  sort_order: string;
}

const ICON_OPTIONS = [
  { value: 'design', label: 'طراحی و معماری (پرگار)' },
  { value: 'tower', label: 'برج' },
  { value: 'building', label: 'ساختمان و آپارتمان' },
  { value: 'manage', label: 'مدیریت پروژه (کلیپ‌بورد)' },
];

export default function ServicesAdmin({ initial }: { initial: Service[] }) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>(
    initial.map((service) => ({
      key: String(service.id),
      id: service.id,
      title: service.title,
      description: service.description,
      icon: service.icon,
      sort_order: String(service.sort_order),
    }))
  );
  const [error, setError] = useState('');
  const [savedKey, setSavedKey] = useState('');
  const [confirmKey, setConfirmKey] = useState<string | null>(null);

  function update(key: string, patch: Partial<Row>) {
    setRows((previous) => previous.map((row) => (row.key === key ? { ...row, ...patch } : row)));
    setSavedKey('');
  }

  async function save(row: Row) {
    setError('');
    setSavedKey('');
    const payload = {
      title: row.title,
      description: row.description,
      icon: row.icon,
      sort_order: Number(row.sort_order) || 0,
    };

    try {
      const response = await fetch(row.id ? `/api/admin/services/${row.id}` : '/api/admin/services', {
        method: row.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data?.error || 'ذخیره خدمت ناموفق بود.');
        return;
      }
      if (!row.id && data.service) {
        setRows((previous) =>
          previous.map((item) =>
            item.key === row.key ? { ...item, id: data.service.id, key: String(data.service.id) } : item
          )
        );
      }
      setSavedKey(row.key);
      router.refresh();
    } catch {
      setError('ارتباط با سرور برقرار نشد.');
    }
  }

  async function remove(row: Row) {
    setError('');
    if (!row.id) {
      setRows((previous) => previous.filter((item) => item.key !== row.key));
      setConfirmKey(null);
      return;
    }
    const response = await fetch(`/api/admin/services/${row.id}`, { method: 'DELETE' });
    if (!response.ok) {
      setError('حذف خدمت ناموفق بود.');
      setConfirmKey(null);
      return;
    }
    setRows((previous) => previous.filter((item) => item.key !== row.key));
    setConfirmKey(null);
    router.refresh();
  }

  function addRow() {
    setRows((previous) => [
      ...previous,
      {
        key: `new-${Date.now()}`,
        title: '',
        description: '',
        icon: 'design',
        sort_order: String(previous.length + 1),
      },
    ]);
  }

  return (
    <>
      {error ? <p className="admin-error">{error}</p> : null}

      {rows.map((row, index) => (
        <div className="admin-panel" key={row.key}>
          <h2 className="admin-panel__title">
            خدمت {index + 1} {row.id ? null : <span className="admin-badge">جدید</span>}
            <span className="admin-actions">
              {confirmKey === row.key ? (
                <>
                  <button type="button" className="admin-btn admin-btn--danger" onClick={() => remove(row)}>
                    تأیید حذف
                  </button>
                  <button type="button" className="admin-btn" onClick={() => setConfirmKey(null)}>
                    انصراف
                  </button>
                </>
              ) : (
                <button type="button" className="admin-btn admin-btn--danger" onClick={() => setConfirmKey(row.key)}>
                  حذف
                </button>
              )}
            </span>
          </h2>

          <div className="admin-form">
            <div className="admin-form__grid">
              <div className="field">
                <label htmlFor={`service-title-${row.key}`}>عنوان *</label>
                <input
                  id={`service-title-${row.key}`}
                  type="text"
                  value={row.title}
                  onChange={(event) => update(row.key, { title: event.target.value })}
                />
              </div>
              <div className="admin-form__grid" style={{ gridTemplateColumns: '1fr 110px', gap: 12 }}>
                <div className="field">
                  <label htmlFor={`service-icon-${row.key}`}>آیکون</label>
                  <select
                    id={`service-icon-${row.key}`}
                    value={row.icon}
                    onChange={(event) => update(row.key, { icon: event.target.value })}
                  >
                    {ICON_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor={`service-order-${row.key}`}>ترتیب</label>
                  <input
                    id={`service-order-${row.key}`}
                    type="number"
                    dir="ltr"
                    value={row.sort_order}
                    onChange={(event) => update(row.key, { sort_order: event.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="field">
              <label htmlFor={`service-desc-${row.key}`}>توضیح</label>
              <textarea
                id={`service-desc-${row.key}`}
                rows={3}
                value={row.description}
                onChange={(event) => update(row.key, { description: event.target.value })}
              />
            </div>

            <div className="admin-form__actions">
              <button type="button" className="admin-btn admin-btn--dark" onClick={() => save(row)}>
                ذخیره
              </button>
              {savedKey === row.key ? <span className="admin-success">ذخیره شد.</span> : null}
            </div>
          </div>
        </div>
      ))}

      <button type="button" className="admin-btn admin-btn--dark" onClick={addRow}>
        + افزودن خدمت جدید
      </button>
    </>
  );
}
