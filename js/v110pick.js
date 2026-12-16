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
    const rn0 = Explore.render;
    Explore.render = function () {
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
    };
  };
  const wrapDraw = () => {
    const dr0 = Explore.draw;
    Explore.draw = function (g) {
      const out = dr0.apply(this, arguments);
      try { if (g) Pick110.mark(g); } catch (e) { }
      return out;
    };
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
