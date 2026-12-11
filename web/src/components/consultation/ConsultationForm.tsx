import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { api, ApiError } from '../../lib/api'
import type { Neighborhood } from '../../lib/types'
import { ArrowLeft } from '../ui/Icons'
import { cn } from '../../lib/cn'

type Values = {
  fullName: string
  phone: string
  email: string
  neighborhood: string
  message: string
}

const EMPTY: Values = { fullName: '', phone: '', email: '', neighborhood: '', message: '' }

export default function ConsultationForm({
  neighborhoods,
  defaultNeighborhood,
  defaultProject,
  tone = 'dark',
}: {
  neighborhoods?: Neighborhood[]
  defaultNeighborhood?: string
  defaultProject?: string
  tone?: 'dark' | 'plain'
}) {
  const [values, setValues] = useState<Values>({ ...EMPTY, neighborhood: defaultNeighborhood ?? '' })
  const [fetched, setFetched] = useState<Neighborhood[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const hasProp = Boolean(neighborhoods && neighborhoods.length > 0)
  const hoods = hasProp ? neighborhoods! : fetched

  useEffect(() => {
    if (hasProp) return
    api.neighborhoods().then(setFetched).catch(() => setFetched([]))
  }, [hasProp])

  const update = (key: keyof Values) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((prev) => ({ ...prev, [key]: event.target.value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (values.fullName.trim().length < 3) next.fullName = 'نام و نام خانوادگی را کامل وارد کنید.'
    if (!/^[+\d\s()-]{7,}$/.test(values.phone.trim())) next.phone = 'شماره تماس معتبر نیست.'
    if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim()))
      next.email = 'ایمیل معتبر نیست.'
    return next
  }

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setState('loading')
    setMessage('')
    try {
      await api.submitConsultation({
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        email: values.email.trim() || undefined,
        neighborhood: values.neighborhood || undefined,
        project: defaultProject,
        message: values.message.trim() || undefined,
      })
      setState('success')
      setValues({ ...EMPTY, neighborhood: defaultNeighborhood ?? '' })
    } catch (err) {
      setState('error')
      if (err instanceof ApiError && err.data?.errors) {
        setErrors(err.data.errors as Record<string, string>)
      }
      setMessage(err instanceof Error ? err.message : 'ارسال درخواست ممکن نشد.')
    }
  }

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {state === 'success' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'flex flex-col justify-center rounded-2xl border p-8 md:p-10',
              tone === 'dark' ? 'glass' : 'border-ivory/15'
            )}
            role="status"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-ivory/30">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="h-5 w-5">
                <path d="M4 12.5l5 5L20 6.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h3 className="mt-6 text-2xl font-medium">درخواست شما ثبت شد</h3>
            <p className="mt-3 max-w-[36ch] text-[13.5px] leading-7 text-khaki">
              کارشناس کدینو در نخستین فرصت با شما تماس می‌گیرد. اگر موضوع فوری است، می‌توانید مستقیماً تماس
              بگیرید.
            </p>
            <button
              type="button"
              onClick={() => setState('idle')}
              className="mt-7 self-start text-[12px] text-ivory/60 underline-offset-4 hover:text-ivory hover:underline"
            >
              ثبت درخواست دیگر
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={onSubmit}
            noValidate
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col gap-6"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <Field label="نام و نام خانوادگی" error={errors.fullName}>
                <input
                  className={cn('field', errors.fullName && 'field-error')}
                  value={values.fullName}
                  onChange={update('fullName')}
                  placeholder="نام شما"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.fullName)}
                />
              </Field>

              <Field label="شماره تماس" error={errors.phone}>
                <input
                  className={cn('field', errors.phone && 'field-error')}
                  value={values.phone}
                  onChange={update('phone')}
                  placeholder="۰۹۱۲ ۰۰۰ ۰۰۰۰"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  aria-invalid={Boolean(errors.phone)}
                />
              </Field>

              <Field label="ایمیل (اختیاری)" error={errors.email}>
                <input
                  className={cn('field', errors.email && 'field-error')}
                  value={values.email}
                  onChange={update('email')}
                  placeholder="you@example.com"
                  type="email"
                  autoComplete="email"
                  dir="ltr"
                  aria-invalid={Boolean(errors.email)}
                />
              </Field>

              <Field label="منطقهٔ مورد نظر">
                <select
                  className="field appearance-none"
                  value={values.neighborhood}
                  onChange={update('neighborhood')}
                >
                  <option value="" className="bg-obsidian">
                    انتخاب کنید
                  </option>
                  {hoods.map((hood) => (
                    <option key={hood.id} value={hood.slug} className="bg-obsidian">
                      {hood.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="پیام (اختیاری)">
              <textarea
                className="field min-h-[92px] resize-none"
                value={values.message}
                onChange={update('message')}
                placeholder="دربارهٔ نیاز شما بنویسید…"
                rows={3}
              />
            </Field>

            <div className="flex flex-wrap items-center gap-5 pt-2">
              <button type="submit" className="btn-solid group" disabled={state === 'loading'}>
                {state === 'loading' ? 'در حال ارسال…' : 'ارسال درخواست'}
                <ArrowLeft className="h-4 w-4 transition-transform duration-500 group-hover:-translate-x-1" />
              </button>
              <p className="text-[11px] leading-5 text-khaki">
                اطلاعات شما فقط برای پاسخ به همین درخواست استفاده می‌شود.
              </p>
            </div>

            {state === 'error' && message && (
              <p className="text-[12px] text-[#c98b78]" role="alert">
                {message}
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="label mb-1 block text-khaki">{label}</span>
      {children}
      {error && (
        <span className="mt-1.5 block text-[11px] text-[#c98b78]" role="alert">
          {error}
        </span>
      )}
    </label>
  )
}
