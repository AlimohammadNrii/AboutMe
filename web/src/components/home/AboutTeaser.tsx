import { Link } from 'react-router-dom'
import Reveal, { ImageReveal } from '../ui/Reveal'
import { ArrowLeft } from '../ui/Icons'
import { toFa } from '../../lib/format'

const STATS = [
  { value: '۱۸', label: 'پروژهٔ اجراشده' },
  { value: '۱۲', label: 'سال تجربه' },
  { value: '۳', label: 'محلهٔ تخصصی' },
]

export default function AboutTeaser() {
  return (
    <section className="relative border-t border-ivory/10 py-24 md:py-32" aria-labelledby="about-teaser-heading">
      <div className="shell grid gap-14 md:grid-cols-2 md:items-center md:gap-20">
        <Reveal className="order-2 md:order-1">
          <p className="label mb-4">Studio — 03</p>
          <h2 id="about-teaser-heading" className="display max-w-[18ch] text-[clamp(30px,4.2vw,56px)]">
            معماری، پیش از هر چیز یک تصمیم است
          </h2>
          <div className="mt-7 space-y-4 text-[13.5px] leading-8 text-khaki">
            <p>
              کدینو در سال ۱۳۹۲ با یک دفتر کوچک در فرشته آغاز شد. امروز، همان نگاه اولیه را در مقیاسی
              بزرگ‌تر دنبال می‌کنیم: انتخاب زمین، مطالعهٔ نور، و طراحی فضاهایی که سال‌ها بعد هم تازه بمانند.
            </p>
            <p>
              ما هم طراحی می‌کنیم و هم معرفی؛ به این معنا که هر ملکی که به شما پیشنهاد می‌دهیم، پیش از آن
              از فیلتر همان معیارهایی گذشته است که در پروژه‌های خودمان به کار می‌بریم.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-ivory/10 pt-7">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-latin text-3xl font-light text-ivory md:text-4xl">{stat.value}</p>
                <p className="mt-1 text-[11px] leading-5 text-khaki">{stat.label}</p>
              </div>
            ))}
          </div>

          <Link to="/about" className="btn-line group mt-10">
            دربارهٔ کدینو
            <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-1" />
          </Link>
        </Reveal>

        <Reveal className="order-1 md:order-2" delay={0.08}>
          <div className="relative">
            <ImageReveal
              src="/images/about-interior.jpg"
              alt="نشیمن مینیمال با دیوار شیشه‌ای رو به کوهستان، نور گرم و کف تراورتن"
              className="aspect-[4/5] w-full"
            />
            <div className="absolute -bottom-6 right-6 left-6 rounded-xl glass px-5 py-4 md:-right-8 md:left-auto md:w-64">
              <p className="label mb-1">Philosophy</p>
              <p className="text-[12px] leading-6 text-ivory/80">
                «فضا زمانی کامل است که چیزی برای حذف باقی نماند.»
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
