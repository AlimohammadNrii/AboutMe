import { useI18n } from '../lib/i18n';
import { ButtonLink, Reveal, SectionHeading } from '../components/ui/primitives';
import { ProjectVisual } from '../components/site/visuals';
import { PROCESS, STATS, TEAM } from '../data/site';

export default function About() {
  const { t, fa } = useI18n();

  return (
    <div>
      <section className="border-b border-line">
        <div className="container-x grid gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div>
            <p className="eyebrow">{fa ? 'درباره استودیو' : 'About the studio'}</p>
            <h1 className="display h1 mt-5">
              {fa ? (
                <>
                  ما فضا را اندازه می‌گیریم،
                  <br />
                  <span className="text-charcoal/45">سپس زندگی را در آن می‌چینیم.</span>
                </>
              ) : (
                <>
                  We measure the space,
                  <br />
                  <span className="text-charcoal/45">then arrange a life inside it.</span>
                </>
              )}
            </h1>
            <p className="lede mt-7 max-w-xl">
              {fa
                ? 'استودیو طراحی نوری در سال ۲۰۱۱ با یک باور ساده آغاز شد: طراحی داخلی باید قابل اندازه‌گیری باشد. هر تصمیم ما با یک عدد شروع می‌شود — عرض راهرو، ارتفاع پیشخوان، فاصله تلویزیون — و با یک حس تمام می‌شود.'
                : 'Nouri Design Studio began in 2011 with one simple belief: interior design should be measurable. Every decision starts with a number — corridor width, counter height, television distance — and ends with a feeling.'}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink to="/portfolio">{t('common.exploreProjects')}</ButtonLink>
              <ButtonLink to="/contact" variant="ghost">
                {t('common.bookConsultation')}
              </ButtonLink>
            </div>
          </div>
          <ProjectVisual variant="villa" ratio="portrait" className="border border-line" />
        </div>
      </section>

      <section className="container-x grid gap-10 py-14 md:grid-cols-3 lg:py-20">
        {[
          {
            title: fa ? 'چشم‌انداز' : 'Vision',
            body: fa
              ? 'هر کسی، بدون دانش فنی، بتواند خانه‌اش را دقیق و واقعی ببیند و بسازد.'
              : 'Anyone, without technical training, can see and shape their home precisely and truthfully.',
          },
          {
            title: fa ? 'مأموریت' : 'Mission',
            body: fa
              ? 'ترکیب معماری داخلی حرفه‌ای با ابزاری که همان دقت را به دست مشتری می‌دهد.'
              : 'Combine professional interior architecture with a tool that hands the same precision to the client.',
          },
          {
            title: fa ? 'فلسفه طراحی' : 'Design philosophy',
            body: fa
              ? 'متریال صادق، نور لایه‌ای، ابعاد درست. زیبایی نتیجه دقت است، نه تزئین.'
              : 'Honest material, layered light, correct dimensions. Beauty is the result of precision, not decoration.',
          },
        ].map((item, i) => (
          <Reveal key={item.title} delay={i * 0.08}>
            <div className="border-t border-charcoal/20 pt-5">
              <h2 className="font-display text-2xl">{item.title}</h2>
              <p className="mt-3 text-[14px] leading-relaxed text-charcoal/65">{item.body}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="border-y border-line bg-cream">
        <div className="container-x py-14 lg:py-20">
          <SectionHeading
            eyebrow={fa ? 'تیم' : 'The team'}
            title={fa ? 'معماران و طراحان داخلی' : 'Architects and interior designers'}
            body={
              fa
                ? 'یک تیم کوچک و ثابت، تا هر پروژه از ابتدا تا انتها یک زبان طراحی داشته باشد.'
                : 'A small, permanent team, so every project keeps one design language from start to finish.'
            }
          />
          <div className="mt-10 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map((member) => (
              <div key={member.name} className="flex items-center gap-4 bg-cream p-6">
                <span className="flex h-14 w-14 items-center justify-center border border-charcoal/15 font-display text-lg text-charcoal/70">
                  {member.initials}
                </span>
                <div>
                  <p className="font-display text-lg">{fa ? member.nameFa : member.name}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-stone">
                    {fa ? member.roleFa : member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-14 lg:py-20">
        <SectionHeading eyebrow={fa ? 'روند کار' : 'How we work'} title={fa ? 'پنج مرحله، یک استاندارد' : 'Five stages, one standard'} />
        <div className="mt-10 grid gap-8 md:grid-cols-5">
          {PROCESS.map((step, i) => (
            <Reveal key={step.step} delay={i * 0.05}>
              <div className="border-t border-charcoal/20 pt-5">
                <span className="font-display text-3xl font-light text-charcoal/25">{step.step}</span>
                <h3 className="mt-3 font-display text-lg">{fa ? step.fa : step.en}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-charcoal/60">{fa ? step.textFa : step.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-charcoal text-ivory">
        <div className="container-x grid gap-8 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.en}>
              <p className="font-display text-4xl font-light">{s.value}</p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-ivory/50">{fa ? s.fa : s.en}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
