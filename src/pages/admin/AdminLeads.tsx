import { useState } from 'react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { patch } from '../../lib/api';
import { formatDateTime, relativeTime } from '../../lib/format';
import type { ConsultationDto } from '../../lib/types';
import { EmptyState, SectionHeading, Select, Spinner, StatusPill } from '../../components/ui/primitives';

type ContactRow = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
};

type LeadsData = {
  consultations: ConsultationDto[];
  contacts: ContactRow[];
};

type TeamData = { team: { id: string; name: string; email: string; role: string }[] };

const CONSULTATION_STATUSES = ['NEW', 'ACCEPTED', 'SCHEDULED', 'DECLINED'];

const STATUS_LABEL: Record<string, [string, string]> = {
  NEW: ['New', 'جدید'],
  ACCEPTED: ['Accepted', 'پذیرفته شده'],
  SCHEDULED: ['Scheduled', 'زمان‌بندی شده'],
  DECLINED: ['Declined', 'رد شده'],
  READ: ['Read', 'خوانده‌شده'],
};

export default function AdminLeads() {
  const { fa } = useI18n();
  const { data, loading, error, reload } = useFetch<LeadsData>('/admin/leads');
  const { data: teamData } = useFetch<TeamData>('/admin/team');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const team = teamData?.team ?? [];
  const consultations = data?.consultations ?? [];
  const contacts = data?.contacts ?? [];

  const updateConsultation = async (id: string, body: Record<string, unknown>) => {
    setBusyId(id);
    setRowError(null);
    try {
      await patch(`/admin/leads/consultations/${id}`, body);
      await reload();
    } catch {
      setRowError(fa ? 'ذخیرهٔ درخواست مشاوره با خطا مواجه شد.' : 'Could not update the consultation.');
    } finally {
      setBusyId(null);
    }
  };

  const updateContact = async (id: string, status: string) => {
    setBusyId(id);
    setRowError(null);
    try {
      await patch(`/admin/leads/contacts/${id}`, { status });
      await reload();
    } catch {
      setRowError(fa ? 'ذخیرهٔ پیام با خطا مواجه شد.' : 'Could not update the message.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeading
        eyebrow={fa ? 'مدیریت استودیو' : 'Studio admin'}
        title={fa ? 'سرنخ‌ها' : 'Leads'}
        body={
          fa
            ? 'درخواست‌های مشاوره و پیام‌های دریافتی از فرم تماس سایت.'
            : 'Consultation requests and messages arriving from the site’s contact form.'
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
      ) : (
        <>
          <section className="mt-10">
            <h3 className="display mb-4 text-xl">{fa ? 'درخواست‌های مشاوره' : 'Consultation requests'}</h3>
            {consultations.length === 0 ? (
              <EmptyState title={fa ? 'درخواستی وجود ندارد' : 'No consultation requests'} />
            ) : (
              <ul className="divide-y divide-line border border-line bg-cream">
                {consultations.map((lead) => (
                  <li key={lead.id} className="px-4 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-medium text-charcoal">{lead.name}</p>
                        <p className="mt-0.5 text-[11px] text-stone">
                          {lead.email}
                          {lead.phone ? ` · ${lead.phone}` : ''}
                        </p>
                        <p className="mt-2 text-[12px] text-charcoal/70">
                          <span className="label me-2 text-stone">{fa ? 'خدمت' : 'Service'}</span>
                          {lead.service}
                        </p>
                        <p className="mt-1 text-[12px] text-charcoal/70">
                          <span className="label me-2 text-stone">{fa ? 'زمان دلخواه' : 'Preferred'}</span>
                          {lead.preferredDate} · {lead.preferredTime}
                        </p>
                        {lead.message && <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-charcoal/70">{lead.message}</p>}
                        <p className="mt-2 text-[11px] text-stone">
                          {formatDateTime(lead.createdAt, fa)} · {relativeTime(lead.createdAt, fa)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusPill
                          status={lead.status}
                          label={STATUS_LABEL[lead.status] ? (fa ? STATUS_LABEL[lead.status][1] : STATUS_LABEL[lead.status][0]) : lead.status}
                        />
                        <Select
                          value={lead.status}
                          disabled={busyId === lead.id}
                          onChange={(e) => void updateConsultation(lead.id, { status: e.target.value })}
                          className="w-36"
                          aria-label={fa ? 'وضعیت' : 'Status'}
                        >
                          {CONSULTATION_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {fa ? STATUS_LABEL[status][1] : STATUS_LABEL[status][0]}
                            </option>
                          ))}
                        </Select>
                        <Select
                          value={lead.assignedTo ?? ''}
                          disabled={busyId === lead.id}
                          onChange={(e) =>
                            void updateConsultation(lead.id, {
                              assignedTo: e.target.value === '' ? '' : e.target.value,
                            })
                          }
                          className="w-40"
                          aria-label={fa ? 'طراح مسئول' : 'Assigned designer'}
                        >
                          <option value="">{fa ? 'بدون مسئول' : 'Unassigned'}</option>
                          {team.map((member) => (
                            <option key={member.id} value={member.id}>
                              {member.name}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-14">
            <h3 className="display mb-4 text-xl">{fa ? 'پیام‌های تماس' : 'Contact messages'}</h3>
            {contacts.length === 0 ? (
              <EmptyState title={fa ? 'پیامی وجود ندارد' : 'No messages'} />
            ) : (
              <ul className="divide-y divide-line border border-line bg-cream">
                {contacts.map((contact) => (
                  <li key={contact.id} className="px-4 py-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-medium text-charcoal">
                          {contact.name}
                          {contact.subject ? <span className="ms-2 text-stone">· {contact.subject}</span> : null}
                        </p>
                        <p className="mt-0.5 text-[11px] text-stone">
                          {contact.email}
                          {contact.phone ? ` · ${contact.phone}` : ''}
                        </p>
                        {contact.message && (
                          <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-charcoal/70">{contact.message}</p>
                        )}
                        <p className="mt-2 text-[11px] text-stone">{formatDateTime(contact.createdAt, fa)}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <StatusPill
                          status={contact.status}
                          label={
                            STATUS_LABEL[contact.status]
                              ? fa
                                ? STATUS_LABEL[contact.status][1]
                                : STATUS_LABEL[contact.status][0]
                              : contact.status
                          }
                        />
                        <Select
                          value={contact.status}
                          disabled={busyId === contact.id}
                          onChange={(e) => void updateContact(contact.id, e.target.value)}
                          className="w-32"
                          aria-label={fa ? 'وضعیت پیام' : 'Message status'}
                        >
                          <option value="NEW">{fa ? 'جدید' : 'New'}</option>
                          <option value="READ">{fa ? 'خوانده‌شده' : 'Read'}</option>
                        </Select>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
