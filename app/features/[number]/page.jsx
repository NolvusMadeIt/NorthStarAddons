import { IssueDetail } from '@/components/Issues';
export default async function P({ params }) { const { number } = await params; return <IssueDetail kind="feature" number={parseInt(number, 10) || 0} />; }
