import { randomUUID } from 'crypto';
import { eq } from 'drizzle-orm';
import { db } from './drizzle';
import { media } from './schema';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export async function saveMedia(data: Buffer, contentType: string, uploadedBy?: string): Promise<string> {
  const id = randomUUID();
  await db.insert(media).values({ id, data, contentType, byteSize: data.length, uploadedBy: uploadedBy ?? null });
  return id;
}

export async function getMedia(id: string): Promise<{ data: Buffer; contentType: string } | null> {
  const [row] = await db
    .select({ data: media.data, contentType: media.contentType })
    .from(media)
    .where(eq(media.id, id))
    .limit(1);
  return row ?? null;
}

/** Detects the image type from magic bytes rather than trusting the client. */
export function sniffImageType(buf: Buffer): (typeof ALLOWED_IMAGE_TYPES)[number] | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length > 12 && buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'image/webp';
  return null;
}
