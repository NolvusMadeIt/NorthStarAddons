import { notFound } from 'next/navigation';
import { getPage } from '@/lib/server';
import ContentPage from '@/components/ContentPage';
export async function generateMetadata() { const p = await getPage('info', 'changelog'); return { title: p?.title || 'changelog' }; }
export default async function P() { const p = await getPage('info', 'changelog'); if (!p) notFound(); return <ContentPage page={p} />; }
