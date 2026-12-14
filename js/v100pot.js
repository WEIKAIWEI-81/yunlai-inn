// ============================================================
//  v100：外出用的藥（引怪的藥、體力藥、出門帶藥的上限、藥鋪價格）
//  ・異香丹（稀世）：這一趟遇到異種的機會變成三倍；引獸散（珍品）：這一趟遇到妖物的機會變高
//    在出發設定的「引怪」那一行打開，出發時服下一顆，效果到今晚結束
//    引獸散藥鋪買得到；異香丹在魄商店換（每一輪最多五顆，v102 從三顆改成五顆），夜行貨郎的擔子裡也偶爾有
//  ・行軍散、健步丸、神行丹：回一位夥伴的體力，只能在夜晚的「服丹」吃；探索的道具欄不再出現
//    價錢變貴（95／220／440）、配方改用比較稀有的藥草，藥鋪每天只進幾份（神行丹不一定有）
//  ・出門最多帶五種藥：出發設定的「藥品」是五個框，點框挑藥；最旁邊的「自動」照種類自動挑
//    沒帶的藥這一趟用不到，先收在客棧（G.potStash100），回來就放回去；路上撿到的藥，帶的還不到五種才收進藥囊
//    能帶的是夜探用得到的藥：補生命、真氣、救人的藥和配的藥；比武不算
//  ・藥鋪的金創藥、回春丹、還陽散照原本的價錢；改成藥材變貴，自己配是買的五到七成
//    田園的藥材種子跟著漲；用到藥材的菜，多出來的材料錢 ×1.5 加進售價
//  ・explore.js 的 Explore.encRate（埋伏、探索遇敵的機會）在這裡包上引獸散
//  （載入順序：放在 v48gear、v56exp、v65barter、v86elite 之後）
// ============================================================
const POT100 = {
  scent: 'yixiang', lure: 'yinshou',
  scentMul: 3,                    // 異香丹：遇到異種的機會 ×3
  lureMul: 1.5, lureMax: 0.95,    // 引獸散：遇到妖物的機會 ×1.5，最多 95%
  carry: 5,                       // 出門最多帶幾種藥
  soul: { cost: 40, per: 5 },     // 魄商店：異香丹 40 魄一顆，每一輪最多 5 顆（v102：原本 3 顆）
  // 體力藥：一位夥伴的體力、藥鋪價錢、配方
  sta: {
    xingjun:  { sta: 30,  price: 95,  ing: { gancao: 1, bohe: 1, huangqi: 1 } },
    jianbu:   { sta: 70,  price: 220, ing: { tianma: 1, huangqi: 1, danggui: 1 } },
    shenxing: { sta: 150, price: 440, ing: { shouwu: 1, tianma: 1, qixing: 1 } },
  },
  // 藥鋪每天進的體力藥：[最少, 最多, 有貨的機會]
  stock: { xingjun: [1, 2, 1], jianbu: [1, 1, 0.6], shenxing: [1, 1, 0.3] },
  // 藥鋪價錢：金創藥、回春丹、還陽散照原本的價錢（第一次調整降過價，使用者覺得太便宜，改回來）
  price: {},
  // 藥材價錢：自己配是藥鋪價錢的五到七成（金創藥 29／45、回春丹 73／140、還陽散 184／260、體力藥都是七成）
  herb: { gancao: 18, bohe: 15, aicao: 14, jinyin: 22, danggui: 34, huangqi: 34, shouwu: 75, tianma: 85, qiye: 90, changpu: 75, qixing: 150, longxue: 240 },
  dishAdd: 1.5,   // 用到藥材的菜：多出來的材料錢 ×1.5 加進售價
  // 自動挑藥：先各挑一種（單人補血、全隊補血、救人、真氣、配的藥），還有空位再照順序補
  group: [
    ['xuming', 'pill', 'salve'],
    ['elixir', 'yulu', 'ganlin'],
    ['revive'],
    ['qielixir', 'qidew', 'qipill'],
    ['taiyi', 'jinshen', 'tiangang', 'xuangui', 'lieyang', 'baicao', 'qingxin', 'jingang', 'longhu', 'xingshen', 'hushen', 'dali', 'jiedu'],
  ],
  order: ['elixir', 'revive', 'xuming', 'yulu', 'ganlin', 'pill', 'qielixir', 'qidew', 'salve', 'qipill',
    'taiyi', 'jinshen', 'tiangang', 'xuangui', 'lieyang', 'baicao', 'qingxin', 'jingang', 'longhu', 'xingshen', 'hushen', 'dali', 'jiedu'],
};

if (typeof POTIONS !== 'undefined') {
  POTIONS[POT100.scent] = { name: '異香丹', tier: 4, night100: 'scent', desc: '這一趟遇到異種的機會大很多' };
  POTIONS[POT100.lure] = { name: '引獸散', tier: 3, night100: 'lure', price: 260, desc: '這一趟更容易遇到妖物' };
  // 體力藥：改成一位夥伴，夜晚服用
  for (const k in POT100.sta) if (POTIONS[k]) { const s = POT100.sta[k]; Object.assign(POTIONS[k], { sta: s.sta, sta100: true, price: s.price, desc: `一位夥伴的體力 +${s.sta}（夜晚服用）` }); }
  for (const k in POT100.price) if (POTIONS[k]) POTIONS[k].price = POT100.price[k];
}
if (typeof BREWS !== 'undefined') for (const b of BREWS) if (POT100.sta[b.id]) b.ing = Object.assign({}, POT100.sta[b.id].ing);
// 藥材變貴；田園的藥材種子照同樣的倍數漲；用到藥材的菜跟著漲價，免得藥膳賠錢
(function () {
  if (typeof INGREDIENTS === 'undefined') return;
  const old = {};
  for (const k in POT100.herb) if (INGREDIENTS[k] && Number.isFinite(INGREDIENTS[k].price)) { old[k] = INGREDIENTS[k].price; INGREDIENTS[k].price = POT100.herb[k]; }
  if (typeof CROPS !== 'undefined') for (const c of Object.values(CROPS)) if (c.herb && old[c.item]) c.seed = Math.max(1, Math.round(c.seed * POT100.herb[c.item] / old[c.item]));
  if (typeof RECIPES !== 'undefined') for (const r of RECIPES) {
    if (!r.ing || !Number.isFinite(r.price)) continue;
    let d = 0; for (const k in r.ing) if (old[k] != null) d += (POT100.herb[k] - old[k]) * r.ing[k];
    if (d > 0) r.price = Math.round(r.price + d * POT100.dishAdd);
  }
  if (typeof Cookbook !== 'undefined' && Cookbook.build) try { Cookbook.build(); } catch (e) { }
})();

const Pot100 = {
  have(k) { return (typeof G !== 'undefined' && G && G.potions && G.potions[k]) || 0; },
  night() { return typeof Game !== 'undefined' && Game.phase === 'night'; },
  key() { return `${(G && G.cycle) || 1}:${G ? G.day : 0}`; },
  // 今晚吃過哪一種
  on(kind) { const t = G && G.tonight100; return !!(t && t.key === Pot100.key() && t[kind]); },
  staKeys() { return Object.keys(POT100.sta).filter(k => POTIONS[k]); },
  nightKeys() { return [POT100.scent, POT100.lure]; },
  any() { return Pot100.staKeys().some(k => Pot100.have(k) > 0); },
  icon(k, s) { return typeof I38 !== 'undefined' && I38.img ? I38.img('pot:' + k, s || 22, 'in38') : (typeof UI !== 'undefined' && UI.potionIcon ? UI.potionIcon(k) : ''); },

  // —— 體力藥：一位夥伴 ——
  useSta(id, k) {
    const c = G.companions[id], p = POTIONS[k];
    if (!c || !p || !p.sta || !Pot100.night() || Pot100.have(k) < 1) return 0;
    const add = Math.min(p.sta, State.maxSta(id) - c.stamina);
    if (!(add > 0.5)) return 0;
    G.potions[k] -= 1;
    State.restore(id, add);
    return Math.round(add);
  },
  // —— 今晚的藥（出發時服下） ——
  useNight(k) {
    const p = POTIONS[k], kind = p && p.night100;
    if (!kind || Pot100.have(k) < 1 || Pot100.on(kind)) return false;
    G.potions[k] -= 1;
    const t = G.tonight100 && G.tonight100.key === Pot100.key() ? G.tonight100 : (G.tonight100 = { key: Pot100.key() });
    t[kind] = 1;
    return true;
  },

  // —— 服丹視窗多一段「體力」 ——
  row(k, btn) {
    const p = POTIONS[k], n = Pot100.have(k);
    const ic = typeof UI.potionIcon === 'function' ? UI.potionIcon(k) : '';
    const badge = typeof Tier !== 'undefined' && Tier.badge ? Tier.badge(Tier.potion(k)) : '';
    return `<div class="shop-item potion-item pill48-row ${n ? '' : 'none'}">${ic}<div><b>${p.name}</b>${badge}<small>體力 +${p.sta}・持有 ${n}</small></div>${btn}</div>`;
  },
  section(id) {
    const c = G.companions[id], night = Pot100.night();
    const mx = State.maxSta(id), now = Math.round(c.stamina), full = c.stamina >= mx - 0.5;
    const sta = Pot100.staKeys().filter(k => Pot100.have(k) > 0);
    if (!sta.length) return '';
    return `<h3 class="exp56-h">體力</h3><p class="pill48-now">體力 <b>${now}</b> / ${mx}${night ? '' : '　<small>晚上才能服用</small>'}</p>
      <div class="shop-list pill48-list">${sta.map(k => Pot100.row(k, `<button class="btn sm" data-act="sta100" data-id="${id}" data-k="${k}" ${night && !full ? '' : 'disabled'}>${full ? '已滿' : '服用'}</button>`)).join('')}</div>`;
  },

  // —— 出門帶的藥 ——
  // 夜探用得到的藥（補生命、真氣、救人、配的藥）
  carryable(k) {
    const p = POTIONS[k];
    return !!(p && !p.hpUp && !p.sta && !p.exp56 && !p.night100 && (p.heal || p.qi || p.revive || p.reviveAll || p.brew));
  },
  owned() {
    const all = new Set([...POT100.order, ...Object.keys((G && G.potions) || {})]);
    return [...all].filter(k => Pot100.carryable(k) && Pot100.have(k) > 0);
  },
  autoPick() {
    const own = Pot100.owned(), out = [];
    for (const g of POT100.group) { const k = g.find(x => own.includes(x)); if (k && out.length < POT100.carry) out.push(k); }
    for (const k of [...POT100.order, ...own]) if (out.length < POT100.carry && own.includes(k) && !out.includes(k)) out.push(k);
    return out;
  },
  cfg() {
    if (!G.carry100 || typeof G.carry100 !== 'object' || !Array.isArray(G.carry100.pick)) G.carry100 = { auto: true, pick: [] };
    if (!G.carry100.use || typeof G.carry100.use !== 'object') G.carry100.use = {};
    return G.carry100;
  },
  // 五個框：每一格放哪一種（null 是空格）
  slots() {
    const c = Pot100.cfg(), out = [];
    const src = c.auto ? Pot100.autoPick() : c.pick;
    const seen = new Set();
    for (let i = 0; i < POT100.carry; i++) {
      const k = src[i];
      if (k && Pot100.carryable(k) && Pot100.have(k) > 0 && !seen.has(k)) { out.push(k); seen.add(k); } else out.push(null);
    }
    return out;
  },
  // 這次要帶的藥
  picks() { return Pot100.slots().filter(Boolean); },
  // 第 i 格換成 k（k 已經在別格就對調；k 是空字串就清空）
  setSlot(i, k) {
    const c = Pot100.cfg(), s = Pot100.slots();
    i = Math.max(0, Math.min(POT100.carry - 1, +i || 0));
    if (k && !(Pot100.carryable(k) && Pot100.have(k) > 0)) return false;
    const j = k ? s.indexOf(k) : -1;
    if (j >= 0 && j !== i) s[j] = s[i];
    s[i] = k || null;
    c.pick = s; c.auto = false;
    return true;
  },
  setAuto() { const c = Pot100.cfg(); c.auto = true; c.pick = []; },
  // 出門：沒帶的藥先收起來
  stash() {
    Pot100.unstash();
    const keep = new Set(Pot100.picks()), st = {};
    for (const k of Pot100.owned()) if (!keep.has(k)) { st[k] = G.potions[k]; G.potions[k] = 0; }
    G.potStash100 = st;
    G.carryNow100 = [...keep];
  },
  // 回來：放回去
  unstash(g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    if (!g) return;
    const st = g.potStash100;
    if (st && typeof st === 'object') { g.potions = g.potions || {}; for (const k in st) { const n = Number(st[k]); if (Number.isFinite(n) && n > 0) g.potions[k] = (g.potions[k] || 0) + n; } }
    g.potStash100 = null; g.carryNow100 = null;
  },
  // 路上撿到的藥：帶的還不到五種才收進藥囊，不然先收著
  pickUp(k) {
    const cur = G.carryNow100;
    if (!Array.isArray(cur) || !Pot100.carryable(k) || cur.includes(k)) return true;
    if (cur.length < POT100.carry) { cur.push(k); return true; }
    return false;
  },

  // —— 引怪的藥：出發設定裡打開，出發時服下 ——
  useOn(k) { const u = Pot100.cfg().use; return !!u[k] && Pot100.have(k) > 0; },
  toggleUse(k) { const u = Pot100.cfg().use; if (Pot100.have(k) < 1) { u[k] = false; return; } u[k] = !u[k]; },
  // 出發時：打開的那幾種各吃一顆（今晚已經有效的不再吃）。回傳吃掉的，出不了門時要還回去
  takeOut() {
    const got = [];
    for (const k of Pot100.nightKeys()) {
      const kind = POTIONS[k] && POTIONS[k].night100;
      if (Pot100.useOn(k) && !Pot100.on(kind) && Pot100.useNight(k)) got.push(k);
    }
    return got;
  },
  giveBack(got) {
    for (const k of got || []) {
      G.potions[k] = (G.potions[k] || 0) + 1;
      const t = G.tonight100; if (t && t.key === Pot100.key()) delete t[POTIONS[k].night100];
    }
  },

  // —— 出發設定的兩行 ——
  slotsHTML() {
    const s = Pot100.slots(), auto = Pot100.cfg().auto, any = Pot100.owned().length > 0;
    const cells = s.map((k, i) => k
      ? `<button class="pc100-slot set" data-act="pot100pick" data-i="${i}" title="${U.esc(POTIONS[k].name + '：' + (POTIONS[k].desc || ''))}">${Pot100.icon(k, 22)}<i>${G.potions[k]}</i></button>`
      : `<button class="pc100-slot" data-act="pot100pick" data-i="${i}" ${any ? '' : 'disabled'} title="${any ? '選一種藥' : '可到「採買」的藥鋪購買'}" aria-label="選一種藥">＋</button>`).join('');
    return `<div class="p33-row pc100-row"><span class="p33-k">藥品</span><span class="p33-v pc100-v">${cells}<button class="fchip pc100-auto ${auto ? 'on' : ''}" data-act="pot100auto" title="照種類自動挑">自動</button></span></div>`;
  },
  lureHTML() {
    const ks = Pot100.nightKeys().filter(k => POTIONS[k]);
    const b = ks.map(k => {
      const n = Pot100.have(k), kind = POTIONS[k].night100, done = Pot100.on(kind), on = done || Pot100.useOn(k);
      const tip = done ? '今晚已經服過' : n ? `出發時服下一顆：${POTIONS[k].desc}` : '沒有';
      return `<button class="fchip pc100-lure ${on ? 'on' : ''}" data-act="lure100" data-k="${k}" ${n || done ? '' : 'disabled'} ${done ? 'data-done="1"' : ''} title="${U.esc(tip)}">${Pot100.icon(k, 16)}${POTIONS[k].name}<small>${done ? '今晚有效' : '×' + n}</small></button>`;
    }).join('');
    return `<div class="p33-row pc100-row"><span class="p33-k">引怪</span><span class="p33-v pc100-v">${b}</span></div>`;
  },
  // 選藥的畫面
  pickHTML(i) {
    const s = Pot100.slots(), cur = s[i];
    const own = Pot100.owned();
    const ord = [...POT100.order, ...own].filter((k, j, a) => own.includes(k) && a.indexOf(k) === j);
    const badge = (k) => (typeof Tier !== 'undefined' && Tier.badge && Tier.potion ? Tier.badge(Tier.potion(k)) : '');
    const opt = (k) => {
      const at = s.indexOf(k);
      return `<button class="pc100-opt ${k === cur ? 'on' : ''}" data-act="pot100set" data-i="${i}" data-k="${k}">${Pot100.icon(k, 24)}<span><b>${POTIONS[k].name}</b>${badge(k)}<small>${U.esc(POTIONS[k].desc || '')}・×${G.potions[k]}${at >= 0 && at !== i ? `・在第 ${at + 1} 格` : ''}</small></span></button>`;
    };
    return `<h2>第 ${+i + 1} 格帶什麼藥？</h2><p class="hint">一種藥只放一格，選了別格的藥會跟這一格對調。</p>
      <div class="pc100-grid"><button class="pc100-opt pc100-none ${cur ? '' : 'on'}" data-act="pot100set" data-i="${i}" data-k=""><span><b>空著</b></span></button>${ord.map(opt).join('')}</div>`;
  },
  openPick(i) {
    const S = Explore.sel; if (!S || !S.area) return;
    UI.modal(Pot100.pickHTML(i), [{ text: '返回', fn: () => Explore.openMates(S.area) }], { wide: true, cls: 'pc100-modal' });
  },

  // —— 藥鋪每天進的體力藥 ——
  staStock() {
    const k = Pot100.key();
    if (!G.staShop100 || G.staShop100.key !== k) {
      const n = {};
      for (const id in POT100.stock) { const [a, b, p] = POT100.stock[id]; n[id] = Math.random() < p ? a + Math.floor(Math.random() * (b - a + 1)) : 0; }
      G.staShop100 = { key: k, n };
    }
    return G.staShop100.n;
  },
};
if (typeof window !== 'undefined') window.Pot100 = Pot100;

// —— 圖示 ——
(function () {
  if (typeof ICON38 === 'undefined' || typeof Icon51 === 'undefined' || !Icon51.renderSpec) return;
  const { star4, fxGlint, renderSpec } = Icon51;
  // 異香丹：紫色丹丸，冒出兩縷香煙
  const scent = [(P) => {
    P.e(12, 15, 7, 7, 'a');
    P.e(12, 15, 4.6, 4.6, 'b', true);
    star4(P, 12, 15, 3, 'y');
    P.l(9, 7.4, 7.6, 3, 'c', 1.2, true).l(13.6, 7, 15.4, 2.4, 'c', 1.2, true);
    P.d(8, 10.6, 'w', 2, 2);
  }, { a: '#8a4cc8', b: '#c08ae8', c: '#e6d2f6' }, fxGlint([[16, 9]], '#f6e8ff')];
  // 引獸散：束口紙包，撒出一點腥香的粉
  const lure = [(P) => {
    P.t(6, 9, 18, 9, 12, 3.4, 'a');
    P.e(12, 15, 7.4, 6.4, 'a');
    P.r(8, 8.4, 8, 1.8, 'r');
    P.e(12, 15.4, 2.6, 2.2, 'b', true).d(9.4, 12.4, 'b', 1.6, 1.4).d(14.6, 12.4, 'b', 1.6, 1.4);
    P.d(19.4, 19.6, 'c', 1.6, 1.4).d(21, 17.6, 'c', 1.2, 1.2);
  }, { a: '#d2b07a', b: '#8a4a2a', c: '#e8c060' }];
  ICON38['pot:' + POT100.scent] = { canvas: () => renderSpec(scent, 16) };
  ICON38['pot:' + POT100.lure] = { canvas: () => renderSpec(lure, 16) };
})();

// —— 異香丹、引獸散的效果 ——
(function () {
  if (typeof Elite86 !== 'undefined' && Elite86.chance) {
    const c0 = Elite86.chance;
    Elite86.chance = function () {
      const p = c0.apply(this, arguments);
      return Pot100.on('scent') ? Math.min(0.9, p * POT100.scentMul) : p;
    };
  }
  if (typeof Explore !== 'undefined' && Explore.encRate) {
    const e0 = Explore.encRate;
    Explore.encRate = function (p) {
      const v = e0.apply(this, arguments);
      return Pot100.on('lure') ? Math.min(POT100.lureMax, v * POT100.lureMul) : v;
    };
  }
})();

// —— 體力藥不再出現在探索的道具欄 ——
(function () {
  if (typeof Bag39 === 'undefined' || !Bag39.items) return;
  const it0 = Bag39.items;
  Bag39.items = function () {
    const L = it0.apply(this, arguments);
    return Array.isArray(L) ? L.filter(x => !(x && x.pk && POTIONS[x.pk] && POTIONS[x.pk].sta100)) : L;
  };
})();

// —— 魄商店、夜行貨郎 ——
(function () {
  if (typeof PO_SHOP !== 'undefined' && !PO_SHOP.goods.some(g => g.id === POT100.scent)) {
    const at = PO_SHOP.goods.findIndex(g => g.id === 'wudao');
    PO_SHOP.goods.splice(at < 0 ? PO_SHOP.goods.length : at + 1, 0, {
      id: POT100.scent, cost: POT100.soul.cost, per: POT100.soul.per, name: () => POTIONS[POT100.scent].name,
      get icon() { return typeof I38 !== 'undefined' ? I38.img('pot:' + POT100.scent, 18, 'in38') : ''; },
      give: () => { G.potions = G.potions || {}; G.potions[POT100.scent] = (G.potions[POT100.scent] || 0) + 1; },
    });
  }
  if (typeof BARTER65 !== 'undefined') {
    if (!BARTER65.pots.some(x => x[0] === POT100.scent)) BARTER65.pots.push([POT100.scent, 1, 1], [POT100.lure, 1, 2]);
    if (!BARTER65.keep.includes(POT100.scent)) BARTER65.keep.push(POT100.scent);
  }
})();

// —— 藥鋪：分類字、體力藥每天的存貨 ——
(function () {
  if (typeof Ops === 'undefined' || !Ops.potionShopHTML) return;
  if (Ops.potionKeys) {
    const k0 = Ops.potionKeys;
    Ops.potionKeys = function () {
      const L = k0.apply(this, arguments);
      if (!Array.isArray(L) || typeof G === 'undefined' || !G) return L;
      const st = Pot100.staStock();
      return L.filter(k => !(POTIONS[k] && POTIONS[k].sta100) || (st[k] || 0) > 0);   // 今天沒進貨的體力藥不擺出來
    };
  }
  const h0 = Ops.potionShopHTML;
  Ops.potionShopHTML = function () {
    let out = h0.apply(this, arguments);
    if (typeof out !== 'string') return out;
    out = out.replace(`傷藥・${POTIONS[POT100.lure].name}`, `夜探・${POTIONS[POT100.lure].name}`);
    try {
      const st = Pot100.staStock();
      for (const k of Pot100.staKeys()) {
        const n = st[k] || 0; if (n <= 0) continue;
        out = out.replace(`${POTIONS[k].desc}・持有`, `${POTIONS[k].desc}・今天剩 ${n} 份・持有`);
        if (n < 3) out = out.replace(`data-act="buyPotion" data-id="${k}" data-n="3"`, `data-act="buyPotion" data-id="${k}" data-n="3" disabled`);
      }
    } catch (e) { }
    return out;
  };
})();

// —— 出門帶藥、引怪的藥 ——
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const b0 = E.begin;
  E.begin = function () {
    let ok = false, ate = [];
    try { if (typeof G !== 'undefined' && G && G.potions) { Pot100.stash(); ok = true; ate = Pot100.takeOut(); } } catch (e) { if (typeof console !== 'undefined') console.warn('v100pot', e); }
    let out, r = null;
    try { out = b0.apply(this, arguments); r = E.run; }
    finally {
      if (ok && (!r || r.arena)) { Pot100.giveBack(ate); Pot100.unstash(); }   // 沒出得了門：藥還回去
      else if (ok && r.over) Pot100.unstash();                                // 第一層就被打倒：帶的藥放回去
    }
    return out;
  };
  const f0 = E.finish;
  E.finish = function () {
    try { return f0.apply(this, arguments); }
    finally { try { Pot100.unstash(); } catch (e) { if (typeof console !== 'undefined') console.warn('v100pot', e); } }
  };
  if (E.gPotion) {
    const g0 = E.gPotion;
    E.gPotion = function (k, n) {
      if (typeof G === 'undefined' || !G || Pot100.pickUp(k)) return g0.apply(this, arguments);
      const before = G.potions[k] || 0;
      const out = g0.apply(this, arguments);
      const got = (G.potions[k] || 0) - before;
      if (got > 0) { G.potions[k] = before; G.potStash100 = G.potStash100 || {}; G.potStash100[k] = (G.potStash100[k] || 0) + got; }
      return out;
    };
  }
  // 睡覺到隔天：如果還有收著的藥（中途關掉遊戲之類），一定放回去
  if (typeof State !== 'undefined' && State.advanceDay) {
    const a0 = State.advanceDay;
    State.advanceDay = function () { try { if (G && G.potStash100 && !(E.run && !E.run.over)) Pot100.unstash(); } catch (e) { } return a0.apply(this, arguments); };
  }
  if (typeof State !== 'undefined' && State.load) {
    const l0 = State.load;
    State.load = function () {
      const out = l0.apply(this, arguments);
      try { if (out && out.potStash100) Pot100.unstash(out); } catch (e) { }   // 外出途中不會存檔：讀到收著的藥就是沒放回去的
      return out;
    };
  }
  // 出發設定的摘要：藥品寫帶幾種，打開的引怪藥也寫上
  if (typeof P33 !== 'undefined' && P33.sumText) {
    const s0 = P33.sumText;
    P33.sumText = function () {
      const out = s0.apply(this, arguments);
      try {
        const lure = Pot100.nightKeys().filter(k => Pot100.useOn(k) && !Pot100.on(POTIONS[k].night100)).map(k => POTIONS[k].name);
        return out.replace(/藥品 \d+( 種)?/, `藥品 ${Pot100.picks().length} 種${lure.length ? '・' + lure.join('・') : ''}`);
      } catch (e) { return out; }
    };
  }
})();

// —— 視窗、按鈕（等別的檔案都包好） ——
(function () {
  if (typeof window === 'undefined') return;
  window.addEventListener('load', () => {
    if (typeof UI === 'undefined') return;
    if (typeof Pill48 !== 'undefined') {
      const any0 = Pill48.any;
      Pill48.any = function () { return any0.apply(this, arguments) || Pot100.any(); };
      const m0 = Pill48.modal;
      Pill48.modal = function (id) {
        const um = UI.modal;
        UI.modal = function (html) {
          UI.modal = um;
          return um.apply(this, [html + Pot100.section(id), ...[].slice.call(arguments, 1)]);
        };
        try { return m0.apply(this, arguments); } finally { UI.modal = um; }
      };
    }
    if (typeof Explore !== 'undefined' && Explore.openMates) {
      const om0 = Explore.openMates;
      Explore.openMates = function () {
        const um = UI.modal;
        UI.modal = function (html) {
          UI.modal = um;
          const h = typeof html === 'string' ? html.replace(/<div class="p33-row"><span class="p33-k">藥品<\/span>[\s\S]*?<\/span><\/div>/,
            () => Pot100.slotsHTML() + Pot100.lureHTML()) : html;
          return um.apply(this, [h, ...[].slice.call(arguments, 1)]);
        };
        try { return om0.apply(this, arguments); } finally { UI.modal = um; }
      };
    }
    const save = () => { try { State.saveNow(); } catch (e) { console.error(e); } try { UI.refreshView(); } catch (e) { console.error(e); } };
    const back = () => { if (Explore.sel && Explore.sel.area) Explore.openMates(Explore.sel.area); };
    UI.onAct(['sta100', 'pot100pick', 'pot100set', 'pot100auto', 'lure100', 'buyPotion'], function (a, ds, el, next) {
      if (a === 'sta100') {
        const n = Pot100.useSta(ds.id, ds.k);
        if (n > 0) { if (UI.toast) UI.toast(`${State.name(ds.id)}服下「${POTIONS[ds.k].name}」，體力 +${n}`, 'good'); save(); }
        Pill48.modal(ds.id);
        return;
      }
      if (a === 'pot100pick') { Pot100.openPick(+ds.i || 0); return; }
      if (a === 'pot100set') { Pot100.setSlot(+ds.i || 0, ds.k || ''); back(); return; }
      if (a === 'pot100auto') { Pot100.setAuto(); back(); return; }
      if (a === 'lure100') { if (!ds.done) Pot100.toggleUse(ds.k); back(); return; }
      // 藥鋪的體力藥：每天只進幾份
      if (a === 'buyPotion' && POTIONS[ds.id] && POTIONS[ds.id].sta100) {
        const st = Pot100.staStock(), n = +ds.n || 1;
        if ((st[ds.id] || 0) < n) { if (UI.toast) UI.toast('今天進的貨不夠了', 'bad'); return; }
        const before = Pot100.have(ds.id);
        const out = next();
        const got = Pot100.have(ds.id) - before;
        if (got > 0) st[ds.id] = Math.max(0, (st[ds.id] || 0) - got);
        try { if (Game.phase === 'night') UI.renderNight(); else UI.renderTabBody(); } catch (e) { }
        return out;
      }
      return next();
    }, 'v100pot.js');
  });
})();
