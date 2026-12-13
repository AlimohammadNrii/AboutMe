import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { Reveal, SectionHeading } from '../components/ui/primitives';
import { ServiceIcon } from '../components/site/ServiceIcon';
import { SERVICES } from '../data/site';

export default function Services() {
  const { fa, t } = useI18n();
  return (
    <div>
      <section className="border-b border-line">
        <div className="container-x py-14 lg:py-20">
          <p className="eyebrow">{fa ? 'خدمات' : 'Services'}</p>
          <h1 className="display h1 mt-5 max-w-3xl">
            {fa ? (
              <>
                سیزده تخصص، <span className="text-charcoal/45">یک استودیو.</span>
              </>
            ) : (
              <>
                Thirteen disciplines, <span className="text-charcoal/45">one studio.</span>
              </>
            )}
          </h1>
          <p className="lede mt-6 max-w-2xl">
            {fa
              ? 'از برنامه‌ریزی فضایی و طراحی آشپزخانه تا روشنایی و محوطه. هر خدمت با پلان دقیق و مدل سه‌بعدی قابل ویرایش شروع می‌شود.'
              : 'From space planning and kitchen design to lighting and landscape. Every service begins with a precise plan and an editable 3D model.'}
          </p>
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, i) => (
            <Reveal key={service.slug} delay={i * 0.03} className="bg-ivory">
              <Link to={`/services/${service.slug}`} className="group flex h-full flex-col p-7">
                <ServiceIcon name={service.icon} className="text-brass" />
                <h2 className="mt-5 font-display text-2xl">{fa ? service.fa : service.en}</h2>
                <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-stone">
                  {fa ? service.taglineFa : service.tagline}
                </p>
                <p className="mt-4 flex-1 text-[13px] leading-relaxed text-charcoal/65">
                  {fa ? service.introFa : service.intro}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-stone group-hover:text-charcoal">
                  {t('common.learnMore')}
                  <ArrowUpRight size={12} />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-cream">
        <div className="container-x py-14">
          <SectionHeading
            eyebrow={fa ? 'شروع' : 'Start'}
            title={fa ? 'نمی‌دانید از کجا شروع کنید؟' : 'Not sure where to begin?'}
            body={
              fa
                ? 'در استودیو یک پروژه بسازید و اتاق اول را طراحی کنید — یا با یک طراح مشاوره بگیرید.'
                : 'Create a project in the studio and design your first room — or book a consultation with a designer.'
            }
            action={
              <div className="flex gap-3">
                <Link to="/new-project" className="btn btn-primary">
                  {t('common.startDesigning')}
                </Link>
                <Link to="/contact" className="btn btn-ghost">
                  {t('common.bookConsultation')}
                </Link>
              </div>
            }
          />
        </div>
      </section>
    </div>
  );
}
