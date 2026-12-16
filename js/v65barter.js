// ============================================================
//  v65：夜行貨郎（以物換物）
//  ・每一輪第 8 天起，有些晚上會有貨郎路過客棧；最多隔 8 天一定來一次
//  ・他不收銀兩，只拿東西換東西：用不著的藥、沒人用的兵器飾品防具，
//    換他擔子裡平常買不到的東西（每次四樣，換掉就沒了）
//  ・你給的東西算七成的價錢，他的東西照原價；夠了就能換，給多了不找錢
//  ・夜晚畫面「來訪的人」多一張貨郎的卡片
//  ・v75：另一擔貨寄在山腳下，出錢雇腳夫挑上來就能整擔換掉；錢直接給腳夫
//  ・v107：一晚最多換五擔，價錢照次數 300／600／1200／2500／5000 文（存在 G.barter65.rn = { day, n }）；貨郎的話縮短
// ============================================================
const BARTER65 = {
  from: 8, p: 0.22, gap: 8,
  rate: 0.7,                                           // 你的東西折幾成
  potTier: { 1: 80, 2: 250, 3: 700, 4: 2000, 5: 5000 }, // 沒有售價的藥照階級算
  gearTier: { 1: 120, 2: 650, 3: 4500, 4: 15000, 5: 40000 },
  // 擔子裡的藥：[藥, 最早第幾輪, 一次幾個]
  pots: [
    ['zhuanggu', 1, 2], ['peiyuan', 1, 1], ['wudao', 1, 2], ['shenxing', 1, 2],
    ['longhu', 1, 2], ['jingang', 1, 2], ['lieyang', 1, 1], ['xuangui', 1, 1], ['baicao', 1, 1],
    ['elixir', 2, 1], ['qielixir', 2, 1], ['xisui', 2, 1], ['tiangang', 2, 1], ['jinshen', 2, 1],
    ['taiyi', 3, 1],
  ],
  refresh: [300, 600, 1200, 2500, 5000],   // v107：同一晚第幾次雇腳夫換一擔貨的錢（最多五次）
  autoKeep: 3,                                         // 「幫我挑」先只拿每種藥超過 3 個的部分
  // 「幫我挑」不會拿的東西
  keep: ['elixir', 'qielixir', 'revive', 'wudao', 'zhuanggu', 'peiyuan', 'xisui', 'taiyi', 'tiangang', 'jinshen'],
  look: { skin: '#d8a880', hair: '#3a3028', style: ['headband', 'beard'], cloth: '#6a6048', clothS: '#4a4230', accent: '#c89040', pants: '#3a3020' },
};

const Barter65 = {
  sel: null,     // { i: 第幾樣貨, pick: { 物品鍵: 數量 } }
  goods: [],     // 這次能拿來換的東西
  cyc() { return (typeof G !== 'undefined' && G && G.cycle) || 1; },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  st() { G.barter65 = G.barter65 || { day: 0, last: 0, stock: [] }; return G.barter65; },
  // 今晚有沒有來（同一晚算一次，存在存檔裡）
  tonight() {
    if (typeof G === 'undefined' || !G || !G.day || G.day < BARTER65.from) return false;
    const S = Barter65.st(), key = Barter65.cyc() * 1000 + G.day;
    if (S.chk === key) return S.day === key;
    S.chk = key;
    if (S.last > key || Math.floor(S.last / 1000) !== Barter65.cyc()) S.last = Barter65.cyc() * 1000 + BARTER65.from - BARTER65.gap;
    const r = Barter65.rng(key * 2654435761)();
    if (r < BARTER65.p || key - S.last >= BARTER65.gap) { S.day = key; S.last = key; S.stock = Barter65.roll(key); return true; }
    return false;
  },
  // 進貨：三樣藥、一件裝備
  roll(key, salt, avoid) {
    const R = Barter65.rng(key * 40503 + 7 + (salt || 0) * 977), c = Barter65.cyc(), early = c === 1 && G.day < 40;
    const no = new Set(avoid || []);
    const maxT = c >= 3 ? 5 : c === 2 ? 4 : early ? 2 : 3;
    const pots = BARTER65.pots.filter(([id, cy]) => POTIONS[id] && c >= cy && Tier.potion(id) <= maxT);
    // v75：換來的那一擔先挑原本沒有的藥，不夠才拿重複的
    const fresh = pots.filter(([id]) => !no.has('p:' + id)), seen = pots.filter(([id]) => no.has('p:' + id));
    const out = [];
    for (const L of [fresh, seen]) while (out.length < 3 && L.length) { const [id, , n] = L.splice(Math.floor(R() * L.length), 1)[0]; out.push({ k: 'p', id, n }); }
    const gt = c >= 3 ? (R() < 0.25 ? 5 : 4) : c === 2 ? (R() < 0.3 ? 4 : 3) : early ? 2 : 3;
    const defs = { w: WEAPONS, t: TRINKETS, a: typeof ARMORS !== 'undefined' ? ARMORS : {} };
    const ok = (d) => d && d.tier === gt && !d.only && !d.unique && !d.sig && !d.order && !d.arenaOnly && !d.curioOnly;
    const kinds = ['w', 't', 'a'];
    for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }   // 公平洗牌（每台瀏覽器結果一樣）
    for (const k of kinds) {
      let ids = Object.keys(defs[k]).filter(id => ok(defs[k][id]) && !/^sig_/.test(id));
      { const fresh = ids.filter(id => !no.has(k + ':' + id)); if (fresh.length) ids = fresh; }
      if (ids.length) { out.push({ k, id: ids[Math.floor(R() * ids.length)], n: 1 }); break; }
    }
    return out;
  },
  // —— v75：雇腳夫換一擔貨 ——
  // v107：這一晚已經換了幾擔（舊存檔的 S.ref 等於今晚＝換過一擔）
  refN() { const S = Barter65.st(); if (!S.day) return 0; if (S.rn && S.rn.day === S.day) return S.rn.n || 0; return S.ref === S.day ? 1 : 0; },
  refreshCost() { const T = BARTER65.refresh, n = Barter65.refN(); return T[Math.min(n, T.length - 1)]; },
  canRefresh() { const S = Barter65.st(); return !!S.day && Barter65.refN() < BARTER65.refresh.length; },
  reroll() {
    const S = Barter65.st(); if (!Barter65.canRefresh()) return Barter65.open();
    const cost = Barter65.refreshCost();
    if ((G.money || 0) < cost) { if (UI.toast) UI.toast(`身上的錢不夠，雇腳夫要 ${cost.toLocaleString()} 文。`, 'bad'); return; }
    const n = Barter65.refN() + 1;
    G.money = Math.max(0, (G.money || 0) - cost);
    S.stock = Barter65.roll(S.day, n, S.stock.map(o => o.k + ':' + o.id));
    S.ref = S.day; S.rn = { day: S.day, n };
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('⇄', `花 ${cost.toLocaleString()} 文雇腳夫，把夜行貨郎的另一擔貨挑上來`);
    try { State.saveNow(); } catch (e) { console.error(e); }
    try { if (UI.renderTop) UI.renderTop(); } catch (e) { }
    try { UI.renderNight(); } catch (e) { console.error(e); }
    Barter65.open('「新的一擔到了，看看吧。」');
  },
  def(k, id) { return k === 'p' ? POTIONS[id] : k === 'w' ? WEAPONS[id] : k === 't' ? TRINKETS[id] : (typeof ARMORS !== 'undefined' ? ARMORS[id] : null); },
  // 一個東西的原價
  value(k, id) {
    const d = Barter65.def(k, id); if (!d) return 0;
    if (k === 'p') return d.price > 0 ? d.price : BARTER65.potTier[Tier.potion(id)] || 200;
    return d.price > 0 ? d.price : BARTER65.gearTier[d.tier] || 500;
  },
  // 你拿出來換的藥：自己配得出來、又沒有售價的，照藥材的錢算。
  // 不這樣的話，用幾文錢的藥材配一配，就能照階級價換走悟道丹之類的貴重東西
  myPotValue(id) {
    const d = POTIONS[id]; if (!d) return 0;
    if (d.price > 0) return d.price;
    const f = typeof Brew !== 'undefined' && Brew.def ? Brew.def(id) : null;
    if (f && f.ing) {
      let s = 0;
      for (const k in f.ing) s += ((typeof INGREDIENTS !== 'undefined' && INGREDIENTS[k] && INGREDIENTS[k].price) || 0) * (+f.ing[k] || 1);
      if (s > 0) return s;
    }
    return Barter65.value('p', id);
  },
  tierOf(k, id) { const d = Barter65.def(k, id); return k === 'p' ? Tier.potion(id) : (d && d.tier) || 1; },
  icon(k, id) {
    const d = Barter65.def(k, id); if (!d) return '';
    if (k === 'p') return UI.potionIcon(id);
    try {
      if (typeof ItemIcon !== 'undefined' && ItemIcon.img) { const h = ItemIcon.img(k + ':' + id, 28, 'wt' + (d.tier || 1)); if (h) return h; }
    } catch (e) { }
    return k === 'w' ? Armory.icon(d) : k === 't' ? Gear.icon(d) : Armor.icon(d);
  },
  kindName(k) { return { p: '藥', w: '兵器', t: '飾品', a: '防具' }[k]; },
  badge(k, id) { return typeof Tier !== 'undefined' && Tier.badge ? Tier.badge(Barter65.tierOf(k, id)) : ''; },
  // 你身上能拿來換的東西
  myGoods() {
    const out = [], R = BARTER65.rate;
    for (const id in (G.potions || {})) {
      const n = G.potions[id] || 0; if (n <= 0 || !POTIONS[id]) continue;
      out.push({ k: 'p', id, max: n, val: Math.max(1, Math.floor(Barter65.myPotValue(id) * R)) });
    }
    const gear = [
      ['w', [...new Set(G.gear || [])], (id) => Armory.free(id), WEAPONS],
      ['t', [...new Set(typeof Gear !== 'undefined' ? Gear.list() : [])], (id) => Gear.free(id), TRINKETS],
      ['a', [...new Set(typeof Armor !== 'undefined' ? Armor.list() : [])], (id) => Armor.free(id), typeof ARMORS !== 'undefined' ? ARMORS : {}],
    ];
    for (const [k, ids, free, D] of gear) for (const id of ids) {
      const d = D[id]; if (!d || d.only || d.unique || d.sig || d.arenaOnly || d.curioOnly || /^sig_/.test(id)) continue;   // 比武、古玩童才拿得到的信物不收
      const n = free(id); if (n <= 0) continue;
      out.push({ k, id, max: n, val: Math.max(1, Math.floor(Barter65.value(k, id) * R)) });
    }
    const ord = { p: 0, w: 1, t: 2, a: 3 };
    return out.sort((a, b) => ord[a.k] - ord[b.k] || a.val - b.val);
  },
  need(o) { return Barter65.value(o.k, o.id) * o.n; },
  sum() { let s = 0; const P = (Barter65.sel && Barter65.sel.pick) || {}; for (const g of Barter65.goods) s += (P[g.k + ':' + g.id] || 0) * g.val; return s; },
  name(k, id) { const d = Barter65.def(k, id); return d ? d.name : id; },
  money(n) { return Math.round(n).toLocaleString('en-US'); },

  // —— 夜晚畫面的卡片 ——
  card() {
    const S = Barter65.st(), left = S.stock.filter(o => !o.done);
    const items = left.map(o => `<span class="bt65-mini" title="${Barter65.name(o.k, o.id)}">${Barter65.icon(o.k, o.id)}</span>`).join('');
    return `<div class="lcard visitor bt65-card lc67">
      <img class="pt" src="${portraitURL(BARTER65.look, 4)}" alt="">
      <div class="lc-name"><b class="lq-name">夜行貨郎</b></div>
      <button class="btn sm ${left.length ? 'primary' : ''}" data-act="bt65open">${left.length ? '看貨' : '道別'}</button>
      <div class="lc-info">
        <span class="lc-say">路過的貨郎，只換東西</span>
        <span class="lc-u bt65-has">${left.length ? `帶來的貨：${items}` : '東西都換完了'}</span>
      </div>
    </div>`;
  },
  inject() {
    const np = document.querySelector('#panel .night-panel');
    if (!np || np.querySelector('.bt65-card') || !Barter65.tonight()) return;
    const wrap = document.createElement('div'); wrap.innerHTML = Barter65.card();
    const card = wrap.firstElementChild;
    const hs = [...np.querySelectorAll(':scope > h3')];
    const vis = hs.find(h => h.textContent.trim().startsWith('來訪的人'));
    if (vis && vis.nextElementSibling && vis.nextElementSibling.classList.contains('llist')) { vis.nextElementSibling.appendChild(card); return; }
    const lod = hs.find(h => h.textContent.trim().startsWith('今晚的住客'));
    const h = document.createElement('h3'); h.textContent = '來訪的人';
    const list = document.createElement('div'); list.className = 'llist'; list.appendChild(card);
    if (lod) { np.insertBefore(h, lod); np.insertBefore(list, lod); }
    else { const act = np.querySelector(':scope > .actions'); np.insertBefore(h, act); np.insertBefore(list, act); }
  },

  // —— 看貨 ——
  open(say) {
    const S = Barter65.st();
    const left = S.stock.map((o, i) => ({ o, i })).filter(x => !x.o.done);
    const head = `<div class="bt65-head"><img class="pt" src="${portraitURL(BARTER65.look, 4)}" alt=""><div class="bt65-say">${say || (left.length
      ? '「我只換東西。用不到的藥、兵器、飾品、防具都能拿來，算七成價。」'
      : '「東西都換完了，過幾天再來。」') + (!say && Barter65.canRefresh() ? `<br>「山腳下還有貨。出 ${Barter65.refreshCost().toLocaleString()} 文雇腳夫，就換一擔上來。」` : '')}</div></div>`;
    const rows = left.map(({ o, i }) => {
      const d = Barter65.def(o.k, o.id);
      return `<div class="shop-item bt65-offer">${Barter65.icon(o.k, o.id)}<div><b>${Barter65.kindName(o.k)}・${d.name}${o.n > 1 ? ` ×${o.n}` : ''}</b>${Barter65.badge(o.k, o.id)}
        <small>${Barter65.desc(o.k, o.id)}</small><small class="bt65-cost">要拿值 ${Barter65.money(Barter65.need(o))} 的東西來換</small></div>
        <button class="btn sm primary" data-act="bt65pick" data-i="${i}">換這個</button></div>`;
    }).join('');
    const btns = [{ text: '離開' }];
    if (Barter65.canRefresh()) {
      const cost = Barter65.refreshCost();
      btns.unshift({ text: `雇腳夫換一擔（${cost.toLocaleString()} 文・今晚還能 ${BARTER65.refresh.length - Barter65.refN()} 次）`, keep: true, fn: () => Barter65.reroll(), disabled: (G.money || 0) < cost });
    }
    UI.modal(`<h3>夜行貨郎</h3>${head}${rows ? `<div class="shop-list bt65-list">${rows}</div>` : ''}`, btns, { wide: true, cls: 'bt65-modal' });
  },
  desc(k, id) {
    const d = Barter65.def(k, id); if (!d) return '';
    if (k === 'p') return d.desc || '';
    try { return (k === 'w' ? Armory.statText(d) : k === 't' ? Gear.statText(d) : Armor.statText(d)) || d.desc || ''; } catch (e) { return d.desc || ''; }
  },

  // —— 選要拿什麼來換 ——
  pick(i) {
    const S = Barter65.st(), o = S.stock[i]; if (!o || o.done) return Barter65.open();
    Barter65.sel = { i, pick: {} };
    Barter65.goods = Barter65.myGoods();
    const need = Barter65.need(o);
    const grp = { p: [], w: [], t: [], a: [] };
    Barter65.goods.forEach((g, gi) => {
      const d = Barter65.def(g.k, g.id);
      grp[g.k].push(`<div class="bt65-row">${Barter65.icon(g.k, g.id)}<div class="bt65-n"><b>${d.name}</b><small>有 ${g.max} 個・一個算 ${Barter65.money(g.val)}</small></div>
        <div class="bt65-step"><button class="btn sm" data-act="bt65d" data-g="${gi}" data-d="-1">－</button><b id="bt65-c${gi}">0</b><button class="btn sm" data-act="bt65d" data-g="${gi}" data-d="1">＋</button></div></div>`);
    });
    const secs = ['p', 'w', 't', 'a'].filter(k => grp[k].length).map(k => `<h4 class="bt65-h">${Barter65.kindName(k)}</h4>${grp[k].join('')}`).join('');
    const want = `<div class="bt65-want">${Barter65.icon(o.k, o.id)}<div><b>換「${Barter65.name(o.k, o.id)}」${o.n > 1 ? `×${o.n}` : ''}</b>
      <small>要拿值 <b>${Barter65.money(need)}</b> 的東西・目前選了值 <b id="bt65-sum">0</b><span id="bt65-over"></span></small></div></div>`;
    UI.modal(`<h3>拿什麼來換</h3>${want}${secs ? `<div class="bt65-goods">${secs}</div>` : '<p class="hint">身上沒有能換的東西。沒人用的兵器、飾品、防具，和多的藥都可以拿來換。</p>'}`, [
      { text: '返回', fn: () => Barter65.open() },
      { text: '幫我挑', keep: true, fn: () => Barter65.auto(), disabled: !Barter65.goods.length },
      { text: '成交', cls: 'primary', keep: true, fn: () => Barter65.deal(), disabled: true },
    ], { wide: true, cls: 'bt65-modal' });
  },
  adj(gi, d) {
    const g = Barter65.goods[gi]; if (!g || !Barter65.sel) return;
    const key = g.k + ':' + g.id, P = Barter65.sel.pick;
    P[key] = Math.max(0, Math.min(g.max, (P[key] || 0) + d));
    Barter65.refresh();
  },
  refresh() {
    const S = Barter65.st(), o = Barter65.sel && S.stock[Barter65.sel.i]; if (!o) return;
    const P = Barter65.sel.pick;
    Barter65.goods.forEach((g, gi) => { const el = document.getElementById('bt65-c' + gi); if (el) el.textContent = P[g.k + ':' + g.id] || 0; });
    const sum = Barter65.sum(), need = Barter65.need(o), el = document.getElementById('bt65-sum');
    if (el) { el.textContent = Barter65.money(sum); el.classList.toggle('ok', sum >= need); }
    const ov = document.getElementById('bt65-over'); if (ov) ov.textContent = sum > need ? `（多給了 ${Barter65.money(sum - need)}，不找零）` : '';
    const btn = document.querySelector('#modal .modal-btns button[data-i="2"]'); if (btn) btn.disabled = sum < need;
  },
  // 從便宜的湊起，留下貴重的藥
  auto() {
    const S = Barter65.st(), o = Barter65.sel && S.stock[Barter65.sel.i]; if (!o) return;
    const need = Barter65.need(o), P = Barter65.sel.pick = {};
    const cand = Barter65.goods.filter(g => !(g.k === 'p' && BARTER65.keep.includes(g.id))).sort((a, b) => a.val - b.val);
    const K = BARTER65.autoKeep;
    let sum = 0;
    const take = (g, cap) => {
      if (sum >= need) return;
      const key = g.k + ':' + g.id, have = P[key] || 0;
      const n = Math.min(cap - have, Math.ceil((need - sum) / g.val));
      if (n > 0) { P[key] = have + n; sum += n * g.val; }
    };
    // 先拿多的藥，再拿沒人用的裝備，還不夠才動到身上留著的那幾個藥
    for (const g of cand) if (g.k === 'p') take(g, Math.max(0, g.max - K));
    for (const g of cand) if (g.k !== 'p') take(g, g.max);
    for (const g of cand) if (g.k === 'p') take(g, g.max);
    // 湊多了：從貴的那邊往回退，退了還夠就退
    for (const g of [...cand].reverse()) {
      const key = g.k + ':' + g.id;
      while ((P[key] || 0) > 0 && sum - g.val >= need) { P[key]--; sum -= g.val; }
    }
    Barter65.refresh();
    if (sum < need && UI.toast) UI.toast('東西不夠換。九轉還魂丹這類貴重的藥不會自動挑，要用的話請自己加。', 'bad');
  },
  deal() {
    const S = Barter65.st(), o = Barter65.sel && S.stock[Barter65.sel.i];
    if (!o || o.done) return Barter65.open();
    const need = Barter65.need(o), P = Barter65.sel.pick;
    // 再確認一次數量（畫面開著的時候東西可能變了）
    const goods = Barter65.myGoods(), by = {}; for (const g of goods) by[g.k + ':' + g.id] = g;
    let sum = 0; for (const key in P) { const g = by[key], n = P[key] || 0; if (!n) continue; if (!g || n > g.max) return Barter65.pick(Barter65.sel.i); sum += n * g.val; }
    if (sum < need) return Barter65.refresh();
    const gave = [];
    for (const key in P) {
      const n = P[key] || 0; if (!n) continue;
      const [k, id] = key.split(':');
      if (k === 'p') G.potions[id] = Math.max(0, (G.potions[id] || 0) - n);
      else {
        const L = k === 'w' ? (G.gear = G.gear || []) : k === 't' ? Gear.list() : Armor.list();
        for (let m = 0; m < n; m++) { const at = L.lastIndexOf(id); if (at >= 0) L.splice(at, 1); }
      }
      gave.push(`${Barter65.name(k, id)}${n > 1 ? `×${n}` : ''}`);
    }
    if (o.k === 'p') { G.potions = G.potions || {}; G.potions[o.id] = (G.potions[o.id] || 0) + o.n; }
    else if (o.k === 'w') Gear.give('weapon', o.id, true);
    else if (o.k === 't') Gear.give('trinket', o.id, true);
    else Armor.give(o.id, true);
    o.done = true;
    const got = `${Barter65.name(o.k, o.id)}${o.n > 1 ? `×${o.n}` : ''}`;
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('⇄', `跟夜行貨郎用${gave.join('、')}換到「${got}」`);
    Barter65.sel = null;
    try { State.saveNow(); } catch (e) { console.error(e); }
    try { UI.renderNight(); } catch (e) { console.error(e); }
    if (UI.toast) UI.toast(`換到「${got}」`, 'good');
    Barter65.open('「謝啦！」');
  },
};
if (typeof window !== 'undefined') window.Barter65 = Barter65;

(function () {
  if (typeof window === 'undefined' || typeof UI === 'undefined') return;
  const install = () => {
    if (!UI.renderNight || UI.renderNight._bt65) return;
    const rn0 = UI.renderNight;
    UI.renderNight = function () {
      const out = rn0.apply(this, arguments);
      try { Barter65.inject(); } catch (e) { console.error(e); }
      return out;
    };
    UI.renderNight._bt65 = true;
    for (const k in rn0) if (!(k in UI.renderNight)) UI.renderNight[k] = rn0[k];
    UI.onAct(['bt65open', 'bt65pick', 'bt65d'], function (a, ds, _el, next) {
      if (a === 'bt65open') return Barter65.open();
      if (a === 'bt65pick') return Barter65.pick(+ds.i);
      if (a === 'bt65d') return Barter65.adj(+ds.g, +ds.d);
      return next();
    }, 'v65barter.js');
  };
  // 夜晚畫面有些檔案等到 load 才包，這裡排在它們後面
  window.addEventListener('load', () => setTimeout(install, 5));
})();
