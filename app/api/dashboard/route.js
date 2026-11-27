import { db, ownerByKey } from '../../../lib/db';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  const owner = await ownerByKey(new URL(req.url).searchParams.get('key'));
  if (!owner) return Response.json({ error: 'Invalid key' }, { status: 401 });
  const { data: campaigns } = await db().from('campaigns').select('*').eq('owner_id', owner.id).order('created_at', { ascending: false });
  const ids = (campaigns || []).map((c) => c.id);
  const { data: ts } = ids.length
    ? await db().from('testimonials').select('*').in('campaign_id', ids).order('created_at', { ascending: false })
    : { data: [] };
  return Response.json({
    campaigns: (campaigns || []).map((c) => ({ ...c, testimonials: (ts || []).filter((t) => t.campaign_id === c.id) })),
  });
}

export async function PATCH(req) {
  const b = await req.json().catch(() => ({}));
  const owner = await ownerByKey(b.key);
  if (!owner) return Response.json({ error: 'Invalid key' }, { status: 401 });
  const { data: t } = await db().from('testimonials').select('id, campaigns!inner(owner_id)').eq('id', b.id).maybeSingle();
  if (!t || t.campaigns.owner_id !== owner.id) return Response.json({ error: 'Not found' }, { status: 404 });
  const patch = {};
  if (typeof b.text === 'string') patch.text = b.text.slice(0, 1500);
  if (typeof b.author === 'string') patch.author = b.author.slice(0, 80);
  if (['pending', 'approved', 'hidden'].includes(b.status)) patch.status = b.status;
  const { error } = await db().from('testimonials').update(patch).eq('id', b.id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
