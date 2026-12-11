export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://qtbdnutoakbzwjxrnphj.supabase.co';
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
export const REPO = process.env.GITHUB_REPO || 'NolvusMadeIt/NorthStarAddons';
export const DEFAULTS = {
  site_title: 'North Star Addons', tagline: 'NorthStarUI and North Star Guides for World of Warcraft',
  hero_headline: 'Your UI and your route, under one star.', hero_subheadline: '', hero_image: '/img/hero.jpg', logo: '/img/logo.png',
  discord_invite: 'https://discord.com/invite/wf8RqbB3', nsui_download_url: '', nsui_version: '', guides_download_url: '', guides_version: '',
  announcement_enabled: false, announcement_text: '', about_image: '',
};
export function img(bucket, path) {
  if (!path) return '';
  if (path.startsWith('/') || path.startsWith('http')) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}
export const SECTIONS = ['General','Unit Frames','Action Bars','Party & Raid Frames','Nameplates','Resource Bars','Cooldown Manager','Aura Reminders','Chat','Bags','Minimap','Data Bars','Quest Tracker','Damage Meters','Blizzard Skins','Friends','Group Finder','Mythic+ Timer','Quality of Life','Fonts & Colours','Setup Wizard','Settings Window','Unlock Mode','Profiles / Import','Guide Window','Waypoint Arrow','Zone Detection','Guide Import','Lookup / Codex','Other'];
