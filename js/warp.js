// 用途：縮地符：傳送到去過的樓層
// ============================================================
//  v17：縮地符——夜間探索出門時，直接傳送到這張地圖去過的樓層
//  取得：行商（每次帶 2 張）、地圖妖物掉落、踢館與包場的獎品
//  v17 平衡：頭目還沒打倒的那一層到不了（傳說夥伴、新頭目的進度不會因此提早）；數量收緊
//  （載入順序：… → abyss → warp → ui → main）
// ============================================================

const WARP = {
  name: '縮地符', price: 400, merchantQty: 2,
  drop: { normal: 0.02, elite: 0.10, boss: 1 },   // 一般妖物 2%、精英 10%、頭目必掉
  prize: { duel: 1, banquet: 1 },                  // 踢館獲勝、包場成功各送 1 張
  short: '出門時直達這張地圖去過的樓層',
  desc: '點燃後縮地成寸：夜間出門時直接到這張地圖去過的任何一層，不必一層層走下去',
};

const Warp = {
  n() { return (typeof G !== 'undefined' && G && G.warp) || 0; },
  give(n = 1) { G.warp = Warp.n() + n; return `${WARP.name}×${n}`; },
  use() {
    if (Warp.n() < 1) return false;
    G.warp--;
    G.stats.warps = (G.stats.warps || 0) + 1;
    return true;
  },
  // 去過、可以傳送的樓層（fi 從 0 算；第 1 層本來就走得到，所以從 1 起）
  floors(areaId) {
    const a = DUNGEONS[areaId];
    if (!a || a.town) return [];
    const n = Math.min(a.floors.length, (G.dungeon.reach || {})[areaId] || 0), L = [];
    for (let i = 1; i < n; i++) L.push(i);
    return L;
  },
  // 能不能用縮地符直接到第 fi+1 層：去過、沿路的封印都解開了、等級夠、手上有符
  check(areaId, fi, party) {
    const a = DUNGEONS[areaId];
    if (!a || a.town || !(fi >= 1) || !a.floors[fi]) return { ok: false, why: '' };
    if (fi + 1 > ((G.dungeon.reach || {})[areaId] || 0)) return { ok: false, why: '還沒去過這一層' };
    for (let i = 0; i < fi; i++) { const f = a.floors[i]; if (f.gate && !G.dungeon.flags[f.gate]) return { ok: false, why: f.gateText || '前方的路被封住了' }; }
    const boss = Warp.bossOf(a.floors[fi]);
    if (boss && !G.dungeon.bosses[boss]) return { ok: false, why: `${ENEMIES[boss].name}的妖氣擾亂了符力，打倒牠之前只能自己走下去` };
    const need = State.floorNeed ? State.floorNeed(a.floors[fi].lv) : a.floors[fi].lv - LV_STEP;
    if (Explore.avgLv({ party: party || ['player'] }) < need) return { ok: false, why: `等級不足：隊伍平均要到 Lv ${need}` };
    if (Warp.n() < 1) return { ok: false, why: `沒有${WARP.name}` };
    return { ok: true };
  },
  // 這一層的頭目（沒有就回傳 null）
  bossOf(f) {
    for (const k in (f && f.special) || {}) { const ev = EX_EVENTS[f.special[k]]; if (ev && ev.boss && ENEMIES[ev.boss]) return ev.boss; }
    return null;
  },
  buy() {
    const it = G.market && G.market.warp;
    if (!it || it.qty <= 0 || G.money < it.price) return false;
    G.money -= it.price; it.qty--;
    Warp.give(1);
    return true;
  },
};

// 行商每次都帶縮地符
(function () {
  const base = Layers.below('State.rollMarket', 'warp', State);
  Layers.add('State.rollMarket', 'warp', function () {
    base.apply(State, arguments);
    const m = G.market;
    if (m && m.merchant) m.warp = { qty: WARP.merchantQty, price: WARP.price };
  }, State);
})();

// 踢館獲勝的獎品（包場的獎品寫在 banquet.js 的結算裡）
for (const c of CHALLENGERS) if (c.reward) c.reward.warp = WARP.prize.duel;
if (typeof EMPEROR !== 'undefined' && EMPEROR.reward) EMPEROR.reward.warp = WARP.prize.duel;
