// 用途：遊戲狀態 G、存檔、日期與每日推進（v104：`lodgerName(type, look)` 照外觀的稱呼 `look.t`，住客開口第一句先問 `State.lodgerLines`，在 v104guest.js）
// ============================================================
//  遊戲狀態、存檔、日期與每日推進
// ============================================================

const SAVE_KEY = 'yunlai_inn_save_v1';
const SAVE_BAD_KEY = 'yunlai_inn_save_v1_bad';   // 讀不出來的存檔備份（不上傳雲端）
const SAVE_VER = 8;
let G = null;

// ===== [v210store] 存檔同時留兩份：localStorage 之外再寫一份 IndexedDB =====
// 用途：iPhone 的瀏覽器會先收下存檔、過幾毫秒又整個退回原本的內容，也不報錯（WebKit 的錯誤 322337：反覆改寫超過 1 KB 的內容就會碰到）。
//   作者 2026-12-24、12-25 三次「顯示上傳成功，存檔卻沒有更新」。這裡接在最底層，其他程式照常用 localStorage 就好：
//   ・寫：localStorage 和 IndexedDB 都寫。這一頁寫過的內容記在 mem，之後讀到的一律是最後寫的那份，上傳雲端也是
//   ・開遊戲：兩邊比對，用比較新的那一份補另一邊（check）。比完（ready）才收掉載入畫面、才跟雲端比對
//   ・換頁之前先等 IndexedDB 寫完（State.leave）
//   ・放在這裡（不是 sys 包）是因為要比所有讀寫存檔的程式先跑
const Store210 = {
  DB: 'inn_store210', ST: 'kv',
  STAMP: 'inn_store210_n',   // localStorage 裡每一筆是什麼時候寫的、內容的指紋：比對哪一邊比較新
  SKIP: ['yunlai_bgm', 'yunlai_bgm_files', 'yunlai_set43', 'yunlai_play42'],   // 設定、每 10 秒寫一次的遊戲時間：掉了也沒關係
  WAIT: 5000,                // 開遊戲時最多等多久
  mem: new Map(), todo: new Map(), safe: new Map(),   // 這一頁寫過的（null＝刪掉）｜還沒寫進 IndexedDB 的｜IndexedDB 已經收下的
  raw: null, db: null, at: {}, n: 0, t: 0, fails: 0, last: Promise.resolve(false), ready: Promise.resolve(), fixed: 0,

  has(k) { return /^(yunlai_|inncloud54)/.test(k) && !Store210.SKIP.includes(k); },
  fp(v) { if (v == null) return '-'; let h = 0x811c9dc5; for (let i = 0; i < v.length; i++) { h ^= v.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); },
  install() {
    if (typeof window === 'undefined' || typeof Storage === 'undefined') return;
    const S = Store210, P = Storage.prototype, gi = P.getItem, si = P.setItem, ri = P.removeItem;
    let ls = null; try { ls = window.localStorage; } catch (e) { return; }
    if (!(ls instanceof Storage)) return;
    S.raw = { get: (k) => gi.call(ls, k), set: (k, v) => si.call(ls, k, v), del: (k) => ri.call(ls, k) };
    try { S.at = JSON.parse(S.raw.get(S.STAMP) || '{}') || {}; } catch (e) { S.at = {}; }
    P.getItem = function (k) { return this === ls && S.mem.has(String(k)) ? S.mem.get(String(k)) : gi.apply(this, arguments); };
    P.setItem = function (k, v) {
      const r = si.apply(this, arguments);   // 空間不夠會在這裡丟出錯誤，照舊由寫的人處理
      if (this === ls && S.has(String(k))) S.put(String(k), String(v));
      return r;
    };
    P.removeItem = function (k) {
      const r = ri.apply(this, arguments);
      if (this === ls && S.has(String(k))) S.put(String(k), null);
      return r;
    };
    // 別的分頁寫了新的：這一頁跟著用新的
    window.addEventListener('storage', (e) => {
      if (e.storageArea !== ls) return;
      if (e.key == null) { S.mem.clear(); S.todo.clear(); } else if (S.has(e.key)) { S.mem.delete(e.key); S.todo.delete(e.key); }
    });
    window.addEventListener('pagehide', () => { S.flush(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') S.flush(); });
    S.ready = Promise.race([S.check().catch((e) => { Dbg.err(e, '存檔兩邊比對'); }), new Promise((r) => setTimeout(r, S.WAIT))]);
  },
  put(k, v) {
    const S = Store210;
    S.n = Math.max(S.n + 1, Date.now());
    S.mem.set(k, v); S.todo.set(k, { v, n: S.n });
    S.stamp(k, v, S.n); S.saveStamp();
    if (!S.t) S.t = setTimeout(S.flush, 60);
  },
  stamp(k, v, n) { Store210.at[k] = [n, Store210.fp(v)]; },
  saveStamp() { try { Store210.raw.set(Store210.STAMP, JSON.stringify(Store210.at)); } catch (e) { Dbg.err(e); } },

  open() {
    const S = Store210;
    if (S.opening) return S.opening;
    return (S.opening = new Promise((ok) => {
      try {
        if (typeof indexedDB === 'undefined') return ok(null);
        const q = indexedDB.open(S.DB, 1);
        q.onupgradeneeded = () => { q.result.createObjectStore(S.ST); };
        q.onsuccess = () => { S.db = q.result; S.db.onclose = () => { S.db = null; S.opening = null; }; ok(S.db); };
        q.onerror = q.onblocked = () => { S.opening = null; ok(null); };
      } catch (e) { S.opening = null; Dbg.err(e); ok(null); }
    }));
  },
  // 把還沒寫的寫進 IndexedDB。寫不進去就留著，晚一點連同資料庫重新打開再試。回傳有沒有全部寫好
  flush() {
    const S = Store210;
    clearTimeout(S.t); S.t = 0;
    if (!S.raw) return Promise.resolve(false);
    if (!S.todo.size) return S.last;
    const list = [...S.todo]; S.todo.clear();
    const run = async () => {
      const db = S.db || await S.open();
      const ok = !!db && await new Promise((done) => {
        try {
          const tx = db.transaction(S.ST, 'readwrite', { durability: 'strict' }), st = tx.objectStore(S.ST);
          for (const [k, x] of list) st.put({ v: x.v, n: x.n }, k);
          tx.oncomplete = () => done(true);
          tx.onerror = tx.onabort = () => done(false);
        } catch (e) { Dbg.err(e); done(false); }
      });
      if (ok) { S.fails = 0; for (const [k, x] of list) S.safe.set(k, x.v); return true; }
      for (const [k, x] of list) if (!S.todo.has(k) && S.mem.get(k) === x.v) S.todo.set(k, x);
      try { if (S.db) S.db.close(); } catch (e) { Dbg.err(e); }
      S.db = null; S.opening = null;
      if (++S.fails <= 20 && !S.t) S.t = setTimeout(S.flush, Math.min(30000, 1000 * S.fails));
      return false;
    };
    return (S.last = S.last.then(run, run));
  },

  // localStorage 這一筆是什麼時候的：存檔看裡面寫的時間，其他看指紋對不對得上
  timeOf(k, v) {
    const a = Store210.at[k];
    let t = a && a[1] === Store210.fp(v) ? a[0] : 0, m = null;
    if (v && k === SAVE_KEY) m = /"savedAt":(\d+)/.exec(v);
    else if (v && /^yunlai_slot/.test(k)) m = /^\{"v":1,"t":(\d+)/.exec(v);
    if (m) t = Math.max(t, +m[1]);
    return t;
  },
  // 開遊戲：兩邊比對，比較新的補過去
  async check() {
    const S = Store210, db = await S.open();
    if (!db) return;
    const rows = await new Promise((ok) => {
      const m = new Map(), q = db.transaction(S.ST, 'readonly').objectStore(S.ST).openCursor();
      q.onsuccess = () => { const c = q.result; if (!c) return ok(m); m.set(String(c.key), c.value); c.continue(); };
      q.onerror = () => ok(null);
    });
    if (!rows) return;
    const fix = [], names = new Set(rows.keys());
    for (const k of S.keys()) if (S.has(k)) names.add(k);
    for (const r of rows.values()) S.n = Math.max(S.n, r.n);
    for (const k of names) {
      if (S.mem.has(k)) continue;   // 這一頁剛寫過，以這一頁的為準
      const v = S.raw.get(k), r = rows.get(k), t = S.timeOf(k, v);
      if (r && r.v === v) S.safe.set(k, v);
      else if (!r || t > r.n) S.todo.set(k, { v, n: t || 1 });
      else fix.push([k, r.v, r.n]);
    }
    // 等太久、玩家已經用舊的那份開始玩了：主存檔還沒寫過就換成新的，重新整理接著玩；已經寫過的以這一頁的為準（上面跳過了）
    const live = typeof Game !== 'undefined' && Game.phase && Game.phase !== 'title';
    if (fix.length && (!live || fix.some(x => x[0] === SAVE_KEY))) {
      for (const [k, v, n] of fix) {
        S.mem.set(k, v); S.safe.set(k, v); S.stamp(k, v, n);
        try { if (v == null) S.raw.del(k); else S.raw.set(k, v); } catch (e) { Dbg.err(e); }
      }
      S.saveStamp(); S.fixed = fix.length;
      if (live) Slot63.reload(1); else S.again();
    }
    if (S.todo.size) S.flush();
  },
  // 存檔換過以後，已經讀進記憶體的小紀錄重讀，標題畫面重畫
  again() {
    if (typeof Mask !== 'undefined') Mask._met = null;
    if (typeof Regret !== 'undefined') Regret.st = null;
    if (typeof Game !== 'undefined' && Game.phase === 'title' && document.querySelector('#overlay .title-screen')) Game.showTitle();
  },
  // 現在有哪些鍵（localStorage 被退回時，以這一頁寫的為準）
  keys() {
    const s = new Set();
    for (let i = 0; i < localStorage.length; i++) s.add(localStorage.key(i));
    for (const [k, v] of Store210.mem) { if (v == null) s.delete(k); else s.add(k); }
    return [...s];
  },
  // 這一筆現在的內容，兩邊至少有一邊真的收下了嗎
  async sure(k) {
    const S = Store210;
    if (!S.raw) return true;
    const v = localStorage.getItem(k);
    if (S.raw.get(k) === v) return true;
    await S.flush();
    return S.safe.has(k) && S.safe.get(k) === v;
  },
};
Store210.install();

const U = {
  rand: (a, b) => a + Math.random() * (b - a),
  randInt: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  weighted(list) { // [[item, weight], ...]
    const tot = list.reduce((s, x) => s + x[1], 0);
    let r = Math.random() * tot;
    for (const [it, w] of list) { if ((r -= w) <= 0) return it; }
    return list[list.length - 1][0];
  },
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  n: (x) => (typeof x === 'number' && Number.isFinite(x) ? x.toLocaleString() : x),   // v217：要給人看的數字，一千以上加千分號
  esc: (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
};

const CN_NUM = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
const CN_DAY = ['', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十'];
const NIGHT_AP = 3;
// v20：夜裡的行動點和外出分開算。每個行動點花 1 小時，說話最晚到子時 24:00；外出最晚 02:00 回來
const NIGHT_START = 21 * 60, NIGHT_TALK_END = 24 * 60, NIGHT_OUT_END = 26 * 60, NIGHT_AP_MIN = 60;
// 等級上限（作者 2026-12-23）：一周目 100、二周目 140、三周目 180；四周目起，以前某一輪打倒過司歲是 200，還沒打倒過照舊 180（State.tier）。樓層、怪物的等級也照這個排（battle-11 的 LV193）
const MAX_LVS = [100, 140, 180, 200];
const MAX_LV = MAX_LVS[0];
// 升一級要的經驗：公式 25 × 強度^1.6 ÷ LV_K，再乘這裡的倍率。每一段 [從幾級起, 起點倍率, 終點倍率]，中間照比例
// 作者 2026-12-23：雲生每一輪大約第 95～105 天升到那一輪的滿級。倍率是電腦玩家跑出來的（docs/等級上限與戰鬥重新平衡-2026-12-23.md）
const LV_EXP = [[1, 0.68, 0.73], [100, 1.08, 1.2], [140, 0.68, 0.71], [180, 1.8, 1.9]];
// 戰鬥公式用「強度」lvPow（Lv1 是 1、Lv99 是 20，等於很舊的版本的等級），等級 = 1 + (強度 − 1) × LV_K
const LV_K = 98 / 19;
const GATHER_XP = { day: 18, req: 0.3, hurt: 0.5 };   // v241：採集的經驗，一天 day ＋ 建議能力 × req（State.gatherXp）
const LV_STEP = 8;                                   // 深入下一層：隊伍平均等級需達「建議等級 − 8」（v25：原本 − 10）
const lvPow = (lv) => 1 + (lv - 1) / LV_K;

const State = {
  newGame(playerName) {
    const g = {
      ver: SAVE_VER, lv193: 1,
      playerName: playerName || '雲生',
      gender: 'm',
      rp66L: 'g' + Date.now().toString(36),   // v121：這一份進度的代號，圖鑑的頭目重播只認同一份進度的紀錄（v66replay）；進下一輪會換回上一輪的
      bestiary: {},
      day: 0,
      money: 500,
      rep: 0,
      innLevel: 1,
      decor: {}, v35lift: 1,
      tools: [],
      equip: { cook: [], waiter: [], desk: [], cleaner: [], farm: [], gather: [] },   // v158：gather 是外出頁的採集道具
      stone: 0,
      curios: [],
      stock: { rice: 6, flour: 8, veg: 8, tofu: 5, egg: 8, pork: 4, chili: 2, tea: 6 },   // v147：開店的湯要用蛋，蛋 6 → 8；辣椒 4 → 2
      recipes: {},
      menu: ['noodle', 'friedrice', 'tofusoup', 'tea'],
      companions: {},
      farm: [],
      expeditions: [],
      flags: {},
      rumors: [],
      weather: 'sunny',
      market: null,
      duelDays: {},
      duelResults: {},
      stats: { served: 0, revenue: 0, bestDay: 0, duelsWon: 0, duelsLost: 0, lost: 0, discovered: 0, lodgers: 0, checkouts: 0, outings: 0 },
      history: [],
      nightAP: NIGHT_AP, nightMin: 0,
      outedTonight: false,
      chattedToday: {},
      lastResult: null,
      // 住宿
      rooms: [],
      roomsExtra: 0,
      lodgers: [],
      lodgerSeq: 0,
      bookings: 0,
      // 延後發生的事、暫時加成
      pending: [],
      buffs: [],
      // 夜間探索：各地區最深到達層數、事件旗標、已擊敗的頭目
      dungeon: { reach: {}, flags: { mineRats: 1 }, bosses: {}, seen: {} }, exploredTonight: [],
      // 劇情：功能解鎖、劇情進度、戀人、暫離與離開的夥計
      unlocks: { explore: false, farm: false, research: false },
      story: { seen: {}, done: {}, newTab: {}, news: 0 },
      partner: null, away: {}, left: {},
      // v6：戰鬥藥品、自動補血比例、祕境傳聞、來投宿的傳說人物
      potions: { salve: 3 }, healAt: 0.5, tactic: 'balanced', mapRumors: {}, xiaTold: null, visitors: [],
      mqLen245: 1,   // 專屬支線已經是補到五步的編號（讀檔見 migrate）
    };
    START_RECIPES.forEach(id => g.recipes[id] = { mastery: 0, cooked: 0 });
    State.addCompanion(g, 'player');
    State.addCompanion(g, 'lian');
    State.addCompanion(g, 'qing');
    g.companions.player.job = 'desk';
    g.companions.lian.job = 'cook';
    g.companions.qing.job = 'waiter';
    for (let i = 0; i < INN_LEVELS[1].plots; i++) g.farm.push({ crop: null, progress: 0 });
    // 每月踢館日
    for (let m = 1; m <= 12; m++) g.duelDays[m] = m === 12 ? 9 : U.randInt(m === 8 || m === 11 ? 5 : 3, 8);   // v245：八月、十一月的壓軸要用到行商賣的東西，行商初四才來
    State.syncRooms(g);
    return g;
  },

  addCompanion(g, id) {
    const def = COMPANIONS[id];
    if (typeof Mask !== 'undefined' && typeof G !== 'undefined' && G && g === G && !Mask.known(id)) Mask.fresh[id] = G.day;   // v243：加入以前還不知道名字的人，說出名字以前照樣寫「？？」
    g.companions[id] = {
      id, attr: { ...def.attr }, aff: id === 'player' ? 0 : 20, stamina: Math.round(100 + (lvPow(def.lv || 1) - 1) * 5), v7: 1,
      job: 'rest', bonds: 0, joinedDay: g.day, giftedToday: false, specExtra: [], lv: def.lv || 1, exp: 0,
    };
  },

  // 舊存檔升級
  migrate(g) {
    // v130：冶煉出來的裝備（id「原本~編號」）先登記進 WEAPONS／ARMORS／TRINKETS（inn-06 的 Forge.vreg）
    if (typeof Forge !== 'undefined' && Forge.vreg) { try { Forge.vreg(g); } catch (e) { Dbg.err(e); } }
    if (g.ver === 1) {
      g.equip = { cook: [], waiter: [], desk: [], cleaner: [], farm: [] };
      g.tools = (g.tools || []).filter(t => TOOLS[t]);
      for (const t of g.tools) { const j = TOOLS[t].job; if (g.equip[j].length < 3) g.equip[j].push(t); }
      g.stone = 0; g.curios = []; g.rooms = []; g.roomsExtra = 0; g.lodgers = []; g.lodgerSeq = 0; g.bookings = 0;
      g.pending = []; g.buffs = []; g.outedTonight = false;
      for (const id in g.companions) {
        const c = g.companions[id];
        c.specExtra = [];
        const be = BOND_EVENTS[id];
        if (be) for (let i = 0; i < c.bonds; i++) if (be[i].reward && be[i].reward.spec) c.specExtra.push(be[i].reward.spec);
      }
      g.stats.checkouts = g.stats.checkouts || 0;
      g.stats.outings = g.stats.outings || 0;
      g.ver = 2;
    }
    if (g.ver === 2) {
      for (const id in g.companions) {
        const c = g.companions[id];
        if (c.lv == null) { c.lv = (COMPANIONS[id] && COMPANIONS[id].lv) || 1; c.exp = 0; c.v7 = 1; }
      }
      g.dungeon = g.dungeon || { reach: {}, flags: {}, bosses: {} };
      g.ver = 3;
    }
    if (g.ver === 3) {
      // v4（劇情版）：舊存檔直接開放所有功能，已過的固定劇情視為看過，固定加入的夥伴補上
      g.unlocks = { explore: true, farm: true, research: true };
      g.story = { seen: {}, done: {}, newTab: {}, news: 0 };
      g.partner = null; g.away = {}; g.left = {};
      g.dungeon.seen = g.dungeon.seen || {};
      const prevG = G; G = g;
      try {
      for (const def of STORY_DAYS) if (def.day != null && def.day < g.day) g.story.seen[def.id] = true;
      ['m1_duel', 'm1_file', 'qing_choice'].forEach(k => g.story.seen[k] = true);
      // 新版固定加入日已過：鐵山、青苗、白墨直接補上（舊版加入日期較晚）
      if (g.day > SD(1, 3)) Story.join('shan');
      if (g.day > SD(1, 5)) Story.join('miao');
      if (g.day > SD(1, 8)) Story.join('mo');
      if (g.day > SD(2, 3)) Story.set('m1Start');
      if (g.day > SD(2, 8)) { Story.set('m2Start'); Story.join('shenyan'); }
      if (g.day > SD(4, 6)) { Story.set('m3Start'); Story.join('jiu'); }
      if (g.day > SD(6, 4)) { Story.join('jinling'); Story.set('m1Ledger'); Story.set('m1Hunt'); }
      if (g.duelResults[3]) Story.set('m1Duel');
      if (g.duelResults[8] === 'win') Story.set('m1File');
      Story.set('qingChoice', 'stay');
      for (const q of QUESTS) if (q.started()) q.steps.forEach((s, i) => { if (s.done()) g.story.done[q.id + ':' + i] = true; });
      } finally { G = prevG; }
      g.ver = 4;
    }
    if (g.ver === 4) {
      // v6：藥品、自動戰鬥、祕境、劇情解鎖提示
      g.potions = g.potions || { salve: 3 }; g.healAt = g.healAt || 0.5; g.tactic = g.tactic || 'balanced'; g.mapRumors = g.mapRumors || {}; g.visitors = g.visitors || [];
      const prevG = G; G = g;
      try {
      if (!g.dungeon.flags.qingChoice && g.companions.qing && g.day > SD(1, 10) + 3) g.dungeon.flags.qingChoice = 'stay'; // 舊版錯過了一月初十的選擇：維持留下
      if (g.dungeon.flags.qingChoice) g.dungeon.flags.qingMono = true;
      g.story.qOpen = g.story.qOpen || {};
      for (const q of QUESTS) if (q.started()) g.story.qOpen[q.id] = g.day;
      if ((g.dungeon.reach.fox || 0) > 0) g.mapRumors.r_fox = g.mapRumors.r_fox || g.day;   // v159：九娘來了不再等於聽過傳聞（改從赤焰谷帶回）；去過的照舊
      g.story.mapOpen = g.story.mapOpen || {};
      if ((g.dungeon.reach.fox || 0) > 0) g.story.mapOpen['area:fox'] = g.day;
      if (g.mapRumors.r_cave == null && g.rep >= 1200) { g.mapRumors.r_cave = g.day + 1; g.story.mapOpen['loc:cave'] = g.day; }
      } finally { G = prevG; }
      g.ver = 5;
    }
    if (g.ver === 5) {
      // v7：等級換算成 1〜99（保留升級進度的比例）
      const oldNeed = (lv) => Math.round(25 * Math.pow(lv, 1.6));
      for (const id in g.companions) {
        const c = g.companions[id]; if (!c || c.v7) continue;   // 這次升級途中才補進來的夥伴已經是新等級
        c.v7 = 1;
        const frac = c.lv >= 20 ? 0 : Math.min(0.99, (c.exp || 0) / oldNeed(c.lv || 1));
        const exact = 1 + ((c.lv || 1) - 1 + frac) * LV_K;
        c.lv = Math.min(MAX_LV, Math.floor(exact));
        c.exp = c.lv >= MAX_LV ? 0 : Math.round((exact - c.lv) * State.lvNeed(c.lv));
      }
      g.pskills = g.pskills || null;
      g.ver = 6;
    }
    if (g.ver === 6) {
      // v8：主角性別、怪物圖鑑
      g.gender = g.gender || 'm';
      g.bestiary = g.bestiary || {};
      // 已打倒的頭目先記進圖鑑；去過的樓層裡的妖物算「遇過」
      for (const k in (g.dungeon && g.dungeon.bosses) || {}) if (g.dungeon.bosses[k] && ENEMIES[k]) g.bestiary[k] = { s: 1, k: 1, d: { reward: 1 }, f: g.day };
      for (const ak in (g.dungeon && g.dungeon.reach) || {}) {
        const A = DUNGEONS[ak]; if (!A) continue;
        A.floors.slice(0, (g.dungeon.reach[ak] || 0)).forEach(f => (f.enemies || []).forEach(e => { const id = Array.isArray(e) ? e[0] : e; if (ENEMIES[id] && !g.bestiary[id]) g.bestiary[id] = { s: 1, k: 0, d: {} }; }));
      }
      g.ver = 7;
    }
    if (g.ver === 7) {
      // v9：首次同行、傳說來客佔房、流霞仙島傳聞、包場
      g.firstVisit = g.firstVisit || {};
      g.hearts = g.hearts || {};
      g.banquets = g.banquets || {};
      g.mapRumors = g.mapRumors || {};
      if ((g.companions.yaoguang || g.companions.yan) && g.mapRumors.r_xia == null) g.mapRumors.r_xia = g.day;
      State.syncRooms(g);
      for (const v of g.visitors || []) if (!g.companions[v.id] && !g.rooms.some(r => r.occ === 'L:' + v.id)) { const r = g.rooms.find(x => !x.occ); if (r) { r.occ = 'L:' + v.id; r.dirty = false; } }
      g.ver = 8;
    }
    if (g.equip && !Array.isArray(g.equip.gather)) g.equip.gather = [];   // v158：外出頁的採集道具格子
    // v222（胡九娘）、v223（鐵山、姜鐵兒、白芷、呂布、海若、莫回）：帶去祕境那一步從「打贏幾場」改成走兩趟。還沒辦妥的從第一趟開始，辦妥的不用重走。{ 誰: [第幾步, 原本要打贏幾場] }
    for (const [id, [i, n]] of Object.entries({ jiu: [3, 4], shan: [3, 4], tie: [2, 5], baizhi: [2, 3], lubu: [2, 4], haire: [2, 3], mohui: [2, 3] })) {
      const s = g.mqT && g.mqT[id];
      if (s && s.i === i && s.t !== 'visit') { if (s.c < n) s.c = 0; s.t = 'visit'; }
    }
    // v245（作者 2027-01-01）：只有三、四步的專屬支線補到五步。舊存檔的步數換成新的編號：走完的照樣算走完，走到一半的接著走（剛好停在新步驟前面的會演到新的那一步）
    //   { 誰: [原本幾步, 新步驟插在原本的第幾步前面（從 0 數）…] }，MOVED 是任務跟著往後移的那幾步
    if (!g.mqLen245) {
      g.mqLen245 = 1;
      const MOVED = { miao: [3, 4], shan: [3, 4], moyu: [3, 4], hongxiao: [2, 4], laohuai: [2, 4] };
      for (const [id, [len, ...at]] of Object.entries({ lian: [4, 2], mo: [4, 3], miao: [4, 3], shan: [4, 3], moyu: [4, 3], aniu: [4, 3], sunpo: [4, 2], hongxiao: [3, 2, 2], xiaoqi: [3, 2, 2], qiushui: [3, 2, 2], laohuai: [3, 1, 2] })) {
        const n = g.mq && g.mq[id];
        if (n > 0) g.mq[id] = Math.min(n, len) + at.filter(x => x < n).length;
        const s = g.mqT && g.mqT[id], m = MOVED[id];
        if (s && m && s.i === m[0]) s.i = m[1];
      }
    }
    if (g.dungeon.flags.mineRats === undefined) g.dungeon.flags.mineRats = g.dungeon.reach.quarry ? 0 : 1;   // 礦坑第一場的老鼠：去過的舊存檔不再出現
    if (g.xiaTold === undefined) g.xiaTold = g.mapRumors && g.mapRumors.r_xia ? g.day : null;   // 流霞仙島：以前的版本一加入就說了，已經聽過的照舊去得了（isle.js 的 XiaRoute）
    State.syncRooms(g);
    return g;
  },

  save() { return State.write(G); },
  // 寫主存檔。空間不夠時先刪掉最舊的回溯點再試（主存檔優先）；真的寫不進去就提醒玩家
  write(g) {
    if (State.frozen && document.querySelector('.lv208')) return false;   // v208：正要換頁，舊的進度不寫（見 State.leave）
    let s;
    try { s = JSON.stringify(g); } catch (e) { console.error(e); State.saveFail(); return false; }
    for (let k = 0; k < 60; k++) {
      try { localStorage.setItem(SAVE_KEY, s); }
      catch (e) { if (typeof Regret !== 'undefined' && Regret.trim && Regret.trim()) continue; break; }
      if (!State.kept(SAVE_KEY, s)) { State.saveFail('lost'); return false; }
      State.saveErr = 0;
      State.watch(s);
      return true;
    }
    State.saveFail();
    return false;
  },

  // ---------- v208：寫完讀回來比對 ----------
  // 作者 2026-12-25「明明顯示上傳成功，但沒有蓋過去」：寫入被擋掉（或瀏覽器沒有收下）時 setItem 不會報錯，
  // 所以寫完一定讀回來比。沒寫進去就照實說，不能說「已存好」
  kept(k, v) { try { return localStorage.getItem(k) === v; } catch (e) { return false; } },
  // iPhone 的瀏覽器可能先收下、過一下才退回原本的內容（網頁收不到錯誤），所以過一秒再看一次主存檔。
  // v210：兩個地方都沒有留住才算（見 Store210）
  watch(v) {
    clearTimeout(State.watchT);
    State.watchT = setTimeout(async () => {
      if (State.frozen || await Store210.sure(SAVE_KEY) || !State.kept(SAVE_KEY, v)) return;
      if (typeof Save106 !== 'undefined') Save106.sig = '';   // 下一次自動存檔要重寫，不能當成沒有變
      State.saveFail('lost');
      if (typeof Badge106 !== 'undefined') Badge106.show();
    }, 1000);
    if (State.watchT && State.watchT.unref) State.watchT.unref();   // 無頭工具：不要為了這個等
  },

  // ---------- v208：離開這一頁（重新整理、換網址） ----------
  // 存檔已經換成別份、頁面還沒重新整理的這段時間，要擋住遊戲，別讓它把記憶體裡的舊進度寫回去。
  // 以前三個地方各自改掉 Storage.prototype.setItem，改了就回不來：手機網路不穩時重新整理會失敗、舊的頁面留在原地，
  // 玩家接著玩，之後每一次存檔都不見，訊息還說存好了。現在一律走 State.leave，換不過去會停下來問玩家
  frozen: false,
  LEAVE: 10000,   // 等多久還在這一頁，就當成沒換過去
  freeze() {
    State.frozen = true;
    if (State.frz) return;
    State.frz = true;
    const si = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k) { if (State.frozen && /^yunlai_/.test(String(k))) return; return si.apply(this, arguments); };
  },
  // go：真的去換頁；o.text：等的時候寫什麼；o.back、o.stay：換不過去時可以留下來接著玩（按鈕的字、按了做什麼），沒給就只能再試一次
  leave(go, o = {}) {
    const box = (h, p, b) => UI.modal(`<div class="cl54 cl54-x lv208"><h3>${h}</h3><p>${p}</p></div>`, b, { cls: 's43-modal', noClose: true });
    const off = () => typeof navigator !== 'undefined' && navigator.onLine === false;
    const run = () => {
      if (off()) return fail();   // 沒有網路就不要換，換了會變成瀏覽器的錯誤頁
      box(o.text || '正在重新整理……', '畫面會重新整理一次。', []);
      clearTimeout(State.leaveT);
      State.leaveT = setTimeout(fail, State.LEAVE);
      // v210：等存檔在 IndexedDB 那邊寫完再走（最多一秒半）
      Promise.race([Store210.flush(), new Promise((r) => setTimeout(r, 1500))]).catch((e) => { Dbg.err(e); }).then(() => { try { go(); } catch (e) { console.error(e); } });
    };
    const fail = () => box(off() ? '現在沒有網路' : '畫面沒有換過去', off() ? '重新整理要有網路。等連上網路再試一次。' : '可能是網路不穩。請確認有網路，再試一次。',
      (o.back ? [{ text: o.back, fn: () => { clearTimeout(State.leaveT); try { window.stop(); } catch (e) { Dbg.err(e); } State.frozen = false; o.stay && o.stay(); } }] : []).concat([{ text: '再試一次', cls: 'primary', fn: () => setTimeout(run, 0) }]));
    run();
  },
  failT: 0, saveWhy: '',
  // why：'lost'＝寫了沒有留住；沒給＝空間不夠
  saveFail(why) {
    State.saveErr = (State.saveErr || 0) + 1;
    State.saveWhy = why || '';
    // v205：以前只提醒第一次，之後都沒存進去也不知道；改成每隔一分鐘再提醒（手動存檔每次都提醒，畫面角落的小標也會一直寫著）
    if (why === 'lost' ? Date.now() - State.failT < 300000 : State.saveErr > 1 && Date.now() - State.failT < 60000) return;   // v210：沒有留住的提醒隔五分鐘，每次自動存檔都跳太吵
    State.failT = Date.now();
    if (typeof UI !== 'undefined' && UI.toast) UI.toast(why === 'lost' ? State.LOST : '存檔失敗了，瀏覽器的儲存空間不夠。可以刪掉用不到的手動存檔，空出一些位置。', 'bad');
  },
  LOST: '剛才的進度沒有存進這台裝置。先不要關掉遊戲，等一下再存一次。',
  // 開寶箱、吃丹藥之後補存一次。只在讀檔後能原樣接回去的時候存：準備階段，或晚上沒有外出的時候；不另留回溯點
  saveNow() {
    if (!G || typeof Game === 'undefined') return false;
    const ph = Game.phase;
    if ((ph !== 'prep' && ph !== 'night') || (typeof Explore !== 'undefined' && Explore.run)) return false;
    if (ph === 'night') G.savedPhase = 'night';
    const ok = State.write(G);
    delete G.savedPhase;
    if (ok && typeof Cloud54 !== 'undefined' && Cloud54.poke) Cloud54.poke();
    return ok;
  },
  load() {
    State.loadErr = null;
    let s = null;
    try { s = localStorage.getItem(SAVE_KEY); } catch (e) { s = null; }
    if (!s) return null;
    try {
      const g = JSON.parse(s);
      if (!g || !g.ver) throw new Error('存檔格式不對');
      if (g.ver > SAVE_VER) { State.loadErr = 'newer'; return null; }
      return State.migrate(g);
    } catch (e) {
      // 讀不出來的存檔另外留一份，玩家開新遊戲時才不會連同它一起蓋掉
      console.error(e);
      State.loadErr = 'broken';
      try { if (localStorage.getItem(SAVE_BAD_KEY) !== s) localStorage.setItem(SAVE_BAD_KEY, s); } catch (x) { Dbg.err(x); }
      return null;
    }
  },
  // 把 own 這幾個 key 整組換成 keys（換成雲端存檔用）。寫到一半空間不夠，就整組還原成原本的，回傳 false
  swapStore(keys, own) {
    if (State.frozen) return false;   // v208：擋著寫入的時候，刪得掉、寫不進去，會把存檔弄不見
    clearTimeout(State.watchT);
    const old = {};
    for (const k of own) { try { old[k] = localStorage.getItem(k); } catch (e) { old[k] = null; } }
    try {
      for (const k of own) localStorage.removeItem(k);
      for (const [k, v] of Object.entries(keys)) { localStorage.setItem(k, v); if (!State.kept(k, v)) throw new Error('沒有寫進去：' + k); }
      return true;
    } catch (e) {
      console.error(e);
      for (const k of Object.keys(keys)) { try { localStorage.removeItem(k); } catch (x) { Dbg.err(x); } }
      for (const [k, v] of Object.entries(old)) { if (v != null) try { localStorage.setItem(k, v); } catch (x) { Dbg.err(x); } }
      return false;
    }
  },
  hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } },
  gone: null,   // 存檔已經刪掉的那一份 G：關頁、每兩分鐘的自動存檔（v106save）不會再把它寫回去
  clearSave() { State.gone = G; try { localStorage.removeItem(SAVE_KEY); } catch (e) { Dbg.err(e); } },

  // —— 日期 ——
  month(d = G.day) { return Math.floor(d / DAYS_PER_MONTH) + 1; },
  dom(d = G.day) { return (d % DAYS_PER_MONTH) + 1; },
  season(d = G.day) { return Math.floor((State.month(d) - 1) / 3); },
  dateStr(d = G.day) { return `${CN_NUM[State.month(d)]}月${CN_DAY[State.dom(d)]}`; },
  festival(d = G.day) { return FESTIVALS[`${State.month(d)}-${State.dom(d)}`] || null; },
  isDuelDay(d = G.day) { return G.duelDays[State.month(d)] === State.dom(d) && !G.duelResults[State.month(d)]; },

  repTitle(rep = G.rep) {
    let t = REP_TITLES[0][1];
    for (const [v, name] of REP_TITLES) if (rep >= v) t = name;
    return t;
  },
  nextRepTitle(rep = G.rep) {
    for (const [v, name] of REP_TITLES) if (rep < v) return [v, name];
    return null;
  },
  level() { return INN_LEVELS[G.innLevel]; },
  // v20：下一級（第六級要二周目）；二樓有沒有桌子
  nextLevel() { const nx = INN_LEVELS[G.innLevel + 1]; if (!nx) return null; if (nx.cycle && !(typeof Cycle !== 'undefined' && Cycle.n() >= nx.cycle)) return null; return nx; },

  // —— 夥計 ——
  name(id) { return id === 'player' ? G.playerName : COMPANIONS[id].name; },
  look(id) { return LOOKS[id]; },
  joined() { return COMPANION_ORDER.filter(id => G.companions[id]); },
  available(id) {
    const c = G.companions[id];
    return c && !G.expeditions.some(e => e.who === id) && !(G.away && G.away[id] > G.day);
  },
  jobCount(job) { return State.joined().filter(id => State.available(id) && G.companions[id].job === job).length; },
  jobMax(job) {
    if (job === 'cook') return State.level().stoves;
    if ((job === 'waiter' || job === 'cleaner') && State.level()[job]) return State.level()[job];   // v16：店越大，跑堂、雜役能排越多人
    return JOBS[job].max || 99;
  },
  // v16：店裡需要的人手（掌勺、跑堂、櫃檯、雜役）
  staffNeed() { return State.level().staff || 0; },
  staffNow() { return STAFF_JOBS.reduce((s, j) => s + State.jobCount(j), 0); },
  // v245：灶台空著、店裡又有人在休息而且還有力氣掌勺，就提醒一句（沒有人掌勺另外有一句）
  idleStove() {
    const n = State.jobCount('cook'), st = State.level().stoves;
    if (!n || n >= st || !State.joined().some(id => State.available(id) && G.companions[id].job === 'rest' && Ops.staPct(id) >= 0.35 && State.effAttr(id, 'cook').cook >= 20)) return '';
    return `灶台有 ${st} 個，今天只排了 ${n} 個人掌勺。`;
  },
  staffShort() { return Math.max(0, State.staffNeed() - State.staffNow()); },
  setJob(id, job) {
    const c = G.companions[id];
    if (!c || !State.available(id)) return false;
    if (c.job === job) return true;
    if (job !== 'rest' && State.jobCount(job) >= State.jobMax(job)) return false;
    c.job = job;
    return true;
  },

  // —— 等級與體力 ——
  lv(id) { return (G.companions[id] && G.companions[id].lv) || 1; },
  // 這一輪是第幾階：一、二、三周目就是 1、2、3；四周目起要以前某一輪打倒過司歲才是 4（打倒的紀錄跟著 ngCarry.bosses 帶過來），不然還是 3
  tier(g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    const c = Math.max(1, (g && g.cycle) || 1);
    return c < 4 ? c : ((g.ngCarry && g.ngCarry.bosses) || []).includes('sisui') ? 4 : 3;
  },
  maxLv(g) { return MAX_LVS[State.tier(g) - 1]; },
  pw(id) { return lvPow(State.lv(id)); },
  maxSta(id) { return Math.round(100 + (State.pw(id) - 1) * 5); },
  lvNeed(lv) {
    let i = 0; while (i + 1 < LV_EXP.length && lv >= LV_EXP[i + 1][0]) i++;
    const [a, x, y] = LV_EXP[i], b = i + 1 < LV_EXP.length ? LV_EXP[i + 1][0] : MAX_LVS[MAX_LVS.length - 1];
    return Math.max(4, Math.round(25 * Math.pow(lvPow(lv), 1.6) / LV_K * (x + (y - x) * U.clamp((lv - a) / (b - a), 0, 1))));
  },
  restore(id, n) { const c = G.companions[id]; if (c) c.stamina = U.clamp(c.stamina + n, 0, State.maxSta(id)); },
  // 加經驗，回傳升到的等級清單
  gainExp(id, n) {
    const c = G.companions[id];
    if (!c || n <= 0) return [];
    const ups = [];
    c.exp = (c.exp || 0) + n;
    const cap = State.maxLv();
    while (c.lv < cap && c.exp >= State.lvNeed(c.lv)) {
      c.exp -= State.lvNeed(c.lv);
      const p0 = Math.floor(lvPow(c.lv));
      c.lv++;
      if (Math.floor(lvPow(c.lv)) > p0) { BizGrow.add(id, 'str', 1); BizGrow.add(id, 'speed', 1); }   // v192：越接近上限長越慢
      c.stamina = Math.min(State.maxSta(id), c.stamina + 2);
      ups.push(c.lv);
    }
    if (c.lv >= cap) c.exp = 0;
    return ups;
  },

  // —— 拿手菜系 ——
  specOf(id) {
    const def = COMPANIONS[id].spec || { cu: [], cat: [] };
    const c = G.companions[id];
    return { cu: [...new Set([...def.cu, ...((c && c.specExtra) || [])])], cat: [...def.cat] };
  },
  // 0 = 不拿手；1 = 菜系或種類拿手；2 = 兩者皆拿手
  specMatch(id, rid) {
    const s = State.specOf(id), r = RECIPE[rid];
    return (s.cu.includes(r.cuisine) ? 1 : 0) + (s.cat.includes(r.cat) ? 1 : 0);
  },
  // 目前掌勺的人之中，誰最拿手這道菜
  bestSpecCook(rid) {
    let best = null, bm = 0;
    for (const id of State.joined()) {
      if (!State.available(id) || G.companions[id].job !== 'cook') continue;
      const m = State.specMatch(id, rid);
      if (m > bm) { bm = m; best = id; }
    }
    return best ? { id: best, m: bm } : null;
  },

  // —— 職業道具 ——
  slots(job) {
    if (job === 'gather') return 1 + (G.innLevel >= 2 ? 1 : 0) + (G.innLevel >= 4 ? 1 : 0) + (G.innLevel >= 6 ? 1 : 0);   // v158：外出的採集道具格子；v161（作者 2026-12-20）：1～4 格，客棧 2、4、6 級各多一格
    // v166（作者 2026-12-20）：客棧六級時每個職位都是 5 格（掌勺五級就 5 格，其他職位六級再多一格）
    return (job === 'cook' ? 3 : 2) + (G.innLevel >= 3 ? 1 : 0) + (G.innLevel >= 5 ? 1 : 0) + (job !== 'cook' && G.innLevel >= 6 ? 1 : 0);
  },
  emptyBonus() {
    return { attr: {}, speed: 0, quality: 0, cat: {}, tagBonus: 0, carry: 0, tip: 0, patience: 0, roomPrice: 0, lodge: 0, sat: 0, lodgeSat: 0, clean: 0, room: 0, grow: 0, yield: 0, xp: 0 };
  },
  jobTools(job) {
    const b = State.emptyBonus();
    for (const t of (G.equip[job] || [])) {
      const d = TOOLS[t]; if (!d) continue;
      for (const k in b) if (typeof b[k] === 'number') b[k] += d[k] || 0;
      if (d.attr) for (const k in d.attr) b.attr[k] = (b.attr[k] || 0) + d.attr[k];
      if (d.cat) for (const k in d.cat) b.cat[k] = Math.min(0.6, (b.cat[k] || 0) + d.cat[k]);
    }
    return b;
  },
  // 只有該職位有人時，道具才會生效
  activeJobTools(job) { return State.jobCount(job) > 0 ? State.jobTools(job) : State.emptyBonus(); },
  effAttr(id, job) {
    const a = { ...G.companions[id].attr };
    const lb = Math.floor((State.lv(id) - 1) / 10);
    if (lb) for (const k in a) a[k] = a[k] + lb;
    const sb = Skills.bizAttr(id, job);
    for (const k in sb) a[k] = a[k] + sb[k];
    if (job && TOOL_JOBS.includes(job)) {
      const b = State.jobTools(job).attr;
      for (const k in b) a[k] = a[k] + b[k];
    }
    return a;
  },
  toolBonus() { return State.jobTools('cook'); },
  // —— 經營經驗（v7）：依當天工作量給經驗；經營派全額、戰鬥派四成；被動技能、道具、裝飾可以加成 ——
  bizXpMul(id, job) {
    let m = 1 + Skills.bizExpSelf(id) + Skills.bizExpAll();
    if (job && TOOL_JOBS.includes(job)) m += State.jobTools(job).xp || 0;
    for (const d of DECORS) { const c = G.decor[d.id] && DecorLv.cur(d.id); if (c && c.xp) m += c.xp; }   // v166：照裝潢的等級
    return m;
  },
  bizXp(id, done) {
    const c = G.companions[id];
    if (!c || !c.job || c.job === 'rest') return 0;
    const base = c.job === 'farm' ? 16 : 8 + (done || 0) * 1.2;
    const school = Skills.school(id) === 'fight' ? 0.4 : 1;   // v21：表演派也算經營
    return Math.round(base * school * State.bizXpMul(id, c.job));
  },
  // 打烊後：扣體力、能力成長、好感、經營經驗。回傳 [{ id, xp, ups, skills }]
  applyWork(s) {
    const out = [];
    for (const id of State.joined()) {
      if (!State.available(id)) continue;
      const c = G.companions[id], job = JOBS[c.job];
      const cost = job.stamina < 0 ? job.stamina * State.maxSta(id) / 100 : job.stamina;
      c.stamina = U.clamp(c.stamina - cost, 0, State.maxSta(id));
      BizGrow.work(id, c.job);   // v192：主修、旁修、到頂以後的心得（battle-01 的 BizGrow）
      if (id !== 'player' && c.job !== 'rest') Aff.add(c, 0.3);
      const xp = State.bizXp(id, s && s.work ? s.work[id] : 0);
      if (xp > 0) {
        const lv0 = State.lv(id), ups = State.gainExp(id, xp);
        out.push({ id, xp, ups, skills: ups.length ? Skills.newAt(id, lv0, State.lv(id)) : [] });
      }
    }
    return out;
  },
  gainTool(t) {
    if (!TOOLS[t] || G.tools.includes(t)) return false;
    G.tools.push(t);
    const j = TOOLS[t].job, L = State.eqList(j);
    if (L.length < State.slots(j)) L.push(t);
    return true;
  },
  // v158：那個職位的道具格子（外出的 gather 在舊存檔裡可能還沒有，補一個空的）
  eqList(j) { if (!Array.isArray(G.equip[j])) G.equip[j] = []; return G.equip[j]; },
  equip(t) {
    const d = TOOLS[t]; if (!d || !G.tools.includes(t)) return false;
    const list = State.eqList(d.job);
    if (list.includes(t) || list.length >= State.slots(d.job)) return false;
    list.push(t);
    return true;
  },
  unequip(t) {
    const d = TOOLS[t]; if (!d) return;
    G.equip[d.job] = State.eqList(d.job).filter(x => x !== t);
  },
  isEquipped(t) { const d = TOOLS[t]; return !!d && State.eqList(d.job).includes(t); },

  // —— 食材與菜譜 ——
  // v228：玩家設好要留給晚上的食材 G.keep228 = { ing: { 食材: 份數 }, dish: { 菜: 份數 } }，白天的菜單和客人點菜都不會用到那幾份
  //   （設定的視窗是 ui-07.js 的 Keep228）。回傳每樣食材一共要留幾份
  keepMap() {
    const K = G.keep228, out = {};
    if (!K) return out;
    for (const k in K.ing || {}) if (INGREDIENTS[k] && K.ing[k] > 0) out[k] = K.ing[k];
    for (const d in K.dish || {}) if (RECIPE[d] && G.recipes[d] && K.dish[d] > 0) for (const k in RECIPE[d].ing) out[k] = (out[k] || 0) + RECIPE[d].ing[k] * K.dish[d];
    return out;
  },
  // 現在能用的份數：開門前和營業中要扣掉留給晚上的，打烊以後就是全部庫存；all＝不管留不留都算
  free(k, all) {
    const n = G.stock[k] || 0;
    if (all || !G.keep228 || (Game.phase !== 'prep' && Game.phase !== 'business')) return n;
    return Math.max(0, n - (State.keepMap()[k] || 0));
  },
  canMake(rid, n = 1, all = false) {
    const r = RECIPE[rid];
    for (const k in r.ing) if (State.free(k, all) < r.ing[k] * n) return false;
    return true;
  },
  servings(rid) {
    const r = RECIPE[rid];
    let n = Infinity;
    for (const k in r.ing) n = Math.min(n, Math.floor(State.free(k) / r.ing[k]));
    return n;
  },
  // 回傳 true＝用到了自家新鮮食材（v19）
  consume(rid) {
    const r = RECIPE[rid];
    let fresh = false;
    for (const k in r.ing) {
      if (State.freshN(k) >= r.ing[k] && State.takeFresh(k, r.ing[k]) > 0) fresh = true;
      G.stock[k] = (G.stock[k] || 0) - r.ing[k];
    }
    return fresh;
  },
  learn(rid) {
    if (G.recipes[rid]) return false;
    G.recipes[rid] = { mastery: 0, cooked: 0 };
    G.stats.discovered++;
    G.rumors = G.rumors.filter(r => r.rid !== rid);
    return true;
  },
  decorBonus() {
    const b = { guests: 0, sat: 0, rich: 0, patience: 0, lodge: 0, roomPrice: 0, lodgeSat: 0 };
    for (const id in G.decor) {
      const d = DECOR[id] && DecorLv.cur(id); if (!d) continue;   // v159：照裝潢的等級
      for (const k in b) b[k] += d[k] || 0;
    }
    return b;
  },

  // —— 暫時加成 ——
  buff(kind) { return (G.buffs || []).filter(b => b.kind === kind && b.until >= G.day).reduce((s, b) => s + b.v, 0); },

  // —— 市集 ——
  rollMarket() {
    const s = State.season();
    const prices = {};
    for (const id in INGREDIENTS) {
      const ing = INGREDIENTS[id];
      if (ing.rare) continue;
      const sm = ing.season ? ing.season[s] : 1;
      if (sm === null) continue;
      prices[id] = Math.max(1, Math.round(ing.price * sm * U.rand(0.85, 1.15)));
    }
    // 行商：每月 4、8 日，或節慶
    const dom = State.dom();
    const merchant = dom === 4 || dom === 8 || !!State.festival();
    const m = { prices, merchant, rare: {}, scrolls: [], tools: [] };
    // 雜貨鋪：每天三樣職業道具
    // v158：外出的採集道具另外擺在「採集用品」攤（Gather158.shopHTML），不進這裡；v160 起良品的採集道具由行商另外帶（m.gt160）
    const shopPool = Object.keys(TOOLS).filter(t => !TOOLS[t].treasure && !TOOLS[t].unique && TOOLS[t].job !== 'gather' && !G.tools.includes(t) && TOOLS[t].price <= 400 + State.month() * 250);
    m.toolShop = U.shuffle(shopPool).slice(0, 3);
    if (merchant) {
      const rares = Object.keys(INGREDIENTS).filter(k => INGREDIENTS[k].rare && !INGREDIENTS[k].xian);
      U.shuffle(rares).slice(0, 3).forEach(k => m.rare[k] = { price: Math.round(INGREDIENTS[k].price * U.rand(1.1, 1.4)), qty: U.randInt(2, 4) });
      const unknown = RECIPES.filter(r => !G.recipes[r.id] && r.tier >= 2 && r.tier <= (State.month() >= 6 ? 4 : 3));
      U.shuffle(unknown).slice(0, 3).forEach(r => m.scrolls.push({ rid: r.id, price: 80 + r.tier * r.tier * 60 }));
      const tools = Object.keys(TOOLS).filter(t => !TOOLS[t].treasure && !TOOLS[t].unique && TOOLS[t].job !== 'gather' && !G.tools.includes(t) && !m.toolShop.includes(t) && TOOLS[t].price <= 600 + State.month() * 350);
      U.shuffle(tools).slice(0, 1).forEach(t => m.tools.push(t));
      m.gt160 = Gather158.merchantPick();   // v160：良品的採集道具只有行商帶（市集的採集用品攤只賣凡品）
      m.qd170 = Summon170.merchantPick();   // v170：偶爾帶一個奇袋鈴（沒帶是 null）
      m.dl189 = Doll189.merchantPick();   // v189：偶爾帶一個替劫木偶（沒帶是 null）
    }
    // 書肆：固定賣二階菜譜卷（每月輪替）
    const tier2 = RECIPES.filter(r => r.tier === 2 && !G.recipes[r.id]);
    const seed = State.month() * 7;
    m.shopScrolls = tier2.filter((r, i) => (i + seed) % 4 === 0).slice(0, 3).map(r => ({ rid: r.id, price: 120 + r.price * 3 }));
    G.market = m;
  },
  buy(id, n) {
    const p = G.market.prices[id];
    if (p == null) return false;
    const cost = p * n;
    if (G.money < cost) return false;
    G.money -= cost;
    G.stock[id] = (G.stock[id] || 0) + n;
    return true;
  },

  // 預估今日客流（桌數）
  estimateParties() {
    const dec = State.decorBonus();
    let base = 6 + G.innLevel * 2.5 + 6 * Math.log(1 + Math.max(0, G.rep) / 200);
    base *= 1 + dec.guests + State.buff('guests');
    base *= [1.0, 0.95, 1.1, 0.95][State.season()];
    base *= WEATHERS[G.weather].mult;
    const f = State.festival(); if (f) base *= f.mult;
    base *= 1 - Word162.cut();   // v162：前一天沒吃到就走的客人太多，今天上門的少一些
    return Math.round(base);
  },

  // 一鍵備料：讓每道菜至少能做 n 份
  restockPlan(perDish) {
    const need = State.keepMap();   // v228：留給晚上的也要補足
    const skip = [];   // 有一樣材料今天買不到、手上也不夠做一份的菜：整道不補，不然錢花了菜還是做不出來
    for (const rid of G.menu) {
      const r = RECIPE[rid];
      const no = State.noBuy(rid);
      if (no.length) { skip.push({ rid, no }); continue; }
      for (const k in r.ing) need[k] = (need[k] || 0) + r.ing[k] * perDish;
    }
    const plan = {};
    let cost = 0;
    for (const k in need) {
      const lack = need[k] - (G.stock[k] || 0);
      if (lack > 0 && G.market.prices[k] != null) { plan[k] = lack; cost += lack * G.market.prices[k]; }
    }
    return { plan, cost, skip };
  },
  // 這道菜今天做不出來，而且市集和行商都沒有賣的材料（夠做一份就不算）
  noBuy(rid) {
    const r = RECIPE[rid], m = G.market || {};
    if (!r || State.servings(rid) > 0) return [];
    return Object.keys(r.ing).filter((k) => (G.stock[k] || 0) < r.ing[k] && !(m.prices && m.prices[k] != null) && !(m.rare && m.rare[k] && m.rare[k].qty > 0));
  },

  // 一天的星等（沒吃到就走的客人也算，v161）：{ st 各星幾桌, n 一共幾桌, avg 平均 }
  dayStars(s) {
    const st = s.stars.slice(), LR = s.lostRev || [];
    for (const r of LR) st[r.stars] = (st[r.stars] || 0) + 1;
    const n = s.served + LR.length;
    return { st, n, avg: n ? st.reduce((a, k, i) => a + k * i, 0) / n : 0 };
  },

  // —— 客房與住客 ——
  syncRooms(g = G) {
    if (!g.rooms) g.rooms = [];
    const n = INN_LEVELS[g.innLevel].rooms + (g.roomsExtra || 0);
    while (g.rooms.length < n) g.rooms.push({ dirty: false, occ: null });
  },
  roomStatus() {
    const r = { total: G.rooms.length, occ: 0, dirty: 0, free: 0 };
    for (const x of G.rooms) { if (x.occ) r.occ++; else if (x.dirty) r.dirty++; else r.free++; }
    return r;
  },
  // v104：外觀有自己的稱呼（look.t，例如女俠、小公子）就照它叫
  lodgerName(type, look) { const s = U.pick(SURNAMES); if (look && look.t) return look.t.split('{s}').join(s); return (LODGER_TITLE[type] || (x => `${x}姓客人`))(s); },
  homeFor(type) {
    const T = GUEST_TYPES[type];
    if (T && T.homes) return U.weighted(Object.entries(T.homes));
    return U.pick(REGIONAL);
  },
  roomPrice(deskCharm) {
    const lv = State.level(), dec = State.decorBonus(), jt = State.jobTools('desk');
    return Math.round(lv.roomPrice * (1 + dec.roomPrice + jt.roomPrice) * (1 + deskCharm / 250));
  },
  // 今天大約會有幾組旅客專程來投宿
  estimateLodgers() {
    const staying = G.lodgers.filter(l => !l.checkout).length + G.rooms.filter(r => typeof r.occ === 'string' || r.hold).length;   // 傳說來客也佔一間房（含已訂下的）
    const avail = Math.max(0, G.rooms.length - staying);
    if (!avail) return 0;
    const dec = State.decorBonus(), jt = State.jobTools('desk');
    let d = 0.28 + 0.16 * Math.log(1 + Math.max(0, G.rep) / 150) + WEATHERS[G.weather].lodge + dec.lodge + jt.lodge + State.buff('lodge');
    if (State.festival()) d += 0.15;
    return Math.min(avail + 1, Math.round(avail * d * U.rand(0.75, 1.15)));
  },
  starsOf(sat) { return sat >= 88 ? 5 : sat >= 72 ? 4 : sat >= 52 ? 3 : sat >= 32 ? 2 : 1; },
  // 退房評價
  checkoutRating(l) {
    const sat = U.clamp(l.sat + U.rand(-4, 4), 0, 100);
    const stars = State.starsOf(sat);
    let rep = STAR_REP[stars] * 0.6 * (1 + 0.2 * (l.size - 1));
    if (rep > 0) rep /= 1 + G.rep / 3000;
    const tip = stars >= 4 ? Math.round(l.price * 0.12 * (stars - 3)) : 0;
    return { stars, rep, tip };
  },
  removeLodger(l, dirty = true) {
    G.lodgers = G.lodgers.filter(x => x.id !== l.id);
    const r = G.rooms[l.room];
    if (r && r.occ === l.id) { r.occ = null; r.dirty = dirty; }
  },
  // 公休日：要退房的住客直接退房，大家順手把客房打掃乾淨
  quickCheckouts() {
    const notes = [];
    let rep = 0;
    for (const l of G.lodgers.filter(x => x.checkout)) {
      const res = State.checkoutRating(l);
      rep += res.rep; G.money += res.tip;
      State.removeLodger(l, false);
      G.stats.checkouts++;
      notes.push(`${l.name}退房 ${'★'.repeat(res.stars)}${res.tip ? `（小費 ${U.n(res.tip)} 文）` : ''}`);
    }
    G.rooms.forEach(r => r.dirty = false);
    G.rep = Math.max(0, Math.round(G.rep + rep));
    return notes;
  },
  buildRoom() {
    const b = ROOM_BUILDS[G.roomsExtra];
    if (!b || G.money < b.cost || G.stone < b.stone || G.innLevel < b.lv) return false;
    G.money -= b.cost; G.stone -= b.stone; G.roomsExtra++;
    State.syncRooms();
    return true;
  },

  // —— v20：夜晚的時間 ——
  nightNow() { return NIGHT_START + ((G && G.nightMin) || 0); },
  hm(min) { const h = Math.floor(min / 60) % 24, m = min % 60; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); },
  // v32：住客、訪客子時就睡；夥伴照各自的作息，最晚聊到 02:00（State._mate＝正在找哪位夥伴）
  apOK() { return State._mate ? State.mateOK(State._mate) : G.nightAP >= 1 && State.nightNow() + NIGHT_AP_MIN <= NIGHT_TALK_END; },
  mateOK(id) { return G.nightAP >= 1 && State.nightNow() + NIGHT_AP_MIN <= NIGHT_OUT_END && !(typeof Life !== 'undefined' && Life.asleep(id)); },
  nightOver() { return G.nightAP < 1 || State.nightNow() + NIGHT_AP_MIN > NIGHT_OUT_END; },
  apWhy() { return G.nightAP < 1 ? '行動點用完了' : '太晚了，大家都睡了'; },
  outSlots() { return G.outedTonight ? 0 : Math.max(0, Math.floor((State.outEnd() - State.nightNow()) / 30)); },
  // v102：外出最晚幾點要回來（一天中的分鐘數）；不歸香爐會往後延（v102out.js 包這一個）
  outEnd() { return NIGHT_OUT_END; },
  spendNight(min) { G.nightMin = ((G && G.nightMin) || 0) + min; },

  // —— 開始新的一天 ——
  dayStart() {
    const s = State.season();
    G.weather = Sky242.dawn(U.weighted(WEATHER_TABLE[s]));   // v242：節日和跨好幾天的大雪先定好（ui-08）
    State.rollMarket();
    G.nightAP = NIGHT_AP;
    G.nightMin = 0;
    G.outedTonight = false;
    G.chattedToday = {};
    G.buffs = (G.buffs || []).filter(b => b.until >= G.day);
    State.syncRooms();
    for (const id in G.companions) G.companions[id].giftedToday = false;
    // 修正職位上限
    for (const job of ['cook', 'waiter', 'desk', 'cleaner', 'farm']) {
      const ids = State.joined().filter(id => State.available(id) && G.companions[id].job === job);
      ids.slice(State.jobMax(job)).forEach(id => G.companions[id].job = 'rest');
    }
    // 外出中的夥計
    for (const e of G.expeditions) G.companions[e.who].job = 'rest';
  },

  // 今日劇情事件（依序播放）
  todaysStory() { return Story.today(); }, // 劇情全部定義在 story.js
  // say：[很好, 不錯, 還不夠] 三種評語（八月那封信另外寫，不要跟四月的重複）
  letterLines(lines, target, say) {
    const C = say || ['真沒想到！叔父現在逢人就說，那是我家的客棧！', '做得不錯，不要鬆懈。', '還得再加把勁啊。別急著數錢，先讓客人吃得開心，名聲自己會來。'];
    const comment = G.rep >= target * 1.5 ? C[0] : G.rep >= target ? C[1] : C[2];
    return lines.map(([w, t]) => [w, t.replace('{REP}', State.repTitle()).replace('{COMMENT}', comment)]);
  },

  // —— 結束一天、推進到隔天 ——
  advanceDay() {
    const notes = [];
    // 田園
    const farmers = State.joined().filter(id => State.available(id) && G.companions[id].job === 'farm');
    const ft = State.activeJobTools('farm');
    let growth = 1;
    if (farmers.length) growth += 0.5 + ft.grow;
    if (farmers.some(id => COMPANIONS[id].farmer)) growth += 0.5;
    growth += farmers.reduce((s, id) => s + Skills.bizVal(id, 'farm'), 0);
    for (const p of G.farm) {
      if (!p.crop) continue;
      const crop = CROPS[p.crop];
      p.progress = Math.min(crop.days, p.progress + (crop.slow ? 1 + (growth - 1) * 0.5 : growth));
      if (p.progress >= crop.days && !p.notified) { p.notified = true; notes.push(`田園：${crop.name}成熟了，可以收成！`); }
    }
    // 外出
    const back = [];
    for (const e of G.expeditions) {
      e.daysLeft--;
      if (e.daysLeft <= 0) back.push(e);
    }
    for (const e of back) {
      G.expeditions.splice(G.expeditions.indexOf(e), 1);
      notes.push(State.resolveExpedition(e));
    }
    // 住客：住滿天數的明早退房
    for (const l of G.lodgers) {
      l.nights--;
      l.talked = false;
      if (l.nights <= 0) l.checkout = true;
    }
    // 體力
    // 今晚出門探索的人不會回復體力
    const tired = (G.exploredTonight || []).filter(id => G.companions[id]);
    for (const id in G.companions) if (!tired.includes(id)) State.restore(id, Math.round(18 * State.maxSta(id) / 100));
    if (tired.length) notes.push(`${tired.map(id => State.name(id)).join('、')}昨晚出門探索，今早還很疲倦（沒有回復體力）。`);
    G.exploredTonight = [];
    G.day++;
    Story.findDawn();   // v216：記下今天早上已經在找的任務道具（當晚開始、當晚就拿到的，要多隔一天）
    State.ageFresh();   // v19：放太久的自家食材不再算新鮮
    DexGift.daily();    // v213：無頭測試每天早上把圖鑑達成的寶箱領掉（平常玩要自己去圖鑑打開）
    // 延後發生的事
    const due = (G.pending || []).filter(p => p.day <= G.day);
    G.pending = (G.pending || []).filter(p => p.day > G.day);
    for (const p of due) {
      let t = p.text;
      if (p.money) G.money = Math.max(0, G.money + p.money);
      if (p.rep) G.rep = Math.max(0, G.rep + p.rep);
      if (p.stone) G.stone += p.stone;
      if (p.item && INGREDIENTS[p.item[0]]) G.stock[p.item[0]] = (G.stock[p.item[0]] || 0) + p.item[1];
      if (p.tool) t += `（獲得 ${State.treasureTool()}）`;
      notes.push(t);
    }
    // 發月俸
    if (G.day < TOTAL_DAYS && State.dom() === 1) {
      let sal = 0;
      for (const id in G.companions) sal += COMPANIONS[id].salary;
      if (sal > 0) {
        if (G.money >= sal) { G.money -= sal; notes.push(`月初發放夥計月俸，共 ${U.n(sal)} 文。`); }
        else {
          notes.push(`月俸 ${U.n(sal)} 文發不出來。夥計們你看我、我看你，都低著頭做事去了。（好感下降）`);
          G.money = Math.max(0, G.money - Math.floor(sal / 2));
          for (const id in G.companions) if (id !== 'player') G.companions[id].aff = Math.max(0, G.companions[id].aff - 8);
        }
      }
    }
    return notes;
  },

  // v241（作者 2026-12-31「外出採集也會有經驗值」）：大約等於那幾天在店裡忙的份量，越難去的地方一天越多；受傷只拿一半
  gatherXp(loc) { return Math.round((GATHER_XP.day + GATHER_XP.req * loc.req) * loc.days); },
  resolveExpedition(e) {
    const loc = LOCATIONS.find(l => l.id === e.loc);
    const c = G.companions[e.who];
    // v158（2026-12-20 使用者要求）：外出頁裝的採集道具（inn-06 的 Gather158）加能力、帶回量、魚蝦蟹、少見食材、少累；
    //   能力跟派人畫面一樣四捨五入以後才跟建議能力比；受傷的機會在擅長、拿手的地方和有道具護著的地方變低（Gather158.hurtP）
    const gx = Gather158.fx();
    const power = (c.attr.str + c.attr.speed) / 2 + gx.pw, low = Math.round(power) < loc.req;
    const name = State.name(e.who);
    let mult = (0.8 + power / 80) * (1 + Skills.bizVal(e.who, 'gather')) * (1 + gx.gather);
    let hurt = false;
    if (low && !Skills.bizVal(e.who, 'safe') && Math.random() < Gather158.hurtP(e.who, loc)) { hurt = true; mult *= 0.5; c.stamina = 0; }
    const got = [];
    for (const [id, a, b, p] of loc.loot) {
      const rk = INGREDIENTS[id] && INGREDIENTS[id].rare ? gx.rare : 1;
      if (Math.random() < Math.min(1, p * (0.8 + power / 150) * rk)) {
        const fx = typeof FISHY !== 'undefined' && FISHY.includes(id) ? 1 + Skills.bizVal(e.who, 'fishy') + gx.fishy : 1;
        const n = Math.max(1, Math.round(U.randInt(a, b) * mult * fx));
        const odd = Mine170.give(e.who, id, n);   // v170：西嶺礦場的石材、礦石不是食材，另外收（inn-06 的 Mine170；是食材回傳 null）
        if (odd != null) { if (odd) got.push(odd); continue; }
        G.stock[id] = (G.stock[id] || 0) + n;
        got.push(`${INGREDIENTS[id].name}×${n}`);
      }
    }
    if (loc.tools && Math.random() < loc.toolChance) {
      const cand = loc.tools.filter(t => !G.tools.includes(t));
      if (cand.length) { const t = U.pick(cand); State.gainTool(t); got.push(`道具「${TOOLS[t].name}」`); }
    }
    // v136：長在野地的作物，偶爾撿得到種子（FARM.wildAt）
    { const ws = (FARM.wildAt && FARM.wildAt[loc.id]) || []; if (ws.length && Math.random() < FARM.wildChance.outing) { const k = U.pick(ws); State.giveSeed(k, 1); got.push(`${FARM.seedName[k]}×1`); } }
    { const gt = Gather158.drop('gather'); if (gt) got.push(gt); }   // v158：偶爾撿到採集道具
    // 祕境：外出的夥伴可能帶回地圖或線索
    got.push(...Secrets.onExpedition(e.who, loc, Math.round(power)));
    // 屬性成長
    BizGrow.add(e.who, 'str', 1);
    BizGrow.add(e.who, 'speed', 1);
    if (!hurt) c.stamina = Math.max(0, c.stamina - 20 * gx.sta);
    Rumor162.gone()[loc.id] = G.day;   // 祕境傳聞的「去過」標記（ui-07）
    let msg = `${name}從${loc.name}回來了！`;
    msg += got.length ? `帶回：${got.join('、')}。` : '可惜什麼也沒找到。';
    if (hurt) msg += `（${name}受了點傷，體力耗盡）`;
    if (State.lv(e.who) < State.maxLv()) {
      const xp = Math.round(State.gatherXp(loc) * (hurt ? GATHER_XP.hurt : 1)), lv0 = State.lv(e.who), ups = State.gainExp(e.who, xp);
      msg += `經驗 +${xp}${ups.length ? `，升到了 Lv ${State.lv(e.who)}${Skills.newAt(e.who, lv0, State.lv(e.who)).map((s) => `，習得「${s.name}」`).join('')}` : ''}。`;
    }
    return msg;
  },

  sendExpedition(who, locId) {
    const loc = LOCATIONS.find(l => l.id === locId);
    if (who === 'player' || !State.available(who)) return false;   // v157（2026-12-19 使用者要求）：少掌櫃不能派去採集
    G.expeditions.push({ who, loc: locId, daysLeft: loc.days, sent: G.day, was: G.companions[who].job });   // sent、was：哪一天派出去的、原本排什麼崗位（叫回來用）
    G.companions[who].job = 'rest';
    return true;
  },
  // 今天才派出去的人，開門以前可以叫回來。回到原本的崗位（已經排滿就先休息），這一趟不算
  canRecall(e) { return !!e && e.sent === G.day && Game.phase === 'prep'; },
  recallExpedition(who) {
    const e = G.expeditions.find(x => x.who === who);
    if (!State.canRecall(e)) return false;
    G.expeditions.splice(G.expeditions.indexOf(e), 1);
    State.setJob(who, e.was || 'rest');
    if (G.gather171 && G.gather171[who] > 0) G.gather171[who]--;   // 後話數的採集次數（story-10 的 v171after）
    Journal.drop(`派${State.name(who)}外出到${LOCATIONS.find(l => l.id === e.loc).name}`);
    return true;
  },

  // —— 田園 ——
  seeds(k) { return (G.seeds && G.seeds[k]) || 0; },
  giveSeed(k, n = 1) { G.seeds = G.seeds || {}; G.seeds[k] = State.seeds(k) + n; },
  plant(i, cropId) {
    const crop = CROPS[cropId], p = G.farm[i];
    const wild = !!crop && !crop.seedItem && State.seeds(cropId) > 0;   // v136：有撿到的野生種子就先用，不用花錢
    if (!crop || !p || p.crop || (!wild && G.money < crop.seed)) return false;
    if (crop.seedItem && State.seeds(crop.seedItem) < 1) return false;
    if (crop.seedItem) G.seeds[crop.seedItem]--;
    if (wild) G.seeds[cropId]--; else G.money -= crop.seed;
    p.crop = cropId; p.progress = 0; p.notified = false;
    return true;
  },
  harvest(i) {
    const p = G.farm[i];
    if (!p || !p.crop) return null;
    const crop = CROPS[p.crop];
    if (p.progress < crop.days) return null;
    const farmers = State.joined().filter(id => State.available(id) && G.companions[id].job === 'farm');
    let n = U.randInt(crop.yield[0], crop.yield[1]);
    if (!crop.fixed) {
      if (farmers.some(id => State.effAttr(id, 'farm').str >= 40)) n += 1;
      n += State.activeJobTools('farm').yield;
      { const y = farmers.reduce((s, id) => s + Skills.bizVal(id, 'yield') + (p.crop === 'tea' ? Skills.bizVal(id, 'tea') : 0), 0); n += Math.floor(y) + (Math.random() < y - Math.floor(y) ? 1 : 0); }   // 30m：小數部分照機率多收一份（技能升級才有感）
    }
    G.stock[crop.item] = (G.stock[crop.item] || 0) + n;
    State.addFresh(crop.item, n);
    G.stats.harvests = (G.stats.harvests || 0) + 1;
    p.crop = null; p.progress = 0;
    return `${INGREDIENTS[crop.item].name}×${n}`;
  },
  // —— v19：自家栽種的新鮮食材（G.fresh[k] = [[收成日, 數量], …]，收成後 FARM.freshDays 天內算新鮮） ——
  freshN(k) { const L = (G.fresh && G.fresh[k]) || []; return Math.min(G.stock[k] || 0, L.reduce((s, b) => s + b[1], 0)); },
  freshLeft(k) { const L = (G.fresh && G.fresh[k]) || []; return L.length ? FARM.freshDays - (G.day - L[0][0]) : 0; },
  addFresh(k, n) { if (n <= 0) return; G.fresh = G.fresh || {}; (G.fresh[k] = G.fresh[k] || []).push([G.day, n]); },
  takeFresh(k, n) {
    const L = G.fresh && G.fresh[k];
    let got = 0;
    while (L && L.length && got < n) { const b = L[0], t = Math.min(b[1], n - got); b[1] -= t; got += t; if (b[1] <= 0) L.shift(); }
    if (L && !L.length) delete G.fresh[k];
    return got;
  },
  // 這道菜現在做得出「新鮮」版嗎（有一樣食材是新鮮的、而且夠用）
  freshOk(rid) { const r = RECIPE[rid]; return !!r && Object.keys(r.ing).some(k => State.freshN(k) >= r.ing[k]); },
  ageFresh() {
    if (!G.fresh) return;
    for (const k of Object.keys(G.fresh)) {
      const L = G.fresh[k].filter(b => b[1] > 0 && G.day - b[0] < FARM.freshDays);
      let extra = L.reduce((s, b) => s + b[1], 0) - (G.stock[k] || 0);   // 被拿去用掉（研發、招待…）的部分，先從最舊的扣
      while (extra > 0 && L.length) { const t = Math.min(L[0][1], extra); L[0][1] -= t; extra -= t; if (L[0][1] <= 0) L.shift(); }
      if (L.length) G.fresh[k] = L; else delete G.fresh[k];
    }
  },

  // —— 寶物 ——
  addCurio(id, rareOk) {
    if (!id || !CURIOS[id]) {
      const pool = Object.keys(CURIOS).filter(k => !CURIOS[k].unique && (rareOk || !CURIOS[k].rare));
      id = U.weighted(pool.map(k => [k, 1000 / CURIOS[k].value]));
    }
    G.curios.push(id);
    G.stats.treasures = (G.stats.treasures || 0) + 1;
    return CURIOS[id].name;
  },
  sellCurio(i) {
    const id = G.curios[i];
    if (!id) return 0;
    G.curios.splice(i, 1);
    G.money += CURIOS[id].value;
    return CURIOS[id].value;
  },
  // 重複的古玩：每一種留一件，其他的算進來。獨一無二的不算。回傳 [[古玩, 多出來幾件], …]
  curioDup() {
    const n = {};
    for (const id of G.curios) if (CURIOS[id] && !CURIOS[id].unique) n[id] = (n[id] || 0) + 1;
    return Object.keys(n).filter(id => n[id] > 1).map(id => [id, n[id] - 1]);
  },
  // 把重複的一次賣掉。回傳 { n: 賣了幾件, v: 多少文 }
  sellCurioDup() {
    let n = 0, v = 0;
    for (const [id, k] of State.curioDup()) for (let i = 0; i < k; i++) { G.curios.splice(G.curios.lastIndexOf(id), 1); n++; v += CURIOS[id].value; }
    G.money += v;
    if (n) Journal.add('💰', `賣掉 ${n} 件重複的古玩，得 ${U.n(v)} 文`);
    return { n, v };
  },
  // 取得一件寶物道具（沒有就給古玩），回傳描述
  treasureTool() {
    let pool = Object.keys(TOOLS).filter(t => TOOLS[t].treasure && !G.tools.includes(t));
    if (!pool.length) pool = Object.keys(TOOLS).filter(t => !TOOLS[t].unique && TOOLS[t].job !== 'gather' && !G.tools.includes(t) && TOOLS[t].price >= 600);   // v158：採集道具另外掉（Gather158.drop）
    if (!pool.length) return `古玩「${State.addCurio(null, true)}」`;
    const t = U.pick(pool);
    State.gainTool(t);
    return `道具「${TOOLS[t].name}」`;
  },
  rareIds() { return Object.keys(INGREDIENTS).filter(k => INGREDIENTS[k].rare); },

  // —— 與住客交談 ——
  lodgerCtx(l) {
    const x = {
      G, l,
      money(n) { G.money = Math.max(0, G.money + n); },
      rep(n) { G.rep = Math.max(0, G.rep + n); },
      sat(n) { l.sat = U.clamp(l.sat + n, 0, 100); },
      stone(n) { G.stone += n; },
      item(id, n) { G.stock[id] = (G.stock[id] || 0) + n; },
      later(days, obj) { G.pending.push({ day: G.day + days, ...obj }); },
      buff(kind, v, days) { G.buffs.push({ kind, v, until: G.day + days }); },
      extend(n) { l.nights += n; const paid = l.price * n; G.money += paid; return paid; },
      randRare() { return U.pick(State.rareIds()); },
      recipe(maxTier, cuisine) { const r = State.learnRandom(maxTier, cuisine); return r ? r.name : null; },
      bestDish(minTier, cuisine) {
        const list = Object.keys(G.recipes).filter(id => RECIPE[id].tier >= minTier && (!cuisine || RECIPE[id].cuisine === cuisine) && State.canMake(id, 1, true));
        list.sort((a, b) => RECIPE[b].price - RECIPE[a].price);
        return list.length ? RECIPE[list[0]] : null;
      },
      cook(r) { State.consume(r.id); const rec = G.recipes[r.id]; if (rec) rec.mastery = Math.min(100, rec.mastery + 1); },
      playerAttr(k) { return G.companions.player.attr[k]; },
    };
    return x;
  },
  // 這位住客聊下去會是哪一種結果的機率（talksNow：算上這一次是第幾次聊）
  lodgerOdds(l, talksNow) {
    const x = State.lodgerCtx(l);
    const m = State.month();
    let maxT = m >= 8 ? 5 : m >= 4 ? 4 : 3;
    if (maxT === 5 && l.type !== 'immortal') maxT = 4;
    const done = l.events || [];
    let evs = LODGER_EVENTS.filter(e => (!e.types || e.types.includes(l.type)) && (!e.cond || e.cond(x)) && !done.includes(e.id));
    const fresh = evs.filter(e => Explore.evRest('lodge:' + e.id) >= 0.3);   // v245：這十天別的住客說過的事先不說
    if (fresh.length) evs = fresh;
    const typed = evs.filter(e => e.types);
    const lodgerOk = (r) => typeof Cookbook === 'undefined' || Cookbook.ok(r, 'lodger');   // v13：住客只教「住客傳授」類的家鄉菜
    const homeRecipes = RECIPES.filter(r => !G.recipes[r.id] && r.cuisine === l.home && r.tier <= maxT && lodgerOk(r));
    // 一道菜都教不了的時候，原本擲到「菜譜」也會變成閒聊；直接算進閒聊，先擲好的結果才不會落空
    const anyRecipe = homeRecipes.length > 0 || RECIPES.some(q => !G.recipes[q.id] && q.tier <= maxT && q.cuisine !== '仙膳' && lodgerOk(q));
    const omen = Omen240.odds() + Hide245.odds();   // v240：各地頭目騷動的傳聞（inn-06），隔幾天才有一則；有的時候少聊一點家常
    const odds = [
      ['recipe', homeRecipes.length ? 3 : anyRecipe ? 0.8 : 0],
      ['rumor', 1.6],
      ['event', evs.length ? (typed.length && talksNow === 1 ? 4 : 2.4) : 0],
      ['gift', 1],
      ['chat', (anyRecipe ? 1.4 : 2.2) - (omen ? Omen240.K.less : 0)],
      ['omen', omen],
    ];
    return { x, maxT, evs, typed, lodgerOk, homeRecipes, odds };
  },
  // v64：今晚聊下去的結果先擲好記在住客身上，夜晚名單才能給一句模糊的提示；交談時照這個結果走
  lodgerKind(l) {
    if (!G || !l || l.talked) return null;
    if (l.tk && l.tkDay === G.day) return l.tk;
    l.tk = U.weighted(State.lodgerOdds(l, (l.talks || 0) + 1).odds);
    l.tkDay = G.day;
    return l.tk;
  },
  // 住客開口的那一句（v104：照外觀的男女挑話）。最近別人說過的先不說：記最近 30 句的開頭（G.lodgeSaid，舊存檔沒有就從空的開始）
  lodgerSay(l) {
    const L = (State.lodgerLines && State.lodgerLines(l)) || LODGER_LINES[l.type] || LODGER_LINES.traveler;
    const S = G.lodgeSaid || (G.lodgeSaid = []), k = (t) => t.slice(0, 12), F = L.filter((t) => !S.includes(k(t)));
    const t = U.pick(F.length ? F : L);
    S.push(k(t)); if (S.length > 30) S.shift();
    return t;
  },
  // 回傳 { lines, event }；lines 給對話框，event 為需要選擇的事件
  lodgerTalk(l) {
    const sp = { name: l.name, look: l.look };
    const pre = l.tkDay === G.day ? l.tk : null;
    l.tk = null;
    State.lodgerCtx(l).sat(6);
    l.talked = true;
    l.talks = (l.talks || 0) + 1;
    const done = l.events || (l.events = []);
    const { x, maxT, evs, typed, lodgerOk, homeRecipes, odds } = State.lodgerOdds(l, l.talks);
    const preOk = pre && odds.some(o => o[0] === pre && o[1] > 0);   // 擲好以後情況變了（例如事件已經不成立），就重擲
    const kind = preOk ? pre : U.weighted(odds);
    const region = CUISINES[l.home].region;
    const lines = [];
    if (kind === 'recipe') {
      let r = homeRecipes.length ? U.pick(homeRecipes) : null;
      if (!r) { const pool = RECIPES.filter(q => !G.recipes[q.id] && q.tier <= maxT && q.cuisine !== '仙膳' && lodgerOk(q)); r = pool.length ? U.pick(pool) : null; }
      if (r) {
        State.learn(r.id);
        for (const t of Talk245.teach(l, r)) lines.push([sp, t]);   // v245：照身分、是不是自己的家鄉菜挑說法（story-12）
        lines.push(['narr', `學會了新菜「${r.name}」（${r.cuisine}・${r.cat}）！`]);
        return { lines, event: null };
      }
    }
    if (kind === 'event') {
      const def = U.weighted((typed.length && l.talks === 1 ? typed : evs).map(e => [e, e.weight]));
      done.push(def.id); Explore.evMark('lodge:' + def.id);
      const ev = def.make(x);
      ev.who = sp;
      lines.push([sp, State.lodgerSay(l)]);
      return { lines, event: ev };
    }
    if (kind === 'gift') {
      lines.push([sp, State.lodgerSay(l)]);
      const r = Math.random();
      if (r < 0.5) {
        const ingPool = [...new Set(RECIPES.filter(q => q.cuisine === l.home).flatMap(q => Object.keys(q.ing)).filter(k => !INGREDIENTS[k].rare))];
        const id = U.pick(ingPool.length ? ingPool : ['rice']), n = U.randInt(2, 3);
        x.item(id, n);
        lines.push([sp, '這是我從家鄉帶來的，不值幾個錢，掌櫃的收下吧。']);
        lines.push(['narr', `獲得 ${INGREDIENTS[id].name} ×${n}。`]);
      } else if (r < 0.8) {
        const n = U.randInt(3, 8) * 10;
        x.money(n);
        lines.push([sp, '掌櫃的這麼照顧我，我住得很舒服！這點賞錢你就別推了。']);
        lines.push(['narr', `獲得賞錢 ${U.n(n)} 文。`]);
      } else {
        const id = x.randRare();
        x.item(id, 1);
        lines.push([sp, '我在路上得了一樣好東西。可是我不會做菜，帶著也沒用，就送給你們吧。']);
        lines.push(['narr', `獲得 ${INGREDIENTS[id].name} ×1！`]);
      }
      return { lines, event: null };
    }
    if (kind === 'omen') {
      const L = Hide245.tell(sp) || Omen240.tell(sp);
      if (L) return { lines: L, event: null, omen: true };
    }
    if (kind === 'rumor') {
      const mr = Secrets.giveRumor('lodger');
      if (mr) {
        lines.push([sp, '對了，掌櫃的，你有沒有聽過這件事？']);
        lines.push([sp, mr]);
        lines.push(['narr', '（祕境傳聞已記在「外出」頁）']);   // v127：聽到時祕境不一定已經開了，開了會另外跳提示
        return { lines, event: null };
      }
      const ru = State.makeRumor();
      if (ru) {
        lines.push([sp, `我在路上聽人說：「${ru.text}」`]);
        lines.push(['narr', '（傳聞已記在「製作」頁）']);
        return { lines, event: null };
      }
    }
    // 閒聊
    x.sat(6);
    lines.push([sp, State.lodgerSay(l)]);
    if (l.home !== '家常') lines.push([sp, `我是${region}人。出門在外，我做夢都在吃家鄉菜。`]);
    lines.push(['narr', `${l.name}的心情好多了。（住客滿意度提升）`]);
    return { lines, event: null };
  },
};
