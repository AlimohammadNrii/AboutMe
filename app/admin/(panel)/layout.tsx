import Link from 'next/link';
import AdminNav from '@/components/admin/AdminNav';
import LogoutButton from '@/components/admin/LogoutButton';

export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="admin-side__brand">
          <strong>پنل مدیریت</strong>
          <span>گروه ساختمانی مهندس صحیح‌النسب</span>
        </div>
        <AdminNav />
        <div className="admin-side__foot">
          <Link href="/" target="_blank" rel="noopener noreferrer">
            مشاهده سایت ↗
          </Link>
          <LogoutButton />
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
