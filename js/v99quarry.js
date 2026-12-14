// ============================================================
//  v99：後山礦坑的建議等級改成 1～40，熔岩石魔微加強（只動一周目，2026-12-14）
//  ・五層的建議等級：1、8、19、30、40（以前 1、6、15、23、31）
//  ・每層的妖物跟著往上（QUARRY99.MOB），救姜鐵兒那一戰的赤鱗蜥王跟著地底暗河往上（QUARRY99.STORY）
//  ・熔岩石魔 Lv40（以前 37；v99 先調成 42，v103 照使用者的意思改成 40），開場的小兵跟著頭目變成 Lv34；一周目的強弱倍率改成 QUARRY99.TUNE
//  ・炎魂 Lv37（v99 先調成 40，v103 照使用者的意思改成 37）
//  ・二三周目照舊：二三周目的等級是從一周目的等級照比例換算的（v72 的 LV72.map，v97 換過表）。
//    礦坑的換算先把新的一周目等級換回以前的等級（QUARRY99.back）再算，二三周目的樓層、妖物等級一級都沒變
//  ・圖鑑上的等級（最早遇得到的那一層）跟著新的等級重算
//  （載入順序：放在 index.html 最後，v72boss、v97boss 都已經載入）
// ============================================================
const QUARRY99 = {
  FLOOR: { q1: 1, q2: 8, q3: 19, q4: 30, q5: 40 },
  MOB: {
    q1: { rat: 1, bat: 4 },
    q2: { bat: 6, beetle: 13 },
    q3: { lizard: 19, beetle: 19 },
    q4: { crystalgolem: 30, scorpion: 32, lavalizard: 36, emberling: 37 },   // v103：炎魂 40 → 37
  },
  STORY: { cavelord: 21 },
  BOSS: 40,   // v103：42 → 40
  TUNE: [0.5, 0.5],
  old: {},     // 樓層 id → 以前的一周目建議等級
  inv: [],     // [新的等級, 以前的等級]，照新的等級排好；二三周目換算用
  // 新的一周目等級換回以前的一周目等級（中間照比例內插，超過頭尾就照差距平移）
  back(L) {
    const T = QUARRY99.inv;
    if (!T.length || !Number.isFinite(L)) return L;
    if (L <= T[0][0]) return L - T[0][0] + T[0][1];
    for (let i = 1; i < T.length; i++) {
      const [a, x] = T[i - 1], [b, y] = T[i];
      if (L <= b) return b === a ? y : x + (y - x) * (L - a) / (b - a);
    }
    const [a, x] = T[T.length - 1];
    return x + (L - a);
  },
};

(function () {
  if (typeof DUNGEONS === 'undefined' || typeof ENEMIES === 'undefined' || !DUNGEONS.quarry) return;
  const Q = QUARRY99, A = DUNGEONS.quarry;
  const cyc = () => (typeof LV72 !== 'undefined' ? LV72.cyc() : Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1));
  const pairs = [];

  // ---------- 妖物 ----------
  for (const f of A.floors) {
    const T = f && !f.c3 && Q.MOB[f.id];
    if (!T || f._q99) continue;
    f.enemies = (f.enemies || []).map((e) => {
      const id = Array.isArray(e) ? e[0] : e, d = ENEMIES[id];
      if (!d || d.boss || T[id] == null) return e;
      const L0 = Array.isArray(e) ? e[1] : d.L;
      pairs.push([T[id], L0]);
      return Array.isArray(e) ? [id, T[id]].concat(e.slice(2)) : [id, T[id]];
    });
  }
  for (const id in Q.STORY) if (ENEMIES[id]) { pairs.push([Q.STORY[id], ENEMIES[id].L]); ENEMIES[id].L = Q.STORY[id]; }

  // ---------- 樓層的建議等級 ----------
  // 一周目用新的；二周目以後用以前的一周目等級照 v72 的表換算（不經過下面的 back）
  let map0 = null;
  for (const f of A.floors) {
    if (!f || f.c3 || f._q99 || Q.FLOOR[f.id] == null) continue;
    f._q99 = true;
    const old = f.lv;   // 載入時還沒有存檔，取到的是一周目的等級
    Q.old[f.id] = old;
    Object.defineProperty(f, 'lv', {
      get() { return cyc() < 2 ? Q.FLOOR[f.id] : map0 ? map0.call(LV72, 'quarry', old) : old; },
      set(v) { Q.FLOOR[f.id] = v; },
      enumerable: true, configurable: true,
    });
  }

  // ---------- 二三周目的換算 ----------
  pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  Q.inv = pairs.filter((p, i) => !i || p[0] !== pairs[i - 1][0] || p[1] !== pairs[i - 1][1]);
  if (typeof LV72 !== 'undefined' && LV72.map && !LV72._q99) {
    LV72._q99 = true;
    map0 = LV72.map;
    LV72.map = function (area, L, c) {
      const cc = c != null ? c : LV72.cyc();
      if (area === 'quarry' && cc >= 2) return map0.call(this, area, Q.back(L), cc);
      return map0.apply(this, arguments);
    };
  }

  // ---------- 頭目 ----------
  if (ENEMIES.lavagolem) ENEMIES.lavagolem.L = Q.BOSS;
  if (typeof LV97 !== 'undefined' && LV97.TUNE && LV97.TUNE.lavagolem) LV97.TUNE.lavagolem[1] = Q.TUNE.slice();

  // ---------- 圖鑑上的等級：一周目祕境裡最早遇得到的那一層 ----------
  const ids = new Set();
  for (const k in Q.MOB) for (const id in Q.MOB[k]) ids.add(id);
  const areas = typeof LV39 !== 'undefined' ? LV39.c1areas : ['quarry'];
  for (const id of ids) {
    let m = Infinity;
    for (const a of areas) for (const f of (DUNGEONS[a] && DUNGEONS[a].floors) || []) {
      if (!f || f.c3) continue;
      for (const e of f.enemies || []) if ((Array.isArray(e) ? e[0] : e) === id) m = Math.min(m, Array.isArray(e) ? e[1] : ENEMIES[id].L);
    }
    if (Number.isFinite(m) && ENEMIES[id] && !ENEMIES[id].c3) ENEMIES[id].L = m;
  }
})();
