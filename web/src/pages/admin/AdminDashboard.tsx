import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../lib/api'
import type { ConsultationRequest, Neighborhood, Project } from '../../lib/types'
import { formatDate, toFa } from '../../lib/format'

export default function AdminDashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [neighborhoods, setNeighborhoods] = useState<Neighborhood[]>([])
  const [requests, setRequests] = useState<ConsultationRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.admin.projects(), api.admin.neighborhoods(), api.admin.consultations()])
      .then(([projectList, hoodList, requestList]) => {
        setProjects(projectList)
        setNeighborhoods(hoodList)
        setRequests(requestList)
      })
      .catch(() => undefined)
      .finally(() => setLoading(false))
  }, [])

  const published = projects.filter((project) => project.status === 'published').length
  const newRequests = requests.filter((request) => request.status === 'new').length

  const stats = [
    { label: 'پروژه‌ها', value: toFa(projects.length), href: '/admin/projects' },
    { label: 'منتشرشده', value: toFa(published), href: '/admin/projects' },
    { label: 'مناطق', value: toFa(neighborhoods.length), href: '/admin/neighborhoods' },
    { label: 'درخواست جدید', value: toFa(newRequests), href: '/admin/requests' },
  ]

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label mb-2">Overview</p>
          <h1 className="text-2xl font-medium text-ivory md:text-3xl">نمای کلی</h1>
        </div>
        <Link to="/admin/projects/new" className="btn-solid">
          پروژهٔ جدید
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            to={stat.href}
            className="rounded-xl border border-ivory/10 bg-[#111314] p-5 transition-colors hover:border-ivory/25"
          >
            <p className="text-[11px] text-khaki">{stat.label}</p>
            <p className="mt-2 text-2xl font-light text-ivory">{loading ? '—' : stat.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-xl border border-ivory/10 bg-[#111314]">
          <div className="flex items-center justify-between border-b border-ivory/10 px-5 py-4">
            <h2 className="text-sm text-ivory">آخرین درخواست‌ها</h2>
            <Link to="/admin/requests" className="text-[11px] text-khaki hover:text-ivory">
              همه
            </Link>
          </div>
          <ul className="divide-y divide-ivory/8">
            {requests.slice(0, 5).map((request) => (
              <li key={request.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <p className="text-[13px] text-ivory">{request.fullName}</p>
                  <p className="mt-0.5 text-[11px] text-khaki" dir="ltr">
                    {request.phone}
                  </p>
                </div>
                <div className="text-end">
                  <p className="text-[10.5px] text-khaki">{formatDate(request.createdAt)}</p>
                  <p className="mt-0.5 text-[10.5px] text-ivory/60">
                    {request.status === 'new' ? 'جدید' : request.status === 'contacted' ? 'پیگیری‌شده' : 'بایگانی'}
                  </p>
                </div>
              </li>
            ))}
            {!loading && requests.length === 0 && (
              <li className="px-5 py-8 text-center text-[12px] text-khaki">درخواستی ثبت نشده است.</li>
            )}
          </ul>
        </section>

        <section className="rounded-xl border border-ivory/10 bg-[#111314]">
          <div className="flex items-center justify-between border-b border-ivory/10 px-5 py-4">
            <h2 className="text-sm text-ivory">پروژه‌ها</h2>
            <Link to="/admin/projects" className="text-[11px] text-khaki hover:text-ivory">
              مدیریت
            </Link>
          </div>
          <ul className="divide-y divide-ivory/8">
            {projects.slice(0, 6).map((project) => (
              <li key={project.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <Link to={`/admin/projects/${project.id}`} className="text-[12.5px] text-ivory/90 hover:text-ivory">
                  {project.title}
                </Link>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    project.status === 'published' ? 'bg-ivory/10 text-ivory/70' : 'bg-[#3a2c24] text-[#d8b79a]'
                  }`}
                >
                  {project.status === 'published' ? 'منتشرشده' : 'پیش‌نویس'}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
