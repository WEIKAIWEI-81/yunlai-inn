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
    try { if (typeof Sfx !== 'undefined' && Sfx.play) Sfx.play('score_ok'); } catch (e) { Dbg.err(e); }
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
    let tg = null; try { tg = Explore.target(b); } catch (e) { Dbg.err(e); }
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
      if (!b || !a) { const out = rn0.apply(this, arguments); try { if (b) Pick110.decorate(b, null); } catch (e) { Dbg.err(e); } return out; }
      const v = Pick110.view(b, a);
      let out;
      r.battle = v;
      try { out = rn0.apply(this, arguments); }
      finally { if (r.battle === v) r.battle = b; }
      try { Pick110.decorate(b, v); } catch (e) { Dbg.err(e); }
      return out;
    }, Explore);
  };
  const wrapDraw = () => {
    const dr0 = Layers.below('Explore.draw', 'v110pick', Explore);
    Layers.add('Explore.draw', 'v110pick', function (g) {
      const out = dr0.apply(this, arguments);
      try { if (g) Pick110.mark(g); } catch (e) { Dbg.err(e); }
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
    try { wrapRender(); } catch (e) { Dbg.err(e); }
    try { wrapDraw(); } catch (e) { Dbg.err(e); }
    try {
      const cv = document.getElementById('scene');
      if (cv && cv.addEventListener) cv.addEventListener('click', (ev) => Pick110.tap(ev));
    } catch (e) { Dbg.err(e); }
  };
  if (typeof window === 'undefined' || !window.addEventListener) return;
  Boot.onLoad(() => setTimeout(Pick110.install, 950));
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
    try { area = Bestiary.areaOf(id); } catch (e) { Dbg.err(e); }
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
    } catch (e) { Dbg.err(e); }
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
// - v192auto（作者 2026-12-23）：視窗下面有「每天自動買」的開關和份數。打開以後，按「開門營業」時（main.js 的 openBusiness）
//   照份數把不足的材料買好、扣錢。錢不夠就一份一份補，補到買不起為止，不會扣成負數；今天買不到材料的菜跳過，不買它的其他材料。
//   設定記在 G.autoBuy192 { on, n }，跟著周目帶到下一輪；買了什麼寫在當天營業紀錄的開頭（main.js 的 startSim）。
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
      <button class="btn primary b49-go" data-act="mb128go" ${some && rich ? '' : 'disabled'}>${go}</button>${MenuBuy128.autoHTML()}`;
  },
  // ---------- 每天自動買（v192auto） ----------
  auto() {
    const a = G.autoBuy192 && typeof G.autoBuy192 === 'object' ? G.autoBuy192 : (G.autoBuy192 = { on: false, n: 5 });
    a.n = Number.isFinite(a.n) ? Math.max(1, Math.min(MenuBuy128.MAX, Math.floor(a.n))) : 5;
    return a;
  },
  autoHTML() {
    const A = MenuBuy128.auto();
    const tog = `<div class="ab192-row"><b>每天自動買</b><span class="s43-seg"><button class="btn sm ${A.on ? '' : 'primary'}" data-act="ab192" data-v="off" aria-pressed="${!A.on}">關閉</button><button class="btn sm ${A.on ? 'primary' : ''}" data-act="ab192" data-v="on" aria-pressed="${A.on}">開啟</button></span></div>`;
    if (!A.on) return `<div class="ab192">${tog}<p class="b49-note">開啟以後，每天按「開門營業」時會自動把不足的材料買好。</p></div>`;
    const quick = MenuBuy128.QUICK.map(q => `<button class="btn sm ${q === A.n ? 'primary' : ''}" data-act="ab192set" data-n="${q}">${q} 份</button>`).join('');
    return `<div class="ab192 on">${tog}
      <div class="b49-step"><span>每道補到幾份</span><button class="btn b49-pm" data-act="ab192n" data-d="-1" ${A.n <= 1 ? 'disabled' : ''} aria-label="自動買少一份">－</button><b class="b49-n">${A.n}</b><button class="btn b49-pm" data-act="ab192n" data-d="1" ${A.n >= MenuBuy128.MAX ? 'disabled' : ''} aria-label="自動買多一份">＋</button></div>
      <div class="mb128-quick">${quick}</div>
      <p class="b49-note">按「開門營業」時自動買、自動扣錢。銀兩不夠就買到買不起為止。</p></div>`;
  },
  setAuto(o) {
    const A = MenuBuy128.auto();
    if ('on' in o) A.on = !!o.on;
    if ('n' in o) A.n = Math.max(1, Math.min(MenuBuy128.MAX, Math.floor(+o.n) || 1));
    MenuBuy128.redraw();
    UI.renderTabBody();   // 菜單頁那行小字跟著改
  },
  // 要買什麼：一份一份、一道一道往上補，補到買不起或份數夠了。回傳 { buy: { 食材: 份數 }, cost, poor: 有菜因為錢不夠沒補滿, miss: [今天買不到的食材] }
  autoPlan(n) {
    const v = Object.assign({}, G.stock), m = G.market || {}, rare = {}, stop = {}, buy = {}, miss = new Set();
    for (const k in m.rare || {}) rare[k] = m.rare[k].qty;
    const market = (k) => m.prices && m.prices[k] != null;
    let left = MenuBuy128.money(), cost = 0, poor = false;
    for (let i = 0; i < n; i++) for (const rid of G.menu || []) {
      const r = RECIPE[rid];
      if (!r || stop[rid]) continue;
      const need = []; let c = 0;
      for (const k in r.ing) {
        const q = r.ing[k] - (v[k] || 0);
        if (q <= 0) continue;
        if (!market(k) && !(rare[k] >= q)) { miss.add(k); stop[rid] = true; }
        else { need.push([k, q]); c += q * (market(k) ? m.prices[k] : m.rare[k].price); }
      }
      if (stop[rid]) continue;
      if (c > left) { stop[rid] = poor = true; continue; }
      left -= c; cost += c;
      for (const [k, q] of need) { buy[k] = (buy[k] || 0) + q; v[k] = (v[k] || 0) + q; if (!market(k)) rare[k] -= q; }
      for (const k in r.ing) v[k] -= r.ing[k];
    }
    return { buy, cost, poor, miss: [...miss] };
  },
  // 按「開門營業」時呼叫：照設定買好，留一句話給今天的營業紀錄
  runAuto() {
    const A = MenuBuy128.auto();
    if (!A.on || !G.menu || !G.menu.length) return;
    const p = MenuBuy128.autoPlan(A.n), m0 = G.money;
    for (const k in p.buy) {
      if (G.market.prices && G.market.prices[k] != null) State.buy(k, p.buy[k]);
      else for (let i = 0; i < p.buy[k]; i++) UI.buyRare(k);
    }
    const paid = m0 - G.money;
    // 提醒視窗按了取消再開一次門：前面買的錢加在一起寫
    const N = MenuBuy128.note && MenuBuy128.note.d === G.day ? MenuBuy128.note : (MenuBuy128.note = { d: G.day, paid: 0 });
    N.paid += paid;
    const t = [];
    if (N.paid) t.push(`自動買了材料，花了 ${N.paid} 文。`);
    if (p.poor) t.push(N.paid ? `銀兩不夠，有的菜沒有補到 ${A.n} 份。` : '銀兩不夠，今天沒有自動買材料。');
    for (const [w, L] of [['今天不夠買', p.miss.filter(k => p.buy[k])], ['今天買不到', p.miss.filter(k => !p.buy[k])]]) if (L.length) t.push(`${L.map(k => MenuBuy128.nm(k)).join('、')}${w}。`);
    N.t = t.join('');
    if (paid || p.poor) UI.toast(t.slice(0, 2).join(''), p.poor ? 'bad' : 'good');
    if (paid) { UI.renderTop(); UI.renderTabBody(); if (UI.renderFeedPrep) UI.renderFeedPrep(); }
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
  UI.onAct(['menuBuy128', 'mb128n', 'mb128set', 'mb128go', 'ab192', 'ab192n', 'ab192set'], function (a, ds, _el, next) {
    if (a === 'ab192') { MenuBuy128.setAuto({ on: ds.v === 'on' }); return; }
    if (a === 'ab192n') { MenuBuy128.setAuto({ n: MenuBuy128.auto().n + (+ds.d || 0) }); return; }
    if (a === 'ab192set') { MenuBuy128.setAuto({ n: ds.n }); return; }
    if (a === 'menuBuy128') { MenuBuy128.open(); return; }
    if (a === 'mb128n') { MenuBuy128.set(MenuBuy128.n + (+ds.d || 0)); return; }
    if (a === 'mb128set') { MenuBuy128.set(ds.n); return; }
    if (a === 'mb128go') { MenuBuy128.go(); return; }
    return next();
  }, 'v128buy.js');
  // 自動買的設定帶到下一輪
  Cycle.onRecord(function (r) { if (r && r.carry && G && G.autoBuy192) r.carry.autoBuy192 = Object.assign({}, G.autoBuy192); }, 'v128buy.js');
  Cycle.onApply(function (g, rec) { const a = rec && rec.carry && rec.carry.autoBuy192; if (a && typeof a === 'object') g.autoBuy192 = Object.assign({}, a); }, 'v128buy.js');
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
    } catch (e) { Dbg.err(e); }
  },
  relOf(id) { const r = Dex128.st().rel[id]; return r ? Object.keys(r) : []; },
  relIcons(id) {
    return Dex128.relOf(id).map(t => `<i title="${U.esc(t)}">${DEX128.REL[t] || DEX128.REL['家人']}</i>`).join('');
  },
  // ---------- 道具、裝備的分類 ----------
  ICATS: [
    { k: 'ing', name: '食材', ids: () => Object.keys(INGREDIENTS).filter(x => !INGREDIENTS[x].herb), nm: x => INGREDIENTS[x].name, ic: x => iconImg(x === 'tea' ? 'ing:tea' : x, 28), ds: x => Dex128.ingText(x) },
    { k: 'herb', name: '藥材', ids: () => Object.keys(INGREDIENTS).filter(x => INGREDIENTS[x].herb), nm: x => INGREDIENTS[x].name, ic: x => iconImg(x, 28), ds: x => Dex128.ingText(x) },
    { k: 'pot', name: '藥品', ids: () => Object.keys(POTIONS), nm: x => POTIONS[x].name, ic: x => UI.potionIcon(x), ds: x => POTIONS[x].desc, tb: x => Tier.potionBadge ? Tier.potionBadge(x) : '' },
    { k: 'cur', name: '古玩', ids: () => typeof CURIOS !== 'undefined' ? Object.keys(CURIOS) : [], nm: x => CURIOS[x].name, ic: x => iconImg('c:' + x, 28), ds: x => CURIOS[x].desc || (CURIOS[x].value ? `估價 ${CURIOS[x].value.toLocaleString()} 文${CURIOS[x].unique ? '・世上只有一件' : ''}` : ''), tb: x => Tier.curioBadge ? Tier.curioBadge(x) : '' },
    { k: 'tool', name: '職業道具', ids: () => Object.keys(TOOLS), nm: x => TOOLS[x].name, ic: x => iconImg('tool:' + x, 28), ds: x => TOOLS[x].desc, tb: x => Tier.toolBadge ? Tier.toolBadge(x) : '' },
    { k: 'fab', name: '法寶', ids: () => typeof FABAO !== 'undefined' ? Object.keys(FABAO) : [], nm: x => FABAO[x].name, ic: x => iconImg('f:' + x, 28), ds: x => FABAO[x].desc },
    { k: 'rel', name: '後悔寶物', ids: () => typeof RELICS !== 'undefined' ? Object.keys(RELICS) : [], nm: x => RELICS[x].name, ic: x => iconImg('r:' + x, 28), ds: x => RELICS[x].desc },
    { k: 'warp', name: '探索道具', ids: () => typeof WARP !== 'undefined' ? ['warp'] : [], nm: () => WARP.name, ic: () => (typeof I38 !== 'undefined' && I38.img ? I38.img('warp38', 28) : '<span class="dx128-fu">符</span>'), ds: () => WARP.short },
    { k: 'ore', name: '礦石', ids: () => typeof ORE111 !== 'undefined' ? Object.keys(ORE111) : [], nm: x => ORE111[x].name, ic: x => Forge.icon(x, 'big'), ds: x => ORE111[x].d ? '出處：' + ORE111[x].d : '', tb: x => Tier.badge ? Tier.badge(ORE111[x].tier) : '' },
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
    try { const C = typeof Cycle !== 'undefined' && Cycle.carry ? Cycle.carry() : null; for (const id of (C && C.met) || []) put(M, id); } catch (e) { Dbg.err(e); }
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
          if (tab === 'item') { let ic = ''; try { ic = c.ic(x.id); } catch (e) { Dbg.err(e); } return Dex128.card(x.key, x.got, ic, c.nm(x.id)); }
          const d = c.T()[x.id]; let ic = ''; try { ic = c.ic(d); } catch (e) { Dbg.err(e); }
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
      let i = ''; try { i = ic.ic(id); } catch (e) { Dbg.err(e); }
      let tb = ''; try { tb = ic.tb ? ic.tb(id) : ''; } catch (e) { Dbg.err(e); }
      return box(i, U.esc(ic.nm(id)), ic.name + ' ' + tb, ic.ds ? ic.ds(id) || '' : '');
    }
    const gc = Dex128.GCATS.find(c => c.k === k);
    if (gc) {
      const g = gc.T()[id];
      if (!g || !d.gear[key]) return box('', '？？？', gc.name, '還沒拿到過。');
      let i = '', st = ''; try { i = gc.ic(g); st = gc.st(g); } catch (e) { Dbg.err(e); }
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
  el: null, target: null, GAP: 200, at: 0,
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
    b.classList.toggle('idle', Date.now() - Desk136.at > 2400);   // v183：沒在捲的時候變淡，不擋住右邊的數字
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
    document.addEventListener('scroll', () => { Desk136.at = Date.now(); Desk136.sync(); }, { capture: true, passive: true });
    window.addEventListener('resize', Desk136.sync);
    setInterval(Desk136.sync, 400);
    Desk136.sync();
  },
};
if (typeof window !== 'undefined') {
  window.Desk136 = Desk136;
  const start = () => { try { Desk136.install(); } catch (e) { Dbg.err(e); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}

;
// ===== [v140play] 劇情演出表：在客棧裡播的每一段劇情，誰在場、站哪裡、怎麼進出、在哪個場景 =====
// 用途：2026-12-18 使用者要求「當有劇情演出時，客棧的畫面要實際有那個演出……離開要真的走出客棧，然後才繼續進行下一步」。
//   畫面的動作在 art-07 的 v140stage（Stage140）；這一段決定每一句對話要做什麼動作，然後等動作做完才往下。
//   ・只在客棧裡演（準備、夜晚、打烊、開場）；營業中、祕境、比武、標題、結局照舊不演。無頭模擬不演。
//   ・演出表 PLAY140（下面），用劇情的 id 找（早上的劇情用 STORY_DAYS 的 id；夜裡按按鈕開始的用「按鈕名:id」，例如 sagaTalk:qinlao），
//     找不到 id 的用台詞裡特別的一句找（when）。每一個演出表：
//       scene：一開始切到哪個場景（front 門前、rest 後院、farm 田地、kitchen 廚房、f1 大堂；room 是夜裡跟住客交談：v149 起直接打開客房小窗，少掌櫃在房裡，聊完才從樓上走下來，見 Play140.roomOf／roomBegin／roomEnd）
//       min：演出時畫面用的時間（例如天還沒亮），不寫就照現在
//       start：第一句之前要做的動作
//       cue：[[哪一句, 動作表, 'pre'｜'with'], …]。哪一句可以是正規式（比對台詞）、'@人'（這個人第一次說話）、數字（第幾句）。
//            pre＝動作做完才顯示這一句；with＝這一句先顯示，動作做完才能按下一句（旁白預設 with，有人說話或有選項的預設 pre）
//       end：最後一句之後、劇情結束之前要做的動作（例如客人走出店門）
//       stay：演完不用走掉的人
//       auto：false 時不自動安排進出（只照演出表）
//       still：true 時，start 放好位置的人說話的時候不走到少掌櫃旁邊（v149，市集攤販、燈謎攤）
//   ・沒寫演出表的劇情照「自動規則」演（Play140.auto）：
//       說話的人不在畫面上：客人從門口走進來（旁白先寫有人進門的話，就在那一句走進來）；住在客棧的夥伴從原本的位置走過來，站在少掌櫃旁邊。
//       整句用「」框起來的是信、回憶，不叫人進來。
//       旁白寫到某人「走了、離開、告辭、出了門、回房、上樓……」：那個人真的走出店門（或上樓），走完才往下。
//       開頭的旁白寫在後院、田裡、門口、廚房：切到那個地方演。
//       演完：還在畫面上的客人走出店門，走完才接下一步；夥伴走回原本的位置。
//   ・點畫面（或按空白鍵）動作加快；說話的人頭上有個小對話框。
//   ・包 UI.dialog／UI.renderDialog／UI.dialogNext／UI.dialogChain（都在最外層，load 後才裝），UI.onAct(null) 記下是哪個按鈕開始的對話。
const Play140 = (function () {
  // 「走了」不算：走了進來／回來／一趟／調、帶走了、不走了……
  const LEAVE = /((?<![帶搶拿偷吹叫飄沖捲順不])走了(?![進回出過調一兩三四五幾半個趟圈步])|走掉了|跑走了|溜走了|跑開了|離開了(?!原本)|離開客棧|離開雲來|離去|告辭|告退|出了門|走出(了)?(客棧|店門|大門|門口|門|雲來)|轉身就走|轉身走了|頭也不回|揮了揮手，走|下山去了|回房(間)?(去了|休息|睡)|上樓(去了|休息|睡)|走遠了|消失在(門外|街角|夜色|人群)|出門去了|往鎮上去了|先走了|走進(了)?(雨|夜色|雪|風雪|黑夜)|追了出去|追出去|追出門|出發了|扭頭就走|回(了)?(船上|碼頭|山上)|回山去了)/;
  const UPSTAIRS = /(回房|上樓|樓上的房)/;
  const ARRIVE = /(走了進來|跑了進來|衝了進來|走進(了)?(客棧|大堂|店裡|門)|跑進(了)?(客棧|大堂|店裡|門)|衝進(了)?(客棧|大堂|店裡|門)|闖進|進了門|推門|跨進|找上門|上門來|來到客棧|門被(人)?(一把)?(推|撞|踹)開|出現在(門口|客棧|大堂)|門口(站著|來了)|來了一個|來了一位|進來了|迎進|招攬進|走進來)/;
  const RUNIN = /(跑|衝|闖|奔)/;
  // 旁白寫在客棧外面別的地方（溪上、燈街、山裡……），也沒有寫到客棧：夥伴和少掌櫃一起走出店門，演完再走回來
  const AWAY = /(溪邊|溪上|溪中央|船上|小船|燈街|燈會|街市|集市|市集|林子|樹林|林間|山上|山裡|山腰|山頂|山路|崖邊|崖上|河邊|河上|湖邊|湖上|廟裡|廟前|墳前|墳邊|鎮上(?!的)|鎮東|鎮西|鎮口|渡口|碼頭|橋上|官道|京城|城裡|摘星台|劍心崖|青丘|後山|祕境|秘境|地底|洞裡|洞口|草地|田野|屋頂上|亂葬崗|山腳|老家|夜市|船頭|河口|橋頭|鎮外|亂石堆|熔岩|縣衙|公堂|土坡|當舖|山門|劍冢|村口|菜市|牌坊|驛道)/;
  // v141：外面的地方如果是桃溪村內（碼頭、夜市、村口），不走出店門，直接換到那張圖演（Stage140 的 mk_dock、market、mk_gate）
  //   客棧後門的「小碼頭」不算
  const VILL = [['mk_dock', /((?<!小)碼頭)/], ['market', /(夜市|燈街|市集|集市|街市|菜市)/], ['mk_gate', /(鎮口|村口|牌坊|驛道)/]];
  const INNW = /(客棧|大堂|店裡|店門|櫃檯|櫃台|帳台|廚房|灶|後院|門口|門前|門外|樓上|樓下|客房|回來|回到|田裡|菜園|菜田|表演台|打烊|桌|窗|上門|進門|請來|來請)/;
  // 旁白寫某人走到哪裡：[正規式, 站位（或動作）, 選項]
  const MOVETO = [
    [/(走到|來到|站到)(了)?(你|\{P\})(的)?(面前|身邊|旁邊|跟前)|走了過來|走過來|湊過來|湊了過來|走上前|上前一步|迎了上來/, 'me'],
    [/(跑|衝|奔)(了)?過來/, 'me', { run: true }],
    [/(走到|來到|站到|回到)(了)?(櫃檯|櫃台|帳台)/, 'deskR'],
    [/(走到|站到|走向|跑到)(了)?(門口|門邊|門檻)/, 'inside'],
    [/(走進|進了|鑽進|回到|回了|跑進|躲進|溜進)(了)?(廚房|灶房|灶台|灶邊|灶前)/, 'stove'],
    [/(走到|走向|站到|走去)(了)?窗(邊|前|口|台)/, { x: 112, y: 52 }],
    [/(去了|走到|跑到|走去|跑去|往|到)(了)?後院/, 'toRest'],
    [/(從樓上|從樓梯上)(走|跑)?(了)?下來|下了樓|下樓來|走下樓/, 'fromUp'],
  ];
  // 旁白寫某人愣住、沉默、臉紅、生氣：頭上冒一個小符號
  const EMOTE = [
    [/(愣住|愣了一下|愣了愣|怔住|怔了一下|嚇了一跳|吃了一驚|大吃一驚|瞪大了眼睛|跳了起來)/, '!'],
    [/(沉默了|沒有說話|沒說話|說不出話|沒有回答|半天沒說話|嘆了一口氣|嘆了口氣)/, '…'],
    [/(紅了臉|臉紅|臉一紅|耳根.{0,3}紅|耳朵.{0,3}紅)/, '♥'],
    [/(氣得|大怒|發火|火冒三丈|拍了一下桌子|拍桌)/, '怒'],
    [/(歪著頭|一臉疑惑|一臉不解|想不通)/, '?'],
  ];
  const QUOTE = /^「[\s\S]*」$/;   // 整句框起來：信、回憶
  // v146：開頭旁白寫大家本來就在一起（夥計們、你們、大家都在、圍著、剛比完、吃完飯、一起回來……）：說話的人一開始就站在少掌櫃身邊
  const GATHER = /(夥計們|眾人|所有人|大家都(在|圍|坐|站|聚)|你們|圍(坐|著|在|成|了過來|上來)|湊在一起|坐在一起|聚在|一起(吃|喝|回|坐|收拾|圍)|比完|吃完(了)?飯|飯後|散席|吃飽|酒過三巡|收拾殘局|打退|打跑|趕走了|趕跑了|擺了滿滿|叫到大堂)/;
  // v142（2026-12-18 使用者要求：拿出東西、揮劍、沉默這些地方加上動作、特效、表情）
  //   旁白寫某人做了什麼小動作：做那個動作（Stage140 的 item、give、slash、nod、kneel……）。引號裡說的話不算；一句最多三個。
  //   g：同一個人同一句只做一個同類的動作（hand 手上、face 臉上、body 身體）；pose：會停住不動的動作，這個人這一句已經有別的動作（走出店門之類）就不做
  //   scene：不看是誰（畫面震動、閃光、大家都安靜下來）
  const KIND = [
    [/符/, 'talisman'], [/(劍|刀|匕首)/, 'blade'], [/箭/, 'arrow'], [/(錘|鎚)/, 'hammer'], [/(錢袋|銅板|銅錢|銀子|銀兩|元寶|私房錢|酒錢|錢)/, 'coin'],
    [/(杯|茶碗)/, 'cup'], [/(酒壺|酒罈|酒|罈)/, 'wine'], [/(碗|麵|湯|粥|饢|餅|包子|點心|飯)/, 'bowl'], [/(桃|果子|梨|柿)/, 'fruit'],
    [/(花|桂)/, 'flower'], [/(信|紙|字條|藥方|帖|單子|名單|畫像|地圖)/, 'paper'], [/(筆記|帳冊|冊子|書|玉簡)/, 'book'],
    [/(靈芝|藥草|草藥|人參)/, 'herb'], [/(罐|鍋|蜂蜜|甕|壺)/, 'jar'], [/(燈籠|燈)/, 'lamp'], [/(槳|竿|棍|杖)/, 'pole'],
    [/(牌|玉佩|鐲|簪|鈴|印章|鑰匙|戒指)/, 'token'], [/(包|袋|盒|布老虎)/, 'bundle'],
  ];
  const kindOf = (s) => { for (const [rx, k] of KIND) if (rx.test(s || '')) return k; return null; };
  const NEG = /(不|沒|別|沒有|不要|不會|不敢|不肯|不想)$/;
  const ME = /(你|妳|\{P\})/;
  const SMITH149 = ['tie', 'xiefu', 'aishan'];   // v149：會打鐵的人（Smith130 的三位冶煉師）
  const GESTURE = [
    // —— 手上 ——
    // v149：練劍、舞劍、一招練了幾遍：練一整套（practice）；拔劍、揮一劍：揮一下（slash）
    { g: 'hand', pose: true, all: true, rx: /(練劍|舞劍|練起劍|練著劍|[一同]招練了|練了[^，。]{0,4}遍|比劃|拔劍|拔出(了)?(長|短|腰間的|背上的)?劍|抽出(了)?(長|短)?劍|揮劍|出劍|揮了一劍|刺出一劍|一劍刺|劍光一閃|拔刀|揮刀|抽出(了)?刀)/,
      act: (who, c) => {
        if (!/(練|舞)/.test(c.m[0])) return [['slash', who, /比劃/.test(c.m[0]) ? 2 : 1]];
        // 「你坐在屋脊上，看蘇嵐把同一招練了三百遍」：練的是被看的那個人
        const nm = names().filter(([n, id]) => id !== 'player' && c.seg.includes(n) && c.onScr(id)).sort((a, b) => c.seg.lastIndexOf(a[0]) - c.seg.lastIndexOf(b[0]));
        const w = who === 'player' && nm.length ? nm[nm.length - 1][1] : who;
        if (!/劍/.test(c.seg + c.after) && !(LIFE[w] && LIFE[w].act === 'sword')) return null;   // 練字、練拳不算
        return [['practice', w, 'sword']];
      } },
    // v149：打鐵（敲鐵胚、掄錘、叮叮噹噹、錘聲）：掄錘敲鐵砧
    //   沒寫是誰（「後院的錘聲一直響到天亮」）：畫面上會打鐵的人；少掌櫃自己動手（「你打壞了三塊鐵」）也會掄錘
    { g: 'hand', pose: true, all: true, rx: /(打鐵|敲打(著)?(一塊)?[^，。]{0,3}(鐵|鐵胚|劍胚|刀胚)|守著爐子敲|敲了一整夜|打壞了[^，。]{0,3}鐵|掄起(了)?(大)?錘|掄錘|打起鐵|叮叮噹噹|叮叮咚咚|錘聲|一錘一錘|一錘接一錘|鍛打)/,
      alt: (c) => (/(聲|叮)/.test(c.m[0]) ? SMITH149.find((x) => c.onScr(x)) || null : null),
      act: (who, c) => (SMITH149.includes(who) || (who === 'player' && /(打壞|掄|鍛打)/.test(c.m[0])) ? [['practice', who, 'forge']] : null) },
    { g: 'hand', rx: /(遞給|遞過來|遞過去|遞到|遞了|塞給|塞進|塞到|交給|交到|放在(你|妳|\{P\})(的)?手|放進(你|妳|\{P\})(的)?手|放到(你|妳|\{P\})(的)?手)/,
      act: (who, c) => {
        const k = kindOf(c.after) || kindOf(c.seg);
        if (/^交/.test(c.m[0]) && !k) return null;   // 把井交給你、交給這間客棧：不是東西
        const aft = c.after.replace(/^了/, '');
        let to = ME.test(c.m[0]) || /^(你|妳|\{P\})/.test(aft) || /過來/.test(c.m[0]) ? 'player' : (Play140.named(aft.slice(0, 8))[0] || null);
        if (to && (to === who || !c.onScr(to))) to = null;
        return to ? [['give', who, to, k || 'bundle']] : [['item', who, k || 'bundle']];
      } },
    { g: 'hand', rx: /(拿出|掏出|取出|摸出|翻出|捧出|抽出|拿起|舉起|提起)(了)?/,
      act: (who, c) => { const k = kindOf(c.after) || kindOf(c.seg); if (!k && /(拿起|舉起|提起)/.test(c.m[0])) return null; return [['item', who, k || 'bundle']]; } },
    { g: 'hand', rx: /(端上|端來|端出|端著|端了|盛了|舀了|捧著)/,
      act: (who, c) => [['item', who, kindOf(c.after) || (/茶/.test(c.after) ? 'cup' : /捧/.test(c.m[0]) ? (kindOf(c.seg) || 'bundle') : (kindOf(c.seg) || 'bowl'))]] },
    { g: 'hand', rx: /(一飲而盡|喝了一口|喝了一大口|抿了一口|舉起酒杯|舉杯|乾了一杯|喝乾)/,
      act: (who, c) => [['item', who, /罈|壺/.test(c.seg + c.after) ? 'wine' : 'cup', 1.8]] },
    { g: 'hand', rx: /(提筆|寫下|寫了(一封|一張|幾個|一行|幾行)|磨墨)/, act: (who) => [['item', who, 'paper']] },
    { g: 'hand', rx: /(畫符|畫了一道|掐訣|掐了(個|一個)訣|結印|施法|念咒|唸咒|點燃(了)?(一道|一張)?符|燒了(一道|一張)符|(貼上|貼了)(了)?(一道|一張)?[^，。]{0,6}符|把符貼)/,
      act: (who, c) => (/(畫|貼|燒|點燃)/.test(c.m[0]) ? [['item', who, 'talisman'], ['glow', who, '#ffd070', 2.2]] : [['glow', who, '#a8e0ff', 2.4]]) },
    // —— 身上發光 ——
    { g: 'fx', rx: /(金光|白光|青光|紅光|靈光|亮了起來|亮起(了)?[^，。]{0,6}光|發出[^，。]{0,6}光|透著[^，。]{0,4}光)/,
      act: (who, c) => [['glow', who, /(金|黃)/.test(c.m[0]) ? '#ffd860' : /白/.test(c.m[0]) ? '#eef6ff' : /青/.test(c.m[0]) ? '#7ae0c8' : /紅/.test(c.m[0]) ? '#ff8a6a' : '#ffe08a', 2.6]] },
    // —— 臉上 ——
    { g: 'face', rx: /(哭了|哭出|哭得|大哭|痛哭|哭著|流淚|流下(了)?(眼)?淚|掉(下)?(了)?眼淚|眼淚(掉|流|滾)|含著淚|淚流|紅了眼眶|眼眶(一|也|都)?紅|哭紅|抹(了抹)?眼淚|擦(了擦)?眼淚|抽泣|哽咽)/,
      act: (who) => [['emote', who, '淚', 3.2]] },
    { g: 'face', rx: /(冒汗|冷汗|擦了擦汗|擦汗|乾笑|尷尬|心虛|滿頭大汗|乾咳)/, act: (who) => [['emote', who, '汗', 2.2]] },
    { g: 'face', rx: /(哼起|哼著|唱起|唱著|唱了|彈起|彈著|彈了|撥弄|撥了|吹起|吹著)/,
      act: (who, c) => (/(哼|唱)/.test(c.m[0]) || /(歌|曲|調|琵琶|琴|弦|笛|簫)/.test(c.seg + c.after) ? [['emote', who, '♪', 2.6]] : null) },
    { g: 'face', rx: /(睡著了|打起(了)?瞌睡|打瞌睡|打了(個|一個)?哈欠|打(了個)?呵欠|趴在桌上睡|睡得很熟|呼呼大睡)/, act: (who) => [['emote', who, 'zz', 2.6]] },
    // —— 身體 ——
    { g: 'body', pose: true, rx: /(跪了下來|跪下|跪在|跪倒|磕了(三個|一個|幾個)?頭|磕頭|滑坐在地|坐倒在地|坐在地上|癱坐|蹲了下來|蹲下)/, act: (who) => [['kneel', who]] },
    { g: 'body', pose: true, rx: /(倒在地上|倒在(了)?(地|門口|桌上|桌|床上)|栽倒|昏倒|暈倒|暈了過去|昏了過去|倒了下去|一頭栽)/,
      act: (who, c) => (/笑$/.test(c.seg) || /(杯|酒|碗|水|湯|茶|盤|筷|東西)[^，。]{0,2}$/.test(c.seg) ? null : [['lie', who]]) },
    { g: 'body', rx: /(點了點頭|點點頭|點了一下頭|點頭)/, act: (who) => [['nod', who]] },
    { g: 'body', rx: /(搖了搖頭|搖搖頭|搖頭)/, act: (who) => [['headshake', who]] },
    { g: 'body', rx: /(低下頭|低著頭|垂下頭|垂著頭|低頭)/, act: (who) => [['droop', who, 2.6]] },
    { g: 'body', rx: /(鞠了一躬|鞠躬|行了一禮|行了(個|一個)禮|行禮|拱了拱手|拱手|作了一揖|作揖|抱拳|欠了欠身|欠身)/, act: (who) => [['bow', who]] },
    { g: 'body', rx: /(跳了起來|蹦了起來|彈了起來|跳起來|嚇了一跳|蹦起來)/, act: (who) => [['jump', who]] },
    { g: 'body', rx: /(發抖|顫抖|打顫|哆嗦|一抖一抖|抖個不停|抖了一下)/, act: (who) => [['tremble', who, 1.6]] },
    { g: 'dir', rx: /(轉過身去|背過身|背過臉|轉過臉去)/,
      act: (who) => (who === 'player' ? null : [['call', () => { const e = Play140.ent(who), pl = Play140.ent('player'); return e && pl ? [['face', who, e.x < pl.x ? 'L' : 'R']] : []; }]]) },
    { g: 'body', pose: true, rx: /(抱在一起|抱住|擁住|抱緊|抱了抱|撲進[^，。]{0,6}懷裡|握住(了)?(你|妳|\{P\})的手|牽起(了)?(你|妳|\{P\})的手|拉住(了)?(你|妳|\{P\})的手)/,
      act: (who, c) => {
        const o = ME.test(c.m[0]) || ME.test(c.after.slice(0, 2)) ? 'player' : Play140.named(c.seg).find((x) => x !== who && c.onScr(x));
        if (!o || o === who || !c.onScr(o)) return null;
        return [['call', () => { const a = Play140.ent(who), b = Play140.ent(o); if (!a || !b) return []; const sd = a.x <= b.x ? -1 : 1; return [['seq', ['go', who, ['near', o, sd * 9, 0]], ['face', who, o], ['face', o, who]]]; }]];
      } },
    // —— 整個畫面 ——
    { scene: true, rx: /(「轟」的一聲|轟的一聲|轟隆|巨響|地面(一|輕輕)?震|腳下[^。]{0,8}震|地底[^。]{0,8}震|整[^，。]{0,6}震了|大門[^，。]{0,6}(撞|震|抖)|拍了一下桌子|拍桌|一掌拍在)/,
      act: (c) => (/(轟|巨響|撞)/.test(c.m[0]) ? [['quake', 0.6, 3]] : [['quake', 0.4, 2]]) },
    { scene: true, rx: /(閃電|雷光|一道雷|天雷|打雷|雷聲|劈下)/, act: () => [['flash', '#e8f0ff', 0.6], ['quake', 0.35, 1]] },
    { scene: true, rx: /(安靜了(很久|下來|一會兒|好一會兒)|(慢慢|又)?安靜下來|靜了(下來|好一會兒|很久)|誰都沒有說話|大家都沒有說話|沒有人說話|沒有人開口|一片安靜|鴉雀無聲|一下子安靜)/,
      act: (c) => {
        if (!/(大堂|屋裡|店裡|客棧裡|大家|眾人|全場|滿屋|整間|所有人|兩個人|兩人|誰|沒有人|鴉雀)/.test(c.seg + c.m[0])) return null;   // 天上、後院安靜下來：不是人
        if (!/(很久|好一會兒|誰都|沒有人|鴉雀|大家都沒有|一下子)/.test(c.m[0])) return [['wait', 1]];   // 熱鬧過後慢慢安靜下來：停一下就好
 const ids = Stage140.S.ents.filter((e) => !e.gone && e.id && e.alpha > 0.5).map((e) => e.id).slice(0, 5); return ids.length ? [['emote', ids, '…', 2.4, { gap: 0.18 }], ['wait', 1.2]] : [['wait', 1.2]]; } },
  ];
  // 開頭旁白寫某人已經在某個地方（「阿蓮蹲在井邊」「金鈴在灶前煮粥」「青苗坐在老桃樹下」）：第一句之前就放好，第一次說話也不走過來
  const POSE = /^(.*?)(已經|正|還|又|一個人|獨自)?(坐在|蹲在|站在|守在|守著|靠在|躺在|趴在|待在|倚在|在)(.*)$/;
  const PLACE = [
    [/(灶台|灶前|灶邊|灶上|鍋前|鍋邊|砧板)/, { f1: 'stove', kitchen: 'stove' }],
    [/(櫃檯|櫃台|帳台)/, { f1: 'deskR' }],
    [/(靠窗|窗邊|窗前|窗下)/, { f1: 'window' }],
    [/(表演台|書台|戲台)/, { f1: { x: 150, y: 144 } }],
    [/(樓梯)/, { f1: 'stairsFoot' }],
    [/((灶房|廚房)(的)?門口)/, { f1: 'kdoor', kitchen: 'kdoor' }],   // v146：「蹲在灶房門口」原本被當成店門口
    [/(大堂(的)?(中央|中間|正中))/, { f1: 'midR' }],
    [/(門口|門邊|門檻)/, { f1: 'inside', front: 'door' }],
    [/(井邊|井旁|井口|井欄)/, { rest: 'well', farm: 'well' }],
    [/(樹下|桃樹|樹旁|樹邊)/, { rest: 'tree', mk_gate: 'tree' }],
    [/(茶棚)/, { mk_gate: 'tea' }],   // v141：桃溪村內
    [/(告示)/, { mk_gate: 'board' }],
    [/(攤子|攤前|攤位|攤上)/, { market: 'stall' }],
    [/(船頭|船邊|船尾|漁船|船上)/, { mk_dock: 'boat' }],
    [/(石桌|樹樁)/, { rest: 'stump' }],
    [/(晾衣|竹竿)/, { rest: 'line' }],
    [/(田埂|田邊|田裡|地裡|菜園)/, { farm: 'field' }],
    [/(稻草人)/, { farm: 'scare' }],
  ];
  // 開頭那句旁白寫的地方（先出現的那個算）
  const SCENE_RX = [
    ['f1', /((?<!沒有\S{0,3})大堂(裡|中央|中間|正中))/],   // 「大堂裡安靜了很久，久到灶上的水都燒乾了」：先寫大堂就在大堂
    ['rest', /((?<!從)後院|後門|(?<![家空])院子|老桃樹|小桃樹|石桌)/],
    ['farm', /(田裡|田邊|田埂|菜田|菜園|田地裡|地裡的|田園|田中央)/],
    ['kitchen', /((?<!回(到)?)(廚房|灶房)|灶台|灶邊|灶前|灶上|砧板)/],   // 「沒有回灶房」「回到灶房」是走動，不算在廚房
    ['roof', /(屋頂|屋脊|房頂)/],
    ['front', /(前院|(?<![山城廟府宮])門外|(?<!出)門前|客棧門口|站在門口|大門口|街上)/],
  ];
  // 對話中間旁白寫少掌櫃（和誰）到了別的地方：換場景
  const SWITCH = [
    ['rest', /((到|去|進|回)(了)?後院|後院(裡)?(去|來))/],
    ['roof', /((上|到|爬上|跳上)(了)?(屋頂|屋脊|房頂))/],
    ['front', /((到|去|出|走出)(了)?(客棧)?(門口|門外)(?![的來]))/],
    ['farm', /((到|去)(了)?(田裡|田邊|菜田|菜園))/],
    ['f1', /((回到|回了|走回|進了)(大堂|客棧|店裡|屋裡))/],
    ['mk_dock', /((到了|去了|來到|走到|回到)(桃溪)?碼頭)/],   // 後門的「小碼頭」不會對到   // v141：桃溪村內
    ['market', /((到了|去了|來到|走到|逛到|逛起)(了)?(夜市|菜市|燈街))/],
    ['mk_gate', /((到了|去了|來到|走到)(鎮口|村口))/],
  ];
  const P = { cur: null, tag: null, btn: null, extra: [] };   // extra：這一場用 {name, look} 說話的人（名字 → id）
  // 沒寫名字時，指的是最近說話的那個客人的說法（他、她、老人、客人……）
  const PRON = /(他|她|老人|老者|客人|那人|那個人|這個人|書生|姑娘|少年|青年|男人|女人|婦人|大娘|大叔|老婦人|老農|禪師|和尚|道士|商人|貨郎|小販|孩子|對方|來人|守燈的人)/;
  const txt = (l) => (Array.isArray(l) && typeof l[1] === 'string' ? l[1] : '');
  const who0 = (l) => (Array.isArray(l) ? l[0] : null);
  const lookOK = (id) => {
    if (id === 'player' || id === 'uncle') return true;
    if (typeof COMPANIONS !== 'undefined' && COMPANIONS[id]) return true;
    if (typeof NPCS !== 'undefined' && NPCS[id] && NPCS[id].look) return true;
    if (typeof id === 'string' && id.startsWith('o:')) return true;   // 演出表寫的 'o:名字'（沒有外觀的人，Stage140 照名字挑樣子）
    return !!(Stage140 && Stage140.X[id]);
  };
  // 說話的人：字串 id；物件（{name, look}）就用名字當 id，外觀登記起來
  const idOf = (w) => {
    if (!w || w === 'narr' || w === 'scene') return null;
    if (typeof w === 'object') {
      if (w.narr) return null;   // v159：Talk159 旁白的名牌（事件名稱）
      // 沒有外觀的說話的人（NPCQ('少年') 這種）：用 Stage140 照名字挑的平常人樣子；「聲音」「匾額」這種不出現
      if (!w.name || (!w.look && /(聲音|聲|匾額|信|夢)/.test(w.name))) return null;
      const id = 'o:' + w.name; if (w.look) Stage140.look(id, w.look);
      if (w.name && !P.extra.some((x) => x[1] === id)) { P.extra.push([w.name, id]); P.extra.sort((a, b) => b[0].length - a[0].length); }
      return id;
    }
    return lookOK(w) ? w : null;
  };
  const resident = (id) => {
    if (id === 'player') return true;
    try { return !!(G.companions && G.companions[id] && State.available(id)); } catch (e) { return false; }
  };
  const names = () => {
    if (P._names) return P._names;
    const m = [];
    if (typeof COMPANIONS !== 'undefined') for (const id in COMPANIONS) if (COMPANIONS[id].name) m.push([COMPANIONS[id].name, id]);
    if (typeof NPCS !== 'undefined') for (const id in NPCS) if (NPCS[id] && NPCS[id].name && NPCS[id].look) m.push([NPCS[id].name, id]);
    m.push(['叔父', 'uncle'], ['雲伯', 'uncle'], ['鐵兒', 'tie']);   // v149：旁白常只寫「鐵兒」
    m.sort((a, b) => b[0].length - a[0].length);
    return (P._names = m);
  };

  const Play140 = {
    P, LEAVE, ARRIVE,
    S: [],   // 演出表（PLAY140）
    ROOM: { scene: 'room', auto: false },   // v144：跟住客交談（find 最前面挑這一個）；v147 起大堂照舊，房裡畫在客房小窗（Room64.talkOpen）；v149 起不走上樓，小窗直接打開
    off: false,   // 測試用：設成 true 就不演
    ok() {
      if (Play140.off || typeof Stage140 === 'undefined' || !Stage140.live()) return false;
      if (typeof document === 'undefined' || !document.getElementById('scene')) return false;
      if (typeof Explore !== 'undefined' && Explore.run && Game.phase === 'explore') return false;
      return true;
    },
    // 找演出表
    find(lines, tag) {
      // v144（2026-12-18 使用者要求「跟住客的閒聊直接顯示他們的房間畫面就可以了，不用走進來走出去」）：
      //   夜裡按住客、樓上傳說訪客的「交談」，那個人有客房：直接切到客房演，聊完切回大堂。
      //   比下面的專屬演出表優先（傳說訪客原本是從樓上走下來、說完再上樓）；沒有客房的（踢館對手上門之類）照舊
      if (Play140.roomOf(tag)) return Play140.ROOM;
      if (P.roomHold && P.roomOn) return Play140.ROOM;   // v149：同一次交談的下一段對話（選完選項以後）：接著在客房演
      for (const s of Play140.S) {
        if (s.tag && tag && (s.tag instanceof RegExp ? s.tag.test(tag) : [].concat(s.tag).includes(tag))) return s;
      }
      const all = lines.slice(0, s0Len(lines)).map(txt).join('\n');
      for (const s of Play140.S) {
        if (!s.when) continue;
        if (s.when instanceof RegExp ? s.when.test(all) : (typeof s.when === 'function' && s.when(lines, tag))) return s;
      }
      return null;
    },
    // 開一場演出
    make(lines, tag) {
      const s = Play140.find(lines, tag);
      if (s && s.skip) return null;
      const p = { s, tag, lines, d: null, at: -1, wait: false, fired: {}, said: {}, last: null, meet: null, scene: 'f1', host: false };
      P.extra = [];
      // v147：上一段剛演完、大家正走回原位（早上連著好幾段劇情）：這一段也要說話的人停在原地，不走回去一半又走回來
      const cont = Stage140.S.on && Stage140.S.settle;
      if (!Stage140.begin()) return null;
      p.cont = cont;
      // v147：來訪的人在待命名單裡叫 'v:id'。這一場是他說話：畫面上那一位就是他，不要再從門口走進來另一個
      const spk = new Set(lines.map((l) => idOf(who0(l))).filter(Boolean));
      let inHall = false;   // v171：說話的人是夜晚畫面上已經站在大堂裡（門口）的來訪的人
      for (const e of Stage140.S.ents) if (e.id && String(e.id).startsWith('v:') && spk.has(e.id.slice(2))) { e.id = e.id.slice(2); inHall = true; }
      if (cont) {
        const need = new Set(lines.map((l) => idOf(who0(l))).filter((x) => x && x !== 'player'));
        need.add('player');
        // v155：正要上樓、被叫回櫃檯的少掌櫃（Stage140.begin 標了 back155）照樣走回去，不停在樓梯上
        for (const e of Stage140.S.ents) if (e.id && need.has(e.id) && !e.gone && !e.leaving && e.path.length && !e.back155) { e.path = []; e.target = null; }
        // v157：上一段演完正要上樓、回灶房的夥伴，這一段也要說話：停下來，不走掉再從門口走回來
        for (const e of Stage140.S.ents) if (e.id && e.id !== 'player' && need.has(e.id) && !e.gone && e.leaving && e.rel) { e.leaving = false; e.rel = false; e.alpha = 1; e.path = []; e.target = null; }
        for (const e of Stage140.S.ents) delete e.back155;
      }
      if (s && s.extras) for (const id in s.extras) Stage140.look(id, s.extras[id]);
      Stage140.S.min = s && s.min != null ? s.min : null;
      // 自動：開頭兩句的旁白寫在哪裡
      if (!s || s.scene == null) {
        const head = Play140.head(lines);
        let best = 1e9;
        for (const [sc, rx] of SCENE_RX) { const m = rx.exec(head); if (m && m.index < best) { best = m.index; p.scene = sc; } }
        const l0 = lines.slice(0, 3).find((x) => who0(x) === 'narr');
        if ((p.scene === 'front' || p.scene === 'kitchen') && ARRIVE.test(l0 ? txt(l0) : head)) p.scene = 'f1';   // 「走進門」「站在門口」之後進門：在大堂演
        // v171（作者 2026-12-21：秦老來訪一直待在屋外）：說話的人已經站在大堂門口（v42inn 的待命名單 'v:id'，例如主線夜裡上門、寫了 door 的客人），
        //   開頭旁白寫「站在門口」也在大堂演，由他從門口走進來；切到門前的話，門口那個人會不見，再從街上走過來
        if (p.scene === 'front' && inHall) p.scene = 'f1';
        // 外面的地方：寫到那個地方的那一句裡，要有少掌櫃或住在客棧的夥伴（「城裡貼出了告示。白墨在告示前站了很久」不算）
        if (p.scene === 'f1' && !INNW.test(head)) {
          const hit = head.split(/(?<=[。！？])/).find((x) => AWAY.test(x) && Play140.named(x).some((id) => resident(id)));
          if (hit) p.scene = Play140.village(hit) || 'away';   // v141：桃溪村內的地方換到那張圖演
        }
      } else p.scene = s.scene;
      if (p.scene === 'room') p.room = Play140.roomOf(tag) || P.roomOn;   // v144：住客的客房；v149：同一次交談的下一段接著用同一間
      // v147：站在門外敲門的來訪的人（Inn42.where 是 'out'）：劇情沒寫他走進來、沒寫敲門的，就在門前演（少掌櫃開門出去）
      const vm = /^visitorTalk:(.+)$/.exec(tag || '');
      if (vm && Inn42.where(vm[1]) === 'out') {
        const op = Play140.opening(lines);
        if ((!s || s.scene == null) && p.scene === 'f1' && !ARRIVE.test(op) && !/(咚|敲)/.test(op)) p.scene = 'front';
        if (p.scene === 'front') p.visOut = vm[1];
      }
      // v146：一開始就站在一起（演出表寫 gather；沒有演出表的看開頭旁白）
      if (s && s.gather) p.gather = s.gather;
      else if (!s && /^(f1|rest|kitchen|farm|front)$/.test(p.scene) && GATHER.test(Play140.opening(lines))) p.gather = true;
      if (!(s && (s.auto === false || s.start)) && p.scene !== 'away' && p.scene !== 'roof') p.placed = Play140.placed(lines, p.scene);
      // v147（2026-12-18 使用者要求「每個角色盡量讓走路時間減少，A 跟 B 單純對話的事件，直接讓兩個講話的人一開始就站一起。
      //   除非像是 A 正在做菜、B 走過來，或是 A 講一講、B 走去做某件事」）：
      //   沒有特別寫站位的劇情，住在客棧的人一開始就站在少掌櫃旁邊（Play140.together 挑人）。
      //   開頭旁白寫某人在哪裡做什麼（p.placed）的，照舊由少掌櫃或別人走過去；旁白寫某人走進來、走過來的，那個人照舊自己走
      if (!p.gather && !(p.placed && p.placed.length) && /^(f1|rest|kitchen|farm|front|mk_gate|market|mk_dock)$/.test(p.scene)
        && (!s || (!s.start && s.auto !== false))) {
        const ids = Play140.together(p);
        if (ids.length) p.gather = ids;
      }
      // v146：開頭就放好位置的人（開頭旁白寫的、演出表 start 放的）。離少掌櫃很遠時，換少掌櫃走過去，不叫這個人離開原地
      p.anch = (p.placed || []).map((x) => x[0]);
      if (s && s.start && !s.start.some((a) => a[0] === 'scene' || Play140.mentions(a, 'player'))) for (const a of s.start) if (a[0] === 'put' && typeof a[1] === 'string' && a[1] !== 'player') p.anch.push(a[1]);
      return p;
    },
    // 這一句要做的動作：{ pre: [], with: [] }
    //   這一句要換場景（第一句切到後院、旁白寫你被拉到後院……）：先換完，其他自動動作（誰走進來、站哪裡）等換完再排
    onLine(p, line, i) {
      const A = { pre: [], with: [] }, s = p.s, w = who0(line), t = txt(line), choices = Array.isArray(line) && line[2];
      let cued = false;
      const id = idOf(w);
      const sw = [];
      // 第一句：切場景、演出表的 start
      if (!p.started) {
        p.started = true;
        if (p.scene !== 'f1') sw.push(...Play140.sceneIn(p));
        if (s && s.start) sw.push(...s.start);
        if (s && s.prep) sw.push(['call', () => s.prep(p) || []]);   // v184：開演前先放好的人，其他人照自動規則
        for (const [who, at] of p.placed || []) sw.push(['put', who, at]);
        if (p.gather) sw.push(['call', () => Play140.gather(p)]);   // v146
      }
      // 演出表的 cue
      if (s && s.cue) s.cue.forEach((c, k) => {
        if (p.fired[k]) return;
        const m = c[0];
        const hit = m instanceof RegExp ? m.test(t) : typeof m === 'number' ? m === i : typeof m === 'string' && m[0] === '@' ? w === m.slice(1) && !p.said[w] : typeof m === 'function' ? m(line, i, p) : false;
        if (!hit) return;
        p.fired[k] = true; cued = true;
        const mode = c[2] || (w === 'narr' && !choices ? 'with' : 'pre');
        (mode === 'with' && !choices ? A.with : A.pre).push(...c[1]);
      });
      // 演出表有寫這一句的動作，就不再自動加（v142 的小動作照加，會停住不動的動作不做在演出表動到的人身上）
      if (s && s.manual && s.manual.test(t)) p.manual = true;   // v184：前半場（客人上門）照自動規則，從這一句起站位全部照演出表
      const auto = (!s || s.auto !== false) && !p.manual && p.scene !== 'away' && !cued;
      p.gx = (!s || s.auto !== false || s.gx) && p.scene !== 'away';   // v184：站位全部自己寫（auto: false）的演出表，寫 gx 照樣加小動作
      // 自動：旁白寫少掌櫃（和誰）到了別的地方（後院、屋頂、門口、田裡、回到大堂）：換場景
      if (auto && w === 'narr' && i > 0 && !QUOTE.test(t)) {
        const onScr = (x) => Stage140.S.ents.some((e) => e.id === x && !e.gone);
        for (const [sc, rx] of SWITCH) {
          const m = rx.exec(t); if (!m) continue;
          const seg = Play140.sentence(t, m.index);
          if (/送/.test(seg) || !/(你|妳|\{P\})/.test(seg)) continue;   // 少掌櫃自己要去（送客到門口不算）
          const cur = p.roof ? 'roof' : Stage140.S.scene;
          if (sc === cur) break;
          let mates = Play140.named(seg).filter((x) => x !== 'player' && onScr(x));
          if (!mates.length && /(他|她)/.test(seg) && p.last && onScr(p.last)) mates = [p.last];
          const place = { player: sc === 'roof' ? Play140.roofAt(0) : 'mid' };
          mates.slice(0, 3).forEach((x, k) => { place[x] = sc === 'roof' ? Play140.roofAt(k + 1) : ['midR', 'midL', 'front'][k]; });
          sw.push(['scene', sc === 'roof' ? 'front' : sc, place]);
          p.roof = sc === 'roof'; p.roofN = mates.length; p.scene = sc; p.meet = null;
          break;
        }
      }
      A.speaker = id;
      // 第一句前要先換場景、放人（演出表的 start、開頭旁白寫好的位置）：先做完，自動規則（誰走進來、站哪裡）等做完再看
      if (sw.length) {
        A.pre.unshift(['seq', ...sw, ['call', () => { const B = { pre: [], with: [] }; Play140.autoLine(p, line, i, B, auto, A); return B.pre.concat(B.with); }]]);
      } else Play140.autoLine(p, line, i, A, auto, A);
      return A;
    },
    // 自動規則（誰走進來、走過來、走到哪裡、走掉、頭上的小符號）；B 放這一句的動作，A 是演出表已經寫的動作
    autoLine(p, line, i, B, auto, A) {
      const w = who0(line), t = txt(line), id = idOf(w);
      const used = (x) => A.pre.concat(A.with, B.pre, B.with).some((a) => Play140.mentions(a, x));
      const onScr = (x) => Stage140.S.ents.some((e) => e.id === x && !e.gone);
      // 自動：旁白寫有人進門，接下來要說話的客人就在這一句走進來
      if (auto && w === 'narr' && ARRIVE.test(t)) {
        const L = p.d ? p.d.lines : p.lines;
        for (let k = i + 1; k < Math.min(L.length, i + 4); k++) {
          const nid = idOf(who0(L[k]));
          if (!nid || nid === 'player' || QUOTE.test(txt(L[k]))) continue;
          if (!Stage140.S.ents.some((e) => e.id === nid) && !resident(nid)) { const a = Play140.enter(p, nid); if (RUNIN.test(t) && a[3]) a[3].run = true; B.with.push(a); p.said[nid] = p.said[nid] || 0; }
          break;
        }
      }
      // 自動：說話的人不在畫面上就先進來；夥伴離得太遠就走過來
      if (auto && id && id !== 'player' && !QUOTE.test(t) && !used(id)) {
        const e = Stage140.S.ents.find((x) => x.id === id && !x.gone);
        if (!e) B.pre.push(Play140.enter(p, id));
        else if (!p.said[id] && Play140.far(p, e)) {
          if ((p.anch || []).includes(id)) {
            // v146：這個人照開頭寫的待在原地（坐在櫃檯前、蹲在灶房門口……）：少掌櫃走過去
            if (Stage140.S.scene === 'f1' && !p.walked && !used('player')) {
              p.walked = true; p.meet = { x: e.x, y: e.y };
              B.pre.push(['seq', ['go', 'player', Play140.slot(p, 'player')], ['face', 'player', id], ['face', id, 'player']]);
            }
          } else if (!(p.placed || []).some((x) => x[0] === id) && !(p.s && p.s.still && p.s.start && p.s.start.some((a) => a[0] === 'put' && a[1] === id))) B.pre.push(['go', id, Play140.slot(p, id)]);   // v149：still 的演出表，start 放好的人說話時不走過來
        }
      }
      // 自動：旁白寫某人走到哪裡（你身邊、櫃台、門口、廚房、窗邊、後院、從樓上下來）
      if (auto && w === 'narr' && !QUOTE.test(t)) for (const [rx, place, o] of MOVETO) {
        const m = rx.exec(t); if (!m) continue;
        for (const who of Play140.subjects(p, t, m.index)) {
          if (used(who) || (who === 'player' && place === 'me')) continue;
          if (place === 'toRest') { if (Stage140.S.scene === 'f1' && onScr(who) && who !== 'player') B.with.push(['out', who, { to: 'kitchen' }]); continue; }
          if (place === 'fromUp') { if (!onScr(who)) B.with.push(['in', who, Play140.slot(p, who), { from: 'stairs' }]); continue; }
          if (Stage140.S.scene !== 'f1' && place !== 'me') continue;   // 大堂以外沒有櫃台、廚房
          if (place === 'me' && !onScr(who) && who !== 'player') { B.with.push(Play140.enter(p, who)); continue; }
          B.with.push(['go', who, place === 'me' ? Play140.slot(p, who) : place, o || {}]);
        }
      }
      // 自動：旁白寫某人走了
      if (auto && w === 'narr' && LEAVE.test(t) && !QUOTE.test(t)) {
        for (const who of Play140.leavers(p, t)) {
          if (used(who)) continue;
          B.with.push(p.roof ? ['fade', who] : ['out', who, UPSTAIRS.test(t) && Play140.isHome(who) ? { to: 'stairs' } : {}]);
          if (UPSTAIRS.test(t)) { Stage140.S.upstairs = Stage140.S.upstairs || {}; Stage140.S.upstairs[who] = true; }
        }
      }
      // 自動：愣住、沉默、臉紅、生氣：頭上冒小符號
      if (auto && w === 'narr' && !QUOTE.test(t)) for (const [rx, k] of EMOTE) {
        const m = rx.exec(t); if (!m) continue;
        let n = 0;
        for (const who of Play140.subjects(p, t, m.index)) if (onScr(who)) { B.with.push(['emote', who, k, k === '…' ? 2.4 : 1.6]); n++; }
        if (k === '…' && n) B.with.push(['wait', 1]);   // v142：沉默要停一下
        break;
      }
      // v142：旁白寫的小動作（拿出東西、遞東西、揮劍、哭、點頭、跪下……）
      if (p.gx && w === 'narr' && !QUOTE.test(t)) {
        // v149：只算真的會走動的動作；換場景、放好位置（scene、put、show）不算，不然屋頂上練劍的人一換場景就不練了
        const MOVE = { in: 1, go: 1, out: 1, fly: 1, fade: 1, hide: 1 };
        const busy = (a, x) => Array.isArray(a) && ((a[0] === 'seq' || a[0] === 'cut') ? a.slice(1).some((y) => busy(y, x)) : !!MOVE[a[0]] && Play140.mentions(a, x));
        // 做動作的人還不在畫面上、但接下來兩句就要說話：先讓他進來再做（例如「玄塵點了香……畫了一道符」接著玄塵說話）
        const L = p.d ? p.d.lines : p.lines, soon = {};
        if (auto) for (let k = i + 1; k < Math.min(L.length, i + 3); k++) { const nid = idOf(who0(L[k])); if (nid && nid !== 'player' && !QUOTE.test(txt(L[k]))) soon[nid] = 1; }
        const got = {}, bring = (x) => { if (got[x]) return true; if (!soon[x] || used(x)) return false; B.pre.push(Play140.enter(p, x)); got[x] = 1; return true; };
        Play140.gestures(p, t, B, (x) => A.pre.concat(A.with, B.pre, B.with).some((a) => busy(a, x)), onScr, bring);   // 會走動的動作才算這個人在忙
      }
      // v142：說話的人只說了「……」：頭上冒「…」，停一下
      if (auto && id && id !== 'player' && /^[…\s。．.]+$/.test(t) && onScr(id)) B.with.push(['emote', id, '…', 2], ['wait', 0.8]);
      if (id) { p.said[id] = (p.said[id] || 0) + 1; if (id !== 'player') p.last = id; }
    },
    // v142：旁白裡的小動作 → 動作表（GESTURE）
    gestures(p, t, B, used, onScr, bring) {
      if (/^[（(【]/.test(t)) return;   // 括號裡的說明
      const plain = t.replace(/「[^」]*」/g, (x) => '　'.repeat(x.length));   // 引號裡說的話不算
      const done = {};
      let n = 0;
      for (const G of GESTURE) {
        if (n >= 3) break;
        // v149：all 的動作，第一個對到的地方找不到人（「後院傳來叮叮噹噹的聲響。姜鐵兒……敲打一塊鐵胚」），再往後找
        const rx = G.all ? new RegExp(G.rx.source, 'g') : G.rx;
        for (let m = rx.exec(plain), tries = 0; m && tries < 4; m = G.all ? rx.exec(plain) : null, tries++) {
          if (NEG.test(plain.slice(Math.max(0, m.index - 3), m.index))) continue;   // 沒有哭、不要跪
          const seg = Play140.sentence(plain, m.index);
          const after = plain.slice(m.index + m[0].length).split(/[，。！？；]/)[0].slice(0, 14);
          const c = { m, seg, after, onScr };
          if (G.scene) { const acts = G.act(c); if (acts && acts.length) { B.with.push(...acts); n++; } break; }
          const who = Play140.doer(p, plain, m.index) || (G.alt ? G.alt(c) : null);
          if (!who || done[who + G.g] || (G.pose && used(who))) continue;
          if (!onScr(who) && !(bring && bring(who))) continue;
          let acts = null;
          try { acts = G.act(who, c); } catch (e) { Dbg.err(e, 'v142gesture'); acts = null; }
          if (!acts || !acts.length) continue;
          const doer = typeof acts[0][1] === 'string' ? acts[0][1] : who;
          if (doer !== who && (done[doer + G.g] || (G.pose && used(doer)))) continue;
          done[who + G.g] = 1; done[doer + G.g] = 1; n++;
          for (const a of acts) if (a[0] === 'give') done[a[2] + 'hand'] = 1;   // 拿到東西的人這一句不再拿出別的
          B.with.push(...acts);
          break;
        }
      }
    },
    // 這個動作是誰做的：這一小句（逗號以後）寫的名字；他／她開頭的，是前面寫到的人（不是少掌櫃）或最近說話的人；都沒有就看整句最後一個名字
    //   名字前面是「看著、對、跟、把、往、和……」的是受詞，不算
    doer(p, t, at) {
      const seg = Play140.sentence(t, at);
      const cut = Math.max(seg.lastIndexOf('，'), seg.lastIndexOf('、'), seg.lastIndexOf('；'));
      const cl = seg.slice(cut + 1);
      const L = names().concat(P.extra).sort((a, b) => b[0].length - a[0].length).concat([['{P}', 'player'], ['你', 'player'], ['妳', 'player']]);
      const OBJ = /(看|向|對|跟|給|替|把|陪|到|叫|喊|找|扶|朝|讓|被|了|往|著|和|與|同|過)$/;
      const scan = (s) => {
        const hit = []; let w = s;
        for (const [n, id] of L) {
          let k = w.indexOf(n);
          while (k >= 0) { if (!OBJ.test(w.slice(0, k))) hit.push([k, id]); w = w.slice(0, k) + '　'.repeat(n.length) + w.slice(k + n.length); k = w.indexOf(n, k + n.length); }
        }
        return hit.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      };
      const c1 = scan(cl); if (c1.length) return c1[0];
      if (/^(他|她)/.test(cl) || /^(他|她)/.test(seg.replace(/^[^，]{0,6}，(?=他|她)/, ''))) {
        const prev = scan(t.slice(0, Math.max(0, at - seg.length))).filter((x) => x !== 'player');
        return prev.length ? prev[prev.length - 1] : (p.last || null);
      }
      const c2 = scan(seg); return c2.length ? c2[c2.length - 1] : null;
    },
    ent(id) { return Stage140.S.ents.find((e) => e.id === id && !e.gone) || null; },
    mentions(a, id) { return Array.isArray(a) && (a[1] === id || (Array.isArray(a[1]) && a[1].includes(id)) || (a[0] === 'scene' && a[2] && id in a[2]) || (a[0] === 'seq' && a.slice(1).some((x) => Play140.mentions(x, id)))); },
    // 這一場的台詞寫到這個人加入、留了下來（R52.joinLine 的「某某加入了！」之類）
    joins(p, id) {
      const c = typeof COMPANIONS !== 'undefined' && COMPANIONS[id];
      if (!c || !c.name) return false;
      const all = (p.d ? p.d.lines : p.lines).map(txt).join('\n');
      return all.includes(c.name) && new RegExp(c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^。！\n]{0,10}(加入|留了下來|留下來了)').test(all);
    },
    // 住在樓上的傳說訪客（還沒加入）；old：今天以前就住下了（今天才來的從店門走進來）
    lodger(id, old) {
      try { return !resident(id) && typeof Legends !== 'undefined' && Legends.visiting(id) && (!old || Legends.settled(id)); } catch (e) { return false; }
    },
    isHome(id) { const e = Stage140.S.ents.find((x) => x.id === id); return !!(e && e.home); },
    // 誰走了：旁白裡寫到名字的人；沒寫名字就是最近說話的客人
    //   名字要在「走了」那一句（句號為止）裡、在「走了」前面；沒寫名字就是最近說話的客人
    leavers(p, t) {
      const on = (id) => Stage140.S.ents.some((e) => e.id === id && !e.gone);
      const m = LEAVE.exec(t), at = m ? m.index : t.length;
      const seg = Play140.sentence(t, at);
      let out = Play140.named(seg).filter(on);
      if (!out.length) {
        if (/(大家|所有人|眾人|客人們|他們|她們|兩個人|兩人|一行人|你們)/.test(seg) || /^(你|妳)/.test(seg)) return [];
        // 走的是旁白寫的別人（「穿白衣的人」「師兄看了她很久……就回山去了」）：句子開頭的主詞不是他、她、客人這類詞就不算
        const subj = seg.replace(/\{([^|}]*)\|([^}]*)\}/g, '$2').replace(/^(那天|後來|最後|然後|於是|接著|第二天|隔天|當晚|那晚|夜裡|這時|說完)，?/, '');
        const pm = PRON.exec(subj);
        if (seg.length > 3 && !(pm && pm.index <= 1)) return [];
        const prev = Play140.named(t.slice(0, at - seg.length)).filter(on);   // 「金鈴什麼也沒說。……她就走了」
        if (/(他|她)/.test(seg) && prev.length) out.push(prev[prev.length - 1]);
        else if (p.last && on(p.last)) out.push(p.last);
      }
      return out.filter((id) => id !== 'player');
    },
    // 一句話從句號到 at 為止的那一段
    sentence(t, at) {
      let st = 0;
      for (const c of '。！？') { const k = t.lastIndexOf(c, at - 1); if (k + 1 > st) st = k + 1; }
      return t.slice(st, at).replace(/^[」\s]+/, '');
    },
    // 這一段裡當主詞的名字（「看／向／對／跟／給／替／把／陪／到」後面的名字是受詞，不算）；「你」＝少掌櫃
    //   照出現的先後排
    named(seg) {
      const hit = []; let w = seg;
      const obj = /[看向對跟給替把陪到叫喊找扶朝讓被了]$/;
      const L = names().concat(P.extra).sort((a, b) => b[0].length - a[0].length).concat([['{P}', 'player'], ['你', 'player'], ['妳', 'player']]);
      for (const [n, id] of L) {
        let k = w.indexOf(n);
        while (k >= 0) {
          if (!obj.test(w.slice(0, k))) hit.push([k, id]);
          w = w.slice(0, k) + '　'.repeat(n.length) + w.slice(k + n.length);
          k = w.indexOf(n, k + n.length);
        }
      }
      const out = [];
      for (const [, id] of hit.sort((a, b) => a[0] - b[0])) if (!out.includes(id)) out.push(id);
      return out;
    },
    // 動作的主詞：句子裡寫到的名字；這一小句是「他／她」開頭就是最近說話的那個人
    subjects(p, t, at) {
      const seg = Play140.sentence(t, at);
      const out = Play140.named(seg);
      if (out.length) return out;
      const cl = seg.slice(Math.max(seg.lastIndexOf('，'), seg.lastIndexOf('、')) + 1);
      if (/^(他|她)/.test(cl) || /^(他|她)/.test(seg)) return p.last ? [p.last] : [];
      return [];
    },
    // 進場：大堂從門口、門前從街上（住在客棧的人從店門走出來）、後院從後門、田地從籬笆門
    // 開頭那句旁白：第一句不是括號的旁白，跳過只有日期的短句，取到下一個句號
    head(lines) {
      const l = lines.slice(0, 3).find((x) => who0(x) === 'narr' && !/^[（(【]/.test(txt(x)));
      if (!l) return '';
      const parts = txt(l).split(/(?<=[。！？])/);
      let h = '';
      // 看到第二個長句為止（「五月初八，夜裡很悶熱。你爬上屋頂……」：地點常在第二句）
      let n = 0;
      for (const s of parts) { h += s; if (s.length > 9 && ++n >= 2) break; }
      return h;
    },
    // 開頭旁白（第一個人說話之前）寫某人已經在哪裡：[[id, 站位], …]
    placed(lines, sc) {
      const out = [];
      for (const l of lines) {
        if (who0(l) !== 'narr') break;
        if (QUOTE.test(txt(l))) continue;
        for (const c of txt(l).split(/[，。！？；]/)) {
          const m = POSE.exec(c); if (!m) continue;
          const ids = Play140.named(m[1]).filter((id) => id !== 'player');
          if (ids.length !== 1 || out.some((x) => x[0] === ids[0])) continue;
          for (const [rx, at] of PLACE) if (rx.test(m[4]) && at[sc]) { out.push([ids[0], at[sc]]); break; }
        }
      }
      return out;
    },
    // v141：這一句寫的外面的地方是不是桃溪村內（碼頭、夜市、村口）：回傳 Stage140 的場景名，先寫到的算
    // v156：仙魔之約大結局「穿白衣（紅衣）的人走進地窖」：換到仙脈井，who（三個人）圍著井做 fx，停一下再換回剛才的場景
    wellTrip(who, fx) {
      let keep = [], sc = 'front';
      return [
        ['call', () => { sc = Stage140.S.scene || 'front'; keep = Stage140.S.ents.filter((e) => e.id && !e.gone && !e.leaving && !e.diner && !who.includes(e.id)).map((e) => [e.id, { x: Math.round(e.x), y: Math.round(e.y) }, e.face]); return []; }],
        ['scene', 'xian_well', { [who[0]]: 'wellL', [who[1]]: 'well', [who[2]]: 'wellR' }],
        ['face', who[0], 'R'], ['face', who[2], 'L'],
        ...fx, ['wait', 2.2],
        ['call', () => [['seq', ['scene', sc, Object.fromEntries(keep.map((q) => [q[0], q[1]]))], ...keep.map((q) => ['face', q[0], q[2] < 0 ? 'L' : 'R'])]]],
      ];
    },
    village(t) { let best = null, bi = 1e9; for (const [sc, rx] of VILL) { const m = rx.exec(t || ''); if (m && m.index < bi) { bi = m.index; best = sc; } } return best; },
    // 屋頂上的位置：從中間往兩邊排
    roofAt(k) { const r = Stage140.SPOT.front.roof(); return { x: r.x + [0, 16, -16, 32, -32][k % 5], y: r.y }; },
    enter(p, id) {
      if (p.roof) { p.roofN = (p.roofN || 0) + 1; return ['show', id, Play140.roofAt(p.roofN)]; }
      const sc = Stage140.S.scene;
      const o = {};
      if (sc === 'front') o.from = resident(id) ? 'door' : (p.side = !p.side) ? 'L' : 'R';
      else if (Stage140.MAP && Stage140.MAP[sc]) o.from = (p.side = !p.side) ? 'L' : 'R';   // v141：村裡從左右走過來
      else if (sc === 'f1' && Play140.lodger(id, true)) o.from = 'stairs';   // 已經住下的訪客：從樓上下來
      else if (sc === 'f1' && Stage140.S.upstairs && Stage140.S.upstairs[id]) o.from = 'stairs';   // v157：這次演出裡上了樓的人，再出場從樓上下來，不從門口走進來
      return ['in', id, Play140.slot(p, id), o];
    },
    // v144：夜裡跟住客交談（lodgerTalk:住客 id）、跟住在樓上還沒加入的傳說訪客交談（visitorTalk:id）：那個人住的客房
    //   回傳 { ri 第幾間, looks 房裡的人, who 住客說話時的 id }；沒有房間（例如已經退房）回傳 null，照平常在大堂演
    roomOf(tag) {
      const m = /^(lodgerTalk|visitorTalk):(.+)$/.exec(tag || '');
      if (!m || typeof G === 'undefined' || !G || !Array.isArray(G.rooms)) return null;
      const occ = P.occ0 && P.occ0.length === G.rooms.length ? P.occ0 : G.rooms.map((r) => r && r.occ);   // 按下按鈕那一刻的住房
      if (m[1] === 'lodgerTalk') {
        const l = (G.lodgers || []).find((x) => String(x.id) === m[2]);
        const ri = l ? occ.indexOf(l.id) : -1;
        if (ri < 0 || !l.name) return null;
        const looks = (l.looks && l.looks.length ? l.looks : [l.look]).filter(Boolean).slice(0, Math.max(1, Math.min(3, l.size || 1)));
        return looks.length ? { ri, looks, who: 'o:' + l.name } : null;
      }
      const ri = occ.indexOf('L:' + m[2]);
      const look = typeof LOOKS !== 'undefined' && LOOKS[m[2]];
      return ri >= 0 && look ? { ri, looks: [look], who: m[2] } : null;
    },
    // 開場切到別的地方：少掌櫃在中間，其他人說話時才進來
    sceneIn(p) {
      const sc = p.scene;
      // v147（2026-12-18 使用者要求「進入房間的交談不用放大，像平常一樣顯示房間畫面。雲生先走上樓梯，出現在小視窗的房間中；對話完再走回原位，小視窗恢復原本樣子」）：
      //   打開這間客房的小窗（Room64.talkOpen：住客坐桌子後面，少掌櫃坐右邊的凳子，說話的人頭上冒泡泡）
      // v149（2026-12-19 使用者要求「跟住客聊天不用走路上樓的過程，直接跳出小窗，雲生要出現在小窗內。結束後雲生再從樓上走下來」）：
      //   少掌櫃在大堂直接不見（記成在樓上），小窗馬上打開；整次交談（對話、選項、選完的對話）都在房裡，Play140.roomEnd 才關小窗、從樓梯走下來
      if (sc === 'room') {
        p.roomUp = true;
        if (P.roomOn && P.roomOn === p.room && Room64.mode === 'talk') return [];   // 同一次交談的下一段：小窗還開著
        P.roomOn = p.room;
        return [['call', () => { const S = Stage140.S; S.upstairs = S.upstairs || {}; S.upstairs.player = true; Room64.talkOpen(p.room); return [['hide', 'player']]; }]];
      }
      if (sc === 'roof') {   // 屋頂上：切到門前，說話的人一開始就坐在屋頂上
        p.roof = true; p.roofN = 0;
        const place = {}, who = [];
        for (const l of p.lines) { const id = idOf(who0(l)); if (id && !who.includes(id)) who.push(id); }
        if (Play140.named(Play140.head(p.lines)).includes('player') && !who.includes('player')) who.push('player');
        who.slice(0, 5).forEach((id, k) => { place[id] = Play140.roofAt(k); p.roofN = k; });
        return [['scene', 'front', place]];
      }
      if (sc === 'away') {   // 在別的地方：說話的夥伴和少掌櫃一起走出店門，演完再走回來
        const go = ['player'];
        for (const l of p.lines) { const id = idOf(who0(l)); if (id && resident(id) && !go.includes(id)) go.push(id); }
        const on = go.filter((id) => Stage140.S.ents.some((e) => e.id === id && !e.gone));
        return on.length ? [['out', on, { to: 'door', gap: 0.3 }]] : [];
      }
      if (sc === 'kitchen') { p.meet = { x: 262, y: 150 }; return [['go', 'player', { x: 262, y: 150 }, { run: true }]]; }
      const place = { player: 'mid' };
      if (p.visOut && sc === 'front') { place[p.visOut] = 'midR'; return [['scene', sc, place], ['face', p.visOut, 'L']]; }   // v147：門外的來訪的人
      // v141：桃溪村內：開頭那幾句寫到的人（「你看見鐵山在鎮口……」）一開始就在旁邊；演出表有 start 的照 start 放
      if (Stage140.MAP && Stage140.MAP[sc] && !(p.s && p.s.start)) Play140.named(Play140.head(p.lines)).filter((id) => id !== 'player' && lookOK(id)).slice(0, 2).forEach((id, k) => { place[id] = ['midR', 'midL'][k]; });
      // v147：一開始就站在一起的人（Play140.together）：換場景時一起帶過去，不在新場景裡再從入口走進來
      if (Array.isArray(p.gather)) {
        const T = Stage140.SPOT[sc] || {}, free = ['midR', 'midL', 'R1', 'L1', 'R2', 'L2'].filter((k) => T[k] && !Object.values(place).includes(k));
        for (const id of p.gather) if (!(id in place) && free.length) place[id] = free.shift();
      }
      return [['scene', sc, place]];
    },
    // 站位：圍在少掌櫃（或這一場的中心）旁邊，避開桌子和別人
    // v167（作者 2026-12-20：「8月比試的副評街坊大嬸，走路走到二樓去了」）：
    //   少掌櫃在二樓（或正從二樓走下來）、這一場在大堂演：圍著大堂中間找位置，不圍著樓上的少掌櫃；
    //   少掌櫃正在走路：圍著他要走到的地方。最後的備用位置也限在這個場景的範圍裡，不會跑到別層
    slot(p, id) {
      const S = Stage140.S, pl = S.ents.find((e) => e.id === 'player' && !e.gone);
      const sc = S.scene;
      let c = p.meet || (pl ? (pl.path.length && pl.target ? { x: pl.target.x, y: pl.target.y } : { x: pl.x, y: pl.y }) : { x: 140, y: 150 });
      if (sc === 'f1' && c.x >= SCENE.F2) c = { x: 136, y: 150 };
      const desk = SCENE.deskPos, atDesk = sc === 'f1' && pl && Math.abs(pl.x - desk.x) < 3 && Math.abs(pl.y - desk.y) < 3 && !p.meet;
      const kitchen = sc === 'f1' && c.x > 244;
      // 少掌櫃在櫃檯後面：客人站櫃檯前面；v147：自己人（住在客棧的）站櫃檯右邊，不站到門口那一側（使用者回報「阿蓮總是走到門口跟雲生說話」）
      const offs = atDesk ? (resident(id) ? [[30, 2], [30, 13], [44, 7], [44, -5]] : [[0, 21], [17, 22], [-17, 22], [30, 14], [-28, 14]])
        : [[16, 0], [-16, 0], [16, 10], [-16, 10], [30, 0], [-30, 0], [30, 10], [-30, 10], [0, 14], [44, 4], [-44, 4]];
      const busy = (x, y) => S.ents.some((e) => !e.gone && e.id !== id && Math.abs((e.target && e.path.length ? e.target.x : e.x) - x) < 11 && Math.abs((e.target && e.path.length ? e.target.y : e.y) - y) < 7);
      const zones = (sc === 'f1' && typeof Path42 !== 'undefined' && typeof Table35 !== 'undefined') ? Stage140.tablesNow().map((t) => Path42.zone(t)) : [];
      const inTable = (x, y) => zones.some((Z) => x > Z.l - 5 && x < Z.r + 5 && y > Z.t - 2 && y < Z.b + 18);
      const bounds = sc === 'f1' ? (kitchen ? [252, 312, 76, 174] : [40, 232, 62, 176]) : sc === 'front' || (Stage140.MAP && Stage140.MAP[sc]) ? [20, 300, 142, 176] : sc === 'rest' ? [40, 300, 70, 170] : sc === 'farm' ? [40, 300, 150, 176] : [0, 9999, 0, 9999];
      const ok = (x, y) => !(x < bounds[0] || x > bounds[1] || y < bounds[2] || y > bounds[3]) && !inTable(x, y) && !busy(x, y);
      for (const [dx, dy] of offs) {
        const x = c.x + dx, y = c.y + dy;
        if (ok(x, y)) return { x, y };
      }
      // 旁邊都是桌子（例如夜裡少掌櫃坐在桌邊）：找最近的一格空地
      let best = null, bd = 1e9;
      for (let dy = -36; dy <= 48; dy += 6) for (let dx = -48; dx <= 48; dx += 6) {
        const x = c.x + dx, y = c.y + dy, d = Math.hypot(dx, dy * 1.4);
        if (d < 12 || d >= bd || !ok(x, y)) continue;
        best = { x, y }; bd = d;
      }
      if (best) return best;
      // 都被占了：走道上找一格
      for (let k = 0; k < 12; k++) { const x = 60 + ((k * 37) % 170), y = 140 + (k % 3) * 10; if (!busy(x, y) && !inTable(x, y)) return { x, y }; }
      const cl = (v, a, b) => Math.max(a, Math.min(b, v));
      return { x: cl(c.x + 20, bounds[0], bounds[1]), y: cl(c.y, bounds[2], bounds[3]) };
    },
    // v146（2026-12-18 使用者要求「劇情中要講話的人，站的位子要符合一開始的狀況。例如廚藝比賽結束後……應該是要站在一起」）：
    //   開場時大家已經在一起：第一句之前就把這些人放到少掌櫃身邊，不從各自的崗位走過來
    //   p.gather：true＝開頭那一段對話裡說話的人；陣列＝這些人；函式＝回傳 { L, R }，分兩邊面對面站（踢館比完：自己人在左邊，對手在右邊）
    //   回傳動作表（put 少掌櫃、put 每個人、face）
    gather(p) {
      const S = Stage140.S, sc = S.scene, g = p.gather;
      let L = [], R = [];
      if (typeof g === 'function') { const r = g(p) || {}; L = r.L || []; R = r.R || []; }
      else R = Array.isArray(g) ? g.slice() : Play140.gatherIds(p);
      const placed = (p.placed || []).map((x) => x[0]);
      const ok1 = (id) => id && id !== 'player' && lookOK(id) && !placed.includes(id);
      L = L.filter(ok1); R = R.filter((id) => ok1(id) && !L.includes(id));
      if (!L.length && !R.length) return [];
      const T = Stage140.SPOT[sc] || {}, mid = typeof T.mid === 'function' ? T.mid() : T.mid;
      // v147：接著上一段演（大家還在少掌櫃旁邊）、或換了場景（少掌櫃已經站在中間）：圍著少掌櫃現在的位置
      const pl0 = Play140.ent('player');
      let c0 = p.meet || (pl0 && (p.cont || sc !== 'f1') ? { x: Math.round(pl0.x), y: Math.round(pl0.y) } : sc === 'f1' ? { x: 136, y: 150 } : mid);
      if (!c0) return [];
      if (sc === 'f1' && c0.x >= SCENE.F2) c0 = { x: 136, y: 150 };   // v167：少掌櫃在二樓：大家（連少掌櫃）在大堂中間站在一起，不放到樓上
      const c = { x: c0.x, y: c0.y }, two = L.length > 0;
      const offL = [[-18, 0], [-30, 9], [-32, -6], [-44, 3], [-16, 12]];
      const offR = two ? [[22, 0], [36, -6], [36, 9], [50, 2], [24, 13]]
        : [[18, 0], [-18, 0], [30, 9], [-30, 9], [32, -6], [-32, -6], [44, 2], [-44, 2], [0, 14]];
      const bounds = sc === 'f1' ? (c.x > 244 ? [252, 312, 76, 174] : [40, 232, 62, 176]) : sc === 'rest' ? [40, 300, 70, 170] : sc === 'farm' ? [40, 300, 150, 176] : [20, 300, 142, 176];
      const zones = sc === 'f1' && typeof Path42 !== 'undefined' && typeof Table35 !== 'undefined' ? Stage140.tablesNow().map((t) => Path42.zone(t)) : [];
      const fixed = sc === 'f1' && typeof Path42 !== 'undefined' ? Path42.fixed1(typeof G !== 'undefined' && G ? G.decor : null) : [];
      const taken = [{ x: c.x, y: c.y }];
      const others = S.ents.filter((e) => !e.gone && e.id && e.id !== 'player' && !L.includes(e.id) && !R.includes(e.id));
      const free = (x, y) => !(x < bounds[0] || x > bounds[1] || y < bounds[2] || y > bounds[3])
        && !zones.some((Z) => x > Z.l - 5 && x < Z.r + 5 && y > Z.t - 2 && y < Z.b + 14)
        && !fixed.some((Q) => Path42.inside(Q, x, y))
        && !taken.some((q) => Math.abs(q.x - x) < 12 && Math.abs(q.y - y) < 7)
        && !others.some((e) => Math.abs(e.x - x) < 11 && Math.abs(e.y - y) < 7);
      const pick = (offs, side) => {
        for (const [dx, dy] of offs) if (free(c.x + dx, c.y + dy)) return { x: c.x + dx, y: c.y + dy };
        let best = null, bd = 1e9;
        for (let dy = -30; dy <= 30; dy += 5) for (let dx = -60; dx <= 60; dx += 6) {
          if (side && Math.sign(dx) !== side) continue;
          const d = Math.hypot(dx, dy * 1.4); if (d < 14 || d >= bd || !free(c.x + dx, c.y + dy)) continue;
          best = { x: c.x + dx, y: c.y + dy }; bd = d;
        }
        return best || { x: c.x + (side || 1) * 20, y: c.y };
      };
      const acts = [['put', 'player', c]], at = {}, mv = [['player', c]];
      const put = (id, offs, side) => {
        // v147：已經站在少掌櫃旁邊的人（上一段剛說完話、換場景時一起帶過來的）不用再挪
        const e = Play140.ent(id);
        if (e && e.alpha > 0.5 && !two && Math.hypot(e.x - c.x, e.y - c.y) < 34 && Math.hypot(e.x - c.x, e.y - c.y) > 9 && !taken.some((q) => Math.abs(q.x - e.x) < 10 && Math.abs(q.y - e.y) < 6)) {
          const q = { x: Math.round(e.x), y: Math.round(e.y) }; taken.push(q); at[id] = q; acts.push(['face', id, q.x < c.x ? 'R' : 'L']); return;
        }
        const q = pick(offs, side); taken.push(q); at[id] = q; mv.push([id, q]); acts.push(['put', id, q], ['face', id, q.x < c.x ? 'R' : 'L']);
      };
      L.slice(0, 5).forEach((id) => put(id, offL, -1));
      R.slice(0, two ? 5 : 8).forEach((id) => put(id, offR, two ? 1 : 0));
      const first = at[R[0]] || at[L[0]];
      const pf = two || !first || first.x >= c.x ? 'R' : 'L';
      acts.push(['face', 'player', pf]);
      // v147：誰要挪、挪多遠。有人不在畫面上、或要挪超過 40 點：畫面暗一下再亮（換鏡頭），不讓人瞬間移動；都很近：走過去就好
      let far = false;
      for (const [id, q] of mv) { const e = Play140.ent(id); if (!e || e.alpha < 0.5 || Math.hypot(e.x - q.x, e.y - q.y) > 40) far = true; }
      if (far) return [['cut', ...acts]];
      const out = [];
      for (const [id, q] of mv) { const e = Play140.ent(id); if (e && Math.hypot(e.x - q.x, e.y - q.y) > 2) out.push(['go', id, q, { face: id === 'player' ? pf : q.x < c.x ? 'R' : 'L' }]); }
      return out.concat(acts.filter((a) => a[0] === 'face'));
    },
    // v147：一開始就該站在少掌櫃旁邊的人：這一場說話的、住在客棧的人（客人照舊從門口走進來）
    //   不算：旁白寫他走進來、走過來、從樓上下來的（他自己走）；演出表的 cue 會叫他走動的；換場景以後才說話的
    together(p) {
      const out = [], skip = new Set(), L = p.lines;
      const MOVE = { in: 1, go: 1, out: 1, show: 1, put: 1, fade: 1, fly: 1, hide: 1 };
      const moved = (a) => { if (!Array.isArray(a)) return; if (a[0] === 'seq' || a[0] === 'cut') return a.slice(1).forEach(moved); if (MOVE[a[0]]) [].concat(a[1]).forEach((x) => { if (typeof x === 'string') skip.add(x); }); };
      if (p.s && p.s.cue) for (const c of p.s.cue) (c[1] || []).forEach(moved);
      for (let i = 0; i < L.length && i < 40; i++) {
        const w = who0(L[i]), t = txt(L[i]);
        if (w === 'narr') {
          if (QUOTE.test(t)) continue;
          if (out.length && SWITCH.some(([, rx]) => rx.test(t))) break;   // 換場景以後說話的不算
          const walk = ARRIVE.test(t) || MOVETO.some(([rx]) => rx.test(t));
          if (walk) {
            const nm = Play140.named(t);
            nm.forEach((id) => { if (!out.includes(id)) skip.add(id); });
            if (ARRIVE.test(t) && !nm.filter((x) => x !== 'player').length) { for (let k = i + 1; k < Math.min(L.length, i + 4); k++) { const n = idOf(who0(L[k])); if (n && n !== 'player') { skip.add(n); break; } } }
          }
          continue;
        }
        if (w === 'scene' || QUOTE.test(t)) continue;
        const id = idOf(w);
        if (!id || id === 'player' || skip.has(id) || out.includes(id)) continue;
        if (!resident(id) && !Play140.ent(id)) continue;   // 客人照舊走進來；已經在畫面上的（來訪的人）一起站
        out.push(id);
      }
      return out.slice(0, 6);
    },
    // 開頭那一段對話裡說話的人（有人進門、走掉、換場景以後說話的人不算；最多六個）
    gatherIds(p) {
      const out = [];
      let talk = false;
      for (let i = 0; i < p.lines.length && i < 14; i++) {
        const l = p.lines[i], w = who0(l), t = txt(l);
        if (w === 'narr') { if (talk && (ARRIVE.test(t) || LEAVE.test(t) || SWITCH.some(([, rx]) => rx.test(t)))) break; continue; }
        talk = true;
        if (QUOTE.test(t)) continue;
        const id = idOf(w);
        if (id && id !== 'player' && !out.includes(id)) out.push(id);
      }
      return out.slice(0, 6);
    },
    // 第一個人說話之前的旁白（拿掉「」裡的話）
    opening(lines) {
      let h = '';
      for (const l of lines) { if (who0(l) !== 'narr') break; h += txt(l).replace(/「[^」]*」/g, '') + '\n'; }
      return h;
    },
    // 踢館比完：掌勺的人（少掌櫃以外）站在少掌櫃左邊，對手和評審站在右邊
    duelSides() {
      const L = [], R = [];
      if (typeof Duel === 'undefined') return { L, R };
      const ch = Duel.ch, slots = Duel.slots || (Duel.chef ? [{ chef: Duel.chef }] : []);
      for (const s of slots) if (s && s.chef && s.chef !== 'player' && !L.includes(s.chef)) L.push(s.chef);
      if (ch && ch.name) { const id = 'o:' + ch.name; if (ch.look) Stage140.look(id, ch.look); R.push(id); }
      try {
        const J = Duel.judge();
        if (J && J.name && (!ch || J.name !== ch.name)) { const id = 'o:' + J.name; if (J.look) Stage140.look(id, J.look); R.push(id); }
      } catch (e) { Dbg.err(e); }
      return { L, R };
    },
    far(p, e) {
      const pl = Stage140.S.ents.find((x) => x.id === 'player' && !x.gone);
      const c = p.meet || (pl ? { x: pl.x, y: pl.y } : null);
      return !!(c && Math.hypot(e.x - c.x, e.y - c.y) > 64);
    },
    // 這段劇情演完：還在畫面上的客人走出去，走完才往下；大家回原位
    finish(p, cb) {
      if (P.cur === p) P.cur = null;
      const S = Stage140.S;
      if (!S.on) { if (cb) cb(); return; }
      S.speaker = null;
      const acts = [];
      if (p.roomUp) {
        // v149：交談還沒結束（還有選項、選完的對話）：小窗開著、少掌櫃留在房裡，等 Play140.roomEnd 才下樓
        if (P.roomHold) { if (cb) cb(); return; }
        P.roomOn = null;
        acts.push(['seq', ['call', () => { Room64.talkClose(); return []; }], ['in', 'player', 'home', { from: 'stairs' }]]);   // v147：從客房下樓
      }
      if (p.s && p.s.end) acts.push(...p.s.end);
      if (!p.s || p.s.auto !== false) {
        const stay = (p.s && p.s.stay) || [];
        const sc = S.scene;
        for (const e of S.ents) {
          if (stay === true) break;        // stay: true：誰都不走（踢館開場：講完就開始比菜）
          if (e.gone || e.home || e.leaving || !e.id || stay.includes(e.id) || Play140.mentionsAny(acts, e.id)) continue;
          if (resident(e.id)) continue;    // 剛加入的夥伴：留下來，等一下會走到自己的位置
          if (Play140.joins(p, e.id)) { e.keep = true; continue; }   // 這一場寫到「某某加入了」：對話框關掉以後才真的加入，留下來不走
          if (sc !== 'f1') continue;       // 別的場景：切回大堂時自然不見
          acts.push(['out', e.id, Play140.lodger(e.id) ? { to: 'stairs' } : {}]);   // 住在樓上的訪客回房
        }
      }
      const done = () => { P.fin = 0; Play140.block(false); Stage140.release(); if (cb) cb(); };
      if (!acts.length) return done();
      P.fin = Date.now();   // v150：收尾走位中（Fanfare 等它，見 Play140.busy）
      Play140.block(true);
      Stage140.run(acts, done);
    },
    mentionsAny(acts, id) { return acts.some((a) => Play140.mentions(a, id)); },
    // v149：夜裡跟住客、樓上的來訪的人交談（ui.js 的 UI.talkLodger／talkVisitor）：一次交談從頭到尾都在客房演
    //   roomBegin：按下「交談」時呼叫，這次交談裡的每一段對話演完都不下樓；roomEnd：整次交談結束（選項、選完的話都說完）才關小窗、少掌櫃從樓上走下來
    roomBegin() { P.roomHold = Date.now(); P.roomOn = null; },
    roomEnd() {
      P.roomHold = false;
      const on = P.roomOn; P.roomOn = null;
      if (!on) return;
      const S = Stage140.S;
      if (!S.on) { Room64.talkClose(); return; }
      Play140.block(true);
      Stage140.run([['call', () => { Room64.talkClose(); return []; }], ['in', 'player', 'home', { from: 'stairs' }]], () => { Play140.block(false); Stage140.release(); });
    },
    // 對話框外面的擋板：演出收尾時不讓人點到底下的按鈕，點一下動作加快
    block(on) {
      let el = document.getElementById('st140');
      if (!el && on) { el = document.createElement('div'); el.id = 'st140'; el.addEventListener('click', () => Stage140.hurry()); document.body.appendChild(el); }
      if (el) el.classList.toggle('show', !!on);
    },
    // 等動作時對話框先收起來（只留下可以點的透明層）
    hideBox() {
      const el = document.getElementById('dialog'); if (!el) return;
      el.classList.add('st140');
      el.innerHTML = '<div class="st140-wait" data-act="dlgNext"></div><button class="dlg-skip st140-skip" data-act="dlgSkip">跳過劇情 »</button>';   // v143：等動作時也能跳過劇情
    },
    showBox() { const el = document.getElementById('dialog'); if (el) el.classList.remove('st140'); },
    busyBox(on) { const b = document.querySelector('#dialog .dlg-box'); if (b) b.classList.toggle('st140-busy', !!on); },
    // v150：劇情還在演（inn-01 的 Fanfare.busy 用：加入夥伴、學會新菜這類卡片等劇情演完才跳）
    //   對話框關掉以後的收尾走位（P.fin）、兩段之間的轉場（P.br）、畫面暗下來那一行字；
    //   soft（沒有人等那張卡關掉才往下走）時，跟住客、樓上訪客的整次交談（roomBegin～roomEnd）還沒結束也算。都有時間上限，卡住了也不會一直擋
    busy(soft) {
      const now = Date.now();
      if (P.fin && now - P.fin < 20000) return true;
      if (P.br && now - P.br < 20000) return true;
      const el = typeof document !== 'undefined' && document.getElementById('tr140');
      if (el && el.classList.contains('show') && !el.classList.contains('out')) return true;
      if (soft && P.roomHold && now - P.roomHold < 600000) return true;
      return false;
    },
    // ---------- 一個對話框連播好幾段（v141，2026-12-18 使用者要求） ----------
    //   呼叫的地方把每一段放在 lines.segs（同一晚好幾位夥伴上門：story-07 的 v52return；一次好幾段提示：story-09 的 Hint100.check）
    //   一段一段用自己的演出表演；前一段的人走完、回到原位以後，畫面暗下來，中間寫一行「某某走了以後……」，再接下一段
    //   不演的時候（祕境裡、無頭模擬、關掉演出）照舊接成一個對話框
    segs(all, onDone) {
      const list = all.segs.filter((L) => Array.isArray(L) && L.length);
      try { if (typeof Talk42 !== 'undefined' && Talk42.skip && Talk42.skip.has(all)) for (const L of list) Talk42.skip.add(L); } catch (e) { Dbg.err(e); }   // 已經記過對話紀錄的，分段播也不重記
      // v162（作者 2026-12-20「雲生每次不用一定要走回樓上」）：還有下一段時算成同一串劇情（UI.chain），
      //   演完一段，住在客棧的人（少掌櫃也是）站在原地等下一段（Stage140.release 的 hold157），不上樓再走下來；最後一段開始時放掉
      UI.chain = (UI.chain || 0) + 1;
      let held = true;
      const unhold = () => { if (held) { held = false; UI.chain = Math.max(0, UI.chain - 1); } };
      let i = 0;
      const step = function () {
        const L = list[i++];
        UI.chainT = Date.now();
        if (!L || i >= list.length) unhold();
        if (!L) return onDone ? onDone.apply(this, arguments) : undefined;
        const go = () => UI.dialog(L, step);
        if (i === 1) return go();
        Play140.bridge(list[i - 2], go, null, L);   // v160：把下一段也交給轉場字，同一個人接著開口就不寫「跟某某說完話以後」
      };
      return step();
    },
    // 等前一段演完（走出店門、回房、走回原位），再轉場
    //   v149：txt 有給就用它（早上連著兩段劇情，後一段寫了 bridge：元宵節市集演完「買完菜，回到客棧以後……」）
    bridge(prev, go0, txt, next) {
      P.br = Date.now();   // v150：轉場中（等前一段的人走完、畫面暗下來），接下一段時清掉
      const go = () => { P.br = 0; return go0(); };
      let text = txt || '';
      if (!txt) try { text = Play140.bridgeText(prev, next); } catch (e) { if (typeof console !== 'undefined') console.warn('v140play', e); }
      const t0 = Date.now();
      const wait = () => {
        const S = Stage140.S;
        if (S.on && typeof document !== 'undefined' && document.hidden) Stage140.reset();   // 分頁藏起來：畫面不會動，不用等
        if (S.on && !S.held157 && Date.now() - t0 < 6000) { Play140.block(true); return setTimeout(wait, 80); }   // v157：只剩等下一段的人（held157）就不用等
        Play140.block(false);
        if (S.on) Stage140.reset();
        if (!Play140.ok()) return go();
        Play140.curtain(text, go);
      };
      wait();
    },
    // 轉場那一行字：從前一段的結尾看誰住下來、誰走了、誰回房；都沒有就是跟誰說完話
    //   v160（作者 2026-12-20）：說走了、說完話的那個人在下一段（next）又開口，就改寫「在那之後……」
    bridgeText(prev, next) {
      const inNext = (ids) => Array.isArray(next) && next.some((l) => ids.includes(idOf(who0(l))));
      const nm = (id) => { if (String(id).startsWith('o:')) return id.slice(2); try { return State.name(id); } catch (e) { return (typeof COMPANIONS !== 'undefined' && COMPANIONS[id] && COMPANIONS[id].name) || ''; } };
      const others = (ids) => ids.filter((id) => id !== 'player' && nm(id));
      const gx = (t) => (typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(t, 'narr') : t);
      // 這一句以前最後一個說話的人（「她轉身就走了」的她）
      const before = (k) => { for (let j = k - 1; j >= 0; j--) { const w = who0(prev[j]); if (w === 'narr' || w === 'player') continue; const id = idOf(w); if (id && id !== 'player') return id; } return null; };
      for (let k = prev.length - 1; k >= 0; k--) {
        const l = prev[k], w = who0(l), t = txt(l);
        if (w !== 'narr' || QUOTE.test(t) || /^[（(【]/.test(t)) continue;
        if (/(加入了|留了下來|住了下來|留下來了)/.test(t)) { const ids = others(Play140.named(t)); if (ids.length) return gx(`${ids.slice(0, 2).map(nm).join('和')}留下來以後……`); }
        const m = LEAVE.exec(t);
        if (m) {
          let ids = others(Play140.named(Play140.sentence(t, m.index)));
          if (!ids.length && /(他|她)/.test(Play140.sentence(t, m.index)) && before(k)) ids = [before(k)];
          if (ids.length) return inNext(ids.slice(0, 2)) ? '在那之後……' : gx(`${ids.slice(0, 2).map(nm).join('和')}${UPSTAIRS.test(t) ? '回房' : '走了'}以後……`);
        }
      }
      // 沒有人走：跟說最多話的那個人說完話
      const n = {};
      for (const l of prev) { const id = idOf(who0(l)); if (id && id !== 'player') n[id] = (n[id] || 0) + 1; }
      const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
      if (top && inNext([top])) return '在那之後……';
      return gx(top ? `跟${nm(top)}說完話以後……` : '過了一會兒……');
    },
    // 轉場：遊戲畫面暗下來，中間一行字，再亮起來接下一段（點一下可以提早接下去）
    curtain(text, go) {
      let el = document.getElementById('tr140');
      if (!el) { el = document.createElement('div'); el.id = 'tr140'; document.body.appendChild(el); }
      el.innerHTML = '<div class="tr140-t"></div>';   // 每次重建，字的淡入才會重播
      // 蓋在遊戲畫面上（視窗大小變了也跟著）
      const fit = () => {
        const cv = document.getElementById('scene'), r = cv ? cv.getBoundingClientRect() : null;
        if (r && r.width > 0) Object.assign(el.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
        else Object.assign(el.style, { left: '0', top: '0', width: '100%', height: '100%' });
        if (el.classList.contains('show')) requestAnimationFrame(fit);
      };
      el.querySelector('.tr140-t').textContent = text || '';
      el.classList.remove('out', 'ready'); void el.offsetWidth; el.classList.add('show'); fit();
      let fired = false;
      const fire = () => {
        if (fired) return; fired = true; el.onclick = null;
        try { go(); } finally {
          setTimeout(() => { el.classList.add('out'); setTimeout(() => { if (el.classList.contains('out')) el.classList.remove('show', 'out', 'ready'); }, 650); }, 150);
        }
      };
      el.onclick = () => { if (el.classList.contains('ready')) fire(); };
      setTimeout(() => el.classList.add('ready'), 500);
      setTimeout(fire, 2400);
    },
  };
  const s0Len = (lines) => Math.min(lines.length, 60);

  // ---------- 掛上去（load 後，等其他層都裝好，才裝在最外層） ----------
  const install = () => {
    if (typeof UI === 'undefined' || !UI.dialog || typeof Stage140 === 'undefined') return;
    if (typeof Fanfare !== 'undefined' && Array.isArray(Fanfare.waits)) Fanfare.waits.push((soft) => Play140.busy(soft));   // v150
    // 哪個按鈕開始的對話（夜裡的客人、閒聊、住客）
    if (UI.onAct) UI.onAct(null, function (a, ds, el, next) {
      const b0 = P.btn, o0 = P.occ0; P.btn = a + ':' + ((ds && (ds.id || ds.k)) || '');
      // v144：按下「交談」那一刻誰住哪一間（傳說訪客答應加入時，Legends.talk 一開始就把客房空出來了；演的時候還是在他的客房）
      P.occ0 = (a === 'lodgerTalk' || a === 'visitorTalk') && typeof G !== 'undefined' && G && Array.isArray(G.rooms) ? G.rooms.map((r) => r && r.occ) : null;
      try { return next(); } finally { P.btn = b0; P.occ0 = o0; }
    }, 'ui-06.js');
    // 早上的劇情：每一段的 id
    const dc0 = Layers.below('UI.dialogChain', 'v140play', UI);
    Layers.add('UI.dialogChain', 'v140play', function (list, onDone) {
      if (!Array.isArray(list)) return dc0.apply(this, arguments);
      const L = list.map((ev, i) => {
        if (!ev || !ev.lines || !ev.id) return ev;
        const c = Object.create(ev);
        // v149：這一段寫了 bridge（跟前一段之間的轉場字），前一段也是劇情：先轉場再演
        const prev = list.slice(0, i).reverse().find((x) => x && x.lines);
        let br = null;
        if (ev.bridge && prev) { try { br = typeof ev.bridge === 'function' ? ev.bridge(prev.id) : ev.bridge; } catch (e) { Dbg.err(e, 'v149bridge'); } }
        Object.defineProperty(c, 'lines', { get() { P.tag = ev.id; if (!br) return ev.lines; const x = ev.lines.slice(); x.bridge140 = br; return x; }, configurable: true });
        return c;
      });
      return dc0.call(this, L, onDone);
    }, UI);
    const d0 = Layers.below('UI.dialog', 'v140play', UI);
    Layers.add('UI.dialog', 'v140play', function (lines, onDone) {
      // v149：早上連著的兩段劇情中間要轉場（lines.bridge140，見上面 dialogChain）：等前一段的人走完，畫面暗下來寫一行字，再演這一段
      if (Array.isArray(lines) && lines.bridge140 && !lines.bridged140 && Play140.ok()) {
        lines.bridged140 = true;
        const tag = P.tag; P.tag = null;
        return Play140.bridge(null, () => { P.tag = tag; UI.dialog(lines, onDone); }, lines.bridge140);
      }
      // v141：分好段的連播（lines.segs）：一段一段演，中間轉場
      if (Array.isArray(lines) && Array.isArray(lines.segs) && lines.segs.length > 1 && Play140.ok()) return Play140.segs(lines, onDone);
      const tag = P.tag || P.btn; P.tag = null;
      if (P.cur) { const old = P.cur; P.cur = null; old.dead = true; Play140.showBox(); }
      if (!Array.isArray(lines) || !lines.length || !Play140.ok()) return d0.apply(this, arguments);
      let p = null;
      try { p = Play140.make(lines, tag); } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      if (!p) return d0.apply(this, arguments);
      P.cur = p; p.pending = true;
      const done = onDone;
      try {
        return d0.call(this, lines, function () {
          const self = this, args = arguments;
          p.dead = true; Play140.showBox();
          Play140.finish(p, () => { if (done) return done.apply(self, args); });
        });
      } finally { p.pending = false; }
    }, UI);
    const rd0 = Layers.below('UI.renderDialog', 'v140play', UI);
    Layers.add('UI.renderDialog', 'v140play', function () {
      const p = P.cur, d = UI.dlg;
      if (!p || !d || p.dead) return rd0.apply(this, arguments);
      if (!p.d) { if (!p.pending) return rd0.apply(this, arguments); p.d = d; }
      if (p.d !== d) return rd0.apply(this, arguments);
      if (p.at === d.i) return rd0.apply(this, arguments);
      // v30lovers 的場景指令（'scene' 開頭的那一句）交給它
      const line = d.lines[d.i];
      if (Array.isArray(line) && line[0] === 'scene') return rd0.apply(this, arguments);
      p.at = d.i;
      let A = { pre: [], with: [] };
      try { A = Play140.onLine(p, line, d.i); } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      const self = this, args = arguments, at = d.i;
      const show = () => {
        Play140.showBox();
        Stage140.S.speaker = A.speaker || null;
        const out = rd0.apply(self, args);
        if (A.with.length) {
          p.wait = true; Play140.busyBox(true);
          const fin = p.waitCb = () => { if (p.waitCb === fin) p.waitCb = null; p.wait = false; if (UI.dlg === d && d.i === at) Play140.busyBox(false); };
          Stage140.run(A.with, fin);
        }
        return out;
      };
      if (!A.pre.length) return show();
      p.wait = true; Stage140.S.speaker = null;
      Play140.hideBox();
      const fin = p.waitCb = () => { if (p.waitCb === fin) p.waitCb = null; p.wait = false; if (p.dead || UI.dlg !== d || d.i !== at) return; show(); };
      Stage140.run(A.pre, fin);
    }, UI);
    const dn0 = Layers.below('UI.dialogNext', 'v140play', UI);
    Layers.add('UI.dialogNext', 'v140play', function () {
      const p = P.cur;
      if (p && !p.dead && p.wait && UI.dlg === p.d) {
        // v153：在等的動作已經被收掉了（演出中途被重設），按一下就接著往下，不會一直卡在這一句
        if (!Stage140.busy() && p.waitCb) { p.waitCb(); return; }
        Stage140.hurry(); return;
      }
      return dn0.apply(this, arguments);
    }, UI);
  };
  if (typeof window !== 'undefined') Boot.onLoad(() => setTimeout(install, 500));
  return Play140;
})();
if (typeof window !== 'undefined') window.Play140 = Play140;

// ---------- 演出表 ----------
//  臨時人物的外觀（仙盟、玄冥宗的弟子）
const LOOK140 = {
  xm1: { skin: '#f4d0ae', hair: '#1a1a24', style: ['topknot', 'kpin'], acc: '#70a0d8', cloth: '#eef2fa', clothS: '#c0cce0', accent: '#6a9ad0', pants: '#8a94a8', fig: { outfit: 'daoist', bangs: 'swept', eye: 'cool', eyeCol: '#385888', trait: 'swordhilt' } },
  xm2: { skin: '#f6d6b8', hair: '#22202a', style: ['bun', 'kpin'], acc: '#70a0d8', cloth: '#f0f4fa', clothS: '#c4cfe0', accent: '#7aa4d4', pants: '#8a94a8', fig: { outfit: 'daoist', bangs: 'neat', eye: 'gentle', eyeCol: '#385888', trait: 'whisk' } },
  xm3: { skin: '#eec8a4', hair: '#141420', style: ['ponytail', 'headband'], acc: '#6090c8', cloth: '#e8eef8', clothS: '#b8c6dc', accent: '#5a8ac4', pants: '#7c879c', fig: { outfit: 'wuxia', bangs: 'sideR', eye: 'cool', eyeCol: '#385888', trait: 'swordhilt' } },
  mm1: { skin: '#f0c8a4', hair: '#1a0c10', style: ['topknot', 'headband'], acc: '#c83030', cloth: '#6a1622', clothS: '#480e16', accent: '#1a1418', pants: '#2a1418', fig: { outfit: 'wuxia', bangs: 'spiky', eye: 'sharp', eyeCol: '#9a1828', trait: 'saber' } },
  mm2: { skin: '#f3cba8', hair: '#2a1018', style: ['long', 'pin'], acc: '#e0b040', cloth: '#7a1a2a', clothS: '#521018', accent: '#c8a040', pants: '#2a1418', fig: { outfit: 'dancer', bangs: 'sideL', eye: 'sharp', eyeCol: '#9a1828', trait: 'shawl' } },
  mm3: { skin: '#e8c09c', hair: '#140a0e', style: ['ponytail'], acc: '#8a1828', cloth: '#701828', clothS: '#4c0e18', accent: '#c83030', pants: '#241014', fig: { outfit: 'wuxia', bangs: 'sideR', eye: 'sharp', eyeCol: '#9a1828', trait: 'saber' } },
};
//  v157：艾山的駝隊（三個駝夫、兩隻駱駝）；駱駝的外觀寫 beast157，由 art-08 的 Beast157 畫
const CARAVAN157 = {
  c157a: { skin: '#d39a72', hair: '#2b2230', style: ['turban', 'beard'], acc: '#e8dec8', cloth: '#7a5238', clothS: '#5a3a24', accent: '#e0b040', pants: '#3a2a1a', fig: { outfit: 'desert', bangs: 'neat', eye: 'bright' } },
  c157b: { skin: '#c88a5a', hair: '#1a1410', style: ['turban'], acc: '#b88a48', cloth: '#c88a3a', clothS: '#8a5a2a', accent: '#e0b040', pants: '#4a2820', fig: { outfit: 'desert', bangs: 'neat', eye: 'bright' } },
  c157c: { skin: '#d8a880', hair: '#c8c4bc', style: ['turban', 'beard'], acc: '#f0ead8', cloth: '#6a3a58', clothS: '#4a2840', accent: '#e0b040', pants: '#3a2a1a', fig: { outfit: 'desert', bangs: 'neat', eye: 'bright' } },
  c157camel1: { beast157: 'camel', rug: '#b84030', rug2: '#f0c040' },
  c157camel2: { beast157: 'camel', rug: '#2a6a8a', rug2: '#e8dec8' },
};
//  後院送別宴：駝隊的人圍著炭火坐，駱駝拴在樹旁邊（下面三筆一起用）
const FEAST157 = [['seq', ['scene', 'rest', { player: 'mid', aishan: 'midR', c157a: 'L2', c157c: 'L1', c157b: 'R2', c157camel1: { x: 244, y: 108 } }], ['face', ['aishan', 'c157b', 'c157camel1'], 'L']]];
//  v184：傳說夥伴二選一（story-11 的 v184pair）。走到某個人旁邊的動作：near184(誰走, 走到誰旁邊, 橫向差, 直向差)
const near184 = (who, to, dx, dy, o) => ['call', () => { const e = Play140.ent(to); return e ? [['go', who, { x: e.x + dx, y: e.y + (dy || 0) }, o || {}]] : []; }];
//  要站的地方旁邊有別的夥伴：開演時讓他們到大堂左邊，不擋住說話的人
const ROOM184 = [{ x: 102, y: 140 }, { x: 104, y: 156 }, { x: 90, y: 146 }, { x: 116, y: 146 }];
const room184 = (cast, spots, to = ROOM184) => ['call', () => Stage140.S.ents.filter((e) => e.id && !e.gone && !cast.includes(e.id) && spots.some(([x, y]) => Math.abs(e.x - x) < 26 && Math.abs(e.y - y) < 30)).map((e, i) => ['put', e.id, to[i % to.length]])];
//  劍無歸和瑤光起衝突（留下誰都用同一張表，只會播到其中一邊）
const STAR184 = [
  // 瑤光上門：坐下來喝甜湯，劍無歸在窗邊那一頭
  [/吃早飯，阿蓮端了一碗熱甜湯|剛坐下來，阿蓮端了一碗熱甜湯/, [['seq', ['go', 'yaoguang', ['seatR', 0]], ['item', 'lian', 'bowl', 3], near184('lian', 'yaoguang', -20, 4), ['give', 'lian', 'yaoguang', 'bowl']]]],
  [/抬起頭。「喀」的一聲/, [['face', 'yan', 'R'], ['flash', '#d8ecff', 0.5], ['item', 'yaoguang', 'bowl', 1.6]]],
  // 劍無歸上門：從她旁邊走過去
  [/經過.*吃早飯的那一桌/, [['seq', near184('yan', 'yaoguang', -4, 18), ['flash', '#d8ecff', 0.5], ['item', 'yaoguang', 'bowl', 1.6]]]],
  [/差一點就滅了/, [['tremble', 'yaoguang', 1.4], near184('lian', 'yaoguang', -20, 4, { run: true })]],
  [/他往後退了一步，又退了一步，一直退到門邊/, [['seq', ['go', 'yan', { x: 40, y: 164 }], ['face', 'yan', 'R']]]],
  [/他退得越遠，那點光就越亮/, [['glow', 'yaoguang', '#c8d8ff', 2.4]]],
  // 留劍無歸
  [/^嗯！摘星台離天上近/, [['go', 'yaoguang', 'midL'], ['face', 'yaoguang', 'player']]],
  [/先退到院子的另一頭，等她走遠了/, [['out', 'yan'], ['seq', ['wait', 0.8], ['out', 'yaoguang'], ['in', 'yan', 'inside']]]],
  [/把那串糖葫蘆用紙包好/, [['seq', ['go', 'yan', 'deskF'], ['item', 'yan', 'bundle', 1.6]]]],
  [/他關上門，在窗邊坐了下來/, [['go', 'yan', ['seat', 0]]]],
  // 留瑤光
  [/這罐茶葉帶著/, [['seq', ['go', 'lian', { x: 58, y: 160 }, { run: true }], ['give', 'lian', 'yan', 'jar']]]],
  [/劍無歸提著那罐茶葉走出大門/, [['out', 'yan']]],
  [/心口的光慢慢亮了起來/, [['glow', 'yaoguang', '#c8d8ff', 3]]],
  [/一點都不開心/, [['droop', 'yaoguang', 2.4]]],
];
//  呂布和謝夫起衝突：上門的那位站在靠門的左邊，盤子往呂布身後丟，落在大堂中間的空地上
const gate184 = () => {
  const v = (Pair184.guest('gate') || [])[1];
  return v === 'xiefu' ? { xiefu: { x: 104, y: 130 }, lubu: { x: 172, y: 130 }, at: { x: 204, y: 130 }, room: [{ x: 128, y: 166 }, { x: 150, y: 168 }, { x: 172, y: 166 }, { x: 194, y: 168 }] }
    : { xiefu: { x: 192, y: 130 }, lubu: { x: 122, y: 130 }, at: { x: 86, y: 130 }, room: [{ x: 128, y: 166 }, { x: 150, y: 168 }, { x: 172, y: 166 }, { x: 194, y: 168 }] };
};
const meet184 = ['call', () => {
  const W = gate184();
  return [room184(['lubu', 'xiefu', 'player', 'lian'], [[W.xiefu.x, 134], [W.lubu.x, 134], [W.at.x, 134], [146, 150], [164, 152]], W.room),
    ['go', 'player', { x: 144, y: 151 }], ['go', 'lian', { x: 164, y: 153 }], ['go', 'lubu', W.lubu, { run: true }], ['go', 'xiefu', W.xiefu, { run: true }],
    ['seq', ['wait', 0.5], ['face', 'lubu', 'xiefu'], ['face', 'xiefu', 'lubu'], ['glow', 'xiefu', '#ff6a5a', 1.8]]];
}];
//  丟盤子：n 個，呂布往左右各閃一次
const toss184 = (n) => ['call', () => { const W = gate184(), L = W.lubu; return [['toss', 'xiefu', n, W.at], ['seq', ['wait', 0.25], ['go', 'lubu', { x: L.x, y: L.y - 9 }, { run: true }], ['go', 'lubu', { x: L.x, y: L.y + 7 }, { run: true }], ['go', 'lubu', L, { run: true }], ['face', 'lubu', 'xiefu']]]; }];
const GATE184 = [
  [/灶房裡就「哐啷」一聲。謝夫衝了出來/, [meet184]],
  [/呂布正好從灶房走出來，嘴裡咬著一個饅頭/, [['item', 'lubu', 'bun', 2.4], meet184]],
  [/它抱起一疊盤子，一個接一個往呂布身上丟/, [toss184(3)]],
  [/呂布左閃右閃，一個都沒有被打中/, [toss184(4)]],
  [/那是上個月才買的盤子/, [['jump', 'lian']]],
  [/謝夫，停！/, [['seq', ['go', 'player', ['near', 'xiefu', 0, 14]], ['face', 'player', 'xiefu']]]],
  [/所有人都轉過頭，看著呂布/, [['call', () => [['face', Stage140.S.ents.filter((e) => e.id && e.id !== 'lubu' && !e.gone).map((e) => e.id), 'lubu']]]]],
  [/啊。那個門啊/, [['emote', 'lubu', '汗', 1.8]]],
  [/吾就跟赤兔一起撞進去了/, [['jump', 'lubu']]],
  [/整座地宮都在搖/, [['tremble', 'xiefu', 1]]],
  [/呂布張開嘴，又閉上了/, [['emote', 'lubu', '…', 1.8]]],
  [/他蹲了下去，把地上的碎片一片一片撿起來/, [['seq', ['call', () => { const W = gate184(); return [['go', 'lubu', { x: W.at.x + (W.lubu.x > W.at.x ? 14 : -14), y: W.at.y + 2 }]]; }], ['kneel', 'lubu'], ['wait', 0.7], ['sweep'], ['item', 'lubu', 'bundle', 1.4]]]],
  [/做了二百九十七年的飯，辛苦了/, [['seq', ['stand', 'lubu'], ['call', () => [['go', 'lubu', gate184().lubu]]], ['face', 'lubu', 'xiefu'], ['face', 'xiefu', 'lubu']]]],
  [/還舉著最後一個盤子/, [['item', 'xiefu', 'plate', 2.2], ['call', () => (PAIR184_TEXT.gate.core() ? [['glow', 'xiefu', '#7af0e8', 1.6]] : [])]]],
  [/它的手又抓起了那個盤子/, [['item', 'xiefu', 'plate', 6], ['emote', 'lubu', '汗', 1.6]]],
  // 留謝夫
  [/他大步走到門口，又走了回來/, [['seq', ['go', 'lubu', 'inside'], ['wait', 0.3], ['go', 'lubu', 'deskF'], ['item', 'lubu', 'bundle', 1.4]]]],
  [/馬蹄聲往北邊去了/, [['out', 'lubu']]],
  [/謝夫走回灶台前面，卻沒有馬上點火/, [['go', 'xiefu', 'stove']]],
  // 留呂布
  [/你把偃甲心核放回謝夫的胸口/, [['seq', ['give', 'player', 'xiefu', 'token'], ['glow', 'xiefu', '#7af0e8', 1.8], ['bow', 'xiefu']]]],
  [/謝夫又回過頭，把一條摺得方方正正的抹布/, [['seq', ['go', 'xiefu', 'inside'], ['go', 'lian', { x: 58, y: 162 }], ['give', 'xiefu', 'lian', 'paper']]]],
  [/謝夫回偃師地宮去了/, [['out', 'xiefu']]],
  [/吾是不是闖了一個很大的禍/, [['droop', 'lubu', 2]]],
  [/他在門口站了好一會兒，才轉過身/, [['seq', ['go', 'lubu', 'inside'], ['wait', 0.4], ['face', 'lubu', 'player']]]],
];
//  早上在樓上醒來的（先當客人住下來的那位）從樓梯下來；在店裡的那位先坐好、或在灶房忙
const home184 = (k) => () => {
  const v = (Pair184.guest(k) || [])[1];
  return k === 'star' ? (v === 'yan' ? [['put', 'yaoguang', ['seatR', 0]]] : [['put', 'yan', ['seat', 0]]]) : v === 'xiefu' ? [['put', 'lubu', 'kitchen']] : [['put', 'xiefu', 'stove']];
};
const first184 = (k) => ['call', () => { const v = (Pair184.guest(k) || [])[1]; return v ? [['in', v, k === 'gate' ? 'midL' : 'L2', { from: 'stairs' }]] : []; }];
const PLAY140 = [
  // —— v184 傳說夥伴二選一：劍無歸和瑤光（劍氣會讓瑤光心口的光變暗）、謝夫和呂布（撞壞地宮大門），文字在 story-11 的 v184pair ——
  //   剛上門就起衝突的：前半場是原本的上門介紹（legends.js），照自動規則演，從衝突那一句起照這裡的站位
  { when: (L, tag) => /^legend_/.test(tag || '') && L.some((l) => /心口的光晃了兩下/.test(l[1])), scene: 'f1', prep: home184('star'), manual: /「喀」的一聲|阿蓮端了一碗熱甜湯/, cue: STAR184 },
  { when: (L, tag) => /^legend_/.test(tag || '') && L.some((l) => /有入侵者！有入侵者/.test(l[1])), scene: 'f1', prep: home184('gate'), manual: /哐啷|嘴裡咬著一個饅頭/, cue: [[/客棧大門差點被整扇撞飛/, [['in', 'lubu', 'inside', { run: true }]]], ...GATE184] },
  { tag: 'pair_star_clash', auto: false, gx: true, start: [['put', 'player', 'mid'], ['put', 'lian', 'midR'], ['call', home184('star')], first184('star')], cue: STAR184 },
  { tag: 'pair_star_inv', cue: [
    [/倒了兩杯，把其中一杯推到對面/, [['item', 'yan', 'cup', 2]]],
    [/你寫了一封短短的信/, [['item', 'player', 'paper', 2]]],
    [/捧了一塊冰出來/, [['glow', 'yaoguang', '#d8f0ff', 2.4]]],
    [/心口那點星光亮亮的/, [['glow', 'yaoguang', '#fff4c8', 2.6]]],
    [/瑤光趴在桌上寫了半個時辰/, [['item', 'yaoguang', 'paper', 2.4]]],
  ] },
  { tag: 'pair_star_made', auto: false, gx: true, start: [['call', () => {
      const s = Pair184.S('star');
      const at = s.out === 'yaoguang' ? { yaoguang: { x: 30, y: 178 }, yan: ['seat', 0] } : s.out === 'yan' ? { yan: { x: 30, y: 178 }, yaoguang: 'midL' } : Pair184.made('star') && G.companions.yan && G.companions.yan.joinedDay === G.day ? { yan: { x: 40, y: 164 }, yaoguang: 'midL' } : { yaoguang: ['seatR', 0], yan: ['seat', 0] };
      return [...Object.keys(at).map((id) => ['put', id, at[id]]), ['put', 'player', 'mid'], ['put', 'lian', 'midR']];
    }]], cue: [
    // 併成長長的一桌：兩個人各坐一頭，劍無歸一個位子一個位子挪過去
    [/阿蓮把幾張桌子併成長長的一桌/, [['scene', 'f1', { yaoguang: ['seatR', 0], yan: ['seat', 0], player: 'mid', lian: 'midR' }], ['face', 'yaoguang', 'L'], ['face', 'yan', 'R']]],
    [/你倒了第一杯茶/, [['seq', ['item', 'yan', 'cup', 1.6], near184('yan', 'yaoguang', -84, 4)]]],
    [/第二杯喝完/, [['seq', ['item', 'yan', 'cup', 1.2], near184('yan', 'yaoguang', -60, 4)]]],
    [/喝完第六杯/, [near184('yan', 'yaoguang', -20, 2, { slow: true }), ['face', 'yan', 'R']]],
    [/安安穩穩地亮著/, [['glow', 'yaoguang', '#fff4c8', 3]]],
    [/低頭看著手裡的茶杯/, [['droop', 'yan', 2.4]]],
    [/喝甜湯喝到睡著了/, [['emote', 'yaoguang', 'zz', 3]]],
  ] },
  { tag: 'pair_star_again', cue: [[/看了看自己的手/, [['droop', 'yan', 1.8]]], [/^喝！/, [['jump', 'yaoguang']]]] },
  { tag: ['pair_gate_clash', 'pair_gate_owe'], auto: false, gx: true, start: [['put', 'player', 'mid'], ['put', 'lian', 'midR'], ['call', home184('gate')], first184('gate')], cue: GATE184 },
  { tag: 'pair_gate_inv', min: 1230, auto: false, gx: true, start: [room184(['lubu', 'xiefu', 'player', 'lian'], [[228, 158], [250, 166], [206, 158]]), ['call', () => (G.companions.lubu ? [['put', 'lubu', { x: 150, y: 140 }], ['kneel', 'lubu'], ['item', 'lubu', 'pole', 2.4], ['put', 'player', { x: 182, y: 148 }], ['face', 'player', 'lubu'], ['face', 'lubu', 'player']] : [['put', 'player', 'mid'], ['put', 'xiefu', 'midR'], ['face', 'xiefu', 'player'], ['item', 'xiefu', 'token', 2.2]])]],
    cue: [[/謝夫拿出一塊銅片|謝夫低頭看著那塊銅片/, [['item', 'xiefu', 'token', 2.2]]], [/^誰要拆！/, [['stand', 'lubu']]], [/^你照著寫了/, [['item', 'player', 'paper', 2]]]] },
  { tag: 'pair_gate_again', start: [['put', 'lubu', 'counterEnd'], ['put', 'xiefu', 'kdoor'], ['face', 'lubu', 'R'], ['face', 'xiefu', 'L']], cue: [[/啊。那個門啊/, [['emote', 'lubu', '汗', 1.8]]]] },
  // 修門：在偃師地宮的大門口；門裝好以後換成新門的那張圖
  { tag: 'pair_gate_made', scene: 'mech_gate', auto: false, start: [['call', () => [['put', 'player', 'midL'], ['put', 'xiefu', Pair184.S('gate').out === 'xiefu' ? 'sill' : 'midR'], ['hide', 'lubu'], ['face', 'player', 'R'], ['face', 'xiefu', 'L']]]], cue: [
    [/謝夫拿著一支掃把/, [['item', 'xiefu', 'pole', 2]]],
    [/地面忽然一震一震的/, [['quake', 1.6, 1.4], ['face', ['player', 'xiefu'], 'L'], ['in', 'lubu', 'L2', { from: 'L', slow: true }]]],
    [/走到門框前面/, [['seq', ['quake', 0.3, 1.6], ['go', 'lubu', 'sillL'], ['face', 'lubu', 'R']], ['go', 'player', 'L1'], ['go', 'xiefu', 'sillR'], ['face', 'xiefu', 'L']]],
    [/^咚、咚、咚。$/, [['quake', 0.9, 0.7]]],
    [/把城門量了一遍/, [['item', 'xiefu', 'pole', 2]]],
    [/最後一根門軸「喀」的一聲卡了進去/, [['seq', ['item', 'lubu', 'hammer', 1.4], ['quake', 0.5, 1.2], ['scene', 'mech_gate2', { player: 'L1', lubu: 'midL', xiefu: 'midR' }], ['face', ['player', 'lubu'], 'R'], ['face', 'xiefu', 'L']]]],
    [/一盞一盞亮了起來/, [['flash', '#ffe2a0', 0.9]]],
    [/把「入侵者」底下的那個名字磨掉/, [['item', 'xiefu', 'token', 2.4]]],
    [/回客棧的路上/, [['out', ['lubu', 'xiefu', 'player'], { to: 'L', gap: 0.5 }]]],
  ] },
  // —— 主線「仙魔之約」臘月初八：天還沒亮，客棧門外左邊站著仙盟、右邊站著玄冥宗，各帶三個人；少掌櫃推門出來站在中間 ——
  { tag: 'saga_finale', when: /門外已經站滿了人/, min: 5 * 60 + 50, extras: LOOK140,
    start: [['scene', 'front', { wei: 'L1', xm1: 'L2', xm2: 'L3', xm3: 'L4', yin: 'R1', mm1: 'R2', mm2: 'R3', mm3: 'R4' }],
      ['face', ['wei', 'xm1', 'xm2', 'xm3'], 'R'], ['face', ['yin', 'mm1', 'mm2', 'mm3'], 'L']],
    cue: [
      // v142：天上裂開金色的口子、井水作響；匾額亮起來；少掌櫃手心發燙
      [/夜空裂開了一道淡金色的口子/, [['flash', '#ffd860', 1.4], ['quake', 0.8, 1]]],
      [/四個字一筆一筆地亮了起來/, [['flash', '#ffd860', 1.4]]],
      [/匾額上的光漫過了門檻/, [['flash', '#ffd860', 1.8]]],
      [/手心就猛地發燙/, [['glow', 'player', '#ffb060', 2.6]]],
      [/手心燙得發麻，頭一陣一陣地暈/, [['glow', 'player', '#ffb060', 2.6], ['tremble', 'player', 1.4]]],
      [/門外已經站滿了人/, [['in', 'player', 'mid', { from: 'door' }]]],
      [/屋脊上不知道什麼時候多了一個白衣人/, [['show', 'heshi', 'roof']]],
      // 少掌櫃站上門檻、往前站一步（靈脈沒恢復的兩種說法）
      [/你站在門檻上/, [['go', 'player', { x: 160, y: 141 }], ['face', ['wei', 'xm1', 'xm2', 'xm3'], 'R'], ['face', ['yin', 'mm1', 'mm2', 'mm3'], 'L']]],
      [/你往前站了一步/, [['go', 'player', { x: 160, y: 157 }]]],
      [/兩邊的人都往後退了半步/, [['go', ['wei', 'xm1', 'xm2', 'xm3'], [{ x: 112, y: 150 }, { x: 94, y: 144 }, { x: 96, y: 160 }, { x: 78, y: 152 }]], ['go', ['yin', 'mm1', 'mm2', 'mm3'], [{ x: 208, y: 150 }, { x: 226, y: 144 }, { x: 224, y: 160 }, { x: 242, y: 152 }], { d: 0.15 }]]],
      // 請仙盟封脈：白衣弟子走進客棧下地窖，玄冥宗的人往右邊走光，殷照夜最後
      //   v156：白衣弟子走進店門以後，換到地窖的仙脈井（三個人圍著井落符、井水沉下去），再換回門前
      [/穿白衣的人一個接一個走進地窖/, [['seq', ['out', ['xm1', 'xm2', 'xm3'], { to: 'door', gap: 0.6 }], ['go', 'player', 'midR'], ['face', 'player', 'L'], ...Play140.wellTrip(['xm1', 'xm2', 'xm3'], [['flash', '#e8f4ff', 1.2], ['item', 'xm2', 'talisman', 2]])]]],
      [/穿玄紅衣服的人像退潮一樣/, [['out', ['mm1', 'mm2', 'mm3'], { to: 'R', gap: 0.3 }], ['out', 'yin', { to: 'R', d: 1.4 }]]],
      // 讓玄冥宗開脈：紅衣弟子走進客棧，白衣弟子御劍飛走，衛清商在門檻外站一會兒才走
      //   v156：紅衣弟子走進店門以後，換到仙脈井（舊封條燒掉、井水漲起來），再換回門前
      [/穿玄紅衣服的人走進了地窖/, [['seq', ['out', ['mm1', 'mm2', 'mm3'], { to: 'door', gap: 0.6 }], ['go', 'player', 'midL'], ['face', 'player', 'R'], ...Play140.wellTrip(['mm1', 'mm2', 'mm3'], [['flash', '#ff9060', 1.2], ['quake', 0.6, 1]])]]],
      [/穿白衣的人御劍離開了/, [['fly', ['xm1', 'xm2', 'xm3'], { gap: 0.5 }], ['seq', ['go', 'wei', { x: 146, y: 142 }], ['wait', 1.2], ['fly', 'wei']]]],
      // 沒能做出抉擇：台詞寫「大堂裡安靜了很久」，換到大堂裡演，最後兩邊一前一後走出店門
      [/大堂裡安靜了很久/, [['scene', 'f1', { wei: 'L1', xm1: 'L2', xm2: 'L3', xm3: 'L4', yin: 'R1', mm1: 'R2', mm2: 'R3', mm3: 'R4', player: 'mid' }],
        ['face', ['wei', 'xm1', 'xm2', 'xm3'], 'R'], ['face', ['yin', 'mm1', 'mm2', 'mm3'], 'L']], 'pre'],
      [/一前一後走出了雲來客棧的大門/, [['out', ['xm1', 'wei', 'xm2', 'xm3'], { to: 'L', gap: 0.3 }], ['out', ['mm1', 'yin', 'mm2', 'mm3'], { to: 'R', gap: 0.3, d: 0.9 }]]],
      [/這頓飯，我們就不吃了/, [['face', 'yin', 'R'], ['face', 'wei', 'L']]],
      // 雲來續約：收劍、放刀，大家走進客棧吃麵
      [/同時看向你，又同時抬頭看了門楣上的匾額/, [['face', 'wei', 'player'], ['face', 'yin', 'player']]],
      [/把劍收進了鞘裡/, [['face', 'wei', 'player'], ['face', 'yin', 'player']]],
      [/擠在同一間大堂裡吃陽春麵/, [['seq',
        ['out', ['player', 'wei', 'yin', 'xm1', 'mm1', 'xm2', 'mm2', 'xm3', 'mm3'], { to: 'door', gap: 0.22 }],
        ['scene', 'f1', { wei: ['seat', 0], xm1: ['seat', 1], xm2: ['seat', 2], xm3: ['seat', 3], yin: ['seatR', 0], mm1: ['seatR', 1], mm2: ['seatR', 2], mm3: ['seatR', 3], player: 'mid' }]]], 'pre'],
      // 守井一生（老匾額沒亮）：少掌櫃走進店裡下地窖（v156：換到仙脈井，少掌櫃蹲在井前按著井欄，衛清商、殷照夜站在兩邊；後面鶴使也在井邊出現）
      [(l, i, p) => /你走下地窖，把手按在井欄上/.test(l[1]) && (p.well = true), [['seq', ['out', 'player', { to: 'door' }], ['scene', 'xian_well', { player: 'well', wei: 'edgeL', yin: 'stairs' }], ['kneel', 'player'],
        ['go', 'wei', 'wellL'], ['face', 'wei', 'R'], ['go', 'yin', 'wellR'], ['face', 'yin', 'L']]]],
      [/沒有人留下來吃麵/, [['out', ['xm1', 'xm2', 'xm3', 'wei'], { to: 'L', gap: 0.3 }], ['out', ['mm1', 'mm2', 'mm3', 'yin'], { to: 'R', gap: 0.3, d: 0.6 }]]],
      // 鶴使
      [(l, i, p) => p.well && /^掌櫃。你身上也有那條靈脈/.test(l[1]), [['seq', ['fade', 'heshi'], ['wait', 0.3], ['show', 'heshi', { x: 160, y: 146 }]]], 'pre'],
      [/鶴使在門口站了很久，才一步踏上屋脊/, [['seq', ['wait', 2.2], ['fly', 'heshi']]]],
      // 守井（靈脈恢復、匾額沒亮）：兩邊收刀走了，屋脊上看戲的鶴使也跟著飛走
      [/兩邊的人收起刀劍走了，沒有人留下來吃麵/, [['fly', 'heshi', { d: 1.2 }]], 'with'],
      [/一步踏上屋脊，走進了那道金色的口子/, [['fly', 'heshi']]],
      [/天門無聲地合了起來|天上落下一場很輕的雪/, [['fade', 'heshi']]],
    ],
    end: [['out', ['xm1', 'xm2', 'xm3', 'wei'], { to: 'L', gap: 0.25 }], ['out', ['mm1', 'mm2', 'mm3', 'yin'], { to: 'R', gap: 0.25 }], ['fade', 'heshi']],
  },
  // —— 踢館開場（duel.js Duel.start）：講完就開始比菜，挑戰者和評審不走出店門 ——
  //   v167：少掌櫃在二樓的話，一開場就從樓梯頂走下樓到大堂中間（不然掌櫃不在場，來的人只能圍著樓梯口站）；
  //     直接從一樓看得到的樓梯頂小跑步下來，不先走完二樓那一段看不見的路（第一句要等他走到才出來）
  { when: /前來踢館！/, stay: true,
    start: [['call', () => { const pl = Play140.ent('player'); return pl && pl.x >= SCENE.F2 ? [['seq', ['put', 'player', { x: 22, y: 50 }], ['go', 'player', { x: 136, y: 150 }, { run: true }]]] : []; }]] },
  // —— v171 開場（data.js STORY.prologue）：叔父說完話走出店門以後，樓上「匡啷」一聲，阿蓮拉著蘇嵐從二樓一起走下來，走到少掌櫃旁邊說話 ——
  //   （2026-12-21 作者：「阿蓮跟蘇嵐兩個人一起從二樓走下來，再走到雲生旁邊說話」）。一開始先把兩人藏起來，不讓自動規則把他們排在少掌櫃旁邊
  { when: /樓上就傳來「匡啷」一聲/,
    start: [['hide', ['lian', 'qing']]],
    cue: [
      [/樓上就傳來「匡啷」一聲/, [['quake', 0.3, 1], ['emote', 'player', '!', 1.4], ['call', () => { const pl = Play140.ent('player'); return pl ? [['face', 'player', 'L']] : []; }]]],
      [/從樓上走了下來/, [['call', () => {
        const pl = Play140.ent('player'), x = pl ? pl.x : 80, y = pl ? pl.y : 154;
        return [['seq', ['in', ['lian', 'qing'], [{ x: x + 22, y: y - 6 }, { x: x + 26, y: y + 8 }], { from: 'stairs', gap: 0.45 }],
          ['face', ['lian', 'qing'], 'player'], ['face', 'player', 'lian']]];
      }]], 'with'],
    ] },
  // —— v146 踢館比完（duel.js Duel.finish、inn-01 晏七味、hearts.js 天璇）：剛比完菜，掌勺的人跟少掌櫃站在一起，對手和評審站在對面 ——
  { when: /（總分 [\d.]+ : [\d.]+）/, gather: () => Play140.duelSides() },
  // —— 坑道塌方救人的隔天早上（story-09.js v140split 的 v140_cavein）：幾個少年的爹娘帶著孩子在門口，一進門就向鐵山道謝 ——
  { tag: 'v140_cavein', when: /原來是昨晚在礦坑裡被救出來的那幾個少年的爹娘/, scene: 'f1',
    cue: [
      [/原來是昨晚在礦坑裡被救出來的那幾個少年的爹娘/, [['put', ['o:少年的爹', 'o:少年的娘', 'o:礦坑的少年'], ['inside', { x: 46, y: 168 }, { x: 52, y: 154 }]],
        ['face', ['o:少年的爹', 'o:少年的娘', 'o:礦坑的少年'], 'R']]],
      [/一進門就要給鐵山跪下/, [['go', ['o:少年的爹', 'o:少年的娘', 'o:礦坑的少年'], [{ x: 112, y: 160 }, { x: 98, y: 168 }, { x: 124, y: 168 }], { gap: 0.3 }],
        ['go', 'shan', { x: 138, y: 160 }, { face: 'L', d: 0.6 }]]],
      [/一進門就連聲道謝/, [['go', ['o:少年的爹', 'o:少年的娘', 'o:礦坑的少年'], [{ x: 112, y: 160 }, { x: 98, y: 168 }, { x: 124, y: 168 }], { gap: 0.3 }]]],   // 鐵山不在的版本
    ] },
  // —— 雲來舊事：秦老夜裡送豆腐來，慢慢走進大堂，摸著櫃檯邊角走進廚房，站在灶台旁邊說二十年前的事；喝完茶走出店門 ——
  //   v156：秦老先站在門口（ui-02 的 v42inn 畫在門口），少掌櫃走過去接擔子，兩個人一起走到櫃檯邊
  //   v171（作者 2026-12-21：「秦老來訪時先在門外，然後應該要進到屋內去演出，現在秦老跟著主角一直待在屋外，兩個人還一起有跳躍動作」）：
  //     這一筆原本沒寫 scene，開頭「站在門口」被自動規則當成門前，整段在門前演；走到灶台時借了大堂灶台的座標，在門前是屋頂，就跳上屋頂（v159 的一躍而上）。
  //     跟衛清商、殷照夜、鶴使一樣寫明在大堂演
  { tag: 'sagaTalk:qinlao', scene: 'f1', when: /秦老挑著明天要用的豆腐站在門口/, auto: false,
    cue: [
      [/秦老挑著明天要用的豆腐站在門口/, [['seq', ['go', 'player', ['near', 'qinlao', 16, 0]], ['face', 'player', 'qinlao'], ['face', 'qinlao', 'player']]]],
      [/接過他的擔子，請他進來/, [['give', 'qinlao', 'player', 'bundle'], ['go', 'qinlao', 'counterEnd', { slow: true, d: 1 }], ['go', 'player', { x: 206, y: 162 }, { d: 1.3 }]]],
      [/沿著木頭邊緣輕輕摸了一遍/, [['seq', ['go', 'qinlao', 'kdoor', { slow: true }], ['go', 'qinlao', 'stove', { slow: true }], ['face', 'qinlao', 'R']], ['seq', ['wait', 1.6], ['go', 'player', ['near', 'qinlao', -18, 22]], ['face', 'player', 'qinlao']]]],
      [/雲先生……是指雲來子/, [['face', 'qinlao', 'player']]],
      [/^襁褓裡的孩子/, [['emote', 'player', '!', 1.6]]],   // v142
      [/秦老喝完一碗熱茶就走了/, [['seq', ['item', 'qinlao', 'cup', 2.2], ['wait', 1.6], ['out', 'qinlao']], ['seq', ['wait', 2.4], ['go', 'player', 'counterEnd']]]],
    ],
  },
  // ======== 以下是一段一段看過以後補的演出表（2026-12-18） ========
  //   每一筆上面一行註解：劇情在哪裡（檔名:行號），自動規則哪裡演錯了。
  //   'o:名字' 是沒有外觀的人（Stage140 照名字挑一套平常人的樣子）；extras 是這一段才用到的臨時人物的外觀。
  // —— 零、二周目起夥伴自己上門、主線後段、拾光、提示劇情（story-07.js、v100hint.js）：排在最前面，跟後面幾筆對到同一段時以這裡為準 ——
  // story-07.js:461：阿蓮蹲在灶房後門外看蘿蔔，最後才說要進去看看；早上這段播之前她已經加入，自動規則讓她從灶台旁邊走過來
  { tag: 'r52_self_lian', when: /灶房的後門口蹲著一個姑娘/, scene: 'kitchen', start: [['put', 'lian', { x: 304, y: 152 }], ['face', 'lian', 'R']], cue: [['@lian', [['face', 'lian', 'player']], 'pre'], [/那阿蓮就進去看一下下/, [['go', 'lian', 'home']], 'with']] },
  // story-07.js:462：蘇嵐是從門口衝進來的；早上這段播之前她已經加入、站在跑堂的位置，自動規則就不會讓她進門
  { tag: 'r52_self_qing', when: /門口衝進來一個背著劍的人/, start: [['hide', 'qing']], cue: [[0, [['in', 'qing', 'deskF', { run: true }]], 'with']] },
  // story-07.js:464：鐵山是從外面扛柴走進後院的；自動規則讓他從客棧的後門（屋裡）走出來，而且等他開口才出現
  { when: /熟門熟路地走進後院，卸下柴火/, scene: 'rest', start: [['put', 'shan', { x: 336, y: 130 }]], cue: [[0, [['seq', ['go', 'shan', 'R1', { face: 'L' }], ['emote', 'shan', '?', 1.4]]], 'with']] },
  // story-07.js:466：九娘走進大堂坐到最裡面的桌子，隔著大堂叫酒；自動規則讓她直接走到帳台前
  { when: /提著空酒壺走進大堂，挑了最裡面的桌子坐下/, cue: [[0, [['in', 'jiu', ['seatR', 0]]], 'with'], ['@jiu', [], 'pre']] },
  // story-07.js:468：姜鐵兒本來就站在店門口，少掌櫃出來跟她說話，叫她進來吃飯；自動規則讓她從街上走過來，最後也沒有進門
  { when: /扛著一把鐵鎚站在客棧門口/, scene: 'front', start: [['put', 'tie', { x: 180, y: 146 }], ['face', 'tie', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/姜鐵兒加入了/, [['out', ['tie', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:470：玄塵在門板旁邊等人出來看那道符；自動規則沒認出是在門外，讓玄塵從門口走進大堂
  { when: /客棧門板上多了一道貼歪的符/, scene: 'front', start: [['put', 'xuan', { x: 180, y: 144 }], ['face', 'xuan', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/玄塵加入了/, [['out', ['xuan', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:471：金鈴站在門口往裡瞟，最後問鍋在哪裡才進門；自動規則讓她從街上走過來，最後也沒有進門
  { when: /用手帕捂著鼻子，眼睛卻一直往灶房裡瞟/, scene: 'front', start: [['put', 'jinling', { x: 178, y: 146 }], ['face', 'jinling', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/金鈴加入了/, [['out', ['jinling', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:472：捕快從街上走到店門口停下來看門框，被請進去以後坐下吃麵；自動規則在門前演完就收掉，沒有進門、也沒有坐下
  { when: /捕快在客棧門口停下腳步/, scene: 'front', start: [['put', 'player', 'door']], cue: [[0, [['in', 'shenyan', { x: 180, y: 146 }, { from: 'L', face: 'L' }]], 'with'], [/這個捕快一坐下/, [['seq', ['out', ['shenyan', 'player'], { to: 'door', gap: 0.4 }], ['scene', 'f1', { shenyan: ['seat', 2], player: 'mid' }]]], 'pre']] },
  // story-07.js:473：說書人是不知不覺已經坐在空桌邊的；自動規則讓她從門口走進來
  { when: /大堂的空桌不知道什麼時候坐了一個人/, cue: [[0, [['show', 'ruyan', ['seat', 2]]], 'with'], ['@ruyan', [['go', 'player', ['near', 'ruyan', 0, 16]]], 'pre']] },
  // story-07.js:475：艾山扛著香料站在店門口，少掌櫃出來跟他說話；自動規則讓他從街上走過來，最後也沒有進門
  // story.js:597（v157）：五月初二駝隊在門口停下借宿；自動規則只有艾山一個人從大堂門口走進來。改成門前，駝夫和駱駝跟著艾山從右邊走進畫面
  { tag: 'v157_caravan', when: /一支沙海駝隊在客棧門口停下借宿/, scene: 'front', extras: CARAVAN157, start: [['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]],
    cue: [[0, [['in', ['c157camel1', 'c157c', 'aishan', 'c157a', 'c157camel2', 'c157b'], [{ x: 238, y: 146 }, { x: 214, y: 152 }, { x: 186, y: 148 }, { x: 258, y: 158 }, { x: 288, y: 150 }, { x: 304, y: 160 }], { from: 'R', face: 'L', gap: 0.45 }]], 'with']] },
  { when: /艾山扛著一大袋香料站在客棧門口/, scene: 'front', start: [['put', 'aishan', { x: 180, y: 146 }], ['face', 'aishan', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/艾山加入了/, [['out', ['aishan', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:478：謝夫背著鐵鍋站在店門口，被叫進來；自動規則讓他從街上走過來，最後也沒有進門
  { when: /機關人背著一口鐵鍋站在客棧門口/, scene: 'front', start: [['put', 'xiefu', { x: 180, y: 146 }], ['face', 'xiefu', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/謝夫加入了/, [['out', ['xiefu', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:483：墨羽站在店門口沒有敲門，少掌櫃出來叫他進去；自動規則讓他從街上走過來，最後也沒有進門
  { when: /獵戶提著一隻山雞站在客棧門口/, scene: 'front', start: [['put', 'moyu', { x: 180, y: 146 }], ['face', 'moyu', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/墨羽加入了/, [['out', ['moyu', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:484：阿牛在門口探頭又縮回去三次才開口；自動規則判成門前，讓他從街上直接走到少掌櫃旁邊
  { when: /挑著空擔子站在門口，往裡面看一眼又縮回去/, scene: 'f1', cue: [[0, [['seq', ['in', 'aniu', 'door'], ['out', 'aniu'], ['in', 'aniu', 'door'], ['out', 'aniu'], ['in', 'aniu', 'door']]], 'with'], ['@aniu', [['go', 'aniu', 'inside']], 'pre']] },
  // story-07.js:485：孫婆婆自己走到靠窗的位子坐下，再跟少掌櫃說話；自動規則讓她走到帳台前
  { when: /老婆婆拄著拐杖慢慢走進大堂/, cue: [[0, [['in', 'sunpo', ['seat', 1], { slow: true }]], 'with'], ['@sunpo', [['go', 'player', ['near', 'sunpo', 0, 16]]], 'pre']] },
  // story-07.js:489：甜姑在巷口來回走，說完又往東走，第五趟才走進客棧把銅鍋放上櫃檯（接 702 的留下來那段）；自動規則讓她第一句就走進大堂
  { when: /提著銅鍋的姑娘在巷口來回走了三趟/, scene: 'front', start: [['put', 'player', 'door']], cue: [[0, [['in', 'tiangu', { x: 210, y: 156 }, { from: 'L' }]], 'with'], ['@tiangu', [], 'pre'], [/她說完又往東邊走了/, [['out', 'tiangu', { to: 'R' }]], 'with'], [/第五趟的時候，她直接走進了客棧/, [['seq', ['in', 'tiangu', { x: 176, y: 150 }, { from: 'R' }], ['out', ['tiangu', 'player'], { to: 'door', gap: 0.3 }], ['scene', 'f1', { tiangu: 'deskF' }]]], 'with']] },
  // story-07.js:491：前半段海老大在河口的船上，天黑以後才上岸跨進客棧（703）；自動規則讓他第一句就走進大堂，跨進客棧那一句反而沒有動作
  { when: /河口那艘大船明明拔了錨/, cue: [[/這風明明順得很/, [], 'pre']] },
  // story-07.js:495：紅綃站在店門口故意不進來；自動規則讓她從街上走過來，最後也沒有進門
  { when: /提著一雙舊舞鞋站在客棧門口/, scene: 'front', start: [['put', 'hongxiao', { x: 180, y: 146 }], ['face', 'hongxiao', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/紅綃加入了/, [['out', ['hongxiao', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:497：陸小七抱著碗站在店門口；自動規則讓他從街上走過來，最後也沒有進門
  { when: /那個少年抱著一疊碗站在客棧門口/, scene: 'front', start: [['put', 'xiaoqi', { x: 180, y: 146 }], ['face', 'xiaoqi', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/陸小七加入了/, [['out', ['xiaoqi', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:499：秋水把船停在客棧後面的河邊，提著魚從後面進來；自動規則讓她從大門走進來
  { when: /秋水把小船停在客棧後面的河邊/, cue: [[0, [['in', 'qiushui', 'counterEnd', { from: 'kitchen' }]], 'with']] },
  // story-07.js:500：和尚站在對面路邊，說完往北走到岔路口，天黑以後才回到門口（704）；自動規則讓他走進大堂、一直站在少掌櫃旁邊
  { when: /一個和尚在客棧對面的路邊停下來/, scene: 'front', start: [['put', 'player', 'door']], cue: [[0, [['in', 'huiming', { x: 232, y: 170 }, { from: 'L', face: 'L' }]], 'with'], ['@huiming', [], 'pre'], [/他往北走到岔路口/, [['out', 'huiming', { to: 'R' }]], 'with'], [/他又走了回來，在門口雙手合十/, [['in', 'huiming', { x: 178, y: 146 }, { from: 'R', face: 'L' }]], 'with'], [/慧明禪師加入了/, [['out', ['huiming', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:501：血手廚魔是忽然出現在灶房門口、一轉頭又不見，打烊前再出現（705）；自動規則讓他從大門走進來，也沒有消失
  { when: /灶房門口忽然多了一個雙手通紅的人/, scene: 'kitchen', cue: [[0, [['show', 'xueshou', 'kdoor']], 'with'], [/回頭看了一眼鍋/, [['seq', ['face', 'player', 'R'], ['fade', 'xueshou'], ['wait', 0.4], ['face', 'player', 'L']]], 'with'], [/那個雙手通紅的人又站在灶房門口/, [['show', 'xueshou', 'kdoor']], 'with']] },
  // story-07.js:1397：中間寫到後院田裡的菜苗、青苗拔起一棵，地點換到田裡；自動規則一直在大堂演（nd-5-10 接在同一段）
  { tag: 'sv52_vein', when: /第[四六]根鎮脈釘插緊的隔天/, cue: [[/後院的田裡，新冒出來的菜苗只有一指高/, [['scene', 'farm', { player: 'midL', miao: 'field' }]], 'pre']] },
  // story-07.js:1523：少掌櫃剛在門外掛好招牌，拾光扶著門框站在門口，阿蓮叫他先進來喝茶；「門口站著」被當成進門，自動規則在大堂演、讓他走到帳台。story-04.js:1005、1041 開頭一樣，也會套到
  { when: /砂金色頭髮的人，看不出年紀，腳邊沒有影子/, scene: 'front', min: 440, start: [['put', 'shiguang', { x: 174, y: 142 }], ['face', 'shiguang', 'L'], ['put', 'player', { x: 144, y: 150 }], ['face', 'player', 'R']], cue: [[/沙漏之心「拾光」加入了/, [['seq', ['out', ['player', 'shiguang', 'lian'], { to: 'door', gap: 0.35 }], ['scene', 'f1', {  }]]], 'pre']] },
  // story-07.js:2277：鍾晚站在門檻外不敢進來，說好進去吃飯才跨進門；「門口站著」被當成進門，自動規則在大堂演、讓她直接走到帳台
  { tag: 'legend_zhongwan', when: /客棧門口站著一位穿月白長衫的女子/, scene: 'front', start: [['put', 'zhongwan', { x: 176, y: 150 }], ['face', 'zhongwan', 'L'], ['put', 'player', 'door'], ['face', 'player', 'zhongwan']], cue: [[/好，那我就進去吃飯/, [['out', ['zhongwan', 'player'], { to: 'door', gap: 0.4 }]], 'with']] },
  // story-07.js:2287：顧曲抱著琵琶站在店門口說話，被留下來才進門；「門口站著」被當成進門，自動規則在大堂演。PLAY140 現有的 legend_guqu（stage.js:270 的舊開場，已經被這段換掉不會播）會用 tag 先接走這一段，要換成這一筆
  { tag: 'legend_guqu', when: /九霄鸞鳥平息下來的隔天早上，客棧門口站著一位青衣人/, scene: 'front', start: [['put', 'guqu', { x: 176, y: 150 }], ['face', 'guqu', 'L'], ['put', 'player', 'door'], ['face', 'player', 'guqu']], cue: [[/九霄樂師顧曲住了下來/, [['out', ['guqu', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:2297：前半段在雲海天闕，後半段回到客棧門口掛銅鈴。要排在 PLAY140 裡「從天闕回來的隔天，鍾晚解下腰間的銅鈴」那一筆前面
  //   v156：前半段換到 art-08 畫的雲海天闕（夜裡），鍾晚走到望更樓前；隔天那一段照舊在客棧門口（白天）
  { when: /陪鍾晚回到了雲海天闕/, scene: 'f1', min: 1380, start: [], cue: [
    [/陪鍾晚回到了雲海天闕/, [['seq', ['out', ["zhongwan","player"], { to: 'door', gap: 0.3 }], ['scene', 'tianque', {}], ['in', ["zhongwan","player"], [{ x: 130, y: 156 }, { x: 108, y: 160 }], { from: 'L', gap: 0.4 }]]], 'with'],
    [/她走到望更樓的門前/, [['go', 'zhongwan', 'tower'], ['go', 'player', { x: 216, y: 158 }, { d: 0.4 }]]],
    [/她爬上望更樓的樓頂/, [['fade', 'zhongwan']]],
    [/下雲階以前，她替第一級的那盞燈添了油/, [['show', 'zhongwan', { x: 196, y: 154 }], ['seq', ['wait', 0.6], ['item', 'zhongwan', 'lamp', 2.4]]]],
    [/從天闕回來的隔天/, [['scene', 'front', { player: { x: 144, y: 150 }, zhongwan: { x: 172, y: 146 } }, 600]], 'pre'], [/把銅鈴繫在門楣下|她伸手碰了一下銅鈴/, [['go', 'zhongwan', { x: 164, y: 140 }]], 'with']] },
  // story-07.js:2319：蘇嵐本來就在後院練劍，看到少掌櫃才招手叫他過去；自動規則讓她從後門走出來
  { when: /後院傳來揮劍的破風聲/, scene: 'rest', start: [['put', 'qing', 'midR'], ['face', 'qing', 'L'], ['put', 'player', 'door']], cue: [[/把這根竹枝拿好/, [['go', 'player', ['near', 'qing', -16, 0]]], 'with']] },
  // story-07.js:2484：金鈴躲在灶房裡，等金大福走遠才探出頭來；自動規則讓她從原位直接走到少掌櫃旁邊
  { when: /金鈴才從灶房裡探出頭來/, cue: [[/金鈴才從灶房裡探出頭來/, [['go', 'jinling', 'kdoor']], 'with'], [/那個人是我爹。他要是知道/, [['go', 'player', ['near', 'jinling', -16, -2]]], 'pre']] },
  // story-07.js:2498：金鈴一早站在灶房門口不肯進去，最後沒做完工就走，走到門口還回頭看阿蓮；自動規則讓她走到少掌櫃旁邊，離開時也沒有回頭
  { when: /她一直站在灶房門口，沒有走進去/, scene: 'kitchen', cue: [[0, [['go', 'jinling', 'kdoor']], 'with'], [/那天她第一次沒有做完工就走了/, [['seq', ['go', 'jinling', 'inside'], ['face', 'jinling', 'lian'], ['wait', 0.8], ['out', 'jinling']]], 'with']] },
  // story-07.js:2510：金鈴下午回了金鼎樓，深夜從後門跌進來；早上播的時候她還在自己的位置上，PLAY140 現有「有人用力拍著客棧的後門」那一筆的 in 會變成從原位走過去。要排在那一筆前面
  { when: /金鈴說家裡有事，回了金鼎樓一趟/, min: 1420, start: [['hide', 'jinling']], cue: [[0, [['go', 'player', { x: 284, y: 150 }, { run: true }]], 'with'], [/門一開，金鈴跌了進來/, [['in', 'jinling', { x: 294, y: 154 }, { from: 'kitchen', run: true }]], 'with']] },
  // story-07.js:2527：沈硯是從縣衙回來、走到櫃檯前；自動規則讓她從客棧裡的原位走過來
  { when: /二月初八一早，沈硯從縣衙回來/, start: [['hide', 'shenyan']], cue: [[0, [['in', 'shenyan', 'deskF']], 'with']] },
  // story.js:479（v155 的 m1_suit）：金鈴進門的隔天早上，沈硯遞完狀紙從縣衙回來、走到櫃檯前；自動規則會讓她從客棧裡的原位走過來
  { when: /沈硯就替阿蓮寫好了狀紙/, start: [['hide', 'shenyan']], cue: [[0, [['in', 'shenyan', 'deskF']], 'with']] },
  // story-07.js:2538：九娘一個人站在門外看舊匾額，少掌櫃出去找她；開頭被日期那一小句切掉，自動規則沒看到地點，在大堂演、讓她走到帳台
  { when: /胡九娘沒有坐在大堂喝酒/, scene: 'front', min: 1200, start: [['put', 'jiu', { x: 172, y: 152 }], ['face', 'jiu', 'L'], ['put', 'player', 'door']], cue: [[/外面風大/, [['go', 'player', { x: 148, y: 148 }, { face: 'R' }]], 'pre']] },
  // v100hint.js:294：蘇嵐只是抱著托盤跑回去做事，跑到一半回頭看；「跑開了」被當成離開，自動規則讓她走出店門
  { when: /蘇嵐抱著托盤跑開了/, cue: [[/蘇嵐抱著托盤跑開了/, [['seq', ['go', 'qing', 'home', { run: true }], ['face', 'qing', 'player'], ['wait', 0.6]]], 'with']] },
  // v100hint.js:298：蘇嵐一邊擦桌子一邊自言自語，少掌櫃在旁邊看（後面是少掌櫃的心裡話）；自動規則讓她走到少掌櫃旁邊說
  { when: /一邊偷偷數著小冊子上的正字/, cue: [[/一邊偷偷數著小冊子上的正字/, [['go', 'qing', ['seat', 3]]], 'with'], ['@qing', [], 'pre']] },
  // v100hint.js:1209：墨羽一直坐在後院，少掌櫃走過去他才開口；自動規則讓他從後門走出來找少掌櫃
  { when: /墨羽在後院坐到天黑/, scene: 'f1', cue: [[/墨羽在後院坐到天黑/, [['scene', 'rest', { moyu: 'stump', player: 'door' }]], 'pre'], [/墨羽在後院坐到天黑/, [['go', 'player', ['near', 'moyu', -18, 4]]], 'with']] },
  // v100hint.js:1349：謝夫在灶前站了一整夜，天快亮才點火，是在灶台邊說話；自動規則讓他走到帳台找少掌櫃
  { when: /天快亮的時候，謝夫終於點了火/, scene: 'f1', min: 320, cue: [[/天快亮的時候，謝夫終於點了火/, [['put', 'xiefu', 'stove'], ['go', 'player', ['near', 'xiefu', -18, 8], { run: true }]], 'pre'], ['@xiefu', [['face', 'xiefu', 'player']], 'pre']] },
  // v100hint.js:1468：甜姑在灶台邊刷鍋，一直背對著少掌櫃說話；自動規則讓她轉過來走到帳台前
  { when: /甜姑把鍋刷完了/, scene: 'f1', cue: [[/甜姑把鍋刷完了/, [['put', 'tiangu', 'stove'], ['face', 'tiangu', 'R'], ['go', 'player', ['near', 'tiangu', -20, 6]]], 'pre'], ['@tiangu', [['face', 'tiangu', 'R']], 'pre']] },
  // —— 一、主線、夜客、夥伴支線（story-01.js） ——
  // story-01.js:481：你在收拾灶台時發現舊菜刀，阿蓮急著跑過來；自動規則判成大堂（「灶台」不在廚房的字裡），阿蓮慢慢走到帳台邊
  { when: /刀架最裡面插著一把舊菜刀/, scene: 'kitchen', cue: [['@lian', [['go', 'lian', ['near', 'player', 16, 0], { run: true }]]]] },
  // story-01.js:487：她切豆腐、你燒湯，是在灶房；自動規則在大堂演
  { when: /今晚由你請客，她負責切，你負責燒湯/, scene: 'kitchen' },
  // story-01.js:492：趕車的人把包袱放在櫃檯上卻沒出現；最後一句阿蓮坐到灶房去，沒有走
  { when: /老婆婆打聽了三年，才打聽到阿蓮在這裡/, cue: [[/一個趕車的人把一個舊包袱放在櫃檯上/, [['in', 'o:趕車的人', 'deskF']]], [/在灶房的小凳子上坐到半夜/, [['go', 'lian', 'stove']]]] },
  // story-01.js:497：天還沒亮，阿蓮已經蹲在後院井邊磨刀；自動規則讓她在第一句才從後門走進來
  { when: /用那塊舊磨刀石磨那把缺口的刀/, scene: 'f1', min: 330, start: [['scene', 'rest', { lian: 'well' }], ['in', 'player', { x: 140, y: 84 }]] },
  // story-01.js:517：蘇嵐本來就在後院晾衣繩那邊曬東西；自動規則讓她從後門走進來
  { when: /蘇嵐在後院曬包袱裡的東西/, scene: 'f1', min: 900, start: [['scene', 'rest', { qing: 'line', player: { x: 126, y: 110 } }]] },
  // story-01.js:533：蘇嵐從青嵐山回來，傍晚站在客棧門口；自動規則讓她從夥伴的位置走過來
  { when: /衣角上還沾著山上的露水/, min: 1080, start: [['put', 'qing', 'outside'], ['go', 'qing', 'inside']] },
  // story-01.js:560：粥抬到客棧門口施給路人，白墨站在門口喝完；自動規則在大堂演
  { when: /替白墨熬了一大鍋白粥，抬到客棧門口/, scene: 'f1', min: 540, start: [['scene', 'front', { player: 'midL', mo: 'midR' }]] },
  // story-01.js:566：中年客人（巡按御史）站在櫃檯前看帳冊、說了三句話，畫面上卻沒有他；他是來投宿的，最後上樓
  { when: /一位風塵僕僕的中年客人在櫃檯等房/, start: [['put', 'o:中年客人', 'deskF']], end: [['out', 'o:中年客人', { to: 'stairs' }]] },
  // story-01.js:573：最後白墨把帳冊擺上帳房的架子，沒有走過去
  { when: /白墨把舊帳冊端端正正地擺上了帳房的架子/, cue: [[/白墨把舊帳冊端端正正地擺上了帳房的架子/, [['go', 'mo', 'deskL']]]] },
  // story-01.js:598：青苗拉著你蹲在後院的老桃樹下挖土；自動規則在大堂演
  { when: /青苗拉著你蹲在老桃樹下/, scene: 'f1', start: [['scene', 'rest', { miao: 'tree', player: { x: 252, y: 112 } }]] },
  // story-01.js:604：（記錄裡漏了這一段）去鎮口問曬太陽的老翁，回客棧的路上青苗抓著你的袖子；在鎮上，應該一起出門
  { when: /得去問常在鎮口曬太陽的那位九十歲老翁/, scene: 'mk_gate', min: 600, start: [['put', 'o:老翁', { x: 30, y: 166 }], ['face', 'o:老翁', 'R'], ['put', 'player', { x: 58, y: 164 }], ['put', 'miao', { x: 72, y: 158 }], ['face', 'player', 'L'], ['face', 'miao', 'L']] },   // v141：在村口演
  // story-01.js:610：夜裡青苗坐在後院老桃樹下；自動規則在大堂演，青苗走到你旁邊
  { when: /青苗抱著那枚小銅鈴，坐在老桃樹下/, scene: 'f1', start: [['scene', 'rest', { miao: 'tree' }], ['in', 'player', { x: 252, y: 112 }]] },
  // story-01.js:636：揹刀的少年走進客棧找鐵山、說了兩句話，畫面上沒有他；鐵山的碗摔碎了；少年最後開了上房
  { when: /一個揹著舊單刀的少年走進客棧/, cue: [[/一個揹著舊單刀的少年走進客棧/, [['in', 'o:少年', 'deskF']]], [/一聲全碎在地上/, [['emote', 'shan', '!', 1.4]]]], end: [['out', 'o:少年', { to: 'stairs' }]] },
  // story-01.js:641：酒擺在石桌上，在後院；少年也在場（他拿著銅牌說話）；自動規則在大堂演、沒有少年
  { when: /你溫了兩碗米酒，擺在石桌上/, scene: 'f1', start: [['scene', 'rest', { player: { x: 262, y: 122 }, shan: { x: 304, y: 122 }, 'o:少年': { x: 284, y: 132 } }]] },
  // story-01.js:649：少年來道別、說話，畫面上沒有他；他走了以後鐵山蹲在客棧門口哭，自動規則沒演
  { when: /少年在客棧住了五天/, start: [['put', 'o:少年', { x: 50, y: 158 }]], cue: [[/蹲在客棧門口，用袖子捂著臉/, [['out', 'o:少年'], ['go', 'shan', 'inside', { d: 0.8 }]]]] },
  // story-01.js:672：九娘坐在屋頂上跟你說話，你在底下看；自動規則只放九娘，少掌櫃不在畫面上
  { when: /月圓的夜裡，胡九娘坐在屋頂上/, scene: 'roof', start: [['in', 'player', 'near', { from: 'door' }]] },
  // story-01.js:689：屋頂上你也在（你回她的話），自動規則沒放少掌櫃；最後她把木匣放回灶房的主樑，換到廚房
  { when: /九娘捧著木匣，在屋頂上坐了一整夜/, scene: 'roof', start: [['show', 'player', ['near', 'jiu', 16, 0]]], cue: [[/她把木匣放回了樑上的暗格/, [['scene', 'f1', { jiu: { x: 276, y: 128 }, player: { x: 256, y: 142 } }]], 'pre']] },
  // story-01.js:715：鍛爐砌在後院，鐵兒本來就在爐邊；自動規則讓她從後門走進來
  { when: /在後院砌起了一座半人高的鍛爐/, scene: 'f1', start: [['scene', 'rest', { tie: 'R1', player: 'midL' }]] },
  // story-01.js 玄塵《亂葬崗的三天三夜》白天上墳（v156，2026-12-19 使用者要求到那個地方演、時辰是白天）：
  //   走出店門，換到亂葬崗（art-08 的 xuan_grave，上午）；走到小墳旁邊，玄塵在墳前跪下擺泡飯、磕頭，坐在墳邊吃完另一碗；最後坐到太陽偏西
  { when: /陪玄塵回了一趟亂葬崗/, scene: 'f1', min: 630, start: [],
    cue: [
      [/陪玄塵回了一趟亂葬崗/, [['seq', ['out', ['player', 'xuan'], { to: 'door', gap: 0.3 }], ['scene', 'xuan_grave', null], ['in', ['xuan', 'player'], [{ x: 96, y: 158 }, { x: 76, y: 162 }], { from: 'L', gap: 0.4 }]]], 'with'],
      [/有一座塌了半邊的小墳/, [['go', 'xuan', 'side2'], ['go', 'player', { x: 116, y: 162 }, { d: 0.4 }]]],
      [/那三天，貧道就是背靠著這塊碑/, [['face', 'xuan', 'R'], ['face', 'player', 'R']]],
      [/玄塵跪下去，把一碗泡飯端端正正擺在墳前/, [['seq', ['go', 'xuan', 'kneel'], ['item', 'xuan', 'bowl', 1.4], ['kneel', 'xuan'], ['bow', 'xuan'], ['bow', 'xuan'], ['bow', 'xuan'], ['stand', 'xuan'], ['go', 'xuan', 'side'], ['face', 'xuan', 'L'], ['item', 'xuan', 'bowl', 3], ['kneel', 'xuan']]]],
      [/孩兒來晚了/, [['emote', 'xuan', '淚', 3.2]]],
      [/坐到太陽偏西才回去/, [['time', 1040], ['go', 'player', ['near', 'xuan', 18, 4]], ['face', 'player', 'L']]],
    ] },
  // story-01.js:767：玄塵關在房裡三天，出來時捧著符（從樓上下來）；最後到客棧門口貼符，自動規則都沒演
  { when: /回來以後，玄塵把自己關在房裡三天/, start: [['put', 'xuan', 'stairs'], ['go', 'xuan', ['near', 'player', 16, 0]]], cue: [[/在客棧門口那道歪歪扭扭的鎮宅符旁邊/, [['go', 'xuan', 'inside']]]] },
  // story-01.js:787：金鈴半夜已經守在灶前的砂鍋邊；自動規則讓她從外面走到廚房
  { when: /灶房飄出一股焦甜的香氣/, scene: 'f1', start: [['put', 'jinling', 'stove'], ['go', 'player', ['near', 'jinling', -6, 26], { run: true }]] },
  // story-01.js:793：一鍋一鍋煮粥給你嚐，是在灶前；自動規則在大堂演
  { when: /金鈴一口氣煮了四鍋白糖粥/, scene: 'f1', start: [['put', 'jinling', 'stove'], ['go', 'player', ['near', 'jinling', -6, 26]]] },
  // story-01.js:800：金鈴抓著字條追到鎮口，沒有人走（「追到鎮口」不在離開的字裡）
  { when: /一位穿著樸素的婦人獨自來投宿/, cue: [[/金鈴緊緊抓著字條追到鎮口/, [['out', 'jinling']]]] },
  // story-01.js:806：金鈴請假一天，傍晚提著砂鍋從外面回來；自動規則讓她從夥伴的位置走過來
  { when: /金鈴向你告了一天假/, min: 1080, start: [['put', 'jinling', 'outside'], ['go', 'jinling', ['near', 'player', 16, 6]]] },
  // story-01.js 沈硯《第三副碗筷》回老家煮麵（v156，2026-12-19 使用者要求到那個地方演）：走出店門，換到鎮外的沈家老屋（art-08 的 sh_home，下午），
  //   沈大娘坐在門檻上挑菜；少掌櫃到灶間擀麵下鍋，沈硯進屋添辣油；最後沈硯端著放涼的第三碗麵，坐在門檻上吃完
  { when: /沈硯要回鎮外的老家一趟/, scene: 'f1', min: 870, start: [],
    cue: [
      [/沈硯要回鎮外的老家一趟/, [['seq', ['out', ['player', 'shenyan'], { to: 'door', gap: 0.3 }], ['scene', 'sh_home', { 'o:沈大娘': 'threshold' }], ['kneel', 'o:沈大娘'], ['face', 'o:沈大娘', 'L'], ['in', ['shenyan', 'player'], [{ x: 122, y: 158 }, { x: 104, y: 162 }], { from: 'L', gap: 0.4 }]]], 'with'],
      [/硯兒回來啦/, [['go', 'shenyan', ['near', 'o:沈大娘', -20, 8]], ['face', 'player', 'o:沈大娘']]],
      [/你擀麵、下鍋/, [['seq', ['go', 'player', 'stove'], ['face', 'player', 'L'], ['practice', 'player', 'wok']], ['seq', ['wait', 0.8], ['go', 'shenyan', 'inside'], ['item', 'shenyan', 'jar', 2.4]]]],
      [/我娘從那一年開始就變成這樣了/, [['go', 'shenyan', ['near', 'player', -20, 4]], ['face', 'shenyan', 'player']]],
      [/第三碗麵已經放涼了/, [['seq', ['go', 'shenyan', 'inside'], ['item', 'shenyan', 'bowl', 5], ['go', 'shenyan', { x: 136, y: 148 }], ['face', 'shenyan', 'R'], ['kneel', 'shenyan']], ['seq', ['wait', 1.6], ['go', 'player', ['near', 'o:沈大娘', 22, 10]], ['face', 'player', 'L']]]],
    ] },
  // story-01.js 沈硯《第三副碗筷》沈大娘清醒（v156）：夜裡的沈家老屋。沈大娘拉著少掌櫃坐在門檻上說話，沈硯在灶間旁邊劈柴；
  //   劈柴聲停下來，最後沈硯走過來，在母親面前跪下
  { when: /從山上下來，沈硯順路帶你回了一趟老家/, scene: 'f1', min: 1290, start: [],
    cue: [
      [/從山上下來，沈硯順路帶你回了一趟老家/, [['seq', ['out', ['player', 'shenyan'], { to: 'door', gap: 0.3 }], ['scene', 'sh_home', { 'o:沈大娘': 'threshold', player: { x: 168, y: 149 }, shenyan: 'chop' }], ['kneel', 'o:沈大娘'], ['face', 'o:沈大娘', 'R'], ['kneel', 'player'], ['face', 'player', 'L'], ['face', 'shenyan', 'R'], ['loop', 'shenyan', 'chop']]], 'with'],
      [/門外的劈柴聲停了很久很久/, [['loop', 'shenyan', null], ['droop', 'shenyan', 3], ['emote', 'shenyan', '…', 3]]],
      [/這十七年來，妳也是一個人扛著啊/, [['go', 'shenyan', ['near', 'o:沈大娘', -16, 6]], ['face', 'shenyan', 'o:沈大娘']], 'pre'],
      [/在母親面前跪了下來/, [['kneel', 'shenyan'], ['emote', 'shenyan', '淚', 4], ['emote', 'o:沈大娘', '淚', 4, { d: 0.4 }]]],
    ] },
  // story-01.js:884：哼歌的貨郎住樓上，被找來說話（貨郎有一句台詞），畫面上沒有他
  { when: /樓上客房傳來一段低低的哼唱/, cue: [[/哼歌的是一個獨自跑買賣的貨郎/, [['in', 'o:貨郎', ['near', 'player', 30, 6], { from: 'stairs' }]]]], end: [['out', 'o:貨郎', { to: 'stairs' }]] },
  // story-01.js:891：柳如煙從臨河鎮回來，直接走上書台對滿堂客人說書；自動規則讓她走到你旁邊
  { when: /換了身素淨衣裳就直接走上了大堂的書台/, start: [['put', 'ruyan', 'outside'], ['go', 'ruyan', { x: 150, y: 144 }]], cue: [['@ruyan', [['face', 'ruyan', 'player']]]] },
  // story-01.js:912：艾山本來就在後院烤肉；自動規則讓他從後門走進來
  { when: /艾山在後院烤肉，哼著母親的歌/, scene: 'f1', start: [['scene', 'rest', { aishan: 'R1' }], ['in', 'player', 'midL']] },
  // story-01.js:922：坐在角落的老婆婆跟著唱、說了兩句話，畫面上沒有她
  { when: /把鎮上六十歲以上的老人全都請來了/, start: [['put', 'o:老婆婆', ['seatR', 0]]] },
  // story-01.js:928：橋頭葉家的空院子在鎮上（v156：換到 art-08 畫的葉家空院子，艾山對著老桃樹唱歌；最後「後來」那一句回到大堂）
  { when: /橋頭的葉家只剩下一座空院子/, scene: 'f1', min: 900, start: [], cue: [
    [/橋頭的葉家只剩下一座空院子/, [['seq', ['out', ["aishan","player"], { to: 'door', gap: 0.3 }], ['scene', 'ye_home', {}], ['in', ["aishan","player"], [{ x: 150, y: 156 }, { x: 124, y: 160 }], { from: 'L', gap: 0.4 }]]], 'with'],
    [/對著那棵老桃樹，把母親的歌從頭到尾唱了一遍/, [['go', 'aishan', 'tree'], ['face', 'aishan', 'L']]],
    ['@player', [['go', 'player', ['near', 'aishan', -20, 2]], ['face', 'player', 'aishan']]],
    [/後來，艾山用沙海的孜然烤了桃溪的鮮魚/, [['scene', 'f1', { aishan: 'mid', player: 'midL' }]], 'pre'],
  ] },
  // story-01.js:955：孩子的娘抱著發燒的孩子衝進客棧，畫面上沒有人進來；白芷應該走到孩子那邊
  { when: /孩子的娘抱著他衝進客棧/, cue: [[/孩子的娘抱著他衝進客棧/, [['in', 'o:孩子的娘', { x: 112, y: 150 }, { run: true }]]], ['@baizhi', [['go', 'baizhi', ['near', 'o:孩子的娘', 16, 0], { run: true }]]]] },
  // story-01.js:997：墨羽帶你去山腳的舊屋（v156：換到 art-08 畫的山腳舊屋，屋前石頭上擺著酒、鹽、棉鞋）
  { when: /墨羽帶你去看他山腳的舊屋/, scene: 'f1', min: 840, start: [], cue: [
    [/墨羽帶你去看他山腳的舊屋/, [['seq', ['out', ["moyu","player"], { to: 'door', gap: 0.3 }], ['scene', 'moyu_hut', {}], ['in', ["moyu","player"], [{ x: 128, y: 162 }, { x: 106, y: 164 }], { from: 'L', gap: 0.4 }]]], 'with'],
    [/卻把那雙棉鞋拿起來/, [['go', 'moyu', { x: 160, y: 160 }], ['face', 'moyu', 'L'], ['seq', ['wait', 0.8], ['item', 'moyu', 'bundle', 3]]]],
  ] },
  // story-01.js:1002：在舊屋後守了一夜，安生走到石頭前（v156：天亮前的山腳舊屋；兩個人坐在屋後，安生從左邊走過來放東西、鞠躬）
  { when: /陪墨羽在舊屋後守了一夜/, scene: 'f1', min: 300, start: [], cue: [
    [/陪墨羽在舊屋後守了一夜/, [['seq', ['out', ['moyu', 'player'], { to: 'door', gap: 0.3 }], ['scene', 'moyu_hut', { moyu: 'back', player: { x: 270, y: 158 } }], ['kneel', 'moyu'], ['kneel', 'player'], ['face', 'moyu', 'L'], ['face', 'player', 'L'], ['wait', 0.6], ['in', 'o:年輕人', { x: 150, y: 160 }, { from: 'L' }], ['item', 'o:年輕人', 'bundle', 1.6]]], 'with'],
    [/對著空屋深深鞠了一躬，轉身要走/, [['seq', ['face', 'o:年輕人', 'R'], ['bow', 'o:年輕人'], ['face', 'o:年輕人', 'L'], ['go', 'o:年輕人', { x: 112, y: 160 }]]]],
    ['@moyu', [['stand', 'moyu'], ['stand', 'player'], ['go', 'moyu', { x: 190, y: 158 }], ['go', 'player', { x: 226, y: 160 }], ['face', 'o:年輕人', 'R']]],
    // 安生開口時站在原地（不讓自動規則把他拉到少掌櫃旁邊）
    [/墨、墨羽大哥/, [['face', 'o:年輕人', 'R'], ['emote', 'o:年輕人', '!']]],
    [/他把石頭上那雙棉鞋拿起來抱在懷裡/, [['go', 'moyu', { x: 162, y: 160 }], ['seq', ['wait', 1], ['item', 'moyu', 'bundle', 4]]]],
  ] },
  // story-01.js:1011：安生來客棧吃泥烤雞，臨走墨羽跟他說話，畫面上沒有安生
  { when: /用夜裡帶回來的獸筋，搓了一根新的弓弦/, cue: [[/那頓飯，兩個年輕人埋頭/, [['in', 'o:安生', { x: 124, y: 148 }, { slow: true }], ['go', 'moyu', ['near', 'o:安生', -18, 0]]]]], end: [['out', 'o:安生', { slow: true }]] },
  // story-01.js:1038：半夜你一路找到碼頭，阿牛在扛貨；開頭第一句很長，碼頭沒被看到，被當成大堂
  { when: /你發現阿牛的鋪蓋是空的/, scene: 'mk_dock', min: 30, start: [['put', 'aniu', 'crates'], ['face', 'aniu', 'R'], ['put', 'player', 'edgeR'], ['go', 'player', { x: 92, y: 162 }, { face: 'L' }]] },   // v141：在碼頭演
  // story-01.js:1430：紅綃在表演台上跳舞跳到一半停住；自動規則讓她走到你旁邊
  { when: /紅綃的舞總是停在同一個轉身/, start: [['put', 'hongxiao', { x: 150, y: 144 }]], cue: [['@hongxiao', [['face', 'hongxiao', 'player']]]] },
  // story-01.js:1438：紅綃在表演台上跳、往後倒，你接住她；自動規則讓她從夥伴的位置走到帳台邊
  { when: /表演台上只點了一盞燈。紅綃一身紅衣/, start: [['put', 'hongxiao', { x: 150, y: 144 }], ['go', 'player', { x: 126, y: 152 }]], cue: [[/你伸手接住了她/, [['go', 'player', ['near', 'hongxiao', -12, 2], { run: true }]]]] },
  // story-01.js:1456：在夜市的舊貨攤買師父的箱子；「夜市」不在外面地點的字裡，被當成大堂
  { when: /夜市的角落，一個賣舊貨的攤子上/, scene: 'market', min: 1230, start: [['put', 'xiaoqi', 'stall'], ['face', 'xiaoqi', 'L'], ['put', 'player', { x: 82, y: 152 }], ['face', 'player', 'L']] },   // v141：在夜市演
  // story-01.js:1460：最後小七把銅板塔放在表演台的角落，沒有走過去
  { when: /小七把紙條攤在燈下/, cue: [[/放在表演台的角落/, [['go', 'xiaoqi', { x: 164, y: 144 }]]]] },
  // story-01.js:1476：在秋水的船頭看那兩盞燈；被當成大堂
  { when: /秋水的船頭掛著兩盞燈/, scene: 'mk_dock', min: 1170, start: [['put', 'qiushui', 'boat'], ['face', 'qiushui', 'L'], ['put', 'player', { x: 124, y: 152 }], ['face', 'player', 'L']] },   // v141：在碼頭演（船靠在碼頭邊）
  // story-01.js:1480：在船頭烤魚、順流而下打聽哥哥的事（v156：換到 art-08 畫的桃溪小船，白天）
  { when: /你在船頭烤了三尾魚/, scene: 'creek_boat', min: 960, start: [['put', 'player', 'bow'], ['put', 'qiushui', 'stern'], ['face', 'player', 'L'], ['face', 'qiushui', 'R'], ['kneel', 'player']],
    cue: [[/秋水握著船槳的手抖得厲害/, [['item', 'qiushui', 'pole', 3], ['tremble', 'qiushui', 1.6]]]] },
  // story-01.js:1483：把舊燈從船頭拿下來擦、點亮再掛回去，都在船上；被當成大堂
  { when: /秋水把那盞舊燈從船頭拿下來/, scene: 'mk_dock', min: 1170, start: [['put', 'qiushui', 'boat'], ['face', 'qiushui', 'L'], ['put', 'player', { x: 124, y: 152 }], ['face', 'player', 'L']] },   // v141：在碼頭演
  // v141：桃溪村內。v108join.js:191 送錢到碼頭（早上）；story-04.js:2239 胡九娘的七夕燈街（晚上的夜市）；story-04.js:2381 顧曲的三孔橋在鎮口的溪上，村口的圖沒有橋，照舊一起走出店門
  { when: /天一亮，你就帶著昨晚算好的錢去了碼頭/, scene: 'mk_dock', min: 380, start: [['put', 'qiushui', 'boat'], ['put', 'aniu', { x: 128, y: 152 }], ['face', 'qiushui', 'R'], ['face', 'aniu', 'L'], ['put', 'player', 'edgeL'], ['go', 'player', { x: 112, y: 160 }, { face: 'R' }]] },
  { when: /胡九娘挽著你逛鎮上的七夕燈街/, scene: 'market', min: 1200, start: [['put', 'player', 'midL'], ['put', 'jiu', 'midR'], ['face', 'jiu', 'L']] },
  // v156：七夕傍晚在 art-08 畫的三孔橋上，顧曲坐在橋欄邊；最後一句天黑了
  { when: /顧曲帶你到鎮口的三孔橋上/, scene: 'f1', min: 1080, start: [], cue: [
    [/顧曲帶你到鎮口的三孔橋上/, [['seq', ['out', ['guqu', 'player'], { to: 'door', gap: 0.3 }], ['scene', 'arch_bridge', {}], ['in', ['guqu', 'player'], [{ x: 170, y: 124 }, { x: 146, y: 124 }], { from: 'L', gap: 0.4 }], ['kneel', 'guqu'], ['face', 'guqu', 'L']]], 'with'],
    [/孩子們拍著手跑遠了/, [['jump', 'guqu']]],
    [/今晚是天黑了才開始彈的/, [['time', 1150]], 'pre'],
  ] },
  // story-01.js:1498：槐伯本來就坐在田埂上；自動規則讓他從籬笆門走進來
  { when: /槐伯坐在田埂上，手裡摩挲著/, scene: 'f1', start: [['scene', 'farm', { laohuai: { x: 134, y: 152 } }], ['in', 'player', { x: 156, y: 158 }]] },
  // story-01.js:1502：槐伯守著後院的小桃樹一夜，天亮你端蜜水過去；自動規則讓他從後門走進來
  { when: /後院的小桃樹葉子捲了邊/, scene: 'f1', min: 360, start: [['scene', 'rest', { laohuai: { x: 222, y: 112 } }], ['in', 'player', { x: 200, y: 120 }]] },
  // story-01.js:1506：小桃樹結果了，摘桃子給青苗，是在後院那棵樹下；自動規則在大堂演
  { when: /捲起的葉子重新舒展開來/, scene: 'f1', start: [['scene', 'rest', { laohuai: { x: 222, y: 112 }, player: { x: 200, y: 120 } }]] },
  // story-01.js:1521：謝夫擺好碗筷站在桌邊等菜涼，最後把菜收回廚房；自動規則讓他走到你旁邊
  { when: /謝夫每天收工前都會做一道沒人點的菜/, start: [['put', 'xiefu', ['seat', 1]]], cue: [['@xiefu', [['face', 'xiefu', 'player']]], [/菜涼了以後，它把菜收走/, [['go', 'xiefu', 'stove']]]] },
  // story-01.js:1547：瑤光在灶前煮粥；趕夜路的小販進門，她把粥端過去，畫面上都沒有
  { when: /瑤光堅持要自己煮一碗蛋粥/, start: [['put', 'yaoguang', 'stove'], ['go', 'player', ['near', 'yaoguang', -6, 26]]], cue: [[/有個趕夜路的小販進來/, [['in', 'o:小販', { x: 150, y: 150 }], ['go', 'yaoguang', ['near', 'o:小販', 16, 0], { d: 0.8 }]]]] },
  // story-01.js:1572：白髮道人來投宿、進門盯著劍無歸，畫面上沒有人進來；他是來投宿的，最後上樓
  { when: /一位白髮蒼蒼的道人來投宿/, cue: [[/一位白髮蒼蒼的道人來投宿/, [['in', 'o:道人', { x: 112, y: 152 }]]]], end: [['out', 'o:道人', { to: 'stairs' }]] },
  // story-01.js:1594：呂布騎馬出去繞著客棧跑三圈、對著天空喊話；自動規則一直在大堂演
  { when: /東邊的天上裂開了一道細細的白光/, cue: [[/呂布翻身上了馬/, [['seq', ['out', 'lubu'], ['scene', 'front', { player: 'near' }], ['in', 'lubu', 'midR', { from: 'L', run: true }]]]]] },
  // story-01.js:1613：湯在灶上滾，海若守著鍋；「灶上」不在廚房的字裡，被當成大堂
  { when: /海若守著鍋，像在守一盞燈/, start: [['put', 'haire', 'stove'], ['go', 'player', ['near', 'haire', -6, 26]]] },
  // story-01.js:1640：莫回本來就在後院對著空椅子坐著；自動規則讓他從後門走進來
  { when: /莫回在後院擺了一張空椅子/, scene: 'f1', start: [['scene', 'rest', { mohui: { x: 180, y: 120 } }], ['in', 'player', { x: 140, y: 126 }]] },
  // story-01.js:1658：甜姑在銅鍋前攪紅豆、最後把碗擺上灶台，是在灶前；被當成大堂
  { when: /紅豆在銅鍋裡滾了兩個時辰/, start: [['put', 'tiangu', 'stove'], ['go', 'player', ['near', 'tiangu', -6, 26]]] },
  // story-01.js:1677：海老大站在屋頂上吼；開頭第一句「風大得快把屋瓦掀翻了」太長，屋頂沒被看到，被當成大堂
  { when: /海老大卻兩腿叉開站在屋頂上/, scene: 'roof', start: [['in', 'player', 'mid', { from: 'door' }]] },
  // story-01.js:1684：在桃溪河口等水手（v156：在碼頭演，豆苗從右邊走過來）
  { when: /你們在桃溪河口來回等了幾趟/, scene: 'mk_dock', min: 1000, start: [['put', 'hailao', { x: 150, y: 156 }], ['put', 'player', { x: 126, y: 158 }], ['face', 'hailao', 'R'], ['face', 'player', 'R'], ['in', 'o:豆苗', { x: 184, y: 156 }, { from: 'R' }], ['face', 'o:豆苗', 'L']],
    cue: [
      [/布包裡是七塊小木牌/, [['give', 'o:豆苗', 'hailao', 'token']]],
      [/海老大蹲在地上，抱著頭/, [['kneel', 'hailao'], ['emote', 'hailao', '淚', 3]]],
      [/你遞了一條布巾過去/, [['go', 'player', ['near', 'o:豆苗', -14, 2]], ['give', 'player', 'o:豆苗', 'paper']]],
      ['@hailao', [['stand', 'hailao']]],
    ] },
  // story-01.js:1711：鍾晚踮腳把銅鈴繫在門楣下，沒有走到門口
  { when: /從天闕回來的隔天，鍾晚解下腰間的銅鈴/, cue: [[/把銅鈴繫在門楣下/, [['go', 'zhongwan', 'inside']]]] },
  // story-01.js:1732：顧曲閉著眼坐在大堂角落聽聲音；自動規則讓他走到你旁邊
  { when: /顧曲閉著眼坐在大堂角落/, start: [['put', 'guqu', ['seatR', 0]]], cue: [['@guqu', [['face', 'guqu', 'player']]]] },
  // story-01.js:1735：顧曲抱著琵琶坐在表演台上彈；自動規則讓他走到你旁邊
  { when: /顧曲抱著琵琶坐在表演台上/, start: [['put', 'guqu', { x: 150, y: 144 }]], cue: [['@guqu', [['face', 'guqu', 'player']]]] },
  // story-01.js talkXian1（v155）：衛清商站在門口（夜晚畫面上帶「來訪」泡泡的那一位），少掌櫃走過去請他進來，兩個人一起走到靠窗的位子
  { tag: 'sagaTalk:wei1', scene: 'f1', when: /白衣的客人一個人站在門口/, start: [],
    cue: [[/白衣的客人一個人站在門口/, [['seq', ['go', 'player', ['near', 'wei', 16, 0]], ['face', 'player', 'wei'], ['face', 'wei', 'player']]]],
      [/他跟著你走進大堂，在靠窗的位子坐了下來/, [['go', 'wei', { x: 112, y: 56 }], ['go', 'player', ['near', 'wei', 16, 0], { d: 0.6 }]]],
      ['@wei', [['face', 'wei', 'player']]]] },
  // story-01.js:2007：紅衣的客人坐在位子上轉酒杯，你走過去；自動規則讓她從門口走進來
  //   v156：先站在門口（ui-02 的 v42inn），少掌櫃走過去請她進來，她走到最西邊的位子坐下
  { tag: 'sagaTalk:yin1', scene: 'f1', when: /紅衣的客人一個人站在門口/, start: [],
    cue: [[/紅衣的客人一個人站在門口/, [['seq', ['go', 'player', ['near', 'yin', 16, 0]], ['face', 'player', 'yin'], ['face', 'yin', 'player']]]],
      [/她在最西邊的位子坐下/, [['go', 'yin', ['seat', 0]], ['go', 'player', ['near', 'yin', 0, 14], { d: 0.6 }]]],
      ['@yin', [['face', 'yin', 'player']]]] },
  // story-01.js talkXian2（v155）：衛清商站在門口，少掌櫃請他進來，他在桌邊坐下、把碎玉佩放在桌上，最後起身留茶錢
  { tag: 'sagaTalk:wei2', scene: 'f1', when: /衛清商又站在門口/, start: [],
    cue: [[/衛清商又站在門口/, [['seq', ['go', 'player', ['near', 'wei', 16, 0]], ['face', 'player', 'wei'], ['face', 'wei', 'player']]]],
      [/他在桌邊坐下，從懷裡拿出/, [['go', 'wei', ['seat', 0]], ['go', 'player', ['near', 'wei', 0, 14], { d: 0.6 }]]]] },
  // story-01.js:2065：殷照夜站在櫃檯前把布老虎放在櫃檯上；自動規則讓她在旁白之後才從門口走進來
  //   v156：先站在門口，少掌櫃請她進來，她走到櫃檯前
  { tag: 'sagaTalk:yin2', scene: 'f1', when: /殷照夜又站在門口/, start: [],
    cue: [[/殷照夜又站在門口/, [['seq', ['go', 'player', ['near', 'yin', 16, 0]], ['face', 'player', 'yin'], ['face', 'yin', 'player']]]],
      [/她走到櫃檯前，從袖子裡拿出/, [['go', 'yin', 'deskF'], ['go', 'player', 'desk', { d: 0.6 }]]],
      ['@yin', [['face', 'yin', 'player']]]] },
  // story-01.js:2086：鶴使「門是關著的，我是從上面下來的」，已經坐在位子上，自動規則卻讓他從門口走進來；「一眨眼，位子上已經沒有人了」應該原地消失，不是走出店門
  //   v156：先站在門邊（門閂沒動過），少掌櫃走過去請他進來，他坐到角落的位子
  { tag: 'sagaTalk:heshi', scene: 'f1', when: /有個人站在門邊。門閂還好好地插著|鶴使又站在門邊/, start: [], cue: [
    [/有個人站在門邊|鶴使又站在門邊/, [['seq', ['go', 'player', ['near', 'heshi', 16, 0]], ['face', 'player', 'heshi'], ['face', 'heshi', 'player']]]],
    [/他在大堂角落的位子坐下|他還是坐到角落那個位子/, [['go', 'heshi', ['seatR', 1]], ['go', 'player', ['near', 'heshi', 0, 14], { d: 0.6 }]]],
    ['@heshi', [['face', 'heshi', 'player']]], [/一眨眼，位子上已經沒有人了/, [['fade', 'heshi']]]], end: [['fade', 'heshi']] },
  // story-01.js:2389：打烊後，你送客到門口、摸門楣上發光的匾額（v155 起打烊後演）；自動規則在大堂演
  { tag: 'sg_ward', when: /最後一桌客人很晚才走。你把他們送到門口/, scene: 'front', min: 1380 },
  // story-01.js:2402：說到「後院裡，青苗蹲在田邊」換了地方，自動規則沒有換（旁白沒寫到「你」）
  { tag: 'sv_start', when: /阿蓮舀了一瓢井水嚐了一口，皺起了眉頭/, cue: [[/青苗蹲在田邊/, [['scene', 'farm', { miao: 'field', player: 'midL' }]], 'pre']] },
  // story-01.js:2422：兩位客人同時進門、在門檻上對看，後來各坐東西兩頭，最後一前一後走進雨裡、你站在門口；自動規則讓兩人分開進來，走的時候也沒走（「走進了雨裡」不算離開）
  { tag: 'sx_start', when: /門口同時進來了兩位客人/, min: 1230, cue: [[/門口同時進來了兩位客人/, [['in', ['wei0', 'yin0'], [{ x: 40, y: 160 }, { x: 56, y: 166 }], { gap: 0.15 }]]], [/兩個人在門檻上互看了一眼/, [['face', 'wei0', 'yin0'], ['face', 'yin0', 'wei0']]], [/一個坐在最東邊，一個坐在最西邊/, [['seq', ['go', ['wei0', 'yin0'], [['seatR', 0], ['seat', 0]]], ['wait', 1], ['go', ['wei0', 'yin0'], [{ x: 62, y: 152 }, { x: 48, y: 164 }]]]]], [/兩個人一前一後走進了雨裡/, [['out', ['wei0', 'yin0'], { gap: 0.6 }], ['go', 'player', 'inside', { d: 0.8 }]]]] },
  // story-01.js sx_brawl（v156 起打烊後回想）：中午靠門兩桌的仙盟、玄冥宗弟子掀桌，你走到兩桌中間；後來五個人在後院井邊洗碗；請一邊先走的時候那一邊要走；自動規則畫面上什麼人都沒有
  { tag: 'sx_brawl', scene: 'f1', when: /靠門的兩桌客人忽然同時掀了桌子/, extras: { xm1: { skin: '#f4d0ae', hair: '#1a1a24', style: ['topknot'], cloth: '#eef2fa', clothS: '#c0cce0', accent: '#6a9ad0', pants: '#8a94a8' }, xm2: { skin: '#f6d6b8', hair: '#22202a', style: ['bun'], cloth: '#f0f4fa', clothS: '#c4cfe0', accent: '#7aa4d4', pants: '#8a94a8' }, xm3: { skin: '#eec8a4', hair: '#141420', style: ['long'], cloth: '#e8eef8', clothS: '#b8c6dc', accent: '#5a8ac4', pants: '#7c879c' }, mm1: { skin: '#f0c8a4', hair: '#1a0c10', style: ['topknot'], cloth: '#6a1622', clothS: '#480e16', accent: '#1a1418', pants: '#2a1418' }, mm2: { skin: '#f3cba8', hair: '#2a1018', style: ['long'], cloth: '#7a1a2a', clothS: '#521018', accent: '#c8a040', pants: '#2a1418' } }, start: [['go', 'player', 'inside'], ['kneel', 'player']], cue: [
    // v142：掀桌（畫面一震）、拔刀拔劍、大堂安靜下來、五個人蹲成一排洗碗
    // v156：打烊後回想：少掌櫃本來蹲在門口撿碎片；回想中午那一段畫面褪色、大堂坐滿客人，兩桌修行人坐在靠門的位子
    [/中午生意正忙的時候/, [['cut', ['memory', 720], ['stand', 'player'], ['put', 'player', 'deskR'], ['put', ['xm1', 'xm2', 'xm3'], [{ x: 50, y: 140 }, { x: 62, y: 132 }, { x: 66, y: 148 }]], ['put', ['mm1', 'mm2'], [{ x: 114, y: 138 }, { x: 122, y: 150 }]], ['face', ['xm1', 'xm2', 'xm3'], 'R'], ['face', ['mm1', 'mm2'], 'L'], ['guests', 5]]], 'pre'],
    [/滿屋子的客人都縮到了牆角/, [['guests', '!', 2]]],
    [/靠門的兩桌客人忽然同時掀了桌子/, [['quake', 0.5, 3], ['emote', ['xm1', 'mm1'], '怒', 1.8, { gap: 0.1 }]]],
    [/碗盤碎了一地/, [['quake', 0.3, 1]]],
    [/你們這些魔教的人/, [['emote', ['xm1', 'mm1'], '怒', 2.2, { gap: 0.5 }]]],
    [/劍拔出了一半，刀也拔出了一半/, [['item', ['xm1', 'xm2', 'xm3'], 'blade', 3.6, { gap: 0.1 }], ['item', ['mm1', 'mm2'], 'blade', 3.6, { gap: 0.1, d: 0.25 }], ['flash', '#ffffff', 0.3]]],
    [/大堂安靜了一下/, [['emote', ['xm1', 'mm1', 'xm2', 'mm2', 'xm3'], '…', 2, { gap: 0.12 }], ['wait', 1]]],
    [/蹲成一排洗碗/, [['kneel', ['xm1', 'xm2', 'xm3', 'mm1', 'mm2'], { gap: 0.12 }]], 'with'],
    [/你把抹布往肩上一搭，走到了兩桌的中間/, [['go', 'player', { x: 90, y: 142 }]], 'pre'], [/五個修行人在後院的水井邊挽起袖子/, [['scene', 'rest', { xm1: { x: 120, y: 86 }, xm2: { x: 136, y: 86 }, xm3: { x: 152, y: 88 }, mm1: { x: 176, y: 86 }, mm2: { x: 192, y: 86 }, player: { x: 112, y: 120 } }]], 'pre'], [/紅衣少年咬著牙把刀收了起來/, [['out', ['mm1', 'mm2'], { gap: 0.4 }]]], [/不過他們還是走了/, [['out', ['xm1', 'xm2', 'xm3'], { gap: 0.35 }]]]] },
  // story-01.js:2471：夜裡你爬上屋頂看天上的裂痕，玄塵（或白墨）、青苗也在；開頭第一句「五月初八，夜裡很悶熱。」太長，屋頂沒被看到，被當成大堂
  { tag: 'st_start', when: /你爬上屋頂去收晾著的桌布/, scene: 'f1', min: 1320, start: [['scene', 'front', { player: 'roof' }]], cue: [['@xuan', [['show', 'xuan', ['near', 'player', 16, 0]]]], ['@mo', [['show', 'mo', ['near', 'player', 16, 0]]]], ['@miao', [['show', 'miao', ['near', 'player', -16, 0]]]]] },
  // story-01.js:2503：清早開門，在門檻上發現東西；自動規則在大堂演
  { tag: 'saga_echo', when: /清早開門，門檻上/, scene: 'front' },
  // —— 二、早上的主線和支線、節慶、羈絆、心意、七夕（story.js、story-02／03／04.js） ——
  // story-02.js:87：新爐子砌在後院，點火、拿出錘子、說爹的事都在爐邊，最後一句「後院的錘聲」；自動規則一直在大堂
  { when: /新爐子砌了三天/, cue: [[/新爐子砌了三天/, [['scene', 'rest', { player: 'mid', tie: 'midR' }]], 'pre']] },
  // story-02.js:87：玄塵請少掌櫃陪她走一趟，接著就在亂葬崗搖鈴燒符，最後一句也是在那裡說的；自動規則一直在大堂
  //   v156：走出店門以後換到夜裡的亂葬崗（art-08 的 xuan_grave），玄塵在小墳前一直搖鈴，最後一句話也在那裡說
  { when: /玄塵搖起那只在亂葬崗/, min: 1380, cue: [[/玄塵搖起那只在亂葬崗/, [['seq', ['out', ['player', 'xuan'], { to: 'door', gap: 0.3 }], ['scene', 'xuan_grave', { xuan: 'kneel', player: { x: 124, y: 162 } }], ['face', 'xuan', 'R'], ['face', 'player', 'R'], ['loop', 'xuan', 'bell']]], 'pre'],
    [/這只鈴就只替活著的人搖/, [['loop', 'xuan', null], ['face', 'xuan', 'player']], 'pre']] },
  // story-02.js:87：金鈴借灶房做糖人，旁白「灶房裡甜得發膩」之後都在灶邊；自動規則一直在大堂
  { when: /灶房裡甜得發膩/, cue: [[/灶房裡甜得發膩/, [['go', 'player', { x: 262, y: 150 }], ['go', 'jinling', 'stove']], 'pre']] },
  // story-02.js:87：烤全羊是在後院（炭火燒到半夜），後面兩句接著說駝鈴；自動規則一直在大堂
  //   v157：第一句艾山在大堂說要烤全羊（scene: 'f1'，以前自動規則從第一句就切到後院），旁白說到炭火才到後院，駝隊的人和駱駝也在
  { when: /駝隊明天就要往西走了/, scene: 'f1', extras: CARAVAN157, cue: [[/後院的炭火燒到半夜/, FEAST157, 'pre']] },   // v157：駝隊的人和一隻駱駝也在後院
  // story-05.js:237：同一步的另一個版本（駝隊已經走了，改成回程路過），記錄裡沒有，但炭火也是在後院；跟上一筆一樣換到後院
  { when: /駝隊路過鎮上了，可是他們只待一晚/, scene: 'f1', extras: CARAVAN157, cue: [[/後院的炭火燒到半夜/, FEAST157, 'pre']] },
  // story-02.js:161：莫回站在天下名樓的匾額底下合鏡子（匾額掛在店門上）；自動規則在大堂演
  { when: /莫回站在天下名樓的匾額底下/, scene: 'f1', start: [['scene', 'front', { mohui: { x: 160, y: 142 }, player: { x: 182, y: 150 } }], ['face', 'player', 'mohui']] },
  // story-02.js:171：甜姑熬紅豆沙，叫少掌櫃添柴，接著守著鍋攪到半夜；整段在灶邊，自動規則在大堂
  { when: /這一鍋不賣，是我要熬給自己看的/, scene: 'kitchen' },
  // story-02.js:171：旁白寫甜姑把銅勺掛在灶台上，最後一句在灶邊說；自動規則沒有走過去
  { when: /甜姑把娘傳下來的那柄銅勺/, cue: [[/甜姑把娘傳下來的那柄銅勺/, [['go', 'tiangu', 'stove']]]] },
  // story-02.js:182：海老大把舊舵輪立在後院，最後一句「這個空著的舵，現在老子自己肯握了」是在舵輪旁邊說的；自動規則在大堂
  { when: /咚一聲立在了客棧後院/, cue: [[/咚一聲立在了客棧後院/, [['scene', 'rest', { player: 'mid', hailao: 'midR' }]], 'pre']] },
  // story-02.js:193：鍾晚爬上雲來仙樓的頂樓敲鐘，整段在樓頂說；自動規則在大堂（「頂樓」沒有被當成屋頂）
  { when: /爬上雲來仙樓的頂樓，敲了十二下/, scene: 'roof' },
  // story-02.js:235：謝夫說「這裡的灶台」太矮，花三天把灶台墊高；整段在灶邊，自動規則在大堂
  { when: /把灶台墊高了三寸/, scene: 'kitchen' },
  // story-02.js:235：旁白寫謝夫在灶前站了一整夜；自動規則沒有走過去
  { when: /它在灶前站了一整夜，鍋裡什麼也沒有煮/, cue: [[/它在灶前站了一整夜/, [['go', 'xiefu', 'stove']]]] },
  // story-02.js:249：旁白寫呂布托著八個盤子從大堂這頭走到那頭，接著說「看見沒有？」；自動規則沒有演這一趟
  { when: /呂布一手托著八個盤子，一手牽著赤兔/, cue: [[/呂布一手托著八個盤子/, [['seq', ['go', 'lubu', { x: 56, y: 146 }], ['go', 'lubu', { x: 226, y: 146 }]]]]] },
  // story-02.js:301：最後一趟鏢路第二步：亂石堆下找到鏢箱、被跟蹤、打完靠著鏢箱坐下，全在荒山（v156：換到 art-08 畫的山路亂石堆，雨後）
  { when: /亂石堆下，鏢箱還在/, scene: 'f1', min: 900, start: [], cue: [
    [/亂石堆下，鏢箱還在/, [['seq', ['out', ['shan', 'qing', 'moyu'], { to: 'door', gap: 0.3 }], ['scene', 'rock_road', {}], ['in', ['shan', 'qing', 'moyu'], [{ x: 150, y: 160 }, { x: 176, y: 156 }, { x: 204, y: 162 }], { from: 'R', gap: 0.35 }], ['face', ['shan', 'qing', 'moyu'], 'L']]], 'with'],
    ['@moyu', [['face', 'moyu', 'R'], ['emote', 'moyu', '!']]],
    ['@qing', [['slash', 'qing']]],
    ['@shan', [['face', 'shan', 'R']]],
    [/三個人靠著鏢箱坐下來/, [['go', ['shan', 'qing', 'moyu'], [{ x: 132, y: 160 }, { x: 98, y: 162 }, { x: 150, y: 162 }]], ['seq', ['wait', 1.2], ['kneel', 'shan'], ['kneel', 'qing'], ['kneel', 'moyu']]]],
  ] },
  // story-02.js:301：第三步把鏢送到收鏢的小姑娘家，大家在那裡說話（v156：換到 art-08 畫的農家院門，小姑娘躲在她娘身後）
  { when: /收鏢的是一個十一歲的小姑娘/, scene: 'f1', min: 840, start: [], cue: [
    [/收鏢的是一個十一歲的小姑娘/, [['seq', ['out', ['shan', 'qing', 'moyu'], { to: 'door', gap: 0.3 }], ['scene', 'cottage', { 'o:婦人': 'gateF', 'o:小姑娘': { x: 172, y: 145 } }], ['face', ['o:婦人', 'o:小姑娘'], 'L'], ['in', ['shan', 'qing', 'moyu'], [{ x: 132, y: 156 }, { x: 112, y: 160 }, { x: 94, y: 156 }], { from: 'L', gap: 0.35 }]]], 'with'],
    [/小姑娘把鞋子放在手掌上比了比/, [['go', 'o:小姑娘', { x: 150, y: 152 }], ['seq', ['wait', 0.8], ['jump', 'o:小姑娘']]]],
    [/鐵山把那面破鏢旗重新縫好了/, [['go', ['qing', 'shan', 'moyu'], [{ x: 120, y: 158 }, { x: 140, y: 158 }, { x: 160, y: 158 }]], ['face', ['qing', 'shan', 'moyu'], 'L']]],
  ] },
  // story-02.js:313：月下三盞茶第三步：三個人並排坐在屋頂上；開頭第一句「那一夜的月亮特別大。」就停了，沒讀到屋頂
  { when: /三個人並排坐在屋頂上/, scene: 'roof' },
  // story-02.js:335：一畝三分地第一步：青苗說「這塊地」、四個人蹲在地頭；開頭三句都是對話，沒判斷出田地
  { when: /這塊地種什麼就死什麼/, scene: 'farm' },
  // story-02.js:346：絕頂之約第一步：旁白寫三個人各佔一張桌子；自動規則讓三個人都走到少掌櫃旁邊
  { when: /三個人各佔一張桌子/, auto: false, start: [['go', 'lubu', ['seat', 0]], ['go', 'yan', ['seatR', 0]], ['go', 'yaoguang', ['seat', 4]]] },
  // story-02.js:346：第二步在孤峰劍冢打完架（v156：借祕境劍心崖的背景，夜裡；雲被劈開三次用閃光和震動；最後三個人一起往左邊走）
  { when: /只知道山頂的雲被劈開了三次/, scene: 'f1', min: 1320, start: [], cue: [
    [/山頂的雲被劈開了三次/, [['seq', ['out', ['lubu', 'yan', 'yaoguang'], { to: 'door', gap: 0.3 }], ['scene', 'sword_cliff', { lubu: { x: 110, y: 156 }, yan: { x: 196, y: 156 }, yaoguang: { x: 64, y: 160 } }], ['face', 'lubu', 'R'], ['face', 'yan', 'L'], ['face', 'yaoguang', 'R'],
      ['flash', '#ffffff', 0.6], ['quake', 0.5, 1], ['wait', 0.5], ['flash', '#ffffff', 0.6], ['wait', 0.5], ['flash', '#ffffff', 0.8], ['quake', 0.5, 1]]], 'with'],
    ['@lubu', [['jump', 'lubu']]],
    [/回客棧的路上，三個人第一次走在一起/, [['out', ['yaoguang', 'lubu', 'yan'], { to: 'L', gap: 0.4 }]]],
  ] },
  // story-02.js:357：守脈三人第二步：在熔岩深淵的石柱前補符、埋桃核（v156：借祕境熔岩深淵的背景，加畫刻著「地火」的石柱）
  { when: /熔岩深淵裡那根刻著「地火」的石柱/, scene: 'f1', start: [], cue: [
    [/熔岩深淵裡那根刻著「地火」的石柱/, [['seq', ['out', ['xuan', 'tie', 'miao'], { to: 'door', gap: 0.3 }], ['scene', 'lava', { xuan: { x: 200, y: 160 }, tie: { x: 170, y: 162 }, miao: { x: 146, y: 160 } }], ['face', ['xuan', 'tie', 'miao'], 'R'], ['glow', 'xuan', '#ffb060', 2]]], 'with'],
    ['@tie', [['face', 'tie', 'miao']]],
    ['@miao', [['go', 'miao', { x: 214, y: 162 }], ['seq', ['wait', 1], ['kneel', 'miao'], ['item', 'miao', 'fruit', 2]]]],
    [/符補好了，石頭墊穩了/, [['item', 'xuan', 'talisman', 1.6], ['seq', ['wait', 1.2], ['quake', 0.5, 1], ['flash', '#ffd080', 0.8]]]],
  ] },
  // story-02.js:368：兩張帖子之間第三步：旁白寫衛清商和殷照夜坐在同一張桌子看證據；兩個人沒有台詞，自動規則不會叫他們進來
  { when: /衛清商和殷照夜第一次坐在同一張桌子的同一側/, start: [['in', 'wei', ['seat', 0]], ['in', 'yin', ['seat', 1], { d: 0.4 }]] },
  // story-03.js:62：天還沒亮，慧明禪師已經在灶前邊敲木魚邊看豆腐；自動規則讓他從原位走過來
  { when: /灶房裡已經有木魚聲/, scene: 'kitchen', min: 320, start: [['put', 'huiming', 'stove']] },
  // story-03.js:62：慧明禪師夜裡已經坐在後院對著紅燒肉；自動規則讓他等開口時才從後門走進來
  { when: /慧明禪師坐在後院，面前擺著一碗/, scene: 'rest', start: [['put', 'huiming', 'R1'], ['face', 'huiming', 'L']] },
  // story-03.js:67：血手廚魔早就在灶房把甜菜根按在砧板上；自動規則讓他從原位走過來
  { when: /正把一顆甜菜根按在砧板上/, scene: 'kitchen', start: [['put', 'xueshou', 'stove']] },
  // story-03.js:67：血手廚魔深夜一個人對著一桌菜嚐；最後旁白寫他愣住、把那道菜端回灶房，自動規則沒演（「端回灶房」「愣了很久」都沒對到）
  { when: /血手廚魔一個人對著一桌菜，一道一道嚐過去/, start: [['put', 'xueshou', 'L2']], cue: [[/把「太鹹」的那一道端回灶房/, [['emote', 'xueshou', '!', 1.4], ['go', 'xueshou', 'stove', { d: 0.6 }]]]] },
  // story-03.js:67：戴斗笠的人走進客棧吃完就走，碗底留字條；他沒有台詞，自動規則不會演
  { when: /一個戴斗笠的人走進客棧，點了一碗紅麴燒肉/, extras: { cDouli: { skin: '#e8c09c', hair: '#1a1418', style: ['hat'], acc: '#3a2a22', cloth: '#3a2a30', clothS: '#24181e', accent: '#8a1a22', pants: '#1a1418' } }, cue: [[/一個戴斗笠的人走進客棧/, [['seq', ['in', 'cDouli', ['seat', 1]], ['wait', 1.4], ['out', 'cDouli']]]]] },
  // story-03.js:73：血手廚魔告白（答應）後旁白寫「他轉身回灶房」，自動規則沒對到「回灶房」
  { when: /血手廚魔把你堵在灶房門口/, cue: [[/他轉身回灶房，鍋鏟掉了兩次/, [['go', 'xueshou', 'stove']]]] },
  // story-03.js:97：夜裡有人敲門，門外早就站著提銅鍋的姑娘；自動規則讓少掌櫃站在街上、甜姑從街角走過來
  { when: /門外站著一個提著銅鍋的姑娘/, scene: 'f1', start: [['scene', 'front', { tiangu: { x: 160, y: 156 } }], ['in', 'player', { x: 160, y: 142 }, { from: 'door' }]] },
  // story-03.js:97：門一開，大漢已經站在門口、自己也愣住；自動規則在大堂讓他從門外走進來（開頭沒寫「門外」）
  { when: /一個大漢抱著一罈海酒站在那裡/, scene: 'f1', start: [['scene', 'front', { hailao: { x: 160, y: 156 } }], ['in', 'player', { x: 160, y: 142 }, { from: 'door' }], ['emote', 'hailao', '!', 1.4, { d: 0.8 }]] },
  // story-03.js:97：開門一看，和尚早就站在月光下；自動規則讓少掌櫃站在街上、和尚從街角走過來
  { when: /開門一看，一個和尚站在月光下/, scene: 'f1', start: [['scene', 'front', { huiming: { x: 160, y: 156 } }], ['in', 'player', { x: 160, y: 142 }, { from: 'door' }]] },
  // story-03.js:97：半夜灶房裡已經有個雙手通紅的人站在灶前；自動規則讓他從店門走進來
  { when: /一個雙手通紅的人站在灶前/, scene: 'kitchen', start: [['put', 'xueshou', 'stove']] },
  // story-03.js:103：慧明禪師站在門檻外「一步也沒有往裡踏」；自動規則讓他一開口就走進大堂。改成站在門口，少掌櫃說請進才進來
  { when: /規規矩矩站在門檻外/, start: [['put', 'huiming', 'door'], ['face', 'huiming', 'R']], cue: [[/禪師請進，想住多久都行/, [['go', 'huiming', 'inside']], 'with']] },
  // story-03.js:103：大門開了，血手廚魔已經站在大堂中央、你抄起撢子；自動規則等他開口才從門口走進來。後面把紙拍在櫃檯上也沒演
  { when: /客棧大門無聲無息地開了/, cue: [[/客棧大門無聲無息地開了/, [['in', 'xueshou', 'mid', { slow: true }]], 'pre'], [/一疊寫得密密麻麻的紙拍在櫃檯上/, [['go', 'xueshou', 'deskR']]]] },
  // story-03.js:170：慧明禪師告假三天回來，僧袍沾泥；自動規則讓他從原位走過來，改成從店門走回來
  { when: /慧明禪師告了三天假/, cue: [[/慧明禪師告了三天假/, [['seq', ['put', 'huiming', 'outside'], ['go', 'huiming', ['near', 'player', 0, 21]]]]]] },
  // story-03.js:184：血手廚魔提著鍋鏟走到客人桌邊，客人嚇得翻窗跑了；客人沒有台詞，自動規則不會演
  { when: /血手廚魔提著鍋鏟走到桌邊/, extras: { cGuest: { skin: '#eec8a4', hair: '#2a2228', style: ['topknot'], acc: '#5a4a3a', cloth: '#7a8a6a', clothS: '#5a6a4a', accent: '#c8a060', pants: '#3a3a2e' } }, start: [['put', 'cGuest', ['seat', 1]]], cue: [[/血手廚魔提著鍋鏟走到桌邊/, [['seq', ['go', 'xueshou', ['near', 'cGuest', 14, 0]], ['emote', 'cGuest', '!', 1], ['go', 'cGuest', { x: 112, y: 52 }, { run: true }], ['fade', 'cGuest']]]]] },
  // story-03.js:190：旁白寫他端著雞粥站在大堂中央；自動規則沒走過去
  { when: /他用那雙通紅的大手端著碗站在大堂中央/, cue: [[/他用那雙通紅的大手端著碗站在大堂中央/, [['go', 'xueshou', 'mid']]]] },
  // story-03.js:193：兩個黑衣人站在客棧門口，後來「黑衣人走後」；他們沒有台詞，自動規則不會演，少掌櫃也被放在街中間
  { when: /兩個黑衣人站在客棧門口/, scene: 'f1', extras: { cHy1: { skin: '#e8c09c', hair: '#141014', style: ['topknot'], acc: '#1a1418', cloth: '#26222a', clothS: '#18141a', accent: '#8a1a22', pants: '#141014' }, cHy2: { skin: '#f0c8a4', hair: '#141014', style: ['bun'], acc: '#1a1418', cloth: '#2a2430', clothS: '#1a141e', accent: '#8a1a22', pants: '#141014' } }, start: [['scene', 'front', { cHy1: { x: 140, y: 154 }, cHy2: { x: 180, y: 154 }, player: { x: 160, y: 142 } }], ['face', 'cHy1', 'R'], ['face', 'cHy2', 'L']], cue: [[/黑衣人走後，他在門口站了很久/, [['out', ['cHy1', 'cHy2'], { to: 'L', gap: 0.3 }]], 'pre']] },
  // story-03.js:210：旁白寫慧明禪師把舊缽放在櫃檯上；自動規則沒走過去
  { when: /慧明禪師把那只化了三十年緣的舊缽放在了櫃檯上/, cue: [[/舊缽放在了櫃檯上/, [['go', 'huiming', 'deskR']]]] },
  // story-03.js:220：旁白寫他把字條貼在灶頭上，最後一句「貼在這裡」；自動規則沒走過去
  { when: /端端正正貼在了灶頭上/, cue: [[/端端正正貼在了灶頭上/, [['go', 'xueshou', 'stove']]]] },
  // story-03.js:508：孫婆婆把你叫到房裡，整段在她房裡說；自動規則讓她走到大堂少掌櫃旁邊。改成兩個人一起上樓（台詞照播）
  { when: /婆婆收著的那塊老茶餅/, auto: false, start: [['out', ['sunpo', 'player'], { to: 'stairs', gap: 0.4 }]] },
  // story-04.js:421：打烊後拾光已經蹲在灶房門口等水滾；自動規則讓他從原位走過來
  { when: /拾光蹲在灶房門口，盯著一鍋還沒滾的水/, scene: 'kitchen', start: [['put', 'shiguang', 'kdoor']] },
  // story-04.js:421：深夜拾光已經坐在大堂裡攤著冊子；自動規則讓他從原位走過來
  { when: /拾光坐在大堂裡，面前攤著一本空白的冊子/, start: [['put', 'shiguang', 'L2']] },
  // story-04.js:421：拾光坐在門口的台階上，最後「你陪他在台階上坐了很久」；自動規則在大堂（「門口的台階」沒被當成門前）
  { when: /拾光一個人坐在門口的台階上，回頭看著櫃檯上那只更漏/, scene: 'f1', start: [['scene', 'front', { shiguang: { x: 148, y: 142 } }], ['in', 'player', { x: 172, y: 142 }, { from: 'door' }]] },
  // story-04.js:453：拾光拿著三百文一個人去市集，一個時辰後回來；自動規則沒讓他出門也沒讓他回來（「去了市集」不在離開的字裡）
  { when: /拾光拿著三百文，一個人去了市集/, cue: [[/一個人去了市集/, [['out', 'shiguang']]], [/一個時辰後他回來了/, [['in', 'shiguang', ['near', 'player', 0, 21]]], 'pre']] },
  // story-04.js:545：海若提著燈走進大堂忽然停住，拾光正在櫃檯擦更漏；自動規則讓海若從原位走過來、拾光從原位走過來
  { when: /海若提著燈走進大堂，忽然停住了/, start: [['put', 'shiguang', 'deskR'], ['seq', ['put', 'haire', 'outside'], ['go', 'haire', 'inside'], ['emote', 'haire', '!', 1.4]]] },
  // story-04.js:2180：打烊後拾光已經坐在櫃檯前翻冊子；自動規則讓他從原位走過來
  { when: /打烊後，拾光坐在櫃檯前/, start: [['put', 'shiguang', 'deskF']] },
  // story-04.js:1933：甜姑說後院有怪聲：選「我走前面」接著旁白就在後院看到野貓；選「怕就直說」旁白寫她拎著鍋鏟衝進後院。自動規則兩種都在大堂、她也沒走
  { when: /少掌櫃，後院有怪聲/, cue: [[/怪聲是一隻來偷吃糖渣的野貓/, [['scene', 'rest', { player: 'mid', tiangu: 'midL' }]], 'pre'], [/甜姑拎著鍋鏟衝進後院/, [['out', 'tiangu', { to: 'kitchen', run: true }]]]] },
  // story-04.js:2017：旁白寫紅綃一跛一跛地走過大堂；自動規則照平常速度走過來。改成慢慢走
  { when: /紅綃一跛一跛地走過大堂/, cue: [['@hongxiao', [['go', 'hongxiao', ['near', 'player', 0, 21], { slow: true }]], 'pre']] },
  // story-04.js:2017：選「都好看」：旁白寫紅綃扭頭就走；自動規則沒對到「扭頭就走」，她沒走
  { when: /我要做新舞衣。紅的還是金的/, cue: [[/紅綃扭頭就走/, [['out', 'hongxiao']]]] },
  // story-04.js:2038：陸小七一個人坐到門檻上吃炸糕；自動規則沒走過去
  { when: /鏘鏘！夜市的炸糕，還熱的/, cue: [[/一個人坐在門檻上，三口就吃完了/, [['go', 'xiaoqi', 'door']]]] },
  // story-04.js:2059：旁白寫秋水轉身回了船上；自動規則沒對到「回了船上」，她沒走
  { when: /今天有客人說，我們的魚不新鮮/, cue: [[/秋水轉身回了船上/, [['out', 'qiushui']]]] },
  // story-04.js:2143：選「我陪你在門口等他」：旁白寫客人在門檻絆了一下，被你們一左一右扶住；客人沒有台詞，沒演
  { when: /會有個客人在門檻上絆一跤/, extras: { cTrip: { skin: '#e8c09c', hair: '#3a2a22', style: ['short', 'beard'], acc: '#6a5a4a', cloth: '#8a6a4a', clothS: '#6a4e34', accent: '#d8c090', pants: '#3a3028' } }, cue: [[/那位客人果然絆了一下/, [['go', 'player', { x: 54, y: 168 }], ['go', 'shiguang', 'inside'], ['seq', ['wait', 1.2], ['in', 'cTrip', { x: 42, y: 172 }], ['emote', 'cTrip', '!', 1.2]]], 'pre']] },
  // story-04.js:2217：蘇嵐把你拉到院子裡，兩個人一起到；自動規則讓少掌櫃先到、她等開口才從後門走進來
  { when: /蘇嵐拿著一根針、一捲紅線，把你拉到院子裡/, scene: 'rest', start: [['put', 'qing', 'midR']] },
  // story-04.js:2228：白墨已經在院子裡擺好小桌；自動規則讓他等開口才從後門走進來
  { when: /白墨在院子裡擺了一張小桌/, scene: 'rest', start: [['put', 'mo', 'midR']] },
  // story-04.js:2250：姜鐵兒已經在後院爐邊、把你拉過去；自動規則讓她等開口才從後門走進來
  { when: /姜鐵兒把你拉過去，從水槽裡夾出一樣東西/, scene: 'rest', start: [['put', 'tie', 'midR']] },
  // story-04.js:2272：沈硯傍晚先在客棧遞巡路單、說明，第三句「燈街走到一半」才在燈街；自動規則從第一句就出門（單子裡寫了燈街）
  //   v156：「燈街走到一半」起換到夜裡的市集（桃溪村內），沈硯從人群裡揪出扒手，交給更夫
  { when: /戌時一刻，燈街/, scene: 'f1', auto: false, start: [['go', 'shenyan', ['near', 'player', 0, 21]]], cue: [
    [/燈街走到一半/, [['seq', ['out', ['player', 'shenyan'], { to: 'door', gap: 0.3 }], ['scene', 'market', { 'o:瘦小子': 'R1' }, 1220], ['face', 'o:瘦小子', 'L'], ['in', ['shenyan', 'player'], ['mid', 'midL'], { from: 'L', gap: 0.3 }],
      ['go', 'shenyan', ['near', 'o:瘦小子', -14, 0], { run: true }], ['item', 'shenyan', 'coin', 1.8], ['emote', 'o:瘦小子', '汗']]], 'pre'],
    [/她把人交給趕過來的更夫/, [['seq', ['in', 'o:更夫', 'R2', { from: 'R' }], ['face', 'o:更夫', 'L'], ['out', ['o:瘦小子', 'o:更夫'], { to: 'R', gap: 0.3 }], ['go', 'shenyan', ['near', 'player', 14, 0]], ['face', 'shenyan', 'player']]]],
  ] },
  // story-04.js:2281：柳如煙先在大堂說書，散場後把你拉到後院；自動規則沒讓她在大堂、換到後院時也只換了少掌櫃，她後來才從後門走進來
  { when: /柳如煙說的是《牛郎織女》/, start: [['put', 'ruyan', 'mid']], cue: [[/散場以後，她把你拉到後院/, [['scene', 'rest', { player: 'mid', ruyan: 'midR' }]], 'pre']] },
  // story-04.js:2292：艾山帶你爬上鎮外的小土坡看銀河（v156：換到 art-08 畫的鎮外小土坡，兩個人坐在毯子上）
  { when: /帶你爬上鎮外的小土坡/, scene: 'f1', min: 1290, start: [], cue: [
    [/帶你爬上鎮外的小土坡/, [['seq', ['out', ['aishan', 'player'], { to: 'door', gap: 0.3 }], ['scene', 'knoll', {}], ['in', ['aishan', 'player'], ['rugR', 'rugL'], { from: 'L', gap: 0.4 }], ['kneel', 'aishan'], ['kneel', 'player'], ['face', 'aishan', 'L'], ['face', 'player', 'R']]], 'with'],
    [/他把毯子分你一半，奶茶倒了兩碗/, [['item', 'aishan', 'bowl', 2], ['seq', ['wait', 0.6], ['give', 'aishan', 'player', 'bowl']]]],
  ] },
  // story-04.js:2303：白芷已經把板凳搬到院子裡；自動規則讓她等開口才從後門走進來
  { when: /白芷搬了兩張板凳到院子裡/, scene: 'rest', start: [['put', 'baizhi', 'midR']] },
  // story-04.js:2325：紅綃在客棧說「走，去河邊」，第四句起在河邊跳舞；自動規則整段在大堂
  //   v156：「河邊沒有人」起換到夜裡的碼頭（桃溪村內），兩個人在岸邊跳舞
  { when: /班子來請紅綃跳一折壓軸/, auto: false, start: [['go', 'hongxiao', ['near', 'player', 0, 21]]], cue: [[/河邊沒有人，只有月亮/, [['seq', ['out', ['player', 'hongxiao'], { to: 'door', gap: 0.3 }], ['scene', 'mk_dock', {}, 1290], ['in', ['hongxiao', 'player'], [{ x: 170, y: 156 }, { x: 154, y: 156 }], { from: 'L', gap: 0.3 }], ['face', 'hongxiao', 'L'], ['face', 'player', 'R']]], 'pre'],
    [/一、二、三/, [['loop', 'hongxiao', 'f150_twirl']]], [/又踩到了/, [['loop', 'hongxiao', null], ['jump', 'hongxiao']]], [/她的舞鞋被踩了十一次/, [['loop', 'hongxiao', 'f150_twirl']]]] },
  // story-04.js:2357：莫回經過櫃檯後面的鏡子停了一下才走過來，後來把盒子擺在窗台上一直盯著；自動規則兩個動作都沒演
  { when: /莫回捧著一只小木盒來找你/, cue: [[/他經過櫃檯後面那面鏡子/, [['seq', ['go', 'mohui', 'deskL'], ['emote', 'mohui', '…', 1.2], ['wait', 0.6], ['go', 'mohui', ['near', 'player', 0, 21]]]]], [/他把盒子擺在窗台上/, [['go', 'mohui', { x: 112, y: 52 }], ['go', 'player', { x: 130, y: 56 }, { d: 0.6 }]]]] },
  // story-04.js:2370：鍾晚提著兔子燈在門口等你，整段在門口（銅鈴、蠟燭）；自動規則在大堂讓她走過來
  { when: /鍾晚在門口等你，手裡提著一盞兔子燈/, scene: 'f1', start: [['scene', 'front', { zhongwan: { x: 146, y: 146 } }], ['in', 'player', { x: 170, y: 146 }, { from: 'door' }]] },
  // story-04.js:2391：瑤光在屋頂擺甜品跟你過七夕；屋頂上只放了她，少掌櫃不在（開頭沒寫「你」、少掌櫃也沒台詞）
  { when: /瑤光在客棧屋頂擺了一張小桌/, scene: 'roof', start: [['put', 'player', ['near', 'yaoguang', -16, 0]]] },
  // story-04.js:2401：「你在後院找到了劍無歸」：他早就在石桌邊；自動規則讓他等開口才從後門走進來
  { when: /你在後院找到了劍無歸/, scene: 'rest', start: [['put', 'yan', 'midR']] },
  // story-04.js:2411：隔壁的孩子探頭看了一眼，尖叫一聲跑了；孩子沒有台詞，沒演
  { when: /血手廚魔端來一盤巧果/, extras: { cKid: { skin: '#f4d0ae', hair: '#2a2020', style: ['twinbuns'], acc: '#c84a4a', cloth: '#e8a040', clothS: '#c08030', accent: '#c84a4a', pants: '#5a4a3a' } }, cue: [[/隔壁的孩子探頭看了一眼/, [['seq', ['in', 'cKid', 'inside'], ['emote', 'cKid', '!', 0.8], ['out', 'cKid', { run: true }]]]]] },
  // story-04.js:2421：拾光坐在門口的台階上，小黃狗叼著巧果從門口竄過去、王大娘在後面追；自動規則在大堂，追的人也沒演
  { when: /拾光坐在門口的台階上，身邊擺著兩碗巧果/, scene: 'f1', extras: { cWang: { skin: '#eec8a4', hair: '#4a3a34', style: ['bun'], acc: '#8a6a4a', cloth: '#a05a4a', clothS: '#7a4234', accent: '#e8d8b0', pants: '#4a3a30' } }, start: [['scene', 'front', { shiguang: { x: 150, y: 142 } }], ['in', 'player', { x: 172, y: 142 }, { from: 'door' }]], cue: [[/一隻小黃狗叼著巧果從門口竄了過去/, [['seq', ['in', 'cWang', { x: 130, y: 162 }, { from: 'L', run: true }], ['out', 'cWang', { to: 'R', run: true }]]]]] },
  // story-04.js:2451：墨羽和秋水推開後門看雨，後來衝進雨裡去救人、天快亮才回來；開頭第一句就停了沒讀到後門，兩個人出門、回來也沒演
  { when: /墨羽和秋水同時推開後門/, scene: 'rest', cue: [[/兩個人已經衝進了雨裡/, [['out', ['moyu', 'qiushui'], { gap: 0.2 }]]], [/秋水的船終於靠了岸/, [['in', ['qiushui', 'moyu'], ['midL', 'midR'], { gap: 0.4 }]], 'pre']] },
  // story-04.js:2471：艾山早就在後院烤羊肉；紅綃先是從窗子探頭罵人，第三句才「披著衣裳出來」。自動規則讓兩個人都在開口時從後門走進來
  { when: /艾山在後院烤羊肉，邊烤邊唱/, scene: 'rest', start: [['put', 'aishan', 'R1']], cue: [['@hongxiao', []], [/紅綃披著衣裳出來/, [['in', 'hongxiao', 'midL']]]] },
  // story-04.js:2482：戲班班主上門請紅綃、她一個人坐到很晚、艾山從灶房端羊肉出來、在灶房門口跳舞、隔天去回班主再回來；班主沒有台詞，其他走動自動規則都沒演
  { when: /鎮上來了一個新戲班/, auto: false, extras: { cBanzhu: { skin: '#efc39f', hair: '#2a2228', style: ['scholarcap', 'beard'], acc: '#c8a040', cloth: '#8a3a5a', clothS: '#6a2a44', accent: '#e8c060', pants: '#3a2430' } }, start: [['in', 'cBanzhu', 'mid'], ['seq', ['go', 'hongxiao', 'midL'], ['face', 'hongxiao', 'cBanzhu']]], cue: [[/打烊後，你看見她一個人在大堂坐到很晚/, [['out', 'cBanzhu'], ['seq', ['wait', 0.6], ['go', 'hongxiao', 'L2']], ['seq', ['wait', 1.6], ['put', 'aishan', 'kitchen'], ['go', 'aishan', 'L1']]], 'pre'], [/紅綃就在灶房門口跳/, [['go', 'hongxiao', 'kdoor'], ['go', 'aishan', 'counterEnd']]], [/隔天一早，紅綃去回了班主/, [['seq', ['out', 'hongxiao'], ['wait', 0.6], ['in', 'hongxiao', ['near', 'player', 0, 21]]], ['go', 'aishan', ['near', 'player', 18, 21]]]]] },
  // story.js:86：金鈴早就在廚房對著草魚練片魚；自動規則讓她從原位走過來
  { when: /廚房裡卻傳來急促的咚咚聲/, scene: 'kitchen', start: [['put', 'jinling', 'stove']] },
  // story.js:86：小乞兒蹲在後門口，金鈴端出蝦餃，小乞兒吃完鞠躬跑走；乞兒沒有台詞沒演。後門在廚房後面，改在廚房演（自動規則切到後院，人會從客棧那一側的門走出去）
  { when: /一個穿得破破爛爛的小乞兒蹲在後門口/, scene: 'kitchen', extras: { cBeg: { skin: '#d8a880', hair: '#3a2a22', style: ['short'], acc: '#6a5a4a', cloth: '#8a7a64', clothS: '#6a5a48', accent: '#5a4a3a', pants: '#5a4a38' } }, start: [['in', 'cBeg', { x: 296, y: 152 }, { from: 'kitchen' }], ['put', 'jinling', 'stove']], cue: [[/小乞兒蹲在後門口/, [['go', 'jinling', ['near', 'cBeg', -16, 0], { d: 0.6 }]]], [/小乞兒吃完，對她鞠了個躬才跑走/, [['out', 'cBeg', { to: 'kitchen', run: true }]]]] },
  // story.js:103：沈硯巡完街已經坐在院子石凳上擦鐵尺；自動規則讓她等開口才從後門走進來
  { when: /沈硯坐在院子石凳上擦著鐵尺/, scene: 'rest', start: [['put', 'shenyan', 'midR']] },
  // story.js:103：旁白寫沈硯把腰牌掛在櫃檯上；自動規則沒走過去
  { when: /知縣大人要調我回縣城，升我當捕頭/, cue: [[/沈硯把一塊磨得發亮的腰牌掛在櫃檯上/, [['go', 'shenyan', 'deskR']]]] },
  // story.js:121：柳如煙坐在窗邊寫東西；自動規則讓她從原位走過來。改成先在窗邊，開口時再走過來
  { when: /柳如煙坐在窗邊，在小本子上寫寫畫畫/, start: [['put', 'ruyan', { x: 112, y: 52 }]] },
  // story.js:135：艾山已經蹲在後院火堆旁撒香料；自動規則讓他等開口才從後門走進來
  { when: /艾山蹲在火堆旁邊往烤肉上撒香料/, scene: 'rest', start: [['put', 'aishan', 'R1']] },
  // story.js:154：蘇嵐在屋頂上告白；屋頂上只放了她（答應／婉拒的台詞是選了以後才插進來的，少掌櫃沒被放上屋頂）
  { when: /屋頂上，蘇嵐抱著劍，望著青嵐山的方向/, scene: 'roof', start: [['put', 'player', ['near', 'qing', 16, 0]]] },
  // story.js:221：青苗是從後院老桃樹下冒出來的；自動規則讓她從後門走進來
  { when: /居然冒出了一個綠油油的小傢伙/, scene: 'rest', start: [['show', 'miao', 'tree']] },
  // story.js:231：白墨已經暈倒在客棧門口；自動規則讓他從街上走過來。喝了熱湯以後（「總算撿回一條命」）改在大堂
  { when: /暈倒在客棧門口，人都不省人事了/, scene: 'f1', start: [['scene', 'front', { mo: { x: 146, y: 144 }, player: { x: 172, y: 150 } }]], cue: [[/總算撿回一條命/, [['scene', 'f1', { player: 'desk', mo: 'deskF' }]], 'pre']] },
  // story.js:394：天剛亮，姜鐵兒在後院守著爐子敲了一整夜；自動規則讓她等開口才從後門走進來
  { when: /我只切了一小塊邊角料，就打出這把菜刀/, scene: 'rest', start: [['put', 'tie', 'R1']] },
  // story.js:430：金鈴轉身就走，「走到門口，又回頭看了阿蓮一眼」；自動規則直接走出店門，沒有在門口回頭
  { when: /踢館的隔天清晨，金鈴又出現在客棧門口/, cue: [[/金鈴什麼也沒說，轉身就走/, [['seq', ['go', 'jinling', 'inside'], ['face', 'jinling', 'lian'], ['wait', 0.9], ['out', 'jinling']]]]] },
  // story.js:439：深夜有人拍客棧後門，門一開金鈴跌了進來；自動規則切到後院、讓她從客棧那一側的門走進院子，方向反了。改在廚房演，她從廚房後面跌進來
  { when: /有人用力拍著客棧的後門/, scene: 'kitchen', min: 1380, cue: [[/門一開，金鈴跌了進來/, [['in', 'jinling', { x: 284, y: 156 }, { from: 'kitchen', run: true }]]]] },
  // story.js:465：林家沉冤在縣衙公堂對質，整段不在客棧（v156：換到 art-08 畫的縣衙公堂；阿蓮、金大福跪在堂下，少掌櫃站在旁邊）
  { tag: 'm1_trial', when: /十月初五，縣衙公堂/, scene: 'yamen', min: 600, start: [['put', 'lian', 'kneelL'], ['put', 'qian', 'kneelR'], ['put', 'player', 'sideL'], ['face', 'lian', 'R'], ['face', 'qian', 'L'], ['face', 'player', 'R'], ['kneel', 'lian'], ['kneel', 'qian']],
    cue: [
      ['@qian', [['face', 'qian', 'lian']]],
      [/知縣不耐煩地揮了揮手/, [['quake', 0.3, 0.6], ['stand', 'qian'], ['seq', ['wait', 0.8], ['out', 'qian', { to: 'R' }]]]],
      ['@lian', [['stand', 'lian'], ['go', 'lian', ['near', 'player', 18, 2]], ['face', 'lian', 'player'], ['face', 'player', 'lian']]],
    ] },
  // —— v156（2026-12-19 使用者要求「所有劇情如果需要的背景，都請一並繪製」）：原本在大堂或後院演的外面場景，換到 art-08 v156place 畫的地方 ——
  // story-01.js sg_cellar：叔父寄來鑰匙，打開地窖的石門。信在櫃檯讀，「石門後面」那一句起換到仙脈井（從石階走下來）
  { tag: 'sg_cellar', scene: 'f1', cue: [
    [/石門後面沒有酒，也沒有醬缸/, [['seq', ['out', 'player', { to: 'door' }], ['scene', 'xian_well', { player: 'stairs' }], ['go', 'player', 'wellL'], ['face', 'player', 'R']]], 'pre'],
    [/腳底能感覺到/, [['quake', 0.3, 1.2]]],
    [/你往後退了一步/, [['glow', 'player', '#80f0e0', 2], ['go', 'player', { x: 100, y: 160 }]]],
    [/井邊的石龕裡/, [['seq', ['go', 'player', 'niche'], ['wait', 0.4], ['item', 'player', 'book', 3]]]],
    [/它本身就是井蓋/, [['face', 'player', 'R']]],
  ] },
  // 七夕：墨羽帶你上後山，林間空地滿地螢火（夜裡）
  { when: /帶你上了後山/, scene: 'f1', min: 1260, start: [], cue: [
    [/帶你上了後山/, [['seq', ['out', ['player', 'moyu'], { to: 'door', gap: 0.3 }], ['scene', 'glade', {}], ['in', ['moyu', 'player'], [{ x: 172, y: 160 }, { x: 150, y: 162 }], { from: 'L', gap: 0.4 }], ['item', 'player', 'lamp', 2]]], 'with'],
    [/你們坐了很久/, [['kneel', 'moyu'], ['kneel', 'player']]],
    [/把你的手握住了/, [['go', 'moyu', ['near', 'player', 14, 0]]]],
  ] },
  // 七夕、表白、教撒網：秋水的小船在溪中央（夜裡；表白答應以後換你撐船）
  { when: /秋水把船撐到溪中央/, scene: 'creek_boat', min: 1290, start: [['put', 'qiushui', 'stern'], ['put', 'player', 'mid'], ['face', 'qiushui', 'R'], ['face', 'player', 'L']],
    cue: [[/她把船槳遞給你/, [['give', 'qiushui', 'player', 'pole']]], [/甩了一竿/, [['item', 'player', 'pole', 2]]], [/釣上來一隻破草鞋/, [['emote', 'player', '…']]]] },
  { when: /秋水沒有搶回船槳/, scene: 'creek_boat', min: 1290, start: [['put', 'player', 'stern'], ['put', 'qiushui', 'bow'], ['face', 'player', 'R'], ['face', 'qiushui', 'L'], ['item', 'player', 'pole', 2]],
    cue: [[/只是坐在船頭/, [['kneel', 'qiushui']]]] },
  { when: /秋水帶你到桃溪邊試了一網/, scene: 'creek_boat', start: [['put', 'qiushui', 'stern'], ['put', 'player', 'mid'], ['face', 'qiushui', 'R'], ['face', 'player', 'L']],
    cue: [[/秋水帶你到桃溪邊試了一網/, [['item', 'player', 'bundle', 1.6], ['seq', ['wait', 1.4], ['item', 'player', 'fruit', 2]]]]] },
  // battle-08 節慶：重陽上山登高到青崖觀（白天），老道士拿悟道丹出來；元宵燈謎在白天的市集
  { tag: 'exp56_climb', scene: 'qingya', min: 630, start: [['put', 'o:老道士', 'gate'], ['face', 'o:老道士', 'L'], ['in', 'player', { x: 150, y: 160 }, { from: 'L' }]],
    cue: [[/觀裡的老道士看你們身上帶著兵器/, [['go', 'o:老道士', ['near', 'player', 26, 0]], ['face', 'player', 'o:老道士']]], [/轉身從丹房拿了一顆丹藥出來/, [['seq', ['go', 'o:老道士', 'gate'], ['wait', 0.6], ['go', 'o:老道士', ['near', 'player', 22, 0]], ['give', 'o:老道士', 'player', 'herb']]]]] },
  { tag: 'exp56_lantern', scene: 'market', min: 600 },
  // cookbook.js 上巳的青團：孩子們從河邊把艾草摘回客棧，阿蓮在大堂說話；自動規則看到「河邊」以為在外面
  { tag: 'fest_rcp_qingtuan', scene: 'f1' },
  // story-02.js:87 蘇嵐《木劍》：回山門還木劍。前兩句在客棧（原本走出店門以後在空大堂講完），「三罈酒」那一句起換到 art-08 畫的山門石階
  { when: /蘇嵐在山門外站了很久/, scene: 'f1', cue: [
    [/三罈酒用紅繩紮好了/, [['seq', ['out', ['qing', 'player'], { to: 'door', gap: 0.3 }], ['scene', 'shanmen', {}, 600], ['in', ['qing', 'player'], [{ x: 160, y: 156 }, { x: 124, y: 162 }], { from: 'L', gap: 0.4 }], ['face', 'qing', 'R'],
      ['wait', 1.2], ['go', 'qing', 'step'], ['kneel', 'qing'], ['item', 'qing', 'wine', 1.6], ['item', 'qing', 'blade', 1.4], ['stand', 'qing'], ['go', 'qing', { x: 150, y: 160 }], ['face', 'qing', 'player']]], 'pre'],
  ] },
  // story-02.js:161 莫回《鏡匣》：「當舖的夥計」那一句起換到 art-08 畫的當舖（原本走出店門以後在空大堂講完）
  { when: /當舖的夥計捧出一只舊鏡匣/, scene: 'f1', cue: [
    [/當舖的夥計捧出一只舊鏡匣/, [['seq', ['out', ['mohui', 'player'], { to: 'door', gap: 0.3 }], ['scene', 'pawnshop', { mohui: 'window', player: 'wait' }, 660], ['face', 'mohui', 'L'], ['wait', 0.6], ['face', 'mohui', 'R'], ['item', 'mohui', 'token', 3], ['tremble', 'mohui', 1.6]]], 'pre'],
  ] },
  // 雲來續約（主線結局 sx_ren）：臘月初九一早在 art-08 畫的溪邊界碑刻字；「今晚大堂裡」那一句回到大堂
  { when: /你拿著菜刀在溪邊界碑的第四面/, scene: 'stele', min: 480, start: [['put', 'player', 'face'], ['put', 'wei', { x: 108, y: 160 }], ['put', 'yin', { x: 210, y: 160 }], ['face', 'player', 'R'], ['face', 'wei', 'R'], ['face', 'yin', 'L'], ['item', 'player', 'blade', 3]],
    cue: [[/今晚大堂裡，穿白衣的和穿紅衣的/, [['scene', 'f1', { wei: ['seat', 0], yin: ['seatR', 0], player: 'mid' }]], 'pre']] },
  // story.js:492：捕快大步走進客棧把告示拍在櫃檯上；沈硯在這段一開始就加入了，自動規則把她當成住客，讓她從原位走過來
  { when: /一名佩刀的捕快大步走進客棧/, cue: [[/一名佩刀的捕快大步走進客棧/, [['seq', ['put', 'shenyan', 'outside'], ['go', 'shenyan', 'deskF']]]]] },
  // story.js:502：沈硯揹著玄塵回到客棧；自動規則讓沈硯從原位走過來（「回到客棧」不算進門），玄塵另外才走進來
  { when: /沈硯揹著一個人回到客棧/, cue: [[/沈硯揹著一個人回到客棧/, [['seq', ['put', 'shenyan', 'outside'], ['go', 'shenyan', 'deskF']], ['seq', ['put', 'xuan', 'outside'], ['go', 'xuan', ['near', 'player', 18, 21]], { d: 0.25 }]]]] },
  // story.js:512：胡九娘斜靠在門邊，最後轉身上樓前望著門口的舊匾額；自動規則讓她從原位走過來，上樓也沒演（「往樓上走」沒對到）
  { when: /一位美艷的女子斜靠在門邊/, min: 1200, start: [['put', 'jiu', 'inside'], ['face', 'jiu', 'R']], cue: [[/她轉身往樓上走/, [['seq', ['face', 'jiu', 'L'], ['wait', 1.2], ['out', 'jiu', { to: 'stairs' }]]]]] },
  // story.js:524：胡九娘把你叫到屋頂上；開頭第一句「九月初五，月圓之夜。」就停了，沒讀到屋頂
  { when: /胡九娘把你叫到屋頂上/, scene: 'roof', min: 1260 },
  // story.js s3_start（v156 起打烊後回想）：少掌櫃看著角落那張沒收的桌子；回想下午那一段畫面褪色、大堂坐滿客人，柳如煙在大堂中間說書，
  //   茶客打瞌睡；回到現在：客人都走了，柳如煙還在原地，少掌櫃走過去
  { tag: 's3_start', scene: 'f1', when: /一位搖著摺扇的女子自顧自在大堂支好桌子/, start: [['go', 'player', 'midL']],
    cue: [
      [/一位搖著摺扇的女子自顧自在大堂支好桌子/, [['cut', ['memory', 900], ['put', 'player', 'deskR'], ['put', 'ruyan', 'mid'], ['guests', 8]]], 'pre'],
      [/底下茶客一個接一個打起哈欠/, [['guests', 'zz', 2.6]]],
      [/客人都走了，那位說書的女子卻沒走/, [['cut', ['memory', 0], ['guests', 0], ['put', 'ruyan', 'mid'], ['put', 'player', 'deskR']]], 'pre'],
      [/就招手/, [['go', 'player', ['near', 'ruyan', -16, 0]]], 'with'],
      ['@ruyan', [['face', 'ruyan', 'player']]],
    ] },
  // story.js:581：選「去吧」：旁白寫白墨背起書箱出發了，自動規則沒對到「出發了」，他沒走；選「明年再考」：他在門口貼對聯，也沒走過去
  { when: /城裡貼出了秋闈的告示/, cue: [[/^白墨背起書箱出發了。$/, [['out', 'mo']]], [/白墨在門口貼了一副新對聯/, [['go', 'mo', 'inside']]]] },
  // story.js:657：蘇嵐一個人坐在後院石階上；自動規則讓她等開口才從後門走進來。選第三個答案時旁白寫她「起身回房了」，也沒對到
  { when: /蘇嵐一個人坐在後院的石階上/, scene: 'rest', start: [['put', 'qing', 'R1']], cue: [[/蘇嵐把小冊子塞回懷裡，起身回房了/, [['out', 'qing']]]] },
  // —— 三、夥伴加入、傳說訪客、住客、客人事件、對手、鐘晚、心意的其他檔案 ——
  // banquet.js:152：旁白寫客人開門前就等在門口；自動規則讓主人家等到開口才從街上走過來
  { when: /一位客人在開門前就等在門口/, start: [['call', () => {
      const p = typeof Play140 !== 'undefined' && Play140.P.cur;
      const l = p && (p.lines || []).find((x) => Array.isArray(x) && x[0] && typeof x[0] === 'object' && x[0].look);
      if (!l) return [];
      const id = 'o:' + l[0].name;
      Stage140.look(id, l[0].look);
      return [['put', id, { x: 140, y: 144 }], ['face', id, 'R']];
    }]] },
  // bellkeeper.js:43：羈絆三：她把銅鈴掛在門上、說「客官裡面請」；自動規則讓她站在少掌櫃旁邊，第一位客人也沒有走進來
  { when: /一早，客棧大門上多了一枚小小的銅鈴/, cue: [['@zhongwan', [['go', 'zhongwan', 'inside']]], [/門開了，第一位客人走進來/, [['in', 'd_guest', ['near', 'zhongwan', 22, -6]]]]] },
  // bellkeeper.js:53、story-05.js:401：心意：旁白寫她站在門口碰銅鈴；自動規則讓她從街的左邊走過來（下雪和不下雪兩個版本）
  { when: /鍾晚站在門口，伸手輕輕碰了一下那枚銅鈴/, start: [['put', 'zhongwan', { x: 142, y: 143 }], ['face', 'zhongwan', 'R']] },
  // bellkeeper.js:99：傳說訪客上門：旁白寫她「住了下來」；自動規則演完讓她走出店門。改成上樓回房。不收留的那一版也是住客，說話時從樓上下來、說完回樓上
  { when: /腰掛小銅鈴的女子踮著腳走進大堂|這裡很好。可是我在雲階上巡夜的時候往下看/, cue: [[/^這裡很好。可是我在雲階上巡夜的時候往下看/, [['in', 'zhongwan', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'zhongwan', { to: 'stairs' }]] },
  // bellkeeper.js:104：傳說訪客加入：她已經住了幾天，自動規則讓她從店門外走進來；改成從樓上下來
  { when: /這幾天，我看了好多次打烊。每一次，大家都說「明天見」/, cue: [['@zhongwan', [['in', 'zhongwan', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // data.js:651：開場：叔父本來就在店裡跟你說話；自動規則讓他從門外走進來
  { when: /桃溪鎮口有間老客棧，叫「雲來客棧」。你在這裡長大/, start: [['put', 'uncle', 'deskF'], ['face', 'uncle', 'player']] },
  // data.js:677：白墨倒在客棧門口；自動規則讓他從店門走出來
  { when: /一個面黃肌瘦的書生倒在客棧門口/, start: [['put', 'mo', { x: 140, y: 146 }]] },
  // data.js:685：青苗是從後院桃樹底下冒出來的；自動規則讓她從後門走進來
  { when: /後院那棵老桃樹下，冒出了一個綠油油的小傢伙/, cue: [['@miao', [['show', 'miao', 'tree']]]] },
  // data.js:700：旁白寫她靠在門邊；自動規則等她開口才從門外一路走到少掌櫃旁邊。改成旁白那一句就站到門內
  { when: /一位美艷的女子靠在門邊/, cue: [[/一位美艷的女子靠在門邊/, [['in', 'jiu', 'inside']]]] },
  // data.js:747：蘇嵐羈絆二：師兄找上門、喝完茶回山；師兄不是說話的人，自動規則完全沒讓他出現
  { when: /一名穿著青衣的劍客找上門來/, extras: { d_shixiong: { skin: '#f2cca8', hair: '#1a1a22', style: ['topknot'], cloth: '#4a8a78', clothS: '#33665a', accent: '#d8ece4', pants: '#2c3c38' } }, cue: [[/一名穿著青衣的劍客找上門來/, [['in', 'd_shixiong', ['near', 'player', -18, 18]]]], [/他低頭喝完那碗茶，站起來/, [['seq', ['item', 'd_shixiong', 'cup', 1.4], ['go', 'd_shixiong', 'kdoor']]]],
    // 2026-12-22：接著到後院教劍，教完從後門悄悄離開（蘇嵐背對著後門練劍，回頭才發現人不見了）
    [/^後院裡，師兄拔出劍/, [['scene', 'rest', { d_shixiong: { x: 172, y: 122 }, qing: { x: 112, y: 128 }, player: { x: 80, y: 122 } }, 1290], ['face', 'd_shixiong', 'L'], ['face', ['qing', 'player'], 'R']], 'pre'],
    [/^後院裡，師兄拔出劍/, [['practice', 'd_shixiong', 'sword', 6.4]], 'with'],
    [/他收了劍，退到旁邊/, [['go', 'd_shixiong', { x: 216, y: 118 }], ['seq', ['wait', 0.9], ['face', 'd_shixiong', 'L']]]],
    [/蘇嵐拔出劍，照著練了一遍/, [['seq', ['go', 'qing', { x: 164, y: 126 }], ['face', 'qing', 'R'], ['practice', 'qing', 'sword', 3.2], ['go', 'd_shixiong', ['near', 'qing', 20, -2]], ['face', 'd_shixiong', 'L']]]],
    [/就這樣練了一遍又一遍/, [['seq', ['go', 'd_shixiong', { x: 216, y: 118 }], ['face', 'd_shixiong', 'L'], ['practice', 'qing', 'sword', 6.4], ['slash', 'qing', 2]]], 'with'],
    [/^師兄點了點頭/, [['nod', 'd_shixiong']]],
    [/^成了！/, [['face', 'qing', 'player'], ['jump', 'qing']], 'with'],
    [/後門開著，師兄已經走了/, [['seq', ['cut', ['hide', 'd_shixiong']], ['face', 'qing', 'L'], ['emote', 'qing', '…', 1.8]]]]] },
  // story-11 的 v185：隔天早上櫃檯上的桂花糖
  { tag: 'qing_bro_sugar', when: /蘇嵐在櫃檯上找到一個小紙包/, start: [['put', 'qing', 'deskF'], ['put', 'player', ['near', 'qing', 20, 2]]], cue: [[/蘇嵐在櫃檯上找到一個小紙包/, [['item', 'qing', 'bundle', 2.6]], 'with'], [/蘇嵐把紙包拆開/, [['item', 'qing', 'paper', 2.4]], 'with'], [/也遞給你一顆/, [['give', 'qing', 'player', 'bundle']], 'with']] },
  // data.js:753：蘇嵐羈絆三：旁白寫她坐在大門裡面守門；自動規則讓她站在少掌櫃旁邊
  { when: /蘇嵐搬了一張板凳坐在大門裡面/, cue: [[/蘇嵐搬了一張板凳坐在大門裡面/, [['go', 'qing', 'inside']]]] },
  // data.js:783：青苗羈絆三在後院（自動規則有切過去），可是她是桃樹精，應該在樹下；自動規則讓她從後門走進來
  { when: /後院的老桃樹，一夜之間開滿了花/, start: [['put', 'miao', 'tree']] },
  // data.js:819、story-05.js:53、story-05.js:61：姜鐵兒已經在後院敲鐵胚；自動規則讓她從後門走進來（三個版本開頭同一句）
  { when: /姜鐵兒架起了小火爐，正在敲打一塊鐵胚/, start: [['put', 'tie', 'midR'], ['face', 'tie', 'L']] },
  // errands.js:172：雷九站在「前院」、兩人在前院比拳；自動規則沒認出「前院」，在大堂演，雷九還從門外走進來
  { tag: 'er_shan_bout', when: /客棧前院站著一個獨臂的漢子/, scene: 'front', start: [['put', 'leijiu', 'R1'], ['face', 'leijiu', 'L']], cue: [['@shan', [['in', 'shan', 'midR', { from: 'door' }], ['face', 'leijiu', 'shan']]]] },
  // errands.js:188：青苗本來就趴在田埂上；自動規則讓她從籬笆門走進來
  { tag: 'er_miao_start', when: /青苗趴在田埂上，頭頂那片嫩葉軟軟地垂著/, start: [['put', 'miao', 'midR']] },
  // errands.js:199：青苗本來就蹲在田邊；自動規則讓她從籬笆門走進來
  { tag: 'er_miao_soil', when: /青苗蹲在田邊，把手掌貼在土上/, start: [['put', 'miao', 'midR']] },
  // errands.js:208：青苗站在田中央開花；開頭那句只寫「田園裡飄來花香」（第二句才寫田中央），自動規則沒切到田地
  { tag: 'er_miao_bloom', when: /田園裡飄來一陣花香/, scene: 'farm', start: [['put', 'miao', 'field'], ['put', 'player', 'midL']] },
  // errands.js:217：金鈴一個人坐在後院；自動規則讓她從後門走進來
  { tag: 'er_jl_start', when: /公堂對質的隔天，金鈴一個人坐在後院/, start: [['put', 'jinling', 'midR']] },
  // errands.js:228：金鈴在灶前站了很久；自動規則讓她等開口才從原位走進廚房
  { tag: 'er_jl_feast', when: /金鈴在灶前站了很久，最後只做了一碗陽春麵/, start: [['go', 'jinling', { x: 282, y: 140 }]] },
  // errands.js:233：旁白寫金鈴一道一道上菜，自動規則要等她開口才從後門出來；改成上菜那一句就端著菜出來
  { tag: 'er_jl_feast', when: /後院的槐樹下擺了一張空桌，桌邊多放了一副碗筷/, cue: [[/金鈴一道一道地上菜/, [['in', 'jinling', 'midR']]]] },
  // errands.js:256：牛大娘本來就站在門口看招牌；自動規則讓她從街上走來。阿牛是「衝出去」，改成從店門跑出來
  { tag: 'er_an_mom', when: /一個挎著竹籃的老婦人站在客棧門口，仰頭看著招牌/, start: [['put', 'niumom', 'midL'], ['put', 'player', 'midR'], ['face', 'niumom', 'R']], cue: [['@aniu', [['in', 'aniu', ['near', 'niumom', 14, 6], { from: 'door', run: true }]]]] },
  // errands.js:280：天還沒亮被叫醒，接著看的是門口石階上的老參、遠處山坡；自動規則一直在大堂演
  { tag: 'er_my_wolfback', when: /天還沒亮，墨羽就把你搖醒了/, min: 320, cue: [[/客棧門口的石階上，整整齊齊地放著一支千年老參/, [['scene', 'front', { player: 'mid', moyu: 'midR' }]], 'pre']] },
  // errands.js:317：白衣客本來就坐在角落；自動規則讓他從門外走進來
  { tag: 'er_lh_start', when: /客人散去之後，角落裡還坐著一位白衣客/, start: [['put', 'wanderer', ['seat', 0]]], cue: [[/角落裡還坐著一位白衣客/, [['go', 'player', ['near', 'wanderer', -16, 6]]]]] },
  // errands.js:326：白衣客又坐在那個角落，你把碎片放到他面前；自動規則讓他從門外走進來
  { tag: 'er_lh_door', when: /一早，白衣客又坐在那個角落/, start: [['put', 'wanderer', ['seat', 0]]], cue: [[/一早，白衣客又坐在那個角落/, [['go', 'player', ['near', 'wanderer', -16, 6]]]]] },
  // folk.js:139：白芷羈絆一：她深夜在後院碾藥；自動規則讓她從後門走進來
  { when: /白芷坐在藥碾子前，一下一下地碾著藥草/, start: [['put', 'baizhi', 'midR'], ['face', 'baizhi', 'L']] },
  // folk.js:158：墨羽羈絆一：他蹲在後門的泥地上看腳印；自動規則讓他從後門走進來站到院子中間
  { when: /墨羽蹲在客棧後門的泥地上/, start: [['put', 'moyu', { x: 50, y: 76 }], ['go', 'player', { x: 70, y: 82 }]] },
  // folk.js:165：墨羽羈絆二：泥殼雞埋在炭火裡烤，「滿院子都是香氣」；自動規則在大堂演
  { when: /墨羽用荷葉把整隻雞包起來/, scene: 'rest', start: [['put', 'moyu', 'midR']] },
  // folk.js:168：墨羽羈絆三：他把白羽長箭掛在客棧門楣上；自動規則在大堂演
  { when: /一年裡最好的那支箭，要掛在家門口/, scene: 'front', start: [['put', 'moyu', 'midL'], ['put', 'player', 'midR']], cue: [[/白羽長箭穩穩地掛在雲來客棧的門楣上/, [['go', 'moyu', 'door']]]] },
  // folk.js:174：阿牛羈絆一：旁白寫他蹲在櫃檯邊；自動規則讓他等開口才從原位走過來
  { when: /阿牛一個人蹲在櫃檯邊，對著一張紙皺眉頭/, start: [['go', 'aniu', 'deskL']] },
  // folk.js:180：阿牛羈絆二：後院扳手腕（自動規則有切到後院），可是阿牛要到第四句才從後門走進來，扳手腕那句他不在
  { when: /後院裡，鐵山和阿牛扳起了手腕/, start: [['put', 'aniu', 'midR']] },
  // folk.js:185、story-05.js:308：阿牛的娘提著雞蛋走進客棧；她沒有台詞，自動規則沒讓她出現
  { when: /一位瘦小的婦人提著一籃雞蛋，怯生生地走進客棧|牛大娘又提著一籃雞蛋，走進了客棧/, cue: [[/提著一籃雞蛋/, [['in', 'niumom', ['near', 'player', -20, 18], { slow: true }]]], ['@aniu', [['go', 'aniu', ['near', 'niumom', 16, 2], { run: true }]]]] },
  // folk.js:211：墨羽心意：他坐在後院削箭（自動規則有切到後院）；自動規則讓他從後門走進來
  { when: /月光下，墨羽坐在後院，削著一支新的箭/, start: [['put', 'moyu', 'midR']] },
  // folk.js bz_start（v156 起打烊後回想）：少掌櫃在擦桌子；回想中午那一段畫面褪色、大堂坐滿吃飯的客人（Stage140 的 memory、guests），
  //   商人栽倒在桌上、角落裡的白芷站起來趕到桌邊；回到現在：客人和商人都不見了，白芷還坐在角落，走過來說話
  { tag: 'bz_start', scene: 'f1', when: /一位住店的商人吃著吃著，忽然臉色發青/, extras: { d_merchant: { skin: '#f0c8a0', hair: '#2a2220', style: ['hat'], cloth: '#6a5a8a', clothS: '#4e4268', accent: '#c8a050', pants: '#3a3040' } }, start: [['go', 'player', ['seat', 2]]],
    cue: [
      [/中午客人最多的時候/, [['cut', ['memory', 720], ['put', 'player', 'deskR'], ['put', 'd_merchant', ['seat', 1]], ['put', 'baizhi', ['seatR', 0]], ['guests', 7]]], 'pre'],
      [/一頭栽倒在桌上/, [['droop', 'd_merchant', 5], ['guests', '!', 1.6]]],
      [/客、客官！您怎麼了/, [['go', 'lian', ['near', 'd_merchant', 14, 10], { run: true }]]],
      [/角落裡一位背著藥箱的女子立刻站了起來/, [['go', 'baizhi', ['near', 'd_merchant', -14, 10], { run: true }]]],
      ['@baizhi', [['face', 'baizhi', 'd_merchant']]],
      [/大堂裡響起一片喝采/, [['guests', 'cheer']]],
      [/客人都散了，那位背藥箱的女子還坐在角落裡/, [['cut', ['memory', 0], ['guests', 0], ['hide', 'd_merchant'], ['put', 'baizhi', ['seatR', 0]], ['put', 'lian', 'home'], ['put', 'player', ['seat', 2]]]], 'pre'],
      [/擦完桌子，她才走了過來/, [['go', 'baizhi', ['near', 'player', 16, 0]]], 'with'],
      ['@player', [['face', 'player', 'baizhi']]],
    ] },
  // folk.js:254：焦急的大娘跑進客棧求救；她的話整句用「」框起來，自動規則沒讓她出現
  { tag: 'my_rumor', when: /一個滿臉焦急的大娘跑進客棧/, extras: { d_aunt: { skin: '#e8bc94', hair: '#3a2e28', style: ['bun'], cloth: '#8a6a52', clothS: '#6a4e3c', accent: '#c07a4a', pants: '#4a3a2c' } }, cue: [[/一個滿臉焦急的大娘跑進客棧/, [['in', 'd_aunt', ['near', 'player', 0, 20], { run: true }]]]] },
  // folk.js:287：旁白寫老婆婆拄著拐杖慢慢走進客棧；自動規則用一般速度走
  { tag: 'sp_meet', when: /一位滿頭銀髮的老婆婆拄著拐杖，慢慢走進客棧/, cue: [[/慢慢走進客棧/, [['in', 'sunpo', ['near', 'player', 0, 20], { slow: true }]]]] },
  // hearts.js:71、hearts.js:74：跟天璇比完菜的結果：她本來就在場，自動規則讓她從門外走進來；「化作一道星光回到了天上」卻是走出店門
  { when: /天璇化作一道星光回到了天上|五天後的早上，天璇會再來一次/, start: [['call', () => {
      if (typeof TIANXUAN === 'undefined') return [];
      Stage140.look('o:' + TIANXUAN.name, TIANXUAN.look);
      return [['put', 'o:' + TIANXUAN.name, ['near', 'player', 24, 18]]];
    }]], cue: [[/天璇化作一道星光回到了天上/, [['fade', 'o:天璇']]]] },
  // hearts.js:102、story-06.js:1088：劍無歸在後院泡茶（自動規則有切到後院）；自動規則讓他從後門走進來
  { when: /劍無歸在後院泡了一壺茶/, start: [['put', 'yan', 'midR']] },
  // hearts.js:138：劍無歸一個人坐在石桌前等人；自動規則讓他從後門走進來
  { tag: 'h_yan_start', when: /劍無歸一個人坐在石桌前，桌上擺著兩隻茶杯/, start: [['put', 'yan', 'midR']] },
  // hearts.js:142：茶在後院泡，劍無歸推開後門出來、愣在門口；開頭那句沒寫地方，自動規則在大堂演，他還從店門走進來
  { tag: 'h_yan_tea', when: /茶香飄出後院的時候，劍無歸正好推門出來/, scene: 'rest', cue: [[/劍無歸正好推門出來/, [['seq', ['in', 'yan', { x: 46, y: 76 }], ['emote', 'yan', '!', 1.6]]]]] },
  // legends.js:510：劍無歸羈絆二：他在後院練劍（自動規則有切到後院）；自動規則讓他從後門走進來
  { when: /深夜，後院傳來劍劃過空氣的聲音/, start: [['put', 'yan', 'midR']] },
  // legends.js:515：謝夫羈絆二：他僵在灶台前不動（自動規則有切到廚房）；自動規則要等他第五句開口才從原位走進廚房
  { when: /整個機關人僵在灶台前面一動也不動/, start: [['go', 'xiefu', { x: 282, y: 140 }]] },
  // legends.js:518 + story-08.js:59：呂布羈絆一接的那段：他把木樁扛回後院、在後院說話；自動規則一直在大堂演
  { when: /呂布把擂台邊的木樁一根一根扛回後院/, cue: [[/呂布把擂台邊的木樁一根一根扛回後院/, [['scene', 'rest', { lubu: 'midR', player: 'mid' }]], 'pre']] },
  // legends.js:520：呂布羈絆三：惡霸帶打手衝進來、被打到門外；他們沒有台詞，自動規則沒讓他們出現
  { when: /一個鬧事的惡霸帶著二十個打手衝進客棧/, extras: { d_bully: { skin: '#d8a47c', hair: '#1a1410', style: ['beard'], cloth: '#7a2a24', clothS: '#561c18', accent: '#c8a040', pants: '#2a2020' }, d_thug1: { skin: '#d8a47c', hair: '#1a1410', style: ['bandana'], cloth: '#5a4a3a', clothS: '#3e3228', accent: '#8a2a20', pants: '#2a2420' }, d_thug2: { skin: '#e0b088', hair: '#221a14', style: ['bandana'], cloth: '#4e4434', clothS: '#363024', accent: '#8a2a20', pants: '#2a2420' }, d_thug3: { skin: '#d09a70', hair: '#1a1410', style: ['topknot'], cloth: '#5a4a3a', clothS: '#3e3228', accent: '#8a2a20', pants: '#2a2420' } }, cue: [[/一個鬧事的惡霸帶著二十個打手衝進客棧/, [['in', ['d_bully', 'd_thug1', 'd_thug2', 'd_thug3'], [{ x: 70, y: 160 }, { x: 58, y: 150 }, { x: 56, y: 168 }, { x: 44, y: 158 }], { run: true, gap: 0.2 }]]], [/二十個打手整整齊齊地躺在門外/, [['seq', ['go', 'lubu', ['near', 'd_bully', 14, 0], { run: true }], ['out', ['d_bully', 'd_thug1', 'd_thug2', 'd_thug3'], { run: true, gap: 0.1 }]]]]] },
  // legends.js:524：瑤光羈絆二：她坐在後院看星星（自動規則有切到後院）；自動規則讓她從後門走進來
  { when: /夜裡，瑤光坐在後院，抬頭看著北斗七星/, start: [['put', 'yaoguang', 'midR']] },
  // legends.js:570（謝夫上門、不收留）：旁白寫謝夫「住了下來」；自動規則演完讓他走出店門，改成上樓回房。不收留那一版他也還住著，從樓上下來、說完回樓上
  { when: /客棧門口站著一個渾身銅綠的「人」|謝夫查驗過廚房了……灶台數量不足/, cue: [[/^謝夫查驗過廚房了……灶台數量不足/, [['in', 'xiefu', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'xiefu', { to: 'stairs' }]] },
  // legends.js:570（謝夫加入）：謝夫這幾天一直在檢查廚房；自動規則讓他從店門外走進來，改成從廚房後面出來
  { when: /這間客棧的廚房……有三座灶台、兩層蒸籠/, cue: [['@xiefu', [['in', 'xiefu', ['near', 'player', 0, 20], { from: 'kitchen' }]]]] },
  // legends.js:570（劍無歸上門、不收留）：劍無歸要了一間上房住下；自動規則演完讓他走出店門，改成上樓。不收留那一版從樓上下來、說完回樓上
  { when: /一位白髮白衣的劍客走進客棧，要了一壺茶、一間上房|這裡的茶不錯，人也不錯，只是還少了點撐得住江湖風浪的氣勢/, cue: [[/^這裡的茶不錯，人也不錯/, [['in', 'yan', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'yan', { to: 'stairs' }]] },
  // legends.js:570（劍無歸加入）：他已經住了幾天；自動規則讓他從店門外走進來，改成從樓上下來
  { when: /這幾天，我看著你們開店、打烊，從早到晚吵吵鬧鬧的/, cue: [['@yan', [['in', 'yan', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // legends.js:570（瑤光上門、不收留）：瑤光「住了下來」；自動規則演完讓她走出店門，改成上樓。不收留那一版從樓上下來、說完回樓上
  { when: /一個穿著星光般衣裳的少女推開客棧大門|這裡很溫暖，可是……還不夠亮/, cue: [[/^這裡很溫暖，可是……還不夠亮/, [['in', 'yaoguang', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'yaoguang', { to: 'stairs' }]] },
  // legends.js:570（瑤光加入）：她已經住了幾天；自動規則讓她從店門外走進來，改成從樓上下來
  { when: /我在天上看了好久。人間最吵、也最亮的那個光點/, cue: [['@yaoguang', [['in', 'yaoguang', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // legends.js:570（呂布上門、不收留）：呂布撞開大門「站在門口」，自動規則等他開口才走到少掌櫃旁邊；他「住了下來」，演完卻走出店門。不收留那一版從樓上下來、說完回樓上
  { when: /客棧大門差點被整扇撞飛|這間店……太小了！連赤兔轉個身都嫌擠/, cue: [[/客棧大門差點被整扇撞飛/, [['in', 'lubu', 'inside', { run: true }]]], [/^這間店……太小了！連赤兔轉個身都嫌擠/, [['in', 'lubu', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'lubu', { to: 'stairs' }]] },
  // legends.js:570（呂布加入）：他已經住了幾天；自動規則讓他從店門外走進來，改成從樓上下來
  { when: /天下名樓！好！好一個天下名樓/, cue: [['@lubu', [['in', 'lubu', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // rivals.js:57：甜姑羈絆二：她一個人坐在灶前（自動規則有切到廚房）；自動規則要等她開口才從原位走進廚房
  { when: /深夜，甜姑一個人坐在灶前，抱著那口舊銅鍋發呆/, start: [['go', 'tiangu', { x: 282, y: 140 }]] },
  // rivals.js:61：海老大羈絆一：天還沒亮把你叫起來、一起去河邊抓魚烤魚；自動規則一直在大堂演。沒有河灘的場景，借後院的溪邊演
  { when: /天還沒亮，房門就被敲得震天響/, min: 270, cue: [[/那天早上，你們抓了滿滿一簍魚/, [['scene', 'rest', { hailao: 'midR', player: 'mid' }]], 'pre']] },
  // rivals.js:94：甜姑提著銅鍋站在客棧門口；自動規則讓她從街上走過來
  { when: /夜裡，甜姑提著一口還冒著熱氣的銅鍋，笑吟吟站在客棧門口/, start: [['put', 'tiangu', { x: 140, y: 144 }], ['face', 'tiangu', 'R']] },
  // roster.js:149：紅綃羈絆一：她在大堂中間跳舞；自動規則讓她等開口才從座位走過來
  { when: /紅綃一個人在空蕩蕩的大堂裡跳舞/, start: [['go', 'hongxiao', 'mid']] },
  // roster.js:153：紅綃羈絆三：戲班老闆找上門、掃興地走了；他沒有台詞，自動規則沒讓他出現
  { when: /一位穿綢緞的戲班老闆找上門/, extras: { d_troupe: { skin: '#f0c8a4', hair: '#2a2020', style: ['hat', 'beard'], cloth: '#b88a3a', clothS: '#8e6a2a', accent: '#6a2a3a', pants: '#3a2a28' } }, cue: [[/一位穿綢緞的戲班老闆找上門/, [['in', 'd_troupe', ['near', 'player', -18, 18]]]], [/老闆一臉掃興地走了/, [['out', 'd_troupe']]]] },
  // roster.js:157：陸小七羈絆一：他蹲在後門口疊銅板；自動規則讓他從後門走進來站到院子中間
  { when: /陸小七蹲在後門口，把一枚枚銅板疊成高塔/, start: [['put', 'xiaoqi', { x: 50, y: 76 }], ['go', 'player', { x: 70, y: 82 }]] },
  // roster.js:159 + story-08.js:120：陸小七羈絆二：開頭寫「鎮上的孩子們」，自動規則當成在鎮上（兩人走出店門演），其實是在客棧後院頂碗；接的那段是隔天孩子的爹娘進客棧吃飯
  { when: /鎮上的孩子們圍著陸小七/, scene: 'rest', start: [['put', 'xiaoqi', 'midR']], cue: [[/那些孩子把爹娘都拉來了/, [['scene', 'f1', { xiaoqi: 'midR', player: 'mid' }]], 'pre']] },
  // roster.js:161、story-05.js:82：「一溜煙跑掉了」不在離開的字裡，陸小七沒有走
  { when: /變出一朵紙花，塞進你手裡，然後一溜煙跑掉了/, cue: [[/一溜煙跑掉了/, [['out', 'xiaoqi', { run: true }]]]] },
  // roster.js:165：秋水羈絆一：天還沒亮、她剛把船撐回後門的小碼頭；自動規則在大堂演
  { when: /秋水已經把船撐回了岸邊，船艙裡的魚還在跳/, scene: 'rest', min: 310 },
  // roster.js:167：秋水羈絆二：她在砧板上片魚；自動規則沒認出「砧板」，在大堂演
  { when: /秋水把一條活魚放在砧板上/, scene: 'kitchen' },
  // roster.js:173：槐伯羈絆一：他坐在後院綁竹竿；自動規則讓他從後門走進來
  { when: /槐伯坐在後院，給一棵小桃樹綁上竹竿/, start: [['put', 'laohuai', 'R1']] },
  // roster.js:178、story-05.js:99：槐伯羈絆三：小桃樹開花、他在樹下擺蜂箱；自動規則讓他從後門走進來（兩個版本）
  { when: /後院那棵小桃樹，開了第一朵花|後院那棵小桃樹，枝頭又長滿了花苞/, start: [['put', 'laohuai', 'R1']] },
  // roster.js:184：紅綃心意：她剛在表演台跳完舞才走到你面前；自動規則讓她從座位走過來
  { when: /紅綃跳完最後一支舞，沒有謝幕，而是走到你面前/, start: [['put', 'hongxiao', { x: 153, y: 144 }]], cue: [[/紅綃跳完最後一支舞/, [['go', 'hongxiao', ['near', 'player', 0, 20]]]]] },
  // roster.js:235：老農本來就在門口歇腳；自動規則讓他從街上走過來
  { tag: 'v23_laohuai', when: /一位挑著擔子的老農在客棧門口歇腳/, start: [['put', 'laohuai', 'L1'], ['face', 'laohuai', 'R']] },
  // roster.js:248、v108join.js:111：紅綃本來就坐在客棧門口；自動規則讓她從街上走過來（兩個版本開頭同一句）
  { when: /一個穿紅衣的姑娘坐在客棧門口，身邊放著一個破包袱/, start: [['put', 'hongxiao', { x: 140, y: 146 }]] },
  // stage.js:216：顧曲羈絆一：他在大堂彈琵琶，你被吵醒過去看；自動規則讓他從座位走到你面前
  { when: /打烊後，大堂裡傳來一段琵琶聲，斷斷續續的/, start: [['go', 'guqu', { x: 153, y: 144 }]], cue: [['@guqu', [['go', 'player', ['near', 'guqu', -18, 8]]]]] },
  // stage.js:220：顧曲羈絆三：他抱著琵琶坐上表演台；自動規則讓他走到少掌櫃旁邊
  { when: /顧曲把大家叫到大堂，抱著琵琶坐上了表演台/, cue: [[/抱著琵琶坐上了表演台/, [['go', 'guqu', { x: 153, y: 144 }]]], ['@guqu', [['face', 'guqu', 'player']]]] },
  // stage.js:270：顧曲上門：他已經站在門口彈琵琶；自動規則讓他從街上走過來
  { when: /一位抱著琵琶的青衣人站在晨光裡/, start: [['put', 'guqu', 'midR'], ['face', 'guqu', 'L']] },
  // stage.js:270（不收留）：顧曲還住在客棧；自動規則讓他從店門外走進來、演完走出店門。改成從樓上下來、說完回樓上
  { when: /這裡很好聽。可是……客棧太小了/, cue: [['@guqu', [['in', 'guqu', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'guqu', { to: 'stairs' }]] },
  // stage.js:270（加入）：他已經住了幾天；自動規則讓他從店門外走進來，改成從樓上下來
  { when: /這幾天，我把客棧的聲音全記下來了/, cue: [['@guqu', [['in', 'guqu', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // story-05.js:108：顧曲閉著眼坐在大堂角落聽店裡的聲音；自動規則讓他起身走到少掌櫃面前。改成他坐著，少掌櫃走過去
  { when: /顧曲閉著眼坐在大堂角落/, start: [['put', 'guqu', ['seat', 0]]], cue: [['@guqu', [['go', 'player', ['near', 'guqu', -16, 6]]]]] },
  // story-05.js:237：第一句艾山在大堂說今晚要烤全羊，第二句才是後院的炭火；自動規則從第一句就切到後院
  { when: /駝隊路過鎮上了，可是他們只待一晚/, scene: 'f1', extras: CARAVAN157, cue: [[/後院的炭火燒到半夜/, FEAST157, 'pre']] },
  // story-05.js:273：「然後他轉身回到廚房」：自動規則抓不到「然後他」是誰，艾山沒有走進廚房
  { when: /艾山在鎮口站了很久，望著西邊的官道/, cue: [[/艾山在鎮口站了很久/, [['go', 'aishan', 'stove']]]] },
  // story-05.js:394：鍾晚站在門口看銅鈴；自動規則讓她從街的左邊走過來
  { when: /從天闕回來的隔天，鍾晚站在門口/, start: [['put', 'zhongwan', { x: 142, y: 143 }], ['face', 'zhongwan', 'R']] },
  // story-06.js:796：艾山教噴火：「把整個後院照得通亮」；開頭那句只有「艾山把鍋交到你手上。」，自動規則在大堂演
  { when: /艾山把鍋交到你手上/, scene: 'rest' },
  // story-06.js:871：海若教唱漁歌：「後院安靜得只剩下你們兩個人的聲音」；自動規則在大堂演
  { when: /海若唱一句，你跟一句/, scene: 'rest' },
  // story-06.js:886：海老大把你拉到井邊的石板上練拳；自動規則在大堂演
  { when: /海老大把你拉到井邊的石板上/, cue: [[/海老大把你拉到井邊的石板上/, [['scene', 'rest', { hailao: { x: 178, y: 86 }, player: { x: 150, y: 88 } }]], 'pre']] },
  // story-06.js:916：槐伯帶你一壟一壟地捏土，是在田裡；自動規則在大堂演
  { when: /槐伯帶著你一壟一壟地走/, scene: 'farm' },
  // story-06.js:1041：拜師：你端茶到後院時，劍無歸正在練劍；自動規則讓他從後門走進來
  { when: /夜裡，你端著茶到後院。劍無歸正在練劍/, start: [['put', 'yan', 'midR'], ['put', 'player', { x: 40, y: 72 }], ['go', 'player', 'midL']] },
  // story-09.js:761：獵妖人打烊後還坐在角落；自動規則讓他從門外走進來
  { when: /打烊以後，角落還坐著一個背著長刀的男人/, start: [['put', 'lieyao', ['seat', 0]]] },
  // story-09.js:796：獵妖人在角落坐了很久，才走到櫃檯前面；自動規則讓他從門外走進來
  { when: /一個背著長刀的男人在角落坐了很久，才走到櫃檯前面/, start: [['put', 'lieyao', ['seat', 0]]], cue: [[/在角落坐了很久，才走到櫃檯前面/, [['go', 'lieyao', 'deskF']]]] },
  // story-09.js:1490：被救少年的爹娘先站在門口，一進門就道謝；他們沒有台詞，自動規則沒讓任何人出現，鐵山還從店門走出去
  { tag: 'v140_cavein', when: /幾對夫婦提著一籃雞蛋和兩袋白米，站在客棧門口/, extras: { d_par1: { skin: '#d8a880', hair: '#2a2420', style: ['topknot'], cloth: '#7a6a50', clothS: '#5a4a38', accent: '#a05a3a', pants: '#3a3028' }, d_par2: { skin: '#e8bc94', hair: '#3a2e28', style: ['bun'], cloth: '#9a7058', clothS: '#7a5440', accent: '#c06040', pants: '#4a3a2a' }, d_par3: { skin: '#e4b48c', hair: '#2e2620', style: ['bun'], cloth: '#6a7a5a', clothS: '#4e5a42', accent: '#b07040', pants: '#3a3a2a' } }, start: [['put', ['d_par1', 'd_par2', 'd_par3'], [{ x: 138, y: 146 }, { x: 124, y: 152 }, { x: 140, y: 158 }]]], cue: [[/一進門就/, [['scene', 'f1', { d_par1: { x: 52, y: 158 }, d_par2: { x: 64, y: 148 }, d_par3: { x: 46, y: 168 }, player: 'deskF' }]], 'pre'], ['@shan', [['in', 'shan', ['near', 'd_par1', 16, 2], { from: 'stairs' }]]]] },
  // v108join.js:123：紅綃（住客）手裡拿著茶碗坐在桌邊、陸小七從門口探頭；自動規則讓紅綃從門外走進來，演完又走出店門
  { tag: 'j1_plan', when: /你把夜市裡聽到的事告訴紅綃/, start: [['put', 'hongxiao', ['seat', 1]], ['go', 'player', ['near', 'hongxiao', -16, 6]]], cue: [[/這時門口探進一個腦袋/, [['in', 'xiaoqi', 'inside']]]], end: [['out', 'hongxiao', { to: 'stairs' }]] },
  // v108join.js:145：紅綃和陸小七「一起」走進客棧；自動規則只讓陸小七先進來，紅綃等開口才進門
  { tag: 'j1_join', when: /紅綃和陸小七一起走進客棧/, cue: [[/紅綃和陸小七一起走進客棧/, [['in', ['xiaoqi', 'hongxiao'], [['near', 'player', -12, 20], ['near', 'player', 12, 20]]]]]] },
  // v108join.js:161：秋水和阿牛從後門的溪岸上來；自動規則等他們開口才進來。最後兩人回碼頭，自動規則沒讓他們走
  { tag: 'j2_start', when: /後面跟著一個皮膚黝黑的壯小伙，肩上還扛著一袋米/, cue: [[/後面跟著一個皮膚黝黑的壯小伙/, [['in', ['qiushui', 'aniu'], ['midR', 'R2'], { gap: 0.6 }]]], [/阿牛把米扛進庫房，才跟著她回碼頭去/, [['out', ['qiushui', 'aniu'], { gap: 0.4 }]]]] },
  // v108join.js:176：旁白寫秋水和阿牛一早就來了；自動規則讓兩人各自等到開口才進門
  // v178：殷照夜坐在西邊的老位子，海若添完門口的燈走過來，坐到她對面
  { tag: 'gx178', when: /殷照夜還坐在西邊的老位子上/, scene: 'f1', min: 1230, start: [['put', 'yin', ['seat', 0]], ['put', 'haire', 'inside'], ['put', 'player', 'deskR']],
    cue: [[/殷照夜還坐在西邊的老位子上/, [['go', 'haire', ['near', 'yin', 34, 0]]]], [/手裡的酒杯停在半空/, [['go', 'player', ['near', 'yin', 0, 16]]]], ['@yin', [], 'pre'], ['@haire', [], 'pre']] },
  { tag: 'j2_plan', when: /秋水和阿牛一早就來了/, cue: [[/秋水和阿牛一早就來了/, [['in', ['aniu', 'qiushui'], [['near', 'player', -12, 20], ['near', 'player', 12, 20]]]]]] },
  // v108join.js:201：秋水的船靠岸、阿牛扛著魚跟在後面；阿牛要到後半段才開口，自動規則讓他那時才從後門進來
  { tag: 'j2_join', when: /秋水的小船又靠在了後門的溪岸邊/, cue: [[/秋水的小船又靠在了後門的溪岸邊/, [['in', ['qiushui', 'aniu'], ['midR', 'R2'], { gap: 0.6 }]]]] },
  // v144：夜裡按住客、樓上傳說訪客的「交談」，那個人有客房時不看這張表，直接在客房演（Play140.find 最前面、Play140.ROOM）。
  //   上面傳說訪客「從樓上下來、說完回樓上」那幾筆，現在只在對方沒有客房時才用得到
  // v149：元宵節早上的市集（story-09 的 YUANXIAO149）：白天的市集，阿婆在左邊的攤子搓湯圓，老先生在右邊顧燈謎攤，
  //   旁邊站著看熱鬧的書生和小孩，路人一直走來走去；阿蓮走到阿婆攤前，少掌櫃擠到燈謎攤，猜中頭獎（v150 起是悟道丹，不再拿兔子燈）以後走回阿蓮身邊
  { tag: 'fest_rcp_tangyuan', when: /桃溪村的市集一大早就擠滿了人/, scene: 'market', min: 8 * 60, still: true,
    start: [['put', 'o:阿婆', 'stall'], ['face', 'o:阿婆', 'R'], ['put', 'o:老先生', 'stall3'], ['face', 'o:老先生', 'L'],
      ['put', 'o:書生', { x: 250, y: 158 }], ['face', 'o:書生', 'R'], ['put', 'o:看燈謎的小孩', { x: 300, y: 160 }], ['face', 'o:看燈謎的小孩', 'L'],
      ['put', 'player', { x: 150, y: 160 }], ['face', 'player', 'R'], ['put', 'lian', { x: 166, y: 160 }], ['face', 'lian', 'L'], ['crowd', 4]],
    cue: [[/阿蓮走到一個賣糯米粉的攤子前/, [['go', 'lian', { x: 80, y: 152 }, { face: 'L' }]], 'with'],
      [/你也擠了進去/, [['go', 'player', { x: 264, y: 154 }, { face: 'R' }]], 'with'],
      [/回到糯米粉攤前/, [['go', 'player', { x: 98, y: 156 }, { face: 'L' }]], 'with']] },
  //   市集演完回到客棧，青苗加入那一段換成「你們提著菜從後門進來」：阿蓮也在後院，站在少掌櫃旁邊；青苗在老桃樹下冒出來，開口時才走過來
  { when: /你們提著菜從後門進來/, scene: 'rest', start: [['put', 'player', 'midL'], ['face', 'player', 'R'], ['put', 'lian', 'L1'], ['face', 'lian', 'R']],
    cue: [[0, [['show', 'miao', { x: 258, y: 112 }], ['face', 'miao', 'L'], ['emote', ['player', 'lian'], '!', 1.6]], 'with']] },
];
Play140.S.push(...PLAY140);

// ===== [v143skip] 跳過劇情：對話框右上角的鈕，一路跳到下一個要選的地方，沒有要選的就跳回經營、夜晚畫面 =====
// 用途：2026-12-18 使用者要求。不想看劇情的人按一下，劇情照樣一句一句跑完（道具、名聲、支線提示都照拿），停在下一個要選的地方；選完照常播，要再按一次才會再跳
//   - 按鈕：ui.js 的 UI.renderDialog（沒有選項的那一句才有）、上面的 Play140.hideBox（等演出動作的時候）
//   - 跳的時候不演（Play140.off），正在演的那一段馬上收掉（Stage140.reset）；連播中間的轉場也不播
//   - 後面接著開的對話（早上一段接一段、晚上好幾位上門、提示劇情、等畫面空下來才播的）一起跳
//   - 解鎖提示（ui.js 的 UI.unlockPopup）不跳視窗，收進跳完的通知
//   - 停下來的時候：對話出現選項、跳出有兩個以上按鈕的視窗（晚上住客的抉擇）、全畫面的演出（結局），或畫面上沒有對話、視窗 0.7 秒
//   - 只有一個按鈕的視窗（拿到東西、清晨的通知）：先把收集到的東西跳出來，等玩家按掉；後面還有對話就繼續跳
//   - 跳完的通知：【主線】【支線】這類的句子、（獲得……）、旁白最後括號裡的收穫、踢館和比武的結果、某某加入了、哪條任務有新的提示、解鎖提示，加上名聲、銀兩、石材、魄、藥的增減
const Skip143 = {
  on: false, timer: 0, idle: 0, prevOff: false, base: null, rows: [],
  // 不算收穫的【】：戰鬥紀錄、回想、教學
  SKIP_TAG: /^【(記憶閃現|經營|殺招|變身|頭目戰|鏡壁)】/,
  start() {
    if (Skip143.on || !UI.dlg) return;
    Skip143.on = true; Skip143.idle = 0; Skip143.rows = []; Skip143.base = Skip143.snap();
    Skip143.prevOff = !!Play140.off; Play140.off = true;
    // 正在演的那一段收掉，畫面回到客棧
    try {
      const P = Play140.P;
      if (P && P.cur) { P.cur.dead = true; P.cur.wait = false; P.cur = null; }
      Play140.block(false); Play140.showBox();
      if (Stage140.S.on) Stage140.reset();
      const tr = document.getElementById('tr140'); if (tr) tr.classList.remove('show', 'out', 'ready');
    } catch (e) { if (typeof console !== 'undefined') console.warn('v143skip', e); }
    try { if (UI.dlg && !document.querySelector('#dialog .dlg-box')) UI.renderDialog(); } catch (e) { Dbg.err(e); }   // 對話框正收起來等動作：先畫回來
    Skip143.tick();
    if (Skip143.on) Skip143.timer = setInterval(Skip143.tick, 100);
  },
  tick() {
    if (!Skip143.on) return;
    try {
      for (let k = 0; k < 4000 && UI.dlg; k++) {
        const d = UI.dlg, l = d.lines[d.i];
        Skip143.note(l);
        if (Array.isArray(l) && Array.isArray(l[2]) && l[2].length) return Skip143.stop();   // 要選的地方：停在這一句
        Skip143.idle = 0;
        UI.dialogNext();
      }
    } catch (e) { if (typeof console !== 'undefined') console.error('v143skip', e); return Skip143.stop(); }
    if (UI.dlg) return;
    const m = document.querySelector('#modal.show');
    if (m) {
      const n = (UI.modalButtons || []).filter((b) => b && !b.disabled).length + m.querySelectorAll('.modal-body button[data-act]:not([disabled])').length;
      if (n >= 2) return Skip143.stop();   // 要選的視窗
      Skip143.idle = 0; Skip143.flush(); return;   // 通知：先把收集到的跳出來，等玩家按掉
    }
    if (document.querySelector('#overlay.show')) return Skip143.stop();
    if ((Skip143.idle += 100) >= 700) Skip143.stop();
  },
  stop() {
    if (!Skip143.on) return;
    Skip143.on = false; clearInterval(Skip143.timer); Skip143.timer = 0;
    Play140.off = Skip143.prevOff;
    Skip143.flush();
    try { UI.renderTop(); } catch (e) { Dbg.err(e); }
  },
  // 跳過的那一句是收穫、解鎖、加入嗎
  note(l) {
    if (!Array.isArray(l) || typeof l[1] !== 'string') return;
    let t = l[1];
    try { if (typeof Gender !== 'undefined' && Gender.tx) t = Gender.tx(t, typeof l[0] === 'string' ? l[0] : 'npc'); } catch (e) { Dbg.err(e); }
    t = t.replace(/<[^>]+>/g, '').replace(/\{P\}/g, G ? G.playerName : '').trim();
    if ((/^【[^】]+】./.test(t) && !Skip143.SKIP_TAG.test(t)) || /^（(獲得|得到|名聲|好感|經驗|銀兩|魄)/.test(t) || /加入了[！!]?$/.test(t)) return Skip143.add(t);
    if (l[0] !== 'narr') return;
    if (/^(獲得|得到)/.test(t)) return Skip143.add(t);
    // v144：學會新菜（住客交談：「學會了新菜「夫妻肺片」（烈陽・涼菜）！」）、記下來的情報（「（祕境傳聞已記在「外出」頁）」「（打聽到料理踢館的情報，記在準備畫面上了）」）
    if (/^學會了/.test(t) || /^（[^）]*記在[^）]*(頁|畫面|手札|圖鑑|紀錄)/.test(t)) return Skip143.add(t.replace(/^（|）$/g, ''));
    // 旁白最後括號裡的收穫：「……（瑤光好感 +10、名聲 +150）」只列括號裡那一段
    const tail = t.match(/（([^（）]*(名聲|好感|獲得|得到|全能力|經驗|銀兩|×\s?\d|[+＋]\s?\d)[^（）]*)）[。！]?$/);
    if (tail) return Skip143.add(tail[1]);
    // 踢館、比武的結果：「守館勝利！（總分……）獲得：……。名聲 +30」「比武落敗……名聲 -12。」「出戰的人經驗 +120」
    if (/獲得[：:]|名聲 ?[+-]\d|經驗 \+\d/.test(t)) Skip143.add(t);
  },
  add(t) { t = String(t).trim(); if (t.length > 100) t = t.slice(0, 98) + '……'; if (t && !Skip143.rows.includes(t)) Skip143.rows.push(t); },
  unlock(list) { for (const u of list || []) Skip143.add(String((u && u.text) || '').replace(/<[^>]+>/g, '')); },
  snap() {
    if (typeof G === 'undefined' || !G) return null;
    let hint = [];
    try { hint = Object.keys(Story.st().hint100 || {}); } catch (e) { Dbg.err(e); }
    return { money: G.money ?? 0, stone: G.stone ?? 0, po: G.po ?? 0, rep: G.rep ?? 0, pot: Object.assign({}, G.potions || {}), comp: Object.keys(G.companions || {}), hint };
  },
  // 跳過的期間，名聲、銀兩、石材、魄、藥、夥伴、支線提示有什麼變化
  diff(a, b) {
    if (!a || !b) return [];
    const out = [], num = (n) => (n > 0 ? '+' : '-') + Math.abs(Math.round(n)).toLocaleString();
    if (b.rep !== a.rep) out.push(`名聲 ${num(b.rep - a.rep)}`);
    if (b.money !== a.money) out.push(`銀兩 ${num(b.money - a.money)} 文`);
    if (b.stone !== a.stone) out.push(`石材 ${num(b.stone - a.stone)}`);
    if (b.po !== a.po) out.push(`魄 ${num(b.po - a.po)}`);
    for (const id of Object.keys(b.pot)) { const n = (b.pot[id] ?? 0) - (a.pot[id] ?? 0); if (n > 0 && typeof POTIONS !== 'undefined' && POTIONS[id]) out.push(`${POTIONS[id].name} ×${n}`); }
    for (const id of b.comp) {
      if (a.comp.includes(id)) continue;
      let nm = id; try { nm = State.name(id); } catch (e) { Dbg.err(e); }
      if (!Skip143.rows.some((r) => r.includes(nm + '加入了'))) out.push(`${nm}加入了`);
    }
    const Q = typeof QUESTS !== 'undefined' ? QUESTS : [];
    for (const k of b.hint) {
      if (a.hint.includes(k) || /:0$/.test(k)) continue;   // 第一步是劇情本身交代的，不算提示
      const q = Q.find((x) => x.id === k.slice(0, k.lastIndexOf(':')));
      if (q) out.push(`「${typeof Hint100 !== 'undefined' ? Hint100.txt(q.name) : q.name}」有新的提示`);
    }
    return out;
  },
  flush() {
    const now = Skip143.snap();
    // 台詞裡已經寫了一樣的數字（例如「名聲 +60」），就不再列一次
    const more = Skip143.diff(Skip143.base, now).filter((d) => !Skip143.rows.some((r) => r.includes(d)));
    const rows = Skip143.rows.concat(more);
    Skip143.rows = []; Skip143.base = now;
    if (rows.length) Skip143.notice(rows);
  },
  // 跳完的通知：疊在提示的位置，點一下就收掉
  notice(rows) {
    const box = document.getElementById('toasts'); if (!box) return;
    const max = 8, list = rows.slice(0, max);
    let html = `<b>跳過的劇情</b><ul>${list.map((r) => `<li>${U.esc(r)}</li>`).join('')}${rows.length > max ? `<li>……還有 ${rows.length - max} 項</li>` : ''}</ul>`;
    try { if (typeof Mask !== 'undefined' && Mask.t) html = Mask.t(html); } catch (e) { Dbg.err(e); }
    const el = document.createElement('div');
    el.className = 'toast skip143'; el.innerHTML = html;
    let gone = false;
    const bye = () => { if (gone) return; gone = true; el.classList.add('out'); setTimeout(() => el.remove(), 600); };
    el.addEventListener('click', bye);
    box.appendChild(el);
    setTimeout(bye, 4000 + 600 * list.length);
  },
};
if (typeof window !== 'undefined') window.Skip143 = Skip143;
UI.onAct('dlgSkip', function () { Skip143.start(); }, 'v143skip');

// ===== [v152mktpick] 採買頁「選菜譜看用料」：挑幾道菜，那些菜用得到的食材在菜市場的表上亮起來 =====
// 用途：2026-12-19 使用者要求。採買頁「只看今日菜單用料」旁邊多一顆「選菜譜看用料」，點了打開選菜單（學會的菜，今日菜單排前面），
//   挑好以後那幾道菜用得到的食材排到表的最前面、換成金色底（ui.js tabMarket 的 pick152），名字底下寫是哪幾道菜要用；
//  ・菜市場沒賣的食材（自家田裡、行商、祕境才有的）列在按鈕旁邊，附上庫存
//  ・開著「只看今日菜單用料」時，挑的菜用得到的食材也照樣列出來
//  ・挑的菜只記在這一次開著的遊戲裡（Mk152.pick），不進存檔；讀檔或換一輪以後還沒學會的菜自動拿掉
const Mk152 = {
  pick: [],
  list() { Mk152.pick = Mk152.pick.filter((r) => RECIPE[r] && G && G.recipes && G.recipes[r]); return Mk152.pick; },
  // 挑的菜裡，哪幾道用得到這樣食材
  uses(id) { return Mk152.list().filter((r) => RECIPE[r].ing && RECIPE[r].ing[id]); },
  chips() {
    const P = Mk152.list();
    let h = `<button class="fchip ${P.length ? 'on' : ''}" data-act="mkt152">選菜譜看用料${P.length ? `<small>${P.length} 道</small>` : ''}</button>`;
    if (!P.length) return h;
    h += '<button class="fchip" data-act="mkt152clear">清除</button>';
    const sold = (G.market && G.market.prices) || {};
    const miss = [...new Set(P.flatMap((r) => Object.keys(RECIPE[r].ing || {})))].filter((k) => sold[k] == null && INGREDIENTS[k]);
    if (miss.length) h += `<small class="pk152-miss">菜市場沒賣：${miss.map((k) => `${INGREDIENTS[k].name}（庫存 ${G.stock[k] || 0}）`).join('、')}</small>`;
    return h;
  },
  card(r) {
    const R = RECIPE[r], ing = Object.keys(R.ing || {}).map((k) => (INGREDIENTS[k] ? INGREDIENTS[k].name : k)).join('、');
    return `<button class="mk152-r ${Mk152.pick.includes(r) ? 'on' : ''}" data-act="mkt152r" data-id="${r}">${iconImg(r, 24)}<span><b>${R.name}</b><small>${ing}</small></span></button>`;
  },
  open() {
    Mk152.list();
    const all = Object.keys(RECIPE).filter((r) => G.recipes[r]);
    const menu = all.filter((r) => G.menu.includes(r)), rest = all.filter((r) => !G.menu.includes(r));
    const sec = (t, L) => (L.length ? `<h3>${t}</h3><div class="mk152-grid">${L.map(Mk152.card).join('')}</div>` : '');
    UI.modal(`<h2>選菜譜看用料</h2><p class="hint">點選想做的菜，再按「完成」。採買表上會亮出這些菜用得到的食材。</p>${sec('今日菜單', menu)}${sec('其他學會的菜', rest)}`, [
      { text: '全部取消', keep: true, fn: () => { Mk152.pick = []; document.querySelectorAll('.mk152-r.on').forEach((b) => b.classList.remove('on')); } },
      { text: '完成', cls: 'primary' },
    ], { wide: true, cls: 'mk152-modal', onClose: () => { if (Game.phase === 'prep') UI.renderTabBody(); } });
  },
};
if (typeof window !== 'undefined') window.Mk152 = Mk152;
UI.onAct(['mkt152', 'mkt152r', 'mkt152clear'], function (a, ds, el) {
  if (a === 'mkt152') return Mk152.open();
  if (a === 'mkt152clear') { Mk152.pick = []; return UI.renderTabBody(); }
  const r = ds.id, i = Mk152.pick.indexOf(r);
  if (i >= 0) Mk152.pick.splice(i, 1); else if (RECIPE[r]) Mk152.pick.push(r);
  if (el) el.classList.toggle('on', i < 0);
}, 'v152mktpick');

// ===== [v159evtalk] 夜探、外出的事件改用對話框一句一句演：旁白和每個人說的話分開，說話的人站到畫面上 =====
// 用途：作者 2026-12-20「事件視窗塞一整段字的表達方式很難懂，改用劇情演出」。Explore.showEvent（explore.js）一般事件改叫 Talk159.play
//  ・Talk159.split(text, head)：把事件文字拆成對話框的句子。旁白照句號分頁；「」裡的話照前一句的主詞找是誰說的
//    夥伴、劇情人物照名字；句子開頭是「你」就是少掌櫃；他／她接上一個說話的人；少年、老婆婆這類路人照 NPC159 給一個樣子（同一段裡同一個人長相不變）
//    找不到是誰說的，那句話照舊留在旁白裡
//  ・旁白那幾頁的名牌寫事件名稱（✦ 空地上的雜耍）
//  ・Talk159.play(ev, done)：先演開頭，最後一句帶選項（不能選的照樣列出、寫原因），選完再演結果，演完才 done(結果)；選項裡又開了對話，就等那段播完再演結果
//  ・夜裡住客的抉擇（UI.choiceEvent）也一樣演；頭目事件（要放頭目提示）、無頭測試、營業中的突發事件照舊用視窗
//  ・這幾段對話不另外記進劇情紀錄（v42talk 的 evWrap 已經整段記了）
//  ・畫面上的人：art-08.js 的 Act159
const NPC159 = [
  // [比對的字, 客人類型, 挑哪一種樣子]
  [/老婆婆|婆婆|老婦人|老婦|老太太|阿婆|老奶奶/, 'elder', { g: 'f' }],
  [/老漁翁|老船夫|老艄公|漁翁/, 'elder', { n: '老漁翁' }],
  [/老掌櫃|老店家/, 'elder', { g: 'm', n: null }],
  [/老人家|老人|老伯|老漢|老者|老頭兒|老頭|老丈|老翁|老先生|老爺爺|老更夫/, 'elder', { g: 'm', n: null }],
  [/小姑娘|女孩|少女|丫頭|小妹/, 'kid', { g: 'f' }],
  [/少年|男孩|小孩|孩子|娃兒|小鬼|小童|小夥計|小乞兒/, 'kid', { g: 'm', n: null }],
  [/書生|秀才|讀書人/, 'scholar', { g: 'm', n: null }],
  [/道姑/, 'taoist', { g: 'f' }],
  [/道士|道人|老道/, 'taoist', { g: 'm', n: null }],
  [/老闆娘/, 'merchant', { n: '老闆娘' }],
  [/掌櫃|老闆|攤主|攤販|小販|貨郎|商人|胖子|管事|行商/, 'merchant', { g: 'm', n: null }],
  [/婦人|大嫂|大姐|村婦|農婦|大娘/, 'farmer', { n: '農婦' }],
  [/挑夫|腳夫|苦力/, 'traveler', { n: '挑夫' }],
  [/獵戶|樵夫|農夫|漢子|壯漢|船夫|漁夫|漁民|艄公|村民|大叔/, 'farmer', { g: 'm' }],
  [/捕快|官差|衙役|差爺/, 'official', { n: '捕快' }],
  [/士兵|軍士|守衛|兵丁|老兵/, 'soldier', {}],
  [/鏢師|趟子手/, 'escort', {}],
  [/郎中|大夫|藥農|採藥人/, 'doctor', {}],
  [/俠客|劍客|刀客|江湖客|女俠/, 'wanderer', {}],
  [/說書人|說書的|唱曲的|賣藝的|藝人/, 'artist', {}],
  [/姑娘|女子|小姐/, 'lady', { g: 'f' }],
  [/公子/, 'lady', { n: '公子' }],
  [/旅人|行人|路人/, 'traveler', {}],
];
const Talk159 = {
  cache: {},
  // 名字 → 說話的人（夥伴、劇情人物），長的名字先比
  names() {
    if (Talk159._nm) return Talk159._nm;
    const L = [];
    // v170：少掌櫃（COMPANIONS.player.name 是「你」）不放進名單，hits 另外找；不然「看見你們，老人……：「……」」會被當成少掌櫃說的
    for (const id in COMPANIONS) if (COMPANIONS[id].name && id !== 'player') L.push([COMPANIONS[id].name, id]);
    for (const k in NPCS) if (NPCS[k] && NPCS[k].name) L.push([NPCS[k].name, k]);
    L.push(['雲伯', 'uncle']);
    return (Talk159._nm = L.sort((a, b) => b[0].length - a[0].length));
  },
  // 路人的樣子：同一段事件裡同一個稱呼用同一張臉
  npc(label, type, want) {
    if (Talk159.cache[label]) return Talk159.cache[label];
    let look = null;
    try {
      const T = GUEST_TYPES[type];
      if (T) {
        const all = T.looks && T.looks.length ? T.looks : [T.look];
        let pool = all.filter(v => (!want.g || v.g === want.g) && (want.n === undefined || (want.n === null ? !v.n : v.n === want.n)));
        if (!pool.length) pool = all.filter(v => !want.g || v.g === want.g);
        if (!pool.length) pool = all;
        look = Sim.makeGuestLook({ looks: pool, look: T.look });
      }
    } catch (e) { Dbg.err(e, 'Talk159.npc'); }
    return (Talk159.cache[label] = { name: label, look });
  },
  // 一句話裡提到的人：[位置, 種類, 值]。種類 'id'（夥伴、劇情人物、少掌櫃）、'pro'（他、她）、'npc'（路人的稱呼）
  hits(s) {
    const H = [];
    for (const [nm, id] of Talk159.names()) { const i = s.indexOf(nm); if (i >= 0) H.push([i, 'id', id, nm.length]); }
    if (G && G.playerName) { const i = s.indexOf(G.playerName); if (i >= 0) H.push([i, 'id', 'player', G.playerName.length]); }
    const y = s.search(/你(?!們)/); if (y >= 0) H.push([y, 'id', 'player', 1]);
    const pr = s.search(/(?<!其)(他|她|對方|那人)(?!們)/); if (pr >= 0) H.push([pr, 'pro', null, 1]);
    for (const [re, type, want] of NPC159) { const m = s.match(re); if (m) H.push([m.index, 'npc', [m[0], type, want], m[0].length]); }
    // 同一個位置：長的先（「老婆婆」先於「婆婆」，「孫婆婆」這種名字先於路人）
    return H.sort((x, z) => x[0] - z[0] || z[3] - x[3] || (x[1] === 'id' ? -1 : 1));
  },
  val(h) { return h[1] === 'npc' ? Talk159.npc(h[2][0], h[2][1], h[2][2]) : h[2]; },
  // 前面的旁白裡最後提到的人（「他」找不到上一個說話的人時用）
  lastIn(t) {
    const H = Talk159.hits(String(t || '')).filter(h => h[1] !== 'pro');
    if (!H.length) return null;
    let best = H[0]; for (const h of H) { const e = h[0] + h[3], eb = best[0] + best[3]; if (e > eb || (e === eb && h[3] > best[3])) best = h; }
    return Talk159.val(best);
  },
  // 一句話的主詞是誰：'player'、夥伴 id、劇情人物的鍵、路人物件；找不到是 null（句子裡最先提到的那個人）
  whoOf(lead, prev, before) {
    const s = String(lead || '').replace(/^[\s，、；：…]+/, '');
    if (!s) return prev || null;
    const H = Talk159.hits(s);
    if (!H.length || H[0][0] > 14) return null;
    if (H[0][1] === 'pro') return prev || Talk159.lastIn(before) || Talk159.sp || null;
    return Talk159.val(H[0]);
  },
  // 句子：照句號、問號、驚嘆號切開（後面跟著的括號、引號一起留在那一句）
  sents(t) { return String(t || '').match(/[^。！？]*[。！？…]+[」』）)]*|[^。！？]+$/g) || []; },
  // 旁白太長就分頁
  pages(t) {
    const out = []; let buf = '';
    for (const s0 of Talk159.sents(t)) {
      const s = s0.trim(); if (!s) continue;
      if (buf && (buf + s).length > 58) { out.push(buf); buf = ''; }
      buf += s;
    }
    if (buf.trim()) out.push(buf.trim());
    return out;
  },
  // 「阿蓮說：」這種只剩說話動作的引子拿掉；「白墨推了推眼鏡，說：」留下前半句
  trimLead(t) {
    let s = String(t || '');
    const tail = s.match(/([^。！？）]*)$/), seg = tail ? tail[1] : '';
    if (!/[：:，,]\s*$/.test(seg) && !/(說|道|問|喊|答)\s*$/.test(seg)) return s;
    const head = s.slice(0, s.length - seg.length);
    let rest = seg.replace(/[：:]\s*$/, '');
    if (/^[^，,]{0,8}(說|道|問|喊|答|嘆道|笑道|罵|叫|嚷)$/.test(rest.trim())) rest = '';
    else rest = rest.replace(/[，,]\s*(笑著|小聲|低聲|大聲|輕聲|又|才|就|接著|慢慢地|淡淡地)?(說|道|問|喊|答)(道)?\s*$/, '').replace(/[，,]\s*$/, '');
    return head + (rest.trim() ? rest.trim() + '。' : '');
  },
  // 文字 → 對話框的句子
  split(text, head) {
    let t = String(text || '').replace(/<br\s*\/?>/gi, '').replace(/<[^>]+>/g, '').replace(/\s*\n\s*/g, '').trim();
    if (!t) return [];
    const out = [], parts = [];
    let k = 0;
    const re = /「[^」]*」/g; let m;
    while ((m = re.exec(t))) { if (m.index > k) parts.push({ n: t.slice(k, m.index) }); parts.push({ q: m[0].slice(1, -1), raw: m[0] }); k = m.index + m[0].length; }
    if (k < t.length) parts.push({ n: t.slice(k) });
    let nar = '', prev = null;
    const flush = () => { for (const p of Talk159.pages(nar)) out.push([head, p]); nar = ''; };
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (p.n != null) { nar += p.n; continue; }
      // 這句話前面那一句（同一段旁白的最後一句）
      const body = nar.replace(/\s+$/, ''), cut = Math.max(body.replace(/[。！？]+$/, '').lastIndexOf('。'), body.replace(/[。！？]+$/, '').lastIndexOf('！'), body.replace(/[。！？]+$/, '').lastIndexOf('？'));
      const lead = nar.trim() ? body.slice(cut + 1) : '';
      // 引號前面要是句子的斷點（句號、逗號、冒號）或說話的動作，才當成有人在說話；「百花豆腐」這種名稱照舊留在旁白
      const talk = !nar.trim() || /[。！？：:，,…）)」]\s*$/.test(nar) || /(說|道|問|喊|答|嘆|笑|叫|嚷)\s*$/.test(lead);
      if (!talk) { nar += p.raw; continue; }
      let who = lead ? Talk159.whoOf(lead, prev, body.slice(0, cut + 1)) : prev;
      // 前面沒寫，看後面「……」少年說。
      // 前面沒寫是誰，看後面：「……」姜鐵兒雙眼發亮／「……」少年說
      if (!who && parts[i + 1] && parts[i + 1].n != null) {
        const nx = parts[i + 1].n.replace(/^[\s，、]+/, '');
        const H = Talk159.hits(nx.slice(0, 12)).filter(h => h[1] !== 'pro');
        if (H.length && H[0][0] <= 1) who = Talk159.val(H[0]);
      }
      if (!who) { nar += p.raw; continue; }
      nar = Talk159.trimLead(nar);
      flush();
      for (const q of Talk159.pages(p.q)) out.push([who, q]);
      prev = who;
    }
    flush();
    return out;
  },
  quiet(lines) { try { if (Talk42.skip) Talk42.skip.add(lines); } catch (e) { Dbg.err(e, 'Talk159.quiet'); } return lines; },
  // o.sp：夜裡住客的事件，「他」找不到人時就是這位住客
  play(ev, done, o) {
    Talk159.cache = {}; Talk159.sp = (o && o.sp) || null;
    const head = { name: '✦ ' + Gender.tx(String(ev.title || ''), 'narr'), look: null, narr: true };
    const intro = Talk159.split(ev.text, head);
    if (!intro.length) intro.push([head, '……']);
    let picked = null;
    const choices = (ev.choices || []).map(c => {
      const ok = !c.req || c.req();
      return { text: c.text, off: ok ? '' : (c.reqText || '條件不夠'), fn: () => { picked = c; return []; } };
    });
    if (choices.length && !choices.some(c => !c.off)) choices.push({ text: '繼續往前走', off: '', fn: () => { picked = { fn: () => '' }; return []; } });
    if (choices.length) { const L = intro[intro.length - 1]; intro[intro.length - 1] = [L[0], L[1], choices]; }
    UI.dialog(Talk159.quiet(intro), () => {
      if (!picked) return done(null);
      let res = '';
      try { res = picked.fn(); } catch (e) { Dbg.err(e, 'Talk159.pick'); }
      UI.renderTop(); if (Explore.run) Explore.render();
      const out = Talk159.split(typeof res === 'string' ? res : '', head);
      const fin = () => { if (!out.length) return done(res); UI.dialog(Talk159.quiet(out), () => done(res)); };
      // 選項自己又開了一段對話：等它播完
      if (UI.dlg) { const d = UI.dlg, od = d.onDone; d.onDone = function () { try { if (od) od.apply(this, arguments); } finally { fin(); } }; }
      else fin();
    });
  },
};

// ===== [v159stagefl] 裝潢頁「表演台放在一樓／二樓」按鈕 =====
// 用途：作者 2026-12-20「只有一個表演台時可以選放一樓或二樓；表演的人排在二樓，表演台自動搬到二樓」
//  ・按一樓或二樓：記在 G.stageFloor，排在「表演」的人一起搬到那一層（夥計頁換表演的人樓層時，ui.js 的 setFloor 也會改 G.stageFloor）
//  ・v166：多一個「兩層都擺」（G.stageFloor = 3），兩層各一座，表演的人留在原本那一層
UI.onAct('stageFloor', function (a, ds) {
  if (+ds.f === 3 && State.has2F()) { G.stageFloor = 3; UI.renderTabBody(); Game.refreshIdle(); return; }
  const f = +ds.f === 2 && State.has2F() ? 2 : 1;
  G.stageFloor = f;
  for (const id of State.joined()) { const c = G.companions[id]; if (c && c.job === 'perform') c.floor = f; }
  Stage.fixNote();   // v160：台子 1 級站不下兩個人，第二個人留在另一層（兩層各一座）
  UI.renderTabBody(); Game.refreshIdle();
}, 'ui-06.js');

// ===== [v161report] 清晨日報分段；採集帶回的祕境線索先給玩家看 =====
// 用途：作者 2026-12-20「日報把收成、採集、提醒、冒險隊、傳聞分開，不要擠在一起」「祕境如果帶回了祕境線索，先顯示，再顯示劇情提示」
//  ・Morning161.html(notes, extra)：清晨那張單子照種類分段（今天、田園、外出採集、住客、夥計、帳房、傳聞、其他），每段一個小標題；
//    句子裡提到的食材、藥材、古玩、道具、祕境線索前面帶圖示（ui.js 的 UI.iconText）。main.js 的 Game.beginDay 用
//  ・Morning161.early(notes)：採集的人帶回祕境線索（或祕境的傳聞）的那幾句。Game.beginDay 先跳一張只有這幾句的單子，
//    按「知道了」才演早上的劇情和下一步的提示；後面那張日報不再重複這幾句。無頭工具把 UI.modal 換成空的時候照常往下
const Morning161 = {
  SEC: [
    ['today', '今天', (t) => /^(今天是|行商今天|門口來了|🏮)/.test(t)],
    ['farm', '田園', (t) => /^田園/.test(t)],
    ['gather', '外出採集', (t) => /從.+回來了！/.test(t)],
    ['lodge', '住客', (t) => /退房/.test(t)],
    ['mate', '夥計', (t) => /才睡|疲倦|疲勞|體力|受了點傷|好感/.test(t)],
    ['money', '帳房', (t) => /月俸/.test(t)],
    ['rumor', '傳聞', (t) => /傳聞|聽說/.test(t)],
  ],
  // 採集帶回祕境線索、祕境傳聞的那幾句（照原本的順序）
  early(notes) { return (notes || []).filter(t => typeof t === 'string' && /從.+回來了！/.test(t) && /祕境線索「|傳聞「/.test(t)); },
  // notes：純文字的句子（會跳脫、加圖示）；extra：已經是 HTML 的句子（節日、行商），放在「今天」
  html(notes, extra) {
    const out = {};
    const put = (k, h) => { (out[k] = out[k] || []).push(h); };
    for (const h of extra || []) put('today', h);
    for (const t of notes || []) {
      const s = String(t), sec = Morning161.SEC.find(x => x[2](s));
      put(sec ? sec[0] : 'etc', UI.iconText(sec && sec[0] === 'farm' ? s.replace(/^田園：/, '') : s));   // 小標題已經寫了田園
    }
    const order = [...Morning161.SEC.map(x => [x[0], x[1]]), ['etc', '其他']];
    const body = order.filter(([k]) => out[k]).map(([k, n]) => `<div class="mr161 s-${k}"><h4>${n}</h4><ul class="notes">${out[k].map(h => `<li>${h}</li>`).join('')}</ul></div>`).join('');
    return body ? `<div class="mr161s">${body}</div>` : '';
  },
};

;
// ===== [v162rumor] 外出頁的祕境傳聞：照地方分組，每則只顯示一句要點，點開才看整段 =====
// 用途：2026-12-20 作者「祕境傳聞太亂了，給一個整理方式，然後傳聞可以只顯示要約，詳細的對話可以點開看」。
//   ・ui.js 的 UI.tabExplore 呼叫 Rumor162.html()：照祕境分組（DUNGEONS 的順序，雲海天闕、只能採集的地方放最後），組名後面是聽過幾則／這一組有幾則
//   ・每則只顯示 RUMOR162.BRIEF 的一句要點，點開才是整段傳聞；三天內才聽到的標「新」
//   ・哪一組收起來、哪一則點開，重畫分頁時照舊（Rumor162.open／shut）
//   ・新的傳聞要在 BRIEF 加一句要點（沒寫的話取整段的第一句），不在祕境裡的在 PLACE 寫它屬於哪裡
const RUMOR162 = {
  // 不在 RUMOR109（有 area）裡的傳聞屬於哪一組；gather 是只能派人採集的地方
  PLACE: { r_fox: 'fox', r_mech: 'mech', r_sword: 'sword', r_lubu: 'hulao', r_star: 'star', r_xia: 'xia', r_guixu: 'guixu', r_jing: 'jing', r_yunque: 'yunque',
    r_cave: 'gather', r_isle: 'gather', r_tide: 'gather', r_ladder: 'gather', r_mine: 'gather' },   // v170：西嶺礦場（inn-06 的 Mine170）
  NAME: { yunque: '雲海天闕', gather: '採集的地方' },
  BRIEF: {
    r_fox: '小狐狸點燈，五月通往青丘祭壇', r_cave: '雲霧嶺背面的仙人洞府', r_isle: '霧裡的蓬萊外島，要有舊海圖',
    r_mech: '後山底下有座偃師地宮', r_sword: '孤峰劍冢與白髮劍仙', r_lubu: '赤紅野馬，古關裡夜夜練戟', r_star: '流星落下，露出了摘星台',
    r_xia: '東海外面的流霞仙島', r_guixu: '海水往下流的歸墟海眼', r_jing: '白衣客說的鏡淵', r_yunque: '雲海之上的天闕',
    r_tide: '東海邊的望潮灣', r_ladder: '斷雲天梯通往雲海', r_mine: '姜鐵兒說的西嶺礦場',
    r109_q1: '坑道裡的燈一盞一盞自己熄掉', r109_q2: '礦車自己滾進地底', r109_q3: '暗河邊會發藍光的蘑菇',
    r109_g1: '起霧的晚上，墓園傳來哭聲', r109_g2: '鎮北將軍沒拆的家信', r109_g3: '亂葬崗的紅月亮',
    r109_f1: '會自己亮起來的石燈籠', r109_f2: '繞不出去的迷霧竹林', r109_f3: '狐狸圍著小墳守靈',
    r109_y1: '一踩就陷下去的石板迴廊', r109_y2: '排成兩排等開飯的銅人', r109_y3: '地宮底下的大水車',
    r109_j1: '劍斷了，就送上孤峰', r109_j2: '萬劍坑裡的劍鳴', r109_j3: '半山腰的洗劍池',
    r109_x1: '星墜湖裡的星星比天上多', r109_x2: '貼著崖壁的白玉棧道', r109_x3: '從來沒停過的渾天儀',
    r109_h1: '一千年沒熄的烽火', r109_h2: '甕城裡沒射出去的弩', r109_h3: '風一吹就響的斷戰旗',
    r109_w1: '半夜也不散的晚霞', r109_w2: '長在雲上的蟠桃林', r109_w3: '島頂會發光的瑤池',
    r109_gx1: '海眼外疊成堆的沉船', r109_gx2: '倒掛在海裡的宮殿', r109_gx3: '沒有人添油的燈塔',
    r109_jy1: '越走越多的鏡中人', r109_jy2: '倒過來的小鎮和客棧', r109_jy3: '演同一齣戲的戲台',
    r109_yq1: '白玉階梯旁沒點的燈', r109_yq2: '雷閣裡沒下完的棋', r109_yq3: '還在滴水的漏壺',
    r109_dq: '地心熔爐旁的紅晶石', r109_dg: '黃泉渡口開不謝的白蓮', r109_df: '千狐雪境的冰湖',
    r109_dy: '還在釀蜜的銅蜂', r109_dj: '斷劍天淵的竹林', r109_dx: '天河斷岸的銀魚',
    r109_dh: '寫著「凱旋再開」的酒罈', r109_dw: '九霄瑤闕的瓊花', r109_dgx: '海眼之底的海溝', r109_djy: '無鏡之境的白樹林',
  },
};
const Rumor162 = {
  open: new Set(),   // 點開的那幾則
  shut: new Set(),   // 收起來的組
  place(k) { return RUMOR162.PLACE[k] || (typeof RUMOR109 !== 'undefined' && RUMOR109[k] && RUMOR109[k].area) || 'gather'; },
  placeName(p) { return RUMOR162.NAME[p] || (typeof DUNGEONS !== 'undefined' && DUNGEONS[p] && DUNGEONS[p].name) || p; },
  brief(k) { const b = RUMOR162.BRIEF[k]; if (b) return b; const t = String((MAP_RUMORS[k] && MAP_RUMORS[k].text) || ''); return t.split(/[。！]/)[0].slice(0, 20); },
  // 這一輪看得到的傳聞（三周目以前的不算 c3 的）
  all() { const c3 = typeof Heaven !== 'undefined' && Heaven.n() >= 3; return Object.keys(MAP_RUMORS).filter((k) => !(MAP_RUMORS[k].c3 && !c3)); },
  html() {
    const all = Rumor162.all(), heard = all.filter((k) => Secrets.heard(k));
    if (!heard.length) return '';
    const order = [...(typeof DUNGEONS !== 'undefined' ? Object.keys(DUNGEONS) : []), 'yunque', 'gather'];
    const groups = {};
    for (const k of all) { const p = Rumor162.place(k); (groups[p] = groups[p] || { all: 0, heard: [] }).all++; if (Secrets.heard(k)) groups[p].heard.push(k); }
    const ps = Object.keys(groups).filter((p) => groups[p].heard.length).sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
    const isNew = (k) => { const d = G.mapRumors && G.mapRumors[k]; return Number.isFinite(d) && d > 1 && G.day - d <= 2; };
    const body = ps.map((p) => {
      const g = groups[p];
      const rows = g.heard.map((k) => `<details class="rm162-r" data-rk="${k}"${Rumor162.open.has(k) ? ' open' : ''}><summary>${U.esc(Rumor162.brief(k))}${isNew(k) ? '<i class="rm162-new">新</i>' : ''}</summary><p>${U.esc(MAP_RUMORS[k].text)}</p></details>`).join('');
      return `<details class="rm162-g" data-rg="${p}"${Rumor162.shut.has(p) ? '' : ' open'}><summary><b>${U.esc(Rumor162.placeName(p))}</b><small>${g.heard.length}/${g.all}</small></summary>${rows}</details>`;
    }).join('');
    return `<h3>祕境傳聞 <small>${heard.length}/${all.length}</small></h3><p class="hint rm162-tip">點一則傳聞可以看整段。</p><div class="rm162">${body}</div>`;
  },
};
if (typeof window !== 'undefined') window.Rumor162 = Rumor162;
if (typeof document !== 'undefined') document.addEventListener('toggle', (e) => {
  const el = e.target;
  if (!el || !el.classList) return;
  if (el.classList.contains('rm162-r')) { if (el.open) Rumor162.open.add(el.dataset.rk); else Rumor162.open.delete(el.dataset.rk); }
  else if (el.classList.contains('rm162-g')) { if (el.open) Rumor162.shut.delete(el.dataset.rg); else Rumor162.shut.add(el.dataset.rg); }
}, true);

// ===== [v163choice] 事件選項：一個選項一行、前面編號、花費放右邊；數字鍵 1～9 直接選 =====
// 用途：2026-12-20 作者「各種事件選項的呈現方式，請用更整齊、美觀的做法」（原本三個選項會擠成兩個一排、一個掉到下一排，還靠右）
//  ・營業突發（ui.js showBusinessEvent）、v52 的開門／打烊／住客事件（inn-04 V52Ev.show）、祕境裡帶圖的事件（explore.js）都用 UI.modal 的 opts.choices；
//    對話框裡的選項（ui.js renderDialog）也用同一種排法
//  ・選項最後的「（-10 文）」「（體力 -6）」拆出來放右邊當小標籤：花錢、花體力是紅字，其他（多住兩晚、迎戰）是一般顏色
//  ・不能選的原因（<small>）寫在選項下面一行
//  ・按數字鍵 1～9 等於按那個選項（輸入框裡打字不算）
const Choice163 = {
  html(text, i, reason) {
    let t = String(text == null ? '' : text), why = reason || '';
    const sm = /\s*<small>([\s\S]*?)<\/small>\s*$/.exec(t);
    if (sm) { why = why || sm[1].replace(/^（|）$/g, ''); t = t.slice(0, sm.index); }
    let tag = '', kind = '';
    const m = /^([\s\S]*?\S)\s*（([^（）<>]{1,16})）\s*$/.exec(t);
    if (m) { t = m[1]; tag = m[2]; kind = /[-−]\s*\d|\d+\s*文/.test(tag) ? 'cost' : /[+＋]\s*\d/.test(tag) ? 'gain' : 'note'; }
    return `<span class="ch163-n">${i + 1}</span><span class="ch163-t">${t}${why ? `<small>${why}</small>` : ''}</span>${tag ? `<span class="ch163-tag ${kind}">${tag}</span>` : ''}`;
  },
  // 數字鍵：先看事件彈窗，再看對話框的選項
  key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !/^[1-9]$/.test(e.key)) return;
    const tg = e.target, tn = tg && tg.tagName;
    if (tn === 'INPUT' || tn === 'TEXTAREA' || (tg && tg.isContentEditable)) return;
    const n = +e.key - 1;
    const modal = document.getElementById('modal');
    let list = modal && modal.classList.contains('show') ? modal.querySelectorAll('.ch163-list .btn.ch163') : null;
    if (!list || !list.length) {
      const dlg = document.getElementById('dialog');
      list = dlg && dlg.classList.contains('show') && !(modal && modal.classList.contains('show')) ? dlg.querySelectorAll('.dlg-choices .btn.ch163') : null;
    }
    const b = list && list[n];
    if (!b || b.disabled) return;
    e.preventDefault();
    b.click();
  },
};
if (typeof window !== 'undefined') {
  window.Choice163 = Choice163;
  Boot.onLoad(() => document.addEventListener('keydown', (e) => { try { Choice163.key(e); } catch (err) { Dbg.err(err, 'v163choice'); } }));
}

;
// ===== [v164menu] 菜單分析：今日菜單缺什麼（時令口味、客人吃得起嗎、茶酒、住客家鄉菜、材料、拿手菜、大菜和灶台），缺的地方列出可以換上的菜 =====
// 用途：作者 2026-12-20「新增一個按鈕『菜單分析』，開啟一個介面分析目前菜品項目不足的地方」。按鈕在菜單頁「今日菜單」標題右邊（ui.js 的 tabMenu）。
//  ・看的東西都照營業時客人點菜的方式（sim.js 的 placeOrders）：時令口味、客人的荷包、家鄉菜、茶酒另外點、材料夠不夠
//  ・每一項只寫缺了什麼，不寫怎麼算；有缺的項目下面列幾道已經會的菜，點一下換上（菜單滿了就先選要換掉哪一道）
//  ・吃不起的判斷跟點菜一樣：最便宜的一道菜比客人帶的錢貴太多就不點
//  ・v175：版面重排（印章加總評、今日菜單的菜牌、一列一項），見 Menu164.html 上面的說明
const Menu164 = {
  swap: null,   // 正在換上的菜（菜單滿了，等玩家選要換掉哪一道）
  SLOW: 28,     // 跟 v44rebal 的提示一樣：做一道要這麼久以上的算大菜
  likes() { return [...new Set([...SEASON_LIKES[State.season()], ...(State.festival() ? State.festival().likes : [])])]; },
  menu() { return (G.menu || []).filter((id) => RECIPE[id] && G.recipes[id]); },
  price(id) { return typeof Sim !== 'undefined' && Sim.price ? Sim.price(id) : RECIPE[id].price; },
  // 會來的客人（不算評菜的貴客），權重跟 Sim.pickType 一樣
  guests() {
    const out = [], dec = State.decorBonus ? State.decorBonus() : { rich: 0 };
    for (const k in GUEST_TYPES) {
      const T = GUEST_TYPES[k];
      if (!T || T.critic || G.rep < (T.minRep || 0)) continue;
      let w = T.weight || 0;
      if (T.rich) w *= 1 + (dec.rich || 0);
      if (typeof Guest104 !== 'undefined' && Guest104.richW) w *= Guest104.richW(T);
      if (w > 0) out.push({ k, T, w });
    }
    return out;
  },
  // 還沒上菜單、已經會的菜裡挑幾道（能做的排前面）
  pick(test, n, sortBy) {
    const on = new Set(Menu164.menu());
    const L = Object.keys(G.recipes || {}).filter((id) => RECIPE[id] && !on.has(id) && test(RECIPE[id], id));
    L.sort((a, b) => (State.servings(b) > 0) - (State.servings(a) > 0) || (sortBy ? sortBy(a, b) : RECIPE[b].tier - RECIPE[a].tier || Menu164.price(b) - Menu164.price(a)));
    return L.slice(0, n || 3);
  },
  // 一項一項看：回傳 [{ ok, title, lines: [html], sug: [id] }]
  check() {
    const M = Menu164.menu(), out = [];
    const name = (id) => U.esc(RECIPE[id].name);
    const mains = M.filter((id) => RECIPE[id].cat !== '茶酒' && State.canMake(id));
    const drinks = M.filter((id) => RECIPE[id].cat === '茶酒' && State.canMake(id));
    // 1. 時令口味
    {
      const likes = Menu164.likes(), miss = [], lines = [];
      for (const t of likes) {
        const has = M.filter((id) => RECIPE[id].tags.includes(t));
        if (has.length) lines.push(`${UI.tagChip(t)} ${has.map(name).join('、')}`);
        else { miss.push(t); lines.push(`${UI.tagChip(t)} <span class="red">菜單上沒有</span>`); }
      }
      out.push({ key: 'season', say: '這個季節客人愛吃的口味，菜單上還缺。', ok: !miss.length, title: '時令口味', lines, sug: miss.length ? Menu164.pick((r) => r.tags.some((t) => miss.includes(t))) : [] });
    }
    // 2. 客人吃得起嗎（照 placeOrders：預算的 1.25 倍內點得下手，1.7 倍內會嫌貴，再貴就不點）
    {
      const cheap = mains.length ? Math.min(...mains.map(Menu164.price)) : Infinity;
      const cheapD = drinks.length ? Math.min(...drinks.map(Menu164.price)) : Infinity;
      const none = [], onlyD = [], pricey = [], some = [];
      for (const g of Menu164.guests()) {
        const [lo, hi] = g.T.budget, nm = U.esc(g.T.name);
        if (cheap <= lo * 1.25) continue;
        if (cheap <= hi * 1.25) some.push(nm);
        else if (cheap <= hi * 1.7) pricey.push(nm);
        else if (cheapD <= hi * 1.7) onlyD.push(nm);
        else none.push(nm);
      }
      const lines = [];
      if (none.length) lines.push(`<span class="red">吃不起菜單上任何一道菜：</span>${none.join('、')}`);
      if (onlyD.length) lines.push(`<span class="red">只點得起茶酒：</span>${onlyD.join('、')}`);
      if (pricey.length) lines.push(`<span class="red">每一道都嫌貴：</span>${pricey.join('、')}`);
      if (some.length) lines.push(`有時候會嫌貴：${some.join('、')}`);
      if (!lines.length) lines.push('每一種客人都點得起。');
      if (Number.isFinite(cheap)) lines.push(`最便宜的一道：${name(mains.find((id) => Menu164.price(id) === cheap))} ${cheap} 文`);
      const bad = none.length + onlyD.length + pricey.length;
      // 建議：比現在最便宜的那道還便宜的菜
      const sug = bad || some.length ? Menu164.pick((r, id) => r.cat !== '茶酒' && Menu164.price(id) < cheap, 3, (a, b) => Menu164.price(a) - Menu164.price(b)) : [];
      out.push({ key: 'price', say: bad ? '有些客人看了價錢就不點了。' : '有幾種客人偶爾會嫌貴。', ok: !bad, warn: !bad && some.length > 0, title: '客人吃得起嗎', lines, sug });
    }
    // 3. 茶酒（客人吃飯時會另外點一壺）
    {
      const hasD = M.some((id) => RECIPE[id].cat === '茶酒'), allD = M.length > 0 && M.every((id) => RECIPE[id].cat === '茶酒');
      const lines = [allD ? '<span class="red">菜單上只有茶酒，沒有吃的。</span>' : hasD ? M.filter((id) => RECIPE[id].cat === '茶酒').map(name).join('、') : '<span class="red">菜單上沒有茶酒。</span>'];
      out.push({ key: 'drink', say: allD ? '菜單上只有茶酒，沒有吃的。' : '菜單上沒有茶酒，客人想喝一壺也點不到。', ok: hasD && !allD, title: '茶酒', lines, sug: hasD ? (allD ? Menu164.pick((r) => r.cat !== '茶酒') : []) : Menu164.pick((r) => r.cat === '茶酒') });
    }
    // 4. 住客的家鄉菜
    {
      const cus = new Set(M.map((id) => RECIPE[id].cuisine)), miss = {};
      for (const l of G.lodgers || []) if (l && l.home && !cus.has(l.home)) (miss[l.home] = miss[l.home] || []).push(U.esc(l.name));
      const ks = Object.keys(miss);
      const lines = !(G.lodgers || []).length ? ['今天沒有住客。'] : ks.length ? ks.map((k) => `${UI.cuChip(k)} 還沒上菜單（${miss[k].join('、')}）`) : ['住客的家鄉菜都有。'];
      out.push({ key: 'home', say: '住客想吃家鄉菜，菜單上還沒有。', ok: !ks.length, title: '住客的家鄉菜', lines, sug: ks.length ? Menu164.pick((r) => ks.includes(r.cuisine)) : [] });
    }
    // 5. 材料
    {
      const est = State.estimateParties ? State.estimateParties() : 0;
      const want = Math.max(3, Math.ceil(est * 2 / Math.max(1, M.length)));
      const zero = M.filter((id) => State.servings(id) === 0), few = M.filter((id) => { const n = State.servings(id); return n > 0 && n < want; });
      const lines = [];
      if (zero.length) lines.push(`<span class="red">沒有材料：</span>${zero.map(name).join('、')}`);
      if (few.length) lines.push(`可能不夠賣：${few.map((id) => `${name(id)} 只能做 ${State.servings(id)} 份`).join('、')}`);
      if (!lines.length) lines.push(M.length ? '每道菜的材料都夠。' : '菜單上還沒有菜。');
      out.push({ key: 'stock', say: zero.length ? '有的菜沒有材料，今天做不出來。' : '有的菜材料不多，可能賣到一半就沒了。', ok: !zero.length, warn: !zero.length && few.length > 0, title: '材料', lines, sug: [], buy: zero.length + few.length > 0 });
    }
    // 6. 掌勺拿手
    {
      const cooks = State.joined().filter((id) => State.available(id) && G.companions[id].job === 'cook');
      const has = M.filter((id) => State.bestSpecCook(id));
      const lines = !cooks.length ? ['<span class="red">目前沒有人掌勺。</span>'] : has.length ? [`拿手的菜：${has.map(name).join('、')}`] : ['菜單上沒有掌勺拿手的菜。'];
      out.push({ key: 'cook', say: cooks.length ? '菜單上沒有掌勺拿手的菜。' : '目前沒有人掌勺。', ok: cooks.length > 0, warn: cooks.length > 0 && !has.length, title: '掌勺拿手', lines, sug: cooks.length && !has.length ? Menu164.pick((r, id) => !!State.bestSpecCook(id)) : [] });
    }
    // 7. 大菜和灶台
    {
      const stoves = State.level().stoves || 1, slow = M.filter((id) => (RECIPE[id].time || 15) >= Menu164.SLOW);
      const over = slow.length > stoves;
      const lines = [slow.length ? `很花時間的大菜 ${slow.length} 道（${slow.map(name).join('、')}），灶台 ${stoves} 座。` : '沒有很花時間的大菜。'];
      if (over) lines.push('<span class="red">大菜比灶台多，客人容易等太久。</span>');
      out.push({ key: 'stove', say: '大菜比灶台多，客人容易等太久。', ok: !over, title: '大菜和灶台', lines, sug: over ? Menu164.pick((r) => (r.time || 15) < Menu164.SLOW) : [] });
    }
    // 8. 熟練度、種類（只列出來，不算缺）
    {
      const low = M.filter((id) => (G.recipes[id].mastery || 0) < 20);
      const cnt = DISH_CATS.map((c) => [c, M.filter((id) => RECIPE[id].cat === c).length]).filter((x) => x[1]);
      const lines = [cnt.length ? cnt.map(([c, n]) => `${UI.catChip(c)} ${n}`).join('　') : '菜單上還沒有菜。'];
      if (low.length) lines.push(`還不熟的菜：${low.map(name).join('、')}`);
      out.push({ key: 'kind', ok: true, info: true, title: '種類和熟練度', lines, sug: [] });
    }
    return out;
  },
  sugHTML(ids) {
    if (!ids || !ids.length) return '';
    return `<div class="mz164-sug"><small>可以換上</small><div class="mz181-g">${ids.map((id) => {
      const n = State.servings(id);
      return `<button class="btn sm mz164-s" data-act="menu164add" data-id="${id}" title="${U.esc(RECIPE[id].name)}・${Menu164.price(id)} 文・可做 ${n} 份">${typeof iconImg === 'function' ? iconImg(id, 20) : ''}<b>${U.esc(RECIPE[id].name)}</b>${n === 0 ? '<i class="red">缺材料</i>' : ''}<i class="mz181-p">${Menu164.price(id)} 文</i></button>`;
    }).join('')}</div></div>`;
  },
  // v175（作者 2026-12-21「菜單分析請排得更整齊、更有趣」）：
  //  ・最上面一顆印章（周全／尚可／有缺）加一句總評，旁邊八個小格對應下面八項
  //  ・今日菜單排成一列菜牌（空位也畫出來），缺材料、掌勺拿手的標在牌子上
  //  ・八項改成一列一項：左邊是印（妥／可／缺）、圖示和項目名，右邊是內容；有缺的排最前面
  ICO: { season: '🍂', price: '💰', drink: '🍵', home: '🏠', stock: '🧺', cook: '🔪', stove: '🔥', kind: '📋' },
  st(x) { return x.info ? 'info' : x.ok ? (x.warn ? 'warn' : 'ok') : 'bad'; },
  tileHTML(id) {
    const n = State.servings(id), likes = Menu164.likes();
    return `<div class="mz175-d${n === 0 ? ' out' : ''}" title="${U.esc(RECIPE[id].name)}・可做 ${n} 份">${State.bestSpecCook(id) ? '<i class="mz175-star" title="掌勺拿手">★</i>' : ''}${iconImg(id, 32)}<b>${U.esc(RECIPE[id].name)}</b><small>${Menu164.price(id)} 文</small><span class="mz175-tg">${RECIPE[id].tags.filter((t) => likes.includes(t)).map((t) => UI.tagChip(t)).join('')}</span>${n === 0 ? '<i class="mz175-out">缺材料</i>' : ''}</div>`;
  },
  html() {
    const L = Menu164.check(), M = Menu164.menu(), lv = State.level();
    const bad = L.filter((x) => !x.ok), warn = L.filter((x) => x.ok && x.warn), top = bad[0] || warn[0];
    const seal = !M.length ? ['bad', '空白'] : bad.length ? ['bad', '有缺'] : warn.length ? ['warn', '尚可'] : ['ok', '周全'];
    const rest = bad.length + warn.length - 1;
    const say = !M.length ? '菜單上還沒有菜。' : top ? top.say + (rest > 0 ? `另外還有 ${rest} 個地方要看。` : '') : '今天的菜單很周全，可以開門了。';
    const pips = L.filter((x) => !x.info).map((x) => `<i class="${Menu164.st(x)}" title="${x.title}">${Menu164.ICO[x.key]}</i>`).join('');
    const headHTML = `<div class="mz175-top"><div class="mz175-seal ${seal[0]}">${seal[1]}</div><div class="mz175-say"><b>${say}</b><div class="mz175-pips">${pips}</div></div><div class="mz175-like"><small>時令口味</small><div>${Menu164.likes().map((t) => UI.tagChip(t)).join('')}</div></div></div>`;
    const empty = Math.max(0, (lv.menu || 0) - M.length);
    const menuHTML = `<div class="mz175-menu"><small>今日菜單 ${M.length}/${lv.menu} 道</small><div>${M.map(Menu164.tileHTML).join('')}${'<div class="mz175-d none">空位</div>'.repeat(empty)}</div></div>`;
    let swap = '';
    if (Menu164.swap && RECIPE[Menu164.swap]) {
      swap = `<div class="mz164-swap"><b>用「${U.esc(RECIPE[Menu164.swap].name)}」換掉哪一道？</b><div>${M.map((id, i) => `<button class="btn sm" data-act="menu164swap" data-i="${i}">${typeof iconImg === 'function' ? iconImg(id, 18) : ''}${U.esc(RECIPE[id].name)}</button>`).join('')}<button class="btn sm" data-act="menu164swap" data-i="-1">不換了</button></div></div>`;
    }
    const rank = { bad: 0, warn: 1, ok: 2, info: 3 }, MARK = { bad: '缺', warn: '可', ok: '妥', info: '記' };
    const rows = L.map((x, i) => [x, i]).sort((p, q) => rank[Menu164.st(p[0])] - rank[Menu164.st(q[0])] || p[1] - q[1]).map(([x]) => {
      const st = Menu164.st(x);
      return `<div class="mz175-row ${st}"><div class="mz175-h"><i class="mz175-mk">${MARK[st]}</i><span>${Menu164.ICO[x.key]}</span><b>${x.title}</b></div>
      <div class="mz175-b"><div class="mz164-l">${x.lines.map((t) => `<div>${t}</div>`).join('')}</div>${Menu164.sugHTML(x.sug)}${x.buy && typeof MenuBuy128 !== 'undefined' ? '<div class="mz164-sug"><button class="btn sm" data-act="menuBuy128">購買不足的材料</button></div>' : ''}</div></div>`;
    }).join('');
    return `<h2>菜單分析</h2>${headHTML}${menuHTML}${swap}<div class="mz175-rows">${rows}</div>`;
  },
  open() { UI.modal(Menu164.html(), [{ text: '關閉', cls: 'primary', fn: () => { Menu164.swap = null; } }], { wide: true, cls: 'mz164-mod', onClose: () => { Menu164.swap = null; } }); },
  refresh() { if (UI.tab === 'menu' && UI.renderTabBody) UI.renderTabBody(); if (UI.renderFeedPrep && typeof Game !== 'undefined' && Game.phase === 'prep') UI.renderFeedPrep(); Menu164.open(); },
  add(id) {
    if (!RECIPE[id] || !G.recipes[id] || G.menu.includes(id)) return;
    if (G.menu.length >= State.level().menu) { Menu164.swap = id; Menu164.open(); return; }
    G.menu.push(id); Menu164.swap = null;
    UI.toast(`「${RECIPE[id].name}」上了菜單`, 'good');
    Menu164.refresh();
  },
  swapAt(i) {
    const id = Menu164.swap; Menu164.swap = null;
    if (i >= 0 && id && RECIPE[id] && G.menu[i] && !G.menu.includes(id)) {
      const old = G.menu[i]; G.menu[i] = id;
      UI.toast(`「${RECIPE[id].name}」換下了「${RECIPE[old].name}」`, 'good');
    }
    Menu164.refresh();
  },
};
UI.onAct(['menu164', 'menu164add', 'menu164swap'], function (a, ds, el, next) {
  if (a === 'menu164') { Menu164.swap = null; return Menu164.open(); }
  if (a === 'menu164add') return Menu164.add(ds.id);
  if (a === 'menu164swap') return Menu164.swapAt(+ds.i);
  return next();
}, 'ui-06.js');
if (typeof window !== 'undefined') window.Menu164 = Menu164;

// ===== [v166rest] 挑人的視窗（夜探隊伍、採集、冒險隊）加「只看休息的」篩選 =====
// 用途：作者 2026-12-20「指派隊伍／採集／冒險隊時，可以篩選只看休息的」
//  ・休息＝夥計頁排在「休息」（job 'rest'）的人。已經選進隊伍的人一律留著，不會被篩掉
//  ・三個視窗共用一個開關（Rest166.on），按一下重畫目前這個視窗（Rest166.redo）
const Rest166 = {
  on: false, redo: null,
  isRest(id) { const c = G.companions[id]; return !!c && (!c.job || c.job === 'rest'); },
  // keep：已經選進去的人；redo：按下開關後怎麼重畫這個視窗
  ids(ids, keep, redo) {
    Rest166.redo = redo || null;
    return Rest166.on ? ids.filter((id) => Rest166.isRest(id) || (keep || []).includes(id)) : ids;
  },
  chip(all) {
    const n = all.filter(Rest166.isRest).length;
    return `<div class="rest166"><button class="fchip ${Rest166.on ? 'on' : ''}" data-act="rest166">只看休息的 <small>${n}</small></button></div>`;
  },
};
UI.onAct('rest166', function () {
  Rest166.on = !Rest166.on;
  if (Rest166.redo) Rest166.redo();
}, 'ui-06.js');
if (typeof window !== 'undefined') window.Rest166 = Rest166;

// ===== [v172keys] 不是按鈕、但可以點的區塊，鍵盤也選得到 =====
// 用途：2026-12-21 品質審查。菜譜卡、傳聞、今日菜單的格子、藥品格這類是 <div data-act>／<li data-act>，
//   原本 Tab 鍵跳不到、也不能用 Enter 按。這裡幫它們補上 tabindex 和 role，並讓 Enter／空白鍵等於點一下。
// - 對話框本身（.dlg-box）和等待提示不補，它們原本就用空白鍵往下走
const Keys172 = {
  SEL: 'div[data-act]:not([tabindex]):not(.dlg-box):not(.st140-wait), li[data-act]:not([tabindex])',
  mark(root) {
    for (const el of (root || document).querySelectorAll(Keys172.SEL)) { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); }
  },
  key(e) {
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    const el = document.activeElement;
    if (!el || !el.matches || !el.matches('div[data-act][role="button"], li[data-act][role="button"]')) return;
    if (UI.dlg && !UI.dlg.choices) return;   // 對話進行中，空白鍵留給對話
    e.preventDefault(); el.click();
  },
};
if (typeof window !== 'undefined') window.Keys172 = Keys172;
Boot.onLoad(function () {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
  Keys172.mark();
  let wait = 0;
  new MutationObserver(function () { if (wait) return; wait = setTimeout(function () { wait = 0; Keys172.mark(); }, 120); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('keydown', Keys172.key);
});

// ===== [v183ui] 夥計頭像列：點誰就捲到誰的卡片（Jump183） =====
// 用途：2026-12-22 介面檢視。夥計一多，手機上「夥計詳細」和夜晚的夥計卡要捲十幾個畫面才找得到人。
// - 頭像列放在夥計頁「夥計詳細」的下面、夜晚頁「夜間探索」的下面；不到四個人不顯示
// - 夜裡順便標出來：✦ 有話要說、✓ 今晚聊過了；睡著和不在的人變淡
// - 捲過去以後卡片閃一下（跟點畫面上的人 Inn42.jump 用同一個效果 hl42）
const Jump183 = {
  html(night) {
    const ids = State.joined(); if (ids.length < 4) return '';
    return `<div class="jump183" role="group" aria-label="夥計">${ids.map((id) => {
      const nm = U.esc(State.name(id)); let cls = '', mk = '', tip = nm;
      if (night && id !== 'player') {
        if (!State.available(id)) { cls = 'dim'; tip = `${nm}（不在客棧）`; }
        else if (G.chattedToday && G.chattedToday[id]) { mk = '<i class="ok">✓</i>'; tip = `${nm}（聊過了）`; }
        else if (typeof Life !== 'undefined' && Life.asleep(id)) { cls = 'dim'; tip = `${nm}（睡了）`; }
        else if (Inn42.mark(id)) { mk = '<i>✦</i>'; tip = `${nm}（有話想說）`; }
      }
      return `<button type="button" class="${cls}" data-act="jump183" data-id="${id}" title="${tip}" aria-label="${tip}"><img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt="">${mk}</button>`;
    }).join('')}</div>`;
  },
  go(id) {
    const b = document.querySelector(`#panel .clist .ccard [data-id="${id}"]`), card = b && b.closest('.ccard'); if (!card) return;
    card.scrollIntoView({ block: 'start' });
    card.classList.remove('hl42'); void card.offsetWidth; card.classList.add('hl42');
    clearTimeout(Jump183.t); Jump183.t = setTimeout(() => card.classList.remove('hl42'), 1800);
  },
};
UI.onAct('jump183', function (a, ds) { Jump183.go(ds.id); }, 'ui-06.js');
if (typeof window !== 'undefined') window.Jump183 = Jump183;

// ===== [v190fit] 劇情的大畫面和平常的兩欄之間，平順地切換 =====
// 用途：2026-12-22 作者：「從劇情大小切換到經營大小時，會有點閃的感覺，希望切換可以更自然順暢」
//  ・面板空著（開場、早上演劇情）就在 #main 掛 story190，版面寫在 extra.css 的 [v187story]
//  ・換版面的時候，遊戲畫面從原本的位置和大小慢慢移到新的（只動 transform，畫布不重畫），面板和下面的紀錄淡入
//  ・同一段程式裡清空又馬上畫回來的不算換（MutationObserver 等那段程式跑完才看），所以沒有劇情的早上不會忽大忽小
//  ・系統開了「減少動態效果」就直接換，不演
//  ・2026-12-23 作者：「早上的劇情變大視窗，然後只有一個解完支線的提示就縮小了」：真的有劇情要演（Fit190.scene）才清面板、放大；
//    只有通知的早上由 main.js 的 Game.beginDay 先把準備頁畫好。從標題畫面進遊戲時直接換（sync(true)），不演縮放
const Fit190 = {
  ms: 420,        // 畫面移動、縮放的時間
  fade: 300,      // 面板淡入的時間
  wait: 140,      // 面板晚一點才淡入，等畫面讓出位置
  L: [],          // 正在演的
  // 這一段算不算劇情：有人開口（旁白、少掌櫃不算），或扣掉通知以後還有兩句以上。
  //   通知是【支線・……】……✓、（少掌櫃心裡想的下一步）、獲得……、學會了……這種句子
  NOTE: /^(【|（|獲得|得到|學會了)/,
  scene(L) {
    if (!Array.isArray(L)) return false;
    if (L.some((l) => l && l[0] !== 'narr' && l[0] !== 'player')) return true;
    return L.filter((l) => l && !Fit190.NOTE.test(String(l[1]))).length >= 2;
  },
  // now：不演縮放，直接換
  sync(now) {
    const main = document.getElementById('main'), p = document.getElementById('panel'), sw = document.getElementById('stage-wrap');
    if (!main || !p || !sw) return;
    const on = !p.firstChild;
    if (main.classList.contains('story190') === on) return;
    if (!on) p.style.display = 'none';       // 面板剛有東西，會把大畫面往左擠：先藏起來，量到的才是剛剛看到的位置
    const a = sw.getBoundingClientRect();   // 現在看到的位置（上一次還沒演完，就從演到一半的地方接下去）
    p.style.display = '';
    Fit190.stop();
    main.classList.toggle('story190', on);
    if (now === true || !sw.animate || !a.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = sw.getBoundingClientRect();
    if (b.width && (Math.abs(a.width - b.width) > 2 || Math.abs(a.left - b.left) > 2)) {
      sw.classList.add('mv190');
      const an = sw.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` }, { transform: 'none' }], { duration: Fit190.ms, easing: 'cubic-bezier(.4, 0, .2, 1)' });
      an.onfinish = () => sw.classList.remove('mv190');
      Fit190.L.push(an);
    }
    if (!on) for (const id of ['panel', 'feed', 'rooms-strip']) {
      const e = document.getElementById(id); if (!e || sw.contains(e)) continue;   // 手機上紀錄疊在遊戲畫面裡，跟著畫面走
      Fit190.L.push(e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: Fit190.fade, delay: Fit190.wait, easing: 'ease-out', fill: 'backwards' }));
    }
  },
  stop() {
    for (const an of Fit190.L) an.cancel();
    Fit190.L = [];
    document.getElementById('stage-wrap').classList.remove('mv190');
  },
};
if (typeof window !== 'undefined') window.Fit190 = Fit190;
if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
  const p = document.getElementById('panel');
  if (p) { Fit190.sync(); new MutationObserver(Fit190.sync).observe(p, { childList: true }); }
}
