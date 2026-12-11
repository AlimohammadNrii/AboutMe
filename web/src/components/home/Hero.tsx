import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import type { Project } from '../../lib/types'
import { formatArea, toFa } from '../../lib/format'
import { ArrowLeft, SocialIcons } from '../ui/Icons'

const HOTSPOTS = [
  {
    x: '64%',
    y: '50%',
    title: 'پنجره‌های پانورامیک',
    text: 'شیشهٔ سه‌جداره با قاب باریک؛ قاب کامل دامنه.',
  },
  {
    x: '79%',
    y: '64%',
    title: 'بام معلق',
    text: 'دال بتنی کنسول‌شده؛ سایه‌انداز تابستان.',
  },
  {
    x: '33%',
    y: '70%',
    title: 'سنگ تراورتن',
    text: 'تراورتن گرم با برش کتابی و درزهای نامرئی.',
  },
]

const PRINCIPLES = ['مینیمالیسم', 'اصالت مصالح', 'خلوت و سکوت']

export default function Hero({ project }: { project?: Project }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })

  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])
  const wordY = useTransform(scrollYProgress, [0, 1], ['0%', '-32%'])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  const meta = {
    title: project?.title ?? 'اقامتگاه فرشته',
    location: project?.location ?? 'فرشته، تهران',
    area: project?.area ?? 420,
    year: project?.year ?? 2026,
    category: project?.category ?? 'مسکونی لوکس',
    href: project ? `/projects/${project.slug}` : '/projects',
  }

  return (
    <section
      ref={ref}
      className="relative h-[100svh] min-h-[600px] w-full overflow-hidden bg-obsidian"
      aria-label="معرفی کدینو"
    >
      {/* background plate */}
      <motion.div style={reduce ? undefined : { y: imageY }} className="absolute inset-0 z-0 scale-[1.06]">
        <img
          src="/images/hero.jpg"
          alt="ویلای مینیمال بتنی و شیشه‌ای در دامنه‌های تهران، با نور گرم داخلی در گرگ‌ومیش"
          className="h-full w-full object-cover object-center"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-obsidian/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/85 via-obsidian/10 to-obsidian" />
        <div className="absolute inset-0 bg-gradient-to-l from-obsidian/70 via-transparent to-transparent" />
      </motion.div>

      {/* oversized wordmark */}
      <motion.div
        style={reduce ? undefined : { y: wordY }}
        className="pointer-events-none absolute inset-x-0 top-[22%] z-20 flex justify-center md:top-[20%]"
      >
        <h1
          className="hero-word select-none text-center"
          style={{ fontSize: 'clamp(84px, 24.5vw, 430px)' }}
        >
          KODINO
        </h1>
      </motion.div>

      {/* foreground slice — makes the building overlap the wordmark */}
      <motion.div
        style={reduce ? undefined : { y: imageY }}
        aria-hidden="true"
        className="hero-cut pointer-events-none absolute inset-0 z-30 scale-[1.06]"
      >
        <img
          src="/images/hero.jpg"
          alt=""
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-obsidian/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/85 via-obsidian/10 to-obsidian" />
        <div className="absolute inset-0 bg-gradient-to-l from-obsidian/70 via-transparent to-transparent" />
      </motion.div>

      {/* editorial layer */}
      <motion.div style={reduce ? undefined : { opacity: contentOpacity }} className="absolute inset-0 z-40">
        {/* top meta */}
        <div className="shell absolute inset-x-0 top-[86px] flex items-start justify-between md:top-[112px]">
          <div className="label flex flex-col gap-1 text-ivory/70">
            <span className="text-[10px] tracking-[0.3em]">KODINO / استودیو معماری</span>
            <span className="hidden text-[10px] text-khaki/80 md:block">تهران، ایران</span>
          </div>
          <div className="flex flex-col items-end gap-1 text-end">
            <span className="label text-ivory/70">{toFa(2026)}</span>
            <span className="text-[11px] text-khaki">معماری با معنا</span>
          </div>
        </div>

        {/* principles */}
        <div className="absolute right-4 top-1/2 z-40 hidden -translate-y-1/2 flex-col gap-3 md:right-6 md:flex lg:right-10">
          {PRINCIPLES.map((item) => (
            <span key={item} className="flex items-center gap-2 text-[11px] text-ivory/65">
              <span className="h-px w-4 bg-ivory/40" />
              {item}
            </span>
          ))}
        </div>

        {/* italic word */}
        <div className="absolute bottom-[26%] left-[6%] z-40 md:bottom-[30%] md:left-[7%]">
          <span
            className="italic-script text-ivory"
            style={{ fontSize: 'clamp(30px, 5.4vw, 86px)' }}
          >
            Architecture
          </span>
          <span className="mt-1 block h-px w-full max-w-[220px] bg-ivory/25" />
        </div>

        {/* project card — desktop */}
        <Link
          to={meta.href}
          data-cursor="مشاهده پروژه"
          className="group absolute bottom-[27%] left-6 z-40 hidden w-[288px] rounded-2xl glass p-5 transition-colors duration-500 hover:border-ivory/30 md:block lg:left-10"
        >
          <div className="flex items-center justify-between border-b border-ivory/10 pb-3">
            <span className="label text-ivory/60">Project</span>
            <span className="text-[10px] text-khaki">{meta.category}</span>
          </div>
          <dl className="mt-3 space-y-1.5 text-[12px]">
            {[
              ['پروژه', meta.title],
              ['موقعیت', meta.location],
              ['مساحت', formatArea(meta.area)],
              ['سال', toFa(meta.year)],
            ].map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-3">
                <dt className="text-khaki">{label}</dt>
                <dd className="text-ivory/90">{value}</dd>
              </div>
            ))}
          </dl>
          <span className="mt-4 flex items-center gap-2 text-[11px] text-ivory/60 transition-colors duration-500 group-hover:text-ivory">
            مشاهدهٔ پروژه
            <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" />
          </span>
        </Link>

        {/* project card — mobile */}
        <Link
          to={meta.href}
          className="absolute inset-x-4 bottom-[19%] z-40 rounded-xl glass px-4 py-3 md:hidden"
        >
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-ivory/90">{meta.title}</span>
            <span className="text-khaki">{meta.location}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-khaki">
            <span>{formatArea(meta.area)}</span>
            <span>{toFa(meta.year)}</span>
            <span>{meta.category}</span>
          </div>
        </Link>

        {/* hotspots */}
        {HOTSPOTS.map((spot) => (
          <div
            key={spot.title}
            className="group absolute z-40 hidden md:block"
            style={{ left: spot.x, top: spot.y }}
          >
            <button
              type="button"
              className="relative flex h-7 w-7 items-center justify-center"
              aria-label={`${spot.title} — ${spot.text}`}
            >
              <span className="absolute h-6 w-6 animate-pulse rounded-full border border-ivory/30" />
              <span className="h-1.5 w-1.5 rounded-full bg-ivory shadow-[0_0_10px_rgba(241,233,224,0.8)]" />
            </button>
            <div className="pointer-events-none absolute right-8 top-1/2 w-52 -translate-y-1/2 rounded-lg glass px-3.5 py-3 opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus-within:opacity-100">
              <p className="text-[11px] text-ivory">{spot.title}</p>
              <p className="mt-1 text-[10.5px] leading-5 text-khaki">{spot.text}</p>
            </div>
          </div>
        ))}

        {/* bottom editorial */}
        <div className="absolute inset-x-0 bottom-0">
          <div className="shell pb-4 md:pb-6">
            <div className="grid gap-4 border-t border-ivory/15 pt-4 md:grid-cols-[1fr_1fr_auto] md:items-end md:gap-10 md:pt-5">
              <p className="hidden max-w-[36ch] text-[12.5px] leading-6 text-ivory/60 md:block">
                معماری، سکوتِ ساخته‌شده است. ما فضاهایی می‌سازیم که در آن نور و مصالح به‌جای کلمات سخن
                می‌گویند.
              </p>
              <p className="hidden max-w-[36ch] text-[12.5px] leading-6 text-ivory/60 md:block">
                از دامنه‌های شمال تهران تا قلب الهیه، هر پروژهٔ کدینو با نسبت‌های دقیق و جزئیاتی آغاز
                می‌شود که تنها در سکوت دیده می‌شوند.
              </p>
              <div className="flex items-center justify-between gap-6 md:justify-end">
                <SocialIcons />
                <div className="hidden items-center gap-2 md:flex">
                  <span className="label">Scroll</span>
                  <span className="relative block h-9 w-px overflow-hidden bg-ivory/20">
                    <motion.span
                      className="absolute inset-x-0 top-0 block h-3 bg-ivory/70"
                      animate={reduce ? undefined : { y: ['-100%', '300%'] }}
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
