// 營業第 4 包：原本的 4 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v52events、v64hint、v64room、v65barter

;
// ===== [v52events.js] 把奇遇和客人事件接進遊戲（v104：住客事件要住著對的人 `V52Ev.WHO`／`whoMatch`，營業中事件要… =====
// 用途：把奇遇和客人事件接進遊戲（v104：住客事件要住著對的人 `V52Ev.WHO`／`whoMatch`，營業中事件要店裡坐著對的客人 `V52Ev.SEAT`／`seatOK`，`V52Ev.extra` 收別的檔案加的住客事件）
// ============================================================
//  v52events：劇情改稿新增的「各地點的奇遇」與「客人事件」
//  文字在 v52eventsdata.js（docs/story-tool/build/gen52_events.js 從 story.json 產生），這裡只管接進遊戲。
//
//  ・奇遇 48 個：接進 EX_EVENTS（id = ne_<key>），出現在標籤「地區・地圖名」的那一層
//      每一輪每個最多一次（原本的 once 旗標 G.dungeon.flags['ev_ne_<key>']，新的一輪會重置）
//      權重 = 同地區「一般奇遇」（沒有季節、前置、同行條件的）的平均；地區裡沒有一般奇遇的，用全部地區的平均
//      頭目地盤那一層（v39dish）平常搜不到東西：寫在那一層的新奇遇移到上一層（v53），標題用上一層的名字
//      「（某某在場時）」的結果：那位夥伴在隊伍裡就換成那一版
//  ・客人事件 32 個（一類一天最多一件；同一類全部出現過以前不會重複）
//      早上開門：剛開門（開門後 5～45 分鐘）出現；打烊前：快打烊（打烊前 2～25 分鐘）出現。包場日都不出現
//      營業中：加進 BUSINESS_EVENTS（每天四成機率、10:00～17:00 出一件；2026-12-17 從五成調低），權重 = 原本營業事件的平均 × BIZ_K
//      出現的機率見 V52Ev.P（v53 調低成每一類大約三成）；彈窗標題用 V52Ev.NAME 的短標題
//      住客：有住客時，按「開門營業」（早上那幾件）或進入夜晚（其他幾件）時出現
//      「（某某在場時）」：營業時段看那位夥伴今天有沒有在店裡上工（掌勺、跑堂、櫃檯、雜役、表演）；住客事件看他人在不在客棧
//  ・效果照句尾括號（括號文字照原樣顯示），對照見 V52Ev.apply*
//      體力：奇遇裡是探索用的那條體力（x.stamina，跟原本奇遇一樣）；「全隊體力」是隊伍裡每個人各加減那麼多
//            客人事件裡是少掌櫃自己的體力
//      住客滿意大增／下降：目前每一組住客的滿意 +15／-10（原本住客事件的級距）
//      選項或結果要花錢的，錢不夠時那個選項不能選（銀兩不足）
//  ・v104：住客事件要真的住著對得上的客人才會出現（V52Ev.WHO，例如「書生被隔壁吵醒」要住著書生和另一位男客人），
//    營業中提到某種在座客人的事件，要店裡坐著那種客人（V52Ev.SEAT）；v104guest.js 的住客事件也從這裡一起抽（V52Ev.extra）
//  ・新的存檔欄位 G.v52ev = { d: { 各時段今天擲過骰的日子 }, bag: { 類別: [這一輪出現過的 key] } }，舊存檔沒有就從空的開始
//  （載入順序：v52eventsdata → v52events；Game／UI 的掛鉤在 window load 之後、v43ui 掛完之後才裝）
// ============================================================
const V52Ev = {
  // v53（作者決定：新事件少一點，每一類大約三成）：早上開門、打烊前一天一次 0.3；住客早上、晚上各擲一次 0.16（一天合起來約三成）
  // 2026-12-17（使用者覺得營業時事件太多）：早上開門、打烊前 0.3 → 0.2；住客 0.16 → 0.12（一天合起來約兩成多）
  P: { open: 0.2, close: 0.2, lodge: 0.12 },
  BIZ_K: 0.6,                                   // 營業中：新事件的權重是原本營業事件平均的 0.6 倍
  OPEN: [5, 45], CLOSE: [2, 25],                // 開門後幾分鐘、打烊前幾分鐘
  AM: { n_otterkid: 1, n_donkey: 1, n_feverchild: 1, n_gourd: 1 },   // 住客事件裡寫明是早上的
  // v104：住客事件要住著誰（每一格要有一組住客對得上：t 類型，f 另外的條件；兩格要是不同組）
  WHO: {
    n_snore: [{ t: ['scholar'] }, { t: null, f: (l) => l.type !== 'kid' && !(l.look && l.look.g === 'f') }],
    n_sleepwalk: [{ t: ['taoist'], f: (l) => l.size >= 2 || V52Ev.kidLook(l) }],
    n_coldknees: [{ t: ['elder'], f: (l) => !!(l.look && l.look.g === 'f') }],
    n_escortbox: [{ t: ['escort'] }],
    n_nightsong: [{ t: ['artist'], f: (l) => l.size >= 2 }],
    n_otterkid: [{ t: ['yao'], f: (l) => l.size === 1 && V52Ev.kidLook(l) }],
    n_donkey: [{ t: ['merchant'] }],
    n_homeletter: [{ t: ['soldier'], f: (l) => !(l.look && l.look.g === 'f') }],
    n_feverchild: [{ t: ['merchant', 'traveler'], f: (l) => l.size >= 2 }],
    n_gourd: [{ t: ['taoist'], f: (l) => !V52Ev.kidLook(l) }],
  },
  // v104：營業中的事件寫到「已經坐在店裡的某種客人」的，要店裡真的坐著那種客人
  SEAT: {
    d_saltyoldman: { t: ['elder', 'official', 'merchant'], f: (p) => !(p.members[0].look && p.members[0].look.g === 'f') },
    d_hiddentail: { t: ['yao'] },
    d_oldcouple: { t: ['elder'], f: (p) => p.size >= 2 },
    d_fastingmonk: { t: ['taoist'] },
    d_noodlebet: { t: ['farmer', 'traveler', 'escort', 'soldier'], f: (p) => p.size >= 2 },
    d_painter: { t: ['artist', 'scholar'] },
  },
  extra: [],   // v104guest.js 加的住客事件：{ key, cat: '住客', am, who: [...], make(l) }
  TITLE: { '早上開門': '早上開門', '營業中': '營業中', '打烊前': '打烊前', '住客': '住客' },
  // 每件事件的短標題（v53）；彈窗、營業日誌都用這個
  NAME: {
    d_escort: '趕路的鏢師', d_tanuki: '狸精換粥', d_watchman: '睡著的更夫', d_softporridge: '熬爛一點的粥', d_swordrider: '冒煙的飛劍', d_bridalparty: '迎親的隊伍',
    d_matchmeal: '相親宴', d_saltyoldman: '多了半撮鹽', d_lostchild: '走丟的孩子', d_painter: '用畫抵帳', d_hiddentail: '斗笠下的尾巴', d_noodlebet: '比吃麵',
    d_bugscam: '碗裡的蟲', d_rainshelter: '擠進門的路人', d_oldcouple: '分一碗麵', d_fastingmonk: '辟穀的修士',
    n_lastbowl: '最後一碗麵', n_fortyyears: '離鄉三十年', n_hiddentail: '山裡來的客人', n_abacus: '押在櫃檯的算盤', n_lanterngirl: '三文錢的宵夜', n_leftovers: '挑嘴的老饕',
    n_snore: '打呼像打雷', n_sleepwalk: '夢遊的道童', n_coldknees: '一盆熱水', n_escortbox: '窗外的人影', n_nightsong: '半夜吊嗓子', n_otterkid: '鵝卵石房錢',
    n_donkey: '啃菜的驢子', n_homeletter: '一封家書', n_feverchild: '發燒的孩子', n_gourd: '忘了帶走的酒葫蘆',
  },
  WORK: ['cook', 'waiter', 'desk', 'cleaner', 'perform'],
  ALIAS: { '蜂蜜': '野蜂蜜' },
  LODGE: { up: 15, down: -10 },
  floorMap: {}, weights: {}, miss: [], byCat: {},

  // ---------- 小工具 ----------
  st() {
    const S = G.v52ev || (G.v52ev = {});
    S.d = S.d || {}; S.bag = S.bag || {};
    return S;
  },
  ing(name) {
    if (typeof INGREDIENTS === 'undefined') return null;
    const n = V52Ev.ALIAS[name] || name;
    if (INGREDIENTS[n]) return n;
    for (const k in INGREDIENTS) if (INGREDIENTS[k].name === n) return k;
    return null;
  },
  tx(t, who) { t = String(t || '').replace(/\n/g, ''); return typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(t, who || 'narr') : t; },
  plain(t) { return String(t || '').replace(/<[^>]+>/g, ''); },
  // 這個選項連同結果一共要先付多少錢
  need(o, res) { let n = 0; for (const f of (o.cost || []).concat(res.fx || [])) if (f[0] === 'money' && f[1] < 0) n -= f[1]; return n; },
  withReq(c, need) { if (need > 0) { c.req = () => G.money >= need; c.reqText = '銀兩不足'; } return c; },

  // ---------- 同一類不重複 ----------
  pick(cat, ok) {
    const S = V52Ev.st(), L = (V52Ev.byCat[cat] || []).filter((e) => !ok || ok(e));
    if (!L.length) return null;
    const used = S.bag[cat] || (S.bag[cat] = []);
    let fresh = L.filter((e) => !used.includes(e.key));
    if (!fresh.length) { S.bag[cat] = used.filter((k) => !L.some((e) => e.key === k)); fresh = L; }   // 這一批都出現過了：重新來過
    return U.pick(fresh);
  },
  mark(cat, key) { const S = V52Ev.st(), b = S.bag[cat] || (S.bag[cat] = []); if (!b.includes(key)) b.push(key); },
  bagOK(cat, key) {
    const S = V52Ev.st(), used = S.bag[cat] || [], all = V52Ev.byCat[cat] || [];
    if (all.length && all.every((e) => used.includes(e.key))) { S.bag[cat] = []; return true; }
    return !used.includes(key);
  },

  // —— v104：住客、在座客人對不對得上 ——
  kidLook(l) { return !!(l && l.look && l.look.fig && l.look.fig.outfit === 'kid'); },
  // 回傳對得上的住客（每一格一組，不重複）；對不上回傳 null
  whoMatch(need) {
    if (!need) return [];
    const L = (G.lodgers || []).filter((l) => !l.checkout), used = [];
    for (const w of need) {
      const l = L.find((x) => !used.includes(x) && (!w.t || w.t.includes(x.type)) && (!w.f || w.f(x)));
      if (!l) return null;
      used.push(l);
    }
    return used;
  },
  seatOK(key) {
    const w = V52Ev.SEAT[key];
    if (!w) return true;
    if (typeof Sim === 'undefined' || !Sim.parties) return false;
    return Sim.parties.some((p) => p.table && ['toSeat', 'ordering', 'waitFood', 'eating'].includes(p.state) && w.t.includes(p.type) && (!w.f || w.f(p)));
  },

  // ============ 奇遇 ============
  // 「全隊體力 ±n」：隊伍裡每個人各 ±n（扣的時候跟原本一樣不會扣到見底）
  team(n, x) {
    const r = x.run;
    if (!r) return;
    if (!r.arena && typeof HP48 !== 'undefined') {
      HP48.ensure(r);
      if (n > 0) { for (const id of r.party) { const cur = Math.max(0, r.sta[id] || 0); r.sta[id] = Math.max(cur, Math.min(State.maxSta(id), cur + n)); } return; }
      let keep = Math.max(0, HP48.left(r) - 1);
      for (const id of r.party) { const cur = Math.max(0, r.sta[id] || 0), d = Math.min(-n, cur, keep); r.sta[id] = cur - d; keep -= d; }
      return;
    }
    x.stamina(n * r.party.length);
  },
  applyEx(fx, x) {
    for (const f of fx) switch (f[0]) {
      case 'money': case 'tip': x.money(f[1]); break;
      case 'rep': x.rep(f[1]); break;
      case 'exp': x.exp(f[1]); break;
      case 'sta': x.stamina(f[1]); break;
      case 'team': V52Ev.team(f[1], x); break;
      case 'aff': x.aff(f[1]); break;
      case 'affTo': x.affTo(f[1], f[2]); break;
      case 'stone': x.stone(f[1]); break;
      case 'item': { const id = V52Ev.ing(f[1]); if (id) x.item(id, f[2]); else if (typeof console !== 'undefined') console.warn('v52events：找不到食材', f[1]); break; }
      default: if (typeof console !== 'undefined') console.warn('v52events：奇遇不支援的效果', f);
    }
  },
  makeEx(ev, x, title) {
    const r = x.run, on = (id) => !!(r && r.party && r.party.includes(id));
    return {
      title: title || ev.map, text: ev.intro.join('<br>'),
      choices: ev.opts.map((o) => {
        const res = o.w && on(o.w.who) ? o.w : o.r;
        return V52Ev.withReq({ text: o.t, v52: res.i, fn: () => { V52Ev.applyEx((o.cost || []).concat(res.fx), x); return String(res.t).replace(/\n/g, ''); } }, V52Ev.need(o, res));
      }),
    };
  },
  // 標籤的「地區・地圖名」→ 樓層 id
  floorOf(area, map) {
    for (const ak in DUNGEONS) {
      const A = DUNGEONS[ak]; if (A.name !== area) continue;
      const f = (A.floors || []).find((f) => f.name === map);
      if (f) return { area: ak, floor: f.id };
    }
    return null;
  },
  // 同地區一般奇遇的平均權重
  calcWeights() {
    const gen = (e) => !!e && !e.v52 && !(e.seasons || e.months || e.need || e.with || e.flag || e.noflag || e.cond || e.boss);
    const all = [], per = {};
    for (const ak in DUNGEONS) {
      const fl = (DUNGEONS[ak].floors || []).map((f) => f.id), ws = [];
      for (const id in EX_EVENTS) { const e = EX_EVENTS[id]; if (Array.isArray(e.floors) && e.floors.some((f) => fl.includes(f)) && gen(e)) ws.push(e.weight || 1); }
      if (typeof NIGHT_EVENTS !== 'undefined' && typeof EVENT_FLOORS !== 'undefined') for (const e of NIGHT_EVENTS) if (!e.cond && (EVENT_FLOORS[e.id] || []).some((f) => fl.includes(f))) ws.push(e.weight || 1);
      per[ak] = ws; all.push(...ws);
    }
    const avg = (L) => L.reduce((a, b) => a + b, 0) / L.length;
    const g = all.length ? avg(all) : 1;
    for (const ak in per) V52Ev.weights[ak] = Math.round((per[ak].length ? avg(per[ak]) : g) * 100) / 100;
  },
  DRY: ['r_lamp', 'r_moon', 'm_monkey'],   // v245：放河燈、撈月亮、雜耍班子，下雨下雪的晚上不出現
  installEx() {
    if (typeof EX_EVENTS === 'undefined' || typeof DUNGEONS === 'undefined') return;
    V52Ev.calcWeights();
    for (const ev of V52_EVENTS.ex) {
      const at = V52Ev.floorOf(ev.area, ev.map);
      if (!at) { V52Ev.miss.push(`${ev.key}（${ev.area}・${ev.map}）`); continue; }
      // 頭目地盤那一層平常搜不到東西：寫在那一層的奇遇移到上一層（v53，作者決定），標題也換成那一層的名字
      const up = typeof Dish39 !== 'undefined' && Dish39.PREV && Dish39.PREV[at.floor];
      if (up) { at.lair = at.floor; at.floor = up; at.name = V52Ev.floorName(at.area, up) || ev.map; }
      V52Ev.floorMap[ev.key] = at;
      EX_EVENTS['ne_' + ev.key] = { v52: ev.key, once: true, floors: [at.floor], weight: V52Ev.weights[at.area] || 1, cond: V52Ev.DRY.includes(ev.key) ? () => !/rain|snow/.test(World.wx(at.floor)) : undefined, make: (x) => V52Ev.makeEx(ev, x, at.name) };
    }
    if (V52Ev.miss.length && typeof console !== 'undefined') console.warn('v52events：對不上地圖的奇遇', V52Ev.miss);
  },
  floorName(area, id) { const f = ((DUNGEONS[area] && DUNGEONS[area].floors) || []).find((x) => x.id === id); return f ? f.name : ''; },

  // ============ 客人事件 ============
  // 營業時段：今天在店裡上工；住客事件：人在客棧
  present(id, work) {
    const c = G.companions && G.companions[id];
    if (!c || id === 'player') return false;
    if (typeof State !== 'undefined' && State.available && !State.available(id)) return false;
    return !work || V52Ev.WORK.includes(c.job);
  },
  // sim：營業中的 Sim；沒有的話（早上、晚上）直接改 G
  gctx(sim) {
    return {
      sim,
      money(n) { const d = Math.max(-G.money, n); G.money += d; if (sim && sim.stats) sim.stats.eventMoney += d; },   // v172：錢不夠扣的時候，統計記實際扣掉的數（跟 sim.js 的同一種函式一樣）
      tip(n) { G.money += n; if (sim && sim.stats) sim.stats.tips += n; },
      rep(n) { if (sim && sim.stats) sim.stats.repDelta += n; else G.rep = Math.max(0, G.rep + n); },
      sat(n) { if (sim && sim.parties) sim.parties.forEach((p) => { if (p.table) p.penalty -= n; }); },
      sta(n) { const c = G.companions.player; c.stamina = U.clamp(Math.round(c.stamina + n), 0, State.maxSta('player')); },
      item(name, n) { const id = V52Ev.ing(name); if (id) G.stock[id] = (G.stock[id] || 0) + n; else if (typeof console !== 'undefined') console.warn('v52events：找不到食材', name); },
      lodge(d) { const v = d > 0 ? V52Ev.LODGE.up : V52Ev.LODGE.down; for (const l of G.lodgers || []) l.sat = U.clamp((l.sat || 0) + v, 0, 100); },
    };
  },
  applyGuest(fx, cx) {
    for (const f of fx) switch (f[0]) {
      case 'money': cx.money(f[1]); break;
      case 'tip': cx.tip(f[1]); break;
      case 'rep': cx.rep(f[1]); break;
      case 'sat': cx.sat(f[1]); break;
      case 'sta': cx.sta(f[1]); break;
      case 'item': cx.item(f[1], f[2]); break;
      case 'lodge': cx.lodge(f[1]); break;
      case 'stone': G.stone += f[1]; break;
      case 'later': (G.pending || (G.pending = [])).push(Object.assign({ day: G.day + f[1] }, f[2], f[2].item ? { item: [V52Ev.ing(f[2].item[0]), f[2].item[1]] } : null)); break;   // ['later', 幾天後, { money、rep、stone、item:[食材名, 份數], text }]：過幾天的早上才發生（State.nextDay 處理）
      case 'affTo': { const c = G.companions[f[1]]; if (c && typeof Aff !== 'undefined') Aff.add(c, f[2]); break; }
      default: if (typeof console !== 'undefined') console.warn('v52events：客人事件不支援的效果', f);
    }
  },
  makeGuest(ev, cx, work) {
    return {
      title: V52Ev.NAME[ev.key] || V52Ev.TITLE[ev.cat] || ev.cat, text: V52Ev.tx(ev.intro.join('<br>')), v52: ev.key,
      choices: ev.opts.map((o) => {
        const res = o.w && V52Ev.present(o.w.who, work) ? o.w : o.r;
        return V52Ev.withReq({ text: V52Ev.tx(o.t, 'player'), v52: res.i, fn: () => { V52Ev.applyGuest((o.cost || []).concat(res.fx), cx); return V52Ev.tx(res.t); } }, V52Ev.need(o, res));
      }),
    };
  },
  // 彈窗（樣子跟原本營業事件一樣）；沒有畫面（無頭測試）時用 V52Ev.auto 或第一個能選的
  show(ev, done, btn) {
    const jr = (c, r) => { try { if (typeof Journal !== 'undefined') Journal.add(ev.icon || '⚡', `${ev.title}「${Journal.short(ev.text, 14)}」→ 選擇「${Journal.clean(c.text)}」：${Journal.short(r || '', 36)}`); } catch (e) { Dbg.err(e); } };
    if (V52Ev.auto || typeof document === 'undefined' || typeof UI === 'undefined' || !UI.modal) {
      const i = V52Ev.auto ? V52Ev.auto(ev) : ev.choices.findIndex((c) => !c.req || c.req());
      const c = ev.choices[i];
      const r = c ? c.fn() : '';
      if (c) jr(c, r);
      return done(r);
    }
    const choices = ev.choices.map((c) => {
      const ok = !c.req || c.req();
      return { text: c.text + (ok ? '' : `<small>（${c.reqText}）</small>`), disabled: !ok, cls: ok ? '' : 'dim',
        fn: () => { const r = c.fn(); jr(c, r); UI.renderTop(); UI.modal(`<h2>${ev.title}</h2><p>${r}</p>`, [{ text: btn || '繼續', cls: 'primary', fn: () => done(r) }], { noClose: true }); } };
    });
    Act180.say('event');   // v209：有事發生，敲一下梆子
    UI.modal(`<h2>${ev.icon || '⚡'} ${ev.title}</h2><p>${ev.text}</p>`, choices, { noClose: true, choices: true });   // v163：選項直排（ui-06 的 Choice163）
  },

  // —— 營業時段：早上開門、打烊前 ——
  simInit(sim) {
    sim.v52 = { open: Infinity, close: Infinity };
    if (typeof G === 'undefined' || !G) return;
    const S = V52Ev.st(), d = G.day;
    if (S.d.open !== d) { S.d.open = d; if (Math.random() < V52Ev.P.open) sim.v52.open = OPEN_MIN + U.rand(V52Ev.OPEN[0], V52Ev.OPEN[1]); }
    if (S.d.close !== d) { S.d.close = d; if (Math.random() < V52Ev.P.close) sim.v52.close = CLOSE_MIN - U.rand(V52Ev.CLOSE[0], V52Ev.CLOSE[1]); }
  },
  simStep(sim) {
    const v = sim.v52;
    if (!v || sim.paused || sim.finished || !sim.active || sim.bq) return;
    if (sim.t >= v.open) { v.open = Infinity; return V52Ev.fireSim(sim, '早上開門'); }
    if (sim.t >= v.close && !sim.closed) { v.close = Infinity; return V52Ev.fireSim(sim, '打烊前'); }
  },
  fireSim(sim, cat, ev) {
    ev = ev || V52Ev.pick(cat);
    if (!ev) return false;
    V52Ev.mark(cat, ev.key);
    const e = V52Ev.makeGuest(ev, V52Ev.gctx(sim), true);
    sim.paused = true;
    V52Ev.show(e, (res) => {
      sim.stats.events.push({ title: e.title, result: res });
      sim.log(`【${e.title}】${V52Ev.plain(res)}`, 'sys');
      sim.paused = false;
    }, '繼續營業');
    return true;
  },
  // —— 營業中：加進原本的營業事件 ——
  installBiz() {
    if (typeof BUSINESS_EVENTS === 'undefined') return;
    const base = BUSINESS_EVENTS.filter((e) => !e.v52);
    const w = (base.length ? Math.round(base.reduce((s, e) => s + (e.weight || 1), 0) / base.length * 100) / 100 : 1) * V52Ev.BIZ_K;
    V52Ev.weights.biz = w;
    const L = V52Ev.byCat['營業中'] || [];
    // 出現過的先不重複；還沒出現的權重跟著放大，整類出現的機會不變
    const wNow = () => { const used = V52Ev.st().bag['營業中'] || [], left = L.filter((e) => !used.includes(e.key)).length; return left ? w * L.length / left : w; };
    for (const ev of L) {
      if (BUSINESS_EVENTS.some((e) => e.id === 'ng_' + ev.key)) continue;
      BUSINESS_EVENTS.push({
        id: 'ng_' + ev.key, v52: ev.key,
        get weight() { try { return wNow(); } catch (e) { return w; } },
        cond: () => V52Ev.seatOK(ev.key) && V52Ev.bagOK('營業中', ev.key) && (ev.key !== 'd_rainshelter' || G.weather === 'rain' || G.weather === 'snow'),
        make: (ctx) => { V52Ev.mark('營業中', ev.key); const sim = typeof Sim !== 'undefined' && Sim.active ? Sim : null; return V52Ev.makeGuest(ev, V52Ev.gctx(sim), true); },
      });
    }
  },
  // —— 住客：早上（按開門營業）或晚上（進入夜晚）——
  lodgeTry(when, then) {
    if (typeof G === 'undefined' || !G || typeof V52_EVENTS === 'undefined') return false;
    if (typeof Explore !== 'undefined' && Explore.run) return false;
    if (when === 'am' && !(G.menu && G.menu.length)) return false;
    const S = V52Ev.st(), k = 'l' + when;
    if (S.d[k] === G.day || S.d.lodge === G.day) return false;
    S.d[k] = G.day;
    if (!(G.lodgers && G.lodgers.length) || Math.random() >= V52Ev.P.lodge) return false;
    return V52Ev.fireLodge(when, then);
  },
  fireLodge(when, then, ev) {
    // v104：只挑住客對得上的事件（V52Ev.WHO）；v104guest.js 的住客事件（V52Ev.extra）一起抽
    const am = (e) => (e.make ? !!e.am : !!V52Ev.AM[e.key]) === (when === 'am');
    ev = ev || V52Ev.pick('住客', (e) => am(e) && !!V52Ev.whoMatch(e.make ? e.who : V52Ev.WHO[e.key]));
    if (!ev) return false;
    V52Ev.st().d.lodge = G.day;
    V52Ev.mark('住客', ev.key);
    let e;
    if (ev.make) {
      const who = V52Ev.whoMatch(ev.who) || [];
      e = ev.make(who[0] || (G.lodgers || [])[0], who);
      if (!e) return false;
      e.v52 = ev.key;
    } else e = V52Ev.makeGuest(ev, V52Ev.gctx(null), false);
    e.icon = '🛏';
    V52Ev.show(e, () => { if (then) then(); }, '繼續');
    return true;
  },
  installGame() {
    if (V52Ev._game || typeof Game === 'undefined') return;
    V52Ev._game = true;
    const ob0 = Layers.below('Game.openBusiness', 'v52events', Game);
    if (ob0) Layers.add('Game.openBusiness', 'v52events', function () {
      const self = this, args = arguments;
      try { if (V52Ev.lodgeTry('am', () => ob0.apply(self, args))) return; } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      return ob0.apply(this, arguments);
    }, Game);
    const tn0 = Layers.below('Game.toNight', 'v52events', Game);
    if (tn0) Layers.add('Game.toNight', 'v52events', function () {
      const self = this, args = arguments;
      try { if (V52Ev.lodgeTry('pm', () => tn0.apply(self, args))) return; } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      return tn0.apply(this, arguments);
    }, Game);
  },
};

(function () {
  if (typeof V52_EVENTS === 'undefined') return;
  for (const ev of V52_EVENTS.guest) (V52Ev.byCat[ev.cat] = V52Ev.byCat[ev.cat] || []).push(ev);
  try { V52Ev.installEx(); } catch (e) { if (typeof console !== 'undefined') console.error('v52events 奇遇', e); }
  try { V52Ev.installBiz(); } catch (e) { if (typeof console !== 'undefined') console.error('v52events 營業事件', e); }
  if (typeof Sim !== 'undefined' && Sim.init && Sim.step) {
    const in0 = Layers.below('Sim.init', 'v52events', Sim);
    Layers.add('Sim.init', 'v52events', function () { const out = in0.apply(this, arguments); try { V52Ev.simInit(this); } catch (e) { if (typeof console !== 'undefined') console.error(e); } return out; }, Sim);
    const st0 = Layers.below('Sim.step', 'v52events', Sim);
    Layers.add('Sim.step', 'v52events', function () { const out = st0.apply(this, arguments); try { V52Ev.simStep(this); } catch (e) { if (typeof console !== 'undefined') console.error(e); } return out; }, Sim);
  }
  // Game 的掛鉤：等 v43ui（load 後 30ms）掛完再掛，這樣住客事件會先跳出來，原本開門前的提醒、晚上存檔都照舊
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(() => V52Ev.installGame(), 60));
})();

;
// ===== [v64hint.js] 夜晚住客旁的一句話：就是住客這時候在房裡做的事，跟客房小窗畫的同一個動作（`Act64.of`） =====
// ============================================================
//  v64 夜晚住客名單：每位住客旁邊一句話，暗示今晚聊下去大概會有什麼
//  ・結果在 State.lodgerKind 先擲好（交談時照這個結果走）
//  ・v135：這句話改成住客現在在房裡做的事（Act64.of，見 v64room.js 的 ACTS64），長按客房看到的就是這個動作；
//    原本那幾句看不出來的樣子（袖口的油漬、對夥計笑）拿掉了，時間往後走、住客睡著了，這句話也跟著換
//  ・只講看到的樣子，不講會得到什麼
// ============================================================
const Hint64 = {
  text(l) {
    if (!l || l.talked || typeof Act64 === 'undefined' || typeof Room64 === 'undefined' || !G) return '';
    try {
      const E = Room64.env();
      if (E.ph !== 'night') { E.ph = 'night'; E.min = typeof State !== 'undefined' && State.nightNow ? State.nightNow() : 21 * 60; }
      const A = Act64.of(l, E);
      return A && A.a ? A.a.t : '';
    } catch (e) { return ''; }
  },
  html(l) {
    const t = Hint64.text(l);
    return t ? `<div class="lh64">${U.esc(t)}</div>` : '';
  },
};

;
// ===== [v64room.js] 長按客房看房裡情形的小窗；住客在房裡做什麼（`ACTS64`／`Act64`，夜晚名單那句話也用這個） =====
// ============================================================
//  v64 客房內景：按住下方客房欄的一間房，遊戲畫面右下角跳出房裡的樣子
//  ・住客在房裡做的事跟時間有關：晚上越晚睡著的人越多；白天喝茶、看書、做自己的事
//  ・v135：動作表 ACTS64（每個動作一句話＋畫在房裡哪裡），Act64.of 算出住客這時候在做什麼，
//    小窗的畫面、小窗下面那行字、夜晚名單上那句話（Hint64）都用同一個結果
//    晚上照今晚聊下去會怎樣挑動作（KIND64）；聊過以後、白天、只是閒聊的人做平常會做的事（ACT64 照客人類型）
//    每個時辰換一個動作，同一個人不連著做同一件事，同一個時辰不同住客盡量不撞；睡相也分好幾種（SLEEP64）
//  ・家具跟著客棧等級換：一級是破木桌椅和普通木床，越往上越講究
//  ・手機：按住才顯示、放開就收（按著可以滑到別間）；滑鼠：停在房間上就顯示
//  ・順便：遊戲裡的字不能被選取（手機上點著不放也不會跳出選取框）
// ============================================================
const NUM64 = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六'];

// —— 各級客房的樣子 ——
const TIER64 = [null,
  { // 一級 簡陋小店：破木牆、窗紙破洞、草蓆床、歪腳桌
    wall: 'plank', wallC: '#6b4a2f', wallL: '#4f3520', wallH: '#7d5a3a', base: '#3a2416',
    floor: '#85603e', floorL: '#674829',
    wood: '#7a5636', woodD: '#553a22', woodH: '#93693f',
    sheet: '#c9b77d', sheetL: '#a8955c', straw: true,
    quilt: '#77879a', quiltD: '#5a6a7c', qpat: 'patch', qpatC: '#a08a5a', pillow: '#d4c9ae',
    win: 'paper', winF: '#4a3020', bed: 'plain', crude: true, table: 'plain', stool: 'plain', lamp: 'oil', store: 'chest',
    cup: '#b8a888', pot: '#8a5a3a', shoe: '#4a3424', deco: ['crack', 'web', 'bucket'] },
  { // 二級 溫馨食肆：牆板補好了、花被子、小櫃子、盆栽
    wall: 'plank', wallC: '#8a6441', wallL: '#6e4d30', wallH: '#9a7450', base: '#4a3020',
    floor: '#976a45', floorL: '#7a5233',
    wood: '#8a5e38', woodD: '#633f22', woodH: '#a8784a',
    sheet: '#ece2cc', sheetL: '#cfc2a6',
    quilt: '#b65446', quiltD: '#8e3c30', qpat: 'flower', qpatC: '#f2d290', pillow: '#f2e8d2',
    win: 'cross', winF: '#5a3a22', bed: 'plain', table: 'plain', stool: 'plain', lamp: 'oil', store: 'cabinet',
    cup: '#e4dccc', pot: '#7a4a30', shoe: '#4a3424', deco: ['calendar', 'plant'] },
  { // 三級 熱鬧酒家：白粉牆、木樑、蚊帳床、地毯、字畫、紙燈籠
    wall: 'plaster', wallC: '#e4d6b8', wallH: '#d4c4a2', beam: '#6e4226', wains: '#8a5a36', base: '#4a2c18',
    floor: '#a67550', floorL: '#88593a',
    wood: '#8e5a34', woodD: '#643c20', woodH: '#b07a48',
    sheet: '#f0eadc', sheetL: '#d4ccb8',
    quilt: '#4a76a0', quiltD: '#345678', qpat: 'wave', qpatC: '#dfe9f2', pillow: '#f6f0e2',
    win: 'grid', winF: '#6e4226', bed: 'net', table: 'plain', stool: 'plain', lamp: 'lantern', lanternC: '#f0e2c0', store: 'wardrobe',
    rug: '#a8402e', rugB: '#e0b060', cup: '#eef0f2', cupR: '#4a6aa0', pot: '#e8ecf0', potR: '#4a6aa0', shoe: '#3a2a20', deco: ['scroll', 'plant'] },
  { // 四級 大客棧：架子床紅帳、圓桌鼓凳、山水畫、屏風、腳踏
    wall: 'plaster', wallC: '#eee0c4', wallH: '#e0d0b0', beam: '#7a3a22', wains: '#7a3e24', base: '#3e1c10',
    floor: '#aa7650', floorL: '#8a5a38',
    wood: '#7a3a22', woodD: '#55240f', woodH: '#9a5434',
    sheet: '#f4eee2', sheetL: '#d8d0be',
    quilt: '#c44848', quiltD: '#9a3030', qpat: 'border', qpatC: '#e8c060', pillow: '#f8e6c0',
    win: 'grid', winF: '#7a3a22', bed: 'canopy', post: '#6a3020', curtain: '#b0303a', curtainD: '#82202a', trim: '#e8c060',
    table: 'round', stool: 'drum', lamp: 'lantern', lanternC: '#d84030', store: 'wardrobe',
    rug: '#8a3a2a', rugB: '#d8b060', screen: 'hill', cup: '#eef0f2', cupR: '#4a6aa0', pot: '#e8ecf0', potR: '#4a6aa0', shoe: '#7a2020', deco: ['painting', 'footstool'] },
  { // 五級 天下名樓：紅漆金紋、金柱架子床、紅桌巾、玉瓶、宮燈、圓窗
    wall: 'lacquer', wallC: '#8c2a24', wallH: '#a0362e', gold: '#d8a840', wains: '#4a1610', base: '#2a0c08',
    floor: '#b07a50', floorL: '#8a5634', polish: true,
    wood: '#8a2a20', woodD: '#5a1410', woodH: '#b04030',
    sheet: '#fbf3e0', sheetL: '#e0d4b8',
    quilt: '#d84a3a', quiltD: '#a83020', qpat: 'gold', qpatC: '#f0c850', pillow: '#f8d880',
    win: 'round', winF: '#c8982e', bed: 'canopy', post: '#c8982e', curtain: '#a01e2a', curtainD: '#741420', trim: '#f0c850',
    table: 'cloth', cloth: '#b02828', stool: 'drum', lamp: 'palace', store: 'wardrobe',
    rug: '#9a2a2a', rugB: '#e8b848', screen: 'peony', cup: '#f4f0e4', cupR: '#d8a840', pot: '#f4f0e4', potR: '#d8a840', shoe: '#a02020', deco: ['goldart', 'vase', 'footstool'] },
  { // 六級 雲來仙樓：紫牆雲紋、紫帳仙床、香爐、浮在空中的燈、仙鶴屏風
    wall: 'cloud', wallC: '#3a2c5c', wallH: '#54468a', gold: '#e0c060', wains: '#241a3e', base: '#140e24',
    floor: '#5e3e3a', floorL: '#462c28', polish: true,
    wood: '#3e2a52', woodD: '#281a38', woodH: '#5a4478',
    sheet: '#f4f0ff', sheetL: '#d6d0ec',
    quilt: '#e6e0fa', quiltD: '#b8aee0', qpat: 'cloud', qpatC: '#a898d8', pillow: '#d8ccf4',
    win: 'round', winF: '#e0c060', bed: 'canopy', post: '#e0c060', curtain: '#6a4aa8', curtainD: '#4a3080', trim: '#f0d878',
    table: 'round', stool: 'drum', lamp: 'orb', store: 'wardrobe', goldEdge: true,
    rug: '#4a3a7a', rugB: '#e0c060', screen: 'crane', cup: '#f4f4ff', cupR: '#a898d8', pot: '#f4f4ff', potR: '#a898d8', shoe: '#5a3a90', deco: ['cloudart', 'incense', 'footstool', 'motes'] },
];

// —— 住客在房裡做什麼（v135） ——
//  t：夜晚名單上那句話，也是小窗下面那行字（前面接住客的名字）
//  at：畫在房裡哪裡　B 桌子後面　L／R 左右凳子　C 地上打坐　W 在房裡走　V 站在窗邊（背對著看）
//      E 坐在床沿　S 站在床和桌子中間　T 兩個人對坐聊天　Z 躺在床上
//  d：跟別的動作共用同一種畫法時，寫那個動作的名字
const ACTS64 = {
  // 平常會做的事
  tea: { t: '在慢慢地喝茶', at: 'B' },
  read: { t: '在看書', at: 'B' },
  write: { t: '在寫字', at: 'B' },
  recite: { t: '搖頭晃腦地背書', at: 'B' },
  count: { t: '在打算盤', at: 'B' },
  ledger: { t: '在對帳本', at: 'B' },
  embroider: { t: '在繡花', at: 'B' },
  mirror: { t: '對著小鏡子梳頭', at: 'B' },
  docs: { t: '在看公文', at: 'B' },
  snack: { t: '在嚐點心', at: 'B', d: 'taste' },
  wine: { t: '在喝酒', at: 'B' },
  fu: { t: '在畫符', at: 'B' },
  herbs: { t: '在分藥材', at: 'B' },
  mend: { t: '在縫補磨破的衣服', at: 'B' },
  sword: { t: '在擦劍', at: 'R' },
  blade: { t: '在擦刀', at: 'R', d: 'sword' },
  soak: { t: '在泡腳', at: 'R' },
  meditate: { t: '在打坐', at: 'C' },
  juggle: { t: '在房裡練拋球', at: 'S' },
  // v161（作者 2026-12-20：住客的動作再豐富一點，房裡畫出對應的動作）
  chess: { t: '一個人對著棋盤，自己跟自己下棋', at: 'B' },
  paint: { t: '在紙上畫山水', at: 'B' },
  mortar: { t: '在桌上搗藥', at: 'B' },
  coins: { t: '把銅錢一枚一枚數進錢袋', at: 'B' },
  pipe: { t: '坐著抽旱菸，吐出一圈一圈的煙', at: 'L' },
  flute: { t: '坐在凳子上吹笛子', at: 'L' },
  fan: { t: '搖著扇子想事情，想一陣就拿扇子敲敲手心', at: 'R' },
  armor: { t: '在擦護心鏡，擦得發亮', at: 'R' },
  boxing: { t: '在房裡打一套拳', at: 'S' },
  // 累了、閒著
  yawn: { t: '一直打呵欠', at: 'L' },
  rub: { t: '坐在床邊揉腿', at: 'E' },
  stretch: { t: '站起來伸懶腰', at: 'S' },
  nap: { t: '趴在桌上打瞌睡', at: 'B' },
  seeds: { t: '嗑著瓜子，殼堆了一小堆', at: 'B' },
  hum: { t: '哼著小曲，用腳打拍子', at: 'L' },
  talk: { t: '和同伴在聊天', at: 'T' },
  leave: { t: '在收拾行李', at: 'B', d: 'pack' },
  // 今晚聊了會教菜
  savor: { t: '點心只咬一小口，嚼了又嚼', at: 'B', d: 'taste' },
  menu: { t: '在紙上記著幾道菜', at: 'B', d: 'write' },
  sniff: { t: '湊近一小包香料聞了又聞', at: 'B' },
  chop: { t: '拿手掌當菜刀，在桌上比劃怎麼切菜', at: 'B' },
  cleaver: { t: '在擦一把自己帶來的菜刀', at: 'R' },
  chopair: { t: '拿著筷子在半空中夾了又夾', at: 'B' },
  // 會說起外面的事
  map: { t: '在桌上攤開一張舊地圖', at: 'B' },
  window: { t: '站在窗邊望著外面，隔一陣換一隻腳站', at: 'V' },
  mud: { t: '坐在床邊拍掉鞋上的泥', at: 'E' },
  jot: { t: '翻著一本寫得密密麻麻的小冊子', at: 'B' },
  compass: { t: '擺弄著一個羅盤，嘴裡念著方位', at: 'B' },
  // 心裡有事
  pace: { t: '在房裡走來走去', at: 'W' },
  door: { t: '坐得直直的，眼睛盯著門口', at: 'L' },
  letter: { t: '把一封信看了又看', at: 'B' },
  sigh: { t: '坐在床邊一直嘆氣', at: 'E' },
  brush: { t: '拿起筆又放下，一個字也沒寫', at: 'B' },
  candle: { t: '盯著燭火發呆，蠟油流下來了也沒發現', at: 'B' },
  // 帶了東西想送人
  pack: { t: '在整理塞得鼓鼓的包袱', at: 'B' },
  wrap: { t: '把一樣小東西用布包了又包', at: 'B' },
  goods: { t: '把幾樣家鄉土產排在桌上', at: 'B' },
  feel: { t: '懷裡放著東西，過一會就伸手拍一拍', at: 'R' },
  hairpin: { t: '把一支髮簪拿起來比了又比', at: 'B' },
  // 睡相
  zsleep: { t: '睡著了', at: 'Z' },
  zsnore: { t: '睡得很熟，打呼打得很大聲', at: 'Z' },
  zkick: { t: '睡得很熟，被子都踢到床尾去了', at: 'Z' },
  zchew: { t: '睡著了，嘴巴還在嚼', at: 'Z' },
  zdream: { t: '說著夢話，正在點菜', at: 'Z' },
  zmap: { t: '睡著了，地圖還攤在被子上', at: 'Z' },
  zboots: { t: '睡著了，床前那雙鞋沾滿了泥', at: 'Z' },
  ztoss: { t: '躺在床上翻來覆去', at: 'Z' },
  zsit: { t: '坐在床上抱著膝蓋發呆', at: 'Z' },
  zhug: { t: '抱著包袱睡著了', at: 'Z' },
  zparcel: { t: '睡著了，身邊擺著一個包好的小布包', at: 'Z' },
};
// 晚上照今晚聊下去會怎樣挑（State.lodgerKind）；chat 再加上這類客人平常會做的事
const KIND64 = {
  recipe: ['savor', 'menu', 'sniff', 'chop', 'cleaver', 'chopair'],
  rumor: ['map', 'window', 'mud', 'jot', 'compass'],
  omen: ['window', 'door', 'candle', 'jot', 'mud'],   // v240：各地頭目騷動的傳聞
  event: ['pace', 'door', 'letter', 'sigh', 'brush', 'candle'],
  gift: ['pack', 'wrap', 'goods', 'feel', 'hairpin'],
  chat: ['yawn', 'rub', 'stretch', 'nap', 'seeds', 'hum'],
};
// 睡相：同一類的住客同時睡著時輪流用不同的（zkick 只在一個人住的時候用）
const SLEEP64 = { recipe: ['zchew', 'zdream'], rumor: ['zmap', 'zboots'], omen: ['zboots', 'zsit'], event: ['ztoss', 'zsit'], gift: ['zhug', 'zparcel'], chat: ['zsnore', 'zkick', 'zsleep'] };
// 平常會做的事（照客人類型；v104 的新類型在 v104guest.js 補上）
const ACT64 = {   // v161：每一類多兩三樣
  scholar: ['read', 'write', 'recite', 'tea', 'chess', 'paint', 'flute'], wanderer: ['sword', 'wine', 'tea', 'boxing', 'flute'], taoist: ['meditate', 'fu', 'tea', 'chess', 'mortar'],
  merchant: ['count', 'ledger', 'tea', 'coins', 'seeds', 'fan'], lady: ['embroider', 'mirror', 'tea', 'paint', 'fan'], official: ['docs', 'read', 'tea', 'chess', 'fan'],
  traveler: ['soak', 'mend', 'tea', 'pipe', 'seeds', 'hum'], critic: ['snack', 'write', 'tea', 'seeds'], immortal: ['meditate', 'wine', 'tea', 'chess', 'flute'],
  farmer: ['soak', 'pipe', 'seeds', 'hum', 'tea'], kid: ['juggle', 'snack', 'seeds', 'hum', 'tea'],   // v161：原本這兩類只會喝茶
};

// —— 算出住客這時候在做什麼：小窗和夜晚名單都問這裡 ——
const Act64 = {
  day: -1, slots: new Map(), orders: new Map(),
  h(l) { return Room64.hash((l.id || 1) * 131 + ((G && G.day) || 0) * 17); },
  n(l) { return Math.max(1, Math.min(3, l.size || (l.looks && l.looks.length) || 1)); },
  // 今晚聊下去會怎樣（只有晚上才看；聊過就沒有了）
  kind(l, ph) {
    if (ph !== 'night' || !l || l.talked || typeof State === 'undefined' || !State.lodgerKind) return null;
    try { return State.lodgerKind(l) || null; } catch (e) { return null; }
  },
  pool(l, kind, n) {
    if (kind && kind !== 'chat' && KIND64[kind]) return KIND64[kind].slice();
    const out = (ACT64[l.type] || ['tea']).slice();
    if (kind === 'chat') out.push(...KIND64.chat); else out.push('stretch');
    if (n >= 2) out.push('talk');
    return [...new Set(out)].filter(k => ACTS64[k]);
  },
  // 這位住客今天做事的順序：用有種子的亂數洗一次（Fisher–Yates），同一天每次都一樣
  order(l, kind) {
    const n = Act64.n(l), key = (l.id || 0) + ':' + (kind || '') + ':' + n;
    if (Act64.orders.has(key)) return Act64.orders.get(key);
    const a = Act64.pool(l, kind, n);
    let x = (Act64.h(l) ^ 0x9e3779b9) >>> 0 || 1;
    const rnd = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    Act64.orders.set(key, a);
    return a;
  },
  // 一個時辰一格：晚上從 21:00 起一小時一格；白天四十五分鐘一格
  slot(E) {
    if (E.ph === 'night' || E.ph === 'evening') return { grp: E.ph, s: Math.max(0, Math.floor((E.min - 21 * 60) / 60)), s0: 0 };
    if (E.ph === 'business') return { grp: 'biz', s: Math.floor(E.min / 45), s0: Math.floor(6 * 60 / 45) };
    return { grp: E.ph || 'x', s: 0, s0: 0 };
  },
  // 這一格所有住客各做什麼：先避開自己上一格做的事，再避開別人這一格已經在做的事
  // 有人聊過、新住客進來時這一格要重排：已經在做、也還說得通的事照舊，上一格用已經顯示過的結果
  at(grp, s, s0, E) {
    const ls = (G.lodgers || []).slice().sort((a, b) => (a.id || 0) - (b.id || 0));
    const kinds = ls.map(l => Act64.kind(l, E.ph));
    const sig = ls.map((l, i) => (l.id || 0) + ':' + (kinds[i] || '') + ':' + Act64.n(l)).join(',');
    const key = grp + ':' + s, hit = Act64.slots.get(key);
    if (hit && hit.sig === sig) return hit.map;
    const shown = s > s0 ? Act64.slots.get(grp + ':' + (s - 1)) : null;
    const prev = s > s0 ? (shown ? shown.map : Act64.at(grp, s - 1, s0, E)) : null;
    const used = new Set(), map = {};
    if (hit) ls.forEach((l, i) => {
      const old = hit.map[l.id];
      if (old && !used.has(old) && Act64.order(l, kinds[i]).includes(old)) { used.add(old); map[l.id] = old; }
    });
    ls.forEach((l, i) => {
      if (map[l.id]) return;
      const ord = Act64.order(l, kinds[i]), len = ord.length;
      if (!len) return;
      let gc = 0; for (let c = 0; c < grp.length; c++) gc = gc * 31 + grp.charCodeAt(c);
      const st = Room64.hash((Act64.h(l) ^ Math.imul(s + 1, 0x9e3779b1) ^ gc) >>> 0) % len, pv = prev ? prev[l.id] : null;   // 每一格從不同的地方開始挑，不會繞圈
      let pick = null;
      for (const strict of [2, 1, 0]) {
        for (let j = 0; j < len && !pick; j++) {
          const c = ord[(st + j) % len];
          if (strict >= 1 && len > 1 && c === pv) continue;
          if (strict >= 2 && used.has(c)) continue;
          pick = c;
        }
        if (pick) break;
      }
      used.add(pick); map[l.id] = pick;
    });
    Act64.slots.set(key, { sig, map });
    return map;
  },
  // v147（2026-12-18 使用者回報「已經在床上睡著的客人，卻還是可以交談」）：今晚還能跟他交談（還沒聊過、行動點和時間都夠）就不會睡著
  awake(l) {
    if (!l || l.talked) return false;
    try { return typeof State !== 'undefined' && State.apOK ? !!State.apOK() : true; } catch (e) { Dbg.err(e, 'v64room'); return true; }
  },
  // 幾點上床：心裡有事的人睡得晚，累了的人早點睡
  bedAt(l, kind, h) {
    return 22 * 60 + (h % 7) * 18 + (l.type === 'traveler' ? -30 : l.type === 'scholar' || l.type === 'critic' ? 25 : 0) + (kind === 'event' ? 45 : kind === 'chat' ? -20 : 0);
  },
  // 回傳 { key, a: ACTS64 的那一項, asleep, kind }
  of(l, E) {
    if (!G || !l) return null;
    if (Act64.day !== G.day) { Act64.day = G.day; Act64.slots.clear(); Act64.orders.clear(); }
    const kind = Act64.kind(l, E.ph), h = Act64.h(l);
    let asleep = false;
    if (E.ph === 'night') asleep = E.min >= Act64.bedAt(l, kind, h) && !Act64.awake(l);
    else if (E.ph === 'prep') asleep = h % 4 === 0 && !l.checkout;                                // 還在賴床
    else if (E.ph === 'business') asleep = h % 3 === 0 && E.min >= 13 * 60 && E.min < 14 * 60 + 30;   // 午睡
    let key;
    if (asleep) {
      let arr = E.ph === 'night' && SLEEP64[kind] ? SLEEP64[kind] : ['zsleep'];
      if (Act64.n(l) > 1) arr = arr.filter(k => k !== 'zkick');
      // 同一類、已經睡著、比較早入住的住客有幾位：照順序輪，兩個人才不會是同一種睡相
      let rank = 0;
      if (E.ph === 'night') for (const o of G.lodgers) {
        if (o === l || (o.id || 0) >= (l.id || 0)) continue;
        const ok = Act64.kind(o, E.ph);
        if (ok === kind && E.min >= Act64.bedAt(o, ok, Act64.h(o)) && !Act64.awake(o)) rank++;
      }
      key = arr[(Room64.hash((G.day || 0) * 7 + 3) + rank) % arr.length];
    } else if (E.ph === 'prep' && l.checkout) key = 'leave';
    else { const { grp, s, s0 } = Act64.slot(E); key = Act64.at(grp, s, s0, E)[l.id] || 'tea'; }
    if (!ACTS64[key]) key = 'tea';
    return { key, a: ACTS64[key], asleep, kind };
  },
};

const Room64 = {
  W: 104, H: 66,
  el: null, cv: null, g: null, ri: -1, mode: '', raf: 0, last: -1, hoverT: 0, _h: '', _c: '',

  // ---------- 畫面元件 ----------
  ensure() {
    if (typeof document === 'undefined') return false;
    const wrap = document.getElementById('stage-wrap');
    if (!wrap) return false;
    if (!Room64.el || !Room64.el.isConnected) {
      const d = document.createElement('div');
      d.id = 'room64';
      d.innerHTML = '<div class="r64-h"></div><canvas width="104" height="66"></canvas><div class="r64-c"></div>';
      wrap.appendChild(d);
      Room64.el = d; Room64.cv = d.querySelector('canvas'); Room64.g = Room64.cv.getContext('2d');
      Room64.g.imageSmoothingEnabled = false;
      Room64._h = Room64._c = '';
    }
    return true;
  },
  place() {
    const sc = document.getElementById('scene'), el = Room64.el;
    if (!sc || !el) return;
    const L = sc.offsetLeft, T = sc.offsetTop, W = sc.offsetWidth, H = sc.offsetHeight;
    const w = Math.round(W * 0.36), m = Math.max(2, Math.round(W * 0.012));
    el.style.width = w + 'px';
    el.style.fontSize = Math.max(10, Math.min(15, Math.round(w * 0.075))) + 'px';
    el.style.left = (L + W - w - m) + 'px';
    el.style.top = Math.max(T + m, T + H - el.offsetHeight - m) + 'px';
  },
  show(ri, mode) {
    if (typeof G === 'undefined' || !G || !G.rooms || !G.rooms[ri] || !Room64.ensure()) return;
    const was = !!Room64.mode;
    Room64.ri = ri; Room64.mode = mode; Room64.last = -1;
    if (!was) { Room64.el.classList.remove('on'); void Room64.el.offsetWidth; }
    Room64.el.classList.add('on');
    Room64.draw(Room64.now());
    Room64.place();
    document.querySelectorAll('.rm.r64on').forEach(x => x.classList.remove('r64on'));
    const c = document.querySelector(`#rooms-strip .rm[data-ri="${ri}"]`);
    if (c) c.classList.add('r64on');
    if (mode === 'touch' && typeof Tip33 !== 'undefined') Tip33.hide();
    if (!Room64.raf) Room64.raf = requestAnimationFrame(Room64.tick);
  },
  // v147：夜裡跟住客交談：少掌櫃上樓走進這間房，小窗一直開著，畫房裡的人和少掌櫃（Play140 在劇情演出時呼叫）
  //   o = { ri 第幾間, looks 房裡的人（第一個是住客本人）, who 住客說話時的 id }；說話的人看 Stage140.S.speaker
  talk: null,
  talkOpen(o) { if (!o) return; Room64.talk = o; Room64.show(o.ri, 'talk'); },
  talkClose() { Room64.talk = null; if (Room64.mode === 'talk') Room64.hide(); },
  hide() {
    clearTimeout(Room64.hoverT);
    Room64.mode = ''; Room64.ri = -1;
    if (Room64.raf) { cancelAnimationFrame(Room64.raf); Room64.raf = 0; }
    if (Room64.el) Room64.el.classList.remove('on');
    document.querySelectorAll('.rm.r64on').forEach(x => x.classList.remove('r64on'));
  },
  now() { return (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000; },
  tick() {
    Room64.raf = 0;
    if (!Room64.mode) return;
    const strip = document.getElementById('rooms-strip');
    if (!strip || !strip.offsetParent || !G) return Room64.hide();
    if (Room64.mode === 'hover' && !document.querySelector('#rooms-strip .rm[data-ri]:hover')) return Room64.hide();
    if (Room64.mode === 'talk' && !(Room64.talk && typeof Stage140 !== 'undefined' && Stage140.S.on)) { Room64.talk = null; return Room64.hide(); }   // 演出沒正常收尾：小窗也收起來
    const t = Room64.now(), f = Math.floor(t * 10);
    if (f !== Room64.last) { Room64.last = f; Room64.draw(t); if (f % 5 === 0) Room64.place(); }
    Room64.raf = requestAnimationFrame(Room64.tick);
  },

  // ---------- 現在幾點、天氣 ----------
  env() {
    const ph = typeof Game !== 'undefined' ? Game.phase : '';
    let min = 21 * 60;
    if (ph === 'night') min = typeof State !== 'undefined' && State.nightNow ? State.nightNow() : 21 * 60;
    else if (ph === 'evening') min = 20 * 60 + 30;
    else if (ph === 'business') min = typeof Sim !== 'undefined' && Sim.t ? Sim.t : 12 * 60;
    else if (ph === 'prep') min = 7 * 60;
    const hh = ((min % 1440) + 1440) % 1440;
    return { ph, min, night: hh >= 19 * 60 || hh < 5 * 60 + 30, sky: typeof sceneSkyColor === 'function' ? sceneSkyColor(hh) : '#2a2a5a', weather: G.weather || '', lv: Math.max(1, Math.min(6, G.innLevel || 1)) };
  },
  hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); n = n ^ (n >>> 15); return n >>> 0; },

  // ---------- 房裡現在的情形：誰在、在做什麼 ----------
  plan(ri, E) {
    const r = G.rooms[ri], P = { state: 'free', people: [], cap: '空房', bundle: false };
    if (!r) return P;
    // v147：正在跟這間的住客交談：住客坐桌子後面、同行的人坐左邊凳子和床沿，少掌櫃坐右邊的凳子；說話的人頭上一直有泡泡
    const TK = Room64.talk;
    if (TK && TK.ri === ri && Room64.mode === 'talk') {
      const sp = typeof Stage140 !== 'undefined' ? Stage140.S.speaker : null, on = Math.floor(Room64.now() / 1.8) % 2;
      P.state = 'lodger';
      TK.looks.slice(0, 3).forEach((look, i) => P.people.push({ look, pose: ['B', 'L', 'E'][i], act: 'tea', talk: i === 0 && sp && sp === TK.who ? on : null }));
      P.people.push({ look: LOOKS.player, pose: 'R', act: 'tea', talk: sp === 'player' ? on : null });
      const nm = TK.who && String(TK.who).startsWith('o:') ? TK.who.slice(2) : (typeof COMPANIONS !== 'undefined' && COMPANIONS[TK.who] ? COMPANIONS[TK.who].name : '住客');
      P.cap = `和${typeof Mask !== 'undefined' ? Mask.t(nm) : nm}在房裡說話`;
      return P;
    }
    if (typeof r.occ === 'string' && r.occ.startsWith('L:')) {   // 傳說人物來訪
      const id = r.occ.slice(2), d = typeof COMPANIONS !== 'undefined' ? COMPANIONS[id] : null, look = typeof LOOKS !== 'undefined' ? LOOKS[id] : null;
      const nm = d ? (typeof Mask !== 'undefined' ? Mask.t(d.name) : d.name) : '貴客';
      P.state = 'lodger';
      // v147：今晚還沒跟他談過，就還醒著（交談不花行動點，隨時都能談）
      const asleep = E.ph === 'night' && E.min >= 23 * 60 + 30 && (typeof Visit107 === 'undefined' || Visit107.talked('vis:' + id) || !(G.visitors || []).some((v) => v && v.id === id));
      if (look) P.people.push(asleep ? { look, pose: 'bed' } : { look, pose: 'B', act: 'tea' });
      P.cap = `✦ ${nm}${asleep ? '睡著了' : ACTS64.tea.t}`;
      return P;
    }
    const l = r.occ != null && G.lodgers ? G.lodgers.find(x => x.id === r.occ) : null;
    if (!l) {
      if (r.hold) { P.state = 'hold'; P.cap = '已訂下，留給貴客'; }
      else if (r.dirty) { P.state = 'dirty'; P.cap = '還沒打掃'; }
      return P;
    }
    P.state = 'lodger';
    const nm = l.name || '住客';
    const looks = (l.looks && l.looks.length ? l.looks : [l.look]).filter(Boolean);
    const n = Math.max(1, Math.min(3, l.size || looks.length || 1));
    const lk = (i) => looks[i % looks.length] || l.look;
    // 營業時間下樓吃飯、出門的住客
    if (E.ph === 'business' && typeof Sim !== 'undefined' && Array.isArray(Sim.parties) && Sim.parties.some(p => p && p.lodger && (p.lodger === l || p.lodger.id === l.id))) {
      P.bundle = true; P.cap = `${nm}下樓去了`; return P;
    }
    // v135：在做什麼由 Act64 決定（夜晚名單那句話也是這個），這裡只排位置
    const A = Act64.of(l, E), h = Act64.h(l);
    if (!A) return P;
    if (A.asleep) {
      for (let i = 0; i < n; i++) P.people.push({ look: lk(i), pose: i < 2 ? 'bed' : 'mat', z: i === 0 ? A.key : '' });
      P.cap = `${nm}${A.a.t}${n > 1 ? '，同伴也睡了' : ''}`;
      return P;
    }
    if (A.a.at === 'T') {
      P.people.push({ look: lk(0), pose: 'B', act: 'tea', talk: 0 }, { look: lk(1), pose: 'R', act: 'tea', talk: 1 });
      if (n > 2) P.people.push({ look: lk(2), pose: 'bed' });
      P.cap = `${nm}${A.a.t}`;
      return P;
    }
    const at = A.a.at;
    P.people.push({ look: lk(0), pose: at, act: A.key, d: A.a.d || A.key, aura: l.type === 'immortal' ? '#ffe8a0' : '#a8d8ff' });
    // 同伴：坐下來喝茶、先上床睡，或打地鋪（站著、走來走去、打坐的人旁邊不鋪地鋪）
    const seats = ['B', 'L', 'R'].filter(s => s !== at && !(at === 'S' && s === 'L'));
    const noMat = at === 'W' || at === 'C';
    let slept = false, inBed = 0;
    for (let i = 1; i < n; i++) {
      if (i === 1 && (h >>> 9) % 2 === 0 && seats.length) P.people.push({ look: lk(i), pose: seats.shift(), act: 'tea' });
      else if (inBed < 2) { P.people.push({ look: lk(i), pose: 'bed' }); inBed++; slept = true; }
      else if (!noMat) P.people.push({ look: lk(i), pose: 'mat' });
      else if (seats.length) P.people.push({ look: lk(i), pose: seats.shift(), act: 'tea' });
    }
    P.cap = `${nm}${A.a.t}${slept ? '，同伴先睡了' : ''}`;
    return P;
  },

  // ---------- 畫 ----------
  draw(t) {
    const g = Room64.g;
    if (!g || !G) return;
    const E = Room64.env(), T = TIER64[E.lv] || TIER64[1], ri = Room64.ri;
    const PL = Room64.plan(ri, E);
    const head = `雲來${NUM64[ri] || (ri + 1)}號房`;
    if (head !== Room64._h) { Room64.el.querySelector('.r64-h').textContent = head; Room64._h = head; }
    if (PL.cap !== Room64._c) { Room64.el.querySelector('.r64-c').textContent = PL.cap; Room64._c = PL.cap; }
    g.clearRect(0, 0, Room64.W, Room64.H);
    try { Room64.paint(g, T, E, PL, t, Room64.hash(ri * 977 + 13)); } catch (e) { Dbg.err(e); }
  },
  paint(g, T, E, PL, t, seed) {
    const D = Draw64, W = Room64.W, H = Room64.H;
    const sleepers = PL.people.filter(p => p.pose === 'bed');
    const mat = PL.people.find(p => p.pose === 'mat');
    const who = (k) => PL.people.find(p => p.pose === k);
    const B = who('B'), L = who('L'), Rr = who('R'), C = who('C');
    const Wk = who('W'), V = who('V'), Ed = who('E'), S = who('S');   // v135：走來走去、站在窗邊、坐在床沿、站著
    const awake = PL.people.some(p => p.pose !== 'bed' && p.pose !== 'mat');
    const lit = E.night && awake;
    PL.night = E.night;
    // 牆、窗、牆上的東西
    D.wall(g, T);
    D.win(g, T, E, t);
    D.wallDeco(g, T, t);
    D.lamp(g, T, t, lit, 'hang');
    // 地板、地毯、櫃子
    D.floor(g, T);
    if (T.rug) D.rug(g, T);
    D.store(g, T);
    // 床
    D.bed(g, T, PL.state, sleepers, t);
    if (Ed) D.edge(g, T, Ed, t);
    if (V) D.atWindow(g, V, t);
    // 桌子：坐在桌子後面的人先畫，再畫桌子蓋住下半身
    if (B) D.sitBehind(g, B, t);
    D.table(g, T);
    D.tableTop(g, T, PL, B, t, lit);
    // 凳子和坐在凳子上的人
    D.stool(g, T, 44, 46);
    D.stool(g, T, 81, 46);
    if (L) D.sitStool(g, T, L, 44, 46, t);
    if (Rr) D.sitStool(g, T, Rr, 81, 46, t);
    if (S) D.stand(g, T, S, t);
    if (C) D.meditate(g, C, t);
    if (mat) D.mat(g, T, mat, t);
    if (Wk) D.walker(g, Wk, t);
    // 前景擺設
    D.frontDeco(g, T, t);
    // 光線：晚上暗下來，有人醒著就點燈
    if (E.night) {
      g.fillStyle = lit ? 'rgba(18,16,48,0.30)' : 'rgba(10,10,36,0.44)';
      g.fillRect(0, 0, W, H);
      if (!lit) { g.fillStyle = 'rgba(200,215,255,0.10)'; g.beginPath(); g.moveTo(40, 16); g.lineTo(56, 16); g.lineTo(72, 52); g.lineTo(52, 52); g.closePath(); g.fill(); }
      else D.glow(g, T, t);
    } else {
      g.fillStyle = 'rgba(255,248,220,0.09)'; g.beginPath(); g.moveTo(40, 16); g.lineTo(56, 16); g.lineTo(74, 54); g.lineTo(52, 54); g.closePath(); g.fill();
    }
    D.lamp(g, T, t, lit, 'flame');
    // 最上層：打呼、說話泡泡、熱氣、亮點
    sleepers.forEach((p, i) => {
      if (p.z === 'ztoss' || p.z === 'zsit') return;   // 翻來覆去、坐著發呆：還醒著，不打呼
      const zx = sleepers.length === 1 ? 16 : i ? 22 : 11;
      if (p.z === 'zdream' && (t % 4) < 2.6) { D.dream(g, zx, t); return; }
      D.zz(g, zx, 18, t + i * 0.7);
      if (p.z === 'zsnore') { D.zz(g, zx + 3, 15, t + 1.1); D.zz(g, zx - 2, 13, t + 0.45); }
    });
    if (mat) D.zz(g, 67, 47, t + 1.3);
    if (B && B.d === 'nap') D.zz(g, 62, 24, t);
    PL.people.forEach(p => { if (p.talk != null && Math.floor(t / 1.8) % 2 === p.talk) D.bubble(g, p.pose === 'B' ? 66 : 77, p.pose === 'B' ? 20 : 30, t); });
    if (T.deco.includes('motes')) D.motes(g, t);
  },
};

// —— 像素小工具 ——
const Draw64 = (() => {
  const P = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const sh = (c, a) => PX.shade(c, a);
  const sprCache = new Map();
  const sprOf = (look, bare) => {
    if (!look) return null;
    if (!bare) return getCharSprite(look).idle;
    const key = JSON.stringify(look);
    const ROOM_HATS101 = ['hat', 'scholarcap', 'cap', 'wusha', 'hood', 'veil'];   // v101：新的帽子在房裡也摘下來
    if (!sprCache.has(key)) {
      const st = look.style || ['short'], left = st.filter(s => !ROOM_HATS101.includes(s));
      sprCache.set(key, getCharSprite(Object.assign({}, look, { style: left }, left.length < st.length ? { bare: true } : null)).idle);   // bare：照概念圖整張畫的人也把帽子摘下來
    }
    return sprCache.get(key);
  };
  const setOf = (look) => (look ? getCharSprite(look) : null);   // 待機和走路的畫格
  // v135：背影（站在窗邊往外看）。2026-12-27 重寫：左右對調，臉換成頭髮，領口、衣襟、胸前的花紋都拿掉，
  // 只留兩側的衣料、腰帶和下襬，長髮垂到背上。背後另外有東西的人（行囊、狐尾、罩衫）寫在 CHAR_ROWS 的 back：'.' 照自動的，'_' 清掉
  const backCache = new Map();
  const BACK_FAM = { c: 'LcCK', b: 'BbDD', a: 'gaAA', p: 'FpPP', w: 'wwWW', v: 'vvVV', t: 'ttTT', h: 'HhZZ', s: 'ssSS' };   // 亮、本色、暗、最暗
  const famOf = (ch) => Object.keys(BACK_FAM).find(k => BACK_FAM[k].includes(ch));
  // 左右對調以後光還是從左邊來：同一列有亮有暗的料子，亮暗也跟著換；整列只有一種深淺的不動
  const flipRow = (r) => r.split('').reverse().map((ch, x, a) => { const f = BACK_FAM[famOf(ch)]; if (!f) return ch; const lit = a.includes(f[0]), dim = f[0] !== f[1] && (a.includes(f[2]) || a.includes(f[3])); return !lit || !dim ? ch : ch === f[0] ? f[2] : ch === f[1] ? ch : f[0]; });
  const BACK_SPAN = { 10: [4, 7], 11: [3, 8], 12: [3, 8], 13: [3, 8], 14: [3, 8], 15: [2, 9], 16: [2, 9] };   // 每一列衣服的左右邊界
  const backGrid = (look) => {
    const st = look.style || [], bald = st.includes('bald'), two = st.includes('split') || st.includes('splitF');   // split、splitF：莫回男女兩版，頭髮一半黑一半白
    const spec = typeof Char43 !== 'undefined' && look.spec && Char43.CHAR_ROWS[look.spec];
    const rows = buildCharGrid(look, false).map(flipRow);
    const hair = (x) => (two ? (x < 6 ? 'h' : 'a') : bald ? (x > 7 ? 'S' : 's') : x > 7 ? 'Z' : 'h');
    for (let y = 0; y < 10; y++) for (let x = 0; x < 12; x++) {
      const ch = rows[y][x];
      if ('sSmeEy'.includes(ch) || (y > 5 && 'wvV'.includes(ch) && ch !== '.') || (y > 5 && y < 9 && x > 2 && x < 9 && ch === 'o')) rows[y][x] = hair(x);
      else if (ch === 'd' && !bald) rows[y][x] = 'q';
      else if (ch === 'r') rows[y][x] = 'a';   // 額前的寶石
      if (st.includes('goggles') && (y === 4 || y === 5) && 'TtgaA'.includes(ch)) rows[y][x] = y === 5 ? 'T' : hair(x);   // 護目鏡背後只有一條皮帶
      if (st.includes('splitF') && y === 5 && 'vV'.includes(ch)) rows[y][x] = 'V';   // 銀帶在腦後是一整條
    }
    const skirt = !'.o'.includes(rows[16][5]) || !'.o'.includes(rows[16][6]);
    let body = 'c';
    for (let y = 10; y < (skirt ? 17 : 16); y++) {
      const [l, r] = BACK_SPAN[y], cells = rows[y].slice(l, r + 1).map(famOf);
      let f = cells[0] === cells[cells.length - 1] ? cells[0] : 'c';   // 兩側的衣料會繞到背後
      if (y === 11) body = f = f && f !== 'h' ? f : 'c';
      if (y === 12) f = body;
      if (y === 13) { const n = {}; for (const k of cells) if (k) n[k] = (n[k] || 0) + 1; f = Object.keys(n).sort((p, q) => n[q] - n[p])[0]; }   // 腰帶：這一列最多的那種料子
      if (!f || (f === 'h' && y === 10)) f = 'c';
      for (let x = l; x <= r; x++) { const k = (x - l) / (r - l); rows[y][x] = BACK_FAM[f][k < 0.3 ? 0 : k < 0.65 ? 1 : k < 0.99 || y < 15 ? 2 : 3]; }
    }
    if (st.includes('long')) {   // 長髮蓋在背上，最後一列收窄
      const has = (y) => [0, 1, 10, 11].some(x => 'hHZa'.includes(rows[y][x]) && (rows[y][x] !== 'a' || two));
      let y = 10;
      if (has(9)) { rows[9][2] = hair(2); rows[9][9] = hair(9); }
      for (; y < 13 && has(y); y++) for (let x = y === 12 ? 3 : 2; x <= (y === 12 ? 8 : 9); x++) rows[y][x] = hair(x);
      for (let x = 4; x < 8; x++) rows[y][x] = two ? hair(x) : x < 6 ? 'h' : 'Z';
    }
    if (spec && spec.back) for (const y in spec.back) [...spec.back[y]].forEach((ch, x) => { if (ch !== '.') rows[y][x] = ch === '_' ? '.' : ch; });
    return rows.map(r => r.join(''));
  };
  const backOf = (look) => {
    if (!look) return null;
    const key = JSON.stringify(look);
    if (backCache.has(key)) return backCache.get(key);
    let c = null;
    try { c = PX.fromRows(backGrid(look), charPalette(look)); } catch (e) { Dbg.err(e, '背影'); c = sprOf(look); }
    backCache.set(key, c);
    return c;
  };
  const skinOf = (look) => look.skin || '#f6d3b3';
  const bobOf = (t, ph) => (Math.floor(t * 0.7 + ph * 3) % 5 === 0 ? 1 : 0);
  const shut = (g, look, x0, y0) => {   // 閉眼：蓋住眼睛，畫兩道眼線
    const s = skinOf(look), lash = sh(s, -0.55);
    P(g, s, x0 + 3, y0 + 7, 6, 2);
    P(g, lash, x0 + 3, y0 + 8, 2, 1); P(g, lash, x0 + 7, y0 + 8, 2, 1);
  };
  const steam = (g, x, y, t) => {
    for (let i = 0; i < 2; i++) {
      const p = (t * 0.7 + i * 0.5) % 1;
      g.globalAlpha = 0.75 * (1 - p);
      P(g, '#ffffff', x + Math.round(Math.sin((t + i) * 3) * 0.8), y - 1 - Math.round(p * 6));
    }
    g.globalAlpha = 1;
  };

  const D = {
    wall(g, T) {
      const W = 104;
      P(g, T.wallC, 0, 0, W, 20);
      if (T.wall === 'plank') {
        for (let x = 3; x < W; x += 7) P(g, T.wallL, x, 0, 1, 19);
        for (let i = 0; i < 10; i++) P(g, T.wallH, (i * 37 + 5) % 100 + 1, (i * 23 + 3) % 15 + 2, 2, 1);
        if (T.crude) {   // 一級：牆上一道裂縫
          const c = '#2a1a10';
          [[33, 2], [34, 3], [34, 4], [33, 5], [33, 6], [34, 7], [35, 8], [35, 9], [36, 10]].forEach(([x, y]) => P(g, c, x, y));
        }
      } else if (T.wall === 'plaster') {
        for (let i = 0; i < 46; i++) P(g, T.wallH, (i * 53) % W, (i * 29) % 12 + 2);
        P(g, T.beam, 0, 0, W, 2);
        P(g, T.beam, 0, 0, 2, 20); P(g, T.beam, W - 2, 0, 2, 20);
        P(g, T.wains, 0, 13, W, 6); P(g, sh(T.wains, 0.2), 0, 13, W, 1);
        for (let x = 6; x < W - 4; x += 10) P(g, sh(T.wains, -0.25), x, 14, 1, 4);
      } else if (T.wall === 'lacquer') {
        for (let y = 3, r = 0; y < 12; y += 4, r++) for (let x = (r % 2) * 4; x < W; x += 8) { P(g, T.gold, x + 1, y); P(g, T.gold, x, y + 1); P(g, T.gold, x + 2, y + 1); P(g, T.gold, x + 1, y + 2); }
        P(g, T.gold, 0, 1, W, 1);
        P(g, T.wains, 0, 13, W, 6); P(g, T.gold, 0, 13, W, 1);
        for (let x = 4; x < W; x += 12) { P(g, sh(T.wains, 0.18), x, 15, 8, 3); P(g, T.gold, x + 3, 16, 2, 1); }
      } else if (T.wall === 'cloud') {
        [[4, 4], [22, 9], [62, 3], [70, 9], [86, 5], [12, 11], [94, 10]].forEach(([x, y]) => {
          P(g, T.wallH, x + 1, y, 2, 1); P(g, T.wallH, x, y + 1, 1, 1); P(g, T.wallH, x + 3, y + 1, 2, 1); P(g, T.wallH, x + 1, y + 2, 4, 1);
        });
        P(g, T.gold, 0, 1, W, 1);
        P(g, T.wains, 0, 13, W, 6); P(g, T.gold, 0, 13, W, 1); P(g, T.gold, 0, 18, W, 1);
      }
      P(g, T.base, 0, 19, W, 1);
    },
    sky(g, x, y, w, h, E, t) {
      P(g, E.sky, x, y, w, h);
      if (E.night) {
        const mx = x + w - 6, my = y + 2;
        P(g, '#fff3c4', mx + 1, my, 2, 1); P(g, '#fff3c4', mx, my + 1, 4, 2); P(g, '#fff3c4', mx + 1, my + 3, 2, 1);
        [[2, 2], [6, 6], [4, 9], [9, 3], [12, 9]].forEach(([a, b], i) => { if ((Math.floor(t * 1.3) + i) % 3) P(g, '#ffffff', x + a, y + b); });
      } else if (E.weather !== 'rain' && E.weather !== 'snow') {
        const cx = x + Math.round((t * 1.2) % (w + 10)) - 7;
        g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(cx, y + 4, 6, 1); g.fillRect(cx + 1, y + 3, 3, 1);
      }
      if (E.weather === 'rain') {
        g.fillStyle = 'rgba(190,210,240,0.85)';
        for (let i = 0; i < 7; i++) { const a = (i * 7 + Math.floor(t * 18)) % (h + 2); g.fillRect(x + (i * 5) % w, y + a - 2, 1, 2); }
      } else if (E.weather === 'snow') {
        g.fillStyle = '#ffffff';
        for (let i = 0; i < 7; i++) { const a = (i * 5 + t * 3) % (h + 1); g.fillRect(x + ((i * 5 + Math.round(Math.sin(t + i) * 1.2)) % w + w) % w, y + Math.floor(a), 1, 1); }
      }
    },
    win(g, T, E, t) {
      if (T.win === 'round') {
        const cx = 48, cy = 9, r = 7;
        for (let yy = -r - 1; yy <= r + 1; yy++) for (let xx = -r - 1; xx <= r + 1; xx++) {
          const d = Math.hypot(xx, yy);
          if (d <= r + 1.2 && d > r - 0.4) P(g, T.winF, cx + xx, cy + yy);
        }
        g.save(); g.beginPath(); g.arc(cx + 0.5, cy + 0.5, r - 0.4, 0, Math.PI * 2); g.clip();
        D.sky(g, cx - r, cy - r, 2 * r + 1, 2 * r + 1, E, t);
        P(g, T.winF, cx - r, cy + 2, 2 * r + 1, 1); P(g, T.winF, cx - 2, cy - r, 1, 2 * r + 1); P(g, T.winF, cx + 3, cy - r, 1, r + 3);
        g.restore();
        P(g, sh(T.winF, 0.15), cx - 9, cy + r + 2, 19, 1);
        return;
      }
      const x = 40, y = 3, w = 16, h = 12;
      P(g, T.winF, x - 1, y - 1, w + 2, h + 2);
      if (T.win === 'paper') {   // 一級：窗紙破了幾個洞，從洞裡看得到外面
        P(g, '#cdbf9d', x, y, w, h);
        P(g, '#bcae8a', x + 2, y + 7, 3, 2); P(g, '#bcae8a', x + 12, y + 1, 2, 2);
        g.save(); g.beginPath(); g.rect(x + 9, y + 1, 4, 3); g.rect(x + 10, y + 4, 2, 1); g.rect(x + 2, y + 9, 3, 2); g.clip();
        D.sky(g, x, y, w, h, E, t); g.restore();
        P(g, '#e6dcc0', x + 8, y + 1, 1, 3); P(g, '#e6dcc0', x + 13, y + 2, 1, 2); P(g, '#e6dcc0', x + 5, y + 9, 1, 1);
        P(g, T.winF, x + 7, y, 1, h); P(g, T.winF, x, y + 5, w, 1);
      } else {
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); D.sky(g, x, y, w, h, E, t); g.restore();
        if (T.win === 'cross') { P(g, T.winF, x + 7, y, 1, h); P(g, T.winF, x, y + 5, w, 1); }
        else { for (let i = 3; i < w; i += 4) P(g, T.winF, x + i, y, 1, h); for (let j = 3; j < h; j += 4) P(g, T.winF, x, y + j, w, 1); }
      }
      P(g, sh(T.winF, 0.18), x - 2, y + h + 1, w + 4, 1);
    },
    wallDeco(g, T, t) {
      const d = T.deco;
      if (d.includes('web')) {   // 角落的蜘蛛網
        g.globalAlpha = 0.7;
        for (let i = 0; i < 7; i++) P(g, '#b8b0a0', 103 - i, i);
        P(g, '#b8b0a0', 97, 0, 7, 1); P(g, '#b8b0a0', 103, 0, 1, 7);
        P(g, '#b8b0a0', 99, 2, 3, 1); P(g, '#b8b0a0', 101, 2, 1, 3);
        g.globalAlpha = 1;
        const sy = 6 + Math.round(Math.sin(t * 1.5) * 1.5);
        P(g, '#d0c8b8', 99, 3, 1, sy - 3); P(g, '#2a2020', 99, sy, 1, 1);
      }
      if (d.includes('calendar')) {
        P(g, '#3a3a3a', 66, 3); P(g, '#c83a2a', 64, 4, 6, 8); P(g, '#f4ead0', 65, 6, 4, 5);
        P(g, '#2a2a2a', 66, 7, 2, 1); P(g, '#2a2a2a', 66, 9, 2, 1);
      }
      if (d.includes('scroll')) {
        P(g, '#3a2a20', 68, 0, 1, 2); P(g, '#5a3a20', 64, 2, 9, 1);
        P(g, '#f2ecdc', 65, 3, 7, 12); P(g, '#8aa0b0', 65, 3, 7, 1);
        P(g, '#202020', 67, 5, 3, 1); P(g, '#202020', 68, 6, 1, 3); P(g, '#202020', 67, 10, 3, 1); P(g, '#202020', 68, 11, 1, 2);
        P(g, '#5a3a20', 64, 15, 9, 1);
      }
      if (d.includes('painting')) {
        P(g, '#5a2a18', 59, 3, 17, 10); P(g, '#efe6cc', 60, 4, 15, 8);
        P(g, '#6a8a7a', 61, 8, 4, 3); P(g, '#5a7a6a', 63, 6, 3, 5); P(g, '#7a9a8a', 67, 7, 5, 4); P(g, '#4a6a5a', 69, 5, 2, 6);
        P(g, '#d04030', 72, 5); P(g, '#9ab8c8', 60, 11, 15, 1);
      }
      if (d.includes('goldart')) {
        P(g, '#d8a840', 59, 3, 17, 10); P(g, '#2a0c08', 60, 4, 15, 8);
        P(g, '#e05070', 63, 6, 3, 3); P(g, '#f490b0', 64, 7); P(g, '#e05070', 69, 7, 2, 2); P(g, '#f490b0', 70, 7);
        P(g, '#4a8a4a', 62, 9, 11, 1); P(g, '#4a8a4a', 66, 8, 1, 2);
      }
      if (d.includes('cloudart')) {
        P(g, '#e0c060', 60, 3, 15, 10); P(g, '#1a1430', 61, 4, 13, 8);
        P(g, '#f4f0d0', 66, 5, 3, 3); P(g, '#f4f0d0', 65, 6, 5, 1);
        P(g, '#8070c0', 62, 9, 11, 1); P(g, '#8070c0', 64, 10, 6, 1);
      }
    },
    floor(g, T) {
      P(g, T.floor, 0, 20, 104, 46);
      for (let y = 20, r = 0; y < 66; y += 6, r++) {
        P(g, T.floorL, 0, y, 104, 1);
        for (let x = (r % 2) * 13; x < 104; x += 26) P(g, T.floorL, x, y, 1, 6);
        for (let x = (r % 2) * 13 - 26, i = 0; x < 104; x += 26, i++) {
          const k = (r * 7 + i * 13) % 5;
          if (k === 0) { g.fillStyle = 'rgba(255,236,200,0.08)'; g.fillRect(x + 1, y + 1, 25, 5); }
          else if (k === 3) { g.fillStyle = 'rgba(40,20,0,0.10)'; g.fillRect(x + 1, y + 1, 25, 5); }
        }
      }
      if (T.crude) { P(g, sh(T.floor, -0.3), 76, 57, 12, 1); P(g, sh(T.floor, 0.12), 76, 56, 12, 1); }   // 一塊翹起來的地板
      if (T.polish) { g.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 5; i++) g.fillRect(8 + i * 20, 28 + ((i * 11) % 28), 8, 1); }
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, 20, 104, 2);
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, 0, 2, 66); g.fillRect(102, 0, 2, 66);
    },
    rug(g, T) {
      P(g, T.rugB, 38, 43, 50, 19); P(g, T.rug, 39, 44, 48, 17);
      P(g, T.rugB, 41, 46, 44, 1); P(g, T.rugB, 41, 58, 44, 1); P(g, T.rugB, 41, 46, 1, 13); P(g, T.rugB, 84, 46, 1, 13);
      P(g, T.rugB, 61, 51, 4, 3); P(g, T.rugB, 62, 50, 2, 5);
    },
    store(g, T) {
      if (T.store === 'chest') {
        P(g, T.woodD, 88, 22, 14, 10); P(g, T.wood, 88, 22, 14, 8); P(g, T.woodH, 88, 22, 14, 1);
        P(g, '#4a4a4a', 88, 25, 14, 1); P(g, '#4a4a4a', 91, 22, 1, 8); P(g, '#4a4a4a', 98, 22, 1, 8);
        P(g, '#c8a040', 94, 25, 2, 2);
      } else if (T.store === 'cabinet') {
        P(g, '#c8b890', 92, 6, 3, 3); P(g, '#a89870', 92, 6, 3, 1);
        P(g, T.woodD, 89, 9, 13, 23); P(g, T.wood, 90, 10, 11, 20); P(g, T.woodH, 89, 9, 13, 1);
        P(g, T.woodD, 95, 11, 1, 18); P(g, '#c8a040', 94, 20); P(g, '#c8a040', 96, 20);
      } else {
        const gold = T.gold || '#d8b048';
        P(g, T.woodD, 88, 3, 14, 29); P(g, T.wood, 89, 4, 12, 26); P(g, T.woodH, 87, 3, 16, 1);
        P(g, T.woodD, 94, 5, 1, 24);
        P(g, sh(T.wood, 0.1), 90, 6, 3, 9); P(g, sh(T.wood, 0.1), 96, 6, 3, 9); P(g, sh(T.wood, -0.1), 90, 17, 3, 10); P(g, sh(T.wood, -0.1), 96, 17, 3, 10);
        P(g, gold, 93, 15, 1, 3); P(g, gold, 95, 15, 1, 3);
        if (T.gold) { P(g, gold, 88, 3, 14, 1); P(g, gold, 88, 30, 14, 1); }
        P(g, T.woodD, 89, 32, 2, 1); P(g, T.woodD, 99, 32, 2, 1);
      }
    },
    // —— 床：床頭、床板、枕頭、睡著的人、被子、床架、帳子 ——
    bed(g, T, state, sleepers, t) {
      const x = 3, w = 28;
      if (T.bed === 'canopy') { P(g, T.post, x, 2, 1, 20); P(g, T.post, x + w - 1, 2, 1, 20); }
      // 床頭板
      P(g, T.woodD, x, 11, w, 11); P(g, T.wood, x + 1, 12, w - 2, 9); P(g, T.woodH, x, 11, w, 1);
      if (T.crude) { for (let xx = x + 7; xx < x + w - 1; xx += 7) P(g, T.woodD, xx, 12, 1, 9); P(g, '#2a1a10', x + 3, 14); P(g, '#2a1a10', x + w - 4, 14); }
      else { P(g, sh(T.wood, -0.18), x + 4, 13, w - 8, 6); P(g, sh(T.wood, 0.1), x + 5, 14, w - 10, 4); if (T.gold || T.goldEdge) P(g, T.trim, x + 12, 15, 4, 2); }
      // 床板、床單
      P(g, T.sheetL, x + 1, 21, w - 2, 24); P(g, T.sheet, x + 2, 21, w - 4, 23);
      if (T.straw) for (let yy = 23; yy < 44; yy += 3) P(g, T.sheetL, x + 2, yy, w - 4, 1);
      const pil = (px, pw) => { P(g, T.pillow, px, 22, pw, 4); P(g, sh(T.pillow, -0.18), px, 25, pw, 1); P(g, sh(T.pillow, 0.15), px + 1, 22, pw - 2, 1); };
      const n = sleepers.length;
      if (state === 'dirty') {
        P(g, T.pillow, 14, 23, 9, 3); P(g, sh(T.pillow, -0.18), 14, 25, 9, 1);
        P(g, T.quilt, 7, 27, 17, 5); P(g, T.quilt, 4, 31, 24, 8); P(g, T.quilt, 9, 38, 17, 5);
        P(g, T.quiltD, 4, 38, 8, 1); P(g, T.quiltD, 12, 33, 9, 1); P(g, sh(T.quilt, 0.2), 9, 29, 6, 1); P(g, sh(T.quilt, 0.2), 15, 35, 7, 1);
        P(g, T.sheetL, 6, 43, 10, 1);
      } else if (n) {
        if (n === 1) pil(9, 15); else { pil(5, 11); pil(18, 11); }
        const cxs = n === 1 ? [16] : [11, 22];
        // v135：睡相（p.z）：ztoss 翻來覆去（眼睛睜著、頭和被子一直動）、zsit 坐起來抱著膝蓋、zchew／zdream 嘴巴一動一動、
        //   zmap 地圖攤在被子上、zhug 抱著包袱、zparcel 身邊一個小布包、zkick 被子踢開（只有一個人睡）、zboots 床前的鞋沾滿泥
        const toss = (p) => (p.z === 'ztoss' ? [0, -1, 0, 1, 1, 0, -1, 0][Math.floor(t * 1.4) % 8] : 0);
        const z0 = sleepers[0] && sleepers[0].z, mx = cxs[0];
        if (z0 === 'zparcel') {   // 包好的小布包：一個人睡就放在枕頭邊，兩個人就放在被子上（畫在下面）
          if (n === 1) { const cl = '#4a6aa8'; P(g, cl, mx + 7, 21, 5, 4); P(g, sh(cl, -0.25), mx + 7, 24, 5, 1); P(g, sh(cl, -0.3), mx + 9, 19, 1, 2); P(g, '#e8c060', mx + 8, 22); }
        }
        sleepers.forEach((p, i) => {
          const s = sprOf(p.look, true); if (!s) return;
          const x0 = cxs[i] - 6 + toss(p);
          if (p.z === 'zsit') {   // 坐起來，偶爾眨一下眼
            g.drawImage(s, 0, 0, 12, 14, x0, 14, 12, 14);
            if ((t % 3.3) < 0.15) shut(g, p.look, x0, 14);
            return;
          }
          const mouth = p.z === 'zchew' || p.z === 'zdream', y0 = mouth ? 18 : 19;
          g.drawImage(s, 0, 0, 12, 10, x0, y0, 12, 10);
          if (p.z !== 'ztoss') shut(g, p.look, x0, y0);
          if (mouth && Math.floor(t * 3) % 3 !== 0) P(g, sh(skinOf(p.look), -0.5), x0 + 5, y0 + 9, 2, 1);
        });
        // 被子
        const br = Math.floor(t * 0.6) % 2;
        if (z0 === 'zkick' && n === 1) {   // 被子踢到床尾捲成一團，手腳攤開
          const lk0 = sleepers[0].look, cl = lk0.cloth || '#6a6a6a', pants = lk0.pants || '#3a2a20', sk0 = skinOf(lk0);
          P(g, cl, mx - 4, 29, 8, 9); P(g, sh(cl, -0.2), mx - 4, 37, 8, 1); P(g, sh(cl, 0.15), mx - 1, 29 + br, 2, 8);
          P(g, cl, mx - 8, 30, 4, 2); P(g, sk0, mx - 9, 30); P(g, cl, mx + 4, 31, 2, 2); P(g, sk0, mx + 5, 33);
          P(g, pants, mx - 3, 38, 3, 6); P(g, pants, mx + 1, 38, 3, 4); P(g, pants, mx + 3, 41, 2, 2);
          P(g, sk0, mx - 3, 44, 3, 1); P(g, sk0, mx + 4, 43, 1, 1);
          P(g, T.quiltD, 18, 38, 12, 7); P(g, T.quilt, 18, 38, 12, 5); D.qpat(g, T, 18, 38, 12, 5); P(g, sh(T.quilt, 0.18), 19, 38, 10, 1);
        } else {
          P(g, T.quiltD, 4, 30, 26, 15); P(g, T.quilt, 4, 30, 26, 13);
          D.qpat(g, T, 4, 30, 26, 13);
          cxs.forEach((cx, i) => { const dx = sleepers[i] ? toss(sleepers[i]) * 2 : 0; g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(cx - 4 + dx, 32 - br, 8, 9 + br); g.fillStyle = 'rgba(0,0,0,0.10)'; g.fillRect(cx - 5 + dx, 33, 1, 8); g.fillRect(cx + 4 + dx, 33, 1, 8); });
          P(g, T.sheet, 4, 28, 26, 2); P(g, T.sheetL, 4, 29, 26, 1);
        }
        if (z0 === 'zsit') {   // 被子拉到膝蓋，兩手抱著
          const sk0 = skinOf(sleepers[0].look);
          P(g, T.quiltD, mx - 5, 26, 10, 5); P(g, T.quilt, mx - 5, 26, 10, 4); P(g, sh(T.quilt, 0.2), mx - 4, 26, 8, 1);
          P(g, sk0, mx - 5, 27); P(g, sk0, mx + 4, 27);
        } else if (z0 === 'zparcel' && n > 1) {
          const cl = '#4a6aa8'; P(g, cl, mx - 2, 37, 5, 4); P(g, sh(cl, -0.25), mx - 2, 40, 5, 1); P(g, sh(cl, -0.3), mx, 35, 1, 2); P(g, '#e8c060', mx - 1, 38);
        }
        if (z0 === 'zmap') {   // 看到一半睡著，地圖還攤在胸口
          const pc = '#e8d8a8', ln = '#8a6a3a';
          P(g, pc, mx - 4, 31, 9, 5); P(g, sh(pc, -0.2), mx - 4, 35, 9, 1); P(g, sh(pc, -0.25), mx, 31, 1, 5);
          P(g, ln, mx - 3, 32, 2, 1); P(g, ln, mx - 2, 33); P(g, '#6a9ac8', mx + 2, 32, 1, 3); P(g, '#c83a2a', mx + 3, 33);
          P(g, skinOf(sleepers[0].look), mx + 5, 33);
        } else if (z0 === 'zhug') {   // 包袱抱在懷裡
          const cl = '#5a7a5a';
          P(g, cl, mx - 3, 30, 7, 5); P(g, sh(cl, -0.25), mx - 3, 34, 7, 1); P(g, sh(cl, 0.2), mx - 2, 30, 5, 1); P(g, sh(cl, -0.3), mx, 28, 2, 2);
          P(g, skinOf(sleepers[0].look), mx + 4, 32); P(g, skinOf(sleepers[0].look), mx - 4, 32);
        }
      } else {   // 空房：枕頭擺正、被子疊在床尾
        pil(9, 15);
        P(g, T.quiltD, 6, 36, 22, 8); P(g, T.quilt, 6, 36, 22, 6);
        D.qpat(g, T, 6, 36, 22, 6);
        P(g, T.quiltD, 6, 39, 22, 1); P(g, sh(T.quilt, 0.18), 6, 36, 22, 1);
      }
      // 床框正面
      P(g, T.woodD, x, 45, w, 4); P(g, T.wood, x, 45, w, 1);
      if (T.gold || T.goldEdge) P(g, T.trim, x, 47, w, 1);
      P(g, T.woodD, x, 49, 2, 2); P(g, T.woodD, x + w - 2, 49, 2, 2);
      // 帳子
      if (T.bed === 'net') {
        P(g, T.wood, x - 1, 2, w + 2, 1);
        g.fillStyle = 'rgba(244,246,255,0.18)'; g.fillRect(x, 3, w, 42);
        g.fillStyle = 'rgba(244,246,255,0.38)'; g.fillRect(x, 3, 3, 42); g.fillRect(x + w - 3, 3, 3, 42); g.fillRect(x, 3, w, 2);
      } else if (T.bed === 'canopy') {
        P(g, T.post, x - 1, 1, w + 2, 2);
        P(g, T.curtain, x, 3, w, 3); P(g, T.curtainD, x, 5, w, 1);
        for (let xx = x; xx < x + w; xx += 2) P(g, T.trim, xx, 6);
        const side = (sx, dir) => {
          for (let yy = 6; yy < 44; yy++) {
            const ww = yy < 24 ? 4 : yy < 26 ? 2 : yy < 40 ? 3 : 4;
            const px = dir > 0 ? sx : sx - ww + 1;
            P(g, T.curtain, px, yy, ww, 1); P(g, T.curtainD, dir > 0 ? px + ww - 1 : px, yy, 1, 1);
          }
          P(g, T.trim, dir > 0 ? sx : sx - 2, 24, 3, 2);
        };
        side(x, 1); side(x + w - 1, -1);
        P(g, T.post, x, 3, 1, 46); P(g, T.post, x + w - 1, 3, 1, 46);
      }
      // 腳踏、鞋子
      if (T.deco.includes('footstool')) { P(g, T.woodD, 5, 51, 24, 3); P(g, T.wood, 5, 51, 24, 1); if (T.gold || T.goldEdge) P(g, T.trim, 5, 53, 24, 1); }
      if (n) {
        const fy = T.deco.includes('footstool') ? 51 : 52;
        (n === 1 ? [13] : [8, 19]).forEach(sx => { P(g, T.shoe, sx, fy, 2, 1); P(g, T.shoe, sx + 3, fy, 2, 1); });
        if (sleepers[0] && sleepers[0].z === 'zboots') {   // 床前那雙鞋沾滿了泥，地上也掉了幾塊
          const sx = n === 1 ? 13 : 8, mud = '#7a5a32';
          P(g, T.shoe, sx - 1, fy - 1, 3, 2); P(g, T.shoe, sx + 3, fy - 1, 3, 2);
          P(g, mud, sx - 1, fy, 2, 1); P(g, mud, sx + 4, fy, 2, 1); P(g, mud, sx, fy - 1); P(g, sh(mud, 0.25), sx + 3, fy - 1);
          P(g, mud, sx - 3, fy + 1); P(g, mud, sx + 2, fy + 2); P(g, mud, sx + 7, fy + 1); P(g, sh(mud, -0.2), sx + 9, fy + 2);
        }
      } else if (state === 'dirty') { P(g, T.pillow, 15, 55, 7, 3); P(g, sh(T.pillow, -0.18), 15, 57, 7, 1); P(g, '#e8e0d0', 33, 56, 3, 2); }
    },
    qpat(g, T, x, y, w, h) {
      const c = T.qpatC;
      if (T.qpat === 'patch') { P(g, c, x + 6, y + 6, 6, 4); P(g, sh(c, -0.3), x + 6, y + 6); P(g, sh(c, -0.3), x + 11, y + 9); P(g, sh(c, -0.3), x + 6, y + 9); P(g, sh(c, -0.3), x + 11, y + 6); }
      else if (T.qpat === 'flower') { for (let yy = y + 2, r = 0; yy < y + h - 1; yy += 4, r++) for (let xx = x + 2 + (r % 2) * 3; xx < x + w - 1; xx += 6) { P(g, c, xx, yy); P(g, sh(c, -0.25), xx + 1, yy + 1); } }
      else if (T.qpat === 'wave') { for (let yy = y + 3; yy < y + h - 1; yy += 5) for (let xx = x; xx < x + w; xx++) if ((xx + (yy >> 1)) % 4 < 2) P(g, c, xx, yy + ((xx >> 1) % 2)); }
      else if (T.qpat === 'border' || T.qpat === 'gold') {
        P(g, c, x, y + 1, w, 1); P(g, c, x, y + h - 2, w, 1);
        if (T.qpat === 'gold') for (let yy = y + 4; yy < y + h - 3; yy += 3) for (let xx = x + 3 + (yy % 2) * 2; xx < x + w - 2; xx += 5) P(g, c, xx, yy);
        else { P(g, c, x + Math.floor(w / 2) - 1, y + Math.floor(h / 2), 3, 1); P(g, c, x + Math.floor(w / 2), y + Math.floor(h / 2) - 1, 1, 3); }
      } else if (T.qpat === 'cloud') {
        for (let yy = y + 2, r = 0; yy < y + h - 2; yy += 5, r++) for (let xx = x + 2 + (r % 2) * 5; xx < x + w - 4; xx += 10) { P(g, c, xx + 1, yy, 2, 1); P(g, c, xx, yy + 1, 1, 1); P(g, c, xx + 3, yy + 1, 2, 1); P(g, c, xx + 1, yy + 2, 3, 1); }
      }
    },
    // —— 坐在桌子後面（下半身被桌子擋住） ——
    sitBehind(g, p, t) {
      const s = sprOf(p.look); if (!s) return;
      const d = p.d || p.act, sk = skinOf(p.look);
      if (d === 'nap') {   // 趴在桌上：頭低下來枕在手臂上
        const hb = Math.floor(t * 0.6) % 2;
        g.drawImage(s, 0, 10, 12, 4, 56, 32, 12, 4);
        g.drawImage(s, 0, 0, 12, 10, 56, 25 + hb, 12, 10);
        shut(g, p.look, 56, 25 + hb);
        return;
      }
      let x0 = 56, y0 = 21 + bobOf(t, 0);
      if (d === 'recite') x0 += Math.round(Math.sin(t * 2.4));                    // 搖頭晃腦
      if (d === 'sniff' && (t * 0.5) % 1 > 0.3 && (t * 0.5) % 1 < 0.75) y0 = 22;   // 湊過去聞
      g.drawImage(s, 0, 0, 12, 14, x0, y0, 12, 14);
      if (['read', 'docs', 'write', 'jot', 'ledger', 'map', 'fu', 'herbs', 'mend', 'brush', 'embroider', 'chess', 'paint', 'mortar', 'coins', 'compass'].includes(d)) P(g, sh(sk, -0.05), x0 + 3, y0 + 8, 6, 1);   // 低頭看著桌面
      if (d === 'recite' && Math.floor(t * 4) % 2) P(g, sh(sk, -0.5), x0 + 5, y0 + 9, 2, 1);   // 嘴巴在念
      if (d === 'compass' && Math.floor(t * 3) % 2) P(g, sh(sk, -0.5), x0 + 5, y0 + 9, 2, 1);   // v161：嘴裡念著方位
      if (d === 'seeds' && (t % 1.4) > 0.5 && (t % 1.4) < 0.75) P(g, sh(sk, -0.5), x0 + 5, y0 + 9, 2, 1);   // v161：嗑一下
      if (d === 'candle') { g.globalAlpha = 0.25 + 0.08 * Math.sin(t * 9); P(g, '#ffd080', x0 + 2, y0 + 5, 8, 4); g.globalAlpha = 1; }   // v161：燭光照在臉上
    },
    table(g, T) {
      const x = 50, y = 34, w = 25;
      if (T.table === 'cloth') {
        P(g, T.woodD, x + 1, 44, 2, 4); P(g, T.woodD, x + w - 3, 44, 2, 4);
        P(g, T.cloth, x - 1, y, w + 2, 6); P(g, sh(T.cloth, -0.2), x - 1, y + 6, w + 2, 4); P(g, T.trim, x - 1, y + 9, w + 2, 1);
        P(g, sh(T.cloth, 0.15), x - 1, y, w + 2, 1);
        for (let xx = x + 1; xx < x + w; xx += 4) P(g, T.trim, xx, y + 10);
        return;
      }
      if (T.table === 'round') {
        P(g, T.woodD, x + 2, y + 7, 2, 7); P(g, T.woodD, x + w - 4, y + 7, 2, 7); P(g, T.woodD, x + 11, y + 7, 3, 7);
        P(g, T.woodD, x + 2, y, w - 4, 8); P(g, T.woodD, x, y + 2, w, 4);
        P(g, T.wood, x + 2, y, w - 4, 6); P(g, T.wood, x, y + 1, w, 4); P(g, T.woodH, x + 3, y, w - 6, 1);
        if (T.goldEdge || T.gold) { P(g, T.trim, x, y + 5, w, 1); P(g, T.trim, x + 2, y + 7, w - 4, 1); }
        return;
      }
      P(g, T.woodD, x, y, w, 7); P(g, T.wood, x, y, w, 6); P(g, T.woodH, x, y, w, 1);
      P(g, sh(T.wood, -0.12), x + 3, y + 2, 8, 1); P(g, sh(T.wood, -0.12), x + 14, y + 4, 7, 1);
      P(g, T.woodD, x, y + 6, w, 2);
      P(g, T.woodD, x + 1, y + 8, 2, 6);
      if (T.crude) { P(g, T.woodD, x + w - 3, y + 8, 2, 5); P(g, '#d8ccb0', x + w - 4, y + 13, 4, 1); }   // 一隻桌腳短了一截，墊著一塊摺起來的紙
      else P(g, T.woodD, x + w - 3, y + 8, 2, 6);
    },
    cup(g, T, x, y) { P(g, T.cup, x, y, 2, 2); if (T.cupR) P(g, T.cupR, x, y, 2, 1); else P(g, sh(T.cup, -0.25), x, y, 2, 1); },
    teapot(g, T, x, y) {
      P(g, T.pot, x, y, 4, 3); P(g, sh(T.pot, 0.18), x + 1, y, 2, 1); P(g, sh(T.pot, -0.3), x + 1, y - 1, 2, 1);
      P(g, T.pot, x + 4, y + 1); P(g, T.pot, x - 1, y + 1);
      if (T.potR) P(g, T.potR, x, y + 2, 4, 1);
    },
    // —— 桌上的東西：茶壺、杯子、手上在做的事 ——
    tableTop(g, T, PL, B, t, lit) {
      const st = PL.state;
      if (st === 'dirty') {
        P(g, T.cup, 57, 37, 2, 1); P(g, sh(T.cup, -0.2), 59, 37);
        g.fillStyle = 'rgba(110,70,30,0.45)'; g.fillRect(55, 38, 5, 1);
        P(g, '#d8b070', 64, 36); P(g, '#d8b070', 66, 38); P(g, '#d8b070', 62, 38);
        P(g, T.cup, 69, 35, 2, 2);
        return;
      }
      if (T.lamp === 'oil') { P(g, '#5a4a3a', 51, 33, 3, 1); P(g, '#7a6a5a', 52, 32); }
      const bd = B ? B.d || B.act : '';
      if (!['wine', 'mirror', 'goods', 'map', 'herbs', 'paint', 'coins', 'chess'].includes(bd)) D.teapot(g, T, 69, 34);   // 桌上擺滿東西時收起茶壺
      if (st === 'hold') { P(g, '#c83a2a', 58, 35, 6, 3); P(g, '#f0d070', 60, 36, 2, 1); return; }
      if (PL.bundle) { const cl = '#5a7a5a'; P(g, cl, 57, 33, 8, 4); P(g, sh(cl, -0.25), 57, 36, 8, 1); P(g, sh(cl, -0.3), 60, 31, 2, 2); return; }
      if (!B) { D.cup(g, T, 61, 36); D.cup(g, T, 64, 36); return; }
      const cx = 62, y0 = 21, sk = skinOf(B.look), k = (t * 0.25) % 1;
      switch (bd) {
        case 'read': {
          P(g, '#f4ecd8', cx - 5, 35, 10, 3); P(g, '#d8ccb0', cx - 5, 37, 10, 1); P(g, '#8a6a4a', cx, 35, 1, 3);
          P(g, '#a09880', cx - 4, 35, 3, 1); P(g, '#a09880', cx - 4, 36, 2, 1); P(g, '#a09880', cx + 2, 35, 3, 1); P(g, '#a09880', cx + 2, 36, 2, 1);
          P(g, sk, cx - 6, 36); P(g, sk, cx + 5, 36);
          const f = (t * 0.3) % 1; if (f < 0.14) P(g, '#ffffff', Math.round(cx + 4 - f / 0.14 * 8), 34, 1, 2);
          D.cup(g, T, 66, 37);
          break;
        }
        case 'write': {
          P(g, '#f6f0e2', cx - 6, 35, 9, 4); P(g, '#2a2a30', cx - 5, 36, 2, 1); P(g, '#2a2a30', cx - 2, 36, 1, 2); P(g, '#2a2a30', cx - 5, 38, 3, 1);
          P(g, '#2a2a30', cx + 5, 35, 3, 2); P(g, '#4a4a58', cx + 6, 35);
          const bx = cx + 1 + Math.round(Math.sin(t * 5) * 1.5);
          P(g, '#6a4a2a', bx, 32, 1, 3); P(g, '#1a1a1a', bx, 35); P(g, sk, bx + 1, 33); P(g, sk, cx - 6, 36);
          break;
        }
        case 'count': {
          P(g, '#6a4020', cx - 6, 35, 12, 4); P(g, '#2e1c0c', cx - 5, 36, 10, 2);
          for (let i = 0; i < 5; i++) { const up = (Math.floor(t * 4) + i * 3) % 5 === 0; P(g, '#d8b060', cx - 5 + i * 2, up ? 36 : 37); }
          P(g, sk, cx - 2 + (Math.floor(t * 4) % 4), 35); P(g, sk, cx - 7, 37);
          P(g, '#e8c850', cx + 8, 37, 2, 1); P(g, '#e8c850', cx + 9, 36); P(g, '#c8a030', cx + 8, 38, 3, 1);
          break;
        }
        case 'embroider': {
          const ring = '#a07040';
          P(g, ring, cx - 2, 35, 6, 1); P(g, ring, cx - 2, 39, 6, 1); P(g, ring, cx - 3, 36, 1, 3); P(g, ring, cx + 4, 36, 1, 3);
          P(g, '#f6efe2', cx - 2, 36, 6, 3); P(g, '#e04060', cx, 37); P(g, '#e04060', cx + 1, 36); P(g, '#e04060', cx + 1, 37); P(g, '#4a9a5a', cx + 2, 38);
          const ny = 32 + Math.round((Math.sin(t * 4) + 1) * 1.5);
          P(g, '#e8e8f0', cx + 3, ny, 1, 2); P(g, '#e04060', cx + 3, ny + 2); P(g, sk, cx + 4, ny + 1); P(g, sk, cx - 4, 37);
          break;
        }
        case 'docs': {
          P(g, '#e8d8b0', cx - 6, 35, 12, 3); P(g, '#7a4a2a', cx - 7, 34, 1, 5); P(g, '#7a4a2a', cx + 6, 34, 1, 5);
          for (let i = 0; i < 4; i++) P(g, '#3a3030', cx - 5 + i * 2, 35, 1, 2);
          P(g, '#c03020', cx + 3, 36, 2, 2); P(g, sk, cx - 8, 36); P(g, sk, cx + 7, 36);
          break;
        }
        case 'taste': {
          P(g, '#f2f2ee', cx - 7, 36, 4, 2); P(g, '#f2f2ee', cx - 2, 37, 4, 2); P(g, '#f2f2ee', cx + 3, 36, 4, 2);
          P(g, '#e0a040', cx - 6, 36, 2, 1); P(g, '#80b050', cx - 1, 37, 2, 1); P(g, '#d05040', cx + 4, 36, 2, 1);
          const kk = (t / 3) % 1, up = kk > 0.5 && kk < 0.75, hx = up ? cx + 2 : cx + 4, hy = up ? y0 + 9 : 34;
          P(g, '#8a5a2a', hx - 1, hy - 1, 1, 3); P(g, '#8a5a2a', hx, hy - 1, 1, 3); P(g, sk, hx + 1, hy + 1);
          P(g, '#f0e8d0', cx + 8, 37, 3, 2); P(g, sk, cx - 6, 35);
          break;
        }
        case 'pack': {
          const cl = '#5a7a5a';
          P(g, cl, cx - 5, 33, 9, 4); P(g, sh(cl, -0.25), cx - 5, 36, 9, 1); P(g, sh(cl, 0.2), cx - 4, 33, 7, 1);
          P(g, sh(cl, -0.3), cx - 1, 31, 2, 2); P(g, sh(cl, -0.1), cx - 3, 31); P(g, sh(cl, -0.1), cx + 2, 31);
          const a = Math.floor(t * 3) % 2; P(g, sk, cx - 2 + a, 32); P(g, sk, cx + 1 - a, 32);
          break;
        }
        // —— v135 新動作 ——
        case 'recite': {   // 書闔起來放著，人搖頭晃腦地背（頭在 sitBehind 裡晃）
          P(g, '#3a4a6a', cx - 4, 35, 8, 3); P(g, '#f0e8d0', cx - 4, 37, 8, 1); P(g, '#c8a040', cx - 3, 35, 1, 2);
          P(g, sk, cx - 6, 36); P(g, sk, cx + 5, 36);
          D.cup(g, T, 66, 38);
          break;
        }
        case 'ledger': {   // 帳本攤開，一行一行打勾
          P(g, '#efe4c8', cx - 6, 35, 11, 3); P(g, '#d8ccb0', cx - 6, 37, 11, 1); P(g, '#7a4a2a', cx - 1, 35, 1, 3);
          for (let i = 0; i < 2; i++) { P(g, '#5a5048', cx - 5, 35 + i, 3, 1); P(g, '#5a5048', cx + 1, 35 + i, 2, 1); }
          const row = Math.floor(t * 0.8) % 2;
          P(g, '#c03020', cx + 4, 35); if (row) P(g, '#c03020', cx + 4, 36);
          const bx = cx + 5 + (Math.floor(t * 3) % 2);
          P(g, '#6a4a2a', bx, 32, 1, 3); P(g, '#1a1a1a', bx, 35); P(g, sk, bx + 1, 33); P(g, sk, cx - 7, 36);
          break;
        }
        case 'mirror': {   // 小鏡子立在桌上，梳子從頭頂一下一下梳下來
          P(g, '#c8a040', cx + 1, 31, 5, 5); P(g, '#d8e8f0', cx + 2, 32, 3, 3); P(g, '#ffffff', cx + 2, 32);
          P(g, '#8a6a2a', cx + 3, 36); P(g, '#8a6a2a', cx + 2, 37, 3, 1);
          const u = (t * 0.7) % 1, cy0 = y0 + 2 + Math.round(u * 7);
          P(g, '#8a5a2a', cx - 7, cy0, 1, 3); P(g, sk, cx - 8, cy0 + 1); P(g, sk, cx - 5, 36);
          P(g, '#f0c060', cx + 7, 37, 2, 1);   // 髮簪擱在旁邊
          break;
        }
        case 'wine': {   // 酒罈子和一只碗，隔一陣子端起來喝一口
          const jar = '#7a4a2a', bowl = '#e8e0d0';
          P(g, jar, cx + 5, 33, 4, 5); P(g, sh(jar, 0.2), cx + 6, 33, 2, 1); P(g, '#d8c8a0', cx + 5, 32, 4, 1); P(g, '#c83a2a', cx + 6, 35, 2, 2);
          if (k > 0.6 && k < 0.85) { P(g, bowl, cx, y0 + 10, 3, 1); P(g, sk, cx + 2, y0 + 11); }
          else { P(g, bowl, cx, 36, 3, 1); P(g, sh(bowl, -0.2), cx + 1, 37); P(g, sk, cx + 3, 36); }
          P(g, sk, cx - 4, 35);
          break;
        }
        case 'fu': {   // 黃紙上用硃砂一筆一筆畫，畫完換一張
          P(g, '#f0d060', cx - 4, 35, 7, 4); P(g, sh('#f0d060', -0.15), cx - 4, 38, 7, 1);
          const st5 = [[cx - 3, 35, 5, 1], [cx - 1, 36, 1, 2], [cx - 3, 37, 2, 1], [cx + 1, 37, 2, 1], [cx - 2, 38, 3, 1]];
          const nS = Math.floor(t * 1.2) % 7;
          for (let i = 0; i < Math.min(nS, 5); i++) P(g, '#c82020', st5[i][0], st5[i][1], st5[i][2], st5[i][3]);
          P(g, '#e8e8e8', cx + 5, 37, 3, 2); P(g, '#c82020', cx + 6, 37);   // 硃砂碟
          const at5 = st5[Math.min(nS, 4)], bx = at5[0] + 1;
          P(g, '#6a4a2a', bx, at5[1] - 3, 1, 3); P(g, '#c82020', bx, at5[1] - 1); P(g, sk, bx + 1, at5[1] - 2); P(g, sk, cx - 6, 36);
          break;
        }
        case 'herbs': {   // 墊著紙分三小堆藥材，手在堆和堆之間撿
          P(g, '#e8dcc0', cx - 8, 36, 16, 2);
          P(g, '#6a8a3a', cx - 7, 35, 4, 1); P(g, '#5a7a2a', cx - 6, 34, 2, 1);
          P(g, '#8a5a2a', cx - 2, 35, 4, 1); P(g, '#a06a3a', cx - 1, 34, 2, 1);
          P(g, '#b8403a', cx + 3, 35, 3, 1); P(g, '#d0a050', cx + 4, 34);
          const u = (t * 0.45) % 1, hx = cx - 6 + Math.round(u * 11);
          P(g, sk, hx, 33 + (u < 0.1 || u > 0.9 ? 1 : 0)); P(g, sk, cx + 8, 36);
          P(g, '#c8b890', cx + 6, 33, 3, 3); P(g, sh('#c8b890', -0.25), cx + 6, 35, 3, 1);   // 藥包
          break;
        }
        case 'mend': {   // 衣服攤在桌上，針線一上一下
          const cl = (B.look && B.look.cloth) || '#6a5a7a';
          P(g, cl, cx - 7, 35, 11, 3); P(g, sh(cl, -0.2), cx - 7, 37, 11, 1); P(g, sh(cl, 0.3), cx - 4, 35, 4, 2);   // 補丁
          const ny = 31 + Math.round((Math.sin(t * 3.5) + 1) * 1.5);
          P(g, '#e8e8f0', cx, ny, 1, 2); P(g, '#d8d0b0', cx - 1, ny + 2, 1, Math.max(0, 35 - ny - 2));
          P(g, sk, cx + 1, ny + 1); P(g, sk, cx - 8, 36);
          break;
        }
        case 'nap': {   // 趴著睡：手臂枕在桌上
          const cl = (B.look && (B.look.clothS || B.look.cloth)) || '#6a6a6a';
          P(g, cl, cx - 6, 34, 12, 2); P(g, sh(cl, -0.25), cx - 6, 35, 12, 1);
          P(g, sk, cx - 7, 35); P(g, sk, cx + 6, 35);
          D.cup(g, T, 66, 37);
          break;
        }
        case 'sniff': {   // 打開一小包香料，湊近聞（頭在 sitBehind 往下靠）
          P(g, '#f2ead6', cx - 3, 35, 6, 3); P(g, '#d8ccb0', cx - 3, 37, 6, 1);
          P(g, '#b8402a', cx - 2, 35); P(g, '#6a8a3a', cx, 36); P(g, '#c89030', cx + 1, 35); P(g, '#5a3a20', cx - 1, 36);
          P(g, sk, cx - 4, 36); P(g, sk, cx + 3, 36);
          for (let i = 0; i < 2; i++) { const q = (t * 0.9 + i * 0.5) % 1; g.globalAlpha = 0.75 * (1 - q); P(g, '#f0e0a0', cx - 1 + i * 2 + Math.round(Math.sin((t + i) * 4)), 34 - Math.round(q * 4)); }
          g.globalAlpha = 1;
          break;
        }
        case 'chop': {   // 手掌立起來在桌上一下一下剁，邊剁邊往旁邊挪
          const step = Math.floor(t * 5), up = step % 2, pos = Math.floor(step / 2) % 5, hx = cx + 4 - pos * 2;
          P(g, sk, hx, 33 - up * 2, 1, 2); P(g, sh(sk, -0.2), hx + 1, 34 - up * 2);
          P(g, sk, cx - 6, 36, 2, 1);
          if (!up) P(g, 'rgba(255,255,255,0.5)', hx - 1, 35, 3, 1);
          D.cup(g, T, 66, 38);
          break;
        }
        case 'map': {   // 舊地圖攤滿半張桌子，手指沿著路線一路點過去
          const pc = '#e8d8a8';
          P(g, pc, cx - 9, 34, 18, 5); P(g, sh(pc, -0.18), cx - 9, 38, 18, 1); P(g, sh(pc, -0.25), cx - 9, 34, 1, 5); P(g, sh(pc, -0.25), cx + 8, 34, 1, 5);
          P(g, '#6a8a6a', cx - 7, 35, 3, 1); P(g, '#6a8a6a', cx - 6, 34); P(g, '#6a9ac8', cx - 1, 34, 1, 2); P(g, '#6a9ac8', cx, 36, 1, 2);
          const path = [[cx - 6, 37], [cx - 4, 36], [cx - 2, 37], [cx + 1, 36], [cx + 3, 37], [cx + 5, 36]];
          path.forEach(([a, b]) => P(g, '#8a6a3a', a, b));
          P(g, '#c83a2a', cx + 6, 35); P(g, '#c83a2a', cx + 7, 36);
          const pi = Math.floor(t * 1.5) % path.length;
          P(g, sk, path[pi][0], path[pi][1] - 1); P(g, sk, cx - 10, 36);
          break;
        }
        case 'jot': {   // 小冊子兩頁寫得滿滿的，偶爾翻一頁
          P(g, '#4a3a2a', cx - 4, 35, 9, 3); P(g, '#efe6d0', cx - 3, 35, 3, 2); P(g, '#efe6d0', cx + 1, 35, 3, 2);
          for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0 || j === 1) { P(g, '#6a6050', cx - 3 + j, 35 + i); P(g, '#6a6050', cx + 1 + j, 35 + i); }
          const f = (t * 0.35) % 1; if (f < 0.12) P(g, '#ffffff', cx + Math.round(2 - f / 0.12 * 4), 34, 1, 2);
          P(g, sk, cx - 5, 36); P(g, sk, cx + 5, 36);
          D.cup(g, T, 67, 38);
          break;
        }
        case 'letter': {   // 信拿起來看，放下，過一下又拿起來
          P(g, '#e8dcc0', cx + 4, 36, 5, 2); P(g, '#c03020', cx + 6, 36);   // 拆開的信封
          const u = (t / 6) % 1;
          if (u < 0.62) {
            P(g, '#f6f0e0', cx - 3, 30, 6, 6); for (let i = 0; i < 3; i++) P(g, '#7a7060', cx - 2, 31 + i * 2, 4, 1);
            P(g, sk, cx - 4, 33); P(g, sk, cx + 3, 33);
          } else {
            P(g, '#f6f0e0', cx - 5, 35, 7, 3); P(g, '#7a7060', cx - 4, 36, 5, 1);
            P(g, sk, cx - 6, 36); P(g, sk, cx + 3, 36);
          }
          break;
        }
        case 'brush': {   // 白紙一張，筆拿起來停在紙上，又擱回去；紙上一直沒有字
          P(g, '#f6f0e2', cx - 6, 35, 9, 4);
          P(g, '#2a2a30', cx + 5, 35, 3, 2); P(g, '#4a4a58', cx + 6, 35);
          const u = (t / 4.5) % 1;
          if (u < 0.55) {
            const by = u > 0.28 && u < 0.4 ? 31 : 29, bx = cx - 2 + (Math.floor(t * 7) % 9 === 0 ? 1 : 0);
            P(g, '#6a4a2a', bx, by, 1, 3); P(g, '#1a1a1a', bx, by + 3); P(g, sk, bx + 1, by + 1);
          } else {
            P(g, '#6a4a2a', cx + 3, 38, 4, 1); P(g, '#1a1a1a', cx + 7, 38); P(g, sk, cx + 3, 36);
          }
          P(g, sk, cx - 7, 36);
          break;
        }
        case 'wrap': {   // 小木盒放在花布中間，布角一個一個摺上去，包好了又打開重包
          const cl = '#5a7ab0', bx = cx - 2;
          const step = Math.floor(((t / 6) % 1) * 5);
          if (step < 4) {
            P(g, cl, cx - 6, 34, 11, 5); P(g, sh(cl, 0.35), cx - 5, 35); P(g, sh(cl, 0.35), cx + 3, 37); P(g, sh(cl, 0.35), cx - 4, 38);
            P(g, '#8a5a2a', bx, 35, 4, 3); P(g, '#c8a040', bx + 1, 36, 2, 1);
            if (step >= 1) P(g, sh(cl, -0.15), bx - 1, 35, 3, 3);
            if (step >= 2) P(g, sh(cl, -0.15), bx + 2, 35, 3, 3);
            if (step >= 3) P(g, sh(cl, -0.05), bx, 34, 4, 2);
          } else {
            P(g, cl, bx - 1, 34, 6, 4); P(g, sh(cl, -0.2), bx - 1, 37, 6, 1); P(g, sh(cl, 0.2), bx, 34, 4, 1); P(g, sh(cl, -0.3), bx + 1, 32, 2, 2);
          }
          const a = Math.floor(t * 2) % 2; P(g, sk, cx - 5 + a, 34); P(g, sk, cx + 4 - a, 34);
          break;
        }
        case 'goods': {   // 幾樣土產排一排：小罈子、乾辣椒、綁繩子的紙包、果子；手把其中一樣挪來挪去
          const items = [
            (x) => { P(g, '#7a5a3a', x, 35, 3, 3); P(g, '#d8c8a0', x, 34, 3, 1); },
            (x) => { P(g, '#c83020', x, 35, 1, 2); P(g, '#c83020', x + 1, 36, 1, 2); P(g, '#c83020', x + 2, 35, 1, 2); P(g, '#5a7a2a', x + 1, 34); },
            (x) => { P(g, '#d8c8a0', x, 35, 3, 3); P(g, '#8a5a2a', x + 1, 35, 1, 3); P(g, '#8a5a2a', x, 36, 3, 1); },
            (x) => { P(g, '#e8a040', x, 35, 3, 3); P(g, sh('#e8a040', 0.3), x, 35); P(g, '#5a8a3a', x + 1, 34); },
          ];
          const mv = Math.floor(t / 2.5) % 4, u = (t / 2.5) % 1, xs = [cx - 8, cx - 3, cx + 2, cx + 7];
          items.forEach((f, i) => f(xs[i] + (i === mv && u > 0.3 && u < 0.7 ? -1 : 0)));
          P(g, sk, xs[mv] + 1 - (u > 0.3 && u < 0.7 ? 1 : 0), 33);
          break;
        }
        // —— v161 新動作（作者 2026-12-20：住客的動作再豐富一點）——
        case 'chess': D.tChess(g, T, cx, sk, t); break;
        case 'paint': D.tPaint(g, T, cx, sk, t); break;
        case 'mortar': D.tMortar(g, T, cx, sk, t); break;
        case 'coins': D.tCoins(g, T, cx, sk, t); break;
        case 'seeds': D.tSeeds(g, T, cx, y0, sk, t); break;
        case 'chopair': D.tChopAir(g, T, cx, y0, sk, t); break;
        case 'compass': D.tCompass(g, T, cx, sk, t); break;
        case 'candle': D.tCandle(g, T, cx, sk, t); break;
        case 'hairpin': D.tHairpin(g, T, cx, y0, sk, t); break;
        default: {   // 喝茶：每隔一陣子端起來喝一口
          const lift = k > 0.62 && k < 0.86, sl = B.look.clothS || sh(B.look.cloth || '#6a6a6a', -0.25);   // v149：原本寫成 p.look（這裡沒有 p），一畫就出錯，凳子上的人都沒畫出來
          if (lift) { P(g, sl, cx + 3, y0 + 12, 1, 2); D.cup(g, T, cx + 1, y0 + 10); P(g, sk, cx + 2, y0 + 12); }
          else { D.cup(g, T, cx + 3, 35); P(g, sk, cx + 2, 36); if (lit || !PL.night) steam(g, cx + 4, 35, t); }
          P(g, sk, cx - 4, 35);
          D.cup(g, T, 72, 38);
        }
      }
    },
    // —— v161：桌上的新動作，一樣一隻函式（cx 是桌子中間，sk 是膚色） ——
    tChess(g, T, cx, sk, t) {   // 一個人下棋：三秒下一子，下滿了收起來重下；偶爾托著下巴想
      const bx = cx - 5, by = 34;
      P(g, '#d8b878', bx, by, 11, 5); P(g, sh('#d8b878', -0.2), bx, by + 4, 11, 1);
      for (let i = 1; i < 11; i += 2) P(g, '#9a7a4a', bx + i, by, 1, 4);
      for (let j = 1; j < 4; j += 2) P(g, '#9a7a4a', bx, by + j, 11, 1);
      const SP = [[3, 1], [5, 2], [7, 1], [4, 3], [6, 0], [2, 2], [8, 3], [5, 0], [3, 3], [7, 2], [1, 1], [9, 1]];
      const cyc = SP.length * 3 + 3, u = ((t % cyc) + cyc) % cyc, n = Math.min(SP.length, Math.floor(u / 3));
      for (let i = 0; i < n; i++) P(g, i % 2 ? '#f4f0e8' : '#2a2a30', bx + SP[i][0], by + SP[i][1]);
      const k = (u % 3) / 3;
      if (n < SP.length && k > 0.55) { const p = SP[n]; P(g, n % 2 ? '#f4f0e8' : '#2a2a30', bx + p[0], by + p[1] - 1); P(g, sk, bx + p[0] + 1, by + p[1] - 1); }   // 拈著下一子
      else if (k > 0.2 && k < 0.5) P(g, sk, cx + 1, 30);   // 托著下巴
      else P(g, sk, cx + 6, 36);
      P(g, '#2a2a30', cx + 7, 37, 2, 1); P(g, '#f4f0e8', cx + 7, 38, 2, 1);   // 兩罐棋子
      P(g, sk, cx - 7, 36);
    },
    tPaint(g, T, cx, sk, t) {   // 畫山水：山一筆一筆勾出來，畫完停一下，換一張
      P(g, '#f6f0e2', cx - 8, 34, 14, 5); P(g, '#d8ccb0', cx - 8, 38, 14, 1);
      const ST = [[-7, 37], [-6, 36], [-5, 35], [-4, 36], [-3, 37], [-2, 36], [-1, 35], [0, 34], [1, 35], [2, 36], [3, 37], [4, 36], [5, 37]];
      const cyc = ST.length * 0.5 + 3, u = ((t % cyc) + cyc) % cyc, n = Math.min(ST.length, Math.floor(u / 0.5));
      for (let i = 0; i < n; i++) P(g, i % 3 ? '#4a4a52' : '#2a2a30', cx + ST[i][0], ST[i][1]);
      if (n >= 9) { P(g, '#8aa8b8', cx - 6, 38, 3, 1); P(g, '#8aa8b8', cx + 2, 38, 2, 1); }   // 山腳的水
      if (n >= ST.length) P(g, '#c83a2a', cx + 4, 35);   // 落款
      P(g, '#2a2a30', cx + 7, 35, 3, 2); P(g, '#4a4a58', cx + 8, 35);   // 硯台
      const at = ST[Math.min(n, ST.length - 1)], bx = n < ST.length ? cx + at[0] : cx + 7, byy = n < ST.length ? at[1] - 3 : 31;
      P(g, '#6a4a2a', bx, byy, 1, 3); P(g, '#1a1a1a', bx, byy + 3); P(g, sk, bx + 1, byy + 1);
      P(g, sk, cx - 9, 36);
    },
    tMortar(g, T, cx, sk, t) {   // 搗藥：杵一上一下，搗下去冒一點藥粉
      const k = (t * 1.1) % 1, y = k < 0.5 ? 29 + Math.round(k * 8) : 33 - Math.round((k - 0.5) * 8), hit = k > 0.45 && k < 0.62;
      P(g, '#8a8a90', cx - 3, 35, 6, 3); P(g, sh('#8a8a90', 0.25), cx - 3, 35, 6, 1); P(g, '#5a5a60', cx - 2, 38, 4, 1);
      P(g, '#c8b080', cx - 2, 35, 4, 1);
      P(g, '#a08060', cx, y, 1, 35 - y); P(g, '#7a5a3a', cx - 1, y, 3, 1); P(g, sk, cx + 1, y + 1);
      if (hit) { g.globalAlpha = 0.6; P(g, '#e8dcc0', cx - 3, 33); P(g, '#e8dcc0', cx + 3, 33); P(g, '#e8dcc0', cx - 2, 32); g.globalAlpha = 1; }
      P(g, '#6a8a3a', cx + 5, 37, 3, 1); P(g, '#5a7a2a', cx + 6, 36); P(g, '#a06a3a', cx - 7, 37, 2, 1);
      P(g, sk, cx - 5, 36);
    },
    tCoins(g, T, cx, sk, t) {   // 數銅錢：從錢堆拿一枚，丟進錢袋，袋子慢慢鼓起來
      const k = (t * 0.9) % 1, n = Math.floor(t * 0.9) % 16, left = 16 - n;
      for (let i = 0; i < Math.ceil(left / 3); i++) P(g, '#d8b060', cx - 6 + (i % 3) * 2, 37 - Math.floor(i / 3), 2, 1);
      const bag = 3 + Math.floor(n / 6);
      P(g, '#8a5a3a', cx + 4, 38 - bag, 4, bag); P(g, sh('#8a5a3a', 0.2), cx + 4, 38 - bag, 1, bag); P(g, '#5a3a20', cx + 5, 37 - bag, 2, 1);
      if (k < 0.7) { const q = k / 0.7, x = Math.round(cx - 4 + q * 9), y = Math.round(35 - Math.sin(q * Math.PI) * 3); P(g, '#f0d070', x, y, 1, 1); P(g, sk, x, y + 1); }
      else P(g, sk, cx - 4, 36);
      P(g, sk, cx + 8, 36);
    },
    tSeeds(g, T, cx, y0, sk, t) {   // 嗑瓜子：一碟瓜子，手拿到嘴邊，殼丟在旁邊越堆越多
      P(g, '#e8e0d0', cx - 6, 37, 5, 1); P(g, sh('#e8e0d0', -0.2), cx - 5, 38, 3, 1);
      P(g, '#3a2a20', cx - 5, 36); P(g, '#3a2a20', cx - 4, 36); P(g, '#3a2a20', cx - 3, 36);
      const k = (t % 1.4) / 1.4, pile = Math.floor(t / 1.4) % 14;
      for (let i = 0; i < pile; i++) P(g, i % 2 ? '#d8c8a8' : '#a09078', cx + 2 + (i * 3) % 5, 37 - Math.floor(i / 5));
      if (k > 0.25 && k < 0.6) P(g, sk, cx, y0 + 10);
      else if (k >= 0.6 && k < 0.8) { P(g, sk, cx + 2, 35); P(g, '#d8c8a8', cx + 3 + Math.round((k - 0.6) * 10), 34 + Math.round((k - 0.6) * 10)); }
      else P(g, sk, cx - 4, 35);
      D.cup(g, T, 66, 37);
    },
    tChopAir(g, T, cx, y0, sk, t) {   // 拿著筷子在半空中比劃：繞一圈、夾一下
      P(g, '#f2f2ee', cx - 6, 36, 4, 2); P(g, '#e0a040', cx - 5, 36, 2, 1);
      const a = t * 1.8, hx = cx + 1 + Math.round(Math.cos(a) * 3), hy = 30 + Math.round(Math.sin(a) * 1.5), pinch = Math.floor(t * 2.5) % 3 === 0;
      P(g, '#8a5a2a', hx - 2, hy - 2, 1, 4); P(g, '#8a5a2a', pinch ? hx - 2 : hx - 1, hy - 3, 1, 4);
      P(g, sk, hx - 1, hy + 1);
      P(g, sk, cx - 7, 36);
      D.cup(g, T, 66, 37);
    },
    tCompass(g, T, cx, sk, t) {   // 羅盤：盤面慢慢轉，指針晃一晃停下來
      const ox = cx - 2, oy = 36;
      P(g, '#8a5a2a', ox - 3, oy - 2, 7, 5); P(g, '#8a5a2a', ox - 2, oy - 3, 5, 7);
      P(g, '#d8b060', ox - 2, oy - 2, 5, 5); P(g, '#e8c870', ox - 1, oy - 1, 3, 3);
      const turn = Math.floor(t * 0.7) % 4, ring = [[0, -2], [2, 0], [0, 2], [-2, 0]];
      P(g, '#3a2a20', ox + ring[turn][0], oy + ring[turn][1]);
      const sw = Math.sin(t * 2.2) * Math.max(0, 1 - ((t % 5) / 3));
      const nx = Math.round(sw * 1.5);
      P(g, '#c83a2a', ox + nx, oy - 1); P(g, '#2a2a30', ox - nx, oy + 1); P(g, '#ffffff', ox, oy);
      P(g, sk, ox + 4, oy - 1 + (turn % 2)); P(g, sk, ox - 4, oy);
      P(g, '#4a3a2a', cx + 4, 36, 4, 2); P(g, '#efe6d0', cx + 5, 36, 2, 1);
    },
    tCandle(g, T, cx, sk, t) {   // 盯著燭火：火苗一跳一跳，蠟慢慢流下來
      const x = cx + 1;
      g.globalAlpha = 0.18 + 0.06 * Math.sin(t * 9); g.fillStyle = '#ffd890';
      g.beginPath(); g.arc(x + 0.5, 30, 6, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      P(g, '#c8a060', x - 2, 37, 5, 1);
      P(g, '#f4ecd8', x - 1, 32, 3, 5); P(g, '#e0d4b8', x + 1, 32, 1, 5);
      const drip = Math.floor(t * 0.4) % 4; P(g, '#f4ecd8', x - 1 + (drip % 2) * 2, 33, 1, 1 + drip);
      P(g, '#2a2a2a', x, 31);
      const fl = Math.floor(t * 7) % 3;
      P(g, '#ffb030', x, 29 - (fl === 1 ? 1 : 0), 1, 2); P(g, '#fff4c0', x, 30); if (fl === 2) P(g, '#ffb030', x + 1, 29);
      P(g, sk, cx - 5, 36); P(g, sk, cx + 5, 36);
    },
    tHairpin(g, T, cx, y0, sk, t) {   // 髮簪：從盒子裡拿出來，舉到頭邊比一比，放下來端詳，再比一次
      P(g, '#7a3a2a', cx + 3, 35, 5, 3); P(g, '#c83a2a', cx + 3, 35, 5, 1); P(g, '#f0d8a0', cx + 4, 36, 3, 1);   // 打開的小盒子
      const k = (t / 5) % 1;
      if (k < 0.4) { P(g, '#f0c060', cx - 7, y0 + 2, 1, 4); P(g, '#e04860', cx - 7, y0 + 1); P(g, sk, cx - 7, y0 + 6); }
      else if (k < 0.85) { P(g, '#f0c060', cx - 3, 32, 4, 1); P(g, '#e04860', cx - 4, 32); P(g, sk, cx - 4, 33); P(g, sk, cx + 1, 33); if ((t * 2) % 1 < 0.2) P(g, '#ffffff', cx - 1, 32); }
      else { P(g, '#f0c060', cx + 4, 34, 3, 1); P(g, sk, cx + 2, 35); }
      P(g, sk, cx - 6, 36);
    },
    stool(g, T, cx, sy) {
      if (T.stool === 'drum') {
        P(g, T.woodD, cx - 4, sy, 8, 6); P(g, T.wood, cx - 4, sy, 8, 2); P(g, T.woodH, cx - 3, sy, 6, 1);
        P(g, T.trim || T.woodH, cx - 4, sy + 3, 8, 1); P(g, sh(T.woodD, -0.2), cx - 4, sy + 5, 8, 1);
        return;
      }
      P(g, T.wood, cx - 4, sy, 8, 2); P(g, T.woodH, cx - 4, sy, 8, 1); P(g, T.woodD, cx - 4, sy + 2, 8, 1);
      P(g, T.woodD, cx - 3, sy + 3, 1, 3); P(g, T.woodD, cx + 2, sy + 3, 1, T.crude ? 2 : 3);
    },
    // —— 坐在凳子上 ——
    sitStool(g, T, p, cx, sy, t) {
      const s = sprOf(p.look); if (!s) return;
      const d = p.d || p.act;
      const yk = (t % 5.5) / 5.5, yawning = d === 'yawn' && yk > 0.55 && yk < 0.8;
      const b = d === 'door' ? 0 : yawning ? -1 : bobOf(t, cx), y0 = sy - 15 + b, sk = skinOf(p.look);
      g.drawImage(s, 0, 0, 12, 16, cx - 6, y0, 12, 16);
      if (d !== 'soak') g.drawImage(s, 0, 16, 12, 2, cx - 6, sy + 3, 12, 2);
      if (d === 'door') {   // 坐得直直的，眼睛盯著門口，偶爾眨一下
        if ((t + cx * 0.1) % 3.7 < 0.15) shut(g, p.look, cx - 6, y0);
        P(g, sk, cx - 4, sy - 1); P(g, sk, cx + 3, sy - 1);
      } else if (d === 'yawn') {   // 一陣一陣地打呵欠：仰頭、閉眼、張大嘴，手遮一下
        const sl = p.look.clothS || sh(p.look.cloth || '#6a6a6a', -0.25);
        if (yawning) { shut(g, p.look, cx - 6, y0); P(g, '#5a2a2a', cx - 1, y0 + 9, 2, 1); P(g, sl, cx + 3, y0 + 10, 1, 2); P(g, sk, cx + 2, y0 + 9); }
        else P(g, sk, cx - 1, sy - 2, 2, 1);
      } else if (d === 'feel') {   // 手按在胸口，隔一陣子輕輕拍兩下
        const pat = (t % 2.6) < 0.6 && Math.floor(t * 6) % 2;
        P(g, sk, cx - 1, y0 + 11 + (pat ? 1 : 0), 2, 1); P(g, sk, cx - 4, sy - 1);
      } else if (d === 'cleaver') {   // 擦一把方頭菜刀
        const by = sy - 5;
        P(g, '#c8d0d8', cx - 9, by - 2, 6, 3); P(g, '#8a929a', cx - 9, by - 2, 6, 1); P(g, '#6a3a1a', cx - 3, by - 1, 4, 1);
        P(g, '#ffffff', cx - 9 + (Math.floor(t * 6) % 6), by);
        P(g, '#e8e0d0', cx - 8 + Math.round((Math.sin(t * 3) + 1) * 2), by - 3, 2, 1);
        P(g, sk, cx + 1, by - 1);
      } else if (d === 'sword') {
        const by = sy - 4;
        P(g, '#c8d0d8', cx - 8, by, 12, 1); P(g, '#eef2f6', cx - 8, by - 1, 1, 1);
        P(g, '#c8a040', cx + 4, by - 1, 1, 3); P(g, '#6a3a1a', cx + 5, by, 3, 1);
        P(g, '#ffffff', cx - 8 + (Math.floor(t * 8) % 12), by);
        P(g, '#e8e0d0', cx - 6 + Math.round((Math.sin(t * 3) + 1) * 3), by - 1, 2, 1);
        P(g, sk, cx + 5, by - 1);
      } else if (D.STOOL161[d]) {   // v161：抽旱菸、吹笛子、哼小曲、搖扇子、擦護心鏡
        D.STOOL161[d](g, T, p, cx, sy, y0, sk, t);
      } else if (d === 'soak') {
        P(g, '#7a5030', cx - 5, sy + 1, 10, 5); P(g, '#5a3a20', cx - 5, sy + 5, 10, 1); P(g, '#4a4a4a', cx - 5, sy + 3, 10, 1);
        P(g, '#7ab0d8', cx - 4, sy + 1, 8, 1);
        steam(g, cx - 2, sy + 1, t); steam(g, cx + 2, sy + 1, t + 0.4);
        P(g, sk, cx - 4, sy - 2); P(g, sk, cx + 3, sy - 2);
      } else {   // 端著茶杯
        const k = (t * 0.22 + (cx % 7) * 0.13) % 1, lift = k > 0.6 && k < 0.84, sl = p.look.clothS || sh(p.look.cloth || '#6a6a6a', -0.25);
        if (lift) { P(g, sl, cx + 3, y0 + 12, 1, 2); D.cup(g, T, cx + 1, y0 + 10); P(g, sk, cx + 2, y0 + 12); }
        else { D.cup(g, T, cx + 3, sy - 3); P(g, sk, cx + 2, sy - 2); }
      }
    },
    // —— 盤腿打坐 ——
    meditate(g, p, t) {
      const s = sprOf(p.look); if (!s) return;
      const cx = 64, sk = skinOf(p.look), pants = p.look.pants || '#3a2a20';
      P(g, '#7a5a30', cx - 7, 55, 14, 3); P(g, '#9a7440', cx - 6, 54, 12, 2);
      const a = 0.18 + 0.12 * Math.sin(t * 2), col = p.aura || '#a8d8ff';
      g.globalAlpha = a;
      for (let i = 0; i < 28; i++) { const an = i / 28 * Math.PI * 2; P(g, col, Math.round(cx + Math.cos(an) * 10), Math.round(46 + Math.sin(an) * 9)); }
      g.globalAlpha = 1;
      const y0 = 40;
      g.drawImage(s, 0, 0, 12, 14, cx - 6, y0, 12, 14);
      shut(g, p.look, cx - 6, y0);
      P(g, pants, cx - 6, 53, 12, 2); P(g, sh(pants, -0.25), cx - 6, 55, 12, 1);
      P(g, '#2a1a14', cx - 6, 54); P(g, '#2a1a14', cx + 5, 54);
      P(g, sk, cx - 1, y0 + 11, 2, 1);
    },
    // —— v135：坐在床沿（嘆氣、拍鞋上的泥、揉腿） ——
    edge(g, T, p, t) {
      const s = sprOf(p.look); if (!s) return;
      const d = p.d, cx = 22, sy = 44, y0 = sy - 15, sk = skinOf(p.look);
      const k = (t % 4.5) / 4.5, hy = d === 'sigh' && k > 0.42 && k < 0.85 ? 1 : 0;
      g.drawImage(s, 0, 10, 12, 6, cx - 6, y0 + 10, 12, 6);
      g.drawImage(s, 0, 16, 12, 2, cx - 6, sy + 3, 12, 2);   // 腳垂在床沿
      g.drawImage(s, 0, 0, 12, 10, cx - 6, y0 + hy, 12, 10);
      if (d === 'sigh') {   // 低下頭，呼出一口長氣
        if (hy) shut(g, p.look, cx - 6, y0 + hy);
        if (k > 0.5 && k < 0.85) {
          const q = (k - 0.5) / 0.35;
          g.globalAlpha = 0.7 * (1 - q); P(g, '#e8ecf4', cx - 2 - Math.round(q * 4), y0 + 9 + hy - Math.round(q * 2), 2, 1); g.globalAlpha = 1;
        }
        P(g, sk, cx - 3, sy - 1); P(g, sk, cx + 2, sy - 1);
      } else if (d === 'mud') {   // 一手拿著鞋，一手拍，泥巴往下掉
        const tap = Math.floor(t * 3) % 2, sx = cx + 4, syy = sy - 4 - tap;
        P(g, T.shoe, sx, syy, 3, 2); P(g, sh(T.shoe, 0.25), sx, syy, 3, 1);
        P(g, sk, sx + 3, syy + 1); P(g, sk, cx - 1, sy - 3 + tap);
        for (let i = 0; i < 3; i++) { const q = (t * 1.6 + i / 3) % 1; g.globalAlpha = 1 - q; P(g, '#9a7a50', sx + i, syy + 2 + Math.round(q * 8)); }
        g.globalAlpha = 1;
      } else {   // rub：兩手在大腿上來回揉
        const a = Math.round(Math.sin(t * 5) * 1.5);
        P(g, sk, cx - 4 + a, sy, 2, 1); P(g, sk, cx + 1 - a, sy, 2, 1);
      }
    },
    // —— v135：站在窗邊往外看（背影），偶爾換一隻腳站 ——
    atWindow(g, p, t) {
      const s = backOf(p.look); if (!s) return;
      const cx = 48, fy = 28, k = (t % 7) / 7, dx = k > 0.6 && k < 0.85 ? 1 : 0;
      if (!p.look.noshade) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(cx - 4, fy - 1, 8, 2); }
      g.drawImage(s, cx - 6 + dx, fy - 18);
    },
    // —— v135：站在床和桌子中間（伸懶腰、練拋球） ——
    stand(g, T, p, t) {
      const d = p.d, cx = 40, fy = 41, sk = skinOf(p.look), s = sprOf(p.look);
      if (!s) return;
      if (!p.look.noshade) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(cx - 4, fy - 1, 8, 2); }
      if (d === 'boxing') { D.boxing(g, p, s, cx, fy, sk, t); return; }   // v161
      if (d === 'juggle') {
        g.drawImage(s, cx - 6, fy - 18);
        const hy = fy - 6, lx = cx - 5, rx = cx + 4, cols = ['#e04848', '#f0c040', '#4a8ad8'];
        for (let i = 0; i < 3; i++) {
          const u = (t * 0.9 + i / 3) % 1;
          let x, y;
          if (u < 0.5) { const v = u / 0.5; x = lx + (rx - lx) * v; y = hy - 2 - Math.sin(v * Math.PI) * 13; }
          else { const v = (u - 0.5) / 0.5; x = rx - (rx - lx) * v; y = hy - 1 - Math.sin(v * Math.PI) * 2; }
          P(g, cols[i], Math.round(x), Math.round(y), 2, 2);
        }
        const a = Math.floor(t * 3.6) % 2; P(g, sk, cx - 4, hy - a); P(g, sk, cx + 3, hy - 1 + a);
        return;
      }
      // stretch：平滑抬手伸懶腰（維持Ｑ版自然短臂比例，不拉長過頭）、踮腳打哈欠，再緩緩放下
      const k = (t % 5) / 5;
      if (k < 0.36 || k > 0.88) { g.drawImage(s, cx - 6, fy - 18); return; }
      const ease = u => u * u * (3 - 2 * u);
      const u = k < 0.48 ? ease((k - 0.36) / 0.12) : k < 0.74 ? 1 : 1 - ease((k - 0.74) / 0.14);
      let s2 = s;
      try { if (typeof Life32 !== 'undefined' && Life32.spr) s2 = Life32.spr(p.look, 'LR') || s; } catch (e) { s2 = s; }
      const liftY = u > 0.65 ? 1 : 0, top = fy - 18 - liftY;
      const cl = p.look.cloth || '#6a6a6a', sl = p.look.clothS || sh(cl, -0.25), ol = sh(sl, -0.45), cf = p.look.accent || sh(cl, 0.24);
      g.drawImage(s2, cx - 6, top);
      // 從肩膀 (cx-4, top+11) 與 (cx+3, top+11) 平滑抬到耳旁 (cx-6, top+8) 與 (cx+5, top+8)，臂長 ≤ 3.6 格
      const R = Math.round, shY = top + 11;
      const dx = R(u * 2), dy = R(u * 3);
      const drawArm = (sx, ex, ey) => {
        const steps = Math.max(1, Math.abs(ex - sx), Math.abs(ey - shY));
        for (let i = 0; i < steps; i++) {
          const ax = R(sx + (ex - sx) * i / steps), ay = R(shY + (ey - shY) * i / steps);
          P(g, ol, ax, ay + 1);
          P(g, i === steps - 1 && steps >= 2 ? cf : cl, ax, ay);
        }
        P(g, ol, ex, ey + 1); P(g, sk, ex, ey);
      };
      drawArm(cx - 4, cx - 4 - dx, shY + (u < 0.2 ? 1 : -dy));
      drawArm(cx + 3, cx + 3 + dx, shY + (u < 0.2 ? 1 : -dy));
      if (u > 0.5) {
        shut(g, p.look, cx - 6, top);
        P(g, '#5a2a2a', cx - 1, top + 9, 2, u > 0.85 ? 2 : 1);
      }
    },
    // —— v161：一條手臂（肩膀到拳頭，畫法跟伸懶腰一樣） ——
    arm161(g, look, sx, sy, ex, ey) {
      const R = Math.round, sk = skinOf(look), cl = look.cloth || '#6a6a6a', sl = look.clothS || sh(cl, -0.25), ol = sh(sl, -0.45), cf = look.accent || sh(cl, 0.24);
      const steps = Math.max(1, Math.abs(ex - sx), Math.abs(ey - sy));
      for (let i = 0; i < steps; i++) { const ax = R(sx + (ex - sx) * i / steps), ay = R(sy + (ey - sy) * i / steps); P(g, ol, ax, ay + 1); P(g, i === steps - 1 && steps >= 2 ? cf : cl, ax, ay); }
      P(g, ol, ex, ey + 1); P(g, sk, ex, ey);
    },
    // —— v161：打拳：紮馬步，左右輪流出拳，打完一輪收勢抱拳 ——
    boxing(g, p, s, cx, fy, sk, t) {
      const k = ((t % 6) + 6) % 6;
      if (k > 5) { g.drawImage(s, cx - 6, fy - 18); P(g, sk, cx - 1, fy - 7, 2, 1); P(g, sh(sk, -0.2), cx - 1, fy - 6, 2, 1); return; }   // 收勢抱拳
      let s2 = s;
      try { if (typeof Life32 !== 'undefined' && Life32.spr) s2 = Life32.spr(p.look, 'LR') || s; } catch (e) { Dbg.err(e, 'v161boxing'); s2 = s; }
      const top = fy - 17, shY = top + 11, side = Math.floor(k / 0.5) % 2, q = (k % 0.5) / 0.5, out = q < 0.45;
      g.drawImage(s2, cx - 6, top);
      D.arm161(g, p.look, cx - 4, shY, side === 0 && out ? cx - 9 : cx - 3, side === 0 && out ? shY - 1 : shY - 2);
      D.arm161(g, p.look, cx + 3, shY, side === 1 && out ? cx + 8 : cx + 2, side === 1 && out ? shY - 1 : shY - 2);
      if (out && q > 0.1) { g.globalAlpha = 0.5; P(g, '#ffffff', side ? cx + 10 : cx - 11, shY - 1, 1, 1); P(g, '#ffffff', side ? cx + 11 : cx - 12, shY - 2, 1, 1); g.globalAlpha = 1; }
    },
    // —— v161：坐在凳子上的新動作（cx、sy 是凳子的位置，y0 是頭頂） ——
    STOOL161: {
      pipe(g, T, p, cx, sy, y0, sk, t) {   // 抽旱菸：吸一口菸斗頭亮一下，吐出一圈煙往上飄
        const k = (t % 4) / 4;
        P(g, '#6a4a2a', cx, y0 + 9); P(g, '#6a4a2a', cx + 1, y0 + 10); P(g, '#6a4a2a', cx + 2, y0 + 10); P(g, '#6a4a2a', cx + 3, y0 + 11); P(g, '#6a4a2a', cx + 4, y0 + 11);
        P(g, '#4a3a2a', cx + 5, y0 + 10, 2, 2); P(g, k > 0.15 && k < 0.4 ? '#ff7a30' : '#a04020', cx + 5, y0 + 10);
        P(g, sk, cx + 4, y0 + 12); P(g, sk, cx - 4, sy - 1);
        if (k > 0.4) {
          const q = (k - 0.4) / 0.6, r = 1 + Math.round(q * 2), x = cx - 2 - Math.round(q * 2), y = y0 + 7 - Math.round(q * 10);
          g.globalAlpha = 0.7 * (1 - q); g.strokeStyle = '#e8ecf0'; g.lineWidth = 1; g.strokeRect(x - r + 0.5, y - r + 0.5, r * 2, r * 2); g.globalAlpha = 1;
        }
        g.globalAlpha = 0.5; P(g, '#d8dce0', cx + 6 + Math.round(Math.sin(t * 2)), y0 + 8 - Math.floor((t * 3) % 4)); g.globalAlpha = 1;
      },
      flute(g, T, p, cx, sy, y0, sk, t) {   // 吹笛子：閉著眼，手指一按一放，音符從笛尾飄出去
        P(g, '#a07840', cx - 1, y0 + 9, 9, 1); P(g, '#7a5a30', cx + 7, y0 + 9);
        const f = Math.floor(t * 3);
        [cx + 2, cx + 4, cx + 6].forEach((x, i) => P(g, (f >> i) & 1 ? sk : '#4a3020', x, y0 + 9));
        P(g, sk, cx + 1, y0 + 10); P(g, sk, cx + 5, y0 + 10);
        if ((t % 7) > 2) shut(g, p.look, cx - 6, y0);
        for (let i = 0; i < 2; i++) { const q = (t * 0.4 + i * 0.5) % 1; g.globalAlpha = 1 - q; const x = cx + 9 + Math.round(q * 5), y = y0 + 7 - Math.round(q * 9); P(g, '#ffe890', x, y, 1, 3); P(g, '#ffe890', x - 1, y + 2, 2, 1); }
        g.globalAlpha = 1;
      },
      hum(g, T, p, cx, sy, y0, sk, t) {   // 哼小曲：腳尖一下一下打拍子，頭上飄音符
        const tap = Math.floor(t * 2.4) % 2;
        P(g, T.shoe || '#3a2a20', cx + 1, sy + 4 - tap, 3, 1);
        P(g, sk, cx - 4, sy - 1); P(g, sk, cx + 3, sy - 1 - tap);
        if (Math.floor(t * 2.4) % 4 < 2) P(g, sh(sk, -0.5), cx - 1, y0 + 9, 2, 1);
        const q = (t * 0.35) % 1; g.globalAlpha = 1 - q;
        const x = cx + 4 + Math.round(q * 6 + Math.sin(t * 3)), y = y0 - 1 - Math.round(q * 6);
        P(g, '#ffe890', x, y, 1, 3); P(g, '#ffe890', x - 1, y + 2, 2, 1); P(g, '#ffe890', x + 1, y, 1, 1);
        g.globalAlpha = 1;
      },
      fan(g, T, p, cx, sy, y0, sk, t) {   // 搖扇子：扇面左右搖，隔一陣子收起來敲一下手心
        const k = (t % 8) / 8;
        if (k > 0.82) {
          const tap = Math.floor(t * 4) % 2;
          P(g, '#a08050', cx - 5, y0 + 9 + tap, 1, 4); P(g, sk, cx - 5, y0 + 13 + tap); P(g, sk, cx - 1, sy - 1);
          return;
        }
        const dx = Math.round(Math.sin(t * 3)), fx = cx - 8 + dx, fy = y0 + 8;
        P(g, '#f0e8d0', fx, fy, 6, 1); P(g, '#e8dcc0', fx + 1, fy + 1, 4, 1); P(g, '#d8c8a0', fx + 2, fy + 2, 2, 1);
        P(g, '#a08050', fx + 1, fy, 1, 1); P(g, '#a08050', fx + 4, fy, 1, 1); P(g, '#5a7a9a', fx + 2, fy, 2, 1);
        P(g, '#a08050', fx + 2, fy + 3, 2, 1); P(g, sk, fx + 3, fy + 4);
        P(g, sk, cx + 3, sy - 1);
        if (dx > 0) { g.globalAlpha = 0.45; P(g, '#ffffff', fx + 7, fy + 1, 2, 1); g.globalAlpha = 1; }
      },
      armor(g, T, p, cx, sy, y0, sk, t) {   // 擦護心鏡：布在鏡面上打圈，亮光從邊上滑過去
        const ox = cx - 1, oy = sy - 3;
        P(g, '#8a929a', ox - 2, oy - 3, 5, 7); P(g, '#8a929a', ox - 3, oy - 2, 7, 5);
        P(g, '#c8d0d8', ox - 2, oy - 2, 5, 5); P(g, '#e8eef4', ox - 1, oy - 1, 2, 2); P(g, '#a8b0b8', ox, oy, 1, 1);
        const sp = Math.floor(t * 2.5) % 8; if (sp < 5) P(g, '#ffffff', ox - 2 + sp, oy - 2 + Math.floor(sp / 2));
        const a = t * 3.2, rx = ox + Math.round(Math.cos(a) * 1.5), ry = oy + Math.round(Math.sin(a) * 1.5);
        P(g, '#e8e0d0', rx - 1, ry - 1, 2, 2); P(g, sk, rx + 1, ry);
        P(g, sk, ox - 4, oy + 1);
      },
    },
    // —— v135：在房裡走來走去：從床邊走到屏風前，停一下，再走回來 ——
    walker(g, p, t) {
      const S = setOf(p.look); if (!S) return;
      const Pd = 14, k = ((t % Pd) + Pd) % Pd, x0 = 36, x1 = 84;
      let x, moving = true, dir = 1;
      if (k < 5) x = x0 + (x1 - x0) * k / 5;
      else if (k < 7) { x = x1; moving = false; }
      else if (k < 12) { x = x1 - (x1 - x0) * (k - 7) / 5; dir = -1; }
      else { x = x0; moving = false; dir = -1; }
      const cx = Math.round(x), fy = 63;
      const fr = moving ? [S.walk || S.idle, S.idle, S.walk2 || S.walk || S.idle, S.idle][Math.floor(t * 6) % 4] : S.idle;
      if (!p.look.noshade) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(cx - 4, fy - 1, 8, 2); }
      g.save();
      try {
        if (dir < 0) { g.translate(cx * 2, 0); g.scale(-1, 1); }
        g.drawImage(fr, cx - 6, fy - 18);
      } finally { g.restore(); }
      if (!moving && (k % 7) > 5.6 && (k % 7) < 6.4) shut(g, p.look, cx - 6, fy - 18);   // 停下來閉一下眼
    },
    // —— 打地鋪（第三個人） ——
    mat(g, T, p, t) {
      P(g, T.straw ? T.sheet : T.sheetL, 58, 50, 18, 13); P(g, sh(T.straw ? T.sheet : T.sheetL, -0.2), 58, 62, 18, 1);
      P(g, T.pillow, 62, 51, 10, 3);
      const s = sprOf(p.look, true);
      if (s) { g.drawImage(s, 0, 0, 12, 10, 61, 48, 12, 10); shut(g, p.look, 61, 48); }
      P(g, T.quiltD, 59, 57, 16, 6); P(g, T.quilt, 59, 57, 16, 5); P(g, T.sheet, 59, 57, 16, 1);
    },
    frontDeco(g, T, t) {
      const d = T.deco;
      if (d.includes('bucket')) {
        P(g, '#4a4a4a', 6, 51, 1, 2); P(g, '#4a4a4a', 12, 51, 1, 2); P(g, '#4a4a4a', 7, 50, 5, 1);
        P(g, '#5a3a22', 6, 53, 7, 1); P(g, '#7a5636', 6, 54, 7, 6); P(g, '#6a90b0', 7, 54, 5, 1);
        P(g, '#4a4a4a', 6, 55, 7, 1); P(g, '#4a4a4a', 6, 58, 7, 1);
      }
      if (d.includes('plant')) {
        P(g, '#4a8a40', 92, 47, 2, 6); P(g, '#5aa04a', 94, 45, 2, 8); P(g, '#4a8a40', 96, 48, 2, 5); P(g, '#6ab858', 93, 49); P(g, '#6ab858', 97, 50);
        P(g, '#b86a48', 90, 53, 9, 1); P(g, '#a0583a', 91, 54, 7, 5); P(g, '#7a4028', 91, 58, 7, 1);
      }
      if (T.screen) {
        const F = T.woodD, pc = T.screen === 'peony' ? '#a02828' : '#efe4c8';
        for (let i = 0; i < 3; i++) { const px = 87 + i * 5; P(g, F, px, 37, 6, 25); P(g, pc, px + 1, 38, 4, 22); if (T.gold || T.goldEdge) P(g, T.trim, px, 37, 6, 1); }
        P(g, F, 88, 62, 2, 2); P(g, F, 99, 62, 2, 2);
        if (T.screen === 'hill') { P(g, '#7a9a8a', 88, 52, 4, 8); P(g, '#5a7a6a', 90, 48, 4, 12); P(g, '#7a9a8a', 95, 50, 5, 10); P(g, '#4a6a5a', 97, 46, 3, 14); P(g, '#d04030', 99, 41); P(g, '#9ab8c8', 88, 59, 13, 1); }
        else if (T.screen === 'peony') { P(g, '#f0c850', 89, 44, 2, 2); P(g, '#f0c850', 94, 50, 2, 2); P(g, '#f0c850', 99, 42, 2, 2); P(g, '#e8a0b0', 90, 45); P(g, '#e8a0b0', 95, 51); P(g, '#4a8a4a', 88, 55, 13, 1); }
        else if (T.screen === 'crane') {
          const fl = Math.floor(t * 1.2) % 2;
          P(g, '#ffffff', 92, 46, 4, 3); P(g, '#202020', 95 - fl, 47, 1, 1); P(g, '#202020', 96, 43, 1, 3); P(g, '#ffffff', 96, 42); P(g, '#e02020', 96, 41);
          P(g, '#202020', 93, 49, 1, 4); P(g, '#202020', 94, 49, 1, 4); P(g, '#8070c0', 88, 56, 13, 1); P(g, '#8070c0', 90, 54, 5, 1);
        }
      }
      if (d.includes('vase')) {
        P(g, '#5a3a20', 8, 46, 1, 5); P(g, '#f0a0b0', 7, 46); P(g, '#f0a0b0', 9, 47); P(g, '#f0a0b0', 8, 45);
        P(g, '#5ab898', 6, 51, 5, 1); P(g, '#3a9a7a', 7, 52, 3, 2); P(g, '#3a9a7a', 6, 54, 5, 7); P(g, '#7ad8b8', 7, 55, 1, 4); P(g, '#2a6a5a', 6, 61, 5, 1);
      }
      if (d.includes('incense')) {
        P(g, '#c8a050', 8, 54); P(g, '#a8844a', 6, 55, 5, 2); P(g, '#8a6a3a', 5, 57, 7, 4); P(g, '#c8a050', 5, 58, 7, 1);
        P(g, '#6a4a2a', 5, 61, 1, 2); P(g, '#6a4a2a', 11, 61, 1, 2); P(g, '#6a4a2a', 8, 61, 1, 2);
        for (let i = 0; i < 6; i++) { const p = (t * 0.35 + i / 6) % 1; g.globalAlpha = (1 - p) * 0.6; P(g, '#d8d0f0', 8 + Math.round(Math.sin(p * 6 + t) * 2), 53 - Math.round(p * 18)); }
        g.globalAlpha = 1;
      }
    },
    // —— 燈：hang＝燈身（點燈前）、flame＝燈火（畫在暗色上面才亮） ——
    lamp(g, T, t, lit, part) {
      const L = T.lamp;
      if (L === 'oil') {
        if (part === 'flame' && lit) { const f = Math.floor(t * 6) % 3 === 0 ? 1 : 0; P(g, '#ffb030', 52, 30 + f, 1, 2 - f); P(g, '#fff0a0', 52, 31); }
        return;
      }
      if (L === 'orb') {
        const dy = Math.round(Math.sin(t * 1.6) * 1.5);
        if (part === 'flame') { g.globalAlpha = lit ? 1 : 0.55; P(g, '#fff6d0', 79, 4 + dy, 3, 3); P(g, '#ffffff', 80, 5 + dy); g.globalAlpha = 1; }
        return;
      }
      if (part === 'hang') {
        if (L === 'palace') {
          P(g, '#3a2a20', 80, 0, 1, 2);
          P(g, '#c02020', 77, 2, 7, 7); P(g, '#f0c850', 77, 2, 7, 1); P(g, '#f0c850', 77, 8, 7, 1); P(g, '#f0c850', 77, 2, 1, 7); P(g, '#f0c850', 83, 2, 1, 7);
          P(g, '#f0c850', 78, 9, 1, 3); P(g, '#f0c850', 82, 9, 1, 3);
        } else {
          const c = T.lanternC || '#f0e2c0';
          P(g, '#3a2a20', 80, 0, 1, 2);
          P(g, c, 78, 2, 5, 6); P(g, c, 77, 3, 7, 4); P(g, sh(c, -0.2), 77, 5, 7, 1);
          P(g, '#3a2a20', 78, 2, 5, 1); P(g, '#3a2a20', 78, 7, 5, 1); P(g, T.trim || '#d84030', 80, 8, 1, 2);
        }
      } else if (part === 'flame' && lit) {
        if (L === 'palace') { P(g, '#ffd870', 78, 3, 5, 5); P(g, '#fff4c0', 79, 4, 3, 3); P(g, '#f0c850', 77, 2, 7, 1); P(g, '#f0c850', 77, 8, 7, 1); }
        else { P(g, sh(T.lanternC || '#f0e2c0', 0.35), 78, 3, 5, 4); P(g, '#fff4c8', 79, 4, 3, 2); }
      }
    },
    glow(g, T, t) {
      const [lx, ly] = T.lamp === 'oil' ? [52, 31] : [80, 5];
      const f = 1 + Math.sin(t * 7) * 0.03;
      g.save(); g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(lx, ly, 1, lx, ly, 46 * f);
      gr.addColorStop(0, T.lamp === 'orb' ? 'rgba(230,220,255,0.34)' : 'rgba(255,190,100,0.34)');
      gr.addColorStop(1, 'rgba(255,190,100,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 104, 66);
      g.restore();
    },
    zz(g, x, y, t) {
      const p = (t * 0.45) % 1, c = '#e8ecff';
      g.globalAlpha = Math.max(0, 1 - p * 1.1);
      const a = Math.round(x + 4 + p * 4), b = Math.round(y - p * 8);
      P(g, c, a, b, 4, 1); P(g, c, a + 2, b + 1); P(g, c, a + 1, b + 2); P(g, c, a, b + 3, 4, 1);
      g.globalAlpha = 1;
    },
    dream(g, x, t) {   // v135：說夢話的泡泡，裡面一碗冒著熱氣的飯（x：睡的人的頭）
      const k = '#2a1a14', bx = x + 2, by = 4;
      P(g, '#ffffff', x + 1, 16, 1, 1); P(g, '#ffffff', x + 2, 14, 2, 1);
      P(g, k, bx, by, 11, 8); P(g, '#ffffff', bx + 1, by + 1, 9, 6);
      P(g, '#e8e0d0', bx + 3, by + 4, 5, 2); P(g, '#c8a070', bx + 4, by + 6, 3, 1); P(g, '#f8f4e8', bx + 3, by + 3, 5, 1);
      if (Math.floor(t * 3) % 2) P(g, '#b8b8c0', bx + 5, by + 1, 1, 2); else P(g, '#b8b8c0', bx + 4, by + 1, 1, 2);
    },
    bubble(g, x, y, t) {   // x,y：泡泡尾巴的尖端
      const k = '#2a1a14';
      P(g, k, x - 4, y - 8, 10, 7); P(g, '#ffffff', x - 3, y - 7, 8, 5); P(g, k, x, y - 1, 1, 1); P(g, '#ffffff', x, y - 2);
      const n = Math.floor(t * 3) % 4;
      for (let i = 0; i < 3; i++) if (i < n) P(g, k, x - 2 + i * 2, y - 5);
    },
    motes(g, t) {
      for (let i = 0; i < 7; i++) {
        const x = Math.round((i * 17 + t * 3) % 100) + 2, y = 8 + Math.round((i * 23 + t * 2) % 50);
        g.globalAlpha = 0.35 + 0.35 * Math.sin(t * 3 + i);
        P(g, i % 2 ? '#fff4c0' : '#d8ccff', x, y);
      }
      g.globalAlpha = 1;
    },
  };
  D.backOf = backOf;   // v231：研發的動畫（ui-07 的 Cook228）也用這個背影
  return D;
})();

// —— 按住、滑過、放開 ——
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const R = Room64;
  const sel = '#rooms-strip .rm[data-ri]';
  const cellAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest ? el.closest(sel) : null; };
  let press = null;
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const c = e.target.closest && e.target.closest(sel);
    if (!c || R.mode === 'talk') return;   // v147：交談時小窗固定在那一間
    const ri = +c.dataset.ri;
    if (press) clearTimeout(press.t);
    press = { x: e.clientX, y: e.clientY, id: e.pointerId, t: setTimeout(() => { press = null; R.show(ri, 'touch'); }, 260) };
  }, true);
  document.addEventListener('pointermove', (e) => {
    if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) { clearTimeout(press.t); press = null; }
    if (R.mode === 'touch') { const c = cellAt(e.clientX, e.clientY); if (c && +c.dataset.ri !== R.ri) R.show(+c.dataset.ri, 'touch'); }
  }, true);
  const end = () => { if (press) { clearTimeout(press.t); press = null; } if (R.mode === 'touch') R.hide(); };
  document.addEventListener('pointerup', end, true);
  document.addEventListener('pointercancel', end, true);
  document.addEventListener('touchmove', (e) => { if (R.mode === 'touch') e.preventDefault(); }, { passive: false, capture: true });
  document.addEventListener('mouseover', (e) => {
    if (matchMedia('(pointer: coarse)').matches || R.mode === 'talk') return;   // v147：交談時小窗固定在那一間
    const c = e.target.closest && e.target.closest(sel);
    clearTimeout(R.hoverT);
    if (!c) { if (R.mode === 'hover') R.hide(); return; }
    const ri = +c.dataset.ri;
    if (R.mode === 'hover') { if (ri !== R.ri) R.show(ri, 'hover'); return; }
    R.hoverT = setTimeout(() => R.show(ri, 'hover'), 120);
  }, true);
  document.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('#rooms-strip .rm')) e.preventDefault(); }, true);

  // 遊戲裡的字不能被選取（輸入框除外）
  const typing = (n) => { const el = n && n.nodeType === 3 ? n.parentElement : n; return !!(el && el.closest && el.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')); };
  document.addEventListener('selectstart', (e) => { if (!typing(e.target)) e.preventDefault(); }, true);
}

;
// ===== [v65barter.js] 夜行貨郎以物換物 =====
// ============================================================
//  v65：夜行貨郎（以物換物）
//  ・每一輪第 8 天起，有些晚上會有貨郎路過客棧；最多隔 8 天一定來一次
//  ・他不收銀兩，只拿東西換東西：用不著的藥、沒人用的兵器飾品防具，
//    換他擔子裡平常買不到的東西（每次四樣，換掉就沒了）
//  ・你給的東西算七成的價錢，他的東西照原價；夠了就能換，給多了不找錢
//  ・夜晚畫面「來訪的人」多一張貨郎的卡片
//  ・v75：另一擔貨寄在山腳下，出錢雇腳夫挑上來就能整擔換掉；錢直接給腳夫
//  ・v107：一晚最多換五擔，價錢照次數 300／600／1200／2500／5000 文（存在 G.barter65.rn = { day, n }）；貨郎的話縮短
//  ・2026-12-17：每次來先挑上一次沒帶過的藥和裝備；擔子裡多五種低階藥（解毒散、大力散、護身散、清心丹、醒神丹）
//  ・v189（2026-12-22）：每一擔偶爾多一個替劫木偶（`Doll189.barterPick`，見 battle-11 的 [v189doll]）
//  ・v170（2026-12-21）：每一擔偶爾多一個奇袋鈴（`Summon170.barterPick`，值 2500 文，見 battle-11 的 [v170summon]）
// ============================================================
const BARTER65 = {
  from: 8, p: 0.22, gap: 8,
  rate: 0.7,                                           // 你的東西折幾成
  potTier: { 1: 80, 2: 250, 3: 700, 4: 2000, 5: 5000 }, // 沒有售價的藥照階級算
  gearTier: { 1: 120, 2: 650, 3: 4500, 4: 15000, 5: 40000 },
  // 擔子裡的藥：[藥, 最早第幾輪, 一次幾個, 最晚第幾輪（沒寫就不限）]
  pots: [
    ['jiedu', 1, 2, 1], ['dali', 1, 2, 1], ['hushen', 1, 2, 1], ['qingxin', 1, 2, 1], ['xingshen', 1, 2, 1],   // 2026-12-17：一周目前段只有三種藥可放，每次來都一樣，補五種低階的（第四個數字：只到第幾輪）
    ['zhuanggu', 1, 2], ['peiyuan', 1, 1], ['wudao', 1, 2], ['shenxing', 1, 2],
    ['longhu', 1, 2], ['jingang', 1, 2], ['lieyang', 1, 1], ['xuangui', 1, 1], ['baicao', 1, 1],
    ['elixir', 2, 1], ['qielixir', 2, 1], ['xisui', 2, 1], ['tiangang', 2, 1], ['jinshen', 2, 1],
    ['taiyi', 3, 1],
  ],
  refresh: [300, 600, 1200, 2500, 5000],   // v107：同一晚第幾次雇腳夫換一擔貨的錢（最多五次）
  autoKeep: 3,                                         // 「幫我挑」先只拿每種藥超過 3 個的部分
  // 「幫我挑」不會拿的東西
  keep: ['elixir', 'qielixir', 'revive', 'wudao', 'zhuanggu', 'peiyuan', 'xisui', 'taiyi', 'tiangang', 'jinshen'],
  look: { skin: '#d8a880', hair: '#3a3028', style: ['headband', 'beard'], cloth: '#6a6048', clothS: '#4a4230', accent: '#c89040', pants: '#3a3020' },
};

const Barter65 = {
  sel: null,     // { i: 第幾樣貨, pick: { 物品鍵: 數量 } }
  goods: [],     // 這次能拿來換的東西
  cyc() { return (typeof G !== 'undefined' && G && G.cycle) || 1; },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  st() { G.barter65 = G.barter65 || { day: 0, last: 0, stock: [] }; return G.barter65; },
  // 今晚有沒有來（同一晚算一次，存在存檔裡）
  tonight() {
    if (typeof G === 'undefined' || !G || !G.day || G.day < BARTER65.from) return false;
    const S = Barter65.st(), key = Barter65.cyc() * 1000 + G.day;
    if (S.chk === key) return S.day === key;
    S.chk = key;
    if (S.last > key || Math.floor(S.last / 1000) !== Barter65.cyc()) S.last = Barter65.cyc() * 1000 + BARTER65.from - BARTER65.gap;
    const r = Barter65.rng(key * 2654435761)();
    // 2026-12-17 使用者要求：每次來都換一批貨，先挑上一次沒帶過的
    if (r < BARTER65.p || key - S.last >= BARTER65.gap) { const prev = (S.stock || []).map(o => o.k + ':' + o.id); S.day = key; S.last = key; S.stock = Barter65.roll(key, 0, prev); return true; }
    return false;
  },
  // 進貨：三樣藥、一件裝備
  roll(key, salt, avoid) {
    const R = Barter65.rng(key * 40503 + 7 + (salt || 0) * 977), c = Barter65.cyc(), early = c === 1 && G.day < 40;
    const no = new Set(avoid || []);
    const maxT = c >= 3 ? 5 : c === 2 ? 4 : early ? 2 : 3;
    const pots = BARTER65.pots.filter(([id, cy, , cyMax]) => POTIONS[id] && c >= cy && !(cyMax && c > cyMax) && Tier.potion(id) <= maxT);
    // v75：換來的那一擔先挑原本沒有的藥，不夠才拿重複的
    const fresh = pots.filter(([id]) => !no.has('p:' + id)), seen = pots.filter(([id]) => no.has('p:' + id));
    const out = [];
    for (const L of [fresh, seen]) while (out.length < 3 && L.length) { const [id, , n] = L.splice(Math.floor(R() * L.length), 1)[0]; out.push({ k: 'p', id, n }); }
    const gt = c >= 3 ? (R() < 0.25 ? 5 : 4) : c === 2 ? (R() < 0.3 ? 4 : 3) : early ? 2 : 3;
    const defs = { w: WEAPONS, t: TRINKETS, a: typeof ARMORS !== 'undefined' ? ARMORS : {} };
    const ok = (d) => d && d.tier === gt && !d.only && !d.unique && !d.sig && !d.order && !d.arenaOnly && !d.curioOnly;
    const kinds = ['w', 't', 'a'];
    for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }   // 公平洗牌（每台瀏覽器結果一樣）
    for (const k of kinds) {
      let ids = Object.keys(defs[k]).filter(id => ok(defs[k][id]) && !/^sig_/.test(id));
      { const fresh = ids.filter(id => !no.has(k + ':' + id)); if (fresh.length) ids = fresh; }
      if (ids.length) { out.push({ k, id: ids[Math.floor(R() * ids.length)], n: 1 }); break; }
    }
    const q = Summon170.barterPick(R); if (q) out.push(q);   // v170：偶爾多帶一個奇袋鈴
    const dl = Doll189.barterPick(R); if (dl) out.push(dl);   // v189：偶爾多帶一個替劫木偶
    return out;
  },
  // —— v75：雇腳夫換一擔貨 ——
  // v107：這一晚已經換了幾擔（舊存檔的 S.ref 等於今晚＝換過一擔）
  refN() { const S = Barter65.st(); if (!S.day) return 0; if (S.rn && S.rn.day === S.day) return S.rn.n || 0; return S.ref === S.day ? 1 : 0; },
  refreshCost() { const T = BARTER65.refresh, n = Barter65.refN(); return T[Math.min(n, T.length - 1)]; },
  canRefresh() { const S = Barter65.st(); return !!S.day && Barter65.refN() < BARTER65.refresh.length; },
  reroll() {
    const S = Barter65.st(); if (!Barter65.canRefresh()) return Barter65.open();
    const t = performance.now(); if (t - (Barter65.rrT ?? -1e9) < 350) return; Barter65.rrT = t;   // 連按兩下只換一擔，不要第一擔還沒看就又付一次更貴的
    const cost = Barter65.refreshCost();
    if ((G.money || 0) < cost) { if (UI.toast) UI.toast(`身上的錢不夠，雇挑夫要 ${cost.toLocaleString()} 文。`, 'bad'); return; }
    const n = Barter65.refN() + 1;
    G.money = Math.max(0, (G.money || 0) - cost);
    S.stock = Barter65.roll(S.day, n, S.stock.map(o => o.k + ':' + o.id));
    S.ref = S.day; S.rn = { day: S.day, n };
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('⇄', `花 ${cost.toLocaleString()} 文雇挑夫，把夜行貨郎的另一擔貨挑上來`);
    try { State.saveNow(); } catch (e) { console.error(e); }
    try { if (UI.renderTop) UI.renderTop(); } catch (e) { Dbg.err(e); }
    try { UI.renderNight(); } catch (e) { console.error(e); }
    Barter65.open('「新的一擔到了，看看吧。」');
  },
  def(k, id) { return k === 'p' ? POTIONS[id] : k === 'w' ? WEAPONS[id] : k === 't' ? TRINKETS[id] : (typeof ARMORS !== 'undefined' ? ARMORS[id] : null); },
  // 一個東西的原價
  value(k, id) {
    const d = Barter65.def(k, id); if (!d) return 0;
    if (k === 'p') return d.price > 0 ? d.price : d.worth > 0 ? d.worth : BARTER65.potTier[Tier.potion(id)] || 200;   // worth：藥鋪不賣、有固定身價的（v170 奇袋鈴 2500）
    return d.price > 0 ? d.price : BARTER65.gearTier[d.tier] || 500;
  },
  // 你拿出來換的藥：自己配得出來、又沒有售價的，照藥材的錢算。
  // 不這樣的話，用幾文錢的藥材配一配，就能照階級價換走悟道丹之類的貴重東西
  myPotValue(id) {
    const d = POTIONS[id]; if (!d) return 0;
    if (d.price > 0) return d.price;
    const f = typeof Brew !== 'undefined' && Brew.def ? Brew.def(id) : null;
    if (f && f.ing) {
      let s = 0;
      for (const k in f.ing) s += ((typeof INGREDIENTS !== 'undefined' && INGREDIENTS[k] && INGREDIENTS[k].price) || 0) * (+f.ing[k] || 1);
      if (s > 0) return s;
    }
    return Barter65.value('p', id);
  },
  tierOf(k, id) { const d = Barter65.def(k, id); return k === 'p' ? Tier.potion(id) : (d && d.tier) || 1; },
  icon(k, id) {
    const d = Barter65.def(k, id); if (!d) return '';
    if (k === 'p') return UI.potionIcon(id);
    try {
      if (typeof ItemIcon !== 'undefined' && ItemIcon.img) { const h = ItemIcon.img(k + ':' + id, 28, 'wt' + (d.tier || 1)); if (h) return h; }
    } catch (e) { Dbg.err(e); }
    return k === 'w' ? Armory.icon(d) : k === 't' ? Gear.icon(d) : Armor.icon(d);
  },
  kindName(k) { return { p: '藥', w: '兵器', t: '飾品', a: '防具' }[k]; },
  badge(k, id) { return typeof Tier !== 'undefined' && Tier.badge ? Tier.badge(Barter65.tierOf(k, id)) : ''; },
  // 你身上能拿來換的東西
  myGoods() {
    const out = [], R = BARTER65.rate;
    for (const id in (G.potions || {})) {
      const n = G.potions[id] || 0; if (n <= 0 || !POTIONS[id]) continue;
      out.push({ k: 'p', id, max: n, val: Math.max(1, Math.floor(Barter65.myPotValue(id) * R)) });
    }
    const gear = [
      ['w', [...new Set(G.gear || [])], (id) => Armory.free(id), WEAPONS],
      ['t', [...new Set(typeof Gear !== 'undefined' ? Gear.list() : [])], (id) => Gear.free(id), TRINKETS],
      ['a', [...new Set(typeof Armor !== 'undefined' ? Armor.list() : [])], (id) => Armor.free(id), typeof ARMORS !== 'undefined' ? ARMORS : {}],
    ];
    for (const [k, ids, free, D] of gear) for (const id of ids) {
      const d = D[id]; if (!d || d.only || d.unique || d.sig || d.arenaOnly || d.curioOnly || /^sig_/.test(id)) continue;   // 比武、古玩童才拿得到的信物不收
      const n = free(id); if (n <= 0) continue;
      out.push({ k, id, max: n, val: Math.max(1, Math.floor(Barter65.value(k, id) * R)) });
    }
    const ord = { p: 0, w: 1, t: 2, a: 3 };
    return out.sort((a, b) => ord[a.k] - ord[b.k] || a.val - b.val);
  },
  need(o) { return Barter65.value(o.k, o.id) * o.n; },
  sum() { let s = 0; const P = (Barter65.sel && Barter65.sel.pick) || {}; for (const g of Barter65.goods) s += (P[g.k + ':' + g.id] || 0) * g.val; return s; },
  name(k, id) { const d = Barter65.def(k, id); return d ? d.name : id; },
  money(n) { return Math.round(n).toLocaleString('en-US'); },

  // —— 夜晚畫面的卡片 ——
  card() {
    const S = Barter65.st(), left = S.stock.filter(o => !o.done);
    const items = left.map(o => `<span class="bt65-mini" title="${Barter65.name(o.k, o.id)}">${Barter65.icon(o.k, o.id)}</span>`).join('');
    return `<div class="lcard visitor bt65-card lc67">
      <img class="pt" src="${portraitURL(BARTER65.look, 4)}" alt="">
      <div class="lc-name"><b class="lq-name">夜行貨郎</b></div>
      <button class="btn sm" data-act="bt65open">${left.length ? '看貨' : '道別'}</button>
      <div class="lc-info">
        <span class="lc-say">路過的貨郎，只換東西</span>
        <span class="lc-u bt65-has">${left.length ? `帶來的貨：${items}` : '東西都換完了'}</span>
      </div>
    </div>`;
  },
  inject() {
    const np = document.querySelector('#panel .night-panel');
    if (!np || np.querySelector('.bt65-card') || !Barter65.tonight()) return;
    const wrap = document.createElement('div'); wrap.innerHTML = Barter65.card();
    const card = wrap.firstElementChild;
    const hs = [...np.querySelectorAll(':scope > h3')];
    const vis = hs.find(h => h.textContent.trim().startsWith('來訪的人'));
    if (vis && vis.nextElementSibling && vis.nextElementSibling.classList.contains('llist')) { vis.nextElementSibling.appendChild(card); return; }
    const lod = hs.find(h => h.textContent.trim().startsWith('今晚的住客'));
    const h = document.createElement('h3'); h.textContent = '來訪的人';
    const list = document.createElement('div'); list.className = 'llist'; list.appendChild(card);
    if (lod) { np.insertBefore(h, lod); np.insertBefore(list, lod); }
    else { const act = np.querySelector(':scope > .actions'); np.insertBefore(h, act); np.insertBefore(list, act); }
  },

  // —— 看貨 ——
  open(say) {
    const S = Barter65.st();
    const left = S.stock.map((o, i) => ({ o, i })).filter(x => !x.o.done);
    const head = `<div class="bt65-head"><img class="pt" src="${portraitURL(BARTER65.look, 4)}" alt=""><div class="bt65-say">${say || (left.length
      ? '「我只換東西。用不到的藥、兵器、飾品、防具都能拿來，算七成價。」'
      : '「東西都換完了，過幾天再來。」') + (!say && Barter65.canRefresh() ? `<br>「山腳下還有貨。出 ${Barter65.refreshCost().toLocaleString()} 文雇挑夫，就換一擔上來。」` : '')}</div></div>`;
    const rows = left.map(({ o, i }) => {
      const d = Barter65.def(o.k, o.id);
      return `<div class="shop-item bt65-offer">${Barter65.icon(o.k, o.id)}<div><b>${Barter65.kindName(o.k)}・${d.name}${o.n > 1 ? ` ×${o.n}` : ''}</b>${Barter65.badge(o.k, o.id)}
        <small>${Barter65.desc(o.k, o.id)}</small><small class="bt65-cost">要拿值 ${Barter65.money(Barter65.need(o))} 的東西來換</small></div>
        <button class="btn sm" data-act="bt65pick" data-i="${i}">換這個</button></div>`;
    }).join('');
    const btns = [{ text: '離開' }];
    if (Barter65.canRefresh()) {
      const cost = Barter65.refreshCost();
      btns.push({ text: `雇挑夫換一擔（${cost.toLocaleString()} 文・今晚還能 ${BARTER65.refresh.length - Barter65.refN()} 次）`, keep: true, fn: () => Barter65.reroll(), disabled: (G.money || 0) < cost });
    }
    UI.modal(`<h2>夜行貨郎</h2>${head}${rows ? `<div class="shop-list bt65-list">${rows}</div>` : ''}`, btns, { wide: true, cls: 'bt65-modal' });
  },
  desc(k, id) {
    const d = Barter65.def(k, id); if (!d) return '';
    if (k === 'p') return d.desc || '';
    try { return (k === 'w' ? Armory.statText(d) : k === 't' ? Gear.statText(d) : Armor.statText(d)) || d.desc || ''; } catch (e) { return d.desc || ''; }
  },

  // —— 選要拿什麼來換 ——
  pick(i) {
    const S = Barter65.st(), o = S.stock[i]; if (!o || o.done) return Barter65.open();
    Barter65.sel = { i, pick: {} };
    Barter65.goods = Barter65.myGoods();
    const need = Barter65.need(o);
    const grp = { p: [], w: [], t: [], a: [] };
    Barter65.goods.forEach((g, gi) => {
      const d = Barter65.def(g.k, g.id);
      grp[g.k].push(`<div class="bt65-row">${Barter65.icon(g.k, g.id)}<div class="bt65-n"><b>${d.name}</b><small>有 ${g.max} 個・一個算 ${Barter65.money(g.val)}</small></div>
        <div class="bt65-step"><button class="btn sm" data-act="bt65d" data-g="${gi}" data-d="-1">－</button><b id="bt65-c${gi}">0</b><button class="btn sm" data-act="bt65d" data-g="${gi}" data-d="1">＋</button></div></div>`);
    });
    const secs = ['p', 'w', 't', 'a'].filter(k => grp[k].length).map(k => `<h4 class="bt65-h">${Barter65.kindName(k)}</h4>${grp[k].join('')}`).join('');
    const want = `<div class="bt65-want">${Barter65.icon(o.k, o.id)}<div><b>換「${Barter65.name(o.k, o.id)}」${o.n > 1 ? `×${o.n}` : ''}</b>
      <small>要拿值 <b>${Barter65.money(need)}</b> 的東西・目前選了值 <b id="bt65-sum">0</b><span id="bt65-over"></span></small></div></div>`;
    UI.modal(`<h3>拿什麼來換</h3>${want}${secs ? `<div class="bt65-goods">${secs}</div>` : '<p class="hint">身上沒有能換的東西。沒人用的兵器、飾品、防具，和多的藥都可以拿來換。</p>'}`, [
      { text: '返回', fn: () => Barter65.open() },
      { text: '幫我挑', keep: true, fn: () => Barter65.auto(), disabled: !Barter65.goods.length },
      { text: '成交', cls: 'primary', keep: true, fn: () => Barter65.deal(), disabled: true },
    ], { wide: true, cls: 'bt65-modal' });
  },
  adj(gi, d) {
    const g = Barter65.goods[gi]; if (!g || !Barter65.sel) return;
    const key = g.k + ':' + g.id, P = Barter65.sel.pick;
    P[key] = Math.max(0, Math.min(g.max, (P[key] || 0) + d));
    Barter65.refresh();
  },
  refresh() {
    const S = Barter65.st(), o = Barter65.sel && S.stock[Barter65.sel.i]; if (!o) return;
    const P = Barter65.sel.pick;
    Barter65.goods.forEach((g, gi) => { const el = document.getElementById('bt65-c' + gi); if (el) el.textContent = P[g.k + ':' + g.id] || 0; });
    const sum = Barter65.sum(), need = Barter65.need(o), el = document.getElementById('bt65-sum');
    if (el) { el.textContent = Barter65.money(sum); el.classList.toggle('ok', sum >= need); }
    const ov = document.getElementById('bt65-over'); if (ov) ov.textContent = sum > need ? `（多給了 ${Barter65.money(sum - need)}，不找零）` : '';
    const btn = document.querySelector('#modal .modal-btns button[data-i="2"]'); if (btn) btn.disabled = sum < need;
  },
  // 從便宜的湊起，留下貴重的藥
  auto() {
    const S = Barter65.st(), o = Barter65.sel && S.stock[Barter65.sel.i]; if (!o) return;
    const need = Barter65.need(o), P = Barter65.sel.pick = {};
    const cand = Barter65.goods.filter(g => !(g.k === 'p' && BARTER65.keep.includes(g.id))).sort((a, b) => a.val - b.val);
    const K = BARTER65.autoKeep;
    let sum = 0;
    const take = (g, cap) => {
      if (sum >= need) return;
      const key = g.k + ':' + g.id, have = P[key] || 0;
      const n = Math.min(cap - have, Math.ceil((need - sum) / g.val));
      if (n > 0) { P[key] = have + n; sum += n * g.val; }
    };
    // 先拿多的藥，再拿沒人用的裝備，還不夠才動到身上留著的那幾個藥
    for (const g of cand) if (g.k === 'p') take(g, Math.max(0, g.max - K));
    for (const g of cand) if (g.k !== 'p') take(g, g.max);
    for (const g of cand) if (g.k === 'p') take(g, g.max);
    // 湊多了：從貴的那邊往回退，退了還夠就退
    for (const g of [...cand].reverse()) {
      const key = g.k + ':' + g.id;
      while ((P[key] || 0) > 0 && sum - g.val >= need) { P[key]--; sum -= g.val; }
    }
    Barter65.refresh();
    if (sum < need && UI.toast) UI.toast('東西不夠換。九轉還魂丹這類貴重的藥不會自動挑，要用的話請自己加。', 'bad');
  },
  deal() {
    const S = Barter65.st(), o = Barter65.sel && S.stock[Barter65.sel.i];
    if (!o || o.done) return Barter65.open();
    const need = Barter65.need(o), P = Barter65.sel.pick;
    // 再確認一次數量（畫面開著的時候東西可能變了）
    const goods = Barter65.myGoods(), by = {}; for (const g of goods) by[g.k + ':' + g.id] = g;
    let sum = 0; for (const key in P) { const g = by[key], n = P[key] || 0; if (!n) continue; if (!g || n > g.max) return Barter65.pick(Barter65.sel.i); sum += n * g.val; }
    if (sum < need) return Barter65.refresh();
    const gave = [];
    for (const key in P) {
      const n = P[key] || 0; if (!n) continue;
      const [k, id] = key.split(':');
      if (k === 'p') G.potions[id] = Math.max(0, (G.potions[id] || 0) - n);
      else {
        const L = k === 'w' ? (G.gear = G.gear || []) : k === 't' ? Gear.list() : Armor.list();
        for (let m = 0; m < n; m++) { const at = L.lastIndexOf(id); if (at >= 0) L.splice(at, 1); }
      }
      gave.push(`${Barter65.name(k, id)}${n > 1 ? `×${n}` : ''}`);
    }
    if (o.k === 'p') { G.potions = G.potions || {}; G.potions[o.id] = (G.potions[o.id] || 0) + o.n; }
    else if (o.k === 'w') Gear.give('weapon', o.id, true);
    else if (o.k === 't') Gear.give('trinket', o.id, true);
    else Armor.give(o.id, true);
    o.done = true;
    const got = `${Barter65.name(o.k, o.id)}${o.n > 1 ? `×${o.n}` : ''}`;
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('⇄', `跟夜行貨郎用${gave.join('、')}換到「${got}」`);
    Barter65.sel = null;
    try { State.saveNow(); } catch (e) { console.error(e); }
    try { UI.renderNight(); } catch (e) { console.error(e); }
    Act180.done('in_rattle');   // v209：貨郎搖搖撥浪鼓
    const slot = { w: 'weapon', a: 'armor', t: 'trinket' }[o.k], bye = () => Barter65.open('「謝啦！」');
    if (slot && Wear217.ask(slot, o.id, '換到了，', bye)) return;   // v217：換到裝備就問給誰用
    UI.toast(`換到「${got}」`, 'good');
    if (!slot) bye();
  },
};
if (typeof window !== 'undefined') window.Barter65 = Barter65;

(function () {
  if (typeof window === 'undefined' || typeof UI === 'undefined') return;
  const install = () => {
    if (!UI.renderNight || UI.renderNight._bt65) return;
    const rn0 = Layers.below('UI.renderNight', 'v65barter', UI);
    Layers.add('UI.renderNight', 'v65barter', function () {
      const out = rn0.apply(this, arguments);
      try { Barter65.inject(); } catch (e) { console.error(e); }
      return out;
    }, UI);
    UI.renderNight._bt65 = true;
    for (const k in rn0) if (!(k in UI.renderNight)) UI.renderNight[k] = rn0[k];
    UI.onAct(['bt65open', 'bt65pick', 'bt65d'], function (a, ds, _el, next) {
      if (a === 'bt65open') return Barter65.open();
      if (a === 'bt65pick') return Barter65.pick(+ds.i);
      if (a === 'bt65d') return Barter65.adj(+ds.g, +ds.d);
      return next();
    }, 'v65barter.js');
  };
  // 夜晚畫面有些檔案等到 load 才包，這裡排在它們後面
  Boot.onLoad(() => setTimeout(install, 5));
})();
