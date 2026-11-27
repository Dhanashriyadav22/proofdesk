import { db } from '../../../lib/db';
export const dynamic = 'force-dynamic';

export async function POST() {
  const key = crypto.randomUUID().replace(/-/g, '');
  const { error } = await db().from('owners').insert({ key });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ key });
}
