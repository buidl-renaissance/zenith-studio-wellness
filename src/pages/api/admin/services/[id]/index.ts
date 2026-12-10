import type { NextApiRequest, NextApiResponse } from 'next';
import { deleteOrArchiveService, parseServiceInput, updateService } from '@/db/catalog';
import { getServiceById, getServiceBySlug } from '@/db/booking';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';
import { revalidatePublic } from '@/lib/revalidate';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  const id = String(req.query.id);
  const existing = await getServiceById(id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  if (req.method === 'PUT') {
    const parsed = parseServiceInput(req.body || {});
    if ('errors' in parsed) return res.status(400).json({ error: 'Please fix the highlighted fields.', fields: parsed.errors });
    const clash = await getServiceBySlug(parsed.value.slug);
    if (clash && clash.id !== id) return res.status(409).json({ error: 'That URL slug is already used.', fields: { slug: 'Already in use' } });
    const service = await updateService(id, parsed.value);
    await revalidatePublic(res);
    return res.status(200).json({ service });
  }

  if (req.method === 'DELETE') {
    const result = await deleteOrArchiveService(id);
    await revalidatePublic(res);
    return res.status(200).json({ result });
  }

  return methodNotAllowed(res, ['PUT', 'DELETE']);
}
