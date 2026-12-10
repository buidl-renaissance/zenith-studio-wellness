import { timingSafeEqual } from 'crypto';
import { sign } from './session';
import { siteUrl } from './email';

export function bookingToken(reference: string): string {
  return sign(reference, 'booking').slice(0, 32);
}

export function verifyBookingToken(reference: string, token: unknown): boolean {
  if (typeof token !== 'string') return false;
  const expected = Buffer.from(bookingToken(reference));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function manageBookingPath(reference: string): string {
  return `/bookings/${reference}?t=${bookingToken(reference)}`;
}

export const manageBookingUrl = (reference: string) => `${siteUrl()}${manageBookingPath(reference)}`;
export const adminBookingUrl = (id: string) => `${siteUrl()}/admin/bookings?focus=${id}`;
export const adminInquiryUrl = (id: string) => `${siteUrl()}/admin/inquiries?focus=${id}`;
