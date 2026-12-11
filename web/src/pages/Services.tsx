import PageHeader from '../components/ui/PageHeader'
import ServicesList from '../components/home/ServicesList'
import ContactSection from '../components/home/ContactSection'
import Reveal from '../components/ui/Reveal'
import { toFa } from '../lib/format'

const PROCESS = [
  ['گفت‌وگو', 'شناخت نیاز، بودجه و افق زمانی؛ بدون پیشنهاد عجولانه.'],
  ['انتخاب', 'معرفی چند گزینهٔ دقیق به‌جای فهرستی بی‌پایان از آگهی‌ها.'],
  ['بازدید', 'بازدید خصوصی، در ساعت آرام، همراه با بررسی فنی.'],
  ['تحویل', 'هماهنگی مذاکره، قرارداد و در صورت نیاز، طراحی داخلی.'],
]

export default function Services() {
  return (
    <>
      <PageHeader
        label="Services"
        title="خدمات کدینو"
        description="شش خدمت اصلی، از مشاورهٔ نخستین تا تحویل کلید؛ همه با یک معیار: دقت."
      />

      <ServicesList withHeader={false} />

      <section className="border-t border-ivory/10 py-20 md:py-28">
        <div className="shell">
          <Reveal>
            <p className="label mb-10">Process — فرایند</p>
          </Reveal>
          <div className="grid gap-8 md:grid-cols-4">
            {PROCESS.map(([title, text], index) => (
              <Reveal key={title} delay={index * 0.06}>
                <div className="relative border-t border-ivory/15 pt-6">
                  <span className="label">{toFa(`0${index + 1}`)}</span>
                  <h2 className="mt-3 text-lg font-medium text-ivory">{title}</h2>
                  <p className="mt-2 text-[12.5px] leading-6 text-khaki">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ContactSection />
    </>
  )
}
