import { Link } from 'react-router-dom'
import Reveal, { ImageReveal } from '../ui/Reveal'
import { ArrowLeft } from '../ui/Icons'

const STATS = [
  { value: '۱۸', label: 'پروژهٔ اجراشده' },
  { value: '۱۲', label: 'سال تجربه' },
  { value: '۳', label: 'محلهٔ تخصصی' },
]

export default function AboutTeaser() {
  return (
    <section
      className="light-section pb-20 md:pb-28"
      aria-labelledby="about-teaser-heading"
    >
      <div className="shell">
        <div className="rounded-[26px] bg-sand/70 px-5 py-14 md:px-12 md:py-20">
          <div className="grid gap-12 md:grid-cols-[1.05fr_0.95fr] md:items-center md:gap-16">
            <Reveal className="order-2 md:order-1">
              <p className="label mb-4 text-clay">Studio — 06</p>
              <h2
                id="about-teaser-heading"
                className="display max-w-[16ch] text-[clamp(30px,4.2vw,56px)] leading-[1.18] text-walnut"
              >
                فراتر از یک انتخاب، یک سبک زندگی
              </h2>
              <div className="mt-7 space-y-4 text-[13px] leading-8 text-stone">
                <p>
                  کدینو در سال ۱۳۹۲ با یک دفتر کوچک در فرشته آغاز شد. امروز همان نگاه اولیه را در مقیاسی
                  بزرگ‌تر دنبال می‌کنیم: انتخاب زمین، مطالعهٔ نور، و طراحی فضاهایی که سال‌ها بعد هم تازه
                  بمانند.
                </p>
                <p>
                  ما هم طراحی می‌کنیم و هم معرفی؛ هر ملکی که پیشنهاد می‌دهیم، پیش از آن از فیلتر همان
                  معیارهایی گذشته است که در پروژه‌های خودمان به کار می‌بریم: اصالت مصالح، آرامش فضا و
                  کیفیت زندگی روزمره.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-walnut/15 pt-7">
                {STATS.map((stat) => (
                  <div key={stat.label}>
                    <p className="text-2xl font-light text-walnut md:text-3xl">{stat.value}</p>
                    <p className="mt-1 text-[11px] leading-5 text-stone">{stat.label}</p>
                  </div>
                ))}
              </div>

              <Link to="/about" className="btn-ink-solid group mt-9">
                دربارهٔ کدینو
                <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" />
              </Link>
            </Reveal>

            <Reveal className="order-1 md:order-2" delay={0.08}>
              <div className="relative">
                <div className="overflow-hidden rounded-[20px]">
                  <ImageReveal
                    src="/images/about-interior.jpg"
                    alt="نشیمن مینیمال با دیوار شیشه‌ای رو به کوهستان، نور گرم و کف تراورتن"
                    className="aspect-[4/5] w-full"
                  />
                </div>
                <div className="absolute -bottom-6 right-5 left-5 rounded-[16px] bg-linen/95 px-5 py-4 shadow-[0_24px_50px_-30px_rgba(58,42,33,0.6)] backdrop-blur-md md:left-auto md:w-64">
                  <p className="label mb-1 text-clay">Philosophy</p>
                  <p className="text-[12px] leading-6 text-walnut/80">
                    «فضا زمانی کامل است که چیزی برای حذف باقی نماند.»
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
