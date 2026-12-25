import Link from 'next/link';
import NewsForm from '@/components/admin/NewsForm';

export default function AdminNewNewsPage() {
  return (
    <>
      <div className="admin-head">
        <div>
          <h1>مقاله جدید</h1>
          <p>عنوان، خلاصه و متن مقاله را وارد کنید.</p>
        </div>
        <Link href="/admin/news" className="admin-btn">
          بازگشت به فهرست
        </Link>
      </div>

      <NewsForm />
    </>
  );
}
