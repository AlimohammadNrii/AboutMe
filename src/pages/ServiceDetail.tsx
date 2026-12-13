import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useContent } from '../lib/useFetch';
import { ButtonLink, SectionHeading } from '../components/ui/primitives';
import { firstVariant } from '../lib/format';
import { ProjectVisual } from '../components/site/visuals';
import { ServiceIcon } from '../components/site/ServiceIcon';
import { SERVICES } from '../data/site';

export default function ServiceDetail() {
  const { slug } = useParams();
  const { t, fa } = useI18n();
  const { data } = useContent();
  const service = SERVICES.find((s) => s.slug === slug);
  const projects = (data?.portfolio ?? []).slice(0, 3);

  if (!service) {
    return (
      <div className="container-x py-24">
        <h1 className="display h2">{fa ? 'این خدمت یافت نشد' : 'Service not found'}</h1>
        <ButtonLink to="/services" className="mt-6">
          {t('nav.services')}
        </ButtonLink>
      </div>
    );
  }

  const index = SERVICES.findIndex((s) => s.slug === service.slug);
  const next = SERVICES[(index + 1) % SERVICES.length];

  return (
    <div>
      <section className="border-b border-line">
        <div className="container-x py-10 lg:py-14">
          <Link to="/services" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-stone hover:text-charcoal">
            <ArrowLeft size={13} className="rtl:rotate-180" />
            {t('nav.services')}
          </Link>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <ServiceIcon name={service.icon} size={26} className="text-brass" />
              <h1 className="display h1 mt-6 max-w-2xl">{fa ? service.fa : service.en}</h1>
              <p className="mt-3 text-[12px] uppercase tracking-[0.16em] text-stone">
                {fa ? service.taglineFa : service.tagline}
              </p>
              <p className="lede mt-6 max-w-xl">{fa ? service.introFa : service.intro}</p>
            </div>
            <div className="border border-line bg-cream p-6">
              <p className="eyebrow">{fa ? 'شروع از' : 'Engagement'}</p>
              <p className="mt-2 font-display text-2xl">{fa ? service.from : `Priced ${service.from}`}</p>
              <p className="mt-2 text-[12px] leading-relaxed text-stone">
                {fa
                  ? 'قیمت نهایی بر اساس متراژ، دامنه کار و متریال انتخاب‌شده توسط استودیو تعیین می‌شود.'
                  : 'Final pricing is set by the studio from area, scope and selected materials.'}
              </p>
              <ButtonLink to="/contact" className="mt-5 w-full">
                {t('common.bookConsultation')}
              </ButtonLink>
              <ButtonLink to="/new-project" variant="ghost" className="mt-2 w-full">
                {t('common.startDesigning')}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x grid gap-10 py-14 lg:grid-cols-2 lg:py-20">
        <div>
          <h2 className="display h3">{fa ? 'در این خدمت چه دریافت می‌کنید' : 'What is included'}</h2>
          <ul className="mt-6 space-y-4">
            {(fa ? service.bulletsFa : service.bullets).map((item) => (
              <li key={item} className="flex items-start gap-3 border-b border-line pb-4">
                <Check size={15} className="mt-0.5 shrink-0 text-brass" />
                <span className="text-[14px] leading-relaxed text-charcoal/75">{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <ProjectVisual variant={service.slug.includes('kitchen') ? 'kitchen' : service.slug.includes('bath') ? 'bath' : service.slug.includes('bed') ? 'bedroom' : 'living'} className="border border-line" />
      </section>

      <section className="border-y border-line bg-cream">
        <div className="container-x py-14 lg:py-20">
          <SectionHeading
            eyebrow={fa ? 'نمونه کار' : 'Selected work'}
            title={fa ? 'پروژه‌های مرتبط' : 'Related projects'}
            action={
              <Link to="/portfolio" className="link-underline">
                {t('common.viewAll')} <ArrowRight size={13} className="rtl:rotate-180" />
              </Link>
            }
          />
          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {projects.map((project) => (
              <Link key={project.id} to={`/portfolio/${project.slug}`} className="group block">
                <ProjectVisual variant={firstVariant(project.images)} className="border border-line" />
                <h3 className="mt-3 font-display text-lg">{fa ? project.titleFa : project.title}</h3>
                <p className="text-[11px] text-stone">
                  {fa ? project.locationFa : project.location} · {project.area} m²
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x flex flex-col items-start justify-between gap-6 py-12 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow">{fa ? 'خدمت بعدی' : 'Next service'}</p>
          <Link to={`/services/${next.slug}`} className="mt-2 inline-flex items-center gap-3 font-display text-2xl hover:text-brass">
            {fa ? next.fa : next.en}
            <ArrowRight size={16} className="rtl:rotate-180" />
          </Link>
        </div>
        <ButtonLink to="/contact" variant="ghost">
          {t('common.bookConsultation')}
        </ButtonLink>
      </section>
    </div>
  );
}
