import type { NextApiRequest, NextApiResponse } from 'next';
import { getMedia } from '@/db/media';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const id = String(req.query.id).replace(/\.\w+$/, '');
  const item = await getMedia(id);
  if (!item) return res.status(404).end();
  res.setHeader('Content-Type', item.contentType);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.status(200).send(item.data);
}
