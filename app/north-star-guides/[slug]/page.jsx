import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPage, getPages } from '@/lib/server';
import ContentPage from '@/components/ContentPage';
export async function generateMetadata({ params }) { const { slug } = await params; const p = await getPage('guides', slug); return { title: p?.title || 'North Star Guides' }; }
export default async function P({ params }) {
  const { slug } = await params; const [p, all] = await Promise.all([getPage('guides', slug), getPages('guides')]);
  if (!p || slug === 'overview') notFound();
  return <ContentPage page={p} crumbs={[{ href: '/north-star-guides', label: 'North Star Guides' }, { label: p.title }]}
    side={<div className="panel side-list"><div className="side-list__title">North Star Guides</div>{all.map(m => <Link key={m.slug} href={m.slug === 'overview' ? '/north-star-guides' : `/north-star-guides/${m.slug}`} className={m.slug === slug ? 'is-on' : ''}><img src={m.icon} alt="" />{m.title}</Link>)}</div>} />;
}
