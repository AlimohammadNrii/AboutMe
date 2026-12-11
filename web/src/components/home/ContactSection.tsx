import { CONTACT } from '../../lib/content'
import type { Neighborhood } from '../../lib/types'
import ConsultationForm from '../consultation/ConsultationForm'
import Reveal from '../ui/Reveal'

export default function ContactSection({
  neighborhoods,
  defaultNeighborhood,
  defaultProject,
}: {
  neighborhoods?: Neighborhood[]
  defaultNeighborhood?: string
  defaultProject?: string
}) {
  return (
    <section id="consultation" className="relative border-t border-ivory/10 py-24 md:py-32" aria-labelledby="contact-heading">
      <div className="shell grid gap-14 md:grid-cols-[0.9fr_1.1fr] md:gap-20">
        <div>
          <Reveal>
            <p className="label mb-4">Consultation — 04</p>
            <h2 id="contact-heading" className="display max-w-[14ch] text-[clamp(34px,4.6vw,60px)]">
              گفت‌وگویی برای خانهٔ بعدی
            </h2>
            <p className="mt-6 max-w-[36ch] text-[13.5px] leading-7 text-khaki">
              فرم را تکمیل کنید یا مستقیماً تماس بگیرید. جلسهٔ نخست مشاوره، بدون هزینه و در محل استودیو یا
              پروژه برگزار می‌شود.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-12 space-y-6">
            <div className="border-t border-ivory/10 pt-5">
              <p className="label mb-2">Telephone</p>
              <a href={CONTACT.phoneHref} className="link-underline inline-block text-lg text-ivory" dir="ltr">
                {CONTACT.phone}
              </a>
            </div>
            <div className="border-t border-ivory/10 pt-5">
              <p className="label mb-2">Email</p>
              <a href={`mailto:${CONTACT.email}`} className="link-underline inline-block text-lg text-ivory" dir="ltr">
                {CONTACT.email}
              </a>
            </div>
            <div className="border-t border-ivory/10 pt-5">
              <p className="label mb-2">Studio</p>
              <p className="max-w-[32ch] text-[13.5px] leading-7 text-ivory/75">{CONTACT.address}</p>
              <p className="mt-2 text-[12px] text-khaki">{CONTACT.hours}</p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <div className="rounded-2xl border border-ivory/12 p-6 md:p-9">
            <ConsultationForm
              neighborhoods={neighborhoods}
              defaultNeighborhood={defaultNeighborhood}
              defaultProject={defaultProject}
            />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
