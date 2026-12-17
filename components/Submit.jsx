'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { rpc, upload } from '@/lib/sb';
import { useAuth, SignInGate } from './Auth';
import { KINDS } from './kinds';
import ImagePicker from './ImagePicker';
import { RESOLUTIONS } from '@/lib/nsuiLayout';
const RES = [['1080', '1080p'], ['1440', '1440p'], ['4k', '4K'], ['uw', 'Ultrawide']];
export default function Submit({ kind }) {
  const K = KINDS[kind]; const { session } = useAuth(); const router = useRouter();
  const [f, setF] = useState({ title: '', description: '', tags: [], client: '', strings: {}, ui_scale: '', editmode_string: '', youtube_url: '', links: '', images: [], faction: 'Both', category: 'Leveling', zone: '', level_min: '', level_max: '', guide_string: '', shot: null, shot_res: '', shotErr: '' });
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const set = (k, v) => setF({ ...f, [k]: v });
  const toggle = t => set('tags', f.tags.includes(t) ? f.tags.filter(x => x !== t) : [...f.tags, t]);
  const pickShot = async (file, resKey, keep) => {
    const fail = m => setF(x => ({ ...x, shot: file, shotErr: m }));
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return fail('The screenshot must be a PNG, JPG or WebP image.');
    if (file.size > 3 * 1048576) return fail('The screenshot is larger than 3 MB.');
    let dim;
    try { const bmp = await createImageBitmap(file); dim = { w: bmp.width, h: bmp.height }; bmp.close?.(); } catch { return fail('That file is not an image the browser can read.'); }
    const url = keep && f.shotUrl ? f.shotUrl : URL.createObjectURL(file);
    if (!resKey) { setF(x => ({ ...x, shot: file, shotUrl: url, shotSize: dim.w + 'x' + dim.h, shotErr: '' })); return; }
    const R = RESOLUTIONS[resKey]; const want = R.w / R.h, got = dim.w / dim.h;
    const err = Math.abs(got - want) / want > 0.015 ? 'This image is ' + dim.w + 'x' + dim.h + ' (' + got.toFixed(2) + ':1), which doesn\'t match ' + R.label + ' (' + R.w + 'x' + R.h + ', ' + want.toFixed(2) + ':1). Upload a full-screen screenshot taken at ' + R.label + '.' : '';
    setF(x => ({ ...x, shot: file, shotUrl: url, shotSize: dim.w + 'x' + dim.h, shotErr: err }));
  };
  const submit = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      let d;
      if (kind === 'preset') {
        const tags = [...new Set([f.client === 'forever' ? 'Forever' : 'Retail', ...f.tags.filter(t => t !== 'Retail' && t !== 'Forever')])];
        if (tags.length < 2) throw new Error('Pick at least one role, content or theme tag.');
        const strings = Object.fromEntries(Object.entries(f.strings).map(([k, v]) => [k, (v || '').trim()]).filter(([, v]) => v));
        if (!Object.keys(strings).length) throw new Error('Paste at least one NorthStarUI import string.');
        if (f.client !== 'retail' && f.client !== 'forever') throw new Error('Choose the game version: Retail or WoW Forever.');
        if (!f.shot) throw new Error('Add a full-screen in-game screenshot.');
        if (!f.shot_res) throw new Error('Choose the resolution the screenshot was taken at.');
        if (f.shotErr) throw new Error(f.shotErr);
        if (!strings[f.shot_res]) throw new Error('Paste the ' + Object.fromEntries(RES)[f.shot_res] + ' import string to go with the screenshot.');
        const shotPath = await upload('layout-images', f.shot, session.user.id);
        d = await rpc('gallery_save', { p_id: null, p_data: { title: f.title.trim(), description: f.description, tags, client: f.client, strings, ui_scale: f.ui_scale, images: [shotPath, ...f.images], shot_res: f.shot_res, youtube_url: f.youtube_url.trim(), editmode_string: f.editmode_string.trim(), links: f.links.split(/\s+/).filter(Boolean) } });
      } else {
        d = await rpc('guide_save', { p_id: null, p_data: { title: f.title, description: f.description, faction: f.faction, category: f.category, client: f.client || 'retail', zone: f.zone, level_min: f.level_min, level_max: f.level_max, guide_string: f.guide_string, images: f.images } });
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
        <div className="field"><label>Game version {kind === 'preset' ? <span className="req">Required</span> : null}</label><div className="seg" role="radiogroup" aria-label="Game version">{['retail', 'forever'].map(c => <button type="button" role="radio" aria-checked={f.client === c} key={c} className={f.client === c ? 'is-on' : ''} onClick={() => set('client', c)}>{c === 'retail' ? 'Retail' : 'WoW Forever'}</button>)}</div>{kind === 'preset' && !f.client ? <p className="small muted">Choose Retail or WoW Forever.</p> : null}</div>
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
        {kind === 'preset' ? <div className="field"><label>Full-screen in-game screenshot <span className="req">Required</span></label>
          <div className="shot-pick">
            <div className="shot-pick__box">{f.shotUrl ? <img src={f.shotUrl} alt="Screenshot preview" /> : null}
              <label className="shot-pick__add">{f.shot ? 'Replace screenshot' : '+ Add full-screen screenshot'}<input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => { const file = e.target.files[0]; e.target.value = ''; if (file) pickShot(file, f.shot_res); }} /></label></div>
            <div><span className="small muted">Resolution it was taken at</span><div className="seg" style={{marginTop:6,flexWrap:'wrap'}}>{RES.map(([k, l]) => <button type="button" key={k} className={f.shot_res === k ? 'is-on' : ''} onClick={() => { setF(x => ({ ...x, shot_res: k })); if (f.shot) pickShot(f.shot, k, true); }}>{l}</button>)}</div>
              {f.shotSize ? <p className="small muted">Image: {f.shotSize}</p> : null}</div>
          </div>
          <p className="small muted">The whole game screen with the UI visible, PNG, JPG or WebP up to 3 MB. Its shape must match the resolution (16:9 for 1080p, 1440p and 4K, 21:9 for Ultrawide). The layout preview draws the import string's frames on top of it.</p>
          {f.shotErr ? <p className="error small">{f.shotErr}</p> : null}
        </div> : null}
        <div className="field"><label>{kind === 'preset' ? <>More screenshots <span className="muted small">(optional)</span></> : 'Screenshots'}</label>{session ? <ImagePicker bucket={K.bucket} prefix={session.user.id} value={f.images} onChange={v => set('images', v)} /> : null}</div>
        {err ? <div className="error">{err}</div> : null}
        <div className="form__actions"><button className="btn btn--primary" disabled={busy}>{busy ? 'Publishing…' : `Publish ${K.noun}`}</button><Link className="btn btn--ghost" href={K.base}>Cancel</Link></div>
      </form>
    </SignInGate>
  </div>;
}
