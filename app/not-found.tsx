import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container not-found">
      <p className="eyebrow">خطای ۴۰۴</p>
      <h1 className="not-found__code">۴۰۴</h1>
      <p className="section-text">صفحه‌ای که به دنبال آن هستید پیدا نشد.</p>
      <Link href="/" className="btn btn--dark">
        بازگشت به صفحه اصلی
      </Link>
    </div>
  );
}
