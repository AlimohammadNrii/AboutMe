import type { ContentKey } from './types';

export type FieldType = 'text' | 'textarea' | 'image' | 'link' | 'stringList' | 'list' | 'select';

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  itemFields?: FieldDef[];
  itemLabelKey?: string;
  options?: { label: string; value: string }[];
}

export interface SectionDef {
  key: ContentKey;
  title: string;
  description?: string;
  fields: FieldDef[];
}

/** Describes the editable homepage content for the admin content editor. */
export const CONTENT_SECTIONS: SectionDef[] = [
  {
    key: 'brand',
    title: 'هویت برند',
    description: 'نام مجموعه و شعار آن در سراسر سایت نمایش داده می‌شود.',
    fields: [
      { key: 'name', label: 'نام مجموعه', type: 'text' },
      { key: 'latinName', label: 'نام لاتین (زیر لوگو)', type: 'text' },
      { key: 'tagline', label: 'شعار کوتاه', type: 'text' },
    ],
  },
  {
    key: 'hero',
    title: 'بخش اصلی (هیرو)',
    description: 'تیتر بزرگ، متن‌ها، دکمه‌ها و تصویر اصلی صفحه نخست.',
    fields: [
      { key: 'headline', label: 'تیتر اصلی', type: 'text' },
      { key: 'subtitle', label: 'زیرتیتر', type: 'text' },
      { key: 'description', label: 'توضیح کوتاه', type: 'textarea' },
      { key: 'image', label: 'تصویر اصلی', type: 'image' },
      { key: 'primaryCta', label: 'دکمه اصلی', type: 'link' },
      { key: 'secondaryCta', label: 'دکمه دوم', type: 'link' },
      { key: 'cardTitle', label: 'عنوان کارت مشاوره', type: 'text' },
      { key: 'cardText', label: 'متن کارت مشاوره', type: 'textarea' },
      { key: 'cardCta', label: 'دکمه کارت مشاوره', type: 'link' },
    ],
  },
  {
    key: 'stats',
    title: 'آمار مجموعه',
    description: 'ارقام نمونه هستند؛ تا زمان دریافت آمار واقعی، از پنل قابل ویرایش‌اند.',
    fields: [
      { key: 'note', label: 'یادداشت زیر آمار', type: 'text' },
      {
        key: 'items',
        label: 'آمارها',
        type: 'list',
        itemLabelKey: 'label',
        itemFields: [
          { key: 'value', label: 'عدد', type: 'text' },
          { key: 'label', label: 'عنوان', type: 'text' },
        ],
      },
    ],
  },
  {
    key: 'projectsSection',
    title: 'بخش پروژه‌ها',
    description: 'عنوان و متن معرفی بخش پروژه‌های صفحه نخست.',
    fields: [
      { key: 'eyebrow', label: 'برچسب بالای عنوان', type: 'text' },
      { key: 'title', label: 'عنوان', type: 'text' },
      { key: 'text', label: 'توضیح', type: 'textarea' },
      { key: 'featuredLabel', label: 'برچسب پروژه شاخص', type: 'text' },
      { key: 'detailsLabel', label: 'متن دکمه جزئیات', type: 'text' },
      { key: 'allLabel', label: 'متن لینک همه پروژه‌ها', type: 'text' },
    ],
  },
  {
    key: 'servicesSection',
    title: 'بخش خدمات',
    description: 'عنوان و متن معرفی خدمات در صفحه نخست و صفحه خدمات.',
    fields: [
      { key: 'eyebrow', label: 'برچسب بالای عنوان', type: 'text' },
      { key: 'title', label: 'عنوان', type: 'text' },
      { key: 'text', label: 'توضیح', type: 'textarea' },
    ],
  },
  {
    key: 'about',
    title: 'درباره مجموعه',
    description: 'معرفی مجموعه در صفحه نخست و صفحه درباره ما.',
    fields: [
      { key: 'eyebrow', label: 'برچسب بالای عنوان', type: 'text' },
      { key: 'title', label: 'عنوان', type: 'text' },
      { key: 'paragraphs', label: 'پاراگراف‌ها', type: 'stringList' },
      { key: 'image', label: 'تصویر', type: 'image' },
      { key: 'imageCaption', label: 'عنوان تصویر', type: 'text' },
      { key: 'buttonLabel', label: 'متن دکمه', type: 'text' },
      { key: 'buttonHref', label: 'لینک دکمه', type: 'text' },
    ],
  },
  {
    key: 'gallery',
    title: 'گالری معماری',
    fields: [
      { key: 'eyebrow', label: 'برچسب بالای عنوان', type: 'text' },
      { key: 'title', label: 'عنوان', type: 'text' },
      { key: 'text', label: 'توضیح', type: 'textarea' },
      {
        key: 'items',
        label: 'تصاویر گالری',
        type: 'list',
        itemLabelKey: 'caption',
        itemFields: [
          { key: 'image', label: 'تصویر', type: 'image' },
          { key: 'caption', label: 'عنوان', type: 'text' },
          { key: 'category', label: 'دسته‌بندی', type: 'text' },
          {
            key: 'size',
            label: 'اندازه در چیدمان',
            type: 'select',
            options: [
              { label: 'معمولی', value: 'normal' },
              { label: 'بلند', value: 'tall' },
              { label: 'عریض', value: 'wide' },
            ],
          },
        ],
      },
    ],
  },
  {
    key: 'why',
    title: 'چرا ما؟',
    fields: [
      { key: 'eyebrow', label: 'برچسب بالای عنوان', type: 'text' },
      { key: 'title', label: 'عنوان', type: 'text' },
      { key: 'text', label: 'توضیح', type: 'textarea' },
      {
        key: 'items',
        label: 'دلایل',
        type: 'list',
        itemLabelKey: 'title',
        itemFields: [
          { key: 'title', label: 'عنوان', type: 'text' },
          { key: 'description', label: 'توضیح', type: 'textarea' },
        ],
      },
    ],
  },
  {
    key: 'contact',
    title: 'تماس و مشاوره',
    description: 'اطلاعات تماس نمونه است؛ با اطلاعات واقعی دفتر جایگزین شود.',
    fields: [
      { key: 'eyebrow', label: 'برچسب بالای عنوان', type: 'text' },
      { key: 'title', label: 'عنوان', type: 'text' },
      { key: 'text', label: 'توضیح', type: 'textarea' },
      { key: 'phoneLabel', label: 'برچسب شماره تماس', type: 'text' },
      { key: 'phone', label: 'شماره تماس', type: 'text' },
      { key: 'emailLabel', label: 'برچسب ایمیل', type: 'text' },
      { key: 'email', label: 'ایمیل', type: 'text' },
      { key: 'addressLabel', label: 'برچسب نشانی', type: 'text' },
      { key: 'address', label: 'نشانی', type: 'text' },
      { key: 'hoursLabel', label: 'برچسب ساعات پاسخ‌گویی', type: 'text' },
      { key: 'hours', label: 'ساعات پاسخ‌گویی', type: 'text' },
      { key: 'formNote', label: 'یادداشت زیر فرم', type: 'text' },
      { key: 'submitLabel', label: 'متن دکمه ارسال', type: 'text' },
    ],
  },
  {
    key: 'footer',
    title: 'فوتر',
    fields: [
      { key: 'about', label: 'معرفی کوتاه', type: 'textarea' },
      { key: 'copyright', label: 'متن کپی‌رایت', type: 'text' },
      {
        key: 'socials',
        label: 'شبکه‌های اجتماعی',
        type: 'list',
        itemLabelKey: 'label',
        itemFields: [
          { key: 'label', label: 'نام', type: 'text' },
          { key: 'href', label: 'لینک', type: 'text' },
        ],
      },
    ],
  },
  {
    key: 'seo',
    title: 'عنوان و توضیح سایت (سئو)',
    fields: [
      { key: 'title', label: 'عنوان صفحه نخست', type: 'text' },
      { key: 'description', label: 'توضیح متا', type: 'textarea' },
    ],
  },
];
