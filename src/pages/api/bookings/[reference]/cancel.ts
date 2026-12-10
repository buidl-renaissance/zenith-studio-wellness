import type { NextApiRequest, NextApiResponse } from 'next';
import { canGuestCancel, getBookingByReference, updateBooking } from '@/db/booking';
import { bookingGuestEmail, bookingStudioEmail, sendEmail } from '@/lib/email';
import { adminBookingUrl, manageBookingUrl, verifyBookingToken } from '@/lib/bookingLinks';
import { methodNotAllowed, rateLimit } from '@/lib/request';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!rateLimit(req, res, 'booking-cancel', 10)) return;
  const reference = String(req.query.reference);
  if (!verifyBookingToken(reference, req.body?.token)) return res.status(403).json({ error: 'This link is not valid.' });
  const found = await getBookingByReference(reference);
  if (!found) return res.status(404).json({ error: 'Booking not found' });
  if (!canGuestCancel(found.booking)) return res.status(409).json({ error: 'This booking can no longer be cancelled online. Please call the studio.' });
  const booking = (await updateBooking(found.booking.id, { status: 'cancelled' }))!;
  await Promise.all([
    sendEmail(bookingGuestEmail(booking, found.service, manageBookingUrl(reference), 'cancelled')),
    sendEmail(bookingStudioEmail(booking, found.service, adminBookingUrl(booking.id), 'cancelled')),
  ]);
  return res.status(200).json({ status: booking.status });
}
