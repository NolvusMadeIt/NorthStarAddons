import fs from 'fs'; import TurndownService from 'turndown';
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced' });
td.remove(['script','style']);
const posts = JSON.parse(fs.readFileSync('/tmp/posts.json','utf8'));
const q = s => "'" + String(s ?? '').replace(/'/g,"''") + "'";
const iconMap = { 'fonts-colours-and-glows':'fonts-colours-glows','mythic-plus-timer-and-kick-tracker':'mythic-plus','party-and-raid-frames':'party-raid','profiles-import-export':'profiles','wagoui-profiles':'wagoui' };
const groupOrder = ['setup-and-looks','frames-and-bars','interface','groups-and-combat','extras-and-sharing'];
const fix = md => md.replace(/__GHOST_URL__/g,'').replace(/\]\(\/content\/images\/2026\/12\/([a-z0-9-]+)\.jpg\)/g,'](/img/modules/$1.jpg)').replace(/\n{3,}/g,'\n\n').trim();
const rows = [];
let i = 0;
for (const p of posts.filter(p => p.tags.includes('hash-module'))) {
  const grp = p.tags.find(t => groupOrder.includes(t)) || 'interface';
  const img = fs.existsSync(`public/img/modules/${p.slug}-4.jpg`) ? `/img/modules/${p.slug}-4.jpg` : '';
  rows.push(['nsui', p.slug, p.title, p.excerpt, fix(td.turndown(p.html)), img, `/icons/${iconMap[p.slug]||p.slug}.svg`, groupOrder.indexOf(grp)*100 + (i++), grp]);
}
const pg = s => posts.find(p => p.slug === s);
for (const s of ['about','faq','support','download','privacy']) { const p = pg(s); rows.push(['info', s, p.title, p.excerpt, fix(td.turndown(p.html)), '', '', 10]); }
const cl = posts.filter(p => p.tags.includes('hash-changelog')).map(p => `## ${p.title}\n\n${fix(td.turndown(p.html))}`).join('\n\n');
rows.push(['info','changelog','Changelog','What changed in every release, newest first.', cl, '', '', 10]);
rows.push(['nsui','overview','NorthStarUI', pg('home').excerpt, fix(td.turndown(pg('modules').html)) || pg('modules').excerpt, '/img/hero.jpg', '', 0]);
const G = JSON.parse(fs.readFileSync('scripts/guides-pages.json','utf8'));
G.forEach((g, k) => rows.push(['guides', g.slug, g.title, g.summary, g.body, '', g.icon, k]));
const SC = JSON.parse(fs.readFileSync('scripts/showcase.json','utf8'));
SC.forEach((g, k) => rows.push(['showcase', g.slug, g.title, g.summary, g.body||'', g.hero_image||'', g.icon||'', k]));
let sql = 'insert into public.site_pages(section,slug,title,summary,body,hero_image,icon,sort,grp) values\n' + rows.map(r => `(${q(r[0])},${q(r[1])},${q(r[2])},${q(r[3])},${q(r[4])},${q(r[5])},${q(r[6])},${r[7]},${q(r[8]||'')})`).join(',\n') + '\non conflict (section,slug) do nothing;\n';
fs.writeFileSync('supabase/002_seed_pages.sql', sql);
console.log(rows.length, 'pages');
