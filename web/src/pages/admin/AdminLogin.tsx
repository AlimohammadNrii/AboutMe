import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../../lib/api'

export default function AdminLogin({
  hasAdmin,
  onSuccess,
}: {
  hasAdmin: boolean
  onSuccess: () => void
}) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (!hasAdmin && password !== confirm) {
      setError('رمز عبور و تکرار آن یکسان نیست.')
      return
    }

    setLoading(true)
    try {
      if (hasAdmin) {
        await api.admin.login(password)
      } else {
        await api.admin.setup(password)
      }
      onSuccess()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ورود ناموفق بود.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian px-4">
      <div className="w-full max-w-[380px]">
        <div className="mb-10 flex items-center justify-between">
          <Link to="/" className="font-latin text-[12px] font-semibold tracking-[0.34em] text-ivory">
            KODINO
          </Link>
          <Link to="/" className="text-[11px] text-khaki hover:text-ivory">
            بازگشت به سایت
          </Link>
        </div>

        <h1 className="text-2xl font-medium text-ivory">
          {hasAdmin ? 'ورود به پنل مدیریت' : 'ساخت رمز عبور مدیر'}
        </h1>
        <p className="mt-2 text-[12px] leading-6 text-khaki">
          {hasAdmin
            ? 'برای مدیریت پروژه‌ها و درخواست‌ها وارد شوید.'
            : 'این نخستین ورود است. یک رمز عبور قوی برای مدیر سایت تعیین کنید.'}
        </p>

        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block">
            <span className="label mb-1 block">رمز عبور</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="field"
              placeholder="••••••••"
              autoComplete={hasAdmin ? 'current-password' : 'new-password'}
              required
              minLength={hasAdmin ? 1 : 8}
            />
          </label>

          {!hasAdmin && (
            <label className="block">
              <span className="label mb-1 block">تکرار رمز عبور</span>
              <input
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className="field"
                placeholder="••••••••"
                autoComplete="new-password"
                required
                minLength={8}
              />
            </label>
          )}

          {error && (
            <p className="text-[12px] text-[#c98b78]" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn-solid w-full" disabled={loading}>
            {loading ? 'در حال بررسی…' : hasAdmin ? 'ورود' : 'ساخت حساب مدیر'}
          </button>
        </form>

        <p className="mt-8 text-[10.5px] leading-5 text-khaki/70">
          دسترسی به این بخش فقط با رمز عبور امکان‌پذیر است و برای بازدیدکنندگان عادی نمایش داده نمی‌شود.
        </p>
      </div>
    </div>
  )
}
