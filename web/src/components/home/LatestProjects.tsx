import { Link } from 'react-router-dom'
import type { Project } from '../../lib/types'
import { formatArea, formatPrice } from '../../lib/format'
import { ArrowLeft } from '../ui/Icons'
import Reveal from '../ui/Reveal'

function LatestCard({ project }: { project: Project }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      data-cursor="مشاهده پروژه"
      className="group flex flex-col gap-4 rounded-[20px] bg-cream p-3 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)] sm:flex-row sm:items-stretch"
      aria-label={`${project.title} — ${project.location ?? ''}`}
    >
      <div className="overflow-hidden rounded-[14px] sm:w-[42%] sm:shrink-0">
        <img
          src={project.mainImage ?? '/images/hero.jpg'}
          alt={`${project.title} — ${project.location ?? 'تهران'}`}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] h-full w-full object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
      </div>

      <div className="flex flex-1 flex-col px-2 pb-2 sm:py-2 sm:pe-3">
        <p className="text-[9.5px] tracking-[0.22em] text-clay uppercase">{project.category}</p>
        <h3 className="mt-1.5 text-[17px] font-semibold leading-7 text-walnut">{project.title}</h3>
        <p className="mt-1 text-[11.5px] text-stone">
          {project.location} <span className="mx-1 text-walnut/25">|</span> {formatArea(project.area)}
        </p>
        <p className="mt-2.5 line-clamp-2 text-[11.5px] leading-6 text-stone">
          {project.subtitle ?? project.description}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="text-[12.5px] font-medium text-walnut">{formatPrice(project.price)}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-walnut/20 px-3.5 py-1.5 text-[11px] text-walnut transition-colors duration-500 group-hover:border-walnut group-hover:bg-walnut group-hover:text-cream">
            مشاهده پروژه
            <ArrowLeft className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default function LatestProjects({ projects }: { projects: Project[] }) {
  const list = projects.slice(0, 3)

  return (
    <section
      className="relative overflow-hidden bg-walnut py-20 text-cream md:py-28"
      aria-labelledby="latest-projects-heading"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_0%,rgba(0,0,0,0.35),transparent_60%)]" />

      <div className="shell relative">
        <div className="grid gap-12 lg:grid-cols-[0.78fr_1.22fr] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className="label mb-4 text-cream/45">New — 03</p>
              <h2
                id="latest-projects-heading"
                className="display text-[clamp(32px,4.4vw,58px)] leading-[1.12] text-cream"
              >
                تازه‌ترین پروژه‌ها
              </h2>
              <p className="mt-6 max-w-[34ch] text-[13px] leading-8 text-cream/65">
                فهرستی کوتاه از خانه‌ها و اقامتگاه‌هایی که همین هفته به مجموعهٔ کدینو اضافه شده‌اند؛ هر
                کدام با بازدیدی خصوصی و پروندهٔ کامل فنی.
              </p>
              <Link to="/projects" className="btn-cream group mt-8">
                مشاهده همه پروژه‌ها
                <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" />
              </Link>
            </Reveal>

            <Reveal delay={0.12} className="mt-10 hidden lg:block">
              <div className="overflow-hidden rounded-[18px] border border-cream/10">
                <img
                  src="/images/p-facade-detail.jpg"
                  alt="جزئیات نمای سنگی و فلزی، نور کم‌زاویه بر بافت تراورتن"
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover opacity-80"
                />
              </div>
            </Reveal>
          </div>

          <div className="space-y-4 md:space-y-5">
            {list.map((project, index) => (
              <Reveal key={project.id} delay={index * 0.08}>
                <LatestCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
