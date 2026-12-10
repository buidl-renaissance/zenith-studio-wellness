import type { NextApiResponse } from 'next';

/** Refreshes statically rendered public pages after catalog changes. */
export async function revalidatePublic(res: NextApiResponse) {
  try {
    await res.revalidate('/');
  } catch (err) {
    console.warn('[revalidate] failed for /', (err as Error).message);
  }
}
