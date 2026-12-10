// ============================================================
//  v39 平衡
//  ・周目繼承：銀兩帶一半，加上開店本錢 500 文
//  （載入順序：… → v38icons → v39bal → v39cook → v39shop → v39hint → v39ui）
// ============================================================
const BAL39 = { moneyCarry: typeof process !== 'undefined' && process.env && process.env.MC39 ? +process.env.MC39 : 0.5 };

// ---------- 周目繼承：銀兩三分之一 ----------
(function () {
  const it = INHERIT.find(o => o.id === 'money');
  if (it) it.desc = '上一輪銀兩的一半，加上開店本錢';
  const cut = (rec) => {
    if (!rec || !rec.carry || rec._v39m) return rec;
    return Object.assign({}, rec, { _v39m: true, carry: Object.assign({}, rec.carry, { money: Math.floor(Math.max(0, rec.carry.money || 0) * BAL39.moneyCarry) }) });
  };
  const ap0 = Cycle.apply, sum0 = Cycle.summaryHTML;
  Cycle.apply = function (g, rec) { return ap0.call(this, g, cut(rec)); };
  Cycle.summaryHTML = function (rec) { return sum0.call(this, cut(rec)); };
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
  boss: { blackfox: 68, colossus: 64, swordsoul: 76, skywolf: 76 },
  // 二周目起：一周目祕境的妖物（頭目、深層除外）再往上
  ng: { 2: 20, 3: 30 },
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

// 二周目起：一周目祕境的妖物再往上
(function () {
  if (typeof Explore === 'undefined' || !Explore.encounter) return;
  const en0 = Explore.encounter;
  Explore.encounter = function (spec, opts, loot) {
    const r = Explore.run, c = (typeof G !== 'undefined' && G && G.cycle) || 1;
    const k = c >= 2 && r && !r.arena && LV39.c1areas.includes(r.areaId) ? (LV39.ng[Math.min(3, c)] || 0) : 0;
    const f = r && r.area && r.area.floors && r.area.floors[r.fi];
    if (k && !(f && f.c3)) {
      const up = (m) => (m && ENEMIES[m.id] && !ENEMIES[m.id].boss ? Object.assign({}, m, { L: Math.max(1, (m.L || ENEMIES[m.id].L || 1) + k) }) : m);
      if (typeof spec === 'string') spec = { id: spec };
      spec = up(spec); if (spec.adds) spec.adds = spec.adds.map(up);
      arguments[0] = spec;
    }
    return en0.apply(this, arguments);
  };
})();
