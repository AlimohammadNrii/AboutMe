import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../lib/api'
import type { Project } from '../../lib/types'
import { formatArea, formatPrice, toFa } from '../../lib/format'

export default function AdminProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    api.admin
      .projects()
      .then(setProjects)
      .catch(() => setError('دریافت فهرست پروژه‌ها ممکن نشد.'))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const remove = async (project: Project) => {
    if (!window.confirm(`پروژهٔ «${project.title}» حذف شود؟ این عمل بازگشت‌پذیر نیست.`)) return
    try {
      await api.admin.deleteProject(project.id)
      setProjects((prev) => prev.filter((item) => item.id !== project.id))
    } catch {
      setError('حذف پروژه ممکن نشد.')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-2">Projects</p>
          <h1 className="text-2xl font-medium text-ivory md:text-3xl">مدیریت پروژه‌ها</h1>
        </div>
        <Link to="/admin/projects/new" className="btn-solid">
          پروژهٔ جدید
        </Link>
      </div>

      {error && <p className="mt-6 text-[12px] text-[#c98b78]">{error}</p>}

      <div className="mt-8 overflow-hidden rounded-xl border border-ivory/10 bg-[#111314]">
        <table className="w-full text-start">
          <thead>
            <tr className="border-b border-ivory/10 text-[10.5px] text-khaki">
              <th className="px-4 py-3 text-start font-normal">پروژه</th>
              <th className="hidden px-4 py-3 text-start font-normal md:table-cell">منطقه</th>
              <th className="hidden px-4 py-3 text-start font-normal lg:table-cell">مساحت</th>
              <th className="hidden px-4 py-3 text-start font-normal lg:table-cell">قیمت</th>
              <th className="px-4 py-3 text-start font-normal">وضعیت</th>
              <th className="px-4 py-3 text-end font-normal">عملیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ivory/8">
            {projects.map((project) => (
              <tr key={project.id} className="text-[12.5px] text-ivory/85">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={project.mainImage ?? '/images/hero.jpg'}
                      alt=""
                      className="h-11 w-16 shrink-0 rounded object-cover"
                      loading="lazy"
                    />
                    <div>
                      <Link to={`/admin/projects/${project.id}`} className="hover:text-ivory">
                        {project.title}
                      </Link>
                      <p className="mt-0.5 text-[10.5px] text-khaki" dir="ltr">
                        {project.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="hidden px-4 py-3 text-khaki md:table-cell">{project.neighborhood ?? '—'}</td>
                <td className="hidden px-4 py-3 text-khaki lg:table-cell">{formatArea(project.area)}</td>
                <td className="hidden px-4 py-3 text-khaki lg:table-cell">{formatPrice(project.price)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      project.status === 'published'
                        ? 'bg-ivory/10 text-ivory/75'
                        : 'bg-[#3a2c24] text-[#d8b79a]'
                    }`}
                  >
                    {project.status === 'published' ? 'منتشرشده' : 'پیش‌نویس'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <Link to={`/admin/projects/${project.id}`} className="text-[11px] text-ivory/70 hover:text-ivory">
                      ویرایش
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(project)}
                      className="text-[11px] text-[#c98b78] hover:text-[#e0a48f]"
                    >
                      حذف
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[12px] text-khaki">
                  در حال بارگذاری…
                </td>
              </tr>
            )}
            {!loading && projects.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[12px] text-khaki">
                  هنوز پروژه‌ای ثبت نشده است.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[11px] text-khaki/70">
        {toFa(projects.length)} پروژه ثبت شده است. تغییر وضعیت از صفحهٔ ویرایش انجام می‌شود.
      </p>
    </div>
  )
}
