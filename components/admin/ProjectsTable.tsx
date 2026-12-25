'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { Project } from '@/lib/types';
import { projectHref } from '../ProjectCard';

export default function ProjectsTable({ initial }: { initial: Project[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [error, setError] = useState('');

  async function remove(project: Project) {
    setError('');
    const response = await fetch(`/api/admin/projects/${project.id}`, { method: 'DELETE' });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data?.error || 'حذف پروژه ناموفق بود.');
      setConfirmingId(null);
      return;
    }
    setItems((previous) => previous.filter((item) => item.id !== project.id));
    setConfirmingId(null);
    router.refresh();
  }

  if (items.length === 0) {
    return <p className="admin-hint">هنوز پروژه‌ای ثبت نشده است. از دکمه «افزودن پروژه» شروع کنید.</p>;
  }

  return (
    <>
      {error ? <p className="admin-error">{error}</p> : null}
      <table className="admin-table">
        <thead>
          <tr>
            <th>تصویر</th>
            <th>عنوان</th>
            <th>دسته‌بندی</th>
            <th>وضعیت</th>
            <th>ترتیب</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((project) => (
            <tr key={project.id}>
              <td>
                {project.cover_image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="admin-thumb" src={project.cover_image} alt="" />
                ) : (
                  <span className="admin-thumb" />
                )}
              </td>
              <td>
                <strong>{project.title}</strong>
                <div className="admin-hint" dir="ltr" style={{ textAlign: 'right' }}>
                  {project.slug}
                </div>
              </td>
              <td>{project.category || '—'}</td>
              <td>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {project.featured ? <span className="admin-badge admin-badge--dark">شاخص</span> : null}
                  <span className={project.published ? 'admin-badge' : 'admin-badge admin-badge--muted'}>
                    {project.published ? 'منتشرشده' : 'پیش‌نویس'}
                  </span>
                </div>
              </td>
              <td>{project.sort_order}</td>
              <td>
                <div className="admin-actions">
                  <Link href={projectHref(project.slug)} target="_blank" className="admin-btn">
                    مشاهده
                  </Link>
                  <Link href={`/admin/projects/${project.id}`} className="admin-btn">
                    ویرایش
                  </Link>
                  {confirmingId === project.id ? (
                    <>
                      <button type="button" className="admin-btn admin-btn--danger" onClick={() => remove(project)}>
                        تأیید حذف
                      </button>
                      <button type="button" className="admin-btn" onClick={() => setConfirmingId(null)}>
                        انصراف
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger"
                      onClick={() => setConfirmingId(project.id)}
                    >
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
