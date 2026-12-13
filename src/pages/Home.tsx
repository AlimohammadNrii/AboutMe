import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Bath,
  Bed,
  ChefHat,
  ClipboardList,
  Compass,
  Box as Cube,
  Hammer,
  Home as HomeIcon,
  Lamp,
  Ruler,
  Sofa,
  Trees,
  Armchair,
} from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useContent } from '../lib/useFetch';
import { ButtonLink, Reveal, SectionHeading, cx } from '../components/ui/primitives';
import { ProductVisual, ProjectVisual } from '../components/site/visuals';
import { DESIGN_STYLES, styleLabel } from '../data/rooms';
import { PROCESS, SERVICES, STATS, SITE } from '../data/site';
import { firstVariant } from '../lib/format';
import { ProductCard } from '../components/site/ProductCard';

const ICONS: Record<string, typeof HomeIcon> = {
  home: HomeIcon,
  hammer: Hammer,
  chef: ChefHat,
  bath: Bath,
  sofa: Sofa,
  bed: Bed,
  lamp: Lamp,
  armchair: Armchair,
  ruler: Ruler,
  compass: Compass,
  cube: Cube,
  clipboard: ClipboardList,
  trees: Trees,
};

export default function Home() {
  const { t, fa } = useI18n();
  const { data } = useContent();
  const featured = (data?.portfolio ?? []).filter((p) => p.featured).slice(0, 3);
  const products = (data?.products ?? []).slice(0, 4);
  const testimonials = data?.testimonials ?? [];
  const faqs = data?.faqs ?? [];

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="container-x grid items-center gap-10 pb-16 pt-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:pb-24 lg:pt-16">
          <div className="max-w-xl">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="eyebrow mb-6"
            >
              {t('home.hero.eyebrow')} — {SITE.founded}
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="display h1 text-charcoal"
            >
              {fa ? (
                <>
                  فضای خود را طراحی کنید.
                  <br />
                  <span className="text-charcoal/45">سبک زندگی خود را تعریف کنید.</span>
                </>
              ) : (
                <>
                  Design Your Space.
                  <br />
                  <span className="text-charcoal/45">Define Your Lifestyle.</span>
                </>
              )}
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="lede mt-7 max-w-md"
            >
              {t('home.hero.intro')}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <ButtonLink to="/new-project" className="group">
                {t('common.startDesigning')}
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1 rtl:rotate-180" />
              </ButtonLink>
              <ButtonLink to="/portfolio" variant="ghost">
                {t('common.exploreProjects')}
              </ButtonLink>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
              className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-7 sm:grid-cols-4"
            >
              {STATS.map((s) => (
                <div key={s.en}>
                  <dt className="font-display text-2xl font-light text-charcoal">{s.value}</dt>
                  <dd className="mt-1 text-[10px] uppercase leading-snug tracking-[0.14em] text-stone">
                    {fa ? s.fa : s.en}
                  </dd>
                </div>
              ))}
            </motion.dl>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <ProjectVisual variant="living" ratio="portrait" className="border border-line" />
            <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 border border-ivory/20 bg-ink/55 p-4 backdrop-blur-md sm:inset-x-6 sm:bottom-6">
              <div>
                <p className="text-[9px] uppercase tracking-[0.24em] text-ivory/60">
                  {fa ? 'استودیو طراحی خانه من' : 'My Home Design Studio'}
                </p>
                <p className="mt-1 font-display text-lg text-ivory">
                  {fa ? 'پلان ۲بعدی + سه‌بعدی بلادرنگ' : '2D plan + real-time 3D'}
                </p>
              </div>
              <Link
                to="/new-project"
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-ivory/30 text-ivory transition-colors hover:bg-ivory hover:text-charcoal"
                aria-label={t('common.startDesigning')}
              >
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── STUDIO SHOWCASE ──────────────────────────────────── */}
      <section className="bg-charcoal text-ivory">
        <div className="container-x py-16 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="eyebrow !text-ivory/50">{t('home.studio.eyebrow')}</p>
              <h2 className="display h2 mt-4">{t('home.studio.title')}</h2>
              <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ivory/65">{t('home.studio.body')}</p>
              <ul className="mt-8 space-y-4">
                {['home.studio.point1', 'home.studio.point2', 'home.studio.point3', 'home.studio.point4'].map(
                  (key, i) => (
                    <li key={key} className="flex items-start gap-4 border-t border-ivory/10 pt-4">
                      <span className="mt-0.5 font-display text-sm text-brass">0{i + 1}</span>
                      <span className="text-[13px] leading-relaxed text-ivory/80">{t(key as never)}</span>
                    </li>
                  ),
                )}
              </ul>
              <ButtonLink to="/new-project" variant="brass" className="mt-9">
                {t('common.startDesigning')}
                <ArrowRight size={15} className="rtl:rotate-180" />
              </ButtonLink>
            </div>

            <StudioPreview />
          </div>
        </div>
      </section>

      {/* ── PROJECTS ─────────────────────────────────────────── */}
      <section className="container-x py-16 lg:py-24">
        <SectionHeading
          eyebrow={t('home.projects.eyebrow')}
          title={t('home.projects.title')}
          action={
            <Link to="/portfolio" className="link-underline">
              {t('common.viewAll')} <ArrowRight size={13} className="rtl:rotate-180" />
            </Link>
          }
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {featured.map((project, i) => (
            <Reveal key={project.id} delay={i * 0.08}>
              <Link to={`/portfolio/${project.slug}`} className="group block">
                <ProjectVisual variant={firstVariant(project.images)} className="border border-line" />
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl">{fa ? project.titleFa : project.title}</h3>
                    <p className="mt-1 text-[12px] text-stone">
                      {fa ? project.locationFa : project.location} · {project.area} m²
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.16em] text-stone">{project.year}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── STYLES ───────────────────────────────────────────── */}
      <section className="border-y border-line bg-cream">
        <div className="container-x py-16 lg:py-20">
          <SectionHeading eyebrow={t('home.styles.eyebrow')} title={t('home.styles.title')} />
          <div className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {DESIGN_STYLES.map((style, i) => (
              <Reveal key={style.key} delay={i * 0.04} className="bg-cream">
                <Link to={`/portfolio?style=${style.key}`} className="group flex h-full flex-col justify-between p-6">
                  <div>
                    <div className="flex gap-1.5">
                      {style.palette.map((c) => (
                        <span key={c} className="h-8 w-8 border border-charcoal/5" style={{ background: c }} />
                      ))}
                    </div>
                    <h3 className="mt-5 font-display text-xl">{fa ? style.fa : style.en}</h3>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-stone transition-colors group-hover:text-charcoal">
                    {t('common.viewProject')}
                    <ArrowUpRight size={12} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES ─────────────────────────────────────────── */}
      <section className="container-x py-16 lg:py-24">
        <SectionHeading
          eyebrow={t('home.services.eyebrow')}
          title={t('home.services.title')}
          action={
            <Link to="/services" className="link-underline">
              {t('common.viewAll')} <ArrowRight size={13} className="rtl:rotate-180" />
            </Link>
          }
        />
        <div className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.slice(0, 6).map((service, i) => {
            const Icon = ICONS[service.icon] ?? HomeIcon;
            return (
              <Reveal key={service.slug} delay={i * 0.05} className="bg-ivory">
                <Link to={`/services/${service.slug}`} className="group flex h-full flex-col gap-4 p-7">
                  <Icon size={22} strokeWidth={1.2} className="text-brass" />
                  <div>
                    <h3 className="font-display text-xl">{fa ? service.fa : service.en}</h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-charcoal/60">
                      {fa ? service.taglineFa : service.tagline}
                    </p>
                  </div>
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 text-[10px] uppercase tracking-[0.18em] text-stone group-hover:text-charcoal">
                    {t('common.learnMore')}
                    <ArrowUpRight size={12} />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ── PROCESS ──────────────────────────────────────────── */}
      <section className="border-y border-line bg-sand/40">
        <div className="container-x py-16 lg:py-20">
          <SectionHeading eyebrow={t('home.process.eyebrow')} title={t('home.process.title')} />
          <div className="mt-10 grid gap-8 md:grid-cols-5">
            {PROCESS.map((step, i) => (
              <Reveal key={step.step} delay={i * 0.06}>
                <div className="border-t border-charcoal/20 pt-5">
                  <span className="font-display text-3xl font-light text-charcoal/25">{step.step}</span>
                  <h3 className="mt-3 font-display text-lg">{fa ? step.fa : step.en}</h3>
                  <p className="mt-2 text-[12px] leading-relaxed text-charcoal/60">{fa ? step.textFa : step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATALOGUE ────────────────────────────────────────── */}
      <section className="container-x py-16 lg:py-24">
        <SectionHeading
          eyebrow={t('home.catalog.eyebrow')}
          title={t('home.catalog.title')}
          action={
            <Link to="/catalog" className="link-underline">
              {t('common.viewAll')} <ArrowRight size={13} className="rtl:rotate-180" />
            </Link>
          }
        />
        <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={i * 0.05}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      <section className="border-t border-line bg-cream">
        <div className="container-x py-16 lg:py-20">
          <SectionHeading eyebrow={t('home.testimonials.eyebrow')} title={t('home.testimonials.title')} />
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((item, i) => (
              <Reveal key={item.id} delay={i * 0.06}>
                <figure className="flex h-full flex-col justify-between border border-line bg-ivory p-6">
                  <blockquote className="font-display text-lg leading-snug text-charcoal/85">
                    “{fa ? item.quoteFa : item.quote}”
                  </blockquote>
                  <figcaption className="mt-6 border-t border-line pt-4">
                    <p className="text-[12px] font-medium">{fa ? item.nameFa : item.name}</p>
                    <p className="mt-0.5 text-[11px] text-stone">{fa ? item.roleFa : item.role}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ──────────────────────────────────────────────── */}
      <section className="container-x grid gap-12 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:py-24">
        <div>
          <p className="eyebrow">{t('home.faq.eyebrow')}</p>
          <h2 className="display h2 mt-4">{t('home.faq.title')}</h2>
          <p className="lede mt-4 max-w-sm">
            {fa
              ? 'اگر پاسخ خود را پیدا نکردید، استودیو در دسترس است.'
              : 'If your question is not here, the studio is one message away.'}
          </p>
          <ButtonLink to="/contact" variant="ghost" className="mt-7">
            {t('common.contactUs')}
          </ButtonLink>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {faqs.slice(0, 6).map((item) => (
            <details key={item.id} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[15px] font-medium">
                {fa ? item.questionFa : item.question}
                <span className="text-stone transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-charcoal/65">
                {fa ? item.answerFa : item.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="border-t border-line bg-charcoal text-ivory">
        <div className="container-x flex flex-col items-start justify-between gap-8 py-16 md:flex-row md:items-center lg:py-20">
          <div className="max-w-xl">
            <h2 className="display h2">{t('home.cta.title')}</h2>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-ivory/60">{t('home.cta.body')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/new-project" variant="brass">
              {t('common.startDesigning')}
            </ButtonLink>
            <Link
              to="/contact"
              className="btn border-ivory/30 text-ivory hover:bg-ivory hover:text-charcoal"
            >
              {t('common.bookConsultation')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

/** A miniature, static-but-real preview of the studio interface for the home page. */
function StudioPreview() {
  const { fa } = useI18n();
  return (
    <div className="relative border border-ivory/15 bg-[#1c1915] p-3 sm:p-4">
      <div className="flex items-center justify-between border-b border-ivory/10 pb-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-ivory/20" />
          <span className="h-2 w-2 rounded-full bg-ivory/20" />
          <span className="h-2 w-2 rounded-full bg-brass/70" />
        </div>
        <span className="text-[9px] uppercase tracking-[0.24em] text-ivory/40">
          {fa ? 'استودیو — استودیوی مدرن گرم' : 'Studio — Modern Warm Studio'}
        </span>
        <span className="text-[9px] uppercase tracking-[0.2em] text-emerald-300/70">
          {fa ? 'ذخیره شد' : 'Saved'}
        </span>
      </div>
      <div className="mt-3 grid grid-cols-[52px_1fr_104px] gap-2">
        <div className="space-y-1.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={cx('h-6 border', i === 0 ? 'border-brass/60 bg-brass/15' : 'border-ivory/10')} />
          ))}
        </div>
        <div className="relative aspect-[4/3] overflow-hidden border border-ivory/10 bg-[#12100d]">
          <svg viewBox="0 0 400 300" className="h-full w-full">
            <defs>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M20 0H0V20" fill="none" stroke="#F7F3EC" strokeOpacity="0.06" />
              </pattern>
            </defs>
            <rect width="400" height="300" fill="url(#grid)" />
            <g stroke="#E8DFD0" strokeWidth="3" fill="none">
              <path d="M60 50 H210 V150 H60 Z" />
              <path d="M210 50 H330 V150 H210 Z" />
              <path d="M60 150 H150 V240 H60 Z" />
              <path d="M150 150 H330 V240 H150 Z" />
            </g>
            <g fill="#B08A5E" opacity="0.75">
              <rect x="84" y="64" width="72" height="20" rx="2" />
              <rect x="176" y="60" width="22" height="30" rx="2" />
              <rect x="228" y="62" width="86" height="34" rx="2" opacity="0.5" />
              <rect x="84" y="164" width="46" height="46" rx="2" opacity="0.6" />
              <circle cx="250" cy="196" r="26" opacity="0.5" />
            </g>
            <g fill="none" stroke="#E8DFD0" strokeOpacity="0.5" strokeWidth="1">
              <path d="M60 44 H210" />
              <path d="M60 40 v8 M210 40 v8" />
              <path d="M336 50 V240" />
              <path d="M332 50 h8 M332 240 h8" />
            </g>
            <text x="112" y="38" fontSize="9" fill="#E8DFD0" fillOpacity="0.7">3.2 m</text>
            <text x="344" y="148" fontSize="9" fill="#E8DFD0" fillOpacity="0.7">3.2 m</text>
          </svg>
          <div className="absolute bottom-2 left-2 flex gap-1">
            {['2D', '3D'].map((mode, i) => (
              <span
                key={mode}
                className={cx(
                  'px-2 py-0.5 text-[8px] uppercase tracking-[0.16em]',
                  i === 1 ? 'bg-brass text-ink' : 'border border-ivory/20 text-ivory/60',
                )}
              >
                {mode}
              </span>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="border border-ivory/10 p-1.5">
            <div className="h-1.5 w-10 bg-ivory/20" />
            <div className="mt-1.5 space-y-1">
              <div className="h-1 w-full bg-ivory/10" />
              <div className="h-1 w-3/4 bg-ivory/10" />
            </div>
          </div>
          {['#D9CBB6', '#B18A5C', '#6A4A34', '#3A352E'].map((c) => (
            <div key={c} className="flex items-center gap-1.5 border border-ivory/10 p-1.5">
              <span className="h-3 w-3" style={{ background: c }} />
              <span className="h-1 w-8 bg-ivory/15" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-ivory/10 pt-2 text-[8px] uppercase tracking-[0.18em] text-ivory/40">
        <span>{fa ? 'اتاق: نشیمن' : 'Room: Living'}</span>
        <span>{fa ? 'مساحت ۱۰.۲۴ م²' : 'Area 10.24 m²'}</span>
        <span className="text-brass/80">{fa ? 'بودجه €۴٫۸۲۰' : 'Budget €4,820'}</span>
      </div>
    </div>
  );
}
