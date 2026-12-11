import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { Neighborhood } from '../lib/types'
import PageHeader from '../components/ui/PageHeader'
import Reveal, { ImageReveal } from '../components/ui/Reveal'
import { ArrowLeft } from '../components/ui/Icons'
import { toFa } from '../lib/format'

export default function Neighborhoods() {
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    api
      .neighborhoods()
      .then((list) => active && setNeighborhoods(list))
      .catch(() => undefined)
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <PageHeader
        label="Neighborhoods"
        title="مناطق منتخب تهران"
        description="فرشته، زعفرانیه و الهیه؛ سه محله با سه شخصیت متفاوت. هر منطقه، یک صفحهٔ اختصاصی با پروژه‌ها و جزئیات خود دارد."
      />

      <div className="py-12 md:py-20">
        {loading
          ? [0, 1, 2].map((i) => (
              <div key={i} className="shell py-8">
                <div className="aspect-[16/9] animate-pulse bg-graphite/30" />
              </div>
            ))
          : neighborhoods.map((hood, index) => (
              <section key={hood.id} className="shell py-8 md:py-12">
                <Reveal>
                  <Link
                    to={`/neighborhoods/${hood.slug}`}
                    data-cursor="مشاهده منطقه"
                    className="group grid items-center gap-8 md:grid-cols-2 md:gap-14"
                  >
                    <div className={index % 2 === 1 ? 'md:order-2' : ''}>
                      <ImageReveal
                        src={hood.coverImage ?? '/images/n-fereshteh.jpg'}
                        alt={`${hood.name} — ${hood.tagline ?? 'منطقهٔ مسکونی لوکس تهران'}`}
                        className="aspect-[16/11] w-full"
                        imgClassName="transition-transform duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                      />
                    </div>

                    <div className={index % 2 === 1 ? 'md:order-1' : ''}>
                      <div className="flex items-center gap-4">
                        <span className="label">{toFa(`0${index + 1}`)}</span>
                        <span className="h-px flex-1 bg-ivory/15" />
                        <span className="label">{hood.nameEn}</span>
                      </div>
                      <h2 className="mt-5 text-[clamp(32px,4.6vw,60px)] font-medium text-ivory">
                        {hood.name}
                      </h2>
                      <p className="mt-3 text-[14px] text-beige/80">{hood.tagline}</p>
                      <p className="mt-5 max-w-[46ch] text-[13px] leading-7 text-khaki">
                        {(hood.description ?? '').split('\n\n')[0]}
                      </p>
                      <div className="mt-7 flex items-center gap-6 text-[11.5px] text-khaki">
                        <span>{toFa(hood.projectCount ?? 0)} پروژهٔ فعال</span>
                        <span className="flex items-center gap-2 text-ivory/70 transition-colors duration-500 group-hover:text-ivory">
                          ورود به منطقه
                          <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-1" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              </section>
            ))}
      </div>
    </>
  )
}
