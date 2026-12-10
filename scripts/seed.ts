import { randomUUID } from 'crypto';
import { sql } from 'drizzle-orm';
import { db } from '../src/db/drizzle';
import { schedules, services, sessions } from '../src/db/schema';
import type { BookingMode, LocationType, PriceUnit, ServiceCategory } from '../src/db/schema';
import { studioTimeToDate } from '../src/lib/time';
import seed from '../src/data/seed-services.json';

interface SeedService {
  slug: string;
  name: string;
  category: ServiceCategory;
  summary: string;
  description: string;
  priceCents: number | null;
  priceLabel: string | null;
  priceUnit: PriceUnit;
  durationMinutes: number;
  capacity: number;
  maxPartySize: number;
  bookingMode: BookingMode;
  locationType: LocationType;
  imageUrl: string;
  sortOrder: number;
  schedules: { days: number[]; time: string }[];
  sessions: ({ startsAt: string } | { date: string; time: string })[];
}

// Seeds only an empty catalog, so services an admin edits or removes are never recreated by a deploy.
async function main() {
  if (process.env.VERCEL && !process.env.TURSO_AUTH_TOKEN) {
    console.warn('⚠️  TURSO_DATABASE_URL/TURSO_AUTH_TOKEN not set on Vercel; skipping');
    return;
  }
  const force = process.argv.includes('--force');
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(services);
  if (Number(n) > 0 && !force) {
    console.log(`ℹ️  Catalog already has ${n} services; skipping seed`);
    return;
  }

  const existing = new Set((await db.select({ slug: services.slug }).from(services)).map((r) => r.slug));
  let created = 0;
  for (const s of seed as SeedService[]) {
    if (existing.has(s.slug)) continue;
    const id = randomUUID();
    const { schedules: rules, sessions: dated, ...fields } = s;
    await db.insert(services).values({ ...fields, id, active: true });
    for (const rule of rules) {
      await db.insert(schedules).values({
        id: randomUUID(),
        serviceId: id,
        daysOfWeek: JSON.stringify(rule.days),
        startTime: rule.time,
      });
    }
    for (const d of dated) {
      const startsAt = 'startsAt' in d ? new Date(d.startsAt) : studioTimeToDate(d.date, d.time);
      await db.insert(sessions).values({ id: randomUUID(), serviceId: id, startsAt });
    }
    created++;
  }
  console.log(`✅ Seeded ${created} services`);
}

main().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
