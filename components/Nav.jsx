'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Icon from './Icon';
import { useAuth, DiscordIcon } from './Auth';
function Entry({ href, icon, svg, label, ext }) {
  const inner = <><span className="nav-entry__icon">{svg ? <img src={svg} alt="" /> : <Icon name={icon} size={16} />}</span><span className="nav-entry__label">{label}</span></>;
  return ext ? <a className="nav-entry" href={href} target="_blank" rel="noopener noreferrer">{inner}</a> : <Link className="nav-entry" href={href}>{inner}</Link>;
}
function Group({ id, label, open, setOpen, children, wide }) {
  return <div className={`nav-group${wide ? " nav-group--wide" : ""}${open === id ? " is-open" : ""}`}>
    <button className="nav-group__btn" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}>{label}<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 3l4 4 4-4" stroke="currentColor" fill="none" strokeWidth="1.5" /></svg></button>
    {open === id && <div className={`nav-menu${wide ? ' nav-menu--wide' : ''}`}>{children}</div>}
  </div>;
}
export default function Nav({ settings, modules }) {
  const [open, setOpen] = useState(null); const [mob, setMob] = useState(false); const [um, setUm] = useState(false);
  const ref = useRef(null); const path = usePathname(); const { session, me, isAdmin, signIn, signOut, ready } = useAuth();
  useEffect(() => { setOpen(null); setMob(false); setUm(false); }, [path]);
  useEffect(() => { const f = e => { if (ref.current && !ref.current.contains(e.target)) { setOpen(null); setUm(false); } }; const k = e => { if (e.key === 'Escape') { setOpen(null); setUm(false); } };
    document.addEventListener('mousedown', f); document.addEventListener('keydown', k); return () => { document.removeEventListener('mousedown', f); document.removeEventListener('keydown', k); }; }, []);
  const groups = {}; modules.forEach(m => { (groups[m.grp || 'other'] ||= []).push(m); });
  const GN = { 'setup-and-looks': 'Setup & Looks', 'frames-and-bars': 'Frames & Bars', interface: 'Interface', 'groups-and-combat': 'Groups & Combat', 'extras-and-sharing': 'Extras & Sharing', other: 'Modules' };
  const name = me?.username || session?.user?.user_metadata?.full_name || 'Account';
  const avatar = me?.avatar || session?.user?.user_metadata?.avatar_url;
  return <header className="topbar" ref={ref}>
    <div className="topbar__inner">
      <Link href="/" className="brand"><img src={settings.logo || '/img/logo.png'} alt="" width="30" height="30" /><span>{settings.site_title}</span></Link>
      <button className="nav-burger" aria-label="Menu" onClick={() => setMob(!mob)}><Icon name="list" /></button>
      <nav className={`nav${mob ? ' is-mobile-open' : ''}`}>
        <Group id="nsui" label="NorthStarUI" open={open} setOpen={setOpen} wide>
          <div className="nav-menu__top"><Entry href="/northstarui" icon="home" label="Overview" /><Entry href="/download#northstarui" icon="download" label="Download" /><Entry href="/presets" icon="layers" label="UI Presets" /></div>
          <div className="nav-cols">{Object.entries(groups).map(([g, list]) => <div className="nav-col" key={g}><div className="nav-col__title">{GN[g] || g}</div>{list.map(m => <Entry key={m.slug} href={`/northstarui/${m.slug}`} svg={m.icon} label={m.title} />)}</div>)}</div>
        </Group>
        <Group id="guides" label="North Star Guides" open={open} setOpen={setOpen}>
          <div className="nav-grid nav-grid--2">
            <Entry href="/north-star-guides" icon="home" label="Overview" /><Entry href="/download#north-star-guides" icon="download" label="Download" />
            <Entry href="/north-star-guides/leveling-routes" icon="route" label="Leveling Routes" /><Entry href="/north-star-guides/smart-zone-detection" icon="compass" label="Smart Zone Detection" />
            <Entry href="/north-star-guides/guide-tracker" icon="list" label="Guide Tracker" /><Entry href="/north-star-guides/settings-and-themes" icon="sliders" label="Settings & Themes" />
            <Entry href="/north-star-guides/creating-custom-guides" icon="pen" label="Creating Custom Guides" />
          </div>
        </Group>
        <Group id="community" label="Community" open={open} setOpen={setOpen}>
          <div className="nav-grid nav-grid--2">
            <Entry href="/presets" icon="layers" label="UI Presets" /><Entry href="/guides" icon="book" label="Custom Guides" />
            <Entry href="/presets/submit" icon="upload" label="Submit a Preset" /><Entry href="/guides/submit" icon="pen" label="Submit a Guide" />
            <Entry href={settings.discord_invite} icon="chat" label="Discord" ext />
          </div>
        </Group>
        <Group id="tracker" label="Tracker" open={open} setOpen={setOpen}>
          <div className="nav-grid nav-grid--2">
            <Entry href="/issues" icon="bug" label="Bug Tracker" /><Entry href="/issues/report" icon="flag" label="Report a Bug" />
            <Entry href="/features" icon="bulb" label="Feature Requests" /><Entry href="/features/new" icon="plus" label="Request a Feature" />
            <Entry href="/changelog" icon="clock" label="Changelog" />
          </div>
        </Group>
        <Group id="more" label="More" open={open} setOpen={setOpen}>
          <div className="nav-grid"><Entry href="/faq" icon="help" label="FAQ" /><Entry href="/support" icon="heart" label="Support" /><Entry href="/about" icon="info" label="About" /></div>
        </Group>
      </nav>
      <div className="topbar__right">
        {!ready ? <span className="muted small">…</span> : !session ? <button className="btn btn--discord btn--sm" onClick={signIn}><DiscordIcon /> Sign in</button> :
          <div className="user-menu">
            <button className="user-menu__btn" onClick={() => setUm(!um)} aria-expanded={um}>{avatar ? <img src={avatar} alt="" width="26" height="26" /> : <span className="avatar-fallback">{name[0]}</span>}<span className="user-menu__name">{name}</span></button>
            {um && <div className="nav-menu nav-menu--right"><div className="nav-grid">
              {isAdmin && <Entry href="/admin" icon="shield" label="Admin Panel" />}
              <Entry href="/presets?mine=1" icon="layers" label="My Presets" />
              <button className="nav-entry" onClick={signOut}><span className="nav-entry__icon"><Icon name="arrowUp" size={16} /></span><span className="nav-entry__label">Sign out</span></button>
            </div></div>}
          </div>}
      </div>
    </div>
  </header>;
}
