import { useState } from 'react';
import { Check, MapPin, Phone, Mail, Clock, Upload } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { post, uploadFile } from '../lib/api';
import { Button, Field, Input, Select, Textarea, cx } from '../components/ui/primitives';
import { SITE, SERVICES } from '../data/site';
import { useAuth } from '../lib/auth';

const TIMES = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00'];

export default function Contact() {
  const { t, fa } = useI18n();
  const { user } = useAuth();
  const [tab, setTab] = useState<'consultation' | 'general'>('consultation');

  return (
    <div>
      <section className="border-b border-line">
        <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div>
            <p className="eyebrow">{t('nav.contact')}</p>
            <h1 className="display h1 mt-5 max-w-xl">{t('contact.title')}</h1>
            <p className="lede mt-6 max-w-lg">
              {fa
                ? 'برای مشاوره، بازدید یا بررسی پلان، فرم را پر کنید. استودیو در نخستین روز کاری پاسخ می‌دهد.'
                : 'For a consultation, a site visit or a plan review, complete the form. The studio replies within one working day.'}
            </p>
            <div className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-2">
              <InfoRow icon={<MapPin size={15} />} label={t('contact.address')} value={fa ? SITE.addressFa : SITE.address} />
              <InfoRow icon={<Phone size={15} />} label={t('common.phone')} value={SITE.phone} ltr />
              <InfoRow icon={<Mail size={15} />} label={t('common.email')} value={SITE.email} />
              <InfoRow icon={<Clock size={15} />} label={t('contact.hours')} value={fa ? SITE.hoursFa : SITE.hours} />
            </div>
          </div>
          <StudioLocator />
        </div>
      </section>

      <section className="container-x py-12 lg:py-16">
        <div className="mx-auto max-w-3xl">
          <div className="flex gap-6 border-b border-line">
            {(
              [
                ['consultation', t('contact.consultation')],
                ['general', t('contact.form')],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={cx(
                  'relative pb-3 text-[12px] uppercase tracking-[0.14em] transition-colors',
                  tab === key ? 'text-charcoal' : 'text-stone hover:text-charcoal/70',
                )}
              >
                {label}
                {tab === key && <span className="absolute inset-x-0 -bottom-px h-px bg-charcoal" />}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {tab === 'consultation' ? <ConsultationForm defaultName={user?.name} defaultEmail={user?.email} /> : <GeneralForm defaultName={user?.name} defaultEmail={user?.email} />}
          </div>
        </div>
      </section>
    </div>
  );
}

function InfoRow({ icon, label, value, ltr }: { icon: React.ReactNode; label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 text-brass">{icon}</span>
      <div>
        <p className="text-[10px] uppercase tracking-[0.16em] text-stone">{label}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-charcoal/80" dir={ltr ? 'ltr' : undefined}>
          {value}
        </p>
      </div>
    </div>
  );
}

function StudioLocator() {
  const { fa, t } = useI18n();
  return (
    <div className="relative min-h-[320px] border border-line bg-sand/40 p-5">
      <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full" aria-hidden>
        <g stroke="#8B8478" strokeOpacity="0.25" fill="none">
          <path d="M0 70 H400 M0 150 H400 M0 230 H400" />
          <path d="M70 0 V320 M160 0 V320 M250 0 V320 M330 0 V320" />
        </g>
        <path d="M0 190 L400 140" stroke="#B18A5C" strokeOpacity="0.5" strokeWidth="2" />
        <path d="M120 0 L200 320" stroke="#B18A5C" strokeOpacity="0.35" strokeWidth="1.5" />
        <g stroke="#26221E" strokeOpacity="0.35" fill="#F7F3EC">
          <rect x="86" y="86" width="54" height="42" />
          <rect x="176" y="60" width="70" height="58" />
          <rect x="268" y="96" width="46" height="34" />
          <rect x="150" y="168" width="64" height="48" />
          <rect x="256" y="188" width="58" height="42" />
          <rect x="80" y="228" width="50" height="40" />
        </g>
      </svg>
      <div className="relative flex h-full flex-col justify-between">
        <div>
          <p className="eyebrow">{t('contact.map')}</p>
          <p className="mt-2 font-display text-xl">NOURI DESIGN STUDIO</p>
          <p className="mt-1 text-[12px] text-charcoal/60">{fa ? SITE.addressFa : SITE.address}</p>
        </div>
        <div className="flex items-center gap-3 border border-line bg-cream/90 p-3 backdrop-blur">
          <span className="flex h-8 w-8 items-center justify-center bg-charcoal text-ivory">
            <MapPin size={14} />
          </span>
          <div>
            <p className="text-[11px] font-medium">52.5285° N, 13.3969° E</p>
            <p className="text-[10px] text-stone">
              {fa ? 'برای مسیریابی زنده، سرویس نقشه را متصل کنید.' : 'Connect a map provider for live directions.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConsultationForm({ defaultName, defaultEmail }: { defaultName?: string; defaultEmail?: string }) {
  const { t, fa } = useI18n();
  const [form, setForm] = useState({
    name: defaultName ?? '',
    email: defaultEmail ?? '',
    phone: '',
    service: SERVICES[0].slug,
    preferredDate: '',
    preferredTime: TIMES[0],
    message: '',
  });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files).slice(0, 4)) {
        const result = await uploadFile(file);
        urls.push(result.url);
      }
      setImages((prev) => [...prev, ...urls].slice(0, 6));
    } catch {
      setStatus('error');
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus('sending');
    try {
      await post('/consultations', { ...form, images });
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="border border-line bg-cream p-10 text-center">
        <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-charcoal text-ivory">
          <Check size={16} />
        </span>
        <p className="mt-5 font-display text-xl">{t('contact.sent')}</p>
        <Button variant="quiet" className="mt-6" onClick={() => setStatus('idle')}>
          {fa ? 'ارسال درخواست دیگر' : 'Send another request'}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t('common.name')} required>
          <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label={t('common.email')} required>
          <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label={t('common.phone')}>
          <Input dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </Field>
        <Field label={t('contact.service')} required>
          <Select value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })}>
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
            onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
          />
        </Field>
        <Field label={t('contact.preferredTime')}>
          <Select value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}>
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
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder={fa ? 'متراژ، تعداد اتاق‌ها و خواسته‌های اصلی…' : 'Area, room count and main requirements…'}
        />
      </Field>
      <Field label={t('contact.references')} hint={fa ? 'حداکثر ۴ فایل JPG/PNG/PDF' : 'Up to 4 JPG/PNG/PDF files'}>
        <label className="flex cursor-pointer items-center gap-3 border border-dashed border-line bg-cream px-4 py-4 text-[12px] text-stone hover:border-charcoal/40">
          <Upload size={15} />
          {uploading ? t('common.loading') : fa ? 'انتخاب فایل' : 'Choose files'}
          <input type="file" multiple accept="image/*,application/pdf" className="hidden" onChange={(e) => upload(e.target.files)} />
        </label>
      </Field>
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((url) => (
            <span key={url} className="flex items-center gap-2 border border-line bg-cream px-2 py-1 text-[11px]">
              <Check size={11} className="text-emerald-800" />
              {url.split('/').pop()}
            </span>
          ))}
        </div>
      )}
      {status === 'error' && <p className="text-[12px] text-red-800">{t('common.error')}</p>}
      <Button type="submit" disabled={status === 'sending'} className="w-full sm:w-auto">
        {status === 'sending' ? t('common.loading') : t('contact.submit')}
      </Button>
    </form>
  );
}

function GeneralForm({ defaultName, defaultEmail }: { defaultName?: string; defaultEmail?: string }) {
  const { t, fa } = useI18n();
  const [form, setForm] = useState({
    name: defaultName ?? '',
    email: defaultEmail ?? '',
    phone: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus('sending');
    try {
      await post('/contact', form);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="border border-line bg-cream p-10 text-center">
        <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-charcoal text-ivory">
          <Check size={16} />
        </span>
        <p className="mt-5 font-display text-xl">{t('contact.sent')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t('common.name')} required>
          <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </Field>
        <Field label={t('common.email')} required>
          <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        <Field label={t('common.phone')}>
          <Input dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </Field>
        <Field label={t('common.subject')}>
          <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        </Field>
      </div>
      <Field label={t('common.message')} required>
        <Textarea required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      </Field>
      {status === 'error' && <p className="text-[12px] text-red-800">{t('common.error')}</p>}
      <Button type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? t('common.loading') : t('contact.submit')}
      </Button>
      <p className="text-[11px] text-stone">
        {fa
          ? 'این پیام در پنل مدیریت استودیو ثبت می‌شود.'
          : 'This message is recorded in the studio admin panel.'}
      </p>
    </form>
  );
}
