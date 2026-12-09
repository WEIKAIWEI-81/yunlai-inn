// ============================================================
//  v27 難度：第一個頭目（熔岩石魔）大約第 30 天打得贏，其餘一周目的祕境與頭目跟著往前挪
//  做法：把一周目內容的等級整條壓低（越前面壓得越多），二、三周目的深層不動
// ============================================================
const TUNE27 = {
  // [原本的等級, 新的等級]，中間線性內插
  curve: [[1, 1], [58, 31], [63, 37], [78, 46], [84, 52], [94, 66], [109, 105], [120, 120]],
  map(L) {
    const c = TUNE27.curve;
    if (!(L > 1)) return L;
    if (L >= c[c.length - 1][0]) return L;
    for (let i = 1; i < c.length; i++) if (L <= c[i][0]) { const [a, b] = c[i - 1], [x, y] = c[i]; return Math.max(1, Math.round(b + (L - a) * (y - b) / (x - a))); }
    return L;
  },
};
(function () {
  for (const k in ENEMIES) { const e = ENEMIES[k]; if (e && e.L && !e.c3 && !e._L27) { e._L27 = e.L; e.L = TUNE27.map(e.L); } }
  for (const k in DUNGEONS) for (const f of (DUNGEONS[k].floors || [])) if (f.lv && !f.c3 && !f._lv27) {
    f._lv27 = f.lv; f.lv = TUNE27.map(f.lv);
    // 30m：樓層裡指定等級的怪（['id', 等級]）也跟著樓層挪，保持原本和樓層的差距
    f.enemies = (f.enemies || []).map(e => Array.isArray(e) ? [e[0], Math.max(1, f.lv + (e[1] - f._lv27))].concat(e.slice(2)) : e);
  }
})();
