import { NextResponse } from 'next/server';
import { gh, repoPath, KIND_LABEL, slimIssue } from '@/lib/gh';
import { userFromRequest } from '@/lib/server';
import { SECTIONS } from '@/lib/config';
export const dynamic = 'force-dynamic';
const err = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
export async function GET(req) {
  const u = new URL(req.url); const kind = u.searchParams.get('kind') === 'feature' ? 'feature' : 'bug';
  try {
    const out = []; for (let page = 1; page <= 3; page++) { const r = await gh(`${repoPath}/issues?labels=${encodeURIComponent(KIND_LABEL[kind])}&state=all&per_page=100&page=${page}`); out.push(...r.filter(i => !i.pull_request)); if (r.length < 100) break; }
    return NextResponse.json({ issues: out.map(slimIssue).map(({ body, ...x }) => x) });
  } catch (e) { return err(e.message, 502); }
}
export async function POST(req) {
  const who = await userFromRequest(req); if (!who) return err('Sign in with Discord first.', 401);
  const b = await req.json().catch(() => ({})); const kind = b.kind === 'feature' ? 'feature' : 'bug';
  const title = String(b.title || '').trim(); const desc = String(b.description || '').trim(); const steps = String(b.steps || '').trim();
  const addon = b.addon === 'North Star Guides' ? 'North Star Guides' : 'NorthStarUI'; const game = b.game === 'forever' ? 'forever' : 'retail';
  const section = SECTIONS.includes(b.section) ? b.section : 'Other'; const version = String(b.version || '').trim().slice(0, 30);
  if (title.length < 5 || title.length > 100) return err('The title needs 5 to 100 characters.');
  if (desc.length < 10 || desc.length > 5000) return err('The description needs 10 to 5000 characters.');
  if (steps.length > 3000) return err('Steps can be at most 3000 characters.');
  let me; const { data, error } = await who.sb.rpc('api_touch', { p_kind: 'issue' }); if (error) return err(error.message, 429); me = data;
  const lines = [`**Addon:** ${addon}`, `**Game version:** ${game === 'forever' ? 'Forever' : 'Retail'}`, `**Section:** ${section}`];
  if (version) lines.push(`**Addon version:** ${version}`);
  lines.push(`**${kind === 'bug' ? 'Reported' : 'Requested'} by:** ${me.username} (Discord, via North Star Addons)`, '', '### Description', '', desc);
  if (steps) lines.push('', kind === 'bug' ? '### Steps to reproduce' : '### Details', '', steps);
  try {
    const i = await gh(`${repoPath}/issues`, { method: 'POST', body: JSON.stringify({ title, body: lines.join('\n'), labels: [KIND_LABEL[kind], addon, game, 'under-review'] }) });
    await who.sb.rpc('issue_vote', { p_number: i.number, p_on: true });
    return NextResponse.json({ number: i.number, html_url: i.html_url });
  } catch (e) { return err(e.message, 502); }
}
