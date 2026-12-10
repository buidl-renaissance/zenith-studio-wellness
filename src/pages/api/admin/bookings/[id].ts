import type { NextApiRequest, NextApiResponse } from 'next';
import { getBookingById, updateBooking, type BookingUpdate } from '@/db/booking';
import { BOOKING_STATUSES, PAYMENT_STATUSES, type BookingStatus, type PaymentStatus } from '@/db/schema';
import { bookingGuestEmail, sendEmail } from '@/lib/email';
import { manageBookingUrl } from '@/lib/bookingLinks';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  if (req.method !== 'PATCH') return methodNotAllowed(res, ['PATCH']);
  const found = await getBookingById(String(req.query.id));
  if (!found) return res.status(404).json({ error: 'Not found' });
  const body = (req.body || {}) as Record<string, unknown>;

  const update: BookingUpdate = {};
  if (body.status !== undefined) {
    if (!BOOKING_STATUSES.includes(body.status as BookingStatus)) return res.status(400).json({ error: 'Invalid status' });
    update.status = body.status as BookingStatus;
  }
  if (body.paymentStatus !== undefined) {
    if (!PAYMENT_STATUSES.includes(body.paymentStatus as PaymentStatus)) return res.status(400).json({ error: 'Invalid payment status' });
    update.paymentStatus = body.paymentStatus as PaymentStatus;
  }
  if (body.adminNotes !== undefined) update.adminNotes = typeof body.adminNotes === 'string' ? body.adminNotes.slice(0, 2000) : null;
  if (body.startsAt !== undefined && found.service.bookingMode === 'request') {
    const d = body.startsAt ? new Date(String(body.startsAt)) : null;
    if (d && Number.isNaN(d.getTime())) return res.status(400).json({ error: 'Invalid time' });
    update.startsAt = d;
  }

  const booking = (await updateBooking(found.booking.id, update))!;
  const prev = found.booking.status;
  if (body.notify !== false && update.status && update.status !== prev) {
    if (update.status === 'confirmed' && prev === 'requested') {
      await sendEmail(bookingGuestEmail(booking, found.service, manageBookingUrl(booking.reference), 'confirmed'));
    } else if (update.status === 'cancelled') {
      await sendEmail(bookingGuestEmail(booking, found.service, manageBookingUrl(booking.reference), 'cancelled'));
    }
  }
  return res.status(200).json({ booking });
}
