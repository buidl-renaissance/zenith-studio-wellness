import type { NextApiRequest, NextApiResponse } from 'next';
import { and, eq, inArray } from 'drizzle-orm';
import { db } from '@/db/drizzle';
import { bookings } from '@/db/schema';
import { getServiceById, SEAT_HOLDING_STATUSES, upsertSession } from '@/db/booking';
import { bookingGuestEmail, sendEmail } from '@/lib/email';
import { manageBookingUrl } from '@/lib/bookingLinks';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';
import { revalidatePublic } from '@/lib/revalidate';

/**
 * Changes one occurrence (scheduled or dated): capacity, note, cancel or restore.
 * Body: { serviceId, startsAt (ISO), capacity?, note?, status?, cancelBookings? }
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const body = (req.body || {}) as Record<string, unknown>;
  const service = await getServiceById(String(body.serviceId));
  if (!service) return res.status(404).json({ error: 'Service not found' });
  const startsAt = new Date(String(body.startsAt));
  if (Number.isNaN(startsAt.getTime())) return res.status(400).json({ error: 'Invalid time' });

  const patch: { capacity?: number | null; note?: string | null; status?: 'scheduled' | 'cancelled' } = {};
  if ('capacity' in body) {
    const cap = body.capacity === '' || body.capacity == null ? null : Number(body.capacity);
    if (cap !== null && (!Number.isInteger(cap) || cap < 1 || cap > 500)) return res.status(400).json({ error: 'Capacity must be 1–500' });
    patch.capacity = cap;
  }
  if ('note' in body) patch.note = typeof body.note === 'string' && body.note.trim() ? body.note.trim().slice(0, 200) : null;
  if (body.status === 'cancelled' || body.status === 'scheduled') patch.status = body.status;

  const session = await upsertSession(service.id, startsAt, patch);

  let cancelledCount = 0;
  if (patch.status === 'cancelled' && body.cancelBookings === true) {
    const affected = await db
      .update(bookings)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(and(eq(bookings.sessionId, session.id), inArray(bookings.status, SEAT_HOLDING_STATUSES)))
      .returning();
    cancelledCount = affected.length;
    await Promise.all(affected.map((b) => sendEmail(bookingGuestEmail(b, service, manageBookingUrl(b.reference), 'cancelled'))));
  }
  await revalidatePublic(res);
  return res.status(200).json({ session, cancelledCount });
}
