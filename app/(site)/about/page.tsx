import type { Metadata } from 'next';
import AboutSection from '@/components/AboutSection';
import StatsStrip from '@/components/StatsStrip';
import WhySection from '@/components/WhySection';
import SectionHead from '@/components/SectionHead';
import CtaBand from '@/components/CtaBand';
import { getContent } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'درباره ما',
  description: 'درباره گروه ساختمانی مهندس صحیح‌النسب؛ نگاه ما به معماری، مهندسی و ساخت‌وساز.',
};

export default async function AboutPage() {
  const content = await getContent();
  const { about, stats, why, contact } = content;

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">{about.eyebrow}</p>
          <h1 className="page-hero__title">درباره مجموعه</h1>
        </div>
      </section>

      <AboutSection content={content} />

      <StatsStrip items={stats.items} note={stats.note} />

      <section className="section section--beige">
        <div className="container">
          <SectionHead eyebrow={why.eyebrow} title={why.title} text={why.text} />
          <WhySection items={why.items} />
        </div>
      </section>

      <CtaBand title={contact.title} text={contact.text} ctaLabel={contact.submitLabel} />
    </>
  );
}
