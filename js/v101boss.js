// ============================================================
//  v101：勝率太高的頭目調強、殭屍王調弱一點（2026-12-14，依 docs/完整測試報告-2026-12-14.md）
//  ・完整測試裡「進得去的第一天勝率就九成以上」的頭目：生命、攻擊、防禦 ×1.1
//    （頭目 × 輪；第三輪那一格也管第四輪以後和最終主線，跟 v97boss 的 TUNE 一樣）
//  ・蝕歲龍這次沒量到，但牠一定要比司歲強，所以跟著司歲一起 ×1.1
//  ・殭屍王：一周目生命、攻擊、防禦 ×0.95；二、三周目不調（也不套上面的 ×1.1）
//  ・生命、攻擊直接乘進 LV97.TUNE；防禦在開打時乘（包 Explore.passiveAuras，每場只乘一次）
//  ・比武不受影響
//  （載入順序：放在 v97boss 之後）
// ============================================================
const BOSS101 = {
  UP: 1.1,
  // 第一天勝率就九成以上的頭目（鍵是 LV97.cyc()：1、2、3）
  LIST: {
    1: ['skywolf'],
    2: ['colossus', 'skywolf', 'yandemon', 'guiao', 'qianhui', 'halberdsoul'],
    3: ['colossus', 'blackfox', 'swordsoul', 'skywolf', 'guiao', 'xiadragon', 'qianhui',
      'frostfox', 'tianshu', 'skyblade', 'meteorhound', 'luanbird', 'deepwhale', 'wargeneral', 'wuxiang', 'bellsoul', 'ferrylord',
      'shazuo', 'shaci', 'shalai', 'sisui', 'shisuilong'],
  },
  // 調弱：{ 頭目: { 輪: 倍率 } }
  DOWN: { zombieking: { 1: 0.95 } },
  // 這隻頭目在這一輪的倍率（生命、攻擊、防禦都用這個）
  k(id, c) {
    const up = (BOSS101.LIST[c] || []).includes(id) ? BOSS101.UP : 1;
    const dn = (BOSS101.DOWN[id] || {})[c];
    return up * (Number.isFinite(dn) ? dn : 1);
  },
};

(function () {
  if (typeof LV97 === 'undefined' || !LV97.TUNE) return;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  // ---------- 生命、攻擊：乘進 TUNE ----------
  const ids = new Set([...Object.values(BOSS101.LIST).flat(), ...Object.keys(BOSS101.DOWN)]);
  for (const id of ids) {
    for (const c of [1, 2, 3]) {
      const k = BOSS101.k(id, c);
      if (k === 1) continue;
      const T = LV97.TUNE[id] || (LV97.TUNE[id] = {});
      const v = T[c] || [1, 1];
      T[c] = [r3(v[0] * k), r3(v[1] * k)];
    }
  }
  // ---------- 防禦：開打時乘 ----------
  if (typeof Explore === 'undefined' || !Explore.passiveAuras) return;
  const pa0 = Explore.passiveAuras;
  Explore.passiveAuras = function (b) {
    try {
      const r = Explore.run;
      if (b && b.boss && !b._d101 && r && !r.arena && !(b.d && b.d.arena)) {
        b._d101 = true;
        const k = BOSS101.k(b.id, LV97.cyc());
        if (k !== 1 && Number.isFinite(b.def)) b.def *= k;
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v101boss', e); }
    return pa0.apply(this, arguments);
  };
})();
