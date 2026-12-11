import Detail from '@/components/Detail';
export default async function P({ params }) { const { slug } = await params; return <Detail kind="guide" slug={decodeURIComponent(slug)} />; }
