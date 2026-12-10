import type { PriceUnit } from '@/db/schema';

export function formatMoney(cents: number): string {
  const dollars = cents / 100;
  return `$${dollars.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(dollars) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function priceUnitWord(unit: PriceUnit, count = 1): string {
  if (unit === 'couple') return count === 1 ? 'couple' : 'couples';
  return count === 1 ? 'guest' : 'guests';
}

export function formatPrice(service: { priceCents: number | null; priceLabel: string | null; priceUnit: PriceUnit }): string {
  if (service.priceLabel) return service.priceLabel;
  if (service.priceCents == null) return 'Pricing varies';
  return `${formatMoney(service.priceCents)}${service.priceUnit === 'couple' ? ' / couple' : ''}`;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const parts = [];
  if (h) parts.push(`${h} hr${h > 1 ? 's' : ''}`);
  if (m) parts.push(`${m} min`);
  return parts.join(' ');
}
