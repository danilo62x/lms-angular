const LOCALE_MAP: Record<string, { locale: string; currency: string }> = {
  'pt-BR': { locale: 'pt-BR', currency: 'BRL' },
  en: { locale: 'en-US', currency: 'USD' },
  es: { locale: 'es-ES', currency: 'EUR' },
};

function cfg(lang: string) {
  return LOCALE_MAP[lang] ?? LOCALE_MAP['pt-BR'];
}

/** Format a price respecting the active i18n language. */
export function formatPrice(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(cfg(lang).locale, {
    style: 'currency',
    currency: cfg(lang).currency,
  }).format(value);
}

/** Compact number formatting (1.2k, 3.4M). */
export function formatCompact(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(cfg(lang).locale, { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function formatNumber(value: number, lang = 'pt-BR'): string {
  return new Intl.NumberFormat(cfg(lang).locale).format(value);
}

/** Percentage discount between an old and current price. */
export function discountPercent(price: number, priceOld?: number): number {
  if (!priceOld || priceOld <= price) return 0;
  return Math.round(((priceOld - price) / priceOld) * 100);
}

/** Human-readable duration from minutes → "1h 20m" / "45m". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

/** Hours → "12h" / "12,5h" style label. */
export function formatHours(hours: number, lang = 'pt-BR'): string {
  return `${new Intl.NumberFormat(cfg(lang).locale, { maximumFractionDigits: 1 }).format(hours)}h`;
}

const RTF: Record<string, string> = { 'pt-BR': 'pt-BR', en: 'en-US', es: 'es-ES' };

/** Relative time ("há 3 dias") from an ISO date. */
export function fromNow(iso: string, lang = 'pt-BR'): string {
  const date = new Date(iso);
  const diff = (date.getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(RTF[lang] ?? 'pt-BR', { numeric: 'auto' });
  const abs = Math.abs(diff);
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 2592000) return rtf.format(Math.round(diff / 86400), 'day');
  if (abs < 31536000) return rtf.format(Math.round(diff / 2592000), 'month');
  return rtf.format(Math.round(diff / 31536000), 'year');
}

export function formatDate(iso: string, lang = 'pt-BR'): string {
  return new Intl.DateTimeFormat(cfg(lang).locale, { dateStyle: 'medium' }).format(new Date(iso));
}
