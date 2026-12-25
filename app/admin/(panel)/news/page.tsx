import Link from 'next/link';
import NewsTable from '@/components/admin/NewsTable';
import { listNews } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminNewsPage() {
  const news = await listNews();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>اخبار و مقالات</h1>
          <p>مقاله‌های سایت را مدیریت کنید.</p>
        </div>
        <Link href="/admin/news/new" className="admin-btn admin-btn--dark">
          + مقاله جدید
        </Link>
      </div>

      <div className="admin-panel">
        <NewsTable initial={news} />
      </div>
    </>
  );
}
