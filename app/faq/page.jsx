import { notFound } from 'next/navigation';
import { getPage } from '@/lib/server';
import ContentPage from '@/components/ContentPage';
export async function generateMetadata() { const p = await getPage('info', 'faq'); return { title: p?.title || 'faq' }; }
export default async function P() { const p = await getPage('info', 'faq'); if (!p) notFound(); return <ContentPage page={p} />; }
