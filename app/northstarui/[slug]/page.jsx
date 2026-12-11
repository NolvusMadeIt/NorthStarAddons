import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPage, getPages } from '@/lib/server';
import ContentPage from '@/components/ContentPage';
export async function generateMetadata({ params }) { const { slug } = await params; const p = await getPage('nsui', slug); return { title: p?.title || 'NorthStarUI' }; }
export default async function P({ params }) {
  const { slug } = await params; const [p, all] = await Promise.all([getPage('nsui', slug), getPages('nsui')]);
  if (!p || slug === 'overview') notFound();
  const sib = all.filter(m => m.grp === p.grp && m.slug !== 'overview');
  return <ContentPage page={p} crumbs={[{ href: '/northstarui', label: 'NorthStarUI' }, { label: p.title }]}
    side={<div className="panel side-list"><div className="side-list__title">In this group</div>{sib.map(m => <Link key={m.slug} href={`/northstarui/${m.slug}`} className={m.slug === slug ? 'is-on' : ''}><img src={m.icon} alt="" />{m.title}</Link>)}</div>} />;
}
