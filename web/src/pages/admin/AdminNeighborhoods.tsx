import { useEffect, useState } from 'react'
import { api, ApiError } from '../../lib/api'
import type { Neighborhood } from '../../lib/types'

type FormState = {
  name: string
  slug: string
  nameEn: string
  tagline: string
  description: string
  atmosphere: string
  coverImage: string
  highlights: string
  sortOrder: string
}

const EMPTY: FormState = {
  name: '',
  slug: '',
  nameEn: '',
  tagline: '',
  description: '',
  atmosphere: '',
  coverImage: '',
  highlights: '',
  sortOrder: '0',
}

export default function AdminNeighborhoods() {
  const [list, setList] = useState<Neighborhood[]>([])
  const [editing, setEditing] = useState<number | 'new' | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => {
    api.admin
      .neighborhoods()
      .then(setList)
      .catch(() => setError('دریافت مناطق ممکن نشد.'))
  }

  useEffect(load, [])

  const startEdit = (hood: Neighborhood) => {
    setEditing(hood.id)
    setError('')
    setForm({
      name: hood.name,
      slug: hood.slug,
      nameEn: hood.nameEn ?? '',
      tagline: hood.tagline ?? '',
      description: hood.description ?? '',
      atmosphere: hood.atmosphere ?? '',
      coverImage: hood.coverImage ?? '',
      highlights: (hood.highlights ?? []).join('\n'),
      sortOrder: String(hood.sortOrder ?? 0),
    })
  }

  const startNew = () => {
    setEditing('new')
    setError('')
    setForm(EMPTY)
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (editing === 'new') {
        await api.admin.createNeighborhood(form)
      } else if (typeof editing === 'number') {
        await api.admin.updateNeighborhood(editing, form)
      }
      setEditing(null)
      load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ذخیرهٔ منطقه ممکن نشد.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (hood: Neighborhood) => {
    if (!window.confirm(`منطقهٔ «${hood.name}» حذف شود؟`)) return
    try {
      await api.admin.deleteNeighborhood(hood.id)
      load()
    } catch {
      setError('حذف منطقه ممکن نشد.')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-2">Neighborhoods</p>
          <h1 className="text-2xl font-medium text-ivory md:text-3xl">مدیریت مناطق</h1>
        </div>
        <button type="button" onClick={startNew} className="btn-solid">
          منطقهٔ جدید
        </button>
      </div>

      {error && <p className="mt-5 rounded-lg bg-[#2a1c18] px-4 py-3 text-[12px] text-[#e0a48f]">{error}</p>}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {list.map((hood) => (
          <div key={hood.id} className="overflow-hidden rounded-xl border border-ivory/10 bg-[#111314]">
            {hood.coverImage && <img src={hood.coverImage} alt="" className="aspect-[16/10] w-full object-cover" />}
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[13px] text-ivory">{hood.name}</p>
                  <p className="mt-0.5 text-[10.5px] text-khaki" dir="ltr">
                    {hood.nameEn}
                  </p>
                </div>
                <span className="text-[10px] text-khaki" dir="ltr">
                  {hood.slug}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-khaki">{hood.tagline}</p>
              <div className="mt-4 flex items-center gap-4 border-t border-ivory/10 pt-3">
                <button type="button" onClick={() => startEdit(hood)} className="text-[11px] text-ivory/70 hover:text-ivory">
                  ویرایش
                </button>
                <button type="button" onClick={() => remove(hood)} className="text-[11px] text-[#c98b78]">
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}
        {list.length === 0 && <p className="text-[12px] text-khaki">منطقه‌ای ثبت نشده است.</p>}
      </div>

      {editing !== null && (
        <form onSubmit={save} className="mt-10 rounded-xl border border-ivory/10 bg-[#111314] p-5 md:p-6">
          <div className="flex items-center justify-between border-b border-ivory/10 pb-4">
            <h2 className="text-[13px] text-ivory">
              {editing === 'new' ? 'منطقهٔ جدید' : 'ویرایش منطقه'}
            </h2>
            <button type="button" onClick={() => setEditing(null)} className="text-[11px] text-khaki hover:text-ivory">
              بستن
            </button>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] text-khaki">نام</span>
              <input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-khaki">اسلاگ (لاتین)</span>
              <input
                className="field"
                dir="ltr"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                required
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-khaki">نام لاتین</span>
              <input className="field" dir="ltr" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-khaki">تصویر کاور</span>
              <input
                className="field"
                dir="ltr"
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                placeholder="/images/n-…"
              />
            </label>
            <label className="block md:col-span-2">
              <span className="mb-1 block text-[11px] text-khaki">شعار کوتاه</span>
              <input className="field" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
            </label>
            <label className="block md:col-span-2">
              <span className="mb-1 block text-[11px] text-khaki">توضیحات</span>
              <textarea
                className="field min-h-[120px] resize-y"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>
            <label className="block md:col-span-2">
              <span className="mb-1 block text-[11px] text-khaki">جو محله (یک جمله)</span>
              <input className="field" value={form.atmosphere} onChange={(e) => setForm({ ...form, atmosphere: e.target.value })} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-khaki">ویژگی‌ها (هر خط یک مورد)</span>
              <textarea
                className="field min-h-[100px] resize-y"
                value={form.highlights}
                onChange={(e) => setForm({ ...form, highlights: e.target.value })}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-khaki">ترتیب نمایش</span>
              <input
                className="field"
                dir="ltr"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
              />
            </label>
          </div>

          <div className="mt-6 flex items-center gap-4 border-t border-ivory/10 pt-5">
            <button type="submit" className="btn-solid" disabled={saving}>
              {saving ? 'در حال ذخیره…' : 'ذخیره'}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="text-[12px] text-khaki hover:text-ivory">
              انصراف
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
