import { migrate } from 'drizzle-orm/libsql/migrator';
import { db } from '../src/db/drizzle';

async function main() {
  if (process.env.VERCEL && !process.env.TURSO_AUTH_TOKEN) {
    console.warn('⚠️  TURSO_DATABASE_URL/TURSO_AUTH_TOKEN not set on Vercel; skipping');
    return;
  }
  await migrate(db, { migrationsFolder: './drizzle' });
  console.log('✅ Migrations applied');
}

main().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
