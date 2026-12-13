import { Navigate, NavLink, Outlet } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../lib/auth';
import { ButtonLink, Spinner, cx } from '../../components/ui/primitives';

export default function DashboardLayout() {
  const { t, fa } = useI18n();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="bg-ivory py-24">
        <div className="container-x flex justify-center">
          <Spinner label={t('common.loading')} />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login?next=/dashboard" replace />;

  const nav = [
    { to: '/dashboard', label: t('dash.overview'), end: true },
    { to: '/dashboard/projects', label: t('dash.projects'), end: false },
    { to: '/dashboard/favorites', label: t('dash.favorites'), end: false },
    { to: '/dashboard/consultations', label: t('dash.consultations'), end: false },
    { to: '/dashboard/orders', label: t('dash.orders'), end: false },
    { to: '/dashboard/profile', label: t('dash.profile'), end: false },
  ];

  return (
    <div className="min-h-screen bg-ivory">
      <header className="border-b border-line">
        <div className="container-x py-10 lg:py-14">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">{fa ? 'استودیوی من' : 'My studio'}</p>
              <h1 className="display mt-4 text-4xl lg:text-5xl">
                {t('dash.title')}
                <span className="text-charcoal/40"> — {user.name}</span>
              </h1>
              <p className="lede mt-4 max-w-lg">
                {fa
                  ? 'پروژه‌ها، علاقه‌مندی‌ها، درخواست‌های مشاوره و حساب خود را از این‌جا مدیریت کنید.'
                  : 'Manage your projects, favourites, consultation requests and account from one place.'}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ButtonLink to="/new-project">
                <Plus size={14} />
                {t('dash.newProject')}
              </ButtonLink>
            </div>
          </div>
        </div>
      </header>

      <nav className="border-b border-line bg-cream">
        <div className="container-x">
          <div className="no-scrollbar flex gap-8 overflow-x-auto">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cx(
                    'relative whitespace-nowrap py-4 text-[12px] uppercase tracking-[0.14em] transition-colors',
                    isActive ? 'text-charcoal' : 'text-stone hover:text-charcoal/80',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive && <span className="absolute inset-x-0 -bottom-px h-px bg-charcoal" />}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <main className="container-x py-10 lg:py-14">
        <Outlet />
      </main>
    </div>
  );
}
