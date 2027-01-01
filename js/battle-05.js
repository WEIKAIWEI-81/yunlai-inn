// 戰鬥第 5 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v39floors、v39bal

;
// ===== [v39floors.js] 祕境補一層，頭目至少在第四層 =====
// ============================================================
//  v39：每個祕境的頭目至少在第 4 層
//  ・只有三層的祕境，在頭目那一層前面補一層：
//    偃師地宮「千機水閘」、孤峰劍冢「洗劍池」、摘星台「天河棧道」、虎牢古關「甕城」、
//    流霞仙島「飛霞瀑」、歸墟海眼「鯨骨迴廊」、鏡淵「回影戲台」、雲海天闕「漏刻長廊」
//  ・每層一隻新妖物（圖鑑、造型、掉落）＋那一帶原本的妖物
//  ・任務提示的「第幾層」跟著改；舊存檔走過頭目那一層的，到過的層數 +1（只做一次）
//  （載入順序：… → v38icons → v39floors → v39bal → …；一周目祕境的等級照 v39bal 的表，這裡補的那層差距是 0）
// ============================================================

// ---------- 新妖物 ----------
Object.assign(ENEMIES, {
  gearspider:  { name: '千足機蛛', spr: 'bug',    L: 54,  tags: ['stone'], def: 1.15, atk: 1.05, pal: { o: '#140c04', a: '#9a7240', b: '#5a4024', c: '#d8b060', e: '#40e8f8', w: '#e8d8b0' } },
  swordcrow:   { name: '斷劍寒鴉', spr: 'bird',   L: 68,  tags: ['beast', 'spirit'], atk: 1.15, hp: 0.85, pal: { o: '#04060a', a: '#2a2e3a', b: '#161a24', c: '#5a6474', e: '#d8ecff', w: '#3e4452', y: '#b8c0cc', h: '#8a6a3a' } },
  starmoth:    { name: '星砂蛾',   spr: 'bat',    L: 68,  tags: ['spirit', 'beast'], hp: 0.9, drop: ['osmanthus', 0.15], pal: { o: '#0a0820', a: '#5a5ab8', b: '#34347a', c: '#f0e080', e: '#1a1040', w: '#ffffff', y: '#c8c0e8' } },
  wardrum:     { name: '催陣鼓魂', spr: 'soldier', L: 84, tags: ['undead'], hp: 1.25, atk: 0.95, pal: { o: '#140606', a: '#8a1e14', b: '#4a2a18', c: '#e0b040', e: '#ff3020', w: '#d8c8a0', h: '#a8d8a0', r: '#c02a1a', y: '#6a4a2a' } },
  xiacarp:     { name: '躍瀑金鯉', spr: 'dog',    L: 86,  tags: ['beast', 'spirit'], atk: 1.1, drop: ['goldcarp', 0.15], pal: { o: '#2a0e08', a: '#f0a030', b: '#c86a18', c: '#ff6a7a', e: '#1a0808', w: '#fff0d0', y: '#ffd870' } },
  deepeel:     { name: '吞舟海鰻', spr: 'lizard', L: 119, tags: ['beast'], atk: 1.1, hp: 1.1, drop: ['dragonkelp', 0.12], pal: { o: '#02060a', a: '#1e3a48', b: '#0e2028', c: '#60f0d0', e: '#fff060', w: '#c8e8f0' } },
  maskshade:   { name: '無面伶影', spr: 'ghost',  L: 132, tags: ['spirit'], def: 1.1, drop: ['jinghua', 0.12], pal: { o: '#0a0610', a: '#f0ecf4', b: '#2a1a3a', c: '#6a3a8a', e: '#3a1a3a', h: '#c8b8d0', r: '#c83a5a', w: '#e8e0f0' } },
  // v245：孤峰劍冢、摘星台多出來的那一層
  irongoat:    { name: '鐵角岩羊', spr: 'dog',    L: 63,  tags: ['beast'], atk: 1.1, hp: 1.05, def: 1.1, drop: ['lamb', 0.3], pal: { o: '#10131c', a: '#c8ccd4', b: '#8b93a2', c: '#5e6676', e: '#ffc040', k: '#6c7688', w: '#f2f5fa', y: '#a8b2c4' } },
  lampdoll:    { name: '掌燈星偶', spr: 'soldier', L: 71, tags: ['stone'], atk: 1.05, hp: 1, def: 1.1, pal: { o: '#0c0a1e', a: '#3a3f84', b: '#262a5e', c: '#8a5040', e: '#ffe890', h: '#eccaa0', k: '#16142e', r: '#e08c70', w: '#fff6d0', y: '#d8b050' } },
  clockturtle: { name: '負漏玄龜', spr: 'golem',  L: 198, tags: ['stone', 'spirit'], c3: true, _v31: true, def: 1.25, hp: 1.1, atk: 0.9, drop: ['cloudtea', 0.15], pal: { o: '#0a0c08', a: '#4a6a5a', b: '#2a3a30', c: '#c89a48', e: '#ffe8a0', w: '#a0d8ff' } },
});
if (typeof C3_ENEMIES !== 'undefined' && !C3_ENEMIES.includes('clockturtle')) C3_ENEMIES.push('clockturtle');
if (typeof BESTIARY_INFO !== 'undefined') Object.assign(BESTIARY_INFO, {
  gearspider: '偃師做來檢修水車的機關蜘蛛，八條腿各帶一把小鉗子。看到不認得的零件，就會把它拆下來。',
  swordcrow: '在劍冢築巢的寒鴉，巢是用劍穗和斷劍片搭的。誰上山，牠們都當成是來搶劍的。',
  starmoth: '追著星光飛的大蛾，翅膀上的粉是碎掉的星砂。撲到誰身上，誰就眼前一片白，使不上力。',
  wardrum: '一面破了皮的戰鼓。鼓聲一響，四周的亡兵就跟著往前衝。鼓邊有一雙手握著鼓槌，手的後面卻沒有身子。',
  xiacarp: '逆著飛霞瀑往上跳的金鯉。傳說跳得上瑤池的那一條會化成蛟，所以誰擋在前面，牠們就撞誰。',
  deepeel: '住在鯨骨裡的大海鰻，身子能把整條迴廊繞一圈。那頭巨鯨的骨頭，就是牠一口一口啃乾淨的。',
  maskshade: '戲台上的影子，戴著一張沒有五官的面具。牠演誰，面具上就會慢慢長出誰的臉。',
  irongoat: '住在孤峰上的岩羊，草不夠吃，就去啃鐵索上的鏽，啃久了，角也長成了鐵的。橋那麼窄，牠走在上面從來不讓路。',
  lampdoll: '星官留下來的木偶，每天晚上提著燈，把殿裡的燈一盞一盞點起來。看到有人走進來，就當成是來偷星星的。',
  clockturtle: '背著一只銅漏壺的老龜，一步一滴，替天闕記著日子。走得雖然慢，日子卻一天也沒有記錯過。',
});
if (typeof ENEMY_STATUS !== 'undefined') Object.assign(ENEMY_STATUS, { starmoth: 'weak', maskshade: 'seal' });

// ---------- 新妖物的造型 ----------
if (typeof MON_FORM !== 'undefined') Object.assign(MON_FORM, { gearspider: 'spider', swordcrow: 'crow', wardrum: 'drum', xiacarp: 'carp', maskshade: 'mask', deepeel: 'eel', starmoth: 'moth', clockturtle: 'clockturtle', irongoat: 'goat245', lampdoll: 'lampdoll245' });
(function () {
  if (typeof MonArt === 'undefined') return;
  const FLY = ['moth', 'mask'], fl0 = Layers.below('MonArt.flying', 'v39floors', MonArt);
  Layers.add('MonArt.flying', 'v39floors', function (id) { return FLY.includes(MonArt.formOf(id)) || fl0.apply(this, arguments); }, MonArt);
  if (typeof Explore !== 'undefined' && Explore.monFlying) { const ef0 = Layers.below('Explore.monFlying', 'v39floors', Explore); Layers.add('Explore.monFlying', 'v39floors', function (id) { return FLY.includes(MonArt.formOf(id)) || ef0.apply(this, arguments); }, Explore); }
})();

// ---------- 新樓層 ----------
const FLOORS39 = {
  // 一周目祕境：等級照 v39bal 的表
  mech: { boss: 'boss_y3', lv: 54, f: { id: 'y2b', name: '千機水閘', nodes: 3,
    desc: '地底的暗河被引進地宮，推動一座三丈高的水車。整座地宮的齒輪，都是從這裡開始轉的。',
    loot: [{ k: 'stone', p: 1, n: [5, 9] }, { k: 'tool', p: 0.08 }, { k: 'curio', id: 'bronze', p: 0.12 }, { k: 'potion', id: 'salve', p: 0.12, n: [1, 1] }],
    enemies: [['gearspider', 54], ['puppet', 52], ['mechbird', 53]], special: {} } },
  sword: { boss: 'boss_j3', lv: 68, f: { id: 'j2b', name: '洗劍池', nodes: 3, ambush: 0.2,
    desc: '半山腰的一方寒潭。當年上山埋劍的人，都先在這裡把劍洗乾淨。潭水冷得發藍，水底沉著一層斷劍。',
    loot: [{ k: 'curio', id: 'sword', p: 0.25 }, { k: 'item', id: 'tea', p: 0.3, n: [1, 1] }, { k: 'money', p: 0.3, n: [40, 100] }, { k: 'potion', id: 'salve', p: 0.12, n: [1, 1] }],
    enemies: [['swordcrow', 68], ['swordslave', 66], ['swordghost', 67]], special: {} } },
  star: { boss: 'boss_x3', lv: 68, f: { id: 'x2b', name: '天河棧道', nodes: 3,
    desc: '從星墜湖往上，一條白玉棧道貼著崖壁盤旋。棧道外頭沒有地，銀河就在腳底下流。',
    loot: [{ k: 'item', id: 'osmanthus', p: 0.25, n: [1, 1] }, { k: 'item', id: 'spring', p: 0.3, n: [1, 1] }, { k: 'curio', id: 'crystal', p: 0.2 }, { k: 'potion', id: 'salve', p: 0.12, n: [1, 1] }],
    enemies: [['starmoth', 68], ['jaderabbit', 65], ['meteorgolem', 66]], special: {} } },
  hulao: { boss: 'boss_h3', lv: 84, f: { id: 'h2b', name: '甕城', nodes: 3, ambush: 0.3,
    desc: '白門樓前的甕城，四面城牆圍得像一口深井。當年衝進來的兵，一個也沒能出去。牆頭上還架著上了弦、一枝箭都沒射出去的弩。',
    loot: [{ k: 'curio', id: 'oldcoin', p: 0.25 }, { k: 'curio', id: 'sword', p: 0.15 }, { k: 'money', p: 0.4, n: [60, 140] }, { k: 'tool', p: 0.08 }, { k: 'potion', id: 'salve', p: 0.15, n: [1, 1] }],
    enemies: [['wardrum', 84], ['banneret', 82], ['oldsoldier', 81]], special: {} } },
  xia: { boss: 'boss_w3', lv: 86, f: { id: 'w2b', name: '飛霞瀑', nodes: 3,
    desc: '蟠桃林的盡頭，一道瀑布從雲上落下來，被晚霞照成了金紅色。石階就鑿在瀑布旁邊，一路通往瑤池。',
    loot: [{ k: 'item', id: 'goldcarp', p: 0.2, n: [1, 1] }, { k: 'item', id: 'cloudtea', p: 0.2, n: [1, 1] }, { k: 'item', id: 'peach', p: 0.4, n: [1, 2] }, { k: 'tool', p: 0.08 }],
    enemies: [['xiacarp', 86], ['xiafox', 84], ['xiacrane', 83]], special: {} } },
  // 二、三周目祕境：等級夾在前後兩層中間
  guixu: { boss: 'boss_gx3', f: { id: 'gx2b', name: '鯨骨迴廊', nodes: 3,
    desc: '一頭不知道死了多少年的巨鯨沉在這裡，肋骨像一道一道的拱門，一路排到燈塔底下。骨縫裡長滿了會發光的海藻。',
    loot: [{ k: 'item', id: 'dragonkelp', p: 0.25, n: [1, 1] }, { k: 'item', id: 'guibei', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'oldcoin', p: 0.2 }, { k: 'tool', p: 0.08 }, { k: 'potion', id: 'pill', p: 0.08, n: [1, 1] }],
    enemies: [['deepeel', 1], ['swirljelly', 0], ['jiaoghost', -1]], special: {} } },
  jing: { boss: 'boss_jy3', f: { id: 'jy2b', name: '回影戲台', nodes: 3,
    desc: '倒影城的盡頭有一座戲台。台上的人影一遍又一遍演著同一齣戲，每一句台詞，都是某個人當年沒說出口的話。',
    loot: [{ k: 'item', id: 'jinghua', p: 0.25, n: [1, 1] }, { k: 'item', id: 'shuiyue', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'scrollart', p: 0.15 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'pill', p: 0.08, n: [1, 1] }],
    enemies: [['maskshade', 1], ['regretwisp', 0], ['shadowblade', -1]], special: {} } },
  yunque: { boss: 'boss_yq3', f: { id: 'yq2b', name: '漏刻長廊', nodes: 3, c3: true,
    desc: '雷閣到望更樓之間，是一條掛滿漏壺的長廊。大半的漏壺早就乾了，壺底結著厚厚的水垢，只剩幾只還在滴水。不知道是誰，每天晚上都會來添水。',
    loot: [{ k: 'item', id: 'cloudtea', p: 0.3, n: [1, 1] }, { k: 'item', id: 'moondew', p: 0.2, n: [1, 1] }, { k: 'money', p: 0.3, n: [200, 400] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }],
    enemies: [['clockturtle', 1], ['skyguard', 0], ['thunderroc', -1]], special: {} } },
};
const INS39 = {};   // 祕境 → 補上那一層的位置（＝原本頭目那一層的位置）
// v245（作者 2027-01-01「劍心崖跟摘星台的前面，再穿插一張圖，讓秘境長度合理」）：第一層和第二層之間再插一層，兩座都變成五層
//   接在 FLOORS39 那一層插好以後；舊存檔走過第二層的，層數往後挪一層（Floors39.fix，只做一次）。圖在 art-10 的 v245floor，路上的事件在 story-12 的 v245floorev
const FLOORS245 = {
  sword: { after: 'j1', f: { id: 'j1b', name: '鐵索寒橋', lv: 63, nodes: 3, ambush: 0.2,
    desc: '兩座山峰中間只拉著四條鐵索，上面鋪著結了霜的木板。鐵索上掛滿了斷劍，風一吹，整座橋叮叮噹噹地響。',
    loot: [{ k: 'curio', id: 'sword', p: 0.2 }, { k: 'item', id: 'lamb', p: 0.25, n: [1, 1] }, { k: 'stone', p: 0.35, n: [3, 6] }, { k: 'money', p: 0.3, n: [30, 90] }, { k: 'potion', id: 'salve', p: 0.12, n: [1, 1] }],
    enemies: [['irongoat', 63], ['swordwisp', 61], ['swordghost', 62]], special: {} } },
  star: { after: 'x1', f: { id: 'x1b', name: '司星廢殿', lv: 71, nodes: 3,
    desc: '古道頂端的一座大殿，屋頂塌了一半，星光直接照在地上。牆上是一格一格的小抽屜，每一格都寫著一顆星星的名字。',
    loot: [{ k: 'item', id: 'tea', p: 0.3, n: [1, 2] }, { k: 'item', id: 'osmanthus', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'inkstone', p: 0.15 }, { k: 'curio', id: 'crystal', p: 0.15 }, { k: 'potion', id: 'salve', p: 0.12, n: [1, 1] }],
    enemies: [['lampdoll', 71], ['starfox', 69], ['jaderabbit', 70]], special: {} } },
};
const INS245 = {};   // 祕境 → 這一層插在第幾個
const Floors39 = {
  floorsOf(area) { return area === 'yunque' ? (typeof YUNQUE !== 'undefined' && YUNQUE ? YUNQUE.floors : null) : (DUNGEONS[area] && DUNGEONS[area].floors); },
  bossIndex(floors, ev) { return floors.findIndex((x) => Object.values(x.special || {}).includes(ev)); },
  // 舊存檔：走過原本頭目那一層的，層數往後挪一層
  fix(g) {
    if (!g || (g._floors39 && g._floors245)) return g;
    const D = g.dungeon, push = (M) => {
      if (D && D.reach) for (const a in M) if ((D.reach[a] || 0) > M[a]) D.reach[a] += 1;
      for (const t of [...(g.teams || []), ...(g.teamPrev || [])]) if (t && M[t.area] != null && t.fi >= M[t.area]) t.fi += 1;
    };
    if (!g._floors39) { const M = {}; for (const a in INS39) M[a] = INS39[a] - (INS245[a] != null ? 1 : 0); push(M); g._floors39 = 1; }   // INS39 記的是兩層都插好以後的位置
    if (!g._floors245) { push(INS245); for (const m of g.tmaps || []) if (m && INS245[m.a] != null && m.f >= INS245[m.a]) m.f += 1; g._floors245 = 1; }   // 藏寶圖也記著第幾層
    return g;
  },
};
(function () {
  const lvs = (f) => (f.enemies || []).map((e) => (Array.isArray(e) ? e[1] : (ENEMIES[e] || {}).L || 0));
  for (const area in FLOORS39) {
    const S = FLOORS39[area], fl = Floors39.floorsOf(area); if (!fl || fl.some((x) => x.id === S.f.id)) continue;
    const i = Floors39.bossIndex(fl, S.boss); if (i < 1) continue;
    const prev = fl[i - 1], boss = fl[i], f = Object.assign({}, S.f);
    f.cost = Math.round(((prev.cost || 0) + (boss.cost || 0)) / 2);
    if (S.lv) f.lv = S.lv;
    else {
      f.lv = Math.round((prev.lv + boss.lv) / 2);
      const p = lvs(prev), b = lvs(boss), base = Math.round(((p.length ? Math.max(...p) : prev.lv) + (b.length ? Math.min(...b) : boss.lv)) / 2);
      f.enemies = f.enemies.map(([id, d]) => [id, base + d]);
      const nid = f.enemies[0][0]; if (ENEMIES[nid]) ENEMIES[nid].L = f.enemies[0][1];
    }
    fl.splice(i, 0, f);
    INS39[area] = i;
  }
  const at245 = {};
  for (const area in FLOORS245) {
    const S = FLOORS245[area], fl = DUNGEONS[area].floors, i = fl.findIndex((x) => x.id === S.after) + 1; if (i < 1 || fl.some((x) => x.id === S.f.id)) continue;
    const f = Object.assign({}, S.f); f.cost = Math.round((fl[i - 1].cost + fl[i].cost) / 2);
    fl.splice(i, 0, f); INS245[area] = i; if (INS39[area] >= i) INS39[area] += 1; at245[DUNGEONS[area].name] = i;
  }
  if (typeof Bestiary !== 'undefined') Bestiary._where = null;
  if (typeof Explore !== 'undefined') Explore._bossFloor = null;

  // ---------- 任務提示：「某祕境」第 N 層 ----------
  const byName = {};
  for (const a in INS39) { const A = a === 'yunque' ? YUNQUE : DUNGEONS[a]; if (A) byName[A.name] = a; }
  const fixText = (s) => (typeof s !== 'string' ? s : s.replace(/「([^」]+)」第 (\d+) 層/g, (m, nm, n) => {
    const a = byName[nm]; if (!a) return m;
    let k = +n - 1; if (k >= INS39[a] - (INS245[a] != null ? 1 : 0)) k++; if (INS245[a] != null && k >= INS245[a]) k++;   // 先補頭目前面那一層，再補 v245 那一層
    return `「${nm}」第 ${k + 1} 層`;
  }));
  if (typeof QUESTS !== 'undefined') for (const q of QUESTS) for (const st of q.steps || []) {
    for (const k of ['text', 'hint']) {
      // v153：寫成 getter 的（主線二玄塵那一步）不在載入時讀，包一層 getter，等玩的時候才算（以前在這裡讀，劇情檔還沒載完會記一筆錯）
      const dsc = Object.getOwnPropertyDescriptor(st, k);
      if (dsc && dsc.get) { Object.defineProperty(st, k, { get() { return fixText(dsc.get.call(this)); }, configurable: true, enumerable: true }); continue; }
      if (typeof st[k] === 'string') st[k] = fixText(st[k]);
      else if (typeof st[k] === 'function') { const f0 = st[k]; st[k] = function () { return fixText(f0.apply(this, arguments)); }; }
    }
  }
  // 九霄樂師：要走到流霞仙島頭目那一層才開始
  if (typeof QUEST !== 'undefined' && QUEST.c3_gq) QUEST.c3_gq.started = () => ((typeof Heaven === 'undefined' || Heaven.n() >= 3) &&
    ((G.dungeon.reach || {}).xia || 0) >= Floors39.bossIndex(DUNGEONS.xia.floors, 'boss_w3') + 1) || !!G.companions.guqu;

  // ---------- 存檔 ----------
  if (typeof State === 'undefined') return;
  const mg0 = Layers.below('State.migrate', 'v39floors', State);
  if (mg0) Layers.add('State.migrate', 'v39floors', function (g) { const out = mg0.apply(this, arguments); try { Floors39.fix(out || g); } catch (e) { Dbg.err(e); } return out; }, State);
  const ng0 = Layers.below('State.newGame', 'v39floors', State);
  if (ng0) Layers.add('State.newGame', 'v39floors', function () { const g = ng0.apply(this, arguments); if (g) g._floors39 = g._floors245 = 1; return g; }, State);
})();

;
// ===== [v39bal.js] 周目帶錢減半、一周目祕境等級表 =====
// ============================================================
//  v39 平衡
//  ・周目繼承：銀兩帶一半，加上開店本錢 500 文（2026-12-14 改成全部帶過去）
//  （載入順序：… → v38icons → v39bal → v39cook → v39shop → v39hint → v39ui）
// ============================================================
const BAL39 = { moneyCarry: typeof process !== 'undefined' && process.env && process.env.MC39 ? +process.env.MC39 : 0.5 };   // 2026-12-14：試過全部繼承，使用者決定改回一半（魄商店另外可以換銀兩，見 v101cash.js）

// ---------- 周目繼承：銀兩（BAL39.moneyCarry 是帶過去的比例） ----------
(function () {
  const it = INHERIT.find(o => o.id === 'money');
  if (it) it.desc = BAL39.moneyCarry >= 1 ? '上一輪的銀兩全部帶過來，加上開店本錢' : '上一輪銀兩的一半，加上開店本錢';
  const cut = (rec) => {
    if (!rec || !rec.carry || rec._v39m) return rec;
    return Object.assign({}, rec, { _v39m: true, carry: Object.assign({}, rec.carry, { money: Math.floor(Math.max(0, rec.carry.money || 0) * BAL39.moneyCarry) }) });
  };
  const sum0 = Layers.below('Cycle.summaryHTML', 'v39bal', Cycle);
  Cycle.onApplyRec(cut, 'v39bal.js');
  Layers.add('Cycle.summaryHTML', 'v39bal', function (rec) { return sum0.call(this, cut(rec)); }, Cycle);
})();

// ---------- 一周目祕境的妖物等級拉開 ----------
// 礦坑 1～37、古墓 18～58、狐林 36～64、地宮 40～60、劍冢／摘星台 58～72、虎牢 68～92、流霞 72～92
// 每層的妖物照原本跟樓層的差距一起挪；頭目跟著墊高，保持比那一帶的妖物強
const LV39 = {
  floors: {
    tomb:  [18, 25, 32, 40, 48, 58],
    fox:   [36, 43, 50, 57, 64],
    mech:  [40, 47, 54, 60],   // v39：每個祕境的頭目至少在第 4 層（v39floors.js 在頭目前面補一層）
    sword: [58, 63, 68, 72],
    star:  [58, 63, 68, 72],
    hulao: [68, 76, 84, 92],
    xia:   [72, 79, 86, 92],
  },
  boss: { blackfox: 68, colossus: 64, swordsoul: 76, skywolf: 76, xiadragon: 96, halberdsoul: 99 },   // 2026-12-18：流霞蛟王 105 → 96、畫戟戰魂 105 → 99（作者決定；一周目上限 99）
  c1areas: ['quarry', 'tomb', 'fox', 'mech', 'sword', 'star', 'hulao', 'xia'],
};
(function () {
  const B = typeof globalThis !== 'undefined' && globalThis.__LV39 ? Object.assign({}, LV39, globalThis.__LV39) : LV39;
  const minL = {};
  for (const area of LV39.c1areas) {
    const A = DUNGEONS[area]; if (!A) continue;
    A.floors.forEach((f, i) => {
      if (!f || f.c3) return;
      const to = B.floors[area] && B.floors[area][i];
      const k = to != null && !f._lv39 ? to - f.lv : 0;
      if (to != null && !f._lv39) { f._lv39 = f.lv; f.lv = to; }
      f.enemies = (f.enemies || []).map(e => {
        const id = Array.isArray(e) ? e[0] : e, d = ENEMIES[id]; if (!d) return e;
        const L = Math.max(1, (Array.isArray(e) ? e[1] : d.L) + k);
        if (!d.boss) minL[id] = Math.min(minL[id] || 999, L);
        return Array.isArray(e) ? [id, L].concat(e.slice(2)) : [id, L];
      });
    });
  }
  for (const id in minL) if (ENEMIES[id] && !ENEMIES[id].c3) ENEMIES[id].L = minL[id];   // 圖鑑上的等級：最早遇得到的那一層
  for (const id in B.boss) if (ENEMIES[id]) ENEMIES[id].L = B.boss[id];
})();

