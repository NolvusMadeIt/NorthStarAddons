import { IssueDetail } from '@/components/Issues';
export default async function P({ params }) { const { number } = await params; return <IssueDetail kind="bug" number={parseInt(number, 10) || 0} />; }
