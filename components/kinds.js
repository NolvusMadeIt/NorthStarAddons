import { img } from '@/lib/config';
export const KINDS = {
  preset: {
    base: '/presets', noun: 'preset', Noun: 'Preset', bucket: 'layout-images',
    groups: [
      { name: 'Game Type', tags: ['Retail', 'Forever'] },
      { name: 'Roles', tags: ['All Roles', 'Tank', 'Healer', 'Ranged DPS', 'Melee DPS'] },
      { name: 'Content', tags: ['Mythic+', 'Raid', 'PvP', 'Roleplay', 'Open World', 'Leveling', 'Solo'] },
      { name: 'Theme', tags: ['Minimal', 'Dark Theme', 'Class Colored', 'Blizzard', 'Fantasy', 'Thematic', 'Compact'] },
      { name: 'Resolution', tags: ['1080p', '1440p', '4K', 'Ultrawide'], auto: true },
    ],
    list: (q, tags, sort, off, mine) => ['gallery_list', { p_q: q, p_tags: tags, p_sort: sort, p_offset: off, p_limit: 24, p_mine: !!mine }],
    get: k => ['gallery_get', { p_key: k }], like: (id, on) => ['gallery_like', { p_id: id, p_on: on }], copy: id => ['gallery_copy', { p_id: id }],
    comments: id => ['gallery_comments', { p_id: id }], addComment: (id, b) => ['gallery_comment_add', { p_id: id, p_body: b }], delComment: id => ['gallery_comment_delete', { p_id: id }],
    report: (id, c, r) => ['gallery_report', { p_layout: id, p_comment: c, p_reason: r }], del: id => ['gallery_delete', { p_id: id }],
    images: r => (r.images || []).map(p => img('layout-images', p)),
    tagsOf: r => [...new Set([r.client === 'forever' ? 'Forever' : 'Retail', ...(r.tags || []).filter(t => t !== 'Retail' && t !== 'Forever')]), ...Object.entries({ '1080': '1080p', '1440': '1440p', '4k': '4K', uw: 'Ultrawide' }).filter(([k]) => r.strings?.[k]).map(([, v]) => v)],
    sample: r => r.is_example,
  },
  guide: {
    base: '/guides', noun: 'guide', Noun: 'Guide', bucket: 'guide-images',
    groups: [
      { name: 'Game', tags: ['Retail', 'Forever'] },
      { name: 'Faction', tags: ['Alliance', 'Horde', 'Both'] },
      { name: 'Category', tags: ['Leveling', 'Gold', 'Professions', 'Reputation', 'Achievements', 'Endgame'] },
    ],
    list: (q, tags, sort, off) => ['guide_list', { p_q: q, p_tags: tags, p_sort: sort, p_offset: off, p_limit: 24 }],
    get: k => ['guide_get', { p_key: k }], like: (id, on) => ['guide_like', { p_id: id, p_on: on }], copy: id => ['guide_copy', { p_id: id }],
    comments: id => ['guide_comments_list', { p_id: id }], addComment: (id, b) => ['guide_comment_add', { p_id: id, p_body: b }], delComment: id => ['guide_comment_delete', { p_id: id }],
    report: (id, c, r) => ['guide_report', { p_guide: id, p_comment: c, p_reason: r }], del: id => ['guide_delete', { p_id: id }],
    images: r => (r.images || []).map(p => img('guide-images', p)),
    tagsOf: r => [r.client === 'forever' ? 'Forever' : 'Retail', r.faction, r.category, r.zone, r.level_min ? `Lv ${r.level_min}${r.level_max ? '–' + r.level_max : '+'}` : ''].filter(Boolean),
    sample: r => r.is_sample,
  },
};
