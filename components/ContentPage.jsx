import Link from 'next/link';
import Md from './Md';
import Lightbox from './Lightbox';
export default function ContentPage({ page, crumbs = [], aside, side }) {
  const gallery = page.gallery || [];
  return <div className="wrap page">
    <div className="crumbs">{crumbs.map((c, i) => <span key={i}>{c.href ? <Link href={c.href}>{c.label}</Link> : c.label}</span>)}</div>
    <header className="page-head">{page.icon ? <img className="page-head__icon" src={page.icon} alt="" /> : null}<div><h1>{page.title}</h1>{page.summary ? <p className="lead">{page.summary}</p> : null}</div></header>
    <div className={`page-grid${side ? '' : ' page-grid--single'}`}>
      <article className="panel article">
        {page.hero_image ? <img className="article__hero" src={page.hero_image} alt="" /> : null}
        <Md>{page.body}</Md>
        {gallery.length ? <><h2 className="h-sub">Screenshots</h2><Lightbox images={gallery} /></> : null}
      </article>
      {side ? <aside className="page-side">{side}</aside> : null}
    </div>
    {aside}
  </div>;
}
