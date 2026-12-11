import { IssueList } from '@/components/Issues';
export const metadata = { title: 'Feature Requests' };
export default function P() { return <IssueList kind="feature" />; }
