// ============================================================
//  v114：姜鐵兒加入等級、一周目前兩次踢館變簡單一點（2026-12-16）
//  ・姜鐵兒加入時的等級 Lv27 → Lv20（COMPANIONS.tie.lv；已經加入的人不變）
//  ・一周目的料理踢館：第一次（一月，王麻子）、第二次（二月，甜姑）對手實力 ×0.9
//    （包 Duel.power，只看一周目、每月的踢館，特別的對手和御膳房不算）
//  ・一周目的比武：第一次（四月，醉武公）、第二次（五月，辣妹子＋麻三椒）對手的生命、攻擊各 ×0.92
//    （改 ARENA_TUNE[4]、[5] 最上層的 hp／atk；二、三周目各自有 c2／c3，不受影響）
//  ・改完要重跑 docs/v75-比武工具 的比武勝率
// ============================================================
const BAL114 = {
  tieLv: 20,
  duel: { 1: 0.9, 2: 0.9 },             // 一周目料理踢館：月份 → 對手實力倍率
  arena: { 4: 0.92, 5: 0.92 },          // 一周目比武：月份 → 生命、攻擊倍率
};

(function () {
  // —— 姜鐵兒加入等級 ——
  const tie = () => { if (typeof COMPANIONS !== 'undefined' && COMPANIONS.tie) COMPANIONS.tie.lv = BAL114.tieLv; };
  tie();
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(tie, 60));

  // —— 一周目比武：四月、五月 ——
  if (typeof ARENA_TUNE !== 'undefined' && !ARENA_TUNE._v114) {
    ARENA_TUNE._v114 = true;
    for (const m in BAL114.arena) {
      const T = ARENA_TUNE[m]; if (!T) continue;
      const k = BAL114.arena[m];
      T.hp = +((Number.isFinite(T.hp) ? T.hp : 1) * k).toFixed(3);
      T.atk = +((Number.isFinite(T.atk) ? T.atk : 1) * k).toFixed(3);
    }
  }

  // —— 一周目料理踢館：一月、二月 ——
  if (typeof Duel !== 'undefined' && typeof Duel.power === 'function') {
    const p0 = Duel.power;
    Duel.power = function () {
      const P = p0.apply(this, arguments);
      try {
        const k = BAL114.duel[this.m];
        if (k && !this.sp && !this.emperor && this.cycleN() === 1) return P * k;
      } catch (e) { }
      return P;
    };
  }
})();
