import { db } from '../../../lib/db';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const author = String(b.author || '').trim().slice(0, 80);
  const text = String(b.text || '').trim().slice(0, 1500);
  const rating = Math.min(5, Math.max(1, parseInt(b.rating) || 5));
  if (!author || text.length < 5) return Response.json({ error: 'Add your name and a few words.' }, { status: 400 });
  const { data: c } = await db().from('campaigns').select('id').eq('slug', b.slug).maybeSingle();
  if (!c) return Response.json({ error: 'Campaign not found.' }, { status: 404 });
  const { error } = await db().from('testimonials').insert({ campaign_id: c.id, author, rating, text });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
