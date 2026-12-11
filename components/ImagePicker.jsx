'use client';
import { useState } from 'react';
import { upload } from '@/lib/sb';
import { img } from '@/lib/config';
// Uploads to <bucket>/<prefix>/..., returns storage paths. First image is the intro screenshot.
export default function ImagePicker({ bucket, prefix, value, onChange, max = 7 }) {
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const add = async e => { const files = [...e.target.files].slice(0, max - value.length); e.target.value = ''; setBusy(true); setErr('');
    try { const out = [...value]; for (const f of files) out.push(await upload(bucket, f, prefix)); onChange(out); } catch (x) { setErr(x.message); } setBusy(false); };
  return <div>
    <div className="img-pick">{value.map((p, i) => <div key={p} className="img-pick__item"><img src={img(bucket, p)} alt="" />{i === 0 ? <span className="badge badge--accent">Intro</span> : null}<button type="button" onClick={() => onChange(value.filter(x => x !== p))} aria-label="Remove">✕</button></div>)}
      {value.length < max ? <label className="img-pick__add">{busy ? 'Uploading…' : <>+ Add<br /><span className="small muted">{value.length ? `${max - value.length} left` : 'Intro screenshot'}</span></>}<input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={add} disabled={busy} hidden /></label> : null}</div>
    <p className="small muted">PNG, JPG or WebP, up to 3 MB each. 1 intro screenshot plus up to {max - 1} more.</p>{err ? <p className="error small">{err}</p> : null}
  </div>;
}
