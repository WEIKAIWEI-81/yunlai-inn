// ============================================================
//  v42：遊戲時間
//   ・每一輪記下實際玩了多久（G.playMs）。標題畫面、結局畫面、分頁切到背景、
//     超過 5 分鐘沒有任何操作的時候不算。
//   ・每秒另外記一份在 localStorage（yunlai_play42），重新整理頁面、用後悔寶物回到早上，
//     中間玩掉的時間照樣算進去。
//   ・一輪結束（年底結局、沙漏翻轉、沙漏之內）時寫進通關紀錄；下一輪接著累計（G.playPrev）。
//   ・年底結算、沙漏結局顯示這一輪的時間與從第一輪算起的總時間；真結局顯示到真結局一共花了多久。
//   ・這個功能加入前已經在玩的那一輪，前面的時間無從得知，畫面上會註明。
// ============================================================
const Play42 = {
  KEY: 'yunlai_play42',
  IDLE: 300 * 1000,
  last: 0, input: 0, g: null, rid: null, ms: 0,
  now() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); },
  fmt(ms) {
    const m = Math.floor((ms || 0) / 60000), h = Math.floor(m / 60);
    if (!h && !m) return '不到 1 分鐘';
    return h ? `${h} 小時 ${m % 60} 分` : `${m} 分鐘`;
  },
  // 現在是不是在玩
  playing() {
    if (typeof G === 'undefined' || !G || typeof document === 'undefined' || document.hidden) return false;
    if (typeof Explore !== 'undefined' && Explore.headless) return false;
    const ov = document.getElementById('overlay');
    if (ov && ov.classList.contains('show') && ov.querySelector('.title-screen')) return false;
    if (typeof Game !== 'undefined' && Game.phase === 'ending') return false;
    return true;
  },
  live() { try { return JSON.parse(localStorage.getItem(Play42.KEY) || 'null'); } catch (e) { return null; } },
  // 對上記在旁邊的那一份：同一場遊戲就取比較長的
  sync() {
    if (G !== Play42.g) {
      Play42.g = G;
      const L = Play42.live();
      Play42.rid = L && L.rid; Play42.ms = (L && L.ms) || 0;
    }
    if (Play42.rid && Play42.rid === G.rid42 && Play42.ms > (G.playMs || 0)) G.playMs = Play42.ms;
  },
  tick() {
    const t = Play42.now(), dt = Math.min(2000, Math.max(0, t - Play42.last));
    Play42.last = t;
    if (!Play42.playing() || t - Play42.input > Play42.IDLE) return;
    if (G.playMs == null) { G.playMs = 0; if ((G.day || 0) > 0) G.playPart = true; }
    if (!G.rid42) G.rid42 = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    Play42.sync();
    G.playMs += dt;
    Play42.rid = G.rid42; Play42.ms = G.playMs;
    if (t - (Play42.wrote || 0) >= 10000) Play42.flush();   // 每 10 秒記一次；切到背景、關頁面時也會記
  },
  flush() {
    if (typeof G === 'undefined' || !G || !G.rid42 || G.playMs == null) return;
    Play42.wrote = Play42.now();
    try { localStorage.setItem(Play42.KEY, JSON.stringify({ rid: G.rid42, ms: Math.round(G.playMs) })); } catch (e) { }
  },
  cycleMs() { return (typeof G !== 'undefined' && G && G.playMs) || 0; },
  totalMs() { return ((G && G.playPrev) || 0) + Play42.cycleMs(); },
  partial() { return !!(G && (G.playPart || G.playPrevPart)); },
  // 每一輪的時間（含這一輪）
  rounds() {
    const n = typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1;
    const L = ((G && G.playLog) || []).filter(x => x && x.c < n);
    return [...L, { c: n, ms: Math.round(Play42.cycleMs()), part: !!(G && G.playPart) }];
  },
  // 寫進通關紀錄
  stamp(rec) {
    if (!rec || typeof G === 'undefined' || !G) return rec;
    const ms = Math.round(Play42.cycleMs());
    rec.playMs = ms;
    rec.totalMs = Math.round(Play42.totalMs());
    rec.times = Play42.rounds();
    rec.timePart = Play42.partial();
    try { if (typeof CLEAR_KEY !== 'undefined') localStorage.setItem(CLEAR_KEY, JSON.stringify(rec)); } catch (e) { }
    return rec;
  },
  note() { return Play42.partial() ? '<small class="pt42-note">這項紀錄加入以前玩的時間沒有算進去</small>' : ''; },
  // 一輪結束的結算
  cycleHTML() {
    const n = typeof Cycle !== 'undefined' && Cycle.n ? Cycle.n() : 1;
    const tot = n > 1 && G.playPrev != null ? `<div class="pt42-row"><span>從第一輪算起</span><b>${Play42.fmt(Play42.totalMs())}</b></div>` : '';
    return `<div class="pt42"><div class="pt42-row"><span>${n > 1 ? `第 ${n} 輪的` : '這一輪的'}遊戲時間</span><b>${Play42.fmt(Play42.cycleMs())}</b></div>${tot}${Play42.note()}</div>`;
  },
  // 真結局
  trueHTML() {
    const R = Play42.rounds();
    const each = R.length > 1 ? `<div class="pt42-cyc">${R.map(x => `<span>第 ${x.c} 輪 ${Play42.fmt(x.ms)}</span>`).join('')}</div>` : '';
    return `<div class="pt42 big"><small>從第一輪走到真結局</small><b>一共花了 ${Play42.fmt(Play42.totalMs())}</b>${each}${Play42.note()}</div>`;
  },
};

(function () {
  if (typeof window === 'undefined') return;
  Play42.last = Play42.input = Play42.now();
  const poke = () => { Play42.input = Play42.now(); };
  for (const ev of ['pointerdown', 'keydown', 'touchstart', 'wheel']) window.addEventListener(ev, poke, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { Play42.last = Play42.now(); if (document.hidden) Play42.flush(); });
  window.addEventListener('pagehide', () => Play42.flush());
  setInterval(Play42.tick, 1000);

  const wrap = (obj, k, mk) => { const f0 = obj && obj[k]; if (typeof f0 === 'function') obj[k] = mk(f0); };
  if (typeof Cycle !== 'undefined') {
    // 一輪結束：把時間寫進通關紀錄
    wrap(Cycle, 'recordClear', (f0) => function () { return Play42.stamp(f0.apply(this, arguments)); });
    // 下一輪開始：接著累計
    wrap(Cycle, 'apply', (f0) => function (g, rec) {
      const out = f0.apply(this, arguments), t = out || g;
      if (t && rec) {
        t.playMs = 0; t.playPart = false; delete t.rid42;
        t.playPrev = rec.totalMs != null ? rec.totalMs : (rec.playMs || 0);
        t.playLog = Array.isArray(rec.times) ? rec.times.slice() : [];
        t.playPrevPart = rec.totalMs == null || !!rec.timePart;
      }
      return out;
    });
  }
  // 年底結算
  if (typeof Game !== 'undefined') wrap(Game, 'showEnding', (f0) => function (EV, trueEnd, MR, rec) {
    if (rec) Play42.stamp(rec);
    const out = f0.apply(this, arguments);
    try {
      const st = document.querySelector('#overlay .title-screen.ending .stats');
      if (st && !document.querySelector('#overlay .pt42')) st.insertAdjacentHTML('afterend', Play42.cycleHTML());
    } catch (e) { }
    return out;
  });
  // 沙漏的三種結局
  if (typeof Final !== 'undefined') {
    const after = (html, add) => typeof html === 'string' && html.includes('<div class="end-story">')
      ? html.replace(/(<div class="end-story">[\s\S]*?<\/div>)/, `$1${add}`) : html;
    wrap(Final, 'reportHTML', (f0) => function () { return after(f0.apply(this, arguments), Play42.trueHTML()); });
    wrap(Final, 'badHTML', (f0) => function () { return after(f0.apply(this, arguments), Play42.cycleHTML()); });
    wrap(Final, 'spareHTML', (f0) => function () { return after(f0.apply(this, arguments), Play42.cycleHTML()); });
    // 真結局刪掉多周目存檔時，旁邊那一份也一起清掉
    wrap(Final, 'wipe', (f0) => function () { const out = f0.apply(this, arguments); try { localStorage.removeItem(Play42.KEY); } catch (e) { } return out; });
  }
})();
