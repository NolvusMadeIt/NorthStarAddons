import Link from 'next/link';
import { getPage, getSettings } from '@/lib/server';
import Md from '@/components/Md';
import Icon from '@/components/Icon';
export const metadata = { title: 'Download' };
function Card({ id, title, logo, version, url, href, text }) {
  return <div className="panel dl-card" id={id}><div className="dl-card__head"><img src={logo} alt="" /><div><h2>{title}</h2>{version ? <span className="chip">v{version}</span> : null}</div></div>
    <p className="muted">{text}</p>
    <div className="hero__cta">{url ? <a className="btn btn--primary" href={url} target="_blank" rel="noopener noreferrer"><Icon name="download" /> Download{version ? ` v${version}` : ''}</a> : <span className="chip chip--warn">Download link coming soon</span>}<Link className="btn" href={href}>Overview</Link></div></div>;
}
export default async function P() {
  const [p, s] = await Promise.all([getPage('info', 'download'), getSettings()]);
  return <div className="wrap page">
    <header className="page-head"><div><h1>{p?.title || 'Download'}</h1><p className="lead">{p?.summary}</p></div></header>
    <div className="dl-grid">
      <Card id="northstarui" title="NorthStarUI" logo={s.logo || '/img/logo.png'} version={s.nsui_version} url={s.nsui_download_url} href="/northstarui" text="The complete UI suite: frames, bars, nameplates, raid frames, bags, chat and more." />
      <Card id="north-star-guides" title="North Star Guides" logo="/icons/quest-tracker.svg" version={s.guides_version} url={s.guides_download_url} href="/north-star-guides" text="Leveling guides with a waypoint arrow, walking routes and smart zone detection." />
    </div>
    {p?.body ? <div className="panel article section"><Md>{p.body}</Md></div> : null}
  </div>;
}
