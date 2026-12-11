import { NextResponse } from 'next/server';
import { gh, repoPath, splitComment } from '@/lib/gh';
import { userFromRequest } from '@/lib/server';
export const dynamic = 'force-dynamic';
export async function GET(_req, { params }) {
  const { number } = await params; const n = parseInt(number, 10);
  try { const r = await gh(`${repoPath}/issues/${n}/comments?per_page=100`);
    return NextResponse.json({ comments: r.map(c => { const s = splitComment(c.body); return { id: c.id, name: s ? s.name : c.user.login, via: !!s, github: !s, avatar: s ? '' : c.user.avatar_url, body: s ? s.body : c.body, created_at: c.created_at }; }) }); }
  catch (e) { return NextResponse.json({ error: e.message }, { status: 502 }); }
}
export async function POST(req, { params }) {
  const { number } = await params; const n = parseInt(number, 10);
  const who = await userFromRequest(req); if (!who) return NextResponse.json({ error: 'Sign in with Discord first.' }, { status: 401 });
  const b = await req.json().catch(() => ({})); const body = String(b.body || '').trim();
  if (body.length < 2 || body.length > 3000) return NextResponse.json({ error: 'Comments need 2 to 3000 characters.' }, { status: 400 });
  const { data: me, error } = await who.sb.rpc('api_touch', { p_kind: 'comment' }); if (error) return NextResponse.json({ error: error.message }, { status: 429 });
  try { await gh(`${repoPath}/issues/${n}/comments`, { method: 'POST', body: JSON.stringify({ body: `**${me.username.replace(/\*/g, '')}** (via North Star Addons):\n\n${body}` }) }); return NextResponse.json({ ok: true }); }
  catch (e) { return NextResponse.json({ error: e.message }, { status: 502 }); }
}
