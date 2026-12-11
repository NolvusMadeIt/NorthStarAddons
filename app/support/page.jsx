import { notFound } from 'next/navigation';
import { getPage } from '@/lib/server';
import ContentPage from '@/components/ContentPage';
export async function generateMetadata() { const p = await getPage('info', 'support'); return { title: p?.title || 'support' }; }
export default async function P() { const p = await getPage('info', 'support'); if (!p) notFound(); return <ContentPage page={p} />; }
