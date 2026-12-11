import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPage, getSettings } from '@/lib/server';
import Md from '@/components/Md';
import Icon from '@/components/Icon';
export const metadata = { title: 'About' };
export default async function P() {
  const [p, s] = await Promise.all([getPage('info', 'about'), getSettings()]); if (!p) notFound();
  const art = p.hero_image || s.about_image;
  return <div className="wrap page">
    <div className="about">
      <div className="about__copy"><span className="eyebrow">About</span><h1>{p.title}</h1>{p.summary ? <p className="lead">{p.summary}</p> : null}<Md>{p.body}</Md>
        <div className="hero__cta"><a className="btn btn--primary" href={s.discord_invite} target="_blank" rel="noopener noreferrer"><Icon name="chat" /> Join the Discord</a><Link className="btn" href="/support"><Icon name="heart" /> Support</Link></div></div>
      <div className="about__art">{art ? <img src={art} alt="" /> : <img src={s.logo || '/img/logo.png'} alt="" className="about__logo" />}</div>
    </div>
  </div>;
}
