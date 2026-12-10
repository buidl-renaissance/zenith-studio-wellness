import type { NextApiRequest, NextApiResponse } from 'next';
import { createSchedule, parseScheduleInput } from '@/db/catalog';
import { getServiceById } from '@/db/booking';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';
import { revalidatePublic } from '@/lib/revalidate';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const service = await getServiceById(String(req.query.id));
  if (!service) return res.status(404).json({ error: 'Not found' });
  const parsed = parseScheduleInput(req.body || {});
  if ('errors' in parsed) return res.status(400).json({ error: 'Please fix the highlighted fields.', fields: parsed.errors });
  const schedule = await createSchedule(service.id, parsed.value);
  await revalidatePublic(res);
  return res.status(201).json({ schedule });
}
