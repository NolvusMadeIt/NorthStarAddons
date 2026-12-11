'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/sb';
import { SECTIONS } from '@/lib/config';
import { useAuth, SignInGate } from './Auth';
import ImagePicker from './ImagePicker';
import { img } from '@/lib/config';
import Icon from './Icon';
import Md from './Md';
const KD = { bug: { base: '/issues', Noun: 'Bug', title: 'Bug Tracker', new: '/issues/report', newLabel: 'Report a bug' }, feature: { base: '/features', Noun: 'Feature request', title: 'Feature Requests', new: '/features/new', newLabel: 'Request a feature' } };
const SL = { open: 'Open', 'under-review': 'Under review', planned: 'Planned', fixed: 'Fixed', implemented: 'Implemented', declined: 'Declined', closed: 'Closed' };
export function Status({ s }) { return <span className={`status status--${s}`}>{SL[s] || s}</span>; }
function useVotes(numbers, session) {
  const [v, setV] = useState({}); const key = numbers.join(',');
  useEffect(() => { if (!key) return; api(`/api/github/issues/0/vote?numbers=${key}`).then(d => setV(d.votes || {})).catch(() => {}); }, [key, session]);
  return [v, setV];
}
function VoteBtn({ n, v, setV }) {
  const { session, signIn } = useAuth(); const cur = v[n] || { votes: 0, mine: false };
  const click = async e => { e.preventDefault(); e.stopPropagation(); if (!session) return signIn(); try { const d = await api(`/api/github/issues/${n}/vote`, { method: 'POST', body: JSON.stringify({ on: !cur.mine }) }); setV({ ...v, [n]: d }); } catch (x) { alert(x.message); } };
  return <button className={`vote${cur.mine ? ' is-on' : ''}`} onClick={click} title={cur.mine ? 'Remove your vote' : 'Vote'}><Icon name="arrowUp" size={16} /><strong>{cur.votes}</strong></button>;
}
export function IssueList({ kind }) {
  const D = KD[kind]; const { session } = useAuth();
  const [all, setAll] = useState(null); const [err, setErr] = useState('');
  const [q, setQ] = useState(''); const [addon, setAddon] = useState(''); const [game, setGame] = useState(''); const [section, setSection] = useState(''); const [status, setStatus] = useState('active'); const [sort, setSort] = useState('newest');
  useEffect(() => { api(`/api/github/issues?kind=${kind}`).then(d => setAll(d.issues)).catch(e => { setErr(e.message); setAll([]); }); }, [kind]);
  const [v, setV] = useVotes((all || []).map(i => i.number), session);
  const rows = useMemo(() => (all || []).filter(i => (!q || (i.title + ' #' + i.number).toLowerCase().includes(q.toLowerCase())) && (!addon || i.labels.includes(addon)) && (!game || i.labels.includes(game)) && (!section || i.meta.section === section)
    && (status === 'all' || (status === 'active' ? i.state === 'open' : status === 'closed' ? i.state === 'closed' : i.status === status)))
    .sort((a, b) => sort === 'votes' ? ((v[b.number]?.votes || 0) - (v[a.number]?.votes || 0)) : sort === 'updated' ? b.updated_at.localeCompare(a.updated_at) : b.number - a.number), [all, q, addon, game, section, status, sort, v]);
  return <div className="wrap page">
    <header className="page-head page-head--row"><div><h1>{D.title}</h1><p className="lead">{kind === 'bug' ? 'Every report lives on GitHub. Vote on the bugs that hit you so the important ones get fixed first.' : 'Ideas for NorthStarUI and North Star Guides. Upvote the ones you want most.'}</p></div><Link className="btn btn--primary" href={D.new}><Icon name={kind === 'bug' ? 'flag' : 'bulb'} /> {D.newLabel}</Link></header>
    <div className="panel issue-filters">
      <div className="search"><Icon name="search" size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by title or #number" /></div>
      <select value={addon} onChange={e => setAddon(e.target.value)}><option value="">All addons</option><option>NorthStarUI</option><option>North Star Guides</option></select>
      <select value={game} onChange={e => setGame(e.target.value)}><option value="">All game versions</option><option value="retail">Retail</option><option value="forever">Forever</option></select>
      <select value={section} onChange={e => setSection(e.target.value)}><option value="">All sections</option>{SECTIONS.map(s => <option key={s}>{s}</option>)}</select>
      <select value={status} onChange={e => setStatus(e.target.value)}><option value="active">Open</option><option value="under-review">Under review</option><option value="planned">Planned</option><option value={kind === 'bug' ? 'fixed' : 'implemented'}>{kind === 'bug' ? 'Fixed' : 'Implemented'}</option><option value="declined">Declined</option><option value="closed">All closed</option><option value="all">Everything</option></select>
      <select value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest</option><option value="votes">Most voted</option><option value="updated">Recently updated</option></select>
    </div>
    {err ? <div className="panel error">{err}</div> : null}
    <div className="issue-list">{!all ? <div className="panel muted">Loading from GitHub…</div> : rows.length ? rows.map(i => <Link key={i.number} href={`${D.base}/${i.number}`} className="issue-row">
      <VoteBtn n={i.number} v={v} setV={setV} />
      <div className="issue-row__main"><div className="issue-row__title">{i.title}</div><div className="issue-row__meta"><span>#{i.number}</span><Status s={i.status} />{i.meta.addon ? <span className="chip chip--sm">{i.meta.addon}</span> : null}{i.meta.game ? <span className="chip chip--sm">{i.meta.game}</span> : null}{i.meta.section ? <span className="chip chip--sm">{i.meta.section}</span> : null}<span className="muted">{new Date(i.created_at).toLocaleDateString()}</span></div></div>
      <span className="issue-row__c"><Icon name="chat" size={14} /> {i.comments}</span></Link>)
      : <div className="panel empty">Nothing here yet. <Link href={D.new}>{D.newLabel}</Link>.</div>}</div>
  </div>;
}
export function IssueReport({ kind }) {
  const D = KD[kind]; const { session } = useAuth();
  const [step, setStep] = useState(1); const [all, setAll] = useState([]); const [q, setQ] = useState('');
  const [f, setF] = useState({ title: '', addon: 'NorthStarUI', game: 'retail', section: 'General', version: '', description: '', steps: '' });
  const [shots, setShots] = useState([]); const [tab, setTab] = useState('write'); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [done, setDone] = useState(null);
  useEffect(() => { api(`/api/github/issues?kind=${kind}`).then(d => setAll(d.issues)).catch(() => {}); }, [kind]);
  const words = q.toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const dupes = words.length ? all.filter(i => words.some(w => i.title.toLowerCase().includes(w))).slice(0, 8) : [];
  const set = (k, val) => setF({ ...f, [k]: val });
  const fullDesc = f.description + (shots.length ? '\n\n' + shots.map(p => `![](${img('issue-images', p)})`).join('\n') : '');
  const submit = async () => { setBusy(true); setErr(''); try { const d = await api('/api/github/issues', { method: 'POST', body: JSON.stringify({ kind, ...f, description: fullDesc }) }); setDone(d); } catch (x) { setErr(x.message); } setBusy(false); };
  const valid = f.title.trim().length >= 5 && f.description.trim().length >= 10;
  if (done) return <div className="wrap page page--narrow"><div className="panel gate"><h1>Thanks — it’s filed as #{done.number}</h1><p className="muted">You voted for it automatically. Follow it here or on GitHub.</p><div className="hero__cta"><Link className="btn btn--primary" href={`${D.base}/${done.number}`}>Open #{done.number}</Link><a className="btn" href={done.html_url} target="_blank" rel="noopener noreferrer">View on GitHub</a></div></div></div>;
  return <div className="wrap page page--narrow">
    <div className="crumbs"><Link href={D.base}>{D.title}</Link><span>{D.newLabel}</span></div>
    <header className="page-head"><div><h1>{D.newLabel}</h1></div></header>
    <ol className="steps">{['Search first', 'Details', 'Preview'].map((s, i) => <li key={s} className={step === i + 1 ? 'is-on' : step > i + 1 ? 'is-done' : ''}><span>{i + 1}</span>{s}</li>)}</ol>
    {step === 1 && <div className="panel form"><div className="field"><label>Describe it in a few words</label><input value={q} onChange={e => setQ(e.target.value)} placeholder={kind === 'bug' ? 'e.g. raid frames vanish after reload' : 'e.g. vertical action bars'} autoFocus /></div>
      {dupes.length ? <div><p className="small muted">Already reported? Vote on it instead of filing a duplicate:</p><div className="issue-list issue-list--compact">{dupes.map(i => <Link key={i.number} className="issue-row" href={`${D.base}/${i.number}`}><div className="issue-row__main"><div className="issue-row__title">{i.title}</div><div className="issue-row__meta"><span>#{i.number}</span><Status s={i.status} /></div></div></Link>)}</div></div> : q.length > 3 ? <p className="small muted">No matching reports.</p> : null}
      <div className="form__actions"><button className="btn btn--primary" onClick={() => { if (!f.title) set('title', q); setStep(2); }}>None of these — continue</button></div></div>}
    {step === 2 && <SignInGate what={kind === 'bug' ? 'report a bug' : 'request a feature'}><div className="panel form">
      <div className="field"><label>Title <span className="muted small">{f.title.length}/100</span></label><input maxLength={100} value={f.title} onChange={e => set('title', e.target.value)} /></div>
      <div className="row2"><div className="field"><label>Addon</label><select value={f.addon} onChange={e => set('addon', e.target.value)}><option>NorthStarUI</option><option>North Star Guides</option></select></div>
        <div className="field"><label>Game version</label><div className="seg">{[['retail', 'Retail'], ['forever', 'Forever']].map(([k, l]) => <button type="button" key={k} className={f.game === k ? 'is-on' : ''} onClick={() => set('game', k)}>{l}</button>)}</div></div></div>
      <div className="row2"><div className="field"><label>Section</label><select value={f.section} onChange={e => set('section', e.target.value)}>{SECTIONS.map(s => <option key={s}>{s}</option>)}</select></div>
        <div className="field"><label>Addon version</label><input maxLength={30} value={f.version} onChange={e => set('version', e.target.value)} placeholder="e.g. 0.1.0" /></div></div>
      <div className="field"><label>Description <span className="muted small">{f.description.length}/5000 · Markdown</span></label>
        <div className="md-tabs"><button type="button" className={tab === 'write' ? 'is-on' : ''} onClick={() => setTab('write')}>Write</button><button type="button" className={tab === 'preview' ? 'is-on' : ''} onClick={() => setTab('preview')}>Preview</button></div>
        {tab === 'write' ? <textarea rows={8} maxLength={5000} value={f.description} onChange={e => set('description', e.target.value)} placeholder={kind === 'bug' ? 'What happened, and what did you expect?' : 'What should it do, and why would it help?'} /> : <div className="md-preview"><Md>{fullDesc || '_Nothing to preview yet._'}</Md></div>}</div>
      <div className="field"><label>{kind === 'bug' ? 'Steps to reproduce' : 'More details'} <span className="muted small">(optional)</span></label><textarea rows={4} maxLength={3000} value={f.steps} onChange={e => set('steps', e.target.value)} placeholder={kind === 'bug' ? '1. Open…\n2. Click…' : ''} /></div>
      <div className="field"><label>Screenshots <span className="muted small">(optional)</span></label>{session ? <ImagePicker bucket="issue-images" prefix={session.user.id} value={shots} onChange={setShots} max={6} /> : null}</div>
      <div className="form__actions"><button className="btn btn--ghost" onClick={() => setStep(1)}>Back</button><button className="btn btn--primary" disabled={!valid} onClick={() => setStep(3)}>Preview</button></div>
    </div></SignInGate>}
    {step === 3 && <div className="panel form"><h2>{f.title}</h2><div className="issue-row__meta"><span className="chip chip--sm">{f.addon}</span><span className="chip chip--sm">{f.game === 'forever' ? 'Forever' : 'Retail'}</span><span className="chip chip--sm">{f.section}</span>{f.version ? <span className="chip chip--sm">v{f.version}</span> : null}</div>
      <Md>{fullDesc}</Md>{f.steps ? <><h3 className="h-sub">{kind === 'bug' ? 'Steps to reproduce' : 'More details'}</h3><Md>{f.steps}</Md></> : null}
      {err ? <div className="error">{err}</div> : null}
      <div className="form__actions"><button className="btn btn--ghost" onClick={() => setStep(2)}>Edit</button><button className="btn btn--primary" disabled={busy} onClick={submit}>{busy ? 'Submitting…' : 'Submit to GitHub'}</button></div></div>}
  </div>;
}
export function IssueDetail({ kind, number }) {
  const D = KD[kind]; const { session, signIn } = useAuth();
  const [i, setI] = useState(undefined); const [cm, setCm] = useState([]); const [body, setBody] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const loadC = () => api(`/api/github/issues/${number}/comments`).then(d => setCm(d.comments)).catch(() => {});
  useEffect(() => { api(`/api/github/issues/${number}`).then(d => setI(d.issue)).catch(() => setI(null)); loadC(); // eslint-disable-next-line
  }, [number]);
  const [v, setV] = useVotes(i ? [i.number] : [], session);
  if (i === undefined) return <div className="wrap page"><div className="panel muted">Loading from GitHub…</div></div>;
  if (!i) return <div className="wrap page"><div className="panel gate"><h1>Not found</h1><Link className="btn" href={D.base}>Back</Link></div></div>;
  const text = i.body.replace(/^\*\*(Addon|Game version|Section|Addon version|Reported by|Requested by):\*\*.*\n?/gm, '').trim();
  const post = async e => { e.preventDefault(); setBusy(true); setErr(''); try { await api(`/api/github/issues/${number}/comments`, { method: 'POST', body: JSON.stringify({ body }) }); setBody(''); await loadC(); } catch (x) { setErr(x.message); } setBusy(false); };
  return <div className="wrap page">
    <div className="crumbs"><Link href={D.base}>{D.title}</Link><span>#{i.number}</span></div>
    <div className="detail">
      <div className="detail__main">
        <header className="issue-head"><VoteBtn n={i.number} v={v} setV={setV} /><div><h1>{i.title}</h1><div className="issue-row__meta"><span>#{i.number}</span><Status s={i.status} />{i.labels.filter(l => !['bug', 'feature-request'].includes(l)).map(l => <span key={l} className="chip chip--sm">{l}</span>)}</div></div></header>
        <div className="panel article"><Md>{text}</Md></div>
        <section className="panel comments"><h2 className="h-sub">Comments ({cm.length})</h2>
          {cm.map(c => <div key={c.id} className="comment"><div className="comment__head">{c.avatar ? <img src={c.avatar} alt="" className="comment__av" /> : null}<strong>{c.name}</strong>{c.github ? <span className="chip chip--sm">GitHub</span> : null}<span className="muted small">{new Date(c.created_at).toLocaleString()}</span></div><Md>{c.body}</Md></div>)}
          {session ? <form className="comment-form" onSubmit={post}><textarea rows={3} maxLength={3000} value={body} onChange={e => setBody(e.target.value)} placeholder="Add a comment (Markdown works)" /><button className="btn btn--primary btn--sm" disabled={busy || body.trim().length < 2}>{busy ? 'Posting…' : 'Comment'}</button></form> : <button className="btn btn--sm" onClick={signIn}>Sign in with Discord to comment</button>}
          {err ? <div className="error">{err}</div> : null}
        </section>
      </div>
      <aside className="detail__side"><div className="panel action-card">
        <dl className="facts"><dt>Status</dt><dd><Status s={i.status} /></dd><dt>Addon</dt><dd>{i.meta.addon || '—'}</dd><dt>Game</dt><dd>{i.meta.game || '—'}</dd><dt>Section</dt><dd>{i.meta.section || '—'}</dd>{i.meta.version ? <><dt>Version</dt><dd>{i.meta.version}</dd></> : null}<dt>By</dt><dd>{(i.meta.reporter || '').replace(/ \(Discord.*$/, '') || '—'}</dd><dt>Opened</dt><dd>{new Date(i.created_at).toLocaleDateString()}</dd></dl>
        <a className="btn btn--block" href={i.html_url} target="_blank" rel="noopener noreferrer">View on GitHub</a>
      </div></aside>
    </div>
  </div>;
}
