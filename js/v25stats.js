// ============================================================
//  v25：能力值上限、飾品、專屬兵器、真氣
//  ・戰鬥能力六項（武力・靈力・防禦・矯健＝閃避・迅捷＝出手順序・洞察＝會心），刻度 0～999（martial.js）
//  ・經營能力五項內部仍是 0～100，畫面顯示 ×10
//  ・每個人十一項能力的「個人上限」總和依品級：布衣 5000／英才 5250／豪傑 5500／傳說 5750（STAT_X = 5000；少掌櫃算豪傑）
//    不含裝備與被動加成。上限照角色特性分配（STAT_RAW 是比例，載入時換算成剛好等於總和的 STAT_CAP）
//  ・每人一件兵器（所有系別都能裝）＋一件飾品；專屬兵器（WEAPONS[w].only）；飾品可以強制先手／後手
//  ・真氣：Qi.max(id)、Qi.cost(skill)；回氣藥 qipill／qidew／qielixir
//  （載入順序：… honors → v25stats → v25battle → …）
// ============================================================

const STAT_X = 5000;
const STAT_BUDGET = { common: STAT_X, elite: STAT_X + 250, epic: STAT_X + 500, legend: STAT_X + 750 };
const STAT_KEYS = ['wu', 'ling', 'def', 'agi', 'spd', 'per', 'cook', 'charm', 'speed', 'str', 'art'];
const BIZ_KEYS = ['cook', 'charm', 'speed', 'str', 'art'];
//            武   靈   防   矯   迅   洞 ｜ 廚   口   身   體   藝
const STAT_RAW = {
  player:   [560, 460, 460, 400, 420, 360, 600, 700, 600, 560, 380],
  lian:     [260, 300, 280, 300, 320, 340, 960, 620, 600, 520, 500],
  qing:     [800, 380, 480, 720, 800, 600, 150, 300, 480, 400, 140],
  mo:       [200, 500, 220, 280, 300, 560, 380, 960, 600, 380, 620],
  miao:     [300, 640, 360, 420, 420, 400, 420, 560, 480, 640, 360],
  shan:     [700, 150, 900, 250, 300, 400, 400, 300, 300, 800, 150],
  jiu:      [300, 960, 400, 700, 640, 620, 500, 820, 460, 260, 600],
  tie:      [860, 250, 700, 350, 420, 560, 340, 320, 360, 760, 330],
  xuan:     [300, 900, 450, 520, 600, 640, 300, 520, 420, 340, 260],
  jinling:  [220, 360, 260, 340, 360, 420, 990, 560, 640, 420, 680],
  shenyan:  [760, 250, 640, 600, 720, 700, 220, 400, 520, 520, 140],
  ruyan:    [200, 520, 240, 380, 400, 520, 280, 900, 460, 300, 990],
  aishan:   [520, 260, 480, 360, 400, 380, 900, 540, 460, 640, 480],
  baizhi:   [240, 820, 340, 480, 520, 640, 480, 640, 480, 360, 300],
  moyu:     [700, 220, 420, 640, 760, 820, 280, 280, 560, 460, 120],
  aniu:     [560, 120, 700, 260, 340, 280, 260, 340, 420, 960, 200],
  sunpo:    [120, 560, 220, 220, 240, 560, 760, 900, 300, 300, 620],
  hongxiao: [300, 300, 240, 660, 620, 420, 200, 720, 620, 260, 960],
  xiaoqi:   [460, 200, 300, 640, 700, 600, 220, 600, 640, 360, 900],
  qiushui:  [520, 240, 440, 480, 520, 560, 520, 440, 560, 620, 300],
  laohuai:  [360, 300, 520, 180, 200, 420, 460, 560, 260, 820, 280],
  xiefu:    [560, 420, 640, 360, 520, 560, 999, 200, 800, 700, 200],
  yaoguang: [300, 999, 480, 500, 610, 600, 960, 500, 300, 200, 300],
  yan:      [960, 460, 700, 720, 950, 720, 150, 300, 400, 360, 100],
  lubu:     [999, 150, 780, 440, 600, 500,  80, 240, 960, 850, 100],
  haire:    [400, 620, 420, 380, 400, 330, 420, 620, 600, 450, 860],
  mohui:    [480, 600, 400, 380, 380, 300, 300, 860, 800, 400, 600],
  tiangu:   [220, 360, 260, 360, 400, 460, 960, 820, 700, 360, 560],
  hailao:   [900, 200, 860, 420, 520, 600, 380, 440, 460, 880, 200],
  zhongwan: [300, 900, 520, 480, 560, 540, 380, 700, 500, 300, 320],
  guqu:     [250, 700, 380, 500, 500, 420, 280, 780, 600, 340, 999],
};
// 沒列到的人（以後新增的隊友）：照系別給一份平均的比例
const STAT_RAW_SCHOOL = {
  biz:   [300, 300, 300, 300, 350, 400, 800, 700, 600, 450, 400],
  show:  [300, 400, 280, 500, 500, 450, 250, 750, 550, 300, 950],
  fight: [750, 500, 600, 550, 650, 600, 250, 350, 450, 500, 200],
  farm:  [400, 400, 450, 350, 400, 450, 500, 500, 450, 750, 300],
};
const STAT_CAP = {};

const Caps = {
  rarityOf(id) { return id === 'player' ? 'epic' : (typeof MATE_RARITY !== 'undefined' && MATE_RARITY[id]) || 'common'; },
  budget(id) { return STAT_BUDGET[Caps.rarityOf(id)] || STAT_X; },
  // 把比例換算成總和剛好等於品級預算、每項 ≤ 999、以 5 為單位
  build(raw, B) {
    let v = raw.map(x => Math.max(50, x));
    for (let pass = 0; pass < 6; pass++) {
      const fixed = v.map(x => x >= 999), fs = v.reduce((s, x, i) => s + (fixed[i] ? 999 : 0), 0), rest = v.reduce((s, x, i) => s + (fixed[i] ? 0 : x), 0);
      const k = (B - fs) / rest;
      v = v.map((x, i) => fixed[i] ? 999 : Math.min(999, x * k));
    }
    v = v.map(x => x >= 999 ? 999 : Math.round(x / 5) * 5);
    let d = B - v.reduce((s, x) => s + x, 0), guard = 0;
    const order = v.map((x, i) => i).sort((a, b) => v[b] - v[a]);
    while (d !== 0 && guard++ < 4000) {
      for (const i of order) {
        if (d === 0) break;
        const step = Math.sign(d) * Math.min(5, Math.abs(d));
        if (v[i] + step > 999 || v[i] + step < 50) continue;
        v[i] += step; d -= step;
      }
    }
    const o = {}; STAT_KEYS.forEach((k, i) => o[k] = v[i]);
    return o;
  },
  table(id) {
    if (STAT_CAP[id]) return STAT_CAP[id];
    const sc = typeof Skills !== 'undefined' && CHAR_SKILLS[id] ? Skills.school(id) : 'biz';
    return STAT_CAP[id] = Caps.build(STAT_RAW[id] || STAT_RAW_SCHOOL[sc] || STAT_RAW_SCHOOL.biz, Caps.budget(id));
  },
  of(id, k) { const t = Caps.table(id); return t[k] != null ? t[k] : 999; },          // 999 刻度
  attrMax(id, k) { return Caps.of(id, k) / 10; },                                     // 經營能力的內部刻度（0～100）
  sum(id) { const t = Caps.table(id); return STAT_KEYS.reduce((s, k) => s + t[k], 0); },
  disp(v) { return Math.round((v || 0) * 10); },                                      // 經營能力顯示 ×10
  // 經營、戰鬥能力都夾在個人上限內
  clamp(id, g) {
    const c = (g || G).companions[id]; if (!c || !c.attr) return;
    for (const k of BIZ_KEYS) if (c.attr[k] != null) c.attr[k] = Math.min(c.attr[k], Caps.attrMax(id, k));
    if (c.cb && c.cbV === 25) for (const k in CB) if (c.cb[k] != null) c.cb[k] = Math.min(c.cb[k], Caps.of(id, k));
  },
  clampAll(g) { g = g || (typeof G !== 'undefined' ? G : null); if (g && g.companions) for (const id in g.companions) Caps.clamp(id, g); },
  capHTML(id) {
    const t = Caps.table(id), r = typeof RARITY !== 'undefined' && RARITY[Caps.rarityOf(id)];
    const cell = (k) => `<span>${CB[k] || ATTRS[k] || k} <b>${t[k]}</b></span>`;
    return `<div class="cap-box"><b>個人上限${r ? `（${r.name}・總和 ${Caps.sum(id)}）` : ''}</b><div class="cap-row">${STAT_KEYS.slice(0, 6).map(cell).join('')}</div><div class="cap-row">${STAT_KEYS.slice(6).map(cell).join('')}</div><small>不含裝備與被動加成。</small></div>`;
  },
};
for (const id in STAT_RAW) Caps.table(id);

// ---------- 成長都不超過個人上限（各處的 Math.min(100, …) 事後再夾一次） ----------
(function () {
  const wrapAfter = (obj, name, fn) => { const f0 = obj[name]; if (typeof f0 !== 'function') return; obj[name] = function () { const out = f0.apply(this, arguments); try { fn.apply(this, arguments); } catch (e) { } return out; }; };
  wrapAfter(State, 'addCompanion', (g, id) => Caps.clamp(id, g));
  wrapAfter(State, 'applyWork', () => Caps.clampAll());
  wrapAfter(State, 'gainExp', (id) => Caps.clamp(id));
  wrapAfter(State, 'dayStart', () => Caps.clampAll());
  wrapAfter(State, 'advanceDay', () => Caps.clampAll());
  wrapAfter(State, 'migrate', (g) => Caps.clampAll(g));
  if (typeof Cycle !== 'undefined') wrapAfter(Cycle, 'grow', (g, id) => Caps.clamp(id, g));
  // 煉體：改成 999 刻度（一次 +20），到個人上限就不能再煉
  if (typeof PO_SHOP !== 'undefined' && PO_SHOP.body && !PO_SHOP.body._v25) { PO_SHOP.body.gain *= CB_SCALE; PO_SHOP.body.cap = CB_MAX; PO_SHOP.body._v25 = true; }
  if (typeof PoShop !== 'undefined' && PoShop.body) {
    const b0 = PoShop.body;
    PoShop.body = function (cid, k) {
      if (G.companions[cid] && CB[k] && State.cb(cid)[k] >= Caps.of(cid, k)) return `${State.name(cid)}的${CB[k]}已經到個人上限（${Caps.of(cid, k)}）了`;
      return b0.apply(this, arguments);
    };
  }
})();

// ---------- 真氣 ----------
const Qi = {
  max(id) {
    if (typeof G === 'undefined' || !G || !G.companions[id]) return 0;
    const e = Martial.eff999(id), t = Martial.accOf(id);
    return Math.round(30 + Math.max(0, e.ling) * 0.1 + State.lv(id) * 0.5 + ((t && t.qi) || 0));
  },
  // 一招要耗多少真氣：技能可用 s.qi 指定；否則照原本的體力消耗換算
  cost(s) {
    if (!s) return 0;
    if (typeof s.qi === 'number') return s.qi;   // qi: true 是「劍氣必中」的旗標，不是消耗
    if (s.kind && s.kind !== 'active') return 0;
    return Math.max(8, Math.min(40, Math.round((s.cost != null ? s.cost : 5) * 2.5)));
  },
  regen(id) { const t = Martial.accOf(id); return (t && t.qiRegen) || 0; },           // 飾品：每回合回復的真氣
  potions() { return POTION_ORDER.filter(k => POTIONS[k].qi); },
};
// 回氣藥：用 qi 欄位，不設 heal（既有的自動補血只認 salve／pill／elixir）
Object.assign(POTIONS, {
  qipill:   { name: '回氣丹',   qi: 40,  price: 60,  tier: 1, desc: '一人真氣 +40' },
  qidew:    { name: '凝露',     qi: 100, price: 170, tier: 2, desc: '一人真氣 +100' },
  qielixir: { name: '太清玉液', qi: 999, price: 0,   tier: 4, desc: '全隊真氣全滿（買不到；二周目起打倒頭目偶爾掉落）', all: true },
});
for (const k of ['qipill', 'qidew', 'qielixir']) if (!POTION_ORDER.includes(k)) POTION_ORDER.push(k);

// ---------- 專屬兵器（only：只有這個人能裝；數值是 999 刻度） ----------
//  src：aff＝好感到了本人自己拿出來｜shop＝鐵匠鋪（要姜鐵兒在、本人在、過了某個月）｜boss＝頭目第一次倒下｜quest＝專屬支線獎勵（Gear.give）
const ONLY_WEAPONS = {
  wuming:    { name: '無名劍',     kind: '劍', tier: 5, wu: 320, spd: 100, per: 60, only: ['yan'],      src: { aff: 85 },  lore: '劍身無銘。他說，名字留在了很遠的地方。' },
  guanhong:  { name: '貫虹戟',     kind: '戟', tier: 5, wu: 360, def: 60,           only: ['lubu'],     src: { aff: 60 },  lore: '一戟刺出，像把天邊的虹扯了下來。' },
  xuanji:    { name: '璇璣星盤',   kind: '珠', tier: 5, ling: 330, per: 60,         only: ['yaoguang'], src: { aff: 85 },  lore: '盤上二十八宿，夜裡會自己慢慢轉。' },
  jiaowei:   { name: '焦尾琵琶',   kind: '琴', tier: 5, ling: 280, spd: 80,         only: ['guqu'],     src: { aff: 60 },  lore: '琴尾有一段燒焦的痕跡，音色卻清得像水。' },
  wanzhong:  { name: '晚鐘槌',     kind: '錘', tier: 5, ling: 300, def: 80,         only: ['zhongwan'], src: { aff: 60 },  lore: '敲過一萬個黃昏的鐘槌。' },
  qinglan:   { name: '青嵐劍',     kind: '劍', tier: 4, wu: 230, agi: 80, spd: 60,  only: ['qing'],     src: { quest: 1 }, lore: '青嵐一脈的佩劍，出鞘時有山風的聲音。' },
  songfeng:  { name: '松風拂塵',   kind: '扇', tier: 4, ling: 240, spd: 40,         only: ['xuan'],     src: { quest: 1 }, lore: '師父留下的拂塵，塵尾是後山的松針。' },
  jiuwei:    { name: '九尾絨扇',   kind: '扇', tier: 4, ling: 250, agi: 60,         only: ['jiu'],      src: { boss: 'blackfox' }, lore: '扇面是狐尾的絨毛，搧起來有桃花的香氣。' },
  bailian:   { name: '百鍊鎚',     kind: '錘', tier: 4, wu: 260, def: 60,           only: ['tie'],      src: { shop: 6, price: 6000 }, lore: '她替自己打的第一把鎚，打壞了九十九次。' },
  chuanyun:  { name: '穿雲獵弓',   kind: '弓', tier: 4, wu: 200, per: 120,          only: ['moyu'],     src: { shop: 5, price: 5000 }, lore: '弦是山裡老藤搓的，射得穿雲。' },
  zhenlang:  { name: '鎮浪拳套',   kind: '拳', tier: 4, wu: 240, def: 90,           only: ['hailao'],   src: { aff: 60 },  lore: '在浪頭上打出來的拳，拳套上還有鹽。' },
  lianwen:   { name: '蓮紋菜刀',   kind: '刀', tier: 3, wu: 90, per: 90, spd: 40,   only: ['lian'],     src: { aff: 60 },  lore: '家傳的菜刀，刀背刻著一朵蓮花。切菜、防身都用它。' },
  tiechi:    { name: '官府鐵尺',   kind: '棍', tier: 3, wu: 150, def: 60, per: 60,  only: ['shenyan'],  src: { quest: 1 }, lore: '量過無數案子的鐵尺。' },
  zhenyuan:  { name: '鎮遠鏢旗',   kind: '棍', tier: 3, wu: 120, def: 160,          only: ['shan'],     src: { aff: 60 },  lore: '鏢局散了，旗還在。旗桿是實心的鐵。' },
  xuanhu:    { name: '懸壺金針',   kind: '針', tier: 3, ling: 150, per: 90,         only: ['baizhi'],   src: { quest: 1 }, lore: '救人的針，也認得出人身上的死穴。' },
  tiesuan:   { name: '鐵算盤',     kind: '珠', tier: 3, wu: 100, ling: 100, per: 60, only: ['player'],  src: { shop: 4, price: 3500 }, lore: '叔父留在櫃檯下的算盤，珠子是鐵打的，沉得很。' },
};
for (const k in ONLY_WEAPONS) { if (!WEAPONS[k]) { WEAPONS[k] = ONLY_WEAPONS[k]; WEAPONS[k].id = k; WEAPONS[k].unique = true; } }

// ---------- 飾品（每人一件；數值是 999 刻度） ----------
//  order：'first' 絕對先手｜'last' 絕對後手；qi：真氣上限；qiRegen：戰鬥中每回合回復的真氣
const TRINKETS = {
  // 凡品：飾品攤
  copperring: { name: '銅指環',   tier: 1, def: 30, price: 160 },
  redcord:    { name: '紅繩結',   tier: 1, agi: 30, price: 160 },
  windbell:   { name: '風鈴墜',   tier: 1, spd: 30, price: 180 },
  inkbead:    { name: '墨玉珠',   tier: 1, ling: 30, qi: 10, price: 200 },
  tigerclaw:  { name: '虎爪墜',   tier: 1, wu: 30, price: 180 },
  // 良品：飾品攤（三月起）
  jadepei:    { name: '青玉佩',   tier: 2, ling: 40, qi: 30, price: 720 },
  eagleeye:   { name: '鷹眼石',   tier: 2, per: 70, price: 700 },
  lightboots: { name: '輕雲履',   tier: 2, spd: 70, price: 740 },
  softarmor:  { name: '軟蝟甲片', tier: 2, def: 70, price: 700 },
  swallow:    { name: '燕羽釵',   tier: 2, agi: 70, price: 700 },
  // 珍品：夜探、一周目的頭目；先鋒令、殿後鐵牌四月起飾品攤也買得到
  qigourd:    { name: '聚氣葫蘆', tier: 3, qi: 60, qiRegen: 4 },
  wolffang:   { name: '狼牙鍊',   tier: 3, wu: 80, per: 40 },
  heartmirror:{ name: '護心鏡',   tier: 3, def: 110 },
  cloudstep:  { name: '踏雲靴',   tier: 3, spd: 100, agi: 40 },
  vanguard:   { name: '先鋒令',   tier: 3, order: 'first', price: 1800, note: '絕對先手' },
  rearguard:  { name: '殿後鐵牌', tier: 3, order: 'last', def: 80, wu: 40, price: 1800, note: '絕對後手' },
  // 稀世：二周目的隱藏祕境、深層
  icesoul:    { name: '玄冰魄',   tier: 4, ling: 120, qi: 50 },
  thunderseal:{ name: '驚雷印',   tier: 4, order: 'first', per: 60, note: '絕對先手' },
  tortoise:   { name: '玄龜甲',   tier: 4, order: 'last', def: 160, note: '絕對後手' },
  phoenix:    { name: '鳳羽',     tier: 4, agi: 120, spd: 80 },
  // 傳說：三周目的頭目
  taixu:      { name: '太虛環',   tier: 5, ling: 100, qi: 120, qiRegen: 8 },
  heaveneye:  { name: '天眼通',   tier: 5, per: 200 },
  noshadow:   { name: '無影步',   tier: 5, spd: 200, agi: 100 },
  warlord:    { name: '霸王扳指', tier: 5, wu: 180, def: 80 },
};
for (const k in TRINKETS) TRINKETS[k].id = k;
const TRINKET_DROP = { normal: 0.012, elite: 0.09, boss: 0.6 };

const Gear = {
  news: [],
  // —— 飾品 ——
  list() { G.trinkets = G.trinkets || []; return G.trinkets; },
  owned(t) { return Gear.list().filter(x => x === t).length; },
  used(t, except) { return State.joined().filter(id => id !== except && G.companions[id].acc === t).length; },
  free(t, except) { return Gear.owned(t) - Gear.used(t, except); },
  equip(id, t) {
    const c = G.companions[id];
    if (!c || !TRINKETS[t] || Gear.free(t, id) <= 0) return false;
    c.acc = t; return true;
  },
  unequip(id) { const c = G.companions[id]; if (c) delete c.acc; },
  icon(t) { return `<span class="wpn-ic acc wt${t.tier}">${t.order === 'first' ? '先' : t.order === 'last' ? '後' : '飾'}</span>`; },
  statText(t) {
    const p = Object.keys(CB).filter(k => t[k]).map(k => `${CB[k]} ${t[k] > 0 ? '+' : ''}${t[k]}`);
    if (t.qi) p.push(`真氣 +${t.qi}`);
    if (t.qiRegen) p.push(`每回合回氣 ${t.qiRegen}`);
    if (t.order) p.push(t.order === 'first' ? '絕對先手（每回合第一個出手）' : '絕對後手（每回合最後一個出手）');
    return p.join('・');
  },
  // 'first' | 'last' | null
  order(id) { const t = typeof G !== 'undefined' && G && G.companions[id] ? Martial.accOf(id) : null; return (t && t.order) || null; },
  // 發獎勵：kind = 'weapon' | 'trinket'。專屬兵器、已有的專屬兵器不重複給。回傳名稱（沒給成回傳 null）
  give(kind, id, quiet) {
    if (kind === 'weapon') {
      const d = WEAPONS[id]; if (!d) return null;
      if (d.only && Armory.owned(id) > 0) return null;
      Armory.give(id);
      if (!quiet) Gear.news.push({ kind: 'gear', icon: '⚔', title: d.only ? '得到專屬兵器' : '得到兵器', name: d.name, sub: `${Tier.name(d.tier)}・${d.kind}${d.only ? `・${d.only.map(x => COMPANIONS[x] ? State.name(x) : x).join('、')}專用` : ''}`, desc: Armory.statText(d) + (d.lore ? `<br>${d.lore}` : '') });
      return d.name;
    }
    const d = TRINKETS[id]; if (!d) return null;
    Gear.list().push(id);
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('◈', `得到飾品「${d.name}」`);
    if (!quiet && d.tier >= 3) Gear.news.push({ kind: 'gear', icon: '◈', title: '得到飾品', name: d.name, sub: Tier.name(d.tier), desc: Gear.statText(d) });
    return d.name;
  },
  flush() {
    if (!Gear.news.length || typeof document === 'undefined') { Gear.news = []; return; }
    const L = Gear.news; Gear.news = [];
    for (const n of L) { if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show(n); else if (typeof UI !== 'undefined' && UI.toast) UI.toast(`${n.title}「${n.name}」`, 'good'); }
  },
  pick(tier) { const L = Object.values(TRINKETS).filter(t => t.tier === tier); return L.length ? U.pick(L).id : null; },
  // 專屬兵器的來源說明（給列表頁、裝備視窗用）
  srcText(w) {
    const s = (WEAPONS[w] || {}).src || {};
    if (s.aff) return `好感 ${s.aff} 時本人拿出來`;
    if (s.shop) return '鐵匠鋪（姜鐵兒在客棧時）';
    if (s.boss) return '打倒特定頭目';
    if (s.quest) return '完成專屬支線';
    return '';
  },
  // 好感到了：本人把自己的兵器拿出來（每天早上檢查）
  affCheck() {
    for (const w in ONLY_WEAPONS) {
      const d = ONLY_WEAPONS[w], s = d.src || {};
      if (!s.aff || Armory.owned(w) > 0) continue;
      const id = d.only[0], c = G.companions[id];
      if (c && (id === 'player' || c.aff >= s.aff)) { Gear.give('weapon', w); if (!c.weapon) c.weapon = w; }
    }
  },
  onlyShop() {
    if (!G.companions.tie) return [];
    return Object.keys(ONLY_WEAPONS).filter(w => { const d = ONLY_WEAPONS[w], s = d.src || {}; return s.shop && State.month() >= s.shop && G.companions[d.only[0]] && Armory.owned(w) < 1; });
  },
  buyOnly(w) {
    const d = ONLY_WEAPONS[w];
    if (!d || !Gear.onlyShop().includes(w) || G.money < d.src.price) return false;
    G.money -= d.src.price; Gear.give('weapon', w, true);
    return true;
  },
  // 飾品攤：凡品天天有；良品三月起；先鋒令、殿後鐵牌四月起
  shopList() {
    const m = State.month();
    return Object.keys(TRINKETS).filter(t => { const d = TRINKETS[t]; return d.price && (d.tier === 1 || (d.tier === 2 && m >= 3) || (d.tier === 3 && m >= 4)); });
  },
  buy(t) {
    const d = TRINKETS[t];
    if (!d || !d.price || !Gear.shopList().includes(t) || G.money < d.price) return false;
    G.money -= d.price; Gear.give('trinket', t, true);
    return true;
  },
  // 戰鬥勝利：飾品掉落、頭目的專屬兵器
  drop(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || r.arena || !b) return [];
    const out = [], first = b.boss && !G.dungeon.bosses[b.id];
    let t = null;
    if (first) { if (Math.random() < TRINKET_DROP.boss) t = Gear.pick(Armory.bossTier(b.id)); }
    else if (Math.random() < (b.elite ? TRINKET_DROP.elite : TRINKET_DROP.normal)) t = Gear.pick(Armory.tierFor(b.L || 1));
    if (t) { Gear.give('trinket', t, !first); r.gain.trinkets = r.gain.trinkets || []; r.gain.trinkets.push(t); out.push(`飾品「${TRINKETS[t].name}」（${Tier.name(TRINKETS[t].tier)}）`); }
    if (b.boss) for (const w in ONLY_WEAPONS) {
      const d = ONLY_WEAPONS[w];
      if (d.src && d.src.boss === b.id && Armory.owned(w) < 1 && (first || Math.random() < 0.35)) { Gear.give('weapon', w); r.gain.gear = r.gain.gear || []; r.gain.gear.push(w); out.push(`專屬兵器「${d.name}」`); }
    }
    return out;
  },
  // 裝備視窗：兵器＋飾品
  modal(id, tab) {
    const c = G.companions[id]; if (!c) return;
    Gear.tab = tab || Gear.tab || 'weapon';
    const isW = Gear.tab === 'weapon';
    let rows = '';
    if (isW) {
      const kinds = [...new Set(G.gear || [])].filter(w => WEAPONS[w]).sort((a, b) => (Armory.fits(id, b) ? 1 : 0) - (Armory.fits(id, a) ? 1 : 0) || WEAPONS[b].tier - WEAPONS[a].tier);
      rows = kinds.map(w => {
        const d = WEAPONS[w], fr = Armory.free(w, id), on = c.weapon === w, fit = Armory.fits(id, w);
        const others = Armory.used(w, id);
        return `<div class="wpn-row ${on ? 'on' : ''} ${fit ? '' : 'nofit'}">${Armory.icon(d)}<div class="wr-main"><b>${d.name}</b>${Tier.badge(d.tier, d.tier >= INHERIT_TIER)}${d.only ? `<span class="only-tag">${d.only.map(x => State.name(x)).join('、')}專用</span>` : ''}<small>${Armory.statText(d)}${d.only ? '' : `・持有 ${Armory.owned(w)}${others ? `（別人在用 ${others}）` : ''}`}</small></div>${on ? `<button class="btn sm" data-act="wpnOff" data-id="${id}">卸下</button>` : `<button class="btn sm" data-act="wpnSet" data-id="${id}" data-w="${w}" ${fit && fr > 0 ? '' : 'disabled'}>${fit ? '裝備' : '不能用'}</button>`}</div>`;
      }).join('') || '<p class="hint">還沒有兵器。市集的鐵匠鋪買得到；夜探打倒妖物有機會掉落，頭目第一次倒下一定會掉一件。</p>';
    } else {
      const kinds = [...new Set(Gear.list())].filter(t => TRINKETS[t]).sort((a, b) => TRINKETS[b].tier - TRINKETS[a].tier);
      rows = kinds.map(t => {
        const d = TRINKETS[t], fr = Gear.free(t, id), on = c.acc === t, others = Gear.used(t, id);
        return `<div class="wpn-row ${on ? 'on' : ''}">${Gear.icon(d)}<div class="wr-main"><b>${d.name}</b>${Tier.badge(d.tier, d.tier >= INHERIT_TIER)}<small>${Gear.statText(d)}・持有 ${Gear.owned(t)}${others ? `（別人在用 ${others}）` : ''}</small></div>${on ? `<button class="btn sm" data-act="accOff" data-id="${id}">卸下</button>` : `<button class="btn sm" data-act="accSet" data-id="${id}" data-t="${t}" ${fr > 0 ? '' : 'disabled'}>裝備</button>`}</div>`;
      }).join('') || '<p class="hint">還沒有飾品。市集的飾品攤買得到；夜探打倒妖物、頭目也會掉。</p>';
    }
    const main = Martial.mainStat(id);
    UI.modal(`<h2>⚔ ${U.esc(State.name(id))}的裝備</h2>
      <div class="hint gear-head">${Martial.html(id)}主要靠<b>${CB[main]}</b>出手（${main === 'ling' ? '術法' : '武技'}）。裝備加的是戰鬥能力，外出、冒險隊、比武都算，不影響白天顧店。${Martial.mastery(id) > 1 ? `<br>⭐ 兵器專精：兵器的加成 ×${Martial.mastery(id)}。` : ''}</div>
      ${Caps.capHTML(id)}
      <div class="fchips gear-tabs"><button class="fchip ${isW ? 'on' : ''}" data-act="gearTab" data-id="${id}" data-tab="weapon">⚔ 兵器</button><button class="fchip ${isW ? '' : 'on'}" data-act="gearTab" data-id="${id}" data-tab="trinket">◈ 飾品</button></div>
      <div class="wpn-list">${rows}</div>`, [{ text: '關閉' }], { cls: 'wpn-modal' });
  },
};

// ---------- 角色說明（頭像提示用，純文字） ----------
if (typeof Roster !== 'undefined') {
  Roster.tip = function (id) {
    const d = COMPANIONS[id]; if (!d) return '';
    const name = typeof G !== 'undefined' && G && id === 'player' ? G.playerName : d.name;
    const r = Roster.rarity(id) || (id === 'player' ? RARITY.epic : null), sc = typeof Skills !== 'undefined' && CHAR_SKILLS[id] ? SCHOOL_NAME[Skills.school(id)] : '';
    const head = [d.title, r && r.name, sc, MATE_ROLE[id]].filter(Boolean).join('・');
    const bio = d.bio ? (typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(d.bio, 'narr') : d.bio) : '';
    return `${name}｜${head}${bio ? '\n' + bio : ''}`;
  };
}

// ---------- 掉落、每天早上的檢查、周目繼承 ----------
(function () {
  const d0 = Armory.drop;
  Armory.drop = function (b) {
    const extra = Gear.drop(b);                 // 先看（頭目是不是第一次倒下要在 Armory.drop 之前判斷也一樣：bosses 旗標在 win() 後面才設）
    const w = d0.apply(this, arguments);
    return [w, ...extra].filter(Boolean).join('、') || null;
  };
  const ds0 = State.dayStart;
  State.dayStart = function () { const out = ds0.apply(this, arguments); try { Gear.affCheck(); } catch (e) { } return out; };
  // 離開的人把裝備留下
  if (typeof Cycle !== 'undefined') {
    const rec0 = Cycle.recordClear;
    Cycle.recordClear = function () {
      const r = rec0.apply(this, arguments);
      if (r && r.carry) {
        r.carry.trinkets = (G.trinkets || []).filter(t => TRINKETS[t] && TRINKETS[t].tier >= INHERIT_TIER);
        try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { }
      }
      return r;
    };
    const ap0 = Cycle.apply;
    Cycle.apply = function (g, rec) {
      const out = ap0.apply(this, arguments);
      if (g) g.trinkets = ((rec && rec.carry && rec.carry.trinkets) || []).filter(t => TRINKETS[t] && TRINKETS[t].tier >= INHERIT_TIER);
      return out;
    };
  }
  if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'items'); if (it && !/飾品/.test(it.desc)) it.desc = it.desc.replace('兵器', '兵器、飾品'); }
  if (typeof Tier !== 'undefined' && Tier.keptHTML) {
    const kh0 = Tier.keptHTML;
    Tier.keptHTML = function () {
      const h = kh0.call(this);
      const n = (G && G.trinkets || []).filter(t => TRINKETS[t] && TRINKETS[t].tier >= INHERIT_TIER).length;
      return n ? h.replace('會帶到下一輪：', `會帶到下一輪：飾品 ${n} 件・`) : h;
    };
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  const act0 = UI.act;
  UI.act = function (a, ds, el) {
    if (a === 'gearTab') { Gear.modal(ds.id, ds.tab); return; }
    if (a === 'accSet' || a === 'accOff') {
      if (a === 'accSet') { if (!Gear.equip(ds.id, ds.t)) UI.toast('這件飾品沒有空的了', 'bad'); else UI.toast(`${State.name(ds.id)}戴上了「${TRINKETS[ds.t].name}」`, 'good'); }
      else Gear.unequip(ds.id);
      Gear.modal(ds.id, 'trinket');
      if (Game.phase === 'night' && UI.renderNight) UI.renderNight(); else if (UI.renderTabBody) UI.renderTabBody();
      return;
    }
    if (a === 'buyTrinket') {
      if (Gear.buy(ds.id)) { UI.toast(`買下了「${TRINKETS[ds.id].name}」——到夥計卡上的裝備鈕戴上`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    if (a === 'buyOnly') {
      if (Gear.buyOnly(ds.id)) { UI.toast(`姜鐵兒把「${WEAPONS[ds.id].name}」交到你手上`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    if (a === 'wpnOpen') Gear.tab = 'weapon';
    return act0.apply(this, arguments);
  };
  // 市集：飾品攤、姜鐵兒的專屬兵器
  if (UI.tabMarket) {
    const tm0 = UI.tabMarket;
    UI.tabMarket = function () {
      let h = tm0.apply(this, arguments);
      const only = Gear.onlyShop().map(w => {
        const d = WEAPONS[w];
        return `<div class="shop-item">${Armory.icon(d)}<div><b>專屬兵器・${d.name}</b>${Tier.badge(d.tier)}<span class="only-tag">${d.only.map(x => State.name(x)).join('、')}專用</span><small>${Armory.statText(d)}</small></div><button class="btn sm" data-act="buyOnly" data-id="${w}" ${G.money < d.src.price ? 'disabled' : ''}>${d.src.price} 文</button></div>`;
      }).join('');
      if (only) h += `<h3>鐵匠鋪・量身打造<small>姜鐵兒替夥伴打的專屬兵器，只有本人能用</small></h3><div class="shop-list">${only}</div>`;
      const rows = Gear.shopList().map(t => {
        const d = TRINKETS[t];
        return `<div class="shop-item">${Gear.icon(d)}<div><b>飾品・${d.name}</b>${Tier.badge(d.tier)}<small>${Gear.statText(d)}${Gear.owned(t) ? `・持有 ${Gear.owned(t)}` : ''}</small></div><button class="btn sm" data-act="buyTrinket" data-id="${t}" ${G.money < d.price ? 'disabled' : ''}>${d.price} 文</button></div>`;
      }).join('');
      return h + `<h3>飾品攤<small>每個人可以戴一件：加戰鬥能力、真氣，有的能決定出手先後</small></h3><div class="shop-list">${rows}</div>`;
    };
  }
  // 畫面重畫前：能力夾在個人上限內、把新到手的裝備亮出來
  for (const fn of ['renderPrep', 'renderNight', 'tabStaff']) {
    const f0 = UI[fn]; if (typeof f0 !== 'function') continue;
    UI[fn] = function () { Caps.clampAll(); const out = f0.apply(this, arguments); if (fn !== 'tabStaff') Gear.flush(); return out; };
  }
  for (const fn of ['doTrain', 'checkBond']) {
    const f0 = UI[fn]; if (typeof f0 !== 'function') continue;
    UI[fn] = function () { const out = f0.apply(this, arguments); Caps.clampAll(); return out; };
  }
});
