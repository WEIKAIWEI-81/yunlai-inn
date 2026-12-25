// 用途：雲端存檔（Firebase）；v101 起換存檔時成就兩邊合併，不整份換掉（Cloud54.mergeAchv）
// ============================================================
//  v54：雲端存檔（Google 或電子郵件帳號，Firebase）
//  ・登入後自動同步：主存檔、通關紀錄、結局、成就、終章紀錄、相識、上一輪抉擇、遊戲時間
//  ・回溯點、音樂與畫面設定留在各自的裝置
//  ・兩邊都有新進度時，列出兩份讓玩家挑；沒選的那份留在雲端備份，可以換回來
//  ・v101：成就不跟著整份換掉，換存檔時兩邊達成過的合在一起（Cloud54.mergeAchv）
//  ・登入用 Firebase Auth（網頁版 SDK，用到才載入）；存檔走 Firestore REST，一個帳號一份文件 saves/{uid}
//  ・v106（雲端存檔補強，配合 js/v106save.js）：
//    - 存檔之後隔幾秒就上傳（why='save'，最少隔 GAP_SAVE），不再等 30 秒；沒網路（navigator.onLine）先不試，連上網（online 事件）馬上補傳
//    - 還沒上傳的進度在 meta 記 pend（第一次沒傳上的時間），傳上去才清掉；meta 存在 inncloud54，不是 yunlai_ 開頭，不會被當成存檔同步
//    - 上傳前把要送的內容先準備好（Cloud54.pre），權杖到期時間記在 tokExp：切到背景或關頁時直接用 keepalive 送出（Cloud54.hide），不用再等任何東西
//    - 每次試著上傳都記下那份的雜湊（meta.tried）：上次送出去其實成功、只是沒收到回應時，下次比對認得出雲端那份是這台自己的，不會誤以為有兩份進度
//    - Cloud54.flush()：手動存檔用，等前一次上傳結束、立刻上傳、再讀回雲端比對雜湊，回傳 'ok'／'offline'／'hold'／'fail'／'nouser'
//    - 選進度的卡片照遊戲裡的存檔時間（info.at）寫，比較新的那份標出來
//  ・v205（作者 2026-12-24「顯示存到雲端了，存檔卻沒有更新」）：手機切出遊戲時，最後一次存檔雲端收到了、這台卻可能沒留住。
//    - Cloud54.gate：在標題按「繼續遊戲」「讀取存檔」，先等跟雲端比對完（Cloud54.seen）再接著玩，免得從舊的那份玩下去；
//      雲端比較新就自動換過來、換好直接接著玩。沒網路、連不上、超過 GATE 就照這台的進度玩
//    - 選進度的卡片多寫第幾天、早上或晚上、銀兩和名聲，兩份才分得出來
//  ・作者 2026-12-24：沒有存檔的裝置登入時也會問要用哪一份，預設還是用這台的（空的）。
//    - 這台只剩小紀錄（Cloud54.TRACE，沒有存檔、沒有通關紀錄）就直接換成雲端的，不問；雲端還沒有文件時也不把小紀錄傳上去佔位
//    - 跟這份雲端同步過的裝置，自己刪掉存檔的照舊同步上去（sync 裡比 m.upd 的那一段在前面）
//    - 要問的時候，這台沒有進行中的存檔、雲端有的，預設用雲端的
// ============================================================
const FB54 = {
  apiKey: 'AIzaSyAkhC0SMjcinUnswKOJPSgfDsjERUaG6wQ',
  authDomain: 'yunlai-inn.firebaseapp.com',
  projectId: 'yunlai-inn',
  storageBucket: 'yunlai-inn.firebasestorage.app',
  messagingSenderId: '565563460784',
  appId: '1:565563460784:web:36e96c371b4cff1b4fff75',
};

const Cloud54 = {
  SDK: 'https://www.gstatic.com/firebasejs/13.5.0/',
  META: 'inncloud54',            // 不用 yunlai_ 開頭：不會被當成存檔上傳
  DEV: 'inncloud54_dev',
  LOCAL_ONLY: ['yunlai_bgm', 'yunlai_bgm_files', 'yunlai_set43', 'yunlai_inn_snaps_v1', 'yunlai_inn_save_v1_bad'],
  PLAY: 'yunlai_play42',          // 每秒都在變，不算「進度有變」
  TRACE: ['yunlai_inn_met_v1', 'yunlai_inn_achv_v1'],   // 還沒存過檔也可能有的小紀錄：見過誰、成就（換存檔時成就會合併，不會少）
  GAP: 120000,                    // 例行檢查：兩次上傳至少隔兩分鐘（切到背景時例外）；v205：這台改成每 30 秒存一次，上傳的次數照舊
  GATE: 12000,                    // v205：按「繼續遊戲」以後，最多等雲端多久
  GAP_SAVE: 4000,                 // v106：存檔之後的上傳最少隔 4 秒
  KEEP: 63000,                    // v106：keepalive 一次最多送 64KB，超過就只能等下次開啟補傳
  SETTLE: [1000, 2500],           // v133：換成雲端存檔以後，等多久再重新整理（第一次、重試）；馬上重新整理的話，iPhone 主畫面版可能沒把剛寫的存起來
  seen: false, goOn: false,       // v205：開這一頁以後跟雲端比對過了沒有；換好雲端的存檔以後要不要直接接著玩
  landed: null,                   // v133：這次開頁是剛換成雲端存檔、重新整理回來的（網址帶 cl54=第幾次.換進去的主存檔雜湊 Cloud54.fp）
  user: null, auth: null, ready: null,
  busy: false, again: false, hold: false, pend: null,
  st: 'off', err: '', lastPut: 0, timer: 0, bak: undefined, failN: 0,
  tok: '', tokExp: 0, pre: null, sentH: '', quiet: false, onSt: [],

  // ---------- 本機記錄 ----------
  meta() { try { return JSON.parse(localStorage.getItem(Cloud54.META) || 'null') || {}; } catch (e) { return {}; } },
  setMeta(o) { const m = Object.assign(Cloud54.meta(), o); try { localStorage.setItem(Cloud54.META, JSON.stringify(m)); } catch (e) { Dbg.err(e); } return m; },
  dev() {
    let d = null; try { d = localStorage.getItem(Cloud54.DEV); } catch (e) { Dbg.err(e); }
    if (!d) { d = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); try { localStorage.setItem(Cloud54.DEV, d); } catch (e) { Dbg.err(e); } }
    return d;
  },

  // ---------- 要同步的資料 ----------
  keys() {
    return Store210.keys().filter(k => /^yunlai_/.test(k) && !Cloud54.LOCAL_ONLY.includes(k)).sort();   // v210：以這一頁寫的為準
  },
  hash(keys) {
    let h = 0x811c9dc5, n = 0;
    for (const k of Object.keys(keys).filter(k => k !== Cloud54.PLAY).sort()) {
      const s = k + '\u0001' + keys[k] + '\u0002'; n += s.length;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    }
    return (h >>> 0).toString(36) + '.' + n.toString(36);
  },
  // v133：換成雲端存檔以後有沒有真的存進去，只比主存檔和通關紀錄（標題畫面可能會補寫成就這類資料，不能整份比）
  fp(keys) {
    const S = typeof SAVE_KEY !== 'undefined' ? SAVE_KEY : 'yunlai_inn_save_v1', C = typeof CLEAR_KEY !== 'undefined' ? CLEAR_KEY : 'yunlai_inn_clear_v1';
    return Cloud54.hash({ s: keys[S] || '', c: keys[C] || '' });
  },
  collect() {
    const keys = {}; let has = false, real = false;
    for (const k of Cloud54.keys()) {
      const v = localStorage.getItem(k); if (v == null) continue;
      keys[k] = v;
      if (k !== Cloud54.PLAY) { has = true; if (!Cloud54.TRACE.includes(k)) real = true; }
    }
    return { keys, h: Cloud54.hash(keys), empty: !has, bare: !real };   // empty：什麼都沒有；bare：什麼都沒有，或只有小紀錄
  },
  infoOf(keys) {
    const o = { has: false, name: '', cycle: 1, day: 0, play: 0, clr: 0 };
    let g = null;
    try { g = keys.yunlai_inn_save_v1 ? JSON.parse(keys.yunlai_inn_save_v1) : null; } catch (e) { g = null; }
    if (g) { o.has = true; o.name = g.playerName || ''; o.cycle = g.cycle || 1; o.day = g.day || 0; o.play = g.playMs || 0; o.at = Number.isFinite(g.savedAt) ? g.savedAt : 0; o.night = g.savedPhase === 'night'; o.money = Math.round(g.money || 0); o.rep = Math.round(g.rep || 0); }
    try { const p = keys[Cloud54.PLAY] && JSON.parse(keys[Cloud54.PLAY]); if (p && g && p.rid === g.rid42 && p.ms > o.play) o.play = p.ms; } catch (e) { Dbg.err(e); }
    try { const r = keys.yunlai_inn_clear_v1 && JSON.parse(keys.yunlai_inn_clear_v1); if (r && r.cycle) o.clr = r.cycle; } catch (e) { Dbg.err(e); }
    for (const k of ['cycle', 'day', 'play', 'clr', 'money', 'rep']) if (o[k] != null) o[k] = Number.isFinite(+o[k]) ? +o[k] : 0;   // v210：這些會直接寫進畫面，只收數字
    return o;
  },

  // ---------- 壓縮與編碼 ----------
  async zip(str) {
    if (typeof CompressionStream === 'undefined') return null;
    const s = new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Uint8Array(await new Response(s).arrayBuffer());
  },
  async unzip(bytes) {
    if (typeof DecompressionStream === 'undefined') throw new Error('old');
    const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(s).text();
  },
  b64(u8) { let t = ''; for (let i = 0; i < u8.length; i += 0x8000) t += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(t); },
  unb64(s) { const t = atob(s), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; },
  enc(v) {
    if (v == null) return { nullValue: null };
    if (typeof v === 'string') return { stringValue: v };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    if (v.__b64 != null) return { bytesValue: v.__b64 };
    const f = {}; for (const [k, x] of Object.entries(v)) f[k] = Cloud54.enc(x);
    return { mapValue: { fields: f } };
  },
  dec(f) {
    if (!f) return null;
    if ('stringValue' in f) return f.stringValue;
    if ('integerValue' in f) return Number(f.integerValue);
    if ('doubleValue' in f) return f.doubleValue;
    if ('booleanValue' in f) return f.booleanValue;
    if ('bytesValue' in f) return { __b64: f.bytesValue };
    if ('mapValue' in f) { const o = {}; for (const [k, x] of Object.entries(f.mapValue.fields || {})) o[k] = Cloud54.dec(x); return o; }
    return null;
  },

  // ---------- Firestore REST ----------
  url(path) { return `https://firestore.googleapis.com/v1/projects/${FB54.projectId}/databases/(default)/documents/${path}`; },
  mainPath() { return 'saves/' + Cloud54.user.uid; },
  bakPath() { return 'saves/' + Cloud54.user.uid + '/bak/last'; },
  // v106：記下權杖和它的到期時間（關頁時要直接拿來用，不能再等）
  noteTok(tok) {
    Cloud54.tok = tok || '';
    let exp = 0;
    try { const p = JSON.parse(atob(String(tok).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); exp = (p.exp || 0) * 1000; } catch (e) { exp = Date.now() + 30 * 60000; }
    Cloud54.tokExp = exp;
    return tok;
  },
  // 權杖快到期就先換新的（例行檢查時呼叫）
  freshTok() {
    const u = Cloud54.user;
    if (!u || !u.getIdToken) return;
    const left = Cloud54.tokExp - Date.now();
    if (Cloud54.tok && left > 10 * 60000) return;
    Promise.resolve(u.getIdToken(!!Cloud54.tok && left < 10 * 60000)).then(t => Cloud54.noteTok(t), () => { });
  },
  async req(method, path, body, q, keep) {
    let tok = Cloud54.noteTok(await Cloud54.user.getIdToken());
    const go = () => fetch(Cloud54.url(path) + (q || ''), {
      method, headers: Object.assign({ Authorization: 'Bearer ' + tok }, body ? { 'Content-Type': 'application/json' } : {}),
      body: body || undefined, keepalive: !!(keep && body && body.length < 60000),
    });
    let r = await go();
    if (r.status === 401) { tok = Cloud54.noteTok(await Cloud54.user.getIdToken(true)); r = await go(); }
    return r;
  },
  async get(path) {
    const r = await Cloud54.req('GET', path);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('讀取失敗 ' + r.status);
    const d = await r.json(), f = d.fields || {}, o = {};
    for (const [k, x] of Object.entries(f)) o[k] = Cloud54.dec(x);
    o.upd = d.updateTime; o.raw = f;
    return o;
  },
  // pre：'new' = 只能新建；updateTime 字串 = 雲端要還是那一版才寫入；不給 = 直接覆蓋
  preQ(pre) { return pre === 'new' ? '?currentDocument.exists=false' : pre ? '?currentDocument.updateTime=' + encodeURIComponent(pre) : ''; },
  // v106：fields 也可以直接給準備好的 JSON 字串（Cloud54.bodyOf 的結果）
  async put(path, fields, pre, keep) {
    const q = Cloud54.preQ(pre);
    const body = typeof fields === 'string' ? fields : JSON.stringify({ fields });
    const r = await Cloud54.req('PATCH', path, body, q, keep);
    if (r.status === 409 || r.status === 412 || r.status === 400) {
      let e = null; try { e = await r.json(); } catch (x) { Dbg.err(x); }
      const s = e && e.error && e.error.status;
      if (r.status !== 400 || s === 'FAILED_PRECONDITION' || s === 'ALREADY_EXISTS') { const x = new Error('conflict'); x.conflict = true; throw x; }
      throw new Error('寫入失敗 ' + r.status);
    }
    if (!r.ok) throw new Error('寫入失敗 ' + r.status);
    return (await r.json()).updateTime;
  },
  async fieldsOf(local) {
    const json = JSON.stringify({ keys: local.keys });
    const z = await Cloud54.zip(json);
    const f = { v: 1, t: Date.now(), dev: Cloud54.dev(), h: local.h, info: Cloud54.infoOf(local.keys), n: json.length };
    if (z) f.z = { __b64: Cloud54.b64(z) }; else f.j = json;
    const out = {}; for (const [k, x] of Object.entries(f)) out[k] = Cloud54.enc(x);
    return out;
  },
  // v106：主存檔要送的內容，照雜湊留一份（關頁時直接拿來送）
  async bodyOf(local) {
    const p = Cloud54.pre;
    if (p && p.h === local.h && p.uid === (Cloud54.user && Cloud54.user.uid)) return p.body;
    const body = JSON.stringify({ fields: await Cloud54.fieldsOf(local) });
    Cloud54.pre = { h: local.h, body, uid: Cloud54.user && Cloud54.user.uid };
    return body;
  },
  // v106：記下試著上傳過的雜湊（最多 6 份），之後認得出雲端那份是這台送的
  tried(h) {
    const m = Cloud54.meta(), t = (m.tried || []).filter(x => x !== h);
    t.push(h); while (t.length > 6) t.shift();
    Cloud54.setMeta({ tried: t });
  },
  mine(remote) {
    const m = Cloud54.meta();
    return !!(remote && remote.dev === Cloud54.dev() && m.uid === (Cloud54.user && Cloud54.user.uid) && (m.tried || []).includes(remote.h));
  },
  online() { return !(typeof navigator !== 'undefined' && navigator.onLine === false); },
  // 這台有沒有還沒傳上雲端的進度（只看記號，不重算雜湊）
  pending() { const m = Cloud54.meta(); return !!(Cloud54.user && m.pend); },
  async payload(doc) {
    const json = doc.z ? await Cloud54.unzip(Cloud54.unb64(doc.z.__b64)) : doc.j;
    const o = JSON.parse(json || '{}');
    return o.keys || {};
  },

  // ---------- 載入登入元件 ----------
  script(src) {
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = ok; s.onerror = () => no(new Error('load')); document.head.appendChild(s); });
  },
  load() {
    if (Cloud54.ready) return Cloud54.ready;
    Cloud54.ready = (async () => {
      if (typeof firebase === 'undefined' || !firebase.auth) {
        await Cloud54.script(Cloud54.SDK + 'firebase-app-compat.js');
        await Cloud54.script(Cloud54.SDK + 'firebase-auth-compat.js');
      }
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(FB54);
      const auth = app.auth(); auth.languageCode = 'zh-TW';
      Cloud54.auth = auth;
      auth.onAuthStateChanged((u) => Cloud54.onUser(u));
      return auth;
    })();
    Cloud54.ready.catch(() => { Cloud54.ready = null; });
    return Cloud54.ready;
  },
  onUser(u) {
    const had = Cloud54.user && u && Cloud54.user.uid === u.uid;
    Cloud54.user = u || null;
    if (u) {
      Cloud54.setMeta({ on: true, email: u.email || '' });
      try { Promise.resolve(u.getIdToken()).then(t => Cloud54.noteTok(t), () => { }); } catch (e) { Dbg.err(e); }
      if (!had) { Cloud54.hold = false; Cloud54.seen = false; Cloud54.bak = undefined; Cloud54.sync('login'); }
    } else {
      Cloud54.st = 'off'; Cloud54.tok = ''; Cloud54.tokExp = 0; Cloud54.pre = null;
      if (Cloud54.meta().on) Cloud54.setMeta({ on: false });   // 登入過期或在別處登出了：下次開遊戲不必再載入登入元件
    }
    Cloud54.refresh();
  },

  // ---------- 同步 ----------
  // 有沒有在玩到一半：彈窗、對話、探索、營業中都先不跳出選擇
  idle() {
    if (typeof document === 'undefined') return false;
    const m = document.getElementById('modal'), d = document.getElementById('dialog');
    if (m && m.classList.contains('show') && !m.querySelector('.cl54, .s43')) return false;
    if (d && d.classList.contains('show')) return false;
    if (typeof UI !== 'undefined' && UI.telling && UI.telling()) return false;   // v200：早上兩段劇情的空檔也不跳選擇視窗
    if (typeof Explore !== 'undefined' && Explore.run) return false;
    const ph = typeof Game !== 'undefined' ? Game.phase : 'title';
    return ph === 'title' || ph === 'prep' || ph === 'night';
  },
  whenIdle(fn) {
    clearTimeout(Cloud54.pend);
    if (Cloud54.idle()) fn(); else Cloud54.pend = setTimeout(() => Cloud54.whenIdle(fn), 2000);
  },
  // why：'save' = 剛存檔（v106：預設），'tick' = 每 30 秒的例行檢查
  // v205：剛存檔的那一次還在排隊時，例行檢查不要把它換掉（例行檢查要隔比較久才傳）
  poke(ms, why) {
    const w = why || 'save';
    if (w === 'tick' && Cloud54.timer && Cloud54.timerWhy !== 'tick') return;
    clearTimeout(Cloud54.timer);
    Cloud54.timerWhy = w;
    Cloud54.timer = setTimeout(() => { Cloud54.timer = 0; Cloud54.check(w); }, ms == null ? 1500 : ms);
  },
  // 進度有變就上傳（先不讀雲端，直接帶「雲端還是上次那一版」的條件寫入；不是的話再整個比對）
  // v106：回傳 'same'（雲端已經是這份）、'ok'、'offline'、'wait'（排隊中）、'hold'、'fail'、'sync'（改走整個比對）
  async check(why) {
    if (!Cloud54.user) return 'nouser';
    if (Cloud54.hold) return 'hold';
    if (Cloud54.busy) { Cloud54.again = true; return 'wait'; }
    const m = Cloud54.meta(), local = Cloud54.collect(), uid = Cloud54.user.uid;
    if (m.uid === uid && m.h === local.h) { if (m.pend) { Cloud54.setMeta({ pend: 0 }); Cloud54.refresh(); } return 'same'; }
    if (m.uid === uid) Cloud54.setMeta({ lt: Date.now(), pend: m.pend || Date.now() });
    if (!Cloud54.online()) {
      // 沒網路：先把要送的內容準備好，等連上網（online 事件）再送
      Cloud54.st = 'net'; Cloud54.refresh();
      if (!local.empty && m.uid === uid && m.synced) Cloud54.bodyOf(local).catch(() => { });
      return 'offline';
    }
    if (local.empty || m.uid !== uid || !m.synced) { await Cloud54.sync(why); return 'sync'; }
    const gap = why === 'force' || why === 'hide' || why === 'online' ? 0 : why === 'save' ? Cloud54.GAP_SAVE : Cloud54.GAP;
    const wait = gap - (Date.now() - Cloud54.lastPut);
    if (wait > 0) { Cloud54.bodyOf(local).catch(() => { }); Cloud54.poke(wait + 200, why); return 'wait'; }   // 先準備好，等的時候關頁也送得出去
    Cloud54.busy = true; Cloud54.st = 'sync'; Cloud54.refresh();
    try {
      const body = await Cloud54.bodyOf(local);
      Cloud54.tried(local.h);
      const upd = await Cloud54.put(Cloud54.mainPath(), body, m.upd || 'new', why === 'hide');
      Cloud54.done(upd, local.h);
    } catch (e) {
      Cloud54.busy = false;
      if (e.conflict) { await Cloud54.sync('conflict'); return 'sync'; }
      Cloud54.fail(e);
      return 'fail';
    }
    Cloud54.busy = false;
    if (Cloud54.again) { Cloud54.again = false; Cloud54.poke(1000); }
    return 'ok';
  },
  done(upd, h) {
    const o = { uid: Cloud54.user.uid, upd: upd || null, h, synced: true, at: Date.now() };
    // v106：傳上去的就是這台現在的進度，才把「待上傳」清掉
    try { if (Cloud54.collect().h === h) o.pend = 0; } catch (e) { Dbg.err(e); }
    Cloud54.setMeta(o);
    Cloud54.seen = true;
    Cloud54.lastPut = Date.now(); Cloud54.st = 'ok'; Cloud54.err = ''; Cloud54.failN = 0; Cloud54.waitTo = 0;
    Cloud54.refresh();
  },
  // 連不上時越等越久再試：1、2、4、8 分鐘……最多 10 分鐘（每 30 秒的例行檢查也會等到這個時間）
  // v106：存檔、連上網、回到前景時不等這個時間，馬上再試
  fail(e) {
    Cloud54.st = 'err'; Cloud54.err = String((e && e.message) || e || '');
    if (Cloud54.failN++ === 0 && !Cloud54.quiet && typeof UI !== 'undefined') UI.toast('雲端存檔暫時連不上，進度已存在這台裝置，連上後會自動補傳', 'bad');
    Cloud54.refresh();
    const wait = Math.min(600000, 60000 * Math.pow(2, Cloud54.failN - 1));
    Cloud54.waitTo = Date.now() + wait;
    Cloud54.poke(wait);
  },
  async sync(why) {
    await Store210.ready;   // v210：這台裝置的兩份存檔先比完，才知道這台是哪一份
    if (!Cloud54.user) return;
    if (Cloud54.busy) { Cloud54.again = true; return; }
    if (!Cloud54.online()) { Cloud54.st = 'net'; Cloud54.refresh(); return; }   // v106：連上網（online 事件）再來
    Cloud54.busy = true; Cloud54.st = 'sync'; Cloud54.refresh();
    try {
      const uid = Cloud54.user.uid;
      const remote = await Cloud54.get(Cloud54.mainPath());
      const local = Cloud54.collect(), m = Cloud54.meta(), same = m.uid === uid && m.synced;
      // v133：剛換成雲端存檔、重新整理回來。這台的存檔跟換進去的不一樣，表示重新整理時沒存進去：
      //   第一次就等久一點再換一次；第二次還是沒存進去就停下來讓玩家選（不然會在標題畫面一直自動換、一直重新整理）
      const L = Cloud54.landed; Cloud54.landed = null;
      if (remote && L && Cloud54.fp(local.keys) !== L.h) {
        if (L.n < Cloud54.SETTLE.length) await Cloud54.pull(remote, '已換成雲端的存檔', null, L.n + 1);
        else {
          // v210：這台兩個地方都留不住，就不重新整理了，直接在這一頁換成雲端的（之後的進度照樣會傳到雲端）
          if (!await Cloud54.pullHere(remote)) Cloud54.ask(remote, local, 'cloud');
        }
      } else if (!remote) {
        if (local.bare) Cloud54.done(null, local.h);
        else Cloud54.done(await Cloud54.put(Cloud54.mainPath(), await Cloud54.fieldsOf(local), 'new'), local.h);
      } else if (remote.h === local.h) {
        Cloud54.done(remote.upd, local.h);
      } else if (!local.empty && same && (m.upd === remote.upd || Cloud54.mine(remote))) {
        // 雲端還是上次同步的那份，或是這台後來送上去、只是沒收到回應的那份：這台比較新，直接傳上去
        Cloud54.tried(local.h);
        Cloud54.done(await Cloud54.put(Cloud54.mainPath(), await Cloud54.bodyOf(local), remote.upd), local.h);
      } else if (local.bare || (same && m.h === local.h)) {
        // 這台沒有新進度，雲端比較新
        // v133：剛換完存檔回來（L）就不再自動換，改成讓玩家選，免得兩邊一直來回
        if (Cloud54.atTitle() && !L) await Cloud54.pull(remote, '已載入雲端的存檔');
        else Cloud54.ask(remote, local, 'cloud');
      } else {
        Cloud54.ask(remote, local, '');
      }
    } catch (e) {
      Cloud54.busy = false;
      if (e.conflict) { Cloud54.again = false; return Cloud54.sync('again'); }
      return Cloud54.fail(e);
    }
    Cloud54.busy = false;
    if (Cloud54.again) { Cloud54.again = false; Cloud54.poke(1000); }
  },
  // v205：在標題按「繼續遊戲」「讀取存檔」時，還沒跟雲端比對完就先等一下。fn：可以接著玩了
  waiting() {
    return !!(Cloud54.meta().on && !Cloud54.seen && !Cloud54.hold && Cloud54.online() && Cloud54.ready && Cloud54.st !== 'err' && Cloud54.st !== 'net')
      && typeof Game !== 'undefined' && Game.phase === 'title';
  },
  gate(fn, go) {
    if (!Cloud54.waiting()) return fn();
    let over = false, iv = 0;
    const mine = () => document.querySelector('#modal.show .cl54-gate');
    const end = (ok) => {
      if (over) return;
      over = true; clearInterval(iv); Cloud54.goOn = false;
      if (mine()) UI.closeModal();   // 換成雲端存檔、選進度的視窗已經跳出來的話，不關它
      if (ok) fn();
    };
    Cloud54.goOn = !!go;
    UI.modal('<div class="cl54 cl54-x cl54-gate"><h3>正在確認雲端的存檔……</h3><p>看看雲端有沒有比較新的進度。</p></div>', [{ text: '不等了，直接繼續', fn: () => end(true) }], { cls: 's43-modal', noClose: true });
    const t0 = Date.now();
    iv = setInterval(() => {
      if (Cloud54.hold) return end(false);
      if (!Cloud54.waiting()) return end(true);
      if (Date.now() - t0 > Cloud54.GATE) { end(true); UI.toast('雲端還沒有回應，先用這台裝置的進度', 'bad'); }
    }, 100);
  },
  atTitle() {
    return typeof Game !== 'undefined' && Game.phase === 'title' && Cloud54.idle() && !!document.querySelector('#overlay .title-screen');
  },
  // v101：把這台的成就合進 put（要寫進這台的那組資料）裡
  mergeAchv(put) {
    if (typeof ACHV_KEY === 'undefined' || typeof Achv === 'undefined' || !Achv.merge) return;
    let mine = null; try { mine = localStorage.getItem(ACHV_KEY); } catch (e) { Dbg.err(e); }
    const m = Achv.merge(mine, put[ACHV_KEY]);
    if (m) put[ACHV_KEY] = m;
  },
  // 換成雲端的存檔，重新整理
  // v133（2026-12-17 使用者回報 iPhone 主畫面版按「用雲端的」以後整頁一直重新載入）：
  //   換好以後先等一下再重新整理（Cloud54.SETTLE），網址帶 cl54=第幾次.換進去的雜湊，回來時在 sync 核對有沒有真的存進去
  async pull(doc, msg, metaOver, n) {
    n = Number.isFinite(n) ? n : 1;
    const keys = await Cloud54.payload(doc), put = {};
    for (const [k, v] of Object.entries(keys)) if (/^yunlai_/.test(k) && !Cloud54.LOCAL_ONLY.includes(k) && typeof v === 'string') put[k] = v;
    // v101：成就不跟著換，兩邊合在一起（不然這台達成過的成就會變回沒達成，之後又跳一次通知）
    Cloud54.mergeAchv(put);
    // 整組換掉；空間不夠就還原成原本的，也先不上傳（不然會拿舊進度蓋掉雲端）
    if (!State.swapStore(put, Cloud54.keys())) {
      Cloud54.busy = false; Cloud54.hold = true; Cloud54.st = 'hold';
      if (typeof UI !== 'undefined') UI.toast('換成雲端存檔失敗了，瀏覽器的儲存空間不夠。這台裝置的進度沒有變動。', 'bad');
      Cloud54.refresh();
      return false;
    }
    // 換好了才記「已同步」：換到一半失敗的話，不能讓它以為雲端和這台一樣
    Cloud54.setMeta(Object.assign({ uid: Cloud54.user.uid, upd: doc.upd, h: Cloud54.hash(put), synced: true, at: Date.now(), lt: doc.t || Date.now(), pend: 0 }, metaOver || {}));
    Cloud54.pre = null;
    try { sessionStorage.setItem('cl54msg', msg || ''); if (Cloud54.goOn && typeof Slot63 !== 'undefined') sessionStorage.setItem(Slot63.GO, 'cloud'); } catch (e) { Dbg.err(e); }   // v205：換好以後直接接著玩（Slot63.resume）
    // 重新整理之前，遊戲別再把舊的進度寫回去（遊玩時間每秒都會存一次）；雲端這邊也先停手（關頁時不再比對、上傳）
    State.freeze();
    Cloud54.hold = true;
    const wait = Cloud54.SETTLE[Math.min(n, Cloud54.SETTLE.length) - 1];
    let url = location.pathname + location.search;
    try { const u = new URL(location.href); u.searchParams.set('cl54', n + '.' + Cloud54.fp(put)); u.hash = ''; url = u.pathname + u.search; } catch (e) { Dbg.err(e); }
    State.leave(() => setTimeout(() => location.replace(url), wait), { text: '正在換成雲端的存檔……' });   // v208：沒換過去就請玩家再試一次
  },

  // v210：不重新整理，直接在標題畫面換成雲端的存檔
  async pullHere(doc) {
    if (typeof Game === 'undefined' || Game.phase !== 'title') return false;
    const keys = await Cloud54.payload(doc), put = {};
    for (const [k, v] of Object.entries(keys)) if (/^yunlai_/.test(k) && !Cloud54.LOCAL_ONLY.includes(k) && typeof v === 'string') put[k] = v;
    Cloud54.mergeAchv(put);
    if (!State.swapStore(put, Cloud54.keys())) return false;
    Cloud54.setMeta({ uid: Cloud54.user.uid, upd: doc.upd, h: Cloud54.hash(put), synced: true, at: Date.now(), lt: doc.t || Date.now(), pend: 0 });
    Cloud54.pre = null; Cloud54.seen = true; Cloud54.st = 'ok';
    Store210.again(); Cloud54.refresh();
    UI.toast('已載入雲端的存檔', 'good');
    return true;
  },

  // ---------- 兩份進度不同：讓玩家挑 ----------
  async ask(remote, local, prefer) {
    Cloud54.hold = true; Cloud54.seen = true; Cloud54.st = 'hold'; Cloud54.refresh();
    let ri = remote.info || {};
    try { ri = Cloud54.infoOf(await Cloud54.payload(remote)); } catch (e) { Dbg.err(e, '雲端那份的摘要'); }   // v205：舊版傳上去的摘要沒有銀兩、早晚，直接看內容
    if (!Cloud54.hold) return;
    Cloud54.whenIdle(() => {
      const li = Cloud54.infoOf(local.keys), m = Cloud54.meta(), self = remote.dev === Cloud54.dev();
      // v106：照遊戲裡最後存檔的時間比，比較新的那份標出來、當成預設
      const lt = li.at || m.lt || 0, rt = ri.at || remote.t || 0;
      const head0 = prefer;
      if (prefer === '' && ((lt && rt && rt > lt) || (!li.has && ri.has))) prefer = 'cloud';
      const newer = lt && rt && lt !== rt ? (lt > rt ? 'local' : 'cloud') : '';
      const head = head0 === 'cloud'
        ? `<h3>雲端有比較新的進度</h3><p>${self ? '這台裝置上次離開遊戲時，最後一段進度沒有留下來，只存到了雲端。' : '這台裝置上次同步之後沒有再玩，雲端的進度是在別的地方玩的。'}</p>`
        : `<h3>有兩份不同的進度</h3><p>${self ? '這台裝置上次離開遊戲時，最後一段進度只存到了雲端，之後又從舊的地方接著玩。' : '這台裝置和雲端各有一份進度。'}請選要用哪一份。</p>`;
      const tag = (w) => newer === w ? '（比較新）' : '';
      UI.modal(`<div class="cl54">${head}
        <div class="cl54-pick">${Cloud54.card(li, '這台裝置' + tag('local'), lt, prefer === '')}${Cloud54.card(ri, '雲端' + tag('cloud'), rt, prefer === 'cloud')}</div>
        <p class="hint">沒選的那份會留在雲端當備份，之後可以在「設定」裡換回來。</p></div>`,
        [{ text: '先不要', fn: () => { Cloud54.st = 'hold'; Cloud54.refresh(); } }]
          .concat(local.bare ? [] : [{ text: '用這台裝置的', cls: prefer === 'cloud' ? '' : 'primary', fn: () => Cloud54.keepLocal(remote) }])
          .concat([{ text: '用雲端的', cls: prefer === 'cloud' ? 'primary' : '', fn: () => Cloud54.takeCloud(remote) }]),
        { cls: 's43-modal', noClose: true });
    });
  },
  async keepLocal(remote) {
    Cloud54.hold = false; Cloud54.busy = true; Cloud54.st = 'sync'; Cloud54.refresh();
    try {
      await Cloud54.put(Cloud54.bakPath(), remote.raw);
      Cloud54.bak = undefined;
      // v101：雲端那份達成過的成就也合進這台，再一起傳上去
      try { const rk = await Cloud54.payload(remote), one = {}; if (typeof ACHV_KEY !== 'undefined' && rk[ACHV_KEY]) { one[ACHV_KEY] = rk[ACHV_KEY]; Cloud54.mergeAchv(one); localStorage.setItem(ACHV_KEY, one[ACHV_KEY]); } } catch (e) { Dbg.err(e); }
      const local = Cloud54.collect();
      Cloud54.done(await Cloud54.put(Cloud54.mainPath(), await Cloud54.fieldsOf(local), remote.upd), local.h);
      UI.toast('已把這台裝置的進度存到雲端');
    } catch (e) {
      Cloud54.busy = false;
      if (e.conflict) return Cloud54.sync('again');
      return Cloud54.fail(e);
    }
    Cloud54.busy = false;
  },
  async takeCloud(remote) {
    Cloud54.hold = false; Cloud54.busy = true; Cloud54.st = 'sync'; Cloud54.refresh();
    try {
      const local = Cloud54.collect();
      if (!local.bare) await Cloud54.put(Cloud54.bakPath(), await Cloud54.fieldsOf(local));   // 只有小紀錄就不備份，免得蓋掉真的備份
      await Cloud54.pull(remote, Game.phase === 'title' ? '已換成雲端的存檔' : '已換成雲端的存檔，按「繼續遊戲」接著玩');
    } catch (e) { Cloud54.busy = false; Cloud54.fail(e); }
  },
  card(o0, label, t, hi) {
    const o = Object.assign({}, o0);
    for (const k of ['cycle', 'day', 'play', 'clr', 'money', 'rep']) if (o[k] != null) o[k] = Number.isFinite(+o[k]) ? +o[k] : 0;   // v210：雲端附的摘要也一樣，只收數字
    const date = o.has && typeof State !== 'undefined' ? `第 ${o.day + 1} 天・${State.dateStr(o.day)}${o.night == null ? '' : o.night ? '・晚上' : '・早上'}` : '';
    const play = o.play && typeof Play42 !== 'undefined' ? Play42.fmt(o.play) : '';
    return `<div class="cl54-card ${hi ? 'hi' : ''}"><b>${label}</b>
      ${o.has ? `<span>${U.esc(o.name)}・第 ${o.cycle} 周目</span><span>${date}</span>` : '<span>沒有進行中的存檔</span>'}
      ${o.has && o.money != null ? `<span>${o.money.toLocaleString()} 文・名聲 ${(o.rep || 0).toLocaleString()}</span>` : ''}
      ${o.clr ? `<span>已走完 ${o.clr} 輪</span>` : ''}
      ${play ? `<span>遊戲時間 ${play}</span>` : ''}
      ${t ? `<small>最後存檔 ${Cloud54.when(t)}</small>` : ''}</div>`;
  },
  when(t) {
    const d = new Date(t), p = (n) => String(n).padStart(2, '0');
    return `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  },
  ago(t) {
    if (!t) return '';
    const s = (Date.now() - t) / 1000;
    if (s < 60) return '剛剛';
    if (s < 3600) return `${Math.floor(s / 60)} 分鐘前`;
    if (s < 86400) return `${Math.floor(s / 3600)} 小時前`;
    return Cloud54.when(t);
  },

  // ---------- 畫面：設定裡的「雲端存檔」 ----------
  statusText() {
    if (!Cloud54.user) return '';
    const m = Cloud54.meta();
    if (Cloud54.st === 'sync') return '同步中……';
    if (Cloud54.st === 'hold') return '有兩份不同的進度還沒選，按「立即同步」再選一次';
    if (Cloud54.st === 'err') return '暫時連不上，進度先存在這台裝置，稍後會再試';
    if (Cloud54.st === 'net') return '沒有網路，進度先存在這台裝置，連上網後會自動上傳';
    if (m.pend) return '有進度還沒傳上雲端，稍後會自動上傳';
    return m.at ?`已同步（${Cloud54.ago(m.at)}）` : '已登入';
  },
  hasPw() { return !!(Cloud54.user && Cloud54.user.providerData.some(p => p.providerId === 'password')); },
  standalone() { return !!(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)); },
  html() {
    const u = Cloud54.user;
    if (!u) {
      const loading = Cloud54.meta().on && !Cloud54.auth && !!Cloud54.ready;
      return `<div class="cl54"><h3>雲端存檔</h3>
        ${loading ? '<p class="hint">正在確認登入狀態……</p>' : `<div class="s43-row"><span>帳號</span><span class="s43-seg"><button class="btn sm" data-act="cl54google">Google 登入</button><button class="btn sm" data-act="cl54mail">電子郵件登入</button></span></div>
        <p class="hint">登入後，進度會自動存到雲端。換手機或電腦時，登入同一個帳號就能接著玩。</p>
        ${Cloud54.standalone() ? '<p class="hint">主畫面版有時跳不出 Google 登入視窗。遇到這種情況，可以先在 Safari 用 Google 登入，到「設定」設一組登入密碼，再回來這裡用電子郵件登入。</p>' : ''}`}
      </div>`;
    }
    const bak = Cloud54.bak;
    return `<div class="cl54"><h3>雲端存檔</h3>
      <div class="s43-row"><span>帳號</span><b class="cl54-em">${U.esc(u.email || '（沒有電子郵件）')}</b></div>
      <div class="s43-row"><span>狀態</span><span class="cl54-st">${Cloud54.statusText()}</span></div>
      <div class="s43-row"><span></span><span class="s43-seg"><button class="btn sm" data-act="cl54sync">立即同步</button>${Cloud54.hasPw() ? '' : '<button class="btn sm" data-act="cl54pw">設定登入密碼</button>'}<button class="btn sm" data-act="cl54out">登出</button></span></div>
      ${Cloud54.hasPw() ? '' : '<p class="hint">設了登入密碼，在不能用 Google 登入的地方（例如 iPhone 主畫面版）也能用電子郵件登入。</p>'}
      ${bak ? `<div class="s43-row"><span>備份</span><span class="cl54-bak">${Cloud54.bakText(bak)}</span><button class="btn sm" data-act="cl54bak">換回這份</button></div>
      <p class="hint">上次選進度時沒選的那一份。</p>` : ''}
    </div>`;
  },
  bakText(b) {
    const o = b.info || {};
    const s = o.has ? `${U.esc(o.name)}・第 ${o.cycle} 周目・${typeof State !== 'undefined' ? State.dateStr(o.day) : ''}` : '沒有進行中的存檔';
    return `${s}${b.t ? `（${Cloud54.when(b.t)}）` : ''}`;
  },
  refresh() {
    if (typeof document === 'undefined') return;
    const b = document.querySelector('#modal .cl54:not(.cl54-x)');
    if (b && !b.querySelector('.cl54-pick')) b.outerHTML = Cloud54.html();
    Cloud54.titleLine();
    for (const f of Cloud54.onSt) { try { f(Cloud54.st); } catch (e) { Dbg.err(e); } }   // v106：狀態小標（v106save.js）
  },
  open() {
    Cloud54.load().catch(() => Cloud54.refresh());
    UI.modal(`<div class="s43">${Cloud54.html()}</div>`, [{ text: '關閉' }], { cls: 's43-modal' });
    Cloud54.loadBak();
  },
  async loadBak() {
    if (!Cloud54.user || Cloud54.bak !== undefined) return;
    try { Cloud54.bak = await Cloud54.get(Cloud54.bakPath()); } catch (e) { Cloud54.bak = undefined; return; }
    Cloud54.refresh();
  },
  titleLine() {
    const box = document.querySelector('#overlay .title-screen .title-box');
    if (!box || box.closest('.ending')) return;
    let el = box.querySelector('.cl54-tst');
    if (!el) { const b = box.querySelector('.title-btns'); if (!b) return; b.insertAdjacentHTML('afterend', '<div class="cl54-tst"></div>'); el = box.querySelector('.cl54-tst'); }
    const u = Cloud54.user;
    el.textContent = u ? `☁ ${u.email || '已登入'}・${Cloud54.statusText()}` : (Cloud54.meta().on && !Cloud54.auth && Cloud54.ready ? '☁ 正在確認雲端存檔……' : '');
  },

  // ---------- 登入、登出、密碼 ----------
  ERR: {
    'auth/invalid-email': '電子郵件的格式不對',
    'auth/missing-email': '請填電子郵件',
    'auth/missing-password': '請填密碼',
    'auth/weak-password': '密碼至少要 6 個字',
    'auth/invalid-credential': '電子郵件或密碼不對',
    'auth/invalid-login-credentials': '電子郵件或密碼不對',
    'auth/wrong-password': '電子郵件或密碼不對',
    'auth/user-not-found': '電子郵件或密碼不對',
    'auth/email-already-in-use': '這個電子郵件已經註冊過了。請直接登入；當初如果是用 Google 登入的，請按 Google 登入',
    'auth/too-many-requests': '試太多次了，請過一陣子再試',
    'auth/network-request-failed': '連不上網路，請檢查連線',
    'auth/internal-error': '登入時連不上伺服器，請檢查網路，等一下再試',
    'auth/popup-blocked': '瀏覽器擋住了登入視窗，請允許這個網站跳出視窗後再按一次',
    'auth/operation-not-supported-in-this-environment': '這裡不能用 Google 登入，請改用電子郵件登入',
    'auth/web-storage-unsupported': '這個瀏覽器不能保存登入狀態，請關掉無痕模式再試',
    'auth/unauthorized-domain': '這個網址還不能登入',
    'auth/requires-recent-login': '登入太久了，請先登出再登入一次，然後再設定密碼',
    'auth/provider-already-linked': '已經設定過密碼了',
    'auth/credential-already-in-use': '這個電子郵件已經被另一個帳號用了',
    'auth/user-disabled': '這個帳號已經停用',
  },
  errText(e) {
    const c = e && e.code;
    if (!Cloud54.online() && (!c || /network|internal-error/.test(c))) return '現在沒有網路，連上網以後再登入一次';   // v203
    return Cloud54.ERR[c] || `登入失敗${c ? `（${c}）` : ''}`;
  },
  google() {
    if (!Cloud54.auth) { Cloud54.load().then(() => UI.toast('準備好了，請再按一次 Google 登入'), (e) => UI.toast('登入元件載入失敗，請檢查網路', 'bad')); return; }
    const p = new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({ prompt: 'select_account' });
    Cloud54.auth.signInWithPopup(p).then(() => UI.toast('已登入'), (e) => {
      if (e && (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request')) return;
      UI.toast(Cloud54.errText(e), 'bad');
    });
  },
  mailBox() {
    Cloud54.load().catch(() => { });
    UI.modal(`<div class="cl54 cl54-x cl54-form"><h3>用電子郵件登入</h3>
      <p class="hint">第一次用請按「註冊」。</p>
      <label>電子郵件<input id="cl54-em" type="email" autocomplete="username" inputmode="email" spellcheck="false"></label>
      <label>密碼（至少 6 個字）<input id="cl54-pw" type="password" autocomplete="current-password"></label>
      <p class="cl54-err red"></p></div>`,
      [{ text: '取消' }, { text: '忘記密碼', keep: true, fn: () => Cloud54.mail('reset') }, { text: '註冊', keep: true, fn: () => Cloud54.mail('new') }, { text: '登入', cls: 'primary', keep: true, fn: () => Cloud54.mail('in') }],
      { cls: 's43-modal' });
    setTimeout(() => {
      const em = document.getElementById('cl54-em'), pw = document.getElementById('cl54-pw');
      for (const i of [em, pw]) if (i) i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); Cloud54.mail('in'); } });
      if (em) em.focus();
    }, 50);
  },
  async mail(mode) {
    const em = (document.getElementById('cl54-em') || {}).value || '', pw = (document.getElementById('cl54-pw') || {}).value || '';
    const out = document.querySelector('#modal .cl54-err');
    const say = (t, ok) => { if (out) { out.textContent = t; out.classList.toggle('red', !ok); } };
    try {
      say('請稍候……', true);
      const auth = await Cloud54.load();
      if (mode === 'reset') {
        if (!em.trim()) return say('請先填電子郵件');
        await auth.sendPasswordResetEmail(em.trim());
        return say('如果這個電子郵件有註冊過，會收到一封重設密碼的信。', true);
      }
      if (mode === 'new') await auth.createUserWithEmailAndPassword(em.trim(), pw);
      else await auth.signInWithEmailAndPassword(em.trim(), pw);
      UI.closeModal();
      UI.toast(mode === 'new' ? '已註冊並登入' : '已登入');
    } catch (e) { say(Cloud54.errText(e)); }
  },
  pwBox() {
    const u = Cloud54.user; if (!u) return;
    UI.modal(`<div class="cl54 cl54-x cl54-form"><h3>設定登入密碼</h3>
      <p>之後也可以用 <b>${U.esc(u.email || '')}</b> 加這組密碼登入同一個帳號。</p>
      <input type="email" autocomplete="username" value="${U.esc(u.email || '')}" hidden>
      <label>密碼（至少 6 個字）<input id="cl54-pw" type="password" autocomplete="new-password"></label>
      <p class="cl54-err red"></p></div>`,
      [{ text: '取消' }, { text: '設定', cls: 'primary', keep: true, fn: () => Cloud54.setPw() }], { cls: 's43-modal' });
    setTimeout(() => { const pw = document.getElementById('cl54-pw'); if (pw) { pw.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); Cloud54.setPw(); } }); pw.focus(); } }, 50);
  },
  async setPw() {
    const u = Cloud54.user, pw = (document.getElementById('cl54-pw') || {}).value || '';
    const out = document.querySelector('#modal .cl54-err');
    try {
      if (!u || !u.email) throw { code: 'auth/missing-email' };
      await u.linkWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, pw));
      UI.closeModal(); UI.toast('已設定登入密碼');
    } catch (e) { if (out) out.textContent = Cloud54.errText(e); }
  },
  signOut() {
    UI.confirm('要登出雲端存檔嗎？這台裝置上的進度會留著，只是不再自動同步。', async () => {
      try { await Cloud54.check('hide'); } catch (e) { Dbg.err(e); }
      try { if (Cloud54.auth) await Cloud54.auth.signOut(); } catch (e) { Dbg.err(e); }
      Cloud54.user = null; Cloud54.hold = false; Cloud54.bak = undefined;
      try { localStorage.removeItem(Cloud54.META); } catch (e) { Dbg.err(e); }
      Cloud54.titleLine();
      UI.toast('已登出');
    }, '登出');
  },
  syncNow() {
    if (!Cloud54.user) return;
    Cloud54.hold = false;
    Cloud54.sync('manual');
  },

  // ---------- v106：切到背景、關頁 ----------
  // 背景裡的程式隨時會被停住，所以不能先等權杖或壓縮：用事先準備好的內容和權杖，當場用 keepalive 送出
  // 準備不好（內容太大、權杖快到期、還沒跟雲端比對過）就照舊試一次，送不出去的話，下次開遊戲會自動補傳
  hide() {
    if (!Cloud54.user || Cloud54.hold) return 'skip';
    let local; try { local = Cloud54.collect(); } catch (e) { return 'skip'; }
    const m = Cloud54.meta(), uid = Cloud54.user.uid;
    if (m.uid === uid && m.h === local.h) return 'same';
    if (m.uid === uid) Cloud54.setMeta({ lt: Date.now(), pend: m.pend || Date.now() });
    if (!Cloud54.online()) return 'offline';
    const p = Cloud54.pre;
    if (!local.empty && m.uid === uid && m.synced && p && p.uid === uid && p.h === local.h && p.body.length < Cloud54.KEEP
      && Cloud54.tok && Cloud54.tokExp - Date.now() > 120000 && typeof fetch === 'function') {
      if (Cloud54.sentH === local.h) return 'sent';
      Cloud54.sentH = local.h;
      Cloud54.tried(local.h);
      try {
        fetch(Cloud54.url(Cloud54.mainPath()) + Cloud54.preQ(m.upd || 'new'), {
          method: 'PATCH', keepalive: true, body: p.body,
          headers: { Authorization: 'Bearer ' + Cloud54.tok, 'Content-Type': 'application/json' },
        }).then(r => r.ok ? r.json().then(d => { if (Cloud54.user && Cloud54.user.uid === uid) Cloud54.done(d.updateTime, local.h); }) : null).catch(() => { });
        return 'beacon';
      } catch (e) { Dbg.err(e); }
    }
    Cloud54.check('hide');
    return 'try';
  },

  // ---------- v106：手動存檔用：馬上上傳，再讀回雲端確認 ----------
  // step(k)：'wait' 等前一次上傳、'up' 上傳中、'verify' 確認中
  async flush(step) {
    const say = (k) => { try { if (step) step(k); } catch (e) { Dbg.err(e); } };
    const nap = (ms) => new Promise(r => setTimeout(r, ms));
    if (!Cloud54.user) return 'nouser';
    if (!Cloud54.online()) { Cloud54.check('save'); return 'offline'; }
    if (Cloud54.hold) return 'hold';
    say('wait');
    for (let i = 0; i < 150 && Cloud54.busy; i++) await nap(200);
    Cloud54.failN = 0; Cloud54.waitTo = 0; Cloud54.quiet = true;
    try {
      say('up');
      await Cloud54.check('force');
      for (let i = 0; i < 150 && Cloud54.busy; i++) await nap(200);
      if (Cloud54.hold) return 'hold';
      if (!Cloud54.user) return 'nouser';
      const uid = Cloud54.user.uid, local = Cloud54.collect(), m = Cloud54.meta();
      if (!(m.uid === uid && m.synced && m.h === local.h)) return Cloud54.online() ? 'fail' : 'offline';
      say('verify');
      const doc = await Cloud54.get(Cloud54.mainPath());
      // 讀回來的不是剛送的那份：當成還沒同步，下次會重新比對
      if (!doc || doc.h !== local.h) { Cloud54.setMeta({ pend: m.pend || Date.now(), h: null }); Cloud54.poke(1000); return 'fail'; }
      return 'ok';
    } catch (e) {
      if (Cloud54.st !== 'err') Cloud54.fail(e);
      return Cloud54.online() ? 'fail' : 'offline';
    } finally { Cloud54.quiet = false; }
  },
  restoreBak() {
    const b = Cloud54.bak; if (!b || !Cloud54.user) return;
    UI.confirm(`要換回備份的進度（${Cloud54.bakText(b)}）嗎？<br>目前的進度會改存成備份。`, async () => {
      try {
        Cloud54.busy = true; Cloud54.hold = true;
        const cur = await Cloud54.get(Cloud54.mainPath());
        const local = Cloud54.collect();
        await Cloud54.put(Cloud54.bakPath(), await Cloud54.fieldsOf(local));
        // 重新整理後會把備份的內容當成「這台的新進度」傳上雲端
        await Cloud54.pull(b, '已換回備份的進度', { upd: cur ? cur.upd : null, h: 'restore', synced: true });
      } catch (e) { Cloud54.busy = false; Cloud54.hold = false; Cloud54.fail(e); }
    }, '換回這份');
  },
};

(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  // 設定視窗多一段「雲端存檔」
  if (typeof Set43 !== 'undefined') {
    const h0 = Layers.below('Set43.html', 'v54cloud', Set43);
    Layers.add('Set43.html', 'v54cloud', function () { return h0.apply(this, arguments).replace(/<\/div>\s*$/, Cloud54.html() + '</div>'); }, Set43);
    // 先把登入元件載好：按 Google 登入時要立刻跳視窗，不然會被瀏覽器擋
    const o0 = Layers.below('Set43.open', 'v54cloud', Set43);
    Layers.add('Set43.open', 'v54cloud', function () { const r = o0.apply(this, arguments); Cloud54.load().catch(() => Cloud54.refresh()); Cloud54.loadBak(); return r; }, Set43);
  }

  // 標題畫面：「雲端存檔」按鈕和狀態
  if (typeof Game !== 'undefined' && Game.showTitle) {
    const t0 = Layers.below('Game.showTitle', 'v54cloud', Game);
    Layers.add('Game.showTitle', 'v54cloud', function () {
      const r = t0.apply(this, arguments);
      try {
        const c = document.querySelector('#overlay .title-btns [data-act="continue"]');
        if (c && !document.querySelector('#overlay [data-act="cl54open"]')) c.insertAdjacentHTML('afterend', '<button class="btn big" data-act="cl54open">☁ 雲端存檔</button>');
        Cloud54.titleLine();
      } catch (e) { Dbg.err(e); }
      return r;
    }, Game);
  }

  // 存檔後提醒檢查
  if (typeof State !== 'undefined' && State.save) {
    const s0 = Layers.below('State.save', 'v54cloud', State);
    Layers.add('State.save', 'v54cloud', function () { const r = s0.apply(this, arguments); Cloud54.poke(1500, 'save'); return r; }, State);
  }

  UI.onAct(['cl54open', 'cl54google', 'cl54mail', 'cl54sync', 'cl54out', 'cl54pw', 'cl54bak'], function (a, ds, _el, next) {
    switch (a) {
      case 'cl54open': return Cloud54.open();
      case 'cl54google': return Cloud54.google();
      case 'cl54mail': return Cloud54.mailBox();
      case 'cl54sync': return Cloud54.syncNow();
      case 'cl54out': return Cloud54.signOut();
      case 'cl54pw': return Cloud54.pwBox();
      case 'cl54bak': return Cloud54.restoreBak();
    }
    return next();
  }, 'v54cloud.js');

  setInterval(() => { Cloud54.freshTok(); if (Date.now() >= (Cloud54.waitTo || 0)) Cloud54.poke(0, 'tick'); }, 30000);
  // v106：切到背景、關頁時用 Cloud54.hide()（事先準備好的內容當場送出）；v106save.js 會在這之前先存一次本機
  document.addEventListener('visibilitychange', () => {
    if (!Cloud54.user) return;
    if (document.visibilityState === 'hidden') Cloud54.hide();
    else if (!Cloud54.hold) { if (Game.phase === 'title') Cloud54.seen = false; Cloud54.failN = 0; Cloud54.waitTo = 0; Cloud54.sync('back'); }
  });
  window.addEventListener('pagehide', () => { if (Cloud54.user) Cloud54.hide(); });
  // v106：網路恢復就把這台還沒傳上去的進度補傳
  window.addEventListener('online', () => { if (!Cloud54.user) return; Cloud54.failN = 0; Cloud54.waitTo = 0; if (Cloud54.st === 'net') Cloud54.st = 'ok'; Cloud54.poke(800, 'online'); });
  window.addEventListener('offline', () => { if (Cloud54.user) { Cloud54.st = 'net'; Cloud54.refresh(); } });

  // v133：剛換成雲端存檔、重新整理回來：記下網址裡的 cl54（第幾次.換進去的雜湊），再從網址拿掉
  try {
    const u = new URL(location.href), v = u.searchParams.get('cl54');
    if (v) {
      const i = v.indexOf('.'), n = parseInt(v.slice(0, i), 10);
      if (i > 0 && Number.isFinite(n)) Cloud54.landed = { n, h: v.slice(i + 1) };
      u.searchParams.delete('cl54');
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    }
  } catch (e) { Dbg.err(e); }
  const boot = () => {
    let msg = null; try { msg = sessionStorage.getItem('cl54msg'); sessionStorage.removeItem('cl54msg'); } catch (e) { Dbg.err(e); }
    if (msg && typeof UI !== 'undefined') setTimeout(() => UI.toast('☁ ' + msg, 'good'), 600);
    if (Cloud54.meta().on) { Cloud54.load().catch(() => { Cloud54.titleLine(); }); Cloud54.titleLine(); }
  };
  if (document.readyState === 'complete') boot(); else Boot.onLoad(boot);
})();
