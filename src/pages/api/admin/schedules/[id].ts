import type { NextApiRequest, NextApiResponse } from 'next';
import { deleteSchedule, getSchedule, parseScheduleInput, updateSchedule } from '@/db/catalog';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';
import { revalidatePublic } from '@/lib/revalidate';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  const id = String(req.query.id);
  if (!(await getSchedule(id))) return res.status(404).json({ error: 'Not found' });

  if (req.method === 'PUT') {
    const parsed = parseScheduleInput(req.body || {});
    if ('errors' in parsed) return res.status(400).json({ error: 'Please fix the highlighted fields.', fields: parsed.errors });
    const schedule = await updateSchedule(id, parsed.value);
    await revalidatePublic(res);
    return res.status(200).json({ schedule });
  }
  if (req.method === 'DELETE') {
    await deleteSchedule(id);
    await revalidatePublic(res);
    return res.status(200).json({ ok: true });
  }
  return methodNotAllowed(res, ['PUT', 'DELETE']);
}
