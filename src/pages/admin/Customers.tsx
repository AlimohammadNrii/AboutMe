import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../lib/i18n';
import { useAuth, isAdmin } from '../../lib/auth';
import { useFetch } from '../../lib/useFetch';
import { ApiError, patch } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type { Role, User } from '../../lib/types';
import { EmptyState, SectionHeading, Select, Spinner } from '../../components/ui/primitives';

type CustomerRow = User & {
  createdAt?: string;
  _count?: { projects: number; consultations: number; orders: number };
  projects?: { id: string; name: string; updatedAt: string }[];
};

type CustomersData = { users: CustomerRow[] };

const ROLES: Role[] = ['CUSTOMER', 'DESIGNER', 'PROJECT_MANAGER', 'ADMIN', 'SUPER_ADMIN'];

const ROLE_LABEL: Record<Role, [string, string]> = {
  SUPER_ADMIN: ['Super admin', 'مدیر ارشد'],
  ADMIN: ['Admin', 'مدیر'],
  DESIGNER: ['Designer', 'طراح'],
  PROJECT_MANAGER: ['Project manager', 'مدیر پروژه'],
  CUSTOMER: ['Customer', 'مشتری'],
};

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export default function Customers() {
  const { fa } = useI18n();
  const { user: me } = useAuth();
  const { data, loading, error, reload } = useFetch<CustomersData>('/admin/customers');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const canEditRoles = isAdmin(me?.role);

  const changeRole = async (row: CustomerRow, role: Role) => {
    setSavingId(row.id);
    setRowError(null);
    try {
      await patch(`/admin/customers/${row.id}`, { role });
      await reload();
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setRowError(
          fa
            ? 'شما اجازهٔ تغییر این نقش را ندارید. ارتقای نقش به «مدیر» فقط توسط مدیر ارشد امکان‌پذیر است.'
            : 'You are not allowed to set this role. Elevating a user to ADMIN or SUPER_ADMIN requires a super admin.',
        );
      } else {
        setRowError(fa ? 'ذخیرهٔ نقش با خطا مواجه شد.' : 'Could not save the role.');
      }
    } finally {
      setSavingId(null);
    }
  };

  const users = data?.users ?? [];

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeading
        eyebrow={fa ? 'مدیریت استودیو' : 'Studio admin'}
        title={fa ? 'مشتریان' : 'Customers'}
        body={
          fa
            ? 'همهٔ حساب‌های ثبت‌شده، نقش هر کاربر و آخرین پروژه‌های او.'
            : 'Every registered account, its role and the latest projects attached to it.'
        }
      />

      {error && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">
          {fa ? 'خطا در دریافت داده‌ها:' : 'Failed to load data:'} {error}
        </p>
      )}
      {rowError && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">{rowError}</p>
      )}

      {loading && !data ? (
        <div className="mt-12 flex justify-center">
          <Spinner label={fa ? 'در حال بارگذاری…' : 'Loading…'} />
        </div>
      ) : users.length === 0 ? (
        <div className="mt-12">
          <EmptyState title={fa ? 'کاربری ثبت نشده است' : 'No customers yet'} />
        </div>
      ) : (
        <div className="mt-10 overflow-x-auto border border-line bg-cream">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="px-4 py-3 text-start label">{fa ? 'کاربر' : 'User'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'نقش' : 'Role'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'پروژه‌ها' : 'Projects'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'مشاوره‌ها' : 'Consultations'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'تاریخ عضویت' : 'Joined'}</th>
                <th className="px-4 py-3 text-start label">{fa ? 'آخرین پروژه‌ها' : 'Latest projects'}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((row) => (
                <tr key={row.id} className="border-b border-line align-top last:border-b-0">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-line bg-ivory text-[11px] tracking-[0.1em] text-charcoal">
                        {initials(row.name || row.email)}
                      </span>
                      <span>
                        <span className="block font-medium text-charcoal">{row.name}</span>
                        <span className="block text-[11px] text-stone">{row.email}</span>
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <Select
                      value={row.role}
                      disabled={!canEditRoles || savingId === row.id}
                      onChange={(e) => void changeRole(row, e.target.value as Role)}
                      className="w-40"
                      aria-label={fa ? 'نقش کاربر' : 'User role'}
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {fa ? ROLE_LABEL[role][1] : ROLE_LABEL[role][0]}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-4 py-4 text-charcoal/70">{row._count?.projects ?? 0}</td>
                  <td className="px-4 py-4 text-charcoal/70">{row._count?.consultations ?? 0}</td>
                  <td className="px-4 py-4 text-[12px] text-stone">
                    {row.createdAt ? formatDate(row.createdAt, fa) : '—'}
                  </td>
                  <td className="px-4 py-4">
                    {row.projects?.length ? (
                      <ul className="space-y-1">
                        {row.projects.map((project) => (
                          <li key={project.id}>
                            <Link
                              to={`/studio/${project.id}`}
                              className="text-[12px] text-charcoal underline-offset-4 hover:underline"
                            >
                              {project.name}
                              <span className="ms-2 text-stone">{formatDate(project.updatedAt, fa)}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-[12px] text-stone">{fa ? 'بدون پروژه' : 'No projects'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
