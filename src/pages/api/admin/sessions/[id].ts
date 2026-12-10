import type { NextApiRequest, NextApiResponse } from 'next';
import { deleteSessionIfEmpty, getSessionById } from '@/db/booking';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';
import { revalidatePublic } from '@/lib/revalidate';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  if (req.method !== 'DELETE') return methodNotAllowed(res, ['DELETE']);
  const session = await getSessionById(String(req.query.id));
  if (!session) return res.status(404).json({ error: 'Not found' });
  const removed = await deleteSessionIfEmpty(session.id);
  if (!removed) return res.status(409).json({ error: 'This session has bookings. Cancel it instead.' });
  await revalidatePublic(res);
  return res.status(200).json({ ok: true });
}
