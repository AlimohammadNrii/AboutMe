import { Link } from 'react-router-dom'
import { SocialIcons } from '../ui/Icons'

const LINKS = [
  { to: '/', label: 'خانه' },
  { to: '/about', label: 'درباره ما' },
  { to: '/projects', label: 'پروژه‌ها' },
  { to: '/neighborhoods', label: 'مناطق' },
  { to: '/services', label: 'خدمات' },
  { to: '/contact', label: 'تماس با ما' },
]

export default function Footer() {
  return (
    <footer className="relative border-t border-ivory/10 bg-obsidian">
      <div className="shell py-14 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr_1fr] md:gap-8">
          <div>
            <Link to="/" className="font-latin text-lg font-semibold tracking-[0.42em] text-ivory">
              KODINO
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-7 text-khaki">
              استودیو معماری و املاک لوکس؛ طراحی و معرفی پروژه‌های مسکونی اختصاصی در شمال تهران.
            </p>
            <SocialIcons className="mt-7" />
          </div>

          <div>
            <p className="label mb-5">Navigation</p>
            <ul className="space-y-2.5">
              {LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="link-underline inline-block text-sm text-ivory/70 transition-colors duration-500 hover:text-ivory"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="label mb-5">Contact</p>
            <ul className="space-y-3 text-sm text-ivory/70">
              <li>
                <a href="tel:+982100000000" className="link-underline inline-block" dir="ltr">
                  ۰۲۱ ۰۰۰۰ ۰۰۰۰
                </a>
              </li>
              <li>
                <a href="mailto:studio@kodino.ir" className="link-underline inline-block" dir="ltr">
                  studio@kodino.ir
                </a>
              </li>
              <li className="pt-2 leading-7 text-khaki">
                تهران، فرشته، خیابان شهید باهنر
                <br />
                ساختمان کدینو، طبقهٔ سوم
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ivory/10 pt-6 text-[11px] text-khaki md:flex-row md:items-center md:justify-between">
          <p>© {new Date().toLocaleDateString('fa-IR', { year: 'numeric' })} کدینو. تمام حقوق محفوظ است.</p>
          <p>اطلاعات پروژه‌ها و قیمت‌ها نمونه است و تا زمان ثبت اطلاعات واقعی، مبنای معامله نیست.</p>
        </div>
      </div>
    </footer>
  )
}
