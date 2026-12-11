import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { api } from '../lib/api'
import type { Project } from '../lib/types'
import { formatArea, formatPrice, paragraphs, toFa } from '../lib/format'
import Reveal, { ImageReveal } from '../components/ui/Reveal'
import ContactSection from '../components/home/ContactSection'
import { ArrowLeft } from '../components/ui/Icons'
import { ProjectCard } from '../components/home/ProjectsShowcase'
import NotFound from './NotFound'

type Payload = { project: Project; related: Project[] }

function Cover({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const opacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.2])

  return (
    <section ref={ref} className="relative h-[88svh] min-h-[520px] w-full overflow-hidden">
      <motion.div style={reduce ? undefined : { y }} className="absolute inset-0 scale-[1.05]">
        <img
          src={project.mainImage ?? '/images/hero.jpg'}
          alt={`${project.title} — ${project.category ?? 'پروژهٔ معماری'} در ${project.location ?? 'تهران'}`}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-obsidian/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-obsidian/60" />
      </motion.div>

      <motion.div style={reduce ? undefined : { opacity }} className="absolute inset-x-0 bottom-0">
        <div className="shell pb-12 md:pb-16">
          <p className="label mb-4">{project.category}</p>
          <h1 className="display text-[clamp(38px,7.5vw,104px)]">{project.title}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2 text-[12.5px] text-ivory/70">
            {project.subtitle && <span>{project.subtitle}</span>}
            <span className="flex items-center gap-2">
              <span className="h-px w-5 bg-ivory/40" />
              {project.location}
            </span>
            <span>{toFa(project.year)}</span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default function ProjectDetail() {
  const { slug } = useParams()
  const [data, setData] = useState<Payload | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading')

  useEffect(() => {
    let active = true
    setStatus('loading')
    api
      .project(String(slug))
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
  if (status === 'loading' || !data) {
    return (
      <div className="flex h-[80svh] items-center justify-center">
        <span className="label animate-pulse">Loading project…</span>
      </div>
    )
  }

  const { project, related } = data
  const gallery = project.gallery.filter(Boolean).slice(0, 4)
  const specs = Object.entries(project.specs ?? {})
  const completion = project.year && project.year >= new Date().getFullYear() ? 'در دست اجرا' : 'تکمیل‌شده'

  return (
    <>
      <Cover project={project} />

      {/* meta strip */}
      <section className="border-y border-ivory/10">
        <div className="shell grid grid-cols-2 divide-x divide-ivory/10 md:grid-cols-4 md:divide-x-reverse">
          {[
            ['موقعیت', project.location ?? '—'],
            ['مساحت', formatArea(project.area)],
            ['سال', toFa(project.year)],
            ['قیمت', formatPrice(project.price)],
          ].map(([label, value]) => (
            <div key={label} className="px-1 py-6 md:px-6 md:py-8">
              <p className="label mb-2">{label}</p>
              <p className="text-[14px] text-ivory/85">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* concept */}
      {project.concept && (
        <section className="py-20 md:py-28">
          <div className="shell grid gap-10 md:grid-cols-[0.6fr_1.4fr] md:gap-16">
            <Reveal>
              <p className="label">Concept — ایدهٔ معماری</p>
            </Reveal>
            <Reveal delay={0.05}>
              <p className="display max-w-[30ch] text-[clamp(22px,2.9vw,38px)] leading-[1.55] text-ivory/90">
                {project.concept}
              </p>
            </Reveal>
          </div>
        </section>
      )}

      {/* gallery */}
      {gallery.length > 0 && (
        <section className="pb-20 md:pb-28">
          <div className="shell grid gap-4 md:grid-cols-12 md:gap-5">
            {gallery.map((src, index) => (
              <Reveal
                key={`${src}-${index}`}
                delay={index * 0.05}
                className={
                  index === 0
                    ? 'md:col-span-8'
                    : index === 1
                      ? 'md:col-span-4'
                      : index === 2
                        ? 'md:col-span-5'
                        : 'md:col-span-7'
                }
              >
                <ImageReveal
                  src={src}
                  alt={`${project.title} — تصویر ${index + 1} از گالری پروژه`}
                  className={index === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]'}
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* specs + features */}
      <section className="border-t border-ivory/10 py-20 md:py-28">
        <div className="shell grid gap-14 md:grid-cols-2 md:gap-20">
          <div>
            <Reveal>
              <p className="label mb-6">Technical — مشخصات فنی</p>
            </Reveal>
            <dl className="border-t border-ivory/10">
              {specs.map(([key, value]) => (
                <Reveal key={key}>
                  <div className="flex items-baseline justify-between gap-6 border-b border-ivory/10 py-3.5">
                    <dt className="text-[12.5px] text-khaki">{key}</dt>
                    <dd className="text-[13px] text-ivory/85">{value}</dd>
                  </div>
                </Reveal>
              ))}
              <div className="flex items-baseline justify-between gap-6 border-b border-ivory/10 py-3.5">
                <dt className="text-[12.5px] text-khaki">وضعیت</dt>
                <dd className="text-[13px] text-ivory/85">{completion}</dd>
              </div>
            </dl>
          </div>

          <div>
            <Reveal>
              <p className="label mb-6">Features — امکانات</p>
            </Reveal>
            <ul className="grid gap-3 sm:grid-cols-2">
              {project.features.map((feature) => (
                <Reveal key={feature}>
                  <li className="flex items-start gap-3 text-[13px] leading-6 text-ivory/80">
                    <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-beige" />
                    {feature}
                  </li>
                </Reveal>
              ))}
            </ul>
            <Reveal className="mt-10 grid grid-cols-3 gap-4 border-t border-ivory/10 pt-6">
              {[
                ['اتاق خواب', toFa(project.bedrooms)],
                ['سرویس', toFa(project.bathrooms)],
                ['نوع', project.propertyType ?? '—'],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="label mb-1">{label}</p>
                  <p className="text-[14px] text-ivory/85">{value}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* description */}
      {project.description && (
        <section className="pb-20 md:pb-28">
          <div className="shell grid gap-10 md:grid-cols-[0.6fr_1.4fr] md:gap-16">
            <Reveal>
              <p className="label">Description — دربارهٔ پروژه</p>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="prose-fa max-w-[62ch] text-[14px] leading-8 text-khaki">
                {paragraphs(project.description).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <Link to="/contact" className="btn-line group mt-9">
                درخواست بازدید خصوصی
                <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-1" />
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* related */}
      {related.length > 0 && (
        <section className="border-t border-ivory/10 py-20 md:py-28">
          <div className="shell">
            <Reveal className="flex items-end justify-between">
              <div>
                <p className="label mb-4">Related</p>
                <h2 className="display text-[clamp(28px,4vw,52px)]">پروژه‌های مرتبط</h2>
              </div>
              <Link to="/projects" className="btn-line group hidden md:inline-flex">
                همهٔ پروژه‌ها
                <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-1" />
              </Link>
            </Reveal>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.06}>
                  <ProjectCard project={item} index={index} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <ContactSection defaultProject={project.slug} />
    </>
  )
}
