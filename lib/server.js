import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON, DEFAULTS } from './config';
export function sbServer(token) {
  return createClient(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: token ? { Authorization: `Bearer ${token}` } : {}, fetch: (u, o) => fetch(u, { ...o, cache: 'no-store' }) } });
}
export async function getSettings() {
  const { data } = await sbServer().from('site_settings').select('key,value');
  const s = { ...DEFAULTS }; (data || []).forEach(r => { s[r.key] = r.value; }); return s;
}
export async function getPages(section) {
  let q = sbServer().from('site_pages').select('id,section,slug,title,summary,hero_image,icon,sort,grp').eq('published', true).order('sort');
  if (section) q = q.eq('section', section);
  const { data } = await q; return data || [];
}
export async function getPage(section, slug) {
  const { data } = await sbServer().from('site_pages').select('*').eq('section', section).eq('slug', slug).eq('published', true).maybeSingle();
  return data;
}
// Identify the signed-in user from the bearer token the browser sends.
export async function userFromRequest(req) {
  const h = req.headers.get('authorization') || ''; const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) return null;
  const sb = sbServer(token); const { data, error } = await sb.auth.getUser(token);
  if (error || !data?.user) return null;
  return { user: data.user, token, sb };
}
