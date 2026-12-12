// ============================================================
//  v52：頭目第一次倒下的獎勵，照難度與樓層等級重新排過
//  v53 改：
//  ・兵器、飾品、防具：第一次打倒時七成機會掉「其中一件」（三類隨機挑一類，那一類先挑身上還沒有的）
//    用聚魄寶珠喚回再打倒，每次都有一成二的機會掉一件（以前只有小怪的掉率）
//  ・古玩：每隻頭目第一次倒下都給一件，照頭目的難度隨機挑——前面的頭目多半是便宜的，後面的頭目多半是貴的
//    （以前是每隻固定一件；殭屍王、玄尾妖狐、冥河擺渡人原本在劇情獎勵裡給的古玩也改成這一件）
//  ・丹藥、名聲、魄、劇情道具、菜譜都照舊
//  ・圖鑑的「首次擊敗」照表列出兵器、飾品、防具的階級與古玩
//  （載入順序：放在 v48gear、v52boss 之後；都用包一層的方式接）
// ============================================================

// 掉一件兵器／飾品／防具的機會：第一次打倒、喚回後再打倒
const LOOT52_RATE = { first: 0.7, again: 0.12 };
// 不會從頭目身上掉的古玩（有自己的支線）
const LOOT52_NOCURIO = ['meteor'];

// w 兵器、t 飾品、a 防具的階級（0 = 不掉）；c 舊的專屬古玩（v53 起改成照難度隨機，只留著對照）；p 額外丹藥
const LOOT52 = {
  // 一周目的主線頭目
  lavagolem:   { w: 3, t: 2, a: 2, c: 'crystal' },
  zombieking:  { w: 3, t: 3, a: 3 },
  blackfox:    { w: 3, t: 3, a: 3 },
  swordsoul:   { w: 3, t: 3, a: 3, c: 'swordtassel' },
  skywolf:     { w: 3, t: 3, a: 3, c: 'starplate' },
  colossus:    { w: 4, t: 3, a: 3, c: 'mechbird' },
  // 等級一百上下
  xiadragon:   { w: 4, t: 4, a: 3, c: 'coral' },
  yandemon:    { w: 4, t: 4, a: 3 },
  halberdsoul: { w: 4, t: 4, a: 3 },
  // 二周目的隱藏頭目
  guiao:       { w: 4, t: 4, a: 4, c: 'c52_aoshell' },
  qianhui:     { w: 4, t: 4, a: 4, c: 'c52_regret' },
  // 三周目的隱藏頭目（較好打的）
  tianshu:     { w: 5, t: 5, a: 4, c: 'c52_gear' },
  frostfox:    { w: 5, t: 5, a: 4, c: 'c52_frostpin' },
  meteorhound: { w: 5, t: 5, a: 4, c: 'c52_starstone' },
  wargeneral:  { w: 5, t: 5, a: 4, c: 'c52_tally' },
  emberwyrm:   { w: 5, t: 5, a: 4, c: 'c52_ember' },
  skyblade:    { w: 5, t: 5, a: 4, c: 'c52_blade' },
  luanbird:    { w: 5, t: 5, a: 4, c: 'c52_feather' },
  // 三周目的隱藏頭目（難打的）
  deepwhale:   { w: 5, t: 5, a: 5, c: 'c52_ambergris' },
  wuxiang:     { w: 5, t: 5, a: 5, c: 'c52_mask' },
  ferrylord:   { w: 5, t: 5, a: 5, c: 'c52_lamp' },
  bellsoul:    { w: 5, t: 5, a: 5, c: 'c52_chess' },
  // 最終祕境
  shazuo:      { w: 5, t: 5, a: 5, p: 'xisui' },
  shaci:       { w: 5, t: 5, a: 5, p: 'xisui' },
  shalai:      { w: 5, t: 5, a: 5, p: 'xisui' },
  sisui:       { w: 5, t: 5, a: 5, c: 'c52_ledger', p: 'xisui' },
  shisuilong:  { w: 5, t: 5, a: 5, c: 'c52_scale', p: 'xisui' },
};

// 後期頭目的專屬古玩（只此一件；可以拿去當鋪換錢）
if (typeof CURIOS !== 'undefined') Object.assign(CURIOS, {
  c52_aoshell:   { name: '巨鰲背甲片', value: 2400, unique: true },
  c52_regret:    { name: '千悔鏡片',   value: 2800, unique: true },
  c52_gear:      { name: '天樞齒輪',   value: 3200, unique: true },
  c52_frostpin:  { name: '霜尾冰簪',   value: 3200, unique: true },
  c52_starstone: { name: '天狗星石',   value: 3200, unique: true },
  c52_tally:     { name: '破陣兵符',   value: 3200, unique: true },
  c52_ember:     { name: '地龍燼鱗',   value: 3200, unique: true },
  c52_blade:     { name: '天劍殘鋒',   value: 3200, unique: true },
  c52_feather:   { name: '鸞鳥金羽',   value: 3200, unique: true },
  c52_ambergris: { name: '沉淵龍涎香', value: 4000, unique: true },
  c52_mask:      { name: '無相面具',   value: 4000, unique: true },
  c52_lamp:      { name: '冥河船燈',   value: 4000, unique: true },
  c52_chess:     { name: '雷閣棋子',   value: 4000, unique: true },
  c52_ledger:    { name: '歲簿殘頁',   value: 5000, unique: true },
  c52_scale:     { name: '曆紙龍鱗',   value: 6000, unique: true },
});
// 古玩的小圖：沿用現成的圖形，換顏色
if (typeof ICON38 !== 'undefined') Object.assign(ICON38, {
  'c38:c52_aoshell':   { d: 'shell',   p: ['#4a8a8a', '#24504e', '#c8f0e8'] },
  'c38:c52_regret':    { d: 'mirror',  p: ['#9a7ac8', '#4a3a6a', '#f0e0ff'] },
  'c38:c52_gear':      { d: 'disc',    p: ['#c8a050', '#5a4a2a', '#9ad8ff'] },
  'c38:c52_frostpin':  { d: 'hairpin', p: ['#bfe6ff', '#5a8ac8', '#ffffff'] },
  'c38:c52_starstone': { d: 'crystal', p: ['#8a8ae8', '#3a3a8a', '#fff0a0'] },
  'c38:c52_tally':     { d: 'tally',   p: ['#b07a40', '#4a2a1a', '#e05040'] },
  'c38:c52_ember':     { d: 'ore',     p: ['#c84a2a', '#5a1a14', '#ffb040'] },
  'c38:c52_blade':     { d: 'broken',  p: ['#d8e4f0', '#6a7a8a', '#9ad8ff'] },
  'c38:c52_feather':   { d: 'tail',    p: ['#f0c050', '#d04a3a', '#fff4c0'] },
  'c38:c52_ambergris': { d: 'orb',     p: ['#b8a888', '#6a5a40', '#fff8e0'] },
  'c38:c52_mask':      { d: 'mask',    p: ['#d8dce8', '#5a5e70', '#c080ff'] },
  'c38:c52_lamp':      { d: 'lantern', p: ['#5ab890', '#1c3a30', '#c8ffe0'] },
  'c38:c52_chess':     { d: 'gostone', p: ['#e4e0ff', '#6a60c0', '#ffe040'] },
  'c38:c52_ledger':    { d: 'paper',   p: ['#e8dcb8', '#7a5a30', '#c03030'] },
  'c38:c52_scale':     { d: 'shell',   p: ['#a49870', '#5f573e', '#efe4c2'] },
});

const Loot52 = {
  cat: 'w',        // 目前在挑哪一類：w 兵器、t 飾品、a 防具
  cur: null,       // 正在結算的頭目（第一次倒下，或喚回後再倒下）
  give: null,      // 這一次要掉哪一類（null = 不掉）
  ok(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    return !!(b && b.boss && LOOT52[b.id] && r && !r.arena && G.dungeon && G.dungeon.bosses);
  },
  first(b) { return Loot52.ok(b) && !G.dungeon.bosses[b.id]; },
  // 打倒過的頭目又出現：只有聚魄寶珠喚回的才會（比武場不算）
  again(b) { return Loot52.ok(b) && !!G.dungeon.bosses[b.id]; },
  // 古玩：照頭目的難度挑。越前面的頭目越容易挑到便宜的，越後面的越容易挑到貴的，但每一件都有機會
  // 最終祕境的頭目要等主線打開才放進 ENEMIES，所以也看 FINAL_ENEMIES，難度的尺才不會跟著變
  def(id) { return ENEMIES[id] || (typeof FINAL_ENEMIES !== 'undefined' && FINAL_ENEMIES[id]) || null; },
  lv(id) { return (Loot52.def(id) || {}).L || 1; },
  curioWeights(id) {
    const own = G.curios || [];
    const P = Object.keys(CURIOS).filter(k => !LOOT52_NOCURIO.includes(k) && !(CURIOS[k].unique && own.includes(k)));
    if (!P.length) return [];
    const L = Object.keys(LOOT52).filter(k => Loot52.def(k)).map(Loot52.lv), lo = Math.min(...L), hi = Math.max(...L);
    const d = hi > lo ? Math.max(0, Math.min(1, (Loot52.lv(id) - lo) / (hi - lo))) : 0.5;
    const v = P.map(k => Math.log(Math.max(1, CURIOS[k].value || 1))), vl = Math.min(...v), vh = Math.max(...v);
    return P.map((k, i) => { const r = vh > vl ? (v[i] - vl) / (vh - vl) : 0.5; return [k, Math.exp(-Math.pow((r - d) / 0.2, 2)) + 0.012]; });
  },
  curio(id) { const W = Loot52.curioWeights(id); return W.length ? U.weighted(W) : null; },
  // 這一類、這一階可以掉的東西；先挑還沒有的，再挑只有一件的
  pool(cat, tier) {
    const src = cat === 'w' ? WEAPONS : cat === 't' ? TRINKETS : (typeof ARMORS !== 'undefined' ? ARMORS : {});
    const L = Object.values(src).filter(d => d.tier === tier && !d.only && !d.arenaOnly);
    if (!L.length) return [];
    const own = cat === 'w' ? (G.gear || []) : cat === 't' ? (G.trinkets || []) : (G.armors || []);
    const n = (d) => own.filter(x => x === d.id).length;
    for (const k of [0, 1]) { const M = L.filter(d => n(d) <= k); if (M.length) return M; }
    return L;
  },
  pick(cat, tier) { const L = Loot52.pool(cat, tier); return L.length ? U.pick(L).id : null; },
  // 圖鑑裡「首次擊敗」多出來的幾行（名字裡不放頓號：內容清單用頓號切開）
  lines(id) {
    const T = LOOT52[id]; if (!T) return [];
    const tn = (n) => (typeof Tier !== 'undefined' ? Tier.name(n) : n);
    const out = [];
    const C = [['w', '兵器'], ['t', '飾品'], ['a', '防具']].filter(([k]) => T[k]);
    if (C.length) {
      const same = C.every(([k]) => T[k] === T[C[0][0]]);
      const name = same ? `${tn(T[C[0][0]])}的${C.map(c => c[1]).join('／')}其中一件` : `${C.map(([k, n]) => `${n}（${tn(T[k])}）`).join('／')}其中一件`;
      out.push({ name, rate: '首次擊敗多半會掉，喚回再打倒偶爾會掉' });
    }
    out.push({ name: '隨機古玩一件', rate: '首次擊敗' });
    if (T.p && typeof POTIONS !== 'undefined' && POTIONS[T.p]) out.push({ name: `丹藥「${POTIONS[T.p].name}」`, rate: '首次擊敗' });
    return out;
  },
};

(function () {
  if (typeof Armory === 'undefined' || typeof Gear === 'undefined') return;
  // 階級：照表（第一次倒下走 bossTier，喚回後再倒下走 tierFor）
  const tierNow = () => { const T = Loot52.cur && LOOT52[Loot52.cur]; return T ? T[Loot52.cat] || 0 : 0; };
  const bt0 = Armory.bossTier, tf0 = Armory.tierFor;
  Armory.bossTier = function (id) { const t = Loot52.cur === id ? tierNow() : 0; return t || bt0.apply(this, arguments); };
  Armory.tierFor = function () { return tierNow() || tf0.apply(this, arguments); };
  // 挑哪一件：只有輪到的那一類才挑，先挑沒有的
  const wrapPick = (obj, cat) => {
    if (!obj || !obj.pick) return;
    const p0 = obj.pick;
    obj.pick = function (tier) {
      if (Loot52.cur && Loot52.cat === cat) return Loot52.give === cat ? (Loot52.pick(cat, tier) || p0.apply(this, arguments)) : null;
      return p0.apply(this, arguments);
    };
  };
  wrapPick(Armory, 'w'); wrapPick(Gear, 't'); if (typeof Armor !== 'undefined') wrapPick(Armor, 'a');
  // 飾品、防具：結算時記下現在輪到哪一類
  const wrapDrop = (obj, cat) => {
    if (!obj || !obj.drop) return;
    const d0 = obj.drop;
    obj.drop = function (b) {
      if (!(Loot52.cur && b && b.id === Loot52.cur)) return d0.apply(this, arguments);
      const prev = Loot52.cat; Loot52.cat = cat;
      try { return d0.apply(this, arguments); } finally { Loot52.cat = prev; }
    };
  };
  wrapDrop(Gear, 't'); if (typeof Armor !== 'undefined') wrapDrop(Armor, 'a');
  // 掉率：結算時，輪到的那一類一定掉，其他兩類不掉
  const rates = () => ({ w: typeof WEAPON_DROP !== 'undefined' ? WEAPON_DROP : null, t: typeof TRINKET_DROP !== 'undefined' ? TRINKET_DROP : null, a: typeof ARMOR_DROP !== 'undefined' ? ARMOR_DROP : null });
  // 最外層：先決定掉不掉、掉哪一類，再補上古玩與丹藥
  const a0 = Armory.drop;
  Armory.drop = function (b) {
    const first = Loot52.first(b), again = !first && Loot52.again(b);
    if (!first && !again) return a0.apply(this, arguments);
    const T = LOOT52[b.id], cats = ['w', 't', 'a'].filter(k => T[k]);
    const hit = cats.length && Math.random() < (first ? LOOT52_RATE.first : LOOT52_RATE.again);
    const R = rates(), keep = {};
    Loot52.cur = b.id; Loot52.cat = 'w'; Loot52.give = hit ? U.pick(cats) : null;
    for (const k in R) if (R[k]) { keep[k] = { ...R[k] }; for (const f of ['normal', 'elite', 'boss']) if (f in R[k]) R[k][f] = Loot52.give === k ? 1 : 0; }
    let out;
    try { out = a0.apply(this, arguments); } finally {
      for (const k in keep) Object.assign(R[k], keep[k]);
      Loot52.cur = null; Loot52.cat = 'w'; Loot52.give = null;
    }
    if (!first) return out;
    const more = [];
    const c = Loot52.curio(b.id);
    if (c) { Explore.gCurio(c); more.push(`古玩「${CURIOS[c].name}」`); }
    if (T.p && typeof POTIONS !== 'undefined' && POTIONS[T.p]) { G.potions = G.potions || {}; G.potions[T.p] = (G.potions[T.p] || 0) + 1; more.push(`丹藥「${POTIONS[T.p].name}」`); }
    return [out, ...more].filter(Boolean).join('、') || null;
  };
})();

// 圖鑑：「首次擊敗」列出兵器、飾品、防具的階級和古玩
(function () {
  if (typeof Bestiary === 'undefined' || !Bestiary.dropList) return;
  const l0 = Bestiary.dropList;
  Bestiary.dropList = function (id) {
    let out = l0.apply(this, arguments);
    const add = Loot52.lines(id);
    if (!add.length) return out;
    // 舊的「古玩」那幾行（殭屍王、玄尾妖狐、冥河擺渡人）拿掉，改成一行「隨機古玩一件」
    out = out.filter(x => !(x.k === 'reward' && /^古玩/.test(x.name)));
    const at = out.findIndex(x => x.k === 'reward');
    const rows = add.filter(t => !out.some(x => x.name === t.name)).map(t => ({ k: 'reward', name: t.name, rate: t.rate }));
    out.splice(at < 0 ? out.length : at, 0, ...rows);
    return out;
  };
})();
