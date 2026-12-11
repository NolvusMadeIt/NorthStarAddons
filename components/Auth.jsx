'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { sb, rpc } from '@/lib/sb';
const Ctx = createContext({ session: null, me: null, ready: false });
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null); const [me, setMe] = useState(null); const [ready, setReady] = useState(false);
  const load = useCallback(async (s) => { setSession(s); if (s) { try { setMe(await rpc('gallery_me')); } catch { setMe(null); } } else setMe(null); setReady(true); }, []);
  useEffect(() => {
    sb().auth.getSession().then(({ data }) => load(data.session));
    const { data: sub } = sb().auth.onAuthStateChange((_e, s) => load(s));
    return () => sub.subscription.unsubscribe();
  }, [load]);
  const isAdmin = !!(me && (me.is_moderator || me.role === 'developer'));
  const signIn = () => sb().auth.signInWithOAuth({ provider: 'discord', options: { redirectTo: window.location.href.split('#')[0] } });
  const signOut = async () => { await sb().auth.signOut(); };
  return <Ctx.Provider value={{ session, me, ready, isAdmin, signIn, signOut, reload: () => load(session) }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
export function SignInGate({ children, what = 'do this' }) {
  const { session, ready, signIn } = useAuth();
  if (!ready) return <div className="panel muted">Loading…</div>;
  if (!session) return <div className="panel gate"><h3>Sign in to {what}</h3><p className="muted">We use your Discord name and avatar. Nothing is posted to Discord.</p><button className="btn btn--discord" onClick={signIn}><DiscordIcon /> Sign in with Discord</button></div>;
  return children;
}
export function DiscordIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.5 0L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9-.3 13.6.3 18.1A19.9 19.9 0 0 0 6.3 21l1.3-2a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12 0l.5.4a12.6 12.6 0 0 1-2 1l1.3 2a19.8 19.8 0 0 0 6-3c.5-5.2-.9-9.8-3.6-13.6ZM8.5 15.4c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm7 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z"/></svg>; }
