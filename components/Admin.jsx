'use client';
import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import { sb, rpc, upload } from '@/lib/sb';
import { img, DEFAULTS } from '@/lib/config';
import { useAuth, SignInGate } from './Auth';
import Md from './Md';
import Icon from './Icon';
const TABS = [['settings', 'Site Settings', 'settings'], ['pages', 'Pages & Modules', 'book'], ['media', 'Media Library', 'image'], ['mod', 'Community Moderation', 'shield']];
async function uploadAsset(file, user) { const path = await upload('site-assets', file, 'media'); const url = img('site-assets', path); await sb().from('site_media').insert({ path, url, name: file.name, size: file.size, mime: file.type, created_by: user }); return url; }
function ImgField({ label, value, onChange, user }) {
  const [busy, setBusy] = useState(false);
  return <div className="field"><label>{label}</label><div className="img-field">{value ? <img src={value} alt="" /> : <div className="img-field__ph"><Icon name="image" /></div>}
    <div className="img-field__ctl"><input value={value || ''} onChange={e => onChange(e.target.value)} placeholder="Image URL or upload" />
      <label className="btn btn--sm">{busy ? 'Uploading…' : 'Upload'}<input hidden type="file" accept="image/*" onChange={async e => { const f = e.target.files[0]; if (!f) return; setBusy(true); try { onChange(await uploadAsset(f, user)); } catch (x) { alert(x.message); } setBusy(false); }} /></label>
      {value ? <button type="button" className="btn btn--sm btn--ghost" onClick={() => onChange('')}>Clear</button> : null}</div></div></div>;
}
function Settings({ user }) {
  const [s, setS] = useState(null); const [msg, setMsg] = useState('');
  useEffect(() => { sb().from('site_settings').select('key,value').then(({ data }) => { const o = { ...DEFAULTS }; (data || []).forEach(r => o[r.key] = r.value); setS(o); }); }, []);
  if (!s) return <div className="muted">Loading…</div>;
  const set = (k, v) => setS({ ...s, [k]: v });
  const save = async () => { const rows = Object.entries(s).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() })); const { error } = await sb().from('site_settings').upsert(rows); setMsg(error ? error.message : 'Saved. The site shows the change on the next page load.'); };
  const T = (k, l, ph) => <div className="field"><label>{l}</label><input value={s[k] || ''} onChange={e => set(k, e.target.value)} placeholder={ph} /></div>;
  return <div className="admin-form">
    <h3>Identity</h3><div className="row2">{T('site_title', 'Site title')}{T('tagline', 'Tagline')}</div>
    <h3>Home hero</h3>{T('hero_headline', 'Hero headline')}<div className="field"><label>Hero subheadline</label><textarea rows={3} value={s.hero_subheadline || ''} onChange={e => set('hero_subheadline', e.target.value)} /></div>
    <div className="row2"><ImgField label="Hero image" value={s.hero_image} onChange={v => set('hero_image', v)} user={user} /><ImgField label="Logo" value={s.logo} onChange={v => set('logo', v)} user={user} /></div>
    <ImgField label="About page image" value={s.about_image} onChange={v => set('about_image', v)} user={user} />
    <h3>Links & downloads</h3>{T('discord_invite', 'Discord invite', 'https://discord.com/invite/…')}
    <div className="row2">{T('nsui_download_url', 'NorthStarUI download URL', 'https://…zip')}{T('nsui_version', 'NorthStarUI current version', '0.1.0')}</div>
    <div className="row2">{T('guides_download_url', 'North Star Guides download URL', 'https://…zip')}{T('guides_version', 'North Star Guides current version', '0.4.4.2')}</div>
    <h3>Announcement banner</h3><label className="check"><input type="checkbox" checked={!!s.announcement_enabled} onChange={e => set('announcement_enabled', e.target.checked)} /> Show the banner at the top of every page</label>
    {T('announcement_text', 'Banner text')}
    <div className="form__actions"><button className="btn btn--primary" onClick={save}>Save settings</button>{msg ? <span className="muted">{msg}</span> : null}</div>
  </div>;
}
const SEC = [['showcase', 'Home showcase cards'], ['nsui', 'NorthStarUI modules'], ['guides', 'North Star Guides pages'], ['info', 'Info pages (About, FAQ, Support, Changelog, Download)']];
const GRP = [['', '—'], ['setup-and-looks', 'Setup & Looks'], ['frames-and-bars', 'Frames & Bars'], ['interface', 'Interface'], ['groups-and-combat', 'Groups & Combat'], ['extras-and-sharing', 'Extras & Sharing']];
const url = p => p.section === 'nsui' ? (p.slug === 'overview' ? '/northstarui' : `/northstarui/${p.slug}`) : p.section === 'guides' ? (p.slug === 'overview' ? '/north-star-guides' : `/north-star-guides/${p.slug}`) : p.section === 'info' ? `/${p.slug}` : '/';
function Pages({ user }) {
  const [sec, setSec] = useState('nsui'); const [list, setList] = useState([]); const [ed, setEd] = useState(null); const [msg, setMsg] = useState(''); const [prev, setPrev] = useState(false);
  const load = useCallback(() => sb().from('site_pages').select('*').eq('section', sec).order('sort').then(({ data }) => setList(data || [])), [sec]);
  useEffect(() => { load(); setEd(null); }, [load]);
  const set = (k, v) => setEd({ ...ed, [k]: v });
  const save = async () => { const row = { ...ed, updated_at: new Date().toISOString() }; if (!row.id) delete row.id; const q = row.id ? sb().from('site_pages').update(row).eq('id', row.id) : sb().from('site_pages').insert(row); const { data, error } = await q.select().single(); if (error) return setMsg(error.message); setEd(data); setMsg('Saved — live now.'); load(); };
  const del = async () => { if (!confirm(`Delete "${ed.title}"?`)) return; const { error } = await sb().from('site_pages').delete().eq('id', ed.id); if (error) return setMsg(error.message); setEd(null); load(); };
  const addGallery = async e => { const files = [...e.target.files]; const out = [...(ed.gallery || [])]; for (const f of files) { try { out.push(await uploadAsset(f, user)); } catch (x) { alert(x.message); } } set('gallery', out); };
  return <div className="admin-pages">
    <div className="admin-pages__list"><select value={sec} onChange={e => setSec(e.target.value)}>{SEC.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      <button className="btn btn--sm btn--primary btn--block" onClick={() => setEd({ section: sec, slug: '', title: '', summary: '', body: '', hero_image: '', gallery: [], icon: '', sort: (list.at(-1)?.sort || 0) + 1, published: true, grp: '' })}><Icon name="plus" size={16} /> New page</button>
      {list.map(p => <button key={p.id} className={`admin-pages__item${ed?.id === p.id ? ' is-on' : ''}`} onClick={() => { setEd(p); setMsg(''); }}>{p.icon ? <img src={p.icon} alt="" /> : null}<span>{p.title}</span>{!p.published ? <span className="chip chip--sm">Draft</span> : null}</button>)}</div>
    <div className="admin-pages__ed">{!ed ? <div className="empty muted">Pick a page to edit, or create a new one.</div> : <div className="admin-form">
      <div className="row2"><div className="field"><label>Title</label><input value={ed.title} onChange={e => set('title', e.target.value)} /></div><div className="field"><label>Slug (URL)</label><input value={ed.slug} onChange={e => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))} placeholder="my-page" /></div></div>
      <div className="field"><label>Summary</label><textarea rows={2} value={ed.summary} onChange={e => set('summary', e.target.value)} /></div>
      {ed.section === 'showcase' ? <div className="field"><label>Card link (path or URL)</label><input value={ed.body} onChange={e => set('body', e.target.value)} placeholder="/presets" /></div> :
        <div className="field"><label>Body (Markdown) <button type="button" className="link-btn" onClick={() => setPrev(!prev)}>{prev ? 'Edit' : 'Preview'}</button></label>{prev ? <div className="md-preview"><Md>{ed.body}</Md></div> : <textarea rows={16} value={ed.body} onChange={e => set('body', e.target.value)} className="mono" />}</div>}
      <div className="row2"><ImgField label={ed.section === 'showcase' ? 'Card image' : 'Hero screenshot'} value={ed.hero_image} onChange={v => set('hero_image', v)} user={user} /><ImgField label="Icon" value={ed.icon} onChange={v => set('icon', v)} user={user} /></div>
      {ed.section !== 'showcase' ? <div className="field"><label>Gallery</label><div className="img-pick">{(ed.gallery || []).map(g => <div key={g} className="img-pick__item"><img src={g} alt="" /><button type="button" onClick={() => set('gallery', ed.gallery.filter(x => x !== g))}>✕</button></div>)}<label className="img-pick__add">+ Add<input hidden multiple type="file" accept="image/*" onChange={addGallery} /></label></div></div> : null}
      <div className="row3">{ed.section === 'nsui' ? <div className="field"><label>Menu group</label><select value={ed.grp || ''} onChange={e => set('grp', e.target.value)}>{GRP.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div> : null}
        <div className="field"><label>Order</label><input type="number" value={ed.sort} onChange={e => set('sort', parseInt(e.target.value, 10) || 0)} /></div>
        <label className="check"><input type="checkbox" checked={ed.published} onChange={e => set('published', e.target.checked)} /> Published</label></div>
      <div className="form__actions"><button className="btn btn--primary" onClick={save} disabled={!ed.title || !ed.slug}>Save page</button>{ed.id ? <><a className="btn btn--ghost" href={url(ed)} target="_blank" rel="noopener noreferrer">View</a><button className="btn btn--danger" onClick={del}>Delete</button></> : null}{msg ? <span className="muted">{msg}</span> : null}</div>
    </div>}</div>
  </div>;
}
function Media({ user }) {
  const [list, setList] = useState([]); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  const load = () => sb().from('site_media').select('*').order('created_at', { ascending: false }).then(({ data }) => setList(data || []));
  useEffect(() => { load(); }, []);
  const add = async e => { setBusy(true); for (const f of [...e.target.files]) { try { await uploadAsset(f, user); } catch (x) { alert(x.message); } } e.target.value = ''; setBusy(false); load(); };
  const del = async m => { if (!confirm(`Delete ${m.name}? Pages using it will show a broken image.`)) return; await sb().storage.from('site-assets').remove([m.path]); await sb().from('site_media').delete().eq('id', m.id); load(); };
  return <div><label className="btn btn--primary">{busy ? 'Uploading…' : 'Upload images'}<input hidden multiple type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={add} /></label>{msg ? <span className="muted"> {msg}</span> : null}
    <div className="media-grid">{list.map(m => <div key={m.id} className="media-item"><a href={m.url} target="_blank" rel="noopener noreferrer"><img src={m.url} alt="" /></a><div className="small ellipsis">{m.name}</div>
      <div className="action-row"><button className="btn btn--sm" onClick={async () => { await navigator.clipboard.writeText(m.url); setMsg('URL copied'); }}><Icon name="copy" size={14} /> Copy URL</button><button className="btn btn--sm btn--danger" onClick={() => del(m)}><Icon name="trash" size={14} /></button></div></div>)}</div>
    {!list.length ? <div className="empty muted">No uploads yet.</div> : null}</div>;
}
function Mod({ me }) {
  const [d, setD] = useState(null); const [err, setErr] = useState(''); const [t, setT] = useState('reports');
  const load = () => rpc('admin_overview').then(setD).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  const act = async (kind, id, field, on = true) => { if (field === 'delete' && !confirm('Delete permanently?')) return; try { await rpc('admin_set', { p_kind: kind, p_id: id, p_field: field, p_on: on }); load(); } catch (e) { alert(e.message); } };
  const role = async (id, r) => { try { await rpc('admin_set_role', { p_user: id, p_role: r }); load(); } catch (e) { alert(e.message); } };
  if (err) return <div className="error">{err}</div>; if (!d) return <div className="muted">Loading…</div>;
  const Items = ({ rows, kind, base }) => <table className="tbl"><thead><tr><th>Title</th><th>Author</th><th>Copies</th><th>Favs</th><th>State</th><th></th></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td><Link href={`${base}/${r.slug || r.id}`}>{r.title}</Link>{r.is_example || r.is_sample ? <span className="chip chip--sm">Sample</span> : null}</td><td>{r.author}</td><td>{r.downloads}</td><td>{r.likes}</td><td>{r.status}{r.featured ? ' · featured' : ''}</td>
    <td className="tbl__act"><button className="btn btn--sm" onClick={() => act(kind, r.id, 'featured', !r.featured)}>{r.featured ? 'Unfeature' : 'Feature'}</button><button className="btn btn--sm" onClick={() => act(kind, r.id, 'hidden', r.status !== 'hidden')}>{r.status === 'hidden' ? 'Restore' : 'Hide'}</button><button className="btn btn--sm btn--danger" onClick={() => act(kind, r.id, 'delete')}>Delete</button></td></tr>)}</tbody></table>;
  return <div>
    <div className="seg seg--tabs">{[['reports', `Reports (${d.reports.length})`], ['presets', `Presets (${d.layouts.length})`], ['guides', `Guides (${d.guides.length})`], ['comments', `Comments (${d.comments.length})`], ['users', `Members & roles (${d.users.length})`]].map(([k, l]) => <button key={k} className={t === k ? 'is-on' : ''} onClick={() => setT(k)}>{l}</button>)}</div>
    {t === 'reports' && (d.reports.length ? <table className="tbl"><thead><tr><th>What</th><th>Reason</th><th>By</th><th></th></tr></thead><tbody>{d.reports.map(r => <tr key={r.id}><td>{r.kind}: {r.target}{r.comment ? <div className="small muted">“{r.comment}”</div> : null}</td><td>{r.reason}</td><td>{r.reporter}</td><td><button className="btn btn--sm" onClick={() => act(`${r.kind}-report`, r.id, 'resolve')}>Resolve</button></td></tr>)}</tbody></table> : <div className="empty muted">No open reports.</div>)}
    {t === 'presets' && <Items rows={d.layouts} kind="preset" base="/presets" />}
    {t === 'guides' && <Items rows={d.guides} kind="guide" base="/guides" />}
    {t === 'comments' && (d.comments.length ? <table className="tbl"><thead><tr><th>Comment</th><th>On</th><th>By</th><th></th></tr></thead><tbody>{d.comments.map(c => <tr key={c.id}><td>{c.body}</td><td><Link href={`/${c.kind === 'guide' ? 'guides' : 'presets'}/${c.target_slug}`}>{c.target}</Link></td><td>{c.author}</td><td><button className="btn btn--sm btn--danger" onClick={() => act(`${c.kind}-comment`, c.id, 'delete')}>Delete</button></td></tr>)}</tbody></table> : <div className="empty muted">No comments yet.</div>)}
    {t === 'users' && <table className="tbl"><thead><tr><th>Member</th><th>Role</th><th>Change role</th></tr></thead><tbody>{d.users.map(u => <tr key={u.id}><td><span className="author">{u.avatar ? <img src={u.avatar} alt="" /> : null}{u.username}</span></td><td>{u.role === 'developer' ? 'Admin' : u.is_moderator ? 'Moderator' : 'Member'}</td>
      <td>{u.id === me.id ? <span className="muted small">You</span> : <select value={u.role === 'developer' ? 'admin' : u.is_moderator ? 'moderator' : 'member'} onChange={e => role(u.id, e.target.value)}><option value="member">Member</option><option value="moderator">Moderator</option><option value="admin">Admin</option></select>}</td></tr>)}</tbody></table>}
  </div>;
}
export default function Admin() {
  const { me, isAdmin, ready, session } = useAuth(); const [tab, setTab] = useState('settings');
  return <div className="wrap page">
    <header className="page-head"><div><h1>Admin Panel</h1><p className="lead">Edit the site, pages, images and community content. Changes go live immediately.</p></div></header>
    <SignInGate what="open the admin panel">{ready && session && !me ? <div className="panel muted">Loading your profile…</div> : !isAdmin ? <div className="panel gate"><h3>Admins only</h3><p className="muted">Your Discord account doesn’t have admin rights on this site.</p></div> :
      <div className="admin"><nav className="admin__tabs">{TABS.map(([k, l, ic]) => <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}><Icon name={ic} size={16} /> {l}</button>)}</nav>
        <div className="panel admin__body">{tab === 'settings' ? <Settings user={me.id} /> : tab === 'pages' ? <Pages user={me.id} /> : tab === 'media' ? <Media user={me.id} /> : <Mod me={me} />}</div></div>}</SignInGate>
  </div>;
}
