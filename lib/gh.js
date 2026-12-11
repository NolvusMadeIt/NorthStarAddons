import { REPO } from './config';
const API = 'https://api.github.com';
export async function gh(path, opts = {}) {
  const r = await fetch(API + path, { ...opts, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'NorthStarAddons', ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}), ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(opts.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.message || `GitHub ${r.status}`);
  return j;
}
export const repoPath = `/repos/${REPO}`;
export const KIND_LABEL = { bug: 'bug', feature: 'feature-request' };
const STATUS = ['under-review', 'planned', 'fixed', 'implemented', 'declined'];
export function parseMeta(body = '') {
  const f = k => (body.match(new RegExp(`\\*\\*${k}:\\*\\*\\s*(.+)`)) || [])[1]?.trim() || '';
  return { addon: f('Addon'), game: f('Game version'), section: f('Section'), version: f('Addon version'), reporter: f('Reported by') || f('Requested by') };
}
export function slimIssue(i) {
  const labels = (i.labels || []).map(l => typeof l === 'string' ? l : l.name);
  const status = i.state === 'closed' ? (labels.find(l => ['fixed', 'implemented', 'declined'].includes(l)) || 'closed') : (labels.find(l => STATUS.includes(l)) || 'open');
  return { number: i.number, title: i.title, state: i.state, status, labels, comments: i.comments, created_at: i.created_at, updated_at: i.updated_at, html_url: i.html_url, body: i.body || '', meta: parseMeta(i.body || '') };
}
export function splitComment(body = '') {
  const m = body.match(/^\*\*(.+?)\*\* \(via North Star Addons\):\n\n([\s\S]*)$/);
  return m ? { name: m[1], body: m[2] } : null;
}
