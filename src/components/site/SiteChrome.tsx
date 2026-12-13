import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useAuth, isAdmin, isStaff } from '../../lib/auth';
import { SITE, SERVICES } from '../../data/site';
import { cx } from '../ui/primitives';
import { Logo } from './visuals';

const NAV = [
  { to: '/', key: 'nav.home' as const },
  { to: '/about', key: 'nav.about' as const },
  { to: '/services', key: 'nav.services' as const },
  { to: '/portfolio', key: 'nav.portfolio' as const },
  { to: '/catalog', key: 'nav.catalog' as const },
  { to: '/pricing', key: 'nav.pricing' as const },
  { to: '/contact', key: 'nav.contact' as const },
];

export function LanguageSwitch({ compact }: { compact?: boolean }) {
  const { locale, setLocale } = useI18n();
  return (
    <div className={cx('flex items-center gap-1 border border-line', compact ? 'text-[10px]' : 'text-[11px]')}>
      {(['fa', 'en'] as const).map((code) => (
        <button
          key={code}
          onClick={() => setLocale(code)}
          className={cx(
            'px-2 py-1 uppercase tracking-[0.14em] transition-colors',
            locale === code ? 'bg-charcoal text-ivory' : 'text-stone hover:text-charcoal',
          )}
          aria-pressed={locale === code}
        >
          {code}
        </button>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const { t, fa } = useI18n();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <header
        className={cx(
          'sticky top-0 z-[100] border-b transition-all duration-500',
          scrolled ? 'border-line bg-ivory/92 backdrop-blur-md' : 'border-transparent bg-ivory',
        )}
      >
        <div className="container-x flex h-[74px] items-center justify-between gap-6">
          <Link to="/" aria-label="NOURI DESIGN STUDIO">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cx(
                    'relative text-[11px] uppercase tracking-[0.16em] transition-colors',
                    isActive ? 'text-charcoal' : 'text-charcoal/55 hover:text-charcoal',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {t(item.key)}
                    {isActive && <span className="absolute -bottom-1.5 inset-x-0 h-px bg-charcoal" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <LanguageSwitch />
            {user ? (
              <div className="hidden items-center gap-3 sm:flex">
                {isStaff(user.role) && (
                  <Link
                    to={isAdmin(user.role) ? '/admin' : '/admin/projects'}
                    className="text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:text-charcoal"
                  >
                    {t('nav.admin')}
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="flex h-8 w-8 items-center justify-center border border-line bg-sand/50 text-[11px] uppercase text-charcoal"
                  title={user.name}
                >
                  {user.name.slice(0, 2)}
                </Link>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden text-[11px] uppercase tracking-[0.14em] text-charcoal/60 hover:text-charcoal sm:block"
              >
                {t('nav.login')}
              </Link>
            )}
            <Link to={user ? '/new-project' : '/signup'} className="btn btn-primary btn-sm hidden sm:inline-flex">
              {t('common.startDesigning')}
            </Link>
            <button
              className="lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={t('nav.menu')}
              aria-expanded={open}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99] bg-ivory lg:hidden"
          >
            <div className="flex h-full flex-col justify-between px-6 pb-10 pt-24">
              <nav className="flex flex-col divide-y divide-line border-y border-line">
                {NAV.map((item, i) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: fa ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.04 }}
                  >
                    <NavLink
                      to={item.to}
                      className="flex items-center justify-between py-4 font-display text-2xl"
                    >
                      {t(item.key)}
                      <ArrowUpRight size={16} className="text-stone" />
                    </NavLink>
                  </motion.div>
                ))}
              </nav>
              <div className="flex flex-col gap-3">
                <Link to={user ? '/new-project' : '/signup'} className="btn btn-primary w-full">
                  {t('common.startDesigning')}
                </Link>
                <Link to={user ? '/dashboard' : '/login'} className="btn btn-ghost w-full">
                  {user ? t('nav.dashboard') : t('nav.login')}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function SiteFooter() {
  const { t, fa } = useI18n();
  return (
    <footer className="border-t border-line bg-cream">
      <div className="container-x py-14">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-charcoal/60">
              {fa
                ? 'استودیوی معماری داخلی و ابزار طراحی سه‌بعدی. اندازه‌گیری، طراحی و اجرا در یک جا.'
                : 'Interior architecture and a 3D planning tool. Measurement, design and delivery in one place.'}
            </p>
            <div className="mt-6 flex gap-4">
              {SITE.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-[10px] uppercase tracking-[0.18em] text-stone hover:text-charcoal"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow mb-4">{t('footer.explore')}</p>
            <ul className="space-y-2.5">
              {NAV.slice(1).map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="text-[13px] text-charcoal/70 hover:text-charcoal">
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">{t('footer.studio')}</p>
            <ul className="space-y-2.5">
              {SERVICES.slice(0, 5).map((s) => (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`} className="text-[13px] text-charcoal/70 hover:text-charcoal">
                    {fa ? s.fa : s.en}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/services" className="text-[13px] text-brass hover:underline">
                  {t('common.viewAll')} →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">{t('footer.contact')}</p>
            <ul className="space-y-3 text-[13px] text-charcoal/70">
              <li>{fa ? SITE.addressFa : SITE.address}</li>
              <li>
                <a href={`mailto:${SITE.email}`} className="hover:text-charcoal">
                  {SITE.email}
                </a>
              </li>
              <li dir="ltr" className="text-start">
                {SITE.phone}
              </li>
              <li>{fa ? SITE.hoursFa : SITE.hours}</li>
            </ul>
            <Link to="/contact" className="mt-5 inline-block text-[11px] uppercase tracking-[0.16em] text-brass">
              {t('common.bookConsultation')} →
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 text-[11px] text-stone sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}. {t('footer.rights')}
          </p>
          <p className="max-w-md leading-relaxed">{t('footer.note')}</p>
          <div className="flex items-center gap-4">
            <LanguageSwitch compact />
          </div>
        </div>
      </div>
    </footer>
  );
}

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
