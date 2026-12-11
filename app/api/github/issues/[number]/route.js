import { NextResponse } from 'next/server';
import { gh, repoPath, slimIssue } from '@/lib/gh';
export const dynamic = 'force-dynamic';
export async function GET(_req, { params }) {
  const { number } = await params; const n = parseInt(number, 10); if (!n) return NextResponse.json({ error: 'Bad number' }, { status: 400 });
  try { const i = await gh(`${repoPath}/issues/${n}`); if (i.pull_request) throw new Error('Not Found'); return NextResponse.json({ issue: slimIssue(i) }); }
  catch (e) { return NextResponse.json({ error: e.message }, { status: e.message === 'Not Found' ? 404 : 502 }); }
}
