import { randomBytes, randomUUID } from 'crypto';
import { and, asc, desc, eq, gte, inArray, lt, lte, sql } from 'drizzle-orm';
import { db } from './drizzle';
import {
  bookings,
  schedules,
  services,
  sessions,
  type Booking,
  type BookingStatus,
  type PaymentStatus,
  type Schedule,
  type Service,
  type Session,
} from './schema';
import { addDaysYmd, dowOfYmd, studioParts, studioTimeToDate } from '@/lib/time';


/** Statuses that hold a spot in a session. */
export const SEAT_HOLDING_STATUSES: BookingStatus[] = ['requested', 'confirmed', 'checked_in', 'completed'];

export const BOOKING_HORIZON_DAYS = 56;

export class BookingError extends Error {
  constructor(
    message: string,
    public code: 'not_found' | 'unavailable' | 'full' | 'invalid',
    public remaining?: number,
  ) {
    super(message);
  }
}

// ---------------------------------------------------------------------------
// Services & schedules
// ---------------------------------------------------------------------------

export async function listServices({ includeInactive = false } = {}): Promise<Service[]> {
  const q = db.select().from(services);
  const rows = includeInactive ? await q : await q.where(eq(services.active, true));
  return rows.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  const [row] = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
  return row ?? null;
}

export async function getServiceById(id: string): Promise<Service | null> {
  const [row] = await db.select().from(services).where(eq(services.id, id)).limit(1);
  return row ?? null;
}

export async function listSchedules(serviceIds?: string[]): Promise<Schedule[]> {
  if (serviceIds && !serviceIds.length) return [];
  const q = db.select().from(schedules);
  return serviceIds ? q.where(inArray(schedules.serviceId, serviceIds)) : q;
}

export function parseDays(schedule: Pick<Schedule, 'daysOfWeek'>): number[] {
  try {
    const days = JSON.parse(schedule.daysOfWeek);
    return Array.isArray(days) ? days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6) : [];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Occurrences: schedule rules expanded and merged with concrete sessions
// ---------------------------------------------------------------------------

export interface Occurrence {
  serviceId: string;
  startsAt: Date;
  sessionId: string | null;
  capacity: number;
  booked: number;
  remaining: number;
  cancelled: boolean;
  fromSchedule: boolean;
  note: string | null;
}

interface OccurrenceWindow {
  from: Date;
  to: Date;
}

export async function getOccurrences(
  serviceList: Service[],
  window: OccurrenceWindow,
  { includeCancelled = false } = {},
): Promise<Occurrence[]> {
  if (!serviceList.length) return [];
  const ids = serviceList.map((s) => s.id);
  const byId = new Map(serviceList.map((s) => [s.id, s]));

  const [ruleRows, sessionRows] = await Promise.all([
    db.select().from(schedules).where(and(inArray(schedules.serviceId, ids), eq(schedules.active, true))),
    db
      .select()
      .from(sessions)
      .where(and(inArray(sessions.serviceId, ids), gte(sessions.startsAt, window.from), lte(sessions.startsAt, window.to))),
  ]);

  const map = new Map<string, Occurrence>();
  const key = (serviceId: string, d: Date) => `${serviceId}:${Math.floor(d.getTime() / 1000)}`;

  const startYmd = studioParts(window.from).ymd;
  const endYmd = studioParts(window.to).ymd;
  for (const rule of ruleRows) {
    const service = byId.get(rule.serviceId);
    if (!service || service.bookingMode !== 'scheduled') continue;
    const days = parseDays(rule);
    for (let ymd = startYmd; ymd <= endYmd; ymd = addDaysYmd(ymd, 1)) {
      if (!days.includes(dowOfYmd(ymd))) continue;
      if (rule.startsOn && ymd < rule.startsOn) continue;
      if (rule.endsOn && ymd > rule.endsOn) continue;
      const startsAt = studioTimeToDate(ymd, rule.startTime);
      if (startsAt < window.from || startsAt > window.to) continue;
      const capacity = rule.capacity ?? service.capacity;
      map.set(key(service.id, startsAt), {
        serviceId: service.id,
        startsAt,
        sessionId: null,
        capacity,
        booked: 0,
        remaining: capacity,
        cancelled: false,
        fromSchedule: true,
        note: null,
      });
    }
  }

  for (const row of sessionRows) {
    const service = byId.get(row.serviceId)!;
    const k = key(row.serviceId, row.startsAt);
    const existing = map.get(k);
    const capacity = row.capacity ?? existing?.capacity ?? service.capacity;
    map.set(k, {
      serviceId: row.serviceId,
      startsAt: row.startsAt,
      sessionId: row.id,
      capacity,
      booked: 0,
      remaining: capacity,
      cancelled: row.status === 'cancelled',
      fromSchedule: Boolean(existing?.fromSchedule),
      note: row.note,
    });
  }

  const occurrences = [...map.values()];
  const sessionIds = occurrences.map((o) => o.sessionId).filter((id): id is string => Boolean(id));
  if (sessionIds.length) {
    const counts = await db
      .select({ sessionId: bookings.sessionId, seats: sql<number>`coalesce(sum(${bookings.partySize}), 0)` })
      .from(bookings)
      .where(and(inArray(bookings.sessionId, sessionIds), inArray(bookings.status, SEAT_HOLDING_STATUSES)))
      .groupBy(bookings.sessionId);
    const seatMap = new Map(counts.map((c) => [c.sessionId, Number(c.seats)]));
    for (const o of occurrences) {
      if (!o.sessionId) continue;
      o.booked = seatMap.get(o.sessionId) ?? 0;
      o.remaining = Math.max(0, o.capacity - o.booked);
    }
  }

  return occurrences
    .filter((o) => includeCancelled || !o.cancelled)
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

export async function getUpcomingOccurrences(
  serviceList: Service[],
  days = BOOKING_HORIZON_DAYS,
  opts: { includeCancelled?: boolean } = {},
): Promise<Occurrence[]> {
  const from = new Date();
  const to = new Date(from.getTime() + days * 86_400_000);
  return getOccurrences(serviceList, { from, to }, opts);
}

// ---------------------------------------------------------------------------
// Bookings
// ---------------------------------------------------------------------------

const REF_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function newReference(): string {
  const bytes = randomBytes(6);
  return `ZN-${[...bytes].map((b) => REF_ALPHABET[b % REF_ALPHABET.length]).join('')}`;
}

export interface BookingAnswers {
  pacemaker?: boolean;
  firstVisit?: boolean;
}

export interface CreateBookingInput {
  serviceId: string;
  startsAt?: Date | null;
  partySize: number;
  name: string;
  email: string;
  phone: string;
  address?: string | null;
  notes?: string | null;
  answers?: BookingAnswers;
  userId?: string | null;
}

export function bookingAmountCents(service: Service, partySize: number): number | null {
  if (service.priceCents == null) return null;
  return service.priceUnit === 'session' ? service.priceCents : service.priceCents * partySize;
}

export async function createBooking(input: CreateBookingInput): Promise<{ booking: Booking; service: Service }> {
  const service = await getServiceById(input.serviceId);
  if (!service || !service.active) throw new BookingError('This experience is not available for booking.', 'not_found');
  if (input.partySize < 1 || input.partySize > service.maxPartySize) {
    throw new BookingError(`Party size must be between 1 and ${service.maxPartySize}.`, 'invalid');
  }

  const now = new Date();
  const base = {
    id: randomUUID(),
    reference: newReference(),
    serviceId: service.id,
    partySize: input.partySize,
    name: input.name,
    email: input.email,
    phone: input.phone,
    address: input.address ?? null,
    notes: input.notes ?? null,
    answers: input.answers ? JSON.stringify(input.answers) : null,
    amountCents: bookingAmountCents(service, input.partySize),
    paymentStatus: (service.priceCents || service.priceLabel ? 'unpaid' : 'not_required') as PaymentStatus,
    userId: input.userId ?? null,
    createdAt: now,
    updatedAt: now,
  };

  if (service.bookingMode === 'request') {
    const startsAt = input.startsAt && input.startsAt > now ? input.startsAt : null;
    const [booking] = await db
      .insert(bookings)
      .values({ ...base, sessionId: null, startsAt, status: 'requested' })
      .returning();
    return { booking, service };
  }

  if (!input.startsAt) throw new BookingError('Choose a time to book.', 'invalid');
  if (input.startsAt <= now) throw new BookingError('That time has already started.', 'unavailable');

  const window = { from: new Date(input.startsAt.getTime() - 60_000), to: new Date(input.startsAt.getTime() + 60_000) };
  const [occurrence] = (await getOccurrences([service], window)).filter(
    (o) => o.startsAt.getTime() === input.startsAt!.getTime(),
  );
  if (!occurrence) throw new BookingError('That time is no longer offered. Please pick another.', 'unavailable');

  let sessionId = occurrence.sessionId;
  if (!sessionId) {
    await db
      .insert(sessions)
      .values({ id: randomUUID(), serviceId: service.id, startsAt: occurrence.startsAt })
      .onConflictDoNothing();
    const [row] = await db
      .select({ id: sessions.id })
      .from(sessions)
      .where(and(eq(sessions.serviceId, service.id), eq(sessions.startsAt, occurrence.startsAt)))
      .limit(1);
    sessionId = row.id;
  }

  // A single conditional INSERT is atomic in SQLite/Turso, so concurrent
  // requests can never push a session past capacity.
  const ts = (d: Date) => Math.floor(d.getTime() / 1000);
  const holding = sql.join(SEAT_HOLDING_STATUSES.map((st) => sql`${st}`), sql`, `);
  const result = await db.run(sql`
    insert into bookings (
      id, reference, serviceId, sessionId, startsAt, partySize, name, email, phone, address, notes, answers,
      status, amountCents, paymentStatus, userId, createdAt, updatedAt
    )
    select
      ${base.id}, ${base.reference}, ${service.id}, ${sessionId}, ${ts(occurrence.startsAt)}, ${base.partySize},
      ${base.name}, ${base.email}, ${base.phone}, ${base.address}, ${base.notes}, ${base.answers},
      'confirmed', ${base.amountCents}, ${base.paymentStatus}, ${base.userId}, ${ts(now)}, ${ts(now)}
    where (
      select coalesce(sum(partySize), 0) from bookings
      where sessionId = ${sessionId} and status in (${holding})
    ) + ${base.partySize} <= coalesce((select capacity from sessions where id = ${sessionId}), ${occurrence.capacity})
  `);

  if (result.rowsAffected === 0) {
    const [fresh] = await getOccurrences([service], window);
    const remaining = Math.max(0, fresh?.remaining ?? 0);
    throw new BookingError(
      remaining > 0 ? `Only ${remaining} spot${remaining === 1 ? '' : 's'} left for this time.` : 'This time is fully booked.',
      'full',
      remaining,
    );
  }

  const [booking] = await db.select().from(bookings).where(eq(bookings.id, base.id)).limit(1);
  return { booking, service };
}

export async function getBookingByReference(reference: string): Promise<{ booking: Booking; service: Service } | null> {
  const [row] = await db
    .select({ booking: bookings, service: services })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(eq(bookings.reference, reference))
    .limit(1);
  return row ?? null;
}

export async function getBookingById(id: string): Promise<{ booking: Booking; service: Service } | null> {
  const [row] = await db
    .select({ booking: bookings, service: services })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(eq(bookings.id, id))
    .limit(1);
  return row ?? null;
}

export function canGuestCancel(booking: Booking): boolean {
  if (booking.status !== 'confirmed' && booking.status !== 'requested') return false;
  return !booking.startsAt || booking.startsAt.getTime() > Date.now();
}

export interface BookingUpdate {
  status?: BookingStatus;
  paymentStatus?: PaymentStatus;
  adminNotes?: string | null;
  startsAt?: Date | null;
}

export async function updateBooking(id: string, update: BookingUpdate): Promise<Booking | null> {
  const [row] = await db
    .update(bookings)
    .set({ ...update, updatedAt: new Date() })
    .where(eq(bookings.id, id))
    .returning();
  return row ?? null;
}

export interface BookingListFilter {
  status?: BookingStatus | 'active';
  serviceId?: string;
  sessionId?: string;
  when?: 'upcoming' | 'past' | 'all';
  search?: string;
  limit?: number;
}

export type BookingRow = { booking: Booking; service: Pick<Service, 'id' | 'name' | 'slug' | 'bookingMode' | 'priceUnit'> };

export async function listBookings(filter: BookingListFilter = {}): Promise<BookingRow[]> {
  const conds = [];
  if (filter.status === 'active') conds.push(inArray(bookings.status, SEAT_HOLDING_STATUSES));
  else if (filter.status) conds.push(eq(bookings.status, filter.status));
  if (filter.serviceId) conds.push(eq(bookings.serviceId, filter.serviceId));
  if (filter.sessionId) conds.push(eq(bookings.sessionId, filter.sessionId));
  const now = new Date();
  if (filter.when === 'upcoming') conds.push(sql`(${bookings.startsAt} is null or ${bookings.startsAt} >= ${Math.floor(now.getTime() / 1000)})`);
  if (filter.when === 'past') conds.push(lt(bookings.startsAt, now));
  if (filter.search) {
    const q = `%${filter.search.toLowerCase()}%`;
    conds.push(
      sql`(lower(${bookings.name}) like ${q} or lower(${bookings.email}) like ${q} or ${bookings.phone} like ${q} or lower(${bookings.reference}) like ${q})`,
    );
  }
  const rows = await db
    .select({
      booking: bookings,
      service: { id: services.id, name: services.name, slug: services.slug, bookingMode: services.bookingMode, priceUnit: services.priceUnit },
    })
    .from(bookings)
    .innerJoin(services, eq(bookings.serviceId, services.id))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(filter.when === 'upcoming' ? asc(bookings.startsAt) : desc(bookings.createdAt))
    .limit(filter.limit ?? 200);
  return rows;
}

// ---------------------------------------------------------------------------
// Sessions (admin)
// ---------------------------------------------------------------------------

export async function upsertSession(
  serviceId: string,
  startsAt: Date,
  patch: Partial<Pick<Session, 'capacity' | 'status' | 'note'>>,
): Promise<Session> {
  const [existing] = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.serviceId, serviceId), eq(sessions.startsAt, startsAt)))
    .limit(1);
  if (existing) {
    const [row] = await db.update(sessions).set(patch).where(eq(sessions.id, existing.id)).returning();
    return row;
  }
  const [row] = await db
    .insert(sessions)
    .values({ id: randomUUID(), serviceId, startsAt, ...patch })
    .returning();
  return row;
}

export async function getSessionById(id: string): Promise<Session | null> {
  const [row] = await db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
  return row ?? null;
}

export async function deleteSessionIfEmpty(id: string): Promise<boolean> {
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(bookings).where(eq(bookings.sessionId, id));
  if (Number(n) > 0) return false;
  await db.delete(sessions).where(eq(sessions.id, id));
  return true;
}
