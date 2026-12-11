import { redirect, notFound } from 'next/navigation';
import { getPage } from '@/lib/server';
// Showcase cards link wherever the admin sets in the card's body (a path or URL).
export default async function Go({ params }) {
  const { slug } = await params; const p = await getPage('showcase', slug);
  if (!p) notFound();
  const to = (p.body || '').trim().split('\n')[0];
  redirect(/^(\/|https?:\/\/)/.test(to) ? to : '/');
}
