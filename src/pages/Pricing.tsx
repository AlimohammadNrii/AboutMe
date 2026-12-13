import { Check } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useContent } from '../lib/useFetch';
import { ButtonLink, Reveal, SectionHeading, Spinner, cx } from '../components/ui/primitives';
import { formatPrice, parseList } from '../lib/format';
import { SERVICES } from '../data/site';

export default function Pricing() {
  const { t, fa } = useI18n();
  const { data, loading } = useContent();
  const packages = data?.packages ?? [];

  return (
    <div>
      <section className="border-b border-line">
        <div className="container-x py-14 lg:py-20">
          <p className="eyebrow">{t('nav.pricing')}</p>
          <h1 className="display h1 mt-5 max-w-3xl">
            {fa ? (
              <>
                پکیج‌های طراحی، <span className="text-charcoal/45">قابل تنظیم توسط استودیو.</span>
              </>
            ) : (
              <>
                Design packages, <span className="text-charcoal/45">configured by the studio.</span>
              </>
            )}
          </h1>
          <p className="lede mt-6 max-w-2xl">
            {fa
              ? 'هیچ قیمت ثابتی وجود ندارد. استودیو قیمت هر پکیج را بر اساس متراژ، دامنه کار و متریال تعیین می‌کند و در پنل مدیریت به‌روزرسانی می‌کند.'
              : 'There are no fixed prices. The studio sets each package price from area, scope and materials, and keeps it current in the admin panel.'}
          </p>
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        {loading ? (
          <Spinner label={t('common.loading')} />
        ) : (
          <div className="grid gap-px border border-line bg-line lg:grid-cols-4">
            {packages.map((pkg, i) => {
              const features = parseList<string>(fa ? pkg.featuresFa : pkg.features);
              return (
                <Reveal key={pkg.id} delay={i * 0.05} className={cx('bg-ivory', pkg.popular && 'bg-sand/50')}>
                  <div className="flex h-full flex-col p-7">
                    <div className="flex items-center justify-between">
                      <p className="eyebrow">{String(i + 1).padStart(2, '0')}</p>
                      {pkg.popular && <span className="bg-charcoal px-2 py-1 text-[9px] uppercase tracking-[0.18em] text-ivory">{fa ? 'محبوب' : 'Popular'}</span>}
                    </div>
                    <h2 className="mt-4 font-display text-2xl">{fa ? pkg.nameFa : pkg.name}</h2>
                    <p className="mt-3 font-display text-xl text-charcoal/70">
                      {pkg.price === null ? t('common.onRequest') : formatPrice(pkg.price, fa, pkg.currency)}
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-stone">
                      {pkg.billing === 'PER_M2' ? (fa ? 'بر مترمربع' : 'per m²') : fa ? 'برای هر پروژه' : 'per project'}
                    </p>
                    <ul className="mt-6 flex-1 space-y-3">
                      {features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-charcoal/70">
                          <Check size={13} className="mt-0.5 shrink-0 text-brass" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <ButtonLink
                      to="/contact"
                      variant={pkg.popular ? 'primary' : 'ghost'}
                      className="mt-7 w-full"
                    >
                      {t('common.bookConsultation')}
                    </ButtonLink>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
        <p className="mt-6 max-w-2xl text-[11px] leading-relaxed text-stone">
          {fa
            ? 'قیمت‌ها در پنل مدیریت (تنظیمات ← پکیج‌ها) قابل ویرایش هستند. قیمت نهایی پس از بازدید یا بررسی پلان اعلام می‌شود.'
            : 'Prices are editable in Admin → Settings → Packages. Final pricing follows a site visit or plan review.'}
        </p>
      </section>

      <section className="border-y border-line bg-cream">
        <div className="container-x py-14">
          <SectionHeading
            eyebrow={fa ? 'دامنه کار' : 'Scope'}
            title={fa ? 'هر خدمت را می‌توان در یک پکیج ترکیب کرد' : 'Any service can be combined into a package'}
            body={
              fa
                ? 'پکیج‌ها نقطه شروع هستند؛ ترکیب نهایی بر اساس پروژه شما تعریف می‌شود.'
                : 'Packages are a starting point; the final combination is defined by your project.'
            }
          />
          <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <div key={service.slug} className="bg-cream p-5">
                <p className="text-[13px] font-medium">{fa ? service.fa : service.en}</p>
                <p className="mt-1 text-[11px] text-stone">{fa ? service.taglineFa : service.tagline}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x flex flex-col items-start justify-between gap-6 py-14 sm:flex-row sm:items-center">
        <div>
          <h2 className="display h3">{fa ? 'به یک پیشنهاد دقیق نیاز دارید؟' : 'Need a precise proposal?'}</h2>
          <p className="mt-2 max-w-lg text-[13px] text-charcoal/65">
            {fa
              ? 'پلان یا ابعاد خود را بفرستید؛ استودیو برآورد مکتوب ارسال می‌کند.'
              : 'Send your plan or dimensions; the studio replies with a written estimate.'}
          </p>
        </div>
        <div className="flex gap-3">
          <ButtonLink to="/contact">{t('common.bookConsultation')}</ButtonLink>
          <ButtonLink to="/new-project" variant="ghost">
            {t('common.startDesigning')}
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
