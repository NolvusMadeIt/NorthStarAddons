'use client';
import { useEffect, useMemo, useState } from 'react';
import { decodeNSUI } from '@/lib/nsui';
import { layoutFromProfile, RESOLUTIONS } from '@/lib/nsuiLayout';

const RES_ORDER = ['1080', '1440', '4k', 'uw'];
const pct = v => (v * 100).toFixed(3) + '%';
const rgb = c => c && typeof c === 'object' ? 'rgb(' + Math.round((c.r ?? 1) * 255) + ',' + Math.round((c.g ?? 1) * 255) + ',' + Math.round((c.b ?? 1) * 255) + ')' : null;
const UNIT_FILL = { player: 0.86, target: 0.64, targettarget: 0.92, focus: 0.71, focustarget: 0.55, pet: 1 };

function Cells({ n, cols, gap, f, cls = 'nsp-cell' }) {
  const rows = Math.ceil(n / cols);
  const gx = (gap / f.w) * 100, gy = (gap / f.h) * 100;
  const cw = (100 - gx * (cols - 1)) / cols, ch = (100 - gy * (rows - 1)) / rows;
  return Array.from({ length: n }, (_, i) => { const c = i % cols, r = Math.floor(i / cols); return <i key={i} className={cls} style={{ left: (c * (cw + gx)) + '%', top: (r * (ch + gy)) + '%', width: cw + '%', height: ch + '%' }} />; });
}

function Body({ f }) {
  switch (f.kind) {
    case 'unit': {
      const ph = f.power ? Math.max(8, (f.power / f.h) * 100) : 0;
      return <><div className="nsp-hp" style={{ bottom: ph + '%' }}><b style={{ width: (UNIT_FILL[f.unit] || 0.8) * 100 + '%', background: rgb(f.color) || undefined }} /><span className="nsp-t">{f.label}</span><span className="nsp-t nsp-t--r">{Math.round((UNIT_FILL[f.unit] || 0.8) * 100)}%</span></div>{ph ? <div className="nsp-pp" style={{ height: ph + '%' }}><b /></div> : null}</>;
    }
    case 'cast': return <div className="nsp-cast"><b /><span className="nsp-t">{f.label.replace(' cast bar', '')} cast</span></div>;
    case 'boss': { const gap = f.gap / f.h * 100, uh = (100 - gap * 4) / 5; return Array.from({ length: 5 }, (_, i) => <div key={i} className="nsp-boss" style={{ top: i * (uh + gap) + '%', height: uh + '%' }}><b /><span className="nsp-t">Boss {i + 1}</span></div>); }
    case 'party': return <Cells n={5} cols={f.cols} gap={f.gap} f={f} cls="nsp-cell nsp-cell--grp" />;
    case 'raid': {
      const out = [];
      const gw = f.groupVert ? f.w : (f.w - (f.groups - 1) * f.ggap) / f.groups, gh = f.groupVert ? (f.h - (f.groups - 1) * f.ggap) / f.groups : f.h;
      for (let g = 0; g < f.groups; g++) {
        const left = f.groupVert ? 0 : g * (gw + f.ggap), top = f.groupVert ? g * (gh + f.ggap) : 0;
        const sub = { w: gw, h: gh };
        out.push(<div key={g} className="nsp-grp" style={{ left: left / f.w * 100 + '%', top: top / f.h * 100 + '%', width: gw / f.w * 100 + '%', height: gh / f.h * 100 + '%' }}><Cells n={f.per} cols={f.unitVert ? 1 : f.per} gap={f.gap} f={sub} cls="nsp-cell nsp-cell--grp" /></div>);
      }
      return out;
    }
    case 'bar': return <Cells n={f.n} cols={f.perRow} gap={f.gap} f={f} cls="nsp-cell nsp-cell--btn" />;
    case 'micro': return <Cells n={11} cols={11} gap={2} f={f} cls="nsp-cell nsp-cell--sm" />;
    case 'bagbar': return <Cells n={5} cols={5} gap={4} f={f} cls="nsp-cell nsp-cell--btn" />;
    case 'cdicons': return <Cells n={f.per} cols={f.per} gap={3} f={f} cls="nsp-cell nsp-cell--cd" />;
    case 'cdbars': return <Cells n={3} cols={1} gap={3} f={f} cls="nsp-cell nsp-cell--bar" />;
    case 'rbar': return <div className={'nsp-rb nsp-rb--' + f.rb}><b /></div>;
    case 'databar': return <div className={'nsp-rb nsp-rb--' + f.db}><b /></div>;
    case 'minimap': return <div className={'nsp-map' + (f.round ? ' is-round' : '')}><span className="nsp-t nsp-t--c">Minimap</span></div>;
    case 'tracker': return <div className="nsp-lines"><span className="nsp-h">Quests</span>{[90, 70, 80, 55, 85, 60].map((w, i) => <i key={i} style={{ width: w + '%' }} />)}</div>;
    case 'chat': return <div className="nsp-lines nsp-lines--chat"><span className="nsp-tab">General</span>{[75, 60, 88, 50, 70].map((w, i) => <i key={i} style={{ width: w + '%' }} />)}</div>;
    case 'meter': return <div className="nsp-lines nsp-lines--meter"><span className="nsp-h">Damage</span>{[100, 86, 74, 61, 50].map((w, i) => <i key={i} style={{ width: w + '%' }} />)}</div>;
    default: return null;
  }
}

export default function PresetPreview({ strings, res, onRes, uiScale, tags = [] }) {
  const str = strings?.[res] || '';
  const [payload, setPayload] = useState(null); const [err, setErr] = useState('');
  const [view, setView] = useState((tags || []).some(t => /raid/i.test(t)) ? 'raid' : 'party');
  const [boss, setBoss] = useState(false); const [hover, setHover] = useState(null);
  useEffect(() => { let live = true; setErr(''); setPayload(null);
    if (!str) { setErr('No import string for this resolution yet.'); return; }
    decodeNSUI(str).then(p => { if (!live) return; if (p.kind !== 'profile') setErr('This is a single-module string, so there is no full layout to show.'); else setPayload(p); }).catch(e => live && setErr(e.message || "Couldn't read this string."));
    return () => { live = false; }; }, [str]);
  const L = useMemo(() => payload ? layoutFromProfile(payload, { resKey: res, uiScale }) : null, [payload, res, uiScale]);
  const shown = L ? L.frames.filter(f => !f.situational || (f.situational === 'party' && view === 'party') || (f.situational === 'raid' && view === 'raid') || (f.situational === 'boss' && boss) || f.situational === 'pet') : [];
  const R = RESOLUTIONS[res] || RESOLUTIONS['1440'];
  const groups = []; for (const f of shown) { let g = groups.find(x => x.name === f.group); if (!g) groups.push(g = { name: f.group, items: [] }); g.items.push(f); }
  return <div className="nsp">
    <div className="nsp-bar">
      <div className="nsp-title"><span className="eyebrow">Layout preview</span>{L ? <span className="muted small">{L.name ? <b>{L.name}</b> : null} · {R.w}×{R.h} · UI scale {+L.scale.toFixed(3)} ({L.scaleNote}) · {L.client === 'forever' ? 'Forever' : 'Retail'}</span> : null}</div>
      <div className="nsp-ctrls">
        <div className="seg seg--sm">{RES_ORDER.map(k => <button key={k} disabled={!strings?.[k]} className={res === k ? 'is-on' : ''} onClick={() => onRes(k)}>{RESOLUTIONS[k].label}</button>)}</div>
        <div className="seg seg--sm">{[['solo', 'Solo'], ['party', 'Party'], ['raid', 'Raid']].map(([k, l]) => <button key={k} className={view === k ? 'is-on' : ''} onClick={() => setView(k)}>{l}</button>)}<button className={boss ? 'is-on' : ''} onClick={() => setBoss(!boss)}>Boss</button></div>
      </div>
    </div>
    <div className="nsp-screen" style={{ aspectRatio: R.w + ' / ' + R.h }}>
      <div className="nsp-world" aria-hidden="true"><i className="nsp-sun" /><i className="nsp-hills" /><i className="nsp-hero" /></div>
      {err ? <div className="nsp-msg"><img src="/img/logo.png" alt="" /><b>Can't show this layout</b><span>{err}</span></div> : !L ? <div className="nsp-msg"><span>Reading the import string…</span></div> :
        shown.map(f => <div key={f.key} className={'nsp-f nsp-f--' + f.kind + (hover === f.key ? ' is-hover' : '') + (hover && hover !== f.key ? ' is-dim' : '')} style={{ left: pct(f.left), top: pct(f.top), width: pct(f.fw), height: pct(f.fh) }} onMouseEnter={() => setHover(f.key)} onMouseLeave={() => setHover(null)}>
          <Body f={f} /><em className="nsp-tag">{f.label}</em></div>)}
    </div>
    {L && !err ? <div className="nsp-legend">
      {groups.map(g => <div key={g.name} className="nsp-lg"><div className="nsp-lg__t">{g.name}</div>{g.items.map(f => <button key={f.key} className={'nsp-lg__i' + (hover === f.key ? ' is-on' : '')} onMouseEnter={() => setHover(f.key)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(f.key)} onBlur={() => setHover(null)}>
        <span>{f.label}</span><small>{Math.round(f.cx)}, {Math.round(f.cy)} · {Math.round(f.w)}×{Math.round(f.h)}{f.src === 'saved' ? ' · placed' : ' · default'}{f.offscreen ? ' · off-screen at this scale' : ''}</small></button>)}</div>)}
      <p className="muted small nsp-note">Drawn live from this preset's NorthStarUI import string: each frame sits where the profile places it (centre offset from the middle of the screen, in game UI units). Frames the profile doesn't move use NorthStarUI's own default spot. Hover a frame or a name to find it.</p>
    </div> : null}
  </div>;
}
