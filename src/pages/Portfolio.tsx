import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useI18n } from '../lib/i18n';
import { useContent } from '../lib/useFetch';
import { ProjectVisual } from '../components/site/visuals';
import { Reveal, cx } from '../components/ui/primitives';
import { DESIGN_STYLES, styleLabel } from '../data/rooms';
import { firstVariant } from '../lib/format';

const CATEGORY_FA: Record<string, string> = {
  Apartment: 'آپارتمان',
  Villa: 'ویلا',
  Kitchen: 'آشپزخانه',
  Bathroom: 'سرویس بهداشتی',
  Office: 'اداری',
  Landscape: 'محوطه',
  'Studio apartment': 'آپارتمان استودیویی',
  Penthouse: 'پنت‌هاوس',
  Townhouse: 'خانه شهری',
  'Residential house': 'خانه مسکونی',
};

export default function Portfolio() {
  const { fa, t } = useI18n();
  const { data } = useContent();
  const [params, setParams] = useSearchParams();
  const style = params.get('style') ?? 'ALL';
  const category = params.get('category') ?? 'ALL';
  const [propertyType, setPropertyType] = useState('ALL');

  const projects = data?.portfolio ?? [];
  const categories = useMemo(() => Array.from(new Set(projects.map((p) => p.category))), [projects]);
  const propertyTypes = useMemo(() => Array.from(new Set(projects.map((p) => p.propertyType))), [projects]);

  const filtered = projects.filter(
    (p) =>
      (style === 'ALL' || p.style === style) &&
      (category === 'ALL' || p.category === category) &&
      (propertyType === 'ALL' || p.propertyType === propertyType),
  );

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'ALL') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  return (
    <div>
      <section className="border-b border-line">
        <div className="container-x py-14 lg:py-20">
          <p className="eyebrow">{t('nav.portfolio')}</p>
          <h1 className="display h1 mt-5 max-w-3xl">
            {fa ? (
              <>
                پروژه‌هایی که <span className="text-charcoal/45">اندازه‌گیری شده‌اند.</span>
              </>
            ) : (
              <>
                Projects that were <span className="text-charcoal/45">measured, not guessed.</span>
              </>
            )}
          </h1>
          <p className="lede mt-6 max-w-2xl">
            {fa
              ? 'هر پروژه با پلان دقیق، فهرست متریال و مبلمان واقعی مستند شده است. فیلترها را ببینید یا مستقیماً وارد پروژه شوید.'
              : 'Each project is documented with a precise plan, a material list and real furniture. Filter below or open a project directly.'}
          </p>
        </div>
      </section>

      <section className="container-x py-10">
        <div className="flex flex-col gap-5 border-b border-line pb-6">
          <FilterRow
            label={fa ? 'سبک' : 'Style'}
            value={style}
            options={[{ key: 'ALL', label: t('common.all') }, ...DESIGN_STYLES.map((s) => ({ key: s.key, label: fa ? s.fa : s.en }))]}
            onChange={(v) => setParam('style', v)}
          />
          <FilterRow
            label={fa ? 'نوع فضا' : 'Space'}
            value={category}
            options={[
              { key: 'ALL', label: t('common.all') },
              ...categories.map((c) => ({ key: c, label: fa ? CATEGORY_FA[c] ?? c : c })),
            ]}
            onChange={(v) => setParam('category', v)}
          />
          <FilterRow
            label={fa ? 'نوع ملک' : 'Property'}
            value={propertyType}
            options={[
              { key: 'ALL', label: t('common.all') },
              ...propertyTypes.map((c) => ({ key: c, label: fa ? CATEGORY_FA[c] ?? c : c })),
            ]}
            onChange={setPropertyType}
          />
        </div>

        <div className="mt-4 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-stone">
          <span>
            {filtered.length} {fa ? 'پروژه' : 'projects'}
          </span>
          {(style !== 'ALL' || category !== 'ALL' || propertyType !== 'ALL') && (
            <button
              onClick={() => {
                setParams({}, { replace: true });
                setPropertyType('ALL');
              }}
              className="hover:text-charcoal"
            >
              {fa ? 'پاک کردن فیلترها' : 'Clear filters'}
            </button>
          )}
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {filtered.map((project, i) => (
            <Reveal key={project.id} delay={i * 0.05}>
              <Link to={`/portfolio/${project.slug}`} className="group block">
                <ProjectVisual
                  variant={firstVariant(project.images)}
                  className="border border-line transition-colors group-hover:border-charcoal/25"
                  ratio={i % 3 === 0 ? 'landscape' : 'landscape'}
                />
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl">{fa ? project.titleFa : project.title}</h2>
                    <p className="mt-1 text-[12px] text-charcoal/60">{fa ? project.subtitleFa : project.subtitle}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="chip">{styleLabel(project.style, fa)}</span>
                      <span className="chip">{project.propertyType}</span>
                      <span className="chip">
                        {project.area} m²
                      </span>
                    </div>
                  </div>
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-stone">{project.year}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {!filtered.length && (
          <p className="py-16 text-center text-sm text-stone">
            {fa ? 'پروژه‌ای با این فیلترها پیدا نشد.' : 'No projects match these filters.'}
          </p>
        )}
      </section>
    </div>
  );
}

function FilterRow({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { key: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
      <span className="w-20 shrink-0 text-[10px] uppercase tracking-[0.18em] text-stone">{label}</span>
      <div className="no-scrollbar flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.key}
            onClick={() => onChange(option.key)}
            className={cx('chip', value === option.key && 'chip-active')}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
