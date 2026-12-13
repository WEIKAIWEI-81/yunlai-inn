// ============================================================
//  v90：蝕歲龍要比司歲強（2026-12-13，說明見 docs/祕境食材與深層新樓層-2026-12-13.md）
//  ・蝕歲龍是第一次假結局之後，取代司歲守在沙漏上的頭目。以前牠沒吃到 v31 的三周目加級，
//    等級（186）反而比司歲（190）低
//  ・等級改成司歲 +6；生命、攻擊、防禦都比司歲高一點；定身抗性也比司歲高
//  ・只改數字，招式、特性（devour）、弱點不動
// ============================================================
const BOSS90 = {
  LV: 6,                                    // 比司歲高幾級
  MUL: { hp: 1.12, atk: 1.06, def: 1.1 },   // 跟司歲比的倍數（只往上調，原本已經比較高的照舊）
  STUN: 0.05,                               // 定身抗性比司歲高多少
};

(function () {
  if (typeof FINAL_ENEMIES === 'undefined') return;
  const S = FINAL_ENEMIES.sisui, D = FINAL_ENEMIES.shisuilong;
  if (!S || !D || D._v90) return;
  D._v90 = true;
  const n = (x) => (Number.isFinite(x) ? x : 1);
  D.L = Math.max(D.L, S.L + BOSS90.LV);
  D.hp = Math.max(n(D.hp), n(S.hp) * BOSS90.MUL.hp);
  D.atk = Math.max(n(D.atk), n(S.atk) * BOSS90.MUL.atk);
  D.def = Math.max(n(D.def), n(S.def) * BOSS90.MUL.def);
  if (Number.isFinite(S.rec)) D.rec = Math.max(n(D.rec), S.rec);
  // 進了 ENEMIES 的是同一個物件（v52boss 的 V52Boss.sync），不用另外改
  if (typeof Res65 !== 'undefined' && Res65.STUN) {
    const s = Res65.STUN.sisui ?? Res65.STUN_BOSS ?? 0.3;
    Res65.STUN.shisuilong = Math.max(Res65.STUN.shisuilong ?? 0, Math.min(0.9, s + BOSS90.STUN));
  }
})();
