import type { NextApiRequest, NextApiResponse } from 'next';
import { createService, parseServiceInput } from '@/db/catalog';
import { getServiceBySlug } from '@/db/booking';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';
import { revalidatePublic } from '@/lib/revalidate';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const parsed = parseServiceInput(req.body || {});
  if ('errors' in parsed) return res.status(400).json({ error: 'Please fix the highlighted fields.', fields: parsed.errors });
  if (await getServiceBySlug(parsed.value.slug)) {
    return res.status(409).json({ error: 'That URL slug is already used.', fields: { slug: 'Already in use' } });
  }
  const service = await createService(parsed.value);
  await revalidatePublic(res);
  return res.status(201).json({ service });
}
