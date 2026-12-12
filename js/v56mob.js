// ============================================================
//  v56：一般妖物的生命與攻擊隨等級提高
//  （中後期隊伍越來越強，一般妖物原本一兩下就倒；頭目和頭目身邊的小兵不在此列）
//  在 passiveAuras（開打前、排出手順序之前）調整，這時還沒有人出手
// ============================================================
const MOB56 = {
  FROM: 50, SPAN: 70,     // 從 Lv 50 開始，到 Lv 120 封頂
  HP: 0.021, ATK: 0.004,  // 每多一級：生命 +2.1%、攻擊 +0.4%
  mul(L) {
    const x = Math.max(0, Math.min(MOB56.SPAN, (L || 1) - MOB56.FROM));
    return { hp: 1 + MOB56.HP * x, atk: 1 + MOB56.ATK * x };
  },
  apply(x) {
    if (!x || x.mob56) return;
    const m = MOB56.mul(x.L);
    x.hpMax = Math.round(x.hpMax * m.hp); x.hp = Math.round(x.hp * m.hp); x.atk *= m.atk; x.mob56 = true;
  },
};
(function () {
  if (typeof Explore === 'undefined') return;
  const pa0 = Explore.passiveAuras;
  Explore.passiveAuras = function (b) {
    try {
      const r = Explore.run;
      if (b && !b.boss && !b.mob56 && r && !r.arena && !(b.d && b.d.arena)) {
        MOB56.apply(b);
        for (const a of b.adds || []) MOB56.apply(a);
      }
    } catch (e) { }
    return pa0.apply(this, arguments);
  };
})();
