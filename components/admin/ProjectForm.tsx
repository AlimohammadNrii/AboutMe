'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import ImageField from './ImageField';
import type { Project, ProjectSpec } from '@/lib/types';
import { faNumber } from '@/lib/utils';

interface FormState {
  title: string;
  slug: string;
  category: string;
  location: string;
  status: string;
  year: string;
  area: string;
  description: string;
  concept: string;
  cover_image: string;
  gallery: string[];
  specs: ProjectSpec[];
  featured: boolean;
  published: boolean;
  sort_order: string;
}

const EMPTY: FormState = {
  title: '',
  slug: '',
  category: '',
  location: '',
  status: '',
  year: '',
  area: '',
  description: '',
  concept: '',
  cover_image: '',
  gallery: [],
  specs: [],
  featured: false,
  published: true,
  sort_order: '0',
};

function fromProject(project: Project): FormState {
  return {
    title: project.title,
    slug: project.slug,
    category: project.category,
    location: project.location,
    status: project.status,
    year: project.year,
    area: project.area,
    description: project.description,
    concept: project.concept,
    cover_image: project.cover_image,
    gallery: [...project.gallery],
    specs: project.specs.map((spec) => ({ ...spec })),
    featured: project.featured,
    published: project.published,
    sort_order: String(project.sort_order),
  };
}

export default function ProjectForm({ project }: { project?: Project }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => (project ? fromProject(project) : EMPTY));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function updateSpec(index: number, patch: Partial<ProjectSpec>) {
    set(
      'specs',
      form.specs.map((spec, i) => (i === index ? { ...spec, ...patch } : spec))
    );
  }

  function updateGallery(index: number, url: string) {
    set(
      'gallery',
      form.gallery.map((item, i) => (i === index ? url : item))
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      ...form,
      sort_order: Number(form.sort_order) || 0,
      gallery: form.gallery.filter(Boolean),
      specs: form.specs.filter((spec) => spec.label.trim() && spec.value.trim()),
    };

    try {
      const response = await fetch(project ? `/api/admin/projects/${project.id}` : '/api/admin/projects', {
        method: project ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data?.error || 'ذخیره تغییرات ناموفق بود.');
        setSaving(false);
        return;
      }
      router.push('/admin/projects');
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
        <h2 className="admin-panel__title">اطلاعات اصلی</h2>
        <div className="admin-form__grid">
          <div className="field">
            <label htmlFor="project-title">عنوان پروژه *</label>
            <input
              id="project-title"
              type="text"
              value={form.title}
              onChange={(event) => set('title', event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="project-slug">نشانی صفحه (اسلاگ)</label>
            <input
              id="project-slug"
              type="text"
              value={form.slug}
              onChange={(event) => set('slug', event.target.value)}
              placeholder="در صورت خالی بودن از عنوان ساخته می‌شود"
              dir="ltr"
            />
          </div>
          <div className="field">
            <label htmlFor="project-category">دسته‌بندی</label>
            <input
              id="project-category"
              type="text"
              value={form.category}
              onChange={(event) => set('category', event.target.value)}
              placeholder="مثلاً برج مسکونی"
            />
          </div>
          <div className="field">
            <label htmlFor="project-location">موقعیت</label>
            <input
              id="project-location"
              type="text"
              value={form.location}
              onChange={(event) => set('location', event.target.value)}
              placeholder="مثلاً تهران، ایران"
            />
          </div>
          <div className="field">
            <label htmlFor="project-status">وضعیت اجرا</label>
            <input
              id="project-status"
              type="text"
              value={form.status}
              onChange={(event) => set('status', event.target.value)}
              placeholder="مثلاً در حال ساخت"
            />
          </div>
          <div className="field">
            <label htmlFor="project-year">سال</label>
            <input
              id="project-year"
              type="text"
              value={form.year}
              onChange={(event) => set('year', event.target.value)}
              placeholder="اختیاری"
            />
          </div>
          <div className="field">
            <label htmlFor="project-area">زیربنا</label>
            <input
              id="project-area"
              type="text"
              value={form.area}
              onChange={(event) => set('area', event.target.value)}
              placeholder="اختیاری؛ مثلاً ۱۲٬۰۰۰ مترمربع"
            />
          </div>
          <div className="field">
            <label htmlFor="project-order">ترتیب نمایش</label>
            <input
              id="project-order"
              type="number"
              value={form.sort_order}
              onChange={(event) => set('sort_order', event.target.value)}
              dir="ltr"
            />
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <h2 className="admin-panel__title">تصاویر</h2>
        <div className="field">
          <label>تصویر کاور</label>
          <ImageField value={form.cover_image} onChange={(url) => set('cover_image', url)} />
        </div>

        <div className="field" style={{ marginTop: 18 }}>
          <label>گالری پروژه</label>
          <div className="editor-list">
            {form.gallery.map((image, index) => (
              <div className="editor-list__item" key={index}>
                <div className="editor-list__item-head">
                  <span>تصویر {faNumber(index + 1)}</span>
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger"
                    onClick={() => set('gallery', form.gallery.filter((_, i) => i !== index))}
                  >
                    حذف
                  </button>
                </div>
                <ImageField value={image} onChange={(url) => updateGallery(index, url)} />
              </div>
            ))}
            <button
              type="button"
              className="admin-btn editor-list__add"
              onClick={() => set('gallery', [...form.gallery, ''])}
            >
              + افزودن تصویر به گالری
            </button>
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <h2 className="admin-panel__title">توضیحات</h2>
        <div className="admin-form">
          <div className="field">
            <label htmlFor="project-description">معرفی کوتاه پروژه</label>
            <textarea
              id="project-description"
              value={form.description}
              onChange={(event) => set('description', event.target.value)}
              rows={3}
            />
          </div>
          <div className="field">
            <label htmlFor="project-concept">مفهوم معماری</label>
            <textarea
              id="project-concept"
              value={form.concept}
              onChange={(event) => set('concept', event.target.value)}
              rows={6}
            />
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <h2 className="admin-panel__title">مشخصات پروژه</h2>
        <p className="admin-hint" style={{ marginBottom: 12 }}>
          فقط مشخصاتی را وارد کنید که واقعی و قابل استناد هستند.
        </p>
        <div className="editor-list">
          {form.specs.map((spec, index) => (
            <div className="editor-list__item" key={index}>
              <div className="editor-list__item-head">
                <span>مشخصه {faNumber(index + 1)}</span>
                <button
                  type="button"
                  className="admin-btn admin-btn--danger"
                  onClick={() => set('specs', form.specs.filter((_, i) => i !== index))}
                >
                  حذف
                </button>
              </div>
              <div className="editor-link">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="عنوان (مثلاً کاربری)"
                  value={spec.label}
                  onChange={(event) => updateSpec(index, { label: event.target.value })}
                />
                <input
                  type="text"
                  className="admin-input"
                  placeholder="مقدار"
                  value={spec.value}
                  onChange={(event) => updateSpec(index, { value: event.target.value })}
                />
              </div>
            </div>
          ))}
          <button
            type="button"
            className="admin-btn editor-list__add"
            onClick={() => set('specs', [...form.specs, { label: '', value: '' }])}
          >
            + افزودن مشخصه
          </button>
        </div>
      </div>

      <div className="admin-panel">
        <h2 className="admin-panel__title">نمایش</h2>
        <div className="admin-form__actions">
          <label className="admin-check">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) => set('featured', event.target.checked)}
            />
            پروژه شاخص (کارت بزرگ صفحه اصلی)
          </label>
          <label className="admin-check">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) => set('published', event.target.checked)}
            />
            نمایش در سایت
          </label>
        </div>
      </div>

      <div className="admin-form__actions">
        <button type="submit" className="admin-btn admin-btn--dark" disabled={saving}>
          {saving ? 'در حال ذخیره…' : project ? 'ذخیره تغییرات' : 'ایجاد پروژه'}
        </button>
        <button type="button" className="admin-btn" onClick={() => router.push('/admin/projects')}>
          انصراف
        </button>
      </div>
    </form>
  );
}
