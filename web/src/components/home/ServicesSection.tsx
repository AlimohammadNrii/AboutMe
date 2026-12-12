import { Link } from 'react-router-dom'
import { ArrowLeft } from '../ui/Icons'
import Reveal from '../ui/Reveal'
import { toFa } from '../../lib/format'

const SERVICES = [
  {
    title: 'خرید و فروش املاک لوکس',
    text: 'شناسایی، ارزیابی و واسطه‌گری اختصاصی برای خانه‌ها و اقامتگاه‌های شاخص شمال تهران.',
  },
  {
    title: 'مشاوره تخصصی',
    text: 'همراهی در انتخاب محله، نوع ملک و تراز سرمایه، بر پایهٔ داده و شناخت دقیق بازار.',
  },
  {
    title: 'معرفی پروژه‌های خاص',
    text: 'دسترسی به پروژه‌هایی که پیش از عرضهٔ عمومی، به مشتریان منتخب معرفی می‌شوند.',
  },
  {
    title: 'سرمایه‌گذاری ملکی',
    text: 'تحلیل بازدهی، ریسک و افق سرمایه‌گذاری در پروژه‌های مسکونی و کاربری مختلط.',
  },
  {
    title: 'بررسی فرصت‌های بازار املاک',
    text: 'ارزیابی شیب زمین، دید، دسترسی و پتانسیل ساخت پیش از هر تصمیم سرمایه‌ای.',
  },
]

export default function ServicesSection() {
  return (
    <section className="light-section pb-24 md:pb-32" aria-labelledby="services-light-heading">
      <div className="shell">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label mb-4 text-clay">Services — 07</p>
            <h2
              id="services-light-heading"
              className="display text-[clamp(30px,4.4vw,58px)] leading-[1.12] text-walnut"
            >
              خدمات کدینو
            </h2>
          </div>
          <p className="max-w-[34ch] text-[13px] leading-7 text-stone">
            از نخستین بازدید تا تحویل کلید؛ همراهی کامل در هر مرحله.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:mt-14 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {SERVICES.map((service, index) => (
            <Reveal key={service.title} delay={index * 0.05} className="h-full">
              <div className="group flex h-full flex-col rounded-[20px] border border-walnut/12 bg-transparent p-6 transition-all duration-500 hover:border-walnut/20 hover:bg-linen md:p-7">
                <div className="flex items-start justify-between">
                  <span className="text-[10.5px] tracking-[0.2em] text-clay">{toFa(`0${index + 1}`)}</span>
                  <ArrowLeft className="h-4 w-4 text-walnut/30 transition-all duration-500 group-hover:-translate-x-1 group-hover:text-walnut" />
                </div>
                <h3 className="mt-6 text-[18px] font-semibold leading-7 text-walnut md:text-[19px]">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-[12.5px] leading-7 text-stone">{service.text}</p>
              </div>
            </Reveal>
          ))}

          <Reveal delay={0.25} className="h-full">
            <div className="flex h-full flex-col justify-between rounded-[20px] bg-walnut p-6 text-cream md:p-7">
              <p className="text-[13px] leading-7 text-cream/70">
                مطمئن نیستید از کجا شروع کنید؟ یک گفت‌وگوی کوتاه کافی است تا مسیر روشن شود.
              </p>
              <Link to="/contact" className="btn-cream group mt-6 self-start">
                درخواست مشاوره
                <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
