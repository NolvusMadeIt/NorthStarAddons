import { NextResponse } from 'next/server';
import { userFromRequest, sbServer } from '@/lib/server';
export const dynamic = 'force-dynamic';
// GET ?numbers=1,2,3 -> vote counts (and whether you voted, when signed in). POST {on} -> toggle your vote.
export async function GET(req, { params }) {
  const { number } = await params; const u = new URL(req.url);
  const nums = (u.searchParams.get('numbers') || number).split(',').map(x => parseInt(x, 10)).filter(Boolean).slice(0, 300);
  const who = await userFromRequest(req); const sb = who ? who.sb : sbServer();
  const { data, error } = await sb.rpc('issue_votes_get', { p_numbers: nums });
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ votes: data });
}
export async function POST(req, { params }) {
  const { number } = await params; const who = await userFromRequest(req); if (!who) return NextResponse.json({ error: 'Sign in with Discord to vote.' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const { data, error } = await who.sb.rpc('issue_vote', { p_number: parseInt(number, 10), p_on: !!b.on });
  return error ? NextResponse.json({ error: error.message }, { status: 400 }) : NextResponse.json(data);
}
