// Turns a decoded NorthStarUI profile into frame boxes on a UIParent-sized screen.
// Every default below is copied from the NorthStarUI source (Modules/*): mover
// defaults, sizes and growth rules, so a profile that leaves a frame alone shows
// it where the addon puts it. Saved positions (profile.positions[key] = {x, y})
// are the frame's centre as an offset from the screen centre in UIParent units
// (Core/Layout.lua).

export const RESOLUTIONS = {
  '1080': { label: '1080p', w: 1920, h: 1080 },
  '1440': { label: '1440p', w: 2560, h: 1440 },
  '4k': { label: '4K', w: 3840, h: 2160 },
  uw: { label: 'Ultrawide', w: 3440, h: 1440 },
};

const UF_DEF = { // UnitFrames.lua UF.defaults.units: w, h, power, powerHeight, x, y, text size, cast
  player: [240, 35, 'below', 8, -320, -200, 13, true], target: [240, 35, 'below', 8, 320, -200, 13, true],
  targettarget: [140, 21, 'below', 4, 526, -208, 11, false], focus: [180, 24, 'below', 5, -320, -110, 13, true],
  focustarget: [140, 21, 'none', 4, -136, -110, 11, false], pet: [140, 17, 'below', 4, -370, -242, 11, false],
  boss: [200, 28, 'below', 6, 760, 160, 12, true],
};
const UF_LABEL = { player: 'Player', target: 'Target', targettarget: 'Target of Target', focus: 'Focus', focustarget: 'Focus Target', pet: 'Pet', boss: 'Boss 1-5' };
function ufDefaults(u) {
  const [w, h, power, ph, x, y, tsize, cast] = UF_DEF[u];
  return { enabled: true, width: w, height: h, scale: 100, borderSize: 1, borderSeams: false, powerPosition: power, powerHeight: ph,
    bar: false, barHeight: 16, barPosition: 'below', portraitStyle: 'none', portraitSize: 0,
    castShow: cast, castPosition: 'below', castWidth: 0, castHeight: Math.max(12, tsize + 5), castY: -4, x, y, bossSpacing: 26, bossGrowth: 'DOWN' };
}
const GF_DEF = {
  party: { enabled: true, width: 124, height: 48, spacing: 4, growth: 'DOWN', x: -560, y: 80 },
  raid: { enabled: true, width: 88, height: 42, spacing: 3, groupSpacing: 8, growth: 'DOWN', groupGrowth: 'RIGHT', groupBy: 'GROUP', perColumn: 5, x: -560, y: 80 },
};
const AB_DEF = { // ActionBars.lua barDefaults(on, n, perRow, size, point, x, y)
  bar1: [true, 12, 12, 40, 'BOTTOM', 0, 24], bar2: [true, 12, 12, 40, 'BOTTOM', 0, 68], bar3: [true, 12, 12, 40, 'BOTTOM', 0, 112],
  bar4: [true, 12, 1, 36, 'RIGHT', -8, 0], bar5: [true, 12, 1, 36, 'RIGHT', -48, 0],
  bar6: [false, 12, 12, 36, 'BOTTOM', 0, 156], bar7: [false, 12, 12, 36, 'BOTTOM', 0, 196], bar8: [false, 12, 12, 36, 'BOTTOM', 0, 236],
  pet: [true, 10, 10, 30, 'BOTTOM', -150, 158],
};
const AB_LABEL = { bar1: 'Action Bar 1', bar2: 'Action Bar 2', bar3: 'Action Bar 3', bar4: 'Action Bar 4', bar5: 'Action Bar 5', bar6: 'Action Bar 6', bar7: 'Action Bar 7', bar8: 'Action Bar 8', pet: 'Pet Bar' };
const CDM_DEF = { // CooldownManager.lua icons(w, h, perRow, y)
  essential: { label: 'Essential Cooldowns', width: 42, height: 42, perRow: 8, spacing: 3, x: 0, y: -120 },
  utility: { label: 'Utility Cooldowns', width: 32, height: 32, perRow: 10, spacing: 3, x: 0, y: -162 },
  buffs: { label: 'Buff Icons', width: 34, height: 34, perRow: 8, spacing: 3, x: 0, y: -70 },
  bars: { label: 'Buff Bars', width: 220, height: 22, spacing: 3, x: 260, y: -120, bar: true },
};
const RB_DEF = { health: { label: 'Health Bar', width: 260, height: 20, y: -196 }, power: { label: 'Power Bar', width: 260, height: 10, y: -214 } };
const DB_DEF = { xp: { label: 'Experience bar', enabled: true, y: 6 }, rep: { label: 'Reputation bar', enabled: true, y: 20 }, honor: { label: 'Honor bar', enabled: false, y: 34 } };

function dig(o, path) { let v = o; for (const k of path) { if (v == null || typeof v !== 'object') return undefined; v = v[k]; } return v; }

// Anchor fractions of a WoW point name.
function frac(p) { p = p || 'CENTER'; return [p.includes('LEFT') ? 0 : p.includes('RIGHT') ? 1 : 0.5, p.includes('TOP') ? 1 : p.includes('BOTTOM') ? 0 : 0.5]; }

export function layoutFromProfile(payload, { resKey = '1440', uiScale, client: clientOverride } = {}) {
  const data = payload?.data || {};
  const R = RESOLUTIONS[resKey] || RESOLUTIONS['1440'];
  // The preset's own game version (Retail / WoW Forever) picks the defaults; the string's client is the fallback.
  const client = clientOverride === 'forever' || clientOverride === 'retail' ? clientOverride : (payload?.client === 'forever' ? 'forever' : 'retail');
  const hiddenFlag = key => !!(data.hiddenFrames && data.hiddenFrames[key]);
  const sc = data.core?.scale || {};
  let scale, scaleNote;
  if (sc.mode === 'pixel') { scale = Math.max(0.4, Math.min(768 / R.h, 1.15)); scaleNote = 'pixel perfect'; }
  else if (sc.mode === 'custom' && Number(sc.value) > 0) { scale = Math.max(0.4, Math.min(Number(sc.value), 1.15)); scaleNote = 'set in the profile'; }
  else if (Number(uiScale) > 0) { scale = Number(uiScale); scaleNote = 'from this preset'; }
  else { scale = 1; scaleNote = 'game default'; }
  const H = 768 / scale, W = H * R.w / R.h;
  const pos = data.positions || {};
  const modOn = m => dig(data, ['modules', m, 'enabled']) !== false;
  const set = (m, path, def) => { const v = dig(data, ['modules', m, 'settings', ...path]); return v === undefined ? def : v; };
  const frames = [];
  const place = (key, f, def, k = 1) => { // def: [point, relPoint, x, y] on UIParent, offsets in the frame's units
    const p = pos[key];
    if (p && typeof p[1] === 'number' && typeof p[2] === 'number') { f.cx = p[1]; f.cy = p[2]; f.src = 'saved'; }
    else {
      const [fx, fy] = frac(def[0]), [rx, ry] = frac(def[1] || def[0]);
      f.cx = (rx - 0.5) * W + def[2] * k - (fx - 0.5) * f.w; f.cy = (ry - 0.5) * H + def[3] * k - (fy - 0.5) * f.h; f.src = 'default';
    }
    f.key = key; frames.push(f); return f;
  };

  // Unit frames
  if (modOn('UnitFrames')) {
    const ug = (u, k) => set('UnitFrames', ['units', u, k], ufDefaults(u)[k]);
    const frameH = u => { const b = Math.max(0, Math.floor(ug(u, 'borderSize') ?? 1)); const seam = ug(u, 'borderSeams') && b > 0 ? b : 1; let h = ug(u, 'height') + 2 * b;
      const pp = ug(u, 'powerPosition') || 'below'; if ((pp === 'below' || pp === 'above') && (ug(u, 'powerHeight') || 0) > 0) h += ug(u, 'powerHeight') + seam;
      const bp = ug(u, 'barPosition') || 'below'; if (ug(u, 'bar') && (ug(u, 'barHeight') || 0) > 0 && (bp === 'below' || bp === 'above')) h += ug(u, 'barHeight') + seam;
      return h; };
    const frameW = u => { let w = ug(u, 'width'); if (ug(u, 'portraitStyle') === 'attached') w += ug(u, 'height') + (ug(u, 'portraitSize') || 0); return w; };
    for (const u of ['player', 'target', 'targettarget', 'focus', 'focustarget', 'pet', 'boss']) {
      if (!ug(u, 'enabled')) continue;
      const k = (ug(u, 'scale') || 100) / 100, d = ufDefaults(u);
      const col = ug(u, 'healthColor') === 'custom' ? ug(u, 'customColor') : null;
      let f;
      if (u === 'boss') {
        const h = frameH(u), sp = ug(u, 'bossSpacing') ?? 26;
        f = place('UF_boss', { label: UF_LABEL.boss, group: 'Unit Frames', kind: 'boss', w: frameW(u) * k, h: (h * 5 + sp * 4) * k, unitH: h * k, gap: sp * k, when: 'boss', power: ug(u, 'powerPosition') !== 'none' }, ['CENTER', 'CENTER', d.x, d.y], k);
      } else {
        f = place('UF_' + u, { label: UF_LABEL[u], group: 'Unit Frames', kind: 'unit', unit: u, when: (u === 'player' || u === 'target') ? null : u, w: frameW(u) * k, h: frameH(u) * k, power: ug(u, 'powerPosition') !== 'none' && ug(u, 'powerHeight') > 0 ? ug(u, 'powerHeight') * k : 0, color: col }, ['CENTER', 'CENTER', d.x, d.y], k);
      }
      // Cast bar: attached under/over the frame, or free with its own mover.
      if (ug(u, 'castShow') && (ug(u, 'castHeight') || 0) > 0 && u !== 'boss') {
        const cw = (ug(u, 'castWidth') > 0 ? ug(u, 'castWidth') : frameW(u)) * k, ch = ug(u, 'castHeight') * k, cpos = ug(u, 'castPosition') || 'below';
        const cast = { label: UF_LABEL[u] + ' cast bar', group: 'Unit Frames', kind: 'cast', w: cw, h: ch, when: 'cast', owner: u };
        if (cpos === 'free') {
          const p = pos['UF_' + u + 'Cast'];
          if (p && typeof p[1] === 'number') { cast.cx = p[1]; cast.cy = p[2]; cast.src = 'saved'; }
          else { cast.cx = f.cx; cast.cy = f.cy - f.h / 2 - 40 * k - ch / 2; cast.src = 'default'; }
        } else if (cpos === 'above') { cast.cx = f.cx + (ug(u, 'castX') || 0) * k; cast.cy = f.cy + f.h / 2 - (ug(u, 'castY') ?? -4) * k + ch / 2; cast.src = f.src; }
        else { cast.cx = f.cx + (ug(u, 'castX') || 0) * k; cast.cy = f.cy - f.h / 2 + (ug(u, 'castY') ?? -4) * k - ch / 2; cast.src = f.src; }
        cast.key = 'UF_' + u + 'Cast'; frames.push(cast);
      }
    }
  }

  // Party and raid frames
  if (modOn('GroupFrames')) {
    const kg = (kind, k) => set('GroupFrames', [kind, k], GF_DEF[kind][k]);
    const V = { DOWN: true, UP: true };
    if (kg('party', 'enabled')) {
      const w = kg('party', 'width'), h = kg('party', 'height'), sp = kg('party', 'spacing') || 0, g = kg('party', 'growth') || 'DOWN';
      const vert = !!V[g];
      place('GF_party', { label: 'Party frames', group: 'Group Frames', kind: 'party', w: vert ? w : 5 * w + 4 * sp, h: vert ? 5 * h + 4 * sp : h, cols: vert ? 1 : 5, rows: vert ? 5 : 1, gap: sp, when: 'party' }, ['CENTER', 'CENTER', GF_DEF.party.x, GF_DEF.party.y]);
    }
    if (kg('raid', 'enabled')) {
      const w = kg('raid', 'width'), h = kg('raid', 'height'), sp = kg('raid', 'spacing') || 0, gsp = kg('raid', 'groupSpacing') || 0;
      let g = kg('raid', 'growth') || 'DOWN', gg = kg('raid', 'groupGrowth') || 'RIGHT';
      if (!!V[g] === !!V[gg]) gg = V[g] ? 'RIGHT' : 'DOWN';
      const byGroup = (kg('raid', 'groupBy') || 'GROUP') === 'GROUP';
      const per = byGroup ? 5 : Math.max(1, Math.floor(kg('raid', 'perColumn') || 5)), cols = byGroup ? 8 : Math.ceil(40 / per);
      const alongW = V[g] ? w : per * w + (per - 1) * sp, alongH = V[g] ? per * h + (per - 1) * sp : h;
      const bw = V[gg] ? alongW : cols * alongW + (cols - 1) * gsp, bh = V[gg] ? cols * alongH + (cols - 1) * gsp : alongH;
      place('GF_raid', { label: 'Raid frames', group: 'Group Frames', kind: 'raid', w: bw, h: bh, groups: cols, per, unitVert: !!V[g], groupVert: !!V[gg], uw: w, uh: h, gap: sp, ggap: gsp, when: 'raid' }, ['CENTER', 'CENTER', GF_DEF.raid.x, GF_DEF.raid.y]);
    }
  }

  // Action bars
  if (modOn('ActionBars')) {
    const keys = ['bar1', 'bar2', 'bar3', 'bar4', 'bar5', ...(client === 'retail' ? ['bar6', 'bar7', 'bar8'] : []), 'pet'];
    for (const key of keys) {
      const [on, n0, pr0, sz0, point, x, y] = AB_DEF[key];
      if (!set('ActionBars', ['bars', key, 'enabled'], on)) continue;
      const n = Math.max(1, set('ActionBars', ['bars', key, 'buttons'], n0)), size = set('ActionBars', ['bars', key, 'size'], sz0), sp = set('ActionBars', ['bars', key, 'spacing'], 4);
      const perRow = Math.max(1, Math.min(set('ActionBars', ['bars', key, 'perRow'], pr0), n)), rows = Math.ceil(n / perRow);
      const k = set('ActionBars', ['bars', key, 'scale'], 100) / 100;
      place('AB_' + key, { label: AB_LABEL[key], group: 'Action Bars', kind: 'bar', n, perRow, rows, w: (perRow * size + (perRow - 1) * sp) * k, h: (rows * size + (rows - 1) * sp) * k, gap: sp * k, when: key === 'pet' ? 'pet' : null }, [point, point, x, y], k);
    }
    if (set('ActionBars', ['micro', 'enabled'], true) && set('ActionBars', ['micro', 'mode'], 'show') !== 'hide') { const k = set('ActionBars', ['micro', 'scale'], 100) / 100; place('AB_micro', { label: 'Micro menu', group: 'Action Bars', kind: 'micro', w: (client === 'forever' ? 310 : 240) * k, h: (client === 'forever' ? 74 : 34) * k }, ['BOTTOMRIGHT', 'BOTTOMRIGHT', -8, 44], k); }
    if (set('ActionBars', ['bags', 'enabled'], true) && set('ActionBars', ['bags', 'mode'], 'show') !== 'hide') { const k = set('ActionBars', ['bags', 'scale'], 100) / 100; place('AB_bags', { label: 'Bag bar', group: 'Action Bars', kind: 'bagbar', w: (client === 'forever' ? 314 : 200) * k, h: (client === 'forever' ? 63 : 40) * k }, ['BOTTOMRIGHT', 'BOTTOMRIGHT', -8, 4], k); }
  }

  // Resource bars
  if (modOn('ResourceBars')) for (const key of ['health', 'power']) {
    if (!set('ResourceBars', [key, 'enabled'], true)) continue;
    const d = RB_DEF[key];
    place('RB_' + key, { label: d.label, group: 'Resource Bars', kind: 'rbar', rb: key, w: set('ResourceBars', [key, 'width'], d.width), h: set('ResourceBars', [key, 'height'], d.height) }, [set('ResourceBars', [key, 'point'], 'CENTER'), set('ResourceBars', [key, 'point'], 'CENTER'), set('ResourceBars', [key, 'x'], 0), set('ResourceBars', [key, 'y'], d.y)]);
  }

  // Cooldown Manager (retail only: Blizzard's cooldown viewers)
  if (client === 'retail' && modOn('CooldownManager')) for (const key of ['essential', 'utility', 'buffs', 'bars']) {
    const d = CDM_DEF[key], vg = (k) => set('CooldownManager', [key, k], d[k]);
    if (!set('CooldownManager', [key, 'enabled'], true)) continue;
    let w, h, per = 0;
    if (d.bar) { const n = 3, bh = vg('height'); w = vg('width'); h = n * bh + (n - 1) * (vg('spacing') ?? 3); }
    else { per = Math.max(1, vg('perRow')); w = per * vg('width') + (per - 1) * (vg('spacing') ?? 3); h = vg('height'); }
    place('CDM_' + key, { label: d.label, group: 'Cooldown Manager', kind: d.bar ? 'cdbars' : 'cdicons', per, w, h }, ['CENTER', 'CENTER', vg('x'), vg('y')]);
  }

  // Data bars
  if (modOn('DataBars')) for (const key of ['xp', 'rep', 'honor']) {
    if (key === 'honor' && client !== 'retail') continue;
    const d = DB_DEF[key];
    if (!set('DataBars', ['bars', key, 'enabled'], d.enabled)) continue;
    place('DataBar_' + key, { label: d.label, group: 'Data Bars', kind: 'databar', db: key, w: set('DataBars', ['bars', key, 'width'], 520), h: set('DataBars', ['bars', key, 'height'], 10) }, ['BOTTOM', 'BOTTOM', 0, d.y]);
  }

  // Minimap
  if (modOn('Minimap')) { const s = set('Minimap', ['size'], 200); place('Minimap_Main', { label: 'Minimap', group: 'Minimap', kind: 'minimap', round: set('Minimap', ['shape'], 'square') === 'round', w: s, h: s }, ['TOPRIGHT', 'TOPRIGHT', -24, -24]); }
  // Quest tracker
  if (modOn('QuestTracker') && set('QuestTracker', ['move'], true)) { const k = set('QuestTracker', ['scale'], 1); // QuestTracker.lua WantedHeight: with no height set the tracker reaches down to 40 above the bottom.
    // Its anchor starts 360 tall; a saved centre is kept while the height changes, the default keeps its top.
    const setH = set('QuestTracker', ['height'], 0) || 0;
    const qp = pos['Quest_Tracker']; const saved = qp && typeof qp[1] === 'number';
    // top is the anchor's top as a distance from the bottom of the screen (WoW GetTop).
    const top = saved ? H / 2 + qp[2] + 180 : H - 260 * k;
    const hh = (setH > 0 ? setH : Math.max(150, (top - 40) / k)) * k;
    const qt = { label: 'Quest tracker', group: 'Quests', kind: 'tracker', w: 260 * k, h: hh };
    if (saved) { qt.cx = qp[1]; qt.cy = top - hh / 2 - H / 2; qt.src = 'saved'; qt.key = 'Quest_Tracker'; frames.push(qt); }
    else { qt.cx = W / 2 - 80 - 130 * k; qt.cy = top - hh / 2 - H / 2; qt.src = 'default'; qt.key = 'Quest_Tracker'; frames.push(qt); }
    // North Star QoL hideQuestTracker (on by default, NorthStar/QoL/Toggles.lua) hides ObjectiveTrackerFrame
    // while the guide window shows. A placed North Star guide means that window is part of this layout.
    if (modOn('Guides') && set('Guides', ['move'], true) && pos['NorthStar_Guide']) qt.hidden = 'hidden by North Star while the guide window shows'; }
  // Chat: the game's own spot (Edit Mode preset: BOTTOMLEFT 35, 50) until moved.
  if (modOn('Chat')) place('Chat_Main', { label: 'Chat', group: 'Chat', kind: 'chat', w: set('Chat', ['width'], 440), h: set('Chat', ['height'], 200) }, ['BOTTOMLEFT', 'BOTTOMLEFT', 35, 50]);
  // Damage meter (retail only)
  // Blizzard's damage meter exists on retail and Forever (its toc allows "camelot"); NorthStarUI places it.
  if (modOn('DamageMeter') && set('DamageMeter', ['placeWithUnlock'], true)) place('DamageMeter_Main', { label: 'Damage meter', group: 'Damage Meter', kind: 'meter', w: set('DamageMeter', ['width'], 400), h: set('DamageMeter', ['height'], 200) }, ['BOTTOMLEFT', 'BOTTOMLEFT', 160, 200]);

  // North Star guide window (Guides.lua): the mover is the 340x160 anchor over the window's pinned end.
  if (modOn('Guides') && set('Guides', ['move'], true) && pos['NorthStar_Guide']) {
    place('NorthStar_Guide', { label: 'North Star guide', group: 'Quests', kind: 'guide', w: 340, h: 160 }, ['TOPRIGHT', 'TOPRIGHT', -64, -240]);
  }
  for (const f of frames) {
    if (hiddenFlag(f.key)) f.hidden = 'hidden in the profile';
    f.left = (f.cx - f.w / 2 + W / 2) / W; f.top = (H / 2 - f.cy - f.h / 2) / H; f.fw = f.w / W; f.fh = f.h / H;
    f.offscreen = f.left < -0.001 || f.top < -0.001 || f.left + f.fw > 1.001 || f.top + f.fh > 1.001;
  }
  return { W, H, scale, scaleNote, res: R, client, name: payload?.name, frames };
}
