import { Link } from 'react-router-dom'
import Reveal, { ImageReveal } from '../ui/Reveal'
import { ArrowLeft } from '../ui/Icons'

const CATEGORIES = [
  {
    title: 'پروژه‌های مسکونی لوکس',
    text: 'مجموعه‌ای از خاص‌ترین پروژه‌های معماری و مسکونی.',
    cta: 'مشاهده پروژه‌ها',
    to: '/projects',
    image: '/images/p-residence-fereshteh.jpg',
    alt: 'نمای بیرونی یک اقامتگاه لوکس با بتن نمایان و شیشه‌های سرتاسری',
  },
  {
    title: 'معماری مدرن',
    text: 'طراحی فضاهایی با هویت، زیبایی و عملکرد ماندگار.',
    cta: 'بیشتر بدانید',
    to: '/about',
    image: '/images/p-facade-detail.jpg',
    alt: 'جزئیات نمای سنگی و فلزی یک پروژهٔ معماری مدرن',
  },
  {
    title: 'سرمایه‌گذاری هوشمند',
    text: 'فرصت‌های منتخب سرمایه‌گذاری در املاک لوکس.',
    cta: 'بررسی فرصت‌ها',
    to: '/services',
    image: '/images/p-penthouse-zafaranieh.jpg',
    alt: 'فضای نشیمن پنت‌هاوس با پنجره‌های پانورامیک رو به شهر',
  },
]

export default function CategoryCards() {
  return (
    <section className="light-section py-20 md:py-28" aria-labelledby="categories-heading">
      <div className="shell">
        <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label mb-4 text-clay">Explore — 01</p>
            <h2
              id="categories-heading"
              className="display text-[clamp(30px,4vw,52px)] leading-[1.15] text-walnut"
            >
              سه مسیر برای شروع
            </h2>
          </div>
          <p className="max-w-[36ch] text-[13px] leading-7 text-stone">
            از انتخاب خانه تا سرمایه‌گذاری؛ هر مسیر با همان دقت معماری کدینو همراه است.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-3 md:gap-6">
          {CATEGORIES.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.08} className="h-full">
              <Link
                to={item.to}
                className="group card-lift flex h-full flex-col overflow-hidden rounded-[22px] bg-linen"
              >
                <div className="relative overflow-hidden">
                  <ImageReveal
                    src={item.image}
                    alt={item.alt}
                    className="aspect-[16/11] w-full"
                    imgClassName="transition-transform duration-[1.5s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                  />
                  <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/25 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                </div>

                <div className="flex flex-1 flex-col p-6 md:p-7">
                  <h3 className="text-[19px] font-semibold leading-8 text-walnut md:text-[21px]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[12.5px] leading-7 text-stone">{item.text}</p>
                  <span className="btn-ink mt-6 self-start">
                    {item.cta}
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
