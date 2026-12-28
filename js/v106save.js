// 用途：自動存檔變多和手動存檔的雲端確認（2026-12-16）：進夜晚（含外出回來）、每 30 秒、切到背景前自動存（`Save106.auto`，只在準備時間或晚上不在外面、沒有對話和選擇視窗時；內容沒變不重寫，包 `Game.toNight`、`State.write`），每次先寫本機再 `Cloud54.poke(…, 'save')` 排隊上傳；第二到五格和第一格「立即存檔」（`sv106now`）有登入就跳上傳進度（`Save106.upload` → `Cloud54.flush`），讀回雲端比對過才說已存到雲端，失敗說已存在這台裝置、連上網後自動補傳；左下角雲端小標 `Badge106`（掛在 `Cloud54.onSt`）。待上傳記號存在 `inncloud54` 的 `pend`／`tried`（不跟雲端同步）。v54cloud.js 同時改成背景／關頁直接送出、上線和回前景補傳、兩邊都有新進度時用遊戲存檔時間標「比較新」。樣式在 css/v106.css
// ============================================================
//  v106：自動存檔變多、手動存檔等雲端確認、雲端狀態小標
//  ・自動存檔（只在讀檔後能原樣接回去的時候：準備時間、晚上沒有外出、沒有對話和選擇視窗）：
//    進夜晚（營業或公休結束、外出回來都會經過 Game.toNight）、每 30 秒、切到背景或關頁之前
//    v205：原本每兩分鐘。手機切出去那一刻存的可能留不住，平常存密一點，最多只少半分鐘
//    當下不能存（例如回來後還有羈絆對話）就每 1.5 秒再看一次，最多等 3 分鐘
//    跟上次自動存檔比沒有變（不算存檔時間、遊戲時間）就不重寫
//  ・每次都先寫本機（State.write，不留回溯點），再交給雲端排隊上傳（Cloud54.poke 'save'）；
//    傳不上去的進度由 v54cloud.js 記成「待上傳」（inncloud54 裡的 pend），連上網、回到前景、下次存檔、下次開遊戲時補傳
//  ・切到背景：先存本機，再讓 Cloud54.hide() 用 keepalive 送出（監聽掛在 window 的捕獲階段，比 v54cloud.js 的先跑）
//  ・手動存檔（第二到五格、第一格的「立即存檔」）：有登入雲端就跳出上傳進度，
//    確定雲端寫入成功、讀回來比對過才說「已存到雲端」；沒網路或失敗就說已存在這台裝置、連上網後自動補傳
//  ・畫面左下角的雲端小標：上傳中、已存到雲端（一下就消失）、沒有網路、還沒存上、有兩份進度要選（點了重新選）
//  ・樣式在 css/v106.css
// ============================================================
const Save106 = {
  EVERY: 30000,        // 每 30 秒看一次
  RETRY: 1500,         // 當下不能存時，多久再看一次
  TRIES: 120,          // 最多再看幾次（約 3 分鐘）
  TIMEOUT: 20000,      // 手動存檔等雲端回應最多 20 秒
  sig: '', soonT: 0, soonN: 0,

  // 現在存檔，讀回來能不能原樣接著玩
  ok() {
    if (typeof G === 'undefined' || !G || G.day == null || typeof Game === 'undefined') return false;
    if (State.gone === G) return false;   // 剛按了「放棄進度、重新開始」
    if (Game.phase !== 'prep' && Game.phase !== 'night') return false;
    if (typeof Explore !== 'undefined' && Explore.run) return false;
    if (typeof RP66 !== 'undefined' && (RP66.real || RP66.lock || RP66.mode)) return false;
    if (typeof document === 'undefined') return true;
    if (UI.telling()) return false;   // v200：當天的劇情已經記成演過，後面幾段還沒演；這時候存下來又關掉，剩下的劇情和獎勵就沒了
    const d = document.getElementById('dialog');
    if (d && d.classList.contains('show')) return false;
    const ov = document.getElementById('overlay');
    if (ov && ov.classList.contains('show')) return false;
    // 選擇視窗開著時不存（選項的結果還沒定）；存檔、設定、雲端存檔自己的視窗不算
    const m = document.getElementById('modal');
    if (m && m.classList.contains('show') && !m.querySelector('.sv63, .s43, .cl54, .cl106, .sv63-ask')) return false;
    return true;
  },
  // G 的內容摘要：不算每次都會變的存檔時間、遊戲時間
  sigOf() {
    let s = '';
    try { s = JSON.stringify(G, (k, v) => (k === 'savedAt' || k === 'playMs' || k === 'savedPhase') ? undefined : v); } catch (e) { return ''; }
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(36) + '.' + s.length.toString(36);
  },
  // 寫本機（不檢查能不能存，呼叫的人自己看）；晚上存成「晚上」，讀檔時接回晚上
  write() {
    let ok = false;
    const night = Game.phase === 'night';
    try {
      if (night) G.savedPhase = 'night';
      ok = State.write(G);
    } catch (e) { console.error(e); ok = false; }
    finally { try { delete G.savedPhase; } catch (e) { Dbg.err(e); } }
    if (ok) Save106.sig = Save106.sigOf();
    return ok;
  },
  // 自動存檔：能存而且有變才寫，寫好排隊上傳。why 只是記錄用
  auto(why) {
    if (!Save106.ok()) return false;
    const s = Save106.sigOf();
    if (s && s === Save106.sig) return false;
    if (!Save106.write()) return false;
    Save106.lastWhy = why || '';
    if (typeof Cloud54 !== 'undefined' && Cloud54.poke) Cloud54.poke(why === 'hide' ? 0 : 1500, why === 'timer' ? 'tick' : 'save');
    return true;
  },
  // 當下不能存就晚一點再試
  soon(why) {
    clearTimeout(Save106.soonT);
    Save106.soonN = 0;
    const go = () => {
      if (Save106.ok()) { Save106.auto(why); return; }
      if (++Save106.soonN >= Save106.TRIES) return;
      Save106.soonT = setTimeout(go, Save106.RETRY);
    };
    Save106.soonT = setTimeout(go, 0);
  },

  // ---------- 手動存檔：等雲端確認 ----------
  logged() { return typeof Cloud54 !== 'undefined' && !!Cloud54.user && !!Cloud54.flush; },
  MSG: {
    ok: '已存到雲端。換一台裝置登入同一個帳號，也能接著玩。',
    offline: '現在沒有網路。進度已經存在這台裝置，只是還沒有存到雲端，連上網以後會自動上傳。',
    fail: '雲端沒有回應。進度已經存在這台裝置，只是還沒有存到雲端，連上以後會自動上傳。',
    hold: '進度已經存在這台裝置。雲端有另一份不同的進度，要先選好用哪一份，才能傳上去。',
  },
  STEP: { wait: ['正在連線……', 25], up: ['正在上傳……', 55], verify: ['正在確認雲端的存檔……', 85] },
  // label：「第 2 格」這種；after：結束後要做的事（回到存檔列表）；has：這台裝置真的留住這份存檔了嗎（v208，說「已存到」之前再看一次）
  upload(label, after, has) {
    const fin = () => { try { if (after) after(); } catch (e) { console.error(e); } };
    // v210：雲端收到了就講清楚，不要讓玩家以為進度不見了
    const lost = (res) => {
      UI.modal(res === 'ok' ? `<div class="cl106"><h3>已存到雲端</h3><p class="cl106-msg cl106-warn">剛才的進度沒有存進這台裝置，不過雲端已經存好了。下次打開遊戲的時候，會換成雲端的那一份。</p></div>`
        : `<div class="cl106"><h3>沒有存到${label}</h3><p class="cl106-msg cl106-warn">${State.LOST}</p></div>`, [{ text: '好', cls: 'primary', fn: fin }], { cls: 's43-modal', noClose: true });
      return 'lost';
    };
    if (!Save106.logged()) return new Promise(r => setTimeout(r, 250)).then(async () => { if (has && !await has()) return lost(); Act180.done('ui_stamp'); UI.toast(`已存到${label}`, 'good'); fin(); return 'local'; });
    UI.modal(`<div class="cl106"><h3>已存到${label}</h3>
      <p class="cl106-msg">進度已經存在這台裝置，正在傳到雲端……</p>
      <div class="cl106-bar"><i style="width:8%"></i></div></div>`, [], { cls: 's43-modal', noClose: true });
    const set = (txt, pct) => {
      const box = document.querySelector('#modal .cl106'); if (!box) return;
      const m = box.querySelector('.cl106-msg'), i = box.querySelector('.cl106-bar i');
      if (m && txt) m.textContent = txt;
      if (i && pct != null) i.style.width = pct + '%';
    };
    let tm = 0;
    const slow = new Promise(r => { tm = setTimeout(() => r('fail'), Save106.TIMEOUT); });
    const run = Promise.resolve().then(() => Cloud54.flush((k) => { const s = Save106.STEP[k]; if (s) set(s[0], s[1]); }));
    return Promise.race([run, slow]).catch(() => 'fail').then(async (res) => {
      clearTimeout(tm);
      if (!Save106.MSG[res]) res = 'fail';
      if (has && !await has()) return lost(res);
      const good = res === 'ok';
      if (good) Act180.say('ui_stamp');
      const btns = res === 'hold'
        ? [{ text: '之後再說', fn: fin }, { text: '現在選', cls: 'primary', fn: () => Cloud54.syncNow() }]
        : [{ text: '好', cls: 'primary', fn: fin }];
      UI.modal(`<div class="cl106"><h3>已存到${label}</h3>
        <p class="cl106-msg ${good ? 'cl106-good' : 'cl106-warn'}">${Save106.MSG[res]}</p>
        <div class="cl106-bar ${good ? 'done' : 'warn'}"><i style="width:100%"></i></div></div>`, btns, { cls: 's43-modal', noClose: true });
      Badge106.show();
      return res;
    });
  },
  // 第一格的「立即存檔」
  now() {
    const why = typeof Slot63 !== 'undefined' ? Slot63.why() : '';
    if (why) { UI.toast(why === 'title' ? '請先開始或繼續遊戲' : why, 'bad'); return; }
    State.failT = 0;
    const t0 = Date.now();
    if (!Save106.write()) return;   // 寫不進去時 State.write 自己會提醒（failT 歸零：手動存檔每次都提醒）
    if (typeof Cloud54 !== 'undefined' && Cloud54.poke && !Save106.logged()) Cloud54.poke();
    Save106.upload('第一格', () => { if (typeof Slot63 !== 'undefined') setTimeout(() => Slot63.open(), 0); },
      async () => { const g = Slot63.json(Slot63.get(SAVE_KEY)); return !!g && g.savedAt >= t0 && await Store210.sure(SAVE_KEY); });
  },
};

// ---------- 畫面左下角的雲端小標 ----------
const Badge106 = {
  el: null, t: 0, prev: '',
  node() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (Badge106.el && Badge106.el.isConnected) return Badge106.el;
    let e = document.getElementById('cl106-badge');
    if (!e) {
      e = document.createElement('div');
      e.id = 'cl106-badge'; e.className = 'cl106-badge';
      e.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (State.saveErr > 0) return Slot63.open();   // v205：空間不夠，去刪用不到的存檔
        if (typeof Cloud54 === 'undefined' || !Cloud54.user) return;
        if (Cloud54.st === 'hold') { if (Cloud54.idle()) Cloud54.syncNow(); else UI.toast('等這一段結束再選'); }
        else if (Cloud54.st === 'err' || Cloud54.st === 'net') { Cloud54.failN = 0; Cloud54.waitTo = 0; Cloud54.poke(0, 'online'); }
      });
      document.body.appendChild(e);
    }
    Badge106.el = e;
    return e;
  },
  // 照 Cloud54 的狀態換字
  show() {
    const e = Badge106.node(); if (!e) return;
    const C = typeof Cloud54 !== 'undefined' ? Cloud54 : null;
    const title = typeof Game !== 'undefined' && Game.phase === 'title';
    let txt = '', cls = '', keep = true;
    if (C && C.user && !title) {
      const st = C.st;
      if (st === 'sync') { txt = '☁ 上傳中…'; cls = 'run'; }
      else if (st === 'hold') { txt = '☁ 有兩份進度，點這裡選'; cls = 'warn'; }
      else if (st === 'net') { txt = '☁ 沒有網路，先存在這台裝置'; cls = 'warn'; }
      else if (st === 'err') { txt = '☁ 還沒有存到雲端，會自動上傳'; cls = 'warn'; }
      else if (st === 'ok' && Badge106.prev === 'sync') { txt = '☁ 已存到雲端'; cls = 'good'; keep = false; }
      Badge106.prev = st;
    }
    // v205：這台存不進去的時候，雲端那份也是舊的，不能寫「已存到雲端」
    if (State.saveErr > 0 && !title) { txt = State.saveWhy === 'lost' ? '存檔沒有存進這台裝置' : '存檔失敗，儲存空間不夠'; cls = 'warn'; keep = true; }
    clearTimeout(Badge106.t);
    if (!txt) { e.classList.remove('on'); return; }
    e.textContent = txt;
    e.className = 'cl106-badge on ' + cls;
    if (!keep) Badge106.t = setTimeout(() => e.classList.remove('on'), 2200);
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // 別的地方寫主存檔（早上的存檔、吃丹藥後補存）時也記下內容摘要，沒有變就不重寫
  // （重寫會讓雲端那邊事先準備好的內容對不上，關頁時就送不出去）
  if (typeof State !== 'undefined' && State.write) {
    const w0 = Layers.below('State.write', 'v106save', State);
    Layers.add('State.write', 'v106save', function (g) {
      const bad = State.saveErr > 0, ok = w0.apply(this, arguments);
      if (bad !== State.saveErr > 0) Badge106.show();
      try { if (ok && typeof G !== 'undefined' && g === G) Save106.sig = Save106.sigOf(); } catch (e) { Dbg.err(e); }
      return ok;
    }, State);
  }

  // 進夜晚之後存一次（營業結束、公休、外出回來都會經過這裡；回來後的羈絆對話跑完才存）
  if (typeof Game !== 'undefined' && Game.toNight) {
    const tn0 = Layers.below('Game.toNight', 'v106save', Game);
    Layers.add('Game.toNight', 'v106save', function () {
      const out = tn0.apply(this, arguments);
      try { Save106.soon('night'); } catch (e) { console.error(e); }
      return out;
    }, Game);
  }

  // 固定隔一段時間（Save106.EVERY）
  setInterval(() => { try { Save106.auto('timer'); } catch (e) { console.error(e); } }, Save106.EVERY);

  // 切到背景、關頁：先存本機。掛在 window 的捕獲階段，會比 v54cloud.js 的上傳先跑
  const bye = (why) => { try { Save106.auto('hide'); } catch (e) { Dbg.err(e); } };
  window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') bye('hide'); }, true);
  window.addEventListener('pagehide', () => bye('hide'), true);

  // 雲端狀態小標
  if (typeof Cloud54 !== 'undefined' && Cloud54.onSt) Cloud54.onSt.push(() => Badge106.show());

  if (typeof UI !== 'undefined' && UI.onAct) {
    UI.onAct('sv106now', function (a, ds, el, next) {
      if (a === 'sv106now') return Save106.now();
      return next();
    }, 'v106save.js');
  }

  const boot = () => { try { Save106.sig = ''; Badge106.show(); } catch (e) { Dbg.err(e); } };
  if (document.readyState === 'complete') boot(); else Boot.onLoad(boot);
})();
