import { db } from '../../../../lib/db';
export const dynamic = 'force-dynamic';
const cors = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, max-age=30' };

export async function GET(_req, { params }) {
  const { data: c } = await db().from('campaigns').select('id').eq('slug', params.slug).maybeSingle();
  if (!c) return Response.json({ testimonials: [] }, { headers: cors });
  const { data } = await db().from('testimonials').select('author, rating, text').eq('campaign_id', c.id).eq('status', 'approved').order('created_at', { ascending: false });
  return Response.json({ testimonials: data || [] }, { headers: cors });
}
