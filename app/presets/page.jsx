import { Suspense } from 'react';
import Browse from '@/components/Browse';
export const metadata = { title: 'UI Presets' };
export default function P() { return <div className="wrap page"><header className="page-head"><div><h1>UI Presets</h1><p className="lead">NorthStarUI layouts shared by players. Pick your resolution, copy the string, import it in game.</p></div></header><Suspense><Browse kind="preset" /></Suspense></div>; }
