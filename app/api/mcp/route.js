import { db, ownerByKey, slugify, originOf } from '../../../lib/db';
export const dynamic = 'force-dynamic';

const TOOLS = [
  {
    name: 'create_campaign',
    description: 'Create a testimonial collection page for a business. Write the title, a warm intro, 3-4 prompt questions that draw out specific, usable answers, and a thank-you message. Returns the public link to share with customers, the dashboard link, and the embed code.',
    inputSchema: {
      type: 'object',
      properties: {
        business_name: { type: 'string' },
        title: { type: 'string', description: 'Headline of the page, e.g. "Tell us about your planner"' },
        intro: { type: 'string', description: '1-2 friendly sentences' },
        questions: { type: 'array', items: { type: 'string' }, description: 'Prompts shown to the customer' },
        thank_you: { type: 'string' },
      },
      required: ['business_name', 'title', 'intro', 'questions', 'thank_you'],
    },
  },
  {
    name: 'list_testimonials',
    description: 'List collected testimonials, optionally filtered by campaign slug or status (pending, approved, hidden).',
    inputSchema: {
      type: 'object',
      properties: { campaign_slug: { type: 'string' }, status: { type: 'string', enum: ['pending', 'approved', 'hidden'] } },
    },
  },
  {
    name: 'update_testimonial',
    description: 'Edit a testimonial (fix typos, trim) or change its status to approved or hidden. Only approved testimonials appear on the public widget.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        text: { type: 'string' },
        author: { type: 'string' },
        status: { type: 'string', enum: ['pending', 'approved', 'hidden'] },
      },
      required: ['id'],
    },
  },
];

const text = (t) => ({ content: [{ type: 'text', text: typeof t === 'string' ? t : JSON.stringify(t, null, 2) }] });

async function callTool(name, a, owner, origin, key) {
  if (name === 'create_campaign') {
    const slug = slugify(a.title);
    const { error } = await db().from('campaigns').insert({
      owner_id: owner.id, slug, business_name: a.business_name, title: a.title,
      intro: a.intro, questions: a.questions || [], thank_you: a.thank_you,
    });
    if (error) return { ...text('Error: ' + error.message), isError: true };
    return text({
      collection_link: `${origin}/c/${slug}`,
      dashboard_link: `${origin}/dashboard?key=${key}`,
      embed_code: `<div data-proofdesk="${slug}"></div>\n<script src="${origin}/widget.js" async></script>`,
      next: 'Share the collection link with customers. Reviews arrive as pending; approve them in the dashboard or via update_testimonial.',
    });
  }
  if (name === 'list_testimonials') {
    const { data: cs } = await db().from('campaigns').select('id, slug, title').eq('owner_id', owner.id);
    let list = cs || [];
    if (a.campaign_slug) list = list.filter((c) => c.slug === a.campaign_slug);
    if (!list.length) return text([]);
    let q = db().from('testimonials').select('id, campaign_id, author, rating, text, status, created_at').in('campaign_id', list.map((c) => c.id)).order('created_at', { ascending: false });
    if (a.status) q = q.eq('status', a.status);
    const { data } = await q;
    return text((data || []).map((t) => ({ ...t, campaign: list.find((c) => c.id === t.campaign_id).slug, campaign_id: undefined })));
  }
  if (name === 'update_testimonial') {
    const { data: t } = await db().from('testimonials').select('id, campaigns!inner(owner_id)').eq('id', a.id).maybeSingle();
    if (!t || t.campaigns.owner_id !== owner.id) return { ...text('Testimonial not found.'), isError: true };
    const patch = {};
    if (a.text) patch.text = a.text.slice(0, 1500);
    if (a.author) patch.author = a.author.slice(0, 80);
    if (a.status) patch.status = a.status;
    await db().from('testimonials').update(patch).eq('id', a.id);
    return text('Updated.');
  }
  return { ...text('Unknown tool'), isError: true };
}

async function handle(msg, owner, origin, key) {
  const { id, method, params } = msg;
  if (id === undefined) return null; // notification
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });
  if (method === 'initialize')
    return ok({
      protocolVersion: params?.protocolVersion || '2025-03-26',
      capabilities: { tools: {} },
      serverInfo: { name: 'proofdesk', version: '1.0.0' },
    });
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({ tools: TOOLS });
  if (method === 'tools/call') {
    if (!owner) return ok({ ...text('Invalid or missing key in the connector URL.'), isError: true });
    try {
      return ok(await callTool(params.name, params.arguments || {}, owner, origin, key));
    } catch (e) {
      return ok({ ...text('Error: ' + e.message), isError: true });
    }
  }
  return err(-32601, 'Method not found');
}

export async function POST(req) {
  const key = new URL(req.url).searchParams.get('key');
  const owner = await ownerByKey(key);
  const origin = originOf(req);
  const body = await req.json();
  if (Array.isArray(body)) {
    const out = (await Promise.all(body.map((m) => handle(m, owner, origin, key)))).filter(Boolean);
    return out.length ? Response.json(out) : new Response(null, { status: 202 });
  }
  const res = await handle(body, owner, origin, key);
  return res ? Response.json(res) : new Response(null, { status: 202 });
}

export async function GET() {
  return new Response('Proofdesk MCP endpoint. Use POST.', { status: 405 });
}
