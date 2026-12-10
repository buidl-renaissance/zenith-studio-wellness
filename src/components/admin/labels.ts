import type { BookingStatus, InquiryStatus, PaymentStatus } from '@/db/schema';
import type { Tone } from './ui';

export const BOOKING_STATUS_LABELS: Record<BookingStatus, { label: string; tone: Tone }> = {
  requested: { label: 'Requested', tone: 'warn' },
  confirmed: { label: 'Confirmed', tone: 'good' },
  checked_in: { label: 'Checked in', tone: 'info' },
  completed: { label: 'Completed', tone: 'muted' },
  no_show: { label: 'No-show', tone: 'bad' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  not_required: 'No charge',
  unpaid: 'Pay at studio',
  pending: 'Payment pending',
  paid: 'Paid',
  refunded: 'Refunded',
};

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, { label: string; tone: Tone }> = {
  new: { label: 'New', tone: 'warn' },
  contacted: { label: 'Contacted', tone: 'info' },
  booked: { label: 'Booked', tone: 'good' },
  closed: { label: 'Closed', tone: 'muted' },
};
