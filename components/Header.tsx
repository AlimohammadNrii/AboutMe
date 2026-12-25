'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';
import Icon from './Icon';
import { HEADER_CTA, NAV_ITEMS } from '@/lib/nav';
import { cn, telHref } from '@/lib/utils';

export default function Header({
  brandName,
  latinName,
  phone,
  email,
}: {
  brandName: string;
  latinName: string;
  phone: string;
  email: string;
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header className={cn('site-header', scrolled && 'is-scrolled')}>
        <div className="container site-header__inner">
          <Logo name={brandName} latinName={latinName} />

          <nav className="site-nav" aria-label="ناوبری اصلی">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="site-header__actions">
            <Link href={HEADER_CTA.href} className="btn btn--dark site-header__cta">
              {HEADER_CTA.label}
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-label={open ? 'بستن منو' : 'باز کردن منو'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((value) => !value)}
            >
              <Icon name={open ? 'close' : 'menu'} size={22} />
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-menu" className={cn('mobile-menu', open && 'is-open')} role="dialog" aria-modal="true" aria-label="منوی سایت">
        <div className="mobile-menu__top">
          <Logo name={brandName} latinName={latinName} />
          <button type="button" className="menu-toggle" aria-label="بستن منو" onClick={() => setOpen(false)}>
            <Icon name="close" size={22} />
          </button>
        </div>

        <nav className="mobile-menu__nav" aria-label="ناوبری موبایل">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="mobile-menu__footer">
          <Link href={HEADER_CTA.href} className="btn btn--dark" onClick={() => setOpen(false)}>
            {HEADER_CTA.label}
          </Link>
          <div className="mobile-menu__contact">
            <a href={telHref(phone)}>{phone}</a>
            <a href={`mailto:${email}`}>{email}</a>
          </div>
        </div>
      </div>
    </>
  );
}
