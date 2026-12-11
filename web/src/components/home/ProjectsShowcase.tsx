import { Link } from 'react-router-dom'
import type { Project } from '../../lib/types'
import { formatArea, toFa } from '../../lib/format'
import { ArrowLeft } from '../ui/Icons'
import Reveal, { ImageReveal } from '../ui/Reveal'
import { cn } from '../../lib/cn'

type Props = { projects: Project[]; loading?: boolean }

export function ProjectCard({
  project,
  index,
  large = false,
}: {
  project: Project
  index: number
  large?: boolean
}) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      data-cursor="مشاهده پروژه"
      className="group block"
      aria-label={`${project.title} — ${project.location ?? ''}`}
    >
      <div className="relative overflow-hidden">
        <ImageReveal
          src={project.mainImage ?? '/images/hero.jpg'}
          alt={`${project.title} — ${project.category ?? 'پروژهٔ معماری'} در ${project.location ?? 'تهران'}`}
          className={cn('w-full', large ? 'aspect-[16/10]' : 'aspect-[4/5]')}
          imgClassName="transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent opacity-70 transition-opacity duration-700 group-hover:opacity-90" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
          <span className="label text-ivory/70">{String(index + 1).padStart(2, '0')}</span>
          {project.status === 'draft' && (
            <span className="rounded-full bg-ivory/15 px-2 py-0.5 text-[10px] text-ivory">پیش‌نویس</span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
          <div>
            <p className="text-[10px] tracking-[0.2em] text-ivory/50">{project.category}</p>
            <h3 className="mt-1.5 text-xl font-medium text-ivory md:text-2xl">{project.title}</h3>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-all duration-500 group-hover:bg-ivory group-hover:text-obsidian">
            <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-0.5" />
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-ivory/10 pt-3 text-[11.5px] text-khaki">
        <span>{project.location}</span>
        <span className="flex items-center gap-3">
          <span>{formatArea(project.area)}</span>
          <span className="h-3 w-px bg-ivory/15" />
          <span>{toFa(project.year)}</span>
        </span>
      </div>
    </Link>
  )
}

export default function ProjectsShowcase({ projects, loading }: Props) {
  const list = projects.slice(0, 5)

  return (
    <section className="relative py-24 md:py-32" aria-labelledby="projects-heading">
      <div className="shell">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label mb-4">Selected Works — 01</p>
            <h2 id="projects-heading" className="display max-w-[16ch] text-[clamp(34px,5vw,68px)]">
              پروژه‌های منتخب
            </h2>
          </div>
          <div className="flex items-center gap-6">
            <p className="hidden max-w-[30ch] text-[13px] leading-6 text-khaki md:block">
              مجموعه‌ای از خانه‌ها و اقامتگاه‌هایی که در آن‌ها، نسبت، نور و مصالح به یک زبان مشترک رسیده‌اند.
            </p>
            <Link to="/projects" className="btn-line group shrink-0">
              همهٔ پروژه‌ها
              <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-1" />
            </Link>
          </div>
        </Reveal>

        {loading ? (
          <div className="mt-16 grid gap-6 md:grid-cols-2">
            <div className="aspect-[16/10] w-full animate-pulse rounded-sm bg-graphite/40" />
            <div className="aspect-[4/5] w-full animate-pulse rounded-sm bg-graphite/30" />
          </div>
        ) : (
          <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-12 md:gap-y-20">
            {list[0] && (
              <Reveal className="md:col-span-12">
                <ProjectCard project={list[0]} index={0} large />
              </Reveal>
            )}

            {list[1] && (
              <Reveal className="md:col-span-7 md:col-start-6" delay={0.05}>
                <ProjectCard project={list[1]} index={1} />
              </Reveal>
            )}

            {list[2] && (
              <Reveal className="md:col-span-5 md:col-start-1 md:-mt-24">
                <ProjectCard project={list[2]} index={2} />
              </Reveal>
            )}

            {list[3] && (
              <Reveal className="md:col-span-6 md:col-start-1">
                <ProjectCard project={list[3]} index={3} />
              </Reveal>
            )}

            {list[4] && (
              <Reveal className="md:col-span-5 md:col-start-8 md:mt-20">
                <ProjectCard project={list[4]} index={4} />
              </Reveal>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
