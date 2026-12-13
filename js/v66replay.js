// ============================================================
//  v66：頭目戰的紀錄與重播
//  ・每次打倒頭目，記下這一場的隊伍：誰上場、等級、兵器／防具／飾品、技能（這一場用了幾次）、
//    每個人打了多少傷害、擊倒／會心／回復／承受／閃避、戰法、回合、用藥
//    → localStorage「yunlai_bossrec_v1」，每隻頭目只留最近一次（key 是 yunlai_ 開頭，會跟著雲端存檔走）
//  ・重播要用的資料放在這台裝置的 IndexedDB（yunlai_replay66）：開打那一刻的存檔（壓縮過的 G）、
//    出發隊伍的狀態、亂數種子、每一拍的亂數狀態、每次出手後的生命，和中途換戰法、用藥的時間點
//  ・圖鑑裡點頭目：下面多一塊「最近一次擊敗」；按「播放這場戰鬥」就換上當時的存檔，
//    用同一套戰鬥程式重打一次。重播時不寫任何存檔；打完或按「結束重播」就換回原本的存檔
//  ・亂數：只有戰鬥邏輯（出手、敵人行動、回合）用種子亂數；畫面、音效、台詞照舊用一般亂數，
//    所以音效開關、快轉與否不影響結果。萬一還是對不上，每一拍把亂數、每次出手後把生命拉回紀錄的值
//  ・只在備料或夜裡（還沒出門）的時候能看
//  ・重播時不檢查成就，也不跳成就通知（存檔被擋住，成就記不下來）
//  ・重播時也不跳「怪物圖鑑裡有寶箱可以打開了」（打倒小兵時圖鑑數量會再跨過一次門檻）
//  （載入順序：放在最後；load 之後 400ms 才包，包在所有模組外層）
// ============================================================

// 種子亂數（mulberry32）
const RNG66 = {
  s: 0,
  next() {
    let t = (RNG66.s = (RNG66.s + 0x6D2B79F5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  },
};

// 重播資料：IndexedDB；打不開時只留在記憶體（重新整理就沒了）
const IDB66 = {
  NAME: 'yunlai_replay66', STORE: 'rp',
  mem: {},
  open() {
    if (IDB66.p) return IDB66.p;
    IDB66.p = new Promise((ok) => {
      try {
        if (typeof indexedDB === 'undefined') return ok(null);
        const q = indexedDB.open(IDB66.NAME, 1);
        q.onupgradeneeded = () => { try { q.result.createObjectStore(IDB66.STORE); } catch (e) { } };
        q.onsuccess = () => ok(q.result);
        q.onerror = () => ok(null);
        q.onblocked = () => ok(null);
      } catch (e) { ok(null); }
    });
    return IDB66.p;
  },
  async put(k, v) {
    IDB66.mem[k] = v;
    const db = await IDB66.open();
    if (!db) return false;
    return new Promise((ok) => {
      try {
        const tx = db.transaction(IDB66.STORE, 'readwrite');
        tx.objectStore(IDB66.STORE).put(v, k);
        tx.oncomplete = () => ok(true);
        tx.onerror = tx.onabort = () => ok(false);
      } catch (e) { ok(false); }
    });
  },
  async get(k) {
    if (IDB66.mem[k]) return IDB66.mem[k];
    const db = await IDB66.open();
    if (!db) return null;
    return new Promise((ok) => {
      try {
        const q = db.transaction(IDB66.STORE, 'readonly').objectStore(IDB66.STORE).get(k);
        q.onsuccess = () => ok(q.result || null);
        q.onerror = () => ok(null);
      } catch (e) { ok(null); }
    });
  },
};

const RP66 = {
  KEY: 'yunlai_bossrec_v1',
  mode: null,          // 'rec' 錄製中｜'play' 重播中｜'done' 重播打完、還沒換回存檔
  lg: 0, vis: 0,       // 正在跑戰鬥邏輯／畫面音效的層數
  n: 0, ti: 0, fi: 0, ii: 0,
  cur: null,           // 錄製中的這一場
  P: null,             // 重播中的那一場
  sum: null,           // 重播中那一場的隊伍紀錄
  real: null,          // 重播前的 { G, phase }
  lock: false,         // 重播中：不寫存檔
  applying: false,     // 正在照紀錄換戰法、用藥
  useD: 0,
  stat: { drift: 0, fix: 0 },
  native: Math.random,
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t); },
  on() { return RP66.mode === 'rec' || RP66.mode === 'play'; },
  r1(x) { return Math.round((+x || 0) * 10) / 10; },
  specId(s) { return typeof s === 'string' ? s : Array.isArray(s) ? s[0] : s && s.id; },
  specObj(s) {
    if (typeof s === 'string') return { id: s };
    if (Array.isArray(s)) return { id: s[0], L: s[1] };
    try { return JSON.parse(JSON.stringify(s)); } catch (e) { return { id: s.id, L: s.L }; }
  },
  optsObj(o) {
    const out = {};
    for (const k in (o || {})) {
      if (k === 'loot' || k === 'after') continue;
      const v = o[k];
      if (v == null || typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') out[k] = v;
    }
    return out;
  },

  // ---------- 隊伍紀錄（localStorage） ----------
  all() { let o = null; try { o = JSON.parse(localStorage.getItem(RP66.KEY) || 'null'); } catch (e) { o = null; } return o && typeof o === 'object' ? o : {}; },
  get(id) { const o = RP66.all()[id]; return o && o.party ? o : null; },
  save(id, s) { const o = RP66.all(); o[id] = s; try { localStorage.setItem(RP66.KEY, JSON.stringify(o)); } catch (e) { } },

  // ---------- 隊伍狀態的複本 ----------
  runJSON(r) {
    const seen = new WeakSet(), skip = { area: 1, battle: 1, encounter: 1, log: 1, pendingFight: 1, arr52: 1 };
    return JSON.stringify(r, function (k, v) {
      if (this === r && skip[k]) return undefined;
      if (typeof v === 'function') return undefined;
      if (v && typeof v === 'object') {
        if (typeof Node !== 'undefined' && v instanceof Node) return undefined;
        if (seen.has(v)) return undefined;
        seen.add(v);
      }
      return v;
    });
  },
  mkRun(s) {
    let r; try { r = JSON.parse(s); } catch (e) { return null; }
    const area = r && typeof DUNGEONS !== 'undefined' ? DUNGEONS[r.areaId] : null;
    if (!area || !area.floors || !area.floors[r.fi]) return null;
    Object.assign(r, { area, battle: null, encounter: null, pendingFight: null, over: false, fast: false, log: [], arr52: null, rp66: true });
    if (r.hp && typeof HP42 !== 'undefined') {   // v42c：綜合體力是算出來的值
      delete r.pool; delete r.pool0;
      Object.defineProperty(r, 'pool', { configurable: true, enumerable: true, get() { return HP42.sum(r); }, set(v) { HP42.set(r, v); } });
      Object.defineProperty(r, 'pool0', { configurable: true, enumerable: true, get() { return HP42.sumMax(r); }, set() { } });
    }
    return r;
  },

  // ---------- 錄製 ----------
  isBossFight(spec, r) {
    const id = RP66.specId(spec), d = id && typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null;
    return !!(d && d.boss && !d.arena && r && !r.arena && !r.rp66 && !Explore.headless && typeof document !== 'undefined');
  },
  begin(r, spec, opts) {
    let gz;
    try { const g = Object.assign({}, G); delete g.journal; gz = Pack.zip(JSON.stringify(g)); } catch (e) { return; }
    const seed = (RP66.native.call(Math) * 4294967296) | 0;
    RP66.cur = {
      v: 1, id: RP66.specId(spec), seed, gz, run: RP66.runJSON(r), spec: RP66.specObj(spec), opts: RP66.optsObj(opts),
      T: [], F: [], I: [], tac0: G.tactic || 'balanced', used: {}, t0: Date.now(), r,
    };
    RP66.mode = 'rec';
    RP66.reset(seed);
  },
  reset(seed) { RP66.n = RP66.ti = RP66.fi = RP66.ii = 0; RNG66.s = seed | 0; RP66.stat = { drift: 0, fix: 0 }; },
  drop() { RP66.cur = null; if (RP66.mode === 'rec') RP66.mode = null; },
  used(id, name) { const u = RP66.cur.used[id] || (RP66.cur.used[id] = {}); u[name] = (u[name] || 0) + 1; },
  input(op, v) { if (RP66.mode === 'rec' && RP66.cur) RP66.cur.I.push({ k: RP66.n, op, v }); },
  // 打贏了：存隊伍紀錄與重播資料
  finish() {
    const C = RP66.cur, r = Explore.run, b = r && r.battle;
    RP66.mode = null; RP66.cur = null;
    if (!C || !b || r !== C.r || b.id !== C.id) return;
    try {
      const s = b.st42 || {};
      const N = (o, id) => Math.round((o || {})[id] || 0);
      const rid = Date.now().toString(36) + RP66.native.call(Math).toString(36).slice(2, 7);
      const f = r.area.floors[r.fi];
      const party = r.party.map((id) => {
        const c = G.companions[id] || {};
        let sk = [];
        try { sk = Skills.list(id).filter((x) => x && (id === 'player' || Skills.ok(id, x))).map((x) => [x.name, typeof Soul !== 'undefined' && Soul.lv ? Soul.lv(id, x.name) : 1]); } catch (e) { sk = []; }
        return {
          id, name: State.name(id), lv: State.lv(id), w: c.weapon || null, a: c.arm || null, t: c.acc || null, sk, used: C.used[id] || {},
          dealt: N(s.dealt, id), kills: N(s.kills, id), crit: N(s.crit, id), heal: N(s.heal, id), hitOn: N(s.hitOn, id), dodge: N(s.dodge, id),
          hp: r.hp ? Math.max(0, Math.round(r.hp[id] || 0)) : null, hpMax: r.hpMax ? Math.round(r.hpMax[id] || 0) : null, down: !!(r.down && r.down[id]),
        };
      });
      RP66.save(b.id, {
        v: 1, rid, id: b.id, t: Date.now(), cycle: G.cycle || 1, day: G.day, date: State.dateStr(G.day), area: r.area.name, floor: f ? f.name : '', fi: r.fi,
        L: b.L, adds: (b.adds || []).map((a) => a.name), rounds: b.round || 1, potions: s.potions || 0, tac0: C.tac0, tac: G.tactic || 'balanced',
        secs: Math.round((Date.now() - C.t0) / 1000), party,
      });
      IDB66.put(b.id, { v: 1, rid, id: b.id, seed: C.seed, gz: C.gz, run: C.run, spec: C.spec, opts: C.opts, T: C.T, F: C.F, I: C.I, tac0: C.tac0 });
    } catch (e) { console.error(e); }
  },

  // ---------- 每一拍：亂數狀態 ----------
  check() {
    if (RP66.mode === 'rec') RP66.cur.T.push(RNG66.s);
    else if (RP66.mode === 'play') {
      const v = RP66.P.T[RP66.ti];
      if (v != null) { if (v !== RNG66.s) RP66.stat.drift++; RNG66.s = v; }
    }
    RP66.ti++;
  },
  // ---------- 每次出手後：雙方的生命 ----------
  fp() {
    const r = Explore.run, b = r && r.battle;
    if (!b) return 0;
    const f = RP66.r1;
    return [
      [f(b.hp), b.stun ? 1 : 0, b.charging ? 1 : 0],
      (b.adds || []).map((a) => [f(a.hp), a.fled ? 1 : 0, a.stun ? 1 : 0]),
      r.party.map((id) => [f(r.hp ? r.hp[id] : 0), r.down && r.down[id] ? 1 : 0, f(r.qi ? r.qi[id] : 0)]),
      f(r.pool),
    ];
  },
  fix(w) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !w) return;
    const [B, A, M, pool] = w;
    b.hp = B[0]; b.stun = !!B[1]; b.charging = !!B[2];
    (b.adds || []).forEach((a, i) => { const x = A[i]; if (!x) return; a.hp = x[0]; a.fled = !!x[1]; a.stun = !!x[2]; });
    r.party.forEach((id, i) => {
      const x = M[i]; if (!x) return;
      if (r.hp) { r.hp[id] = x[0]; if (r.down) { if (x[1]) r.down[id] = true; else delete r.down[id]; } }
      if (r.qi) r.qi[id] = x[2];
    });
    if (!r.hp) r.pool = pool;
  },
  after() {
    if (RP66.mode === 'rec') RP66.cur.F.push(RP66.fp());
    else if (RP66.mode === 'play') {
      const w = RP66.P.F[RP66.fi];
      if (w) { const h = RP66.fp(); if (h && JSON.stringify(h) !== JSON.stringify(w)) { RP66.stat.fix++; RP66.fix(w); } }
    }
    RP66.fi++;
  },
  // ---------- 中途換戰法、用藥 ----------
  feed() {
    const I = RP66.P.I || [];
    while (RP66.ii < I.length && I[RP66.ii].k <= RP66.n) RP66.apply(I[RP66.ii++]);
  },
  apply(x) {
    RP66.applying = true;
    try {
      if (x.op === 'tactic') Explore.act('tactic', { v: x.v });
      else if (x.op === 'bag' && typeof Bag39 !== 'undefined') Bag39.use(x.v);
      else if (x.op === 'brew' && typeof Brew !== 'undefined') Brew.use(x.v);
    } catch (e) { console.error(e); } finally { RP66.applying = false; }
  },
  // 戰鬥邏輯的一段（ck：這裡是一拍的開頭）
  call(f0, self, args, ck) {
    if (RP66.on()) {
      if (RP66.mode === 'play') RP66.feed();
      RP66.n++;
      if (ck) RP66.check();
    }
    RP66.lg++;
    try { return f0.apply(self, args); } finally { RP66.lg--; }
  },

  // ---------- 重播 ----------
  canNow() {
    if (typeof Game === 'undefined' || !G || RP66.mode || RP66.real) return false;
    if (!(Game.phase === 'prep' || Game.phase === 'night')) return false;
    if (typeof Explore !== 'undefined' && Explore.run) return false;
    const dl = document.getElementById('dialog');
    return !(dl && dl.classList.contains('show'));
  },
  async play(id) {
    const sum = RP66.get(id);
    if (!sum || RP66.mode || RP66.real) return;
    if (!RP66.canNow()) { UI.toast('現在不能看重播。等備料的時候，或夜裡還沒出門的時候再來。', 'bad'); return; }
    const pk = await IDB66.get(id);
    if (!pk || pk.rid !== sum.rid) { UI.toast('這台裝置上沒有這一場的重播', 'bad'); return; }
    if (!RP66.canNow()) return;
    let g = null;
    try { g = JSON.parse(Pack.unzip(pk.gz)); } catch (e) { g = null; }
    if (!g || !g.companions) { UI.toast('這一場的重播壞掉了，沒辦法播放', 'bad'); return; }
    g.journal = { days: {} };
    g.exSpeed = G.exSpeed;   // 節奏照現在的設定
    UI.closeModal();
    RP66.real = { G, phase: Game.phase };
    RP66.lock = true;
    G = g;   // eslint-disable-line no-global-assign
    RP66.syncG();
    const r = RP66.mkRun(pk.run);
    if (!r || !pk.spec || !ENEMIES[pk.spec.id]) { RP66.restore(); UI.toast('這一場的重播放不了，地圖或頭目對不上', 'bad'); return; }
    RP66.P = pk; RP66.sum = sum; RP66.mode = 'play';
    RP66.reset(pk.seed);
    RP66.clearFx();
    Explore.run = r;
    Game.phase = 'explore';
    document.body.classList.add('rp66');
    RP66.bar(sum);
    Explore.log(`—— 重播：第 ${sum.cycle} 輪・${sum.date} ——`, 'floor');
    try { Explore.render(); } catch (e) { console.error(e); }
    try { Explore.startBattle(pk.spec, Object.assign({}, pk.opts)); }
    catch (e) { console.error(e); RP66.stop(false); UI.toast('重播途中出了錯，先停下來', 'bad'); }
  },
  syncG() {
    try { if (typeof Gender !== 'undefined' && Gender.apply) Gender.apply(G); } catch (e) { }
    try { if (typeof Heaven !== 'undefined' && Heaven.sync) Heaven.sync(); } catch (e) { }
  },
  restore() {
    const R = RP66.real; RP66.real = null;
    if (R) { G = R.G; Game.phase = R.phase; }   // eslint-disable-line no-global-assign
    RP66.syncG();
    RP66.lock = false;
  },
  clearFx() {
    const E = Explore;
    E.floaters = []; E.parts = []; E.anim = {}; E.speechQ = [];
    E.shake = 0; E.hitStop = 0; E.slowmo = 0; E.flashT = 0; E.fade = 1; E.lastFoes = null; E.castSeq = 0;
    if (Array.isArray(E.sparks)) E.sparks = [];
    if (Array.isArray(E.sfx)) E.sfx = [];
  },
  // 重播打完（won：照紀錄打贏了；false／null：對不上，提早停下）
  endPlay(won) {
    const r = Explore.run, b = r && r.battle;
    RP66.mode = 'done';
    if (r && b) {
      r.battle = null;
      Explore.lastFoes = b;
      if (won) {
        Explore.liveAdds(b).forEach((a) => { a.fled = true; });
        Explore.anim.enemyDie = 0.6;
        Explore.anim.dying = { id: b.id, elite: b.elite };
        try { Explore.emit('ko', { boss: b.boss }); Explore.emit('win', { boss: b.boss }); } catch (e) { }
        try { Explore.mon(b.id, 'die'); } catch (e) { }
        try { if (typeof Win55 !== 'undefined' && Win55.koCard) Win55.koCard(b); } catch (e) { }
        const t = `擊退了${b.name}！`;
        Explore.log(t, 'good');
        const fl = document.querySelector('#feed .feed-log');
        if (fl) { fl.insertAdjacentHTML('beforeend', `<div class="exl good">${RP66.esc(t)}</div>`); const fd = document.getElementById('feed'); if (fd) fd.scrollTop = fd.scrollHeight; }
      }
    }
    clearTimeout(RP66.endT);
    RP66.endT = setTimeout(() => RP66.endCard(won, b), won ? 1600 : 500);
  },
  endCard(won, b) {
    if (!RP66.real) return;
    const S = RP66.sum || {}, id = S.id;
    const nm = b ? b.name : ((ENEMIES[id] || {}).name || '');
    const msg = won ? `打到第 ${b ? b.round : S.rounds} 回合，擊退了${nm}。` : '這一場沒辦法照原樣重演，重播就停在這裡。';
    UI.modal(`<h2>重播結束</h2><p>${RP66.esc(msg)}</p>`, [
      { text: '再看一次', fn: () => { RP66.stop(false); RP66.play(id); } },
      { text: '回到圖鑑', cls: 'primary', fn: () => RP66.stop(true) },
    ], { noClose: true, cls: 'rp66-end' });
  },
  stop(reopen = true) {
    if (!RP66.real) return;
    const id = RP66.P && RP66.P.id;
    const r = Explore.run;
    if (r) { r.over = true; r.battle = null; }
    Explore.run = null;
    RP66.mode = null; RP66.P = null; RP66.sum = null;
    clearTimeout(RP66.endT);
    RP66.clearFx();
    if (UI.dlg) { UI.dlg = null; const dl = document.getElementById('dialog'); if (dl) { dl.classList.remove('show'); dl.innerHTML = ''; } }
    UI.closeModal();
    RP66.restore();
    document.body.classList.remove('rp66');
    const bar = document.getElementById('rp66bar'); if (bar) bar.remove();
    try { UI.refreshView(); } catch (e) { console.error(e); }
    try { if (Game.phase === 'prep' && UI.renderFeedPrep) UI.renderFeedPrep(); } catch (e) { }
    if (reopen && id && typeof Bestiary !== 'undefined') Bestiary.open(id);
  },
  // 頂端列換成重播的標題
  bar(S) {
    let el = document.getElementById('rp66bar');
    if (!el) {
      el = document.createElement('div'); el.id = 'rp66bar';
      const top = document.getElementById('topbar');
      if (top && top.parentNode) top.parentNode.insertBefore(el, top); else document.body.prepend(el);
    }
    const nm = (ENEMIES[S.id] || {}).name || '';
    el.innerHTML = `<span class="rp66-tag">重播</span><span class="rp66-t"><b>${RP66.esc(nm)}</b><small>第 ${S.cycle} 輪・${RP66.esc(S.date)}・${RP66.esc(S.area)}${S.floor ? ' ' + RP66.esc(S.floor) : ''}</small></span><button class="btn sm" data-act="rp66stop">結束重播</button>`;
  },

  // ---------- 圖鑑 ----------
  html(id) {
    const S = RP66.get(id);
    if (!S) return '';
    const esc = RP66.esc;
    const total = S.party.reduce((a, m) => a + (m.dealt || 0), 0);
    const max = Math.max(1, ...S.party.map((m) => m.dealt || 0));
    const TN = (k) => (typeof TACTICS !== 'undefined' && TACTICS[k] ? TACTICS[k].name : k);
    const gearIc = (key, tip) => `<span class="rp66-gi" title="${esc(tip)}">${typeof ItemIcon !== 'undefined' && ItemIcon.img ? ItemIcon.img(key, 20, '') : esc(tip)}</span>`;
    const rows = S.party.map((m) => {
      const nm = G && G.companions && G.companions[m.id] ? State.name(m.id) : m.name;
      const pic = typeof portraitURL === 'function' && typeof LOOKS !== 'undefined' && LOOKS[m.id] ? `<img class="pt small" src="${portraitURL(LOOKS[m.id], 2)}" alt="">` : '';
      const gear = [['w', m.w, typeof WEAPONS !== 'undefined' ? WEAPONS : null, '兵器'], ['a', m.a, typeof ARMORS !== 'undefined' ? ARMORS : null, '防具'], ['t', m.t, typeof TRINKETS !== 'undefined' ? TRINKETS : null, '飾品']]
        .filter(([, k, T]) => k && T && T[k]).map(([p, k, T, label]) => gearIc(p + ':' + k, `${label}「${T[k].name}」`)).join('');
      const sk = (m.sk || []).map(([n0, lv]) => {
        const n = (typeof RENAME65 !== 'undefined' && RENAME65[m.id] && RENAME65[m.id][n0]) || n0;   // 舊紀錄裡改過名的招式
        const s = typeof SKI47 !== 'undefined' && SKI47.find ? SKI47.find(m.id, n) : null;
        const u = (m.used || {})[n0] || (m.used || {})[n] || 0;
        const ic = s ? SKI47.img(s, m.id, 22) : '';
        return `<span class="rp66-sk ${u ? 'used' : ''}" title="${esc(n)}${lv > 1 ? `（Lv ${lv}）` : ''}${u ? `，這一場用了 ${u} 次` : '，這一場沒用到'}">${ic || `<em>${esc(n)}</em>`}${u ? `<i>×${u}</i>` : ''}</span>`;
      }).join('');
      const d = m.dealt || 0, share = total ? Math.round(d / total * 100) : 0;
      const chips = [['擊倒', m.kills, 'kills'], ['會心', m.crit, 'crit'], ['回復', m.heal, 'heal'], ['承受', m.hitOn, 'hitOn'], ['閃避', m.dodge, 'dodge']]
        .filter((x) => x[1] > 0).map(([k, v, ic]) => `<span>${typeof Sum55 !== 'undefined' && Sum55.img ? Sum55.img(ic) : ''}${k} <b>${v}</b></span>`).join('');
      const hp = m.down ? '<span class="rp66-down">倒下</span>' : m.hp != null && m.hpMax ? `<span class="rp66-hp">生命 ${m.hp}/${m.hpMax}</span>` : '';
      return `<div class="bt42-m rp66-m">${pic}<div class="bt42-mb">
        <div class="bt42-l1"><b>${esc(nm)}<small class="rp66-lv">Lv ${m.lv}</small></b><span class="bt42-dmg">傷害 <b>${d}</b>${total ? `<small>${share}%</small>` : ''}</span></div>
        <div class="bt42-bar"><i style="width:${(d / max * 100).toFixed(1)}%"></i></div>
        <div class="rp66-kit">${gear ? `<span class="rp66-gear">${gear}</span>` : ''}<span class="rp66-sks">${sk}</span>${hp}</div>
        ${chips ? `<div class="bt42-chips">${chips}</div>` : ''}</div></div>`;
    }).join('');
    const tac = S.tac0 && S.tac && S.tac0 !== S.tac ? `戰法「${TN(S.tac0)}」，中途換成「${TN(S.tac)}」` : `戰法「${TN(S.tac || S.tac0)}」`;
    const foot = [tac, `打了 ${S.rounds} 回合`, S.potions ? `用了 ${S.potions} 次藥` : '沒有用藥'].join('・');
    const where = `第 ${S.cycle} 輪・${esc(S.date)}・${esc(S.area)}${S.floor ? ` ${esc(S.floor)}` : ''}`;
    const can = RP66.canNow();
    return `<div class="rp66" data-rp66="${esc(id)}">
      <div class="rp66-h"><b>最近一次擊敗</b><small>${where}</small></div>
      <div class="rp66-sub">頭目 Lv ${S.L}${S.adds && S.adds.length ? `，身邊帶著${esc(S.adds.join('、'))}` : ''}</div>
      <div class="bt42-ms rp66-ms">${rows}</div>
      <div class="rp66-foot">${foot}</div>
      <div class="rp66-btns"><button class="btn primary rp66-play" data-act="rp66play" data-id="${esc(id)}" ${can ? '' : 'disabled'}>▶ 播放這場戰鬥</button><small class="rp66-note">${can ? '' : '營業、外出的時候不能看重播。'}</small></div>
    </div>`;
  },
  // 這台裝置有沒有這一場的重播
  probe(id) {
    const el = document.querySelector(`.rp66[data-rp66="${id}"]`);
    const S = RP66.get(id);
    if (!el || !S) return;
    IDB66.get(id).then((pk) => {
      if (pk && pk.rid === S.rid) return;
      const btn = el.querySelector('.rp66-play'), note = el.querySelector('.rp66-note');
      if (btn) btn.disabled = true;
      if (note) note.textContent = '這台裝置上沒有這一場的重播。';
    });
  },
  sticky() {
    const w = document.getElementById('bx-detail-wrap');
    if (w) w.classList.toggle('rp66-static', !!w.querySelector('.rp66'));
  },
};

// 戰鬥邏輯裡用種子亂數，其他地方照舊
Math.random = function () {
  return (RP66.mode === 'rec' || RP66.mode === 'play') && RP66.lg > 0 && RP66.vis === 0 ? RNG66.next() : RP66.native.call(Math);
};

// 重播時不寫存檔
(function () {
  const S = typeof Storage !== 'undefined' && Storage.prototype;
  if (!S) return;
  const si0 = S.setItem, ri0 = S.removeItem;
  S.setItem = function (k) { if (RP66.lock && /^yunlai/.test(String(k))) return; return si0.apply(this, arguments); };
  S.removeItem = function (k) { if (RP66.lock && /^yunlai/.test(String(k))) return; return ri0.apply(this, arguments); };
})();

// ============================================================
//  掛上去（等其他模組都包好了再包，才會在最外層）
// ============================================================
RP66.install = function () {
  if (RP66.installed || typeof Explore === 'undefined') return;
  RP66.installed = true;
  const E = Explore;
  const wrap = (obj, k, mk) => { const f0 = obj && obj[k]; if (typeof f0 === 'function') obj[k] = mk(f0); };
  const visWrap = (f) => {
    if (typeof f !== 'function' || f._v66) return f;
    const w = function () { RP66.vis++; try { return f.apply(this, arguments); } finally { RP66.vis--; } };
    for (const k of Object.keys(f)) { try { w[k] = f[k]; } catch (e) { } }
    w._v66 = true;
    return w;
  };

  // —— 畫面、音效：一律用一般亂數 ——
  // （say／dialog 不包：沒有台詞時會當場呼叫後續，後續可能是戰鬥邏輯）
  for (const k of ['windup', 'impact', 'render', 'cast', 'callout', 'float', 'floatEnemy', 'burst', 'hitSpark', 'wardFlash', 'passiveAuras', 'wallFloat', 'mon', 'spawnFx']) {
    if (typeof E[k] === 'function') E[k] = visWrap(E[k]);
  }
  if (typeof E.emit === 'function') { const w = visWrap(E.emit); w._sfx = true; E.emit = w; }   // v25sfx：帶 _sfx 的不會再被包一層
  if (typeof UI !== 'undefined') for (const k of ['toast', 'renderTop', 'modal']) if (typeof UI[k] === 'function') UI[k] = visWrap(UI[k]);
  // 重播打完、等結束視窗的那一下：不要把探索的按鈕畫回來
  wrap(E, 'render', (f0) => function () { if (RP66.mode === 'done' && E.run && E.run.rp66) return; return f0.apply(this, arguments); });
  const visObj = (name) => {
    let o = null; try { o = Function(`return typeof ${name} !== 'undefined' ? ${name} : null`)(); } catch (e) { o = null; }
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) { let v; try { v = o[k]; } catch (e) { continue; } if (typeof v === 'function' && !v._v66) { try { o[k] = visWrap(v); } catch (e) { } } }
  };
  ['Sfx', 'Synth', 'BGM', 'Voice41', 'Mfx39', 'Pose39', 'Move44'].forEach(visObj);   // Move44：刀光只在正常速度畫，不能吃種子亂數

  // —— 戰鬥邏輯：種子亂數；每一拍記亂數狀態、每次出手後記生命 ——
  const root = (k, ck, post) => wrap(E, k, (f0) => function () {
    const out = RP66.call(f0, this, arguments, ck);
    if (post && RP66.on()) RP66.after();
    return out;
  });
  wrap(E, 'startBattle', (f0) => function (spec, opts) {
    if (RP66.mode === 'rec') RP66.drop();
    if (!RP66.mode && RP66.isBossFight(spec, E.run)) RP66.begin(E.run, spec, opts || {});
    return RP66.call(f0, this, arguments, true);
  });
  root('round', true); root('turnStep', true); root('roundEnd', true); root('memberAct', false);
  root('enemyMain', false, true); root('addAttack', false, true);
  wrap(E, 'memberDo', (f0) => function (id, plan) {
    if (RP66.mode === 'rec' && plan && plan.kind === 'skill' && plan.skill && plan.skill.name) RP66.used(id, plan.skill.name);
    const out = RP66.call(f0, this, arguments, false);
    if (RP66.on()) RP66.after();
    return out;
  });
  for (const k of ['enemyTurn', 'hitEnemy', 'hitAdd', 'enemyHit', 'dodged', 'buildOrder']) wrap(E, k, (f0) => function () {
    RP66.lg++;
    try { return f0.apply(this, arguments); } finally { RP66.lg--; }
  });
  // 打了三十回合還分不出勝負
  wrap(E, 'roundEnd', (f0) => function () {
    const r = E.run, out = f0.apply(this, arguments);
    if (r && !r.battle && !r.over) { if (RP66.mode === 'rec') RP66.drop(); else if (RP66.mode === 'play') RP66.endPlay(null); }
    return out;
  });
  // 打贏：錄製中就存起來；重播中就收尾
  wrap(E, 'win', (f0) => function () {
    if (RP66.mode === 'play') return RP66.endPlay(true);
    if (RP66.mode === 'done') return;
    if (RP66.mode === 'rec') RP66.finish();
    return f0.apply(this, arguments);
  });
  wrap(E, 'defeat', (f0) => function () {
    if (RP66.mode === 'play') return RP66.endPlay(false);
    if (RP66.mode === 'done') return;
    if (RP66.mode === 'rec') RP66.drop();
    return f0.apply(this, arguments);
  });
  wrap(E, 'finish', (f0) => function () {
    if (E.run && E.run.rp66) return;
    if (RP66.mode === 'rec') RP66.drop();
    return f0.apply(this, arguments);
  });
  wrap(E, 'close', (f0) => function () { if (E.run && E.run.rp66) return; return f0.apply(this, arguments); });
  // 成就：重播時 G 是錄的那一刻的存檔，存檔也被擋住，成就記不下來，同一個成就會每隔幾秒重跳一次。重播時不檢查、不給
  if (typeof Achv !== 'undefined') {
    wrap(Achv, 'check', (f0) => function () { if (RP66.real) return []; return f0.apply(this, arguments); });
    wrap(Achv, 'give', (f0) => function () { if (RP66.real) return false; return f0.apply(this, arguments); });
  }
  // 圖鑑寶箱：重播時打倒小兵，圖鑑數量會從錄的那一刻再跨過一次門檻，又跳「怪物圖鑑裡有寶箱可以打開了」。重播時不通知
  if (typeof Chest42 !== 'undefined') wrap(Chest42, 'notify', (f0) => function () { if (RP66.real) return; return f0.apply(this, arguments); });

  // —— 中途換戰法、用藥：錄下來；重播時照紀錄做，玩家不能動 ——
  const watching = () => (RP66.mode === 'play' || RP66.mode === 'done') && !RP66.applying && E.run && E.run.rp66;
  wrap(E, 'act', (f0) => function (op, ds) {
    if (watching()) {
      if (op === 'speed' || op === 'fast') return f0.apply(this, arguments);
      if (op === 'tactic') UI.toast('重播的時候不能換戰法', '');
      return;
    }
    if (RP66.mode === 'rec' && op === 'tactic' && E.run && E.run.battle && ds) RP66.input('tactic', ds.v);
    return f0.apply(this, arguments);
  });
  const useWrap = (obj, op) => wrap(obj, 'use', (f0) => function (k) {
    if (watching()) { UI.toast('重播的時候不能用藥', ''); return false; }
    const top = RP66.useD === 0, n = RP66.n;
    RP66.useD++;
    let out;
    try { out = f0.apply(this, arguments); } finally { RP66.useD--; }
    if (out && top && RP66.mode === 'rec' && RP66.cur && E.run && E.run.battle) RP66.cur.I.push({ k: n, op, v: k });
    return out;
  });
  if (typeof Bag39 !== 'undefined') useWrap(Bag39, 'bag');
  if (typeof Brew !== 'undefined') useWrap(Brew, 'brew');
  if (typeof E.useQiPotion === 'function') wrap(E, 'useQiPotion', (f0) => function () { if (watching()) return false; return f0.apply(this, arguments); });

  // —— 重播中不存檔 ——
  if (typeof State !== 'undefined') for (const k of ['save', 'write']) wrap(State, k, (f0) => function () { if (RP66.lock) return true; return f0.apply(this, arguments); });
  if (typeof Regret !== 'undefined') wrap(Regret, 'snap', (f0) => function () { if (RP66.lock) return; return f0.apply(this, arguments); });

  // —— 圖鑑：頭目下面放「最近一次擊敗」 ——
  if (typeof Bestiary !== 'undefined') {
    wrap(Bestiary, 'detail', (f0) => function (id) {
      const h = f0.apply(this, arguments);
      try {
        if (typeof h !== 'string' || !id || !ENEMIES[id] || !ENEMIES[id].boss) return h;
        const x = RP66.html(id);
        if (!x) return h;
        setTimeout(() => { RP66.probe(id); RP66.sticky(); }, 0);
        return h + x;
      } catch (e) { return h; }
    });
    for (const k of ['open', 'pick']) wrap(Bestiary, k, (f0) => function () { const out = f0.apply(this, arguments); RP66.sticky(); return out; });
  }

  // —— 按鈕 ——
  if (typeof UI !== 'undefined') wrap(UI, 'act', (f0) => function (a, ds) {
    if (a === 'rp66play') { RP66.play(ds && ds.id); return; }
    if (a === 'rp66stop') { RP66.stop(true); return; }
    return f0.apply(this, arguments);
  });
};

if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(RP66.install, 400));
