import type { NextApiRequest, NextApiResponse } from 'next';
import { BookingError, createBooking, getServiceBySlug } from '@/db/booking';
import { bookingGuestEmail, bookingStudioEmail, sendEmail } from '@/lib/email';
import { adminBookingUrl, bookingToken, manageBookingUrl } from '@/lib/bookingLinks';
import { cleanEmail, cleanPhone, cleanText, methodNotAllowed, rateLimit } from '@/lib/request';
import { getSessionUser } from '@/lib/session';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!rateLimit(req, res, 'booking', 8)) return;

  const body = (req.body || {}) as Record<string, unknown>;
  if (cleanText(body.website)) return res.status(400).json({ error: 'Invalid submission' }); // honeypot

  const service = await getServiceBySlug(cleanText(body.slug, 120));
  if (!service || !service.active) return res.status(404).json({ error: 'This experience is no longer available.' });

  const errors: Record<string, string> = {};
  const name = cleanText(body.name, 120);
  if (name.length < 2) errors.name = 'Please enter your name';
  const email = cleanEmail(body.email);
  if (!email) errors.email = 'Please enter a valid email';
  const phone = cleanPhone(body.phone);
  if (!phone) errors.phone = 'Please enter a valid phone number';
  const partySize = Number(body.partySize);
  if (!Number.isInteger(partySize) || partySize < 1 || partySize > service.maxPartySize) {
    errors.partySize = `Choose 1–${service.maxPartySize}`;
  }
  if (typeof body.pacemaker !== 'boolean') errors.pacemaker = 'Please answer this question';
  if (typeof body.firstVisit !== 'boolean') errors.firstVisit = 'Please answer this question';
  const address = cleanText(body.address, 300);
  if (service.locationType === 'customer' && address.length < 5) errors.address = 'Where should we come?';
  let startsAt: Date | null = null;
  if (typeof body.startsAt === 'string' && body.startsAt) {
    const d = new Date(body.startsAt);
    if (Number.isNaN(d.getTime())) errors.startsAt = 'Choose a valid time';
    else startsAt = d;
  }
  if (service.bookingMode === 'scheduled' && !startsAt) errors.startsAt = 'Choose a time';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the highlighted fields.', fields: errors });

  const session = await getSessionUser(req).catch(() => null);
  try {
    const { booking } = await createBooking({
      serviceId: service.id,
      startsAt,
      partySize,
      name,
      email: email!,
      phone: phone!,
      address: address || null,
      notes: cleanText(body.notes, 1000) || null,
      answers: { pacemaker: body.pacemaker as boolean, firstVisit: body.firstVisit as boolean },
      userId: session?.user.id ?? null,
    });
    await Promise.all([
      sendEmail(bookingGuestEmail(booking, service, manageBookingUrl(booking.reference), 'created')),
      sendEmail(bookingStudioEmail(booking, service, adminBookingUrl(booking.id), 'created')),
    ]);
    return res.status(201).json({ reference: booking.reference, token: bookingToken(booking.reference), status: booking.status });
  } catch (err) {
    if (err instanceof BookingError) {
      const status = err.code === 'not_found' ? 404 : err.code === 'invalid' ? 400 : 409;
      return res.status(status).json({ error: err.message, code: err.code, remaining: err.remaining });
    }
    console.error('[bookings] create failed', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again or call the studio.' });
  }
}
