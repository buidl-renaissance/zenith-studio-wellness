import type { Booking, Inquiry, Service } from '@/db/schema';
import { BUSINESS } from './zenith';
import { formatStudioLong } from './time';
import { formatMoney, priceUnitWord } from './format';

interface EmailMessage {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

/** Sends through Resend's REST API. Without RESEND_API_KEY the message is logged and skipped. */
export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.warn(`[email] RESEND_API_KEY/EMAIL_FROM not set; skipped "${message.subject}"`);
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: Array.isArray(message.to) ? message.to : [message.to],
        subject: message.subject,
        html: message.html,
        text: message.text,
        reply_to: message.replyTo,
      }),
    });
    if (!res.ok) {
      console.error('[email] Resend error', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('[email] send failed', err);
    return false;
  }
}

export function studioNotifyEmail(): string {
  return process.env.STUDIO_NOTIFY_EMAIL || BUSINESS.email;
}

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return 'http://localhost:3000';
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function layout(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#0E0B10;font-family:Helvetica,Arial,sans-serif;color:#F5EEF7">
<div style="max-width:560px;margin:0 auto;padding:32px 20px">
  <div style="font-family:Georgia,serif;font-size:22px;color:#FF3DE2;margin-bottom:4px">Zenith Wellness Studio</div>
  <div style="font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#F6B73C;margin-bottom:24px">${esc(title)}</div>
  <div style="background:#1A1420;border:1px solid #33263C;border-radius:16px;padding:24px;line-height:1.55;font-size:15px">${bodyHtml}</div>
  <p style="font-size:12px;color:#A99BB0;margin-top:24px;line-height:1.6">${esc(BUSINESS.venue)} · ${esc(BUSINESS.street)}, ${esc(BUSINESS.suite)} · ${esc(BUSINESS.cityLine)}<br/>${esc(BUSINESS.phoneDisplay)} · ${esc(BUSINESS.email)}</p>
</div></body></html>`;
}

function row(label: string, value: string | null | undefined): string {
  if (!value) return '';
  return `<tr><td style="padding:4px 12px 4px 0;color:#A99BB0;vertical-align:top;white-space:nowrap">${esc(label)}</td><td style="padding:4px 0">${esc(value)}</td></tr>`;
}

function bookingFacts(booking: Booking, service: Service) {
  const unit = priceUnitWord(service.priceUnit, booking.partySize);
  return [
    ['Experience', service.name],
    ['When', booking.startsAt ? formatStudioLong(booking.startsAt) : 'Time to be confirmed'],
    ['Party', `${booking.partySize} ${unit}`],
    ['Total', booking.amountCents != null ? `${formatMoney(booking.amountCents)}, paid at the studio` : service.priceLabel || null],
    ['Where', service.locationType === 'customer' ? booking.address || 'Your location' : `${BUSINESS.venue}, ${BUSINESS.street}, ${BUSINESS.suite}`],
    ['Reference', booking.reference],
  ] as const;
}

export function bookingGuestEmail(booking: Booking, service: Service, manageUrl: string, kind: 'created' | 'confirmed' | 'cancelled'): EmailMessage {
  const facts = bookingFacts(booking, service);
  const heading =
    kind === 'cancelled'
      ? 'Your booking has been cancelled'
      : booking.status === 'requested'
        ? 'We received your request'
        : "You're booked!";
  const intro =
    kind === 'cancelled'
      ? `Your booking for ${service.name} is cancelled. We hope to see you soon.`
      : booking.status === 'requested'
        ? `Thank you, ${booking.name.split(' ')[0]}. We'll reach out within a day to confirm your time for ${service.name}.`
        : `Thank you, ${booking.name.split(' ')[0]}. Your spot for ${service.name} is reserved. Please arrive 10–15 minutes early, dress comfortably, and bring water.`;
  const html = layout(
    heading,
    `<h1 style="font-family:Georgia,serif;font-size:24px;margin:0 0 12px;color:#fff">${esc(heading)}</h1>
     <p style="margin:0 0 16px">${esc(intro)}</p>
     <table style="border-collapse:collapse;font-size:14px">${facts.map(([l, v]) => row(l, v)).join('')}</table>
     ${kind === 'cancelled' ? '' : `<p style="margin:20px 0 0"><a href="${esc(manageUrl)}" style="display:inline-block;background:#FF3DE2;color:#0E0B10;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:999px">View or cancel booking</a></p>`}
     <p style="margin:20px 0 0;font-size:13px;color:#A99BB0">Questions? Call or text ${esc(BUSINESS.phoneDisplay)}.</p>`,
  );
  const text = [heading, '', intro, '', ...facts.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`), '', kind === 'cancelled' ? '' : `Manage: ${manageUrl}`]
    .join('\n')
    .trim();
  return { to: booking.email, subject: `${heading} · ${service.name}`, html, text, replyTo: studioNotifyEmail() };
}

export function bookingStudioEmail(booking: Booking, service: Service, adminUrl: string, kind: 'created' | 'cancelled'): EmailMessage {
  let answers: Record<string, boolean> = {};
  try {
    answers = booking.answers ? JSON.parse(booking.answers) : {};
  } catch {}
  const yn = (v: unknown) => (v === true ? 'Yes' : v === false ? 'No' : null);
  const facts: [string, string | null][] = [
    ...bookingFacts(booking, service).map(([l, v]) => [l, v] as [string, string | null]),
    ['Status', booking.status],
    ['Guest', booking.name],
    ['Email', booking.email],
    ['Phone', booking.phone],
    ['Pacemaker', yn(answers.pacemaker)],
    ['First visit', yn(answers.firstVisit)],
    ['Notes', booking.notes],
  ];
  const title = kind === 'cancelled' ? 'Booking cancelled' : booking.status === 'requested' ? 'New booking request' : 'New booking';
  const html = layout(
    title,
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 12px;color:#fff">${esc(title)}: ${esc(service.name)}</h1>
     ${answers.pacemaker ? '<p style="color:#F6B73C;font-weight:700">⚠ Guest reported a pacemaker.</p>' : ''}
     <table style="border-collapse:collapse;font-size:14px">${facts.map(([l, v]) => row(l, v)).join('')}</table>
     <p style="margin:20px 0 0"><a href="${esc(adminUrl)}" style="color:#FF9FEC">Open in admin</a></p>`,
  );
  const text = [`${title}: ${service.name}`, '', ...facts.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`), '', adminUrl].join('\n');
  return { to: studioNotifyEmail(), subject: `${title} · ${service.name} · ${booking.name}`, html, text, replyTo: booking.email };
}

const INQUIRY_LABELS: Record<Inquiry['type'], string> = {
  group: 'Group / private sound bath',
  party: 'Tea Dojo party',
  house_cleansing: 'House cleansing',
  in_home: 'In-home or office session',
  other: 'Other',
};

export function inquiryLabel(type: Inquiry['type']): string {
  return INQUIRY_LABELS[type];
}

export function inquiryStudioEmail(inquiry: Inquiry, adminUrl: string): EmailMessage {
  const facts: [string, string | null][] = [
    ['Type', INQUIRY_LABELS[inquiry.type]],
    ['Package', inquiry.packageName],
    ['Name', inquiry.name],
    ['Email', inquiry.email],
    ['Phone', inquiry.phone],
    ['Preferred date', inquiry.preferredDate],
    ['Guests', inquiry.guestCount ? String(inquiry.guestCount) : null],
    ['Theme', inquiry.theme],
    ['Message', inquiry.message],
  ];
  const html = layout(
    'New private booking inquiry',
    `<h1 style="font-family:Georgia,serif;font-size:22px;margin:0 0 12px;color:#fff">${esc(INQUIRY_LABELS[inquiry.type])} inquiry</h1>
     <table style="border-collapse:collapse;font-size:14px">${facts.map(([l, v]) => row(l, v)).join('')}</table>
     <p style="margin:20px 0 0"><a href="${esc(adminUrl)}" style="color:#FF9FEC">Open in admin</a></p>`,
  );
  const text = facts.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`).join('\n') + `\n\n${adminUrl}`;
  return { to: studioNotifyEmail(), subject: `Inquiry · ${INQUIRY_LABELS[inquiry.type]} · ${inquiry.name}`, html, text, replyTo: inquiry.email };
}

export function inquiryGuestEmail(inquiry: Inquiry): EmailMessage {
  const first = inquiry.name.split(' ')[0];
  const body = `Thank you, ${first}. We received your ${INQUIRY_LABELS[inquiry.type].toLowerCase()} inquiry and will reach out within one business day to plan the details.`;
  return {
    to: inquiry.email,
    subject: 'We received your inquiry · Zenith Wellness Studio',
    html: layout('Inquiry received', `<p style="margin:0">${esc(body)}</p><p style="margin:16px 0 0;font-size:13px;color:#A99BB0">Need us sooner? Call or text ${esc(BUSINESS.phoneDisplay)}.</p>`),
    text: body,
    replyTo: studioNotifyEmail(),
  };
}
