import { IssueList } from '@/components/Issues';
export const metadata = { title: 'Bug Tracker' };
export default function P() { return <IssueList kind="bug" />; }
