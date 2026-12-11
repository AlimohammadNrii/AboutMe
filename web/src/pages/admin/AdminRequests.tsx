import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import type { ConsultationRequest } from '../../lib/types'
import { formatDate, toFa } from '../../lib/format'

const STATUS_LABEL: Record<string, string> = {
  new: 'جدید',
  contacted: 'پیگیری‌شده',
  archived: 'بایگانی',
}

export default function AdminRequests() {
  const [requests, setRequests] = useState<ConsultationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState<'all' | 'new' | 'contacted' | 'archived'>('all')

  useEffect(() => {
    api.admin
      .consultations()
      .then(setRequests)
      .catch(() => setError('دریافت درخواست‌ها ممکن نشد.'))
      .finally(() => setLoading(false))
  }, [])

  const changeStatus = async (request: ConsultationRequest, status: string) => {
    const previous = requests
    setRequests((prev) => prev.map((item) => (item.id === request.id ? { ...item, status: status as ConsultationRequest['status'] } : item)))
    try {
      await api.admin.updateConsultation(request.id, status)
    } catch {
      setRequests(previous)
      setError('تغییر وضعیت ممکن نشد.')
    }
  }

  const remove = async (request: ConsultationRequest) => {
    if (!window.confirm('این درخواست حذف شود؟')) return
    try {
      await api.admin.deleteConsultation(request.id)
      setRequests((prev) => prev.filter((item) => item.id !== request.id))
    } catch {
      setError('حذف درخواست ممکن نشد.')
    }
  }

  const visible = filter === 'all' ? requests : requests.filter((request) => request.status === filter)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-2">Requests</p>
          <h1 className="text-2xl font-medium text-ivory md:text-3xl">درخواست‌های مشاوره</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'new', 'contacted', 'archived'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full border px-3 py-1.5 text-[11px] transition-colors ${
                filter === key
                  ? 'border-ivory bg-ivory text-obsidian'
                  : 'border-ivory/15 text-ivory/60 hover:border-ivory/35 hover:text-ivory'
              }`}
            >
              {key === 'all' ? 'همه' : STATUS_LABEL[key]}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="mt-5 rounded-lg bg-[#2a1c18] px-4 py-3 text-[12px] text-[#e0a48f]">{error}</p>}

      <div className="mt-8 space-y-3">
        {visible.map((request) => (
          <article key={request.id} className="rounded-xl border border-ivory/10 bg-[#111314] p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-[14px] text-ivory">{request.fullName}</h2>
                  <span className="rounded-full bg-ivory/10 px-2 py-0.5 text-[10px] text-ivory/70">
                    {STATUS_LABEL[request.status]}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11.5px] text-khaki">
                  <a href={`tel:${request.phone}`} dir="ltr" className="hover:text-ivory">
                    {request.phone}
                  </a>
                  {request.email && (
                    <a href={`mailto:${request.email}`} dir="ltr" className="hover:text-ivory">
                      {request.email}
                    </a>
                  )}
                  {request.neighborhood && <span>منطقه: {request.neighborhood}</span>}
                  {request.project && <span>پروژه: {request.project}</span>}
                  <span>{formatDate(request.createdAt)}</span>
                </div>
                {request.message && (
                  <p className="mt-3 max-w-[70ch] rounded-lg bg-obsidian/60 px-3 py-2 text-[12px] leading-6 text-ivory/70">
                    {request.message}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={request.status}
                  onChange={(event) => changeStatus(request, event.target.value)}
                  className="rounded-lg border border-ivory/15 bg-transparent px-2 py-1.5 text-[11px] text-ivory/80"
                  aria-label="وضعیت درخواست"
                >
                  <option value="new" className="bg-obsidian">
                    جدید
                  </option>
                  <option value="contacted" className="bg-obsidian">
                    پیگیری‌شده
                  </option>
                  <option value="archived" className="bg-obsidian">
                    بایگانی
                  </option>
                </select>
                <button type="button" onClick={() => remove(request)} className="text-[11px] text-[#c98b78]">
                  حذف
                </button>
              </div>
            </div>
          </article>
        ))}

        {!loading && visible.length === 0 && (
          <p className="rounded-xl border border-ivory/10 bg-[#111314] px-5 py-10 text-center text-[12px] text-khaki">
            درخواستی در این دسته وجود ندارد.
          </p>
        )}
        {loading && <p className="text-[12px] text-khaki">در حال بارگذاری…</p>}
      </div>

      <p className="mt-5 text-[11px] text-khaki/70">{toFa(requests.length)} درخواست ثبت شده است.</p>
    </div>
  )
}
