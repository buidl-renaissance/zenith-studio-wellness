import type { NextApiRequest, NextApiResponse } from 'next';
import { createInquiry } from '@/db/inquiries';
import { INQUIRY_TYPES, type InquiryType } from '@/db/schema';
import { inquiryGuestEmail, inquiryStudioEmail, sendEmail } from '@/lib/email';
import { adminInquiryUrl } from '@/lib/bookingLinks';
import { cleanEmail, cleanPhone, cleanText, methodNotAllowed, rateLimit } from '@/lib/request';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!rateLimit(req, res, 'inquiry', 5)) return;
  const body = (req.body || {}) as Record<string, unknown>;
  if (cleanText(body.website)) return res.status(400).json({ error: 'Invalid submission' });

  const errors: Record<string, string> = {};
  const type = INQUIRY_TYPES.includes(body.type as InquiryType) ? (body.type as InquiryType) : null;
  if (!type) errors.type = 'Choose what you are planning';
  const name = cleanText(body.name, 120);
  if (name.length < 2) errors.name = 'Please enter your name';
  const email = cleanEmail(body.email);
  if (!email) errors.email = 'Please enter a valid email';
  const phoneRaw = cleanText(body.phone, 40);
  const phone = phoneRaw ? cleanPhone(phoneRaw) : null;
  if (phoneRaw && !phone) errors.phone = 'Please enter a valid phone number';
  const guestCount = body.guestCount === '' || body.guestCount == null ? null : Number(body.guestCount);
  if (guestCount !== null && (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 500)) errors.guestCount = 'Enter a number of guests';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Please check the highlighted fields.', fields: errors });

  try {
    const inquiry = await createInquiry({
      type: type!,
      packageName: cleanText(body.packageName, 120) || null,
      name,
      email: email!,
      phone,
      preferredDate: cleanText(body.preferredDate, 60) || null,
      guestCount,
      theme: cleanText(body.theme, 120) || null,
      message: cleanText(body.message, 2000) || null,
    });
    await Promise.all([sendEmail(inquiryStudioEmail(inquiry, adminInquiryUrl(inquiry.id))), sendEmail(inquiryGuestEmail(inquiry))]);
    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error('[inquiries] create failed', err);
    return res.status(500).json({ error: 'Something went wrong. Please try again or call the studio.' });
  }
}
