import Link from 'next/link';
import { notFound } from 'next/navigation';
import NewsForm from '@/components/admin/NewsForm';
import { getNewsById } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function AdminEditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numericId = Number(id);
  const item = Number.isInteger(numericId) ? await getNewsById(numericId) : null;
  if (!item) notFound();

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>ویرایش مقاله: {item.title}</h1>
          <p>تغییرات پس از ذخیره، بلافاصله در سایت نمایش داده می‌شود.</p>
        </div>
        <Link href="/admin/news" className="admin-btn">
          بازگشت به فهرست
        </Link>
      </div>

      <NewsForm item={item} />
    </>
  );
}
