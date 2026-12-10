import { randomUUID } from 'crypto';
import { desc, eq } from 'drizzle-orm';
import { db } from './drizzle';
import { inquiries, type Inquiry, type InquiryStatus, type InquiryType } from './schema';

export interface CreateInquiryInput {
  type: InquiryType;
  packageName?: string | null;
  name: string;
  email: string;
  phone?: string | null;
  preferredDate?: string | null;
  guestCount?: number | null;
  theme?: string | null;
  message?: string | null;
}

export async function createInquiry(input: CreateInquiryInput): Promise<Inquiry> {
  const now = new Date();
  const [row] = await db
    .insert(inquiries)
    .values({ ...input, id: randomUUID(), status: 'new', createdAt: now, updatedAt: now })
    .returning();
  return row;
}

export async function listInquiries(status?: InquiryStatus): Promise<Inquiry[]> {
  const q = db.select().from(inquiries);
  return (status ? q.where(eq(inquiries.status, status)) : q).orderBy(desc(inquiries.createdAt)).limit(300);
}

export async function updateInquiry(
  id: string,
  patch: { status?: InquiryStatus; adminNotes?: string | null },
): Promise<Inquiry | null> {
  const [row] = await db
    .update(inquiries)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(inquiries.id, id))
    .returning();
  return row ?? null;
}
