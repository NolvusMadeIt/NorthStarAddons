'use client';
import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { rpc } from '@/lib/sb';
import { KINDS } from './kinds';
import Icon from './Icon';
export default function Browse({ kind }) {
  const K = KINDS[kind]; const sp = useSearchParams(); const mine = kind === 'preset' && sp.get('mine') === '1';
  const [q, setQ] = useState(''); const [tags, setTags] = useState([]); const [sort, setSort] = useState('downloads');
  const [rows, setRows] = useState(null); const [total, setTotal] = useState(0); const [err, setErr] = useState('');
  const load = useCallback(async (more) => {
    try { const [fn, args] = K.list(q, tags, sort, more ? rows.length : 0, mine); const d = await rpc(fn, args); setTotal(d.total); setRows(more ? [...rows, ...d.rows] : d.rows); setErr(''); } catch (e) { setErr(e.message); setRows([]); }
  }, [K, q, tags, sort, rows, mine]);
  useEffect(() => { const t = setTimeout(() => load(false), 250); return () => clearTimeout(t); // eslint-disable-next-line
  }, [q, tags, sort, mine]);
  // Counts on auto chips (presets: resolution): how many presets each chip would show with the other filters kept.
  const [counts, setCounts] = useState({});
  useEffect(() => {
    const autos = K.groups.filter(g => g.auto); if (!autos.length) return;
    let live = true;
    const t = setTimeout(async () => {
      const out = {};
      await Promise.all(autos.flatMap(g => g.tags.map(async tag => {
        const others = tags.filter(x => !g.tags.includes(x));
        try { const [fn, args] = K.list(q, [...others, tag], sort, 0, mine); const d = await rpc(fn, { ...args, p_limit: 1 }); out[tag] = d.total; } catch { out[tag] = null; }
      })));
      if (live) setCounts(out);
    }, 300);
    return () => { live = false; clearTimeout(t); };
  }, [K, q, tags, sort, mine]);
  const toggle = t => setTags(tags.includes(t) ? tags.filter(x => x !== t) : [...tags, t]);
  return <div className="browse">
    <aside className="filters panel">
      <div className="search"><Icon name="search" size={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder={`Search ${K.noun}s`} aria-label="Search" /></div>
      {K.groups.map(g => <div key={g.name} className="filters__group"><div className="filters__title">{g.name}</div><div className="tagset">{g.tags.map(t => <button key={t} className={`tag${tags.includes(t) ? ' is-on' : ''}`} onClick={() => toggle(t)}>{t}{g.auto && counts[t] != null ? <span className="tag__count">{counts[t]}</span> : null}</button>)}</div></div>)}
      {tags.length ? <button className="btn btn--sm btn--ghost" onClick={() => setTags([])}>Clear filters</button> : null}
    </aside>
    <div className="browse__main">
      <div className="toolbar"><span className="muted">{rows ? `${total} ${K.noun}${total === 1 ? '' : 's'}` : 'Loading…'}{mine ? ' · yours' : ''}</span>
        <div className="toolbar__right"><select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort"><option value="downloads">Most downloaded</option><option value="likes">Most favorited</option><option value="newest">Newest</option></select>
          <Link className="btn btn--primary btn--sm" href={`${K.base}/submit`}><Icon name="upload" size={16} /> Submit a {K.noun}</Link></div></div>
      {err ? <div className="panel error">{err}</div> : null}
      <div className="card-grid">{(rows || []).map(r => { const im = K.images(r)[0]; return <Link key={r.id} href={`${K.base}/${r.slug || r.id}`} className="g-card">
        <div className="g-card__img">{im ? <img src={im} alt="" loading="lazy" /> : <div className="g-card__ph"><img src="/img/logo.png" alt="" /></div>}{K.sample(r) ? <span className="badge">Example</span> : null}{r.featured ? <span className="badge badge--accent">Featured</span> : null}</div>
        <div className="g-card__body"><h3>{r.title}</h3><div className="g-card__tags">{K.tagsOf(r).slice(0, 4).map(t => <span key={t} className="chip chip--sm">{t}</span>)}</div>
          <div className="g-card__meta"><span className="author">{r.author?.avatar ? <img src={r.author.avatar} alt="" /> : null}{r.author?.username}</span><span><Icon name="download" size={14} /> {r.downloads_count}</span><span><Icon name="heart" size={14} /> {r.likes_count}</span></div></div>
      </Link>; })}</div>
      {rows && !rows.length && !err ? <div className="panel empty">No {K.noun}s match. <Link href={`${K.base}/submit`}>Submit the first one</Link>.</div> : null}
      {rows && rows.length < total ? <div className="center"><button className="btn" onClick={() => load(true)}>Load more</button></div> : null}
    </div>
  </div>;
}
