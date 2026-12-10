import type { NextApiRequest, NextApiResponse } from 'next';
import { MAX_IMAGE_BYTES, saveMedia, sniffImageType } from '@/db/media';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';

export const config = { api: { bodyParser: false } };

async function readBody(req: NextApiRequest, limit: number): Promise<Buffer | null> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) return null;
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks);
}

/** Accepts a raw image body (the admin UI resizes to ~1600px JPEG first). */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const data = await readBody(req, MAX_IMAGE_BYTES);
  if (!data) return res.status(413).json({ error: 'Image is too large (max 3 MB).' });
  const type = sniffImageType(data);
  if (!type) return res.status(415).json({ error: 'Upload a JPEG, PNG or WebP image.' });
  const id = await saveMedia(data, type, admin.id);
  const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
  return res.status(201).json({ url: `/api/media/${id}.${ext}` });
}
