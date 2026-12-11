import { Link } from 'react-router-dom'
import { SERVICES } from '../../lib/content'
import { ArrowLeft } from '../ui/Icons'
import Reveal from '../ui/Reveal'
import { toFa } from '../../lib/format'

export default function ServicesList({ withHeader = true }: { withHeader?: boolean }) {
  return (
    <section className="relative border-t border-ivory/10 py-24 md:py-32" aria-labelledby="services-heading">
      <div className="shell">
        {withHeader && (
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="label mb-4">Services — 03</p>
              <h2 id="services-heading" className="display text-[clamp(34px,5vw,68px)]">
                خدمات
              </h2>
            </div>
            <p className="max-w-[36ch] text-[13px] leading-6 text-khaki">
              از نخستین بازدید تا تحویل کلید؛ همراهی کامل در هر مرحله.
            </p>
          </Reveal>
        )}

        <div className="mt-12 md:mt-16">
          {SERVICES.map((service, index) => (
            <Reveal key={service.title} delay={index * 0.04}>
              <div className="group grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2 border-t border-ivory/10 py-6 transition-colors duration-500 hover:border-ivory/30 md:grid-cols-[70px_1fr_1.1fr_auto] md:gap-x-8 md:py-8">
                <span className="label pt-1 text-khaki/70 transition-colors duration-500 group-hover:text-ivory/70">
                  {toFa(`0${index + 1}`)}
                </span>
                <h3 className="text-xl font-medium text-ivory/90 transition-all duration-500 group-hover:text-ivory md:text-2xl">
                  {service.title}
                </h3>
                <p className="col-start-2 max-w-[42ch] text-[13px] leading-6 text-khaki transition-colors duration-500 group-hover:text-ivory/60 md:col-start-auto">
                  {service.text}
                </p>
                <span className="col-start-2 hidden h-9 w-9 items-center justify-center rounded-full border border-ivory/15 text-ivory/50 transition-all duration-500 group-hover:border-ivory/40 group-hover:text-ivory md:col-start-auto md:flex">
                  <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-0.5" />
                </span>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12">
          <Link to="/contact" className="btn-line group">
            درخواست مشاوره
            <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
