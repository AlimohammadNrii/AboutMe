import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MoveHorizontal } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { useFetch } from '../lib/useFetch';
import { ButtonLink, Spinner } from '../components/ui/primitives';
import { ProjectVisual } from '../components/site/visuals';
import { materialLabel } from '../data/materials';
import { PRODUCT_BY_ID } from '../data/catalog';
import { styleLabel } from '../data/rooms';
import { firstVariant, parseList } from '../lib/format';
import type { PortfolioProject } from '../lib/types';

type DetailResponse = { project: PortfolioProject; related: PortfolioProject[] };

export default function PortfolioDetail() {
  const { slug } = useParams();
  const { t, fa } = useI18n();
  const { data, loading } = useFetch<DetailResponse>(slug ? `/content/portfolio/${slug}` : null, [slug]);

  if (loading) {
    return (
      <div className="container-x py-24">
        <Spinner label={t('common.loading')} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container-x py-24">
        <h1 className="display h2">{fa ? 'پروژه یافت نشد' : 'Project not found'}</h1>
        <ButtonLink to="/portfolio" className="mt-6">
          {t('nav.portfolio')}
        </ButtonLink>
      </div>
    );
  }

  const { project, related } = data;
  const materials = parseList<string>(project.materials);
  const furniture = parseList<string>(project.furniture);
  const dimensions = parseList<{ label: string; labelFa: string; value: string }>(project.roomDimensions);
  const gallery = parseList<string>(project.images);

  return (
    <div>
      <section className="border-b border-line">
        <div className="container-x py-10">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-stone hover:text-charcoal"
          >
            <ArrowLeft size={13} className="rtl:rotate-180" />
            {t('nav.portfolio')}
          </Link>
          <div className="mt-7 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="eyebrow">
                {project.category} · {project.year}
              </p>
              <h1 className="display h1 mt-4 max-w-3xl">{fa ? project.titleFa : project.title}</h1>
              <p className="lede mt-4 max-w-xl">{fa ? project.subtitleFa : project.subtitle}</p>
            </div>
            <dl className="grid grid-cols-2 gap-6 border-t border-line pt-5 text-[12px] sm:grid-cols-4 lg:border-t-0 lg:pt-0">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('common.area')}</dt>
                <dd className="mt-1 font-display text-lg">{project.area} m²</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-stone">{t('common.style')}</dt>
                <dd className="mt-1 font-display text-lg">{styleLabel(project.style, fa)}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'موقعیت' : 'Location'}</dt>
                <dd className="mt-1 font-display text-lg">{fa ? project.locationFa : project.location}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.16em] text-stone">{fa ? 'نوع' : 'Type'}</dt>
                <dd className="mt-1 font-display text-lg">{project.propertyType}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section className="container-x py-10">
        <ProjectVisual variant={firstVariant(project.images)} className="border border-line" ratio="landscape" />
      </section>

      <section className="container-x grid gap-12 py-6 lg:grid-cols-[1.2fr_0.8fr] lg:py-10">
        <div>
          <h2 className="display h3">{fa ? 'درباره پروژه' : 'About the project'}</h2>
          <p className="mt-5 text-[15px] leading-relaxed text-charcoal/70">
            {fa ? project.descriptionFa : project.description}
          </p>

          <h3 className="mt-12 font-display text-xl">{fa ? 'مقایسه پیش و پس از اجرا' : 'Before & after'}</h3>
          <p className="mt-2 text-[12px] text-stone">
            {fa ? 'دستگیره را بکشید تا مقایسه کنید.' : 'Drag the handle to compare.'}
          </p>
          <CompareSlider beforeVariant="detail" afterVariant={firstVariant(project.images)} />
        </div>

        <aside className="space-y-8">
          <div className="border border-line bg-cream p-6">
            <p className="eyebrow">{fa ? 'ابعاد کلیدی' : 'Key dimensions'}</p>
            <ul className="mt-4 space-y-3">
              {dimensions.map((d) => (
                <li key={d.label} className="flex items-center justify-between gap-4 border-b border-line pb-3 text-[13px]">
                  <span className="text-charcoal/60">{fa ? d.labelFa : d.label}</span>
                  <span dir="ltr" className="font-medium">
                    {d.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-line bg-cream p-6">
            <p className="eyebrow">{fa ? 'متریال‌ها' : 'Materials used'}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {materials.map((id) => (
                <span key={id} className="chip">
                  {materialLabel(id, fa)}
                </span>
              ))}
            </div>
          </div>

          <div className="border border-line bg-cream p-6">
            <p className="eyebrow">{fa ? 'مبلمان استفاده‌شده' : 'Furniture used'}</p>
            <ul className="mt-4 space-y-2 text-[13px]">
              {furniture.map((id) => {
                const product = PRODUCT_BY_ID[id];
                return (
                  <li key={id} className="flex items-center justify-between gap-3 border-b border-line pb-2">
                    <Link to={`/catalog/${id}`} className="hover:text-brass">
                      {product ? (fa ? product.nameFa : product.name) : id}
                    </Link>
                    {product && <span className="text-[11px] text-stone" dir="ltr">{product.width} cm</span>}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="border border-line bg-charcoal p-6 text-ivory">
            <p className="eyebrow !text-ivory/50">{fa ? 'همین زبان طراحی' : 'This design language'}</p>
            <p className="mt-3 font-display text-xl">
              {fa ? 'برای خانه شما قابل تنظیم است.' : 'Configurable for your home.'}
            </p>
            <ButtonLink to="/new-project" variant="brass" className="mt-5 w-full">
              {t('common.startDesigning')}
            </ButtonLink>
            <ButtonLink
              to="/contact"
              className="mt-2 w-full border-ivory/25 text-ivory hover:bg-ivory hover:text-charcoal"
            >
              {t('common.bookConsultation')}
            </ButtonLink>
          </div>
        </aside>
      </section>

      <section className="container-x py-10">
        <h2 className="display h3">{fa ? 'گالری' : 'Gallery'}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {gallery.map((variant, index) => (
            <ProjectVisual key={`${variant}-${index}`} variant={variant} className="border border-line" />
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-cream">
        <div className="container-x py-14">
          <div className="flex items-end justify-between gap-6">
            <h2 className="display h3">{fa ? 'پروژه‌های مرتبط' : 'Related projects'}</h2>
            <Link to="/portfolio" className="link-underline">
              {t('common.viewAll')} <ArrowRight size={13} className="rtl:rotate-180" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {related.map((item) => (
              <Link key={item.id} to={`/portfolio/${item.slug}`} className="group">
                <ProjectVisual variant={firstVariant(item.images)} className="border border-line" />
                <h3 className="mt-3 font-display text-lg">{fa ? item.titleFa : item.title}</h3>
                <p className="text-[11px] text-stone">{item.area} m² · {item.year}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function CompareSlider({ beforeVariant, afterVariant }: { beforeVariant: string; afterVariant: string }) {
  const [position, setPosition] = useState(52);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const update = (clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(98, Math.max(2, pct)));
  };

  return (
    <div
      ref={ref}
      className="relative mt-4 aspect-[16/10] cursor-ew-resize select-none overflow-hidden border border-line"
      onPointerDown={(e) => {
        dragging.current = true;
        update(e.clientX);
      }}
      onPointerMove={(e) => {
        if (dragging.current) update(e.clientX);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerLeave={() => {
        dragging.current = false;
      }}
    >
      <div className="absolute inset-0">
        <ProjectVisual variant={beforeVariant} className="h-full w-full" />
      </div>
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${position}%` }}>
        <div className="absolute inset-0" style={{ width: `${100 / (position / 100)}%` }}>
          <ProjectVisual variant={afterVariant} className="h-full w-full" />
        </div>
      </div>
      <div className="absolute inset-y-0" style={{ left: `${position}%` }}>
        <div className="absolute inset-y-0 -ms-px w-px bg-ivory" />
        <div className="absolute top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/60 bg-ink/60 text-ivory backdrop-blur">
          <MoveHorizontal size={14} />
        </div>
      </div>
      <span className="absolute bottom-3 left-3 bg-ink/60 px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-ivory">
        Before
      </span>
      <span className="absolute bottom-3 right-3 bg-ink/60 px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-ivory">
        After
      </span>
    </div>
  );
}
