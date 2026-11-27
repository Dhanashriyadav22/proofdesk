import { createClient } from '@supabase/supabase-js';

let client;
export function db() {
  if (!client) {
    client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    });
  }
  return client;
}

export async function ownerByKey(key) {
  if (!key) return null;
  const { data } = await db().from('owners').select('*').eq('key', key).maybeSingle();
  return data;
}

export function slugify(s) {
  const base = String(s || 'campaign').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'campaign';
  return base + '-' + Math.random().toString(36).slice(2, 6);
}

export function originOf(req) {
  const h = req.headers;
  const proto = h.get('x-forwarded-proto') || 'https';
  return `${proto}://${h.get('host')}`;
}
