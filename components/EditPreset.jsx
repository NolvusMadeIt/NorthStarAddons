'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { rpc, upload } from '@/lib/sb';
import { useAuth, SignInGate } from './Auth';
import { RESOLUTIONS } from '@/lib/nsuiLayout';
const RES = [['1080', '1080p'], ['1440', '1440p'], ['4k', '4K'], ['uw', 'Ultrawide']];

export default function EditPreset({ slug }) {
  const { session, isAdmin } = useAuth(); const router = useRouter();
  const [r, setR] = useState(undefined); const [f, setF] = useState(null);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [shotErr, setShotErr] = useState('');
  useEffect(() => { rpc('gallery_get', { p_key: slug }).then(d => {
    setR(d);
    if (d) setF({ title: d.title || '', description: d.description || '', client: d.client || 'retail', tags: d.tags || [], strings: { ...(d.strings || {}) }, ui_scale: d.ui_scale ?? '', shot_res: d.shot_res || '', images: d.images || [], shot: null, shotUrl: '', is_example: !!d.is_example });
  }).catch(e => { setR(null); setErr(e.message); }); }, [slug]);
  if (r === undefined) return <div className="wrap page"><div className="panel muted">Loading…</div></div>;
  if (!r) return <div className="wrap page"><div className="panel gate"><h1>Preset not found</h1></div></div>;
  const allowed = r.is_owner || isAdmin;
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  const pickShot = async (file, resKey) => {
    setShotErr('');
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { setShotErr('The screenshot must be a PNG, JPG or WebP image.'); return; }
    if (file.size > 3 * 1048576) { setShotErr('The screenshot is larger than 3 MB. Save it as WebP or JPG first.'); return; }
    let dim;
    try { const bmp = await createImageBitmap(file); dim = { w: bmp.width, h: bmp.height }; bmp.close?.(); } catch { setShotErr('That file is not an image the browser can read.'); return; }
    setF(x => ({ ...x, shot: file, shotUrl: URL.createObjectURL(file), shotSize: dim.w + 'x' + dim.h }));
    if (resKey) checkAspect(dim, resKey);
  };
  const checkAspect = (dim, resKey) => {
    const R = RESOLUTIONS[resKey]; const want = R.w / R.h, got = dim.w / dim.h;
    setShotErr(Math.abs(got - want) / want > 0.015 ? 'This image is ' + dim.w + 'x' + dim.h + ', which doesn\'t match ' + R.label + ' (' + R.w + 'x' + R.h + ').' : '');
  };
  const save = async e => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      if (f.client !== 'retail' && f.client !== 'forever') throw new Error('Choose the game version: Retail or WoW Forever.');
      const strings = Object.fromEntries(Object.entries(f.strings).map(([k, v]) => [k, (v || '').trim()]).filter(([, v]) => v));
      if (!Object.keys(strings).length) throw new Error('Paste at least one NorthStarUI import string.');
      if (shotErr) throw new Error(shotErr);
      let images = f.images;
      if (f.shot) {
        if (!f.shot_res) throw new Error('Choose the resolution the screenshot was taken at.');
        const p = await upload('layout-images', f.shot, session.user.id);
        images = [p, ...f.images.slice(1)];
      }
      if (images.length && !f.shot_res) throw new Error('Choose the resolution the screenshot was taken at.');
      if (f.shot_res && images.length && !strings[f.shot_res]) throw new Error('Paste the import string for the screenshot resolution.');
      let tags = [...new Set([f.client === 'forever' ? 'Forever' : 'Retail', ...f.tags.filter(t => t !== 'Retail' && t !== 'Forever')])];
      const d = await rpc('gallery_save', { p_id: r.id, p_data: { title: f.title.trim(), description: f.description, tags, client: f.client, strings, ui_scale: f.ui_scale === '' ? '' : String(f.ui_scale), images, shot_res: images.length ? f.shot_res : '', youtube_url: r.youtube_url || '', editmode_string: r.editmode_string || '', links: r.links || [], slug: r.slug || '' } });
      router.push('/presets/' + (d.slug || d.id));
    } catch (x) { setErr(x.message); setBusy(false); }
  };
  const removeShot = () => setF(x => ({ ...x, images: x.images.slice(1), shot: null, shotUrl: '' }));
  return <div className="wrap page page--narrow">
    <div className="crumbs"><Link href="/presets">Presets</Link><Link href={'/presets/' + (r.slug || r.id)}>{r.title}</Link><span>Edit</span></div>
    <header className="page-head"><div><h1>Edit {r.is_example ? 'example preset' : 'preset'}</h1><p className="lead">{r.is_example ? 'This is an example. Replace its import strings and add its full-screen screenshot here; it stays marked as an example until the Example box is changed in the database.' : 'Change the strings, screenshot or details.'}</p></div></header>
    <SignInGate what="edit a preset">
      {!allowed ? <div className="panel gate">Only the author or a moderator can edit this preset.</div> : f ? <form className="panel form" onSubmit={save}>
        <div className="field"><label>Name</label><input required minLength={3} maxLength={90} value={f.title} onChange={e => set('title', e.target.value)} /></div>
        <div className="field"><label>Game version <span className="req">Required</span></label><div className="seg" role="radiogroup" aria-label="Game version">{['retail', 'forever'].map(c => <button type="button" role="radio" aria-checked={f.client === c} key={c} className={f.client === c ? 'is-on' : ''} onClick={() => set('client', c)}>{c === 'retail' ? 'Retail' : 'WoW Forever'}</button>)}</div></div>
        <div className="field"><label>Description</label><textarea rows={4} maxLength={4000} value={f.description} onChange={e => set('description', e.target.value)} /></div>
        <div className="field"><label>NorthStarUI import strings</label>
          <div className="res-fields">{RES.map(([k, l]) => <div key={k}><span className="small muted">{l}</span><textarea rows={3} value={f.strings[k] || ''} onChange={e => set('strings', { ...f.strings, [k]: e.target.value })} placeholder="!NSUI1!…" /></div>)}</div></div>
        <div className="field"><label>UI scale</label><input type="number" step="0.01" min="0.3" max="2" value={f.ui_scale} onChange={e => set('ui_scale', e.target.value)} /></div>
        <div className="field"><label>Full-screen in-game screenshot</label>
          <div className="shot-pick">
            <div className="shot-pick__box">{f.shotUrl ? <img src={f.shotUrl} alt="New screenshot" /> : f.images[0] ? <img src={f.images[0].startsWith('/') || f.images[0].startsWith('http') ? f.images[0] : (process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://qtbdnutoakbzwjxrnphj.supabase.co') + '/storage/v1/object/public/layout-images/' + f.images[0]} alt="Current screenshot" /> : null}
              <label className="shot-pick__add">{f.images[0] || f.shot ? 'Replace screenshot' : '+ Add full-screen screenshot'}<input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e => { const file = e.target.files[0]; e.target.value = ''; if (file) pickShot(file, f.shot_res); }} /></label></div>
            <div><span className="small muted">Resolution it was taken at</span><div className="seg" style={{ marginTop: 6, flexWrap: 'wrap' }}>{RES.map(([k, l]) => <button type="button" key={k} className={f.shot_res === k ? 'is-on' : ''} onClick={() => { set('shot_res', k); }}>{l}</button>)}</div>
              {f.shotSize ? <p className="small muted">New image: {f.shotSize}</p> : null}
              {f.images[0] ? <button type="button" className="btn btn--sm btn--ghost" style={{ marginTop: 8 }} onClick={removeShot}>Remove screenshot</button> : null}</div>
          </div>
          {shotErr ? <p className="error small">{shotErr}</p> : null}
        </div>
        {err ? <div className="error">{err}</div> : null}
        <div className="form__actions"><button className="btn btn--primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button><Link className="btn btn--ghost" href={'/presets/' + (r.slug || r.id)}>Cancel</Link></div>
      </form> : null}
    </SignInGate>
  </div>;
}
