import type { NextApiRequest, NextApiResponse } from 'next';
import { getServiceBySlug, getUpcomingOccurrences } from '@/db/booking';
import { toPublicOccurrence } from '@/lib/publicCatalog';
import { methodNotAllowed } from '@/lib/request';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  const service = await getServiceBySlug(String(req.query.slug));
  if (!service || !service.active) return res.status(404).json({ error: 'Not found' });
  const occurrences = service.bookingMode === 'scheduled' ? await getUpcomingOccurrences([service]) : [];
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ occurrences: occurrences.map(toPublicOccurrence) });
}
