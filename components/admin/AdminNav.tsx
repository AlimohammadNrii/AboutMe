'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const ITEMS = [
  { label: 'نمای کلی', href: '/admin' },
  { label: 'پروژه‌ها', href: '/admin/projects' },
  { label: 'محتوای صفحه اصلی', href: '/admin/content' },
  { label: 'خدمات', href: '/admin/services' },
  { label: 'اخبار و مقالات', href: '/admin/news' },
  { label: 'پیام‌ها', href: '/admin/messages' },
];

export default function AdminNav() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname.startsWith(href));

  return (
    <nav className="admin-nav" aria-label="ناوبری پنل مدیریت">
      {ITEMS.map((item) => (
        <Link key={item.href} href={item.href} className={cn(isActive(item.href) && 'is-active')}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
