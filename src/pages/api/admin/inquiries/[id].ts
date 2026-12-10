import type { NextApiRequest, NextApiResponse } from 'next';
import { updateInquiry } from '@/db/inquiries';
import { INQUIRY_STATUSES, type InquiryStatus } from '@/db/schema';
import { requireAdmin } from '@/lib/session';
import { methodNotAllowed } from '@/lib/request';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!(await requireAdmin(req, res))) return;
  if (req.method !== 'PATCH') return methodNotAllowed(res, ['PATCH']);
  const body = (req.body || {}) as Record<string, unknown>;
  const patch: { status?: InquiryStatus; adminNotes?: string | null } = {};
  if (body.status !== undefined) {
    if (!INQUIRY_STATUSES.includes(body.status as InquiryStatus)) return res.status(400).json({ error: 'Invalid status' });
    patch.status = body.status as InquiryStatus;
  }
  if (body.adminNotes !== undefined) patch.adminNotes = typeof body.adminNotes === 'string' ? body.adminNotes.slice(0, 2000) : null;
  const inquiry = await updateInquiry(String(req.query.id), patch);
  if (!inquiry) return res.status(404).json({ error: 'Not found' });
  return res.status(200).json({ inquiry });
}
