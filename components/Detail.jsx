'use client';
import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { rpc } from '@/lib/sb';
import { KINDS } from './kinds';
import { useAuth } from './Auth';
import Lightbox from './Lightbox';
import Icon from './Icon';
import Md from './Md';
import PresetPreview from './PresetPreview';
const RES = [['1080', '1080p'], ['1440', '1440p'], ['4k', '4K'], ['uw', 'Ultrawide']];
async function copyText(t) { try { await navigator.clipboard.writeText(t); return true; } catch { try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return !!ok; } catch { return false; } } }
export default function Detail({ kind, slug }) {
  const K = KINDS[kind]; const { session, signIn, isAdmin } = useAuth(); const router = useRouter();
  const [r, setR] = useState(undefined); const [cm, setCm] = useState([]); const [body, setBody] = useState(''); const [msg, setMsg] = useState(''); const [res, setRes] = useState(''); const [rep, setRep] = useState(null); const [view, setView] = useState('preview');
  const load = useCallback(async () => { try { const [f, a] = K.get(slug); const d = await rpc(f, a); setR(d); if (d) { const [cf, ca] = K.comments(d.id); setCm(await rpc(cf, ca)); if (kind === 'preset') setRes(RES.find(([k]) => d.strings?.[k])?.[0] || ''); } } catch (e) { setR(null); setMsg(e.message); } }, [K, slug, kind]);
  useEffect(() => { load(); }, [load, session]);
  const flash = m => { setMsg(m); setTimeout(() => setMsg(''), 2500); };
  if (r === undefined && kind === 'preset') return <div className="wrap page"><div className="detail"><div className="detail__main"><PresetPreview strings={{}} res="1440" onRes={() => {}} pageLoading /></div></div></div>;
  if (r === undefined) return <div className="wrap page"><div className="panel muted">Loading…</div></div>;
  if (!r) return <div className="wrap page"><div className="panel gate"><h1>{K.Noun} not found</h1><Link className="btn" href={K.base}>Back to {K.noun}s</Link></div></div>;
  const images = K.images(r);
  const doCopy = async (text, count) => { if (!text) return flash('No string for this resolution yet.'); const ok = await copyText(text); if (!ok) return flash('Copy was blocked by the browser. Select the string and press Ctrl+C.'); flash('Copied to clipboard'); if (count) { const [f, a] = K.copy(r.id); const d = await rpc(f, a).catch(() => null); if (d) setR({ ...r, downloads_count: d.downloads_count }); } };
  const fav = async () => { if (!session) return signIn(); try { const [f, a] = K.like(r.id, !r.liked); const d = await rpc(f, a); setR({ ...r, liked: d.liked, likes_count: d.likes_count }); } catch (e) { flash(e.message); } };
  const share = async () => { const u = window.location.href; if (navigator.share) { try { await navigator.share({ title: r.title, url: u }); return; } catch {} } await copyText(u); flash('Link copied'); };
  const post = async e => { e.preventDefault(); if (!body.trim()) return; try { const [f, a] = K.addComment(r.id, body); await rpc(f, a); setBody(''); const [cf, ca] = K.comments(r.id); setCm(await rpc(cf, ca)); } catch (e2) { flash(e2.message); } };
  const delC = async id => { if (!confirm('Delete this comment?')) return; try { const [f, a] = K.delComment(id); await rpc(f, a); setCm(cm.filter(c => c.id !== id)); } catch (e) { flash(e.message); } };
  const sendReport = async () => { if (!session) return signIn(); if ((rep.reason || '').trim().length < 3) return flash('Say what is wrong (3+ characters).'); try { const [f, a] = K.report(r.id, rep.comment || null, rep.reason); await rpc(f, a); setRep(null); flash('Report sent to the moderators'); } catch (e) { flash(e.message); } };
  const delAll = async () => { if (!confirm(`Delete this ${K.noun}?`)) return; try { const [f, a] = K.del(r.id); await rpc(f, a); router.push(K.base); } catch (e) { flash(e.message); } };
  const yt = (r.youtube_url || '').match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/)?.[1];
  return <div className="wrap page">
    <div className="crumbs"><Link href={K.base}>{K.Noun}s</Link><span>{r.title}</span></div>
    <div className="detail">
      <div className="detail__main">
        <header className="detail__head"><h1>{r.title}</h1>{K.sample(r) ? <span className="badge">Example</span> : null}
          <div className="detail__by"><span className="author">{r.author?.avatar ? <img src={r.author.avatar} alt="" /> : <img src="/img/logo.png" alt="" />}{r.author?.username}</span><span className="muted">{new Date(r.created_at).toLocaleDateString()}</span></div>
          <div className="g-card__tags">{K.tagsOf(r).map(t => <span key={t} className="chip">{t}</span>)}{r.ui_scale ? <span className="chip">UI scale {r.ui_scale}</span> : null}</div></header>
        {kind === 'preset' ? <>
          {images.length ? <div className="seg seg--tabs"><button className={view === 'preview' ? 'is-on' : ''} onClick={() => setView('preview')}>Layout preview</button><button className={view === 'shots' ? 'is-on' : ''} onClick={() => setView('shots')}>Screenshots ({images.length})</button></div> : null}
          {K.sample(r) ? <div className="nsp-notice nsp-notice--example"><b>Example preset.</b> This is a sample layout that will be replaced with a real import string and screenshot.</div> : null}
          {view === 'shots' && images.length ? <Lightbox images={images} main /> : <PresetPreview strings={r.strings} res={res} onRes={setRes} uiScale={r.ui_scale} tags={K.tagsOf(r)} client={r.client} shots={images} shotRes={r.shot_res || ''} />}
          {kind === 'preset' && r.shot_res && images[0] ? <p className="small muted shot-full"><a href={images[0].startsWith('/presets/') ? images[0].replace('.webp', '-full.png') : images[0]} target="_blank" rel="noreferrer">Open the full-size screenshot</a></p> : null}
        </> : images.length ? <Lightbox images={images} main /> : <div className="detail-ph"><div><img src="/img/logo.png" alt="" />No screenshots yet</div></div>}
        {r.description ? <div className="panel article"><Md>{r.description}</Md></div> : null}
        {yt ? <div className="video"><iframe src={`https://www.youtube-nocookie.com/embed/${yt}`} title="Video" allowFullScreen loading="lazy" /></div> : null}
        {(r.links || []).length ? <div className="panel"><div className="filters__title">Links</div>{r.links.map(l => <div key={l}><a href={l} target="_blank" rel="noopener noreferrer">{l}</a></div>)}</div> : null}
        <section className="panel comments"><h2 className="h-sub">Comments ({cm.length})</h2>
          {cm.map(c => <div key={c.id} className="comment"><div className="comment__head"><strong>{c.author?.username}</strong><span className="muted small">{new Date(c.created_at).toLocaleString()}</span>
            {c.mine || isAdmin ? <button className="link-btn" onClick={() => delC(c.id)}>Delete</button> : session ? <button className="link-btn" onClick={() => setRep({ comment: c.id, reason: '' })}>Report</button> : null}</div><p>{c.body}</p></div>)}
          {session ? <form onSubmit={post} className="comment-form"><textarea value={body} onChange={e => setBody(e.target.value)} maxLength={1000} rows={3} placeholder="Leave a comment" /><button className="btn btn--primary btn--sm" disabled={!body.trim()}>Post</button></form>
            : <button className="btn btn--sm" onClick={signIn}>Sign in with Discord to comment</button>}
        </section>
      </div>
      <aside className="detail__side">
        <div className="panel action-card">
          <div className="stats"><div><strong>{r.downloads_count}</strong><span>Copies</span></div><div><strong>{r.likes_count}</strong><span>Favorites</span></div><div><strong>{cm.length}</strong><span>Comments</span></div></div>
          {kind === 'preset' ? <>
            <label className="lbl">NorthStarUI import string</label>
            <div className="res-tabs">{RES.map(([k, l]) => <button key={k} disabled={!r.strings?.[k]} className={res === k ? 'is-on' : ''} onClick={() => setRes(k)}>{l}</button>)}</div>
            <div className="code-box">{(r.strings?.[res] || '').slice(0, 140)}…</div>
            <button className="btn btn--primary btn--block" disabled={!r.strings?.[res]} onClick={() => doCopy(r.strings[res], true)}><Icon name="copy" size={16} /> Copy Import String</button>
            {r.editmode_string ? <><label className="lbl">Blizzard Edit Mode</label><div className="code-box">{r.editmode_string.slice(0, 140)}…</div><button className="btn btn--block" onClick={() => doCopy(r.editmode_string, false)}><Icon name="copy" size={16} /> Copy Edit Mode</button></> : null}
          </> : <>
            <label className="lbl">Guide import string</label><div className="code-box">{r.guide_string.slice(0, 140)}…</div>
            <button className="btn btn--primary btn--block" onClick={() => doCopy(r.guide_string, true)}><Icon name="copy" size={16} /> Copy Guide String</button>
            <p className="muted small">In game: Settings → Import a guide, or <code>/northstar import</code>.</p>
          </>}
          <div className="action-row"><button className={`btn btn--sm${r.liked ? ' is-fav' : ''}`} onClick={fav}><Icon name="heart" size={16} /> {r.liked ? 'Favorited' : 'Favorite'}</button><button className="btn btn--sm" onClick={share}><Icon name="share" size={16} /> Share</button><button className="btn btn--sm" onClick={() => session ? setRep({ comment: null, reason: '' }) : signIn()}><Icon name="flag" size={16} /> Report</button></div>
          {kind === 'preset' && (r.is_owner || isAdmin) ? <Link className="btn btn--sm btn--block" href={'/presets/' + (r.slug || r.id) + '/edit'}><Icon name="pen" size={16} /> Edit {r.is_example ? 'example' : 'preset'} (strings, screenshot)</Link> : null}
          {r.is_owner || isAdmin ? <button className="btn btn--sm btn--danger btn--block" onClick={delAll}><Icon name="trash" size={16} /> Delete {K.noun}</button> : null}
          {msg ? <div className="toast">{msg}</div> : null}
        </div>
      </aside>
    </div>
    {rep ? <div className="modal" onClick={() => setRep(null)}><div className="panel modal__box" onClick={e => e.stopPropagation()}><h3>Report {rep.comment ? 'comment' : K.noun}</h3><textarea rows={4} maxLength={500} value={rep.reason} onChange={e => setRep({ ...rep, reason: e.target.value })} placeholder="What is wrong?" /><div className="action-row"><button className="btn btn--primary btn--sm" onClick={sendReport}>Send report</button><button className="btn btn--sm" onClick={() => setRep(null)}>Cancel</button></div></div></div> : null}
  </div>;
}
