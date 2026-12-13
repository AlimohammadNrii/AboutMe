import { Link, NavLink, Navigate, Outlet } from 'react-router-dom';
import {
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Settings,
  ShoppingBag,
  Sofa,
  Users,
} from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useAuth, isStaff } from '../../lib/auth';
import { ButtonLink, Spinner, cx } from '../../components/ui/primitives';

const NAV_ITEMS = [
  { to: '/admin', icon: LayoutDashboard, en: 'Overview', fa: 'نمای کلی', end: true },
  { to: '/admin/customers', icon: Users, en: 'Customers', fa: 'مشتریان', end: false },
  { to: '/admin/projects', icon: FolderKanban, en: 'Projects', fa: 'پروژه‌ها', end: false },
  { to: '/admin/products', icon: Sofa, en: 'Products', fa: 'محصولات', end: false },
  { to: '/admin/content', icon: FileText, en: 'Content', fa: 'محتوا', end: false },
  { to: '/admin/leads', icon: Inbox, en: 'Leads', fa: 'سرنخ‌ها', end: false },
  { to: '/admin/orders', icon: ShoppingBag, en: 'Orders', fa: 'سفارش‌ها', end: false },
  { to: '/admin/settings', icon: Settings, en: 'Settings', fa: 'تنظیمات', end: false },
];

const ROLE_LABEL: Record<string, [string, string]> = {
  SUPER_ADMIN: ['Super admin', 'مدیر ارشد'],
  ADMIN: ['Admin', 'مدیر'],
  DESIGNER: ['Designer', 'طراح'],
  PROJECT_MANAGER: ['Project manager', 'مدیر پروژه'],
  CUSTOMER: ['Customer', 'مشتری'],
};

export default function AdminLayout() {
  const { t, fa } = useI18n();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory">
        <Spinner label={fa ? 'در حال بارگذاری…' : 'Loading…'} />
      </div>
    );
  }

  if (!user) return <Navigate to="/login?next=/admin" replace />;

  if (!isStaff(user.role)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-ivory px-6 text-center">
        <p className="eyebrow">{fa ? 'دسترسی محدود' : 'Restricted'}</p>
        <h1 className="display text-3xl">{fa ? 'به این بخش دسترسی ندارید.' : 'You do not have access to this area.'}</h1>
        <ButtonLink to="/dashboard">{t('nav.dashboard')}</ButtonLink>
      </div>
    );
  }

  const roleLabel = ROLE_LABEL[user.role]
    ? fa
      ? ROLE_LABEL[user.role][1]
      : ROLE_LABEL[user.role][0]
    : user.role;

  return (
    <div className="flex min-h-screen bg-ivory">
      <aside className="fixed inset-y-0 start-0 flex w-56 flex-col border-e border-line bg-cream">
        <div className="border-b border-line px-6 py-6">
          <Link to="/" className="block font-display text-lg tracking-[0.22em] text-charcoal">
            NOURI
          </Link>
          <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-stone">
            {fa ? 'مدیریت استودیو' : 'Studio admin'}
          </p>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map(({ to, icon: Icon, en, fa: faLabel, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cx(
                  'mb-0.5 flex items-center gap-3 border border-transparent px-3 py-2 text-[12px] tracking-[0.06em] transition-colors',
                  isActive ? 'border-line bg-charcoal text-ivory' : 'text-charcoal/70 hover:bg-ivory hover:text-charcoal',
                )
              }
            >
              <Icon size={14} strokeWidth={1.5} />
              {fa ? faLabel : en}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-line px-6 py-4 text-[10px] uppercase tracking-[0.16em] text-stone">
          {fa ? 'استودیو طراحی داخلی نوری' : 'Nouri Interior Design Studio'}
        </div>
      </aside>

      <div className="ms-56 flex min-h-screen flex-1 flex-col">
        <header className="flex h-12 items-center justify-between gap-6 border-b border-line bg-cream px-6">
          <div className="flex items-center gap-3 text-[12px] text-charcoal/80">
            <span className="font-medium">{user.name}</span>
            <span className="text-[10px] uppercase tracking-[0.16em] text-stone">{roleLabel}</span>
          </div>
          <div className="flex items-center gap-5 text-[10px] uppercase tracking-[0.16em]">
            <Link to="/" className="text-stone transition-colors hover:text-charcoal">
              {fa ? 'مشاهده سایت' : 'View site'}
            </Link>
            <Link to="/dashboard" className="text-stone transition-colors hover:text-charcoal">
              {fa ? 'میز کار' : 'Dashboard'}
            </Link>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
