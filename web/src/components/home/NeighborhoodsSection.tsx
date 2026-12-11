import { Link } from 'react-router-dom'
import type { Neighborhood } from '../../lib/types'
import { ArrowLeft, ArrowUpRight } from '../ui/Icons'
import Reveal, { ImageReveal } from '../ui/Reveal'
import { toFa } from '../../lib/format'

export default function NeighborhoodsSection({
  neighborhoods,
  loading,
}: {
  neighborhoods: Neighborhood[]
  loading?: boolean
}) {
  return (
    <section className="relative border-t border-ivory/10 py-24 md:py-32" aria-labelledby="hoods-heading">
      <div className="shell">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label mb-4">Neighborhoods — 02</p>
            <h2 id="hoods-heading" className="display text-[clamp(34px,5vw,68px)]">
              مناطق منتخب تهران
            </h2>
          </div>
          <p className="max-w-[38ch] text-[13px] leading-6 text-khaki">
            سه محلهٔ شمال تهران که در آن‌ها معماری، توپوگرافی و سبک زندگی به هم گره خورده‌اند.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3 md:gap-5">
          {loading
            ? [0, 1, 2].map((i) => (
                <div key={i} className="aspect-[3/4] animate-pulse rounded-sm bg-graphite/30" />
              ))
            : neighborhoods.map((hood, index) => (
                <Reveal key={hood.id} delay={index * 0.08}>
                  <Link
                    to={`/neighborhoods/${hood.slug}`}
                    data-cursor="مشاهده منطقه"
                    className="group relative block overflow-hidden"
                  >
                    <ImageReveal
                      src={hood.coverImage ?? '/images/n-fereshteh.jpg'}
                      alt={`${hood.name} — ${hood.tagline ?? 'منطقهٔ مسکونی لوکس تهران'}`}
                      className="aspect-[3/4] w-full"
                      imgClassName="transition-transform duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent opacity-90" />

                    <div className="absolute inset-0 flex flex-col justify-between p-6">
                      <div className="flex items-start justify-between">
                        <span className="label text-ivory/60">{toFa(`0${index + 1}`)}</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/25 text-ivory transition-all duration-500 group-hover:bg-ivory group-hover:text-obsidian">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>

                      <div>
                        <p className="font-latin text-[10px] tracking-[0.24em] text-ivory/50 uppercase">
                          {hood.nameEn}
                        </p>
                        <h3 className="mt-2 text-3xl font-medium text-ivory">{hood.name}</h3>
                        <p className="mt-2 max-w-[22ch] text-[12.5px] leading-6 text-ivory/60">
                          {hood.tagline}
                        </p>
                        <div className="mt-5 flex items-center gap-2 overflow-hidden">
                          <span className="translate-y-3 text-[11px] text-ivory/0 transition-all duration-500 group-hover:translate-y-0 group-hover:text-ivory/80">
                            ورود به منطقه
                          </span>
                          <ArrowLeft className="h-3.5 w-3.5 translate-x-2 text-ivory/0 transition-all duration-500 group-hover:translate-x-0 group-hover:text-ivory/80" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
        </div>
      </div>
    </section>
  )
}
