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
