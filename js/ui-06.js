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
//   設定記在 G.autoBuy192 { on, n, by }，跟著周目帶到下一輪；買了什麼寫在當天營業紀錄的開頭（main.js 的 startSim）。
//   2026-12-31：份數多一個「照客人數」（by: true），每天照來多少客人、每道菜會有多少人點自己算（want），熱門的菜多備；包場那天照包場的客人算
const MenuBuy128 = {
  n: 5, MAX: 99, QUICK: [5, 10, 20],
  // 每道菜做 n 份還缺什麼：[{ k, lack, price, can, rare }]
  // v228：留給晚上的食材（State.keepMap）也一起補足；n 給 0 就只算那幾份
  plan(n) {
    const need = State.keepMap();
    if (n) for (const rid of G.menu || []) {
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
    const est = Banquet.parties();
    const rows = list.map(x => {
      const tail = x.can <= 0 ? '<small class="b49-no">今天買不到</small>'
        : x.can < x.lack ? `<small class="b49-no">行商只剩 ${x.can} 份，只買得到 ${x.can} 份</small>`
        : `<small class="b49-buy">${x.rare ? '行商・' : ''}${U.n(x.price)} 文一份，共 ${(x.price * x.can).toLocaleString()} 文</small>`;
      return `<li class="lack">${typeof iconImg === 'function' ? iconImg(x.k, 22) : ''}<span>${U.esc(MenuBuy128.nm(x.k))}</span><span class="b49-q">缺 ${x.lack}・庫存 ${(G.stock && G.stock[x.k]) || 0}</span>${tail}</li>`;
    }).join('');
    const quick = MenuBuy128.QUICK.map(q => `<button class="btn sm ${q === n ? 'on' : ''}" data-act="mb128set" data-n="${q}">${q} 份</button>`).join('');
    const go = !list.length ? '材料都夠了' : !some ? '今天都買不到' : !rich ? `還差 ${U.n(Math.ceil(cost - MenuBuy128.money()))} 文` : `買下（${cost.toLocaleString()} 文）`;
    return `<div class="b49-head"><div><b>今日菜單 ${G.menu.length} 道菜</b><small>預估今天大約 ${est} 桌客人</small></div></div>
      <div class="b49-step"><span>每道備幾份</span><button class="btn b49-pm" data-act="mb128n" data-d="-1" ${n <= 1 ? 'disabled' : ''} aria-label="少一份">－</button><b class="b49-n">${n}</b><button class="btn b49-pm" data-act="mb128n" data-d="1" ${n >= MenuBuy128.MAX ? 'disabled' : ''} aria-label="多一份">＋</button></div>
      <div class="mb128-quick">${quick}</div>
      ${list.length ? `<ul class="b49-ing">${rows}</ul>` : '<p class="b49-note">每道菜的材料都夠做這麼多份了。</p>'}
      ${some && !rich ? `<p class="b49-note bad">銀兩不夠買齊，要把份數調少一點。</p>` : ''}
      <div class="mb246-pay"><p class="b49-sum ${some && !rich ? 'bad' : ''}">合計 <b>${cost.toLocaleString()}</b> 文<small>持有 ${MenuBuy128.money().toLocaleString()} 文</small></p>
      <button class="btn primary b49-go" data-act="mb128go" ${some && rich ? '' : 'disabled'}>${go}</button></div>${MenuBuy128.autoHTML()}`;   // v246：清單很長也不用捲到最下面才按得到「買下」
  },
  // ---------- 每天自動買（v192auto） ----------
  auto() {
    const a = G.autoBuy192 && typeof G.autoBuy192 === 'object' ? G.autoBuy192 : (G.autoBuy192 = { on: false, n: 5 });
    a.n = Number.isFinite(a.n) ? Math.max(1, Math.min(MenuBuy128.MAX, Math.floor(a.n))) : 5;
    return a;
  },
  // 照今天的客人數，每道菜要備幾份：{ 菜: 份數 }。客人挑菜的輕重和預算跟 Sim.placeOrders 一樣，算出來的再多備四分之一加兩份
  want() {
    const b = Banquet.today(), M = (G.menu || []).filter(id => RECIPE[id]), n = {}, likes = Menu164.likes(), seats = Banquet.seats();
    const main = M.filter(id => RECIPE[id].cat !== '茶酒'), drink = M.filter(id => RECIPE[id].cat === '茶酒');
    const types = b ? [{ T: GUEST_TYPES['bq_' + b.id], w: 1 }] : Menu164.guests(), all = types.reduce((s, g) => s + g.w, 0) || 1;
    const tables = Banquet.parties() + G.lodgers.length;   // 住客也會下樓吃飯
    for (const { T, w } of types) {
      const [lo, hi] = T.budget, L = new Set([...T.likes, ...likes]), heavy = id => 1 + RECIPE[id].tags.filter(t => L.has(t)).length * 2.5 + RECIPE[id].tier * 0.3;
      const size = Math.min(b ? seats.reduce((s, x) => s + x, 0) / seats.length : seats.some(x => x >= 4) ? 1.65 : 1.5, T.maxParty || 9), k = tables * w / all;
      const put = (pool, budget, q) => [1.25, 1.7].some(m => {
        const c = pool.filter(id => Sim.price(id) <= budget * m), sum = c.reduce((s, id) => s + heavy(id), 0);
        for (const id of c) n[id] = (n[id] || 0) + q * heavy(id) / sum;
        return c.length > 0;
      });
      for (let i = 0; i < 5; i++) { const g = lo + (hi - lo) * (i + 0.5) / 5; put(main, g, k * size / 5) || put(drink, g, k * size / 5); }
      put(drink, hi, k * Math.min(1, 0.35 + 0.1 * size));
    }
    for (const id of M) n[id] = Math.min(MenuBuy128.MAX, Math.ceil((n[id] || 0) * 1.25 + 2));
    return n;
  },
  // 自動買今天要補到幾份：固定的份數，或照客人數算出來的 { 菜: 份數 }
  autoN() { const A = MenuBuy128.auto(); return A.by ? MenuBuy128.want() : A.n; },
  // 給畫面看的說法：「補到 10 份」或「照客人數備 6～24 份」
  autoText() {
    const A = MenuBuy128.auto(); if (!A.by) return `補到 ${A.n} 份`;
    const v = Object.values(MenuBuy128.want()); if (!v.length) return '照客人數備料';
    const a = Math.min(...v), z = Math.max(...v); return `照客人數備 ${a === z ? a : `${a}～${z}`} 份`;
  },
  autoHTML() {
    const A = MenuBuy128.auto();
    const tog = `<div class="ab192-row"><b>每天開門前自動買</b><span class="s43-seg"><button class="btn sm ${A.on ? '' : 'on'}" data-act="ab192" data-v="off" aria-pressed="${!A.on}">關</button><button class="btn sm ${A.on ? 'on' : ''}" data-act="ab192" data-v="on" aria-pressed="${A.on}">開</button></span></div>`;
    if (!A.on) return `<div class="ab192">${tog}</div>`;
    const n = A.n;
    const quick = MenuBuy128.QUICK.map(q => `<button class="btn sm ${!A.by && q === A.n ? 'on' : ''}" data-act="ab192set" data-n="${q}">${q} 份</button>`).join('') + `<button class="btn sm ${A.by ? 'on' : ''}" data-act="ab192set" data-n="by">照客人數</button>`;
    return `<div class="ab192 on">${tog}
      ${A.by ? `<div class="b49-step"><span>今天每道${MenuBuy128.autoText()}</span></div>` : `<div class="b49-step"><span>每道補到幾份</span><button class="btn b49-pm" data-act="ab192n" data-d="-1" ${n <= 1 ? 'disabled' : ''} aria-label="自動買少一份">－</button><b class="b49-n">${n}</b><button class="btn b49-pm" data-act="ab192n" data-d="1" ${n >= MenuBuy128.MAX ? 'disabled' : ''} aria-label="自動買多一份">＋</button></div>`}
      <div class="mb128-quick">${quick}</div>
      <p class="b49-note">銀兩不夠的話，就買到買不起為止。</p></div>`;
  },
  setAuto(o) {
    const A = MenuBuy128.auto();
    if ('on' in o) A.on = !!o.on;
    if (o.n === 'by') A.by = true;
    else if ('n' in o) { A.n = Math.max(1, Math.min(MenuBuy128.MAX, Math.floor(+o.n) || 1)); A.by = false; }
    MenuBuy128.redraw();
    UI.renderTabBody();   // 菜單頁那行小字跟著改
  },
  // 要買什麼：一份一份、一道一道往上補，補到買不起或份數夠了。n 是每道幾份，或 { 菜: 份數 }。回傳 { buy: { 食材: 份數 }, cost, poor: 有菜因為錢不夠沒補滿, miss: [今天買不到的食材] }
  autoPlan(n) {
    const v = Object.assign({}, G.stock), m = G.market || {}, rare = {}, stop = {}, buy = {}, miss = new Set();
    for (const k in m.rare || {}) rare[k] = m.rare[k].qty;
    const market = (k) => m.prices && m.prices[k] != null;
    let left = MenuBuy128.money(), cost = 0, poor = false;
    // v228：先把留給晚上的補足，剩下的才拿來算菜單（還缺的記成負數，後面買菜單的材料時會先補這幾份）
    const keep = State.keepMap();
    for (const k in keep) {
      v[k] = (v[k] || 0) - keep[k];
      // 行商的貨比較貴，不自動買
      while (v[k] < 0 && market(k)) {
        if (m.prices[k] > left) { poor = true; break; }
        left -= m.prices[k]; cost += m.prices[k]; v[k]++; buy[k] = (buy[k] || 0) + 1;
      }
    }
    const top = typeof n === 'number' ? n : Math.max(0, ...Object.values(n));
    for (let i = 0; i < top; i++) for (const rid of G.menu || []) {
      const r = RECIPE[rid];
      if (!r || stop[rid] || (typeof n !== 'number' && i >= (n[rid] || 0))) continue;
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
  // 照份數買好、扣錢。回傳 { paid: 花了多少, p: autoPlan 的結果 }
  fill(n) {
    const p = MenuBuy128.autoPlan(n), m0 = G.money;
    for (const k in p.buy) {
      if (G.market.prices && G.market.prices[k] != null) State.buy(k, p.buy[k]);
      else for (let i = 0; i < p.buy[k]; i++) UI.buyRare(k);
    }
    return { paid: m0 - G.money, p };
  },
  // 按「開門營業」時呼叫：照設定買好，留一句話給今天的營業紀錄
  runAuto() {
    const A = MenuBuy128.auto();
    if (!A.on || !G.menu || !G.menu.length) return;
    const { paid, p } = MenuBuy128.fill(MenuBuy128.autoN());
    // 提醒視窗按了取消再開一次門：前面買的錢加在一起寫
    const N = MenuBuy128.note && MenuBuy128.note.d === G.day ? MenuBuy128.note : (MenuBuy128.note = { d: G.day, paid: 0 });
    N.paid += paid;
    const t = [];
    if (N.paid) t.push(`自動買了材料，花了 ${U.n(N.paid)} 文。`);
    if (p.poor) t.push(N.paid ? `銀兩不夠，有的菜${A.by ? '沒有備足' : `沒有補到 ${A.n} 份`}。` : '銀兩不夠，今天沒有自動買材料。');
    for (const [w, L] of [['今天買不夠', p.miss.filter(k => p.buy[k])], ['今天買不到', p.miss.filter(k => !p.buy[k])]]) if (L.length) t.push(`${L.map(k => MenuBuy128.nm(k)).join('、')}${w}。`);
    N.t = t.join('');
    if (paid || p.poor) UI.toast(t.slice(0, 2).join(''), p.poor ? 'bad' : 'good');
    if (paid) { UI.renderTop(); UI.renderTabBody(); if (UI.renderFeedPrep) UI.renderFeedPrep(); }
  },
  open() {
    if (!G.menu || !G.menu.length) { UI.toast('今日菜單上還沒有菜'); return; }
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
    Act180.done('in_goods');
    UI.toast(`買好了，花了 ${U.n(res.cost)} 文。${res.miss.length ? `${res.miss.join('、')}今天買不到。` : ''}`, 'good');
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
  REL: { 戀人: '💕', 知己: '🍵', 家人: '🏡', 師徒: '📜', 祖孫: '🧓', 義父: '🛡', 義母: '🛡', 結義: '🍶', 拜把: '🍻', 搭檔: '🎪', 道友: '☯', 方外之交: '📿' },
};
// v215（作者 2026-12-27「圖鑑開啟時有點慢」）：圖鑑一頁有兩三百張小圖，原本全部畫完才顯示視窗。
//   改成先放空位（slot），視窗出來以後再畫：剛打開先畫一下子（畫過的很快，一次就補齊），其餘等快捲到了才畫，每一格畫面只畫一點點，不會卡住
const Pic215 = {
  F: {}, Q: [], ob: null, on: false,
  FIRST: 60, STEP: 20,   // 剛打開時、之後每一格畫面，最多花幾毫秒畫圖
  slot(key, make) { Pic215.F[key] = make; return `<span class="pic215" data-pic="${key}"></span>`; },
  fill(el) {
    if (!el.isConnected) return;
    const f = Pic215.F[el.dataset.pic]; let h = '';
    try { h = f ? f() : ''; } catch (e) { Dbg.err(e, 'pic215'); }
    if (h) el.outerHTML = h; else el.classList.remove('pic215');
  },
  run(root) {
    if (Pic215.ob) Pic215.ob.disconnect();
    Pic215.ob = null; Pic215.Q = [];
    const L = root ? [...root.querySelectorAll('.pic215')] : [], t0 = performance.now();
    const all = typeof IntersectionObserver === 'undefined';
    let i = 0;
    while (i < L.length && (all || performance.now() - t0 < Pic215.FIRST)) Pic215.fill(L[i++]);
    if (i >= L.length) return;
    const ob = Pic215.ob = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { ob.unobserve(e.target); Pic215.Q.push(e.target); }
      Pic215.pump();
    }, { root, rootMargin: '300px 0px' });
    for (; i < L.length; i++) ob.observe(L[i]);
  },
  pump() {
    if (Pic215.on || !Pic215.Q.length) return;
    Pic215.on = true;
    requestAnimationFrame(() => {
      Pic215.on = false;
      const t0 = performance.now();
      while (Pic215.Q.length && performance.now() - t0 < Pic215.STEP) Pic215.fill(Pic215.Q.shift());
      Pic215.pump();
    });
  },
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
    { k: 'ing', name: '食材', ids: () => Object.keys(INGREDIENTS).filter(x => !INGREDIENTS[x].herb), nm: x => INGREDIENTS[x].name, ic: x => ingImg(x, 28), ds: x => Dex128.ingText(x) },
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
    return Object.keys(ENEMIES).filter(k => !fin[k] && !/^echo_/.test(k) && !ENEMIES[k].arena && Hide245.foeOk(k));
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
    if (k === 'item') for (const c of Dex128.ICATS) for (const id of c.ids()) { const got = !!d.item[c.k + ':' + id]; if (got || Hide245.itemOk(INGREDIENTS[id] || CURIOS[id])) out.push({ c: c.k, id, key: c.k + ':' + id, got }); }
    // 專屬信物也是一件飾品（TRINKETS 的 sig_ 開頭，ui-01.js 的 SigT），已經算在道具圖鑑的「專屬信物」，這裡不重複算
    if (k === 'gear') for (const c of Dex128.GCATS) for (const id of Object.keys(c.T())) { const got = !!d.gear[c.k + ':' + id]; if (!c.T()[id].sig && (got || Hide245.itemOk(c.T()[id]))) out.push({ c: c.k, id, key: c.k + ':' + id, got }); }
    return out;
  },
  ingText(x) {
    const I = INGREDIENTS[x];
    return [I.price ? `市價約 ${U.n(I.price)} 文` : '', I.h245 ? '隱藏祕境才有' : I.xian ? '仙家食材' : (I.rare ? '行商偶爾會帶來賣' : '')].filter(Boolean).join('・');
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
  // 掉落：怪物圖鑑裡每一格掉落物都拿到過（first：遇到第一格還沒拿到的就停。成就每兩秒查一次，不用每次把全部妖物的清單算完）
  dropList(first) {
    const B = (G && G.bestiary) || {}, out = [];
    for (const id of Dex128.monIds()) {
      let L = [];
      try { L = Bestiary.dropList(id) || []; } catch (e) { L = []; }
      const d = (B[id] && B[id].d) || {};
      for (const x of L) { out.push({ id, k: x.k, got: !!d[x.k] }); if (first && !d[x.k]) return out; }
    }
    return out;
  },
  weakDone() { const L = Dex128.weakList(); return L.length > 0 && L.every(x => x.got); },
  dropDone() { const L = Dex128.dropList(true); return L.length > 0 && L.every(x => x.got); },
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
    DexGift.check();   // v213：有沒有新的寶箱可以開
  },
  // ---------- 頭目 ----------
  bossIds(raw) {   // raw：載入的時候用（成就），不問隱藏祕境開過沒有
    const fin = typeof FINAL_ENEMIES !== 'undefined' ? FINAL_ENEMIES : {};
    const L = Object.keys(ENEMIES).filter(k => ENEMIES[k].boss && !ENEMIES[k].arena && !/^echo_/.test(k) && (raw || Hide245.foeOk(k)));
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
    let all = 0, here = 0;
    const tabs = DEX128.TABS.map(([k, nm]) => {
      const c = it.find(i => i.key === k) || { have: 0, total: 0 };
      const box = Chest42.readyKeys(k).length;   // v213：這一頁有幾個寶箱可以開
      all += box; if (k === tab) here = box;
      return `<button class="dx128-tab ${k === tab ? 'on' : ''} ${c.total && c.have >= c.total ? 'full' : ''}" data-act="dx128tab" data-k="${k}">${nm}<small>${c.have}/${c.total}</small>${box ? `<i class="dx128-box" title="有 ${box} 個寶箱可以打開"><img src="${Chest42.img('wood', false)}" alt="">${box}</i>` : ''}</button>`;
    }).join('');
    if (tab === 'mon' && typeof body === 'string') body = body.replace(/<h2>📖 怪物圖鑑<\/h2>/, '');
    // 2026-12-17 使用者要求：夥伴、道具、裝備頁的說明欄跟分頁列一起固定在上面，往下滑也看得到，不用滑回去
    const det = tab === 'mate' || tab === 'item' || tab === 'gear' ? '<div id="dx128-detail"><p class="hint">點一格看詳細資料</p></div>' : '';
    return `<div class="dx128"><h2>📖 圖鑑${all > here ? `<button class="btn sm primary dx128-all" data-act="bxChestAll" data-kind="all">寶箱全部打開（${all}）</button>` : ''}</h2><div class="dx128-top"><div class="dx128-tabs">${tabs}</div>${det}</div>${body}</div>`;
  },
  // ic：畫圖示的函式，視窗出來以後才呼叫（Pic215）
  card(key, got, ic, nm, extra) {
    return `<button class="dx128-c ${got ? 'got' : 'unk'} ${Dex128.sel === key ? 'on' : ''}" data-act="dx128pick" data-k="${key}">${got ? `<span class="dx128-ic">${ic ? Pic215.slot(key, ic) : ''}</span>` : '<span class="dx128-ic dx128-q">？</span>'}<b>${got ? U.esc(nm) : '？？？'}</b>${extra || ''}</button>`;
  },
  sec(name, L, cards, box) { return `<h3 class="dx128-h">${name}<small>${L.filter(x => x.got).length}/${L.length}</small>${box ? Chest42.chestBtn(box, true) : ''}</h3><div class="dx128-grid">${cards}</div>`; },
  body(tab) {
    if (tab === 'dish') return `<div class="dx128-body dx128-dish">${Chest42.trackHTML('dish')}${UI.dishBookHTML()}</div>`;
    if (tab === 'mate') {
      const L = Dex128.list('mate');
      const cards = L.map(x => { const ri = x.got ? Dex128.relIcons(x.id) : ''; return Dex128.card('m:' + x.id, x.got, typeof portraitURL === 'function' && typeof LOOKS !== 'undefined' && LOOKS[x.id] ? () => `<img class="pt small" src="${portraitURL(LOOKS[x.id], 3)}" alt="">` : null, COMPANIONS[x.id].name, ri ? `<span class="dx128-rel">${ri}</span>` : ''); }).join('');
      // 圖示說明：只列出現過的關係
      const used = [...new Set(L.filter(x => x.got).flatMap(x => Dex128.relOf(x.id)))];
      const legend = used.length ? `<p class="dx128-relkey">${used.map(t => `${DEX128.REL[t] || DEX128.REL['家人']} ${U.esc(t)}`).join('　')}</p>` : '';
      return `<div class="dx128-body">${Chest42.trackHTML('mate')}${legend}<div class="dx128-grid mate">${cards}</div></div>`;
    }
    if (tab === 'item' || tab === 'gear') {
      const L = Dex128.list(tab), cats = tab === 'item' ? Dex128.ICATS : Dex128.GCATS;
      const sec = (c, name, sub, k) => {
        const cards = sub.map(x => {
          if (tab === 'item') return Dex128.card(x.key, x.got, () => c.ic(x.id), c.nm(x.id));
          const d = c.T()[x.id];
          return Dex128.card(x.key, x.got, () => c.ic(d), d.name);
        }).join('');
        return Dex128.sec(name, sub, cards, DexGift.boxOf(tab, c.k + (k ? '/' + k : '')));
      };
      // v211：兵器、防具照種類分段，同一段照品階排；沒有種類的放最後
      const KD = { w: typeof KIND211 !== 'undefined' ? KIND211 : null, a: typeof ARM211 !== 'undefined' ? ARM211 : null };
      const secs = cats.map(c => {
        const sub = L.filter(x => x.c === c.k), K = tab === 'gear' ? KD[c.k] : null;
        if (!sub.length) return '';
        if (!K) return sec(c, c.name, sub);
        const T = c.T(), by = {};
        for (const x of sub) { const k = K[T[x.id].kind] ? T[x.id].kind : ''; (by[k] = by[k] || []).push(x); }
        return [...Object.keys(K), ''].filter(k => by[k]).map(k => sec(c, k ? `${c.name}・${k}` : `${c.name}・其他`, by[k].sort((a, b) => T[a.id].tier - T[b.id].tier), k || '-')).join('');
      }).join('');
      return `<div class="dx128-body">${Chest42.trackHTML(tab)}${secs}</div>`;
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
      const relTx = rel.length ? `<div class="dx128-relline">曾經成為：${rel.map(t => `${DEX128.REL[t] || DEX128.REL['家人']} ${U.esc(t)}`).join('、')}</div>` : '';
      return box(typeof portraitURL === 'function' && LOOKS[id] ? `<img class="pt" src="${portraitURL(LOOKS[id], 4)}" alt="">` : '', U.esc(C.name) + (C.title ? `<small>${U.esc(C.title)}</small>` : ''), (typeof Roster !== 'undefined' && Roster.badge ? Roster.badge(id) : '') + relTx, Gender.tx(C.bio || '', 'narr'));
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
      const only = g.only ? '・專屬：' + g.only.map(x => !Mask.seen(x) ? '？？？' : (COMPANIONS[x] ? COMPANIONS[x].name : x)).join('、') : '';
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
    Pic215.run(document.querySelector('.modal-body'));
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
  Dex128.bossAchv = (id) => {   // battle-12 的隱藏首領也叫這個
    const nm = Dex128.bossName(id);
    const seen = () => !!(typeof G !== 'undefined' && G && ((G.bestiary && G.bestiary[id]) || Dex128.won(id)));
    add({ id: 'boss_' + id, cat: 'boss', icon: '👺', name: `降伏・${nm}`, desc: `打倒${nm}`, secret: () => !seen(), test: () => !Dex128.busy() && Dex128.won(id) });
    add({ id: 'bossq_' + id, cat: 'boss', icon: '⚡', name: `速戰・${nm}`, desc: `${DEX128.FAST} 回合內打倒${nm}`, secret: () => !seen(), test: () => !Dex128.busy() && Dex128.fast(id) });
  };
  Dex128.bossIds(true).forEach(Dex128.bossAchv);
})();

// ===== [v136desk] 電腦版也有「到最上面／到最下面」的懸浮按鈕（Desk136） =====
// ・2026-12-17 使用者要求：手機直式本來就有 Top44（inn-03）、Bot114（v114ui），電腦版也要能快速往上、往下
// ・電腦版捲動的是各個面板（右邊的分頁內容、夜晚面板、紀錄、彈出視窗），不是整頁，
//   所以兩顆按鈕跟著「滑鼠最近停過、可以捲動的那一塊」，貼在那一塊的右下角；還沒停過就用夜晚面板或分頁內容
// ・開著彈出視窗時只管視窗裡面；離頂端超過 200 才有「往上」，離底部超過 200 才有「往下」
// ・對話、慶祝畫面、戰鬥和探索畫面開著時不顯示；手機直式（Mob42.portrait）照舊用原本那兩顆
// ・v217（2026-12-27 介面評測）：原本貼在內容的右下角，會蓋住「打造」「交談」「裝備」，變淡了也還點得到。
//   面板或視窗下面（夜晚在上面）有固定的按鈕列、左邊又空著，就橫著放在那裡（bar）；沒有的話才貼右下角，停下來就收起來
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
  bar(t) {
    const box = t.closest('.modal-box');
    const b = box ? box.querySelector(':scope > .modal-btns') : t.closest('#panel') ? document.querySelector('#panel .actions') : null;
    const r = b && b.getBoundingClientRect(); if (!r || r.height < 34 || r.top < 0 || r.bottom > window.innerHeight + 2) return null;
    let x = r.right;
    for (const e of b.children) { const q = e.getBoundingClientRect(); if (q.width) x = Math.min(x, q.left); }
    return x - r.left >= 84 ? r : null;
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
    const r = t.getBoundingClientRect(), bar = Desk136.bar(t), px = (n) => Math.max(4, Math.round(n)) + 'px';
    b.classList.toggle('dock', !!bar);
    b.style.left = bar ? px(bar.left + 10) : 'auto';
    b.style.top = bar ? px(bar.top + (bar.height - 32) / 2) : 'auto';
    b.style.right = bar ? 'auto' : px(window.innerWidth - r.right + 10);
    const pay = bar ? null : t.querySelector('.mb246-pay');   // 「買下」留在最下面那一條的時候，箭頭往上放，不壓在按鈕上
    b.style.bottom = bar ? 'auto' : px(window.innerHeight - Math.min(r.bottom, window.innerHeight) + 10 + (pay ? pay.offsetHeight : 0));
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
    document.addEventListener('animationend', Desk136.sync, true);   // v217：視窗彈出來的動畫結束就對好位置，不用等下一次檢查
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
  const AWAY = /(溪邊|溪上|溪中央|船上|小船|燈街|燈會|街市|集市|市集|林子|樹林|林間|山上|山裡|山腰|山頂|山路|崖邊|崖上|河邊|河上|湖邊|湖上|廟裡|廟前|墳前|墳邊|鎮上(?!的)|鎮東|鎮西|鎮口|渡口|碼頭|橋上|官道|京城|城裡|摘星台|劍心崖|青丘|後山|祕境|秘境|地底|洞裡|洞口|草地|田野|屋頂上|亂葬崗|山腳|老家|夜市|船頭|河口|橋頭|鎮外|亂石堆|熔岩|縣衙|公堂|土坡|當鋪|山門|劍冢|村口|菜市|牌坊|驛道)/;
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
    [/符/, 'talisman'], [/(劍|刀|匕首)/, 'blade'], [/箭/, 'arrow'], [/錘/, 'hammer'], [/(錢袋|銅板|銅錢|銀子|銀兩|元寶|私房錢|酒錢|錢)/, 'coin'],
    [/(杯|茶碗)/, 'cup'], [/(酒壺|酒罈|酒|罈)/, 'wine'], [/(碗|麵|湯|粥|饢|餅|包子|點心|飯)/, 'bowl'], [/(桃|果子|梨|柿)/, 'fruit'],
    [/(花|桂)/, 'flower'], [/(信|紙|字條|藥方|帖|單子|名單|畫像|地圖)/, 'paper'], [/(筆記|帳冊|冊子|書|玉簡)/, 'book'],
    [/(靈芝|藥草|草藥|人參)/, 'herb'], [/(罐|鍋|蜂蜜|甕|壺)/, 'jar'], [/(燈籠|燈)/, 'lamp'], [/(槳|竿|棍|杖)/, 'pole'],
    [/(牌|玉佩|鐲|簪|鈴|印章|鑰匙|戒指)/, 'token'], [/(包|袋|盒|布老虎)/, 'bundle'],
  ];
  const kindOf = (s) => { for (const [rx, k] of KIND) if (rx.test(s || '')) return k; return null; };
  const NEG = /(不|沒|別|沒有|不要|不會|不敢|不肯|不想)$/;
  const ME = /(你|妳|\{P\})/;
  const SMITH149 = ['tie', 'shan', 'aishan', 'xiefu'];   // v149：會打鐵的人（v234：三位各擅長一類的，加上謝夫）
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
    { g: 'body', pose: true, rx: /(跪了下來|跪下|跪在|跪倒|磕了(三個|一個|幾個)?頭|磕頭|蹲了下來|蹲下)/, act: (who) => [['kneel', who]] },
    { g: 'body', pose: true, rx: /(滑坐在地|坐倒在地|坐在地上|癱坐|席地而坐)/, act: (who) => [['floor', who]] },   // v214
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
  // v198：台詞裡的 {她|他}、{你} 記號拿掉以後的樣子（男主角版）。關鍵句寫「她把人交給……」「你也加兩勺」也對得到
  // {季:春|夏|秋|冬} 換成現在這一季的字（跟 Gender.tx 一樣）
  const bare = (t) => (t.indexOf('{') < 0 ? t : t.replace(/\{季:([^{}]*)\}/g, (_, a) => a.split('|')[State.season()] || '').replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '$1').replace(/\{你\}/g, '你'));
  const rxHit = (rx, t) => rx.test(t) || (t.indexOf('{') >= 0 && rx.test(bare(t)));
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
      if (typeof Explore !== 'undefined' && Explore.run && Game.phase === 'explore' && !Stage140.out) return false;
      return true;
    },
    // v233：沒有寫在演出表裡的獨處場面也藏旁人：告白（開頭放告白曲的），和下面這幾場感人的
    //   一項是 [開頭那幾句裡的字, 大家在哪一句慢慢出現（不寫就是演完才出現）]
    LONE: [
      ['你又拿起叔父八月初一寄來的那封厚信封'], ['你把那張圖紙拿到燈下'], ['封面寫著「青石村賑糧」'], ['抱著那口舊銅鍋'], ['老婆婆打聽了三年，才打聽到阿蓮在這裡'],
      ['用一口大鐵鍋燉了滿滿一鍋辣魚'], ['胡九娘坐在靠窗那桌，酒都沒開'], ['袖口多了兩塊泥'], ['莫回請溫荷到大堂坐下'], ['門口有人在蹬鞋底的泥'], ['海若推開門走了進來，頭髮還在滴水'],
      ['秋水坐在後院補網。槐伯拄著鋤頭走過來'], ['盯著門上掛的那把小鐮刀'], ['手裡提著一只舊砂鍋', /那只舊砂鍋就這麼/],
    ],
    lone(lines) {
      if (lines.slice(0, 3).some((l) => l && l.heart233)) return true;
      const head = lines.slice(0, 5).map(txt).join('\n'), L = Play140.LONE.find((x) => head.includes(x[0]));
      return L ? L[1] || true : false;
    },
    // 找演出表
    find(lines, tag) {
      // v144（2026-12-18 使用者要求「跟住客的閒聊直接顯示他們的房間畫面就可以了，不用走進來走出去」）：
      //   夜裡按住客、樓上傳說訪客的「交談」，那個人有客房：直接切到客房演，聊完切回大堂。
      //   比下面的專屬演出表優先（傳說訪客原本是從樓上走下來、說完再上樓）；沒有客房的（踢館對手上門之類）照舊
      if (Play140.roomOf(tag)) return Play140.ROOM;
      if (P.roomHold && P.roomOn) return Play140.ROOM;   // v149：同一次交談的下一段對話（選完選項以後）：接著在客房演
      // v197：節日第二輪以後的內容（同一個標籤、不同的故事）先照台詞找
      const head = lines.slice(0, s0Len(lines)).map(txt).join('\n');
      for (const s of Play140.S) if (s.first && rxHit(s.when, head)) return s;
      for (const s of Play140.S) {
        if (s.tag && tag && (s.tag instanceof RegExp ? s.tag.test(tag) : [].concat(s.tag).includes(tag))) return s;
      }
      const all = head;
      for (const s of Play140.S) {
        if (!s.when) continue;
        if (s.when instanceof RegExp ? rxHit(s.when, all) : (typeof s.when === 'function' && s.when(lines, tag))) return s;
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
        for (const e of Stage140.S.ents) if (e.id && need.has(e.id) && !e.gone && !e.leaving && e.path.length && !e.back155) {
          // v232：正要走回二樓的少掌櫃，已經離開剛才演戲的地方：不停在半路，走回剛才那裡，有人站了就站到櫃檯（toHall）
          if (e.id === 'player' && e.from231 && e.target && e.target.x >= SCENE.F2 && Math.hypot(e.x - e.from231.x, e.y - e.from231.y) > 4) e.mid231 = e.from231;
          e.path = []; e.target = null;
        }
        // v157：上一段演完正要上樓、回灶房的夥伴，這一段也要說話：停下來，不走掉再從門口走回來
        for (const e of Stage140.S.ents) if (e.id && e.id !== 'player' && need.has(e.id) && !e.gone && e.leaving && e.rel) { e.leaving = false; e.rel = false; e.alpha = 1; e.path = []; e.target = null; }
        for (const e of Stage140.S.ents) delete e.back155;
        Stage140.keepOff(need);   // v232
      }
      // v233（作者 2026-12-28）：獨處、感人的場面，演出表寫 alone，站在客棧裡的其他人先藏起來，這一段演完再慢慢出現（art-07 的 hushStep）。
      //   alone: true 只留這一場說話的人和少掌櫃；with: [還要留著的人]；alone: /句子/ 是演到那一句大家就慢慢出現
      p.alone = (s && s.alone) || Play140.lone(lines);
      if (p.alone) Stage140.S.hush = { cast: new Set(['player', ...spk, ...((s && s.with) || [])]), back: false };
      else if (Stage140.S.hush) Stage140.S.hush.back = true;
      if (s && s.extras) for (const id in s.extras) Stage140.look(id, s.extras[id]);
      Stage140.S.min = !Stage140.out && s && s.min != null ? s.min : null;   // v218：夜探途中演的，時間照這一趟走到幾點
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
      if (!p.gather && /^(f1|kitchen|away)$/.test(p.scene)) p.hall = Play140.toHall();   // v231
      p.anch = (p.placed || []).map((x) => x[0]);
      if (s && s.start && !s.start.some((a) => a[0] === 'scene' || Play140.mentions(a, 'player'))) for (const a of s.start) if (a[0] === 'put' && typeof a[1] === 'string' && a[1] !== 'player') p.anch.push(a[1]);
      return p;
    },
    // v231（作者 2026-12-28：「劍無歸在一樓對話，雲生沒有出現」「秋水跟阿牛一起往上走到二樓」）：
    //   少掌櫃待命的位置在二樓（二樓跑堂、二樓表演台），這一場在大堂演：先從樓梯走下來，站到櫃檯（有人顧櫃檯就站旁邊）。
    //   以前只有踢館開場和大家站在一起的那幾種（gather）會讓他下樓，其他的都是他留在樓上，寫 ['near', 'player', …] 的客人跟著走上二樓。
    //   在開場的時候就改好位置，後面不管是演出表還是自動規則，都會照他要走到的地方排站位。上一段演完正要走上樓、還在樓梯上的，也走回來
    toHall() {
      const S = Stage140.S, e = Play140.ent('player');
      if (!e || S.scene !== 'f1') return false;
      const up = e.x >= SCENE.F2, mid = e.mid231; e.mid231 = null;
      if (!up && !mid && !(e.x < 36 && e.y < 120)) return false;
      e.pose = null; e.seat = null; e.path = [];
      if (up && P.br232) { const q = Stage140.stand(); e.x = q.x; e.y = q.y; return true; }   // v232：兩段中間畫面暗下來過，亮起來就已經站在櫃檯，不重走一次樓梯
      if (up) { e.x = 22; e.y = 50; }   // 直接從一樓看得到的樓梯頂走下來，不先走完二樓那一段看不見的路
      const b = { jobs: [], cb: null, bg: true }; S.batches.push(b);
      const free = mid && !up && !S.ents.some((q) => { const at = q.path.length && q.target ? q.target : q; return q !== e && !q.gone && Math.abs(at.x - mid.x) < 13 && Math.abs(at.y - mid.y) < 10; });
      Stage140.start(b, [['go', 'player', free ? { x: mid.x, y: mid.y } : Stage140.stand(), { run: true }]]);
      return true;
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
        if (p.hall) { if (w === 'narr' && !choices) A.with.push(['still', 'player']); else sw.push(['still', 'player']); }   // v231：旁白開場，邊走下樓邊看第一句；一開場就有人說話的，等他走到
      }
      if (p.alone instanceof RegExp && Stage140.S.hush && rxHit(p.alone, t)) Stage140.S.hush.back = true;   // v233
      // 演出表的 cue
      if (s && s.cue) s.cue.forEach((c, k) => {
        if (p.fired[k]) return;
        const m = c[0];
        const hit = m instanceof RegExp ? rxHit(m, t) : typeof m === 'number' ? m === i : typeof m === 'string' && m[0] === '@' ? w === m.slice(1) && !p.said[w] : typeof m === 'function' ? m(line, i, p) : false;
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
      if (choices && A.with.length) { A.pre.push(...A.with); A.with = []; }   // 有選項的句子一律先演完才顯示：演到一半就按選項的話，對話會停在那一句走不下去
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
        ['call', () => { sc = Stage140.S.scene || 'front'; keep = Stage140.S.ents.filter((e) => e.id && !e.gone && !e.leaving && !e.diner && !who.includes(e.id)).map((e) => [{ 'p:g1gate': 'p:g1open', 'p:g1ward': 'p:g1lit' }[e.id] || e.id, { x: Math.round(e.x), y: Math.round(e.y) }, e.face]); return []; }],
        ['scene', 'xian_well', { [who[0]]: 'wellL', [who[1]]: 'well', [who[2]]: 'wellR' }],
        ['face', who[0], 'R'], ['face', who[2], 'L'],
        ...fx, ['wait', 2.2],
        ['call', () => [['seq', ['scene', sc, Object.fromEntries(keep.map((q) => [q[0], q[1]]))], ...keep.map((q) => ['face', q[0], q[2] < 0 ? 'L' : 'R'])]]],
      ];
    },
    // v198：天上的金色裂痕換成哪一種（art-08 的 g1rift、g1gate、g1open、g1shut，null 是沒有）；wx 寫 'snow' 就下雪
    sky(k, wx) {
      return [...['g1rift', 'g1rift2', 'g1gate', 'g1open', 'g1shut'].map((x) => ['hide', 'p:' + x]), ...(k ? [['put', 'p:' + k, { x: 160, y: 4 }]] : []),
        ...(wx ? [['call', () => { Fest197.set({ wx }); }]] : [])];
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
      const sc = p.scene, o = p.s && p.s.open;
      // v236：演出表寫了 open（一開場誰在哪裡、面向哪裡、坐著還是跪著）和 flag（一亮起來就要有的記號）：換場景的時候就放好，不等畫面亮了才跳出來。
      //   兩段中間畫面正黑著（br232），直接換過去，不讓大堂閃一下
      if (o) return [P.br232 ? ['call', () => { Stage140.swap(sc, o, p.s.flag); return []; }] : ['scene', sc, o, null, p.s.flag]];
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
      const busy = (x, y) => S.ents.some((e) => !e.gone && e.id !== id && Math.abs((e.target && e.path.length ? e.target.x : e.x) - x) < 12 && Math.abs((e.target && e.path.length ? e.target.y : e.y) - y) < 10);   // v216：上下差不到半個身子也算疊在一起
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
      if (!L.length && !R.length) return Play140.toHall() ? [['still', 'player']] : [];   // v231：沒有人要站在一起，少掌櫃自己從二樓下來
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
        && !others.some((e) => Math.abs(e.x - x) < 12 && Math.abs(e.y - y) < 10);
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
      if (S.hush) S.hush.back = true;   // v233：藏起來的人慢慢出現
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
          if (e.look && e.look.prop197) { acts.push(['fade', e.id, { quiet: true }]); continue; }   // v204（作者 2026-12-24：青苗的藤蔓走出房門才繼續劇情）：放上場的東西（藤蔓、鏢旗、茶壺……）不是人，原地收掉，不走出店門
          acts.push(['out', e.id, Play140.lodger(e.id) ? { to: 'stairs' } : {}]);   // 住在樓上的訪客回房
        }
      }
      const done = () => {
        P.fin = 0; Play140.block(false);
        if (Stage140.out) { Stage140.reset(); Explore.fade = 1; } else Stage140.release();   // v218：夜探途中演的，直接回到夜探的畫面
        if (cb) cb();
      };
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
        if (L.bridge140) L.bridged140 = true;   // v236：這一段自己寫了轉場的字
        Play140.bridge(list[i - 2], go, L.bridge140 || null, L);   // v160：把下一段也交給轉場字，同一個人接著開口就不寫「跟某某說完話以後」
      };
      return step();
    },
    // v236（作者 2026-12-29「全部一起裝」）：戀人結局最後一起出遊的那一段，從年底的長對話裡切出來自己演一場：
    //   story-03 的 ['scene', 樓層, 夥伴, 後面有幾句, 演完轉回來寫的字]。前面轉場寫「那個雪夜之後，你們一起去了……」，演完還有話沒說完的，再轉回那個雪夜。
    //   舞台不能演的時候（標題畫面重看結局、關掉演出）不切，照舊由 story-03 的 Scene30 換整張背景
    trip(lines) {
      const k = lines.findIndex((l) => Array.isArray(l) && l[0] === 'scene' && l[3] > 1); if (k < 1) return;
      const e = k + 1 + lines[k][3]; if (!(Stage140.MAP['out_' + lines[k][2]] || Stage140.MAP[lines[k][1]]) || !lines[k + 1]) return;   // 拾光的兩個地方不叫 out_（v238）
      const go = lines.slice(k + 2, e), rest = lines.slice(e);
      go.bridge140 = txt(lines[k + 1]).replace(/[—　]/g, ''); if (rest.length) rest.bridge140 = lines[k][4] || '回到那個雪夜……';
      const segs = lines.segs = [lines.slice(0, k), go, rest].filter((L) => L.length);
      // 感情結局的曲子（audio-01 的 v33music）是寫在那一句上、那一段說完就收：後面幾段接著放同一首，中間轉場也不收
      const s = lines.slice(0, k).reverse().find((l) => l && l.bgm !== undefined); if (!s || !s.bgm) return;
      const put = (L, i, o) => { L[i] = Object.assign([...L[i]], { bgm: L[i].bgm, keepBgm: L[i].keepBgm }, o); if (L[i].bgm === undefined) delete L[i].bgm; };
      segs.forEach((L, j) => { if (j) put(L, 0, { bgm: s.bgm }); if (j < segs.length - 1) put(L, L.length - 1, { keepBgm: true }); });
    },
    // 等前一段演完（走出店門、回房、走回原位），再轉場
    //   v149：txt 有給就用它（早上連著兩段劇情，後一段寫了 bridge：元宵節市集演完「買完菜，回到客棧以後……」）
    bridge(prev, go0, txt, next) {
      P.br = Date.now();   // v150：轉場中（等前一段的人走完、畫面暗下來），接下一段時清掉
      const go = () => { P.br = 0; P.br232 = true; try { return go0(); } finally { P.br232 = false; } };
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
      const nm = (id) => { if (String(id).startsWith('o:')) return id.slice(2); if (COMPANIONS[id] && !Mask.known(id)) return ''; try {   /* v243：還沒報名字的不寫 */ return State.name(id); } catch (e) { return (typeof COMPANIONS !== 'undefined' && COMPANIONS[id] && COMPANIONS[id].name) || ''; } };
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
        Play140.block(false); document.getElementById('st140').onclick = null;
        try { go(); } finally {
          setTimeout(() => { el.classList.add('out'); setTimeout(() => { if (el.classList.contains('out')) el.classList.remove('show', 'out', 'ready'); }, 650); }, 150);
        }
      };
      el.onclick = () => { if (el.classList.contains('ready')) fire(); };
      // v200：變暗的時候最上面那一列和面板也先擋住（不然按「客棧 Lv」叫得出準備頁，劇情還沒演完就能開門營業，那一天還能再開一次門），點哪裡都等於點轉場
      Play140.block(true); document.getElementById('st140').onclick = el.onclick;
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
        if (!br && prev) br = Fest196.back(prev.id);   // v196：前一段在外面過節，先寫回到客棧
        Object.defineProperty(c, 'lines', { get() { P.tag = ev.id; const x = Seen197.s(br ? ev.lines.slice() : ev.lines, Seen197.MAIN.test(ev.id) ? null : 'd:' + ev.id); if (br) x.bridge140 = br; return x; }, configurable: true });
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
      Sky242.open(lines);   // v242：天氣先換成這一場要的（ui-08）
      if (Array.isArray(lines) && !lines.segs && Play140.ok()) Play140.trip(lines);   // v236
      // v141：分好段的連播（lines.segs）：一段一段演，中間轉場
      if (Array.isArray(lines) && Array.isArray(lines.segs) && lines.segs.length > 1 && Play140.ok()) return Play140.segs(lines, onDone);
      const tag = P.tag || P.btn; P.tag = null;
      if (P.cur) { const old = P.cur; P.cur = null; old.dead = true; Play140.showBox(); }
      if (!Array.isArray(lines) || !lines.length || !Play140.ok()) { Stage140.out = false; return d0.apply(this, arguments); }
      let p = null;
      try { p = Play140.make(lines, tag); } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      if (!p) { Stage140.out = false; return d0.apply(this, arguments); }
      P.cur = p; p.pending = true;
      const done = onDone;
      try {
        return d0.call(this, lines, function () {
          const self = this, args = arguments;
          p.dead = true; Play140.showBox(); Sky242.after();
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
      p.at = d.i; Act180.line(d);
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
      if (Cg233.hold(UI.dlg)) return;   // v233：下一句要換回小人演：先把 CG 退乾淨再翻頁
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
  [/吃早飯，阿蓮端了一碗熱甜湯|剛坐下來，阿蓮端了一碗熱甜湯/, [['item', 'lian', 'bowl', 6], ['go', 'lian', { x: 226, y: 126 }], ['seq', ['go', 'yaoguang', ['seatR', 0]], near184('lian', 'yaoguang', 17, 5), ['give', 'lian', 'yaoguang', 'bowl']]]],
  [/抬起頭。「喀」的一聲/, [['face', 'yan', 'R'], ['flash', '#d8ecff', 0.5], ['item', 'yaoguang', 'bowl', 1.6]]],
  // 劍無歸上門：從她旁邊走過去
  [/經過.*吃早飯的那一桌/, [['seq', near184('yan', 'yaoguang', -4, 18), ['flash', '#d8ecff', 0.5], ['item', 'yaoguang', 'bowl', 1.6]]]],
  [/險些滅了/, [['tremble', 'yaoguang', 1.4], near184('lian', 'yaoguang', 17, 5, { run: true })]],
  [/他往後退了一步/, [['seq', ['go', 'yan', { x: 40, y: 164 }], ['face', 'yan', 'R']]]],
  [/他退得越遠，那點光就越亮/, [['glow', 'yaoguang', '#c8d8ff', 2.4]]],
  // 留劍無歸
  [/^嗯！摘星台離天上近/, [['go', 'yaoguang', 'midL'], ['face', 'yaoguang', 'player']]],
  [/先退到院子的另一頭，等她走遠了/, [['out', 'yan'], ['seq', ['wait', 0.8], ['out', 'yaoguang'], ['in', 'yan', 'inside']]]],
  [/把那串糖葫蘆包好/, [['seq', ['go', 'yan', 'deskF'], ['item', 'yan', 'bundle', 1.6]]]],
  [/他關上門，在窗邊坐了下來/, [['go', 'yan', ['seat', 0]]]],
  // 留瑤光
  [/這罐茶葉帶著/, [['seq', ['go', 'lian', { x: 58, y: 160 }, { run: true }], ['give', 'lian', 'yan', 'jar']]]],
  [/劍無歸提著那罐茶葉走出大門/, [['out', 'yan']]],
  [/心口的光亮了起來/, [['glow', 'yaoguang', '#c8d8ff', 3]]],
  [/甜湯一點都不甜了/, [['droop', 'yaoguang', 2.4]]],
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
  [/呂布左閃右閃/, [toss184(4)]],
  [/那是上個月才買的盤子/, [['jump', 'lian']]],
  [/謝夫，停！/, [['call', () => { const W = gate184(); return [['seq', ['go', 'player', { x: W.xiefu.x + (W.lubu.x > W.xiefu.x ? 19 : -19), y: W.xiefu.y + 6 }], ['face', 'player', 'xiefu']]]; }]]],
  [/所有人都轉過頭/, [['call', () => [['face', Stage140.S.ents.filter((e) => e.id && e.id !== 'lubu' && !e.gone).map((e) => e.id), 'lubu']]]]],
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
  [/馬蹄聲往北邊遠了/, [['out', 'lubu']]],
  [/謝夫走回灶台前面/, [['go', 'xiefu', 'stove']]],
  // 留呂布
  [/你把偃甲心核放回謝夫的胸口/, [['seq', ['give', 'player', 'xiefu', 'token'], ['glow', 'xiefu', '#7af0e8', 1.8], ['bow', 'xiefu']]]],
  [/謝夫又回過頭，把一條摺得方方正正的抹布/, [['seq', ['go', 'xiefu', 'inside'], ['go', 'lian', { x: 58, y: 162 }], ['give', 'xiefu', 'lian', 'paper']]]],
  [/謝夫回偃師地宮去了/, [['out', 'xiefu']]],
  [/吾是不是闖大禍了/, [['droop', 'lubu', 2]]],
  [/他在門口站了好一會兒/, [['seq', ['go', 'lubu', 'inside'], ['wait', 0.4], ['face', 'lubu', 'player']]]],
];
//  早上在樓上醒來的（先當客人住下來的那位）從樓梯下來；在店裡的那位先坐好、或在灶房忙
const home184 = (k) => () => {
  const v = (Pair184.guest(k) || [])[1];
  return k === 'star' ? (v === 'yan' ? [['put', 'yaoguang', ['seatR', 0]]] : [['put', 'yan', ['seat', 0]]]) : v === 'xiefu' ? [['put', 'lubu', 'kitchen']] : [['put', 'xiefu', 'stove']];
};
//   v216：直接走到第一句要站的地方（原本先走到中間，又被叫去別處，繞了一大圈）
const first184 = (k) => ['call', () => { const v = (Pair184.guest(k) || [])[1]; return v ? [['in', v, k === 'gate' ? gate184()[v] : v === 'yan' ? ['near', 'yaoguang', -4, 18] : 'L2', { from: 'stairs' }]] : []; }];
//  v231（作者 2026-12-28：「劍無歸來訪的劇情，再更有滄桑感跟神秘感一點」）：劍無歸上門（legends.js 的 LEGENDS.yan.intro）。
//    不從大門走進來：少掌櫃點完燈抬起頭，他已經站在門裡。走路、上樓都沒有腳步聲。瑤光已經在客棧、兩人接著起衝突的那一版也用這張表
const YAN231 = [
  [/^天剛亮，溪上的霧漫到了門檻邊/, [['put', 'p:g4door', { x: 34, y: 206 }], ['seq', ['go', 'player', 'desk', { run: true }], ['item', 'player', 'lamp', 1.8]]], 'with'],
  [/^再抬起頭，門裡已經站著一個人/, [['seq', ['show', 'yan', 'inside'], ['silent', 'yan'], ['face', 'yan', 'player'], ['face', 'player', 'yan'], ['wait', 0.5]]], 'pre'],
  [/肩上落著一層霜/, [['glow', 'yan', '#e8f4ff', 3], ['seq', ['go', 'yan', 'deskF', { slow: true }], ['face', 'yan', 'player']]], 'with'],
  [/^他在櫃檯上放了一枚銅錢/, [['give', 'yan', 'player', 'coin']], 'with'],
  [/那柄斷劍，忽然自己響了一聲/, [['flash', '#d8ecff', 0.8], ['jump', 'player'], ['seq', ['wait', 1.1], ['droop', 'yan', 3]]], 'with'],
  [/^這是你的劍？/, [['item', 'player', 'blade', 7]], 'pre'],
  [/^一開始我還數日子/, [['face', 'yan', 'L']], 'with'],
  [/^那這柄劍，你要拿回去嗎/, [['face', 'yan', 'player']], 'with'],
  [/^先放你那裡/, [['headshake', 'yan']], 'with'],
  [/^茶送到房裡就好/, [['fade', 'p:g4door']], 'with'],
  [/^他往樓上走。/, [['out', 'yan', { to: 'stairs' }]], 'with'],
];
// v237：劇情 CG（ui-07 的 Cg233）蓋著畫面的那一句，先把底下的人擺到圖演完以後該站的地方，圖退掉的時候才接得上
const UNDER237 = (re, acts, sec = 1.4) => [re, [['call', () => [['seq', ['wait', sec], ...acts]]]], 'with'];   // sec：圖等小人演一下才出來的，晚一點再擺
const FLOW237 = (acts) => [['call', () => Play140.H.flow(acts)]];   // Play140.H 在下面才有，演的時候才拿
const PLAY140 = [
  // —— v184 傳說夥伴二選一：劍無歸和瑤光（劍氣會讓瑤光心口的光變暗）、謝夫和呂布（撞壞地宮大門），文字在 story-11 的 v184pair ——
  //   剛上門就起衝突的：前半場是原本的上門介紹（legends.js），照自動規則演，從衝突那一句起照這裡的站位
  { when: (L, tag) => /^legend_/.test(tag || '') && L.some((l) => /心口的光晃了兩下/.test(l[1])), scene: 'f1', prep: home184('star'), manual: /「喀」的一聲|阿蓮端了一碗熱甜湯/, cue: [...YAN231, ...STAR184] },
  { when: (L, tag) => /^legend_/.test(tag || '') && L.some((l) => /有入侵者！有入侵者/.test(l[1])), scene: 'f1', prep: home184('gate'), manual: /哐啷|嘴裡咬著一個饅頭/, cue: [[/客棧大門差點被整扇撞飛/, [['in', 'lubu', 'inside', { run: true }]]], ...GATE184] },
  { tag: 'pair_star_clash', auto: false, gx: true, start: [['put', 'player', 'mid'], ['put', 'lian', 'midR'], ['call', home184('star')], first184('star')], cue: STAR184 },
  { tag: 'pair_star_inv', cue: [
    [/倒了兩杯，一杯推/, [['item', 'yan', 'cup', 2]]],
    [/你寫了一封短短的信/, [['item', 'player', 'paper', 2]]],
    [/捧了一塊冰出來/, [['glow', 'yaoguang', '#d8f0ff', 2.4]]],
    [/她心口那點星光/, [['glow', 'yaoguang', '#fff4c8', 2.6]]],
    [/瑤光趴在桌上寫了半個時辰/, [['item', 'yaoguang', 'paper', 2.4]]],
  ] },
  { tag: 'pair_star_made', get scene() { return Pair184.S('star').out === 'yaoguang' ? 'f1' : undefined; }, auto: false, gx: true, start: [['call', () => {
      const s = Pair184.S('star');
      const at = s.out === 'yaoguang' ? { yaoguang: { x: 32, y: 174 }, yan: ['seat', 0] } : s.out === 'yan' ? { yan: { x: 98, y: 166 }, yaoguang: 'midL' } : Pair184.made('star') && G.companions.yan && G.companions.yan.joinedDay === G.day ? { yan: { x: 40, y: 164 }, yaoguang: 'midL' } : { yaoguang: ['seatR', 0], yan: ['seat', 0] };
      return [...Object.keys(at).map((id) => ['put', id, at[id]]), ['put', 'player', 'mid'], ['put', 'lian', 'midR']];
    }]], cue: [
    [/提著一罐茶葉站在門外/, [['item', 'yan', 'jar', 3], ['face', 'yan', 'R'], ['face', ['yaoguang', 'player', 'lian'], 'L']]],
    [/^你來了！快進來呀/, [['jump', 'yaoguang']]],
    [/門口探進來一個頭/, [['face', ['yan', 'player', 'lian'], 'yaoguang']]],
    [/^茶都倒了/, [['item', 'yan', 'cup', 2]]],
    // 併成長長的一桌：兩個人各坐一頭，劍無歸一個位子一個位子挪過去。v237：桌子真的併起來，坐到旁邊以後是圖（sd_table）
    [/要不要坐在一起試試看/, [['nod', 'lian']]],
    [/阿蓮把幾張桌子併成長長的一桌/, [['call', () => [['seq', ['scene', 'f1', { 'p:g1long': { x: 166, y: 155 }, yaoguang: { x: 232, y: 156, face: 'L' }, yan: { x: 98, y: 156, face: 'R' }, player: { x: 152, y: 140, face: 'R' }, lian: { x: 176, y: 140, face: 'L' } }, 1300], ['wait', 0.05]]]]], 'with'],
    [/你倒了第一杯茶/, FLOW237([['item', 'yan', 'cup', 1.6], ['wait', 1], ['go', 'yan', { x: 120, y: 172 }, { pass: true, face: 'R' }], ['emote', 'lian', '!', 1.4]]), 'with'],
    [/第二杯喝完/, FLOW237([['item', 'yan', 'cup', 1.4], ['wait', 1], ['go', 'yan', { x: 150, y: 172 }, { pass: true, face: 'R' }]]), 'with'],
    [/還是沒有暗/, [['jump', 'yaoguang']], 'with'],
    [/茶要慢慢喝/, [['item', 'yan', 'cup', 2]]],
    [/喝完第六杯/, [['go', 'yan', { x: 206, y: 170 }, { pass: true, face: 'R' }]], 'with'],
    UNDER237(/安安穩穩地亮著/, [['put', 'yan', { x: 208, y: 172 }], ['put', 'yaoguang', { x: 232, y: 164 }], ['face', 'yan', 'R'], ['face', 'yaoguang', 'L']]),
    [/這張桌子就不搬開了/, [['jump', 'lian'], ['item', ['yan', 'yaoguang'], 'cup', 3]], 'with'],
    [/瑤光喝著甜湯睡著了/, [['emote', 'yaoguang', 'zz', 3]]],
  ] },
  { tag: 'pair_star_again', cue: [[/看了看自己的手|劍無歸翻過手掌看了看/, [['droop', 'yan', 1.8]]], [/^喝！/, [['jump', 'yaoguang']]]] },
  { tag: ['pair_gate_clash', 'pair_gate_owe'], auto: false, gx: true, start: [['put', 'player', 'mid'], ['put', 'lian', 'midR'], ['call', home184('gate')], first184('gate')], cue: GATE184 },
  { tag: 'pair_gate_inv', min: 1230, auto: false, gx: true, start: [room184(['lubu', 'xiefu', 'player', 'lian'], [[228, 158], [250, 166], [206, 158]]), ['call', () => (G.companions.lubu ? [['put', 'lubu', { x: 150, y: 140 }], ['kneel', 'lubu'], ['item', 'lubu', 'pole', 2.4], ['put', 'player', { x: 182, y: 148 }], ['face', 'player', 'lubu'], ['face', 'lubu', 'player']] : [['put', 'player', 'mid'], ['put', 'xiefu', 'midR'], ['face', 'xiefu', 'player'], ['item', 'xiefu', 'token', 2.2]])]],
    cue: [[/謝夫拿出那塊(刻著名單的)?銅片/, [['item', 'xiefu', 'token', 2.2]]], [/^誰要拆！/, [['stand', 'lubu']]], [/^你照著寫了/, [['item', 'player', 'paper', 2]]]] },
  { tag: 'pair_gate_again', scene: 'kitchen', start: [['put', 'lubu', { x: 250, y: 168 }], ['put', 'xiefu', { x: 276, y: 168 }], ['put', 'player', { x: 262, y: 144 }], ['face', 'lubu', 'R'], ['face', 'xiefu', 'L']], cue: [[0, [['item', 'lubu', 'bun', 2.2], ['item', 'xiefu', 'pole', 2.6]]], [/吾怎麼好像聽汝說過/, [['emote', 'lubu', '?', 1.8]]], [/啊。那個門啊/, [['emote', 'lubu', '汗', 1.8]]]] },
  // 修門：在偃師地宮的大門口；門裝好以後換成新門的那張圖
  { tag: 'pair_gate_made', scene: 'mech_gate', auto: false, start: [['call', () => [['put', 'player', 'midL'], ['put', 'xiefu', Pair184.S('gate').out === 'xiefu' ? 'sill' : 'midR'], ['hide', 'lubu'], ['face', 'player', 'R'], ['face', 'xiefu', 'L']]]], cue: [
    // v237：照試播的走位，兩個人一起把門扛上去那幾句是圖（sd_gate）
    [/^天還沒亮，你點著燈籠/, [['item', 'player', 'lamp', 4]], 'with'],
    [/兩扇銅門，一扇歪在旁邊/, [['seq', ['face', 'player', 'L'], ['wait', 0.8], ['face', 'player', 'R']]], 'with'],
    [/謝夫拿著一支掃把/, [['item', 'xiefu', 'pole', 2]]],
    [/門框，謝夫昨天就擦乾淨了|謝夫已經把門框擦乾淨了/, [['nod', 'xiefu']]],
    [/地面忽然一震一震的/, [['quake', 1.6, 1.4], ['face', ['player', 'xiefu'], 'L'], ['put', 'p:leaf', { x: -14, y: 149 }], ['go', 'p:leaf', { x: 94, y: 149 }, { slow: true }], ['in', 'lubu', { x: 84, y: 158 }, { from: 'L', slow: true }], ['put', 'b:horse', { x: -52, y: 164 }], ['go', 'b:horse', { x: 62, y: 164 }, { slow: true }], ['put', 'p:leafLie', { x: -88, y: 166 }], ['go', 'p:leafLie', { x: 26, y: 166 }, { slow: true }]], 'with'],
    [/走到門框前面/, FLOW237([['go', 'player', { x: 118, y: 158 }, { face: 'R' }], ['go', 'xiefu', 'sillR'], ['face', 'xiefu', 'L'], ['go', 'p:leaf', { x: 74, y: 146 }], ['quake', 0.3, 1.6], ['go', 'lubu', 'sillL'], ['face', 'lubu', 'R']]), 'with'],
    [/^咚、咚、咚。$/, [['quake', 0.9, 0.7]], 'with'],
    [/前來修門/, [['bow', 'lubu']], 'with'],
    [/^……請進/, [['nod', 'xiefu']]],
    [/把城門量了一遍/, FLOW237([['item', 'xiefu', 'pole', 2.4], ['go', 'xiefu', { x: 100, y: 152 }, { face: 'L' }], ['wait', 0.5]]), 'with'],
    [/把門框鑿高三寸不就好了/, [['jump', 'lubu']], 'with'],
    [/^合理。謝夫/, FLOW237([['go', 'xiefu', 'sillR'], ['face', 'xiefu', 'L'], ['item', 'xiefu', 'hammer', 3]]), 'with'],
    [/呂布扛門，謝夫鑿石頭/, FLOW237([['item', 'xiefu', 'hammer', 6], ['quake', 0.5, 0.8], ['go', 'p:leaf', { x: 118, y: 146 }], ['item', 'player', 'needle', 3], ['wait', 0.6], ['quake', 0.4, 0.8]]), 'with'],
    UNDER237(/還差，半寸/, [['scene', 'mech_gate2', { player: { x: 118, y: 158, face: 'R' }, lubu: { x: 142, y: 152, face: 'R' }, xiefu: { x: 178, y: 152, face: 'L' }, 'b:horse': { x: 78, y: 166 } }, 480]]),
    [/不會再進水了/, [['bow', 'xiefu']]],
    [/算清了沒有/, [['face', 'lubu', 'xiefu']]],
    [/把「入侵者」底下的那個名字磨掉/, [['item', 'xiefu', 'token', 3]], 'with'],
    [/「修門的人，呂布/, FLOW237([['go', 'player', ['near', 'xiefu', -18, 4]], ['face', 'player', 'R']])],
    [/天下無雙」嗎/, [['emote', 'lubu', '?', 1.8]]],
    [/那吾現在可以進灶房/, [['jump', 'lubu']]],
    [/請先洗手/, [['nod', 'xiefu']]],
    [/回客棧的路上|回客棧一路|走出好一段路了/, [['out', ['b:horse', 'player', 'lubu', 'xiefu'], { to: 'L', gap: 0.5 }]]],
  ] },
  // —— 主線「仙魔之約」臘月初八：天還沒亮，客棧門外左邊站著仙盟、右邊站著玄冥宗，各帶三個人；少掌櫃推門出來站在中間 ——
//   v198：天上的裂痕一直在（打開、合起來都看得到）、匾額自己亮起來、光漫過門檻；鶴使走進裂痕、天門合起來都在門前演（天剛亮、下雪），守井那一夜坐在井邊
  { tag: 'saga_finale', when: /門外已經站滿了人/, min: 5 * 60 + 20, extras: LOOK140,
    start: [['call', () => { Fest197.set({ wx: 'sunny' }); }], ['scene', 'front', {}]],   // 天門開著的時候是晴天，合起來才下雪
    cue: [
      [/整個桃溪鎮就被照醒了/, [['flash', '#ffd860', 1.2]]],
      [/夜空裂開了一道淡金色的口子/, [...Play140.sky('g1gate'), ['quake', 0.8, 1], ['wait', 1.4]]],
      [/那就是天門。地窖的井水/, [['quake', 0.6, 1.4]]],
      [/門外已經站滿了人/, [['in', ['wei', 'xm1', 'xm2', 'xm3'], ['L1', 'L2', 'L3', 'L4'], { from: 'L', gap: 0.12, run: true, face: 'R' }], ['in', ['yin', 'mm1', 'mm2', 'mm3'], ['R1', 'R2', 'R3', 'R4'], { from: 'R', gap: 0.12, run: true, face: 'L' }],
        ['seq', ['wait', 1.4], ['in', 'player', 'mid', { from: 'door' }]]]],
      [/地窖裡的井水忽漲忽落|地窖裡的井水翻湧不止/, [['quake', 0.7, 1.6]]],
      // v142：匾額亮起來；少掌櫃手心發燙
      [/一筆一筆地亮了起來/, [['put', 'p:g1ward', { x: 160, y: 120 }], ['wait', 1.6]]],
      [/匾額裡傳來那個很輕的聲音/, [['put', 'p:g1ring', { x: 160, y: 98 }]]],
      [/匾額上的暖光慢慢暗了下去/, [['fade', 'p:g1ward']]],
      [/匾額上的光漫過了門檻/, [['put', 'p:g1spill', { x: 160, y: 137 }], ['wait', 2.6]]],
      [/手心猛地燙了起來/, [['glow', 'player', '#ffb060', 2.6]]],
      [/井水跟著往上衝了一截/, [['quake', 0.6, 1.8], ['tremble', 'player', 1.4]]],
      [/手心燙得發麻，頭一陣一陣地暈/, [['glow', 'player', '#ffb060', 2.6], ['tremble', 'player', 1.4]]],
      [/屋脊上不知道什麼時候多了一個白衣人/, [['show', 'heshi', 'roof']]],
      // 少掌櫃站上門檻、往前站一步（靈脈沒恢復的兩種說法）
      [/你站在門檻上/, [['go', 'player', { x: 160, y: 141 }], ['face', ['wei', 'xm1', 'xm2', 'xm3'], 'R'], ['face', ['yin', 'mm1', 'mm2', 'mm3'], 'L']]],
      [/你往前站了一步/, [['go', 'player', { x: 160, y: 157 }]]],
      [/兩邊的人都往後退了半步/, [['go', ['wei', 'xm1', 'xm2', 'xm3'], [{ x: 112, y: 150 }, { x: 94, y: 144 }, { x: 96, y: 160 }, { x: 78, y: 152 }], { face: 'R' }], ['go', ['yin', 'mm1', 'mm2', 'mm3'], [{ x: 208, y: 150 }, { x: 226, y: 144 }, { x: 224, y: 160 }, { x: 242, y: 152 }], { d: 0.15, face: 'L' }]]],
      // 請仙盟封脈：白衣弟子走進客棧下地窖，玄冥宗的人往右邊走光，殷照夜最後
      //   v156：白衣弟子走進店門以後，換到地窖的仙脈井（三個人圍著井落符、井水沉下去），再換回門前
      [/穿白衣的人一個接一個走進地窖/, [['seq', ['out', ['xm1', 'xm2', 'xm3'], { to: 'door', gap: 0.6 }], ['go', 'player', 'midR'], ['face', 'player', 'L'], ...Play140.wellTrip(['xm1', 'xm2', 'xm3'], [['flash', '#e8f4ff', 1.2], ['item', ['xm1', 'xm2', 'xm3'], 'talisman', 2, { gap: 0.2 }]])]]],
      [/穿玄紅衣服的人很快就走光了/, [['out', ['mm1', 'mm2', 'mm3'], { to: 'R', gap: 0.3 }], ['out', 'yin', { to: 'R', d: 1.4 }]]],
      [/往後這裡就只是一間客棧了/, [['bow', 'wei']]],
      // 讓玄冥宗開脈：紅衣弟子走進客棧，白衣弟子御劍飛走，衛清商在門檻外站一會兒才走
      //   v156：紅衣弟子走進店門以後，換到仙脈井（舊封條燒掉、井水漲起來），再換回門前
      [/穿玄紅衣服的人走進了地窖/, [['seq', ['out', ['mm1', 'mm2', 'mm3'], { to: 'door', gap: 0.6 }], ['go', 'player', 'midL'], ['face', 'player', 'R'], ...Play140.wellTrip(['mm1', 'mm2', 'mm3'], [['flash', '#ff9060', 1.2], ['quake', 0.6, 1]])]]],
      [/穿白衣的人御劍離開了/, [['fly', ['xm1', 'xm2', 'xm3'], { gap: 0.5 }], ['seq', ['go', 'wei', { x: 146, y: 142 }], ['wait', 1.2], ['fly', 'wei']]]],
      // 沒能做出抉擇：台詞寫「大堂裡安靜了很久」，換到大堂裡演，最後兩邊一前一後走出店門
      [/誰也沒有再開口/, [['scene', 'f1', { wei: 'L1', xm1: 'L2', xm2: 'L3', xm3: 'L4', yin: 'R1', mm1: 'R2', mm2: 'R3', mm3: 'R4', player: 'mid' }, 400],
        ['face', ['wei', 'xm1', 'xm2', 'xm3'], 'R'], ['face', ['yin', 'mm1', 'mm2', 'mm3'], 'L']], 'pre'],
      [/只能用刀劍來解決了/, [['item', 'wei', 'blade', 2.4], ['face', 'wei', 'yin']]],
      [/請宗主定奪/, [['face', 'yin', 'wei']]],
      [/往後盟裡要做什麼/, [['face', 'wei', 'player'], ['droop', 'player', 2.6]]],
      [/一前一後走出了雲來客棧的大門/, [['out', ['xm1', 'wei', 'xm2', 'xm3'], { to: 'L', gap: 0.3 }], ['out', ['mm1', 'yin', 'mm2', 'mm3'], { to: 'R', gap: 0.3, d: 0.9 }]]],
      [/這頓飯，?我們就不吃了/, [['face', 'yin', 'R'], ['face', 'wei', 'L']]],
      // 雲來續約：收劍、放刀，大家走進客棧吃麵
      [/衛清商側過頭，聽了很久/, [['face', 'wei', 'R'], ['quake', 0.3, 0.6], ['wait', 1]]],
      [/^那歸墟呢？井不開/, [['go', 'yin', { x: 186, y: 152 }, { face: 'L' }], ['face', 'player', 'R']]],
      [/你們也不用光聽我說/, [['bow', 'player']]],
      [/^先說好，我每個月都會來看/, [['nod', 'yin']]], [/^我也會來。$/, [['nod', 'wei']]],
      [/去看門楣上的匾額/, [['face', 'wei', 'player'], ['face', 'yin', 'player'], ['emote', ['wei', 'yin'], '!', 1.6, { gap: 0.1 }]]],
      [/歸墟那邊有水聲了/, [['face', 'yin', 'R'], ['emote', 'yin', '淚', 2.6]]],
      [/把劍收進了鞘裡/, [['face', 'wei', 'player'], ['face', 'yin', 'player'], ['item', 'wei', 'blade', 1.2], ['item', ['mm1', 'mm2', 'mm3'], 'blade', 1.2, { gap: 0.1, d: 0.8 }]]],
      [/天還沒亮就站在這裡/, [['face', 'player', 'L'], ['bow', 'player']]],
      [/擠在同一間大堂裡吃陽春麵/, [['seq',
        ['out', ['player', 'wei', 'yin', 'xm1', 'mm1', 'xm2', 'mm2', 'xm3', 'mm3'], { to: 'door', gap: 0.22 }],
        ['scene', 'f1', { wei: ['seat', 0], xm1: ['seat', 1], xm2: ['seat', 2], xm3: ['seat', 3], yin: ['seatR', 0], mm1: ['seatR', 1], mm2: ['seatR', 2], mm3: ['seatR', 3], player: 'mid' }, 410],
        ['item', ['wei', 'yin', 'xm1', 'mm1', 'xm2', 'mm2', 'xm3', 'mm3'], 'bowl', 6, { gap: 0.1 }]]], 'pre'],
      [/吃了今天這碗麵/, [['seq', ['show', 'heshi', { x: 170, y: 154 }], ['face', 'heshi', 'player'], ['item', 'heshi', 'bowl', 2.4]]], 'pre'],
      // 守井一生（老匾額沒亮）：少掌櫃走進店裡下地窖（v156：換到仙脈井，少掌櫃蹲在井前按著井欄，衛清商、殷照夜站在兩邊；後面鶴使也在井邊出現）
      [(l, i, p) => /你走下地窖，把手按在井欄上/.test(l[1]) && (p.well = true), [['seq', ['out', 'player', { to: 'door' }], ['scene', 'xian_well', { player: 'well', wei: 'edgeL', yin: 'stairs' }], ['kneel', 'player'], ['glow', 'player', '#9fe8d8', 3],
        ['go', 'wei', 'wellL'], ['face', 'wei', 'R'], ['go', 'yin', 'wellR'], ['face', 'yin', 'L']]]],
      [/你注意到了嗎/, [['quake', 0.5, 1]]],
      // 鶴使
      [(l, i, p) => p.well && /^掌櫃。你身上也有那條靈脈/.test(l[1]), [['seq', ['fade', 'heshi'], ['wait', 0.3], ['show', 'heshi', { x: 160, y: 146 }]]], 'pre'],
      // 守井（靈脈恢復、匾額沒亮）：天亮以後，兩邊的人在門前收起刀劍走了，屋脊上看戲的鶴使也走進裂痕
      [/兩邊的人收起刀劍走了，沒有人留下來吃麵/, [['scene', 'front', { wei: 'L1', xm1: 'L2', xm2: 'L3', xm3: 'L4', yin: 'R1', mm1: 'R2', mm2: 'R3', mm3: 'R4', heshi: 'midR', player: { x: 150, y: 140 } }, 440], ...Play140.sky('g1open')], 'pre'],
      [/沒有人留下來吃麵/, [['out', ['xm1', 'xm2', 'xm3', 'wei'], { to: 'L', gap: 0.3 }], ['out', ['mm1', 'mm2', 'mm3', 'yin'], { to: 'R', gap: 0.3, d: 0.4 }],
        ['seq', ['wait', 2], ['call', () => (Play140.ent('heshi') ? [['seq', ['go', 'heshi', 'roof'], ['fade', 'heshi']]] : [])], ['call', () => Play140.sky('g1shut', 'snow')], ['wait', 1.6]]]],
      [/一隻手還按在井欄上/, [['scene', 'xian_well', { player: 'well' }, 450], ['kneel', 'player'], ['droop', 'player', 3]], 'pre'],
      // 鶴使走進裂痕：吃麵那條路是在大堂裡，先換回門前
      [/一步踏上屋脊，走進了那道金色的口子/, [['call', () => (Stage140.S.scene === 'front' ? [] : [['seq', ['scene', 'front', { heshi: 'mid', player: { x: 144, y: 146 } }, 440], ['call', () => Play140.sky('g1open')], ['face', 'player', 'R']]])],
        ['seq', ['wait', 1], ['go', 'heshi', 'roof'], ['fade', 'heshi'], ['call', () => Play140.sky('g1shut', 'snow')], ['wait', 1.8]]]],
      // v235：鶴使來過、沒把話問出口：在屋脊上轉身走進裂痕（在大堂裡就先換回門前）
      [/屋脊上的鶴使看了你一眼/, [['call', () => (Stage140.S.scene === 'front' ? (Play140.ent('heshi') ? [] : [['show', 'heshi', 'roof']]) : [['seq', ['scene', 'front', { heshi: 'roof', player: { x: 160, y: 150 } }, 440], ['call', () => Play140.sky('g1open')]]])], ['seq', ['wait', 1.6], ['fade', 'heshi']]], 'pre'],
      // 沒有鶴使來問的：天亮以後，天門合起來，下雪
      [/天門無聲地合了起來|天色大亮，(天門|門)合了起來|拉不動了。門合了起來|天色大亮的時候，天門合了起來/, [['call', () => { const pl = Play140.ent('player'), S = Stage140.S; const keep = S.scene === 'front' ? S.ents.filter((e) => e.id && !e.gone && !e.leaving && !/^(p:|heshi)/.test(e.id)).map((e) => [e.id, { x: Math.round(e.x), y: Math.round(e.y) }]) : [];
        return pl || keep.length ? [['seq', ['scene', 'front', Object.assign({ player: 'mid' }, Object.fromEntries(keep)), 440], ['call', () => Play140.sky('g1open')], ['wait', 1], ['call', () => Play140.sky('g1shut', 'snow')], ['wait', 1.8]]] : []; }]], 'pre'],
      [/很遠的地方傳來一聲鐘響/, [['call', () => { try { Amb180.cueOne('bell'); } catch (e) { Dbg.err(e, 'v198bell'); } return [['emote', 'player', '?', 2]]; }]]],
    ],
    end: [['out', ['xm1', 'xm2', 'xm3', 'wei'], { to: 'L', gap: 0.25 }], ['out', ['mm1', 'mm2', 'mm3', 'yin'], { to: 'R', gap: 0.25 }], ['fade', 'heshi']],
  },
  // —— 踢館開場（duel.js Duel.start）：講完就開始比菜，挑戰者和評審不走出店門 ——
  //   v167：少掌櫃在二樓的話，一開場就從樓梯頂走下樓到大堂中間（不然掌櫃不在場，來的人只能圍著樓梯口站）；
  //     直接從一樓看得到的樓梯頂小跑步下來，不先走完二樓那一段看不見的路（第一句要等他走到才出來）
  { when: /前來踢館！/, stay: true,
    start: [['call', () => (Play140.P.cur && Play140.P.cur.hall ? [['go', 'player', { x: 136, y: 150 }, { run: true }]] : [])]] },   // v231：下樓改由 Play140.toHall 做，這裡只改走到大堂中間
  // —— v171 開場（data.js STORY.prologue）：叔父說完話走出店門以後，樓上「匡啷」一聲，阿蓮拉著蘇嵐從二樓一起走下來，走到少掌櫃旁邊說話 ——
  //   （2026-12-21 作者：「阿蓮跟蘇嵐兩個人一起從二樓走下來，再走到雲生旁邊說話」）。一開始先把兩人藏起來，不讓自動規則把他們排在少掌櫃旁邊
  { when: /樓上就傳來「匡啷」一聲/,
    start: [['hide', ['lian', 'qing']], ['put', 'uncle', { x: 114, y: 158 }], ['face', 'uncle', 'L']],
    cue: [
      [/啥？出遠門/, [['emote', 'player', '!', 1.4]]],   // v198：叔父站在櫃檯旁邊說話，說到錢和招牌、蘇嵐進門以後都有動作
      [/這塊招牌就是你的/, [['face', 'uncle', 'player'], ['nod', 'uncle']]],
      [/櫃子裡還壓著五百文錢/, [['item', 'uncle', 'coin', 2.4]]],
      [/每四個月會寄一封信回來/, [['item', 'uncle', 'paper', 2]]],
      [/話別說一半啊/, [['emote', 'player', '?', 1.8]]],
      [/青嵐劍派下山歷練的弟子/, [['bow', 'qing']]],
      [/我跑得可快了|我跑得很快喔/, [['jump', 'qing']]],
      [/灶上還有阿蓮呢/, [['nod', 'lian']]],
      [/你招的第一位夥計/, FLOW237([['jump', 'qing'], ['go', 'qing', { x: 174, y: 152 }, { run: true, face: 'L' }], ['item', 'qing', 'plate', 3], ['go', 'lian', { x: 214, y: 156 }]]), 'with'],   // v237：花瓶那幾句有圖（meet_qing）
      [/樓上就傳來「匡啷」一聲/, [['quake', 0.3, 1], ['emote', 'player', '!', 1.4], ['call', () => { const pl = Play140.ent('player'); return pl ? [['face', 'player', 'L']] : []; }]]],
      [/從樓上走了下來/, [['call', () => {
        const pl = Play140.ent('player'), x = pl ? pl.x : 80, y = pl ? pl.y : 154;
        return [['seq', ['in', ['lian', 'qing'], [{ x: x + 34, y: y - 6 }, { x: x + 54, y: y + 1 }], { from: 'stairs', gap: 0.45 }],
          ['face', ['lian', 'qing'], 'player'], ['face', 'player', 'lian']]];
      }]], 'with'],
    ] },
  // —— v146 踢館比完（duel.js Duel.finish、inn-01 晏七味、hearts.js 天璇）：剛比完菜，掌勺的人跟少掌櫃站在一起，對手和評審站在對面 ——
  { when: /（總分 [\d.]+ : [\d.]+）/, gather: () => Play140.duelSides() },
  // —— 坑道塌方救人的隔天早上（story-09.js v140split 的 v140_cavein）：幾個少年的爹娘帶著孩子在門口，一進門就向鐵山道謝 ——
  { tag: 'v140_cavein', when: /出來的那幾個少年/, scene: 'f1',
    cue: [
      [/出來的那幾個少年/, [['put', ['o:少年的爹', 'o:少年的娘', 'o:礦坑的少年'], ['inside', { x: 46, y: 168 }, { x: 52, y: 154 }]],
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
      [/沿著木頭邊緣摸過去/, [['seq', ['go', 'qinlao', 'kdoor', { slow: true }], ['go', 'qinlao', 'stove', { slow: true }], ['face', 'qinlao', 'R']], ['seq', ['wait', 1.6], ['go', 'player', ['near', 'qinlao', -18, 22]], ['face', 'player', 'qinlao']]]],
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
  { tag: 'r52_self_lian', when: /灶房的後門口蹲著一個姑娘/, scene: 'kitchen', start: [['put', 'lian', { x: 304, y: 178 }], ['face', 'lian', 'R'], ['kneel', 'lian']], cue: [[/所以阿蓮想幫忙把蘿蔔搬進去/, [['item', 'lian', 'bundle', 2.4]], 'with'], ['@lian', [['stand', 'lian'], ['face', 'lian', 'player']], 'pre'], [/那阿蓮就進去看一下下/, [['go', 'lian', 'home']], 'with']] },
  // story-07.js:462：蘇嵐是從門口衝進來的；早上這段播之前她已經加入、站在跑堂的位置，自動規則就不會讓她進門
  { tag: 'r52_self_qing', when: /門口衝進來一個背著劍的人/, start: [['hide', 'qing']], cue: [[/我不是來吃飯的/, [['jump', 'qing']], 'with'], [/妳自己倒/, [['item', 'qing', 'cup', 2.6]], 'with'], [/好啦，三炷香/, [['emote', 'qing', '汗', 1.6]], 'with'], [/這件事以前是不是發生過啊/, [['emote', 'qing', '?', 1.8]], 'with'], [0, [['in', 'qing', 'deskF', { run: true }]], 'with']] },
  // story-07.js:464：鐵山是從外面扛柴走進後院的；自動規則讓他從客棧的後門（屋裡）走出來，而且等他開口才出現
  { when: /熟門熟路地走進後院/, scene: 'rest', start: [['put', 'shan', { x: 336, y: 130 }]], cue: [[/這捆柴就當俺的見面禮/, [['go', 'shan', { x: 184, y: 128 }, { face: 'L' }]], 'with'], [/那你喝一杯再走吧/, [['item', 'player', 'wine', 2]], 'with'], [/就在等你這句話了/, [['jump', 'shan']], 'with'], [0, [['item', 'shan', 'bundle', 2.2], ['seq', ['go', 'shan', 'R1', { face: 'L' }], ['emote', 'shan', '?', 1.4]]], 'with']] },
  // story-07.js:466：九娘走進大堂坐到最裡面的桌子，隔著大堂叫酒；自動規則讓她直接走到帳台前
  { when: /提著空酒壺走進大堂，挑了最裡面的桌子坐下/, cue: [[/來一壺酒，記在帳上/, [['item', 'jiu', 'wine', 2.2]], 'with'], [/那就從今天替奴家開一本/, [['item', 'player', 'book', 2.4]], 'with'], [0, [['in', 'jiu', ['seatR', 0]]], 'with'], ['@jiu', [], 'pre']] },
  // story-07.js:468：姜鐵兒本來就站在店門口，少掌櫃出來跟她說話，叫她進來吃飯；自動規則讓她從街上走過來，最後也沒有進門
  { when: /扛著一把鐵錘站在客棧門口/, scene: 'front', start: [['put', 'tie', { x: 180, y: 146 }], ['face', 'tie', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[0, [['item', 'tie', 'hammer', 3]], 'with'], [/千萬別敲我的鍋/, [['headshake', 'player']], 'with'], [/吃完再幫你們看爐子/, [['jump', 'tie']], 'with'], [/我把錘子舉起來/, [['item', 'tie', 'hammer', 1.8], ['jump', 'tie']], 'with'], [/姜鐵兒加入了/, [['out', ['tie', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:470：玄塵在門板旁邊等人出來看那道符；自動規則沒認出是在門外，讓玄塵從門口走進大堂
  { when: /客棧門板上多了一道貼歪的符/, scene: 'front', start: [['put', 'xuan', { x: 180, y: 144 }], ['face', 'xuan', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[0, [['item', 'xuan', 'talisman', 2.6]], 'with'], [/那是天機不可洩露/, [['emote', 'xuan', '汗', 1.6]], 'with'], [/貧道一張符就把它們全定住了|貧道一張符，啪/, [['item', 'xuan', 'talisman', 2], ['glow', 'xuan', '#ffe080', 1.8]], 'with'], [/雖然還是畫歪的/, [['droop', 'xuan', 1.8]], 'with'], [/玄塵加入了/, [['out', ['xuan', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:471：金鈴站在門口往裡瞟，最後問鍋在哪裡才進門；自動規則讓她從街上走過來，最後也沒有進門
  { when: /眼睛直往灶房裡瞟/, scene: 'front', start: [['put', 'jinling', { x: 178, y: 146 }], ['face', 'jinling', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/隔著一條街我都聞到焦味/, [['headshake', 'jinling']], 'with'], [/^不准得意/, [['emote', 'jinling', '怒', 1.4]], 'with'], [/金鈴加入了/, [['out', ['jinling', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:472：捕快從街上走到店門口停下來看門框，被請進去以後坐下吃麵；自動規則在門前演完就收掉，沒有進門、也沒有坐下
  { when: /捕快在客棧門口停下腳步/, scene: 'front', start: [['put', 'player', 'door']], cue: [[/例行巡查/, [['item', 'shenyan', 'book', 2.4]], 'with'], [/我順便抽查一下辣油/, [['nod', 'shenyan']], 'with'], [0, [['in', 'shenyan', { x: 180, y: 146 }, { from: 'L', face: 'L' }]], 'with'], [/捕快坐了下來，看都沒看/, [['seq', ['out', ['shenyan', 'player'], { to: 'door', gap: 0.4 }], ['scene', 'f1', { shenyan: ['seat', 2], player: 'mid' }], ['item', 'shenyan', 'bowl', 3]]], 'pre']] },
  // story-07.js:473：說書人是不知不覺已經坐在空桌邊的；自動規則讓她從門口走進來
  { when: /大堂那張空桌不知/, cue: [[/說完一回書就走/, [['loop', 'ruyan', 'gavel']], 'with'], [/這一回的開頭還沒著落/, [['loop', 'ruyan', null], ['emote', 'ruyan', '…', 1.8]], 'with'], [/先說第一回/, [['jump', 'ruyan']], 'with'], [0, [['show', 'ruyan', ['seat', 2]]], 'with'], ['@ruyan', [['go', 'player', { x: 102, y: 128 }, { face: 'L' }]], 'pre']] },
  // story-07.js:475：艾山扛著香料站在店門口，少掌櫃出來跟他說話；自動規則讓他從街上走過來，最後也沒有進門
  // story.js:597（v157）：五月初二駝隊在門口停下借宿；自動規則只有艾山一個人從大堂門口走進來。改成門前，駝夫和駱駝跟著艾山從右邊走進畫面
  //  香料袋沒找回來：駝隊從村口離開，艾山道了謝、跟著走（原本整段站在大堂）
  { tag: 's4_fail', when: /沙海駝隊離開了桃溪鎮/, scene: 'mk_gate', extras: CARAVAN157, start: [['put', 'c157camel1', { x: 292, y: 152 }], ['put', 'c157a', { x: 268, y: 158 }], ['put', 'c157camel2', { x: 234, y: 154 }], ['put', 'c157b', { x: 210, y: 160 }], ['put', 'aishan', { x: 176, y: 156 }], ['put', 'player', { x: 146, y: 156 }], ['face', 'aishan', 'L'], ['face', 'player', 'R']],
    cue: [[0, [['droop', 'aishan', 2.4], ['out', ['c157camel1', 'c157a', 'c157camel2', 'c157b'], { to: 'R', gap: 0.4, slow: true }]], 'with'], [/艾山還是向你道了謝/, [['seq', ['bow', 'aishan'], ['out', 'aishan', { to: 'R' }]]], 'with']] },
  { tag: 'v157_caravan', when: /一支沙海駝隊在客棧門口停下借宿/, scene: 'front', extras: CARAVAN157, start: [['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]],
    cue: [[0, [['in', ['c157camel1', 'c157c', 'aishan', 'c157a', 'c157camel2', 'c157b'], [{ x: 238, y: 146 }, { x: 214, y: 152 }, { x: 186, y: 148 }, { x: 258, y: 158 }, { x: 288, y: 150 }, { x: 304, y: 160 }], { from: 'R', face: 'L', gap: 0.45 }]], 'with'], [/^掌櫃的，打擾|附近這幾座祕境/, [['bow', 'aishan']], 'with'], [/香料袋……不見了/, [['droop', 'aishan', 2.4]], 'with'], [/幫我留意留意/, [['bow', 'aishan']], 'with'], [/身上就剩這一樣是她的/, [['droop', 'aishan', 3]], 'with']] },
  { when: /那個攤主扛著一大袋香料/, scene: 'front', start: [['put', 'aishan', { x: 180, y: 146 }], ['face', 'aishan', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[0, [['item', 'aishan', 'bundle', 3]], 'with'], [/牠在啃我們菜園的葉子/, [['emote', 'player', '!', 1.6]], 'with'], [/^哈哈別慌|哈哈，別慌/, [['jump', 'aishan']], 'with'], [/艾山加入了/, [['out', ['aishan', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:478：謝夫背著鐵鍋站在店門口，被叫進來；自動規則讓他從街上走過來，最後也沒有進門
  { when: /機關人背著一口鐵鍋站在客棧門口/, scene: 'front', start: [['put', 'xiefu', { x: 180, y: 146 }], ['face', 'xiefu', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[/沒有降回原狀/, [['glow', 'xiefu', '#7af0e8', 2.2]], 'with'], [/請讓開，謝夫要掌勺/, [['bow', 'xiefu']], 'with'], [/謝夫加入了/, [['out', ['xiefu', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:483：墨羽站在店門口沒有敲門，少掌櫃出來叫他進去；自動規則讓他從街上走過來，最後也沒有進門
  { when: /獵戶提著一隻山雞站在客棧門口/, scene: 'front', start: [['put', 'moyu', { x: 180, y: 146 }], ['face', 'moyu', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[0, [['item', 'moyu', 'bundle', 3]], 'with'], [/這隻山雞給你，換一頓飯/, [['give', 'moyu', 'player', 'bundle']], 'with'], [/^……嗯。$/, [['nod', 'moyu']], 'with'], [/我射了一箭，牠就跑了|我只射了一箭，牠就跑了/, [['item', 'moyu', 'arrow', 2.2]], 'with'], [/墨羽加入了/, [['out', ['moyu', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:484：阿牛在門口探頭又縮回去三次才開口；自動規則判成門前，讓他從街上直接走到少掌櫃旁邊
  { when: /挑著空擔子站在門口，往裡面看一眼又縮回去/, scene: 'f1', cue: [[/俺娘說不能白進人家的門/, [['go', 'aniu', 'deskF']], 'with'], [/扛完了，?留下來吃飯/, [['nod', 'player']], 'with'], [/那俺可以吃五碗嗎/, [['jump', 'aniu']], 'with'], [0, [['seq', ['in', 'aniu', 'door'], ['out', 'aniu'], ['in', 'aniu', 'door'], ['out', 'aniu'], ['in', 'aniu', 'door']]], 'with'], ['@aniu', [['go', 'aniu', 'inside']], 'pre']] },
  // story-07.js:485：孫婆婆自己走到靠窗的位子坐下，再跟少掌櫃說話；自動規則讓她走到帳台前
  { when: /一位老婆婆拄著拐杖走進大堂/, cue: [[/^從鎮東走過來的/, [['give', 'player', 'sunpo', 'cup']], 'with'], [/叫得挺順口的/, [['nod', 'sunpo']], 'with'], [0, [['in', 'sunpo', ['seat', 1], { slow: true }]], 'with'], ['@sunpo', [['go', 'player', ['near', 'sunpo', 0, 16]]], 'pre']] },
  // story-07.js:489：甜姑在巷口來回走，說完又往東走，第五趟才走進客棧把銅鍋放上櫃檯（接 702 的留下來那段）；自動規則讓她第一句就走進大堂
  { when: /提著銅鍋的姑娘在巷口來回走了三趟/, scene: 'front', start: [['put', 'player', 'door']], cue: [[/不往東走了/, [['jump', 'tiangu']], 'with'], [0, [['in', 'tiangu', { x: 210, y: 156 }, { from: 'L' }]], 'with'], ['@tiangu', [], 'pre'], [/她說完又往東邊走了/, [['out', 'tiangu', { to: 'R' }]], 'with'], [/直接走進了客棧/, [['seq', ['in', 'tiangu', { x: 176, y: 150 }, { from: 'R' }], ['out', ['tiangu', 'player'], { to: 'door', gap: 0.3 }], ['scene', 'f1', { tiangu: 'deskF' }], ['item', 'tiangu', 'bowl', 2.4]]], 'with']] },
  // story-07.js:491：前半段海老大在河口的船上，天黑以後才上岸跨進客棧（703）；自動規則讓他第一句就走進大堂，跨進客棧那一句反而沒有動作
  { when: /河口那艘大船拔了錨/, scene: 'mk_dock', start: [['hide', 'player'], ['put', 'hailao', 'boat2'], ['face', 'hailao', 'L']], cue: [[0, [['emote', 'hailao', '?', 2]], 'with'], [/風順得很/, [['headshake', 'hailao']], 'with'], [/罵罵咧咧地回艙睡覺去了/, [['item', 'hailao', 'wine', 2], ['seq', ['wait', 0.7], ['fade', 'hailao']]], 'with'], [/扛著那罈海酒上了岸/, [['seq', ['scene', 'f1', { player: 'desk' }], ['in', 'hailao', 'deskF', { run: true }], ['item', 'hailao', 'wine', 2.4]]], 'with'], [/先在你這裡住下/, [['jump', 'hailao']], 'with']] },
  // story-07.js:495：紅綃站在店門口故意不進來；自動規則讓她從街上走過來，最後也沒有進門
  { when: /提著一雙舊舞鞋站在客棧門口/, scene: 'front', start: [['put', 'hongxiao', { x: 180, y: 146 }], ['face', 'hongxiao', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[0, [['item', 'hongxiao', 'bundle', 3]], 'with'], [/肚子咕嚕響了一聲/, [['emote', 'hongxiao', '汗', 1.8]], 'with'], [/紅綃加入了/, [['out', ['hongxiao', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:497：陸小七抱著碗站在店門口；自動規則讓他從街上走過來，最後也沒有進門
  { when: /那個少年抱著一疊碗站在客棧門口/, scene: 'front', start: [['put', 'xiaoqi', { x: 180, y: 146 }], ['face', 'xiaoqi', 'L'], ['put', 'player', 'door'], ['go', 'player', 'midL', { face: 'R' }]], cue: [[0, [['item', 'xiaoqi', 'plate', 3]], 'with'], [/耍完這場我就走/, [['loop', 'xiaoqi', 'juggle']], 'with'], [/陸小七加入了/, [['out', ['xiaoqi', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:499：秋水把船停在客棧後面的河邊，提著魚從後面進來；自動規則讓她從大門走進來
  { when: /補網的那個姑娘把小船停在客棧/, cue: [[/你說你吃魚/, [['seq', ['go', 'qiushui', 'deskR'], ['give', 'qiushui', 'player', 'bundle']]], 'with'], [/這麼多，一天哪賣得完啊/, [['emote', 'player', '汗', 1.6]], 'with'], [0, [['in', 'qiushui', 'counterEnd', { from: 'kitchen' }]], 'with']] },
  // story-07.js:500：和尚站在對面路邊，說完往北走到岔路口，天黑以後才回到門口（704）；自動規則讓他走進大堂、一直站在少掌櫃旁邊
  { when: /一個和尚在客棧對面的路邊停下來/, scene: 'front', start: [['put', 'player', 'door']], cue: [[/貧僧這就上路了/, [['bow', 'huiming']], 'with'], [/貧僧想在這裡掛單幾天/, [['bow', 'huiming']], 'with'], [0, [['in', 'huiming', { x: 232, y: 170 }, { from: 'L', face: 'L' }]], 'with'], ['@huiming', [], 'pre'], [/他往北走到岔路口/, [['out', 'huiming', { to: 'R' }]], 'with'], [/他又走了回來，在門口雙手合十/, [['in', 'huiming', { x: 178, y: 146 }, { from: 'R', face: 'L' }]], 'with'], [/慧明禪師加入了/, [['out', ['huiming', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:501：血手廚魔是忽然出現在灶房門口、一轉頭又不見，打烊前再出現（705）；自動規則讓他從大門走進來，也沒有消失
  { when: /灶房門口忽然多了一個雙手通紅的人/, scene: 'kitchen', cue: [[0, [['show', 'xueshou', 'kdoor']], 'with'], [/你回頭看一眼鍋/, [['seq', ['face', 'player', 'R'], ['fade', 'xueshou'], ['wait', 0.4], ['face', 'player', 'L']]], 'with'], [/那個雙手通紅的人又站在灶房門口/, [['seq', ['show', 'xueshou', 'kdoor'], ['item', 'xueshou', 'bundle', 2.4]]], 'with'], [/本座要在這裡掌勺/, [['go', 'xueshou', 'stove']], 'with']] },
  // story-07.js:1397：中間寫到後院田裡的菜苗、青苗拔起一棵，地點換到田裡；自動規則一直在大堂演（nd-5-10 接在同一段）
  { tag: 'sv52_vein', when: /第[四六]根鎮脈釘插緊的隔天/, cue: [[/後院的田裡，新冒出來的菜苗只有一指高/, [['scene', 'farm', { player: 'midL', miao: 'field' }]], 'pre']] },
  // story-07.js:1523：少掌櫃剛在門外掛好招牌，拾光扶著門框站在門口，阿蓮叫他先進來喝茶；「門口站著」被當成進門，自動規則在大堂演、讓他走到帳台。story-04.js:1005、1041 開頭一樣，也會套到
  { when: /砂金色頭髮的人，看不出年紀，腳邊沒有影子/, scene: 'front', min: 440, start: [['put', 'shiguang', { x: 138, y: 148 }], ['face', 'shiguang', 'R'], ['put', 'player', { x: 172, y: 150 }], ['face', 'player', 'L']], cue: [[/沙漏之心「拾光」加入了/, [['seq', ['out', ['player', 'shiguang', 'lian'], { to: 'door', gap: 0.35 }], ['scene', 'f1', {  }]]], 'pre']] },
  // story-07.js:2277：鍾晚站在門檻外不敢進來，說好進去吃飯才跨進門；「門口站著」被當成進門，自動規則在大堂演、讓她直接走到帳台
  { tag: 'legend_zhongwan', when: /客棧門口站著一位穿月白長衫的女子/, scene: 'front', start: [['put', 'zhongwan', { x: 176, y: 150 }], ['face', 'zhongwan', 'L'], ['put', 'player', 'door'], ['face', 'player', 'zhongwan']], cue: [[/不敢隨便跨/, [['droop', 'zhongwan', 2.4]], 'with'], [/好，那就吃飯/, [['nod', 'zhongwan']], 'with'], [/更夫鍾晚住了下來/, [['out', ['player', 'zhongwan'], { to: 'door', gap: 0.5 }]], 'pre']] },
  // story-07.js:2287：顧曲抱著琵琶站在店門口說話，被留下來才進門；「門口站著」被當成進門，自動規則在大堂演。PLAY140 現有的 legend_guqu（stage.js:270 的舊開場，已經被這段換掉不會播）會用 tag 先接走這一段，要換成這一筆
  { tag: 'legend_guqu', when: /九霄鸞鳥平息下來的隔天早上，客棧門口站著一位青衣人/, scene: 'front', start: [['put', 'guqu', { x: 176, y: 150 }], ['face', 'guqu', 'L'], ['put', 'player', 'door'], ['face', 'player', 'guqu']], cue: [[/每天傍晚我都替那隻/, [['loop', 'guqu', 'pipa']], 'with'], [/現在牠用不著我的琵琶了/, [['loop', 'guqu', null], ['droop', 'guqu', 2.4]], 'with'], [/九霄樂師顧曲住了下來/, [['out', ['guqu', 'player'], { to: 'door', gap: 0.4 }]], 'pre']] },
  // story-07.js:2319：蘇嵐本來就在後院練劍，看到少掌櫃才招手叫他過去；自動規則讓她從後門走出來
  { when: /後院傳來揮劍的破風聲|蘇嵐先一步跑進後院/, scene: 'rest', start: [['put', 'qing', 'midR'], ['face', 'qing', 'L'], ['put', 'player', 'door']], cue: [[/把這根竹枝拿好/, [['go', 'player', ['near', 'qing', -16, 0]]], 'with']] },
  // story-07.js:2484：金鈴躲在灶房裡，等金大福走遠才探出頭來；自動規則讓她從原位直接走到少掌櫃旁邊
  { when: /金鈴才從灶房裡探出頭來/, cue: [[/金鈴才從灶房裡探出頭來/, [['go', 'jinling', 'kdoor']], 'with'], [/那個人是我爹。他要是知道/, [['go', 'player', ['near', 'jinling', -16, -2]]], 'pre']] },
  // story-07.js:2498：金鈴一早站在灶房門口不肯進去，最後沒做完工就走，走到門口還回頭看阿蓮；自動規則讓她走到少掌櫃旁邊，離開時也沒有回頭
  { when: /沒有走進去/, scene: 'kitchen', cue: [[0, [['go', 'jinling', 'kdoor']], 'with'], [/她頭一次沒做完就走了/, [['seq', ['go', 'jinling', 'inside'], ['face', 'jinling', 'lian'], ['wait', 0.8], ['out', 'jinling']]], 'with']] },
  // story-07.js:2510：金鈴下午回了金鼎樓，深夜從後門跌進來；早上播的時候她還在自己的位置上，PLAY140 現有「有人用力拍著客棧的後門」那一筆的 in 會變成從原位走過去。要排在那一筆前面
  { when: /金鈴說家裡有事，回了金鼎樓一趟/, min: 1420, start: [['hide', 'jinling']], cue: [[0, [['go', 'player', { x: 284, y: 150 }, { run: true }]], 'with'], [/門一開，金鈴跌了進來/, [['in', 'jinling', { x: 286, y: 170 }, { from: 'kitchen', run: true }]], 'with']] },
  // story-07.js:2527：沈硯是從縣衙回來、走到櫃檯前；自動規則讓她從客棧裡的原位走過來
  { when: /二月初八一早，沈硯從縣衙回來/, start: [['hide', 'shenyan']], cue: [[0, [['in', 'shenyan', 'deskF']], 'with']] },
  // story.js:479（v155 的 m1_suit）：金鈴進門的隔天早上，沈硯遞完狀紙從縣衙回來、走到櫃檯前；自動規則會讓她從客棧裡的原位走過來
  { when: /沈硯就替阿蓮寫好了?狀紙/, start: [['hide', 'shenyan']], cue: [[0, [['in', 'shenyan', 'deskF']], 'with']] },
  // story-07.js:2538：九娘一個人站在門外看舊匾額，少掌櫃出去找她；開頭被日期那一小句切掉，自動規則沒看到地點，在大堂演、讓她走到帳台
  { when: /胡九娘沒在大堂喝酒/, scene: 'front', min: 1200, start: [['put', 'jiu', { x: 172, y: 152 }], ['face', 'jiu', 'L'], ['put', 'player', 'door']], cue: [[/外面風大|九娘，外頭風大/, [['go', 'player', { x: 148, y: 148 }, { face: 'R' }]], 'pre']] },
  // v100hint.js:294：蘇嵐只是抱著托盤跑回去做事，跑到一半回頭看；「跑開了」被當成離開，自動規則讓她走出店門
  { when: /蘇嵐抱著托盤跑開了/, cue: [[/蘇嵐抱著托盤跑開了/, [['seq', ['go', 'qing', 'home', { run: true }], ['face', 'qing', 'player'], ['wait', 0.6]]], 'with']] },
  // v100hint.js:298：蘇嵐一邊擦桌子一邊自言自語，少掌櫃在旁邊看（後面是少掌櫃的心裡話）；自動規則讓她走到少掌櫃旁邊說
  { when: /嘴裡數著上面的正字/, cue: [[/嘴裡數著上面的正字/, [['go', 'qing', ['seat', 3]]], 'with'], ['@qing', [], 'pre']] },
  // v100hint.js:1209：墨羽一直坐在後院，少掌櫃走過去他才開口；自動規則讓他從後門走出來找少掌櫃
  { when: /回到客棧以後，墨羽坐在後院/, scene: 'f1', min: 430, cue: [[/回到客棧以後，墨羽坐在後院/, [['scene', 'rest', { moyu: 'stump', player: 'door' }]], 'pre'], [/回到客棧以後，墨羽坐在後院/, [['go', 'player', ['near', 'moyu', -18, 4]]], 'with']] },
  // v100hint.js:1349：謝夫在灶前站了一整夜，天快亮才點火，是在灶台邊說話；自動規則讓他走到帳台找少掌櫃
  { when: /天快亮的時候，謝夫終於點了火/, scene: 'f1', min: 320, cue: [[/天快亮的時候，謝夫終於點了火/, [['put', 'xiefu', 'stove'], ['go', 'player', ['near', 'xiefu', -18, 8], { run: true }]], 'pre'], ['@xiefu', [['face', 'xiefu', 'player']], 'pre']] },
  // v100hint.js:1468：甜姑在灶台邊刷鍋，一直背對著少掌櫃說話；自動規則讓她轉過來走到帳台前
  { when: /鍋早就刷完了/, scene: 'f1', cue: [[/鍋早就刷完了/, [['put', 'tiangu', 'stove'], ['face', 'tiangu', 'R'], ['go', 'player', ['near', 'tiangu', -20, 6]]], 'pre'], ['@tiangu', [['face', 'tiangu', 'R']], 'pre']] },
  // —— 一、主線、夜客、夥伴支線（story-01.js） ——
  // story-01.js 玄塵《亂葬崗的三天三夜》白天上墳（v156，2026-12-19 使用者要求到那個地方演、時辰是白天）：
  //   走出店門，換到亂葬崗（art-08 的 xuan_grave，上午）；走到小墳旁邊，玄塵在墳前跪下擺泡飯、磕頭，坐在墳邊吃完另一碗；最後坐到太陽偏西
  { when: /陪玄塵回了一趟亂葬崗/, scene: 'f1', min: 630, start: [],
    cue: [
      [/陪玄塵回了一趟亂葬崗/, [['seq', ['out', ['player', 'xuan'], { to: 'door', gap: 0.3 }], ['scene', 'xuan_grave', null], ['in', ['xuan', 'player'], [{ x: 96, y: 158 }, { x: 76, y: 162 }], { from: 'L', gap: 0.4 }]]], 'with'],
      [/正中央有一座小墳/, [['go', 'xuan', 'side2'], ['go', 'player', { x: 116, y: 162 }, { d: 0.4 }]]],
      [/貧道就是背靠著這塊碑/, [['face', 'xuan', 'R'], ['face', 'player', 'R']]],
      [/雙手捧起一碗泡飯/, [['seq', ['go', 'xuan', 'kneel'], ['item', 'xuan', 'bowl', 3], ['kneel', 'xuan']]]],
      [/端端正正擺在墳前，磕了三個頭/, [['seq', ['kneel', 'xuan'], ['bow', 'xuan'], ['bow', 'xuan'], ['bow', 'xuan'], ['stand', 'xuan'], ['go', 'xuan', 'side'], ['face', 'xuan', 'L'], ['item', 'xuan', 'bowl', 3], ['kneel', 'xuan']]]],
      [/孩兒來晚了/, [['emote', 'xuan', '淚', 3.2]]],
      [/坐到太陽偏西才回去/, [['time', 1040], ['go', 'player', ['near', 'xuan', 18, 4]], ['face', 'player', 'L']]],
    ] },
  // story-01.js 沈硯《第三副碗筷》回老家煮麵（v156，2026-12-19 使用者要求到那個地方演）：走出店門，換到鎮外的沈家老屋（art-08 的 sh_home，下午），
  //   沈大娘坐在門檻上挑菜；少掌櫃到灶間擀麵下鍋，沈硯進屋添辣油；最後沈硯端著放涼的第三碗麵，坐在門檻上吃完
  { when: /沈硯要回鎮外的老家一趟/, scene: 'f1', min: 870, start: [],
    cue: [
      [/沈硯要回鎮外的老家一趟/, [['seq', ['out', ['player', 'shenyan'], { to: 'door', gap: 0.3 }], ['scene', 'sh_home', { 'o:沈大娘': 'threshold' }], ['sitLow', 'o:沈大娘'], ['face', 'o:沈大娘', 'L'], ['in', ['shenyan', 'player'], [{ x: 122, y: 158 }, { x: 104, y: 162 }], { from: 'L', gap: 0.4 }]]], 'with'],
      [/硯兒回來啦/, [['go', 'shenyan', ['near', 'o:沈大娘', -20, 8]], ['face', 'player', 'o:沈大娘']]],
      [/你擀好麵，下鍋去煮/, [['seq', ['go', 'player', 'stove'], ['face', 'player', 'L'], ['practice', 'player', 'wok']], ['seq', ['wait', 0.8], ['go', 'shenyan', 'inside'], ['item', 'shenyan', 'jar', 2.4]]]],
      [/那一年以後，我娘就這樣了/, [['go', 'shenyan', ['near', 'player', -20, 4]], ['face', 'shenyan', 'player']]],
      [/第三碗麵放到都涼了/, [['seq', ['go', 'shenyan', 'inside'], ['item', 'shenyan', 'bowl', 5], ['go', 'shenyan', { x: 136, y: 148 }], ['face', 'shenyan', 'R'], ['kneel', 'shenyan']], ['seq', ['wait', 1.6], ['go', 'player', ['near', 'o:沈大娘', 22, 10]], ['face', 'player', 'L']]]],
    ] },
  // story-01.js 沈硯《第三副碗筷》沈大娘清醒（v156）：夜裡的沈家老屋。沈大娘拉著少掌櫃坐在門檻上說話，沈硯在灶間旁邊劈柴；
  //   劈柴聲停下來，最後沈硯走過來，在母親面前跪下
  { when: /打烊以後，沈硯帶你回了一趟老家/, alone: true, scene: 'f1', min: 1290, start: [],
    cue: [
      [/打烊以後，沈硯帶你回了一趟老家/, [['seq', ['out', ['player', 'shenyan'], { to: 'door', gap: 0.3 }], ['scene', 'sh_home', { 'o:沈大娘': 'threshold', player: { x: 136, y: 149 }, shenyan: 'chop' }], ['sitLow', 'o:沈大娘'], ['face', 'o:沈大娘', 'L'], ['sitLow', 'player'], ['face', 'player', 'R'], ['face', 'shenyan', 'R'], ['loop', 'shenyan', 'chop']]], 'with'],
      [/門外的劈柴聲停了/, [['loop', 'shenyan', null], ['droop', 'shenyan', 3], ['emote', 'shenyan', '…', 3]]],
      [/妳也是一個人扛著的啊/, [['go', 'shenyan', ['near', 'o:沈大娘', 16, 6]], ['face', 'shenyan', 'o:沈大娘']], 'pre'],
      [/在母親面前跪了下來/, [['face', 'o:沈大娘', 'R'], ['kneel', 'shenyan'], ['emote', 'shenyan', '淚', 4], ['emote', 'o:沈大娘', '淚', 4, { d: 0.4 }]]],
    ] },
  // story-01.js:997：墨羽帶你去山腳的舊屋（v156：換到 art-08 畫的山腳舊屋，屋前石頭上擺著酒、鹽、棉鞋）
  { when: /墨羽帶你去看他山腳的舊屋/, scene: 'f1', min: 840, start: [], cue: [
    [/墨羽帶你去看他山腳的舊屋/, [['seq', ['out', ["moyu","player"], { to: 'door', gap: 0.3 }], ['call', () => { Village141.gifts = 1; }], ['scene', 'moyu_hut', {}], ['in', ["moyu","player"], [{ x: 128, y: 162 }, { x: 106, y: 164 }], { from: 'L', gap: 0.4 }]]], 'with'],
    [/他還是把那雙棉鞋拿起來/, [['seq', ['go', 'moyu', { x: 160, y: 160 }], ['face', 'moyu', 'L'], ['call', () => { Village141.gifts = 2; }], ['item', 'moyu', 'cshoes', 6]]]],
  ] },
  // story-01.js:1038：半夜你一路找到碼頭，阿牛在扛貨；開頭第一句很長，碼頭沒被看到，被當成大堂
  { when: /你發現阿牛的鋪蓋是空的/, scene: 'mk_dock', min: 30, start: [['put', 'aniu', 'crates'], ['face', 'aniu', 'R'], ['put', 'player', 'edgeR'], ['go', 'player', { x: 92, y: 162 }, { face: 'L' }]] },   // v141：在碼頭演
  // v141：桃溪村內。v108join.js:191 送錢到碼頭（早上）；story-04.js:2239 胡九娘的七夕燈街（晚上的夜市）；story-04.js:2381 顧曲的三孔橋在鎮口的溪上，村口的圖沒有橋，照舊一起走出店門
  { when: /天一亮，你就帶著昨晚算好的錢去了碼頭/, scene: 'mk_dock', min: 380, start: [['put', 'qiushui', 'boat'], ['put', 'aniu', { x: 128, y: 152 }], ['face', 'qiushui', 'R'], ['face', 'aniu', 'L'], ['put', 'player', 'edgeL'], ['go', 'player', { x: 112, y: 160 }, { face: 'R' }]], cue: [[/一包一包交到秋水和阿牛手上/, [['seq', ['wait', 0.9], ['item', 'player', 'bundle', 1.2], ['wait', 0.8], ['item', 'qiushui', 'bundle', 2], ['item', 'aniu', 'bundle', 2]]], 'with'], [/^一、二、三……一文都沒少/, [['item', 'aniu', 'coin', 3]], 'with'], [/我這就去給我爹抓藥/, [['bow', 'qiushui']], 'with'], [/魚行的東家親自來認了那顆秤砣/, [['seq', ['in', 'o:魚行的東家', { x: 74, y: 154 }, { from: 'L', face: 'R' }], ['item', 'o:魚行的東家', 'token', 1.2], ['wait', 0.8], ['slash', 'o:魚行的東家']], ['face', ['player', 'qiushui', 'aniu'], 'L']], 'with'], [/欠俺們的錢|俺們的錢是還了，魚/, [['face', 'aniu', 'player']], 'with']] },
  // story-01.js:1547：瑤光在灶前煮粥；趕夜路的小販進門，她把粥端過去，畫面上都沒有
  { when: /瑤光要自己煮一碗蛋粥/, start: [['put', 'yaoguang', 'stove'], ['go', 'player', ['near', 'yaoguang', -6, 26]]], cue: [[/有個趕夜路的小販進來/, [['in', 'o:小販', { x: 150, y: 150 }], ['go', 'yaoguang', ['near', 'o:小販', 16, 0], { d: 0.8 }]]]] },
  // story-01.js:1572：白髮道人來投宿、進門盯著劍無歸，畫面上沒有人進來；他是來投宿的，最後上樓
  { when: /一位白髮蒼蒼的道人來投宿/, cue: [[/一位白髮蒼蒼的道人來投宿/, [['in', 'o:道人', { x: 112, y: 152 }]]]], end: [['out', 'o:道人', { to: 'stairs' }]] },
  // story-01.js:1684：在桃溪河口等水手（v156：在碼頭演，豆苗從右邊走過來）
  { when: /你們在桃溪河口來回等了幾趟/, scene: 'mk_dock', min: 1000, start: [['put', 'hailao', { x: 150, y: 156 }], ['put', 'player', { x: 126, y: 158 }], ['face', 'hailao', 'R'], ['face', 'player', 'R'], ['in', 'o:豆苗', { x: 184, y: 156 }, { from: 'R' }], ['face', 'o:豆苗', 'L']],
    cue: [
      [/布包裡是七塊小木牌/, [['give', 'o:豆苗', 'hailao', 'token']]],
      [/海老大蹲在地上，抱著頭/, [['kneel', 'hailao'], ['emote', 'hailao', '淚', 3]]],
      [/你遞了一條布巾過去/, [['go', 'player', ['near', 'o:豆苗', -14, 2]], ['give', 'player', 'o:豆苗', 'paper']]],
      [/老子要在這裡再學半年|舵，他先替老子握著/, [['stand', 'hailao']]],
    ] },
  // hearts.js 瑤池星影（v233）：夜探途中的事件，在雲頂瑤池演（art-09 的 yao_pool）
  { tag: 'h_yao_pool', when: /少的那一顆就是我/, scene: 'yao_pool', min: 1380, auto: false, start: [['put', 'yaoguang', { x: 128, y: 137 }], ['put', 'player', { x: 90, y: 137 }], ['face', ['yaoguang', 'player'], 'R']], cue: [
    [/少了一顆耶/, [['emote', 'yaoguang', '?', 1.8]], 'with'],
    [/水裡的倒影忽然變成了另一個少女/, [['seq', ['go', 'yaoguang', { x: 150, y: 138 }], ['kneel', 'yaoguang']]]],
    [/水面晃了一下/, [['emote', 'yaoguang', '!', 1.6]]],
    [/你握住瑤光的手/, [['seq', ['go', 'player', ['near', 'yaoguang', -14, 0], { face: 'R' }], ['stand', 'yaoguang'], ['face', 'yaoguang', 'player']]]],
    [/我們先回去刷鍋子/, [['jump', 'yaoguang']], 'with'],
  ] },
  // story-01.js:1711：鍾晚踮腳把銅鈴繫在門楣下，沒有走到門口
  { when: /從天闕回來的隔天，鍾晚解下腰間的銅鈴/, cue: [[/把銅鈴繫在門楣下/, [['go', 'zhongwan', 'inside']]]] },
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
  { tag: 'sagaTalk:wei2', scene: 'f1', when: /衛清商又站在門口|白衣的客人又站在門口/, start: [],
    cue: [[/衛清商又站在門口|白衣的客人又站在門口/, [['seq', ['go', 'player', ['near', 'wei', 16, 0]], ['face', 'player', 'wei'], ['face', 'wei', 'player']]]],
      [/他在桌邊坐下，從懷裡拿出/, [['go', 'wei', ['seat', 0]], ['go', 'player', ['near', 'wei', 0, 14], { d: 0.6 }]]]] },
  // story-01.js:2065：殷照夜站在櫃檯前把布老虎放在櫃檯上；自動規則讓她在旁白之後才從門口走進來
  //   v156：先站在門口，少掌櫃請她進來，她走到櫃檯前
  { tag: 'sagaTalk:yin2', scene: 'f1', when: /殷照夜又站在門口|紅衣的客人又站在門口/, start: [],
    cue: [[/殷照夜又站在門口|紅衣的客人又站在門口/, [['seq', ['go', 'player', ['near', 'yin', 16, 0]], ['face', 'player', 'yin'], ['face', 'yin', 'player']]]],
      [/她走到櫃檯前，從袖子裡拿出/, [['go', 'yin', 'deskF'], ['go', 'player', 'desk', { d: 0.6 }]]],
      ['@yin', [['face', 'yin', 'player']]]] },
  // story-01.js:2086：鶴使「門是關著的，我是從上面下來的」，已經坐在位子上，自動規則卻讓他從門口走進來；「一眨眼，位子上已經沒有人了」應該原地消失，不是走出店門
  //   v156：先站在門邊（門閂沒動過），少掌櫃走過去請他進來，他坐到角落的位子
  { tag: 'sagaTalk:heshi', scene: 'f1', when: /有個人站在門邊。門閂還好好地插著|鶴使又站在門邊/, start: [], cue: [
    [/有個人站在門邊|鶴使又站在門邊/, [['seq', ['go', 'player', ['near', 'heshi', 16, 0]], ['face', 'player', 'heshi'], ['face', 'heshi', 'player']]]],
    [/他在大堂角落的位子坐下|他還是坐到角落那個位子/, [['go', 'heshi', ['seatR', 1]], ['go', 'player', ['near', 'heshi', 0, 14], { d: 0.6 }]]],
    ['@heshi', [['face', 'heshi', 'player']]], [/一眨眼，位子上已經沒有人了/, [['fade', 'heshi']]]], end: [['fade', 'heshi']] },
  // story-01.js:2389：打烊後，你送客到門口、摸門楣上發光的匾額（v155 起打烊後演）；自動規則在大堂演
  { tag: 'sg_ward', when: /你把他們送到門口/, scene: 'front', min: 1380 },
  // story-01.js:2402：說到「後院裡，青苗蹲在田邊」換了地方，自動規則沒有換（旁白沒寫到「你」）
  { tag: 'sv_start', when: /阿蓮舀了一瓢井水嚐了一口/, cue: [[/青苗蹲在田邊/, [['scene', 'farm', { miao: 'field', player: 'midL' }]], 'pre']] },
  // story-01.js:2471：夜裡你爬上屋頂看天上的裂痕，玄塵（或白墨）、青苗也在；開頭第一句「五月初八，夜裡很悶熱。」太長，屋頂沒被看到，被當成大堂
  { tag: 'st_start', when: /你爬上屋頂去收晾著的桌布/, scene: 'f1', min: 1320, start: [['scene', 'front', { player: 'roof' }]], cue: [['@xuan', [['show', 'xuan', ['near', 'player', 16, 0]]]], ['@mo', [['show', 'mo', ['near', 'player', 16, 0]]]], ['@miao', [['show', 'miao', ['near', 'player', -16, 0]]]]] },
  // story-01.js:2503：清早開門，在門檻上發現東西；自動規則在大堂演
  { tag: 'saga_echo', when: /清早開門，門檻上/, scene: 'front' },
  // —— 二、早上的主線和支線、節慶、羈絆、心意、七夕（story.js、story-02／03／04.js） ——
  // story-02.js:87：金鈴借灶房做糖人，旁白「灶房裡甜得發膩」之後都在灶邊；自動規則一直在大堂
  { when: /灶房裡甜得嗆鼻子/, cue: [[/灶房裡甜得嗆鼻子/, [['go', 'player', { x: 262, y: 150 }], ['go', 'jinling', 'stove']], 'pre']] },
  // story-02.js:87：烤全羊是在後院（炭火燒到半夜），後面兩句接著說駝鈴；自動規則一直在大堂
  //   v157：第一句艾山在大堂說要烤全羊（scene: 'f1'，以前自動規則從第一句就切到後院），旁白說到炭火才到後院，駝隊的人和駱駝也在
  { when: /駝隊明天就往西走了/, scene: 'f1', extras: CARAVAN157, cue: [[/後院的炭火燒到半夜/, FEAST157, 'pre']] },   // v157：駝隊的人和一隻駱駝也在後院
  // story-05.js:237：同一步的另一個版本（駝隊已經走了，改成回程路過），記錄裡沒有，但炭火也是在後院；跟上一筆一樣換到後院
  { when: /駝隊路過鎮上了/, scene: 'f1', extras: CARAVAN157, cue: [[/後院的炭火燒到半夜/, FEAST157, 'pre']] },
  // story-02.js:301：最後一趟鏢路第二步：亂石堆下找到鏢箱、被跟蹤、打完靠著鏢箱坐下，全在荒山（v156：換到 art-08 畫的山路亂石堆，雨後）
  { when: /扒開亂石堆，鏢箱還在/, scene: 'rock_road', min: 900, start: [['hide', 'player']], cue: [
    [/扒開亂石堆，鏢箱還在/, [['in', ['shan', 'qing', 'moyu'], [{ x: 150, y: 160 }, { x: 176, y: 156 }, { x: 204, y: 162 }], { from: 'R', gap: 0.35, face: 'L' }]], 'with'],
    ['@moyu', [['face', 'moyu', 'R'], ['emote', 'moyu', '!']]],
    ['@qing', [['slash', 'qing']]],
    ['@shan', [['face', 'shan', 'R']]],
    [/三個人靠著鏢箱坐下來/, [['seq', ['go', 'shan', { x: 106, y: 162 }], ['floor', 'shan']], ['seq', ['go', 'qing', { x: 130, y: 160 }], ['floor', 'qing']], ['seq', ['go', 'moyu', { x: 154, y: 162 }], ['floor', 'moyu']]]],
  ] },
  // story-02.js:301：第三步把鏢送到收鏢的小姑娘家，大家在那裡說話（v156：換到 art-08 畫的農家院門，小姑娘躲在她娘身後）
  { when: /收鏢的是個十一歲的小姑娘/, scene: 'cottage', min: 840, start: [['hide', 'player']], cue: [
    [/收鏢的是個十一歲的小姑娘/, [['put', 'o:婦人', 'gateF'], ['put', 'o:小姑娘', { x: 176, y: 143 }], ['face', ['o:婦人', 'o:小姑娘'], 'L'], ['in', ['shan', 'qing', 'moyu'], [{ x: 132, y: 156 }, { x: 112, y: 160 }, { x: 94, y: 156 }], { from: 'L', gap: 0.35 }]], 'with'],
    [/下次還要走鏢的話，叫我一聲/, [['nod', 'moyu']], 'with'],
    [/小姑娘把鞋子放在手掌上比了比/, [['go', 'o:小姑娘', { x: 150, y: 152 }], ['seq', ['wait', 0.8], ['jump', 'o:小姑娘']]]],
    [/鐵山把那面破鏢旗重新縫好了/, [['go', ['moyu', 'qing', 'shan'], [{ x: 90, y: 160 }, { x: 108, y: 160 }, { x: 126, y: 160 }], { face: 'R' }], ['seq', ['wait', 0.8], ['jump', 'o:小姑娘']]]],
  ] },
  // story-02.js:313：月下三盞茶第三步：三個人並排坐在屋頂上；開頭第一句「那一夜的月亮特別大。」就停了，沒讀到屋頂
  { when: /三個人並排坐在屋頂上/, scene: 'roof' },
  // story-02.js:335：一畝三分地第一步：青苗說「這塊地」、四個人蹲在地頭；開頭三句都是對話，沒判斷出田地
  { when: /這塊地種什麼死什麼/, scene: 'farm', start: [['put', 'miao', 'mid'], ['put', 'laohuai', { x: 138, y: 160 }], ['put', 'aniu', { x: 196, y: 162 }], ['put', 'qiushui', { x: 220, y: 158 }], ['put', 'player', { x: 112, y: 164 }], ['face', ['player', 'laohuai'], 'R'], ['face', ['aniu', 'qiushui'], 'L'], ['kneel', 'miao']], cue: [[/俺去河邊挑淤泥/, [['jump', 'aniu']], 'with'], [/你跟著我的船走/, [['nod', 'qiushui']], 'with'], [/四個人蹲在地頭/, [['kneel', 'laohuai'], ['kneel', 'aniu'], ['kneel', 'qiushui']], 'with']] },
  // story-02.js:346：絕頂之約第一步：旁白寫三個人各佔一張桌子；自動規則讓三個人都走到少掌櫃旁邊
  { when: /三個人各佔一張桌子/, auto: false, start: [['put', 'lubu', ['seat', 0]], ['put', 'yan', ['seatR', 0]], ['put', 'yaoguang', { x: 104, y: 87 }], ['put', 'player', 'midR'], ['face', 'lubu', 'R'], ['face', 'yan', 'L'], ['guests', 5]], cue: [[/^那個白頭髮的！/, [['jump', 'lubu']], 'with'], [/今晚會打破十七只碗/, [['glow', 'yaoguang', '#c8d8ff', 2]], 'with'], [/滿大堂的客人喝湯/, [['guests', '汗', 2.4]], 'with'], [/別在店裡打/, [['headshake', 'player']], 'with']] },
  // story-02.js:346：第二步在孤峰劍冢打完架（v156：借祕境劍心崖的背景，夜裡；雲被劈開三次用閃光和震動；最後三個人一起往左邊走）
  { when: /只見山頂的雲被劈開了三次/, scene: 'sword_cliff', min: 1320, start: [['hide', 'player'], ['put', 'lubu', { x: 110, y: 156 }], ['put', 'yan', { x: 196, y: 156 }], ['put', 'yaoguang', { x: 64, y: 160 }], ['face', 'lubu', 'R'], ['face', 'yan', 'L'], ['face', 'yaoguang', 'R']], cue: [
    [/山頂的雲被劈開了三次/, [['seq', ['slash', 'lubu', 2], ['flash', '#ffffff', 0.5], ['slash', 'yan', 2], ['flash', '#ffffff', 0.5], ['quake', 0.4, 1], ['flash', '#ffffff', 0.7]]], 'with'],
    ['@lubu', [['jump', 'lubu']]],
    [/三個人頭一回走成/, [['out', ['yaoguang', 'lubu', 'yan'], { to: 'L', gap: 0.4 }]]],
  ] },
  // story-02.js:357：守脈三人第二步：在熔岩深淵的石柱前補符、埋桃核（v156：借祕境熔岩深淵的背景，加畫刻著「地火」的石柱）
  { when: /熔岩深淵裡，那根刻著/, scene: 'lava', start: [['hide', 'player'], ['put', 'xuan', { x: 196, y: 158 }], ['put', 'tie', { x: 168, y: 162 }], ['put', 'miao', { x: 142, y: 160 }], ['face', ['xuan', 'tie', 'miao'], 'R']], cue: [
    [/熔岩深淵裡，那根刻著/, [['glow', 'xuan', '#ffb060', 2]], 'with'],
    ['@tie', [['face', 'tie', 'miao']]],
    ['@miao', [['seq', ['go', 'miao', { x: 216, y: 171 }], ['kneel', 'miao'], ['item', 'miao', 'fruit', 2]]], 'with'],
    [/符補好了，石頭墊穩了/, [['item', 'xuan', 'talisman', 1.6], ['seq', ['wait', 1.2], ['quake', 0.5, 1], ['flash', '#ffd080', 0.8]]]],
  ] },
  // story-02.js:368：兩張帖子之間第三步：旁白寫衛清商和殷照夜坐在同一張桌子看證據；兩個人沒有台詞，自動規則不會叫他們進來
  { when: /衛清商和殷照夜頭/, scene: 'f1', start: [['put', 'wei', { x: 80, y: 100 }], ['put', 'yin', { x: 98, y: 102 }], ['put', 'shenyan', { x: 56, y: 124 }], ['put', 'mo', { x: 80, y: 128 }], ['put', 'ruyan', { x: 104, y: 126 }], ['put', 'player', { x: 130, y: 122 }], ['face', ['player', 'ruyan', 'yin'], 'L'], ['face', 'shenyan', 'R']], cue: [[/把桌上的三樣東西/, [['item', 'wei', 'book', 2.6], ['item', 'yin', 'paper', 2.6]], 'with'], [/在下替兩位算過了/, [['item', 'mo', 'book', 2.4]], 'with'], [/殷照夜把那疊口供翻回第一頁/, [['droop', 'wei', 2.4], ['item', 'yin', 'paper', 2.6]], 'with'], [/我會把它說成一個好故事的/, [['bow', 'ruyan']], 'with']] },
  // story-03.js:62：打烊以後，慧明禪師還在灶前邊敲木魚邊看豆腐；自動規則讓他從原位走過來
  { when: /灶房裡還有木魚聲/, scene: 'kitchen', min: 1290, start: [['put', 'huiming', 'stove']] },
  // story-03.js:62：慧明禪師夜裡已經坐在後院對著紅燒肉；自動規則讓他等開口時才從後門走進來
  { when: /慧明禪師坐在後院，面前擺著一碗/, scene: 'rest', start: [['put', 'huiming', 'R1'], ['face', 'huiming', 'L']] },
  // story-03.js:67：血手廚魔早就在灶房把甜菜根按在砧板上；自動規則讓他從原位走過來
  { when: /正把一顆甜菜根按在砧板上/, scene: 'kitchen', min: 1290, start: [['put', 'xueshou', 'stove']] },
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
  { when: /規規矩矩站在門檻外/, scene: 'front', start: [['put', 'huiming', { x: 178, y: 150 }], ['face', 'huiming', 'L'], ['put', 'player', 'door'], ['face', 'player', 'huiming']], cue: [[/貧僧白天輸得心服口服/, [['bow', 'huiming']], 'with'], [/^禪師請進/, [['seq', ['go', 'player', { x: 144, y: 146 }, { face: 'R' }], ['bow', 'huiming'], ['out', 'huiming', { to: 'door' }]]], 'with'], [/三個晚上過去了/, [['out', 'player', { to: 'door' }]], 'with']] },
  // story-03.js:103：大門開了，血手廚魔已經站在大堂中央、你抄起撢子；自動規則等他開口才從門口走進來。後面把紙拍在櫃檯上也沒演
  { when: /客棧大門無聲無息地開了/, cue: [[/客棧大門無聲無息地開了/, [['in', 'xueshou', 'mid', { slow: true }]], 'pre'], [/寫得密密麻麻的紙，拍在櫃檯上/, [['go', 'xueshou', 'deskR']]]] },
  // story-03.js:210：旁白寫慧明禪師把舊缽放在櫃檯上；自動規則沒走過去
  { when: /放在了櫃檯上/, cue: [[/放在了櫃檯上/, [['go', 'huiming', 'deskR']]]] },
  // story-03.js:220：旁白寫他把字條貼在灶頭上，最後一句「貼在這裡」；自動規則沒走過去
  { when: /端端正正貼在了灶頭上/, start: [['put', 'xueshou', { x: 264, y: 126 }], ['face', 'xueshou', 'L'], ['put', 'player', { x: 232, y: 130 }], ['face', 'player', 'R']], cue: [[/端端正正貼在了灶頭上/, [['go', 'xueshou', 'stove']]]] },
  // story-03.js:508：孫婆婆把你叫到房裡，整段在她房裡說；自動規則讓她走到大堂少掌櫃旁邊。改成兩個人一起上樓（台詞照播）
  { when: /婆婆收著的那塊老茶餅/, auto: false, start: [['out', ['sunpo', 'player'], { to: 'stairs', gap: 0.4 }]] },
  // story-04.js:421：打烊後拾光已經蹲在灶房門口等水滾；自動規則讓他從原位走過來
  { when: /拾光蹲在灶房門口，盯著一鍋還沒滾的水/, scene: 'kitchen', start: [['put', 'shiguang', 'kdoor']] },
  // story-04.js:421：深夜拾光已經坐在大堂裡攤著冊子；自動規則讓他從原位走過來
  { when: /拾光坐在大堂裡，面前攤著一本空白的冊子/, start: [['put', 'shiguang', 'L2']] },
  // story-04.js:421：拾光坐在門口的台階上，最後「你陪他在台階上坐了很久」；自動規則在大堂（「門口的台階」沒被當成門前）
  { when: /拾光一個人坐在門口的台階上，回頭看著櫃檯上那只更漏/, scene: 'f1', start: [['scene', 'front', { shiguang: { x: 148, y: 142 } }], ['in', 'player', { x: 172, y: 142 }, { from: 'door' }]] },
  // story-04.js:453：拾光拿著三百文一個人去市集，一個時辰後回來；自動規則沒讓他出門也沒讓他回來（「去了市集」不在離開的字裡）
  { when: /每一個攤子的每一|阿蓮買菜(他|她)看過三次/, cue: [[/一個人去了市集/, [['out', 'shiguang']]], [/一個時辰後(他|她)回來了/, [['in', 'shiguang', ['near', 'player', 0, 21]]], 'pre']] },
  // story-04.js:545：海若提著燈走進大堂忽然停住，拾光正在櫃檯擦更漏；自動規則讓海若從原位走過來、拾光從原位走過來
  { when: /海若提著燈走進大堂/, start: [['put', 'shiguang', 'deskR'], ['seq', ['put', 'haire', 'outside'], ['go', 'haire', 'inside'], ['emote', 'haire', '!', 1.4]]] },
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
    [/帶你爬上鎮外的小土坡/, [['seq', ['out', ['aishan', 'player'], { to: 'door', gap: 0.3 }], ['scene', 'knoll', {}], ['in', ['aishan', 'player'], ['rugR', 'rugL'], { from: 'L', gap: 0.4 }], ['floor', 'aishan'], ['floor', 'player'], ['face', 'aishan', 'L'], ['face', 'player', 'R']]], 'with'],
    [/他把毯子分你一半，奶茶倒了兩碗/, [['item', 'aishan', 'bowl', 2], ['seq', ['wait', 0.6], ['give', 'aishan', 'player', 'bowl']]]],
  ] },
  // story-04.js:2303：白芷已經把板凳搬到院子裡；自動規則讓她等開口才從後門走進來
  { when: /白芷搬了兩張板凳到院子裡/, scene: 'rest', start: [['put', 'baizhi', 'midR']] },
  // story-04.js:2325：紅綃在客棧說「走，去河邊」，第四句起在河邊跳舞；自動規則整段在大堂
  //   v156：「河邊沒有人」起換到夜裡的碼頭（桃溪村內），兩個人在岸邊跳舞
  { when: /班子來請紅綃跳一折壓軸/, auto: false, start: [['go', 'hongxiao', ['near', 'player', 0, 21]]], cue: [[/河邊沒有別人/, [['seq', ['out', ['player', 'hongxiao'], { to: 'door', gap: 0.3 }], ['scene', 'mk_dock', {}, 1290], ['in', ['hongxiao', 'player'], [{ x: 170, y: 156 }, { x: 154, y: 156 }], { from: 'L', gap: 0.3 }], ['face', 'hongxiao', 'L'], ['face', 'player', 'R']]], 'pre'],
    [/一、二、三/, [['loop', 'hongxiao', 'f150_twirl']]], [/又踩到了/, [['loop', 'hongxiao', null], ['jump', 'hongxiao']]], [/踩到她的舞鞋十一次/, [['loop', 'hongxiao', 'f150_twirl']]]] },
  // story-04.js:2357：莫回經過櫃檯後面的鏡子停了一下才走過來，後來把盒子擺在窗台上一直盯著；自動規則兩個動作都沒演
  { when: /莫回捧著一只小木盒來找你/, cue: [[/(他|她)經過櫃檯後面那面鏡子/, [['seq', ['go', 'mohui', 'deskL'], ['emote', 'mohui', '…', 1.2], ['wait', 0.6], ['go', 'mohui', ['near', 'player', 0, 21]]]]], [/(他|她)把盒子擺在窗台上/, [['go', 'mohui', { x: 112, y: 52 }], ['go', 'player', { x: 130, y: 56 }, { d: 0.6 }]]]] },
  // story-04.js:2370：鍾晚提著兔子燈在門口等你，整段在門口（銅鈴、蠟燭）；自動規則在大堂讓她走過來
  { when: /鍾晚在門口等你，手裡提著一盞兔子燈/, scene: 'f1', start: [['scene', 'front', { zhongwan: { x: 146, y: 146 } }], ['in', 'player', { x: 170, y: 146 }, { from: 'door' }]] },
  // story-04.js:2401：「你在後院找到了劍無歸」：他早就在石桌邊；自動規則讓他等開口才從後門走進來
  { when: /你在後院找到了劍無歸/, scene: 'rest', start: [['put', 'yan', 'midR']] },
  // story-04.js:2411：隔壁的孩子探頭看了一眼，尖叫一聲跑了；孩子沒有台詞，沒演
  { when: /血手廚魔端來一盤巧果/, extras: { cKid: { skin: '#f4d0ae', hair: '#2a2020', style: ['twinbuns'], acc: '#c84a4a', cloth: '#e8a040', clothS: '#c08030', accent: '#c84a4a', pants: '#5a4a3a' } }, cue: [[/隔壁的孩子探頭看了一眼/, [['seq', ['in', 'cKid', 'inside'], ['emote', 'cKid', '!', 0.8], ['out', 'cKid', { run: true }]]]]] },
  // story-04.js:2421：拾光坐在門口的台階上，小黃狗叼著巧果從門口竄過去、王大娘在後面追；自動規則在大堂，追的人也沒演
  { when: /拾光坐在門口的台階上，身邊擺著兩碗巧果/, scene: 'f1', extras: { cWang: { skin: '#eec8a4', hair: '#4a3a34', style: ['bun'], acc: '#8a6a4a', cloth: '#a05a4a', clothS: '#7a4234', accent: '#e8d8b0', pants: '#4a3a30' } }, start: [['scene', 'front', { shiguang: { x: 150, y: 142 } }], ['in', 'player', { x: 172, y: 142 }, { from: 'door' }]], cue: [[/一隻小黃狗叼著巧果從門口竄了過去/, [['seq', ['in', 'cWang', { x: 130, y: 162 }, { from: 'L', run: true }], ['out', 'cWang', { to: 'R', run: true }]]]]] },
  // story-04.js:2451：墨羽和秋水推開後門看雨，後來衝進雨裡去救人、半夜才回來；開頭第一句就停了沒讀到後門，兩個人出門、回來也沒演
  { when: /墨羽和秋水同時推開後門/, scene: 'rest', start: [['put', 'p:rain', { x: 160, y: 179 }]], cue: [[0, [['in', ['moyu', 'qiushui'], ['midR', 'midL'], { gap: 0.2 }]], 'with'], [/兩個人已經衝進了雨裡/, [['out', ['moyu', 'qiushui'], { gap: 0.2, run: true }], ['seq', ['wait', 1.2], ['go', 'player', { x: 52, y: 82 }], ['item', 'player', 'lamp', 4], ['wait', 0.6], ['time', 1400]]]], [/秋水的船終於靠了岸/, [['time', 1420], ['hide', 'p:rain'], ['go', 'player', { x: 118, y: 130 }, { face: 'R' }], ['put', 'qiushui', { x: 336, y: 128 }], ['put', 'moyu', { x: 352, y: 130 }], ['put', 'b:sheep', { x: 340, y: 136 }], ['go', 'qiushui', { x: 142, y: 128 }, { face: 'L' }], ['go', 'moyu', { x: 180, y: 128 }, { face: 'L' }], ['go', 'b:sheep', { x: 200, y: 133 }, { face: 'L' }]], 'pre'], [/牠一路都在踢我/, [['jump', 'b:sheep'], ['emote', 'moyu', '汗', 1.8]], 'with'], [/她把手裡的船槳遞給墨羽/, [['give', 'qiushui', 'moyu', 'pole']], 'with'], [/以後我教/, [['nod', 'moyu']], 'with']] },
  // story-04.js:2471：艾山早就在後院烤羊肉；紅綃先是從窗子探頭罵人，第三句才「披著衣裳出來」。自動規則讓兩個人都在開口時從後門走進來
  { when: /艾山在後院烤羊肉，邊烤邊唱/, scene: 'rest', start: [['put', 'p:grill', { x: 176, y: 134 }], ['put', 'aishan', { x: 200, y: 132 }], ['face', 'aishan', 'L'], ['put', 'player', { x: 128, y: 140 }], ['face', 'player', 'R']], cue: [[/屋裡的窗子砰地打開/, [['emote', 'aishan', '♪', 2.4], ['seq', ['wait', 0.8], ['quake', 0.2, 1], ['show', 'hongxiao', { x: 48, y: 78 }]]], 'with'], ['@hongxiao', [['face', 'hongxiao', 'R'], ['emote', 'hongxiao', '怒', 1.8]], 'with'], [/^鬼醒了正好|醒了正好/, [['item', 'aishan', 'plate', 2]], 'with'], [/紅綃披著衣裳出來/, [['seq', ['quake', 0.2, 1], ['hide', 'hongxiao'], ['wait', 0.8], ['in', 'hongxiao', { x: 152, y: 132 }, { face: 'R' }], ['item', 'hongxiao', 'plate', 2]]], 'with'], [/^我不走。我已經在這裡落腳了|我在這裡落腳了/, [['nod', 'aishan']], 'with'], [/艾山又唱了起來/, [['emote', 'aishan', '♪', 3], ['emote', 'hongxiao', '♪', 3]], 'with']] },
  // story-04.js:2482：戲班班主上門請紅綃、她一個人坐到很晚、艾山從灶房端羊肉出來、在灶房門口跳舞、當晚去回班主再回來；班主沒有台詞，其他走動自動規則都沒演
  { when: /鎮上來了一個新戲班/, auto: false, extras: { cBanzhu: { skin: '#efc39f', hair: '#2a2228', style: ['scholarcap', 'beard'], acc: '#c8a040', cloth: '#8a3a5a', clothS: '#6a2a44', accent: '#e8c060', pants: '#3a2430' } }, start: [['in', 'cBanzhu', 'mid'], ['seq', ['go', 'hongxiao', 'midL'], ['face', 'hongxiao', 'cBanzhu']]], cue: [[/她一個人坐在大堂/, [['out', 'cBanzhu'], ['seq', ['wait', 0.6], ['go', 'hongxiao', 'L2']], ['seq', ['wait', 1.6], ['put', 'aishan', 'kitchen'], ['go', 'aishan', 'L1']]], 'pre'], [/紅綃就在灶房門口跳/, [['seq', ['go', 'hongxiao', { x: 252, y: 164 }, { face: 'R' }], ['loop', 'hongxiao', 'ribbon']], ['seq', ['go', 'aishan', { x: 276, y: 158 }, { face: 'L' }], ['emote', 'aishan', '♪', 2.4]]], 'with'], [/紅綃披上外衣，出門去回了班主/, [['loop', 'hongxiao', null], ['seq', ['scene', 'f1', { player: 'desk', aishan: { x: 104, y: 172 } }, 1380], ['item', 'aishan', 'bundle', 1.6], ['in', 'hongxiao', { x: 82, y: 175 }, { run: true, face: 'R' }], ['item', 'hongxiao', 'bundle', 2]]]]] },
  // story.js:86：金鈴早就在廚房對著草魚練片魚；自動規則讓她從原位走過來
  { when: /廚房裡咚咚咚響得急/, scene: 'kitchen', start: [['put', 'jinling', 'stove']] },
  // story.js:86：小乞兒蹲在後門口，金鈴端出蝦餃，小乞兒吃完鞠躬跑走；乞兒沒有台詞沒演。後門在廚房後面，改在廚房演（自動規則切到後院，人會從客棧那一側的門走出去）
  { when: /後門口蹲著一個小乞兒/, scene: 'kitchen', extras: { cBeg: { skin: '#d8a880', hair: '#3a2a22', style: ['short'], acc: '#6a5a4a', cloth: '#8a7a64', clothS: '#6a5a48', accent: '#5a4a3a', pants: '#5a4a38' } }, start: [['in', 'cBeg', { x: 300, y: 178 }, { from: 'kitchen' }], ['put', 'jinling', 'stove']], cue: [[/後門口蹲著一個小乞兒/, [['go', 'jinling', ['near', 'cBeg', -16, 0], { d: 0.6 }]]], [/小乞兒吃完，對她鞠了個躬才跑走/, [['out', 'cBeg', { to: 'kitchen', run: true }]]]] },
  // story.js:103：沈硯巡完街已經坐在院子石凳上擦鐵尺；自動規則讓她等開口才從後門走進來
  { when: /坐在院子的石凳上擦鐵尺/, scene: 'rest', start: [['put', 'shenyan', 'midR']] },
  // story.js:103：旁白寫沈硯把腰牌掛在櫃檯上；自動規則沒走過去
  { when: /知縣大人要調我回縣城，升我當捕頭/, cue: [[/沈硯把一塊磨得發/, [['go', 'shenyan', 'deskR']]]] },
  // story.js:121：柳如煙坐在窗邊寫東西；自動規則讓她從原位走過來。改成先在窗邊，開口時再走過來
  { when: /在小本子上寫兩行/, start: [['put', 'ruyan', { x: 112, y: 52 }]] },
  // story.js:135：艾山已經蹲在後院火堆旁撒香料；自動規則讓他等開口才從後門走進來
  { when: /艾山蹲在火堆旁邊/, scene: 'rest', start: [['put', 'aishan', 'R1']] },
  // story.js:154：蘇嵐在屋頂上告白；屋頂上只放了她（答應／婉拒的台詞是選了以後才插進來的，少掌櫃沒被放上屋頂）
  { when: /屋頂上，?蘇嵐抱著劍，?望著青嵐山的方向/, scene: 'roof', start: [['put', 'player', ['near', 'qing', 16, 0]]] },
  // story.js:231：白墨已經暈倒在客棧門口；自動規則讓他從街上走過來。喝了熱湯以後（「總算撿回一條命」）改在大堂
  { when: /暈倒在客棧門口，掐人中/, scene: 'f1', start: [['scene', 'front', { mo: { x: 132, y: 150 }, player: { x: 178, y: 152 } }], ['face', 'player', 'L'], ['lie', 'mo']], cue: [[/快先進來喝碗熱湯/, [['in', 'lian', { x: 156, y: 144 }, { from: 'door', run: true, face: 'L' }]], 'pre'], [/總算撿回一條命/, [['call', () => (Here202.in('lian') ? [['seq', ['scene', 'f1', { mo: { x: 61, y: 112 }, player: { x: 42, y: 120 }, lian: { x: 80, y: 126 } }], ['stand', 'mo'], ['face', ['mo', 'player'], 'R'], ['face', 'lian', 'L'], ['item', 'mo', 'bowl', 2.4]]] : [['seq', ['scene', 'f1', { mo: { x: 61, y: 112 }, player: { x: 42, y: 120 } }], ['stand', 'mo'], ['face', ['mo', 'player'], 'R'], ['item', 'mo', 'bowl', 2.4]]])]], 'pre'], [/聖賢書墊在最底下/, [['item', 'mo', 'book', 2.4]], 'with'], [/那試壞的菜怎麼辦/, [['emote', 'player', '汗', 1.6]], 'with'], [/試壞的都由在下來吃/, [['bow', 'mo']], 'with']] },
  // story.js:394：天剛亮，姜鐵兒在後院守著爐子敲了一整夜；自動規則讓她等開口才從後門走進來
  { when: /我就切了一小塊邊角料/, scene: 'rest', start: [['put', 'tie', 'R1'], ['face', 'tie', 'L']], cue: [[0, [['loop', 'tie', 'forge']], 'with'], [/打出這把菜刀/, [['loop', 'tie', null], ['seq', ['go', 'tie', 'midR', { face: 'L' }], ['item', 'tie', 'blade', 3]]], 'with'], [/^睡不著嘛/, [['emote', 'tie', '汗', 1.4]], 'with'], [/她把剩下的隕鐵翻過來/, [['seq', ['go', 'tie', 'R1', { face: 'L' }], ['kneel', 'tie']], ['go', 'player', 'midR', { face: 'R' }]], 'with'], [/就我，?跟我爹/, [['stand', 'tie'], ['droop', 'tie', 2]], 'with']] },
  // story.js:430：金鈴轉身就走，「走到門口，又回頭看了阿蓮一眼」；自動規則直接走出店門，沒有在門口回頭
  { when: /踢館的隔天清晨，金鈴又出現在客棧門口/, cue: [[/金鈴張了張嘴，轉身就走/, [['seq', ['go', 'jinling', 'inside'], ['face', 'jinling', 'lian'], ['wait', 0.9], ['out', 'jinling']]]]] },
  // story.js:439：深夜有人拍客棧後門，門一開金鈴跌了進來；自動規則切到後院、讓她從客棧那一側的門走進院子，方向反了。改在廚房演，她從廚房後面跌進來
  { when: /有人砰砰地拍客棧的後門|回了金鼎樓一趟|一個人回了縣城/, scene: 'kitchen', min: 1380, cue: [[/門一開，金鈴跌了進來/, [['in', 'jinling', { x: 286, y: 170 }, { from: 'kitchen', run: true }]]]] },
  // story.js:465：林家沉冤在縣衙公堂對質，整段不在客棧（v156：換到 art-08 畫的縣衙公堂；阿蓮、金大福跪在堂下，少掌櫃站在旁邊）
  { tag: 'm1_trial', when: /十月初五，縣衙公堂/, scene: 'yamen', min: 600, start: [['put', 'lian', 'kneelL'], ['put', 'qian', 'kneelR'], ['put', 'player', 'sideL'], ['face', 'lian', 'R'], ['face', 'qian', 'L'], ['face', 'player', 'R'], ['kneel', 'lian'], ['kneel', 'qian']],
    cue: [
      ['@qian', [['face', 'qian', 'lian']]],
      [/知縣聽得打了個呵欠/, [['quake', 0.3, 0.6], ['stand', 'qian'], ['seq', ['wait', 0.8], ['out', 'qian', { to: 'R' }]]]],
      ['@lian', [['stand', 'lian'], ['go', 'lian', ['near', 'player', 18, 2]], ['face', 'lian', 'player'], ['face', 'player', 'lian']]],
    ] },
  // —— v235：公堂輸掉的隔天早上（story.js 的 m1_after）。阿蓮在灶前生火、切菜，大家一個一個找藉口擠到灶房門口 ——
  { tag: 'm1_after', when: /隔天早上，天還沒亮，灶房裡就有了聲音/, scene: 'kitchen', min: 320, auto: false, start: [['put', 'lian', 'stove'], ['face', 'lian', 'R'], ['kneel', 'lian'], ['put', 'player', 'counterEnd'], ['face', 'player', 'R']],
    cue: [
      [/灶台旁邊的牆上多了一張紙/, [['go', 'player', 'kdoor'], ['face', 'player', 'R']], 'with'],
      [/少掌櫃早。阿蓮想把它貼在這裡/, [['stand', 'lian'], ['face', 'lian', 'L']], 'with'],
      [/她說完就低頭切菜/, [['face', 'lian', 'R'], ['practice', 'lian', 'chop'], ['seq', ['wait', 1.8], ['droop', 'lian', 2.2]]], 'with'],
      [/沒多久，灶房門口擠了好幾個人/, [['call', () => {
        const ids = State.joined().filter((id) => id !== 'lian' && Here202.in(id)).slice(0, 4), at = [[232, 168], [214, 160], [222, 176], [200, 170]];
        return [['go', 'player', { x: 262, y: 168 }], ...ids.map((id, i) => ['in', id, { x: at[i][0], y: at[i][1] }, { from: 'L', face: 'R', d: i * 0.5 }])];
      }]], 'with'],
      [/你們再站下去/, [['face', 'lian', 'L']], 'with'],
      [/阿蓮笑了，捲起袖子又去量米/, [['emote', 'lian', '♪', 2.6]], 'with'],
    ] },
  // —— v156（2026-12-19 使用者要求「所有劇情如果需要的背景，都請一並繪製」）：原本在大堂或後院演的外面場景，換到 art-08 v156place 畫的地方 ——
  // story-01.js sg_cellar：叔父寄來鑰匙，打開地窖的石門。信在櫃檯讀，「石門後面」那一句起換到仙脈井（從石階走下來）
  { tag: 'sg_cellar', scene: 'f1', cue: [
    [/石門後面沒有酒，也沒有醬缸/, [['seq', ['out', 'player', { to: 'door' }], ['scene', 'xian_well', { player: 'stairs' }], ['go', 'player', 'wellL'], ['face', 'player', 'R']]], 'pre'],
    [/你站在井邊/, [['quake', 0.3, 1.2]]],
    [/往後退了一步，?才好些/, [['glow', 'player', '#80f0e0', 2], ['go', 'player', { x: 100, y: 160 }]]],
    [/井邊的石龕裡/, [['seq', ['go', 'player', 'niche'], ['wait', 0.4], ['item', 'player', 'book', 3]]]],
    [/它自己就是井蓋/, [['face', 'player', 'R']]],
  ] },
  // 表白、教撒網：秋水的小船在溪中央（夜裡；表白答應以後換你撐船）
  { when: /秋水沒把船槳要回去/, scene: 'creek_boat', min: 1290, start: [['put', 'player', 'stern'], ['put', 'qiushui', 'bow'], ['face', 'player', 'R'], ['face', 'qiushui', 'L'], ['item', 'player', 'pole', 2]],
    cue: [[/她坐在船頭/, [['sitLow', 'qiushui']]]] },
  { when: /秋水帶你到桃溪邊試了一網/, scene: 'creek_boat', start: [['put', 'qiushui', 'stern'], ['put', 'player', 'mid'], ['face', 'qiushui', 'R'], ['face', 'player', 'L']],
    cue: [[/秋水帶你到桃溪邊試了一網/, [['item', 'player', 'bundle', 1.6], ['seq', ['wait', 1.4], ['item', 'player', 'fruit', 2]]]]] },
  // battle-08 節慶：重陽上山登高到青崖觀（白天），老道士拿悟道丹出來；元宵燈謎在白天的市集
  { tag: 'exp56_climb', scene: 'qingya', min: 630, start: [['put', 'o:老道士', 'gate'], ['face', 'o:老道士', 'L'], ['in', 'player', { x: 150, y: 160 }, { from: 'L' }]],
    cue: [[/觀裡的老道士瞧見你們身上的兵器/, [['go', 'o:老道士', ['near', 'player', 26, 0]], ['face', 'player', 'o:老道士']]], [/轉身從丹房拿了一顆丹藥出來/, [['seq', ['go', 'o:老道士', 'gate'], ['wait', 0.6], ['go', 'o:老道士', ['near', 'player', 22, 0]], ['give', 'o:老道士', 'player', 'herb']]]]] },
  { tag: 'exp56_lantern', scene: 'market', min: 600 },
  // story-02.js:87 蘇嵐《木劍》：回山門還木劍。前兩句在客棧（原本走出店門以後在空大堂講完），「三罈酒」那一句起換到 art-08 畫的山門石階
  { when: /蘇嵐在山門外站了很久/, scene: 'f1', cue: [
    [/三罈酒用紅繩綁好了/, [['seq', ['out', ['qing', 'player'], { to: 'door', gap: 0.3 }], ['scene', 'shanmen', {}, 1320], ['in', ['qing', 'player'], [{ x: 160, y: 156 }, { x: 124, y: 162 }], { from: 'L', gap: 0.4 }], ['face', 'qing', 'R'],
      ['wait', 1.2], ['go', 'qing', 'step'], ['kneel', 'qing'], ['item', 'qing', 'wine', 1.6], ['item', 'qing', 'blade', 1.4], ['stand', 'qing'], ['go', 'qing', { x: 150, y: 160 }], ['face', 'qing', 'player']]], 'pre'],
  ] },
  // 雲來續約（主線結局 sx_ren）：臘月初九一早在 art-08 畫的溪邊界碑刻字；「今晚大堂裡」那一句回到大堂
  { when: /你拿著菜刀蹲在溪邊/, scene: 'stele', min: 480, start: [['put', 'player', 'face'], ['put', 'wei', { x: 108, y: 160 }], ['put', 'yin', { x: 210, y: 160 }], ['face', 'player', 'R'], ['face', 'wei', 'R'], ['face', 'yin', 'L'], ['item', 'player', 'blade', 3]],
    cue: [[/今晚大堂裡，穿白衣的和穿紅衣的/, [['scene', 'f1', { wei: ['seat', 0], yin: ['seatR', 0], player: 'mid' }]], 'pre']] },
  // story.js:492：捕快大步走進客棧把告示拍在櫃檯上；沈硯在這段一開始就加入了，自動規則把她當成住客，讓她從原位走過來
  { when: /一名佩刀的捕快大步走進客棧/, cue: [[/一名佩刀的捕快大步走進客棧/, [['seq', ['put', 'shenyan', 'outside'], ['go', 'shenyan', 'deskF']]]]] },
  // story.js:502：沈硯揹著玄塵回到客棧；自動規則讓沈硯從原位走過來（「回到客棧」不算進門），玄塵另外才走進來
  { when: /沈硯揹著一個人回到客棧/, cue: [[/沈硯揹著一個人回到客棧/, [['seq', ['put', 'shenyan', 'outside'], ['go', 'shenyan', 'deskF']], ['seq', ['put', 'xuan', 'outside'], ['go', 'xuan', ['near', 'player', 18, 21]], { d: 0.25 }]]]] },
  // story.js:512：胡九娘斜靠在門邊，最後轉身上樓前望著門口的舊匾額；自動規則讓她從原位走過來，上樓也沒演（「往樓上走」沒對到）
  { when: /門邊斜靠著一位美艷的女子/, min: 1200, start: [['put', 'jiu', 'inside'], ['face', 'jiu', 'R']], cue: [[/她轉身往樓上走/, [['seq', ['face', 'jiu', 'L'], ['wait', 1.2], ['out', 'jiu', { to: 'stairs' }]]]]] },
  // story.js 的 m3_truth：胡九娘把你叫到屋頂上；開頭第一句只寫天氣，沒讀到屋頂
  { when: /胡九娘把你叫到屋頂上/, scene: 'roof', min: 1260 },
  // story.js s3_start（v156 起打烊後回想）：少掌櫃看著角落那張沒收的桌子；回想下午那一段畫面褪色、大堂坐滿客人，柳如煙在大堂中間說書，
  //   茶客打瞌睡；回到現在：客人都走了，柳如煙還在原地，少掌櫃走過去
  { tag: 's3_start', scene: 'f1', when: /一位搖著摺扇的女子自顧自在大堂支好桌子/, start: [['go', 'player', 'midL']],
    cue: [
      [/一位搖著摺扇的女子自顧自在大堂支好桌子/, [['cut', ['memory', 900], ['put', 'player', 'deskR'], ['put', 'ruyan', 'mid'], ['guests', 8]]], 'pre'],
      [/底下茶客一個接一個打起哈欠/, [['guests', 'zz', 2.6]]],
      [/那位說書的女子還/, [['cut', ['memory', 0], ['guests', 0], ['put', 'ruyan', 'mid'], ['put', 'player', 'deskR']]], 'pre'],
      [/就招手/, [['go', 'player', ['near', 'ruyan', -16, 0]]], 'with'],
      ['@ruyan', [['face', 'ruyan', 'player']]],
    ] },
  // story.js:581：選「去吧」：旁白寫白墨背起書箱出發了，自動規則沒對到「出發了」，他沒走；選「明年再考」：他在門口貼對聯，也沒走過去
  { when: /鎮口貼出了秋闈的告示/, scene: 'mk_gate', start: [['put', 'mo', { x: 208, y: 156 }], ['face', 'mo', 'R']], cue: [[/在下說過不再考了/, [['scene', 'f1', { player: 'desk', mo: 'deskF' }], ['face', 'mo', 'player']], 'pre'], [/^白墨背起書箱出發了。$/, [['seq', ['item', 'mo', 'bundle', 3], ['bow', 'mo'], ['out', 'mo']]], 'with'], [/^白墨背起書箱，頭也不回地出發了/, [['item', 'mo', 'bundle', 3], ['out', 'mo', { run: true }]], 'with'], [/^……也是。帳本可離不開在下/, [['item', 'mo', 'book', 2]], 'with'], [/白墨在門口貼了一副新對聯/, [['seq', ['scene', 'front', { mo: { x: 182, y: 142 }, player: { x: 150, y: 152 } }], ['face', 'mo', 'L'], ['item', 'mo', 'paper', 2.4], ['in', 'o:路過的書生', { x: 214, y: 156 }, { from: 'R', face: 'L' }], ['emote', 'o:路過的書生', '!', 1.6]]], 'with']] },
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
  // bellkeeper.js:43：羈絆三：她把銅鈴掛在門上、說「客官裡面請」；自動規則讓她站在少掌櫃旁邊，投宿的客人也沒有走進來
  { when: /客棧大門上多了一枚小銅鈴/, min: 1290, cue: [['@zhongwan', [['go', 'zhongwan', 'inside']]], [/門開了，一位趕夜路的客人走進來/, [['in', 'd_guest', ['near', 'zhongwan', 22, -6]]]]] },
  // bellkeeper.js:53、story-05.js:401：心意：旁白寫她站在門口碰銅鈴；自動規則讓她從街的左邊走過來（下雪和不下雪兩個版本）
  { when: /拿指尖碰了碰那枚銅鈴|鍾晚站在門口，伸出一根手指/, start: [['put', 'zhongwan', { x: 142, y: 143 }], ['face', 'zhongwan', 'R']] },
  // bellkeeper.js:99：傳說訪客上門：旁白寫她「住了下來」；自動規則演完讓她走出店門。改成上樓回房。不收留的那一版也是住客，說話時從樓上下來、說完回樓上
  { when: /腰掛小銅鈴的女子踮著腳走進大堂|可是我在雲階上巡夜/, cue: [[/^這裡很好。可是我在雲階上巡夜的時候往下看|可是我在雲階上巡夜/, [['in', 'zhongwan', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'zhongwan', { to: 'stairs' }]] },
  // bellkeeper.js:104：傳說訪客加入：她已經住了幾天，自動規則讓她從店門外走進來；改成從樓上下來
  { when: /每一次，?大家都說/, cue: [['@zhongwan', [['in', 'zhongwan', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // data.js:651：開場：叔父本來就在店裡跟你說話；自動規則讓他從門外走進來
  { when: /桃溪鎮口有間老客棧，叫「雲來客棧」。你在這裡長大/, start: [['put', 'uncle', 'deskF'], ['face', 'uncle', 'player']] },
  // data.js:677：白墨倒在客棧門口；自動規則讓他從店門走出來
  { when: /一個面黃肌瘦的書生倒在客棧門口/, start: [['put', 'mo', { x: 140, y: 146 }]] },
  // data.js:685：青苗是從後院桃樹底下冒出來的；自動規則讓她從後門走進來
  { when: /後院那棵老桃樹下，冒出了一個綠油油的小傢伙/, cue: [['@miao', [['show', 'miao', 'tree']]]] },
  // data.js:700：旁白寫她靠在門邊；自動規則等她開口才從門外一路走到少掌櫃旁邊。改成旁白那一句就站到門內
  { when: /一位美艷的女子靠在門邊/, cue: [[/一位美艷的女子靠在門邊/, [['in', 'jiu', 'inside']]]] },
  // data.js:747：蘇嵐羈絆二：師兄找上門、喝完茶回山；師兄不是說話的人，自動規則完全沒讓他出現
  { when: /一名青衣劍客找上門來/, alone: true, with: ['d_shixiong'], extras: { d_shixiong: { skin: '#f2cca8', hair: '#1a1a22', style: ['topknot'], cloth: '#4a8a78', clothS: '#33665a', accent: '#d8ece4', pants: '#2c3c38' } }, cue: [[/一名青衣劍客找上門來/, [['in', 'd_shixiong', ['near', 'player', -18, 18]]]], [/他才站起來/, [['seq', ['item', 'd_shixiong', 'cup', 1.4], ['go', 'd_shixiong', 'kdoor']]]],
    // 2026-12-22：接著到後院教劍，教完從後門悄悄離開（蘇嵐背對著後門練劍，回頭才發現人不見了）
    [/^後院裡，師兄拔出劍/, [['scene', 'rest', { d_shixiong: { x: 172, y: 122 }, qing: { x: 112, y: 128 }, player: { x: 80, y: 122 } }, 1290], ['face', 'd_shixiong', 'L'], ['face', ['qing', 'player'], 'R']], 'pre'],
    [/^後院裡，師兄拔出劍/, [['practice', 'd_shixiong', 'sword', 6.4]], 'with'],
    [/他把劍收回鞘裡，退到旁邊/, [['go', 'd_shixiong', { x: 216, y: 118 }], ['seq', ['wait', 0.9], ['face', 'd_shixiong', 'L']]]],
    [/蘇嵐拔出劍，照著練了一遍/, [['seq', ['go', 'qing', { x: 164, y: 126 }], ['face', 'qing', 'R'], ['practice', 'qing', 'sword', 3.2], ['go', 'd_shixiong', ['near', 'qing', 20, -2]], ['face', 'd_shixiong', 'L']]]],
    [/就這樣練了一遍又一遍/, [['seq', ['go', 'd_shixiong', { x: 216, y: 118 }], ['face', 'd_shixiong', 'L'], ['practice', 'qing', 'sword', 6.4]]], 'with'],
    // v237：最後一遍那幾句是圖（sd_brother），底下先換成師兄不在的樣子，圖退掉的時候人已經走了
    UNDER237(/連牆邊那口水缸/, [['hide', 'd_shixiong'], ['loop', 'qing', null], ['put', 'qing', { x: 164, y: 126 }], ['face', 'qing', 'L'], ['put', 'player', { x: 128, y: 126 }], ['face', 'player', 'R']]),
    [/師兄已經走了/, [['wait', 0.5], ['emote', 'qing', '!', 1.4]], 'with'],
    [/連再見都不說一聲/, [['emote', 'qing', '…', 1.8]]],
    [/這套叫「流雲劍式」/, [['item', 'qing', 'blade', 3]]],
    [/那現在是到時候了/, FLOW237([['go', 'player', ['near', 'qing', -18, 2]], ['face', 'player', 'R']])],
    [/^……嗯。$/, [['droop', 'qing', 1.2], ['emote', 'qing', '淚', 2]]]] },
  // story-11 的 v185：隔天早上櫃檯上的桂花糖
  { tag: 'qing_bro_sugar', when: /蘇嵐在櫃檯上看見一個小紙包/, start: [['put', 'qing', 'deskF'], ['put', 'player', ['near', 'qing', 20, 2]]], cue: [[/蘇嵐在櫃檯上看見一個小紙包/, [['item', 'qing', 'bundle', 2.6]], 'with'], [/蘇嵐拆開紙包/, [['item', 'qing', 'paper', 2.4]], 'with'], [/也遞給你一顆/, [['give', 'qing', 'player', 'bundle']], 'with']] },
  // data.js:753：蘇嵐羈絆三：旁白寫她坐在大門裡面守門；自動規則讓她站在少掌櫃旁邊
  { when: /蘇嵐搬了張板凳坐在大門裡面/, cue: [[/蘇嵐搬了張板凳坐在大門裡面/, [['go', 'qing', 'inside']]]] },
  // data.js:783：青苗羈絆三在後院（自動規則有切過去），可是她是桃樹精，應該在樹下；自動規則讓她從後門走進來
  { when: /後院的老桃樹，一夜之間開滿了花/, start: [['put', 'miao', 'tree']] },
  // data.js:819、story-05.js:53、story-05.js:61：姜鐵兒已經在後院敲鐵胚；自動規則讓她從後門走進來（三個版本開頭同一句）
  { when: /姜鐵兒架起了小火爐，正在敲打一塊鐵胚/, start: [['put', 'tie', 'midR'], ['face', 'tie', 'L']] },
  // errands.js:188：青苗本來就趴在田埂上；自動規則讓她從籬笆門走進來
  { tag: 'er_miao_start', when: /青苗趴在田埂上，頭頂那片嫩葉軟軟地垂著/, start: [['put', 'miao', 'midR'], ['face', 'miao', 'L'], ['kneel', 'miao'], ['droop', 'miao', 8]], cue: [[/^開花？/, [['kneel', 'player']], 'with'], [/葉子會一片一片黃掉/, [['droop', 'miao', 3]], 'with'], [/田裡的事交給我，還/, [['stand', 'player'], ['stand', 'miao'], ['nod', 'player']], 'with']] },
  // errands.js:199：青苗本來就蹲在田邊；自動規則讓她從籬笆門走進來
  { tag: 'er_miao_soil', when: /青苗蹲在田邊，把手掌貼在土上/, start: [['put', 'miao', 'midR'], ['kneel', 'miao'], ['glow', 'miao', '#a8f090', 3]], cue: [[/田裡的靈氣夠了/, [['stand', 'miao'], ['jump', 'miao']], 'with'], [/就帶妳一起去|邊，就帶妳去/, [['nod', 'player']], 'with']] },
  // errands.js:208：青苗站在田中央開花；開頭那句只寫「田園裡飄來花香」（第二句才寫田中央），自動規則沒切到田地
  { tag: 'er_miao_bloom', when: /田園裡飄來一陣花香/, scene: 'farm', start: [['put', 'miao', 'field'], ['put', 'player', 'midL']], cue: [[/開出了一朵指甲大的白花/, [['glow', 'miao', '#ffffff', 2.6], ['item', 'miao', 'flower', 2.6]], 'with'], [/^開了……真的開了/, [['jump', 'miao']], 'with']] },
  // errands.js:217：金鈴一個人坐在後院；自動規則讓她從後門走進來
  { tag: 'er_jl_start', when: /手裡握著一把舊菜刀/, scene: 'rest', start: [['put', 'jinling', { x: 302, y: 112 }], ['face', 'jinling', 'L'], ['put', 'player', { x: 200, y: 124 }], ['go', 'player', { x: 266, y: 112 }, { face: 'R' }]], cue: [[0, [['item', 'jinling', 'blade', 3]], 'with'], [/我還沒出師，他就過世了/, [['droop', 'jinling', 2.6]], 'with'], [/開單子給我/, [['nod', 'player']], 'with']] },
  // errands.js:228：金鈴在灶前站了很久；自動規則讓她等開口才從原位走進廚房
  { tag: 'er_jl_feast', when: /最後只做了一碗陽春麵/, start: [['put', 'jinling', { x: 282, y: 140 }], ['face', 'jinling', 'R']], cue: [[/一整桌的煙水菜，?我(還做不齊|都會做了)/, [['item', 'jinling', 'bowl', 2.6], ['droop', 'jinling', 2]], 'with'], [/她把麵端到後院的老桃樹下/, [['seq', ['scene', 'rest', { jinling: { x: 262, y: 116 } }, 1320], ['face', 'jinling', 'R'], ['item', 'jinling', 'bowl', 2.4], ['wait', 0.6], ['sit', 'jinling']]], 'with']] },
  // errands.js:233：旁白寫金鈴一道一道上菜，自動規則要等她開口才從後門出來；改成上菜那一句就端著菜出來
  { tag: 'er_jl_feast', when: /後院的老桃樹下擺了一張空桌，桌邊多放了一副碗筷/, cue: [[/金鈴一道一道地上菜/, [['in', 'jinling', 'midR']]]] },
  // errands.js:256：牛大娘本來就站在門口看招牌；自動規則讓她從街上走來。阿牛是「衝出去」，改成從店門跑出來
  { tag: 'er_an_mom', when: /手臂上挽著竹籃/, start: [['put', 'niumom', 'midL'], ['put', 'player', 'midR'], ['face', 'niumom', 'R']], cue: [['@aniu', [['in', 'aniu', ['near', 'niumom', 14, 6], { from: 'door', run: true }]]], [/在大堂裡轉了一圈又一圈/, [['seq', ['scene', 'f1', { player: 'desk', niumom: { x: 140, y: 138 }, aniu: { x: 140, y: 142 } }], ...[[176, 150], [140, 160], [104, 150], [140, 138]].map(([x, y]) => ['call', () => [['go', 'aniu', { x, y: y + 4 }, { run: true, pass: true }], ['go', 'niumom', { x, y: y - 6 }, { run: true, pass: true }]]])]], 'with'], [/放下來、放下來/, [['go', 'niumom', { x: 122, y: 160 }, { face: 'L' }], ['go', 'aniu', { x: 142, y: 160 }, { face: 'L' }]], 'pre'], [/自家雞窩裡撿的/, [['go', 'niumom', 'deskR', { face: 'L' }], ['item', 'niumom', 'bundle', 2.4]], 'with'], [/他一個人能扛三個人的貨/, [['emote', 'aniu', '♪', 1.8]], 'with']] },
  // errands.js:280：天還沒亮被叫醒，接著看的是門口石階上的老參、遠處山坡；自動規則一直在大堂演
  { tag: 'er_my_wolfback', when: /天還沒亮，墨羽就把你搖醒了/, min: 320, cue: [[/客棧門口的石階上/, [['seq', ['scene', 'front', { player: 'mid', moyu: 'midR' }], ['put', 'p:ginseng', { x: 160, y: 138 }], ['face', 'player', 'R'], ['face', 'moyu', 'R'], ['show', 'b:wolf', { x: 292, y: 146 }], ['face', 'b:wolf', 'L'], ['wait', 1.4], ['face', 'b:wolf', 'R'], ['fade', 'b:wolf']]], 'with'], [/^……是那傢伙|是那傢伙/, [['droop', 'moyu', 2]], 'with'], [/是人自己沒有耐心/, [['seq', ['go', 'moyu', { x: 178, y: 142 }, { face: 'L' }], ['hide', 'p:ginseng'], ['item', 'moyu', 'herb', 2.2]]], 'with']] },
  // errands.js:326：白衣客又坐在那個角落，你把碎片放到他面前；自動規則讓他從門外走進來
  { tag: 'er_lh_door', when: /一早，白衣客又坐在那個角落/, start: [['put', 'wanderer', ['seat', 0]]], cue: [[/一面鏡子。$|有沒有這面鏡子都一樣/, [['glow', 'wanderer', '#d8ecff', 2.4]], 'with'], [/倒到後來，我碎了/, [['droop', 'wanderer', 2.6]], 'with'], [/一早，白衣客又坐在那個角落/, [['seq', ['go', 'player', ['near', 'wanderer', -16, 6]], ['give', 'player', 'wanderer', 'token']]]]] },
  // folk.js:139：白芷羈絆一：她深夜在後院碾藥；自動規則讓她從後門走進來
  { when: /白芷坐在藥碾子前/, start: [['put', 'baizhi', 'midR'], ['face', 'baizhi', 'L']] },
  // folk.js:158：墨羽羈絆一：他蹲在後門的泥地上看腳印；自動規則讓他從後門走進來站到院子中間
  { when: /墨羽蹲在客棧後門的/, start: [['put', 'moyu', { x: 50, y: 76 }], ['go', 'player', { x: 70, y: 82 }]] },
  // folk.js:165：墨羽羈絆二：泥殼雞埋在炭火裡烤，「滿院子都是香氣」；自動規則在大堂演
  { when: /墨羽用荷葉把整隻雞包起來/, scene: 'rest', start: [['put', 'moyu', 'midR']] },
  // folk.js:168：墨羽羈絆三：他把白羽長箭掛在客棧門楣上；自動規則在大堂演
  { when: /一年裡最好的那支箭，要掛在家門口/, scene: 'front', start: [['put', 'moyu', 'midL'], ['put', 'player', 'midR']], cue: [[/白羽長箭穩穩地掛在雲來客棧的門楣上/, [['go', 'moyu', 'door']]]] },
  // folk.js:174：阿牛羈絆一：旁白寫他蹲在櫃檯邊；自動規則讓他等開口才從原位走過來
  { when: /把一張紙翻過來看看/, start: [['go', 'aniu', 'deskL']] },
  // folk.js:180：阿牛羈絆二：後院扳手腕（自動規則有切到後院），可是阿牛要到第四句才從後門走進來，扳手腕那句他不在
  { when: /後院裡，鐵山和阿牛扳起了手腕/, start: [['put', 'aniu', 'midR']] },
  // folk.js:185、story-05.js:308：阿牛的娘提著雞蛋走進客棧；她沒有台詞，自動規則沒讓她出現
  { when: /牛大娘又提著一籃雞蛋，走進了客棧|一籃雞蛋走進客棧/, cue: [[/提著一籃雞蛋/, [['in', 'niumom', ['near', 'player', -20, 18], { slow: true }]]], ['@aniu', [['go', 'aniu', ['near', 'niumom', 16, 2], { run: true }]]]] },
  // folk.js:211：墨羽心意：他坐在後院削箭（自動規則有切到後院）；自動規則讓他從後門走進來
  { when: /月光下，?墨羽坐在後院，?削著一支新的箭|墨羽坐在後院，低/, start: [['put', 'moyu', 'midR']] },
  // folk.js bz_start（v156 起打烊後回想）：少掌櫃在擦桌子；回想中午那一段畫面褪色、大堂坐滿吃飯的客人（Stage140 的 memory、guests），
  //   商人栽倒在桌上、角落裡的白芷站起來趕到桌邊；回到現在：客人和商人都不見了，白芷還坐在角落，走過來說話
  { tag: 'bz_start', scene: 'f1', when: /一位住店的商人筷子上還夾著菜/, extras: { d_merchant: { skin: '#f0c8a0', hair: '#2a2220', style: ['hat'], cloth: '#6a5a8a', clothS: '#4e4268', accent: '#c8a050', pants: '#3a3040' } }, start: [['go', 'player', ['seat', 2]]],
    cue: [
      [/中午客人最多的時候/, [['cut', ['memory', 720], ['put', 'player', 'deskR'], ['put', 'd_merchant', ['seat', 1]], ['put', 'baizhi', ['seatR', 0]], ['guests', 7]]], 'pre'],
      [/一頭栽倒在桌上/, [['droop', 'd_merchant', 5], ['guests', '!', 1.6]]],
      [/客、客官！您怎麼了/, [['go', 'lian', ['near', 'd_merchant', 14, 10], { run: true }]]],
      [/角落裡一位背著藥/, [['go', 'baizhi', ['near', 'd_merchant', -14, 10], { run: true }]]],
      ['@baizhi', [['face', 'baizhi', 'd_merchant']]],
      [/大堂裡響起一片喝采/, [['guests', 'cheer']]],
      [/客人都散了，那位背藥箱的女子還坐在角落裡/, [['cut', ['memory', 0], ['guests', 0], ['hide', 'd_merchant'], ['put', 'baizhi', ['seatR', 0]], ['call', () => (Here202.in('lian') ? [['put', 'lian', 'home']] : [])], ['put', 'player', ['seat', 2]]]], 'pre'],
      [/擦完桌子，她才走了過來/, [['go', 'baizhi', ['near', 'player', 16, 0]]], 'with'],
      ['@player', [['face', 'player', 'baizhi']]],
    ] },
  // folk.js:254：焦急的大娘跑進客棧求救；她的話整句用「」框起來，自動規則沒讓她出現
  { tag: 'my_rumor', when: /鞋掉了一隻也沒有/, extras: { d_aunt: { skin: '#e8bc94', hair: '#3a2e28', style: ['bun'], cloth: '#8a6a52', clothS: '#6a4e3c', accent: '#c07a4a', pants: '#4a3a2c' } }, cue: [[/鞋掉了一隻也沒有/, [['in', 'd_aunt', ['near', 'player', 0, 20], { run: true }]]]] },
  // folk.js:287：旁白寫老婆婆拄著拐杖慢慢走進客棧；自動規則用一般速度走
  { tag: 'sp_meet', when: /拄著拐杖走進客棧/, cue: [[/走一步，?看一眼/, [['in', 'sunpo', ['near', 'player', 0, 20], { slow: true }]]], [/半壺茶喝得慢悠悠的/, [['guests', 5], ['seq', ['go', 'sunpo', { x: 80, y: 126 }], ['item', 'sunpo', 'cup', 1.4], ['wait', 0.8], ['scene', 'f1', { sunpo: 'counterEnd', player: 'desk', lian: 'kdoor' }], ['face', 'sunpo', 'R'], ['guests', 5], ['nod', 'sunpo'], ['wait', 0.5], ['go', 'sunpo', 'deskR', { run: true, face: 'L' }], ['item', 'sunpo', 'cup', 2]]], 'with'], [/^好、好！那老婆子就不客氣啦/, [['nod', 'sunpo']], 'with']] },
  // hearts.js:71、hearts.js:74：跟天璇比完菜的結果：她本來就在場，自動規則讓她從門外走進來；「化作一道星光回到了天上」卻是走出店門
  { when: /五天後的早上，天璇會再來一次|天璇化作一道星光/, start: [['call', () => {
      if (typeof TIANXUAN === 'undefined') return [];
      Stage140.look('o:' + TIANXUAN.name, TIANXUAN.look);
      return [['put', 'o:' + TIANXUAN.name, ['near', 'player', 24, 18]]];
    }]], cue: [[/天璇化作一道星光/, [['fade', 'o:天璇']]]] },
  // hearts.js:102、story-06.js:1088：劍無歸在後院泡茶（自動規則有切到後院）；自動規則讓他從後門走進來
  { when: /劍無歸在後院泡了一壺茶/, start: [['put', 'yan', 'midR']] },
  // hearts.js:138：劍無歸一個人坐在石桌前等人；自動規則讓他從後門走進來
  { tag: 'h_yan_start', when: /劍無歸一個人坐在石桌前，桌上擺著兩隻茶杯/, scene: 'rest', start: [['put', 'yan', { x: 302, y: 112 }], ['face', 'yan', 'L'], ['put', 'player', { x: 190, y: 126 }]], cue: [[/^等人？/, [['go', 'player', { x: 266, y: 112 }, { face: 'R' }]], 'pre'], [/那壺茶，?沒喝上/, [['droop', 'yan', 2.4]], 'with'], [/把第二隻茶杯推到/, [['item', 'yan', 'cup', 1.2], ['seq', ['wait', 0.9], ['item', 'player', 'cup', 2.8]]], 'with']] },
  // hearts.js:142：茶在後院泡，劍無歸推開後門出來、愣在門口；開頭那句沒寫地方，自動規則在大堂演，他還從店門走進來
  { tag: 'h_yan_tea', when: /茶香飄出後院的時候，劍無歸正好推門出來/, scene: 'rest', start: [['put', 'player', { x: 266, y: 112 }], ['face', 'player', 'R']], cue: [[0, [['item', 'player', 'jar', 3]], 'with'], [/劍無歸正好推門出來/, [['seq', ['in', 'yan', { x: 46, y: 76 }], ['emote', 'yan', '!', 1.6]], ['face', 'player', 'L']]], [/水溫高了半分/, [['seq', ['go', 'yan', { x: 246, y: 118 }, { face: 'R' }], ['item', 'yan', 'cup', 2.6]]], 'with'], [/一個人待久了/, [['droop', 'yan', 2.2]], 'with'], [/往後想喝/, [['nod', 'player']], 'with'], [/抬眼看你，頭一回笑了/, [['item', 'yan', 'cup', 1.6], ['seq', ['wait', 1.4], ['emote', 'yan', '♪', 2]]], 'with']] },
  // legends.js:510：劍無歸羈絆二：他在後院練劍（自動規則有切到後院）；自動規則讓他從後門走進來
  { when: /深夜，後院有劍風聲/, start: [['put', 'yan', 'midR']] },
  // legends.js:515：謝夫羈絆二：他僵在灶台前不動（自動規則有切到廚房）；自動規則要等他第五句開口才從原位走進廚房
  { when: /它一動也不動/, start: [['go', 'xiefu', { x: 282, y: 140 }]] },
  // legends.js:518 + story-08.js:59：呂布羈絆一接的那段：他把木樁扛回後院、在後院說話；自動規則一直在大堂演
  { when: /呂布把擂台邊的木樁一根一根扛回後院/, cue: [[/呂布把擂台邊的木樁一根一根扛回後院/, [['scene', 'rest', { lubu: 'midR', player: 'mid' }]], 'pre']] },
  // legends.js:520：呂布羈絆三：惡霸帶打手衝進來、被打到門外；他們沒有台詞，自動規則沒讓他們出現
  { when: /一個鬧事的惡霸帶著二十個打手衝進客棧/, extras: { d_bully: { skin: '#d8a47c', hair: '#1a1410', style: ['beard'], cloth: '#7a2a24', clothS: '#561c18', accent: '#c8a040', pants: '#2a2020' }, d_thug1: { skin: '#d8a47c', hair: '#1a1410', style: ['bandana'], cloth: '#5a4a3a', clothS: '#3e3228', accent: '#8a2a20', pants: '#2a2420' }, d_thug2: { skin: '#e0b088', hair: '#221a14', style: ['bandana'], cloth: '#4e4434', clothS: '#363024', accent: '#8a2a20', pants: '#2a2420' }, d_thug3: { skin: '#d09a70', hair: '#1a1410', style: ['topknot'], cloth: '#5a4a3a', clothS: '#3e3228', accent: '#8a2a20', pants: '#2a2420' } }, cue: [[/一個鬧事的惡霸帶著二十個打手衝進客棧/, [['in', ['d_bully', 'd_thug1', 'd_thug2', 'd_thug3'], [{ x: 70, y: 160 }, { x: 58, y: 150 }, { x: 56, y: 168 }, { x: 44, y: 158 }], { run: true, gap: 0.2 }]]], [/二十個打手整整齊齊地躺在門外/, [['seq', ['go', 'lubu', ['near', 'd_bully', 14, 0], { run: true }], ['out', ['d_bully', 'd_thug1', 'd_thug2', 'd_thug3'], { run: true, gap: 0.1 }]]]]] },
  // legends.js:524：瑤光羈絆二：她坐在後院看星星（自動規則有切到後院）；自動規則讓她從後門走進來
  { when: /瑤光坐在後院，?抱/, start: [['put', 'yaoguang', 'midR']] },
  // legends.js:570（謝夫上門、不收留）：旁白寫謝夫「住了下來」；自動規則演完讓他走出店門，改成上樓回房。不收留那一版他也還住著，從樓上下來、說完回樓上
  { when: /客棧門口站著一個渾身銅綠的「人」|謝夫查驗過廚房了……灶台數量不足/, cue: [[/^謝夫查驗過廚房了……灶台數量不足/, [['in', 'xiefu', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'xiefu', { to: 'stairs' }]] },
  // legends.js:570（謝夫加入）：謝夫這幾天一直在檢查廚房；自動規則讓他從店門外走進來，改成從廚房後面出來
  { when: /這間客棧的廚房……有三座灶台、兩層蒸籠/, cue: [['@xiefu', [['in', 'xiefu', ['near', 'player', 0, 20], { from: 'kitchen' }]]]] },
  // v231：劍無歸上門，天還沒全亮的時辰
  { when: /再抬起頭，門裡已經站著一個人/, scene: 'f1', min: 345, cue: YAN231, end: [['out', 'yan', { to: 'stairs' }]] },
  // legends.js:570（劍無歸不收留）：從樓上下來、說完回樓上
  { when: /江湖上來一陣風浪/, cue: [[/^這裡的茶不錯，人也不錯|茶不錯，人也不錯/, [['in', 'yan', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'yan', { to: 'stairs' }]] },
  // legends.js:570（劍無歸加入）：他已經住了幾天；自動規則讓他從店門外走進來，改成從樓上下來
  { when: /看你們開店、打烊/, cue: [['@yan', [['in', 'yan', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // legends.js:570（瑤光上門、不收留）：瑤光「住了下來」；自動規則演完讓她走出店門，改成上樓。不收留那一版從樓上下來、說完回樓上
  { when: /這裡很溫暖，可是……還不夠亮|一個少女推開客棧大門|還不夠亮/, cue: [[/^這裡很溫暖，可是……還不夠亮|還不夠亮/, [['in', 'yaoguang', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'yaoguang', { to: 'stairs' }]] },
  // legends.js:570（瑤光加入）：她已經住了幾天；自動規則讓她從店門外走進來，改成從樓上下來
  { when: /人間最吵、最亮的/, cue: [['@yaoguang', [['in', 'yaoguang', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // legends.js:570（呂布上門、不收留）：呂布撞開大門「站在門口」，自動規則等他開口才走到少掌櫃旁邊；他「住了下來」，演完卻走出店門。不收留那一版從樓上下來、說完回樓上
  { when: /客棧大門差點被整扇撞飛|這間店……太小了！連赤兔轉個身都嫌擠/, cue: [[/客棧大門差點被整扇撞飛/, [['in', 'lubu', 'inside', { run: true }]]], [/^這間店……太小了！連赤兔轉個身都嫌擠/, [['in', 'lubu', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'lubu', { to: 'stairs' }]] },
  // legends.js:570（呂布加入）：他已經住了幾天；自動規則讓他從店門外走進來，改成從樓上下來
  { when: /天下名樓！好！好一個天下名樓/, cue: [['@lubu', [['in', 'lubu', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // rivals.js:57：甜姑羈絆二：她一個人坐在灶前（自動規則有切到廚房）；自動規則要等她開口才從原位走進廚房
  { when: /抱著那口舊銅鍋/, start: [['go', 'tiangu', { x: 282, y: 140 }]] },
  // rivals.js:61：海老大羈絆一：半夜把你叫起來、一起去河邊抓魚烤魚；自動規則一直在大堂演。沒有河灘的場景，借後院的溪邊演
  { when: /有人把房門拍得震天響/, min: 1320, cue: [[/那天夜裡，你們抓了滿滿一簍魚/, [['scene', 'rest', { hailao: 'midR', player: 'mid' }]], 'pre']] },
  // rivals.js:94：甜姑提著銅鍋站在客棧門口；自動規則讓她從街上走過來
  { when: /手上提著一口銅鍋/, start: [['put', 'tiangu', { x: 140, y: 144 }], ['face', 'tiangu', 'R']] },
  // roster.js:149：紅綃羈絆一：她在大堂中間跳舞；自動規則讓她等開口才從座位走過來
  { when: /紅綃一個人在空蕩蕩的大堂裡跳舞/, start: [['go', 'hongxiao', 'mid']] },
  // roster.js:153：紅綃羈絆三：戲班老闆找上門、掃興地走了；他沒有台詞，自動規則沒讓他出現
  { when: /一位穿綢緞的戲班老闆找上門/, extras: { d_troupe: { skin: '#f0c8a4', hair: '#2a2020', style: ['hat', 'beard'], cloth: '#b88a3a', clothS: '#8e6a2a', accent: '#6a2a3a', pants: '#3a2a28' } }, cue: [[/一位穿綢緞的戲班老闆找上門/, [['in', 'd_troupe', ['near', 'player', -18, 18]]]], [/老闆甩甩袖子走了/, [['out', 'd_troupe']]]] },
  // roster.js:157：陸小七羈絆一：他蹲在後門口疊銅板；自動規則讓他從後門走進來站到院子中間
  { when: /把銅板一枚一枚往上疊/, start: [['put', 'xiaoqi', { x: 50, y: 76 }], ['go', 'player', { x: 70, y: 82 }]] },
  // roster.js:159 + story-08.js:120：陸小七羈絆二：開頭寫「鎮上的孩子們」，自動規則當成在鎮上（兩人走出店門演），其實是在客棧後院頂碗；接的那段是隔天孩子的爹娘進客棧吃飯
  { when: /鎮上的孩子們圍成一圈/, scene: 'rest', start: [['put', 'xiaoqi', 'midR']], cue: [[/那些孩子把爹娘都拉來了/, [['scene', 'f1', { xiaoqi: 'midR', player: 'mid' }]], 'pre']] },
  // roster.js:161、story-05.js:82：「一溜煙跑掉了」不在離開的字裡，陸小七沒有走
  { when: /變出一朵紙花，塞進你手裡，然後一溜煙跑掉了/, cue: [[/一溜煙跑掉了/, [['out', 'xiaoqi', { run: true }]]]] },
  // roster.js:162：秋水羈絆一：夜裡跟她去收網、船剛撐回小碼頭（2026-12-26 作者：改成夜裡）；自動規則在大堂演
  { when: /船撐回岸邊的時候，船艙裡的魚還在跳/, scene: 'rest', min: 1300 },
  // roster.js:167：秋水羈絆二：她在砧板上片魚；自動規則沒認出「砧板」，在大堂演
  { when: /秋水把一條活魚放在砧板上/, scene: 'kitchen' },
  // roster.js:173：槐伯羈絆一：他坐在後院綁竹竿；自動規則讓他從後門走進來
  { when: /槐伯坐在後院，給一棵小桃樹綁上竹竿/, start: [['put', 'laohuai', 'R1']] },
  // roster.js:178、story-05.js:99：槐伯羈絆三：小桃樹開花、他在樹下擺蜂箱；自動規則讓他從後門走進來（兩個版本）
  { when: /後院那棵小桃樹，開了第一朵花|後院那棵小桃樹，枝頭又長滿了花苞/, start: [['put', 'laohuai', 'R1']] },
  // roster.js:184：紅綃心意：她剛在表演台跳完舞才走到你面前；自動規則讓她從座位走過來
  { when: /紅綃跳完最後一支舞/, start: [['put', 'hongxiao', { x: 153, y: 144 }]], cue: [[/紅綃跳完最後一支舞/, [['go', 'hongxiao', ['near', 'player', 0, 20]]]]] },
  // roster.js:235：老農本來就在門口歇腳；自動規則讓他從街上走過來
  { tag: 'v23_laohuai', when: /一位挑著擔子的老農在客棧門口歇腳/, start: [['put', 'laohuai', 'L1'], ['face', 'laohuai', 'R']], cue: [[/土是好土，可惜種得太急了些/, [['headshake', 'laohuai']], 'with'], [/^唔……其實我已經三百歲了/, [['jump', 'miao']], 'with'], [/快帶老頭子瞧瞧妳種的苗去/, [['nod', 'laohuai']], 'with'], [/槐伯加入了/, [['out', ['miao', 'laohuai'], { to: 'door', gap: 0.4 }]], 'with']] },
  // roster.js:248、v108join.js:111：紅綃本來就坐在客棧門口；自動規則讓她從街上走過來（兩個版本開頭同一句）
  { when: /一個穿紅衣的姑娘坐在客棧門口，身邊放著一個破包袱/, start: [['put', 'hongxiao', { x: 140, y: 146 }], ['face', 'hongxiao', 'R'], ['floor', 'hongxiao']], cue: [[/^……看什麼？沒見過戲班散夥的舞娘啊/, [['emote', 'hongxiao', '怒', 1.6]], 'with'], [/我跳舞替你招攬客人/, [['stand', 'hongxiao'], ['loop', 'hongxiao', 'ribbon']], 'with'], [/^求之不得/, [['loop', 'hongxiao', null], ['nod', 'player']], 'with'], [/^班主跑去哪裡了|班主往哪兒跑了/, [['stand', 'hongxiao']], 'with'], [/姑奶奶身上沒錢/, [['item', 'hongxiao', 'bundle', 2.4]], 'with'], [/^哼，算你會做人/, [['jump', 'hongxiao']], 'with']] },
  // stage.js:216：顧曲羈絆一：他在大堂彈琵琶，你被吵醒過去看；自動規則讓他從座位走到你面前
  { when: /大堂裡傳來琵琶聲/, start: [['go', 'guqu', { x: 153, y: 144 }]], cue: [['@guqu', [['go', 'player', ['near', 'guqu', -18, 8]]]]] },
  // stage.js:220：顧曲羈絆三：他抱著琵琶坐上表演台；自動規則讓他走到少掌櫃旁邊
  { when: /顧曲把大家叫到大堂，抱著琵琶坐上了表演台/, min: 1290, cue: [[/抱著琵琶坐上了表演台/, [['go', 'guqu', { x: 153, y: 144 }]]], ['@guqu', [['face', 'guqu', 'player']]]] },
  // stage.js:270：顧曲上門：他已經站在門口彈琵琶；自動規則讓他從街上走過來
  { when: /晨光裡站著一位青衣人/, start: [['put', 'guqu', 'midR'], ['face', 'guqu', 'L']] },
  // stage.js:270（不收留）：顧曲還住在客棧；自動規則讓他從店門外走進來、演完走出店門。改成從樓上下來、說完回樓上
  { when: /這裡很好聽。可是……客棧太小了|可是客棧太小了/, cue: [['@guqu', [['in', 'guqu', ['near', 'player', 0, 20], { from: 'stairs' }]]]], end: [['out', 'guqu', { to: 'stairs' }]] },
  // stage.js:270（加入）：他已經住了幾天；自動規則讓他從店門外走進來，改成從樓上下來
  { when: /客棧的聲音，我全記/, cue: [['@guqu', [['in', 'guqu', ['near', 'player', 0, 20], { from: 'stairs' }]]]] },
  // story-05.js:237：第一句艾山在大堂說今晚要烤全羊，第二句才是後院的炭火；自動規則從第一句就切到後院
  { when: /駝隊路過鎮上了/, scene: 'f1', extras: CARAVAN157, cue: [[/後院的炭火燒到半夜/, FEAST157, 'pre']] },
  // story-05.js:273：「然後他轉身回到廚房」：自動規則抓不到「然後他」是誰，艾山沒有走進廚房
  { when: /望著西邊的官道/, cue: [[/艾山站在鎮口/, [['go', 'aishan', 'stove']]]] },
  // story-06.js:796：艾山教噴火：「把整個後院照得通亮」；開頭那句只有「艾山把鍋交到你手上。」，自動規則在大堂演
  { when: /艾山把鍋交到你手上/, scene: 'rest' },
  // story-06.js:871：海若教唱漁歌：「後院安靜得只剩下你們兩個人的聲音」；自動規則在大堂演
  { when: /海若唱一句，你跟一句/, scene: 'rest' },
  // story-06.js:886：海老大把你拉到井邊的石板上練拳；自動規則在大堂演
  { when: /海老大把你拉到井邊的石板上/, cue: [[/海老大把你拉到井邊的石板上/, [['scene', 'rest', { hailao: { x: 178, y: 86 }, player: { x: 150, y: 88 } }]], 'pre']] },
  // story-06.js:916：槐伯帶你一壟一壟地捏土，是在田裡；自動規則在大堂演
  { when: /槐伯帶著你一壟一壟地走/, scene: 'farm' },
  // story-06.js:1041：拜師：你端茶到後院時，劍無歸正在練劍；自動規則讓他從後門走進來
  { when: /夜裡，?你端著茶到後院。劍無歸正在練劍/, start: [['put', 'yan', 'midR'], ['put', 'player', { x: 40, y: 72 }], ['go', 'player', 'midL']] },
  // story-09.js:761：獵妖人打烊後還坐在角落；自動規則讓他從門外走進來
  { when: /角落裡還坐著一個男人/, start: [['put', 'lieyao', ['seat', 0]]] },
  // story-09.js:796：獵妖人在角落坐了很久，才走到櫃檯前面；自動規則讓他從門外走進來
  { when: /他才走到櫃檯前面/, start: [['put', 'lieyao', ['seat', 0]]], cue: [[/他才走到櫃檯前面/, [['go', 'lieyao', 'deskF']]]] },
  // story-09.js:1490：被救少年的爹娘先站在門口，一進門就道謝；他們沒有台詞，自動規則沒讓任何人出現，鐵山還從店門走出去
  { tag: 'v140_cavein', when: /提著一籃雞蛋、兩袋白米/, extras: { d_par1: { skin: '#d8a880', hair: '#2a2420', style: ['topknot'], cloth: '#7a6a50', clothS: '#5a4a38', accent: '#a05a3a', pants: '#3a3028' }, d_par2: { skin: '#e8bc94', hair: '#3a2e28', style: ['bun'], cloth: '#9a7058', clothS: '#7a5440', accent: '#c06040', pants: '#4a3a2a' }, d_par3: { skin: '#e4b48c', hair: '#2e2620', style: ['bun'], cloth: '#6a7a5a', clothS: '#4e5a42', accent: '#b07040', pants: '#3a3a2a' } }, start: [['put', ['d_par1', 'd_par2', 'd_par3'], [{ x: 138, y: 146 }, { x: 124, y: 152 }, { x: 140, y: 158 }]]], cue: [[/一進門就/, [['scene', 'f1', { d_par1: { x: 52, y: 158 }, d_par2: { x: 64, y: 148 }, d_par3: { x: 46, y: 168 }, player: 'deskF' }]], 'pre'], ['@shan', [['in', 'shan', ['near', 'd_par1', 16, 2], { from: 'stairs' }]]]] },
  // v108join.js:123：紅綃（住客）手裡拿著茶碗坐在桌邊、陸小七從門口探頭；自動規則讓紅綃從門外走進來，演完又走出店門
  { tag: 'j1_plan', when: /你把夜市裡聽到的事告訴紅綃/, start: [['put', 'hongxiao', ['seat', 1]], ['go', 'player', ['near', 'hongxiao', -16, 6]]], cue: [[/手裡的茶碗/, [['item', 'hongxiao', 'cup', 1.8]], 'with'], [/^怪不得！/, [['go', 'xiaoqi', { x: 118, y: 116 }, { face: 'L' }]], 'with'], [/工錢簿落在戲船上/, [['item', 'hongxiao', 'book', 2.6]], 'with'], [/^只是……一個散了班的舞娘|散了班的舞娘/, [['droop', 'hongxiao', 2]], 'with'], [/^算我一個！/, [['jump', 'xiaoqi']], 'with'], [/這時門口探進一個腦袋/, [['in', 'xiaoqi', 'inside']]]], end: [['out', 'hongxiao', { to: 'stairs' }]] },
  // v108join.js:145：紅綃和陸小七「一起」走進客棧；自動規則只讓陸小七先進來，紅綃等開口才進門
  { tag: 'j1_join', when: /紅綃和陸小七一起走進客棧/, cue: [[/缺不缺一個耍碗的/, [['loop', 'xiaoqi', 'juggle']], 'with'], [/得有人等我回來吃飯/, [['loop', 'xiaoqi', null], ['droop', 'hongxiao', 2]], 'with'], [/^歡迎你們來|表演台歸你們用|那塊空地先給你們用/, [['jump', 'xiaoqi'], ['nod', 'hongxiao']], 'with'], [/紅綃和陸小七一起走進客棧/, [['in', ['xiaoqi', 'hongxiao'], [['near', 'player', -12, 20], ['near', 'player', 12, 20]]]]]] },
  // v108join.js:161：秋水和阿牛從後門的溪岸上來；自動規則等他們開口才進來。最後兩人回碼頭，自動規則沒讓他們走
  { tag: 'j2_start', when: /後面跟著一個皮膚黝黑的壯小伙，肩上還扛著一袋米/, scene: 'rest', start: [['put', 'qiushui', { x: 336, y: 136 }], ['put', 'aniu', { x: 352, y: 142 }], ['call', () => (Here202.in('lian') ? [['put', 'lian', { x: 178, y: 128 }], ['face', 'lian', 'R']] : [])]], cue: [[/^……你們的魚販今天不會來了/, [['item', 'qiushui', 'bundle', 2.4]], 'with'], [/他就說俺力氣大/, [['emote', 'aniu', '怒', 1.6]], 'with'], [/我爹的藥錢，就在那三個月的魚錢裡/, [['droop', 'qiushui', 2.4]], 'with'], [/後面跟著一個皮膚黝黑的壯小伙/, [['item', 'aniu', 'bundle', 3.4], ['go', 'qiushui', { x: 196, y: 128 }, { face: 'L' }], ['seq', ['wait', 0.5], ['go', 'aniu', { x: 216, y: 134 }, { face: 'L' }]]]], [/阿牛把米扛進庫房，才跟著她回碼頭去/, [['go', 'qiushui', { x: 344, y: 136 }], ['seq', ['go', 'aniu', { x: 48, y: 78 }, { run: true }], ['wait', 0.5], ['go', 'aniu', { x: 344, y: 142 }, { run: true }]]]]] },
  // v108join.js:176：旁白寫秋水和阿牛一早就來了；自動規則讓兩人各自等到開口才進門
  // v178：殷照夜坐在西邊的老位子，海若添完門口的燈走過來，坐到她對面
  { tag: 'gx178', when: /殷照夜還坐在西邊的老位子上/, scene: 'f1', min: 1230, start: [['put', 'yin', ['seat', 0]], ['put', 'haire', 'inside'], ['put', 'player', 'deskR']],
    cue: [[/殷照夜還坐在西邊的老位子上/, [['go', 'haire', ['near', 'yin', 34, 0]]]], [/又把酒杯放回了桌上/, [['go', 'player', ['near', 'yin', 0, 16]]]], ['@yin', [], 'pre'], ['@haire', [], 'pre']] },
  { tag: 'j2_plan', when: /秋水和阿牛一早就來了/, cue: [[/^這秤砣不對/, [['item', 'aniu', 'token', 2.6]], 'with'], [/^那這一串竹片是什麼|那這一串竹片呢/, [['item', 'aniu', 'paper', 2.2]], 'with'], [/俺今晚就去堵他/, [['jump', 'aniu']], 'with'], [/他後門就溜了/, [['headshake', 'qiushui']], 'with'], [/我們帶著這顆秤砣去/, [['give', 'aniu', 'player', 'token']], 'with'], [/秋水和阿牛一早就來了/, [['in', ['aniu', 'qiushui'], [['near', 'player', -12, 20], ['near', 'player', 12, 20]]]]]] },
  // v108join.js:201：秋水的船靠岸、阿牛扛著魚跟在後面；阿牛要到後半段才開口，自動規則讓他那時才從後門進來
  { tag: 'j2_join', when: /秋水的小船又靠在了後門的溪岸邊/, scene: 'rest', start: [['put', 'qiushui', { x: 336, y: 136 }], ['put', 'aniu', { x: 352, y: 142 }]], cue: [[/^錢拿回來了/, [['item', 'qiushui', 'bundle', 2.4]], 'with'], [/碼頭的活俺辭了/, [['jump', 'aniu']], 'with'], [/秋水的小船又靠在了後門的溪岸邊/, [['item', 'aniu', 'bundle', 3.4], ['go', 'qiushui', { x: 180, y: 128 }, { face: 'L' }], ['seq', ['wait', 0.5], ['go', 'aniu', { x: 202, y: 134 }, { face: 'L' }]]]]] },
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
  // v196：節日事件（story-11 的 Fest196）。場景畫在 art-08 的 v196festbg；站位全部自己寫（auto: false），在場的人用 prep 照 Fest196.av 挑
  //   上巳：桃花溪畔。溪邊左前方是艾草，右前方鋪著草蓆；認出烏頭的人走到小女孩旁邊，大家蹲下來翻籃子
  { tag: 'fest_rcp_qingtuan', when: /提著籃子到桃花溪邊踏青/, scene: 'peach_bank', min: 8 * 60, auto: false, gx: true,
    prep: () => {
      const A = Fest196.av, L = [['put', 'o:小女孩', { x: 116, y: 164 }], ['face', 'o:小女孩', 'L'], ['put', 'o:婦人', { x: 70, y: 168 }], ['face', 'o:婦人', 'R'], ['put', 'o:書生', { x: 276, y: 158 }], ['face', 'o:書生', 'L'],
        ['put', 'player', { x: 176, y: 164 }], ['face', 'player', 'L'], ['crowd', 3]];
      if (A('lian')) L.push(['put', 'lian', { x: 152, y: 160 }], ['face', 'lian', 'R']);
      if (A('miao')) L.push(['put', 'miao', { x: 200, y: 160 }], ['face', 'miao', 'L']);
      if (A('mo')) L.push(['put', 'mo', { x: 226, y: 162 }], ['face', 'mo', 'L']);
      return L;
    },
    cue: [[/你蹲下來摘艾草/, [['seq', ['go', 'player', { x: 96, y: 166 }, { face: 'R' }], ['kneel', 'player'], ['item', 'player', 'herb', 2]]], 'with'],
      [/一百零三、一百零四/, [['item', 'o:小女孩', 'herb', 2]]],
      [/這一株聞起來不對/, [['seq', ['go', 'miao', { x: 136, y: 160 }, { face: 'L' }], ['stand', 'player']]]],
      [/阿蓮笑著往那個籃子裡看/, [['go', 'lian', { x: 136, y: 160 }, { face: 'L' }]], 'with'],
      [/籃子裡混著幾株/, [['stand', 'player'], ['item', 'player', 'herb', 2.6]], 'with'],
      [/這是烏頭的苗/, [['call', () => (Fest196.av('lian') ? [['go', 'lian', { x: 134, y: 168 }, { face: 'L' }]] : [])]]],
      [/我正打算中午就拿這一籃去做青團/, [['emote', 'o:婦人', '!', 1.8], ['go', 'o:婦人', { x: 78, y: 162 }, { face: 'R' }], ['tremble', 'o:婦人', 0.8]]],
      [/你們把籃子倒在草地上/, [['kneel', ['player', 'lian', 'miao', 'o:小女孩'], { gap: 0.15 }], ['call', () => (Fest196.av('mo') ? [['go', 'mo', { x: 152, y: 162 }, { face: 'L' }]] : [])]], 'with'],
      [/在下去削一塊竹片/, [['stand', ['player', 'lian', 'miao', 'o:小女孩']]]],
      [/你請大家互相傳話/, [['stand', ['player', 'lian', 'miao', 'o:小女孩']]], 'with'],
      [/今天要不是你們看見/, [['bow', 'o:婦人']]],
      [/你們帶回客棧做青團吧/, [['give', 'o:婦人', 'player', 'bundle']]],
      [/一只酒杯順著溪水漂下來/, [['go', 'player', { x: 150, y: 152 }, { face: 'R' }]], 'with'],
      [/這一首該你作了/, [['go', 'mo', { x: 174, y: 154 }, { face: 'L' }]]],
      [/停在{那位小哥/, [['go', 'o:書生', { x: 200, y: 154 }, { face: 'L' }]]],
      [/你把那杯酒喝了/, [['item', 'player', 'cup', 2]], 'with'],
      [/艾草要趁新鮮/, [['go', 'lian', ['near', 'player', -24, -4], { face: 'R' }]]]] },
  //   端午：河岸 → 龍舟上 → 回到河岸。鼓點和領先多少寫進 Fest196.pace／lead，畫面上的兩條船照著划
  { tag: 'fest_rcp_zongzi', when: /桃溪兩岸就站滿了人/, scene: 'dragon_race', min: 7 * 60, auto: false, gx: true,
    prep: () => {
      const A = Fest196.av, L = [['put', 'o:賣竹葉的大叔', { x: 108, y: 160 }], ['face', 'o:賣竹葉的大叔', 'R'], ['put', 'o:鼓手阿海', { x: 240, y: 168 }], ['face', 'o:鼓手阿海', 'L'], ['put', 'o:陳會首', { x: 224, y: 162 }], ['face', 'o:陳會首', 'R'],
        ['put', 'player', { x: 168, y: 166 }], ['face', 'player', 'L'], ['crowd', 4]];
      if (A('lian')) L.push(['put', 'lian', { x: 150, y: 160 }], ['face', 'lian', 'R']);
      const c = A('shan') ? 'shan' : A('aniu') ? 'aniu' : null; if (c) L.push(['put', c, { x: 190, y: 158 }], ['face', c, 'L']);
      return L;
    },
    cue: [[/賣竹葉的大叔把粽葉洗得發亮/, [['go', 'player', { x: 142, y: 168 }, { face: 'L' }], ['call', () => (Fest196.av('lian') ? [['go', 'lian', { x: 128, y: 162 }, { face: 'L' }]] : [])], ['item', 'o:賣竹葉的大叔', 'bundle', 2]], 'with'],
      [/阿蓮綁的第一顆漏了米/, [['item', 'lian', 'bundle', 2], ['emote', 'player', '汗', 2]], 'with'],
      [/你綁的第一顆漏了米/, [['item', 'player', 'bundle', 2], ['emote', 'player', '汗', 2]], 'with'],
      [/對岸的戲台看到沒有/, [['face', ['player', 'lian'], 'R']]],
      [/大鼓那邊忽然吵了起來/, [['kneel', 'o:鼓手阿海'], ['emote', 'o:陳會首', '汗', 2], ['face', ['player', 'lian'], 'R'], ['emote', 'player', '?', 1.6]], 'with'],
      [/阿海的手腕扭到了/, [['go', 'player', { x: 198, y: 168 }, { run: true, face: 'R' }], ['call', () => (Fest196.av('lian') ? [['go', 'lian', { x: 178, y: 164 }, { run: true, face: 'R' }]] : [])]]],
      [/你來得正好|我在算帳，算盤珠|整天聽鍋鏟響/, [['face', 'o:陳會首', 'player']]],
      [/只敲過鍋蓋/, [['headshake', 'player']]],
      [/俺在岸上替你喊/, [['call', () => { const c = Fest196.av('shan') ? 'shan' : 'aniu'; return [['go', c, { x: 200, y: 156 }, { face: 'R' }], ['jump', c]]; }]]],
      [/你爬上船頭/, [['seq', ['scene', 'race_boat', { player: 'drum', 'o:陳會首': 'stern' }], ['face', ['player', 'o:陳會首'], 'R']]], 'with'],
      [/你不看旁邊的船/, [['call', () => { Fest196.pace = 1; Fest196.lead = -0.5; }], ['wait', 1.2]], 'with'],
      [/藍船一開始就衝在前面/, [['call', () => { Fest196.lead = -0.9; }], ['wait', 1.4]], 'with'],
      [/你的鼓點沒有變/, [['call', () => { Fest196.lead = 1.1; }], ['wait', 2]], 'with'],
      [/你越敲越快/, [['call', () => { Fest196.pace = 2; Fest196.lead = 1.5; }], ['wait', 1.6]], 'with'],
      [/後排有兩支槳撞在一起/, [['call', () => { Fest196.pace = 1; Fest196.lead = 0.1; }], ['quake', 0.4, 1, 'prop_wood'], ['emote', 'player', '!', 1.4]], 'with'],
      [/紅船只輸了半個龍頭/, [['call', () => { Fest196.lead = -0.7; }], ['wait', 1.4]], 'with'],
      [/贏了！我們贏了/, [['jump', 'o:陳會首']]],
      [/船靠了岸，看熱鬧的人/, [['call', () => {
        const pl = { player: { x: 176, y: 166 }, 'o:陳會首': { x: 208, y: 162 }, 'o:鼓手阿海': { x: 232, y: 168 } };
        if (Fest196.av('lian')) pl.lian = { x: 152, y: 162 };
        const c = Fest196.av('shan') ? 'shan' : Fest196.av('aniu') ? 'aniu' : null; if (c) pl[c] = { x: 134, y: 168 };
        return [['seq', ['scene', 'dragon_race', pl], ['call', () => [['face', ['o:陳會首', 'o:鼓手阿海'], 'L'], ['face', ['player', 'lian', 'shan', 'aniu'], 'R'], ['crowd', 5]]]]];
      }]], 'with'],
      [/今年的彩頭是新收的糯米|這袋糯米你帶回去/, [['give', 'o:陳會首', 'player', 'bundle']]],
      [/你剛剛敲鼓的樣子好威風/, [['face', 'player', 'lian'], ['jump', 'lian']]],
      [/我的手到現在還在抖|我先回灶房熬一鍋湯喔/, [['tremble', 'player', 1]]]] },
  //   七夕：乞巧棚。長桌左邊是巧果，右邊兩碗水；輪到誰，誰走到碗前面
  { tag: 'fest_rcp_qiaoguo', when: /村裡的曬穀場搭起了乞巧棚/, scene: 'qiqiao', min: 8 * 60, auto: false, gx: true,
    prep: () => {
      const A = Fest196.av, L = [['put', 'o:大娘', { x: 220, y: 158 }], ['face', 'o:大娘', 'L'], ['put', 'o:穿綠衣的姑娘', { x: 112, y: 160 }], ['face', 'o:穿綠衣的姑娘', 'R'], ['put', 'o:紮辮子的姑娘', { x: 96, y: 166 }], ['face', 'o:紮辮子的姑娘', 'R'],
        ['put', 'player', { x: 160, y: 168 }], ['face', 'player', 'R'], ['crowd', 3]];
      if (A('lian')) L.push(['put', 'lian', { x: 178, y: 164 }], ['face', 'lian', 'R']);
      if (A('qing')) L.push(['put', 'qing', { x: 142, y: 164 }], ['face', 'qing', 'R']);
      return L;
    },
    cue: [[/阿蓮屏住氣/, [['go', 'lian', 'bowlL', { face: 'R' }]], 'with'],
      [/哎喲，是一把刀/, [['emote', 'lian', '!', 1.6]]],
      [/蘇嵐也擠過來放了一根/, [['go', 'qing', 'bowlR', { face: 'L' }]], 'with'],
      [/這碗水有問題/, [['emote', 'qing', '怒', 1.8]]],
      [/求巧手又不分男女/, [['face', 'o:大娘', 'player'], ['call', () => [...(Fest196.av('lian') ? [['go', 'lian', { x: 150, y: 160 }, { face: 'R' }]] : []), ...(Fest196.av('qing') ? [['go', 'qing', { x: 236, y: 166 }, { face: 'L' }]] : [])]]]],
      [/你把針放上去/, [['go', 'player', 'bowlL', { face: 'R' }]], 'with'],
      [/^(?!哈哈).*，是鍋鏟！/, [['jump', 'lian']]],
      [/我本來想求一手好字的/, [['droop', 'player', 2]]],
      [/阿蓮拿起一朵花/, [['go', 'lian', { x: 130, y: 156 }, { face: 'L' }], ['go', 'player', { x: 154, y: 164 }, { face: 'L' }], ['item', 'lian', 'flower', 2.4]], 'with'],
      [/這有什麼難的|那妳也捏一個給我看看/, [['go', 'o:大娘', { x: 172, y: 156 }, { face: 'L' }]]],
      [/阿蓮拿起剪刀剪了一圈/, [['seq', ['nod', 'lian'], ['item', 'lian', 'flower', 2.4]], ['go', 'o:穿綠衣的姑娘', { x: 114, y: 158 }, { face: 'R' }], ['go', 'o:紮辮子的姑娘', { x: 106, y: 168 }, { face: 'R' }]], 'with'],
      [/剪刀要斜著下/, [['face', 'lian', 'L']]],
      [/阿蓮低著頭，拿手背蹭了蹭鼻子/, [['droop', 'lian', 2.4], ['emote', 'lian', '♥', 2]], 'with'],
      [/你學著剪了一朵花/, [['go', 'player', 'plate', { face: 'R' }], ['emote', 'player', '汗', 2]], 'with'],
      [/這些芝麻跟糖你們拿去|剩下的芝麻跟糖你們帶回去/, [['give', 'o:大娘', 'player', 'bundle']]]] },
  //   中秋早上：老餅鋪。少掌櫃扣模子、阿蓮包餡、老師傅看火
  { tag: 'fest_rcp_mooncake', when: /鎮上的老餅鋪訂了兩盒月餅/, scene: 'cake_shop', min: 7 * 60, auto: false, gx: true,
    prep: () => [['put', 'o:老師傅', { x: 172, y: 154 }], ['face', 'o:老師傅', 'L'], ['in', 'player', { x: 132, y: 160 }, { from: 'L', face: 'R' }], ...(Fest196.av('lian') ? [['in', 'lian', { x: 112, y: 166 }, { from: 'L', face: 'R', d: 0.4 }]] : [])],
    cue: [[/他拿起木模往桌上一扣/, [['tremble', 'o:老師傅', 1.4], ['emote', 'player', '!', 1.4]], 'with'],
      [/阿蓮洗了手去包餡/, [['go', 'lian', { x: 128, y: 152 }, { face: 'R' }], ['go', 'player', { x: 172, y: 154 }, { face: 'L' }], ['go', 'o:老師傅', { x: 214, y: 160 }, { face: 'R' }]], 'with'],
      [/你站到桌子前面扣模子，老師傅坐在爐子旁邊，一邊/, [['go', 'player', { x: 166, y: 154 }, { face: 'L' }], ['go', 'o:老師傅', { x: 214, y: 160 }, { face: 'L' }]], 'with'],
      [/你扣的第一個餅飛了出去/, [['jump', 'player'], ['emote', 'player', '汗', 2], ['face', 'o:老師傅', 'L']], 'with'],
      [/扣到第十個/, [['seq', ['nod', 'player'], ['nod', 'player']]], 'with'],
      [/方子鎖在抽屜裡/, [['give', 'o:老師傅', 'player', 'paper']]],
      [/最後一爐餅出來/, [['give', 'o:老師傅', 'player', 'bundle']], 'with'],
      [/今年就早點關門/, [['nod', 'o:老師傅']]]] },
  //   中秋夜：打烊以後大家走到溪邊放水燈；台詞裡寫到放燈的人手上拿著燈。少掌櫃的燈從石階放下去（Fest196.lamp 記時間，art-08 照著畫）
  { tag: 'fest_moon', when: /溪面上漂著一盞一盞的水燈/, scene: 'moon_bank', min: 21 * 60, auto: false, gx: true,
    prep: () => {
      const at = [[190, 164], [134, 166], [214, 170], [112, 172], [238, 164]], L = [['put', 'player', { x: 162, y: 168 }], ['face', 'player', 'R']];
      Fest196.moonCast().forEach((id, i) => L.push(['put', id, { x: at[i][0], y: at[i][1] }], ['face', id, at[i][0] > 162 ? 'L' : 'R']));
      return L;
    },
    cue: [...Object.keys(COMPANIONS).map((id) => ['@' + id, [['call', () => (id === 'player' ? [] : /盞/.test(Fest196.MOON[id] || '') ? [['item', id, 'lamp', 2]] : /餅|糖水/.test(Fest196.MOON[id] || '') ? [['item', id, 'bowl', 2]] : [['face', id, 'R']])]]]),
      [/只剩下你手上這一盞|你也買了一盞燈/, [['item', 'player', 'lamp', 3]], 'with'],
      [/你把燈放進水裡/, [['seq', ['go', 'player', 'steps', { face: 'R' }], ['kneel', 'player'], ['call', () => { Fest196.lamp = performance.now() / 1000; }], ['wait', 1.6], ['stand', 'player']]], 'with'],
      [/坐在溪邊把月餅/, [['call', () => [['floor', ['player', ...Fest196.moonCast()], { gap: 0.2 }]]]], 'with']] },
  //   重陽：山頂的石桌（五個石凳，老伯坐最右邊那一個）→ 青崖觀
  { tag: 'fest_rcp_chongyangcake', when: /爬到山頂，太陽剛照上石桌/, scene: 'autumn_peak', min: 8 * 60, auto: false, gx: true,
    prep: () => {
      const A = Fest196.av, L = [['put', 'o:老伯', 'st5'], ['face', 'o:老伯', 'L'], ['sit', 'o:老伯'], ['in', 'player', { x: 104, y: 164 }, { from: 'L', face: 'R' }]];
      if (A('lian')) L.push(['in', 'lian', { x: 88, y: 170 }, { from: 'L', face: 'R', d: 0.4 }]);
      if (A('shan')) L.push(['in', 'shan', { x: 72, y: 164 }, { from: 'L', face: 'R', d: 0.8 }]);
      if (A('mo')) L.push(['in', 'mo', { x: 52, y: 170 }, { from: 'L', face: 'R', slow: true, d: 1 }]);
      return L;
    },
    cue: [[/先不要跟在下說話/, [['floor', 'mo'], ['emote', 'mo', '汗', 2.4]]],
      [/俺還扛了一罈水上來/, [['item', 'shan', 'jar', 2]]],
      [/石桌旁邊五個石凳/, [['stand', 'mo'], ['go', 'player', { x: 124, y: 164 }, { face: 'R' }], ['call', () => (Fest196.av('lian') ? [['go', 'lian', { x: 108, y: 170 }, { face: 'R' }]] : [])]], 'with'],
      [/在石凳上坐了下來/, [['call', () => {
        const ids = ['player', 'lian', 'mo', 'shan'].filter((x) => x === 'player' || Fest196.av(x)), st = ['st3', 'st4', 'st1', 'st2'];
        return ids.map((id, i) => ['seq', ['go', id, st[i], { face: i === 1 ? 'L' : 'R' }], ['sit', id]]);
      }]], 'with'],
      [/好久沒坐滿人了/, [['nod', 'o:老伯']]],
      [/陪老伯把一籠花糕吃完/, [['call', () => {
        const pl = { player: { x: 150, y: 160 }, 'o:老道士': 'gate' }; let k = 0;
        for (const id of ['lian', 'mo', 'shan']) if (Fest196.av(id)) { pl[id] = [{ x: 128, y: 164 }, { x: 108, y: 160 }, { x: 90, y: 166 }][k]; k++; }
        return [['seq', ['scene', 'qingya', pl], ['call', () => [['face', ['player', 'lian', 'mo', 'shan'], 'R'], ['face', 'o:老道士', 'L']]], ['go', 'o:老道士', ['near', 'player', 26, 0]]]];
      }]], 'with'],
      [/轉身走進丹房/, [['seq', ['go', 'o:老道士', 'gate'], ['wait', 0.6], ['go', 'o:老道士', ['near', 'player', 22, 0]], ['give', 'o:老道士', 'player', 'herb']]], 'with'],
      [/山下不太平，你們多保重/, [['bow', 'o:老道士']]]] },
  //   臘八：村口的粥棚。小道童在兩口鍋中間跑來跑去，排隊的人從左邊排過來
  { tag: 'fest_rcp_labacongee', when: /村口的粥棚冒出了熱氣/, scene: 'laba_shed', min: 7 * 60 + 30, auto: false, gx: true,
    prep: () => {
      const A = Fest196.av, L = [['put', 'o:小道童', { x: 214, y: 156 }], ['face', 'o:小道童', 'L'], ['put', 'o:老婦人', { x: 148, y: 160 }], ['put', 'o:縮著脖子的大叔', { x: 130, y: 162 }], ['put', 'o:披棉襖的大嬸', { x: 112, y: 160 }], ['put', 'o:打哈欠的少年', { x: 94, y: 164 }],
        ['face', ['o:老婦人', 'o:縮著脖子的大叔', 'o:披棉襖的大嬸', 'o:打哈欠的少年'], 'R'], ['put', 'player', { x: 176, y: 170 }], ['face', 'player', 'R']];
      if (A('lian')) L.push(['put', 'lian', { x: 156, y: 172 }], ['face', 'lian', 'R']);
      if (A('huiming')) L.push(['put', 'huiming', { x: 276, y: 168 }], ['face', 'huiming', 'L']);
      return L;
    },
    cue: [[/一個人顧著兩口大鍋/, [['seq', ['go', 'o:小道童', 'potL', { face: 'R' }], ['wait', 0.5], ['go', 'o:小道童', 'potR', { face: 'L' }], ['wait', 0.4], ['go', 'o:小道童', { x: 214, y: 156 }, { face: 'L' }]]], 'with'],
      [/熬到一半，天忽然亮了/, [['jump', 'o:小道童']]],
      [/其實是我挑不動擔子/, [['droop', 'o:小道童', 2]]],
      [/勺子要貼著鍋底走/, [['give', 'o:小道童', 'player', 'pole']]],
      [/你接過木勺/, [['go', 'player', 'potL', { face: 'R' }], ['seq', ['go', 'o:小道童', { x: 262, y: 160 }, { face: 'L' }], ['floor', 'o:小道童'], ['emote', 'o:小道童', 'zz', 3]]], 'with'],
      [/師父說要從頭看到尾/, [['headshake', 'o:小道童']]],
      [/他靠著柴堆就睡著了/, [['seq', ['go', 'o:小道童', { x: 266, y: 162 }, { face: 'L' }], ['floor', 'o:小道童'], ['emote', 'o:小道童', 'zz', 3], ['go', 'player', 'potL', { face: 'R' }]]], 'with'],
      [/粥好了，阿蓮來盛/, [['go', 'lian', 'bowls', { face: 'L' }]]],
      [/那一鍋讓貧僧來攪吧/, [['go', 'huiming', 'potR', { face: 'L' }]]],
      [/粥一碗一碗遞了出去/, [['seq', ['go', 'o:老婦人', { x: 180, y: 164 }, { face: 'R' }], ['give', 'player', 'o:老婦人', 'bowl']]], 'with'],
      [/今年過不去了/, [['face', 'o:老婦人', 'player'], ['face', 'player', 'L']]],
      [/小道童忽然跳了起來/, [['stand', 'o:小道童'], ['jump', 'o:小道童'], ['emote', 'o:小道童', '!', 1.6]], 'with'],
      [/粥！我的粥/, [['go', 'o:小道童', { x: 226, y: 162 }, { run: true, face: 'L' }]]],
      [/是師父寫的方子/, [['give', 'o:小道童', 'player', 'paper']]],
      [/今年在外頭辛苦的人，?要多送一份/, [['give', 'o:小道童', 'player', 'herb']]],
      [/師兄們送完粥過來接他了/, [['seq', ['go', 'o:小道童', { x: 84, y: 172 }, { run: true }], ['face', 'o:小道童', 'R'], ['jump', 'o:小道童'], ['out', 'o:小道童', { to: 'L', run: true }]]], 'with']] },
];
Play140.S.push(...PLAY140);

// ===== [v197stage] 節日第二輪以後的走位 =====
// 用途：story-11 的 Fest197 二十四場（七個節日加中秋夜，各三種）誰站在哪裡、做什麼；first: true 是照台詞找，比上面同一個節日的第一種先找到
//   場景裡多出來的東西（下雨、貨船、柚子……）用 Fest197.set／add／mark 打開，畫在 art-08 的 v197festbg
(function () {
  const F = () => Fest197, av = (id) => Fest196.av(id);
  const comp = (id) => typeof id === 'string' && id !== 'player' && !/^[op]:/.test(id);
  // 站位表 [誰, x, y, 面向, 姿勢]：不在的夥伴自動略過
  const cast = (L) => L.filter((q) => q[0] && (!comp(q[0]) || av(q[0]))).flatMap(([id, x, y, d, pose]) => [['put', id, { x, y }], ...(d ? [['face', id, d]] : []), ...(pose ? [[pose, id]] : [])]);
  const iff = (id, ...acts) => ['call', () => (av(id) ? acts : [])];
  const go = (id, x, y, face, o) => { const a = ['go', id, { x, y }, Object.assign({ face }, o || {})]; return comp(id) ? iff(id, a) : a; };
  const near = (id, to, dx, dy, face, o) => { const a = ['go', id, ['near', to, dx, dy], Object.assign({ face }, o || {})]; return comp(id) ? iff(id, a) : a; };
  const from = (id, x0, y0, x, y, face, o) => { const a = ['seq', ['show', id, { x: x0, y: y0 }], ['go', id, { x, y }, Object.assign({ face }, o || {})]]; return comp(id) ? iff(id, a) : a; };   // 從畫面裡的某個地方走出來
  const fx = (o) => ['call', () => { F().add(o); }], mark = (...k) => ['call', () => { F().mark(...k); }], snd = (n, v) => ['call', () => { try { Act180.say(n === 'gong' ? 'duel' : n, v); } catch (e) { Dbg.err(e, 'v197stage'); } }];
  // 換場景：站位表同上，換好以後轉向、放路人
  const scene = (name, list, more, min) => ['call', () => {
    const L = list.filter((q) => q[0] && (!comp(q[0]) || av(q[0]))), pl = {}; for (const [id, x, y] of L) pl[id] = { x, y };
    return [['seq', min != null ? ['scene', name, pl, min] : ['scene', name, pl], ['call', () => [...L.filter((q) => q[3]).map((q) => ['face', q[0], q[3]]), ...L.filter((q) => q[4]).map((q) => [q[4], q[0]]), ...(more || [])]]]];
  }];
  const porter = () => (av('shan') ? 'shan' : av('aniu') ? 'aniu' : null);   // 力氣大的那一個
  const E = (when, sc, min, set, prep, cue) => ({ when, first: true, scene: sc, min, auto: false, gx: true, prep: () => { F().set(set || {}); return prep(); }, cue });
  const moonAt = (P) => Fest196.moonCast().map((id, i) => [id, ...P[i]]);
  const PLAY197 = [
    // ---------- 元宵 ----------
    E(/大榕樹下蹲著一個小男孩/, 'mk_gate', 480, {}, () => cast([['o:小男孩', 72, 162, 'R', 'kneel'], ['player', 160, 162, 'L'], ['lian', 178, 158, 'L']]).concat([['crowd', 3]]), [
      [/大榕樹下蹲著一個小男孩/, [go('player', 96, 164, 'L'), go('lian', 114, 160, 'L')], 'with'],
      [/舞龍的跑過去/, [['face', 'o:小男孩', 'L'], ['emote', 'o:小男孩', '淚', 1.8]]],
      [/那裡甜甜香香的/, [['stand', 'o:小男孩'], ['face', 'o:小男孩', 'R']]],
      [/是湯圓！他奶奶/, [['emote', 'lian', '!', 1.6]]],
      [/看一看就抓頭/, [['tremble', 'o:小男孩', 0.6]]],
      [/走，我知道在哪了/, [near('player', 'o:小男孩', 14, 2, 'R')]],
      [/你牽著他擠進市集/, [scene('market', [['player', 176, 162, 'L'], ['o:小男孩', 162, 164, 'L'], ['lian', 194, 158, 'L'], ['o:阿婆', 60, 146, 'R'], ['o:老先生', 280, 146, 'L']], [['crowd', 5], ['emote', 'o:阿婆', '汗', 2]])], 'with'],
      [/^奶奶！/, [go('o:小男孩', 78, 152, 'L', { run: true }), ['emote', 'o:阿婆', '!', 1.6]]],
      [/叫你站著別動，你跑哪去了/, [near('o:阿婆', 'o:小男孩', -9, 0, 'R'), go('player', 112, 160, 'L'), go('lian', 130, 156, 'L')]],
      [/兩隻手卻把他抱得緊緊的/, [['droop', 'o:阿婆', 2.4]], 'with'],
      [/阿婆，您的鍋/, [['emote', 'lian', '!', 1.6]]],
      [/阿蓮衝過去掀開鍋蓋/, [go('lian', 92, 152, 'L', { run: true })], 'with'],
      [/阿蓮捲起袖子/, [['item', 'lian', 'bowl', 2.4]], 'with'],
      [/我們重新搓一鍋，我教妳/, [near('o:阿婆', 'lian', -22, 0, 'R')]],
      [/遞給你一個紅紙包/, [['seq', near('o:老先生', 'player', 22, 0, 'L'), ['face', 'player', 'R'], ['give', 'o:老先生', 'player', 'paper']]], 'with'],
      [/這盞魚燈借你照路/, [['seq', near('o:小男孩', 'player', -16, 4, 'R'), ['face', 'player', 'L'], ['give', 'o:小男孩', 'player', 'lamp']]]],
      [/阿蓮會看好.+的。/, [go('o:老先生', 156, 160, 'L'), near('lian', 'player', 19, -3, 'L')]]]),
    E(/只有燈謎攤前面安安靜靜的/, 'market', 540, {}, () => cast([['o:老先生', 300, 154, 'L'], ['player', 160, 162, 'R'], ['lian', 142, 158, 'R'], ['o:書生', 190, 168, 'R'], ['o:小女孩', 226, 164, 'R'], ['o:賣豬肉的大叔', 244, 158, 'R'], ['o:看燈謎的大嬸', 210, 158, 'R']]).concat([['crowd', 3]]), [
      [/一個字也擠不出來/, [['tremble', 'o:老先生', 1.6]], 'with'],
      [/抓起筆就寫了一行字/, [go('player', 272, 160, 'R'), go('lian', 256, 168, 'R'), ['item', 'o:老先生', 'paper', 2.4]], 'with'],
      [/又寫了一行：「你是開客棧的/, [['item', 'o:老先生', 'paper', 2.4]], 'with'],
      [/你站到攤子後面/, [iff('lian', ['out', 'lian', { to: 'L' }]), go('player', 280, 152, 'L'), ['item', 'player', 'paper', 2]], 'with'],
      [/猜一個字！|猜一種菜！/, [['item', 'player', 'paper', 2]]],
      [/攤子前面沒有人出聲/, [['emote', ['o:小女孩', 'o:看燈謎的大嬸'], '?', 2], ['droop', 'o:賣豬肉的大叔', 2]], 'with'],
      [/^十五天，就是半個月|十五天，半個月/, [['jump', 'o:賣豬肉的大叔'], ['emote', 'o:賣豬肉的大叔', '!', 1.6]]],
      [/笑得東倒西歪|滿堂的客人拍著桌子笑/, [['jump', ['o:小女孩', 'o:看燈謎的大嬸', 'o:賣豬肉的大叔'], { gap: 0.2 }], ['jump', 'player']], 'with'],
      [/^紅蘿蔔！/, [['jump', 'o:小女孩']]],
      [/一題也沒猜中過/, [['droop', 'o:書生', 2]]],
      [/抽出一張/, [['item', 'player', 'paper', 2.4]], 'with'],
      [/這題歸你/, [go('o:書生', 254, 164, 'R'), ['face', 'player', 'o:書生']]],
      [/低頭看了看自己的手/, [['droop', 'o:書生', 2.4]], 'with'],
      [/我天天都在磨它/, [['jump', 'o:書生'], ['emote', 'o:書生', '!', 1.8]]],
      [/老先生在旁邊用力拍手/, [['seq', ['jump', 'o:老先生'], ['jump', 'o:老先生']], ['jump', ['o:小女孩', 'o:賣豬肉的大叔'], { gap: 0.2 }]], 'with'],
      [/老先生把一個紅紙包塞進你手裡/, [['face', 'player', 'R'], ['give', 'o:老先生', 'player', 'paper']], 'with'],
      [/阿蓮提著兩籃菜擠了回來/, [['seq', from('lian', 120, 172, 262, 170, 'R', { run: true }), ['face', 'player', 'lian'], ['give', 'lian', 'player', 'bowl']]], 'with'],
      [/怎麼連你也沒聲音了呀/, [['emote', 'player', '汗', 2]]]]),
    E(/一條長長的布龍癱在地上/, 'mk_gate', 480, { dragon: 'lie' }, () => cast([['o:舞龍隊的隊長', 270, 162, 'L'], ['player', 88, 164, 'R'], ['lian', 70, 160, 'R'], ['shan', 50, 168, 'R'], ['o:看舞龍的大嬸', 292, 172, 'L'], ['o:看舞龍的少年', 306, 166, 'L']]), [
      [/少一個人！老九/, [['emote', 'o:舞龍隊的隊長', '汗', 2]]],
      [/讓俺來！俺力氣大/, [go('shan', 106, 160, 'R'), ['jump', 'shan']]],
      [/整條龍都會被你拉住/, [['headshake', 'o:舞龍隊的隊長'], ['droop', 'shan', 1.8]]],
      [/腳步一定很靈活/, [['seq', go('o:舞龍隊的隊長', 142, 160, 'L', { run: true }), ['give', 'o:舞龍隊的隊長', 'player', 'pole']], go('shan', 46, 172, 'R')]],
      [/龍頭衝了出去/, [snd('gong'), fx({ dragon: 'run' }), go('o:舞龍隊的隊長', 288, 160, 'L', { run: true }), go('lian', 64, 170, 'R'), ['wait', 1.6]], 'with'],
      [/一隻鞋子飛了出去/, [['emote', 'lian', '!', 1.6]], 'with'],
      [/^鞋子！/, [iff('lian', ['seq', ['go', 'lian', { x: 120, y: 176 }, { run: true, face: 'R' }], ['kneel', 'lian'], ['wait', 0.3], ['stand', 'lian'], ['go', 'lian', { x: 64, y: 170 }, { run: true, face: 'R' }]])]],
      [/樹下有個婦人背著一個男孩/, [['show', 'o:背著孩子的婦人', { x: 92, y: 158 }], ['face', 'o:背著孩子的婦人', 'R'], ['show', 'o:病剛好的男孩', { x: 104, y: 160 }], ['face', 'o:病剛好的男孩', 'R']], 'with'],
      [/^停！/, [fx({ dragon: 'tree' }), go('o:舞龍隊的隊長', 146, 158, 'L', { run: true }), go('lian', 190, 168, 'L', { run: true }), go('shan', 212, 170, 'L', { run: true })]],
      [/正好是你手上的龍尾到了他面前/, [['wait', 1.2]], 'with'],
      [/男孩從棉襖裡伸出手/, [['seq', ['nod', 'o:病剛好的男孩'], ['wait', 0.4], ['jump', 'o:病剛好的男孩']], ['droop', 'player', 1.8]], 'with'],
      [/鑼鼓又響了起來/, [snd('gong'), fx({ dragon: 'run' }), ['fade', 'o:背著孩子的婦人'], ['fade', 'o:病剛好的男孩'], go('o:舞龍隊的隊長', 288, 160, 'L', { run: true }), go('lian', 60, 170, 'R', { run: true }), go('shan', 44, 172, 'R', { run: true }), ['wait', 2]], 'with'],
      [/舞得好！照規矩/, [fx({ dragon: 'lie' }), ['seq', go('player', 176, 154, 'R', { run: true }), go('o:舞龍隊的隊長', 200, 154, 'L', { run: true }), ['give', 'o:舞龍隊的隊長', 'player', 'herb']]]],
      [/賣湯圓的阿婆推著一口大鍋過來/, [['seq', from('o:阿婆', 160, 138, 154, 154, 'R'), ['face', 'player', 'L'], ['give', 'o:阿婆', 'player', 'bowl'], ['tremble', 'player', 1.4]]], 'with'],
      [/阿婆，您的湯圓好圓喔/, [near('lian', 'o:阿婆', -18, 4, 'R', { run: true })]],
      [/菜阿蓮都買好了/, [near('lian', 'player', -14, 12, 'R', { run: true })]]]),
    // ---------- 上巳 ----------
    E(/還多了個賣風箏的攤子/, 'peach_bank', 480, { nk: 1 }, () => cast([['o:做風箏的阿公', 60, 164, 'R'], ['o:抱著風箏的小女孩', 122, 166, 'R'], ['player', 178, 164, 'L'], ['lian', 160, 158, 'L'], ['qing', 200, 158, 'L'], ['miao', av('qing') ? 0 : 200, 158, 'L'], ['baizhi', 222, 164, 'L'], ['o:大娘', 266, 160, 'L']].filter((q) => q[1])).concat([['crowd', 3]]), [
      [/阿蓮要寫「切到手」/, [['item', 'lian', 'paper', 2]]], [/我寫「欠錢」/, [['item', 'qing', 'paper', 2]]], [/我寫「蟲子」/, [['item', 'miao', 'paper', 2]]],
      [/風箏一隻接一隻斷了線/, [mark('cut'), go('player', 146, 166, 'L')], 'with'],
      [/剪了，爹做的風箏/, [['droop', 'o:抱著風箏的小女孩', 2]]],
      [/你跟攤子要了張小紙條/, [['item', 'player', 'paper', 2], mark('fly'), ['wait', 1.6]], 'with'],
      [/順著線往上爬/, [mark('strip'), ['wait', 2.4]], 'with'],
      [/咳嗽飛走了/, [['seq', ['jump', 'o:抱著風箏的小女孩'], ['jump', 'o:抱著風箏的小女孩']]]],
      [/我賣了四十年風箏/, [near('o:做風箏的阿公', 'o:抱著風箏的小女孩', -24, 0, 'R')]],
      [/整條溪邊的風箏線上/, [fx({ strips: 1 })], 'with'],
      [/妳娘咳了多久/, [near('baizhi', 'o:抱著風箏的小女孩', 20, -6, 'L')]],
      [/這籃艾草給你/, [['give', 'o:抱著風箏的小女孩', 'player', 'bundle']]],
      [/這麼嫩的艾草/, [near('o:大娘', 'player', 24, 4, 'L'), ['face', 'player', 'R']]],
      [/你剛剛偷偷寫了什麼/, [near('lian', 'player', 16, -6, 'L'), ['face', 'player', 'R']]]]),
    E(/偏偏桃花溪的水是黃的/, 'peach_bank', 480, { mud: 1, tree: 'down' }, () => { const c = porter(); return cast([['o:大娘', 118, 164, 'R'], ['player', 156, 164, 'L'], ['lian', 174, 158, 'L'], ['miao', 198, 162, 'L'], ['mo', 220, 158, 'L'], [c, 244, 166, 'L']]).concat([['crowd', 2]]); }, [
      [/你看我這雙手，越洗越髒/, [['tremble', 'o:大娘', 1]]],
      [/往上游走了半里路/, [['call', () => [scene('muddy_creek', [['player', 176, 160, 'L'], ['lian', 194, 156, 'L'], ['miao', 158, 156, 'L'], ['mo', 216, 162, 'L'], [porter(), 238, 158, 'L']])]]], 'with'],
      [/它還活著|樹根有一半還扎在土裡/, [['call', () => [go(av('miao') ? 'miao' : 'player', 136, 156, 'L')]]], 'with'],
      [/帶著十幾個划船的人趕了上來/, [['in', 'o:陳會首', { x: 206, y: 168 }, { from: 'R', face: 'L', run: true }], ['in', 'o:扛繩子的大漢', { x: 232, y: 170 }, { from: 'R', face: 'L', run: true, d: 0.3 }], ['in', 'o:捲起袖子的少年', { x: 252, y: 166 }, { from: 'R', face: 'L', run: true, d: 0.6 }]], 'with'],
      [/掌櫃的，要怎麼弄/, [near('o:陳會首', 'player', 18, 6, 'L')]],
      [/十幾個人抓著繩子/, [['call', () => { const c = porter(); return [['seq', ['seq', go('player', 88, 160, 'R', { run: true })], ['call', () => { F().mark('pull'); }], ['wait', 1.2]], go('o:陳會首', 70, 163, 'R', { run: true }), go('o:扛繩子的大漢', 52, 166, 'R', { run: true }), go('o:捲起袖子的少年', 34, 164, 'R', { run: true }), ...(c ? [go(c, 18, 168, 'R', { run: true })] : [])]; }]], 'with'],
      [/喊大聲一點！/, [['call', () => (porter() ? [['jump', porter()]] : [])]]],
      [/老柳樹慢慢立了起來/, [['seq', go('player', 72, 161, 'R', { slow: true }), ['wait', 1.6], fx({ tree: 'up' }), go('player', 96, 156, 'R')]], 'with'],
      [/樹幹鋸成三段/, [['seq', go('o:扛繩子的大漢', 150, 152, 'L', { run: true }), ['slash', 'o:扛繩子的大漢', 3, 'st_saw'], fx({ tree: 'cut' })]], 'with'],
      [/一人分幾根/, [mark('twig'), go('player', 146, 152, 'R'), go('miao', 128, 152, 'R'), go('lian', 178, 152, 'L'), ['item', 'player', 'herb', 2.4]], 'with'],
      [/溪水從黃的變成淺黃/, [mark('clear'), ['call', () => [['kneel', ['player', 'lian', 'miao', 'o:陳會首', 'o:扛繩子的大漢'], { gap: 0.2 }]]], ['wait', 2]], 'with'],
      [/^好了，洗手！/, [['stand', ['player', 'lian', 'miao', 'o:陳會首', 'o:扛繩子的大漢']]]],
      [/岸上笑成一片/, [['jump', ['player', 'o:陳會首', 'o:扛繩子的大漢', 'o:捲起袖子的少年'], { gap: 0.15 }]], 'with'],
      [/這一整片坡上都是艾草|這一整片坡都是艾草/, [go('lian', 240, 158, 'R', { run: true }), go('player', 218, 163, 'R')], 'with'],
      [/摘回去做青團最好/, [near('o:陳會首', 'player', -24, 0, 'R'), ['face', 'player', 'L']]]]),
    E(/桃花溪邊擠滿了踏青的人/, 'peach_bank', 480, {}, () => cast([['o:木匠學徒', 24, 156, 'R'], ['o:小荷', 262, 150, 'R'], ['o:賣糖葫蘆的', 284, 152, 'L'], ['player', 104, 164, 'L'], ['lian', 122, 158, 'L'], ['ruyan', 146, 164, 'L']]).concat([['crowd', 3]]), [
      [/看見柳樹後面躲著一個年輕人/, [['item', 'o:木匠學徒', 'flower', 3]], 'with'],
      [/你、你幫我看看/, [go('player', 62, 162, 'L'), go('lian', 82, 158, 'L'), ['tremble', 'o:木匠學徒', 1]]],
      [/她在跟賣糖葫蘆的說話/, [['face', 'player', 'R']]],
      [/每次見到她/, [['face', 'player', 'L'], ['droop', 'o:木匠學徒', 2]]],
      [/半年只說了兩個字/, [go('ruyan', 104, 166, 'L')]],
      [/你走過草地，把芍藥交給了小荷/, [['seq', ['give', 'o:木匠學徒', 'player', 'flower'], go('player', 240, 152, 'R', { run: true }), ['face', 'o:小荷', 'L'], ['give', 'player', 'o:小荷', 'flower']]], 'with'],
      [/你往柳樹那邊一指/, [['face', 'player', 'L'], ['seq', go('o:木匠學徒', 40, 156, 'R'), ['emote', 'o:木匠學徒', '!', 1.4], go('o:木匠學徒', 18, 156, 'R', { run: true })]], 'with'],
      [/沿著溪邊走過去/, [go('o:小荷', 60, 156, 'L'), go('player', 96, 166, 'L')], 'with'],
      [/一屁股坐進溪裡/, [['seq', go('o:木匠學徒', 92, 146, 'R', { run: true }), go('o:木匠學徒', 104, 130, 'R', { run: true }), ['floor', 'o:木匠學徒'], snd('splash'), mark('peony'), ['emote', 'o:木匠學徒', '!', 1.6]]], 'with'],
      [/小荷撿起花/, [['seq', go('o:小荷', 216, 144, 'L'), ['kneel', 'o:小荷'], ['wait', 0.4], ['stand', 'o:小荷'], fx({ peony: null }), ['item', 'o:小荷', 'flower', 2.4], go('o:小荷', 128, 146, 'L')]], 'with'],
      [/你有沒有摔到哪裡/, [['seq', ['stand', 'o:木匠學徒'], go('o:木匠學徒', 100, 148, 'R')]]],
      [/你們家到底幾口人啊/, [['face', 'o:木匠學徒', 'o:小荷']]],
      [/我現在很會做豆腐了/, [['tremble', 'o:木匠學徒', 1]]],
      [/小荷笑得蹲了下去/, [['seq', ['kneel', 'o:小荷'], ['wait', 1], ['stand', 'o:小荷']]], 'with'],
      [/這才想起來要點頭/, [['seq', ['wait', 0.8], ['nod', 'o:木匠學徒'], ['nod', 'o:木匠學徒']], ['out', 'o:小荷', { to: 'R' }]], 'with'],
      [/現在用不到了，給你/, [['seq', near('o:木匠學徒', 'player', -20, 0, 'R'), ['give', 'o:木匠學徒', 'player', 'bundle']]]]]),
    // ---------- 端午 ----------
    E(/你才走到賣竹葉的攤子前面/, 'dragon_race', 420, { moor: 1 }, () => cast([['o:賣竹葉的大叔', 110, 160, 'R'], ['player', 134, 164, 'L'], ['lian', 154, 160, 'L']]).concat([['crowd', 5]]), [
      [/我媳婦要生了/, [['tremble', 'o:賣竹葉的大叔', 1.6]]],
      [/把圍裙解下來塞給你/, [['seq', go('o:賣竹葉的大叔', 216, 168, 'L', { run: true }), near('o:賣竹葉的大叔', 'player', 18, 2, 'L', { run: true }), ['give', 'o:賣竹葉的大叔', 'player', 'bundle'], ['out', 'o:賣竹葉的大叔', { to: 'R', run: true }]]], 'with'],
      [/你收錢，阿蓮來剪繩子|圍裙的帶子還沒綁好/, [go('player', 92, 166, 'R'), go('lian', 72, 164, 'R')], 'with'],
      [/兩條龍舟的人一起走到了攤子前面/, [from('o:陳會首', 250, 158, 122, 158, 'L'), from('o:紅頭巾的划手', 276, 158, 144, 156, 'L'), from('o:藍船的何三娘', 254, 174, 126, 174, 'L'), from('o:藍頭巾的划手', 280, 174, 148, 174, 'L')], 'with'],
      [/憑什麼？先到的/, [['emote', 'o:藍船的何三娘', '怒', 1.8], ['face', 'o:陳會首', 'R']]],
      [/兩邊的人越站越近/, [['emote', 'o:陳會首', '怒', 1.8], ['face', ['o:陳會首', 'o:紅頭巾的划手', 'o:藍船的何三娘', 'o:藍頭巾的划手'], 'L']], 'with'],
      [/拿起剪刀/, [['seq', ['item', 'player', 'blade', 1.6], ['give', 'player', 'o:陳會首', 'fruit'], ['give', 'player', 'o:藍船的何三娘', 'fruit']]], 'with'],
      [/紅頭巾跟藍頭巾蹲成一圈/, [['kneel', ['o:陳會首', 'o:紅頭巾的划手', 'o:藍船的何三娘', 'o:藍頭巾的划手'], { gap: 0.2 }]], 'with'],
      [/撞斷了我們三支槳|他們的船頭撞斷我們三支槳/, [['emote', 'o:藍船的何三娘', '怒', 1.6]]],
      [/越想越沒面子/, [['droop', 'o:陳會首', 2]]],
      [/那棵樹離我家才二十步/, [['stand', ['o:藍船的何三娘']], ['jump', 'o:藍船的何三娘']]],
      [/兩邊的人全笑了/, [['stand', ['o:陳會首', 'o:紅頭巾的划手', 'o:藍頭巾的划手']], ['jump', ['o:陳會首', 'o:紅頭巾的划手', 'o:藍頭巾的划手'], { gap: 0.2 }], snd('gong')], 'with'],
      [/那一場比得很緊/, [fx({ moor: 0 }), ['out', ['o:陳會首', 'o:藍船的何三娘', 'o:紅頭巾的划手', 'o:藍頭巾的划手'], { to: 'R', run: true, gap: 0.2 }], ['crowd', 6]], 'with'],
      [/的那一頭跑了回來/, [fx({ moor: 1 }), ['in', 'o:賣竹葉的大叔', { x: 116, y: 164 }, { from: 'R', face: 'L', run: true }]], 'with'],
      [/^生了！生了！/, [['seq', ['jump', 'o:賣竹葉的大叔'], ['jump', 'o:賣竹葉的大叔']]]],
      [/這袋糯米是我丈人/, [['give', 'o:賣竹葉的大叔', 'player', 'bundle']]]]),
    E(/藍船上空著一個位子/, 'dragon_race', 420, { moor: 1 }, () => { const c = porter(); return cast([['o:藍船的何三娘', 188, 160, 'R'], ['o:陳會首', 216, 162, 'L'], ['o:鼓手阿海', 240, 168, 'L'], ['player', 146, 166, 'R'], ['lian', 128, 160, 'R'], [c, 110, 168, 'R'], ['o:賣竹葉的大叔', 48, 164, 'R']]).concat([['crowd', 4]]); }, [
      [/還蹲在茅房裡出不來/, [['emote', 'o:藍船的何三娘', '汗', 2]]],
      [/這樣贏有什麼意思/, [['headshake', 'o:鼓手阿海']]],
      [/^……你，開客棧的。你手上有力氣|看你的手很有力氣/, [near('o:陳會首', 'player', 22, -4, 'L')]],
      [/就要贏得他們沒有話說/, [['jump', 'o:陳會首']]],
      [/小掌櫃，用腰的力氣|少掌櫃，用腰的力氣/, [['call', () => (porter() ? [near(porter(), 'player', -18, 2, 'R'), ['face', 'player', 'L']] : [])]]],
      [/你在藍船上坐穩/, [['call', () => { Fest196.pace = 1; Fest196.lead = 0; }], ['call', () => [['seq', fx({ blue: 1 }), ['scene', 'race_boat', { player: { x: 116, y: 151 }, 'o:藍船的何三娘': 'drum' }], ['face', 'player', 'R'], ['face', 'o:藍船的何三娘', 'L']]]]], 'with'],
      [/你只看著前面那個人的背/, [['call', () => { Fest196.pace = 1; Fest196.lead = 0.5; }], ['wait', 1.6]], 'with'],
      [/紅船緊緊跟在旁邊/, [['call', () => { Fest196.lead = 0.9; }], ['wait', 1.4]], 'with'],
      [/船衝得飛快/, [['call', () => { Fest196.pace = 2; Fest196.lead = 0.8; }], ['wait', 1.6]], 'with'],
      [/前面的人回過頭/, [['call', () => { Fest196.pace = 1; Fest196.lead = -0.5; }], ['wait', 1.4]], 'with'],
      [/藍船只輸了半個龍頭/, [['call', () => { Fest196.lead = -0.6; }], ['wait', 1.2]], 'with'],
      [/^贏了！我們贏了/, [['jump', 'o:藍船的何三娘']]],
      [/船一靠岸，陳會首就大步走了過來/, [['call', () => [scene('dragon_race', [['player', 158, 166, 'R'], ['o:藍船的何三娘', 134, 160, 'R'], ['o:陳會首', 218, 162, 'L'], ['o:鼓手阿海', 242, 168, 'L'], ['lian', 112, 166, 'R'], [porter(), 94, 170, 'R'], ['o:賣竹葉的大叔', 48, 164, 'R']], [['crowd', 5], near('o:陳會首', 'player', 24, -2, 'L')]), ['seq', ['wait', 0.8], fx({ blue: 0 })]]]], 'with'],
      [/走，都來吃粽子/, [go('o:藍船的何三娘', 112, 158, 'L'), go('o:陳會首', 136, 156, 'L'), go('o:鼓手阿海', 154, 158, 'L'), go('player', 124, 170, 'L'), go('lian', 104, 172, 'L')]],
      [/你們客棧怎麼不賣粽子/, [go('o:賣竹葉的大叔', 72, 165, 'R')]],
      [/今年的彩頭是新收的糯米，這一袋是你的|今年的彩頭是新收的糯米，這袋|這袋糯米是我們自己田裡種的/, [['face', 'player', 'o:藍船的何三娘'], ['give', 'o:藍船的何三娘', 'player', 'bundle']]],
      [/你的手怎麼還舉著呀/, [['face', 'player', 'lian'], ['tremble', 'player', 1.2]]]]),
    E(/新造的龍舟停在架子上/, 'dragon_shed', 420, {}, () => cast([['o:陳會首', 150, 162, 'R'], ['o:鼓手阿海', 128, 168, 'R'], ['o:老木匠', 252, 158, 'L'], ['player', 178, 168, 'R'], ['mo', 298, 170, 'L']]), [
      [/墨都滴在鞋面上了/, [['item', 'o:老木匠', 'pole', 3], ['tremble', 'o:老木匠', 2]], 'with'],
      [/你來替我畫/, [['seq', go('player', 270, 164, 'L'), ['face', 'o:老木匠', 'R'], ['give', 'o:老木匠', 'player', 'pole']]]],
      [/你站到牠面前，看著牠/, [go('o:老木匠', 286, 160, 'L')]],
      [/在下替你磨墨/, [['kneel', 'mo']]],
      [/你接過筆。龍頭比你還高/, [go('player', 250, 156, 'L')], 'with'],
      [/再把眼角狠狠往上一挑/, [['item', 'player', 'pole', 3], fx({ mild: 0 }), mark('eye'), ['seq', ['wait', 1.4], go('player', 268, 166, 'L')]], 'with'],
      [/再把眼角往下帶一筆/, [['item', 'player', 'pole', 3], fx({ mild: 1 }), mark('eye'), ['seq', ['wait', 1.4], go('player', 268, 166, 'L')]], 'with'],
      [/等一下我坐在牠後面敲鼓/, [['tremble', 'o:鼓手阿海', 1]]],
      [/伸手沿著木頭慢慢往上摸/, [go('o:老木匠', 246, 158, 'L')], 'with'],
      [/船上的人，?一個沒少|船上的人一個都沒有少/, [['nod', 'o:老木匠']]],
      [/陳會首把木板門一扇一扇拉開/, [['seq', go('o:陳會首', 160, 146, 'R', { run: true }), mark('door'), snd('gate')], ['wait', 1.4]], 'with'],
      [/眼睛有了。下水/, [['jump', 'o:陳會首']]],
      [/二十個人喊著號子/, [scene('dragon_race', [['o:老木匠', 156, 162, 'R'], ['player', 178, 166, 'R'], ['o:陳會首', 214, 160, 'R'], ['mo', 134, 168, 'R'], ['o:賣竹葉的大叔', 48, 164, 'R']], [['crowd', 5]])], 'with'],
      [/牠跑得直不直/, [['face', 'player', 'L']]],
      [/^很直。一點都沒有歪|一點都沒歪/, [['nod', 'player']]],
      [/看龍舟怎麼可以沒有粽子/, [go('o:賣竹葉的大叔', 112, 164, 'R')]],
      [/這袋糯米是新收的/, [['seq', near('o:陳會首', 'player', 20, 0, 'L'), ['give', 'o:陳會首', 'player', 'bundle']]]]]),
    // ---------- 七夕 ----------
    E(/棚子外頭卻鋪了滿地的書/, 'qiqiao', 480, { books: 'out' }, () => cast([['o:書生', 94, 158, 'L'], ['o:大娘', 200, 158, 'L'], ['o:穿綠衣的姑娘', 182, 156, 'R'], ['o:紮辮子的姑娘', 164, 160, 'R'], ['player', 118, 168, 'L'], ['mo', 230, 170, 'R']]), [
      [/外面早就買不到了/, [['kneel', 'mo'], ['item', 'mo', 'book', 2.4]]],
      [/掌櫃，你的腳/, [['stand', 'mo']]],
      [/一滴雨掉進碗裡/, [['emote', ['o:穿綠衣的姑娘', 'o:紮辮子的姑娘', 'o:大娘'], '!', 1.6]], 'with'],
      [/^我的書！/, [mark('rain'), ['stand', 'mo'], ['jump', 'o:書生']]],
      [/你抱起最近的一疊就往棚子裡跑/, [['seq', go('player', 62, 166, 'L', { run: true }), ['item', 'player', 'book', 2.6], go('player', 124, 162, 'R', { run: true })], ['seq', ['wait', 0.6], go('o:穿綠衣的姑娘', 252, 162, 'R', { run: true }), ['item', 'o:穿綠衣的姑娘', 'book', 2.6], go('o:穿綠衣的姑娘', 190, 160, 'L', { run: true })], ['seq', ['wait', 0.4], go('o:紮辮子的姑娘', 40, 160, 'L', { run: true }), ['item', 'o:紮辮子的姑娘', 'book', 2.6], go('o:紮辮子的姑娘', 142, 166, 'R', { run: true })]], 'with'],
      [/大娘一把扯下桌上的紅布/, [['seq', go('o:大娘', 236, 160, 'R', { run: true }), fx({ books: 'in' }), go('o:大娘', 206, 158, 'L', { run: true })]], 'with'],
      [/你一手端一盤巧果/, [['item', 'player', 'bowl', 2.4], go('player', 160, 164, 'R', { run: true }), go('o:穿綠衣的姑娘', 252, 162, 'R', { run: true }), go('o:紮辮子的姑娘', 44, 160, 'L', { run: true }), go('o:書生', 26, 164, 'L', { run: true })], 'with'],
      [/快去搬書/, [['emote', 'player', '汗', 1.8]]],
      [/你趕緊放下盤子衝了出去/, [['seq', go('player', 62, 166, 'L', { run: true }), ['item', 'player', 'book', 2.6], fx({ books: 'in' }), go('player', 124, 162, 'R', { run: true })], ['seq', ['wait', 0.6], go('o:穿綠衣的姑娘', 190, 160, 'L', { run: true })], ['seq', ['wait', 0.6], go('o:紮辮子的姑娘', 142, 166, 'R', { run: true })], ['seq', ['wait', 0.6], go('o:書生', 108, 160, 'R', { run: true })]], 'with'],
      [/擠在一個棚子底下/, [fx({ books: 'in' }), go('o:書生', 160, 158, 'R'), go('o:穿綠衣的姑娘', 182, 160, 'L'), go('o:紮辮子的姑娘', 142, 166, 'R'), go('o:大娘', 206, 160, 'L'), go('player', 122, 164, 'R'), go('mo', 104, 168, 'R')], 'with'],
      [/這個字怎麼唸/, [['item', 'o:穿綠衣的姑娘', 'book', 3]]],
      [/書生一開始還會結巴/, [near('o:紮辮子的姑娘', 'o:書生', -14, 6, 'R')], 'with'],
      [/那「秀枝」兩個字，?怎麼寫/, [go('o:大娘', 186, 168, 'L'), ['face', 'o:書生', 'R']]],
      [/書生用手指沾了碗裡的水/, [go('o:書生', 176, 154, 'R'), ['seq', ['wait', 1], ['droop', 'o:大娘', 3]]], 'with'],
      [/往後每個月初七/, [['face', 'o:書生', 'L']]],
      [/雨停的時候|雨停了我就不知道了/, [mark('dry'), go('o:大娘', 190, 156, 'L')], 'with'],
      [/這些芝麻跟糖沒有淋到雨/, [go('o:紮辮子的姑娘', 164, 167, 'L'), ['seq', near('o:大娘', 'player', 24, 0, 'L'), ['give', 'o:大娘', 'player', 'bundle']]]]]),
    E(/一人面前一根線、七根針/, 'qiqiao', 480, {}, () => cast([['o:大娘', 214, 158, 'L'], ['player', 148, 168, 'R', 'sitOwn'], ['lian', 128, 166, 'R', 'sitOwn'], ['qing', 108, 168, 'R', 'sitOwn'], ['o:穿綠衣的姑娘', 88, 166, 'R', 'sitOwn']]).concat([['crowd', 2]]), [
      [/阿蓮要比！阿蓮眼睛好得很/, [['jump', 'lian']]],
      [/一個小女孩牽著一位老婆婆慢慢走過來/, [from('o:牽著老婆婆的小女孩', 300, 172, 190, 172, 'L', { slow: true }), ['seq', from('o:隔壁村的老婆婆', 284, 170, 172, 168, 'L', { slow: true }), ['sitOwn', 'o:隔壁村的老婆婆']]], 'with'],
      [/每個人都瞇著眼睛，鼻/, [snd('gong'), ['tremble', ['player', 'lian', 'qing', 'o:穿綠衣的姑娘'], 1.8]], 'with'],
      [/進去了！……啊/, [['kneel', 'lian'], ['emote', 'lian', '汗', 1.8]]],
      [/這根針沒有洞/, [['emote', 'qing', '怒', 1.6]]],
      [/她把線頭放在嘴邊抿了抿/, [['nod', 'o:隔壁村的老婆婆']], 'with'],
      [/^婆婆贏了/, [['jump', 'o:大娘'], ['jump', 'o:牽著老婆婆的小女孩']]],
      [/全都拍起手來/, [['stand', ['lian', 'qing', 'o:穿綠衣的姑娘']], ['jump', ['lian', 'qing', 'o:穿綠衣的姑娘'], { gap: 0.2 }], ['face', 'o:隔壁村的老婆婆', 'L']], 'with'],
      [/用力一送，扎到了自己的指頭/, [['emote', 'player', '!', 1.4], ['tremble', 'player', 0.8]], 'with'],
      [/笑聲都變得很清楚/, [['droop', 'player', 3]], 'with'],
      [/^……進去了！/, [['stand', 'player'], ['jump', 'player']]],
      [/整個棚子底下的人都閉著眼睛在穿針/, [['sitOwn', ['lian', 'qing', 'o:穿綠衣的姑娘']], ['emote', ['qing', 'o:穿綠衣的姑娘'], '!', 1.6]], 'with'],
      [/大娘把那籃五彩線捧給老婆婆/, [['seq', near('o:大娘', 'o:隔壁村的老婆婆', 10, -12, 'L'), ['give', 'o:大娘', 'o:隔壁村的老婆婆', 'bundle'], ['face', 'o:隔壁村的老婆婆', 'R'], ['give', 'o:隔壁村的老婆婆', 'o:牽著老婆婆的小女孩', 'paper']]], 'with'],
      [/^全村最好看！/, [['jump', 'o:牽著老婆婆的小女孩']]],
      [/掌櫃的，你手穩|剩下的芝麻跟糖都給你們/, [['stand', 'player'], near('o:大娘', 'player', 22, -6, 'L'), ['face', 'player', 'R']]],
      [/剩下的芝麻跟糖都給你們/, [['give', 'o:大娘', 'player', 'bundle']]]]),
    E(/有個小男孩坐在木箱旁邊/, 'mk_dock', 540, {}, () => cast([['o:小男孩', 82, 162, 'R', 'floor'], ['player', 150, 162, 'L'], ['lian', 168, 158, 'L'], ['qiushui', 196, 164, 'L'], ['aniu', 218, 160, 'L']]).concat([['crowd', 2]]), [
      [/這是喜鵲。奶奶說/, [go('player', 110, 164, 'L'), go('lian', 128, 160, 'L'), ['item', 'o:小男孩', 'paper', 2.4]]],
      [/我幫你折/, [['floor', 'player']]], [/這樣折對不對/, [['floor', 'lian'], ['item', 'lian', 'paper', 2.4]]],
      [/紙的，沾水就爛/, [go('qiushui', 146, 158, 'L')]],
      [/看見了都坐下來折/, [from('o:等船的大嬸', 240, 174, 132, 172, 'L'), from('o:搬貨的大叔', 10, 172, 96, 174, 'R')], 'with'],
      [/俺這隻是胖了點/, [go('aniu', 160, 170, 'L'), ['item', 'aniu', 'paper', 2.4]]],
      [/一百多隻紙喜鵲串在繩子上/, [['stand', ['player', 'lian', 'o:小男孩']], mark('rope'), go('player', 108, 160, 'R'), ['wait', 2.4]], 'with'],
      [/一條大貨船從上游轉了過來/, [mark('ship'), ['face', ['player', 'lian', 'qiushui', 'aniu', 'o:小男孩'], 'R'], ['wait', 2.6]], 'with'],
      [/^爹！爹！/, [['seq', go('o:小男孩', 152, 150, 'R', { run: true }), ['jump', 'o:小男孩'], ['jump', 'o:小男孩']]]],
      [/那漢子就跳了下來/, [['show', 'o:小男孩的爹', { x: 206, y: 146 }], ['jump', 'o:小男孩的爹'], ['seq', ['wait', 0.4], near('o:小男孩的爹', 'o:小男孩', 11, 0, 'L', { run: true })], ['show', 'o:貨船的船老大', { x: 236, y: 150 }], ['face', 'o:貨船的船老大', 'L']], 'with'],
      [/真的見到了/, [['jump', 'o:小男孩']]],
      [/小男孩的奶奶提著籃子趕到碼頭/, [['in', 'o:阿婆', { x: 136, y: 152 }, { from: 'L', face: 'R', run: true }]], 'with'],
      [/多謝你們陪他/, [['face', 'o:阿婆', 'player'], ['face', 'player', 'o:阿婆']]],
      [/你們拿著，別推/, [['give', 'o:阿婆', 'player', 'bundle']]],
      [/大家把繩子放低/, [['fade', 'o:小男孩的爹'], ['fade', 'o:貨船的船老大'], ['seq', mark('low'), ['wait', 0.8], mark('sail')], go('o:小男孩', 120, 148, 'L'), ['face', ['player', 'lian', 'o:阿婆'], 'L'], ['wait', 2]], 'with'],
      [/那條繩子先別收好不好/, [near('lian', 'player', -18, 4, 'R')]]]),
    // ---------- 中秋早上 ----------
    E(/老師傅卻坐在桌子旁邊一直嘆氣/, 'cake_shop', 420, {}, () => cast([['o:老師傅', 176, 156, 'L'], ['player', 126, 162, 'R'], ['lian', 106, 166, 'R']]), [
      [/手一抖，繩子掉在地上/, [['tremble', 'o:老師傅', 1.8]], 'with'],
      [/我順路，幫您送/, [['seq', near('player', 'o:老師傅', -22, 2, 'R'), ['give', 'o:老師傅', 'player', 'bundle']]]],
      [/第一盒送到巷口的大戶人家/, [scene('cottage', [['player', 160, 158, 'R'], ['lian', 140, 162, 'R']], [['seq', ['wait', 0.4], ['in', ['o:搶餅的小孩', 'o:衝出來的小孩', 'o:最小的小孩'], [{ x: 176, y: 156 }, { x: 188, y: 162 }, { x: 150, y: 150 }], { from: 'door', run: true, gap: 0.3 }], ['jump', 'o:搶餅的小孩']]])], 'with'],
      [/第二盒送到巷尾/, [scene('alley_end', [['player', 182, 154, 'L'], ['lian', 202, 158, 'L'], ['o:巷尾的老太太', 158, 148, 'R']], [['item', 'o:巷尾的老太太', 'cup', 3]])], 'with'],
      [/我每年都訂/, [['give', 'o:巷尾的老太太', 'player', 'cup']]],
      [/你把茶喝完，把餅吃完/, [['item', 'player', 'cup', 2.4], ['seq', ['wait', 0.8], ['nod', 'o:巷尾的老太太']]], 'with'],
      [/第三盒沒寫名字/, [scene('market', [['player', 136, 162, 'R'], ['lian', 118, 166, 'R'], ['o:擺布攤的大叔', 172, 150, 'L']], [['crowd', 5], ['droop', 'o:擺布攤的大叔', 2]])], 'with'],
      [/餅上的花紋少了一個角/, [['give', 'player', 'o:擺布攤的大叔', 'bundle']], 'with'],
      [/把攤子上的布一捲/, [['seq', ['item', 'o:擺布攤的大叔', 'bundle', 3], go('o:擺布攤的大叔', 210, 160, 'R'), ['out', 'o:擺布攤的大叔', { to: 'R', run: true }]]], 'with'],
      [/你回到老餅鋪/, [scene('cake_shop', [['player', 110, 162, 'R'], ['lian', 92, 166, 'R'], ['o:老師傅', 188, 156, 'L'], ['o:擺布攤的大叔', 164, 156, 'R']], [['tremble', 'o:擺布攤的大叔', 1.4]])], 'with'],
      [/手腕，用手腕/, [['jump', 'o:老師傅']]],
      [/他自己先笑出聲來/, [['nod', 'o:老師傅']], 'with'],
      [/五仁月餅的方子，?也給你一張/, [['seq', near('o:老師傅', 'player', 24, 2, 'L'), ['give', 'o:老師傅', 'player', 'paper']]]],
      [/這包料總要拿著/, [['seq', near('o:老師傅', 'player', 24, 2, 'L'), ['give', 'o:老師傅', 'player', 'bundle']]]]]),
    E(/整個鎮子都聞得到桂花香/, 'osm_yard', 540, {}, () => cast([['o:桂花樹下的老婆婆', 168, 158, 'R'], ['player', 96, 164, 'R'], ['lian', 78, 160, 'R']]), [
      [/今年花開得多/, [['face', 'o:桂花樹下的老婆婆', 'L'], go('player', 136, 164, 'R'), go('lian', 118, 160, 'R')]],
      [/比屋頂還要高|這樹真大，比屋頂還高/, [['jump', 'lian'], ['jump', 'player']]],
      [/你們在樹下鋪好一塊大布/, [fx({ sheet: 1 }), go('player', 160, 166, 'R'), go('o:桂花樹下的老婆婆', 256, 160, 'L')], 'with'],
      [/你抱著樹幹往上爬/, [['seq', go('player', 200, 152, 'R', { run: true }), ['put', 'player', { x: 206, y: 122 }], ['wait', 0.4], ['put', 'player', { x: 210, y: 98 }], ['wait', 0.4], ['put', 'player', { x: 246, y: 80 }], ['emote', 'player', '!', 1.4], mark('shake'), ['tremble', 'player', 2.6]]], 'with'],
      [/就這樣掛著，再晃幾下/, [['tremble', 'player', 2]]],
      [/你舉起竹竿，對準最密的那一枝/, [['seq', go('player', 212, 164, 'R'), ['item', 'player', 'pole', 3], ['slash', 'player', 2, 'st_leaves'], mark('shake')]], 'with'],
      [/老婆婆站在花雨裡沒有躲/, [['call', () => { const e = Stage140.S.ents.find((x) => x.id === 'player' && !x.gone); return e && e.y < 130 ? [['put', 'player', { x: 236, y: 164 }]] : []; }], go('o:桂花樹下的老婆婆', 222, 162, 'L')], 'with'],
      [/拉著布往樹根那邊挪/, [['call', () => [av('lian') ? go('lian', 176, 160, 'R') : go('player', 176, 160, 'R')]], ['emote', ['lian', 'player'], '?', 1.6]], 'with'],
      [/撥開落葉和泥土/, [fx({ sheet: 0, jar: 'shut' }), go('player', 206, 158, 'L')], 'with'],
      [/老婆婆扶著樹幹蹲下來/, [['call', () => [['seq', go('o:桂花樹下的老婆婆', av('lian') ? 206 : 172, 164, 'L'), ['kneel', 'o:桂花樹下的老婆婆']]]], go('player', 228, 160, 'L')], 'with'],
      [/罈子一打開/, [fx({ jar: 'open' })], 'with'],
      [/好。那我得先去借碗/, [['stand', 'o:桂花樹下的老婆婆']]],
      [/都帶回去。/, [['give', 'o:桂花樹下的老婆婆', 'player', 'bundle']]]]),
    E(/一條小船翻在岸邊，幾百顆柚子浮在水上/, 'mk_dock', 540, {}, () => { F().mark('pom'); return cast([['o:賣柚子的大叔', 200, 156, 'L'], ['player', 124, 164, 'R'], ['lian', 104, 160, 'R'], ['qiushui', 86, 168, 'R'], ['aniu', 146, 172, 'R'], ['o:抱著柚子的人', 66, 158, 'R'], ['o:看熱鬧的大叔', 232, 164, 'L'], ['o:看熱鬧的大嬸', 250, 170, 'L']]); }, [
      [/我的柚子/, [['tremble', 'o:賣柚子的大叔', 1.4], ['emote', 'o:賣柚子的大叔', '淚', 2]]],
      [/也有人抱起兩顆，轉身就走/, [['seq', ['item', 'o:抱著柚子的人', 'fruit', 3], go('o:抱著柚子的人', 30, 164, 'L')]], 'with'],
      [/反正漂走也是漂走/, [['droop', 'o:賣柚子的大叔', 2.4]]],
      [/抱著柚子要走的那/, [go('o:抱著柚子的人', 84, 156, 'R')], 'with'],
      [/接一個跳進了水裡/, [mark('pick'), snd('splash'), go('o:看熱鬧的大叔', 140, 148, 'L', { run: true }), go('o:看熱鬧的大嬸', 160, 150, 'L', { run: true }), go('player', 118, 148, 'R', { run: true })], 'with'],
      [/^網子給我！|^船借我！/, [['call', () => [go(av('qiushui') ? 'qiushui' : 'player', 70, 148, 'L', { run: true })]]]],
      [/小船划到下游，漁網橫著一拉/, [mark('net'), ['wait', 1.6]], 'with'],
      [/一個個捲起褲管下了水/, [mark('pick'), snd('splash'), go('o:看熱鬧的大叔', 140, 148, 'L', { run: true }), go('o:看熱鬧的大嬸', 160, 150, 'L', { run: true }), go('o:抱著柚子的人', 90, 152, 'R')], 'with'],
      [/俺一次可以抱六顆/, [['item', 'aniu', 'fruit', 2.4], ['jump', 'aniu']]],
      [/柚子在碼頭上堆成了一座小山/, [['call', () => { F().fx.pick = performance.now() / 1000 - 14; }], go('o:賣柚子的大叔', 160, 158, 'R'), go('player', 134, 164, 'R'), go('lian', 114, 160, 'R'), go('aniu', 98, 172, 'R'), go('o:看熱鬧的大叔', 262, 160, 'L'), go('o:看熱鬧的大嬸', 276, 168, 'L')], 'with'],
      [/都撞傷了，賣不出去了/, [['droop', 'o:賣柚子的大叔', 2]]],
      [/那座小山就矮了一大截/, [mark('sell'), ['crowd', 5], go('o:抱著柚子的人', 186, 164, 'R')], 'with'],
      [/你會不會做月餅/, [['in', 'o:老師傅', { x: 112, y: 168 }, { from: 'L', face: 'R' }], ['face', 'player', 'L']]],
      [/我媳婦叫我順路帶來賣的/, [['face', 'player', 'R'], ['face', 'o:賣柚子的大叔', 'L'], ['give', 'o:賣柚子的大叔', 'player', 'bundle']]]]),
    // ---------- 中秋夜 ----------
    E(/走到鎮口的三孔橋上/, 'arch_bridge', 1260, { lamp: 'one', who: 'player' }, () => cast([['player', 160, 124, 'R'], ...moonAt([[138, 124, 'R'], [184, 124, 'L'], [114, 124, 'R'], [208, 124, 'L'], [90, 124, 'R']])]), [
      ...Object.keys(COMPANIONS).filter((id) => id !== 'player').map((id) => ['@' + id, [['call', () => [['nod', id]]]]]),
      [/了，一起轉過頭來看你/, [['call', () => [['face', Fest196.moonCast(), 'player']]]], 'with'],
      [/笑聲順著溪水傳得好遠/, [['call', () => [['jump', Fest196.moonCast(), { gap: 0.15 }]]]], 'with'],
      [/好幾個人同時低下頭/, [['call', () => [['droop', Fest196.moonCast().slice(0, 3), 2.4]]]], 'with'],
      [/走過了三座橋/, [['call', () => [['face', ['player', ...Fest196.moonCast()], 'R'], ...['player', ...Fest196.moonCast()].map((id) => ['go', id, ['near', id, 60, 0], { slow: true }])]]], 'with']]),
    E(/把桌子搬到後院，擺在老桃樹下面/, 'rest', 1260, {}, () => cast([['p:feast', 250, 140], ['player', 230, 157, 'R'], ...moonAt([[198, 138, 'R'], [303, 140, 'L'], [226, 121, 'R'], [262, 121, 'L'], [206, 154, 'R']])]), [
      ...Object.keys(COMPANIONS).filter((id) => id !== 'player').map((id) => ['@' + id, [['call', () => [['item', id, 'bowl', 2.4]]]]]),
      [/只有你還空著手/, [['call', () => [['face', Fest196.moonCast(), 'player']]], ['emote', 'player', '汗', 2]], 'with'],
      [/你煮了一大碗陽春麵|煮成了一鍋/, [['seq', go('player', 180, 154, 'L'), ['wait', 0.3], ['item', 'player', 'bowl', 3], go('player', 230, 157, 'R')]], 'with'],
      [/沒多久，?鍋子就見底了|有人吃完了，?把碗遞過來/, [['call', () => [['nod', Fest196.moonCast(), { gap: 0.2 }]]]], 'with']]),
    E(/渡口的船全停了，幾|渡口的船全停了，趕|別的客人都走了，大/, 'f1', 1200, {}, () => cast([['o:趕路的貨郎', 116, 152, 'R'], ['o:一條腿不方便的老兵', 210, 152, 'L'], ['o:抱著孩子的婦人', 230, 160, 'L'], ['player', 146, 164, 'R'], ...moonAt([[130, 138, 'R'], [182, 137, 'L'], [156, 135, 'R'], [128, 173, 'R'], [184, 173, 'L']])]), [
      [/我們村子的燈都看得到了/, [['droop', 'o:趕路的貨郎', 2]]],
      [/現在一定還站在風裡等/, [['droop', 'o:抱著孩子的婦人', 2]]],
      [/兩張桌子併成了一張/, [['show', 'p:feast', { x: 156, y: 158 }], go('player', 156, 170, 'R'), go('o:趕路的貨郎', 106, 154, 'R'), go('o:一條腿不方便的老兵', 210, 152, 'L'), go('o:抱著孩子的婦人', 214, 164, 'L')], 'with'],
      [/站在渡口，看得到對岸的燈/, [['face', 'player', 'o:趕路的貨郎']]],
      [/頂著風走到碼頭/, [['call', () => [scene('mk_dock', [['player', 160, 160, 'R'], ['o:趕路的貨郎', 184, 156, 'R'], ['o:一條腿不方便的老兵', 206, 160, 'R'], ['o:抱著孩子的婦人', 136, 156, 'R'], ...moonAt([[112, 162, 'R'], [230, 164, 'L'], [90, 158, 'R'], [250, 158, 'L'], [70, 166, 'R']])], [], 1230), fx({ lamp: 'hold' })]]], 'with'],
      [/所有的燈籠一起舉高/, [fx({ lamp: 'up' }), mark('lampT'), ['wait', 4.6], fx({ lamp: 'hold' })], 'with'],
      [/婦人抱著孩子站到最前面/, [go('o:抱著孩子的婦人', 160, 146, 'R'), fx({ lamp: 'one', who: 'o:抱著孩子的婦人' }), ['wait', 4]], 'with'],
      [/河的那一頭亮起了一點光/, [mark('far'), ['wait', 1.6]], 'with'],
      [/^是他！他看到了/, [['jump', 'o:抱著孩子的婦人']]],
      [/旁邊又亮起了第二盞、第三盞/, [['call', () => { F().fx.far = performance.now() / 1000 - 6; }], fx({ lamp: 'wave' }), ['wait', 2]], 'with'],
      [/跟對岸你晃一下/, [fx({ lamp: 'wave' }), ['wait', 1]], 'with'],
      [/那一桌菜重新熱過/, [['call', () => [scene('f1', [['p:feast', 156, 158], ['player', 156, 170, 'R'], ['o:趕路的貨郎', 106, 154, 'R'], ['o:一條腿不方便的老兵', 210, 152, 'L'], ['o:抱著孩子的婦人', 214, 164, 'L'], ...moonAt([[130, 138, 'R'], [182, 137, 'L'], [156, 135, 'R'], [128, 173, 'R'], [184, 173, 'L']])]), fx({ lamp: 0 })]]], 'with']]),
    // ---------- 重陽 ----------
    E(/看見一個挑夫坐在地上/, 'glade', 540, {}, () => { const c = porter(); return cast([['o:挑糕的挑夫', 136, 164, 'L', 'floor'], ['p:load', 176, 158], ['player', 92, 164, 'R'], ['baizhi', 72, 160, 'R'], [c, 52, 168, 'R']]); }, [
      [/看見一個挑夫坐在地上/, [['emote', 'o:挑糕的挑夫', '汗', 2], ['emote', 'player', '!', 1.6]], 'with'],
      [/別動，我看看/, [['seq', go('baizhi', 118, 168, 'R'), ['kneel', 'baizhi']]]],
      [/你把扁擔放上肩膀/, [['seq', go('player', 176, 160, 'R'), ['hide', 'p:load'], fx({ carry: 1 }), ['tremble', 'player', 1.2], go('player', 236, 158, 'R', { slow: true })]], 'with'],
      [/俺以前抬鏢箱|走到下午也走不到/, [['call', () => (porter() ? [go(porter(), 158, 158, 'R')] : [])]]],
      [/登高的人一個接一個從旁邊走過去/, [['in', 'o:登高的年輕人', { x: 184, y: 172 }, { from: 'L', face: 'R', run: true }], ['in', 'o:登高的大嬸', { x: 164, y: 174 }, { from: 'L', face: 'R', run: true, d: 0.6 }], ['in', 'o:登高的小孩', { x: 146, y: 176 }, { from: 'L', face: 'R', run: true, d: 1 }]], 'with'],
      [/這些花糕要送到青崖觀/, [['face', 'player', 'L']]],
      [/這還不簡單？我拿兩包/, [['seq', near('o:登高的年輕人', 'player', -36, 6, 'R'), ['give', 'player', 'o:登高的年輕人', 'bundle']]]],
      [/兩個籮筐眼看著就空了/, [['seq', near('o:登高的大嬸', 'player', -30, 14, 'R'), ['give', 'player', 'o:登高的大嬸', 'bundle'], near('o:登高的小孩', 'player', -12, 17, 'R'), ['give', 'player', 'o:登高的小孩', 'bundle'], fx({ carry: 'empty' })]], 'with'],
      [/你咬著牙又走了一段/, [['seq', go('player', 252, 158, 'R', { slow: true }), ['tremble', 'player', 1], near('o:登高的年輕人', 'player', -36, 6, 'R'), ['give', 'player', 'o:登高的年輕人', 'bundle']]], 'with'],
      [/後面的人也跟著拿/, [['seq', near('o:登高的大嬸', 'player', -30, 14, 'R'), ['give', 'player', 'o:登高的大嬸', 'bundle'], fx({ carry: 'empty' })]], 'with'],
      [/把挑夫也背了起來/, [['stand', ['o:挑糕的挑夫', 'baizhi']], ['seq', go('o:登高的年輕人', 152, 166, 'L'), ['kneel', 'o:登高的年輕人'], ['wait', 0.4], ['stand', 'o:登高的年輕人']]], 'with'],
      [/青崖觀的院子裡坐滿了老人家/, [['call', () => [scene('qingya', [['player', 176, 162, 'R'], ['o:挑糕的挑夫', 154, 168, 'R', 'sitOwn'], ['baizhi', 134, 164, 'R'], [porter(), 112, 170, 'R'], ['o:登高的年輕人', 196, 172, 'L'], ['o:老道士', 256, 146, 'L'], ['o:吃花糕的老伯', 40, 162, 'R', 'sitOwn'], ['o:吃花糕的老婆婆', 62, 168, 'R', 'sitOwn'], ['o:鬍子很長的老伯', 84, 162, 'R', 'sitOwn']], [fx({ carry: 0 }), go('o:老道士', 208, 158, 'L')])]]], 'with'],
      [/怎麼是一百個人送上來的/, [['emote', 'o:老道士', '!', 1.6]]],
      [/老道士笑著走進丹房/, [['seq', go('o:老道士', 256, 146, 'L'), ['wait', 0.5], near('o:老道士', 'player', 24, 0, 'L')]], 'with'],
      [/今年他說，?該給你/, [['give', 'o:老道士', 'player', 'herb']]],
      [/挑夫坐在籮筐裡/, [scene('glade', [['p:empty', 168, 162], ['o:挑糕的挑夫', 155, 156, 'L'], ['o:登高的小孩', 181, 156, 'L'], ['player', 128, 164, 'L'], ['o:登高的年輕人', 206, 162, 'L'], ['baizhi', 104, 160, 'L']])], 'with']]),
    E(/鎮上借了客棧的大堂，請老人家吃花糕/, 'f1', 420, {}, () => cast([['o:張老爹', 128, 150, 'L'], ['o:李老爹', 184, 150, 'R'], ['o:大娘', 216, 160, 'L'], ['player', 158, 166, 'R']]).concat([['guests', 7]]), [
      [/兩個人背對著背/, [['emote', 'o:張老爹', '怒', 2]], 'with'],
      [/他們兩個啊/, [near('o:大娘', 'player', 18, 2, 'L')]],
      [/我聽得見！本來就是他藏的/, [['face', 'o:張老爹', 'R'], ['jump', 'o:張老爹']]],
      [/李老爹低著頭喝茶/, [['face', 'o:張老爹', 'L'], ['item', 'o:李老爹', 'cup', 2.4]], 'with'],
      [/你把棋盤放好就走開了/, [['seq', ['show', 'p:chess', { x: 156, y: 154 }], go('player', 156, 172, 'R')], ['seq', ['wait', 1.2], go('o:張老爹', 134, 154, 'R'), go('o:李老爹', 178, 154, 'L')]], 'with'],
      [/我閉著眼睛都擺得出來/, [['show', 'p:chess', { x: 156, y: 154 }], go('o:張老爹', 134, 154, 'R'), go('player', 156, 172, 'R')]],
      [/把剩下的全補上/, [go('o:李老爹', 178, 154, 'L')], 'with'],
      [/就差這隻馬/, [['emote', 'o:張老爹', '怒', 1.6]]],
      [/李老爹把手伸進懷裡/, [['seq', ['droop', 'o:李老爹', 1.6], ['item', 'o:李老爹', 'token', 2.6]]], 'with'],
      [/真的在你這裡/, [['jump', 'o:張老爹'], ['emote', 'o:張老爹', '!', 1.6]]],
      [/一不好意思，就三十年了/, [['droop', 'o:李老爹', 2.6]]],
      [/鬍子抖了好幾下/, [['tremble', 'o:張老爹', 1.4]], 'with'],
      [/兩個老頭子你瞪我|那個你抬起頭來看到了你/, [['jump', ['o:張老爹', 'o:李老爹'], { gap: 0.2 }]], 'with'],
      [/花糕蒸好了，大家趁熱吃/, [['jump', 'o:大娘']]],
      [/青崖觀的老道士每年重陽都下山/, [['in', 'o:老道士', { x: 98, y: 172 }, { from: 'L', face: 'R' }], go('player', 118, 170, 'L')], 'with'],
      [/這顆悟道丹，本來/, [['give', 'o:老道士', 'player', 'herb']]]]),
    E(/剛走到青崖觀/, 'bell_fog', 420, { thin: 0 }, () => cast([['o:老道士', 232, 160, 'L'], ['player', 176, 164, 'R'], ['zhongwan', 152, 160, 'R']]), [
      [/^糟了。今天上山的人|今天上山的有兩百多個/, [['emote', 'o:老道士', '汗', 2]]],
      [/你們抬來一根木頭/, [['seq', go('player', 158, 152, 'R', { run: true }), fx({ log: 1, thin: 1 })], go('o:老道士', 200, 162, 'L')], 'with'],
      [/不要一直敲。聲音會糊成一團/, [go('zhongwan', 136, 158, 'R')]],
      [/你敲一下，等餘音散盡/, [['seq', mark('ring'), snd('bell'), ['wait', 2.4]]], 'with'],
      [/你一下接一下地敲/, [['seq', mark('ring'), snd('bell'), ['wait', 0.9], mark('ring'), snd('bell'), ['wait', 0.9], mark('ring'), snd('bell'), ['wait', 0.6]]], 'with'],
      [/等一等！先停一下/, [['jump', 'o:老道士']]],
      [/把一對祖孫拉了上來/, [['show', 'o:掉了鞋子的小孩', { x: 112, y: 170 }], ['show', 'o:爬上來的爺爺', { x: 98, y: 168 }], ['face', ['o:掉了鞋子的小孩', 'o:爬上來的爺爺'], 'R']], 'with'],
      [/鐘聲一下一下地傳出去/, [go('o:掉了鞋子的小孩', 286, 170, 'L'), go('o:爬上來的爺爺', 300, 166, 'L'), go('zhongwan', 262, 172, 'L'), ['seq', mark('ring'), snd('bell'), mark('line'), ['wait', 2.6], mark('ring'), snd('bell')]], 'with'],
      [/老道士站在門口，一個一個地數/, [['seq', ['nod', 'o:老道士'], ['nod', 'o:老道士'], ['nod', 'o:老道士']]], 'with'],
      [/起霧以前，他還在/, [['show', 'o:登高的年輕人', { x: 174, y: 172 }], ['face', 'o:登高的年輕人', 'R']], 'pre'],
      [/從山頂那條路走了下來/, [go('player', 214, 168, 'R'), ['in', 'o:老伯', { x: 244, y: 166 }, { from: 'R', face: 'L', slow: true }]], 'with'],
      [/我們老四教我的/, [['face', 'player', 'R']]],
      [/往後早晚都敲/, [['seq', near('o:老道士', 'player', -20, 0, 'R'), ['face', 'player', 'L'], ['give', 'o:老道士', 'player', 'herb']]]],
      [/太陽一出來，?霧就散了/, [mark('clear'), ['wait', 2.4]], 'with']]),
    // ---------- 臘八 ----------
    E(/青崖觀的小道童卻蹲在旁邊/, 'laba_shed', 450, { spill: 1, white: 1 }, () => cast([['o:小道童', 226, 160, 'L', 'kneel'], ['o:老婦人', 148, 160, 'R'], ['o:婦人', 130, 164, 'R'], ['o:書生', 112, 160, 'R'], ['o:賣豬肉的大叔', 92, 164, 'R'], ['player', 118, 174, 'R'], ['lian', 100, 172, 'R'], ['huiming', 292, 172, 'L']]), [
      [/^都是我不好|天忽然亮起來/, [['emote', 'o:小道童', '淚', 2.4]]],
      [/往鍋裡撒了一把紅豆/, [['seq', go('o:老婦人', 202, 156, 'R'), ['item', 'o:老婦人', 'fruit', 1.6]]], 'with'],
      [/後面的人聽了，轉身就往家裡跑/, [['seq', ['go', ['o:婦人', 'o:書生', 'o:賣豬肉的大叔'], [{ x: 30, y: 164 }, { x: 16, y: 160 }, { x: 4, y: 166 }], { run: true, gap: 0.1 }], ['wait', 0.4], ['go', ['o:婦人', 'o:書生', 'o:賣豬肉的大叔'], [{ x: 252, y: 158 }, { x: 266, y: 165 }, { x: 246, y: 170 }], { run: true, gap: 0.2, face: 'L' }]], ['stand', 'o:小道童']], 'with'],
      [/^花生，自己種的/, [['item', 'o:婦人', 'bundle', 2]]], [/我家只有幾顆桂圓/, [['item', 'o:書生', 'fruit', 2]]], [/我總不能放豬肉吧/, [['item', 'o:賣豬肉的大叔', 'bundle', 2]]],
      [/抱來了廚房裡最好的一包蓮子/, [['call', () => { const w = av('lian') ? 'lian' : 'player'; return [['seq', ['go', w, { x: 90, y: 172 }, { run: true }], ['go', w, { x: 206, y: 168 }, { run: true, face: 'R' }], ['item', w, 'bundle', 2.4]]]; }]], 'with'],
      [/鍋裡的粥從白的熬成紅的/, [mark('pot'), ['wait', 2.4]], 'with'],
      [/那……我沒有做錯事嗎|我沒有闖禍嗎/, [['droop', 'o:小道童', 2]]],
      [/^禍是闖了/, [go('player', 224, 170, 'R')]],
      [/^找到了！這顆蓮子/, [['jump', 'player'], ['emote', 'player', '♪', 1.6]]], [/你看了很久，等到粥都涼了/, [['droop', 'player', 2.6]]],
      [/人人都低著頭/, [['item', ['o:老婦人', 'o:婦人', 'o:書生', 'o:賣豬肉的大叔', 'lian'], 'bowl', 3], ['droop', ['o:老婦人', 'o:婦人', 'o:書生', 'o:賣豬肉的大叔'], 2.6]], 'with'],
      [/這是師父寫的方子，給你們/, [['give', 'o:小道童', 'player', 'paper']]],
      [/今年在外頭辛苦的人要多送一份。這是悟道丹|還有這個，悟道丹/, [['give', 'o:小道童', 'player', 'herb']]],
      [/小道童把那個空缸洗乾淨/, [['seq', go('o:小道童', 156, 166, 'L'), fx({ spill: 0 }), ['show', 'p:vat', { x: 136, y: 160 }], ['jump', 'o:小道童']]], 'with']]),
    E(/你去村口的粥棚領了一鍋熱粥/, 'front', 450, { wx: 'snow' }, () => [...cast([['o:老更夫', 188, 146, 'L', 'sitLow'], ['player', 112, 158, 'R'], ['zhongwan', 90, 154, 'R'], ['lian', 160, 138, 'L']]), ['emote', 'o:老更夫', 'zz', 6]], [
      [/是鎮上的老更夫。他抱著梆子/, [go('player', 156, 154, 'R'), go('zhongwan', 134, 156, 'R'), ['emote', 'o:老更夫', 'zz', 5]], 'with'],
      [/你才碰到他的肩膀/, [['seq', go('player', 172, 150, 'R'), ['stand', 'o:老更夫'], ['jump', 'o:老更夫'], ['emote', 'o:老更夫', '!', 1.6]]], 'with'],
      [/您別敲了/, [['give', 'player', 'o:老更夫', 'bowl']]],
      [/你把粥放在他手邊/, [['seq', go('player', 164, 150, 'R'), ['show', 'p:bowl', { x: 174, y: 152 }], ['show', 'p:umb', { x: 190, y: 148 }], ['wait', 0.8], ['stand', 'o:老更夫'], ['jump', 'o:老更夫']]], 'with'],
      [/這碗粥是誰的/, [['emote', 'o:老更夫', '?', 1.8]]],
      [/老更夫捧著粥喝了兩口/, [['hide', 'p:bowl'], ['item', 'o:老更夫', 'bowl', 3], ['tremble', 'o:老更夫', 1.4]], 'with'],
      [/一個小女孩從巷子裡跑過來/, [['in', 'o:端著粥的小女孩', { x: 214, y: 152 }, { from: 'R', face: 'L', run: true }], ['face', 'o:老更夫', 'R']], 'with'],
      [/我全部都有數到/, [['jump', 'o:端著粥的小女孩'], ['give', 'o:端著粥的小女孩', 'o:老更夫', 'bowl']]],
      [/老更夫面前擺了七碗粥/, [['in', 'o:送粥的大嬸', { x: 238, y: 160 }, { from: 'R', face: 'L' }], ['in', 'o:送粥的大叔', { x: 122, y: 166 }, { from: 'L', face: 'R' }], ['show', 'p:bowls', { x: 188, y: 158 }], ['droop', 'o:老更夫', 2.6]], 'with'],
      [/小道童也跑來了/, [['in', 'o:小道童', { x: 142, y: 160 }, { from: 'L', face: 'R', run: true }]], 'with'],
      [/我一個敲梆子的/, [['face', 'o:老更夫', 'L'], ['give', 'o:老更夫', 'player', 'herb']]],
      [/粥的方子也給你/, [['face', 'player', 'L'], ['give', 'o:小道童', 'player', 'paper']]],
      // v242：抉擇以後的收尾，換到大堂裡坐著喝
      [/大堂裡又坐滿了人|坐在大堂裡喝粥|大堂裡靜得只剩下/, [['seq', ['scene', 'f1', { 'o:老更夫': ['seat', 0], player: ['seatR', 0] }, 480], ['item', ['o:老更夫', 'player'], 'bowl', 6]]], 'pre'],
      [/塞給他，要他以後晚上都帶著/, [['give', 'player', 'o:老更夫', 'bundle']]], [/已經被雪蓋得看不見了/, [['droop', 'player', 3]]]]),
    E(/好多人都多盛了一碗/, 'laba_shed', 450, { wx: 'snow' }, () => cast([['o:小道童', 220, 158, 'L'], ['o:老婦人', 156, 162, 'L'], ['o:端粥回家的大叔', 120, 160, 'L'], ['o:端粥回家的少年', 92, 164, 'L'], ['player', 184, 168, 'L']]), [
      [/一步一步往家裡走/, [['item', ['o:老婦人', 'o:端粥回家的大叔', 'o:端粥回家的少年'], 'bowl', 4], ['out', ['o:端粥回家的少年', 'o:端粥回家的大叔'], { to: 'L', gap: 0.3 }]], 'with'],
      [/擺門口的/, [['face', 'o:老婦人', 'R'], ['item', 'o:老婦人', 'bowl', 3]]],
      [/那我也要一碗/, [['face', 'player', 'R']]],
      [/這碗我給你盛得滿滿的/, [['give', 'o:小道童', 'player', 'bowl']]],
      [/師父寫的方子也給你們/, [['give', 'o:小道童', 'player', 'paper']]],
      [/你把粥放在客棧門口的台階上/, [scene('front', [['player', 160, 150, 'R']], [['show', 'p:bowl', { x: 180, y: 146 }], ['droop', 'player', 2]])], 'with'],
      [/門口站了一個陌生人/, [go('player', 156, 138, 'R'), ['in', 'o:趕路的貨郎', { x: 212, y: 154 }, { from: 'R', face: 'L' }]], 'with'],
      [/我路過，聞著味道就走不動了/, [['droop', 'o:趕路的貨郎', 2]]],
      [/貨郎捧起碗，喝一口/, [['seq', go('o:趕路的貨郎', 192, 150, 'L'), ['hide', 'p:bowl'], ['item', 'o:趕路的貨郎', 'bowl', 3], ['wait', 1.4], ['show', 'p:bowl', { x: 180, y: 146 }]]], 'with'],
      [/貨郎連連擺手/, [['seq', ['headshake', 'o:趕路的貨郎'], go('player', 176, 148, 'R'), ['hide', 'p:bowl'], go('o:趕路的貨郎', 196, 150, 'L'), ['give', 'player', 'o:趕路的貨郎', 'bowl'], ['show', 'p:bowl', { x: 180, y: 144 }]]], 'with'],
      [/一定也在門口放了一碗/, [['droop', 'o:趕路的貨郎', 2.4]]],
      [/從箱子底下翻出一個小木盒/, [['seq', go('o:趕路的貨郎', 226, 156, 'R'), ['wait', 0.3], go('o:趕路的貨郎', 194, 150, 'L'), ['give', 'o:趕路的貨郎', 'player', 'bundle']], go('player', 170, 150, 'R')], 'with'],
      [/我本來今年都不打算回家的/, [['bow', 'o:趕路的貨郎']]],
      [/雪地上多了一排腳印/, [['out', 'o:趕路的貨郎', { to: 'R', run: true }], go('player', 166, 148, 'R')], 'with']]),
  ];
  Play140.S.unshift(...PLAY197);
  Play140.H = { cast, iff, go, near, from, fx, mark, snd, scene, porter, E };   // 給下面 v198stage 用的寫法
  // v236：出遊（ui-08）和七夕（ui-07）多用的寫法
  //   flow([動作…])：同一個人的動作照順序做，不同的人同時做；最外層的 ['wait', 秒] 是大家都做完、停一下，才往下做
  //   set、off：這個場景的記號（Stage140.mark，背景和道具照著變）；leap 跳過去、spin 翻跟斗、scoot 坐著往旁邊挪；ent(誰) 是場上的那個人
  const BLK = { go: 1, seq: 1, stand: 1, kneel: 1, in: 1, out: 1 }, whoOf = (a) => (a[0] === 'seq' ? a.slice(1).map(whoOf).find(Boolean) || '' : typeof a[1] === 'string' && a[0] !== 'flash' ? a[1] : '');
  // 剛走到的那一格還算在走路，馬上背過身會被當成又走動而轉回來，所以中間停一下
  const settle = (a) => { if (a[0] !== 'seq') return a; const o = ['seq']; for (const x of a.slice(1).map(settle)) { if (x[0] === 'back' && x[2] !== false && o.length > 1 && o[o.length - 1][0] === 'go') o.push(['wait', 0.08]); o.push(x); } return o; };
  const flow = (list) => {
    const out = []; let L = new Map(), last = '', blk = false, n = 0;
    const push = () => { if (L.size) { const A = [...L.values()].map((l) => settle(l.length > 1 ? ['seq', ...l] : l[0])); out.push(['call', () => A]); } L = new Map(); last = ''; blk = false; };
    for (const a of list) {
      if (a[0] === 'wait') { push(); out.push(a); continue; }
      for (const x of a[0] !== 'seq' && Array.isArray(a[1]) ? a[1].map((w) => [a[0], w, ...a.slice(2)]) : [a]) {
        const w = whoOf(x), k = w || (last && blk ? last : '~' + n++);
        if (!L.has(k)) L.set(k, []); L.get(k).push(x); if (w) { last = w; blk = !!BLK[x[0]]; }
      }
    }
    push(); return [['seq', ...out]];
  };
  const act = (a, sec) => ['seq', ['call', () => [a]], ['wait', sec]];
  Object.assign(Play140.H, {
    flow, ent: (id) => Stage140.S.ents.find((e) => e.id === id && !e.gone),
    set: (...ks) => ['call', () => { Stage140.mark(...ks); return []; }], off: (...ks) => ['call', () => { Stage140.unmark(...ks); return []; }],
    leap: (id, x, y, h = 14, d = 0.45) => act(['leap', id, { x, y }, h, d], d + 0.05), scoot: (id, dx, sec = 0.7) => act(['scoot', id, dx, sec], sec),
    spin: (id, x, y, h = 24, d = 0.62) => ['seq', ['call', () => [['spin', id, { x, y }, h, d]]], snd('hop_light', 0.7), ['wait', d + 0.04], snd('land_soft', 0.5), ['wait', 0.1]],
  });
})();

// ===== [v198stage] 全劇情精查以後補的走位 =====
// 用途：2026-12-24 使用者要求「全劇情演出、台詞、動作、背景、特效精查」。上面自動規則演錯、或站著不動講完的，補在這裡；比上面的 PLAY140 先找到
//   寫法跟 PLAY140、PLAY197 一樣（tag 或 when；first: true 是只照開頭的台詞找，比標籤先找）
(function () {
  const { cast, iff, go, near, from, fx, mark, snd, scene, porter, E, flow } = Play140.H;
  const PLAY198 = [
    // ---------- 主線、最終劇情、年底結局 ----------
    // 主線：雲來舊事、仙魔之約、天門、最終主線、林家沉冤、古墓、青丘，加上年底的結局
    ...(() => {
      const S = () => Stage140.S;
      // 大堂的桌子（位置跟著客棧等級）：W 最西邊、E 最東邊、N 靠窗的第一張；坐在左邊（0）或右邊（1）的椅子上，面向桌子
      const tab = (k) => { const L = Table35.list(G.innLevel).filter((t) => t.x < SCENE.F2); return L.slice().sort(k === 'N' ? (a, b) => a.y - b.y || a.x - b.x : k === 'W' ? (a, b) => a.x - b.x || b.y - a.y : (a, b) => b.x - a.x || b.y - a.y)[0]; };
      const at = (k, i) => { const q = Sim.seatPos(tab(k), i); return { x: Math.round(q.x), y: Math.round(q.y) }; };
      const sit = (id, k, i, o) => ['call', () => [['seq', ['go', id, at(k, i), Object.assign({ face: i ? 'L' : 'R' }, o || {})], ['sit', id]]]];   // v214：走到了就坐下
      const sitNow = (id, k, i) => ['call', () => [['put', id, at(k, i)], ['face', id, i ? 'L' : 'R'], ['sit', id]]];   // 直接坐好（圖蓋著的時候用）
      const sit2 = (a, b, k) => ['call', () => [['seq', ['go', a, at(k, 0), { face: 'R' }], ['sit', a]], ['seq', ['wait', 0.5], ['go', b, at(k, 1), { face: 'L' }], ['sit', b]]]];   // 兩個人一起走過去，隔著桌子坐
      const onTab = (p, k, dx) => ['call', () => { const t = tab(k); return [['put', p, { x: t.x + (dx || 0), y: t.y + 1 }]]; }];
      // 站在門口、窗邊，或正在練劍的夥伴先挪開，不要跟來的客人疊在一起
      const clear = (...ids) => ['call', () => S().ents.filter((e) => e.id && !e.gone && e.x < 244 && !ids.includes(e.id) && !/^([op]:|v:|player)/.test(e.id) && (e.act === 'sword' || e.x < 70 && e.y > 138 || e.y < 66 && e.x > 90)).map((e, i) => ['put', e.id, ['R2', 'counterEnd', 'R3', 'window2'][i % 4]])];
      // 夜裡上門的主線客人：先站在門口，少掌櫃走過去
      const door = (id) => () => [clear(id), ['put', id, { x: 38, y: 160 }], ['face', id, 'R'], ['put', 'player', 'desk'], ['face', 'player', 'L']];
      const meet = (id) => [['seq', ['go', 'player', { x: 56, y: 158 }, { face: 'L' }], ['bow', 'player']]];
      const night = (tag, when, id, cue) => Object.assign(E(when, 'f1', undefined, {}, door(id), cue), { tag });
      return [
        // ---------- 開頭、信 ----------
        E(/推開客棧大門，門軸吱呀一聲/, 'f1', 420, {}, () => [['hide', 'player']], [
          [/推開客棧大門/, [['in', 'player', { x: 118, y: 156 }, { slow: true, face: 'R' }]], 'with'],
          [/錢袋還是沉甸甸的/, [['droop', 'player', 1.8], ['item', 'player', 'coin', 2.4]]],
          [/這一幕我是不是在哪裡見過/, [['seq', ['face', 'player', 'L'], ['wait', 0.5], ['face', 'player', 'R'], ['emote', 'player', '?', 2]]]]]),
        // v235：重陽過後，山頂那位老伯下山來坐坐。他坐左邊、少掌櫃坐右邊，阿蓮端花糕出來，其他人圍在桌子前面
        E(/外頭有人用拐杖敲了敲門檻/, 'f1', 1290, {}, () => [...cast([['player', 62, 156, 'L'], ['lian', 128, 150, 'L']]), ...Fest196.elderCast().flatMap((id, i) => [['put', id, [{ x: 196, y: 146 }, { x: 214, y: 160 }, { x: 178, y: 166 }][i]], ['face', id, 'L']]), ['put', 'o:老伯', { x: 34, y: 162 }], ['face', 'o:老伯', 'R'], ['item', 'o:老伯', 'bundle', 5]], [
          [/我就真的來了/, [['bow', 'o:老伯'], ['seq', ['wait', 0.6], ['bow', 'player']]]],
          [/現在就去蒸花糕/, [iff('lian', ['emote', 'lian', '!', 1.2])]],
          [/老伯挑了一張桌子坐下來/, [iff('lian', ['seq', ['go', 'lian', 'kdoor', { run: true }], ['fade', 'lian']]), sit('o:老伯', 'W', 0), ['seq', ['wait', 2.4], onTab('p:g1five', 'W'), ['wait', 1.4], ['emote', 'o:老伯', '…', 2]]], 'with'],
          [/正好借您的筷子用/, [sit('player', 'W', 1)]],
          [/花糕蒸好了/, [iff('lian', ['seq', ['show', 'lian', { x: 246, y: 164 }], ['item', 'lian', 'plate', 2.2], ['call', () => { const t = tab('W'); return [['go', 'lian', { x: t.x + 34, y: t.y + 14 }, { face: 'L' }]]; }]]),
            ['call', () => { const t = tab('W'); return Fest196.elderCast().map((id, i) => ['go', id, [{ x: t.x + 14, y: t.y + 22 }, { x: t.x - 8, y: t.y + 24 }, { x: t.x + 34, y: t.y + 24 }][i], { face: i === 1 ? 'R' : 'L' }]); }],
            ['seq', ['wait', 2.2], ['hide', 'p:g1five'], onTab('p:g1cake', 'W')]], 'with'],
          [/就是這個味道/, [['loop', 'o:老伯', 'e_pick191'], ['loop', 'player', 'e_pick191']], 'with'],
          [/一定會高興得到處跟人家講/, [['loop', 'o:老伯', null], ['loop', 'player', null], ['nod', 'o:老伯']]],
          [/那我就不用半夜爬起來蒸了/, [['emote', 'o:老伯', '♪', 2.4]]],
          [/拄著拐杖慢慢走回去了/, [['seq', ['stand', 'o:老伯'], ['out', 'o:老伯', { slow: true }]], ['seq', ['wait', 0.8], ['stand', 'player'], ['face', 'player', 'L'], ['bow', 'player']]], 'with']]),
        E(/你把那件奇物擺在櫃檯上/, 'f1', 1290, {}, () => cast([['player', 79, 154, 'R'], ['p:g1relic', 82, 174]]), [
          [/耳邊響起昨天的聲音/, [['droop', 'player', 2], ['put', 'p:g1ring', { x: 82, y: 164 }], ['wait', 1.4]]],
          [/帳本的最後一頁有一行字/, [['item', 'player', 'book', 4], ['emote', 'player', '?', 2, { d: 0.8 }]]]]),
        E(/一早開門，門縫裡夾著一封信/, 'f1', 410, {}, () => cast([['player', 79, 154, 'L']]), [
          [/門縫裡夾著一封信/, [['seq', ['go', 'player', { x: 44, y: 160 }, { face: 'L' }], ['droop', 'player', 0.6], ['item', 'player', 'paper', 3]]], 'with'],
          [/信上的字很工整/, [['go', 'player', { x: 120, y: 154 }, { face: 'R' }], ['item', 'player', 'paper', 4, { d: 1.8 }]]],
          [/寫什麼的作者/, [['emote', 'player', '?', 1.8]]],
          [/鎮上會寫字的就那幾個/, [go('lian', 142, 152, 'L')], 'pre'],
          [/該不會是哪個說書的/, [['item', 'player', 'paper', 1.6]]],
          [/把我寫得.{2,16}一點|可得把我寫得更好看/, [['face', 'player', 'L']]],
          [/知道得比我還清楚/, [['item', 'player', 'paper', 2.6], ['droop', 'player', 1.6]]]]),
        // 叔父的兩封信：腳夫送進門，少掌櫃拆開來看；看完走到窗邊
        ...[[/四月初一，叔父捎來了一封信/, [[/那是我家的客棧/, [['emote', 'player', '♪', 1.8]]], [/叔父一切安好，勿念/, [['go', 'player', 'window']]]]],
          [/八月初一，叔父又捎來一封信/, [[/二十年前的舊事/, [['emote', 'player', '…', 1.8]]], [/他會另外派個徒弟來|派個徒弟來。好好準備/, [['emote', 'player', '!', 1.4]]], [/信裡還是一個字都沒寫/, [['seq', ['go', 'player', 'window'], ['emote', 'player', '?', 2]]]]]]].map(([when, more]) =>
          E(when, 'f1', 420, {}, () => cast([['player', 79, 154, 'L']]), [
            [/捎來(了)?一封信|有人從港口帶來一封信/, [['in', 'o:送信的腳夫', { x: 44, y: 156 }, { face: 'R' }], ['seq', ['go', 'player', { x: 62, y: 146 }, { face: 'L' }], ['wait', 0.8], ['give', 'o:送信的腳夫', 'player', 'paper']]]],
            [1, [['out', 'o:送信的腳夫'], ['item', 'player', 'paper', 6]]], ...more])),
        E(/一隻白鴿落在窗台，腳上綁著一封信/, 'f1', 420, {}, () => cast([['player', 118, 154, 'L']]), [
          [/一隻白鴿落在窗台/, [['show', 'p:g1dove', { x: 108, y: 14 }], ['go', 'player', 'window', { face: 'L' }]], 'with'],
          [/我在山上一切都好/, [['item', 'player', 'paper', 6]]],
          [/跑堂練出來的嘛/, [['emote', 'player', '♪', 1.8]]],
          [/附上一張青嵐山的家常菜方子/, [['item', 'player', 'paper', 3], ['seq', go('lian', 132, 50, 'L'), ['give', 'player', 'lian', 'paper']]]],
          [/一個也沒再打破/, [['emote', 'player', '♪', 1.8]]],
          [/學會了「/, [['jump', 'lian'], ['fade', 'p:g1dove']]]]),
        // ---------- 雲來舊事 ----------
        // 正月初六擦匾額：把梯子靠上去、爬上去掀開一角、灰撲下來，阿蓮從門裡出來
        E(/要擦門楣上那塊/, 'front', 430, {}, () => cast([['player', 152, 146, 'R']]), [
          [/你搬來梯子/, [['seq', ['show', 'p:g1ladder', { x: 170, y: 121 }], ['go', 'player', { x: 176, y: 148 }], ['go', 'player', { x: 176, y: 122 }, { slow: true, face: 'L' }]]], 'with'],
          [/積灰撲了你一臉/, [['put', 'p:g1dust', { x: 170, y: 137 }], ['tremble', 'player', 0.8], ['emote', 'player', '汗', 2]]],
          [/用手指一筆一筆刻進木頭裡的/, [['emote', 'player', '!', 1.4]]],
          [/妳?你?在上面發什麼呆呀/, [['in', 'lian', { x: 200, y: 150 }, { from: 'door', face: 'L' }]], 'pre'],
          [/都不知道這件事/, [['headshake', 'lian']]],
          [/你把匾額掛回去/, [['seq', ['go', 'player', { x: 176, y: 146 }, { slow: true }], ['go', 'player', { x: 162, y: 150 }], ['quake', 0.4, 0.8], ['droop', 'player', 1.4], ['emote', 'player', '?', 1.8]]], 'with']]),
        // 匾額亮起來：客人走遠，少掌櫃轉身要關門
        Object.assign(E(/你把他們送到門口/, 'front', 1380, {}, () => cast([['o:晚走的客人', 134, 152, 'L'], ['o:背包袱的客人', 118, 158, 'L'], ['player', 160, 144, 'L']]), [
          [/最後一桌客人坐到/, [['out', ['o:背包袱的客人', 'o:晚走的客人'], { to: 'L', gap: 0.2 }], ['seq', ['bow', 'player'], ['wait', 0.6], ['go', 'player', { x: 160, y: 139 }]]], 'with'],
          // v237：聽見爹的聲音那幾句是圖（ml_ward）
          [/四個字正透著暖黃的光/, flow([['put', 'p:g1ward', { x: 160, y: 120 }], ['wait', 0.7], ['go', 'player', { x: 160, y: 148 }], ['back', 'player'], ['emote', 'player', '!', 1.6]]), 'with'],
          [/你伸手去摸，匾額是溫的/, flow([['back', 'player', false], ['go', 'player', { x: 160, y: 138 }], ['back', 'player'], ['glow', 'player', '#ffb060', 2.4]]), 'with'],
          [/有人說話，聲音很輕/, [['seq', ['put', 'p:g1ring', { x: 160, y: 98 }], ['wait', 0.8]]], 'with'],
          [/還有人站著吃/, [['back', 'player', false], ['nod', 'player']]],
          UNDER237(/^（這個聲音我明明沒有聽過/, [['put', 'player', { x: 160, y: 138 }], ['face', 'player', 'R'], ['back', 'player']]),
          [/再加上客人天天上門帶來的靈氣/, [['put', 'p:g1ring', { x: 160, y: 98 }]], 'with'],
          [/拿自己的一輩子去守這口井/, [['back', 'player', false], ['droop', 'player', 2.4]], 'with'],
          [/你的手還按在匾額上/, flow([['back', 'player'], ['fade', 'p:g1ward'], ['wait', 1.4], ['back', 'player', false], ['go', 'player', { x: 160, y: 147 }], ['face', 'player', 'R']]), 'with']]), { tag: 'sg_ward' }),
        // 對著燈看出夾層裡的信
        E(/你又拿起叔父八月初一寄來的那封厚信封/, 'f1', 1320, {}, () => [clear()].concat(cast([['player', 79, 154, 'R'], ['p:g1lamp', 88, 174]])), [
          [/對著燈火一照/, [['item', 'player', 'paper', 6], ['seq', ['wait', 1.4], ['emote', 'player', '!', 1.4]]]],
          [/你還不會走路/, [['item', 'player', 'paper', 5]]],
          [/^（襁褓裡的孩子/, [['droop', 'player', 2.4]]],
          [/那六根鎮脈釘/, [['emote', 'player', '…', 1.8]]],
          [/信裡只問你長高了沒有/, [['go', 'player', 'window', { face: 'L' }]]],
          [/我見到了/, [['emote', 'player', '!', 1.6]]],
          [/碑上的日子就是今年臘月初八/, [['item', 'player', 'paper', 5]]],
          [/墨跡被水暈開了一點/, [['item', 'player', 'paper', 5], ['droop', 'player', 2]]],
          [/這個字，?我從小到/, [['emote', 'player', '淚', 3.4]]]]),
        // ---------- 仙脈暴走 ----------
        E(/阿蓮舀了一瓢井水嚐了一口/, 'f1', 420, {}, () => cast([['lian', 286, 122, 'L'], ['player', 266, 128, 'R']]), [
          [/阿蓮舀了一瓢井水/, [['item', 'lian', 'bowl', 2.4], ['headshake', 'lian', { d: 1.2 }]]],
          [/青苗蹲在田邊/, [scene('farm', [['miao', 166, 150, 'L', 'kneel'], ['player', 140, 160, 'R']], [['seq', ['wait', 1.2], ['item', 'miao', 'herb', 3]]])], 'with'],
          [/我們腳底下有一條仙脈/, [['stand', 'miao'], ['emote', 'miao', '!', 1.6]]],
          [/現在它到處亂竄/, [['quake', 0.9, 1], ['emote', 'player', '!', 1.4, { d: 0.3 }]]],
          [/漏出去的靈氣還會把山裡的妖物/, [['go', 'player', { x: 146, y: 158 }, { face: 'R' }]]],
          [/手心也燙燙的/, [['glow', 'player', '#ffb060', 2.6]]],
          [/我還以為只是這幾天沒睡好/, [['emote', 'player', '!', 1.4]]],
          [/我身上怎麼會有那種東西/, [['droop', 'player', 2]]],
          [/我一個人下不去/, [['headshake', 'miao']]],
          [/我會多留意/, [['nod', 'player']]]]),
        E(/店裡的客人一坐下來/, 'f1', 750, {}, () => [['put', 'player', { x: 150, y: 154 }], ['face', 'player', 'L'], ['call', () => [['put', 'o:老礦工', at('W', 1)], ['face', 'o:老礦工', 'R'], ['sit', 'o:老礦工'], ['guests', 6]]]], [
          [/店裡的客人一坐下來/, [['call', () => { const q = at('W', 1); return [['go', 'player', { x: q.x + 26, y: q.y + 22 }, { face: 'L' }], go('miao', q.x + 44, q.y + 26, 'L')]; }]], 'with'],
          [/這個月漲了兩次/, [['item', 'o:老礦工', 'cup', 2.4]]],
          [/那個石頭堆成的大傢伙/, [['guests', '!', 1.6]]],
          [/礦坑底下怎麼會有石柱/, [['emote', 'player', '?', 1.6]]],
          [/誰敢湊近了看/, [['headshake', 'o:老礦工']]],
          [/應該就在那裡/, [['face', 'player', 'miao'], ['face', 'miao', 'player']]],
          [/掌心跟著燙起來/, [['glow', 'player', '#ff9050', 2.8], ['tremble', 'player', 1]]]]),
        E(/(熱熱的那個塞子|昨天壓回去的那根柱子)已經不漏了/, 'f1', 430, {}, () => cast([['player', 140, 152, 'R'], ['miao', 162, 148, 'L'], ['shenyan', 114, 146, 'R'], ['jiu', 186, 152, 'L'], ['qing', 116, 164, 'R'], ['yaoguang', 170, 168, 'L']]), [
          [/還有.{1,3}個地方在漏|還有五個地方在漏/, [['emote', 'miao', '…', 1.6]]],
          [/柱子背面刻了六個名字/, [['item', 'player', 'paper', 4]]],
          [/靈氣才不會到處亂跑/, [['nod', 'miao']]],
          [/越往裡走越冷/, [['face', 'player', 'L'], go('shenyan', 120, 148, 'R')], 'pre'],
          [/那片林子，?奴家熟得很/, [['face', 'player', 'R'], ['item', 'jiu', 'wine', 2]], 'pre'],
          [/附近的孤峰有一座劍冢/, [['face', 'player', 'L'], ['item', 'qing', 'blade', 2]], 'pre'],
          [/摘星就是雪頂峰後面/, [['face', 'player', 'R'], ['jump', 'yaoguang']], 'pre'],
          [/怎麼會鬆掉/, [['face', 'player', 'miao'], ['emote', 'player', '?', 1.6]]],
          [/都是那隻石魔啦/, [['emote', 'miao', '怒', 1.6]]],
          [/一根一根去把它插緊/, [['item', 'player', 'paper', 2], ['nod', 'player', { d: 0.8 }]]]]),
        // 第六根插緊的隔天早上：少掌櫃走下樓，青苗從後面跑進來
        ...(() => {
          const wake = () => [['put', 'player', { x: 22, y: 50 }], ['hide', 'miao']];
          const vein = [
          [/第六根鎮脈釘插緊的隔天/, [['go', 'player', { x: 122, y: 154 }, { face: 'R' }]], 'with'],
          [/你攤開手掌/, [['droop', 'player', 2.2]]],
          [/小河的聲音回來了/, [iff('miao', ['seq', ['show', 'miao', { x: 246, y: 164 }], ['go', 'miao', { x: 144, y: 152 }, { run: true, face: 'L' }], ['jump', 'miao']])], 'pre'],
          [/青苗拔起一棵，根是白的/, [scene('farm', [['miao', 166, 150, 'L', 'kneel'], ['player', 140, 160, 'R']], [['seq', ['wait', 1], ['item', 'miao', 'herb', 3]]])], 'with'],
          [/你身上那條靈脈也順回去了/, [['stand', 'miao'], ['glow', 'player', '#9fe8d8', 2.4]]],
          [/只是暫時穩住/, [['headshake', 'miao']]],
          [/今天的井水是甜的/, [iff('lian', ['in', 'lian', { x: 116, y: 156 }, { run: true, face: 'R' }], ['item', 'lian', 'bowl', 2.6])], 'pre'],
          [/】六根鎮脈釘都插緊了/, [iff('lian', ['out', 'lian', { run: true }])]]];
          // 臘月初八那天早上才補演這一段的（story-07 把它插在臘月初八前面）：前半段照這裡，後半段換到門前，接回臘月初八那一筆
          const fin = PLAY140.find((s) => s.tag === 'saga_finale');
          return [
            Object.assign({}, fin, { first: true, when: /第六根鎮脈釘插緊的隔天，你一早坐起身[\s\S]*門外已經站滿了人/, scene: 'f1', min: 390, start: [['call', () => { Fest197.set({}); return wake(); }]],
              cue: [...vein, [/^臘月初八。天還沒有亮/, [['call', () => { Fest197.set({ wx: 'sunny' }); return [['scene', 'front', {}, 320]]; }]], 'pre'], ...fin.cue] }),
            E(/第六根鎮脈釘插緊的隔天/, 'f1', 390, {}, wake, vein)];
        })(),
        // ---------- 仙魔之約 ----------
        E(/櫃檯上並排放著兩張帖子/, 'f1', 400, {}, () => cast([['p:g1cards', 82, 174], ['player', 79, 154, 'R'], ['lian', 116, 158, 'L'], ['mo', 104, 144, 'L']]), [
          [/沒有人看見是誰送來的/, [['emote', 'player', '?', 1.8]]],
          [/白色的那一張/, [['item', 'player', 'paper', 6]]],
          [/紅色的那一張/, [['item', 'player', 'paper', 6]]],
          [/在下讀了三遍/, [go('mo', 100, 144, 'L'), ['item', 'mo', 'paper', 3]]],
          [/要拆我們的地窖/, [['emote', 'lian', '汗', 2.4]]],
          [/守井的人怎麼想/, [['droop', 'player', 2.4]]],
          [/今天打烊以後/, [['face', 'player', 'L']]]]),
        // 白衣、紅衣兩位客人同時進門：互看、燭火矮下去、按劍、匾額響一聲、各坐一頭，最後走進雨裡
        E(/門口同時進來了兩位客人/, 'f1', 1170, { wx: 'rain' }, () => [clear(), ['put', 'player', { x: 116, y: 154 }], ['face', 'player', 'L'], ['guests', 3]], [
          [/門口同時進來了兩位客人/, [['in', ['wei0', 'yin0'], [{ x: 40, y: 146 }, { x: 56, y: 156 }], { gap: 0.15 }]], 'with'],
          [/左邊那位一身白衣/, [['face', ['wei0', 'yin0'], 'R']]],
          [/大堂裡的燭火，齊齊矮了一截/, [['face', 'wei0', 'yin0'], ['face', 'yin0', 'wei0'], ['flash', '#0a0814', 1.6], ['guests', '…', 1.8]]],
          [/居然也敢進桃溪/, [['emote', 'wei0', '怒', 1.6]]],
          [/白衣人的手按在了劍柄上/, [['item', 'wei0', 'blade', 4], ['item', 'yin0', 'pole', 4, { d: 0.25 }], ['guests', '!', 1.8]]],
          [/說書先生嘴裡的仙盟和魔教/, [['emote', 'player', '汗', 2.4]]],
          [/進了這道門就是客人/, [['seq', ['go', 'player', { x: 84, y: 146 }, { face: 'L' }], ['bow', 'player']]]],
          [/「喀」地響了一聲/, [['quake', 0.35, 1.4], ['put', 'p:g1ring', { x: 38, y: 142 }]]],
          [/誰也不說話了/, [['face', ['wei0', 'yin0'], 'L'], ['emote', ['wei0', 'yin0'], '!', 1.6, { gap: 0.1 }]]],
          [/是我失禮了/, [['face', 'wei0', 'player'], ['bow', 'wei0']]],
          [/要最烈的/, [['face', 'yin0', 'player']]],
          [/一個坐在最東邊，一個坐在最西邊/, [['seq', ['cut', ['guests', 0], ['call', () => [['put', 'wei0', at('E', 1)], ['face', 'wei0', 'L'], ['put', 'yin0', at('W', 0)], ['face', 'yin0', 'R'], ['sit', ['wei0', 'yin0']], ['put', 'player', { x: 136, y: 152 }]]]],
            ['item', 'wei0', 'bowl', 2.4], ['item', 'yin0', 'wine', 2.4], ['wait', 1.4], ['cut', ['put', 'wei0', { x: 62, y: 148 }], ['put', 'yin0', { x: 44, y: 160 }], ['put', 'player', { x: 90, y: 146 }]], ['face', ['wei0', 'yin0'], 'R'], ['face', 'player', 'L']]]],
          [/省得我們兩個又在你店裡大眼瞪小眼/, [['face', 'yin0', 'wei0']]],
          [/兩個人一前一後走進了雨裡/, [['out', ['yin0', 'wei0'], { gap: 0.5 }], ['go', 'player', 'inside', { d: 1.2 }]]],
          [/這塊匾什麼來頭/, [['emote', 'player', '?', 2]]]]),
        // ---------- 天門 ----------
        E(/你爬上屋頂去收晾著的桌布/, 'front', 1320, { wx: 'sunny' }, () => [['put', 'player', 'roof'], ['put', 'p:g1rift', { x: 160, y: 4 }]], [
          [/抬頭看見一樣東西/, [['seq', ['go', 'player', ['near', 'player', -10, 0], { slow: true }], ['emote', 'player', '!', 1.8]]]],
          [/貧道已經盯著它看了三個晚上/, [['show', 'xuan', ['near', 'player', 22, 0]], ['face', 'xuan', 'player'], ['face', 'player', 'R']], 'pre'],
          ['@mo', [['show', 'mo', ['near', 'player', 22, 0]], ['face', 'mo', 'player'], ['face', 'player', 'R']]],
          ['@miao', [['show', 'miao', ['near', 'player', -22, 0]]]],
          [/後面的書頁被蟲蛀掉了/, [['item', 'xuan', 'book', 2.6]]],
          [/那道線看起來又長了一點/, [['hide', 'p:g1rift'], ['put', 'p:g1rift2', { x: 160, y: 4 }], ['wait', 1.6]]],
          [/為什麼偏偏是我們家的屋頂/, [['droop', 'player', 2]]],
          [/朝著那道光長長地叫了一聲/, [['call', () => { try { Voice41.say('meteorhound', 'cry', 0, { boss: false, s: 0.7 }); } catch (e) { Dbg.err(e, 'v198howl'); } }], ['quake', 0.8, 0.7], ['call', () => { const p = Play140.ent('player'); return [['emote', 'player', '!', 1.8], ...['xuan', 'mo', 'miao'].filter((id) => Play140.ent(id)).map((id) => ['emote', id, '!', 1.8])]; }]]]]),
        E(/九月初八。入秋以後，那道裂痕已經寬到白天也看得見/, 'f1', 430, {}, () => cast([['p:g1winrift', 108, 6], ['player', 118, 50, 'L']]), [
          [/天上多了一彎月牙/, [['droop', 'player', 0.4]]],
          [/縣衙庫房裡收著舊縣志/, [['go', 'player', { x: 134, y: 152 }, { face: 'R' }], ['in', 'mo', { x: 156, y: 152 }, { run: true, face: 'L' }], ['item', 'mo', 'book', 3, { d: 2.6 }]], 'with'],
          [/是年臘月初八，天門開在桃溪的上空/, [['give', 'mo', 'player', 'book']]],
          [/後面還有一行小字/, [['item', 'player', 'book', 6]]],
          [/他三次都說不去/, [['emote', 'player', '…', 1.8]]],
          [/是照著天門算的/, [['emote', 'player', '!', 1.6]]],
          [/離現在，只剩三個月了/, [['face', 'player', 'L'], ['droop', 'player', 2]]]]),
        // 二周目的門檻：茶葉和布老虎
        E(/清早開門，門檻上並排放著兩樣東西/, 'front', 380, {}, () => cast([['p:g1gifts', 160, 141], ['player', 192, 146, 'L']]), [
          [/清早開門，門檻上/, [['seq', ['go', 'player', { x: 186, y: 149 }, { slow: true, face: 'L' }], ['kneel', 'player']]]],
          [/兩張字條一白一紅/, [['stand', 'player'], ['item', 'player', 'paper', 4.6]]]]),
        // ---------- 夜裡上門的客人 ----------
        // 秦老：接過擔子、摸櫃檯上的刻痕，再走進廚房站在灶台旁邊說往事，最後從櫃檯邊告辭
        night('sagaTalk:qinlao', /秦老挑著明天要用的豆腐站在門口/, 'qinlao', [
          [/秦老挑著明天要用的豆腐站在門口/, [['call', () => S().ents.filter((e) => e.id && !e.gone && e.x > 248 && e.y < 140 && !/^([op]:|v:|player)/.test(e.id)).map((e, i) => ['put', e.id, ['window2', 'R4', 'R3'][i % 3]])], ['item', 'qinlao', 'bundle', 4]]],
          [/接過他的擔子，請他進來/, [['seq', ['go', 'player', { x: 56, y: 158 }, { face: 'L' }], ['give', 'qinlao', 'player', 'bundle'], ['call', () => [['go', 'player', { x: 138, y: 154 }, { face: 'L' }], ['go', 'qinlao', { x: 114, y: 149 }, { face: 'L', d: 0.5 }]]]]]],
          [/那塊老匾？我小時候/, [['face', 'qinlao', 'player']]],
          [/背面有人用手指刻了字/, [['emote', 'qinlao', '!', 1.6]]],
          [/秦老沒有馬上回答/, [['face', 'qinlao', 'L'], ['wait', 1.4]]],
          [/我這趟沒白來/, [['face', 'qinlao', 'player'], ['nod', 'qinlao', { d: 0.4 }]]],
          [/你倒了一碗熱茶/, [['seq', ['give', 'player', 'qinlao', 'cup'], ['wait', 0.4], ['go', 'qinlao', { x: 106, y: 147 }, { face: 'L' }], ['droop', 'qinlao', 2]]]],
          [/這道印子居然還在呢/, [['emote', 'qinlao', '♪', 1.6]]],
          [/沿著木頭邊緣摸過去/, [['seq', ['wait', 0.8], ['call', () => [['go', 'qinlao', { x: 284, y: 94 }, { face: 'L' }], ['go', 'player', { x: 264, y: 112 }, { face: 'R', d: 0.4 }]]]]]],
          [/偷了雲先生的小刀/, [['item', 'qinlao', 'blade', 2]]],
          [/雲先生……是指雲來子/, [['emote', 'player', '?', 1.6]]],
          [/這塊地上只有一口井/, [['face', 'qinlao', 'player']]],
          [/天上裂了一道口子/, [['quake', 0.4, 0.6], ['tremble', 'qinlao', 1]]],
          [/我一個賣豆腐的不清楚/, [['headshake', 'qinlao']]],
          [/還在襁褓裡的孩子交給了/, [['droop', 'qinlao', 2.2]]],
          [/^襁褓裡的孩子/, [['emote', 'player', '!', 1.8]]],
          [/地窖那道石門的鑰匙/, [['go', 'qinlao', { x: 280, y: 102 }, { face: 'L' }], ['nod', 'qinlao', { d: 0.8 }]]],
          [/秦老喝完一碗熱茶就走了/, [['seq', ['item', 'qinlao', 'cup', 1.4], ['wait', 1], ['cut', ['put', 'qinlao', { x: 58, y: 150 }], ['face', 'qinlao', 'L'], ['put', 'player', { x: 130, y: 152 }], ['face', 'player', 'L']], ['call', () => [['out', 'qinlao'], ['go', 'player', { x: 108, y: 147 }, { face: 'L', d: 0.6 }]]]]]]]),
        night('sagaTalk:wei1', /白衣的客人一個人站在門口/, 'wei', [
          [/白衣的客人一個人站在門口/, meet('wei')],
          [/他跟著你走進大堂，在靠窗的位子坐了下來/, [['seq', sit2('player', 'wei', 'N'), ['give', 'player', 'wei', 'cup']]]],
          [/那天晚上在店裡失禮了/, [['bow', 'wei']]],
          [/就不吵了/, [['face', 'player', 'wei']]],
          [/掌櫃果然不知情/, [['headshake', 'wei']]],
          [/地窖裡就是些醬缸/, [['emote', 'player', '?', 1.6]]],
          [/一月擦匾額的時候/, [['emote', 'player', '!', 1.4]]],
          [/每十個人裡就有四個病倒/, [['droop', 'player', 1.8]]],
          [/匾額背後刻的就是這個名字/, [['emote', 'player', '!', 1.4]]],
          [/封了以後，桃溪會變成什麼樣子/, [['tremble', 'player', 0.8]]],
          [/我師父就死在二十年前的那三天裡/, [['droop', 'wei', 2.6]]],
          [/腳底下多了一口井/, [['droop', 'player', 2]]],
          [/他垂眼看著面前那只空杯子/, [['item', 'wei', 'cup', 3], ['droop', 'wei', 1.6]]],
          [/端起來聞了聞|喝了一口/, [['item', 'wei', 'cup', 3]]],
          [/改天再談吧/, [['face', 'wei', 'L']]],
          [/這一杯茶，?我會記得/, [['bow', 'wei']]]]),
        night('sagaTalk:yin1', /紅衣的客人一個人站在門口/, 'yin', [
          [/紅衣的客人一個人站在門口/, [...meet('yin'), ['item', 'yin', 'wine', 2.6]]],
          [/她在最西邊的位子坐下/, [sit('yin', 'W', 0, { d: 0.4 }), ['seq', ['wait', 0.2], sit('player', 'W', 1), ['item', 'yin', 'cup', 3]]]],
          [/我現在就走/, [['emote', 'player', '…', 1.4]]],
          [/難怪那個姓衛的/, [['item', 'yin', 'cup', 2]]],
          [/仙脈？我們家底下/, [['emote', 'player', '!', 1.6]]],
          [/一點縫都沒有留/, [['droop', 'yin', 2]]],
          [/有三個活不過冬天/, [['droop', 'player', 2]]],
          [/魔氣吸進身體裡……不會有事嗎/, [['emote', 'player', '?', 1.6]]],
          [/骨頭一陣一陣地疼/, [['tremble', 'yin', 1.2]]],
          [/我們為什麼要用/, [['item', 'yin', 'cup', 2]]],
          [/在那片乾地裡熬著/, [['droop', 'yin', 2]]],
          [/我不瞞你/, [['face', 'yin', 'player']]],
          [/她把喝空的酒杯倒扣在桌上/, [['item', 'yin', 'cup', 1.6]]],
          [/殷照夜(吃|喝)了一口，(停了很久|就停在那裡)/, [['call', () => [['item', 'yin', Play140.P.cur && Play140.P.cur.lines.some((l) => /殷照夜喝了一口/.test(String(l[1]))) ? 'cup' : 'bowl', 3.4]]], ['wait', 1.4]]],
          [/本座沒空見客/, [['emote', 'xue', '怒', 1.6], ['call', () => (Play140.ent('xue') ? [['practice', 'xue', 'chop', 2]] : [])]]],
          [/往灶房看了一眼/, [['face', 'yin', 'R']]],
          [/很久很久以前/, [['droop', 'yin', 2]]]]),
        night('sagaTalk:wei2', /衛清商又站在門口|白衣的客人又站在門口/, 'wei', [
          [/衛清商又站在門口|白衣的客人又站在門口/, meet('wei')],
          [/他在桌邊坐下，從懷裡拿出/, [sit('wei', 'W', 0, { d: 0.4 }), ['seq', sit('player', 'W', 1), ['item', 'wei', 'token', 5]]]],
          [/人也沒有回來/, [['droop', 'wei', 2.6]]],
          [/整頁都被人撕掉了/, [['emote', 'wei', '怒', 1.6]]],
          [/我會把劍收在鞘裡/, [['face', 'wei', 'player'], ['nod', 'wei']]],
          [/我現在還不知道/, [['droop', 'player', 1.8]]],
          [/那我就看掌櫃怎麼做/, [['nod', 'wei']]],
          [/他起身走了，臨出門前又折回來/, [['seq', ['go', 'wei', { x: 44, y: 160 }], ['call', () => { const q = at('W', 0); return [['go', 'wei', { x: q.x - 4, y: q.y + 14 }, { face: 'R' }]]; }], ['item', 'wei', 'token', 1.6], ['wait', 0.8], ['out', 'wei']]], 'with']]),
        night('sagaTalk:yin2', /殷照夜又站在門口|紅衣的客人又站在門口/, 'yin', [
          [/殷照夜又站在門口|紅衣的客人又站在門口/, meet('yin')],
          [/她走到櫃檯前，從袖子裡拿出/, [['seq', ['go', 'player', 'desk', { face: 'R' }]], ['seq', ['wait', 0.5], ['go', 'yin', { x: 112, y: 158 }, { face: 'L' }], ['item', 'yin', 'bundle', 1.4], ['wait', 0.8], ['put', 'p:g1tiger', { x: 90, y: 174 }]]]],
          [/看上去只有七歲/, [['droop', 'yin', 2]]],
          [/他就不會再長了/, [['droop', 'player', 2]]],
          [/一次都沒問過真假/, [['face', 'yin', 'R'], ['wait', 0.6]]],
          [/還有你們店裡這群人天天吵吵鬧鬧/, [['face', 'yin', 'player']]],
          [/我弟弟等不了/, [['emote', 'yin', '淚', 2.4]]],
          [/聽你把話說完/, [['nod', 'yin']]],
          [/一定找得到|這座礦坑裡一定有/, [['droop', 'player', 1.6]]],
          [/她把布老虎收回袖子裡/, [['hide', 'p:g1tiger'], ['seq', ['item', 'yin', 'bundle', 1.4], ['wait', 0.8], ['out', 'yin']]], 'with']]),
        Object.assign(night('sagaTalk:heshi', /有個人站在門邊。門閂還好好地插著|鶴使又站在門邊/, 'heshi', [
          [/有個人站在門邊|鶴使又站在門邊/, [...meet('heshi'), ['emote', 'player', '?', 1.6]]],
          [/他還是坐到角落那個位子/, [sit('heshi', 'E', 1, { d: 0.4 }), sit('player', 'E', 0)]],
          UNDER237(/您是怎麼進來的/, [sitNow('heshi', 'E', 1), sitNow('player', 'E', 0)]),   // v237：他抬頭看屋樑那幾句是圖（meet_heshi），圖退掉已經坐在桌邊
          [/沒人守，就整條收回去/, [['quake', 0.4, 0.7]]],
          [/他說，他不走/, [['face', 'heshi', 'player']]],
          [/那些釘子都鬆了/, [['item', 'heshi', 'needle', 2]]],
          [/^……(雲來子|那個人就是我爹)/, [['droop', 'player', 1.8]]],
          [/我這口鍋還熱著/, [['emote', 'player', '…', 1.8]]],
          [/先吃一頓飯/, [['nod', 'heshi']]],
          [/吃了一口|夾了一口|把.*吃完/, [['item', 'heshi', 'bowl', 3]]],
          [/一眨眼，位子上已經沒有人了/, [['fade', 'heshi'], ['emote', 'player', '!', 1.6, { d: 0.6 }]]]]), { end: [['fade', 'heshi']] }),
      ];
    })(),
    // 主線後半：蝕歲龍、同一條水的兩頭、最終主線、林家沉冤、古墓、青丘、節日的早上、包場、年底的結局
    ...(() => {
      const comp = (id) => typeof id === 'string' && id !== 'player' && id !== 'uncle' && !/^([op]:|v:|buqian$|wei$|yin$|qian$|heshi$)/.test(id);
      const X = (when, sc, min, set, prep, cue, more) => Object.assign({ when, first: true, scene: sc, min, auto: false, gx: true, prep: (p) => { Fest197.set(set || {}); return prep(p); }, cue }, more || {});
      const tab = (k) => { const L = Table35.list(G.innLevel).filter((t) => t.x < SCENE.F2); return L.slice().sort(k === 'N' ? (a, b) => a.y - b.y || a.x - b.x : k === 'W' ? (a, b) => a.x - b.x || b.y - a.y : (a, b) => b.x - a.x || b.y - a.y)[0]; };
      const at = (k, i) => { const q = Sim.seatPos(tab(k), i); return { x: Math.round(q.x), y: Math.round(q.y) }; };
      const onTab = (p, k) => ['call', () => { const t = tab(k); return [['put', p, { x: t.x, y: t.y + 1 }]]; }];
      const sitAt = (id, k, i) => ['call', () => [['put', id, at(k, i)], ['face', id, i ? 'L' : 'R'], ['sit', id]]];
      const ent = (id) => Play140.ent(id);
      // 換場景：上面的 scene 會略過還沒加入的夥伴；叔父、拾光、海若、夜裡的客人在結局裡一定要在，這裡只略過其他人
      const scene = (name, list, more, min) => ['call', () => {
        const L = list.filter((q) => !comp(q[0]) || q[0] === 'shiguang' || q[0] === 'haire' || Fest196.av(q[0])), pl = {}; for (const [id, x, y, , pose] of L) pl[id] = pose ? { x, y, pose } : { x, y };   // v214：第五格寫 'sit' 這類坐法，畫面亮起來就坐好
        return [['seq', min != null ? ['scene', name, pl, min] : ['scene', name, pl], ['call', () => [...L.filter((q) => q[3]).map((q) => ['face', q[0], q[3]]), ...(more || [])]]]];
      }];
      // 這一段會說話的夥伴，照說話的順序排進 P；skip：另外安排的人
      const flow = Play140.H.flow;
      let CREW = [], CREWAT = {};
      const crew = (p, P, skip) => {
        const ids = []; for (const l of p.lines) { const id = Array.isArray(l) && l[0]; if (comp(id) && id !== 'narr' && COMPANIONS[id] && !(skip || []).includes(id) && !ids.includes(id)) ids.push(id); }
        CREW = ids.slice(0, P.length); CREWAT = Object.fromEntries(CREW.map((id, i) => [id, P[i]])); return CREW.flatMap((id, i) => [['put', id, { x: P[i][0], y: P[i][1] }], ['face', id, P[i][2] || 'L']]);
      };
      const crewAct = (f) => ['call', () => CREW.filter((id) => ent(id)).map(f)];
      // v202：從自己的位子走上前說話，說完再走回去（年底叔父前面站的人多，留在那裡會跟別人疊在一起）
      const SPOT202 = {};
      const stepUp = (id, more) => ['call', () => { const e = ent(id); if (!e) return []; SPOT202[id] = { x: Math.round(e.x), y: Math.round(e.y) }; return [['seq', ['go', id, { x: 128, y: 158 }, { face: 'L' }], ...(more || [])]]; }];
      const stepBack = (id) => ['call', () => (ent(id) && SPOT202[id] ? [['go', id, SPOT202[id], { face: 'L' }]] : [])];
      const hideAll = ['call', () => Stage140.S.ents.filter((e) => comp(e.id) && e.x < 320 && !e.gone).map((e) => ['hide', e.id])];
      const HALL = [[112, 148, 'R'], [170, 150, 'L'], [93, 143, 'R'], [188, 163, 'L'], [196, 146, 'L'], [122, 168, 'R'], [212, 158, 'L'], [156, 170, 'L']];
      // ---------- [v242sedan] 十二月踢館：黃衣貴客坐明黃大轎來（台詞 duel.js 的 EMPEROR.pre，樣子 art-10 的 [v242sedan]） ----------
      const J242 = 'o:黃衣貴客', Z242 = 'o:御膳房總管', C242 = ['o:御廚・尚食', 'o:御廚・司膳'], T242 = [[18, 158], [40, 166], [60, 156], [84, 168], [106, 160], [132, 172]], N242 = ['o:街坊大嬸', 'o:街坊老伯', 'o:街坊', 'o:挑菜的大叔', 'o:街坊大娘', 'o:街坊小哥'];
      const move242 = (id, x0, y, x, d = 0, sp = 34) => ['seq', ['wait', d], ['put', id, { x: x0, y }], ['go', id, { x, y }, { sp, pass: true, face: 'L' }]];
      const H242 = Play140.H;
      const SEDAN = X(/街口傳來一聲鑼，隔了一會兒又是一聲/, 'front', 560, {}, () => {
        Stage140.look(J242, EMPEROR.judge.look); Stage140.look(Z242, EMPEROR.look); for (const id of C242) Stage140.look(id, Object.assign({}, EMPEROR.look, { style: ['short', 'headband'], fig: undefined, hair: '#2a2020', skin: id === C242[0] ? '#e8bc94' : '#d8a478', cloth: '#f2ead8', clothS: '#cfc4a8', accent: '#e8b828' }));
        return cast([['player', 148, 148, 'R'], ['lian', 130, 146, 'R'], ...N242.map((id, i) => [id, ...T242[i], 'R'])]);
      }, [
        [/街口傳來一聲鑼，隔了一會兒又是一聲/, [['seq', H242.set('luo242'), snd('gong', 0.5), ['call', () => N242.map((id) => ['emote', id, '?', 1.4])], ['put', 'p:luo242', { x: 352, y: 160 }], ['go', 'p:luo242', { x: 308, y: 160 }, { sp: 30, pass: true }], H242.set('luo242'), snd('gong', 0.9)], move242('p:qi242', 356, 141, 188, 2, 48), move242('p:qi242b', 376, 141, 300, 2, 40)], 'with'],
        [/一頂明黃色的大轎子轉過街角/, [move242('p:jiao242', 384, 154, 240), move242('p:san242', 420, 145, 276), move242(Z242, 346, 164, 202), move242(C242[0], 426, 166, 282), move242(C242[1], 440, 170, 296), ['go', 'player', { x: 142, y: 148 }, { slow: true, face: 'R' }]], 'with'],
        [/不知道是誰先跪了下去/, [['call', () => N242.map((id, i) => ['seq', ['wait', 0.2 + (i * 0.37) % 1.3], ['kneel', id]])]], 'with'],
        [/轎子穩穩地停在雲來客棧門口/, [['seq', H242.set('down242'), snd('land_soft', 1), ['quake', 0.25, 0.7], ['wait', 0.7], ['go', Z242, { x: 223, y: 163 }, { face: 'R', pass: true }], ['bow', Z242], H242.set('open242'), snd('prop_cloth', 1), ['wait', 1]]], 'with'],
        [/一位黃衣貴客從轎子裡走下來/, [['seq', H242.set('step242'), ['wait', 1.15], ['put', J242, { x: 240, y: 163 }], ['glow', J242, '#ffe078', 6], ['go', J242, { x: 214, y: 170 }, { sp: 26, pass: true, face: 'L' }], ['go', J242, { x: 178, y: 160 }, { sp: 26, pass: true, face: 'L' }]], ['seq', ['wait', 1.2], ['bow', 'player'], ['bow', 'lian']]], 'with'],
        [/這位貴客，就是出宮巡視的當今聖上/, [['call', () => (Play140.ent('player') ? [['bow', 'player']] : [])], ['emote', 'lian', '!', 1.6]]],
        [/都起來吧。朕今天不巡視/, [['nod', J242], ['call', () => N242.map((id, i) => ['seq', ['wait', 0.5 + (i * 0.31) % 1.1], ['stand', id], ['bow', id]])]], 'with'],
        [/後來大家都餓了/, [['nod', 'player']]], [/聽你這麼一說，朕也餓了/, [['jump', 'lian']]],
        [/你把手縮進袖子裡。手心還是燙的/, [['droop', 'player', 1.6]]], [/今天怎麼這麼安靜/, [['droop', 'player', 2]]],
        [/山那邊忽然低低地吼了一聲/, [snd('ex_growl', 1), ['quake', 0.7, 0.8], ['call', () => N242.map((id) => ['tremble', id, 1.4])]], 'with'],
        [/你張開嘴，卻不知道該從哪裡說起/, [['droop', 'player', 2.4]]],
        [/後面兩位御廚已經捲好了袖子/, [['go', C242[0], { x: 240, y: 172 }, { face: 'L', pass: true }], ['go', C242[1], { x: 258, y: 172 }, { face: 'L', pass: true }], ['go', Z242, { x: 222, y: 172 }, { face: 'L', pass: true }]], 'with'],
        [/咱家奉旨前來/, [['bow', Z242]]],
        [/御膳房主廚們前來踢館/, [scene('f1', [['player', 128, 150, 'R'], ['lian', 110, 146, 'R'], [J242, 168, 146, 'L'], [Z242, 190, 152, 'L'], [C242[0], 206, 148, 'L'], [C242[1], 220, 154, 'L']], [], 570)], 'with'],
      ], { stay: true });
      const zongguan = (L) => { if (typeof EMPEROR !== 'undefined' && EMPEROR.look) Stage140.look('o:御膳房總管', EMPEROR.look); return cast(L); };   // 跟踢館那天同一個樣子
      const lamp = (id, sec) => ['item', id, 'lamp', sec || 3];

      // ---------- 年底接著播的成就、夥伴的結局：看標題那一行換地方、排人；後面是各自的動作 ----------
      const H2 = (name, sc, min, list, acts) => [new RegExp('^——　[^—]*・' + name + '　——$'), [['call', () => [scene(sc, typeof list === 'function' ? list() : list, acts, min)]]], 'with'];
      const love = (id) => [['go', id, ['near', 'player', ent(id) && ent('player') && ent(id).x < ent('player').x ? -14 : 14, 0], {}], ['emote', id, '♥', 2.4, { d: 0.6 }]];
      const near2 = (id) => ['call', () => love(id)];
      const COOK = [284, 88], EAT = [262, 100];
      const aloneCook = ['call', () => Stage140.S.ents.filter((e) => comp(e.id) && !e.gone && e.x > 250 && Math.hypot(e.x - COOK[0], e.y - COOK[1]) > 3).map((e) => ['hide', e.id])];   // 灶房只留掌勺的這一位
      const some = (list, n) => list.filter((id) => Fest196.av(id)).slice(0, n);
      // v237：有圖的那幾句，底下的人先擺好（圖的表在 ui-08.js 最後面）；走位照試播那一版
      const sweat = (id, s) => ['emote', id, '汗', s || 2];
      // v238：拾光「三百文的春天」。瓶子放在灶房左上角的窗台上，盆子放在第一座灶旁邊。戀人兩份、家人一份，前半段走位一樣
      //   道具（p:sgwin 窗台、p:sgpot 盆子、p:sgtub 木盆）在 art-10.js，照記號變：move 蔥拿走了、plant 種好了、tag 插了木牌、water 澆水、cool 水涼了
      const at238 = (L) => Object.fromEntries(L.map(([id, x, y, face, pose]) => [id, { x, y, ...(face ? { face } : {}), ...(pose ? { pose } : {}) }]));
      const alone238 = (...ids) => ['call', () => { Stage140.S.hush = { cast: new Set(ids), back: false }; return []; }];   // 其他人先藏起來（art-07 的 hushStep）
      const set = (...k) => ['call', () => { Stage140.mark(...k); return []; }], off = (...k) => ['call', () => { Stage140.unmark(...k); return []; }];
      const WIN238 = ['p:sgwin', 243, 38], POT238 = ['p:sgpot', 281, 80];
      const SG238 = [
        [/^——　[^—]*・三百文的春天　——$/, [['call', () => [['seq', alone238('player', 'shiguang'), ['scene', 'f1', at238([WIN238, ['shiguang', 244, 56, 'L', 'kneel'], ['player', 262, 112, 'L']]), 1310]]]]], 'with'],
        [/你來看。它又長了一寸/, [['go', 'player', { x: 268, y: 62 }, { face: 'L' }]], 'with'],
        [/三百文買回來的那根蔥/, [['nod', 'player']], 'with'],
        [/可是都這麼久了，它真的沒有死/, flow([['stand', 'shiguang'], ['face', 'shiguang', 'R']]), 'with'],
        [/再長下去會是什麼樣子|這一輪高了半寸/, flow([['face', 'shiguang', 'L'], ['wait', 0.8], ['face', 'shiguang', 'R']]), 'with'],
        [/瓶子太小了，我去找個盆子/, [['go', 'player', { x: 262, y: 116 }, { run: true }]], 'with'],
        [/放在灶邊烘軟/, [['seq', ['go', 'player', { x: 302, y: 178 }, { run: true }], ['fade', 'player'], ['wait', 0.7], ['put', 'player', { x: 302, y: 178 }], ['item', 'player', 'jar', 9], ['go', 'player', { x: 268, y: 82 }, { run: true, face: 'R' }], ['put', 'p:sgpot', { x: 281, y: 80 }], ['item', 'player', 'jar', 0.1], ['go', 'player', { x: 250, y: 85 }, { face: 'R' }]]], 'with'],
        [/拾光把蔥種進去/, [['seq', set('move'), ['item', 'shiguang', 'herb', 3], ['go', 'shiguang', { x: 266, y: 82 }, { face: 'R' }], ['loop', 'shiguang', 'f_weed'], ['wait', 0.6], set('plant'), ['wait', 1.4], ['loop', 'shiguang', null], ['kneel', 'shiguang']]], 'with'],
        [/^好了。今天它搬家/, flow([['stand', 'shiguang'], ['face', 'shiguang', 'L'], ['item', 'shiguang', 'book', 3]]), 'with'],
        // 戀人，沙漏還在的那一年
        [/沙漏翻過去，它就會回到大娘的攤子上/, [['droop', 'shiguang', 1.6]], 'with'],
        [/那不就白種了/, [['emote', 'player', '!', 1.4]], 'with'],
        [/三百文，我擦一個月的桌子/, [['headshake', 'shiguang']], 'with'],
        [/讓你從頭認識我一次/, [['face', 'shiguang', 'player']], 'with'],
        [/每年都要從頭來/, [['droop', 'player', 1.6]], 'with'],
        [/蔥每年也都要重新長/, flow([['face', 'shiguang', 'R'], ['wait', 1], ['face', 'shiguang', 'L']]), 'with'],
        [/蔥又不會說話/, [['headshake', 'player']], 'with'],
        [/可是我會說。我不累/, flow([['wait', 0.5], ['nod', 'shiguang']]), 'with'],
        // 戀人，新世界
        [/它春天會開花嗎/, [['face', 'shiguang', 'player']], 'with'],
        [/蔥花是白的，一球一球的/, [['nod', 'player']], 'with'],
        [/我沒有看過。你陪我看/, flow([['wait', 0.3], ['nod', 'shiguang']]), 'with'],
        [/後年可以種一整排/, [['jump', 'player']], 'with'],
        [/一整排，我一個人種不完/, [['droop', 'shiguang', 1.2]], 'with'],
        [/一個人種了？/, [['emote', 'player', '♪', 2]], 'with'],
        // 滿手是泥、一起洗手（兩份都有）
        [/手伸到一半又縮了回去/, [['seq', ['go', 'shiguang', { x: 262, y: 82 }, { slow: true, face: 'L' }], ['wait', 0.4], ['go', 'shiguang', { x: 268, y: 82 }, { slow: true, face: 'L' }], ['droop', 'shiguang', 1], ['go', 'player', { x: 256, y: 84 }, { slow: true, face: 'R' }], ['emote', 'shiguang', '♥', 2]]], 'with'],
        [/這樣要洗兩個人的手/, [['droop', 'shiguang', 1.4]], 'with'],
        [/^那就一起洗/, [['nod', 'player']], 'with'],
        [/你們把手泡在同一個木盆裡/, [['seq', ['put', 'p:sgtub', { x: 268, y: 116 }], ['go', 'player', { x: 255, y: 116 }, { face: 'R' }], ['loop', 'player', 'f_weed']], ['seq', ['go', 'shiguang', { x: 281, y: 116 }, { face: 'L', pass: true }], ['loop', 'shiguang', 'f_weed'], ['wait', 1.4], set('cool'), ['emote', 'player', '♥', 2.4]]], 'with'],
        [/拾光在冊子上多寫了一行/, [['call', () => [['seq', ['scene', 'f1', at238([['shiguang', 266, 82, 'L'], ['player', 246, 85, 'R'], WIN238, POT238]), 1400, ['move', 'plant']], ['item', 'shiguang', 'book', 5], ['wait', 1.6], ['go', 'player', { x: 254, y: 84 }, { slow: true, face: 'R' }], ['emote', 'player', '♥', 2.6]]]]], 'with'],
        // 家人：木牌寫好以後，來澆水的四個人輪流出現
        [/盆子上要寫名字/, [['face', 'shiguang', 'player']], 'with'],
        [/寫「拾光的蔥」/, [['nod', 'player']], 'with'],
        [/最後寫的是「我們家的」/, [['seq', ['item', 'shiguang', 'brush', 3], ['wait', 2.4], ['face', 'shiguang', 'R'], set('tag')]], 'with'],
        [/這樣誰都可以幫它澆水/, flow([['face', 'shiguang', 'player'], ['nod', 'shiguang']]), 'with'],
        [/那盆蔥前前後後被澆了四次水/, [['call', () => { const W = [...some(['lian', 'miao', 'shan', 'laohuai', 'qing', 'aniu', 'mo', 'jiu', 'xuan'], 3), 'uncle'];
          return [['seq', alone238('shiguang', 'player', ...W), ['scene', 'f1', at238([WIN238, POT238]), 1360, ['move', 'plant', 'tag']], ['call', () => [...W, 'player', 'shiguang'].map((id) => ['hide', id])],
            ...W.flatMap((id) => [['put', id, { x: 267, y: 82 }], ['face', id, 'R'], ['item', id, 'bowl', 1], set('water'), ['wait', 0.8], off('water'), ['fade', id, { quiet: true }]]),
            ['show', 'shiguang', { x: 266, y: 82 }], ['face', 'shiguang', 'R'], ['put', 'player', { x: 248, y: 86 }], ['face', 'player', 'R'], ['item', 'shiguang', 'brush', 2.4], ['emote', 'shiguang', '汗', 2]]]; }]], 'with'],
      ];
      // 假結局的獨白：沙漏之心只剩拾光一個人（年底那一整段、出遊演完轉回來的那一段都用這幾句）
      const MONO238 = [
        [/沒有人去翻它/, [['face', 'shiguang', 'R']]],
        [/^停了。/, [['jump', 'shiguang']]],
        [/有東西在啃紙/, flow([snd('st_rub', 0.35), ['wait', 0.8], ['emote', 'shiguang', '?', 1.8]]), 'with'],
        [/誰在那裡/, [['seq', ['face', 'shiguang', 'L'], ['wait', 0.5], ['face', 'shiguang', 'R']]]],
        // v237：沙漏自己倒過來是圖（end_fake），圖退掉的時候已經走在山腰上
        UNDER237(/砂開始往回流/, [scene('rift_slope', [['shiguang', 150, 160, 'L'], ['p:g1upsnow', 160, 150]], [], 380)]),
        [/走到客棧去找/, [['go', 'shiguang', { x: 92, y: 160 }, { slow: true, face: 'L' }]], 'with'],
      ];
      const ENDS = [
        H2('十方歸寂', 'f1', 1260, [['uncle', 144, 150, 'R'], ['player', 172, 152, 'L']]),
        [/在同一夜亮起了微光/, [['flash', '#c8e0ff', 1.6], ['glow', 'player', '#a8d0ff', 3]], 'with'],
        [/熔爐冷了，渡船靠了岸/, [['droop', 'player', 2]], 'with'],
        [/沒有一個走得比你更深、更遠/, [['nod', 'uncle']]],
        [/也得回家吃飯/, flow([['go', 'uncle', ['near', 'player', -16, 0]], ['face', 'uncle', 'R'], ['item', 'uncle', 'bowl', 2]])],
        [/那一夜叔父捲起袖子/, flow([['go', 'uncle', 'kitchen', { run: true }], ['go', 'player', 'kdoor'], ['face', 'player', 'R']]), 'with'],
        H2('往前走', 'f1', 1290, [['p:g1mirror', 88, 146], ['mohui', 116, 148, 'L'], ['player', 146, 151, 'L']]),
        [/櫃檯後面那面古鏡忽然亮了起來/, flow([['glow', 'mohui', '#cfe4ff', 3], ['wait', 0.8], ['emote', 'player', '!', 1.4]]), 'with'],
        [/你一次都沒有回頭/, [['face', 'mohui', 'player']]],
        [/溫掌櫃到最後都沒有學會這件事/, [['droop', 'mohui', 2]]],
        [/隔天還是得開門做生意/, [sweat('player', 1.8)]],
        [/跟大家一起往前走/, [['nod', 'mohui']]],
        H2('前緣再續', 'rest', 1290, () => [['p:g1lamp', 156, 142], ['player', 174, 130, 'L'], [G.partner || 'lian', 138, 130, 'R']]),
        [/後院只剩下你們兩個人/, [['call', () => [['seq', ['wait', 0.6], ['go', G.partner || 'lian', { x: 144, y: 130 }, { slow: true, face: 'R' }]]]]], 'with'],
        [/好奇怪/, [['call', () => [['droop', G.partner || 'lian', 1.8]]]]],
        [/也許是真的過過/, [['nod', 'player']]],
        [/燈芯「噗」的一聲滅了/, [['seq', ['wait', 0.8], ['hide', 'p:g1lamp']]], 'with'],
        // 每一張椅子都坐人
        H2('滿堂紅', 'f1', 1260, () => { const S = Table35.list(G.innLevel).filter((t) => t.x < SCENE.F2).flatMap((t) => Array.from({ length: t.seats }, (_, i) => { const q = Sim.seatPos(t, i); return [Math.round(q.x), Math.round(q.y), q.x < t.x ? 'R' : 'L', 'sit']; })), W = Object.keys(G.companions).filter((id) => id !== 'lian' && comp(id) && COMPANIONS[id] && Fest196.av(id)); return [...S.slice(0, W.length).map((s, i) => [W[i], ...s]), ['uncle', 118, 158, 'R'], ['player', 142, 160, 'R'], ['lian', 168, 160, 'L']]; }),
        [/^你從頭數到尾/, [['seq', ['face', 'player', 'L'], ['wait', 0.7], ['face', 'player', 'R'], ['wait', 0.7], ['face', 'player', 'L']]], 'with'],
        [/都是你請回來的家人啊/, [['face', 'uncle', 'player'], ['emote', 'uncle', '淚', 2.2]]],
        [/大家都在等你說一句呢/, [['face', 'player', 'R'], ['item', 'lian', 'plate', 3]]],
        [/那就開動吧/, [['item', ['player', 'uncle'], 'cup', 20]], 'with'],
        H2('御賜金匾', 'front', 1290, [['player', 146, 150, 'R'], ['uncle', 122, 152, 'R']]),
        [/一隊宮裡的人馬踩著雪停在雲來客棧門口/, [['call', () => { Stage140.look('o:御膳房總管', (typeof EMPEROR !== 'undefined' && EMPEROR.look) || {}); const G2 = { skin: '#e8c098', hair: '#2a2020', style: ['short', 'headband'], cloth: '#7a2430', clothS: '#571822', accent: '#e0b84a', pants: '#2a2430' }; Stage140.look('o:宮裡的侍從甲', G2); Stage140.look('o:宮裡的侍從乙', G2); return [['in', ['o:御膳房總管', 'o:宮裡的侍從甲', 'o:宮裡的侍從乙'], [{ x: 186, y: 150 }, { x: 214, y: 154 }, { x: 252, y: 154 }], { from: 'R', gap: 0.5 }]]; }]], 'with'],
        [/身後的侍從抬著一塊匾額/, [['face', ['o:宮裡的侍從甲', 'o:宮裡的侍從乙'], 'L'], ['put', 'p:g1gold0', { x: 233, y: 156 }], ['face', 'o:御膳房總管', 'R']], 'with'],
        [/聖上昨天回去的路上/, [['face', 'o:御膳房總管', 'L']]],
        [/這塊匾額，是聖上親筆寫的/, [['bow', 'o:御膳房總管']]],
        UNDER237(/^你回頭看叔父/, [['hide', 'p:g1gold0'], ['put', 'p:g1gold1', { x: 233, y: 156 }]]),
        H2('群仙赴宴', 'rest', 1290, [['p:g1long', 160, 148], ['yan', 112, 130, 'R'], ['yaoguang', 136, 130, 'R'], ['player', 160, 130, 'R'], ['haire', 184, 130, 'L'], ['mohui', 208, 130, 'L'], ['lubu', 128, 164, 'R'], ['xiefu', 192, 164, 'L']]),
        [/客棧後院擺了一桌特別的酒席/, [['item', ['yan', 'mohui'], 'cup', 3], ['item', 'lubu', 'fruit', 3]], 'with'],
        [/劍大哥自己也是怪人呀/, [sweat('yan')]],
        [/連神仙都愛來/, [['item', ['yan', 'yaoguang', 'player', 'haire', 'mohui', 'lubu', 'xiefu'], 'cup', 5], ['jump', 'yaoguang']], 'with'],
        H2('不打不相識', 'f1', 1290, [['hailao', 120, 150, 'R'], ['tiangu', 162, 150, 'L'], ['player', 141, 164, 'R']]),
        [/客棧大堂吵得快把屋頂掀了/, [['quake', 0.5, 1], ['jump', ['tiangu', 'hailao']], ['emote', ['tiangu', 'hailao'], '怒', 1.8]], 'with'],
        [/桃溪鎮上就傳開了/, [['item', ['hailao', 'tiangu'], 'cup', 3], sweat('player')], 'with'],
        H2('雲上仙樓', 'front', 1170, [['uncle', 150, 162, 'R'], ['player', 178, 146, 'L']], [['back', 'uncle']]),
        [/仰著頭往上看/, flow([['wait', 1.6], ['back', 'uncle', false], ['droop', 'uncle', 1.2], ['wait', 0.4], ['back', 'uncle']]), 'with'],
        UNDER237(/^二樓……還有雅座/, [['back', 'uncle', false], ['put', 'uncle', { x: 150, y: 162 }], ['put', 'player', { x: 176, y: 160 }], ['face', 'uncle', 'R'], ['face', 'player', 'L']]),
        // 先在大堂吃飯，問一句就全跑到後院去了
        H2('千錘百鍊', 'f1', 1230, () => [['uncle', at('N', 0).x, at('N', 0).y, 'R', 'sit'], ...some(['qing', 'shan', 'moyu', 'xuan'], 3).map((id, i) => [id, ...[[158, 150, 'L'], [178, 152, 'L'], [198, 150, 'L']][i]]), ['player', 138, 154, 'R']]),
        [/隨口問了一句大家平常都練些什麼/, flow([['item', 'uncle', 'bowl', 2], ['wait', 1.4], ['call', () => some(['qing', 'shan', 'moyu', 'xuan'], 1).map((id) => ['jump', id])], ['wait', 0.5],
          ['call', () => { const L = some(['qing', 'shan', 'moyu', 'xuan'], 3), P = { qing: [212, 136, 'L'], shan: [176, 124, 'R'], xuan: [244, 126, 'L'], moyu: [250, 134, 'L'] }; return [scene('rest', [['uncle', 104, 130, 'R'], ['player', 126, 134, 'R'], ...L.map((id) => [id, ...P[id]])], L.map((id) => ['loop', id, { shan: 'punch', qing: 'sword', moyu: 'bow', xuan: 'fu' }[id]]), 1250)]; }]]), 'with'],
        H2('富甲一方', 'f1', 1350, [['p:g1chest', 194, 150], ['uncle', 162, 150, 'R'], ['player', 134, 152, 'R']]),
        [/庫房裡的錢箱一個疊一個/, flow([['item', 'player', 'book', 3], ['wait', 0.8], ['emote', 'uncle', '!', 1.6]]), 'with'],
        [/沒去打劫吧/, [['face', 'uncle', 'L'], sweat('uncle')]],
        [/客棧的灶就得替他們開著/, [['nod', 'uncle']]],
        [/先在門口熬一鍋粥吧/, [['nod', 'player']]],
        H2('一盞孤燈', 'f1', 1380, () => [['uncle', at('N', 0).x, at('N', 0).y, 'R', 'sit'], ['player', at('N', 1).x, at('N', 1).y, 'L', 'sit']], [onTab('p:g1lamp', 'N')]),
        [/打烊後的大堂空蕩蕩的/, [['item', 'uncle', 'wine', 2.6], ['droop', 'player', 2]], 'with'],
        H2('明年再來', 'f1', 1230, [['uncle', 178, 156, 'L'], ['player', 150, 152, 'R']]),
        [/叔父繞著客棧走了一圈/, flow([['go', 'uncle', { x: 176, y: 170 }, { slow: true, face: 'L' }], ['go', 'uncle', { x: 108, y: 168 }, { slow: true, face: 'L' }], ['go', 'uncle', { x: 62, y: 160 }, { face: 'L' }], ['wait', 0.2], ['back', 'uncle'], ['face', 'player', 'L']]), 'with'],
        [/這一年很難吧/, flow([['back', 'uncle', false], ['go', 'uncle', { x: 118, y: 152 }], ['face', 'uncle', 'R']])],
        [/比我原本想的難多了/, [['droop', 'player', 2]]],
        [/差點把房子都賠了進去/, [sweat('uncle')]],
        [/今年的帳就當學費吧/, [['nod', 'uncle']]],
        [/我們叔姪倆一起開門/, [['jump', 'uncle'], ['nod', 'player']]],
        H2('萬象歸一', 'f1', 1290, [['uncle', 114, 151, 'R'], ['player', 142, 153, 'L']]),
        [/櫃檯上並排放著兩本冊子/, [['item', ['uncle', 'player'], 'book', 3]], 'with'],
        [/也沒記過這麼多東西/, [['headshake', 'uncle']]],
        [/畫的是一間亮著燈的客棧/, flow([['item', 'uncle', 'book', 4], ['go', 'player', ['near', 'uncle', 18, 2]], ['face', 'player', 'L']]), 'with'],
        [/客棧的帳明天還得接著記/, [['face', 'uncle', 'player']]],
        [/那就再開一本/, [['jump', 'player']]],
        H2('群魔盡伏', 'rest', 1290, [['p:g1loot', 206, 136], ['uncle', 44, 74, 'R'], ['player', 118, 132, 'L']]),
        [/推開後門就愣住了/, flow([['go', 'uncle', { x: 96, y: 124 }, { face: 'R' }], ['wait', 0.2], ['emote', 'uncle', '!', 1.8], ['face', 'player', 'R']]), 'with'],
        UNDER237(/^大家一起打的/, [['put', 'uncle', { x: 162, y: 132 }], ['put', 'player', { x: 136, y: 134 }], ['face', ['uncle', 'player'], 'R']]),
        H2('雷息之後', 'front', 1330, [['uncle', 146, 150, 'R'], ['player', 174, 152, 'L']]),
        [/總會聽見雲上悶悶地打雷/, [['seq', ['wait', 0.5], ['back', ['uncle', 'player']]]], 'with'],
        [/我小時候聽老人說/, [['back', ['uncle', 'player'], false], ['face', 'uncle', 'player']]],
        // ---------- 夥伴的結局 ----------
        H2('灶火長明', 'f1', 1330, [['lian', ...COOK, 'R'], ['player', ...EAT, 'R'], ['p:g1pot', 300, 72]]),
        [/阿蓮把最後一鍋高湯熬好，盛了兩碗/, [['item', 'lian', 'bowl', 3]]],
        [/湯清得可以照出人影/, [['seq', ['face', 'lian', 'player'], ['item', 'lian', 'bowl', 0.8], ['item', 'player', 'bowl', 3]]]],
        [/低著頭搓圍裙角/, [['droop', 'lian', 3]]],
        [/第一口都要留給你/, [['emote', 'lian', '♥', 2]]],
        [/中間的，阿蓮陪你一起喝/, [['item', 'lian', 'bowl', 2.4], ['item', 'player', 'bowl', 2.4]]],
        H2('劍與托盤', 'rest', 1290, [['qing', 184, 130, 'L'], ['player', 140, 130, 'R']]),
        [/^雪夜，蘇嵐在後院練劍|蘇嵐在後院練劍/, [['practice', 'qing', 'sword']]],
        [/師父來信了/, [['item', 'qing', 'paper', 2.4]]],
        [/早就用跑堂還清了/, [['emote', 'qing', '汗', 1.8]]],
        [/把一封回信塞進你手裡/, [['give', 'qing', 'player', 'paper']]],
        [/蘇嵐把劍往肩上一扛/, [['item', 'qing', 'blade', 2]]],
        [/就是守著你/, [['emote', 'qing', '♥', 2]]],
        [/耳根紅得比燈籠還亮，轉身就要跑/, [['go', 'qing', { x: 204, y: 130 }, { run: true, face: 'R' }]]],
        [/成交！不准反悔/, [['jump', 'qing'], ['face', 'qing', 'L']]],
        H2('榜上有名', 'f1', 1290, [['mo', 118, 150, 'R'], ['player', 144, 151, 'L']]),
        [/才把紅紙攤開/, [['item', 'mo', 'paper', 3]]],
        [/在下想留一個名字。可以嗎/, [['droop', 'mo', 1.8]]],
        [/今年總算有一張榜/, [['bow', 'mo']]],
        [/白墨提起筆，手卻抖得厲害/, [['tremble', 'mo', 2]]],
        [/你握住白墨拿筆的手/, [near2('mo')]],
        H2('老桃樹下', 'rest', 1200, [['miao', 262, 112, 'L'], ['player', 234, 120, 'R']], [['sit', 'miao']]),
        [/就是你啦！/, [['emote', 'miao', '♪', 2]]],
        [/讓老桃樹開出鎮上最多的花/, [['stand', 'miao'], ['jump', 'miao']]],
        [/家人桃，?明年也會結的/, [['item', 'miao', 'fruit', 3]]],
        H2('最後一趟鏢', 'front', 1330, [['shan', 146, 143, 'R'], ['player', 172, 144, 'L']], [['sitLow', ['shan', 'player']]]),
        [/鐵山拎著一罈老酒/, [['seq', ['item', 'shan', 'wine', 1.6], ['wait', 0.8], ['item', 'player', 'cup', 3]]]],
        [/俺不想送完/, [['item', 'shan', 'cup', 2.6], ['item', 'player', 'cup', 2.6]]],
        [/眼睛(盯|看)著門外的雪/, [['droop', 'shan', 2.6]]],
        [/憋了好些日子了/, [['face', 'shan', 'player'], ['emote', 'shan', '汗', 1.8]]],
        [/押一輩子/, [['emote', 'shan', '♥', 2]]],
        [/俺一步都不會走錯/, [['nod', 'shan']]],
        H2('五百年的月亮', 'front', 1330, () => [['jiu', Play140.roofAt(0).x - 8, Play140.roofAt(0).y, 'R'], ['player', Play140.roofAt(1).x + 6, Play140.roofAt(1).y, 'L']]),
        [/胡九娘提著一壺酒/, [['item', 'jiu', 'wine', 3]]],
        [/她把酒壺遞給你/, [['seq', ['item', 'jiu', 'wine', 0.8], ['item', 'player', 'wine', 3]]]],
        [/她把頭靠在你肩上/, [near2('jiu')]],
        H2('雲紋劍', 'f1', 480, [['player', 132, 150, 'R']]),
        [/捧著一把劍衝進大堂/, [['in', 'tie', { x: 160, y: 150 }, { from: 'kitchen', run: true, face: 'L' }]], 'with'],
        [/壓箱底的好鐵/, [['item', 'tie', 'blade', 3]]],
        [/我想了三天，就叫/, [['jump', 'tie']]],
        [/就掛在大堂上/, [['item', 'tie', 'blade', 2.4]]],
        [/姜鐵兒一把抓住你的手/, [['go', 'tie', ['near', 'player', 14, 0], { face: 'L' }]]],
        [/那個才是給你一個人的/, [['emote', 'tie', '♥', 2]]],
        [/^……那、那明天就開爐/, [['jump', 'tie']]],
        H2('十卦一準', 'f1', 1290, () => [['xuan', at('N', 0).x, at('N', 0).y, 'R', 'sit'], ['player', at('N', 1).x, at('N', 1).y, 'L', 'sit']]),
        [/三枚銅錢往桌上一撒/, [['item', 'xuan', 'coin', 2]]],
        [/大吉！上上大吉/, [['emote', 'xuan', '♪', 1.8]]],
        [/說貧道的卦/, [['emote', 'xuan', '汗', 1.8]]],
        [/就那一卦準/, [['emote', 'xuan', '♥', 2]]],
        [/銅錢叮叮噹噹滾了一地/, [['droop', 'player', 2.4], ['item', 'player', 'coin', 2.4]]],
        H2('最後一帖藥', 'f1', 1230, [['baizhi', 118, 150, 'R'], ['player', 144, 151, 'L']]),
        [/從最底層拿出一張藥方/, [['item', 'baizhi', 'paper', 2.6]]],
        [/開給你的/, [['give', 'baizhi', 'player', 'paper']]],
        [/白芷拉過你的手腕/, [['go', 'baizhi', ['near', 'player', -14, 0], { face: 'R' }]]],
        [/我的？亂得很/, [['emote', 'baizhi', '♥', 2]]],
        H2('等人回家', 'f1', 330, [['player', 138, 150, 'L']]),
        [/墨羽已經從山裡回來，肩上扛著一頭野鹿/, [['in', 'moyu', { x: 114, y: 162 }, { face: 'R' }], ['item', 'moyu', 'bundle', 3]], 'with'],
        [/他把鹿交給灶房，在火塘邊坐下/, [['seq', ['go', 'moyu', { x: 222, y: 164 }, {}], ['item', 'moyu', 'bundle', 0.8], ['go', 'moyu', { x: 166, y: 150 }, { face: 'L' }], ['floor', 'moyu'], ['face', 'player', 'R']]]],
        [/摸出一支磨得發亮的箭/, [['item', 'moyu', 'arrow', 3]]],
        [/他低頭往火塘裡添/, [['face', 'moyu', 'R'], ['emote', 'moyu', '♥', 2]]],
        H2('第五碗飯', 'f1', 1050, [['player', 140, 150, 'L']]),
        [/阿牛就扛著一袋米衝進客棧/, [['in', 'aniu', { x: 112, y: 150 }, { run: true, face: 'R' }], ['item', 'aniu', 'bundle', 3]], 'with'],
        [/俺每天都吃五碗飯|每天五碗飯/, [['item', 'aniu', 'bowl', 2.4]]],
        [/明年過年，能不能請她來/, [['bow', 'aniu']]],
        [/阿牛撓著頭傻笑/, [['droop', 'aniu', 2.4], ['emote', 'aniu', '♥', 2.4]]],
        H2('一壺老茶', 'f1', 960, () => [['sunpo', at('N', 0).x, at('N', 0).y, 'R', 'sit'], ['uncle', at('N', 1).x, at('N', 1).y, 'L', 'sit'], ['player', at('N', 1).x + 18, at('N', 1).y + 10, 'L']], [['item', 'sunpo', 'jar', 3]]),
        [/那都四十年前的事了/, [['emote', 'uncle', '汗', 2]]],
        [/茶涼了就再泡一壺/, [['item', 'uncle', 'cup', 3], ['item', 'player', 'cup', 3]]],
        [/多了你這個親{孫子\|孫女}/, [['bow', 'player']]],
        H2('只有味道', 'f1', 960, [['jinling', 118, 150, 'R'], ['player', 144, 151, 'L']]),
        [/帶來的聘書比菜單還厚/, [['item', 'jinling', 'paper', 3]]],
        [/她把聘書左一折右一折/, [['item', 'jinling', 'paper', 1.6], ['face', 'jinling', 'L']]],
        [/……不准得意！/, [['emote', 'jinling', '怒', 1.8], ['face', 'jinling', 'player']]],
        [/這是命令/, [['emote', 'jinling', '♥', 2]]],
        [/她把頭扭了過去/, [['face', 'jinling', 'L']]],
        H2('不結的案', 'f1', 1290, [['shenyan', 160, 150, 'L'], ['player', 134, 151, 'R']]),
        [/沈硯把一疊厚厚的卷宗放在桌上/, [['item', 'shenyan', 'book', 3]]],
        [/你頭一回聽見沈硯笑出聲/, [['emote', 'shenyan', '♪', 2]]],
        [/賊人就是你/, [near2('shenyan')]],
        [/沈硯把卷宗合上/, [['item', 'shenyan', 'book', 2.4]]],
        H2('說不完的書', 'f1', 1320, () => [['ruyan', 152, 144, 'L'], ['player', 126, 152, 'R'], ['uncle', 104, 144, 'R'], ...some(['lian', 'qing', 'shan', 'jiu', 'moyu'], 4).map((id, i) => [id, ...[[180, 152, 'L'], [200, 146, 'L'], [150, 170, 'L'], [218, 156, 'L']][i]])]),
        [/柳如煙一拍醒木/, [['item', 'ruyan', 'token', 2]]],
        [/她從春天說起/, [['loop', 'ruyan', 'p157_tale']]],
        [/因為我自己也在裡面/, [['loop', 'ruyan', null]]],
        [/柳如煙把醒木放進你手裡/, [['give', 'ruyan', 'player', 'token']]],
        H2('有饢有茶', 'rest', 1230, [['p:g1grill', 196, 136], ['aishan', 170, 132, 'R'], ['player', 138, 132, 'R']], [['loop', 'aishan', 'k_grill']]),
        [/有饢有茶的地方/, [['loop', 'aishan', null], ['face', 'aishan', 'player']]],
        [/鄰居們端著碗來敲門/, [['in', ['o:隔壁的大娘', 'o:對街的老伯'], [{ x: 96, y: 126 }, { x: 78, y: 136 }], { gap: 0.6 }], ['seq', ['wait', 2.4], ['item', 'o:隔壁的大娘', 'bowl', 3]]]],
        [/等看完了星星/, [near2('aishan')]],
        H2('三百年的茶', 'rest', 960, [['p:g1tea', 198, 130], ['yan', 172, 132, 'L'], ['player', 142, 132, 'R']], [['item', 'yan', 'jar', 2]]),
        [/劍無歸泡了一壺茶，推到你面前/, [['item', 'player', 'cup', 3]]],
        [/泡壞了就劈柴去/, [['emote', 'player', '汗', 1.8]]],
        [/還行，挺順口/, [['bow', 'player']]],
        H2('心核的顏色', 'f1', 1400, [['xiefu', ...COOK, 'R'], ['player', ...EAT, 'R']], [aloneCook, ['glow', 'xiefu', '#7fd8ff', 3]]),
        [/謝夫在整理這一年的紀錄/, [['face', 'xiefu', 'player']]],
        [/心核亮成了橙色/, [['glow', 'xiefu', '#ff9a3c', 4]]],
        [/謝夫已刻入心核最深處/, [['glow', 'xiefu', '#ff9a3c', 3]]],
        H2('天下無雙的跑堂', 'front', 1290, [['lubu', 176, 148, 'L'], ['player', 146, 150, 'R']], [['item', 'lubu', 'pole', 2]]),
        [/呂布把方天畫戟擦得雪亮/, [['seq', ['wait', 1.4], ['put', 'p:g1halberd', { x: 197, y: 141 }]]]],
        [/比打仗還累/, [['jump', 'lubu']]],
        [/這輩子，?吾再也不換了/, [['bow', 'lubu']]],
        H2('不打烊的星星', 'front', 1330, () => [['p:g1dipper', 46, 15], ['yaoguang', Play140.roofAt(0).x - 8, Play140.roofAt(0).y, 'R'], ['player', Play140.roofAt(1).x + 6, Play140.roofAt(1).y, 'L']], [['sitEdge', 'yaoguang']]),
        [/她們說我傻/, [['stand', 'yaoguang'], ['emote', 'yaoguang', '♪', 2]]],
        [/來，拉勾/, [near2('yaoguang')]],
        H2('不熄的燈', 'front', 1290, [['p:g1fog', 160, 178], ['haire', 146, 148, 'R'], ['player', 176, 151, 'L']]),
        [/在客棧門口點起那盞燈|海若照例在客棧門口/, [['item', 'haire', 'lamp', 1.6], ['seq', ['wait', 1.4], ['put', 'p:g1lamp', { x: 128, y: 146 }]]]],
        [/^霧散了。門口那盞燈/, [['fade', 'p:g1fog'], ['call', () => (ent('p:g1lamp') ? [['glow', 'p:g1lamp', '#ffd080', 3]] : [])]]],
        [/把手放進你的手心/, [near2('haire')]],
        H2('只照明天', 'f1', 1330, [['p:g1mirror', 88, 146], ['mohui', 114, 148, 'L'], ['player', 144, 151, 'L']]),
        [/少掌櫃，我數過了/, [['face', 'mohui', 'player']]],
        [/莫回的倒影從頭到腳是完整的/, [['face', 'mohui', 'L'], ['glow', 'mohui', '#cfe4ff', 2.6]]],
        [/鏡子裡多了兩個人影/, [['seq', ['go', 'player', ['near', 'mohui', 14, 0], { face: 'L' }], ['glow', 'mohui', '#cfe4ff', 2.6]]]],
        H2('起沙', 'f1', 1290, [['tiangu', ...COOK, 'R'], ['player', ...EAT, 'R'], ['p:g1pot', 300, 72]], [aloneCook, ['loop', 'tiangu', 'k_sweet']]),
        [/熬到你想罵它/, [['loop', 'tiangu', null], ['face', 'tiangu', 'player']]],
        [/甜姑嚐了一勺/, [['item', 'tiangu', 'bowl', 3], ['seq', ['wait', 0.8], ['item', 'player', 'bowl', 3]]]],
        H2('新的船', 'front', 1290, [['hailao', 164, 141, 'L'], ['player', 190, 150, 'L']], [['loop', 'hailao', 'k_wipe']]),
        [/船老大最怕什麼/, [['loop', 'hailao', null], ['face', 'hailao', 'player']]],
        [/嗓門最大的那個/, [['jump', 'hailao']]],
        [/客棧屋頂上傳來粗啞的漁歌/, [['seq', ['go', 'hailao', 'roof'], ['loop', 'hailao', 'p157_sing']], ['emote', 'player', '汗', 2]]],
        H2('晚鐘', 'front', 1400, [['zhongwan', 150, 147, 'R'], ['player', 178, 151, 'L']]),
        [/^「叮——」$/, [['put', 'p:g1ring', { x: 150, y: 134 }], ['wait', 1.2]]],
        [/鍾晚還握著你的手，沒有放開/, [['hide', 'p:g1ring'], ['go', 'zhongwan', ['near', 'player', -14, 0], { face: 'R' }]]],
        [/每一個，?都跟你一起過/, [['emote', 'zhongwan', '♥', 2.4]]],
        H2('知音', 'f1', 1330, [['guqu', 153, 144, 'L'], ['player', 126, 152, 'R']]),
        [/他彈起了一首新曲子/, [['loop', 'guqu', 'p157_pipa']]],
        [/天上的人聽我彈了三百年/, [['loop', 'guqu', null]]],
        [/放進你懷裡/, [['go', 'guqu', ['near', 'player', 15, -2], { face: 'L' }]]],
        [/我想跟你一起寫|我想跟你一塊寫/, [['emote', 'guqu', '♥', 2]]],
        H2('最後一支舞', 'f1', 1290, () => [['hongxiao', 153, 144, 'L'], ['player', 124, 154, 'R'], ...some(['lian', 'qing', 'shan', 'moyu'], 3).map((id, i) => [id, ...[[184, 154, 'L'], [104, 146, 'R'], [206, 148, 'L']][i]])]),
        [/她跳了一支沒人見過的舞/, [['loop', 'hongxiao', 'p157_dance']]],
        [/叫「長留」/, [['loop', 'hongxiao', null], ['bow', 'hongxiao']]],
        [/這回你可得負責/, [['go', 'hongxiao', ['near', 'player', 15, 0], { face: 'L' }], ['emote', 'hongxiao', '♥', 2, { d: 0.6 }]]],
        [/裙角轉了一圈/, [['face', 'hongxiao', 'R']]],
        H2('第七個徒弟', 'f1', 1290, () => [['xiaoqi', 153, 144, 'L'], ['player', 124, 154, 'R'], ...some(['lian', 'qing', 'shan', 'moyu'], 3).map((id, i) => [id, ...[[184, 154, 'L'], [104, 146, 'R'], [206, 148, 'L']][i]])], [['loop', 'xiaoqi', 'p157_juggle']]),
        [/他朝大家深深鞠了一躬/, [['loop', 'xiaoqi', null], ['bow', 'xiaoqi']]],
        [/你把那枚銅板借我一下/, [['go', 'xiaoqi', ['near', 'player', 15, 0], { face: 'L' }], ['give', 'player', 'xiaoqi', 'coin']]],
        [/再張開的時候變成了兩枚/, [['seq', ['item', 'xiaoqi', 'coin', 1.2], ['wait', 1.2], ['jump', 'xiaoqi'], ['give', 'xiaoqi', 'player', 'coin']]]],
        [/第七個徒弟有家了/, [['emote', 'xiaoqi', '♥', 2]]],
        [/抄起一只?個?空碗就往頭上扣/, [['item', 'xiaoqi', 'bowl', 2.4], ['emote', 'xiaoqi', '汗', 2]]],
        H2('溪上的月亮', 'dock_snow', 1290, [['qiushui', 116, 154, 'R'], ['player', 146, 156, 'L']]),
        [/哪裡有人等我回去吃飯/, [['droop', 'qiushui', 1.8]]],
        [/^上船吧。$/, [['nod', 'qiushui']]],
        [/船滑到溪中央/, [scene('creek_snow', [['player', 150, 152, 'R'], ['qiushui', 176, 152, 'L']], [], 1290)], 'with'],
        [/她笑著把手放在你握槳的手上/, [['emote', 'qiushui', '♥', 2.4]]],
        H2('雲來桃', 'rest', 960, [['p:g1sap', 194, 130], ['laohuai', 170, 131, 'R'], ['player', 140, 132, 'R']]),
        [/已經被大水沖走了/, [['droop', 'laohuai', 2.4]]],
        [/沒想到在這裡又種出了一棵/, [['face', 'laohuai', 'player'], ['nod', 'laohuai']]],
        H2('留一塊', 'f1', 1290, () => [['huiming', 146, 146, 'L'], ['player', 118, 152, 'R'], ['uncle', 98, 144, 'R'], ...some(['lian', 'qing', 'shan', 'jiu'], 4).map((id, i) => [id, ...[[174, 152, 'L'], [194, 146, 'L'], [140, 170, 'R'], [212, 156, 'L']][i]])], [['item', 'huiming', 'plate', 3]]),
        [/盤子在桌上傳了一圈又一圈/, [['call', () => ['uncle', 'player', 'lian', 'qing', 'shan'].filter((id) => ent(id)).map((id, i) => ['seq', ['wait', i * 0.7 + 0.01], ['item', id, 'plate', 0.7]])]]],
        [/貧僧找了三十年/, [['bow', 'huiming']]],
        H2('字面上的意思', 'f1', 1290, () => [['xueshou', 236, 160, 'L'], ['player', 206, 160, 'R'], ...some(['qing', 'shan', 'jiu', 'moyu'], 3).map((id, i) => [id, ...[[182, 152, 'R'], [160, 160, 'R'], [186, 170, 'R']][i]])], [['item', 'xueshou', 'paper', 3]]),
        [/直到他端出第一道菜/, [['item', 'xueshou', 'plate', 3], ['call', () => some(['qing', 'shan', 'jiu', 'moyu'], 3).map((id) => ['emote', id, '汗', 2])]]],
        [/血手廚魔背過身去擦手/, [['face', 'xueshou', 'R'], ['droop', 'xueshou', 3]]],
        [/最後一道，?只有你有/, [['face', 'xueshou', 'L'], ['item', 'xueshou', 'bowl', 3]]],
        [/明天再煮一碗。後天也煮。煮一輩子/, [['emote', 'xueshou', '♥', 2]]],
        [/灶房的貓都嚇跑了/, [['jump', 'xueshou']]],
        ...SG238,
      ];

      // 除夕的長桌（真結局、結局畫廊重看都用這一段）
      let KEEP238 = [];
      const noUm238 = ['call', () => { for (const e of Stage140.S.ents) if (e.id === 'shiguang' || e.id === 'player') e.um = false; return []; }];   // 在門外沒有撐傘，雪落在身上
      const EVE238 = [
        [/幾張桌子併成了一張長桌/, [['call', () => { const p = Play140.P.cur; return [['seq', ['scene', 'f1', {}, 1080], ['call', () => [hideAll, ['put', 'p:g1long', { x: 166, y: 155 }], ['put', 'player', { x: 166, y: 138 }], ['face', 'player', 'L'], ['put', 'uncle', { x: 148, y: 138 }], ['face', 'uncle', 'R'], ['put', 'shiguang', { x: 184, y: 138 }], ['face', 'shiguang', 'L'],
          ...crew(p, [[130, 138, 'R'], [202, 138, 'L'], [220, 140, 'L'], [118, 172, 'R'], [138, 174, 'R'], [158, 174, 'R'], [178, 174, 'L'], [198, 174, 'L'], [218, 172, 'L']], ['shiguang'])]]]]; }]], 'with'],
        [/照舊多擺了一副/, [['item', 'lian', 'bowl', 3]]],
        [/今年是不是有人坐了呀/, [['face', 'lian', 'player']]],
        UNDER237(/這個位子我看了一千多年/, [['put', 'shiguang', { x: 184, y: 138 }], ['face', 'shiguang', 'L'], ['bow', 'shiguang']]),   // v237：大家一個一個開口是圖（end_fin），誰在客棧就畫誰
        [/碗盤疊得老高/, [['put', 'p:g1stackT', { x: 110, y: 156 }], ['item', 'uncle', 'wine', 4], ['face', 'uncle', 'L']]],
        [/第一個喊著要添飯的/, [['droop', 'uncle', 2.4]]],
        [/帶我去看看他吧/, [['face', 'player', 'uncle'], ['emote', 'player', '淚', 2.6]]],
        [/到時候我們多帶一只碗/, [['nod', 'uncle']]],
        [/鍾晚走到門邊，把(她|他)那枚小銅鈴敲了一下/, [['time', 1430], ['seq', ['go', 'zhongwan', { x: 44, y: 158 }, { face: 'R', run: true }], ['item', 'zhongwan', 'token', 2.4], snd('bell'), ['put', 'p:g1ring', { x: 50, y: 148 }], ['face', ['uncle', 'player', 'shiguang'], 'L'], crewAct((id) => (id === 'zhongwan' ? ['wait', 0.1] : ['face', id, 'L']))]], 'with'],
        [/我替雲來客棧報這一年的最後一更/, [['bow', 'zhongwan']]],
        [/今晚我不睡，我要等到明天/, [['emote', 'zhongwan', '♪', 2]]],
        [/門口的燈，?我添過油了/, [lamp('haire', 4)]],
        [/我很高興。$|明年阿蓮會煮什麼菜|一千多年來，這是第一次|現在這個時辰|秋聲那丫頭還記得啊/, [['emote', 'shiguang', '♪', 2.6]]],
        [/子時過了，一月初一/, [['time', 5], ['flash', '#ffe8b0', 1.2], crewAct((id) => ['emote', id, '♪', 2]), ['jump', 'lian']]],
        // v238：拾光是戀人的那一年（story-07 的 nd-6-23-sg）：自己走出去、把門關上、敲兩下。先記下大家在哪裡，開門回來照原來的位子；鍾晚還站在門口，先讓開
        [/自己走到門外，把門關上/, [['call', () => {
          KEEP238 = Stage140.S.ents.filter((e) => e.id && !e.gone && (e.id === 'uncle' || CREW.includes(e.id) || /^p:g1(long|stackT)$/.test(e.id)) && !['player', 'shiguang'].includes(e.id)).map((e) => { const q = e.id === 'zhongwan' && CREWAT.zhongwan; return [e.id, q ? q[0] : Math.round(e.x), q ? q[1] : Math.round(e.y), /^p:/.test(e.id) ? '' : 'L']; });
          const all = KEEP238.map((q) => q[0]).filter((id) => !/^p:/.test(id));
          return [alone238('player', 'shiguang', ...all), ...(ent('zhongwan') ? [['go', 'zhongwan', { x: 70, y: 146 }, { face: 'L' }]] : []),
            ['seq', ['go', 'shiguang', { x: 206, y: 152 }, { pass: true }], ['go', 'shiguang', { x: 96, y: 160 }, { pass: true }], ['out', 'shiguang', { to: 'door' }], ['wait', 0.4], ['scene', 'front', { shiguang: { x: 160, y: 139, face: 'R', back: true } }, 6], noUm238, ['wait', 0.7], snd('knock')],
            ['seq', ['wait', 1], ['call', () => [...all.map((id) => ['face', id, 'L']), ['face', 'player', 'L'], ...(ent('lian') ? [['emote', 'lian', '?', 1.6]] : [])]]]]; }]], 'with'],
        [/屋簷上滑下來一團雪/, [['snowdrop', 110, 139], ['droop', 'shiguang', 2.4]], 'with'],
        [/今天我想聽你說一次/, [['nod', 'shiguang']], 'with'],
        [/你把門打開。拾光站在雪地裡/, [['call', () => { const all = KEEP238.map((q) => q[0]).filter((id) => !/^p:/.test(id)), odd = all.filter((_, i) => i % 2), even = all.filter((_, i) => !(i % 2));
          return [['seq', ['go', 'shiguang', { x: 172, y: 145 }, { slow: true, face: 'L' }], ['put', 'p:sgdoor', { x: 160, y: 130 }], ['put', 'player', { x: 154, y: 135 }], noUm238, ['face', 'player', 'R'], ['emote', 'shiguang', '♥', 2], ['wait', 1.8],
            ['scene', 'f1', at238([...KEEP238, ['player', 60, 158, 'R'], ['shiguang', 42, 162, 'R']]), 8], ['jump', even, { gap: 0.15 }], ['emote', odd, '♪', 2.4], snd('cheer', 0.7), ['wait', 0.6], ['jump', odd, { gap: 0.15 }]]]; }]], 'with'],
        [/雲來客棧，明天照常開門/, [['scene', 'front', {}, 15], ['wait', 1.2]], 'with'],
      ];

      // 叔父回來那一晚的麵：主結局、真結局都用這一段（布包、下麵、兩碗麵、吃完）
      const NOODLE = [
        [/叔父從行囊最底下拿出一個布包|從行囊最底下拿出一個布包/, [['seq', ['cut', sitAt('uncle', 'W', 0), ['call', () => { const q = tab('W'); return [['put', 'player', { x: q.x + 50, y: Math.max(142, q.y + 20) }], ['face', 'player', 'L']]; }]], ['item', 'uncle', 'bundle', 2], ['wait', 1.4], onTab('p:g1bowl', 'W')]], 'with'],
        [/不知道該怎麼跟你說/, [['droop', 'uncle', 2]]],
        [/爹沒有跟你一起回來/, [['droop', 'player', 2.4]]],
        [/我爹？他現在在哪裡/, [['emote', 'player', '!', 1.8]]],
        [/前一天晚上走的，走得很平靜|眉頭都沒皺一下/, [crewAct((id) => ['droop', id, 2.6])]],
        [/灶門要往左邊推/, [['face', 'uncle', 'player']]],
        [/我連他的聲音都沒有聽過|我叫過他一聲爹/, [['emote', 'player', '淚', 3]]],
        [/忽然就笑了/, [['nod', 'uncle']]],
        [/替他吃一碗你煮的麵/, [['nod', 'player']]],
        [/你走進灶房下麵/, [['seq', ['cut', ['put', 'player', { x: 284, y: 88 }], ['face', 'player', 'R'], ['put', 'p:g1pot', { x: 300, y: 72 }], ['call', () => ['lian', 'xue', 'jinling'].filter((id) => ent(id) && ent(id).x > 250).map((id, i) => ['put', id, { x: 264, y: 118 + i * 20 }])]], ['item', 'player', 'jar', 1], ['wait', 1.5], ['droop', 'player', 1], ['item', 'player', 'jar', 1]]], 'with'],
        [/你端出兩碗麵/, [['seq', ['cut', ['hide', 'p:g1pot'], ['hide', 'p:g1bowl'], ['call', () => { const q = tab('W'); return [['put', 'player', { x: q.x + 68, y: Math.max(148, q.y + 26) }]]; }]], ['item', 'player', 'bowl', 1.6], ['call', () => { const q = tab('W'); return [['go', 'player', { x: q.x + 50, y: Math.max(142, q.y + 20) }, { face: 'L' }]]; }], onTab('p:g1noodle', 'W')]], 'with'],
        [/^……鹹了/, [['item', 'uncle', 'bowl', 2]]],
        [/把整碗麵都吃完了/, [['item', 'uncle', 'bowl', 3], ['droop', 'uncle', 3], ['wait', 1.6]]],
        [/爹這個字，?我(總共只叫過[一兩]次|到最後都沒有當面叫過)/, [['emote', 'player', '淚', 3.6]]],
      ];

      return [
        SEDAN,
        // ---------- 主線的提示：兩三個人站在大堂裡說話，補幾個小動作（站位照自動規則） ----------
        { when: /阿蓮的腿還是軟的/, first: true, cue: [[/阿蓮的腿還是軟的/, [['tremble', 'lian', 1.2]]], [/連他們叫什麼名字我都不知道|名字都沒報一個/, [['headshake', 'player']]], [/阿蓮可不敢端菜過去/, [['emote', 'lian', '汗', 2]]]] },
        { when: /兩邊的話都聽完了/, first: true, cue: [[/兩個人都只講自己那一邊|都只挑自己那一邊的講/, [['droop', 'player', 1.8]]], [/那就去荒山的林子和墓地走走/, [['nod', 'player']]], [/那三天荒山那邊打得最兇|那三天就數荒山那邊打得最兇/, [['emote', 'lian', '汗', 2]]]] },
        { when: /殘譜只能說明爺爺的湯沒有問題/, first: true, cue: [[/殘譜只能說明/, [['item', 'lian', 'book', 2.4]]], [/我爹的帳本都鎖在書房裡/, [['droop', 'jinling', 2]]], [/哼，誰勉強了/, [['emote', 'jinling', '怒', 1.6], ['face', 'jinling', 'L']]]] },
        { when: /這封家書的落款，是鎮北將軍/, first: true, cue: [[/這封家書的落款/, [['item', 'player', 'paper', 3]]]] },
        { when: /天上那道金色的裂痕，阿蓮抬頭看得/, first: true, cue: [[/阿蓮抬頭看得/, [['droop', 'lian', 1.6]]], [/站在地上看不清楚/, [['headshake', 'player']]]] },
        { when: /^少掌櫃，你在聽什麼？/, first: true, cue: [[/有鐘聲，從/, [['call', () => { try { Amb180.cueOne('bell', 0.4); } catch (e) { Dbg.err(e, 'v198bell'); } }], ['face', 'player', 'L'], ['wait', 1.2]]], [/少掌櫃是不是累了/, [['emote', 'lian', '?', 1.8]]]] },
        // ---------- 蝕歲龍現身、同一條水的兩頭 ----------
        X(/櫃檯上的更漏忽然停了一息|櫃檯上的更漏忽然停了一下/, 'f1', 1290, {}, () => [hideAll, ['put', 'p:g1clep', { x: 86, y: 174 }], ['put', 'player', 'desk'], ['face', 'player', 'R'], ['put', 'shiguang', { x: 150, y: 146 }], ['face', 'shiguang', 'L']], [
          [/走到你面前/, [['emote', 'shiguang', '!', 1.4], ['go', 'shiguang', { x: 112, y: 152 }, { face: 'L', d: 0.8 }], ['put', 'p:g1ring', { x: 86, y: 160 }]], 'with'],
          [/時辰還會不見/, [['emote', 'player', '?', 1.6]]],
          [/是蝕歲龍/, [['emote', 'player', '!', 1.4]]],
          [/偷吃一點漏出來的時辰/, [['item', 'shiguang', 'token', 0.6]]],
          [/才長成現在這麼大/, [['quake', 0.4, 0.8]]],
          [/等沙漏翻過去，也會被牠吃掉/, [['droop', 'player', 2]]],
          [/就剩這兩個晚上了/, [['nod', 'shiguang']]],
          [/重新來過/, [['droop', 'shiguang', 2]]],
          [/只剩更漏一滴一滴地響/, [['put', 'p:g1ring', { x: 86, y: 160 }], ['face', 'player', 'R'], ['wait', 1.4]]],
          [/也會把聲音送到你那裡/, [['bow', 'shiguang']]]], { tag: 'last178' }),
        X(/拾光坐在櫃檯邊數更漏的水滴/, 'f1', 1290, {}, () => [hideAll, ['put', 'p:g1clep', { x: 86, y: 174 }], ['put', 'player', 'desk'], ['face', 'player', 'R'], ['put', 'shiguang', { x: 112, y: 152 }], ['face', 'shiguang', 'L']], [
          [/還差什麼/, [['emote', 'player', '?', 1.6]]],
          [/來得及/, [['nod', 'player']]],
          [/日子我會幫你數著/, [['nod', 'shiguang']]]], { tag: 'last178nov' }),
        X(/殷照夜還坐在西邊的老位子上/, 'f1', 1230, {}, () => [sitAt('yin', 'W', 0), ['put', 'haire', { x: 40, y: 160 }], ['put', 'player', { x: 130, y: 154 }], ['face', 'player', 'L']], [
          [/殷照夜還坐在西邊的老位子上/, [['item', 'yin', 'cup', 3], ['seq', lamp('haire', 1.6), ['wait', 0.6], ['call', () => [['seq', ['go', 'haire', at('W', 1), { face: 'L' }], ['sit', 'haire']]]], onTab('p:g1lampR', 'W')]], 'with'],
          [/怎麼，妳也想聽/, [['item', 'yin', 'cup', 2]]],
          [/歸墟哪來的海/, [['emote', 'yin', '?', 1.6]]],
          [/海眼的水忽然多了/, [['droop', 'haire', 2]]],
          [/又把酒杯放回了桌上/, [['item', 'yin', 'cup', 4], ['emote', 'yin', '!', 1.4], ['go', 'player', { x: 120, y: 144 }, { face: 'L' }]]],
          [/一邊渴死，一邊淹死/, [['droop', 'yin', 2.4]]],
          [/有很多沒有回來/, [['droop', 'haire', 2.4]]],
          [/也有很多沒有長大/, [['droop', 'yin', 2.4]]],
          [/海若把燈往桌子中間挪了挪/, [['seq', ['item', 'yin', 'wine', 1.4], ['wait', 1.2], ['item', 'haire', 'cup', 4], ['wait', 0.6], ['hide', 'p:g1lampR'], onTab('p:g1lamp', 'W')]]]], { tag: 'gx178' }),
        X(/圍在大堂裡等你開口/, 'f1', 420, {}, (p) => [['put', 'player', { x: 140, y: 152 }], ['face', 'player', 'R'], ...crew(p, HALL)], [
          [/守護靈倒了/, [crewAct((id) => ['emote', id, '!', 1.4])]],
          [/明年就是明年了/, [['jump', 'lian']]],
          [/吾就說嘛/, [['jump', 'lubu']]],
          [/我每到年底就把燈油添滿/, [lamp('haire')]],
          [/等最後一粒砂落下來/, [['nod', 'player']]],
          [/我先替(他|她)留一副碗筷/, [['item', 'lian', 'bowl', 2.4]]]], { tag: 'sisui179' }),
        // 新一輪：海若來的那天早上，拾光正在擦更漏
        X(/海若提著燈走進大堂/, 'f1', 400, {}, () => [hideAll, ['put', 'p:g1clep', { x: 88, y: 174 }], ['put', 'player', { x: 150, y: 154 }], ['face', 'player', 'L'], ['put', 'shiguang', 'desk'], ['face', 'shiguang', 'R']], [
          [/海若提著燈走進大堂/, [['item', 'shiguang', 'paper', 2], ['seq', ['in', 'haire', { x: 44, y: 158 }], ['emote', 'haire', '!', 1.6], lamp('haire', 3)]], 'with'],
          [/^……拾光/, [['face', 'shiguang', 'L']]],
          [/^妳記得/, [['emote', 'shiguang', '!', 1.6]]],
          [/好久不見/, [['go', 'haire', { x: 58, y: 148 }, { face: 'R' }]]],
          [/不用我從/, [['emote', 'shiguang', '淚', 2.6]]],
          [/你們認識/, [['emote', 'player', '?', 1.6]]],
          [/我們兩個會替你記著/, [['face', 'haire', 'player'], ['nod', 'shiguang']]]]),
        // 說出湯勺的事：步千山剛好走進門，最後把信放進灶裡燒掉
        X(/拾光把大家叫到櫃檯前面。(他|她)手裡拿著抹布/, 'f1', 400, {}, (p) => [['put', 'player', { x: 144, y: 152 }], ['face', 'player', 'L'], ['put', 'shiguang', 'desk'], ['face', 'shiguang', 'R'], ...crew(p, [[164, 146, 'L'], [118, 144, 'L'], [186, 154, 'L'], [128, 168, 'L'], [206, 148, 'L']], ['shiguang'])], [
          [/抹布，擰了又擰/, [['item', 'shiguang', 'paper', 2.4], ['droop', 'shiguang', 1.6]]],
          [/只能把它敲碎/, [crewAct((id) => ['emote', id, '!', 1.4])]],
          [/門口有人咳了一聲/, [['in', 'buqian', { x: 46, y: 160 }, { face: 'R' }], ['face', 'player', 'L'], ['face', 'shiguang', 'L']], 'with'],
          [/畫輿圖的，想住店/, [['bow', 'buqian']]],
          [/傳說三千年前，凡間有個廚子/, [['item', 'buqian', 'bowl', 2]]],
          [/確實沒倒/, [['emote', 'buqian', '汗', 2]]],
          [/^我見過(他|她)/, [['emote', 'player', '!', 1.4], ['face', 'player', 'haire']]],
          [/跟我要了一碗燈塔上煮的粥/, [lamp('haire')]],
          [/我等了三百年/, [['droop', 'haire', 2]]],
          [/^……現在等到了|現在等到了/, [['nod', 'player']]],
          [/吾去把那把勺子搶過來/, [['jump', 'lubu']]],
          [/搶來的不行/, [['headshake', 'haire']]],
          [/寫給神仙的信，都是用燒的/, [['item', 'mo', 'paper', 2]]],
          [/放進灶裡燒了/, [['seq', ['item', 'player', 'paper', 1.8], ['wait', 1], ['cut', ['put', 'player', { x: 284, y: 88 }], ['face', 'player', 'R']], ['put', 'p:g1smoke', { x: 300, y: 73 }], ['wait', 1.4]]], 'with'],
          [/這一桌都不能輸/, [['nod', 'player']]]], { tag: 'spoon179' }),

        // ---------- 最終主線「沙漏之外」 ----------
        X(/你正在櫃檯後面對帳|這回一個字一個字/, 'f1', undefined, {}, () => [hideAll, ['hide', 'lian'], ['put', 'player', 'desk'], ['face', 'player', 'R']], [
          [/你正在櫃檯後面對帳/, [['item', 'player', 'book', 2.6]]],
          [/這回一個字一個字/, [['go', 'player', 'inside', { face: 'L' }]]],   // v202：現在播的是這一句（story-08 的 Keep85.voiceLines）：正要去開門
          [/你聽得到我的聲音嗎/, [['put', 'p:g1ring', { x: 150, y: 110 }], ['emote', 'player', '!', 1.6]]],
          [/救救我/, [['put', 'p:g1ring', { x: 150, y: 110 }], ['quake', 0.3, 0.6]]],
          [/^……誰/, [['go', 'player', { x: 128, y: 146 }, { face: 'R' }]]],
          [/大堂裡沒有別人/, [['seq', ['face', 'player', 'L'], ['wait', 0.7], ['face', 'player', 'R']]]],
          [/你在跟誰說話/, [iff('lian', ['seq', ['show', 'lian', { x: 252, y: 166 }], ['go', 'lian', { x: 168, y: 150 }, { face: 'L' }]])], 'pre'],
          [/對帳對得太晚了/, [['headshake', 'player']]],
          [/看起來都像鬼畫符/, [['emote', 'lian', '♪', 1.4]]],
          [/你揉揉耳朵/, [['go', 'player', 'desk', { face: 'R' }]]]]),
        X(/我昨天看到「我」了。另一個我，在擦同一張桌子/, 'f1', undefined, {}, (p) => { const late = p.lines.some((l) => /門口飄來一股燈油的味道/.test(String(l[1]))); return [['put', 'player', { x: 140, y: 152 }], ['face', 'player', 'R'], ...crew(p, HALL, late ? ['haire'] : [])]; }, [
          [/在擦同一張桌子/, [['item', 'lian', 'paper', 1.8]]],
          [/另一個呂布/, [['emote', 'lubu', '怒', 1.8]]],
          [/在下也撞見另一個在下/, [['item', 'mo', 'book', 2.6]]],
          [/正在做同樣的事/, [['item', 'mohui', 'token', 3]]],
          [/門口那盞燈昨晚晃了一整夜/, [lamp('haire', 4), ['quake', 0.3, 0.6]]],
          [/門口飄來一股燈油的味道/, [['in', 'haire', { x: 46, y: 158 }, { face: 'R' }], ['face', 'player', 'L'], lamp('haire', 4)], 'with'],
          [/每一年剛見面都是這樣/, [['bow', 'haire']]],
          [/想待在你們身邊看著/, [['go', 'haire', { x: 64, y: 146 }, { face: 'R' }]]],
          [/(他|她)沒有在哭/, [['emote', 'player', '!', 1.6]]],
          [/那樣的冬天，我沒有過過啊/, [['droop', 'player', 2]]],
          [/先開門吧/, [['nod', 'player']]]]),
        // 步千山一邊數一邊進門
        X(/竹筒裡插滿了捲起來的紙。(他|她)一邊進門|筒裡插滿了捲起來的紙/, 'f1', undefined, {}, () => [['put', 'player', 'desk'], ['face', 'player', 'L'], ['put', 'haire', { x: 120, y: 150 }], ['face', 'haire', 'L']], [
          [/嘴裡一邊數著數/, [['in', 'buqian', { x: 50, y: 158 }, { slow: true, face: 'R' }]], 'with'],
          [/上房一間，先住十天/, [['bow', 'buqian']]],
          [/都在這些紙上/, [['item', 'buqian', 'paper', 2.4]]],
          [/這個人，?我沒有見過/, [['emote', 'haire', '…', 1.6]]],
          [/新客人嘛，沒見過/, [['face', 'player', 'R'], ['emote', 'player', '?', 1.4]]],
          [/裡面沒有他/, [['face', 'haire', 'buqian']]],
          [/越寫越覺得奇怪/, [['item', 'player', 'book', 3], ['droop', 'player', 1.6]]],
          [/跟以前對不上了/, [['face', 'player', 'L'], ['item', 'buqian', 'paper', 2]]],
          [/又數了一遍台階/, [['out', 'buqian', { to: 'stairs' }]]]]),
        // 向步千山打聽：把輿圖攤在桌上
        X(/掌櫃的是來問步數的/, 'f1', undefined, {}, () => [sitAt('buqian', 'W', 0), sitAt('player', 'W', 1), iff('haire', ['put', 'haire', { x: 130, y: 146 }], ['face', 'haire', 'L'])], [
          [/在下把圖攤開給你看/, [['item', 'buqian', 'paper', 1.4], ['seq', ['wait', 0.8], onTab('p:g1map', 'W')]]],
          [/三千零四十一步/, [['droop', 'player', 1.6]]],
          [/數錯了吧/, [['emote', 'player', '?', 1.6]]],
          [/只數錯過一次/, [['headshake', 'buqian']]],
          [/在下沒敢進去/, [['tremble', 'buqian', 1]]],
          [/才「想起來」這裡有個鎮/, [['emote', 'player', '!', 1.6]]],
          [/那種地方大概很暗/, [lamp('haire')]],
          [/這張圖就拿去/, [['hide', 'p:g1map'], ['seq', ['item', 'buqian', 'paper', 0.9], ['wait', 0.9], ['item', 'player', 'paper', 3]]]],
          [/一步一步數給你聽/, [['nod', 'player']]]]),
        // 找到時砂以後的早上：大家圍著少掌櫃
        ...[[/你把迴廊裡的事說給大家聽/, [[/要去哪裡找呀/, [['emote', 'lian', '?', 1.6]]], [/那個聲音也看不到外面/, [['headshake', 'player']]], [/等著聽就好/, [lamp('haire')]], [/這幾天多記一點/, [['item', 'shenyan', 'paper', 2]]], [/貪吃就好辦了/, [['jump', 'lian']]]]],
          [/迴廊裡有一個聲音，(他|她)記得你們每一輪|迴廊裡有個聲音/, [[/那鍋湯到底放薑了沒有/, [['emote', 'lian', '?', 1.6]]], [/是我輸了/, [['droop', 'player', 1.4]]], [/我就知道/, [['jump', 'lian']]], [/我在燈塔上記了三百年/, [lamp('haire')]], [/從頭到尾，就(他|她)一個/, [['droop', 'haire', 2.2]]], [/吾輸給劍無歸的次數/, [['emote', 'lubu', '汗', 2]]], [/不用(他|她)記。我記得/, [['face', 'yan', 'lubu']]]]],
          [/等沙漏停了，日子就走得到除夕/, [[/明天，沒想過/, [['item', 'zhongwan', 'token', 2.4]]], [/就請妳來報/, [['nod', 'player'], ['emote', 'zhongwan', '!', 1.4]]], [/難怪歸墟的燈照不到它/, [lamp('haire')]], [/俺不懂/, [['emote', 'aniu', '?', 1.8]]], [/它只管翻沙漏/, [['item', 'mohui', 'token', 2.4]]], [/做一件隔年還算數的事/, [crewAct((id) => ['nod', id])]]]],
          [/你把窗外看到的事告訴了大家/, [[/還沒有人動勺子/, [crewAct((id) => ['droop', id, 2.6])]], [/我們都是被人當成戲在看/, [['emote', 'qing', '怒', 1.8]]], [/不會太壞吧/, [['face', 'lian', 'player']]], [/有人在看吾/, [['jump', 'lubu']]], [/沒有人接話/, [crewAct((id) => ['droop', id, 2])]], [/都是從頭查起/, [['droop', 'shenyan', 2.4]]], [/守燈的人懂/, [lamp('haire')]], [/我也捨不得|燈捨不得熄/, [['droop', 'haire', 2.4]]], [/要動手，?就趁現在/, [crewAct((id) => ['nod', id])]]]],
          [/你把拾光的事告訴了大家/, [[/我從來沒想過呀/, [['droop', 'lian', 1.8]]], [/(他|她)全都記得嗎|的事，?(他|她)全都記得/, [['emote', 'haire', '!', 1.6]]], [/燈塔上就剩我一個人/, [lamp('haire')]], [/說一聲辛苦了/, [['emote', 'haire', '淚', 2.6]]], [/把那個守護靈打倒/, [['jump', 'lubu']]], [/等打完了，請(他|她)上來吃飯/, [['item', 'lian', 'bowl', 2.6]]]]],
        ].map(([when, cue]) => X(when, 'f1', undefined, {}, (p) => [['put', 'player', { x: 140, y: 152 }], ['face', 'player', 'R'], ...crew(p, HALL)], cue)),
        // 贏了食仙的那一夜：湯勺放在空碗裡
        X(/(他|她)把那把湯勺擦了擦，放在你剛才端上來的空碗裡|擱在你剛才端上來/, 'f1', 1290, {}, () => [hideAll, sitAt('o:雲中食仙', 'W', 0), sitAt('player', 'W', 1), ['put', 'haire', { x: 48, y: 154 }], ['face', 'haire', 'R']], [
          [/放在你剛才端上來的空碗裡/, [['item', 'o:雲中食仙', 'paper', 1.4], ['seq', ['wait', 1.2], onTab('p:g1spoon', 'W')]]],
          [/願賭服輸/, [['face', 'o:雲中食仙', 'player']]],
          [/前輩早就知道了/, [['emote', 'player', '?', 1.6]]],
          [/一年也沒漏/, [['nod', 'o:雲中食仙']]],
          [/那是喝湯用的/, [['hide', 'p:g1spoon'], ['item', 'player', 'bowl', 3]]],
          [/食仙站起來要走，經過海若身邊/, [['go', 'o:雲中食仙', { x: 66, y: 148 }, { face: 'L' }]]],
          [/鹹了一點|老掌櫃見你直喝水/, [['emote', 'haire', '!', 1.6]]],
          [/妳沒白等，老夫也沒白等/, [['bow', 'haire'], ['nod', 'o:雲中食仙', { d: 0.6 }]]],
          [/(他|她)走出門口以後|他走出門口/, [['seq', ['out', 'o:雲中食仙'], ['go', 'player', { x: 112, y: 146 }, { face: 'L' }]]], 'with']], { tag: 'nightLines' }),
        // 拾光上門（一月初一，門口）
        X(/門口站著一個砂金色頭髮的人/, 'front', 430, {}, () => [['put', 'player', { x: 174, y: 149 }], ['face', 'player', 'L'], ['put', 'shiguang', { x: 139, y: 148 }], ['face', 'shiguang', 'R']], [
          [/你剛掛好招牌|你剛把招牌掛好/, [['droop', 'shiguang', 2], ['seq', ['wait', 0.6], ['emote', 'player', '!', 1.4]]], 'with'],
          // v237：第一次見到拾光那幾句是圖（meet_shiguang），喝茶換到大堂
          UNDER237(/我不是來住店的/, [['put', 'player', { x: 172, y: 151 }], ['put', 'shiguang', { x: 138, y: 150 }], ['put', 'lian', { x: 155, y: 143 }], ['face', ['player', 'lian'], 'L'], ['face', 'shiguang', 'R']]),
          [/這杯茶，我在底下看你們喝了/, [['call', () => { const q = at('N', 1); return [['seq', ['scene', 'f1', { shiguang: { ...q, face: 'L', pose: 'sit' }, lian: { x: 150, y: 150, face: 'L' }, player: { x: 130, y: 154, face: 'L' } }, 440], ['item', 'shiguang', 'cup', 4]]]; }]], 'pre'],
          [/初次見面|好久不見|第[一二三四五六七八九十百]+次/, [['bow', 'shiguang']]],
          [/我們見過嗎|(你|妳)是從哪裡來的/, [['go', 'player', { x: 171, y: 150 }, { face: 'L' }], ['emote', 'player', '?', 1.6]]],
          [/該多擺一副碗筷|外面冷，先進來喝杯茶/, [['call', () => (ent('lian') ? [] : [['in', 'lian', { x: 154, y: 143 }, { from: 'door', face: 'L' }]])]], 'pre'],
          [/說好的事，我會做到/, [['nod', 'shiguang']]],
          [/這杯茶很好喝/, [['item', 'shiguang', 'cup', 2.6]]],
          [/跟一個已經忘記的人/, [['droop', 'shiguang', 2]]],
          [/「拾光」加入了/, [['call', () => (Stage140.S.scene === 'f1' ? [['nod', 'shiguang'], ['jump', 'lian'], ['emote', 'lian', '♪', 2]] : ['lian', 'player', 'shiguang'].filter((id) => ent(id)).map((id, i) => ['out', id, { to: 'door', d: i * 0.5 }]))]]]]),

        // ---------- 林家沉冤 ----------
        // 金大福搖著扇子進門；湯勺掉在地上；阿蓮一個人待在灶房
        X(/一頂描金轎子停在客棧門口/, 'f1', 560, {}, () => cast([['lian', 262, 158, 'L'], ['player', 128, 152, 'L']]), [
          [/一頂描金轎子停在客棧門口/, [['in', 'qian', { x: 50, y: 158 }, { slow: true, face: 'R' }]], 'with'],
          [/縣城金鼎樓的東家/, [['item', 'qian', 'token', 2]]],
          [/你把這間店讓給金鼎樓/, [['item', 'qian', 'coin', 3]]],
          [/阿蓮手中的湯勺掉在地上/, [['quake', 0.25, 1], snd('bell', 0.6), ['tremble', 'lian', 1.8], ['emote', 'lian', '!', 1.6]]],
          [/客棧不賣。請回吧/, [['go', 'player', { x: 112, y: 148 }, { face: 'L' }]]],
          [/這一年還長得很呢/, [['face', 'qian', 'L']]],
          [/阿蓮一個人待在廚房裡/, [['seq', ['out', 'qian'], ['wait', 0.6], ['cut', ['hide', 'qian'], ['put', 'lian', { x: 286, y: 92 }], ['face', 'lian', 'R'], ['put', 'player', { x: 256, y: 150 }], ['face', 'player', 'R'], ['put', 'p:g1smoke', { x: 300, y: 73 }]], ['droop', 'lian', 2.6]]], 'with'],
          [/那個人，?阿蓮見過/, [['go', 'player', { x: 264, y: 112 }, { face: 'R' }], ['face', 'lian', 'player']]],
          [/^那天之後，林家就/, [['emote', 'lian', '淚', 3], ['droop', 'lian', 2]]],
          [/正好，我們慢慢查/, [['hide', 'p:g1smoke'], ['nod', 'player']]]]),
        X(/踢館的隔天清晨，金鈴又出現在客棧門口/, 'f1', 400, {}, () => cast([['jinling', 38, 160, 'R'], ['lian', 142, 150, 'L'], ['player', 79, 154, 'L']]), [
          [/我有一件事想問/, [['go', 'jinling', { x: 58, y: 148 }, { face: 'R' }]]],
          [/是林家的「游龍片」吧/, [['emote', 'lian', '!', 1.6]]],
          [/我爹的書房裡有一本冊子/, [['item', 'jinling', 'book', 2.4]]],
          [/我姓林，林家還沒有絕後/, [go('lian', 112, 148, 'L')], 'pre'],
          [/金鈴張了張嘴，轉身就走/, [['seq', ['go', 'jinling', { x: 38, y: 162 }], ['face', 'jinling', 'R'], ['wait', 1], ['out', 'jinling']]], 'with']]),
        // 沈硯遞完狀紙回來
        X(/沈硯就替阿蓮寫好了?狀紙/, 'f1', 420, {}, () => [['hide', 'shenyan'], ...cast([['player', 79, 154, 'L'], ['lian', 124, 150, 'L']])], [
          [/客棧還沒開門，.{1,5}就回來了/, [['in', 'shenyan', { x: 50, y: 158 }, { face: 'R' }]], 'with'],
          [/狀紙遞上去了/, [['nod', 'shenyan'], ['emote', 'lian', '!', 1.6]]],
          [/證據都要找齊|要在十月初五以前找齊/, [['item', 'shenyan', 'book', 2.4]]]]),
        // 沈硯不在：你陪阿蓮去遞狀紙，一起從門口走回來
        X(/你就陪阿蓮去縣衙遞了狀紙/, 'f1', 420, {}, () => [['hide', ['player', 'lian']]], [
          [/客棧開門以前，你們已經回來了/, [['in', ['player', 'lian'], [{ x: 118, y: 152 }, { x: 92, y: 146 }], { gap: 0.5, face: 'R' }], ['seq', ['wait', 2.6], ['face', 'player', 'L'], ['droop', 'lian', 1.8]]], 'with'],
          [/知縣把案子排在十月初五升堂/, [['item', 'player', 'paper', 3], ['nod', 'lian', { d: 1 }]]]]),
        // 贏了總管：臨走前塞一個油紙包；已經拿到存檔的，只跟阿蓮說一句
        X(/塞給你一個油紙包/, 'f1', undefined, {}, () => zongguan([['o:御膳房總管', 112, 148, 'R'], ['player', 140, 150, 'L'], ['lian', 186, 150, 'L']]), [
          [/塞給你一個油紙包/, [['give', 'o:御膳房總管', 'player', 'bundle']]],
          [/咱家當年在御膳房當差/, [['droop', 'o:御膳房總管', 2.4]]],
          [/獲得證據「御膳房存檔」/, [['item', 'player', 'paper', 3], ['out', 'o:御膳房總管']]]]),
        X(/御膳房總管臨走前，看/, 'f1', undefined, {}, () => zongguan([['o:御膳房總管', 262, 106, 'R'], ['lian', 284, 88, 'R'], ['player', 236, 160, 'R']]), [
          [/看阿蓮把一塊豆腐切完/, [['loop', 'lian', 'k_dough'], ['seq', ['wait', 1.2], ['nod', 'o:御膳房總管'], ['wait', 0.8], ['loop', 'lian', null], ['face', 'lian', 'L'], ['bow', 'lian']]]]]),
        // 御膳房總管臨走前回頭看阿蓮
        X(/御膳房總管臨走前看了阿蓮一眼/, 'f1', undefined, {}, () => zongguan([['o:御膳房總管', 84, 146, 'R'], ['lian', 128, 150, 'L'], ['player', 150, 156, 'L']]), [
          [/御膳房總管臨走前看了阿蓮一眼/, [['emote', 'lian', '!', 1.6, { d: 0.6 }], ['seq', ['wait', 1.6], ['go', 'o:御膳房總管', { x: 44, y: 160 }], ['face', 'o:御膳房總管', 'R'], ['wait', 0.8], ['out', 'o:御膳房總管']]], 'with'],
          [/夜裡的桃溪夜市有個舊書攤/, [['face', 'player', 'lian'], ['droop', 'lian', 1.8]]]]),
        // 六月初四深夜：後門
        X(/有人砰砰地拍客棧的後門|回了金鼎樓一趟|一個人回了縣城/, 'f1', 1410, {}, () => [['put', 'player', { x: 262, y: 150 }], ['face', 'player', 'R'], ...cast([['lian', 286, 92, 'R']]), ['put', 'p:g1pot', { x: 300, y: 72 }], ['hide', 'jinling']], [
          [/有人砰砰地拍客棧的後門|回了金鼎樓一趟|一個人回了縣城/, [['call', () => { try { Synth.sfx('knock'); } catch (e) { Dbg.err(e, 'v198knock'); } }], ['quake', 0.4, 1.2], ['emote', ['player', 'lian'], '!', 1.4], ['go', 'player', { x: 264, y: 164 }, { face: 'R', d: 0.8 }]], 'with'],
          [/金鈴跌了進來/, [['seq', ['in', 'jinling', { x: 286, y: 170 }, { from: 'kitchen', run: true, face: 'L' }], ['kneel', 'jinling'], ['item', 'jinling', 'book', 3]]], 'with'],
          [/密室裡偷出來的/, [['tremble', 'jinling', 1.4]]],
          [/往湯裡下了藥/, [['emote', 'lian', '!', 1.6]]],
          [/^……爺爺/, [['emote', 'lian', '淚', 3]]],
          [/阿蓮把帳冊接過去/, [['stand', 'jinling'], ['seq', ['go', 'lian', { x: 282, y: 150 }, { face: 'R' }], ['give', 'jinling', 'lian', 'book']]], 'with'],
          [/是偷來的|根本就是從妳們家偷來的/, [['droop', 'jinling', 2.4]]],
          [/還是妳一路抱著跑來給阿蓮的/, [['face', 'lian', 'jinling'], ['item', 'lian', 'book', 2.4]]],
          [/讓我留下來/, [['bow', 'jinling']]],
          [/金鈴加入了/, [['hide', 'p:g1pot'], ['nod', 'player']]]]),
        // ---------- 古墓 ----------
        X(/一名佩刀的捕快大步走進客棧/, 'f1', 420, {}, () => [['hide', 'shenyan'], ['put', 'player', 'desk'], ['face', 'player', 'L'], ...cast([['xuan', 130, 148, 'L']]), ['call', () => [['put', 'o:喝早茶的住客', at('E', 0)], ['face', 'o:喝早茶的住客', 'R'], ['sit', 'o:喝早茶的住客'], ['item', 'o:喝早茶的住客', 'cup', 3]]]], [
          [/「啪」地把一張告示拍在櫃檯上/, [['seq', ['in', 'shenyan', { x: 56, y: 150 }, { run: true, face: 'R' }], ['quake', 0.3, 1.6], ['put', 'p:g1notice', { x: 82, y: 174 }], ['jump', 'o:喝早茶的住客'], ['emote', 'player', '!', 1.4]]], 'with'],
          [/縣衙捕快，沈硯/, [['item', 'shenyan', 'token', 2.4]]],
          [/客人不會嚇得把碗都扔了嗎/, [['emote', 'player', '汗', 2]]],
          [/一舉兩得|一樣東西兩種用處/, [['face', 'shenyan', 'o:喝早茶的住客'], ['tremble', 'o:喝早茶的住客', 1.2]]],
          [/替我多舀兩勺/, [['face', 'shenyan', 'player'], ['item', 'shenyan', 'bowl', 2]]],
          [/貧道前幾天還困在/, [['go', 'xuan', { x: 114, y: 148 }, { face: 'L' }]]],
          [/在那裡待了多久/, [['face', 'shenyan', 'xuan'], ['emote', 'shenyan', '!', 1.4]]],
          [/圍著貧道的全是殭屍/, [['tremble', 'xuan', 1]]],
          [/回頭一件一件說給我聽/, [['item', 'shenyan', 'book', 2.4]]],
          [/沈硯加入了/, [['bow', 'shenyan']]]]),
        X(/沈硯揹著一個人回到客棧/, 'f1', 900, {}, () => [['hide', ['shenyan', 'xuan']], ['put', 'player', { x: 122, y: 152 }], ['face', 'player', 'L']], [
          [/沈硯揹著一個人回到客棧/, [['in', 'shenyan', { x: 52, y: 154 }, { slow: true, face: 'R' }], ['in', 'xuan', { x: 42, y: 146 }, { slow: true, face: 'R', d: 0.2 }], ['emote', 'player', '!', 1.4, { d: 1.6 }]], 'with'],
          [/亂葬崗撿到的/, [['go', 'player', { x: 100, y: 146 }, { face: 'L' }], ['go', 'xuan', { x: 72, y: 146 }, { slow: true, face: 'R' }]]],
          [/無、無量天尊/, [['bow', 'xuan'], ['tremble', 'xuan', 1.4, { d: 0.5 }], ['kneel', 'xuan', { d: 1.4 }]]],
          [/配饅頭的那種/, [['emote', 'xuan', '汗', 2.4]]],
          [/端兩碗熱粥/, [['seq', go('lian', 118, 144, 'L'), ['give', 'lian', 'xuan', 'bowl']]]],
          [/玄塵加入了/, [['stand', 'xuan'], ['item', 'xuan', 'bowl', 2.4]]]]),
        // ---------- 青丘 ----------
        X(/門邊斜靠著一位美艷的女子/, 'f1', 1200, {}, () => cast([['jiu', 38, 160, 'R']]).concat([['put', 'player', 'desk'], ['face', 'player', 'L']]), [
          [/身後有條白色的尾巴一晃|尾巴一閃就不見了/, [['emote', 'player', '!', 1.6, { d: 0.6 }]]],
          [/還真是一點都沒變呢/, [['seq', ['face', 'jiu', 'L'], ['wait', 0.7], ['face', 'jiu', 'R']]]],
          [/是我眼花嗎/, [['emote', 'player', '?', 1.8]]],
          [/收留奴家一陣子/, [['go', 'jiu', { x: 58, y: 148 }, { face: 'R' }]]],
          [/頂多喝你兩壺好酒/, [['item', 'jiu', 'wine', 2.4]]],
          [/客房還沒收拾妥當/, [['emote', 'player', '汗', 2]]],
          [/靠窗那間在哪裡/, [['face', 'jiu', 'L']]],
          [/這幾年燈都沒亮過/, [['face', 'jiu', 'player']]],
          [/奴家還沒想好要不要見/, [['droop', 'jiu', 1.8]]],
          [/(她|他)轉身往樓上走，走之前卻望著門口|她轉身往樓上走/, [['seq', ['go', 'jiu', { x: 44, y: 150 }], ['face', 'jiu', 'L'], ['wait', 1.6], ['out', 'jiu', { to: 'stairs' }]]], 'with']]),
        // 月圓的屋頂
        X(/娘把你叫到屋頂上/, 'front', 1290, { wx: 'sunny' }, () => [['put', 'jiu', 'roof'], ['face', 'jiu', 'R'], ['call', () => { const e = ent('jiu'); return [['put', 'player', { x: e.x + 24, y: e.y }], ['face', 'player', 'L']]; }]], [
          [/她手中那壺酒/, [['item', 'jiu', 'wine', 5]]],
          [/底下關著一隻黑狐狸|有件事奴家一直沒跟你說/, [['face', 'jiu', 'player']]],
          [/^妳哥哥？那怎麼會/, [['emote', 'player', '!', 1.6]]],
          [/就下山吃人/, [['headshake', 'jiu']]],
          [/把奴家咬得只剩半條命/, [['droop', 'jiu', 2.4]]],
          [/在灶房掌勺呢/, [['nod', 'jiu']]],
          [/^我叔父？/, [['emote', 'player', '?', 1.8]]],
          [/這筆帳，牠一定還記著/, [['face', 'jiu', 'L'], ['wait', 0.8], ['face', 'jiu', 'R']]],
          [/奴家怕他回不來/, [['droop', 'jiu', 2.4]]],
          [/進林子的時候帶上奴家/, [['face', 'jiu', 'player']]],
          [/^好，一起去/, [['nod', 'player']]],
          [/現在他不用去了/, [['nod', 'jiu']]],
          [/一口氣喝掉半壺/, [['item', 'jiu', 'wine', 3]]],
          [/背過身去，好一會兒沒有出聲/, [['face', 'jiu', 'L'], ['droop', 'jiu', 3]]],
          [/陪奴家回祭壇看一眼/, [['face', 'jiu', 'player'], ['nod', 'player', { d: 1.2 }]]],
          [/九娘望著古林的方向/, [['face', ['jiu', 'player'], 'R'], ['item', 'jiu', 'wine', 2.6], ['wait', 1]]]]),
        // v220：打倒玄尾的隔天晚上（帶她去的、沒帶她去的）
        X(/靠窗那張桌子，她已經擦了三遍/, 'f1', 1290, {}, () => [hideAll, ['call', () => { const q = tab('W'); return [['put', 'jiu', { x: q.x + 26, y: q.y + 4 }], ['face', 'jiu', 'L'], ['loop', 'jiu', 'k_wipe']]; }], ['put', 'player', 'desk'], ['face', 'player', 'L']], [
          [/明早再擦/, [['call', () => { const q = tab('W'); return [['go', 'player', { x: q.x + 48, y: q.y + 16 }, { face: 'L' }]]; }]]],
          [/^不睏/, [['loop', 'jiu', null], ['droop', 'jiu', 2]]],
          [/開一壺酒來/, [['face', 'jiu', 'player'], ['nod', 'player', { d: 1 }]]],
          [/你去櫃檯拿了酒/, [['seq', ['cut', sitAt('jiu', 'W', 0), sitAt('player', 'W', 1), onTab('p:g1wine2', 'W')], ['item', 'jiu', 'cup', 5], ['wait', 0.6], ['face', 'jiu', 'L']]]]]),
        X(/打倒玄尾的事，從頭到尾說給九娘聽/, 'f1', 1290, {}, () => [hideAll, sitAt('jiu', 'W', 0), sitAt('player', 'W', 1)], [
          [/^牠說，青丘的月亮/, [['droop', 'jiu', 2.4]]],
          [/牠每次都要跟奴家搶/, [['face', 'jiu', 'L']]],
          [/不是說好要帶上奴家的嗎/, [['face', 'jiu', 'player'], ['emote', 'player', '汗', 2]]],
          [/陪奴家回祭壇看一眼/, [['nod', 'player']]]]),
        // v220：九月初五，靠窗那桌的一碗湯麵
        X(/胡九娘坐在靠窗那桌，酒都沒開/, 'f1', 1290, {}, () => [hideAll, sitAt('jiu', 'W', 0), onTab('p:g1wine2', 'W'), ['put', 'player', 'desk'], ['face', 'player', 'L']], [
          [/替奴家煮一碗湯麵/, [['nod', 'player']]],
          [/你把麵端過來/, [['seq', ['cut', ['hide', 'p:g1wine2'], ['call', () => { const q = tab('W'); return [['put', 'player', { x: q.x + 78, y: q.y + 46 }], ['face', 'player', 'L']]; }]], ['item', 'player', 'bowl', 1.4], ['call', () => { const q = tab('W'); return [['go', 'player', { x: q.x + 26, y: q.y + 12 }, { face: 'L' }]]; }], onTab('p:g1noodle1', 'W'), ['droop', 'jiu', 3]]], 'with'],
          [/端給奴家的就是這樣一碗/, [['face', 'jiu', 'player']]],
          [/妳後來怎麼沒留下來/, [['call', () => [['seq', ['go', 'player', at('W', 1), { face: 'L' }], ['sit', 'player']]]]]],
          [/奴家躲在樹後面沒出來/, [['droop', 'jiu', 2.4]]],
          [/替妳立了一座墳/, [['droop', 'player', 1.6]]],
          [/沒回來跟他說一聲/, [['droop', 'jiu', 2.4]]],
          [/肯老實跟你說才怪/, [['emote', 'jiu', '♪', 1.6]]],
          [/你可得幫奴家擋著|不能再拖了/, [['nod', 'player']]],
          [/連湯也喝了/, [['item', 'jiu', 'bowl', 3], ['droop', 'jiu', 3], ['wait', 1.4]]]]),

        // ---------- 節日早上的三樣小東西 ----------
        X(/元宵節，?鎮上一早就掛滿了燈謎/, 'market', 600, {}, () => cast([['o:藥鋪掌櫃', 168, 146, 'L'], ['player', 136, 160, 'R'], ['o:猜謎的書生', 196, 162, 'L'], ['o:看熱鬧的大嬸', 216, 156, 'L'], ['o:猜謎的老伯', 112, 164, 'R'], ['lian', 118, 150, 'R']]), [
          [/說誰猜中最後一題就歸誰/, [['item', 'o:藥鋪掌櫃', 'token', 3]]],
          [/台下猜了一圈/, [['emote', 'o:猜謎的書生', '?', 2], ['emote', 'o:看熱鬧的大嬸', '…', 2, { d: 0.3 }], ['emote', 'o:猜謎的老伯', '?', 2, { d: 0.6 }]]],
          [/是「重」字吧/, [['go', 'player', { x: 150, y: 158 }, { face: 'R' }]]],
          [/掌櫃一拍桌子，把頭獎遞了過來/, [['quake', 0.25, 0.8], ['jump', ['o:猜謎的書生', 'o:看熱鬧的大嬸', 'o:猜謎的老伯'], { gap: 0.15 }], ['give', 'o:藥鋪掌櫃', 'player', 'herb']]],
          [/得到「悟道丹」/, [['jump', 'player'], ['emote', 'lian', '♪', 1.6]]]], { tag: 'exp56_lantern' }),
        X(/青崖觀的小道童提著籃子下山/, 'f1', 420, {}, () => cast([['player', 118, 152, 'L'], ['lian', 142, 148, 'L']]), [
          [/客棧也有一罐/, [['in', 'o:小道童', { x: 50, y: 158 }, { face: 'R' }], ['seq', ['wait', 1.4], ['go', 'player', { x: 76, y: 146 }, { face: 'L' }], ['give', 'o:小道童', 'player', 'jar']]], 'with'],
          [/裡面是一顆悟道丹/, [['item', 'player', 'herb', 3]]],
          [/要多送一份/, [['bow', 'o:小道童']]],
          [/得到「悟道丹」/, [['out', 'o:小道童'], ['emote', 'player', '♪', 1.6]]]], { tag: 'exp56_laba' }),
        // ---------- 包場：開門前等在門口的客人 ----------
        X(/一位客人在開門前就等在門口，是/, 'front', 400, {}, (p) => { const l = p.lines.find((x) => Array.isArray(x) && x[0] !== 'narr' && x[0] !== 'player'), id = l && (typeof l[0] === 'object' ? 'o:' + l[0].name : l[0]); p.g1 = id; return [['put', id, { x: 186, y: 150 }], ['face', id, 'L'], ['put', 'player', 'door'], ['face', 'player', 'R']]; }, [
          [(l, i) => i === 0, [['go', 'player', { x: 150, y: 149 }, { face: 'R' }], ['call', () => [['bow', 'player']]]], 'with'],
          [(l, i) => i === 1, [['call', () => { const e = Stage140.S.ents.find((x) => /^o:/.test(String(x.id)) && !x.passer); return e ? [['bow', e.id]] : []; }]]],
          [/【包場委託/, [['call', () => { const e = Stage140.S.ents.find((x) => /^o:/.test(String(x.id)) && !x.passer); return e ? [['give', e.id, 'player', 'paper']] : []; }]]],
          [/包在我身上/, [['nod', 'player']]],
          [/(已接下|婉拒|走了|失望)/, [['call', () => { const e = Stage140.S.ents.find((x) => /^o:/.test(String(x.id)) && !x.passer); return e ? [['out', e.id, { to: 'R' }]] : []; }]]]]),

        // ---------- 年底：叔父回來的那一夜 ----------
        X(/桃溪鎮的屋簷一片/, 'front', 1230, { wx: 'snow' }, () => [['hide', 'player']], [
          [/桃溪鎮的屋簷一片/, [['wait', 1.4]]],
          [/門外傳來熟悉的腳步聲|踩得雪嘎吱嘎吱響/, [['seq', ['in', 'uncle', { x: 156, y: 150 }, { from: 'L' }], ['item', 'uncle', 'bundle', 1], ['wait', 0.6], ['out', 'uncle', { to: 'door' }]]], 'with'],
          [/，我回來了。/, [['call', () => [['seq', ['scene', 'f1', { player: { x: 124, y: 150 } }, 1230], ['call', () => { const p = Play140.P && Play140.P.cur; return [hideAll, ['face', 'player', 'L'], ...(p ? crew(p, [[148, 146, 'L'], [166, 158, 'L'], [184, 146, 'L'], [144, 168, 'L'], [204, 156, 'L'], [184, 168, 'L'], [222, 146, 'L']]) : []), ...(Fest196.av('lian') && !ent('lian') ? cast([['lian', 184, 146, 'L']]) : [])]; }], ['in', 'uncle', { x: 48, y: 156 }, { face: 'R' }], ['emote', 'player', '!', 1.6]]]]], 'pre'],
          [/像個當家的(男子漢|姑娘)|也結實了/, [['go', 'player', { x: 72, y: 148 }, { face: 'L' }], ['bow', 'player', { d: 1.2 }]]],
          [/赤焰谷|害我白擔心一整年/, [['item', 'uncle', 'bundle', 2]]],
          [/^……是你|是你叔父留下來的那一把|金鼎樓派你來請我回去/, [['go', 'jiu', { x: 110, y: 150 }, { face: 'L' }], ['emote', 'jiu', '…', 2]]],
          [/妳還活著？我在林子裡找了妳三天/, [['emote', 'uncle', '!', 1.8]]],
          [/那天晚上的燈籠是奴家點的/, [['emote', 'jiu', '♪', 1.4]]],
          [/傷口還疼嗎/, [['emote', 'uncle', '淚', 2]]],
          [/早就不疼了，傻瓜/, [['emote', 'jiu', '淚', 3], ['droop', 'jiu', 2]]],
          [/做的事，?叔父都記著呢|林家的事，?叔父都記著呢/, [['bow', 'lian']]],
          // v202：蘇嵐自己認花瓶的帳；斷過的舊鍋鏟
          [/樓上那只花瓶，?是我打破的/, [stepUp('qing', [['bow', 'qing']])]],
          [/花瓶嘛，再買就有/, [['face', 'uncle', 'R'], ['seq', ['wait', 0.6], ['emote', 'qing', '♪', 1.8], ['wait', 0.8], stepBack('qing')]]],
          [/灶房那把舊鍋鏟斷過一回/, [stepUp('tie')]],
          [/對不起，是我敲斷的/, [['droop', 'tie', 2.2]]],
          [/這道疤留著，別磨了/, [['nod', 'uncle'], ['seq', ['wait', 0.8], ['jump', 'tie'], ['wait', 0.8], stepBack('tie')]]],
          [/怎麼老站在你旁邊/, [['call', () => { const q = G.partner; return q && ent(q) ? [['go', q, { x: 91, y: 142 }, { face: 'L' }], ['emote', q, '♥', 2, { d: 0.8 }]] : []; }]]],
          [/哦——原來如此|原來是這樣/, [['jump', 'uncle'], ['emote', 'player', '汗', 2]]],
          ...NOODLE,
          // 續約
          [/老匾額裡的護陣已經喚醒了/, [['face', 'uncle', 'player']]],
          [/我可以放心交給你了/, [['bow', 'player']]],
          [/那明年換我出一趟遠門/, [['go', 'player', ['near', 'player', -8, 0], { face: 'L' }]]],
          [/椅子都還沒坐熱呢/, [['emote', 'uncle', '!', 1.6], ['jump', 'uncle']]],
          [/正好留下來替你盯著雲伯/, [['item', 'jiu', 'wine', 2.4]]],
          [/硬是要爬上去再把匾/, [scene('front', [['p:g1ladder', 170, 121], ['uncle', 176, 146, 'L'], ['player', 146, 150, 'R']], flow([['go', 'uncle', { x: 176, y: 122 }, { face: 'L' }], ['go', 'player', { x: 158, y: 146 }], ['face', 'player', 'R'], ['item', 'uncle', 'leaf', 2]]), 1300)], 'with'],
          UNDER237(/^大哥，今天也坐滿了/, [['put', 'uncle', { x: 184, y: 146 }], ['face', 'uncle', 'L'], ['put', 'player', { x: 158, y: 147 }], ['face', 'player', 'R']]),   // v237：擦匾額是圖（end_true）
          // 封脈：地窖口往下看
          [/叔父走到地窖口往下看了一眼/, [['seq', ['go', 'uncle', { x: 236, y: 166 }], ['droop', 'uncle', 2.4]], ['go', 'player', { x: 206, y: 162 }, { face: 'R', d: 0.4 }]]],
          [/我想請?讓鎮上的人以後不用再怕/, [['droop', 'player', 2]]],
          [/叔父陪你把店顧到最後一天/, [['nod', 'uncle']]],
          // 開脈：後院的菜長到膝蓋
          [/到後院站了一會兒/, [scene('farm', [['p:g1veg', 168, 140], ['uncle', 168, 150, 'L'], ['player', 140, 160, 'R']], [['seq', ['wait', 0.6], ['droop', 'uncle', 1.6]]], 1260)], 'with'],
          [/這菜長成這樣，晚上吃得完嗎/, [['item', 'uncle', 'herb', 2.6]]],
          [/叔父跟你一起關/, [['go', 'uncle', { x: 156, y: 156 }, { face: 'L' }]]],
          // 匾額散了、沒有顯過靈：兩個人站在門前看
          [/老匾額還掛在門楣上|叔父仰著頭看門楣/, [scene('front', [['uncle', 150, 150, 'R'], ['player', 176, 152, 'L']], [], 1290)], 'with'],
          [/店裡坐滿了，還有人站著吃麵/, [['emote', 'player', '淚', 2.6]]],
          [/還是鎮不住它|只能把井交給其中一邊|我連一句話都說不出來/, [['droop', 'player', 2.4]]],
          [/本來就不該讓你一個年輕人來扛|把灶熄了，?不丟臉/, [['go', 'uncle', ['near', 'player', -18, 0], { face: 'R' }]]],
          [/門上那塊匾額，?我要帶走/, [['nod', 'player']]],
          [/現在，?講不了了/, [['droop', 'uncle', 2.4]]],
          // 守著井，走不出鎮口
          [/一點反應也沒有/, [['headshake', 'uncle']]],
          [/只好折回來|全靠你自己的靈脈死死地壓著/, [['glow', 'player', '#7ad8e8', 2.4]]],
          [/井水就漲了起來/, [['droop', 'player', 2]]],
          [/我就留在店裡守著這口井吧/, [['nod', 'player']]],
          [/你爹當年也是這樣跟我說的/, [['droop', 'uncle', 2.2]]],
          [/叔父拿袖口去抹那塊舊招牌/, [scene('front', [['uncle', 158, 138, 'R'], ['player', 184, 150, 'L']], [['seq', ['back', 'uncle'], ['wait', 0.4], ['bow', 'uncle'], ['back', 'uncle']]], 1290)], 'with'],
          UNDER237(/^你吸一口氣，井水就往上升一寸/, [scene('xian_well', [['player', 122, 152, 'R', 'floor']], [], 1320)]),   // v237：一個人坐在井邊是圖（end_three）
          // v237：評價。叔父拉著你走到街對面回頭看店，圖是 rank1～rank5
          [/拉著你走到街對面，才停下來回頭看這間店/, [scene('front', [['uncle', 160, 138, 'R'], ['player', 148, 141, 'R']], flow([['go', 'uncle', { x: 172, y: 167 }, { pass: true, face: 'L' }], ['go', 'player', { x: 148, y: 168 }, { pass: true, face: 'R' }], ['wait', 0.2], ['back', ['uncle', 'player']]]), 1260)], 'with'],
          [/雲來客棧的燈油添了又添/, [['call', () => (Stage140.S.scene === 'front' ? [['out', ['uncle', 'player', ...(ent('jiu') ? ['jiu'] : [])], { to: 'door', gap: 0.5 }], ['hide', 'p:g1ladder']] : [['scene', 'front', {}, 1400]])], ['wait', 1.4]], 'with'],
          // 續約之後：初九早上刻界碑，初十晚上兩個人各坐一頭
          [/你拿著菜刀蹲在溪邊/, [scene('stele_snow', [['player', 146, 158, 'R', 'kneel'], ['wei', 104, 160, 'R'], ['yin', 212, 160, 'L']], [['item', 'player', 'blade', 5]], 480)], 'with'],
          [/燈不滅，門不關/, [['item', 'player', 'blade', 4]], 'with'],
          [/還會問我是不是抄錯了/, flow([['stand', 'player'], ['face', 'player', 'L'], ['headshake', 'wei']])],
          [/還會讓人刻在山門上/, [['face', 'player', 'R'], ['emote', 'yin', '♪', 1.8]]],
          // v237：兩碗麵是圖（end_ren）
          UNDER237(/你端著兩碗麵站在大堂中間/, [['call', () => [scene('f1', [['wei', at('E', 1).x, at('E', 1).y, 'L', 'sit'], ['yin', at('W', 0).x, at('W', 0).y, 'R', 'sit'], ['player', 140, 152, 'R']], [], 1230)]]]),
          [/兩碗一起上/, [['item', ['wei', 'yin'], 'bowl', 30]], 'with'],
          // 封脈、開脈之後的臘月初十
          // v237：鎮上的人在門口喝水、小孩跑去溪邊；喝茶、縫耳朵那幾句是圖（end_xian、end_mo）
          [/臘月初十的雪夜，地窖裡那口井/, [scene('front', [['player', 160, 146, 'L'], ['o:溪邊的孩子', 236, 158, 'L'], ['o:小孩', 250, 164, 'L'], ['o:喝水的老伯', 118, 154, 'R']], flow([['item', 'o:喝水的老伯', 'bowl', 2.4], ['wait', 1.4], ['headshake', 'o:喝水的老伯']]), 1170)], 'with'],
          [/孩子們居然也敢跑到溪邊去玩了/, [['out', ['o:溪邊的孩子', 'o:小孩'], { to: 'L', gap: 0.25, run: true }], ['face', 'player', 'L']], 'with'],
          [/掌櫃，給我一杯茶/, [['call', () => [scene('f1', [['wei', at('N', 1).x, at('N', 1).y, 'L', 'sit'], ['player', 88, 156, 'R']], [], 1240)]]], 'pre'],
          [/衛仙長怎麼又回來了/, [['call', () => { const q = at('N', 0); return [['seq', ['go', 'player', { x: q.x - 2, y: q.y + 8 }, { face: 'R' }], ['item', 'player', 'cup', 2]]]; }]], 'with'],
          [/我就替你留一壺熱茶/, [['seq', ['item', 'player', 'jar', 1.2], ['wait', 1], ['item', 'wei', 'cup', 4]]]],
          [/(他|她)坐在靠窗的老位子上/, [['item', 'wei', 'cup', 4]]],
          [/後院的冬菜才兩天沒看/, [scene('farm', [['p:g1veg', 168, 140], ['player', 140, 158, 'R']], flow([['emote', 'player', '!', 1.6], ['wait', 0.8], ['face', 'player', 'L']]), 1140)], 'with'],
          [/雲來客棧的門口新掛了兩盞紅燈籠/, [scene('front', [['o:掛燈籠的紅衣人', 130, 146, 'R'], ['player', 166, 150, 'L']], [['item', 'o:掛燈籠的紅衣人', 'lamp', 6]], 1200)], 'with'],
          [/給我一壺酒。今天不要最烈的/, [['call', () => [scene('f1', [['yin', at('W', 0).x, at('W', 0).y, 'R', 'sit'], ['player', 128, 152, 'L']], [], 1260)]]], 'pre'],
          [/有消息了嗎/, [['call', () => { const q = at('W', 1); return [['seq', ['go', 'player', { x: q.x + 6, y: q.y + 6 }, { face: 'L' }], ['item', 'player', 'wine', 2]]]; }]], 'with'],
          [/今年冬天撐得過去/, [['emote', 'yin', '淚', 2.6]]],
          [/把那隻布老虎放在桌上/, [onTab('p:g1tiger', 'W')]],
          [/你收下了布老虎/, [['hide', 'p:g1tiger'], ['item', 'player', 'bundle', 2.4], ['droop', 'player', 2]]],
          // 假結局：沙漏之心
          [/沙漏之心只剩下拾光一個人/, [scene('hourglass_heart', [['p:sisui249', 160, 150], ['shiguang', 112, 160, 'R']], [['seq', ['wait', 0.4], ['droop', 'shiguang', 2]]], 1425)], 'with'],
          ...MONO238,
          // 第二次以後的假結局沒有圖：沙漏又自己倒了過來
          [/沙漏又自己倒了過來/, [scene('hourglass_heart', [['shiguang', 134, 160, 'R']], [['quake', 1.4, 2.4], ['flash', '#ffd880', 0.9]], 1425)], 'with'],
          ...ENDS]),
        // v238：戀人出遊演完，轉回來只剩拾光那段獨白的時候（ui-06 的 trip），一亮起來就在沙漏之心
        X(/^十二月初十，子時。(沙漏之心|最後一粒砂)/, 'hourglass_heart', 1425, {}, () => [], [
          [/沙漏之心只剩下拾光一個人/, flow([['put', 'p:sisui249', { x: 160, y: 150 }], ['wait', 0.4], ['droop', 'shiguang', 2]]), 'with'],
          [/沙漏又自己倒了過來/, [['quake', 1.4, 2.4], ['flash', '#ffd880', 0.9]], 'with'],
          ...MONO238], { open: { shiguang: { x: 124, y: 160, face: 'R' } } }),
        //   走過仙盟或玄冥宗那條路的，獨白前面還有三句講往後的事：先看門口那盞燈籠，說到子時再換過去
        X(/^仙脈(封死了|完全敞開了)/, 'front', 1420, { wx: 'snow' }, () => [], [
          [/^十二月初十，子時。沙漏之心/, [scene('hourglass_heart', [['p:sisui249', 160, 150], ['shiguang', 112, 160, 'R']], [], 1425)], 'with'],   // v249：司歲留下來的東西（art-12）
          [/^十二月初十，子時。最後/, [scene('hourglass_heart', [['shiguang', 124, 160, 'R']], [], 1425)], 'with'],
          ...MONO238], { open: {} }),
        // 結局畫廊重看：灶房那一幕、除夕的長桌
        X(/^——　[^\n]*・三百文的春天　——/, 'f1', 1310, { wx: 'snow' }, () => [], SG238),
        X(/^——　[^\n]*輪迴終結！　——\n除夕。/, 'f1', 1080, { wx: 'snow' }, () => [], EVE238),

        // ---------- 真結局 ----------
        X(/山腰上那道縫在身後慢慢合攏了/, 'rift_slope', 1380, { wx: 'sunny' }, (p) => { const L = crew(p, [[226, 154, 'L'], [212, 162, 'L'], [198, 154, 'L']], ['shiguang', 'zhongwan', 'aniu', 'mo', 'mohui']); return [['put', 'p:g1crack', { x: 262, y: 156 }], ['put', 'player', { x: 184, y: 160 }], ['face', 'player', 'L'], ...L, ['put', 'shiguang', { x: 250, y: 160 }], ['face', 'shiguang', 'L']]; }, [
          [/拾光走在最後面/, [['go', 'player', { x: 104, y: 160 }], crewAct((id) => ['go', id, ['near', id, -84, 0]]), ['go', 'shiguang', { x: 206, y: 160 }, { slow: true }]], 'with'],
          [/等我一下/, [['face', 'player', 'R'], crewAct((id) => ['face', id, 'R']), ['emote', 'shiguang', '汗', 2.4]]],
          // 不是初九那晚打贏的（story-05 的 v35order 會把下面那句換成兩句）：先演一天照常開門，再到最後一夜
          [/^剩下的那一天，客棧照常開門/, [['call', () => [['seq', ['scene', 'f1', { player: 'desk' }, 660], ['call', () => [['put', 'p:g1clep', { x: 82, y: 174 }], ['put', 'shiguang', { x: 118, y: 150 }], ['face', 'shiguang', 'L'], ['put', 'o:早上的熟客', at('E', 1)], ['face', 'o:早上的熟客', 'L'], ['sit', 'o:早上的熟客'], ['item', 'o:早上的熟客', 'bowl', 4], ['droop', 'shiguang', 2.4], ['emote', 'player', '…', 2.6]]]]]]], 'with'],
          [/回到客棧已經是深夜|^最後一夜，沒有人去睡/, [['call', () => { const p = Play140.P.cur; return [['seq', ['scene', 'f1', {}, 1425], ['call', () => [hideAll, ['put', 'p:g1clep', { x: 82, y: 174 }], ['put', 'player', { x: 60, y: 148 }], ['face', 'player', 'R'], ...crew(p, [[112, 146, 'L'], [114, 162, 'L'], [130, 154, 'L'], [96, 142, 'L'], [130, 170, 'L'], [148, 146, 'L'], [148, 162, 'L'], [166, 154, 'L'], [166, 170, 'L'], [184, 148, 'L'], [184, 164, 'L']])]]]]; }]], 'with'],
          [/更漏又滴了一聲/, [['put', 'p:g1ring', { x: 82, y: 160 }], ['wait', 1.6]]],
          [/^什麼都沒有發生。$/, [['wait', 1.4]]],
          [/有沒有錯過什麼/, [['seq', ['face', 'lubu', 'R'], ['wait', 0.4], ['face', 'lubu', 'L']]]],
          [/^沒有。什麼都沒有發生/, [['item', 'mohui', 'token', 2.4]]],
          [/一千多年了。……這是第一次。$/, [['emote', 'shiguang', '淚', 3]]],
          [/也走得到我一直在問的那個明天/, [['item', 'zhongwan', 'token', 2.6]]],
          [/阿蓮先哭了出來/, [['emote', 'lian', '淚', 3.6], crewAct((id) => (id === 'lian' ? ['wait', 0.1] : ['emote', id, '淚', 2.8, { d: 0.8 }]))]],
          [/明天早上的豆漿要磨幾斤/, [['droop', 'lian', 1.4]]],
          [/以後給晚到的客人照路/, [lamp('haire', 4)]],
          [/^嗯。這一次，說了算數/, [['nod', 'player']]],
          [/天快亮的時候，門外傳來熟悉的腳步聲/, [['time', 345], ['face', 'player', 'L'], crewAct((id) => ['emote', id, '!', 1.6])]],
          [/，我回來了。/, [['in', 'uncle', { x: 40, y: 160 }, { face: 'R' }]], 'pre'],
          [/該不會是把我的本錢賠光了吧/, [['emote', 'uncle', '?', 2]]],
          [/你出門很多年了/, [['emote', 'player', '淚', 2.4]]],
          [/行囊裡的乾糧都還沒吃完/, [['item', 'uncle', 'bundle', 2.4]]],
          [/你邊喝，我邊說/, [['nod', 'player']]],
          ...NOODLE,
          [/裡頭的步數我一步一步數了/, [['seq', ['cut', ['time', 560], ['hide', ['p:g1noodle', 'p:g1bowl', 'p:g1clep', 'p:g1pot']], hideAll, ['call', () => [['put', 'uncle', at('W', 0)], ['put', 'player', 'desk'], ['face', 'player', 'R'], ['put', 'o:步千山', { x: 114, y: 150 }], ['face', 'o:步千山', 'L']]]]]], 'pre'],
          [/掌櫃的沒有騙人/, [['item', 'o:步千山', 'paper', 3], ['droop', 'o:步千山', 1.6]]],
          [/在櫃檯上留了一張新畫的輿圖/, [['seq', ['put', 'p:g1map', { x: 84, y: 174 }], ['bow', 'o:步千山'], ['wait', 0.6], ['out', 'o:步千山']]]],
          [/^我想留下來/, [['put', 'shiguang', { x: 166, y: 152 }], ['go', 'shiguang', { x: 114, y: 150 }, { face: 'L' }]], 'pre'],
          [/先從過年學起/, [['nod', 'player']]],
          ...EVE238]),
        // 沒有仙勺、選擇不敲碎：從迴廊跑出來，雪往天上飄，大家一個一個變淡，只剩海若和拾光
        X(/你們沿著迴廊往外跑，身後的門一扇接一扇地關上/, 'hourglass_heart', 0, {}, (p) => [['put', 'player', { x: 150, y: 160 }], ...crew(p, [[172, 156, 'L'], [194, 162, 'L'], [214, 156, 'L']])], [
          [/身後的門一扇接一扇地關上/, [['quake', 1, 2], ['out', 'player', { to: 'L', run: true }], crewAct((id) => ['out', id, { to: 'L', run: true, d: 0.2 }])], 'with'],
          [/跑出裂痕的時候/, [['call', () => [scene('rift_slope', [['p:g1upsnow', 160, 179], ['player', 118, 160, 'R'], ['lian', 142, 156, 'L'], ['haire', 176, 162, 'L'], ['shiguang', 204, 156, 'L']], [['droop', 'player', 1.2]], 380)]]], 'with'],
          [/後半句到了嘴邊/, [['fade', 'lian'], ['emote', 'player', '!', 1.6]]],
          [/到現在還是不習慣/, [['droop', 'haire', 2.4]]],
          [/我替你們記著/, [['fade', 'player', { d: 1 }], ['nod', 'shiguang']]],
          [/到時候，?我提醒你帶湯勺/, [['face', 'haire', 'shiguang'], lamp('haire', 4)]]]),
        X(/你們從裂痕裡走出來的時候，山腰上的雪正往天上飄/, 'rift_slope', 380, {}, (p) => [['put', 'p:g1crack', { x: 262, y: 156 }], ['put', 'p:g1upsnow', { x: 160, y: 179 }], ['put', 'player', { x: 176, y: 160 }], ['face', 'player', 'L'], ...cast([['lian', 200, 154, 'L']]), ['put', 'shiguang', { x: 224, y: 160 }], ['face', 'shiguang', 'L'], ['put', 'haire', { x: 250, y: 158 }], ['face', 'haire', 'L']], [
          [/你們從裂痕裡走出來的時候|你們從裂痕裡走出來，山/, [['go', 'player', { x: 112, y: 160 }, { face: 'R' }], go('lian', 138, 154, 'L'), ['go', 'shiguang', { x: 172, y: 160 }], ['go', 'haire', { x: 206, y: 156 }], lamp('haire', 5)], 'with'],
          [/後半句到了嘴邊/, [['fade', 'lian'], ['emote', 'player', '!', 1.6]]],
          [/我替你們記著/, [['go', 'shiguang', { x: 142, y: 160 }, { face: 'L' }]]],
          [/你們再認識我一次就好/, [['fade', 'player', { d: 0.8 }]]],
          [/只有她的影子沒有變淡/, [['go', 'haire', { x: 168, y: 158 }, { slow: true, face: 'L' }], ['face', 'shiguang', 'R'], lamp('haire', 5)]],
          [/換我說「初次見面」以外的話/, [['nod', 'shiguang'], ['nod', 'haire', { d: 0.8 }]]]]),
      ];
    })(),
    // ---------- 支線、夥伴加入、二選一、兩人合演 ----------
    // —— 支線夥伴加入 ——
    // 鐵山推門進來、把大刀拍在櫃檯上（原本整段一動也不動）
    { tag: 'join_shan', when: /「哐當」一聲把一把舊大刀拍在櫃檯上/, start: [['hide', 'shan']], cue: [
      [0, [['seq', ['in', 'shan', 'deskF', { run: true }], ['item', 'shan', 'blade', 2.4], ['quake', 0.3, 1], ['emote', 'player', '!', 1.6]]], 'with'],
      [/櫃檯裡真的沒多少銀子/, [['tremble', 'player', 0.8]], 'with'],
      [/小掌櫃別慌/, [['jump', 'shan']], 'with'],
      [/這刀如今也不砍人了/, [['item', 'shan', 'blade', 2.4]], 'with'],
      [/你先把刀往裡面推一推/, [['give', 'shan', 'player', 'blade']], 'with']] },
    // 對帳：蘇嵐在院子裡練劍，最後一句才帶到後院
    { tag: 'qing_mono', when: /夾著蘇嵐自己記的小冊子/, scene: 'f1', start: [['hide', 'qing']], cue: [
      [/夾著蘇嵐自己記的小冊子/, [['item', 'player', 'book', 3]], 'with'],
      [/再過幾天，?她就還清了/, [['droop', 'player', 2.4]], 'with'],
      [/蘇嵐還在院子裡練劍/, [['seq', ['scene', 'rest', { qing: 'mid' }], ['practice', 'qing', 'sword']]], 'with']] },
    { tag: 'qing_decide', when: /提筆補上最後一劃/, scene: 'f1', start: [['put', 'qing', 'deskR'], ['face', 'qing', 'L']], cue: [
      [0, [['item', 'qing', 'book', 3]], 'with'],
      [/整整三百文/, [['jump', 'qing']], 'with'],
      [/我該回山上去了/, [['droop', 'qing', 2.4]], 'with'],
      [/她把繫在劍上的青色劍穗解下來/, [['give', 'qing', 'player', 'token']], 'with'],
      [/我也請師兄送來了/, [['bow', 'qing']], 'with'],
      [/在門口回頭揮了揮手/, [['seq', ['go', 'qing', 'inside', { slow: true, face: 'R' }], ['jump', 'qing'], ['wait', 0.5], ['out', 'qing']]], 'with']] },
    { tag: 's2_end', when: /後院的爐子沒有生火/, scene: 'rest', start: [['put', 'tie', 'R1'], ['face', 'tie', 'L'], ['sitOwn', 'tie'], ['put', 'player', 'midL'], ['go', 'player', { x: 176, y: 128 }, { face: 'R' }]], cue: [
      [0, [['item', 'tie', 'bundle', 3]], 'with'],
      [/到底要打成什麼樣子/, [['droop', 'tie', 2.4]], 'with'],
      [/^包在我身上/, [['stand', 'tie'], ['jump', 'tie']], 'with'],
      [/收進工具箱的最底下/, [['seq', ['go', 'tie', { x: 214, y: 128 }, { face: 'R' }], ['kneel', 'tie'], ['item', 'tie', 'bundle', 1.8]]], 'with']] },
    { tag: 's3_join', when: /講給我聽的那幾樁夜探奇聞/, start: [['hide', 'ruyan'], ['in', 'ruyan', 'deskF']], cue: [
      [/我就是雲來客棧的駐店說書人/, [['jump', 'ruyan']], 'with'],
      [/我們店裡連個說書台子都沒有/, [['emote', 'player', '汗', 1.6]], 'with'],
      [/靠窗最亮那張我剛/, [['item', 'ruyan', 'paper', 2], ['face', 'ruyan', 'R']], 'with'],
      [/柳如煙加入了/, [['go', 'ruyan', { x: 104, y: 86 }]], 'with']] },
    { tag: 's4_join', when: /你們替我找回來了/, start: [['hide', 'aishan'], ['seq', ['in', 'aishan', 'deskF', { run: true }], ['give', 'player', 'aishan', 'bundle']]], cue: [
      [/艾山接過褪色的小布袋/, [['item', 'aishan', 'bundle', 3], ['emote', 'aishan', '淚', 2.6]], 'with'],
      [/烤羊腿、手抓飯/, [['jump', 'aishan']], 'with'],
      [/領隊不會找我算帳吧/, [['emote', 'player', '汗', 1.6]], 'with']] },
    { tag: 's5_back', when: /手裡還拿著一張大紅榜單/, start: [['hide', 'mo']], cue: [
      [0, [['seq', ['in', 'mo', 'deskF', { run: true }], ['item', 'mo', 'paper', 3]]], 'with'],
      [/第三名舉人/, [['jump', 'mo']], 'with'],
      [/還是回來當帳房/, [['go', 'mo', 'deskR', { face: 'L' }]], 'with'],
      [/白墨中舉的消息傳遍了桃溪鎮/, [['bow', 'mo']], 'with']] },
    { tag: 'bz_join', when: /連根鬚都沒斷/, start: [['hide', 'baizhi'], ['seq', ['in', 'baizhi', 'deskF'], ['give', 'player', 'baizhi', 'herb']]], cue: [
      [/我找了整整三年/, [['droop', 'baizhi', 2]], 'with'],
      [/藥箱我已經擺在櫃檯旁邊了/, [['seq', ['go', 'baizhi', 'deskR', { face: 'L' }], ['item', 'baizhi', 'bundle', 2]]], 'with'],
      [/^幾種見血封喉的/, [['emote', 'baizhi', '汗', 1.6]], 'with']] },
    { tag: ['an_join', 'j2_aniu'], when: /俺把碼頭的活辭了！搬貨、劈柴、打掃、扛桌子/, start: [['hide', 'aniu'], ['in', 'aniu', 'deskF', { run: true }]], cue: [
      [/一天三頓飯就好/, [['jump', 'aniu']], 'with'],
      [/我還沒點頭請人呢/, [['emote', 'player', '汗', 1.6]], 'with'],
      [/俺先去把門口那堆柴劈完/, [['go', 'aniu', 'inside', { run: true }]], 'with'],
      [/^等等！那是後院造景用的大石頭/, [['emote', 'player', '!', 1.6], ['face', 'aniu', 'R']], 'with'],
      [/阿牛加入了/, [['loop', 'aniu', 'chop']], 'with']] },
    { tag: 'an_meet', when: /一肩扛起兩大袋米走了進來/, start: [['hide', 'aniu']], cue: [
      [0, [['seq', ['in', 'aniu', 'deskF'], ['item', 'aniu', 'bundle', 2.6]]], 'with'],
      [/^是阿牛啊/, [['call', () => (Here202.in('lian') ? [['go', 'lian', 'deskR', { face: 'L' }]] : [])]], 'with'],
      [/阿蓮姊的麵最好吃了/, [['nod', 'aniu']], 'with'],
      [/缺不缺人扛東西/, [['jump', 'aniu']], 'with'],
      [/^太好囉/, [['go', 'aniu', 'inside', { run: true }]], 'with']] },
    { tag: 'sp_join2', when: /^乖孫，老婆子又來啦/, start: [['hide', 'sunpo'], ['in', 'sunpo', 'deskF']], cue: [
      [/你就讓我在這裡端端茶/, [['item', 'sunpo', 'cup', 2.2]], 'with'],
      [/茶壺放在哪裡呀/, [['seq', ['go', 'sunpo', 'deskR'], ['face', 'sunpo', 'R'], ['wait', 0.3], ['face', 'sunpo', 'L']]], 'with']] },
    { tag: 'v23_hongxiao2', when: /^……聽說你們客棧擴建了？/, start: [['hide', 'hongxiao'], ['in', 'hongxiao', 'deskF']], cue: [
      [/我只是剛好路過|別誤會，剛好路過/, [['face', 'hongxiao', 'L'], ['item', 'hongxiao', 'bundle', 2]], 'with'],
      [/借放一下不行啊/, [['emote', 'hongxiao', '怒', 1.6]], 'with']] },
    { tag: 'v23_xiaoqi', when: /一個少年頭頂著一疊碗，搖搖晃晃地走進客棧/, start: [['hide', 'xiaoqi'], ['guests', 5]], cue: [
      [0, [['seq', ['in', 'xiaoqi', { x: 122, y: 156 }], ['item', 'xiaoqi', 'plate', 2]]], 'with'],
      [/五個碗飛上半空/, [['loop', 'xiaoqi', 'juggle'], ['seq', ['wait', 1], ['guests', 'cheer']]], 'with'],
      [/夜市的攤位被收走了/, [['loop', 'xiaoqi', null], ['go', 'xiaoqi', 'deskF']], 'with'],
      [/不關我的事/, [['emote', 'xiaoqi', '汗', 1.6]], 'with']] },
    { tag: 'v23_qiushui', when: /船上的姑娘拎著兩簍活蹦亂跳的魚上了岸/, scene: 'rest', start: [['put', 'qiushui', { x: 336, y: 136 }], ['call', () => (Here202.in('lian') ? [['put', 'lian', { x: 128, y: 134 }], ['face', 'lian', 'R']] : [])]], cue: [
      [0, [['seq', ['go', 'qiushui', { x: 200, y: 130 }, { face: 'L' }], ['item', 'qiushui', 'bundle', 3]]], 'with'],
      [/^好新鮮的魚/, [['call', () => (Here202.in('lian') ? [['seq', ['go', 'lian', { x: 182, y: 134 }, { face: 'R' }], ['jump', 'lian']]] : [])]], 'with'],
      [/你們別跟那個魚販/, [['headshake', 'qiushui']], 'with'],
      [/^……有道理。那我放心了/, [['nod', 'qiushui']], 'with']] },
    // 晏七味：先坐在門口的台階上等，開門以後才進大堂吃飯
    { tag: 'v25_qiwei_meet', when: /身上揹著八只葫蘆/, scene: 'front', start: [['put', 'o:晏七味', { x: 146, y: 146 }], ['face', 'o:晏七味', 'R'], ['sitLow', 'o:晏七味']], cue: [
      [0, [['seq', ['wait', 0.8], ['in', 'player', { x: 170, y: 144 }, { from: 'door', face: 'L' }]]], 'with'],
      [/^掌櫃的，隨便來一碗飯|掌櫃的，隨便來碗飯/, [['stand', 'o:晏七味']], 'with'],
      [/他扒一口|一筷子只夾兩三根/, [['seq', ['scene', 'f1', { 'o:晏七味': { x: 61, y: 112 }, player: { x: 42, y: 122 } }], ['face', ['o:晏七味', 'player'], 'R'], ['item', 'o:晏七味', 'bowl', 2.2], ['wait', 1.8], ['item', 'o:晏七味', 'jar', 2.4]]], 'with'],
      [/^酸、甜、苦、辣/, [['item', 'o:晏七味', 'jar', 3]], 'with'],
      [/^好，那就約十月初二|行，十月初二/, [['nod', 'player']], 'with'],
      [/他留下一小包香料當作飯錢/, [['seq', ['give', 'o:晏七味', 'player', 'bundle'], ['out', 'o:晏七味']]], 'with'],
      [/空碗裡那七樣東西混在一處/, [['item', 'player', 'bowl', 3]], 'with']] },
    // 流霞仙島的航路（isle.js 的 XiaRoute）：瑤光坐在窗邊那一桌畫畫；兩位都在的話，劍無歸坐在她對面
    { tag: 'v184_xia', scene: 'f1', auto: false, start: [['call', () => {
        const w = XiaRoute.who();
        if (w[0] === 'yan' && w.length === 1) return [['put', 'yan', { x: 61, y: 112 }], ['put', 'player', { x: 42, y: 122 }], ['face', ['yan', 'player'], 'R']];
        const L = Seat214.list('f1', []).filter(s => s.t).sort((a, b) => a.x - b.x || a.y - b.y), a = L[0];   // 瑤光坐最左邊的位子，對面是同一桌的另一邊
        const o = w.length > 1 && a && L.find(s => s.f === -1 && s.x > a.x && Math.abs(s.y - a.y) < 4);
        return [['put', 'yaoguang', ['seat', 0]], ...(w.length > 1 ? (o ? [['put', 'yan', { x: o.x, y: o.y }], ['sit', 'yan']] : [['put', 'yan', ['seat', 1]]]) : []), ['put', 'player', { x: 46, y: 126 }], ['face', 'player', 'R']];
      }]], cue: [
      [/旁邊揉掉了好幾張紙/, [['item', 'yaoguang', 'paper', 3], ['call', () => (XiaRoute.who().length > 1 ? [['item', 'yan', 'cup', 2.4]] : [])]], 'with'],
      [/從摘星台捎來一張紙條/, [['item', 'yan', 'paper', 3]], 'with'],
      [/^畫一座島/, [['jump', 'yaoguang']], 'with'],
      [/這條彎彎的線就是航路/, [['item', 'yaoguang', 'paper', 3]], 'with'],
      [/^筆給我/, [['item', 'yan', 'paper', 3]], 'with'],   // 同一桌隔著桌面拿過去，兩個人都坐著（give 會讓人起身走到桌子中間）
      [/^這一段我會/, [['jump', 'yaoguang'], ['item', 'yaoguang', 'paper', 3]], 'with'],
      [/正好是最後那一段/, [['item', 'yan', 'paper', 2.4]], 'with'],
      [/拿紙筆來/, [['give', 'player', 'yan', 'paper']], 'with'],
      [/探索地圖「流霞仙島」開放了/, [['call', () => { const w = XiaRoute.who(); return [['give', w.length > 1 ? 'yaoguang' : w[0], 'player', 'paper']]; }]], 'with']] },
    // —— 紅綃、小七、秋水、阿牛 ——
    { tag: 'j1_wait', when: /^包銀分完了。老徐抓了藥/, start: [['hide', 'hongxiao'], ['hide', 'xiaoqi'], ['in', ['hongxiao', 'xiaoqi'], [{ x: 91, y: 174 }, { x: 65, y: 174 }], { gap: 0.3 }]], cue: [
      [/台子一擺，客人要坐哪裡/, [['droop', 'hongxiao', 2]], 'with'],
      [/那我們先回夜市擺攤/, [['jump', 'xiaoqi']], 'with'],
      [/^好，說定了/, [['nod', 'player'], ['seq', ['wait', 0.6], ['out', ['xiaoqi', 'hongxiao'], { gap: 0.3 }]]], 'with']] },
    // —— 個人事件 ——
    { tag: 'er_shan_letter', when: /一個跑腿的孩子塞給鐵山一封信/, scene: 'f1', start: [['put', 'shan', { x: 156, y: 152 }], ['face', 'shan', 'L'], ['put', 'player', { x: 182, y: 156 }], ['face', 'player', 'L']], cue: [
      [0, [['seq', ['in', 'o:跑腿的孩子', { x: 138, y: 154 }, { run: true }], ['give', 'o:跑腿的孩子', 'shan', 'paper'], ['out', 'o:跑腿的孩子', { run: true }]]], 'with'],
      [/鐵山抖開信紙/, [['item', 'shan', 'paper', 4]], 'with'],
      [/信紙的邊角/, [['item', 'shan', 'paper', 3], ['tremble', 'shan', 1.4]], 'with'],
      [/一條胳膊/, [['droop', 'shan', 3]], 'with'],
      [/那天不管怎麼樣/, [['nod', 'player']], 'with']] },
    { tag: 'er_an_letter', when: /阿牛捧著一張紙走過來/, cue: [
      [0, [['seq', ['go', 'aniu', 'deskF'], ['item', 'aniu', 'paper', 2.4], ['emote', 'aniu', '汗', 1.8]]], 'with'],
      [/頓頓吃得飽，穿得也暖|俺在這裡吃得飽/, [['jump', 'aniu']], 'with'],
      [/^好，我照你說的寫|重陽那一句，我替|中秋那一句，我替/, [['item', 'player', 'paper', 2.4]], 'with'],
      [/他把信紙對著燈看了好幾遍/, [['seq', ['give', 'player', 'aniu', 'paper'], ['wait', 1.6], ['item', 'aniu', 'paper', 3]]], 'with']] },
    // 一壺春的招牌：鐵山（或阿牛）在門前敲敲打打，最後街坊老人家過來坐
    { tag: 'er_sp_hang', when: /把一塊斑駁的木招牌掛到了客棧側門上/, scene: 'front', start: [['put', 'sunpo', { x: 196, y: 156 }], ['face', 'sunpo', 'R'], ['put', 'player', { x: 170, y: 156 }], ['face', 'player', 'R'], ['call', () => { const k = porter(); return k ? [['put', k, { x: 226, y: 146 }], ['face', k, 'R'], ['item', k, 'hammer', 3.4], ['quake', 0.3, 1]] : []; }]], cue: [
      [/^老頭子，你看到了嗎|老頭子，看到沒有/, [['emote', 'sunpo', '淚', 2.4]], 'with'],
      [/往後側門這邊就交給老婆子泡茶/, [['face', 'sunpo', 'player'], ['item', 'sunpo', 'cup', 2.4]], 'with'],
      [/開張的第一壺茶/, [['give', 'sunpo', 'player', 'cup']], 'with'],
      [/街坊的老人家們又聚到這裡下棋/, [['time', 900], ['in', ['o:下棋的老伯', 'o:拄拐杖的阿公'], [{ x: 238, y: 160 }, { x: 290, y: 160 }], { from: 'R', gap: 0.4 }], ['seq', ['wait', 1.6], ['put', 'p:chess', { x: 264, y: 162 }], ['face', 'o:下棋的老伯', 'R'], ['face', 'o:拄拐杖的阿公', 'L']]], 'with']] },
    // 白鶴送信：停在櫃檯上，最後振翅飛走
    { tag: 'er_sx_letter', when: /一隻白鶴落在櫃檯上，嘴裡叼著一封信/, scene: 'f1', cue: [
      [0, [['seq', ['show', 'b:crane', { x: 58, y: 172 }], ['emote', 'player', '!', 1.6]]], 'with'],
      [/你的菜，老夫好像在哪裡嚐過|老夫總覺得在哪裡嚐過/, [['hide', 'b:crane'], ['put', 'b:crane2', { x: 58, y: 172 }], ['item', 'player', 'paper', 4]], 'with'],
      [/什麼時候？/, [['emote', 'player', '?', 1.8]], 'with'],
      [/老夫想弄個明白/, [['item', 'player', 'paper', 4]], 'with'],
      [/白鶴叫了一聲，振翅飛走了/, [['fly', 'b:crane2']], 'with']] },
    { tag: 'ab_feast', when: /一句也不讓/, scene: 'kitchen', cue: [
      [/^歸墟的玄貝要配仙島的蟠桃/, [['item', 'haire', 'plate', 2.4]], 'with'],
      [/^那鏡花就該配雲頂仙茶/, [['item', 'mohui', 'cup', 2.4]], 'with'],
      [/你們兩個有誰放鹽了/, [['headshake', 'player']], 'with'],
      [/^……啊，鹽忘了放|啊，鹽忘了/, [['emote', 'haire', '汗', 1.8]], 'with'],
      [/菜名也想好了/, [['item', 'mohui', 'plate', 2.6]], 'with']] },
    // —— 沈硯和墨羽、秋水和槐伯 ——
    { tag: 'sib168_spicy', when: /墨羽拿起辣油就往碗裡加/, scene: 'kitchen', cue: [
      [0, [['item', 'moyu', 'bowl', 3]], 'with'],
      [/^……你也加兩勺/, [['face', 'shenyan', 'moyu']], 'with'],
      [/沈硯低頭吃麵/, [['item', 'shenyan', 'bowl', 3], ['droop', 'shenyan', 3], ['face', 'moyu', 'shenyan']], 'with']] },
    { tag: 'flood178', when: /秋水坐在後院補網。槐伯拄著鋤頭走過來/, scene: 'rest', auto: false, gx: true, start: [['put', 'qiushui', { x: 236, y: 126 }], ['face', 'qiushui', 'R'], ['sitOwn', 'qiushui'], ['loop', 'qiushui', 'mend'], ['put', 'player', { x: 168, y: 130 }], ['face', 'player', 'R'], ['put', 'laohuai', { x: 190, y: 146 }]], cue: [
      [0, [['seq', ['go', 'laohuai', { x: 262, y: 118 }, { slow: true, face: 'L' }], ['sit', 'laohuai']]], 'with'],
      [/^……嗯。我哥/, [['emote', 'qiushui', '…', 1.8]], 'with'],
      [/老頭子的兒子、媳婦帶著小孫女/, [['droop', 'laohuai', 3]], 'with'],
      [/秋水的梭子停在網眼裡/, [['loop', 'qiushui', null], ['droop', 'qiushui', 3]], 'with'],
      [/沒有接到你們家/, [['stand', 'qiushui'], ['bow', 'qiushui']], 'with'],
      [/^傻丫頭，對不起什麼/, [['headshake', 'laohuai']], 'with'],
      [/^有人去了。有人撐著船/, [['nod', 'laohuai'], ['emote', 'laohuai', '淚', 2.4]], 'with'],
      [/秋水把網收起來，坐到槐伯旁邊/, [['seq', ['go', 'qiushui', { x: 248, y: 119 }, { face: 'R' }], ['sitOwn', 'qiushui'], ['face', 'laohuai', 'R']]], 'with']] },
    { tag: 'flood178b', when: /看見船板上擺著一只竹籃，上面蓋著布/, scene: 'mk_dock', min: 390, auto: false, gx: true, start: [['hide', 'player'], ['put', 'p:basket', { x: 262, y: 146 }], ['put', 'qiushui', { x: 176, y: 156 }], ['face', 'qiushui', 'R']], cue: [
      [0, [['seq', ['go', 'qiushui', { x: 242, y: 148 }, { face: 'R' }], ['emote', 'qiushui', '!', 1.6]]], 'with'],
      [/布底下是滿滿一籃桃乾/, [['seq', ['floor', 'qiushui'], ['item', 'qiushui', 'paper', 3.4]]], 'with'],
      [/^……太多了/, [['droop', 'qiushui', 2.4]], 'with'],
      [/她拿起一片放進嘴裡/, [['seq', ['item', 'qiushui', 'fruit', 2], ['wait', 1.2], ['stand', 'qiushui'], ['item', 'qiushui', 'bundle', 2.6]]], 'with']] },
    // —— 傳說訪客上門 ——
    // 呂布：從街上直直衝過來，差點把大門撞飛，赤兔跟在後面
    { when: (L) => L.some((l) => /客棧大門差點被整扇撞飛/.test(l[1])) && !L.some((l) => /有入侵者/.test(l[1])), scene: 'front', start: [['put', 'player', { x: 130, y: 150 }], ['face', 'player', 'R']], cue: [
      [0, [['seq', ['in', 'lubu', { x: 166, y: 140 }, { from: 'R', run: true, face: 'L' }], ['quake', 0.6, 2.4], ['emote', 'player', '!', 1.8]], ['seq', ['wait', 0.7], ['in', 'b:horse', { x: 202, y: 148 }, { from: 'R', face: 'L' }]]], 'with'],
      [/^吾乃呂奉先！/, [['jump', 'lubu']], 'with'],
      [/我們的大門快被你撞散架了/, [['emote', 'player', '汗', 1.6]], 'with'],
      [/^門太小了！/, [['face', 'lubu', 'b:horse']], 'with'],
      [/^馬不能進大堂啊/, [['headshake', 'player']], 'with'],
      [/自稱呂布的巨漢住了下來/, [['out', 'lubu', { to: 'door' }], ['seq', ['wait', 0.5], ['fade', 'b:horse']]], 'with']] },
    // 海若提著燈站在門口；白衣客早就坐在角落（原本兩個人都等到開口才從門外走進來）
    { tag: 'legend_haire', when: /手裡提著一盞還亮著的燈/, start: [['put', 'haire', 'inside'], ['face', 'haire', 'R']], cue: [
      [0, [['item', 'haire', 'lamp', 4]], 'with'],
      [/^……你好。又見面了/, [['go', 'haire', 'deskF', { slow: true }]], 'with'],
      [/^又？我們……見過/, [['emote', 'player', '?', 1.8]], 'with'],
      [/現在巨鰲睡著了/, [['item', 'haire', 'lamp', 2.6]], 'with']] },
    { tag: 'legend_mohui', when: /櫃檯後面的鏡面起了一圈漣漪/, start: [['put', 'wanderer', ['seat', 0]], ['face', 'wanderer', 'R'], ['flash', '#d8ecff', 0.8]], cue: [
      [0, [['seq', ['emote', 'player', '!', 1.4], ['wait', 0.5], ['go', 'player', ['near', 'wanderer', -18, 8]]]], 'with'],
      [/接下來要做什麼/, [['droop', 'wanderer', 2.4]], 'with'],
      [/這回我先替(你|妳)換一杯滾燙的/, [['give', 'player', 'wanderer', 'cup']], 'with']] },
    // —— 晚上上門的踢館對手 ——
    { when: /門栓都在抖/, scene: 'f1', start: [['put', 'player', { x: 78, y: 160 }], ['face', 'player', 'L']], cue: [
      [0, [['seq', ['quake', 0.22, 1.6], ['wait', 0.3], ['quake', 0.22, 1.6], ['wait', 0.3], ['quake', 0.3, 2], ['emote', 'player', '!', 1.6]]], 'with'],
      [/^哈哈哈！別怕別怕/, [['seq', ['scene', 'front', { player: { x: 160, y: 140 }, hailao: { x: 184, y: 148 } }], ['face', 'player', 'hailao'], ['face', 'hailao', 'L']]], 'pre'],
      [/輸了就得認/, [['bow', 'hailao']], 'with'],
      [/^他敢不答應？/, [['emote', 'hailao', '汗', 1.8]], 'with'],
      [/東海船老大海老大加入了/, [['out', ['player', 'hailao'], { to: 'door', gap: 0.4 }]], 'with']] },
    { when: /手上提著一口銅鍋/, scene: 'front', start: [['put', 'tiangu', { x: 180, y: 148 }], ['face', 'tiangu', 'L'], ['put', 'player', 'door'], ['go', 'player', { x: 148, y: 148 }, { face: 'R' }]], cue: [
      [0, [['item', 'tiangu', 'bowl', 3.4]], 'with'],
      [/^嘻嘻，別緊張/, [['jump', 'tiangu']], 'with'],
      [/^少掌櫃，讓我留下來吧|少掌櫃，讓我留下來嘛/, [['bow', 'tiangu']], 'with'],
      [/^賄賂收下了/, [['give', 'tiangu', 'player', 'bowl']], 'with'],
      [/糖水鋪老闆娘甜姑加入了/, [['out', ['player', 'tiangu'], { to: 'door', gap: 0.4 }]], 'with']] },
    // —— 二周目傍晚上門（還沒有走位的兩位） ——
    { when: /借著燈籠的光/, scene: 'front', start: [['put', 'mo', { x: 164, y: 158 }], ['face', 'mo', 'L'], ['hide', 'player']], cue: [
      [0, [['seq', ['wait', 0.8], ['go', 'mo', { x: 148, y: 156 }, { slow: true, face: 'R' }]]], 'with'],
      [/^在下不是來投宿的/, [['seq', ['out', 'mo', { to: 'door' }], ['scene', 'f1', { player: 'desk', mo: 'inside' }], ['go', 'mo', 'deskF']]], 'pre'],
      [/青衫書生的肚子叫了一聲/, [['emote', 'mo', '汗', 2], ['droop', 'mo', 1.6]], 'with'],
      [/要不要請它進來喝碗熱湯/, [['item', 'player', 'bowl', 2.4]], 'with'],
      [/白墨加入了/, [['bow', 'mo']], 'with']] },
    { when: /沒看菜牌，先把每個人的臉色看了一遍/, start: [['hide', 'baizhi']], cue: [
      [0, [['seq', ['in', 'baizhi', { x: 118, y: 156 }], ['face', 'baizhi', 'R'], ['wait', 0.4], ['face', 'baizhi', 'L'], ['wait', 0.3], ['go', 'baizhi', 'deskF']]], 'with'],
      [/手伸出來，我把個脈/, [['jump', 'player'], ['droop', 'baizhi', 2.4]], 'with'],
      [/得連喝幾副藥才見效/, [['item', 'baizhi', 'herb', 2.4]], 'with'],
      [/白芷加入了/, [['bow', 'baizhi']], 'with']] },
    // —— 雙人支線 ——
    { when: /一口就得讓人記住/, scene: 'kitchen', cue: [
      [/^湯做得淡，是因為|才喝得到最後一口呀/, [['item', 'lian', 'bowl', 2.4]], 'with'],
      [/湯就該大塊肉、大把香料/, [['jump', 'aishan']], 'with'],
      [/三個人一人端著一鍋湯/, [['item', 'jinling', 'bowl', 3], ['item', 'lian', 'bowl', 3], ['item', 'aishan', 'bowl', 3]], 'with'],
      [/客人把三鍋湯倒在一塊喝了/, [['emote', 'jinling', '!', 1.8], ['emote', 'lian', '…', 2], ['emote', 'aishan', '?', 1.8]], 'with']] },
    { when: /豆腐要切成細絲，才吸得飽湯汁/, scene: 'kitchen', cue: [
      [0, [['loop', 'lian', 'carve']], 'with'],
      [/先烤再燉，香氣才鎖得住/, [['loop', 'aishan', 'spice']], 'with'],
      [/收汁我來/, [['loop', 'jinling', 'wok']], 'with'],
      [/試了一鍋又一鍋，砸了七鍋/, [['loop', 'lian', null], ['loop', 'aishan', null], ['loop', 'jinling', null], ['item', 'lian', 'bowl', 3], ['item', 'aishan', 'bowl', 3], ['item', 'jinling', 'bowl', 3]], 'with'],
      [/金鈴頭一個又把碗伸了出去/, [['item', 'jinling', 'bowl', 2.4], ['jump', 'lian'], ['jump', 'aishan']], 'with']] },
    { when: /這封信……是俺從前的東家寫的|是俺從前的東家寫的/, scene: 'f1', start: [['put', 'player', { x: 112, y: 158 }], ['put', 'shan', { x: 140, y: 150 }], ['put', 'qing', { x: 168, y: 150 }], ['put', 'moyu', { x: 192, y: 158 }], ['face', ['player', 'shan'], 'R'], ['face', ['qing', 'moyu'], 'L']], cue: [
      [0, [['item', 'shan', 'paper', 3.4]], 'with'],
      [/^那還等什麼？走啊/, [['jump', 'qing']], 'with'],
      [/荒山我熟/, [['nod', 'moyu']], 'with'],
      [/^……俺本來想一個人去的/, [['droop', 'shan', 2.4]], 'with'],
      [/就你這句話，罰酒/, [['give', 'qing', 'shan', 'wine']], 'with']] },
    { when: /^九娘啊，妳這茶泡得太急/, scene: 'f1', start: [['put', 'jiu', { x: 61, y: 112 }], ['put', 'sunpo', { x: 99, y: 112 }], ['put', 'baizhi', { x: 80, y: 100 }], ['put', 'player', { x: 122, y: 120 }], ['face', 'jiu', 'R'], ['face', ['sunpo', 'player'], 'L']], cue: [
      [0, [['item', 'jiu', 'cup', 2.6]], 'with'],
      [/婆婆，奴家活了五百年/, [['headshake', 'jiu']], 'with'],
      [/把自己等得不成人樣/, [['droop', 'jiu', 2.4]], 'with'],
      [/三個人就著三盞茶/, [['item', 'jiu', 'cup', 3], ['item', 'sunpo', 'cup', 3], ['item', 'baizhi', 'cup', 3]], 'with']] },
    { when: /我想配一帖安神的茶/, scene: 'f1', start: [['put', 'jiu', { x: 61, y: 112 }], ['put', 'sunpo', { x: 99, y: 112 }], ['put', 'baizhi', { x: 80, y: 100 }], ['put', 'player', { x: 122, y: 120 }], ['face', 'jiu', 'R'], ['face', ['sunpo', 'player'], 'L']], cue: [
      [0, [['item', 'baizhi', 'herb', 2.6]], 'with'],
      [/加一點狐仙古林的露水/, [['item', 'jiu', 'jar', 2.4]], 'with'],
      [/再壓上放了三年的陳皮/, [['item', 'sunpo', 'bundle', 2.4]], 'with'],
      [/客棧裡人人都分到了一杯/, [['give', 'baizhi', 'player', 'cup'], ['item', 'jiu', 'cup', 3], ['item', 'sunpo', 'cup', 3]], 'with']] },
    { when: /^壓軸當然是舞/, scene: 'f1', start: [['put', 'hongxiao', { x: 118, y: 150 }], ['put', 'ruyan', { x: 166, y: 150 }], ['put', 'xiaoqi', { x: 142, y: 158 }], ['face', 'hongxiao', 'R'], ['face', 'ruyan', 'L']], cue: [
      [0, [['jump', 'hongxiao']], 'with'],
      [/且聽下回分解/, [['loop', 'ruyan', 'gavel']], 'with'],
      [/我接碗不會掉的/, [['loop', 'ruyan', null], ['loop', 'xiaoqi', 'juggle']], 'with'],
      [/兩個大人同時轉過頭/, [['loop', 'xiaoqi', null], ['emote', 'hongxiao', '怒', 1.6], ['emote', 'ruyan', '怒', 1.6], ['droop', 'xiaoqi', 2]], 'with']] },
    { when: /小七演那隻偷桃的猴子/, scene: 'rest', start: [['put', 'hongxiao', { x: 138, y: 126 }], ['put', 'ruyan', { x: 196, y: 126 }], ['put', 'xiaoqi', { x: 166, y: 132 }], ['put', 'player', { x: 108, y: 132 }], ['face', ['hongxiao', 'player'], 'R'], ['face', ['ruyan', 'xiaoqi'], 'L']], cue: [
      [0, [['loop', 'ruyan', 'gavel']], 'with'],
      [/^為什麼我是猴子/, [['loop', 'ruyan', null], ['jump', 'xiaoqi']], 'with'],
      [/把這身行頭穿上/, [['give', 'hongxiao', 'xiaoqi', 'bundle']], 'with'],
      [/後院摔破了十一只碗/, [['loop', 'hongxiao', 'ribbon'], ['toss', 'xiaoqi', 3, { x: 210, y: 146 }]], 'with']] },
    { when: /醒木一拍，紅裙一旋，一串銅板飛上了半空/, scene: 'f1', start: [['put', 'ruyan', { x: 114, y: 150 }], ['put', 'hongxiao', { x: 140, y: 146 }], ['put', 'xiaoqi', { x: 166, y: 150 }], ['face', 'ruyan', 'R'], ['face', 'xiaoqi', 'L'], ['guests', 9]], cue: [
      [0, [['loop', 'ruyan', 'gavel'], ['loop', 'hongxiao', 'ribbon'], ['loop', 'xiaoqi', 'juggle']], 'with'],
      [/台下有人夾著一塊肉/, [['guests', '!', 2], ['in', ['o:行商', 'o:路過的客人'], ['inside', { x: 54, y: 166 }], { gap: 0.3 }]], 'with'],
      [/^欲知後事如何/, [['jump', 'ruyan']], 'with'],
      [/^記得帶賞錢/, [['guests', 'cheer'], ['loop', 'xiaoqi', null], ['jump', 'xiaoqi']], 'with'],
      [/改吵謝幕時誰站中間/, [['loop', 'ruyan', null], ['loop', 'hongxiao', null], ['go', 'ruyan', { x: 126, y: 152 }, { face: 'R' }], ['go', 'xiaoqi', { x: 154, y: 152 }, { face: 'L' }]], 'with']] },
    { when: /石頭壘成了田埂/, scene: 'farm', start: [['put', 'laohuai', { x: 128, y: 160 }], ['put', 'miao', { x: 196, y: 158 }], ['put', 'qiushui', { x: 222, y: 160 }], ['put', 'aniu', { x: 154, y: 164 }], ['put', 'player', { x: 104, y: 166 }], ['face', ['player', 'laohuai'], 'R'], ['face', ['miao', 'qiushui'], 'L']], cue: [
      [0, [['kneel', 'miao'], ['seq', ['item', 'aniu', 'bundle', 3], ['go', 'aniu', { x: 176, y: 166 }], ['go', 'aniu', { x: 154, y: 164 }, { face: 'L' }]]], 'with'],
      [/^俺不累！/, [['jump', 'aniu']], 'with'],
      [/^……你們看。/, [['emote', 'miao', '!', 1.8]], 'with'],
      [/看著牠從這塊土拱進那塊土/, [['seq', ['go', 'laohuai', { x: 176, y: 158 }, { face: 'R' }], ['kneel', 'laohuai']], ['seq', ['go', 'aniu', { x: 184, y: 172 }, { face: 'R' }], ['kneel', 'aniu']], ['seq', ['go', 'qiushui', { x: 214, y: 160 }, { face: 'L' }], ['kneel', 'qiushui']]], 'with']] },
    { when: /那塊地長出來的第一批菜，比別處的都小/, scene: 'f1', start: [['put', 'miao', { x: 61, y: 112 }], ['put', 'qiushui', { x: 99, y: 112 }], ['put', 'laohuai', { x: 80, y: 100 }], ['put', 'aniu', { x: 80, y: 126 }], ['put', 'player', { x: 122, y: 122 }], ['face', 'miao', 'R'], ['face', ['qiushui', 'player'], 'L']], cue: [
      [0, [['item', 'aniu', 'plate', 3]], 'with'],
      [/^可是甜。|可是吃起來好甜喔/, [['item', 'miao', 'bowl', 2]], 'with'],
      [/老漢要在地頭接一棵桃樹/, [['nod', 'laohuai']], 'with'],
      [/你一片葉子都沒搶到/, [['item', ['miao', 'qiushui', 'laohuai', 'aniu'], 'bowl', 3], ['emote', 'player', '汗', 2]], 'with']] },
    { when: /呂布說起了赤兔的事/, scene: 'f1', start: [['put', 'yaoguang', { x: 80, y: 100 }], ['put', 'lubu', { x: 61, y: 114 }], ['put', 'yan', { x: 99, y: 114 }], ['put', 'player', { x: 126, y: 122 }], ['face', 'lubu', 'R'], ['face', ['yan', 'player'], 'L']], cue: [
      [0, [['item', 'lubu', 'wine', 3], ['item', 'yan', 'wine', 3], ['item', 'yaoguang', 'wine', 3]], 'with'],
      [/^我沒有醉。星星本來就會轉/, [['headshake', 'yaoguang'], ['glow', 'yaoguang', '#c8d8ff', 2]], 'with'],
      [/^白頭髮的，下回再打/, [['jump', 'lubu']], 'with'],
      [/改喝茶。$/, [['droop', 'yan', 2]], 'with'],
      [/三個天下第一都沒起床/, [['emote', 'lubu', 'zz', 3], ['emote', 'yan', 'zz', 3], ['emote', 'yaoguang', 'zz', 3]], 'with']] },
    { when: /石頭敲起來(的聲音越|還是)不對勁，聽起來像是空的|那邊的石頭聲音還是不對|石頭敲起來越不對勁/, scene: 'f1', start: [['put', 'tie', { x: 61, y: 112 }], ['put', 'xuan', { x: 80, y: 100 }], ['put', 'miao', { x: 99, y: 112 }], ['put', 'player', { x: 122, y: 120 }], ['face', 'tie', 'R'], ['face', ['miao', 'player'], 'L']], cue: [
      [0, [['item', 'tie', 'hammer', 2.4]], 'with'],
      [/仙脈的氣被抽走了/, [['headshake', 'xuan']], 'with'],
      [/一年比一年晚/, [['droop', 'miao', 2.4]], 'with'],
      [/拼出了一張誰也沒見過的圖/, [['item', ['tie', 'xuan', 'miao'], 'paper', 3.4]], 'with']] },
    { when: /那根釘子比上一次亮/, scene: 'lava', start: [['hide', 'player'], ['put', 'xuan', { x: 196, y: 158 }], ['put', 'tie', { x: 170, y: 162 }], ['put', 'miao', { x: 144, y: 160 }], ['face', ['xuan', 'tie', 'miao'], 'R']], cue: [
      [0, [['seq', ['flash', '#ffd080', 0.6], ['wait', 0.5], ['flash', '#ffd080', 0.9]]], 'with'],
      [/^成了！這一根釘子|這根釘子以後不用/, [['jump', 'tie']], 'with'],
      [/沒有人像這樣守過仙脈/, [['face', 'xuan', 'L'], ['nod', 'xuan']], 'with'],
      [/種田的坐同一桌呀/, [['jump', 'miao']], 'with']] },
    { when: /少掉的那些/, scene: 'f1', start: [['put', 'mo', { x: 61, y: 112 }], ['put', 'shenyan', { x: 99, y: 112 }], ['put', 'ruyan', { x: 80, y: 100 }], ['put', 'player', { x: 122, y: 120 }], ['face', 'mo', 'R'], ['face', ['shenyan', 'player'], 'L']], cue: [
      [0, [['item', 'mo', 'book', 3]], 'with'],
      [/舊案卷我翻遍了/, [['item', 'shenyan', 'paper', 3]], 'with'],
      [/最老的那個版本，可/, [['droop', 'ruyan', 2]], 'with'],
      [/三個人對看了一眼/, [['face', 'mo', 'R'], ['face', 'ruyan', 'mo'], ['emote', 'shenyan', '…', 2.4]], 'with']] },
    { when: /柳如煙記下了十七個版本的同一個故事/, scene: 'f1', start: [['put', 'mo', { x: 61, y: 112 }], ['put', 'shenyan', { x: 99, y: 112 }], ['put', 'ruyan', { x: 80, y: 100 }], ['put', 'player', { x: 122, y: 120 }], ['face', 'mo', 'R'], ['face', ['shenyan', 'player'], 'L']], cue: [
      [0, [['item', 'mo', 'book', 3], ['item', 'shenyan', 'paper', 3], ['item', 'ruyan', 'paper', 3]], 'with'],
      [/全埋進了仙脈裡/, [['item', 'mo', 'book', 2.6]], 'with'],
      [/是自己走進仙脈裡的/, [['droop', 'shenyan', 3]], 'with'],
      [/都沒有說出那間客棧的名字/, [['face', 'ruyan', 'player'], ['droop', 'mo', 2.6], ['droop', 'ruyan', 2.6], ['droop', 'shenyan', 2.6]], 'with']] },
    // —— 心意：結成知己、戀人以後 ——
    { when: /夜裡，劍無歸在後院泡了一壺茶/, scene: 'rest', start: [['call', () => (G.weather === 'snow' ? [['put', 'p:snow', { x: 160, y: 179 }]] : [])], ['put', 'yan', { x: 302, y: 112 }], ['face', 'yan', 'L'], ['put', 'player', { x: 266, y: 112 }], ['face', 'player', 'R']], cue: [
      [0, [['item', 'yan', 'cup', 2.6]], 'with'],
      [/他沒有等到我/, [['droop', 'yan', 2.4]], 'with'],
      [/最後是你泡成的|結果那壺歸來茶，是你泡成的/, [['item', 'player', 'cup', 1.4], ['seq', ['wait', 1], ['item', 'yan', 'cup', 2.4]]], 'with'],
      [/^……傻子。我比你大三百歲/, [['headshake', 'yan']], 'with'],
      [/雪落進兩隻茶杯裡|熱氣飄到一處去了|把一整壺茶都喝完了/, [['item', 'yan', 'cup', 3], ['item', 'player', 'cup', 3]], 'with']] },
    // 二周目：金鈴提著刀包，快打烊的時候上門
    { when: /金鈴站在客棧門口/, scene: 'front', start: [['put', 'jinling', { x: 188, y: 156 }], ['face', 'jinling', 'L'], ['put', 'player', { x: 146, y: 152 }], ['face', 'player', 'R']], cue: [
      [0, [['item', 'jinling', 'bundle', 4]], 'with'],
      [/^哼，別緊張/, [['face', 'jinling', 'R']], 'with'],
      [/^上個月從這裡回去以後/, [['face', 'jinling', 'L']], 'with'],
      [/沒見他發過這麼大的火/, [['droop', 'jinling', 2.6]], 'with'],
      [/^……金姑娘/, [['in', 'lian', { x: 166, y: 146 }, { from: 'door', face: 'R' }]], 'pre'],
      [/分我一口灶就行/, [['bow', 'jinling']], 'with'],
      [/^灶房的事，?要問阿蓮/, [['face', 'player', 'lian']], 'with'],
      [/少掌櫃，讓她留下來吧/, [['face', 'lian', 'player'], ['nod', 'lian']], 'with'],
      [/把頭扭到一邊/, [['face', 'jinling', 'R'], ['item', 'jinling', 'bundle', 3]], 'with']] },
    // 瑤光在屋頂上講星燈
    { tag: 'h_yao_start', scene: 'roof', cue: [
      [0, [['loop', 'yaoguang', 'stars']], 'with'],
      [/天上的規矩好煩人喔/, [['loop', 'yaoguang', null], ['emote', 'yaoguang', '汗', 1.8]], 'with'],
      [/^除非/, [['glow', 'yaoguang', '#c8d8ff', 2.2]], 'with'],
      [/^星燈？/, [['emote', 'player', '?', 1.6]], 'with'],
      [/我的心口就會亮起一盞/, [['glow', 'yaoguang', '#fff4c8', 2.6]], 'with'],
      [/小掌櫃，陪我走一趟|你陪我去，好不好/, [['face', 'yaoguang', 'player'], ['droop', 'yaoguang', 1.8]], 'with']] },
    // 月下三盞茶第三步：屋頂上三個人一人一杯
    { when: /三個人並排坐在屋頂上，誰也沒有先開口/, scene: 'roof', cue: [
      [0, [['item', ['sunpo', 'jiu', 'baizhi'], 'cup', 4]], 'with'],
      [/倒是把妳們兩個等來了/, [['face', 'sunpo', 'jiu'], ['nod', 'sunpo']], 'with'],
      [/說得好像奴家會哭一樣/, [['face', 'jiu', 'R']], 'with'],
      [/妳的尾巴露出來了/, [['jump', 'jiu'], ['emote', 'jiu', '!', 1.6]], 'with'],
      [/每年中秋的規矩/, [['item', ['sunpo', 'jiu', 'baizhi'], 'cup', 3]], 'with']] },
    // 一鍋湯三個人第三步：灶房裡三個人鬆一口氣
    { when: /三個人在灶房那頭憋著氣/, scene: 'kitchen', start: [['put', ['player', 'lian', 'jinling', 'aishan'], [{ x: 256, y: 128 }, { x: 278, y: 108 }, { x: 282, y: 130 }, { x: 272, y: 156 }]], ['face', 'player', 'R'], ['face', ['lian', 'jinling', 'aishan'], 'L']], cue: [
      [0, [['droop', 'lian', 1.6], ['droop', 'jinling', 1.6], ['droop', 'aishan', 1.6]], 'with'],
      [/^我就說收汁要聽我的/, [['nod', 'jinling']], 'with'],
      [/^是炭火的功勞/, [['jump', 'aishan']], 'with'],
      [/湯要三個人都嚐過/, [['item', ['lian', 'jinling', 'aishan'], 'bowl', 3]], 'with']] },
    // 墨羽採了退燒的草，放在白芷的藥箱旁邊
    { tag: 'sib168_herb', scene: 'rest', start: [['put', 'player', { x: 124, y: 126 }], ['face', 'player', 'R'], ['put', 'baizhi', { x: 190, y: 128 }], ['face', 'baizhi', 'L']], cue: [
      [0, [['seq', ['in', 'moyu', { x: 164, y: 128 }, { face: 'R' }], ['give', 'moyu', 'baizhi', 'herb']]], 'with'],
      [/^這是……退燒的草|這是退燒的草/, [['item', 'baizhi', 'herb', 2.6]], 'with'],
      [/^嗯。.{0,5}(背陰的山溝|山溝的雪底下)/, [['nod', 'moyu']], 'with'],
      [/^……沒跟誰學/, [['face', 'moyu', 'L']], 'with'],
      [/她把草一根一根理齊/, [['item', 'baizhi', 'herb', 3]], 'with']] },
    { when: /瑤光拉著你爬上客棧的屋頂/, scene: 'roof', cue: [
      [0, [['flash', '#e8f4ff', 0.6]], 'with'],
      [/^可是我想留在這裡/, [['face', 'yaoguang', 'player']], 'with'],
      [/被人喜歡，臉會這麼燙呀/, [['emote', 'yaoguang', '♥', 2.6], ['glow', 'yaoguang', '#ffd8e8', 2.6]], 'with'],
      [/瑤光在屋頂上一直笑/, [['jump', 'yaoguang'], ['glow', 'yaoguang', '#fff4c8', 3]], 'with']] },
    { when: /墨羽和秋水一前一後走進後院，兩個人同時抬頭看天/, scene: 'rest', start: [['put', 'player', { x: 118, y: 134 }], ['face', 'player', 'R']], cue: [
      [0, [['in', ['moyu', 'qiushui'], [{ x: 180, y: 128 }, { x: 150, y: 128 }], { gap: 0.5 }]], 'with'],
      [/不會下的。溪水還是清的/, [['headshake', 'qiushui']], 'with'],
      [/兩個人誰也不看誰/, [['face', 'moyu', 'R'], ['face', 'qiushui', 'L']], 'with'],
      [/^……那要賭什麼/, [['face', 'moyu', 'qiushui'], ['face', 'qiushui', 'moyu']], 'with'],
      [/就替你削一個月的箭/, [['item', 'qiushui', 'arrow', 2.4]], 'with'],
      [/後院天天有人在吵天氣/, [['emote', 'moyu', '怒', 1.8], ['emote', 'qiushui', '怒', 1.8]], 'with']] },
    // ---------- 羈絆、心意、教招式 ----------
    // 羈絆、心意、學招式（道具畫在 art-08 的 v198bg）。B：站位全部寫好（後院、屋頂、門前、田裡、溪邊）；T：大堂、灶房照自動規則站，只補動作
    ...(() => {
      const B = (when, sc, min, list, cue, more) => ({ when, scene: sc, min, auto: false, prep: () => [...cast(list), ...(more || [])], cue });
      const T = (when, cue, o) => Object.assign({ when, cue }, o || {});
      const c = (rx, ...a) => [rx, a, 'with'], p = (rx, ...a) => [rx, a, 'pre'];   // 邊說邊做／做完才說
      const pr = (n, x, y) => ['put', 'p:g3_' + n, { x, y }], sh = (n, x, y) => ['show', 'p:g3_' + n, { x, y }], sky = (n) => ['put', 'p:g3_' + n, { x: 0, y: 179 }], no = (...n) => ['hide', n.map((k) => 'p:g3_' + k)];
      const it = (w, k, s) => ['item', w, k, s || 3], gv = (a, b, k) => ['give', a, b, k], em = (w, k, s) => ['emote', w, k, s || 1.8], lp = (w, a) => ['loop', w, a || null], sq = (...a) => ['seq', ...a], wt = (s) => ['wait', s], fc = (w, d) => ['face', w, d];
      const roof = (when, min, id, cue, more) => ({ when, scene: 'front', min, auto: false, prep: () => { const y = Play140.roofAt(0).y; return [...cast([[id, 178, y, 'L'], ['player', 146, y, 'R']]), ...(more || [])]; }, cue });   // 屋脊的高度跟著客棧等級變
      const kit = (id, act, more) => ({ scene: 'kitchen', start: [['put', id, 'stove'], ...(act ? [lp(id, act)] : []), ...(more || [])] });   // 他已經在灶前忙了
      // 左上那張桌子，兩個人對坐。v235：桌子的位置跟著客棧等級變（以前寫死的位置只對得上四級，其他等級兩個人會坐到不同桌、桌上的東西浮在半空）
      const T0 = () => Table35.list(G.innLevel).filter((t) => t.x < SCENE.F2).sort((a, b) => a.y - b.y || a.x - b.x)[0], seat0 = (i) => ({ get x() { return Math.round(Sim.seatPos(T0(), i).x); }, get y() { return Math.round(Sim.seatPos(T0(), i).y); } });
      const SL = seat0(0), SR = seat0(1), TT = { get x() { return T0().x; }, get y() { return T0().y + 2; } }, onT = (n) => ['put', 'p:g3_' + n, TT], table = (id) => [['put', 'player', SL], ['put', id, SR], fc('player', 'R'), fc(id, 'L'), ['sit', ['player', id]]];
      const mid = (id) => [['put', 'player', 'mid'], ['put', id, 'midR'], fc('player', 'R'), fc(id, 'L')];   // 站在大堂中間說話
      const MIR = [42, 142], mir = (id) => [['put', 'player', { x: 24, y: 152 }], ['put', id, { x: 62, y: 152 }], fc('player', 'R'), fc(id, 'L')];   // 櫃檯後面那面古鏡，一人站一邊
      const old = (rx) => Play140.S.find((s) => s.when && s.when.test && s.when.test(rx.source)) || { cue: [] };   // 原本的演出表
      return [
        // ---------- 羈絆：阿蓮、蘇嵐、白墨、青苗 ----------
        T(/正把一塊嫩豆腐片成細絲/, [c(/吵到你休息了嗎/, lp('lian'), em('lian', '!', 1.2)), c(/明天早點起來做給/, em('lian', '♥')), c(/從櫃子裡拿出一只碗/, it('lian', 'jar', 4)), c(/這一碗，?你先喝/, gv('lian', 'player', 'bowl'))], Object.assign({ min: 1230 }, kit('lian', 'chop'))),
        T(/這是我家傳下來的食譜/, [c(/這是我家傳下來的食譜/, it('lian', 'book', 4)), c(/試著做了一道/, gv('lian', 'player', 'plate')), c(/豆腐一放進嘴裡就化開了/, it('player', 'plate', 3)), c(/又有人愛吃了/, em('lian', '淚')), c(/把食譜翻到中間一頁/, it('lian', 'book', 5)), c(/這一頁妳要收好/, ['nod', 'player']), c(/昨天試著燉了一壺/, it('lian', 'jar', 3)), c(/布巾最裡面還捲著東西/, it('lian', 'blade', 4)), c(/從明天起，阿蓮就拿它切菜/, it('lian', 'blade', 4))]),
        T(/最喜歡的那道菜/, [c(/都會先看你最後吃的是/, it('lian', 'plate', 3)), c(/明天那一盤，阿蓮做兩份/, em('lian', '♥'))]),
        roof(/屋頂上傳來揮劍的聲音/, 1300, 'qing', [c(/屋頂上傳來揮劍的聲音/, ['practice', 'qing', 'sword', 4]), c(/你也還沒睡？/, lp('qing'), fc('qing', 'L'), em('qing', '!', 1.4)), c(/我是比武輸了/, ['droop', 'qing', 2.4]), c(/跑堂比練劍還難/, em('qing', '汗')), c(/快一點點也算變強/, ['slash', 'qing', 2])], [fc('qing', 'R')]),
        T(/蘇嵐搬了張板凳坐在大門裡面/, [c(/蘇嵐搬了張板凳坐在大門裡面/, sq(['go', 'qing', 'inside', { face: 'L' }], ['sitOwn', 'qing'], it('qing', 'blade', 4))), c(/劍修要先想清楚自己想守護什麼/, fc('qing', 'R')), c(/都得先過我這一關/, it('qing', 'blade', 3)), c(/那一夜沒有人來/, ['time', 420], sq(em('qing', 'zz', 3), ['go', 'player', ['near', 'qing', 16, 2], { face: 'L', slow: true }], gv('player', 'qing', 'bundle')))], { start: mid('qing') }),
        T(/白墨提著毛筆，把今天的菜單重新寫了一遍/, [c(/白墨提著毛筆/, lp('mo', 'f150_tally')), c(/菜名也得寫得好看/, lp('mo'), it('mo', 'paper', 4)), c(/這一手字，?倒還拿得出去/, gv('mo', 'player', 'paper'))], { start: [['put', 'mo', 'deskR'], ['put', 'player', ['near', 'mo', 20, 2]], fc('player', 'L')] }),
        T(/把在下的卷子撕了|當場就把卷子撕了/, [c(/把在下的卷子撕了|當場就把卷子撕了/, it('mo', 'paper', 2.4), ['tremble', 'mo', 1]), c(/究竟是為了什麼/, ['droop', 'mo', 2.4]), c(/剛才那句能不能再說一次/, it('mo', 'book', 3.4)), c(/一張一張重新寫過/, lp('mo', 'f150_tally')), c(/第一張給掌櫃/, lp('mo'), gv('mo', 'player', 'talisman'))]),
        T(/比聖賢書好看/, [c(/比聖賢書好看/, it('mo', 'book', 4)), c(/就寫在帳本的扉頁上/, em('mo', '汗')), c(/一飯一茶總關情/, it('player', 'book', 4))]),
        T(/人類為什麼要圍著桌子一起吃飯呀/, [c(/我也要一起吃/, ['jump', 'miao']), c(/第一碗陽春麵/, gv('player', 'miao', 'bowl'), sq(wt(1.6), lp('miao', 'e_rice191'))), c(/一個空碗骨碌碌從桌邊滾了下去/, lp('miao'), em('miao', '!', 1.4), sq(wt(0.4), sh('vine', 178, 160))), c(/它自己跑出來的|它自己就跑出來了/, fc('miao', 'R')), c(/我就叫它把壞人綁起來/, ['jump', 'miao'])]),
        T(/是我用三百年的靈氣養出來的喔/, [c(/是我用三百年的靈氣養出來的喔/, ['glow', 'miao', '#a8ffb0', 3]), c(/你們請我吃麵/, ['jump', 'miao'], em('miao', '♥'))]),
        B(/後院的老桃樹，一夜之間開滿了花/, 'rest', 1230, [['miao', 252, 120, 'L'], ['player', 222, 124, 'R']], [c(/它說大家都在/, fc('miao', 'R')), c(/我也想一直待在這裡/, fc('miao', 'L'), ['jump', 'miao']), c(/妳想待多久就待多久/, em('miao', '♥')), c(/整棵樹的仙桃都熟了/, no('bloom'), ['put', 'p:g3_ripe', { x: 0, y: 103 }], ['glow', 'miao', '#ffd0a0', 3], sq(wt(0.6), it('miao', 'fruit', 3)))], [pr('bloom', 0, 103), sky('petal')]),
        // ---------- 鐵山、胡九娘、姜鐵兒、玄塵 ----------
        T(/俺當年走鏢的時候，丟了一個兄弟/, [c(/小掌櫃，喝一杯/, it('shan', 'jar', 2.4)), c(/丟了一個兄弟/, ['droop', 'shan', 2.6]), c(/他把杯裡的酒喝完，杯/, it('shan', 'cup', 3)), c(/又倒了一杯，推到你面前/, gv('shan', 'player', 'cup'))]),
        T(/俺教你一道俺老家的菜/, [c(/把一整隻雞泡進米酒裡/, lp('shan', 'k_steam')), c(/俺那兄弟最愛吃這個/, lp('shan'), fc('shan', 'player')), p(/鐵山從床底下拖出一根用布纏著的鐵桿子/, scene('f1', [['shan', 164, 150, 'R'], ['player', 134, 150, 'R']], [sh('flag', 216, 166)])), c(/鏢局散了，旗俺捨不得丟/, ['droop', 'shan', 2]), c(/俺就扛著它/, fc('shan', 'L'), ['nod', 'shan'])], kit('shan')),
        T(/俺走鏢的時候用的/, [c(/這把刀給你/, it('shan', 'blade', 4)), c(/你拿去當菜刀/, gv('shan', 'player', 'blade')), c(/往後就砍排骨/, lp('shan', 'f150_hips'))]),
        roof(/屋頂上，胡九娘一個人對著月亮喝酒/, 1320, 'jiu', [c(/一個人對著月亮喝酒/, it('jiu', 'wine', 5)), c(/你們人類一輩子就那麼幾十年/, fc('jiu', 'L')), c(/說得跟那個人一模一樣/, gv('jiu', 'player', 'cup'))], [fc('jiu', 'R')]),
        T(/胡九娘靠在窗邊，?一個人喝酒/, [c(/靠在窗邊，?一個人喝酒/, it('jiu', 'wine', 5)), c(/說得跟那個人一模一樣/, gv('jiu', 'player', 'cup'))], { start: [['put', 'jiu', { x: 114, y: 50 }]] }),
        T(/「吃飽了，就不疼了。」/, [c(/那時候奴家傷得很重|那碗麵端到奴家面前/, ['droop', 'jiu', 2.4]), c(/他說：「吃飽了，就不疼了。」/, it('jiu', 'bowl', 3)), c(/一個模子刻出來的|也沒比你現在大多少呢/, em('jiu', '♪'))]),
        T(/奴家倒捨不得走了/, [c(/要到年底才會回來/, ['droop', 'jiu', 2]), c(/妳的酒錢，?我繼續記在帳上/, em('jiu', '♪')), c(/從袖子裡拿出一束月桂花/, sky('osm'))]),
        B(/姜鐵兒架起了小火爐，正在敲打一塊鐵胚/, 'rest', 1350, [['tie', 184, 128, 'R'], ['player', 146, 132, 'R']], [c(/少掌櫃，吵到你了/, lp('tie'), fc('tie', 'L'), em('tie', '!', 1.4)), c(/總算打完了|就最後那一把沒打完/, ['droop', 'tie', 2]), c(/想想我當初還跑進礦坑裡找|這回運氣好|差一點就回不來了/, em('tie', '汗')), c(/說好了喔|我再打一把，這回是給客棧的/, ['jump', 'tie'], sq(wt(0.8), lp('tie', 'forge')))], [pr('forge', 226, 130), lp('tie', 'forge')]),
        T(/這口鍋是照打劍的法子打的/, [c(/這口鍋是照打劍的法子打的/, ['practice', 'tie', 'forge', 2.6]), c(/八成要氣得跳腳/, lp('tie'), em('tie', '汗'))]),
        T(/布包裡是一把舊鍋鏟/, [c(/布包裡是一把舊鍋鏟/, it('tie', 'bundle', 4), ['droop', 'tie', 2.4]), c(/一錘下去就斷了/, em('tie', '汗')), c(/我騙了她三天/, ['droop', 'tie', 2.4]), c(/我不想騙你們/, fc('tie', 'player')), c(/^接得回去！/, ['jump', 'tie']), c(/我跟他說是妳接的/, ['nod', 'player']), p(/鍋鏟掛回了灶房原來的位置/, scene('rest', [['tie', 184, 128, 'R'], ['player', 146, 132, 'R']], [pr('forge', 226, 130), lp('tie', 'forge')], 1410))]),
        roof(/玄塵坐在屋頂上，?對著月亮畫符/, 1330, 'xuan', [c(/少掌櫃也睡不著/, lp('xuan'), fc('xuan', 'L')), c(/沒有一張是正的/, it('xuan', 'talisman', 3)), c(/師兄弟從小笑到大/, ['droop', 'xuan', 2.4]), c(/你人真好|少掌櫃，下次你該/, em('xuan', '♪'))], [lp('xuan', 'fu')]),
        T(/玄塵趴在窗台上，就著燈畫符/, [c(/就著燈畫符/, lp('xuan', 'fu')), c(/少掌櫃也睡不著/, lp('xuan')), c(/沒有一張是正的/, it('xuan', 'talisman', 3)), c(/師兄弟從小笑到大/, ['droop', 'xuan', 2.4]), c(/你人真好|少掌櫃，下次你該/, em('xuan', '♪'))], { start: [['put', 'xuan', { x: 114, y: 50 }]] }),
        T(/貧道今天熬了一鍋湯，是師父教的/, [c(/貧道今天熬了一鍋湯/, gv('xuan', 'player', 'bowl')), c(/湯色清得看得見碗底的花紋/, it('player', 'bowl', 4)), c(/師父還教過一個雷陣/, it('xuan', 'talisman', 4), ['glow', 'xuan', '#a8ccff', 3]), c(/^……應該？/, em('player', '汗')), c(/劈歪了算貧道的/, em('xuan', '汗'))]),
        T(/所以……貧道要正式拜託少掌櫃，收留貧道/, [c(/師父回信了/, it('xuan', 'paper', 4)), c(/貧道要正式拜託少掌櫃/, ['bow', 'xuan']), p(/歪扭扭的鎮宅符，玄/, scene('front', [['xuan', 178, 142, 'L'], ['player', 134, 148, 'R']], [sh('charm', 160, 124)], 480))]),
        // ---------- 金鈴、沈硯、柳如煙、艾山 ----------
        T(/金鈴對著一尾草魚/, [c(/看什麼看/, lp('jinling'), em('jinling', '怒')), c(/眼眶就紅了/, ['droop', 'jinling', 2]), c(/明天就煮給你看/, em('jinling', '怒', 1.4), sq(wt(1), lp('jinling', 'chop')))], Object.assign({ min: 1290 }, kit('jinling', 'chop'))),
        T(/金鈴天沒亮就出了門，天黑才回來/, [c(/天黑才回來/, ['hide', 'jinling'], sq(wt(0.3), ['in', 'jinling', ['near', 'player', 18, 0]])), c(/我去的是老太太家裡/, em('jinling', '怒', 1.4)), c(/她把一張寫滿字的菜單攤在桌上/, it('jinling', 'paper', 5)), c(/我把它劃掉，煮了一碗麵/, it('jinling', 'bowl', 3)), c(/淡了。讓開，我來/, em('jinling', '怒', 1.4), sq(wt(1.2), ['go', 'jinling', 'stove'], lp('jinling', 'k_soup')))], { auto: false, scene: 'f1', min: 1230, start: [['put', 'player', 'mid']] }),
        B(/坐在院子的石凳上擦鐵尺/, 'rest', 1290, [['shenyan', 266, 122, 'L', 'sit'], ['player', 232, 126, 'R']], [c(/坐在院子的石凳上擦鐵尺/, it('shenyan', 'blade', 6)), c(/鐵尺沾了露水/, it('shenyan', 'blade', 3)), c(/縣衙的人看到狼的腳印/, ['droop', 'shenyan', 2.6]), c(/後來，他死在山裡了/, ['droop', 'shenyan', 2.6]), c(/我穿上這身官服/, ['stand', 'shenyan'], lp('shenyan', 'ruler')), c(/以後妳進山找線索，算我一份/, lp('shenyan')), c(/多謝少掌櫃/, ['bow', 'shenyan'])]),
        T(/今天鎮上有個扒手/, [c(/肚子叫得比我還響/, em('shenyan', '汗')), c(/我就先請他吃了一碗你們的麵/, it('shenyan', 'bowl', 3)), c(/就說是審訊要用的/, em('player', '♪')), c(/哪裡好躲人/, lp('shenyan', 'f150_scan')), c(/把那幾條小路畫下來/, lp('shenyan'), it('shenyan', 'paper', 3))]),
        T(/知縣大人要調我回縣城，升我當捕頭/, [c(/我推掉了/, ['headshake', 'shenyan']), c(/這裡的辣油，在縣城買不到/, em('shenyan', '♪')), c(/沈硯把一塊磨得發/, sq(['go', 'shenyan', 'deskR', { face: 'L' }], it('shenyan', 'token', 3)))], { start: mid('shenyan') }),
        T(/在小本子上寫兩行/, [c(/在小本子上寫兩行/, lp('ruyan', 'f150_tally')), c(/我說了十年別人的故事/, lp('ruyan')), c(/寫到戲班散掉的那天|台塌那天就停了/, ['droop', 'ruyan', 2.4]), c(/這句台詞，?我記下了/, it('ruyan', 'book', 3))], { start: [['put', 'ruyan', { x: 114, y: 50 }]] }),
        T(/我寫了一段新書，叫《雲來客棧夜話》/, [c(/我寫了一段新書/, it('ruyan', 'book', 3)), c(/那一夜，大堂擠得/, ['guests', 9], ['go', 'player', { x: 118, y: 160 }, { face: 'R' }], sq(['go', 'ruyan', { x: 153, y: 144 }, { face: 'L' }], lp('ruyan', 'gavel'), wt(2.4), ['guests', 'cheer'])), c(/主角是你/, lp('ruyan'), ['go', 'ruyan', ['near', 'player', 18, 0]], em('player', '…')), c(/阿蓮從灶房探出頭來/, ['guests', 0], iff('lian', ['go', 'lian', 'counterEnd', { face: 'L' }])), c(/多說幾段名菜的來歷/, it('ruyan', 'book', 3))]),
        T(/寫得最多的，就是這間客棧/, [c(/寫得最多的，就是這間客棧/, it('ruyan', 'book', 4)), c(/說書人哪有說到一半就散場的道理/, lp('ruyan', 'gavel'))]),
        B(/艾山蹲在火堆旁邊/, 'rest', 1230, [['aishan', 184, 130, 'R'], ['player', 150, 132, 'R']], [c(/在沙漠裡迷了路就/, lp('aishan'), fc('aishan', 'L')), c(/駱駝就會帶你回家|駱駝聽見了，?會帶你回家/, em('aishan', '♪', 2.4)), c(/那個香料袋/, it('aishan', 'bundle', 3)), c(/第一串給你/, gv('aishan', 'player', 'plate'))], [pr('fire', 214, 134), lp('aishan', 'spice')]),
        T(/今天我教你做「大盤雞」/, [c(/今天我教你做「大盤雞」/, lp('aishan'), fc('aishan', 'player')), c(/雞塊和辣椒在大鍋裡翻滾/, lp('aishan', 'k_wok')), c(/大家分著吃，?才香|搶著吃，?才香/, lp('aishan'), fc('aishan', 'player')), c(/往鍋裡又撒了一把/, lp('aishan', 'spice')), c(/我都讓它帶一點沙漠的味道/, lp('aishan'), fc('aishan', 'player'), em('aishan', '♪'))], kit('aishan')),
        T(/望著西邊的官道/, [p(/艾山站在鎮口/, sq(['scene', 'mk_gate', { aishan: { x: 112, y: 160 }, player: { x: 236, y: 160 } }, 480], fc('aishan', 'L'), fc('player', 'L'), wt(2.6), ['scene', 'f1', { aishan: 'stove', player: { x: 262, y: 150 } }, 500], lp('aishan', 'k_grill')))]),
        T(/駝隊少了一個廚子，頂多就是大家瘦一圈|駝隊少個廚子，頂多大家瘦一圈|駝隊少一個廚子/, [c(/今天有個西邊來的商人/, it('aishan', 'paper', 3)), c(/我想了一整夜|我還是想了一整夜/, ['droop', 'aishan', 2]), c(/就停下來，?搭帳篷/, ['nod', 'aishan']), c(/把回信交給商人/, it('aishan', 'paper', 1.4), sq(wt(1.2), ['go', 'aishan', 'stove'], lp('aishan', 'k_grill'))), c(/領隊最愛吃烤饢/, sq(['go', 'aishan', 'stove'], lp('aishan', 'k_grill')))], { start: mid('aishan') }),
        // ---------- 劍無歸、謝夫、呂布、瑤光 ----------
        T(/水太滾，茶葉燙傷了/, [c(/這壺茶，?是誰泡的/, it('yan', 'cup', 3)), c(/水太滾，茶葉燙傷了/, ['headshake', 'yan']), c(/先等三口氣的工夫再沖/, it('yan', 'cup', 3))]),
        B(/深夜，後院有劍風聲/, 'rest', 1410, [['yan', 200, 128, 'R'], ['player', 144, 132, 'R']], [c(/後院有劍風聲/, ['practice', 'yan', 'sword', 5]), c(/用劍，?先要/, lp('yan'), fc('yan', 'L')), c(/菜盤早晚會打翻/, ['nod', 'player']), c(/你跟著比劃了幾招/, ['practice', 'player', 'sword', 4])]),
        T(/讓天下的劍客都有個地方歇腳|讓天下的劍客有個地方歇腳/, [c(/他已經老死了/, ['droop', 'yan', 2.6]), c(/他欠了我三百年/, it('yan', 'cup', 3)), c(/悟出了一劍/, it('yan', 'blade', 3)), c(/把布一圈一圈拆開/, sq(it('yan', 'bundle', 1.6), it('yan', 'blade', 4)), ['glow', 'yan', '#d8e8ff', 3]), c(/往後跟你們出門/, it('yan', 'blade', 3))]),
        T(/客人說「好吃」的時候，為什麼要笑/, [c(/為什麼要笑/, lp('xiefu', 'f150_think')), c(/嘴巴自己會咧開/, em('player', '♪')), c(/謝夫，也想試試看/, lp('xiefu'), ['glow', 'xiefu', '#ffa850', 3])]),
        T(/它一動也不動/, [c(/鍋裡的菜都糊了/, sq(['glow', 'xiefu', '#ff9a40', 0.7], wt(0.4), ['glow', 'xiefu', '#ff9a40', 0.7])), c(/它、它怎麼了/, em('lian', '汗')), c(/手忙腳亂地幫謝夫上油/, ['go', 'player', ['near', 'xiefu', -15, 2], { face: 'R' }], sq(lp('player', 'k_wipe'), wt(2.6), lp('player'), ['glow', 'xiefu', '#ffa850', 2])), c(/出一道白色的蒸汽/, ['put', 'p:g3_steam', ['near', 'xiefu', 0, 1]], ['quake', 0.4, 3], ['put', 'p:g3_wok', { x: 262, y: 170 }], em('player', '!', 1.4), em('lian', '!', 1.4)), c(/鐵鍋……謝夫會修/, it('xiefu', 'hammer', 3))], { scene: 'kitchen', start: [['put', 'xiefu', { x: 282, y: 140 }], fc('xiefu', 'R')] }),
        T(/有一天能替別人煮一碗讓人想家的湯/, [c(/按照主人的手記，這就叫做「好吃」/, em('player', '淚', 2.4), ['glow', 'xiefu', '#ffa850', 3])]),
        T(/這個叫「糖葫蘆」的東西，可以每天吃嗎/, [c(/這個叫「糖葫蘆」的東西/, it('yaoguang', 'fruit', 3)), c(/星星不會牙疼/, em('yaoguang', '…')), c(/四串可以嗎/, ['jump', 'yaoguang'])]),
        B(/瑤光坐在後院，?抱/, 'rest', 1320, [['yaoguang', 214, 126, 'R', 'floor'], ['player', 120, 116, 'R']], [c(/那個位置空了，你看得出來嗎/, fc('yaoguang', 'L')), c(/天上的姊姊們在叫我回去/, ['droop', 'yaoguang', 2.4]), c(/夜裡涼，進來喝湯/, go('player', 186, 128, 'R')), c(/我喜歡聽/, em('yaoguang', '♥')), c(/她朝天上伸出手/, lp('yaoguang', 'stars'), ['glow', 'yaoguang', '#b8ccff', 4], sq(wt(1), ['flash', '#a8c0ff', 0.4]))]),
        T(/拉成銀河的樣子/, [c(/拉成銀河的樣子/, it('yaoguang', 'plate', 4), ['glow', 'yaoguang', '#c8d8ff', 2]), c(/師傅看了也要服氣呀/, em('lian', '♪')), p(/瑤光抱著一個銅盤坐到門口/, scene('front', [['yaoguang', 180, 146, 'L', 'sitLow'], ['player', 146, 150, 'R']], [sky('disc')], 1380)), c(/就拿它保護大家/, ['glow', 'yaoguang', '#b8ccff', 3])]),
        T(/吾今日一人端了一百二十盤菜/, [c(/吾今日一人端了一百二十盤菜/, it('lubu', 'plate', 3)), c(/然後摔了三十盤/, em('player', '汗')), c(/明日吾端兩百盤/, ['jump', 'lubu']), p(/呂布把擂台邊的木樁一根一根扛回後院/, scene('rest', [['lubu', 206, 130, 'R'], ['player', 160, 132, 'R']], [pr('post', 228, 124), pr('post', 244, 130), pr('post', 226, 140), lp('lubu', 'w_towel')], 1350)), c(/好幾年沒有人能站到最後了/, lp('lubu'), fc('lubu', 'L')), c(/你們誰也不用怕/, lp('lubu', 'f150_flex')), c(/先把明天的盤子端穩再說/, lp('lubu'))]),
        roof(/呂布一個人坐在屋頂上，?望著北方/, 1410, 'lubu', [c(/吾當年，?負過很多人/, ['droop', 'lubu', 2.6]), c(/沒有一處，?吾想留下來/, fc('lubu', 'L')), c(/抽出一桿用布裹著的長戟/, fc('lubu', 'R'), lp('lubu', 'halberd'), ['glow', 'lubu', '#d0e4ff', 2.4]), c(/只有它一直跟著吾/, lp('lubu'), fc('lubu', 'L')), c(/吾拿它守這間客棧/, lp('lubu', 'halberd'))], [fc('lubu', 'R')]),
        // ---------- 白芷、孫婆婆、墨羽、阿牛 ----------
        B(/白芷坐在藥碾子前/, 'rest', 1410, [['baizhi', 212, 130, 'L', 'sitOwn'], ['player', 152, 132, 'R']], [c(/自己沒撐過去/, ['droop', 'baizhi', 2.6]), c(/大夫走到哪裡，哪裡就是醫館/, ['stand', 'baizhi'], fc('baizhi', 'L')), c(/灶房裡天天燉著湯/, em('baizhi', '♪'))], [pr('mill', 192, 134)]),
        T(/白芷和阿蓮圍著一口砂鍋/, [c(/人參要最後放/, ['headshake', 'lian']), c(/小火先煨著/, lp('baizhi', 'f150_think')), c(/兩人試了七八鍋/, lp('baizhi'), sq(gv('baizhi', 'player', 'bowl'), it('player', 'bowl', 3))), c(/有一半是熬錯的/, it('baizhi', 'jar', 3)), c(/也先到我這裡包紮/, it('baizhi', 'herb', 3))], { scene: 'kitchen', start: [['put', 'baizhi', 'stove'], ['put', 'lian', ['near', 'baizhi', 0, 18]], lp('baizhi', 'k_soup')] }),
        T(/一個老漢揹著發燒的孫子/, [c(/一個老漢揹著發燒的孫子/, ['in', ['o:老漢', 'o:小孫子'], [{ x: 104, y: 160 }, { x: 118, y: 164 }], { gap: 0.5 }], sq(wt(1.2), ['go', 'baizhi', { x: 134, y: 160 }, { face: 'L' }], ['kneel', 'baizhi'])), c(/再吃三帖藥/, ['stand', 'baizhi'], gv('baizhi', 'o:老漢', 'herb')), c(/老漢千恩萬謝/, ['bow', 'o:老漢'], sq(wt(1.6), em('baizhi', '…', 2.4))), c(/下個月初一，來這裡複診/, ['nod', 'o:老漢']), c(/連影子都看不見了/, ['out', ['o:老漢', 'o:小孫子'], { gap: 0.4 }], sq(wt(0.8), ['go', 'baizhi', 'inside', { face: 'L' }])), c(/我沒跟病人約過下一次/, ['droop', 'baizhi', 2.4]), c(/那我刻一塊牌子掛在門口/, ['go', 'player', ['near', 'baizhi', 18, 2], { face: 'L' }], fc('baizhi', 'R')), p(/客棧門口多了一塊小木牌/, scene('front', [['baizhi', 200, 146, 'L'], ['player', 134, 150, 'R'], ['o:阿婆', 104, 156, 'R']], [pr('sign', 182, 128)], 480))], { auto: false, scene: 'f1', min: 1110 }),
        T(/店面最小/, [c(/坐下陪婆婆喝杯茶/, gv('sunpo', 'player', 'cup')), c(/店面最小/, it('sunpo', 'cup', 3)), c(/他就會來第三回/, em('sunpo', '♪'))]),
        T(/這是我茶館當年的招牌茶/, [c(/這方子傳給你嘍/, gv('sunpo', 'player', 'paper')), c(/婆婆得在旁邊看著/, em('sunpo', '♥')), c(/就學會了這個/, it('sunpo', 'herb', 3))]),
        T(/一把缺了口的舊茶壺/, [c(/這把壺也該跟著回去|這把壺倒是一直跟著我|還當這輩子用不上它嘍/, it('sunpo', 'jar', 4)), c(/就放在側門那邊吧|擱在大堂吧|先放大堂吧/, sq(['go', 'sunpo', 'deskR', { face: 'L' }], ['show', 'p:g3_pot', { x: 86, y: 157 }])), c(/叫「佛跳牆」/, ['go', 'player', ['near', 'sunpo', 18, 2], { face: 'L' }], sq(wt(0.8), fc('sunpo', 'R'), em('sunpo', '♪')))]),
        B(/墨羽蹲在客棧後門的/, 'rest', 1300, [['moyu', 62, 104, 'R', 'kneel'], ['player', 118, 106, 'L']], [c(/放走|白狼/, ['stand', 'moyu']), c(/是他用手比給我看的/, lp('moyu', 'f150_palms')), c(/他從狼嘴裡把我搶下來/, lp('moyu')), c(/解下一塊舊木牌/, it('moyu', 'token', 6)), c(/他綁上這根羽毛/, it('moyu', 'token', 4)), c(/我就一個人住在山腳/, ['droop', 'moyu', 2.4]), c(/就來找我/, go('player', 100, 106, 'L')), c(/^……嗯。/, ['nod', 'moyu'])], [pr('print', 90, 112)]),
        B(/墨羽用荷葉把整隻雞包起來/, 'rest', 1230, [['moyu', 178, 130, 'L'], ['player', 146, 132, 'R']], [c(/墨羽用荷葉把整隻雞包起來/, fc('moyu', 'R'), ['kneel', 'moyu'], it('moyu', 'herb', 2), sq(wt(1.2), sh('coal', 206, 136))), c(/等泥殼自己裂/, fc('moyu', 'L')), c(/泥殼「喀」地裂開/, fc('moyu', 'R'), sq(wt(0.5), no('coal'), pr('chick', 206, 136), em('player', '!', 1.6), ['jump', 'player']))]),
        B(/一年裡最好的那支箭，要掛在家門口/, 'front', 1230, [['moyu', 144, 148, 'R'], ['player', 186, 150, 'L']], [c(/一直插在箭袋裡/, it('moyu', 'arrow', 3)), c(/墨羽踮起腳/, sq(go('moyu', 160, 140, 'R'), ['jump', 'moyu'], sh('arrow', 160, 107))), c(/現在有了/, fc('moyu', 'player'))]),
        T(/把一張紙翻過來看看/, [c(/把一張紙翻過來看看/, it('aniu', 'paper', 4)), c(/可是俺不識字/, em('aniu', '汗')), c(/先從你的名字開始/, ['go', 'player', ['near', 'aniu', 16, 3], { face: 'L' }]), c(/寫出了歪歪扭扭兩個字/, lp('aniu', 'f150_tally')), c(/俺頭一回寫自己的名字/, lp('aniu'), ['jump', 'aniu'], it('aniu', 'paper', 3))], { start: [['put', 'aniu', { x: 112, y: 162 }], fc('aniu', 'L')] }),
        B(/後院裡，鐵山和阿牛扳起了手腕/, 'rest', 1200, [['shan', 162, 130, 'R'], ['aniu', 202, 130, 'L'], ['player', 122, 134, 'R']], [c(/阿牛的力氣比牛還大/, lp('shan', 'f150_flex')), c(/扳起了手腕/, lp('shan'), ['tremble', ['shan', 'aniu'], 2.4], em('aniu', '汗'), sq(wt(2.4), no('tab'), pr('tab2', 182, 134), ['quake', 0.3, 2], em('aniu', '!', 1.4))), c(/就是不會使巧勁/, lp('shan', 'f150_hips')), c(/謝謝鐵山大哥/, ['bow', 'aniu']), c(/把一袋米從肩膀上摔了過去/, ['time', 390], lp('shan'), no('tab2'), it('aniu', 'bundle', 1), sq(wt(0.9), sh('pit', 236, 144), ['quake', 0.5, 5], fc('aniu', 'R'), em('player', '!', 1.4))), c(/就是這股巧勁/, lp('shan', 'f150_thumb'))], [pr('tab', 182, 134)]),
        // ---------- 海若、莫回 ----------
        T(/客棧的燈，為什麼打烊就要熄掉/, [c(/萬一有人半夜才走到這裡呢/, em('player', '…')), p(/門口睡著一個趕了一夜路的貨郎/, scene('front', [['haire', 140, 146, 'R'], ['player', 116, 152, 'R'], ['o:趕夜路的貨郎', 212, 148, 'L', 'lie']], [pr('lamp', 188, 140)], 345)), c(/^你看。|你看，你真的問了/, em('o:趕夜路的貨郎', 'zz', 3)), c(/我就唱潮聲給他們聽/, fc('haire', 'L'), lp('haire', 'p157_sing')), c(/現在沒有船了/, lp('haire'), em('haire', '♪', 2.4))]),
        roof(/深夜，?海若一個人坐在屋頂上，?望著東邊/, 1410, 'haire', [c(/想回去嗎|想回去了/, fc('haire', 'L')), c(/要是有船回不了家呢/, ['droop', 'haire', 2.2]), p(/她端了一碗熱粥放在你面前/, scene('f1', [['haire', 160, 150, 'L'], ['player', 140, 150, 'R']], [gv('haire', 'player', 'bowl')], 420)), c(/今天……煮給你/, it('player', 'bowl', 3)), c(/帶了一盞小燈出來/, it('haire', 'lamp', 4)), c(/從今天起點在客棧裡/, it('haire', 'lamp', 5), ['glow', 'haire', '#ffd080', 4])], [fc('haire', 'R')]),
        T(/我在塔上看著你的客棧，看了一整年|我又站回塔上/, [c(/看了一整年|我又站回塔上/, it('haire', 'lamp', 4)), c(/換我自己上岸|有人來接我，?是第一次|來接我的，?每次都是你/, em('haire', '♥')), p(/雲來客棧有一盞燈/, scene('front', [['haire', 172, 146, 'R'], ['player', 146, 150, 'R']], [pr('lamp', 190, 140)], 1380))]),
        T(/你每天早上都會先照一下櫃檯後面那面鏡子/, [c(/你每天早上都會先照一下/, fc('player', 'R')), c(/照完還要嘆一口氣/, ['droop', 'player', 2]), c(/它會以為是自己照得不好/, fc('mohui', 'L'))], { start: [pr('mirror', ...MIR), ...mir('mohui')] }),
        T(/莫回在廚房裡煮了一碗麵，湯頭金黃/, [c(/都先吃一碗這個/, lp('mohui'), fc('mohui', 'player')), c(/他吃完還是回頭了/, ['headshake', 'mohui']), c(/吃完，?就往前走吧/, gv('mohui', 'player', 'bowl')), c(/你把麵吃完，連湯也喝了/, it('player', 'bowl', 3)), c(/牠翻過身來，肚子最軟/, lp('mohui', 'mirror')), c(/應該也一樣|打鬼應該也好使|寫字大概也是/, lp('mohui'))], kit('mohui', 'k_noodle')),
        T(/如果哪天我把這座更漏和那面古鏡全都藏起來/, [c(/^會。有一點/, ['droop', 'player', 1.4]), c(/我不會藏的/, em('mohui', '♪')), c(/櫃檯後的鏡子裡有一道很淡的影子晃了一下/, no('mirror'), pr('ghost', ...MIR), fc('mohui', 'L'), em('mohui', '!', 1.4), sq(wt(1.6), em('mohui', '…', 2.4))), c(/走得很慢，走幾步就回頭/, no('ghost'), pr('mirror', ...MIR)), c(/別回頭了，前面還有人在等/, ['nod', 'mohui'])], { start: [pr('mirror', ...MIR), ...mir('mohui')] }),
        // ---------- 海老大、甜姑、鍾晚、顧曲 ----------
        T(/有人把房門拍得震天響/, [c(/有人把房門拍得震天響/, ['quake', 0.5, 2], em('player', '!', 1.6)), c(/現在都這麼晚了/, em('player', 'zz')), c(/跟老子上河邊去/, ['jump', 'hailao']), p(/那天夜裡，你們抓了滿滿一簍魚/, scene('g3_creek', [['hailao', 208, 160, 'L'], ['player', 128, 162, 'R']], [pr('fishfire', 168, 164), pr('fish', 238, 168)], 1380)), c(/這才叫「鮮」/, lp('hailao', 'f150_hips'), it('player', 'plate', 3), em('player', '♪'))], { min: 1320 }),
        roof(/海老大拎著一罈酒坐在屋頂上/, 1350, 'hailao', [c(/一聲都沒笑/, it('hailao', 'jar', 4)), c(/是拿來護一船人的/, fc('hailao', 'L')), c(/我才想起他說的話|我才想起他這話/, ['droop', 'hailao', 2.4]), c(/他把酒罈遞給你/, sq(gv('hailao', 'player', 'jar'), em('player', '汗', 2), ['jump', 'hailao'])), c(/浪頭把牠們全掀開/, lp('hailao', 'punch')), c(/應該使得出來了/, lp('hailao'), fc('hailao', 'L')), c(/摸出一副舊拳套/, it('hailao', 'bundle', 5)), c(/我戴著它跟你們進山/, lp('hailao', 'punch'))], [fc('hailao', 'R')]),
        T(/信封被海水泡得發皺/, [c(/信封被海水泡得發皺/, it('hailao', 'paper', 4)), c(/海老大趴在櫃檯上/, sq(['go', 'hailao', 'deskR', { face: 'L' }], lp('hailao', 'f150_tally'))), c(/船名叫雲來/, lp('hailao'), em('hailao', '怒', 1.4)), c(/海老大在門口站到日頭曬上門檻/, sq(['go', 'hailao', 'inside', { face: 'L' }], wt(1), fc('hailao', 'R'), ['jump', 'hailao'])), p(/門外颳起大風/, scene('front', [['hailao', 162, 140, 'R'], ['player', 112, 152, 'R']], [sky('wind'), ['quake', 0.5, 1], lp('hailao', 'f150_fan')], 500)), c(/往船頭這麼一站/, lp('hailao'), fc('hailao', 'L')), c(/現在，?給雲來用/, no('wind'), lp('hailao', 'f150_hips'))]),
        T(/客棧角落支起了一個糖水攤/, [c(/少掌櫃，快來快來/, gv('tiangu', 'player', 'bowl')), c(/牙都要酸倒了/, em('player', '汗')), c(/敢嫌我糖水太甜的/, em('tiangu', '!', 1.4)), c(/只為你一個人少放喔/, em('tiangu', '♪')), c(/這碗甜湯怎麼甜得剛剛好/, ['guests', 3], sq(wt(0.8), ['guests', 'cheer'])), c(/灌進竹筒裡/, ['guests', 0], it('tiangu', 'jar', 3))], { min: 1290, start: [pr('stall', 188, 160), ['put', 'tiangu', { x: 194, y: 148 }], ['put', 'player', { x: 150, y: 160 }], fc('player', 'R'), fc('tiangu', 'L')] }),
        T(/抱著那口舊銅鍋/, [c(/抱著那口舊銅鍋/, it('tiangu', 'jar', 5)), c(/我也在笑/, ['droop', 'tiangu', 2.6]), c(/我來喝，喝到見底/, ['go', 'player', ['near', 'tiangu', -15, 2], { face: 'R' }], fc('tiangu', 'L')), c(/「哇」地一聲哭了出來/, em('tiangu', '淚', 3.4), ['tremble', 'tiangu', 2.4])], { scene: 'kitchen', start: [['put', 'tiangu', { x: 282, y: 140 }], ['sitOwn', 'tiangu']] }),
        T(/甜姑從渡口搬來一塊舊招牌，掛在灶房門口/, [c(/甜姑從渡口搬來一塊舊招牌/, it('tiangu', 'bundle', 1.4), sq(wt(1), sh('shop', 216, 152))), c(/我昨晚自己刻的/, ['jump', 'tiangu']), c(/要吃甜的就上雲來客棧/, ['guests', 7], sq(wt(0.8), ['guests', 'cheer'])), c(/先誇他今天氣色好/, ['guests', 0], lp('tiangu', 'f150_wave')), c(/妳對誰都這麼說/, lp('tiangu')), c(/每一句都是真心的喔/, em('tiangu', '♥'))], { min: 480, start: [['put', 'tiangu', { x: 192, y: 156 }], ['put', 'player', { x: 170, y: 158 }], fc('tiangu', 'L'), fc('player', 'R')] }),
        T(/鍾晚站在大堂中央，看著大家擦桌子/, [c(/看著大家擦桌子、收碗、掃地/, iff('shan', lp('shan', 'c_sweep')), iff('qing', lp('qing', 'k_wipe')), iff('lian', lp('lian', 'k_wipe'))), c(/^……明天。/, em('zhongwan', '…')), c(/她拿起一塊抹布/, sq(['go', 'zhongwan', { x: 148, y: 116 }, { face: 'R' }], lp('zhongwan', 'k_wipe'))), c(/我第一次，?替/, lp('zhongwan'), fc('zhongwan', 'player'), iff('shan', lp('shan')), iff('qing', lp('qing')), iff('lian', lp('lian')))], { start: [['put', 'zhongwan', 'mid'], ['put', 'player', { x: 120, y: 154 }], fc('player', 'R'), fc('zhongwan', 'L')] }),
        roof(/鍾晚坐在屋脊上/, 1430, 'zhongwan', [c(/屋頂上傳來很輕的一聲鈴響/, ['practice', 'zhongwan', 'bell', 2.4], snd('bell', 0.5)), c(/少掌櫃，吵醒你了/, lp('zhongwan'), fc('zhongwan', 'L')), c(/天闕上從來沒有人應我一聲/, ['droop', 'zhongwan', 2.4]), c(/又敲了一下/, lp('zhongwan', 'bell'), snd('bell', 0.8)), c(/我再敲一下，報一聲平安/, lp('zhongwan'), fc('zhongwan', 'L')), c(/樓下不知道是誰/, ['practice', 'zhongwan', 'bell', 2.4], snd('bell', 0.6)), c(/有兩個人/, lp('zhongwan'), em('zhongwan', '♥')), c(/解下一根短木槌/, it('zhongwan', 'hammer', 6)), c(/遇到妖物，?我就敲/, it('zhongwan', 'hammer', 4))]),
        T(/客棧大門上多了一枚小銅鈴|門楣下的銅鈴被風吹得叮叮響/, [c(/我把它掛到門上了/, fc('zhongwan', 'L')), c(/門開了，一位趕夜路的客人走進來/, sq(['in', 'o:投宿的客人', ['near', 'zhongwan', 22, -6]]), no('bell'), sq(wt(0.1), pr('bell', 14, 150)), snd('bell', 0.9)), c(/客官裡面請/, ['bow', 'zhongwan']), c(/她抿了抿嘴/, em('zhongwan', '…', 2)), c(/雲來客棧的門鈴是從天上來的/, sq(['go', 'o:投宿的客人', 'stairs'], ['hide', 'o:投宿的客人']), em('zhongwan', '♪')), c(/我每天晚上都繞著客棧走一圈/, ['hide', 'o:投宿的客人'])], { scene: 'f1', min: 1290, start: [pr('bell', 14, 150), ['put', 'zhongwan', 'inside'], ['put', 'player', { x: 74, y: 178 }], fc('player', 'L'), fc('zhongwan', 'R')] }),
        T(/大堂裡傳來琵琶聲/, [c(/彈兩句，?停一停|聲音斷斷續續/, lp('guqu', 'pipa')), c(/啊，吵到你了/, lp('guqu'), ['go', 'player', ['near', 'guqu', -20, 8], { face: 'R' }], em('guqu', '!', 1.4)), c(/手指不聽話/, ['droop', 'guqu', 2]), c(/成了一支曲子/, lp('guqu', 'pipa'), em('player', '♪', 3))], { start: [['put', 'guqu', { x: 153, y: 144 }]] }),
        roof(/顧曲一個人坐在屋頂上/, 1290, 'guqu', [c(/明天會是什麼顏色，?連我也猜不到/, fc('guqu', 'L')), c(/我們再一起上來看/, em('guqu', '♪')), c(/隨手撥了一下琵琶/, lp('guqu', 'pipa')), c(/今晚你們就得平平安安回來/, lp('guqu'), fc('guqu', 'L')), c(/太響了，我在房裡只敢彈前四句/, em('guqu', '汗')), c(/從琴囊裡拿出另一把琵琶/, sq(it('guqu', 'bundle', 1.4), lp('guqu', 'pipa'))), c(/這一把叫焦尾/, lp('guqu'), fc('guqu', 'L')), c(/我就背這一把去/, lp('guqu', 'pipa'))], [fc('guqu', 'R')]),
        T(/顧曲把大家叫到大堂，抱著琵琶坐上了表演台/, [c(/抱著琵琶坐上了表演台/, ['go', 'player', { x: 118, y: 160 }, { face: 'R' }], ['go', 'guqu', { x: 153, y: 144 }, { face: 'L' }]), c(/曲名叫「雲來」/, em('guqu', '♪')), c(/分明是灶房在剁菜/, lp('guqu', 'pipa'), sq(wt(1.4), ['guests', 'cheer'])), c(/客棧有一首自己的曲子/, ['guests', 4], ['guests', '♪', 2.4]), c(/一步都沒有亂|身段真好，一步都沒亂/, lp('guqu')), c(/我就彈這一段/, lp('guqu', 'pipa'))], { min: 1290 }),
        // ---------- 紅綃、陸小七、秋水、槐伯、慧明、血手 ----------
        T(/紅綃一個人在空蕩蕩的大堂裡跳舞/, [c(/只有舞鞋擦著地板/, lp('hongxiao', 'p157_dance')), c(/沒見過人練舞啊/, lp('hongxiao'), fc('hongxiao', 'player'), em('hongxiao', '怒', 1.4)), c(/跳舞養不活人/, ['droop', 'hongxiao', 2]), c(/這可是你說的/, sq(em('hongxiao', '怒', 1.2), lp('hongxiao', 'ribbon')))], { start: [['put', 'hongxiao', { x: 153, y: 146 }], ['put', 'player', { x: 116, y: 158 }], fc('player', 'R')] }),
        T(/紅綃把一雙舞鞋放在桌上/, [c(/紅綃把一雙舞鞋放在桌上/, sq(['go', 'hongxiao', ['near', 'player', 24, 0], { face: 'L' }], ['show', 'p:g3_shoes', ['near', 'player', 12, 10]])), c(/一座都沒站上去過/, ['droop', 'hongxiao', 2.4]), c(/小是小，燈倒挺亮/, fc('hongxiao', 'R')), c(/把那雙舊鞋掛在了表演台的柱子上/, no('shoes'), it('hongxiao', 'bundle', 1.6), sq(['go', 'hongxiao', { x: 160, y: 146 }, { face: 'R' }], pr('shoes', 176, 132))), c(/袖子甩出去才燙人/, lp('hongxiao', 'ribbon')), c(/袖口真燙了一下/, lp('hongxiao'), fc('hongxiao', 'L'), ['glow', 'hongxiao', '#ff8a40', 3])]),
        T(/一位穿綢緞的戲班老闆找上門/, [c(/一位穿綢緞的戲班老闆找上門/, ['in', 'o:戲班老闆', ['near', 'player', -20, 10]], sq(wt(1.6), it('o:戲班老闆', 'coin', 2))), c(/好大的手筆/, lp('hongxiao', 'f150_hips')), c(/你給得起嗎/, lp('hongxiao')), c(/老闆甩甩袖子走了/, ['droop', 'o:戲班老闆', 1], sq(wt(0.8), ['out', 'o:戲班老闆']), sq(wt(1.6), fc('hongxiao', 'R'), em('player', '♪'))), c(/去把燈挑亮一點/, fc('hongxiao', 'player'), em('hongxiao', '怒', 1.4)), c(/滿堂客人的筷子還舉在半空/, ['guests', 9], ['go', 'player', { x: 118, y: 160 }, { face: 'R' }], sq(['go', 'hongxiao', { x: 153, y: 146 }], lp('hongxiao', 'ribbon'), ['glow', 'hongxiao', '#ff9050', 3], wt(1.6), ['guests', 'cheer'])), c(/要留給留得住我的地方/, lp('hongxiao'), fc('hongxiao', 'player'))], { extras: { 'o:戲班老闆': { skin: '#f0c8a4', hair: '#2a2020', style: ['hat', 'beard'], cloth: '#b88a3a', clothS: '#8e6a2a', accent: '#6a2a3a', pants: '#3a2a28' } } }),
        B(/把銅板一枚一枚往上疊/, 'rest', 1140, [['xiaoqi', 62, 106, 'R', 'kneel'], ['player', 108, 108, 'L']], [c(/掉進河裡，沒上來/, ['droop', 'xiaoqi', 2.4]), c(/又疊高一層了/, it('xiaoqi', 'coin', 1.4), em('xiaoqi', '♪'))], [pr('coins', 80, 110)]),
        B(/鎮上的孩子們圍成一圈/, 'rest', 900, [['xiaoqi', 178, 128, 'L'], ['player', 226, 134, 'L'], ['o:小男孩', 150, 126, 'R'], ['o:小女孩', 136, 134, 'R'], ['o:小胖孩', 156, 140, 'R']], [c(/看陸小七頭頂五個碗走來走去/, sq(go('xiaoqi', 194, 128, 'R', { slow: true }), go('xiaoqi', 178, 128, 'L', { slow: true }))), c(/摔破了算我的/, no('bowls'), gv('xiaoqi', 'o:小男孩', 'bowl')), c(/客棧後院碎了十二個碗/, sh('shard', 158, 148), ['jump', ['o:小男孩', 'o:小女孩', 'o:小胖孩']], ['in', 'lian', { x: 104, y: 112 }, { from: 'door' }], sq(wt(2), em('lian', '怒', 2.4))), p(/那些孩子把爹娘都拉來了/, scene('f1', [['xiaoqi', 153, 146, 'L'], ['player', 118, 160, 'R']], [['guests', 9], sky('bowls'), sq(wt(1.8), ['guests', 'cheer'])], 720)), c(/十二個碗沒有白摔/, no('bowls'), ['go', 'xiaoqi', ['near', 'player', 18, 0], { face: 'L' }])], [sky('bowls')]),
        B(/船撐回岸邊的時候，船艙裡的魚還在跳/, 'mk_dock', 1300, [['qiushui', 172, 156, 'L'], ['player', 132, 158, 'R']], [c(/你不用跟來的/, ['headshake', 'qiushui']), c(/他腿不好，下不了水了/, ['droop', 'qiushui', 2]), c(/船換我撐/, it('qiushui', 'pole', 3))], [pr('fish', 196, 162)]),
        T(/秋水把一條活魚放在砧板上/, [c(/^教你一件事/, fc('qiushui', 'player')), c(/刀起刀落，魚片薄得能透光/, lp('qiushui', 'chop')), c(/味道就少一半/, lp('qiushui'), it('qiushui', 'plate', 3)), c(/阿蓮要拜師了/, em('lian', '!', 1.6)), c(/先看水色/, fc('qiushui', 'player')), c(/你們等著吃魚就好/, em('qiushui', '♪'))], kit('qiushui')),
        B(/秋水撐著船，把下游被困的人家一戶一戶接到客棧/, 'creek_boat', 700, [['qiushui', 118, 152, 'R'], ['o:阿婆', 156, 152, 'L', 'floor'], ['o:小孫女', 172, 152, 'L', 'floor'], ['o:挑夫', 194, 152, 'L', 'floor']], [c(/秋水撐著船，把下游被困的人家/, it('qiushui', 'pole', 6)), p(/雨停那天，大堂裡擠滿了人/, scene('f1', [['qiushui', 158, 150, 'L'], ['player', 134, 152, 'R'], ['o:阿婆', 184, 158, 'L']], [no('rain'), ['guests', 10], pr('pennant', 208, 160), ['bow', 'o:阿婆'], sq(wt(1.6), em('qiushui', '…', 2))], 600))], [['hide', 'player'], sky('rain')]),
        B(/槐伯坐在後院，給一棵小桃樹綁上竹竿/, 'rest', 1050, [['laohuai', 222, 130, 'L', 'floor'], ['player', 160, 132, 'R']], [c(/就剩這一棵/, ['droop', 'laohuai', 2.2]), c(/它會長得好/, ['stand', 'laohuai'], ['nod', 'laohuai'])], [pr('sap', 196, 132)]),
        T(/拿出一罐金黃的蜂蜜/, [c(/她說，?甜的東西，?要分給大家吃/, ['droop', 'laohuai', 2]), c(/就當是她分給你們的/, gv('laohuai', 'player', 'jar')), c(/往後老頭子天天去看/, ['nod', 'laohuai'])]),
        ...[['開了第一朵花', 'sap1'], ['枝頭又長滿了花苞', 'sapb']].map(([s, k]) => B(new RegExp('後院那棵小桃樹，' + s), 'rest', 480, [['laohuai', 224, 130, 'L'], ['player', 160, 132, 'R']], [c(/開花了……開花了啊|又要開了/, em('laohuai', '♥')), c(/還以為再也種不出什麼嘍/, ['droop', 'laohuai', 2]), c(/這是雲來客棧的樹/, ['nod', 'laohuai']), c(/槐伯在樹下擺了一個蜂箱/, sq(go('laohuai', 236, 140, 'L'), sh('hive', 212, 146)))], [pr(k, 196, 132)])),
        T(/灶房裡還有木魚聲/, [c(/貧僧正在超渡這塊豆腐/, lp('huiming'), ['bow', 'huiming']), c(/豆腐也要超渡/, em('player', '汗')), c(/總得跟它說一聲對不住/, lp('huiming', 'beads')), p(/禪師走到每一桌/, scene('f1', [['huiming', 112, 126, 'L'], ['player', 140, 152, 'L']], [['memory', 720], ['guests', 8], sq(wt(1.2), ['go', 'huiming', { x: 176, y: 126 }, { face: 'R' }], ['guests', 'cheer'])])), p(/回來時常有人臉色發青/, ['cut', ['memory', 0], ['guests', 0], ['put', 'huiming', { x: 160, y: 152 }], ['face', 'huiming', 'L']]), c(/不如熬一缽清湯/, it('huiming', 'bowl', 4))], { scene: 'kitchen', min: 1290, start: [['put', 'huiming', 'stove'], lp('huiming', 'beads')] }),
        B(/慧明禪師坐在後院，面前擺著一碗/, 'rest', 1320, [['huiming', 262, 122, 'R', 'sit'], ['player', 226, 126, 'R']], [c(/燒得一手好肉|醬多糖少/, fc('huiming', 'L')), c(/自己只喝湯|他那個人，自己喝湯/, ['droop', 'huiming', 2.4]), c(/阿彌陀佛，?聞一聞，?不算破戒|想起的還是他/, ['bow', 'huiming'])], [['put', 'p:bowl', { x: 280, y: 107 }]]),
        T(/慧明禪師煮了一大鍋粥，又端出一盤素東坡肉/, [c(/貧僧想通了/, lp('huiming'), fc('huiming', 'player')), c(/這道菜不叫素東坡肉了/, it('huiming', 'plate', 3)), c(/一家送一碗/, it('huiming', 'bowl', 3)), c(/也該還回去/, ['bow', 'huiming'])], Object.assign({ min: 1110 }, kit('huiming', 'k_soup'))),
        T(/正把一顆甜菜根按在砧板上/, [c(/本座在處理它/, lp('xueshou'), fc('xueshou', 'player')), c(/那個小二以為你在殺人/, fc('player', 'o:小二'), ['tremble', 'o:小二', 2], em('o:小二', '汗', 2)), c(/端完才准走/, lp('xueshou', 'f150_hips')), c(/小二端了十二趟/, lp('xueshou', 'k_wok'), sq(it('o:小二', 'plate', 2.4), ['go', 'o:小二', { x: 196, y: 162 }], ['go', 'o:小二', { x: 244, y: 164 }], it('o:小二', 'plate', 2)))], { scene: 'kitchen', min: 1290, start: [['put', 'xueshou', 'stove'], lp('xueshou', 'chop'), ['put', 'o:小二', { x: 240, y: 164 }], fc('o:小二', 'R')] }),
        T(/血手廚魔一個人對著一桌菜，一道一道嚐過去/, [c(/一道一道嚐過去/, lp('xueshou', 'e_pick191')), c(/本座替宗主做了二十年的飯/, lp('xueshou')), c(/本座寧可有人來掀桌子/, ['tremble', 'xueshou', 1.2]), c(/這道太鹹/, it('player', 'plate', 3)), c(/把「太鹹」的那一道端回灶房/, em('xueshou', '!', 1.4), sq(wt(0.8), it('xueshou', 'plate', 1), ['go', 'xueshou', 'stove'], lp('xueshou', 'k_wok'))), c(/灶房裡飄起一片紅霧/, sq(['go', 'xueshou', ['near', 'player', 18, 0], { face: 'L' }], sky('redfog'), gv('xueshou', 'player', 'plate'))), c(/本座跟著去/, no('redfog'), ['nod', 'xueshou'])], { start: [['put', 'xueshou', 'L2']] }),
        T(/一個戴斗笠的人走進客棧，點了一碗紅麴燒肉/, [c(/一個戴斗笠的人走進客棧/, sq(['in', 'o:戴斗笠的人', ['seat', 1]], wt(1), it('o:戴斗笠的人', 'bowl', 1.6), wt(1), ['out', 'o:戴斗笠的人'])), c(/碗底壓著一張紙條/, it('player', 'paper', 3)), c(/是宗主的字|這回，?他自己來了/, it('xueshou', 'paper', 3)), c(/他才肯寫這兩個字/, ['droop', 'xueshou', 2.2]), c(/他把紙條摺好，?收進懷裡/, it('xueshou', 'paper', 1.6)), c(/本座聽得很清楚/, fc('xueshou', 'R')), c(/他轉身走回灶房/, sq(['go', 'xueshou', 'stove'], sky('redfog'))), c(/先過本座這一關/, fc('xueshou', 'player'))], { start: [['time', 1110]], extras: { 'o:戴斗笠的人': { skin: '#e8c09c', hair: '#1a1418', style: ['hat'], acc: '#3a2a22', cloth: '#3a2a30', clothS: '#24181e', accent: '#8a1a22', pants: '#1a1418' } } }),
        // ---------- 羈絆補的小動作（原本的演出表照用，只在後半段沒有動作的句子加） ----------
        T(/一個鬧事的惡霸帶著二十個打手衝進客棧/, [c(/一個鬧事的惡霸帶著二十個打手衝進客棧/, ['in', ['d_bully', 'd_thug1', 'd_thug2', 'd_thug3'], [{ x: 118, y: 156 }, { x: 104, y: 148 }, { x: 102, y: 162 }, { x: 88, y: 152 }], { run: true, gap: 0.2 }], sq(wt(1.4), em('player', '!', 1.4))), c(/在吾的客棧鬧事/, ['go', 'lubu', { x: 146, y: 152 }, { face: 'L' }]), c(/二十個打手整整齊齊地躺在門外/, it('lubu', 'plate', 1), sq(wt(0.5), ['go', 'lubu', { x: 132, y: 154 }, { run: true, face: 'L' }], ['quake', 0.4, 4], ['out', ['d_bully', 'd_thug1', 'd_thug2', 'd_thug3'], { run: true, gap: 0.1 }])), c(/客官，您的茶。請慢用/, it('lubu', 'cup', 3)), c(/剛才為什麼不用畫戟/, ['go', 'player', ['near', 'lubu', 20, 0], { face: 'L' }], fc('lubu', 'R')), c(/隔著一百五十步/, fc('lubu', 'L'), lp('lubu', 'bow')), c(/一箭就夠了/, lp('lubu'), fc('lubu', 'player'), ['nod', 'lubu'])], { extras: old(/一個鬧事的惡霸帶著二十個打手衝進客棧/).extras, start: [['put', 'player', { x: 172, y: 150 }], fc('player', 'L')] }),
        T(/牛大娘又提著一籃雞蛋|一籃雞蛋走進客棧/, [c(/提著一籃雞蛋/, it('niumom', 'bundle', 3), ['in', 'niumom', { x: 116, y: 156 }, { slow: true }]), c(/^娘！妳怎麼/, sq(['go', 'aniu', { x: 98, y: 152 }, { run: true, face: 'R' }], ['jump', 'aniu']), sq(wt(0.8), fc('niumom', 'L'))), c(/這籃雞蛋，?是自家的雞下的|就這籃雞蛋，?自家的雞下的/, fc('niumom', 'R'), ['bow', 'niumom'], sq(wt(1.2), gv('niumom', 'player', 'bundle'))), c(/一張蘿蔔排骨湯的方子/, gv('niumom', 'player', 'paper')), c(/跟定雲來客棧了/, ['bow', 'aniu'])], { start: [['put', 'player', 'mid'], fc('player', 'L')] }),
        T(/我說我排行第七，其實前面早就沒有人了|我跟你說過了吧/, [c(/其實前面早就沒有人了|他們全跑了，就我留下來/, ['droop', 'xiaoqi', 2.4]), c(/現在不是了/, fc('xiaoqi', 'player'), em('xiaoqi', '…')), c(/他從袖子裡變出一朵紙花/, sq(gv('xiaoqi', 'player', 'flower'), wt(0.6), ['out', 'xiaoqi', { run: true }]), sq(wt(1.6), it('player', 'flower', 3)))]),
        T(/後門口蹲著一個小乞兒/, [...old(/後門口蹲著一個小乞兒/).cue, c(/沒人跟你搶/, gv('jinling', 'cBeg', 'plate'), sq(wt(1), lp('cBeg', 'gobble'))), c(/連蒸籠紙都想舔乾淨/, ['droop', 'jinling', 2]), c(/的做法，?我寫給你/, ['go', 'jinling', ['near', 'player', 18, 0], { face: 'L' }], sq(wt(0.8), gv('jinling', 'player', 'paper')))], { scene: 'kitchen', extras: old(/後門口蹲著一個小乞兒/).extras, start: old(/後門口蹲著一個小乞兒/).start }),
        // ---------- 心意：阿蓮、蘇嵐、白墨、青苗、胡九娘 ----------
        T(/這輩子只要守好一口鍋/, [c(/剛煮好的桂花湯圓/, sq(it('lian', 'bowl', 1.6), ['go', 'lian', SR, { face: 'L' }], gv('lian', 'player', 'bowl'), ['sit', 'lian'])), c(/把這間客棧照顧好/, it('player', 'bowl', 3)), c(/我就變得貪心了/, em('lian', '♥')), c(/湯圓要涼了啦|請你不要說得這麼直/, em('lian', '!', 1.4)), c(/撥進了你的碗裡/, ['droop', 'lian', 1.6], gv('lian', 'player', 'bowl'), sq(wt(1), em('lian', '♥'))), c(/我明白了/, ['nod', 'lian']), c(/把那碗湯圓又往你這邊推了推/, gv('lian', 'player', 'bowl'), sq(wt(1.6), it('lian', 'bowl', 3)))], { min: 1290, start: [['put', 'player', SL], ['sit', 'player'], ['put', 'lian', { x: 168, y: 122 }], fc('player', 'R')] }),
        roof(/劍修的心裡不可以有牽掛/, 1320, 'qing', [c(/蘇嵐抱著劍，?望著青嵐山的方向/, it('qing', 'blade', 5)), c(/劍修的心裡不可以有牽掛/, fc('qing', 'L')), c(/我心裡已經有牽掛了/, em('qing', '♥')), c(/那你可不能反悔/, ['jump', 'qing'], em('qing', '♥')), c(/當你一輩子的護店劍仙/, ['slash', 'qing', 2])], [fc('qing', 'R')]),
        T(/在下寫了一夜，沒有一個寫得像樣/, [c(/自以為什麼字都會寫/, lp('mo', 'f150_tally')), c(/在下寫了一夜，沒有一個寫得像樣/, lp('mo'), ['droop', 'mo', 2]), c(/密密麻麻，寫的都是你的名字/, it('mo', 'paper', 5), sq(wt(1), em('mo', '汗'))), c(/這疊紙，?在下要收起來/, it('mo', 'paper', 1.4), sq(wt(1), fc('mo', 'L'), em('mo', '♥'))), c(/在下一樣記得清清楚楚/, ['nod', 'mo'])], { start: [['put', 'mo', 'deskR'], ['put', 'player', ['near', 'mo', 20, 2]], fc('player', 'L'), fc('mo', 'R')] }),
        T(/老桃樹結的第一顆「家人桃」/, [c(/抱著一顆圓滾滾的仙桃/, it('miao', 'fruit', 5), ['go', 'miao', ['near', 'player', 18, 0], { slow: true, face: 'L' }]), c(/三百年，我都是一個人/, ['droop', 'miao', 2.2]), c(/我是樹變的，不會長大/, ['headshake', 'miao']), c(/可是「家人」我懂喔|我就懂喔/, ['jump', 'miao']), c(/這顆桃子給你/, gv('miao', 'player', 'fruit'), em('miao', '♥'))], { start: [['put', 'player', 'mid'], ['put', 'miao', { x: 194, y: 158 }], fc('player', 'L'), fc('miao', 'L')] }),
        T(/奴家以為自己等的，一直是那個請奴家吃麵的人/, [c(/奴家活了五百年/, it('jiu', 'wine', 4)), c(/一直是那個請奴家吃麵的人/, ['droop', 'jiu', 2.2]), c(/回頭對奴家笑那一下/, em('jiu', '♥')), c(/人哪有五百年/, ['headshake', 'jiu']), c(/^嗯。你說的|你說的，?奴家記住了/, em('jiu', '♥')), c(/再叫一聲來聽聽/, ['droop', 'jiu', 1.6], sq(wt(1.4), em('jiu', '♪')))]),
        // ---------- 心意：鐵山、姜鐵兒、玄塵、金鈴、沈硯、柳如煙 ----------
        T(/俺這條命，是老周拿他的命換回來的/, [c(/把一罈封了泥的老酒放在桌上/, it('shan', 'jar', 4)), c(/是老周拿他的命換回來的/, ['droop', 'shan', 2.4]), c(/家裡撇下嫂子|老周家裡有嫂子/, ['droop', 'shan', 2.4]), c(/這輩子不成家/, fc('shan', 'player')), c(/鐵山的手還按在封泥上/, it('shan', 'jar', 3), ['droop', 'shan', 2.2]), c(/是俺自己拿來綁自己的/, fc('shan', 'player')), c(/現在倒怕了/, em('shan', '汗')), c(/也不是當大哥的那種/, em('shan', '♥', 2.2)), c(/那條規矩，今天就改了它/, ['nod', 'player']), c(/總得把日子過好/, ['nod', 'shan']), c(/鐵山搓著手在原地轉了兩圈/, sq(['stand', 'shan'], ['go', 'shan', { x: 150, y: 92 }, { run: true }], ['go', 'shan', SR, { run: true, face: 'L' }], ['sit', 'shan'], onT('bowl3'), wt(0.5), it('shan', 'bowl', 1.6), it('player', 'bowl', 1.6), wt(1.7), no('bowl3'), ['stand', 'shan'], fc('shan', 'R'), it('shan', 'bowl', 1.4), ['droop', 'shan', 2.2])), c(/俺也有家了/, fc('shan', 'L'), ['glow', ['shan', 'player'], '#ffe0a0', 2.6]), c(/俺想再說一次/, onT('bowl3'), it('shan', 'jar', 2)), c(/這碗我先乾了/, it('player', 'bowl', 2.4)), c(/兩碗碰在一起/, it('shan', 'bowl', 1.6), it('player', 'bowl', 1.6), sq(wt(1.8), no('bowl3'), ['stand', 'shan'], fc('shan', 'R'), it('shan', 'bowl', 1.4), ['droop', 'shan', 2.4]))], { min: 1320, start: table('shan') }),
        T(/一枚小小的鐵戒指/, [c(/我打了一個東西給你/, ['jump', 'tie']), c(/一枚小小的鐵戒指/, gv('tie', 'player', 'token'), sq(wt(0.9), ['glow', 'player', '#ffe0a0', 2])), c(/送給最重要的人/, em('tie', '♥')), c(/那下次我打一對|下次我打一對/, ['jump', 'tie'], em('tie', '♥')), c(/夥伴信物/, ['jump', 'tie'])]),
        T(/在祖師爺面前立過誓/, [c(/雙手捧著一張符，?放在你手心/, gv('xuan', 'player', 'talisman')), c(/這不是那種意思/, em('xuan', '怒', 1.4)), c(/在祖師爺面前立過誓/, lp('xuan', 'f150_palms')), c(/貧道是被人護著才活下來的/, lp('xuan'), ['droop', 'xuan', 2]), c(/貧道畫壞了十七張才畫成/, em('xuan', '汗')), c(/這就叫道友/, ['nod', 'xuan'], em('xuan', '♪')), c(/符紙在你的掌心裡發著熱/, it('player', 'talisman', 5), ['glow', 'player', '#ffe0a0', 3])]),
        T(/湯頭我熬了三遍/, [c(/你過來，?嚐嚐這個/, lp('jinling'), ['go', 'jinling', ['near', 'player', 18, 0], { face: 'L' }], sq(wt(1), gv('jinling', 'player', 'bowl'))), c(/是一碗陽春麵/, it('player', 'bowl', 4)), c(/是前兩遍我不滿意/, fc('jinling', 'R'), em('jinling', '怒', 1.4)), c(/我就想做給你一個人吃/, fc('jinling', 'L'), em('jinling', '♥')), c(/不准吃膩/, em('jinling', '怒', 1.2), sq(wt(1.4), fc('jinling', 'R'), em('jinling', '♥'))), c(/便宜你了/, fc('jinling', 'R'))], kit('jinling', 'k_soup')),
        T(/我怎麼查都查不明白/, [c(/我從來沒有失手過/, it('shenyan', 'token', 2.4)), c(/我怎麼查都查不明白/, lp('shenyan', 'f150_think')), c(/這種事，?我不擅長/, lp('shenyan'), em('shenyan', '汗')), c(/^……結案。/, ['nod', 'shenyan']), c(/沈硯笑了一下/, em('shenyan', '♥')), c(/我就守著這間客棧，守著你/, ['nod', 'shenyan'])]),
        T(/我新寫的那段書，結局還沒寫/, [c(/結局還沒寫/, it('ruyan', 'book', 4)), c(/掌櫃喜不喜歡她/, ['droop', 'ruyan', 1.8]), c(/這個結局該怎麼寫/, em('ruyan', '♥')), c(/好俗的結局/, ['headshake', 'ruyan']), c(/我好喜歡/, it('ruyan', 'book', 3), em('ruyan', '♥')), c(/也是個好結局/, lp('ruyan', 'f150_tally'))]),
        // ---------- 心意：艾山、呂布、謝夫、白芷、墨羽、瑤光 ----------
        T(/就把最好的饢分一半給他/, [c(/掰開一個剛出爐的饢/, it('aishan', 'bun', 1.6), sq(wt(1.4), gv('aishan', 'player', 'bun'))), c(/願意收下嗎/, em('aishan', '…')), c(/另一半，?我們一起吃/, it('player', 'bun', 3), it('aishan', 'bun', 3)), c(/我要唱一整夜的歌/, ['jump', 'aishan'], sq(wt(0.6), lp('aishan', 'p157_sing'))), c(/一輩子都分/, ['jump', 'aishan'], em('aishan', '♪'))]),
        T(/吾想了三天三夜，決定了一件大事/, [c(/決定了一件大事/, ['jump', 'lubu']), c(/什麼事/, em('player', '…', 1.4)), c(/要拜汝為義父/, ['bow', 'lubu'], sq(wt(0.6), ['kneel', 'lubu']), sq(wt(0.8), em('player', '!', 1.6))), c(/你看起來比我大二十歲/, ['headshake', 'player'], em('player', '汗')), c(/絕對不會再換義父了/, ['bow', 'lubu']), c(/在全客棧的爆笑聲中/, ['stand', 'lubu'], sq(wt(0.3), ['jump', 'lubu']), em('player', '汗', 3), ...['lian', 'qing', 'shan'].map((k) => iff(k, sq(em(k, '♪', 2.4), ['jump', k]))))]),
        T(/在提出之前，必須先說明一項限制/, [c(/心核最深的那一格/, ['glow', 'xiefu', '#ff9a40', 2]), c(/謝夫給不起/, ['bow', 'xiefu']), c(/停止尋找|謝夫不找了/, fc('xiefu', 'player')), c(/它應該叫……「家人」|排在第一個的名字/, lp('xiefu', 'f150_think')), c(/^完全正確/, lp('xiefu'), ['nod', 'player']), c(/桌上也擺一副你的碗筷/, gv('player', 'xiefu', 'bowl')), c(/青光一層一層褪下去|亮成橙色/, ['glow', 'xiefu', '#ff9a40', 6])]),
        T(/安神香囊，我配的/, [c(/白芷把一個香囊放在你手心/, gv('baizhi', 'player', 'bundle')), c(/睡前放在枕邊/, it('player', 'bundle', 3)), c(/先亂的是我自己的/, em('baizhi', '♥')), c(/換我替妳把脈/, ['go', 'player', ['near', 'baizhi', -13, 0], { face: 'R' }]), c(/^……你會嗎/, em('baizhi', '…')), c(/白芷別過臉去/, fc('baizhi', 'R'), em('baizhi', '♥')), c(/我就當一輩子的雲來大夫/, ['nod', 'baizhi'])], { start: mid('baizhi') }),
        B(/獵人一輩子只削一支「守心箭」/, 'rest', 1350, [['moyu', 266, 122, 'L', 'sit'], ['player', 232, 126, 'R']], [c(/低頭削著一支箭/, lp('moyu', 'carve')), c(/要送給最想守護的人/, lp('moyu'), it('moyu', 'arrow', 3)), c(/一直不知道要送給誰/, ['droop', 'moyu', 2.2]), c(/他把那支箭遞到你面前/, ['stand', 'moyu'], ['go', 'moyu', { x: 250, y: 126 }, { face: 'L' }], it('moyu', 'arrow', 5)), c(/^我收下。以後我們互相照應/, gv('moyu', 'player', 'arrow')), c(/這支箭太貴重了/, ['headshake', 'player']), c(/那就當作夥伴的信物/, gv('moyu', 'player', 'arrow')), c(/^……嗯。/, ['nod', 'moyu']), c(/墨羽難得地笑了/, em('moyu', '♥'))]),
        roof(/勺柄最尾端的那個位置，以前是我/, 1350, 'yaoguang', [c(/指著北斗的方向/, lp('yaoguang', 'stars')), c(/以前是我|以前每天晚上都是我/, lp('yaoguang'), fc('yaoguang', 'L')), c(/每天照著一樣的路轉圈圈/, ['droop', 'yaoguang', 2.4]), c(/我就在想今晚要先跟你說哪一件了/, em('yaoguang', '♪')), c(/這樣的人叫「知己」/, ['jump', 'yaoguang']), c(/掌心浮起一點星光/, ['glow', 'yaoguang', '#c8d8ff', 2], sq(wt(1.4), ['go', 'yaoguang', ['near', 'player', 16, 0], { face: 'L' }], ['glow', 'player', '#c8d8ff', 4])), c(/它會替我看著你/, ['glow', 'player', '#c8d8ff', 3]), c(/還不能說「喜歡」/, ['droop', 'yaoguang', 2]), c(/我一定先找到你/, em('yaoguang', '♪'))], [fc('yaoguang', 'R')]),
        // ---------- 心意：阿牛、海若、孫婆婆、劍無歸、莫回、海老大 ----------
        T(/俺底下有一個弟弟、兩個妹妹/, [c(/阿牛扛來兩碗陽春麵/, it('aniu', 'bowl', 2.4), sq(['go', 'aniu', SR, { face: 'L' }], gv('aniu', 'player', 'bowl'), em('aniu', '汗'))), c(/俺爹走的時候只留了一句/, ['droop', 'aniu', 2.2]), c(/太不厚道/, ['headshake', 'aniu']), c(/起碼有一百碗了/, it('aniu', 'bowl', 3)), c(/往後你的擔子，分一半給俺扛/, lp('aniu', 'f150_flex')), c(/換我幫你扛/, lp('aniu'), ['nod', 'player']), c(/把自己碗裡的蛋夾到了你碗裡/, gv('aniu', 'player', 'bowl'), em('aniu', '♪'))], { min: 1290, start: [['put', 'player', SL], ['sit', 'player'], fc('player', 'R'), ['put', 'aniu', { x: 178, y: 122 }]] }),
        B(/走到街口，看見門口那盞燈還亮著/, 'front', 1380, [['haire', 178, 146, 'R'], ['player', 146, 150, 'R']], [c(/在客棧門口點起那盞燈|海若照例在客棧門口/, sq(wt(0.6), sh('lamp', 196, 140), wt(0.8), fc('haire', 'L'))), c(/你坐在底下打瞌睡/, em('player', '汗')), c(/也換你等等我/, em('haire', '♥')), c(/都會記得要回來/, ['nod', 'haire'], em('haire', '♥')), c(/門口那盞燈旁邊，?多掛了一盞/, ['go', 'player', { x: 206, y: 150 }, { face: 'L' }], sq(wt(1.4), sh('lamp2', 212, 140)), fc('haire', 'R')), c(/我很會等人/, ['headshake', 'haire']), c(/我就繼續替這間客棧點燈/, fc('haire', 'R'), ['glow', 'haire', '#ffd080', 3])], [sky('fog')]),
        B(/婆婆收著的那塊老茶餅/, 'g3_room', 1290, [['sunpo', 152, 148, 'L'], ['player', 128, 156, 'R']], [c(/從箱底拿出一個紅布包/, ['droop', 'sunpo', 1.2], sq(wt(1.2), it('sunpo', 'bundle', 6), go('sunpo', 180, 152, 'L', { slow: true })), sq(wt(1.6), go('player', 154, 156, 'R', { slow: true }))), c(/喝，路上遇了山洪/, ['droop', 'sunpo', 2.8]), c(/婆婆一個也沒點頭/, ['headshake', 'sunpo']), c(/那一塊就空了四十多年/, ['droop', 'sunpo', 2.4]), c(/這對銀鐲子，?是我娘留給我的/, gv('sunpo', 'player', 'token'), sq(wt(1), ['glow', 'player', '#e8f0ff', 2])), c(/鐲子我收好了/, ['bow', 'player'], sq(wt(1.2), em('sunpo', '淚', 2))), c(/孫婆婆成了你的祖母/, em('sunpo', '♥'))]),
        B(/我在孤峰上待了三百年/, 'rest', 1350, [['yan', 236, 124, 'L'], ['player', 178, 130, 'R']], [c(/劍無歸正在練劍/, ['slash', 'yan', 2], it('player', 'cup', 2.4), sq(wt(1.4), ['go', 'yan', { x: 262, y: 122 }, { face: 'R' }], sh('sword', 286, 107), wt(0.3), fc('yan', 'L')), sq(['go', 'player', { x: 230, y: 124 }, { face: 'R' }], sh('tea', 274, 105))), c(/上山求劍的人不少/, ['headshake', 'yan']), c(/菜刀拿得比誰都穩/, ['droop', 'yan', 2]), c(/有人拿命替我擋了一劍/, ['droop', 'yan', 2.4]), c(/劍無歸把斷劍推到你面前/, no('sword'), gv('yan', 'player', 'blade'), sq(wt(1), it('player', 'blade', 5))), c(/叫我一聲師父吧|叫聲師父來聽聽/, ['nod', 'yan']), c(/師父。那我以後/, ['bow', 'player']), c(/第一條門規/, em('player', '汗')), c(/這一式叫/, ['go', 'yan', { x: 182, y: 122 }, { face: 'L' }], ['go', 'player', { x: 232, y: 128 }, { face: 'L' }], sky('leaves')), c(/劍氣掃過整個後院/, ['slash', 'yan', 4], no('leaves'), sky('sweep'), ['flash', '#d8ecff', 0.35], ['quake', 0.5, 4], sq(wt(2), em('player', '!', 1.6))), c(/白髮劍仙唯一的弟子/, no('sweep'), fc('yan', 'R'), ['bow', 'player'])]),
        T(/照完還站在那裡不走的/, [c(/先壓一下翹起來的頭髮/, lp('player', 'f150_think')), c(/照完還站在那裡不走的/, lp('player'), ['droop', 'mohui', 2]), c(/明天早上，我還想看你壓頭髮/, em('mohui', '♥')), c(/那說好了。翹起來的那一撮/, ['nod', 'mohui'], em('mohui', '♥')), c(/鏡子裡的兩個人，一起笑了/, fc('player', 'R'), fc('mohui', 'L'), em(['player', 'mohui'], '♪', 2.4)), c(/^我懂。/, ['nod', 'mohui'])], { start: [pr('twin', ...MIR), ...mir('mohui')] }),
        T(/老子艙房裡掛了七塊木牌/, [c(/海老大把一罈海酒往桌上重重一放/, it('hailao', 'jar', 3), ['quake', 0.35, 4], em('player', '!', 1.2)), c(/有七個弟兄沒回來/, ['droop', 'hailao', 3]), c(/老子那天就發了誓/, ['headshake', 'hailao']), c(/就是把兄弟！/, lp('hailao', 'f150_flex')), c(/喝了這碗酒/, lp('hailao'), gv('hailao', 'player', 'bowl')), c(/你端起碗，跟他碰了一下/, it('hailao', 'bowl', 2.4), it('player', 'bowl', 2.4), sq(wt(2.2), em('player', '汗', 2))), c(/屋樑上的灰都震了下來/, ['quake', 0.6, 3], lp('hailao', 'f150_hips'), sq(wt(1.4), em('hailao', '淚', 2)))], { min: 1320, start: table('hailao') }),
        // ---------- 心意：鍾晚、甜姑、顧曲、紅綃、陸小七、槐伯、慧明、血手 ----------
        B(/我在天闕報更/, 'front', 1410, [['zhongwan', 174, 142, 'R'], ['player', 146, 148, 'R']], [c(/拿指尖碰了碰那枚銅鈴|伸出一根手指，?碰了碰那枚銅鈴/, it('zhongwan', 'token', 0.6), snd('bell', 0.5)), c(/沒想過明天|明天，沒想過/, fc('zhongwan', 'L')), c(/走到很後面、很後面的日子/, ['droop', 'zhongwan', 2]), c(/我想陪你一起過/, em('zhongwan', '♥')), c(/我們一起搖鈴/, em('zhongwan', '♥')), c(/她伸手搖了一下銅鈴/, fc('zhongwan', 'R'), ['practice', 'zhongwan', 'bell', 1.8], snd('bell', 0.9), sq(wt(2), fc('zhongwan', 'L'), ['tremble', 'zhongwan', 1.8])), c(/這句話說出口了/, ['headshake', 'zhongwan']), c(/我替少掌櫃報更/, ['nod', 'zhongwan'])], [pr('bell', 182, 124)]),
        T(/你知道我為什麼在渡口熬了十年紅豆沙嗎/, [c(/甜姑端來一碗紅豆沙，在你對面坐下/, sq(it('tiangu', 'bowl', 1.4), ['go', 'tiangu', SR, { face: 'L' }], gv('tiangu', 'player', 'bowl'), ['sit', 'tiangu'])), c(/每次都要我多放一勺糖/, em('tiangu', '♪')), c(/沒再上來/, ['droop', 'tiangu', 3]), c(/一天都沒斷過/, ['droop', 'tiangu', 2]), c(/我想交給一個活著的人/, fc('tiangu', 'player')), c(/摺得方方正正的紅紙推到你面前/, gv('tiangu', 'player', 'paper')), c(/才用兩隻手去接/, it('player', 'paper', 4)), c(/我第一個拿勺子敲他/, ['stand', 'tiangu'], ['jump', 'tiangu']), c(/最後一行寫著/, it('player', 'paper', 5))], { min: 1290, start: [['put', 'player', SL], ['sit', 'player'], fc('player', 'R'), ['put', 'tiangu', { x: 168, y: 122 }]] }),
        T(/我的曲子都是彈給天看的/, [c(/就是不彈/, ['droop', 'guqu', 2.4]), c(/就想彈給一個人聽/, fc('guqu', 'player')), c(/我只為你彈，好嗎/, em('guqu', '♥')), c(/都是彈給你聽的/, em('guqu', '♥')), c(/他彈了一首很短的曲子/, lp('guqu', 'pipa'), em('player', '♪', 3)), c(/知音難覓|知音很難找/, ['bow', 'guqu']), c(/你還是第一個聽的人/, lp('guqu', 'pipa'))], { start: [['put', 'guqu', { x: 153, y: 146 }], ['sitOwn', 'guqu'], ['put', 'player', { x: 122, y: 156 }], fc('player', 'R'), fc('guqu', 'L')] }),
        T(/我沒在別人面前跳過/, [c(/紅綃跳完最後一支舞/, sq(wt(2.4), lp('hongxiao'), ['go', 'hongxiao', ['near', 'player', 18, 0], { face: 'L' }])), c(/一輩子給他看的人/, em('hongxiao', '♥')), c(/你可別看膩了/, em('hongxiao', '怒', 1.4)), c(/紅綃轉過身去/, fc('hongxiao', 'R'), sq(wt(0.6), em('hongxiao', '♥'))), c(/那我就跳給所有人看/, sq(['go', 'hongxiao', { x: 160, y: 146 }, { face: 'L' }], lp('hongxiao', 'ribbon')))], { min: 1350, start: [['put', 'hongxiao', { x: 160, y: 146 }], ['put', 'player', { x: 118, y: 158 }], fc('player', 'R'), lp('hongxiao', 'p157_dance')] }),
        T(/夜市對面那個捏糖人的姑娘/, [c(/把六枚銅板排成一排，又摸出一枚新的/, onT('coinrow'), sq(wt(1.2), it('xiaoqi', 'coin', 3))), c(/把七枚銅板排成一排/, onT('coinrow7')), c(/舌頭自己打結/, em('xiaoqi', '汗')), c(/扳著手指頭算了算/, ['droop', 'xiaoqi', 2.2]), c(/我好像好久沒去了耶/, em('xiaoqi', '!')), c(/先看你在不在櫃檯/, fc('xiaoqi', 'player')), c(/我在你面前從來沒有打過結/, em('player', '!')), c(/裡面多了一枚銅板，刻著你的名字/, sq(wt(0.8), it('xiaoqi', 'coin', 3), ['call', () => { try { Synth.sfx('coin'); } catch (e) { Dbg.err(e, 'v198stage'); } }])), c(/那以後也只准變給我看/, ['nod', 'player']), c(/刻壞了五枚/, gv('xiaoqi', 'player', 'coin')), c(/眼睛亮得賽過夜市的燈/, em('xiaoqi', '♥', 2.4), ['glow', ['xiaoqi', 'player'], '#ffe0a0', 2.6]), c(/贖不回來/, ['droop', 'xiaoqi', 1.8]), c(/還缺一個陪我收攤的/, ['droop', 'xiaoqi', 2.2]), c(/這枚是我新磨的/, gv('xiaoqi', 'player', 'coin')), c(/免得我跑掉/, em('xiaoqi', '汗')), c(/銅板磨得發亮/, it('player', 'coin', 5), ['glow', 'player', '#ffe0a0', 2])], { min: 1290, start: table('xiaoqi') }),
        T(/這個字是我孫女刻的/, [c(/把一把磨得發亮的嫁接刀交到你手上/, gv('laohuai', 'player', 'blade')), c(/所以下刀要快、要準/, it('player', 'blade', 3)), c(/兒子一家三口都沒有回來/, ['droop', 'laohuai', 3]), c(/手會抖一下/, fc('laohuai', 'player')), c(/我手抖，?是怕剪錯/, ['tremble', 'player', 1], em('player', '汗')), c(/你就是老頭子的徒弟了/, ['nod', 'laohuai']), c(/槐伯收你為徒/, ['bow', 'player'])]),
        T(/這只缽跟了貧僧三十年/, [c(/磨得發亮的舊缽捧過來/, gv('huiming', 'player', 'bowl')), c(/化過千家的飯/, it('player', 'bowl', 3)), c(/出家人沒有家/, lp('huiming', 'f150_palms')), c(/上，中間隔著一張飯桌/, lp('huiming'), ['bow', 'huiming']), c(/那只舊缽，?又放回了櫃檯上/, sq(['go', 'player', 'deskR', { face: 'L' }], ['show', 'p:bowl', { x: 88, y: 158 }]))], { start: mid('huiming') }),
        T(/血手廚魔把你堵在灶房門口/, [c(/你聽完，?要是敢笑/, em('xueshou', '怒', 1.4)), c(/本座這雙手，江湖上人人都怕/, ['tremble', 'xueshou', 1]), c(/本座想替你做一輩子的飯/, em('xueshou', '汗')), c(/^……好。很好/, ['nod', 'xueshou']), c(/本座就讓他——吃到撐/, lp('xueshou', 'f150_hips')), c(/鍋鏟掉了兩次/, lp('xueshou'), sq(['go', 'xueshou', { x: 288, y: 130 }], it('xueshou', 'hammer', 0.5), snd('clink', 1), em('xueshou', '!', 1), wt(0.8), ['go', 'xueshou', 'stove'], it('xueshou', 'hammer', 0.5), snd('clink', 1), em('xueshou', '汗')))], { scene: 'kitchen', start: [['put', 'xueshou', 'kdoor'], ['put', 'player', { x: 268, y: 160 }], fc('xueshou', 'R'), fc('player', 'L')] }),
        // ---------- 教本事 ----------
        T(/接招的時候不能硬頂/, [c(/你就把鍋子舉起來喔/, it('player', 'plate', 3)), c(/要砍嘍，你接接看/, it('lian', 'blade', 3)), c(/阿蓮的鍋鏟噹噹噹敲了十幾下/, ['slash', 'lian', 4, 'st_pan'], ['tremble', 'player', 2.2], sq(wt(2.4), ['go', 'player', { x: 142, y: 152 }, { run: true, face: 'R' }], ['quake', 0.25, 3], ['go', 'lian', { x: 180, y: 150 }, { run: true, face: 'L' }], em('lian', '♪')))], { start: [['put', 'player', { x: 136, y: 152 }], ['put', 'lian', { x: 162, y: 150 }], fc('player', 'R'), fc('lian', 'L')] }),
        T(/最後這一勾往上挑/, [c(/這張定身符，貧道教你畫/, it('xuan', 'talisman', 4)), c(/筆一落下去就不能停/, lp('xuan', 'fu')), c(/你畫的符比玄塵的還歪/, lp('xuan'), lp('player', 'fu'), sq(wt(2.2), lp('player'), it('player', 'talisman', 4), ['flash', '#e8f0ff', 0.25], ['glow', 'player', '#a8ccff', 2.4], em('xuan', '!', 1.4)))], { start: table('xuan') }),
        B(/本座看你顛鍋看了一年/, 'rest', 1290, [['xueshou', 184, 128, 'R'], ['player', 208, 132, 'L']], [c(/把手伸出來/, fc('player', 'L')), c(/到掌心才放出去/, lp('xueshou', 'f150_palms')), c(/一掌拍上院子裡的木樁/, lp('xueshou'), fc('player', 'R'), sq(['go', 'xueshou', { x: 194, y: 129 }, { face: 'R' }], ['slash', 'player', 1], no('post'), pr('palm', 230, 134), ['quake', 0.45, 5], ['glow', 'player', '#ff6a40', 2.4], ['flash', '#ff8050', 0.2]))], [pr('post', 230, 134)]),
        B(/晚上有狼摸過來/, 'rest', 1320, [['aishan', 142, 128, 'R'], ['player', 170, 132, 'L']], [c(/油燒到冒煙，手穩住/, lp('aishan', 'wok')), c(/艾山把鍋交到你手上/, lp('aishan'), fc('player', 'R'), lp('player', 'wok'), sq(wt(1.6), pr('burst', 182, 124), ['flash', '#ffb060', 0.4], ['quake', 0.3, 3], lp('player'), wt(1), no('burst'), em('aishan', '♪')))]),
        T(/先看客人的臉/, [c(/這套理帳的法子/, it('mo', 'book', 3)), c(/先看客人的臉/, lp('mo', 'abacus')), c(/一顆珠子一顆珠子教你撥/, lp('mo'), lp('player', 'abacus'), sq(wt(1.6), ['time', 1430], wt(1.4), lp('player'), ['nod', 'mo']))], { start: [['put', 'mo', 'deskR'], ['put', 'player', ['near', 'mo', 20, 2]], fc('player', 'L'), fc('mo', 'R')] }),
        B(/姜家打鐵只看一樣東西/, 'rest', 1320, [['tie', 184, 126, 'L'], ['player', 160, 130, 'R']], [c(/掄錘子要用腰出力/, it('tie', 'hammer', 3)), c(/姜家打鐵只看一樣東西/, fc('tie', 'R'), lp('tie', 'forge')), c(/爐火烤得兩個人滿臉通紅/, lp('tie'), sq(['go', 'tie', { x: 168, y: 126 }, { face: 'R' }]), sq(['go', 'player', { x: 190, y: 134 }, { face: 'R' }], lp('player', 'forge'), wt(2.4), lp('player'), sh('iron', 252, 128), em('tie', '…', 2)))], [pr('forge', 226, 130)]),
        B(/挑擔子不能光靠力氣/, 'rest', 1200, [['aniu', 178, 128, 'L'], ['player', 148, 132, 'R']], [c(/你就跟著它的拍子走/, lp('aniu', 'f150_hips')), c(/挑著兩桶水在後院繞圈/, lp('aniu'), sky('yoke'), sq(go('player', 214, 142, 'R', { slow: true }), go('player', 214, 122, 'L', { slow: true }), go('player', 130, 116, 'L', { slow: true }), go('player', 130, 136, 'R')), sq(wt(3), em('aniu', '♪')))]),
        B(/看那棵樹。樹枝上有什麼/, 'rest', 1350, [['moyu', 238, 128, 'R'], ['player', 212, 130, 'R']], [c(/動得不對的那個，?就是活的|動得跟別的不一樣的那個/, lp('moyu', 'f150_scan')), c(/忽然看見其中一截眨了一下眼/, lp('moyu'), sq(wt(1), ['show', 'p:g3_owl', { x: 0, y: 179 }], wt(0.8), em('player', '!', 1.6), wt(1), ['nod', 'moyu']))]),
        B(/戰意這東西不用學/, 'rest', 1200, [['lubu', 184, 128, 'L'], ['player', 148, 132, 'R']], [c(/吾今天就傳給義父/, ['jump', 'lubu']), c(/心裡就想一件事/, lp('lubu', 'halberd')), c(/呂布在後院跑了三圈給你看/, lp('lubu'), sq(...[0, 1].flatMap(() => [go('lubu', 236, 140, 'L', { run: true }), go('lubu', 100, 144, 'L', { run: true }), go('lubu', 104, 112, 'R', { run: true }), go('lubu', 190, 112, 'R', { run: true })]), go('lubu', 184, 128, 'L', { run: true })), sq(wt(2.2), go('player', 220, 142, 'L', { run: true }), go('player', 148, 132, 'R'), ['droop', 'player', 2.4], em('player', '汗', 2)))]),
        T(/就是挨打挨出來的/, [c(/俺這身硬功夫/, lp('shan', 'f150_flex')), c(/吸口氣，?沉到丹田/, lp('shan'), ['nod', 'player']), c(/拳頭只在你胸口碰了碰/, ['slash', 'shan', 1], sq(wt(0.5), ['go', 'player', { x: 126, y: 152 }, { run: true, face: 'R' }], em('player', '汗'), ['jump', 'shan'], em('shan', '♪')))], { start: [['put', 'player', { x: 148, y: 152 }], ['put', 'shan', { x: 168, y: 150 }], fc('player', 'R'), fc('shan', 'L')] }),
        T(/查案要先看鞋/, [c(/查案要先看鞋/, ['droop', 'player', 1.6]), c(/說謊的人手閒不住/, lp('shenyan', 'f150_scan')), c(/白天坐的是什麼客人/, lp('shenyan'), sq(['go', 'shenyan', { x: 106, y: 138 }, { face: 'L' }], wt(1), ['go', 'shenyan', { x: 170, y: 138 }, { face: 'R' }], wt(1), ['nod', 'shenyan']), sq(wt(0.4), ['go', 'player', { x: 122, y: 146 }, { face: 'L' }], wt(1), ['go', 'player', { x: 152, y: 146 }, { face: 'R' }]))], { start: mid('shenyan') }),
        T(/手腕別動，動手肘/, [c(/……你不是外人，所以不算外傳|你又不算外人/, fc('jinling', 'R'), em('jinling', '怒', 1.2)), c(/手腕別動，動手肘/, fc('jinling', 'player'), lp('jinling', 'chop')), c(/一整塊豬肉切完/, lp('jinling'), lp('player', 'chop'), sq(wt(2.4), lp('player'), it('jinling', 'plate', 3), ['nod', 'jinling']))], { scene: 'kitchen', start: [['put', 'player', 'stove'], ['put', 'jinling', ['near', 'player', 0, 18]], fc('player', 'R')] }),
        T(/跟灶裡那種可不一樣/, [c(/呵，抖什麼/, ['go', 'player', ['near', 'jiu', -14, 0], { face: 'R' }]), c(/什麼鎧甲、鱗片/, lp('jiu', 'foxfire')), c(/一簇青色的小火苗冒了出來/, lp('jiu'), sky('handfire'), sq(wt(0.6), em('player', '!', 1.4)))]),
        B(/你把耳朵貼在土上。聽到了嗎/, 'farm', 1100, [['miao', 176, 150, 'L'], ['player', 146, 152, 'R']], [c(/你把耳朵貼在土上/, ['kneel', 'player']), c(/草吸氣的聲音很小很小/, lp('miao', 'sprout')), c(/你在田埂上趴了半個時辰/, lp('miao'), ['lie', 'player'], sq(wt(2), em('player', '!', 1.4), lp('miao', 'f150_spin'), em('miao', '♪')))]),
        T(/說書最難的是什麼/, [c(/喘口氣，醒木一拍/, lp('ruyan', 'gavel')), c(/你學著拍醒木/, lp('ruyan'), sq(['go', 'ruyan', { x: 122, y: 156 }, { face: 'R' }], lp('ruyan', 'f150_tally')), sq(['go', 'player', { x: 153, y: 146 }, { face: 'L' }], lp('player', 'gavel'), wt(3), lp('player'), lp('ruyan'), em('ruyan', '♪')))], { start: [['put', 'ruyan', { x: 153, y: 146 }], ['put', 'player', { x: 128, y: 156 }], fc('player', 'R'), fc('ruyan', 'L')] }),
        T(/湯裡沒什麼仙藥/, [c(/這碗禪湯的方子/, it('huiming', 'paper', 3)), c(/湯裡沒什麼仙藥/, it('huiming', 'herb', 3)), c(/又退到一旁看你照做/, lp('player', 'k_soup'), sq(wt(2.6), lp('player'), it('player', 'bowl', 3), ['nod', 'huiming']))], { scene: 'kitchen', start: [['put', 'player', 'stove'], ['put', 'huiming', ['near', 'player', 0, 18]], fc('huiming', 'player')] }),
        T(/今天換你，?替我把脈/, [c(/替我把脈/, ['go', 'player', ['near', 'baizhi', -13, 0], { face: 'R' }]), c(/三根手指，按這裡/, ['nod', 'baizhi']), c(/你按著白芷的手腕/, sq(wt(0.8), em('player', '汗'), wt(1), fc('baizhi', 'R'), em('baizhi', '♥')))], { start: mid('baizhi') }),
        T(/婆婆炒了四十年，今天教給你/, [c(/葉子翻起來沙沙的/, lp('player', 'k_wok')), c(/你的手被燙紅了兩次/, sq(lp('player'), ['tremble', 'player', 0.6], em('player', '汗', 1.2), wt(0.6), lp('player', 'k_wok'), wt(2), lp('player'), ['nod', 'sunpo'], em('sunpo', '♪')))], { scene: 'kitchen', start: [['put', 'player', 'stove'], ['put', 'sunpo', ['near', 'player', 0, 18]], fc('sunpo', 'player')] }),
        B(/是我在燈塔上唱給回不了家的人聽的/, 'rest', 1350, [['haire', 192, 128, 'L'], ['player', 156, 132, 'R']], [c(/跟著潮水走/, lp('haire', 'p157_sing')), c(/海若唱一句，你跟一句/, lp('player', 'p157_sing'))]),
        T(/招呼客人跟熬糖水一樣/, [c(/再端碗溫的給他/, it('tiangu', 'bowl', 3)), c(/練了一晚上的笑臉和好話/, lp('tiangu', 'f150_wave'), lp('player', 'f150_wave'), sq(wt(2.8), lp('tiangu'), lp('player'), ['bow', 'player'], ['jump', 'tiangu'], em('tiangu', '♪')))], { start: [['put', 'tiangu', { x: 62, y: 148 }], ['put', 'player', { x: 36, y: 152 }], fc('player', 'R'), fc('tiangu', 'L')] }),
        T(/這片碎鏡，對準對手/, [c(/鏡子照人，照的是對方自己看不到的那一面/, lp('mohui', 'mirror')), c(/這片碎鏡，對準對手/, lp('mohui'), it('mohui', 'token', 4), ['glow', 'mohui', '#c8e0ff', 2]), c(/把一小片碎鏡放進你手裡/, gv('mohui', 'player', 'token'), sq(wt(1), it('player', 'token', 4), ['glow', 'player', '#c8e0ff', 3]))]),
        B(/兩腳打開，膝蓋放軟/, 'rest', 1230, [['hailao', 150, 128, 'R'], ['player', 178, 132, 'L']], [c(/腳底下晃得你站都站不住/, lp('hailao', 'f150_hips')), c(/整個人跟上去/, lp('hailao', 'punch')), c(/一晚上教了一百拳/, lp('hailao'), ['go', 'player', { x: 200, y: 132 }, { face: 'R' }], ['time', 1430], sq(wt(0.8), lp('player', 'punch'), wt(2.6), lp('player'), no('bag'), wt(0.1), pr('bag', 226, 134), ['quake', 0.3, 3], em('hailao', '♪')))], [pr('bag', 226, 134)]),
        T(/油面起細紋，三段/, [c(/有一樣東西，要交給你/, ['glow', 'xiefu', '#ff9a40', 2]), c(/已經全部刻進這塊玉簡/, it('xiefu', 'token', 4)), c(/謝夫遞過來一塊玉簡/, gv('xiefu', 'player', 'token'), sq(wt(1), ['go', 'player', 'stove'], lp('player', 'k_steam'), ['time', 420], wt(2), lp('player')))], { scene: 'kitchen', start: [['put', 'xiefu', { x: 282, y: 140 }], ['put', 'player', { x: 262, y: 144 }], fc('xiefu', 'L'), fc('player', 'R')] }),
        B(/報更的鐘，?要敲輕/, 'rest', 1410, [['zhongwan', 192, 128, 'L'], ['player', 160, 132, 'R']], [c(/報更的鐘，?要敲輕/, ['practice', 'zhongwan', 'bell', 1.6], snd('bell', 0.4)), c(/就會停一下/, lp('zhongwan'), fc('zhongwan', 'L')), c(/又把短木槌放進你手裡/, ['go', 'zhongwan', { x: 178, y: 130 }, { face: 'L' }], gv('zhongwan', 'player', 'hammer'), sq(wt(1.6), lp('player', 'bell'), snd('bell', 0.6), wt(1.8), lp('player'), em('player', '…', 2)))]),
        T(/鼓點要比心跳快一點點/, [c(/一種讓人坐不住/, fc('guqu', 'player')), c(/跟著我的弦/, lp('guqu', 'pipa')), c(/你拍著桌子/, fc('player', 'L'), lp('player', 'pound'), ...['lian', 'qing', 'shan'].map((k, i) => iff(k, sq(wt(1.4 + i * 0.4), em(k, '♪', 2.4), ['jump', k]))))], { start: [['put', 'guqu', { x: 140, y: 148 }], ['put', 'player', { x: 100, y: 138 }], fc('guqu', 'L'), fc('player', 'R')] }),
        B(/第二眼要人捨不得移開/, 'rest', 1320, [['hongxiao', 196, 128, 'L'], ['player', 152, 132, 'R']], [c(/袖子一甩，眼睛跟著袖子走/, lp('hongxiao', 'ribbon'), sq(wt(2.4), em('hongxiao', '怒', 1.4))), c(/教了你一整晚的轉身和甩袖/, lp('player', 'f150_spin'), sq(wt(3), lp('player'), lp('hongxiao'), fc('hongxiao', 'L'), em('player', '汗', 1.6), ['nod', 'hongxiao']))]),
        T(/接碗的訣竅我只說一遍/, [c(/別看手，看碗/, it('xiaoqi', 'bowl', 3)), c(/來，我丟嘍/, gv('xiaoqi', 'player', 'bowl'), sq(wt(0.6), gv('xiaoqi', 'player', 'bowl'))), c(/摔破了第四個/, gv('xiaoqi', 'player', 'bowl'), sq(wt(0.8), ['jump', 'player'], it('player', 'bowl', 1), wt(0.8), gv('xiaoqi', 'player', 'bowl'), wt(0.7), sh('shard', 136, 164), ['quake', 0.2, 2], em('player', '汗')))], { start: [['put', 'player', { x: 132, y: 152 }], ['put', 'xiaoqi', { x: 172, y: 150 }], fc('player', 'R'), fc('xiaoqi', 'L')] }),
        B(/捏得成團，一碰就散/, 'farm', 1290, [['laohuai', 134, 150, 'L'], ['player', 112, 152, 'R']], [c(/抓一把土/, ['kneel', 'player']), c(/捏得成團，一碰就散/, ['kneel', 'laohuai'], it('laohuai', 'bun', 2)), c(/一壟一壟地走/, ['stand', ['player', 'laohuai']], sq(go('laohuai', 176, 150, 'L', { slow: true }), wt(0.6), go('laohuai', 224, 150, 'L', { slow: true })), sq(go('player', 154, 152, 'R', { slow: true }), ['kneel', 'player'], wt(0.8), ['stand', 'player'], ['time', 420], go('player', 202, 152, 'R', { slow: true })))]),
        T(/網要這樣拿。手放鬆，腰轉過去/, [c(/網要這樣拿/, lp('qiushui', 'net')), c(/看水色。水發青，魚在深處/, lp('qiushui'), fc('qiushui', 'R')), c(/試了一網，撈上來三條魚/, lp('player', 'net'), sq(wt(1), snd('splash')), sq(wt(2.4), lp('player'), fc('qiushui', 'player'), pr('fish', 164, 154), em('player', '!', 1.4), ['nod', 'qiushui']))], { scene: 'creek_boat', min: 1050, start: [['put', 'qiushui', 'stern'], ['put', 'player', 'mid'], fc('qiushui', 'R'), fc('player', 'L')] }),
        T(/我在沙漏底下，看的就是你們|每天都坐在櫃檯旁邊看大家做事/, [c(/大家做過的事、說過的話，我都記得|看過的都記得/, lp('shiguang', 'hourglass')), c(/今天一樣一樣說給你聽/, lp('shiguang', 'p157_tale')), c(/拾光說了一整晚/, ['time', 1435], sq(wt(2.4), lp('shiguang'), em('player', '…', 2)))], { min: 1200, start: table('shiguang') }),
        // ---------- 自己想通的本事 ----------
        T(/玄塵把你們從古墓帶回來的那封將軍家書借去/, [c(/在燈下看到天色發白/, it('xuan', 'paper', 6)), c(/墓裡那些東西碰到它/, it('xuan', 'paper', 4)), c(/改了一道護身的符/, lp('xuan', 'fu')), c(/妳在將軍的家書上畫符/, em('player', '!', 1.4)), c(/信原封不動/, lp('xuan'), ['headshake', 'xuan'], sq(wt(0.8), it('xuan', 'talisman', 3), em('xuan', '汗')))], { min: 1410, start: table('xuan') }),
        roof(/指尖點著一朵青色的火/, 1410, 'jiu', [c(/指尖點著一朵青色的火/, lp('jiu', 'foxfire')), c(/還會停下來等奴家/, lp('jiu'), ['droop', 'jiu', 2]), c(/昨晚試了一下，居然沒忘/, fc('jiu', 'L'), lp('jiu', 'foxfire')), c(/屋頂是木頭搭的/, em('player', '汗')), c(/奴家的火，?想燒誰才燒誰/, sky('foxring'), ['glow', 'jiu', '#50e8c8', 4], sq(wt(3), no('foxring'), lp('jiu')))], [fc('jiu', 'R')]),
        T(/墨羽在看客棧那本怪物圖鑑/, [c(/過了一盞茶的工夫才翻下一頁/, it('moyu', 'book', 6)), c(/從哪一邊撲過來/, it('moyu', 'book', 4)), c(/才知道箭往哪裡射/, lp('moyu', 'bow')), c(/我先替大家看/, lp('moyu'), ['nod', 'moyu'])], { min: 1290, start: table('moyu') }),
        B(/拿炭筆在地上畫礦坑的岩層/, 'rest', 1200, [['tie', 210, 134, 'L', 'kneel'], ['player', 132, 134, 'R']], [c(/我想通了一件事/, fc('tie', 'L')), c(/就知道好料在哪一層/, ['stand', 'tie'], lp('tie', 'f150_think')), c(/底下一定有好料/, lp('tie'), it('tie', 'hammer', 2), ['jump', 'tie']), c(/跟挑西瓜差不多/, em('player', '…')), c(/西瓜用敲的/, em('tie', '♪'))], [pr('map', 170, 142)]),
        T(/一段一段抄進小本子裡/, [c(/一段一段抄進小本子裡/, lp('ruyan', 'f150_tally')), c(/前排的客人整個跳起來/, lp('ruyan', 'gavel')), c(/說不定也嚇得住山裡那些東西/, lp('ruyan', 'f150_think')), c(/妳要對妖怪說書/, em('player', '汗')), c(/就是要人停下來聽/, lp('ruyan', 'gavel'), sq(wt(2.2), lp('ruyan'), em('ruyan', '♪')))], { min: 1290, start: table('ruyan') }),
        T(/拿布擦著那塊舊捕快腰牌/, [c(/拿布擦著那塊舊捕快腰牌/, it('shenyan', 'token', 5), lp('shenyan', 'k_wipe')), c(/我想了好幾天/, lp('shenyan'), fc('shenyan', 'player')), c(/可是只要先把跟在旁邊的放倒/, lp('shenyan', 'ruler')), c(/先收拾旁邊的，再對付牠/, lp('shenyan'), ['slash', 'shenyan', 3]), c(/^本來就是|本來就這麼打算的/, ['nod', 'shenyan'])], { start: [['put', 'shenyan', { x: 112, y: 162 }], ['put', 'player', { x: 142, y: 162 }], fc('shenyan', 'L'), fc('player', 'L')] }),
        T(/拈著一片沾了土的葉子對著燈照/, [c(/照完正面，又照背面/, it('jiu', 'herb', 6)), c(/土底下是空的/, ['droop', 'jiu', 2.6]), c(/狐狸本來就看得見土裡的東西/, ['glow', 'jiu', '#50e8c8', 3]), c(/底下埋了什麼都看得見/, em('player', '!', 1.4)), c(/挖嘛，你自己動手/, em('jiu', '♪'))], { start: [['put', 'jiu', { x: 114, y: 52 }], ['put', 'player', { x: 92, y: 58 }], fc('player', 'R'), fc('jiu', 'L')] }),
        T(/照得鍋底忽明忽暗/, [c(/胸口的心核一閃一閃/, sq(['glow', 'xiefu', '#ff9a40', 0.7], wt(0.3), ['glow', 'xiefu', '#ff9a40', 0.7], wt(0.3), ['glow', 'xiefu', '#ff9a40', 0.7])), c(/謝夫在核對心核裡的菜譜/, fc('xiefu', 'player')), c(/補上了其中好幾頁/, it('xiefu', 'book', 3)), c(/重新刻進心核/, ['glow', 'xiefu', '#ffb050', 3], ['flash', '#ffe0a0', 0.2]), c(/是一起寫完的/, ['nod', 'xiefu'])], { scene: 'kitchen', min: 1400, start: [['put', 'xiefu', { x: 282, y: 140 }], fc('xiefu', 'R')] }),
        B(/白墨寫的那副對聯，常有書生站在門口抄/, 'front', 660, [['mo', 118, 148, 'R'], ['player', 92, 152, 'R'], ['o:抄對聯的書生', 192, 144, 'L']], [c(/常有書生站在門口抄/, lp('o:抄對聯的書生', 'f150_tally'), sq(wt(3), lp('o:抄對聯的書生'), it('o:抄對聯的書生', 'paper', 1.4), ['go', 'o:抄對聯的書生', { x: 160, y: 136 }], ['fade', 'o:抄對聯的書生'])), c(/在下最近發現一件事/, fc('mo', 'player')), c(/會先想想對方要什麼/, lp('mo', 'f150_think')), c(/多點了兩道菜/, lp('mo'), em('player', '!', 1.4)), c(/家裡的孩子愛不愛吃甜的/, em('mo', '♪'))], [pr('couplet', 160, 103)]),
        T(/阿牛一個人把桌子一張一張扛回原位/, [c(/大堂裡擠得轉不開身/, ['guests', 8], sq(['go', 'aniu', { x: 172, y: 160 }, { face: 'L' }], sh('tab', 206, 164), ['quake', 0.25, 2], em('aniu', '汗', 1.4))), c(/板凳差點砸到阿蓮姊/, iff('lian', em('lian', '!', 1.4))), c(/讓板凳砸俺背上/, fc('aniu', 'R'), lp('aniu', 'f150_flex')), c(/俺先站過去/, lp('aniu'), fc('aniu', 'L')), c(/皮厚也會痛/, ['headshake', 'player']), c(/俺知道啦/, em('aniu', '♪'))], { scene: 'f1', min: 900, start: [['put', 'player', { x: 146, y: 160 }], ['put', 'aniu', { x: 34, y: 172 }], fc('player', 'L')] }),
        B(/青苗趴在田邊，耳朵貼在土上/, 'farm', 540, [['miao', 172, 148, 'L', 'lie'], ['player', 136, 152, 'R']], [c(/土跟我說話了/, ['stand', 'miao'], ['jump', 'miao']), c(/我就抖一抖頭上的葉子/, lp('miao', 'sprout'), sq(wt(0.8), sky('sprout'), ['glow', 'miao', '#a8ffb0', 2.4])), c(/剛才那裡還是空的/, lp('miao'), em('player', '!', 1.6)), c(/我還摘了好多果子/, gv('miao', 'player', 'fruit'), ['jump', 'miao'])]),
        B(/牆角那塊大石頭裂成了兩半/, 'rest', 1080, [['shan', 184, 122, 'R'], ['player', 144, 130, 'R']], [c(/牆角那塊大石頭裂成了兩半/, ['practice', 'shan', 'punch', 1], sq(wt(0.7), no('rock'), pr('rock2', 214, 126), ['quake', 0.6, 7], ['flash', '#fff0d0', 0.15], em('player', '!', 1.6))), c(/俺的手就癢/, lp('shan', 'f150_flex')), c(/這一拳叫崩山拳/, lp('shan', 'punch')), c(/今天試了一下，還使得出來/, lp('shan'), fc('shan', 'L'), ['nod', 'shan']), c(/是拿來墊水缸的/, em('player', '…')), c(/俺明天去溪邊再搬一塊/, em('shan', '汗'))], [pr('rock', 214, 126)]),
        T(/的那半本食譜拆開/, [c(/的那半本食譜拆開/, it('lian', 'book', 5)), c(/是爺爺畫的刀譜/, it('lian', 'paper', 5)), c(/手自己就會動了/, lp('lian', 'chop')), c(/爺爺握著阿蓮的手教我切過菜/, lp('lian'), ['droop', 'lian', 2]), c(/細得跟頭髮一樣|你看這個壺嘴，跟頭髮一樣細|都可以拿去穿針了/, ['nod', 'player']), c(/^嘿嘿/, em('lian', '♪'))], { scene: 'kitchen', min: 1290, start: [['put', 'lian', 'stove'], fc('lian', 'R')] }),
        B(/掌心裡浮著七點光/, 'rest', 1350, [['yaoguang', 188, 128, 'L'], ['player', 156, 132, 'R']], [c(/掌心裡浮著七點光/, lp('yaoguang', 'stars'), ['glow', 'yaoguang', '#c8d8ff', 4]), c(/它們就跟著我走耶/, lp('yaoguang'), ['jump', 'yaoguang']), c(/七點光繞著你轉了一圈/, sky('orbit'), ['glow', 'player', '#c8d8ff', 3]), c(/我盯著呢/, em('yaoguang', '♪'))]),
        B(/瑤光拉著你跑到後院，要你抬頭看/, 'rest', 1350, [['yaoguang', 60, 104, 'R'], ['player', 44, 104, 'R']], [c(/拉著你跑到後院/, go('yaoguang', 184, 126, 'R', { run: true }), sq(wt(0.3), go('player', 156, 130, 'R', { run: true }))), c(/她一定是在看我/, fc('yaoguang', 'L'), em('yaoguang', '♪')), c(/她朝天上招了招手/, lp('yaoguang', 'f150_wave'), sq(wt(1), sky('starfall'), ['flash', '#c8d8ff', 0.5], ['glow', ['yaoguang', 'player'], '#c8d8ff', 4])), c(/鎮上的雞要叫了/, em('player', '!', 1.6)), c(/快收回去/, sq(wt(1), no('starfall'), lp('yaoguang'), em('yaoguang', '汗')))]),
        B(/劍無歸閉著眼睛站在後院。一片葉子飄過來/, 'rest', 1380, [['yan', 206, 128, 'L'], ['player', 150, 132, 'R']], [c(/他側了側身/, sky('leaf'), sq(wt(1.3), go('yan', 212, 126, 'L', { slow: true }))), c(/你眼睛都沒睜開/, em('player', '!', 1.4)), c(/就聽見另一把劍跟在後面/, ['droop', 'yan', 2]), c(/誰站在哪裡，我都聽得見/, lp('yan')), c(/那圍牆後面有人嗎/, fc('player', 'L')), c(/有一隻貓，?在看你晾的魚/, em('player', '…', 2))]),
        T(/把御膳房總管踢館那天做的菜，從頭又做了一遍/, [c(/我們到底贏在哪裡/, lp('jinling'), fc('jinling', 'player'), em('jinling', '怒', 1.2)), c(/他在等那股香氣上來/, lp('jinling', 'k_steam')), c(/我做了七遍/, lp('jinling'), fc('jinling', 'R'), em('jinling', '汗')), c(/第八遍你來吃/, sq(['go', 'jinling', ['near', 'player', 18, 0], { face: 'L' }], gv('jinling', 'player', 'plate')))], kit('jinling', 'k_wok')),
        T(/孫婆婆在灶上煨了一大壺薑母茶/, [c(/煨了一大壺薑母茶/, sh('steam', 300, 76)), c(/天一冷就煮這個/, lp('sunpo'), fc('sunpo', 'player')), c(/薑要帶皮拍碎/, lp('sunpo', 'pound')), c(/也能帶一壺嗎/, lp('sunpo'), fc('sunpo', 'player')), c(/早替你們裝好嘍/, sq(['go', 'sunpo', ['near', 'player', 18, 0], { face: 'L' }], gv('sunpo', 'player', 'jar')))], kit('sunpo', 'brew')),
      ];
    })(),
    // ---------- 夥伴專屬支線 ----------
    // 夥伴支線：從頭到尾照台詞演的都寫在這裡（代號 mq:人:第幾步，從 0 算起）
    ...(() => {
      // 站位全部自己寫，旁白裡的小動作照自動規則加
      const Q = (when, sc, min, start, cue, o) => Object.assign({ when, first: true, scene: sc, min, auto: false, gx: true, start, cue }, o || {});
      const Qa = (...a) => Object.assign(Q(...a), { alone: true });   // v233：只留說話的人，旁人先藏起來
      const roof = (a, b, k) => ['call', () => [['show', a, Play140.roofAt(0)], ...(b ? [['show', b, Play140.roofAt(k == null ? 1 : k)], ['face', a, (k == null ? 1 : k) % 2 ? 'R' : 'L'], ['face', b, a]] : [])]];
      const C = (L) => ['call', () => cast(L)];   // 開演的時候才看誰在客棧
      const F2 = (L, more, min) => ['call', () => scene('f2', L.map((q) => [q[0], q[1] + SCENE.F2, ...q.slice(2)]), more, min)[1]()];   // 二樓：x 照畫面寫
      const S = (...a) => ['seq', ...a], W = (n) => ['wait', n];
      // 擺在這個人坐的那張桌子上（客棧每一級的桌子位置不一樣，演的時候才算）
      const onT = (who, what, dx, dy) => ['call', () => {
        const e = Play140.ent(who), T = Stage140.tablesNow().filter((t) => t.x < SCENE.F2);
        if (!e || !T.length) return [];
        const t = T.slice().sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
        return [['put', what, { x: t.x + (dx || 0), y: t.y + 3 + (dy || 0) }], ['face', who, e.x <= t.x ? 'R' : 'L']];
      }];
      // 灶房裡要演的時候，沒有戲的人（掌勺的、洗碗的）先站到大堂左邊，不擋在灶台前面
      const kit = (...ids) => ['call', () => Stage140.S.ents.filter((e) => e.id && !e.gone && e.x > 244 && e.x < 320 && !ids.includes(e.id) && !/^p:/.test(e.id)).map((e, i) => ['put', e.id, { x: 54 + (i % 2) * 2, y: 104 + i * 17 }])];
      const drop = (id) => ['call', () => { Stage140.S.props = Stage140.S.props.filter((m) => !m.e || m.e.id !== id); return []; }];   // 手上的東西放下
      // 表演台前面不要站著沒有戲的人（讓開的人有時候剛好讓到台前）
      const front = (...ids) => ['call', () => Stage140.S.ents.filter((e) => e.id && e.home && !e.gone && e.x > 112 && e.x < 182 && e.y > 138 && !ids.includes(e.id) && !/^p:/.test(e.id)).map((e, i) => ['put', e.id, { x: 54 + (i % 2) * 2, y: 104 + i * 17 }])];
      // 騎馬從街的這頭跑到那頭（比走路快很多，跑出畫面就從另一頭再進來）
      const ride = (x0, x1) => ['call', () => [['put', 'o:呂布騎馬', { x: x0, y: 166 }], ['go', 'o:呂布騎馬', { x: x1, y: 166 }, { run: true }], ['call', () => { const e = Play140.ent('o:呂布騎馬'); if (e) e.speed = 230; return []; }]]];
      const alone = (...a) => ['cut', ['guests', 0], ...a];   // 客人散了，剩下兩個人說話
      return [
        // —— 阿蓮 ——
        Q(/你在刀架最裡面摸到一把舊菜刀/, 'f1', null, [C([['player', 284, 146, 'L']]), ['call', () => Stage140.S.ents.filter((e) => e.id === 'lian').map(() => ['put', 'lian', { x: 214, y: 158 }])]], [
          [/你在刀架最裡面摸到一把舊菜刀/, [['item', 'player', 'blade', 3]]],
          ['@lian', [from('lian', 214, 158, 262, 150, 'R', { run: true }), ['emote', 'lian', '!', 1.6]], 'with'],
          [/阿蓮剛才太急了/, [['bow', 'lian']], 'with'],
          [/這個缺口就是那時候崩出來的/, [['give', 'player', 'lian', 'blade']], 'with'],
          [/我就真的沒有回頭/, [['droop', 'lian', 4]], 'with'],
          [/最裡面那一格留給它/, [['give', 'lian', 'player', 'blade'], S(W(1), ['face', 'player', 'R'])], 'with'],
        ]),
        Q(/你負責燒湯/, 'f1', 1200, [C([['lian', 264, 148, 'R'], ['player', 270, 74, 'R']]), kit('lian', 'player'), ['loop', 'player', 'taste']], [
          [/林家的孩子，?都要先切這個|林家的孩子都要先學切這個/, [['face', 'player', 'L'], ['loop', 'lian', 'g4cut']], 'with'],
          [/第一塊豆腐切斷了/, [['loop', 'player', null], S(W(1.4), ['loop', 'lian', null], ['tremble', 'lian', 1.8], ['droop', 'lian', 2])]],
          [/我替妳扶著砧板/, [near('player', 'lian', 22, 0, 'L')]],
          [/第四塊豆腐放進水裡/, [S(['loop', 'lian', 'g4cut'], W(2.4), ['loop', 'lian', null], ['item', 'lian', 'bowl', 3])]],
          [/爹，阿蓮就差三根了/, [['droop', 'lian', 3]], 'with'],
          [/她捧著湯碗笑了出來/, [['item', 'lian', 'bowl', 3], ['emote', 'lian', '淚', 3]]],
          [/她把湯喝得一滴不剩/, [['item', 'lian', 'bowl', 3], S(W(0.6), ['nod', 'lian'])]],
        ]),
        Q(/老婆婆打聽了三年，才打聽到阿蓮在這裡/, 'f1', null, [C([['player', 80, 153, 'L']]), ['in', 'o:趕車的人', 'deskF', { face: 'R' }]], [
          [/趕車的把一個舊包/, [['give', 'o:趕車的人', 'player', 'bundle']]],
          ['@lian', [from('lian', 248, 162, 118, 158, 'L', { run: true }), ['face', 'player', 'R']], 'with'],
          [/包袱裡是一塊磨刀石/, [['give', 'player', 'lian', 'bundle'], ['seq', ['bow', 'o:趕車的人'], ['out', 'o:趕車的人']]]],
          [/老爺被帶走以前交代過我/, [['item', 'lian', 'paper', 5]], 'with'],
          [/爹還在惦記我的刀/, [['emote', 'lian', '淚', 4], ['droop', 'lian', 3]], 'with'],
          [/在灶房的小凳子上坐到半夜/, [scene('f1', [['lian', 270, 148, 'L', 'sitOwn'], ['player', 226, 158, 'R']], [kit('lian'), ['item', 'lian', 'bundle', 5]], 1400)], 'pre'],
        ]),
        Qa(/把那把缺了口的刀按在舊磨刀石上/, 'rest', 1290, [C([['lian', 182, 84, 'L', 'kneel'], ['player', 130, 96, 'R']]), ['loop', 'lian', 'g4grind']], [
          [/缺口太深了，磨不平/, [['loop', 'lian', null], ['stand', 'lian'], go('player', 152, 92, 'R'), ['item', 'lian', 'blade', 3]], 'with'],
          [/她一刀一刀切下去/, [scene('f1', [['lian', 264, 148, 'R'], ['player', 270, 74, 'R']], [kit('lian', 'player'), ['loop', 'lian', 'g4cut'], ['loop', 'player', 'taste']], 1320), W(2.2)], 'pre'],
          [/爹，我切出來了/, [['loop', 'lian', null], ['emote', 'lian', '淚', 3]], 'with'],
          [/羹煮好了/, [S(['loop', 'player', null], near('player', 'lian', 22, 0, 'L'), ['give', 'player', 'lian', 'bowl'], W(1.4), ['give', 'lian', 'player', 'bowl'])]],
          [/以後雲來客棧的主刀就是它了/, [['item', 'lian', 'blade', 4]], 'with'],
          [/阿蓮把許婆託人送來的字條/, [scene('f1', [['lian', 270, 148, 'L', 'sitOwn'], ['player', 244, 160, 'R']], [kit('lian'), ['item', 'lian', 'paper', 3]], 1370)], 'pre'],
          [/字條我帶在身上/, [['stand', 'lian'], ['item', 'lian', 'token', 3]], 'with'],
        ]),
        // —— 蘇嵐 ——
        Q(/掉出一把小木劍/, 'rest', 900, [C([['qing', 100, 98, 'R'], ['player', 146, 108, 'L'], ['p:g4wood', 122, 108]])], [
          [/哇啊！不准看/, [near('qing', 'player', -40, 0, 'R', { run: true }), ['emote', 'qing', '!', 1.6]], 'with'],
          [/好啦，我說/, [['droop', 'qing', 3]], 'with'],
          [/師兄弟們都有爹娘寄來的家書/, [['face', 'qing', 'L'], ['emote', 'qing', '…', 2.4]], 'with'],
          [/所以我才那麼想贏/, [['face', 'qing', 'player']], 'with'],
          [/你把木劍撿起來/, [S(go('player', 134, 109, 'L'), ['kneel', 'player'], W(0.5), ['hide', 'p:g4wood'], ['stand', 'player'], ['give', 'player', 'qing', 'blade'])]],
        ]),
        Q(/一隻青羽信鴿落在屋簷上/, 'f1', null, [C([['player', 136, 152, 'R'], ['qing', 158, 152, 'L']])], [
          [/一隻青羽信鴿落在屋簷上/, [['item', 'qing', 'paper', 4], S(W(1.2), ['emote', 'qing', '!', 1.6])]],
          [/雲生，我老實跟你說|\{P\}，我老實跟你說/, [['droop', 'qing', 2.6]], 'with'],
          [/劍修出劍的時候不可以猶豫/, [['face', 'qing', 'R'], ['emote', 'qing', '汗', 2]], 'with'],
          [/那一劍收得好/, [near('player', 'qing', -16, 0, 'R')], 'with'],
          [/怎麼老是說這種話/, [['face', 'qing', 'player'], S(W(0.8), ['face', 'qing', 'R'], ['emote', 'qing', '♥', 1.6])], 'with'],
        ]),
        Q(/蘇嵐把同一招練了三百遍/, 'roof', 1380, [roof('qing', 'player', 3), ['item', 'player', 'lamp', 8]], [
          [/蘇嵐把同一招練了三百遍/, [['practice', 'qing', 'sword']]],
          [/最後一劍，{?她|最後一劍，/, [['item', 'player', 'lamp', 6], ['call', () => { const r = Play140.roofAt(1); return [S(['go', 'qing', { x: r.x + 2, y: r.y }, { run: true, face: 'R' }], ['slash', 'qing', 1], ['item', 'qing', 'blade', 2.4])]; }]]],
          [/三碗辣麵不灑湯/, [['jump', 'qing']], 'with'],
        ]),
        Q(/衣角都被山上的/, 'front', 1400, [C([['qing', 118, 154, 'R'], ['player', 160, 137, 'L']])], [
          ['@qing', [near('player', 'qing', 20, 0, 'L')], 'with'],
          [/師父當著所有人的面說/, [['face', 'qing', 'player'], ['nod', 'qing']], 'with'],
          [/師父還把這個給我了/, [['item', 'qing', 'blade', 4]], 'with'],
          [/劍身上有兩個小字/, [['item', 'qing', 'blade', 4], ['glow', 'qing', '#ffe8b0', 2.4]]],
          [/我現在很平安喔/, [['emote', 'qing', '淚', 2.6]], 'with'],
          [/掏出一大包青嵐山的雲霧茶/, [['give', 'qing', 'player', 'bundle'], S(W(1.2), ['emote', 'qing', '汗', 2])]],
        ]),
        Q(/蘇嵐在山門外站了很久/, 'f1', 1290, [C([['player', 136, 152, 'R'], ['qing', 158, 152, 'L']])], [
          [/空著手上山也太不像話了/, [['emote', 'qing', '汗', 2]], 'with'],
          [/三罈酒用紅繩綁好了/, [scene('shanmen', [['player', 96, 163, 'R'], ['qing', 122, 159, 'R'], ['p:g4jars', 178, 150]], [S(W(0.9), go('qing', 150, 154, 'R'), ['item', 'qing', 'blade', 2], ['bow', 'qing'])], 1320)], 'pre'],
          [/師父一定會留我吃飯/, [['face', 'qing', 'player'], near('player', 'qing', -24, 4, 'R')], 'with'],
          [/木劍柄上的舊劍穗我解下來了/, [['item', 'qing', 'token', 4]], 'with'],
        ]),
        // v245：南邊來的老客人
        Q(/一位南邊來的老客人點了一碟家常豆腐/, 'f1', 1150, [['put', 'o:老先生', ['seat', 0]], onT('o:老先生', 'p:g4dish'), C([['player', 104, 156, 'L'], ['lian', 264, 148, 'R']]), kit('lian'), ['loop', 'lian', 'g4cut']], [
          [/一位南邊來的老客人點了一碟家常豆腐/, [['item', 'o:老先生', 'plate', 5]]],
          [/切豆腐的這位師傅，貴姓/, [['face', 'o:老先生', 'player']], 'with'],
          [/灶房裡的切菜聲停了/, [['loop', 'lian', null], ['emote', 'lian', '!', 1.4], S(W(1), ['face', 'lian', 'R'], ['kneel', 'lian'], ['item', 'lian', 'leaf', 30]), S(W(1.2), go('player', 236, 150, 'R'))]],
          [/別人一問我姓什麼，我就說我忘了|我這張嘴自己就要說/, [['droop', 'lian', 3]], 'with'],
          [/那把蔥抖了兩下/, [['tremble', 'lian', 1.2], S(W(1.2), ['face', 'lian', 'player'])]],
          [/正面看完看反面/, [['item', 'o:老先生', 'plate', 4]], 'with'],
          [/有人把碟子在桌上推了一下/, [drop('lian'), ['stand', 'lian'], ['emote', 'lian', '!', 1], S(W(0.6), ['face', 'lian', 'R'], ['loop', 'lian', 'g4cut'])]],
          [/沒有喊人，自己端著走了出去/, [['loop', 'lian', null], ['item', 'lian', 'plate', 30], near('lian', 'o:老先生', 46, 14, 'L'), S(W(1), near('player', 'o:老先生', 70, 20, 'L'))]],
          [/我、我姓林/, [['bow', 'lian']], 'with'],
          [/京城的那個林家/, [['emote', 'o:老先生', '!', 1.6]], 'with'],
          [/阿蓮退了半步/, [S(['go', 'lian', ['near', 'o:老先生', 54, 14], { face: 'L' }], ['face', 'lian', 'R'])]],
          [/三十年前我在京城吃過一回林家的席/, [['jump', 'o:老先生'], S(W(0.8), ['face', 'lian', 'L'])], 'with'],
          [/那就是九百九十七根/, [['emote', 'o:老先生', '♪', 1.8]], 'with'],
          [/手上還端著那碟豆腐，把它放到桌上/, [S(['go', 'lian', ['near', 'o:老先生', 40, 14], { face: 'L' }], drop('lian'))]],
          [/林家的阿蓮在這裡，每天都開火/, [['nod', 'lian']], 'with'],
          [/老先生把兩碟豆腐都吃完了/, [S(['hide', 'p:g4dish'], ['stand', 'o:老先生'], W(0.4), ['bow', 'o:老先生'], ['out', 'o:老先生', { to: 'door' }]), S(W(1.2), ['face', 'lian', 'L'])]],
          [/門開著耶/, [['face', 'lian', 'L']], 'with'],
          [/那我去切蔥了/, [S(W(0.5), ['go', 'lian', { x: 236, y: 152 }, { face: 'R' }])], 'with'],
        ]),
        // —— 白墨 ——
        Q(/封面寫著「青石村賑糧」/, 'f1', null, [C([['mo', 80, 153, 'R'], ['player', 132, 164, 'L'], ['p:g4book', 118, 173]]), ['loop', 'mo', 'abacus']], [
          [/封面寫著「青石村賑糧」/, [S(W(0.8), ['loop', 'mo', null], ['emote', 'mo', '!', 1.4])]],
          [/掌櫃看見了/, [S(['go', 'mo', { x: 108, y: 166 }, { face: 'R' }], ['droop', 'mo', 2])], 'with'],
          [/先父是村裡的教書先生/, [['face', 'mo', 'player']], 'with'],
          [/那年冬天，村裡一共走了四十一個人/, [['droop', 'mo', 4]], 'with'],
          [/白墨撿起帳冊，拍掉封面上的灰/, [S(['kneel', 'mo'], W(0.5), ['hide', 'p:g4book'], ['stand', 'mo'], ['item', 'mo', 'book', 2.4], ['go', 'mo', { x: 80, y: 153 }])]],
        ]),
        Q(/熬了一大鍋白粥/, 'front', 540, [C([['p:g4vat', 160, 156], ['player', 136, 154, 'R'], ['mo', 186, 154, 'L']])], [
          [/熬了一大鍋白粥/, [['emote', 'mo', '汗', 2.4]]],
          [/趕路的腳夫也停下來領了一碗/, [
            S(['in', 'o:挑夫', { x: 208, y: 158 }, { from: 'R', face: 'L' }], ['give', 'mo', 'o:挑夫', 'bowl'], ['out', 'o:挑夫', { to: 'R' }]),
            S(W(1.6), ['in', 'o:小乞丐', { x: 112, y: 160 }, { from: 'L', run: true, face: 'R' }], ['give', 'player', 'o:小乞丐', 'bowl'], ['jump', 'o:小乞丐'], ['out', 'o:小乞丐', { to: 'L' }]),
          ], 'with'],
          [/在下每次去考試/, [['face', 'mo', 'player']], 'with'],
          [/在下還背得出來/, [['nod', 'mo']], 'with'],
          [/你盛給白墨/, [['time', 1085], S(['go', 'player', { x: 170, y: 164 }], ['give', 'player', 'mo', 'bowl'], W(0.8), ['item', 'mo', 'bowl', 3])]],
        ]),
        Q(/一位中年客人在櫃檯等房/, 'f1', null, [C([['mo', 80, 153, 'R'], ['player', 142, 158, 'L'], ['o:中年客人', 112, 168, 'L'], ['p:g4book', 98, 177]])], [
          [/一位中年客人在櫃檯等房/, [S(['go', 'mo', { x: 66, y: 153 }], ['kneel', 'o:中年客人'], ['hide', 'p:g4book'], ['stand', 'o:中年客人'], ['item', 'o:中年客人', 'book', 6], ['go', 'mo', { x: 88, y: 153 }, { face: 'R' }])]],
          [/這本帳，?能不能借本官/, [['bow', 'o:中年客人']], 'with'],
          [/在下是巡按御史/, [['emote', 'mo', '!', 1.6]], 'with'],
          [/這一本沒有被燒掉/, [['droop', 'mo', 2.4]], 'with'],
          [/在下抄完，?一定原樣奉還|一定原樣奉還/, [['item', 'o:中年客人', 'book', 4], ['bow', 'o:中年客人']], 'with'],
          [/白墨房裡的燈一直亮著/, [F2([['mo', 150, 118, 'R'], ['p:g4lamp', 172, 120]], [['item', 'mo', 'paper', 6]], 1430)], 'pre'],
        ]),
        Q(/官府的公文傳到了桃溪鎮/, 'f1', null, [C([['player', 112, 158, 'L'], ['mo', 80, 153, 'R']])], [
          [/官府的公文傳到了桃溪鎮/, [['item', 'player', 'paper', 4]]],
          [/碑上刻了四十二個名字/, [['give', 'player', 'mo', 'paper']], 'with'],
          [/也不要緊了/, [['emote', 'mo', '淚', 2.6]], 'with'],
          [/御史大人還寫了信來/, [['item', 'mo', 'paper', 3]], 'with'],
          [/在下就算考完了/, [['headshake', 'mo']], 'with'],
          [/這本舊帳/, [['item', 'mo', 'book', 4]], 'with'],
          [/白墨把舊帳冊端端正正地擺上了帳房的架子/, [S(['go', 'mo', { x: 62, y: 153 }], ['item', 'mo', 'book', 1.4], W(0.8), ['bow', 'mo'])]],
        ]),
        // v245：府城來對原冊
        Q(/府城來了一位書吏，點名要看/, 'f1', 620, [C([['mo', 80, 153, 'R'], ['player', 138, 152, 'L']]), ['in', 'o:府城的書吏', { x: 112, y: 163 }, { from: 'L', face: 'L' }]], [
          [/有人往官府遞了狀子/, [['item', 'o:府城的書吏', 'paper', 5]], 'with'],
          [/落榜三次，是真的/, [['loop', 'mo', 'abacus']], 'with'],
          [/可以不用認/, [['face', 'player', 'mo']], 'with'],
          [/這句話沒辦法寫進公文/, [S(['give', 'mo', 'o:府城的書吏', 'book'], ['item', 'o:府城的書吏', 'book', 60], ['loop', 'mo', 'abacus'])], 'with'],
          [/算盤聲停了/, [['loop', 'mo', null], ['emote', 'mo', '…', 2.4]]],
          [/給我一碗最燙的茶/, [go('player', 196, 152, 'R')], 'with'],
          [/茶端來了，書吏一口也沒有喝/, [S(['item', 'player', 'cup', 2.4], go('player', 138, 152, 'L'), ['show', 'p:g4cup1', { x: 92, y: 158 }], ['loop', 'o:府城的書吏', 'g4hands'], W(2.2), ['loop', 'o:府城的書吏', null], ['item', 'o:府城的書吏', 'book', 60])]],
          [/吃飯的怎麼只算一口/, [['face', 'o:府城的書吏', 'mo']], 'with'],
          [/另外那一口，說他在外頭吃過了/, [['droop', 'mo', 4]], 'with'],
          [/拿指甲去刮紙邊/, [S(['loop', 'o:府城的書吏', 'g4hands'], W(1.8), ['loop', 'o:府城的書吏', null], ['item', 'o:府城的書吏', 'book', 60])]],
          [/白墨的手從算盤上拿了下來/, [['droop', 'mo', 3]]],
          [/在下高興了一整天/, [['face', 'mo', 'L'], ['droop', 'mo', 4]], 'with'],
          [/用兩隻手捧著還給白墨/, [S(['item', 'o:府城的書吏', 'book', 0.1], ['face', 'mo', 'R'], ['give', 'o:府城的書吏', 'mo', 'book'], ['bow', 'o:府城的書吏'])]],
          [/書吏端起來，站著喝得一滴也不剩/, [S(['hide', 'p:g4cup1'], ['item', 'o:府城的書吏', 'cup', 1.8], W(1.5), ['out', 'o:府城的書吏', { to: 'door' }])]],
          [/晚上想吃什麼/, [go('player', 112, 158, 'L'), ['face', 'mo', 'player']], 'with'],
        ]),
        // —— 青苗 ——
        Q(/有個人蹲在地上/, 'f1', null, [C([['player', 136, 152, 'R'], ['miao', 158, 152, 'L']])], [
          [/有個人蹲在地上/, [['kneel', 'miao']], 'with'],
          [/我睡了三百年，每年都夢到一次/, [['stand', 'miao'], ['glow', 'miao', '#8ae0a0', 3]], 'with'],
          [/人類的夢也是這樣嗎/, [['emote', 'miao', '?', 1.8]], 'with'],
          [/我的夢，?洗把臉就忘了/, [near('player', 'miao', -16, 0, 'R')], 'with'],
        ]),
        Q(/青苗拉著你蹲在老桃樹下/, 'rest', 600, [C([['miao', 256, 100, 'R', 'kneel'], ['player', 234, 106, 'R', 'kneel']])], [
          [/這裡的土味道不一樣/, [['emote', 'miao', '!', 1.4]], 'with'],
          [/扒出一只巴掌大的陶罐/, [['tremble', 'miao', 1.4], ['tremble', 'player', 1.4], S(W(1.5), ['show', 'p:g4clay', { x: 247, y: 112 }], ['item', 'miao', 'token', 3])]],
          [/瓦片上的字一筆深一筆淺/, [['item', 'player', 'paper', 5]]],
          [/桃兒……是誰呀/, [['emote', 'miao', '?', 1.8]], 'with'],
          [/吶，好奇怪喔/, [['stand', 'miao'], ['stand', 'player'], ['face', 'miao', 'player'], ['glow', 'miao', '#ffc8d8', 3]], 'with'],
        ]),
        Q(/兩個字，老翁瞇起眼睛|兩個字，瞇起眼睛/, 'mk_gate', 600, [C([['o:老翁', 30, 164, 'R', 'sit'], ['player', 112, 164, 'L'], ['miao', 128, 158, 'L']])], [
          [/兩個字，老翁瞇起眼睛|兩個字，瞇起眼睛/, [go('player', 56, 164, 'L'), go('miao', 72, 158, 'L'), ['emote', 'o:老翁', '…', 3]]],
          [/東家有個小閨女/, [['nod', 'o:老翁']], 'with'],
          [/後來那個冬天/, [['droop', 'o:老翁', 3], ['droop', 'miao', 4]], 'with'],
          [/回客棧的路上|回客棧一路|走出好一段路了/, [go('player', 216, 161, 'R', { slow: true }), go('miao', 202, 160, 'R', { slow: true })]],
        ]),
        Q(/青苗抱著那枚小銅鈴，?坐在老桃樹下/, 'rest', 1290, [C([['miao', 256, 100, 'L', 'floor']]), ['in', 'player', { x: 232, y: 106 }, { face: 'R' }]], [
          [/青苗抱著那枚小銅鈴，?坐在老桃樹下/, [['item', 'miao', 'token', 4], snd('bell', 0.5)]],
          [/我是桃兒許的願/, [['glow', 'miao', '#ffc8d8', 3.4]], 'with'],
          [/她的願望，我有沒有做到呀/, [['face', 'miao', 'player'], ['emote', 'miao', '淚', 2.6]], 'with'],
          [/嗯！那我要繼續長/, [['stand', 'miao'], ['jump', 'miao']], 'with'],
          [/青苗把銅鈴繫在桃樹最低的枝頭/, [S(go('player', 222, 108, 'R'), go('miao', 244, 100, 'R'), ['jump', 'miao'], ['show', 'p:g4bell', { x: 257, y: 114 }], W(1.4), snd('bell', 0.6))]],
        ]),
        // v245：不會響的銅鈴
        Q(/把那枚小銅鈴放在耳朵旁邊/, 'rest', 1270, [C([['miao', 256, 102, 'L', 'sitLow'], ['player', 216, 112, 'R']]), ['item', 'miao', 'zbell', 12]], [
          [/把那枚小銅鈴放在耳朵旁邊/, [S(W(1.6), ['emote', 'miao', '?', 2])]],
          [/^我看看。/, [S(near('player', 'miao', -18, 2, 'R'), ['give', 'miao', 'player', 'zbell'], ['item', 'player', 'zbell', 30])], 'with'],
          [/青苗也把手指頭按上去/, [S(['stand', 'miao'], ['face', 'miao', 'player'], ['loop', 'miao', 'g4hands'], W(1.4), ['loop', 'miao', null])]],
          [/是桃兒黏的/, [['emote', 'miao', '!', 1.8]], 'with'],
          [/青苗端來一盆水/, [S(['item', 'player', 'zbell', 0.1], ['show', 'p:g4basin', { x: 246, y: 112 }], ['loop', 'miao', 'g4scrub'], W(2.2), ['loop', 'miao', null], ['item', 'miao', 'paper', 3])]],
          [/「鈴先不要響。外面有很多」/, [['item', 'player', 'paper', 30]]],
          [/這個拿棍子的是誰呀/, [['emote', 'miao', '?', 1.8]], 'with'],
          [/他們走了嗎/, [drop('player'), ['face', 'miao', 'player']], 'with'],
          [/那就可以響了/, [['nod', 'miao']], 'with'],
          [/你們把銅鈴放在灶邊烘/, [scene('f1', [['miao', 262, 82, 'R'], ['player', 282, 84, 'L']], [kit('miao', 'player'), ['guests', 0], S(W(0.8), ['item', 'miao', 'zbell', 8])], 1300)], 'pre'],
          [/^叮。$/, [snd('bell', 0.5), ['glow', 'miao', '#ffe080', 3], ['jump', 'miao']]],
          [/樓梯上探出一個腦袋來/, [S(['show', 'o:住客', { x: 22, y: 54 }], ['face', 'o:住客', 'R'], ['go', 'o:住客', { x: 22, y: 66 }, { slow: true, face: 'R' }]), S(W(0.8), ['face', 'miao', 'L'], ['face', 'player', 'L'])]],
          [/開飯啦/, [['emote', 'o:住客', '?', 1.8]], 'with'],
          [/明天早上才開/, [['jump', 'miao']], 'with'],
          [/住客「喔」了一聲/, [['out', 'o:住客', { to: 'stairs' }], S(W(0.8), ['item', 'miao', 'zbell', 20], ['emote', 'miao', '!', 1.8])]],
          [/他聽得懂耶/, [['face', 'miao', 'player'], ['glow', 'miao', '#8ae0a0', 3]], 'with'],
          [/先不要掛起來好不好/, [['item', 'miao', 'zbell', 20]], 'with'],
          [/會有人下來等吃飯/, [['face', 'player', 'miao']], 'with'],
        ]),
        // —— 鐵山 ——
        Q(/你看見鐵山在鎮口的車馬行/, 'mk_gate', 560, [C([['shan', 196, 156, 'R'], ['o:趕車的', 218, 158, 'L'], ['o:拉車的馬', 288, 160, 'R']]), ['in', 'player', { x: 148, y: 160 }, { from: 'L', face: 'R' }]], [
          [/你看見鐵山在鎮口的車馬行/, [['give', 'shan', 'o:趕車的', 'bundle']]],
          [/俺這是託車馬行捎點桃溪土產/, [['face', 'shan', 'player'], ['emote', 'shan', '汗', 2.4], ['go', 'o:趕車的', { x: 254, y: 164 }, { face: 'R' }]], 'with'],
          [/俺有個兄弟，老周/, [near('shan', 'player', 20, -2, 'L'), S(W(0.8), ['out', 'o:拉車的馬', { to: 'R' }]), S(W(1), ['out', 'o:趕車的', { to: 'R' }])], 'with'],
          [/他家裡有媳婦，有個娃/, [['droop', 'shan', 3]], 'with'],
          [/見了面，頭一句說啥/, [['face', 'shan', 'R'], ['droop', 'shan', 3]], 'with'],
        ]),
        Q(/一個揹著舊單刀的少年走進客棧/, 'f1', 1090, [C([['player', 80, 153, 'R'], ['shan', 172, 156, 'L']]), ['item', 'shan', 'bowl', 14]], [
          [/一個揹著舊單刀的少年走進客棧/, [['in', 'o:少年', { x: 110, y: 166 }, { face: 'L' }]]],
          [/一聲全碎在地上/, [['toss', 'shan', 4, { x: 158, y: 166 }], ['emote', 'shan', '!', 2], S(W(0.8), ['face', 'o:少年', 'R'])]],
          [/是俺。帶隊的是俺/, [['go', 'shan', { x: 142, y: 160 }, { face: 'L', slow: true }]], 'with'],
          [/我找了你兩年/, [['tremble', 'o:少年', 1.6]], 'with'],
          [/給這孩子開間上房/, [['face', 'shan', 'player'], ['droop', 'shan', 3]], 'with'],
        ], { end: [['out', 'o:少年', { to: 'stairs' }]] }),
        Q(/你溫了兩碗米酒，?擺在石桌上/, 'rest', 1260, [C([['player', 254, 124, 'R'], ['shan', 304, 120, 'L'], ['o:少年', 268, 134, 'R'], ['p:g4bowlT', 278, 121], ['p:g4bowlT2', 290, 121]])], [
          [/鐵山那碗還是滿的/, [['droop', 'shan', 3]]],
          [/俺腿上中了箭/, [['droop', 'shan', 3]], 'with'],
          [/藥，俺送到了/, [['face', 'shan', 'R']], 'with'],
          [/鐵山從懷裡摸出一塊磨得發亮的銅牌/, [['face', 'shan', 'o:少年'], ['give', 'shan', 'o:少年', 'token']]],
          [/俺沒丟下他/, [['emote', 'shan', '淚', 3]], 'with'],
          [/少年把銅牌翻過來/, [['item', 'o:少年', 'token', 4], ['emote', 'o:少年', '淚', 3]]],
          [/鐵山這才端起那碗酒/, [['hide', 'p:g4bowlT2'], ['item', 'shan', 'bowl', 2.4]]],
        ]),
        Q(/少年在客棧住了五天|少年在客棧住了好些天/, 'rest', 380, [C([['o:少年', 150, 128, 'R'], ['shan', 196, 126, 'L'], ['player', 226, 134, 'L']]), ['item', 'shan', 'pole', 6]], [
          [/少年在客棧住了五天|少年在客棧住了好些天/, [['practice', 'o:少年', 'sword'], S(W(1), ['emote', 'shan', '怒', 1.6])]],
          [/我要去縣城的鏢局當學徒了/, [scene('f1', [['player', 132, 158, 'R'], ['o:少年', 152, 160, 'R'], ['shan', 176, 158, 'L']], [], 500)], 'pre'],
          [/往後別再捎錢了/, [['bow', 'o:少年'], S(W(1), ['give', 'o:少年', 'shan', 'token'])], 'with'],
          [/袖子捂著臉/, [scene('front', [['o:少年', 120, 160, 'L'], ['shan', 158, 146, 'L'], ['player', 200, 152, 'L']], [['out', 'o:少年', { to: 'L' }], S(W(1), ['kneel', 'shan'], ['emote', 'shan', '淚', 5], ['tremble', 'shan', 2])], 510)], 'pre'],
          [/俺這趟鏢，?押了十一年/, [near('player', 'shan', 22, 2, 'L')], 'with'],
          [/今天風真大/, [S(['stand', 'shan'], ['item', 'shan', 'token', 2], W(0.6), ['out', 'shan', { to: 'door' }], F2([['shan', 280, 104, 'R']], [['item', 'shan', 'hammer', 3], S(W(0.4), ['bow', 'shan'])]))]],
        ]),
        // —— 胡九娘 ——
        // v233（作者 2026-12-28）：少掌櫃從客棧走出來，聽到頭頂上的笑聲才轉過去看
        Q(/影子裡有一條一條的狐尾/, 'f1', 1300, [['call', () => { Laugh233.load(); }], ['scene', 'front', { jiu: 'roof' }], ['loop', 'jiu', 'foxfire'], ['in', 'player', { x: 160, y: 162 }, { from: 'door' }]], [
          [/頭頂上有人輕輕笑了一聲/, [S(['call', () => { Laugh233.play(); }], W(0.7), ['emote', 'player', '!', 1.4], W(0.8), ['back', 'player', true])]],
          [/偷看姑娘家的尾巴，可是要負責的/, [['face', 'jiu', 'L'], ['emote', 'player', '!', 1.6]], 'with'],
          [/人人都喊九娘/, [['back', 'player', false], ['loop', 'jiu', null], go('jiu', 180, 162, 'L'), ['face', 'player', 'R']], 'with'],
          [/大堂裡那種兩文錢一碗的酒/, [['headshake', 'jiu']], 'with'],
        ]),
        Q(/你用月桂花泡了一壺米酒/, 'roof', 1290, [roof('jiu', 'player')], [
          [/你用月桂花泡了一壺米酒/, [['give', 'player', 'jiu', 'wine']]],
          [/以前也有個人替奴家泡過/, [['item', 'jiu', 'cup', 3]], 'with'],
          [/五百年前奴家渡劫沒渡過去/, [['face', 'jiu', 'L']], 'with'],
          [/狐族的尾巴，一條就是一條命/, [['loop', 'jiu', 'foxfire']], 'with'],
          [/奴家咬斷了一條尾巴/, [['loop', 'jiu', null], ['droop', 'jiu', 3]], 'with'],
        ]),
        Q(/一直盯著那根被油煙燻黑的主樑/, 'f1', null, [C([['player', 284, 150, 'L']]), kit('player', 'jiu'), from('jiu', 226, 160, 264, 148, 'L')], [
          [/小掌櫃，搬張梯子來/, [['emote', 'jiu', '!', 1.4], S(go('player', 286, 160, 'L', { run: true }), go('player', 274, 116, 'L'), ['show', 'p:g4ladder', { x: 260, y: 104 }])], 'with'],
          [/裡頭放著一只小木匣/, [S(go('player', 260, 106, 'L'), ['item', 'player', 'bundle', 1.4], W(0.5), go('player', 284, 146, 'L'), ['give', 'player', 'jiu', 'bundle'])]],
          [/不知是哪一位仙家救了我一命/, [['item', 'jiu', 'paper', 8]]],
          [/這個傻子/, [['droop', 'jiu', 2.6]], 'with'],
          [/奴家走的時候一聲都沒說/, [['emote', 'jiu', '淚', 3]], 'with'],
          [/她把那張紙照著原來的摺痕摺回去/, [['item', 'jiu', 'paper', 4], ['droop', 'jiu', 3]]],
          [/你叔父在這間客棧的灶房掌勺/, [['face', 'jiu', 'player']], 'with'],
        ]),
        Q(/九娘捧著木匣，坐在屋頂上/, 'roof', 1380, [roof('jiu', 'player'), ['item', 'jiu', 'bundle', 8]], [
          [/奴家點個頭，?它就回來了/, [['glow', 'jiu', '#f4f8ff', 3]], 'with'],
          [/可是它在灶房那根樑上待了五百年/, [['item', 'jiu', 'bundle', 5]], 'with'],
          [/嘴倒是越來越甜了/, [['face', 'jiu', 'R'], ['emote', 'jiu', '♥', 1.6]], 'with'],
          [/她把木匣放回樑上的暗格/, [scene('f1', [['p:g4ladder', 260, 104], ['jiu', 262, 108, 'L'], ['player', 288, 126, 'L']], [kit('jiu', 'player'), ['item', 'jiu', 'bundle', 2]], 1410)], 'pre'],
          [/成仙有什麼好/, [go('jiu', 268, 130, 'R')], 'with'],
        ]),
        Q(/今晚奴家要請哥哥喝酒|今晚奴家想給哥哥擺一杯酒/, 'rest', 1290, [C([['jiu', 262, 118, 'R'], ['player', 236, 124, 'R']])], [
          [/今晚奴家要請哥哥喝酒|今晚奴家想給哥哥擺一杯酒/, [['face', 'jiu', 'player'], ['item', 'jiu', 'wine', 3]], 'with'],
          [/胡九娘對著狐仙古林的方向擺了兩只杯子/, [S(['face', 'jiu', 'R'], ['show', 'p:g4cupT', { x: 284, y: 121 }], ['sit', 'jiu'], ['item', 'jiu', 'cup', 2], W(1), ['time', 1420])]],
          [/牠氣得好幾天不跟奴家說話/, [['face', 'jiu', 'player']], 'with'],
          [/奴家也沒回去看過牠/, [['droop', 'jiu', 4]], 'with'],
        ]),
        Q(/胡九娘一個人坐在屋頂上|胡九娘都在屋頂上坐到天亮/, 'roof', 1420, [roof('jiu', 'player'), ['sitEdge', 'jiu'], ['call', () => { const r = Play140.roofAt(0); return [['put', 'p:g4cup1', { x: r.x - 14, y: r.y }]]; }]], [
          [/牠倒下去的時候，?叫了奴家的小名/, [['droop', 'jiu', 3]], 'with'],
          [/那杯酒，?奴家替牠喝了/, [['hide', 'p:g4cup1'], ['item', 'jiu', 'cup', 2.4]], 'with'],
          [/她把膝上那縷新長的白狐毛順過去/, [['item', 'jiu', 'fur', 4], ['droop', 'jiu', 3]]],
          [/第九條尾巴/, [['stand', 'jiu'], ['loop', 'jiu', 'foxfire'], ['glow', 'jiu', '#f4f8ff', 3]], 'with'],
          [/喏，這縷毛分你/, [['loop', 'jiu', null], ['give', 'jiu', 'player', 'fur']], 'with'],
        ]),
        // —— 姜鐵兒 ——
        Q(/鐵兒攤開一張圖紙/, 'f1', null, [C([['player', 136, 152, 'R'], ['tie', 158, 152, 'L']])], [
          [/鐵兒攤開一張圖紙/, [['item', 'tie', 'paper', 6]]],
          [/我爹的眼睛是爐火燻壞的/, [['droop', 'tie', 3]], 'with'],
          [/我就想不通/, [['jump', 'tie'], S(W(0.4), ['emote', 'tie', '?', 2])], 'with'],
        ]),
        Q(/一座半人高的鍛爐/, 'rest', 960, [C([['p:g4forge', 200, 124], ['tie', 222, 126, 'L'], ['player', 252, 130, 'L']])], [
          [/風箱是我自己做的/, [['jump', 'tie']], 'with'],
          [/照著圖打，一錘都不差/, [['face', 'tie', 'player'], ['item', 'tie', 'paper', 3]], 'with'],
          [/爐火一直燒到半夜/, [S(['face', 'tie', 'L'], ['time', 1380], ['practice', 'tie', 'forge'], ['item', 'tie', 'blade', 1.6], W(0.7), ['quake', 0.3, 1], snd('splash', 0.7), ['emote', 'tie', '!', 1.6], ['droop', 'tie', 2.6])]],
          [/我爹當年也是/, [['droop', 'tie', 4]], 'with'],
          [/是我的錘不夠穩/, [['face', 'tie', 'player']], 'with'],
          [/我在旁邊看了一整晚/, [near('player', 'tie', 18, 0, 'L')], 'with'],
        ]),
        Q(/你把那張圖紙拿到燈下/, 'f1', 1320, [C([['player', 134, 154, 'R'], ['p:g4lamp', 150, 160], ['tie', 168, 154, 'L']])], [
          [/你把那張圖紙拿到燈下/, [['item', 'player', 'paper', 8]]],
          [/沒有鋒？那還算什麼劍/, [['emote', 'tie', '?', 1.6]], 'with'],
          [/圖紙背面的角落/, [['item', 'player', 'paper', 7]]],
          [/是我娘的名字/, [['give', 'player', 'tie', 'paper']], 'with'],
          [/生下我沒多久就走了/, [['droop', 'tie', 3]], 'with'],
          [/要送的人不在了/, [['emote', 'tie', '!', 1.6]], 'with'],
          [/我爹真是的/, [['emote', 'tie', '淚', 3]], 'with'],
        ]),
        Q(/這一次，鐵兒沒有照圖/, 'rest', 1400, [C([['p:g4forge', 200, 124], ['tie', 222, 126, 'L'], ['player', 256, 130, 'L']]), ['loop', 'tie', 'forge']], [
          [/天亮的時候，劍打好了/, [S(['time', 370], ['loop', 'tie', null], ['item', 'tie', 'blade', 4], ['glow', 'tie', '#dfeaf4', 2.6])]],
          [/爹，我替你打完了/, [['item', 'tie', 'blade', 4], ['emote', 'tie', '淚', 3]], 'with'],
          [/這把劍掛大堂好不好/, [['face', 'tie', 'player']], 'with'],
          [/無鋒劍掛上了大堂的橫樑/, [scene('f1', [['p:g4sword', 102, 38], ['tie', 134, 154, 'R'], ['player', 156, 156, 'L']], [['guests', 6]], 720), ['in', 'o:江湖客', { x: 106, y: 158 }, { face: 'R' }], S(W(1), ['emote', 'o:江湖客', '…', 2])], 'pre'],
          [/先把阿蓮姊那把歪了柄的鍋鏟修好吧/, [['jump', 'tie'], S(W(1.4), ['emote', 'player', '汗', 2])], 'with'],
        ]),
        Q(/少掌櫃，借我四十塊好石頭/, 'f1', null, [C([['player', 136, 152, 'R'], ['tie', 158, 152, 'L']])], [
          [/少掌櫃，借我四十塊好石頭/, [['jump', 'tie']], 'with'],
          [/新爐子總算立起來了/, [scene('rest', [['p:g4forge', 200, 124], ['tie', 222, 126, 'R'], ['player', 252, 130, 'L']], [['item', 'tie', 'bundle', 3]], 1230)], 'pre'],
          [/鐵兒把護腕綁在自己手上/, [['item', 'tie', 'bundle', 1.6], S(W(1), ['nod', 'tie'])]],
          [/都在打一把送不出去的劍/, [['droop', 'tie', 2.4]], 'with'],
          [/錘聲一下一下響起來，整間客棧都聽得見/, [S(['face', 'tie', 'L'], ['practice', 'tie', 'forge'], ['time', 1430])]],
        ]),
        // —— 玄塵 ——
        Q(/一路走到了亂葬崗，被屍群團團圍住|屍群圍了貧道三天三夜/, 'f1', null, [C([['player', 136, 152, 'R'], ['xuan', 158, 152, 'L']])], [
          [/一直捏在手裡|剩一張捏在手裡/, [['item', 'xuan', 'talisman', 3]], 'with'],
          [/它們就圍在那裡|可它們只圍著貧道/, [['tremble', 'xuan', 1.4]], 'with'],   // v202：第二輪起換了句子，關鍵字一樣
          [/是自己道行高深/, [['emote', 'xuan', '汗', 2.4]], 'with'],
          [/那它們……到底是在怕什麼東西|那它們到底在怕什麼/, [['emote', 'xuan', '?', 2]], 'with'],
        ]),
        Q(/屏著氣畫了一道傳音符/, 'f1', 1260, [F2([['xuan', 138, 120, 'R', 'kneel'], ['player', 108, 124, 'R'], ['p:g4smoke', 162, 122]])], [
          [/屏著氣畫了一道傳音符/, [['item', 'xuan', 'talisman', 4], ['glow', 'xuan', '#ffd070', 2.6]]],
          [/當年您是在哪裡撿到徒兒的/, [['bow', 'xuan']], 'with'],
          [/裡頭才傳出一個蒼老的聲音/, [['emote', 'xuan', '…', 2.4], ['flash', '#a8d8d0', 0.8]]],
          [/這道傳音符居然沒/, [['emote', 'xuan', '!', 1.6]], 'with'],
          [/那裡有一座新墳/, [['tremble', 'xuan', 1.2]], 'with'],
          [/^……$/, [['droop', 'xuan', 4], ['emote', 'xuan', '…', 2.4]], 'with'],
          [/青煙散了/, [['hide', 'p:g4smoke'], ['droop', 'xuan', 4], ['call', () => [['go', 'player', { x: SCENE.F2 + 120, y: 122 }, { slow: true, face: 'R' }]]]]],
        ]),
        Q(/玄塵一下工就把自己關在房裡/, 'f1', null, [C([['player', 122, 154, 'L'], ['xuan', 56, 84, 'R']]), go('xuan', 102, 152, 'R')], [
          [/玄塵一下工就把自己關在房裡/, [S(W(1.6), ['item', 'xuan', 'talisman', 5])]],
          [/這是「安魂符」/, [['glow', 'xuan', '#ffd870', 3]], 'with'],
          [/心裡沒有這個人/, [['droop', 'xuan', 2.6]], 'with'],
          [/亂葬崗上亮起一點金光/, [S(['scene', 'xuan_grave', { 'p:g4calm': { x: 163, y: 150 } }, 1400], W(1.4))], 'pre'],
          [/是想證明自己不笨/, [scene('f1', [['player', 136, 152, 'R'], ['xuan', 158, 152, 'L']], [], 560)], 'pre'],
          [/先從這間客棧護起/, [['jump', 'xuan']], 'with'],
          [/又貼上了一道端端正正的新符/, [scene('front', [['xuan', 128, 148, 'R'], ['player', 184, 154, 'L']], [S(go('xuan', 138, 138, 'R'), ['item', 'xuan', 'talisman', 1.4], W(0.5), ['show', 'p:g4fu', { x: 137, y: 122 }], go('xuan', 160, 152, 'L'), ['nod', 'xuan'])], 570)], 'pre'],
        ]),
        Q(/剩下的一半|那天晚上，?我只超度了一半|三天三夜，?我只超度了一半/, 'f1', 1260, [C([['player', 136, 152, 'R'], ['xuan', 158, 152, 'L']])], [
          [/剩下的一半|那天晚上，?我只超度了一半|三天三夜，?我只超度了一半/, [['droop', 'xuan', 2.6]], 'with'],
          [/你不怕半夜撞鬼吧/, [['item', 'xuan', 'whisk', 3]], 'with'],
          [/玄塵搖起那只舊鈴/, [scene('xuan_grave', [['xuan', 150, 158, 'R'], ['player', 116, 162, 'R'], ['p:bowl', 176, 160]], [['loop', 'xuan', 'bell'], snd('bell', 0.5)], 1390)], 'pre'],
          [/往後貧道再搖這只鈴/, [['loop', 'xuan', null], ['face', 'xuan', 'player'], near('player', 'xuan', -20, 2, 'R')], 'with'],
        ]),
        // —— 金鈴 ——
        Q(/灶房飄出一股焦甜的香氣/, 'f1', 1430, [C([['jinling', 270, 78, 'R']]), kit('jinling', 'player'), ['loop', 'jinling', 'taste'], from('player', 226, 160, 256, 132, 'R')], [
          [/這麼晚了還不睡/, [['loop', 'jinling', null], ['jump', 'jinling'], go('jinling', 278, 112, 'L')], 'with'],
          [/這是我娘以前煮的粥/, [['droop', 'jinling', 2.4], go('player', 256, 120, 'R')], 'with'],
          [/我七歲那年，我娘離開了家/, [['face', 'jinling', 'R']], 'with'],
          [/怎麼煮都不對|只好從頭再來|只好從頭再唱一遍/, [['face', 'jinling', 'player'], ['headshake', 'jinling']], 'with'],
          [/下回煮就叫我來嚐/, [near('player', 'jinling', -18, 0, 'R')], 'with'],
        ]),
        Q(/金鈴一口氣煮了四鍋白糖粥/, 'f1', 1260, [C([['jinling', 278, 112, 'L'], ['player', 256, 116, 'R']]), kit('jinling', 'player')], [
          [/金鈴一口氣煮了四鍋白糖粥/, [['give', 'jinling', 'player', 'bowl'], S(W(1.6), ['emote', 'player', '汗', 2.4])]],
          [/那你煮！/, [['emote', 'jinling', '怒', 1.8]], 'with'],
          [/你煮第五鍋/, [S(go('jinling', 262, 136, 'R'), ['face', 'jinling', 'player']), S(go('player', 270, 78, 'R'), ['loop', 'player', 'taste'], W(1.4), ['emote', 'player', '!', 1.6], ['loop', 'player', null], go('jinling', 278, 104, 'L'), ['item', 'jinling', 'bowl', 3], ['emote', 'jinling', '…', 2])]],
          [/就是這個味道/, [['item', 'jinling', 'bowl', 4], ['emote', 'jinling', '淚', 3]], 'with'],
          [/我就愛刮鍋底那一層焦糖/, [['droop', 'jinling', 2.6]], 'with'],
          [/她低著頭把那鍋粥吃完/, [go('jinling', 270, 128, 'R'), S(W(1), ['item', 'jinling', 'bowl', 3], ['tremble', 'jinling', 2.4]), ['face', 'player', 'R']]],
        ]),
        Q(/一位穿著樸素的婦人獨自來投宿/, 'f1', 1140, [C([['player', 200, 156, 'L']]), ['put', 'o:婦人', ['seat', 0]], onT('o:婦人', 'p:g4bowl')], [
          [/一位穿著樸素的婦人獨自來投宿/, [['loop', 'o:婦人', 'e_pick191'], S(['face', 'player', 'o:婦人'], W(1.4))]],
          [/第二天清早，婦人已經退了房/, [scene('f1', [['player', 136, 152, 'R'], ['jinling', 158, 152, 'L']], [['give', 'player', 'jinling', 'paper']], 330)], 'pre'],
          [/妳多擀了三遍/, [['item', 'jinling', 'paper', 9]], 'with'],
          [/這個字。這個字是/, [['tremble', 'jinling', 1.6], ['emote', 'jinling', '!', 1.6]], 'with'],
          [/她怎麼不叫我一聲/, [['face', 'jinling', 'L'], ['emote', 'jinling', '淚', 3]], 'with'],
          [/金鈴抓著字條追到鎮口/, [scene('mk_gate', [['p:g4mist', 160, 178]], [['in', 'jinling', { x: 176, y: 156 }, { from: 'L', run: true, face: 'R' }], S(W(2.6), ['droop', 'jinling', 4])], 345)], 'pre'],
        ]),
        Q(/金鈴向你告了一天假/, 'f1', 1090, [C([['player', 150, 154, 'L']]), ['in', 'jinling', { x: 124, y: 156 }, { face: 'R' }]], [
          [/手裡提著一只舊砂鍋/, [S(W(1.4), ['item', 'jinling', 'jar', 3])]],
          [/我站了半個時辰/, [['droop', 'jinling', 2.6]], 'with'],
          [/當年是我爹放的話/, [['emote', 'jinling', '淚', 4]], 'with'],
          [/我餓了不行啊/, [['jump', 'jinling'], ['emote', 'jinling', '怒', 1.6]], 'with'],
          [/那只舊砂鍋就這麼/, [['call', () => { const s = SCENE.stoves[0]; return scene('f1', [['jinling', 270, 78, 'R'], ['player', 256, 112, 'R'], ['p:g4pot', s.x, s.y + 1]], [kit('jinling', 'player'), ['loop', 'jinling', 'taste'], ['guests', 5]], 420)[1](); }]], 'pre'],
        ]),
        Q(/灶房裡甜得嗆鼻子/, 'f1', 1260, [C([['player', 136, 152, 'R'], ['jinling', 158, 152, 'L']])], [
          [/今晚灶房借我用/, [['face', 'jinling', 'R'], S(W(0.8), ['face', 'jinling', 'player'])], 'with'],
          [/灶房裡甜得嗆鼻子/, [scene('f1', [['jinling', 272, 124, 'L'], ['p:g4sugar', 262, 148], ['player', 256, 164, 'R']], [kit('jinling', 'player')], 1330)], 'pre'],
          [/小時候偷吃一塊糖/, [['item', 'jinling', 'fruit', 3]], 'with'],
          [/剩下的分給街上那些孩子/, [['item', 'jinling', 'token', 4]], 'with'],
        ]),
        // —— 沈硯（第 1、2 步在沈家老屋，走位在上面的 PLAY140） ——
        Q(/牆上掛著一把生了鏽的小鐮刀/, 'f1', 1260, [F2([['p:g4sickle', 146, 52], ['shenyan', 160, 78, 'L']]), ['call', () => [['put', 'player', { x: SCENE.F2 + 92, y: 86 }], ['go', 'player', { x: SCENE.F2 + 130, y: 82 }, { face: 'R' }], ['item', 'player', 'jar', 3]]]], [
          [/那是我弟弟的/, [['face', 'shenyan', 'R'], ['emote', 'shenyan', '…', 2]], 'with'],
          [/等我醒來，阿墨已經不見了/, [['droop', 'shenyan', 3]], 'with'],
          [/搜山的人只找回了這把鐮刀/, [['face', 'shenyan', 'player']], 'with'],
          [/查了七年的案子/, [['face', 'shenyan', 'R'], ['droop', 'shenyan', 4]], 'with'],
        ]),
        Q(/沈硯把母親接到了桃溪鎮/, 'f1', 560, [C([['player', 136, 152, 'R'], ['shenyan', 158, 152, 'L']])], [
          [/那把鐮刀，?我已經磨乾淨了/, [['item', 'shenyan', 'blade', 3]], 'with'],
          [/欠阿墨的，?一點也沒少|我欠阿墨的，一點也沒有少/, [['droop', 'shenyan', 3]], 'with'],
          [/替回不來的人多擺/, [['face', 'shenyan', 'player']], 'with'],
          [/把鐮刀掛在客棧的柴房門口/, [scene('rest', [['p:g4sickle', 184, 60], ['shenyan', 206, 112, 'L'], ['player', 244, 120, 'L'], ['o:採果的小孩', 178, 114, 'R'], ['o:拿竹籃的小孩', 160, 114, 'R'], ['o:背饅頭的小孩', 142, 114, 'R']], [['item', 'shenyan', 'book', 6], S(W(0.7), ['jump', 'o:採果的小孩'], ['jump', 'o:拿竹籃的小孩'], ['jump', 'o:背饅頭的小孩'])], 600)], 'pre'],
          [/桌上還是擺三副碗筷/, [['face', 'shenyan', 'player'], near('player', 'shenyan', 20, 0, 'L'), S(['out', ['o:採果的小孩', 'o:拿竹籃的小孩', 'o:背饅頭的小孩'], { run: true, gap: 0.2 }])], 'with'],
          [/沈硯的嘴角彎了一下/, [['nod', 'shenyan'], S(W(1), ['face', 'shenyan', 'L'])]],
        ]),
        Q(/今晚替我留一張靠窗的桌子/, 'f1', 1230, [C([['player', 136, 152, 'R'], ['shenyan', 158, 152, 'L']])], [
          [/沈硯對著兩個空位坐了很久/, [S(['cut', ['put', 'shenyan', ['seat', 0]], C([['player', 226, 158, 'L']]), onT('shenyan', 'p:g4three'), ['time', 1290]], ['item', 'shenyan', 'cup', 3], W(1), ['time', 1430])], 'with'],
          [/他們就只剩下卷宗上/, [['droop', 'shenyan', 3]], 'with'],
          [/腰牌我也不交回去了/, [['item', 'shenyan', 'token', 4]], 'with'],
        ]),
        // —— 柳如煙 ——
        Q(/柳如煙說《鎖麟囊》/, 'f1', 1200, [C([['ruyan', 150, 146, 'L'], ['player', 112, 158, 'R']]), ['guests', 7], ['loop', 'ruyan', 'gavel']], [
          [/柳如煙說《鎖麟囊》/, [S(W(1.8), ['guests', '?', 1.6])]],
          [/少掌櫃耳朵真尖/, [alone(['loop', 'ruyan', null], C([['player', 128, 152, 'R']]), ['face', 'ruyan', 'player'])], 'pre'],
          [/那是我師姊的戲/, [['face', 'ruyan', 'R']], 'with'],
          [/師姊唱到一半，台塌了/, [['quake', 0.4, 1], ['droop', 'ruyan', 3]], 'with'],
          [/嗓子也跟著卡住/, [['face', 'ruyan', 'player']], 'with'],
        ]),
        Q(/燒焦了半邊/, 'f1', null, [C([['player', 136, 152, 'R'], ['ruyan', 158, 152, 'L']])], [
          [/燒焦了半邊/, [['item', 'ruyan', 'book', 1.6], S(W(1.2), ['item', 'ruyan', 'paper', 5])]],
          [/丑角前年過世了/, [['droop', 'ruyan', 2.4]], 'with'],
          [/就剩這一個還沒圈/, [['item', 'ruyan', 'paper', 4]], 'with'],
          [/是她把我推出去的/, [['face', 'ruyan', 'R'], ['tremble', 'ruyan', 1.6]], 'with'],
          [/那就先不聽/, [near('player', 'ruyan', -16, 0, 'R')], 'with'],
        ]),
        Q(/樓上客房傳來一段低低的哼唱/, 'f1', 1320, [C([['ruyan', 158, 152, 'L'], ['player', 184, 154, 'L']]), ['item', 'ruyan', 'cup', 3]], [
          [/樓上客房傳來一段低低的哼唱/, [S(W(1), ['emote', 'ruyan', '!', 1.8])]],
          [/這是慶雲班自己改的過門/, [['go', 'ruyan', { x: 132, y: 150 }, { run: true, face: 'L' }]], 'with'],
          [/哼歌的是個獨自跑買賣的貨郎/, [['in', 'o:貨郎', { x: 104, y: 152 }, { from: 'stairs', face: 'R' }]]],
          [/另外那半句在她師妹那裡/, [['emote', 'ruyan', '!', 1.6]], 'with'],
          [/地展開摺扇，擋住了臉/, [['face', 'ruyan', 'R'], ['droop', 'ruyan', 4], ['tremble', 'ruyan', 2.6]]],
          [/我想去一趟臨河鎮/, [['face', 'ruyan', 'player'], near('player', 'ruyan', 20, 2, 'L')], 'with'],
        ], { end: [['out', 'o:貨郎', { to: 'stairs' }]] }),
        Q(/就走上了大堂的書台/, 'f1', 1230, [C([['player', 196, 156, 'L'], ['ruyan', 62, 146, 'R']]), ['guests', 8], ['go', 'ruyan', { x: 150, y: 146 }, { face: 'L' }]], [
          [/今晚說一段新書/, [['bow', 'ruyan']], 'with'],
          [/從前有個戲班子/, [['loop', 'ruyan', 'gavel']], 'with'],
          [/妳的板，?還是打快了半拍/, [['loop', 'ruyan', null], ['emote', 'ruyan', '淚', 3]], 'with'],
          [/她把醒木一拍/, [S(['loop', 'ruyan', 'gavel'], W(2), ['loop', 'ruyan', null], ['guests', '…', 1.6])]],
          [/叫好聲差點把屋頂掀掉/, [S(['guests', 'cheer'], ['guests', '!', 1.6])]],
          [/師姊不搬過來/, [alone(C([['player', 172, 152, 'L']]), ['face', 'ruyan', 'player'])], 'pre'],
          [/信差的腳錢先記在客棧帳上/, [['item', 'ruyan', 'paper', 3], S(W(1.2), ['emote', 'player', '汗', 2])], 'with'],
        ]),
        Q(/借我四百文好不好/, 'f1', 1140, [C([['player', 136, 152, 'R'], ['ruyan', 158, 152, 'L']])], [
          [/那一夜大堂不賣菜/, [S(['cut', ['guests', 9], C([['player', 210, 158, 'L'], ['ruyan', 150, 146, 'L'], ['o:敲鑼的師傅', 116, 152, 'R'], ['o:打鼓的師傅', 182, 150, 'L']]), ['time', 1230]], snd('gong', 0.6), ['jump', 'o:敲鑼的師傅'], ['jump', 'o:打鼓的師傅'], ['loop', 'ruyan', 'gavel'], W(1.4), ['loop', 'ruyan', null], ['emote', 'ruyan', '♪', 2.6], W(1.6), ['guests', 'cheer'])], 'with'],
          [/這一折，?唱到最後了/, [alone(['hide', 'o:敲鑼的師傅'], ['hide', 'o:打鼓的師傅'], C([['player', 128, 152, 'R']]), ['face', 'ruyan', 'player']), ['emote', 'ruyan', '淚', 3]], 'pre'],
          [/以後就放在雲來客棧啦/, [['give', 'ruyan', 'player', 'token']], 'with'],
        ]),
        // —— 艾山（第 4 步駝隊的走位在上面的 PLAY140） ——
        Q(/艾山在後院烤肉/, 'rest', 1140, [C([['p:g4grill', 200, 128], ['aishan', 176, 126, 'R'], ['player', 122, 128, 'R']]), ['loop', 'aishan', 'spice'], ['emote', 'aishan', '♪', 3]], [
          [/艾山在後院烤肉/, [go('player', 146, 128, 'R')]],
          [/這首歌有三段/, [['loop', 'aishan', null], ['face', 'aishan', 'player']], 'with'],
          [/我小時候裝睡偷聽過/, [['emote', 'aishan', '♪', 2.4]], 'with'],
          [/她走得早/, [['droop', 'aishan', 3]], 'with'],
          [/所以每回唱完第二段/, [['headshake', 'aishan']], 'with'],
        ]),
        Q(/還是把香料袋夾層的/, 'f1', null, [C([['player', 120, 154, 'R'], ['aishan', 142, 152, 'R'], ['lian', 184, 150, 'L']])], [
          [/還是把香料袋夾層的/, [['item', 'aishan', 'bundle', 3]]],
          [/是一塊桃木小牌/, [['item', 'aishan', 'token', 6]]],
          [/駝隊的人都說她是/, [['face', 'aishan', 'player']], 'with'],
          [/怎麼跟我們鎮口桃溪上/, [near('lian', 'aishan', 20, 0, 'L'), ['face', 'aishan', 'R']], 'with'],
          [/^……什麼？$/, [['emote', 'aishan', '!', 1.8], ['jump', 'aishan']], 'with'],
        ]),
        Q(/把鎮上六十歲以上的老人全都請來了/, 'f1', 1200, [C([['p:g4grill', 154, 166], ['aishan', 178, 162, 'L'], ['player', 206, 158, 'L']]), ['put', 'o:老婆婆', ['seat', 0]], ['put', 'o:白髮老翁', ['seat', 1]], ['put', 'o:老大爺', ['seat', 2]], ['put', 'o:老阿嬤', ['seatR', 0]], ['put', 'o:拄拐杖的阿公', ['seatR', 1]], ['loop', 'aishan', 'spice']], [
          [/把鎮上六十歲以上的老人全都請來了/, [S(W(1.6), ['jump', 'o:老大爺'], ['jump', 'o:拄拐杖的阿公'])]],
          [/把第三段的調子哼給大家聽/, [['loop', 'aishan', null], ['emote', 'aishan', '♪', 3]], 'with'],
          [/一位老婆婆抖著嗓子/, [['emote', ['o:白髮老翁', 'o:老大爺', 'o:老阿嬤'], '…', 2], S(W(0.8), ['face', 'aishan', 'o:老婆婆'], ['tremble', 'o:老婆婆', 1.8], ['emote', 'o:老婆婆', '♪', 3])]],
          [/橋下的阿妹洗衣裳/, [['go', 'o:老婆婆', { x: 124, y: 156 }, { face: 'R' }]], 'with'],
          [/她娘哭了半年/, [['droop', 'o:老婆婆', 3]], 'with'],
          [/阿蓁……蓁/, [['item', 'aishan', 'token', 4], ['emote', 'aishan', '!', 1.8]], 'with'],
          [/艾山手裡的鐵籤掉進了炭火裡/, [['droop', 'aishan', 4], ['emote', 'aishan', '淚', 4]]],
        ]),
        Q(/橋頭的葉家只剩一座空院子/, 'ye_home', 990, [C([['aishan', 118, 156, 'R'], ['player', 96, 160, 'R']]), go('aishan', 160, 156, 'R'), go('player', 132, 160, 'R')], [
          [/我來晚了十年/, [['droop', 'aishan', 3]], 'with'],
          [/對著那棵老桃樹站定/, [S(go('aishan', 196, 158, 'L'), ['emote', 'aishan', '♪', 3.4], W(1.6), ['emote', 'aishan', '♪', 3]), S(W(1.4), ['time', 1085])]],
          [/她教我的，是回她家的路/, [['emote', 'aishan', '淚', 3.4]], 'with'],
          [/駱駝沒有騙人/, [['item', 'aishan', 'token', 3], ['face', 'player', 'aishan']], 'with'],
          [/今晚的火，?我來生/, [near('player', 'aishan', 20, 2, 'L'), ['face', 'aishan', 'R']], 'with'],
          [/艾山用沙海的孜然烤了桃溪的鮮魚/, [scene('f1', [['p:g4grill', 156, 166], ['aishan', 180, 162, 'L'], ['lian', 130, 158, 'R'], ['player', 206, 158, 'L']], [['guests', 8], ['loop', 'aishan', 'spice'], S(W(1), ['emote', 'lian', '汗', 2.4]), S(W(2.2), ['guests', '!', 1.6])], 1180)], 'pre'],
        ]),
        // —— 白芷 ——
        Q(/白芷在整理藥箱，最底下的那一格/, 'f1', null, [C([['p:g4med', 142, 162], ['baizhi', 162, 156, 'L'], ['player', 118, 158, 'R']])], [
          [/白芷在整理藥箱，最底下的那一格/, [['item', 'baizhi', 'herb', 1.6], S(W(1.4), ['emote', 'baizhi', '…', 2])]],
          [/鬧瘟疫那年，村裡的藥見了底/, [['face', 'baizhi', 'R']], 'with'],
          [/白幡已經掛上了/, [['droop', 'baizhi', 3]], 'with'],
          [/站在師父的墳前/, [['droop', 'baizhi', 4]], 'with'],
          [/只是幫她把散在桌上的藥包/, [['item', 'player', 'herb', 2.4], ['face', 'baizhi', 'player']], 'with'],
        ]),
        Q(/孩子的娘抱著他衝進客棧/, 'f1', null, [C([['player', 200, 156, 'L'], ['baizhi', 178, 154, 'L'], ['p:g4med', 164, 166]])], [
          [/孩子的娘抱著他衝進客棧/, [S(['in', 'o:孩子的娘', { x: 104, y: 156 }, { run: true, face: 'R' }], ['put', 'o:發燒的孩子', { x: 124, y: 160 }], ['lie', 'o:發燒的孩子'], ['tremble', 'o:發燒的孩子', 2], ['go', 'baizhi', { x: 144, y: 156 }, { run: true, face: 'L' }], ['kneel', 'baizhi'], W(0.7), ['emote', 'baizhi', '!', 1.6])]],
          [/一定要下針/, [['stand', 'baizhi'], ['tremble', 'baizhi', 1.4], ['go', 'player', { x: 168, y: 156 }, { face: 'L' }]], 'with'],
          [/我說了我沒資格/, [['face', 'baizhi', 'player'], ['headshake', 'baizhi']], 'with'],
          [/白芷咬著牙，解開了麻繩/, [S(['item', 'baizhi', 'bundle', 2], ['tremble', 'baizhi', 1.2], W(0.6), ['face', 'baizhi', 'L'], ['kneel', 'baizhi'])]],
          [/三針下去，孩子「哇」地哭出聲來/, [S(['loop', 'baizhi', 'g4needle'], W(2.6), ['loop', 'baizhi', null], ['stand', 'o:發燒的孩子'], ['kneel', 'o:發燒的孩子'], ['emote', 'o:發燒的孩子', '淚', 4], W(0.6), ['go', 'baizhi', { x: 150, y: 150 }, { face: 'L' }], ['kneel', 'baizhi'])]],
          [/你燉了兩碗參棗湯/, [S(['give', 'player', 'baizhi', 'bowl'], W(0.6), ['go', 'player', { x: 142, y: 166 }, { face: 'L' }], ['give', 'player', 'o:發燒的孩子', 'bowl'], ['bow', 'o:孩子的娘'], ['stand', 'baizhi'])]],
        ]),
        Qa(/她在針包的夾層裡摸到兩張紙/, 'f1', 1260, [C([['p:g4med', 142, 162], ['baizhi', 162, 156, 'L'], ['player', 118, 158, 'R']])], [
          [/她在針包的夾層裡摸到兩張紙/, [['item', 'baizhi', 'bundle', 1.6], S(W(1.6), ['item', 'baizhi', 'paper', 9])]],
          [/師父算過了/, [['item', 'baizhi', 'paper', 9]], 'with'],
          [/師父教了妳十四年/, [['tremble', 'baizhi', 1.6], ['item', 'baizhi', 'paper', 9]], 'with'],
          [/往後就妳來下針/, [['item', 'baizhi', 'paper', 6], ['emote', 'baizhi', '淚', 3]], 'with'],
          [/唸到最後一句/, [['droop', 'baizhi', 3]]],
          [/他打從一開始就知道我趕不回來/, [['face', 'baizhi', 'R']], 'with'],
          [/眼淚鼻涕都顧不上擦/, [['kneel', 'baizhi'], ['tremble', 'baizhi', 2.4], ['emote', 'baizhi', '淚', 6], go('player', 182, 158, 'L')]],
          [/另一張只寫了半張藥方/, [['stand', 'baizhi'], ['item', 'baizhi', 'paper', 2.4]]],
        ]),
        Q(/白芷把師父的針包掛回了腰間/, 'f1', null, [C([['player', 136, 152, 'R'], ['baizhi', 160, 152, 'L']])], [
          [/白芷把師父的針包掛回了腰間/, [['item', 'baizhi', 'bundle', 3]]],
          [/其實是在逃/, [['droop', 'baizhi', 2.6]], 'with'],
          [/要陪人，人就得在/, [['nod', 'baizhi']], 'with'],
          [/我要寫一本書/, [['item', 'baizhi', 'book', 4]], 'with'],
          [/那晚她寫到三更/, [F2([['p:g4lamp', 170, 124], ['baizhi', 150, 118, 'R']], [['item', 'baizhi', 'paper', 6], ['call', () => [S(['show', 'player', { x: SCENE.F2 + 96, y: 122 }], ['go', 'player', { x: SCENE.F2 + 128, y: 120 }, { face: 'R' }], ['item', 'player', 'cup', 2.4])]]], 1420)], 'pre'],
          [/書裡不寫這個/, [['give', 'player', 'baizhi', 'cup']], 'with'],
          [/哪一頁，不告訴你|看成鬼畫符/, [['face', 'baizhi', 'R'], ['emote', 'baizhi', '♥', 1.8]], 'with'],
          [/《灶邊方》的第一頁寫著/, [['item', 'baizhi', 'book', 5]]],
        ]),
        Q(/師父的針包夾層裡/, 'f1', 1230, [C([['player', 136, 152, 'R'], ['baizhi', 160, 152, 'L']])], [
          [/師父的針包夾層裡/, [['item', 'baizhi', 'paper', 4]], 'with'],
          [/陪我熬一鍋/, [['nod', 'baizhi']], 'with'],
          [/你們一鍋一鍋地試/, [S(scene('f1', [['baizhi', 270, 78, 'R'], ['player', 272, 112, 'L']], [kit('baizhi', 'player'), ['loop', 'baizhi', 'brew'], ['item', 'player', 'herb', 3]], 1330), W(2.2), scene('rest', [['baizhi', 172, 124, 'L'], ['player', 200, 128, 'L']], [S(['item', 'baizhi', 'bowl', 1.4], W(0.6), ['bow', 'baizhi'], ['item', 'baizhi', 'bowl', 2.4])], 1400))], 'pre'],
          [/師父，這回一點都不苦/, [['emote', 'baizhi', '淚', 3]], 'with'],
        ]),
        // v245：當年說錯話的老杜
        Q(/一個老漢牽著一輛空車，在客棧門口繞了三圈/, 'f1', 1060, [['put', 'shan', ['seat', 0]], ['put', 'o:少年', ['seat', 1]], ['face', 'o:少年', 'L'], onT('o:少年', 'p:g4bowl2', 4), C([['player', 152, 152, 'L']]), ['loop', 'o:少年', 'e_rice191']], [
          [/一個老漢牽著一輛空車，在客棧門口繞了三圈/, [['in', 'o:老杜', { x: 112, y: 163 }, { from: 'L', face: 'L', slow: true }], S(W(3), ['emote', 'o:老杜', '!', 1.6])]],
          [/鏢局散了以後/, [['stand', 'shan'], ['face', 'shan', 'L'], ['emote', 'shan', '!', 1.4]], 'with'],
          [/喊不出來了/, [['droop', 'o:老杜', 3]], 'with'],
          [/我是跟在他們後面跑的/, [['loop', 'o:少年', null], ['droop', 'o:老杜', 6]], 'with'],
          [/另一隻手已經按在刀柄上/, [['stand', 'o:少年'], ['face', 'o:少年', 'shan'], ['tremble', 'o:少年', 1.6]]],
          [/就聽見他在裡頭說了/, [['face', 'shan', 'o:少年']], 'with'],
          [/讓人家罵了十一年/, [['emote', 'o:少年', '怒', 2]], 'with'],
          [/他家五張嘴/, [['face', 'shan', 'L']], 'with'],
          [/俺才睡得著/, [['droop', 'shan', 3]], 'with'],
          [/老杜膝蓋一彎就要跪下去/, [S(['kneel', 'o:老杜'], near('shan', 'o:老杜', 16, -3, 'L', { run: true }), ['stand', 'o:老杜'], ['emote', 'o:老杜', '!', 1.4])]],
          [/推到老杜面前/, [S(['hide', 'p:g4bowl2'], go('o:少年', 100, 146, 'R'), ['give', 'o:少年', 'o:老杜', 'bowl'])]],
          [/老杜坐了半張凳子/, [S(go('shan', 138, 156, 'L'), ['sitOwn', 'o:老杜'], ['loop', 'o:老杜', 'e_rice191'], W(2), ['loop', 'o:老杜', null])]],
          [/當年的老兄弟還有幾個在縣城/, [['stand', 'o:老杜'], ['face', 'o:老杜', 'o:少年'], ['bow', 'o:老杜']], 'with'],
          [/老杜牽著車走到街心/, [scene('front', [['shan', 150, 146, 'R'], ['o:少年', 130, 150, 'R'], ['player', 112, 154, 'R'], ['o:老杜', 184, 154, 'R'], ['o:拉車的馬', 232, 158, 'R']], [S(go('o:老杜', 208, 158, 'R', { slow: true }), ['face', 'o:老杜', 'L'], W(0.6), ['emote', 'o:老杜', '!', 1.4])], 1180)], 'pre'],
          [/先跑的是我老杜/, [['quake', 0.4, 2], ['tremble', 'o:老杜', 2]], 'with'],
          [/街上的狗全叫了起來/, [snd('st_dog', 0.8), S(W(0.6), ['out', ['o:拉車的馬', 'o:老杜'], { to: 'R', gap: 0.5 }])]],
          [/嗓子這不是還在嘛/, [['emote', 'shan', '汗', 2]], 'with'],
          [/少年在後院練刀。鐵山說要去關後門/, [scene('rest', [['o:少年', 206, 132, 'R'], ['shan', 52, 92, 'R']], [['loop', 'o:少年', 'sword']], 1390)], 'pre'],
        ]),
        // —— 墨羽（第 1 步在山腳舊屋，走位在上面的 PLAY140） ——
        Q(/總是先擦那把沒有弦的/, 'f1', null, [C([['moyu', 160, 154, 'L', 'sitOwn'], ['player', 128, 156, 'R']]), ['loop', 'moyu', 'g4polish']], [
          [/^……我爹的。$/, [near('player', 'moyu', -22, 0, 'R')], 'with'],
          [/八年前，大雪封山/, [['loop', 'moyu', null], ['sitOwn', 'moyu']], 'with'],
          [/他沒有回來|他沒回來，這口井交給誰/, [['droop', 'moyu', 4]], 'with'],
          [/弓是後來在崖底找到的|我們走那一邊/, [['loop', 'moyu', 'g4polish']], 'with'],
          [/所以我以前不肯下山/, [['face', 'moyu', 'R']], 'with'],
        ]),
        Q(/陪墨羽在舊屋後守了一夜/, 'moyu_snow', 300, [['call', () => { Village141.gifts = 0; }], C([['moyu', 30, 150, 'R', 'floor'], ['player', 50, 158, 'R', 'floor']]), ['item', 'moyu', 'wine', 2]], [
          [/陪墨羽在舊屋後守了一夜/, [['in', 'o:年輕人', { x: 170, y: 160 }, { from: 'R', face: 'L' }], ['item', 'o:年輕人', 'bundle', 30], S(W(2.4), ['emote', 'moyu', '!', 1.6])]],
          [/對著空屋深深鞠了一躬，轉身要走/, [S(W(0.5), ['item', 'o:年輕人', 'bundle', 0.1], ['call', () => { Village141.gifts = 1; }], W(0.4), ['bow', 'o:年輕人'], ['go', 'o:年輕人', { x: 208, y: 160 }])]],
          [/^站住。$/, [['stand', 'moyu'], ['stand', 'player'], go('moyu', 130, 158, 'R', { run: true }), go('player', 94, 160, 'R')], 'with'],
          [/墨、墨羽大哥/, [['face', 'o:年輕人', 'L'], ['emote', 'o:年輕人', '!', 1.6]], 'with'],
          [/也是那時候凍壞的/, [['go', 'o:年輕人', { x: 190, y: 160 }, { slow: true, face: 'L' }]], 'with'],
          [/就用手比了一個跟我差不/, [['emote', 'moyu', '…', 2.4]], 'with'],
          [/他就出去把狼引開了/, [['droop', 'moyu', 4]], 'with'],
          [/我每年都想敲門/, [['bow', 'o:年輕人'], S(W(1.2), ['emote', 'o:年輕人', '淚', 3])], 'with'],
          [/我叫安生/, [['time', 345]], 'with'], [/我每年都想敲門/, [['time', 375]], 'with'],
          [/他把石頭上那雙棉鞋拿起來/, [S(go('moyu', 158, 160, 'R'), ['call', () => { Village141.gifts = 2; }], ['item', 'moyu', 'cshoes', 12], ['droop', 'moyu', 4])]],
          [/安生又鞠了一個躬/, [S(['bow', 'o:年輕人'], ['out', 'o:年輕人', { to: 'R' }])]],
        ]),
        Q(/搓一根新的弓弦/, 'rest', 1260, [C([['moyu', 200, 122, 'L', 'floor'], ['player', 150, 126, 'R']]), ['loop', 'moyu', 'g4polish']], [
          [/我恨了八年/, [near('player', 'moyu', -26, 2, 'R')], 'with'],
          [/他瘸著腿，走十里的雪路來/, [['droop', 'moyu', 3]], 'with'],
          [/誇我一個人在家都不哭/, [['emote', 'moyu', '淚', 3]], 'with'],
          [/他把新弦掛上那把烏黑的舊弓/, [S(['loop', 'moyu', null], ['stand', 'moyu'], ['face', 'moyu', 'R'], ['loop', 'moyu', 'bow'], W(2.6), ['loop', 'moyu', null])]],
          [/我想請安生來客棧吃飯/, [['face', 'moyu', 'player']], 'with'],
        ]),
        // v243：請客那一頓拆出來，兩天後打烊再演
        Q(/安生的手還舉在半空中/, 'f1', 1230, [C([['player', 206, 156, 'L'], ['moyu', 150, 156, 'L']])], [
          [/安生的手還舉在半空中/, [S(go('moyu', 92, 158, 'L'), ['in', 'o:安生', { x: 66, y: 160 }, { from: 'door', face: 'R' }], ['emote', 'o:安生', '!', 1.4])]],
          [/那頓飯，兩個年輕人埋頭/, [scene('f1', [['player', 206, 156, 'L']], [['put', 'moyu', ['seat', 0]], ['put', 'o:安生', ['seat', 1]], onT('moyu', 'p:g4chick'), ['face', 'o:安生', 'L'], ['loop', 'moyu', 'e_pick191'], ['loop', 'o:安生', 'e_pick191'], S(W(2.4), ['loop', 'moyu', null], ['loop', 'o:安生', null], ['hide', 'p:g4chick'], ['go', 'o:安生', { x: 104, y: 158 }, { face: 'R' }]), S(W(3), go('moyu', 124, 156, 'L'), ['give', 'moyu', 'o:安生', 'fur'])], 1290)], 'pre'],
          [/明年再來，記得敲門/, [['bow', 'o:安生'], S(W(1.4), ['out', 'o:安生', { slow: true }])], 'with'],
        ]),
        // v245：荒山的樹洞。在當地演，只有墨羽和少掌櫃
        Qa(/剛好塞得下一個小孩。洞口旁邊的樹皮/, 'g2_hole', 1380, [['call', () => { Village141.mark245 = 0; }], C([['moyu', 168, 158, 'L'], ['player', 200, 164, 'L']])], [
          [/剛好塞得下一個小孩。洞口旁邊的樹皮/, [go('moyu', 68, 158, 'L'), go('player', 98, 164, 'L')]],
          [/他不會說話。進了山/, [['face', 'moyu', 'player']], 'with'],
          [/這一道，是「人在這裡」/, [go('moyu', 58, 158, 'L')], 'with'],
          [/底下還有一道/, [go('player', 84, 164, 'L')], 'with'],
          [/墨羽蹲下去，蹲到眼睛跟它一樣高/, [S(go('moyu', 54, 157, 'L'), ['kneel', 'moyu'])]],
          [/他的手指順著刀痕摸過去/, [['droop', 'moyu', 3]]],
          [/^……他不知道。$/, [['droop', 'moyu', 6]], 'with'],
          [/墨羽從懷裡拿出小刀/, [S(['item', 'moyu', 'blade', 2.4], W(0.9), snd('st_rub', 0.6), W(0.7), ['call', () => { Village141.mark245 = 1; }])]],
        ]),
        // —— 阿牛（第 1 步在碼頭，走位在上面的 PLAY140） ——
        Q(/只添了兩碗就放下筷子/, 'f1', null, [['put', 'aniu', ['seat', 0]], onT('aniu', 'p:g4bowl2'), C([['lian', 98, 154, 'L'], ['player', 122, 156, 'L']]), ['loop', 'aniu', 'e_rice191']], [
          [/只添了兩碗就放下筷子/, [S(W(2), ['loop', 'aniu', null])]],
          [/你是不是哪裡不舒服/, [['emote', 'lian', '?', 1.6]], 'with'],
          [/俺就是……就是不餓/, [['headshake', 'aniu'], ['emote', 'aniu', '汗', 2.4]], 'with'],
          [/他的肚子咕嚕一聲/, [['quake', 0.25, 1], ['tremble', 'aniu', 0.8], ['droop', 'aniu', 2.6]]],
          [/俺二弟來信了|俺二弟來信，說鎮/, [['item', 'aniu', 'paper', 4]], 'with'],
          [/俺掰著指頭算過了/, [['loop', 'aniu', 'abacus'], S(W(2.4), ['loop', 'aniu', null])], 'with'],
          [/飯哪是能省的東西/, [['item', 'lian', 'bowl', 3]], 'with'],
        ]),
        Q(/你先出了第一份，夥計們也你一把、我一把地湊錢/, 'f1', 1230, [C([['aniu', 182, 156, 'L'], ['player', 146, 162, 'R'], ['lian', 126, 157, 'R'], ['shan', 88, 150, 'R'], ['miao', 108, 150, 'R']])], [
          [/夥計們也你一把、我一把地湊錢/, [['item', 'player', 'coin', 1.4], S(W(0.6), ['item', 'lian', 'coin', 1.6]), S(W(1.2), ['item', 'shan', 'coin', 1.6]), S(W(1.8), ['item', 'miao', 'coin', 1.6], ['jump', 'miao'])]],
          [/錢袋放在阿牛面前/, [S(['nod', 'player'], ['show', 'p:g4purse', { x: 164, y: 168 }]), S(W(1), ['emote', 'aniu', '…', 2.4])]],
          [/這、這俺不能收/, [['headshake', 'aniu']], 'with'],
          [/湊給自家人的/, [['nod', 'lian']], 'with'],
          [/算借你的/, [go('shan', 164, 148, 'R')], 'with'],
          [/阿牛抱著錢袋/, [['hide', 'p:g4purse'], ['item', 'aniu', 'coin', 5], ['tremble', 'aniu', 2.4], ['emote', 'aniu', '淚', 5]]],
          [/這輩子還不完，俺也還/, [['bow', 'aniu']], 'with'],
        ]),
        Q(/二弟進了縣學/, 'f1', 1290, [['put', 'aniu', ['seat', 0]], onT('aniu', 'p:g4bowl2'), C([['player', 98, 156, 'L'], ['lian', 122, 158, 'L']]), ['loop', 'aniu', 'e_rice191']], [
          [/^俺？俺……俺沒想過。$/, [['loop', 'aniu', null], ['emote', 'aniu', '?', 1.8]], 'with'],
          [/他捧著碗想/, [['item', 'aniu', 'bowl', 4], ['droop', 'aniu', 3]]],
          [/俺想……學煮這碗麵/, [['emote', 'lian', '!', 1.6]], 'with'],
          [/阿蓮手把手教了他三天/, [scene('f1', [['aniu', 270, 78, 'R'], ['lian', 278, 112, 'L'], ['player', 256, 144, 'R']], [kit('aniu', 'lian', 'player'), ['loop', 'aniu', 'stir'], S(W(2), ['emote', 'aniu', '汗', 1.8], W(1.4), ['loop', 'aniu', null], go('aniu', 262, 124, 'R'), ['give', 'aniu', 'lian', 'bowl'])], 600)], 'pre'],
          [/蛋要藏在麵底下喔/, [['item', 'lian', 'bowl', 3], ['nod', 'lian']], 'with'],
          [/俺會了！/, [['jump', 'aniu']], 'with'],
          [/有衣服破舊的人在/, [scene('front', [['o:衣服破舊的書生', 206, 158, 'L'], ['aniu', 160, 138, 'R']], [['item', 'aniu', 'bowl', 3], S(go('aniu', 188, 156, 'R'), ['give', 'aniu', 'o:衣服破舊的書生', 'bowl'], ['bow', 'o:衣服破舊的書生'])], 1050)], 'pre'],
        ]),
        // v245：二弟來退學費
        Q(/一個瘦瘦的少年揹著書箱站在客棧門口/, 'f1', 1270, [C([['p:g4purse', 150, 170], ['aniu', 176, 156, 'L'], ['lian', 200, 150, 'L'], ['player', 80, 153, 'R']]), ['hide', 'p:g4purse'], ['in', 'o:阿牛的二弟', { x: 128, y: 164 }, { from: 'L', face: 'R' }]], [
          [/一個瘦瘦的少年揹著書箱站在客棧門口/, [S(W(2.2), ['show', 'p:g4purse', { x: 150, y: 170 }])]],
          [/學、學堂不收/, [['emote', 'aniu', '?', 1.8]], 'with'],
          [/那是俺在歇腳/, [['emote', 'aniu', '汗', 2]], 'with'],
          [/把哥哥累倒了，有什麼用/, [['tremble', 'o:阿牛的二弟', 1.8]], 'with'],
          [/他一巴掌拍在桌上/, [['quake', 0.3, 2], ['emote', 'aniu', '怒', 2], ['emote', 'lian', '!', 1.4]]],
          [/俺就不吃飯了/, [['tremble', 'aniu', 1.6]], 'with'],
          [/^……不相信。$/, [['droop', 'aniu', 2.4]], 'with'],
          [/可是俺不識字啊/, [['droop', 'aniu', 4]], 'with'],
          [/翻開那本工錢簿/, [S(go('o:阿牛的二弟', 108, 164, 'L'), ['item', 'o:阿牛的二弟', 'book', 40])]],
          [/^那個不用唸/, [['emote', 'aniu', '汗', 1.8]], 'with'],
          [/上、上面寫了這個/, [['emote', 'aniu', '!', 1.8]], 'with'],
          [/再唸一次給俺聽/, [go('aniu', 132, 158, 'L')], 'with'],
          [/把桌上的布包收回了書箱裡/, [S(drop('o:阿牛的二弟'), go('o:阿牛的二弟', 128, 168, 'R'), ['hide', 'p:g4purse'], ['item', 'o:阿牛的二弟', 'bundle', 2], ['face', 'aniu', 'o:阿牛的二弟'])]],
          [/他的肚子咕嚕一聲/, [['emote', 'o:阿牛的二弟', '汗', 2]]],
          [/這招俺用過啦/, [['jump', 'aniu']], 'with'],
          [/一人抱著一個大碗/, [['cut', ['time', 1330], ['put', 'aniu', ['seat', 0]], ['put', 'o:阿牛的二弟', ['seat', 1]], ['out', 'lian', { to: 'kdoor' }], onT('aniu', 'p:g4bowl2')], ['loop', 'aniu', 'e_rice191'], ['loop', 'o:阿牛的二弟', 'e_rice191']]],
        ]),
        // —— 孫婆婆 ——
        Q(/從最裡頭抱出一只/, 'f1', null, [C([['player', 134, 154, 'R'], ['sunpo', 158, 154, 'L']])], [
          [/從最裡頭抱出一只/, [['item', 'sunpo', 'jar', 3], S(W(2), ['item', 'sunpo', 'bundle', 6])]],
          [/最後一趟出門前焙的/, [['item', 'sunpo', 'bundle', 5], ['droop', 'sunpo', 3]], 'with'],
          [/那條街上十七間茶館/, [['face', 'sunpo', 'R']], 'with'],
          [/就是婆婆的「一壺春」/, [['face', 'sunpo', 'player']], 'with'],
          [/也就真沒了/, [['emote', 'sunpo', '淚', 3]], 'with'],
          [/她把紅紙重新包好|她照原來的摺痕把紅紙包回去/, [['item', 'sunpo', 'bundle', 4], ['droop', 'sunpo', 3]]],
        ]),
        Q(/你請婆婆教你照聽雨軒的法子焙茶/, 'f1', 840, [C([['p:g4sieve', 270, 150], ['sunpo', 254, 144, 'R'], ['player', 286, 146, 'L']]), kit('sunpo', 'player')], [
          [/你請婆婆教你照聽雨軒的法子焙茶/, [['item', 'sunpo', 'herb', 2], S(W(1.6), ['jump', 'player'], ['emote', 'player', '汗', 2])]],
          [/聽雨軒的掌櫃姓顧/, [['item', 'sunpo', 'herb', 2.4]], 'with'],
          [/就他不肯/, [['nod', 'sunpo']], 'with'],
          [/揀好的茶葉攤在竹篩上/, [S(['time', 960], ['hide', 'p:g4sieve'], go('player', 274, 100, 'R'), ['loop', 'player', 'brew'], W(2.2), ['loop', 'player', null], near('player', 'sunpo', 20, 0, 'L'), ['give', 'player', 'sunpo', 'cup'])]],
          [/嗯，還行/, [['item', 'sunpo', 'cup', 3]], 'with'],
        ]),
        Q(/孫婆婆把夥計們一個個叫到大堂/, 'f1', 1290, [C([['p:g4tea', 142, 160], ['sunpo', 142, 150, 'R'], ['player', 142, 174, 'R'], ['shan', 112, 168, 'R'], ['lian', 110, 152, 'R'], ['jiu', 124, 145, 'R'], ['jinling', 161, 145, 'L'], ['laohuai', 181, 150, 'L'], ['miao', 173, 170, 'L'], ['qing', 224, 146, 'L']])], [
          [/桌上擺著那塊紅紙茶餅/, [['item', 'sunpo', 'bundle', 3]]],
          [/收了四十年的老茶/, [['item', 'sunpo', 'jar', 2], S(W(1.4), ['glow', 'sunpo', '#ffb060', 2]), S(W(1.8), ['item', 'player', 'cup', 3], ['item', 'lian', 'cup', 3], ['item', 'shan', 'cup', 3], ['item', 'miao', 'cup', 3])]],
          [/是下雨天的味道呀/, [['item', 'lian', 'cup', 3]], 'with'],
          [/敬那條街上的十七間茶館/, [['item', ['sunpo'], 'cup', 3], ['bow', 'sunpo']], 'with'],
          [/也敬我家那口子/, [['item', 'sunpo', 'cup', 4], ['emote', 'sunpo', '淚', 3]], 'with'],
          [/茶一泡接著一泡，沒有人喊睏/, [['time', 1400], ['item', 'player', 'cup', 3], ['item', 'sunpo', 'cup', 3], ['item', 'lian', 'cup', 3]]],
        ], { alone: true, with: SUNPO_TEA }),
        Q(/老茶餅掰得只剩一角/, 'f1', null, [C([['p:g4tea', 142, 166], ['sunpo', 158, 152, 'L'], ['player', 124, 154, 'R']])], [
          [/婆婆嚐嚐成色/, [S(['item', 'player', 'cup', 1.4], ['give', 'player', 'sunpo', 'cup'])], 'with'],
          [/孫婆婆壓茶的時候不說話/, [['hide', 'p:g4tea'], ['loop', 'sunpo', 'pound'], W(2.6)]],
          [/婆婆是喝不到了|婆婆喝不著嘍/, [['loop', 'sunpo', null], ['item', 'sunpo', 'bundle', 3]], 'with'],
          [/那一角老的，就擱在櫃檯上吧/, [S(go('sunpo', 112, 166, 'L'), ['show', 'p:g4cake', { x: 86, y: 172 }])], 'with'],
        ]),
        // v245：聽雨軒顧掌櫃的孫女
        Q(/灶邊一整天都在焙茶。下午，一個揹著行李的姑娘/, 'f1', 920, [C([['sunpo', 80, 153, 'R'], ['player', 142, 150, 'L'], ['p:g4cup1', 92, 158]]), ['item', 'sunpo', 'jar', 60], ['in', 'o:顧家的孫女', { x: 110, y: 163 }, { from: 'L', face: 'L' }]], [
          [/聽雨軒的掌櫃是我爺爺/, [['emote', 'sunpo', '!', 1.6]], 'with'],
          [/茶壺歪了一下/, [['tremble', 'sunpo', 1.4]]],
          [/前年冬天過世的/, [['droop', 'o:顧家的孫女', 2.4]], 'with'],
          [/拿出一張包茶的紙/, [['item', 'o:顧家的孫女', 'paper', 30]]],
          [/那張紙拿得遠遠的/, [S(['give', 'o:顧家的孫女', 'sunpo', 'paper'], ['item', 'sunpo', 'paper', 40])]],
          [/小嫂子今年七十/, [['emote', 'o:顧家的孫女', '!', 1.8]], 'with'],
          [/孫婆婆已經把水壺提起來了/, [S(['give', 'sunpo', 'o:顧家的孫女', 'paper'], ['item', 'o:顧家的孫女', 'paper', 60], ['item', 'sunpo', 'jar', 40])]],
          [/手一碰就碎成了粉/, [['droop', 'o:顧家的孫女', 3]], 'with'],
          [/提著那壺水，又放了回去/, [S(W(1), drop('sunpo'), ['droop', 'sunpo', 2])]],
          [/她包了一大包新焙的茶/, [S(drop('o:顧家的孫女'), ['give', 'sunpo', 'o:顧家的孫女', 'bundle'])]],
          [/帖子婆婆收到嘍/, [['bow', 'o:顧家的孫女']], 'with'],
          [/抱出那只發黑的錫罐/, [['out', 'o:顧家的孫女', { to: 'door' }], S(W(1.2), ['item', 'sunpo', 'jar', 30], W(0.8), ['droop', 'sunpo', 8])]],
          [/妳在聽什麼/, [go('player', 112, 160, 'L')], 'with'],
        ]),
        // —— 紅綃 ——
        Q(/紅綃的舞又斷在同一個轉身上/, 'f1', 1290, [C([['hongxiao', 150, 148, 'L'], ['player', 230, 158, 'L']]), ['loop', 'hongxiao', 'ribbon']], [
          [/紅綃的舞又斷在同一個轉身上/, [S(W(2.2), ['loop', 'hongxiao', null], ['droop', 'hongxiao', 2])]],
          [/柱子後頭那半截衣/, [['face', 'hongxiao', 'R'], ['emote', 'player', '!', 1.6]], 'with'],
          [/算了，要看就看/, [go('player', 176, 154, 'L')], 'with'],
          [/那一下根本跳不出來/, [['face', 'hongxiao', 'L'], ['droop', 'hongxiao', 2.4]], 'with'],
          [/她跳了一輩子，沒亂過一步/, [['face', 'hongxiao', 'player']], 'with'],
        ]),
        Q(/你陪紅綃把整折《焚衣》從頭拆了一遍/, 'f1', 1290, [C([['hongxiao', 154, 150, 'L'], ['player', 118, 156, 'R']]), ['loop', 'hongxiao', 'ribbon']], [
          [/你陪紅綃把整折《焚衣》從頭拆了一遍/, [S(W(2.4), ['emote', 'player', '汗', 2])]],
          [/慢了半拍！/, [['loop', 'hongxiao', null], ['emote', 'hongxiao', '怒', 1.6]], 'with'],
          [/^……什麼意思？$/, [['emote', 'hongxiao', '?', 1.8]], 'with'],
          [/這是雙人舞/, [['emote', 'hongxiao', '!', 1.8]], 'with'],
          [/她等了一輩子，沒人來接/, [['face', 'hongxiao', 'R'], ['droop', 'hongxiao', 3]], 'with'],
          [/那最後這一下，?我來接/, [near('player', 'hongxiao', -18, 0, 'R')], 'with'],
          [/接得住再說/, [['face', 'hongxiao', 'player'], S(W(1), ['emote', 'player', '汗', 2])], 'with'],
        ]),
        Q(/表演台上只點了一盞燈。紅綃一身紅衣/, 'f1', 1290, [C([['p:g4lamp', 176, 146], ['p:g4qin', 206, 158], ['o:老徐', 204, 150, 'L'], ['hongxiao', 150, 148, 'L'], ['player', 118, 156, 'R']]), front('hongxiao', 'player'), ['guests', 8], ['loop', 'hongxiao', 'ribbon']], [
          [/表演台上只點了一盞燈/, [W(2.4)]],
          [/整個人向後倒了下去/, [go('player', 128, 152, 'R', { run: true }), S(W(0.7), ['loop', 'hongxiao', null], ['tremble', 'hongxiao', 0.5])]],
          [/你伸手接住了她/, [S(near('player', 'hongxiao', -9, 0, 'R', { run: true }), ['glow', 'hongxiao', '#ff6a4a', 2.6])]],
          [/台邊的琴聲在這時候響了/, [snd('show_pipa', 0.6), ['emote', 'o:老徐', '♪', 2.4]]],
          [/姑奶奶很重嗎/, [near('hongxiao', 'player', 18, 0, 'L')], 'with'],
          [/娘，我跳完了/, [['face', 'hongxiao', 'R'], ['emote', 'hongxiao', '淚', 3]], 'with'],
          [/^袖子飄下來/, [['face', 'hongxiao', 'player']]],
          [/滿堂沒人出聲/, [S(['guests', '…', 1.6], W(1.4), ['guests', 'cheer'], ['guests', '!', 1.6], ['bow', 'hongxiao'])]],
        ]),
        // v245：練習往後倒、夜市的老徐
        Qa(/你們把最後那一下練了十幾遍/, 'f1', 1310, [C([['p:g4lamp', 184, 146], ['hongxiao', 150, 148, 'L'], ['player', 118, 156, 'R']]), ['loop', 'hongxiao', 'ribbon']], [
          [/你們把最後那一下練了十幾遍/, [S(W(1.8), ['loop', 'hongxiao', null], ['tremble', 'hongxiao', 0.6])]],
          [/又站住了。我手都伸出去了/, [go('player', 128, 152, 'R')], 'with'],
          [/是腿自己動的/, [['emote', 'hongxiao', '怒', 1.6]], 'with'],
          [/我是在船上學的舞/, [['face', 'hongxiao', 'R']], 'with'],
          [/推都推不倒/, [['face', 'hongxiao', 'player']], 'with'],
          [/你從樓上搬來兩床棉被/, [['cut', ['show', 'p:g4quilt', { x: 126, y: 164 }], ['put', 'player', { x: 106, y: 160 }], ['face', 'player', 'R'], ['face', 'hongxiao', 'L']], S(W(0.6), go('hongxiao', 148, 158, 'L'))]],
          [/你叫我練摔跤/, [['face', 'hongxiao', 'player'], ['emote', 'hongxiao', '怒', 1.6]], 'with'],
          [/第三次，她閉上眼睛數到三/, [S(['face', 'hongxiao', 'R'], ['tremble', 'hongxiao', 0.6], W(1), ['tremble', 'hongxiao', 0.6], W(1), go('hongxiao', 132, 160, 'R', { run: true }))]],
          [/兩個人一起坐進了棉被裡/, [['quake', 0.25, 1], ['put', 'hongxiao', { x: 134, y: 167 }, 'floor'], ['put', 'player', { x: 114, y: 167 }, 'floor'], ['face', 'player', 'R'], ['face', 'hongxiao', 'R']]],
          [/^……難看死了。$/, [['droop', 'hongxiao', 2]], 'with'],
          [/再來一次/, [S(['stand', 'hongxiao'], go('hongxiao', 156, 156, 'R')), S(['stand', 'player'], go('player', 112, 167, 'R'))], 'with'],
          [/那天晚上她一共倒了二十幾次/, [['time', 1420], ['face', 'player', 'R'], S(go('hongxiao', 123, 167, 'R', { run: true }), ['tremble', 'player', 0.4])]],
          [/^腿痠。$/, [['droop', 'hongxiao', 4]], 'with'],
        ]),
        Q(/夜市的角落，琴師老徐正準備收攤/, 'market', 1260, [['crowd', 3], C([['p:g4qin', 226, 166], ['o:老徐', 222, 156, 'L'], ['hongxiao', 120, 160, 'R'], ['player', 98, 164, 'R']])], [
          [/夜市的角落，琴師老徐正準備收攤/, [go('hongxiao', 190, 158, 'R'), go('player', 166, 164, 'R'), S(W(1.6), ['emote', 'o:老徐', '!', 1.6])]],
          [/這裡還有半個燒餅/, [['item', 'o:老徐', 'bun', 30]], 'with'],
          [/誰要吃/, [['emote', 'hongxiao', '怒', 1.6]], 'with'],
          [/老徐把燒餅包回紙裡/, [S(W(0.6), drop('o:老徐'), ['loop', 'o:老徐', 'g4scrub'], W(1.2), ['loop', 'o:老徐', null])]],
          [/他掀開琴盒的襯布/, [S(['face', 'o:老徐', 'R'], ['loop', 'o:老徐', 'g4hands'], W(1.2), ['loop', 'o:老徐', null], ['face', 'o:老徐', 'L'], ['item', 'o:老徐', 'paper', 60])]],
          [/^是我娘的字。$/, [S(near('hongxiao', 'o:老徐', -17, 2, 'R'), ['tremble', 'hongxiao', 0.6])], 'with'],
          [/那{?你?}?怎麼都不跟我說/, [['tremble', 'hongxiao', 1.8], ['emote', 'hongxiao', '怒', 2]], 'with'],
          [/紅綃瞪著那個「等」字/, [S(['give', 'o:老徐', 'hongxiao', 'paper'], ['item', 'hongxiao', 'paper', 60]), ['in', 'o:賣糖葫蘆的', { x: 150, y: 150 }, { from: 'L', face: 'R' }], S(W(2.6), ['emote', 'o:賣糖葫蘆的', '汗', 2])]],
          [/^……人到了。$/, [['face', 'hongxiao', 'player']], 'with'],
          [/把你從頭看到腳/, [['out', 'o:賣糖葫蘆的', { to: 'L' }], S(near('o:老徐', 'player', 26, -4, 'L'), ['nod', 'o:老徐'])]],
          [/接得住。/, [['face', 'hongxiao', 'R'], ['nod', 'hongxiao']], 'with'],
          [/把舊的弦一根一根拆下來/, [S(go('o:老徐', 222, 156, 'L'), ['loop', 'o:老徐', 'g4hands'])]],
        ]),
        // —— 陸小七 ——
        Q(/陸小七把六枚銅板排在桌上/, 'f1', null, [C([['p:g4coins', 148, 166], ['player', 124, 156, 'R'], ['xiaoqi', 174, 156, 'L']])], [
          [/師父收一個徒弟/, [['item', 'xiaoqi', 'coin', 3]], 'with'],
          [/這六個全是半夜翻牆跑的/, [['jump', 'xiaoqi'], ['emote', 'xiaoqi', '怒', 1.8]], 'with'],
          [/那第七枚呢/, [['emote', 'player', '?', 1.6]], 'with'],
          [/師父還沒來得及刻我的/, [['droop', 'xiaoqi', 4]], 'with'],
        ]),
        Q(/攤上擺著一只雜耍用的彩漆木箱/, 'market', 1230, [['put', 'o:賣舊貨的攤主', { x: 44, y: 150 }], ['face', 'o:賣舊貨的攤主', 'R'], C([['p:g4chest', 68, 158], ['xiaoqi', 92, 160, 'L'], ['player', 134, 164, 'L']]), ['crowd', 4]], [
          [/小七盯著它/, [go('player', 114, 162, 'L'), ['emote', 'xiaoqi', '…', 2.6]]],
          [/小七把口袋翻了個底朝天/, [S(['emote', 'xiaoqi', '汗', 2], ['item', 'xiaoqi', 'coin', 3])]],
          [/剩下的算我的/, [S(go('player', 72, 173, 'L'), ['give', 'player', 'o:賣舊貨的攤主', 'coin'])], 'with'],
          [/那攤主嘴都咧到耳根了/, [['jump', 'o:賣舊貨的攤主'], ['emote', 'o:賣舊貨的攤主', '♪', 2], ['face', 'xiaoqi', 'player']], 'with'],
          [/他抱著箱子蹲在路邊/, [S(['hide', 'p:g4chest'], ['item', 'xiaoqi', 'bundle', 1.6], go('xiaoqi', 160, 164, 'R'), ['show', 'p:g4chest', { x: 180, y: 166 }], ['kneel', 'xiaoqi'], ['emote', 'xiaoqi', '…', 2]), S(W(1), go('player', 134, 166, 'R'))]],
          [/暗格裡是一枚沒刻完的銅板/, [['item', 'xiaoqi', 'coin', 2], S(W(1.6), ['item', 'xiaoqi', 'paper', 4])]],
        ]),
        Qa(/小七把紙條攤在燈下/, 'f1', 1320, [C([['p:g4lamp', 150, 162], ['xiaoqi', 166, 156, 'L'], ['player', 130, 156, 'R']])], [
          [/小七把紙條攤在燈下/, [['item', 'xiaoqi', 'paper', 9]]],
          [/這個老酒鬼/, [['droop', 'xiaoqi', 2.6]], 'with'],
          [/他是下去撈刀的/, [['face', 'xiaoqi', 'R'], ['tremble', 'xiaoqi', 1.6]], 'with'],
          [/就不用說是我害的/, [['emote', 'xiaoqi', '淚', 3.4]], 'with'],
          [/小七借了把刻刀/, [S(['face', 'xiaoqi', 'L'], ['loop', 'xiaoqi', 'carve'], W(2.4), ['loop', 'xiaoqi', null], ['item', 'xiaoqi', 'coin', 1.4], go('xiaoqi', 184, 150, 'R'), ['show', 'p:g4seven', { x: 198, y: 152 }], ['bow', 'xiaoqi'])]],
          [/往後這座台子/, [['jump', 'xiaoqi'], S(W(1), ['face', 'xiaoqi', 'player'])], 'with'],
        ]),
        // v245：河裡的飛刀、碼頭的船家
        Q(/六把刀咻咻咻釘成一排/, 'f1', 1200, [C([['xiaoqi', 150, 148, 'L'], ['player', 104, 158, 'R']]), ['guests', 6], ['loop', 'xiaoqi', 'juggle']], [
          [/六把刀咻咻咻釘成一排/, [S(W(2.2), ['loop', 'xiaoqi', null], ['item', 'xiaoqi', 'flower', 2])]],
          [/滿堂都在叫好/, [['guests', 'cheer'], ['emote', 'player', '…', 2.4]]],
          [/怎麼只有六把刀/, [near('player', 'xiaoqi', -20, 4, 'R')], 'with'],
          [/少一把比較輕/, [['jump', 'xiaoqi']], 'with'],
          [/半夜，你聽見後門響了一聲/, [scene('g3_wade', [['xiaoqi', 190, 136, 'R'], ['player', 30, 164, 'R'], ['p:g4finds', 168, 158]], [S(W(0.8), go('player', 122, 160, 'R')), ['loop', 'xiaoqi', 'g4wade']], 30)], 'pre'],
          [/^小七！/, [['emote', 'player', '!', 1.6]], 'with'],
          [/嚇死我了/, [['loop', 'xiaoqi', null], ['jump', 'xiaoqi'], ['face', 'xiaoqi', 'player']], 'with'],
          [/那這隻草鞋呢/, [go('player', 136, 161, 'R')], 'with'],
          [/他牙齒冷得直打架/, [['loop', 'xiaoqi', 'g4wade']]],
          [/再一下下。這一段我摸過十一遍了/, [['face', 'xiaoqi', 'R']], 'with'],
          [/你脫下外衣披在他肩膀上/, [S(['loop', 'xiaoqi', null], go('xiaoqi', 146, 158, 'L', { slow: true }), ['give', 'player', 'xiaoqi', 'bundle'], W(0.8), ['out', ['player', 'xiaoqi'], { to: 'door', gap: 0.4 }])]],
        ]),
        Q(/碼頭上，晚歸的船正在卸魚/, 'mk_dock', 1180, [C([['o:船家', 250, 154, 'L'], ['xiaoqi', 76, 160, 'R'], ['player', 54, 166, 'R']])], [
          [/碼頭上，晚歸的船正在卸魚/, [S(['jump', 'xiaoqi'], go('xiaoqi', 130, 160, 'R'), ['jump', 'xiaoqi']), S(W(1), go('player', 108, 166, 'R'))]],
          [/問到最後一條船/, [S(go('xiaoqi', 220, 160, 'R'), ['jump', 'xiaoqi'], ['tremble', 'xiaoqi', 0.8]), go('player', 192, 166, 'R')]],
          [/船家從艙底翻出一只酒葫蘆/, [S(['face', 'o:船家', 'R'], ['kneel', 'o:船家'], W(0.9), ['stand', 'o:船家'], ['face', 'o:船家', 'L'], ['item', 'o:船家', 'gourd', 5])]],
          [/^……$/, [S(near('xiaoqi', 'o:船家', -18, 2, 'R'), ['give', 'o:船家', 'xiaoqi', 'gourd'], ['item', 'xiaoqi', 'gourd', 60])], 'with'],
          [/刀綁在上面，就跟著漂/, [['nod', 'o:船家']], 'with'],
          [/一滴酒都沒有/, [['tremble', 'xiaoqi', 1]]],
          [/睡覺都抱著葫蘆的/, [['face', 'xiaoqi', 'player']], 'with'],
          [/把臉埋在膝蓋裡/, [S(go('xiaoqi', 206, 166, 'L'), ['kneel', 'xiaoqi'], ['droop', 'xiaoqi', 12]), S(W(1), go('player', 186, 168, 'R'))]],
          [/從口袋裡掏錢要給船家/, [S(['stand', 'xiaoqi'], near('xiaoqi', 'o:船家', -20, 4, 'R'), ['item', 'xiaoqi', 'coin', 2])]],
          [/不用不用，拿回去吧/, [['headshake', 'o:船家']], 'with'],
          [/那張紙條，我想打開來看了/, [S(['item', 'xiaoqi', 'gourd', 30], ['face', 'xiaoqi', 'player'])], 'with'],
        ]),
        // —— 秋水 ——
        Q(/秋水的船頭掛著兩盞燈/, 'mk_dock', 1170, [C([['p:g4lampoff', 112, 132], ['qiushui', 100, 145, 'R'], ['player', 150, 156, 'L']])], [
          [/秋水的船頭掛著兩盞燈/, [go('player', 124, 153, 'L')]],
          [/那盞是我哥的/, [['emote', 'qiushui', '…', 2]], 'with'],
          [/他撐船去下游救人/, [['face', 'qiushui', 'L']], 'with'],
          [/就是認了人不在/, [['droop', 'qiushui', 3]], 'with'],
          [/都往下游看一眼/, [['face', 'qiushui', 'R']], 'with'],
        ]),
        Q(/你在船頭烤了三尾魚/, 'creek_boat', 900, [C([['player', 206, 151, 'L', 'floor'], ['qiushui', 160, 152, 'R']]), ['item', 'player', 'pole', 4]], [
          [/這尾給我|焦的給我吃/, [['nod', 'qiushui']], 'with'],
          [/你陪她順流而下/, [['item', 'qiushui', 'pole', 4], ['time', 960]]],
          [/一位瞎了一隻眼的老婦人摸著船舷/, [['cut', ['put', 'p:g4pier', { x: 284, y: 158 }], ['put', 'o:老婦人', { x: 254, y: 157 }], ['face', 'o:老婦人', 'L'], ['stand', 'player'], ['face', 'player', 'R'], ['time', 1050]], S(W(1), ['tremble', 'o:老婦人', 1.8], ['emote', 'o:老婦人', '淚', 4])]],
          [/這船我認得/, [['droop', 'o:老婦人', 3]]],
          [/他有沒有說什麼/, [go('qiushui', 188, 152, 'R')], 'with'],
          [/他妹子的網還沒補完/, [['emote', 'qiushui', '…', 3]]],
          [/秋水的槳在水面上打空了兩下/, [['cut', ['hide', 'p:g4pier'], ['hide', 'o:老婦人'], ['put', 'qiushui', { x: 160, y: 152 }], ['face', 'qiushui', 'L'], ['time', 1110]], S(W(0.6), ['item', 'qiushui', 'pole', 4], ['tremble', 'qiushui', 2])]],
          [/你留給她的那尾焦魚/, [['face', 'qiushui', 'R'], ['loop', 'qiushui', 'e_rice191']]],
        ]),
        Q(/秋水把那盞舊燈從船頭拿下來/, 'creek_lamp', 1260, [['call', () => { Village141.lamp233 = 0; }], C([['qiushui', 208, 151, 'R'], ['player', 168, 152, 'R']]), ['item', 'qiushui', 'lamp', 8]], [
          [/我以前覺得，點了燈就是不等他了/, [['droop', 'qiushui', 2.6]], 'with'],
          [/他沒有白走/, [['emote', 'qiushui', '淚', 3]], 'with'],
          [/她把燈點亮，掛回船頭/, [['item', 'qiushui', 'lamp', 1], S(W(0.8), ['call', () => { Village141.lamp233 = 1; }])]],
          [/哥，網我早就補好了/, [['face', 'qiushui', 'R'], ['bow', 'qiushui']], 'with'],
          [/替我看著水色/, [['nod', 'qiushui']], 'with'],
        ]),
        // v245：下游的少年、窗紙上的兩個影子
        Q(/一條船一條船地看過來，看到她這一條/, 'mk_dock', 980, [C([['qiushui', 100, 145, 'R'], ['player', 128, 156, 'L']]), ['loop', 'qiushui', 'mend'], ['put', 'o:下游的少年', { x: 268, y: 160 }], ['face', 'o:下游的少年', 'L']], [
          [/一條船一條船地看過來，看到她這一條/, [S(go('o:下游的少年', 210, 158, 'L'), W(0.5), go('o:下游的少年', 152, 160, 'L'), ['emote', 'o:下游的少年', '!', 1.6])]],
          [/六年前把我和奶奶推上屋頂的/, [['emote', 'qiushui', '!', 1.6]], 'with'],
          [/手上的梭子停了下來/, [['loop', 'qiushui', null], ['droop', 'qiushui', 3]]],
          [/秋水張開嘴，沒有發出聲音/, [['tremble', 'qiushui', 2]]],
          [/秋水拍了拍身子底下的船板/, [['droop', 'qiushui', 1.4], snd('prop_wood', 0.7)]],
          [/他叫春舟，是我哥/, [['face', 'qiushui', 'R'], ['nod', 'qiushui']], 'with'],
          [/^春舟渡！/, [['jump', 'o:下游的少年']], 'with'],
          [/少年沿著碼頭跑了起來/, [S(['out', 'o:下游的少年', { to: 'R', run: true }]), S(W(1.2), ['face', 'player', 'R'])]],
          [/秋水站了起來，手裡還抓著那張網/, [go('qiushui', 106, 150, 'R'), S(W(0.6), ['face', 'player', 'qiushui'])]],
        ]),
        Qa(/秋水把船停在自己家門前的河灣/, 'fisher_yard', 1230, [['call', () => { Village141.dad245 = 0; }], C([['qiushui', 254, 134, 'L', 'sitLow'], ['player', 220, 160, 'R']]), ['show', 'p:g4shadow', { x: 33, y: 146 }]], [
          [/她走到家門口，把鞋底的泥刮乾淨/, [S(['stand', 'qiushui'], go('qiushui', 92, 152, 'L'), ['loop', 'qiushui', 'g4scrub'], W(1), ['loop', 'qiushui', null], ['hide', 'qiushui']), ['face', 'player', 'L']]],
          [/窗紙上有兩個影子/, [['hide', 'qiushui'], ['call', () => { Village141.dad245 = 1; }]]],
          [/秋水才走出來/, [S(['call', () => { Village141.dad245 = 0; }], ['show', 'qiushui', { x: 88, y: 152 }], go('qiushui', 236, 158, 'L'))]],
          [/他沒有說嗯。他站起來/, [['droop', 'qiushui', 3]], 'with'],
          [/^他生氣了？$/, [near('player', 'qiushui', -20, 2, 'R')], 'with'],
          [/多了一小罐燈油/, [S(go('qiushui', 270, 156, 'R'), ['show', 'p:g4jar', { x: 288, y: 156 }], ['emote', 'qiushui', '!', 1.8])]],
          [/一腳重、一腳輕的/, [near('player', 'qiushui', -24, 4, 'R')], 'with'],
          [/就是這樣走路的/, [['face', 'qiushui', 'L']], 'with'],
          [/她把那罐油抱在懷裡/, [['hide', 'p:g4jar'], ['item', 'qiushui', 'jar', 60], S(W(0.6), snd('st_woodcrack', 0.35), W(1.3), snd('st_woodcrack', 0.35))]],
          [/他還是沒有說可以/, [['droop', 'qiushui', 2]], 'with'],
          [/朝屋子後面喊了一聲/, [S(go('qiushui', 262, 156, 'L'), ['item', 'qiushui', 'jar', 60])]],
        ]),
        // —— 槐伯 ——
        Q(/槐伯坐在田埂上/, 'farm', 1060, [C([['laohuai', 134, 152, 'R', 'sitLow'], ['player', 176, 158, 'L']]), ['item', 'laohuai', 'hammer', 6]], [
          [/槐伯坐在田埂上/, [go('player', 156, 158, 'L')]],
          [/頭一顆要摘給爺爺吃/, [['emote', 'laohuai', '…', 2]], 'with'],
          [/六年前大水來的那天/, [['droop', 'laohuai', 5]], 'with'],
          [/陪他坐到天黑/, [S(['sitLow', 'player'], ['face', 'player', 'R'], ['face', 'laohuai', 'R'], W(0.8), ['time', 1200])]],
        ]),
        Q(/槐伯守了它一夜/, 'rest', 1410, [C([['p:g4sapling', 196, 120], ['laohuai', 176, 118, 'R', 'kneel'], ['player', 128, 122, 'R'], ['p:g4lamp', 160, 131]])], [
          [/槐伯守了它一夜/, [S(W(0.9), ['hide', 'p:g4lamp'], ['time', 320])]],
          [/你沖了一碗溫蜜水/, [['time', 375], ['stand', 'laohuai'], S(go('player', 154, 122, 'R'), ['give', 'player', 'laohuai', 'cup'])]],
          [/剩下的給它吧，它比老頭子渴/, [['item', 'laohuai', 'cup', 3]], 'with'],
          [/往枝幹的裂口上抹/, [S(['face', 'laohuai', 'R'], ['loop', 'laohuai', 'g4hands'], W(2.2), ['loop', 'laohuai', null], ['kneel', 'laohuai'])]],
          [/槐爺爺，樹會好嗎/, [from('miao', 240, 110, 216, 122, 'L')], 'with'],
          [/是從老樹上剪下來的一截枝/, [['emote', 'laohuai', '…', 2]], 'with'],
          [/就是我孫女種的那一棵/, [['droop', 'laohuai', 3.4]], 'with'],
        ]),
        Q(/捲邊的葉子舒展開了/, 'rest', 720, [C([['p:g4peach', 196, 120], ['laohuai', 172, 118, 'R'], ['player', 146, 124, 'R']])], [
          [/第一年就結果了/, [['jump', 'laohuai'], ['emote', 'laohuai', '!', 1.6]], 'with'],
          [/看到桃子從青裡透出紅來/, [S(from('miao', 244, 112, 220, 122, 'L'), ['item', 'laohuai', 'fruit', 1.8], W(1.6), go('laohuai', 176, 126, 'R'), ['give', 'laohuai', 'miao', 'fruit'])]],
          [/丫頭說過，第一顆要摘給爺爺/, [['emote', 'laohuai', '…', 2]], 'with'],
          [/咬不動嘍。來，/, [['nod', 'laohuai']], 'with'],
          [/^好甜！/, [['loop', 'miao', 'gobble'], S(W(1.6), ['loop', 'miao', null], ['jump', 'miao'])], 'with'],
        ]),
        // v245：挑樹來的果農、孫女搓的麻繩
        Q(/一個果農挑著一棵用草繩捆好的小樹/, 'front', 560, [C([['laohuai', 158, 144, 'L'], ['player', 128, 146, 'R']]), ['loop', 'laohuai', 'c_sweep'], ['in', 'o:挑樹的果農', { x: 206, y: 154 }, { from: 'R', face: 'L' }], S(W(1.8), ['show', 'p:g4balled', { x: 188, y: 160 }])], [
          [/沒有這個人，沒有這個人/, [['headshake', 'laohuai']], 'with'],
          [/看看這棵樹嘛/, [['face', 'o:挑樹的果農', 'laohuai']], 'with'],
          [/伸手去拍根上的土/, [S(go('o:挑樹的果農', 200, 156, 'L'), ['loop', 'o:挑樹的果農', 'g4scrub'])]],
          [/^別拍！/, [['loop', 'o:挑樹的果農', null], ['emote', 'laohuai', '!', 1.6], go('laohuai', 168, 152, 'R')], 'with'],
          [/^綁錯了，綁錯了/, [['emote', 'laohuai', '怒', 1.8]], 'with'],
          [/不是說{?你?}?不懂嗎/, [['emote', 'o:挑樹的果農', '?', 1.8]], 'with'],
          [/他轉過身去掃地，掃了兩下/, [S(['face', 'laohuai', 'L'], ['loop', 'laohuai', 'c_sweep'], W(1.8), ['loop', 'laohuai', null], ['face', 'laohuai', 'R'])]],
          [/果然懂！/, [['jump', 'o:挑樹的果農']], 'with'],
          [/槐伯的手伸了出去/, [S(go('laohuai', 174, 156, 'R'), ['tremble', 'laohuai', 1.4], go('laohuai', 162, 150, 'R'))]],
          [/果農嘆了口氣，挑起樹走了/, [['hide', 'p:g4balled'], S(['droop', 'o:挑樹的果農', 1], W(0.8), ['out', 'o:挑樹的果農', { to: 'R', slow: true }])]],
          [/你的手不抖啊/, [near('player', 'laohuai', -20, 3, 'R'), ['face', 'laohuai', 'player']], 'with'],
          [/他看著自己的手，翻過來/, [['droop', 'laohuai', 4]]],
          [/他低下頭繼續掃/, [['loop', 'laohuai', 'c_sweep'], S(['put', 'player', { x: 264, y: 156 }], ['face', 'player', 'L'], ['loop', 'player', 'c_sweep'])]],
        ]),
        Q(/盯著枝幹上那一圈舊麻繩/, 'rest', 1000, [C([['p:g4sapling', 196, 120], ['laohuai', 176, 118, 'R', 'kneel'], ['player', 120, 124, 'R']])], [
          [/樹還沒有好嗎/, [go('player', 152, 124, 'R')], 'with'],
          [/是丫頭搓的/, [['droop', 'laohuai', 3]], 'with'],
          [/爺爺，樹會不會痛/, [['emote', 'laohuai', '…', 2.4]], 'with'],
          [/早就該鬆開嘍/, [['droop', 'laohuai', 4]], 'with'],
          [/槐伯用指甲一點一點地摳/, [['time', 1300], ['show', 'p:g4lamp', { x: 164, y: 132 }], ['loop', 'laohuai', 'g4hands'], S(W(2), ['emote', 'player', '汗', 2])]],
          [/最後一圈解下來了/, [S(['loop', 'laohuai', null], ['hide', 'p:g4lamp'], ['stand', 'laohuai'], ['item', 'laohuai', 'bundle', 3])]],
          [/不痛了，不痛了/, [['emote', 'laohuai', '淚', 3]], 'with'],
          [/他換了一條軟的新繩子/, [S(['loop', 'laohuai', 'g4hands'], W(2.2), ['loop', 'laohuai', null])]],
          [/上回挑樹來的那個果農/, [['face', 'laohuai', 'player']], 'with'],
        ]),
        // —— 謝夫 ——
        Q(/都要做一道沒人點的菜/, 'f1', 1290, [['put', 'xiefu', ['seat', 0], { stand: true }], ['face', 'xiefu', 'R'], C([['player', 116, 156, 'L']]), ['item', 'xiefu', 'plate', 1.6]], [
          [/都要做一道沒人點的菜/, [S(W(1.2), onT('xiefu', 'p:g4bowl'))]],
          [/編號「零」/, [['face', 'xiefu', 'player']], 'with'],
          [/照人間說法，這叫「過世」/, [['emote', 'player', '…', 2]], 'with'],
          [/不知道該怎麼停/, [['droop', 'xiefu', 3]], 'with'],
          [/它把菜收走/, [S(['hide', 'p:g4bowl'], ['item', 'xiefu', 'plate', 3], go('xiefu', 262, 158, 'R'), kit('xiefu'), go('xiefu', 284, 162, 'R'), ['item', 'xiefu', 'bowl', 2.4])]],
        ]),
        Q(/謝夫的心核深處鎖著一段記錄/, 'f1', 1290, [C([['xiefu', 270, 108, 'L'], ['player', 252, 122, 'R']]), kit('xiefu', 'player'), ['glow', 'xiefu', '#9fd8ff', 3]], [
          [/我教了你一千道菜/, [['glow', 'xiefu', '#9fd8ff', 4]]],
          [/難以理解/, [['emote', 'xiefu', '?', 1.8]], 'with'],
          [/雞蛋和麵粉我都準備好了/, [['give', 'player', 'xiefu', 'bundle']], 'with'],
          [/它的手懸在鍋上/, [S(go('xiefu', 270, 78, 'R'), ['emote', 'xiefu', '…', 1.4], W(0.8), ['loop', 'xiefu', 'wok'], W(2.4), ['loop', 'xiefu', null])]],
          [/端出來的是一塊蛋餅/, [S(go('xiefu', 268, 108, 'L'), ['give', 'xiefu', 'player', 'plate'])]],
          [/讓少掌櫃嚐嚐看/, [['item', 'player', 'plate', 4]], 'with'],
          [/蛋餅太鹹了/, [['loop', 'player', 'gobble'], S(W(1.8), ['loop', 'player', null], ['item', 'xiefu', 'paper', 3])]],
        ]),
        Q(/擺了滿滿一整桌/, 'f1', 1290, [C([['p:feast', 146, 168], ['xiefu', 146, 152, 'R'], ['lian', 178, 158, 'L'], ['player', 114, 158, 'R'], ['shan', 90, 152, 'R'], ['qing', 198, 152, 'L']])], [
          [/首條規矩「零」已改寫/, [['glow', 'xiefu', '#ffd890', 2]], 'with'],
          [/事後會幫忙撿木屑的人/, [S(W(0.6), ['emote', 'shan', '汗', 2])], 'with'],
          [/蛋餅又煎焦了啦/, [['emote', 'lian', '淚', 2.4]], 'with'],
          [/沒有一道菜放到涼/, [['glow', 'xiefu', '#ffb868', 4], ['loop', 'shan', 'gobble'], ['item', 'qing', 'bowl', 3], ['item', 'lian', 'bowl', 3], ['item', 'player', 'bowl', 3]]],
        ]),
        Q(/這裡的灶台，高度跟主人當年用的一樣/, 'f1', null, [C([['xiefu', 270, 78, 'R'], ['player', 256, 124, 'R']]), kit('xiefu', 'player')], [
          [/這裡的灶台，高度跟主人當年用的一樣/, [['droop', 'xiefu', 3]], 'with'],
          [/把灶台墊高了三寸/, [S(['show', 'p:g4blocks', { x: 292, y: 126 }], go('xiefu', 274, 122, 'R'), ['loop', 'xiefu', 'pound'], W(2.6), ['loop', 'xiefu', null], ['hide', 'p:g4blocks'], go('xiefu', 270, 78, 'R'))]],
          [/這是謝夫第一次，替自己做一件東西/, [['glow', 'xiefu', '#ffd890', 3], ['face', 'xiefu', 'L']], 'with'],
        ]),
        Q(/去找一種食材/, 'f1', 1320, [C([['xiefu', 268, 116, 'L'], ['player', 252, 132, 'R']]), kit('xiefu', 'player')], [
          [/謝夫不恨那隻巨鰲/, [['emote', 'xiefu', '…', 2.4]], 'with'],
          [/它在灶前站了一整夜/, [S(go('xiefu', 270, 78, 'R'), ['droop', 'xiefu', 6], W(1.2), ['time', 300])]],
        ]),
        Q(/謝夫端出一道菜/, 'f1', 1260, [C([['xiefu', 236, 160, 'L'], ['player', 146, 158, 'R'], ['lian', 122, 152, 'R']]), ['item', 'xiefu', 'plate', 6]], [
          [/謝夫端出一道菜/, [go('xiefu', 176, 156, 'L')]],
          [/真正的「第一千零一道」/, [S(['show', 'p:g4dish', { x: 160, y: 170 }], ['glow', 'p:g4dish', '#ffe8a0', 2])], 'with'],
          [/後又多夾三筷子/, [['loop', 'lian', 'e_pick191'], S(W(2), ['loop', 'lian', null]), ['glow', 'xiefu', '#ffb868', 3]], 'with'],
        ]),
        // —— 呂布（赤兔真的在旁邊） ——
        Q(/赤兔三天沒碰草料了/, 'rest', 1230, [C([['p:g4trough', 236, 130], ['o:赤兔', 194, 126, 'R'], ['lubu', 160, 126, 'R'], ['player', 130, 130, 'R']])], [
          [/赤兔三天沒碰草料了/, [['jump', 'o:赤兔'], S(W(1.2), ['jump', 'o:赤兔'])]],
          [/吾跟汝說實話/, [['face', 'lubu', 'player']], 'with'],
          [/繩子勒進脖子的時候/, [['face', 'lubu', 'R']], 'with'],
          [/吾在那邊，?已經是個死人/, [['droop', 'lubu', 3]], 'with'],
          [/赤兔又叫了一聲。呂布伸手按在牠的脖子上/, [S(['jump', 'o:赤兔'], go('lubu', 178, 130, 'R'), ['droop', 'lubu', 3])]],
        ]),
        Q(/你陪呂布揉麵、剁肉/, 'f1', 1230, [C([['lubu', 264, 148, 'R'], ['player', 286, 148, 'L']]), kit('lubu', 'player'), ['loop', 'lubu', 'pound']], [
          [/你陪呂布揉麵、剁肉/, [S(W(1.6), ['quake', 0.25, 1], W(0.8), ['quake', 0.25, 1])]],
          [/這是并州的軍糧/, [['loop', 'lubu', null], ['item', 'lubu', 'bun', 3]], 'with'],
          [/天下人罵吾「三姓家奴」/, [['face', 'lubu', 'L']], 'with'],
          [/吾只會打仗/, [['droop', 'lubu', 3]], 'with'],
          [/客人會跟吾說「多謝」/, [['face', 'lubu', 'player']], 'with'],
          [/一半遞到赤兔嘴邊/, [scene('rest', [['o:赤兔', 194, 126, 'L'], ['lubu', 162, 128, 'R'], ['player', 134, 132, 'R']], [['item', 'lubu', 'bun', 1.4], S(W(1.6), ['give', 'lubu', 'o:赤兔', 'bun'], ['hide', 'o:赤兔'], ['put', 'o:赤兔吃菜', { x: 194, y: 126 }], ['face', 'o:赤兔吃菜', 'L'])], 1290)], 'pre'],
        ]),
        Q(/東邊的天上裂開一/, 'front', 1350, [C([['o:赤兔', 216, 156, 'R'], ['lubu', 180, 156, 'R'], ['player', 146, 158, 'R']]), ['show', 'p:g4rift', { x: 260, y: 62 }], ['item', 'lubu', 'plate', 3]], [
          [/東邊的天上裂開一/, [S(W(1), ['jump', 'o:赤兔'], W(0.6), ['jump', 'o:赤兔'])]],
          [/怕還是白門樓/, [['face', 'lubu', 'player']], 'with'],
          [/那就別回去/, [near('player', 'lubu', -22, 2, 'R')], 'with'],
          [/少掌櫃說得輕巧/, [['jump', 'lubu'], S(W(0.5), ['face', 'lubu', 'R'])], 'with'],
          [/低頭看著自己手裡的托盤/, [['item', 'lubu', 'plate', 5], ['droop', 'lubu', 2.4]]],
          [/豈能丟下沒上完的菜/, [['item', 'lubu', 'plate', 6], ['face', 'lubu', 'player']], 'with'],
          [/呂布翻身上馬，沒/, [S(go('lubu', 206, 158, 'R'), ['hide', 'lubu'], ['hide', 'o:赤兔'], ['put', 'o:呂布騎馬', { x: 216, y: 156 }], ride(216, 296), ride(24, 296), ride(24, 296), ride(24, 226), ['face', 'o:呂布騎馬', 'R'])]],
          [/告訴那邊的人/, [['hide', 'o:呂布騎馬'], ['put', 'o:赤兔', { x: 216, y: 156 }], ['face', 'o:赤兔', 'R'], ['put', 'lubu', { x: 186, y: 158 }], ['face', 'lubu', 'R'], ['jump', 'lubu']], 'with'],
          [/白光閃了閃，合上了/, [S(['flash', '#ffffff', 0.5], ['fade', 'p:g4rift'], ['put', 'p:g4cab', { x: 236, y: 160 }], ['hide', 'o:赤兔'], ['put', 'o:赤兔吃菜', { x: 216, y: 156 }], ['emote', 'lubu', '汗', 2.4])]],
        ]),
        Q(/替吾擺一桌牛肉/, 'rest', 1290, [C([['o:赤兔', 132, 122, 'R'], ['p:g4trough', 172, 126], ['p:feast', 218, 132], ['lubu', 250, 126, 'L'], ['player', 284, 134, 'L']])], [
          [/呂布對著馬廄一個人吃了半夜/, [S(['loop', 'lubu', 'gobble'], W(1.6), ['hide', 'o:赤兔'], ['put', 'o:赤兔吃菜', { x: 132, y: 122 }], W(1), ['hide', 'o:赤兔吃菜'], ['put', 'o:赤兔', { x: 132, y: 122 }], ['face', 'o:赤兔', 'L'])]],
          [/呂布心裡還有事情沒放下/, [['loop', 'lubu', null], ['droop', 'lubu', 4]]],
          [/^……哼。隨汝。$/, [['face', 'lubu', 'R']], 'with'],
        ]),
        Q(/鏡淵裡那個會學人的東西|鏡子裡那個東西/, 'f1', null, [C([['lubu', 166, 154, 'L'], ['player', 136, 156, 'R']])], [
          [/它都學去了/, [S(W(0.8), ['face', 'lubu', 'R'], W(0.8), ['face', 'lubu', 'L'])], 'with'],
          [/吾一戟就把它劈了/, [['slash', 'lubu', 1]], 'with'],
          [/馬廄裡傳來嚼草的聲音/, [scene('rest', [['p:g4trough', 236, 130], ['o:赤兔吃菜', 204, 126, 'R']], [], 1410)], 'pre'],
        ]),
        Q(/呂布一手托著八個盤子，一手牽著赤兔/, 'f1', 1170, [C([['player', 226, 166, 'L'], ['lubu', 84, 150, 'R'], ['o:赤兔', 52, 150, 'R']]), ['guests', 7]], [
          [/呂布一手托著八個盤子，一手牽著赤兔/, [['item', 'lubu', 'plate', 6], go('lubu', 196, 152, 'R'), go('o:赤兔', 162, 152, 'R'), S(W(1.4), ['guests', '!', 1.8])]],
          [/看見沒有？天下無雙/, [['jump', 'lubu'], ['guests', 'cheer'], ['face', 'player', 'L']], 'with'],
          [/鞍吾擦過了/, [['face', 'lubu', 'o:赤兔']], 'with'],
          [/赤兔打了個響鼻/, [['jump', 'o:赤兔']]],
        ]),
        // —— 海若 ——
        Q(/海若攤開一卷紙/, 'f1', null, [C([['haire', 196, 152, 'L'], ['p:g4scroll', 146, 168], ['player', 114, 154, 'R'], ['lian', 246, 160, 'L']]), ['item', 'lian', 'bowl', 3]], [
          [/海若攤開一卷紙/, [S(go('lian', 172, 156, 'L'), ['jump', 'lian'], ['emote', 'lian', '汗', 2], go('lian', 220, 146, 'R'))]],
          [/我就問他的名字/, [['face', 'haire', 'player']], 'with'],
          [/我救起的第一個人是個老船工/, [['nod', 'haire']], 'with'],
          [/我自己也不記得了/, [['droop', 'haire', 3]], 'with'],
          [/改天攤開來，我們一個一個認/, [go('player', 124, 150, 'R')], 'with'],
        ]),
        Q(/海若守在鍋邊/, 'f1', 1230, [C([['haire', 270, 78, 'R'], ['player', 262, 114, 'R']]), kit('haire', 'player')], [
          [/海若守在鍋邊/, [S(['item', 'haire', 'jar', 2], W(0.8), go('player', 262, 96, 'R', { run: true }), ['emote', 'player', '!', 1.6])]],
          [/妳怎麼一個人守在那裡/, [['face', 'haire', 'L']], 'with'],
          [/只記得以前有一艘船|以前有一艘船沒有回來/, [['droop', 'haire', 2.6]], 'with'],
          [/她喝了一口/, [S(['item', 'haire', 'bowl', 3], W(1), ['emote', 'haire', '!', 1.8])]],
          [/那個人一邊煮/, [['emote', 'haire', '♪', 2.6]], 'with'],
        ]),
        Qa(/回名冊泡爛的頭幾頁/, 'f1', 1320, [C([['p:g4scroll', 146, 168], ['p:g4lamp', 146, 156], ['haire', 176, 154, 'L'], ['player', 114, 156, 'R']])], [
          [/回名冊泡爛的頭幾頁/, [['kneel', 'player'], ['kneel', 'haire']]],
          [/^……阿螺。$/, [['emote', 'haire', '!', 1.8]], 'with'],
          [/我叫阿螺。我在等我娘/, [['stand', 'haire'], ['face', 'haire', 'R']], 'with'],
          [/她的手指還按在那兩行字旁邊/, [['stand', 'player'], ['face', 'haire', 'L'], ['droop', 'haire', 4]]],
          [/這樣算起來，不算白等/, [['nod', 'haire']], 'with'],
          [/那天晚上她唱了一首誰也沒聽過的歌/, [S(['emote', 'haire', '♪', 3], W(2), ['item', 'haire', 'paper', 2.4])]],
        ]),
        Q(/名冊上的人，都是我這三百年從海裡救起來的/, 'rest', 1260, [C([['haire', 190, 118, 'L'], ['player', 150, 120, 'R']])], [
          [/一碗一碗擺在後院，對著東邊|碗口冒著熱氣，對著東邊/, [S(['item', 'haire', 'bowl', 1.4], ['item', 'player', 'bowl', 1.4], ['show', 'p:bowls', { x: 212, y: 134 }], ['face', 'haire', 'R'], go('player', 166, 124, 'R'))]],
          [/燈我守了三百年，等人這種事/, [['face', 'haire', 'R']], 'with'],
        ]),
        Q(/今天有位漁家的老太太來住店/, 'f1', null, [C([['haire', 112, 162, 'R'], ['player', 140, 158, 'L']]), ['item', 'haire', 'book', 4]], [
          [/我把那一頁撕下來/, [['item', 'haire', 'paper', 3]], 'with'],
          [/後來跟著往南的貨船走了/, [['droop', 'haire', 2.6]], 'with'],
          [/海若把名冊合上，放進了櫃檯的抽屜/, [S(['item', 'haire', 'book', 2.4], go('haire', 82, 153, 'R'), ['bow', 'haire'], ['face', 'player', 'L'])]],
          [/我就叫他往桃溪走/, [['face', 'haire', 'R']], 'with'],
        ]),
        // —— 莫回 ——
        Q(/莫回站在銅鏡前替客人整理衣領/, 'f1', 1170, [C([['p:g4mirror', 126, 164], ['o:大叔', 148, 158, 'L'], ['mohui', 168, 154, 'L'], ['player', 200, 158, 'L']])], [
          [/莫回站在銅鏡前替客人整理衣領/, [S(W(1.2), ['jump', 'o:大叔'], ['emote', 'o:大叔', '!', 1.4], ['give', 'o:大叔', 'mohui', 'coin'], ['out', 'o:大叔', { run: true }])]],
          [/鏡子本來就照不出鏡子/, [['face', 'mohui', 'player'], ['bow', 'mohui']], 'with'],
          [/他的妻子出門買鹽/, [['face', 'mohui', 'L']], 'with'],
          [/一共倒了九百九十九次/, [['droop', 'mohui', 2.6]], 'with'],
          [/第一千次，我裂開了/, [['tremble', 'mohui', 1.2]], 'with'],
        ]),
        Q(/莫回把手攤開給你看/, 'f1', null, [C([['mohui', 160, 152, 'L'], ['player', 136, 154, 'R']])], [
          [/莫回把手攤開給你看/, [['glow', 'mohui', '#c8dcf0', 2.4]]],
          [/想讓他往前走/, [['nod', 'mohui']], 'with'],
          [/她病得快不行了/, [['droop', 'mohui', 3]], 'with'],
          [/就不需要鏡子了/, [['face', 'mohui', 'R']], 'with'],
          [/^怕。/, [['face', 'mohui', 'player']], 'with'],
        ]),
        Q(/莫回在後院擺了一張空椅子/, 'rest', 1320, [C([['p:g4chair', 184, 126, 'L'], ['p:g4mirror', 162, 134], ['mohui', 140, 124, 'R', 'sitOwn'], ['player', 92, 130, 'R']])], [
          [/從鏡淵回來以後，有一天晚上/, [go('player', 110, 130, 'R')]],
          [/我把你困在那一天，困了九百九十九次/, [['stand', 'mohui'], ['bow', 'mohui']], 'with'],
          [/銅鏡裡第一次映出|銅鏡裡那個白衣人/, [['glow', 'mohui', '#d8ecff', 2.6]]],
          [/鬢角翹起來一撮/, [['face', 'mohui', 'R'], ['emote', 'mohui', '!', 1.6]], 'with'],
          [/看完了就回來喝湯/, [['face', 'mohui', 'player']], 'with'],
        ]),
        Q(/掌櫃的，我想贖一樣東西/, 'f1', null, [C([['mohui', 160, 152, 'L'], ['player', 136, 154, 'R']])], [
          [/掌櫃的，我想贖一樣東西/, [['emote', 'mohui', '汗', 2.4]], 'with'],
          [/當鋪的夥計捧出一只舊鏡匣/, [scene('pawnshop', [['o:當鋪的夥計', 196, 158, 'L'], ['mohui', 158, 160, 'R'], ['player', 130, 164, 'R']], [S(['item', 'o:當鋪的夥計', 'bundle', 1.4], W(0.8), ['give', 'o:當鋪的夥計', 'mohui', 'bundle'], ['tremble', 'mohui', 2])], 660)], 'pre'],
          [/它就在這麼近的地方/, [['item', 'mohui', 'bundle', 4]], 'with'],
        ]),
        Q(/莫回站在天下名樓的匾額底下/, 'front', 1320, [C([['mohui', 160, 144, 'R'], ['player', 192, 152, 'L']]), ['item', 'mohui', 'token', 2]], [
          [/合在了一起/, [S(W(1.4), ['glow', 'mohui', '#e8f4ff', 3], ['flash', '#fff6d8', 0.5])]],
          [/只照得出今天/, [['face', 'mohui', 'player']], 'with'],
          [/我不再回頭了/, [['nod', 'mohui']], 'with'],
        ]),
        // —— 甜姑 ——
        Q(/甜姑把她那口銅鍋/, 'f1', null, [C([['p:g4copper', 150, 166], ['tiangu', 168, 156, 'L'], ['player', 122, 156, 'R']]), ['loop', 'tiangu', 'g4polish']], [
          [/甜姑把她那口銅鍋/, [S(W(1.4), go('player', 132, 160, 'R'), ['loop', 'tiangu', null], ['slash', 'tiangu', 1, 'st_rub'], ['jump', 'player'], go('player', 118, 157, 'R'))]],
          [/鎮上的人都說我不孝/, [['emote', 'tiangu', '怒', 1.8]], 'with'],
          [/是我娘自己叫我換的/, [['droop', 'tiangu', 3]], 'with'],
        ]),
        Q(/紅豆在銅鍋裡滾了兩個時辰/, 'f1', 1260, [C([['tiangu', 270, 78, 'R'], ['player', 254, 112, 'R']]), kit('tiangu', 'player'), ['loop', 'tiangu', 'stir']], [
          [/你接過勺子替她攪/, [S(['loop', 'tiangu', null], go('tiangu', 258, 106, 'R'), go('player', 270, 80, 'R'), ['loop', 'player', 'stir'])]],
          [/她就躺在床上教我/, [['face', 'tiangu', 'R']], 'with'],
          [/我娘吃一口就吐掉了/, [['droop', 'tiangu', 3]], 'with'],
          [/這口鍋是妳的了/, [['emote', 'tiangu', '…', 2.4]], 'with'],
          [/紅豆起沙了/, [S(['loop', 'player', null], ['item', 'tiangu', 'bowl', 1.6], go('tiangu', 278, 100, 'R'), ['show', 'p:g4bowl', { x: 298, y: 84 }])]],
          [/第二碗她自己喝了/, [S(['item', 'tiangu', 'bowl', 2], W(1), ['face', 'tiangu', 'player'], ['emote', 'tiangu', '怒', 1.6])]],
        ]),
        Qa(/我跟你說個祕密喔|少掌櫃，跟你說個祕密喔/, 'f1', 1320, [C([['tiangu', 270, 106, 'L'], ['player', 250, 122, 'R'], ['p:g4bowl', 298, 84]]), kit('tiangu', 'player')], [
          [/是想找人踢館|我是故意挑上你們的/, [['emote', 'tiangu', '汗', 1.8]], 'with'],
          [/我自己舀一勺，嚐不出來了/, [['face', 'tiangu', 'R']], 'with'],
          [/吃一口就吐出來罵我/, [['droop', 'tiangu', 3]], 'with'],
          [/我一個人吃飯吃太久了/, [['face', 'tiangu', 'player']], 'with'],
          [/她端下灶台上那碗紅豆沙/, [S(go('tiangu', 280, 92, 'R'), ['hide', 'p:g4bowl'], ['item', 'tiangu', 'bowl', 1.2], go('tiangu', 268, 116, 'L'), ['give', 'tiangu', 'player', 'bowl'])]],
          [/不好吃就老實說/, [['emote', 'tiangu', '怒', 1.8]], 'with'],
          [/甜姑轉過身去刷鍋/, [['item', 'player', 'bowl', 3], S(go('tiangu', 284, 158, 'R'), ['tremble', 'tiangu', 2.6])]],
        ]),
        Q(/我熬給自己看的/, 'f1', 1110, [C([['tiangu', 270, 78, 'R'], ['player', 262, 116, 'R']]), kit('tiangu', 'player')], [
          [/我熬給自己看的/, [['face', 'tiangu', 'player']], 'with'],
          [/從黃昏攪到半夜/, [S(['face', 'tiangu', 'R'], ['loop', 'tiangu', 'stir'], ['kneel', 'player'], W(1.4), ['time', 1410], W(1))]],
          [/我不怕了/, [['nod', 'tiangu']], 'with'],
          [/她舀起一勺，斜著一倒/, [['loop', 'tiangu', null], ['item', 'tiangu', 'bowl', 3], ['stand', 'player']]],
        ]),
        Q(/已經贏六場了|我當初輸給你們/, 'f1', null, [C([['tiangu', 270, 106, 'L'], ['player', 250, 122, 'R']]), kit('tiangu', 'player')], [
          [/好笑上三天三夜呢/, [['face', 'tiangu', 'R'], S(W(1.2), ['face', 'tiangu', 'player'])], 'with'],
          [/掛在了客棧的灶台上/, [S(go('tiangu', 268, 74, 'R'), ['show', 'p:g4ladle', { x: 292, y: 62 }], ['bow', 'tiangu'])]],
          [/我只替雲來客棧起沙/, [['face', 'tiangu', 'L']], 'with'],
        ]),
        // —— 海老大（第 2 步在碼頭收信，走位在上面的 PLAY140） ——
        Q(/海老大兩腿叉開站在屋頂上/, 'roof', 1290, [roof('hailao'), C([['player', 146, 154, 'R']]), ['put', 'p:g4gale', { x: 160, y: 179 }]], [
          [/海老大兩腿叉開站在屋頂上/, [S(W(0.8), ['jump', 'hailao'], ['emote', 'player', '汗', 2])]],
          [/別笑！這種風，?在海上叫/, [['hide', 'hailao'], ['show', 'hailao', { x: 174, y: 154 }], ['face', 'hailao', 'L']], 'with'],
          [/下令闖礁門/, [['face', 'hailao', 'R']], 'with'],
          [/二十四個/, [['droop', 'hailao', 3]], 'with'],
          [/我怕得要命/, [['tremble', 'hailao', 1.6], ['face', 'hailao', 'L']], 'with'],
        ]),
        Q(/你和海老大用一口大鐵鍋燉了滿滿一鍋辣魚/, 'f1', 1290, [C([['p:g4wok', 190, 170], ['hailao', 214, 158, 'L'], ['player', 112, 156, 'R']]), ['loop', 'hailao', 'stir']], [
          [/出了事的弟兄/, [['loop', 'hailao', null]], 'with'],
          [/他擺開七只空碗，盛滿一碗/, [S(['show', 'p:bowls', { x: 146, y: 162 }], ['item', 'hailao', 'bowl', 2.4], W(1.4), ['droop', 'hailao', 2.4])]],
          [/把他當兒子帶/, [['emote', 'hailao', '淚', 3]], 'with'],
          [/一個字都說不出來/, [['droop', 'hailao', 3]], 'with'],
          [/還掌什麼舵/, [['face', 'hailao', 'R']], 'with'],
          [/他盛了一碗推給你，自己端著另一碗/, [S(['face', 'hailao', 'L'], ['give', 'hailao', 'player', 'bowl'], ['item', 'hailao', 'bowl', 3])]],
        ]),
        Q(/大副那老媽子又來信了/, 'f1', null, [C([['hailao', 162, 154, 'L'], ['player', 136, 156, 'R']]), ['item', 'hailao', 'paper', 6]], [
          [/利息拿東海的鮮魚來抵/, [['give', 'player', 'hailao', 'coin']], 'with'],
          [/船修好的那天，海老大一個人在甲板上站到天黑/, [scene('mk_dock', [['hailao', 262, 146, 'L']], [S(['emote', 'hailao', '…', 2], W(1.2), ['time', 1200])], 1090)], 'pre'],
          [/舵是老子的位子/, [S(['in', 'player', { x: 228, y: 150 }, { from: 'L', face: 'R' }], ['droop', 'hailao', 4])], 'with'],
        ]),
        Q(/有三百隻了吧？老子數到一半就不數了/, 'rest', 960, [C([['hailao', 176, 122, 'L'], ['player', 146, 126, 'R'], ['miao', 252, 128, 'L', 'kneel']])], [
          [/老子不用回頭看背後/, [near('player', 'hailao', -20, 2, 'R')], 'with'],
          [/咚一聲立在客棧後院/, [S(['item', 'hailao', 'bundle', 0.8], ['show', 'p:g4helm', { x: 208, y: 128 }], ['quake', 0.5, 2], ['stand', 'miao'], ['jump', 'miao'], ['emote', 'miao', '!', 1.8])]],
          [/老子肯握了/, [go('hailao', 190, 126, 'R')], 'with'],
        ]),
        // —— 鍾晚 ——
        Q(/鍾晚房間的牆上畫滿了/, 'f1', 1380, [F2([['p:g4tally', 146, 52], ['zhongwan', 146, 78, 'R'], ['player', 118, 84, 'R']], [['item', 'zhongwan', 'pole', 2.4]], 1380)], [
          [/我在數我離開天闕幾天了/, [['face', 'zhongwan', 'player']], 'with'],
          [/仙人愛吃甜的還是鹹的/, [['droop', 'zhongwan', 2.6]], 'with'],
          [/我沒看過任何一位的臉/, [['emote', 'zhongwan', '…', 2.4]], 'with'],
          [/更夫的規矩，不能敲門/, [['headshake', 'zhongwan']], 'with'],
        ]),
        Q(/你端給鍾晚一碗甜酒釀/, 'f1', 1230, [C([['zhongwan', 160, 154, 'L'], ['player', 134, 156, 'R']]), ['give', 'player', 'zhongwan', 'bowl']], [
          [/那我學四十天的/, [['jump', 'zhongwan']], 'with'],
          [/她每天都去看那只罈子/, [scene('f1', [['p:g4jar', 286, 150], ['zhongwan', 272, 148, 'R', 'kneel'], ['player', 248, 154, 'R']], [kit('zhongwan', 'player'), S(W(1), ['emote', 'zhongwan', '♪', 2.4])], 1290)], 'pre'],
          [/它在冒泡/, [['stand', 'zhongwan'], ['face', 'zhongwan', 'player']], 'with'],
          [/天闕的門，我也把耳朵貼上去聽過/, [['droop', 'zhongwan', 2.6]], 'with'],
          [/加辣、再來一碗/, [['emote', 'zhongwan', '♪', 2.4]], 'with'],
          [/真的會一點聲音都沒有嗎/, [['emote', 'zhongwan', '?', 1.8]], 'with'],
          [/我要回天闕一趟/, [['nod', 'zhongwan']], 'with'],
          [/那我陪妳去/, [near('player', 'zhongwan', -18, 2, 'R')], 'with'],
        ]),
        Q(/陪鍾晚回到了雲海天闕/, 'tianque', 1380, [['in', ['zhongwan', 'player'], [{ x: 96, y: 156 }, { x: 72, y: 160 }], { from: 'L', gap: 0.4 }], ['item', 'player', 'lamp', 8]], [
          [/鍾晚停了下來/, [go('zhongwan', 146, 154, 'R'), go('player', 122, 160, 'R')]],
          [/乾了多久/, [['droop', 'zhongwan', 2.6]], 'with'],
          [/她走到望更樓的門前/, [go('zhongwan', 246, 153, 'R'), go('player', 220, 159, 'R')]],
          [/今天，?我要壞一次規矩/, [['face', 'zhongwan', 'player']], 'with'],
          [/她敲了三下門/, [S(['face', 'zhongwan', 'R'], ['nod', 'zhongwan'], ['nod', 'zhongwan'], W(1.2), ['tremble', 'zhongwan', 0.6], ['emote', 'zhongwan', '!', 1.4])]],
          [/屋裡有一張床/, [['emote', 'zhongwan', '…', 2.6]]],
          [/早就出遠門了/, [['droop', 'zhongwan', 3]], 'with'],
          [/她又去了九霄雷閣/, [scene('leige', [['zhongwan', 188, 153, 'L'], ['player', 128, 157, 'R']], [S(W(0.6), ['kneel', 'zhongwan'])])], 'pre'],
          [/我以為下棋的仙人睡了/, [['stand', 'zhongwan']], 'with'],
          [/搬走很久很久了/, [['droop', 'zhongwan', 3]], 'with'],
          [/我不怪他們/, [['headshake', 'zhongwan']], 'with'],
          [/的城報了多少夜的更/, [['emote', 'zhongwan', '淚', 3]], 'with'],
          [/她爬上望更樓的樓頂/, [scene('tianque', [['zhongwan', 214, 154, 'R'], ['player', 184, 160, 'R']], [S(go('player', 214, 160, 'R')), S(go('zhongwan', 250, 152, 'R'), ['fade', 'zhongwan'], W(0.8), ['show', 'zhongwan', { x: 246, y: 153 }], ['face', 'zhongwan', 'L'], ['item', 'zhongwan', 'zbell', 3])])], 'pre'],
          [/她替第一級的那盞燈添了油/, [S(go('zhongwan', 172, 154, 'L'), ['kneel', 'zhongwan'], ['show', 'p:g4lamp', { x: 152, y: 156 }], ['stand', 'zhongwan']), S(W(0.8), go('player', 198, 160, 'L'))]],
          [/留一盞燈給它吧/, [['emote', 'zhongwan', '…', 2.4]], 'with'],
          [/我們再一起上來添/, [near('player', 'zhongwan', 20, 4, 'L'), ['face', 'zhongwan', 'player']], 'with'],
          [/下雲階的時候，她還是踮著腳走/, [go('zhongwan', 60, 158, 'L', { slow: true }), S(W(0.5), go('player', 86, 162, 'L', { slow: true }))]],
          [/從天闕回來的隔天/, [scene('front', [['p:g4bell', 160, 152], ['zhongwan', 172, 146, 'L'], ['player', 140, 152, 'R']], [], 600)], 'pre'],
          [/鐘舌很久以前就裂了/, [['face', 'zhongwan', 'player']], 'with'],
          [/白白小聲了這麼多年/, [['droop', 'zhongwan', 2.6]], 'with'],
          [/她伸手碰了一下銅鈴/, [S(go('zhongwan', 166, 140, 'L'), snd('bell', 0.7), ['emote', 'zhongwan', '♪', 2])]],
          [/裡面的人會抬頭/, [['face', 'zhongwan', 'player']], 'with'],
          [/米酒開罈那天，她倒了兩杯/, [scene('f1', [['zhongwan', 166, 154, 'L'], ['player', 138, 156, 'R']], [], 1290)], 'pre'],
          [/米酒開罈那天，她倒了兩杯/, [S(['item', 'zhongwan', 'cup', 1.6], W(1), ['emote', 'zhongwan', '♥', 1.6], ['face', 'zhongwan', 'R'], ['bow', 'zhongwan'], ['item', 'zhongwan', 'cup', 1.6], go('zhongwan', 150, 60, 'R'), ['show', 'p:g4cup1', { x: 160, y: 53 }])], 'with'],
          [/牆上的「正」字她還是每天畫/, [F2([['p:g4tally', 146, 52], ['zhongwan', 146, 78, 'R'], ['player', 118, 84, 'R']], [['item', 'zhongwan', 'pole', 3]], 1380)], 'pre'],
        ]),
        Q(/天闕上沒有四季，也沒有茶/, 'f1', null, [C([['p:g4cups', 146, 168], ['zhongwan', 170, 156, 'L'], ['player', 120, 158, 'R']])], [
          [/你泡了一壺桂花茶/, [S(['item', 'player', 'jar', 1.6], W(1), ['item', 'zhongwan', 'cup', 4])]],
          [/對面那杯是倒給仙人的/, [['emote', 'zhongwan', '…', 2]], 'with'],
          [/一樣泡兩杯/, [S(W(0.6), ['nod', 'zhongwan'])], 'with'],
        ]),
        Q(/鍾晚提著她那口小鐘，爬上雲來仙樓的頂樓/, 'roof', 5, [roof('zhongwan', 'player', 2), ['item', 'zhongwan', 'zbell', 3]], [
          [/爬上雲來仙樓的頂樓，敲了十二下/, [snd('bell', 0.8), S(W(0.8), snd('bell', 0.8), W(0.8), snd('bell', 0.8))]],
          [/他們聽得見/, [['face', 'zhongwan', 'player']], 'with'],
          [/解下掛鐘的紅繩，剪下一截，打了一個結/, [['item', 'zhongwan', 'paper', 2.4]]],
          [/少掌櫃替我收著/, [['give', 'zhongwan', 'player', 'paper']], 'with'],
        ]),
        // —— 顧曲 ——
        Q(/顧曲的琴盒夾層裡/, 'f1', null, [C([['p:g4box', 146, 164], ['guqu', 166, 154, 'L'], ['player', 124, 156, 'R']])], [
          [/顧曲的琴盒夾層裡/, [['item', 'guqu', 'paper', 3]]],
          [/三百年來，我只能彈前八疊/, [['face', 'guqu', 'R']], 'with'],
          [/我也永遠停在第八疊/, [['droop', 'guqu', 2.6]], 'with'],
          [/那這截斷弦，你還留著做什麼/, [['emote', 'player', '?', 1.6], ['face', 'guqu', 'player']], 'with'],
          [/不知道能在哪裡彈/, [['item', 'guqu', 'paper', 3]], 'with'],
        ]),
        Q(/顧曲閉著眼坐在大堂角落/, 'f1', 1140, [['put', 'guqu', ['seatR', 0]], ['face', 'guqu', 'L'], C([['player', 158, 154, 'R']]), ['loop', 'guqu', 'abacus'], ['call', () => { const o = ['sunpo', 'lubu'].filter((id) => G.companions[id]); return [...o.map((id, i) => ['put', id, i ? { x: 118, y: 154 } : { x: 100, y: 104 }]), ...(o.includes('sunpo') ? [['loop', 'sunpo', 'brew']] : [])]; }], ['guests', 4]], [
          [/少掌櫃，你聽|聲音從頭頂回來/, [['loop', 'guqu', null], ['call', () => (G.companions.lubu ? [S(['item', 'lubu', 'plate', 2], ['go', 'lubu', { x: 196, y: 158 }], ['quake', 0.3, 1], ['emote', 'lubu', '汗', 1.8])] : [])]], 'with'],
          [/合在一起，?倒不亂/, [['nod', 'guqu']], 'with'],
          [/你們還是坐下來一/, [['face', 'guqu', 'player']], 'with'],
          [/還可以接著往下彈/, [['emote', 'guqu', '♪', 2.4]], 'with'],
        ]),
        Q(/顧曲抱著琵琶坐在表演台上/, 'f1', 1110, [C([['guqu', 150, 146, 'R', 'sitOwn'], ['player', 110, 158, 'R'], ['shan', 88, 150, 'R'], ['lian', 208, 156, 'L'], ['qing', 226, 148, 'L']]), ['item', 'guqu', 'bundle', 1.6]], [
          [/瑤闕的樂官聽了/, [['face', 'guqu', 'player']], 'with'],
          [/《暮歸》第九疊在客棧裡響起/, [['loop', 'guqu', 'pipa'], ['emote', 'guqu', '♪', 3]]],
          [/沙啞的最高音落下/, [['time', 1190]]],
          [/不知道是誰先點起了一盞燈/, [S(['show', 'p:g4lamp', { x: 124, y: 168 }], ['show', 'p:g4lampb', { x: 188, y: 168 }], ['show', 'p:g4lampc', { x: 236, y: 164 }])]],
          [/原來黃昏過去之後，是這樣的/, [['loop', 'guqu', null], ['emote', 'guqu', '…', 2]], 'with'],
          [/可惜你沒有看到/, [['droop', 'guqu', 3]], 'with'],
          [/雲來客棧每晚打烊前都有一段琵琶/, [scene('front', [['o:路過的大叔', 116, 158, 'R'], ['o:提菜籃的大嬸', 204, 160, 'L']], [['emote', ['o:路過的大叔', 'o:提菜籃的大嬸'], '♪', 4]], 1130)], 'pre'],
        ], { alone: /不知道是誰先點起了一盞燈/ }),   // 點燈的時候大家才慢慢出現
        Q(/打了結的弦，撐不了多久/, 'f1', null, [C([['guqu', 162, 152, 'L'], ['player', 136, 154, 'R']])], [
          [/你一枚一枚數出去/, [['give', 'player', 'guqu', 'bundle'], S(W(1.4), ['emote', 'player', '…', 2])]],
          [/我沒有要私吞/, [['emote', 'guqu', '汗', 1.8]], 'with'],
          [/等我配得上它，?再換/, [['face', 'guqu', 'R']], 'with'],
        ]),
        Q(/雷閣舊主在天闕打了多久的雷/, 'f1', null, [C([['guqu', 162, 152, 'L'], ['player', 136, 154, 'R']])], [
          [/我倒不知道該彈什麼了/, [['droop', 'guqu', 2.6]], 'with'],
          [/我陪你坐著聽一會兒/, [['face', 'player', 'R'], S(W(0.8), ['nod', 'guqu'])], 'with'],
        ]),
        Q(/顧曲把打了結的舊弦換下，接上冰蠶絲/, 'f1', 1230, [C([['p:g4lamp', 124, 168], ['p:g4lampb', 188, 168], ['guqu', 156, 148, 'L', 'sitOwn'], ['player', 112, 156, 'R']]), ['guests', 6]], [
          [/顧曲把打了結的舊弦換下，接上冰蠶絲/, [S(['item', 'guqu', 'paper', 1.6], W(1), ['loop', 'guqu', 'pipa'], ['glow', 'p:g4lamp', '#ffe8a0', 1.4], ['glow', 'p:g4lampb', '#ffe8a0', 1.4], ['guests', '!', 1.6])]],
          [/是為這間客棧彈的/, [['emote', 'guqu', '♪', 2.6]], 'with'],
          [/就是我的知音了/, [['loop', 'guqu', null], ['stand', 'guqu'], ['bow', 'guqu'], ['guests', 'cheer']], 'with'],
        ]),
        // —— 慧明禪師 ——
        Q(/慧明禪師端著一盤素鱔絲/, 'f1', 1170, [['put', 'o:年輕小夫', ['seat', 0]], ['put', 'o:年輕小媳婦', ['seatR', 0]], C([['huiming', 116, 156, 'L'], ['player', 226, 158, 'L']]), ['item', 'huiming', 'plate', 6], ['guests', 3]], [
          [/慧明禪師端著一盤素鱔絲/, [S(go('huiming', 104, 142, 'L'), ['bow', 'huiming'], ['emote', 'o:年輕小夫', '汗', 1.8], go('huiming', 200, 152, 'R'))]],
          [/貧僧[七八]歲就進了寺門|貧僧八歲進的寺門/, [scene('f1', [['huiming', 270, 110, 'L'], ['player', 252, 126, 'R']], [kit('huiming', 'player')])], 'pre'],
          [/這一問就問了三十年/, [['droop', 'huiming', 2.6]], 'with'],
          [/算不算一種報應/, [['bow', 'huiming']], 'with'],
          [/禪師問了七桌，盤子都是空的/, [['nod', 'player']], 'with'],
        ]),
        Q(/慧明禪師把豆腐壓了一夜/, 'f1', 1200, [C([['huiming', 270, 78, 'R'], ['player', 256, 116, 'R']]), kit('huiming', 'player'), ['loop', 'huiming', 'stir']], [
          [/慧明禪師把豆腐壓了一夜/, [S(W(2.2), ['loop', 'huiming', null], ['item', 'huiming', 'plate', 5], go('huiming', 268, 100, 'L'))]],
          [/這是先父的拿手菜/, [['item', 'huiming', 'plate', 5]], 'with'],
          [/那是貧僧這輩子最後一口葷/, [['droop', 'huiming', 2.6]], 'with'],
          [/找到了嗎|這一盤呢，像不像|是那五個樵夫，找到了/, [['item', 'player', 'plate', 3]], 'with'],
          [/對的，?一道也沒有/, [['headshake', 'huiming']], 'with'],
          [/他把那盤素肉分給了全客棧的人/, [scene('f1', [['huiming', 150, 152, 'L'], ['player', 176, 158, 'L'], ['lian', 118, 156, 'R'], ['shan', 96, 150, 'R'], ['qing', 200, 152, 'L']], [S(['give', 'huiming', 'lian', 'plate'], ['item', 'shan', 'plate', 2.4], ['item', 'qing', 'plate', 2.4], ['item', 'player', 'plate', 2.4], ['loop', 'shan', 'gobble'], W(1.4), ['loop', 'shan', null], ['bow', 'huiming'])], 1290)], 'pre'],
        ]),
        Qa(/慧明禪師一個人出了門/, 'f1', 1290, [C([['huiming', 150, 158, 'L'], ['player', 196, 156, 'L']])], [
          [/慧明禪師一個人出了門/, [['out', 'huiming', { to: 'door' }]]],
          [/大門被人輕輕推開了/, [['time', 1430], ['emote', 'player', '!', 1.4]]],
          [/手裡捧著一只缺了口的粗碗/, [['in', 'huiming', { x: 150, y: 158 }, { from: 'door' }], ['item', 'huiming', 'bowl', 9]]],
          [/只挖出這一只碗/, [['item', 'huiming', 'bowl', 4]], 'with'],
          [/還說了一句話/, [['emote', 'huiming', '…', 2]], 'with'],
          [/「大的給你。」/, [['emote', 'huiming', '淚', 3]], 'with'],
          [/他把粗碗洗乾淨，放在灶房的架子上/, [scene('f1', [['huiming', 284, 158, 'R'], ['player', 252, 126, 'R']], [kit('huiming', 'player'), S(['item', 'huiming', 'bowl', 1.4], W(0.8), go('huiming', 274, 66, 'R'), ['show', 'p:g4bowl', { x: 288, y: 50 }], ['bow', 'huiming'])], 1200)], 'pre'],
          [/往後，?貧僧不問/, [['face', 'huiming', 'L']], 'with'],
        ]),
        // —— 血手廚魔 ——
        Q(/一位客人說菜太淡。血手廚魔提著鍋鏟走到桌邊/, 'f1', 1140, [['put', 'o:嫌菜淡的客人', ['seat', 0]], onT('o:嫌菜淡的客人', 'p:g4bowl'), C([['xueshou', 182, 156, 'L'], ['player', 226, 158, 'L']]), ['item', 'xueshou', 'pole', 4]], [
          [/一位客人說菜太淡/, [S(go('xueshou', 104, 146, 'L'), ['emote', 'o:嫌菜淡的客人', '!', 1.2], ['jump', 'o:嫌菜淡的客人'], ['go', 'o:嫌菜淡的客人', { x: 122, y: 58 }, { run: true }], ['jump', 'o:嫌菜淡的客人'], ['hide', 'o:嫌菜淡的客人'], ['show', 'p:g4shoe', { x: 112, y: 100 }])]],
          [/他吃滿意了再走/, [['emote', 'xueshou', '汗', 2], go('player', 140, 156, 'L'), S(W(0.4), ['face', 'xueshou', 'R'])], 'with'],
          [/本座忘了話該怎麼說/, [['droop', 'xueshou', 2.6]], 'with'],
          [/下次先把鍋鏟放下/, [['face', 'xueshou', 'player']], 'with'],
          [/本座記下了/, [['nod', 'xueshou']], 'with'],
          [/後半句也省了吧/, [['emote', 'player', '汗', 1.8]], 'with'],
        ]),
        Q(/血手廚魔熬了一鍋雞粥，雪白的/, 'f1', 1140, [['guests', 8], C([['xueshou', 246, 160, 'L'], ['player', 96, 156, 'R']]), ['item', 'xueshou', 'bowl', 8]], [
          [/血手廚魔熬了一鍋雞粥，雪白的/, [S(go('xueshou', 154, 154, 'L'), ['guests', '!', 1.6], W(0.6), ['guests', '汗', 2])]],
          [/本座的菜向來是紅的/, [['item', 'xueshou', 'bowl', 5]], 'with'],
          [/他記住了本座的手/, [['droop', 'xueshou', 2.6]], 'with'],
          [/我嚐嚐。……很好吃/, [S(near('player', 'xueshou', -20, 2, 'R'), ['give', 'xueshou', 'player', 'bowl'], ['item', 'player', 'bowl', 4])]],
          [/……燙？本座這就去/, [['emote', 'xueshou', '!', 1.4], ['face', 'xueshou', 'R']], 'with'],
          [/不用重做。吹一吹就好/, [['item', 'player', 'bowl', 4], ['face', 'xueshou', 'player']], 'with'],
          [/低頭看看那碗粥/, [['emote', 'xueshou', '…', 2.6]]],
        ]),
        Q(/說宗主三天沒有吃東西了/, 'front', 1200, [['put', 'cHy1', { x: 116, y: 158 }], ['put', 'cHy2', { x: 96, y: 162 }], ['face', 'cHy1', 'R'], ['face', 'cHy2', 'R'], C([['player', 152, 150, 'L']])], [
          [/本座做一桌，你們帶走/, [['in', 'xueshou', { x: 176, y: 150 }, { from: 'door', face: 'L' }]], 'with'],
          [/他做到半夜。十二道菜，?裝了三層食盒/, [scene('front', [['player', 184, 152, 'L'], ['xueshou', 160, 154, 'L'], ['p:g4tier', 138, 162]], [['put', 'cHy1', { x: 114, y: 158 }], ['put', 'cHy2', { x: 94, y: 162 }], ['face', 'cHy1', 'R'], ['face', 'cHy2', 'R']], 1430)], 'pre'],
          [/替本座帶一句話給宗主/, [S(['hide', 'p:g4tier'], ['give', 'xueshou', 'cHy1', 'bundle'], ['bow', 'cHy1'])], 'with'],
          [/他還杵在門口/, [['item', 'cHy1', 'bundle', 4], ['out', ['cHy1', 'cHy2'], { to: 'L', gap: 0.4 }], S(W(1.6), ['emote', 'xueshou', '…', 2.6])]],
          [/算不算威脅/, [['face', 'xueshou', 'player']], 'with'],
        ]),
      ];
    })(),
  ];
  Play140.S.unshift(...PLAY198);
})();

// ===== [v197seen] 前幾輪演過的劇情自動跳過（主線除外） =====
// 用途：作者 2026-12-23「已經播過的劇情（除了主線）就跳過」
//  ・播劇情的地方把台詞包一層 Seen197.s(台詞, 編號)。包過的才會記、才會跳；主線、閒聊、住客交談、踢館、祕境的隨機事件都沒有包，照常播
//    告白也不包：心意事件、告白的對話、成為家人或結拜那一段，每一輪都照常演（作者 2026-12-31）
//    （早上和打烊後的劇情在上面 v140play 的 dialogChain 包，MAIN 是主線的編號）
//  ・記的是每一句話的短碼（三個字），不是劇情編號：同一段劇情下一輪換了台詞，照樣會演；大部分的句子都看過（old）才跳過
//  ・跳過就是讓 Skip143 自己跑：對話框藏起來，每一句照樣跑完，東西、好感、夥伴加入都照給，跑完跳一則「演過的劇情跳過了」。
//    遇到要選的地方停下來讓玩家選，選完的那一段看過就接著跳，沒看過就照常演
//  ・支線的提示小劇情（story-09 的 Hint100）也一樣，只跳一行通知
//  ・存在 G.journal.seen197：a 前幾輪、b 這一輪（跟著經營手札走，後悔藥的回溯點不會多存一份）；fest 是節日在前幾輪演過哪幾種、fnow 是這一輪（story-11 的 Fest197）；
//    on 是從哪一天開始記。更新前就玩到一半的存檔，年底用 backfill 把這一輪演過的補記起來
//  ・設定視窗的「劇情：自動跳過／再演一次」（Set43.seen）從第二輪開始才看得到
const Seen197 = {
  MAIN: /^(sg_|sx_|sv_|sv52_|st_|fin_|saga_|last178(nov)?$|gx178$|sisui179$|spoon179$|ng_intro$)/,
  ok() { return typeof G !== 'undefined' && !!G && !(typeof Explore !== 'undefined' && Explore.headless); },
  cyc() { return Cycle.n ? Cycle.n() : G.cycle || 1; },
  shown() { return Seen197.ok() && Game.phase !== 'title' && Seen197.cyc() >= 2; },
  st() {
    const J = G.journal || (G.journal = { days: {} });
    if (!J.seen197 || typeof J.seen197 !== 'object') J.seen197 = { a: '', b: '', k: [], fest: Seen197.fest0(G), on: G.day ?? 0 };
    return J.seen197;
  },
  // 更新前就玩到第二輪以後的存檔：元宵從 v149 就有劇情，當作第一種演過了
  fest0(g) { return (g.cycle || 1) >= 2 ? { tangyuan: [0] } : {}; },
  // 標記這段台詞是可以跳過的劇情（key 是 null 就不標）
  s(lines, key) { if (Array.isArray(lines) && key) lines.seen197 = key; return lines; },

  // ---------- 記哪些句子看過 ----------
  hash(t) {
    const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 15;
    return B[h & 63] + B[(h >>> 6) & 63] + B[(h >>> 12) & 63];
  },
  // 一段台詞裡要比對的句子：得到什麼、好感加多少這種通知不算，太短的（「好。」）也不算；數字每次可能不一樣，拿掉再比
  keys(lines) {
    const out = [];
    for (const l of lines || []) {
      if (!Array.isArray(l) || typeof l[1] !== 'string') continue;
      if (l[0] === 'narr' && Fit190.NOTE.test(l[1])) continue;
      const t = l[1].replace(/<[^>]+>|[\d\s]+/g, '');
      if (t.length > 3) out.push(Seen197.hash(t));
    }
    return out;
  },
  _c: {},
  set(w) {
    const s = Seen197.st()[w] || '', c = Seen197._c[w];
    if (c && c.s === s) return c.set;
    const set = new Set();
    for (let i = 0; i + 3 <= s.length; i += 3) set.add(s.substr(i, 3));
    Seen197._c[w] = { s, set };
    return set;
  },
  note(lines) {
    if (!Seen197.ok()) return;
    const S = Seen197.st(), A = Seen197.set('a'), B = Seen197.set('b'), add = [];
    for (const h of Seen197.keys(lines)) if (!A.has(h) && !B.has(h)) { B.add(h); add.push(h); }
    if (add.length) { S.b += add.join(''); Seen197._c.b = { s: S.b, set: B }; }
  },
  // 前幾輪演過了嗎：沒看過的句子最多一句，長的劇情最多一成半
  old(lines, key) {
    const H = Seen197.keys(lines); if (!H.length) return false;
    if (key && (Seen197.st().k || []).includes(key)) return true;
    const A = Seen197.set('a'), miss = H.filter((h) => !A.has(h)).length;
    return miss <= (H.length < 3 ? 0 : Math.max(1, Math.floor(H.length * 0.15)));
  },
  skip(lines, key) { return Seen197.shown() && Set43.seen !== false && Seen197.old(lines, key); },
  // 早上的這一段等一下會自動跳過嗎（main.js 的 beginDay 用來決定畫面要不要放大）
  hide(ev) { try { return !!(ev && ev.id && !Seen197.MAIN.test(ev.id) && Seen197.skip(ev.lines, 'd:' + ev.id)); } catch (e) { Dbg.err(e, 'v197seen'); return false; } },
  // 支線的提示：好幾種說法裡有一種看過就算看過
  hint(q, V) { try { return !!(q && q.kind === 'side' && (V || []).some((L) => Seen197.skip(L))); } catch (e) { Dbg.err(e, 'v197seen'); return false; } },
  hintNote(q) { UI.toast(`「${Hint100.txt(q.name)}」有新的提示`, 'good'); },

  // ---------- 更新前就玩到一半的存檔：把這一輪演過的補記起來 ----------
  backfill() {
    const S = Seen197.st(); if (!(S.on > 1)) return;
    const put = (L) => { if (Array.isArray(L)) Seen197.note(L); }, safe = (f) => { try { f(); } catch (e) { Dbg.err(e, 'v197seen'); } };
    const K = new Set(S.k || []);
    safe(() => { for (const e of Talk42.list()) put(e.l); });
    // 早上的劇情：過了期限的可能是沒演到就過去，不補
    safe(() => { const seen = Story.st().seen; for (const d of STORY_DAYS) if (seen[d.id] && d.until == null && !Seen197.MAIN.test(d.id)) K.add('d:' + d.id); });
    for (const id in G.companions) {
      const n = G.companions[id].bonds || 0;
      safe(() => { (BOND_EVENTS[id] || []).slice(0, n).forEach((ev) => ev && put(ev.lines)); if (n >= 4) K.add('heart:' + id); });
      safe(() => { const q = MATE_QUESTS[id]; if (q) q.steps.slice(0, MateQuest.n(id)).forEach((s) => put(typeof s.lines === 'function' ? null : s.lines)); });
    }
    safe(() => { for (const k in ENSEMBLES) if (!ENSEMBLES[k].main) ENSEMBLES[k].steps.slice(0, Ens.n(k)).forEach((s) => put(s.lines)); });
    S.k = [...K];
  },
};
if (typeof window !== 'undefined') window.Seen197 = Seen197;
// 帶到下一輪：這一輪的併進前幾輪
Cycle.onRecord((r) => {
  Seen197.backfill();
  const S = Seen197.st();
  r.carry.seen197 = { a: (S.a || '') + (S.b || ''), k: S.k || [], fest: Fest197.merge(S) };
});
Cycle.onApply((g, rec) => {
  const c = rec && rec.carry && rec.carry.seen197;
  const J = g.journal || (g.journal = { days: {} });
  J.seen197 = { a: (c && c.a) || '', b: '', k: (c && c.k) || [], fest: (c && c.fest) || Seen197.fest0(g), on: 0 };
});
if (typeof window !== 'undefined') Boot.onLoad(() => setTimeout(() => {
  // 等 v140play（500 毫秒後才裝）裝好，掛在它外面：要跳過的話，連走位都不演
  const d0 = Layers.below('UI.dialog', 'v197seen', UI);
  Layers.add('UI.dialog', 'v197seen', function (lines) {
    const key = Array.isArray(lines) ? lines.seen197 : null;
    let old = false;
    try {
      if (Seen197.ok()) {
        Seen197.st();
        if (key) { old = Seen197.skip(lines, key); Seen197.note(lines); }
        if (old) { if (!Skip143.on) Skip143.start(true); }
        else if (Skip143.on && Skip143.auto) Skip143.stop();   // 沒看過的：停下來，照常演
      }
    } catch (e) { Dbg.err(e, 'v197seen'); }
    const out = d0.apply(this, arguments);
    if (UI.dlg && key) { UI.dlg.key197 = key; UI.dlg.old197 = old; }
    return out;
  }, UI);
  // 選完以後接出來的那一段：看過就接著跳，沒看過就照常演
  UI.onAct('dlgChoice', function (a, ds, el, next) {
    const d = UI.dlg, n = d ? d.lines.length : 0, i = d ? d.i : 0, r = next();
    try {
      if (d && d.key197 && Seen197.ok()) {
        const more = d.lines.slice(i + 1, i + 1 + d.lines.length - n), old = d.old197 && (!more.length || Seen197.skip(more, null));
        Seen197.note(more);
        if (UI.dlg === d) { d.old197 = old; if (old) Skip143.start(true); }
      }
    } catch (e) { Dbg.err(e, 'v197seen'); }
    return r;
  }, 'v197seen');
}, 520));
