import { useState } from 'react';
import { CalendarDays, Clock, Mail, Phone, Plus } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useAuth } from '../../lib/auth';
import { useFetch } from '../../lib/useFetch';
import { post } from '../../lib/api';
import {
  Button,
  EmptyState,
  Field,
  Input,
  Modal,
  Select,
  Spinner,
  StatusPill,
  Textarea,
} from '../../components/ui/primitives';
import { formatDate, formatDateTime } from '../../lib/format';
import { SERVICES } from '../../data/site';
import type { ConsultationDto } from '../../lib/types';

type ConsultationsResponse = { items: ConsultationDto[] };

const TIMES = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00'];

const serviceLabel = (slug: string, fa: boolean) => {
  const service = SERVICES.find((item) => item.slug === slug);
  return service ? (fa ? service.fa : service.en) : slug;
};

const imagesOf = (images: ConsultationDto['images']): string[] =>
  Array.isArray(images) ? images : [];

export default function Consultations() {
  const { t, fa } = useI18n();
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch<ConsultationsResponse>('/consultations');
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    service: 'residential-interior-design',
    preferredDate: '',
    preferredTime: '10:30',
    message: '',
  });

  const items = data?.items ?? [];

  const openModal = () => {
    setForm({
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: '',
      service: 'residential-interior-design',
      preferredDate: '',
      preferredTime: '10:30',
      message: '',
    });
    setFormError(null);
    setOpen(true);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    setFormError(null);
    try {
      await post('/consultations', { ...form, images: [] });
      setOpen(false);
      await reload();
    } catch {
      setFormError(fa ? 'ارسال درخواست ناموفق بود — دوباره تلاش کنید.' : 'The request could not be sent — please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">{t('dash.consultations')}</p>
          <h2 className="display mt-3 text-3xl">
            {fa ? 'درخواست‌های مشاوره' : 'Consultation requests'}
            <span className="text-charcoal/40"> ({items.length})</span>
          </h2>
          <p className="lede mt-4 max-w-xl">
            {fa
              ? 'گفت‌وگو با طراحان استودیو، از نخستین دیدار تا انتخاب نهایی متریال.'
              : 'Conversations with the studio designers, from the first visit to final material choices.'}
          </p>
        </div>
        <Button onClick={openModal}>
          <Plus size={14} />
          {fa ? 'درخواست مشاوره' : 'New consultation'}
        </Button>
      </div>

      {error && (
        <p className="border border-red-900/20 bg-red-900/5 p-4 text-[12px] text-red-900">
          {fa ? 'بارگذاری مشاوره‌ها ناموفق بود.' : 'Could not load your consultations.'}{' '}
          <button className="underline" onClick={() => void reload()}>
            {t('common.retry')}
          </button>
        </p>
      )}

      <div>
        {loading && !items.length ? (
          <Spinner label={t('common.loading')} />
        ) : items.length ? (
          <div className="space-y-px border border-line bg-line">
            {items.map((item) => (
              <article key={item.id} className="bg-cream p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="eyebrow">{serviceLabel(item.service, fa)}</p>
                    <h3 className="display mt-2 text-lg">{item.name}</h3>
                  </div>
                  <StatusPill status={item.status} label={t(`status.${item.status}`)} />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] text-charcoal/70">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={13} />
                    {formatDate(item.preferredDate, fa)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={13} />
                    {item.preferredTime || '—'}
                  </span>
                  {item.email && (
                    <span className="flex items-center gap-1.5" dir="ltr">
                      <Mail size={13} />
                      {item.email}
                    </span>
                  )}
                  {item.phone && (
                    <span className="flex items-center gap-1.5" dir="ltr">
                      <Phone size={13} />
                      {item.phone}
                    </span>
                  )}
                </div>
                {item.message && <p className="mt-4 max-w-2xl text-[13px] leading-relaxed text-charcoal/80">{item.message}</p>}
                {imagesOf(item.images).length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {imagesOf(item.images).map((url) => (
                      <img
                        key={url}
                        src={url}
                        alt={item.name}
                        className="h-16 w-16 border border-line object-cover"
                      />
                    ))}
                  </div>
                )}
                <p className="mt-4 text-[11px] text-stone">
                  {fa ? 'ثبت‌شده' : 'Submitted'} {formatDateTime(item.createdAt, fa)}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title={fa ? 'درخواستی ندارید' : 'No consultation requests yet'}
            body={t('dash.noConsultations')}
            action={
              <Button variant="quiet" className="mt-2" onClick={openModal}>
                {fa ? 'درخواست مشاوره' : 'New consultation'}
              </Button>
            }
          />
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={fa ? 'درخواست مشاوره' : 'New consultation'}>
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t('common.name')} required>
              <Input
                required
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </Field>
            <Field label={t('common.email')} required>
              <Input
                type="email"
                required
                dir="ltr"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </Field>
            <Field label={t('common.phone')}>
              <Input
                dir="ltr"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
              />
            </Field>
            <Field label={t('contact.service')} required>
              <Select
                value={form.service}
                onChange={(event) => setForm({ ...form, service: event.target.value })}
              >
                {SERVICES.map((service) => (
                  <option key={service.slug} value={service.slug}>
                    {fa ? service.fa : service.en}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t('contact.preferredDate')} required>
              <Input
                type="date"
                required
                value={form.preferredDate}
                onChange={(event) => setForm({ ...form, preferredDate: event.target.value })}
              />
            </Field>
            <Field label={t('contact.preferredTime')}>
              <Select
                value={form.preferredTime}
                onChange={(event) => setForm({ ...form, preferredTime: event.target.value })}
              >
                {TIMES.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label={t('common.message')}>
            <Textarea
              value={form.message}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
              placeholder={fa ? 'متراژ، تعداد اتاق‌ها و خواسته‌های اصلی…' : 'Area, room count and main requirements…'}
            />
          </Field>
          {formError && <p className="text-[12px] text-red-900">{formError}</p>}
          <div className="flex gap-3">
            <Button type="submit" disabled={sending}>
              {sending ? t('common.loading') : t('contact.submit')}
            </Button>
            <Button type="button" variant="quiet" onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
