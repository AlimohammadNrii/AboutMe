import { useEffect, useState } from 'react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { patch, put } from '../../lib/api';
import type { PackageDto } from '../../lib/types';
import { Button, EmptyState, Field, Input, SectionHeading, Spinner } from '../../components/ui/primitives';

type SettingsData = {
  settings: { key: string; value: string }[];
  packages: PackageDto[];
};

type SettingKey =
  | 'company_name'
  | 'company_email'
  | 'company_phone'
  | 'company_address'
  | 'default_locale'
  | 'currency'
  | 'vat_rate'
  | 'booking_hours'
  | 'notification_email';

const SETTING_KEYS: { key: SettingKey; en: string; fa: string; type?: 'number' }[] = [
  { key: 'company_name', en: 'Company name', fa: 'نام شرکت' },
  { key: 'company_email', en: 'Company email', fa: 'ایمیل شرکت' },
  { key: 'company_phone', en: 'Company phone', fa: 'تلفن شرکت' },
  { key: 'company_address', en: 'Company address', fa: 'آدرس شرکت' },
  { key: 'default_locale', en: 'Default locale (fa/en)', fa: 'زبان پیش‌فرض (fa/en)' },
  { key: 'currency', en: 'Currency', fa: 'واحد پول' },
  { key: 'vat_rate', en: 'VAT rate (%)', fa: 'نرخ مالیات بر ارزش افزوده (٪)', type: 'number' },
  { key: 'booking_hours', en: 'Booking hours', fa: 'ساعات رزرو' },
  { key: 'notification_email', en: 'Notification email', fa: 'ایمیل اطلاع‌رسانی' },
];

function PackageRow({
  pkg,
  fa,
  onSaved,
}: {
  pkg: PackageDto;
  fa: boolean;
  onSaved: () => Promise<void>;
}) {
  const [price, setPrice] = useState(pkg.price == null ? '' : String(pkg.price));
  const [saving, setSaving] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setRowError(null);
    try {
      await patch(`/admin/packages/${pkg.id}`, { price: price.trim() === '' ? null : Number(price) });
      await onSaved();
    } catch {
      setRowError(fa ? 'ذخیرهٔ قیمت با خطا مواجه شد.' : 'Could not save the price.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <tr className="border-b border-line last:border-b-0">
      <td className="px-4 py-3">
        <span className="block font-medium text-charcoal">{fa ? pkg.nameFa || pkg.name : pkg.name}</span>
        <span className="block text-[11px] text-stone">{fa ? pkg.name : pkg.nameFa}</span>
      </td>
      <td className="px-4 py-3 text-[12px] uppercase tracking-[0.14em] text-stone">{pkg.billing}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min="0"
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={fa ? 'بر اساس درخواست' : 'On request'}
            className="w-36"
            aria-label={fa ? 'قیمت پکیج' : 'Package price'}
          />
          <span className="text-[11px] text-stone">{pkg.currency}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <Button variant="brass" size="sm" disabled={saving} onClick={() => void save()}>
          {saving ? (fa ? 'در حال ذخیره…' : 'Saving…') : fa ? 'ذخیره' : 'Save'}
        </Button>
        {rowError && <p className="mt-2 text-[11px] text-red-900">{rowError}</p>}
      </td>
    </tr>
  );
}

export default function AdminSettings() {
  const { fa } = useI18n();
  const { data, loading, error, reload } = useFetch<SettingsData>('/admin/settings');
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!data?.settings) return;
    const next: Record<string, string> = {};
    for (const key of SETTING_KEYS) next[key.key] = '';
    for (const entry of data.settings) next[entry.key] = entry.value;
    setValues(next);
  }, [data]);

  const saveSettings = async () => {
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      await put('/admin/settings', values);
      await reload();
      setSaved(true);
    } catch {
      setSaveError(fa ? 'ذخیرهٔ تنظیمات با خطا مواجه شد.' : 'Could not save the settings.');
    } finally {
      setSaving(false);
    }
  };

  const packages = data?.packages ?? [];

  return (
    <div className="mx-auto max-w-4xl">
      <SectionHeading
        eyebrow={fa ? 'مدیریت استودیو' : 'Studio admin'}
        title={fa ? 'تنظیمات' : 'Settings'}
        body={
          fa
            ? 'اطلاعات تماس، زبان و مالیات سایت. قیمت پکیج‌ها در همین صفحه تنظیم می‌شود و هرگز در کد ثابت نیست.'
            : 'Company details, locale and tax for the site. Package prices live here and are never hardcoded.'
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
          <section className="mt-10 border border-line bg-cream p-6">
            <h3 className="display mb-5 text-lg">{fa ? 'تنظیمات سایت' : 'Site settings'}</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {SETTING_KEYS.map((setting) => (
                <Field
                  key={setting.key}
                  label={fa ? setting.fa : setting.en}
                  className={setting.key === 'company_address' ? 'sm:col-span-2' : undefined}
                >
                  <Input
                    type={setting.type === 'number' ? 'number' : 'text'}
                    value={values[setting.key] ?? ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [setting.key]: e.target.value }))}
                  />
                </Field>
              ))}
            </div>
            {saveError && <p className="mt-4 text-[12px] text-red-900">{saveError}</p>}
            {saved && !saveError && (
              <p className="mt-4 text-[12px] text-emerald-900">{fa ? 'تنظیمات ذخیره شد.' : 'Settings saved.'}</p>
            )}
            <div className="mt-5 flex items-center justify-end">
              <Button variant="brass" size="sm" disabled={saving} onClick={() => void saveSettings()}>
                {saving ? (fa ? 'در حال ذخیره…' : 'Saving…') : fa ? 'ذخیرهٔ تنظیمات' : 'Save settings'}
              </Button>
            </div>
          </section>

          <section className="mt-12">
            <h3 className="display mb-2 text-lg">{fa ? 'پکیج‌ها و قیمت‌ها' : 'Packages and prices'}</h3>
            <p className="mb-5 max-w-2xl text-[12px] text-stone">
              {fa
                ? 'قیمت هر پکیج فقط در همین بخش تنظیم می‌شود و در هیچ جای کد به‌صورت ثابت نوشته نمی‌شود. مقدار خالی یعنی «بر اساس درخواست».'
                : 'Prices are configured here and never hardcoded anywhere in the app. Leave the field empty to show “on request”.'}
            </p>
            {packages.length === 0 ? (
              <EmptyState title={fa ? 'پکیجی وجود ندارد' : 'No packages'} />
            ) : (
              <div className="overflow-x-auto border border-line bg-cream">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line">
                      <th className="px-4 py-3 text-start label">{fa ? 'پکیج' : 'Package'}</th>
                      <th className="px-4 py-3 text-start label">{fa ? 'صورت‌حساب' : 'Billing'}</th>
                      <th className="px-4 py-3 text-start label">{fa ? 'قیمت' : 'Price'}</th>
                      <th className="px-4 py-3 text-start label">{fa ? 'اقدام' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {packages.map((pkg) => (
                      <PackageRow key={pkg.id} pkg={pkg} fa={fa} onSaved={reload} />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
