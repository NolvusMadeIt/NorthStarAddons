'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { rpc } from '@/lib/sb';
import { useAuth, SignInGate } from './Auth';
import { KINDS } from './kinds';
import ImagePicker from './ImagePicker';
const RES = [['1080', '1080p'], ['1440', '1440p'], ['4k', '4K'], ['uw', 'Ultrawide']];
export default function Submit({ kind }) {
  const K = KINDS[kind]; const { session } = useAuth(); const router = useRouter();
  const [f, setF] = useState({ title: '', description: '', tags: [], client: 'retail', strings: {}, ui_scale: '', editmode_string: '', youtube_url: '', links: '', images: [], faction: 'Both', category: 'Leveling', zone: '', level_min: '', level_max: '', guide_string: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k, v) => setF({ ...f, [k]: v });
  const toggle = t => set('tags', f.tags.includes(t) ? f.tags.filter(x => x !== t) : [...f.tags, t]);
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      let d;
      if (kind === 'preset') {
        const tags = [...new Set([f.client === 'forever' ? 'Forever' : 'Retail', ...f.tags.filter(t => t !== 'Retail' && t !== 'Forever')])];
        if (tags.length < 2) throw new Error('Pick at least one role, content or theme tag.');
        const strings = Object.fromEntries(Object.entries(f.strings).map(([k, v]) => [k, (v || '').trim()]).filter(([, v]) => v));
        if (!Object.keys(strings).length) throw new Error('Paste at least one NorthStarUI import string.');
        if (!f.images.length) throw new Error('Add an intro screenshot.');
        d = await rpc('gallery_save', { p_id: null, p_data: { title: f.title.trim(), description: f.description, tags, client: f.client, strings, ui_scale: f.ui_scale, images: f.images, youtube_url: f.youtube_url.trim(), editmode_string: f.editmode_string.trim(), links: f.links.split(/\s+/).filter(Boolean) } });
      } else {
        d = await rpc('guide_save', { p_id: null, p_data: { title: f.title, description: f.description, faction: f.faction, category: f.category, client: f.client, zone: f.zone, level_min: f.level_min, level_max: f.level_max, guide_string: f.guide_string, images: f.images } });
      }
      router.push(`${K.base}/${d.slug || d.id}`);
    } catch (x) { setErr(x.message); setBusy(false); }
  };
  return <div className="wrap page page--narrow">
    <div className="crumbs"><Link href={K.base}>{K.Noun}s</Link><span>Submit</span></div>
    <header className="page-head"><div><h1>Submit a {K.noun}</h1><p className="lead">It goes live as soon as you submit. Your Discord name is shown as the author.</p></div></header>
    <SignInGate what={`submit a ${K.noun}`}>
      <form className="panel form" onSubmit={submit}>
        <div className="field"><label>Name</label><input required minLength={3} maxLength={90} value={f.title} onChange={e => set('title', e.target.value)} /></div>
        <div className="field"><label>Game</label><div className="seg">{['retail', 'forever'].map(c => <button type="button" key={c} className={f.client === c ? 'is-on' : ''} onClick={() => set('client', c)}>{c === 'retail' ? 'Retail' : 'Forever'}</button>)}</div></div>
        {kind === 'preset' ? K.groups.filter(g => !g.auto && g.name !== 'Game Type').map(g => <div className="field" key={g.name}><label>{g.name}</label><div className="tagset">{g.tags.map(t => <button type="button" key={t} className={`tag${f.tags.includes(t) ? ' is-on' : ''}`} onClick={() => toggle(t)}>{t}</button>)}</div></div>) : <>
          <div className="row2"><div className="field"><label>Faction</label><select value={f.faction} onChange={e => set('faction', e.target.value)}>{['Both', 'Alliance', 'Horde'].map(x => <option key={x}>{x}</option>)}</select></div>
            <div className="field"><label>Category</label><select value={f.category} onChange={e => set('category', e.target.value)}>{K.groups[2].tags.map(x => <option key={x}>{x}</option>)}</select></div></div>
          <div className="row3"><div className="field"><label>Expansion / zone</label><input maxLength={80} value={f.zone} onChange={e => set('zone', e.target.value)} placeholder="e.g. Elwynn Forest" /></div>
            <div className="field"><label>Level from</label><input type="number" min={1} max={90} value={f.level_min} onChange={e => set('level_min', e.target.value)} /></div>
            <div className="field"><label>Level to</label><input type="number" min={1} max={90} value={f.level_max} onChange={e => set('level_max', e.target.value)} /></div></div></>}
        <div className="field"><label>Description</label><textarea rows={5} maxLength={kind === 'preset' ? 4000 : 5000} value={f.description} onChange={e => set('description', e.target.value)} placeholder={kind === 'preset' ? 'What makes this layout yours. Links go in the Links box.' : 'Who the guide is for and what it covers. Markdown works.'} /></div>
        {kind === 'preset' ? <>
          <div className="field"><label>NorthStarUI import strings <span className="muted small">(at least one)</span></label>
            <div className="res-fields">{RES.map(([k, l]) => <div key={k}><span className="small muted">{l}</span><textarea rows={2} value={f.strings[k] || ''} onChange={e => set('strings', { ...f.strings, [k]: e.target.value })} placeholder="!NSUI1!…" /></div>)}</div></div>
          <div className="row2"><div className="field"><label>UI scale</label><input type="number" step="0.01" min="0.3" max="2" value={f.ui_scale} onChange={e => set('ui_scale', e.target.value)} placeholder="0.71" /></div>
            <div className="field"><label>YouTube video</label><input type="url" value={f.youtube_url} onChange={e => set('youtube_url', e.target.value)} placeholder="https://youtube.com/…" /></div></div>
          <div className="field"><label>Blizzard Edit Mode string <span className="muted small">(optional)</span></label><textarea rows={2} value={f.editmode_string} onChange={e => set('editmode_string', e.target.value)} /></div>
          <div className="field"><label>Links <span className="muted small">(optional; CurseForge, Wago, Discord, YouTube, Twitch, GitHub…, one per line)</span></label><textarea rows={2} value={f.links} onChange={e => set('links', e.target.value)} /></div>
        </> : <div className="field"><label>Guide import string</label><textarea required rows={3} value={f.guide_string} onChange={e => set('guide_string', e.target.value)} placeholder="!PS1!…" /></div>}
        <div className="field"><label>Screenshots</label>{session ? <ImagePicker bucket={K.bucket} prefix={session.user.id} value={f.images} onChange={v => set('images', v)} /> : null}</div>
        {err ? <div className="error">{err}</div> : null}
        <div className="form__actions"><button className="btn btn--primary" disabled={busy}>{busy ? 'Publishing…' : `Publish ${K.noun}`}</button><Link className="btn btn--ghost" href={K.base}>Cancel</Link></div>
      </form>
    </SignInGate>
  </div>;
}
