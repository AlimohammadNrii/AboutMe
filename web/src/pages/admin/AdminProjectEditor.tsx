import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../../lib/api'
import type { Neighborhood } from '../../lib/types'

type FormState = {
  title: string
  slug: string
  subtitle: string
  location: string
  neighborhood: string
  category: string
  propertyType: string
  area: string
  price: string
  year: string
  bedrooms: string
  bathrooms: string
  mainImage: string
  gallery: string[]
  features: string
  specs: string
  concept: string
  description: string
  status: 'published' | 'draft'
  featured: boolean
  sortOrder: string
}

const EMPTY: FormState = {
  title: '',
  slug: '',
  subtitle: '',
  location: '',
  neighborhood: '',
  category: 'مسکونی لوکس',
  propertyType: 'ویلایی',
  area: '',
  price: '',
  year: String(new Date().getFullYear()),
  bedrooms: '',
  bathrooms: '',
  mainImage: '',
  gallery: [],
  features: '',
  specs: '',
  concept: '',
  description: '',
  status: 'draft',
  featured: false,
  sortOrder: '0',
}

export default function AdminProjectEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isNew = !id

  const [form, setForm] = useState<FormState>(EMPTY)
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([])
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    api.admin.neighborhoods().then(setNeighborhoods).catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!id) return
    api.admin
      .project(Number(id))
      .then((project) => {
        setForm({
          title: project.title,
          slug: project.slug,
          subtitle: project.subtitle ?? '',
          location: project.location ?? '',
          neighborhood: project.neighborhood ?? '',
          category: project.category ?? '',
          propertyType: project.propertyType ?? '',
          area: project.area ? String(project.area) : '',
          price: project.price ? String(project.price) : '',
          year: project.year ? String(project.year) : '',
          bedrooms: project.bedrooms ? String(project.bedrooms) : '',
          bathrooms: project.bathrooms ? String(project.bathrooms) : '',
          mainImage: project.mainImage ?? '',
          gallery: project.gallery ?? [],
          features: (project.features ?? []).join('\n'),
          specs: Object.entries(project.specs ?? {})
            .map(([key, value]) => `${key}: ${value}`)
            .join('\n'),
          concept: project.concept ?? '',
          description: project.description ?? '',
          status: project.status,
          featured: project.featured,
          sortOrder: String(project.sortOrder ?? 0),
        })
      })
      .catch(() => setError('بارگذاری پروژه ممکن نشد.'))
      .finally(() => setLoading(false))
  }, [id])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const upload = async (file: File | undefined, target: 'mainImage' | 'gallery') => {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const { url } = await api.admin.upload(file)
      if (target === 'mainImage') set('mainImage', url)
      else set('gallery', [...form.gallery, url])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'بارگذاری تصویر ممکن نشد.')
    } finally {
      setUploading(false)
    }
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const payload = { ...form }
      if (isNew) {
        const created = await api.admin.createProject(payload)
        navigate(`/admin/projects/${created.id}`)
      } else {
        await api.admin.updateProject(Number(id), payload)
        setNotice('تغییرات ذخیره شد.')
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'ذخیرهٔ پروژه ممکن نشد.')
    } finally {
      setSaving(false)
    }
  }

  const removeProject = async () => {
    if (!id || !window.confirm('این پروژه حذف شود؟')) return
    await api.admin.deleteProject(Number(id)).catch(() => setError('حذف ممکن نشد.'))
    navigate('/admin/projects')
  }

  if (loading) {
    return <p className="text-[12px] text-khaki">در حال بارگذاری…</p>
  }

  return (
    <form onSubmit={save} className="pb-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-2">{isNew ? 'New Project' : 'Edit Project'}</p>
          <h1 className="text-2xl font-medium text-ivory md:text-3xl">
            {isNew ? 'پروژهٔ جدید' : form.title || 'ویرایش پروژه'}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin/projects" className="text-[12px] text-khaki hover:text-ivory">
            بازگشت
          </Link>
          {!isNew && (
            <button type="button" onClick={removeProject} className="text-[12px] text-[#c98b78] hover:text-[#e0a48f]">
              حذف پروژه
            </button>
          )}
          <button type="submit" className="btn-solid" disabled={saving}>
            {saving ? 'در حال ذخیره…' : 'ذخیره'}
          </button>
        </div>
      </div>

      {error && <p className="mt-5 rounded-lg bg-[#2a1c18] px-4 py-3 text-[12px] text-[#e0a48f]">{error}</p>}
      {notice && <p className="mt-5 rounded-lg bg-[#16201a] px-4 py-3 text-[12px] text-[#a8c9b4]">{notice}</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="اطلاعات اصلی">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="عنوان پروژه">
                <input className="field" value={form.title} onChange={(e) => set('title', e.target.value)} required />
              </Field>
              <Field label="اسلاگ (لاتین)" hint="در نشانی صفحه استفاده می‌شود">
                <input
                  className="field"
                  dir="ltr"
                  value={form.slug}
                  onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                  placeholder="fereshteh-residence"
                  required
                />
              </Field>
              <Field label="زیرعنوان">
                <input className="field" value={form.subtitle} onChange={(e) => set('subtitle', e.target.value)} />
              </Field>
              <Field label="موقعیت">
                <input className="field" value={form.location} onChange={(e) => set('location', e.target.value)} />
              </Field>
              <Field label="منطقه">
                <select className="field" value={form.neighborhood} onChange={(e) => set('neighborhood', e.target.value)}>
                  <option value="" className="bg-obsidian">
                    بدون منطقه
                  </option>
                  {neighborhoods.map((hood) => (
                    <option key={hood.id} value={hood.slug} className="bg-obsidian">
                      {hood.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="دسته‌بندی">
                <input className="field" value={form.category} onChange={(e) => set('category', e.target.value)} />
              </Field>
              <Field label="نوع ملک">
                <input className="field" value={form.propertyType} onChange={(e) => set('propertyType', e.target.value)} />
              </Field>
              <Field label="سال">
                <input className="field" dir="ltr" value={form.year} onChange={(e) => set('year', e.target.value)} />
              </Field>
              <Field label="مساحت (مترمربع)">
                <input className="field" dir="ltr" value={form.area} onChange={(e) => set('area', e.target.value)} />
              </Field>
              <Field label="قیمت (تومان)">
                <input
                  className="field"
                  dir="ltr"
                  value={form.price}
                  onChange={(e) => set('price', e.target.value)}
                  placeholder="خالی = استعلام قیمت"
                />
              </Field>
              <Field label="اتاق خواب">
                <input className="field" dir="ltr" value={form.bedrooms} onChange={(e) => set('bedrooms', e.target.value)} />
              </Field>
              <Field label="سرویس">
                <input className="field" dir="ltr" value={form.bathrooms} onChange={(e) => set('bathrooms', e.target.value)} />
              </Field>
            </div>
          </Panel>

          <Panel title="متن‌ها">
            <div className="space-y-5">
              <Field label="ایدهٔ معماری (Concept)">
                <textarea
                  className="field min-h-[100px] resize-y"
                  value={form.concept}
                  onChange={(e) => set('concept', e.target.value)}
                />
              </Field>
              <Field label="توضیحات" hint="برای پاراگراف جدید، یک خط خالی بگذارید">
                <textarea
                  className="field min-h-[160px] resize-y"
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                />
              </Field>
              <Field label="امکانات" hint="هر مورد در یک خط">
                <textarea
                  className="field min-h-[120px] resize-y"
                  value={form.features}
                  onChange={(e) => set('features', e.target.value)}
                />
              </Field>
              <Field label="مشخصات فنی" hint="هر خط به شکل «عنوان: مقدار»">
                <textarea
                  className="field min-h-[110px] resize-y"
                  dir="rtl"
                  value={form.specs}
                  onChange={(e) => set('specs', e.target.value)}
                  placeholder={'اسکلت: بتن مسلح\nنما: تراورتن'}
                />
              </Field>
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="تصویر اصلی">
            {form.mainImage && (
              <img src={form.mainImage} alt="" className="mb-3 aspect-[4/3] w-full rounded object-cover" />
            )}
            <input
              className="field"
              dir="ltr"
              value={form.mainImage}
              onChange={(e) => set('mainImage', e.target.value)}
              placeholder="/images/… یا نشانی کامل"
            />
            <label className="mt-3 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-ivory/20 py-3 text-[11.5px] text-khaki transition-colors hover:border-ivory/40 hover:text-ivory">
              {uploading ? 'در حال بارگذاری…' : 'بارگذاری تصویر'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => upload(e.target.files?.[0], 'mainImage')}
              />
            </label>
          </Panel>

          <Panel title="گالری">
            <div className="grid grid-cols-3 gap-2">
              {form.gallery.map((src, index) => (
                <div key={`${src}-${index}`} className="relative">
                  <img src={src} alt="" className="aspect-square w-full rounded object-cover" />
                  <button
                    type="button"
                    onClick={() => set('gallery', form.gallery.filter((_, i) => i !== index))}
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-obsidian/80 text-[10px] text-ivory"
                    aria-label="حذف تصویر"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <label className="mt-3 flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-ivory/20 py-3 text-[11.5px] text-khaki transition-colors hover:border-ivory/40 hover:text-ivory">
              افزودن تصویر به گالری
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => upload(e.target.files?.[0], 'gallery')}
              />
            </label>
            <input
              className="field mt-3"
              dir="ltr"
              placeholder="افزودن با نشانی تصویر + Enter"
              onKeyDown={(e) => {
                if (e.key !== 'Enter') return
                e.preventDefault()
                const value = e.currentTarget.value.trim()
                if (value) {
                  set('gallery', [...form.gallery, value])
                  e.currentTarget.value = ''
                }
              }}
            />
          </Panel>

          <Panel title="انتشار">
            <div className="space-y-4">
              <Field label="وضعیت">
                <select
                  className="field"
                  value={form.status}
                  onChange={(e) => set('status', e.target.value as FormState['status'])}
                >
                  <option value="published" className="bg-obsidian">
                    منتشرشده
                  </option>
                  <option value="draft" className="bg-obsidian">
                    پیش‌نویس
                  </option>
                </select>
              </Field>
              <Field label="ترتیب نمایش">
                <input className="field" dir="ltr" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
              </Field>
              <label className="flex items-center gap-3 text-[12px] text-ivory/80">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => set('featured', e.target.checked)}
                  className="h-4 w-4 accent-[#F1E9E0]"
                />
                نمایش به‌عنوان پروژهٔ شاخص در صفحهٔ اصلی
              </label>
            </div>
          </Panel>
        </div>
      </div>
    </form>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-ivory/10 bg-[#111314] p-5">
      <h2 className="mb-5 border-b border-ivory/10 pb-3 text-[12px] text-ivory">{title}</h2>
      {children}
    </section>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between gap-3">
        <span className="text-[11px] text-khaki">{label}</span>
        {hint && <span className="text-[9.5px] text-khaki/60">{hint}</span>}
      </span>
      {children}
    </label>
  )
}
