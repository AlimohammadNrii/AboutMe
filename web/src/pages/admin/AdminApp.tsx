import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api } from '../../lib/api'
import AdminLogin from './AdminLogin'
import { cn } from '../../lib/cn'

const NAV = [
  { to: '/admin', label: 'نمای کلی', end: true },
  { to: '/admin/projects', label: 'پروژه‌ها' },
  { to: '/admin/neighborhoods', label: 'مناطق' },
  { to: '/admin/requests', label: 'درخواست‌ها' },
]

export default function AdminApp() {
  const [state, setState] = useState<'checking' | 'anon' | 'authed'>('checking')
  const [hasAdmin, setHasAdmin] = useState(true)
  const navigate = useNavigate()

  const check = useCallback(() => {
    api.admin
      .me()
      .then(() => setState('authed'))
      .catch(() => {
        api.admin
          .status()
          .then((status) => setHasAdmin(status.hasAdmin))
          .catch(() => undefined)
        setState('anon')
      })
  }, [])

  useEffect(() => {
    check()
  }, [check])

  const logout = async () => {
    await api.admin.logout().catch(() => undefined)
    setState('anon')
    navigate('/admin')
  }

  if (state === 'checking') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian">
        <span className="label animate-pulse">Checking session…</span>
      </div>
    )
  }

  if (state === 'anon') {
    return <AdminLogin hasAdmin={hasAdmin} onSuccess={() => setState('authed')} />
  }

  return (
    <div className="min-h-screen bg-[#0b0c0d]">
      <header className="sticky top-0 z-30 border-b border-ivory/10 bg-[#0b0c0d]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 md:px-8">
          <div className="flex items-center gap-6">
            <Link to="/admin" className="font-latin text-[12px] font-semibold tracking-[0.34em] text-ivory">
              KODINO
            </Link>
            <span className="hidden text-[11px] text-khaki sm:block">پنل مدیریت</span>
          </div>

          <nav className="flex items-center gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-3 py-1.5 text-[12px] transition-colors',
                    isActive ? 'bg-ivory text-obsidian' : 'text-ivory/60 hover:text-ivory'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden rounded-full border border-ivory/15 px-3 py-1.5 text-[11.5px] text-ivory/70 transition-colors hover:border-ivory/35 hover:text-ivory sm:block"
            >
              مشاهدهٔ سایت
            </Link>
            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-ivory/15 px-3 py-1.5 text-[11.5px] text-ivory/70 transition-colors hover:border-ivory/35 hover:text-ivory"
            >
              خروج
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-4 py-8 md:px-8 md:py-12">
        <Outlet />
      </main>
    </div>
  )
}
