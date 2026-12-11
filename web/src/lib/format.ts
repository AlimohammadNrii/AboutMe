const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']

export const toFa = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined) return '—'
  return String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)])
}

export const groupDigits = (value: number): string =>
  value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬')

export const formatPrice = (price: number | null): string => {
  if (!price) return 'استعلام قیمت'
  if (price >= 1_000_000_000) {
    const billions = price / 1_000_000_000
    const rounded = Number.isInteger(billions) ? billions : Number(billions.toFixed(1))
    return `${toFa(groupDigits(rounded))} میلیارد تومان`
  }
  return `${toFa(groupDigits(price))} تومان`
}

export const formatArea = (area: number | null): string => (area ? `${toFa(area)} مترمربع` : '—')

export const formatDate = (value: string): string => {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(value))
  } catch {
    return value
  }
}

export const paragraphs = (text: string | null): string[] =>
  (text ?? '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
