import { getUserByPhone, hasPin, promoteToAdmin, demoteToUser } from '../src/db/user';

// Usage: yarn admin:promote <phone> [--demote]
async function main() {
  const phone = (process.argv[2] || '').replace(/[\s\-()]/g, '');
  const demote = process.argv.includes('--demote');
  if (!phone) {
    console.error('Usage: yarn admin:promote <phone> [--demote]');
    process.exit(1);
  }
  const user = await getUserByPhone(phone);
  if (!user) {
    console.error(`No account with phone ${phone}. Register at /register first.`);
    process.exit(1);
  }
  if (!demote && !hasPin(user)) {
    console.error('That account has no PIN yet. Sign in once with a PIN, then rerun.');
    process.exit(1);
  }
  await (demote ? demoteToUser(user.id) : promoteToAdmin(user.id));
  console.log(`✅ ${user.displayName || user.username || phone} is now ${demote ? 'a regular user' : 'an admin'}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
