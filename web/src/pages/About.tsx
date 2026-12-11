import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import Reveal, { ImageReveal } from '../components/ui/Reveal'
import { ArrowLeft } from '../components/ui/Icons'

const PILLARS = [
  {
    title: 'نسبت، پیش از تزئین',
    text: 'در هر پروژه، پیش از انتخاب مصالح، تناسبات حجم و پلان تثبیت می‌شود. اگر نسبت درست باشد، جزئیات جای خود را پیدا می‌کنند.',
  },
  {
    title: 'مصالح صادق',
    text: 'بتن، سنگ، چوب و شیشه؛ بدون پوشش‌های تقلیدی. مصالح در گذر زمان تغییر می‌کنند و همین تغییر، بخشی از زیبایی است.',
  },
  {
    title: 'نور به‌عنوان متریال',
    text: 'جهت پنجره، عمق بازشو و رنگ دیوار، همه برای یک هدف انتخاب می‌شوند: اینکه نور در طول روز، فضا را بسازد.',
  },
]

const VALUES = [
  ['دقت', 'هر جزئیات، از درز سنگ تا محل کلید، طراحی شده است.'],
  ['حریم', 'خانه، پیش از هر چیز پناه است؛ دید و صدا مدیریت می‌شود.'],
  ['دوام', 'طراحی برای دهه‌ها، نه برای فصل مد.'],
  ['همراهی', 'رابطه با مشتری پس از تحویل کلید تمام نمی‌شود.'],
]

export default function About() {
  return (
    <>
      <PageHeader
        label="Studio — About"
        title="کدینو، استودیوی معماری و املاک"
        description="ما خانه می‌سازیم و خانه معرفی می‌کنیم؛ با همان معیاری که در پروژه‌های خودمان به کار می‌بریم."
      />

      <section className="pt-12 md:pt-16">
        <div className="shell">
          <Reveal>
            <ImageReveal
              src="/images/about-interior.jpg"
              alt="نشیمن مینیمال با دیوار شیشه‌ای رو به کوهستان، نور گرم و کف تراورتن"
              className="aspect-[16/9] w-full"
              priority
            />
          </Reveal>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="shell grid gap-12 md:grid-cols-[0.7fr_1.3fr] md:gap-20">
          <Reveal>
            <p className="label">Vision — نگاه ما</p>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="display max-w-[26ch] text-[clamp(24px,3.4vw,44px)] leading-[1.5] text-ivory">
              معماری خوب، خودش را به رخ نمی‌کشد؛ فقط زندگی را آسان‌تر و آرام‌تر می‌کند.
            </p>
            <div className="prose-fa mt-8 max-w-[58ch] text-[13.5px] leading-8 text-khaki">
              <p>
                کدینو در سال ۱۳۹۲ با یک دفتر کوچک در فرشته آغاز شد. از همان ابتدا، تصمیم گرفتیم به‌جای
                پیگیری حجم کار، روی چند پروژهٔ دقیق تمرکز کنیم. امروز همان رویه را ادامه می‌دهیم: انتخاب
                زمین، مطالعهٔ نور و شیب، و طراحی فضایی که سال‌ها بعد هم تازه بماند.
              </p>
              <p>
                در بخش املاک، همین معیارها را به کار می‌بریم. هر ملکی که پیشنهاد می‌دهیم، پیش از آن از
                فیلتر موقعیت، کیفیت ساخت، حریم و پتانسیل آینده گذشته است.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-ivory/10 py-20 md:py-28">
        <div className="shell">
          <Reveal>
            <p className="label mb-10">Principles — سه اصل</p>
          </Reveal>
          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {PILLARS.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 0.07}>
                <div className="border-t border-ivory/15 pt-6">
                  <span className="label">0{index + 1}</span>
                  <h2 className="mt-4 text-xl font-medium text-ivory md:text-2xl">{pillar.title}</h2>
                  <p className="mt-3 max-w-[34ch] text-[13px] leading-7 text-khaki">{pillar.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-ivory/10 py-20 md:py-28">
        <div className="shell grid gap-12 md:grid-cols-2 md:items-center md:gap-20">
          <Reveal>
            <ImageReveal
              src="/images/p-facade-detail.jpg"
              alt="جزئیات نمای بتنی و سنگ تراورتن با سایه‌های هندسی در نور روز"
              className="aspect-[4/5] w-full"
            />
          </Reveal>
          <div>
            <Reveal>
              <p className="label mb-6">Values — ارزش‌ها</p>
            </Reveal>
            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {VALUES.map(([title, text], index) => (
                <Reveal key={title} delay={index * 0.05}>
                  <div className="border-t border-ivory/12 pt-4">
                    <h3 className="text-base font-medium text-ivory">{title}</h3>
                    <p className="mt-2 text-[12.5px] leading-6 text-khaki">{text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-ivory/10 py-20 md:py-28">
        <div className="shell">
          <Reveal className="flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
            <p className="display max-w-[22ch] text-[clamp(26px,4vw,52px)]">
              برای دیدن پروژه‌ها یا گفت‌وگو دربارهٔ خانهٔ بعدی، ما در دسترس هستیم.
            </p>
            <Link to="/contact" className="btn-line group shrink-0">
              تماس با استودیو
              <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  )
}
