import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { api } from '../lib/api'
import type { Neighborhood, Project } from '../lib/types'
import { formatArea, formatPrice, paragraphs, toFa } from '../lib/format'
import Reveal, { ImageReveal } from '../components/ui/Reveal'
import ContactSection from '../components/home/ContactSection'
import { ArrowLeft } from '../components/ui/Icons'
import NotFound from './NotFound'

type Payload = { neighborhood: Neighborhood; projects: Project[] }

function Hero({ neighborhood }: { neighborhood: Neighborhood }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '16%'])

  return (
    <section ref={ref} className="relative h-[72svh] min-h-[460px] w-full overflow-hidden">
      <motion.div style={reduce ? undefined : { y }} className="absolute inset-0 scale-[1.05]">
        <img
          src={neighborhood.coverImage ?? '/images/n-fereshteh.jpg'}
          alt={`${neighborhood.name} — ${neighborhood.tagline ?? 'منطقهٔ مسکونی لوکس تهران'}`}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-obsidian/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/10 to-obsidian/70" />
      </motion.div>

      <div className="absolute inset-x-0 bottom-0">
        <div className="shell pb-10 md:pb-14">
          <p className="label mb-3">{neighborhood.nameEn}</p>
          <h1 className="display text-[clamp(46px,9vw,130px)]">{neighborhood.name}</h1>
          <p className="mt-3 text-[14px] text-beige/85">{neighborhood.tagline}</p>
        </div>
      </div>
    </section>
  )
}

export default function NeighborhoodDetail() {
  const { slug } = useParams()
  const [data, setData] = useState<Payload | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading')

  useEffect(() => {
    let active = true
    setStatus('loading')
    api
      .neighborhood(String(slug))
      .then((payload) => {
        if (!active) return
        setData(payload)
        setStatus('ready')
      })
      .catch(() => active && setStatus('missing'))
    return () => {
      active = false
    }
  }, [slug])

  if (status === 'missing') return <NotFound />
  if (status !== 'ready' || !data) {
    return (
      <div className="flex h-[70svh] items-center justify-center">
        <span className="label animate-pulse">Loading district…</span>
      </div>
    )
  }

  const { neighborhood, projects } = data
  const intro = paragraphs(neighborhood.description)

  return (
    <>
      <Hero neighborhood={neighborhood} />

      {/* intro */}
      <section className="py-20 md:py-28">
        <div className="shell grid gap-12 md:grid-cols-[1.15fr_0.85fr] md:gap-20">
          <Reveal>
            <p className="label mb-5">Atmosphere — جو محله</p>
            <div className="prose-fa max-w-[54ch] text-[14px] leading-8 text-ivory/80">
              {intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="rounded-2xl border border-ivory/12 p-6 md:p-8">
              <p className="label mb-4">Design Notes</p>
              <p className="display text-[clamp(18px,2vw,24px)] leading-[1.7] text-ivory/90">
                {neighborhood.atmosphere}
              </p>
              <ul className="mt-7 space-y-3 border-t border-ivory/10 pt-5">
                {neighborhood.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[12.5px] leading-6 text-khaki">
                    <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-beige" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* properties */}
      <section className="border-t border-ivory/10 py-20 md:py-28" aria-labelledby="hood-projects">
        <div className="shell">
          <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="label mb-4">Properties</p>
              <h2 id="hood-projects" className="display text-[clamp(28px,4.2vw,56px)]">
                پروژه‌های {neighborhood.name}
              </h2>
            </div>
            <p className="max-w-[42ch] text-[11.5px] leading-6 text-khaki/80">
              مشخصات و قیمت‌های این بخش نمونه است و برای نمایش ساختار اطلاعاتی سایت ارائه شده؛ تا زمان
              ثبت اطلاعات واقعی، مبنای معامله نیست.
            </p>
          </Reveal>

          {projects.length === 0 ? (
            <p className="mt-14 text-sm text-khaki">در این منطقه پروژه‌ای منتشر نشده است.</p>
          ) : (
            <div className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2">
              {projects.map((project, index) => {
                const completion =
                  project.year && project.year >= new Date().getFullYear() ? 'در دست اجرا' : 'تکمیل‌شده'
                return (
                  <Reveal key={project.id} delay={(index % 2) * 0.06}>
                    <article className="group">
                      <Link to={`/projects/${project.slug}`} data-cursor="مشاهده پروژه" className="block">
                        <div className="relative overflow-hidden">
                          <ImageReveal
                            src={project.mainImage ?? '/images/hero.jpg'}
                            alt={`${project.title} — ${project.propertyType ?? 'ملک مسکونی'} در ${neighborhood.name}`}
                            className="aspect-[4/3] w-full"
                            imgClassName="transition-transform duration-[1.4s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                          />
                          <span className="absolute right-4 top-4 rounded-full bg-obsidian/70 px-2.5 py-1 text-[10px] tracking-wide text-ivory/80 backdrop-blur-sm">
                            نمونه
                          </span>
                        </div>
                      </Link>

                      <div className="mt-5 flex items-start justify-between gap-4 border-b border-ivory/10 pb-4">
                        <div>
                          <h3 className="text-lg font-medium text-ivory">
                            <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                          </h3>
                          <p className="mt-1 text-[11.5px] text-khaki">{project.location}</p>
                        </div>
                        <p className="shrink-0 text-[12.5px] text-ivory/85">{formatPrice(project.price)}</p>
                      </div>

                      <dl className="mt-4 grid grid-cols-3 gap-3 text-[11px]">
                        {[
                          ['مساحت', formatArea(project.area)],
                          ['اتاق خواب', toFa(project.bedrooms)],
                          ['وضعیت', completion],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <dt className="text-khaki/70">{label}</dt>
                            <dd className="mt-1 text-ivory/85">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </article>
                  </Reveal>
                )
              })}
            </div>
          )}

          <Reveal className="mt-14 flex flex-wrap items-center gap-4 border-t border-ivory/10 pt-8">
            <Link to={`/contact`} className="btn-line group">
              درخواست بازدید در {neighborhood.name}
              <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-1" />
            </Link>
            <Link to="/neighborhoods" className="text-[12px] text-khaki underline-offset-4 hover:text-ivory hover:underline">
              بازگشت به همهٔ مناطق
            </Link>
          </Reveal>
        </div>
      </section>

      <ContactSection defaultNeighborhood={neighborhood.slug} />
    </>
  )
}
