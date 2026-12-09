// ============================================================
//  v30m 修正（完整測試後的錯誤修正）
//  ・魄升級：純旗標的被動（辨藥、草木知音等）升級沒有效果 → 不再給升級按鈕
//  ・經營被動的說明：畫面上的能力是 ×10 顯示（例如口才 800），技能說明卻寫內部數字（+6）→ 說明改成 ×10（+60）
//  ・古玩童「隨身飾品 ×1」：不再抽到比武限定的飾品；一周目只到珍品、二周目到稀世
//  ・菜譜來源：雲霧八珍改成「十二月踢館贏過季冬（天下名樓時是御膳房）」
// ============================================================

// ---------- 魄升級：只有數值型的技能才升得了 ----------
if (typeof Soul !== 'undefined') {
  Soul.scalable = function (s) {
    if (!s) return false;
    if (s.kind === 'active') return true;
    if (s.duelCook || s.bizExp) return true;
    const num = (o) => o && Object.keys(o).some(k => typeof o[k] === 'number' || (o[k] && typeof o[k] === 'object'));
    return num(s.biz) || num(s.fx) || num(s.show);
  };
  const cu0 = Soul.canUp;
  Soul.canUp = function (id, s) {
    if (!Soul.scalable(s)) return { ok: false, why: '固定效果，不能升級' };
    return cu0.apply(this, arguments);
  };
  const bt0 = Soul.btn;
  Soul.btn = function (id, s) {
    if (s && !Soul.scalable(s) && typeof G !== 'undefined' && G && Skills.ok(id, s)) return '<small class="sk-max">固定效果</small>';
    return bt0.apply(this, arguments);
  };
}

// ---------- 經營被動的說明：能力數字照畫面 ×10 ----------
(function () {
  // 只改說明裡第一段（「；」之前，講能力的那段）的「+數字」，百分比不動
  const fix = (s) => {
    if (!s || !s.biz || !s.biz.attr || !s.desc || s._desc10) return;
    const i = s.desc.indexOf('；'), head = i < 0 ? s.desc : s.desc.slice(0, i), tail = i < 0 ? '' : s.desc.slice(i);
    const h2 = head.replace(/\+(\d+)(?![\d%])/g, (m, n) => '+' + (Number(n) * 10));
    if (h2 !== head) { s.desc = h2 + tail; s._desc10 = true; }
  };
  if (typeof CHAR_SKILLS !== 'undefined') for (const id in CHAR_SKILLS) for (const s of (CHAR_SKILLS[id].skills || [])) fix(s);
  if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) fix(PLAYER_SKILLS[k]);
})();

// ---------- 古玩童的隨身飾品：排除比武限定，階級看周目 ----------
if (typeof Kid !== 'undefined' && typeof TRINKETS !== 'undefined') {
  const kt0 = Kid.trinkets;
  Kid.trinkets = function (only) {
    const L = kt0.apply(this, arguments);
    if (only) return L;
    const c = (typeof G !== 'undefined' && G && G.cycle) || 1;
    const cap = c >= 3 ? 9 : c === 2 ? 4 : 3;
    return L.filter(k => !TRINKETS[k].arenaOnly && (TRINKETS[k].tier || 1) <= cap);
  };
}

// ---------- 菜譜來源：十二月的對手已換人 ----------
if (typeof Cookbook !== 'undefined') {
  Cookbook.build();
  const st0 = Cookbook.text;
  Cookbook.text = function (rid) {
    const s = Cookbook.src(rid);
    if (s && s.k === 'duel' && s.m === 12) return '12 月踢館贏過季冬（客棧是「天下名樓」時是御膳房）';
    return st0.apply(this, arguments);
  };
}

