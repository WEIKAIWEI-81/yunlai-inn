// ============================================================
//  v31：銀兩的去處
//  ・技能升級：除了魄，還要付銀兩（Lv2 400／Lv3 1200／Lv4 3500／Lv5 9000）
//  ・古玩童：除了古玩，每一樣還要另付銀兩
//  ・珍品以上的兵器、飾品、寶物道具漲價（防具的價錢寫在 v31armor）
//  （以前一周目九月起每天淨賺五、六千文，年底存到二十萬，卻沒有東西可買）
// ============================================================
const SOUL_MONEY = [0, 400, 1200, 3500, 9000];   // 從 Lv L 升到 L+1 要付的銀兩（index＝L）
const KID_MONEY_K = 1.2;                         // 古玩童：一般貨另付「古玩價值 ×1.2」文
const KID_MONEY_WANT = 2000;                     // 古玩童：即期（指定古玩）另付
const PRICE31 = { 3: 2.5, 4: 3.5 };              // 珍品 ×2.5、稀世 ×3.5（取整到 50 文）

// ---------- 漲價 ----------
(function () {
  const r50 = (n) => Math.round(n / 50) * 50;
  const up = (o, tier) => { if (o && o.price && !o._p31 && PRICE31[tier]) { o._p31 = o.price; o.price = r50(o.price * PRICE31[tier]); } };
  if (typeof WEAPONS !== 'undefined') for (const k in WEAPONS) { const d = WEAPONS[k]; up(d, d.tier); if (d.src && d.src.price && !d.src._p31 && PRICE31[d.tier]) { d.src._p31 = d.src.price; d.src.price = r50(d.src.price * PRICE31[d.tier]); } }
  if (typeof TRINKETS !== 'undefined') for (const k in TRINKETS) up(TRINKETS[k], TRINKETS[k].tier);
  if (typeof TOOLS !== 'undefined' && typeof Tier !== 'undefined') for (const k in TOOLS) { const t = Tier.tool(k); if (TOOLS[k].price < 9000 && PRICE31[t]) { TOOLS[k].tier = TOOLS[k].tier || t; up(TOOLS[k], t); } }
})();

// ---------- 技能升級要錢 ----------
if (typeof Soul !== 'undefined') {
  Soul.moneyOf = (L) => SOUL_MONEY[L] || 0;
  const cu0 = Soul.canUp;
  Soul.canUp = function (id, s) {
    const q = cu0.apply(this, arguments);
    const L = Soul.lv(id, s.name), m = Soul.moneyOf(L);
    if (q.ok && G.money < m) return { ok: false, why: `銀兩不夠（要 ${m} 文）`, cost: q.cost, money: m };
    return Object.assign(q, { money: m });
  };
  const up0 = Soul.up;
  Soul.up = function (id, name) {
    const s = Skills.list(id).find(x => x.name === name) || (id === 'player' && typeof PLAYER_SKILLS !== 'undefined' ? Object.values(PLAYER_SKILLS).find(x => x.name === name) : null);
    const m = s ? Soul.moneyOf(Soul.lv(id, name)) : 0;
    const L = up0.apply(this, arguments);
    if (L) G.money -= m;
    return L;
  };
  Soul.btn = (function (b0) {
    return function (id, s) {
      const h = b0.apply(this, arguments);
      if (!/sk-up/.test(h)) return h;
      const L = Soul.lv(id, s.name), c = Soul.costOf(L), m = Soul.moneyOf(L), can = Soul.n() >= c && G.money >= m;
      return h.replace(/ (disabled )?title="花 (\d+) 個魄，/, ` ${can ? '' : 'disabled '}title="花 $2 個魄、${m} 文，`).replace(/・(\d+) 魄<\/button>/, `・$1 魄＋${m} 文</button>`);
    };
  })(Soul.btn);
}

// ---------- 古玩童：另付銀兩 ----------
if (typeof Kid !== 'undefined') {
  Kid.money = function (d) { if (!d) return 0; if (d.money != null) return d.money; return d.want ? KID_MONEY_WANT : Math.round((d.cost || 0) * KID_MONEY_K / 50) * 50; };
  const def0 = Kid.def;
  Kid.def = function (o) {
    const d = def0.apply(this, arguments); if (!d) return d;
    const m = Kid.money(d);
    return Object.assign({}, d, { money: m, desc: (d.desc ? d.desc + '・' : '') + `另付 ${m} 文` });
  };
  const tr0 = Kid.trade;
  Kid.trade = function (i) {
    const o = Kid.offers()[i], d = o && Kid.def(o);
    if (!d) return null;
    if (G.money < d.money) return null;
    const out = tr0.apply(this, arguments);
    if (out) G.money -= d.money;
    return out;
  };
}
