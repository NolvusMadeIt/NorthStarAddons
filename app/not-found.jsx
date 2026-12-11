import Link from 'next/link';
export default function NF() { return <div className="wrap page"><div className="panel gate"><h1>Page not found</h1><p className="muted">That page moved or never existed.</p><Link className="btn btn--primary" href="/">Back home</Link></div></div>; }
