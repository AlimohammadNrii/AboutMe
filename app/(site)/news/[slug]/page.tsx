import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getNewsBySlug } from '@/lib/db';
import { formatDateFa, toParagraphs } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const item = await getNewsBySlug(slug);
  if (!item) notFound();
  return {
    title: item.title,
    description: item.excerpt,
    openGraph: {
      title: item.title,
      description: item.excerpt,
      images: item.cover_image ? [{ url: item.cover_image }] : undefined,
    },
  };
}

export default async function NewsDetailPage({ params }: Params) {
  const { slug } = await params;
  const item = await getNewsBySlug(slug);
  if (!item) notFound();

  const paragraphs = toParagraphs(item.body);

  return (
    <section className="section">
      <div className="container">
        <article className="news-article">
          <nav className="breadcrumbs" aria-label="مسیر صفحه">
            <Link href="/">صفحه اصلی</Link>
            <span>/</span>
            <Link href="/news">اخبار و مقالات</Link>
          </nav>

          {item.published_at ? <p className="news-article__date">{formatDateFa(item.published_at)}</p> : null}
          <h1 className="news-article__title">{item.title}</h1>

          {item.cover_image ? (
            <div className="news-article__cover">
              <Image src={item.cover_image} alt={item.title} fill priority sizes="(max-width: 820px) 100vw, 780px" />
            </div>
          ) : null}

          <div className="news-article__body">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
