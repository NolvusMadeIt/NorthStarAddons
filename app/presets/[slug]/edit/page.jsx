import EditPreset from '@/components/EditPreset';
export const metadata = { title: 'Edit preset' };
export default async function P({ params }) { const { slug } = await params; return <EditPreset slug={slug} />; }
