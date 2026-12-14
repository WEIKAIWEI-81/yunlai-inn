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
//      營業中：加進 BUSINESS_EVENTS（原本每天五成機率、10:00～17:00 出一件），權重 = 原本營業事件的平均 × BIZ_K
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
  P: { open: 0.3, close: 0.3, lodge: 0.16 },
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
    n_homeletter: [{ t: ['soldier'] }],
    n_feverchild: [{ t: ['merchant', 'traveler'], f: (l) => l.size >= 2 }],
    n_gourd: [{ t: ['taoist'] }],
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
    d_bugscam: '碗裡的蟲', d_rainshelter: '躲雨的路人', d_oldcouple: '分一碗麵', d_fastingmonk: '辟穀的修士',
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
      EX_EVENTS['ne_' + ev.key] = { v52: ev.key, once: true, floors: [at.floor], weight: V52Ev.weights[at.area] || 1, make: (x) => V52Ev.makeEx(ev, x, at.name) };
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
      money(n) { G.money += n; if (sim && sim.stats) sim.stats.eventMoney += n; if (G.money < 0) G.money = 0; },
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
    const jr = (c, r) => { try { if (typeof Journal !== 'undefined') Journal.add(ev.icon || '⚡', `${ev.title}「${Journal.short(ev.text, 14)}」→ 選擇「${Journal.clean(c.text)}」：${Journal.short(r || '', 36)}`); } catch (e) { } };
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
    UI.modal(`<h2>${ev.icon || '⚡'} ${ev.title}</h2><p>${ev.text}</p>`, choices, { noClose: true });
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
        cond: () => V52Ev.seatOK(ev.key) && V52Ev.bagOK('營業中', ev.key),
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
    const ob0 = Game.openBusiness;
    if (ob0) Game.openBusiness = function () {
      const self = this, args = arguments;
      try { if (V52Ev.lodgeTry('am', () => ob0.apply(self, args))) return; } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      return ob0.apply(this, arguments);
    };
    const tn0 = Game.toNight;
    if (tn0) Game.toNight = function () {
      const self = this, args = arguments;
      try { if (V52Ev.lodgeTry('pm', () => tn0.apply(self, args))) return; } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      return tn0.apply(this, arguments);
    };
  },
};

(function () {
  if (typeof V52_EVENTS === 'undefined') return;
  for (const ev of V52_EVENTS.guest) (V52Ev.byCat[ev.cat] = V52Ev.byCat[ev.cat] || []).push(ev);
  try { V52Ev.installEx(); } catch (e) { if (typeof console !== 'undefined') console.error('v52events 奇遇', e); }
  try { V52Ev.installBiz(); } catch (e) { if (typeof console !== 'undefined') console.error('v52events 營業事件', e); }
  if (typeof Sim !== 'undefined' && Sim.init && Sim.step) {
    const in0 = Sim.init;
    Sim.init = function () { const out = in0.apply(this, arguments); try { V52Ev.simInit(this); } catch (e) { if (typeof console !== 'undefined') console.error(e); } return out; };
    const st0 = Sim.step;
    Sim.step = function () { const out = st0.apply(this, arguments); try { V52Ev.simStep(this); } catch (e) { if (typeof console !== 'undefined') console.error(e); } return out; };
  }
  // Game 的掛鉤：等 v43ui（load 後 30ms）掛完再掛，這樣住客事件會先跳出來，原本開門前的提醒、晚上存檔都照舊
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => V52Ev.installGame(), 60));
})();
