import Link from 'next/link';
import { getPages, getPage, getSettings } from '@/lib/server';
import Md from '@/components/Md';
import Icon from '@/components/Icon';
export const metadata = { title: 'North Star Guides' };
export default async function P() {
  const [o, list, s] = await Promise.all([getPage('guides', 'overview'), getPages('guides'), getSettings()]);
  return <div className="wrap page">
    <header className="page-head page-head--split"><div><span className="eyebrow">Leveling guides{s.guides_version ? ` · v${s.guides_version}` : ''}</span><h1>{o?.title || 'North Star Guides'}</h1><p className="lead">{o?.summary}</p>
      <div className="hero__cta"><Link className="btn btn--primary" href="/download#north-star-guides"><Icon name="download" /> Download</Link><Link className="btn" href="/guides"><Icon name="book" /> Custom Guides</Link></div></div>
      {o?.hero_image ? <img className="page-head__art" src={o.hero_image} alt="" /> : null}</header>
    <div className="mod-grid mod-grid--3 section">{list.filter(g => g.slug !== 'overview').map(m => <Link key={m.slug} href={`/north-star-guides/${m.slug}`} className="mod-card">{m.icon ? <img src={m.icon} alt="" /> : null}<div><strong>{m.title}</strong><span>{m.summary}</span></div></Link>)}</div>
    {o?.body ? <div className="panel article section"><Md>{o.body}</Md></div> : null}
  </div>;
}
