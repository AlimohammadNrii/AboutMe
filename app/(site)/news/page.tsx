import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Reveal from '@/components/Reveal';
import { listNews } from '@/lib/db';
import { formatDateFa } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'اخبار و مقالات',
  description: 'یادداشت‌ها و تجربه‌های تیم ما درباره معماری، ساخت‌وساز و مدیریت پروژه.',
};

export default async function NewsPage() {
  const news = await listNews();

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">وبلاگ مجموعه</p>
          <h1 className="page-hero__title">اخبار و مقالات</h1>
          <p className="page-hero__text">
            یادداشت‌ها و تجربه‌های تیم ما درباره معماری، ساخت‌وساز و مدیریت پروژه.
          </p>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="container">
          {news.length > 0 ? (
            <div className="news-grid">
              {news.map((item, index) => {
                const href = `/news/${encodeURIComponent(item.slug)}`;
                return (
                  <Reveal as="article" key={item.id} className="news-card" delay={(index % 3) * 90}>
                    <Link href={href} className="news-card__media" aria-label={item.title}>
                      <Image
                        src={item.cover_image || '/images/project-complex.png'}
                        alt={item.title}
                        fill
                        sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw"
                      />
                    </Link>
                    {item.published_at ? <span className="news-card__date">{formatDateFa(item.published_at)}</span> : null}
                    <h2 className="news-card__title">
                      <Link href={href}>{item.title}</Link>
                    </h2>
                    {item.excerpt ? <p className="news-card__excerpt">{item.excerpt}</p> : null}
                  </Reveal>
                );
              })}
            </div>
          ) : (
            <p className="section-text">به‌زودی مقالات جدید منتشر می‌شود.</p>
          )}
        </div>
      </section>
    </>
  );
}
