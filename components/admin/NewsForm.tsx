'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import ImageField from './ImageField';
import type { NewsItem } from '@/lib/types';

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  cover_image: string;
  published_at: string;
}

const EMPTY: FormState = { title: '', slug: '', excerpt: '', body: '', cover_image: '', published_at: '' };

export default function NewsForm({ item }: { item?: NewsItem }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() =>
    item
      ? {
          title: item.title,
          slug: item.slug,
          excerpt: item.excerpt,
          body: item.body,
          cover_image: item.cover_image,
          published_at: item.published_at ?? '',
        }
      : EMPTY
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const response = await fetch(item ? `/api/admin/news/${item.id}` : '/api/admin/news', {
        method: item ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, published_at: form.published_at || null }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data?.error || 'ذخیره مقاله ناموفق بود.');
        setSaving(false);
        return;
      }
      router.push('/admin/news');
      router.refresh();
    } catch {
      setError('ارتباط با سرور برقرار نشد.');
      setSaving(false);
    }
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      {error ? <p className="admin-error">{error}</p> : null}

      <div className="admin-panel">
        <div className="admin-form__grid">
          <div className="field">
            <label htmlFor="news-title">عنوان مقاله *</label>
            <input id="news-title" type="text" value={form.title} onChange={(event) => set('title', event.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="news-slug">نشانی صفحه (اسلاگ)</label>
            <input
              id="news-slug"
              type="text"
              dir="ltr"
              value={form.slug}
              onChange={(event) => set('slug', event.target.value)}
              placeholder="در صورت خالی بودن از عنوان ساخته می‌شود"
            />
          </div>
          <div className="field">
            <label htmlFor="news-date">تاریخ انتشار</label>
            <input
              id="news-date"
              type="date"
              dir="ltr"
              value={form.published_at}
              onChange={(event) => set('published_at', event.target.value)}
            />
          </div>
          <div className="field">
            <label>تصویر کاور</label>
            <ImageField value={form.cover_image} onChange={(url) => set('cover_image', url)} />
          </div>
          <div className="field admin-form__full">
            <label htmlFor="news-excerpt">خلاصه مقاله</label>
            <textarea id="news-excerpt" rows={2} value={form.excerpt} onChange={(event) => set('excerpt', event.target.value)} />
          </div>
          <div className="field admin-form__full">
            <label htmlFor="news-body">متن مقاله</label>
            <textarea
              id="news-body"
              rows={12}
              value={form.body}
              onChange={(event) => set('body', event.target.value)}
              placeholder="هر پاراگراف را در یک خط جداگانه بنویسید."
            />
          </div>
        </div>
      </div>

      <div className="admin-form__actions">
        <button type="submit" className="admin-btn admin-btn--dark" disabled={saving}>
          {saving ? 'در حال ذخیره…' : item ? 'ذخیره تغییرات' : 'انتشار مقاله'}
        </button>
        <button type="button" className="admin-btn" onClick={() => router.push('/admin/news')}>
          انصراف
        </button>
      </div>
    </form>
  );
}
