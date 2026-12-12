import Reveal, { ImageReveal } from '../ui/Reveal'

const FRAMES = [
  {
    src: '/images/p-hillside-villa.jpg',
    alt: 'ویلای دامنه‌ای با خطوط افقی و پنجره‌های سرتاسری رو به کوه',
    caption: 'ویلای دره — زعفرانیه',
    span: 'md:col-span-7',
    ratio: 'aspect-[4/3]',
  },
  {
    src: '/images/p-staircase.jpg',
    alt: 'راه‌پلهٔ بتنی مارپیچ با نور طبیعی از سقف',
    caption: 'مکعب نور — الهیه',
    span: 'md:col-span-5 md:mt-16',
    ratio: 'aspect-[3/4]',
  },
  {
    src: '/images/about-interior.jpg',
    alt: 'نشیمن مینیمال با کف تراورتن و دیوار شیشه‌ای',
    caption: 'فضای نشیمن — اقامتگاه فرشته',
    span: 'md:col-span-4',
    ratio: 'aspect-[4/5]',
  },
  {
    src: '/images/p-courtyard-elahieh.jpg',
    alt: 'حیاط درونی خانه با سنگ گرم و درخت زیتون',
    caption: 'حیاط درونی — الهیه',
    span: 'md:col-span-8',
    ratio: 'aspect-[16/11]',
  },
]

export default function GallerySection() {
  return (
    <section className="light-section pb-20 md:pb-28" aria-labelledby="gallery-heading">
      <div className="shell">
        <Reveal className="flex flex-col gap-6 border-t border-walnut/10 pt-14 md:flex-row md:items-end md:justify-between md:pt-20">
          <div>
            <p className="label mb-4 text-clay">Gallery — 05</p>
            <h2
              id="gallery-heading"
              className="display max-w-[18ch] text-[clamp(30px,4.4vw,58px)] leading-[1.12] text-walnut"
            >
              نگاهی به معماری کدینو
            </h2>
          </div>
          <p className="max-w-[34ch] text-[13px] leading-7 text-stone">
            قاب‌هایی از نور، سنگ و سکوت؛ جزئیاتی که در بازدید اول دیده نمی‌شوند.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 md:mt-14 md:grid-cols-12 md:gap-6">
          {FRAMES.map((frame, index) => (
            <Reveal
              key={frame.src + frame.caption}
              delay={index * 0.06}
              className={`${frame.span} group`}
            >
              <figure>
                <div className="overflow-hidden rounded-[20px] bg-sand">
                  <ImageReveal
                    src={frame.src}
                    alt={frame.alt}
                    className={`w-full ${frame.ratio}`}
                    imgClassName="transition-transform duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
                  />
                </div>
                <figcaption className="mt-3 flex items-center gap-2.5 text-[11px] text-stone">
                  <span className="h-px w-6 bg-walnut/25 transition-all duration-500 group-hover:w-10 group-hover:bg-walnut/50" />
                  {frame.caption}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
