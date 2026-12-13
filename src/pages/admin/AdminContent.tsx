import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useI18n } from '../../lib/i18n';
import { useFetch } from '../../lib/useFetch';
import { patch, post, del } from '../../lib/api';
import {
  Button,
  EmptyState,
  Field,
  Input,
  Modal,
  SectionHeading,
  Spinner,
  Tabs,
  Textarea,
} from '../../components/ui/primitives';

type ContentType = 'portfolio' | 'testimonials' | 'faqs' | 'posts';

type FieldDef = {
  key: string;
  en: string;
  fa: string;
  type: 'text' | 'textarea' | 'number';
  required?: boolean;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ContentRow = any;

const CONFIG: Record<ContentType, { inline: FieldDef[]; create: FieldDef[] }> = {
  portfolio: {
    inline: [
      { key: 'title', en: 'Title', fa: 'عنوان', type: 'text' },
      { key: 'titleFa', en: 'Title (Persian)', fa: 'عنوان (فارسی)', type: 'text' },
      { key: 'subtitle', en: 'Subtitle', fa: 'زیرعنوان', type: 'text' },
      { key: 'category', en: 'Category', fa: 'دسته', type: 'text' },
      { key: 'style', en: 'Style', fa: 'سبک', type: 'text' },
      { key: 'year', en: 'Year', fa: 'سال', type: 'number' },
      { key: 'area', en: 'Area (m²)', fa: 'متراژ (م²)', type: 'number' },
      { key: 'location', en: 'Location', fa: 'موقعیت', type: 'text' },
      { key: 'description', en: 'Description', fa: 'توضیحات', type: 'textarea' },
    ],
    create: [
      { key: 'id', en: 'ID', fa: 'شناسه', type: 'text', required: true },
      { key: 'slug', en: 'Slug', fa: 'نامک', type: 'text', required: true },
      { key: 'title', en: 'Title', fa: 'عنوان', type: 'text', required: true },
      { key: 'titleFa', en: 'Title (Persian)', fa: 'عنوان (فارسی)', type: 'text', required: true },
      { key: 'subtitle', en: 'Subtitle', fa: 'زیرعنوان', type: 'text', required: true },
      { key: 'subtitleFa', en: 'Subtitle (Persian)', fa: 'زیرعنوان (فارسی)', type: 'text', required: true },
      { key: 'category', en: 'Category', fa: 'دسته', type: 'text', required: true },
      { key: 'style', en: 'Style', fa: 'سبک', type: 'text', required: true },
      { key: 'propertyType', en: 'Property type', fa: 'نوع ملک', type: 'text', required: true },
      { key: 'area', en: 'Area (m²)', fa: 'متراژ (م²)', type: 'number', required: true },
      { key: 'location', en: 'Location', fa: 'موقعیت', type: 'text', required: true },
      { key: 'locationFa', en: 'Location (Persian)', fa: 'موقعیت (فارسی)', type: 'text', required: true },
      { key: 'year', en: 'Year', fa: 'سال', type: 'number', required: true },
      { key: 'description', en: 'Description', fa: 'توضیحات', type: 'textarea', required: true },
      { key: 'descriptionFa', en: 'Description (Persian)', fa: 'توضیحات (فارسی)', type: 'textarea', required: true },
    ],
  },
  testimonials: {
    inline: [
      { key: 'name', en: 'Name', fa: 'نام', type: 'text' },
      { key: 'nameFa', en: 'Name (Persian)', fa: 'نام (فارسی)', type: 'text' },
      { key: 'role', en: 'Role', fa: 'سمت', type: 'text' },
      { key: 'quote', en: 'Quote', fa: 'نقل قول', type: 'textarea' },
      { key: 'quoteFa', en: 'Quote (Persian)', fa: 'نقل قول (فارسی)', type: 'textarea' },
      { key: 'rating', en: 'Rating', fa: 'امتیاز', type: 'number' },
    ],
    create: [
      { key: 'name', en: 'Name', fa: 'نام', type: 'text', required: true },
      { key: 'nameFa', en: 'Name (Persian)', fa: 'نام (فارسی)', type: 'text', required: true },
      { key: 'role', en: 'Role', fa: 'سمت', type: 'text', required: true },
      { key: 'roleFa', en: 'Role (Persian)', fa: 'سمت (فارسی)', type: 'text', required: true },
      { key: 'quote', en: 'Quote', fa: 'نقل قول', type: 'textarea', required: true },
      { key: 'quoteFa', en: 'Quote (Persian)', fa: 'نقل قول (فارسی)', type: 'textarea', required: true },
    ],
  },
  faqs: {
    inline: [
      { key: 'question', en: 'Question', fa: 'پرسش', type: 'text' },
      { key: 'questionFa', en: 'Question (Persian)', fa: 'پرسش (فارسی)', type: 'text' },
      { key: 'answer', en: 'Answer', fa: 'پاسخ', type: 'textarea' },
      { key: 'answerFa', en: 'Answer (Persian)', fa: 'پاسخ (فارسی)', type: 'textarea' },
    ],
    create: [
      { key: 'question', en: 'Question', fa: 'پرسش', type: 'text', required: true },
      { key: 'questionFa', en: 'Question (Persian)', fa: 'پرسش (فارسی)', type: 'text', required: true },
      { key: 'answer', en: 'Answer', fa: 'پاسخ', type: 'textarea', required: true },
      { key: 'answerFa', en: 'Answer (Persian)', fa: 'پاسخ (فارسی)', type: 'textarea', required: true },
    ],
  },
  posts: {
    inline: [
      { key: 'title', en: 'Title', fa: 'عنوان', type: 'text' },
      { key: 'titleFa', en: 'Title (Persian)', fa: 'عنوان (فارسی)', type: 'text' },
      { key: 'excerpt', en: 'Excerpt', fa: 'خلاصه', type: 'textarea' },
      { key: 'excerptFa', en: 'Excerpt (Persian)', fa: 'خلاصه (فارسی)', type: 'textarea' },
      { key: 'body', en: 'Body', fa: 'متن', type: 'textarea' },
      { key: 'bodyFa', en: 'Body (Persian)', fa: 'متن (فارسی)', type: 'textarea' },
    ],
    create: [
      { key: 'slug', en: 'Slug', fa: 'نامک', type: 'text', required: true },
      { key: 'title', en: 'Title', fa: 'عنوان', type: 'text', required: true },
      { key: 'titleFa', en: 'Title (Persian)', fa: 'عنوان (فارسی)', type: 'text', required: true },
      { key: 'excerpt', en: 'Excerpt', fa: 'خلاصه', type: 'textarea', required: true },
      { key: 'excerptFa', en: 'Excerpt (Persian)', fa: 'خلاصه (فارسی)', type: 'textarea', required: true },
      { key: 'body', en: 'Body', fa: 'متن', type: 'textarea', required: true },
      { key: 'bodyFa', en: 'Body (Persian)', fa: 'متن (فارسی)', type: 'textarea', required: true },
    ],
  },
};

const fieldLabel = (field: FieldDef, fa: boolean) => (fa ? field.fa : field.en);

function ContentCard({
  type,
  item,
  fa,
  onSaved,
}: {
  type: ContentType;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  item: ContentRow;
  fa: boolean;
  onSaved: () => Promise<void>;
}) {
  const fields = CONFIG[type].inline;
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const field of fields) initial[field.key] = item?.[field.key] == null ? '' : String(item[field.key]);
    return initial;
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);

  const save = async () => {
    setSaving(true);
    setRowError(null);
    try {
      const body: Record<string, unknown> = {};
      for (const field of fields) {
        body[field.key] = field.type === 'number' ? Number(values[field.key]) || 0 : values[field.key];
      }
      await patch(`/admin/content/${type}/${item.id}`, body);
      await onSaved();
    } catch {
      setRowError(fa ? 'ذخیره با خطا مواجه شد.' : 'Could not save the changes.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    const label = fa ? 'این مورد حذف شود؟' : 'Delete this item?';
    if (!window.confirm(label)) return;
    setDeleting(true);
    setRowError(null);
    try {
      await del(`/admin/content/${type}/${item.id}`);
      await onSaved();
    } catch {
      setRowError(fa ? 'حذف با خطا مواجه شد.' : 'Could not delete the item.');
      setDeleting(false);
    }
  };

  const title = item?.title || item?.question || item?.name || item?.slug || item?.id;

  return (
    <div className="border border-line bg-cream p-5">
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="display truncate text-lg text-charcoal">{String(title)}</p>
        <span className="text-[10px] uppercase tracking-[0.16em] text-stone">{String(item?.id ?? '')}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map((field) => (
          <Field
            key={field.key}
            label={fieldLabel(field, fa)}
            className={field.type === 'textarea' ? 'sm:col-span-2' : undefined}
          >
            {field.type === 'textarea' ? (
              <Textarea
                value={values[field.key]}
                onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
              />
            ) : (
              <Input
                type={field.type === 'number' ? 'number' : 'text'}
                value={values[field.key]}
                onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
              />
            )}
          </Field>
        ))}
      </div>
      {rowError && <p className="mt-3 text-[12px] text-red-900">{rowError}</p>}
      <div className="mt-4 flex items-center justify-end gap-3">
        <Button variant="danger" size="sm" disabled={deleting} onClick={() => void remove()}>
          {deleting ? (fa ? 'در حال حذف…' : 'Deleting…') : fa ? 'حذف' : 'Delete'}
        </Button>
        <Button variant="brass" size="sm" disabled={saving} onClick={() => void save()}>
          {saving ? (fa ? 'در حال ذخیره…' : 'Saving…') : fa ? 'ذخیره' : 'Save'}
        </Button>
      </div>
    </div>
  );
}

function NewItemModal({
  type,
  fa,
  onClose,
  onSaved,
}: {
  type: ContentType;
  fa: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const fields = CONFIG[type].create;
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const field of fields) initial[field.key] = '';
    return initial;
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async () => {
    const missing = fields.filter((field) => field.required && !values[field.key].trim());
    if (missing.length) {
      setFormError(
        fa ? `تکمیل این فیلدها الزامی است: ${missing.map((f) => f.fa).join('، ')}` : `Required: ${missing.map((f) => f.en).join(', ')}`,
      );
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const body: Record<string, unknown> = {};
      for (const field of fields) {
        body[field.key] = field.type === 'number' ? Number(values[field.key]) || 0 : values[field.key];
      }
      await post(`/admin/content/${type}`, body);
      await onSaved();
      onClose();
    } catch {
      setFormError(fa ? 'ایجاد مورد جدید با خطا مواجه شد. شناسه ممکن است تکراری باشد.' : 'Could not create the item. The id may already exist.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <Field
            key={field.key}
            label={fieldLabel(field, fa)}
            required={field.required}
            className={field.type === 'textarea' ? 'sm:col-span-2' : undefined}
          >
            {field.type === 'textarea' ? (
              <Textarea
                value={values[field.key]}
                onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
              />
            ) : (
              <Input
                type={field.type === 'number' ? 'number' : 'text'}
                value={values[field.key]}
                onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
              />
            )}
          </Field>
        ))}
      </div>
      {formError && <p className="text-[12px] text-red-900">{formError}</p>}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="quiet" size="sm" onClick={onClose}>
          {fa ? 'انصراف' : 'Cancel'}
        </Button>
        <Button variant="brass" size="sm" disabled={saving} onClick={() => void submit()}>
          {saving ? (fa ? 'در حال ایجاد…' : 'Creating…') : fa ? 'ایجاد' : 'Create'}
        </Button>
      </div>
    </div>
  );
}

export default function AdminContent() {
  const { fa } = useI18n();
  const [tab, setTab] = useState<ContentType>('portfolio');
  const { data, loading, error, reload } = useFetch<{ items: ContentRow[] }>(`/admin/content/${tab}`, [tab]);
  const [modalOpen, setModalOpen] = useState(false);

  const tabs = [
    { key: 'portfolio', label: fa ? 'نمونه‌کارها' : 'Portfolio' },
    { key: 'testimonials', label: fa ? 'نظرات مشتریان' : 'Testimonials' },
    { key: 'faqs', label: fa ? 'پرسش‌های متداول' : 'FAQs' },
    { key: 'posts', label: fa ? 'وبلاگ' : 'Posts' },
  ];

  const items = data?.items ?? [];

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeading
        eyebrow={fa ? 'مدیریت استودیو' : 'Studio admin'}
        title={fa ? 'محتوا' : 'Content'}
        body={
          fa
            ? 'نمونه‌کارها، نظرات مشتریان، پرسش‌های متداول و نوشته‌های وبلاگ سایت.'
            : 'Portfolio projects, testimonials, FAQs and blog posts shown on the site.'
        }
        action={
          <Button variant="brass" size="sm" onClick={() => setModalOpen(true)}>
            <Plus size={14} strokeWidth={1.5} className="inline" />
            <span className="ms-2">{fa ? 'مورد جدید' : 'New'}</span>
          </Button>
        }
      />

      <Tabs className="mt-8" tabs={tabs} value={tab} onChange={(key) => setTab(key as ContentType)} />

      {error && (
        <p className="mt-6 border border-red-900/20 bg-red-900/5 px-4 py-3 text-[12px] text-red-900">
          {fa ? 'خطا در دریافت داده‌ها:' : 'Failed to load data:'} {error}
        </p>
      )}

      {loading && !data ? (
        <div className="mt-12 flex justify-center">
          <Spinner label={fa ? 'در حال بارگذاری…' : 'Loading…'} />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10">
          <EmptyState title={fa ? 'موردی یافت نشد' : 'Nothing here yet'} body={fa ? 'با دکمهٔ «مورد جدید» شروع کنید.' : 'Use “New” to add the first entry.'} />
        </div>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {items.map((item) => (
            <ContentCard key={String(item.id)} type={tab} item={item} fa={fa} onSaved={reload} />
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={fa ? 'مورد جدید' : 'New entry'} wide>
        <NewItemModal key={tab} type={tab} fa={fa} onClose={() => setModalOpen(false)} onSaved={reload} />
      </Modal>
    </div>
  );
}
