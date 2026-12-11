import Link from 'next/link';
import { getSettings, getPages } from '@/lib/server';
import Icon from '@/components/Icon';
export default async function Home() {
  const [s, show, mods, gp] = await Promise.all([getSettings(), getPages('showcase'), getPages('nsui'), getPages('guides')]);
  const modules = mods.filter(m => m.slug !== 'overview');
  return <>
    <section className="hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(9,12,28,.97) 0%,rgba(9,12,28,.85) 45%,rgba(9,12,28,.35) 100%),url(${s.hero_image || '/img/hero.jpg'})` }}>
      <div className="wrap hero__inner">
        <div className="hero__copy">
          <span className="eyebrow">{s.tagline}</span>
          <h1>{s.hero_headline}</h1>
          {s.hero_subheadline ? <p className="lead">{s.hero_subheadline}</p> : null}
          <div className="hero__cta"><Link className="btn btn--primary" href="/download"><Icon name="download" /> Download</Link><Link className="btn" href="/presets"><Icon name="layers" /> Browse presets</Link><a className="btn btn--ghost" href={s.discord_invite} target="_blank" rel="noopener noreferrer"><Icon name="chat" /> Join Discord</a></div>
          <div className="hero__versions">{s.nsui_version ? <span className="chip">NorthStarUI v{s.nsui_version}</span> : null}{s.guides_version ? <span className="chip">North Star Guides v{s.guides_version}</span> : null}</div>
        </div>
      </div>
    </section>
    <section className="wrap section">
      <div className="showcase">{show.map(c => <Link key={c.slug} href={`/go/${c.slug}`} className="show-card">
        <div className="show-card__img" style={{ backgroundImage: c.hero_image ? `url(${c.hero_image})` : undefined }} />
        <div className="show-card__body">{c.icon ? <img src={c.icon} alt="" className="show-card__icon" /> : null}<h3>{c.title}</h3><p>{c.summary}</p></div>
      </Link>)}</div>
    </section>
    <section className="wrap section">
      <div className="section-head"><h2>NorthStarUI modules</h2><Link href="/northstarui" className="link-more">All modules →</Link></div>
      <div className="mod-grid">{modules.map(m => <Link key={m.slug} href={`/northstarui/${m.slug}`} className="mod-card">{m.icon ? <img src={m.icon} alt="" /> : null}<div><strong>{m.title}</strong><span>{m.summary}</span></div></Link>)}</div>
    </section>
    <section className="wrap section">
      <div className="section-head"><h2>North Star Guides</h2><Link href="/north-star-guides" className="link-more">Overview →</Link></div>
      <div className="mod-grid mod-grid--3">{gp.filter(g => g.slug !== 'overview').map(m => <Link key={m.slug} href={`/north-star-guides/${m.slug}`} className="mod-card">{m.icon ? <img src={m.icon} alt="" /> : null}<div><strong>{m.title}</strong><span>{m.summary}</span></div></Link>)}</div>
    </section>
    <section className="wrap section">
      <div className="cta-band panel"><div><h2>Found a bug or have an idea?</h2><p className="muted">Reports go straight to the developer’s GitHub tracker. Vote on what matters to you.</p></div>
        <div className="cta-band__btns"><Link className="btn btn--primary" href="/issues/report"><Icon name="flag" /> Report a bug</Link><Link className="btn" href="/features/new"><Icon name="bulb" /> Request a feature</Link></div></div>
    </section>
  </>;
}
