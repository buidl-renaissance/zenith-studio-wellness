import type { NextApiRequest, NextApiResponse } from 'next';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function cleanText(value: unknown, max = 500): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function cleanEmail(value: unknown): string | null {
  const v = cleanText(value, 200).toLowerCase();
  return EMAIL_RE.test(v) ? v : null;
}

export function cleanPhone(value: unknown): string | null {
  const v = cleanText(value, 40);
  const digits = v.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15 ? v : null;
}

// Simple fixed-window limiter per server instance; enough to blunt form spam.
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(req: NextApiRequest, res: NextApiResponse, bucket: string, limit: number, windowMs = 60_000): boolean {
  const ip = (req.headers['x-forwarded-for'] as string | undefined)?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
    return true;
  }
  entry.count++;
  if (entry.count > limit) {
    res.setHeader('Retry-After', Math.ceil((entry.resetAt - now) / 1000));
    res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
    return false;
  }
  return true;
}

export function methodNotAllowed(res: NextApiResponse, allowed: string[]) {
  res.setHeader('Allow', allowed.join(', '));
  res.status(405).json({ error: 'Method not allowed' });
}
