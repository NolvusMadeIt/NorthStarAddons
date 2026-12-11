import { Suspense } from 'react';
import Browse from '@/components/Browse';
export const metadata = { title: 'Custom Guides' };
export default function P() { return <div className="wrap page"><header className="page-head"><div><h1>Custom Guides</h1><p className="lead">Guides written by players for North Star Guides. Copy the string and import it in game.</p></div></header><Suspense><Browse kind="guide" /></Suspense></div>; }
