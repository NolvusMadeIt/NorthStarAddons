import { notFound } from 'next/navigation';
import { getPage } from '@/lib/server';
import ContentPage from '@/components/ContentPage';
export async function generateMetadata() { const p = await getPage('info', 'privacy'); return { title: p?.title || 'privacy' }; }
export default async function P() { const p = await getPage('info', 'privacy'); if (!p) notFound(); return <ContentPage page={p} />; }
