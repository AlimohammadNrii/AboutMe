import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { formatPrice, relativeTime } from '../../lib/format';
import type { ConsultationDto } from '../../lib/types';
import { Button, EmptyState, SectionHeading, Spinner, StatusPill } from '../../components/ui/primitives';

type OverviewData = {
  metrics: {
    users: number;
    newUsers: number;
    projects: number;
    activeProjects: number;
    consultations: number;
    newConsultations: number;
    orders: number;
    pendingOrders: number;
    contacts: number;
    products: number;
    revenue: number;
  };
  recentProjects: {
    id: string;
    name: string;
    status: string;
    updatedAt: string;
    user: { name: string; email: string };
    _count: { rooms: number };
  }[];
  recentLeads: ConsultationDto[];
};

const STATUS_LABEL: Record<string, [string, string]> = {
  DRAFT: ['Draft', 'پیش‌نویس'],
  IN_REVIEW: ['In review', 'در بررسی'],
  IN_PROGRESS: ['In progress', 'در حال انجام'],
  COMPLETED: ['Completed', 'تکمیل شده'],
  NEW: ['New', 'جدید'],
  ACCEPTED: ['Accepted', 'پذیرفته شده'],
  SCHEDULED: ['Scheduled', 'زمان‌بندی شده'],
  DECLINED: ['Declined', 'رد شده'],
};

const statusText = (status: string, fa: boolean) => {
  const entry = STATUS_LABEL[status];
  if (!entry) return status.replace(/_/g, ' ');
  return fa ? entry[1] : entry[0];
};

export default function Overview() {
  const { fa } = useI18n();
  const { data, loading, error, reload } = useFetch<OverviewData>('/admin/overview');

  const m = data?.metrics;
  const tiles = [
    {
      label: fa ? 'کاربران' : 'Users',
      value: m ? String(m.users) : '—',
      hint: fa ? `${m?.newUsers ?? 0} کاربر در ۳۰ روز گذشته` : `${m?.newUsers ?? 0} in the last 30 days`,
    },
    {
      label: fa ? 'کاربران جدید' : 'New users',
      value: m ? String(m.newUsers) : '—',
      hint: fa ? '۳۰ روز گذشته' : 'last 30 days',
    },
    {
      label: fa ? 'پروژه‌ها' : 'Projects',
      value: m ? String(m.projects) : '—',
      hint: fa ? `${m?.activeProjects ?? 0} فعال در ۳۰ روز گذشته` : `${m?.activeProjects ?? 0} active in 30 days`,
    },
    {
      label: fa ? 'پروژه‌های فعال' : 'Active projects',
      value: m ? String(m.activeProjects) : '—',
      hint: fa ? 'به‌روزرسانی‌شده در ۳۰ روز گذشته' : 'updated in the last 30 days',
    },
    {
      label: fa ? 'مشاوره‌ها' : 'Consultations',
      value: m ? String(m.consultations) : '—',
      hint: fa ? `${m?.newConsultations ?? 0} درخواست جدید` : `${m?.newConsultations ?? 0} new requests`,
    },
    {
      label: fa ? 'سفارش‌های در انتظار' : 'Pending orders',
      value: m ? String(m.pendingOrders) : '—',
      hint: fa ? 'در انتظار تأیید پیش‌فاکتور' : 'awaiting quote confirmation',
    },
    {
      label: fa ? 'محصولات' : 'Products',
      value: m ? String(m.products) : '—',
      hint: fa ? 'در کاتالوگ' : 'in the catalogue',
    },
    {
      label: fa ? 'درآمد تأییدشده' : 'Confirmed revenue',
      value: m ? formatPrice(m.revenue, fa) : '—',
      hint: fa ? 'سفارش‌های تأییدشده و تحویل‌شده' : 'confirmed and fulfilled orders',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeading
        eyebrow={fa ? 'مدیریت استودیو' : 'Studio admin'}
        title={fa ? 'نمای کلی' : 'Overview'}
        body={
          fa
            ? 'وضعیت کاربران، پروژه‌ها، سرنخ‌ها و سفارش‌های استودیو در یک نگاه.'
            : 'The state of the studio’s customers, projects, leads and orders at a glance.'
        }
        action={
          <Button variant="ghost" size="sm" onClick={() => void reload()}>
            <RefreshCw size={14} strokeWidth={1.5} className="inline" />
            <span className="ms-2">{fa ? 'به‌روزرسانی' : 'Refresh'}</span>
          </Button>
        }
      />

      {error && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">
          {fa ? 'خطا در دریافت داده‌ها:' : 'Failed to load data:'} {error}
        </p>
      )}

      {loading && !data ? (
        <div className="mt-12 flex justify-center">
          <Spinner label={fa ? 'در حال بارگذاری…' : 'Loading…'} />
        </div>
      ) : (
        <>
          <div className="mt-10 grid grid-cols-2 border-t border-l border-line lg:grid-cols-4">
            {tiles.map((tile) => (
              <div key={tile.label} className="border-b border-r border-line bg-cream p-5">
                <p className="label text-stone">{tile.label}</p>
                <p className="display mt-3 text-3xl text-charcoal">{tile.value}</p>
                <p className="mt-2 text-[11px] text-stone">{tile.hint}</p>
              </div>
            ))}
          </div>

          <div className="mt-14">
            <h3 className="display mb-4 text-xl">{fa ? 'پروژه‌های اخیر' : 'Recent projects'}</h3>
            {data?.recentProjects?.length ? (
              <div className="overflow-x-auto border border-line bg-cream">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-start">
                      <th className="px-4 py-3 text-start label">{fa ? 'پروژه' : 'Project'}</th>
                      <th className="px-4 py-3 text-start label">{fa ? 'مشتری' : 'Client'}</th>
                      <th className="px-4 py-3 text-start label">{fa ? 'اتاق‌ها' : 'Rooms'}</th>
                      <th className="px-4 py-3 text-start label">{fa ? 'وضعیت' : 'Status'}</th>
                      <th className="px-4 py-3 text-start label">{fa ? 'به‌روزرسانی' : 'Updated'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentProjects.map((project) => (
                      <tr key={project.id} className="border-b border-line last:border-b-0">
                        <td className="px-4 py-3">
                          <Link to={`/studio/${project.id}`} className="font-medium text-charcoal underline-offset-4 hover:underline">
                            {project.name}
                          </Link>
                        </td>
                        <td className="px-4 py-3 text-charcoal/70">
                          {project.user?.name}
                          <span className="block text-[11px] text-stone">{project.user?.email}</span>
                        </td>
                        <td className="px-4 py-3 text-charcoal/70">{project._count?.rooms ?? 0}</td>
                        <td className="px-4 py-3">
                          <StatusPill status={project.status} label={statusText(project.status, fa)} />
                        </td>
                        <td className="px-4 py-3 text-[12px] text-stone">{relativeTime(project.updatedAt, fa)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title={fa ? 'پروژه‌ای یافت نشد' : 'No projects yet'} />
            )}
          </div>

          <div className="mt-14">
            <h3 className="display mb-4 text-xl">{fa ? 'سرنخ‌های اخیر' : 'Recent leads'}</h3>
            {data?.recentLeads?.length ? (
              <ul className="divide-y divide-line border border-line bg-cream">
                {data.recentLeads.map((lead) => (
                  <li key={lead.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div>
                      <p className="font-medium text-charcoal">{lead.name}</p>
                      <p className="text-[11px] text-stone">
                        {lead.email}
                        {lead.phone ? ` · ${lead.phone}` : ''} · {lead.service}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusPill status={lead.status} label={statusText(lead.status, fa)} />
                      <span className="text-[11px] text-stone">{relativeTime(lead.createdAt, fa)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState title={fa ? 'سرنخی وجود ندارد' : 'No leads yet'} />
            )}
          </div>
        </>
      )}
    </div>
  );
}
