// 介面第 6 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v110pick、v112dex

;
// ===== [v110pick.js] 戰鬥中點妖物（畫布或介紹下面同夥那一排，`UI.onAct('pick110')`），主介紹換成那一隻：load 後… =====
// 用途：戰鬥中點妖物（畫布或介紹下面同夥那一排，`UI.onAct('pick110')`），主介紹換成那一隻：load 後 950ms 包 `Explore.render`（最外面），畫的時候把 `r.battle` 暫時換成 `Pick110.view` 的檢視物件，try/finally 換回；包 `Explore.draw` 在選的那隻外面畫四角框；倒下或逃走自動換回帶頭的；比武、頭目登場中、無頭不動
// ============================================================
//  v110：戰鬥時點妖物，下面的主介紹就換成那一隻
//  ・祕境戰鬥中點畫面上的妖物圖（手機點一下也可以），或點介紹下面同夥那一排的名字，就選那一隻
//  ・主介紹（名字、等級、屬性、弱／抗、招式、生命）換成被點的那隻；原本帶頭的那隻移到同夥那一排，點它可以換回來
//  ・被點的那隻在畫面上有四角框的選取記號，同夥那一排也框起來
//  ・被點的那隻倒下或逃走，自動換回帶頭的；帶頭的倒下時照原本的樣子顯示
//  ・作法：Explore.render 最外面包一層，畫介紹的那段時間把 r.battle 暫時換成「被點那隻」的檢視物件（Object.create 原本的戰鬥，
//    名字、生命、屬性等欄位換成被點的那隻），畫完一定換回來（try/finally），戰鬥邏輯完全不碰
//  ・比武、頭目登場動畫播放中、無頭模擬都不動；頭目登場點畫面跳過照舊（那時候蓋在畫面上的是 v87 自己的圖層）
//  （包 Explore.render、Explore.draw（load 後 950ms，最外面）；按鈕 UI.onAct('pick110')；樣式在 css/v110.css）
// ============================================================
const Pick110 = {
  b: null,        // 這個選擇屬於哪一場戰鬥
  a: null,        // 被點的同夥（null＝帶頭的）
  on: false,      // 這場戰鬥玩家點過（點過才畫選取記號）
  alive(x) { return !!x && x.hp > 0 && !x.fled; },
  ok() {
    if (typeof Explore === 'undefined' || Explore.headless) return null;
    const r = Explore.run, b = r && r.battle;
    if (!r || !b || r.arena || r.over || b.over) return null;
    if (typeof Entry87 !== 'undefined' && Entry87.cur) return null;   // 頭目登場中
    return b;
  },
  // 現在要顯示哪一隻（null＝帶頭的）。被點的倒下就換回帶頭的
  cur(b) {
    if (!b || Pick110.b !== b) { Pick110.b = b || null; Pick110.a = null; Pick110.on = false; return null; }
    if (Pick110.a && (!Pick110.alive(Pick110.a) || !(b.adds || []).includes(Pick110.a))) Pick110.a = null;
    if (!Pick110.alive(b)) return null;
    return Pick110.a;
  },
  select(b, a) {
    if (!b) return;
    if (Pick110.b !== b) { Pick110.b = b; Pick110.on = false; }
    Pick110.a = a && a !== b && Pick110.alive(a) ? a : null;
    Pick110.on = true;
    try { if (typeof Sfx !== 'undefined' && Sfx.play) Sfx.play('score_ok'); } catch (e) { }
    if (typeof Explore !== 'undefined' && Explore.render) Explore.render();
  },
  // 畫介紹用的檢視物件：被點的那隻當主角，帶頭的放到同夥那一排它的位置
  view(b, a) {
    const lead = { id: b.id, d: b.d, L: b.L, name: b.name, hp: b.hp, hpMax: b.hpMax, stun: b.stun, tags: b.tags, lead110: true };
    const v = Object.create(b);
    Object.assign(v, {
      id: a.id, d: a.d || ENEMIES[a.id], L: a.L, name: a.name || (ENEMIES[a.id] || {}).name, hp: a.hp, hpMax: a.hpMax,
      stun: !!a.stun, tags: a.tags || [], el86: a.el86 || false, elite: !!a.elite, boss: false,
      charging: !!a.charging, mech: a.mech || null, broken: !!a.broken,
      adds: (b.adds || []).map(x => (x === a ? lead : x)), view110: true, real110: b, sel110: a,
    });
    return v;
  },
  // 介紹下面同夥那一排：每格可以點、標出選了誰
  decorate(b, v) {
    if (typeof document === 'undefined') return;
    const box = document.querySelector('#panel .ex-enemy'); if (!box) return;
    const list = (v || b).adds || [];
    if (v) box.classList.add('pk110-v');
    let tg = null; try { tg = Explore.target(b); } catch (e) { }
    [...box.querySelectorAll('.ex-adds > .ex-add')].forEach((el, i) => {
      const x = list[i]; if (!x) return;
      const real = x.lead110 ? b : x;
      if (v) el.classList.toggle('tg', real === tg);   // 「下一個要打誰」的記號照真正的戰鬥算
      if (!Pick110.alive(real)) return;
      el.setAttribute('data-act', 'pick110');
      el.setAttribute('data-i', x.lead110 ? '-1' : String((b.adds || []).indexOf(x)));
      el.classList.add('pk110');
      if (x.lead110) el.classList.add('pk110-lead');
    });
    if (v && !box.querySelector('.pk110-note')) {
      const nb = box.querySelector(':scope > b');
      if (nb) nb.insertAdjacentHTML('beforebegin', '<span class="pk110-note">選取中</span>');
    }
  },

  // ---------- 畫面上的點擊 ----------
  // 畫布座標（320×180）上點到哪一隻：同夥先判斷（比較小、在前面），再看帶頭的
  hit(b, x, y) {
    let best = null, bd = 1e9;
    const test = (u) => {
      let p; try { p = Explore.foePos(u); } catch (e) { p = null; }
      if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
      const h = p.h || 48, w = u === b ? h : (Explore.addW ? Explore.addW(u.id, b.boss) : h);
      const dx = Math.abs(x - p.x) / (w / 2 + 4), dy = Math.abs(y - p.y) / (h / 2 + 6);
      if (dx <= 1 && dy <= 1) { const s = dx + dy + (u === b ? 0.6 : 0); if (s < bd) { bd = s; best = u; } }
    };
    for (const a of b.adds || []) if (Pick110.alive(a)) test(a);
    if (Pick110.alive(b)) test(b);
    return best;
  },
  tap(ev) {
    const b = Pick110.ok(); if (!b) return;
    const cv = ev.currentTarget || document.getElementById('scene'); if (!cv) return;
    const R = cv.getBoundingClientRect(); if (!R.width || !R.height) return;
    const x = (ev.clientX - R.left) / R.width * 320, y = (ev.clientY - R.top) / R.height * 180;
    const u = Pick110.hit(b, x, y);
    if (!u) return;
    Pick110.select(b, u === b ? null : u);
  },

  // ---------- 選取記號（四角框） ----------
  mark(g) {
    const b = Pick110.ok(); if (!b || !Pick110.on) return;
    const a = Pick110.cur(b), u = a || b;
    if (!Pick110.alive(u)) return;
    let p; try { p = Explore.foePos(u); } catch (e) { return; }
    if (!p) return;
    const h = p.h || 48, w = u === b ? h : (Explore.addW ? Explore.addW(u.id, b.boss) : h);
    const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const k = Math.round(Math.sin(t * 5) * 1.5);
    const x0 = Math.round(p.x - w / 2 - 3 - k), x1 = Math.round(p.x + w / 2 + 2 + k), y0 = Math.round(p.y - h / 2 - 3 - k), y1 = Math.round(p.y + h / 2 + 2 + k);
    const L = Math.max(4, Math.min(9, Math.round(w / 6)));
    g.save();
    try {
      for (const [col, o] of [['#1c1420', 1], ['#fff2b0', 0]]) {
        g.fillStyle = col;
        const fr = (x, y, ww, hh) => g.fillRect(x + o, y + o, ww, hh);
        fr(x0, y0, L, 2); fr(x0, y0, 2, L);
        fr(x1 - L + 2, y0, L, 2); fr(x1, y0, 2, L);
        fr(x0, y1, L, 2); fr(x0, y1 - L + 2, 2, L);
        fr(x1 - L + 2, y1, L, 2); fr(x1, y1 - L + 2, 2, L);
      }
    } finally { g.restore(); }
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  // 介紹那一段：外面包一層（load 後才包，排在其他人的 render 外面）
  const wrapRender = () => {
    const rn0 = Layers.below('Explore.render', 'v110pick', Explore);
    Layers.add('Explore.render', 'v110pick', function () {
      const b = Pick110.ok(), r = Explore.run;
      const a = b ? Pick110.cur(b) : null;
      if (!b || !a) { const out = rn0.apply(this, arguments); try { if (b) Pick110.decorate(b, null); } catch (e) { } return out; }
      const v = Pick110.view(b, a);
      let out;
      r.battle = v;
      try { out = rn0.apply(this, arguments); }
      finally { if (r.battle === v) r.battle = b; }
      try { Pick110.decorate(b, v); } catch (e) { }
      return out;
    }, Explore);
  };
  const wrapDraw = () => {
    const dr0 = Layers.below('Explore.draw', 'v110pick', Explore);
    Layers.add('Explore.draw', 'v110pick', function (g) {
      const out = dr0.apply(this, arguments);
      try { if (g) Pick110.mark(g); } catch (e) { }
      return out;
    }, Explore);
  };
  if (typeof UI !== 'undefined' && UI.onAct) {
    UI.onAct('pick110', function (a, ds, el, next) {
      const b = Pick110.ok(); if (!b) return;
      const i = Number(ds.i);
      Pick110.select(b, i >= 0 ? (b.adds || [])[i] : null);
    }, 'v110pick.js');
  }
  Pick110.install = function () {
    if (Pick110.installed) return;
    Pick110.installed = true;
    try { wrapRender(); } catch (e) { }
    try { wrapDraw(); } catch (e) { }
    try {
      const cv = document.getElementById('scene');
      if (cv && cv.addEventListener) cv.addEventListener('click', (ev) => Pick110.tap(ev));
    } catch (e) { }
  };
  if (typeof window === 'undefined' || !window.addEventListener) return;
  window.addEventListener('load', () => setTimeout(Pick110.install, 950));
})();

;
// ===== [v112dex.js] 怪物圖鑑的過濾器：種類、種族、地區、進度四排小按鈕（`Dex112.f`，只存在記憶體），只藏卡片不重畫 =====
// ============================================================
//  v112：怪物圖鑑的過濾器（2026-12-16，使用者需求 系統 14）
//  ・圖鑑上方多一排排的小按鈕：種類（一般／異種／頭目）、種族（v112race.js 的八種）、地區、進度（未遭遇／未擊敗／已擊敗）
//    同一排只能選一個，再按一次取消；幾排一起選就是「都要符合」。「全部顯示」一次清掉
//  ・只在畫面上把不符合的卡片藏起來（不重畫整個圖鑑），地區裡一張都不剩的整段一起藏；上面寫「符合 N 種」
//  ・還沒遇過的妖物不知道種族，選了種族就不列出來（免得先洩漏）；異種卡片照同類的種族、地區
//  ・選的條件記在記憶體（Dex112.f），關掉再打開圖鑑還在；重新整理頁面就清掉，不寫進存檔
//  ・按鈕用 UI.onAct('dex112')；包 Bestiary.html 加上過濾列、包 Bestiary.open 打開後套用。樣式在 css/v112.css
// ============================================================
const Dex112 = {
  f: { kind: '', tag: '', area: '', st: '' },
  KIND: [['norm', '一般'], ['el', '異種'], ['boss', '頭目']],
  ST: [['unk', '未遭遇'], ['seen', '未擊敗'], ['got', '已擊敗']],
  tags() { return (typeof RACE112 !== 'undefined' ? RACE112.ORDER : ['beast', 'stone', 'machine', 'ghost', 'sprite', 'undead', 'plant', 'fire']); },
  tagName(t) { const N = typeof RACE112 !== 'undefined' ? RACE112.SHORT : (typeof TAG_NAME !== 'undefined' ? TAG_NAME : {}); return N[t] || t; },
  // 一張卡片的資料
  info(btn) {
    const raw = btn.getAttribute('data-id') || '';
    const id = raw.indexOf('el:') === 0 ? raw.slice(3) : raw;
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null;
    if (!d) return null;
    const el = btn.classList.contains('bx86c');
    const st = btn.classList.contains('got') ? 'got' : btn.classList.contains('seen') ? 'seen' : 'unk';
    let area = 'other';
    try { area = Bestiary.areaOf(id); } catch (e) { }
    return { id, kind: el ? 'el' : d.boss ? 'boss' : 'norm', st, tags: d.tags || [], area };
  },
  match(x) {
    const f = Dex112.f;
    if (f.kind && x.kind !== f.kind) return false;
    if (f.st && x.st !== f.st) return false;
    if (f.area && x.area !== f.area) return false;
    if (f.tag && (x.st === 'unk' || !x.tags.includes(f.tag))) return false;
    return true;
  },
  any() { const f = Dex112.f; return !!(f.kind || f.tag || f.area || f.st); },
  btn(k, v, label) { return `<button class="dx112-b${Dex112.f[k] === v ? ' on' : ''}" data-act="dex112" data-k="${k}" data-v="${v}">${label}</button>`; },
  // 過濾列（圖鑑整頁的 HTML 裡用）
  bar(h) {
    // 這一頁有哪些地區：照圖鑑分段的順序
    const areas = [];
    try {
      const ids = Bestiary.ids();
      const seen = new Set(ids.map(id => Bestiary.areaOf(id)));
      const order = [...(typeof EX_AREA_ORDER !== 'undefined' ? EX_AREA_ORDER : []), ...Object.keys(DUNGEONS), 'other'];
      for (const ak of order) if (seen.has(ak) && !areas.some(a => a[0] === ak)) {
        const A = DUNGEONS[ak], any = ids.some(id => Bestiary.areaOf(id) === ak && Bestiary.get(id));
        areas.push([ak, !A ? '其他' : (A.secret && !any) ? '？？？' : A.name]);
      }
    } catch (e) { }
    const row = (k, name, list) => `<div class="dx112-r"><b>${name}</b><div class="dx112-l">${list.map(([v, t]) => Dex112.btn(k, v, t)).join('')}</div></div>`;
    return `<div class="dx112" id="dx112">
      ${row('kind', '種類', Dex112.KIND)}
      ${row('tag', '種族', Dex112.tags().map(t => [t, Dex112.tagName(t)]))}
      ${row('area', '地區', areas)}
      ${row('st', '進度', Dex112.ST)}
      <div class="dx112-foot"><span class="dx112-n" id="dx112-n"></span><button class="dx112-clear" data-act="dex112" data-k="clear" data-v="">全部顯示</button></div>
    </div>`;
  },
  // 套用：藏起不符合的卡片和空掉的地區段落
  apply(root) {
    if (typeof document === 'undefined') return;
    root = root || document.querySelector('.modal-box .bestiary') || document.querySelector('.bestiary');
    if (!root) return;
    const on = Dex112.any();
    let n = 0;
    root.querySelectorAll('.bx-grid').forEach(grid => {
      let vis = 0;
      grid.querySelectorAll('.bx-card').forEach(btn => {
        const x = Dex112.info(btn);
        const ok = !on || !x || Dex112.match(x);
        btn.classList.toggle('dx112-hide', !ok);
        if (ok) { vis++; n++; }
      });
      grid.classList.toggle('dx112-hide', !vis);
      const h = grid.previousElementSibling;
      if (h && h.classList.contains('bx-area')) h.classList.toggle('dx112-hide', !vis);
    });
    root.querySelectorAll('.dx112-b').forEach(b => b.classList.toggle('on', Dex112.f[b.getAttribute('data-k')] === b.getAttribute('data-v')));
    const cnt = root.querySelector('#dx112-n');
    if (cnt) cnt.textContent = on ? (n ? `符合 ${n} 種` : '沒有符合的妖物') : '';
    const clr = root.querySelector('.dx112-clear');
    if (clr) clr.disabled = !on;
  },
  pick(k, v) {
    if (k === 'clear') Dex112.f = { kind: '', tag: '', area: '', st: '' };
    else if (k in Dex112.f) Dex112.f[k] = Dex112.f[k] === v ? '' : v;
    Dex112.apply();
  },
};

(function () {
  if (typeof Bestiary === 'undefined') return;
  // 圖鑑整頁：在上面的總數後面插過濾列
  const h0 = Layers.below('Bestiary.html', 'v112dex', Bestiary);
  Layers.add('Bestiary.html', 'v112dex', function () {
    const h = h0.apply(this, arguments);
    if (typeof h !== 'string') return h;
    try {
      const i = h.indexOf('<div id="bx-detail-wrap">');
      return i >= 0 ? h.slice(0, i) + Dex112.bar() + h.slice(i) : h;
    } catch (e) { return h; }
  }, Bestiary);
  const o0 = Layers.below('Bestiary.open', 'v112dex', Bestiary);
  Layers.add('Bestiary.open', 'v112dex', function () {
    const out = o0.apply(this, arguments);
    try { Dex112.apply(); } catch (e) { if (typeof console !== 'undefined') console.warn('v112dex', e); }
    return out;
  }, Bestiary);
  if (typeof UI !== 'undefined' && UI.onAct) UI.onAct('dex112', function (a, ds) {
    Dex112.pick(ds.k, ds.v || '');
  }, 'v112dex.js');
})();

// ===== [v128buy] 菜單頁的「購買不足的材料」：選每道菜備幾份，把缺的食材一次買齊 =====
// 用途：取代採買頁的一鍵備料；市集和行商買得到的就買，買不到的列出來
// - 份數的意思跟以前的一鍵備料一樣：今日菜單上每道菜都至少能做 n 份（所有菜的用量加起來，扣掉庫存）。
// - 市集的貨走 State.buy、行商的貨走 UI.buyRare，手札照常記「採買」，錢不會扣成負數。
// - 行商剩的份數不夠、或今天沒人賣的，照樣列出來，寫「今天買不到」。
// - 銀兩不夠買齊時不買，視窗裡寫出來，玩家自己把份數調少。
const MenuBuy128 = {
  n: 5, MAX: 99, QUICK: [5, 10, 20],
  // 每道菜做 n 份還缺什麼：[{ k, lack, price, can, rare }]
  plan(n) {
    const need = {};
    for (const rid of G.menu || []) {
      const r = RECIPE[rid];
      if (!r) continue;
      for (const k in r.ing) need[k] = (need[k] || 0) + r.ing[k] * n;
    }
    const m = G.market || {}, out = [];
    for (const k in need) {
      const lack = need[k] - ((G.stock && G.stock[k]) || 0);
      if (lack <= 0) continue;
      let price = null, can = 0, rare = false;
      if (m.prices && m.prices[k] != null) { price = m.prices[k]; can = lack; }
      else if (m.rare && m.rare[k] && m.rare[k].qty > 0) { price = m.rare[k].price; can = Math.min(lack, m.rare[k].qty); rare = true; }
      out.push({ k, lack, price, can, rare });
    }
    return out;
  },
  cost(list) { return list.reduce((s, x) => s + (x.price || 0) * x.can, 0); },
  money() { return Math.max(0, Math.floor(G.money || 0)); },
  nm(k) { return INGREDIENTS[k] ? INGREDIENTS[k].name : k; },
  bodyHTML() {
    const n = MenuBuy128.n, list = MenuBuy128.plan(n), cost = MenuBuy128.cost(list);
    const some = list.some(x => x.can > 0), rich = MenuBuy128.money() >= cost;
    const est = State.estimateParties ? State.estimateParties() : 0;
    const rows = list.map(x => {
      const tail = x.can <= 0 ? '<small class="b49-no">今天買不到</small>'
        : x.can < x.lack ? `<small class="b49-no">行商只剩 ${x.can} 份，買得到 ${x.can}</small>`
        : `<small class="b49-buy">${x.rare ? '行商・' : ''}${x.price} 文一份，共 ${x.price * x.can} 文</small>`;
      return `<li class="lack">${typeof iconImg === 'function' ? iconImg(x.k, 22) : ''}<span>${U.esc(MenuBuy128.nm(x.k))}</span><span class="b49-q">缺 ${x.lack}・庫存 ${(G.stock && G.stock[x.k]) || 0}</span>${tail}</li>`;
    }).join('');
    const quick = MenuBuy128.QUICK.map(q => `<button class="btn sm ${q === n ? 'primary' : ''}" data-act="mb128set" data-n="${q}">${q} 份</button>`).join('');
    const go = !list.length ? '材料都夠了' : !some ? '今天都買不到' : !rich ? '銀兩不足' : `買下（${cost} 文）`;
    return `<div class="b49-head"><div><b>今日菜單 ${G.menu.length} 道菜</b><small>預估今天大約 ${est} 桌客人</small></div></div>
      <div class="b49-step"><span>每道備幾份</span><button class="btn b49-pm" data-act="mb128n" data-d="-1" ${n <= 1 ? 'disabled' : ''} aria-label="少一份">－</button><b class="b49-n">${n}</b><button class="btn b49-pm" data-act="mb128n" data-d="1" ${n >= MenuBuy128.MAX ? 'disabled' : ''} aria-label="多一份">＋</button></div>
      <div class="mb128-quick">${quick}</div>
      ${list.length ? `<ul class="b49-ing">${rows}</ul>` : '<p class="b49-note">每道菜都夠做這麼多份了。</p>'}
      ${some && !rich ? `<p class="b49-note bad">銀兩不夠買齊，把份數調少一點。</p>` : ''}
      <p class="b49-sum ${some && !rich ? 'bad' : ''}">合計 <b>${cost}</b> 文<small>持有 ${MenuBuy128.money()} 文</small></p>
      <button class="btn primary b49-go" data-act="mb128go" ${some && rich ? '' : 'disabled'}>${go}</button>`;
  },
  open() {
    if (!G.menu || !G.menu.length) { UI.toast('今日菜單還沒有菜'); return; }
    MenuBuy128.n = Math.max(1, Math.min(MenuBuy128.MAX, MenuBuy128.n || 5));
    UI.modal(`<h2>購買不足的材料</h2><div class="b49 mb128-pop">${MenuBuy128.bodyHTML()}</div>`, [{ text: '返回' }], { cls: 'b49-modal' });
  },
  redraw() {
    const el = typeof document !== 'undefined' && document.querySelector('#modal .mb128-pop');
    if (el) el.innerHTML = MenuBuy128.bodyHTML(); else MenuBuy128.open();
  },
  set(n) { MenuBuy128.n = Math.max(1, Math.min(MenuBuy128.MAX, Math.floor(+n) || 1)); MenuBuy128.redraw(); },
  // 買下：回傳 { cost, miss:[買不到的名字] }；銀兩不夠時回傳 null，什麼都不買
  buy(n) {
    const list = MenuBuy128.plan(n), cost = MenuBuy128.cost(list);
    if (!list.some(x => x.can > 0) || MenuBuy128.money() < cost) return null;
    const m0 = G.money;
    for (const x of list) {
      if (x.can <= 0) continue;
      if (!x.rare) State.buy(x.k, x.can);
      else for (let i = 0; i < x.can; i++) UI.buyRare(x.k);
    }
    return { cost: m0 - G.money, miss: list.filter(x => x.can < x.lack).map(x => MenuBuy128.nm(x.k)) };
  },
  go() {
    const res = MenuBuy128.buy(MenuBuy128.n);
    if (!res) { MenuBuy128.redraw(); return; }
    UI.closeModal();
    UI.toast(`買好了，花了 ${res.cost} 文。${res.miss.length ? `${res.miss.join('、')}今天買不到。` : ''}`, 'good');
    UI.renderTop(); UI.renderTabBody(); if (UI.renderFeedPrep) UI.renderFeedPrep();
  },
};
if (typeof window !== 'undefined') window.MenuBuy128 = MenuBuy128;
(function () {
  if (typeof UI === 'undefined' || !UI.onAct) return;
  UI.onAct(['menuBuy128', 'mb128n', 'mb128set', 'mb128go'], function (a, ds, _el, next) {
    if (a === 'menuBuy128') { MenuBuy128.open(); return; }
    if (a === 'mb128n') { MenuBuy128.set(MenuBuy128.n + (+ds.d || 0)); return; }
    if (a === 'mb128set') { MenuBuy128.set(ds.n); return; }
    if (a === 'mb128go') { MenuBuy128.go(); return; }
    return next();
  }, 'v128buy.js');
})();

// ===== [v128dex] 圖鑑視窗：夥伴、怪物、道具、裝備、菜餚五個分頁，萬象之卷就是五種圖鑑收齊，另外加圖鑑和頭目的成就 =====
// 用途：怪物圖鑑改成「圖鑑」（Dex128.open）；拿到過的道具、裝備、加入過的夥伴記在 G.dex128；每完成一種圖鑑、弱點全解、掉落全解、每隻頭目打倒、8 回合內打倒都有成就
// - 紀錄 G.dex128 { item: { '分類:id': 1 }, gear: { 'w:id': 1 }, mate: { id: 1 } }，跟著周目帶到下一輪；真結局之後的新世界沒有通關紀錄，從零開始。
// - 拿到過的東西靠「把手上有的掃一遍」（Dex128.scan）：開圖鑑、檢查成就（UI.renderTop 重畫時會檢查）、周目結算時都會掃。舊存檔只能從現在手上有的開始記。
// - 怪物：遇過就算（卡片亮起來），異種也一樣各算一格。最終主線的砂衛、司歲、蝕歲龍不算進怪物圖鑑，但有頭目成就。
//   v130：數字跟怪物頁上的格子一致；頭目在二三周目的變化寫在頭目的詳細資料裡，沒有自己的格子，不另外算（原本算，打倒才亮）。
// - 2026-12-17：成為過的關係（戀人、知己、家人和各種 famTag）記在 G.dex128.rel，夥伴卡片右上角有圖示、詳細資料寫「成為過」；舊存檔從結局畫廊補以前的戀人和家人。
// - 菜餚：學會的菜（G.recipes）；原本研發頁下面的菜譜圖鑑搬到這裡（UI.dishBookHTML）。夥伴：加入過就算（以前幾輪的也算）。
// - 頭目成就：Explore.win 打倒頭目時呼叫 Dex128.bossWin 記下回合數，比武不算。圖鑑和頭目的成就等戰鬥、對話、視窗都結束才跳。
const DEX128 = {
  TABS: [['mate', '夥伴'], ['mon', '怪物'], ['item', '道具'], ['gear', '裝備'], ['dish', '菜餚']],
  FAST: 8,   // 幾回合內打倒算「速戰」
  // 2026-12-17 使用者要求：成為過戀人、知己、家人（各種 famTag）的夥伴，在夥伴圖鑑上各有一個圖示
  REL: { 戀人: '💕', 知己: '🍵', 家人: '🏡', 師徒: '📜', 祖孫: '🧓', 義父: '🛡', 結義: '🍶', 拜把: '🍻', 搭檔: '🎪', 道友: '☯', 方外之交: '📿' },
};
const Dex128 = {
  tab: 'mon', sel: null, _scan: 0,
  st(g) {
    g = g || G;
    const d = g.dex128 || (g.dex128 = {});
    d.item = d.item || {}; d.gear = d.gear || {}; d.mate = d.mate || {};
    if (!d.rel) { d.rel = {}; Dex128.relBack(d.rel, g); }
    return d;
  },
  // ---------- 成為過的關係：rel { 夥伴id: { 戀人: 1, 知己: 1, 師徒: 1 … } }，跟著圖鑑帶到下一輪 ----------
  relTags(g) {
    g = g || G;
    const out = [], R = typeof ROMANCE !== 'undefined' ? ROMANCE : {};
    if (g.partner && COMPANIONS[g.partner]) out.push([g.partner, '戀人']);
    for (const id in g.family || {}) if (g.family[id] && COMPANIONS[id]) out.push([id, (R[id] && R[id].famTag) || '家人']);
    for (const id in g.confidant || {}) if (g.confidant[id] && COMPANIONS[id]) out.push([id, '知己']);
    return out;
  },
  // 這項紀錄加入以前的存檔：以前幾輪的戀人、家人從結局畫廊補（知己沒有記在畫廊裡）；真結局之後的新世界從零開始，不補
  relBack(rel, g) {
    try {
      if (g.final && g.final.broken) return;
      if (typeof Endings === 'undefined' || typeof ENDING === 'undefined') return;
      const got = Endings.load().got || {}, R = typeof ROMANCE !== 'undefined' ? ROMANCE : {};
      for (const k in got) {
        const e = ENDING[k], r = got[k], id = e && e.cid;
        if (!id || !COMPANIONS[id] || !r) continue;
        if (r.love) (rel[id] = rel[id] || {})['戀人'] = 1;
        if (r.fam) (rel[id] = rel[id] || {})[(R[id] && R[id].famTag) || '家人'] = 1;
      }
    } catch (e) { }
  },
  relOf(id) { const r = Dex128.st().rel[id]; return r ? Object.keys(r) : []; },
  relIcons(id) {
    return Dex128.relOf(id).map(t => `<i title="${U.esc(t)}">${DEX128.REL[t] || DEX128.REL['家人']}</i>`).join('');
  },
  // ---------- 道具、裝備的分類 ----------
  ICATS: [
    { k: 'ing', name: '食材', ids: () => Object.keys(INGREDIENTS).filter(x => !INGREDIENTS[x].herb), nm: x => INGREDIENTS[x].name, ic: x => iconImg(x, 28), ds: x => Dex128.ingText(x) },
    { k: 'herb', name: '藥材', ids: () => Object.keys(INGREDIENTS).filter(x => INGREDIENTS[x].herb), nm: x => INGREDIENTS[x].name, ic: x => iconImg(x, 28), ds: x => Dex128.ingText(x) },
    { k: 'pot', name: '藥品', ids: () => Object.keys(POTIONS), nm: x => POTIONS[x].name, ic: x => UI.potionIcon(x), ds: x => POTIONS[x].desc, tb: x => Tier.potionBadge ? Tier.potionBadge(x) : '' },
    { k: 'cur', name: '古玩', ids: () => typeof CURIOS !== 'undefined' ? Object.keys(CURIOS) : [], nm: x => CURIOS[x].name, ic: x => iconImg('c:' + x, 28), ds: x => CURIOS[x].desc || (CURIOS[x].value ? `估價 ${CURIOS[x].value.toLocaleString()} 文${CURIOS[x].unique ? '・世上只有一件' : ''}` : ''), tb: x => Tier.curioBadge ? Tier.curioBadge(x) : '' },
    { k: 'tool', name: '職業道具', ids: () => Object.keys(TOOLS), nm: x => TOOLS[x].name, ic: x => iconImg('tool:' + x, 28), ds: x => TOOLS[x].desc, tb: x => Tier.toolBadge ? Tier.toolBadge(x) : '' },
    { k: 'fab', name: '法寶', ids: () => typeof FABAO !== 'undefined' ? Object.keys(FABAO) : [], nm: x => FABAO[x].name, ic: x => iconImg('f:' + x, 28), ds: x => FABAO[x].desc },
    { k: 'rel', name: '後悔寶物', ids: () => typeof RELICS !== 'undefined' ? Object.keys(RELICS) : [], nm: x => RELICS[x].name, ic: x => iconImg('r:' + x, 28), ds: x => RELICS[x].desc },
    { k: 'warp', name: '探索道具', ids: () => typeof WARP !== 'undefined' ? ['warp'] : [], nm: () => WARP.name, ic: () => '<span class="dx128-fu">符</span>', ds: () => WARP.short },
    { k: 'ore', name: '礦石', ids: () => typeof ORE111 !== 'undefined' ? Object.keys(ORE111) : [], nm: x => ORE111[x].name, ic: x => Forge.icon(x), ds: x => ORE111[x].d ? '出處：' + ORE111[x].d : '', tb: x => Tier.badge ? Tier.badge(ORE111[x].tier) : '' },
    { k: 'sig', name: '專屬信物', ids: () => typeof SIGNATURE !== 'undefined' ? Object.keys(SIGNATURE).filter(x => COMPANIONS[x]) : [], nm: x => SIGNATURE[x].name, ic: x => iconImg('sig:' + x, 28), ds: x => SIGNATURE[x].lore, tb: x => Tier.badge ? Tier.badge(SIGNATURE[x].tier || 2) : '' },
  ],
  GCATS: [
    { k: 'w', name: '兵器', T: () => WEAPONS, ic: d => Armory.icon(d), st: d => Armory.statText(d) },
    { k: 'a', name: '防具', T: () => (typeof ARMORS !== 'undefined' ? ARMORS : {}), ic: d => Armor.icon(d), st: d => Armor.statText(d) },
    { k: 't', name: '飾品', T: () => (typeof TRINKETS !== 'undefined' ? TRINKETS : {}), ic: d => Gear.icon(d), st: d => Gear.statText(d) },
  ],
  // ---------- 名單 ----------
  mateIds() { return Object.keys(COMPANIONS).filter(id => id !== 'player'); },
  monIds() {
    const fin = typeof FINAL_ENEMIES !== 'undefined' ? FINAL_ENEMIES : {};
    return Object.keys(ENEMIES).filter(k => !fin[k] && !/^echo_/.test(k) && !ENEMIES[k].arena);
  },
  monList() {
    const B = (G && G.bestiary) || {}, ids = Dex128.monIds();
    const out = ids.map(id => ({ kind: 'mon', id, got: !!B[id] }));
    if (typeof Elite86 !== 'undefined') for (const id of ids) if (Elite86.isVar(id)) out.push({ kind: 'elite', id, got: Elite86.met(id) });
    return out;
  },
  list(k) {
    if (typeof G === 'undefined' || !G) return [];
    const d = Dex128.st();
    if (k === 'mon') return Dex128.monList();
    if (k === 'dish') return RECIPES.map(r => ({ id: r.id, got: !!G.recipes[r.id] }));
    if (k === 'mate') return Dex128.mateIds().map(id => ({ id, got: !!d.mate[id] }));
    const out = [];
    if (k === 'item') for (const c of Dex128.ICATS) for (const id of c.ids()) out.push({ c: c.k, id, key: c.k + ':' + id, got: !!d.item[c.k + ':' + id] });
    // 專屬信物也是一件飾品（TRINKETS 的 sig_ 開頭，ui-01.js 的 SigT），已經算在道具圖鑑的「專屬信物」，這裡不重複算
    if (k === 'gear') for (const c of Dex128.GCATS) for (const id of Object.keys(c.T())) if (!c.T()[id].sig) out.push({ c: c.k, id, key: c.k + ':' + id, got: !!d.gear[c.k + ':' + id] });
    return out;
  },
  ingText(x) {
    const I = INGREDIENTS[x];
    return [I.price ? `市價約 ${I.price} 文` : '', I.xian ? '仙家食材' : (I.rare ? '行商偶爾會帶' : '')].filter(Boolean).join('・');
  },
  count(k) { const L = Dex128.list(k); return { have: L.filter(x => x.got).length, total: L.length }; },
  // 萬象之卷的五項（achieve.js 的 Collect2.items 直接用這個）
  items() {
    Dex128.scan();
    return DEX128.TABS.map(([k, nm]) => { const c = Dex128.count(k); return { key: k, name: nm + '圖鑑', have: c.have, total: c.total }; });
  },
  sum() { const it = Dex128.items(); return { have: it.reduce((s, i) => s + i.have, 0), total: it.reduce((s, i) => s + i.total, 0) }; },
  // 弱點：一般妖物打倒 3 隻（不常出現的 1 隻）；頭目沒有弱點解析，不算
  weakList() {
    const B = (G && G.bestiary) || {}, farm = typeof Keep85 !== 'undefined' && Keep85.farmable ? Keep85.farmable() : null;
    return Dex128.monIds().filter(id => !ENEMIES[id].boss).map(id => {
      const need = farm && !farm.has(id) ? 1 : BX_WEAK.need;
      return { id, got: ((B[id] && B[id].k) || 0) >= need };
    });
  },
  // 掉落：怪物圖鑑裡每一格掉落物都拿到過
  dropList() {
    const B = (G && G.bestiary) || {}, out = [];
    for (const id of Dex128.monIds()) {
      let L = [];
      try { L = Bestiary.dropList(id) || []; } catch (e) { L = []; }
      const d = (B[id] && B[id].d) || {};
      for (const x of L) out.push({ id, k: x.k, got: !!d[x.k] });
    }
    return out;
  },
  weakDone() { const L = Dex128.weakList(); return L.length > 0 && L.every(x => x.got); },
  dropDone() { const L = Dex128.dropList(); return L.length > 0 && L.every(x => x.got); },
  // ---------- 拿到過：把手上有的掃一遍 ----------
  scan(force) {
    if (typeof G === 'undefined' || !G || !G.companions) return;
    const now = Date.now();
    if (!force && !(typeof Explore !== 'undefined' && Explore.headless) && now - Dex128._scan < 400) return;
    Dex128._scan = now;
    const d = Dex128.st(), I = d.item, W = d.gear, M = d.mate;
    const put = (o, k) => { if (!o[k]) o[k] = 1; };
    for (const k in G.stock || {}) if (G.stock[k] > 0 && INGREDIENTS[k]) put(I, (INGREDIENTS[k].herb ? 'herb:' : 'ing:') + k);
    for (const k in G.potions || {}) if (G.potions[k] > 0 && POTIONS[k]) put(I, 'pot:' + k);
    for (const k of G.curios || []) put(I, 'cur:' + (k && typeof k === 'object' ? k.id : k));
    for (const k of G.tools || []) put(I, 'tool:' + k);
    for (const k in G.fabao || {}) if (G.fabao[k]) put(I, 'fab:' + k);
    for (const k in G.relics || {}) if (G.relics[k] > 0) put(I, 'rel:' + k);
    if ((G.warp || 0) > 0) put(I, 'warp:warp');
    for (const k in G.ore111 || {}) if (G.ore111[k] > 0) put(I, 'ore:' + k);
    // 專屬信物：G.sig、做完夥伴的個人任務（Sig.has 也這樣認），或飾品袋裡有那一件
    for (const k in G.sig || {}) if (G.sig[k]) put(I, 'sig:' + k);
    if (typeof SIGNATURE !== 'undefined' && typeof MateQuest !== 'undefined') for (const id in G.companions) if (SIGNATURE[id] && MateQuest.has(id) && MateQuest.done(id)) put(I, 'sig:' + id);
    const bs = (x) => String(x).split('~')[0];   // v130：冶煉出來的那一件（原本~編號）記成原本那一件
    for (const w of G.gear || []) put(W, 'w:' + bs(w));
    for (const a of G.armors || []) put(W, 'a:' + bs(a));
    for (const t of G.trinkets || []) { if (/^sig_/.test(t)) put(I, 'sig:' + t.slice(4)); else put(W, 't:' + bs(t)); }
    for (const id in G.companions) { put(M, id); const c = G.companions[id]; if (c && c.weapon) put(W, 'w:' + bs(c.weapon)); }
    for (const id in G.left || {}) put(M, id);
    try { const C = typeof Cycle !== 'undefined' && Cycle.carry ? Cycle.carry() : null; for (const id of (C && C.met) || []) put(M, id); } catch (e) { }
    for (const [id, t] of Dex128.relTags()) { const r = d.rel[id] || (d.rel[id] = {}); if (!r[t]) r[t] = 1; }
  },
  // ---------- 頭目 ----------
  bossIds() {
    const fin = typeof FINAL_ENEMIES !== 'undefined' ? FINAL_ENEMIES : {};
    const L = Object.keys(ENEMIES).filter(k => ENEMIES[k].boss && !ENEMIES[k].arena && !/^echo_/.test(k));
    for (const k in fin) if (fin[k].boss && !L.includes(k)) L.push(k);
    return L;
  },
  bossName(id) { const e = ENEMIES[id] || (typeof FINAL_ENEMIES !== 'undefined' && FINAL_ENEMIES[id]); return e ? e.name : id; },
  bossWin(b) {
    if (typeof G === 'undefined' || !G || !b || !b.id) return;
    const A = G.ach128 || (G.ach128 = {});
    A.w = A.w || {}; A.f = A.f || {};
    A.w[b.id] = 1;
    if ((b.round || 1) <= DEX128.FAST) A.f[b.id] = 1;
  },
  won(id) { return !!(G && ((G.ach128 && G.ach128.w && G.ach128.w[id]) || (G.dungeon && G.dungeon.bosses && G.dungeon.bosses[id]))); },
  fast(id) { return !!(G && G.ach128 && G.ach128.f && G.ach128.f[id]); },
  // 戰鬥、對話、視窗還沒結束：成就先不跳（無頭模擬不用等）
  busy() {
    try {
      if (typeof document === 'undefined' || (typeof Explore !== 'undefined' && Explore.headless)) return false;
      const r = typeof Explore !== 'undefined' ? Explore.run : null;
      if (r && r.battle) return true;
      return !!document.querySelector('#modal.show, #dialog.show');
    } catch (e) { return false; }
  },
  // ---------- 畫面 ----------
  frame(tab, body) {
    Dex128.tab = tab;
    const it = Dex128.items();
    const tabs = DEX128.TABS.map(([k, nm]) => {
      const c = it.find(i => i.key === k) || { have: 0, total: 0 };
      return `<button class="dx128-tab ${k === tab ? 'on' : ''} ${c.total && c.have >= c.total ? 'full' : ''}" data-act="dx128tab" data-k="${k}">${nm}<small>${c.have}/${c.total}</small></button>`;
    }).join('');
    if (tab === 'mon' && typeof body === 'string') body = body.replace(/<h2>📖 怪物圖鑑<\/h2>/, '');
    // 2026-12-17 使用者要求：夥伴、道具、裝備頁的說明欄跟分頁列一起固定在上面，往下滑也看得到，不用滑回去
    const det = tab === 'mate' || tab === 'item' || tab === 'gear' ? '<div id="dx128-detail"><p class="hint">點一格看詳細。還沒拿到的只會顯示「？？？」。</p></div>' : '';
    return `<div class="dx128"><h2>📖 圖鑑</h2><div class="dx128-top"><div class="dx128-tabs">${tabs}</div>${det}</div>${body}</div>`;
  },
  card(key, got, ic, nm, extra) {
    return `<button class="dx128-c ${got ? 'got' : 'unk'} ${Dex128.sel === key ? 'on' : ''}" data-act="dx128pick" data-k="${key}">${got ? `<span class="dx128-ic">${ic}</span>` : '<span class="dx128-ic dx128-q">？</span>'}<b>${got ? U.esc(nm) : '？？？'}</b>${extra || ''}</button>`;
  },
  sec(name, L, cards) { return `<h3 class="dx128-h">${name}<small>${L.filter(x => x.got).length}/${L.length}</small></h3><div class="dx128-grid">${cards}</div>`; },
  body(tab) {
    if (tab === 'dish') return `<div class="dx128-body dx128-dish">${UI.dishBookHTML()}</div>`;
    if (tab === 'mate') {
      const L = Dex128.list('mate');
      const cards = L.map(x => { const ri = x.got ? Dex128.relIcons(x.id) : ''; return Dex128.card('m:' + x.id, x.got, typeof portraitURL === 'function' && typeof LOOKS !== 'undefined' && LOOKS[x.id] ? `<img class="pt small" src="${portraitURL(LOOKS[x.id], 3)}" alt="">` : '', COMPANIONS[x.id].name, ri ? `<span class="dx128-rel">${ri}</span>` : ''); }).join('');
      // 圖示說明：只列出現過的關係
      const used = [...new Set(L.filter(x => x.got).flatMap(x => Dex128.relOf(x.id)))];
      const legend = used.length ? `<p class="dx128-relkey">${used.map(t => `${DEX128.REL[t] || DEX128.REL['家人']} ${U.esc(t)}`).join('　')}</p>` : '';
      return `<div class="dx128-body">${legend}<div class="dx128-grid mate">${cards}</div></div>`;
    }
    if (tab === 'item' || tab === 'gear') {
      const L = Dex128.list(tab), cats = tab === 'item' ? Dex128.ICATS : Dex128.GCATS;
      const secs = cats.map(c => {
        const sub = L.filter(x => x.c === c.k);
        if (!sub.length) return '';
        const cards = sub.map(x => {
          if (tab === 'item') { let ic = ''; try { ic = c.ic(x.id); } catch (e) { } return Dex128.card(x.key, x.got, ic, c.nm(x.id)); }
          const d = c.T()[x.id]; let ic = ''; try { ic = c.ic(d); } catch (e) { }
          return Dex128.card(x.key, x.got, ic, d.name);
        }).join('');
        return Dex128.sec(c.name, sub, cards);
      }).join('');
      return `<div class="dx128-body">${secs}</div>`;
    }
    return '';
  },
  detail(key) {
    const [k, id] = String(key).split(/:(.*)/s);
    const box = (ic, name, sub, desc) => `<div class="dx128-d">${ic ? `<span class="dx128-big">${ic}</span>` : ''}<div><h3>${name}</h3>${sub ? `<div class="dx128-sub">${sub}</div>` : ''}${desc ? `<p>${desc}</p>` : ''}</div></div>`;
    const d = Dex128.st();
    if (k === 'm') {
      if (!d.mate[id]) return box('', '？？？', '', '還沒有加入過。');
      const C = COMPANIONS[id], rel = Dex128.relOf(id);
      const relTx = rel.length ? `<div class="dx128-relline">成為過：${rel.map(t => `${DEX128.REL[t] || DEX128.REL['家人']} ${U.esc(t)}`).join('、')}</div>` : '';
      return box(typeof portraitURL === 'function' && LOOKS[id] ? `<img class="pt" src="${portraitURL(LOOKS[id], 4)}" alt="">` : '', U.esc(C.name) + (C.title ? `<small>${U.esc(C.title)}</small>` : ''), (typeof Roster !== 'undefined' && Roster.badge ? Roster.badge(id) : '') + relTx, C.bio || '');
    }
    const ic = Dex128.ICATS.find(c => c.k === k);
    if (ic) {
      if (!d.item[key]) return box('', '？？？', ic.name, '還沒拿到過。');
      let i = ''; try { i = ic.ic(id); } catch (e) { }
      let tb = ''; try { tb = ic.tb ? ic.tb(id) : ''; } catch (e) { }
      return box(i, U.esc(ic.nm(id)), ic.name + ' ' + tb, ic.ds ? ic.ds(id) || '' : '');
    }
    const gc = Dex128.GCATS.find(c => c.k === k);
    if (gc) {
      const g = gc.T()[id];
      if (!g || !d.gear[key]) return box('', '？？？', gc.name, '還沒拿到過。');
      let i = '', st = ''; try { i = gc.ic(g); st = gc.st(g); } catch (e) { }
      const only = g.only ? '・專屬：' + g.only.map(x => (typeof Mask !== 'undefined' && Mask.known && !Mask.known(x)) ? '？？？' : (COMPANIONS[x] ? COMPANIONS[x].name : x)).join('、') : '';
      return box(i, U.esc(g.name), `${gc.name}${g.kind ? '・' + g.kind : ''}${typeof Tier !== 'undefined' && Tier.badge ? ' ' + Tier.badge(g.tier || 1) : ''}${only}`, [st, g.lore || g.desc || ''].filter(Boolean).join('<br>'));
    }
    return '';
  },
  pick(key) {
    Dex128.sel = key;
    const w = typeof document !== 'undefined' && document.getElementById('dx128-detail');
    if (!w) return;
    w.innerHTML = Dex128.detail(key);
    document.querySelectorAll('.dx128-c.on').forEach(el => el.classList.remove('on'));
    const c = document.querySelector(`.dx128-c[data-k="${key}"]`); if (c) c.classList.add('on');
    const mb = document.querySelector('.modal-body');
    if (mb && w.getBoundingClientRect().top < mb.getBoundingClientRect().top) w.scrollIntoView({ block: 'start', behavior: 'smooth' });
  },
  open(tab) {
    tab = DEX128.TABS.some(t => t[0] === tab) ? tab : (Dex128.tab || 'mon');
    Dex128.scan(true);
    if (tab === 'mon') return Bestiary.open();   // 原本的怪物圖鑑（過濾列、圖鑑寶箱都照常），Bestiary.open 會套上這個視窗的分頁
    Dex128.tab = tab; Dex128.sel = null;
    UI.modal(Dex128.frame(tab, Dex128.body(tab)), [{ text: '關閉' }], { wide: true });
  },
};
if (typeof window !== 'undefined') window.Dex128 = Dex128;
(function () {
  if (typeof UI !== 'undefined' && UI.onAct) UI.onAct(['dx128tab', 'dx128pick'], function (a, ds, _el, next) {
    if (a === 'dx128tab') { Dex128.open(ds.k); return; }
    if (a === 'dx128pick') { Dex128.pick(ds.k); return; }
    return next();
  }, 'v128dex.js');
  // 周目：拿到過的紀錄帶到下一輪
  if (typeof Cycle !== 'undefined') {
    Cycle.onRecord(function (r) {
      if (!r || !r.carry || typeof G === 'undefined' || !G) return;
      Dex128.scan(true);
      r.carry.dex128 = JSON.parse(JSON.stringify(Dex128.st()));
    }, 'v128dex.js');
    Cycle.onApply(function (g, rec) {
      if (!g) return;
      const c = rec && rec.carry && rec.carry.dex128;
      g.dex128 = c ? JSON.parse(JSON.stringify(c)) : {};
    }, 'v128dex.js');
  }
  // 成就：五種圖鑑、弱點全解、掉落全解、每隻頭目打倒和速戰
  if (typeof ACHVS === 'undefined' || typeof ACHV === 'undefined') return;
  const add = (a) => { if (ACHV[a.id]) return; ACHVS.push(a); ACHV[a.id] = a; };
  const full = (k) => () => { if (Dex128.busy()) return false; Dex128.scan(); const c = Dex128.count(k); return c.total > 0 && c.have >= c.total; };
  add({ id: 'dex_mate', cat: 'collect', icon: '👥', name: '群英譜', desc: '夥伴圖鑑全部收齊', test: full('mate') });
  add({ id: 'dex_mon', cat: 'collect', icon: '📖', name: '百妖譜', desc: '怪物圖鑑全部亮起來', test: full('mon') });
  add({ id: 'dex_item', cat: 'collect', icon: '🎒', name: '百寶囊', desc: '道具圖鑑全部收齊', test: full('item') });
  add({ id: 'dex_gear', cat: 'collect', icon: '🗡', name: '神兵譜', desc: '裝備圖鑑全部收齊', test: full('gear') });
  add({ id: 'dex_dish', cat: 'collect', icon: '🍲', name: '百味譜', desc: '菜餚圖鑑全部收齊', test: full('dish') });
  add({ id: 'dex_weak', cat: 'collect', icon: '🔍', name: '弱點全解', desc: '怪物圖鑑裡每一種妖物的弱點都解析完成', test: () => !Dex128.busy() && Dex128.weakDone() });
  add({ id: 'dex_drop', cat: 'collect', icon: '💠', name: '掉落全解', desc: '怪物圖鑑裡每一種妖物的掉落物都解析出來', test: () => !Dex128.busy() && Dex128.dropDone() });
  for (const id of Dex128.bossIds()) {
    const nm = Dex128.bossName(id);
    const seen = () => !!(typeof G !== 'undefined' && G && ((G.bestiary && G.bestiary[id]) || Dex128.won(id)));
    add({ id: 'boss_' + id, cat: 'boss', icon: '👺', name: `降伏・${nm}`, desc: `打倒${nm}`, secret: () => !seen(), test: () => !Dex128.busy() && Dex128.won(id) });
    add({ id: 'bossq_' + id, cat: 'boss', icon: '⚡', name: `速戰・${nm}`, desc: `${DEX128.FAST} 回合內打倒${nm}`, secret: () => !seen(), test: () => !Dex128.busy() && Dex128.fast(id) });
  }
})();

// ===== [v136desk] 電腦版也有「到最上面／到最下面」的懸浮按鈕（Desk136） =====
// ・2026-12-17 使用者要求：手機直式本來就有 Top44（inn-03）、Bot114（v114ui），電腦版也要能快速往上、往下
// ・電腦版捲動的是各個面板（右邊的分頁內容、夜晚面板、紀錄、彈出視窗），不是整頁，
//   所以兩顆按鈕跟著「滑鼠最近停過、可以捲動的那一塊」，貼在那一塊的右下角；還沒停過就用夜晚面板或分頁內容
// ・開著彈出視窗時只管視窗裡面；離頂端超過 200 才有「往上」，離底部超過 200 才有「往下」
// ・對話、慶祝畫面、戰鬥和探索畫面開著時不顯示；手機直式（Mob42.portrait）照舊用原本那兩顆
const Desk136 = {
  el: null, target: null, GAP: 200,
  shown(id, cls) { const e = document.getElementById(id); return !!(e && e.classList.contains(cls || 'show')); },
  canScroll(e) {
    if (!e || !e.isConnected || !e.offsetParent || e === Desk136.el) return false;
    const oy = getComputedStyle(e).overflowY;
    return (oy === 'auto' || oy === 'scroll') && e.scrollHeight > e.clientHeight + 40 && e.clientHeight > 120;
  },
  up(node) { for (let e = node; e && e !== document.body && e !== document.documentElement; e = e.parentElement) if (Desk136.canScroll(e)) return e; return null; },
  pick() {
    const modal = Desk136.shown('modal') ? document.getElementById('modal') : null;
    const t = Desk136.target;
    if (t && Desk136.canScroll(t) && (!modal || modal.contains(t))) return t;
    if (modal) {
      let best = null;
      for (const e of modal.querySelectorAll('.modal-body, .modal-body *')) if (Desk136.canScroll(e) && (!best || e.clientHeight > best.clientHeight)) best = e;
      return best;
    }
    for (const q of ['#panel .night-panel', '#tab-body']) { const e = document.querySelector(q); if (Desk136.canScroll(e)) return e; }
    return null;
  },
  blocked() {
    if (typeof Mob42 !== 'undefined' && Mob42.portrait()) return true;
    if (Desk136.shown('dialog') || Desk136.shown('fanfare')) return true;
    const ov = document.getElementById('overlay');
    return !!(ov && ov.classList.contains('show') && !Desk136.shown('modal'));
  },
  sync() {
    const b = Desk136.el; if (!b) return;
    const t = Desk136.blocked() ? null : Desk136.pick();
    const top = t ? t.scrollTop : 0, left = t ? t.scrollHeight - t.clientHeight - t.scrollTop : 0;
    const showU = !!t && top > Desk136.GAP, showD = !!t && left > Desk136.GAP;
    b.classList.toggle('show', showU || showD);
    b.querySelector('.d136u').classList.toggle('off', !showU);
    b.querySelector('.d136d').classList.toggle('off', !showD);
    if (!t) return;
    const r = t.getBoundingClientRect();
    b.style.right = Math.max(4, Math.round(window.innerWidth - r.right + 10)) + 'px';
    b.style.bottom = Math.max(4, Math.round(window.innerHeight - Math.min(r.bottom, window.innerHeight) + 10)) + 'px';
    b.style.zIndex = Desk136.shown('modal') ? '60' : '24';
    Desk136.cur = t;
  },
  go(down) {
    const t = Desk136.cur; if (!t || !t.isConnected) return;
    const y = down ? t.scrollHeight : 0;
    try { t.scrollTo({ top: y, behavior: 'smooth' }); } catch (e) { t.scrollTop = y; }
    // 不支援平滑捲動的瀏覽器，過一下還沒到就直接跳過去
    setTimeout(() => { if (down ? t.scrollHeight - t.clientHeight - t.scrollTop > 4 : t.scrollTop > 4) t.scrollTop = y; Desk136.sync(); }, 650);
  },
  install() {
    if (Desk136.el || !document.body) return;
    const b = document.createElement('div');
    b.id = 'desk136';
    b.innerHTML = '<button type="button" class="d136u" aria-label="到最上面" data-tip="到最上面"><i></i></button><button type="button" class="d136d" aria-label="到最下面" data-tip="到最下面"><i></i></button>';
    b.querySelector('.d136u').addEventListener('click', () => Desk136.go(false));
    b.querySelector('.d136d').addEventListener('click', () => Desk136.go(true));
    document.body.appendChild(b); Desk136.el = b;
    const mark = (e) => { if (b.contains(e.target)) return; const t = Desk136.up(e.target); if (t) Desk136.target = t; };
    document.addEventListener('pointerover', mark, true);
    document.addEventListener('wheel', mark, { capture: true, passive: true });
    document.addEventListener('scroll', Desk136.sync, { capture: true, passive: true });
    window.addEventListener('resize', Desk136.sync);
    setInterval(Desk136.sync, 400);
    Desk136.sync();
  },
};
if (typeof window !== 'undefined') {
  window.Desk136 = Desk136;
  const start = () => { try { Desk136.install(); } catch (e) { } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}
