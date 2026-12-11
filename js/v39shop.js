// ============================================================
//  v39 商店
//  ・鐵匠鋪（兵器）、飾品攤、防具鋪：每天各進 4 件貨，抽到什麼賣什麼；買走就沒了
//    凡品最常見，良品次之；每家每天 5% 機會有一件珍品（四月起）；稀世不在這三家賣
//    兵器的良品以上要姜鐵兒在才打得出來（跟以前一樣）
//  ・行商（每月四日、八日、節慶）偶爾帶一件稀世的兵器、飾品或防具（一周目六月起）
//    古玩童的即期好貨本來就有稀世兵器
//  ・本來只會掉落的珍品、稀世裝備有了售價
//  ・隕鐵菜刀：傳說 → 珍品，能力往下調（第一個月就拿得到）
//  （載入順序：… → v39cook → v39shop → v39hint → v39ui）
// ============================================================
const SHOP39 = {
  n: 4,
  maxTier: 3,                               // 每天的店只賣到珍品
  weight: { 1: 10, 2: 7 },
  rareP: 0.05,                              // 每家店每天有珍品的機率（最多一件）
  month: { 1: 1, 2: 2, 3: 4, 4: 6 },        // 一周目：幾月起會進這個階級的貨（4：行商）
  monthNG: { 1: 1, 2: 1, 3: 2, 4: 3 },      // 二周目起
  merchantP: 0.4,                           // 行商帶稀世裝備的機率
  price: { weapon: { 3: 4200, 4: 14000 }, trinket: { 3: 4500, 4: 15000 }, armor: { 3: 6000, 4: 18000 } },
};

// ---------- 隕鐵菜刀 ----------
if (typeof TOOLS !== 'undefined' && TOOLS.meteorknife) {
  Object.assign(TOOLS.meteorknife, { tier: 3, attr: { cook: 5 }, quality: 4, speed: 0.10, desc: '廚藝 +50、品質 +4、速度 +10%' });
}

const Shop39 = {
  defs: { weapon: () => WEAPONS, trinket: () => TRINKETS, armor: () => (typeof ARMORS !== 'undefined' ? ARMORS : {}) },
  // 能進貨的：不是專屬、珍品以下
  pool(kind) {
    const D = Shop39.defs[kind](), c = (G && G.cycle) || 1, m = State.month();
    const M = c >= 2 ? SHOP39.monthNG : SHOP39.month;
    return Object.keys(D).filter(id => {
      const d = D[id];
      if (!d || d.only || d.unique || d.sig || d.arenaOnly || d.curioOnly || !d.tier || d.tier > SHOP39.maxTier || !d.price) return false;
      if (m < (M[d.tier] || 99)) return false;
      if (kind === 'weapon' && d.tier >= 2 && !(G.companions && G.companions.tie)) return false;
      return true;
    });
  },
  draw(kind) {
    const D = Shop39.defs[kind](), L = Shop39.pool(kind), out = [];
    const top = L.filter(id => D[id].tier === SHOP39.maxTier);
    if (top.length && Math.random() < SHOP39.rareP) out.push(U.pick(top));
    const bag = L.filter(id => D[id].tier < SHOP39.maxTier).map(id => [id, SHOP39.weight[D[id].tier] || 1]);
    while (out.length < SHOP39.n && bag.length) {
      const id = U.weighted(bag); out.push(id);
      bag.splice(bag.findIndex(x => x[0] === id), 1);
    }
    return out.sort((a, b) => D[a].tier - D[b].tier || D[a].price - D[b].price);
  },
  today() {
    const s = G.shop39;
    if (!s || s.d !== G.day || s.c !== (G.cycle || 1)) {
      G.shop39 = { d: G.day, c: G.cycle || 1, weapon: Shop39.draw('weapon'), trinket: Shop39.draw('trinket'), armor: Shop39.draw('armor'), sold: [] };
    }
    return G.shop39;
  },
  list(kind) { const s = Shop39.today(); return (s[kind] || []).filter(id => !s.sold.includes(kind + ':' + id)); },
  sold(kind, id) { const s = Shop39.today(); if (!s.sold.includes(kind + ':' + id)) s.sold.push(kind + ':' + id); },
  KIND_NAME: { weapon: '兵器', trinket: '飾品', armor: '防具' },
  // 行商的稀世裝備
  rare(kind) { const D = Shop39.defs[kind](); return Object.keys(D).filter(id => { const d = D[id]; return d && d.tier === 4 && !d.only && !d.unique && !d.sig && !d.arenaOnly && !d.curioOnly && d.price; }); },
  rollMerchant(m) {
    if (!m || !m.merchant) return;
    const c = (G && G.cycle) || 1, M = c >= 2 ? SHOP39.monthNG : SHOP39.month;
    if (State.month() < M[4] || Math.random() >= SHOP39.merchantP) return;
    const kinds = ['weapon', 'trinket', 'armor'].filter(k => Shop39.rare(k).length && (k !== 'weapon' || (G.companions && G.companions.tie)));
    if (!kinds.length) return;
    const kind = U.pick(kinds), id = U.pick(Shop39.rare(kind));
    m.gear39 = { kind, id, price: Shop39.defs[kind]()[id].price, sold: false };
  },
  icon(kind, d) { try { return kind === 'weapon' ? Armory.icon(d) : kind === 'trinket' ? Gear.icon(d) : Armor.icon(d); } catch (e) { return ''; } },
  stat(kind, d) { try { return kind === 'weapon' ? Armory.statText(d) : kind === 'trinket' ? Gear.statText(d) : Armor.statText(d); } catch (e) { return ''; } },
  buyMerchant() {
    const x = G.market && G.market.gear39; if (!x || x.sold || G.money < x.price) return false;
    G.money -= x.price; x.sold = true;
    if (x.kind === 'armor') Armor.give(x.id, true);
    else if (typeof Gear !== 'undefined' && Gear.give) Gear.give(x.kind, x.id, true);
    else Armory.give(x.id);
    return true;
  },
  merchantHTML() {
    const x = G.market && G.market.gear39; if (!x) return '';
    const d = Shop39.defs[x.kind]()[x.id]; if (!d) return '';
    return `<h3>行商・稀世${Shop39.KIND_NAME[x.kind]}</h3><div class="shop-list"><div class="shop-item">${Shop39.icon(x.kind, d)}<div><b>${Shop39.KIND_NAME[x.kind]}・${d.name}</b>${typeof Tier !== 'undefined' ? Tier.badge(d.tier) : ''}<small>${Shop39.stat(x.kind, d)}</small></div><button class="btn sm" data-act="buyGear39" ${x.sold || G.money < x.price ? 'disabled' : ''}>${x.sold ? '已售出' : `${x.price.toLocaleString()} 文`}</button></div></div>`;
  },
};

(function () {
  // 只會掉落的珍品、稀世：進貨時的售價
  for (const kind of ['weapon', 'trinket', 'armor']) {
    const D = Shop39.defs[kind]();
    for (const id in D) { const d = D[id]; if (d && !d.price && !d.only && !d.unique && (d.tier === 3 || d.tier === 4)) d.price = SHOP39.price[kind][d.tier]; }
  }
  const wrap = (obj, kind) => {
    if (!obj) return;
    obj.shopList = function () { return Shop39.list(kind); };
    const buy0 = obj.buy;
    if (buy0) obj.buy = function (id) { const ok = buy0.apply(this, arguments); if (ok) Shop39.sold(kind, id); return ok; };
  };
  wrap(typeof Armory !== 'undefined' ? Armory : null, 'weapon');
  wrap(typeof Gear !== 'undefined' ? Gear : null, 'trinket');
  wrap(typeof Armor !== 'undefined' ? Armor : null, 'armor');
  // 行商：每次來的時候決定帶不帶稀世裝備
  const rm0 = State.rollMarket;
  State.rollMarket = function () { const out = rm0.apply(this, arguments); try { Shop39.rollMerchant(G.market); } catch (e) {} return out; };
})();

if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  if (UI.tabMarket) {
    const tm0 = UI.tabMarket;
    UI.tabMarket = function () { return tm0.apply(this, arguments) + Shop39.merchantHTML(); };
  }
  const act0 = UI.act;
  UI.act = function (a, ds) {
    if (a === 'buyGear39') {
      const x = G.market && G.market.gear39;
      if (Shop39.buyMerchant()) { UI.toast(`向行商買下了「${Shop39.defs[x.kind]()[x.id].name}」`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    return act0.apply(this, arguments);
  };
});
