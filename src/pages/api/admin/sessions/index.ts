import type { NextApiRequest, NextApiResponse } from 'next';
import { getServiceById, upsertSession } from '@/db/booking';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';
import { revalidatePublic } from '@/lib/revalidate';
import { studioTimeToDate } from '@/lib/time';

/** Adds a dated session (one-off event or extra time) in studio-local time. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const { serviceId, date, time, capacity, note } = (req.body || {}) as Record<string, unknown>;
  const service = await getServiceById(String(serviceId));
  if (!service) return res.status(404).json({ error: 'Service not found' });
  const fields: Record<string, string> = {};
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) fields.date = 'Pick a date';
  if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) fields.time = 'Pick a time';
  const cap = capacity === '' || capacity == null ? null : Number(capacity);
  if (cap !== null && (!Number.isInteger(cap) || cap < 1 || cap > 500)) fields.capacity = 'Between 1 and 500';
  if (Object.keys(fields).length) return res.status(400).json({ error: 'Please fix the highlighted fields.', fields });
  const startsAt = studioTimeToDate(date as string, time as string);
  if (startsAt.getTime() < Date.now()) return res.status(400).json({ error: 'That time is in the past.', fields: { date: 'In the past' } });
  const session = await upsertSession(service.id, startsAt, {
    capacity: cap,
    status: 'scheduled',
    note: typeof note === 'string' && note.trim() ? note.trim().slice(0, 200) : null,
  });
  await revalidatePublic(res);
  return res.status(201).json({ session });
}
