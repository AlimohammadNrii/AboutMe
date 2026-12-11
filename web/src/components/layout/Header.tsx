import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../lib/cn'
import { ArrowLeft, Close, Menu, SocialIcons } from '../ui/Icons'

const NAV = [
  { to: '/', label: 'خانه' },
  { to: '/about', label: 'درباره ما' },
  { to: '/projects', label: 'پروژه‌ها' },
  { to: '/neighborhoods', label: 'مناطق' },
  { to: '/services', label: 'خدمات' },
  { to: '/contact', label: 'تماس با ما' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[padding] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
          scrolled ? 'py-2' : 'py-3 md:py-6'
        )}
      >
        <div className="shell">
          <div
            className={cn(
              'relative grid grid-cols-[1fr_auto_1fr] items-center rounded-full border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
              scrolled
                ? 'h-[54px] border-ivory/20 bg-obsidian/75 backdrop-blur-2xl'
                : 'h-[58px] border-ivory/10 bg-obsidian/20 backdrop-blur-md md:h-[64px]'
            )}
          >
            {/* navigation — start side */}
            <nav className="hidden items-center gap-1 ps-1.5 lg:flex" aria-label="ناوبری اصلی">
              {NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'rounded-full px-3.5 py-1.5 text-[12.5px] transition-colors duration-500',
                      isActive
                        ? 'bg-ivory text-obsidian'
                        : 'text-ivory/65 hover:bg-ivory/8 hover:text-ivory'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* mobile menu trigger */}
            <div className="flex items-center ps-2 lg:hidden">
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="باز کردن منو"
                aria-expanded={open}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/15 text-ivory/80 transition-colors duration-500 hover:text-ivory"
              >
                <Menu className="h-[18px] w-[18px]" />
              </button>
            </div>

            {/* logo */}
            <Link
              to="/"
              aria-label="کدینو — صفحه اصلی"
              className="group flex items-center gap-2 px-2"
            >
              <span className="font-latin text-[13px] font-semibold tracking-[0.42em] text-ivory transition-opacity duration-500 group-hover:opacity-70 sm:text-[15px]">
                KODINO
              </span>
            </Link>

            {/* consultation */}
            <div className="flex items-center justify-end pe-1.5">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 rounded-full border border-ivory/15 px-3 py-1.5 text-[12px] text-ivory/85 transition-all duration-500 hover:border-ivory/40 hover:bg-ivory hover:text-obsidian sm:px-4 sm:text-[12.5px]"
              >
                <span>درخواست مشاوره</span>
                <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-500 group-hover:-translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[55] bg-obsidian/97 backdrop-blur-xl lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="shell flex h-16 items-center justify-between pt-3">
              <span className="font-latin text-[13px] font-semibold tracking-[0.42em] text-ivory">KODINO</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="بستن منو"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/15 text-ivory/80"
              >
                <Close className="h-4 w-4" />
              </button>
            </div>

            <nav className="shell mt-10 flex flex-col" aria-label="ناوبری موبایل">
              {NAV.map((item, index) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.06 * index, ease: [0.16, 1, 0.3, 1] }}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-baseline justify-between border-b border-ivory/10 py-4 text-3xl transition-colors',
                        isActive ? 'text-ivory' : 'text-ivory/60'
                      )
                    }
                  >
                    <span>{item.label}</span>
                    <span className="label">0{index + 1}</span>
                  </NavLink>
                </motion.div>
              ))}
            </nav>

            <div className="shell mt-10 flex items-center justify-between">
              <a href="tel:+982100000000" className="text-sm text-ivory/70" dir="ltr">
                ۰۲۱ ۰۰۰۰ ۰۰۰۰
              </a>
              <SocialIcons />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
