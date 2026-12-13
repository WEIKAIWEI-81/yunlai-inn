// ============================================================
//  v97：二三周目的頭目和祕境等級重排、頭目等級不低於同一個祕境的妖物、三周目隱藏王改帶深層新妖物、頭目強弱的最後一層倍率
//  （2026-12-13 完整戰鬥平衡，說明見 docs/完整戰鬥平衡調整-2026-12-13.md）
//  ・二周目：一周目八座祕境的妖物等級改成 86～110，頭目那一層的建議等級 100～107（以前最低只有 66，二周目一開始就是 Lv99）
//  ・三周目：同八座祕境改成 96～113，頭目那一層的建議等級比同一座祕境的隱藏王那一層低 2 級
//    （以前古墓、狐林這些祕境上面幾層的建議等級到 122，反而比後面的隱藏王還高）
//  ・歸墟海眼、鏡淵在三周目：上面幾層的建議等級、妖物、玄溟巨鰲、千悔魘一起往上，同樣排在隱藏王之前
//  ・頭目的等級：那一層建議等級 +4，不超過那一輪的等級上限，也一定不低於同一座祕境的妖物
//    雲海天闕的妖物原本比雷閣舊主高，往下挪到比雷閣舊主低（強度照舊，見 YQ）；司歲、蝕歲龍比碎裂迴廊最深處的回聲高
//  ・三周目十隻隱藏王身邊的小兵和召喚，改成深層到頭目地盤之間新增的妖物（v88、v90）
//  ・TUNE：每隻頭目在每一輪的生命、攻擊倍率，用戰鬥模擬調到「建議等級 ±5 級裡勝率四成以上」（docs/戰鬥平衡-工具）
//  （載入順序：放在 v72boss、v90mon、v90boss 之後，直接改它們的表）
// ============================================================
const LV97 = {
  // 二、三周目，一周目祕境的妖物等級範圍（一周目的等級照比例對應到這個範圍，樓層的建議等級也一樣）
  AREA: {
    quarry: { 2: [86, 103], 3: [96, 110] },
    tomb:   { 2: [88, 101], 3: [98, 108] },
    fox:    { 2: [89, 102], 3: [98, 108] },
    mech:   { 2: [90, 103], 3: [100, 110] },
    sword:  { 2: [93, 104], 3: [102, 111] },
    star:   { 2: [93, 104], 3: [102, 111] },
    hulao:  { 2: [94, 106], 3: [103, 113] },
    xia:    { 2: [95, 107], 3: [104, 113] },
  },
  // 頭目的等級（那一層的建議等級 +4，不超過等級上限）
  BOSS: {
    lavagolem: { 2: 104, 3: 112 }, zombieking: { 2: 105, 3: 112 }, blackfox: { 2: 106, 3: 112 }, colossus: { 2: 107, 3: 114 },
    swordsoul: { 2: 108, 3: 115 }, skywolf: { 2: 108, 3: 115 }, halberdsoul: { 2: 110, 3: 117 }, xiadragon: { 2: 110, 3: 117 },
    guiao: { 3: 148 }, qianhui: { 3: 162 },
  },
  // 三周目：歸墟海眼、鏡淵上面幾層（不含深層）的建議等級和妖物等級往上挪幾級
  C3UP: { guixu: 12, jing: 8 },
  // 劍心魔（二周目「茶約」）：不低於洗劍池那一層的妖物
  YAN: 105,
  // 雲海天闕的妖物：比雷閣舊主至少低這麼多級
  YQ_GAP: 2,
  // 碎裂迴廊最深處的兩隻頭目
  FIN: { sisui: 198, shisuilong: 200 },
  // 三周目隱藏王：開場帶的兩隻、召喚時從裡面挑
  ADDS: {
    emberwyrm: { start: ['veindrake', 'magmacolossus'], call: ['oreghoul', 'veindrake'] },
    ferrylord: { start: ['soullamp', 'letheguard'], call: ['firesteed', 'soullamp'] },
    frostfox: { start: ['snowfox', 'frostmoth'], call: ['icegolem', 'snowfox'] },
    tianshu: { start: ['armillspider', 'goldkite'], call: ['gearvine', 'armillspider'] },
    skyblade: { start: ['abysssword', 'ninesword'], call: ['swordbamboo', 'abysssword'] },
    meteorhound: { start: ['starcarp', 'starsteed'], call: ['starbones', 'starsteed'] },
    wargeneral: { start: ['ghostarmor', 'bonedrum'], call: ['beaconfire', 'ghostarmor'] },
    luanbird: { start: ['jadecrane', 'jadeblossom'], call: ['hazenewt', 'jadecrane'] },
    deepwhale: { start: ['abyssjiao', 'abysscrab'], call: ['bloodcoral', 'abyssjiao'] },
    wuxiang: { start: ['mirrormask', 'shardwraith'], call: ['shadowhound', 'mirrormask'] },
  },
  // 每隻頭目在每一輪的 [生命, 攻擊] 倍率（3 = 三周目以後，也包括最終主線）
  TUNE: {
    bellsoul: { 3: [0.9, 0.9] },
    blackfox: { 3: [1.15, 1.15] },
    colossus: { 2: [0.75, 0.75], 3: [0.95, 0.95] },
    deepwhale: { 3: [1.1, 1.1] },
    emberwyrm: { 3: [0.9, 0.9] },
    ferrylord: { 3: [0.9, 0.9] },
    frostfox: { 3: [0.9, 0.9] },
    guiao: { 2: [0.85, 0.85], 3: [1.05, 1.05] },
    halberdsoul: { 2: [1.1, 1.1], 3: [0.9, 0.9] },
    lavagolem: { 1: [0.55, 0.55], 2: [0.85, 0.85], 3: [0.9, 0.9] },
    luanbird: { 3: [1.1, 1.1] },
    meteorhound: { 3: [0.85, 0.85] },
    qianhui: { 2: [0.8, 0.8], 3: [0.95, 0.95] },
    shaci: { 3: [0.6, 0.6] },
    shalai: { 3: [0.75, 0.75] },
    shazuo: { 3: [0.8, 0.8] },
    shisuilong: { 3: [0.6, 0.6] },
    sisui: { 3: [0.8, 0.8] },
    skyblade: { 3: [0.85, 0.85] },
    skywolf: { 2: [0.9, 0.9], 3: [0.9, 0.9] },
    swordsoul: { 2: [0.85, 0.85], 3: [0.9, 0.9] },
    tianshu: { 3: [0.9, 0.9] },
    wargeneral: { 3: [1.15, 1.15] },
    wuxiang: { 3: [1.05, 1.05] },
    xiadragon: { 1: [1.25, 1.25], 2: [0.9, 0.9] },
    yandemon: { 2: [0.75, 0.75] },
    zombieking: { 1: [1.15, 1.15], 2: [1.1, 1.1], 3: [1.4, 1.4] },
  },
  cyc() { return Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1); },
  // 天闕妖物往下挪了幾級（強度要補回來）
  yqShift: 0,
};

(function () {
  if (typeof Explore === 'undefined' || typeof ENEMIES === 'undefined') return;
  const E = Explore;

  // ---------- 一、二三周目的等級表換掉 v72 的 ----------
  if (typeof LV72 !== 'undefined') {
    for (const a in LV97.AREA) if (LV72.AREA[a]) Object.assign(LV72.AREA[a], LV97.AREA[a]);
    for (const id in LV97.BOSS) LV72.BOSS[id] = Object.assign({}, LV97.BOSS[id]);
    // 等級不再被上限切掉，不用再換成生命、攻擊加成（頭目的強弱改由 TUNE 決定）
    LV72.BONUS = {}; LV72.BOSSB = {};
  }
  if (ENEMIES.yandemon && ENEMIES.yandemon.L < LV97.YAN) ENEMIES.yandemon.L = LV97.YAN;

  // ---------- 二、歸墟海眼、鏡淵在三周目往上 ----------
  const up = (a) => (LV97.cyc() >= 3 ? LV97.C3UP[a] || 0 : 0);
  for (const a in LV97.C3UP) {
    const A = DUNGEONS[a]; if (!A || !A.floors) continue;
    for (const f of A.floors) {
      if (!f || f.c3 || f._lv97) continue;
      let base = f.lv; f._lv97 = true;
      Object.defineProperty(f, 'lv', { get() { return base + up(a); }, set(v) { base = v; }, enumerable: true, configurable: true });
    }
  }
  const lv0 = E.lvSpec;
  E.lvSpec = function (m) {
    m = lv0.apply(this, arguments);
    const r = E.run;
    if (!m || !r || r.arena || !LV97.C3UP[r.areaId] || !ENEMIES[m.id] || ENEMIES[m.id].boss) return m;
    const f = r.area && r.area.floors && r.area.floors[r.fi];
    if ((f && f.c3) || !up(r.areaId)) return m;
    return Object.assign({}, m, { L: (m.L || ENEMIES[m.id].L || 1) + up(r.areaId) });
  };

  // ---------- 三、雲海天闕的妖物低於雷閣舊主 ----------
  const P = (L) => lvPow(L);
  LV97.yq = function () {
    if (typeof YUNQUE === 'undefined' || !YUNQUE || !YUNQUE.floors || !ENEMIES.bellsoul) return;
    const top = ENEMIES.bellsoul.L - LV97.YQ_GAP;
    let max = 0;
    for (const f of YUNQUE.floors) if (f && !f._y97) for (const e of f.enemies || []) if (Array.isArray(e)) max = Math.max(max, e[1]);
    const d = Math.max(LV97.yqShift, max - top);
    if (!(d > 0)) return;
    LV97.yqShift = d;
    for (const f of YUNQUE.floors) {
      if (!f || f._y97) continue;
      f._y97 = d;   // 這一層挪了幾級
      if (f.enemies) f.enemies = f.enemies.map(e => Array.isArray(e) ? [e[0], e[1] - d].concat(e.slice(2)) : e);
    }
  };
  LV97.yq();
  if (typeof Heaven !== 'undefined' && Heaven.sync) {
    const hs0 = Heaven.sync;
    Heaven.sync = function () { const out = hs0.apply(this, arguments); try { LV97.yq(); } catch (e) { } return out; };
  }
  // 挪下來的等級把生命、攻擊、防禦、經驗補回原本的樣子
  LV97.yqFix = function (x, d) {
    if (!x || x._y97 || !(d > 0) || x.boss) return;
    x._y97 = true;
    const L = x.L || 1, p0 = P(L), p1 = P(L + d);
    const kh = (20 + 12 * p1) / (20 + 12 * p0), ka = (4 + 2.2 * p1) / (4 + 2.2 * p0), kd = p1 / p0, ke = (8 + 5 * p1) / (8 + 5 * p0);
    x.hpMax = Math.round(x.hpMax * kh); x.hp = Math.round(x.hp * kh); x.atk *= ka; x.def *= kd; if (x.exp) x.exp = Math.round(x.exp * ke);
  };

  // ---------- 四、司歲、蝕歲龍 ----------
  if (typeof FINAL_ENEMIES !== 'undefined') {
    for (const id in LV97.FIN) { const d = FINAL_ENEMIES[id]; if (d && d.L < LV97.FIN[id]) d.L = LV97.FIN[id]; }
  }

  // ---------- 五、三周目隱藏王的小兵 ----------
  if (typeof BOSS55 !== 'undefined') {
    for (const id in LV97.ADDS) {
      const T = BOSS55.T[id], N = LV97.ADDS[id];
      if (!T || !N.start.every(k => ENEMIES[k]) || !N.call.every(k => ENEMIES[k])) continue;
      T.start = N.start.slice(); T.call = N.call.slice();
    }
  }

  // ---------- 六、頭目的最後一層倍率；天闕妖物補強度 ----------
  const pa0 = E.passiveAuras;
  E.passiveAuras = function (b) {
    try {
      const r = E.run;
      if (b && r && !r.arena && !(b.d && b.d.arena)) {
        if (b.boss && !b._t97) {
          b._t97 = true;
          const k = (LV97.TUNE[b.id] || {})[LV97.cyc()];
          if (k) { b.hp = Math.round(b.hp * k[0]); b.hpMax = Math.round(b.hpMax * k[0]); b.atk *= k[1]; }
        }
        const f = r.areaId === 'yunque' && r.area && r.area.floors && r.area.floors[r.fi];
        if (f && f._y97 > 0 && !b.boss) { LV97.yqFix(b, f._y97); for (const a of b.adds || []) LV97.yqFix(a, f._y97); }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v97boss', e); }
    return pa0.apply(this, arguments);
  };
})();

// 載入完（v39floors 等在 load 時才接上的樓層）再挪一次天闕
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', function () { try { LV97.yq && LV97.yq(); } catch (e) { } });
