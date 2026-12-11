import './globals.css';
import Link from 'next/link';
import { getSettings, getPages } from '@/lib/server';
import { AuthProvider } from '@/components/Auth';
import Nav from '@/components/Nav';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const s = await getSettings();
  return { title: { default: s.site_title, template: `%s · ${s.site_title}` }, description: s.tagline, icons: { icon: '/favicon.png' }, openGraph: { images: ['/img/og.png'] } };
}
export default async function RootLayout({ children }) {
  const [s, modules] = await Promise.all([getSettings(), getPages('nsui')]);
  return <html lang="en"><body>
    <AuthProvider>
      {s.announcement_enabled && s.announcement_text ? <div className="announce">{s.announcement_text}</div> : null}
      <Nav settings={s} modules={modules.filter(m => m.slug !== 'overview')} />
      <main className="main">{children}</main>
      <footer className="footer"><div className="wrap footer__inner">
        <div className="footer__brand"><img src={s.logo || '/img/logo.png'} alt="" width="24" height="24" /><span>{s.site_title}</span><span className="muted">Made by Nolvus</span></div>
        <nav className="footer__links"><Link href="/northstarui">NorthStarUI</Link><Link href="/north-star-guides">North Star Guides</Link><Link href="/presets">Presets</Link><Link href="/guides">Guides</Link><Link href="/issues">Bugs</Link><Link href="/features">Features</Link><Link href="/faq">FAQ</Link><Link href="/about">About</Link><a href={s.discord_invite} target="_blank" rel="noopener noreferrer">Discord</a></nav>
      </div></footer>
    </AuthProvider>
  </body></html>;
}
