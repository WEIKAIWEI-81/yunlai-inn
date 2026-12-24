// 整理程式前後的比對工具：在 Node 裡把整個遊戲載進來（假的 DOM、固定的亂數和時間），
// 算出三種「指紋」，整理前存一份、整理後再比，全部一樣才代表行為沒有變。
//
//   1. chain：每個被換過的函式，依序是哪幾段程式把它換掉的（包一層的順序，load 事件、setTimeout 裡裝的也算）
//   2. data ：每個頂層全域（資料表、物件）載入完成後的內容
//   3. sim  ：固定亂數開新遊戲，營業、夜晚、祕境戰鬥、睡覺跑幾天，每天記一次存檔內容
//
//   node tools/verify.js --save 檔名        → 把指紋存成 JSON
//   node tools/verify.js --compare 檔名     → 跟存好的比，列出不一樣的地方（一樣就印「完全一樣」）
//   node tools/verify.js --dump Explore.win [--lines 6] → 這個函式實際被換掉的順序（由內到外，load 和 setTimeout 裡裝的也照實際順序）
//   node tools/verify.js --layers → 分層表（js/layers.js）和實際登記的先後有沒有對上
//   加 --bundle 改成載入 dist/ 的合併檔（檢查合併檔和原始檔是不是同一份程式）
//   加 --whole 合併檔整支載入（不拆段），只比載入錯誤、全域內容和模擬；兩種都過才算過
//   加 --days N 改模擬天數（預設 12）；--no-battle 不跑戰鬥測試（一二周目的頭目、妖物、異種，無頭和有畫面流程各一次，加比武）
//
// 純讀取，不改任何專案檔案。
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const has = (k) => args.includes(k);
const DAYS = +(opt('--days') ?? 12);
const BATTLE = !has('--no-battle');
// 雜湊前拿掉 \r：檔案的換行是 CRLF 還是 LF 不影響執行，只會讓函式的文字不同
const sha = (s) => crypto.createHash('sha1').update(String(s).replace(/\r/g, '')).digest('hex').slice(0, 12);

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const srcFiles = [...html.matchAll(/<script src="(js\/[^"?]+\.js)/g)].map((m) => m[1]);
let files = srcFiles;
if (opt('--order')) files = JSON.parse(fs.readFileSync(opt('--order'), 'utf8'));   // 內部用：照另一個順序載入（試排檔案順序）
if (has('--bundle')) {
  const man = JSON.parse(fs.readFileSync(path.join(root, 'dist', 'manifest.json'), 'utf8'));
  files = man.js;
}

// ---------- 假的瀏覽器環境 ----------
function stub(name) {
  const f = function () { return stub(name + '()'); };
  return new Proxy(f, {
    get(t, k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === 'then') return undefined;
      if (k === Symbol.iterator) return function* () {};
      if (k === 'length') return 0;
      if (k === 'style' || k === 'dataset' || k === 'classList') return t[k] || (t[k] = k === 'classList' ? { add() {}, remove() {}, toggle() {}, contains() { return false; } } : {});
      if (k in t) return t[k];
      return stub(name + '.' + String(k));
    },
    set(t, k, v) { t[k] = v; return true; },
    apply() { return stub(name + '()'); },
    construct() { return stub('new ' + name); },
  });
}
const store = new Map();
const localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => store.delete(k), key: (i) => [...store.keys()][i] || null,
  get length() { return store.size; },
};
// 固定的亂數（mulberry32）和時間
let seed = 20261216;
const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const M = Object.create(Math); for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = rnd;
let clock = 1797400000000;
class FDate extends Date { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } }

const timers = []; let tseq = 0, nowFile = '?';
const listeners = {};
const ctx = {
  console: { log() {}, warn() {}, error() {}, info() {}, debug() {} }, Math: M, JSON, Date: FDate,
  setTimeout: (f, d) => { timers.push({ f, d: +d || 0, n: tseq++, file: nowFile }); return tseq; },
  clearTimeout() {}, setInterval: () => 0, clearInterval() {},
  requestAnimationFrame: () => 0, cancelAnimationFrame() {}, performance: { now: () => (clock += 16) - 1797400000000 },
  localStorage, sessionStorage: localStorage,
  TextEncoder, TextDecoder, Map, Set, WeakMap, Promise, URL, structuredClone,
  btoa: (s) => Buffer.from(s, 'binary').toString('base64'), atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  navigator: { userAgent: 'node', maxTouchPoints: 0 }, location: { reload() {}, search: '', hash: '', pathname: '/' },
  matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
  getComputedStyle: () => ({ height: '0', overflowY: 'visible' }), Audio: undefined, indexedDB: undefined,
  Image: function () { return stub('img'); },
  MutationObserver: function () { return { observe() {}, disconnect() {}, takeRecords() { return []; } }; },
  CanvasRenderingContext2D: function () {},
};
ctx.document = stub('document');
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
ctx.addEventListener = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push({ fn, file: nowFile }); };
ctx.removeEventListener = () => {};
vm.createContext(ctx);

// ---------- 找出頂層全域的名字 ----------
const names = new Set();
const srcOf = {};
for (const f of files) {
  const s = (srcOf[f] = fs.readFileSync(path.join(root, f), 'utf8'));
  for (const m of s.matchAll(/^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm)) names.add(m[1]);
  for (const m of s.matchAll(/^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/gm)) names.add(m[1]);
  for (const m of s.matchAll(/\bwindow\.([A-Z][\w$]*)\s*=[^=]/g)) names.add(m[1]);
}
const NAMES = [...names].sort();

// ---------- 追蹤「函式被換掉」 ----------
vm.runInContext(`
var __chain = {}, __site = {}, __repl = {}, __done = new WeakMap(), __objs = new Map();
function __trace(obj, objName) {
  if (!obj || (typeof obj !== 'object' && typeof obj !== 'function')) return;
  var seen = __done.get(obj); if (!seen) __done.set(obj, seen = {});
  var keys; try { keys = Object.getOwnPropertyNames(obj); } catch (e) { return; }
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i]; if (seen[k]) continue;
    var d = Object.getOwnPropertyDescriptor(obj, k);
    if (!d || !d.configurable || d.get || d.set || typeof d.value !== 'function') continue;
    seen[k] = 1;
    (function (k, d) {
      var cur = d.value, key = objName + '.' + k;
      Object.defineProperty(obj, k, { configurable: true, enumerable: d.enumerable,
        get: function () { return cur; },
        set: function (v) { if (typeof v === 'function' && v !== cur) { var __had = typeof cur === 'function'; (__chain[key] = __chain[key] || []).push(String(v)); var st = String(new Error().stack || '').split('\\n'), at = '?'; for (var j = 2; j < st.length; j++) { var mm = st[j].match(/(js\\/[\\w.-]+\\.js):(\\d+)/); if (mm) { at = mm[1] + ':' + mm[2]; break; } } (__site[key] = __site[key] || []).push(at); if (__had && at.indexOf('js/layers.js') !== 0) (__repl[key] = __repl[key] || []).push(at); } cur = v; } });
    })(k, d);
  }
}
`, ctx);
const scan = () => {
  for (const n of NAMES) {
    try { vm.runInContext(`if (typeof ${n} !== 'undefined' && ${n} && typeof ${n} === 'object') __trace(${n}, ${JSON.stringify(n)});`, ctx); } catch (e) {}
  }
};

// ---------- 載入 ----------
// 合併檔預設照「// ===== [段名]」拆回一段一段載入，這樣追蹤包裝順序的細度跟合併前一樣。
// 加 --whole 就整支一起載入（瀏覽器實際的樣子），這時不比包裝順序，只比載入錯誤、全域內容和模擬。
const WHOLE = has('--whole');
const errs = [];
for (const f of files) {
  const parts = WHOLE ? [srcOf[f]] : srcOf[f].split(/\n;\n(?=\/\/ =====+ \[)/);
  let line = 0;
  for (const part of parts) {
    nowFile = f;
    try { vm.runInContext(part, ctx, { filename: f, lineOffset: line }); } catch (e) { errs.push(f + ': ' + String(e && e.message).slice(0, 140)); }
    line += part.split('\n').length + 1;   // 拆段時吃掉了「\n;\n」，補回兩行
    scan();
  }
}
// load 事件，再照延遲時間跑 setTimeout（跑的時候新排的也接著跑），跟瀏覽器裝上包裝的順序一樣
for (const l of listeners.load || []) { nowFile = l.file; try { l.fn(); } catch (e) { errs.push('load@' + l.file + ': ' + String(e && e.message).slice(0, 140)); } scan(); }
let guard = 0, tnow = 0;
while (timers.length && guard++ < 5000) {
  timers.sort((a, b) => (a.t ?? (a.t = tnow + a.d)) - (b.t ?? (b.t = tnow + b.d)) || a.n - b.n);
  const t = timers.shift(); if (t.t > 20000) break;
  tnow = t.t; nowFile = t.file;
  try { if (typeof t.f === 'function') t.f(); } catch (e) { errs.push('timer@' + t.file + ': ' + String(e && e.message).slice(0, 140)); }
  scan();
}
timers.length = 0;
// 之後的模擬要推進時間時用：每一步 50 毫秒，跑到期的 setTimeout，再推一次戰鬥畫面的時間
ctx.__pump = (steps, done) => {
  for (let i = 0; i < steps; i++) {
    tnow += 50;
    for (let g = 0; g < 200; g++) {
      timers.sort((x, y) => (x.t ?? (x.t = tnow - 50 + x.d)) - (y.t ?? (y.t = tnow - 50 + y.d)) || x.n - y.n);
      if (!timers.length || timers[0].t > tnow) break;
      const t = timers.shift();
      try { if (typeof t.f === 'function') t.f(); } catch (e) { ctx.__pumpErr = (ctx.__pumpErr || 0) + 1; ctx.__pumpMsg = String(e && e.message).slice(0, 100); }
    }
    try { vm.runInContext('Explore.update && Explore.update(0.05)', ctx); } catch (e) {}
    if (done && done()) return i;
  }
  return -1;
};

// ---------- 指紋 ----------
// 環境本來就沒有的東西造成的載入錯誤（跟專案無關），比對時照樣比，只是不算失敗
const out = { files: files.length, errs, chain: {}, data: {}, sim: [] };
const chain = vm.runInContext('__chain', ctx);
for (const k of Object.keys(chain).sort()) out.chain[k] = chain[k].map((s) => sha(s));

vm.runInContext(`
function __ser(v, depth, seen) {
  if (v === null) return 'null';
  var t = typeof v;
  if (t === 'function') return 'F' + String(v);
  if (t !== 'object') return t[0] + String(v);
  if (seen.indexOf(v) >= 0) return '@cycle';
  if (depth > 9) return '@deep';
  seen.push(v);
  var s;
  try {
    if (Array.isArray(v)) { s = '[' + v.map(function (x) { return __ser(x, depth + 1, seen); }).join(',') + ']'; }
    else if (v instanceof Map) { s = 'M[' + Array.from(v.entries()).map(function (e) { return __ser(e[0], depth + 1, seen) + '>' + __ser(e[1], depth + 1, seen); }).join(',') + ']'; }
    else if (v instanceof Set) { s = 'S[' + Array.from(v.values()).map(function (x) { return __ser(x, depth + 1, seen); }).join(',') + ']'; }
    else {
      var ks = Object.getOwnPropertyNames(v), parts = [];
      for (var i = 0; i < ks.length; i++) {
        var d = Object.getOwnPropertyDescriptor(v, ks[i]);
        var val; try { val = v[ks[i]]; } catch (e) { val = '@throw'; }
        parts.push(ks[i] + (d && !d.enumerable ? '~' : '') + ':' + __ser(val, depth + 1, seen));
      }
      s = '{' + parts.join(',') + '}';
    }
  } catch (e) { s = '@err'; }
  seen.pop();
  return s;
}
`, ctx);
const SKIP = new Set(['G', '__chain', '__done', '__objs']);
for (const n of NAMES) {
  if (SKIP.has(n)) continue;
  try {
    const s = vm.runInContext(`typeof ${n} === 'undefined' ? '@undef' : __ser(${n}, 0, [])`, ctx);
    out.data[n] = sha(String(s)) + ':' + String(s).replace(/\r/g, '').length;
  } catch (e) { out.data[n] = '@err ' + String(e.message).slice(0, 40); }
}

// ---------- 固定亂數的模擬 ----------
if (DAYS > 0 && !opt('--dump') && !opt('--chains') && !has('--layers') && !has('--structure')) {
  try {
    const r = vm.runInContext(`(() => {
      const log = [], errs = [];
      const snap = (tag) => { let s; try { s = JSON.stringify(G); } catch (e) { s = 'ERR ' + e.message; } log.push([tag, s.length, s]); };
      const safe = (tag, f) => { try { return f(); } catch (e) { errs.push(tag + ': ' + String(e && e.message).slice(0, 120)); } };
      UI.dialog = function (lines, cb) { if (typeof cb === 'function') cb(); };
      UI.dialogChain = function (list, cb) { if (typeof cb === 'function') cb(); };
      UI.modal = function () {}; UI.showSummary = function (s, e, cb) { if (typeof cb === 'function') cb(); };
      UI.checkUnlocks = function (cb) { if (typeof cb === 'function') cb(); };
      UI.unlockPopup = function (l, cb) { if (typeof cb === 'function') cb(); };
      UI.showBusinessEvent = function (ev, done) { let t = ''; try { const c = (ev.choices || []).find((x) => !x.req || x.req()); if (c && c.fn) t = c.fn() || ''; } catch (e) { errs.push('biz ' + ev.title + ': ' + e.message); } done(t, ev.title); };
      UI.confirm = function (t, yes) { if (typeof yes === 'function') yes(); };
      safe('newGame', () => Game.newGame('雲生', 'm', false));
      Game.toNight = function () { this.phase = 'night'; };
      snap('new');
      for (let d = 0; d < ${DAYS}; d++) {
        safe('prep' + d, () => { for (const id of G.menu) for (const k in RECIPE[id].ing) G.stock[k] = Math.max(G.stock[k] || 0, 60); });
        safe('biz' + d, () => {
          Game.startSim();
          let n = 0; while (!Sim.finished && n < 20000) { Sim.speed = 30; Sim.update(0.1); n++; }
        });
        snap('biz' + d);
        // 夜晚：跟每位住客聊一次，再進祕境打兩場（無頭模式，戰鬥同步打完）
        safe('talk' + d, () => { for (const l of G.lodgers.slice()) { const r = State.lodgerTalk(l); if (r && r.event && r.event.choices && r.event.choices[0]) { const c = r.event.choices[0]; if (!c.req || c.req()) c.fn(); } } });
        safe('fight' + d, () => {
          const ids = Object.keys(G.companions).filter((id) => G.companions[id] && G.companions[id].joined !== false).slice(0, 2);
          const area = Object.keys(DUNGEONS)[0];
          Explore.headless = true;
          try {
            G.outedTonight = false;
            if (!Explore.begin(area, ids, 0)) return;
            const r = Explore.run; let g = 0;
            while (r && !r.over && g++ < 12) {
              if (r.battle || r.encounter) break;
              const ds = Explore.deeperState();
              if (r.fi < 0 || (g === 4 && ds.ok)) { Explore.descend(); continue; }
              if (Explore.timeLeft() > 0 && r.pool - Explore.exploreCost(Explore.floorDef()) > r.pool0 * 0.2) { Explore.explore(); continue; }
              break;
            }
            if (Explore.run && !Explore.run.over) Explore.finish(false);
          } finally { Explore.headless = false; }
        });
        snap('night' + d);
        safe('sleep' + d, () => Game.sleep());
        G.rep = Math.max(G.rep, 150 * (d + 1));
        snap('day' + d);
      }
      // ---------- 戰鬥測試：一、二周目各打一輪（頭目、一般妖物），無頭和有畫面流程各一次，再加比武 ----------
      if (${BATTLE}) {
        const base = JSON.stringify(G);
        const bosses = Object.keys(ENEMIES).filter((id) => ENEMIES[id].boss && !ENEMIES[id].arena).slice(0, 14);
        const mobs = Object.keys(ENEMIES).filter((id) => !ENEMIES[id].boss && !ENEMIES[id].arena && !String(id).startsWith('ar_')).filter((_, i) => i % 9 === 0).slice(0, 10);
        const area = Object.keys(DUNGEONS)[0];
        const one = (tag, cyc, lv, id, headless, opts) => {
          G = JSON.parse(base); G.cycle = cyc; G.outedTonight = false; Explore.run = null;
          const ids = Object.keys(G.companions).slice(0, 3);
          G.innLevel = Math.max(G.innLevel || 1, 3); G.nightMin = 0;
          for (const k of ids) { const c = G.companions[k]; c.lv = Math.max(1, Math.min(State.maxLv(), lv)); c.exp = 0; c.job = 'rest'; c.out = false; c.stamina = State.maxSta(k); }
          let res = 'none', steps = 0;
          Explore.headless = headless; __pumpErr = 0;
          try {
            if (!Explore.begin(area, ids.filter((k) => k !== 'player').slice(0, 2), 0)) { res = 'nobegin'; }
            else {
              const r = Explore.run; r.fi = 0; r.pool = r.pool0; r.encounter = null; r.battle = null; r.over = false;
              if (lv > 5 && r.hp) { let sum = 0; for (const k in r.hp) { r.hp[k] = r.hpMax[k] = 6000; sum += 6000; } r.pool = r.pool0 = sum; }   // 要打贏的場次：生命給很多，頭目生命打三折
              if (lv > 5) opts = Object.assign({ weak: 0.3 }, opts || {});
              Explore.startBattle({ id }, opts || {});
              if (!headless) steps = __pump(6000, () => !Explore.run || Explore.run.over || (!Explore.run.battle && !Explore.run.encounter && !(typeof Win55 !== 'undefined' && Win55.cur) && !(typeof Fin79 !== 'undefined' && Fin79.cur)));
              const r2 = Explore.run;
              res = !r2 ? 'gone' : [r2.over ? 'over' : r2.battle ? 'stuck' : 'done', r2.kills, Math.round(r2.pool), (r2.log || []).length].join(',');
              if (!headless) __pump(200);
              if (Explore.run && !Explore.run.over) { Explore.headless = true; Explore.finish(false); }
            }
          } catch (e) { errs.push(tag + ': ' + String(e && e.message).slice(0, 120)); res = 'throw'; }
          Explore.headless = false; Explore.run = null;
          if (__pumpErr) errs.push(tag + ': 計時器裡出錯 ' + __pumpErr + ' 次 ' + __pumpMsg);
          let s; try { s = JSON.stringify(G); } catch (e) { s = 'ERR'; }
          log.push([tag + ' ' + res + (headless ? '' : ' 步' + steps), s.length, s]);
        };
        for (const cyc of [1, 2]) {
          for (const id of bosses) { one('頭目' + cyc + ' ' + id, cyc, cyc === 1 ? 75 : 110, id, true); one('頭目畫面' + cyc + ' ' + id, cyc, cyc === 1 ? 75 : 110, id, false); }
          for (const id of mobs) { one('妖物' + cyc + ' ' + id, cyc, 40, id, true); one('妖物畫面' + cyc + ' ' + id, cyc, 40, id, false); one('異種' + cyc + ' ' + id, cyc, 60, id, true, { elite: true }); }
          for (const id of bosses.slice(0, 5)) one('打輸' + cyc + ' ' + id, cyc, 5, id, true);
          one('打輸畫面' + cyc, cyc, 5, bosses[1], false);
        }
        if (typeof Arena !== 'undefined' && Arena.sim) for (const m of ARENA_MONTHS) safe('比武' + m, () => {
          G = JSON.parse(base); const ids = Object.keys(G.companions).slice(0, 3); G.innLevel = Math.max(G.innLevel || 1, 3); for (const k of ids) { const c = G.companions[k]; c.lv = Math.min(State.maxLv(), 50 + m * 4); c.exp = 0; c.job = 'rest'; c.out = false; c.stamina = State.maxSta(k); }
          let out; Explore.headless = true; try { out = Arena.sim(m, ids.filter((k) => k !== 'player').slice(0, 2)); } finally { Explore.headless = false; }
          log.push(['比武' + m + ' ' + JSON.stringify(out).slice(0, 60), 0, JSON.stringify(out) + JSON.stringify(G)]);
        });
        G = JSON.parse(base);
      }
      return JSON.stringify({ log, errs });
    })()`, ctx);
    const o = JSON.parse(r);
    out.sim = o.log.map(([tag, len, s]) => [tag, len, sha(s)]);
    out.simErrs = o.errs;
  } catch (e) { out.simErrs = ['模擬中斷：' + String(e && e.message)]; }
}

// --structure：給 tools/check.js 用，印出 JSON：用舊寫法換掉既有函式的地方、分層表的檢查、載入錯誤
if (has('--structure')) {
  const o = JSON.parse(vm.runInContext(`JSON.stringify({ repl: __repl, check: Layers.check(), miss: Object.keys(LAYER_ORDER).map((k) => { const K = Layers.keys[k]; const m = LAYER_ORDER[k].filter((l) => !K || !K.where[l]); return m.length ? k + '〔' + m.join(',') + '〕' : ''; }).filter(Boolean) })`, ctx));
  o.loadErrs = errs;
  console.log(JSON.stringify(o));
  process.exit(0);
}
// --layers：載入完之後，分層表和實際登記的先後有沒有對上、哪些函式還被舊寫法的包裝切成好幾段
if (has('--layers')) {
  console.log(vm.runInContext(`Layers.check() + '\\n被舊寫法切開的：' + (Object.keys(Layers.keys).filter((k) => Layers.keys[k].stages.filter((st) => Object.keys(st.fns).length).length > 1).join('、') || '沒有') + '\\n表裡有、但沒有登記的層：' + (Object.keys(LAYER_ORDER).map((k) => { const K = Layers.keys[k]; const m = LAYER_ORDER[k].filter((l) => !K || !K.where[l]); return m.length ? k + '〔' + m.join(',') + '〕' : ''; }).filter(Boolean).join('、') || '沒有')`, ctx));
  process.exit(0);
}
// --chains 檔名：把每個函式被換掉的每一層原文存成 JSON（整理工具用）
if (opt('--chains')) { fs.writeFileSync(opt('--chains'), JSON.stringify(chain)); fs.writeFileSync(opt('--chains').replace(/\.json$/, '') + '-site.json', JSON.stringify(vm.runInContext('__site', ctx))); console.log('已存包裝原文：' + Object.keys(chain).length + ' 個函式'); process.exit(0); }
// --dump 名字：印出這個函式實際被換掉的順序（由內到外），每一層印開頭幾行，不跑模擬也不比對
if (opt('--dump')) {
  const k = opt('--dump'), c = chain[k] || chain[k.replace(/^E\./, 'Explore.')] || [];
  console.log(`${k}：被換掉 ${c.length} 次（由內到外）`);
  c.forEach((src, i) => console.log(`--- 第 ${i + 1} 層\n` + src.split('\n').slice(0, +(opt('--lines') || 6)).map((l) => l.slice(0, 160)).join('\n')));
  process.exit(0);
}
// ---------- 存檔或比對 ----------
const save = opt('--save'), cmp = opt('--compare');
if (save) {
  fs.writeFileSync(save, JSON.stringify(out));
  console.log(`已存：${files.length} 個檔案、被換過的函式 ${Object.keys(out.chain).length} 個、全域 ${Object.keys(out.data).length} 個、模擬記錄 ${out.sim.length} 筆`);
  console.log(`載入錯誤 ${errs.length} 個、模擬錯誤 ${(out.simErrs || []).length} 個`);
  for (const e of errs.concat(out.simErrs || []).slice(0, 12)) console.log('   ' + e);
}
if (cmp) {
  const a = JSON.parse(fs.readFileSync(cmp, 'utf8')), diff = [];
  const strip = (e) => e.replace(/^[^:]+: /, '');      // 錯誤訊息不比檔名（合併後檔名會變）
  const ea = a.errs.map(strip).sort().join('|'), eb = out.errs.map(strip).sort().join('|');
  if (ea !== eb) diff.push('載入錯誤不一樣：\n   原本 ' + a.errs.join('；') + '\n   現在 ' + out.errs.join('；'));
  if (!WHOLE) for (const k of new Set([...Object.keys(a.chain), ...Object.keys(out.chain)])) {
    const x = (a.chain[k] || []).join('>'), y = (out.chain[k] || []).join('>');
    if (x !== y) diff.push(`包裝順序不一樣：${k}（原本 ${(a.chain[k] || []).length} 層，現在 ${(out.chain[k] || []).length} 層）`);
  }
  for (const k of new Set([...Object.keys(a.data), ...Object.keys(out.data)])) if (a.data[k] !== out.data[k]) diff.push(`全域內容不一樣：${k}`);
  const n = Math.max(a.sim.length, out.sim.length);
  for (let i = 0; i < n; i++) if (String(a.sim[i]) !== String(out.sim[i])) { diff.push(`模擬從「${(a.sim[i] || out.sim[i])[0]}」開始不一樣`); break; }
  if (String(a.simErrs) !== String(out.simErrs)) diff.push('模擬錯誤不一樣：' + (out.simErrs || []).join('；'));
  if (!diff.length) console.log(`完全一樣（被換過的函式 ${Object.keys(out.chain).length} 個、全域 ${Object.keys(out.data).length} 個、模擬記錄 ${out.sim.length} 筆）`);
  else {
    // 模擬的差異排最前面；整理結構時「包裝順序」「全域內容」的差異可能是預期中的，加 --sim-only 只看模擬
    const simDiff = diff.filter((d) => d.startsWith('模擬'));
    if (has('--sim-only')) { if (simDiff.length) { for (const d of simDiff) console.log(' - ' + d); process.exitCode = 1; } else console.log(`模擬完全一樣（${out.sim.length} 筆；另有 ${diff.length} 處包裝或全域的差異沒有列出）`); }
    else { console.log(`有 ${diff.length} 處不一樣：`); for (const d of simDiff.concat(diff.filter((d) => !d.startsWith('模擬'))).slice(0, 60)) console.log(' - ' + d); process.exitCode = 1; }
  }
}
if (!save && !cmp) console.log(JSON.stringify({ files: out.files, errs, chain: Object.keys(out.chain).length, data: Object.keys(out.data).length, sim: out.sim.length, simErrs: out.simErrs }, null, 1));
