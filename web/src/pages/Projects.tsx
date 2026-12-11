import { useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import type { Neighborhood, Project } from '../lib/types'
import PageHeader from '../components/ui/PageHeader'
import { ProjectCard } from '../components/home/ProjectsShowcase'
import Reveal from '../components/ui/Reveal'
import { cn } from '../lib/cn'
import { toFa } from '../lib/format'

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([])
  const [filter, setFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([api.projects(), api.neighborhoods()])
      .then(([projectList, hoodList]) => {
        if (!active) return
        setProjects(projectList)
        setNeighborhoods(hoodList)
      })
      .catch(() => undefined)
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const visible = useMemo(
    () => (filter === 'all' ? projects : projects.filter((project) => project.neighborhood === filter)),
    [projects, filter]
  )

  const filters = [{ slug: 'all', name: 'همه' }, ...neighborhoods.map((n) => ({ slug: n.slug, name: n.name }))]

  return (
    <>
      <PageHeader
        label="Portfolio"
        title="پروژه‌ها"
        description="مجموعه‌ای از خانه‌ها، پنت‌هاوس‌ها و بازسازی‌هایی که در استودیو کدینو طراحی و اجرا شده‌اند."
      />

      <section className="py-12 md:py-16">
        <div className="shell">
          <div className="flex flex-wrap items-center gap-2 border-b border-ivory/10 pb-6">
            {filters.map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => setFilter(item.slug)}
                aria-pressed={filter === item.slug}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-[12px] transition-all duration-500',
                  filter === item.slug
                    ? 'border-ivory bg-ivory text-obsidian'
                    : 'border-ivory/15 text-ivory/60 hover:border-ivory/35 hover:text-ivory'
                )}
              >
                {item.name}
              </button>
            ))}
            <span className="ms-auto text-[11px] text-khaki">{toFa(visible.length)} پروژه</span>
          </div>

          {loading ? (
            <div className="mt-12 grid gap-8 md:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="aspect-[4/5] animate-pulse bg-graphite/30" />
              ))}
            </div>
          ) : (
            <div className="mt-12 grid gap-x-8 gap-y-16 md:grid-cols-2">
              {visible.map((project, index) => (
                <Reveal key={project.id} delay={(index % 2) * 0.06} className={index % 3 === 1 ? 'md:mt-16' : ''}>
                  <ProjectCard project={project} index={index} />
                </Reveal>
              ))}
            </div>
          )}

          {!loading && visible.length === 0 && (
            <p className="mt-16 text-center text-sm text-khaki">در این منطقه پروژه‌ای ثبت نشده است.</p>
          )}
        </div>
      </section>
    </>
  )
}
