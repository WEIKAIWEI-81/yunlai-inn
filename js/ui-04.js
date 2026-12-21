// 介面第 4 包：原本的 5 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v49ui、v55sum、v55tip、v56ui、v65shop

;
// ===== [v49ui.js] 戰鬥體力列、配藥視窗、熟練百分百金框 =====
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
  const bar0 = Layers.below('HP42.barHTML', 'v49ui', HP42);
  Layers.add('HP42.barHTML', 'v49ui', function (r) {
    let out = bar0.apply(this, arguments);
    if (typeof out !== 'string') return out;
    const ic = V49.pix('hp49', ['#d8483c', '#c8d4e0', '#ffffff'], 18, 'hp49-i');
    if (!ic) return out;
    return out.replace('class="ex-pool hp42-row"', 'class="ex-pool hp42-row hp49"')
      .replace(/<span>(?:生命|戰鬥體力)<\/span>/, `<span class="hp49-k" title="生命">${ic}</span>`);
  }, HP42);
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
    } catch (e) { Dbg.err(e); }
  };
  const rd0 = Layers.below('Explore.render', 'v49ui', Explore);
  Layers.add('Explore.render', 'v49ui', function () {
    const out = rd0.apply(this, arguments);
    fix();
    if (typeof Promise !== 'undefined' && typeof document !== 'undefined') Promise.resolve().then(fix);
    return out;
  }, Explore);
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
  const list0 = Layers.below('Brew.listHTML', 'v49ui', Brew);
  Layers.add('Brew.listHTML', 'v49ui', function () {
    const out = list0.apply(this, arguments);
    if (typeof out !== 'string') return out;
    return out.replace(/<span class="shop-buys">(?:\s*<button class="btn sm" data-act="brewMake" data-id="([^"]+)"[^>]*>[^<]*<\/button>)+\s*<\/span>/g,
      (m, id) => `<span class="shop-buys"><button class="btn sm" data-act="brew49" data-id="${id}">配藥</button></span>`);
  }, Brew);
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
    const c0 = Layers.below('Menu42.cell', 'v49ui', Menu42);
    Layers.add('Menu42.cell', 'v49ui', function (id) {
      const out = c0.apply(this, arguments);
      return typeof out === 'string' && Ms49.full(id) ? Ms49.wrap(out.replace('class="mg42c ', 'class="mg42c ms49 ')) : out;
    }, Menu42);
    // 詳細卡
    if (Menu42.detail) {
      const d0 = Layers.below('Menu42.detail', 'v49ui', Menu42);
      Layers.add('Menu42.detail', 'v49ui', function (id) {
        const out = d0.apply(this, arguments);
        return typeof out === 'string' && Ms49.full(id) ? Ms49.wrap(out) : out;
      }, Menu42);
    }
  }
  // 今日菜單的格子
  if (UI.tabMenu) {
    const tm0 = Layers.below('UI.tabMenu', 'v49ui', UI);
    Layers.add('UI.tabMenu', 'v49ui', function () {
      const out = tm0.apply(this, arguments);
      if (typeof out !== 'string') return out;
      return out.replace(/(<div class="mslot" data-act="menuToggle" data-id="([^"]+)"[^>]*>)(<img class="pxicon[^>]*>)/g,
        (m, head, id, img) => Ms49.full(id) ? `${head}<span class="ms49f" title="熟練度已滿">${img}</span>` : m);
    }, UI);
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

;
// ===== [v55sum.js] 戰鬥結算加小圖示與用語 =====
// ============================================================
//  v55 戰鬥結算的小修
//  ・擊倒、會心、回復、承受、閃避前面放像素小圖示
//  ・「受到的傷害」改成「敵方對我方造成的傷害」，一看就知道是誰打了我們多少
// ============================================================
const Sum55 = {
  PAL: { k: '#2a1a10', w: '#f4ecd8', y: '#e89a20', Y: '#ffe070', W: '#ffffff', g: '#3e9a44', G: '#a8f090', s: '#6a82a8', S: '#c8d8f0', c: '#58b4e0', C: '#c8f0ff' },
  ICON: {
    kills: ['..kkkkk..', '.kwwwwwk.', 'kwwwwwwwk', 'kwkkwkkwk', 'kwkkwkkwk', 'kwwwkwwwk', '.kwwwwwk.', '..kwkwk..', '..kkkkk..'],
    crit: ['....y....', '....y....', '.y.yYy.y.', '..yYYYy..', 'yyYYWYYyy', '..yYYYy..', '.y.yYy.y.', '....y....', '....y....'],
    heal: ['..kkkkk..', '..kgggk..', 'kkkgGgkkk', 'kgggGgggk', 'kgGGGGGgk', 'kgggGgggk', 'kkkgGgkkk', '..kgggk..', '..kkkkk..'],
    hitOn: ['kkkkkkkkk', 'ksssSsssk', 'ksssSsssk', 'ksssSsssk', 'ksssSsssk', '.kssSssk.', '.kssSssk.', '..ksSsk..', '...kkk...'],
    dodge: ['.cccccC..', 'c......C.', '......c..', '.ccccC...', '.........', 'cccccccC.', '.......c.', '..ccc..c.', '.....cc..'],
  },
  url: {},
  img(k) {
    if (typeof document === 'undefined') return '';
    if (!Sum55.url[k]) {
      const rows = Sum55.ICON[k], S = 3, c = document.createElement('canvas'); c.width = 9 * S; c.height = 9 * S;
      const g = c.getContext('2d');
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const p = Sum55.PAL[row[i]]; if (p) { g.fillStyle = p; g.fillRect(i * S, j * S, S, S); } } });
      Sum55.url[k] = c.toDataURL();
    }
    return `<img class="ic55" src="${Sum55.url[k]}" width="13" height="13" alt="">`;
  },
  NAME: { 擊倒: 'kills', 會心: 'crit', 回復: 'heal', 承受: 'hitOn', 閃避: 'dodge' },
};

(function () {
  if (typeof Fall42 === 'undefined' || !Fall42.reportHTML) return;
  const rh0 = Layers.below('Fall42.reportHTML', 'v55sum', Fall42);
  Layers.add('Fall42.reportHTML', 'v55sum', function () {
    let h = rh0.apply(this, arguments);
    h = h.replace(/<span>(擊倒|會心|回復|承受|閃避) <b>/g, (m, k) => `<span>${Sum55.img(Sum55.NAME[k])}${k} <b>`);
    h = h.replace('<h3>受到的傷害<small>', '<h3>敵方對我方造成的傷害<small>');
    return h;
  }, Fall42);
})();

;
// ===== [v55tip.js] 遊戲自己的說明框 =====
// ============================================================
//  v55 說明框：不用瀏覽器內建的 title 小框，全部改成遊戲自己的說明框
//  ・畫面上出現 title 的地方，一律搬到 data-tip（瀏覽器就不會跳內建小框）
//  ・滑鼠停一下就在旁邊跳出說明框；移開、畫面換掉時收起
//  ・手機照舊：點文字跳出、按鈕長按（Tip33）
// ============================================================
const Tip55 = {
  cur: null, timer: 0, poll: 0, DELAY: 260,
  // title → data-tip（沒有 aria-label 的補一個，讀螢幕的程式照樣念得到）
  move(el) {
    const v = el.getAttribute('title');
    if (v == null) return;
    el.removeAttribute('title');
    if (!v.trim()) { el.removeAttribute('data-tip'); return; }
    el.setAttribute('data-tip', v);
    if (!el.hasAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', v);
  },
  sweep(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.hasAttribute('title')) Tip55.move(root);
    root.querySelectorAll('[title]').forEach(Tip55.move);
  },
  box() {
    let d = typeof Tip33 !== 'undefined' ? Tip33.el : Tip55.el;
    if (!d) {
      d = document.createElement('div'); d.id = 'tip33'; d.hidden = true; document.body.appendChild(d);
      if (typeof Tip33 !== 'undefined') Tip33.el = d; else Tip55.el = d;
    }
    return d;
  },
  show(el) {
    const text = el.getAttribute('data-tip');
    if (!text || !el.isConnected) return;
    const d = Tip55.box();
    d.textContent = text; d.hidden = false; d.classList.add('t55');
    const r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    d.style.left = '0px'; d.style.top = '0px';
    const w = d.offsetWidth, h = d.offsetHeight;
    let x = Math.round(r.left + r.width / 2 - w / 2), y = Math.round(r.top - h - 6);
    if (y < 4) y = Math.round(r.bottom + 6);
    if (y + h > vh - 4) y = Math.max(4, vh - h - 4);
    x = Math.max(4, Math.min(vw - w - 4, x));
    d.style.left = x + 'px'; d.style.top = y + 'px';
    if (typeof Tip33 !== 'undefined') clearTimeout(Tip33.timer);
    clearInterval(Tip55.poll);
    // 停著的東西被重畫掉、或滑鼠已經不在上面，就收起來
    Tip55.poll = setInterval(() => { if (!Tip55.cur || !Tip55.cur.isConnected || !Tip55.cur.matches(':hover')) Tip55.hide(); }, 250);
  },
  hide() {
    clearTimeout(Tip55.timer); clearInterval(Tip55.poll);
    Tip55.cur = null;
    const d = typeof Tip33 !== 'undefined' ? Tip33.el : Tip55.el;
    if (d) d.hidden = true;
  },
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  // Tip33 讀 title 的地方也改讀 data-tip
  if (typeof Tip33 !== 'undefined') Tip33.textOf = (el) => el.getAttribute('data-tip') || el.getAttribute('title') || '';
  const start = () => {
    Tip55.sweep(document.body);
    // 沒有瀏覽器的環境（無頭測試）到這裡為止，不要丟錯誤讓同一支檔案後面的段落跟著停掉
    if (typeof MutationObserver === 'undefined') return;
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'attributes') { if (m.target.nodeType === 1 && m.target.hasAttribute('title')) Tip55.move(m.target); continue; }
        for (const n of m.addedNodes) if (n.nodeType === 1) Tip55.sweep(n);
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['title'] });
    // 滑鼠：停一下才跳
    document.addEventListener('mouseover', (e) => {
      if (matchMedia('(pointer: coarse)').matches) return;
      const el = e.target.closest && e.target.closest('[data-tip]');
      if (el === Tip55.cur) return;
      Tip55.hide();
      if (!el) return;
      Tip55.cur = el;
      Tip55.timer = setTimeout(() => { if (Tip55.cur === el) Tip55.show(el); }, Tip55.DELAY);
    }, true);
    document.addEventListener('mousedown', () => Tip55.hide(), true);
    window.addEventListener('scroll', () => Tip55.hide(), true);
    window.addEventListener('blur', () => Tip55.hide());
  };
  if (document.body) start(); else window.addEventListener('DOMContentLoaded', start);
}

;
// ===== [v56ui.js] 屬性方塊與弱／抗顯示（v84 圖鑑每個屬性直接寫傷害百分比，例如 水 140%，不寫弱／抗 =====
// ============================================================
//  v56：屬性的畫面
//  ・戰鬥的敵人卡：名字旁邊一個屬性小方塊，多一行「弱／抗」（v100：一般妖物也有，原本只有頭目）
//    （滑過去或點一下看各屬性的抗性）
//  ・妖物圖鑑：遇過的妖物多一行屬性與各屬性的抗性
//    （v84：圖鑑每格直接寫傷害百分比，例如「水 140%」「火 60%」，不寫弱／抗；戰鬥中不寫數字）
//  ・技能圖示右下角一個屬性色點；技能說明寫出屬性
//  ・兵器、防具的屬性：v100 起不寫在能力文字裡，改成名字前面一個屬性方塊（v100ui.js），圖示的滑鼠說明寫出屬性
// ============================================================
const EL56UI = {
  COL: { jin: '#e8c838', mu: '#58b048', shui: '#4a90e0', huo: '#e85030', tu: '#b08040', xian: '#bfeef4', mo: '#9050c0', wu: '#a8a8a8' },
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t); },
  chip(el, cls = '') { return `<i class="el56 el-${el} ${cls}">${EL56.NAME[el]}</i>`; },
  // 某個屬性打這隻妖物算「弱／抗／無效」（不寫數字）；頭目「全部略有抵抗」那一層不算抗，只標特別抗的
  kind(id, k, R) {
    R = R || EL56.res(id);
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null, o = EL56.RES[id] || (d && d.echo && EL56.RES[d.echo]);
    const base = Math.min(100, (o && o.base) || 100);
    return R[k] === 0 ? 'zero' : R[k] > 100 ? 'up' : R[k] < base ? 'dn' : '';
  },
  resText(id) {
    const R = EL56.res(id), L = { up: [], dn: [], zero: [] };
    for (const k of EL56.KEYS) { const t = EL56UI.kind(id, k, R); if (t) L[t].push(EL56.NAME[k]); }
    return [L.up.length ? '弱：' + L.up.join('、') : '', L.dn.length ? '抗：' + L.dn.join('、') : '', L.zero.length ? '無效：' + L.zero.join('、') : ''].filter(Boolean).join('\n');
  },
  tipOf(id) { const t = EL56UI.resText(id); return `${EL56.NAME[EL56.monEl(id)]}屬性${t ? '\n' + t : ''}`; },
  // 敵人名字旁邊的小方塊（帶說明）
  monChip(id) { return `<i class="el56 el-${EL56.monEl(id)}" data-tip="${EL56UI.esc(EL56UI.tipOf(id))}">${EL56.NAME[EL56.monEl(id)]}</i>`; },
  // 頭目卡的「弱／抗」
  weakRow(id) {
    const R = EL56.res(id), G = { up: [], dn: [], zero: [] };
    for (const k of EL56.KEYS) { const t = EL56UI.kind(id, k, R); if (t) G[t].push(k); }
    if (!G.up.length && !G.dn.length && !G.zero.length) return '';
    const part = (lab, L, cls) => (L.length ? `<span class="rs56-g ${cls}"><em>${lab}</em>${L.map((k) => EL56UI.chip(k)).join('')}</span>` : '');
    return `<div class="rs56-row">${part('弱', G.up, 'up')}${part('抗', G.dn, 'dn')}${part('無效', G.zero, 'zero')}</div>`;
  },
  // 圖鑑：八個屬性的抗性
  // v84：每格直接寫這個屬性打牠的傷害百分比（例如 水 140%、火 60%，無效是 0%），不寫弱／抗。顏色照弱、抗分。戰鬥中仍然只有弱／抗
  grid(id) {
    const R = EL56.res(id);
    const cells = EL56.KEYS.map((k) => {
      const t = EL56UI.kind(id, k, R), v = Math.round(Number.isFinite(R[k]) ? R[k] : 100);
      return `<span class="rs56 ${t}">${EL56UI.chip(k)}<b class="rs84p">${v}%</b></span>`;
    }).join('');
    return `<div class="bx-row rs56-bx"><b>屬性</b>${EL56UI.chip(EL56.monEl(id), 'big')}<div class="rs56-grid">${cells}</div></div>`;
  },
  // 敵人卡加上屬性
  decorate() {
    if (typeof document === 'undefined') return;
    const r = Explore.run; if (!r || r.arena) return;
    const b = r.battle, en = !b && r.encounter ? r.encounter : null;
    const mainId = b ? b.id : en ? en.spec.id : null;
    if (!mainId) return;
    const adds = b ? (b.adds || []) : en ? (en.spec.adds || []) : [];
    document.querySelectorAll('.ex-enemy').forEach((box) => {
      if (!box.querySelector(':scope > .el56')) {
        const lv = box.querySelector(':scope > .lv');
        if (lv) lv.insertAdjacentHTML('afterend', EL56UI.monChip(mainId));
      }
      // 「火焰」類妖物本身就是火屬性：名字旁已經有火的屬性方塊，就不再多一個「火」的標籤
      if (EL56.monEl(mainId) === 'huo' && typeof TAG_NAMES !== 'undefined') box.querySelectorAll(':scope > .chip').forEach((c) => { if (c.textContent === TAG_NAMES.fire) c.remove(); });
      if (ENEMIES[mainId] && !box.querySelector('.rs56-row')) {   // v100：一般妖物也顯示
        const row = EL56UI.weakRow(mainId);
        if (row) { const hp = box.querySelector(':scope > .ex-hp'); if (hp) hp.insertAdjacentHTML('beforebegin', row); else { const ad = box.querySelector('.ex-adds, .sub'); if (ad) ad.insertAdjacentHTML('beforebegin', row); else box.insertAdjacentHTML('beforeend', row); } }
      }
      box.querySelectorAll('.ex-adds').forEach((wrap) => {
        [...wrap.querySelectorAll(':scope > .ex-add')].forEach((el, i) => {
          const a = adds[i]; if (!a || el.querySelector('.el56')) return;
          const sm = el.querySelector('small');
          if (sm) sm.insertAdjacentHTML('afterend', EL56UI.monChip(a.id)); else el.insertAdjacentHTML('beforeend', EL56UI.monChip(a.id));
        });
      });
    });
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  // —— 戰鬥畫面 ——
  const rn0 = Layers.below('Explore.render', 'v56ui', Explore);
  Layers.add('Explore.render', 'v56ui', function () {
    const out = rn0.apply(this, arguments);
    try { EL56UI.decorate(); } catch (e) { Dbg.err(e); }
    return out;
  }, Explore);
  // —— 妖物圖鑑 ——
  if (typeof Bestiary !== 'undefined' && Bestiary.detail) {
    const bd0 = Layers.below('Bestiary.detail', 'v56ui', Bestiary);
    Layers.add('Bestiary.detail', 'v56ui', function (id) {
      const h = bd0.apply(this, arguments);
      try {
        if (!id || typeof h !== 'string' || !Bestiary.get(id) || !ENEMIES[id]) return h;
        const at = '<div class="bx-row"><b>出沒</b>';
        return h.includes(at) ? h.replace(at, EL56UI.grid(id) + at) : h;
      } catch (e) { return h; }
    }, Bestiary);
  }
  // —— 技能圖示：右下角一個屬性色點；說明寫出屬性 ——
  if (typeof SKI47 !== 'undefined') {
    const cv0 = Layers.below('SKI47.canvas', 'v56ui', SKI47);
    Layers.add('SKI47.canvas', 'v56ui', function (s) {
      const src = cv0.apply(this, arguments);
      const el = EL56.skillEl(s);
      if (!el || typeof document === 'undefined') return src;
      try {
        const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
        const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0);
        const w = c.width, h = c.height;
        g.fillStyle = '#1a1018'; g.fillRect(w - 5, h - 5, 5, 5);
        g.fillStyle = EL56UI.COL[el]; g.fillRect(w - 4, h - 4, 3, 3);
        return c;
      } catch (e) { return src; }
    }, SKI47);
    // 技能的簡易說明：技能說明的第一句（去掉升級加成那段）
    SKI47.brief = function (s) {
      if (!s) return '';
      let d = typeof s.desc === 'function' ? s.desc() : s.desc;
      d = String(d || '').replace(/<[^>]*>/g, '').replace(/〔[^〕]*〕/g, '').trim();
      d = d.split('；')[0].replace(/[。，、：]$/, '');
      if (d.length > 38) { const cut = Math.max(d.lastIndexOf('，', 38), d.lastIndexOf('、', 38)); d = cut > 12 ? d.slice(0, cut) : d.slice(0, 38) + '…'; }
      return d;
    };
    SKI47.tip = function (s, id, extra) {
      const b = SKI47.brief(s);
      return `${s.name}（${SKI47.label(s, id)}）${extra || ''}${b ? '\n' + b : ''}`;
    };
    const im0 = Layers.below('SKI47.img', 'v56ui', SKI47);
    Layers.add('SKI47.img', 'v56ui', function (s, id) {
      const h = im0.apply(this, arguments);
      if (!h || !s) return h;
      return h.replace(/ title="[^"]*"/, ` title="${EL56UI.esc(SKI47.tip(s, id))}"`);
    }, SKI47);
    const lb0 = Layers.below('SKI47.label', 'v56ui', SKI47);
    Layers.add('SKI47.label', 'v56ui', function (s) {
      const t = lb0.apply(this, arguments);
      const el = EL56.skillEl(s);
      return el ? `${t}・${EL56.NAME[el]}屬性` : t;
    }, SKI47);
  }
  // —— 兵器、防具 ——
  if (typeof Armory !== 'undefined' && Armory.statText) {
    const st0 = Layers.below('Armory.statText', 'v56ui', Armory);
    Layers.add('Armory.statText', 'v56ui', function (w) {
      const t = st0.apply(this, arguments);
      const k = w && (w.id || Object.keys(WEAPONS).find((x) => WEAPONS[x] === w));
      const el = k && EL56.WEAPON[k];
      return el && el !== 'wu' && EL56UI.gearText ? `${t}${t ? '・' : ''}${EL56.NAME[el]}屬性` : t;   // v100：平常不寫（名字前面有屬性方塊）
    }, Armory);
  }
  // 兵器、防具的小圖示：滑鼠移上去看名稱、能力和屬性
  // v130b：說明文字裡可能有帶 data-tip 的小標籤（冶煉的特殊能力），提示是純文字，換成「名字（說明）」，其他標籤拿掉
  const plain = (t) => String(t || '').replace(/<span[^>]*data-tip="([^"]*)"[^>]*>([\s\S]*?)<\/span>/g, '$2（$1）').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const iconTip = (h, name, txt) => (typeof h === 'string' && !/ title=/.test(h) ? h.replace(/^<(\w+)/, `<$1 title="${EL56UI.esc(name + (txt ? '\n' + plain(txt) : ''))}"`) : h);
  const elTxt = (el) => (el && el !== 'wu' ? `・${EL56.NAME[el]}屬性` : '');
  const keyOf = (D, x) => x && (x.id || (D && Object.keys(D).find((k) => D[k] === x)));
  if (typeof Armory !== 'undefined' && Armory.icon) {
    const ic0 = Layers.below('Armory.icon', 'v56ui', Armory);
    Layers.add('Armory.icon', 'v56ui', function (w) { const h = ic0.apply(this, arguments); try { return w && w.name ? iconTip(h, w.name, Armory.statText(w) + elTxt(EL56.WEAPON[keyOf(WEAPONS, w)])) : h; } catch (e) { return h; } }, Armory);
  }
  if (typeof Armor !== 'undefined' && Armor.icon) {
    const ia0 = Layers.below('Armor.icon', 'v56ui', Armor);
    Layers.add('Armor.icon', 'v56ui', function (a) { const h = ia0.apply(this, arguments); try { return a && a.name ? iconTip(h, a.name, (Armor.statText ? Armor.statText(a) : '') + elTxt(EL56.ARMOR[keyOf(typeof ARMORS !== 'undefined' ? ARMORS : null, a)])) : h; } catch (e) { return h; } }, Armor);
  }
  if (typeof Armor !== 'undefined' && Armor.statText) {
    const sa0 = Layers.below('Armor.statText', 'v56ui', Armor);
    Layers.add('Armor.statText', 'v56ui', function (a) {
      const t = sa0.apply(this, arguments);
      const k = a && (a.id || (typeof ARMORS !== 'undefined' && Object.keys(ARMORS).find((x) => ARMORS[x] === a)));
      const el = k && EL56.ARMOR[k];
      return el && el !== 'wu' && EL56UI.gearText ? `${t}${t ? '・' : ''}${EL56.NAME[el]}屬性` : t;   // v100：平常不寫
    }, Armor);
  }
})();

;
// ===== [v65shop.js] 魄商店商品的說明提示 =====
// ============================================================
//  v65：魄商店的商品，滑鼠停在上面會跳出說明（手機長按）
//  ・說明放在包住按鈕的外框上，換不起、已經換過的灰色按鈕也看得到
// ============================================================
const SHOP65 = {
  // 每樣商品的說明；沒寫的就用藥品或寶物本身的說明
  tip: {
    warp: () => (typeof WARP !== 'undefined' && WARP.desc) || '夜間出門時，直接到這張地圖去過的任何一層。',
    elixir: () => POTIONS.elixir && POTIONS.elixir.desc,
    seed: () => {
      const d = typeof CROPS !== 'undefined' && CROPS.huiguang ? CROPS.huiguang.days : 16;
      return `種在田裡，${d} 天後收成迴光果，能拿來做仙膳。`;
    },
    pill: () => typeof RELICS !== 'undefined' && RELICS.pill ? `${RELICS.pill.desc}。` : '',
    wudao: () => POTIONS.wudao && POTIONS.wudao.desc,
    orb39: () => '捏碎之後，打倒過的祕境頭目會回到原來的地方。',
    qidailing: () => `${POTIONS.qidailing.desc}出門前要放進「藥品」框。`,   // v170：奇袋鈴（battle-11 的 [v170summon]）
  },
  text(id) {
    try {
      const f = SHOP65.tip[id];
      const t = f ? f() : (typeof POTIONS !== 'undefined' && POTIONS[id] && POTIONS[id].desc);
      return t ? String(t) : '';
    } catch (e) { return ''; }
  },
  esc(s) { return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); },
};

(function () {
  if (typeof PoShop === 'undefined' || !PoShop.html || PoShop.html._s65) return;
  const h0 = Layers.below('PoShop.html', 'v65shop', PoShop);
  Layers.add('PoShop.html', 'v65shop', function () {
    const h = h0.apply(this, arguments);
    if (typeof h !== 'string') return h;
    // 把每顆換物按鈕包進一個帶說明的外框
    return h.replace(/<button class="btn small po-good"[^>]*data-id="([^"]+)"[^>]*>[\s\S]*?<\/button>/g, (m, id) => {
      const t = SHOP65.text(id);
      return t ? `<span class="po-tw" data-tip="${SHOP65.esc(t)}">${m}</span>` : m;
    });
  }, PoShop);
  PoShop.html._s65 = true;
})();
