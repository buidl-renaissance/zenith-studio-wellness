import { randomUUID } from 'crypto';
import { eq, sql } from 'drizzle-orm';
import { db } from './drizzle';
import {
  bookings,
  schedules,
  services,
  BOOKING_MODES,
  LOCATION_TYPES,
  PRICE_UNITS,
  SERVICE_CATEGORIES,
  type Schedule,
  type Service,
} from './schema';

export type ServiceInput = Omit<Service, 'id' | 'createdAt' | 'updatedAt'>;

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const YMD_RE = /^\d{4}-\d{2}-\d{2}$/;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const optStr = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const int = (v: unknown) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.round(n) : null;
};

function oneOf<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(v as T) ? (v as T) : fallback;
}

/** Validates admin input for a service. Returns field errors or a clean record. */
export function parseServiceInput(body: Record<string, unknown>): { errors: Record<string, string> } | { value: ServiceInput } {
  const errors: Record<string, string> = {};
  const name = str(body.name);
  if (!name) errors.name = 'Name is required';
  const slug = str(body.slug) || slugify(name);
  if (!SLUG_RE.test(slug)) errors.slug = 'Use lowercase letters, numbers and dashes';
  const priceCents = body.price === '' || body.price == null ? null : int(Number(body.price) * 100);
  if (body.price !== '' && body.price != null && (priceCents == null || priceCents < 0)) errors.price = 'Enter a valid price';
  const durationMinutes = int(body.durationMinutes) ?? 60;
  if (durationMinutes < 5 || durationMinutes > 24 * 60) errors.durationMinutes = 'Between 5 minutes and 24 hours';
  const capacity = int(body.capacity) ?? 1;
  if (capacity < 1 || capacity > 500) errors.capacity = 'Between 1 and 500';
  const maxPartySize = int(body.maxPartySize) ?? 1;
  if (maxPartySize < 1 || maxPartySize > 100) errors.maxPartySize = 'Between 1 and 100';
  const imageUrl = optStr(body.imageUrl);
  if (imageUrl && !/^(\/|https:\/\/)/.test(imageUrl)) errors.imageUrl = 'Upload an image or use an https URL';

  if (Object.keys(errors).length) return { errors };
  return {
    value: {
      slug,
      name,
      category: oneOf(body.category, SERVICE_CATEGORIES, 'weekly'),
      summary: optStr(body.summary),
      description: str(body.description),
      priceCents,
      priceLabel: optStr(body.priceLabel),
      priceUnit: oneOf(body.priceUnit, PRICE_UNITS, 'person'),
      durationMinutes,
      capacity,
      maxPartySize,
      bookingMode: oneOf(body.bookingMode, BOOKING_MODES, 'scheduled'),
      locationType: oneOf(body.locationType, LOCATION_TYPES, 'studio'),
      imageUrl,
      active: body.active === undefined ? true : Boolean(body.active),
      sortOrder: int(body.sortOrder) ?? 0,
    },
  };
}

export async function createService(value: ServiceInput): Promise<Service> {
  const now = new Date();
  const [row] = await db
    .insert(services)
    .values({ ...value, id: randomUUID(), createdAt: now, updatedAt: now })
    .returning();
  return row;
}

export async function updateService(id: string, value: Partial<ServiceInput>): Promise<Service | null> {
  const [row] = await db
    .update(services)
    .set({ ...value, updatedAt: new Date() })
    .where(eq(services.id, id))
    .returning();
  return row ?? null;
}

/** Deletes a service with no bookings; otherwise archives it so booking history stays intact. */
export async function deleteOrArchiveService(id: string): Promise<'deleted' | 'archived'> {
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(bookings).where(eq(bookings.serviceId, id));
  if (Number(n) > 0) {
    await updateService(id, { active: false });
    return 'archived';
  }
  await db.delete(services).where(eq(services.id, id));
  return 'deleted';
}

export interface ScheduleInput {
  daysOfWeek: number[];
  startTime: string;
  capacity: number | null;
  startsOn: string | null;
  endsOn: string | null;
  active: boolean;
}

export function parseScheduleInput(body: Record<string, unknown>): { errors: Record<string, string> } | { value: ScheduleInput } {
  const errors: Record<string, string> = {};
  const days = Array.isArray(body.daysOfWeek)
    ? [...new Set(body.daysOfWeek.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort()
    : [];
  if (!days.length) errors.daysOfWeek = 'Pick at least one day';
  const startTime = str(body.startTime);
  if (!HHMM_RE.test(startTime)) errors.startTime = 'Use HH:MM (24h)';
  const capacity = body.capacity === '' || body.capacity == null ? null : int(body.capacity);
  if (capacity !== null && (capacity < 1 || capacity > 500)) errors.capacity = 'Between 1 and 500';
  const startsOn = optStr(body.startsOn);
  const endsOn = optStr(body.endsOn);
  if (startsOn && !YMD_RE.test(startsOn)) errors.startsOn = 'Use YYYY-MM-DD';
  if (endsOn && !YMD_RE.test(endsOn)) errors.endsOn = 'Use YYYY-MM-DD';
  if (startsOn && endsOn && endsOn < startsOn) errors.endsOn = 'Must be after the start date';
  if (Object.keys(errors).length) return { errors };
  return {
    value: { daysOfWeek: days, startTime, capacity, startsOn, endsOn, active: body.active === undefined ? true : Boolean(body.active) },
  };
}

export async function createSchedule(serviceId: string, value: ScheduleInput): Promise<Schedule> {
  const [row] = await db
    .insert(schedules)
    .values({ ...value, daysOfWeek: JSON.stringify(value.daysOfWeek), id: randomUUID(), serviceId })
    .returning();
  return row;
}

export async function updateSchedule(id: string, value: ScheduleInput): Promise<Schedule | null> {
  const [row] = await db
    .update(schedules)
    .set({ ...value, daysOfWeek: JSON.stringify(value.daysOfWeek) })
    .where(eq(schedules.id, id))
    .returning();
  return row ?? null;
}

export async function getSchedule(id: string): Promise<Schedule | null> {
  const [row] = await db.select().from(schedules).where(eq(schedules.id, id)).limit(1);
  return row ?? null;
}

export async function deleteSchedule(id: string): Promise<void> {
  await db.delete(schedules).where(eq(schedules.id, id));
}
