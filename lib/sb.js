'use client';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON } from './config';
let c;
export function sb() {
  if (!c) c = createClient(SUPABASE_URL, SUPABASE_ANON, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce' } });
  return c;
}
export async function rpc(name, args) {
  const { data, error } = await sb().rpc(name, args || {});
  if (error) throw new Error(error.message);
  return data;
}
export async function api(path, opts = {}) {
  const { data } = await sb().auth.getSession();
  const t = data?.session?.access_token;
  const r = await fetch(path, { ...opts, headers: { ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(t ? { Authorization: `Bearer ${t}` } : {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Request failed (${r.status})`);
  return j;
}
export async function upload(bucket, file, prefix) {
  if (file.size > (bucket === 'site-assets' ? 10 : 3) * 1048576) throw new Error(`${file.name} is too large.`);
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = `${prefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb().storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  return path;
}
