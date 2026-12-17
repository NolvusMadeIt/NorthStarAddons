'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { decodeNSUI } from '@/lib/nsui';
import { layoutFromProfile, RESOLUTIONS } from '@/lib/nsuiLayout';

const RES_ORDER = ['1080', '1440', '4k', 'uw'];
const pct = v => (v * 100).toFixed(3) + '%';
export const WHEN_LABEL = { targettarget: 'shown with a target of target', focus: 'shown with a focus', focustarget: 'shown with a focus target', pet: 'shown with a pet', boss: 'shown in boss fights', cast: 'shown while casting', party: 'shown in a party', raid: 'shown in a raid' };

// Frames the game only shows in some situations. The view picks which of them are on screen,
// the way they are in game: party frames only in a party, raid frames only in a raid, and so on.
function visibleIn(f, view, extra) {
  if (f.hidden) return false;
  const w = f.when;
  if (!w) return true;
  if (w === 'party') return view === 'party';
  if (w === 'raid') return view === 'raid';
  if (w === 'boss') return extra.boss;
  if (w === 'cast') return extra.cast && (f.owner === 'player' || f.owner === 'target' || extra[f.owner]);
  return !!extra[w];
}

function Skeleton({ R }) {
  return <>
    <div className="nsp-bar" aria-hidden="true"><div className="nsp-title"><i className="nsk nsk--eyebrow" /><i className="nsk nsk--line" /></div><div className="nsp-ctrls"><i className="nsk nsk--seg" /><i className="nsk nsk--seg nsk--seg2" /></div></div>
    <div className="nsp-screen nsp-screen--loading" style={{ aspectRatio: R.w + ' / ' + R.h }} aria-busy="true" aria-label="Loading the layout preview"><i className="nsk nsk--fill" /></div>
    <div className="nsp-legend nsp-legend--loading" aria-hidden="true">{[5, 2, 6, 2, 3, 2, 1, 1, 1].map((n, i) => <div key={i} className="nsp-lg"><i className="nsk nsk--lt" />{Array.from({ length: n }, (_, j) => <i key={j} className="nsk nsk--li" />)}</div>)}<i className="nsk nsk--note" /></div>
  </>;
}

export default function PresetPreview({ strings, res, onRes, uiScale, tags = [], client, shots = [], shotRes = '', pageLoading = false }) {
  const str = strings?.[res] || '';
  const [payload, setPayload] = useState(null); const [err, setErr] = useState(''); const [done, setDone] = useState('');
  const [view, setView] = useState('solo');
  const [extra, setExtra] = useState({ boss: false, cast: false, focus: false, pet: false, targettarget: false, focustarget: false });
  const [hover, setHover] = useState(null); const [shotOk, setShotOk] = useState(false); const [shotPx, setShotPx] = useState(null); const [labels, setLabels] = useState(false);
  const imgRef = useRef(null);
  useEffect(() => { let live = true; setErr(''); setPayload(null); setDone('');
    if (pageLoading) return;
    if (!str) { setErr('No import string for this resolution yet.'); setDone(res + '|none'); return; }
    decodeNSUI(str).then(p => { if (!live) return; if (p.kind !== 'profile') setErr('This is a single-module string, so there is no full layout to show.'); else setPayload(p); setDone(str); })
      .catch(e => { if (live) { setErr(e.message || "Couldn't read this string."); setDone(str); } });
    return () => { live = false; }; }, [str, pageLoading, res]);
  const shot = shots && shots.length ? shots[0] : '';
  const shotHere = !!shot && (!shotRes || shotRes === res);
  const shotLoaded = el => { if (!el || !el.naturalWidth) return; setShotPx({ w: el.naturalWidth, h: el.naturalHeight }); setShotOk(true); };
  // Preload the screenshot while the skeleton shows (the visible img only mounts after loading ends).
  useEffect(() => { setShotOk(false); setShotPx(null); if (!shotHere || !shot) return; let live = true; const im = new Image(); im.onload = () => { if (live) shotLoaded(im); }; im.onerror = () => { if (live) setShotOk(true); }; im.src = shot; if (im.complete && im.naturalWidth) shotLoaded(im); return () => { live = false; }; }, [shot, shotHere]);
  const L = useMemo(() => payload ? layoutFromProfile(payload, { resKey: res, uiScale, client }) : null, [payload, res, uiScale, client]);
  const loading = pageLoading || (!err && (!L || done !== str)) || (shotHere && !shotOk && !err);
  const R = RESOLUTIONS[res] || RESOLUTIONS['1440'];
  if (loading) return <div className="nsp nsp--loading"><Skeleton R={R} /></div>;
  const all = L ? L.frames : [];
  const shown = all.filter(f => visibleIn(f, view, extra));
  const notShown = all.filter(f => !visibleIn(f, view, extra));
  const groups = []; for (const f of shown) { let g = groups.find(x => x.name === f.group); if (!g) groups.push(g = { name: f.group, items: [] }); g.items.push(f); }
  const tog = (k, l) => <button key={k} className={extra[k] ? 'is-on' : ''} onClick={() => setExtra({ ...extra, [k]: !extra[k] })} aria-pressed={extra[k]}>{l}</button>;
  const onShot = shotHere && shotOk;
  // Hotspots are laid out in screen pixels of the chosen resolution. A screenshot whose aspect
  // differs from that resolution was cropped (not scaled), so map pixels from the top-left corner
  // onto the screenshot's own pixel size; otherwise use the plain fraction of the screen.
  const cropped = onShot && shotPx && Math.abs((shotPx.w / shotPx.h) / (R.w / R.h) - 1) > 0.002;
  const box = f => cropped
    ? { left: pct(f.left * R.w / shotPx.w), top: pct(f.top * R.h / shotPx.h), width: pct(f.fw * R.w / shotPx.w), height: pct(f.fh * R.h / shotPx.h) }
    : { left: pct(f.left), top: pct(f.top), width: pct(f.fw), height: pct(f.fh) };
  return <div className="nsp">
    <div className="nsp-bar">
      <div className="nsp-title"><span className="eyebrow">Layout preview</span>{L ? <span className="muted small">{L.name ? <b>{L.name}</b> : null} · {R.w}×{R.h} · UI scale {+L.scale.toFixed(3)} ({L.scaleNote}) · {L.client === 'forever' ? 'WoW Forever' : 'Retail'}</span> : null}</div>
      <div className="nsp-ctrls">
        <div className="seg seg--sm">{RES_ORDER.map(k => <button key={k} disabled={!strings?.[k]} className={res === k ? 'is-on' : ''} onClick={() => onRes(k)}>{RESOLUTIONS[k].label}</button>)}</div>
        <div className="seg seg--sm">{[['solo', 'Solo'], ['party', 'Party'], ['raid', 'Raid']].map(([k, l]) => <button key={k} className={view === k ? 'is-on' : ''} onClick={() => setView(k)}>{l}</button>)}</div>
      </div>
    </div>
    <div className="nsp-extra"><span className="muted small">Also show:</span>{[['cast', 'Cast bars'], ['focus', 'Focus'], ['focustarget', 'Focus target'], ['targettarget', 'Target of target'], ['pet', 'Pet + pet bar'], ['boss', 'Boss frames']].map(([k, l]) => tog(k, l))}
      {onShot ? <button className={'nsp-lab' + (labels ? ' is-on' : '')} onClick={() => setLabels(!labels)} aria-pressed={labels}>Labels</button> : null}</div>
    {!shot ? <div className="nsp-notice"><b>Screenshot needed.</b> This preset has no full-screen in-game screenshot yet, so this is the frame map drawn to scale from its import string.</div>
      : !shotHere ? <div className="nsp-notice"><b>Screenshot needed.</b> The screenshot was taken at {RESOLUTIONS[shotRes]?.label || shotRes}, so the {R.label} view shows the frame map drawn to scale.</div> : null}
    <div className={'nsp-screen' + (onShot ? ' nsp-screen--shot' : '')} style={{ aspectRatio: onShot && shotPx ? shotPx.w + ' / ' + shotPx.h : R.w + ' / ' + R.h }}>
      {shotHere ? <img ref={imgRef} className="nsp-bg" src={shot} alt="Full-screen in-game screenshot of this preset" onLoad={e => shotLoaded(e.currentTarget)} onError={() => setShotOk(true)} /> : null}
      {err ? <div className="nsp-msg"><img src="/img/logo.png" alt="" /><b>Can't show this layout</b><span>{err}</span></div> :
        shown.map(f => <button type="button" key={f.key} aria-label={f.label} className={'nsp-f nsp-f--' + f.kind + (onShot ? ' nsp-f--hot' : '') + (hover === f.key ? ' is-hover' : '') + (hover && hover !== f.key ? ' is-dim' : '') + (labels ? ' show-label' : '')} style={box(f)}
          onMouseEnter={() => setHover(f.key)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(f.key)} onBlur={() => setHover(null)}>
          {!onShot ? <span className="nsp-name">{f.label}</span> : null}<em className="nsp-tag">{f.label}</em></button>)}
    </div>
    {L && !err ? <div className="nsp-legend">
      {groups.map(g => <div key={g.name} className="nsp-lg"><div className="nsp-lg__t">{g.name}</div>{g.items.map(f => <button key={f.key} className={'nsp-lg__i' + (hover === f.key ? ' is-on' : '')} onMouseEnter={() => setHover(f.key)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(f.key)} onBlur={() => setHover(null)}>
        <span>{f.label}</span><small>{Math.round(f.cx)}, {Math.round(f.cy)} · {Math.round(f.w)}×{Math.round(f.h)}{f.src === 'saved' ? ' · placed' : ' · default'}{f.offscreen ? ' · off-screen at this scale' : ''}</small></button>)}</div>)}
      {notShown.length ? <div className="nsp-lg nsp-lg--hidden"><div className="nsp-lg__t">Not shown</div>{notShown.map(f => <div key={f.key} className="nsp-lg__i nsp-lg__i--off"><span>{f.label}</span><small>{f.hidden || (f.when === 'party' || f.when === 'raid' ? WHEN_LABEL[f.when] : WHEN_LABEL[f.when] || 'hidden') }</small></div>)}</div> : null}
      <p className="muted small nsp-note">Drawn from this preset's NorthStarUI import string: each frame sits where the profile places it, at its real size for {R.w}×{R.h} and UI scale {+L.scale.toFixed(3)}. Frames the profile doesn't move use NorthStarUI's own default spot. Frames the game only shows sometimes (focus, pet, boss, cast bars, party or raid frames) are listed under Not shown until you turn them on. Hover a frame or a name to find it.</p>
    </div> : null}
  </div>;
}
