// ============================================================
//  v49：探索畫面與製作頁的幾處顯示
//  1. 戰鬥體力那一列：開頭的字換成圖示，三個人排在同一排，體力條跟著寬度伸縮
//  2. 「還有幾處沒探過／有特別的地點／資源」那一行改版：菱形格、旗子（寫「有玄機」）、礦石量表
//  3. 配藥：每張藥方一顆「配藥」鈕，按了跳出視窗，用 －／＋ 調份數；
//     材料不夠而市集（或行商）今天買得到，就問要不要把不足的買齊再配
//  4. 熟練度練滿的菜：圖示外面多一圈金框（菜單的格子、今日菜單、詳細卡、菜譜圖鑑）
//  （載入順序：放最後；只改顯示與操作，不動數值與存檔）
// ============================================================

// ---------- 小圖示 ----------
(function () {
  if (typeof ICON_T === 'undefined') return;
  Object.assign(ICON_T, {
    // 戰鬥體力：一顆心，後面斜插一把刀
    hp49(P) {
      P.l(3.6, 21, 20.4, 4, 'b', 2); P.d(19.4, 2.8, 'e', 1.8, 1.8).d(2.6, 20.4, 'A', 2.2, 2.2);
      ICON_T.heart(P, 0);
    },
    // 旗子
    flag49(P) {
      P.r(5, 2.6, 2, 19, 'b');
      P.t(7, 3.6, 20.6, 7.6, 7, 12.6, 'a'); P.t(7, 5.4, 14, 7.6, 7, 9.8, 'w');
      P.d(4, 21, 'A', 4, 1.4).d(16, 3, 'e', 1.4, 1.4).d(20.6, 12, 'e', 1.2, 1.2);
    },
  });
})();

const V49 = {
  // 用 ICON_T 的圖形畫一個小圖示
  pix(form, cols, size = 16, cls = '', variant = 0) {
    if (typeof document === 'undefined' || typeof ICON_T === 'undefined' || typeof MonPix === 'undefined' || !ICON_T[form]) return '';
    try {
      const k = 'v49pix:' + form + '|' + cols.join('') + '|' + variant;
      let u = PX.urlCache.get(k);
      if (!u) {
        const P = new MonPix(16); ICON_T[form](P, variant);
        const src = P.render(typeof I38 !== 'undefined' ? I38.pal(cols) : { a: cols[0], A: PX.shade(cols[0], -0.35), b: cols[1], w: PX.shade(cols[0], 0.6), e: cols[2] });
        const c = PX.canvas(48, 48), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, 48, 48);
        u = c.toDataURL(); PX.urlCache.set(k, u);
      }
      return `<img class="pxicon ${cls}" src="${u}" width="${size}" height="${size}" alt="">`;
    } catch (e) { return ''; }
  },
};

// ---------- 1. 戰鬥體力：圖示＋同一排 ----------
(function () {
  if (typeof HP42 === 'undefined' || !HP42.barHTML) return;
  const bar0 = HP42.barHTML;
  HP42.barHTML = function (r) {
    let out = bar0.apply(this, arguments);
    if (typeof out !== 'string') return out;
    const ic = V49.pix('hp49', ['#d8483c', '#c8d4e0', '#ffffff'], 18, 'hp49-i');
    if (!ic) return out;
    return out.replace('class="ex-pool hp42-row"', 'class="ex-pool hp42-row hp49"')
      .replace(/<span>(?:生命|戰鬥體力)<\/span>/, `<span class="hp49-k" title="生命">${ic}</span>`);
  };
})();

// ---------- 2. 這一層還剩什麼 ----------
(function () {
  if (typeof Explore === 'undefined' || !Explore.render) return;
  const YC = [['#b07a6a', '#8a4a3a'], ['#e0a070', '#c06a28'], ['#e8cc60', '#b08a20'], ['#b8d878', '#6a9a30'], ['#ffe070', '#e0a020']];
  // 那一行是別的掛鉤在畫完之後才插進去的，所以畫完當下改一次、所有掛鉤跑完再改一次
  const fix = () => {
    try {
      const el = typeof document !== 'undefined' && document.querySelector('#panel .ex-panel .ex44-left:not(.x49)');
      const r = Explore.run, f = el && r && !r.over && r.fi >= 0 && Explore.floorDef(r);
      if (f && f.nodes) {
        const left = Math.max(0, f.nodes - r.nodes);
        const sp = f.special ? Object.keys(f.special).map(Number).some(k => k > r.nodes) : false;
        const y = Explore.yieldNow(r), lv = y >= 0.8 ? 4 : y >= 0.55 ? 3 : y >= 0.35 ? 2 : y >= 0.2 ? 1 : 0;
        const steps = Array.from({ length: f.nodes }, (_, i) => `<i class="${i < r.nodes ? 'done' : ''}"></i>`).join('');
        const ore = V49.pix('ore', [YC[lv][0], YC[lv][1], '#ffffff'], 16);
        el.classList.add('x49');
        el.innerHTML = `<span class="x49-left ${left ? 'on' : ''}" title="${left ? `這一層還有 ${left} 處沒探過` : '這一層都探過了'}"><span class="x49-steps">${steps}</span><span class="x49-lt">${left ? `還有 <b>${left}</b> 處沒探過` : '都探過了'}</span></span>`
          + (sp ? `<span class="x49-sp" title="這一層還有特別的地點">${V49.pix('flag49', ['#ffe070', '#fff4d0', '#ffffff'], 16)}有玄機</span>` : '')
          + `<span class="x49-y y${lv}" title="此地資源：${Explore.yieldText(y)}">${ore}<span class="x49-pips">${Array.from({ length: 5 }, (_, i) => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</span><b>${Explore.yieldText(y)}</b></span>`;
      }
    } catch (e) { }
  };
  const rd0 = Explore.render;
  Explore.render = function () {
    const out = rd0.apply(this, arguments);
    fix();
    if (typeof Promise !== 'undefined' && typeof document !== 'undefined') Promise.resolve().then(fix);
    return out;
  };
})();

// ---------- 3. 配藥：份數視窗、補買材料 ----------
const Brew49 = {
  id: null, n: 1, MAX: 20,
  price(k) { const m = G.market || {}; return m.prices && m.prices[k] != null ? m.prices[k] : m.rare && m.rare[k] && m.rare[k].qty > 0 ? m.rare[k].price : null; },
  // 今天買得到幾份（市集不限量；行商的貨有限）
  stockFor(k) { const m = G.market || {}; return m.prices && m.prices[k] != null ? Infinity : m.rare && m.rare[k] ? Math.max(0, m.rare[k].qty) : 0; },
  // 配 n 份還缺什麼：[{ k, lack, price, ok }]
  lacks(f, n) {
    return Object.keys(f.ing).map(k => ({ k, lack: Math.max(0, f.ing[k] * n - Brew.have(k)) })).filter(x => x.lack > 0)
      .map(x => Object.assign(x, { price: Brew49.price(x.k), ok: Brew49.stockFor(x.k) >= x.lack }));
  },
  // 份數最多調到幾：庫存加上今天買得到的
  cap(f) {
    let n = 1;
    while (n < Brew49.MAX && Brew49.lacks(f, n + 1).every(x => x.ok)) n++;
    return n;
  },
  bodyHTML() {
    const f = Brew.def(Brew49.id), p = POTIONS[Brew49.id], cap = Brew49.cap(f);
    const n = Brew49.n = Math.max(1, Math.min(Brew49.n, cap));
    const L = Brew49.lacks(f, n), no = L.filter(x => !x.ok), cost = L.filter(x => x.ok).reduce((s, x) => s + x.price * x.lack, 0);
    const rows = Object.keys(f.ing).map(k => {
      const need = f.ing[k] * n, have = Brew.have(k), x = L.find(o => o.k === k);
      const tail = !x ? '' : x.ok ? `<small class="b49-buy">缺 ${x.lack}・${x.price} 文一份</small>` : `<small class="b49-no">缺 ${x.lack}・今天買不到</small>`;
      return `<li class="${x ? 'lack' : ''}">${typeof iconImg === 'function' ? iconImg(k, 22) : ''}<b>${U.esc(Brew.name(k))}</b><span class="b49-q">要 ${need}・有 ${have}</span>${tail}</li>`;
    }).join('');
    const note = no.length ? `<p class="b49-note bad">${no.map(x => Brew.name(x.k)).join('、')}今天買不到，材料湊不齊。</p>`
      : L.length ? `<p class="b49-note">材料不夠，不足的可以買，要 ${cost} 文。</p>` : '';
    return `<div class="b49-head">${UI.potionIcon(Brew49.id)}<div><b>${p.name}</b><small>${p.desc}・持有 ${G.potions[Brew49.id] || 0}</small></div></div>
      <ul class="b49-ing">${rows}</ul>${note}
      <div class="b49-step"><span>要配幾份</span><button class="btn b49-pm" data-act="brew49n" data-d="-1" ${n <= 1 ? 'disabled' : ''} aria-label="少一份">－</button><b class="b49-n">${n}</b><button class="btn b49-pm" data-act="brew49n" data-d="1" ${n >= cap ? 'disabled' : ''} aria-label="多一份">＋</button></div>
      <button class="btn primary b49-go" data-act="brew49go" ${no.length ? 'disabled' : ''}>配 ${n} 份</button>`;
  },
  open(id, n) {
    const f = Brew.def(id); if (!f || !Brew.known(id)) return;
    Brew49.id = id; Brew49.n = n || 1;
    UI.modal(`<h2>配藥</h2><div class="b49">${Brew49.bodyHTML()}</div>`, [{ text: '返回' }], { cls: 'b49-modal' });
  },
  redraw() { const el = document.querySelector('#modal .b49'); if (el) el.innerHTML = Brew49.bodyHTML(); else Brew49.open(Brew49.id, Brew49.n); },
  step(d) { Brew49.n = Math.max(1, Brew49.n + (+d || 0)); Brew49.redraw(); },
  done(msg) { UI.closeModal(); UI.toast(msg, 'good'); UI.renderTop(); UI.renderTabBody(); },
  go() {
    const id = Brew49.id, f = Brew.def(id), n = Brew49.n, p = POTIONS[id];
    if (!f) return;
    const L = Brew49.lacks(f, n);
    if (!L.length) { if (Brew.make(id, n)) Brew49.done(`配好了「${p.name}」×${n}`); else UI.toast('藥材不夠', 'bad'); return; }
    if (L.some(x => !x.ok)) { UI.toast(`${L.filter(x => !x.ok).map(x => Brew.name(x.k)).join('、')}今天買不到`, 'bad'); return; }
    const cost = L.reduce((s, x) => s + x.price * x.lack, 0);
    const list = L.map(x => `<li>${typeof iconImg === 'function' ? iconImg(x.k, 22) : ''}<b>${U.esc(Brew.name(x.k))}</b><span class="b49-q">×${x.lack}</span><small>${x.price * x.lack} 文</small></li>`).join('');
    UI.modal(`<h2>要買不足的材料嗎？</h2><p class="hint">配 ${n} 份「${p.name}」還缺這些。</p>
      <ul class="b49-ing b49-shop">${list}</ul>
      <p class="b49-sum ${G.money < cost ? 'bad' : ''}">合計 <b>${cost}</b> 文<small>持有 ${Math.round(G.money)} 文</small></p>`,
      [{ text: '不買', fn: () => Brew49.open(id, n) }, { text: G.money < cost ? '銀兩不足' : '買來配藥', cls: 'primary', disabled: G.money < cost, fn: () => Brew49.buyMake(id, n) }], { cls: 'b49-modal' });
  },
  buyMake(id, n) {
    const f = Brew.def(id), p = POTIONS[id], L = Brew49.lacks(f, n);
    const cost = L.reduce((s, x) => s + (x.price || 0) * x.lack, 0);
    if (L.some(x => !x.ok)) { UI.toast('材料買不齊', 'bad'); return; }
    if (G.money < cost) { UI.toast('銀兩不足！', 'bad'); return; }
    for (const x of L) {
      if (G.market.prices[x.k] != null) State.buy(x.k, x.lack);
      else { const it = G.market.rare[x.k]; G.money -= it.price * x.lack; it.qty -= x.lack; G.stock[x.k] = (G.stock[x.k] || 0) + x.lack; }
    }
    if (Brew.make(id, n)) Brew49.done(`買了材料（${cost} 文），配好了「${p.name}」×${n}`);
    else { UI.toast('藥材不夠', 'bad'); UI.renderTop(); UI.renderTabBody(); }
  },
};

(function () {
  if (typeof Brew === 'undefined' || typeof UI === 'undefined') return;
  // 藥方清單：兩顆「配 N 份」換成一顆「配藥」
  const list0 = Brew.listHTML;
  Brew.listHTML = function () {
    const out = list0.apply(this, arguments);
    if (typeof out !== 'string') return out;
    return out.replace(/<span class="shop-buys">(?:\s*<button class="btn sm" data-act="brewMake" data-id="([^"]+)"[^>]*>[^<]*<\/button>)+\s*<\/span>/g,
      (m, id) => `<span class="shop-buys"><button class="btn sm" data-act="brew49" data-id="${id}">配藥</button></span>`);
  };
  UI.onAct(['brew49', 'brew49n', 'brew49go'], function (a, ds, _el, next) {
    ds = ds || {};
    if (a === 'brew49') { Brew49.open(ds.id, 1); return; }
    if (a === 'brew49n') { Brew49.step(ds.d); return; }
    if (a === 'brew49go') { Brew49.go(); return; }
    return next();
  }, 'v49ui.js');
})();

// ---------- 4. 熟練度練滿的菜：圖示外面一圈金框 ----------
const Ms49 = {
  full(id) { try { const r = G && G.recipes && G.recipes[id]; return !!(r && r.mastery >= 100); } catch (e) { return false; } },
  // 把這段 HTML 裡的第一張圖示包進金框
  wrap(html) { return html.replace(/<img class="pxicon[^>]*>/, m => `<span class="ms49f" title="熟練度已滿">${m}</span>`); },
};

(function () {
  if (typeof UI === 'undefined') return;
  // 菜單頁的格子
  if (typeof Menu42 !== 'undefined' && Menu42.cell) {
    const c0 = Menu42.cell;
    Menu42.cell = function (id) {
      const out = c0.apply(this, arguments);
      return typeof out === 'string' && Ms49.full(id) ? Ms49.wrap(out.replace('class="mg42c ', 'class="mg42c ms49 ')) : out;
    };
    // 詳細卡
    if (Menu42.detail) {
      const d0 = Menu42.detail;
      Menu42.detail = function (id) {
        const out = d0.apply(this, arguments);
        return typeof out === 'string' && Ms49.full(id) ? Ms49.wrap(out) : out;
      };
    }
  }
  // 今日菜單的格子
  if (UI.tabMenu) {
    const tm0 = UI.tabMenu;
    UI.tabMenu = function () {
      const out = tm0.apply(this, arguments);
      if (typeof out !== 'string') return out;
      return out.replace(/(<div class="mslot" data-act="menuToggle" data-id="([^"]+)"[^>]*>)(<img class="pxicon[^>]*>)/g,
        (m, head, id, img) => Ms49.full(id) ? `${head}<span class="ms49f" title="熟練度已滿">${img}</span>` : m);
    };
  }
  // 菜譜圖鑑
  for (const fn of ['tabResearch', 'bookHTML', 'cookbookHTML']) {
    if (typeof UI[fn] !== 'function') continue;
    const f0 = UI[fn];
    UI[fn] = function () {
      const out = f0.apply(this, arguments);
      if (typeof out !== 'string') return out;
      return out.replace(/(<div class="book " data-act="bookSrc" data-id="([^"]+)"[^>]*>)(<img class="pxicon[^>]*>)/g,
        (m, head, id, img) => Ms49.full(id) ? `${head}<span class="ms49f" title="熟練度已滿">${img}</span>` : m);
    };
  }
})();
