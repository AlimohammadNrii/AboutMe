import Link from 'next/link';
import { listMessages, listNews, listProjects, listServices } from '@/lib/db';
import { faNumber, formatDateFa } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [projects, services, news, messages] = await Promise.all([
    listProjects({ includeUnpublished: true }),
    listServices(),
    listNews(),
    listMessages(),
  ]);

  const unread = messages.filter((message) => !message.read).length;

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>نمای کلی</h1>
          <p>خلاصه وضعیت محتوای سایت و درخواست‌های مشاوره.</p>
        </div>
      </div>

      <div className="admin-cards">
        <Link href="/admin/projects" className="admin-card">
          <span className="admin-card__value">{faNumber(projects.length)}</span>
          <span className="admin-card__label">پروژه‌ها</span>
        </Link>
        <Link href="/admin/services" className="admin-card">
          <span className="admin-card__value">{faNumber(services.length)}</span>
          <span className="admin-card__label">خدمات</span>
        </Link>
        <Link href="/admin/news" className="admin-card">
          <span className="admin-card__value">{faNumber(news.length)}</span>
          <span className="admin-card__label">مقالات</span>
        </Link>
        <Link href="/admin/messages" className="admin-card">
          <span className="admin-card__value">{faNumber(messages.length)}</span>
          <span className="admin-card__label">پیام‌ها {unread > 0 ? `(${faNumber(unread)} خوانده‌نشده)` : ''}</span>
        </Link>
      </div>

      <div className="admin-panel">
        <h2 className="admin-panel__title">
          آخرین درخواست‌های مشاوره
          <Link href="/admin/messages" className="admin-btn">
            مشاهده همه
          </Link>
        </h2>

        {messages.length === 0 ? (
          <p className="admin-hint">هنوز درخواستی ثبت نشده است.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>نام</th>
                <th>شماره تماس</th>
                <th>موضوع</th>
                <th>تاریخ</th>
                <th>وضعیت</th>
              </tr>
            </thead>
            <tbody>
              {messages.slice(0, 5).map((message) => (
                <tr key={message.id}>
                  <td>{message.name}</td>
                  <td>{message.phone}</td>
                  <td>{message.subject || '—'}</td>
                  <td>{formatDateFa(message.created_at)}</td>
                  <td>
                    <span className={message.read ? 'admin-badge admin-badge--muted' : 'admin-badge admin-badge--dark'}>
                      {message.read ? 'خوانده‌شده' : 'جدید'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="admin-panel">
        <h2 className="admin-panel__title">دسترسی سریع</h2>
        <div className="admin-actions" style={{ justifyContent: 'flex-start' }}>
          <Link href="/admin/projects/new" className="admin-btn admin-btn--dark">
            افزودن پروژه جدید
          </Link>
          <Link href="/admin/content" className="admin-btn">
            ویرایش محتوای صفحه اصلی
          </Link>
          <Link href="/admin/news/new" className="admin-btn">
            نوشتن مقاله جدید
          </Link>
        </div>
      </div>
    </>
  );
}
