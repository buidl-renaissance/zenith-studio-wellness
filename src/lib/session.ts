import type { NextApiRequest, NextApiResponse } from 'next';
import type { IncomingMessage } from 'http';
import { createHmac, timingSafeEqual } from 'crypto';
import { getUserById, isUserActive, type User } from '@/db/user';

export const SESSION_COOKIE = 'user_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24;

// How the session was established. Only phone + PIN sessions can reach admin,
// because app-context and QR sessions are not proven by a secret.
export type SessionMethod = 'pin' | 'app' | 'qr';

let warnedDevSecret = false;

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be set (at least 16 characters)');
  }
  if (!warnedDevSecret) {
    console.warn('[session] SESSION_SECRET not set; using an insecure development secret');
    warnedDevSecret = true;
  }
  return 'zenith-dev-only-secret-do-not-use';
}

export function sign(value: string, purpose = 'session'): string {
  return createHmac('sha256', getSecret()).update(`${purpose}:${value}`).digest('base64url');
}

export function verifySignature(value: string, signature: string, purpose = 'session'): boolean {
  const expected = Buffer.from(sign(value, purpose));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function sessionCookie(userId: string, method: SessionMethod): string {
  const expires = Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = `${userId}.${method}.${expires}`;
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${SESSION_COOKIE}=${payload}.${sign(payload)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`;
}

export function setSessionCookie(res: NextApiResponse, userId: string, method: SessionMethod) {
  res.setHeader('Set-Cookie', sessionCookie(userId, method));
}

export interface SessionInfo {
  userId: string;
  method: SessionMethod;
}

export function readSession(req: IncomingMessage | NextApiRequest): SessionInfo | null {
  const match = (req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  if (!match) return null;
  const parts = decodeURIComponent(match[1]).split('.');
  if (parts.length !== 4) return null;
  const [userId, method, expires, signature] = parts;
  const payload = `${userId}.${method}.${expires}`;
  if (!verifySignature(payload, signature)) return null;
  if (Number(expires) * 1000 < Date.now()) return null;
  if (method !== 'pin' && method !== 'app' && method !== 'qr') return null;
  return { userId, method };
}

export async function getSessionUser(req: IncomingMessage | NextApiRequest): Promise<{ user: User; method: SessionMethod } | null> {
  const session = readSession(req);
  if (!session) return null;
  const user = await getUserById(session.userId);
  if (!user || !isUserActive(user)) return null;
  return { user, method: session.method };
}

export async function getAdminUser(req: IncomingMessage | NextApiRequest): Promise<User | null> {
  const session = await getSessionUser(req);
  if (!session || session.method !== 'pin' || session.user.role !== 'admin') return null;
  return session.user;
}

/** Resolves the admin user, or responds 401/403 and returns null. */
export async function requireAdmin(req: NextApiRequest, res: NextApiResponse): Promise<User | null> {
  const session = await getSessionUser(req);
  if (!session) {
    res.status(401).json({ error: 'Sign in required' });
    return null;
  }
  if (session.method !== 'pin' || session.user.role !== 'admin') {
    res.status(403).json({ error: 'Admin access required' });
    return null;
  }
  return session.user;
}
