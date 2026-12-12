import { Link } from 'react-router-dom'
import type { Project } from '../../lib/types'
import { formatArea } from '../../lib/format'
import { ArrowLeft } from '../ui/Icons'
import Reveal, { ImageReveal } from '../ui/Reveal'

function FeaturedProjectCard({ project }: { project: Project }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      data-cursor="مشاهده پروژه"
      className="group card-lift flex h-full flex-col overflow-hidden rounded-[22px] bg-linen"
      aria-label={`${project.title} — ${project.location ?? ''}`}
    >
      <div className="relative overflow-hidden">
        <ImageReveal
          src={project.mainImage ?? '/images/hero.jpg'}
          alt={`${project.title} — ${project.category ?? 'پروژهٔ معماری'} در ${project.location ?? 'تهران'}`}
          className="aspect-[3/4] w-full"
          imgClassName="transition-transform duration-[1.5s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-espresso/40 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        <span className="absolute top-4 right-4 rounded-full bg-linen/90 px-3 py-1 text-[10px] tracking-[0.14em] text-walnut backdrop-blur-sm">
          {project.category}
        </span>
        <span className="absolute bottom-4 left-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-cream text-walnut opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowLeft className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5 md:p-6">
        <h3 className="text-[17px] font-semibold leading-7 text-walnut md:text-[18px]">{project.title}</h3>
        <p className="mt-1 text-[11.5px] text-clay">{project.location}</p>
        <p className="mt-3 line-clamp-2 text-[12px] leading-6 text-stone">
          {project.subtitle ?? project.description}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-walnut/10 pt-4 text-[11.5px] text-stone">
          <span>{formatArea(project.area)}</span>
          <span className="flex items-center gap-1.5 font-medium text-walnut">
            جزئیات
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default function FeaturedProjects({
  projects,
  loading,
}: {
  projects: Project[]
  loading?: boolean
}) {
  const list = projects.slice(0, 4)

  return (
    <section className="light-section pb-20 md:pb-28" aria-labelledby="featured-projects-heading">
      <div className="shell">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label mb-4 text-clay">Selected — 02</p>
            <h2
              id="featured-projects-heading"
              className="display text-[clamp(30px,4.4vw,58px)] leading-[1.12] text-walnut"
            >
              پروژه‌های منتخب
            </h2>
          </div>
          <Link to="/projects" className="btn-ink group self-start md:self-auto">
            همهٔ پروژه‌ها
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" />
          </Link>
        </Reveal>

        {loading ? (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-[22px] bg-sand/70" />
            ))}
          </div>
        ) : (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {list.map((project, index) => (
              <Reveal key={project.id} delay={index * 0.06} className="h-full">
                <FeaturedProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
