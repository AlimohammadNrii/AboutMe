/** Unit conversion + formatting. All internal geometry is metres. */
export type UnitKey = 'm' | 'cm' | 'mm' | 'ft' | 'in';

const PER_METRE: Record<UnitKey, number> = { m: 1, cm: 100, mm: 1000, ft: 3.28084, in: 39.3701 };

export const toUnit = (metres: number, unit: UnitKey) => metres * PER_METRE[unit];
export const fromUnit = (value: number, unit: UnitKey) => value / PER_METRE[unit];

export const unitSuffix = (unit: UnitKey, fa: boolean) => {
  const map: Record<UnitKey, [string, string]> = {
    m: ['m', 'م'],
    cm: ['cm', 'سم'],
    mm: ['mm', 'مم'],
    ft: ['ft', 'فوت'],
    in: ['in', 'اینچ'],
  };
  return fa ? map[unit][1] : map[unit][0];
};

const fmtNumber = (value: number, fa: boolean, digits = 2) =>
  new Intl.NumberFormat(fa ? 'fa-IR' : 'en-GB', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);

export const formatLength = (metres: number, unit: UnitKey, fa: boolean, digits = 2) =>
  `${fmtNumber(toUnit(metres, unit), fa, digits)} ${unitSuffix(unit, fa)}`;

export const formatArea = (m2: number, fa: boolean) =>
  `${fmtNumber(m2, fa, 2)} ${fa ? 'م²' : 'm²'}`;

export const formatPrice = (value: number, fa: boolean, currency = 'EUR') => {
  try {
    return new Intl.NumberFormat(fa ? 'fa-IR' : 'en-GB', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `€${Math.round(value)}`;
  }
};

export const formatDate = (value: string | Date, fa: boolean) => {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

export const formatDateTime = (value: string | Date, fa: boolean) => {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(fa ? 'fa-IR' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const relativeTime = (value: string, fa: boolean) => {
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return fa ? 'همین حالا' : 'just now';
  if (mins < 60) return fa ? `${fmtNumber(mins, true, 0)} دقیقه پیش` : `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return fa ? `${fmtNumber(hours, true, 0)} ساعت پیش` : `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return fa ? `${fmtNumber(days, true, 0)} روز پیش` : `${days}d ago`;
  return formatDate(value, fa);
};

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const round = (v: number, step = 0.01) => Math.round(v / step) * step;
export const uid = (prefix = 'id') => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

/** Portfolio rows store their image list as JSON; the first entry is the scene variant. */
export const firstVariant = (images: string, fallback = 'living') => {
  try {
    const parsed = JSON.parse(images);
    return Array.isArray(parsed) && parsed[0] ? String(parsed[0]) : fallback;
  } catch {
    return fallback;
  }
};

export const parseList = <T,>(value: string | null | undefined, fallback: T[] = []): T[] => {
  if (!value) return fallback;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
};
