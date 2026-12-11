import Link from 'next/link';
import { getPages, getPage, getSettings } from '@/lib/server';
import Md from '@/components/Md';
import Icon from '@/components/Icon';
export const metadata = { title: 'NorthStarUI' };
const GN = { 'setup-and-looks': 'Setup & Looks', 'frames-and-bars': 'Frames & Bars', interface: 'Interface', 'groups-and-combat': 'Groups & Combat', 'extras-and-sharing': 'Extras & Sharing' };
export default async function P() {
  const [o, mods, s] = await Promise.all([getPage('nsui', 'overview'), getPages('nsui'), getSettings()]);
  const groups = {}; mods.filter(m => m.slug !== 'overview').forEach(m => (groups[m.grp || 'other'] ||= []).push(m));
  return <div className="wrap page">
    <header className="page-head page-head--split"><div><span className="eyebrow">UI suite{s.nsui_version ? ` · v${s.nsui_version}` : ''}</span><h1>{o?.title || 'NorthStarUI'}</h1><p className="lead">{o?.summary}</p>
      <div className="hero__cta"><Link className="btn btn--primary" href="/download#northstarui"><Icon name="download" /> Download</Link><Link className="btn" href="/presets"><Icon name="layers" /> UI Presets</Link></div></div>
      {o?.hero_image ? <img className="page-head__art" src={o.hero_image} alt="" /> : null}</header>
    {o?.body ? <div className="panel article"><Md>{o.body}</Md></div> : null}
    {Object.entries(groups).map(([g, list]) => <section key={g} className="section"><h2 className="h-sub">{GN[g] || 'Modules'}</h2>
      <div className="mod-grid">{list.map(m => <Link key={m.slug} href={`/northstarui/${m.slug}`} className="mod-card">{m.icon ? <img src={m.icon} alt="" /> : null}<div><strong>{m.title}</strong><span>{m.summary}</span></div></Link>)}</div></section>)}
  </div>;
}
