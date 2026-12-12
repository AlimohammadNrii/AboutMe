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
    <section className="light-section py-20 md:py-28" aria-labelledby="hoods-heading">
      <div className="shell">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label mb-4 text-clay">Neighborhoods — 04</p>
            <h2
              id="hoods-heading"
              className="display text-[clamp(30px,4.4vw,58px)] leading-[1.12] text-walnut"
            >
              زندگی در بهترین مناطق تهران
            </h2>
          </div>
          <p className="max-w-[38ch] text-[13px] leading-7 text-stone">
            سه محلهٔ شمال تهران که در آن‌ها معماری، توپوگرافی و سبک زندگی به یک زبان مشترک رسیده‌اند.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 md:mt-14 md:grid-cols-3 md:gap-6">
          {loading
            ? [0, 1, 2].map((i) => (
                <div key={i} className="aspect-[4/5] animate-pulse rounded-[22px] bg-sand/70" />
              ))
            : neighborhoods.map((hood, index) => (
                <Reveal key={hood.id} delay={index * 0.08} className="h-full">
                  <Link
                    to={`/neighborhoods/${hood.slug}`}
                    data-cursor="مشاهده منطقه"
                    className="group card-lift flex h-full flex-col overflow-hidden rounded-[22px] bg-linen"
                  >
                    <div className="relative overflow-hidden">
                      <ImageReveal
                        src={hood.coverImage ?? '/images/n-fereshteh.jpg'}
                        alt={`${hood.name} — ${hood.tagline ?? 'منطقهٔ مسکونی لوکس تهران'}`}
                        className="aspect-[4/5] w-full"
                        imgClassName="transition-transform duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-espresso/35 via-transparent to-transparent opacity-60 transition-opacity duration-700 group-hover:opacity-90" />
                      <span className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-linen/85 text-walnut backdrop-blur-sm transition-transform duration-500 group-hover:-translate-y-0.5">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <p className="font-latin text-[9.5px] tracking-[0.26em] text-cream/70 uppercase">
                          {hood.nameEn}
                        </p>
                        <h3 className="mt-1 text-[26px] font-semibold text-cream">{hood.name}</h3>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-[12.5px] leading-7 text-stone">{hood.tagline}</p>
                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-walnut/10 pt-4">
                        <span className="text-[11.5px] text-clay">
                          {hood.projectCount && hood.projectCount > 0
                            ? `${toFa(hood.projectCount)} پروژهٔ فعال`
                            : 'پروژه‌ها به‌زودی'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-walnut">
                          مشاهدهٔ منطقه
                          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" />
                        </span>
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
