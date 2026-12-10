import { getUpcomingOccurrences, listSchedules, listServices, parseDays, type Occurrence } from '@/db/booking';
import type { Schedule, Service as ServiceRow } from '@/db/schema';
import type { Service } from './services';
import { LINKS } from './zenith';
import { formatDuration, formatPrice } from './format';
import { describeDays, formatHhmm, formatStudioDateTime } from './time';

function scheduleLabel(rules: Schedule[]): string | null {
  const active = rules.filter((r) => r.active);
  if (!active.length) return null;
  const byTime = new Map<string, number[]>();
  for (const r of active) byTime.set(r.startTime, [...(byTime.get(r.startTime) || []), ...parseDays(r)]);
  return [...byTime.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([time, days]) => `${describeDays([...new Set(days)])} · ${formatHhmm(time)}`)
    .join(' & ');
}

function toView(row: ServiceRow, rules: Schedule[], next: Occurrence | undefined): Service {
  const recurring = scheduleLabel(rules);
  const dated = !recurring && next;
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    summary: row.summary || '',
    schedule: recurring ?? (row.bookingMode === 'request' ? 'Choose your preferred time' : null),
    image: row.imageUrl,
    duration: formatDuration(row.durationMinutes),
    price: formatPrice(row),
    startsAt: next ? next.startsAt.toISOString() : null,
    dateLabel: dated ? formatStudioDateTime(next.startsAt) : null,
    spotsLeft: next ? next.remaining : null,
    requestOnly: row.bookingMode === 'request',
    group: row.category,
    atYourLocation: row.locationType === 'customer',
    bookingUrl: LINKS.book(row.slug),
  };
}

/**
 * Loads the public catalog. Scheduled services with no upcoming dates are
 * hidden (e.g. a past one-off event); request-only services always show.
 */
export async function loadCatalog(): Promise<{ services: Service[]; events: Service[] }> {
  const rows = await listServices();
  const [rules, occurrences] = await Promise.all([listSchedules(rows.map((r) => r.id)), getUpcomingOccurrences(rows)]);
  const nextOpen = new Map<string, Occurrence>();
  const nextAny = new Map<string, Occurrence>();
  for (const o of occurrences) {
    if (!nextAny.has(o.serviceId)) nextAny.set(o.serviceId, o);
    if (o.remaining > 0 && !nextOpen.has(o.serviceId)) nextOpen.set(o.serviceId, o);
  }
  const services = rows
    .filter((r) => r.bookingMode === 'request' || nextAny.has(r.id))
    .map((r) =>
      toView(
        r,
        rules.filter((x) => x.serviceId === r.id),
        nextOpen.get(r.id) ?? nextAny.get(r.id),
      ),
    );
  const events = services
    .filter((s) => s.group === 'events' && s.startsAt)
    .sort((a, b) => (a.startsAt as string).localeCompare(b.startsAt as string));
  return { services, events };
}
