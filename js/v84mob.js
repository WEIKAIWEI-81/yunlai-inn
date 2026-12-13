// ============================================================
//  v84：一般妖物變強，主要是一周目
//  ・一周目的一般妖物、精英和同夥：生命、攻擊照妖物的等級乘上倍率，等級越低乘得越多
//    （原本前期的妖物特別弱，第一天晚上不吃藥就打得贏地底暗河的地脈蜥王）
//  ・二周目只加表上加成的三成五；v72 已經另外加強過的祕境（二周目的流霞仙島）不再加
//  ・三周目以後不變（一般戰鬥本來就要打七、八回合）
//  ・頭目、頭目的小兵、比武都不在此列
//  ・跟 v56mob 一樣在 passiveAuras（開打前、排出手順序之前）調整，這時還沒有人出手
//  ・量測紀錄：docs/普通怪物難度調整-2026-12-13.md
// ============================================================
const MOB84 = {
  // [妖物等級, 倍率]，中間照比例內插，超過最後一格就用最後一格
  HP:  [[1, 2.0], [20, 1.75], [40, 1.35], [130, 1.35]],
  ATK: [[1, 1.45], [20, 1.35], [40, 1.12], [130, 1.12]],
  CYC: { 1: 1, 2: 0.35 },   // 各周目用表上加成的幾成（沒寫的周目不加）
  at(T, L) {
    L = Number.isFinite(L) ? L : 1;
    if (L <= T[0][0]) return T[0][1];
    for (let i = 1; i < T.length; i++) if (L <= T[i][0]) { const [a, x] = T[i - 1], [b, y] = T[i]; return x + (y - x) * (L - a) / (b - a); }
    return T[T.length - 1][1];
  },
  share(r) {
    const c = Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1);
    const k = MOB84.CYC[c] ?? 0;
    if (!k) return 0;
    // v72 已經替這個祕境加過生命、攻擊的，不再疊
    if (c >= 2 && typeof LV72 !== 'undefined' && LV72.here(r) && (LV72.BONUS[c] || {})[r.areaId]) return 0;
    return k;
  },
  apply(x, k) {
    if (!x || x._m84 || !(k > 0)) return;
    x._m84 = true;
    const h = 1 + (MOB84.at(MOB84.HP, x.L) - 1) * k, a = 1 + (MOB84.at(MOB84.ATK, x.L) - 1) * k;
    x.hpMax = Math.round(x.hpMax * h); x.hp = Math.round(x.hp * h); x.atk *= a;
  },
};
(function () {
  if (typeof Explore === 'undefined' || !Explore.passiveAuras) return;
  const pa0 = Explore.passiveAuras;
  Explore.passiveAuras = function (b) {
    try {
      const r = Explore.run;
      if (b && !b.boss && r && !r.arena && !(b.d && b.d.arena)) {
        const k = MOB84.share(r);
        MOB84.apply(b, k);
        for (const a of b.adds || []) MOB84.apply(a, k);
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v84mob', e); }
    return pa0.apply(this, arguments);
  };
})();
