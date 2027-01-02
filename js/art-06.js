// 畫面第 6 包：原本的 15 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v55title、v55env、v57boss、v57beast、v57giant、v58mon、v58boss、v60combatfx、v61dex、v62aura、v62thunder、v62lift、v62bar、v74fx、v79finish

;
// ===== [v55title.js] 標題畫面群像 =====
// ============================================================
//  v55：主畫面背景改成群像
//  ・讀最新的存檔：已經加入的夥伴全部出場（沒有存檔時只有少掌櫃和蘇嵐）
//  ・客棧的等級、擺設、季節、天氣照存檔
//  ・時間照現實的鐘：早上（5–11 點）、白天（11–17）、傍晚（17–21）、夜裡（21–5）
//  ・每個人有三套以上自己的動作，依時段輪流做；作息時間到了就睡（各人睡相不同）
//  ・愛走動的人白天會在大堂裡閒晃，有的還搬著東西；感情好的兩個人會站在一起聊天
// ============================================================
//  a：動作清單。'動作:道具@時段'，時段 m 早上、d 白天、e 傍晚、n 夜裡；沒寫 @ 表示整天
//  roam：會走動（p 手上拿的東西、t 哪些時段會走、pace 只在附近來回踱步）
//  s：睡著的樣子（null 不睡）
const ROUTINE55 = {
  player:   { a: ['abacus@en', 'read:ledger@dn', 'sweep@m', 'stretch@m', 'yawn@n', 'sip:tea@mde'] },
  lian:     { a: ['wok@de', 'polish:knife@m', 'sip:ladle@mdn', 'snack:bun@e', 'stretch@m', 'yawn@n'], roam: { p: 'basket', t: 'm' }, s: 'nap' },
  qing:     { a: ['sword@md', 'polish:sword@en', 'snack:tanghulu@de', 'stretch@m', 'yawn@n'], roam: { t: 'd' }, s: 'nap' },
  mo:       { a: ['abacus@en', 'read:book@mde', 'yawn@mn', 'sip:tea@md'], roam: { p: 'book', t: 'd', pace: true }, s: 'nap' },
  miao:     { a: ['sprout', 'water@m', 'hum:#a8f078@d', 'snack:tanghulu@e', 'yawn@n'], roam: { t: 'de' }, s: 'nap' },
  shan:     { a: ['jar@en', 'polish:dao@dn', 'pipe@me', 'flex@d', 'stretch@m'], roam: { p: 'box', t: 'm' }, s: 'nap:snore' },
  jiu:      { a: ['foxfire@en', 'fan:round@de', 'sip:wine@n', 'lookout@d'], roam: { t: 'e' }, s: 'nap' },
  tie:      { a: ['forge@de', 'polish:sword@n', 'snack:bun@me', 'flex@d', 'stretch@m', 'yawn@n'], roam: { p: 'box', t: 'm' }, s: 'nap' },
  xuan:     { a: ['fu@en', 'meditate@m', 'read:dao@de', 'sweep@m', 'snack:tanghulu@d', 'yawn@n'], s: 'nap' },
  jinling:  { a: ['carve@de', 'read:recipe@en', 'polish:knife@md', 'sip:ladle@mn', 'stretch@m'], roam: { p: 'basket', t: 'm' }, s: 'nap' },
  shenyan:  { a: ['ruler@en', 'read:case@d', 'lookout@mdn', 'sip:tea@me', 'stretch@m'], roam: { t: 'md', pace: true }, s: 'nap' },
  ruyan:    { a: ['gavel@e', 'read:novel@dn', 'fan:fold@de', 'sip:tea@mn', 'yawn@m'], s: 'nap' },
  aishan:   { a: ['spice@en', 'hum:#ffb050@dn', 'snack:skewer@de', 'stretch@m', 'sip:bowl@m'], roam: { p: 'tray', t: 'd' }, s: 'nap:snore' },
  baizhi:   { a: ['pound', 'read:med@dn', 'sip:med@e', 'water@m'], roam: { p: 'basket', t: 'm' }, s: 'nap' },
  moyu:     { a: ['bow@md', 'polish:bow@en', 'lookout@md', 'snack:skewer@en'], roam: { t: 'm' }, s: 'nap' },
  aniu:     { a: ['gobble@e', 'flex@de', 'drowse@n', 'yawn@n', 'stretch@m', 'snack:bun@md'], roam: { p: 'pole', t: 'md' }, s: 'nap:snore' },
  sunpo:    { a: ['brew', 'sip:tea@dn', 'sweep@m', 'fan:palm@de'], s: 'nap' },
  hongxiao: { a: ['ribbon@en', 'stretch@md', 'hum:#ff9ab8@dn', 'fan:round@e', 'sip:tea@m'], roam: { t: 'de' }, s: 'nap' },
  xiaoqi:   { a: ['juggle@den', 'handstand@de', 'snack:tanghulu@dn', 'drowse@m', 'yawn@m'], roam: { t: 'de' }, s: 'drowse' },
  qiushui:  { a: ['net@en', 'polish:net@dn', 'hum:#8ad0ff@de', 'sip:tea@m', 'stretch@m'], roam: { p: 'fish', t: 'm' }, s: 'nap' },
  laohuai:  { a: ['doze@en', 'water:gourd@m', 'pipe@den', 'sweep@m', 'sip:tea@d'], s: 'doze' },
  xiefu:    { a: ['gear@den', 'polish:oil@mde', 'standby@n', 'sip:oil@m'], roam: { p: 'tray', t: 'de' }, s: null },
  yaoguang: { a: ['stars@en', 'meditate:#fff0a0@d', 'read:chart@de', 'lookout@n'], s: 'floatnap:#fff0a0' },
  yan:      { a: ['cool', 'polish:sword@d', 'sip:wine@en', 'meditate@m'], s: 'cool' },
  lubu:     { a: ['halberd@md', 'flex@dn', 'sip:wine@en', 'polish:halberd@e', 'stretch@m'], roam: { p: 'tray', t: 'd' }, s: 'drowse' },
  haire:    { a: ['lantern@en', 'hum:#8ad0ff@den', 'polish:lantern@d', 'sip:tea@m', 'yawn@m'], roam: { p: 'lantern', t: 'n' }, s: 'nap' },
  mohui:    { a: ['mirror@en', 'polish:mirror@de', 'meditate:#c8e0f0@mn', 'lookout@md'], s: 'floatnap:#c8e0f0' },
  tiangu:   { a: ['stir@en', 'sip:sugar@mdn', 'fan:round@de', 'sweep@m'], roam: { p: 'tray', t: 'e' }, s: 'nap' },
  hailao:   { a: ['punch@m', 'sip:wine@en', 'pipe@de', 'flex@d', 'stretch@m', 'hum:#8ad0ff@n'], s: 'nap:snore' },
  zhongwan: { a: ['bell@n', 'yawn@m', 'sip:tea@md', 'read:book@de', 'lookout@en'], roam: { p: 'lantern', t: 'n', pace: true }, s: 'nap' },
  guqu:     { a: ['pipa@en', 'polish:pipa@md', 'sip:tea@md', 'hum:#d8b0ff@en'], s: 'nap' },
  huiming:  { a: ['beads', 'sweep@m', 'meditate@d', 'sip:tea@e'], s: 'nap' },
  xueshou:  { a: ['taste@en', 'polish:cleaver@de', 'read:recipe@n', 'sip:wine@d', 'flex@m', 'stretch@m'], s: 'nap' },
  shiguang: { a: ['hourglass', 'read:book@d', 'lookout@me', 'meditate:#ffe0a0@n'], roam: { t: 'd' }, s: null },
};
// 感情好、會湊在一起聊天的兩個人（兩個都在、都醒著、都沒在走動才會）
const PAIRS55 = [
  ['lian', 'jinling', 'dots'], ['shan', 'hailao', 'excl'], ['xiaoqi', 'hongxiao', 'note'], ['mo', 'ruyan', 'dots'],
  ['miao', 'laohuai', 'note'], ['qing', 'yan', 'excl'], ['xuan', 'huiming', 'dots'], ['aniu', 'lubu', 'excl'], ['tiangu', 'sunpo', 'dots'],
];

const Title55 = {
  on: false, list: [], slot: 'd', hour: 12, last: 0, rect: null,
  // —— 現實的鐘 ——
  clock() { const d = new Date(); return { h: d.getHours(), m: d.getMinutes() }; },
  min() { const c = this.clock(); return c.h * 60 + c.m; },
  slotOf(h) { return h >= 5 && h < 11 ? 'm' : h >= 11 && h < 17 ? 'd' : h >= 17 && h < 21 ? 'e' : 'n'; },
  asleep(id, h) {
    const L = typeof LIFE !== 'undefined' ? LIFE[id] : null, R = ROUTINE55[id];
    if (!L || !L.sleep || !R || !R.s) return false;
    const [s, w] = L.sleep;
    return s <= w ? h >= s && h < w : h >= s || h < w;
  },
  // —— 最新存檔（直接讀，不經過載入流程） ——
  save() {
    try { const s = localStorage.getItem(typeof SAVE_KEY !== 'undefined' ? SAVE_KEY : 'yunlai_inn_save_v1'); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  },
  parse(str) {
    const [head, slots] = str.split('@');
    const [act, v] = head.split(':');
    return { act, v: v || null, t: slots || 'mden' };
  },
  // —— 標題畫面上，哪一塊看得到、哪一塊被標題框擋住（換成場景座標） ——
  view() {
    const cv = document.getElementById('title-canvas');
    if (!cv) return null;
    const r = cv.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const s = Math.max(r.width / 320, r.height / 180), ox = r.left + (r.width - 320 * s) / 2, oy = r.top + (r.height - 180 * s) / 2;
    const cx = (x) => (x - ox) / s, cy = (y) => (y - oy) / s;
    const out = { x0: Math.max(0, cx(r.left)), x1: Math.min(320, cx(r.right)), y0: Math.max(0, cy(r.top)), y1: Math.min(180, cy(r.bottom)), box: null };
    const b = document.querySelector('#overlay .title-screen .title-box');
    if (b) { const q = b.getBoundingClientRect(); out.box = { x0: cx(q.left), x1: cx(q.right), y0: cy(q.top), y1: cy(q.bottom) }; }
    return out;
  },
  visible(x, y, bx) {
    const V = this.rect; if (!V) return true;
    const l = x + (bx ? bx.l : -6), r = x + (bx ? bx.r : 5), t = y + (bx ? bx.t : -20), b = y;
    if (l < V.x0 + 2 || r > V.x1 - 2 || t < V.y0 + 1 || b > V.y1 - 1) return false;
    const B = V.box;
    if (B && r > B.x0 - 3 && l < B.x1 + 3 && b > B.y0 - 2 && t < B.y1 + 2) return false;
    return true;
  },
  // —— 每個人整天可能做的動作合起來的範圍（排位置用） ——
  boxOf(acts, extra) {
    let l = -6, r = 5, t = -20;
    for (const a of acts) { const b = Act55.box(a.act); l = Math.min(l, b[0]); r = Math.max(r, b[1]); t = Math.min(t, b[2]); }
    if (extra) { l = Math.min(l, extra[0]); r = Math.max(r, extra[1]); t = Math.min(t, extra[2]); }
    return { l, r, t };
  },
  // —— 建立出場名單 ——
  setup() {
    this.on = false; this.list = [];
    if (typeof Act55 === 'undefined' || typeof NightPlace === 'undefined' || typeof G === 'undefined' || !G) return;
    const S = this.save();
    const c = this.clock(); this.hour = c.h; this.slot = this.slotOf(c.h);
    // 場景照存檔
    if (S) {
      if (S.innLevel) G.innLevel = S.innLevel;
      if (S.decor) G.decor = Object.assign({}, S.decor);
      if (S.day != null) G.day = S.day;
      if (S.weather) G.weather = S.weather;
      G.gender = S.gender === 'f' ? 'f' : 'm';
      try { if (typeof Gender !== 'undefined') Gender.apply(G); } catch (e) { Dbg.err(e); }
    }
    const ids = S && S.companions ? COMPANION_ORDER.filter(id => S.companions[id]) : ['player', 'qing'];
    for (const id of Object.keys((S && S.companions) || {})) if (!ids.includes(id) && ROUTINE55[id]) ids.push(id);
    const people = ids.filter(id => LOOKS[id] && ROUTINE55[id]);
    const partner = S && S.partner && people.includes(S.partner) ? S.partner : null;
    // 每個人的狀態
    const ents = [];
    for (const id of people) {
      const R = ROUTINE55[id];
      const acts = R.a.map(s => this.parse(s)).filter(a => Act55.has(a.act) || (typeof Life32 !== 'undefined' && Life32.ACTS[a.act]));
      const e = { id, look: LOOKS[id], x: 0, y: 0, moving: false, phase: Math.random() * 10, t55: true, acts, R, act: null, v55: null, until: 0, sleep: false };
      e.sleep = this.asleep(id, c.h);
      ents.push(e);
    }
    // 配對：伴侶和少掌櫃最優先，再來是好朋友
    const byId = new Map(ents.map(e => [e.id, e]));
    const pairs = [];
    const canPair = e => e && !e.sleep && !e.pair;
    if (partner && canPair(byId.get('player')) && canPair(byId.get(partner))) pairs.push([byId.get('player'), byId.get(partner), 'heart']);
    for (const [a, b, m] of PAIRS55) { const A = byId.get(a), B = byId.get(b); if (canPair(A) && canPair(B) && !pairs.some(p => p.includes(A) || p.includes(B))) pairs.push([A, B, m]); }
    for (const [A, B, m] of pairs) {
      const off = Math.random() * 10;
      A.pair = B; B.pair = A; A.talkSide = 0; B.talkSide = 1; A.talkMark = B.talkMark = m; A.talkOff = B.talkOff = off; A.pairOff = B.pairOff = Math.random() * 30;
    }
    // 排位置
    this.rect = this.view();
    const sl = SCENE.slots ? SCENE.slots(G.innLevel) : SCENE.tableSlots;
    const lvT = (State.level && State.level().tables) || [2, 2];
    const tables = lvT.map((seats, i) => ({ x: sl[i].x, y: sl[i].y, seats })).filter(t => t.x < SCENE.F2);
    const stoves = (State.level && State.level().stoves) || 1;
    const grid = NightPlace.grid(tables, stoves);
    const placed = [];
    const ok = (e) => placed.every(o => !NightPlace.hit(e, o));
    const prefSpots = (id) => { const L = LIFE[id]; const k = L && L.spot && NIGHT_SPOTS[L.spot] ? L.spot : id === 'player' ? 'desk' : 'open'; return NIGHT_SPOTS[k] || NIGHT_SPOTS.open; };
    const sleepBox = (e) => { const s = e.R.s ? this.parse(e.R.s) : null; return s ? Act55.box(s.act) : null; };
    const units = [];
    const order = ['player', partner].filter(Boolean);
    const sorted = [...ents].sort((a, b) => (order.includes(a.id) ? order.indexOf(a.id) : 9) - (order.includes(b.id) ? order.indexOf(b.id) : 9));
    for (const e of sorted) {
      if (units.some(u => u.includes(e))) continue;
      units.push(e.pair ? [e, e.pair] : [e]);
    }
    for (const u of units) {
      const pref = prefSpots(u[0].id);
      const bxs = u.map(e => this.boxOf(e.acts, sleepBox(e) || (e.pair ? Act55.box('talk') : null)));
      const near = s => Math.min(...pref.map(q => Math.hypot(s.x - q.x, (s.y - q.y) * 1.3)));
      const cand = grid.map(s => ({ s, d: near(s) + (this.visible(s.x, s.y, bxs[0]) && (u.length < 2 || this.visible(s.x + 15, s.y, bxs[1])) ? 0 : 400) })).sort((a, b) => a.d - b.d);
      let done = false;
      for (const { s } of cand) {
        const es = u.map((e, i) => ({ x: s.x + i * 15, y: s.y, bx: bxs[i] }));
        if (u.length > 1 && !NightPlace.free(s.x + 15, s.y, tables, stoves)) continue;
        if (es.every(ok)) { es.forEach((p, i) => { placed.push(p); u[i].x = p.x; u[i].y = p.y; u[i].home = { x: p.x, y: p.y }; u[i].slotBox = p; }); done = true; break; }
      }
      if (!done) u.forEach(e => { e.hidden = true; });
    }
    this.placed = placed; this.tables = tables; this.stoves = stoves; this.grid = grid;
    this.list = ents.filter(e => !e.hidden);
    const now = Life32.now();
    for (const e of this.list) this.next(e, now, true);
    this.last = now;
    this.on = true;
    if (typeof Game !== 'undefined') Game.idleWorkers = this.list;
  },
  // 這個時段能做的動作
  pool(e) {
    const p = e.acts.filter(a => a.t.includes(this.slot));
    return p.length ? p : e.acts;
  },
  // 下一個動作
  next(e, now, first) {
    if (e.sleep) {
      const s = this.parse(e.R.s);
      e.act = s.act; e.v55 = s.v; e.until = now + 9999; return;
    }
    // 跟人聊天的時候（兩個人用同一個時鐘切換）
    if (e.pair) {
      const segN = Math.floor((now + e.pairOff) / 11);
      if (segN % 3 === 0) { e.act = 'talk'; e.v55 = null; e.until = (segN + 1) * 11 - e.pairOff + 0.01; return; }
      const pool = this.pool(e), a = pool[(segN + (e.talkSide ? 1 : 0)) % pool.length];
      e.act = a.act; e.v55 = a.v; e.until = (segN + 1) * 11 - e.pairOff + 0.01; return;
    }
    // 會走動的人：在走動的時段，有一半的機會先走一段
    const R = e.R;
    if (!first && R.roam && (R.roam.t || 'd').includes(this.slot) && Math.random() < 0.6) {
      const tg = this.target(e);
      if (tg) { e.goal = tg; e.moving = true; e.act = null; e.wprop = R.roam.p || null; return; }
    }
    const pool = this.pool(e);
    let a = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && e.act === a.act && e.v55 === a.v) a = pool[(pool.indexOf(a) + 1) % pool.length];
    e.act = a.act; e.v55 = a.v; e.flip = false;
    e.until = now + 8 + Math.random() * 7;
  },
  // 走去哪：看得到、不會撞到別人、直線走過去不會穿過桌子
  target(e) {
    const R = e.R, pace = R.roam && R.roam.pace, bx = e.slotBox ? e.slotBox.bx : { l: -6, r: 5, t: -20 };
    const others = this.placed.filter(p => p !== e.slotBox);
    for (let i = 0; i < 150; i++) {
      let s;
      if (pace) { const x = e.home.x + Math.round((Math.random() * 2 - 1) * 36); s = { x, y: e.home.y + Math.round((Math.random() * 2 - 1) * 4) }; }
      else s = this.grid[Math.floor(Math.random() * this.grid.length)];
      if (!s) continue;
      const dist = Math.hypot(s.x - e.x, s.y - e.y);
      if (dist < 16 || dist > 110) continue;
      if (!NightPlace.free(s.x, s.y, this.tables, this.stoves) || !this.visible(s.x, s.y, bx)) continue;
      // 走過去站著的地方：只要不跟別人的身子疊到就好（道具碰到一點沒關係）
      if (others.some(o => Math.abs(o.x - s.x) < 13 && s.y > o.y - 21 && s.y < o.y + 21 && Math.abs(o.y - s.y) < 6)) continue;
      if (others.some(o => Math.abs(o.x - s.x) < 11 && Math.abs(o.y - s.y) < 20)) continue;
      let clear = true;
      for (let k = 1; k < 12 && clear; k++) { const x = e.x + (s.x - e.x) * k / 12, y = e.y + (s.y - e.y) * k / 12; if (!NightPlace.free(Math.round(x), Math.round(y), this.tables, this.stoves)) clear = false; }
      if (!clear) continue;
      // 先把位置佔好
      if (e.slotBox) { e.slotBox.x = s.x; e.slotBox.y = s.y; }
      return s;
    }
    return null;
  },
  update() {
    if (!this.on) return;
    const now = Life32.now(), dt = Math.min(0.1, Math.max(0, now - this.last));
    this.last = now;
    // 過了整點就重新看一次時段、誰該睡了
    const c = this.clock();
    if (c.h !== this.hour) { this.hour = c.h; this.slot = this.slotOf(c.h); for (const e of this.list) { const was = e.sleep; e.sleep = this.asleep(e.id, c.h); if (was !== e.sleep) { e.moving = false; this.next(e, now); } } }
    for (const e of this.list) {
      if (e.moving && e.goal) {
        const dx = e.goal.x - e.x, dy = e.goal.y - e.y, d = Math.hypot(dx, dy), sp = 13 * dt;
        if (Math.abs(dx) > 0.5) e.flip = dx < 0;
        if (d <= sp) { e.x = e.goal.x; e.y = e.goal.y; e.moving = false; e.goal = null; e.wprop = null; const pool = this.pool(e), a = pool[Math.floor(Math.random() * pool.length)]; e.act = a.act; e.v55 = a.v; e.flip = false; e.until = now + 7 + Math.random() * 6; }
        else { e.x += dx / d * sp; e.y += dy / d * sp; }
        continue;
      }
      if (now >= e.until) this.next(e, now);
    }
  },
  // —— 畫一個人 ——
  draw(g, e) {
    const t = Life32.now() + (e.phase || 0);
    if (e.moving) {
      const spr = getCharSprite(e.look, e.id), off = e.phase || 0;
      const phase = Math.floor((t + off) * 5.2) % 4;
      const img = phase === 1 ? spr.walk : phase === 3 ? (spr.walk2 || spr.walk) : spr.idle;
      const bob = phase % 2;
      const x = Math.round(e.x), y = Math.round(e.y);
      if (!e.look.noshade) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 4, y - 1, 8, 2); }
      if (e.flip) { g.save(); g.translate(x * 2, 0); g.scale(-1, 1); }
      g.drawImage(img, x - 6, y - 18 - bob);
      if (e.wprop) Act55.carry(g, e, bob);
      if (e.flip) g.restore();
      return;
    }
    if (e.act && Act55.has(e.act)) { if (Act55.draw(g, e, t)) return; }
    if (e.act && Life32.ACTS[e.act]) { if (Life32.drawAct(g, e, t)) return; }
    if (Life32.drawIdle) Life32.drawIdle(g, e, (LIFE[e.id] && LIFE[e.id].idle) || 'still', t);
  },
};

// ---------- 掛上去 ----------
(function () {
  if (typeof Game === 'undefined') return;
  // 標題畫面一出來就排好群像
  const st0 = Layers.below('Game.showTitle', 'v55title', Game);
  Layers.add('Game.showTitle', 'v55title', function () {
    const out = st0.apply(this, arguments);
    try { Title55.setup(); } catch (e) { console.error(e); Title55.on = false; }
    return out;
  }, Game);
  // 離開標題就停
  const ri0 = Layers.below('Game.refreshIdle', 'v55title', Game);
  Layers.add('Game.refreshIdle', 'v55title', function () {
    if (this.phase === 'title' && Title55.on) { this.idleWorkers = Title55.list; return; }
    if (this.phase !== 'title') Title55.on = false;
    return ri0.apply(this, arguments);
  }, Game);
})();
Boot.onLoad(() => {
  // 這時候其他檔案的包裝都已經掛好，這一層在最外面
  if (typeof Game !== 'undefined' && Game.refreshIdle) {
    const ri1 = Layers.below('Game.refreshIdle', 'v55title#2', Game);
    Layers.add('Game.refreshIdle', 'v55title#2', function () {
      if (this.phase === 'title' && Title55.on) { this.idleWorkers = Title55.list; return; }
      if (this.phase !== 'title') Title55.on = false;
      return ri1.apply(this, arguments);
    }, Game);
  }
  if (typeof Sim !== 'undefined') {
    const de0 = Layers.below('Sim.drawEntity', 'v55title', Sim);
    Layers.add('Sim.drawEntity', 'v55title', function (g, e) {
      if (e && e.t55) { try { Title55.draw(g, e); } catch (err) { g.globalAlpha = 1; Dbg.err(err, 'v55title'); } return; }
      return de0.apply(this, arguments);
    }, Sim);
    const dr0 = Layers.below('Sim.draw', 'v55title', Sim);
    Layers.add('Sim.draw', 'v55title', function (g, opts) {
      if (Title55.on && typeof Game !== 'undefined' && Game.phase === 'title' && opts && opts.idleWorkers === Title55.list) { try { Title55.update(); } catch (err) { Dbg.err(err); } }
      return dr0.apply(this, arguments);
    }, Sim);
  }
  // 視窗大小改了，標題框擋住的地方也變了：重排
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (Title55.on && typeof Game !== 'undefined' && Game.phase === 'title') { try { Title55.setup(); } catch (e) { Dbg.err(e); } } }, 300); });
});

;
// ===== [v55env.js] 頭目戰的場景粒子與畫面邊緣 =====
// ============================================================
//  v55 頭目戰的戰場環境
//  ・每隻頭目開打後，戰場會跟著牠起變化（殭屍王四處飄著幽魂、流霞蛟王仙氣繚繞……）
//  ・頭目生命低於四成：變化更激烈，戰場底色和畫面邊緣跟著脈動
//  ・只畫畫面，不影響戰鬥
// ============================================================
const Env55 = (function () {
  const R = Math.random, pick = (a) => (Array.isArray(a) ? a[Math.floor(R() * a.length)] : a);
  const RAGE = 0.4, CAP = 100;
  const BX = 240, BY = 108;   // 頭目大概站的位置
  const A = () => (typeof Amb45 !== 'undefined' ? Amb45.S : null);

  // —— 產生粒子 ——
  const P = {
    rise(add, c, o = {}) { add({ k: 'b55rise', x: o.x != null ? o.x + (R() - 0.5) * (o.spread || 0) : R() * 320, y: o.y != null ? o.y : 148 + R() * 26, vx: (R() - 0.5) * (o.sx || 8), vy: -(o.v || 14) * (0.6 + R() * 0.8), g: o.g || 0, life: o.life || 3, c: pick(c) }); },
    ghost(add, c, o = {}) { const d = R() < 0.5 ? -1 : 1; add({ k: 'b55ghost', x: 10 + R() * 300, y: 36 + R() * 110, vx: d * (4 + R() * 8) * (o.sp || 1), vy: -2 + R() * 4, life: o.life || 7, c: pick(c), ph: R() * 6, ag: o.ag ? 1 : 0 }); },
    wraith(add, c, o = {}) { const d = R() < 0.5 ? -1 : 1; add({ k: 'b55wraith', x: d > 0 ? -18 : 338, y: 26 + R() * 104, vx: d * (48 + R() * 42), vy: (R() - 0.5) * 14, life: o.life || 3.4, c: pick(c), ph: R() * 6, eye: o.eye || '#ff3030' }); },
    pillar(add, c, o = {}) { add({ k: 'b55pillar', x: o.x != null ? o.x : 18 + R() * 284, y: 170, vx: 0, vy: 0, w: o.w || (4 + R() * 5), h: o.h || (75 + R() * 85), life: o.life || 1.1, c: pick(c), c2: o.c2 || '#ffffff', a: o.a || 0.48 }); },
    flake(add, c, o = {}) { add({ k: 'b55flake', x: R() * 340, y: -6, vx: -(o.vx || 28) - R() * 26, vy: (o.vy || 24) + R() * 22, life: o.life || 5, c: pick(c), ph: R() * 6, s: o.s || (R() < 0.4 ? 2 : 1) }); },
    bolt(add, c, o = {}) { add({ k: 'b55bolt', x: o.x != null ? o.x : 24 + R() * 272, y: 0, vx: 0, vy: 0, life: o.life || 0.32, c: pick(c), sd: Math.floor(R() * 999) }); },
    orb(add, c, o = {}) { add({ k: 'b55orb', x: R() * 320, y: (o.y0 != null ? o.y0 : 40) + R() * (o.h || 120), vx: (R() - 0.5) * (o.v || 8), vy: -(o.up != null ? o.up : 3) - R() * 3, life: o.life || 5, c: pick(c), ph: R() * 6, s: o.s || 1 }); },
    fall(add, c, o = {}) { add({ k: 'b55fall', x: R() * 380 - 10, y: -10, vx: o.vx || 0, vy: o.vy || 160, life: o.life || 1.8, c: pick(c), len: o.len || 8, w: o.w || 1 }); },
    ring(add, x, y, c, o = {}) { add({ k: 'b55ring', x, y, vx: 0, vy: 0, life: o.life || 1.2, c: pick(c), r0: o.r0 || 4, r1: o.r1 || 60, a: o.a || 0.55, yMax: o.yMax, ry: o.ry }); },
    rock(add, c) { add({ k: 'b55rock', x: R() * 320, y: -4, vx: (R() - 0.5) * 24, vy: 20, g: 260, life: 2, c: c || '#3a2a24' }); },
    feather(add, c) { add({ k: 'b55feather', x: R() * 360, y: -4, vx: -(6 + R() * 10), vy: 10 + R() * 12, life: 14, c: pick(c), ph: R() * 6 }); },
    slash(add, c) { add({ k: 'b55slash', x: 20 + R() * 280, y: 24 + R() * 110, vx: 0, vy: 0, ang: (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.5), len: 60 + R() * 90, life: 0.5, c: pick(c) }); },
    beam(add, c, o = {}) { add({ k: 'b55beam', x: o.x != null ? o.x : 20 + R() * 280, y: 0, vx: 0, vy: 0, w: o.w || 6, life: o.life || 1.4, c: pick(c), a: o.a || 0.35 }); },
    shard(add, c) { add({ k: 'b55shard', x: R() * 330, y: -4, vx: (R() - 0.5) * 12, vy: 30 + R() * 34, life: 5, c: pick(c), ph: R() * 6 }); },
    gust(add, k, c, o = {}) { add({ k, x: 336, y: R() * 172, vx: -(o.v || 110) - R() * 70, vy: o.vy != null ? o.vy : 12 + R() * 14, life: 3.6, c: pick(c), ph: R() * 6, big: R() < 0.3 }); },
    wash(add, c, a) { add({ k: 'b55wash', x: 0, y: 0, vx: 0, vy: 0, life: 0.35, c, a: a || 0.18 }); },
    erupt(add, c, n, v) { const x = 20 + R() * 280; for (let i = 0; i < n; i++) P.rise(add, c, { x, spread: 10, v: v || 46, sx: 26, g: 50, life: 1.6 }); },
    // 岩漿河：冒泡、噴出岩漿柱，岩漿團照重力落回河裡（y0：岩漿河的高度）
    plop(add, y0) { add({ k: 'b55plop', x: 4 + R() * 312, y: y0 + R() * 3, vx: 0, vy: 0, life: 0.9 + R() * 0.5 }); },
    lavaJet(add, y0, o = {}) {
      const x = o.x != null ? o.x : 10 + R() * 300, h = o.h || 16 + R() * 14, w = o.w || 3;
      add({ k: 'b55jet', x, y: y0, vx: 0, vy: 0, life: o.life || 0.9, h, w });
      add({ k: 'b55glow', x, y: y0, vx: 0, vy: 0, life: (o.life || 0.9) * 1.2, r: h * 0.7 });
      const n = o.n || 5, sp = o.sp || 70;
      for (let i = 0; i < n; i++) add({ k: 'b55lava', x: x + (R() - 0.5) * w * 2, y: y0 - R() * h * 0.6, vx: (R() - 0.5) * (o.sx || 40), vy: -(sp * (0.5 + R() * 0.8)), g: 190, life: 3, y0, big: R() < 0.35 });
    },
    mist(add, c, a, y0, y1) { const S = A(); if (S) S.mist(add, c, a, y0, y1); },
    snow(add) { const S = A(); if (S) S.snow(add); },
    rain(add) { const S = A(); if (S) S.rain(add); },
    bubble(add) { const S = A(); if (S) S.bubble(add); },
    steam(add, x, y) { const S = A(); if (S) S.steam(add, x != null ? x : 10 + R() * 300, y != null ? y : 150 + R() * 20); },
    glint(add, c) { const S = A(); if (S) S.glint(add, pick(c)); },
    wind(add) { const S = A(); if (S) S.wind(add, 20, 130); },
    shoot(add) { const S = A(); if (S) S.shoot(add); },
    flash(add) { const S = A(); if (S) S.flash(add); },
    ash(add) { const S = A(); if (S) S.ash(add); },
    sand(add) { const S = A(); if (S) S.sand(add); },
    petal(add) { const S = A(); if (S && typeof Amb45 !== 'undefined') S.leaf(add, Amb45.PETAL); },
  };
  const FIRE = ['#ffb040', '#ff6020'], SAND = ['#e8c870', '#fff0b0'];

  // —— 每隻頭目：tint 底色｜calm 平常｜rage 生命低於四成 ——
  const T = {
    lavagolem: { tint: '#ff3010',
      calm(a, ch, c) { const y = c.lava; if (ch(3.5)) P.plop(a, y); if (ch(0.5)) P.lavaJet(a, y, { n: 4, sp: 60 }); if (ch(4)) P.rise(a, FIRE, { y: y - 2, v: 12 }); },
      rage(a, ch, c) {
        const y = c.lava;
        if (ch(7)) P.plop(a, y); if (ch(8)) P.rise(a, [...FIRE, "#fff0a0"], { y: y - 2, v: 26, life: 2 });
        if (ch(1.3)) P.lavaJet(a, y, { h: 40 + R() * 50, w: 4 + Math.round(R() * 2), n: 12, sp: 140, sx: 70, life: 1.2 });
        if (ch(0.5)) { P.lavaJet(a, y, { h: 80 + R() * 30, w: 6, n: 18, sp: 170, sx: 90, life: 1.5 }); Explore.shake = Math.max(Explore.shake, 0.22); }
        if (ch(0.8)) P.rock(a);
      },
      burst(a, c) { for (let i = 0; i < 4; i++) P.lavaJet(a, c.lava, { x: 30 + i * 80 + R() * 30, h: 70 + R() * 40, w: 5, n: 14, sp: 160, sx: 80, life: 1.5 }); } },
    zombieking: { tint: '#3a9a5a',
      calm(a, ch) { if (ch(0.9)) P.ghost(a, '#d8f0e0'); if (ch(0.3)) P.mist(a, '#9ab8a0', 0.06, 120, 170); },
      rage(a, ch, c) {
        // 低血量：幽靈躁動（加速、紅眼震顫、鬼火四竄）；暴走時再加巨型怨靈掠影、碧綠鬼火柱與陰雷閃動！
        if (ch(c.frenzy ? 4.8 : 3.2)) P.ghost(a, ['#a8ffbe', '#e8fff0', '#60ff88'], { sp: c.frenzy ? 3.2 : 2.3, ag: 1, life: 4.5 });
        if (ch(c.frenzy ? 1.8 : 1.1)) P.mist(a, '#58a868', c.frenzy ? 0.13 : 0.09, 80, 172);
        if (ch(c.frenzy ? 6 : 3.5)) P.rise(a, ['#60ff90', '#c8ffd8'], { v: c.frenzy ? 22 : 12, life: 3.5 });
        if (c.frenzy) {
          if (ch(1.1)) P.wraith(a, ['#80ff98', '#c8ffe0'], { eye: '#ff2828' });
          if (ch(0.8)) P.pillar(a, '#48e870', { c2: '#d8ffe8', w: 6, h: 115, a: 0.42 });
          if (ch(0.28)) P.wash(a, '#40c868', 0.14);
        }
      },
      burst(a) { for (let i = 0; i < 4; i++) P.wraith(a, ['#80ff98', '#c8ffe0'], { eye: '#ff2828' }); for (let i = 0; i < 3; i++) P.pillar(a, '#48e870', { x: 50 + i * 100, c2: '#e4ffe8', w: 7, h: 130, a: 0.5 }); } },
    blackfox: { tint: '#8040c0',
      calm(a, ch) { if (ch(1.2)) P.orb(a, ['#c080ff', '#ff90d0'], { y0: 50, h: 100 }); if (ch(0.5)) P.petal(a); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 7 : 4.5)) P.orb(a, ['#b060ff', '#ff60c0', '#ffffff'], { v: c.frenzy ? 32 : 22, s: 2 });
        if (ch(0.35)) P.ring(a, BX, BY, '#c080ff', { r1: 88 });
        if (ch(c.frenzy ? 0.7 : 0.35)) P.slash(a, '#d090ff');
        if (c.frenzy && ch(0.7)) P.pillar(a, '#a050ff', { c2: '#ffd8ff', w: 5, h: 110, a: 0.38 });
      } },
    swordsoul: { tint: '#a0c0ff',
      calm(a, ch) { if (ch(0.7)) P.fall(a, '#e0e8ff', { vy: 60, len: 6, life: 3.4 }); if (ch(0.4)) P.wind(a); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 13 : 8)) P.fall(a, ['#ffffff', '#c8d8ff'], { vy: 250, vx: -32, len: 14 });
        if (ch(c.frenzy ? 1.0 : 0.45)) P.slash(a, '#e8f0ff');
        if (ch(1.4)) P.wind(a);
        if (c.frenzy && ch(0.5)) P.ring(a, BX, BY, '#b8e0ff', { r1: 120 });
      } },
    skywolf: { tint: '#4060c0',
      calm(a, ch) { if (ch(2)) P.glint(a, '#ffffff'); if (ch(0.22)) P.shoot(a); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 3.2 : 1.8)) P.fall(a, ['#ffe0a0', '#ffffff'], { vx: -150, vy: 95, len: 18, w: 2, life: 1.4 });
        if (ch(3.5)) P.glint(a, '#c8d8ff');
        if (ch(c.frenzy ? 0.5 : 0.22)) P.ring(a, BX, BY, '#a0b8ff', { r1: 110 });
      } },
    xiadragon: { tint: '#ff90b0',
      calm(a, ch) { if (ch(0.7)) P.mist(a, '#ffd8e8', 0.08, 40, 160); if (ch(1.5)) P.orb(a, ['#ffd0a0', '#ffb0c8'], { y0: 30, h: 140 }); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 2.4 : 1.6)) P.mist(a, '#ffc0d8', c.frenzy ? 0.15 : 0.12, 20, 170);
        if (ch(c.frenzy ? 7 : 4.5)) P.orb(a, ['#ffd0a0', '#ffb0c8', '#ffffff'], { v: 20, s: c.frenzy ? 2 : 1 });
        if (ch(10)) P.fall(a, '#ffe0f0', { vy: 200, vx: -50, len: 5 });
        if (ch(0.4)) P.ring(a, 130 + R() * 150, 147, '#ffe0f0', { r1: 48, a: 0.45, yMax: 155, ry: 0.2 });
        if (c.frenzy && ch(0.6)) P.pillar(a, '#ff98c8', { c2: '#fff4ff', w: 6, h: 105, a: 0.34 });
      } },
    colossus: { tint: '#c08030',
      calm(a, ch) { if (ch(1.4)) P.steam(a); if (ch(1)) P.glint(a, '#ffd080'); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 6 : 4)) P.steam(a);
        if (ch(c.frenzy ? 11 : 7)) P.rise(a, ['#ffd060', '#ffffff'], { x: BX, spread: 75, y: 90 + R() * 60, v: 34, sx: 36, g: 60, life: 1.2 });
        if (ch(0.55)) P.ring(a, BX, BY, '#ff5020', { r1: 85, a: 0.45 });
        if (c.frenzy && ch(0.6)) P.bolt(a, '#ffd060');
      } },
    halberdsoul: { tint: '#c03020',
      calm(a, ch) { if (ch(2)) P.ash(a); if (ch(0.4)) P.wind(a); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 10 : 6)) P.rise(a, ['#ff6030', '#ffb040'], { v: 26 });
        if (ch(1.8)) P.wind(a);
        if (ch(c.frenzy ? 0.9 : 0.35)) P.slash(a, '#ff6040');
        if (ch(0.7)) P.mist(a, '#a04030', 0.09, 100, 170);
        if (c.frenzy && ch(0.75)) P.pillar(a, '#e02820', { c2: '#ffd080', w: 6, h: 120, a: 0.4 });
      } },
    yandemon: { tint: '#6020a0',
      calm(a, ch) { if (ch(1)) P.orb(a, ['#8040c0', '#501878'], { up: 6 }); if (ch(0.4)) P.fall(a, '#c0a0ff', { vy: 60, len: 6, life: 3.2 }); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 1.5 : 0.85)) P.slash(a, ['#ff3060', '#a040ff']);
        if (ch(4)) P.orb(a, ['#8040c0', '#ff3060'], { up: 10, s: c.frenzy ? 2 : 1 });
        if (ch(c.frenzy ? 9 : 5)) P.fall(a, '#e0c0ff', { vy: 230, len: 12 });
        if (c.frenzy && ch(0.5)) P.wash(a, '#801040', 0.14);
      } },
    guiao: { tint: '#2060a0',
      calm(a, ch) { if (ch(2.4)) P.bubble(a); if (ch(0.4)) P.mist(a, '#c0d8e8', 0.06, 130, 172); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 9 : 6)) P.bubble(a);
        if (ch(c.frenzy ? 38 : 28)) P.rain(a);
        if (ch(c.frenzy ? 0.45 : 0.22)) P.flash(a);
        if (ch(0.45)) P.ring(a, 180, 142, '#80d0ff', { r1: 120, a: 0.4, life: 1.8, yMax: 156, ry: 0.25 });
        if (c.frenzy && ch(0.65)) P.bolt(a, '#80e8ff');
      } },
    qianhui: { tint: '#7050a0',
      calm(a, ch) { if (ch(1.4)) P.glint(a, ['#c8e0ff', '#e8d8ff']); if (ch(0.6)) P.orb(a, '#a090d0', { up: 2 }); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 5.5 : 3)) P.shard(a, ['#e0e8ff', '#ff90c0']);
        if (ch(3)) P.orb(a, ['#a050c0', '#ffffff'], { v: 18, s: c.frenzy ? 2 : 1 });
        if (ch(0.35)) P.ring(a, BX, BY, '#e0d0ff', { r1: 100 });
        if (c.frenzy && ch(0.7)) P.wraith(a, ['#d0a0ff', '#ffb0e0'], { eye: '#ffffff' });
        if (ch(0.14)) P.wash(a, '#e8e0ff', 0.14);
      } },
    emberwyrm: { tint: '#ff2000',
      calm(a, ch, c) { if (ch(8)) P.rise(a, [...FIRE, '#fff060'], { v: 16 }); if (ch(3)) P.plop(a, c.lava); if (ch(0.6)) P.lavaJet(a, c.lava, { n: 5, sp: 70 }); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 26 : 20)) P.rise(a, [...FIRE, '#fff060'], { v: 36 }); if (ch(1.8)) P.rock(a, '#4a2010'); if (ch(6)) P.fall(a, '#ff8040', { vy: 150, vx: -20, len: 6 });
        if (ch(7)) P.plop(a, c.lava);
        if (ch(c.frenzy ? 2.0 : 1.4)) P.lavaJet(a, c.lava, { h: 55 + R() * 65, w: 5, n: 14, sp: 160, sx: 80, life: 1.3 });
        if (ch(c.frenzy ? 0.8 : 0.5)) { P.lavaJet(a, c.lava, { h: 105 + R() * 35, w: 7, n: 20, sp: 190, sx: 100, life: 1.6 }); Explore.shake = Math.max(Explore.shake, 0.24); }
      },
      burst(a, c) { for (let i = 0; i < 5; i++) P.lavaJet(a, c.lava, { x: 20 + i * 65 + R() * 25, h: 90 + R() * 40, w: 6, n: 16, sp: 180, sx: 90, life: 1.6 }); } },
    ferrylord: { tint: '#20a090',
      calm(a, ch) { if (ch(0.8)) P.orb(a, ['#40ffc0', '#a0fff0'], { y0: 60, h: 90, up: 4 }); if (ch(0.5)) P.mist(a, '#a0c8c0', 0.07, 125, 172); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 5 : 3)) P.orb(a, ['#40ffc0', '#a0fff0'], { y0: 90, h: 70, up: 14, s: c.frenzy ? 2 : 1 });
        if (ch(c.frenzy ? 2.5 : 1.4)) P.ghost(a, '#c8fff0', { sp: c.frenzy ? 2.6 : 1.8, ag: 1 });
        if (ch(1.3)) P.mist(a, '#50a898', c.frenzy ? 0.13 : 0.1, 90, 172);
        if (c.frenzy && ch(0.9)) P.wraith(a, ['#60ffd8', '#c8fff4'], { eye: '#ffffff' });
      } },
    frostfox: { tint: '#a0d8ff',
      calm(a, ch) { if (ch(3.5)) P.snow(a); if (ch(1.2)) P.flake(a, ['#ffffff', '#c8f0ff']); if (ch(1)) P.glint(a, '#c8e8ff'); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 42 : 30)) P.gust(a, 'snow', '#ffffff', { v: c.frenzy ? 160 : 120 });
        if (ch(c.frenzy ? 5 : 3)) P.flake(a, ['#ffffff', '#a8ecff'], { vx: 56, vy: 30, s: 2 });
        if (ch(0.35)) P.ring(a, BX, BY, '#c8f4ff', { r1: 95 });
        if (ch(2.5)) P.shard(a, ['#ffffff', '#a8ecff']);
        if (c.frenzy && ch(0.7)) P.pillar(a, '#80d8ff', { c2: '#ffffff', w: 5, h: 115, a: 0.36 });
      } },
    tianshu: { tint: '#40e0ff',
      calm(a, ch) { if (ch(1)) P.glint(a, '#ffd080'); if (ch(0.8)) P.steam(a); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 1.1 : 0.55)) P.beam(a, '#60f0ff', { w: c.frenzy ? 7 : 5 });
        if (ch(c.frenzy ? 8 : 5)) P.rise(a, ['#60f0ff', '#ffd060', '#ffffff'], { v: 28, life: 1.4 });
        if (ch(0.35)) P.ring(a, BX, BY, '#60f0ff', { r1: 100 });
        if (c.frenzy && ch(0.7)) P.bolt(a, '#80f0ff');
      } },
    skyblade: { tint: '#e8d890',
      calm(a, ch) { if (ch(0.8)) P.fall(a, '#fff0b8', { vy: 50, len: 7, life: 4 }); if (ch(0.6)) P.wind(a); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 14 : 10)) P.fall(a, ['#ffffff', '#ffe888'], { vy: 270, vx: -20, len: 16 });
        if (ch(c.frenzy ? 1.1 : 0.55)) P.slash(a, ['#ffffff', '#ffe888']);
        if (ch(c.frenzy ? 0.7 : 0.35)) P.beam(a, '#ffe898', { w: 4, life: 0.85 });
        if (c.frenzy && ch(0.75)) P.pillar(a, '#ffd860', { c2: '#ffffff', w: 6, h: 145, a: 0.42 });
      } },
    meteorhound: { tint: '#6030a0',
      calm(a, ch) { if (ch(2)) P.glint(a, '#ffd060'); if (ch(0.3)) P.shoot(a); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 4 : 2.4)) P.fall(a, ['#ffb0f0', '#ffd060'], { vx: -170, vy: 115, len: 20, w: 2, life: 1.3 });
        if (ch(0.8)) P.rock(a, '#3a2050');
        if (ch(0.35)) P.ring(a, 60 + R() * 200, 164, '#ffd060', { r1: 58, a: 0.45 });
        if (c.frenzy && ch(0.35)) P.wash(a, '#7030b0', 0.15);
      } },
    wargeneral: { tint: '#a01010',
      calm(a, ch) { if (ch(2)) P.ash(a); if (ch(0.5)) P.mist(a, '#8a5a48', 0.06, 120, 170); },
      rage(a, ch, c) {
        if (ch(1.1)) P.ring(a, BX, BY, '#ff4030', { r1: 140, a: 0.45, life: 1.4 });
        if (ch(c.frenzy ? 9 : 5.5)) P.rise(a, ['#ff3020', '#ff8040'], { v: 24 });
        if (ch(c.frenzy ? 1.0 : 0.45)) P.slash(a, '#ff5030');
        if (c.frenzy && ch(0.8)) P.pillar(a, '#c81818', { c2: '#ffb080', w: 6, h: 120, a: 0.4 });
      } },
    luanbird: { tint: '#ff9030',
      calm(a, ch) { if (ch(1.0)) P.feather(a, ['#ffb050', '#ffe060']); if (ch(1.2)) P.orb(a, '#ffd060', { up: 4 }); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 8 : 4.5)) P.feather(a, ['#ff6020', '#ffb040', '#ffe060', '#ffffff']);
        if (ch(c.frenzy ? 14 : 8)) P.rise(a, ['#ffb040', '#fff0a0'], { v: 28 });
        if (ch(0.4)) P.ring(a, BX, BY, '#ffd060', { r1: 105 });
        if (c.frenzy && ch(0.8)) P.pillar(a, '#ff9020', { c2: '#fff8c8', w: 6, h: 135, a: 0.38 });
      } },
    deepwhale: { tint: '#103060',
      calm(a, ch) { if (ch(2)) P.bubble(a); if (ch(0.6)) P.orb(a, '#a0f0ff', { y0: 20, h: 140, up: 1 }); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 12 : 7)) P.bubble(a);
        if (ch(c.frenzy ? 1.0 : 0.6)) P.ring(a, BX, BY, '#a0f0ff', { r1: 165, a: 0.36, life: 1.6 });
        if (ch(3)) P.orb(a, '#a0f0ff', { y0: 20, h: 140, up: 2, s: c.frenzy ? 2 : 1 });
        if (c.frenzy && ch(0.5)) P.beam(a, '#58c8ff', { w: 5, a: 0.25 });
      } },
    wuxiang: { tint: '#e0e0ff',
      calm(a, ch) { if (ch(1.6)) P.glint(a, '#ffffff'); if (ch(0.4)) P.shard(a, '#f0f0ff'); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 8 : 4.5)) P.shard(a, ['#ffffff', '#c8c8e0']);
        if (ch(0.35)) P.ring(a, BX, BY, '#ffffff', { r1: 115 });
        if (c.frenzy && ch(0.7)) P.beam(a, '#e0e8ff', { w: 4, life: 0.75 });
        if (ch(0.15)) P.wash(a, '#ffffff', 0.2);
      } },
    bellsoul: { tint: '#ffb020',
      calm(a, ch) { if (ch(0.45)) P.mist(a, '#ffffff', 0.08, 30, 150); if (ch(0.1)) P.flash(a); },
      rage(a, ch, c) {
        if (ch(c.frenzy ? 0.9 : 0.5)) P.flash(a);
        if (ch(c.frenzy ? 1.5 : 0.6)) P.bolt(a, '#ffec68');
        if (ch(0.9)) P.ring(a, BX, BY, '#ffe080', { r1: 175, a: 0.48, life: 1.5 });
        if (ch(0.6)) P.mist(a, '#fff4d0', 0.1, 20, 160);
      } },
    shazuo: { tint: '#e0b860',
      calm(a, ch) { if (ch(5)) P.sand(a); },
      rage(a, ch) { if (ch(30)) P.gust(a, 'sand', SAND, { vy: 8 }); if (ch(0.3)) P.ring(a, BX, BY, '#f8dc80', { r1: 80 }); } },
    shaci: { tint: '#e0b860',
      calm(a, ch) { if (ch(5)) P.sand(a); if (ch(0.2)) P.ring(a, BX, BY, '#fff0c0', { r1: 60, a: 0.3 }); },
      rage(a, ch) { if (ch(26)) P.gust(a, 'sand', SAND, { vy: 6 }); if (ch(0.5)) P.ring(a, BX, BY, '#f8dc80', { r1: 100 }); if (ch(0.1)) P.wash(a, '#fff4d0', 0.14); } },
    shalai: { tint: '#e0b860',
      calm(a, ch) { if (ch(5)) P.sand(a); if (ch(0.6)) P.glint(a, '#fff0b0'); },
      rage(a, ch) { if (ch(28)) P.gust(a, 'sand', SAND, { vy: 10 }); if (ch(2)) P.glint(a, '#fff0b0'); if (ch(0.3)) P.ring(a, BX, BY, '#f8dc80', { r1: 90 }); } },
    sisui: { tint: '#9a78f0',
      calm(a, ch) { if (ch(6)) P.sand(a); if (ch(0.3)) P.ring(a, 160, 90, '#fff0c0', { r1: 120, a: 0.3, life: 2 }); },
      rage(a, ch) { if (ch(20)) P.rise(a, SAND, { y: 176, v: 60, sx: 4, life: 3.2 }); if (ch(0.8)) P.ring(a, 160, 90, '#fff0c0', { r1: 170, a: 0.4, life: 2 }); if (ch(0.15)) P.wash(a, '#fff8e0', 0.16); } },
    shisuilong: { tint: '#c8b078',
      calm(a, ch) { if (ch(0.9)) P.feather(a, ['#e8e0c8', '#c8b078', '#fff4dc']); if (ch(4)) P.sand(a); },
      rage(a, ch) { if (ch(5)) P.feather(a, ['#e8e0c8', '#c8b078', '#fff4dc']); if (ch(18)) P.gust(a, 'sand', SAND, { vy: 8 }); if (ch(0.4)) P.ring(a, BX, BY, '#e8d8a8', { r1: 110 }); } },
  };

  const key = (b) => (b && b.d && b.d.echo) || (b && b.id);
  const prof = (b) => (b && b.boss && T[key(b)]) || null;
  const live = () => { const r = Explore.run, b = r && r.battle; return r && !r.arena && b && b.boss && !(b.d && b.d.arena) && b.hp > 0 ? b : null; };
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

  const isFrenzy = (b) => !!(b && ((b.ph113 && b.ph113.n >= 2) || b.hp / b.hpMax < 0.24 || b.charging || (b.k72 && b.k72.cur && b.k72.cur.left > 0) || (b.ph113 && b.ph113.cur && b.ph113.cur.left > 0)));

  // —— 每一格畫面：產生粒子 ——
  function spawn(dt) {
    const b = live(), T0 = prof(b);
    if (!T0) return;
    const L = Explore.parts;
    let mine = 0; for (const p of L) if (p.b55) mine++;
    const add = (o) => { if (mine < CAP) { mine++; L.push(Object.assign({ t: 0, vx: 0, vy: 0, b55: 1 }, o)); } };
    const ch = (rate) => R() < rate * dt;
    const frenzy = isFrenzy(b);
    const rage = b.hp / b.hpMax < RAGE || frenzy;
    const fd = Explore.floorDef(), c = { lava: lavaY(fd && fd.id), frenzy };
    if (rage && !b.rage55) {   // 剛跨過四成或進入暴走：震一下、從頭目身上擴散一圈
      b.rage55 = true;
      Explore.shake = Math.max(Explore.shake, 0.45);
      P.ring(add, BX, BY, T0.tint, { r1: 190, a: 0.7, life: 1.4 });
      P.wash(add, T0.tint, 0.22);
      if (T0.burst) try { T0.burst(add, c); } catch (e) { Dbg.err(e); }
      Explore.mon(b.id, 'rage');
    }
    try { (rage ? T0.rage : T0.calm)(add, ch, c); } catch (e) { Dbg.err(e); }
  }
  // 背景圖裡岩漿河的高度（找最亮的那一段橘色；找不到就用 126）
  const LAVA = {};
  function lavaY(fid) {
    if (!fid) return 126;
    if (LAVA[fid] != null) return LAVA[fid];
    let y0 = 126;
    try {
      const c = Explore.bgFor(fid).c, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      for (let y = 40; y < c.height; y++) {
        let s = 0; for (let x = 0; x < c.width; x += 4) { const i = (y * c.width + x) * 4; if (d[i] > 200 && d[i + 1] > 90 && d[i + 2] < 90) s++; }
        if (s > c.width / 12) { y0 = y; break; }
      }
    } catch (e) { Dbg.err(e); }
    return (LAVA[fid] = y0 + 1);
  }

  // —— 畫新的粒子 ——
  function draw(g, p, life) {
    const x = Math.round(p.x), y = Math.round(p.y);
    switch (p.k) {
      case 'b55rise': g.globalAlpha = Math.max(0, 1 - life); g.fillStyle = p.c; g.fillRect(x, y, 1, 2); return true;
      case 'b55ghost': {
        // 平常慢飄；低血量躁動（p.ag）時高頻抖動、雙眼發紅、拖出鬼火殘影
        const freq = p.ag ? 14 : 1.7, amp = p.ag ? 4 : 6;
        const sx = x + Math.round(Math.sin(p.t * freq + p.ph) * amp), sy = y + Math.round(Math.sin(p.t * (p.ag ? 19 : 2.3) + p.ph) * (p.ag ? 3 : 2)), w = Math.floor(p.t * (p.ag ? 10 : 4) + p.ph) % 2;
        const a0 = Math.sin(Math.min(1, life) * Math.PI) * (p.ag ? 0.78 : 0.55);
        if (p.ag) { g.globalAlpha = a0 * 0.35; g.fillStyle = p.c; g.fillRect(sx - Math.sign(p.vx) * 4, sy + 1, 5, 4); }
        g.globalAlpha = a0; g.fillStyle = p.c;
        g.fillRect(sx + 1, sy, 3, 1); g.fillRect(sx, sy + 1, 5, 4);
        g.fillRect(sx + (w ? 0 : 1), sy + 5, 1, 1); g.fillRect(sx + 2, sy + 5, 1, 1); g.fillRect(sx + (w ? 4 : 3), sy + 5, 1, 1);
        g.fillStyle = p.ag ? '#ff2a2a' : '#10201a'; g.fillRect(sx + 1, sy + 2, 1, 1); g.fillRect(sx + 3, sy + 2, 1, 1);
        return true;
      }
      case 'b55wraith': Env201.wraith(g, x, y + Math.round(Math.sin(p.t * 8 + p.ph) * 4), p.vx >= 0 ? 1 : -1, p.c, p.eye || '#ff2828', p.t, Math.sin(Math.min(1, life) * Math.PI) * 0.72); return true;   // 暴走時掠過背景的巨型怨靈幻影
      case 'b55pillar': {   // 暴走背景沖天能量光柱（鬼火柱、劍柱、血煞柱、冰柱等）
        const env = Math.sin(Math.min(1, life) * Math.PI), h = Math.round(p.h * env);
        if (h > 1) Env201.pillar(g, x, y, Math.max(2, p.w * env), h, p.c, p.c2 || '#ffffff', p.t, p.a * 1.4 * env);
        return true;
      }
      case 'b55flake': {
        // 玄霜木后六角像素雪花結晶
        const sx = x + Math.round(Math.sin(p.t * 3 + p.ph) * 4), a0 = Math.sin(Math.min(1, life) * Math.PI) * 0.9;
        g.globalAlpha = a0; g.fillStyle = p.c;
        if (p.s >= 2) { g.fillRect(sx - 2, y, 5, 1); g.fillRect(sx, y - 2, 1, 5); g.fillRect(sx - 1, y - 1, 3, 3); }
        else { g.fillRect(sx - 1, y, 3, 1); g.fillRect(sx, y - 1, 1, 3); }
        return true;
      }
      case 'b55bolt': {
        // 暴走背景閃電折線
        const L = [[x, 0]];
        for (let i = 0; i < 6; i++) { const q = L[i]; L.push([q[0] + (Math.sin(p.sd + i * 7.3) > 0 ? 1 : -1) * (4 + (i % 3) * 3), q[1] + 28]); }
        g.save(); g.globalCompositeOperation = 'lighter'; Env201.bolt(g, L, p.c, (1 - life) * 0.85, 4); g.restore();
        return true;
      }
      case 'b55orb': {
        const f = 0.6 + 0.4 * Math.sin(p.t * 6 + p.ph), s = p.s || 1, sx = x + Math.round(Math.sin(p.t * 1.3 + p.ph) * 3);
        g.globalAlpha = Math.sin(Math.min(1, life) * Math.PI) * 0.25 * f; g.fillStyle = p.c; g.fillRect(sx - 1 - s, y - 1 - s, 3 + 2 * s, 3 + 2 * s);
        g.globalAlpha = Math.sin(Math.min(1, life) * Math.PI) * 0.9 * f; g.fillRect(sx - (s > 1 ? 1 : 0), y - (s > 1 ? 1 : 0), s > 1 ? 3 : 2, s > 1 ? 3 : 2);
        return true;
      }
      case 'b55fall': {
        const n = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / n, uy = p.vy / n, a = Math.min(1, (1 - life) * 4);
        g.fillStyle = p.c;
        for (let i = 0; i < p.len; i++) { g.globalAlpha = a * (1 - i / p.len) * 0.85; g.fillRect(Math.round(p.x - ux * i), Math.round(p.y - uy * i), p.w, p.w); }
        return true;
      }
      case 'b55ring': {
        const rr = p.r0 + (p.r1 - p.r0) * life, n = Math.max(16, Math.round(rr * 1.6));
        g.globalAlpha = p.a * (1 - life); g.fillStyle = p.c;
        for (let i = 0; i < n; i++) { const q = (i / n) * Math.PI * 2, yy = Math.round(p.y + Math.sin(q) * rr * (p.ry || 0.55)); if (!p.yMax || yy < p.yMax) g.fillRect(Math.round(p.x + Math.cos(q) * rr), yy, 1, 1); }   // yMax：水波不畫到岸上
        return true;
      }
      case 'b55rock': g.globalAlpha = 1; g.fillStyle = p.c; g.fillRect(x, y, 3, 2); g.fillStyle = '#ff8040'; g.fillRect(x, y, 1, 1); return true;
      case 'b55feather': {
        const sx = x + Math.round(Math.sin(p.t * 2 + p.ph) * 5), f = Math.floor(p.t * 4 + p.ph) % 2;
        g.globalAlpha = Math.min(1, (1 - life) * 5) * 0.95; g.fillStyle = p.c;
        if (f) g.fillRect(sx, y, 3, 1); else { g.fillRect(sx, y, 2, 1); g.fillRect(sx + 1, y + 1, 2, 1); }
        return true;
      }
      case 'b55slash': {
        const a = (1 - life), ca = Math.cos(p.ang), sa = Math.sin(p.ang);
        g.fillStyle = p.c;
        for (let i = -p.len / 2; i < p.len / 2; i += 1) { g.globalAlpha = a * (1 - Math.abs(i) / (p.len / 2)) * 0.9; g.fillRect(Math.round(p.x + ca * i), Math.round(p.y + sa * i), 2, 1); }
        return true;
      }
      case 'b55beam': Env201.beam(g, x, p.w, p.c, Math.sin(life * Math.PI) * p.a); return true;
      case 'b55shard': {
        const f = Math.floor(p.t * 6 + p.ph) % 3;
        g.globalAlpha = Math.min(1, (1 - life) * 4) * 0.85; g.fillStyle = p.c;
        if (f === 0) g.fillRect(x, y, 1, 3); else if (f === 1) g.fillRect(x, y + 1, 3, 1); else { g.fillRect(x, y, 1, 1); g.fillRect(x + 1, y + 1, 1, 1); g.fillRect(x + 2, y + 2, 1, 1); }
        return true;
      }
      case 'b55wash': g.globalAlpha = p.a * (1 - life); g.fillStyle = p.c; g.fillRect(0, 0, 320, 180); return true;
      case 'b55plop': {   // 岩漿冒泡：鼓起來、破掉、濺兩滴
        const k = life;
        g.globalAlpha = 1;
        if (k < 0.55) { const h = Math.round(Math.sin(k / 0.55 * Math.PI / 2) * 3); g.fillStyle = '#ff9a30'; g.fillRect(x - 2, y - h, 5, h + 1); g.fillStyle = '#ffe080'; g.fillRect(x - 1, y - h, 2, 1); }
        else { const q = (k - 0.55) / 0.45, dy = Math.round(Math.sin(q * Math.PI) * 6); g.globalAlpha = 1 - q; g.fillStyle = '#ffb040'; g.fillRect(x - 3 - Math.round(q * 3), y - dy, 1, 1); g.fillRect(x + 3 + Math.round(q * 3), y - dy, 1, 1); g.fillStyle = '#c84010'; g.fillRect(x - 2, y, 5, 1); }
        return true;
      }
      case 'b55jet': {   // 岩漿柱：衝上去再落下
        const h = Math.round(p.h * Math.sin(Math.min(1, life) * Math.PI));
        if (h > 0) Env201.jet(g, x, y, p.w, h, p.t);
        return true;
      }
      case 'b55glow': Env201.glow(g, x, y, Math.max(6, p.r), Math.sin(Math.min(1, life) * Math.PI) * 0.22); return true;   // 噴發時把附近照亮
      case 'b55lava': {   // 噴出來的岩漿團，落回岩漿河就消失
        if (p.vy > 0 && p.y > p.y0 + 1) { p.t = p.life; return true; }
        g.globalAlpha = 1; g.fillStyle = p.vy < 0 ? '#ffd060' : '#ff7a20';
        const s = p.big ? 3 : 2; g.fillRect(x, y, s, s);
        if (p.big) { g.fillStyle = '#fff0a0'; g.fillRect(x, y, 1, 1); }
        return true;
      }
    }
    return false;
  }

  // —— 戰場底色（畫在背景上、人物後面）與生命低時的畫面邊緣（畫在最上面） ——
  function veil(g, b, T0, t, rage) {
    const [cr, cg, cb] = rgb(T0.tint);
    g.globalAlpha = rage ? 0.09 + 0.04 * Math.sin(t * 3) : 0.045;
    g.fillStyle = `rgb(${cr},${cg},${cb})`; g.fillRect(0, 0, 320, 180);
    g.globalAlpha = 1;
  }
  function edge(g, T0, t, frenzy, b) {
    const [cr, cg, cb] = rgb(T0.tint), k = (frenzy ? 0.82 : 0.6) + (frenzy ? 0.38 : 0.4) * Math.sin(t * (frenzy ? 6.5 : 4));
    g.save();
    for (let i = 0; i < 4; i++) {
      g.globalAlpha = ((frenzy ? 0.22 : 0.16) - i * 0.038) * k; g.fillStyle = `rgb(${Math.round(cr * 0.65)},${Math.round(cg * 0.45)},${Math.round(cb * 0.45)})`;
      const w = (frenzy ? 4 : 3) + i * 3;
      g.fillRect(0, 0, 320, w); g.fillRect(0, 180 - w, 320, w); g.fillRect(0, 0, w, 180); g.fillRect(320 - w, 0, w, 180);
    }
    // 玄霜木后低血量／暴走時畫面四角結霜
    if (b && b.id === 'frostfox') Env201.frost(g, (frenzy ? 0.62 : 0.4) * k);
    g.restore();
  }

  if (typeof Explore !== 'undefined') {
    const am0 = Layers.below('Explore.ambient', 'v55env', Explore);
    Layers.add('Explore.ambient', 'v55env', function (f, fx, dt) {
      if (am0) am0.apply(this, arguments);
      if (!Explore.headless) try { spawn(dt); } catch (e) { Dbg.err(e); }
    }, Explore);
    const dp0 = Layers.below('Explore.drawPart', 'v55env', Explore);
    Layers.add('Explore.drawPart', 'v55env', function (g, p, life) {
      if (p && p.k && p.k.startsWith('b55') && draw(g, p, life)) return;
      if (dp0) return dp0.apply(this, arguments);
    }, Explore);
    // 底色：讓它排在粒子最前面（背景上、其他粒子和人物之下）
    const sp0 = Layers.below('Explore.spawnFx', 'v55env', Explore);
    Layers.add('Explore.spawnFx', 'v55env', function (fx, dt) {
      const out = sp0.apply(this, arguments);
      const b = live(), T0 = prof(b), L = Explore.parts;
      const i = L.findIndex((p) => p.k === 'b55veil');
      if (i >= 0) L.splice(i, 1);
      if (T0) L.unshift({ k: 'b55veil', x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 9 });
      return out;
    }, Explore);
    const dv0 = draw;
    draw = function (g, p, life) {
      if (p.k === 'b55veil') { const b = live(), T0 = prof(b); if (T0) veil(g, b, T0, Explore.t, b.hp / b.hpMax < RAGE); return true; }
      return dv0(g, p, life);
    };
    const dr0 = Layers.below('Explore.draw', 'v55env', Explore);
    Layers.add('Explore.draw', 'v55env', function (g) {
      const out = dr0.apply(this, arguments);
      try { const b = live(), T0 = prof(b); if (T0) { const fr = isFrenzy(b); if (b.hp / b.hpMax < RAGE || fr) edge(g, T0, Explore.t, fr, b); } } catch (e) { Dbg.err(e); }
      return out;
    }, Explore);
  }
  return { T, P, RAGE };
})();

;
// ===== [v57boss.js] 頭目戰場大小位置與巨獸造型 =====
// ============================================================
//  v57：頭目在戰場上的大小與造型
//  ・每隻頭目照牠的樣子定戰場上的大小：越後面的頭目越大，前期的頭目也稍微放大
//  ・巨獸類只露出一部分：燼心地龍從岩漿裡探出頭和爪子（身體藏在岩漿裡）
//  ・圖鑑、擊倒卡、劇情頭像照舊畫全身（MonArt.sprite 走原本的造型）
//  ・像素顆粒和夥伴一樣：貼圖邊長 s 像素，畫面上放大 2 倍
//  （載入順序：放在 v56 那幾個檔案後面；explore.js、v39mfx.js、v43mon.js 有讀 BOSS57 的地方）
// ============================================================
const BOSS57 = {
  // s：貼圖邊長（原本一律 40）
  // form：戰場專用造型（MON_DRAW 的名字）；x：貼圖中心；foot：貼圖底邊；hit：[中心 x, 中心 y, 高]（招式打在哪裡）
  // top：頭頂（血條、台詞泡泡）；mouth：嘴（吐息從這裡出來）；lunge：撲上來、閃開時移動的比例；ground：飛行造型但貼著地
  T: {
    // —— 一周目 ——
    lavagolem: { s: 50 },
    zombieking: { s: 46 },
    blackfox: { s: 50 },
    // —— 傳說頭目 ——
    colossus: { s: 60 },
    swordsoul: { s: 50 },
    skywolf: { s: 54 },
    yandemon: { s: 56 },
    halberdsoul: { s: 56 },
    xiadragon: { s: 60 },
    // —— 二周目 ——
    guiao: { s: 76, form: 'turtle57', x: 250, foot: 180, hit: [206, 104, 110], top: 32, mouth: [178, 112], lunge: 0.3, noShadow: true, glow: 120, bar: 90 },
    qianhui: { s: 60 },
    // —— 三周目深層 ——
    tianshu: { s: 64 },
    emberwyrm: { s: 72, form: 'wyrm57', x: 256, foot: 180, hit: [216, 94, 104], top: 40, mouth: [180, 94], lunge: 0.35, noShadow: true, glow: 110, bar: 84 },
    skyblade: { s: 66 },
    deepwhale: { s: 80, form: 'whale57', x: 246, foot: 182, hit: [230, 98, 120], top: 30, mouth: [180, 106], lunge: 0.3, noShadow: true, glow: 130, bar: 96 },
    frostfox: { s: 60 },
    luanbird: { s: 66 },
    meteorhound: { s: 62 },
    ferrylord: { s: 62 },
    wargeneral: { s: 66 },
    wuxiang: { s: 64 },
    bellsoul: { s: 66, ground: true },
    // —— 最終祕境 ——
    shazuo: { s: 62, top: 30 }, shaci: { s: 62, x: 242 }, shalai: { s: 62, x: 240, top: 28 },
    sisui: { s: 68, form: 'fin_keeper', forms: ['fin_keeper', 'fin_keeper2', 'fin_keeper3'], x: 239, top: 22, ground: true, lunge: 0.4 },   // v248：三個型態各一張（art-12 的 v248sisui）
    shisuilong: { s: 74, ground: true },
  },
  // 底部固定的頭目（半身泡在水裡、熔岩裡，或整座插在地上）：撲擊、閃躲、前搖、受擊都只有上半身傾過去，底部留在原地
  ROOT: { lavagolem: 1, guiao: 1, emberwyrm: 1, deepwhale: 1, xiadragon: 1, skyblade: 1, frostfox: 1, tianshu: 1, shisuilong: 1, shalai: 1 },
  // 本來就飄在空中的頭目：動作時可以上下移動。其他的都站在地上，動作時腳不離地
  AIR: { bellsoul: 1, meteorhound: 1, wuxiang: 1, qianhui: 1, ferrylord: 1 },
  // 水裡的頭目前面有石台的場地：[石台上緣]。身體和水波只畫到這條線，不蓋到地上
  SHORE: { xiadragon: ['w3', 155], guiao: ['gx3', 156], deepwhale: ['gx5', 156] },
  shore(id) { const S = BOSS57.SHORE[id]; if (!S) return null; const fd = Explore.floorDef && Explore.run ? Explore.floorDef() : null; return fd && fd.id === S[0] ? S[1] : null; },
  // 以 foot 這條水平線為軸，把上面 h 高的地方往旁邊推 d 格
  lean(g, d, foot, h) { const k = d / (h * 0.8); g.transform(1, 0, -k, 1, k * foot, 0); },
  _c: {},
  get(id) {
    if (BOSS57._c[id]) return BOSS57._c[id];
    const T = BOSS57.T[id] || {}, s = T.s || 40, w = s * 2;
    const x = T.x != null ? T.x : Math.round(Math.min(240 + Math.max(0, w - 80) * 0.15, 326 - w / 2));
    const foot = T.foot != null ? T.foot : 166;
    const o = {
      s, w, x, foot, form: T.form || null, ground: !!T.ground, lunge: T.lunge != null ? T.lunge : 1, noShadow: !!T.noShadow,
      cx: T.hit ? T.hit[0] : x, cy: T.hit ? T.hit[1] : foot - w / 2, h: T.hit ? T.hit[2] : w,
      top: T.top != null ? T.top : foot - w, mouth: T.mouth || null,
      bar: T.bar || Math.min(104, Math.max(36, Math.round(w * 0.8))), glow: T.glow || Math.min(w, 116), at: T.at || {},   // at：登場演出要對準的地方（眼睛、手上的燈），畫面座標
    };
    return (BOSS57._c[id] = o);
  },
};

(function () {
  if (typeof MON_DRAW === 'undefined' || typeof MonPix === 'undefined') return;
  const qb = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
  const wv = (o, k) => MonArt.wv(o, k);   // 循環動作的波（說明在 art-04.js 的 MonArt.wv）
  // 姿勢自己畫：先關掉 v43 的整體變形
  const posed = (fn) => function (P, f, d) {
    const pose = P._pose || 'idle';
    P._pose = 'idle';
    try { fn(P, f, pose, d); } finally { P._pose = pose; }
  };
  // 沿二次曲線排橢圓，畫成粗細漸變的身體；side：往法線方向偏移（正＝曲線前進方向的右手邊）
  const tube = (P, x0, y0, cx, cy, x1, y1, r0, r1, L, n = 20, side = 0, ry = 0.92) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      let x = qb(x0, cx, x1, t), y = qb(y0, cy, y1, t);
      if (side) { const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy), m = Math.hypot(dx, dy) || 1; x += -dy / m * side * r; y += dx / m * side * r; }
      P.e(x, y, r, r * ry, L);
    }
  };
  // 把某條線（設計座標 v）以下的格子清掉：巨獸的身體沉進背景的岩漿、海水裡
  const cutBelow = (P, v) => {
    const m = Math.round((P.S - P.k * 24) / 2), y0 = Math.max(0, Math.round(m + v * P.k));
    for (let y = y0; y < P.S; y++) for (let x = 0; x < P.S; x++) P.g[y * P.S + x] = null;
  };
  // 曲線上的點、切線、法線（法線＝前進方向的右手邊）
  const onQ = (x0, y0, cx, cy, x1, y1, t) => {
    const x = qb(x0, cx, x1, t), y = qb(y0, cy, y1, t);
    const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy), m = Math.hypot(dx, dy) || 1;
    return { x, y, tx: dx / m, ty: dy / m, nx: -dy / m, ny: dx / m };
  };

  // ====================================================================
  //  燼心地龍：東方龍。鹿角、長鬚、火焰鬃毛，爪中握著一顆燃燒的「燼心」
  // ====================================================================
  // 龍頭（朝左）：ox,oy＝後腦與下顎的軸心，s＝縮放，tl＝低頭角度，jaw＝張嘴 0～1
  function wyrmHead(P, ox, oy, s, tl, jaw, o = {}) {
    const c = Math.cos(tl), sn = Math.sin(tl);
    const T = (x, y) => [ox + (x * c - y * sn) * s, oy + (x * sn + y * c) * s];
    const ja = -jaw * 0.62, jc = Math.cos(ja), jsn = Math.sin(ja), hjx = 0.4, hjy = 0.5;
    const J = (x, y) => { const dx = x - hjx, dy = y - hjy; return T(hjx + dx * jc - dy * jsn, hjy + dx * jsn + dy * jc); };
    const tri = (M, a, b, d, L, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]), C = M(d[0], d[1]); P.t(A[0], A[1], B[0], B[1], C[0], C[1], L, ns); };
    const ln = (M, a, b, L, w, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]); P.l(A[0], A[1], B[0], B[1], L, w * s, ns); };
    const el = (M, a, rx, ry, L, ns) => { const A = M(a[0], a[1]); P.e(A[0], A[1], rx * s, ry * s, L, ns); };
    const crv = (M, a, b, d, w, L, ns, n = 9) => {
      let p = M(a[0], a[1]);
      for (let i = 1; i <= n; i++) { const t = i / n, q = M(qb(a[0], b[0], d[0], t), qb(a[1], b[1], d[1], t)); P.l(p[0], p[1], q[0], q[1], L, Math.max(0.35, w * (1 - t * 0.55)) * s, ns); p = q; }
    };
    const wf = o.wf || 0, FL = o.water ? ['n', 'q'] : ['E', 'W'];
    if (o.fin) {
      // 蛟：沒有鹿角，後腦長著扇形的鰭
      tri(T, [0.8, -1.8], [2.4, -1.0], [4.4, -4.2], 'f');
      tri(T, [0.0, -2.0], [2.2, -0.4], [5.6, -3.0 - wf * 0.3], 'f'); tri(T, [1.2, -0.4], [2.0, 1.4], [5.8, 0.8 + wf * 0.3], 'f');
      ln(T, [0.8, -1.4], [5.0, -2.8], 'b', 0.25, true); ln(T, [1.4, -0.4], [5.2, -0.9], 'b', 0.25, true); ln(T, [1.5, 0.5], [5.2, 0.8], 'b', 0.25, true);
    } else {
      // 遠側的角（暗一點）
      crv(T, [1.2, -1.9], [3.8, -3.3], [6.6, -5.0], 0.85, 'j');
      if (!o.small) { ln(T, [3.2, -3.0], [3.6, -5.4], 'j', 0.55); ln(T, [5.3, -4.3], [6.1, -6.5], 'j', 0.5); }
      // 後腦的火焰鬃毛
      tri(T, [-0.4, -2.1], [1.6, -1.2], [4.0, -4.6], 'm'); tri(T, [0.8, -1.4], [2.2, 0.0], [5.4, -2.2 + wf * 0.3], 'm');
      tri(T, [1.6, -0.2], [2.2, 1.4], [5.2, 0.8 - wf * 0.3], 'm'); tri(T, [1.2, 0.8], [1.4, 2.2], [3.8, 2.8], 'm');
      tri(T, [0.6, -1.6], [1.8, -0.6], [3.2, -3.4], 'w', true); tri(T, [1.4, -0.6], [2.0, 0.6], [4.0, -0.8], 'w', true);
    }
    // 嘴裡（張嘴時才看得到）
    if (jaw > 0.05) {
      const u0 = T(-6.6, 0.55), u1 = T(0.6, 0.35), l0 = J(-6.3, 0.8), l1 = J(0.6, 0.6);
      P.t(u0[0], u0[1], u1[0], u1[1], l0[0], l0[1], 'r').t(u1[0], u1[1], l0[0], l0[1], l1[0], l1[1], 'r');
      if (o.fire) { const g0 = T(-0.8, 0.9), g1 = J(-2.6, 1.0); P.e((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, 1.5 * s, 0.9 * s, FL[0], true).e((g0[0] + g1[0]) / 2 - 1.6 * s, (g0[1] + g1[1]) / 2, 1.0 * s, 0.6 * s, FL[1], true); }
    }
    // 下顎與下排牙
    tri(J, [0.9, 0.3], [-6.4, 0.85], [-0.4, 2.3], 'h'); el(J, [-2.6, 1.35], 2.5, 0.8, 'h'); el(J, [-5.6, 1.1], 1.0, 0.55, 'h');
    if (!o.small) for (const x of [-5.0, -3.8, -2.6]) tri(J, [x - 0.3, 0.9], [x + 0.3, 0.9], [x, 0.15], 't', true);
    tri(J, [-6.2, 0.95], [-5.6, 0.95], [-5.9, -0.2], 't', true);
    // 頭骨、上顎、鼻頭
    el(T, [-0.8, -0.7], 3.0, 2.2, 'a');
    tri(T, [-1.0, -2.4], [-6.9, -1.45], [-1.0, 0.8], 'a'); tri(T, [-6.9, -1.45], [-7.5, 0.4], [-1.0, 0.8], 'a');
    el(T, [-6.7, -0.75], 1.25, 1.0, 'a');
    ln(T, [-7.3, 0.35], [-1.2, 0.65], 'b', 0.35);                     // 上唇的線
    if (!o.small) for (const x of [-5.6, -4.5, -3.4, -2.3]) tri(T, [x - 0.28, 0.5], [x + 0.28, 0.5], [x, 1.15], 't', true);
    tri(T, [-6.7, 0.4], [-6.0, 0.4], [-6.3, 1.9], 't', true);          // 獠牙
    { const n = T(-7.15, -1.15); P.d(n[0] - 0.3 * s, n[1] - 0.25 * s, 'b', 0.7 * s, 0.5 * s); }   // 鼻孔
    // 眉骨、額上的棘
    ln(T, [-4.6, -2.05], [-0.4, -3.0], 'b', 1.0);
    tri(T, [-2.4, -2.7], [-0.8, -3.0], [-0.4, -4.5], 'a'); if (!o.small) tri(T, [-4.2, -2.3], [-3.2, -2.5], [-3.4, -3.5], 'a');
    // 眼睛
    if (o.shut) ln(T, [-3.4, -1.45], [-1.7, -1.75], 'o', 0.45);
    else { el(T, [-2.55, -1.6], 0.95, 0.55, 'e', true); const p = T(-2.75, -2.0); P.d(p[0], p[1], 'o', Math.max(0.35, 0.35 * s), Math.max(0.6, 0.85 * s)); }
    // 腮邊的鰭
    if (!o.small) tri(T, [0.4, 0.3], [3.0, -0.3], [1.6, 1.5], 'b');
    if (o.fin) {
      // 蛟：額上一支往後彎的獨角
      crv(T, [-0.9, -2.6], [1.0, -4.5], [3.6, -5.1], 0.85, 'k');
    } else {
      // 近側的角：鹿角形，分兩個叉
      crv(T, [0.7, -2.3], [3.2, -3.9], [7.2, -6.2], 1.0, 'k');
      ln(T, [2.7, -3.4], [2.5, -6.4], 'k', 0.7); ln(T, [5.0, -4.9], [5.5, -7.6], 'k', 0.6); ln(T, [7.2, -6.2], [8.3, -5.5], 'k', 0.5);
    }
    // 龍鬚
    const WH = o.wh || 'm';
    crv(T, [-6.7, -0.1], [-10.4, 1.4], [-8.8 + wf * 0.4, 5.9 + wf * 0.5], 0.5, WH, true, 12);
    if (!o.small) crv(T, [-5.9, 0.35], [-8.1, 3.0], [-5.6 + wf * 0.3, 5.5 + wf * 0.4], 0.42, WH, true, 10);
    // 下巴的火鬚（蛟是小鰭）
    if (o.fin) { tri(J, [-1.6, 1.9], [-0.2, 1.9], [-1.0, 3.6], 'f'); tri(J, [-0.4, 1.7], [0.9, 1.3], [0.6, 3.2], 'f'); }
    else { tri(J, [-1.9, 2.0], [-0.4, 2.0], [-1.4 - wf * 0.2, 4.6], 'm'); tri(J, [-0.6, 1.8], [0.8, 1.4], [0.3, 4.0], 'm'); }
    // 吐火（蛟吐水）
    if (o.breath) {
      const m0 = T(-7.0, 0.9);
      P.t(m0[0], m0[1] - 0.8 * s, m0[0], m0[1] + 0.9 * s, m0[0] - 5.4 * s, m0[1] - 1.4 * s, FL[1], true);
      P.t(m0[0], m0[1] - 0.8 * s, m0[0], m0[1] + 0.9 * s, m0[0] - 5.0 * s, m0[1] + 2.4 * s, FL[1], true);
      P.e(m0[0] - 2.6 * s, m0[1] + 0.2 * s, 2.4 * s, 1.5 * s, FL[1], true).e(m0[0] - 2.0 * s, m0[1] + 0.2 * s, 1.5 * s, 0.9 * s, FL[0], true);
    }
  }
  // 鬃毛一路長到脖子：沿曲線背上排火焰棘
  function wyrmMane(P, Q, n, r0, r1, wf, from = 0.08, to = 0.86) {
    for (let i = 0; i < n; i++) {
      const t = from + (to - from) * i / Math.max(1, n - 1), p = onQ(...Q, t), r = r0 + (r1 - r0) * t, big = i % 2 === 0 ? 1 : 0.7;
      const bx = p.x - p.nx * r * 0.75, by = p.y - p.ny * r * 0.75;   // 背側（前進方向的左手邊）
      const tip = [bx - p.nx * (1.8 * big + r * 0.25) + p.tx * (1.0 + wf * 0.3 + wv(-t * 0.8) * 0.6), by - p.ny * (1.8 * big + r * 0.25) + p.ty * (1.0 + wf * 0.3 + wv(-t * 0.8) * 0.6)];
      P.t(bx - p.tx * 0.75, by - p.ty * 0.75, bx + p.tx * 0.75, by + p.ty * 0.75, tip[0], tip[1], 'm');
      if (big === 1) P.t(bx - p.tx * 0.3, by - p.ty * 0.3, bx + p.tx * 0.4, by + p.ty * 0.4, (bx + tip[0]) / 2, (by + tip[1]) / 2, 'w', true);
    }
  }
  // 肚子：沿曲線腹側排淺色的鱗板
  function wyrmBelly(P, Q, n, r0, r1, from = 0.05, to = 0.95, plates = true) {
    for (let i = 0; i <= n; i++) {
      const t = from + (to - from) * i / n, p = onQ(...Q, t), r = r0 + (r1 - r0) * t;
      P.e(p.x + p.nx * r * 0.5, p.y + p.ny * r * 0.5, r * 0.55, r * 0.5, 'h');
    }
    if (plates) for (let i = 1; i < n; i += 2) {
      const t = from + (to - from) * i / n, p = onQ(...Q, t), r = r0 + (r1 - r0) * t;
      P.l(p.x + p.nx * r * 0.15, p.y + p.ny * r * 0.15, p.x + p.nx * r * 0.95, p.y + p.ny * r * 0.95, 'b', 0.3);
    }
  }

  // —— 圖鑑用的全身：S 形的長身、四條腿，尾巴尖是一團火，前爪托著燼心 ——
  MON_DRAW.emberwyrm = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.25 : 0;
    const S1 = [8.2, 8.4, 8.6, 16.6, 11.8, 14.2], S2 = [11.8, 14.2, 14.6, 4.0 - b, 17.2, 10.0], S3 = [17.2, 10.0, 19.0, 17.6, 21.4, 14.4], S4 = [21.4, 14.4, 24.4, 10.6, 22.2, 7.0];
    // 遠側的腿
    P.l(12.6, 15.0, 13.8, 18.6, 'b', 0.85).e(14.0, 19.0, 0.9, 0.55, 'b');
    P.l(21.6, 15.4, 22.4, 18.8, 'b', 0.85).e(22.6, 19.2, 0.9, 0.55, 'b');
    // 身體：細長、上下起伏，起伏之間要留出空隙
    tube(P, ...S1, 1.3, 1.4, 'a', 14); tube(P, ...S2, 1.4, 1.2, 'a', 14); tube(P, ...S3, 1.2, 0.85, 'a', 12); tube(P, ...S4, 0.85, 0.4, 'a', 10);
    wyrmBelly(P, S1, 4, 1.3, 1.4, 0.3, 0.95, false); wyrmBelly(P, S2, 4, 1.4, 1.2, 0.05, 0.95, false); wyrmBelly(P, S3, 3, 1.2, 0.85, 0.05, 0.9, false);
    wyrmMane(P, S2, 3, 1.4, 1.2, wf, 0.2, 0.8); wyrmMane(P, S3, 1, 1.2, 0.85, wf, 0.5, 0.5);
    // 尾尖的火
    P.flame(22.0, 8.0, 2.4, 4.4 + wf * 0.6, 'q', 'm', f);
    // 近側的後腿
    P.l(19.8, 15.6, 19.2, 19.0, 'a', 1.0).e(18.9, 19.4, 1.05, 0.6, 'a');
    P.t(17.9, 19.3, 18.4, 19.1, 17.7, 20.4, 'k').t(18.7, 19.7, 19.2, 19.7, 18.9, 20.8, 'k');
    // 近側的前腿：往前伸，托著燼心
    P.l(10.4, 14.6, 6.6, 16.0, 'a', 1.0).e(5.8, 16.0, 0.95, 0.75, 'a');
    P.e(4.2, 15.0, 1.45, 1.45, 'l').e(4.2, 15.0, 0.95, 0.95, 'W', true).e(4.2, 15.0, 0.5 + wf * 0.1, 0.5 + wf * 0.1, 'q', true);
    P.t(3.6, 13.8, 4.8, 13.8, 4.2 + (f ? 0.4 : -0.3), 12.0, 'W', true);
    P.t(5.0, 15.4, 5.4, 16.3, 4.1, 16.4, 'k').t(5.8, 14.8, 6.4, 15.0, 5.6, 13.8, 'k');
    P.l(11.0, 15.0, 10.4, 18.8, 'a', 1.0).e(10.1, 19.2, 1.05, 0.6, 'a');
    P.t(9.0, 19.1, 9.5, 18.9, 8.8, 20.2, 'k').t(9.8, 19.5, 10.3, 19.5, 10.0, 20.6, 'k');
    // 頭
    wyrmHead(P, 7.6, 7.0 + b * 0.6, 0.8, 0.08, 0.2, { wf, small: true });
    // 火星
    for (const [x, y] of [[13.8, 2.0], [23.4, 3.4], [15.6, 19.8], [1.6, 12.0]]) P.d(x, y - wf * 0.5, 'W', 0.7, 0.7);
  };

  // —— 戰場用：從熔爐的岩漿裡探出頭和兩隻爪子，身體全泡在岩漿裡 ——
  MON_DRAW.wyrm57 = posed(function (P, f, pose) {
    const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt';
    const br = !W && !A && !H ? 0.3 * f : 0, wf = 1 * f;
    const hx = W ? 8.2 : A ? 5.2 : H ? 8.8 : 7.0 + wv(0.25) * 0.7, hy = (W ? 6.4 : A ? 10.0 : H ? 6.6 : 8.4) + br;
    const tl = W ? -0.2 : A ? 0.2 : H ? -0.32 : 0.02 + wv(0.4) * 0.05, jaw = W ? 1.0 : A ? 0.85 : H ? 0.15 : 0.22;
    const NECK = [hx + 1.4, hy + 0.6, hx + 10.4, hy + 0.2, 19.0, 22.6];
    // 脖子：粗的那頭泡在岩漿裡
    tube(P, ...NECK, 2.4, 3.4, 'a', 26);
    wyrmBelly(P, NECK, 9, 2.4, 3.4, 0.1, 0.92);
    wyrmMane(P, NECK, 6, 2.4, 3.4, wf, 0.12, 0.8);
    // 另一隻爪：從岩漿裡伸上來，在胸前握著燼心
    const fx = H ? 0.7 : W ? 0.3 : A ? -0.5 : 0, fy = W ? 0.5 : A ? -0.4 : br + wv(0.6) * 0.4;
    tube(P, 15.4, 22.8, 15.6 + fx, 19.4, 13.6 + fx, 17.4 + fy, 1.8, 1.3, 'a', 14);
    P.t(16.2 + fx, 19.8, 17.6 + fx, 19.0, 16.4 + fx, 21.0, 'b');                         // 手肘的棘
    P.e(12.8 + fx, 16.8 + fy, 1.5, 1.1, 'a');
    const orb = W ? 2.25 : A ? 2.0 : 1.85, ox = 11.3 + fx, oy = 15.4 + fy;
    P.e(ox, oy, orb, orb, 'l').e(ox, oy, orb * 0.72, orb * 0.72, 'W', true).e(ox, oy, orb * 0.42 + wf * 0.1, orb * 0.42 + wf * 0.1, 'q', true).d(ox - orb * 0.5, oy - orb * 0.55, 't', 0.6, 0.6);
    P.t(ox - 0.9, oy - orb + 0.5, ox + 0.9, oy - orb + 0.5, ox + ((-0.4 + 0.9 * f)), oy - orb - 1.9 - (W ? 0.9 : 0), 'W', true);
    P.l(12.2 + fx, 16.2 + fy, 10.2 + fx, 16.8 + fy, 'a', 0.75).t(10.5 + fx, 16.3 + fy, 10.3 + fx, 17.2 + fy, 9.4 + fx, 16.5 + fy, 'k');
    P.l(12.4 + fx, 17.1 + fy, 10.6 + fx, 17.9 + fy, 'a', 0.75).t(10.9 + fx, 17.5 + fy, 10.7 + fx, 18.4 + fy, 9.8 + fx, 17.8 + fy, 'k');
    P.l(13.1 + fx, 16.2 + fy, 12.6 + fx, 14.2 + fy, 'a', 0.7).t(12.3 + fx, 14.5 + fy, 13.0 + fx, 14.3 + fy, 12.2 + fx, 13.1 + fy, 'k');
    // 頭
    wyrmHead(P, hx, hy, 1, tl, jaw, { wf, shut: H, fire: W, breath: A });
    // 近側的爪：前臂從岩漿裡伸出來，手掌三根趾頭往下彎成鉤，出手時舉高往前抓
    const ax = A ? -2.2 : H ? 0.8 : W ? 0.4 : 0, ay = A ? -2.6 : W ? -0.5 : br + wv(0.15) * 0.6;
    const wx = 5.8 + ax, wy = 17.4 + ay;
    const ARM = [9.6, 22.6, 9.2, 19.4, wx + 0.7, wy + 0.2];
    tube(P, ...ARM, 1.8, 1.3, 'a', 14);
    for (const t of [0.3, 0.55, 0.8]) { const p = onQ(...ARM, t); P.e(p.x - p.nx * 0.9, p.y - p.ny * 0.9, 0.85, 0.5, 'h'); }   // 前臂內側的鱗
    P.t(10.3, 20.3, 11.8, 19.2, 10.5, 21.1, 'b');                                                   // 手肘的棘
    P.e(wx, wy, 1.5, 1.25, 'a');
    const spread = A ? 1.2 : 1;
    for (const a0 of [200, 172, 145]) {
      const a = (172 + (a0 - 172) * spread) * Math.PI / 180, a2 = a - 0.62, a3 = a - 1.22;
      const kx = wx + Math.cos(a) * 1.6, ky = wy + Math.sin(a) * 1.6, tx = kx + Math.cos(a2) * 1.2, ty = ky + Math.sin(a2) * 1.2;
      P.l(wx, wy, kx, ky, 'a', 0.95).l(kx, ky, tx, ty, 'a', 0.8);
      const px = -Math.sin(a2) * 0.55, py = Math.cos(a2) * 0.55;
      P.t(tx - px, ty - py, tx + px, ty + py, tx + Math.cos(a3) * 1.7, ty + Math.sin(a3) * 1.7, 'k');
      P.d(kx - 0.3, ky - 0.3, 'h', 0.6, 0.6);
    }
    P.l(wx + 0.5, wy - 0.7, wx + 0.1, wy - 1.9, 'a', 0.7).t(wx - 0.3, wy - 1.8, wx + 0.5, wy - 2.0, wx - 0.6, wy - 3.0, 'k');   // 後趾
    // 岩漿面：身體在這條線以下沉進背景的岩漿裡，不另外畫一整池（才不會擋到站在前面的小兵）
    const lw = 0.4 * f;
    cutBelow(P, 21.2);
    // 身體與遠近手臂實際入岩漿處才畫柔和的接縫光帶（近側手臂入點在 x≈9.4）
    P.e(18.8, 21.15, 3.8 + lw, 0.38, 'W', true).e(9.4, 21.15, 1.9, 0.35, 'W', true).e(15.4, 21.15, 1.8 - lw * 0.4, 0.34, 'W', true);
    P.l(17.2, 21.15, 20.2, 21.15, 'q', 0.26, true).l(8.6, 21.15, 10.1, 21.15, 'q', 0.24, true);
    for (const [x, y] of [[21.6, 20.4], [16.2, 20.0], [7.6, 20.3], [13.4, 20.5]]) P.d(x + lw * 0.5, y - lw, 'W', 0.5, 0.5);
    // 岩漿從脖子與實際近爪/前臂位置滴下來（舉爪時不留在原位）
    P.l(17.4, 18.6, 17.2, 20.6 + lw * 0.5, 'W', 0.32, true);
    if (!A) P.l(9.2, 19.6, 9.1, 20.8, 'W', 0.28, true);
    else P.l(wx + 0.4, wy + 1.2, wx + 0.3, wy + 2.8, 'W', 0.28, true);
  });
  // ====================================================================
  //  玄溟巨鰲：從漩渦裡浮上來的一座小山。殼上長滿珊瑚、峰頂有一盞燈，只露出頭、脖子和一隻前鰭
  // ====================================================================
  const quad = (P, a, b, c, d, L, ns) => { P.t(a[0], a[1], b[0], b[1], c[0], c[1], L, ns); P.t(a[0], a[1], c[0], c[1], d[0], d[1], L, ns); };
  MON_DRAW.turtle57 = posed(function (P, f, pose) {
    const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt';
    const br = !W && !A && !H ? 0.3 * f : 0, wf = 1 * f;
    const sy = W ? -0.5 : H ? -0.3 : 0;                      // 蓄力時整座殼往上拱
    const hx = W ? 2.4 : A ? -0.8 : H ? 3.2 : 1.2 + wv(0.25) * 0.7, hy = (W ? 10.8 : A ? 12.8 : H ? 10.4 : 11.8) + br;
    const jaw = W ? 0.9 : A ? 0.75 : H ? 0 : 0.12;
    // 殼上的山峰（在殼後面）
    P.t(11.4, 12.6 + sy, 13.2, 4.2 + sy, 15.6, 10.6 + sy, 'k').t(14.6, 10.4 + sy, 17.8, 0.2 + sy, 21.4, 10.2 + sy, 'k');
    P.t(20.4, 10.8 + sy, 23.6, 4.4 + sy, 26.6, 12.4 + sy, 'k').t(25.2, 12.6 + sy, 29.0, 7.0 + sy, 32.0, 15.0 + sy, 'k');
    P.t(13.2, 4.2 + sy, 14.4, 6.6 + sy, 12.6, 7.4 + sy, 'g').t(17.8, 0.2 + sy, 19.4, 3.6 + sy, 16.8, 4.2 + sy, 'g').t(23.6, 4.4 + sy, 24.8, 6.8 + sy, 22.8, 7.2 + sy, 'g');
    // 峰頂的小龕和燈
    P.r(17.1, 0.6 + sy, 1.4, 1.2, 'b').t(16.6, 0.8 + sy, 19.0, 0.8 + sy, 17.8, -0.6 + sy, 'b').d(17.5, 1.0 + sy, 'y', 0.8, 0.8);
    P.e(17.8, 1.2 + sy, 1.6 + wf * 0.3, 1.4 + wf * 0.3, 'y', true).e(17.8, 1.2 + sy, 0.7, 0.6, 't', true);
    // 殼：深色的底，上面一片一片六角甲，越靠邊越窄；每一片有外緣、年輪和中間隆起的甲心
    P.e(19.0, 18.6 + sy, 11.6, 8.6, 'b');
    const hexa = (x, y, w, h, L, ns) => { const q = [[-w, 0], [-w * 0.52, -h], [w * 0.52, -h], [w, 0], [w * 0.52, h], [-w * 0.52, h]].map(([u, v]) => [x + u, y + v]); for (let i = 1; i < 5; i++) P.t(q[0][0], q[0][1], q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], L, ns); };
    for (const [y, half, h, th] of [[11.9, 7.4, 1.4, [-54, -18, 18, 54]], [14.9, 10.4, 1.6, [-66, -36, -12, 12, 36, 66]], [18.1, 11.5, 1.6, [-54, -24, 0, 24, 54]]]) for (const a of th) {
      const sn = Math.sin(a * Math.PI / 180), cs = Math.cos(a * Math.PI / 180), x = 19.0 + half * sn, w = 2.75 * (0.3 + 0.7 * cs), yy = y + sy + (1 - cs) * 0.7;
      const edge = (z, L, t, i0, i1) => { const q = [[-w, 0], [-w * 0.52, -h], [w * 0.52, -h], [w, 0], [w * 0.52, h], [-w * 0.52, h]]; for (let i = i0; i < i1; i++) { const m = q[i % 6], n = q[(i + 1) % 6]; P.l(x + m[0] * z, yy + m[1] * z, x + n[0] * z, yy + n[1] * z, L, t, true); } };
      hexa(x, yy, w, h, 'a', true);
      edge(0.88, 'g', 0.28, 0, 2); edge(0.88, 'j', 0.28, 3, 5);                       // 甲片左上受光、右下背光的斜邊
      if (w > 1.2) { edge(0.55, 'j', 0.25, 0, 6); hexa(x, yy, w * 0.4, h * 0.4, 'h'); }   // 年輪、隆起的甲心
    }
    // 甲片縫裡透出來的靈光：三片甲相接的地方各一小段
    for (const [x, y] of [[13.2, 13.5], [19.0, 13.3], [24.8, 13.5], [11.4, 16.6], [16.4, 16.5], [21.6, 16.5], [26.6, 16.6]]) { P.l(x - 1.0, y + sy, x + 1.0, y + sy, 'c', 0.28, true); P.d(x - 0.3, y - 0.3 + sy, 't', 0.6, 0.6); }
    // 珊瑚
    for (const [x, y, h, m] of [[11.6, 13.4, 3.0, 1], [15.0, 11.0, 2.4, -1], [21.8, 11.2, 2.8, 1], [26.6, 13.0, 2.6, -1]]) {
      const c = wv(x * 0.06) * 0.45;   // 珊瑚隨水擺
      P.l(x, y + sy, x + m * 0.4 + c, y - h + sy, 'p', 0.6).l(x + m * 0.2, y - h * 0.5 + sy, x + m * 1.3 + c, y - h * 0.8 + sy, 'p', 0.45).l(x + m * 0.1, y - h * 0.3 + sy, x - m * 0.8 + c * 0.7, y - h * 0.65 + sy, 'p', 0.4);
    }
    // 從峰頂流下來的水
    P.l(17.0, 3.0 + sy, 16.2, 10.6 + sy, 't', 0.3, true).l(23.0, 6.4 + sy, 22.6, 11.6 + sy, 't', 0.3, true).l(13.6, 6.6 + sy, 13.2, 12.4 + sy, 't', 0.3, true);
    if (MonArt.LP != null) for (const [x0, y0, x1, y1] of [[17.0, 3.0, 16.2, 10.6], [23.0, 6.4, 22.6, 11.6], [13.6, 6.6, 13.2, 12.4]]) for (let j = 0; j < 3; j++) { const u = (MonArt.LP + j / 3) % 1; P.d(x0 + (x1 - x0) * u - 0.2, y0 + (y1 - y0) * u + sy, 'c', 0.45, 0.9); }   // 水一段一段往下流
    // 殼緣
for (let i = 0; i < 9; i++) { const x = 8.8 + i * 2.6, y = 20.0 + sy + Math.abs(i - 4) * 0.12; quad(P, [x - 1.25, y - 0.9], [x + 1.1, y - 0.9], [x + 1.5, y + 1.0], [x - 1.0, y + 1.0], i % 2 ? 'a' : 'h'); P.l(x - 1.0, y - 0.7, x + 0.9, y - 0.7, 'c', 0.25, true); }
    // 脖子：從殼底下伸出來
    tube(P, 9.6, 19.0, 6.0, 18.6, hx + 2.2, hy + 0.7, 2.7, 2.1, 'h', 16);
    for (const t of [0.25, 0.5, 0.72]) { const p = onQ(9.6, 19.0, 6.0, 18.6, hx + 2.2, hy + 0.7, t); P.l(p.x - p.nx * 1.8, p.y - p.ny * 1.8, p.x + p.nx * 1.4, p.y + p.ny * 1.4, 'b', 0.3); }
    for (const t of [0.12, 0.38, 0.6, 0.84]) { const p = onQ(9.6, 19.0, 6.0, 18.6, hx + 2.2, hy + 0.7, t); P.curve(p.x - p.nx * 1.9, p.y - p.ny * 1.9, p.x + p.tx * 0.9, p.y + p.ty * 0.9, p.x + p.nx * 1.7, p.y + p.ny * 1.7, 0.3, 'b', true, 8); }
    for (const t of [0.3, 0.55, 0.8]) { const p = onQ(9.6, 19.0, 6.0, 18.6, hx + 2.2, hy + 0.7, t), q = p.ny < 0 ? 1 : -1; P.t(p.x + p.nx * 1.9 * q - p.tx * 0.7, p.y + p.ny * 1.9 * q - p.ty * 0.7, p.x + p.nx * 1.9 * q + p.tx * 0.7, p.y + p.ny * 1.9 * q + p.ty * 0.7, p.x + p.nx * 3.2 * q, p.y + p.ny * 3.2 * q, 'k'); }   // 頸背的骨刺
    // 頭
    const ja = -jaw * 0.5, jc = Math.cos(ja), js = Math.sin(ja), hjx = hx - 0.4, hjy = hy + 0.8;
    const J = (x, y) => { const dx = x - hjx, dy = y - hjy; return [hjx + dx * jc - dy * js, hjy + dx * js + dy * jc]; };
    if (jaw > 0.05) { const a = J(hx - 4.2, hy + 1.0); P.t(hx - 0.2, hy + 0.7, hx - 4.6, hy + 0.7, a[0], a[1], 'r'); }
    { const a = J(hx - 0.4, hy + 0.8), b = J(hx - 4.4, hy + 1.1), c = J(hx - 0.8, hy + 2.7); P.t(a[0], a[1], b[0], b[1], c[0], c[1], 'h'); const d = J(hx - 2.4, hy + 1.6); P.e(d[0], d[1], 1.8, 0.8, 'h'); const e2 = J(hx - 4.3, hy + 1.0); P.t(e2[0] + 0.6, e2[1] - 0.2, e2[0] - 0.2, e2[1] - 0.4, e2[0], e2[1] + 0.6, 'k'); }
    P.e(hx, hy, 3.2, 2.4, 'h').e(hx + 0.3, hy - 1.0, 2.8, 1.4, 'a');
    P.t(hx - 2.6, hy - 1.1, hx - 5.0, hy + 0.3, hx - 2.2, hy + 0.9, 'k').t(hx - 5.0, hy + 0.3, hx - 4.6, hy + 1.3, hx - 3.6, hy + 0.6, 'k');   // 鉤狀的喙
    P.l(hx - 3.4, hy - 1.6, hx - 0.2, hy - 2.2, 'b', 0.8);                                                                                    // 眉骨
    if (H) P.l(hx - 1.8, hy - 0.9, hx - 0.2, hy - 1.1, 'o', 0.4);
    else { P.e(hx - 1.0, hy - 0.9, 0.85, 0.62, 'e', true); P.d(hx - 1.2, hy - 1.2, 'o', 0.4, 0.75); }
    P.l(hx + 0.6, hy - 2.0, hx + 1.8, hy - 0.4, 'c', 0.35, true).l(hx + 1.8, hy - 0.4, hx + 1.0, hy + 0.6, 'c', 0.35, true);          // 額上的符紋
    for (const [x, y] of [[hx + 1.6, hy - 1.6], [hx + 2.2, hy - 0.2], [hx - 0.4, hy + 1.6]]) P.d(x, y, 'g', 0.7, 0.6);                     // 藤壺
    // 近側的前鰭：拍在水面上，出手時高高舉起
    const fl = A ? -4.6 : W ? 0.4 : H ? -0.6 : wv(0.1) * 1.0;
    P.t(11.4, 18.2, 12.2, 21.2, 4.4 - (A ? 0.6 : 0), 21.4 + fl, 'h').e(8.2, 20.4 + fl * 0.5, 2.6, 1.1, 'h');
    P.l(10.6, 19.4, 5.6, 21.0 + fl * 0.9, 'b', 0.3);
    for (const [x, y] of [[4.6, 21.0], [5.8, 21.6], [7.0, 21.9]]) P.t(x - 0.4, y + fl * (1 - (x - 4.6) / 6), x + 0.4, y + fl * (1 - (x - 4.6) / 6), x - 0.6, y + 0.9 + fl * (1 - (x - 4.6) / 6), 'k');
    // 海面：身體在這條線以下沉進背景的海裡；改為錯落柔和浪沫（動態水波交給 BOSS57.fx.guiao 畫半透明層，避免黑框方塊）
    cutBelow(P, 20.9);
    // 殼緣貼水處：分段起伏的輕浪泡沫，不再是一條死板長白條
    for (const [cx, rx, dy] of [[11.6, 2.2, 0], [16.2, 2.6, -0.15], [21.4, 2.8, 0.05], [26.4, 2.1, -0.1]]) {
      P.e(cx + ((-0.15 + 0.4 * wf)), 20.85 + dy, rx, 0.32, 't', true);
    }
    // 前鰭只有沒舉起（非 A）時才畫貼水浪花
    if (!A) P.e(7.8, 20.85, 2.1 + wf * 0.2, 0.28, 't', true);
    for (const [x, y] of [[10.2, 20.3], [14.0, 20.1], [19.4, 20.2], [24.6, 20.1], [28.2, 20.3]]) P.d(x, y - wf * 0.45, 't', 0.45, 0.45);
    if (A) for (const [x, y] of [[3.4, 15.8], [6.2, 15.2], [4.6, 13.6], [8.0, 14.6]]) P.d(x, y, 't', 0.65, 0.65);    // 被鰭帶起的水花
  });

  // ====================================================================
  //  沉淵古鯨：深淵古鯤・骨甲巍峨、星紋流光、巨口旋渦海眼的太古巨鯨
  // ====================================================================
  MON_DRAW.whale57 = posed(function (P, f, pose) {
    const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt';
    const br = !W && !A && !H ? 0.3 * f : 0, wf = 1 * f;
    const dx = W ? 0.9 : A ? -1.8 : H ? 1.1 : 0, dy = (W ? -0.9 : A ? 0.5 : H ? -0.9 : wv() * 0.4) + br;
    const jaw = W ? 1.0 : A ? 0.32 : H ? 0.12 : 0.52 + wv(0.15) * 0.14;
    // 背後巨鰭與星光背脊（破海巍峨，延伸出右界）
    P.e(27.2 + dx * 0.3, 10.6 + dy * 0.5, 9.6, 8.2, 'a');
    P.t(23.4 + dx * 0.3, 4.6 + dy * 0.5, 30.8 + dx * 0.3, 3.2 + dy * 0.5, 32.0 + dx * 0.3, -1.6 + dy * 0.5 - wf * 0.4, 'b');
    P.t(25.0 + dx * 0.3, 4.4 + dy * 0.5, 29.8 + dx * 0.3, 3.4 + dy * 0.5, 31.2 + dx * 0.3, -0.6 + dy * 0.5 - wf * 0.4, 'a');
    P.l(25.2 + dx * 0.3, 3.8 + dy * 0.5, 30.6 + dx * 0.3, -0.4 + dy * 0.5 - wf * 0.4, 'q', 0.4, true);
    // 遠側高揚的翼狀胸鰭剪影（古鯤氣勢）
    P.t(19.6 + dx * 0.4, 14.0 + dy * 0.4, 24.4 + dx * 0.4, 15.8 + dy * 0.4, 28.4 + dx * 0.4, 6.2 + dy * 0.4, 'b');
    // 下顎軸心與海眼巨口
    const hjx = 18.8 + dx, hjy = 13.0 + dy, ja = jaw * 0.45, jc = Math.cos(ja), js = Math.sin(ja);
    const J = (x, y) => { const ux = x + dx - hjx, uy = y + dy - hjy; return [hjx + ux * jc - uy * js, hjy + ux * js + uy * jc]; };
    const jl = (a, b, L, w, ns) => { const p = J(...a), q = J(...b); P.l(p[0], p[1], q[0], q[1], L, w, ns); };
    // 嘴裡：深淵海眼漩渦（層層發光星環）
    { const u0 = [0.6 + dx, 11.4 + dy], u1 = [hjx, hjy - 0.6], l0 = J(1.6, 13.4), l1 = J(18.8, 13.6);
      P.t(u0[0], u0[1], u1[0], u1[1], l0[0], l0[1], 'r').t(u1[0], u1[1], l0[0], l0[1], l1[0], l1[1], 'r');
      const mx = (u0[0] + l0[0] + u1[0]) / 3 + 1.8, my = (u0[1] + l0[1] + u1[1]) / 3 + 0.8;
      if (jaw > 0.2) {
        P.e(mx, my, 2.8 + (W ? 0.8 : 0), 1.3 + (W ? 0.5 : 0), 'v', true);
        P.e(mx, my, 1.5 + (W ? 0.5 : 0), 0.75 + (W ? 0.3 : 0), 'q', true);
        P.d(mx - 0.4, my - 0.2, 't', 0.8, 0.55);
        for (let i = 0; i < 12; i++) {
          const a = i * 0.56 + (MonArt.LP == null ? 0.4 * f : MonArt.LP * Math.PI * 2) + (W ? 0.7 : 0), r = 1.0 + i * 0.34;
          P.d(mx + Math.cos(a) * r * 1.5, my + Math.sin(a) * r * 0.55, i % 3 ? 'q' : 't', 0.55, 0.45);
        }
      }
    }
    // 下顎骨甲＋利齒
    { const a = J(19.4, 12.6), b = J(1.0, 12.6), c = J(3.4, 16.0), d = J(16.8, 21.4), e2 = J(22.2, 19.8);
      P.t(a[0], a[1], b[0], b[1], c[0], c[1], 'h').t(a[0], a[1], c[0], c[1], d[0], d[1], 'h').t(a[0], a[1], d[0], d[1], e2[0], e2[1], 'h');
      const g = J(8.8, 15.2); P.e(g[0], g[1], 6.4, 2.4, 'h');
      // 下顎尖牙與骨刺
      for (let i = 0; i < 6; i++) {
        const bx = 2.6 + i * 2.2, p0 = J(bx - 0.5, 12.8 + i * 0.08), p1 = J(bx + 0.5, 12.8 + i * 0.08), pt = J(bx - 0.1, 11.4 + i * 0.06);
        P.t(p0[0], p0[1], p1[0], p1[1], pt[0], pt[1], 't', true);
      }
      const sp = J(14.0, 17.6), sp2 = J(18.6, 16.4), spt = J(19.6, 19.2);
      P.t(sp[0], sp[1], sp2[0], sp2[1], spt[0], spt[1], 'h');
    }
    // 喉腹的褶溝：從下巴往後散開的長弧，每一道溝旁邊有一條受光的稜
    for (let i = 0; i < 8; i++) { const p = J(3.4 + i * 1.7, 13.6 + i * 0.12), c = J(8.2 + i * 1.6, 15.6 + i * 0.35), q = J(13.0 + i * 1.35, 19.6 - i * 0.12); P.fold(p[0], p[1], c[0], c[1], q[0], q[1], 'h'); }
    // 頭骨：流線凌厲的深淵鯤首（不再圓胖）
    P.t(0.2 + dx, 11.4 + dy, 4.6 + dx, 6.4 + dy, 18.6 + dx, 4.0 + dy, 'a');
    P.t(0.2 + dx, 11.4 + dy, 18.6 + dx, 4.0 + dy, 22.4 + dx, 12.6 + dy, 'a');
    P.e(13.8 + dx, 7.6 + dy, 9.4, 4.8, 'a').e(20.6 + dx, 9.2 + dy, 5.4, 4.8, 'a');
    // 頭頂與鼻梁的重層深淵骨甲脊板
    P.t(2.6 + dx, 8.6 + dy, 8.4 + dx, 4.4 + dy, 12.0 + dx, 5.6 + dy, 'k');
    P.t(8.4 + dx, 4.4 + dy, 16.0 + dx, 2.2 + dy, 19.6 + dx, 4.8 + dy, 'k');
    P.t(15.2 + dx, 2.8 + dy, 22.8 + dx, 1.4 + dy, 24.4 + dx, 4.6 + dy, 'k');
    // 後掠的龍鯤骨角（從額頂與太陽穴向後飛揚！）
    P.t(11.4 + dx, 3.8 + dy, 14.6 + dx, 4.2 + dy, 20.6 + dx, -1.6 + dy - wf * 0.3, 'h');
    P.t(12.2 + dx, 4.0 + dy, 14.2 + dx, 4.4 + dy, 19.2 + dx, -0.4 + dy - wf * 0.3, 'q', true);
    P.t(16.6 + dx, 6.2 + dy, 19.8 + dx, 7.4 + dy, 25.4 + dx, 2.8 + dy, 'h');
    P.l(17.2 + dx, 6.6 + dy, 24.2 + dx, 3.4 + dy, 'q', 0.3, true);
    // 上顎尖銳玄冰鯨牙＋下顎暗線
    for (let i = 0; i < 7; i++) {
      const x = 1.8 + i * 2.2 + dx, y = 11.4 + dy + i * 0.08;
      P.t(x - 0.55, y, x + 0.55, y, x - 0.1, y + 1.5 + (i % 2 ? 0.3 : 0), 't', true);
    }
    P.l(0.4 + dx, 11.4 + dy, 18.8 + dx, 12.4 + dy, 'b', 0.45);
    // 空靈幽邃的深淵海眼（剔除生硬白塊，改為清透幽藍星瞳＋淡青靈霧曳尾！）
    const ex = 14.6 + dx, ey = 9.0 + dy;
    P.t(ex - 2.8, ey - 1.0, ex + 2.0, ey - 1.9, ex + 2.4, ey - 0.8, 'b');
    P.l(ex - 2.4, ey - 0.95, ex + 1.8, ey - 1.65, 'v', 0.28, true);
    P.e(ex - 0.2, ey - 0.2, 2.0, 0.95, 'r', true);
    if (H) P.l(ex - 1.6, ey - 0.1, ex + 1.2, ey - 0.55, 'o', 0.4);
    else {
      // 清透水藍空靈虹膜＋微光星塵瞳心＋向後飄散的幽靈星霧
      P.e(ex - 0.25, ey - 0.25, 1.45, 0.62, 'v', true);
      P.e(ex - 0.45, ey - 0.3, 0.88, 0.4, 'q', true);
      P.e(ex - 0.35, ey - 0.25, 0.32, 0.36, 'b', true);
      P.d(ex - 0.85, ey - 0.48, 't', 0.42, 0.36);
      P.curve(ex + 1.0, ey - 0.55, ex + 2.8, ey - 1.2, ex + 4.8, ey - 1.0 - wf * 0.3, 0.28, 'q', true, 8);
      P.d(ex + 3.4, ey - 1.15 - wf * 0.2, 't', 0.35, 0.35);
      if (W || A) P.l(ex + 1.0, ey - 0.6, ex + 5.2, ey - 1.8, 't', 0.36, true);
    }
    // 頭側流光星脈紋（連線星圖，像活著的古海星陣！）
    const RUNE = [[4.2, 8.8], [7.8, 6.8], [11.6, 5.6], [16.2, 5.6], [20.2, 7.6], [23.8, 6.8], [10.4, 9.0], [18.8, 10.6]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 6], [3, 7]]) {
      P.l(RUNE[i][0] + dx, RUNE[i][1] + dy, RUNE[j][0] + dx, RUNE[j][1] + dy, 'q', 0.32, true);
    }
    RUNE.forEach(([x, y], i) => { const z = 0.65 + Math.max(0, wv(-i / 8)) * 0.7; P.d(x + dx - z * 6 / 13, y + dy - z * 6 / 13, 't', z, z); });
    // 頭頂漂浮的發光海靈光絲（優雅如仙帶，不再像兩根呆呆的天線）
    P.curve(8.4 + dx, 4.4 + dy, 12.6 + dx, 0.8 + dy, 17.8 + dx + wv(-0.2) * 0.7, 1.4 + dy + wf * 0.4 + wv(-0.1) * 0.6, 0.38, 'q', true, 10);
    P.e(17.8 + dx + wv(-0.2) * 0.7, 1.4 + dy + wf * 0.4 + wv(-0.1) * 0.6, 0.65, 0.65, 't', true);
    // 身體的流線：順著頭骨往後的三道長弧、眼下的皺褶、下顎的亮緣
    P.fold(20.6 + dx, 4.8 + dy, 25.4 + dx * 0.6, 6.4 + dy, 30.0, 11.0, 'a').fold(21.6 + dx, 9.0 + dy, 26.0 + dx * 0.6, 10.4 + dy, 29.6, 15.4, 'a').fold(5.0 + dx, 9.8 + dy, 10.0 + dx, 10.8 + dy, 16.8 + dx, 11.2 + dy, 'a');
    P.fold(11.8 + dx, 10.2 + dy, 14.6 + dx, 11.0 + dy, 17.8 + dx, 9.6 + dy, 'a');
    P.curve(3.0 + dx, 9.4 + dy, 8.0 + dx, 5.6 + dy, 15.0 + dx, 3.6 + dy, 0.3, 'k+', true, 18);
    // 近側巨型古鯤胸鰭（帶發光鰭條，出手時猛拍掀浪）
    const fy = A ? -2.2 : W ? -1.0 : wv(0.1) * 1.5;
    P.t(22.2, 21.6, 26.8, 20.6, 18.4 + dx * 0.5, 13.8 + fy, 'b');
    P.t(23.2, 21.2, 26.8, 20.4, 20.4 + dx * 0.5, 14.8 + fy, 'a');
    P.l(23.8, 20.4, 19.6 + dx * 0.5, 15.2 + fy, 'q', 0.38, true);
    P.l(25.2, 20.2, 21.8 + dx * 0.5, 16.4 + fy, 'q', 0.3, true);
    // 海面與激盪浪花（跟隨 dx 並改為分段錯落浪沫）
    cutBelow(P, 21.0);
    for (const [cx, rx, dy] of [[4.8, 2.6, 0.05], [10.4, 3.2, -0.1], [16.6, 2.8, 0], [23.8, 3.0, -0.05]]) {
      P.e(cx + dx * 0.6 + (0.25 * wf), 20.95 + dy, rx, 0.34, 't', true);
    }
    for (const [x, y] of [[2.4, 19.7], [19.4, 19.5], [8.2, 20.0], [26.4, 19.8]]) P.d(x + dx * 0.5, y - wf * 0.5, 't', 0.5, 0.5);
    if (A || W) for (const [x, y] of [[0.8, 16.6], [3.4, 18.0], [16.8, 14.4]]) P.d(x + dx * 0.5, y, 'q', 0.6, 0.6);
  });

  Object.assign(ENEMIES.guiao ? ENEMIES.guiao.pal : {}, { h: '#4a8272', j: '#143830', k: '#56646a', g: '#5fa07e', p: '#e06a78', y: '#ffe08a', t: '#dcfaff', r: '#06121a', v: '#123a52' });
  Object.assign(ENEMIES.deepwhale ? ENEMIES.deepwhale.pal : {}, { a: '#1a365c', b: '#0c1c36', h: '#7ea8c8', k: '#2d4664', g: '#4e7088', q: '#68eeff', e: '#a8ffff', t: '#ecffff', r: '#02060e', v: '#103860' });
  Object.assign(ENEMIES.emberwyrm ? ENEMIES.emberwyrm.pal : {}, { h: '#f09a3a', m: '#ffcc3c', k: '#f2dcaa', j: '#9a6a3c', t: '#fff4e0', r: '#3e0a04', l: '#ff7418', q: '#ffe24a' });
  if (MonArt.MAT43) { MonArt.MAT43.scale.wyrm57 = 1;  }
  if (typeof MonFx43 !== 'undefined') MonFx43.noHalo = Object.assign(MonFx43.noHalo || {}, { wyrm57: 1, turtle57: 1, whale57: 1 });
  BOSS57.kit = { qb, posed, tube, cutBelow, onQ, wyrmHead, wyrmMane, wyrmBelly };   // v57b：其他巨獸造型共用
})();

// ---------- 掛上去 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  // v248：畫面上現在是第幾個型態（1 起算）。變身演出爆開的那一刻才換，倒下的時候還是最後那個型態
  BOSS57.phase = (id) => {
    const r = Explore.run, b = r && (r.battle || (!r.encounter && Explore.anim.enemyDie > 0 && Explore.lastFoes)), n = b && b.id === id && b.ph113 ? b.ph113.n : 1, F = PH113.fx;
    return n > 1 && F && F.b === b && F.n === n && PH113.el(F) < FX113.BURST ? n - 1 : n;
  };
  // 戰場上的頭目：有戰場造型的，畫貼圖時暫時換成那個造型（圖鑑照舊）
  const es0 = Layers.below('Explore.enemySprite', 'v57boss', Explore);
  if (es0) Layers.add('Explore.enemySprite', 'v57boss', function (id) {
    const T = BOSS57.T[id], d = ENEMIES[id];
    if (!T || !T.form || !d || !d.boss || typeof MON_FORM === 'undefined' || !MON_DRAW[T.form]) return es0.apply(this, arguments);
    const had = Object.prototype.hasOwnProperty.call(MON_FORM, id), f0 = MON_FORM[id];
    // v119：有 awake 造型的頭目（玄霜木后），變身以後換成睜眼的那一張
    const bt = Explore.run && Explore.run.battle, ph = bt && bt.id === id && bt.ph113 ? bt.ph113.n : 1;
    MON_FORM[id] = T.awake && ph >= 2 && MON_DRAW[T.awake] ? T.awake : T.form;
    if (T.forms) MON_FORM[id] = T.forms[BOSS57.phase(id) - 1] || T.form;   // v248：每個型態一張
    try { return es0.apply(this, arguments); } finally { if (had) MON_FORM[id] = f0; else delete MON_FORM[id]; }
  }, Explore);
  // 打在頭目身上的數字：跟著頭目的位置
  const fe0 = Layers.below('Explore.floatEnemy', 'v57boss', Explore);
  Layers.add('Explore.floatEnemy', 'v57boss', function (text, color, big) {
    const r = Explore.run, b = r && r.battle, d = b && ENEMIES[b.id];
    if (Explore.headless || !b || !b.boss || !d || d.look) return fe0.apply(this, arguments);
    const L = BOSS57.get(b.id);
    Explore.floaters.push({ x: Math.round(L.cx - 4) + U.rand(-8, 8), y: Math.round(L.cy - L.h * 0.32), text, color, t: 0, big });
  }, Explore);
})();

;
// ===== [v57beast.js] 鸞鳥木后天狼等巨型戰鬥造型（隕星天狗貼圖裡的裂隙在 `BOSS57.rift93` 打開時不畫，交給 v93entr… =====
// 用途：鸞鳥木后天狼等巨型戰鬥造型（隕星天狗貼圖裡的裂隙在 `BOSS57.rift93` 打開時不畫，交給 v93entry2.js）
// ============================================================
//  v57b：更多頭目的戰場造型（只在戰鬥裡用，圖鑑照舊畫全身）
//  ・九霄鸞鳥：張開兩扇火羽，從霞雲裡升上來
//  ・玄霜木后（v119 改畫）：結冰的老樹立在雪丘上，樹幹上長出一個女人的上半身
//  ・玄尾妖狐：壓低身子從黑霧裡探出來，尾巴像煙一樣往上竄，身邊飄著狐火
//  ・流霞蛟王：巨蛇，長身在霞海裡拱出兩道彎，頸上一圈圈紫金環紋，身邊繞著半透明的仙霧
//  ・天狼星獸：踏在雲海上的巨狼，身上有星點和星線，額頭一顆天狼星
//  ・隕星天狗：從星空的裂口裡撲出來，裂口後面是被咬了一口的月亮
//  （載入順序：放在 v57boss.js 後面；用 BOSS57.kit 的畫法）
// ============================================================
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof BOSS57 === 'undefined' || !BOSS57.kit) return;
  const { qb, posed, tube, cutBelow, onQ, wyrmBelly } = BOSS57.kit;
  const D2R = Math.PI / 180;
  const poseOf = (pose, f) => { const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt'; return { W, A, H, br: !W && !A && !H ? 0.3 * f : 0, wf: +f || 0 }; };
  const wv = (o, k) => MonArt.wv(o, k);   // 循環動作的波（說明在 art-04.js 的 MonArt.wv）

  // 雲、雪、霧的邊：在 v 這條線上排一圈圓團，再把線下面清掉（身體沉進背景，不會擋到前面的小兵）
  function rim(P, v, x0, x1, L, step = 2.6, ry = 1.1, seed = 0) {
    cutBelow(P, v);
    for (let x = x0, i = 0; x <= x1; x += step, i++) { const r = step * (0.6 + ((i * 7 + seed) % 3) * 0.12); P.e(x, v + 0.2, r, ry + ((i + seed) % 2) * 0.35, L); }
    cutBelow(P, v + 0.55);
  }
  // 蓬鬆的尾巴：沿曲線排橢圓，根部細、中段最粗、尾端收尖；尾尖換顏色
  function fluff(P, x0, y0, cx, cy, x1, y1, rm, L, tipL, tipFrom = 0.74, n = 20) {
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = rm * (t < 0.4 ? 0.45 + 0.55 * t / 0.4 : Math.max(0.14, 1 - Math.pow((t - 0.4) / 0.6, 1.5)));
      P.e(qb(x0, cx, x1, t), qb(y0, cy, y1, t), r, r * 0.9, t >= tipFrom ? tipL : L);
    }
  }
  // 犬科的頭（朝左）：ox,oy＝下顎軸心，s＝縮放，tl＝抬頭／低頭，jaw＝張嘴 0～1
  function canineHead(P, ox, oy, s, tl, jaw, o = {}) {
    const c = Math.cos(tl), sn = Math.sin(tl);
    const T = (x, y) => [ox + (x * c - y * sn) * s, oy + (x * sn + y * c) * s];
    const ja = -jaw * 0.55, jc = Math.cos(ja), js = Math.sin(ja), hx0 = 0.6, hy0 = 0.4;
    const J = (x, y) => { const dx = x - hx0, dy = y - hy0; return T(hx0 + dx * jc - dy * js, hy0 + dx * js + dy * jc); };
    const tri = (M, a, b, d, L, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]), C = M(d[0], d[1]); P.t(A[0], A[1], B[0], B[1], C[0], C[1], L, ns); };
    const ln = (M, a, b, L, w, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]); P.l(A[0], A[1], B[0], B[1], L, w * s, ns); };
    const el = (M, a, rx, ry, L, ns) => { const A = M(a[0], a[1]); P.e(A[0], A[1], rx * s, ry * s, L, ns); };
    const F = o.fur || 'a', Lt = o.lite || 'w', D = o.dark || 'b', In = o.inner || 'p', E = o.eye || 'e', M = o.mouth || 'r', Fg = o.fang || 't', N = o.nose || 'o';
    const SN = o.sn || 3.8, SW = o.sw || 1, EH = o.ear || 1;
    // 遠側的耳朵
    tri(T, [0.9, -1.5], [2.5, -1.0], [2.2 + 0.4 * EH, -1.2 - 3.6 * EH], D);
    // 嘴裡
    if (jaw > 0.05) {
      const a = T(-SN + 0.3, 0.35), b = T(0.4, 0.3), l0 = J(-SN + 0.6, 0.75), l1 = J(0.4, 0.7);
      P.t(a[0], a[1], b[0], b[1], l0[0], l0[1], M).t(b[0], b[1], l0[0], l0[1], l1[0], l1[1], M);
      if (o.glow) { const g = J(-SN * 0.5, 0.6); P.e(g[0], g[1], 0.9 * s, 0.5 * s, o.glow, true); }
    }
    // 下顎
    tri(J, [0.6, 0.2], [-SN + 0.5, 0.6], [0.0, 1.7], o.jawL || Lt); el(J, [-SN * 0.45, 0.95], SN * 0.42, 0.55 * SW, o.jawL || Lt);
    if (jaw > 0.3) tri(J, [-SN + 1.0, 0.55], [-SN + 1.45, 0.55], [-SN + 1.2, -0.25], Fg, true);
    // 頭骨、吻部
    el(T, [0.5, -0.5], 2.5, 2.1, F);
    tri(T, [-0.4, -1.7], [-0.6, 0.5], [-SN, 0.1], F); tri(T, [-0.6, 0.5], [-SN, 0.1], [-SN + 0.2, 0.5], F);
    el(T, [-SN * 0.5, -0.35], SN * 0.42, 0.95 * SW, F);
    el(T, [-SN * 0.55, 0.25], SN * 0.36, 0.38 * SW, Lt);                // 上唇
    el(T, [-SN + 0.1, -0.15], 0.48, 0.4, N, true);                     // 鼻頭
    tri(T, [-SN + 0.9, 0.35], [-SN + 1.35, 0.35], [-SN + 1.1, 1.2], Fg, true);   // 上排的犬齒
    // 腮邊的毛
    if (o.soft) { const R0 = tl / D2R; for (const [x, y, an, len] of [[1.7, -0.5, 18, 2.4], [1.4, 0.4, 42, 2.5], [0.7, 0.9, 68, 2.3], [-0.1, 0.9, 88, 1.6]]) { const p = T(x, y); houndTuft(P, p[0], p[1], an + R0, len * s, 0.62 * s, o.ruff || Lt, 22); } }
    else { tri(T, [0.4, 0.2], [2.9, 0.6], [1.0, 2.7], o.ruff || Lt); tri(T, [1.6, 0.4], [3.3, 1.7], [1.6, 2.3], o.ruff || Lt); }
    // 眼睛
    if (o.shut) ln(T, [-2.0, -0.75], [-0.7, -1.1], 'o', 0.35);
    else { ln(T, [-2.05, -0.7], [-0.75, -1.15], E, 0.6, true); const p = T(-1.25, -0.95); P.d(p[0] - 0.15 * s, p[1] - 0.25 * s, 'o', 0.3 * s, 0.5 * s); }
    ln(T, [-2.4, -1.35], [-0.4, -1.85], D, 0.45);                       // 眉
    if (o.mark) { ln(T, [-0.6, -1.2], [1.2, -2.0], o.mark, 0.35, true); ln(T, [-1.0, -1.7], [-0.6, -2.6], o.mark, 0.3, true); }
    // 近側的耳朵
    tri(T, [-0.7, -1.6], [1.3, -1.9], [0.1 + 0.3 * EH, -1.6 - 3.8 * EH], F);
    tri(T, [-0.2, -1.9], [0.9, -2.0], [0.25 + 0.25 * EH, -1.9 - 2.6 * EH], In, true);
    if (o.extra) o.extra(T, tri, ln, el);
  }
  // 整個造型以 ax,ay 為準放大 Z 倍（頭變大、身體往畫面外延伸）；切線、雲邊仍用原本的 P 畫
  function zoomed(P, ax, ay, Z) {
    const X = (x) => ax + (x - ax) * Z, Y = (y) => ay + (y - ay) * Z, Q = Object.create(P);
    Q.e = (cx, cy, rx, ry, L, ns) => { P.e(X(cx), Y(cy), rx * Z, ry * Z, L, ns); return Q; };
    Q.r = (x, y, w, h, L, ns) => { P.r(X(x), Y(y), w * Z, h * Z, L, ns); return Q; };
    Q.l = (x1, y1, x2, y2, L, t = 1, ns) => { P.l(X(x1), Y(y1), X(x2), Y(y2), L, t * Z, ns); return Q; };
    Q.t = (x1, y1, x2, y2, x3, y3, L, ns) => { P.t(X(x1), Y(y1), X(x2), Y(y2), X(x3), Y(y3), L, ns); return Q; };
    Q.d = (x, y, L, w = 1, h = 1) => { P.d(X(x), Y(y), L, w * Z, h * Z); return Q; };
    Q.curve = (x0, y0, cx, cy, x1, y1, w, L, ns, n) => { P.curve(X(x0), Y(y0), X(cx), Y(cy), X(x1), Y(y1), w * Z, L, ns, n); return Q; };   // v119：玄霜木后的枝也要跟著縮放
    return Q;
  }
  // 一扇羽毛：從肩膀 sx,sy 往 a0→a1 的方向排開（角度：-90 朝上，-180 朝左）
  function fan(P, sx, sy, a0, a1, lens, L, L2, tipL, wd, rot, shaft) {
    const n = lens.length;
    for (let i = 0; i < n; i++) {
      const a = (a0 + (a1 - a0) * i / (n - 1) + rot) * D2R, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, len = lens[i];
      const bx = sx + dx * 2, by = sy + dy * 2, mx = sx + dx * len * 0.72, my = sy + dy * len * 0.72, tx = sx + dx * len, ty = sy + dy * len, Li = i % 2 ? L2 : L;
      P.t(bx - px * wd * 0.6, by - py * wd * 0.6, bx + px * wd * 0.6, by + py * wd * 0.6, mx + px * wd, my + py * wd, Li)
        .t(bx - px * wd * 0.6, by - py * wd * 0.6, mx + px * wd, my + py * wd, mx - px * wd, my - py * wd, Li)
        .t(mx - px * wd, my - py * wd, mx + px * wd, my + py * wd, tx, ty, Li);
      const qx = sx + dx * len * 0.8, qy = sy + dy * len * 0.8;
      P.t(qx - px * wd * 0.72, qy - py * wd * 0.72, qx + px * wd * 0.72, qy + py * wd * 0.72, tx, ty, tipL);
      if (shaft) P.l(bx, by, sx + dx * len * 0.88, sy + dy * len * 0.88, shaft, 0.22, true);
    }
  }

  // 一扇往上張開的翅膀：翼骨從肩膀 S 經 C 彎到腕 Wr，羽毛掛在翼骨後緣（越靠近腕越長），腕上再開幾根主羽
  // rot：整扇翅膀繞肩膀轉幾度（負的往上抬）
  function wing(P, S, C, Wr, a0, a1, l0, l1, prim, L, L2, tipL, cov, cov2, rot, wd = 1.0) {
    const lag = wv(-0.16) * 8;   // 羽尖比翼骨慢半拍
    const r = rot * D2R, cr = Math.cos(r), sr = Math.sin(r);
    const R = (q) => [S[0] + (q[0] - S[0]) * cr - (q[1] - S[1]) * sr, S[1] + (q[0] - S[0]) * sr + (q[1] - S[1]) * cr];
    const c = R(C), w = R(Wr), Q = [S[0], S[1], c[0], c[1], w[0], w[1]];
    const one = (bx, by, a, len, Li) => {
      const dx = Math.cos(a), dy = Math.sin(a), px = -dy * wd, py = dx * wd, mx = bx + dx * len * 0.7, my = by + dy * len * 0.7, tx = bx + dx * len, ty = by + dy * len;
      P.t(bx - px * 0.7, by - py * 0.7, bx + px * 0.7, by + py * 0.7, mx + px, my + py, Li).t(bx - px * 0.7, by - py * 0.7, mx + px, my + py, mx - px, my - py, Li).t(mx - px, my - py, mx + px, my + py, tx, ty, Li);
      const qx = bx + dx * len * 0.78, qy = by + dy * len * 0.78;
      P.t(qx - px * 0.8, qy - py * 0.8, qx + px * 0.8, qy + py * 0.8, tx, ty, tipL);
    };
    // 腕上的主羽（最外面、最長）
    prim.forEach(([a, len], i) => one(w[0], w[1], (a + rot + lag) * D2R, len, i % 2 ? L2 : L));
    // 翼骨後緣的飛羽：從腕往肩膀畫，靠肩膀的蓋在上面
    const n = 9;
    for (let i = n; i >= 1; i--) { const t = i / n, p = onQ(...Q, t); one(p.x, p.y, (a0 + (a1 - a0) * t + rot + lag * t) * D2R, l0 + (l1 - l0) * t, i % 2 ? L2 : L); }
    // 覆羽：沿翼骨排兩層圓圓的小羽
    for (const [off, sz, Lc] of [[2.6, 1.25, cov2], [1.2, 1.35, cov]]) for (let i = 0; i <= 8; i++) {
      const t = 0.06 + i * 0.115, p = onQ(...Q, t), a = (a0 + (a1 - a0) * t + rot) * D2R;
      P.e(p.x + Math.cos(a) * off, p.y + Math.sin(a) * off, sz, sz * 0.82, Lc);
    }
    tube(P, ...Q, 1.25, 0.8, cov, 14);                                   // 翼骨（前緣）
    return Q;
  }

  // ====================================================================
  //  九霄鸞鳥：仙光環繞、鳳目銳利、羽帶飄逸的九霄神鸞
  // ====================================================================
  MON_DRAW.luan57 = posed(function (P, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f);
    const rot = (W ? -10 : A ? 12 : H ? 16 : 0) + (MonArt.LP == null ? (f && !W && !A && !H ? -4 : 0) : W ? wv(0, 2) * 4 : 6 + wv() * 13);
    // 九霄仙光圓輪（身後淡雅金青仙環，大幅提升仙氣！）
    const hcx = 11.4, hcy = 8.4 + br, hR = 9.2;
    for (let k = 0; k < 28; k++) {
      if (k % 7 === 3) continue;
      const a0 = (-165 + k * 7.5) * D2R, a1 = (-165 + (k + 1) * 7.5) * D2R;
      P.l(hcx + Math.cos(a0) * hR, hcy + Math.sin(a0) * hR * 0.92, hcx + Math.cos(a1) * hR, hcy + Math.sin(a1) * hR * 0.92, k % 2 ? 'q' : 'v', 0.28, true);
    }
    // 飄逸霓裳尾羽＋翠金翎眼（修長柔美，仙氣十足）
    for (const [cx, cy, x1, y1, w, col] of [
      [25.0, 11.2, 32.0, 15.2, 0.85, 'b'],
      [24.4, 15.4, 32.2, 20.6, 0.72, 'p'],
      [26.2, 7.6, 33.0, 8.8, 0.65, 'v'],
    ]) {
      const tv = wv(-0.3 - cy * 0.03) * 1.5;
      P.curve(18.6, 15.0, cx, cy + wf * 0.5 + wv(-0.1 - cy * 0.03) * 0.9, x1, y1 + wf * 0.6 + tv, w, col, false, 12);
      P.e(x1 - 1.2, y1 - 0.4 + wf * 0.6 + tv, 1.0, 0.75, 'c').e(x1 - 1.2, y1 - 0.4 + wf * 0.6 + tv, 0.55, 0.45, 'v', true).d(x1 - 1.3, y1 - 0.5 + wf * 0.6 + tv, 'q', 0.35, 0.35);
    }
    // 遠側高揚仙翼
    wing(P, [16.6, 10.0], [16.4, 2.2], [21.8, -3.8], 18, -48, 5, 10.8, [[-58, 11.4], [-72, 11.8], [-88, 10.2]], 'n', 'b', 'y', 'b', 'n', rot * 0.8 + wv(-0.08) * 3);
    // 纖挺高貴的鳳軀與金翠胸羽（收斂腰腹，體態更修長）
    P.e(16.2, 16.2, 5.6, 4.1, 'a').e(14.4, 12.6, 3.2, 2.9, 'a');
    P.e(12.6, 15.2, 2.3, 3.1, 'y');
    for (const [x, y] of [[11.8, 13.8], [13.2, 14.6], [12.0, 16.0], [13.6, 16.8]]) P.l(x - 0.65, y, x, y + 0.55, 'q', 0.28, true).l(x, y + 0.55, x + 0.65, y, 'q', 0.28, true);
    // 近側主翼：赤金漸層＋微青仙光羽尖
    wing(P, [14.2, 10.8], [11.4, 4.0], [14.0, -2.8], 24, -52, 5.2, 11.8, [[-62, 12.2], [-78, 12.8], [-94, 11.4], [-110, 9.2]], 'b', 'p', 'c', 'a', 'y', rot);
    // 修長優雅 S 形天鵝鳳頸
    for (const [x, y, n] of [[13.6, 12.0, 2], [15.0, 14.2, 3], [16.2, 16.4, 2]]) for (let i = 0; i < n; i++) { const u = x + i * 2.3 - (y > 13 ? 0.4 : 0); P.curve(u - 0.7, y, u, y + 1.5, u + 0.7, y, 0.28, 'a-', true, 6); P.d(u - 0.2, y - 0.2, 'a+', 0.6, 0.45); }
    const hx = W ? 6.4 : A ? 3.4 : H ? 7.4 : 5.4 + wv(0.3) * 0.6, hy = (W ? 4.0 : A ? 8.4 : H ? 4.8 : 5.4) + br;
    const NECK = [12.8, 13.2, 9.2, 12.0 + (A ? -1.0 : 0), hx + 1.2, hy + 0.9];
    tube(P, ...NECK, 2.05, 1.18, 'a', 18);
    tube(P, 12.2, 14.0, 8.6, 12.8, hx + 0.7, hy + 1.4, 1.15, 0.65, 'y', 14);
    for (let i = 0; i < 6; i++) {
      const t = 0.14 + i * 0.13, p = onQ(...NECK, t), r = 2.0 - t * 0.85;
      const bx = p.x + p.nx * r * 0.6, by = p.y + p.ny * r * 0.6;
      P.t(bx - p.tx * 0.65, by - p.ty * 0.65, bx + p.tx * 0.65, by + p.ty * 0.65, bx + p.nx * 1.6 - p.tx * 1.5, by + p.ny * 1.6 - p.ty * 1.5, i % 2 ? 'c' : 'p');
    }
    // 頭頂後掠三道流雲仙翎（向後彎掠，尊貴優雅不呆板）
    for (const t of [0.2, 0.36, 0.52, 0.68, 0.84]) { const p = onQ(...NECK, t), q = 1.5 - t * 0.6; P.curve(p.x - p.nx * q, p.y - p.ny * q, p.x + p.tx * 0.9, p.y + p.ty * 0.9, p.x + p.nx * q, p.y + p.ny * q, 0.26, 'a-', true, 6); }
    const cr = W ? -10 : H ? 10 : 0;
    for (const [dx, dy, len, a] of [[0.9, -1.3, 9.4, -38], [1.2, -0.9, 8.0, -20], [0.5, -1.5, 7.2, -58]]) {
      const aa = (a + cr) * D2R, x0 = hx + dx, y0 = hy + dy, x1 = x0 + Math.cos(aa) * len, y1 = y0 + Math.sin(aa) * len + wf * 0.3 + wv(-0.2 - len * 0.03) * 0.9;
      P.curve(x0, y0, (x0 + x1) / 2 + 1.0, (y0 + y1) / 2 - 1.4, x1, y1, 0.45, 'q', true, 10);
      P.e(x1, y1, 1.05, 0.85, 'c').e(x1, y1, 0.68, 0.55, 'v', true).d(x1 - 0.15, y1 - 0.15, 'q', 0.35, 0.35);
    }
    // 凌厲銳利神凰首（去除雞冠垂肉，改銳角猛禽額骨＋鉤金長喙＋斜飛青金鳳目！）
    P.t(hx - 1.8, hy - 0.6, hx + 1.6, hy - 1.7, hx + 1.8, hy + 0.9, 'a');
    P.e(hx + 0.1, hy, 2.0, 1.55, 'a');
    // 後掠銳利耳羽與頰翎（勾勒出帥氣鳳顏）
    P.t(hx + 0.6, hy - 1.5, hx + 2.4, hy - 0.5, hx + 4.4, hy - 2.6, 'b');
    P.t(hx + 1.0, hy - 1.2, hx + 2.2, hy - 0.6, hx + 3.8, hy - 2.2, 'c', true);
    P.t(hx + 0.8, hy + 0.2, hx + 2.2, hy + 1.2, hx + 4.0, hy + 0.2, 'p');
    P.l(hx + 0.8, hy + 0.7, hx + 3.4, hy + 0.3, 'q', 0.28, true);
    // 銳利鷹鉤金玉長喙
    const op = W ? 0.9 : A ? 1.0 : H ? 0.2 : 0.12;
    if (op > 0.3) P.t(hx - 1.4, hy + 0.6, hx - 4.9, hy + 0.5, hx - 4.3, hy + 0.85 + op * 1.7, 'r');
    P.t(hx - 1.3, hy + 0.6, hx - 4.5, hy + 0.8 + op * 1.7, hx - 1.5, hy + 1.45 + op * 0.5, 'k');
    P.t(hx - 1.4, hy - 0.65, hx - 1.3, hy + 0.65, hx - 5.4, hy + 0.5, 'q');
    P.t(hx - 5.4, hy + 0.5, hx - 4.3, hy + 0.2, hx - 4.9, hy + 1.35, 'c');
    P.l(hx - 1.6, hy - 0.45, hx - 4.8, hy + 0.35, 'w', 0.25, true);
    // 凌厲斜挑鳳目（深紅眼線框＋熾金青瞳＋後飄仙光眼尾！）
    P.l(hx - 1.8, hy - 0.75, hx + 0.6, hy - 1.25, 'r', 0.48, true);
    if (H) P.l(hx - 1.4, hy - 0.45, hx + 0.1, hy - 0.75, 'o', 0.35);
    else {
      P.t(hx - 1.6, hy - 0.35, hx + 0.35, hy - 0.95, hx - 0.1, hy - 0.15, 'q', true);
      P.d(hx - 0.95, hy - 0.62, 'v', 0.48, 0.48);
      P.d(hx - 1.0, hy - 0.65, 'w', 0.26, 0.26);
      P.l(hx + 0.25, hy - 0.85, hx + 2.8, hy - 1.55, 'v', 0.32, true);
      P.l(hx + 0.4, hy - 0.75, hx + 2.2, hy - 1.3, 'q', 0.22, true);
    }
    if (W) P.e(12.4, 14.4, 1.8, 1.8, 'q', true).e(12.4, 14.4, 0.9, 0.9, 'w', true);
    // 繞身飄舞的仙靈光帶（如敦煌仙帛般環繞頸胸，仙氣拉滿！）
    P.curve(3.4, 13.6 + wf * 0.4, 9.6, 17.8, 17.2, 13.8 - wf * 0.4, 0.45, 'v', true, 12);
    P.curve(4.0, 13.4 + wf * 0.4, 9.8, 17.4, 16.6, 13.7 - wf * 0.4, 0.22, 'q', true, 10);
    // 出手時仙爪破雲
    if (A) { P.l(14.2, 19.6, 9.4, 17.6, 'k', 1.0); for (const [dx, dy] of [[-2.0, -0.8], [-2.2, 0.4], [-1.4, 1.4]]) P.l(9.4, 17.6, 9.4 + dx, 17.6 + dy, 'k', 0.6).t(9.4 + dx - 0.3, 17.6 + dy - 0.3, 9.4 + dx + 0.3, 17.6 + dy + 0.3, 9.4 + dx * 1.35, 17.6 + dy * 1.35 + 0.5, 'o'); }
    // 浮空仙火星點
    for (const [x, y, Lc] of [[24.0, 1.0, 'q'], [9.6, -2.0, 'v'], [20.0, -4.6, 'q'], [2.4, 11.6, 'v'], [21.8, 7.6, 'q'], [6.4, 16.0, 'q']]) P.d(x, y - wf * 0.5, Lc, 0.55, 0.55);
    // 托著身體的一團祥雲：一朵一朵的，兩頭拖著細細的雲尾（在瑤闕正殿裡，不是一整片雲海）
    cutBelow(P, 23.3);   // 圖鑑裡站著的全身圖（luan61）畫到這裡為止，不要雲
    const cw = wv(0.2) * 0.4;
    P.curve(-1.6 + cw, 21.2, 3.0, 22.4, 8.0, 21.4, 0.7, 'm', false, 10).curve(30.6 - cw, 21.0, 25.6, 22.5, 20.6, 21.4, 0.7, 'm', false, 10);
    for (const [x, y, a, b] of [[4.4, 20.9, 2.6, 1.3], [8.4, 20.1, 3.1, 1.9], [13.4, 20.7, 3.4, 1.7], [18.4, 20.0, 3.4, 2.0], [23.0, 20.8, 2.9, 1.4], [10.6, 22.0, 2.6, 0.9], [17.0, 22.2, 3.0, 0.9]]) P.e(x, y + wf * 0.2, a, b, 'm');
    for (const [x, y, r] of [[7.6, 19.2, 1.7], [17.6, 19.0, 1.9], [12.8, 20.0, 1.5], [22.2, 20.2, 1.3], [4.0, 20.4, 1.1]]) P.e(x, y + wf * 0.2, r, 0.5, 'q', true);
  });

  // ====================================================================
  //  玄霜木后（v119，原本是霜尾狐后；仙俠造型重修）：一棵通體結冰的千年寒梅古樹，
  //  從樹幹長出冰女上半身，頭戴冰晶寒梅玉冠、披霜銀長髮、身繞流雲冰紗仙帶與交領玄冰木衣；
  //  雙臂化作不對稱的蒼勁虯枝撐起寒梅垂柳樹冠，枝頭綴著淡紫霜花與晶瑩冰稜，根際簇生冰晶雪丘。
  //  平常閉眼；蓄力、出手與二階覺醒（frost57w）睜眼放出青白怒光，樹幹靈脈、后冠與仙帶一同亮起。
  //  戰場和圖鑑（frost61，縮小 0.78 倍放進格子）共用這個畫法
  // ====================================================================
  // 姿勢用的整體變形（跟 SIZE58.kit 的 tf 一樣；這一段載入得比較早，先自己寫一份）
  function tfQ(P, ax, ay, Z, dx, dy, rot = 0) {
    const c = Math.cos(rot) * Z, s = Math.sin(rot) * Z;
    const X = (x, y) => ax + (x - ax) * c - (y - ay) * s + dx, Y = (x, y) => ay + (x - ax) * s + (y - ay) * c + dy, Q = Object.create(P);
    Q.e = (cx, cy, rx, ry, L, ns) => { P.e(X(cx, cy), Y(cx, cy), rx * Z, ry * Z, L, ns); return Q; };
    Q.l = (x1, y1, x2, y2, L, t = 1, ns) => { P.l(X(x1, y1), Y(x1, y1), X(x2, y2), Y(x2, y2), L, t * Z, ns); return Q; };
    Q.t = (x1, y1, x2, y2, x3, y3, L, ns) => { P.t(X(x1, y1), Y(x1, y1), X(x2, y2), Y(x2, y2), X(x3, y3), Y(x3, y3), L, ns); return Q; };
    Q.d = (x, y, L, w = 1, h = 1) => { P.d(X(x, y), Y(x, y), L, w * Z, h * Z); return Q; };
    Q.curve = (x0, y0, cx, cy, x1, y1, w, L, ns, n) => { P.curve(X(x0, y0), Y(x0, y0), X(cx, cy), Y(cx, cy), X(x1, y1), Y(x1, y1), w * Z, L, ns, n); return Q; };
    return Q;
  }
  // 蒼勁虯曲的古梅冰枝：刻意帶曲折張力，枝節與末梢記下來開霜花、掛雪松層與冰柳
  function bough(P, x, y, ang, len, w, depth, seed, leaves, knots, sway) {
    const a = ang * Math.PI / 180, x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len + sway * (4 - depth) * 0.14;
    const bend = (((seed * 37) % 7) - 3) * 0.18 * len;
    const mx = (x + x1) / 2 - Math.sin(a) * bend, my = (y + y1) / 2 + Math.cos(a) * bend;
    P.curve(x, y, mx, my, x1, y1, w, 'g', false, 10);
    if (w >= 0.45) P.curve(x, y - 0.12, mx, my - 0.12, x1, y1 - 0.12, Math.max(0.16, w * 0.3), 'h', true, 8);
    if (depth === 1) knots.push([mx, my, seed]);
    if (depth <= 0) { leaves.push([x1, y1, seed]); return; }
    const sp1 = 22 + (seed % 3) * 8, sp2 = 26 + ((seed + 1) % 3) * 7;
    bough(P, x1, y1, ang - sp1, len * 0.72, w * 0.64, depth - 1, seed * 3 + 1, leaves, knots, sway);
    bough(P, x1, y1, ang + sp2 * 0.82, len * 0.64, w * 0.58, depth - 1, seed * 3 + 2, leaves, knots, sway);
  }
  // 仙俠寒松雪雲葉層（扁長錯落、下暗上雪，不像圓滾滾的花椰菜）＋垂絲冰稜
  function leafClump(P, x, y, s, seed, back, awake) {
    if (back) { P.e(x + 0.2, y + 0.45, 2.3 * s, 0.95 * s, 'n'); return; }
    const o = (seed % 5) * 0.18;
    P.e(x - 0.85 * s, y + 0.12, 1.35 * s, 0.62 * s, 'k').e(x + 0.9 * s, y + 0.18, 1.25 * s, 0.58 * s, 'k').e(x + 0.05, y - 0.35 * s, 1.55 * s, 0.68 * s, 'k');
    P.e(x - 0.25 * s - o * 0.25, y - 0.55 * s, 1.15 * s, 0.36 * s, 'q', true);
    P.e(x + 0.55 * s, y - 0.32 * s, 0.65 * s, 0.24 * s, 'm', true);
    // 垂絲冰柳與細長冰稜（二階覺醒時冰稜拉長、亮出青光）
    const extra = awake ? 0.65 : 0;
    for (let i = 0; i < 2; i++) {
      const ix = x - 0.75 * s + i * 1.35 * s + o, iy = y + 0.48 * s, ih = 1.0 + ((seed + i) % 3) * 0.55 + extra;
      P.t(ix - 0.22, iy, ix + 0.22, iy, ix + 0.04, iy + ih, awake ? 'c' : 'q');
      if (awake) P.l(ix, iy + 0.15, ix + 0.02, iy + ih * 0.75, 'w', 0.14, true);
    }
  }
  // 一朵小巧的淡紫紅寒梅霜花（在冰藍古枝間點出仙俠梅韻）
  function frostBlossom(P, x, y, awake) {
    P.d(x - 0.42, y - 0.22, 'u', 0.46, 0.46).d(x + 0.06, y - 0.34, 'z', 0.42, 0.42).d(x - 0.14, y + 0.08, 'u', 0.42, 0.42);
    P.d(x - 0.12, y - 0.12, awake ? 'e' : 'w', 0.26, 0.26);
  }
  function frostQueen(P0, f, pose, awake) {
    const { W, A, H, br, wf: wf0 } = poseOf(pose, f), b = br, wf = MonArt.LP == null ? wf0 : wf0 * 1.6 + wv(0.2) * 0.7;
    const open = !H && (awake || W || A);
    const Z = 1.24, AX = 12.2, AY = 15.0;
    const dx = A ? -0.8 : H ? 0.5 : W ? 0.2 : 0, dy = W ? -0.4 : 0.2 * (A || H ? 1 : 0), rot = A ? -0.08 : H ? 0.08 : W ? 0.03 : 0;
    const U = tfQ(P0, AX, AY, Z, dx, dy, rot);
    const cs = Math.cos(rot) * Z, sn = Math.sin(rot) * Z;
    const at = (x, y) => [AX + (x - AX) * cs - (y - AY) * sn + dx, AY + (x - AX) * sn + (y - AY) * cs + dy];
    const P = P0;
    const hx = 11.4, hy = 6.9 + b;
    // 不對稱仙姿雙臂：近側高舉往右上方拱出華蓋主枝；遠側優雅平展微揚，自然托起垂柳梅枝
    const ns = [9.7, 10.1 + b], ne = [7.1, 8.2 + b * 0.6], nw = [5.2, 4.6];
    const fs = [13.7, 10.0 + b], fe = [16.5, 8.4 + b * 0.6], fw = [18.8, 5.8];
    const NW = at(...nw), FW = at(...fw), sway = wf * 0.32 + (W ? -0.45 : 0) + (A ? 0.35 : 0);
    // ---------- 1. 樹冠：蒼勁不對稱寒梅古枝（左側高拱華蓋、右側舒展垂枝） ----------
    const leaves = [], knots = [];
    // 左手主枝高拱覆頂成天然仙蓋
    for (const [S0, ang, len, w, d, sd] of [
      [NW, -44, 4.7, 1.05, 2, 1],   // 橫越頭頂上方的蒼勁華蓋主枝
      [NW, -96, 4.1, 0.9, 2, 2],    // 左上挺立寒枝
      [NW, -156, 3.9, 0.8, 1, 3],   // 向左舒展的斜枝
      [FW, -74, 4.0, 0.9, 2, 4],    // 右上呼應華蓋
      [FW, -26, 4.5, 0.9, 2, 5],    // 向右飄逸延伸的古梅長枝
      [FW, 14, 3.2, 0.65, 1, 6],    // 右側低垂枝梢
    ]) bough(P, S0[0], S0[1], ang, len, w, d, sd, leaves, knots, sway);
    // 枝下細長的垂絲冰藤（帶出仙俠垂柳飄逸感）
    for (const [vx, vy, len] of [[3.2, 4.2, 4.6], [7.0, 1.8, 3.4], [16.8, 2.2, 3.8], [21.2, 5.2, 5.0], [22.4, 7.6, 4.2]]) {
      const sw = wf * 0.45;
      P.curve(vx, vy, vx - 0.3 + sw * 0.5, vy + len * 0.55, vx + sw, vy + len, 0.22, awake ? 'c' : 'k', true, 8);
      P.d(vx + sw - 0.12, vy + len - 0.1, awake ? 'e' : 'q', 0.32, 0.45);
    }
    for (const [x, y, sd] of leaves) leafClump(P, x, y, 1.12, sd, true, awake);
    for (const [x, y, sd] of leaves) leafClump(P, x, y, 0.96 + (sd % 3) * 0.08, sd, false, awake);
    // 寒梅霜花（枝頭與虯枝節點都有點點淡紫霜花）
    leaves.forEach(([x, y, sd], i) => { if (i % 2 === 0) frostBlossom(P, x - 0.3 + (sd % 3) * 0.35, y - 0.25, awake); });
    knots.forEach(([x, y], i) => { if (i % 2) frostBlossom(P, x, y - 0.2, awake); });
    // ---------- 2. 背後流雲霜紗披帛（仙帶上弧＋飛天 S 形飄尾，輕盈捲揚） ----------
    const rbL = awake ? 'e' : 'c', rbH = awake ? 'w' : 'q';
    U.curve(6.6, 8.6 + b, 11.6, 3.0 + b - wf * 0.25, 16.8, 8.3 + b, 0.56, rbL, false, 14);
    U.curve(7.0, 8.5 + b, 11.6, 3.3 + b - wf * 0.25, 16.4, 8.2 + b, 0.22, rbH, true, 12);
    // 左側仙帶：先繞過肘後再優雅向外上捲（S 形流線）
    U.curve(6.6, 8.8 + b, 5.2, 11.8 + b, 3.2, 12.6 + b + wf * 0.25, 0.46, rbL, false, 10);
    U.curve(3.2, 12.6 + b + wf * 0.25, 1.4, 13.0 + b + wf * 0.35, 1.8, 10.9 + b - wf * 0.2, 0.36, rbL, false, 8);
    U.curve(6.5, 8.8 + b, 5.1, 11.6 + b, 3.2, 12.3 + b + wf * 0.25, 0.16, rbH, true, 10);
    U.curve(3.2, 12.3 + b + wf * 0.25, 1.6, 12.6 + b + wf * 0.35, 1.9, 11.0 + b - wf * 0.2, 0.14, rbH, true, 8);
    // 右側仙帶：柔婉下垂再輕輕上揚收尾
    U.curve(16.8, 8.4 + b, 18.4, 11.2 + b, 20.4, 11.8 + b - wf * 0.25, 0.44, rbL, false, 10);
    U.curve(20.4, 11.8 + b - wf * 0.25, 22.0, 12.0 + b - wf * 0.3, 21.8, 10.1 + b + wf * 0.2, 0.34, rbL, false, 8);
    U.curve(16.8, 8.4 + b, 18.3, 11.0 + b, 20.3, 11.5 + b - wf * 0.25, 0.16, rbH, true, 10);
    U.curve(20.3, 11.5 + b - wf * 0.25, 21.8, 11.7 + b - wf * 0.3, 21.6, 10.2 + b + wf * 0.2, 0.14, rbH, true, 8);
    // ---------- 3. 霜銀冰藍飄逸長髮（與深色古樹幹拉開明暗對比！） ----------
    U.t(hx - 1.2, hy - 1.2, hx + 1.8, hy - 1.0, 15.6, 14.4 + b, 'v');
    U.t(hx - 0.6, hy + 0.2, 15.6, 14.4 + b, 11.6, 14.8 + b, 'v');
    U.e(hx + 0.2, hy - 0.35, 1.62, 1.78, 'v');
    // 飄散的冰銀長髮縷
    U.curve(hx + 1.5, hy + 0.1, 16.2, 9.2 + b, 17.6 + wf * 0.4, 13.2 + b, 0.56, 'v', false, 12);
    U.curve(hx + 1.1, hy + 0.9, 15.2, 10.8 + b, 16.0 + wf * 0.3, 14.0 + b, 0.42, 'f', false, 10);
    U.curve(hx - 1.1, hy + 0.6, 8.6, 10.6 + b, 7.6 - wf * 0.25, 13.4 + b, 0.44, 'v', false, 10);
    for (const [x0, y0, x1, y1] of [[hx + 0.8, hy - 1.2, 14.6, 12.8], [hx + 1.4, hy - 0.1, 16.2, 11.8], [hx - 0.9, hy + 0.4, 8.4, 12.2]])
      U.l(x0, y0, x1, y1 + b, 'V', 0.22, true);
    // ---------- 4. 千年古樹幹與盤曲老根 ----------
    P.t(8.4, 13.0 + b, 16.0, 12.4 + b, 19.6, 21.8, 'g').t(8.4, 13.0 + b, 19.6, 21.8, 4.6, 21.8, 'g');
    P.e(7.8, 15.8, 1.2, 1.9, 'g').e(16.8, 15.2, 1.3, 2.0, 'g');
    P.e(6.4, 19.6, 2.8, 2.4, 'g').e(18.2, 19.6, 2.8, 2.5, 'g');
    P.t(15.8, 12.4 + b, 19.6, 21.8, 15.8, 21.8, 'j');
    P.e(18.4, 19.8, 1.8, 2.0, 'j');
    // 盤根錯節的老樹根
    for (const [x0, y0, cx, cy, x1, y1, w] of [[6.4, 19.8, 3.2, 20.3, 0.6, 22.4, 1.35], [8.8, 20.8, 6.2, 22.3, 3.6, 23.1, 1.0], [18.2, 19.8, 21.2, 20.2, 23.8, 22.4, 1.35], [16.0, 20.8, 18.6, 22.3, 20.8, 23.1, 1.0]])
      P.curve(x0, y0, cx, cy, x1, y1, w, 'g', false, 12);
    // 樹皮深紋與受霜高光棱
    for (const [x0, y0, cx, cy, x1, y1] of [[10.2, 15.2, 9.4, 18.0, 8.6, 21.4], [12.4, 15.6, 13.0, 18.2, 12.0, 21.6], [14.4, 15.0, 15.4, 17.8, 15.0, 21.4], [7.6, 17.6, 6.6, 19.4, 5.0, 21.2], [16.8, 17.0, 18.0, 19.0, 18.8, 21.2]])
      P.curve(x0, y0, cx, cy, x1, y1, 0.3, 'j', true, 10);
    for (const [x0, y0, cx, cy, x1, y1] of [[9.2, 14.4, 8.2, 17.0, 6.8, 19.2], [5.4, 20.0, 3.8, 20.8, 2.2, 21.8]])
      P.curve(x0, y0, cx, cy, x1, y1, 0.25, 'h', true, 10);
    P.e(13.6, 18.6, 0.75, 1.15, 'j', true).e(13.7, 18.8, 0.45, 0.8, 'x', true);
    // 樹根節點積雪（高低錯落的自然雪丘，不用筆直水平白板）
    for (const [x, y, rx, ry] of [[7.6, 14.4, 0.95, 0.4], [6.0, 17.8, 1.45, 0.45], [18.0, 17.6, 1.4, 0.45], [3.2, 22.0, 2.6, 0.72], [8.6, 22.6, 3.2, 0.65], [15.4, 22.5, 3.4, 0.68], [20.8, 22.1, 2.5, 0.7]])
      P.e(x, y, rx, ry, 'm', true);
    for (const [x, y, rx] of [[5.4, 22.5, 1.8], [12.0, 22.8, 2.4], [18.6, 22.5, 1.8]]) P.e(x, y, rx, 0.42, 'q', true);
    // 根際簇生的多面透明冰晶尖簇
    for (const [x, y, h, ww] of [[2.8, 22.2, 2.8, 0.55], [4.1, 22.5, 1.8, 0.42], [6.6, 22.6, 1.5, 0.38], [21.2, 22.2, 2.7, 0.55], [19.8, 22.5, 1.7, 0.42], [17.4, 22.6, 1.4, 0.36]]) {
      P.t(x - ww, y, x + ww, y, x, y - h, 'k');
      P.l(x - 0.12, y - 0.15, x - 0.04, y - h + 0.35, awake ? 'w' : 'q', 0.24, true);
    }
    // ---------- 5. 遠側手臂（廣袖冰紗漸化作古木枝臂） ----------
    U.t(fs[0] - 0.3, fs[1] + 0.2, fe[0] - 0.2, fe[1] + 0.2, fe[0] - 1.2, fe[1] + 2.5, 'c'); // 飄逸冰紗殘袖
    U.l(fs[0], fs[1], fe[0], fe[1], 'p', 0.96).l(fe[0], fe[1], fw[0], fw[1], 'p', 0.82);
    U.l(fe[0] + (fw[0] - fe[0]) * 0.25, fe[1] + (fw[1] - fe[1]) * 0.25, fw[0], fw[1], 'g', 1.1);
    U.e(fw[0], fw[1], 0.72, 0.72, 'g');
    // ---------- 6. 上半身與東方仙俠交領玄冰木衣 ----------
    U.t(9.2, 9.9 + b, 14.4, 9.8 + b, 13.7, 14.2 + b, 's').t(9.2, 9.9 + b, 13.7, 14.2 + b, 10.2, 14.3 + b, 's');
    U.e(9.6, 10.2 + b, 0.82, 0.62, 's');
    U.l(13.5, 10.2 + b, 13.6, 13.6 + b, 'p', 0.42, true);
    U.l(10.1, 10.1 + b, 11.7, 10.5 + b, 'p', 0.14, true).l(11.7, 10.5 + b, 13.1, 10.1 + b, 'p', 0.14, true);
    // 交領右衽玄冰木紋上衣（深玄藍衣身襯托亮銀冰邊與瓷白鎖骨，輪廓分明）
    U.t(9.3, 10.3 + b, 14.3, 10.2 + b, 14.5, 15.5 + b, 'd').t(9.3, 10.3 + b, 14.5, 15.5 + b, 9.3, 15.5 + b, 'd');
    // 領口露出鎖骨的仙家 V 字開領
    U.t(10.5, 10.0 + b, 12.9, 10.0 + b, 11.7, 11.8 + b, 's', true);
    // 交叉冰紗衣襟滾邊（右衽交領）
    U.l(10.2, 10.1 + b, 12.4, 12.6 + b, 'c', 0.34, true).l(13.2, 10.0 + b, 11.0, 12.5 + b, 'q', 0.32, true);
    U.l(10.4, 10.3 + b, 12.2, 12.4 + b, 'w', 0.12, true);
    // 肩部雲肩式玄冰木甲與垂墜冰葉邊
    U.t(8.9, 10.2 + b, 10.4, 10.1 + b, 9.2, 11.6 + b, 'g').t(14.5, 10.1 + b, 13.0, 10.0 + b, 14.4, 11.5 + b, 'g');
    // 腰間古樹皮往上攀附的紋理（保留「長在樹裡」的核心特徵）
    U.t(9.5, 12.6 + b, 14.2, 12.5 + b, 14.6, 15.6 + b, 'g').t(9.5, 12.6 + b, 14.6, 15.6 + b, 9.2, 15.6 + b, 'g');
    for (const [x0, y0, cx, cy, x1, y1] of [[10.0, 12.4, 10.4, 13.6, 10.6, 15.2], [12.8, 12.3, 13.1, 13.6, 12.6, 15.2], [11.5, 12.8, 11.4, 14.0, 11.7, 15.6]])
      U.curve(x0, y0 + b, cx, cy + b, x1, y1 + b, 0.25, 'h', true, 8);
    // 胸前玄冰玉佩與垂落玉穗
    U.d(11.45, 12.15 + b, awake ? 'e' : 'y', 0.56, 0.56).d(11.58, 12.26 + b, 'w', 0.24, 0.24);
    U.l(11.7, 12.8 + b, 11.7 + wf * 0.15, 15.0 + b, 'c', 0.24, true).d(11.6 + wf * 0.15, 14.9 + b, 'q', 0.3, 0.45);
    // ---------- 7. 頸、臉、霜銀瀏海與冰晶寒梅后冠 ----------
    U.l(11.4, 7.8 + b, 11.6, 10.1 + b, 's', 0.86);
    U.l(12.0, 8.2 + b, 12.1, 9.8 + b, 'p', 0.22, true);
    U.e(hx, hy, 1.08, 1.36, 's', true);
    U.t(hx - 0.9, hy + 0.38, hx + 0.84, hy + 0.48, hx - 0.1, hy + 1.56, 's', true);
    U.l(hx + 0.78, hy - 0.1, hx + 0.58, hy + 0.88, 'p', 0.24, true);
    // 垂落臉頰兩側的霜銀鬢髮（長至鎖骨，帶亮銀高光）
    U.t(hx - 1.24, hy - 1.1, hx - 0.74, hy - 0.85, hx - 1.35, hy + 2.3, 'v');
    U.t(hx + 0.74, hy - 1.1, hx + 1.32, hy - 0.72, hx + 1.32, hy + 2.4, 'v');
    U.l(hx - 1.08, hy - 0.6, hx - 1.18, hy + 1.8, 'V', 0.16, true).l(hx + 1.08, hy - 0.5, hx + 1.16, hy + 1.8, 'V', 0.16, true);
    U.curve(hx - 1.08, hy - 0.92, hx - 0.08, hy - 1.72, hx + 1.12, hy - 0.92, 0.42, 'v', false, 8);
    U.d(hx - 0.22, hy + 0.34, 'p', 0.18, 0.28);
    // 眉眼：因頭髮改為亮銀冰藍，眉眼改用深藍黑 'j' 才夠銳利有神！
    if (open) {
      U.l(hx - 0.94, hy - 0.72, hx - 0.24, hy - 0.42, 'j', 0.24, true).l(hx + 0.08, hy - 0.42, hx + 0.72, hy - 0.7, 'j', 0.24, true);
      U.d(hx - 0.88, hy - 0.36, 'j', 0.68, 0.48).d(hx + 0.04, hy - 0.36, 'j', 0.64, 0.48);
      U.d(hx - 0.78, hy - 0.26, 'e', 0.48, 0.3).d(hx + 0.12, hy - 0.26, 'e', 0.46, 0.3);
      U.d(hx - 0.6, hy - 0.26, 'w', 0.2, 0.3).d(hx + 0.26, hy - 0.26, 'w', 0.2, 0.3);
      if (awake || A) {
        U.d(hx - 1.28, hy - 0.52, 'y', 0.4, 0.22).d(hx + 0.72, hy - 0.52, 'y', 0.38, 0.22);
        U.d(hx - 1.62, hy - 0.76, 'e', 0.28, 0.2).d(hx + 1.04, hy - 0.76, 'e', 0.26, 0.2);
      }
    } else {
      U.d(hx - 0.84, hy - 0.2, 'j', 0.52, 0.24).d(hx + 0.1, hy - 0.2, 'j', 0.5, 0.24);
      U.d(hx - 0.84, hy - 0.06, 'f', 0.16, 0.14).d(hx + 0.46, hy - 0.06, 'f', 0.16, 0.14);
    }
    if (A) U.e(hx - 0.12, hy + 0.86, 0.26, 0.28, 'x', true);
    else U.d(hx - 0.32, hy + 0.84, 'r', 0.42, 0.16);
    // 眉間一點淡紫寒梅花鈿
    U.d(hx - 0.16, hy - 0.78, awake ? 'e' : 'u', 0.22, 0.24);
    // 高聳冰晶寒梅后冠＋兩側鳳羽玉枝＋垂墜冰晶步搖
    U.curve(hx - 1.15, hy - 1.22, hx, hy - 1.56, hx + 1.15, hy - 1.22, 0.32, 'c', false, 8);
    U.t(hx - 0.38, hy - 1.38, hx + 0.38, hy - 1.38, hx, hy - 3.35, 'c');          // 中央高聳主冠尖
    U.l(hx, hy - 1.55, hx, hy - 3.05, 'w', 0.18, true);
    U.t(hx - 1.05, hy - 1.25, hx - 0.45, hy - 1.38, hx - 1.55, hy - 2.65, 'q');   // 左鳳翼玉釵
    U.t(hx + 0.45, hy - 1.38, hx + 1.05, hy - 1.25, hx + 1.55, hy - 2.65, 'q');   // 右鳳翼玉釵
    U.d(hx - 0.26, hy - 2.02, awake ? 'e' : 'y', 0.52, 0.52).d(hx - 0.12, hy - 1.9, 'w', 0.22, 0.22); // 冠心玄冰玉珠
    // 兩側垂墜冰晶步搖
    for (const sg of [-1, 1]) {
      const bx = hx + sg * 1.42, by = hy - 0.95;
      U.l(bx, by, bx + sg * 0.18 + wf * 0.12, by + 1.35, 'q', 0.16, true);
      U.d(bx + sg * 0.06 + wf * 0.12, by + 1.28, awake ? 'e' : 'y', 0.26, 0.32);
    }
    // ---------- 8. 近側手臂（廣袖冰紗＋古樹皮攀附＋仙帶前繞） ----------
    U.t(ns[0] + 0.2, ns[1] + 0.3, ne[0] + 0.2, ne[1] + 0.3, ne[0] + 1.3, ne[1] + 2.6, 'c'); // 飄逸冰紗殘袖
    U.l(ns[0] - 0.1, ns[1] + 0.7, ne[0] + 0.8, ne[1] + 2.2, 'q', 0.18, true);
    U.l(ns[0], ns[1], ne[0], ne[1], 's', 1.0).l(ne[0], ne[1], nw[0], nw[1], 's', 0.85);
    U.l(ne[0] + 0.3, ne[1] + 0.3, ns[0] + 0.2, ns[1] - 0.1, 'p', 0.2, true);
    U.l(ne[0] + (nw[0] - ne[0]) * 0.25, ne[1] + (nw[1] - ne[1]) * 0.25, nw[0], nw[1], 'g', 1.15);
    U.curve(ne[0] + 0.2, ne[1] - 0.3, ne[0] - 0.3, ne[1] + 0.6, ns[0] - 0.7, ns[1] - 0.5, 0.22, 'h', false, 8);
    for (const t of [0.45, 0.72]) U.d(ne[0] + (nw[0] - ne[0]) * t - 0.45, ne[1] + (nw[1] - ne[1]) * t, 'h', 0.3, 0.3);
    U.e(nw[0], nw[1], 0.75, 0.75, 'g');
    // ---------- 9. 二階覺醒（frost57w）：樹幹、根脈、枝臂透出青白玄冰靈脈 ----------
    if (awake) {
      for (const [x0, y0, cx, cy, x1, y1] of [
        [12.2, 21.8, 13.0, 18.0, 12.6, 14.8], [8.2, 21.4, 9.6, 18.6, 10.1, 15.6],
        [17.0, 21.4, 15.8, 18.8, 15.3, 15.6], [2.8, 22.4, 4.8, 21.2, 6.8, 20.0], [21.4, 22.4, 19.8, 21.2, 17.8, 19.8],
      ]) P.curve(x0, y0, cx, cy, x1, y1, 0.24, 'e', true, 10);
      U.l(nw[0] + 0.2, nw[1] + 0.3, ne[0] - 0.1, ne[1] - 0.2, 'e', 0.18, true).l(fw[0] - 0.1, fw[1] + 0.3, fe[0] + 0.1, fe[1] - 0.2, 'e', 0.18, true);
      // 冠心與胸前玉佩綻出細星芒
      U.l(hx - 0.75, hy - 1.8, hx + 0.75, hy - 1.8, 'w', 0.14, true).l(hx, hy - 2.55, hx, hy - 1.15, 'w', 0.14, true);
    }
    if (W) for (const [x, y] of [[2.2, 3.0], [7.2, 0.8], [16.8, 1.0], [21.6, 3.2], [1.2, 8.2], [23.2, 8.2]]) P.t(x - 0.35, y, x + 0.35, y, x, y - 0.9, 'q').t(x - 0.35, y, x + 0.35, y, x, y + 0.9, 'q');
    if (A) for (const [x, h, w] of [[0.4, 6.4, 1.1], [2.8, 4.4, 0.9], [-1.6, 4.2, 0.8], [4.8, 2.8, 0.7]]) { P.t(x - w, 22.6, x + w, 22.6, x - 0.4, 22.6 - h, 'k'); P.l(x - 0.1, 22.4, x - 0.4, 22.6 - h + 0.7, 'q', 0.25, true); }
    if (H) for (const [x, y] of [[21.0, 9.0], [22.2, 11.0], [21.2, 13.2]]) P.t(x, y, x + 0.8, y + 0.3, x + 0.3, y + 0.9, 'q');
  }
  MON_DRAW.frost57 = posed(function (P0, f, pose) { frostQueen(P0, f, pose); });
  // 變身以後：眼睛一直睜著（戰場造型照 BOSS57.T 的 awake 換）
  MON_DRAW.frost57w = posed(function (P0, f, pose) { frostQueen(P0, f, pose, true); });



  // 一撮軟毛：根部圓、往毛尖慢慢收細，順著 bend 彎過去；下面壓一道暗影、上緣一條柔光。ang 是角度（0 往右、90 往下）
  function houndTuft(P, x, y, ang, len, w, L, bend = 26, lite = true) {
    const a0 = ang * D2R, a1 = (ang + bend) * D2R, mx = x + Math.cos(a0) * len * 0.55, my = y + Math.sin(a0) * len * 0.55, ex = mx + Math.cos(a1) * len * 0.5, ey = my + Math.sin(a1) * len * 0.5;
    const n = Math.max(6, Math.ceil(len * 3)), at = (t) => [qb(x, mx, ex, t), qb(y, my, ey, t)], rad = (t) => w * (t < 0.35 ? 0.8 + 0.2 * t / 0.35 : Math.pow(1 - (t - 0.35) / 0.65, 0.75) + 0.08);
    for (let i = 0; i <= n; i++) { const t = i / n, [u, v] = at(t), q = rad(t); P.e(u + 0.1, v + 0.32, q, q, L + '-'); }
    for (let i = 0; i <= n; i++) { const t = i / n, [u, v] = at(t), q = rad(t); P.e(u, v, q, q, L); }
    if (lite) for (let i = 2; i <= n * 0.8; i++) { const t = i / n, [u, v] = at(t), q = rad(t); P.e(u + (Math.sin(a0) > 0.5 ? -q * 0.45 : 0), v - q * 0.4, 0.2, 0.2, L + '+'); }
  }
  // 一圈圈疊起來的鬃毛：外圈先畫，毛從頸背往後倒，越往下越垂
  function houndMane(P, cx, cy, rows) { for (const [R, n, len, w, Ls] of rows) for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0, a = (-108 + 178 * t) * D2R; houndTuft(P, cx + Math.cos(a) * R, cy + Math.sin(a) * R * 1.12, -32 + 118 * t + wv(-i * 0.09 - R * 0.2) * 9, len * (1.02 - 0.34 * t) * (0.88 + (i % 3) * 0.12), w, Ls[i % Ls.length], 24 - 34 * t); } }
  // 毛茸茸的大尾巴：中段蓬鬆，兩側的毛一層層往尾尖倒
  function houndTail(P, x0, y0, cx, cy, x1, y1, rm, L, tipL) {
    fluff(P, x0, y0, cx, cy, x1, y1, rm, L, tipL, 0.74, 24);
    for (const t of [0.94, 0.84, 0.74, 0.62, 0.5, 0.38, 0.26]) { const x = qb(x0, cx, x1, t), y = qb(y0, cy, y1, t), dx = (1 - t) * (cx - x0) + t * (x1 - cx), dy = (1 - t) * (cy - y0) + t * (y1 - cy), an = Math.atan2(dy, dx) / D2R, q = rm * (t < 0.4 ? 0.45 + 0.55 * t / 0.4 : 1 - Math.pow((t - 0.4) / 0.6, 1.5)), K = t > 0.72 ? tipL : L;
      for (const sd of [-1, 1]) houndTuft(P, x - Math.sin(an * D2R) * q * 0.45 * sd, y + Math.cos(an * D2R) * q * 0.45 * sd, an + sd * 24, rm * (0.55 + 0.6 * q / rm), 0.1 + q * 0.36, K, -sd * 30, t < 0.8); }
  }
  // 犬類頭目共用的身形：胸深、腰往上收、後腿的膝和飛節看得出來。c 胸、m 腰、h 臀（都是 [x, y, 半徑]）
  function houndLimb(P, pts, L) { for (let i = 0; i + 1 < pts.length; i++) { const p = pts[i], q = pts[i + 1]; tube(P, p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, q[0], q[1], p[2], q[2], L, 9); } }
  function houndPaw(P, x, y, L, claw, s = 1) { P.e(x, y, 1.35 * s, 0.75 * s, L); for (const d of [-1.0, -0.3, 0.4]) P.t(x + d * s - 0.28, y + 0.25, x + d * s + 0.28, y + 0.25, x + d * s - 0.55, y + 1.05 * s, claw, true); }
  function houndBody(P, c, m, h, L) {
    P.e(c[0], c[1], c[2], c[2] * 1.12, L);
    tube(P, c[0], c[1] - 0.5, (c[0] + m[0]) / 2, c[1] - 0.9, m[0], m[1], c[2] * 0.92, m[2], L, 12);
    tube(P, m[0], m[1], (m[0] + h[0]) / 2, m[1] - 0.5, h[0], h[1], m[2], h[2], L, 12);
    for (const [t, dy] of [[0.95, 0.5], [0.72, 0.9], [0.5, 0.4], [0.3, 1.0], [0.1, 0.5]]) { const x = c[0] + (h[0] - c[0]) * t, y = c[1] - 1.2 + dy; houndTuft(P, x, y, 12 + (dy > 0.8 ? 16 : 0), 2.0, 0.6, L, 22); }   // 背和側腹順著身體倒的毛
  }

  // ====================================================================
  //  玄尾妖狐：壓低身子從黑霧裡探出來，尾巴像煙一樣竄起，身邊飄著狐火
  // ====================================================================
  MON_DRAW.black57 = posed(function (P0, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f), P = zoomed(P0, 3, 21, 1.12);
    // 狐火
    const fires = [[2.0, 6.4, 1.5], [24.6, -1.0, 1.6]];
    if (W) fires.push([1.2, 11.0, 1.9], [3.6, 9.4, 1.4]);
    for (const [x, y, s] of fires) P.flame(x, y + s - wf * 0.4 + wv(x * 0.05) * 0.7, s, s * 1.8, 'k', 'q', f);
    // 五條大尾巴：從臀部往上展開成一把扇，中段最粗，每條都有順著尾巴走的毛流，尾尖燒著狐火
    const TAIL = [[-40, 13.0, 1.6, 0.8], [-140, 15.8, 1.55, 0.25], [-65, 16.0, 1.75, 0.7], [-116, 17.6, 1.75, 0.45], [-91, 19.0, 1.95, 0.6]];
    TAIL.forEach(([deg, len, fat, sd], i) => {
      const a = (deg + (W ? (deg + 100) * 0.14 : A ? -7 : H ? 6 : 0) + wv(i * 0.17) * 7) * D2R, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, L2 = len + (W ? 1.0 : 0) - (H ? 1.2 : 0);
      const at = (t) => { const w = Math.sin(t * Math.PI * 1.45 + (0.3 * f)) * 2.7 * sd * t + wv(i * 0.17 - 0.15 - t * 0.5) * 1.7 * t; return [19.4 + dx * L2 * t + px * w, 14.0 + dy * L2 * t + py * w]; };
      const rad = (t) => fat * (t < 0.55 ? 0.3 + 0.7 * Math.sin(t / 0.55 * Math.PI / 2) : Math.max(0.1, Math.pow(1 - (t - 0.55) / 0.45, 0.72)));
      const n = 30, dark = i % 2 ? 'h' : 'a';
      for (let k = 0; k <= n; k++) { const t = k / n, [x, y] = at(t), r = rad(t) + 0.5; P.e(x, y, r, r, 'o', true); }   // 尾巴和尾巴之間的暗縫
      for (let k = 0; k <= n; k++) { const t = k / n, [x, y] = at(t), r = rad(t); P.e(x, y, r, r, t > 0.7 ? 'w' : 'm'); }
      for (let k = 0; k <= n; k++) { const t = k / n, [x, y] = at(t), r = rad(t); if (t <= 0.7) P.e(x + 0.42, y + 0.2, r * 0.86, r * 0.92, dark); }   // 左邊留一道受光的邊
      for (const [t0, L] of [[0.92, 'w'], [0.82, 'w'], [0.73, 'w'], [0.62, dark], [0.5, dark], [0.38, dark]]) for (const q of [-1, 1]) {   // 兩側蓬起來的軟毛，一層層往尾尖倒
        const [x, y] = at(t0), r = rad(t0) * q, nx = at(Math.min(1, t0 + 0.05)), an = Math.atan2(nx[1] - y, nx[0] - x) / D2R;
        houndTuft(P, x + px * r * 0.45, y + py * r * 0.45, an + q * 17, 0.5 + Math.abs(r) * 1.3, 0.1 + Math.abs(r) * 0.36, L, -q * 28, t0 < 0.8);
      }
      { const u = at(0.76), v = at(0.86), z = at(0.98); P.curve(u[0], u[1], v[0], v[1], z[0], z[1], 0.32, 'k', true, 10); }
      const tip = at(1); P.flame(tip[0], tip[1] + 0.9, 1.2, 3.0, 'q', 'k', f);
    });
    houndLimb(P, [[20.0, 14.6, 1.8], [21.8, 17.2, 1.1], [23.8, 18.6, 0.7], [22.8, 20.2, 0.7]], 'h'); houndPaw(P, 22.2, 20.4, 'h', 't', 0.8);
    houndBody(P, [12.4, 13.6, 3.0 + wv(0.1) * 0.14], [16.8, 13.4, 1.65], [19.8, 14.0, 2.4], 'a');
    houndLimb(P, [[19.4, 14.6, 2.3], [17.6, 17.4, 1.2], [20.4, 18.7, 0.8], [19.4, 20.2, 0.75]], 'a'); houndPaw(P, 18.8, 20.4, 'a', 't', 0.9);
    for (const [x, y, an] of [[19.0, 13.6, 66], [18.0, 15.0, 80], [19.8, 15.2, 62]]) houndTuft(P, x, y, an, 2.0, 0.62, 'a', 26);
    for (const [x, y, an] of [[12.6, 15.2, 72], [11.4, 15.4, 86], [10.4, 14.6, 98]]) houndTuft(P, x, y, an, 2.2, 0.68, 'h', 16);   // 胸前的長毛
    houndMane(P, 11.4, 13.0, [[2.5, 8, 3.0, 0.8, ['h', 'a']], [1.5, 6, 2.6, 0.8, ['a']]]);
    // 遠側的前腳
    houndLimb(P, [[12.8, 14.6, 1.5], [11.0, 17.4, 0.9], [10.0, 20.2, 0.7]], 'h'); houndPaw(P, 9.4, 20.4, 'h', 't', 0.8);
    // 脖子、頭：低低地往前探
    const hx = W ? 6.8 : A ? 3.8 : H ? 7.6 : 6.2 + wv(0.25) * 0.6, hy = (W ? 9.4 : A ? 12.6 : H ? 10.2 : 11.2) + br;
    const tl = W ? -0.25 : A ? 0.25 : H ? -0.25 : 0.12 + wv(0.4) * 0.06, jaw = W ? 0.95 : A ? 0.85 : H ? 0.1 : 0.3;
    tube(P, 12.0, 13.2, 9.8, 11.6, hx + 0.8, hy + 0.5, 2.6, 2.0, 'a', 12);
    canineHead(P, hx, hy, 1.1, tl, jaw, { soft: true, fur: 'a', lite: 'm', dark: 'h', inner: 'p', eye: 'e', mouth: 'r', fang: 't', nose: 'o', mark: 'n', ruff: 'h', sn: 3.6, ear: 1.15, shut: H, glow: W ? 'q' : null });
    // 近側的前腳：爪子按在霧上；出手時抬起來往前抓
    const claws = (x, y, s2) => { for (const [dx, dy] of [[-1.3, -0.5], [-1.5, 0.3], [-1.1, 1.0]]) P.t(x + dx * 0.6, y + dy * 0.6 - 0.22, x + dx * 0.6, y + dy * 0.6 + 0.22, x + dx * s2, y + dy * s2 + 0.25, 't'); };
    if (A) { houndLimb(P, [[11.2, 14.4, 1.8], [7.4, 17.4, 1.1], [4.0, 17.8, 0.9]], 'a'); P.e(3.4, 17.9, 1.3, 1.0, 'a'); claws(2.8, 17.9, 1.9); }
    else { houndLimb(P, [[11.2, 14.4, 1.8], [7.8, 17.2, 1.05], [5.8, 20.0, 0.75]], 'a'); P.e(5.0, 20.2, 1.3, 0.75, 'a'); claws(4.0, 20.2, 1.5); }
    // 黑霧
    rim(P0, 21.0, -1, 30, 'm', 2.4, 1.0, wf);
    for (const [x, y] of [[3.0, 19.6], [12.0, 19.4], [20.4, 19.6]]) P0.e(x + wf * 0.4, y - wf * 0.3, 0.8, 0.5, 'm');
  });

  // ====================================================================
  //  流霞蛟王：一條巨蛇，長身在霞海裡拱出兩道彎，昂起頭來吐著蛇信
  // ====================================================================
  // 蛇背上的菱形花紋
  function diamonds(P, Q, n, r, from, to) {
    for (let i = 0; i < n; i++) {
      const t = from + (to - from) * i / Math.max(1, n - 1), p = onQ(...Q, t), cx = p.x - p.nx * r * 0.42, cy = p.y - p.ny * r * 0.42;
      P.t(cx - p.tx * 0.85, cy - p.ty * 0.85, cx + p.tx * 0.85, cy + p.ty * 0.85, cx - p.nx * 0.7, cy - p.ny * 0.7, 'b').t(cx - p.tx * 0.85, cy - p.ty * 0.85, cx + p.tx * 0.85, cy + p.ty * 0.85, cx + p.nx * 0.7, cy + p.ny * 0.7, 'b');
      P.d(cx - 0.25, cy - 0.25, 'w', 0.5, 0.5);
    }
  }
  // 脖子上的花紋：一圈圈紫色的環帶，兩邊鑲淡金色的細邊，環帶之間點一顆金點
  function neckBands(P, Q, n, r0, r1, from, to) {
    for (let i = 0; i < n; i++) {
      const t = from + (to - from) * i / Math.max(1, n - 1), p = onQ(...Q, t), r = r0 + (r1 - r0) * t;
      const a = [p.x - p.nx * r * 0.95, p.y - p.ny * r * 0.95], b = [p.x + p.nx * r * 0.25, p.y + p.ny * r * 0.25];
      P.l(a[0], a[1], b[0], b[1], 'f', 0.75);
      for (const sg of [-1, 1]) P.l(a[0] + p.tx * 0.55 * sg, a[1] + p.ty * 0.55 * sg, b[0] + p.tx * 0.55 * sg, b[1] + p.ty * 0.55 * sg, 'k', 0.2, true);
      if (i < n - 1) { const q = onQ(...Q, t + (to - from) / Math.max(1, n - 1) / 2), rr = r0 + (r1 - r0) * t; P.d(q.x - q.nx * rr * 0.45 - 0.25, q.y - q.ny * rr * 0.45 - 0.25, 'k', 0.5, 0.5); }
    }
  }
  // 蛇頭（朝左）：扁平的楔形頭、豎瞳、長毒牙、分岔的蛇信
  function snakeHead(P, ox, oy, s, tl, jaw, o = {}) {
    const c = Math.cos(tl), sn = Math.sin(tl);
    const T = (x, y) => [ox + (x * c - y * sn) * s, oy + (x * sn + y * c) * s];
    const ja = -jaw * 0.95, jc = Math.cos(ja), js = Math.sin(ja), hx0 = 0.8, hy0 = 0.5;
    const J = (x, y) => { const dx = x - hx0, dy = y - hy0; return T(hx0 + dx * jc - dy * js, hy0 + dx * js + dy * jc); };
    const tri = (M, a, b, d, L, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]), C = M(d[0], d[1]); P.t(A[0], A[1], B[0], B[1], C[0], C[1], L, ns); };
    const ln = (M, a, b, L, w, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]); P.l(A[0], A[1], B[0], B[1], L, w * s, ns); };
    const el = (M, a, rx, ry, L, ns) => { const A = M(a[0], a[1]); P.e(A[0], A[1], rx * s, ry * s, L, ns); };
    const crv = (a, b, d, w, L, n = 10) => { let p = T(a[0], a[1]); for (let i = 1; i <= n; i++) { const t = i / n, q = T(qb(a[0], b[0], d[0], t), qb(a[1], b[1], d[1], t)); P.l(p[0], p[1], q[0], q[1], L, Math.max(0.3, w * (1 - t * 0.7)) * s); p = q; } };
    // 獨角：從額頭往後上方彎，一節一節的
    crv([-1.1, -1.8], [0.0, -4.6], [2.9, -5.9], 1.05, 'k');
    for (const t of [0.25, 0.48, 0.7]) { const x = qb(-1.1, 0.0, 2.9, t), y = qb(-1.8, -4.6, -5.9, t); const a = T(x - 0.45, y + 0.1), b = T(x + 0.35, y - 0.25); P.l(a[0], a[1], b[0], b[1], 'b', 0.2 * s, true); }
    // 嘴裡
    if (jaw > 0.05) { const a = T(-5.2, 0.45), b = T(0.8, 0.6), c2 = J(-4.8, 0.8), d = J(0.6, 0.9); P.t(a[0], a[1], b[0], b[1], c2[0], c2[1], 'r').t(b[0], b[1], c2[0], c2[1], d[0], d[1], 'r'); }
    // 下顎（淺色的下巴鱗）
    tri(J, [0.9, 0.6], [-4.9, 0.75], [-4.4, 1.5], 'h'); tri(J, [0.9, 0.6], [-4.4, 1.5], [0.6, 1.7], 'h');
    if (jaw > 0.3) for (const x of [-3.6, -2.4]) tri(J, [x - 0.2, 0.75], [x + 0.2, 0.75], [x, 0.2], 't', true);
    // 蛇信
    if (o.tongue) { const a = J(-4.6, 1.0), b = T(-7.4 - jaw * 0.6, 1.2 + jaw * 1.4); P.l(a[0], a[1], b[0], b[1], 'g', 0.3 * s, true); const u = T(-8.3 - jaw * 0.6, 0.7 + jaw * 1.4), d = T(-8.2 - jaw * 0.6, 1.8 + jaw * 1.4); P.l(b[0], b[1], u[0], u[1], 'g', 0.26 * s, true).l(b[0], b[1], d[0], d[1], 'g', 0.26 * s, true); }
    // 上顎、頭頂
    el(T, [0.2, -0.5], 2.0, 1.45, 'a');
    tri(T, [1.4, -1.7], [-1.6, -2.0], [-1.0, 0.6], 'a'); tri(T, [-1.6, -2.0], [-4.6, -1.3], [-1.0, 0.6], 'a');
    tri(T, [-4.6, -1.3], [-5.7, -0.3], [-1.0, 0.6], 'a'); tri(T, [-5.7, -0.3], [-5.4, 0.5], [-1.0, 0.6], 'a'); tri(T, [-1.0, 0.6], [1.6, 0.2], [1.4, -1.7], 'a');
    ln(T, [-5.4, 0.42], [0.7, 0.62], 'b', 0.3);                          // 嘴縫
    // 毒牙
    const fg = jaw > 0.3 ? 1.35 : 1;
    tri(T, [-4.7, 0.35], [-4.15, 0.35], [-4.45, 0.35 + 1.5 * fg], 't', true); tri(T, [-3.5, 0.45], [-3.1, 0.45], [-3.3, 0.45 + 0.8 * fg], 't', true);
    // 頭頂的鱗片
    for (const [x, y] of [[-3.8, -1.1], [-0.2, -1.3], [0.9, -0.8]]) el(T, [x, y], 0.5, 0.36, 'b');
    { const n = T(-5.1, -0.55); P.d(n[0] - 0.2 * s, n[1] - 0.2 * s, 'o', 0.4 * s, 0.4 * s); }
    // 眼睛：細長上挑、發著金光的豎瞳，眼尾拖一道光
    if (o.shut) ln(T, [-3.1, -0.8], [-1.3, -1.3], 'o', 0.4);
    else {
      tri(T, [-3.4, -0.7], [-1.1, -1.6], [-1.5, -0.55], 'e', true); tri(T, [-3.4, -0.7], [-1.5, -0.55], [-2.7, -0.4], 'e', true);
      ln(T, [-2.1, -1.3], [-2.2, -0.5], 'o', 0.32, true);
      el(T, [-2.75, -0.85], 0.17, 0.17, 'n', true);
      ln(T, [-1.1, -1.6], [0.7, -1.95], 'f', 0.3, true);
    }
    // 壓低的眉骨：讓眼神看起來兇
    tri(T, [-3.7, -1.05], [-1.0, -2.3], [-0.5, -1.65], 'b');
  }

  MON_DRAW.snake57 = posed(function (P, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f);
    const hx = W ? 6.8 : A ? 4.0 : H ? 7.8 : 6.0 + wv(0.25) * 0.8, hy = (W ? 4.4 : A ? 8.8 : H ? 5.2 : 6.0) + br;
    const tl = W ? -0.18 : A ? 0.2 : H ? -0.32 : 0.04, jaw = W ? 1.0 : A ? 0.95 : H ? 0.1 : 0.12;
    // 遠的那道彎（尾巴那段）
    const AB = [25.8, 21.8, 28.8, 7.4 + wf * 0.3 + wv(-0.35) * 1.2, 32.0, 21.8];
    tube(P, ...AB, 1.9, 1.6, 'a', 18); wyrmBelly(P, AB, 6, 1.9, 1.6, 0.05, 0.95, true); diamonds(P, AB, 4, 1.8, 0.15, 0.6);
    // 近的那道彎
    const AA = [14.6, 21.8, 19.2, -0.6 + wf * 0.3 + wv(-0.15) * 1.2, 24.0, 21.8];
    tube(P, ...AA, 2.3, 2.2, 'a', 24); wyrmBelly(P, AA, 8, 2.3, 2.2, 0.05, 0.95, true); diamonds(P, AA, 6, 2.3, 0.12, 0.88);
    // 脖子：從水裡昂起來
    const NECK = [hx + 1.4, hy + 1.0, hx + 7.6, hy + 6.4, 11.4, 22.4];
    tube(P, ...NECK, 2.0, 2.9, 'a', 26); wyrmBelly(P, NECK, 10, 2.0, 2.9, 0.18, 0.95, true); neckBands(P, NECK, 6, 2.0, 2.9, 0.14, 0.86);
    // 頭
    snakeHead(P, hx, hy, 1.15, tl, jaw, { shut: H, tongue: W || (!A && !H && (MonArt.LP == null ? f : MonArt.LP % 0.5 < 0.2)) });
    // 蓄力時嘴前聚起一團水
    if (W) P.e(hx - 7.0, hy + 2.6, 1.4, 1.4, 'q', true).e(hx - 7.0, hy + 2.6, 0.7, 0.7, 'n', true);
    // 霞海：只在蛇身實際入水的四處畫貼合浪沫（移除空曠水面的孤立橫線）
    cutBelow(P, 21.4);
    for (const [x, w] of [[11.4, 3.1], [14.6, 2.4], [24.0, 2.4], [25.8, 2.0]]) {
      P.e(x, 21.35, w + wf * 0.25, 0.35, 'n', true);
      P.l(x - w * 0.65, 21.35, x + w * 0.65, 21.35, 'q', 0.22, true);
    }
    for (const [x, y] of [[9.8, 20.4], [16.2, 20.2], [22.6, 20.4], [27.2, 20.1]]) P.d(x, y - wf * 0.45, 'n', 0.45, 0.45);
  });

  // —— 圖鑑用的全身：盤成兩圈的巨蛇，頸上環紋、獨角 ——
  function coil(P, cx, cy, rx, ry, r, half) {
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const a = (half ? 0 : Math.PI) + Math.PI * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      P.e(x, y, r, r * 0.9, 'a');
      if (half) P.e(x, y + r * 0.45, r * 0.55, r * 0.4, 'h');
    }
    if (half) for (let i = 0; i < n; i++) {                               // 每一圈下緣一道暗線，盤起來的兩圈才分得開
      const a = Math.PI * i / n, a2 = Math.PI * (i + 1) / n;
      P.l(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + r * 0.78, cx + Math.cos(a2) * rx, cy + Math.sin(a2) * ry + r * 0.78, 'b', 0.4, true);
    }
    if (half) for (let i = 1; i < 6; i += 2) { const a = Math.PI * i / 6, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry - r * 0.35; P.t(x - 0.6, y, x + 0.6, y, x, y - 0.6, 'b').t(x - 0.6, y, x + 0.6, y, x, y + 0.5, 'b'); }
  }
  MON_DRAW.snakefull57 = function (P, f) {
    const b = f ? 0.3 : 0, hx = 7.0, hy = 5.4 + b;
    coil(P, 12.6, 18.6, 7.2, 2.4, 1.8, false); coil(P, 12.6, 18.6, 7.2, 2.4, 1.8, true);
    tube(P, 19.4, 19.4, 21.6, 19.8, 22.8, 17.0, 1.2, 0.35, 'a', 10);                      // 尾巴
    coil(P, 13.6, 15.6, 5.4, 1.9, 1.6, false); coil(P, 13.6, 15.6, 5.4, 1.9, 1.6, true);
    const NECK = [hx + 1.2, hy + 0.9, 17.4, 6.6, 16.6, 15.0];
    tube(P, ...NECK, 1.3, 1.7, 'a', 18); wyrmBelly(P, NECK, 6, 1.3, 1.7, 0.2, 0.9, false); neckBands(P, NECK, 4, 1.3, 1.7, 0.18, 0.8);
    snakeHead(P, hx, hy, 0.75, 0.05, f ? 0.3 : 0.1, { tongue: !!f });
  };
  // 仙霧：戰場上繞著蛇身慢慢轉的半透明霧帶（身後一層、身前一層）
  const MIST57 = [
    // 中心 u,v、半徑、傾斜、轉速、幾段、每段多長、粗細
    [9.6, 12.6, 7.8, 2.0, -0.18, 0.55, 2, 2.4, 4],
    [19.6, 15.6, 9.8, 2.4, 0.08, -0.4, 2, 2.2, 4],
    [7.2, 4.8, 5.6, 1.4, -0.25, 0.8, 1, 2.4, 3],
  ];
  let mistC = null;
  BOSS57.fx = BOSS57.fx || {};
  // 天狼星獸周圍浮起的星辰：地上的雲海慢慢升起光點，一明一滅；身邊還有一圈星子繞著走，近的幾顆連成星座
  const star57 = (g, x, y, r, a, c, tail = 0) => {   // 一格 2×2，和頭目的像素一樣大；r 是星芒有幾格長（0 是一個小光點）
    x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; a = Math.max(0, Math.min(1, a));
    const px = (u, v, w = 1, h = 1) => g.fillRect(x + u * 2, y + v * 2, w * 2, h * 2);
    g.fillStyle = c; for (let k = 1; k <= tail; k++) { g.globalAlpha = a * 0.4 * (1 - k / (tail + 1)); px(0, r + k); }   // 往上飄時拖在下面的一點光
    g.fillStyle = '#6f9cff'; for (const [q, al] of [[r + 2, 0.13], [r + 1, 0.22]]) { g.globalAlpha = a * al; for (let d = -q; d <= q; d++) { const h = q - Math.abs(d); px(d, -h, 1, h * 2 + 1); } }
    g.globalAlpha = a; g.fillStyle = c; px(-r, 0, r * 2 + 1); px(0, -r, 1, r * 2 + 1);
    g.fillStyle = '#ffffff'; px(0, 0); if (r > 2) { px(-1, 0, 3); px(0, -1, 1, 3); }
  };
  const fr57 = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  BOSS57.fx.skywolf = function (g, x, y, w, t, layer) {
    const run = typeof Explore !== 'undefined' ? Explore.run : null, A = typeof Explore !== 'undefined' && Explore.anim;
    const fade = run && !run.battle && !run.encounter && A ? Math.max(0, Math.min(1, (A.enemyDie || 0) / EX_DIE_FADE)) : 1;
    if (fade <= 0.01) return;
    const back = layer === 'back', COL = ['#fff8d0', '#cfe0ff', '#a8c4ff', '#ffe8a0'];
    g.save();
    try {
      for (let i = 0; i < 26; i++) {                                     // 往上浮的星
        if ((i % 3 === 0) === back) continue;
        const sp = 0.05 + fr57(i) * 0.06, ph = (t * sp + fr57(i + 40)) % 1, px = x + w * (-0.12 + fr57(i + 80) * 1.12) + Math.sin(t * 0.9 + i * 2) * 4, py = y + w * (0.98 - ph * 1.02);
        const tw = 0.6 + 0.4 * Math.sin(t * (2 + fr57(i + 9) * 3) + i), r = i % 6 === 1 ? 3 : i % 2 ? 1 : 0;
        star57(g, px, py, r, fade * Math.pow(Math.sin(Math.PI * ph), 0.6) * tw, COL[i % 4], 2 + r);
      }
      const pts = [];
      for (let i = 0; i < 7; i++) {                                      // 繞著身體走的一圈
        const a = t * 0.35 + i * Math.PI * 2 / 7, sn = Math.sin(a);
        pts.push([x + w * 0.47 + Math.cos(a) * w * 0.55, y + w * 0.5 + sn * w * 0.13 + Math.cos(a) * w * -0.1 + Math.sin(t * 1.3 + i) * 2, sn > 0]);
      }
      for (let i = 0; i < 7; i++) {
        const p = pts[i], q = pts[(i + 1) % 7]; if (p[2] === back) continue;
        if (q[2] === p[2] && i % 3 !== 2) { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5); g.fillStyle = '#cfe0ff'; g.globalAlpha = fade * 0.55; for (let k = 1; k < n; k++) g.fillRect(Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), 2, 1); }
        star57(g, p[0], p[1], i % 3 === 0 ? 2 : 1, fade * (0.75 + 0.25 * Math.sin(t * 3 + i * 1.7)), COL[i % 4]);
      }
    } finally { g.restore(); }
  };
  BOSS57.fx.xiadragon = function (g, x, y, w, t, layer) {
    if (typeof document === 'undefined') return;
    if (!mistC) { mistC = document.createElement('canvas'); mistC.width = 320; mistC.height = 180; }
    const m = mistC.getContext('2d'), k = w / 24;
    m.clearRect(0, 0, 320, 180); let x0 = 320, x1 = 0, y0 = 180, y1 = 0;   // v201：記下霧實際佔的範圍，最後只貼那一塊
    for (const [cx, cy, rx, ry, tilt, sp, arcs, span, th] of MIST57) {
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (let a = 0; a < arcs; a++) {
        const a0 = t * sp + a * Math.PI * 2 / arcs + cx, n = 30;
        for (let i = 0; i <= n; i++) {
          const s2 = i / n, ang = a0 + span * s2;
          if ((layer === 'front') !== (Math.sin(ang) > 0)) continue;
          const ex = Math.cos(ang) * rx, ey = Math.sin(ang) * ry, u = cx + ex * ct - ey * st, v = cy + ex * st + ey * ct;
          const prof = Math.pow(Math.sin(Math.PI * s2), 0.8), hh = Math.max(1, Math.round(th * prof));
          const px = Math.round((x + u * k) / 2) * 2, py = Math.round((y + v * k) / 2) * 2;
          m.fillStyle = '#efe0ff'; m.fillRect(px - 2, py - hh * 2 + 2, 4, hh * 4 - 2); x0 = Math.min(x0, px - 2); x1 = Math.max(x1, px + 2); y0 = Math.min(y0, py - hh * 2 + 2); y1 = Math.max(y1, py + hh * 2);
          if (hh > 1) { m.fillStyle = '#ffffff'; m.fillRect(px - 2, py - hh + 2, 4, hh * 2 - 2); }
        }
      }
    }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(320, x1); y1 = Math.min(180, y1); if (x1 <= x0 || y1 <= y0) return;
    g.save(); g.globalAlpha = layer === 'front' ? 0.55 : 0.6; g.drawImage(mistC, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); g.restore();
  };

  // ====================================================================
  //  天狼星獸：踏在雲海上的巨狼，身上有星點、星線，額頭一顆天狼星
  // ====================================================================
  MON_DRAW.wolf57 = posed(function (P0, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f), P = zoomed(P0, 2, 21, 1.13);
    const hx = W ? 7.8 : A ? 4.6 : H ? 8.6 : 7.0 + wv(0.25) * 0.5, hy = (W ? 7.6 : A ? 11.2 : H ? 8.4 : 9.0) + br;
    const tl = W ? -0.62 : A ? 0.25 : H ? -0.25 : 0, jaw = W ? 0.85 : A ? 0.9 : H ? 0.1 : 0.15;
    // 尾巴：在右後方捲起來
    houndTail(P, 21.8, 13.0, 26.2 + wv(0.12) * 1.2, 9.0, 21.6 + wv() * 2.6, 1.4 - wf * 0.4, 2.5, 'a', 'k');
    // 身體、四條腿：遠側的腿先畫
    houndLimb(P, [[22.0, 14.0, 2.0], [23.6, 17.0, 1.3], [25.8, 18.6, 0.8], [24.6, 20.3, 0.8]], 'b'); houndPaw(P, 24.0, 20.5, 'b', 'k', 0.9);
    houndLimb(P, [[12.4, 14.6, 1.8], [10.4, 17.4, 1.15], [9.8, 20.2, 0.85]], 'b'); houndPaw(P, 9.2, 20.5, 'b', 'k', 0.95);
    houndBody(P, [12.8, 13.2, 3.2 + wv(0.1) * 0.14], [18.0, 12.7, 1.75], [21.6, 13.4, 2.6], 'a');
    houndLimb(P, [[21.2, 14.2, 2.7], [19.4, 17.2, 1.5], [22.4, 18.7, 0.95], [21.4, 20.3, 0.9]], 'a'); houndPaw(P, 20.7, 20.5, 'a', 'k');
    for (const [x, y, an] of [[21.4, 13.2, 66], [20.2, 14.8, 76]]) houndTuft(P, x, y, an, 2.4, 0.7, 'a', 26);   // 大腿的長毛
    for (let i = 0; i < 4; i++) houndTuft(P, 14.6 + i * 1.2, 14.9 - i * 0.42, 40, 1.5, 0.5, 'b', 30, false);   // 腰腹的長毛
    // 頸背的鬃毛：一圈豎起來的尖毛
    P.e(11.6, 12.0, 3.0, 3.7, 'a');
    houndMane(P, 11.4, 12.0, [[3.2, 9, 3.6, 0.95, ['b', 'a']], [2.3, 7, 3.2, 0.95, ['a']], [1.2, 5, 2.8, 0.9, ['a']]]);
    // 胸前的白毛
    P.e(9.9, 14.0, 1.4, 2.3, 'k');
    for (const [x, y, an] of [[10.8, 15.6, 78], [9.8, 15.6, 92], [10.4, 14.0, 80], [9.2, 14.2, 98], [9.8, 12.6, 84], [8.8, 12.6, 104]]) houndTuft(P, x, y, an, 2.3, 0.72, 'k', 14);
    // 脖子、頭
    tube(P, 11.0, 12.6, 9.6, 9.8, hx + 0.8, hy + 0.6, 2.6, 2.0, 'a', 12);
    canineHead(P, hx, hy, 1.2, tl, jaw, {
      soft: true, fur: 'a', lite: 'k', dark: 'b', inner: 'p', eye: 'e', mouth: 'r', fang: 't', nose: 'o', sn: 4.1, sw: 0.95, ear: 1.05, shut: H, glow: W ? 'q' : null,
      extra: (T, tri, ln, el) => {                                      // 額頭的天狼星
        const c = T(-0.9, -2.0), s2 = W ? 1.5 : 1.1;
        P.l(c[0] - s2, c[1], c[0] + s2, c[1], 'q', 0.35, true).l(c[0], c[1] - s2, c[0], c[1] + s2, 'q', 0.35, true).e(c[0], c[1], 0.45, 0.45, 'q', true);
      },
    });
    for (const [x, y, an] of [[11.4, 9.4, 22], [11.0, 10.8, 44], [10.4, 12.0, 66]]) houndTuft(P, x, y + br * 0.5, an, 2.8, 0.85, 'a', 26);   // 蓋住脖子和肩的毛
    // 肩膀
    // 近側的前腳
    if (A) { houndLimb(P, [[11.4, 14.6, 2.2], [7.8, 17.0, 1.4], [4.4, 17.2, 1.1]], 'a'); P.e(3.8, 17.4, 1.5, 1.2, 'a'); for (const [dx, dy] of [[-1.3, -0.7], [-1.5, 0.2], [-1.1, 1.0]]) P.t(3.4 + dx * 0.6, 17.4 + dy * 0.6 - 0.25, 3.4 + dx * 0.6, 17.4 + dy * 0.6 + 0.25, 3.4 + dx * 1.8, 17.4 + dy * 1.8 + 0.3, 'k'); }
    else { houndLimb(P, [[11.4, 14.8, 2.2], [8.0, 17.4, 1.35], [6.4, 20.1, 0.95]], 'a'); houndPaw(P, 5.7, 20.4, 'a', 'k', 1.1); }
    // 身上的星座
    const S = [[14.6, 11.6], [17.0, 12.8], [19.8, 11.6], [21.4, 14.0], [16.2, 14.6], [23.4, 12.6]];
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [1, 4], [3, 5]]) P.l(S[a][0], S[a][1], S[b][0], S[b][1], 'v', 0.22, true);
    for (const [x, y] of S) P.d(x - 0.3, y - 0.3, 'q', 0.6, 0.6);
    for (const [x, y] of [[12.6, 10.6], [20.0, 16.6], [26.0, 6.0], [25.0, 2.8]]) P.d(x, y, 'k', 0.4, 0.4);
    // 近處浮著的幾顆小星（圖鑑也看得到；戰鬥裡會動的那一圈在 BOSS57.fx.skywolf）
    for (const [x, y, r] of [[1.8, 5.0, 0.7], [15.8, 3.4, 0.7]]) { const v = y - wf * 0.5; P0.l(x - r, v, x + r, v, 'q', 0.28, true).l(x, v - r, x, v + r, 'q', 0.28, true).d(x - 0.25, v - 0.25, 't', 0.5, 0.5); }
    // 雲海
    rim(P0, 20.9, -1, 32, 'm', 2.8, 1.1, wf);
  });

  // ====================================================================
  //  隕星天狗：撕裂星穹裂口、吞噬金月、身披隕岩星炎的兇悍噬月凶獸！
  // ====================================================================
  MON_DRAW.hound57 = posed(function (P0, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f), P = zoomed(P0, 1, 20, 1.17);
    const hx = W ? 7.0 : A ? 3.4 : H ? 8.0 : 6.0 + wv(0.25) * 0.6, hy = (W ? 6.0 : A ? 10.2 : H ? 7.0 : 8.0) + br;
    const tl = W ? -0.45 : A ? 0.24 : H ? -0.28 : 0.06, jaw = W ? 0.95 : A ? 1.0 : H ? 0.1 : 0.72 + wv(0.35) * 0.2;
    const out = A ? -1.8 : H ? 0.6 : 0;
    if (!BOSS57.rift93) {   // v93：打開 BOSS57.rift93 時，這道裂隙和裡面的月亮改由 v93entry2.js 在身後另外畫（會動）
    // 破空撕裂的狹長星空裂隙（上下收尖、破碎裂雷，不再像圓太陽齒輪！）
    const rx = 18.6, ry = 9.6, RX = 7.2 + (W ? 0.6 : 0), RY = 11.4 + (W ? 0.7 : 0);
    // 外圍不規則星紫裂光（尖銳裂縫感）
    P.t(rx - RX - 1.2, ry, rx + RX + 1.0, ry, rx + 0.6, ry - RY - 2.6, 'v', true);
    P.t(rx - RX - 1.2, ry, rx + RX + 1.0, ry, rx - 0.6, ry + RY + 2.4, 'v', true);
    P.e(rx, ry, RX + 1.0, RY * 0.88, 'v', true);
    // 幾道斜裂的次元閃電裂紋
    for (const [x0, y0, x1, y1, Lc] of [
      [rx - RX, ry - 4.0, rx - RX - 3.6, ry - 6.8, 'v'], [rx - RX + 0.6, ry + 5.2, rx - RX - 3.2, ry + 8.4, 'q'],
      [rx + 1.0, ry - RY, rx + 3.4, ry - RY - 3.0, 'q'], [rx - 0.8, ry + RY, rx - 3.6, ry + RY + 2.6, 'v'],
      [rx + RX, ry - 3.0, rx + RX + 3.0, ry - 5.2, 'v'], [rx + RX, ry + 4.0, rx + RX + 2.8, ry + 6.4, 'v'],
    ]) P.l(x0, y0, x1, y1, Lc, 0.55, true);
    // 內部深邃星淵（上下尖梭形）
    P.t(rx - RX, ry, rx + RX, ry, rx + 0.4, ry - RY - 1.4, 'p').t(rx - RX, ry, rx + RX, ry, rx - 0.4, ry + RY + 1.2, 'p');
    P.e(rx, ry, RX, RY * 0.82, 'p');
    // 裂口裡的星海與被咬碎的金色蝕月
    for (const [x, y] of [[14.0, 2.8], [19.6, 1.6], [23.6, 8.6], [21.8, 15.6], [15.8, 17.0], [12.4, 9.2], [24.2, 12.6]]) P.d(x, y, 'k', 0.45, 0.45);
    P.e(20.8, 4.8, 2.9, 2.9, 'q', true).e(20.8, 4.8, 2.4, 2.4, 'm');
    P.e(20.2, 5.5, 1.0, 0.8, 'n').e(21.6, 3.9, 0.55, 0.45, 'n');
    P.e(23.0, 3.6, 1.45, 1.45, 'p').e(23.6, 5.5, 1.1, 1.1, 'p').e(22.4, 2.2, 0.85, 0.85, 'p');
    for (const [x, y] of [[23.6, 2.4], [24.2, 4.6], [22.4, 6.8]]) P.d(x, y - wf * 0.4, 'q', 0.55, 0.55);
    }
    // 往後拖的彗星尾巴
    houndTail(P, 21.4, 11.2, 26.0, 11.4, 27.6 + wv(0.2) * 0.8, 5.4 - wf * 0.5 + wv() * 2.0, 2.0, 'a', 'v');
    // 從裂口撲出來的身體：前半身大、後半身小，肩膀高高聳起
    houndLimb(P, [[20.6, 12.0, 1.9], [23.4, 13.2, 1.1], [25.4, 15.6, 0.75], [27.6, 15.4, 0.65]], 'b'); houndPaw(P, 27.8, 15.6, 'b', 'q', 0.8);
    houndBody(P, [12.8 + out * 0.5, 11.8, 3.7], [17.8 + out * 0.3, 11.6, 1.9], [20.8, 11.8, 2.5], 'b');
    houndLimb(P, [[20.4, 12.6, 2.3], [21.4, 15.8, 1.3], [24.0, 17.6, 0.85], [26.0, 18.2, 0.75]], 'b'); houndPaw(P, 26.2, 18.4, 'b', 'q', 0.9);
    for (const [x, y, an] of [[19.8, 11.0, 50], [20.2, 13.0, 66], [21.2, 14.6, 52]]) houndTuft(P, x, y, an, 2.2, 0.66, 'b', 20);
    // 遠側前肢：往前上方張開的利爪
    const fx = (A ? 4.6 : 1.6 + wv(0.1) * 0.6) + out * 1.1, fy = W ? 12.4 : A ? 17.6 : 14.6 + wv(0.35) * 0.7;
    const claw = (x, y, s, L) => {   // 張開的四根彎爪：金色的根、白色的尖
      P.e(x, y, 1.75 * s, 1.35 * s, L);
      for (const [dx, dy] of [[-0.75, -1.05], [-1.25, -0.4], [-1.3, 0.35], [-0.85, 1.05]]) { const n = Math.hypot(dx, dy), u = dx / n, v = dy / n, bx = x + dx * s, by = y + dy * s; P.e(bx, by, 0.55 * s, 0.5 * s, L); P.t(bx - v * 0.36 * s, by + u * 0.36 * s, bx + v * 0.36 * s, by - u * 0.36 * s, bx + u * 2.3 * s, by + v * 2.0 * s + 0.75 * s, 'q', true); P.l(bx + u * 0.9 * s, by + v * 0.8 * s + 0.2 * s, bx + u * 2.1 * s, by + v * 1.8 * s + 0.65 * s, 't', 0.3, true); }
    };
    houndLimb(P, [[12.2 + out * 0.6, 13.0, 2.0], [8.2 + out * 0.8, 15.0, 1.3], [fx + 0.6, fy, 1.0]], 'b'); claw(fx, fy, 0.86, 'b');
    // 肩和鬃毛：外圈是暗的長毛，裡面燒起來，像彗星的尾巴往後拖
    P.e(12.0 + out * 0.6, 11.2, 3.5, 3.7, 'a');
    const mx = 11.4 + out * 0.6;
    const mane = (R, n, len, w0, Ls, from, to) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), a = (from + (to - from) * t) * D2R; houndTuft(P, mx + Math.cos(a) * R, 10.6 + Math.sin(a) * R, -58 + 118 * t + wv(-i * 0.08 - R * 0.2) * 9 + (i % 2 ? 6 : -4), (len + (i % 3) * 0.9 + (i % 2 ? wf * 0.5 : -wf * 0.3)) * (1.1 - 0.4 * t), w0, Ls[i % Ls.length], 34 - 26 * t); } };
    mane(3.2, 10, 5.4, 1.0, ['b', 'a'], -122, 88);
    mane(2.9, 8, 4.6, 0.62, ['v', 'h'], -112, 62);
    mane(2.2, 8, 3.8, 0.95, ['a', 'h'], -118, 84);
    for (const [an, len] of [[-104, 5.6], [-82, 6.4], [-58, 6.0], [-34, 5.6], [-8, 4.8]]) { const a = an * D2R, x = mx + Math.cos(a) * 2.6 + len * 0.86, y = 10.6 + Math.sin(a) * 2.6 - 1.5 + (an + 104) * 0.02 - wf * 0.3; P.l(x - 1.0, y - 0.1, x, y, 'q', 0.34, true).d(x - 0.1, y - 0.2, 'k', 0.5, 0.45); }   // 毛尖上的火星
    // 粗壯脖頸＋兇悍黑曜天狗首（銳利修長狼吻、立體眉骨與凌厲金瞳星焰眼尾！）
    tube(P, 11.8 + out * 0.6, 11.2, 10.0, 8.6, hx + 1.1, hy + 0.5, 3.1, 2.2, 'a', 12);
    canineHead(P, hx, hy, 1.42, tl, jaw, {
      soft: true, fur: 'a', lite: 'h', dark: 'b', inner: 'v', eye: 'e', mouth: 'r', fang: 't', nose: 'o', ruff: 'h', jawL: 'h', sn: 4.0, sw: 1.0, ear: 1.2, shut: H, glow: H ? null : 'q',
      extra: (T, tri, ln, el) => {
        // 鼻樑星紫高光棱線，讓狼吻與面部輪廓立刻立體銳利
        ln(T, [-3.6, -0.5], [-1.3, -1.2], 'w', 0.25, true);
        // 銳利壓低眉骨＋深邃眼眶（凸顯凌厲眼神形狀）
        tri(T, [-2.7, -1.3], [-0.2, -2.2], [0.5, -1.4], 'b');
        ln(T, [-2.6, -1.45], [-0.1, -2.15], 'w', 0.24, true);
        if (!H) {
          tri(T, [-2.4, -0.75], [-0.5, -1.55], [-0.9, -0.55], 'o', true);
          tri(T, [-2.2, -0.82], [-0.65, -1.42], [-1.05, -0.68], 'e', true);
          ln(T, [-1.45, -1.3], [-1.5, -0.72], 'o', 0.22, true);
          el(T, [-1.8, -0.95], 0.22, 0.22, 'k', true);
          // 銳利後曳星焰眼尾光＋細額紋
          ln(T, [-0.55, -1.35], [1.9, -2.2], 'q', 0.34, true);
          ln(T, [-0.4, -1.25], [1.3, -1.9], 'k', 0.18, true);
        }
        // 上排的大獠牙、皺起來的鼻樑
        tri(T, [-3.3, 0.35], [-2.65, 0.35], [-3.05, 1.75], 't', true); tri(T, [-2.2, 0.4], [-1.75, 0.4], [-2.0, 1.15], 't', true); tri(T, [-1.45, 0.4], [-1.05, 0.4], [-1.25, 1.0], 't', true);
        ln(T, [-3.0, -1.0], [-2.7, -0.4], 'b', 0.22, true); ln(T, [-2.55, -1.1], [-2.25, -0.5], 'b', 0.22, true);
        // 頭側後掠黑曜隕石角棘
        tri(T, [0.5, -1.7], [2.0, -1.2], [4.1, -3.9], 'h');
        ln(T, [1.2, -1.6], [3.6, -3.4], 'v', 0.3, true);
      },
    });
    // 近側前爪：粗壯的前臂往前壓下來
    for (const [x, y, an] of [[11.4, 9.6, 20], [11.0, 11.0, 44], [10.2, 12.4, 70]]) houndTuft(P, x + out * 0.6, y, an, 3.0, 0.9, 'a', 26);
    const nx = 6.2 + (A ? -4.6 : 0), ny = 18.9 + (A ? -4.4 : W ? -0.6 : wv(0.6) * 0.6);
    houndLimb(P, [[11.8 + out * 0.6, 12.8, 2.6], [8.0 + (A ? -1.4 : 0), 15.6 + (A ? -0.8 : 0), 1.75], [nx + 0.6, ny - 0.2, 1.3]], 'a');
    for (const [x, y] of [[10.4, 15.6], [9.0, 16.8]]) houndTuft(P, x + out * 0.6, y - (A ? 0.8 : 0), 62, 2.2, 0.62, 'h', 24);   // 前臂後面的長毛
    claw(nx, ny, 1.16, 'a');
    // 身上燒裂的紋：金色的裂口，裡面透白
    const crack = (q) => { for (let i = 0; i + 1 < q.length; i++) P.l(q[i][0] + out * 0.6, q[i][1], q[i + 1][0] + out * 0.6, q[i + 1][1], 'q', 0.42, true); for (let i = 0; i + 1 < q.length; i++) P.l(q[i][0] + out * 0.6, q[i][1], (q[i][0] + q[i + 1][0]) / 2 + out * 0.6, (q[i][1] + q[i + 1][1]) / 2, 'k', 0.2, true); };
    if (!A) crack([[11.8, 13.2], [10.6, 13.6], [10.0, 14.8], [8.4, 15.2], [7.6, 16.6]]); else crack([[11.0, 13.2], [9.4, 13.2], [8.4, 14.4], [6.4, 14.2]]);
    crack([[18.0, 10.9], [18.9, 11.8], [18.6, 12.8]]);
    // 襲來的星火流屑
    for (const [x, y] of [[2.2, 3.8], [26.2, 18.2], [8.6, 1.4], [3.6, 12.2]]) {
      P.l(x, y - wf * 0.4, x + 1.8, y - 1.2 - wf * 0.4, 'q', 0.35, true).d(x - 0.2, y - 0.2 - wf * 0.4, 'k', 0.55, 0.55);
    }
  });

  BOSS57.kit2 = { canineHead, fluff, zoomed, wing, snakeHead, rim, diamonds, frostQueen, houndTuft, houndLimb, houndBody, houndMane, houndTail, houndPaw };   // v58：一般妖物重繪也用這幾個畫法

  // ---------- 顏色、材質、戰場上的大小 ----------
  const pal = (id, o) => { if (ENEMIES[id] && ENEMIES[id].pal) Object.assign(ENEMIES[id].pal, o); };
  pal('luanbird', { n: '#8a2420', p: '#e8603a', v: '#30b8a8', g: '#6a2a8a', m: '#ffe6d4', q: '#fffbe0', r: '#3a0818', k: '#f4c860' });
  pal('frostfox', { o: '#0a1020', j: '#1a2442', g: '#324268', h: '#5e76a4', d: '#283d6a', n: '#3868a6', k: '#7ec4ee', q: '#daf6ff', m: '#f2f9ff', s: '#f6ede8', p: '#c4b0bc', v: '#6e94cc', V: '#d4ecff', f: '#426098', e: '#78f8ff', w: '#ffffff', r: '#b86888', x: '#140c26', c: '#c2f0ff', y: '#3cd6ff', t: '#263a66', u: '#dc96f8', z: '#fae0ff' });   // v119＋仙俠重修：古樹皮、寒松雪葉、冰藍銀髮、溫玉瓷膚、流雲冰紗、寒梅霜花
  pal('blackfox', { h: '#1a1426', m: '#4a3a68', q: '#c890ff', k: '#f4e0ff', p: '#5a2a5a', r: '#40000c', t: '#e8dcf0', n: '#c0204a' });
  pal('xiadragon', { h: '#ffd0b8', f: '#b070d0', g: '#e83a5a', k: '#fff4d8', m: '#f4e6ff', r: '#4a0a2a', t: '#fffaf0', q: '#c8f0ff', n: '#ffffff' });
  pal('skywolf', { q: '#fff8d0', k: '#d8e4ff', m: '#8a98c8', r: '#140a2a', t: '#f4f4ff', p: '#6a5aa8', v: '#cfe0ff' });
  pal('meteorhound', { a: '#241446', b: '#120828', e: '#ffe868', w: '#d8a8ff', q: '#ffd858', k: '#fffaf0', r: '#1a0010', t: '#ffffff', m: '#f8ecc0', n: '#c8b078', p: '#080a20', v: '#d858ff', h: '#5a329e' });
  if (MonArt.MAT43) {
    MonArt.MAT43.feather.luan57 = 1;
    for (const k of ['black57', 'wolf57', 'hound57']) delete MonArt.MAT43.fur[k];   // 毛由 houndTuft 一撮一撮畫，不另外鋪網點
      // v119：frost57 改成樹，不加毛
    MonArt.MAT43.scale.snake57 = 1; MonArt.MAT43.scale.snakefull57 = 1;
  }
  if (typeof MonFx43 !== 'undefined') Object.assign(MonFx43.noHalo = MonFx43.noHalo || {}, { luan57: 1, frost57: 1, frost57w: 1, black57: 1, snake57: 1, wolf57: 1, hound57: 1 });
  Object.assign(BOSS57.T, {
    blackfox: { s: 60, form: 'black57', x: 239, foot: 180, hit: [240, 124, 90], top: 40, mouth: [194, 108], lunge: 0.4, noShadow: true, glow: 96, bar: 72 },
    xiadragon: { s: 66, form: 'snake57', x: 250, foot: 180, hit: [242, 112, 100], top: 56, mouth: [182, 84], lunge: 0.35, noShadow: true, glow: 104, bar: 80 },
    skywolf: { s: 70, form: 'wolf57', x: 240, foot: 180, hit: [244, 108, 110], top: 34, mouth: [186, 84], lunge: 0.35, noShadow: true, glow: 116, bar: 86 },
    frostfox: { s: 64, form: 'frost57', awake: 'frost57w', x: 250, foot: 180, hit: [256, 104, 104], top: 22, mouth: [238, 80], lunge: 0.35, noShadow: true, glow: 116, bar: 86 },
    luanbird: { s: 72, form: 'luan57', x: 250, foot: 180, ground: true, hit: [250, 100, 110], top: 26, mouth: [183, 76], lunge: 0.35, noShadow: true, glow: 120, bar: 90 },
    meteorhound: { s: 68, form: 'hound57', x: 246, foot: 180, ground: true, hit: [244, 98, 104], top: 30, mouth: [198, 78], lunge: 0.4, noShadow: true, glow: 110, bar: 84 },
  });
  BOSS57._c = {};
  if (typeof MON_FORM !== 'undefined') MON_FORM.xiadragon = 'snakefull57';   // 蛟王：圖鑑也改成巨蛇的全身
})();

;
// ===== [v57giant.js] 另外六隻巨型戰鬥造型與霧帶 =====
// ============================================================
//  v57c：再六隻頭目的戰場巨像造型（只在戰鬥裡用，圖鑑照舊畫全身）
//  ・偃甲巨像：站著的木甲巨人（v58 起畫全身，看得到腳）
//  ・熔岩石魔：從岩漿裡撐起上半身，身上的裂縫流著岩漿
//  ・天劍遺鋒：一把插進地裡的巨劍，劍柄高出畫面，護手上一隻劍眼，身邊浮著一圈小劍
//  ・萬機天樞：站在圓台上的機關星盤，兩道星環繞著中間的機關眼
//  ・冥河擺渡人：撐著長篙站在船上、從河霧裡出來的巨大身影，船頭掛一盞魂燈
//  ・蝕歲龍：暗紫黑的龍纏在背景那座大沙漏上，角是兩根時針，鬃毛是金砂，尾巴散成砂
//  （載入順序：放在 v57beast.js 後面）
// ============================================================
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof BOSS57 === 'undefined' || !BOSS57.kit) return;
  const { qb, posed, tube, cutBelow, onQ } = BOSS57.kit;
  const D2R = Math.PI / 180;
  const poseOf = (pose, f) => { const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt'; return { W, A, H, br: !W && !A && !H ? 0.3 * f : 0, wf: +f || 0 }; };
  const wv = (o, k) => MonArt.wv(o, k);   // 循環動作的波（說明在 art-04.js 的 MonArt.wv）
  const quad = (P, a, b, c, d, L, ns) => { P.t(a[0], a[1], b[0], b[1], c[0], c[1], L, ns); P.t(a[0], a[1], c[0], c[1], d[0], d[1], L, ns); };
  // 斜橢圓上的一點
  const ringPt = (cx, cy, rx, ry, tl, a) => { const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; return [cx + ex * Math.cos(tl) - ey * Math.sin(tl), cy + ex * Math.sin(tl) + ey * Math.cos(tl)]; };
  // 斜橢圓的一段弧；half：'back' 只畫上半圈（在身後）、'front' 只畫下半圈
  function arc(P, cx, cy, rx, ry, tl, a0, a1, th, L, half, ns) {
    const n = Math.max(10, Math.round(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    let px = null, py = null;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, [x, y] = ringPt(cx, cy, rx, ry, tl, a);
      const ok = !half || (half === 'front') === (Math.sin(a) > 0);
      if (ok) { if (px !== null) P.l(px, py, x, y, L, th, ns); px = x; py = y; } else px = null;
    }
  }
  // 齒輪：外圈一排梯形的齒，裡面凹下去，幾根輻條
  function gear(P, cx, cy, r, n, L, Ld, ph) {
    for (let i = 0; i < n; i++) {
      const a = ph + i * Math.PI * 2 / n, w = Math.PI / n * 0.55;
      quad(P, [cx + Math.cos(a - w) * r * 0.92, cy + Math.sin(a - w) * r * 0.92], [cx + Math.cos(a - w * 0.6) * (r + 1.0), cy + Math.sin(a - w * 0.6) * (r + 1.0)], [cx + Math.cos(a + w * 0.6) * (r + 1.0), cy + Math.sin(a + w * 0.6) * (r + 1.0)], [cx + Math.cos(a + w) * r * 0.92, cy + Math.sin(a + w) * r * 0.92], L);
    }
    P.e(cx, cy, r, r, L).e(cx, cy, r * 0.64, r * 0.64, Ld);
    for (let i = 0; i < 5; i++) { const a = ph + i * Math.PI * 2 / 5; P.l(cx, cy, cx + Math.cos(a) * r * 0.66, cy + Math.sin(a) * r * 0.66, L, Math.max(0.5, r * 0.14)); }
    P.e(cx, cy, r * 0.24, r * 0.24, L);
  }
  // 半透明的霧帶（畫在戰場上，不畫進貼圖）：沿幾個斜橢圓慢慢轉，下半圈在身前、上半圈在身後
  let mistC = null;
  function mistFx(orbits, col, core, aBack, aFront) {
    return function (g, x, y, w, t, layer) {
      if (typeof document === 'undefined') return;
      if (!mistC) { mistC = document.createElement('canvas'); mistC.width = 320; mistC.height = 180; }
      const m = mistC.getContext('2d'), k = w / 24;
      m.clearRect(0, 0, 320, 180); let x0 = 320, x1 = 0, y0 = 180, y1 = 0;   // v201：只貼有霧的那一塊
      for (const [cx, cy, rx, ry, tilt, sp, arcs, span, th] of orbits) {
        const ct = Math.cos(tilt), st = Math.sin(tilt);
        for (let a = 0; a < arcs; a++) {
          const a0 = t * sp + a * Math.PI * 2 / arcs + cx, n = 30;
          for (let i = 0; i <= n; i++) {
            const s2 = i / n, ang = a0 + span * s2;
            if ((layer === 'front') !== (Math.sin(ang) > 0)) continue;
            const ex = Math.cos(ang) * rx, ey = Math.sin(ang) * ry, u = cx + ex * ct - ey * st, v = cy + ex * st + ey * ct;
            const hh = Math.max(1, Math.round(th * Math.pow(Math.sin(Math.PI * s2), 0.8)));
            const px = Math.round((x + u * k) / 2) * 2, py = Math.round((y + v * k) / 2) * 2;
            m.fillStyle = col; m.fillRect(px - 2, py - hh * 2 + 2, 4, hh * 4 - 2); x0 = Math.min(x0, px - 2); x1 = Math.max(x1, px + 2); y0 = Math.min(y0, py - hh * 2 + 2); y1 = Math.max(y1, py + hh * 2);
            if (hh > 1) { m.fillStyle = core; m.fillRect(px - 2, py - hh + 2, 4, hh * 2 - 2); }
          }
        }
      }
      x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(320, x1); y1 = Math.min(180, y1); if (x1 <= x0 || y1 <= y0) return;
      g.save(); g.globalAlpha = layer === 'front' ? aFront : aBack; g.drawImage(mistC, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); g.restore();
    };
  }

  // ====================================================================
  //  偃甲巨像：木甲巨人蹲在工坊裡，只露出上半身，兩個大拳頭撐在地上
  // ====================================================================
  function fist(P, cx, cy, w, h, L, Lk) {
    P.e(cx, cy, w / 2, h / 2, L).r(cx - w / 2, cy - h / 2 + 0.6, w, h - 1.2, L);
    for (let i = 1; i < 4; i++) P.l(cx - w / 2 + 0.4, cy - h / 2 + i * h / 4, cx - w * 0.02, cy - h / 2 + i * h / 4, 'r', 0.25, true);   // 握起來的指縫
    P.r(cx - w / 2 - 0.2, cy - h / 2 + 0.5, 1.1, h - 1.0, Lk);                                                                          // 指節上的銅護板
    P.e(cx + w * 0.14, cy - h / 2 + 0.5, w * 0.3, 0.7, 'h');                                                                            // 拇指
    P.d(cx + w * 0.24, cy + 0.1, 'c', 0.7, 0.7);                                                                                        // 手背的符文
  }
  // v58：改成站著的全身，看得到腿和腳，個子比原本小一號
  MON_DRAW.colossus57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const lx = A ? -0.7 : H ? 0.7 : 0;               // 上半身前傾、後仰
    const X = (x) => x + lx;
    // 背後兩根排氣管，蓄力時冒出白煙
    P.r(X(15.6), 1.6 + b, 1.2, 5.0, 'j').r(X(17.4), 2.6 + b, 1.0, 4.2, 'j');
    P.r(X(15.4), 1.2 + b, 1.6, 0.7, 'k').r(X(17.2), 2.2 + b, 1.4, 0.7, 'k');
    if (W) for (const [x, y, r] of [[16.4, -0.6, 1.0], [17.6, -2.0, 1.3], [18.8, 0.4, 0.9]]) P.e(X(x), y, r, r * 0.8, 'm', true);
    // 遠側的腿
    P.l(14.8, 15.6, 16.0, 18.6, 'b', 2.5).l(16.0, 18.6, 16.4, 21.8, 'b', 2.3);
    P.e(16.0, 18.6, 1.3, 1.2, 'j');
    P.r(14.4, 21.4, 4.2, 1.8, 'b'); P.e(14.6, 22.3, 1.0, 0.9, 'b'); P.r(14.2, 21.4, 1.0, 1.8, 'j');
    // 遠側的手臂：垂在身側
    const fs = [X(18.6), 7.4 + b], fe = [X(20.4), 11.4 + b * 0.5], ff = [X(20.2) - wv(0.15) * 0.5, 15.0 + (W || A || H ? 0 : wv(0.9) * 0.3)];
    P.l(fs[0], fs[1], fe[0], fe[1], 'b', 2.3).l(fe[0], fe[1], ff[0], ff[1] - 0.8, 'b', 2.1);
    P.e(fe[0], fe[1], 1.3, 1.3, 'j');
    fist(P, ff[0], ff[1], 3.6, 3.0, 'b', 'j');
    // 腰胯與近側的腿
    quad(P, [8.8, 14.0], [16.6, 14.0], [16.0, 16.8], [9.4, 16.8], 'a');
    P.r(8.6, 13.8, 8.2, 1.0, 'k'); for (let x = 9.4; x < 16.6; x += 1.6) P.d(x, 14.1, 't', 0.4, 0.4);
    P.l(10.4, 15.8, 9.4, 18.8, 'a', 2.8).l(9.4, 18.8, 8.8, 21.8, 'a', 2.6);
    P.l(10.6, 16.6, 10.2, 18.0, 'b', 0.25, true);
    P.e(9.4, 18.8, 1.5, 1.3, 'k').d(9.0, 18.5, 't', 0.5, 0.5);
    P.r(6.2, 21.6, 4.8, 1.8, 'a'); P.e(6.4, 22.5, 1.1, 0.9, 'a'); P.r(6.0, 21.6, 1.2, 1.8, 'k');
    P.l(6.4, 23.3, 11.0, 23.3, 'r', 0.3, true);
    if (H) P.l(8.4, 19.6, 9.6, 21.0, 'r', 0.3, true);
    // 胸膛：寬肩窄腰的木甲
    quad(P, [X(5.8), 6.6 + b], [X(19.2), 6.2 + b], [16.8, 14.4], [8.6, 14.4], 'a');
    P.e(X(12.4), 7.4 + b, 6.8, 2.4, 'a');
    for (const x of [10.0, 12.4, 14.8]) P.l(X(x), 8.6 + b, x + (x - 12.4) * 0.12, 13.8, 'b', 0.25, true);
    if (H) P.l(X(14.6), 9.6 + b, X(16.0), 12.0 + b, 'r', 0.35, true).l(X(16.0), 12.0 + b, X(15.2), 13.8, 'r', 0.3, true);
    for (const [y, x0, x1] of [[8.8, 6.4, 18.6], [12.4, 7.8, 17.2]]) { P.r(X(x0), y + b, x1 - x0, 0.9, 'k'); for (let x = x0 + 0.8; x < x1; x += 1.6) P.d(X(x), y + 0.25 + b, 't', 0.4, 0.4); }
    // 胸口的機關核心
    const cx = X(12.2), cy = 10.6 + b;
    gear(P, cx, cy, 1.9, 10, 'k', 'j', MonArt.LP == null ? 0.3 * f : MonArt.LP * Math.PI * 0.4);
    P.e(cx, cy, 1.3, 1.3, 'c', true).e(cx, cy, (W ? 0.9 : 0.6) + wv(0, 2) * 0.2, (W ? 0.9 : 0.6) + wv(0, 2) * 0.2, 'q', true);
    P.l(cx, cy + 2.2, cx, 13.8, 'c', 0.3, true).l(cx - 2.2, cy, X(8.0), cy + 0.4, 'c', 0.3, true).l(cx + 2.2, cy, X(16.6), cy - 0.3, 'c', 0.3, true);
    // 遠側的肩甲、頸窩
    P.e(X(18.8), 6.8 + b, 2.8, 2.2, 'k'); P.l(X(16.6), 5.9 + b, X(20.8), 6.4 + b, 'j', 0.3, true);
    const hx = X(H ? 11.8 : A ? 10.0 : 11.0 + wv(0.3) * 0.3), hy = (H ? 3.0 : A ? 4.2 : 3.6) + b;
    P.e(hx + 1.0, 6.6 + b, 2.8, 1.2, 'r');
    // 頭：方正的木甲頭盔，一道橫的眼縫發著光，頭頂的銅冠往後翹
    P.t(hx - 1.3, hy - 1.9, hx + 1.7, hy - 2.2, hx + 3.2, hy - 4.4, 'k');
    P.e(hx, hy, 2.5, 2.3, 'a').r(hx - 2.5, hy - 0.2, 5.0, 2.6, 'a');
    P.r(hx - 2.5, hy - 0.7, 3.2, 3.0, 'h');
    P.l(hx - 0.6, hy - 2.1, hx + 2.6, hy - 3.8, 'j', 0.3, true);
    P.l(hx - 2.4, hy - 0.2, hx + 0.4, hy - 0.4, 'r', 0.85, true);
    if (H) P.l(hx - 2.0, hy - 0.2, hx - 1.3, hy - 0.2, 'c', 0.4, true);
    else { P.l(hx - 2.2, hy - 0.2, hx + 0.2, hy - 0.4, 'c', 0.42, true); const es = W || A ? 0.95 : 0.65; P.d(hx - 1.9, hy - 0.6, 'e', es, 0.55).d(hx - 0.6, hy - 0.65, 'e', es, 0.55); }
    for (let i = 0; i < 3; i++) P.l(hx - 2.0 + i * 0.85, hy + 1.1, hx - 2.0 + i * 0.85, hy + 2.1, 'b', 0.25, true);
    P.e(hx + 1.6, hy + 0.4, 0.85, 0.85, 'k').d(hx + 1.4, hy + 0.2, 'c', 0.45, 0.45);
    // 近側的手臂：蓄力時舉過頭，出手時一拳往前打出去
    const ns0 = [X(6.4), 7.8 + b];
    let ne, nf, fw = 4.4, fh = 3.6;
    if (W) { ne = [3.2, 3.4]; nf = [5.0, -1.2]; }
    else if (A) { ne = [1.6, 9.6]; nf = [-3.0, 11.6]; fw = 5.2; fh = 4.2; }
    else if (H) { ne = [5.2, 11.8]; nf = [5.6, 15.2]; }
    else { ne = [4.2, 11.6 + b * 0.5]; nf = [3.8 + wv(0.15) * 0.5, 15.2 + wv(0.4) * 0.3]; }
    P.l(ns0[0], ns0[1], ne[0], ne[1], 'a', 2.5).l(ne[0], ne[1], nf[0], nf[1], 'a', 2.3);
    const band = (t) => { const x = ne[0] + (nf[0] - ne[0]) * t, y = ne[1] + (nf[1] - ne[1]) * t, dx = nf[0] - ne[0], dy = nf[1] - ne[1], m = Math.hypot(dx, dy) || 1; P.l(x + dy / m * 1.3, y - dx / m * 1.3, x - dy / m * 1.3, y + dx / m * 1.3, 'k', 0.6); };
    band(0.35); band(0.72);
    if (W) P.l(ne[0], ne[1], nf[0], nf[1], 'c', 0.3, true);
    P.e(ne[0], ne[1], 1.4, 1.4, 'k').d(ne[0] - 0.4, ne[1] - 0.4, 't', 0.45, 0.45);
    P.e(ns0[0], ns0[1], 3.0, 2.4, 'k'); P.l(X(4.0), 7.2 + b, X(8.8), 6.5 + b, 'j', 0.3, true); P.d(X(5.2), 8.3 + b, 't', 0.4, 0.4).d(X(7.8), 8.0 + b, 't', 0.4, 0.4);
    fist(P, nf[0], nf[1], fw, fh, 'a', 'k');
    if (A) for (const [y, l] of [[10.4, 3.4], [11.8, 4.4], [13.2, 3.0]]) P.l(nf[0] + 3.4, y, nf[0] + 3.4 + l, y, 'm', 0.3, true);
    // 腳邊的灰塵
    for (const [x, y] of [[5.4, 23.0], [18.8, 22.8]]) P.e(x, y, 1.0, 0.4, 'm', true);
  });

  // ====================================================================
  //  熔岩石魔：從岩漿裡撐起上半身，背上一排黑曜石尖刺，裂縫裡流著岩漿
  // ====================================================================
  MON_DRAW.lava57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const hx = H ? 12.4 : A ? 9.8 : 11.0 + wv(0.3) * 0.5, hy = (W ? 4.8 : A ? 7.4 : H ? 5.6 : 6.2) + b;
    // 石塊：削角的六邊形平面，左上一條受光的稜線（不用圓球，才不會像立體模型）
    const rock = (x, y, rx, ry, L) => {
      const q = [[-0.55, -1], [0.5, -0.92], [1, -0.1], [0.62, 0.92], [-0.5, 1], [-1, 0.12]].map(([a, c]) => [x + a * rx, y + c * ry]);
      for (let i = 1; i < 5; i++) P.t(q[0][0], q[0][1], q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], L);
      if (rx > 1.7) P.l(q[5][0] + 0.5, q[5][1] - 0.2, q[0][0] + 0.2, q[0][1] + 0.5, 'h', 0.3, true).l(q[0][0] + 0.2, q[0][1] + 0.5, q[1][0] - 0.4, q[1][1] + 0.5, 'h', 0.3, true);
    };
    // 遠側的手臂：撐在岩漿裡
    P.l(18.8, 9.6 + b, 22.0, 14.6, 'a', 3.0).l(22.0, 14.6, 22.4, 21.0, 'a', 2.8);
    rock(22.0, 14.6, 1.9, 1.8, 'k');
    // 背上、肩上的黑曜石尖刺
    for (const [x, y, h, a] of [[7.4, 7.6, 2.6, -0.6], [15.0, 6.8, 3.4, -0.1], [17.6, 7.2, 4.2, 0.2], [20.0, 8.6, 3.2, 0.5]]) { const dx = Math.sin(a) * h, dy = -Math.cos(a) * h; P.t(x - 1.1, y + 0.8 + b, x + 1.1, y + 0.6 + b, x + dx, y + dy + b, 'b'); P.l(x, y + 0.4 + b, x + dx * 0.7, y + dy * 0.7 + b, 'n', 0.25, true); }
    // 身體：直起來的岩石胸膛，兩肩聳起
    P.e(14.0, 14.8 + b, 7.6, 7.4, 'a');
    rock(8.6, 9.4 + b, 3.8, 2.9, 'k'); rock(18.6, 9.0 + b, 3.6, 2.8, 'k');
    for (const [x, y, rx, ry] of [[11.6, 12.2, 2.2, 1.3], [17.4, 14.2, 2.0, 1.6], [9.8, 17.6, 1.8, 1.1], [15.2, 18.8, 2.4, 1.0], [19.6, 18.0, 1.3, 1.0]]) rock(x, y + b, rx, ry, 'k');
    // 胸口的熔核
    const gl = (W ? 2.0 : 1.4) + wv(0, 2) * 0.25;
    P.e(13.2, 14.4 + b, gl + 0.8, gl + 0.6, 'r', true).e(13.2, 14.4 + b, gl, gl * 0.85, 'c', true).e(13.2, 14.4 + b, gl * 0.5, gl * 0.45, 'q', true);
    // 岩漿裂縫：從熔核往外爬
    for (const [x0, y0, x1, y1, x2, y2] of [[13.2, 14.4, 15.8, 11.8, 18.4, 12.0], [13.2, 14.4, 14.6, 17.4, 17.6, 19.4], [13.2, 14.4, 10.6, 16.4, 8.6, 19.6], [15.8, 11.8, 16.2, 9.6, 15.6, 8.2], [18.4, 12.0, 20.2, 14.4, 20.6, 17.6], [10.6, 16.4, 8.4, 13.6, 8.0, 11.4]]) {
      P.l(x0, y0 + b, x1, y1 + b, 'c', 0.45 + wv(-0.1) * 0.12, true).l(x1, y1 + b, x2, y2 + b, 'c', 0.35 + wv(-0.35) * 0.14, true); if (MonArt.LP != null) { const u = (MonArt.LP + x2 * 0.13) % 1 * 2, v = u < 1 ? [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u] : [x1 + (x2 - x1) * (u - 1), y1 + (y2 - y1) * (u - 1)]; P.d(v[0] - 0.35, v[1] - 0.35 + b, 'q', 0.7, 0.7); } P.d(x1 - 0.25, y1 - 0.25 + b, 'q', 0.5, 0.5);
    }
    if (H) for (const [x, y, r] of [[5.0, 3.4, 0.8], [8.6, 1.6, 0.6], [18.0, 2.0, 0.7]]) P.e(x, y, r, r * 0.8, 'k').d(x + r, y + 0.6, 'm', 0.4, 0.4);
    // 頭：低低地壓在兩肩之間，厚重的眉骨、兩道發亮的眼縫，嘴裡透出岩漿
    P.e(hx, hy, 3.0, 2.6, 'k');
    P.e(hx - 1.4, hy + 1.2, 2.0, 1.4, 'k');
    P.t(hx - 3.4, hy - 1.0, hx + 2.0, hy - 2.6, hx + 1.8, hy - 0.5, 'a');
    P.t(hx + 0.4, hy - 2.0, hx + 2.4, hy - 1.6, hx + 2.8, hy - 4.0, 'b');
    if (H) P.l(hx - 2.4, hy - 0.3, hx - 0.6, hy - 0.1, 'r', 0.45, true);
    else { P.t(hx - 2.8, hy - 0.6, hx - 0.6, hy - 1.0, hx - 0.9, hy + 0.1, 'e', true); P.d(hx - 1.8, hy - 0.7, 'q', 0.55, 0.45); }
    const mo = W ? 1.3 : A ? 1.0 : 0.45;
    P.e(hx - 1.8, hy + 1.6, 1.5, mo, 'r', true).e(hx - 1.8, hy + 1.6, 1.1, Math.max(0.22, mo - 0.32), 'c', true);
    if (W || A) P.t(hx - 2.9, hy + 1.6 - mo, hx - 2.3, hy + 1.6 - mo, hx - 2.6, hy + 1.9, 'h').t(hx - 1.4, hy + 1.6 - mo, hx - 0.8, hy + 1.6 - mo, hx - 1.1, hy + 1.9, 'h');
    P.l(hx - 1.5, hy + 1.8 + mo, hx - 1.6, hy + 3.3 + mo + wv() * 0.7, 'l', 0.35, true);
    // 近側的手臂：一串岩塊；蓄力時舉起拳頭，出手時往前砸進岩漿
    let ne, nf, fr = 2.5;
    if (W) { ne = [3.4, 5.6]; nf = [4.6, 0.6]; }
    else if (A) { ne = [2.4, 11.8]; nf = [-2.4, 16.6]; fr = 3.0; }
    else if (H) { ne = [4.8, 13.6]; nf = [3.8, 19.0]; }
    else { ne = [4.0, 13.4 + b * 0.5]; nf = [2.6, 19.0]; }
    const ns0 = [8.4, 10.0 + b];
    for (let i = 0; i <= 3; i++) { const t = i / 3; rock(ns0[0] + (ne[0] - ns0[0]) * t, ns0[1] + (ne[1] - ns0[1]) * t, 2.1 - t * 0.2, 1.9 - t * 0.2, i % 2 ? 'k' : 'a'); }
    for (let i = 0; i <= 3; i++) { const t = i / 3; rock(ne[0] + (nf[0] - ne[0]) * t, ne[1] + (nf[1] - ne[1]) * t, 1.9 + t * 0.3, 1.7 + t * 0.3, i % 2 ? 'a' : 'k'); }
    for (const [A0, A1] of [[ns0, ne], [ne, nf]]) for (const t of [1 / 6, 0.5, 5 / 6]) P.d(A0[0] + (A1[0] - A0[0]) * t - 0.3, A0[1] + (A1[1] - A0[1]) * t - 0.3, 'c', 0.6, 0.6);   // 岩塊之間的岩漿縫
    rock(nf[0], nf[1], fr, fr * 0.95, 'a'); rock(nf[0] - fr * 0.45, nf[1] - fr * 0.3, fr * 0.6, fr * 0.55, 'k'); rock(nf[0] + fr * 0.4, nf[1] + fr * 0.35, fr * 0.55, fr * 0.5, 'k');
    P.l(nf[0] - fr * 0.2, nf[1] - fr * 0.6, nf[0] + fr * 0.1, nf[1] + fr * 0.5, 'c', 0.3, true);
    if (W) P.l(nf[0] + 0.6, nf[1] + fr * 0.8, nf[0] + 0.7, nf[1] + fr * 0.8 + 2.4, 'l', 0.35, true).l(nf[0] - 1.0, nf[1] + fr * 0.7, nf[0] - 1.0, nf[1] + fr * 0.7 + 1.4, 'l', 0.3, true);
    if (A) for (const [dx, dy, s2] of [[-2.6, 0.6, 1], [-1.2, 2.4, 1], [2.2, 1.8, -1], [-3.4, 2.2, 1]]) P.t(nf[0] + dx, nf[1] + dy, nf[0] + dx + 0.5 * s2, nf[1] + dy + 0.4, nf[0] + dx - 0.8 * s2, nf[1] + dy - 1.6, 'l', true).d(nf[0] + dx - 0.8 * s2, nf[1] + dy - 1.9, 'q', 0.4, 0.4);
    // 岩漿面：身體在這條線以下沉進背景的岩漿裡（左手舉起 W 或揮出 A 時不留空洞接縫！）
    const lw = 0.4 * f;
    cutBelow(P, 20.6);
    P.e(14.0, 20.55, 6.4 + lw, 0.42, 'm', true).e(22.2, 20.55, 1.8, 0.38, 'm', true);
    if (!W && !A) P.e(2.8, 20.55, 1.9, 0.36, 'm', true);
    P.l(9.8, 20.55, 18.2, 20.55, 'q', 0.25, true);
    for (const [x, y] of (W || A ? [[20.6, 19.6], [24.0, 20.0], [10.6, 20.0]] : [[5.0, 19.8], [20.6, 19.6], [24.0, 20.0], [10.6, 20.0]])) P.d(x + lw * 0.5, y - lw, 'm', 0.45, 0.45);
  });

  // ====================================================================
  //  天劍遺鋒：一把插進地裡的巨劍，劍柄伸出畫面，護手正中一隻劍眼，身邊浮著一圈小劍
  // ====================================================================
  function mini(P, cx, cy, a, len) {
    const dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, h = len / 2, wd = 0.45;
    const tip = [cx + dx * h, cy + dy * h], g0 = [cx - dx * (h - 1.6), cy - dy * (h - 1.6)], t1 = [tip[0] - dx * 1.0, tip[1] - dy * 1.0];
    quad(P, [g0[0] + px * wd, g0[1] + py * wd], [t1[0] + px * wd, t1[1] + py * wd], [t1[0] - px * wd, t1[1] - py * wd], [g0[0] - px * wd, g0[1] - py * wd], 'a');
    P.t(t1[0] + px * wd, t1[1] + py * wd, t1[0] - px * wd, t1[1] - py * wd, tip[0], tip[1], 'a');
    P.l(g0[0], g0[1], t1[0], t1[1], 'w', 0.2, true);
    P.l(g0[0] + px * 1.2, g0[1] + py * 1.2, g0[0] - px * 1.2, g0[1] - py * 1.2, 'k', 0.55);
    P.l(g0[0], g0[1], cx - dx * h, cy - dy * h, 'r', 0.5);
    P.d(cx - dx * h - 0.25, cy - dy * h - 0.25, 'k', 0.5, 0.5);
  }
  MON_DRAW.blade57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const ang = A ? -0.17 : H ? 0.12 : W ? 0 : 0.05;
    const B = [14.6, 23.0], ca = Math.cos(ang), sa = Math.sin(ang);
    const S = (d, h) => [B[0] + d * ca + h * sa, B[1] + d * sa - h * ca];
    // 浮在身邊的小劍：平時劍尖朝下，蓄力時朝上，出手時一起指向前面
    const sw = W ? [[3.6, 3.0], [1.8, 9.6], [4.4, 16.2], [24.0, 2.6], [25.0, 9.2], [23.4, 15.8]]
      : A ? [[2.0, 5.0], [-0.6, 11.2], [2.6, 17.0], [21.6, 4.2], [23.0, 10.6], [21.0, 16.6]]
      : H ? [[4.2, 5.6], [1.6, 12.6], [5.4, 18.0], [23.6, 6.4], [24.6, 13.2], [21.6, 18.4]]
      : [[4.0, 4.6 + b], [2.0, 11.2 - b], [4.8, 17.6 + b], [23.4, 4.0 - b], [24.4, 10.6 + b], [22.2, 17.0 - b]];
    if (!W && !A && !H) sw.forEach((q, i) => { q[1] += wv(i * 0.17) * 0.9; q[0] += wv(i * 0.17 + 0.25) * 0.35; });   // 小劍各自上下浮
    const sAng = (i) => (W ? -90 : A ? 180 + (i % 3 - 1) * 8 : H ? 70 + i * 23 : 90 + wv(i * 0.21) * 7) * D2R;
    sw.forEach(([x, y], i) => { if (i >= 3) mini(P, x, y, sAng(i), 5.6); });
    // 劍柄：往上伸出畫面，纏著暗色的布條
    quad(P, S(-1.1, 23.4), S(1.1, 23.4), S(1.1, 33), S(-1.1, 33), 'r');
    for (let h = 24.2; h < 33; h += 1.3) { const a1 = S(-1.1, h), a2 = S(1.1, h + 0.9); P.l(a1[0], a1[1], a2[0], a2[1], 'b', 0.3, true); }
    // 劍身：左半亮、右半暗，中間一道劍脊
    const BW = 2.4;
    quad(P, S(-BW, -1), S(0, -1), S(0, 21.2), S(-BW, 21.2), 'a');
    quad(P, S(0, -1), S(BW, -1), S(BW, 21.2), S(0, 21.2), 'y');
    { const r0 = S(0, 0), r1 = S(0, 21); P.l(r0[0], r0[1], r1[0], r1[1], 'w', 0.3, true); }
    { const g0 = S(-1.0, 2.4), g1 = S(-1.0, 19.6); P.l(g0[0], g0[1], g1[0], g1[1], 'b', 0.5, true); }
    for (let h = 3.4; h < 19.6; h += 2.2) { const p = S(-1.0, h); P.d(p[0] - 0.25, p[1] - 0.3, W || (MonArt.LP != null && Math.abs((h - 3.4) / 16.2 - MonArt.LP) < 0.16) ? 'q' : 'c', 0.5, 0.6); }
    // 刃口的缺口
    for (const [d, h, s] of [[-BW, 7.6, 1], [BW, 12.4, -1], [-BW, 15.8, 1]]) { const a = S(d - s * 0.1, h - 0.7), c = S(d - s * 0.1, h + 0.7), m = S(d + s * 0.8, h); P.t(a[0], a[1], c[0], c[1], m[0], m[1], '.'); }
    if (H) for (const [d0, h0, d1, h1] of [[-2.0, 9.2, 0.4, 10.6], [0.4, 10.6, -0.6, 12.0], [-0.6, 12.0, 1.8, 13.4]]) { const a = S(d0, h0), c = S(d1, h1); P.l(a[0], a[1], c[0], c[1], 'r', 0.35, true); }
    // 劍氣：蓄力時沿著劍身往上竄
    if (W) for (const sg of [-1, 1]) for (const [h0, h1] of [[1.0, 5.0], [7.0, 12.0], [14.0, 19.0]]) { const a = S(sg * 3.4, h0), c = S(sg * 3.0, h1); P.l(a[0], a[1], c[0], c[1], 'v', 0.3, true); }
    // 護手：兩邊像雲一樣往下垂
    quad(P, S(-3.2, 21.0), S(3.2, 21.0), S(3.0, 23.6), S(-3.0, 23.6), 'k');
    for (const sg of [-1, 1]) {
      P.t(...S(sg * 3.2, 21.0), ...S(sg * 3.0, 23.4), ...S(sg * 7.0, 19.6), 'k');
      const tp = S(sg * 6.6, 20.2); P.e(tp[0], tp[1], 0.8, 0.8, 'k');
      const a = S(sg * 3.2, 22.6), c = S(sg * 6.2, 20.4); P.l(a[0], a[1], c[0], c[1], 'j', 0.25, true);
    }
    // 劍眼
    const E = S(0, 22.3);
    P.e(E[0], E[1], 1.8, 1.4, 'j');
    if (H) P.l(E[0] - 1.2, E[1], E[0] + 1.2, E[1] + 0.1, 'r', 0.4, true);
    else { P.e(E[0], E[1], 1.4, W || A ? 1.0 : 0.8, 'c', true); { const k = wv(0.2) * 0.6; P.l(E[0] + k, E[1] - 0.8, E[0] + k, E[1] + 0.8, 'r', 0.4, true); } P.d(E[0] - 0.7, E[1] - 0.5, 'e', 0.5, 0.4); }
    // 從護手兩端垂下來的劍穗
    for (const sg of [-1, 1]) {
      const p = S(sg * 6.8, 19.8), s2 = (0.8 * f) + (W ? -1.2 : 0) + (A ? 1.6 : 0) + wv(sg * 0.08) * 1.1;
      tube(P, p[0], p[1], p[0] + 1.6 + s2, p[1] + 3.6, p[0] + 0.6 + s2 * 1.4, p[1] + 7.6, 0.35, 0.3, 't', 12);
      P.e(p[0] + 0.6 + s2 * 1.4, p[1] + 7.9, 0.45, 0.7, 'p');
    }
    sw.forEach(([x, y], i) => { if (i < 3) mini(P, x, y, sAng(i), 5.6); });
    // 地面：劍插進去的地方翻起一圈碎石
    cutBelow(P, 22.6);
    for (const [x, rx, L] of [[9.4, 1.4, 'n'], [11.6, 1.1, 'm'], [13.2, 1.6, 'm'], [16.4, 1.4, 'n'], [18.2, 1.2, 'm'], [20.2, 0.9, 'n']]) P.e(x, 22.4, rx, 0.75, L);
    cutBelow(P, 23.2);
  });

  // ====================================================================
  //  萬機天樞：巨大的機關星盤。三道星環繞著中間的機關眼，後面兩個大齒輪，底下一根中樞柱
  // ====================================================================
  // v58：拿掉身後的齒輪（背景已經滿是齒輪），只留兩道星環；站在地上的圓台上
  MON_DRAW.orrery57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const C = [12.4, 9.4 + b];
    const R = W ? [[10.2, 2.4, -0.04], [7.6, 1.7, 1.42]]
      : A ? [[10.2, 2.8, -0.4], [7.6, 1.9, 1.02]]
      : H ? [[9.8, 2.4, -0.1], [7.4, 1.8, 1.5]]
      : [[10.2, 2.6 + wv(0.3) * 0.5, -0.22 + wv() * 0.1], [7.6, 1.8 + wv(0.55) * 0.4, 1.24 - wv(0.2) * 0.12]];
    const RL = ['k', 'm'], off = (i) => (H && i === 0 ? [0.8, 0.8] : [0, 0]);
    const ticks = (i, half) => {
      const [rx, ry, tl] = R[i], o = off(i);
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8 + (MonArt.LP == null ? 0 : (i ? -1 : 1) * MonArt.LP * Math.PI / 2);
        if ((half === 'front') !== (Math.sin(a) > 0)) continue;
        const [x, y] = ringPt(C[0] + o[0], C[1] + o[1], rx, ry, tl, a);
        if (k % 4) P.d(x - 0.2, y - 0.2, 'h', 0.4, 0.4); else P.e(x, y, 0.5, 0.5, 'h');
      }
      // 環上跑著一顆星
      const a = (MonArt.LP == null ? 0.5 * f : (i ? -1 : 1) * MonArt.LP * Math.PI * 2) + (i ? 2.2 : 0.4) + (W ? 1.2 : 0);
      if ((half === 'front') === (Math.sin(a) > 0)) { const [x, y] = ringPt(C[0] + o[0], C[1] + o[1], rx, ry, tl, a); P.e(x, y, 0.95, 0.95, 'c', true).e(x, y, 0.45, 0.45, 'q', true); }
    };
    R.forEach(([rx, ry, tl], i) => { const o = off(i); arc(P, C[0] + o[0], C[1] + o[1], rx, ry, tl, 0, Math.PI * 2, 0.85, RL[i], 'back'); ticks(i, 'back'); });
    // 底座與中樞柱
    quad(P, [8.0, 21.0], [16.8, 21.0], [18.2, 23.4], [6.6, 23.4], 'b');
    P.r(6.6, 22.6, 11.6, 0.8, 'k').r(8.0, 20.6, 8.8, 0.7, 'k');
    for (const x of [9.0, 12.4, 15.8]) P.d(x - 0.3, 21.8, 'c', 0.6, 0.5);
    P.r(10.9, 13.8 + b, 3.0, 7.0 - b, 'b').r(11.7, 13.8 + b, 0.8, 7.0 - b, 'm');
    for (const y of [16.0, 18.6]) P.r(10.5, y + b * 0.5, 3.8, 0.7, 'k');
    P.l(12.4, 15.0 + b, 12.4, 20.4, 'c', 0.3, true);
    // 三根托住星球的弧形支架
    for (const [x0, cx0, x1] of [[10.6, 7.4, 8.6], [14.2, 17.4, 16.2]]) { const y0 = 15.0 + b; for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1) / 6; P.l(qb(x0, cx0, x1, t0), qb(y0, y0 - 1.6, C[1] + 2.6, t0), qb(x0, cx0, x1, t1), qb(y0, y0 - 1.6, C[1] + 2.6, t1), 'k', 0.6); } }
    // 頂上的尖塔與星
    P.t(11.7, 5.4 + b, 13.1, 5.4 + b, 12.4, 1.8 + b, 'k');
    const st = (W ? 1.5 : 1.0) + wv(0, 2) * 0.25;
    P.t(12.4 - st, 1.2 + b, 12.4 + st, 1.2 + b, 12.4, 1.2 + b - st * 0.35, 'q', true).t(12.4 - st * 0.35, 1.2 + b, 12.4 + st * 0.35, 1.2 + b, 12.4, 1.2 + b - st * 1.4, 'q', true).t(12.4 - st * 0.35, 1.2 + b, 12.4 + st * 0.35, 1.2 + b, 12.4, 1.2 + b + st, 'q', true);
    // 核心的球
    P.e(C[0], C[1], 4.6, 4.6, 'a');
    arc(P, C[0], C[1], 4.4, 1.4, 0, 0, Math.PI, 0.3, 'h', null, true);
    arc(P, C[0], C[1] - 2.3, 3.8, 1.0, 0, 0, Math.PI, 0.3, 'h', null, true);
    arc(P, C[0], C[1] + 2.5, 3.7, 0.9, 0, 0, Math.PI, 0.3, 'h', null, true);
    P.e(C[0] - 2.0, C[1] - 2.5, 1.1, 0.7, 'k');
    if (H) P.l(C[0] + 1.4, C[1] - 3.2, C[0] + 2.7, C[1] - 0.7, 'r', 0.35, true).l(C[0] + 2.7, C[1] - 0.7, C[0] + 1.8, C[1] + 1.4, 'r', 0.3, true);
    // 機關眼：銅框、六片光圈葉片，中間透出青光
    const ex = C[0] - 1.2, ey = C[1] + 0.2, ap = H ? 0.25 : A ? 1.8 : W ? 1.6 : 1.05 + wv(0.3) * 0.22;
    P.e(ex, ey, 2.6, 2.6, 'k');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; P.d(ex + Math.cos(a) * 2.25 - 0.2, ey + Math.sin(a) * 2.25 - 0.2, 'h', 0.4, 0.4); }
    P.e(ex, ey, 2.0, 2.0, 'r', true);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + (0.12 * f), a2 = a + Math.PI / 3; P.t(ex + Math.cos(a) * 2.0, ey + Math.sin(a) * 2.0, ex + Math.cos(a2) * 2.0, ey + Math.sin(a2) * 2.0, ex + Math.cos(a + 0.6) * (ap + 0.05), ey + Math.sin(a + 0.6) * (ap + 0.05), 'g', true); }
    if (ap > 0.3) { P.e(ex, ey, ap, ap, 'c', true).e(ex, ey, ap * 0.5, ap * 0.5, 'q', true); P.d(ex - ap * 0.45, ey - ap * 0.55, 'e', 0.5, 0.5); }
    if (A) for (const a of [-0.3, -0.1, 0.1, 0.3]) P.l(ex - 2.8, ey + a * 2, ex - 2.8 - Math.cos(a) * 3.6, ey + Math.sin(a) * 3.6, 'q', 0.35, true);
    R.forEach(([rx, ry, tl], i) => { const o = off(i); arc(P, C[0] + o[0], C[1] + o[1], rx, ry, tl, 0, Math.PI * 2, 0.85, RL[i], 'front'); ticks(i, 'front'); });
  });

  // ====================================================================
  //  冥河擺渡人：撐著長篙站在船上，從河霧裡出來的巨大身影。船頭掛一盞魂燈
  // ====================================================================
  MON_DRAW.ferry57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const lean = A ? -1.0 : H ? 0.8 : wv(0.1) * 0.4;
    const hx = 12.0 + lean, hy = (H ? 1.4 : A ? 2.8 : 2.0) + b;
    const hand = A ? [7.6, 9.4] : W ? [9.8, 10.2] : [9.4 + lean, 9.8 + b];
    const pa = (A ? 150 : 114 + wv(0.1) * 1.6) * D2R, pdx = Math.cos(pa), pdy = Math.sin(pa);
    const top = [hand[0] - pdx * 22, hand[1] - pdy * 22], bot = [hand[0] + pdx * (A ? 13 : 16), hand[1] + pdy * (A ? 13 : 16)];
    // 斗篷：上窄下寬，下襬被船舷擋住；後面幾條破布被風吹起來
    for (let i = 0; i < 4; i++) { const y = 8.6 + i * 2.6, s2 = (i % 2 ? 1 - f : f) * 0.8 + wv(-i * 0.14) * 0.9; P.t(16.6 + i * 0.7, y, 17.4 + i * 0.7, y + 1.8, 21.6 + i * 0.4 + s2, y + 1.4 - s2 * 0.6, 'h'); }
    quad(P, [9.2 + lean, 4.6 + b], [16.6 + lean * 0.5, 4.2 + b], [20.0, 19.0], [6.4, 19.0], 'h');
    for (const [x0, x1] of [[11.0, 9.4], [13.4, 13.0], [15.6, 17.4]]) P.fold(x0 + lean * 0.5, 6.8 + b, (x0 + x1) / 2 - 0.6, 12.6, x1, 18.6, 'h', 0.36);
    P.l(16.6 + lean * 0.5, 4.4 + b, 20.0, 18.8, 'v', 0.3, true);
    for (const [x0, c, x1, y] of [[12.0, 11.4, 11.2, 9.6], [14.6, 14.8, 15.2, 8.6], [16.4, 17.4, 18.6, 10.4]]) P.fold(x0 + lean * 0.5, y + b, c, 14.0, x1, 18.8, 'h');
    P.curve(6.6, 18.4, 13.0, 17.6, 19.8, 18.3, 0.4, 'v', true, 18);   // 袍子下緣的暗紋
    P.e(13.0 + lean * 0.6, 5.4 + b, 4.6, 1.9, 'h'); P.l(8.6 + lean * 0.6, 6.2 + b, 17.4 + lean * 0.6, 6.0 + b, 'v', 0.3, true);
    // 蓄力時另一隻手舉起一團魂火
    if (W) { tube(P, 16.0 + lean, 5.6, 18.4, 4.0, 18.8, 1.6, 1.3, 1.7, 'h', 12); P.e(18.8, 1.4, 0.8, 0.7, 'g'); P.flame(18.8, 0.8, 3.0, 5.2, 'q', 'e', f); }
    // 兜帽：帽尖往後垂，裡面一片漆黑，只有兩點綠光
    P.t(hx - 0.6, hy - 2.4, hx + 2.4, hy - 2.0, hx + 3.8, hy - 5.2, 'h');
    P.e(hx + 0.4, hy + 0.4, 3.1, 3.3, 'h');
    P.e(hx - 0.6, hy + 0.9, 2.0, 2.4, 't');
    P.l(hx - 2.4, hy - 1.0, hx - 2.2, hy + 3.0, 'v', 0.35, true);
    if (H) P.l(hx - 1.8, hy + 0.6, hx - 1.0, hy + 0.8, 'b', 0.3, true).l(hx - 0.4, hy + 0.6, hx + 0.4, hy + 0.8, 'b', 0.3, true);
    else { const es = W || A ? 0.75 : 0.55; P.d(hx - 1.7, hy + 0.3, 'e', es, es).d(hx - 0.2, hy + 0.3, 'e', es, es); }
    // 長篙：一頭伸出畫面上方，一頭插進河裡；出手時從水裡掃出來，篙尖是一把骨鉤
    P.l(top[0], top[1], bot[0], bot[1], 'p', 0.75);
    if (A) { tube(P, bot[0], bot[1], bot[0] - 2.4, bot[1] + 0.6, bot[0] - 2.0, bot[1] - 1.6, 0.5, 0.2, 'g', 10); for (const [x, y] of [[bot[0] - 0.6, bot[1] + 1.6], [bot[0] + 1.4, bot[1] + 2.4]]) P.d(x, y, 'w', 0.4, 0.5); }
    // 袖子和白骨的手
    tube(P, 10.0 + lean, 5.8 + b, 8.4 + lean * 0.5, 7.4, hand[0] + 0.4, hand[1] - 0.6, 1.3, 1.9, 'h', 14);
    P.e(hand[0] + 0.6, hand[1] - 0.7, 1.7, 0.9, 'v');
    P.e(hand[0], hand[1], 0.85, 0.75, 'g');
    for (const i of [-1, 0, 1]) { const c = [hand[0] + pdx * i * 0.45, hand[1] + pdy * i * 0.45]; P.l(c[0] + pdy * 0.6, c[1] - pdx * 0.6, c[0] - pdy * 0.6, c[1] + pdx * 0.6, 'g', 0.3); }
    // 船：船頭往上翹，掛著一盞魂燈
    quad(P, [3.0, 18.2], [26.0, 17.6], [26.0, 23.0], [4.4, 23.0], 'k');
    P.l(3.0, 18.2, 26.0, 17.6, 'n', 0.8);
    for (const y of [19.8, 21.2]) P.l(4.0, y, 26.0, y - 0.4, 'n', 0.25, true);
    tube(P, 4.4, 19.6, 1.2, 18.2, 0.8, 14.2, 1.2, 0.6, 'k', 14);
    P.e(0.8, 13.8, 0.7, 0.7, 'n');
    const ls = ((-0.3 + 0.8 * f)) + (A ? -0.6 : 0) + wv(0.35) * 0.6;
    P.l(0.6, 13.6, -0.8, 12.8, 'n', 0.4).l(-0.8, 12.8, -1.0 + ls, 15.0, 'm', 0.2, true);
    P.r(-1.9 + ls, 15.0, 1.8, 2.4, 'm');
    P.e(-1.0 + ls, 16.2, 0.6, 0.85, W ? 'q' : 'e', true);
    P.r(-2.1 + ls, 14.8, 2.2, 0.4, 'n').r(-2.1 + ls, 17.3, 2.2, 0.4, 'n');
    // 河面（對齊船底範圍 x=3.6..25.4，避免船頭外懸空長出黑框泡泡）
    cutBelow(P, 21.8);
    for (let x = 3.8, i = 0; x <= 25.4; x += 2.4, i++) P.e(x, 21.8, 1.4 + (i % 3) * 0.25, 0.55 + (i % 2) * 0.2, 'w');
    cutBelow(P, 22.35);
  });

  // ====================================================================
  //  蝕歲龍：一條龍纏著碎裂的巨大沙漏。角是兩根時針，鬃毛是一頁頁日曆，嘴裡流出舊日的砂
  // ====================================================================
  // v58：重畫。暗紫黑的龍身、金色的砂鬃與背鰭，纏在背景那座大沙漏上（沙漏在背景裡，位置見 HG58）
  //       角是兩根時針，尾巴尖正一點一點散成砂
  function erodeHead(P, ox, oy, s, tl, jaw, o = {}) {
    const c = Math.cos(tl), sn = Math.sin(tl);
    const T = (x, y) => [ox + (x * c - y * sn) * s, oy + (x * sn + y * c) * s];
    const ja = -jaw * 0.7, jc = Math.cos(ja), js = Math.sin(ja), hjx = 0.3, hjy = 0.5;
    const J = (x, y) => { const dx = x - hjx, dy = y - hjy; return T(hjx + dx * jc - dy * js, hjy + dx * js + dy * jc); };
    const tri = (M, a, b2, d, L, ns) => { const A = M(...a), B = M(...b2), C = M(...d); P.t(A[0], A[1], B[0], B[1], C[0], C[1], L, ns); };
    const ln = (M, a, b2, L, w, ns) => { const A = M(...a), B = M(...b2); P.l(A[0], A[1], B[0], B[1], L, w * s, ns); };
    const el = (M, a, rx, ry, L, ns) => { const A = M(...a); P.e(A[0], A[1], rx * s, ry * s, L, ns); };
    const crv = (M, a, b2, d, w, L, ns, n = 9) => {
      let p0 = M(...a);
      for (let i = 1; i <= n; i++) { const t = i / n, q = M(qb(a[0], b2[0], d[0], t), qb(a[1], b2[1], d[1], t)); P.l(p0[0], p0[1], q[0], q[1], L, Math.max(0.25, w * (1 - t * 0.5)) * s, ns); p0 = q; }
    };
    const wq = +o.f || 0;
    // 時針一樣的角：轉軸在後腦，長針往後、短針往上
    // 雕花古金時針龍角（帶星盤橫飾與閃耀尖端，更有帝王神龍感！）
    const hand = (pv, deg, len, w, L, hi) => {
      const a = deg * D2R, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, m = len * 0.68;
      quad(P, T(pv[0] + vx * w * 0.55, pv[1] + vy * w * 0.55), T(pv[0] + ux * m + vx * w * 0.3, pv[1] + uy * m + vy * w * 0.3), T(pv[0] + ux * m - vx * w * 0.3, pv[1] + uy * m - vy * w * 0.3), T(pv[0] - vx * w * 0.55, pv[1] - vy * w * 0.55), L);
      tri(T, [pv[0] + ux * (m - 0.4) + vx * w * 1.45, pv[1] + uy * (m - 0.4) + vy * w * 1.45], [pv[0] + ux * (m - 0.4) - vx * w * 1.45, pv[1] + uy * (m - 0.4) - vy * w * 1.45], [pv[0] + ux * len, pv[1] + uy * len], L);
      // 刻度橫翼飾
      const c1 = len * 0.36;
      ln(T, [pv[0] + ux * c1 + vx * w * 1.3, pv[1] + uy * c1 + vy * w * 1.3], [pv[0] + ux * c1 - vx * w * 1.3, pv[1] + uy * c1 - vy * w * 1.3], hi || 'q', 0.35, true);
      if (hi) ln(T, [pv[0] + ux * 0.5, pv[1] + uy * 0.5], [pv[0] + ux * len * 0.9, pv[1] + uy * len * 0.9], hi, 0.25, true);
      el(T, [pv[0] - ux * 0.8, pv[1] - uy * 0.8], w * 0.95, w * 0.95, L);
    };
    hand([1.4, -2.2], (o.mA != null ? o.mA : -44) - 10, 6.8, 0.55, 'j');
    // 狂放飛舞的流金砂焰龍鬃（雙層金白輝光＋星砂拖尾）
    for (let i = 0; i < 7; i++) {
      const a = (-24 + i * 16 + (o.flap ? (i % 2 ? 9 : -9) : 0) + wv(-i * 0.12) * 8) * D2R, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
      const r0 = 1.3, len = 4.4 + (i % 2) * 1.6 + wq * 0.35, base = [1.0 + ux * r0, -0.2 + uy * r0];
      tri(T, [base[0] + vx * 0.95, base[1] + vy * 0.95], [base[0] - vx * 0.95, base[1] - vy * 0.95], [base[0] + ux * len, base[1] + uy * len], 'm');
      tri(T, [base[0] + vx * 0.38, base[1] + vy * 0.38], [base[0] - vx * 0.38, base[1] - vy * 0.38], [base[0] + ux * len * 0.68, base[1] + uy * len * 0.68], 'q', true);
      el(T, [base[0] + ux * (len + 0.9), base[1] + uy * (len + 0.9)], 0.35, 0.35, 'k', true);
    }
    // 嘴裡（張嘴時看得到裡面發亮的砂）
    if (jaw > 0.05) {
      const a0 = T(-6.8, 0.5), b0 = T(0.2, 0.4), l0 = J(-6.2, 0.8), l1 = J(0.2, 0.7);
      P.t(a0[0], a0[1], b0[0], b0[1], l0[0], l0[1], 'r').t(b0[0], b0[1], l0[0], l0[1], l1[0], l1[1], 'r');
      if (o.glow) { const g0 = T(-1.2, 0.8), g1 = J(-2.4, 1.0); P.e((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, 1.5 * s, 0.8 * s, 'q', true).e((g0[0] + g1[0]) / 2 - 1.4 * s, (g0[1] + g1[1]) / 2, 0.9 * s, 0.5 * s, 'w', true); }
    }
    // 下顎與下排的牙
    tri(J, [0.8, 0.3], [-6.4, 0.8], [-0.4, 2.2], 'a'); el(J, [-2.8, 1.3], 2.5, 0.7, 'a'); el(J, [-5.8, 1.0], 0.9, 0.5, 'a');
    for (const x of [-5.2, -4.0, -2.8, -1.6]) tri(J, [x - 0.28, 0.85], [x + 0.28, 0.85], [x, 0.1], 't', true);
    tri(J, [-1.4, 2.0], [0.0, 1.9], [-0.9, 3.4], 'b'); tri(J, [-3.0, 1.9], [-2.0, 1.9], [-2.7, 3.0], 'b');
    // 頭骨、長而尖的吻，吻尖往下勾
    el(T, [0.3, -0.5], 2.5, 2.0, 'a');
    tri(T, [-0.3, -2.1], [-7.0, -0.9], [-0.3, 0.6], 'a'); tri(T, [-7.0, -0.9], [-7.6, 0.5], [-0.3, 0.6], 'a');
    tri(T, [-6.9, -0.9], [-8.0, 0.9], [-6.6, 0.5], 'a');
    ln(T, [-7.4, 0.4], [-0.6, 0.55], 'b', 0.28, true);
    for (const x of [-5.6, -4.4, -3.2, -2.0]) tri(T, [x - 0.26, 0.5], [x + 0.26, 0.5], [x, 1.15], 't', true);
    tri(T, [-6.9, 0.45], [-6.2, 0.45], [-6.5, 1.9], 't', true);
    { const n = T(-7.1, -0.5); P.d(n[0] - 0.25 * s, n[1] - 0.2 * s, 'b', 0.6 * s, 0.4 * s); }
    // 鼻樑上一排金色的刻度
    for (const [x, y] of [[-2.0, -1.75], [-3.3, -1.5], [-4.6, -1.25], [-5.8, -1.0]]) el(T, [x, y], 0.26, 0.26, 'k', true);
    // 飛揚金鱗龍眉（霸氣威儀的帝王龍骨輪廓！）
    ln(T, [-4.5, -1.6], [-0.4, -2.7], 'b', 1.0);
    ln(T, [-4.3, -1.75], [-0.2, -2.75], 'k', 0.42, true);
    tri(T, [-1.5, -2.5], [0.5, -2.8], [1.4, -4.6], 'a');
    ln(T, [-0.6, -2.65], [1.1, -4.2], 'q', 0.28, true);
    // 威懾神龍之眼：深眼窩框＋熾烈金炎龍瞳＋銳利豎瞳＋飛揚金焰眼尾！
    if (o.shut) ln(T, [-3.3, -1.15], [-1.5, -1.5], 'o', 0.35, true);
    else {
      tri(T, [-4.1, -0.95], [-1.0, -1.95], [-1.6, -0.5], 'o', true);
      tri(T, [-3.85, -1.0], [-1.25, -1.78], [-1.75, -0.68], 'e', true);
      tri(T, [-3.4, -1.05], [-1.75, -1.55], [-2.1, -0.82], 'q', true);
      // 銳利神龍豎瞳＋亮白星眸高光
      ln(T, [-2.45, -1.62], [-2.55, -0.78], 'o', 0.32, true);
      el(T, [-2.95, -1.22], 0.28, 0.26, 'w', true);
      // 向後飛揚的金色龍氣眼神光焰
      ln(T, [-1.3, -1.68], [1.6, -2.65], 'q', 0.38, true);
      ln(T, [-1.1, -1.55], [0.9, -2.2], 'w', 0.22, true);
    }
    // 腮邊重甲鰭與金色時輪錶盤
    tri(T, [0.4, 0.2], [3.8, -0.5], [2.2, 2.0], 'b');
    ln(T, [1.0, 0.3], [3.4, -0.3], 'k', 0.26, true);
    el(T, [0.5, -0.3], 1.15, 1.15, 'k'); el(T, [0.5, -0.3], 0.76, 0.76, 'n', true);
    for (const [dx, dy] of [[0, -0.58], [0.58, 0], [0, 0.58], [-0.58, 0]]) el(T, [0.5 + dx, -0.3 + dy], 0.14, 0.14, 'q', true);
    ln(T, [0.5, -0.3], [0.5, -0.82], 'q', 0.14, true); ln(T, [0.5, -0.3], [0.88, -0.2], 'q', 0.14, true);
    // 近側雕花時針王角
    hand([1.0, -2.0], o.mA != null ? o.mA : -44, 8.2, 0.65, 'k', 'w');
    hand([0.6, -2.2], o.hA != null ? o.hA : -86, 5.2, 0.8, 'k', 'q');
    // 飛舞的金色龍鬚（修長飄逸，像東方古神龍！）
    const wa = 0.6 * wq + wv(0.4) * 0.8;
    crv(T, [-6.6, 0.3], [-8.2, 2.6], [-4.8, 5.6 + wa], 0.42, 'q', true, 10);
    for (const [x, y] of [[-5.6, 4.8], [-4.4, 5.8], [-3.4, 6.4]]) el(T, [x, y + wa], 0.22, 0.22, 'k', true);
    return { mouth: J(-6.6, 0.7), T };
  }
  // 身體：沿二次曲線排圓，背上一排金鰭、肚子一排鱗板，身上幾道發亮的裂紋
  function body58(P, Q, r0, r1, n, o = {}) {
    const at = typeof Q === 'function' ? Q : (t) => onQ(...Q, t), up = (p) => (p.ny < 0 ? -1 : 1), L0 = o.L || 'a';   // Q 可以是二次曲線，也可以是一個路徑函式；o.up：鱗板朝下、背鰭朝上
    for (let i = 0; i <= n; i++) { const p = at(i / n), r = (r0 + (r1 - r0) * i / n) * (1 + (o.up ? wv((o.ph || 0) - i / n * 0.6) * 0.05 : 0)); P.e(p.x, p.y, r, r * 0.92, L0); }
    if (o.L) return;
    const nb = o.up ? 16 : 8;
    for (let i = 1; i < nb; i++) {
      const t = i / nb, p = at(t), r = r0 + (r1 - r0) * t, sd = o.up ? up(p) : o.flip ? -1 : 1;
      if (o.up && Math.abs(p.ny) < 0.4) continue;
      P.e(p.x + p.nx * r * 0.5 * sd, p.y + p.ny * r * 0.5 * sd, r * 0.55, r * 0.45, 'h');
      P.l(p.x + p.nx * r * 0.15 * sd, p.y + p.ny * r * 0.15 * sd, p.x + p.nx * r * 0.95 * sd, p.y + p.ny * r * 0.95 * sd, 'b', 0.25, true);
    }
    if (o.fins !== false) for (let i = 1; i < 7; i++) {
      const t = 0.08 + 0.84 * i / 7, p = at(t), r = r0 + (r1 - r0) * t, sd = o.up ? -up(p) : o.flip ? 1 : -1, big = i % 2 ? 1 : 0.7;
      const bx = p.x + p.nx * r * 0.8 * sd, by = p.y + p.ny * r * 0.8 * sd;
      const tip = [bx + p.nx * (1.6 * big + r * 0.2) * sd + p.tx * 1.1, by + p.ny * (1.6 * big + r * 0.2) * sd + p.ty * 1.1];
      P.t(bx - p.tx * 0.7, by - p.ty * 0.7, bx + p.tx * 0.7, by + p.ty * 0.7, tip[0], tip[1], 'm');
      if (big === 1) P.t(bx - p.tx * 0.25, by - p.ty * 0.25, bx + p.tx * 0.35, by + p.ty * 0.35, (bx + tip[0]) / 2, (by + tip[1]) / 2, 'q', true);
    }
    if (o.crack) { const p = at(o.crack), r = r0 + (r1 - r0) * o.crack; P.l(p.x - p.tx * 0.8 - p.nx * r * 0.3, p.y - p.ty * 0.8 - p.ny * r * 0.3, p.x + p.tx * 0.2, p.y + p.ty * 0.2, 'g', 0.28, true).l(p.x + p.tx * 0.2, p.y + p.ty * 0.2, p.x + p.tx * 0.9 + p.nx * r * 0.3, p.y + p.ty * 0.9 + p.ny * r * 0.3, 'g', 0.25, true); }
  }
  // 背景沙漏在設計格上的位置（隨頭目站的地方換算）
  function hourglassAt() {
    const L = BOSS57.T.shisuilong || {}, s2 = (L.s || 80) * 2, x0 = (L.x || 246) - s2 / 2, y0 = (L.foot || 180) - s2, k = s2 / 24;
    const H = typeof HG58 !== 'undefined' ? HG58 : null;
    return H ? (u, v) => H.kind(H.at(x0 + u * k, y0 + v * k)) : null;
  }
  const clearIf = (P, fn) => { const m = Math.round((P.S - P.k * 24) / 2); for (let y = 0; y < P.S; y++) for (let x = 0; x < P.S; x++) if (fn((x + 0.5 - m) / P.k, (y + 0.5 - m) / P.k)) P.g[y * P.S + x] = null; };
  MON_DRAW.hour57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    // 身體：一圈一圈繞著沙漏往上爬的螺旋。th 是角度（乘 π）：0～1 在沙漏前面由右往左，1～2 繞到後面，2～2.75 又到前面，再接脖子
    // 每一段慢半拍地收緊、放鬆，像在慢慢勒住沙漏；後面那段隔著玻璃看得到
    const coil = (a0, a1) => (t) => {
      const pt = (q) => { const th = a0 + (a1 - a0) * q, c = Math.cos(th * Math.PI), sn = Math.sin(th * Math.PI), z = wv(-th * 0.22), R = 6.9 + z * 0.22; return [11.6 + c * R, 20 - th * 3.35 + sn * 1.7 + wv(-th * 0.22 - 0.2) * 0.22]; };
      const [x, y] = pt(t), [x2, y2] = pt(t + 0.01), [x1, y1] = pt(t - 0.01), m = Math.hypot(x2 - x1, y2 - y1) || 1, tx = (x2 - x1) / m, ty = (y2 - y1) / m;
      return { x, y, tx, ty, nx: -ty, ny: tx };
    };
    const wag = wv(0.1), TL = [22.0 + wag * 0.5, 16.2 - wag * 1.3, 22.8, 20.8 + wag * 0.3, coil(0.22, 1.1)(0).x, coil(0.22, 1.1)(0).y];   // 尾巴：在右邊翹起來，慢慢甩
    // —— 在沙漏後面的那段：被框和砂擋住的清掉，隔著玻璃的畫成淡淡的影子 ——
    body58(P, coil(0.95, 2.1), 1.7, 1.75, 34, { L: 'b' });
    const hg = hourglassAt();
    if (hg) { const m = Math.round((P.S - P.k * 24) / 2); for (let y = 0; y < P.S; y++) for (let x = 0; x < P.S; x++) { const i = y * P.S + x; if (!P.g[i]) continue; const k = hg((x + 0.5 - m) / P.k, (y + 0.5 - m) / P.k); if (k) P.g[i] = k === 'glass' ? { L: BOSS57.HGL[(x + y) % 2 ? 'hb' : 'hbd'], ns: true } : null; } }
    // —— 尾巴：尾尖散成砂 ——
    tube(P, ...TL, 0.5, 1.4, 'a', 18);
    for (let i = 1; i < 5; i++) { const p = onQ(...TL, 0.2 + i * 0.16); P.t(p.x - p.tx * 0.5 + p.nx * 0.5, p.y - p.ty * 0.5 + p.ny * 0.5, p.x + p.tx * 0.5 + p.nx * 0.5, p.y + p.ty * 0.5 + p.ny * 0.5, p.x + p.nx * 1.7 - p.tx * 0.6, p.y + p.ny * 1.7 - p.ty * 0.6, 'm'); }
    const sd = 0.4 * f;
    for (const [x, y, r] of [[0.1, -0.7, 0.36], [-0.7, -2.2 - sd, 0.28], [0.3, -3.9 - sd * 2, 0.22]]) P.e(TL[0] + x + wv(y * 0.08) * 0.4, TL[1] + y, r, r, 'y', true);
    // 後腳：踩在地上
    P.l(15.2, 20.6, 15.8, 22.0, 'a', 1.2).e(16.0, 22.4, 1.1, 0.6, 'a');
    for (const dx of [-0.9, 0.0, 0.9]) P.t(15.6 + dx, 22.6, 16.2 + dx, 22.6, 15.2 + dx, 23.5, 'k');
    // —— 下圈、上圈 ——
    body58(P, coil(0.22, 1.1), 1.4, 1.75, 30, { up: true, crack: 0.5 });
    body58(P, coil(1.96, 2.75), 1.75, 1.65, 28, { up: true, crack: 0.45, ph: -0.4 });
    // 脖子：從上圈的左端往左上拱，接到沙漏左邊的頭
    const hd = W ? { x: 4.6, y: 5.6, tl: -0.1, jaw: 0.9 } : A ? { x: 3.2, y: 8.4, tl: 0.4, jaw: 1.0 } : H ? { x: 5.4, y: 5.4, tl: -0.28, jaw: 0.15 } : { x: 4.4 + wv(0.25) * 0.55, y: 6.4 + b + wv(0.05) * 0.45, tl: 0.17 + wv(0.4) * 0.07, jaw: 0.3 + wv(0.1) * 0.12 };
    const n0 = coil(1.96, 2.75)(1), NK = [n0.x, n0.y, 3.4, hd.y + 4.0, hd.x + 1.6, hd.y - 0.1];
    body58(P, NK, 1.65, 1.35, 20, { flip: true });
    // 前爪：抓著沙漏左邊的柱子；蓄力時舉起來聚砂，出手時往前抓
    const wr = W ? [2.6, 11.0] : A ? [0.6, 13.6] : H ? [7.2, 13.4] : [6.8, 13.0];
    const ARM = [9.6, 9.8, 9.0, 12.0, wr[0] + 0.6, wr[1]];
    tube(P, ...ARM, 1.2, 0.95, 'a', 14);
    P.t(9.8, 11.0, 11.0, 12.2, 9.4, 12.2, 'b');
    P.e(wr[0], wr[1], 1.15, 0.95, 'a');
    const sp = A ? 1.25 : 1;
    for (const a0 of [200, 168, 136]) {
      const a = (168 + (a0 - 168) * sp) * D2R, a2 = a - 0.7, kx = wr[0] + Math.cos(a) * 1.3, ky = wr[1] + Math.sin(a) * 1.3, tx = kx + Math.cos(a2) * 1.0, ty = ky + Math.sin(a2) * 1.0;
      P.l(wr[0], wr[1], kx, ky, 'a', 0.75).l(kx, ky, tx, ty, 'a', 0.6);
      const px = -Math.sin(a2) * 0.42, py = Math.cos(a2) * 0.42;
      P.t(tx - px, ty - py, tx + px, ty + py, tx + Math.cos(a2 - 0.6) * 1.4, ty + Math.sin(a2 - 0.6) * 1.4, 'k');
    }
    if (W) { P.e(wr[0] - 0.4, wr[1] - 2.2, 1.6, 1.6, 'y', true).e(wr[0] - 0.4, wr[1] - 2.2, 1.0, 1.0, 'q', true).e(wr[0] - 0.4, wr[1] - 2.2, 0.45, 0.45, 'w', true); for (const [dx, dy] of [[-2.4, -1.0], [1.6, -3.4], [-1.2, -4.4], [1.8, -0.8]]) P.d(wr[0] + dx, wr[1] + dy, 'y', 0.45, 0.45); }
    if (A) for (const [y, l] of [[8.0, 2.6], [9.6, 3.4], [11.2, 2.4]]) P.l(wr[0] + 2.0, y, wr[0] + 2.0 + l, y + 0.6, 'm', 0.28, true);
    // 頭後懸浮的斷裂金色時輪殘環（帝王古龍光環）
    const rcx = hd.x + 1.8, rcy = hd.y - 0.6, rR = 5.4;
    for (let k = 0; k < 24; k++) {
      if ((k >= 5 && k <= 8) || (k >= 17 && k <= 19)) continue;
      const a0 = k * Math.PI / 12 + (0.12 * f + wv(0.2) * 0.12), a1 = (k + 0.85) * Math.PI / 12 + (0.12 * f + wv(0.2) * 0.12);
      P.l(rcx + Math.cos(a0) * rR, rcy + Math.sin(a0) * rR * 0.85, rcx + Math.cos(a1) * rR, rcy + Math.sin(a1) * rR * 0.85, k % 3 ? 'k' : 'q', 0.38, true);
    }
    // 頭
    const hr = erodeHead(P, hd.x, hd.y, 1.16, hd.tl, hd.jaw, { flap: W, shut: H, f, glow: W || A, mA: W ? -60 : A ? -34 : -44 + wv(0.1) * 6, hA: W ? -104 : A ? -74 : -86 + wv(0.35) * 12 });
    const [mx, my] = hr.mouth;
    // 出手：從嘴裡噴出一道砂息
    if (A) {
      for (let i = 0; i < 13; i++) { const d = 0.6 + i * 0.48, spr = 0.2 + i * 0.11, y = my + d * 0.45 + Math.sin(i * 2.3) * spr; P.d(mx - d, y, i % 3 ? 'y' : i % 2 ? 'q' : 'w', 0.7, 0.7); }
      P.l(mx, my + 0.2, mx - 5.0, my + 2.3, 'q', 0.5, true);
    }
    // 身邊飄著的砂
    for (const [x, y] of (f > 0.5 ? [[20.6, 6.0], [2.2, 16.8], [21.4, 15.2], [18.4, 1.0]] : [[20.2, 6.8], [2.6, 17.6], [21.0, 16.0], [18.0, 1.8]])) P.d(x, y, 'y', 0.5, 0.5);
  });

  // ---------- 顏色、材質、戰場上的大小 ----------
  const pal = (id, o) => { for (const T of [typeof ENEMIES !== 'undefined' ? ENEMIES : null, typeof FINAL_ENEMIES !== 'undefined' ? FINAL_ENEMIES : null]) if (T && T[id] && T[id].pal) Object.assign(T[id].pal, o); };
  pal('colossus', { k: '#c8963c', t: '#f4cc70', j: '#6a4818', h: '#b08850', r: '#1c1008', q: '#d8ffff', m: '#d0c0a0', n: '#5a4a38' });
  pal('lavagolem', { k: '#5e443a', h: '#8a6a58', n: '#140806', l: '#ff5a10', q: '#ffe890', m: '#ffb030', r: '#8a1a04', t: '#fff0c0' });
  pal('skyblade', { k: '#d8b048', j: '#7a5420', r: '#1a1830', m: '#7a7a90', n: '#4a4a60', t: '#c8303a', p: '#f0c050', q: '#e8faff', v: '#9ac8ff', w: '#f2f6ff' });
  pal('tianshu', { k: '#f0d070', h: '#5a4418', g: '#4a4a58', q: '#d0ffff', r: '#0c1a24', m: '#a88030', t: '#2a8a9a' });
  pal('ferrylord', { k: '#7a5e40', n: '#1e1610', m: '#7a7a5a', q: '#c8ffe8', g: '#e0d8c0', p: '#5a4632', t: '#020606', v: '#3e5a58' });
  pal('shisuilong', { a: '#342854', b: '#16102c', h: '#e6b858', k: '#fff0a4', j: '#b88630', m: '#e8a038', q: '#fff4b8', y: '#f0c050', e: '#ffb828', w: '#ffffff', t: '#fff8e0', r: '#2a0814', n: '#140e26', g: '#ffe078' });
  if (MonArt.MAT43) { MonArt.MAT43.wood.colossus57 = 1; MonArt.MAT43.stone.lava57 = 1; MonArt.MAT43.scale.hour57 = 1; }
  if (typeof MonFx43 !== 'undefined') Object.assign(MonFx43.noHalo = MonFx43.noHalo || {}, { colossus57: 1, lava57: 1, blade57: 1, orrery57: 1, ferry57: 1, hour57: 1 });
  Object.assign(BOSS57.T, {
    // v58：熔岩石魔從背景的岩漿河裡起身（岩漿面 y≈138），隊伍站在前面的岸上
    lavagolem: { s: 62, form: 'lava57', x: 246, foot: 156, hit: [254, 100, 92], top: 28, mouth: [226, 76], lunge: 0.35, noShadow: true, glow: 96, bar: 72 },   // v248：角長了，血條往上移，不蓋到角
    colossus: { s: 56, form: 'colossus57', x: 250, foot: 172, hit: [250, 112, 96], top: 58, mouth: [246, 77], lunge: 0.6, noShadow: true, glow: 96, bar: 78 },
    skyblade: { s: 76, form: 'blade57', x: 246, foot: 180, hit: [262, 100, 120], top: 30, mouth: [268, 33], lunge: 0.2, noShadow: true, glow: 116, bar: 88 },
    tianshu: { s: 62, form: 'orrery57', x: 248, foot: 156, ground: true, hit: [246, 80, 100], top: 29, mouth: [244, 81], lunge: 0.25, noShadow: true, glow: 100, bar: 80 },
    ferrylord: { s: 74, form: 'ferry57', x: 250, foot: 180, ground: true, hit: [256, 96, 110], top: 22, mouth: [244, 50], lunge: 0.3, noShadow: true, glow: 116, bar: 86 },
    shisuilong: { s: 80, form: 'hour57', x: 246, foot: 180, ground: true, hit: [232, 100, 120], top: 30, mouth: [146, 64], lunge: 0.1, noShadow: true, glow: 120, bar: 92 },
    // v58：燼心地龍從背景的岩漿池裡探出來（岩漿面 y≈150）
    emberwyrm: Object.assign({}, BOSS57.T.emberwyrm, { foot: 167, hit: [226, 86, 112], top: 27, mouth: [200, 84] }),   // v248：龍畫大了，嘴和胸口的位置跟著改
    // v58：蛟王往左站一點，整段身子落在瑤池裡
    xiadragon: Object.assign({}, BOSS57.T.xiadragon, { x: 238, hit: [230, 112, 100], mouth: [170, 84] }),
  });
  BOSS57._c = {};
  BOSS57.fx = BOSS57.fx || {};
  // 偃甲巨像：腳下的影子
  BOSS57.fx.colossus = function (g, x, y, w, t, layer) {
    if (layer !== 'back') return;
    const k = w / 24, cx = Math.round(x + 12.2 * k), fy = Math.round(y + 23.3 * k);
    g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(cx - 34, fy - 1, 68, 3); g.fillRect(cx - 26, fy - 2, 52, 5);
  };
  // 擺渡人：河面上慢慢飄的冥霧
  BOSS57.fx.ferrylord = mistFx([
    [8.0, 20.8, 9.0, 1.1, 0.0, 0.25, 2, 2.4, 3],
    [18.0, 21.4, 10.0, 1.0, 0.02, -0.18, 2, 2.2, 3],
    [12.4, 13.0, 7.4, 1.4, -0.1, 0.4, 1, 2.0, 2],
  ], '#cfeee4', '#f4fffa', 0.45, 0.4);
})();

;
// ===== [v58mon.js] 一般妖物重繪與各造型大小 =====
// ============================================================
//  v58：一般妖物重繪（照頭目巨像的畫法：形狀分明、四個姿勢各自畫）＋每種妖物自己的大小
//  ・SIZE58：戰場上的大小（畫面像素）。小的鼠、兔小一點，馬、傀儡這類大一點；精英大一號（explore.js foeW）
//  ・重繪的造型會關掉 v26 的細節疊圖（DETAIL_OVERLAY），圖鑑也用新的大小畫，比較清楚
//  （載入順序：放在 v57giant.js 後面；用 BOSS57.kit、BOSS57.kit2 的畫法）
// ============================================================
const SIZE58 = {};
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof BOSS57 === 'undefined' || !BOSS57.kit || !BOSS57.kit2) return;
  const { qb, posed, tube, cutBelow, onQ } = BOSS57.kit;
  const { canineHead, fluff } = BOSS57.kit2;
  const D2R = Math.PI / 180;
  const poseOf = (pose, f) => { const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt'; return { W, A, H, br: !W && !A && !H && f ? 0.3 : 0, wf: f ? 1 : 0 }; };
  // 整隻轉一點、移一點（姿勢用）：以 ax,ay 為軸轉 rot、放大 Z、再平移 dx,dy
  function tf(P, ax, ay, Z, dx, dy, rot = 0) {
    const c = Math.cos(rot) * Z, s = Math.sin(rot) * Z;
    const X = (x, y) => ax + (x - ax) * c - (y - ay) * s + dx, Y = (x, y) => ay + (x - ax) * s + (y - ay) * c + dy, Q = Object.create(P);
    Q.e = (cx, cy, rx, ry, L, ns) => { P.e(X(cx, cy), Y(cx, cy), rx * Z, ry * Z, L, ns); return Q; };
    Q.l = (x1, y1, x2, y2, L, t = 1, ns) => { P.l(X(x1, y1), Y(x1, y1), X(x2, y2), Y(x2, y2), L, t * Z, ns); return Q; };
    Q.t = (x1, y1, x2, y2, x3, y3, L, ns) => { P.t(X(x1, y1), Y(x1, y1), X(x2, y2), Y(x2, y2), X(x3, y3), Y(x3, y3), L, ns); return Q; };
    Q.r = (x, y, w, h, L, ns) => { Q.t(x, y, x + w, y, x + w, y + h, L, ns); Q.t(x, y, x + w, y + h, x, y + h, L, ns); return Q; };
    Q.d = (x, y, L, w = 1, h = 1) => { P.d(X(x, y), Y(x, y), L, w * Z, h * Z); return Q; };
    Q.flame = (x, y, w, h, L, L2, f) => { P.flame(X(x, y), Y(x, y), w * Z, h * Z, L, L2, f); return Q; };
    Q.curve = (x0, y0, cx, cy, x1, y1, w, L, ns, n) => { P.curve(X(x0, y0), Y(x0, y0), X(cx, cy), Y(cx, cy), X(x1, y1), Y(x1, y1), w * Z, L, ns, n); return Q; };
    return Q;
  }
  const quad = (P, a, b, c, d, L, ns) => { P.t(a[0], a[1], b[0], b[1], c[0], c[1], L, ns); P.t(a[0], a[1], c[0], c[1], d[0], d[1], L, ns); };
  // 一條腿：髖 → 膝 → 腳掌，最後一個小橢圓當腳
  function leg(P, a, k, p, w0, w1, L, foot = 1.1, footL) {
    P.l(a[0], a[1], k[0], k[1], L, w0).l(k[0], k[1], p[0], p[1], L, w1);
    P.e(p[0] - 0.3, p[1] + 0.1, foot, foot * 0.5, footL || L);
  }
  const tagged = (d, t) => !!(d && d.tags && d.tags.includes(t));

  // ====================================================================
  //  鼠（噬石靈鼠）：弓著背的大老鼠，門牙外露，長尾巴
  // ====================================================================
  MON_DRAW.rat = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 18, 23, 1, -1.8, -0.6, -0.1) : H ? tf(P0, 18, 23, 1, 1.0, 0, 0.1) : W ? tf(P0, 16, 23, 1, 0.4, 0, 0.06) : P0;
    // 尾巴
    tube(P, 19.0, 19.8, 24.0, W ? 13.0 : 15.0 + b, 21.6, W ? 9.6 : 11.6, 0.75, 0.25, 'b', 16);
    // 遠側的腳
    leg(P, [15.6, 19.4], [17.0, 21.0], [16.2, 22.6], 1.2, 0.9, 'b', 0.9);
    leg(P, [9.6, 19.6], [9.0, 21.2], [8.6, 22.6], 1.0, 0.8, 'b', 0.8);
    // 身體：弓起來的背
    P.e(14.0, 17.6 + b, 6.0, 4.4, 'a').e(17.0, 18.2 + b, 3.4, 3.6, 'a');
    P.e(12.6, 20.4 + b, 4.6, 1.4, 'A');
    for (let i = 0; i < 5; i++) { const x = 11.2 + i * 1.4; P.t(x - 0.6, 13.6 + b + Math.abs(i - 2) * 0.3, x + 0.6, 13.6 + b + Math.abs(i - 2) * 0.3, x + 0.7, 12.4 + b + Math.abs(i - 2) * 0.3, 'b'); }
    // 背上一撮發光的靈毛
    P.flame(14.2, 13.6 + b, 1.6, 2.6 + (f ? 0.4 : 0), 'w', 'e', f);
    // 近側的腳
    leg(P, [16.8, 19.8], [18.4, 21.0], [17.8, 22.7], 1.4, 1.0, 'a', 1.1);
    leg(P, [10.6, 19.8], [10.2, 21.2], [A ? 8.6 : 9.6, A ? 22.0 : 22.7], 1.2, 0.9, 'a', 1.0);
    // 頭：大大的圓頭、往前收尖的鼻子、大耳朵、外露的門牙
    const hy = (W ? 15.0 : H ? 14.8 : 15.8) + b, op = A ? 1 : W ? 0.5 : 0;
    P.e(11.2, hy - 3.0, 2.2, 2.4, 'b').e(11.2, hy - 3.0, 1.3, 1.5, 'A');     // 遠側的耳
    P.e(8.6, hy, 3.6, 3.0, 'a');
    P.e(5.0, hy + 0.7, 2.6, 1.9, 'a');
    P.e(5.2, hy + 1.5, 2.0, 0.9, 'A');
    // 精巧鼠鼻與分明細鬚（改用淺色微鬚、拉開間距，不再在鼻前糊成一團黑塊）
    P.e(2.7, hy + 0.25, 0.55, 0.45, 'm', true);
    P.d(2.5, hy + 0.1, 'A', 0.28, 0.25);
    if (op) P.e(4.0, hy + 2.3, 1.4, 0.5 + op * 0.4, 'm', true);
    P.r(3.4, hy + 2.0, 0.8, 1.2 + op * 0.5, 'w', true).r(4.3, hy + 2.0, 0.8, 1.1 + op * 0.5, 'w', true);
    if (H) P.l(6.0, hy - 0.8, 7.8, hy - 0.6, 'o', 0.5, true);
    else { P.e(6.6, hy - 0.7, 0.9, 0.9, 'e', true); P.d(6.2, hy - 1.2, 'w', 0.5, 0.5); }
    P.l(3.1, hy + 0.5, 0.9, hy - 0.4, 'A', 0.18, true).l(3.2, hy + 1.25, 1.0, hy + 1.65, 'A', 0.18, true);
    P.e(11.6, hy - 3.4, 2.4, 2.7, 'a').e(11.4, hy - 3.2, 1.4, 1.8, 'A');      // 近側的耳
  });

  // v246：機關鼠、機關木鳶的零件。齒輪（a 轉到哪裡、n 幾齒）、輪子
  const gear = (P, x, y, r, a, L, hub, n = 8) => { for (let i = 0; i < n; i++) { const t = a + i * 2 * Math.PI / n; P.l(x + Math.cos(t) * r * 0.6, y + Math.sin(t) * r * 0.6, x + Math.cos(t) * (r + 0.8), y + Math.sin(t) * (r + 0.8), L, 0.8); } P.e(x, y, r, r, L); P.d(x - 0.8, y - 0.8, hub, 1.6, 1.6); };
  const wheel = (P, x, y, r, f) => { P.e(x, y - 0.3, r + 0.8, r + 0.5, 'k', true); P.e(x, y, r, r, 'y'); P.d(x - 0.5, y - 0.5, 'o', 0.9, 0.9); P.d(x + (f ? -1.4 : 0.5), y + (f ? 0.4 : -1.4), 'q', 0.9, 0.9); P.d(x + (f ? 0.5 : -1.4), y + (f ? -1.4 : 0.4), 'q', 0.9, 0.9); };

  // ====================================================================
  //  機關鼠：木桶身子箍一道銅圈，耳朵是齒輪、眼睛是鏡片、腳是兩顆輪子，背上一支會轉的發條鑰匙，尾巴是一支小掃把
  // ====================================================================
  MON_DRAW.cograt = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, D2 = Math.PI / 180, u = 1 / P0.k;
    const P = A ? tf(P0, 17, 23, 1, -2.4, 0, -0.1) : H ? tf(P0, 17, 23, 1, 1.0, 0, 0.12) : W ? tf(P0, 17, 23, 1, 1.0, 0, 0.1) : P0;
    // 尾巴：掃把柄、紅繩、散開的掃帚毛（蓄力的時候舉高，受傷的時候垂下來）
    const ta = (W ? -86 : A ? -62 : H ? 6 : f ? -50 : -44) * D2, tx = Math.cos(ta), ty = Math.sin(ta), x0 = 21.0, y0 = 17.6, at = (s, v) => [x0 + tx * s - ty * v, y0 + ty * s + tx * v];
    { const e = at(4.4, 0); P.l(19.0, 18.4, x0, y0, 'k', 1).l(x0, y0, e[0], e[1], 'k', 1); }
    for (let i = -1; i <= 1; i++) { const p = at(5.4, i * 0.7), q = at(9.6 - Math.abs(i) * 0.5, i * 2.0); P.l(p[0], p[1], q[0], q[1], i ? 'w' : 's', 1.6); }
    { const p = at(4.9, -0.9), q = at(4.9, 0.9); P.l(p[0], p[1], q[0], q[1], 'r', 1.1); }
    // 遠側的耳朵
    P.e(5.2, 11.0 + b, 1.8, 2.0, 'b');
    // 背上的發條鑰匙
    P.l(18.0, 12.8 + b, 18.0, 9.6 + b, 'k', 1);
    if (f) { P.e(18.0, 7.6 + b, 1.0, 2.2, 'y'); } else for (const s of [-1, 1]) { P.e(18.0 + s * 1.9, 7.8 + b, 1.75, 1.75, 'y'); P.d(18.0 + s * 1.9 - 0.4, 7.4 + b, 'o', 0.9, 0.9); }
    // 身體：木桶、板縫、一道銅箍
    P.e(15.6, 17.0 + b, 5.4, 4.7, 'a'); P.e(15.2, 19.9 + b, 4.2, 1.5, 'b');
    for (const y of [14.4, 17.2]) P.l(13.6, y + b, 20.0, y + b, 'b', 0.5, true);
    P.curve(18.0, 12.8 + b, 19.2, 17.0 + b, 17.8, 21.2 + b, 0.9, 'y', true, 12);
    // 輪子
    wheel(P, 12.4, 21.2, 1.8, f); wheel(P, 18.6, 21.2, 1.8, f);
    // 頭：大圓木頭、往前收尖的嘴、銅鼻子、兩顆門牙
    const hy = (W ? 14.2 : H ? 14.0 : 15.2) + b;
    P.e(8.9, hy + 0.1, 5.1, 4.5, 'o', true); P.e(8.2, hy, 4.6, 4.0, 'a');
    if (A) {   // 張開嘴，上下兩排齒輪牙
      quad(P, [6.4, hy - 1.0], [6.4, hy + 4.2], [0.6, hy + 4.4], [0.4, hy - 2.2], 'm', true);
      quad(P, [7.4, hy - 3.6], [7.6, hy - 0.6], [-0.2, hy - 2.2], [0.2, hy - 4.2], 'a'); quad(P, [7.6, hy + 3.4], [7.2, hy + 5.4], [1.2, hy + 5.6], [1.0, hy + 4.0], 'b');
      for (let i = 0; i < 3; i++) { P.d(0.3 + i * 1.95, hy - 2.1 + i * 0.25, 'w', u, u * 2); P.d(1.2 + i * 1.95, hy + 2.5, 'w', u, u * 2); }
      P.e(0.2, hy - 4.0, 0.95, 0.95, 'y');
    } else { P.e(4.0, hy + 1.4, 2.6, 2.1, 'a'); P.e(4.0, hy + 2.8, 1.9, 0.9, 's'); P.e(1.7, hy + 0.5, 0.95, 0.9, 'y'); P.d(2.8, hy + 3.3, 'w', u, 1.9); P.d(2.8 + u * 1.01, hy + 3.3, 'w', u, 1.9); }
    // 鏡片眼睛：銅圈、發亮的鏡片、中間一道直的瞳孔
    const ex = (Math.round(6.0 * P0.k) + 0.01) * u, ey = (Math.round((hy - 1.8) * P0.k) + 0.01) * u;
    P.d(ex - u, ey - u, 'q', u * 5, u * 5); P.d(ex, ey, 'e', u * 3, u * 3);
    if (H) { P.d(ex, ey, 'a', u * 3, u); P.d(ex, ey + u * 2, 'a', u * 3, u); } else { P.d(ex + u * 0.02, ey, 'o', u, u * 3); P.d(ex + u * 2, ey, 'w', u, u); }
    // 近側的耳朵是一顆齒輪，轉軸發亮
    gear(P, 11.2, 10.4 + b, 2.4, f ? 0.39 : 0, 'w', 'e');
  });

  // ====================================================================
  //  犬（噬魂野犬、屍煞犬）：瘦長的惡犬，背上鬃毛豎起、低頭齜牙；屍煞犬身上露出肋骨
  // ====================================================================
  MON_DRAW.dog = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, ghoul = tagged(d, 'undead');
    const P = A ? tf(P0, 18, 23, 1, -1.8, -0.4, -0.1) : H ? tf(P0, 18, 23, 1, 1.0, 0, 0.08) : W ? tf(P0, 18, 23, 1, 0.6, 0.6, 0.03) : P0;
    tube(P, 18.8, 12.8 + b, 21.8, 10.6, 22.4, W ? 7.0 : 8.6 + b, 0.95, 0.35, 'a', 12);
    for (const [x, y] of [[21.0, 10.4], [22.0, 8.8]]) P.t(x - 0.4, y, x + 0.6, y + 0.4, x + 1.4, y - 0.6, 'a');
    // 遠側的腳
    leg(P, [16.6, 15.4], [18.4, 18.8], [17.6, 22.6], 1.5, 1.1, 'b', 1.0);
    leg(P, [8.4, 15.8], [A ? 5.6 : 7.4, A ? 18.8 : 19.6], [A ? 4.4 : 7.0, A ? 21.6 : 22.6], 1.3, 1.1, 'b', 1.0);
    // 身體
    P.e(13.0, 13.8 + b, 6.0, 3.0, 'a').e(8.6, 14.6 + b, 3.0, 3.2, 'a').e(17.2, 14.4 + b, 2.8, 2.8, 'a');
    P.e(7.6, 15.6 + b, 1.8, 2.0, 'A');
    if (ghoul) { for (const x of [10.4, 11.8, 13.2, 14.6]) P.l(x, 13.4 + b, x + 0.6, 15.8 + b, 'b', 0.35, true); P.e(16.0, 12.6 + b, 1.0, 0.6, 'm', true); }
    for (let i = 0; i < 6; i++) { const x = 7.4 + i * 1.75, y = 11.0 + Math.abs(i - 1.5) * 0.12 + b, h = (W ? 2.0 : 1.4) - i * 0.12; P.t(x - 0.8, y + 0.8, x + 0.9, y + 0.8, x + 0.7, y - h, 'b'); }
    // 近側的腳
    P.e(17.4, 15.0 + b, 2.4, 2.6, 'a');
    leg(P, [18.0, 16.6], [19.4, 19.6], [18.6, 22.6], 1.6, 1.2, 'a', 1.2);
    leg(P, [9.4, 16.2], [A ? 7.6 : 9.6, A ? 19.0 : 19.6], [A ? 6.0 : 8.8, A ? 21.4 : 22.6], 1.6, 1.3, 'a', 1.2);
    for (const [x, y] of [[A ? 4.8 : 7.6, A ? 21.7 : 22.9], [17.4, 22.9]]) P.d(x, y, 'w', 0.4, 0.4).d(x + 0.7, y, 'w', 0.4, 0.4);
    // 頸上的鬃毛
    P.e(6.8, 12.6 + b, 2.4, 2.6, 'a');
    for (let i = 0; i < 4; i++) P.t(6.2 + i * 0.9, 13.2 + b + i * 0.5, 7.6 + i * 0.9, 13.6 + b + i * 0.5, 7.4 + i * 0.9, 16.0 + b + i * 0.3, 'b');
    canineHead(P, 5.6, 12.8 + b + (W ? 0.6 : 0), 1.25, W ? 0.25 : A ? -0.1 : H ? -0.35 : 0.12, A ? 1 : W ? 0.45 : H ? 0.1 : 0.22,
      { fur: 'a', lite: 'A', dark: 'b', inner: 'b', eye: 'e', mouth: 'm', fang: 'w', nose: 'o', ruff: 'b', sn: 3.6, ear: 0.9, shut: H });
  });

  // ====================================================================
  //  狐（山野靈狐、赤狐妖、妖狐衛、星狐、霞尾靈狐）：細腿、白胸、大尾巴；有靈性的狐狸尾尖燃著一團狐火
  // ====================================================================
  MON_DRAW.fox = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, spirit = tagged(d, 'spirit') || tagged(d, 'ghost') || tagged(d, 'sprite');
    const P = A ? tf(P0, 17, 23, 1, -1.8, -0.4, -0.1) : H ? tf(P0, 17, 23, 1, 1.0, 0, 0.08) : W ? tf(P0, 17, 23, 1, 0.4, 0.6, 0.02) : P0;
    const tx = 21.8, ty = W ? 4.0 : 5.8 + b;
    fluff(P, 18.2, 15.4 + b, 24.2, 13.2, tx, ty, 2.7, 'a', 'w', 0.74, 22);
    if (spirit) P.flame(tx - 0.2, ty + 0.6, 1.8, 3.2 + (f ? 0.4 : 0), 'w', 'e', f);
    // 遠側的腳（黑襪子）
    leg(P, [16.4, 16.6], [17.8, 19.6], [17.0, 22.6], 1.2, 0.85, 'b', 0.9);
    leg(P, [9.2, 17.0], [A ? 6.4 : 8.6, A ? 19.6 : 20.0], [A ? 5.0 : 8.2, A ? 21.8 : 22.6], 1.1, 0.85, 'b', 0.9);
    // 身體：細長
    P.e(13.2, 15.6 + b, 5.2, 2.5, 'a').e(9.0, 15.8 + b, 2.6, 2.7, 'a').e(16.8, 15.8 + b, 2.4, 2.5, 'a');
    P.e(7.8, 16.8 + b, 1.6, 2.2, 'w');
    // 近側的腳
    P.e(17.0, 16.4 + b, 2.0, 2.2, 'a');
    leg(P, [17.6, 17.6], [19.0, 20.0], [18.2, 22.6], 1.3, 0.95, 'a', 1.0, 'b');
    P.l(19.0, 20.4, 18.2, 22.4, 'b', 0.95);
    leg(P, [9.8, 17.4], [A ? 7.8 : 9.8, A ? 20.0 : 20.2], [A ? 6.2 : 9.2, A ? 21.6 : 22.6], 1.3, 0.95, 'a', 1.0, 'b');
    P.l(A ? 7.6 : 9.8, A ? 20.4 : 20.6, A ? 6.2 : 9.2, A ? 21.6 : 22.4, 'b', 0.95);
    // 頭
    P.e(7.4, 13.8 + b, 2.0, 2.4, 'a');
    canineHead(P, 6.2, 13.6 + b + (W ? 0.5 : 0), 1.12, W ? 0.2 : A ? -0.1 : H ? -0.35 : 0.06, A ? 1 : W ? 0.4 : H ? 0.1 : 0.12,
      { fur: 'a', lite: 'w', dark: 'b', inner: 'w', eye: 'e', mouth: 'm', fang: 'w', nose: 'o', ruff: 'w', sn: 3.9, sw: 0.85, ear: 1.15, shut: H, mark: spirit ? 'e' : null });
  });

  // ====================================================================
  //  狸（化形狸）：用後腳站起來的狸貓，圓肚子、眼周一圈黑、頭頂一片葉子；出手時拍肚皮
  // ====================================================================
  MON_DRAW.tanuki = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 23, 1, -1.2, 0, -0.1) : H ? tf(P0, 12, 23, 1, 0.8, 0, 0.1) : P0;
    // 尾巴：粗粗一條，上面幾道深色的環
    const T = [16.0, 19.4, 22.8, 19.0, 21.8, W ? 10.6 : 12.2 + b];
    fluff(P, ...T, 2.5, 'a', 'b', 0.82, 18);
    for (const t of [0.42, 0.6]) { const p = onQ(...T, t); P.l(p.x - p.nx * 2.0, p.y - p.ny * 2.0, p.x + p.nx * 2.0, p.y + p.ny * 2.0, 'b', 0.6); }
    // 腳
    P.e(9.6, 21.0, 1.7, 1.9, 'b').e(14.4, 21.0, 1.7, 1.9, 'b');
    P.e(9.0, 22.6, 2.0, 0.8, 'b').e(14.0, 22.6, 2.0, 0.8, 'b');
    // 圓圓的身體、白肚皮
    P.e(12.2, 16.4 + b, 5.0, 5.0, 'a').e(11.4, 17.4 + b, 3.3, 3.5, 'w');
    // 手：平時抱著肚子，出手時舉起來拍
    if (A) { P.l(8.6, 14.0 + b, 6.2, 11.4, 'b', 1.4).e(6.0, 11.0, 1.1, 1.0, 'b'); P.l(15.6, 14.0 + b, 16.8, 11.2, 'b', 1.4).e(16.8, 10.8, 1.1, 1.0, 'b'); for (const [x, y] of [[6.6, 15.6], [16.4, 15.8]]) P.l(x, y, x + (x < 10 ? -1.2 : 1.2), y + 0.4, 'w', 0.3, true); }
    else { P.l(8.4, 14.2 + b, 9.4, 17.4 + b, 'b', 1.4).e(9.8, 17.8 + b, 1.0, 0.9, 'b'); P.l(15.8, 14.2 + b, 14.6, 17.4 + b, 'b', 1.4).e(14.2, 17.8 + b, 1.0, 0.9, 'b'); }
    // 頭：圓臉、黑眼罩、白嘴筒
    const hy = 9.8 + b + (W ? -0.4 : 0);
    P.e(8.6, hy - 2.8, 1.3, 1.2, 'b').e(13.6, hy - 2.9, 1.3, 1.2, 'b');
    P.e(11.0, hy, 3.9, 3.4, 'a');
    P.t(7.2, hy + 0.4, 6.0, hy + 2.0, 8.2, hy + 2.2, 'w').t(14.8, hy + 0.4, 16.0, hy + 2.0, 13.8, hy + 2.2, 'w');
    P.e(9.4, hy + 0.1, 1.6, 1.1, 'b').e(12.6, hy + 0.1, 1.5, 1.0, 'b');
    if (H) P.l(8.8, hy, 10.0, hy + 0.2, 'o', 0.35, true).l(12.0, hy, 13.2, hy + 0.2, 'o', 0.35, true);
    else P.d(9.0, hy - 0.4, 'e', 0.8, 0.8).d(12.2, hy - 0.4, 'e', 0.8, 0.8);
    P.e(10.8, hy + 1.6, 1.7, 1.1, 'w').d(10.4, hy + 1.0, 'o', 0.9, 0.6);
    if (A || W) P.e(10.8, hy + 2.3, 0.6, 0.35, 'm', true);
    // 頭頂的葉子：化形用
    const lf = f ? 0.3 : 0;
    P.t(10.2, hy - 3.2, 13.4, hy - 4.6 - lf, 12.6, hy - 2.8, 'g').t(10.2, hy - 3.2, 11.0, hy - 5.4 - lf, 13.4, hy - 4.6 - lf, 'g');
    P.l(10.4, hy - 3.3, 12.8, hy - 4.6 - lf, 'G', 0.25, true);
    // 蓄力：身邊冒起化形的煙
    if (W) for (const [x, y, r] of [[4.6, 17.0, 1.6], [3.6, 13.6, 1.2], [19.6, 15.0, 1.5], [20.2, 11.4, 1.1]]) P.e(x, y, r, r * 0.8, 'w', true);
  });

  // ====================================================================
  //  兔（玉兔精）：坐著的白兔，長耳朵，抱著一支杵，面前一個玉臼；出手時舉杵往下搗
  // ====================================================================
  MON_DRAW.rabbit = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = H ? tf(P0, 14, 23, 1, 0.8, 0, 0.08) : P0;
    // 耳朵（遠的那隻往後倒）
    P.e(15.0, 6.6 + b, 1.2, 4.0, 'b');
    // 身體、後腿、短尾巴
    P.e(19.6, 18.8 + b, 1.5, 1.5, 'w');
    P.e(14.2, 17.0 + b, 5.0, 5.0, 'a').e(16.6, 19.2, 3.2, 3.4, 'a');
    P.e(16.8, 22.4, 3.0, 0.9, 'b').e(12.0, 22.4, 2.2, 0.8, 'b');
    P.e(12.2, 18.0 + b, 2.6, 3.0, 'A');
    // 頭
    const hy = (W ? 10.4 : 11.2) + b;
    P.e(11.4, hy, 3.4, 3.0, 'a').e(9.8, hy + 1.2, 1.9, 1.5, 'a');
    if (H) P.l(9.0, hy - 0.6, 10.4, hy - 0.4, 'o', 0.35, true);
    else P.e(9.8, hy - 0.4, 0.75, 0.85, 'e', true).d(9.6, hy - 0.8, 'w', 0.4, 0.4);
    P.d(8.0, hy + 0.9, 'p', 0.7, 0.5);
    P.l(8.2, hy + 1.4, 6.6, hy + 1.0, 'b', 0.15, true).l(8.2, hy + 1.6, 6.6, hy + 2.0, 'b', 0.15, true);
    // 近側的耳朵：直直豎起
    P.e(12.8, 5.4 + b + (W ? -0.6 : 0), 1.3, 4.3, 'a').e(12.8, 5.6 + b + (W ? -0.6 : 0), 0.6, 3.4, 'p');
    // 玉臼
    P.e(5.4, 18.4, 3.2, 0.9, 'g').r(2.6, 18.4, 5.6, 3.4, 'g').e(5.4, 21.8, 2.6, 0.8, 'g');
    P.e(5.4, 18.4, 2.4, 0.5, 'G');
    for (const x of [3.6, 7.2]) P.l(x, 19.4, x, 21.2, 'G', 0.25, true);
    // 杵和抱著杵的前腳
    const top = A ? [9.4, 7.6] : W ? [8.6, 9.0] : [8.8, 12.0 + b], bot = A ? [5.6, 18.2] : W ? [7.4, 15.0] : [6.0, 18.0];
    P.l(top[0], top[1], bot[0], bot[1], 'k', 0.8).e(bot[0], bot[1], 0.7, 0.55, 'k');
    const pw = [top[0] + (bot[0] - top[0]) * 0.35, top[1] + (bot[1] - top[1]) * 0.35];
    P.e(pw[0] + 0.6, pw[1], 1.0, 0.8, 'a').e(pw[0] + 0.9, pw[1] + 1.6, 0.9, 0.7, 'a');
    if (A) for (const [x, y] of [[3.0, 16.8], [7.8, 16.6], [5.4, 15.8]]) P.d(x, y, 'w', 0.5, 0.5);
    if (W) for (const [x, y] of [[4.0, 9.0], [18.6, 7.4], [20.2, 12.6]]) P.d(x, y, 'w', 0.6, 0.6).d(x - 0.6, y + 0.2, 'A', 0.4, 0.3).d(x + 0.6, y + 0.2, 'A', 0.4, 0.3);
  });

  // ====================================================================
  //  馬（赤色戰馬魂）：披著甲的戰馬亡魂，鬃毛和尾巴是金色的魂火；平時抬起一隻前蹄，出手時人立起來
  // ====================================================================
  MON_DRAW.horse = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 19, 22.6, 1, 0, 0, -0.32) : H ? tf(P0, 19, 22.6, 1, 0.8, 0, 0.06) : W ? tf(P0, 19, 22.6, 1, 0.6, 0.4, 0.04) : P0;
    // 尾巴：一束往後飄的魂火
    for (let i = 0; i < 4; i++) { const y = 10.6 + i * 1.6 + b, l = 4.6 - i * 0.6, s = f ? 0.6 : 0; P.t(19.8, y - 0.6, 19.8, y + 0.8, 19.8 + l, y + 1.4 - i * 0.2 - s, i % 2 ? 'q' : 'e'); }
    // 遠側的腿
    leg(P, [17.6, 13.4], [18.8, 17.4], [18.2, 21.8], 1.4, 1.0, 'b', 1.0, 'o');
    leg(P, [8.8, 14.0], [8.2, 18.0], [8.6, 21.8], 1.3, 1.0, 'b', 1.0, 'o');
    // 身體
    P.e(13.2, 11.6 + b, 6.4, 3.4, 'a').e(7.8, 11.8 + b, 3.0, 3.6, 'a').e(18.0, 11.4 + b, 3.2, 3.4, 'a');
    // 鞍布：破舊的紅布，下緣一排金穗
    quad(P, [10.6, 8.6 + b], [16.2, 8.4 + b], [16.8, 14.0 + b], [10.2, 14.4 + b], 'r');
    for (let x = 10.6; x < 16.6; x += 1.2) P.d(x, 14.2 + b + ((x * 3) % 2 ? 0.3 : 0), 'k', 0.5, 0.8);
    P.l(10.6, 9.2 + b, 16.2, 9.0 + b, 'k', 0.4, true);
    // 胸甲
    P.e(6.4, 12.2 + b, 2.2, 2.6, 'k'); P.l(5.0, 11.0 + b, 6.0, 14.4 + b, 'j', 0.3, true);
    // 近側的腿；前腳平時抬起、出手時兩隻都揚起來
    leg(P, [18.4, 13.8], [19.8, 17.6], [19.2, 21.8], 1.6, 1.1, 'a', 1.1, 'o');
    if (A) { leg(P, [8.0, 14.0], [4.6, 13.4], [4.2, 16.4], 1.5, 1.1, 'a', 1.0, 'o'); }
    else if (W) leg(P, [8.4, 14.2], [8.6, 18.0], [8.0, 21.8], 1.5, 1.1, 'a', 1.1, 'o');
    else leg(P, [8.2, 14.2], [6.0, 16.6], [6.6, 19.4 + b], 1.5, 1.1, 'a', 1.0, 'o');
    // 脖子和魂火鬃毛
    const nk = [7.6, 10.4 + b, 6.0, 6.6, 4.6, 4.6 + b];
    tube(P, ...nk, 2.6, 1.6, 'a', 14);
    for (let i = 0; i < 6; i++) { const p = onQ(...nk, 0.1 + i * 0.16), l = 2.6 - Math.abs(i - 2) * 0.3 + (f && i % 2 ? 0.5 : 0); P.t(p.x - p.nx * 1.2 - p.tx * 0.7, p.y - p.ny * 1.2 - p.ty * 0.7, p.x - p.nx * 1.2 + p.tx * 0.7, p.y - p.ny * 1.2 + p.ty * 0.7, p.x - p.nx * (1.6 + l) + 1.2, p.y - p.ny * (1.6 + l) - 0.4, i % 2 ? 'q' : 'e'); }
    // 頭：長臉、面甲上一支尖角
    const hx = 3.8, hy = 4.4 + b;
    P.e(hx, hy, 1.9, 1.6, 'a');
    quad(P, [hx - 1.0, hy - 1.0], [hx + 0.8, hy + 0.6], [hx - 1.6, hy + 4.0], [hx - 3.4, hy + 2.6], 'a');
    P.e(hx - 2.6, hy + 3.4, 1.3, 1.0, 'a');
    P.d(hx - 3.4, hy + 3.0, 'o', 0.6, 0.5);
    if (A || W) P.l(hx - 3.4, hy + 3.9, hx - 1.8, hy + 4.4, 'm', 0.5, true);
    quad(P, [hx - 0.4, hy - 1.4], [hx + 0.9, hy - 0.4], [hx - 1.2, hy + 2.6], [hx - 2.2, hy + 1.8], 'k');
    P.t(hx - 0.4, hy - 1.2, hx + 0.6, hy - 0.6, hx + 0.4, hy - 3.4, 'k');
    P.t(hx + 0.6, hy - 1.0, hx + 1.6, hy - 0.8, hx + 1.4, hy - 2.6, 'a');
    if (H) P.l(hx - 0.8, hy + 0.2, hx + 0.2, hy + 0.3, 'o', 0.35, true);
    else P.d(hx - 0.6, hy - 0.1, 'e', 0.8, 0.7);
  });

  // ====================================================================
  //  第二批：會飛的（鳥、鶴、鴉、蝠、蛾）。戰場上本來就會上下飄，所以都畫成飛著的樣子
  // ====================================================================
  // 一扇羽翼：肩 S，翼骨朝 ang 度伸出 len 長；羽毛往後長，靠腕的主羽較長、較順著翼骨
  function wing58(P, S, ang, len, L, L2, tipL, cov, o = {}) {
    const a = ang * D2R, ux = Math.cos(a), uy = Math.sin(a), n = o.n || 5, fl = o.fl || len * 0.8, w = o.w || 1.0;
    for (let i = n - 1; i >= 0; i--) {
      const k = i / (n - 1), t = 0.22 + 0.78 * k, bx = S[0] + ux * len * t, by = S[1] + uy * len * t;
      const fa = a + ((o.back != null ? o.back : 100) - (o.fan != null ? o.fan : 72) * k) * D2R, dx = Math.cos(fa), dy = Math.sin(fa), px = -dy * w, py = dx * w;
      const ln = fl * (0.6 + 0.5 * k), mx = bx + dx * ln * 0.62, my = by + dy * ln * 0.62, tx = bx + dx * ln, ty = by + dy * ln, Li = i % 2 ? L2 : L;
      P.t(bx - px, by - py, bx + px, by + py, mx + px * 0.9, my + py * 0.9, Li).t(bx - px, by - py, mx + px * 0.9, my + py * 0.9, mx - px * 0.9, my - py * 0.9, Li).t(mx - px * 0.9, my - py * 0.9, mx + px * 0.9, my + py * 0.9, tx, ty, Li);
      if (tipL) P.t(bx + dx * ln * 0.74 - px * 0.6, by + dy * ln * 0.74 - py * 0.6, bx + dx * ln * 0.74 + px * 0.6, by + dy * ln * 0.74 + py * 0.6, tx, ty, tipL);
      if (o.slat) P.l(bx, by, bx + dx * ln * 0.9, by + dy * ln * 0.9, o.slat, 0.25, true);
    }
    const wx = S[0] + ux * len, wy = S[1] + uy * len;
    tube(P, S[0], S[1], (S[0] + wx) / 2, (S[1] + wy) / 2, wx, wy, o.r0 || 1.5, o.r1 || 0.75, cov, 12);
    if (o.cov2) for (let i = 1; i < 4; i++) { const t = i / 4, bx = S[0] + ux * len * t, by = S[1] + uy * len * t, ba = a + 100 * D2R; P.e(bx + Math.cos(ba) * 1.2, by + Math.sin(ba) * 1.2, 1.1, 0.9, o.cov2); }
    return [wx, wy];
  }
  const flyPose = (P0, W, A, H, ax = 12, ay = 13) => (A ? tf(P0, ax, ay, 1, -2.0, 1.2, -0.3) : H ? tf(P0, ax, ay, 1, 1.2, -0.4, 0.16) : W ? tf(P0, ax, ay, 1, 0.4, -0.8, 0.08) : P0);
  const wingAng = (W, A, H, f) => (W ? -100 : A ? 6 : H ? -30 : f ? -14 : -78);

  // —— 幽瞳梟：正面，大圓頭、耳羽、一對發亮的大眼，兩邊翅膀張開 ——
  function owl58(P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 13, 1, -2.0, 1.0, -0.22) : H ? tf(P0, 12, 13, 1, 1.0, -0.4, 0.14) : P0;
    const up = W ? -112 : A ? -170 : H ? -150 : f ? -176 : -134;
    // 兩邊的翅膀（左翼往左上張，羽毛朝下）
    wing58(P, [14.8, 12.0 + b], -180 - up, 7.2, 'a', 'b', 'w', 'a', { n: 5, fl: 6.0, w: 1.15, back: 100, fan: 70, cov2: 'A' });
    wing58(P, [9.2, 12.0 + b], up, 7.2, 'a', 'b', 'w', 'a', { n: 5, fl: 6.0, w: 1.15, back: -100, fan: -70, cov2: 'A' });
    // 身體與胸前的橫紋
    P.e(12.0, 14.6 + b, 4.0, 4.4, 'a');
    P.e(12.0, 15.4 + b, 2.7, 3.2, 'w');
    for (let i = 0; i < 3; i++) for (const x of [10.8, 12.0, 13.2]) P.t(x - 0.5, 13.8 + i * 1.3 + b, x + 0.5, 13.8 + i * 1.3 + b, x, 14.5 + i * 1.3 + b, 'b');
    // 腳爪
    const ty = A ? 18.6 : 19.2;
    for (const x of [10.8, 13.2]) { P.l(x, 18.0 + b, x - (A ? 1.0 : 0), ty, 'y', 0.7); P.t(x - 1.0, ty, x - 0.2, ty, x - 0.9, ty + 1.2, 'o').t(x - 0.2, ty, x + 0.6, ty, x + 0.3, ty + 1.2, 'o'); }
    // 大圓頭、耳羽
    const hy = 8.6 + b;
    P.t(8.6, hy - 2.0, 10.0, hy - 3.0, 8.0, hy - 5.8, 'a').t(14.0, hy - 3.0, 15.4, hy - 2.0, 16.0, hy - 5.8, 'a');
    P.e(12.0, hy, 4.6, 3.8, 'a');
    P.e(10.1, hy + 0.3, 2.3, 2.2, 'w').e(13.9, hy + 0.3, 2.3, 2.2, 'w');
    P.l(9.0, hy - 2.0, 11.6, hy - 0.4, 'b', 0.5).l(15.0, hy - 2.0, 12.4, hy - 0.4, 'b', 0.5);
    // 眼睛：金色的瞳，蓄力、出手時睜得更大
    for (const ex of [10.2, 13.8]) {
      const r = W || A ? 1.65 : 1.45;
      P.e(ex, hy + 0.2, r, r, 'y');
      if (H) P.l(ex - 1.1, hy + 0.2, ex + 1.1, hy + 0.2, 'e', 0.4, true);
      else { P.e(ex, hy + 0.2, r * 0.5, r * 0.62, 'e', true); P.d(ex - 0.7, hy - 0.5, 'c', 0.5, 0.5); }
    }
    P.t(11.4, hy + 1.2, 12.6, hy + 1.2, 12.0, hy + 2.8, 'y');
    if (W || A) for (const [x, y] of [[4.2, 3.0], [19.8, 3.0], [12.0, 1.2]]) P.d(x, y, 'y', 0.5, 0.5);
  }
  // —— 鳥（幽瞳梟、雷翼鵬）——
  MON_DRAW.bird = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const nm = (d && d.name) || '', owl = /梟/.test(nm), roc = /鵬/.test(nm) || (d && d.c3);
    if (owl) return owl58(P0, f, pose);
    const P = flyPose(P0, W, A, H);
    const wa = wingAng(W, A, H, f);
    const FL = roc ? ['a', 'b', 'w'] : ['a', 'b', 'w'];
    // 遠側的翅膀
    wing58(P, [14.2, 11.2 + b], wa + 12, owl ? 6.6 : 7.6, 'b', 'b', null, 'b', { n: 5, fl: owl ? 5.6 : 6.4, w: owl ? 1.2 : 1.0 });
    // 尾羽
    for (const [x1, y1, L] of [[22.6, 11.4, 'b'], [23.0, 14.6, 'a'], [22.0, 17.6, 'b']]) P.t(16.4, 12.6 + b, 16.6, 15.2 + b, x1, y1 + b * 0.5, L);
    if (roc) for (const [x1, y1] of [[22.0, 12.2], [22.4, 16.2]]) P.l(18.4, 13.8 + b, x1, y1, 'c', 0.3, true);
    // 腳爪：出手時往前抓
    const tx = A ? 9.6 : 12.0, ty = A ? 18.8 : 18.4;
    P.l(12.6, 15.6 + b, tx, ty, 'y', 0.8).l(14.0, 15.6 + b, tx + 1.6, ty - 0.2, 'y', 0.7);
    for (const [x, y] of [[tx, ty], [tx + 1.6, ty - 0.2]]) { P.t(x - 0.7, y, x - 0.1, y, x - 1.2, y + 1.2, 'o'); P.t(x, y, x + 0.6, y, x + 0.2, y + 1.3, 'o'); }
    // 身體
    P.e(13.0, 13.4 + b, 4.8, 3.4, 'a');
    P.e(11.6, 14.8 + b, 3.4, 2.0, 'w');
    for (let i = 0; i < 4; i++) P.l(9.8 + i * 1.2, 14.0 + b + (i % 2) * 0.6, 10.4 + i * 1.2, 15.4 + b + (i % 2) * 0.6, 'b', 0.25, true);
    // 頭
    const hx = owl ? 8.6 : 8.0, hy = (owl ? 10.6 : 10.8) + b;
    if (owl) {
      P.t(hx - 2.0, hy - 1.6, hx - 1.0, hy - 2.2, hx - 2.4, hy - 4.2, 'a').t(hx + 0.8, hy - 2.0, hx + 1.8, hy - 1.4, hx + 1.6, hy - 4.0, 'a');
      P.e(hx, hy, 3.2, 2.9, 'a');
      P.e(hx - 0.5, hy + 0.3, 2.6, 2.2, 'w');
      for (const ex of [hx - 1.6, hx + 0.6]) { P.e(ex, hy, 1.15, 1.15, 'c'); if (H) P.l(ex - 0.8, hy, ex + 0.8, hy, 'e', 0.35, true); else P.e(ex, hy, W || A ? 0.75 : 0.55, W || A ? 0.75 : 0.55, 'e', true); }
      P.t(hx - 0.9, hy + 0.9, hx - 0.1, hy + 0.9, hx - 0.6, hy + 2.2, 'y');
      P.l(hx - 2.8, hy - 1.4, hx - 0.6, hy - 0.8, 'b', 0.3, true).l(hx + 2.2, hy - 1.2, hx + 0.2, hy - 0.8, 'b', 0.3, true);
    } else {
      P.e(hx, hy, 2.6, 2.3, 'a');
      // 頭頂往後掃的冠羽（雷翼鵬是一排金色的電光）
      for (let i = 0; i < 3; i++) P.t(hx + 0.4 + i * 0.6, hy - 1.8 + i * 0.4, hx + 1.4 + i * 0.6, hy - 1.4 + i * 0.4, hx + 3.8 + i * 0.8, hy - 3.4 + i * 1.0 - (f ? 0.4 : 0), roc ? 'c' : 'b');
      P.t(hx - 1.6, hy - 0.8, hx - 1.4, hy + 1.2, hx - 4.6, hy + 0.6, 'y');
      P.t(hx - 4.6, hy + 0.6, hx - 3.6, hy + 0.9, hx - 4.2, hy + 2.0, 'y');
      P.l(hx - 4.0, hy + 0.7, hx - 1.6, hy + 0.5, 'o', 0.22, true);
      P.l(hx - 2.0, hy - 1.3, hx + 0.6, hy - 1.2, 'b', 0.55);
      if (H) P.l(hx - 1.2, hy - 0.4, hx + 0.2, hy - 0.4, 'o', 0.35, true); else P.d(hx - 0.8, hy - 0.9, 'e', 0.9, 0.8);
    }
    // 近側的翅膀
    const tip = wing58(P, [12.6, 11.6 + b], wa, owl ? 7.0 : 8.4, FL[0], FL[1], FL[2] === 'w' && !roc ? null : FL[2], 'a', { n: 5, fl: owl ? 6.0 : 7.0, w: owl ? 1.25 : 1.05, cov2: 'A' });
    if (roc && (W || A)) for (const [x0, y0, x1, y1] of [[tip[0], tip[1], tip[0] - 2.0, tip[1] - 2.8], [tip[0] - 2.0, tip[1] - 2.8, tip[0] - 0.6, tip[1] - 4.4], [tip[0] - 0.6, tip[1] - 4.4, tip[0] - 2.6, tip[1] - 6.6]]) P.l(x0, y0, x1, y1, 'c', 0.45, true);
    if (owl && (W || A)) for (const [x, y] of [[3.6, 6.0], [2.4, 10.6], [4.6, 15.4]]) P.d(x, y, 'c', 0.5, 0.5);
  });

  // —— 機關木鳶（金翎機鳶借這個身形）：翅膀和尾巴是一片一片的竹片釘在木骨上，肩膀一顆銅齒輪裝著發亮的靈核，鏡片眼睛、往下勾的銅嘴 ——
  MON_DRAW.mechbird = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, u = 1 / P0.k, m0 = Math.round((P0.S - P0.k * 24) / 2), rd = (v) => (Math.round(v * P0.k) + 0.01) * u;
    const P = flyPose(P0, W, A, H);
    // 疊在別的零件上的地方才描一圈深色，其他地方最後會自己描邊
    const edge = (fn) => { const own = P0.put; P0.put = function (x, y, L, ns) { if (P0.at(x + m0, y + m0)) own.call(this, x, y, L, ns); }; try { fn(); } finally { P0.put = own; } };
    // 一片竹片：從 (x,y) 往 a 度伸出去，r0 到 r1，寬 w
    const slat = (x, y, a, r0, r1, w, L) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R), at = (v, h) => [x + c * v - s * h, y + s * v + c * h]; edge(() => quad(P, at(r0, -w - 0.6), at(r0, w + 0.6), at(r1, w + 0.6), at(r1, -w - 0.6), 'o', true)); quad(P, at(r0, -w), at(r0, w), at(r1 - 1.0, w), at(r1, -w), L); };
    // 一隻翅膀：木骨從肩膀 (x,y) 往 wa 度伸到手腕，竹片一片一片釘在骨上往後張，越靠翅尖越長、越順著骨的方向
    const wing = (x, y, wa, len, n, w, Ls, near) => {
      const c = Math.cos(wa * D2R), s = Math.sin(wa * D2R);
      for (let i = 0; i < n; i++) { const t = i / (n - 1); slat(x + c * len * t, y + s * len * t, wa + 84 - 70 * t, 0, 7.0 + 2.0 * t, w, Ls[i % Ls.length]); }
      P.l(x, y, x + c * (len + 1.0), y + s * (len + 1.0), 'k', 1.3); if (near) P.e(x + c * len, y + s * len, 1.1, 1.1, 'y');
    };
    const wa = W ? -98 : A ? -24 : H ? -80 : f ? -62 : -86;
    // 遠側的翅膀、尾巴
    wing(11.0, 11.8 + b, wa - (A ? 10 : 28), 5.6, 4, 1.5, ['b']);
    for (const [a, L] of [[30, 'a'], [12, 'c'], [-6, 'a']]) slat(16.0, 14.0 + b, a + (f ? 3 : 0), 0.8, 9.0, 1.25, L);
    P.r(17.4, 12.8 + b, 0.9, 3.6, 'y');
    // 爪子：飛的時候收著，出手時往前抓
    const fx = A ? 8.6 : 11.4, fy = A ? 18.4 : 18.6;
    for (const s of [2.6, 0]) { P.l(12.4 + s * 0.6, 16.2 + b, fx + s, fy, 'k', 0.9); P.l(fx + s, fy, fx + s - 1.5, fy + 1.2, 'y', 0.8).l(fx + s, fy, fx + s + 0.3, fy + 1.4, 'y', 0.8); }
    // 身體：木殼、肚子的竹片
    P.e(12.8, 14.0 + b, 5.0, 3.1, 'a'); P.e(11.8, 15.4 + b, 3.7, 1.8, 'c');
    for (const x of [10.2, 12.4, 14.6]) P.l(x, 14.6 + b, x + 0.3, 16.8 + b, 'b', 0.5, true);
    // 脖子的軸、圓木頭、往下勾的銅嘴
    P.l(8.6, 12.6 + b, 10.4, 13.2 + b, 'k', 2.0);
    const hx = 7.2, hy = 10.8 + b, op = A ? 1.4 : W ? 0.8 : 0;
    P.l(hx + 1.0, hy - 2.0, hx + 4.0, hy - 3.6 + (f ? 0.4 : 0), '1', 0.9); P.l(hx + 1.8, hy - 1.0, hx + 4.6, hy - 1.8 + (f ? 0.4 : 0), '2', 0.9);   // 冠羽
    P.e(hx, hy, 3.1, 2.8, 'a');
    P.t(hx - 2.2, hy + 1.2 + op * 0.3, hx - 1.0, hy + 2.3 + op * 0.3, hx - 4.6, hy + 1.8 + op * 1.1, 'q');
    P.t(hx - 1.8, hy - 1.6, hx - 2.0, hy + 1.4, hx - 5.8, hy + 0.6, 'y'); P.t(hx - 5.8, hy - 0.4, hx - 3.8, hy + 0.8, hx - 5.6, hy + 2.7, 'y');
    { const ex = rd(hx - 1.6), ey = rd(hy - 1.3); P.d(ex - u, ey - u, 'q', u * 5, u * 5); P.d(ex, ey, 'e', u * 3, u * 3); if (H) { P.d(ex, ey, 'a', u * 3, u); P.d(ex, ey + u * 2, 'a', u * 3, u); } else { P.d(ex + u * 0.02, ey, 'o', u, u * 3); P.d(ex + u * 2, ey + u, 'w', u, u); P.d(ex - u, ey - u, 'k', u * 2, u); P.d(ex + u, ey - u * 2, 'k', u * 4, u); } }   // 鏡片眼睛，上面一道斜斜的木眉
    // 近側的翅膀、肩膀的齒輪
    wing(12.8, 12.2 + b, wa, 7.0, 5, 1.5, ['a', 'c'], true);
    gear(P, 12.8, 12.6 + b, 2.0, f ? 0.39 : 0, 'y', 'e');
    // 出手：射出去的木羽
    if (A) for (const [x, y] of [[-3.4, 4.4], [-3.2, 19.6]]) { const X = rd(x), Y = rd(y); P0.d(X, Y, 'y', u, u); P0.d(X + u, Y - u, 's', u * 5, u); P0.d(X + u, Y, 'b', u * 6, u); P0.d(X + u, Y + u, 'c', u * 5, u); }
  });

  // —— 鶴（流霞仙鶴）：伸長脖子飛，長腿往後拖，墨色的飛羽，霞光拖在身後 ——
  MON_DRAW.crane = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = flyPose(P0, W, A, H, 13, 12);
    const wa = wingAng(W, A, H, f);
    wing58(P, [15.0, 11.0 + b], wa + 14, 7.8, 'b', 'w', 'n', 'b', { n: 6, fl: 6.6, w: 0.95 });
    // 長腿往後拖到尾巴外面
    P.l(16.4, 13.0 + b, 24.6, 14.6, 'n', 0.5).l(16.0, 13.6 + b, 24.2, 15.8, 'n', 0.5);
    P.t(24.4, 14.2, 24.6, 15.0, 26.0, 14.4, 'n').t(24.0, 15.4, 24.2, 16.2, 25.6, 16.0, 'n');
    // 身體與墨色的尾羽
    for (const [x1, y1] of [[21.2, 11.2], [21.8, 13.4]]) P.t(17.4, 11.0 + b, 17.6, 13.2 + b, x1, y1 + b * 0.5, 'n');
    P.e(14.4, 12.2 + b, 4.6, 2.4, 'a');
    P.e(13.2, 13.2 + b, 3.2, 1.3, 'w');
    // 細長的脖子：前半段墨黑，出手時往前一啄
    const hx = A ? 1.6 : W ? 3.6 : 3.0, hy = (A ? 12.2 : W ? 6.4 : 8.0) + b;
    const NK = [10.8, 11.6 + b, A ? 6.0 : 6.8, A ? 12.4 : 10.4 + b, hx + 0.8, hy + 0.3];
    tube(P, ...NK, 0.95, 0.62, 'a', 18);
    for (let i = 4; i <= 9; i++) { const p = onQ(...NK, i / 10); P.e(p.x, p.y, 0.62, 0.6, 'n'); }
    P.e(hx, hy, 1.05, 0.95, 'a');
    P.e(hx + 0.1, hy - 0.75, 0.75, 0.42, 'c');
    P.t(hx - 0.7, hy - 0.25, hx - 0.7, hy + 0.4, hx - 4.4, hy + 0.5, 'y');
    if (H) P.l(hx - 0.5, hy - 0.1, hx + 0.2, hy - 0.1, 'o', 0.3, true); else P.d(hx - 0.35, hy - 0.35, 'e', 0.5, 0.5);
    // 近側的翅膀：白羽，後緣一排墨色的飛羽
    wing58(P, [13.4, 11.2 + b], wa, 8.8, 'w', 'a', 'n', 'a', { n: 6, fl: 7.6, w: 1.0, cov2: 'W' });
    // 霞光
    for (const [x, y] of (f ? [[20.4, 8.6], [23.0, 11.6], [19.6, 18.4]] : [[21.0, 7.8], [23.4, 10.4], [20.4, 19.2]])) P.d(x, y, 'q', 0.6, 0.6);
  });

  // —— 寒鴉（斷劍寒鴉）：飛羽是一片片斷劍的劍刃，爪裡抓著半截斷劍 ——
  MON_DRAW.crow = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = flyPose(P0, W, A, H);
    const wa = wingAng(W, A, H, f);
    wing58(P, [14.2, 11.4 + b], wa + 12, 7.4, 'b', 'b', 'c', 'b', { n: 5, fl: 6.4, w: 0.85 });
    // 尾羽：長而尖
    for (const [x1, y1, L] of [[22.8, 12.6, 'b'], [23.4, 15.4, 'a'], [22.0, 17.8, 'b']]) P.t(16.4, 12.8 + b, 16.6, 15.0 + b, x1, y1 + b * 0.5, L);
    // 爪裡的斷劍：出手時甩出去
    const sx = A ? 6.0 : 10.8, sy = A ? 18.6 : 19.2, sa = A ? -0.5 : -0.12;
    const sd = [Math.cos(sa), Math.sin(sa)];
    quad(P, [sx - sd[1] * 0.6, sy + sd[0] * 0.6], [sx + sd[1] * 0.6, sy - sd[0] * 0.6], [sx + sd[0] * 6.4 + sd[1] * 0.5, sy + sd[1] * 6.4 - sd[0] * 0.5], [sx + sd[0] * 5.6 - sd[1] * 0.6, sy + sd[1] * 5.6 + sd[0] * 0.6], 'y');
    P.l(sx + sd[0] * 0.4, sy + sd[1] * 0.4, sx + sd[0] * 5.6, sy + sd[1] * 5.6, 'w', 0.25, true);
    P.l(sx - sd[1] * 1.4, sy + sd[0] * 1.4, sx + sd[1] * 1.4, sy - sd[0] * 1.4, 'h', 0.7).l(sx - sd[0] * 2.0, sy - sd[1] * 2.0, sx, sy, 'h', 0.6);
    if (!A) { P.l(12.4, 15.6 + b, 12.6, 18.6, 'c', 0.6).l(14.0, 15.6 + b, 14.4, 18.4, 'c', 0.6); for (const x of [12.6, 14.4]) P.t(x - 0.8, 18.4, x + 0.8, 18.4, x, 19.6, 'o'); }
    else P.l(12.4, 15.6 + b, 11.0, 17.6, 'c', 0.6);
    // 身體
    P.e(12.8, 13.4 + b, 4.8, 3.2, 'a');
    P.e(11.0, 14.4 + b, 2.8, 2.0, 'a');
    // 頭與粗嘴
    const hx = 7.6, hy = 10.8 + b;
    P.e(hx, hy, 2.6, 2.3, 'a');
    for (let i = 0; i < 3; i++) P.t(hx + 0.6 + i * 0.6, hy - 1.8 + i * 0.3, hx + 1.4 + i * 0.6, hy - 1.6 + i * 0.4, hx + 2.6 + i * 0.8, hy - 3.0 + i * 0.6, 'a');
    P.t(hx - 1.6, hy - 1.0, hx - 1.4, hy + 1.2, hx - 5.2, hy + 0.4, 'c');
    P.t(hx - 5.2, hy + 0.4, hx - 4.2, hy + 0.6, hx - 4.8, hy + 1.6, 'c');
    P.l(hx - 4.8, hy + 0.5, hx - 1.6, hy + 0.3, 'o', 0.22, true);
    if (H) P.l(hx - 1.0, hy - 0.5, hx + 0.4, hy - 0.5, 'e', 0.35, true); else { P.e(hx - 0.6, hy - 0.6, 0.8, 0.7, 'e', true); }
    P.l(hx - 2.2, hy - 1.4, hx + 0.4, hy - 1.1, 'b', 0.5);
    // 近側的翅膀：飛羽是一排劍刃
    wing58(P, [12.6, 11.8 + b], wa, 8.2, 'y', 'c', 'y', 'a', { n: 5, fl: 7.0, w: 0.8, slat: 'b' });
    if (A) for (const [x, y, a] of [[3.0, 9.6, -0.2], [2.0, 13.4, 0.1], [3.6, 16.6, 0.35]]) { const dx = Math.cos(a), dy = Math.sin(a); P.t(x, y - 0.4, x, y + 0.4, x - dx * 2.6, y - dy * 2.6, 'y'); }
  });

  // —— 蝙蝠（幽翼血蝠）：張開的薄膜翅膀，大耳、紅眼、尖牙 ——
  function batWing(P, S, up, side, L, Lb) {
    // up：翅膀抬起的程度（-1 收到身前 ～ 1 高舉）；side：-1 左、1 右
    const wx = S[0] + side * (4.6 - Math.max(0, -up) * 2.6), wy = S[1] - 3.6 * up;
    const fingers = [[side * 5.4, -1.6 - up * 3.4], [side * 6.6, 1.8 - up * 1.6], [side * 4.4, 5.0 - up * 0.4]];
    const tips = fingers.map(([dx, dy]) => [wx + dx, wy + dy]);
    const root = [S[0] + side * 0.4, S[1] + 4.4];
    // 薄膜：腕和指尖之間一片片，下緣留出缺口
    let prev = [S[0], S[1]];
    for (const t of tips) { P.t(prev[0], prev[1], wx, wy, t[0], t[1], Lb); prev = t; }
    P.t(wx, wy, tips[2][0], tips[2][1], root[0], root[1], Lb);
    for (let i = 0; i < 2; i++) { const a = tips[i], c = tips[i + 1], m = [(a[0] + c[0]) / 2 - side * 0.6, (a[1] + c[1]) / 2 - 0.6]; P.t(a[0], a[1], c[0], c[1], m[0], m[1], Lb); }
    // 翼骨
    P.l(S[0], S[1], wx, wy, L, 0.75);
    for (const t of tips) P.l(wx, wy, t[0], t[1], L, 0.45);
    P.t(wx - 0.5, wy, wx + 0.5, wy, wx + side * 0.3, wy - 1.4, L);
  }
  MON_DRAW.bat = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 12, 1, -2.4, 1.6, -0.22) : H ? tf(P0, 12, 12, 1, 1.0, -0.6, 0.14) : P0;
    const up = W ? -1 : A ? 0.2 : H ? 0.4 : f ? -0.15 : 0.85;
    batWing(P, [14.2, 11.6 + b], up, 1, 'a', 'b');
    // 身體、腳
    P.e(12.4, 13.4 + b, 3.0, 3.8, 'a');
    P.l(11.6, 16.6 + b, 11.2, 18.4 + b, 'b', 0.6).l(13.2, 16.6 + b, 13.6, 18.4 + b, 'b', 0.6);
    // 頭：大耳朵
    const hx = 11.4, hy = 9.6 + b;
    P.t(hx - 2.2, hy - 1.0, hx - 0.8, hy - 1.6, hx - 2.6, hy - 5.0, 'a').t(hx + 0.6, hy - 1.6, hx + 2.0, hy - 1.0, hx + 2.2, hy - 4.8, 'a');
    P.t(hx - 1.9, hy - 1.4, hx - 1.1, hy - 1.7, hx - 2.3, hy - 3.8, 'r', true).t(hx + 0.9, hy - 1.7, hx + 1.7, hy - 1.4, hx + 1.9, hy - 3.6, 'r', true);
    P.e(hx, hy, 2.6, 2.2, 'a');
    P.e(hx - 1.4, hy + 0.9, 1.3, 0.9, 'a');
    if (A || W) { P.e(hx - 1.0, hy + 1.3, 1.0, 0.7, 'm', true); P.t(hx - 1.7, hy + 0.8, hx - 1.2, hy + 0.8, hx - 1.5, hy + 2.0, 'w', true).t(hx - 0.6, hy + 0.8, hx - 0.1, hy + 0.8, hx - 0.4, hy + 2.0, 'w', true); }
    else P.t(hx - 1.6, hy + 1.1, hx - 1.1, hy + 1.1, hx - 1.4, hy + 1.9, 'w', true);
    if (H) P.l(hx - 1.6, hy - 0.4, hx + 0.6, hy - 0.4, 'o', 0.35, true);
    else P.d(hx - 1.5, hy - 0.8, 'e', 0.8, 0.8).d(hx + 0.2, hy - 0.8, 'e', 0.8, 0.8);
    batWing(P, [10.6, 11.6 + b], up, -1, 'a', 'b');
    if (W) for (const [x, y] of [[6.0, 6.4], [18.4, 6.0], [12.2, 3.6]]) P.d(x, y, 'e', 0.5, 0.5);
  });

  // —— 蛾（星砂蛾）：大片的前翅上有一對眼紋，翅上灑著星砂，羽毛狀的觸角 ——
  MON_DRAW.moth = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 13, 1, -2.0, 0.6, -0.16) : H ? tf(P0, 12, 13, 1, 1.0, -0.4, 0.14) : P0;
    const up = W ? 1.4 : A ? -0.6 : H ? 0.4 : f ? 0.2 : 0.9;
    const wingPair = (side, Lf, Lh, far) => {
      const cx = 12 + side * 0.6, cy = 12.4 + b;
      const hind = (L, g) => { P.e(cx + side * 3.4, cy + 3.6 - up * 0.4, 2.9 + g, 2.4 + g - up * 0.3, L); P.t(cx + side * 1.4, cy + 4.0, cx + side * (4.2 + g), cy + 5.4, cx + side * 3.6, cy + 8.6 + g - up * 0.6, L); };
      const fore = (L, g) => { P.e(cx + side * 5.4, cy - 2.8 - up * 1.3, 5.0 + g, 2.8 + g - Math.abs(up) * 0.4, L); P.t(cx, cy - 1.2, cx + side * (10.8 + g), cy - 5.0 - up * 2.2 - g, cx + side * (6.8 + g * 0.5), cy + 0.6 - up * 0.6 + g, L); };
      // 後翅、前翅：先畫一圈淺色當翅緣
      hind('y', 0.5); hind(Lh, 0);
      fore('c', 0.5); fore(Lf, 0);
      for (const k of [0.35, 0.65]) P.l(cx + side * 1.0, cy - 1.0, cx + side * (10.0 * k + 3.0), cy - 1.0 - (4.0 + up * 2.0) * k - 1.4, 'y', 0.25, true);
      // 眼紋與星砂
      const ex = cx + side * 6.0, ey = cy - 3.0 - up * 1.3;
      P.e(ex, ey, 1.7, 1.5, 'c').e(ex, ey, 0.9, 0.8, 'b', true).d(ex - 0.5, ey - 0.6, 'w', 0.6, 0.6);
      for (const [dx, dy] of [[2.8, -2.0], [-0.6, -3.4], [3.6, 1.0], [1.8, 4.2], [4.6, 5.6]]) P.d(cx + side * dx + side * 2.4 - 0.3, cy + dy - up * (dy < 2 ? 1.2 : 0.4) - 0.3, 'w', 0.55, 0.55);
      P.l(cx + side * 1.0, cy - 1.0, cx + side * 8.6, cy - 4.4 - up * 2.0, 'y', 0.25, true);
    };
    wingPair(1, 'a', 'b', false);
    wingPair(-1, 'a', 'b', false);
    // 身體：毛茸茸的一節一節
    P.e(12.0, 14.8 + b, 1.9, 4.6, 'y');
    for (let k = 0; k < 4; k++) P.l(10.6, 12.8 + k * 1.7 + b, 13.4, 12.8 + k * 1.7 + b, 'b', 0.35, true);
    P.e(12.0, 10.2 + b, 2.2, 1.9, 'y');
    // 頭與羽毛狀的觸角
    P.e(11.6, 8.4 + b, 1.8, 1.6, 'y');
    for (const sd of [-1, 1]) { const x0 = 11.6 + sd * 0.6, y0 = 7.2 + b; P.l(x0, y0, x0 + sd * 2.6, y0 - 4.2, 'y', 0.4); for (let i = 1; i < 4; i++) { const x = x0 + sd * 0.65 * i, y = y0 - 1.05 * i; P.l(x, y, x + sd * 1.0, y + 0.4, 'y', 0.25, true).l(x, y, x - sd * 0.6, y - 0.6, 'y', 0.25, true); } }
    if (H) P.l(10.6, 8.2 + b, 12.6, 8.2 + b, 'o', 0.35, true); else P.d(10.6, 7.9 + b, 'e', 0.8, 0.8).d(12.0, 7.9 + b, 'e', 0.8, 0.8);
    // 灑下來的星砂；蓄力時聚在翅膀四周，出手時往前撒
    const dust = A ? [[3.0, 10.0], [1.6, 13.4], [3.8, 16.6], [5.6, 12.2], [0.8, 9.6]] : W ? [[4.0, 3.0], [20.0, 3.4], [2.8, 7.6], [21.6, 8.0], [12.0, 1.4]] : (f ? [[6.0, 20.6], [12.6, 22.4], [18.6, 20.2]] : [[5.4, 21.4], [12.0, 23.0], [19.2, 21.0]]);
    for (const [x, y] of dust) P.d(x, y, 'c', 0.7, 0.7);
  });

  // ====================================================================
  //  第三批：蟲、蜥、水族
  // ====================================================================
  // 側面的頭（朝左）：ox,oy＝後腦；tl＝低頭角度；jaw＝張嘴 0～1
  function sideHead(P, ox, oy, s, tl, jaw, o = {}) {
    const c = Math.cos(tl), sn = Math.sin(tl), T = (x, y) => [ox + (x * c - y * sn) * s, oy + (x * sn + y * c) * s];
    const ja = -jaw * 0.6, jc = Math.cos(ja), js = Math.sin(ja), J = (x, y) => { const dx = x - 0.4, dy = y - 0.3; return T(0.4 + dx * jc - dy * js, 0.3 + dx * js + dy * jc); };
    const q4 = (M, a, b2, c2, d2, L, ns) => quad(P, M(...a), M(...b2), M(...c2), M(...d2), L, ns);
    const L = o.L || 'a', len = o.len || 5.0;
    if (jaw > 0.05) q4(T, [0.2, 0.3], [-len + 0.2, 0.3], [-len + 0.6, 0.9], [0.2, 1.0], 'm', true);
    q4(J, [0.4, 0.4], [-len + 0.4, 0.4], [-len + 0.8, 1.2], [0.4, 1.7], o.jawL || L);
    if (jaw > 0.2 && o.teeth !== false) for (let x = -len + 1.0; x < -0.6; x += 1.0) { const A = J(x, 0.45), B = J(x + 0.4, 0.45), C = J(x + 0.2, -0.3); P.t(A[0], A[1], B[0], B[1], C[0], C[1], o.tooth || 'w', true); }
    { const A = T(0.4, -0.4); P.e(A[0], A[1], 2.2 * s, 1.8 * s, L); }
    q4(T, [0.2, -1.8], [-len + 0.4, -0.9], [-len, 0.3], [0.2, 0.4], L);
    if (jaw > 0.2 && o.teeth !== false) for (let x = -len + 0.8; x < -0.6; x += 1.0) { const A = T(x, 0.3), B = T(x + 0.4, 0.3), C = T(x + 0.2, 1.0); P.t(A[0], A[1], B[0], B[1], C[0], C[1], o.tooth || 'w', true); }
    { const A = T(-len + 0.6, -0.4); P.d(A[0] - 0.2, A[1] - 0.2, 'o', 0.5, 0.4); }
    { const A = T(-2.2, -1.6), B = T(-0.2, -1.9); P.l(A[0], A[1], B[0], B[1], 'b', 0.5 * s); }
    if (o.shut) { const A = T(-1.9, -1.0), B = T(-0.9, -1.1); P.l(A[0], A[1], B[0], B[1], 'o', 0.3, true); }
    else { const A = T(-1.4, -1.05); P.e(A[0], A[1], 0.6 * s, 0.55 * s, 'e', true); P.d(A[0] - 0.1, A[1] - 0.3, 'o', 0.35, 0.5); }
    return { T, J, mouth: J(-len + 0.6, 0.8) };
  }
  // 水花：底下一圈水面和幾滴水
  function splash(P, x, y, rx, L, L2, f) {
    P.e(x, y, rx, 0.9, L, true).e(x, y - 0.1, rx * 0.6, 0.45, L2, true);
    for (const [dx, dy] of (f ? [[-rx - 0.6, -1.4], [rx + 0.4, -1.8], [-rx * 0.4, -2.6]] : [[-rx - 0.2, -2.0], [rx + 0.8, -1.2], [rx * 0.3, -2.8]])) P.d(x + dx, y + dy, L2, 0.6, 0.6);
  }

  // —— 蜥（地脈蜥、地脈蜥王、赤焰螭）：貼地的長身大蜥蜴，背上一排棘；蜥王頭上長角，赤焰螭背上燒著火 ——
  MON_DRAW.lizard = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, king = /王/.test((d && d.name) || ''), lava = tagged(d, 'fire');
    const P = A ? tf(P0, 14, 21, 1, -2.4, 0, -0.03) : H ? tf(P0, 14, 21, 1, 1.0, 0, 0.05) : P0;
    // 尾巴
    const TL = [17.4, 18.4, 24.2, 21.4, 22.6, W ? 12.4 : 14.2 - (f ? 0.6 : 0)];
    tube(P, ...TL, 1.7, 0.35, 'a', 20);
    if (lava) P.flame(TL[4], TL[5] - 0.4, 2.4, 3.0 + (f ? 0.4 : 0), 'w', 'q', f);
    // 遠側的腳
    leg(P, [8.8, 18.4], [7.0, 20.0], [7.6, 22.4], 1.1, 0.8, 'b', 1.0);
    leg(P, [16.6, 18.6], [18.6, 20.0], [18.0, 22.4], 1.2, 0.8, 'b', 1.0);
    // 身體
    const BD = [7.6, 17.4 + b, 12.6, 15.8 + b, 18.0, 18.0];
    tube(P, ...BD, 2.5, 2.2, 'a', 20);
    for (let i = 1; i < 7; i++) { const p = onQ(...BD, i / 7); P.e(p.x + 0.2, p.y + 1.4, 1.4, 0.8, 'w'); }
    // 背上的棘（蜥王的大一號；赤焰螭是一排火）
    for (let i = 1; i < 8; i++) { const p = onQ(...BD, i / 8), r = 2.4, h = (king ? 1.9 : 1.3) + (i % 2) * 0.4; const bx = p.x - p.nx * r * 0.8 * -1, by = p.y + p.ny * r * 0.8 * -1; if (lava) P.flame(p.x, p.y - r * 0.6, 1.4, h + 0.6 + (f && i % 2 ? 0.4 : 0), 'w', 'q', f); else P.t(p.x - 0.6, p.y - r * 0.7, p.x + 0.6, p.y - r * 0.7, p.x + 0.4, p.y - r * 0.7 - h, king ? 'k' : 'b'); }
    // 地脈紋（發亮的細紋）
    P.l(9.4, 16.6 + b, 13.6, 15.6 + b, lava ? 'q' : 'e', 0.25, true).l(13.6, 15.6 + b, 16.8, 17.0 + b, lava ? 'q' : 'e', 0.25, true);
    // 近側的腳：爪子張開
    const fl = A ? [4.6, 21.4] : W ? [7.0, 20.6] : [6.6, 22.4];
    leg(P, [9.4, 18.8], [8.0, 20.6], fl, 1.4, 1.0, 'a', 1.1);
    for (const dx of [-1.2, -0.3, 0.6]) P.t(fl[0] + dx - 0.3, fl[1] + 0.2, fl[0] + dx + 0.3, fl[1] + 0.2, fl[0] + dx - 0.2, fl[1] + 1.0, 'o');
    leg(P, [17.4, 19.0], [19.4, 20.4], [18.8, 22.6], 1.5, 1.0, 'a', 1.1);
    // 頭：蓄力時抬頭張嘴，出手時撲上去咬
    const hd = W ? [5.4, 13.6, -0.35, 0.9] : A ? [4.8, 16.6, 0.12, 1.0] : H ? [6.0, 15.2, -0.25, 0.2] : [5.4, 16.0 + b, 0, f ? 0.05 : 0];
    tube(P, 8.4, 17.2 + b, 7.0, 16.6, hd[0] + 0.6, hd[1], 2.2, 1.7, 'a', 10);
    if (W) for (let i = 0; i < 5; i++) { const a = (-150 + i * 30) * D2R; P.t(hd[0] + 1.2, hd[1] - 0.4, hd[0] + 1.2 + Math.cos(a + 0.25) * 2.0, hd[1] - 0.4 + Math.sin(a + 0.25) * 2.0, hd[0] + 1.2 + Math.cos(a) * 3.6, hd[1] - 0.4 + Math.sin(a) * 3.6, lava ? 'q' : 'b'); }
    const h = sideHead(P, hd[0], hd[1], king ? 1.15 : 1.0, hd[2], hd[3], { len: 4.8, shut: H });
    if (king) for (const [x0, y0, x1, y1] of [[0.4, -1.6, 3.6, -3.6], [-0.4, -1.8, 1.6, -4.2]]) { const A0 = h.T(x0, y0), A1 = h.T(x1, y1), A2 = h.T(x0 + 0.8, y0 + 0.3); P.t(A0[0], A0[1], A2[0], A2[1], A1[0], A1[1], 'k'); }
    if (!W && !A && f) { const m = h.T(-4.8, 0.5); P.l(m[0], m[1], m[0] - 1.6, m[1] + 0.2, 'r', 0.3, true).l(m[0] - 1.6, m[1] + 0.2, m[0] - 2.2, m[1] - 0.3, 'r', 0.25, true).l(m[0] - 1.6, m[1] + 0.2, m[0] - 2.2, m[1] + 0.7, 'r', 0.25, true); }
    if (A && lava) { const m = h.mouth; P.flame(m[0] - 1.4, m[1] + 1.0, 2.6, 3.0, 'w', 'q', f); }
  });

  // —— 蟹（霞殼蟹）：寬殼、一大一小兩隻螯、眼睛長在細柄上 ——
  MON_DRAW.crab = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = H ? tf(P0, 12, 21, 1, 1.0, 0, 0.05) : P0;
    // 遠側的腳：往右外側張開
    for (let i = 0; i < 3; i++) { const x = 14.6 + i * 1.6; P.l(x, 17.4 + b, x + 3.2 + i * 0.8, 15.6 + b - (f && i === 1 ? 0.4 : 0), 'b', 0.8).l(x + 3.2 + i * 0.8, 15.6 + b, x + 4.2 + i * 1.0, 22.4, 'b', 0.6); }
    // 小螯（遠側）
    P.l(16.0, 15.2 + b, 19.2, 12.2 + b, 'b', 1.0); P.e(20.2, 11.4 + b, 1.8, 1.4, 'b'); P.t(21.2, 11.0 + b, 22.8, 9.6 + b, 21.8, 11.8 + b, 'b'); P.t(21.0, 11.8 + b, 22.8, 12.0 + b, 21.4, 12.6 + b, 'b');
    // 殼：寬而扁
    P.e(12.4, 16.4 + b, 7.4, 3.4, 'a');
    P.e(11.6, 15.2 + b, 5.0, 1.6, 'A');
    for (const [x, y] of [[8.4, 15.6], [12.2, 14.6], [16.0, 15.6]]) P.e(x, y + b, 0.8, 0.55, 'c');
    for (let i = 0; i < 5; i++) P.t(5.6 + i * 3.4, 17.6 + b, 6.8 + i * 3.4, 17.6 + b, 6.2 + i * 3.4, 16.6 + b, 'c', true);
    P.l(5.4, 18.4 + b, 19.4, 18.4 + b, 'b', 0.3, true);
    // 眼柄
    for (const [x, dx] of [[10.0, -0.6], [12.4, 0.4]]) { P.l(x, 13.4 + b, x + dx, 10.8 + b - (W ? 0.8 : 0), 'a', 0.5); P.e(x + dx, 10.4 + b - (W ? 0.8 : 0), 0.85, 0.85, 'w'); if (!H) P.d(x + dx - 0.4, 10.2 + b - (W ? 0.8 : 0), 'o', 0.5, 0.6); }
    // 近側的腳：往左外側張開
    for (let i = 0; i < 3; i++) { const x = 9.8 - i * 1.6; P.l(x, 18.0 + b, x - 3.0 - i * 0.8, 16.4 + b - (f && i === 1 ? 0.4 : 0), 'a', 0.95).l(x - 3.0 - i * 0.8, 16.4 + b, x - 3.8 - i * 1.0, 22.6, 'a', 0.75); }
    // 大螯：一大一小兩根彎鉗，中間看得到縫。站著朝上張開，蓄力時舉高、張得更大，出手時往前夾
    const sh = [6.2, 15.8 + b], el = W ? [3.2, 11.0] : A ? [1.6, 14.2] : [3.0, 13.6], cl = W ? [3.4, 6.6] : A ? [-0.6, 12.4] : [1.6, 10.4];
    P.l(sh[0], sh[1], el[0], el[1], 'a', 1.5).l(el[0], el[1], cl[0], cl[1], 'a', 1.6);
    const an = (W ? -97 : A ? 178 : -112) * D2R, cu = Math.cos(an), cv = Math.sin(an), op = W ? 1.1 : A ? 0.15 : 0.5 + (f ? 0.15 : 0);
    const at = (s, t) => [cl[0] + cu * s - cv * t, cl[1] + cv * s + cu * t], tri = (p, q, r, L) => P.t(p[0], p[1], q[0], q[1], r[0], r[1], L);
    { const d1 = at(1.6, 0.5), d2 = at(0.4, 2.6), e1 = at(3.2, 1.3 + op), e2 = at(3.2, 2.8 + op); tri(d1, d2, e2, 'b'); tri(d1, e1, e2, 'b'); tri(e1, e2, at(5.4, 0.7 + op * 0.4), 'b'); }
    P.e(cl[0], cl[1], 2.6, 2.5, 'a');
    { const a1 = at(0.4, -2.7), a2 = at(1.6, -0.5), b1 = at(3.8, -3.3 - op), b2 = at(3.6, -1.5 - op); tri(a1, a2, b1, 'a'); tri(a2, b1, b2, 'a'); tri(b1, b2, at(6.6, -0.9 - op * 0.4), 'a'); }
    { const h0 = at(1.0, -2.1), h1 = at(3.6, -2.6 - op); P.l(h0[0], h0[1], h1[0], h1[1], 'c', 0.4, true); }
    if (W) for (const [x, y] of [[0.6, 3.2], [6.4, 3.6], [2.6, 1.0]]) P.d(x, y, 'w', 0.5, 0.5);
  });

  // —— 蠍（晶毒蠍）：尾巴高高拱過背上，尾端一根發光的晶刺 ——
  MON_DRAW.scorpion = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, st = f ? 0.4 : 0;
    const P = H ? tf(P0, 12, 21, 1, 1.0, 0, 0.05) : P0;
    const lg = (x, kx, px, L) => { P.l(x, 18.6 + b, kx, 16.8 + st, L, 0.8).l(kx, 16.8 + st, px, 22.4, L, 0.65); };
    lg(11.4, 12.6, 12.4, 'b'); lg(14.0, 16.0, 16.4, 'b'); lg(16.0, 19.0, 20.2, 'b');
    // 尾巴：一節一節的圓珠拱過頭頂，尾鉤是一根水晶刺
    const tip = A ? [4.4, 9.4] : W ? [14.4, 3.2] : [10.8, 5.2 - st], TL = [17.6, 17.6 + b, A ? 23.0 : 24.6, A ? 5.4 : 5.8, tip[0], tip[1]];
    for (let i = 0; i <= 6; i++) { const p = onQ(...TL, i / 6), r = 2.0 - i * 0.13; P.e(p.x, p.y, r, r, i % 2 ? 'b' : 'a'); }
    const pe = onQ(...TL, 1), ta = (A ? 150 : W ? 160 : 118) * D2R, tx = Math.cos(ta), ty = Math.sin(ta);
    P.e(pe.x, pe.y, 1.7, 1.6, 'a'); P.t(pe.x - ty * 1.1, pe.y + tx * 1.1, pe.x + ty * 1.1, pe.y - tx * 1.1, pe.x + tx * 4.4, pe.y + ty * 4.4, 'c'); P.d(pe.x + tx * 1.4 - 0.4, pe.y + ty * 1.4 - 0.4, 'w', 0.8, 0.8);
    // 遠側的鉗
    const claw = (sx, sy, cx, cy, L, op) => { P.l(sx, sy, (sx + cx) / 2, (sy + cy) / 2 + 1.2, L, 0.9).l((sx + cx) / 2, (sy + cy) / 2 + 1.2, cx + 1.0, cy, L, 0.9); P.e(cx, cy, 2.1, 1.8, L); P.t(cx - 0.8, cy - 1.4, cx + 0.6, cy - 0.6, cx - 4.0, cy - 1.8 - op, L); P.t(cx - 1.0, cy + 0.2, cx + 0.4, cy + 1.3, cx - 3.6, cy + 0.6 + op, L); P.d(cx - 0.6, cy - 0.8, 'c', 0.8, 0.7); P.l(cx - 1.2, cy - 0.3, cx - 4.0, cy - 0.5, 'o', 0.5, true); };
    const op = W ? 1.0 : A ? 0.1 : 0.4;
    claw(9.0, 17.0 + b, W ? 5.4 : A ? 2.8 : 4.6, (W ? 9.4 : 12.2) + b, 'a', op);
    // 身體：三節背甲，每節背上一塊晶石
    P.e(15.6, 18.0 + b, 3.4, 2.4, 'b'); P.e(12.8, 17.8 + b, 3.4, 2.7, 'a'); P.e(9.8, 18.2 + b, 2.6, 2.0, 'b');
    P.curve(11.4, 15.6 + b, 10.8, 17.6 + b, 11.6, 19.8 + b, 0.45, 'b', true, 8).curve(14.8, 15.8 + b, 14.2, 17.8 + b, 15.0, 19.8 + b, 0.45, 'b', true, 8);
    for (const [x, h] of [[12.8, 2.8], [15.6, 2.2]]) P.t(x - 1.0, 15.8 + b, x + 1.0, 15.8 + b, x + 0.3, 15.8 + b - h, 'c');
    if (H) P.l(6.9, 17.0 + b, 9.2, 17.0 + b, 'o', 0.5, true); else P.d(7.8, 17.2 + b, 'e', 0.95, 0.95).d(9.6, 16.9 + b, 'e', 0.95, 0.95);
    // 近側的腿與鉗
    lg(10.8, 9.4, 8.4, 'a'); lg(13.2, 13.0, 12.0, 'a'); lg(15.6, 17.2, 17.4, 'a');
    claw(8.4, 19.4 + b, W ? 3.0 : A ? 0.8 : 2.4, (W ? 16.4 : A ? 18.6 : 19.8) + b, 'a', op);
  });

  // —— 甲蟲（玄甲石蠱）：圓拱的石甲，頭上一支角，背上冒出晶簇 ——
  MON_DRAW.bug = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 21, 1, -2.2, 0, -0.04) : H ? tf(P0, 12, 21, 1, 1.0, 0, 0.06) : P0;
    for (let i = 0; i < 3; i++) { const x = 10.0 + i * 3.0; leg(P, [x, 19.0 + b], [x + 1.6, 20.0], [x + 1.4, 22.6], 0.8, 0.6, 'b', 0.5); }
    // 甲殼：蓄力時鞘翅微微張開
    const op = W ? 1.2 : 0;
    P.e(14.0, 16.6 + b - op * 0.3, 6.2, 4.4, 'a');
    if (W) { P.t(13.0, 12.6 + b, 21.0, 9.6, 20.4, 15.0, 'c', true); P.t(13.4, 13.4 + b, 20.6, 11.4, 20.0, 15.4, 'w', true); }
    P.e(13.0, 14.8 + b - op * 0.3, 4.0, 1.8, 'A');
    P.l(14.0, 12.4 + b, 15.4, 20.8 + b, 'b', 0.35, true);
    P.l(8.4, 19.6 + b, 19.8, 19.4 + b, 'b', 0.3, true);
    for (const [x, h] of [[11.6, 2.4], [13.8, 3.2], [16.2, 2.2]]) { P.t(x - 0.8, 12.8 + b, x + 0.8, 12.8 + b, x + 0.2, 12.8 + b - h, 'c'); P.l(x, 12.4 + b, x + 0.1, 12.8 + b - h + 0.6, 'w', 0.25, true); }
    for (let i = 0; i < 3; i++) { const x = 8.0 + i * 3.0; leg(P, [x + 1.6, 19.6 + b], [x - 0.2, 20.6], [x - 0.6, 22.6], 1.0, 0.7, 'a', 0.5); }
    // 頭與角
    P.e(7.4, 17.6 + b, 2.6, 2.2, 'a');
    P.t(6.0, 16.4 + b, 7.4, 15.6 + b, (A ? 0.6 : 1.6), (A ? 15.6 : 13.0) + b, 'k');
    P.t(6.2, 15.8 + b, 6.8, 15.4 + b, (A ? 1.6 : 2.6), (A ? 14.6 : 12.2) + b, 'k');
    if (!H) P.d(6.0, 17.4 + b, 'e', 0.8, 0.7); else P.l(5.6, 17.6 + b, 7.0, 17.6 + b, 'o', 0.3, true);
    P.l(5.4, 18.6 + b, 4.4, 19.6 + b, 'b', 0.4).l(6.4, 19.2 + b, 5.6, 20.4 + b, 'b', 0.4);
  });

  // —— 機關蛛（千足機蛛）：銅殼的圓身，背上一個齒輪，八條分節的長腳，一排青色的眼 ——
  MON_DRAW.spider = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = H ? tf(P0, 12, 21, 1, 1.0, 0, 0.05) : P0;
    // 每側的腿往前後撐開，不擋身體，膝蓋高高拱起，腳尖是銅錐；最前面那條會舉起來
    const lg = (hx, kx, ky, px, py, L, w) => { const st = f ? 0.4 : 0; P.l(hx, 15.6 + b, kx, ky + st, L, w).l(kx, ky + st, px, py, L, w * 0.8); P.e(kx, ky + st, 0.9, 0.9, 'c'); P.t(px - 0.5, py - 0.8, px + 0.5, py - 0.8, px, py + 0.9, 'c'); };
    lg(12.0, 10.4, 8.6, 8.4, 21.2, 'b', 0.8); lg(16.0, 18.6, 7.4, 19.4, 21.2, 'b', 0.8);
    // 腹部：圓銅殼，背上一個齒輪
    P.e(17.0, 13.8 + b, 4.5, 4.0, 'b');
    P.curve(13.6, 16.8 + b, 17.4, 19.6 + b, 21.0, 16.4 + b, 0.7, 'a', false, 12);
    const gx = 17.0, gy = 13.2 + b;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + (f ? 0.39 : 0); P.e(gx + Math.cos(a) * 2.5, gy + Math.sin(a) * 2.3, 0.65, 0.65, 'c'); }
    P.e(gx, gy, 2.2, 2.0, 'c'); P.e(gx, gy, 1.0, 0.9, 'b', true); if (!H) P.d(gx - 0.4, gy - 0.4, 'e', 0.8, 0.8);
    // 頭胸：木面罩，一大兩小三隻靈石眼，底下一對銅顎
    P.e(10.2, 16.0 + b, 3.3, 2.8, 'a'); P.r(6.8, 13.6 + b, 5.6, 0.8, 'c');
    if (H) P.l(7.2, 15.8 + b, 10.6, 15.8 + b, 'o', 0.5, true); else { P.e(8.0, 15.8 + b, 1.2, 1.2, 'o', true); P.e(8.0, 15.8 + b, 0.85, 0.85, 'e', true); P.d(9.8, 15.0 + b, 'e', 0.8, 0.8).d(11.2, 15.4 + b, 'e', 0.8, 0.8); }
    const op = W ? 1.0 : A ? -0.2 : 0.3;
    P.curve(7.6, 18.0 + b, 5.4 - op, 18.6 + b, 5.8 - op * 0.4, 20.8 + b, 0.7, 'c', false, 8).curve(9.4, 18.4 + b, 9.4 + op, 20.0 + b, 7.8 + op * 0.4, 21.2 + b, 0.7, 'c', false, 8);
    // 近側的腿
    if (W) lg(10.4, 5.0, 11.0, 1.8, 6.0, 'a', 1.0); else if (A) lg(10.4, 4.4, 9.6, -0.6, 14.4, 'a', 1.0); else lg(11.4, 5.2, 9.4, 1.2, 22.0, 'a', 1.0);
    lg(12.6, 8.0, 10.4, 4.8, 22.4, 'a', 1.0); lg(15.6, 20.2, 8.8, 22.4, 22.4, 'a', 1.0); lg(16.6, 23.0, 11.2, 26.0, 22.2, 'a', 1.0);
  });

  // —— 鯉（躍瀑金鯉）：從水花裡躍起的金鯉，紅鰭、長鬚 ——
  MON_DRAW.carp = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const lift = W ? -1.6 : A ? 0.8 : 0, rot = W ? -0.25 : A ? 0.3 : H ? -0.1 : (f ? -0.05 : 0.05);
    const P = tf(P0, 12, 14, 1, A ? -2.4 : H ? 1.0 : 0, lift, rot);
    splash(P0, 13.0, 21.8, 5.0, 'n', 'v', f);
    if (!A) for (const [x, y] of [[11.6, 19.6], [14.6, 19.2]]) P0.d(x, y, 'v', 0.5, 1.0);
    // 尾鰭
    const tw = f ? 0.6 : 0;
    P.t(18.8, 13.6, 23.6, 9.6 - tw, 22.0, 14.4, 'c').t(18.8, 14.4, 22.0, 14.0, 23.4, 18.6 + tw, 'c');
    P.l(19.4, 13.8, 22.8, 10.6 - tw, 'b', 0.25, true).l(19.4, 14.4, 22.8, 17.6 + tw, 'b', 0.25, true);
    // 身體：弓起來的弧
    P.e(12.6, 13.6 + b, 6.6, 3.6, 'a');
    P.e(16.8, 13.8 + b, 2.8, 2.2, 'a');
    P.e(11.6, 15.6 + b, 5.0, 1.6, 'w');
    // 鱗片
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const x = 9.2 + i * 1.8 + r * 0.9, y = 12.2 + r * 1.6 + b; P.l(x - 0.7, y, x, y + 0.7, 'b', 0.25, true).l(x, y + 0.7, x + 0.7, y, 'b', 0.25, true); }
    // 背鰭、腹鰭
    P.t(9.0, 10.4 + b, 15.6, 10.2 + b, 13.4, 7.2 + b - tw * 0.5, 'c');
    P.t(10.0, 16.4 + b, 12.4, 16.6 + b, 11.0, 18.8 + b, 'c');
    P.t(14.0, 16.0 + b, 15.8, 16.0 + b, 15.4, 18.0 + b, 'c');
    // 頭：大眼、張開的嘴、長鬚
    P.e(7.0, 13.4 + b, 2.8, 2.6, 'a');
    P.e(4.8, 14.4 + b, 1.2, 0.9, A || W ? 'm' : 'a');
    P.l(8.8, 11.4 + b, 9.2, 15.6 + b, 'b', 0.3, true);
    if (H) P.l(5.6, 12.6 + b, 7.0, 12.6 + b, 'o', 0.35, true); else { P.e(6.2, 12.6 + b, 0.9, 0.9, 'w'); P.d(5.9, 12.4 + b, 'e', 0.6, 0.6); }
    P.l(4.6, 14.8 + b, 2.2, 16.8 + b, 'y', 0.3, true).l(4.8, 15.2 + b, 3.4, 17.8 + b, 'y', 0.25, true);
    P.t(10.2, 14.0 + b, 12.6, 14.6 + b, 11.0, 16.4 + b, 'c');
    if (W) for (const [x, y] of [[3.0, 6.0], [20.0, 5.4], [8.0, 4.0]]) P0.d(x, y, 'y', 0.5, 0.5);
  });

  // —— 鰻（吞舟海鰻）：從水裡拱起一段 S 形的長身，大嘴裡兩排利牙，身側一條發光的線 ——
  MON_DRAW.eel = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = H ? tf(P0, 14, 22, 1, 1.0, 0, 0.05) : P0;
    // 後面那段拱起的身子
    const S1 = [21.6, 22.6, 22.2, 14.6, 17.0, 16.4];
    tube(P, ...S1, 1.6, 2.0, 'a', 16);
    for (let i = 2; i < 7; i++) { const p = onQ(...S1, i / 8); P.d(p.x - 0.3, p.y - 0.3, 'c', 0.5, 0.5); }
    // 前段：從水面伸上來，頭朝左
    const hd = W ? [7.0, 7.6, -0.4, 1.0] : A ? [4.2, 11.4, 0.15, 1.0] : H ? [8.2, 8.4, -0.3, 0.2] : [7.4, 9.2 + b, -0.05, f ? 0.35 : 0.2];
    const S2 = [16.6, 22.6, 16.6, 12.0 + b, hd[0] + 1.2, hd[1] + 0.6];
    tube(P, ...S2, 2.4, 1.8, 'a', 20);
    for (let i = 1; i < 8; i++) { const p = onQ(...S2, i / 8); P.e(p.x + p.nx * 1.2, p.y + p.ny * 1.2, 1.0, 0.8, 'w'); }
    for (let i = 1; i < 9; i++) { const p = onQ(...S2, i / 9); P.d(p.x - p.nx * 0.4 - 0.3, p.y - p.ny * 0.4 - 0.3, 'c', 0.5, 0.5); }
    // 背鰭
    for (let i = 1; i < 6; i++) { const p = onQ(...S2, 0.15 + i * 0.13); P.t(p.x - p.nx * 2.0 - p.tx * 0.6, p.y - p.ny * 2.0 - p.ty * 0.6, p.x - p.nx * 2.0 + p.tx * 0.6, p.y - p.ny * 2.0 + p.ty * 0.6, p.x - p.nx * 3.0, p.y - p.ny * 3.0, 'b'); }
    sideHead(P, hd[0], hd[1], 1.25, hd[2], hd[3], { len: 4.6, tooth: 't', shut: H });
    // 水面
    cutBelow(P, 22.8);
    P.e(19.0, 22.6, 6.4, 0.7, 'n', true).e(19.0, 22.4, 4.0, 0.35, 'w', true);
    for (const [x, y] of (f ? [[12.6, 21.2], [24.4, 20.8]] : [[13.0, 20.6], [24.0, 21.4]])) P.d(x, y, 'w', 0.5, 0.5);
  });

  // —— 燈魚（深淵燈魚）：圓滾滾的身子、一張滿是針牙的大嘴，頭上垂著一盞燈 ——
  MON_DRAW.angler = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 14, 1, -2.4, 0.4, -0.08) : H ? tf(P0, 12, 14, 1, 1.0, -0.4, 0.1) : P0;
    const y0 = 13.6 + b;
    // 尾鰭、背鰭
    const tw = f ? 0.6 : 0;
    P.t(18.6, y0 - 0.6, 23.2, y0 - 3.6 - tw, 22.4, y0 + 0.4, 'b').t(18.6, y0 + 0.4, 22.4, y0 + 0.2, 23.0, y0 + 3.8 + tw, 'b');
    for (let i = 0; i < 3; i++) P.t(12.6 + i * 1.8, y0 - 4.0, 14.0 + i * 1.8, y0 - 4.0, 13.8 + i * 1.8, y0 - 6.0 + (i % 2) * 0.6, 'b');
    // 身體
    P.e(13.0, y0, 6.4, 5.0, 'a');
    P.e(12.2, y0 + 2.6, 4.6, 2.0, 'c');
    for (const [x, y] of [[15.4, y0 - 2.0], [17.0, y0 + 0.4], [14.2, y0 + 1.0]]) P.d(x, y, 'w', 0.5, 0.5);
    P.t(13.0, y0 + 1.4, 15.6, y0 + 1.0, 14.8, y0 + 4.4, 'b');
    // 大嘴：上下兩排針牙
    const op = W ? 2.6 : A ? 3.2 : H ? 0.6 : 1.4 + (f ? 0.3 : 0);
    quad(P, [9.4, y0 - 0.4], [4.6, y0 - 1.0 - op * 0.3], [4.4, y0 + op], [9.6, y0 + 1.8], 'm');
    for (let i = 0; i < 4; i++) { const x = 5.2 + i * 1.1; P.t(x - 0.3, y0 - 0.8 - op * 0.25, x + 0.3, y0 - 0.8 - op * 0.25, x, y0 + 0.4, 't', true); P.t(x - 0.3, y0 + op - 0.1, x + 0.3, y0 + op - 0.1, x, y0 + op - 1.2, 't', true); }
    P.l(4.4, y0 + op, 9.6, y0 + 1.8, 'a', 0.6);
    // 眼
    if (H) P.l(8.2, y0 - 2.6, 9.8, y0 - 2.6, 'o', 0.35, true); else { P.e(9.0, y0 - 2.6, 1.0, 1.0, 'w'); P.d(8.7, y0 - 2.8, 'o', 0.6, 0.6); }
    // 頭上的燈：一根細柄彎到嘴前
    const lx = W ? 6.4 : A ? 2.4 : 4.4 - (f ? 0.4 : 0), ly = W ? 3.4 : A ? 8.4 : 6.6;
    P.l(10.6, y0 - 4.4, 9.4, ly - 2.2, 'b', 0.4).l(9.4, ly - 2.2, lx + 0.6, ly - 0.6, 'b', 0.35);
    P.e(lx, ly, W ? 1.6 : 1.2, W ? 1.6 : 1.2, 'e', true).e(lx, ly, 0.5, 0.5, 'w', true);
    // 氣泡
    for (const [x, y] of (f ? [[2.6, 13.0], [20.4, 6.4], [6.4, 20.2]] : [[3.0, 11.4], [20.0, 7.4], [7.0, 19.0]])) P0.e(x, y, 0.5, 0.5, 'w', true);
  });

  // —— 水母（漩渦水母）：半透明的傘蓋裡轉著一圈漩渦，底下拖著長長的觸手 ——
  MON_DRAW.jelly = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const sq = W ? 0.85 : A ? 1.12 : 1, P = A ? tf(P0, 12, 11, 1, -2.0, 0, -0.12) : H ? tf(P0, 12, 11, 1, 1.0, -0.4, 0.12) : P0;
    const cy = 9.4 + b;
    // 觸手
    for (let i = 0; i < 6; i++) {
      const x0 = 8.4 + i * 1.45, sw = (f ? 1 : -1) * (i % 2 ? 0.8 : -0.8), len = (W ? 7.4 : A ? 11.0 : 9.4) + (i % 3) * 1.0;
      for (let k = 0; k < 5; k++) { const y1 = cy + 3.2 + k * len / 5, y2 = y1 + len / 5, x1 = x0 + Math.sin(k * 1.3 + i) * 0.7 + sw * k * 0.2 + (A ? -k * 0.6 : 0), x2 = x0 + Math.sin((k + 1) * 1.3 + i) * 0.7 + sw * (k + 1) * 0.2 + (A ? -(k + 1) * 0.6 : 0); P.l(x1, y1, x2, y2, i % 2 ? 'c' : 'a', 0.45 - k * 0.05); }
    }
    for (let i = 0; i < 3; i++) { const x = 10.2 + i * 1.8; P.curve(x, cy + 3.2, x - 1.2, cy + 6.0, x + 0.4, cy + 8.4 + (f ? 0.6 : 0), 0.9, 'b', false, 8); }
    // 傘蓋
    P.e(12.0, cy, 6.4 * sq, 4.6 / sq, 'a');
    P.r(12.0 - 6.4 * sq, cy, 12.8 * sq, 2.6, 'a');
    for (let i = 0; i < 7; i++) P.e(12.0 - 5.6 * sq + i * 1.85 * sq, cy + 2.8, 1.0, 0.7, 'b');
    P.e(11.0, cy - 2.0, 3.4 * sq, 1.6, 'c', true);
    // 漩渦
    for (let k = 0; k < 14; k++) { const a = k * 0.55 + (f ? 0.6 : 0) + (W ? 1.2 : 0), r = 0.4 + k * 0.22; P.d(12.0 + Math.cos(a) * r * 1.3 - 0.2, cy + 0.4 + Math.sin(a) * r * 0.7 - 0.2, k % 3 ? 'w' : 'e', 0.45, 0.45); }
    P.e(12.0, cy + 0.4, 0.8, 0.6, 'e', true);
    if (W) for (const [x, y] of [[3.6, 4.0], [20.4, 4.4], [12.0, 1.6]]) P.d(x, y, 'w', 0.5, 0.5);
  });

  // —— 渾天儀（v119 重畫，觀星銅儀）：十字銅座上一根盤龍柱，龍頭朝前張著嘴；龍背上托著一顆渾天儀，
  //    三道刻著星點的銅環繞著發光的星核轉，星核上一隻眼睛 ——
  MON_DRAW.armill = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 23, 1, -1.6, 0, -0.08) : H ? tf(P0, 12, 23, 1, 0.9, 0, 0.07) : P0;
    // 十字銅座：前後兩根橫樑，四個角是雲紋墩
    P.r(3.4, 21.0, 17.2, 1.6, 'b'); P.r(4.2, 20.2, 15.6, 1.0, 'a');
    for (const x of [3.6, 20.4]) { P.e(x, 21.6, 1.6, 1.3, 'a'); P.e(x - 0.3, 21.2, 0.7, 0.5, 'y', true); }
    P.e(12.0, 21.8, 3.6, 1.4, 'b'); P.e(12.0, 21.2, 3.0, 0.9, 'a');
    for (const x of [6.6, 9.0, 15.0, 17.4]) P.d(x, 20.5, 'y', 0.4, 0.3);
    // 盤龍柱：龍身繞著柱子往上，龍頭從星環底下探出來朝左
    P.curve(10.8, 19.4, 13.8, 18.6, 13.4, 17.4, 0.9, 'b', false, 10);   // 繞到柱子後面的那段
    P.r(11.0, 14.2 + b, 2.0, 6.4, 'b'); P.l(12.6, 14.4 + b, 12.6, 20.4, 'n', 0.3, true);
    P.curve(14.0, 20.4, 8.8, 20.2, 10.6, 18.6, 1.2, 'a', false, 12);
    P.curve(13.4, 17.4, 9.0, 17.0, 10.8, 15.6 + b, 1.15, 'a', false, 12);
    for (const [x0, y0, x1, y1] of [[13.4, 20.6, 9.6, 20.4], [12.8, 17.7, 9.8, 17.1]]) P.l(x0, y0, x1, y1, 'k', 0.28, true);   // 龍腹的銅綠
    for (const [x, y] of [[10.4, 19.2], [10.6, 16.2]]) P.t(x - 0.4, y - 0.3, x + 0.4, y - 0.3, x - 0.3, y - 1.1, 'y');   // 背鰭
    const dh = [8.4 + (A ? -0.8 : 0), 15.4 + b];
    P.l(10.8, 15.6 + b, dh[0] + 1.0, dh[1], 'a', 1.1);
    P.e(dh[0], dh[1], 1.8, 1.3, 'a');
    P.t(dh[0] - 1.0, dh[1] - 0.4, dh[0] - 1.0, dh[1] + 0.5, dh[0] - 2.8, dh[1] + 0.1, 'a');   // 龍吻
    if (A || W) P.t(dh[0] - 1.0, dh[1] + 0.5, dh[0] - 2.6, dh[1] + 1.5, dh[0] - 0.2, dh[1] + 1.0, 'b');   // 張開的下顎
    P.l(dh[0] + 0.5, dh[1] - 0.8, dh[0] + 2.0, dh[1] - 1.8, 'y', 0.35);   // 角
    P.l(dh[0] - 2.4, dh[1] + 0.2, dh[0] - 3.6, dh[1] + 1.4 + (f ? 0.3 : 0), 'y', 0.2, true);   // 鬚
    if (H) P.l(dh[0] - 0.6, dh[1] - 0.3, dh[0] + 0.2, dh[1] - 0.3, 'o', 0.3, true); else P.d(dh[0] - 0.5, dh[1] - 0.55, 'e', 0.45, 0.4);
    // 星環
    const cx = 12.0, cy = 6.6 + b, spin = (f ? 0.3 : 0) + (W ? 0.8 : 0) + (A ? 0.4 : 0);
    const ring = (rx, ry, rot, L, w, back, ticks) => {
      const c = Math.cos(rot), s = Math.sin(rot), N = 36, pt = (a) => { const x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * c - y * s, cy + x * s + y * c]; };
      for (let i = 0; i < N; i++) {
        const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2;
        if (back ? Math.sin(a0) > 0 : Math.sin(a0) <= 0) continue;
        const p0 = pt(a0), p1 = pt(a1); P.l(p0[0], p0[1], p1[0], p1[1], L, w);
        if (ticks && i % 3 === 0) P.d(p0[0] - 0.15, p0[1] - 0.15, ticks, 0.3, 0.3);
      }
    };
    const R = [[8.8, 2.7, 0, 'a', 1.1, 'y'], [7.8, 7.8, 0, 'b', 0.95, 'y'], [7.6, 2.3, 0.5 + spin * 0.4, 'a', 0.8, 'q'], [7.0, 2.1, -0.9 - spin * 0.5, 'k', 0.7, null]];
    for (const r of R) ring(r[0], r[1], r[2], r[3], r[4], true, r[5]);
    // 星核：一團星光，中間一隻眼睛
    const cr = 2.8 + (W ? 0.6 : 0);
    P.e(cx, cy, cr + 0.8, cr + 0.8, 'n', true);
    P.e(cx, cy, cr, cr, 'c');
    P.e(cx - 0.9, cy - 1.0, cr * 0.4, cr * 0.32, 'w', true);
    if (H) P.l(cx - 1.2, cy + 0.2, cx + 1.2, cy + 0.2, 'o', 0.4, true);
    else { P.e(cx, cy + 0.2, 1.3, 1.0, 'q', true); P.e(cx + (A ? -0.4 : 0), cy + 0.2, 0.5, 0.9, 'o', true); P.d(cx - 0.4, cy - 0.3, 'w', 0.3, 0.3); }
    for (const r of R) ring(r[0], r[1], r[2], r[3], r[4], false, r[5]);
    // 環頂的寶珠、環上的星座
    P.e(cx, cy - 8.2, 0.9, 0.9, 'y'); P.d(cx - 0.3, cy - 8.5, 'w', 0.3, 0.3);
    const stars = [[cx - 7.6, cy - 2.6], [cx - 5.8, cy - 5.6], [cx - 3.0, cy - 7.4], [cx + 6.8, cy + 3.4], [cx + 7.8, cy - 1.0]];
    for (let i = 0; i < stars.length - 1; i++) if (i !== 2) P.l(stars[i][0], stars[i][1], stars[i + 1][0], stars[i + 1][1], 'q', 0.15, true);
    for (const [x, y] of stars) P.d(x - 0.25, y - 0.25, 'w', 0.5, 0.5);
    if (W) for (const [x, y] of [[2.0, 1.0], [22.0, 2.0], [12.0, -2.4], [0.8, 10.0], [23.2, 11.0]]) { P.l(x - 0.7, y, x + 0.7, y, 'q', 0.25, true).l(x, y - 0.7, x, y + 0.7, 'q', 0.25, true); }
    if (A) { P.l(cx - cr, cy + 0.2, -2.0, cy + 1.0, 'c', 1.0, true); P.l(cx - cr, cy + 0.2, -2.0, cy + 1.0, 'w', 0.35, true); }
  });

  // —— 蚌（v119 重畫，瑤池玉蚌）：一隻大玉蚌坐在珊瑚上，殼上一道道放射的稜，殼緣是波浪；
  //    殼裡粉色的肉邊捲著花邊，兩根眼柄探出來，中間一顆會放光的明珠；殼的合頁上鑲著金 ——
  MON_DRAW.clam = posed(function (P0, f, pose) {
    const { W, A, H } = poseOf(pose, f);
    // 珊瑚、水草（不跟著殼動）
    for (const [x, h, s] of [[3.6, 5.0, -1], [5.4, 3.4, 1], [19.6, 4.6, 1], [21.0, 3.0, -1]]) { P0.l(x, 23.0, x + s * 0.6, 23.0 - h, 'k', 0.6); P0.l(x + s * 0.3, 23.0 - h * 0.5, x + s * 1.6, 23.0 - h * 0.75, 'k', 0.4); P0.e(x + s * 0.6, 23.0 - h, 0.4, 0.4, 'k'); }
    for (const [x, h] of [[1.6, 6.0], [22.6, 5.0]]) P0.curve(x, 23.0, x + 1.2, 23.0 - h * 0.5, x - 0.2 + (f ? 0.5 : -0.3), 23.0 - h, 0.45, 'g', false, 10);
    const P = A ? tf(P0, 12, 22, 1, -1.4, 0, -0.06) : H ? tf(P0, 12, 22, 1, 0.8, 0, 0.05) : P0;
    const open = H ? 0.05 : A ? 0.55 : W ? 0.45 : f ? 0.33 : 0.3;
    const hx = 20.4, hy = 18.2, cx0 = 11.6, cy0 = 18.2, RX = 9.6, RY = 4.2;
    // 下殼：波浪邊、放射稜
    P.e(cx0, cy0 + 1.6, RX, RY * 0.9, 'g');
    P.e(cx0, cy0 + 1.0, RX - 0.4, RY * 0.7, 'a');
    for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.02 + i * 0.096), x = cx0 + Math.cos(a) * (RX - 0.2), y = cy0 + 1.4 + Math.sin(a) * RY * 0.75; P.e(x, y, 0.8, 0.6, 'a'); P.l(hx - 1.0, hy + 0.8, x, y, i % 2 ? 'b' : 'A', 0.28, true); }
    // 殼裡：粉色的肉、花邊、眼柄、明珠
    if (open > 0.1) {
      P.e(cx0 - 0.4, cy0, RX - 1.4, 1.4 + open * 3.0, 'p');
      for (let i = 0; i < 9; i++) { const x = cx0 - RX + 2.4 + i * 1.7; P.e(x, cy0 + 1.0 + (i % 2) * 0.25, 0.9, 0.5, 'v'); }
      const pr = 1.8 + open * 1.4, px = cx0 - 1.6, py = cy0 - open * 1.8;
      if (A || W) for (let i = 0; i < 8; i++) { const a = (-170 + i * 22) * D2R, r0 = pr + 0.6, r1 = pr + (A ? 5.6 : 3.2); P.l(px + Math.cos(a) * r0, py + Math.sin(a) * r0, px + Math.cos(a) * r1, py + Math.sin(a) * r1, 'u', 0.3, true); }
      P.e(px, py, pr + 0.5, pr + 0.5, 'u', true);
      P.e(px, py, pr, pr, 'q');
      P.e(px - pr * 0.35, py - pr * 0.35, pr * 0.38, pr * 0.32, 'w', true);
    } else { P.l(13.6, cy0 + 0.2, 16.0, cy0 + 0.2, 'o', 0.35, true); }
    // 上殼：以合頁為軸往上翻
    const c = Math.cos(open), s = Math.sin(open);
    const T = (x, y) => [hx + (x - hx) * c - (y - hy) * s, hy + (x - hx) * s + (y - hy) * c];
    const top = [];
    for (let i = 0; i <= 18; i++) { const a = Math.PI + i / 18 * Math.PI; top.push(T(cx0 + Math.cos(a) * RX, cy0 + Math.sin(a) * RY * 1.6)); }
    for (let i = 0; i < 18; i++) P.t(top[i][0], top[i][1], top[i + 1][0], top[i + 1][1], ...T(cx0, cy0), 'a');
    for (let i = 1; i < 18; i += 2) { const p = top[i]; P.e(p[0], p[1], 0.75, 0.75, 'a'); }   // 波浪邊
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI, p = T(cx0 + Math.cos(a) * (RX - 0.6), cy0 + Math.sin(a) * (RY * 1.6 - 0.6)); P.l(...T(hx - 1.4, hy - 0.4), p[0], p[1], i % 2 ? 'b' : 'A', 0.32, true); }
    for (const k of [0.45, 0.75]) { const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; pts.push(T(hx + (cx0 + Math.cos(a) * RX - hx) * k, hy + (cy0 + Math.sin(a) * RY * 1.6 - hy) * k)); } for (let i = 0; i < 10; i++) P.l(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'b', 0.2, true); }   // 生長紋
    { const p = T(8.4, 13.6); P.e(p[0], p[1], 1.8, 0.8, 'w', true); }
    // 兩根眼柄從殼縫裡探出來
    if (open > 0.1) for (const [ex, tx, ty] of [[11.4, 10.6, cy0 - 2.6 - open * 2.6], [13.4, 13.8, cy0 - 2.2 - open * 2.2]]) { P.curve(ex, cy0 + 0.2, ex - 0.2, (cy0 + ty) / 2, tx, ty, 0.5, 'v', false, 8); P.e(tx, ty, 0.7, 0.7, 'p'); P.d(tx - 0.45 + (A ? -0.15 : 0), ty - 0.35, 'e', 0.5, 0.5); }
    // 合頁上的金飾
    { const p = T(hx - 0.8, hy - 0.4); P.e(p[0], p[1], 1.2, 1.2, 'y'); P.d(p[0] - 0.4, p[1] - 0.4, 'w', 0.35, 0.35); }
    // 水泡
    for (const [x, y, r] of (f ? [[3.0, 9.6, 0.6], [21.6, 8.0, 0.5], [2.0, 6.0, 0.4], [20.4, 4.8, 0.35]] : [[3.4, 10.6, 0.6], [21.2, 9.0, 0.5], [2.6, 7.0, 0.4], [20.8, 5.8, 0.35]])) { P0.e(x, y, r, r, 'w', true); P0.d(x - r * 0.4, y - r * 0.4, 'q', 0.25, 0.25); }
  });

  // —— 負漏玄龜：背上馱著一座銅漏壺，水一滴一滴往下漏 ——
  MON_DRAW.clockturtle = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 13, 22, 1, -1.6, 0, -0.03) : H ? tf(P0, 13, 22, 1, 1.0, 0, 0.04) : P0;
    // 遠側的腳
    leg(P, [8.8, 18.6], [7.8, 20.6], [7.6, 22.4], 1.4, 1.2, 'b', 1.0);
    leg(P, [17.4, 18.6], [18.6, 20.6], [18.4, 22.4], 1.4, 1.2, 'b', 1.0);
    P.t(19.8, 18.0, 22.6, 19.2, 20.0, 19.8, 'b');
    // 龜殼：一格一格的六角紋
    P.e(13.4, 17.0 + b, 7.4, 4.6, 'a');
    P.r(6.0, 17.0 + b, 14.8, 2.4, 'a');
    P.r(5.8, 19.0 + b, 15.2, 1.0, 'b');
    for (const [x, y] of [[10.4, 15.6], [13.6, 14.8], [16.8, 15.8], [8.8, 18.2], [12.2, 18.0], [15.4, 18.2], [18.4, 18.4]]) { P.e(x, y + b, 1.4, 1.0, 'b'); P.e(x, y + b - 0.2, 1.0, 0.65, 'A'); }
    // 背上的漏壺：三層銅壺，水從上往下滴
    const k = 'c', wy = 12.6 + b;
    P.r(11.2, wy - 1.2, 5.0, 1.4, 'k');
    P.e(13.7, wy - 2.4, 2.4, 1.4, k).r(11.3, wy - 4.6, 4.8, 2.2, k).e(13.7, wy - 4.6, 2.4, 0.6, 'w');
    P.r(14.0, wy - 7.0, 4.2, 2.2, k).e(16.1, wy - 7.0, 2.1, 0.5, 'w');
    P.r(9.2, wy - 8.6, 3.6, 2.0, k).e(11.0, wy - 8.6, 1.8, 0.45, 'w');
    P.l(12.6, wy - 7.6, 14.2, wy - 6.6, k, 0.4).l(16.2, wy - 5.0, 15.0, wy - 4.6, k, 0.4);
    for (const [x, y] of (f ? [[14.4, wy - 5.8], [14.8, wy - 3.6]] : [[14.6, wy - 6.2], [14.2, wy - 4.0]])) P.d(x, y, 'w', 0.4, 0.6);
    for (const x of [11.6, 15.8]) P.l(x, wy - 1.0, x, wy - 4.4, 'k', 0.3, true);
    // 近側的腳
    leg(P, [9.8, 19.4], [8.8, 21.0], [8.4, 22.6], 1.6, 1.4, 'a', 1.2);
    leg(P, [17.0, 19.4], [17.8, 21.0], [17.4, 22.6], 1.6, 1.4, 'a', 1.2);
    // 頭：皺皺的老龜，長長的白眉
    const u = 1 / P0.k, hx = W ? 3.6 : A ? 1.8 : H ? 5.0 : 4.0, hy = (W ? 14.4 : A ? 15.2 : H ? 16.2 : 15.8) + b;
    tube(P, 8.0, 17.8 + b, 6.4, hy + 1.4, hx + 1.4, hy + 0.5, 1.7, 1.7, 'a', 10);
    P.l(hx + 2.6, hy + 2.4, hx + 3.0, hy + 1.0, 'b', 0.6, true).l(hx + 3.9, hy + 2.8, hx + 4.3, hy + 1.6, 'b', 0.6, true);   // 脖子上的皺褶
    P.e(hx, hy, 2.7, 2.3, 'a');
    P.e(hx - 2.0, hy + 0.8, 1.5, 1.2, 'a');
    if (W || A) { P.t(hx - 3.4, hy + 1.0, hx + 0.4, hy + 1.1, hx - 2.8, hy + 2.4, 'm', true); P.d(hx - 3.2, hy + 0.9, 'w', u, u); }
    else P.l(hx - 3.2, hy + 1.3, hx - 0.4, hy + 1.3, 'b', 0.5, true);
    const ex = (Math.round((hx - 1.5) * P0.k) + 0.01) * u, ey = (Math.round((hy - 0.9) * P0.k) + 0.01) * u;
    if (H) P.d(ex, ey + u, 'o', u * 3, u); else { P.d(ex, ey, 'e', u * 3, u * 2); P.d(ex, ey, 'o', u, u * 2); }
    P.l(hx - 2.2, hy - 1.6, hx + 1.4, hy - 1.9, 'w', 0.7, true).l(hx + 1.4, hy - 1.9, hx + 3.0, hy + 0.2, 'w', 0.6, true);
  });

  // ====================================================================
  //  第四批：殭屍、白骨、鬼魂、鬼火、劍魂、影武者、伶影、鼓魂、兵將
  // ====================================================================
  const idOf = (d) => { if (!d) return ''; const A = all(); for (const k in A) if (A[k] === d) return k; for (const k of Object.getOwnPropertyNames(ENEMIES)) if (ENEMIES[k] === d) return k; return ''; };
  const humanPose = (P0, W, A, H, ax = 12, ay = 22.6) => (A ? tf(P0, ax, ay, 1, -2.2, 0, -0.08) : H ? tf(P0, ax, ay, 1, 1.0, 0, 0.08) : W ? tf(P0, ax, ay, 1, 0.6, 0, 0.05) : P0);
  // 一把直劍：從 (x,y) 朝 ang 度，長 len
  function blade(P, x, y, ang, len, L, Le, Lh, w = 0.7) {
    const a = ang * D2R, dx = Math.cos(a), dy = Math.sin(a), px = -dy * w, py = dx * w;
    quad(P, [x + px, y + py], [x - px, y - py], [x + dx * (len - 1.2) - px, y + dy * (len - 1.2) - py], [x + dx * (len - 1.2) + px, y + dy * (len - 1.2) + py], L);
    P.t(x + dx * (len - 1.2) + px, y + dy * (len - 1.2) + py, x + dx * (len - 1.2) - px, y + dy * (len - 1.2) - py, x + dx * len, y + dy * len, L);
    if (Le) P.l(x + dx * 0.4, y + dy * 0.4, x + dx * (len - 0.8), y + dy * (len - 0.8), Le, 0.25, true);
    if (Lh) { P.l(x - px * 2.2, y - py * 2.2, x + px * 2.2, y + py * 2.2, Lh, 0.55); P.l(x, y, x - dx * 2.2, y - dy * 2.2, Lh, 0.55); }
  }

  // —— 殭屍（行屍、百屍陣、殭屍將）：官服、官帽，額前垂一張黃符，雙手平伸；百屍陣後面還跟著兩隻；殭屍將披甲 ——
  function jiangshi(P, x, b, W, A, H, f, o = {}) {
    const X = (u) => x + u, hop = W ? -0.8 : A ? -0.6 : 0, Y = (v) => v + hop, fl = (f ? 0.5 : 0) + (A ? 0.9 : 0);
    // 併攏的腿和厚底官靴
    P.r(X(-2.2), Y(19.4), 4.2, 2.2, 'b'); P.e(X(-2.0), Y(22.1), 1.6, 0.8, 'b'); P.e(X(1.0), Y(22.1), 1.6, 0.8, 'b');
    // 遠側的袖子：從肩膀往前平伸，袖口寬大
    const ay = (W ? 8.8 : A ? 11.8 : 11.4) + b + hop, ax = A ? -8.2 : -6.8, fy = ay - (W ? 1.6 : 1.2);
    quad(P, [X(0.6), Y(10.0) + b], [X(0.6), Y(12.4) + b], [X(ax + 2.4), fy + 1.6], [X(ax + 2.4), fy - 0.8], 'R');
    P.e(X(ax + 1.8), fy + 0.2, 1.0, 0.7, 's');
    // 長袍：肩窄下襬寬，前襟一道深色，下襬鑲邊往後飄
    quad(P, [X(-3.2), Y(9.6) + b], [X(2.8), Y(9.6) + b], [X(3.8 + fl * 0.5), Y(20.2)], [X(-3.8), Y(20.2)], 'r');
    P.t(X(2.6), Y(14.0), X(3.8 + fl * 0.5), Y(20.2), X(5.0 + fl), Y(20.6), 'R');
    P.r(X(-3.8), Y(19.4), 7.8 + fl * 0.4, 1.0, 't');
    P.l(X(0.9), Y(10.0) + b, X(1.3), Y(19.2), 'R', 0.7);
    // 胸前的補子
    P.r(X(-2.4), Y(12.8) + b, 3.0, 3.0, 't', true); P.d(X(-1.3), Y(13.9) + b, 'R', 0.8, 0.8);
    if (o.armor) { P.r(X(-3.6), Y(16.2) + b, 7.0, 1.2, 'h'); P.e(X(-2.8), Y(10.4) + b, 2.1, 1.5, 'h'); P.e(X(2.6), Y(10.4) + b, 1.9, 1.4, 'h'); P.l(X(-4.6), Y(11.2) + b, X(-1.2), Y(11.2) + b, 't', 0.5, true); }
    // 近側的袖子和青灰的手、長指甲
    quad(P, [X(-1.6), Y(10.2) + b], [X(-0.8), Y(13.0) + b], [X(ax + 1.4), ay + 2.4], [X(ax + 1.2), ay - 0.9], 'r');
    P.l(X(ax + 1.4), ay - 0.8, X(ax + 1.6), ay + 2.2, 't', 0.6);
    P.e(X(ax + 0.4), ay + 0.7, 1.1, 0.9, 's');
    P.l(X(ax - 0.4), ay + 0.2, X(ax - 1.8), ay + 0.4, 's', 0.4, true).l(X(ax - 0.4), ay + 1.2, X(ax - 1.8), ay + 1.6, 's', 0.4, true);
    // 頭：青灰的長臉，兩眼發光，嘴角露出一顆尖牙
    const hx = X(-0.8), hy = Y(6.8) + b;
    P.e(hx, hy, 3.3, 3.1, 's');
    P.e(hx + 2.8, hy - 0.4, 0.8, 1.7, 'h');
    if (H) { P.l(hx - 2.4, hy + 0.1, hx - 1.4, hy + 0.1, 'o', 0.5, true); P.l(hx + 0.5, hy + 0.1, hx + 1.5, hy + 0.1, 'o', 0.5, true); }
    else { P.d(hx - 2.9, hy, 'o', 1.2, 1.0); P.d(hx + 0.8, hy, 'o', 1.2, 1.0); P.d(hx - 2.8, hy + 0.1, 'e', 0.8, 0.8); P.d(hx + 0.9, hy + 0.1, 'e', 0.8, 0.8); }
    if (W || A) P.e(hx - 1.9, hy + 1.8, 0.7, 0.5, 'o', true);
    // 官帽：上翹的帽簷、紅纓；殭屍將是鐵盔，盔頂一支槍尖
    if (o.helm) {
      P.e(hx + 0.2, hy - 2.2, 3.1, 1.8, 'h'); P.t(hx + 2.0, hy - 1.8, hx + 3.6, hy - 1.2, hx + 3.2, hy + 2.2, 'h');
      P.r(hx - 3.0, hy - 1.8, 6.2, 0.8, 't'); P.t(hx - 0.4, hy - 3.6, hx + 1.0, hy - 3.6, hx + 0.3, hy - 6.0, 't');
      P.curve(hx + 0.4, hy - 4.4, hx + 3.0, hy - 5.8, hx + 4.4 + fl, hy - 3.0, 0.8, 'e', false, 8);
    } else {
      P.e(hx + 0.3, hy - 3.2, 2.3, 1.5, 'h');
      quad(P, [hx - 3.6, hy - 3.2], [hx - 2.6, hy - 1.8], [hx + 3.2, hy - 1.8], [hx + 4.2, hy - 3.2], 'h');
      P.r(hx - 2.6, hy - 2.5, 5.8, 0.6, 't');
      if (!o.plain) { P.e(hx + 0.3, hy - 4.9, 0.8, 0.7, 'e'); P.curve(hx + 0.8, hy - 4.6, hx + 3.4, hy - 4.8, hx + 4.6 + fl, hy - 2.2, 0.6, 'e', false, 8); }
    }
    // 黃符貼在額頭正中，兩邊留出眼睛
    if (!o.plain) {
      quad(P, [hx - 1.3, hy - 1.7], [hx + 0.2, hy - 1.7], [hx - 0.2 - fl, hy + 2.0], [hx - 1.7 - fl, hy + 2.0], 'q', true);
      P.d(hx - 0.9, hy - 0.9, 'e', 0.7, 0.7); P.d(hx - 1.2 - fl * 0.6, hy + 0.9, 'e', 0.7, 0.7);
    }
  }
  MON_DRAW.zombie = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, id = idOf(d), gen = id === 'zgeneral';
    const P = humanPose(P0, W, A, H);
    if (id === 'horde') {
      jiangshi(tf(P0, 12, 22.6, 0.74, 7.4, -0.6, 0), 13.4, f ? 0.3 : 0, W, false, false, !f);
      jiangshi(tf(P0, 12, 22.6, 0.78, -3.4, -0.3, 0), 9.4, f ? 0 : 0.3, W, false, false, f);
    }
    if (gen) quad(P, [11.0, 10.0 + b], [15.4, 10.0 + b], [20.4 + (f ? 0.6 : 0), 20.8], [14.4, 21.4], 'e');   // 殭屍將的披風
    jiangshi(P, 12.8, b, W, A, H, f, { armor: gen, helm: gen, plain: id === 'oreghoul' });
  });

  // —— 白骨（白骨精兵、白骨將、劍奴、古戰場亡兵、沉船骸兵）——
  MON_DRAW.skeleton = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, id = idOf(d), sw = f ? 0.7 : 0;
    const P = humanPose(P0, W, A, H);
    const big = id === 'boneknight', old = id === 'oldsoldier', slave = id === 'swordslave', wreck = id === 'wreckbone', star = id === 'starbones';
    const bn = (x0, y0, x1, y1, w = 0.95) => { P.l(x0, y0, x1, y1, 'w', w); P.e(x1, y1, w * 0.85, w * 0.8, 'w'); };
    // 背後的破披風、殘袍：下襬撕成幾條往後飄
    if (!star) {
      const L = wreck ? 'g' : 'r';
      quad(P, [11.6, 9.4 + b], [15.4, 9.4 + b], [18.8 + sw, 17.4], [13.4, 18.4], L);
      for (const [x0, x1, x2, y] of [[13.4, 15.2, 14.6, 21.2], [15.0, 17.0, 17.4, 21.6], [16.8, 18.8, 20.6, 19.8]]) P.t(x0, 17.4, x1 + sw, 17.2, x2 + sw * 1.5, y, L);
    }
    // 遠側的手（古戰場亡兵拿圓盾）
    const fe = [15.8, 13.0 + b], fh = W ? [16.4, 9.0] : [15.8, 16.2 + b];
    bn(14.6, 10.4 + b, fe[0], fe[1], 0.8); bn(fe[0], fe[1], fh[0], fh[1], 0.8);
    if (old) { P.e(fh[0] + 1.0, fh[1] - 0.8, 3.7, 3.9, 'k'); P.e(fh[0] + 1.0, fh[1] - 0.8, 2.5, 2.7, 'j'); P.e(fh[0] + 1.0, fh[1] - 0.8, 1.0, 1.0, 'y'); }
    // 腿：大腿骨、膝蓋、小腿骨
    for (const [hx, kx, fx] of [[13.4, 14.4, 14.4], [11.0, 9.8, 9.6]]) { bn(hx, 16.0, kx, 19.2, 0.95); bn(kx, 19.2, fx, 22.2, 0.8); P.e(fx - 0.7, 22.5, 1.5, 0.6, 'w'); }
    // 脊椎、胸廓：一整塊胸骨，肋骨的縫是深色
    P.l(12.4, 13.0 + b, 12.3, 15.6, 'w', 1.0);
    P.e(12.3, 11.6 + b, 3.0, 2.5, 'w');
    for (const y of [10.7, 12.1, 13.5]) P.l(10.0 + (y > 13 ? 0.8 : 0), y + b, 14.4 - (y > 13 ? 0.6 : 0), y + 0.3 + b, 'o', 0.45, true);
    P.l(11.9, 10.0 + b, 12.1, 13.8 + b, 'w', 0.55, true);
    // 腰間的破布裙
    const wl = wreck ? 'g' : star ? 'r' : big ? 'k' : slave ? 'r' : 'j';
    quad(P, [9.8, 15.0 + b * 0.5], [14.8, 15.0 + b * 0.5], [15.6 + sw * 0.4, 18.0], [9.4, 18.0], wl);
    P.t(9.4, 17.8, 12.0, 17.8, 10.0, 20.2, wl).t(12.2, 17.8, 15.6, 17.8, 14.6 + sw, 20.6, wl);
    P.r(9.6, 14.6 + b * 0.5, 5.4, 0.8, big ? 'y' : 'k');
    // 護甲
    if (big) { P.e(12.2, 11.6 + b, 3.1, 2.6, 'k'); P.e(11.2, 11.6 + b, 1.2, 1.2, 'y'); P.e(9.4, 9.8 + b, 2.2, 1.7, 'k'); P.e(15.2, 9.8 + b, 1.9, 1.5, 'k'); P.l(7.4, 10.6 + b, 11.2, 10.6 + b, 'y', 0.5, true); }
    else if (id === 'skeleton' || old) { P.e(9.8, 9.8 + b, 1.9, 1.3, 'k'); P.e(15.0, 9.8 + b, 1.7, 1.2, 'k'); }
    else if (slave) { P.l(9.8, 9.6 + b, 14.6, 14.4 + b, 'k', 0.6); P.e(10.8, 9.2 + b, 1.0, 0.7, 'k'); }
    else if (wreck) { P.l(10.4, 9.6 + b, 11.0, 15.2 + b, 'g', 0.7); P.l(14.0, 9.6 + b, 13.4, 16.0 + b, 'g', 0.7); P.e(14.2, 10.0 + b, 0.9, 0.9, 'y'); }
    // 頭骨：圓頂、兩個大眼窩裡各一點魂火，下顎一排牙
    const hx = 11.2, hy = 6.2 + b, jaw = W || A ? 0.7 : 0;
    P.e(hx - 0.5, hy + 2.5 + jaw, 1.8, 0.9, 'w');
    P.e(hx, hy, 3.0, 2.8, 'w');
    P.l(hx - 1.9, hy + 2.0 + jaw * 0.4, hx + 0.9, hy + 2.0 + jaw * 0.4, 'o', 0.45 + jaw * 0.5, true);
    P.e(hx - 1.6, hy + 0.3, 0.95, 1.0, 'o', true).e(hx + 0.8, hy + 0.3, 0.95, 1.0, 'o', true);
    if (!H) P.d(hx - 1.9, hy + 0.1, 'e', 0.8, 0.8).d(hx + 0.5, hy + 0.1, 'e', 0.8, 0.8);
    // 頭上：兵卒鐵盔、骨將雙翅盔、劍奴髮髻、沉船斗笠
    if (big) { P.e(hx + 0.2, hy - 1.7, 3.3, 1.9, 'k'); P.r(hx - 3.1, hy - 1.4, 6.5, 0.8, 'y'); P.t(hx - 2.6, hy - 2.0, hx - 1.2, hy - 2.8, hx - 4.2, hy - 5.6, 'y'); P.t(hx + 1.6, hy - 2.8, hx + 3.0, hy - 2.0, hx + 4.6, hy - 5.4, 'y'); P.e(hx + 0.2, hy - 3.6, 0.7, 0.7, 'e'); }
    else if (id === 'skeleton' || old) { P.e(hx + 0.2, hy - 1.6, 3.2, 1.7, 'k'); P.r(hx - 3.2, hy - 1.4, 6.8, 0.7, 'k'); P.curve(hx + 0.6, hy - 3.2, hx + 2.8, hy - 5.4, hx + 4.8 + sw, hy - 2.4, 0.8, 'r', false, 8); }
    else if (slave) { P.e(hx + 1.6, hy - 3.0, 1.2, 1.1, 'j'); P.e(hx + 0.8, hy - 2.0, 2.4, 1.1, 'j'); P.r(hx - 2.9, hy - 1.4, 6.0, 0.8, 'r'); P.curve(hx + 2.8, hy - 1.0, hx + 5.0, hy - 1.4, hx + 6.6 + sw, hy + 1.0, 0.55, 'r', false, 8); }
    else if (wreck) { P.t(hx - 5.0, hy - 0.9, hx + 5.4, hy - 0.9, hx + 0.4, hy - 5.0, 'j'); P.l(hx - 5.0, hy - 0.9, hx + 5.4, hy - 0.9, 'j', 0.8); P.l(hx + 3.4, hy - 0.6, hx + 3.8, hy + 3.6, 'g', 0.7); }
    // 近側的手與兵器
    const ne = W ? [7.4, 8.0] : A ? [7.0, 11.4] : [8.0, 13.2 + b], nh = W ? [7.4, 4.8] : A ? [4.2, 11.8] : [7.0, 15.6 + b];
    if (star) { P.l(4.2, 2.4, 7.8, 22.4, 'j', 0.8); }
    const hold = () => { bn(9.8, 10.4 + b, ne[0], ne[1], 0.9); bn(ne[0], ne[1], nh[0], nh[1], 0.85); };
    if (id === 'skeleton' || old) {   // 紅纓長矛、斷槍
      const ang = W ? -104 : A ? -178 : -98, len = old ? 9.0 : 13.0, a = ang * D2R, dx = Math.cos(a), dy = Math.sin(a), gp = A && !old ? 9.4 : 5.0, x0 = nh[0] - dx * gp, y0 = nh[1] - dy * gp, x1 = x0 + dx * len, y1 = y0 + dy * len;
      P.l(x0, y0, x1, y1, 'j', 0.7);
      if (!old) { P.t(x1 - dy * 1.1, y1 + dx * 1.1, x1 + dy * 1.1, y1 - dx * 1.1, x1 + dx * 3.2, y1 + dy * 3.2, 'y'); P.e(x1 - dx * 0.4, y1 - dy * 0.4 + 0.4, 1.0, 1.0, 'r'); }
      else P.t(x1 - dy * 0.7, y1 + dx * 0.7, x1 + dy * 0.7, y1 - dx * 0.7, x1 + dx * 1.4 + 0.6, y1 + dy * 1.4, 'j');
    } else if (big) blade(P, nh[0], nh[1], W ? -112 : A ? -175 : -106, 11.0, 'y', 'w', 'k', 1.1);
    else if (slave) { blade(P, nh[0], nh[1], W ? -104 : A ? -178 : -112, 9.0, 'y', 'w', 'k', 0.8); P.l(nh[0] + 0.6, nh[1] + 0.6, nh[0] + 1.0, nh[1] + 3.6, 'k', 0.55); P.e(nh[0] + 1.0, nh[1] + 4.0, 0.7, 0.7, 'k'); }
    else if (wreck) { const a = (W ? -112 : A ? -174 : -104) * D2R, dx = Math.cos(a), dy = Math.sin(a), x1 = nh[0] + dx * 7.0, y1 = nh[1] + dy * 7.0; P.l(nh[0] - dx * 3.0, nh[1] - dy * 3.0, x1, y1, 'k', 0.8); P.curve(x1 - dy * 2.8 - dx * 1.6, y1 + dx * 2.8 - dy * 1.6, x1 + dx * 2.6, y1 + dy * 2.6, x1 + dy * 2.8 - dx * 1.6, y1 - dx * 2.8 - dy * 1.6, 0.8, 'y', false, 10); }
    hold();
  });

  // —— 鬼魂（怨靈、霧妖、幻影、劍客亡魂、鮫人怨靈、悔念）：沒有腳，下半身拖成一縷煙 ——
  MON_DRAW.ghost = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, id = idOf(d);
    const P = A ? tf(P0, 12, 12, 1, -1.8, 0.4, -0.1) : H ? tf(P0, 12, 12, 1, 1.2, -0.4, 0.12) : P0;
    const sw = f ? 0.8 : -0.4, mist = id === 'mist', sword = id === 'swordghost' || id === 'swordwill', fish = id === 'jiaoghost', hairL = mist ? 'b' : 'h';
    const hx = 10.8, hy = 6.4 + b;
    if (id === 'phantom') { const Q = tf(P0, 12, 12, 0.9, 5.4, -1.2, 0); Q.e(hx, hy, 2.8, 2.8, 'r', true); tube(Q, 11.8, 10.0, 11.4, 17.0, 16.6 + sw, 20.6, 3.0, 0.4, 'r', 16, 0); }
    // 背後的飄帶
    P.curve(13.4, 12.6 + b, 19.6, 13.6, 21.4 + sw * 0.5, 7.6 - sw, 0.75, 'r', false, 16);
    P.curve(13.4, 13.0 + b, 18.0, 16.6, 22.4 + sw, 14.6 + sw, 0.65, 'r', false, 14);
    // 長髮：順著身體往後飄，髮尾分岔
    if (!sword) { tube(P, hx + 1.6, hy - 0.6, 16.4, 8.4, 17.0 + sw * 0.7, 16.4, 2.5, 0.4, hairL, 18); tube(P, hx + 1.8, hy + 1.0, 14.4, 11.0, 14.6 + sw * 0.4, 17.4, 1.7, 0.3, hairL, 14); }
    // 下半身：鮫人是一條魚尾，其他是越往下越淡的裙襬
    if (fish) {
      tube(P, 12.0, 13.6 + b, 11.6, 20.6, 17.6 + sw * 0.4, 19.8, 2.9, 1.0, 'b', 18);
      for (const t of [0.25, 0.45, 0.65]) { const p = onQ(12.0, 13.6 + b, 11.6, 20.6, 17.6, 19.8, t), r = 2.4 - t * 1.6; P.l(p.x - p.nx * r, p.y - p.ny * r, p.x + p.nx * r, p.y + p.ny * r, 'a', 0.5, true); }
      P.t(17.0 + sw * 0.4, 19.8, 22.6, 15.6 + sw, 20.6, 20.0, 'r').t(17.0 + sw * 0.4, 19.8, 20.2, 19.6, 22.8, 23.2 - sw, 'r');
    } else {
      tube(P, 13.0, 14.0 + b, 13.6, 19.6, 19.6 + sw, 20.4 - sw * 0.5, 2.6, 0.3, 'b', 16);
      tube(P, 11.6, 13.6 + b, 11.0, 19.6, 15.8 + sw, 22.6, 3.0, 0.3, 'a', 18);
      P.t(8.8, 15.6 + b, 11.4, 17.0 + b, 9.4 + sw * 0.6, 20.4, 'a');
      if (mist) for (const [x, y, r] of [[7.4, 18.6, 1.9], [17.6, 17.6, 2.0], [20.2, 20.4, 1.4], [5.0, 20.0, 1.2]]) P.e(x + sw * 0.4, y, r, r * 0.6, 'h', true);
    }
    // 遠側的水袖
    const nh = W ? [6.0, 4.4] : A ? [2.4, 11.4] : [5.4, 12.8 + b], ah = W ? [17.6, 4.6] : A ? [5.4, 8.8] : [8.0, 11.6 + b];
    quad(P, [13.2, 9.4 + b], [14.2, 11.6 + b], [ah[0] + 0.6, ah[1] + 2.8 + sw * 0.4], [ah[0], ah[1] - 0.8], 'b');
    // 上身：交領、腰帶
    quad(P, [9.4, 9.0 + b], [14.2, 9.0 + b], [14.4, 15.0 + b], [8.8, 15.0 + b], 'a');
    P.l(9.8, 9.2 + b, 11.8, 12.4 + b, 'r', 0.6, true).l(13.4, 9.2 + b, 11.4, 12.4 + b, 'r', 0.6, true);
    P.r(8.9, 12.6 + b, 5.6, 1.1, 'r');
    // 頭
    P.e(hx, hy, 2.8, 2.9, 'w');
    if (sword) {   // 劍客：束髮戴冠，髮尾往後甩
      tube(P, hx + 1.6, hy - 2.4, hx + 5.0, hy - 2.6, hx + 6.8 + sw, hy + 2.4, 1.3, 0.3, 'h', 14);
      P.e(hx + 0.6, hy - 1.7, 2.8, 1.6, 'h'); P.e(hx + 1.7, hy + 0.2, 1.3, 2.0, 'h'); P.e(hx + 1.6, hy - 3.4, 1.2, 1.1, 'h'); P.l(hx + 0.4, hy - 2.8, hx + 2.8, hy - 2.8, 'r', 0.6);
      P.t(hx - 2.4, hy - 1.6, hx - 0.8, hy - 2.2, hx - 2.8, hy + 0.8, 'h');
    } else {
      P.e(hx + 0.5, hy - 1.7, 2.9, 1.7, hairL); P.e(hx + 1.9, hy + 0.4, 1.4, 2.4, hairL);
      P.t(hx - 2.7, hy - 1.4, hx - 1.0, hy - 2.0, hx - 3.0, hy + 3.4, hairL);
      if (fish) { P.t(hx + 1.2, hy - 0.4, hx + 1.6, hy + 1.2, hx + 5.0, hy - 1.4, 'r'); P.d(hx - 0.8, hy - 2.4, 'e', 0.9, 0.9); }
      else if (!mist && id !== 'soullamp') { P.e(hx + 1.6, hy - 3.2, 1.1, 0.9, hairL); P.d(hx + 0.4, hy - 3.0, 'r', 0.9, 0.9); }
    }
    if (H) { P.l(hx - 2.0, hy + 0.5, hx - 1.0, hy + 0.5, 'o', 0.5, true).l(hx + 0.2, hy + 0.5, hx + 1.1, hy + 0.5, 'o', 0.5, true); }
    else { P.d(hx - 1.9, hy + 0.1, 'e', 0.85, 1.1); P.d(hx + 0.2, hy + 0.1, 'e', 0.85, 1.1); }
    if (id === 'regretwisp') { const y = hy + (f ? 2.0 : 1.5); P.d(hx - 1.9, y, 'r', 0.8, 0.9); P.d(hx + 0.2, y + 0.4, 'r', 0.8, 0.9); }
    if (W || A) P.e(hx - 0.8, hy + 1.9, 0.7, 0.6, 'o', true); else P.d(hx - 1.0, hy + 1.8, 'r', 0.8, 0.5);
    // 近側的水袖：袖口寬大，垂下一角
    quad(P, [10.6, 9.4 + b], [9.6, 12.2 + b], [nh[0] + 0.8, nh[1] + 2.8 + sw * 0.4], [nh[0] + 0.4, nh[1] - 1.2], 'a');
    P.t(nh[0] + 0.4, nh[1] + 1.2, nh[0] + 3.0, nh[1] + 1.8, nh[0] + 1.4, nh[1] + 4.6 + sw * 0.5, 'a');
    P.l(nh[0] + 0.5, nh[1] - 1.0, nh[0] + 1.0, nh[1] + 3.0 + sw * 0.4, 'r', 0.6, true);
    P.e(nh[0] - 0.2, nh[1] + 0.3, 0.9, 0.8, 'w');
    if (sword) blade(P, nh[0] - 0.2, nh[1] + 0.3, W ? -112 : A ? -178 : -128, 9.6, 'w', 'b', 'r', 0.8);
  });

  // —— 鬼火（炎魂、遊魂燈、鬼火、狐火、霞光精魄）：一團有臉的火；遊魂燈是一盞紙燈籠，狐火有一對耳朵 ——
  MON_DRAW.wisp = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, id = idOf(d);
    const P = A ? tf(P0, 12, 13, 1, -2.0, 0.4, -0.14) : H ? tf(P0, 12, 13, 1, 1.2, -0.4, 0.12) : P0;
    const cx = 11.6, cy = 14.4 + b, s = f ? 0.7 : 0, B = W ? 1.1 : 1;
    if (id === 'wisp') {   // 遊魂燈：竹骨圓燈籠，燈裡一縷魂火，提把上纏著一道魂氣
      const y = cy - 1.8, fl = f ? 0.6 : -0.2, R = 5.4 * B;
      P.curve(cx - 2.6, y - 5.6, cx, y - 14.0, cx + 2.6, y - 5.6, 0.6, 'e', false, 14);
      P.e(cx, y, R, 5.0 * B, 'a');
      P.e(cx - 0.2, y + 0.4, 3.5 * B, 3.7 * B, 'c', true);
      for (const v of [-2.6, 2.8]) P.l(cx - R * 0.84, y + v, cx + R * 0.84, y + v, 'e', 0.35, true);
      P.r(cx - 2.9, y - 6.0, 5.8, 1.5, 'e'); P.r(cx - 2.9, y + 4.6, 5.8, 1.4, 'e');
      if (H) P.l(cx - 2.6, y + 0.2, cx - 1.2, y + 0.2, 'e', 0.55, true).l(cx + 0.6, y + 0.2, cx + 2.0, y + 0.2, 'e', 0.55, true);
      else { P.t(cx - 3.0, y - 0.9, cx - 0.9, y + 0.2, cx - 2.0, y + 1.2, 'e', true); P.t(cx + 2.4, y - 0.9, cx + 0.3, y + 0.2, cx + 1.4, y + 1.2, 'e', true); }
      if (W || A) P.e(cx - 0.3, y + 1.9, 0.9, 0.6, 'e', true);
      P.l(cx, y + 6.0, cx, y + 7.0, 'e', 0.6); P.t(cx - 1.0, y + 7.0, cx + 1.0, y + 7.0, cx + fl, y + 10.4, 'a');
      P.curve(cx + 4.6, y + 3.4, cx + 8.4, y + 1.0, cx + 7.0 + fl, y - 4.0, 0.7, 'a', false, 12);
      return;
    }
    // 火身：一大一小兩道捲起來的火舌，外焰、內焰、焰心三層
    tube(P, cx + 1.6, cy - 0.6, cx + 6.8, cy - 3.4, cx + 4.6 + s, cy - 8.4 * B, 3.2, 0.3, 'a', 16);
    tube(P, cx - 2.2, cy, cx - 5.6, cy - 3.4, cx - 3.6 + s * 0.5, cy - 6.4 * B, 2.3, 0.3, 'a', 14);
    tube(P, cx, cy - 1.0, cx - 2.4, cy - 7.4, cx + 2.0 + s, cy - 12.2 * B, 4.2, 0.3, 'a', 22);
    P.e(cx, cy + 0.8, 5.0 * B, 4.5 * B, 'a');
    tube(P, cx + 0.2, cy, cx - 1.4, cy - 4.6, cx + 1.4 + s * 0.6, cy - 8.0 * B, 2.8, 0.3, 'c', 16);
    P.e(cx - 0.4, cy + 1.4, 3.7 * B, 3.2 * B, 'c');
    P.e(cx - 0.5, cy - 1.6, 1.3 * B, 1.2 * B, 'w', true);
    if (id === 'foxfire') {   // 狐火：一對尖耳朵、後面一條火尾巴
      P.t(cx - 4.4, cy - 1.6, cx - 1.6, cy - 3.6, cx - 4.8, cy - 7.4, 'a'); P.t(cx + 1.0, cy - 3.6, cx + 3.8, cy - 1.6, cx + 3.6, cy - 7.6, 'a');
      P.t(cx - 3.8, cy - 2.4, cx - 2.4, cy - 3.4, cx - 4.2, cy - 5.6, 'c', true).t(cx + 1.8, cy - 3.4, cx + 3.2, cy - 2.4, cx + 3.2, cy - 5.6, 'c', true);
      tube(P, cx + 3.4, cy + 2.6, cx + 9.0, cy + 4.0, cx + 9.2 + s, cy - 1.6, 1.9, 0.3, 'a', 14);
    }
    if (id === 'emberling') for (const sd of [-1, 1]) { const ex = cx + sd * 6.2, ey = cy + (W ? -3.0 : A && sd < 0 ? -0.4 : 1.6); tube(P, cx + sd * 3.4, cy + 2.0, cx + sd * 5.6, cy + 2.8, ex, ey, 1.2, 0.8, 'a', 8); P.e(ex, ey, 1.2, 1.2, 'c'); }
    if (id === 'xiawisp') {   // 霞光精魄：兩道彩霞繞著身子
      P.curve(cx - 7.0, cy + 1.0 - s, cx - 1.0, cy + 7.8, cx + 7.2, cy + 0.6 + s, 0.8, 'c', false, 18);
      P.curve(cx + 7.2, cy + 0.6 + s, cx + 9.0, cy - 2.0, cx + 6.6, cy - 3.2, 0.6, 'c', false, 8);
      P.curve(cx - 7.0, cy + 1.0 - s, cx - 8.6, cy - 1.6, cx - 6.4, cy - 3.0, 0.6, 'c', false, 8);
    }
    // 臉
    if (id === 'ghostfire') {   // 鬼火：焰心裡浮著一張骷髏
      P.e(cx - 0.8, cy + 0.6, 3.0, 2.8, 'w', true); P.r(cx - 2.2, cy + 2.6, 2.8, 1.5, 'w', true);
      P.e(cx - 2.0, cy + 0.6, 0.95, 1.05, 'e', true).e(cx + 0.5, cy + 0.6, 0.95, 1.05, 'e', true); P.d(cx - 1.1, cy + 2.0, 'e', 0.7, 0.7);
      if (!H) P.d(cx - 2.2, cy + 0.6, 'a', 0.7, 0.7).d(cx + 0.3, cy + 0.6, 'a', 0.7, 0.7);
      P.l(cx - 1.4, cy + 3.2, cx - 1.4, cy + 4.0, 'e', 0.35, true).l(cx - 0.2, cy + 3.2, cx - 0.2, cy + 4.0, 'e', 0.35, true);
    } else if (H) P.l(cx - 2.6, cy + 0.9, cx - 1.2, cy + 0.9, 'e', 0.55, true).l(cx + 0.4, cy + 0.9, cx + 1.8, cy + 0.9, 'e', 0.55, true);
    else {   // 斜挑的眼角，不畫笑臉
      P.t(cx - 3.2, cy - 0.3, cx - 1.0, cy + 0.8, cx - 2.2, cy + 1.8, 'e', true); P.t(cx + 2.4, cy - 0.3, cx + 0.2, cy + 0.8, cx + 1.4, cy + 1.8, 'e', true);
      if (W || A) P.e(cx - 0.5, cy + 3.0, 0.9, 0.7, 'e', true);
    }
    for (const [x, y] of (f ? [[cx - 6.4, cy - 5.0], [cx + 6.2, cy - 9.6], [cx - 1.6, cy - 11.0]] : [[cx - 6.0, cy - 6.6], [cx + 7.0, cy - 8.2], [cx - 2.0, cy - 9.8]])) P.d(x, y, 'c', 0.8, 0.8);
  });

  // —— 劍魂：一把懸在半空的寬刃大劍，劍尖朝下，護手是一張獸臉（吞口），劍身從牠嘴裡伸出來，後面拖著一團魂火，幾點劍意的光繞著轉 ——
  MON_DRAW.swordwisp = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, s = f ? 0.8 : 0, u = 1 / P.k, m0 = Math.round((P.S - P.k * 24) / 2);
    const a = (W ? -128 : A ? 182 : H ? 66 : 124) * D2R, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
    const gx = W ? 14.6 : A ? 12.6 : H ? 12.0 : 13.6, gy = (W ? 15.4 : A ? 11.6 : H ? 8.0 : 8.6) + b;
    const at = (v, h) => [gx + dx * v + px * h, gy + dy * v + py * h], sd = W ? 1 : -1;   // sd：受光的那一邊
    // 疊在魂火上的地方才描一圈深色，其他地方最後會自己描邊
    const edge = (fn) => { const own = P.put; P.put = function (x, y, L, ns) { if (P.at(x + m0, y + m0)) own.call(this, x, y, L, ns); }; try { fn(); } finally { P.put = own; } };
    const bar = (v0, h0, v1, h1, L, w) => { const p = at(v0, h0), q = at(v1, h1); P.l(p[0], p[1], q[0], q[1], L, w, true); };
    // 魂火：裹著護手和劍柄，火舌往劍首那一頭飄
    const fl = [[-10.2 - s, -3.0, 2.3], [-12.0 + s, 0.8, 2.5], [-8.8 - s, 4.4, 2.1]];
    for (const [L, k, r, z] of [['d', 1, 4.6, 1], ['b', 0.58, 3.3, 0.74]]) { const o = at(-1.8, 0); P.e(o[0], o[1], r, r * 0.96, L, true); for (const [v, h, w] of fl) { const p = at(-1.8, h * 0.7 - w * k), q = at(-1.8, h * 0.7 + w * k), t = at(v * z, h * (0.6 + 0.4 * k)); P.t(p[0], p[1], q[0], q[1], t[0], t[1], L, true); } }
    // 劍首、劍穗、纏線的劍柄
    const pm = at(-6.0, 0), ts = [pm[0] + 2.2 + s, pm[1] + 2.6];
    edge(() => { bar(-1.4, 0, -6.0, 0, 'o', 3.4); P.e(pm[0], pm[1], 2.3, 2.3, 'o', true); });
    P.l(pm[0], pm[1], ts[0], ts[1], 'r', 0.7, true); P.t(ts[0] - 1.2, ts[1], ts[0] + 1.2, ts[1], ts[0] + 0.6 + s, ts[1] + 4.0, 'r');
    bar(-1.4, 0, -5.4, 0, 'o', 1.6); for (const v of [-2.8, -4.2]) { const q = at(v, 0); P.d(q[0] - u, q[1] - u / 2, 'a', u * 2, u); } P.e(pm[0], pm[1], 1.4, 1.4, 'y');
    // 劍身：一半亮、一半暗，中間一道劍脊，越到劍尖越窄
    const L = 14.0, hw = 2.0, half = (sg, c) => { const p = [at(0, 0), at(0, hw * sg), at(L - 4.4, hw * 0.95 * sg), at(L, 0)]; quad(P, p[0], p[1], p[2], p[3], c, true); };
    edge(() => bar(0, 0, L - 4, 0, 'o', hw * 2 + 2));
    half(-sd, 'a'); half(sd, 'c'); bar(1.6, 0, L - 3.4, 0, 'b', 0.6);
    // 護手：一張獸臉咬著劍身，兩隻角往劍尖那邊翹
    edge(() => { bar(0, -5.0, 0, 5.0, 'o', 3.6); P.e(gx, gy, 3.7, 3.7, 'o', true); });
    for (const sg of [-1, 1]) { bar(-0.6, 2.4 * sg, -0.2, 4.2 * sg, 'y', 1.7); bar(-0.2, 4.2 * sg, 1.9, 5.2 * sg, 'y', 1.4); const q = at(1.7, 5.1 * sg); P.d(q[0] - u / 2, q[1] - u / 2, 'h', u, u); }
    P.e(gx, gy, 3.0, 3.0, 'y', true); { const q = at(-1.3, 1.1 * sd); P.e(q[0], q[1], 1.5, 1.2, 'h', true); }
    bar(1.9, -2.3, 1.9, 2.3, 'o', 0.9); for (const sg of [-1, 1]) { const q = at(1.9, 1.5 * sg); P.d(q[0] - u / 2, q[1] - u / 2, 'w', u, u); }   // 嘴，兩顆牙
    for (const sg of [-1, 1]) { const q = at(0.1, 1.5 * sg); P.d(q[0] - u, q[1] - u, 'o', u * 2, u * 2); if (!H) P.d(q[0] - u, q[1] - (sg * sd > 0 ? 0 : u), 'i', u, u); }   // 眼睛；挨打的時候閉起來
    // 劍意的光點
    for (const [x, y] of (f ? [[2.2, 14.0], [20.8, 16.0], [15.4, 20.6]] : [[1.6, 15.6], [21.6, 14.6], [14.0, 21.6]])) { P.d(x, y, 'i', u * 2, u * 2); P.d(x + u * 2, y - u, 'b', u, u); }
  });

  // —— 影武者：披著兜帽的黑影劍客，圍巾往後飄，眼睛兩點白光 ——
  MON_DRAW.swordsman = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 22.6, 1, -2.6, 0, -0.12) : H ? tf(P0, 12, 22.6, 1, 1.0, 0, 0.08) : P0;
    const sw = f ? 0.6 : 0;
    P.t(13.0, 8.6 + b, 13.8, 9.6 + b, 21.0, 9.4 + sw + b, 'y').t(13.6, 9.2 + b, 20.6, 10.0 + sw, 19.2, 11.6 + sw, 'y');
    leg(P, [13.0, 15.4], [15.6, 18.6], [16.6, 22.4], 1.3, 1.1, 'b', 1.0);
    leg(P, [11.0, 15.4], [9.0, 18.4], [8.6, 22.4], 1.4, 1.1, 'a', 1.0);
    quad(P, [9.8, 9.0 + b], [14.2, 9.0 + b], [15.0, 16.6], [9.0, 16.6], 'a');
    P.t(9.0, 15.6, 15.0, 15.6, 16.8, 19.6, 'b');
    P.r(9.6, 13.6 + b, 5.2, 0.8, 'c');
    P.l(13.8, 10.0 + b, 15.4, 13.6 + b, 'b', 1.0);
    P.l(15.6, 13.4 + b, 19.0, 16.6, 'b', 0.6);
    const hx = 11.4, hy = 6.4 + b;
    P.e(hx + 0.2, hy, 2.6, 2.6, 'a');
    P.t(hx + 0.6, hy - 2.6, hx + 2.8, hy - 0.6, hx + 3.6, hy - 3.4, 'a');
    P.e(hx - 0.6, hy + 0.4, 1.7, 1.6, 'o', true);
    if (H) P.l(hx - 1.6, hy + 0.2, hx - 0.2, hy + 0.2, 'e', 0.3, true); else P.d(hx - 1.5, hy, 'e', 0.6, 0.5).d(hx - 0.4, hy, 'e', 0.6, 0.5);
    const nh = W ? [14.4, 10.4] : A ? [5.4, 10.6] : [8.0, 13.0 + b];
    const mx = (10.2 + nh[0]) / 2 - 0.6, my = (10.0 + nh[1]) / 2 + 0.8;
    P.l(10.2, 10.0 + b, mx, my, 'a', 1.2).l(mx, my, nh[0], nh[1], 'a', 1.1);
    blade(P, nh[0], nh[1], W ? 160 : A ? -170 : -128, 10.0, 'c', 'e', 'y', 0.55);
    if (A) P.curve(4.0, 2.4, -2.4, 10.4, 4.6, 19.2, 0.5, 'e', true, 12);
  });

  // —— 無面伶影：一張沒有五官的白臉譜，頭上一排絨球，兩條長長的水袖 ——
  MON_DRAW.mask = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 12, 1, -2.0, 0, -0.1) : H ? tf(P0, 12, 12, 1, 1.0, -0.4, 0.12) : P0;
    const sw = f ? 1 : -1;
    const sl = (x0, y0, c1, c2, x1, y1, L) => { for (let i = 0; i < 10; i++) { const t0 = i / 10, t1 = (i + 1) / 10; P.l(qb(x0, c1, x1, t0), qb(y0, c2, y1, t0), qb(x0, c1, x1, t1), qb(y0, c2, y1, t1), L, 1.5 - i * 0.07); } };
    sl(14.0, 11.6 + b, 20.0, W ? 2.0 : 10.0 + sw * 2, 21.0, W ? 6.0 : 19.0 + sw, 'h');
    tube(P, 12.0, 10.6 + b, 12.6, 17.6, 15.6 + sw * 0.6, 21.2, 3.4, 0.6, 'b', 16);
    quad(P, [9.6, 9.6 + b], [14.4, 9.6 + b], [15.4, 15.4 + b], [8.6, 15.4 + b], 'c');
    P.r(9.0, 12.6 + b, 6.2, 0.9, 'r');
    const hx = 11.6, hy = 5.6 + b;
    P.e(hx, hy - 2.4, 3.2, 1.4, 'c');
    for (const [dx, dy, r] of [[-2.6, -3.4, 0.9], [-0.8, -4.2, 1.0], [1.0, -4.2, 1.0], [2.8, -3.4, 0.9]]) P.e(hx + dx, hy + dy - (f ? 0.2 : 0), r, r, 'r');
    P.l(hx + 2.6, hy - 2.4, hx + 4.4, hy + 4.0 + sw * 0.4, 'r', 0.35, true);
    P.e(hx, hy, 2.6, 3.0, 'a');
    P.l(hx - 2.0, hy - 1.0, hx - 0.6, hy - 1.4, 'e', 0.35, true).l(hx + 0.4, hy - 1.4, hx + 1.8, hy - 1.0, 'e', 0.35, true);
    if (W || A) { P.e(hx - 1.2, hy + 0.2, 0.5, 0.25, 'r', true); P.e(hx + 1.0, hy + 0.2, 0.5, 0.25, 'r', true); }
    if (H) P.l(hx + 0.4, hy - 2.6, hx - 0.4, hy + 0.4, 'o', 0.25, true).l(hx - 0.4, hy + 0.4, hx + 0.4, hy + 2.4, 'o', 0.25, true);
    const nh = W ? [5.0, 2.4] : A ? [-1.0, 12.0] : [5.4, 14.4 + b];
    sl(10.0, 11.4 + b, nh[0] + 2.0, nh[1] - 3.0, nh[0], nh[1] + (W ? 0 : sw), 'w');
  });

  // —— 催陣鼓魂：一面破了口的戰鼓，口子裡一雙眼；兩隻沒有身子的手握著鼓槌 ——
  MON_DRAW.drum = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = H ? tf(P0, 12, 22.6, 1, 1.0, 0, 0.05) : P0;
    P.l(7.6, 22.6, 10.4, 16.6, 'y', 0.8).l(16.6, 22.6, 13.8, 16.6, 'y', 0.8).l(8.4, 20.4, 15.8, 20.4, 'y', 0.6);
    const cy = 13.4 + b;
    P.e(12.2, cy, 6.0, 5.0, 'a');
    P.r(6.2, cy - 3.2, 12.0, 6.4, 'a');
    for (const y of [cy - 3.4, cy + 3.4]) { P.r(6.0, y - 0.4, 12.4, 0.8, 'c'); for (let x = 6.6; x < 18.2; x += 1.2) P.d(x, y - 0.2, 'w', 0.4, 0.4); }
    P.e(6.6, cy, 1.8, 4.8, 'w');
    P.e(6.4, cy, 1.0, 3.0, 'o', true);
    if (H) P.l(6.0, cy, 6.8, cy, 'e', 0.3, true); else P.d(6.0, cy - 1.2, 'e', 0.6, 0.6).d(6.1, cy + 0.6, 'e', 0.6, 0.6);
    P.l(5.4, cy - 3.6, 6.6, cy - 4.6, 'b', 0.25, true).l(7.0, cy + 4.0, 7.6, cy + 4.8, 'b', 0.25, true);
    P.t(17.0, cy - 3.4, 18.6, cy - 3.0, 20.6, cy + 1.2 + (f ? 0.6 : 0), 'r').t(17.0, cy + 2.6, 18.4, cy + 3.0, 20.0, cy + 6.0 - (f ? 0.6 : 0), 'r');
    const hand = (x, y, up) => { const hy = y - (up ? 4.2 : 0.8); P.e(x, hy, 1.1, 0.9, 'h'); P.l(x - 0.4, hy - 0.2, x - 3.0, hy + (up ? -2.6 : 1.6), 'y', 0.5); P.e(x - 3.2, hy + (up ? -2.8 : 1.8), 0.8, 0.8, 'r'); };
    hand(5.0, cy - 5.0, W || (!A && f));
    hand(9.6, cy - 6.0, W || (!A && !f));
    if (A) for (const r of [2.4, 4.0]) P.curve(2.6, cy - r * 1.2, 2.6 - r, cy, 2.6, cy + r * 1.2, 0.35, 'c', true, 10);
  });

  // —— 兵將（陵墓石衛、旗手亡魂、天闕守衛）——
  MON_DRAW.soldier = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, id = idOf(d), s = f ? 0.7 : 0;
    const P = humanPose(P0, W, A, H);
    const flag = id === 'banneret', sky = id === 'skyguard', tomb = id === 'tombguard';
    if (flag) {   // 旗手扛著破邊的大旗
      const px = 16.6, top = 0.6;
      P.l(px, 22.4, px, top, 'y', 0.8); P.t(px - 0.9, top + 0.6, px + 0.9, top + 0.6, px, top - 1.6, 'c');
      quad(P, [px + 0.4, top + 1.2], [px + 7.4, top + 2.2 + s], [px + 7.0, top + 10.4 + s], [px + 0.4, top + 9.6], 'r');
      for (let i = 0; i < 3; i++) P.t(px + 0.6 + i * 2.2, top + 9.4 + s * 0.5, px + 2.8 + i * 2.2, top + 9.6 + s * 0.7, px + 1.4 + i * 2.4, top + 12.6 + s, 'r');
      P.e(px + 3.6, top + 5.4 + s * 0.6, 2.0, 2.0, 'c', true); P.e(px + 3.6, top + 5.4 + s * 0.6, 1.0, 1.0, 'r', true);
    } else {   // 背後的披風；天闕守衛是兩條往上揚的披帛
      if (sky) { P.curve(14.0, 10.4 + b, 21.0, 11.4, 20.6 + s, 3.6, 0.9, 'e', false, 16); P.curve(14.4, 12.0 + b, 20.4, 16.4, 22.4 + s, 13.0 - s, 0.8, 'e', false, 14); }
      quad(P, [11.6, 9.4 + b], [15.6, 9.4 + b], [18.4 + s, 20.6], [12.6, 21.0], sky ? 'w' : 'r');
    }
    P.l(14.8, 10.4 + b, 16.0, 14.4 + b, 'b', 1.3); P.e(16.0, 14.8 + b, 0.9, 0.8, 'y');
    // 腿甲、戰靴
    leg(P, [13.6, 16.4], [14.4, 19.2], [14.4, 22.2], 1.6, 1.4, 'b', 1.5);
    leg(P, [10.8, 16.4], [9.8, 19.2], [9.4, 22.2], 1.7, 1.5, 'a', 1.6);
    P.r(8.2, 20.0, 2.8, 0.7, 'c');
    // 身甲：護心鏡、腰帶獸頭、甲裙分三片
    quad(P, [9.0, 9.2 + b], [15.2, 9.2 + b], [14.8, 15.4 + b], [9.2, 15.4 + b], 'a');
    P.e(11.2, 11.8 + b, 1.7, 1.7, 'c'); P.e(11.2, 11.8 + b, 0.8, 0.8, sky || !flag ? 'e' : 'r', true);
    for (const [x0, x1, y1, L] of [[13.0, 15.8, 19.0, 'b'], [8.2, 10.6, 19.0, 'b'], [10.2, 13.6, 19.8, 'a']]) { quad(P, [x0, 15.6 + b * 0.5], [x1, 15.6 + b * 0.5], [x1 + 0.3, y1], [x0 - 0.3, y1], L); P.l(x0 - 0.1, y1 - 0.4, x1 + 0.1, y1 - 0.4, 'c', 0.5, true); }
    P.r(8.7, 14.7 + b * 0.5, 6.6, 1.1, 'c');
    // 肩甲
    P.e(15.2, 9.9 + b, 2.1, 1.6, 'b');
    // 頭：盔下一張臉，護頰垂到下巴
    const hx = 11.4, hy = 6.4 + b;
    P.e(hx, hy + 0.4, 2.7, 2.6, id === 'ghostarmor' ? 'o' : 'y');
    P.t(hx + 0.9, hy - 1.0, hx + 3.4, hy - 1.0, hx + 2.6, hy + 3.4, 'b');
    if (H) P.l(hx - 2.0, hy + 0.7, hx + 0.6, hy + 0.7, 'o', 0.5, true); else P.d(hx - 2.0, hy + 0.3, 'e', 0.9, 0.9).d(hx + 0.1, hy + 0.3, 'e', 0.9, 0.9);
    if (flag || W || A) P.l(hx - 1.6, hy + 2.0, hx - 0.2, hy + 2.0, 'o', 0.45, true);
    P.e(hx + 0.2, hy - 1.7, 3.2, 1.9, 'a'); P.r(hx - 3.0, hy - 1.3, 6.4, 0.9, 'c');
    if (sky) { P.t(hx - 2.4, hy - 1.8, hx - 1.0, hy - 2.8, hx - 4.0, hy - 5.6, 'c'); P.t(hx + 1.4, hy - 2.8, hx + 3.0, hy - 1.8, hx + 4.4, hy - 5.8, 'c'); P.e(hx - 0.2, hy - 2.4, 0.9, 0.9, 'e', true); }
    else if (id !== 'ghostarmor') { P.t(hx - 0.4, hy - 3.2, hx + 1.0, hy - 3.2, hx + 0.3, hy - 5.4, 'c'); P.curve(hx + 0.4, hy - 4.2, hx + 3.0, hy - 5.4, hx + 4.6 + s, hy - 1.8, 0.85, 'r', false, 10); }
    // 近側的手與兵器：長戟；旗手拿刀
    const nh = W ? [7.6, 6.6] : A ? [4.8, 11.8] : [6.8, 14.4 + b], mx = (9.6 + nh[0]) / 2 - 0.7, my = (10.4 + nh[1]) / 2 + 0.7;
    const ang = W ? -100 : A ? -177 : -96, a = ang * D2R, dx = Math.cos(a), dy = Math.sin(a);
    if (flag) blade(P, nh[0], nh[1], W ? -112 : A ? -175 : -116, 8.4, 'y', 'w', 'c', 0.9);
    else {
      const fw = A ? 3.4 : 7.6, x0 = nh[0] - dx * (13.6 - fw), y0 = nh[1] - dy * (13.6 - fw), tx = nh[0] + dx * fw, ty = nh[1] + dy * fw;
      P.l(x0, y0, tx, ty, tomb ? 'c' : sky ? 'r' : 'b', 0.8);
      P.t(tx - dy * 1.1, ty + dx * 1.1, tx + dy * 1.1, ty - dx * 1.1, tx + dx * 3.6, ty + dy * 3.6, sky ? 'c' : 'w');
      P.curve(tx - dy * 1.0 - dx * 1.6, ty + dx * 1.0 - dy * 1.6, tx - dy * 2.8, ty + dx * 2.8, tx - dy * 2.2 + dx * 1.8, ty + dx * 2.2 + dy * 1.8, 0.7, sky ? 'c' : 'w', false, 8);
      P.e(tx - dx * 0.8, ty - dy * 0.8 + 0.3, 1.0, 1.0, 'r');
    }
    P.l(9.6, 10.4 + b, mx, my, 'a', 1.5).l(mx, my, nh[0], nh[1], 'a', 1.3); P.e((mx + nh[0]) / 2, (my + nh[1]) / 2, 1.1, 1.0, 'c');
    P.e(9.2, 9.9 + b, 2.3, 1.7, 'a'); P.l(7.4, 10.8 + b, 10.8, 10.8 + b, 'c', 0.55, true);
    P.e(nh[0], nh[1], 1.0, 0.95, 'y');
  });

  // ====================================================================
  //  第五批：石傀儡、偃甲傀儡、回聲／鐘韻傀儡、碎鏡妖、雲靈、藤與樹精
  // ====================================================================
  // —— 石傀儡（晶石傀儡、隕石傀儡、玉髓靈像）：駝背的大石人，頭縮在兩肩之間，兩條粗手臂垂到地上 ——
  MON_DRAW.golem = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, id = idOf(d);
    const crystal = id === 'crystalgolem', meteor = id === 'meteorgolem', jade = id === 'jadegolem';
    const P = A ? tf(P0, 12, 23, 1, -1.4, 0, -0.06) : H ? tf(P0, 12, 23, 1, 1.0, 0, 0.05) : P0;
    // 遠側的手臂
    const ff = W ? [17.0, 2.6] : A ? [10.0, 19.6] : [19.0, 20.2];
    P.l(17.0, 10.6 + b, (17.0 + ff[0]) / 2 + 1.4, (10.6 + ff[1]) / 2, 'b', 2.4).l((17.0 + ff[0]) / 2 + 1.4, (10.6 + ff[1]) / 2, ff[0], ff[1], 'b', 2.2);
    P.e(ff[0], ff[1], 2.2, 1.9, 'b');
    // 腿：短粗的石柱
    for (const [x, L] of [[15.0, 'b'], [10.4, 'a']]) { P.r(x - 1.6, 18.0, 3.2, 4.6, L); P.e(x - 0.2, 22.8, 2.2, 0.8, L); }
    // 身子：一塊大圓石，上面幾道裂縫
    P.e(13.4, 13.6 + b, 6.6, 5.6, 'a');
    P.e(12.4, 12.0 + b, 4.4, 3.0, 'A');
    for (const [x0, y0, x1, y1] of [[16.4, 10.0, 17.8, 13.6], [10.0, 16.4, 12.2, 18.0], [15.0, 16.6, 17.4, 17.4]]) P.l(x0, y0 + b, x1, y1 + b, 'b', 0.3, true);
    // 胸口的核心
    if (jade) { P.e(12.0, 13.4 + b, 1.9, 1.9, 'c'); P.e(12.0, 13.4 + b, 1.0, 1.0, 'a'); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; P.l(12.0 + Math.cos(a) * 2.0, 13.4 + b + Math.sin(a) * 2.0, 12.0 + Math.cos(a) * 3.4, 13.4 + b + Math.sin(a) * 3.0, 'c', 0.3, true); } }
    else { P.e(12.2, 13.6 + b, 1.6, 1.8, 'c', true); P.e(12.0, 13.2 + b, 0.7, 0.8, 'w', true); }
    // 身上的花樣：晶簇、熔岩裂縫、玉紋
    if (crystal) for (const [x, y, h, a] of [[15.4, 8.4, 3.6, -0.2], [17.6, 9.4, 2.8, 0.3], [13.4, 8.0, 2.4, -0.5], [19.0, 12.0, 2.2, 0.8]]) { const dx = Math.sin(a), dy = -Math.cos(a); P.t(x - dy * 0.9, y + b + dx * 0.9, x + dy * 0.9, y + b - dx * 0.9, x + dx * h, y + b + dy * h, 'c'); P.l(x, y + b, x + dx * h * 0.7, y + b + dy * h * 0.7, 'w', 0.25, true); }
    if (meteor) { for (const [x0, y0, x1, y1] of [[14.0, 9.6, 15.6, 12.6], [15.6, 12.6, 14.6, 15.4], [11.0, 15.6, 13.2, 17.4], [17.6, 11.4, 18.8, 14.4]]) P.l(x0, y0 + b, x1, y1 + b, 'c', 0.45, true); P.flame(16.4, 9.0 + b, 2.4, 3.6 + (f ? 0.6 : 0), 'e', 'c', f); P.flame(18.6, 10.6 + b, 1.8, 2.6 + (f ? 0 : 0.6), 'e', 'c', !f); }
    if (jade) for (const [x, y] of [[15.6, 10.8], [16.6, 15.6]]) { P.curve(x - 1.2, y + b, x, y - 1.4 + b, x + 1.2, y + b, 0.3, 'c', true, 6); P.curve(x - 0.6, y + 0.4 + b, x, y - 0.4 + b, x + 0.6, y + 0.4 + b, 0.25, 'c', true, 4); }
    // 頭：縮在兩肩之間，一道發光的眼縫
    const hx = 8.6, hy = 8.2 + b;
    P.e(hx, hy, 2.6, 2.2, 'a');
    P.r(hx - 2.6, hy - 0.7, 3.8, 0.6, 'b');
    if (H) P.l(hx - 2.0, hy + 0.3, hx - 0.4, hy + 0.3, 'o', 0.35, true); else P.l(hx - 2.0, hy + 0.2, hx - 0.2, hy + 0.2, 'e', 0.5, true);
    if (jade) { P.e(hx + 0.2, hy - 2.0, 1.6, 0.8, 'c'); P.e(hx + 0.2, hy - 2.6, 0.6, 0.6, 'e'); }
    // 近側的肩與手臂：拳頭垂到地上
    const nf = W ? [8.0, 1.4] : A ? [1.6, 20.6] : [3.6, 20.4];
    const ne = W ? [5.0, 6.8] : A ? [3.6, 14.4] : [4.2, 15.0 + b];
    P.l(9.4, 11.6 + b, ne[0], ne[1], 'A', 2.6).l(ne[0], ne[1], nf[0], nf[1], 'A', 2.4);
    P.e(ne[0], ne[1], 1.8, 1.6, 'a');
    P.e(nf[0], nf[1], 2.6, 2.2, 'A');
    P.e(10.4, 10.6 + b, 3.4, 2.8, 'A');
    P.l(8.0, 12.6 + b, 12.6, 12.4 + b, 'b', 0.3, true);
    if (crystal) P.t(9.4, 8.4 + b, 11.4, 8.2 + b, 9.8, 5.2 + b, 'c');
    P.l(nf[0] - 1.8, nf[1] - 0.2, nf[0] + 0.4, nf[1] - 0.4, 'b', 0.3, true).l(nf[0] - 1.6, nf[1] + 0.8, nf[0] + 0.4, nf[1] + 0.6, 'b', 0.3, true);
    if (A) for (const [x0, y0, x1, y1] of [[-0.6, 22.6, -2.6, 21.2], [0.4, 21.0, -1.2, 18.6], [4.4, 23.0, 4.0, 21.6]]) P.l(x0, y0, x1, y1, 'c', 0.35, true);
    if (meteor) for (const [x, y] of (f ? [[20.0, 6.0], [7.0, 4.0], [21.6, 16.0]] : [[19.4, 7.4], [6.4, 5.6], [21.0, 17.6]])) P.d(x, y, 'e', 0.5, 0.5);
  });

  // —— 偃甲傀儡：木頭關節一節一節的機關兵，關節是銅珠，臉是一塊刻著眼的木面，拿著長槍 ——
  MON_DRAW.wood_soldier = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, s = f ? 0.6 : 0;
    const P = humanPose(P0, W, A, H);
    const joint = (x, y, r = 0.95) => P.e(x, y, r, r, 'c');
    // 背上的發條鑰匙
    P.l(14.6, 11.6 + b, 17.4, 11.0 + b, 'c', 0.8); const ky = f ? 0.7 : 1.6; P.e(18.6, 11.0 + b - ky, 1.2, ky, 'c').e(18.6, 11.0 + b + ky, 1.2, ky, 'c'); P.d(18.2, 10.6 + b - ky, 'o', 0.8, 0.8).d(18.2, 10.6 + b + ky, 'o', 0.8, 0.8);
    // 遠側的手
    const fh = W ? [17.0, 7.4] : [16.4, 16.2 + b];
    P.l(14.8, 10.4 + b, 16.2, 13.2 + b, 'b', 1.1).l(16.2, 13.2 + b, fh[0], fh[1], 'b', 1.0); joint(16.2, 13.2 + b, 0.8); P.e(fh[0], fh[1], 0.9, 0.9, 'b');
    // 腿：木頭的大腿、小腿，膝蓋一顆銅珠
    for (const [hx, kx, fx, L] of [[13.6, 14.6, 14.6, 'b'], [10.6, 9.6, 9.2, 'a']]) { P.l(hx, 16.6, kx, 19.0, L, 1.3).l(kx, 19.6, fx, 21.8, L, 1.4); joint(kx, 19.2); P.e(fx - 0.6, 22.3, 1.8, 0.8, L); }
    // 身體：上寬下窄的木胸甲，正中一顆靈石；腰是銅軸，腰下兩片木裙甲
    joint(12.2, 15.0 + b * 0.5, 1.3);
    quad(P, [9.6, 15.8 + b * 0.5], [14.8, 15.8 + b * 0.5], [15.6, 18.6], [9.0, 18.6], 'b'); P.l(12.2, 16.0, 12.2, 18.4, 'o', 0.45, true); P.l(9.2, 18.3, 15.4, 18.3, 'c', 0.5, true);
    quad(P, [8.8, 9.0 + b], [15.4, 9.0 + b], [14.2, 14.6 + b], [10.0, 14.6 + b], 'a');
    P.l(9.4, 13.0 + b, 14.6, 13.0 + b, 'b', 0.5, true); P.r(8.8, 9.0 + b, 6.6, 0.8, 'c');
    P.e(11.6, 11.4 + b, 1.4, 1.4, 'c'); P.e(11.6, 11.4 + b, 0.9, 0.9, 'e', true);
    // 頭：木偶臉，頭上束髻插簪，額前一條銅箍，嘴角兩道活動下巴的縫
    const hx = 11.4, hy = 5.8 + b, jw = W || A ? 0.5 : 0;
    P.r(11.0, 7.8 + b, 1.8, 1.6, 'b');
    P.e(hx, hy + 0.2, 2.8, 2.7, 'y'); P.e(hx + 1.0, hy - 1.2, 2.5, 1.8, 'b'); P.e(hx + 2.0, hy + 0.4, 1.2, 1.8, 'b');
    P.r(hx - 2.7, hy - 1.4, 5.4, 0.8, 'c');
    P.e(hx + 0.8, hy - 3.4, 1.4, 1.2, 'b'); P.l(hx - 1.4, hy - 3.6, hx + 3.2, hy - 3.2, 'c', 0.5);
    if (H) P.l(hx - 2.0, hy + 0.4, hx + 0.6, hy + 0.4, 'o', 0.5, true); else P.d(hx - 2.0, hy, 'e', 0.95, 0.95).d(hx + 0.1, hy, 'e', 0.95, 0.95);
    P.l(hx - 1.7, hy + 1.7, hx - 1.7, hy + 2.9, 'o', 0.35, true).l(hx + 0.4, hy + 1.7, hx + 0.4, hy + 2.9, 'o', 0.35, true); if (jw) P.r(hx - 1.5, hy + 1.6, 1.8, 0.7, 'o', true);
    // 近側的手與長槍
    const nh = W ? [7.8, 6.2] : A ? [4.8, 11.8] : [7.0, 14.8 + b], ne = [(9.4 + nh[0]) / 2 - 0.8, (10.2 + nh[1]) / 2 + 0.6];
    const a = (W ? -100 : A ? -177 : -97) * D2R, dx = Math.cos(a), dy = Math.sin(a), fw = A ? 3.4 : 8.0, x0 = nh[0] - dx * (13.6 - fw), y0 = nh[1] - dy * (13.6 - fw), tx = nh[0] + dx * fw, ty = nh[1] + dy * fw;
    P.l(x0, y0, tx, ty, 'b', 0.75); P.e(tx, ty, 1.0, 1.0, 'c');
    P.t(tx - dy * 1.1, ty + dx * 1.1, tx + dy * 1.1, ty - dx * 1.1, tx + dx * 3.6, ty + dy * 3.6, 'k');
    P.l(9.4, 10.2 + b, ne[0], ne[1], 'a', 1.2).l(ne[0], ne[1], nh[0], nh[1], 'a', 1.1); joint(ne[0], ne[1], 0.85); joint(9.2, 10.0 + b, 1.4); joint(15.2, 10.0 + b, 1.2);
    P.e(nh[0], nh[1], 1.0, 0.9, 'y');
  });

  // —— 回聲傀儡、鐘韻傀儡：桶身的大機關人；回聲傀儡頭上一支大喇叭，鐘韻傀儡背著一排編鐘、手裡一根鐘槌 ——
  MON_DRAW.wood_golem = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, id = idOf(d), chime = id === 'chimepuppet', s = f ? 0.4 : 0;
    const P = A ? tf(P0, 12, 23, 1, -1.6, 0, -0.05) : H ? tf(P0, 12, 23, 1, 1.0, 0, 0.05) : P0;
    // 回聲傀儡背上一只大法螺
    if (!chime) {
      tube(P, 13.0, 8.6 + b, 20.0, 9.0 + b, 21.2, 3.4 + b, 2.6, 0.5, 'c', 16);
      for (const t of [0.35, 0.6, 0.8]) { const p = onQ(13.0, 8.6 + b, 20.0, 9.0 + b, 21.2, 3.4 + b, t), r = 2.6 - t * 2.0; P.l(p.x - p.nx * r, p.y - p.ny * r, p.x + p.nx * r, p.y + p.ny * r, 'b', 0.5, true); }
    }
    // 遠側的手臂
    const ff = W ? [18.6, 4.6] : A ? [12.4, 15.0] : [19.4, 17.2 + b], fe = [(16.6 + ff[0]) / 2 + 1.0, (10.4 + ff[1]) / 2 + 0.4];
    P.l(16.6, 10.4 + b, fe[0], fe[1], 'b', 1.5).l(fe[0], fe[1], ff[0], ff[1], 'b', 1.5); P.e(fe[0], fe[1], 1.1, 1.1, 'c'); P.e(ff[0], ff[1], 1.7, 1.5, 'b');
    // 短腿
    for (const [x, L] of [[15.4, 'b'], [9.8, 'a']]) { P.l(x, 18.0, x - 0.2, 21.4, L, 1.8); P.e(x - 0.2, 19.8, 1.2, 1.0, 'c'); P.e(x - 0.7, 22.4, 2.4, 1.1, L); }
    if (chime) {   // 鐘韻：身體就是一口青銅大鐘，三圈鐘帶、兩排乳釘、鐘口外張
      quad(P, [9.4, 8.2 + b], [15.8, 8.2 + b], [17.4, 17.6 + b], [7.6, 17.6 + b], 'a'); P.e(12.6, 8.6 + b, 3.4, 1.6, 'a');
      quad(P, [7.6, 17.0 + b], [17.4, 17.0 + b], [18.6, 19.2 + b], [6.4, 19.2 + b], 'a');
      P.l(9.2, 10.0 + b, 16.0, 10.0 + b, 'c', 0.8, true); P.l(8.4, 13.8 + b, 16.8, 13.8 + b, 'c', 0.8, true); P.l(6.6, 18.7 + b, 18.4, 18.7 + b, 'c', 0.9, true);
      for (const x of [10.0, 12.2, 14.4]) P.d(x, 11.4 + b, 'c', 0.95, 0.95);
      P.e(12.2, 16.2 + b, 1.5, 1.3, 'b'); P.e(12.2, 16.2 + b, 0.9, 0.8, 'e', true);
    } else {   // 回聲：圓滾滾的木鼓身，胸口一圈一圈的傳聲孔
      P.e(12.6, 13.8 + b, 5.6, 5.4, 'a');
      P.l(8.0, 10.6 + b, 17.2, 10.6 + b, 'b', 0.6, true); P.l(8.0, 17.4 + b, 17.2, 17.4 + b, 'b', 0.6, true);
      P.e(11.4, 14.0 + b, 3.0, 2.8, 'c'); P.e(11.4, 14.0 + b, 2.2, 2.0, 'b', true); P.e(11.4, 14.0 + b, 1.2, 1.1, 'e', true);
    }
    // 頭：扁圓的木頭，前面一道面甲縫，兩點亮眼
    const hx = 10.8, hy = 5.8 + b;
    P.r(10.0, 7.2 + b, 2.4, 1.6, 'b');
    P.e(hx, hy, 3.0, 2.5, 'a'); P.r(hx - 2.8, hy - 0.7, 4.8, 1.5, 'o', true);
    if (H) P.l(hx - 2.0, hy + 0.1, hx + 0.8, hy + 0.1, 'b', 0.5, true); else P.d(hx - 2.1, hy - 0.3, 'e', 0.95, 0.9).d(hx + 0.2, hy - 0.3, 'e', 0.95, 0.9);
    if (chime) { P.r(hx - 2.6, hy - 2.2, 5.4, 0.9, 'c'); P.curve(hx - 1.4, hy - 2.4, hx + 0.2, hy - 6.2, hx + 1.8, hy - 2.4, 0.7, 'c', false, 10); }   // 頭頂一枚鐘鈕
    else { P.r(hx - 2.8, hy - 1.8, 5.8, 0.8, 'c'); P.t(hx - 1.0, hy - 2.2, hx + 1.4, hy - 2.2, hx + 0.6, hy - 4.6, 'b'); }
    // 近側的手臂：鐘韻拿鐘槌，回聲握拳
    const nf = W ? [7.4, 3.2] : A ? [2.6, 13.8] : [4.6, 17.4 + b], ne = W ? [5.0, 7.8] : A ? [5.0, 11.4] : [4.8, 13.4 + b];
    if (chime) { const a = (W ? -70 : A ? -165 : -110) * D2R, dx = Math.cos(a), dy = Math.sin(a), mx = nf[0] + dx * 6.0, my = nf[1] + dy * 6.0; P.l(nf[0] - dx * 2.0, nf[1] - dy * 2.0, mx, my, 'k', 0.8); P.l(mx - dy * 1.8, my + dx * 1.8, mx + dy * 1.8, my - dx * 1.8, 'c', 1.4); }
    P.l(8.2, 10.4 + b, ne[0], ne[1], 'a', 1.7).l(ne[0], ne[1], nf[0], nf[1], 'a', 1.6);
    P.e(8.2, 10.2 + b, 2.0, 1.7, 'c'); P.e(ne[0], ne[1], 1.2, 1.2, 'c'); P.e(nf[0], nf[1], 1.9, 1.7, 'a'); P.l(nf[0] - 1.4, nf[1] + 0.2, nf[0] + 1.2, nf[1] + 0.2, 'b', 0.45, true);
    // 出聲：一圈圈音波往前推
    if (A || W) for (const r of (A ? [1.6, 3.4] : [1.4])) P.curve(hx - 4.0 - r, hy - 2.0 - r * 0.4, hx - 5.6 - r * 1.3, hy + 0.8, hx - 4.0 - r, hy + 3.6 + r * 0.4, 0.55, 'e', true, 10);
  });

  // —— 碎鏡妖：一團碎鏡片拼成的小妖，中間那片鏡子上一隻眼，四周的碎片繞著轉 ——
  MON_DRAW.shard = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, s = f ? 0.6 : 0;
    const P = A ? tf(P0, 12, 12, 1, -1.8, 0.4, -0.12) : H ? tf(P0, 12, 12, 1, 1.0, -0.4, 0.14) : P0;
    const cx = 12.2, cy = 10.8 + b, sp = W ? 1.15 : 1;
    const shard = (x, y, z, a) => { const c = Math.cos(a), n = Math.sin(a), Q = (u, v) => [x + u * c - v * n, y + u * n + v * c]; P.t(...Q(0, -z * 1.9), ...Q(z, z * 0.5), ...Q(-z * 0.9, z * 0.9), 'a'); P.l(...Q(-z * 0.1, -z * 0.9), ...Q(z * 0.1, z * 0.3), 'c', 0.5, true); };
    // 懸在四周的碎鏡片
    for (const [x, y, z, a] of [[-8.2, -5.4, 1.2, -0.5], [7.8, -6.4, 1.3, 0.5], [9.0, 3.4, 1.1, 1.9], [6.0, 9.0, 1.0, 2.6]]) shard(cx + x * sp, cy + y * sp + (x > 0 ? s : -s), z, a + s * 0.2);
    // 底下的鏡鈕和拖著的流蘇
    P.l(cx, cy + 6.4, cx + 0.2, cy + 8.0, 'e', 1.0); P.e(cx + 0.2, cy + 8.4, 1.0, 0.9, 'c');
    P.curve(cx + 0.2, cy + 9.0, cx - 1.2, cy + 10.8, cx + 0.8 + s, cy + 12.8, 0.8, 'e', false, 8).curve(cx + 0.4, cy + 9.0, cx + 2.0, cy + 10.4, cx + 3.4 + s, cy + 12.0, 0.6, 'e', false, 8);
    // 鏡身：菱花鏡，八片花瓣的鏡框，裡面一圈亮邊
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; P.e(cx + Math.cos(a) * 4.7, cy + Math.sin(a) * 4.9, 2.1, 2.1, 'e'); }
    P.e(cx, cy, 5.2, 5.5, 'c'); P.e(cx, cy, 4.5, 4.8, 'a');
    P.t(cx - 3.8, cy - 1.8, cx - 0.2, cy - 4.6, cx - 3.0, cy + 0.8, 'w', true);   // 鏡面的反光
    // 缺角和裂紋
    P.t(cx + 2.2, cy - 5.2, cx + 5.4, cy - 3.4, cx + 1.8, cy - 2.0, 'o');
    P.l(cx + 1.8, cy - 2.0, cx + 3.0, cy + 0.8, 'o', 0.4, true).l(cx + 3.0, cy + 0.8, cx + 1.8, cy + 4.4, 'o', 0.4, true);
    // 鏡裡浮出來的臉
    if (H) P.l(cx - 3.0, cy + 0.2, cx - 1.4, cy + 0.2, 'o', 0.55, true).l(cx + 0.2, cy + 0.2, cx + 1.6, cy + 0.2, 'o', 0.55, true);
    else { P.t(cx - 3.6, cy - 1.0, cx - 0.9, cy + 0.4, cx - 2.4, cy + 1.2, 'e', true); P.t(cx + 2.4, cy - 1.0, cx + 0.1, cy + 0.4, cx + 1.4, cy + 1.2, 'e', true); }
    P.curve(cx - 2.6, cy + 2.2, cx - 0.6, cy + (W || A ? 4.6 : 3.4), cx + 1.4, cy + 2.2, W || A ? 0.8 : 0.5, 'o', true, 10);
    // 兩隻手是大片的碎鏡
    const nh = W ? [cx - 7.4, cy - 5.0] : A ? [cx - 9.2, cy + 0.6] : [cx - 7.6, cy + 4.0];
    shard(nh[0], nh[1], 1.7, W ? -0.6 : A ? -1.6 : -2.3);
    if (A) for (const [x, y] of [[-0.2, 7.6], [0.4, 14.6]]) shard(x, y, 1.1, -1.6);
  });

  // —— 雲靈：一團圓滾滾的雲，有張小臉，捲起來的雲尾巴，底下滴著雨、閃著小電光 ——
  MON_DRAW.cloud = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 12, 1, -2.4, 0.2, -0.1) : H ? tf(P0, 12, 12, 1, 1.0, -0.4, 0.1) : P0;
    const cy = 11.6 + b, puff = W ? 1.12 : 1;
    // 底下的雨與電光
    for (const [x, y] of (f ? [[8.6, 17.6], [12.4, 18.6], [16.0, 17.8], [10.4, 20.4], [14.4, 20.8]] : [[9.4, 18.4], [13.2, 17.8], [16.8, 18.8], [11.2, 21.0], [15.0, 20.2]])) P.l(x, y, x - 0.4, y + 1.2, 'e', 0.3, true);
    if (W || A || f) { P.l(13.0, 16.4, 12.0, 18.4, 'y', 0.4, true); P.l(12.0, 18.4, 13.2, 18.8, 'y', 0.4, true); P.l(13.2, 18.8, 12.2, 20.8, 'y', 0.4, true); }
    // 雲尾巴：往右後方捲起來
    P.curve(17.6, 13.4 + b, 22.4, 12.6 + b, 21.6, 9.0 + b, 1.6, 'a', false, 10);
    P.e(20.6, 8.6 + b, 1.6, 1.4, 'a'); P.e(20.0, 9.4 + b, 0.8, 0.7, 'b');
    // 雲身：一團團
    for (const [x, y, r] of [[8.0, cy + 1.6, 3.0], [12.4, cy + 2.2, 3.6], [16.8, cy + 1.4, 3.0], [10.0, cy - 1.6, 3.4], [14.6, cy - 1.8, 3.6], [12.4, cy - 3.8, 2.8]]) P.e(x, y, r * puff, r * 0.86 * puff, 'a');
    P.e(11.0, cy - 2.6, 3.0, 1.6, 'c', true);
    P.e(12.4, cy + 3.6, 6.4 * puff, 1.0, 'b');
    // 臉
    if (H) { P.l(8.8, cy, 10.0, cy + 0.5, 'o', 0.35, true); P.l(11.6, cy + 0.5, 12.8, cy, 'o', 0.35, true); }
    else { P.e(9.4, cy + 0.2, 0.6, 0.85, 'o', true); P.e(12.2, cy + 0.2, 0.6, 0.85, 'o', true); P.d(9.2, cy - 0.3, 'w', 0.35, 0.35).d(12.0, cy - 0.3, 'w', 0.35, 0.35); }
    P.e(8.2, cy + 1.4, 0.7, 0.4, 'r', true); P.e(13.4, cy + 1.4, 0.7, 0.4, 'r', true);
    if (W || A) P.e(10.8, cy + 1.8, 0.8, 0.7, 'o', true); else P.l(10.2, cy + 1.6, 11.4, cy + 1.6, 'o', 0.3, true);
    if (A) for (const r of [1.6, 3.0]) P.curve(4.6 - r * 0.4, cy - r, 4.0 - r, cy + 0.4, 4.6 - r * 0.4, cy + r, 0.4, 'c', true, 8);
  });

  // —— 熒光菌妖（v119 重畫）：一個會走路的大菌人。寬大的青色菌傘，傘下一圈發光的菌褶，菌柄就是身體，
  //    身上長著小菌菇，兩條菌絲手臂、兩條樹根似的短腿，傘緣垂著發光的菌絲 ——
  function glowShroom(P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 23, 1, -1.6, 0, -0.08) : H ? tf(P0, 12, 23, 1, 0.9, 0, 0.08) : W ? tf(P0, 12, 23, 1, 0.2, -0.3, 0.03) : P0;
    // 腿：兩截樹根，腳下拖著細根
    for (const [hx, kx, fx, L] of [[13.8, 15.2, 15.8, 'g'], [10.4, 9.6, 8.4, 'k']]) {
      P.l(hx, 18.6, kx, 21.0, L, 1.7).l(kx, 21.0, fx, 22.6, L, 1.4);
      P.e(fx, 22.9, 1.6, 0.6, L);
      for (const d of [-1, 1]) P.l(fx + d * 0.8, 23.0, fx + d * 2.0, 23.4, 'g', 0.3);
    }
    // 遠側的手：一束菌絲
    const fh = W ? [19.4, 6.4] : A ? [17.4, 13.0] : [18.6, 15.6 + b];
    P.curve(15.0, 13.6 + b, 17.6, 12.6 + b, fh[0], fh[1], 0.9, 'g', false, 10);
    for (const dy of [-0.8, 0, 0.8]) P.l(fh[0], fh[1], fh[0] + 1.4, fh[1] + dy + 0.6, 'v', 0.3, true);
    // 身體：粗菌柄，下寬上窄，有直紋
    P.t(9.0, 11.0 + b, 15.4, 11.0 + b, 16.0, 19.6, 'k').t(9.0, 11.0 + b, 16.0, 19.6, 8.2, 19.6, 'k');
    P.e(12.1, 19.2, 4.0, 1.6, 'k');
    P.l(14.6, 11.6 + b, 15.4, 19.2, 'g', 0.9, true);
    for (const x of [10.0, 11.6, 13.2]) P.l(x, 12.0 + b, x - 0.3, 19.0, 'g', 0.2, true);
    // 臉：一雙發光的眼、一張歪嘴
    if (H) { P.l(9.6, 14.2 + b, 11.0, 14.6 + b, 'n', 0.4, true); P.l(12.4, 14.6 + b, 13.8, 14.2 + b, 'n', 0.4, true); }
    else {
      P.e(10.3, 14.4 + b, 1.0, 1.15, 'n', true).e(13.2, 14.4 + b, 1.0, 1.15, 'n', true);
      P.e(10.4, 14.5 + b, 0.6, 0.75, 'e', true).e(13.3, 14.5 + b, 0.6, 0.75, 'e', true); P.d(10.2, 14.1 + b, 'w', 0.3, 0.3).d(13.1, 14.1 + b, 'w', 0.3, 0.3);
    }
    if (A || W) P.e(11.6, 16.8 + b, 1.3, 0.8, 'm', true); else P.l(10.4, 16.6 + b, 12.8, 16.9 + b, 'm', 0.35, true);
    // 身上長的小菌菇
    for (const [x, y, r] of [[9.0, 17.4, 1.0], [15.2, 16.0, 0.8], [8.6, 13.0, 0.7]]) { P.l(x, y + b, x - 0.2, y - 0.9 + b, 'k', 0.35); P.e(x - 0.2, y - 1.0 + b, r, r * 0.6, 'a'); P.d(x - 0.4, y - 1.2 + b, 'q', 0.3, 0.3); }
    // 菌傘：寬大的青色傘，傘下一圈發光的菌褶
    const lean = A ? -0.8 : H ? 0.5 : 0, puff = W ? 0.8 : 0;
    const cx = 12.0 + lean, cy = 8.0 + b - puff * 0.6, rx = 10.0 + puff, ry = 5.4 + puff * 0.6;
    P.e(cx, cy, rx, ry, 'a');
    P.t(cx - rx, cy + 0.4, cx - rx + 2.2, cy + 0.6, cx - rx - 0.4, cy + 2.4, 'a').t(cx + rx, cy + 0.4, cx + rx - 2.2, cy + 0.6, cx + rx + 0.4, cy + 2.4, 'a');   // 往下捲的傘緣
    // 傘底：看得到的菌褶，一條條發光
    P.e(cx, cy + ry * 0.58, rx * 0.9, ry * 0.36, 'n');
    for (let i = 0; i < 11; i++) { const x = cx - rx * 0.82 + i * rx * 1.64 / 10; P.l(cx, cy + ry * 0.42, x, cy + ry * 0.86, 'v', 0.2, true); }
    P.e(cx - 2.6, cy - 2.4, rx * 0.42, ry * 0.3, 'A', true);
    for (const [dx, dy, r] of [[-5.6, -0.4, 1.0], [-1.6, -3.4, 1.2], [3.0, -2.6, 1.0], [6.4, -0.2, 0.8], [-3.4, 1.4, 0.6], [1.0, -0.2, 0.9], [4.6, 1.6, 0.6]]) { P.e(cx + dx, cy + dy, r, r * 0.8, 'q', true); P.d(cx + dx - r * 0.4, cy + dy - r * 0.4, 'w', 0.35, 0.3); }
    // 傘頂又冒出兩朵小的
    for (const [dx, dy, h, r] of [[-4.6, 0.9, 1.2, 1.5], [4.2, 1.1, 1.0, 1.2], [-0.8, 0.2, 1.5, 1.1]]) { const x = cx + dx, y = cy - ry + dy; P.l(x, y + 0.6, x + 0.1, y - h, 'k', 0.7); P.e(x + 0.1, y - h, r, r * 0.65, 'a'); P.e(x - r * 0.25, y - h - r * 0.25, r * 0.45, r * 0.25, 'A', true); P.d(x + r * 0.3, y - h, 'q', 0.35, 0.35); }
    // 傘緣垂下的發光菌絲
    for (let i = 0; i < 8; i++) { const x = cx - rx + 1.2 + i * (rx * 2 - 2.4) / 7, s2 = ((i + (f ? 1 : 0)) % 2 ? 0.5 : -0.5), len = 1.8 + ((i * 5) % 3) * 1.0; if (x > 8.4 && x < 15.8) continue; P.l(x, cy + 2.8, x + s2, cy + 2.8 + len, 'v', 0.3, true); P.d(x + s2 - 0.2, cy + 2.8 + len, 'q', 0.5, 0.5); }
    // 近側的手
    const nh = W ? [4.4, 6.0] : A ? [1.4, 13.6] : [5.4, 16.0 + b];
    P.curve(9.4, 13.4 + b, 6.6, 12.8 + b, nh[0], nh[1], 1.0, 'k', false, 10);
    for (const dy of [-0.9, 0, 0.9]) P.l(nh[0], nh[1], nh[0] - 1.6, nh[1] + dy + 0.4, 'v', 0.32, true);
    // 孢子
    if (W) for (const [x, y] of [[cx - 6, cy - 7], [cx, cy - 8.4], [cx + 5, cy - 7.2], [cx - 2.6, cy - 9.8], [cx + 2.8, cy - 10.4]]) P.d(x, y - (f ? 0.6 : 0), 'q', 0.6, 0.6);
    if (A) for (const [x, y, r] of [[0.0, 11.6, 0.8], [-0.8, 14.2, 0.7], [0.8, 16.4, 0.6], [-1.6, 12.4, 0.5]]) P.e(x, y, r, r, 'q', true);
    if (!W && !A) for (const [x, y] of (f ? [[2.6, 13.0], [21.6, 12.0]] : [[3.0, 12.0], [21.0, 13.0]])) P.d(x, y, 'q', 0.5, 0.5);
  }
  // —— 迷魂菇（v119 重畫）：一朵高高的紫色鐘形菇，傘下垂著一圈網紗似的菌裙，菌柄上一張臉，
  //    兩隻眼睛是會轉的漩渦，腳邊冒出幾朵小菇，四周飄著迷魂的紫霧 ——
  function veilShroom(P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const P = A ? tf(P0, 12, 23, 1, -1.6, 0, -0.08) : H ? tf(P0, 12, 23, 1, 0.9, 0, 0.08) : W ? tf(P0, 12, 23, 1, 0.2, -0.3, 0.03) : P0;
    // 腳邊的小菇
    for (const [x, h, r, L] of [[4.4, 3.6, 2.2, 'b'], [6.8, 2.2, 1.4, 'a'], [19.4, 4.4, 2.6, 'b'], [17.0, 2.0, 1.2, 'a']]) {
      P.l(x, 23.0, x + (x < 12 ? -0.2 : 0.2), 23.0 - h, 'k', 0.7);
      P.e(x, 23.0 - h, r, r * 0.7, L); P.d(x - r * 0.4, 22.8 - h - r * 0.3, 'w', 0.4, 0.35);
    }
    // 菌柄：細長，往上收
    const lean = A ? -0.9 : H ? 0.6 : 0;
    P.t(9.4 + lean, 9.0 + b, 14.6 + lean, 9.0 + b, 14.4, 22.6, 'k').t(9.4 + lean, 9.0 + b, 14.4, 22.6, 9.8, 22.6, 'k');
    P.e(12.1, 22.6, 3.0, 0.9, 'k');
    P.l(13.4 + lean, 9.6 + b, 14.0, 22.2, 'g', 0.6, true);
    // 網紗似的菌裙：從傘下垂到小腿
    const sk = W ? 0.6 : 0, hem = 20.6 + (f ? 0.3 : 0);
    P.e(12.1 + lean * 0.7, 15.0 + b, 2.9, 0.7, 'w');   // 菌環
    for (let i = 0; i <= 8; i++) { const t = i / 8, x0 = 9.4 + lean * 0.7 + t * 5.4, x1 = 6.6 - sk + t * (10.8 + sk * 2); P.l(x0, 15.0 + b, x1, hem + (i % 2) * 0.4, 'w', 0.22, true); }
    for (let r = 0; r < 3; r++) { const y = 16.6 + r * 1.4 + b * (1 - r / 3), t = (y - 15.0) / (hem - 15.0), xl = 9.4 + (6.6 - sk - 9.4) * t, xr = 14.8 + (17.4 + sk - 14.8) * t; P.curve(xl, y, (xl + xr) / 2, y + 0.6, xr, y, 0.22, 'w', true, 10); }
    // 臉：漩渦眼
    const fy = 11.6 + b, fx = 12.0 + lean * 0.8;
    if (H) { P.l(fx - 1.8, fy, fx - 0.6, fy + 0.2, 'o', 0.35, true); P.l(fx + 0.6, fy + 0.2, fx + 1.8, fy, 'o', 0.35, true); }
    else for (const ex of [fx - 1.2, fx + 1.2]) {
      P.e(ex, fy, 1.05, 1.05, 'm', true);
      for (let k = 0; k < 7; k++) { const a = k * 0.9 + (f ? 1.0 : 0) + (W ? 2 : 0), r = 0.12 + k * 0.13; P.d(ex + Math.cos(a) * r - 0.15, fy + Math.sin(a) * r - 0.15, k % 2 ? 'v' : 'e', 0.3, 0.3); }
    }
    if (A || W) P.e(fx, fy + 2.0, 0.7, 0.55, 'm', true); else P.curve(fx - 0.8, fy + 1.7, fx, fy + 2.2, fx + 0.8, fy + 1.7, 0.25, 'm', true, 6);
    // 鐘形菌傘：高高的，傘緣往下垂
    const cx = 12.0 + lean, cy = 6.0 + b - (W ? 0.6 : 0);
    P.e(cx, cy + 3.4, 6.4, 1.2, 'b');
    P.e(cx, cy + 0.6, 6.6, 3.8, 'a').e(cx, cy - 2.2, 4.6, 3.0, 'a').e(cx + 0.3, cy - 4.4, 2.4, 1.8, 'a');
    P.t(cx - 6.6, cy + 0.6, cx - 4.8, cy + 2.8, cx - 7.2, cy + 4.2, 'a').t(cx + 6.6, cy + 0.6, cx + 4.8, cy + 2.8, cx + 7.2, cy + 4.2, 'a');
    P.e(cx - 2.2, cy - 2.6, 1.6, 1.2, 'A', true);
    for (const [dx, dy, r] of [[-4.4, 0.6, 0.9], [-1.6, -2.4, 1.0], [1.8, -3.6, 0.8], [3.8, -0.6, 1.0], [-0.6, 1.4, 0.6], [5.4, 2.0, 0.5], [0.4, -5.0, 0.6]]) P.e(cx + dx, cy + dy, r, r * 0.8, 'w', true);
    // 紫霧：一團一團，霧裡打轉
    const fog = W ? [[3.0, 6.0, 2.2], [21.0, 7.0, 2.4], [12.0, -1.0, 2.0]] : A ? [[1.2, 11.0, 2.6], [3.4, 15.0, 2.0], [0.0, 16.8, 1.6]] : [[3.0 + (f ? 0.6 : 0), 12.4, 1.6], [21.0 - (f ? 0.6 : 0), 13.6, 1.6]];
    for (const [x, y, r] of fog) { P.e(x, y, r, r * 0.6, 'q', true); P.e(x + r * 0.6, y - r * 0.3, r * 0.6, r * 0.4, 'q', true); P.curve(x - r * 0.4, y, x, y - r * 0.5, x + r * 0.4, y, 0.2, 'v', true, 6); }
  }
  // 一片花瓣：從 bx,by 往 ang 方向長 len，最寬 w；L 主色、Lt 瓣尖的顏色、vein 中間的脈
  function petal(P, bx, by, ang, len, w, L, Lt, vein) {
    const a = ang * D2R, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    const mx = bx + dx * len * 0.5, my = by + dy * len * 0.5, tx = bx + dx * len, ty = by + dy * len;
    P.t(bx, by, mx + nx * w, my + ny * w, mx - nx * w, my - ny * w, L);
    P.t(tx, ty, mx + nx * w, my + ny * w, mx - nx * w, my - ny * w, L);
    P.e(mx, my, w * 0.92, w * 0.92, L);
    if (Lt) P.t(tx, ty, bx + dx * len * 0.72 + nx * w * 0.55, by + dy * len * 0.72 + ny * w * 0.55, bx + dx * len * 0.72 - nx * w * 0.55, by + dy * len * 0.72 - ny * w * 0.55, Lt);
    if (vein) P.l(bx + dx * 0.6, by + dy * 0.6, bx + dx * len * 0.8, by + dy * len * 0.8, vein, 0.2, true);
  }
  // —— 地心火蓮、寒髓雪蓮（v119 重畫）：一池岩漿／冰水裡長出一朵大蓮花，粗莖上開著層層花瓣，
  //    花心的蓮蓬上一隻眼睛；池裡兩條根鬚像手臂一樣甩動。火蓮花心燒著地火、瓣尖帶火；雪蓮的花瓣是冰刃 ——
  function lotusBeast(P0, f, pose, fire) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const op = W ? 1 : A ? 1.4 : H ? -0.5 : (f ? 0.25 : 0);
    // 池子
    P0.e(12.0, 22.4, 11.4, 1.7, 'n');
    P0.e(12.0, 22.0, 10.6, 1.1, 'k');
    for (const [x0, x1] of [[3.4, 7.4], [9.6, 14.8], [16.8, 20.8]]) P0.l(x0, 22.1, x1, 21.9, 'q', 0.22, true);
    // 兩片蓮葉
    for (const [x, y, r, s] of [[4.6, 21.0, 3.6, -1], [19.6, 21.2, 3.8, 1]]) {
      P0.e(x, y, r, r * 0.34, 'g'); P0.t(x, y, x + s * r, y - 0.3, x + s * r, y + 0.4, 'k');
      for (const a of [-160, -120, -60, -20]) P0.l(x, y, x + Math.cos(a * D2R) * r * 0.85, y + Math.sin(a * D2R) * r * 0.3 + 0.1, 'v', 0.18, true);
    }
    const P = A ? tf(P0, 12, 22, 1, -1.4, 0, -0.08) : H ? tf(P0, 12, 22, 1, 0.8, 0, 0.07) : W ? tf(P0, 12, 22, 1, 0, -0.4, 0) : P0;
    // 根鬚手臂：從池裡伸出來，末端一顆花苞
    const arms = A ? [[[9.0, 21.6], [2.0, 14.0], [-1.6, 15.4]], [[15.0, 21.6], [20.4, 16.0], [21.2, 12.6]]]
      : W ? [[[9.0, 21.6], [4.0, 14.0], [4.4, 9.6]], [[15.0, 21.6], [20.0, 14.0], [19.6, 9.6]]]
      : [[[9.0, 21.6], [3.6, 18.0], [3.4, 14.4 + b]], [[15.0, 21.6], [20.4, 18.0], [20.6, 14.8 + b]]];
    for (const [s0, c0, e0] of arms) { P.curve(s0[0], s0[1], c0[0], c0[1], e0[0], e0[1], 0.75, 'g', false, 14); P.e(e0[0], e0[1], 0.9, 1.2, 'b'); P.t(e0[0] - 0.7, e0[1] - 0.6, e0[0] + 0.7, e0[1] - 0.6, e0[0], e0[1] - 2.0, 'a'); }
    // 粗莖，上面長著刺
    P.curve(12.4, 22.0, 13.2, 17.0, 12.0, 12.4 + b, 1.6, 'g', false, 14);
    for (const [x, y, s] of [[12.9, 18.6, 1], [12.4, 16.0, -1], [12.9, 14.0, 1]]) P.t(x, y, x, y + 0.7, x + s * 1.0, y - 0.2, 'g');
    // 花：後層花瓣（深色、張得最開）
    const cx = 12.0, cy = 10.6 + b;
    const tips = [];
    for (const a0 of [-172, -150, -126, -102, -78, -54, -30, -8]) { const a = a0 + (a0 < -90 ? -op * 8 : op * 8), len = 8.6 + op * 0.6; petal(P, cx, cy + 1.2, a, len, 1.8, 'b', fire ? 'q' : 'w'); tips.push([cx + Math.cos(a * D2R) * len, cy + 1.2 + Math.sin(a * D2R) * len]); }
    // 中層花瓣
    for (const a0 of [-150, -122, -96, -72, -46]) { const a = a0 + (a0 < -90 ? -op * 5 : a0 > -90 ? op * 5 : 0); petal(P, cx, cy + 0.6, a, 7.0 + op * 0.4, 1.65, 'a', fire ? 'q' : 'w', 'w'); }
    // 前層：往外捲的三片，擋住花心下半
    for (const a of [-188, -16, 160, 20]) petal(P, cx, cy + 1.6, a, 4.6, 1.3, 'a', null, 'b');
    petal(P, cx - 0.3, cy + 1.2, 168, 4.2, 1.4, 'a', fire ? 'q' : 'w');
    petal(P, cx + 0.3, cy + 1.2, 12, 4.2, 1.4, 'a', fire ? 'q' : 'w');
    // 花心：蓮蓬上一隻眼睛
    P.e(cx, cy - 0.2, 2.6, 1.9, 'y');
    for (const [dx, dy] of [[-1.6, -0.6], [1.6, -0.6], [-1.2, 0.9], [1.2, 0.9], [0, 1.3]]) P.d(cx + dx - 0.2, cy + dy - 0.2, 'b', 0.4, 0.4);
    if (H) P.l(cx - 1.0, cy - 0.2, cx + 1.0, cy - 0.2, 'o', 0.4, true);
    else { P.e(cx, cy - 0.3, 1.05, 0.95, 'e', true); P.e(cx + (A ? -0.3 : 0), cy - 0.2, 0.42, 0.8, 'o', true); P.d(cx - 0.55, cy - 0.85, 'w', 0.35, 0.35); }
    if (fire) {
      P.flame(cx, cy - 1.6, 2.4, 3.2 + (W ? 1.8 : 0) + (f ? 0.4 : 0), 'w', 'q', f);
      for (const i of [1, 3, 4, 6]) P.flame(tips[i][0], tips[i][1] + 0.4, 0.8, 1.5, null, 'q', f);   // 瓣尖的火
      if (A) for (const [x, y] of [[1.4, 9.0], [-0.4, 11.6], [2.6, 12.8]]) P.flame(x, y, 1.6, 2.4, 'w', 'q', f);
      for (const [x, y] of (f ? [[1.6, 18.6], [22.0, 17.6], [7.0, 20.0]] : [[2.4, 17.8], [21.4, 18.8], [16.6, 20.2]])) P0.d(x, y, 'q', 0.5, 0.5);
    } else {
      for (const [x, y] of [[cx - 7.0, cy - 7.4], [cx + 6.6, cy - 6.8], [cx, cy - 10.0]]) { const yy = y - (f ? 0.4 : 0); P.l(x - 0.7, yy, x + 0.7, yy, 'q', 0.25, true).l(x, yy - 0.7, x, yy + 0.7, 'q', 0.25, true).l(x - 0.45, yy - 0.45, x + 0.45, yy + 0.45, 'q', 0.2, true); }
      if (A) for (const [x, y, s] of [[1.2, 8.4, 1], [-0.6, 11.2, 1], [1.8, 13.4, -1]]) P.t(x, y, x + 2.8, y - 0.6 * s, x + 2.6, y + 0.6 * s, 'w');
      if (W) for (const [x, y] of [[3, 4], [21, 5], [7, 1], [17, 1.4]]) P.t(x - 0.4, y, x + 0.4, y, x, y - 1.0, 'q').t(x - 0.4, y, x + 0.4, y, x, y + 1.0, 'q');
    }
  }
  // —— 藤與樹精（纏魂藤、竹精、蟠桃樹精）——
  MON_DRAW.plant = posed(function (P0, f, pose, d) {
    const { W, A, H, br } = poseOf(pose, f), b = br, id = idOf(d), sw = f ? 0.6 : -0.3;
    const P = A ? tf(P0, 12, 23, 1, -1.8, 0, -0.08) : H ? tf(P0, 12, 23, 1, 1.0, 0, 0.07) : W ? tf(P0, 12, 23, 1, 0.4, 0, 0.04) : P0;
    // v119：熒光菌妖、迷魂菇、地心火蓮、寒髓雪蓮有自己的畫法（在 MON_DRAW.plant 前面）
    if (id === 'lizard') return glowShroom(P0, f, pose);
    if (id === 'wildfox') return veilShroom(P0, f, pose);
    if (id === 'veindrake' || id === 'snowfox') return lotusBeast(P0, f, pose, id === 'veindrake');
    if (id === 'bamboospirit' || id === 'swordbamboo') {   // 竹精：竹節身子的小仙，頭上一叢竹葉，披著竹葉蓑衣
      const leaf = (x, y, a, l, L) => { const dx = Math.cos(a * D2R), dy = Math.sin(a * D2R), mx = x + dx * l * 0.4, my = y + dy * l * 0.4; P.t(x, y, mx - dy * 0.95, my + dx * 0.95, x + dx * l, y + dy * l, L); P.t(x, y, mx + dy * 0.95, my - dx * 0.95, x + dx * l, y + dy * l, L); };
      for (const [x0, x1, L] of [[13.6, 14.4, 'b'], [10.8, 10.2, 'a']]) { P.l(x0, 17.6, x1, 21.8, L, 1.2); P.e(x1 - 0.4, 22.3, 1.6, 0.7, L); }
      // 背後的長葉
      for (const [a, l] of [[-20, 6.4], [8, 6.0], [36, 6.4]]) leaf(14.0, 11.6 + b, a + sw * 4, l, 'b');
      // 身子：一節竹筒，竹節鼓出來
      P.r(9.8, 10.4 + b, 5.0, 7.6, 'a'); P.r(9.4, 13.8 + b, 5.8, 0.9, 'b'); P.l(10.6, 11.4 + b, 10.6, 13.0 + b, 'w', 0.5, true).l(10.6, 15.4 + b, 10.6, 17.0 + b, 'w', 0.5, true);
      for (const [x, a] of [[9.6, 122], [11.4, 104], [13.2, 82], [15.0, 60]]) leaf(x, 16.4 + b, a + sw * 3, 4.4, x < 12 ? 'a' : 'b');
      // 頭：竹筒臉
      P.r(9.2, 5.0 + b, 5.8, 5.4, 'a'); P.r(8.8, 9.8 + b, 6.6, 0.9, 'b'); P.r(8.8, 4.6 + b, 6.6, 0.8, 'b');
      for (const [a, l, L] of [[-164, 5.6, 'b'], [-16, 5.8, 'b'], [-136, 6.0, 'a'], [-44, 6.2, 'a'], [-90, 5.8, 'a'], [-112, 4.4, 'b'], [-66, 4.6, 'b']]) leaf(12.0, 5.2 + b, a + (a > -90 ? sw * 5 : 0), l, L);
      if (H) P.l(9.6, 7.6 + b, 10.8, 7.6 + b, 'o', 0.5, true).l(12.2, 7.6 + b, 13.4, 7.6 + b, 'o', 0.5, true); else P.d(9.8, 6.9 + b, 'o', 0.95, 1.3).d(12.2, 6.9 + b, 'o', 0.95, 1.3).d(9.8, 6.9 + b, 'e', 0.8, 0.6).d(12.2, 6.9 + b, 'e', 0.8, 0.6);
      if (W || A) P.e(11.4, 9.0 + b, 0.8, 0.5, 'o', true); else P.d(11.0, 8.7 + b, 'r', 0.9, 0.5);
      // 細竹手臂，手掌是兩片葉
      const fh = W ? [17.2, 4.6] : [17.4, 14.2 + b], nh = W ? [6.4, 4.0] : A ? [3.8, 11.8] : [6.0, 14.4 + b];
      P.l(14.6, 11.6 + b, fh[0], fh[1], 'b', 0.8); leaf(fh[0], fh[1], W ? -40 : 30, 3.4, 'a');
      P.l(9.8, 11.6 + b, nh[0], nh[1], 'a', 0.95); leaf(nh[0], nh[1], W ? -130 : A ? 176 : 150, 3.8, 'a'); leaf(nh[0], nh[1], W ? -90 : A ? 140 : 100, 3.0, 'b');
      if (A) for (const [x, y] of [[-0.2, 8.6], [0.6, 15.0]]) leaf(x + 2.4, y, 180, 3.4, 'a');
      return;
    }
    if (id === 'peachspirit') {   // 蟠桃樹精：樹幹身子上一張臉，樹冠開滿桃花、結著桃子
      for (const [x0, y0, x1, y1] of [[10.0, 21.6, 6.6, 23.0], [14.0, 21.6, 17.6, 23.0], [12.0, 22.0, 12.4, 23.2]]) P.l(x0, y0, x1, y1, 'b', 1.0);
      quad(P, [9.6, 12.0 + b], [14.6, 12.0 + b], [15.2, 22.0], [9.0, 22.0], 'b');
      P.l(11.0, 13.0 + b, 10.6, 21.4, 'o', 0.25, true).l(13.6, 13.4 + b, 14.0, 21.2, 'o', 0.25, true);
      if (H) P.l(10.2, 16.0 + b, 11.6, 16.2 + b, 'o', 0.35, true); else { P.e(10.6, 16.0 + b, 0.55, 0.7, 'e', true); P.e(12.8, 16.0 + b, 0.55, 0.7, 'e', true); }
      P.e(11.6, 18.0 + b, W || A ? 0.8 : 0.6, W || A ? 0.6 : 0.3, 'o', true);
      // 樹枝手臂
      const fh = W ? [18.6, 5.4] : [18.4, 13.6 + b], nh = W ? [5.6, 5.4] : A ? [2.0, 12.6] : [5.4, 14.4 + b];
      P.l(14.6, 14.4 + b, fh[0], fh[1], 'b', 0.8); P.l(9.6, 14.4 + b, nh[0], nh[1], 'b', 0.9);
      for (const h of [fh, nh]) { P.l(h[0], h[1], h[0] + (h === fh ? 1.2 : -1.2), h[1] - 1.0, 'b', 0.4); P.e(h[0], h[1], 1.0, 0.9, 'a'); }
      // 樹冠
      for (const [x, y, r] of [[8.4, 9.0, 3.0], [12.4, 7.4, 3.8], [16.4, 9.0, 3.0], [10.4, 4.6, 2.8], [14.4, 4.6, 2.8], [12.4, 10.6, 3.0]]) P.e(x, y + b, r, r * 0.85, 'a');
      P.e(11.0, 5.6 + b, 2.6, 1.2, 'w', true);
      for (const [x, y] of [[9.0, 6.6], [14.6, 6.0], [11.0, 9.6], [16.6, 9.6], [12.6, 3.2]]) P.d(x, y + b, 'w', 0.5, 0.5);
      for (const [x, y] of [[8.6, 11.4], [15.8, 11.6], [12.6, 12.4]]) { P.e(x, y + b, 1.0, 1.0, 'y'); P.d(x - 0.4, y - 0.4 + b, 'w', 0.4, 0.4); P.t(x, y - 0.9 + b, x + 0.9, y - 1.4 + b, x + 0.3, y - 0.6 + b, 'e'); }
      for (const [x, y] of (f ? [[4.0, 4.0], [20.6, 7.0], [5.0, 16.4]] : [[4.6, 5.4], [20.0, 5.6], [4.4, 15.0]])) P.d(x, y, 'a', 0.5, 0.5);
      return;
    }
    // 纏魂藤：一團扭動的藤，頂上一朵張嘴的花苞，花心一隻紅眼
    for (let i = 0; i < 5; i++) { const x0 = 7.6 + i * 2.4, s = ((f ? 1 : 0) + i) % 2 ? 1 : -1; P.curve(x0, 23.0, x0 + s * 2.4, 19.0, x0 - s * 0.8 + (i - 2) * 0.6, 15.0, 1.1 - (i % 2) * 0.2, i % 2 ? 'b' : 'a', false, 10); }
    // 觸鬚
    const tips = W ? [[3.0, 6.0], [21.0, 5.0]] : A ? [[-1.0, 12.0], [2.0, 17.0]] : [[4.0, 12.0 + sw], [20.6, 11.0 - sw]];
    P.curve(10.0, 15.6, 5.4, 15.4, tips[0][0], tips[0][1], 0.7, 'a', false, 12);
    P.curve(14.6, 15.4, 19.6, 16.4, tips[1][0], tips[1][1], 0.7, 'a', false, 12);
    for (const [x, y] of tips) P.e(x, y, 0.7, 0.7, 'e');
    P.curve(12.0, 16.0, 13.6, 12.0, 12.0, 9.6 + b, 1.4, 'a', false, 10);
    for (const [x, y, s] of [[13.4, 13.4, 1], [10.6, 18.0, -1], [15.4, 19.0, 1]]) P.t(x, y, x + s * 2.2, y - 1.2, x + s * 0.8, y + 0.8, 'a');
    // 花苞頭：張開的花瓣，花心一隻紅眼
    const hx = 11.4, hy = 7.4 + b, op = W ? 1.4 : A ? 1.2 : 0.6 + (f ? 0.2 : 0);
    for (let i = 0; i < 5; i++) { const a = (-90 + (i - 2) * (36 + op * 10)) * D2R; P.t(hx - Math.sin(a) * 1.4, hy + Math.cos(a) * 1.4, hx + Math.sin(a) * 1.4, hy - Math.cos(a) * 1.4, hx + Math.cos(a) * (4.0 + op), hy + Math.sin(a) * (3.6 + op), 'r'); }
    P.e(hx, hy + 0.6, 2.6, 2.2, 'r');
    P.e(hx, hy + 0.4, 1.8, 1.5, 'm');
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; P.t(hx + Math.cos(a) * 1.8 - 0.3, hy + 0.4 + Math.sin(a) * 1.5, hx + Math.cos(a) * 1.8 + 0.3, hy + 0.4 + Math.sin(a) * 1.5, hx + Math.cos(a) * 1.0, hy + 0.4 + Math.sin(a) * 0.8, 'w', true); }
    if (H) P.l(hx - 0.8, hy + 0.4, hx + 0.8, hy + 0.4, 'e', 0.35, true); else { P.e(hx, hy + 0.4, 0.8, 0.8, 'e', true); P.d(hx - 0.3, hy + 0.1, 'w', 0.35, 0.35); }
  });

  // v119：地脈蜥改成熒光菌妖、山野靈狐改成迷魂菇，改用植物的畫法（代號照舊，存檔和圖鑑紀錄不用動；速度照 spr 不變）
  Object.assign(MON_FORM, { lizard: 'plant', wildfox: 'plant' });

  // ---------- 顏色（新畫法要用到、原本調色盤沒有的顏色）----------
  const all = () => Object.assign({}, typeof FINAL_ENEMIES !== 'undefined' ? FINAL_ENEMIES : {}, ENEMIES);
  const addPal = (form, fn) => { const A = all(); for (const id in A) if (MonArt.formOf(id) === form && A[id].pal) { const p = A[id].pal, o = fn(p, A[id]); for (const k in o) if (!p[k]) p[k] = o[k]; } };
  const MOUTH = '#4a0c14';
  addPal('rat', () => ({ m: MOUTH }));
  addPal('cograt', () => ({ m: MOUTH, y: '#dca840', q: '#7c5824', s: '#e4cc94', k: '#4c3c2c', r: '#c8402c' }));
  addPal('mechbird', () => ({ m: MOUTH, q: '#8c6420', s: '#f0dca8', k: '#3c2c1c', 1: '#c8a060', 2: '#8a6a40' }));
  addPal('swordwisp', () => ({ b: '#78b0f0', d: '#3c6cc0', i: '#a8f0ff', y: '#d0a048', h: '#ffe8a0', r: '#b83848' }));
  addPal('dog', () => ({ m: MOUTH }));
  addPal('fox', () => ({ m: MOUTH }));
  addPal('tanuki', () => ({ m: MOUTH, g: '#5aa040' }));
  addPal('rabbit', () => ({ p: '#ffb0c8', g: '#7ad0b0', k: '#c8a070' }));
  addPal('horse', () => ({ m: MOUTH, k: '#c89a48', j: '#6a4818', r: '#b02818', q: '#fff4b0' }));
  addPal('crane', () => ({ n: '#2e2430', q: '#ffb8c8' }));
  addPal('bat', () => ({ r: '#a04a6a', m: MOUTH }));
  addPal('lizard', () => ({ m: MOUTH, r: '#e04060', k: '#e8dcc0', q: '#ffb030' }));
  addPal('crab', () => ({ w: '#fff0f4', m: MOUTH }));
  addPal('scorpion', () => ({ w: '#f4e0ff' }));
  addPal('bug', () => ({ w: '#e0e0f0', k: '#c8c8d8' }));
  addPal('spider', () => ({ m: MOUTH }));
  addPal('carp', () => ({ m: MOUTH, n: '#8ac8f0', v: '#e8f8ff' }));
  addPal('eel', () => ({ m: '#2a0810', t: '#f0f0e8', n: '#4a9ab8' }));
  addPal('angler', () => ({ m: '#0a0204', t: '#e8f0f0', c: '#3a6a8a' }));
  addPal('jelly', () => ({ b: '#4a5ad8' }));
  addPal('clockturtle', () => ({ k: '#806030', m: MOUTH }));
  addPal('zombie', () => ({ q: '#f0d050' }));
  addPal('skeleton', () => ({ k: '#7a7a82', y: '#d0d8e0', r: '#6a2a2a', g: '#3a8a5a', j: '#6a4a2a' }));
  addPal('swordsman', () => ({ w: '#ffffff' }));
  addPal('soldier', () => ({ r: '#c02a2a', w: '#ffffff' }));
  addPal('golem', () => ({ w: '#ffffff' }));
  addPal('wood_soldier', () => ({ k: '#d8dce8', w: '#ffffff' }));
  addPal('wood_golem', () => ({ k: '#3a2a18', w: '#ffffff' }));
  addPal('shard', () => ({}));
  addPal('cloud', () => ({ b: '#b8c8e8', r: '#ffb0c0', y: '#ffe060' }));
  addPal('plant', () => ({ r: '#c03050', m: '#3a0a14', y: '#ffb0a0' }));

  // ---------- 大小、細節疊圖、材質 ----------
  Object.assign(SIZE58, { rat: 52, rabbit: 48, fox: 58, tanuki: 58, dog: 64, horse: 76, bird: 62, crane: 70, crow: 58, bat: 56, moth: 64, lizard: 64, crab: 60, scorpion: 62, bug: 56, spider: 66, carp: 60, eel: 70, angler: 60, jelly: 58, clockturtle: 72, zombie: 62, skeleton: 62, ghost: 62, wisp: 50, swordwisp: 60, swordsman: 64, mask: 60, drum: 64, soldier: 66, golem: 74, wood_soldier: 64, wood_golem: 72, shard: 54, cloud: 60, plant: 64 });
  Object.assign(SIZE58, { armill: 70, clam: 64, cograt: 52, mechbird: 62 });   // v119：觀星銅儀、瑤池玉蚌；v246：機關鼠、機關木鳶
  SIZE58.byId = Object.assign(SIZE58.byId || {}, { lizard: 62, cavelizard: 62, wildfox: 60, owl: 60, thunderroc: 74, cavelord: 78, lavalizard: 68, horde: 70, zgeneral: 70, boneknight: 70, skyguard: 70, xiawisp: 56, meteorgolem: 78, peachspirit: 68 });
  const REDRAWN = ['rat', 'dog', 'fox', 'tanuki', 'rabbit', 'horse', 'bird', 'crane', 'crow', 'bat', 'moth', 'lizard', 'crab', 'scorpion', 'bug', 'spider', 'carp', 'eel', 'angler', 'jelly', 'clockturtle', 'zombie', 'skeleton', 'ghost', 'wisp', 'swordwisp', 'swordsman', 'mask', 'drum', 'soldier', 'golem', 'wood_soldier', 'wood_golem', 'shard', 'cloud', 'plant'];
  { const DO = MonArt.DETAIL43 || (typeof DETAIL_OVERLAY !== 'undefined' ? DETAIL_OVERLAY : null); if (DO) for (const f of REDRAWN) delete DO[f]; }
  SIZE58.kit = { tf, quad, leg, poseOf, blade };   // v58b：頭目重畫也用這幾個畫法
  if (MonArt.MAT43) { Object.assign(MonArt.MAT43.fur, { rat: 1, dog: 1, fox: 1, tanuki: 1, rabbit: 1, horse: 1, bat: 1 }); Object.assign(MonArt.MAT43.feather, { bird: 1, crane: 1, crow: 1 }); Object.assign(MonArt.MAT43.scale, { lizard: 1, carp: 1, eel: 1 }); Object.assign(MonArt.MAT43.stone, { bug: 1, clockturtle: 1 }); Object.assign(MonArt.MAT43.wood, { mechbird: 1 }); }
})();

;
// ===== [v58boss.js] 八隻舊頭目改畫全身戰鬥造型 =====
// ============================================================
//  v58b：還沒換新畫法的八隻頭目重畫（戰場和圖鑑都用新造型，大小照各自的背景和氣勢定）
//  ・殭屍王：披甲的鎮北將軍，官盔紅纓、額前黃符，雙手平伸，手裡一把鬼頭大刀
//  ・無名劍魄：沒有臉的劍意人形，身後一圈劍像屏風一樣張開，下身散成碎劍
//  ・畫戟戰魂：紅甲金面的古將，盔上兩根長翎，手持方天畫戟，腳下燒著戰魂火
//  ・劍心魔：垂著頭的白衣劍客，胸口插著自己的劍；身後一個從他影子長出來的巨大黑影，一隻手按在他肩上
//  ・千悔魘：穿舊掌櫃長衫的巨大怨靈，臉是一面裂開的鏡子，身後一圈倒著轉的算盤珠，手裡一把大算盤
//  ・破陣鬼將：沒有頭的鬼將，頸口冒著鬼火，背上插著破靠旗，手裡一把長柄大刀，腰間掛著自己的頭盔
//  ・無相鏡主：寬袍大袖的高大身影，頭是一面沒有臉的鏡子，身後一圈鏡框，身邊繞著鏡片
//  ・雷閣舊主：背著一圈雷鼓的雷獸，獨角、電光鬃毛、尾巴是一道閃電
//  （載入順序：放在 v58mon.js 後面；用 BOSS57.kit、SIZE58.kit 的畫法）
// ============================================================
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof BOSS57 === 'undefined' || !BOSS57.kit || typeof SIZE58 === 'undefined' || !SIZE58.kit) return;
  const { posed, tube } = BOSS57.kit;
  const { tf, quad, leg, poseOf, blade } = SIZE58.kit;
  const D2R = Math.PI / 180;
  const dirv = (ang) => [Math.cos(ang * D2R), Math.sin(ang * D2R)];
  const MOUTH = '#4a0c14';

  // 鬼頭刀：刀身往刀尖變寬，刀背一排小環
  function saber(P, x, y, ang, len, w, L, Le, Lh) {
    const [dx, dy] = dirv(ang), nx = -dy, ny = dx;
    const p = (t, s) => [x + dx * t + nx * s, y + dy * t + ny * s];
    P.l(...p(-2.6, 0), ...p(0, 0), Lh, 0.75);
    P.e(...p(-3.0, 0), 0.75, 0.75, Lh);
    P.l(...p(0.2, -1.5), ...p(0.2, 1.5), Lh, 0.85);
    const a = p(0.6, -w * 0.45), b = p(0.6, w * 0.45), c = p(len * 0.82, w * 1.15), d = p(len * 0.82, -w * 0.45), e = p(len, -w * 0.2);
    quad(P, a, b, c, d, L);
    P.t(...d, ...c, ...e, L);
    P.l(...p(0.8, w * 0.35), ...p(len * 0.8, w * 0.95), Le, 0.3, true);
    for (let i = 0; i < 3; i++) P.e(...p(1.6 + i * 1.6, -w * 0.45), 0.4, 0.4, Lh);
  }
  // 長柄大刀：長桿，桿頭一把鬼頭刀
  function guandao(P, x, y, ang, fw, bk, w) {
    const [dx, dy] = dirv(ang);
    P.l(x - dx * bk, y - dy * bk, x + dx * fw, y + dy * fw, 'j', 0.6);
    P.e(x - dx * bk, y - dy * bk, 0.55, 0.55, 'g');
    saber(P, x + dx * (fw + 1.4), y + dy * (fw + 1.4), ang, 7.6, w, 'm', 'w', 'g');
  }
  const wv = (o, k) => MonArt.wv(o, k);   // 循環動作的波（說明在 art-04.js 的 MonArt.wv）
  // 方天畫戟：長桿、槍尖、兩側月牙刃、紅纓
  function halberd(P, x, y, ang, fw, bk, f) {
    const [dx, dy] = dirv(ang), nx = -dy, ny = dx;
    const p = (t, s) => [x + dx * t + nx * s, y + dy * t + ny * s];
    P.l(...p(-bk, 0), ...p(fw, 0), 'j', 0.6);
    P.e(...p(-bk, 0), 0.5, 0.5, 'c');
    P.t(...p(fw, -0.75), ...p(fw, 0.75), ...p(fw + 3.6, 0), 'k');
    P.l(...p(fw + 0.2, 0), ...p(fw + 2.8, 0), 'w', 0.22, true);
    for (const sd of [1, -1]) {
      P.curve(...p(fw - 2.8, sd * 0.5), ...p(fw - 1.0, sd * 3.8), ...p(fw + 0.8, sd * 0.5), 1.0, 'k', false, 12);
      P.curve(...p(fw - 2.2, sd * 0.6), ...p(fw - 1.0, sd * 2.6), ...p(fw + 0.2, sd * 0.6), 0.5, 'w', true, 10);
    }
    P.l(...p(fw - 1.2, -0.9), ...p(fw - 1.2, 0.9), 'c', 0.7);
    for (let i = 0; i < 3; i++) P.l(...p(fw - 3.0, 0), ...p(fw - 5.0 - i * 0.4, (i - 1) * 1.0 + (f ? 0.5 : 0)), 'r', 0.5);
  }
  // 斜橢圓上的點
  const ring = (cx, cy, rx, ry, a) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  // 鋸齒狀的閃電
  function bolt(P, x0, y0, x1, y1, n, amp, L, w, seed) {
    let px = x0, py = y0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, j = i === n ? 0 : (((i * 7 + seed * 3) % 5) - 2) * amp / 2;
      const x = x0 + (x1 - x0) * t - (y1 - y0) / Math.hypot(x1 - x0, y1 - y0 || 1) * j, y = y0 + (y1 - y0) * t + (x1 - x0) / Math.hypot(x1 - x0, y1 - y0 || 1) * j;
      P.l(px, py, x, y, L, w, true); px = x; py = y;
    }
  }

  // ====================================================================
  //  殭屍王（清晰青面赤眼、飄側黃符、前伸長爪屍手與斜握鬼頭大刀分層分明）
  // ====================================================================
  MON_DRAW.king58 = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, sw = 0.6 * f + wv(-0.15) * 0.6;
    const P = A ? tf(P0, 12, 23, 1, -1.8, 0, -0.07) : H ? tf(P0, 12, 23, 1, 1.0, 0, 0.07) : W ? tf(P0, 12, 23, 1, 0.6, 0, 0.04) : P0;
    // 暗紅披風（深影襯托身形）
    quad(P, [12.4, 8.8 + b], [16.0, 9.0 + b], [21.6 + sw, 22.0], [14.6, 22.6], 'R');
    P.t(15.6, 9.0 + b, 19.8 + sw, 12.2, 21.6 + sw, 22.0, 'R');
    for (let i = 0; i < 4; i++) P.fold(15.2 + i * 1.1, 10.4 + b + i * 0.4, 15.8 + i * 1.7, 15.6, 15.6 + i * 1.8 + sw * 0.8, 21.8, 'R', 0.36);   // 披風的褶
    for (let i = 0; i < 4; i++) P.t(15.0 + i * 1.7, 21.9, 16.7 + i * 1.7, 21.9, 15.9 + i * 1.7 + sw * 0.6, 23.4, 'R');   // 撕破的下襬
    P.l(14.6, 22.4, 21.6 + sw, 21.8, 'h', 0.4, true);
    // 遠側殭屍長爪手：清楚向前平伸（與頭部、刀身完全拉開間距，泛青綠屍氣）
    const fh = W ? [4.6, 6.2] : A ? [0.6, 10.2] : [2.4 + wv(0.3) * 0.3, 10.6 + b + wv(0.15) * 0.5];
    P.l(11.6, 10.4 + b, fh[0] + 2.4, fh[1] + 0.2, 'n', 1.5);
    P.l(11.4, 10.2 + b, fh[0] + 2.2, fh[1], 'R', 1.15);
    P.r(fh[0] + 1.2, fh[1] - 0.9, 1.3, 1.8, 'g');
    P.e(fh[0], fh[1], 1.15, 0.95, 's');
    P.d(fh[0] - 0.2, fh[1] - 0.3, 'w', 0.4, 0.3);
    for (const dy of [-0.65, 0.0, 0.65]) {
      P.l(fh[0] - 0.7, fh[1] + dy, fh[0] - 2.3, fh[1] + dy + 0.15, 'n', 0.34, true);
      P.d(fh[0] - 2.3, fh[1] + dy + 0.15, 'v', 0.35, 0.35);
    }
    P.e(15.2, 9.2 + b, 2.0, 1.5, 'g');
    // 腿與重甲靴
    leg(P, [13.8, 18.4], [14.2, 21.0], [14.4, 22.9], 1.7, 1.6, 'n', 1.6);
    leg(P, [11.2, 18.4], [10.8, 21.0], [10.4, 22.9], 1.8, 1.7, 'n', 1.7);
    P.r(8.6, 22.3, 3.4, 0.85, 'h'); P.r(12.8, 22.3, 3.0, 0.85, 'g');
    // 甲裙：金鱗分明
    quad(P, [8.8, 15.6 + b], [16.2, 15.6 + b], [17.0, 20.2], [7.8, 20.2], 'r');
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = 8.6 + i * 1.7 - r * 0.2 + (r % 2) * 0.7, y = 16.6 + r * 1.3 + b * (1 - r / 3); P.e(x, y, 0.8, 0.48, r === 1 ? 'g' : 'h'); }
    quad(P, [11.4, 15.6 + b], [13.4, 15.6 + b], [13.6, 20.8], [11.2, 20.8], 'R');
    P.l(11.2, 20.6, 13.6, 20.6, 'h', 0.4);
    // 身甲、深縫紋與護心鏡
    quad(P, [9.2, 8.8 + b], [15.8, 8.8 + b], [16.0, 15.6 + b], [9.0, 15.6 + b], 'r');
    for (let r = 0; r < 3; r++) { const y = 10.4 + r * 1.3 + b; for (let i = 0; i < 4; i++) P.curve(9.4 + i * 1.6, y, 10.2 + i * 1.6, y + 1.1, 11.0 + i * 1.6, y, 0.28, 'r-', true, 6); }
    P.e(12.2, 11.4 + b, 1.5, 1.5, 'h').e(12.2, 11.4 + b, 0.9, 0.9, 'c');
    // 腰帶
    P.r(8.8, 14.4 + b, 7.4, 1.4, 'h');
    P.e(12.2, 15.1 + b, 1.2, 0.95, 'c');
    // 頭：高對比青白殭屍臉（眼窩深陷、熾紅雙瞳、尖利獠牙一目了然）
    const hx = 11.6, hy = 5.4 + b;
    P.r(10.8, 7.2 + b, 2.0, 1.6, 'n');
    P.e(hx, hy + 0.1, 2.55, 2.65, 's');
    P.e(hx - 0.7, hy + 1.5, 1.7, 1.05, 's');
    P.e(hx - 0.2, hy + 0.4, 2.85, 2.7, 's');
    // 眼窩陷下去、裡面一點紅光；顴骨凸、兩頰凹，嘴角各露一根獠牙
    P.e(hx - 1.7, hy + 0.25, 1.0, 0.8, 'n', true); P.e(hx + 0.75, hy + 0.25, 1.0, 0.8, 'n', true);
    if (H) { P.l(hx - 2.2, hy + 0.3, hx - 1.2, hy + 0.3, 's-', 0.35, true); P.l(hx + 0.3, hy + 0.3, hx + 1.2, hy + 0.3, 's-', 0.35, true); }
    P.l(hx - 2.8, hy - 0.7, hx - 1.0, hy - 0.3, 'o', 0.42, true).l(hx + 0.1, hy - 0.3, hx + 1.7, hy - 0.7, 'o', 0.42, true);
    if (!H) { P.d(hx - 2.0, hy + 0.05, 'e', 0.8, 0.6); P.d(hx + 0.4, hy + 0.05, 'e', 0.8, 0.6); }
    P.l(hx - 0.6, hy + 0.2, hx - 0.8, hy + 1.2, 's-', 0.35, true);
    P.l(hx - 2.7, hy + 1.3, hx - 2.0, hy + 2.2, 's-', 0.4, true).l(hx + 1.6, hy + 1.2, hx + 0.9, hy + 2.2, 's-', 0.4, true);
    P.e(hx - 0.7, hy + 2.0, 1.2, 0.42 + (W || A ? 0.35 : 0), 'm', true);
    P.d(hx - 1.8, hy + 1.9, 'w', 0.5, 0.95); P.d(hx + 0.1, hy + 1.9, 'w', 0.5, 0.95);
    // 官盔與紅纓
    P.e(hx + 0.3, hy - 1.9, 2.9, 1.85, 'h');
    P.r(hx - 2.9, hy - 1.45, 6.2, 0.85, 'g');
    quad(P, [hx + 1.9, hy - 1.0], [hx + 3.4, hy - 1.0], [hx + 4.0, hy + 3.0], [hx + 2.2, hy + 3.2], 'h');   // 護頸
    for (const y of [0.4, 1.7]) P.l(hx + 2.1, hy + y, hx + 3.7, hy + y, 'g', 0.3, true);
    P.t(hx - 0.4, hy - 3.5, hx + 1.2, hy - 3.5, hx + 0.4, hy - 6.4, 'h');
    for (const [dx, dy] of [[3.5, -2.3], [3.9, -0.9], [3.1, 0.3]]) P.l(hx + 0.9, hy - 3.8, hx + 0.9 + dx + sw * 0.6, hy - 2.2 + dy, 't', 0.45);
    P.e(hx + 0.4, hy - 3.8, 1.3, 0.8, 't');
    // 鎮屍黃符：從盔簷前側飄向左上方（絕不遮臉與眼睛！）
    const tw = (0.45 * f) + (A ? 0.8 : 0) + wv(-0.3) * 0.7;
    quad(P, [hx - 3.4, hy - 1.8], [hx - 2.2, hy - 1.5], [hx - 4.0 - tw, hy + 1.9], [hx - 5.2 - tw, hy + 1.4], 'q');
    P.l(hx - 3.0, hy - 1.0, hx - 4.3 - tw * 0.8, hy + 1.0, 't', 0.3, true);
    // 近側獅頭肩甲
    P.e(10.0, 9.8 + b, 2.2, 1.7, 'h'); P.e(9.5, 9.9 + b, 1.0, 0.8, 'c');
    // 近側持刀手臂（深甲臂＋金護腕＋青白鬼手清晰前伸握刀）
    const nh = W ? [7.6, 5.0] : A ? [3.4, 13.4] : [5.6, 14.0 + b];
    const el = W ? [8.4, 8.6] : A ? [6.4, 12.6] : [8.0, 13.4 + b];
    P.l(10.0, 10.4 + b, el[0], el[1], 'n', 1.65).l(el[0], el[1], nh[0], nh[1], 'g', 1.35);
    P.l(10.0, 10.4 + b, el[0], el[1], 'r', 1.15);
    saber(P, nh[0], nh[1], W ? -48 : A ? -175 : 118, 11.4, 1.25, 'j', 'w', 'g');
    P.e(nh[0], nh[1], 1.15, 1.05, 's');
    P.d(nh[0] - 0.2, nh[1] - 0.3, 'w', 0.35, 0.3);
    if (A) P.curve(1.0, 4.0, -3.4, 12.0, 2.0, 20.0, 0.5, 'w', true, 12);
    // 腳下屍氣
    for (const [x, y, r] of (f > 0.5 ? [[6.8, 22.6, 1.4], [17.0, 22.8, 1.6], [19.6, 22.2, 1.0]] : [[7.2, 22.8, 1.6], [17.2, 22.6, 1.4], [4.8, 22.4, 1.0]])) P.e(x, y, r, r * 0.55, 'v', true);
  });

  // ====================================================================
  //  無名劍魄
  // ====================================================================
  MON_DRAW.soul58 = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br + wv() * 0.45, sw = 0.5 * f + wv(-0.2) * 0.9;
    const P = A ? tf(P0, 12, 14, 1, -2.0, 0, -0.08) : H ? tf(P0, 12, 14, 1, 1.0, -0.4, 0.08) : P0;
    const cx = 13.2, cy = 10.4 + b;
    // 身後的劍屏：劍柄朝內、劍尖朝外
    const n = 9, spread = W ? 1.14 : 1, R0 = 3.0, len = W ? 10.0 : 9.0;
    for (let i = 0; i < n; i++) {
      if (A && (i === 1 || i === 3)) continue;
      const a0 = -172 + i * (164 / (n - 1)), a2 = -90 + (a0 + 90) * spread;
      const [dx, dy] = dirv(a2 + wv(-i * 0.09) * 3.5);
      blade(P, cx + dx * R0, cy + dy * R0, a2, len - (i % 2) * 1.8, i % 2 ? 'b' : 'y', 'c', 'k', 0.6);
    }
    // 下身：一團旋轉的碎劍
    for (let i = 0; i < 10; i++) { const t = i / 9, a = t * 5.6 + (MonArt.LP == null ? 0.5 * f : MonArt.LP * Math.PI * 2), r = 1.0 + t * 3.6, x = 12.4 + Math.cos(a) * r, y = 16.0 + t * 6.4; const [dx, dy] = dirv(a * 57.3 + 90); P.t(x - dx * 0.45, y - dy * 0.45, x + dx * 0.45, y + dy * 0.45, x + dy * 1.8, y - dx * 1.8, i % 2 ? 'c' : 'b'); }
    tube(P, 12.0, 14.8 + b, 12.2, 18.0, 13.0 + sw, 21.0, 2.8, 0.5, 'a', 14);
    // 身體：光做的長袍，胸前交疊的劍紋
    quad(P, [9.4, 8.4 + b], [14.8, 8.4 + b], [15.0, 15.6 + b], [9.0, 15.6 + b], 'a');
    P.l(9.8, 9.0 + b, 14.2, 15.0 + b, 'b', 0.35, true).l(14.2, 9.0 + b, 9.8, 15.0 + b, 'b', 0.35, true);
    P.fold(10.8, 15.2 + b, 10.4, 17.4, 11.8, 20.0, 'a').fold(12.6, 15.2 + b, 12.6, 17.6, 12.8, 20.4, 'a');
    for (const x of [9.8, 13.6]) P.l(x, 9.4 + b, x + (x < 12 ? 0.5 : -0.3), 13.6 + b, 'a-', 0.35, true);
    P.curve(9.6, 8.7 + b, 12.0, 10.2 + b, 14.4, 8.7 + b, 0.45, 'k', true, 10);
    P.e(12.0, 12.0 + b, 0.9, 0.9, 'e', true);
    P.r(9.0, 14.0 + b, 6.0, 0.8, 'b');
    // 遠側的手
    const fh = W ? [17.6, 5.4] : A ? [16.8, 11.0] : [16.0, 13.8 + b];
    P.l(14.2, 9.6 + b, fh[0], fh[1], 'b', 1.2);
    P.e(fh[0], fh[1], 0.7, 0.7, 'c');
    // 頭：沒有五官，只有一道劍光似的眼縫；頭髮是往後的劍刃
    const hx = 11.6, hy = 5.6 + b;
    for (const [dy, l] of [[-1.8, 4.6], [-0.4, 5.2], [0.9, 3.8]]) P.t(hx + 0.4, hy + dy - 0.6, hx + 0.4, hy + dy + 0.6, hx + 2.6 + l * 0.8 + sw, hy + dy * 1.6, 'b');
    P.e(hx, hy, 2.2, 2.5, 'c');
    P.l(hx - 2.0, hy + 0.1, hx + 0.4, hy - 0.1, H ? 'b' : 'e', 0.5, true);
    if (!H) P.d(hx - 1.7, hy - 0.3, 'w', 0.5, 0.5);
    // 近側的手與長劍
    const nh = W ? [8.4, 4.4] : A ? [3.6, 11.4] : [7.4, 13.0 + b];
    const mx = (10.0 + nh[0]) / 2 - 0.4, my = (9.6 + nh[1]) / 2 + 0.6;
    P.l(10.0, 9.6 + b, mx, my, 'a', 1.3).l(mx, my, nh[0], nh[1], 'a', 1.2);
    blade(P, nh[0], nh[1], W ? -70 : A ? -178 : 118, 11.0, 'y', 'c', 'k', 0.7);
    if (A) for (const [x, y] of [[-1.0, 5.6], [0.6, 17.6]]) blade(P, x + 6.4, y, 180, 6.4, 'y', 'c', 'k', 0.5);
    for (const [x, y] of (f > 0.5 ? [[3.0, 4.0], [21.6, 18.0], [5.0, 20.4]] : [[3.6, 5.2], [21.0, 19.2], [4.4, 19.4]])) P.d(x, y, 'c', 0.5, 0.5);
  });

  // ====================================================================
  //  畫戟戰魂（紫金鳳翅盔＋暗影面甲熾焰雙目＋英挺紅金戰甲＋方天畫戟）
  // ====================================================================
  MON_DRAW.halb58 = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, sw = 0.6 * f + wv(-0.15) * 0.6;
    const P = A ? tf(P0, 12, 23, 1, -2.0, 0, -0.08) : H ? tf(P0, 12, 23, 1, 1.0, 0, 0.07) : P0;
    // 腳下的戰魂火
    for (let i = 0; i < 5; i++) P0.flame(6.8 + i * 2.8, 23.6, 3.0, 3.8 + (i % 2) * 1.8 + (i % 2 ? 1 - f : f) * 0.8, 'q', 'f', f);
    const hx = 11.2, hy = 5.0 + b;
    // 紫金冠上兩根長雉雞翎（飄逸昂揚）
    for (const [k, L] of [[0, 'y'], [1, 'c']]) P.curve(hx + 0.6, hy - 2.6, hx + 6.2 + k * 1.6 + wv(-k * 0.1) * 0.8, hy - 9.4 - k * 0.5, hx + 11.8 + k * 1.2 + sw + wv(-0.2 - k * 0.1) * 0.8, hy - 2.8 + k * 1.6 + sw + wv(-0.3 - k * 0.1) * 1.4, 0.72 - k * 0.1, L, false, 18);
    // 飛揚猩紅戰袍披風
    P.t(13.6, 8.6 + b, 15.2, 9.6 + b, 22.2 + sw, 13.8, 'r').t(14.0, 10.2 + b, 21.8 + sw, 15.0, 19.6 + sw, 19.2, 'b');
    P.l(14.2, 9.6 + b, 21.4 + sw, 14.4, 'c', 0.3, true);
    P.fold(14.6, 10.0 + b, 18.0, 12.4, 20.8 + sw, 14.6, 'r').fold(14.8, 11.4 + b, 17.6, 14.0, 19.6 + sw, 17.4, 'b');
    // 遠側手：英氣叉腰（蓄力、出手時雙手握戟）
    if (!W && !A) { P.l(14.8, 9.6 + b, 16.6, 12.2 + b, 'b', 1.35).l(16.6, 12.2 + b, 14.4, 14.2 + b, 'g', 1.15); }
    // 腿：英挺弓步戰靴
    leg(P, [13.2, 17.6], [15.2, 20.0], [16.0, 22.8], 1.55, 1.35, 'b', 1.4, 'n');
    leg(P, [10.8, 17.6], [9.4, 20.2], [8.6, 22.8], 1.65, 1.45, 'a', 1.5, 'n');
    P.e(9.4, 20.0, 0.9, 0.8, 'c'); P.e(15.2, 20.0, 0.85, 0.75, 'g');
    // 戰袍下擺與飛揚甲裙
    quad(P, [9.2, 14.8 + b], [14.8, 14.8 + b], [16.6, 19.6], [7.6, 19.6], 'a');
    P.t(7.6, 18.8, 11.4, 18.8, 8.8, 21.6, 'a'); P.t(12.4, 18.8, 16.6, 18.8, 15.8, 21.4, 'b');
    quad(P, [11.0, 14.8 + b], [12.8, 14.8 + b], [13.0, 20.8], [10.8, 20.8], 'n');
    P.l(11.9, 15.2 + b, 11.9, 20.4, 'c', 0.35, true);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) P.l(8.4 + i * 2.0, 16.4 + r * 1.4 + b, 9.6 + i * 2.0, 16.4 + r * 1.4 + b, 'c', 0.35, true);
    for (const [x0, x1] of [[8.8, 8.2], [10.2, 9.8], [13.8, 14.4], [15.2, 16.0]]) P.fold(x0, 15.4 + b, (x0 + x1) / 2 - 0.2, 17.6, x1, 20.2, 'a');   // 戰袍的褶
    // V 字收腰紅金戰甲（高對比立體胸甲，擺脫平板玩具感）
    quad(P, [8.4, 8.4 + b], [15.4, 8.4 + b], [14.4, 15.0 + b], [9.4, 15.0 + b], 'a');
    quad(P, [9.0, 8.8 + b], [14.8, 8.8 + b], [14.0, 11.8 + b], [9.8, 11.8 + b], 'b');
    P.t(10.0, 9.2 + b, 13.8, 9.2 + b, 11.9, 12.8 + b, 'n');
    P.l(9.4, 9.0 + b, 11.9, 12.6 + b, 'c', 0.45, true).l(14.4, 9.0 + b, 11.9, 12.6 + b, 'c', 0.45, true);
    P.e(11.9, 10.8 + b, 1.0, 1.0, 'c').e(11.9, 10.8 + b, 0.5, 0.5, 'y');
    P.r(9.0, 13.8 + b, 5.8, 1.2, 'g'); P.e(11.9, 14.4 + b, 0.85, 0.65, 'y');
    // 銳角龍翼肩甲
    P.t(13.8, 8.4 + b, 16.4, 8.8 + b, 17.6, 6.8 + b, 'g'); P.e(15.2, 9.0 + b, 1.9, 1.3, 'g');
    P.t(7.2, 9.2 + b, 10.2, 8.4 + b, 6.2, 6.8 + b, 'c'); P.e(8.8, 9.2 + b, 2.3, 1.5, 'c'); P.e(8.4, 9.0 + b, 1.2, 0.8, 'y');
    // 頭：深影戰盔面甲＋紫金鳳翅冠＋冷峻熾焰雙瞳（徹底消除玩具方臉！）
    P.r(10.6, 6.8 + b, 1.6, 1.6, 'n');
    // 頭盔暗影面罩基底
    P.e(hx, hy + 0.1, 2.15, 2.4, 'n');
    // 護頰金甲（收尖下顎線，帥氣立體！）
    P.t(hx - 2.1, hy + 0.4, hx - 1.0, hy + 0.9, hx - 1.1, hy + 2.4, 'g');
    P.t(hx + 1.9, hy + 0.4, hx + 0.5, hy + 0.9, hx + 0.8, hy + 2.3, 'g');
    P.t(hx - 1.2, hy + 1.1, hx + 0.6, hy + 1.1, hx - 0.3, hy + 2.55, 'b');
    P.l(hx - 1.1, hy + 1.2, hx - 0.3, hy + 2.35, 'c', 0.3, true);
    // 暗影眼縫與熾烈戰魂雙目（帶拖尾金白光點）
    if (H) P.l(hx - 1.6, hy + 0.1, hx + 0.6, hy + 0.1, 'c', 0.35, true);
    else {
      P.l(hx - 1.85, hy - 0.1, hx - 0.75, hy + 0.25, 'f', 0.48, true); P.d(hx - 1.35, hy + 0.05, 'w', 0.35, 0.32);
      P.l(hx - 0.1, hy + 0.25, hx + 0.95, hy - 0.1, 'f', 0.45, true); P.d(hx + 0.35, hy + 0.05, 'w', 0.32, 0.3);
      P.l(hx + 0.8, hy - 0.1, hx + 2.1, hy - 0.5, 'q', 0.25, true);
    }
    // 銳角眉甲、紫金盔頂與鳳翅護耳
    P.t(hx - 2.4, hy - 1.1, hx + 2.4, hy - 1.1, hx - 0.2, hy - 0.2, 'c');
    P.e(hx + 0.2, hy - 1.9, 2.5, 1.35, 'c'); P.e(hx + 0.2, hy - 2.2, 1.4, 0.85, 'y');
    P.r(hx - 2.5, hy - 1.45, 5.2, 0.55, 'g');
    P.e(hx - 0.3, hy - 2.0, 0.55, 0.65, 'r');
    P.t(hx + 1.4, hy - 2.0, hx + 2.5, hy - 1.2, hx + 3.8, hy - 3.6, 'c');
    P.t(hx - 1.6, hy - 2.0, hx - 2.4, hy - 1.3, hx - 3.0, hy - 3.1, 'g');
    // 近側手臂與方天畫戟
    const nh = W ? [10.0, 6.4] : A ? [5.6, 11.8] : [6.8, 12.6 + b];
    const el = W ? [8.8, 9.4] : A ? [7.6, 11.4] : [7.8, 11.8 + b];
    P.l(9.2, 10.0 + b, el[0], el[1], 'a', 1.55).l(el[0], el[1], nh[0], nh[1], 'g', 1.3);
    if (W || A) { const fh = W ? [14.6, 7.2] : [10.4, 12.4]; P.l(14.8, 9.6 + b, fh[0], fh[1], 'b', 1.3); P.e(fh[0], fh[1], 0.9, 0.9, 'g'); }
    halberd(P, nh[0], nh[1], W ? -14 : A ? 180 : -95, W ? 9.0 : A ? 5.0 : 10.0, W ? 8.0 : A ? 8.0 : 9.6, f);
    P.e(nh[0], nh[1], 0.95, 0.85, 'c');
    if (A) P.curve(-1.0, 7.4, -3.4, 12.0, -1.0, 16.6, 0.5, 'w', true, 10);
  });

  // ====================================================================
  //  劍心魔
  // ====================================================================
  MON_DRAW.heart58 = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br + wv(0.1) * 0.3, sw = 0.6 * f + wv(-0.2) * 0.6;
    const S = A ? tf(P0, 14, 23, 1, -1.6, 0, -0.08) : H ? tf(P0, 14, 23, 1, 1.0, 0, 0.06) : W ? tf(P0, 14, 23, 1, 0.6, -0.4, 0.03) : P0;
    const P = P0;
    // 地上的影子：劍客腳下長出來
    P.e(13.0, 23.0, 7.6, 0.9, 'n');
    // 黑影的身子
    tube(S, 12.0, 22.8, 17.0, 20.6, 15.4, 12.4, 1.6, 4.6, 'b', 18);
    S.e(15.0, 10.4 + b, 6.0, 4.8, 'b');
    for (let i = 0; i < 9; i++) { const a = (150 + i * 30) * D2R, x = 15.0 + Math.cos(a) * (5.6 + wv(i * 0.23) * 0.7), y = 10.4 + b + Math.sin(a) * (4.4 + wv(i * 0.23) * 0.6); S.t(x - Math.sin(a) * 0.9, y + Math.cos(a) * 0.9, x + Math.sin(a) * 0.9, y - Math.cos(a) * 0.9, x + Math.cos(a) * 2.2 + (i % 2 ? sw : 0), y + Math.sin(a) * 2.0, 'b'); }
    S.e(10.4, 8.6 + b, 2.6, 2.0, 'b').e(19.6, 8.6 + b, 2.6, 2.0, 'b');
    // 遠側的手：蓄力時高舉利爪，平常垂在身側
    const fa = W ? [[20.6, 8.4 + b], [22.0, 3.6], [21.4, 0.8]] : A ? [[20.0, 8.6 + b], [20.6, 13.0], [18.6, 16.6]] : [[20.0, 8.8 + b], [21.6, 13.6], [21.0, 18.0 + sw]];
    S.l(fa[0][0], fa[0][1], fa[1][0], fa[1][1], 'b', 1.8).l(fa[1][0], fa[1][1], fa[2][0], fa[2][1], 'b', 1.5);
    for (const d of [-0.8, 0, 0.8]) { const [hx2, hy2] = fa[2], up = W ? -1 : 1; S.t(hx2 + d - 0.3, hy2, hx2 + d + 0.3, hy2, hx2 + d * 1.6 - 0.4, hy2 + up * 2.4, 'n'); }
    // 影子裡流動的煙：從地上往上盤的幾道弧
    for (const [x0, y0, cx, cy, x1, y1] of [[13.0, 22.0, 18.6, 20.0, 18.0, 14.6], [15.6, 21.0, 20.4, 18.4, 19.2, 12.4], [11.8, 9.0, 13.4, 12.6, 11.8, 16.4], [15.2, 9.4, 17.4, 12.0, 15.8, 16.2], [18.4, 8.4, 20.2, 10.0, 19.6, 12.6]]) S.fold(x0, y0 + (y0 < 12 ? b : 0), cx, cy, x1, y1, 'b', 0.4);
    S.curve(11.4, 6.8 + b, 15.0, 9.6 + b, 18.8, 6.8 + b, 0.45, 'b-', true, 14);   // 兜帽壓在肩上的影
    // 頭：破碎的兜帽，一雙紅眼，一道裂開的嘴
    const hx = 15.0, hy = 4.4 + b;
    S.e(hx, hy, 3.6, 3.4, 'b');
    for (const [x0, x1, x2, y2] of [[12.0, 13.6, 10.6, -0.6], [14.0, 15.6, 14.4, -1.8], [16.2, 17.8, 18.8, -0.4]]) S.t(x0, hy - 2.0, x1, hy - 2.4, x2, hy + y2 - 1.8, 'b');
    if (H) { S.l(12.6, hy + 0.4, 14.2, hy + 0.4, 'c', 0.4, true); S.l(15.8, hy + 0.4, 17.4, hy + 0.4, 'c', 0.4, true); }
    else { S.l(12.4, hy - 0.2, 14.2, hy + 0.6, 'e', 0.75, true); S.l(15.8, hy + 0.6, 17.6, hy - 0.2, 'e', 0.75, true); S.d(13.0, hy - 0.1, 'w', 0.45, 0.45).d(16.6, hy + 0.1, 'w', 0.45, 0.45); }
    const mo = W || A ? 1.0 : 0.3;
    S.l(13.0, hy + 2.2, 17.0, hy + 2.2, 'c', 0.3 + mo * 0.3, true);
    for (let i = 0; i < 5; i++) S.t(13.2 + i * 0.8, hy + 2.0, 13.6 + i * 0.8, hy + 2.0, 13.4 + i * 0.8, hy + 2.0 + (i % 2 ? -0.5 : 0.6) * (0.6 + mo), 'n', true);
    // 白衣劍客：垂著頭站在前面（放大一點，站在黑影正前方）
    { const P = tf(P0, 6.6, 23, 1.18, 4.6, 0, 0);
    P.l(6.2, 19.6, 6.0, 22.8, 'y', 0.9).l(7.6, 19.6, 7.8, 22.8, 'a', 0.9);
    P.e(5.8, 22.9, 0.9, 0.45, 'h').e(7.6, 22.9, 0.9, 0.45, 'h');
    quad(P, [5.2, 15.4], [8.4, 15.4], [9.0, 20.8], [4.6, 20.8], 'a');
    P.l(6.8, 15.8, 6.6, 20.6, 'y', 0.25, true);
    P.r(4.9, 17.6, 3.8, 0.6, 'c');
    P.fold(5.8, 18.4, 5.4, 19.4, 5.4, 20.6, 'a').fold(7.6, 18.4, 7.9, 19.4, 8.0, 20.6, 'a');
    P.t(7.8, 17.8, 8.4, 17.8, 9.4 + sw, 20.4, 'c');
    P.l(5.2, 15.8, 4.4, 19.0, 'a', 0.85).l(8.2, 15.8, 8.6, 18.8, 'y', 0.85);
    P.e(4.3, 19.2, 0.5, 0.5, 's');
    // 頭：低著，頭髮遮住臉
    P.e(6.2, 14.2, 1.4, 1.5, 's');
    P.e(6.8, 13.6, 1.7, 1.4, 'h');
    P.t(5.0, 13.4, 6.4, 12.8, 5.0, 16.0, 'h');
    P.t(7.8, 13.0, 8.4, 13.6, 10.2 + sw, 16.4, 'h');
    P.d(9.6 + sw, 15.8, 'c', 0.6, 0.6);
    // 胸口插著的劍：劍柄在前，劍身從背後穿出
    blade(P, 4.0, 15.6, 22, 7.6, 'k', 'w', 'y', 0.4);
    P.d(6.6, 17.0, 'r', 0.5, 0.8).d(6.4, 18.4, 'r', 0.4, 0.6);
    }
    // 近側的大手：按在劍客肩上（出手時伸出去抓）
    if (A) {
      S.l(10.4, 9.0 + b, 6.4, 8.0, 'b', 2.0).l(6.4, 8.0, 2.2, 9.4, 'b', 1.7);
      for (const d of [-1.2, -0.2, 0.8]) S.t(2.4, 9.4 + d - 0.3, 2.4, 9.4 + d + 0.3, -0.6, 9.8 + d * 1.6, 'n');
      for (const d of [-1.6, 0, 1.6]) P.l(-1.6, 7.0 + d * 2.0, 1.4, 10.0 + d * 2.0, 'c', 0.3, true);
    } else {
      const hy2 = W ? 13.0 : 13.6 + b * 0.5;
      S.l(10.4, 9.0 + b, 8.0, 11.4, 'b', 2.0).l(8.0, 11.4, 11.6, hy2, 'b', 1.8);
      S.e(12.0, hy2 + 0.3, 1.7, 1.0, 'b');
      for (const d of [-1.0, -0.2, 0.6]) S.t(12.0 + d - 0.3, hy2 + 0.6, 12.0 + d + 0.3, hy2 + 0.6, 11.8 + d * 1.2, hy2 + 2.4, 'n');
    }
  });

  // ====================================================================
  //  千悔魘（玄紫高領怨主・碎鏡銳角鬼面・逆時金珠光環與星裂玉算盤）
  // ====================================================================
  MON_DRAW.regret58 = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br + wv() * 0.3, sw = (-0.4 + 1.2 * f) + wv(-0.2) * 0.9;
    const P = A ? tf(P0, 12, 12, 1, -2.0, 0.2, -0.08) : H ? tf(P0, 12, 12, 1, 1.0, -0.4, 0.08) : P0;
    // 身後逆時旋轉的玄金算珠光環＋尖銳碎鏡星片
    const rc = [13.2, 9.4 + b], R = 9.0, rot = (MonArt.LP == null ? -0.22 * f : -MonArt.LP * Math.PI / 2) + (W ? -0.6 : 0);
    for (let k = 0; k < 48; k++) {
      const [x0, y0] = ring(rc[0], rc[1], R, R * 0.96, k * Math.PI / 24), [x1, y1] = ring(rc[0], rc[1], R, R * 0.96, (k + 1) * Math.PI / 24);
      P.l(x0, y0, x1, y1, k % 4 === 0 ? 'q' : 'n', 0.42);
    }
    for (let i = 0; i < 12; i++) {
      const a = rot + i * Math.PI / 6, [x, y] = ring(rc[0], rc[1], R, R * 0.96, a);
      if (i % 3 === 0) {
        // 尖銳菱形碎鏡片（取代雜亂白紙片）
        quad(P, [x, y - 1.8], [x + 1.0, y], [x, y + 1.8], [x - 1.0, y], 'g');
        P.l(x - 0.35, y - 0.9, x + 0.25, y + 0.5, 'c', 0.32, true);
      } else P.e(x, y, 0.85, 0.55, i % 2 ? 'q' : 'k');
    }
    // 漂浮殘破鏡刃
    for (const [x, y, s] of (f > 0.5 ? [[4.2, 4.2, 1.2], [21.6, 5.4, 1.1], [20.6, 17.8, 1.0]] : [[4.6, 3.6, 1.2], [21.8, 6.2, 1.1], [20.2, 17.2, 1.0]])) {
      quad(P, [x, y - s * 1.5], [x + s * 0.75, y], [x, y + s * 1.5], [x - s * 0.75, y], 'g');
      P.d(x - 0.2, y - 0.4, 'c', 0.4, 0.5);
    }
    // 下身：流線玄紫怨影尾擺與碎鏡長帶
    tube(P, 12.8, 14.4 + b, 13.4, 19.6, 19.6 + sw, 22.0, 4.2, 0.5, 'n', 18);
    tube(P, 12.4, 14.8 + b, 12.8, 19.2, 17.8 + sw, 21.8, 3.0, 0.35, 'h', 14);
    for (const [x0, x1] of [[10.0, 14.2], [14.2, 19.4]]) P.curve(x0, 16.4 + b, (x0 + x1) / 2, 21.2, x1 + sw, 22.4, 0.55, 'r', false, 8);
    // 挺拔玄紫掌櫃長袍：尖聳高領＋收腰金紋襟邊
    P.fold(11.2, 15.8 + b, 11.0, 18.8, 14.4 + sw * 0.6, 21.4, 'h').fold(13.4, 15.8 + b, 13.6, 18.4, 16.6 + sw * 0.8, 21.6, 'h');
    quad(P, [9.2, 7.4 + b], [16.2, 7.4 + b], [15.4, 15.8 + b], [9.8, 15.8 + b], 'n');
    quad(P, [9.6, 7.6 + b], [15.8, 7.6 + b], [15.0, 14.0 + b], [10.2, 14.0 + b], 'r');
    // 凌厲高立領（雙翼立起，氣場瞬間拔高！）
    P.t(9.0, 8.2 + b, 11.4, 7.2 + b, 8.4, 4.6 + b, 'n'); P.l(8.6, 5.0 + b, 10.6, 7.6 + b, 'q', 0.3, true);
    P.t(16.4, 8.2 + b, 14.0, 7.2 + b, 17.2, 4.6 + b, 'n'); P.l(17.0, 5.0 + b, 14.8, 7.6 + b, 'q', 0.3, true);
    // 胸前玄金交領線與玉扣
    P.l(10.0, 7.8 + b, 13.0, 12.6 + b, 'q', 0.38, true).l(15.4, 7.8 + b, 12.6, 12.6 + b, 'q', 0.38, true);
    P.r(9.6, 13.2 + b, 5.8, 0.9, 'k'); P.e(12.5, 13.6 + b, 0.8, 0.6, 'e');
    // 遠側寬袖與枯骨長爪
    const fh = W ? [19.8, 3.6] : A ? [18.8, 10.8] : [19.4, 14.2 + b];
    P.l(15.8, 8.4 + b, (15.8 + fh[0]) / 2 + 1.0, (8.4 + fh[1]) / 2, 'n', 1.65);
    P.t(16.0, 9.0 + b, fh[0] - 0.8, fh[1] - 0.4, fh[0] + 0.6, fh[1] + 2.4, 'r');
    P.l((15.8 + fh[0]) / 2 + 0.8, (8.4 + fh[1]) / 2, fh[0], fh[1], 'g', 0.6);
    for (const d of [-0.55, 0, 0.55]) P.l(fh[0], fh[1], fh[0] + 1.1 + d, fh[1] + (W ? -1.7 : 1.5), 'c', 0.28, true);
    // 頭：稜角銳利碎裂水晶鏡面＋玄金殘冠＋冷豔單瞳赤目（徹底告別圓臉瓜皮帽！）
    const hx = 12.6, hy = 4.4 + b;
    P.r(11.8, 6.4 + b, 1.6, 1.4, 'n');
    // 尖銳八角長鏡臉廓（左完整冰鏡、右上碎裂飄散）
    quad(P, [hx - 2.3, hy - 1.8], [hx + 1.6, hy - 2.2], [hx + 2.1, hy + 0.6], [hx - 0.4, hy + 3.0], 'g');
    P.t(hx - 2.3, hy - 1.8, hx - 2.6, hy + 0.6, hx - 0.4, hy + 3.0, 'g');
    quad(P, [hx - 1.8, hy - 1.3], [hx + 0.8, hy - 1.6], [hx + 0.4, hy + 1.4], [hx - 1.7, hy + 0.6], 'c');
    // 碎裂分離的右上鏡片
    P.t(hx + 1.6, hy - 2.4, hx + 3.4, hy - 3.0, hx + 2.7, hy - 0.8, 'g');
    P.d(hx + 2.4, hy - 2.1, 'c', 0.45, 0.45);
    // 銳利鏡面裂痕（貫穿右半）
    P.l(hx + 1.4, hy - 1.8, hx + 0.1, hy + 0.4, 'n', 0.32, true);
    P.l(hx + 0.1, hy + 0.4, hx + 1.8, hy + 1.2, 'n', 0.25, true);
    P.l(hx + 0.1, hy + 0.4, hx - 0.6, hy + 2.7, 'n', 0.25, true);
    // 凌厲斜挑赤紅單目＋幽藍淚光
    if (H) P.l(hx - 1.8, hy - 0.1, hx - 0.2, hy + 0.1, 'n', 0.4, true);
    else {
      P.t(hx - 2.0, hy - 0.55, hx - 0.2, hy + 0.05, hx - 1.4, hy + 0.4, 'n', true);
      P.l(hx - 1.9, hy - 0.35, hx - 0.35, hy + 0.02, 'e', 0.55, true);
      P.d(hx - 1.25, hy - 0.18, 'w', 0.35, 0.35);
      P.l(hx - 1.1, hy + 0.5, hx - 1.15, hy + 2.4, 'e', 0.24, true);
    }
    // 尖銳玄金殘冠（帶一顆紅寶石）
    P.t(hx - 2.4, hy - 1.8, hx + 1.8, hy - 2.0, hx - 0.3, hy - 3.6, 'n');
    P.l(hx - 2.2, hy - 1.8, hx - 0.3, hy - 3.4, 'q', 0.32, true);
    P.e(hx - 0.3, hy - 2.6, 0.5, 0.65, 'e');
    // 近側寬袖與懸浮玄金玉算盤
    const ab = W ? [4.6, 2.6] : A ? [0.4, 9.8] : [3.2, 11.4 + b];
    P.l(9.6, 8.6 + b, ab[0] + 4.4, ab[1] + 2.0, 'n', 1.6);
    P.t(9.4, 9.2 + b, ab[0] + 4.6, ab[1] + 1.4, ab[0] + 5.4, ab[1] + 4.2, 'r');
    P.r(ab[0], ab[1], 6.4, 4.2, 'k');
    P.r(ab[0] + 0.55, ab[1] + 0.55, 5.3, 3.1, 'n');
    P.l(ab[0] + 0.35, ab[1] + 1.55, ab[0] + 6.05, ab[1] + 1.55, 'q', 0.38);
    for (let i = 0; i < 5; i++) {
      const x = ab[0] + 1.0 + i * 1.1; P.l(x, ab[1] + 0.6, x, ab[1] + 3.6, 'j', 0.2, true);
      const up = (i + (MonArt.LP == null ? f : Math.floor(MonArt.LP * 4))) % 2;
      P.e(x, ab[1] + (up ? 0.9 : 1.2), 0.48, 0.32, 'q');
      for (let k = 0; k < 2; k++) P.e(x, ab[1] + 2.3 + k * 0.68 + (up ? 0.25 : 0), 0.48, 0.32, i === 2 ? 'e' : 'q');
    }
    P.e(ab[0] + 4.8, ab[1] + 2.5, 0.85, 0.75, 'g');
    if (A) for (const [x, y] of [[-1.6, 8.6], [-2.4, 12.4], [-0.6, 15.6], [-2.8, 10.4]]) quad(P, [x, y - 0.8], [x + 0.5, y], [x, y + 0.8], [x - 0.5, y], 'c');
  });

  // ====================================================================
  //  破陣鬼將（玄鐵紅翎重鎧・V 型分明胸甲與尖刺鬼面肩甲・斷頸噴湧戰魂烈火）
  // ====================================================================
  MON_DRAW.headless58 = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, sw = 0.6 * f + wv(-0.15) * 0.6;
    const P = A ? tf(P0, 12, 23, 1, -2.0, 0, -0.07) : H ? tf(P0, 12, 23, 1, 1.0, 0, 0.07) : P0;
    // 背上斜插破靠旗（深紅與玄鐵高對比）
    for (let i = 0; i < 4; i++) {
      const bx = 12.6 + i * 1.2, tx = bx + 2.2 + i * 0.9, ty = 0.8 + i * 1.6 + (i === 2 ? 0.7 : 0);
      P.l(bx, 9.4 + b, tx, ty, 'g', 0.35);
      const fw = (i % 2 ? 1 - f : f) * 0.5 + wv(-i * 0.16) * 0.8;
      quad(P, [tx, ty + 0.2], [tx + 3.6 + fw, ty + 1.3], [tx + 2.4 + fw, ty + 2.8], [tx - 0.5, ty + 3.8], i % 2 ? 'r' : 'b');
      P.l(tx, ty + 0.4, tx + 3.2 + fw, ty + 1.4, 'g', 0.25, true);
      P.e(tx + 0.1, ty, 0.45, 0.45, 'g');
    }
    // 殘破猩紅玄披風
    quad(P, [11.6, 8.6 + b], [15.8, 8.8 + b], [20.6 + sw, 21.4], [13.8, 22.4], 'b');
    quad(P, [12.8, 9.4 + b], [15.4, 9.4 + b], [19.4 + sw, 20.8], [14.8, 21.6], 'r');
    for (let i = 0; i < 4; i++) P.t(13.8 + i * 1.7 + sw * 0.5, 21.8 - i * 0.2, 15.4 + i * 1.7 + sw * 0.5, 21.6 - i * 0.2, 14.4 + i * 1.7 + sw, 23.2 - i * 0.2, 'n');
    for (let i = 0; i < 3; i++) P.fold(13.6 + i * 0.7, 10.0 + b, 14.6 + i * 1.2, 15.4, 15.2 + i * 1.6 + sw * 0.8, 21.2, 'r', 0.36);
    // 遠側手：腰際提著自己帶紅纓的斷盔（盔內幽幽鬼眼）
    const fh = W ? [17.8, 12.2] : A ? [17.2, 13.4] : [17.0, 14.6 + b];
    P.l(15.2, 9.6 + b, fh[0], fh[1] - 1.4, 'k', 1.5);
    P.e(fh[0] + 0.2, fh[1] + 0.6, 1.9, 1.7, 'k'); P.e(fh[0] - 0.1, fh[1] + 0.1, 1.2, 0.9, 'm');
    P.r(fh[0] - 1.8, fh[1] + 1.35, 3.8, 0.65, 'g');
    P.t(fh[0] - 0.2, fh[1] - 0.8, fh[0] + 0.8, fh[1] - 0.8, fh[0] + 2.8 + sw, fh[1] - 2.4, 'r');
    P.e(fh[0] - 0.6, fh[1] + 0.85, 0.9, 0.55, 'n', true); P.d(fh[0] - 0.8, fh[1] + 0.8, 'e', 0.35, 0.3);
    // 重甲戰腿：大步穩紮＋金屬護膝高光
    leg(P, [13.4, 17.4], [15.2, 20.0], [15.8, 22.8], 1.9, 1.65, 'b', 1.7, 'n');
    leg(P, [10.4, 17.4], [8.8, 20.0], [8.2, 22.8], 2.0, 1.75, 'a', 1.8, 'n');
    P.e(9.0, 20.0, 1.2, 1.0, 'k'); P.d(8.6, 19.6, 'm', 0.55, 0.45);
    P.e(15.2, 20.0, 1.1, 0.9, 'k'); P.d(14.9, 19.7, 'm', 0.45, 0.4);
    // 猩紅中擺＋分片玄鐵甲裙
    quad(P, [8.4, 14.8 + b], [15.6, 14.8 + b], [17.0, 19.6], [7.0, 19.6], 'a');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const x = 8.0 + i * 2.0, y = 16.0 + r * 1.5 + b * (1 - r / 3); P.r(x - 0.7, y - 0.4, 1.4, 0.95, 'k'); P.l(x - 0.6, y - 0.35, x + 0.6, y - 0.35, 'm', 0.25, true); }
    quad(P, [10.8, 14.8 + b], [13.2, 14.8 + b], [13.4, 21.0], [10.6, 21.0], 'r');
    P.l(12.0, 15.2 + b, 12.0, 20.6, 'g', 0.38, true);
    P.fold(11.2, 15.8 + b, 11.0, 18.0, 11.2, 20.8, 'r').fold(12.7, 15.8 + b, 12.9, 18.0, 12.7, 20.8, 'r');
    // V 字玄鐵重鎧胸甲（完全取消笑臉圓牌！改為銳利左右護胸板＋紅錦交帶＋金邊腰扣）
    quad(P, [8.0, 8.2 + b], [16.0, 8.2 + b], [14.8, 15.0 + b], [9.2, 15.0 + b], 'n');
    // 左右對稱高光鋼鐵胸甲板
    quad(P, [8.4, 8.8 + b], [11.6, 9.2 + b], [11.4, 12.4 + b], [9.0, 12.0 + b], 'k');
    P.l(8.7, 9.1 + b, 11.3, 9.4 + b, 'm', 0.45, true);
    quad(P, [12.4, 9.2 + b], [15.6, 8.8 + b], [15.0, 12.0 + b], [12.6, 12.4 + b], 'k');
    P.l(12.7, 9.4 + b, 15.3, 9.1 + b, 'm', 0.45, true);
    // 猩紅交束戰帶＋玄金脊線＋腹甲分片
    P.l(8.6, 9.0 + b, 14.6, 14.4 + b, 'r', 0.55, true).l(15.4, 9.0 + b, 9.4, 14.4 + b, 'r', 0.55, true);
    P.l(12.0, 9.0 + b, 12.0, 14.4 + b, 'g', 0.42, true);
    P.r(9.4, 12.6 + b, 5.2, 0.6, 'a'); P.r(9.2, 13.8 + b, 5.6, 1.25, 'g');
    P.e(12.0, 14.4 + b, 0.9, 0.7, 'r'); P.d(12.0, 14.3 + b, 'q', 0.35, 0.35);
    // 斷頸護領與衝天烈焰（無頭鬼將最帥標誌！）
    P.e(12.0, 8.2 + b, 2.8, 1.0, 'g');
    P.e(12.0, 8.0 + b, 2.0, 0.65, 'n', true);
    P.flame(12.0, 8.2 + b, 4.4, 7.6 + (1 * f) + (W ? 1.6 : 0) + wv(0.2, 3) * 0.5, 'r', 'q', f);
    P.flame(12.0, 7.8 + b, 2.2, 4.6 + (0.6 * f), 'q', 'w', f);
    for (const [x, y] of (f > 0.5 ? [[9.2, 2.0], [14.8, 1.2], [12.2, -0.4]] : [[9.8, 1.2], [14.2, 2.2], [11.8, 0.4]])) P.d(x, y + b, 'q', 0.5, 0.5);
    // 霸氣尖刺玄鐵大肩甲
    P.e(15.6, 8.6 + b, 2.4, 1.7, 'k'); P.l(14.4, 8.0 + b, 17.0, 8.2 + b, 'm', 0.4, true);
    P.t(15.6, 7.2 + b, 16.8, 7.6 + b, 17.8, 5.6 + b, 'g');
    P.e(8.0, 8.8 + b, 2.9, 2.0, 'k'); P.l(6.4, 8.0 + b, 9.6, 8.2 + b, 'm', 0.5, true);
    for (const [x, h] of [[5.8, 5.6], [7.6, 5.0], [9.2, 5.8]]) P.t(x - 0.5, 7.2 + b, x + 0.5, 7.2 + b, x - 0.2, h + b, 'g');
    // 近側玄甲重臂與長柄青龍鬼頭大刀
    const nh = W ? [8.8, 4.6] : A ? [4.8, 12.6] : [6.0, 13.4 + b];
    const el = W ? [7.4, 8.4] : A ? [6.6, 11.6] : [6.6, 11.8 + b];
    P.l(8.4, 10.0 + b, el[0], el[1], 'n', 1.85).l(el[0], el[1], nh[0], nh[1], 'k', 1.55);
    P.e(el[0], el[1], 1.1, 0.95, 'g');
    if (W || A) { const fh2 = W ? [13.6, 5.6] : [9.8, 13.0]; P.l(15.0, 9.6 + b, fh2[0], fh2[1], 'k', 1.3); }
    guandao(P, nh[0], nh[1], W ? -52 : A ? 178 : 102, W ? 4.6 : A ? 2.2 : 7.0, W ? 6.0 : 7.2, 1.45);
    P.e(nh[0], nh[1], 1.1, 1.0, 'g');
    if (A) P.curve(1.0, 3.4, -3.6, 12.6, 1.4, 21.0, 0.5, 'w', true, 12);
  });

  // ====================================================================
  //  無相鏡主
  // ====================================================================
  MON_DRAW.void58 = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br + wv() * 0.3, sw = (-0.3 + 1 * f) + wv(-0.15) * 0.7;
    const P = A ? tf(P0, 12, 12, 1, -1.6, 0, -0.06) : H ? tf(P0, 12, 12, 1, 1.0, -0.4, 0.08) : P0;
    // 身後的大鏡框
    const rc = [12.8, 7.4 + b], R = 7.4;
    for (let k = 0; k < 48; k++) { const [x0, y0] = ring(rc[0], rc[1], R, R * 1.06, k * Math.PI / 24), [x1, y1] = ring(rc[0], rc[1], R, R * 1.06, (k + 1) * Math.PI / 24); P.l(x0, y0, x1, y1, 'k', 0.9); P.l(x0, y0, x1, y1, 'h', 0.3, true); }
    for (let i = 0; i < 8; i++) { const [x, y] = ring(rc[0], rc[1], R, R * 1.06, i * Math.PI / 4 + Math.PI / 8); P.e(x, y, 0.75, 0.75, 'g'); }
    // 長袍：一層層往下散開，下擺碎成鏡片
    quad(P, [9.2, 7.8 + b], [15.8, 7.8 + b], [20.8 + sw * 0.4, 20.6], [4.2 + sw * 0.4, 20.6], 'a');
    quad(P, [10.4, 9.0 + b], [14.6, 9.0 + b], [17.4 + sw * 0.4, 20.4], [7.6 + sw * 0.4, 20.4], 'b');
    P.l(12.4, 9.4 + b, 12.6 + sw * 0.4, 20.2, 'h', 0.3, true);
    for (let i = 0; i < 8; i++) { const x = 4.8 + i * 2.1 + sw * 0.4; P.t(x - 0.9, 20.4, x + 0.9, 20.4, x + (i % 2 ? 0.4 : -0.4), 22.2 + (i % 3) * 0.4, i % 2 ? 'q' : 'a'); }
    P.r(8.8, 12.2 + b, 7.4, 1.0, 'k'); P.e(12.4, 12.7 + b, 0.9, 0.7, 'q');
    // 衣褶：從腰帶往下散開，越下面越開；下襬一圈雲紋
    for (const [x0, c, x1] of [[9.4, 7.4, 5.6], [10.4, 9.2, 7.6], [11.4, 11.0, 10.2], [13.6, 14.0, 14.8], [14.6, 15.8, 17.4], [15.4, 17.6, 19.4]]) P.fold(x0, 13.4 + b, c + sw * 0.2, 16.4, x1 + sw * 0.4, 20.2, x1 > 7.8 && x1 < 17 ? 'b' : 'a', 0.34);
    for (const [x0, c, x1] of [[10.4, 10.8, 11.6], [14.6, 14.2, 13.2]]) P.fold(x0, 8.6 + b, c, 10.4 + b, x1, 12.0 + b, 'b');
    for (let i = 0; i < 6; i++) { const x = 6.4 + i * 2.5 + sw * 0.4; P.curve(x - 1.0, 19.6, x - 0.2, 18.4, x + 0.6, 19.4, 0.3, 'k', true, 8); P.d(x + 0.3, 19.2, 'k', 0.4, 0.4); }
    // 寬袖：遠側
    const fs = W ? [[15.4, 8.6 + b], [19.0, 4.6], [21.6, 6.4]] : A ? [[15.4, 8.6 + b], [18.6, 10.6], [20.0, 13.6]] : [[15.4, 8.6 + b], [17.8, 12.6], [19.8, 16.2 + sw]];
    P.l(fs[0][0], fs[0][1], fs[1][0], fs[1][1], 'b', 1.8);
    P.t(fs[1][0] - 1.4, fs[1][1] - 0.6, fs[1][0] + 1.4, fs[1][1] + 0.6, fs[2][0], fs[2][1], 'b');
    // 高領
    P.t(9.6, 8.4 + b, 11.6, 6.6 + b, 10.6, 9.6 + b, 'b').t(15.4, 8.4 + b, 13.4, 6.6 + b, 14.4, 9.6 + b, 'b');
    // 頭：一面鏡子，鏡面上沒有臉
    const hx = 12.4, hy = 4.6 + b;
    P.e(hx, hy, 2.9, 3.5, 'k');
    P.e(hx, hy, 2.2, 2.8, 'q');
    P.l(hx - 1.4, hy - 1.0, hx - 0.2, hy - 2.4, 'w', 0.45, true).l(hx - 0.8, hy + 0.4, hx + 0.8, hy - 1.6, 'c', 0.3, true);
    P.e(hx, hy - 3.6, 0.8, 0.6, 'g'); P.e(hx, hy + 3.6, 0.7, 0.5, 'g');
    if (W) { P.d(hx - 1.2, hy - 0.2, 'e', 0.6, 0.5).d(hx + 0.4, hy - 0.2, 'e', 0.6, 0.5); P.l(hx - 0.8, hy + 1.4, hx + 0.2, hy + 1.4, 'e', 0.3, true); }
    if (A) for (const r of [0.8, 1.6]) P.e(hx, hy, r, r * 1.2, 'm', true), P.e(hx, hy, r - 0.35, (r - 0.35) * 1.2, 'q', true);
    if (H) P.l(hx + 1.2, hy - 2.2, hx - 0.6, hy + 0.6, 'o', 0.3, true).l(hx - 0.6, hy + 0.6, hx + 0.2, hy + 2.4, 'o', 0.3, true);
    // 繞著身體飄的鏡片
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + (MonArt.LP == null ? 0.35 * f : MonArt.LP * Math.PI * 2 / 3) + (W ? 0.6 : 0), x = 12.6 + Math.cos(a) * 9.4, y = 12.6 + Math.sin(a) * 4.2 + b;
      const s = 1.0 + (i % 2) * 0.4;
      quad(P, [x, y - s * 1.4], [x + s * 0.8, y], [x, y + s * 1.4], [x - s * 0.8, y], i % 2 ? 'q' : 'h');
      P.l(x - s * 0.3, y - s * 0.6, x + s * 0.1, y - s * 0.9, 'w', 0.25, true);
    }
    // 寬袖：近側，袖口伸出蒼白的手
    const ns = W ? [[9.4, 8.8 + b], [6.0, 4.6], [3.6, 5.8]] : A ? [[9.4, 8.8 + b], [5.0, 9.4], [1.6, 9.8]] : [[9.4, 8.8 + b], [6.8, 12.6], [5.0, 16.2 + sw]];
    P.l(ns[0][0], ns[0][1], ns[1][0], ns[1][1], 'a', 2.0);
    P.t(ns[1][0] - 1.6, ns[1][1] - 0.8, ns[1][0] + 1.6, ns[1][1] + 0.8, ns[2][0], ns[2][1], 'a');
    P.l(ns[1][0] - 1.4, ns[1][1] + 0.2, ns[2][0] + 0.4, ns[2][1], 'h', 0.3, true);
    const hd = ns[2]; P.e(hd[0], hd[1], 0.7, 0.6, 'h');
    for (const d of [-0.4, 0.2]) P.l(hd[0], hd[1] + d, hd[0] - 1.4, hd[1] + d + (W ? -0.6 : 0.4), 'h', 0.25, true);
    if (A) for (const [x, y] of [[-1.4, 6.6], [-2.6, 10.6], [-1.0, 14.0]]) quad(P, [x, y - 1.0], [x + 0.6, y], [x, y + 1.0], [x - 0.6, y], 'q');
  });

  // ====================================================================
  //  雷閣舊主：霸氣雷麒麟・昂首披金甲、背負九霄雷鼓天環、電鬃奔雷之瑞獸尊主
  // ====================================================================
  MON_DRAW.thunder58 = posed(function (P0, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br, sw = 0.7 * f + wv(-0.2) * 0.8, sd = MonArt.LP == null ? (f > 0.5 ? 3 : 0) : Math.floor(MonArt.LP * 10);
    const P = A ? tf(P0, 13, 23, 1, -2.0, -0.3, -0.06) : H ? tf(P0, 13, 23, 1, 1.0, 0, 0.06) : W ? tf(P0, 13, 23, 1, 0.5, -0.4, 0.04) : P0;
    // 背後的九霄雷鼓天環：高聳莊嚴的金輪與七面朱金戰鼓
    const rc = [14.2, 8.8 + b], R = 9.4;
    for (let k = 0; k < 34; k++) {
      const a0 = (176 + k * 5.6) * D2R, a1 = (176 + (k + 1) * 5.6) * D2R;
      const [x0, y0] = ring(rc[0], rc[1], R, R * 0.92, a0), [x1, y1] = ring(rc[0], rc[1], R, R * 0.92, a1);
      P.l(x0, y0, x1, y1, 'g', 1.05);
      P.l(x0, y0, x1, y1, 'y', 0.35, true);
    }
    const drums = [];
    for (let i = 0; i < 7; i++) drums.push(ring(rc[0], rc[1], R, R * 0.92, (186 + i * 28) * D2R));
    // 鼓與鼓之間奔湧的熾白青電
    for (let i = 0; i < 6; i++) {
      bolt(P, drums[i][0], drums[i][1], drums[i + 1][0], drums[i + 1][1], 4, 1.0, 'c', 0.45, i + sd);
      if ((i + (sd ? 1 : 0) + (sd >> 1)) % 2 || W) bolt(P, drums[i][0], drums[i][1], drums[i + 1][0], drums[i + 1][1], 4, 0.6, 'w', 0.22, i + 7);
    }
    drums.forEach(([x, y], i) => {
      const d0 = MonArt.LP == null ? 1 : (MonArt.LP - i / 7 + 1) % 1, hit = d0 < 0.2 ? 1 - d0 / 0.2 : 0;   // 七面鼓一面一面輪流震
      P.e(x, y, 2.0 + hit * 0.5, 2.0 + hit * 0.5, 'j'); P.e(x, y, 1.35 + hit * 0.35, 1.35 + hit * 0.35, hit > 0.5 ? 'w' : 'k');
      // 鼓面太極雷紋
      P.l(x - 0.65, y - 0.35, x + 0.65, y + 0.35, 'g', 0.32, true);
      P.e(x - 0.3, y - 0.2, 0.35, 0.35, 'j', true); P.e(x + 0.3, y + 0.2, 0.35, 0.35, 'j', true);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.78; P.d(x + Math.cos(a) * 1.75 - 0.2, y + Math.sin(a) * 1.75 - 0.2, 'g', 0.45, 0.45); }
    });
    // 奔雷尾：飛揚分岔的活閃電尾＋電漿亮芯
    P.l(19.6, 13.8 + b, 22.0, 11.4, 'b', 1.4).l(22.0, 11.4, 21.0, 8.8, 'a', 1.1).l(21.0, 8.8, 23.6 + sw, 5.6, 'c', 0.9, true);
    P.t(22.2 + sw, 7.2, 24.4 + sw, 5.2, 24.6 + sw, 2.4, 'c', true);
    P.t(22.6 + sw, 6.2, 24.2 + sw, 4.8, 23.6 + sw, 3.2, 'w', true);
    bolt(P, 20.6, 12.6 + b, 24.0 + sw, 7.8, 3, 0.9, 'w', 0.28, sd ? sd : 4);
    // 遠側流線修長四肢（矯健豹姿，不再笨重短粗）
    leg(P, [10.4, 15.6], [8.8, 19.2], [7.2, 22.8], 1.35, 1.0, 'b', 1.15);
    leg(P, [19.4, 15.2], [21.4, 19.0], [21.2, 22.8], 1.45, 1.05, 'b', 1.15);
    // 流線矯健的奔雷麒麟軀幹（昂挺肩胸、精瘦上收豹腰、敏捷弓背蓄勢！）
    tube(P, 10.6, 13.6 + b, 15.4, 14.2 + b, 19.4, 13.8 + b, 3.1, 2.4, 'a', 16);
    P.e(10.6, 13.4 + b, 3.4, 2.8, 'a');   // 精悍胸廓
    P.e(19.2, 14.0 + b, 2.7, 2.5, 'a');   // 結實後臀
    // 上收的流線銀腹弧線（瞬間拉出修長流線腰身！）
    P.curve(11.4, 16.0 + b, 15.0, 15.2 + b, 18.2, 16.0 + b, 0.5, 'h', true, 10);
    // 身側斜掠流光雷紋
    for (const [x0, y0] of [[12.4, 12.6], [15.4, 13.0], [18.2, 12.8]]) {
      P.l(x0, y0 + b, x0 + 1.2, y0 + 0.9 + b, 'c', 0.38, true);
      P.l(x0 + 1.2, y0 + 0.9 + b, x0 + 0.3, y0 + 1.9 + b, 'w', 0.28, true);
      P.l(x0 + 0.3, y0 + 1.9 + b, x0 + 1.6, y0 + 2.6 + b, 'c', 0.32, true);
    }
    // 疾風後掠的流線銀青電鬃（順著背脊往後狂飆，充滿速度感！）
    for (let i = 0; i < 9; i++) {
      const t = i / 8, bx = 8.4 + t * 5.6, by = 11.4 + t * 1.4 + b;
      const l = 4.0 + (i % 2) * 1.8 + (W ? 1.0 : 0);
      P.t(bx - 0.7, by - 0.6, bx + 0.7, by + 0.7, bx + l * 0.92 + sw, by - l * 0.55, i % 2 ? 'c' : 'v', i % 2 === 1);
      if (i % 2) P.l(bx, by, bx + l * 0.72 + sw, by - l * 0.42, 'w', 0.25, true);
    }
    // 胸前銳角流線金甲護胸＋護肩
    P.t(6.8, 13.0 + b, 11.2, 11.8 + b, 9.6, 15.8 + b, 'g');
    P.t(7.6, 13.4 + b, 10.6, 12.4 + b, 9.4, 15.0 + b, 'y', true);
    P.e(10.6, 13.6 + b, 1.8, 1.15, 'g'); P.e(10.3, 13.5 + b, 0.9, 0.55, 'y', true);
    // 近側修長矯健四肢（前肢修長斜探踏雷、後肢優雅彎弓＋流電踝羽！）
    const lift = W ? -2.8 : A ? -3.6 : 0;
    const fpx = W ? 4.4 : A ? 2.6 : 5.0, fpy = 22.8 + lift;
    leg(P, [10.0, 15.4 + b * 0.5], [A ? 6.0 : 7.4, 19.2 + lift * 0.5], [fpx, fpy], 1.55, 1.12, 'a', 1.25);
    P.e(A ? 6.0 : 7.4, 19.2 + lift * 0.5, 0.9, 0.75, 'g');
    P.t(fpx + 0.8, fpy - 0.6, fpx + 1.4, fpy - 1.4, fpx + 3.2 + sw * 0.5, fpy - 2.2, 'c', true);
    for (const d of [-0.9, 0, 0.9]) P.t(fpx + d - 0.3, fpy + 0.1, fpx + d + 0.3, fpy + 0.1, fpx + d - 0.9, fpy + 1.1, 'y', true);
    leg(P, [18.8, 15.2], [20.6, 19.0], [19.0, 22.9], 1.65, 1.15, 'a', 1.3);
    P.e(20.6, 19.0, 0.9, 0.75, 'g');
    P.t(19.8, 22.0, 20.6, 21.0, 22.4 + sw * 0.5, 20.4, 'c', true);
    for (const d of [-0.8, 0, 0.8]) P.t(19.0 + d - 0.3, 23.0, 19.0 + d + 0.3, 23.0, 19.0 + d - 0.7, 23.8, 't');
    // 昂揚流線前探的雷麒麟首＋修長頸項
    const HP = tf(P, 6.2, 10.8, 1.22, -0.4, 0.0, W ? -0.14 : A ? 0.12 : 0.03);
    const hx = W ? 5.2 : A ? 3.4 : 4.8, hy = (W ? 9.0 : A ? 11.2 : 10.2) + b;
    const jaw = W ? 1.0 : A ? 0.95 : H ? 0.1 : ((0.28 + 0.1 * f));
    tube(P, 10.0, 12.6 + b, 8.2, 10.6 + b, hx + 1.4, hy + 0.6, 2.0, 1.5, 'a', 10);
    // 頭骨與凌厲吻部
    HP.e(hx + 1.0, hy - 0.4, 2.5, 2.1, 'a');
    HP.t(hx + 0.8, hy - 1.8, hx - 3.4, hy - 0.6, hx + 1.0, hy + 0.7, 'a');
    HP.t(hx - 3.4, hy - 0.6, hx - 3.8, hy + 0.5, hx + 1.0, hy + 0.7, 'a');
    // 下顎與銳牙
    const jd = jaw * 1.6;
    HP.t(hx + 0.8, hy + 0.5, hx - 3.1, hy + 0.8 + jd * 0.4, hx + 1.0, hy + 1.9, 'a');
    HP.t(hx - 3.1, hy + 0.8 + jd * 0.4, hx - 2.6, hy + 1.6 + jd, hx + 1.0, hy + 1.9, 'a');
    if (jaw > 0.25) {
      quad(HP, [hx + 0.5, hy + 0.6], [hx - 2.8, hy + 0.7], [hx - 2.4, hy + 0.8 + jd], [hx + 0.5, hy + 1.5], 'm', true);
      for (const x of [-2.5, -1.3]) HP.t(hx + x, hy + 0.6, hx + x + 0.42, hy + 0.6, hx + x + 0.2, hy + 1.5, 't', true);
      HP.t(hx - 2.6, hy + 0.7 + jd, hx - 2.1, hy + 0.7 + jd, hx - 2.35, hy + jd - 0.2, 't', true);
    }
    HP.d(hx - 3.4, hy - 0.3, 'o', 0.45, 0.4);
    // 飄逸雷光龍鬚（從嘴角與下顎向後飛揚）
    HP.curve(hx - 2.6, hy + 0.5, hx - 0.4, hy + 2.4, hx + 2.8 + sw, hy + 2.2 + jd * 0.4, 0.35, 'c', true, 10);
    HP.t(hx - 1.2, hy + 1.6 + jd, hx + 0.6, hy + 1.8 + jd * 0.5, hx + 1.4 + sw * 0.6, hy + 3.6 + jd, 'c', true);
    // 銳利眉脊＋熾金雷目＋電光拖尾
    HP.l(hx - 2.2, hy - 1.5, hx + 1.0, hy - 1.9, 'g', 0.65);
    if (H) HP.l(hx - 1.2, hy - 0.7, hx + 0.4, hy - 0.8, 'o', 0.35, true);
    else {
      HP.t(hx - 1.5, hy - 0.6, hx + 0.5, hy - 1.1, hx + 0.1, hy - 0.3, 'e', true);
      HP.d(hx - 0.8, hy - 0.85, 'w', 0.35, 0.35);
      HP.l(hx + 0.4, hy - 1.0, hx + 2.4, hy - 1.6, 'c', 0.3, true);
    }
    // 威風鋸齒金雷獨角（斜前上刺破雲霄，帶亮白電心！）
    HP.t(hx - 0.8, hy - 1.5, hx + 1.4, hy - 1.9, hx - 2.8, hy - 7.8, 'g');
    HP.t(hx - 0.2, hy - 1.7, hx + 0.8, hy - 1.9, hx - 2.2, hy - 6.8, 'y', true);
    HP.l(hx + 0.2, hy - 2.0, hx - 2.0, hy - 6.4, 'w', 0.28, true);
    // 後掠雙尖耳＋頭冠電羽
    HP.t(hx + 1.6, hy - 1.6, hx + 3.2, hy - 1.0, hx + 5.2, hy - 4.0, 'a');
    HP.t(hx + 2.0, hy - 1.4, hx + 3.0, hy - 1.1, hx + 4.4, hy - 3.2, 'c', true);
    // 蓄力時天鼓奔雷、出手時獨角爆射連環閃電
    if (W) for (let i = 0; i < 3; i++) bolt(P, drums[i * 3][0], drums[i * 3][1], drums[i * 3][0] + (i - 1) * 2.2, drums[i * 3][1] - 5.4, 4, 1.0, 'c', 0.42, i);
    if (A) {
      bolt(P, hx - 2.2, hy - 7.2, -3.4, hy - 4.4, 6, 1.2, 'c', 0.62, 2);
      bolt(P, hx - 2.2, hy - 7.2, -3.0, hy + 1.6, 5, 1.0, 'w', 0.36, 5);
      bolt(P, fpx - 1.0, fpy, -2.0, fpy - 1.4, 4, 0.8, 'c', 0.38, 8);
    }
  });

  // ---------- 顏色 ----------
  const pal = (id, o) => { for (const T of [typeof ENEMIES !== 'undefined' ? ENEMIES : null, typeof FINAL_ENEMIES !== 'undefined' ? FINAL_ENEMIES : null]) if (T && T[id] && T[id].pal) Object.assign(T[id].pal, o); };
  pal('zombieking', { g: '#a87c1e', c: '#ffe488', n: '#181014', j: '#c8d4e0', w: '#f8f6ea', q: '#f4d458', m: MOUTH, v: '#58c88c', s: '#9ac0aa' });
  pal('swordsoul', { k: '#d8b048', m: MOUTH, n: '#3a4a6a' });
  pal('halberdsoul', { k: '#dfe6f2', j: '#4a2010', r: '#e03424', q: '#fff2b8', f: '#ff7024', w: '#fffaf0', n: '#24080c', g: '#b88824' });
  pal('yandemon', { n: '#0e0614', k: '#d8dce8', h: '#1a1420', s: '#f0dcd0', r: '#a01020', w: '#ffffff', m: '#3a0010' });
  pal('qianhui', { k: '#6e4c24', q: '#f0c868', n: '#14081e', g: '#c8d0ec', c: '#f2f8ff', m: '#2a0418', j: '#9a7840', h: '#3a2254', r: '#582e78' });
  pal('wargeneral', { a: '#424252', b: '#241822', k: '#7c8498', j: '#3a2414', q: '#ffd878', w: '#fff8e0', r: '#b82018', g: '#d4a238', n: '#120810', m: '#c8d2e2' });
  pal('wuxiang', { k: '#8a90a8', q: '#dceeff', n: '#5a5a78', c: '#ffffff', m: '#b0c0e0', g: '#c8a050' });
  pal('bellsoul', { a: '#384698', b: '#1c2458', c: '#70f0ff', k: '#f4e6c0', j: '#c8281c', g: '#f0be40', y: '#fff098', m: MOUTH, t: '#fffaf0', n: '#14143e', v: '#5e70e8', w: '#ffffff' });

  // ---------- 戰場上的大小、位置；圖鑑也用新造型 ----------
  const FORMS = { zombieking: 'king58', swordsoul: 'soul58', halberdsoul: 'halb58', yandemon: 'heart58', qianhui: 'regret58', wargeneral: 'headless58', wuxiang: 'void58', bellsoul: 'thunder58' };
  if (typeof MonFx43 !== 'undefined') { MonFx43.noHalo = MonFx43.noHalo || {}; for (const k in FORMS) MonFx43.noHalo[FORMS[k]] = 1; }
  if (MonArt.MAT43) { Object.assign(MonArt.MAT43.ethereal, { soul58: 1, regret58: 1, void58: 1 }); MonArt.MAT43.fur.thunder58 = 1; }
  Object.assign(BOSS57.T, {
    zombieking: { s: 58, form: 'king58', x: 246, foot: 171, hit: [246, 118, 106], top: 56, mouth: [238, 86], lunge: 0.7, noShadow: false, glow: 100, bar: 76 },
    swordsoul: { s: 60, form: 'soul58', x: 246, foot: 170, hit: [244, 108, 104], top: 48, mouth: [236, 78], lunge: 0.6, glow: 110, bar: 80 },
    halberdsoul: { s: 62, form: 'halb58', x: 246, foot: 171, hit: [244, 116, 108], top: 52, mouth: [236, 75], lunge: 0.8, glow: 104, bar: 80 },
    yandemon: { s: 64, form: 'heart58', x: 244, foot: 171, hit: [252, 106, 110], top: 46, mouth: [254, 74], lunge: 0.5, glow: 116, bar: 84 },
    qianhui: { s: 62, form: 'regret58', x: 244, foot: 177, hit: [250, 112, 104], top: 50, mouth: [244, 64], lunge: 0.5, glow: 120, bar: 86 },
    wargeneral: { s: 70, form: 'headless58', x: 244, foot: 172, hit: [244, 108, 120], top: 36, mouth: [240, 72], lunge: 0.6, glow: 120, bar: 88 },
    wuxiang: { s: 70, form: 'void58', x: 246, foot: 170, hit: [250, 98, 120], top: 32, mouth: [246, 62], lunge: 0.4, glow: 124, bar: 88 },
    bellsoul: { s: 76, form: 'thunder58', x: 240, foot: 174, ground: true, hit: [234, 112, 110], top: 34, mouth: [186, 118], lunge: 0.5, noShadow: false, glow: 120, bar: 92 },
  });
  BOSS57._c = {};
  // 圖鑑、擊倒卡、劇情頭像也畫新造型
  const sp0 = Layers.below('MonArt.sprite', 'v58boss', MonArt);
  Layers.add('MonArt.sprite', 'v58boss', function (id) {
    const fm = FORMS[id];
    if (!fm || !MON_DRAW[fm] || typeof MON_FORM === 'undefined') return sp0.apply(this, arguments);
    const had = Object.prototype.hasOwnProperty.call(MON_FORM, id), f0 = MON_FORM[id];
    MON_FORM[id] = fm;
    try { return sp0.apply(this, arguments); } finally { if (had) MON_FORM[id] = f0; else delete MON_FORM[id]; }
  }, MonArt);
})();

;
// ===== [v60combatfx.js] 補齊主動技特效、姿勢與反光 =====
// ============================================================
//  v60：戰鬥動作、技能特效與光影統整加強
//  ・補齊 v44rebal／復活技／親傳技等 22 招尚未接上專屬長動畫的主動技能
//    （修復 血煞魔焰掌／潮聲長明／鏡照破綻 原本找不到 VFX 的問題；
//      全遊戲 70 招主動技統一為 1.1～2.8 秒完整四段節奏：蓄勢→出手→命中→餘韻）
//  ・補齊所有主動技的戰鬥動作（POSE39.skill），新增「架招反擊 parry」與「沙漏馭時 hourglass」姿勢
//  ・戰場光影互動：施放招式時於地面（GY=166）投射屬性漫反射光暈，放大招壓暗時補上柔和聚光暗角
//  （載入順序：放在 index.html 最尾端，所有技能與動作系統之後；只改視覺與音效，不動傷害與存檔）
// ============================================================
(function () {
  if (typeof Explore === 'undefined' || typeof VFX === 'undefined' || typeof FX === 'undefined') return;

  const seg = FX.seg, lerp = FX.lerp, RING = FX.ring, STAR = FX.star, GLOW = FX.glow, LINE = FX.line;
  const CL = (v) => Math.max(0, Math.min(1, v));
  const OUT = (q) => 1 - (1 - q) * (1 - q), IN = (q) => q * q;
  const GY = 166;
  const R = (e, i) => { const v = Math.sin((e.seed || 1) * 0.37 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const TG = (e) => e.to[0] || { x: 240, y: 142, h: 48 };
  const LIST = (e) => (e.to && e.to.length ? e.to : [TG(e)]);
  const XS = (e) => (e.party && e.party.length ? e.party : [e.from]).map(m => m.x);
  const PMID = (e) => { const xs = XS(e); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: e.from.y }; };
  const TOP = (t) => t.y - (t.h || 40) / 2;
  const P = (g, x, y, w, h, c, a = 1) => { g.globalAlpha = CL(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const ELL = (g, x, y, rx, ry, c, a = 1) => FX.disc ? FX.disc(g, x, y, rx, ry, c, CL(a)) : (g.globalAlpha = CL(a), g.fillStyle = c, g.fillRect(Math.round(x - rx), Math.round(y - ry), Math.max(1, Math.round(rx * 2)), Math.max(1, Math.round(ry * 2))));
  const BEAM = (g, x1, y1, x2, y2, w, c, a = 1) => { LINE(g, x1, y1, x2, y2, w, c, 0.48 * CL(a)); LINE(g, x1, y1, x2, y2, Math.max(1, w / 3), '#ffffff', CL(a)); };
  const LIT = (g, fn) => { g.save(); try { g.globalCompositeOperation = 'lighter'; fn(); } finally { g.restore(); } };   // 出錯也要 restore，不然畫布會一直偏移
  const ONCE = (e, k, fn) => FX.once(e, k, fn);
  const AT = (e, p, at, k, fn) => { if (p >= at) ONCE(e, k, fn); };
  const quiet = () => typeof Sfx === 'undefined' || !!(Explore.run && Explore.run.fast);
  const SND = (e, k, name) => ONCE(e, '♪' + k, () => { if (!quiet() && Sfx.play) try { Sfx.play(name); } catch (err) { Dbg.err(err); } });
  const SAT = (e, p, at, name, k) => { if (p >= at) SND(e, k || name + '@' + at, name); };
  const BURST = (x, y, n, cols, sp, life, gr, sz) => Explore.burst(x, y, n, cols, sp, life, gr, sz);
  const SHAKE = (v) => { Explore.shake = Math.max(Explore.shake || 0, v); };
  const SPK = (x, y, vx, vy, gr, life, c, s = 1) => { if (!Explore.headless) Explore.sparks.push({ x, y, vx, vy, g: gr, t: 0, life, c, s }); };
  const HEAL = (g, e, p, cols, cross) => FX.heal(g, e, CL(p), cols, cross);
  const DARK = (g, a) => { if (a > 0.003) { g.globalAlpha = CL(a); g.fillStyle = '#040410'; g.fillRect(0, 0, 320, 180); } };

  const PALM = ['...r.r....', '.r.r.r.r..', '.r.r.r.r..', '.r.r.r.r..', '.rrrrrrr..', '.rrrrrrr.r', '.rrrrrrrrr', '.rrrrrrrr.', '..rrrrrr..', '..rrrrrr..', '...rrrr...'];
  const NOTE = ['..y..', '..yy.', '..y.y', '..y..', 'yyy..', 'yy...'];
  const SPR = (g, rows, pal, x, y, s = 1, a = 1) => {
    const h = rows.length, w = rows[0].length, ox = Math.round(x - w * s / 2), oy = Math.round(y - h * s / 2);
    g.globalAlpha = CL(a);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = rows[j][i]; if (c === '.') continue; g.fillStyle = pal[c]; g.fillRect(ox + i * s, oy + j * s, s, s); }
  };
  const flame = (g, x, y, h, w, cols, t, a = 1) => {
    for (let i = -w; i <= w; i++) {
      const hh = Math.max(1, h * (1 - Math.abs(i) / (w + 1)) * (0.7 + 0.3 * Math.sin(t * 24 + i * 1.7)));
      P(g, x + i, y - hh, 1, hh, cols[0], a);
      if (hh > 3) P(g, x + i, y - hh * 0.6, 1, hh * 0.6, cols[1], a);
      if (hh > 5 && Math.abs(i) <= w / 2) P(g, x + i, y - hh * 0.3, 1, hh * 0.3, cols[2], a);
    }
  };
  const bolt = (g, x0, y0, x1, y1, w, col, sd) => {
    const pts = [[x0, y0]], n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 10));
    for (let i = 1; i < n; i++) { const u = i / n; pts.push([lerp(x0, x1, u) + Math.sin(sd * 37 + i * 7.3) * 6, lerp(y0, y1, u)]); }
    pts.push([x1, y1]);
    for (const [lw, c, al] of [[w, col, 0.55], [Math.max(1, w / 3), '#ffffff', 1]]) {
      for (let i = 0; i < pts.length - 1; i++) LINE(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], lw, c, al);
    }
  };
  const bellShape = (g, cx, by, w, h, body, hi, rim, a) => Fx201.bell(g, cx, by, w, h, body, hi, rim, a);   // by＝鐘口；v201：畫法在 art-09，兩支檔案共用一份
  const fu = (g, x, y, rot, a) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = CL(a);
    g.fillStyle = '#f0d860'; g.fillRect(-4, -8, 8, 16); g.fillStyle = '#c8a830'; g.fillRect(-4, -8, 8, 1); g.fillRect(-4, 7, 8, 1);
    g.fillStyle = '#c81818'; g.fillRect(-2, -6, 4, 1); g.fillRect(0, -6, 1, 11); g.fillRect(-2, -1, 5, 1); g.fillRect(-2, 3, 4, 1);
    g.restore();
  };

  const WIND60 = {};
  const def = (k, life, imp, wind, fn) => {
    VFX[k] = (g, e, p) => fn(g, e, p, imp) || {};
    if (typeof VFX_LIFE !== 'undefined') VFX_LIFE[k] = life;
    if (Explore.fxImp) Explore.fxImp[k] = imp;
    WIND60[k] = wind;
  };

  // ============================================================
  //  1. 修復 3 招原本沒有 VFX 的親傳絕學
  // ============================================================
  // 血煞魔焰掌：紅黑煞氣聚掌 → 烈焰巨掌轟落碎甲 → 赤炎衝擊波與火星
  def('xuemozhang', 1.9, 0.48, 'wu_fire', (g, e, p, imp) => {
    const t = TG(e), c = e.from;
    DARK(g, 0.32 * seg(p, 0.06, 0.32) * (1 - seg(p, 0.68, 0.95)));
    if (p < 0.36) {
      const u = seg(p, 0, 0.32);
      LIT(g, () => {
        GLOW(g, c.x + 8, c.y - 10, 8 + u * 16, '#ff2828', 0.65);
        flame(g, c.x + 8, c.y - 4, 6 + u * 14, 4, ['#a01018', '#ff3820', '#ffd070'], e.t, 0.9);
      });
      for (let i = 0; i < 6; i++) {
        const an = e.t * 8 + i * 1.047, rr = (1 - u) * 20 + 4;
        P(g, c.x + 8 + Math.cos(an) * rr, c.y - 10 + Math.sin(an) * rr * 0.7, 2, 2, i % 2 ? '#ff4030' : '#ffb040', 0.85);
      }
    }
    SAT(e, p, 0.28, 'x_firewave');
    const q = seg(p, 0.28, imp);
    if (q > 0 && q < 1) {
      const x = lerp(c.x + 12, t.x, IN(q)), y = lerp(c.y - 12, t.y, q), sc = Math.round(lerp(1, 4, q));
      LIT(g, () => {
        for (let k = 1; k <= 5; k++) GLOW(g, x - k * 8, y, Math.max(2, 12 - k * 2), k < 3 ? '#ff5020' : '#a01020', 0.55);
        GLOW(g, x, y, 10 * sc, '#ff3020', 0.55);
        SPR(g, PALM, { r: '#ff3828' }, x, y, sc, 0.95);
        SPR(g, PALM, { r: '#ffe090' }, x, y, Math.max(1, sc - 1), 0.55);
      });
    }
    const r = seg(p, imp, 1);
    if (r > 0) {
      const a = 1 - r;
      LIT(g, () => {
        GLOW(g, t.x, t.y, 30 * a + 4, '#ff3020', 0.8 * a);
        SPR(g, PALM, { r: '#ff2820' }, t.x, t.y, 4, (1 - seg(r, 0.45, 1)) * 0.85);
        flame(g, t.x, GY, 28 * a + 4, 14, ['#901018', '#ff4820', '#ffe080'], e.t, 0.85 * a);
      });
      RING(g, t.x, t.y, 6 + r * 42, 3.5 * a + 0.6, '#ff4828', a);
      RING(g, t.x, GY, 8 + r * 54, 2.5 * a + 0.5, '#ff8830', a, 0.25);
    }
    SAT(e, p, imp, 'x_palm'); SAT(e, p, imp + 0.04, 'armor_break');
    AT(e, p, imp, 'hit', () => {
      SHAKE(0.45);
      BURST(t.x, t.y, 24, ['#ff2820', '#ff8030', '#ffe890', '#ffffff'], 95, 0.6);
      for (let i = 0; i < 10; i++) SPK(t.x + U.rand(-8, 8), t.y + U.rand(-10, 8), U.rand(-80, 80), U.rand(-110, -25), 260, 0.75, i % 2 ? '#8a8a96' : '#ff6030', 2);
    });
    return { flash: r > 0 && r < 0.06 ? 0.3 : 0 };
  });

  // 潮聲長明：月色漁燈升空 → 銀藍海潮與流螢微光撫過全隊 → 碧金回復餘韻
  def('chaoshengming', 1.9, 0.48, 'wu_water', (g, e, p, imp) => {
    const m = PMID(e), xs = XS(e), x0 = Math.max(8, Math.min(...xs) - 28), x1 = Math.min(200, Math.max(...xs) + 32), a = 1 - seg(p, 0.84, 1);
    const lx = m.x, ly = lerp(e.from.y - 24, 62, OUT(seg(p, 0, 0.35)));
    SAT(e, p, 0, 'x_tide');
    // 長明漁燈
    if (a > 0) {
      LIT(g, () => { GLOW(g, lx, ly, 24 * Math.min(1, p * 4), '#70d8ff', 0.45 * a); GLOW(g, lx, ly, 12, '#ffe890', 0.65 * a); });
      P(g, lx - 3, ly - 5, 6, 1, '#c8a050', a); P(g, lx - 3, ly + 4, 6, 1, '#c8a050', a);
      P(g, lx - 2, ly - 4, 4, 8, '#fff4c8', a * 0.9); P(g, lx - 1, ly - 2, 2, 4, '#ffffff', a);
      for (let k = 0; k < 5; k++) {
        const u = seg(p, 0.08 + k * 0.06, 0.55 + k * 0.06);
        if (u > 0 && u < 1) SPR(g, NOTE, { y: k % 2 ? '#a0e8ff' : '#fff0a0' }, lx + (k - 2) * 14 + Math.sin(u * 7 + k) * 4, ly + 10 - u * 16, 1, (1 - u) * a);
      }
    }
    // 銀藍暖潮
    const q = seg(p, 0.16, imp + 0.12);
    if (q > 0 && q < 1) {
      const front = lerp(x0, x1, q), en = Math.sin(q * Math.PI);
      for (let x = x0; x <= front; x += 2) { const yy = GY - 2 - FX.sea(x * 1.8, e.t * 1.6) * 1.8 * en; P(g, x, yy, 2, GY + 1 - yy, '#3898d8', 0.4 * a * en); }
      FX.surf(g, { q: 0.06 + q * 0.9, x: front, H: 20, dir: 1, gy: GY + 1, L: 44, c: ['#2878c0', '#3898d8', '#e8fcff'], a: 0.9 * a, t: e.t, brk: [0.3, 0.68, 0.88] });
    }
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => e.party.forEach(mm => { GLOW(g, mm.x, mm.y - 4, 16 * (1 - r) + 3, '#70e0ff', 0.45 * (1 - r)); RING(g, mm.x, GY, 4 + r * 18, 1.5, '#ffe898', 1 - r, 0.28); }));
      HEAL(g, e, r, ['#70e0ff', '#ffe898', '#ffffff']);
    }
    SAT(e, p, imp, 'x_heal_chime');
  });

  // 鏡照破綻：古銅靈鏡升起折射 → 金菱準星鎖定破綻 → 銀青破防鏡光貫穿
  def('jingzhao', 1.8, 0.5, 'wu_mirror', (g, e, p, imp) => {
    const t = TG(e), c = e.from, mx = c.x + 18, my = c.y - 26, a = 1 - seg(p, 0.84, 1);
    DARK(g, 0.24 * seg(p, 0.1, 0.35) * (1 - seg(p, 0.7, 0.95)));
    if (p < 0.85) {
      const ma = Math.min(1, p * 7) * a;
      ELL(g, mx, my, 8, 10, '#8a6a30', ma); ELL(g, mx, my, 6.5, 8.5, '#d8ecff', ma);
      ELL(g, mx - 1, my - 1, 4, 6, '#ffffff', ma * 0.85);
      LIT(g, () => GLOW(g, mx, my, 12, '#a8e4ff', 0.5 * ma));
    }
    SAT(e, p, 0.02, 'x_mirror');
    // 鎖定準星收束在敵人破綻上
    const lk = seg(p, 0.14, imp);
    if (lk > 0 && p < 0.82) {
      const R0 = lerp(28, 9, OUT(Math.min(1, lk))), ra = p < imp ? lk : (1 - seg(p, imp, 0.82));
      LIT(g, () => {
        g.globalAlpha = 0.9 * ra; g.strokeStyle = '#ffe878'; g.lineWidth = 1.5; g.beginPath();
        g.moveTo(t.x, t.y - R0); g.lineTo(t.x + R0, t.y); g.lineTo(t.x, t.y + R0); g.lineTo(t.x - R0, t.y); g.closePath(); g.stroke();
        LINE(g, t.x - R0 - 4, t.y, t.x - R0 + 3, t.y, 1, '#ffffff', ra);
        LINE(g, t.x + R0 - 3, t.y, t.x + R0 + 4, t.y, 1, '#ffffff', ra);
        LINE(g, t.x, t.y - R0 - 4, t.x, t.y - R0 + 3, 1, '#ffffff', ra);
        LINE(g, t.x, t.y + R0 - 3, t.x, t.y + R0 + 4, 1, '#ffffff', ra);
      });
    }
    SAT(e, p, 0.24, 'x_lockon');
    const r = seg(p, imp, 1);
    if (r > 0) {
      const ba = 1 - seg(r, 0.35, 0.85);
      if (ba > 0) LIT(g, () => {
        BEAM(g, mx + 5, my, t.x, t.y, 9 * ba + 1, '#80d8ff', ba);
        STAR(g, mx + 5, my, 8 * ba, '#ffffff', ba, 4);
        STAR(g, t.x, t.y, 12 + r * 14, '#ffffff', ba, 4);
      });
      RING(g, t.x, t.y, 4 + r * 32, 2 * (1 - r) + 0.5, '#b8ecff', 1 - r);
    }
    SAT(e, p, imp, 'x_beam');
    AT(e, p, imp, 'hit', () => { SHAKE(0.32); BURST(t.x, t.y, 20, ['#ffffff', '#a0e8ff', '#ffe880'], 85, 0.55); });
    return { flash: r > 0 && r < 0.05 ? 0.26 : 0 };
  });

  // ============================================================
  //  2. 主角親傳技與廚藝絕學（1.3～2.5 秒）
  // ============================================================
  // 百味歸一：五味靈光（甜金、辣朱、酸青、鹹藍、醇紫）匯入大鐵鍋 → 綻放全場五味仙光！
  def('baiwei', 2.5, 0.54, 'wu_cook', (g, e, p, imp) => {
    const c = e.from, list = LIST(e), cx = c.x + 28, cy = 88;
    const FIVE = ['#ffe060', '#ff5838', '#78e878', '#60c8ff', '#d088ff'];
    DARK(g, 0.42 * seg(p, 0.06, 0.35) * (1 - seg(p, 0.72, 0.96)));
    SAT(e, p, 0.04, 'x_campfire');
    // 五味靈光旋入鍋心
    if (p < imp + 0.08) {
      const q = seg(p, 0, imp);
      LIT(g, () => {
        for (let i = 0; i < 5; i++) {
          const an = i * (Math.PI * 2 / 5) + e.t * 4.5, rr = lerp(52, 5, IN(q));
          const x = cx + Math.cos(an) * rr, y = cy + Math.sin(an) * rr * 0.65;
          GLOW(g, x, y, 7, FIVE[i], 0.75);
          P(g, x - 1, y - 1, 3, 3, '#ffffff', 0.9);
          for (let k = 1; k <= 3; k++) {
            const ak = an - k * 0.24, rx = rr + k * 2.5;
            P(g, cx + Math.cos(ak) * rx, cy + Math.sin(ak) * rx * 0.65, 2, 2, FIVE[i], 0.55 - k * 0.14);
          }
        }
        GLOW(g, cx, cy, 10 + q * 18, '#ffe088', 0.65);
      });
      // 金邊大鍋輪廓
      const pa = Math.min(1, p * 6) * (1 - seg(p, imp, imp + 0.08));
      ELL(g, cx, cy + 4, 14, 7, '#3a3438', pa); P(g, cx - 15, cy - 2, 30, 3, '#f0c850', pa);
    }
    SAT(e, p, imp - 0.12, 'x_converge');
    // 爆發：五色仙光長虹橫掃所有敵人
    const r = seg(p, imp, 1);
    if (r > 0) {
      const a = 1 - r;
      LIT(g, () => {
        // v201：五道光從鍋裡散開，又在敵人身上收成一道（原本一路射到畫面右邊，從敵人頭上飛過去）
        const go = OUT(Math.min(1, r * 6)), wide = 1 - seg(r, 0.12, 0.5), ba = 1 - seg(r, 0.4, 0.85);
        FIVE.forEach((col, i) => {
          const tt = list[i % list.length], at = (u) => [lerp(cx, tt.x, u), lerp(cy, tt.y, u) + Math.sin(u * Math.PI) * (i - 2) * 17 * wide];
          for (let k = 0; k < 10; k++) { if (k / 10 >= go) break; const [xa, ya] = at(k / 10), [xb, yb] = at(Math.min(go, (k + 1) / 10)); BEAM(g, xa, ya, xb, yb, (6 - i * 0.3) * ba + 0.8, col, ba * 0.9); }
        });
        STAR(g, cx, cy, 14 + r * 24, '#ffffff', a, 8);
        list.forEach((t, j) => {
          GLOW(g, t.x, t.y, 28 * a + 4, FIVE[j % 5], 0.8 * a);
          RING(g, t.x, t.y, 6 + r * 38, 2.5 * a + 0.5, '#ffe898', a);
        });
      });
    }
    SAT(e, p, imp, 'x_goldboom');
    AT(e, p, imp, 'boom', () => {
      SHAKE(0.5);
      list.forEach(t => BURST(t.x, t.y, 22, [...FIVE, '#ffffff'], 95, 0.65));
    });
    return { flash: r > 0 && r < 0.06 ? 0.38 : 0 };
  });

  // 駝鈴烈火炒：金鈴一響、鐵鍋翻起大漠烈焰旋風橫掃全場
  def('tuolingchao', 1.9, 0.46, 'wu_fire', (g, e, p, imp) => {
    const c = e.from, list = LIST(e), a = 1 - seg(p, 0.86, 1);
    const HOT = ['#c82810', '#ff7820', '#fff098'];
    SAT(e, p, 0, 'x_wokclang');
    if (p < 0.34) {
      const u = seg(p, 0, 0.3);
      LIT(g, () => {
        RING(g, c.x + 12, c.y - 16, 4 + u * 16, 1.5, '#ffe070', 1 - u);
        flame(g, c.x + 12, c.y - 6, 8 + u * 14, 5, HOT, e.t, 0.95);
      });
    }
    SAT(e, p, 0.24, 'x_firewave');
    const q = seg(p, 0.24, 0.78), fx = lerp(c.x + 14, 316, OUT(q));
    if (q > 0 && a > 0) LIT(g, () => {
      for (let x = c.x + 16; x < fx; x += 5) {
        const age = (fx - x) / 90; if (age > 1.3) continue;
        flame(g, x, GY, 16 * Math.max(0.2, 1 - age * 0.65), 3, HOT, e.t + x * 0.12, a * (1 - age * 0.5));
      }
      // 旋風火龍捲前沿
      if (q < 0.95) {
        for (let k = 0; k < 6; k++) {
          const yy = GY - 6 - k * 8, ww = 4 + k * 2.2;
          ELL(g, fx + Math.sin(e.t * 20 + k) * 4, yy, ww, 3, k % 2 ? '#ff8020' : '#ffe070', 0.75 * a);
        }
      }
    });
    list.forEach((t, i) => {
      const st = lerp(0.32, 0.62, i / Math.max(1, list.length)), u = seg(p, st, st + 0.38);
      if (u <= 0) return;
      ONCE(e, 'f' + i, () => { SHAKE(0.24); BURST(t.x, t.y, 16, ['#ff4810', '#ffb030', '#fff4a0', '#ffffff'], 85, 0.55); });
      if (u < 1) LIT(g, () => { flame(g, t.x, GY, ((t.h || 42) + 18) * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * (1 - seg(u, 0.6, 1)), 9, HOT, e.t + i); GLOW(g, t.x, t.y, 20 * (1 - u), '#ff7020', 0.65); });
    });
    SAT(e, p, imp, 'x_boomfire');
    return { flash: p >= imp && p < imp + 0.05 ? 0.2 : 0 };
  });

  // 溪谷烤魚：炭火火星＋竹籤金黃烤魚滋滋生香→暖光飛向傷勢最重的一位隊友回復生命
  def('kaoyu', 1.6, 0.52, 'wu_cook', (g, e, p, imp) => {
    const c = e.from, fx = c.x + 14, a = 1 - seg(p, 0.85, 1);
    const tg = (e.party && e.party.length === 1 ? e.party[0] : null) || (e.party && e.party[0]) || c;
    SAT(e, p, 0, 'x_campfire');
    // 炭火與烤魚
    P(g, fx - 7, GY - 2, 14, 2, '#4a2414', a);
    LIT(g, () => flame(g, fx, GY - 2, 4 + 5 * OUT(seg(p, 0, 0.25)), 5, ['#ff5020', '#ffa030', '#ffe880'], e.t, a));
    const fy = GY - 14 + Math.sin(e.t * 8) * 1;
    LINE(g, fx - 10, fy + 2, fx + 10, fy - 2, 1.4, '#c8a060', a);
    ELL(g, fx, fy, 7, 3.2, '#e09038', a); ELL(g, fx - 1, fy - 1, 5, 1.5, '#ffd070', a * 0.8);
    P(g, fx + 6, fy - 2, 3, 4, '#c07028', a);
    if (p > 0.2) FX.steam(g, fx, fy - 5, (e.t * 0.9) % 1, '#fff4c8', 3);
    const q = seg(p, 0.3, imp);
    if (q > 0 && q < 1) LIT(g, () => GLOW(g, lerp(fx, tg.x, q), lerp(fy - 4, tg.y - 16, q) - Math.sin(q * Math.PI) * 14, 6, '#ffd070', 0.9));
    SAT(e, p, imp, 'x_heal_warm');
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => { GLOW(g, tg.x, tg.y - 6, 14 * (1 - r) + 3, '#ffd070', 0.65 * (1 - r)); RING(g, tg.x, GY, 4 + r * 18, 1.8, '#fff4c8', 1 - r, 0.28); });
      for (let j = 0; j < 3; j++) {
        const u = seg(r, j * 0.16, j * 0.16 + 0.6); if (u <= 0 || u >= 1) continue;
        const hx = Math.round(tg.x - 6 + j * 6), hy = Math.round(tg.y - 4 - u * 22);
        P(g, hx - 1, hy - 3, 3, 7, '#90f0a0', 1 - u); P(g, hx - 3, hy - 1, 7, 3, '#90f0a0', 1 - u);
      }
    }
  });

  // 菜刀快斬：疾風五連銀金刀弧＋橫貫十字金色大斬與收刀星芒
  const CLEAVER = ['wwwwwwwww....', 'ssssssssd....', 'sssssss.dbbbb', 'ssssssssdbbbb', 'ssssssssd....', 'sssssssdd....', 'ddddddd......'];
  def('caidaozhan', 1.35, 0.3, 'wu_blade', (g, e, p, imp) => {
    const t = TG(e), c = e.from;
    const d = seg(p, 0, 0.22);
    if (d < 1) for (let j = 0; j < 4; j++) LINE(g, c.x + 8, c.y - 10 + j * 5, lerp(c.x + 8, t.x - 10, OUT(d)), c.y - 10 + j * 5, 1.2, j % 2 ? '#ffe078' : '#ffffff', 0.72);
    SAT(e, p, 0.02, 'x_dash');
    [[-0.85, -6, -5], [0.75, 6, -4], [-0.2, -5, 4], [0.9, 5, 3], [-0.55, 0, 0]].forEach(([an, ox, oy], k) => {
      const st = imp + k * 0.075, q = seg(p, st - 0.04, st + 0.18);
      SAT(e, p, st, 'x_slash', 'c' + k);
      AT(e, p, st, 'b' + k, () => { BURST(t.x + ox, t.y + oy, 8, ['#ffffff', '#ffe078', '#b8e4ff'], 68, 0.38); SHAKE(0.11); });
      if (q <= 0 || q >= 1) return;
      const L = 26, w = lerp(-L, L, Math.min(1, q * 2.6)), cs = Math.cos(an), sn = Math.sin(an), qa = 1 - q;
      LIT(g, () => {
        Fx201.cut(g, t.x + ox - cs * L, t.y + oy - sn * L, t.x + ox + cs * w, t.y + oy + sn * w, 11 * qa, k === 4 ? '#e08820' : '#3c7cc8', qa, null);   // v201：刀光中間寬兩頭尖
        BEAM(g, t.x + ox - cs * L, t.y + oy - sn * L, t.x + ox + cs * w, t.y + oy + sn * w, 7 * qa + 1.5, k === 4 ? '#ffd050' : '#a8dcff', qa);
        LINE(g, t.x + ox - cs * L, t.y + oy - sn * L, t.x + ox + cs * w, t.y + oy + sn * w, 1.8 * qa + 0.5, '#ffffff', qa);
      });
      if (q < 0.45) SPR(g, CLEAVER, { s: '#c4ccd8', w: '#ffffff', d: '#7c8698', b: '#7a4a26' }, t.x + ox + cs * w, t.y + oy + sn * w - 4, 1, 1);   // v201：看得到砍下去的那把菜刀
    });
    // 壓軸橫貫十字金斬＋收刀星芒
    const fin = seg(p, 0.66, 0.98);
    if (fin > 0 && fin < 1) {
      const fa = 1 - fin, L2 = 34 * OUT(Math.min(1, fin * 3.2));
      AT(e, p, 0.66, 'fin', () => { SHAKE(0.24); BURST(t.x, t.y, 14, ['#ffffff', '#ffe068', '#ffd040'], 85, 0.45); });
      LIT(g, () => {
        BEAM(g, t.x - L2, t.y, t.x + L2, t.y, 6 * fa + 1, '#ffd860', fa);
        BEAM(g, t.x, t.y - L2 * 0.65, t.x, t.y + L2 * 0.65, 5 * fa + 1, '#ffffff', fa);
        STAR(g, t.x, t.y, 10 + fin * 18, '#fff8d0', fa, 4);
      });
    }
    return { flash: fin > 0 && fin < 0.08 ? 0.22 : 0 };
  });

  // 見招拆招：金弧化勁格擋 → 瞬間反手雙弧十字反斬
  def('jianzhao', 1.5, 0.46, 'wu_blade', (g, e, p, imp) => {
    const t = TG(e), c = e.from;
    // 格擋金弧
    const gd = seg(p, 0, 0.36);
    if (gd > 0 && gd < 1) {
      const ga = 1 - seg(gd, 0.6, 1);
      LIT(g, () => {
        g.globalAlpha = ga; g.strokeStyle = '#ffd858'; g.lineWidth = 3; g.beginPath(); g.arc(c.x + 10, c.y - 6, 14, -1.1, 1.1); g.stroke();
        g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; g.beginPath(); g.arc(c.x + 10, c.y - 6, 14, -1.1, 1.1); g.stroke();
        Fx201.arc(g, c.x + 8, c.y - 6, 20, 22, -1.25, -1.25 + 2.5 * Math.min(1, gd * 3), 6, '#ffb030', ga * 0.9);   // v201：外面再一道厚的，和被撥開的火星
        if (gd > 0.3) for (let k = 0; k < 5; k++) { const an = -0.9 + k * 0.45, d = 20 + (gd - 0.3) * 40; LINE(g, c.x + 8 + Math.cos(an) * d, c.y - 6 + Math.sin(an) * d, c.x + 8 + Math.cos(an) * (d + 6), c.y - 6 + Math.sin(an) * (d + 6), k % 2 ? 1 : 2, k % 2 ? '#ffffff' : '#ffd858', ga); }
        if (gd > 0.3 && gd < 0.7) STAR(g, c.x + 22, c.y - 6, 8, '#ffffff', 1 - Math.abs(gd - 0.5) * 5, 4);
      });
    }
    SAT(e, p, 0.14, 'x_anvil');
    // 瞬閃反斬
    const ds = seg(p, 0.3, imp);
    if (ds > 0 && ds < 1) LIT(g, () => BEAM(g, c.x + 14, c.y - 6, lerp(c.x + 14, t.x, OUT(ds)), lerp(c.y - 6, t.y, ds), 4, '#ffe078', 0.85));
    const r = seg(p, imp, 1);
    if (r > 0) {
      const L = 28 * OUT(Math.min(1, r * 2.8)), a = 1 - r;
      LIT(g, () => {
        Fx201.cut(g, t.x - L * 1.25, t.y - L * 0.94, t.x + L * 1.25, t.y + L * 0.94, 12 * a, '#d07818', a, null); Fx201.cut(g, t.x + L * 1.25, t.y - L * 0.94, t.x - L * 1.25, t.y + L * 0.94, 12 * a, '#2078b8', a, null);
        RING(g, t.x, t.y, 6 + r * 30, 2.5 * a + 0.5, '#ffe898', a);
        BEAM(g, t.x - L, t.y - L * 0.75, t.x + L, t.y + L * 0.75, 6 * a + 1, '#ffd050', a);
        BEAM(g, t.x + L, t.y - L * 0.75, t.x - L, t.y + L * 0.75, 6 * a + 1, '#70e0ff', a);
        STAR(g, t.x, t.y, 8 + r * 14, '#ffffff', a, 4);
      });
    }
    SAT(e, p, imp, 'x_slashBig');
    AT(e, p, imp, 'hit', () => { SHAKE(0.32); BURST(t.x, t.y, 18, ['#ffffff', '#ffe070', '#80e0ff'], 88, 0.5); });
    return { flash: r > 0 && r < 0.05 ? 0.24 : 0 };
  });

  // 青丘狐火：五尾青紫狐火綻開 → 盤旋撲擊 → 幽藍狐焰炸裂
  def('qingqiuhuo', 1.7, 0.48, 'wu_fire', (g, e, p, imp) => {
    const t = TG(e), c = e.from, COLS = ['#4a28c8', '#7098ff', '#e8f4ff'];
    SAT(e, p, 0, 'spell_foxfire'); SAT(e, p, 0.24, 'x_foxcry');
    for (let k = 0; k < 5; k++) {
      const st = 0.05 + k * 0.04, fl = seg(p, 0.22 + k * 0.03, imp + k * 0.02);
      if (p < 0.22 + k * 0.03) {
        const an = -2.2 + k * 0.55, x = c.x + Math.cos(an) * 18, y = c.y - 10 + Math.sin(an) * 14;
        LIT(g, () => { flame(g, x, y + 3, 9, 3, COLS, e.t + k); GLOW(g, x, y, 6, '#8098ff', 0.65); });
      } else if (fl < 1) {
        const x = lerp(c.x + 4, t.x, OUT(fl)), y = lerp(c.y - 12, t.y, fl) + Math.sin(fl * Math.PI * 2 + k * 1.3) * 12;
        LIT(g, () => { GLOW(g, x, y, 7, '#7898ff', 0.75); flame(g, x, y + 3, 8, 2, COLS, e.t + k); });
      }
    }
    const r = seg(p, imp, 1);
    if (r > 0) {
      const a = 1 - r;
      LIT(g, () => { GLOW(g, t.x, t.y, 28 * a + 3, '#7088ff', 0.85 * a); flame(g, t.x, t.y + 16, 32 * a + 4, 11, COLS, e.t, a); });
      RING(g, t.x, t.y, 6 + r * 34, 2.2 * a + 0.5, '#a0b8ff', a);
    }
    SAT(e, p, imp, 'x_boomfire');
    AT(e, p, imp, 'hit', () => { SHAKE(0.28); BURST(t.x, t.y, 20, ['#8098ff', '#d0a8ff', '#ffffff'], 85, 0.55); });
    return { flash: r > 0 && r < 0.05 ? 0.2 : 0 };
  });

  // 破浪豪拳：螺旋白浪裹拳蓄勁 → 巨型怒濤拳影破浪狂衝 → 沖天水柱與漫天浪沫
  def('polangquan', 1.7, 0.45, 'wu_fist', (g, e, p, imp) => {
    const t = TG(e), c = e.from;
    if (p < 0.3) {
      const u = seg(p, 0, 0.28);
      LIT(g, () => {
        RING(g, c.x + 8, c.y - 6, 20 * (1 - u) + 3, 2.4, '#70d0ff', u);
        RING(g, c.x + 8, c.y - 6, 12 * (1 - u) + 2, 1.4, '#ffffff', u);
        GLOW(g, c.x + 8, c.y - 6, 14, '#60c8ff', 0.65 * u);
      });
    }
    SAT(e, p, 0.16, 'x_tide');
    const q = seg(p, 0.18, imp);
    if (q > 0 && q < 1) {
      const x = lerp(c.x + 12, t.x - 4, IN(q)), y = lerp(c.y - 6, t.y, q);
      LIT(g, () => {
        BEAM(g, c.x + 12, c.y - 6, x, y, 16, '#2888e0', 0.62);
        BEAM(g, c.x + 12, c.y - 6, x, y, 7, '#a8ecff', 0.9);
        // 怒濤拳頭虛影＋兩側翻捲白浪弧
        ELL(g, x + 2, y, 11, 9, '#50b8ff', 0.85);
        ELL(g, x + 3, y - 1, 6, 5, '#ffffff', 0.95);
        for (let k = 0; k < 3; k++) {
          const rx = lerp(c.x + 16, x - 4, k / 3);
          RING(g, rx, lerp(c.y - 6, y, k / 3), 5 + k * 4, 1.8, '#c8f4ff', 0.85, 1.8);
        }
      });
    }
    const r = seg(p, imp, 1);
    if (r > 0) {
      const a = 1 - r, wh = Math.round(Math.sin(Math.min(1, r * 1.4) * Math.PI) * 58);
      // 命中爆出半透明沖天水柱與雙層浪環
      if (wh > 2) {
        // 水柱往上噴，中間高、兩邊往外翻，邊緣碎成水珠
        for (let k = -16; k <= 16; k += 2) {
          const u = k / 17, hh = wh * Math.pow(1 - u * u, 1.2) * (0.78 + 0.22 * Math.sin(k * 0.9 + e.t * 17)), x = t.x + k * (0.7 + r * 0.7);
          if (hh < 2) continue;
          P(g, x, GY - hh, 2, hh, '#2880d0', 0.5 * a); P(g, x, GY - hh, 2, hh * 0.6, '#70d4ff', 0.55 * a); P(g, x, GY - hh, 2, 2 + (k & 2), '#ffffff', 0.88 * a);
          const z = (r * 2.2 + (k + 16) * 0.13) % 1; P(g, x + u * z * 18, GY - hh * 0.9 - Math.sin(z * Math.PI) * 12 + z * 6, 1, 1, '#ffffff', (1 - z) * a);
        }
      }
      LIT(g, () => {
        STAR(g, t.x, t.y, 12 + r * 28, '#e0f8ff', a, 8);
        RING(g, t.x, t.y, 8 + r * 42, 3.2 * a + 0.5, '#60c8ff', a);
        RING(g, t.x, GY, 10 + r * 54, 2.5 * a + 0.5, '#c0f0ff', a, 0.25);
      });
    }
    SAT(e, p, imp, 'x_splash'); SAT(e, p, imp + 0.02, 'x_slam');
    AT(e, p, imp, 'hit', () => {
      SHAKE(0.46); BURST(t.x, t.y, 26, ['#ffffff', '#80e0ff', '#3898e8'], 98, 0.58);
      for (let i = 0; i < 16; i++) SPK(t.x, t.y, U.rand(-78, 78), U.rand(-120, -35), 260, 0.7, i % 2 ? '#e0f8ff' : '#58b8ff', 2);
    });
    return { flash: r > 0 && r < 0.06 ? 0.32 : 0 };
  });

  // 止水鐘意：敵腳下如鏡止水漣漪 → 古銅大鐘虛影降臨一敲 → 金銀凝時波紋定身
  def('zhishuizhong', 1.9, 0.48, 'wu_bell', (g, e, p, imp) => {
    const t = TG(e), a = 1 - seg(p, 0.84, 1);
    DARK(g, 0.25 * seg(p, 0.08, 0.35) * (1 - seg(p, 0.72, 0.96)));
    // 止水波紋
    for (let k = 0; k < 2; k++) {
      const u = (e.t * 0.9 + k * 0.5) % 1;
      RING(g, t.x, GY, 6 + u * 34, 1.2, '#a8e4ff', (1 - u) * 0.7 * a, 0.26);
    }
    const by = lerp(34, TOP(t) + 16, OUT(seg(p, 0, imp)));
    if (p < 0.86) LIT(g, () => bellShape(g, t.x, by, 34, 38, '#e8c050', '#fff8d0', '#a87820', 0.7 * a));
    SAT(e, p, imp, 'x_bigbell');
    const r = seg(p, imp, 1);
    if (r > 0) {
      LIT(g, () => {
        for (let k = 0; k < 3; k++) {
          const s = seg(r, k * 0.14, 0.65 + k * 0.14);
          if (s > 0 && s < 1) RING(g, t.x, t.y, 8 + s * 46, 2.5 * (1 - s) + 0.5, k % 2 ? '#ffe078' : '#b8e8ff', 1 - s, 0.72);
        }
        GLOW(g, t.x, t.y, 24 * (1 - r), '#ffe890', 0.65 * (1 - r));
      });
    }
    AT(e, p, imp, 'hit', () => { SHAKE(0.32); BURST(t.x, t.y, 18, ['#ffe070', '#ffffff', '#b8e8ff'], 75, 0.55); });
    return { flash: r > 0 && r < 0.05 ? 0.25 : 0 };
  });

  // 九霄破陣曲：空中橫展五道金琴弦 → 撥弦激盪音符＋軍旗戰焰鼓舞全隊
  def('jiuxiaoqu', 2.0, 0.45, 'wu_music', (g, e, p, imp) => {
    const xs = XS(e), a = 1 - seg(p, 0.84, 1);
    SAT(e, p, 0, 'x_war');
    // 天際五根金弦
    const strA = Math.min(1, p * 5) * a;
    if (strA > 0) LIT(g, () => {
      for (let i = 0; i < 5; i++) {
        const sy = 44 + i * 7, vib = p >= 0.15 ? Math.sin(e.t * 38 + i * 1.4) * 3 * (1 - seg(p, 0.55, 1)) : 0;
        g.globalAlpha = 0.7 * strA; g.strokeStyle = i % 2 ? '#ffe070' : '#ffb860'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(14, sy); g.quadraticCurveTo(110, sy + vib, 210, sy); g.stroke();
        // v201：撥弦的亮光沿著弦跑過去，撥到的地方散開一圈音浪
        const pk = seg(p, 0.1 + i * 0.05, 0.42 + i * 0.05); if (pk > 0 && pk < 1) { const px = lerp(20, 204, pk); LINE(g, Math.max(14, px - 26), sy, px, sy, 2, '#ffb040', 0.8 * strA); LINE(g, Math.max(14, px - 10), sy, px, sy, 1, '#ffffff', strA); GLOW(g, px, sy, 7, '#ffe070', 0.8 * strA); }
      }
      for (let k = 0; k < 3; k++) { const u = seg(p, 0.16 + k * 0.1, 0.5 + k * 0.1); if (u > 0 && u < 1) RING(g, 112, 58, 10 + u * 96, 2.4 * (1 - u) + 0.5, k % 2 ? '#ff9040' : '#ffe070', 0.75 * (1 - u) * a, 0.42); }
    });
    for (let k = 0; k < 10; k++) {
      const u = seg(p, 0.08 + k * 0.04, 0.55 + k * 0.04);
      if (u > 0 && u < 1) SPR(g, NOTE, { y: k % 2 ? '#ffe060' : '#ff7048' }, 24 + k * 16 + Math.sin(u * 8) * 4, 48 + (k % 4) * 8 + u * 54, k % 3 ? 1 : 2, (1 - u * u) * a);
    }
    const r = seg(p, imp, 1);
    if (r > 0) {
      LIT(g, () => e.party.forEach((m, i) => {
        flame(g, m.x, GY, 22 * (1 - r * 0.5), 6, ['#c82818', '#ff7028', '#ffe880'], e.t + i, 0.65 * (1 - r));
        for (const s of [-1, 1]) flame(g, m.x + s * 9, GY, 30 * (1 - r * 0.6), 5, ['#c82818', '#ff7028', '#ffe880'], e.t * 1.2 + i + s, 0.8 * (1 - r));   // v201：戰焰從身體兩邊竄起來，不蓋到臉
        RING(g, m.x, GY, 4 + r * 18, 1.5, '#ffe070', 1 - r, 0.28); RING(g, m.x, GY, 8 + r * 26, 2.4 * (1 - r) + 0.5, '#ff9040', 1 - r, 0.28);
      }));
    }
    AT(e, p, imp, 'up', () => e.party.forEach(m => BURST(m.x, m.y, 10, ['#ff7030', '#ffe070', '#ffffff'], 55, 0.55)));
    SAT(e, p, imp, 'buff');
  });

  // 五雷定身符（重做）：飛符貼額展開金紅道門符陣 → 紫暗雷雲翻湧 → 五方分岔金藍天雷連環劈落＋地面電弧＋第五道黃金鎮魔主雷鎖身定印！
  def('wuleifu', 1.75, 0.36, 'wu_thunder', (g, e, p, imp) => {
    const t = TG(e), c = e.from, top = TOP(t), a = 1 - seg(p, 0.86, 1), q = seg(p, 0.08, imp);
    // 1. 烏雲壓頂與暗幕（營造道門五雷降臨氣勢）
    DARK(g, 0.42 * seg(p, 0.08, 0.3) * (1 - seg(p, 0.78, 0.98)));
    const ca = seg(p, 0.14, 0.32) * (1 - seg(p, 0.8, 1));
    if (ca > 0.01) {
      for (let i = 0; i < 6; i++) {
        const cx = t.x - 45 + i * 18, cy = 12 + (i % 2) * 5;
        ELL(g, cx, cy, 18, 8, '#1a1c34', 0.86 * ca);
        ELL(g, cx, cy - 2, 13, 5, '#2c2e54', 0.65 * ca);
      }
    }
    // 2. 飛符貼額 → 頭頂與腳下同時展開道門金紅符陣（與玄塵純藍白五雷做出風格區隔）
    if (p < 0.08) fu(g, c.x + 8, c.y - 18, 0, p * 12);
    else if (q < 1) {
      const x = lerp(c.x + 8, t.x, q), y = lerp(c.y - 18, top + 8, q) - Math.sin(q * Math.PI) * 14;
      fu(g, x, y, q * 12, 1);
      LIT(g, () => GLOW(g, x, y, 8, '#ffe060', 0.65));
    } else {
      fu(g, t.x, top + 8, 0, a);
      const arr = OUT(seg(p, imp, imp + 0.18));
      LIT(g, () => {
        // 腳下與頭頂雙層金紅符陣
        const rx = 28 * arr;
        RING(g, t.x, GY, rx, 2, '#ffd850', 0.85 * a, 0.24);
        RING(g, t.x, GY, rx * 0.72, 1.2, '#ff6840', 0.72 * a, 0.24);
        RING(g, t.x, top + 6, 18 * arr, 1.6, '#ffe070', 0.75 * a, 0.28);
        for (let i = 0; i < 5; i++) {
          const an = e.t * 1.8 + i * Math.PI * 2 / 5;
          P(g, t.x + Math.cos(an) * rx - 1, GY + Math.sin(an) * rx * 0.24 - 1, 2, 2, i % 2 ? '#ffffff' : '#ff6840', a);
        }
      });
    }
    SAT(e, p, 0.08, 'swing_charm');
    // 輔助：粗壯帶多段分岔與高亮白芯的五雷閃電＋地面電弧
    const heavyBolt = (x0, y0, x1, y1, w, col, al, sd, br) => {
      const n = 7, pts = [[x0, y0]];
      for (let i = 1; i < n; i++) {
        const u = i / n, j = Math.sin(sd * 17.3 + i * 9.1) * (1 - Math.abs(u - 0.5)) * 14;
        pts.push([lerp(x0, x1, u) + j, lerp(y0, y1, u)]);
      }
      pts.push([x1, y1]);
      for (let i = 0; i < pts.length - 1; i++) {
        LINE(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w + 3.5, col, 0.45 * al);
        LINE(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, col, 0.9 * al);
        LINE(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], Math.max(1.2, w * 0.36), '#ffffff', al);
      }
      for (let b = 0; b < br; b++) {
        const idx = 2 + (b % (pts.length - 3)), [bx, by] = pts[idx];
        const an = Math.PI * 0.5 + (b % 2 ? 0.6 : -0.6), len = 12 + (b % 3) * 5;
        LINE(g, bx, by, bx + Math.cos(an) * len, by + Math.sin(an) * len, Math.max(1.2, w * 0.45), col, 0.8 * al);
        LINE(g, bx, by, bx + Math.cos(an) * len * 0.8, by + Math.sin(an) * len * 0.8, 1, '#ffffff', 0.9 * al);
      }
    };
    let fl = 0;
    // 3. 前四道五方金藍分岔天雷連環劈落 + 第五道超粗黃金鎮魔主雷！
    const offsets = [-22, 20, -11, 12, 0];
    for (let k = 0; k < 5; k++) {
      const isFin = k === 4;
      const st = imp + k * 0.085, dur = isFin ? 0.24 : 0.14, u = seg(p, st, st + dur);
      SAT(e, p, st, isFin ? 'x_boomdeep' : (k % 2 ? 'x_zap' : 'spell_thunder'), 'z' + k);
      AT(e, p, st, 'b' + k, () => {
        SHAKE(isFin ? 0.48 : 0.22);
        BURST(t.x + offsets[k] * 0.35, t.y, isFin ? 22 : 11, ['#ffffff', '#ffe060', '#80c8ff', '#ff8040'], isFin ? 105 : 75, isFin ? 0.58 : 0.42);
      });
      if (u > 0 && u < 1) {
        const ba = 1 - u, sd = Math.floor(e.t * 26) + k * 19;
        const x0 = t.x + offsets[k], x1 = t.x + offsets[k] * 0.32;
        const col = isFin ? '#ffd850' : (k % 2 ? '#ffe068' : '#78c4ff');
        LIT(g, () => {
          GLOW(g, x0, 14, isFin ? 26 : 16, col, 0.8 * ba); // 雲底照亮
          if (u < 0.72) heavyBolt(x0, 12, x1, GY - 2, isFin ? 7.5 : 4.2, col, 1 - u * 0.6, sd, isFin ? 4 : 2);
          // 劈地爆光與竄動地面電弧
          ELL(g, x1, GY, (isFin ? 34 : 20) * (0.6 + u), isFin ? 5.5 : 3.5, col, 0.65 * ba);
          ELL(g, x1, GY, isFin ? 14 : 8, 2, '#ffffff', 0.9 * ba);
          GLOW(g, x1, t.y, (isFin ? 28 : 16) * ba + 4, col, 0.85 * ba);
          for (let j = 0; j < (isFin ? 5 : 3); j++) {
            const dir = j % 2 ? 1 : -1, len = (10 + u * 24) * (isFin ? 1.3 : 1);
            LINE(g, x1, GY - 1, x1 + dir * len, GY - 2 - (j % 3) * 3, 1.4, j % 2 ? '#ffffff' : col, ba);
          }
          if (isFin) RING(g, t.x, GY, 10 + u * 54, 3 * ba + 0.5, '#fff0a0', ba, 0.24);
        });
        if (u < 0.22) fl = Math.max(fl, isFin ? 0.48 : 0.26);
      }
    }
    // 4. 三層金紅雷紋定身鎖環收緊
    const lk = seg(p, imp + 0.12, 0.92);
    if (lk > 0) {
      LIT(g, () => {
        for (let k = 0; k < 3; k++) {
          RING(g, t.x, t.y - 10 + k * 9, lerp(30, 12, OUT(lk)), 1.8, k === 1 ? '#ff7040' : '#ffe060', a, 0.28);
        }
      });
    }
    SAT(e, p, 0.72, 'x_lock');
    return { flash: fl };
  });

  // ============================================================
  //  3. 四招復甦／回魂技（1.6～1.8 秒）
  // ============================================================
  // 提神藥湯（阿蓮）：清藍提神藥碗升溫 → 蔚藍真氣光柱與星點流向全隊回復真氣
  def('tishentang', 1.6, 0.52, 'wu_cook', (g, e, p, imp) => {
    const m = PMID(e), x = m.x, y = m.y - 28, a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0, 'x_bubble');
    P(g, x - 6, y, 12, 2, '#68b8ff', a); P(g, x - 6, y + 2, 12, 3, '#f0e8d8', a); P(g, x - 4, y + 5, 8, 2, '#d0c4b0', a);
    LIT(g, () => GLOW(g, x, y, 12, '#70c0ff', 0.6 * a));
    FX.steam(g, x, y - 4, (e.t * 0.9) % 1, '#c8ecff', 3);
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => e.party.forEach(mm => {
        P(g, mm.x - 5, GY - 48 * (1 - r * 0.4), 10, 48 * (1 - r * 0.4), '#68b8ff', 0.25 * (1 - r));
        P(g, mm.x - 1, GY - 52 * (1 - r * 0.4), 2, 52 * (1 - r * 0.4), '#ffffff', 0.55 * (1 - r));
        RING(g, mm.x, GY, 4 + r * 20, 1.8, '#98d8ff', 1 - r, 0.28);
        for (let k = 0; k < 4; k++) { const u = (r * 1.4 + k * 0.24) % 1; P(g, mm.x - 6 + k * 4, mm.y - 2 - u * 24, 2, 2, k % 2 ? '#ffffff' : '#80c8ff', (1 - u) * (1 - r)); }
      }));
    }
    SAT(e, p, imp, 'x_heal_chime');
  });

  // 回魂針（白芷）：北斗七枚銀針空中排陣 → 落下點穴 → 碧白回魂光柱升起
  def('huihunzhen', 1.7, 0.48, 'wu_heal', (g, e, p, imp) => {
    const m = PMID(e), a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0.08, 'x_needles');
    const DIP = [[-22, -46], [-12, -50], [-2, -46], [8, -42], [18, -44], [20, -34], [8, -32]];
    DIP.forEach(([dx, dy], i) => {
      const sx = m.x + dx, sy = m.y + dy, drop = seg(p, 0.22 + i * 0.025, imp + i * 0.02);
      if (drop <= 0) {
        LIT(g, () => { GLOW(g, sx, sy, 4, '#b8f4ff', 0.7 * a); P(g, sx, sy - 3, 1, 6, '#ffffff', a); });
      } else if (drop < 1) {
        const y = lerp(sy, m.y - 6, IN(drop));
        LIT(g, () => { LINE(g, sx, y - 10, sx, y, 1.2, '#b8f4ff', 0.75); P(g, sx, y - 2, 1, 4, '#ffffff', 1); });
      }
    });
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => e.party.forEach(mm => {
        P(g, mm.x - 6, GY - 60, 12, 60, '#90ffd0', 0.28 * (1 - r));
        P(g, mm.x - 1, GY - 64, 2, 64, '#ffffff', 0.75 * (1 - r));
        RING(g, mm.x, GY, 5 + r * 22, 1.8, '#b8ffe0', 1 - r, 0.28);
      }));
      HEAL(g, e, r, ['#90ffd0', '#c8f4ff', '#ffffff']);
    }
    SAT(e, p, imp, 'x_heal_chime');
  });

  // 醍醐灌頂（慧明）：金色佛輪綻光 → 佛掌虛影輕拍背心落下清明金光 → 全隊凝起金鐘護體紋
  def('tihuguanding', 1.8, 0.5, 'wu_heal', (g, e, p, imp) => {
    const m = PMID(e), cx = m.x, cy = 58, a = 1 - seg(p, 0.85, 1), o = OUT(seg(p, 0, 0.35));
    SAT(e, p, 0, 'x_lotus');
    if (o > 0) LIT(g, () => {
      GLOW(g, cx, cy, 24 * o, '#ffe078', 0.5 * a);
      RING(g, cx, cy, 20 * o, 2, '#ffe898', 0.85 * a);
      RING(g, cx, cy, 12 * o, 1, '#ffffff', 0.7 * a);
      for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4 + e.t * 0.8; LINE(g, cx + Math.cos(an) * 12 * o, cy + Math.sin(an) * 12 * o, cx + Math.cos(an) * 24 * o, cy + Math.sin(an) * 24 * o, 1.2, '#fff4c0', 0.65 * a); }
    });
    const palmQ = seg(p, 0.2, imp);
    if (palmQ > 0 && palmQ < 1) {
      const py = lerp(cy + 4, m.y - 18, IN(palmQ));
      LIT(g, () => { SPR(g, PALM, { r: '#ffe078' }, cx, py, 2, 0.9 * a); GLOW(g, cx, py, 12, '#fff4c0', 0.6 * a); });
    }
    if (p >= imp) {
      const r = seg(p, imp, 1), ha = 1 - r;
      LIT(g, () => e.party.forEach(mm => {
        RING(g, mm.x, GY, 5 + r * 22, 2, '#ffe890', ha, 0.28);
        RING(g, mm.x, mm.y - 8, 12, 1.5, '#ffe078', ha * 0.85, 1.25);
        STAR(g, mm.x, mm.y - 22, 5 * ha + 1, '#ffffff', ha, 4);
      }));
    }
    SAT(e, p, imp, 'x_bell');
  });

  // 醒神禪湯（主角）：金色禪圓光輪＋古樸禪茶壺傾注琥珀靈露 → 金蓮漣漪與茶霧喚醒全隊
  def('xingshentang', 1.7, 0.5, 'wu_cook', (g, e, p, imp) => {
    const m = PMID(e), px = m.x - 10, py = 72, a = 1 - seg(p, 0.85, 1);
    SAT(e, p, 0.06, 'x_pour');
    // 背後清淨金色禪圓光輪
    const co = OUT(seg(p, 0, 0.35));
    if (co > 0) LIT(g, () => {
      RING(g, m.x, py + 2, 20 * co, 2, '#ffe078', 0.65 * a);
      GLOW(g, m.x, py + 2, 18 * co, '#ffd868', 0.32 * a);
    });
    if (p < 0.68) {
      const pa = Math.min(1, p * 6) * (1 - seg(p, 0.54, 0.68));
      // v201：茶壺補上壺嘴、把手、壺蓋和高光，看得出是一把壺
      LINE(g, px + 7, py + 1, px + 12, py - 4, 3, '#5a341c', pa); LINE(g, px + 8, py, px + 12, py - 5, 1, '#c08850', pa); RING(g, px - 10, py, 4, 2, '#5a341c', pa, 1.2);
      ELL(g, px, py, 10, 7, '#4a2814', pa); ELL(g, px, py, 9, 6, '#7a4a2a', pa); ELL(g, px - 1, py - 2, 6, 3, '#a87442', pa); P(g, px - 5, py - 4, 4, 1, '#e0b070', pa); P(g, px - 5, py + 6, 10, 2, '#4a2814', pa);
      P(g, px - 5, py - 7, 10, 2, '#4a2814', pa); P(g, px - 1, py - 10, 3, 2, '#c08850', pa); P(g, px - 3, py - 8, 6, 2, '#a87442', pa);
      FX.steam(g, px + 2, py - 10, (e.t * 0.9) % 1, '#fff4c8', 3);
      if (p > 0.14) LIT(g, () => {
        for (let y = 0; y < 44; y += 3) P(g, px + 9 + Math.sin(y * 0.3 + e.t * 18) * 1.2, py + y, 3, 3, y % 6 ? '#ffd868' : '#fff8d0', pa);
      });
    }
    if (p >= imp) {
      const r = seg(p, imp, 1), ra = 1 - r;
      LIT(g, () => e.party.forEach(mm => {
        P(g, mm.x - 5, GY - 52 * (1 - r * 0.35), 10, 52 * (1 - r * 0.35), '#ffd868', 0.22 * ra);
        RING(g, mm.x, GY, 5 + r * 26, 2.2 * ra + 0.4, '#ffe078', ra, 0.26);
        RING(g, mm.x, GY, 3 + r * 16, 1.2, '#ffffff', 0.8 * ra, 0.26);
        for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4, o = OUT(Math.min(1, r * 3)), dx = Math.cos(an) * 15 * o, dy = Math.sin(an) * 4 * o; ELL(g, mm.x + dx, GY + dy, 3.4, 1.6, k % 2 ? '#ffd868' : '#ff9ac0', 0.9 * ra); P(g, mm.x + dx, GY + dy, 1, 1, '#ffffff', ra); }   // v201：腳下開一朵金蓮
        GLOW(g, mm.x, mm.y - 4, 18 * ra + 3, '#ffd070', 0.55 * ra);
      }));
      HEAL(g, e, r, ['#ffd868', '#fff8d8', '#a0ffb8']);
    }
    SAT(e, p, imp, 'x_heal_warm');
  });

  // 安全別名（舊代碼或存檔直接呼叫 crimson / wave / mirror 也不會空白！）
  VFX.crimson = VFX.xuemozhang; VFX.wave = VFX.chaoshengming; VFX.mirror = VFX.jingzhao;
  if (typeof VFX_LIFE !== 'undefined') { VFX_LIFE.crimson = 1.9; VFX_LIFE.wave = 1.9; VFX_LIFE.mirror = 1.8; }
  if (Explore.fxImp) { Explore.fxImp.crimson = 0.48; Explore.fxImp.wave = 0.48; Explore.fxImp.mirror = 0.5; }

  // ============================================================
  //  4. 綁定所有主動技能的專屬 VFX（覆蓋 v44rebal 之後的新名字）
  // ============================================================
  const MAP60 = {
    'player:野炊': 'campfire',
    'player:鐵鍋護身': 'tieguo',
    'player:五雷定身符': 'wuleifu',
    'player:開山破甲錘': 'kaishan',
    'player:血煞魔焰掌': 'xuemozhang',
    'player:劍氣縱橫': 'zongheng',
    'player:駝鈴烈火炒': 'tuolingchao',
    'player:醒神禪湯': 'xingshentang',
    'player:菜刀快斬': 'caidaozhan',
    'player:猛火快炒': 'baochao',
    'player:百味歸一': 'baiwei',
    'player:溪谷烤魚': 'kaoyu',
    'player:見招拆招': 'jianzhao',
    'player:青丘狐火': 'qingqiuhuo',
    'player:潮聲長明': 'chaoshengming',
    'player:鏡照破綻': 'jingzhao',
    'player:破浪豪拳': 'polangquan',
    'player:止水鐘意': 'zhishuizhong',
    'player:九霄破陣曲': 'jiuxiaoqu',
    'lian:提神藥湯': 'tishentang',
    'baizhi:回魂針': 'huihunzhen',
    'huiming:醍醐灌頂': 'tihuguanding',
  };
  const applyVfx = (id, s) => { if (!s || !s.name) return; const k = MAP60[id + ':' + s.name]; if (k && VFX[k]) s.vfx = k; };
  try {
    if (typeof PLAYER_SKILLS !== 'undefined') for (const k in PLAYER_SKILLS) applyVfx('player', PLAYER_SKILLS[k]);
    if (typeof CHAR_SKILLS !== 'undefined') for (const id of Object.getOwnPropertyNames(CHAR_SKILLS)) {
      const d = CHAR_SKILLS[id]; if (d && Array.isArray(d.skills)) d.skills.forEach(s => applyVfx(id, s));
    }
  } catch (e) { Dbg.err(e); }

  // 掛上前搖音效對照表
  const bindWind = () => { if (typeof SFX_VFX !== 'undefined') Object.assign(SFX_VFX, WIND60); };
  bindWind();
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(bindWind);

  // ============================================================
  //  5. 補齊所有技能的戰鬥動作（Pose39）＋新增 parry／hourglass 姿勢
  // ============================================================
  if (typeof POSE39 !== 'undefined' && POSE39.skill) {
    Object.assign(POSE39.skill, {
      xuemozhang: 'redPalm', crimson: 'redPalm',
      chaoshengming: 'waveArms', wave: 'waveArms',
      jingzhao: 'mirror', mirror: 'mirror',
      baiwei: 'wok', tuolingchao: 'wok', baochao: 'wok',
      kaoyu: 'bowl', tishentang: 'bowl', xingshentang: 'cup',
      huihunzhen: 'needleHeal', tihuguanding: 'prayer',
      caidaozhan: 'chop', jianzhao: 'parry',
      qingqiuhuo: 'fanCast', polangquan: 'bigPunch',
      zhishuizhong: 'bellRing', baoping: 'bellRing',
      jiuxiaoqu: 'qin', wuleifu: 'talismanUp', dingshen: 'talismanUp',
      kaishan: 'bigHammer', tieguo: 'brace', zongheng: 'swordfinger',
      liusha: 'hourglass', zuori: 'hourglass',
    });
  }
  if (typeof POSE39_MOTIONS !== 'undefined' && typeof P39 !== 'undefined' && typeof P39I !== 'undefined') {
    // 架招反擊（見招拆招）：前搖橫刃架招閃金光 → 出手瞬間斜斬破風
    POSE39_MOTIONS.parry = function (d, k, ph) {
      d.armTo('L', 3, 11);
      if (ph === 'wind') {
        const h = d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 9, P39.ease(k)));
        P39I.blade(d, h, -78, 6, false, '#e8f0ff');
        if (k > 0.35) d.glow(() => { d.px('#ffe068', h.x + 1, h.y - 2, 2, 5); d.px('#ffffff', h.x + 2, h.y, 1, 1); }, 0.85 * k);
        return;
      }
      const q = P39.out(P39.seg(k, 0, 0.35)), h = d.armTo('R', P39.lerp(10, 12, q), P39.lerp(9, 11, q));
      const ang = P39.lerp(-78, 36, q);
      P39I.blade(d, h, ang, 7, false, '#fff0c0');
      d.trail(9, -78, ang, '#ffe070', 0.8 * (1 - k * 0.6));
    };
    // 沙漏馭時（拾光）：雙手托起懸浮金色沙漏，金砂隨節拍流轉
    POSE39_MOTIONS.hourglass = function (d, k, ph) {
      const q = ph === 'wind' ? P39.ease(k) : 1;
      d.armTo('R', P39.lerp(9, 10, q), P39.lerp(12, 9, q));
      d.armTo('L', P39.lerp(2, 5, q), P39.lerp(12, 10, q));
      const hx = 10, hy = 6 - (ph === 'act' ? Math.round(Math.sin(k * Math.PI * 2) * 0.6) : 0);
      d.px('#c89a40', hx - 1, hy - 2, 3, 1); d.px('#c89a40', hx - 1, hy + 2, 3, 1);
      d.px('#d8f0ff', hx - 1, hy - 1, 3, 1); d.px('#ffe070', hx, hy, 1, 1); d.px('#ffe070', hx - 1, hy + 1, 3, 1);
      d.glow(() => { d.px('#ffe890', hx - 2, hy - 1 + Math.round(k * 3) % 3); d.px('#ffffff', hx + 2, hy + 1 - Math.round(k * 3) % 3); }, 0.8);
    };
  }

  // ============================================================
  //  6. 戰場技能光影互動：地面屬性反光與大招柔和聚光暗角
  // ============================================================
  const VFX_GROUND_COL = {
    campfire: '#ff9030', herbsoup: '#70e878', yinzhen: '#70ffc0', jiangcha: '#ff9840', chaosheng: '#50b8ff',
    tangshui: '#ffd050', ganlu: '#ffe888', huisu: '#ffd060', zuori: '#e8c068', jinzhong: '#ffd050', tiejian: '#d09850',
    pozhen: '#ff6830', jianqi: '#ff6080', qinglan: '#50d0ff', liuyun: '#70e0ff', kuaidao: '#ffe068', suona: '#c0d0ff',
    xuanwu: '#ffe078', wanjian: '#78d8ff', wuming: '#b8ecff', fangtian: '#ff4828', bengshan: '#e0a050', guojian: '#d8a868',
    zuoyou: '#ffd060', xueyin: '#ff2828', pojia: '#ffe090', kaitian: '#ff7020', zhengqi: '#ffb040', fumo: '#ff4038',
    dingshen: '#ffe060', tengman: '#58d850', foxflame: '#4898ff', liaoyuan: '#4898ff', wulei: '#90c8ff', tiangang: '#a8d8ff',
    zhangxin: '#98d0ff', jingtang: '#ffd060', chenzhong: '#ffd060', qixing: '#a8a0ff', xinghe: '#b8b0ff', zhaoying: '#98e0ff',
    chuanyun: '#a0e888', lianzhu: '#b8f098', yuanmen: '#ff7840', feidao: '#ffe078', yucha: '#60c8ff', fanjiang: '#48a8f0',
    pomo: '#e02838', liusha: '#e8b858', tieguo: '#ffc860', kaishan: '#ff8830', zongheng: '#90e0ff', baochao: '#ff7020',
    xuemozhang: '#ff3020', chaoshengming: '#60d0ff', jingzhao: '#98e4ff', baiwei: '#ffe078', tuolingchao: '#ff6820',
    kaoyu: '#ffb040', caidaozhan: '#ffe088', jianzhao: '#ffd860', qingqiuhuo: '#7898ff', polangquan: '#58c0ff',
    zhishuizhong: '#ffe078', jiuxiaoqu: '#ff9840', wuleifu: '#ffe060', tishentang: '#80ff90', huihunzhen: '#90ffd0',
    tihuguanding: '#ffe888', xingshentang: '#ffd868', baoping: '#ffe078',
  };

  if (Explore.drawFx && !Explore.drawFx._v60) {
    const df0 = Layers.below('Explore.drawFx', 'v60combatfx', Explore);
    Layers.add('Explore.drawFx', 'v60combatfx', function (g, T) {
      // 在招式特效前先畫一層極柔和的「地面屬性反光」，讓技能光影真正照在地面上！
      if (g && Explore.sfx && Explore.sfx.length && !Explore.headless) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const e of Explore.sfx) {
          if (e.t < e.d) continue;
          const col = VFX_GROUND_COL[e.k]; if (!col) continue;
          const p = Math.min(1, (e.t - e.d) / Math.max(0.05, e.life));
          const env = Math.sin(p * Math.PI);
          if (env <= 0.02) continue;
          const targets = e.to && e.to.length ? e.to : (e.party && e.party.length ? [PMID(e)] : [e.from]);
          for (const t of targets) {
            if (!t) continue;
            g.globalAlpha = 0.16 * env; g.fillStyle = col;
            g.beginPath(); g.ellipse(t.x, GY, 24 + env * 12, 5.5, 0, 0, Math.PI * 2); g.fill();
            g.globalAlpha = 0.24 * env; g.fillStyle = '#ffffff';
            g.beginPath(); g.ellipse(t.x, GY, 10 + env * 5, 2.2, 0, 0, Math.PI * 2); g.fill();
          }
        }
        g.restore();
      }
      return df0.apply(this, arguments);
    }, Explore);
    Explore.drawFx._v60 = true;
  }
})();

;
// ===== [v61dex.js] 圖鑑用的頭目全身像 =====
// ============================================================================
//  v61：圖鑑用的頭目全身像
//  ・戰場上有十三隻頭目換了新造型（v57、v58），但圖鑑、擊倒卡、劇情頭像還是舊圖
//  ・全身像跟戰場造型可以不一樣（像燼心地龍：戰場上只從岩漿探出頭和爪，圖鑑畫整條龍）
//    戰場上沉在岩漿、海裡、雲霧裡的下半身，這裡補畫出來：腿、尾巴、腹甲、船底
//  ・太寬的（九條尾巴、鯨尾）整隻縮小一點，才不會被圖片邊緣切掉
//  ・只換 MonArt.sprite；戰場用 MonArt.poseSprite，照舊是 BOSS57.T 的造型
//  （載入順序：放在 v57boss.js、v57giant.js、v57beast.js、v58boss.js 後面）
// ============================================================================
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof MonArt === 'undefined' || typeof BOSS57 === 'undefined' || !BOSS57.kit || !BOSS57.kit2) return;
  const { tube } = BOSS57.kit;
  const { zoomed } = BOSS57.kit2;

  // ---------- 畫法工具 ----------
  // 戰場造型用的畫布外面再包一層：
  //  stopAtCut：畫到「把某條線以下清掉」（cutBelow）就停，後面的水面、雲邊、浪花都不畫
  //  skipUntil：在第一筆用這個顏色代號的筆畫之前，全部不畫（拿掉身後的裂口之類的背景）
  function filt(P, o = {}) {
    const S = P.S, g = P.g;
    let pend = -1, prev = null, stop = false, skip = !!o.skipUntil;
    const gp = new Proxy(g, {
      set(a, k, v) {
        const n = +k;
        if (Number.isNaN(n)) { a[k] = v; return true; }
        if (stop) return true;
        if (skip) { if (v && v.L === o.skipUntil) skip = false; else return true; }
        if (v === null) {
          // cutBelow 會從某一列的最左邊開始一格一格清：連著兩格、從第 0 格開始，就當作開始切了
          if (o.stopAtCut !== false && pend >= 0 && n === pend + 1 && pend % S === 0) { a[pend] = prev; stop = true; return true; }
          pend = n; prev = a[n]; a[n] = null; return true;
        }
        pend = -1; a[n] = v; return true;
      },
    });
    return new Proxy(P, { get(t, k) { return k === 'g' ? gp : t[k]; }, set(t, k, v, r) { return Reflect.set(t, k, v, r); } });
  }
  // 整隻縮小：以設計座標 (au, av) 為中心縮成 Z 倍
  function shrink(P, au, av, Z) {
    const Q = Object.create(P), k = P.k, ox = Math.round(au * k * (1 - Z)), oy = Math.round(av * k * (1 - Z));
    Q.k = k * Z;
    Q.put = function (x, y, L, ns) { return P.put.call(this, x + ox, y + oy, L, ns); };
    return Q;
  }
  // 清掉 v 這條線以下（x0～x1 之間）
  const clearBelow = (P, v, x0 = -30, x1 = 70) => P.r(x0, v, x1 - x0, 40, '.');
  // 整隻平移（設計座標）
  function shift(P, dx, dy) { const Q = Object.create(P), ox = Math.round(dx * P.k), oy = Math.round(dy * P.k); Q.put = function (x, y, L, ns) { return P.put.call(this, x + ox, y + oy, L, ns); }; return Q; }
  // 跳過某幾筆：pred(方法名, 參數) 回傳 true 就不畫
  function skipCalls(P, pred) {
    const Q = Object.create(P);
    for (const m of ['e', 't', 'l']) { const f0 = P[m]; Q[m] = function () { if (!pred(m, arguments)) f0.apply(this, arguments); return this; }; }
    return Q;
  }
  // 一排爪尖：從 (x, y) 往 a 的方向
  const claw = (P, x, y, a, len, L, w = 0.3) => { const dx = Math.cos(a), dy = Math.sin(a), px = -dy * w, py = dx * w; P.t(x - px, y - py, x + px, y + py, x + dx * len, y + dy * len, L); };
  const D2R = Math.PI / 180;

  // ====================================================================
  //  熔岩石魔：整個從岩漿裡站起來。兩條岩塊腿，遠側的手撐著地
  // ====================================================================
  function rockLeg(P, hip, knee, ank, L, L2) {
    for (let i = 0; i <= 3; i++) { const t = i / 3; P.e(hip[0] + (knee[0] - hip[0]) * t, hip[1] + (knee[1] - hip[1]) * t, 2.2 - t * 0.2, 1.7, i % 2 ? L2 : L); }
    for (let i = 0; i <= 3; i++) { const t = i / 3; P.e(knee[0] + (ank[0] - knee[0]) * t, knee[1] + (ank[1] - knee[1]) * t, 1.8 + t * 0.2, 1.5, i % 2 ? L : L2); }
    P.e(knee[0], knee[1], 1.7, 1.4, L2).d(knee[0] - 0.9, knee[1] - 0.8, 'h', 0.6, 0.4);
    // 腳：一塊扁平的大石頭，腳尖往前（左）
    P.e(ank[0] - 0.9, ank[1] + 0.9, 2.9, 1.1, L).e(ank[0] - 2.4, ank[1] + 0.7, 1.3, 0.9, L2).e(ank[0] + 0.6, ank[1] + 0.5, 1.2, 0.9, L2);
    // 岩塊之間透出來的岩漿
    for (const [A0, A1] of [[hip, knee], [knee, ank]]) for (const t of [0.34, 0.68]) P.d(A0[0] + (A1[0] - A0[0]) * t - 0.3, A0[1] + (A1[1] - A0[1]) * t - 0.3, 'c', 0.6, 0.6);
    P.l(knee[0] + 0.3, knee[1] - 1.0, knee[0] - 0.4, knee[1] + 1.2, 'c', 0.3, true);
    P.l(ank[0] - 3.0, ank[1] + 0.9, ank[0] + 0.8, ank[1] + 0.8, 'l', 0.3, true);
  }
  MON_DRAW.lava61 = function (P, f, d) {
    // 遠側的腿、撐地的拳頭（在身體後面）
    rockLeg(P, [17.4, 18.4], [18.8, 21.8], [18.8, 25.0], 'b', 'a');
    P.e(22.8, 20.8, 2.4, 2.0, 'a').e(22.0, 20.2, 1.3, 1.1, 'k').e(23.8, 21.4, 1.2, 1.0, 'k').l(22.2, 19.6, 23.6, 21.8, 'c', 0.3, true);
    MON_DRAW.lava57(shift(filt(P), 0, -1.2), f, d);
    // 近側的腿
    rockLeg(P, [10.8, 18.6], [9.6, 22.0], [9.4, 25.2], 'a', 'k');
    // 腳邊滴下來的岩漿
    for (const [x, y] of [[12.6, 26.4], [20.6, 26.2], [6.4, 26.6]]) P.e(x, y, 0.9, 0.35, 'l', true);
    P.d(13.4, 25.4 - (f ? 0.4 : 0), 'm', 0.5, 0.5).d(5.8, 25.6 - (f ? 0.3 : 0), 'm', 0.4, 0.4);
  };

  // ====================================================================
  //  玄溟巨鰲：整座殼浮出海面，用四條粗腿站著。殼底是一圈腹甲，後面一截短尾
  // ====================================================================
  function stump(P, top, knee, foot, w, L, L2) {
    P.l(top[0], top[1], knee[0], knee[1], L, w).l(knee[0], knee[1], foot[0], foot[1], L, w * 0.92);
    P.e(foot[0] - 0.3, foot[1] + 0.2, w * 0.82, w * 0.34, L);
    // 腿上的鱗、爪
    for (const t of [0.3, 0.65]) P.d(top[0] + (knee[0] - top[0]) * t - 0.3, top[1] + (knee[1] - top[1]) * t, L2, 0.6, 0.45);
    P.d(knee[0] - 0.2, knee[1] + 0.8, L2, 0.6, 0.45);
    for (let i = 0; i < 3; i++) { const x = foot[0] - w * 0.75 + i * w * 0.45; P.t(x - 0.3, foot[1] + 0.3, x + 0.3, foot[1] + 0.3, x - 0.5, foot[1] + 0.95, 'k'); }
  }
  MON_DRAW.turtle61 = function (P, f, d) {
    // 遠側的兩條腿（在殼後面）
    stump(P, [14.6, 17.6], [13.8, 20.6], [13.4, 23.4], 2.4, 'b', 'c');
    stump(P, [24.6, 17.6], [25.6, 20.6], [25.4, 23.4], 2.5, 'b', 'c');
    // 戰場的造型往上抬，拿掉拍水的前鰭
    const flip = (m, a) => (m === 't' && a[0] === 11.4 && a[1] === 18.2) || (m === 'e' && a[0] === 8.2 && a[1] === 20.4) || (m === 'l' && a[0] === 10.6 && a[1] === 19.4) || (m === 't' && a[6] === 'k' && a[1] >= 20.9 && a[0] < 7.5);
    MON_DRAW.turtle57(skipCalls(shift(filt(P), 0, -2.0), flip), f, d);
    // 殼的下半邊換成扁平的腹甲
    clearBelow(P, 19.2, 7.0, 31.6);
    P.r(7.8, 18.9, 22.4, 0.9, 'b').e(8.0, 19.3, 0.8, 0.5, 'b').e(30.0, 19.2, 0.8, 0.5, 'b');
    for (let x = 10.2; x < 30; x += 2.6) P.l(x, 19.0, x, 19.7, 'c', 0.25, true);
    // 短尾
    P.t(29.6, 17.6, 30.4, 19.0, 33.6, 19.6, 'h');
    // 近側的兩條腿
    stump(P, [10.8, 18.2], [9.4, 21.0], [9.0, 23.8], 2.8, 'h', 'k');
    stump(P, [27.2, 18.2], [28.4, 21.0], [28.0, 23.8], 2.9, 'h', 'k');
    // 殼縫裡流下來的水
    for (const [x, y] of [[12.2, 19.8], [20.4, 20.2], [24.0, 19.8]]) P.d(x, y + (f ? 0.3 : 0), 't', 0.45, 0.45);
  };

  // ====================================================================
  //  沉淵古鯨：整條鯨。身體後面拖著長長的尾巴，往上翹起，尾鰭張開
  // ====================================================================
  MON_DRAW.whale61 = function (P0, f, d) {
    const Z = 0.72, P = shrink(P0, (12 - 28 * Z) / (1 - Z), (12 - 9.6 * Z) / (1 - Z), Z), wf = f ? 1 : 0;
    // 尾巴（在身體後面）
    const TQ = [32.0, 12.8, 45.4, 18.2, 49.6, 6.6 - wf * 0.4];
    tube(P, ...TQ, 4.8, 1.2, 'a', 28);
    for (let i = 0; i < 7; i++) { const t = 0.3 + i * 0.1, p = BOSS57.kit.onQ(...TQ, t), r = 4.8 - 3.6 * t; P.l(p.x - p.nx * r * 0.85, p.y - p.ny * r * 0.85, p.x + p.nx * r * 0.85, p.y + p.ny * r * 0.85, 'b', 0.3, true); }
    for (let i = 0; i < 6; i++) { const t = 0.32 + i * 0.1, p = BOSS57.kit.onQ(...TQ, t), r = 4.8 - 3.6 * t; P.d(p.x + p.nx * r * 0.5, p.y + p.ny * r * 0.5, 'q', 0.5, 0.5); }
    P.curve(36.0, 16.6, 44.0, 20.6, 48.6, 9.6, 0.5, 'h', true, 14);
    // 尾鰭：左右兩片
    const tx = TQ[4], ty = TQ[5];
    for (const s of [-1, 1]) {
      P.t(tx, ty + 0.8, tx + s * 7.4, ty - 2.8 - wf * 0.3, tx + s * 1.2, ty - 1.0, 'a');
      P.t(tx, ty + 0.8, tx + s * 7.4, ty - 2.8 - wf * 0.3, tx + s * 4.4, ty + 0.6, 'a');
      P.t(tx + s * 3.6, ty + 0.4, tx + s * 7.4, ty - 2.8 - wf * 0.3, tx + s * 5.2, ty + 0.2, 'b');
      P.l(tx + s * 0.6, ty - 0.6, tx + s * 6.8, ty - 2.8 - wf * 0.3, 'q', 0.32, true);
    }
    P.e(tx, ty + 0.2, 1.4, 1.1, 'a');
    MON_DRAW.whale57(filt(P), f, d);
    // 下顎底下的腹褶，接到身體
    P.e(22.8, 18.6, 5.2, 2.0, 'a');
    for (let i = 0; i < 4; i++) P.l(18.6 + i * 2.0, 18.4 + i * 0.1, 21.4 + i * 2.0, 19.8 - i * 0.2, 'b', 0.3);
    P.l(20.0, 20.2, 27.0, 18.6, 'q', 0.25, true);
    // 近側的胸鰭再畫一次，蓋在腹褶前面
    P.t(22.2, 21.6, 26.8, 20.6, 18.4, 13.8, 'b').t(23.2, 21.2, 26.8, 20.4, 20.4, 14.8, 'a');
    P.l(23.8, 20.4, 19.6, 15.2, 'q', 0.38, true).l(25.2, 20.2, 21.8, 16.4, 'q', 0.3, true);
  };

  // ====================================================================
  //  九霄鸞鳥：站著的全身。翅膀張開，兩條細長的金腿
  // ====================================================================
  MON_DRAW.luan61 = function (P0, f, d) {
    const P = shrink(P0, 15, 26, 0.8);   // 翅膀很高，整隻縮小才放得下
    // 遠側的腿（在身體後面）
    P.l(17.6, 19.6, 18.8, 27.4, 'n', 0.55);
    MON_DRAW.luan57(filt(P), f, d);
    for (const [x, y, ax, ay, L] of [[17.6, 19.6, 18.8, 27.4, 'k'], [15.2, 19.8, 14.4, 27.6, 'y']]) {
      P.e(x, y + 0.4, 1.3, 1.6, 'a');                      // 腿上的羽毛
      P.l(x, y + 1.6, ax, ay, L, 0.55);
      for (const t of [0.35, 0.6, 0.85]) P.d(x + (ax - x) * t - 0.2, y + 1.6 + (ay - y - 1.6) * t, 'r', 0.4, 0.25);
      // 三根趾頭往前，一根往後
      for (const a of [172, 150, 128]) { const r = a * D2R, kx = ax + Math.cos(r) * 1.4, ky = ay + Math.sin(r) * 0.5 + 0.3; P.l(ax, ay, kx, ky, L, 0.4); claw(P, kx, ky, r + 0.6, 0.6, 'r', 0.18); }
      P.l(ax, ay, ax + 1.0, ay + 0.2, L, 0.38); claw(P, ax + 1.0, ay + 0.2, 20 * D2R, 0.5, 'r', 0.16);
    }
  };

  // ====================================================================
  //  犬科的全身（站著）：胸、腰、臀三段身體，四條長腿
  //  後腳是「大腿往前、小腿往後、腳掌往下」的反折
  // ====================================================================
  const { canineHead, fluff } = BOSS57.kit2;
  function leg3(P, a, k, p, w0, w1, L, foot, footL) {
    P.l(a[0], a[1], k[0], k[1], L, w0).l(k[0], k[1], p[0], p[1], L, w1);
    P.e(p[0] - 0.35, p[1] + 0.1, foot, foot * 0.48, footL || L);
  }
  function hind(P, hip, kn, hk, paw, w, L, foot, footL) {
    P.e((hip[0] + kn[0]) / 2 + 0.3, (hip[1] + kn[1]) / 2, w * 1.75, w * 2.0, L);   // 大腿
    P.l(hip[0], hip[1], kn[0], kn[1], L, w * 1.5).l(kn[0], kn[1], hk[0], hk[1], L, w).l(hk[0], hk[1], paw[0], paw[1], L, w * 0.78);
    P.e(paw[0] - 0.35, paw[1] + 0.1, foot, foot * 0.48, footL || L);
  }
  const toes = (P, x, y, L, n = 3, gap = 0.75, len = 0.7) => { for (let i = 0; i < n; i++) { const tx = x - 0.9 - i * gap; P.t(tx - 0.22, y, tx + 0.22, y, tx - 0.35, y + len, L); } };

  // ====================================================================
  //  天狼星獸：站著的大狼。脖子一圈豎起的鬃毛，尾巴往上捲，身上連著一串星
  // ====================================================================
  MON_DRAW.wolf61 = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.25 : 0;
    fluff(P, 21.6, 11.0 + b, 27.6, 9.2, 25.2, 2.0 - wf * 0.4, 2.3, 'a', 'k', 0.8);
    // 遠側的腳
    leg3(P, [11.6, 14.4], [12.2, 18.6], [11.4, 22.9], 1.5, 1.1, 'b', 1.25);
    hind(P, [20.6, 12.8], [19.2, 16.6], [21.6, 19.6], [21.0, 22.9], 1.15, 'b', 1.2);
    // 身體：寬胸、收起來的腰、結實的臀
    P.e(10.6, 12.2 + b, 3.6, 3.7, 'a').e(15.2, 12.0 + b, 4.8, 2.4, 'a').e(20.2, 11.8 + b, 3.1, 2.8, 'a');
    P.curve(12.2, 15.2 + b, 15.4, 14.0 + b, 18.4, 14.4 + b, 0.45, 'm', true, 10);
    // 身上的星座
    const S = [[14.2, 10.8], [16.6, 11.6], [19.0, 10.4], [20.6, 12.4], [17.4, 13.2], [22.2, 10.6]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [1, 4], [3, 5]]) P.l(S[i][0], S[i][1] + b, S[j][0], S[j][1] + b, 'v', 0.22, true);
    for (const [x, y] of S) P.d(x - 0.3, y - 0.3 + b, 'q', 0.6, 0.6);
    // 近側的腳
    hind(P, [20.2, 13.0], [18.6, 16.8], [21.0, 19.8], [20.2, 23.0], 1.3, 'a', 1.35);
    P.l(19.4, 14.0, 18.8, 16.4, 'v', 0.22, true).d(19.1, 13.7, 'q', 0.55, 0.55);
    toes(P, 20.2, 23.2, 'k');
    leg3(P, [10.2, 14.6], [9.8, 18.8], [8.8, 22.9], 1.75, 1.25, 'a', 1.4);
    toes(P, 8.8, 23.2, 'k');
    // 胸前的白毛、頸上一圈豎起的鬃毛
    P.e(8.8, 13.8 + b, 2.2, 3.0, 'k');
    for (const [x, y] of [[7.8, 16.4], [9.4, 16.8], [7.2, 15.0]]) P.t(x - 0.6, y - 0.9, x + 0.6, y - 0.9, x - 0.1, y + 0.7, 'k');
    P.e(11.0, 10.8 + b, 3.4, 3.6, 'a');
    for (let i = 0; i < 7; i++) { const a = (-160 + i * 22) * D2R, x = 11.6 + Math.cos(a) * 3.0, y = 10.6 + b + Math.sin(a) * 3.3; P.t(x - Math.sin(a) * 0.8, y + Math.cos(a) * 0.8, x + Math.sin(a) * 0.8, y - Math.cos(a) * 0.8, x + Math.cos(a) * 1.9 + 0.7, y + Math.sin(a) * 1.9 - 0.3, i % 2 ? 'b' : 'a'); }
    // 脖子、頭
    tube(P, 10.4, 11.4 + b, 9.0, 8.6 + b, 6.4, 7.8 + b, 2.9, 2.2, 'a', 12);
    canineHead(P, 5.4, 7.6 + b, 1.32, 0, 0.15, {
      fur: 'a', lite: 'k', dark: 'b', inner: 'p', eye: 'e', mouth: 'r', fang: 't', nose: 'o', sn: 3.5, sw: 1.15, ear: 0.85,
      extra: (T) => { const c = T(-0.9, -2.0); P.l(c[0] - 1.1, c[1], c[0] + 1.1, c[1], 'q', 0.35, true).l(c[0], c[1] - 1.1, c[0], c[1] + 1.1, 'q', 0.35, true).e(c[0], c[1], 0.45, 0.45, 'q', true); },
    });
    for (const [x, y] of [[26.4, 5.6], [3.0, 3.0], [24.0, 15.6]]) P.d(x, y - wf * 0.4, 'k', 0.4, 0.4);
  };

  // ====================================================================
  //  玄霜木后（v119）：跟戰場用同一個畫法（BOSS57.kit2.frostQueen），縮小放進格子
  // ====================================================================
  MON_DRAW.frost61 = function (P, f) { BOSS57.kit2.frostQueen(BOSS57.kit2.zoomed(P, 12, 22.6, 0.78), f, 'idle'); };


  // ====================================================================
  //  玄尾妖狐：壓低肩膀、隨時要撲出來的黑狐，五條煙一樣的尾巴往上竄，身邊飄著狐火
  // ====================================================================
  MON_DRAW.black61 = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.2 : 0;
    for (const [x, y, s] of [[2.2, 4.4, 1.4], [25.6, 3.0, 1.5], [14.6, 2.6, 1.2]]) P.flame(x, y + s - wf * 0.4, s, s * 1.8, 'k', 'q', f);
    // 五條尾巴
    const R = [20.4, 12.4 + b];
    for (let i = 0; i < 5; i++) {
      const a = (-118 + i * 19) * D2R, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, len = 9.6 + (i % 2) * 1.4, ph = i * 1.3 + wf * 0.6, n = 22;
      for (let k = 0; k <= n; k++) {
        const t = k / n, w = Math.sin(t * Math.PI * 1.6 + ph) * 1.0 * t, r = 1.35 * (t < 0.3 ? 0.6 + 0.4 * t / 0.3 : Math.max(0.15, 1 - Math.pow((t - 0.3) / 0.7, 1.4)));
        P.e(R[0] + dx * len * t + px * w, R[1] + dy * len * t + py * w, r, r * 0.9, t > 0.7 ? 'w' : i % 2 ? 'h' : 'a');
      }
      const tx = R[0] + dx * len + px * Math.sin(Math.PI * 1.6 + ph), ty = R[1] + dy * len + py * Math.sin(Math.PI * 1.6 + ph);
      P.e(tx, ty, 0.45, 0.45, 'q', true);
    }
    // 遠側的腳
    leg3(P, [11.4, 14.4], [12.4, 18.6], [11.2, 22.9], 1.2, 0.85, 'h', 1.0);
    hind(P, [20.0, 13.6], [18.6, 17.2], [21.0, 20.0], [20.4, 22.9], 0.95, 'h', 1.0);
    // 身體：肩膀拱起
    P.e(11.6, 12.4 + b, 3.2, 3.2, 'a').e(15.6, 13.4 + b, 4.4, 2.2, 'a').e(19.6, 13.2 + b, 2.6, 2.5, 'a');
    for (let i = 0; i < 6; i++) { const x = 9.8 + i * 1.6, y = 9.4 + Math.abs(i - 1.2) * 0.45 + b; P.t(x - 0.7, y + 0.7, x + 0.7, y + 0.7, x + 0.8, y - 1.0 - (i % 2) * 0.5, 'h'); }
    // 近側的腳（黑襪子）
    hind(P, [19.6, 13.8], [18.0, 17.4], [20.4, 20.2], [19.8, 23.0], 1.05, 'a', 1.1, 'h');
    leg3(P, [10.6, 14.6], [9.4, 18.6], [8.0, 23.0], 1.35, 0.95, 'a', 1.15, 'h');
    for (const [x, y] of [[8.0, 23.1], [19.8, 23.1]]) toes(P, x, y, 't', 3, 0.7, 0.6);
    // 脖子、頭：低低地往前探
    tube(P, 10.8, 12.0 + b, 9.0, 10.8 + b, 6.4, 10.6 + b, 2.3, 1.8, 'a', 12);
    canineHead(P, 5.0, 10.4 + b, 1.2, 0.12, 0.3, { fur: 'a', lite: 'm', dark: 'h', inner: 'p', eye: 'e', mouth: 'r', fang: 't', nose: 'o', mark: 'n', ruff: 'h', sn: 3.6, ear: 1.15 });
    for (const [x, y] of [[4.0, 23.4], [14.0, 23.6], [24.0, 23.4]]) P.e(x + wf * 0.4, y - wf * 0.2, 1.2, 0.4, 'm', true);
  };

  // ====================================================================
  //  隕星天狗：站著的黑色天狗，背上一排黑曜石刺，脖子燒著星焰鬃毛，背上飄著被咬碎的金月
  // ====================================================================
  MON_DRAW.hound61 = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.25 : 0;
    // 被咬碎的金月
    P.e(19.6, 3.4, 2.6, 2.6, 'q', true).e(19.6, 3.4, 2.1, 2.1, 'm');
    P.e(19.0, 4.1, 0.9, 0.7, 'n').e(20.2, 2.6, 0.5, 0.4, 'n');
    P.e(21.6, 2.2, 1.3, 1.3, '.').e(22.2, 4.0, 1.0, 1.0, '.').e(21.0, 0.9, 0.8, 0.8, '.');
    for (const [x, y] of [[22.6, 1.0], [23.2, 3.0], [21.6, 5.4]]) P.d(x, y - wf * 0.4, 'q', 0.5, 0.5);
    // 星焰尾巴
    tube(P, 21.8, 11.6 + b, 25.2, 10.6, 27.0, 6.4 - wf * 0.4, 1.3, 0.45, 'a', 14);
    for (let i = 0; i < 6; i++) { const x = 22.2 + i * 0.85, y = 11.2 - i * 0.9 - wf * 0.06 * i, L2 = 3.2 + (i % 2) * 1.3; P.t(x - 0.5, y + 0.6, x + 0.5, y - 0.6, x + L2 * 0.8, y - L2 * 0.6, i % 2 ? 'v' : 'q', true); P.t(x - 0.2, y + 0.2, x + 0.2, y - 0.2, x + L2 * 0.5, y - L2 * 0.4, 'k', true); }
    // 遠側的腳
    leg3(P, [11.8, 14.4], [12.6, 18.6], [11.6, 22.9], 1.55, 1.15, 'b', 1.3);
    hind(P, [20.6, 12.8], [19.2, 16.6], [21.8, 19.6], [21.2, 22.9], 1.2, 'b', 1.25);
    // 身體
    P.e(11.0, 12.0 + b, 3.7, 3.7, 'b').e(15.6, 12.2 + b, 4.8, 2.6, 'b').e(20.2, 11.8 + b, 3.0, 2.9, 'b');
    for (let i = 0; i < 5; i++) { const x = 12.6 + i * 2.0, y = 9.0 + i * 0.25 + b; P.t(x - 0.9, y + 1.0, x + 0.9, y + 0.8, x + 1.5, y - 2.0 - (i % 2) * 0.8, 'a'); P.l(x, y + 0.6, x + 1.1, y - 1.3 - (i % 2) * 0.6, 'v', 0.32, true); }
    for (const [x, y] of [[14.6, 11.2], [17.6, 12.0], [20.2, 13.0], [16.0, 13.6]]) P.d(x, y + b, 'k', 0.45, 0.45);
    // 近側的腳：星炎利爪
    hind(P, [20.2, 13.0], [18.6, 16.8], [21.2, 19.8], [20.4, 23.0], 1.35, 'a', 1.4);
    P.l(19.4, 13.8, 18.8, 16.4, 'q', 0.3, true);
    leg3(P, [10.4, 14.4], [9.8, 18.8], [8.6, 22.9], 1.85, 1.3, 'a', 1.5);
    P.l(10.2, 15.4, 9.6, 18.4, 'q', 0.3, true);
    for (const [x, y] of [[8.6, 23.0], [20.4, 23.1]]) for (let i = 0; i < 3; i++) { const tx = x - 1.0 - i * 0.8; P.t(tx - 0.25, y - 0.1, tx + 0.25, y - 0.1, tx - 0.9, y + 0.6, 'q', true); }
    // 肩甲
    P.e(11.2, 11.4 + b, 3.0, 3.0, 'a');
    P.t(9.6, 9.0 + b, 13.6, 9.6 + b, 15.0, 6.6 + b, 'h');
    P.l(10.4, 10.4 + b, 14.0, 8.0 + b, 'q', 0.38, true);
    // 星焰鬃毛：往後飛
    for (let i = 0; i < 7; i++) {
      const x = 10.6 - i * 0.6, y = 7.8 + i * 0.6 + b, L2 = 4.2 + (i % 2) * 1.6 + wf * 0.5;
      P.t(x - 0.6, y - 0.9, x + 0.6, y + 0.9, x + L2, y - 1.7 - (i % 2) * 0.8, i % 2 ? 'v' : 'q', true);
      P.t(x - 0.25, y - 0.35, x + 0.25, y + 0.35, x + L2 * 0.65, y - 0.9, 'k', true);
    }
    // 脖子、頭
    tube(P, 10.6, 11.0 + b, 8.8, 8.2 + b, 6.4, 7.6 + b, 2.6, 1.9, 'a', 12);
    canineHead(P, 5.4, 7.4 + b, 1.3, 0.06, 0.4, {
      fur: 'a', lite: 'h', dark: 'b', inner: 'v', eye: 'e', mouth: 'r', fang: 't', nose: 'o', ruff: 'h', jawL: 'h', sn: 4.1, sw: 0.88, ear: 1.2, glow: 'q',
      extra: (T, tri, ln, el) => {
        ln(T, [-3.6, -0.5], [-1.3, -1.2], 'w', 0.25, true);
        tri(T, [-2.7, -1.3], [-0.2, -2.2], [0.5, -1.4], 'b');
        tri(T, [-2.4, -0.75], [-0.5, -1.55], [-0.9, -0.55], 'o', true);
        tri(T, [-2.2, -0.82], [-0.65, -1.42], [-1.05, -0.68], 'e', true);
        el(T, [-1.8, -0.95], 0.22, 0.22, 'k', true);
        ln(T, [-0.55, -1.35], [1.9, -2.2], 'q', 0.34, true);
        tri(T, [0.4, 0.3], [2.2, 0.1], [3.6, 1.4], 'h');
        tri(T, [0.5, -1.7], [2.0, -1.2], [4.1, -3.9], 'h');
        ln(T, [1.2, -1.6], [3.6, -3.4], 'v', 0.3, true);
      },
    });
    for (const [x, y] of [[2.0, 4.0], [26.4, 17.0], [6.8, 1.2]]) P.l(x, y - wf * 0.4, x + 1.6, y - 1.1 - wf * 0.4, 'q', 0.32, true).d(x - 0.2, y - 0.2 - wf * 0.4, 'k', 0.5, 0.5);
  };

  // ====================================================================
  //  流霞蛟王：盤成三圈的巨蛇，脖子高高昂起，頭上一根獨角
  // ====================================================================
  function coil61(P, cx, cy, rx, ry, r, front) {
    const n = 28, pt = (a) => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    for (let i = 0; i <= n; i++) { const [x, y] = pt((front ? 0 : Math.PI) + Math.PI * i / n); P.e(x, y, r, r * 0.92, 'a'); }
    if (!front) { for (let i = 2; i < n; i += 4) { const [x, y] = pt(Math.PI + Math.PI * i / n); P.d(x - 0.2, y - r * 0.5, 'w', 0.4, 0.4); } return; }
    // 肚子的淺色鱗、鱗片的縫、肚子下緣的暗線
    for (let i = 0; i <= n; i++) { const [x, y] = pt(Math.PI * i / n); P.e(x, y + r * 0.48, r * 0.62, r * 0.36, 'h'); }
    for (let i = 1; i < n; i += 2) { const [x, y] = pt(Math.PI * i / n); P.l(x, y + r * 0.2, x, y + r * 0.8, 'b', 0.25, true); }
    for (let i = 0; i < n; i++) { const [x0, y0] = pt(Math.PI * i / n), [x1, y1] = pt(Math.PI * (i + 1) / n); P.l(x0, y0 + r * 0.86, x1, y1 + r * 0.86, 'b', 0.4, true); }
    // 背上的菱形花紋
    for (let i = 1; i < 10; i += 2) { const [x, y] = pt(Math.PI * i / 10), yy = y - r * 0.32; P.t(x - 0.75, yy, x + 0.75, yy, x, yy - 0.6, 'b').t(x - 0.75, yy, x + 0.75, yy, x, yy + 0.5, 'b'); P.d(x - 0.2, yy - 0.2, 'w', 0.4, 0.4); }
  }
  MON_DRAW.snake61 = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.3 : 0, hx = 7.4, hy = 4.4 + b;
    // 尾巴：從最下面一圈伸出來，尾尖往上勾
    tube(P, 7.0, 22.0, 2.6, 23.6, 1.4, 20.4 - wf * 0.3, 1.5, 0.35, 'a', 14);
    P.curve(6.4, 22.9, 3.0, 23.8, 1.8, 21.6, 0.35, 'h', true, 8);
    coil61(P, 14.2, 21.0, 7.8, 2.4, 2.2, false); coil61(P, 14.2, 21.0, 7.8, 2.4, 2.2, true);
    coil61(P, 14.8, 17.2, 6.2, 2.0, 2.0, false); coil61(P, 14.8, 17.2, 6.2, 2.0, 2.0, true);
    coil61(P, 15.4, 13.8, 4.6, 1.6, 1.8, false); coil61(P, 15.4, 13.8, 4.6, 1.6, 1.8, true);
    // 脖子：從最上面一圈的後面昂起來，彎成 S
    const NECK = [hx + 1.4, hy + 1.0, 21.6, 5.0, 19.0, 13.2];
    tube(P, ...NECK, 1.5, 2.0, 'a', 22);
    BOSS57.kit.wyrmBelly(P, NECK, 8, 1.5, 2.0, 0.18, 0.92, true);
    for (let i = 0; i < 5; i++) {
      const t = 0.16 + i * 0.16, p = BOSS57.kit.onQ(...NECK, t), r = 1.5 + 0.5 * t;
      P.l(p.x - p.nx * r * 0.95, p.y - p.ny * r * 0.95, p.x + p.nx * r * 0.2, p.y + p.ny * r * 0.2, 'f', 0.7);
      P.d(p.x - p.nx * r * 0.4 - 0.2, p.y - p.ny * r * 0.4 - 0.2, 'k', 0.45, 0.45);
    }
    BOSS57.kit2.snakeHead(P, hx, hy, 1.0, 0.05, f ? 0.35 : 0.12, { tongue: !!f });
  };

  // ====================================================================
  //  冥河擺渡人：整條船。船底下幾道水紋
  // ====================================================================
  MON_DRAW.ferry61 = function (P, f, d) {
    MON_DRAW.ferry57(filt(P), f, d);
    for (let x = 1.4, i = 0; x <= 27; x += 2.7, i++) P.e(x + (f ? 0.4 : 0), 23.5 + (i % 2) * 0.25, 1.1, 0.28, 'w', true);
  };

  // ====================================================================
  //  蝕歲龍：連那座沙漏一起畫（戰場上沙漏在背景裡）
  // ====================================================================
  // 造型的調色盤只認一個字的代號，所以把 HG58.COL 的每個代號換成一個字
  const HGL = {}, HGC = {};
  if (typeof HG58 !== 'undefined') Object.keys(HG58.COL).forEach((k, i) => { HGL[k] = String.fromCharCode(0x2460 + i); HGC[HGL[k]] = HG58.COL[k]; });
  BOSS57.HGL = HGL;
  for (const T of [typeof ENEMIES !== 'undefined' ? ENEMIES : null, typeof FINAL_ENEMIES !== 'undefined' ? FINAL_ENEMIES : null]) if (T && T.shisuilong && T.shisuilong.pal) Object.assign(T.shisuilong.pal, HGC);
  MON_DRAW.hour61 = function (P, f, d) {
    MON_DRAW.hour57(P, f, d);
    const L = BOSS57.T.shisuilong || {}, H = typeof HG58 !== 'undefined' ? HG58 : null;
    if (!H) return;
    const s2 = (L.s || 80) * 2, x0 = (L.x || 246) - s2 / 2, y0 = (L.foot || 180) - s2, kk = s2 / 24;
    const m = Math.round((P.S - P.k * 24) / 2);
    for (let py = 0; py < P.S; py++) for (let px = 0; px < P.S; px++) {
      const i = py * P.S + px; if (P.g[i]) continue;   // 龍身在沙漏前面的地方不動
      const C = H.at(x0 + ((px + 0.5 - m) / P.k) * kk, y0 + ((py + 0.5 - m) / P.k) * kk);
      if (C) P.g[i] = { L: HGL[C], ns: true };
    }
  };

  // ---------- 掛上去 ----------
  const FORMS = {
    colossus: 'colossus57', tianshu: 'orrery57', skyblade: 'blade57',
    lavagolem: 'lava61', guiao: 'turtle61', deepwhale: 'whale61', luanbird: 'luan61',
    frostfox: 'frost61', blackfox: 'black61', skywolf: 'wolf61', meteorhound: 'hound61',
    ferrylord: 'ferry61', shisuilong: 'hour61', xiadragon: 'snake61',
  };
  if (typeof MonFx43 !== 'undefined') {
    MonFx43.noHalo = MonFx43.noHalo || {};
    for (const k in FORMS) MonFx43.noHalo[FORMS[k]] = 1;
    MonFx43.noHalo.snakefull57 = 1; MonFx43.noHalo.emberwyrm = 1;   // 蛟王、地龍的圖鑑全身也跟戰場一樣不加光環
  }
  if (MonArt.MAT43) {
    const M = MonArt.MAT43;
    if (M.stone) Object.assign(M.stone, { lava61: 1, turtle61: 1 });
    if (M.scale) Object.assign(M.scale, { whale61: 1, hour61: 1, snake61: 1 });
    if (M.feather) M.feather.luan61 = 1;
    if (M.fur) Object.assign(M.fur, { black61: 1, wolf61: 1, hound61: 1 });   // v119：frost61 改成樹，不加毛的質感
  }
  BOSS57.DEX61 = FORMS;
  const sp0 = Layers.below('MonArt.sprite', 'v61dex', MonArt);
  Layers.add('MonArt.sprite', 'v61dex', function (id) {
    const fm = FORMS[id];
    if (!fm || !MON_DRAW[fm] || typeof MON_FORM === 'undefined') return sp0.apply(this, arguments);
    const had = Object.prototype.hasOwnProperty.call(MON_FORM, id), f0 = MON_FORM[id];
    MON_FORM[id] = fm;
    try { return sp0.apply(this, arguments); } finally { if (had) MON_FORM[id] = f0; else delete MON_FORM[id]; }
  }, MonArt);
})();

;
// ===== [v62aura.js] 圖鑑頭目各自的光環 =====
// ============================================================================
//  v62：圖鑑全身像背後的光環（每隻頭目各自一種）
//  ・只加在 MonArt.sprite（圖鑑、擊倒卡、劇情頭像）；戰場用 MonArt.poseSprite，不受影響
//  ・原本通用的頭目光輪在這裡不畫，換成各自的光環
//  ・圖鑑裡還沒遇過的剪影不加光環
//  ・光環只畫在身體外框的正方形（稍微放大一點）裡，圖鑑裁圖時身體不會縮太多
//  （載入順序：放在 v61dex.js 後面）
// ============================================================================
(function () {
  if (typeof MonArt === 'undefined' || typeof PX === 'undefined' || typeof document === 'undefined') return;
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const RGB = {};
  const C = (h) => RGB[h] || (RGB[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
  const seedOf = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
  const rng = (seed) => { let s = seed || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };

  // ---------- 一張透明的畫布：一格一格畫，疊色用 over ----------
  function Layer(S, x0, y0, x1, y1) {
    const buf = new Float32Array(S * S * 4), mask = new Uint8Array(S * S);
    const X0 = Math.max(0, Math.floor(x0)), Y0 = Math.max(0, Math.floor(y0)), X1 = Math.min(S, Math.ceil(x1)), Y1 = Math.min(S, Math.ceil(y1));
    const L = { S };
    const blend = (i, c, a) => { const A = buf[i + 3], k = A * (1 - a), o = a + k; if (o <= 0) return; buf[i] = (c[0] * a + buf[i] * k) / o; buf[i + 1] = (c[1] * a + buf[i + 1] * k) / o; buf[i + 2] = (c[2] * a + buf[i + 2] * k) / o; buf[i + 3] = o; };
    L.dot = (x, y, col, a = 1) => { x = Math.floor(x); y = Math.floor(y); if (x < X0 || y < Y0 || x >= X1 || y >= Y1 || a <= 0) return L; blend((y * S + x) * 4, C(col), Math.min(1, a)); return L; };
    const area = (cx, cy, r, fn) => {
      const a = Math.max(X0, Math.floor(cx - r - 1)), b = Math.min(X1, Math.ceil(cx + r + 1)), c = Math.max(Y0, Math.floor(cy - r - 1)), d = Math.min(Y1, Math.ceil(cy + r + 1));
      for (let y = c; y < d; y++) for (let x = a; x < b; x++) fn(x, y, x + 0.5 - cx, y + 0.5 - cy);
    };
    // 光暈：r0 以內一樣亮，往外一階一階變淡到 r1
    L.glow = (cx, cy, r0, r1, col, a, bands = 4) => { area(cx, cy, r1, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (d >= r1) return; const q = d <= r0 ? 1 : Math.ceil((1 - (d - r0) / (r1 - r0)) * bands) / bands; L.dot(x, y, col, a * q); }); return L; };
    L.disc = (cx, cy, r, col, a = 1) => { area(cx, cy, r, (x, y, dx, dy) => { if (dx * dx + dy * dy <= r * r) L.dot(x, y, col, a); }); return L; };
    L.ring = (cx, cy, r, th, col, a = 1, test) => { area(cx, cy, r + th, (x, y, dx, dy) => { const d = Math.hypot(dx, dy); if (Math.abs(d - r) <= th / 2 && (!test || test(Math.atan2(dy, dx)))) L.dot(x, y, col, a); }); return L; };
    const mark = (cx, cy, r) => { area(cx, cy, r, (x, y, dx, dy) => { if (dx * dx + dy * dy <= r * r + 0.02) mask[y * S + x] = 1; }); };
    const flush = (col, a) => { for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) { const i = y * S + x; if (mask[i]) { mask[i] = 0; L.dot(x, y, col, a); } } return L; };
    L.line = (xa, ya, xb, yb, w, col, a = 1) => { const n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) * 2)); for (let i = 0; i <= n; i++) mark(xa + (xb - xa) * i / n, ya + (yb - ya) * i / n, w / 2); return flush(col, a); };
    L.path = (pts, w, col, a = 1) => { for (let j = 1; j < pts.length; j++) { const [xa, ya] = pts[j - 1], [xb, yb] = pts[j], n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) * 2)); for (let i = 0; i <= n; i++) mark(xa + (xb - xa) * i / n, ya + (yb - ya) * i / n, w / 2); } return flush(col, a); };
    // 橢圓的線：rot 是傾斜，test(角度) 決定哪一段要畫
    L.ell = (cx, cy, rx, ry, rot, w, col, a = 1, test) => { const n = Math.ceil((rx + ry) * 4), c = Math.cos(rot), s = Math.sin(rot); for (let i = 0; i < n; i++) { const t = i / n * TAU; if (test && !test(t)) continue; const u = Math.cos(t) * rx, v = Math.sin(t) * ry; mark(cx + u * c - v * s, cy + u * s + v * c, w / 2); } return flush(col, a); };
    // 半徑跟著角度起伏的圈（浪、雲邊）
    L.wavy = (cx, cy, r, amp, k, ph, w, col, a = 1, test) => { const n = Math.ceil(r * 10); for (let i = 0; i < n; i++) { const t = i / n * TAU; if (test && !test(t)) continue; const rr = r + amp * Math.sin(k * t + ph); mark(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr, w / 2); } return flush(col, a); };
    L.tri = (ax, ay, bx, by, cx, cy, col, a = 1) => {
      const xa = Math.max(X0, Math.floor(Math.min(ax, bx, cx))), xb = Math.min(X1, Math.ceil(Math.max(ax, bx, cx))), ya2 = Math.max(Y0, Math.floor(Math.min(ay, by, cy))), yb2 = Math.min(Y1, Math.ceil(Math.max(ay, by, cy)));
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-6) return L;
      for (let y = ya2; y < yb2; y++) for (let x = xa; x < xb; x++) {
        const px = x + 0.5, py = y + 0.5, u = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den, v = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den;
        if (u >= -0.02 && v >= -0.02 && u + v <= 1.02) L.dot(x, y, col, a);
      }
      return L;
    };
    L.spark = (x, y, s, col, a = 1, core) => { L.line(x - s, y, x + s, y, 1, col, a).line(x, y - s, x, y + s, 1, col, a); if (core) L.dot(x, y, core, 1); return L; };
    L.image = () => { const im = new ImageData(S, S), d = im.data; for (let i = 0; i < S * S * 4; i += 4) { if (!buf[i + 3]) continue; d[i] = buf[i]; d[i + 1] = buf[i + 1]; d[i + 2] = buf[i + 2]; d[i + 3] = Math.round(buf[i + 3] * 255); } return im; };
    return L;
  }

  // ---------- 常用的畫法 ----------
  const pol = (x, y, r, a) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
  // 一圈尖刺／光芒：根部寬 hw，從 r0 伸到 r1；alt＞0 時單數根短一點
  function rays(L, x, y, r0, r1, n, hw, col, a, rot = 0, alt = 0, inner) {
    for (let i = 0; i < n; i++) {
      const t = rot + i * TAU / n, len = r1 - (i % 2 ? (r1 - r0) * alt : 0), da = hw / r0;
      const [ax, ay] = pol(x, y, r0, t - da), [bx, by] = pol(x, y, r0, t + da), [tx, ty] = pol(x, y, len, t);
      L.tri(ax, ay, bx, by, tx, ty, col, a);
      if (inner) { const [cx, cy] = pol(x, y, r0, t - da * 0.4), [dx, dy] = pol(x, y, r0, t + da * 0.4), [ux, uy] = pol(x, y, r0 + (len - r0) * 0.7, t); L.tri(cx, cy, dx, dy, ux, uy, inner, a); }
    }
  }
  // 一圈火舌：往外竄、尖端往一邊勾
  function flames(L, x, y, r0, r1, n, col, core, rnd, a = 0.9, curl = 0.16, rot = 0) {
    for (let i = 0; i < n; i++) {
      const t = rot + i * TAU / n + (rnd() - 0.5) * 0.12, len = r0 + (r1 - r0) * (0.6 + rnd() * 0.4), da = (TAU / n) * 0.42;
      const [ax, ay] = pol(x, y, r0 - 2, t - da), [bx, by] = pol(x, y, r0 - 2, t + da), [tx, ty] = pol(x, y, len, t + curl);
      L.tri(ax, ay, bx, by, tx, ty, col, a);
      const [cx, cy] = pol(x, y, r0 - 1, t - da * 0.45), [dx, dy] = pol(x, y, r0 - 1, t + da * 0.45), [ux, uy] = pol(x, y, r0 + (len - r0) * 0.55, t + curl * 0.6);
      L.tri(cx, cy, dx, dy, ux, uy, core, a);
    }
  }
  // 往上燒的小火（狐火、鬼火）
  function wisp(L, x, y, s, col, core, a = 0.95) {
    L.disc(x, y, s, col, a).tri(x - s, y - s * 0.2, x + s, y - s * 0.2, x + s * 0.3, y - s * 2.6, col, a);
    L.disc(x, y + s * 0.15, s * 0.5, core, a).tri(x - s * 0.45, y, x + s * 0.45, y, x + s * 0.15, y - s * 1.4, core, a);
  }
  // 一圈齒輪
  function gear(L, x, y, r, n, tooth, th, col, a, rot = 0) {
    L.ring(x, y, r, th, col, a);
    for (let i = 0; i < n; i++) {
      const t = rot + i * TAU / n, da = (TAU / n) * 0.24;
      const p1 = pol(x, y, r, t - da), p2 = pol(x, y, r, t + da), p3 = pol(x, y, r + tooth, t + da * 0.8), p4 = pol(x, y, r + tooth, t - da * 0.8);
      L.tri(...p1, ...p2, ...p3, col, a).tri(...p1, ...p3, ...p4, col, a);
    }
  }
  // 一把往外指的小劍
  function sword(L, x, y, t, r0, len, col, edge, guard, a = 0.95) {
    const [bx, by] = pol(x, y, r0, t), [tx, ty] = pol(x, y, r0 + len, t), px = -Math.sin(t), py = Math.cos(t), hw = Math.max(1.1, len * 0.09);
    L.tri(bx + px * hw, by + py * hw, bx - px * hw, by - py * hw, tx, ty, col, a);
    L.line(bx, by, bx + (tx - bx) * 0.8, by + (ty - by) * 0.8, 1, edge, a);
    L.line(bx + px * hw * 2.4, by + py * hw * 2.4, bx - px * hw * 2.4, by - py * hw * 2.4, 1.2, guard, a);
    const [hx, hy] = pol(x, y, r0 - len * 0.22, t); L.line(bx, by, hx, hy, 1.2, guard, a);
  }
  // 閃電：折線，往兩邊亂抖
  function bolt(L, xa, ya, xb, yb, segs, jit, w, col, a, rnd, core) {
    const pts = [[xa, ya]], nx = -(yb - ya), ny = xb - xa, nl = Math.hypot(nx, ny) || 1;
    for (let i = 1; i < segs; i++) { const t = i / segs, j = (rnd() - 0.5) * 2 * jit; pts.push([xa + (xb - xa) * t + nx / nl * j, ya + (yb - ya) * t + ny / nl * j]); }
    pts.push([xb, yb]);
    L.path(pts, w, col, a); if (core) L.path(pts, 1, core, a);
    return pts;
  }
  // 一圈散開的小點
  function dots(L, x, y, r0, r1, n, col, a, rnd, size = 1) {
    for (let i = 0; i < n; i++) { const t = rnd() * TAU, r = r0 + (r1 - r0) * rnd(), [px, py] = pol(x, y, r, t); if (size > 1) L.disc(px, py, size / 2 + 0.2, col, a); else L.dot(px, py, col, a); }
  }
  // 雪花：六條枝，枝上再分岔
  function snowflake(L, x, y, r, w, col, a, rot = 0) {
    for (let i = 0; i < 6; i++) {
      const t = rot + i * TAU / 6, [ex, ey] = pol(x, y, r, t); L.line(x, y, ex, ey, w, col, a);
      for (const [f, l] of [[0.5, 0.24], [0.74, 0.17]]) { const [bx, by] = pol(x, y, r * f, t); for (const s of [-1, 1]) { const [cx, cy] = pol(bx, by, r * l, t + s * 58 * D2R); L.line(bx, by, cx, cy, Math.max(1, w * 0.75), col, a); } }
    }
  }
  // 一顆菱形
  const diamond = (L, x, y, rx, ry, col, a = 1) => L.tri(x - rx, y, x + rx, y, x, y - ry, col, a).tri(x - rx, y, x + rx, y, x, y + ry, col, a);
  const dash = (n, on = 0.6, ph = 0) => (t) => (((t + ph) / TAU * n) % 1 + 1) % 1 < on;

  // ====================================================================
  //  每隻頭目的光環：x,y＝中心，R＝身體外框的半邊長，r＝亂數
  // ====================================================================
  const AURA = {
    // 熔岩石魔：一圈裂開的岩漿石環，縫裡透出岩漿，上面冒著熱氣般的短火
    lavagolem(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#ff5a10', 0.32, 5);
      flames(L, x, y, R * 0.9, R * 1.1, 22, '#ff7a1a', '#ffd040', r, 0.85, 0.05);
      L.ring(x, y, R * 0.88, 4, '#3a2a2a', 0.95).ring(x, y, R * 0.88, 2, '#5e443a', 0.95);
      for (let i = 0; i < 14; i++) { const t = i * TAU / 14 + r() * 0.2, [ax, ay] = pol(x, y, R * 0.88 - 2, t), [bx, by] = pol(x, y, R * 0.88 + 2, t + 0.05); L.line(ax, ay, bx, by, 1, '#ff7a1a', 1); }
      dots(L, x, y, R * 0.7, R * 1.1, 18, '#ffe890', 1, r);
    },
    // 殭屍王：金色的王冠環，環上一圈尖角，嵌紅寶石，綠色的鬼火繞著
    zombieking(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#3a8a5a', 0.3, 5);
      rays(L, x, y, R * 0.9, R * 1.12, 12, 2.2, '#a87c1e', 0.95, -Math.PI / 2, 0.45, '#f4d458');
      L.ring(x, y, R * 0.9, 3, '#a87c1e', 1).ring(x, y, R * 0.9, 1, '#f4d458', 1);
      for (let i = 0; i < 6; i++) { const [px, py] = pol(x, y, R * 0.9, -Math.PI / 2 + i * TAU / 6); L.disc(px, py, 1.8, '#8a1a1a', 1).dot(px, py - 1, '#ff4020', 1); }
      for (let i = 0; i < 6; i++) { const [px, py] = pol(x, y, R * 1.02, -Math.PI / 2 + (i + 0.5) * TAU / 6); wisp(L, px, py, 1.6, '#58c88c', '#d8ffe8'); }
    },
    // 玄尾妖狐：紫色的狐火圍成一圈，中間一道斷斷續續的細環
    blackfox(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#5a2a8a', 0.34, 5);
      L.ring(x, y, R * 0.86, 1.4, '#c890ff', 0.9, dash(18, 0.55));
      L.ring(x, y, R * 0.96, 1, '#5a2a5a', 0.8);
      for (let i = 0; i < 9; i++) { const [px, py] = pol(x, y, R * 0.96, -Math.PI / 2 + i * TAU / 9); wisp(L, px, py + 1, 2.0, '#a060ff', '#f4e0ff'); }
      dots(L, x, y, R * 0.6, R * 1.1, 10, '#ff3060', 1, r);
    },
    // 偃甲巨像：身後一個大齒輪，裡面一圈青色的機關光
    colossus(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.1, '#40a0b0', 0.26, 5);
      gear(L, x, y, R * 0.88, 18, R * 0.14, 4, '#8a6a3a', 1, 0.1);
      L.ring(x, y, R * 0.88, 1, '#f4cc70', 1).ring(x, y, R * 0.74, 1.6, '#40e0f0', 0.95, dash(12, 0.7));
      for (let i = 0; i < 18; i++) { const [px, py] = pol(x, y, R * 0.88 + R * 0.08, 0.1 + i * TAU / 18); L.dot(px, py, '#d8ffff', 1); }
      for (let i = 0; i < 6; i++) { const t = i * TAU / 6 + 0.35; L.line(...pol(x, y, R * 0.4, t), ...pol(x, y, R * 0.86, t), 2, '#5a4020', 0.9); }
    },
    // 無名劍魄：十二把劍圍成一圈，劍尖朝外
    swordsoul(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#80b0ff', 0.28, 5);
      L.ring(x, y, R * 0.8, 1.2, '#80c0ff', 0.9);
      for (let i = 0; i < 12; i++) sword(L, x, y, -Math.PI / 2 + i * TAU / 12, R * 0.8, R * 0.34, '#c8d8f0', '#ffffff', '#d8b048');
      dots(L, x, y, R * 0.6, R * 1.1, 8, '#ffffff', 1, r);
    },
    // 天狼星獸：一圈星座，左上方一顆大大的天狼星
    skywolf(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.72, R * 1.14, '#3a4a9a', 0.36, 5);
      L.ring(x, y, R * 0.9, 1, '#8a98c8', 0.8, dash(28, 0.5));
      const S = []; for (let i = 0; i < 13; i++) { const t = -Math.PI / 2 + i * TAU / 13 + (r() - 0.5) * 0.25; S.push(pol(x, y, R * (0.92 + r() * 0.16), t)); }
      for (let i = 0; i < S.length; i++) { const p = S[i], q = S[(i + 1) % S.length]; L.line(p[0], p[1], q[0], q[1], 1, '#cfe0ff', 0.75); }
      S.forEach(([px, py], i) => { if (i % 3 === 0) L.spark(px, py, 2, '#fff8d0', 1, '#ffffff'); else L.disc(px, py, 1.1, '#fff8d0', 1); });
      const [sx, sy] = pol(x, y, R * 1.0, -135 * D2R); L.spark(sx, sy, 4, '#fff8d0', 1, '#ffffff').line(sx - 2, sy - 2, sx + 2, sy + 2, 1, '#cfe0ff', 0.9).line(sx - 2, sy + 2, sx + 2, sy - 2, 1, '#cfe0ff', 0.9);
    },
    // 霸戟戰魂：紅金相間的戰氣尖芒，身後交叉兩柄長戟
    halberdsoul(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#b02a1a', 0.32, 5);
      rays(L, x, y, R * 0.7, R * 1.14, 16, 2.6, '#e03424', 0.85, -Math.PI / 2, 0.35, '#f0c040');
      for (const s of [-1, 1]) {
        const ax = x - R * 1.05 * s, ay = y + R * 1.05, bx = x + R * 0.95 * s, by = y - R * 0.95;
        L.line(ax, ay, bx, by, 2, '#7a1a10', 1);
        const t = Math.atan2(by - ay, bx - ax), [hx, hy] = pol(bx, by, -R * 0.14, t);
        L.tri(hx, hy, ...pol(hx, hy, R * 0.16, t + 1.9), ...pol(bx, by, R * 0.06, t), '#dfe6f2', 1).tri(...pol(bx, by, -R * 0.05, t), ...pol(bx, by, R * 0.03, t - 0.4), ...pol(bx, by, R * 0.14, t), '#dfe6f2', 1);
        L.line(...pol(hx, hy, R * 0.02, t), ...pol(hx, hy, R * 0.02, t + Math.PI), 2.4, '#f0c040', 1);
      }
      L.ring(x, y, R * 0.7, 1.4, '#ffd880', 0.9);
    },
    // 流霞蛟王：一圈霞色的雲，上半圈三道彩虹
    xiadragon(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#f07aa0', 0.28, 5);
      const up = (t) => Math.sin(t) < 0.15;
      L.ring(x, y, R * 0.98, 2, '#f07aa0', 0.95, up).ring(x, y, R * 0.92, 2, '#ffd040', 0.95, up).ring(x, y, R * 0.86, 2, '#70c8f0', 0.95, up);
      for (let i = 0; i < 12; i++) {
        const t = i * TAU / 12 + 0.26, [px, py] = pol(x, y, R * 1.02, t), s = 2.6 + (i % 3) * 0.6;
        L.disc(px, py, s + 1, '#e83a5a', 0.9).disc(px - 1, py - 1, s, '#ffd0b8', 1).disc(px + s * 0.6, py, s * 0.7, '#ffe0f0', 1);
      }
      dots(L, x, y, R * 0.6, R * 1.1, 8, '#fff080', 1, r, 2);
    },
    // 劍心魔：一輪黑色的尖刺日輪，紅色的裂紋往外竄
    yandemon(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.72, R * 1.14, '#a01020', 0.36, 5);
      rays(L, x, y, R * 0.74, R * 1.12, 14, 3.0, '#2a1838', 0.95, -Math.PI / 2, 0.3, '#5a1830');
      L.ring(x, y, R * 0.74, 2, '#ff3040', 1);
      for (let i = 0; i < 7; i++) { const t = i * TAU / 7 + 0.2; bolt(L, ...pol(x, y, R * 0.74, t), ...pol(x, y, R * 1.08, t + 0.15), 4, 2, 1, '#ff5868', 1, r); }
    },
    // 玄溟巨鰲：一圈翻捲的浪，浪花和氣泡
    guiao(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#2a8a8a', 0.28, 5);
      L.wavy(x, y, R * 0.92, R * 0.05, 10, 0, 3, '#3e6a60', 1).wavy(x, y, R * 0.92, R * 0.05, 10, 0, 1, '#60f0d0', 1);
      for (let i = 0; i < 10; i++) {
        const t = (i + 0.25) * TAU / 10 - Math.PI / 2, [px, py] = pol(x, y, R * 0.98, t);
        L.tri(...pol(x, y, R * 0.92, t - 0.12), ...pol(x, y, R * 0.92, t + 0.18), ...pol(x, y, R * 1.1, t + 0.32), '#60f0d0', 0.95);
        L.disc(...pol(x, y, R * 1.08, t + 0.3), 1.2, '#dcfaff', 1);
      }
      for (let i = 0; i < 9; i++) { const [px, py] = pol(x, y, R * (0.7 + r() * 0.4), r() * TAU), s = 1 + r() * 1.4; L.ring(px, py, s, 1, '#60f0d0', 1).dot(px - 0.5, py - 0.5, '#dcfaff', 1); }
    },
    // 千悔魔：碎掉的鏡片繞成一圈，閃著淡淡的紅光
    qianhui(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#582e78', 0.32, 5);
      L.ring(x, y, R * 0.84, 1.2, '#c8d0ec', 0.9, dash(10, 0.75, 0.3));
      for (let i = 0; i < 12; i++) {
        const t = i * TAU / 12 + (r() - 0.5) * 0.2, rr = R * (0.94 + r() * 0.12), [px, py] = pol(x, y, rr, t), s = R * (0.08 + r() * 0.05), q = r() * TAU;
        const A = pol(px, py, s, q), B = pol(px, py, s * 0.8, q + 2.3), D = pol(px, py, s * 1.1, q + 4.0);
        L.tri(...A, ...B, ...D, '#d0c0e0', 1); L.line(...A, ...B, 1, '#a090b8', 1); L.line(...A, ...D, 1, '#f2f8ff', 1);
      }
      dots(L, x, y, R * 0.6, R * 1.1, 8, '#ff3070', 1, r);
    },
    // 燼心地龍：捲著往上竄的龍焰，火裡飛著火星
    emberwyrm(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.72, R * 1.15, '#c83a10', 0.36, 5);
      flames(L, x, y, R * 0.8, R * 1.15, 18, '#ff7418', '#ffe24a', r, 0.9, 0.3);
      flames(L, x, y, R * 0.76, R * 0.98, 18, '#c83a10', '#ff9a3a', r, 0.9, 0.3, TAU / 36);
      L.ring(x, y, R * 0.76, 2, '#6a1a08', 1);
      dots(L, x, y, R * 0.7, R * 1.12, 16, '#fff060', 1, r);
    },
    // 冥河擺渡人：一圈飄著的魂火，身後一輪慘白的月
    ferrylord(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#3e5a58', 0.34, 5);
      L.disc(x + R * 0.42, y - R * 0.5, R * 0.36, '#c8e8e0', 0.85).disc(x + R * 0.5, y - R * 0.56, R * 0.3, '#a0c8c0', 0.6);
      L.ring(x, y, R * 0.88, 1, '#40ffc0', 0.7, dash(20, 0.5));
      for (let i = 0; i < 8; i++) { const t = i * TAU / 8 + 0.3, [px, py] = pol(x, y, R * (0.96 + (i % 2) * 0.08), t); wisp(L, px, py + 1, 1.8, '#40ffc0', '#e0fff0'); }
      dots(L, x, y, R * 0.6, R * 1.1, 8, '#c8ffe8', 1, r);
    },
    // 玄霜木后：身後一朵大雪花，外面一圈冰晶
    frostfox(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#5aa0e0', 0.3, 5);
      snowflake(L, x, y, R * 1.08, 2.4, '#3a78c0', 0.9, -Math.PI / 2);
      snowflake(L, x, y, R * 1.06, 1, '#9ad8ff', 1, -Math.PI / 2);
      L.ring(x, y, R * 0.72, 1.4, '#9ad8ff', 0.95);
      for (let i = 0; i < 12; i++) { const [px, py] = pol(x, y, R * 0.94, i * TAU / 12 + TAU / 24); diamond(L, px, py, 1.4, 2.6, '#e0faff', 1); L.dot(px, py, '#3a78c0', 1); }
    },
    // 萬機天樞：三道斜斜的星軌，軌上有星，外面一圈刻度
    tianshu(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#2a8a9a', 0.26, 5);
      for (let i = 0; i < 24; i++) { const t = i * TAU / 24; L.line(...pol(x, y, R * 0.98, t), ...pol(x, y, R * (i % 3 ? 1.05 : 1.12), t), i % 3 ? 1 : 2, '#c8a048', 1); }
      L.ring(x, y, R * 0.98, 1.4, '#7a6028', 1);
      for (let k = 0; k < 3; k++) {
        const rot = -0.5 + k * TAU / 3; L.ell(x, y, R * 1.02, R * 0.34, rot, 1.2, '#f0d070', 0.95);
        const t = 0.9 + k * 1.7, u = Math.cos(t) * R * 1.02, v = Math.sin(t) * R * 0.34; L.disc(x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot), 2, '#60f0ff', 1);
      }
    },
    // 天劍遺鋒：八道又長又利的劍光，中間一圈刻著紅色符紋的環
    skyblade(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#7aa8ff', 0.28, 5);
      rays(L, x, y, R * 0.5, R * 1.16, 8, 2.4, '#a0c8ff', 0.9, -Math.PI / 2, 0, '#ffffff');
      rays(L, x, y, R * 0.6, R * 0.98, 8, 1.6, '#6a7aa8', 0.9, -Math.PI / 2 + TAU / 16, 0, '#c0c8e0');
      L.ring(x, y, R * 0.82, 2, '#4a4a60', 1).ring(x, y, R * 0.82, 1, '#e8faff', 1);
      for (let i = 0; i < 8; i++) { const [px, py] = pol(x, y, R * 0.82, -Math.PI / 2 + (i + 0.5) * TAU / 8); diamond(L, px, py, 1.2, 1.8, '#c8303a', 1); }
    },
    // 隕星天狗：被吃掉一角的黑日，金色的日冕，幾道流星劃過
    meteorhound(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#5a329e', 0.34, 5);
      for (let i = 0; i < 28; i++) { const t = i * TAU / 28, len = R * (0.92 + (i % 3 === 0 ? 0.2 : (i % 2) * 0.08)); L.line(...pol(x, y, R * 0.66, t), ...pol(x, y, len, t), i % 3 === 0 ? 2 : 1, '#ffd858', 0.9); }
      L.disc(x, y, R * 0.68, '#120828', 1).ring(x, y, R * 0.68, 2, '#ffd858', 1);
      for (let i = 0; i < 4; i++) { const sx = x + R * (0.3 + i * 0.22), sy = y - R * (1.02 - i * 0.12), L2 = R * 0.3; L.line(sx, sy, sx - L2, sy + L2 * 0.6, 1, '#ffd858', 0.85).disc(sx, sy, 1.3, '#fffaf0', 1); }
    },
    // 破陣鬼將：一圈槍尖，兩面破旗，火星和黑煙
    wargeneral(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#b82018', 0.32, 5);
      L.ring(x, y, R * 0.96, 1, '#241822', 0.8);
      for (let i = 0; i < 12; i++) {
        const t = -Math.PI / 2 + i * TAU / 12; L.line(...pol(x, y, R * 0.82, t), ...pol(x, y, R * 0.96, t), 1.4, '#3a2414', 1);
        L.tri(...pol(x, y, R * 0.96, t - 0.06), ...pol(x, y, R * 0.96, t + 0.06), ...pol(x, y, R * 1.14, t), '#7c8498', 1); L.line(...pol(x, y, R * 0.98, t), ...pol(x, y, R * 1.1, t), 1, '#c8d2e2', 1);
      }
      for (const s of [-1, 1]) { const bx = x + s * R * 0.98, by = y - R * 0.62; L.line(bx, by + R * 0.5, bx, by - R * 0.42, 1.4, '#3a2414', 1); L.tri(bx, by - R * 0.4, bx, by, bx - s * R * 0.32, by - R * 0.26, '#b82018', 1).tri(bx - s * R * 0.32, by - R * 0.26, bx, by, bx - s * R * 0.22, by - R * 0.05, '#ff6030', 0.9); }
      dots(L, x, y, R * 0.6, R * 1.1, 14, '#ffd878', 1, r);
    },
    // 九霄鸞鳥：身後一輪金日，一圈長長的翎羽往外放射
    luanbird(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.72, R * 1.15, '#ff9a50', 0.34, 5);
      for (let i = 0; i < 14; i++) {
        const t = -Math.PI / 2 + i * TAU / 14, len = R * (1.02 + (i % 2) * 0.12), da = 0.09;
        L.tri(...pol(x, y, R * 0.66, t - da), ...pol(x, y, R * 0.66, t + da), ...pol(x, y, len, t), '#e8603a', 0.95);
        L.line(...pol(x, y, R * 0.68, t), ...pol(x, y, len - 2, t), 1, '#ffe060', 1);
        L.disc(...pol(x, y, len - R * 0.08, t), 1.8, i % 2 ? '#30b8a8' : '#ffd040', 1).dot(...pol(x, y, len - R * 0.08, t), '#fffbe0', 1);
      }
      L.ring(x, y, R * 0.66, 3, '#ffd040', 1).ring(x, y, R * 0.66, 1, '#fffbe0', 1);
    },
    // 沉淵古鯨：深海的漩渦，三條旋臂往外捲，氣泡往上冒
    deepwhale(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#1a5a8c', 0.32, 5);
      for (let k = 0; k < 3; k++) {
        const pts = [], pts2 = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = k * TAU / 3 + t * TAU * 0.85, rr = R * (0.45 + 0.67 * t); pts.push(pol(x, y, rr, a)); pts2.push(pol(x, y, rr - 2, a + 0.05)); }
        L.path(pts2, 3, '#2d4664', 0.9).path(pts, 1.6, '#68eeff', 0.95);
      }
      for (let i = 0; i < 10; i++) { const [px, py] = pol(x, y, R * (0.75 + r() * 0.35), r() * TAU), s = 0.8 + r() * 1.4; L.ring(px, py, s, 1, '#68eeff', 1).dot(px - 0.5, py - 0.5, '#ecffff', 1); }
    },
    // 無相鏡主：一面完美的圓鏡光環，八片菱形鏡面，鏡光一道道放出去
    wuxiang(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#8a90a8', 0.3, 5);
      rays(L, x, y, R * 0.6, R * 1.12, 16, 1.2, '#b0c0e0', 0.6, -Math.PI / 2 + TAU / 32);
      L.ring(x, y, R * 0.94, 3, '#c8a050', 1).ring(x, y, R * 0.94, 1, '#fff4d0', 1).ring(x, y, R * 0.84, 1, '#dceeff', 1);
      for (let i = 0; i < 8; i++) { const [px, py] = pol(x, y, R * 0.94, -Math.PI / 2 + i * TAU / 8); diamond(L, px, py, 2.6, 3.6, '#5a5a78', 1); diamond(L, px, py, 1.6, 2.6, '#f0f0ff', 1); L.dot(px - 0.5, py - 1, '#ffffff', 1); }
    },
    // 雷閣舊主：金色的雷環，一道道閃電往外劈
    bellsoul(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#384698', 0.34, 5);
      for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * TAU / 10 + 0.1; bolt(L, ...pol(x, y, R * 0.86, t), ...pol(x, y, R * 1.14, t + 0.12), 4, 2.2, 2, '#70f0ff', 1, r, '#ffffff'); }
      L.ring(x, y, R * 0.86, 3, '#f0be40', 1).ring(x, y, R * 0.86, 1, '#fff098', 1);
      for (let i = 0; i < 10; i++) { const [px, py] = pol(x, y, R * 0.86, -Math.PI / 2 + (i + 0.5) * TAU / 10); L.disc(px, py, 2, '#c8281c', 1).dot(px - 0.5, py - 0.5, '#f4e6c0', 1); }
    },
    // 蝕歲龍：裂開的鐘面，羅馬刻度，指針，流沙
    shisuilong(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#e8a038', 0.3, 5);
      const cracked = (t) => { const d = ((t / TAU * 6) % 1 + 1) % 1; return d > 0.08; };
      L.ring(x, y, R * 0.96, 4, '#7a5220', 1, cracked).ring(x, y, R * 0.96, 1.4, '#f0cc6c', 1, cracked);
      for (let i = 0; i < 12; i++) { const t = -Math.PI / 2 + i * TAU / 12, w = i % 3 ? 1 : 2; L.line(...pol(x, y, R * 0.8, t), ...pol(x, y, R * 0.9, t), w, '#9a7034', 1); }
      L.line(x, y, ...pol(x, y, R * 1.12, -Math.PI / 2 - 0.5), 2, '#7a5220', 0.95).line(x, y, ...pol(x, y, R * 1.0, 0.35), 2, '#7a5220', 0.95);
      for (let i = 0; i < 14; i++) { const t = r() * TAU, rr = R * (0.98 + r() * 0.14), [px, py] = pol(x, y, rr, t); L.dot(px, py, '#eea82c', 1).dot(px, py + 1, '#f0cc6c', 0.7); }
    },
    // 司歲：金色的時輪，十二道刻度，一串沙沿著環流
    sisui(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#c8a868', 0.32, 5);
      L.ring(x, y, R * 1.0, 3, '#8a6a38', 1).ring(x, y, R * 1.0, 1, '#ffd860', 1).ring(x, y, R * 0.88, 1, '#c8a868', 1);
      for (let i = 0; i < 12; i++) { const t = -Math.PI / 2 + i * TAU / 12; L.line(...pol(x, y, R * 0.88, t), ...pol(x, y, R * (i % 3 ? 0.95 : 1.12), t), i % 3 ? 1 : 2, '#8a6a38', 1); }
      for (let i = 0; i < 24; i++) { const t = -Math.PI / 2 + 0.6 + i * 0.07; L.disc(...pol(x, y, R * 0.94, t), Math.max(0.6, 1.6 - i * 0.05), '#ffd860', 1); }
    },
    // 砂衛・昨日：泛黃的舊環，往回倒轉的箭頭，沙往下掉
    shazuo(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#a87a30', 0.28, 5);
      L.ring(x - 2, y, R * 0.94, 1, '#e0b860', 0.45).ring(x, y, R * 0.94, 2, '#a87a30', 1, dash(16, 0.7));
      for (let i = 0; i < 4; i++) { const t = -Math.PI / 2 + i * TAU / 4 + 0.4, [px, py] = pol(x, y, R * 0.94, t); L.tri(...pol(px, py, 3, t - Math.PI / 2 + 0.9), ...pol(px, py, 3, t - Math.PI / 2 - 0.9), ...pol(px, py, 3.4, t + Math.PI / 2 + Math.PI), '#c03020', 1); }
      for (let i = 0; i < 12; i++) { const px = x + (r() - 0.5) * R * 2.0, py = y + (r() - 0.5) * R * 2.0; if (Math.hypot(px - x, py - y) < R * 0.6) continue; L.line(px, py, px, py + 2, 1, '#f8dc80', 1); }
    },
    // 砂衛・此刻：銀藍色、乾乾淨淨的一圈，頂上只亮一格
    shaci(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#4a5a70', 0.28, 5);
      L.ring(x, y, R * 0.96, 2, '#4a5a70', 1).ring(x, y, R * 0.96, 1, '#d8f0ff', 1).ring(x, y, R * 0.84, 1, '#8aa0b8', 0.9);
      for (let i = 0; i < 60; i += 5) { const t = -Math.PI / 2 + i * TAU / 60; L.line(...pol(x, y, R * 0.98, t), ...pol(x, y, R * 1.06, t), 1, '#8aa0b8', 1); }
      L.line(...pol(x, y, R * 0.84, -Math.PI / 2), ...pol(x, y, R * 1.14, -Math.PI / 2), 3, '#e8c860', 1).spark(...pol(x, y, R * 1.08, -Math.PI / 2), 3, '#fff6c8', 1, '#ffffff');
    },
    // 砂衛・來日：淡金色的晨光，光芒往上半邊散開
    shalai(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#e8c878', 0.32, 5);
      for (let i = 0; i < 11; i++) { const t = Math.PI + 0.15 + i * (Math.PI - 0.3) / 10, len = R * (i % 2 ? 1.0 : 1.14); L.tri(...pol(x, y, R * 0.6, t - 0.06), ...pol(x, y, R * 0.6, t + 0.06), ...pol(x, y, len, t), '#e8b850', 0.9); }
      L.ring(x, y, R * 0.66, 2, '#b08840', 1).ring(x, y, R * 0.66, 1, '#fff0a8', 1);
      L.ring(x, y, R * 0.96, 1, '#b08840', 0.8, (t) => Math.sin(t) > -0.1);
      dots(L, x, y, R * 0.7, R * 1.1, 8, '#ffffff', 1, r, 2);
    },
    // ---- v246：八張隱藏祕境的首領 ----
    // 白眉老猿：一圈空的劍鞘，鞘口朝外
    whiteape(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#a8b868', 0.26, 5); L.ring(x, y, R * 0.8, 2, '#4c5c30', 1).ring(x, y, R * 0.8, 1, '#c8d488', 1);
      for (let i = 0; i < 12; i++) { const t = -Math.PI / 2 + i * TAU / 12, a = pol(x, y, R * 0.82, t), b = pol(x, y, R * (i % 2 ? 1.02 : 1.12), t); L.line(...a, ...b, 4, '#2c1c14', 1).line(...a, ...b, 2, i % 3 === 0 ? '#8c3438' : i % 3 === 1 ? '#3c6c68' : '#7c5430', 1).line(...pol(x, y, R * (i % 2 ? 0.99 : 1.09), t - 0.02), ...pol(x, y, R * (i % 2 ? 0.99 : 1.09), t + 0.03), 2, '#f0c858', 1); }
      dots(L, x, y, R * 0.66, R * 1.1, 10, '#d8f0a0', 1, r, 2);
    },
    // 萬言紙鳶：一圈被風捲著的狀子，蓋著紅印
    gloomkite(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#5c5890', 0.32, 5); for (const q of [0.78, 0.94]) L.wavy(x, y, R * q, R * 0.025, 7, q * 9, 1, '#a8a4e0', 0.9, (t) => Math.sin(t * 3 + q * 20) > -0.55);
      for (let i = 0; i < 11; i++) { const t = i * TAU / 11 + 0.2, [u, v] = pol(x, y, R * (i % 2 ? 0.98 : 0.86), t), a = t + 1.2 + (r() - 0.5) * 0.7, c = Math.cos(a), s = Math.sin(a), h = R * 0.075, w = R * 0.05, p = (m, n) => [u + c * m - s * n, v + s * m + c * n]; L.tri(...p(-h, -w), ...p(h, -w), ...p(h, w), '#e0e0f0', 1).tri(...p(-h, -w), ...p(h, w), ...p(-h, w), '#b8b8d4', 1); L.line(...p(-h * 0.6, 0), ...p(h * 0.1, 0), 1, '#565478', 1); L.dot(...p(h * 0.55, 0), '#d03848', 1); }
    },
    // 千面班主：戲台的圓光，八張小臉譜排在上面
    facemaster(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#a060c8', 0.3, 5); L.ring(x, y, R * 0.9, 3, '#3c2450', 1).ring(x, y, R * 0.9, 1, '#e8b858', 1); rays(L, x, y, R * 0.94, R * 1.12, 24, R * 0.03, '#c890e8', 0.8, 0, 0.5);
      const c = ['#e04848', '#f8f4ec', '#38a880', '#f0c038']; for (let i = 0; i < 8; i++) { const [u, v] = pol(x, y, R * 0.94, -Math.PI / 2 + TAU / 16 + i * TAU / 8), q = R * 0.085; L.disc(u, v, q + 1, '#241830', 1).disc(u, v, q, c[i % 4], 1); L.dot(u - q * 0.5, v - 0.5, '#181018', 1).dot(u + q * 0.4, v - 0.5, '#181018', 1).line(u - q * 0.4, v + q * 0.5, u + q * 0.4, v + q * 0.5, 1, i % 4 === 1 ? '#c83838' : '#181018', 1); }
    },
    // 望海老蜃：珍珠的光暈，遠遠的幾座樓影，泡泡
    oldclam(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.66, R * 1.12, '#c0a0e0', 0.34, 5); for (const [q, c] of [[0.78, '#f0c8e8'], [0.88, '#b8b0e8'], [0.98, '#a0d0f0']]) L.ring(x, y, R * q, 1.6, c, 0.85);
      for (const [d, n] of [[-0.56, 2], [-0.28, 3], [0, 4], [0.28, 3], [0.56, 2]]) { const u = Math.round(x + d * R), b = Math.round(y - Math.sqrt(1 - d * d) * R * 0.8); for (let j = 0; j < n; j++) { const k = b - j * 3, w = n - j; L.line(u - w * 0.6, k, u + w * 0.6, k, 2, '#f8ecff', 1).line(u - w - 0.6, k - 1.6, u + w + 0.6, k - 1.6, 1, '#7c68a8', 1); } L.dot(u, b - n * 3 - 0.6, '#ffe8a0', 1); }
      for (let i = 0; i < 9; i++) { const [u, v] = pol(x, y, R * (0.86 + r() * 0.22), 0.2 + r() * 2.7), q = 1.4 + r() * 1.8; L.ring(u, v, q, 1, '#d8ecff', 1); L.dot(u - q * 0.5, v - q * 0.5, '#ffffff', 1); }
    },
    // 稱骨掌櫃：一桿秤橫在背後，兩頭掛著盤，鬼火排成一圈
    bonekeeper(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#1c7c70', 0.34, 5); L.ring(x, y, R * 0.86, 2, '#14383c', 1).ring(x, y, R * 0.86, 1, '#58d8b0', 1); for (let i = 0; i < 40; i++) { const t = i * TAU / 40; L.line(...pol(x, y, R * 0.88, t), ...pol(x, y, R * (i % 5 ? 0.92 : 0.98), t), 1, '#e0b850', 1); }
      for (let i = 0; i < 8; i++) { const [u, v] = pol(x, y, R * 1.0, -Math.PI / 2 + i * TAU / 8); wisp(L, u, v, R * 0.05, '#48c8a8', '#e0fff4', 1); }
    },
    // 吞月金蟾：背後一輪缺了一半的月亮，外圈一圈銅錢
    moontoad(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#e8c860', 0.34, 5); L.disc(x, y - R * 0.06, R * 0.84, '#f8e8a0', 0.95).disc(x, y - R * 0.06, R * 0.8, '#fff8d8', 1).disc(x + R * 0.34, y - R * 0.16, R * 0.66, '#d8b860', 0.55); L.ring(x, y, R * 0.99, 1, '#a87820', 1);
      for (let i = 0; i < 12; i++) { const [u, v] = pol(x, y, R * 0.99, i * TAU / 12 + 0.13), q = R * 0.065; L.disc(u, v, q + 1, '#7c4c14', 1).disc(u, v, q, '#f8d058', 1).dot(u, v, '#5c3010', 1); }
    },
    // 眠山老熊：一圈年輪，邊上長著青苔和小葉子
    oldbear(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#8c9c48', 0.28, 5); for (const [q, c] of [[0.7, '#7c5838'], [0.8, '#9c7448'], [0.9, '#6c4828']]) L.wavy(x, y, R * q, R * 0.014, 9, q * 30, 1.6, c, 0.95);
      for (let i = 0; i < 26; i++) { const t = i * TAU / 26, q = R * (0.95 + r() * 0.07), [u, v] = pol(x, y, q, t); L.disc(u, v, R * 0.055, '#3c6c38', 1).disc(u - 0.6, v - 0.8, R * 0.032, '#78a850', 1); } for (let i = 0; i < 7; i++) { const t = -2.9 + i * 0.44, [u, v] = pol(x, y, R * 1.03, t); L.line(u, v, ...pol(x, y, R * 1.12, t + 0.05), 1, '#4c7c3c', 1); L.disc(...pol(x, y, R * 1.11, t + 0.05), 1.6, i % 3 ? '#a8c868' : '#e06850', 1); } dots(L, x, y, R * 0.66, R * 1.06, 8, '#ffe8a0', 1, r, 2);
    },
    // 年獸：一圈火舌，外面一串鞭炮
    nianbeast(L, { x, y, R, r }) {
      L.glow(x, y, R * 0.7, R * 1.12, '#e86828', 0.34, 5); flames(L, x, y, R * 0.8, R * 1.12, 18, '#d84828', '#ffc050', r, 0.95, 0.14); L.ring(x, y, R * 0.8, 2, '#8c1c28', 1).ring(x, y, R * 0.8, 1, '#ffd860', 1);
      for (let i = 0; i < 20; i++) { const t = i * TAU / 20; L.line(...pol(x, y, R * 0.69, t), ...pol(x, y, R * 0.77, t), 2.6, '#c83038', 1); L.dot(...pol(x, y, R * 0.69, t), '#ffe080', 1); }
    },
  };

  // ---------- 加到全身像上 ----------
  // 身體方正的，光環要再大一點才露得出來
  const BIG = { lavagolem: 1.03, colossus: 1.12, sisui: 1.04 };
  const memo = new Map();
  function withAura(id, src, frame) {
    const S = src.width, im = src.getContext('2d').getImageData(0, 0, S, S).data;
    let x0 = S, x1 = -1, y0 = S, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (im[(y * S + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return src;
    const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2, R = Math.max(x1 - x0 + 1, y1 - y0 + 1) / 2 * (BIG[id] || 1), H = R * 1.14;
    const L = Layer(S, cx - H, cy - H, cx + H, cy + H);
    AURA[id](L, { x: cx, y: cy, R, r: rng(seedOf(id) + (frame | 0) * 7919) });
    const c = PX.canvas(S, S), g = c.getContext('2d');
    g.putImageData(L.image(), 0, 0);
    g.drawImage(src, 0, 0);
    for (const k of Object.keys(src)) c[k] = src[k];   // pad43 等
    return c;
  }
  const sp0 = Layers.below('MonArt.sprite', 'v62aura', MonArt);
  Layers.add('MonArt.sprite', 'v62aura', function (id, size = 24, frame = 0) {
    if (!AURA[id] || MonArt._noAura62 || typeof MonFx43 === 'undefined' || !(PX.cache instanceof Map)) return sp0.apply(this, arguments);
    const key = id + ':' + size + ':' + frame;
    if (memo.has(key)) return memo.get(key);
    // 不畫通用光輪：這一次不用快取、也不存進快取，戰場那邊的圖不受影響
    const Cm = PX.cache, has0 = Cm.has, set0 = Cm.set, halo0 = MonFx43.drawBossHalo;
    let src;
    Cm.has = function (k) { return /^en43c:/.test(k) ? false : has0.call(this, k); };
    Cm.set = function (k, v) { return /^en43c:/.test(k) ? this : set0.call(this, k, v); };
    MonFx43.drawBossHalo = function () { };
    try { src = sp0.apply(this, arguments); } finally { delete Cm.has; delete Cm.set; if (Cm.has !== has0) Cm.has = has0; if (Cm.set !== set0) Cm.set = set0; MonFx43.drawBossHalo = halo0; }
    let out = src;
    try { if (src && src.getContext && src.pad43) out = withAura(id, src, frame); } catch (e) { out = src; }
    memo.set(key, out);
    return out;
  }, MonArt);
  MonArt.AURA62 = AURA;
  window.__aura62c = memo;
  // 圖鑑：還沒遇過的剪影、文字裡的小圖示不加光環
  if (typeof Bestiary !== 'undefined' && Bestiary.sprite) {
    const bs0 = Bestiary._bs62 || Bestiary.sprite;
    Bestiary._bs62 = bs0;
    Bestiary.sprite = function (id, scale, dark) {
      if (!dark && scale > 1) return bs0.apply(this, arguments);
      MonArt._noAura62 = 1;
      try { return bs0.apply(this, arguments); } finally { MonArt._noAura62 = 0; }
    };
  }
})();

;
// ===== [v62thunder.js] 雷閣舊主腳下電弧特效 =====
// ============================================================================
//  v62：雷閣舊主戰鬥時腳下漏出來的雷
//  ・四隻腳掌旁邊不停竄出短短的電弧，偶爾一道沿著腿往上爬
//  ・地上一圈圈往外散的電紋，還有往上跳的電火花
//  ・浮在半空時（v62adds 把牠往上移），腳掌和地面之間不時劈下一道雷
//  ・身後一層畫地上的電紋，身前一層畫電弧和火花
// ============================================================================
(function () {
  if (typeof BOSS57 === 'undefined') return;
  BOSS57.fx = BOSS57.fx || {};
  const prev = BOSS57.fx._bell62 !== undefined ? BOSS57.fx._bell62 : (BOSS57.fx.bellsoul || null);
  BOSS57.fx._bell62 = prev;
  // 腳掌的位置（設計座標，24 格）、膝蓋，近側的腳 near＝1
  const GROUND = 167;   // 地面的高度（畫面像素）
  const PAWS = [[5.0, 23.0, 7.4, 19.2, 1], [7.2, 22.8, 8.8, 19.2, 0], [19.0, 23.0, 20.6, 19.0, 1], [21.2, 22.8, 21.4, 19.0, 0]];
  const rng = (seed) => { let s = (seed >>> 0) || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
  const px2 = (g, x, y, s = 2) => g.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, s, s);
  // 一道電弧：折線，用 2px 的方塊一格一格排
  function arc(g, pts, col, core) {
    for (let j = 1; j < pts.length; j++) {
      const [xa, ya] = pts[j - 1], [xb, yb] = pts[j], n = Math.max(1, Math.ceil(Math.hypot(xb - xa, yb - ya) / 2));
      for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, y = ya + (yb - ya) * i / n; g.fillStyle = col; px2(g, x - 1, y - 1, 4); g.fillStyle = core; px2(g, x, y); }
    }
  }
  function jag(r, xa, ya, xb, yb, segs, jit) {
    const pts = [[xa, ya]], nx = -(yb - ya), ny = xb - xa, nl = Math.hypot(nx, ny) || 1;
    for (let i = 1; i < segs; i++) { const t = i / segs, j = (r() - 0.5) * 2 * jit; pts.push([xa + (xb - xa) * t + nx / nl * j, ya + (yb - ya) * t + ny / nl * j]); }
    pts.push([xb, yb]);
    return pts;
  }
  BOSS57.fx.bellsoul = function (g, x, y, w, t, layer) {
    if (prev) prev(g, x, y, w, t, layer);
    const k = w / 24, tick = Math.floor(t * 14);
    g.save();
    if (layer === 'back') {
      // 腳掌底下一團電光；地上的電紋從腳正下方一圈圈往外散，越散越淡
      PAWS.forEach(([u, v], i) => {
        const px = x + u * k, py = y + (v + 0.5) * k, cx = px, cy = Math.max(py, GROUND);
        for (const [rx, al] of [[1.9, 0.16], [1.2, 0.26]]) FX.disc(g, px, py, rx * k, rx * 0.3 * k, '#70f0ff', al + 0.06 * Math.sin(t * 9 + i));
        if (cy - py > 6) FX.disc(g, cx, cy, 1.6 * k, 0.4 * k, '#70f0ff', 0.18);
        for (let ring = 0; ring < 2; ring++) {
          const ph = (t * 1.5 + i * 0.27 + ring * 0.5) % 1, rx = (1.0 + ph * 3.4) * k, ry = rx * 0.24, n = Math.round(12 + ph * 22);
          g.globalAlpha = (1 - ph) * 0.95; g.fillStyle = ring ? '#ffffff' : '#70f0ff';
          for (let a = 0; a < n; a++) { const q = a / n * Math.PI * 2 + ph; if (a % 3 === 2) continue; px2(g, cx + Math.cos(q) * rx, cy + Math.sin(q) * ry); }
        }
      });
    } else {
      PAWS.forEach(([u, v, ku, kv, near], i) => {
        const r = rng(tick * 131 + i * 977 + 7), cx = x + u * k, cy = y + (v - 0.3) * k;
        // 腳掌旁邊竄出來的短電弧（一閃一閃）
        const n = near ? 3 : 2;
        for (let j = 0; j < n; j++) {
          if (r() < 0.15) continue;
          const q = Math.PI * (0.05 + r() * 0.9) + (r() < 0.5 ? Math.PI : 0) * 0.35, len = (1.6 + r() * 2.2) * k;
          const ex = cx + Math.cos(q) * len * (r() < 0.5 ? -1 : 1), ey = cy + Math.abs(Math.sin(q)) * len * 0.35 - r() * len * 0.5;
          g.globalAlpha = 0.95;
          arc(g, jag(r, cx, cy, ex, ey, 4, 0.55 * k), '#70f0ff', '#ffffff');
        }
        // 浮在空中：腳掌往地面劈下一道雷；站在地上：貼著地面竄到下一隻腳
        if (GROUND - cy > 8) { if (r() < (near ? 0.45 : 0.3)) { g.globalAlpha = 0.9; arc(g, jag(r, cx, cy + 0.3 * k, cx + (r() - 0.5) * 1.6 * k, GROUND, 5, 0.5 * k), '#70f0ff', '#ffffff'); } }
        else if (near && r() < 0.3) { const [u2, v2] = PAWS[(i + 1) % 4]; g.globalAlpha = 0.9; arc(g, jag(r, cx, cy + 0.4 * k, x + u2 * k, y + (v2 + 0.2) * k, 6, 0.4 * k), '#70f0ff', '#ffffff'); }
        // 偶爾一道沿著腿往上爬到膝蓋
        if (r() < (near ? 0.35 : 0.2)) { g.globalAlpha = 0.85; arc(g, jag(r, cx, cy - 0.4 * k, x + ku * k, y + kv * k, 4, 0.6 * k), '#5e70e8', '#c8f8ff'); }
        // 往上跳的電火花
        for (let s = 0; s < 4; s++) {
          const ph = (t * 1.8 + i * 0.31 + s * 0.25) % 1, sx = cx + (Math.sin(i * 3.1 + s * 2.3) * 1.8) * k, sy = cy - ph * 3.2 * k;
          g.globalAlpha = 1 - ph; g.fillStyle = s % 2 ? '#fff098' : '#c8f8ff'; px2(g, sx, sy);
        }
      });
    }
    g.restore();
  };
})();

;
// ===== [v62lift.js] 浮空頭目抬高與上下飄 =====
// ============================================================================
//  v62：幾隻頭目在戰場上往上移
//  ・雷閣舊主是雷獸，浮在半空中，上下輕輕飄，小兵比較不會擋到牠的身體
//  ・玄溟巨鰲整座往上浮一點，血條往下放一點（不然會頂到畫面最上面）
//  ・隕星天狗往上移一點，血條往下、往右移到背上，不擋住臉
//  ・燼心地龍往上移，身體從岩漿河裡冒出來，不是泡在岸邊的地上
//  ・up：往上移幾格（畫面像素），bar：血條的高度（不填就照頭頂），bob：上下飄的幅度
//    cx：血條（和受擊位置）的中心，bw：血條的寬
// ============================================================================
(function () {
  if (typeof BOSS57 === 'undefined' || !BOSS57.T || !BOSS57.get) return;
  const LIFT = {
    bellsoul: { up: 18, bar: 16, bob: 3 },
    guiao: { up: 14, bar: 30 },
    xiadragon: { up: 12, bar: 38 },   // 2026-12-22：前方改成整片石台，從石台後面的水裡冒出來
    deepwhale: { up: 11, bar: 20 },
    meteorhound: { up: 14, bar: 46, cx: 280, bw: 60 },
    emberwyrm: { up: 12, bar: 10 },   // v65：身體從背景的岩漿河裡冒出來（岩漿面落在岩漿河裡）；v248 血條往上移，不蓋到鹿角
  };
  for (const id in LIFT) {
    const T = BOSS57.T[id], o = LIFT[id];
    if (!T || T._up62) continue;
    T._up62 = o.up;
    T.foot = (T.foot != null ? T.foot : 166) - o.up;
    if (T.hit) T.hit = [o.cx != null ? o.cx : T.hit[0], T.hit[1] - o.up, T.hit[2]];
    if (o.bw) T.bar = o.bw;
    if (T.mouth) T.mouth = [T.mouth[0], T.mouth[1] - o.up];
    if (o.bar != null) T.top = o.bar + 8;   // 血條畫在 top 上面 8 格
    else if (T.top != null) T.top -= o.up;
  }
  BOSS57._c = {};
  // 浮在空中的：每一幀上下飄一點（血條不跟著動）
  const get0 = BOSS57._get62 || BOSS57.get;
  BOSS57._get62 = get0;
  BOSS57.get = function (id) {
    const L = get0.apply(this, arguments), o = LIFT[id];
    if (!L || !o || !o.bob) return L;
    const dy = Math.round(Math.sin(performance.now() / 1000 * 2.4) * o.bob);
    return Object.assign({}, L, { foot: L.foot + dy, cy: L.cy + dy, mouth: L.mouth ? [L.mouth[0], L.mouth[1] + dy] : L.mouth, floatDy62: dy });
  };
  BOSS57.LIFT62 = LIFT;
})();

;
// ===== [v62bar.js] 妖物血條平時淡、受擊亮起 =====
// ============================================================================
//  v62：怪物的血條平常淡一點，不搶畫面、不擋臉
//  ・平常：細一條、半透明，看得出還剩多少，臉和身體透得過去
//  ・剛被打到（或剛補血、剛出場）：亮起來、加上外框，掉的那一段先留一截淺色再慢慢縮掉
//    過一下子又淡回去
//  ・頭目、小兵、一般怪、擂台的對手都一樣
//  ・作法：畫戰鬥畫面的時候，認出「黑框→暗紅底→紅色血量」這三筆，換成這裡的畫法
//    （explore.js 本身沒動）
// ============================================================================
(function () {
  if (typeof Explore === 'undefined' || !Explore.draw || Explore.draw._bar62) return;
  const REST = 0.5;           // 平常的濃淡（1 = 原本那麼明顯）
  const HOLD = 1.3, FADE = 0.6;   // 亮著幾秒、幾秒淡回去
  const FILL = { '#e04040': 1, '#e06040': 1, '#e08050': 1 };
  // 沒有瀏覽器的環境（無頭測試）到這裡為止，不要丟錯誤讓同一支檔案後面的段落跟著停掉
  if (typeof CanvasRenderingContext2D === 'undefined') return;
  const rect0 = CanvasRenderingContext2D.prototype.fillRect;
  let seen = new Map(), owner = null;

  function bar(g, x, y, w, h, fw, col) {
    const now = performance.now() / 1000, key = Math.round(x) + ':' + Math.round(w) + ':' + h, r = w > 0 ? fw / w : 0;
    let s = seen.get(key);
    if (!s) seen.set(key, s = { r, chip: r, at: now, t: now });
    else if (Math.abs(r - s.r) > 0.0005) { if (r < s.r) s.chip = Math.max(s.chip, s.r); else s.chip = r; s.r = r; s.at = now; }
    const dt = now - s.at;
    if (dt > 0.35 && s.chip > s.r) s.chip = Math.max(s.r, s.chip - 0.9 * Math.min(0.1, now - s.t));
    s.t = now;
    const lit = dt < HOLD ? 1 : Math.max(0, 1 - (dt - HOLD) / FADE), a = REST + (1 - REST) * lit;
    const hh = h >= 3 ? 2 : h, a0 = g.globalAlpha;
    if (lit > 0) { g.globalAlpha = a0 * 0.85 * lit; g.fillStyle = '#1a1010'; rect0.call(g, x - 1, y - 1, w + 2, hh + 2); }
    g.globalAlpha = a0 * a * 0.55; g.fillStyle = '#2a1414'; rect0.call(g, x, y, w, hh);
    if (s.chip > r) { g.globalAlpha = a0 * a; g.fillStyle = '#f4dca8'; rect0.call(g, x + fw, y, Math.round((s.chip - r) * w), hh); }
    g.globalAlpha = a0 * a; g.fillStyle = col; rect0.call(g, x, y, fw, hh);
    g.globalAlpha = a0;
  }

  function hook(g) {
    let st = 0, pa = null, pb = null;   // 0：沒事；1：剛畫了黑框；2：黑框＋暗紅底
    // 戰鬥畫面每一格有上千次 fillRect 會經過這裡。讀 g.fillStyle 很慢（瀏覽器要把顏色轉成文字），所以先看大小像不像血條的外框，像的才讀
    g.fillRect = function (x, y, w, h) {
      if (!st) {
        if ((h === 5 || h === 4) && w >= 22 && g.fillStyle === '#1a1010') { pa = [x, y, w, h]; st = 1; return; }
        return rect0.call(g, x, y, w, h);
      }
      const fs = g.fillStyle;
      if (st === 1) {
        if (fs === '#4a1a1a' && x === pa[0] + 1 && y === pa[1] + 1 && h === pa[3] - 2) { pb = [x, y, w, h]; st = 2; return; }
        { const f = g.fillStyle; g.fillStyle = '#1a1010'; rect0.apply(g, pa); g.fillStyle = f; pa = null; st = 0; }
      } else if (st === 2) {
        if (FILL[fs] && x === pb[0] && y === pb[1] && h === pb[3]) { const b = pb; pa = pb = null; st = 0; bar(g, b[0], b[1], b[2], b[3], w, fs); return; }
        { const f = g.fillStyle; g.fillStyle = '#1a1010'; rect0.apply(g, pa); g.fillStyle = '#4a1a1a'; rect0.apply(g, pb); g.fillStyle = f; pa = pb = null; st = 0; }
      }
      if (fs === '#1a1010' && (h === 5 || h === 4) && w >= 22) { pa = [x, y, w, h]; st = 1; return; }
      return rect0.call(g, x, y, w, h);
    };
    return () => {
      if (st === 1) { const f = g.fillStyle; g.fillStyle = '#1a1010'; rect0.apply(g, pa); g.fillStyle = f; }
      else if (st === 2) { const f = g.fillStyle; g.fillStyle = '#1a1010'; rect0.apply(g, pa); g.fillStyle = '#4a1a1a'; rect0.apply(g, pb); g.fillStyle = f; }
      delete g.fillRect;
    };
  }

  const d0 = Layers.below('Explore.draw', 'v62bar', Explore);
  Layers.add('Explore.draw', 'v62bar', function (g) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !g || typeof g.fillRect !== 'function' || Object.prototype.hasOwnProperty.call(g, 'fillRect')) return d0.apply(this, arguments);
    if (owner !== b) { owner = b; seen = new Map(); }
    const done = hook(g);
    try { return d0.apply(this, arguments); } finally { done(); }
  }, Explore);
  Explore.draw._bar62 = true;
  Object.keys(d0).forEach(k => { if (!(k in Explore.draw)) Explore.draw[k] = d0[k]; });
  Explore.bar62 = { REST, HOLD, FADE, reset: () => { seen = new Map(); } };
})();

;
// ===== [v74fx.js] 第四招、被動、殺招的特效圖示 =====
// ============================================================
//  v74：新技能、新機制的動作、特效與圖示（2026-12-13）
//  ・v69 第四招裡還在借用別招特效的 9 招主動技，各自一套蓄勢→出手→命中→餘韻的特效、戰鬥動作與前搖音效
//      點睛、庖丁解牛、萬象照影、十面埋伏、旋袖、漫天花雨、拋網、放蜂、光陰似箭
//  ・被動技發動時（劍隨身轉、寄生藤、獸夾、木甲傀儡、歸航燈……），隊員頭上浮出那一招的圖示，再加一個小特效
//  ・殺招（v72）：蓄勢時頭目身上有各自的氣（玄尾妖狐的幻影、天狼星獸盯上的人頭上有準星……），
//    打出來時有「殺」字印與衝擊，被破解時有碎裂特效，畫戟戰魂站起來時有戰魂火柱
//  ・敵人中毒發作時冒綠泡
//  ・圖示：上面 9 招和 20 個被動技的技能方牌；8 個殺招的方牌（圖鑑、出發前的頭目提示、戰鬥中的蓄勢提示）
//  （載入順序：放在 v73deep 之後；只改畫面與聲音，不動數值與存檔）
// ============================================================

// ---------- 一、圖示的圖形（24 格座標，跟 ICON_T 其他圖形一樣） ----------
(function () {
  if (typeof ICON_T === 'undefined') return;
  const PI = Math.PI;
  const arc = (P, x, y, r, a0, a1, L, t, ns) => {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) * r / 1.5));
    let px = x + Math.cos(a0) * r, py = y + Math.sin(a0) * r;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
      P.l(px, py, nx, ny, L, t, ns); px = nx; py = ny;
    }
    return P;
  };
  Object.assign(ICON_T, {
    // —— 主動技 ——
    // 點睛：斜握的毛筆，筆尖點在一隻金色的眼睛上
    sk74_dot(P) {
      P.e(16.8, 7, 5.4, 3.2, 'b').e(16.8, 7, 2.2, 2.2, 'e').d(16.2, 6.2, 'w', 0.9, 0.9);
      P.l(3.6, 20.6, 11.4, 12.2, 'b', 2.2).l(11.4, 12.2, 14.2, 9.2, 'a', 2.8).d(14.4, 8.6, 'a', 1.2, 1.2);
      P.d(5.6, 12.4, 'e', 1.2, 1.2).d(19.6, 14, 'e', 1, 1).d(8, 4.4, 'e', 1, 1);
    },
    // 庖丁解牛：菜刀，背後是金線描出的牛角和筋骨
    sk74_oxknife(P) {
      arc(P, 12, 12.6, 8.4, -PI * 0.98, -PI * 0.62, 'e', 1.1, true); arc(P, 12, 12.6, 8.4, -PI * 0.38, -PI * 0.02, 'e', 1.1, true);
      P.l(3.4, 5.2, 5.6, 8.4, 'e', 1, true).l(20.6, 5.2, 18.4, 8.4, 'e', 1, true);
      P.r(6.4, 10.4, 10.6, 7.2, 'a').l(6.6, 17.4, 17, 17.4, 'w', 1, true).r(17, 12.2, 4.8, 2.6, 'b').d(8.4, 11.4, 'w', 1.6, 1);
      P.l(8.2, 14, 15.4, 14, 'e', 0.7, true).d(11.4, 13.4, 'e', 1.2, 1.2);
    },
    // 萬象照影：一面圓鏡，鏡光照向六個方向
    sk74_mirrors(P) {
      for (let i = 0; i < 6; i++) {
        const an = -PI / 2 + i * PI / 3, c = Math.cos(an), s = Math.sin(an);
        P.l(12 + c * 6.4, 12 + s * 6.4, 12 + c * 9.6, 12 + s * 9.6, 'e', 1, true);
        P.t(12 + c * 11.2, 12 + s * 11.2 - 1.4, 12 + c * 11.2 - 1.2, 12 + s * 11.2 + 0.8, 12 + c * 11.2 + 1.2, 12 + s * 11.2 + 0.8, 'w');
      }
      P.e(12, 12, 5.8, 5.8, 'b').e(12, 12, 4.3, 4.3, 'a').e(10.8, 10.8, 1.8, 2.2, 'w');
    },
    // 十面埋伏：琵琶，四面八方的長槍指著它
    sk74_ambush(P) {
      for (const [x1, y1, x2, y2] of [[1.6, 3.6, 7.4, 9.4], [22.4, 3.6, 16.6, 9.4], [1, 12.6, 6, 12.6], [23, 12.6, 18, 12.6], [12, 0.8, 12, 4.2]]) {
        P.l(x1, y1, x2, y2, 'a', 1.2); P.d(x2 - 0.6, y2 - 0.6, 'w', 1.3, 1.3);
      }
      P.e(12, 16.4, 5.2, 5.8, 'b').l(12, 6.2, 12, 12, 'b', 2).r(10.6, 4.8, 2.8, 2, 'A');
      P.l(10.6, 11.6, 10.6, 20.6, 'e', 0.6, true).l(13.4, 11.6, 13.4, 20.6, 'e', 0.6, true).e(12, 15.6, 1.2, 1.2, 'A');
    },
    // 旋袖：一條紅袖捲成漩渦，旁邊飄著花瓣
    sk74_sleeve(P) {
      arc(P, 12, 12, 8.2, -PI * 0.25, PI * 1.15, 'a', 2.6); arc(P, 12, 12.6, 4.4, PI * 0.95, PI * 2.4, 'a', 2.1);
      arc(P, 12, 12, 8.2, PI * 0.1, PI * 0.7, 'w', 0.9, true);
      P.d(19, 4.4, 'e', 1.6, 1.6).d(3.6, 18.4, 'e', 1.4, 1.4).d(18.6, 19.4, 'b', 1.3, 1.3).d(4.6, 4.6, 'b', 1.3, 1.3);
    },
    // 漫天花雨：四把飛刀一起往右上飛，帶著花瓣
    sk74_petals(P) {
      for (const [x, y] of [[3.6, 14.6], [8.6, 19.6], [9.4, 8.4], [14.6, 13.6]]) {
        P.l(x - 1.8, y + 1.8, x, y, 'b', 1.7).l(x, y, x + 5, y - 5, 'a', 1.7).l(x + 5, y - 5, x + 6.6, y - 6.6, 'w', 1, true);
      }
      P.d(19.4, 3.4, 'e', 1.6, 1.6).d(4.4, 4.6, 'e', 1.2, 1.2).d(20, 19, 'e', 1.3, 1.3).d(13.6, 2.4, 'e', 1, 1);
    },
    // 拋網：撒開的漁網，網邊墜著鉛塊
    sk74_net(P) {
      for (let i = 0; i < 5; i++) P.l(12, 21, 2.6 + i * 4.7, 3.6, 'a', 0.9, true);
      for (let j = 0; j < 3; j++) { const y = 7.2 + j * 4.6, hw = 8.4 - j * 2.6; P.l(12 - hw, y, 12 + hw, y, 'a', 0.9, true); }
      for (let i = 0; i < 5; i++) P.e(2.6 + i * 4.7, 3.2, 1.1, 1.1, 'b');
      P.l(12, 21, 12, 23.2, 'b', 1.4).d(18.6, 17.4, 'e', 1.2, 1.6).d(5, 18.6, 'e', 1, 1.4);
    },
    // 放蜂：草編的蜂箱，幾隻蜜蜂飛出來
    sk74_bees(P) {
      P.e(9.6, 14.6, 7.2, 6.6, 'b').r(2.4, 14.6, 14.4, 6, 'b');
      P.l(3.4, 12.4, 15.8, 12.4, 'A', 0.9, true).l(2.8, 16.6, 16.4, 16.6, 'A', 0.9, true);
      P.e(9.6, 19, 1.9, 1.7, 'a').r(1.6, 20.8, 16, 1.6, 'A');
      for (const [x, y] of [[18.4, 6.4], [21, 11.4], [15, 2.8]]) { P.e(x, y, 1.7, 1.2, 'e').d(x - 0.3, y - 0.8, 'a', 0.7, 1.6).d(x - 1, y - 1.9, 'w', 1.1, 0.8); }
    },
    // 光陰似箭：金色的箭，箭尾掛著一個沙漏
    sk74_timearrow(P) {
      P.l(3.4, 13.4, 15.2, 4.2, 'a', 1.6).t(18.4, 1.8, 13.4, 3.8, 16.4, 7.2, 'w');
      P.l(2.4, 11.4, 4.6, 14.6, 'b', 1.1).l(4.4, 10.2, 6.6, 13.2, 'b', 1.1);
      P.t(13.6, 13.8, 19.4, 13.8, 16.5, 17, 'e').t(13.6, 20.2, 19.4, 20.2, 16.5, 17, 'e');
      P.l(13, 13.6, 20, 13.6, 'b', 1.1).l(13, 20.4, 20, 20.4, 'b', 1.1).d(16.2, 18.4, 'w', 0.9, 1.6);
    },
    // —— 被動技 ——
    // 趁熱打鐵：鐵砧上濺出的火星，上方一把鐵錘
    sk74_anvil(P) {
      P.r(3.6, 13.2, 15.4, 3.4, 'a').t(19, 13.2, 22.4, 13.2, 19, 16.6, 'a').r(8, 16.6, 7, 3, 'a').r(5.6, 19.6, 11.8, 2, 'A');
      P.l(17.6, 2.4, 11, 9, 'b', 1.6).r(13.4, 1.6, 6.6, 3.4, 'A');
      P.d(5, 10, 'e', 1.3, 1.3).d(17.6, 9.4, 'e', 1.3, 1.3).d(8.6, 7.6, 'e', 1, 1).d(20.6, 11, 'e', 1, 1);
    },
    // 步罡踏斗：北斗七星連成一線
    sk74_dipper(P) {
      const S = [[3, 5.4], [7, 7], [10.8, 9.2], [14.2, 12.6], [14, 17.8], [19.8, 18.8], [20.6, 13.2]];
      for (let i = 0; i < S.length - 1; i++) P.l(S[i][0], S[i][1], S[i + 1][0], S[i + 1][1], 'a', 0.9, true);
      P.l(S[6][0], S[6][1], S[3][0], S[3][1], 'a', 0.9, true);
      for (const [x, y] of S) { P.e(x, y, 1.6, 1.6, 'e'); P.d(x - 0.5, y - 0.5, 'w', 0.8, 0.8); }
    },
    // 烤全羊：火上架著烤叉，叉上一大塊肉
    sk74_spit(P) {
      P.l(3.4, 9, 3.4, 20.6, 'A', 1.2).l(20.6, 9, 20.6, 20.6, 'A', 1.2).l(1.6, 9, 22.4, 9, 'A', 1.2);
      P.e(12, 9.6, 6.6, 4.2, 'b').e(10.6, 8.4, 3.4, 1.6, 'w');
      P.t(7.6, 21.4, 12, 13.6, 16.4, 21.4, 'a').t(9.8, 21.4, 12, 16.6, 14.2, 21.4, 'e');
    },
    // 獸夾：張開的鐵夾，兩排鐵齒
    sk74_trap(P) {
      arc(P, 12, 12.4, 8.2, PI * 0.06, PI * 0.94, 'a', 2.1); arc(P, 12, 12.4, 8.2, -PI * 0.94, -PI * 0.06, 'a', 2.1);
      for (let i = 0; i < 5; i++) { const x = 6.4 + i * 2.8; P.t(x - 1, 11.6, x + 1, 11.6, x, 9, 'w'); P.t(x - 1, 13.2, x + 1, 13.2, x, 15.8, 'w'); }
      P.e(12, 12.4, 1.4, 1.4, 'e').l(12, 20.6, 12, 23.4, 'b', 1.3).l(9.6, 23, 14.4, 23, 'b', 1);
    },
    // —— 殺招 ——
    // 熔核爆裂：裂開的熔核，四周炸出尖刺
    k74_core(P) {
      for (let i = 0; i < 8; i++) { const an = i * PI / 4 + PI / 8; P.l(12 + Math.cos(an) * 7.6, 12 + Math.sin(an) * 7.6, 12 + Math.cos(an) * 11.2, 12 + Math.sin(an) * 11.2, 'b', 1.5); }
      P.e(12, 12, 7, 7, 'a').l(8.6, 6, 12, 11, 'e', 1.1, true).l(12, 11, 9.6, 17.4, 'e', 1.1, true).l(12, 11, 17.4, 13.4, 'e', 1.1, true).e(12, 11.4, 2.2, 2.2, 'w');
    },
    // 萬屍朝王：地裡伸出三隻屍手，上面一頂王冠
    k74_kingcall(P) {
      P.t(6.6, 9, 8.6, 3.6, 10.6, 9, 'e').t(10, 9, 12, 2.6, 14, 9, 'e').t(13.4, 9, 15.4, 3.6, 17.4, 9, 'e').r(6.6, 9, 10.8, 2.2, 'e');
      for (const x of [3.6, 10, 16.4]) { P.l(x + 2, 21, x + 2, 15.2, 'a', 1.7).l(x + 2, 15.2, x + 0.4, 12.6, 'a', 0.9).l(x + 2, 15.2, x + 2, 12, 'a', 0.9).l(x + 2, 15.2, x + 3.6, 12.6, 'a', 0.9); }
      P.r(1.6, 20.4, 20.8, 2.2, 'b');
    },
    // 九尾千幻：狐臉後面散開一把尾巴
    k74_ninetails(P) {
      // 七條彎彎的尾巴往上散開，尾尖是白的
      for (let i = 0; i < 7; i++) {
        let an = -PI * 0.96 + i * PI * 0.15, x = 12, y = 16.4;
        const bend = i < 3 ? -0.22 : i > 3 ? 0.22 : 0;
        for (let k = 0; k < 4; k++) {
          const nx = x + Math.cos(an) * 2.6, ny = y + Math.sin(an) * 2.6;
          P.l(x, y, nx, ny, k === 3 ? 'w' : 'a', 2.4 - k * 0.35); x = nx; y = ny; an += bend;
        }
      }
      // 狐狸頭
      P.t(7.4, 16.8, 8.4, 10.6, 11, 15, 'b').t(16.6, 16.8, 15.6, 10.6, 13, 15, 'b').t(8.6, 15.6, 8.9, 12.4, 10.2, 14.6, 'A');
      P.t(15.4, 15.6, 15.1, 12.4, 13.8, 14.6, 'A');
      P.e(12, 17.8, 4.8, 3.6, 'b').t(9.4, 19, 14.6, 19, 12, 22.6, 'b').d(11.4, 21.4, 'A', 1.2, 1);
      P.d(9.6, 17.2, 'e', 1.4, 0.9).d(13, 17.2, 'e', 1.4, 0.9);
    },
    // 機關過載：齒輪冒出蒸汽，閃著電光
    k74_overload(P) {
      for (let i = 0; i < 8; i++) { const an = i * PI / 4; P.r(12 + Math.cos(an) * 7 - 1.4, 13.4 + Math.sin(an) * 7 - 1.4, 2.8, 2.8, 'a'); }
      P.e(12, 13.4, 6, 6, 'a').e(12, 13.4, 2.4, 2.4, 'b');
      P.e(4.6, 5, 2.2, 1.8, 'w').e(7.8, 3.4, 1.8, 1.6, 'w').e(19.4, 4.4, 2, 1.7, 'w');
      P.l(17.4, 7.6, 15.4, 10.6, 'e', 1, true).l(15.4, 10.6, 18.4, 10.6, 'e', 1, true).l(18.4, 10.6, 16.2, 13.8, 'e', 1, true);
    },
    // 劍冢埋鋒：插在墳土上的劍，劍意往外散
    k74_buried(P) {
      P.e(12, 21, 9.4, 3, 'b');
      P.l(12, 3.4, 12, 18.4, 'a', 2.1).l(8.4, 7.2, 15.6, 7.2, 'A', 1.6).l(12, 3.4, 12, 1.2, 'A', 1.6).l(12, 8.6, 12, 17.4, 'w', 0.7, true);
      for (const [x1, y1, x2, y2] of [[3.6, 9, 7, 11.4], [20.4, 9, 17, 11.4], [2.6, 15, 6, 15.6], [21.4, 15, 18, 15.6]]) P.l(x1, y1, x2, y2, 'e', 1, true);
    },
    // 天狼噬月：被咬掉一口的月亮，缺口一排狼牙
    k74_moonbite(P) {
      P.e(11.4, 12, 8.2, 8.2, 'a').e(7, 9.6, 1.4, 1.4, 'A').e(12, 15.6, 1.8, 1.8, 'A');
      P.e(19.6, 12, 5.8, 7, '.');
      P.t(13.6, 5.6, 15.8, 6.2, 14.4, 9, 'w').t(13, 10.2, 15, 10.8, 13.6, 13.6, 'w').t(13.6, 15.2, 15.6, 16, 14.2, 18.4, 'w');
      P.d(2.6, 3.4, 'e', 1.2, 1.2).d(21, 21, 'e', 1.2, 1.2).d(20, 3, 'e', 1, 1);
    },
    // 戰魂不滅：火裡立著一把畫戟
    k74_undying(P) {
      P.t(4.6, 22, 8, 11.6, 11.2, 22, 'e').t(12.8, 22, 16, 10.6, 19.4, 22, 'e').t(8, 22, 12, 13.6, 16, 22, 'b');
      P.l(12, 2.4, 12, 21.4, 'A', 1.5); arc(P, 12, 6.4, 4, -PI * 0.5, PI * 0.5, 'a', 1.7);
      P.l(12, 2.4, 12, 0.8, 'w', 1.2).l(8.6, 8.4, 12, 8.4, 'a', 1.2);
    },
    // 大潮吞天：捲起來的大浪
    k74_tide(P) {
      // 底下兩道浪，左邊一道大浪捲起來蓋過太陽
      P.e(19, 6, 3, 3, 'e');
      const wave = (y, L, w) => { for (let x = 0; x < 24; x += 1.5) P.l(x, y + Math.sin(x * 0.55) * 1.3, x + 1.5, y + Math.sin((x + 1.5) * 0.55) * 1.3, L, w); };
      wave(21.4, 'A', 2.2); wave(17.6, 'a', 2.2);
      P.l(2, 16.6, 5.6, 8.4, 'a', 3.2);
      arc(P, 10.4, 9.2, 5, PI * 1.02, PI * 2.1, 'a', 3.2);
      arc(P, 11.4, 10.4, 2.2, PI * 2.1, PI * 2.9, 'a', 2.2);
      arc(P, 10.4, 9.2, 5, PI * 1.12, PI * 1.8, 'w', 1, true);
      P.d(15.6, 11.8, 'w', 1.2, 1.2).d(17.4, 13.6, 'w', 1, 1).d(14.2, 13.8, 'w', 1, 1);
    },
  });
})();

// ---------- 二、技能方牌、殺招方牌 ----------
(function () {
  if (typeof SKI47 !== 'undefined' && SKI47.GLYPH) Object.assign(SKI47.GLYPH, {
    // 第四招（主動）
    點睛: ['sk74_dot', 0, ['#3a2c3a', '#e0c08a', '#ffd84a']],
    庖丁解牛: ['sk74_oxknife', 0, ['#c8d2dc', '#9a6438', '#f0c040']],
    萬象照影: ['sk74_mirrors', 0, ['#a8d8f0', '#c89040', '#ffffff']],
    十面埋伏: ['sk74_ambush', 0, ['#b8bcc8', '#a8683c', '#f4e0a0']],
    情焰舞: ['sk74_sleeve', 0, ['#d83848', '#ff8040', '#ffe070']],   // v166：原本的旋袖，紅袖改帶火色
    漫天花雨: ['sk74_petals', 0, ['#d0d8e0', '#a86040', '#f890b0']],
    拋網: ['sk74_net', 0, ['#d8c8a0', '#6a7a88', '#5ab0f0']],
    放蜂: ['sk74_bees', 0, ['#2a2018', '#d8a040', '#ffd030']],
    光陰似箭: ['sk74_timearrow', 0, ['#e8c060', '#8a6a30', '#fff0a0']],
    // 第四招（被動）
    劍隨身轉: ['swords', 0, ['#68c8b8', '#2e7a78', '#e8fff8']],
    寄生藤: ['m_vine', 0, ['#4ea444', '#d84868', '#e8f890']],
    老當益壯: ['arm', 0, ['#c89254', '#7a5230', '#ffe060']],
    狐火附骨: ['fire', 0, ['#44d4b4', '#58c040', '#ffffff']],
    趁熱打鐵: ['sk74_anvil', 0, ['#6a7480', '#a8683c', '#ff9030']],
    姜家鍛法: ['sk74_anvil', 0, ['#7a6a58', '#c8903a', '#ffd070']],   // v130：少掌櫃從姜鐵兒學的冶煉手法（原本的開山破甲錘）
    步罡踏斗: ['sk74_dipper', 0, ['#5a4a98', '#a898e0', '#f4d848']],
    追緝: ['chain', 0, ['#9aa6b4', '#4e5868', '#d84040']],
    開場白: ['scroll', 0, ['#f4e8c8', '#94482c', '#e04848']],
    烤全羊: ['sk74_spit', 0, ['#e05a28', '#b0683a', '#ffd060']],
    踏雪無痕: ['boots', 0, ['#e8eef6', '#9ab8d8', '#ffffff']],
    木甲傀儡: ['dolls', 0, ['#c89650', '#7a5424', '#fff0b0']],
    星眸: ['m_eye', 0, ['#5e76d8', '#f4dc78', '#ffffff']],
    獸夾: ['sk74_trap', 0, ['#7a7470', '#a87040', '#d84040']],
    牛脾氣: ['anger', 0, ['#d85838', '#f0b848', '#ffffff']],
    陳年老茶: ['jar', 0, ['#7a4a2c', '#c89a5a', '#78c058']],
    歸航燈: ['lantern', 0, ['#4890d8', '#f8c848', '#fff8c0']],
    及時糖水: ['cup', 0, ['#f4d878', '#e8a040', '#ffffff']],
    壓艙酒: ['bottle', 0, ['#8a5a30', '#c83830', '#f8e080']],
    守更: ['shield', 0, ['#5a6a98', '#c8a050', '#fff0b0']],
    以血養刀: ['knife', 0, ['#d83838', '#5a1818', '#ff9090']],
  });
  if (typeof MSKI49 !== 'undefined' && MSKI49.GLYPH) Object.assign(MSKI49.GLYPH, {
    熔核爆裂: ['k74_core', 0, 'ember'],
    萬屍朝王: ['k74_kingcall', 0, ['#9ad08a', '#5a4a38', '#f4cc48']],
    九尾千幻: ['k74_ninetails', 0, 'shade'],
    機關過載: ['k74_overload', 0, 'brass'],
    劍冢埋鋒: ['k74_buried', 0, 'steel'],
    天狼噬月: ['k74_moonbite', 0, 'moon'],
    戰魂不滅: ['k74_undying', 0, ['#e0e4ec', '#c83830', '#ff8030']],
    大潮吞天: ['k74_tide', 0, 'water'],
  });
})();

// 殺招方牌：墨底、朱紅外框、四角金釘，四邊中間再多一顆
const KI74 = {
  canvas(id) {
    const t = typeof KILL72 !== 'undefined' ? KILL72.T[id] : null;
    if (!t || typeof MSKI49 === 'undefined' || typeof PX === 'undefined') return null;
    const s = { name: t.name, aoe: !!t.aoe };
    const ck = 'ki74:' + id;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const S = 22, c = PX.canvas(S, S), g = c.getContext('2d');
    const INK = '#140e12', RED = '#e0402c', BG = '#36161a', GOLD = '#f2d470', DG = '#a8842c';
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.min(x, y, S - 1 - x, S - 1 - y);
      if ((x === 0 || x === S - 1) && (y === 0 || y === S - 1)) continue;
      px(x, y, d === 0 ? INK : d === 1 ? RED : d === 2 ? PX.shade(RED, -0.4) : BG);
    }
    for (let x = 3; x < S - 3; x++) { px(x, 3, PX.shade(BG, 0.2)); px(x, S - 4, PX.shade(BG, -0.3)); }
    g.drawImage(MSKI49.glyph(s, id), 3, 3);
    for (const [x, y] of [[2, 2], [S - 3, 2], [2, S - 3], [S - 3, S - 3], [10, 1], [11, 1], [10, S - 2], [11, S - 2], [1, 10], [1, 11], [S - 2, 10], [S - 2, 11]]) px(x, y, GOLD);
    for (const [x, y] of [[1, 2], [2, 1], [S - 2, 2], [S - 3, 1], [1, S - 3], [2, S - 2], [S - 2, S - 3], [S - 3, S - 2]]) px(x, y, DG);
    PX.cache.set(ck, c);
    return c;
  },
  url(id, scale = 2) {
    const k = 'ki74u:' + id + '@' + scale;
    if (PX.urlCache.has(k)) return PX.urlCache.get(k);
    const src = KI74.canvas(id); if (!src) return '';
    const c = PX.canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    const u = c.toDataURL(); PX.urlCache.set(k, u); return u;
  },
  img(id, size = 22, cls = '') {
    if (typeof document === 'undefined' || typeof KILL72 === 'undefined' || !KILL72.T[id]) return '';
    try { const u = KI74.url(id, size > 30 ? 3 : 2); return u ? `<img class="pxicon ki74 ${cls}" src="${u}" width="${size}" height="${size}" alt="" title="殺招「${KILL72.T[id].name}」">` : ''; } catch (e) { return ''; }
  },
};

// 殺招方牌放進：圖鑑的殺招一行、出發前的頭目提示（看過才有）、戰鬥中的蓄勢提示
(function () {
  if (typeof KILL72 === 'undefined') return;
  if (typeof MSK42 !== 'undefined' && MSK42.row) {
    const rw0 = Layers.below('MSK42.row', 'v74fx', MSK42);
    Layers.add('MSK42.row', 'v74fx', function (id) {
      const h = rw0.apply(this, arguments) || '';
      return h.indexOf('<div class="bx-row k72"><b>殺招</b>') >= 0 ? h.replace('<div class="bx-row k72"><b>殺招</b>', `<div class="bx-row k72"><b>殺招</b>${KI74.img(id, 22, 'ki74-row')}`) : h;
    }, MSK42);
  }
  const E = typeof Explore !== 'undefined' ? Explore : null;
  if (E && E.bossTipHTML) {
    const bt0 = Layers.below('Explore.bossTipHTML', 'v74fx', E);
    Layers.add('Explore.bossTipHTML', 'v74fx', function (id) {
      const h = bt0.apply(this, arguments) || '';
      const rc = typeof G !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
      return rc && rc.k72 ? h.replace('<b>⚠ 殺招</b>', `<b>${KI74.img(id, 22, 'ki74-tip')}殺招</b>`) : h;
    }, E);
  }
  if (E && E.mechStatus) {
    const ms0 = Layers.below('Explore.mechStatus', 'v74fx', E);
    Layers.add('Explore.mechStatus', 'v74fx', function (b) {
      const h = ms0.apply(this, arguments) || '';
      return b && b.k72 && b.k72.cur ? h.replace('<div class="warn k72">⚠ ', `<div class="warn k72">${KI74.img(b.id, 22, 'ki74-warn')}`) : h;
    }, E);
  }
})();

// ---------- 三、特效 ----------
(function () {
  if (typeof Explore === 'undefined' || typeof VFX === 'undefined' || typeof FX === 'undefined') return;
  const E = Explore;
  const seg = FX.seg, lerp = FX.lerp, RING = FX.ring, GLOW = FX.glow, LINE = FX.line, STAR = FX.star;
  const PI = Math.PI;
  const CL = (v) => Math.max(0, Math.min(1, v));
  const OUT = (q) => 1 - (1 - q) * (1 - q), IN = (q) => q * q;
  const GY = 166;
  const RND = (e, i) => { const v = Math.sin((e.seed || 1) * 0.37 + i * 12.9898) * 43758.5453; return v - Math.floor(v); };
  const TG = (e) => (e.to && e.to[0]) || { x: 240, y: 142, h: 48 };
  const LIST = (e) => (e.to && e.to.length ? e.to : [TG(e)]);
  const XS = (e) => (e.party && e.party.length ? e.party : [e.from]).map(m => m.x);
  const PMID = (e) => { const xs = XS(e); return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: e.from.y }; };
  const P = (g, x, y, w, h, c, a = 1) => { g.globalAlpha = CL(a); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const ELL = (g, x, y, rx, ry, c, a = 1) => { g.globalAlpha = CL(a); g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, PI * 2); g.fill(); };
  const LIT = (g, fn) => { g.save(); try { g.globalCompositeOperation = 'lighter'; fn(); } finally { g.restore(); } };   // 出錯也要 restore，不然畫布會一直偏移
  const AT = (e, p, at, k, fn) => { if (p >= at) FX.once(e, k, fn); };
  const quiet = () => typeof Sfx === 'undefined' || !!(E.run && E.run.fast);
  const SAT = (e, p, at, name, k) => { if (p >= at) FX.once(e, '♪' + (k || name + '@' + at), () => { if (!quiet() && Sfx.play) try { Sfx.play(name); } catch (err) { Dbg.err(err); } }); };
  const BURST = (x, y, n, cols, sp, life, gr, sz) => E.burst(x, y, n, cols, sp, life, gr, sz);
  const SHAKE = (v) => { E.shake = Math.max(E.shake || 0, v); };
  const SPK = (x, y, vx, vy, gr, life, c, s = 1) => { if (!E.headless) E.sparks.push({ x, y, vx, vy, g: gr, t: 0, life, c, s }); };
  const DARK = (g, a) => { if (a > 0.003) { g.globalAlpha = CL(a); g.fillStyle = '#04040e'; g.fillRect(0, 0, 320, 180); } };
  const HEAL = (g, e, p, cols, cross) => FX.heal(g, e, CL(p), cols, cross);
  const NOTE = ['..y..', '..yy.', '..y.y', '..y..', 'yyy..', 'yy...'];
  const SPR = (g, rows, pal, x, y, s = 1, a = 1) => {
    const h = rows.length, w = rows[0].length, ox = Math.round(x - w * s / 2), oy = Math.round(y - h * s / 2);
    g.globalAlpha = CL(a);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = rows[j][i]; if (c === '.') continue; g.fillStyle = pal[c]; g.fillRect(ox + i * s, oy + j * s, s, s); }
  };
  const live = () => !E.headless && typeof document !== 'undefined' && E.run && !E.run.fast;

  const WIND74 = {};
  const def = (k, life, imp, wind, fn) => {
    VFX[k] = (g, e, p) => { try { return fn(g, e, p, imp) || {}; } catch (err) { return {}; } };
    if (typeof VFX_LIFE !== 'undefined') VFX_LIFE[k] = life;
    if (E.fxImp) E.fxImp[k] = imp;
    if (wind) WIND74[k] = wind;
  };

  // ============================================================
  //  1. 九招主動技
  // ============================================================
  // 點睛：毛筆在空中畫一圈墨 → 一點金墨飛到每個人的兵器上 → 兵器上亮起一道金光
  def('dianjing74', 1.6, 0.55, 'wu_ink', (g, e, p, imp) => {
    const c = e.from, bx = c.x + 10, by = c.y - 30, a = 1 - seg(p, 0.86, 1);
    SAT(e, p, 0.02, 'x_brush');
    // 毛筆和墨圈
    if (p < 0.6) {
      const u = seg(p, 0, 0.32), an = -PI / 2 + u * PI * 2;
      for (let k = 0; k < Math.round(u * 26); k++) { const q = -PI / 2 + (k / 26) * PI * 2; P(g, bx + Math.cos(q) * 11, by + Math.sin(q) * 7, 2, 2, '#2a1c30', 0.85 * (1 - seg(p, 0.45, 0.6))); }
      const hx = bx + Math.cos(an) * 11, hy = by + Math.sin(an) * 7;
      LINE(g, hx, hy, hx + 7, hy - 9, 2, '#c89a5a', 1 - seg(p, 0.5, 0.6)); P(g, hx - 1, hy - 1, 3, 3, '#1a1018', 1 - seg(p, 0.5, 0.6));
      if (p > 0.3) LIT(g, () => GLOW(g, bx, by, 10 + 6 * Math.sin(e.t * 12), '#ffd84a', 0.5 * (1 - seg(p, 0.5, 0.6))));
    }
    // 金墨飛到每個人的兵器上
    (e.party || []).forEach((m, i) => {
      const t0 = 0.3 + i * 0.05, q = seg(p, t0, t0 + 0.2);
      const wx = m.x + 7, wy = m.y - 12;
      if (q > 0 && q < 1) { const x = lerp(bx, wx, OUT(q)), y = lerp(by, wy, q) - Math.sin(q * PI) * 14; LIT(g, () => GLOW(g, x, y, 5, '#ffd84a', 0.8)); P(g, x - 1, y - 1, 3, 3, '#fff4b0', 1); }
      if (q >= 1) {
        const r = seg(p, t0 + 0.2, 1);
        LIT(g, () => { LINE(g, wx - 5, wy + 6, wx + 4, wy - 5, 2, '#ffd84a', 0.9 * (1 - r)); GLOW(g, wx, wy, 7 * (1 - r) + 2, '#ffe890', 0.6 * (1 - r)); });
        STAR(g, wx + 3, wy - 4, 3 + 2 * (1 - r), '#ffffff', a * (1 - r));
        AT(e, p, t0 + 0.2, 'pt' + i, () => BURST(wx, wy, 6, ['#ffd84a', '#fff4b0', '#ffffff'], 30, 0.4));
      }
    });
    SAT(e, p, imp, 'x_seal');
    return {};
  });

  // 庖丁解牛：金線描出筋骨 → 三刀順著筋骨切下 → 金光一閃
  def('paoding74', 1.5, 0.62, 'wu_blade', (g, e, p, imp) => {
    const t = TG(e), h = t.h || 48, a = 1 - seg(p, 0.86, 1);
    const L = [[t.x - h * 0.34, t.y - h * 0.1, t.x + h * 0.34, t.y - h * 0.02], [t.x - h * 0.18, t.y - h * 0.34, t.x - h * 0.06, t.y + h * 0.34], [t.x + h * 0.2, t.y - h * 0.3, t.x + h * 0.08, t.y + h * 0.32]];
    // 筋骨線
    const sh = seg(p, 0.04, 0.3) * (1 - seg(p, imp, imp + 0.12));
    if (sh > 0) {
      for (const [x1, y1, x2, y2] of L) { for (let k = 0; k < 8; k += 2) { const u0 = k / 8, u1 = (k + 1) / 8; LINE(g, lerp(x1, x2, u0), lerp(y1, y2, u0), lerp(x1, x2, u1), lerp(y1, y2, u1), 1, '#f0c040', 0.85 * sh); } }
      for (const [x1, y1] of L) LIT(g, () => GLOW(g, x1, y1, 3, '#ffe070', 0.7 * sh));
    }
    // 三刀
    L.forEach(([x1, y1, x2, y2], i) => {
      const t0 = 0.34 + i * 0.1, q = seg(p, t0, t0 + 0.07);
      if (q <= 0) return;
      const r = seg(p, t0 + 0.07, t0 + 0.36);
      const xe = lerp(x1, x2, q), ye = lerp(y1, y2, q);
      const ex = (xe - x1) * 0.18, ey = (ye - y1) * 0.18;   // v201：刀光兩頭多劃出去一點，中間寬兩頭尖
      LIT(g, () => { Fx201.cut(g, x1 - ex, y1 - ey, xe + ex, ye + ey, (2 + 6 * q) * (1 - r), '#d08018', (1 - r) * a, '#fff4c0'); LINE(g, x1, y1, xe, ye, 3 * (1 - r) + 0.6, '#ffe070', (1 - r) * a); LINE(g, x1, y1, xe, ye, 1, '#ffffff', (1 - r) * a); if (r === 0) GLOW(g, xe, ye, 9, '#fff0a0', 0.9); });
      SAT(e, p, t0, 'x_slash', 'c' + i);
      AT(e, p, t0 + 0.07, 'c' + i, () => { for (let k = 0; k < 4; k++) SPK(xe, ye, (x2 - x1) * 1.6 + (k - 2) * 20, (y2 - y1) * 1.6 - 30, 200, 0.4, k % 2 ? '#ffe070' : '#ffffff', 1); });
    });
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => { GLOW(g, t.x, t.y, h * 0.5 * (1 - r) + 3, '#fff0a0', 0.7 * (1 - r)); });
      RING(g, t.x, t.y, 6 + r * h * 0.7, 2.4 * (1 - r) + 0.4, '#ffe070', 1 - r);
      LIT(g, () => { for (const [x1, y1, x2, y2] of L) { const d = r * 7, k = Math.abs(x2 - x1) > Math.abs(y2 - y1) ? [0, 1] : [1, 0]; for (const s of [-1, 1]) Fx201.cut(g, x1 + k[0] * d * s, y1 + k[1] * d * s, x2 + k[0] * d * s, y2 + k[1] * d * s, 3 * (1 - r), '#ffb030', 0.8 * (1 - r), null); } });   // v201：順著三道刀口往兩邊分開
    }
    AT(e, p, imp, 'hit', () => { SHAKE(0.3); BURST(t.x, t.y, 16, ['#ffe070', '#ffffff', '#f0c040'], 80, 0.5); });
    return { flash: p >= imp && p < imp + 0.04 ? 0.22 : 0 };
  });

  // 萬象照影：古鏡升起 → 鏡光往上射，分成好幾道照向每個敵人 → 每個敵人身上一圈鏡光
  def('wanxiang74', 1.8, 0.55, 'wu_mirror', (g, e, p, imp) => {
    const c = e.from, mx = c.x + 16, my = lerp(c.y - 12, 58, OUT(seg(p, 0, 0.28))), a = 1 - seg(p, 0.84, 1);
    const T = LIST(e);
    DARK(g, 0.26 * seg(p, 0.08, 0.3) * (1 - seg(p, 0.72, 0.95)));
    // 古鏡
    if (p < 0.86) {
      const ma = Math.min(1, p * 6) * a;
      LIT(g, () => GLOW(g, mx, my, 16 + 6 * Math.sin(e.t * 9), '#a8e0ff', 0.45 * ma));
      ELL(g, mx, my, 13, 15, '#4a3010', ma); ELL(g, mx, my, 12, 14, '#c89040', ma); ELL(g, mx, my, 9, 11, '#8a6a30', ma); ELL(g, mx, my, 8, 10, '#3c78b0', ma); ELL(g, mx - 1, my - 1, 6.6, 8.6, '#7cc0ec', ma); ELL(g, mx - 2, my - 3, 3.4, 4, '#dcf2ff', ma);   // v201：鏡框和鏡面分得出來（原本是一片白的橢圓）
      for (let k = 0; k < 12; k++) { const an = k * PI / 6; P(g, mx + Math.cos(an) * 10.6, my + Math.sin(an) * 12.6, 1, 1, k % 3 ? '#fff0b0' : '#6a4818', ma); }
      const sh = seg(p, 0.1, 0.26) * ma; if (sh > 0) for (const [dx, dy, w, h] of [[-4, 2, 8, 4], [-5, 0, 3, 3], [3, 0, 2, 3], [-3, 6, 2, 2], [2, 6, 2, 2]]) P(g, mx + dx, my + dy, w, h, '#1c2c4c', sh * 0.85);   // 鏡子裡照出來的影子
      if (sh > 0) { P(g, mx - 4, my + 1, 1, 1, '#ff4040', sh); P(g, mx - 1, my + 15, 3, 2, '#c89040', ma); P(g, mx, my + 17, 1, 5, '#d03a30', ma); P(g, mx - 1, my + 21, 3, 3, '#d03a30', ma); }
      for (let i = 0; i < 8; i++) { const an = e.t * 2 + i * PI / 4; P(g, mx + Math.cos(an) * 15, my + Math.sin(an) * 15, 2, 2, i % 2 ? '#ffffff' : '#a8e0ff', 0.7 * ma); }
    }
    SAT(e, p, 0.05, 'x_mirror');
    // 鏡光往上，再分到每個敵人頭上的碎鏡，折下去
    const up = seg(p, 0.28, 0.38);
    if (up > 0 && p < imp + 0.2) LIT(g, () => {
      const fa = 1 - seg(p, imp, imp + 0.2), ex = lerp(mx, 160, up), ey = lerp(my, 18, up);
      LINE(g, mx, my, ex, ey, 7, '#2a68b0', 0.6 * fa); LINE(g, mx, my, ex, ey, 3, '#7cc8ff', 0.7 * fa); LINE(g, mx, my, ex, ey, 2, '#d8f4ff', 0.9 * fa);
      if (up >= 1) { const k = 1 + 0.2 * Math.sin(e.t * 24); GLOW(g, 160, 18, 20 * k, '#7cc8ff', 0.8 * fa); STAR(g, 160, 18, 13 * k, '#ffffff', fa, 8); }   // v201：光在這裡散開
    });
    T.forEach((t, i) => {
      const sx = t.x + (RND(e, i) - 0.5) * 16, sy = 26 + RND(e, i + 9) * 10;
      const q = seg(p, 0.38 + i * 0.025, imp - 0.02 + i * 0.01);
      if (q > 0) {
        const fa = 1 - seg(p, imp + 0.18, imp + 0.32);
        LIT(g, () => { const ex = lerp(160, sx, q), ey = lerp(18, sy, q); LINE(g, 160, 18, ex, ey, 5, '#2a68b0', 0.6 * fa); LINE(g, 160, 18, ex, ey, 2, '#c8ecff', 0.8 * fa); });
        for (let k = -6; k <= 6; k++) { const w = 5 - Math.abs(k) * 0.75; P(g, sx - w - 1, sy + k, w * 2 + 3, 1, '#6a4818', fa); if (Math.abs(k) < 6) { P(g, sx - w, sy + k, w * 2 + 1, 1, k < 0 ? '#a8dcf8' : '#5ea4d8', fa); if (Math.abs(k) < 4) P(g, sx - w + 1 + (k + 4 >> 1), sy + k, 2, 1, '#ffffff', fa); } }   // v201：一片一片菱形的碎鏡
        if (p >= imp) { const r = seg(p, imp, imp + 0.3); LIT(g, () => { LINE(g, sx, sy + 6, t.x, t.y, 12 * (1 - r) + 1, '#2a68b0', 0.7 * (1 - r)); LINE(g, sx, sy + 6, t.x, t.y, 6 * (1 - r) + 1, '#7cc8ff', 0.8 * (1 - r)); LINE(g, sx, sy, t.x, t.y, 3 * (1 - r) + 0.6, '#a8e0ff', (1 - r)); LINE(g, sx, sy, t.x, t.y, 1, '#ffffff', 1 - r); GLOW(g, t.x, t.y, 20 * (1 - r) + 4, '#7cc8ff', 0.8 * (1 - r)); }); }
      }
      if (p >= imp) {
        const r = seg(p, imp, 1); RING(g, t.x, t.y, 5 + r * 22, 2 * (1 - r) + 0.4, '#c8ecff', 1 - r); STAR(g, t.x, t.y - 4, 6 * (1 - r) + 1, '#ffffff', 1 - r);
        RING(g, t.x, GY, 8 + r * 30, 2 * (1 - r) + 0.4, '#7cc8ff', 1 - r, 0.24);
        for (let k = 0; k < 7; k++) { const an = k * 0.9 + RND(e, k + i * 9) * 0.7, d = 8 + r * 34, qx = t.x + Math.cos(an) * d, qy = t.y + Math.sin(an) * d * 0.8 + r * r * 14; P(g, qx - 1, qy - 2, 3, 5, k % 2 ? '#a8dcf8' : '#ffffff', 1 - r); P(g, qx - 2, qy - 1, 5, 3, k % 2 ? '#5ea4d8' : '#d8f0ff', 1 - r); }   // v201：碎鏡往外飛
      }
    });
    SAT(e, p, imp - 0.02, 'x_beam');
    AT(e, p, imp, 'hit', () => { SHAKE(0.25); for (const t of T) BURST(t.x, t.y, 10, ['#a8e0ff', '#ffffff', '#d8ecff'], 60, 0.45); });
    return { flash: p >= imp && p < imp + 0.05 ? 0.2 : 0 };
  });

  // 十面埋伏：琵琶聲一圈圈散開 → 敵人四周冒出一排槍影 → 一起刺進去 → 敵人身上壓著一層暗紫的氣
  def('shimian74', 1.9, 0.6, 'wu_music', (g, e, p, imp) => {
    const c = e.from, T = LIST(e), a = 1 - seg(p, 0.86, 1);
    DARK(g, 0.3 * seg(p, 0.1, 0.4) * (1 - seg(p, 0.72, 0.95)));
    // 琵琶聲
    for (let k = 0; k < 4; k++) {
      const u = seg(p, k * 0.08, k * 0.08 + 0.4);
      if (u > 0 && u < 1) { RING(g, c.x + 6, c.y - 14, 4 + u * 70, 1.4 * (1 - u) + 0.3, '#f0b860', 0.8 * (1 - u), 0.6); SPR(g, NOTE, { y: k % 2 ? '#f4e0a0' : '#ffb070' }, c.x + 12 + u * 40, c.y - 22 - u * 18 + Math.sin(u * 8) * 4, 1, 1 - u); }
    }
    SAT(e, p, 0.05, 'x_war');
    // 槍影：圍著敵人一圈冒出來，命中時一起往中間刺
    const cx = T.reduce((s, t) => s + t.x, 0) / T.length, cy = T.reduce((s, t) => s + t.y, 0) / T.length;
    for (let i = 0; i < 10; i++) {
      const an = PI * 0.05 + i * PI * 0.1 + PI, side = i % 2 ? 1 : -1;
      const rx = 54 + (i % 3) * 6, rz = 40;
      const rise = OUT(seg(p, 0.18 + i * 0.02, 0.4 + i * 0.02));
      if (rise <= 0) continue;
      const thrust = IN(seg(p, imp - 0.08, imp));
      const bx0 = cx + Math.cos(an) * rx * (side > 0 ? -1 : 1), by0 = GY;
      const tipx = lerp(bx0, cx + (bx0 < cx ? -6 : 6), thrust), tipy = lerp(GY - 34 * rise, cy, thrust);
      const fa = (1 - seg(p, imp + 0.06, imp + 0.25)) * a;
      LIT(g, () => LINE(g, bx0, by0 + 4 - 6 * rise, tipx, tipy, 4, '#ff3020', 0.35 * fa));
      LINE(g, bx0, by0 + 4 - 6 * rise, tipx, tipy, 2, '#c89070', 0.95 * fa);
      P(g, tipx - 1, tipy - 3, 3, 5, '#f0f0f8', fa); P(g, tipx, tipy - 2, 1, 2, '#ffffff', fa);
      if (i % 3 === 0 && rise > 0.5) { const fy = by0 - 32 * rise; P(g, bx0 + 1, fy, 7, 6, '#d83020', 0.9 * fa); P(g, bx0 + 2, fy + 1, 2, 4, '#ffd060', 0.8 * fa); }
      LIT(g, () => GLOW(g, bx0, GY, 5 * rise, '#ff4030', 0.4 * fa));
    }
    SAT(e, p, imp - 0.04, 'x_thunkmany');
    if (p >= imp) {
      const r = seg(p, imp, 1);
      LIT(g, () => GLOW(g, cx, cy, 30 * (1 - r) + 4, '#ff4030', 0.5 * (1 - r)));
      for (const t of T) {
        for (let k = 0; k < 3; k++) { const yy = t.y - 12 + ((e.t * 26 + k * 9) % 24); P(g, t.x - 8 + k * 7, yy, 2, 3, '#9a60d8', 0.7 * (1 - seg(r, 0.5, 1))); P(g, t.x - 9 + k * 7, yy + 2, 4, 1, '#9a60d8', 0.7 * (1 - seg(r, 0.5, 1))); }
      }
    }
    AT(e, p, imp, 'hit', () => { SHAKE(0.35); for (const t of T) BURST(t.x, t.y, 8, ['#ff5040', '#c8c8d8', '#9a60d8'], 60, 0.45); });
    return { flash: p >= imp && p < imp + 0.05 ? 0.18 : 0 };
  });

  // 旋袖：兩條紅袖從身邊捲出去，繞著每個人轉一圈，花瓣飄落，大家身上留下一道淡淡的殘影
  def('xuanxiu74', 1.6, 0.5, 'wu_music', (g, e, p, imp) => {
    const c = e.from, a = 1 - seg(p, 0.84, 1);
    SAT(e, p, 0.02, 'x_dance');
    const M = e.party && e.party.length ? e.party : [c];
    // 紅袖
    for (let s = 0; s < 2; s++) {
      const q = seg(p, 0.04 + s * 0.06, 0.62 + s * 0.06);
      if (q <= 0) continue;
      const n = 26, head = q * n;
      for (let k = 0; k < n; k++) {
        if (k > head) break;
        const u = k / n, x = lerp(c.x, M[M.length - 1].x + 16, u) + (s ? -4 : 4);
        const y = c.y - 18 + Math.sin(u * PI * 3 + e.t * 6 + s * PI) * 10 + (s ? 4 : -4);
        const fade = (1 - seg(head - k, 0, 12)) * a;
        P(g, x, y, 3, 2, s ? '#f05868' : '#c82838', 0.9 * fade);
        if (k % 4 === 0) P(g, x, y - 1, 2, 1, '#ffb0b8', 0.8 * fade);
      }
    }
    // 繞著每個人轉
    M.forEach((m, i) => {
      const q = seg(p, 0.3 + i * 0.04, 0.8);
      if (q <= 0 || q >= 1) return;
      for (let k = 0; k < 8; k++) {
        const an = q * PI * 4 + k * 0.32, rx = 11, ry = 4;
        P(g, m.x + Math.cos(an) * rx, m.y - 8 + Math.sin(an) * ry - k * 0.6, 2, 2, k < 3 ? '#ffb0b8' : '#d83848', (1 - k / 9) * a);
      }
    });
    // 花瓣
    for (let k = 0; k < 14; k++) {
      const u = seg(p, 0.2 + RND(e, k) * 0.3, 1);
      if (u <= 0 || u >= 1) continue;
      const x = lerp(M[0].x - 14, M[M.length - 1].x + 18, RND(e, k + 3)) + Math.sin(u * 6 + k) * 6, y = 96 + u * 66;
      P(g, x, y, 2, 1, k % 2 ? '#f890b0' : '#ffd0dc', (1 - u) * 0.9);
    }
    // 殘影
    if (p >= imp) {
      const r = seg(p, imp, 1);
      for (const m of M) { ELL(g, m.x - 5, m.y - 8, 6, 12, '#ffd0dc', 0.22 * (1 - r)); ELL(g, m.x + 5, m.y - 8, 6, 12, '#ffd0dc', 0.16 * (1 - r)); }
      LIT(g, () => M.forEach(m => RING(g, m.x, GY, 4 + r * 16, 1.4, '#f890b0', 1 - r, 0.3)));
    }
    SAT(e, p, imp, 'x_shimmer');
    return {};
  });

  // 漫天花雨：四把飛刀一把接一把飛出去，拖著花瓣，打中的地方濺出小火花
  def('huayu74', 1.6, 0.36, 'wu_blade', (g, e, p, imp) => {
    const c = e.from;
    // v201：花瓣從一開始就在敵人頭上飄成一片，中間夾著斜斜射下來的細針，看得出是「花雨」（原本只有零星幾點）
    { const xs = LIST(e).concat(e.tg74 || []).map((t) => t.x), x0 = Math.min(...xs) - 34, wd = Math.max(...xs) + 34 - x0, on = seg(p, 0.08, 0.3) * (1 - seg(p, 0.82, 1));
      if (on > 0) {
        for (let k = 0; k < 34; k++) {
          const sp = 0.7 + RND(e, k + 60) * 0.8, u = (RND(e, k + 20) + p * 1.5 * sp) % 1, x = x0 + RND(e, k + 100) * wd - u * 16 + Math.sin(e.t * 4 + k) * 3, y = 44 + u * 118, big = k % 3 === 0, f = Math.floor(e.t * 7 + k) % 3, col = k % 4 === 0 ? '#ffffff' : k % 4 === 1 ? '#ffc4d8' : k % 4 === 2 ? '#ff88b0' : '#e05888', al = on * Math.min(1, u * 6, (1 - u) * 6);
          if (f === 0) P(g, x, y, big ? 4 : 3, big ? 2 : 1, col, al); else if (f === 1) { P(g, x, y, 2, 2, col, al); P(g, x + 1, y + 1, 2, big ? 2 : 1, col, al); } else P(g, x + 1, y - 1, big ? 2 : 1, big ? 4 : 3, col, al);
        }
        LIT(g, () => { for (let k = 0; k < 9; k++) { const u = (RND(e, k + 200) + p * 3.4) % 1, x = x0 + 14 + RND(e, k + 230) * wd - u * 20, y = 30 + u * 132; LINE(g, x + 3, y - 13, x, y, 1, k % 2 ? '#c8dcf0' : '#ffd0dc', on * (1 - u * 0.4)); P(g, x, y, 1, 2, '#ffffff', on); } });
      }
    }
    if (!e.tg74) {   // 第一把打向招式的目標，其他三把打向戰場上隨機的敵人
      const r = E.run, b = r && (r.battle || E.lastFoes), L = [];
      try { if (b) { if (b.hp > 0) L.push(E.foePos(b)); for (const ad of E.liveAdds(b)) L.push(E.foePos(ad)); } } catch (err) { Dbg.err(err); }
      const pool = L.length ? L : [TG(e)];
      e.tg74 = [TG(e), ...[1, 2, 3].map(i => pool[Math.floor(RND(e, i) * pool.length) % pool.length])];
    }
    e.tg74.forEach((t, i) => {
      const t0 = 0.12 + i * 0.08, q = seg(p, t0, t0 + 0.16);
      const oy = (i - 1.5) * 5;
      if (q > 0 && q < 1) {
        const x = lerp(c.x + 10, t.x, q), y = lerp(c.y - 14 + oy, t.y + oy * 0.6, q) - Math.sin(q * PI) * 10;
        const ang = Math.atan2(t.y - c.y, t.x - c.x);
        for (let k = 1; k <= 5; k++) P(g, x - Math.cos(ang) * k * 4, y - Math.sin(ang) * k * 4 + Math.sin(k + e.t * 20) * 1.5, 2, 1, k % 2 ? '#f890b0' : '#ffd0dc', 0.9 - k * 0.15);
        // v172（2026-12-21）：飛刀原本只有兩三格大，幾乎看不到；刀身加長、加刀柄和刀尖的亮點
        const ca = Math.cos(ang), sa = Math.sin(ang);
        LINE(g, x - ca * 9, y - sa * 9, x - ca * 5, y - sa * 5, 2, '#a86040', 1);
        LIT(g, () => { LINE(g, x - ca * 5, y - sa * 5, x + ca * 5, y + sa * 5, 2, '#e0e8f0', 1); LINE(g, x - ca * 2, y - sa * 2, x + ca * 6, y + sa * 6, 1, '#ffffff', 1); GLOW(g, x + ca * 4, y + sa * 4, 4, '#ffffff', 0.6); if (x - 34 > c.x) Fx201.cut(g, x - ca * 34, y - sa * 34, x + ca * 4, y + sa * 4, 5, '#e05888', 0.7, null); });
      }
      // 花瓣：打中之後從敵人頭上慢慢飄下來（招式名字裡的「花雨」原本看不出來）
      const fall = seg(p, t0 + 0.16, 1);
      if (fall > 0 && fall < 1) for (let k = 0; k < 6; k++) {
        const px = t.x + (RND(e, i * 7 + k) - 0.5) * 30 + Math.sin(e.t * 3 + k + i) * 3, py = t.y - 30 + fall * (22 + RND(e, i * 7 + k + 40) * 22);
        P(g, px, py, 2, 1, k % 2 ? '#f890b0' : '#ffd0dc', (1 - fall) * 0.9); P(g, px + 1, py + 1, 1, 1, '#f890b0', (1 - fall) * 0.7);
      }
      SAT(e, p, t0, 'x_whistle', 'w' + i);
      AT(e, p, t0 + 0.16, 'k' + i, () => { BURST(t.x, t.y + oy * 0.6, 12, ['#ffffff', '#f890b0', '#ffd0dc', '#e0e8f0'], 58, 0.42); if (i) SHAKE(0.12); try { if (!quiet() && Sfx.play) Sfx.play('x_thunk'); } catch (err) { Dbg.err(err); } });
    });
    AT(e, p, imp, 'hit', () => SHAKE(0.18));
    return {};
  });

  // 拋網：網子捲成一團飛出去 → 在敵人頭上撒開 → 罩下來，網邊的鉛塊落地濺水
  def('paowang74', 1.7, 0.56, 'wu_water', (g, e, p, imp) => {
    const c = e.from, T = LIST(e), a = 1 - seg(p, 0.84, 1);
    const xs = T.map(t => t.x), x0 = Math.min(...xs) - 26, x1 = Math.max(...xs) + 26, cx = (x0 + x1) / 2;
    const top = Math.min(...T.map(t => t.y - (t.h || 40) / 2));
    SAT(e, p, 0.04, 'x_reel');
    // 飛出去的一團網
    const f = seg(p, 0.08, 0.36);
    if (f > 0 && f < 1) {
      const x = lerp(c.x + 10, cx, f), y = lerp(c.y - 16, top - 20, f) - Math.sin(f * PI) * 30;
      ELL(g, x, y, 4, 3, '#d8c8a0', 1); LINE(g, c.x + 8, c.y - 14, x, y, 1, '#d8c8a0', 0.6);
    }
    // 撒開、罩下
    const sp = OUT(seg(p, 0.36, 0.48)), dn = IN(seg(p, 0.48, imp));
    if (sp > 0) {
      const w = lerp(8, x1 - x0, sp) / 2, yT = lerp(top - 22, top - 4, dn), yB = lerp(top - 14, GY - 2, dn);
      const fa = a * (1 - seg(p, 0.9, 1));
      const n = 7;
      for (let i = 0; i <= n; i++) {   // 縱線
        const u = i / n, xt = cx - w + u * 2 * w, xb = cx - w * 1.08 + u * 2.16 * w;
        LINE(g, xt, yT + Math.sin(u * PI) * -4, xb, yB, 1, '#e0d0a8', 0.8 * fa);
        P(g, xb - 1, yB - 1, 3, 3, '#6a7a88', fa);
      }
      for (let j = 0; j <= 4; j++) {   // 橫線
        const v = j / 4, y = lerp(yT, yB, v), ww = lerp(w, w * 1.08, v);
        for (let k = 0; k < 10; k++) { const u0 = k / 10, u1 = (k + 1) / 10; LINE(g, cx - ww + u0 * 2 * ww, y - Math.sin(u0 * PI) * 4 * (1 - v), cx - ww + u1 * 2 * ww, y - Math.sin(u1 * PI) * 4 * (1 - v), 1, '#e0d0a8', 0.75 * fa); }
      }
    }
    SAT(e, p, imp, 'x_splash');
    AT(e, p, imp, 'hit', () => { SHAKE(0.22); for (let i = 0; i < 8; i++) SPK(lerp(x0, x1, i / 7), GY - 2, (i - 3.5) * 10, -70 - RND(e, i) * 40, 260, 0.5, i % 2 ? '#5ab0f0' : '#d8f4ff', 1); });
    return {};
  });

  // 放蜂：蜂箱打開 → 一群蜜蜂繞著飛向每個敵人 → 圍著敵人亂叮，冒出綠色的毒
  def('fangfeng74', 1.8, 0.55, 'wu_vine', (g, e, p, imp) => {
    const c = e.from, T = LIST(e), a = 1 - seg(p, 0.86, 1);
    const hx = c.x + 12, hy = c.y - 8;
    SAT(e, p, 0.02, 'x_rustle'); SAT(e, p, 0.14, 'x_hum');
    // 蜂箱
    if (p < 0.5) {
      const ba = 1 - seg(p, 0.4, 0.5), lid = seg(p, 0.06, 0.16);
      P(g, hx - 5, hy - 4, 10, 8, '#c89040', ba); P(g, hx - 5, hy - 1, 10, 1, '#8a6028', ba); P(g, hx - 1, hy + 1, 2, 2, '#2a2018', ba);
      g.save(); g.translate(hx - 5, hy - 4); g.rotate(-lid * 1.1); P(g, 0, -2, 11, 2, '#a87830', ba); g.restore();
    }
    // 蜜蜂
    const N = 22;
    for (let k = 0; k < N; k++) {
      const t = T[k % T.length], t0 = 0.1 + RND(e, k) * 0.18, q = seg(p, t0, t0 + 0.3);
      if (q <= 0) continue;
      let x, y;
      if (q < 1) {
        const wob = Math.sin(q * PI * 3 + k) * 12;
        x = lerp(hx, t.x, OUT(q)) + Math.sin(e.t * 20 + k) * 2; y = lerp(hy - 4, t.y, q) - Math.sin(q * PI) * (20 + wob);
      } else {
        const an = e.t * (8 + (k % 4)) + k * 1.7, rr = 10 + (k % 3) * 4;
        x = t.x + Math.cos(an) * rr; y = t.y - 4 + Math.sin(an * 1.3) * rr * 0.7;
      }
      const fa = a * (1 - seg(p, 0.86, 1));
      P(g, x - 1, y, 3, 2, '#ffd030', fa); P(g, x, y, 1, 2, '#2a2018', fa); P(g, x + 2, y + 1, 1, 1, '#2a2018', fa);
      if (Math.floor(e.t * 30 + k) % 2) { P(g, x - 1, y - 2, 2, 2, '#ffffff', 0.8 * fa); } else P(g, x, y - 1, 2, 1, '#e0f0ff', 0.7 * fa);
    }
    // 毒
    if (p >= imp) {
      const r = seg(p, imp, 1);
      for (const t of T) {
        LIT(g, () => GLOW(g, t.x, t.y, 12 * (1 - r) + 4, '#70d050', 0.45 * (1 - r)));
        for (let k = 0; k < 5; k++) { const u = (r * 2 + k * 0.2) % 1; ELL(g, t.x - 10 + k * 5, t.y - 6 + u * 18, 1.6, 2, '#80e050', (1 - u) * (1 - r)); P(g, t.x - 11 + k * 5, t.y - 7 + u * 18, 1, 1, '#e0ffc0', (1 - u) * (1 - r)); }
      }
    }
    AT(e, p, imp, 'hit', () => { SHAKE(0.15); for (const t of T) BURST(t.x, t.y, 6, ['#ffd030', '#70d050'], 40, 0.4); });
    return {};
  });

  // 光陰似箭：頭上浮起沙漏 → 金沙化成一支光箭飛出去 → 打中處一圈鐘面 → 金沙流回傷得最重的人身上
  def('guangyin74', 1.9, 0.5, 'wu_clock', (g, e, p, imp) => {
    const c = e.from, t = TG(e), hx = c.x + 4, hy = c.y - 40, a = 1 - seg(p, 0.86, 1);
    DARK(g, 0.24 * seg(p, 0.05, 0.3) * (1 - seg(p, 0.7, 0.95)));
    SAT(e, p, 0.02, 'x_sand');
    // 沙漏
    if (p < 0.6) {
      const ha = Math.min(1, p * 6) * (1 - seg(p, 0.45, 0.6));
      LIT(g, () => GLOW(g, hx, hy, 12, '#ffd060', 0.5 * ha));
      P(g, hx - 5, hy - 8, 10, 2, '#a87830', ha); P(g, hx - 5, hy + 6, 10, 2, '#a87830', ha);
      for (let k = 0; k < 6; k++) { const w = 8 - k * 1.3; P(g, hx - w / 2, hy - 6 + k, w, 1, '#e8f4ff', 0.7 * ha); P(g, hx - w / 2, hy + 5 - k, w, 1, '#e8f4ff', 0.7 * ha); }
      const fl = seg(p, 0.04, 0.3);
      P(g, hx - 3, hy - 6 + fl * 3, 6, Math.max(1, 3 - fl * 3), '#ffd060', ha); P(g, hx - 3, hy + 5 - fl * 3, 6, Math.max(1, fl * 3), '#ffd060', ha); P(g, hx, hy - 1, 1, 3, '#ffe890', ha);
      for (let k = 0; k < 12; k++) { const an = e.t * 1.5 + k * PI / 6; P(g, hx + Math.cos(an) * 16, hy + Math.sin(an) * 16, k % 3 ? 1 : 2, 1, '#ffe890', 0.7 * ha); }
    }
    // 光箭
    const q = seg(p, 0.3, imp);
    if (q > 0 && q < 1) {
      const x = lerp(hx + 6, t.x, IN(q)), y = lerp(hy, t.y, q), ang = Math.atan2(t.y - hy, t.x - hx);
      LIT(g, () => { LINE(g, x - Math.cos(ang) * 16, y - Math.sin(ang) * 16, x, y, 3, '#ffd060', 0.7); LINE(g, x - Math.cos(ang) * 10, y - Math.sin(ang) * 10, x + Math.cos(ang) * 3, y + Math.sin(ang) * 3, 1, '#ffffff', 1); GLOW(g, x, y, 6, '#ffe890', 0.7); });
      for (let k = 1; k < 6; k++) P(g, x - Math.cos(ang) * k * 6 + Math.sin(k * 3) * 2, y - Math.sin(ang) * k * 6 + 2, 1, 1, '#ffd060', 1 - k / 6);
      // v201：箭頭、箭羽，後面拖一條金沙
      const ca = Math.cos(ang), sa = Math.sin(ang), at = (u, v) => [x + ca * u - sa * v, y + sa * u + ca * v];
      LIT(g, () => { const [bx, by] = at(-64, 0); if (bx > hx) Fx201.cut(g, bx, by, x, y, 9, '#c87818', 0.7, '#ffd060'); for (let k = 0; k < 14; k++) { const [px, py] = at(-10 - k * 5, Math.sin(k * 2.1 + e.t * 30) * (1.5 + k * 0.5)); if (px > hx) P(g, px, py, k % 3 ? 1 : 2, k % 3 ? 1 : 2, k % 2 ? '#ffe890' : '#ffb040', 1 - k / 15); } });
      for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const [px, py] = at(7 - k, s * k * 0.75); P(g, px, py, 1, 1, '#ffffff', 1); const [qx, qy] = at(5 - k, s * k * 0.5); P(g, qx, qy, 1, 1, '#ffd060', 1); }
      for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const [px, py] = at(-13 - k * 2, s * (1 + k * 0.8)); LINE(g, ...at(-12 - k * 2, 0), px, py, 1, k % 2 ? '#fff0a0' : '#ff9040', 1); }
    }
    SAT(e, p, 0.3, 'x_whistle');
    // 鐘面
    if (p >= imp) {
      const r = seg(p, imp, 0.8);
      RING(g, t.x, t.y, 6 + r * 20, 1.8 * (1 - r) + 0.4, '#ffd060', 1 - r);
      for (let k = 0; k < 12; k++) { const an = k * PI / 6; P(g, t.x + Math.cos(an) * (6 + r * 20), t.y + Math.sin(an) * (6 + r * 20), 2, 2, '#fff0a0', 1 - r); }
      LINE(g, t.x, t.y, t.x + Math.cos(-PI / 2 - r * PI * 2) * 10, t.y + Math.sin(-PI / 2 - r * PI * 2) * 10, 1.4, '#ffffff', 1 - r);
      // v201：鐘面加大一圈，十二個刻度和一長一短兩根針倒著轉
      const R1 = 12 + r * 24, ra = 1 - r; LIT(g, () => { ELL(g, t.x, t.y, R1, R1, '#c87818', 0.22 * ra); GLOW(g, t.x, t.y, 18 * ra + 3, '#ffd060', 0.7 * ra); }); RING(g, t.x, t.y, R1, 3 * ra + 0.6, '#ffe890', ra); RING(g, t.x, t.y, R1 - 4, 1, '#c87818', ra);
      for (let k = 0; k < 12; k++) { const an = k * PI / 6, d = k % 3 ? 3 : 5; LINE(g, t.x + Math.cos(an) * (R1 - d - 2), t.y + Math.sin(an) * (R1 - d - 2), t.x + Math.cos(an) * (R1 - 2), t.y + Math.sin(an) * (R1 - 2), k % 3 ? 1 : 2, '#fff8d0', ra); }
      for (const [sp, d, w] of [[2, 0.72, 2], [0.4, 0.46, 3]]) { const an = -PI / 2 - r * PI * 2 * sp; LINE(g, t.x, t.y, t.x + Math.cos(an) * R1 * d, t.y + Math.sin(an) * R1 * d, w, '#ffffff', ra); }
    }
    AT(e, p, imp, 'hit', () => {
      SHAKE(0.25); BURST(t.x, t.y, 14, ['#ffd060', '#ffffff', '#fff0a0'], 70, 0.5);
      // 流回去給生命比例最低的人
      let low = null, lr = 2;
      try { const r = E.run; if (r && r.hp && typeof HP42 !== 'undefined') for (const id of HP42.alive(r)) { const v = HP42.ratio(r, id); if (v < lr) { lr = v; low = id; } } } catch (err) { Dbg.err(err); }
      e.dr74 = low ? E.memPos(low) : null;
    });
    SAT(e, p, imp, 'x_rewind');
    if (e.dr74 && p > imp + 0.08) {
      const d = e.dr74, u = seg(p, imp + 0.08, 0.86);
      for (let k = 0; k < 16; k++) {
        const v = CL(u * 1.5 - k * 0.05); if (v <= 0 || v >= 1) continue;
        const x = lerp(t.x, d.x, v), y = lerp(t.y, d.y - 10, v) - Math.sin(v * PI) * 30;
        if (k % 4 === 0) LIT(g, () => GLOW(g, x, y, 4, '#ffd060', 0.5 * a));
        P(g, x, y, 2, 2, k % 2 ? '#ffd060' : '#fff0a0', 0.95 * a);
      }
      if (u > 0.6) { const w = seg(u, 0.6, 1); LIT(g, () => GLOW(g, d.x, d.y - 8, 10 * (1 - w) + 3, '#ffd060', 0.6 * (1 - w))); }
    }
    return { flash: p >= imp && p < imp + 0.04 ? 0.2 : 0 };
  });

  // 招式 → 特效、戰鬥動作
  const MAP74 = {
    'mo:點睛': 'dianjing74', 'jinling:庖丁解牛': 'paoding74', 'mohui:萬象照影': 'wanxiang74', 'guqu:十面埋伏': 'shimian74',
'xiaoqi:漫天花雨': 'huayu74', 'qiushui:拋網': 'paowang74', 'laohuai:放蜂': 'fangfeng74', 'shiguang:光陰似箭': 'guangyin74',
  };
  const POSE74 = { dianjing74: 'brush', paoding74: 'chop', wanxiang74: 'mirror', shimian74: 'qin', xuanxiu74: 'ribbon', huayu74: 'throwMany', paowang74: 'splash', fangfeng74: 'offer', guangyin74: 'hourglass' };
  const apply = (id, s) => { if (!s || !s.name) return; const k = MAP74[id + ':' + s.name]; if (k && VFX[k] && s.vfx !== k) s.vfx = k; };
  const applyAll = () => {
    try {
      if (typeof CHAR_SKILLS !== 'undefined') for (const id of Object.getOwnPropertyNames(CHAR_SKILLS)) { const d = CHAR_SKILLS[id]; if (d && Array.isArray(d.skills)) d.skills.forEach(s => apply(id, s)); }
    } catch (err) { Dbg.err(err); }
  };
  applyAll();
  // 戰鬥中拿到的招式物件可能是複本（技能等級加成），出手前再掛一次
  const wu0 = Layers.below('Explore.windup', 'v74fx', E);
  if (wu0) Layers.add('Explore.windup', 'v74fx', function (id, plan) { if (plan && plan.skill) apply(id, plan.skill); return wu0.apply(this, arguments); }, E);
  const ca0 = Layers.below('Explore.cast', 'v74fx', E);
  Layers.add('Explore.cast', 'v74fx', function (id, s) { if (s) apply(id, s); return ca0.apply(this, arguments); }, E);
  if (typeof POSE39 !== 'undefined' && POSE39.skill) Object.assign(POSE39.skill, POSE74);
  const bindWind = () => { if (typeof SFX_VFX !== 'undefined') Object.assign(SFX_VFX, WIND74); };
  bindWind();
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => { bindWind(); applyAll(); });

  // ============================================================
  //  2. 被動技發動：頭上浮出圖示＋小特效
  // ============================================================
  // [文字, 夥伴, 招式, 特效]：heal 補血｜self 自己補血｜echo 追加一擊｜counter 還手｜trap 獸夾｜qi 真氣｜puppet 傀儡｜revive 喚回｜tea 茶｜psn 中毒｜hot 趁熱打鐵
  const PROC = [
    [/劍隨身轉，順勢再補一劍/, 'qing', '劍隨身轉', 'echo'],
    [/的藤蔓吸了敵人的生命力/, 'miao', '寄生藤', 'heal'],
    [/血氣流回.+的掌心/, 'xueshou', '以血養刀', 'self'],
    [/脾氣上來，掄起拳頭還手/, 'aniu', '牛脾氣', 'counter'],
    [/趕緊遞上一碗糖水/, 'tiangu', '及時糖水', 'heal'],
    [/埋好的獸夾/, 'moyu', '獸夾', 'trap'],
    [/先說了一段開場白/, 'ruyan', '開場白', 'qi'],
    [/放出一具木甲傀儡/, 'xiefu', '木甲傀儡', 'puppet'],
    [/唱起歸航的歌/, 'haire', '歸航燈', 'revive'],
    [/烤了點肉分給大家/, 'aishan', '烤全羊', 'heal'],
    [/的陳年老茶/, 'sunpo', '陳年老茶', 'tea'],
  ];
  const skillOf = (id, name) => { try { return typeof SKI47 !== 'undefined' && SKI47.find ? SKI47.find(id, name) : null; } catch (err) { return null; } };
  const PROC74 = {
    last: {},
    fire(id, name, fx) {
      if (!live()) return;
      const r = E.run; if (!r.battle || !r.party.includes(id)) return;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (PROC74.last[id + name] && now - PROC74.last[id + name] < 400) return;
      PROC74.last[id + name] = now;
      const s = skillOf(id, name);
      let icon = null; try { icon = s && SKI47.canvas ? SKI47.canvas(s, id) : null; } catch (err) { Dbg.err(err); }
      const b = r.battle, to = [];
      try { if (b && b.hp > 0) to.push(E.foePos(b)); if (fx === 'trap') for (const ad of E.liveAdds(b)) to.push(E.foePos(ad)); } catch (err) { Dbg.err(err); }
      E.sfx.push({ k: 'proc74', t: 0, d: 0, life: 1.25, from: E.memPos(id), to, party: r.party.map(p => E.memPos(p)), fx, icon, seed: (typeof RP66 !== 'undefined' && RP66.native ? RP66.native.call(Math) : Math.random()) * 1000, fired: {} });
      if (E.sfx.length > 16) E.sfx.shift();
    },
    scan(text) { for (const [re, id, name, fx] of PROC) if (re.test(text)) { PROC74.fire(id, name, fx); return; } },
  };
  if (typeof window !== 'undefined') window.PROC74 = PROC74;
  def('proc74', 1.25, 0.3, null, (g, e, p) => {
    const m = e.from, a = 1 - seg(p, 0.75, 1);
    // 圖示往上浮
    if (e.icon) {
      const y = lerp(m.y - 34, m.y - 50, OUT(seg(p, 0, 0.4)));
      LIT(g, () => GLOW(g, m.x, y, 14 * (1 - seg(p, 0.3, 1)) + 4, '#fff0a0', 0.5 * a));
      g.globalAlpha = a * Math.min(1, p * 8); g.imageSmoothingEnabled = false; g.drawImage(e.icon, Math.round(m.x - 11), Math.round(y - 11), 22, 22);
    }
    const t = e.to && e.to[0];
    const q = seg(p, 0.12, 0.7);
    if (e.fx === 'heal' || e.fx === 'self') {
      const L = e.fx === 'self' ? [m] : e.party;
      SAT(e, p, 0.1, 'x_heal_herb');
      for (const pm of L) for (let k = 0; k < 4; k++) { const u = (q * 1.4 + k * 0.22) % 1; P(g, pm.x - 8 + k * 5, pm.y - 2 - u * 22, 1, 3, '#70e878', (1 - u) * a); P(g, pm.x - 9 + k * 5, pm.y - u * 22, 3, 1, '#70e878', (1 - u) * a); }
    } else if ((e.fx === 'echo' || e.fx === 'counter') && t) {
      SAT(e, p, 0.15, e.fx === 'echo' ? 'x_slash' : 'x_palm');
      const r = seg(p, 0.15, 0.5);
      if (r > 0 && r < 1) {
        if (e.fx === 'echo') LIT(g, () => { LINE(g, t.x - 14 + r * 8, t.y - 12 + r * 4, t.x + 10 - r * 4, t.y + 12 - r * 4, 2.6 * (1 - r), '#a8f0e0', 1 - r); LINE(g, t.x - 14 + r * 8, t.y - 12 + r * 4, t.x + 10 - r * 4, t.y + 12 - r * 4, 1, '#ffffff', 1 - r); });
        else { RING(g, t.x, t.y, 4 + r * 18, 3 * (1 - r) + 0.5, '#ffb040', 1 - r); STAR(g, t.x, t.y, 8 * (1 - r) + 2, '#ffffff', 1 - r); }
      }
      AT(e, p, 0.15, 'hit', () => BURST(t.x, t.y, 8, e.fx === 'echo' ? ['#a8f0e0', '#ffffff'] : ['#ffb040', '#ffffff'], 50, 0.35));
    } else if (e.fx === 'trap') {
      SAT(e, p, 0.18, 'x_lock');
      for (const tt of e.to || []) {
        const r = seg(p, 0.18, 0.32), cl = OUT(r), fy = GY - 1;
        if (p > 0.18) {
          P(g, tt.x - 8, fy, 16, 2, '#5a5450', a);
          for (let k = 0; k < 4; k++) { const x = tt.x - 7 + k * 4; P(g, x, fy - 1 - 4 * (1 - cl), 2, 2, '#d0ccc8', a); P(g, x + 1, fy - 1 - 4 * (1 - cl) + 6 * cl * 0, 1, 1, '#ffffff', a); }
          LINE(g, tt.x - 8, fy - 6 * (1 - cl), tt.x - 2, fy - 1, 1.4, '#7a7470', a); LINE(g, tt.x + 8, fy - 6 * (1 - cl), tt.x + 2, fy - 1, 1.4, '#7a7470', a);
        }
        AT(e, p, 0.32, 'snap' + tt.x, () => BURST(tt.x, fy - 2, 6, ['#d0ccc8', '#ffffff', '#d84040'], 40, 0.3));
      }
    } else if (e.fx === 'qi') {
      SAT(e, p, 0.1, 'x_heal_chime');
      for (const pm of e.party) for (let k = 0; k < 5; k++) { const u = (q * 1.2 + k * 0.2) % 1; P(g, pm.x - 8 + k * 4, pm.y - 4 - u * 24, 2, 2, k % 2 ? '#80b0ff' : '#c0d8ff', (1 - u) * a); }
    } else if (e.fx === 'puppet') {
      SAT(e, p, 0.1, 'x_gear');
      const xs = e.party.map(pm => pm.x), px = Math.max(...xs) + 22, rise = OUT(seg(p, 0.08, 0.36)), fy = GY - 2;
      const pa = a;
      P(g, px - 4, fy - 22 * rise, 8, 9 * rise, '#c89650', pa); P(g, px - 3, fy - 28 * rise, 6, 6 * rise, '#d8aa68', pa);
      P(g, px - 2, fy - 26 * rise, 1, 1, '#2a1c10', pa); P(g, px + 1, fy - 26 * rise, 1, 1, '#2a1c10', pa);
      P(g, px - 7, fy - 20 * rise, 3, 2, '#a87838', pa); P(g, px + 4, fy - 20 * rise, 3, 2, '#a87838', pa);
      P(g, px - 3, fy - 13 * rise, 2, 13 * rise, '#a87838', pa); P(g, px + 1, fy - 13 * rise, 2, 13 * rise, '#a87838', pa);
      RING(g, px, GY, 6 + rise * 8, 1.2, '#fff0b0', (1 - rise) * a, 0.3);
    } else if (e.fx === 'revive') {
      SAT(e, p, 0.08, 'x_heal_chime');
      const r = seg(p, 0.05, 0.8);
      for (const pm of e.party) { /* 喚回的人不知道是誰：全隊一層柔光 */ LIT(g, () => GLOW(g, pm.x, pm.y - 10, 8 * Math.sin(r * PI) + 2, '#7ad0ff', 0.4 * a)); }
      LIT(g, () => { const mid = PMID(e); LINE(g, mid.x, 20, mid.x, GY, 10 * Math.sin(r * PI), '#7ad0ff', 0.3 * a); LINE(g, mid.x, 20, mid.x, GY, 3 * Math.sin(r * PI), '#ffffff', 0.6 * a); });
      for (let k = 0; k < 4; k++) { const u = (r * 1.6 + k * 0.25) % 1; SPR(g, NOTE, { y: '#a8e8ff' }, m.x + (k - 1.5) * 10, m.y - 20 - u * 24, 1, (1 - u) * a); }
    } else if (e.fx === 'tea') {
      SAT(e, p, 0.1, 'x_pour');
      for (const pm of e.party) FX.steam(g, pm.x, pm.y - 18, q, '#f0f4e8', 3);
    } else if (e.fx === 'hot') {
      SAT(e, p, 0.12, 'x_metal');
      const r = seg(p, 0.12, 0.78);
      if (r > 0 && r < 1) {
        for (const pm of e.party) {
          LIT(g, () => { GLOW(g, pm.x, pm.y - 6, 12 * (1 - r) + 3, '#ff7028', 0.55 * (1 - r)); RING(g, pm.x, GY, 4 + r * 18, 2, '#ffb040', 1 - r, 0.28); });
          for (let k = 0; k < 4; k++) { const u = (r * 1.6 + k * 0.25) % 1; P(g, pm.x - 6 + k * 4, pm.y - 2 - u * 18, 2, 2, k % 2 ? '#ffe070' : '#ff5020', (1 - u) * a); }
        }
      }
      AT(e, p, 0.14, 'hotsp', () => BURST(m.x, m.y - 8, 12, ['#ffffff', '#ffe070', '#ff6020'], 70, 0.45));
    } else if (e.fx === 'psn' && t) {
      SAT(e, p, 0.12, 'x_foxcry');
      LIT(g, () => GLOW(g, t.x, t.y, 12 * (1 - q) + 3, '#44d4b4', 0.5 * a));
      for (let k = 0; k < 6; k++) { const u = (q * 1.3 + k / 6) % 1, x = t.x - 10 + k * 4; ELL(g, x, t.y + 6 - u * 20, 1.5, 1.5, k % 2 ? '#58c040' : '#44d4b4', (1 - u) * a); }
    }
    return {};
  });
  const lg0 = Layers.below('Explore.log', 'v74fx', E);
  Layers.add('Explore.log', 'v74fx', function (text) {
    const out = lg0.apply(this, arguments);
    try { if (typeof text === 'string' && live()) PROC74.scan(text); } catch (err) { Dbg.err(err); }
    return out;
  }, E);
  // 狐火附骨：被動帶出來的毒（沒有招式名字）
  if (typeof Res65 !== 'undefined' && Res65.afterSkill) {
    const as0 = Layers.below('Res65.afterSkill', 'v74fx', Res65);
    Layers.add('Res65.afterSkill', 'v74fx', function (s, tg, id) {
      const out = as0.apply(this, arguments);
      try { if (s && !s.name && s.psn65 && id && live()) PROC74.fire(id, '狐火附骨', 'psn'); } catch (err) { Dbg.err(err); }
      return out;
    }, Res65);
  }
  // 趁熱打鐵：甲殼被敲碎的那一下
  if (E.emit) {
    const em0 = E.emit;
    E.emit = function (k) {
      const out = em0.apply(this, arguments);
      try { const b = E.run && E.run.battle; if (k === 'break' && b && b.hot69 && b.hot69by && live()) PROC74.fire(b.hot69by, '趁熱打鐵', 'hot'); } catch (err) { Dbg.err(err); }
      return out;
    };
  }

  // ============================================================
  //  3. 敵人中毒發作：冒綠泡
  // ============================================================
  def('psn74', 0.9, 0.1, null, (g, e, p) => {
    const t = TG(e), a = 1 - seg(p, 0.6, 1);
    for (let k = 0; k < 6; k++) { const u = seg(p, k * 0.06, 0.6 + k * 0.06), x = t.x - 10 + RND(e, k) * 20, y = t.y + 4 - u * 22; if (u > 0 && u < 1) { ELL(g, x, y, 1.6 + (k % 2), 1.6 + (k % 2), '#70d050', 0.8 * a); P(g, x - 1, y - 1, 1, 1, '#d8ffb0', a); } }
    return {};
  });
  if (typeof Res65 !== 'undefined' && Res65.tick) {
    const tk0 = Layers.below('Res65.tick', 'v74fx', Res65);
    Layers.add('Res65.tick', 'v74fx', function (b, r) {
      const L = [];
      try { if (b && live()) for (const x of [b, ...(b.adds || [])]) if (x && x.psn65 && x.hp > 0 && !x.fled) L.push(E.foePos(x)); } catch (err) { Dbg.err(err); }
      const out = tk0.apply(this, arguments);
      for (const pos of L) { E.sfx.push({ k: 'psn74', t: 0, d: 0, life: 0.9, from: pos, to: [pos], party: [], seed: (typeof RP66 !== 'undefined' && RP66.native ? RP66.native.call(Math) : Math.random()) * 1000, fired: {} }); if (E.sfx.length > 16) E.sfx.shift(); }
      return out;
    }, Res65);
  }

  // ============================================================
  //  4. 殺招
  // ============================================================
  if (typeof KILL72 === 'undefined') return;
  const K = KILL72;
  // 每隻頭目的顏色：[主色, 亮色, 粒子]
  const KC = {
    lavagolem: ['#ff5020', '#ffc060', ['#ff5020', '#ffb040', '#fff0a0']],
    zombieking: ['#70d070', '#d8ffb0', ['#70d070', '#3a8a4a', '#d8ffb0']],
    blackfox: ['#a070ff', '#e0d0ff', ['#a070ff', '#5030a0', '#ffffff']],
    colossus: ['#f0c060', '#ffffff', ['#f0c060', '#c8d0d8', '#ffffff']],
    swordsoul: ['#a8c8ff', '#ffffff', ['#a8c8ff', '#e0e8ff', '#ffffff']],
    skywolf: ['#90a8ff', '#f0f0ff', ['#90a8ff', '#f0f0ff', '#ff6060']],
    halberdsoul: ['#ff4030', '#ffd060', ['#ff4030', '#ff9030', '#ffe080']],
    xiadragon: ['#50a8ff', '#f8b0c0', ['#50a8ff', '#d8f4ff', '#f8b0c0']],
  };
  const kc = (id) => KC[id] || ['#ff4040', '#ffd060', ['#ff4040', '#ffd060', '#ffffff']];
  const bossOf = () => { const r = E.run; return r && r.battle && r.battle.boss ? r.battle : null; };

  // 蓄勢中：每一格畫面都畫在頭目身上
  const aura = (g, T) => {
    const b = bossOf(); if (!b || !live()) return;
    const c = b.k72 && b.k72.cur; if (!c || !(c.left > 0) || !(b.hp > 0)) return;
    const t = K.def(b); if (!t) return;
    const pos = E.foePos(b), h = pos.h || 60, [c1, c2] = kc(b.id), tt = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const pulse = 0.5 + 0.5 * Math.sin(tt * 6);
    g.save();
    try {
    // 腳下的殺陣
    RING(g, pos.x, GY, h * 0.55 + 4 * pulse, 1.6, c1, 0.55, 0.22);
    RING(g, pos.x, GY, h * 0.4, 1, c2, 0.35 + 0.3 * pulse, 0.22);
    for (let i = 0; i < 12; i++) { const an = tt * 0.8 + i * PI / 6; P(g, pos.x + Math.cos(an) * h * 0.55 - 1, GY + Math.sin(an) * h * 0.55 * 0.22 - 1, 2, 2, c2, 0.6); }
    LIT(g, () => GLOW(g, pos.x, pos.y, h * 0.42 + 6 * pulse, c1, 0.18 + 0.12 * pulse));
    // 往上收的氣
    for (let k = 0; k < 10; k++) {
      const u = (tt * 0.7 + k * 0.1) % 1, an = k * 2.4;
      const x = pos.x + Math.cos(an) * h * 0.5 * (1 - u), y = pos.y + h * 0.4 - u * h * 0.9;
      P(g, x, y, 2, 2, k % 2 ? c1 : c2, 0.75 * (1 - u));
    }
    // 各自的樣子
    if (b.id === 'lavagolem') {
      for (let k = 0; k < 6; k++) { const u = (tt * 1.3 + k / 6) % 1; P(g, pos.x - h * 0.35 + (k * 37 % 100) / 100 * h * 0.7, GY - 4 - u * h * 0.8, 2, 3, u < 0.5 ? '#ffd060' : '#ff5020', 1 - u); }
    } else if (b.id === 'zombieking') {
      try { for (const ad of E.liveAdds(b)) { if (!ad.k72) continue; const ap = E.foePos(ad); for (let k = 0; k < 5; k++) { const u = (tt * 0.9 + k / 5) % 1; P(g, lerp(ap.x, pos.x, u), lerp(ap.y, pos.y, u) - Math.sin(u * PI) * 12, 2, 2, '#9ae890', 0.8 * (1 - u * 0.5)); } } } catch (err) { Dbg.err(err); }
    } else if (b.id === 'blackfox' && c.ill > 0) {
      drawIllusions(g, b, c.ill, tt);
    } else if (b.id === 'colossus') {
      FX.steam(g, pos.x - h * 0.25, pos.y - h * 0.3, (tt * 0.8) % 1, '#ffffff', 3); FX.steam(g, pos.x + h * 0.25, pos.y - h * 0.25, (tt * 0.8 + 0.5) % 1, '#ffffff', 3);
      for (let i = 0; i < (c.plate || 0) && i < 6; i++) { const an = tt * 1.5 + i * PI / 3; P(g, pos.x + Math.cos(an) * h * 0.38 - 2, pos.y + Math.sin(an) * h * 0.3 - 2, 4, 4, '#e0b060', 0.85); P(g, pos.x + Math.cos(an) * h * 0.38 - 1, pos.y + Math.sin(an) * h * 0.3 - 1, 1, 1, '#fff0b0', 0.9); }
    } else if (b.id === 'swordsoul') {
      for (let i = 0; i < 8; i++) { const an = tt * 0.9 + i * PI / 4, r0 = h * 0.42, r1 = h * 0.6; LIT(g, () => LINE(g, pos.x + Math.cos(an) * r0, pos.y + Math.sin(an) * r0 * 0.8, pos.x + Math.cos(an) * r1, pos.y + Math.sin(an) * r1 * 0.8, 1.6, '#d8e8ff', 0.75)); }
    } else if (b.id === 'skywolf') {
      ELL(g, pos.x + h * 0.1, 28, 9, 9, '#f0f0ff', 0.55 + 0.25 * pulse); ELL(g, pos.x + h * 0.1 + 4, 26, 7, 8, '#20203a', 0.5 * (1 - (c.left || 1) / ((t.rounds || 2) + 1)));
      for (const id of c.mark || []) {
        const m = E.memPos(id), ry = m.y - 42, sc = 7 + 2 * pulse;
        RING(g, m.x, ry, sc, 1.2, '#ff4040', 0.9);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) LINE(g, m.x + dx * (sc - 3), ry + dy * (sc - 3), m.x + dx * (sc + 3), ry + dy * (sc + 3), 1.2, '#ff4040', 0.9);
        P(g, m.x - 1, ry - 1, 2, 2, '#ffffff', 0.9);
      }
    } else if (b.id === 'xiadragon') {
      const lvl = 4 + (c.held || 0) * 4 + 2 * Math.sin(tt * 3);
      g.globalAlpha = 0.22; g.fillStyle = '#3890e0'; g.beginPath(); g.moveTo(0, 180);
      for (let x = 0; x <= 320; x += 4) g.lineTo(x, GY + 6 - lvl - FX.sea(x, tt * 1.3) * 3);
      g.lineTo(320, 180); g.closePath(); g.fill();
      for (let x = 0; x <= 320; x += 2) { const v = FX.sea(x, tt * 1.3); if (v > 0.15) P(g, x, GY + 5 - lvl - v * 3, 2, v > 0.6 ? 2 : 1, '#d8f4ff', 0.3 + v * 0.4); }
    }
    } finally { g.restore(); }
  };
  // 玄尾妖狐的幻影：本體的半透明複本，左右各一
  const drawIllusions = (g, b, n, tt) => {
    try {
      const d = ENEMIES[b.id] || {};
      const L57 = !d.look && typeof BOSS57 !== 'undefined' ? BOSS57.get(b.id) : null;
      const pos = E.foePos(b), w = L57 ? L57.w : pos.h;
      const spr = E.enemySprite(b.id, L57 ? L57.s : w / 2); if (!spr) return;
      const x0 = (L57 ? L57.x : 240) - w / 2, foot = L57 ? L57.foot : 166, sc = 0.82, ww = w * sc;
      const offs = [-w * 0.42, w * 0.3].slice(0, n);
      offs.forEach((dx, i) => {
        const fl = 0.4 + 0.12 * Math.sin(tt * 7 + i * 2.1);
        const x = x0 + w / 2 + dx - ww / 2 + Math.sin(tt * 2 + i) * 3, y = foot - ww;
        LIT(g, () => GLOW(g, x + ww / 2, y + ww / 2, ww * 0.35, '#a070ff', 0.25));
        g.globalAlpha = fl; g.imageSmoothingEnabled = false;
        const q = typeof MonArt !== 'undefined' && MonArt.padRect ? MonArt.padRect(spr, Math.round(x), Math.round(y), ww, ww) : [Math.round(x), Math.round(y), ww, ww];
        g.drawImage(spr, 0, 0, spr.width, spr.height, q[0], q[1], q[2], q[3]);
      });
      g.globalAlpha = 1;
    } catch (err) { Dbg.err(err); }
  };
  const df0 = Layers.below('Explore.drawFx', 'v74fx', E);
  Layers.add('Explore.drawFx', 'v74fx', function (g) {
    try { aura(g); } catch (err) { Dbg.err(err); }
    return df0.apply(this, arguments);
  }, E);

  // 打出來：「殺」字印 → 衝擊往隊伍掃過去
  const sealFont = '12px "Cubic 11", "Noto Sans TC", sans-serif';
  def('kill74', 1.4, 0.32, null, (g, e, p, imp) => {
    const b = e.from, [c1, c2, parts] = e.col, a = 1 - seg(p, 0.85, 1);
    DARK(g, 0.42 * seg(p, 0, 0.15) * (1 - seg(p, 0.6, 0.95)));
    // 印
    const st = seg(p, 0.04, 0.2), sc = lerp(2.6, 1, OUT(st)), sa = st * (1 - seg(p, 0.7, 0.95));
    if (st > 0) {
      const sx = b.x, sy = Math.max(30, b.y - (b.h || 60) * 0.55 - 6), half = 9 * sc;
      g.save(); g.translate(sx, sy); g.rotate(-0.08);
      g.globalAlpha = CL(sa); g.fillStyle = '#c81e1e'; g.fillRect(-half, -half, half * 2, half * 2);
      g.fillStyle = '#7a0c0c'; g.fillRect(-half, half - 2 * sc, half * 2, 2 * sc);
      g.strokeStyle = '#ffd0a0'; g.lineWidth = Math.max(1, sc * 0.8); g.strokeRect(-half + 2 * sc, -half + 2 * sc, half * 2 - 4 * sc, half * 2 - 4 * sc);
      g.fillStyle = '#fff4e0'; g.font = sealFont.replace('12px', Math.round(12 * sc) + 'px'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('殺', 0, 1);
      g.restore();
      AT(e, p, 0.2, 'stamp', () => { SHAKE(0.35); BURST(sx, sy, 12, ['#ff4030', '#ffd0a0', '#ffffff'], 70, 0.4); });
    }
    SAT(e, p, 0.18, 'x_seal'); SAT(e, p, imp, 'x_boomdeep');
    // 衝擊
    const q = seg(p, imp, 0.85);
    if (q > 0) {
      const tx = e.aoe ? Math.min(...e.party.map(m => m.x)) - 20 : (e.tg || PMID(e)).x;
      const x = lerp(b.x, tx, OUT(q));
      if (e.aoe) {
        LIT(g, () => { g.globalAlpha = 0.5 * (1 - q); g.fillStyle = c1; g.fillRect(Math.min(x, b.x), GY - 30, Math.abs(b.x - x), 30); });
        LINE(g, x, GY - 34, x, GY + 2, 3 * (1 - q) + 1, c2, (1 - q) * a);
      } else {
        LIT(g, () => { LINE(g, b.x, b.y, x, lerp(b.y, (e.tg || PMID(e)).y - 8, OUT(q)), 6 * (1 - q) + 1, c1, 0.8 * (1 - q)); LINE(g, b.x, b.y, x, lerp(b.y, (e.tg || PMID(e)).y - 8, OUT(q)), 2, c2, 1 - q); });
      }
      RING(g, b.x, GY, 10 + q * 120, 3 * (1 - q) + 0.6, c1, (1 - q) * a, 0.22);
    }
    AT(e, p, imp, 'hit', () => {
      SHAKE(0.6);
      for (let k = 0; k < 20; k++) SPK(b.x + (RND(e, k) - 0.5) * 30, b.y + (RND(e, k + 5) - 0.5) * 30, -40 - RND(e, k + 9) * 140, -60 + RND(e, k + 2) * 80, 120, 0.7, parts[k % parts.length], 2);
    });
    return { flash: p >= imp && p < imp + 0.05 ? 0.35 : 0 };
  });
  // 被破解：殺陣碎開
  def('break74', 1.0, 0.1, null, (g, e, p) => {
    const b = e.from, [c1, c2] = e.col, a = 1 - seg(p, 0.5, 1), h = b.h || 60;
    for (let i = 0; i < 12; i++) {
      const an = i * PI / 6 + RND(e, i), d = h * 0.5 + OUT(p) * 40, x = b.x + Math.cos(an) * d, y = GY + Math.sin(an) * d * 0.22 - p * 30 * RND(e, i + 4);
      P(g, x - 1, y - 1, 3, 2, i % 2 ? c1 : '#ffe070', a);
    }
    RING(g, b.x, b.y, 8 + p * h * 0.7, 2.4 * a + 0.4, '#ffe070', a);
    STAR(g, b.x, b.y, 14 * (1 - p) + 2, '#ffffff', a);
    AT(e, p, 0.02, 'b', () => { SHAKE(0.3); BURST(b.x, b.y, 18, ['#ffe070', '#ffffff', c2], 90, 0.5); if (E.floatEnemy) E.floatEnemy('破！', '#ffe070'); });
    SAT(e, p, 0.02, 'armor_break');
    return { flash: p < 0.05 ? 0.25 : 0 };
  });
  // 畫戟戰魂站起來：戰魂火柱，一把畫戟的影子立起來
  def('rise74', 1.5, 0.4, null, (g, e, p) => {
    const b = e.from, h = b.h || 70, a = 1 - seg(p, 0.8, 1), u = OUT(seg(p, 0, 0.5));
    DARK(g, 0.3 * seg(p, 0, 0.2) * (1 - seg(p, 0.6, 0.95)));
    LIT(g, () => { LINE(g, b.x, GY, b.x, GY - h * 1.3 * u, 18 * a, '#ff4030', 0.35); LINE(g, b.x, GY, b.x, GY - h * 1.2 * u, 6 * a, '#ffd060', 0.6); GLOW(g, b.x, b.y, h * 0.5, '#ff4030', 0.4 * a); });
    for (let k = 0; k < 14; k++) { const v = (p * 1.6 + k / 14) % 1; P(g, b.x - 14 + (k * 53 % 28), GY - v * h * 1.2, 2, 3, v < 0.5 ? '#ffd060' : '#ff4030', (1 - v) * a); }
    const hy = GY - h * 1.1 * u;
    LINE(g, b.x + 16, GY, b.x + 16, hy, 2, '#2a1418', 0.7 * a); P(g, b.x + 13, hy, 7, 3, '#c8c8d8', 0.8 * a); P(g, b.x + 18, hy + 3, 4, 6, '#c8c8d8', 0.7 * a);
    SAT(e, p, 0.05, 'x_war'); SAT(e, p, 0.3, 'x_rise');
    AT(e, p, 0.4, 'r', () => { SHAKE(0.4); BURST(b.x, b.y, 20, ['#ff4030', '#ffd060', '#ffffff'], 90, 0.6); });
    return {};
  });
  const push = (k, b, extra) => {
    if (!live() || !b) return;
    let from; try { from = E.foePos(b); } catch (err) { return; }
    const r = E.run;
    E.sfx.push(Object.assign({ k, t: 0, d: 0, life: VFX_LIFE[k] || 1, from, to: [], party: r.party.map(p => E.memPos(p)), col: kc(b.id), seed: (typeof RP66 !== 'undefined' && RP66.native ? RP66.native.call(Math) : Math.random()) * 1000, fired: {} }, extra || {}));
    if (E.sfx.length > 16) E.sfx.shift();
  };
  for (const id in K.T) {
    const t = K.T[id];
    if (t.release && !t._v74) {
      const rl0 = t.release; t._v74 = true;
      t.release = function (b, r, c) {
        let tg = null;
        try { const m = (c && c.mark && c.mark[0]) || (t.pick && t.pick(r)) || null; if (m) tg = E.memPos(m); } catch (err) { Dbg.err(err); }
        push('kill74', b, { aoe: !!t.aoe || id === 'zombieking' || id === 'colossus', tg });
        return rl0.apply(this, arguments);
      };
    }
    if (t.revive && !t._v74r) {
      const rv0 = t.revive; t._v74r = true;
      t.revive = function (b) { const ok = rv0.apply(this, arguments); if (ok) push('rise74', b); return ok; };
    }
  }
  const br0 = K.broke;
  K.broke = function (b) { push('break74', b); return br0.apply(this, arguments); };
})();

;
// ===== [v79finish.js] 最後一擊慢動作和「擊敗」字樣，對手倒下時的台詞浮到字的上面 =====
// ============================================================
//  v79：打王、比武的最後一擊
//  ・最後一擊打中之後畫面放慢：顏色褪掉、四周變暗、上下出現黑邊、集中線，
//    鏡頭慢慢往對手身上靠，對手身上聚起一團金光
//  ・慢動作結束：一道劍光把畫面斜斜劈開再合上，畫面重重震幾下、衝擊波散開，對手才倒下
//    （手機有震動功能的話也會震一下）
//  ・倒下之後跳出仙俠風的「擊敗」：墨痕一掃、金字砸下、蓋上「雲來」朱印，底下寫對手的名字
//  ・字還在的時候，劇情對話、戰利品頁、比武結算的對話都先等著；點畫面可以跳過
//  ・學會新招式、成就、小提示不在擊敗的當下跳：打王等戰利品頁收下（Win55），比武等比武後的對話全部說完，
//    一般戰鬥等怪物倒地（至少一秒）、打完接的對話也說完
//  ・無頭模擬、快轉（r.fast）、圖鑑重播都不放
//  ・比武要把對面全部打倒才算贏（v78ko）：主將先倒下時不放，等最後一個人倒下才放，鏡頭對準他
//  ・v82：對手倒下時頭上的台詞原本會被「擊敗」的墨痕和金字蓋住，現在改放到最上層，
//    先在頭上冒出來，「擊敗」跳出來的同時往上浮到字的上面，跟著字一起收掉（Fin79.grab／say）
//  （載入順序：放在最後；load＋250ms 才包，包在 Win55（＋120ms）的外面、v66 重播（＋400ms）的裡面）
// ============================================================
const Fin79 = {
  SLOW: 1.4,      // 慢動作幾秒（現實時間）
  RATE: 0.12,     // 慢動作時畫面時間走多快
  SHAKE: 0.85,    // 劈開＋震動幾秒
  TEXT_AT: 0.3,   // 震動開始後多久跳字（有自己倒下動作的首領，等動作演到差不多才跳，End249.left）
  TEXT: 2.4,      // 字停多久
  cur: null,      // 正在放的收尾（流程用）
  vis: null,      // 正在畫的收尾（畫面用；跳過字之後震動照樣畫完）
  gate: null,     // 字還在時，等著放的對話、戰利品頁
  buf: null,
  lastAdd: null,  // 最後倒下的同伴／小兵 { a, b }

  live(r, b) {
    return !!(r && b && (b.boss || r.arena) && !Explore.headless && !r.fast && typeof document !== 'undefined' && document.body);
  },
  spd() { return typeof G !== 'undefined' && G && G.exSpeed === 2 ? 0.7 : 1; },
  snd(name, delay) { try { if (typeof Sfx !== 'undefined' && Sfx.play) Sfx.play(name, delay); } catch (e) { Dbg.err(e); } },
  clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },
  ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); },
  out(x) { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) * (1 - x) * (1 - x); },
  esc(t) { return typeof U !== 'undefined' && U.esc ? U.esc(String(t)) : String(t); },

  // ---------- 流程 ----------
  start(w0, self, args, r, b) {
    // 鏡頭對準最後倒下的人：比武主將先躺下、最後一擊落在同伴身上時（v78ko），對準那位同伴
    const la = Fin79.lastAdd, tg = r.arena && r.down78 && la && la.b === b && la.a ? la.a : b;
    let p = null;
    try { p = Explore.foePos(tg); } catch (e) { p = null; }
    p = p || { x: 240, y: 110 };
    const F = {
      r, b, w0, self, args, t0: performance.now(), slow: Fin79.SLOW * Fin79.spd(),
      fx: Fin79.clamp(Math.round(p.x), 60, 290), fy: Fin79.clamp(Math.round(p.y), 56, 132),
      name: b.name || '', struck: false, timers: [], el: null, box: null,
    };
    Fin79.cur = Fin79.vis = F;
    Explore.slowmo = 0; Explore.hitStop = 0;
    const d = document.createElement('div');
    d.id = 'fin79';
    d.addEventListener('click', () => Fin79.skip());
    d.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    document.body.appendChild(d);
    F.el = d;
    Fin79.snd('x_rumble');
    Fin79.snd('x_rise', Math.max(0, F.slow - 0.42));
    End249.ready(tg);   // v249：慢動作的時候先把倒下的動作準備好
    F.timers.push(setTimeout(() => Fin79.strike(F), F.slow * 1000));
    F.safe = setTimeout(() => Fin79.end(F), (F.slow + 8) * 1000);   // 保險：怎樣都會收掉，不會卡住畫面
  },
  // 慢動作結束：劈開、震動、對手倒下
  strike(F) {
    if (F.struck || Fin79.cur !== F) return;
    F.struck = true; F.ts = performance.now();
    F.timers.forEach(clearTimeout); F.timers = [];
    const { r, b } = F;
    if (!(Explore.run === r && r.battle === b && !r.over)) { Fin79.end(F); return; }   // 場面已經換了：原本的收尾不能再跑
    Fin79.gate = Fin79.gate || [];
    try { F.w0.apply(F.self, F.args); } catch (e) { console.error(e); }
    F.textAt = Math.max(Fin79.TEXT_AT, End249.left());
    try { Fin79.grab(F); } catch (e) { console.error(e); }   // 倒下時說的話：搬到最上層，不讓「擊敗」蓋住
    Explore.shake = 0;
    Explore.flashT = 0.34; Explore.flashC = '255,248,225';
    try {
      Explore.burst(F.fx, F.fy, 36, ['#ffffff', '#fff0b0', '#ffd060', '#ff9a40'], 130, 0.85);
      Explore.burst(F.fx, F.fy, 14, ['#ffffff', '#e8f4ff'], 200, 0.4);
    } catch (e) { Dbg.err(e); }
    Fin79.snd('x_goldboom');
    Fin79.snd('x_slash');
    try { const ua = navigator.userActivation; if (navigator.vibrate && !(ua && !ua.hasBeenActive)) navigator.vibrate([70, 40, 150]); } catch (e) { Dbg.err(e); }   // 手機震一下（還沒點過畫面時瀏覽器不准震）
    const sw = document.getElementById('stage-wrap');
    if (sw) { sw.classList.remove('shk79'); void sw.offsetWidth; sw.classList.add('shk79'); setTimeout(() => sw.classList.remove('shk79'), 650); }
    F.timers.push(setTimeout(() => Fin79.text(F), F.textAt * 1000));
  },
  // 跳出「擊敗」
  text(F) {
    if (Fin79.cur !== F || !F.el || F.box) return;
    const cv = document.getElementById('scene');
    const R = cv ? cv.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerWidth * 9 / 16 };
    const box = document.createElement('div');
    box.className = 'f79-box';
    box.style.cssText = `left:${R.left}px;top:${R.top}px;width:${R.width}px;height:${R.height}px;--w:${R.width}px`;
    box.innerHTML = Fin79.html(F, R.width);
    F.el.appendChild(box);
    F.box = box;
    Fin79.snd('x_brush');
    Fin79.snd('drum', 0.14);
    Fin79.snd('drum', 0.3);
    Fin79.snd('x_seal', 0.68);
    if (End249.on()) Fin79.snd('boss_won', 0.2);
    F.timers.push(setTimeout(() => Fin79.fade(F), Fin79.TEXT * 1000));
  },
  fade(F, quick) {
    if (Fin79.cur !== F || F.fading) return;
    F.fading = true;
    if (F.box) F.box.classList.add(quick ? 'out-q' : 'out');
    if (F.say) F.say.classList.add(quick ? 'out-q' : 'out');
    F.timers.push(setTimeout(() => Fin79.end(F), quick ? 200 : 380));
  },
  end(F) {
    if (Fin79.cur !== F) return;
    if (!F.struck) { Fin79.strike(F); if (Fin79.cur !== F) return; }
    F.timers.forEach(clearTimeout); F.timers = [];
    clearTimeout(F.safe);
    Fin79.cur = null;
    if (F.el) F.el.remove();
    F.el = F.box = F.say = null;
    Fin79.release();
  },
  release() {
    const q = Fin79.gate; Fin79.gate = null;
    if (q) q.forEach((fn) => { try { fn(); } catch (e) { console.error(e); } });
  },
  // 點畫面：慢動作中就直接劈下去；倒下的動作還在演就跳到出字的時候（剛劈下去那一下連點的不算）；字出來了就收掉，地上停在演完的樣子
  skip() {
    const F = Fin79.cur;
    if (!F) return;
    if (!F.struck) return Fin79.strike(F);
    if (F.box) { End249.skip(true); return Fin79.fade(F, true); }
    const at = (performance.now() - F.ts) / 1000;
    if (at < 0.4 || !End249.on()) return;
    End249.skip(); F.textAt = at;
    if (F.say) Fin79.say(F, F.say.textContent, F.say.classList.contains('mood'));
    Fin79.text(F);
  },

  // ---------- v82：對手的台詞浮到「擊敗」上面 ----------
  // 頭上的台詞原本畫在戰鬥畫面那一層（#speech-layer），剛好落在墨痕和金字的位置。
  // 劈開之後，對手頭上的台詞（等著冒的、已經冒出來的）都收過來，改由 say 放在收尾的最上層。
  // 劈開的當下收一次，之後每一格畫面（UI.syncSpeech 之前）再收一次，晚到的台詞也不會漏。
  grab(F) {
    const A = Explore.monAnchor;
    if (!A || !F.el || Fin79.cur !== F || Explore.run !== F.r) return;
    let q = null;
    const Q = Explore.speechQ;
    if (Q) for (let i = Q.length - 1; i >= 0; i--) if (Q[i] && Q[i].m === A) { if (!q) q = Q[i]; Q.splice(i, 1); }   // 同一個人說了好幾句：留最後一句
    const S = typeof UI !== 'undefined' && Array.isArray(UI.speech) ? UI.speech : null, k = S ? S.findIndex((s) => s.m === A) : -1;
    if (k >= 0) {
      const s = S[k];
      if (!q && !F.say && performance.now() < s.until) q = { text: s.el.textContent, cls: s.el.className, shown: true };
      s.el.remove(); S.splice(k, 1);
    }
    if (!q || !q.text) return;
    const t = q.shown || typeof Gender === 'undefined' ? q.text : Gender.tx(q.text, 'npc');   // 跟 UI.syncSpeech 一樣經過 Gender.tx
    Fin79.say(F, String(t), /\bmood\b/.test(q.cls || ''));
  },
  say(F, text, mood) {
    if (!F.el) return;
    const cv = document.getElementById('scene');
    const R = cv ? cv.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerWidth * 9 / 16 };
    const W = R.width, H = R.height, A = Explore.monAnchor || {};
    const ax = Number.isFinite(A.x) ? A.x : F.fx, ay = Number.isFinite(A.y) ? A.y : F.fy - 30;
    const fs = Math.max(11, Math.min(17, W / 30));
    const now = performance.now(), riseAt = F.ts + F.textAt * 1000, RISE = 550;
    let el = F.say;
    const risen = !!el && now > riseAt + RISE;   // 已經浮上去之後又說了一句：留在上面換字就好
    if (!el) { el = document.createElement('div'); F.el.appendChild(el); F.say = el; }
    el.className = 'f79-say' + (mood ? ' mood' : '');
    el.textContent = text;
    el.style.fontSize = fs + 'px';
    el.style.maxWidth = Math.round(Math.min(W * 0.62, fs * 14)) + 'px';
    el.style.left = Math.round(R.left + Fin79.clamp(ax / 320 * W, W * 0.12, W * 0.88)) + 'px';
    // 從頭上冒出來；「擊敗」的墨痕從畫面 25% 開始，浮到 21% 停住（台詞太高就貼著視窗上緣往下放）
    const y0 = R.top + ay / 180 * H, h = el.offsetHeight + 8;
    const y1 = Math.min(y0, Math.max(R.top + H * 0.21, h + 4));
    el.style.top = Math.round(y1) + 'px';
    el.style.setProperty('--dy', (risen ? 0 : Math.round(y0 - y1)) + 'px');
    el.style.setProperty('--wait', (Math.max(0, riseAt - now) / 1000).toFixed(2) + 's');
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';   // 換字時重新冒一次
  },

  // ---------- 比武：學會新招式、成就、小提示等對話說完才跳 ----------
  // 打王時 Win55 會收到戰利品頁看完；比武原本沒有收，結算一出來學招的大框就蓋上來。
  // 這裡從比武結算那一刻收著（用 v42fall 的那一套），比武後的對話全部說完（Arena.finish 的最後）才放出來。
  aHeld: false, aSafe: null,
  arenaHold() {
    if (typeof Fall42 === 'undefined' || Fin79.aHeld) return;
    Fall42.hold++; Fin79.aHeld = true;
    Fin79.aSafe = setTimeout(() => Fin79.arenaRelease(), 120000);   // 萬一卡住，兩分鐘後照樣放出來
  },
  arenaRelease() {
    if (!Fin79.aHeld) return;
    Fin79.aHeld = false; clearTimeout(Fin79.aSafe);
    Fall42.hold = Math.max(0, Fall42.hold - 1);
    if (!Fall42.hold) Fall42.release();
  },

  // ---------- 一般戰鬥：怪物倒地、打完接的對話說完，才跳學會新招式、成就、小提示 ----------
  BEAT: 1.0,      // 怪物倒地後至少等幾秒
  nHeld: 0,
  normalHold() {
    if (typeof Fall42 === 'undefined' || Explore.headless || typeof document === 'undefined') return;
    Fall42.hold++; Fin79.nHeld++;
    const t0 = performance.now();
    const tick = () => {
      if (!Fin79.nHeld) return;
      const dt = performance.now() - t0;
      // 對話還開著就再等（萬一卡住，兩分鐘後照樣放出來）
      if (dt < 120000 && (dt < Fin79.BEAT * 1000 || (typeof UI !== 'undefined' && UI.dlg))) { setTimeout(tick, 150); return; }
      Fin79.normalRelease();
    };
    setTimeout(tick, Fin79.BEAT * 1000);
  },
  normalRelease() {
    if (!Fin79.nHeld) return;
    Fin79.nHeld--;
    Fall42.hold = Math.max(0, Fall42.hold - 1);
    if (!Fall42.hold) Fall42.release();
  },

  // ---------- 字 ----------
  html(F, w) {
    const ch = (c, i) => `<span class="f79-c" style="--i:${i}"><i class="o">${c}</i><i class="f">${c}</i></span>`;
    let motes = '';
    for (let i = 0; i < 14; i++) {
      const x = 18 + Math.random() * 64, y = 30 + Math.random() * 40;
      motes += `<i class="f79-m" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--dx:${Math.round((Math.random() * 0.12 - 0.06) * w)}px;--dy:${Math.round((-0.05 - Math.random() * 0.1) * w)}px;animation-delay:${(0.35 + Math.random() * 0.6).toFixed(2)}s"></i>`;
    }
    return `<div class="f79-ink"><svg viewBox="0 0 600 150" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <filter id="f79rough" x="-4%" y="-25%" width="108%" height="150%"><feTurbulence type="fractalNoise" baseFrequency="0.03 0.14" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="16"/></filter>
          <linearGradient id="f79ink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1812"/><stop offset=".45" stop-color="#0b0705"/><stop offset="1" stop-color="#22100b"/></linearGradient>
        </defs>
        <g filter="url(#f79rough)">
          <path fill="url(#f79ink)" d="M10 80 C40 54 92 36 160 33 C262 28 382 31 470 35 C522 37 560 42 590 52 L582 60 L596 69 L578 76 L592 88 L574 94 C540 102 510 106 470 107 C382 111 262 113 160 109 C100 106 52 101 10 80 Z"/>
          <g fill="none" stroke="#0b0705" stroke-linecap="round" opacity=".8">
            <path d="M462 43 L598 39" stroke-width="5"/><path d="M470 57 L606 58" stroke-width="3"/>
            <path d="M466 84 L600 88" stroke-width="4"/><path d="M458 98 L586 103" stroke-width="3"/>
            <path d="M30 70 L4 66" stroke-width="3"/>
          </g>
        </g>
      </svg></div>
      <div class="f79-slash"></div>
      <div class="f79-word">${ch('擊', 0)}${ch('敗', 1)}<span class="f79-seal"><b>雲來</b></span></div>
      ${F.name ? `<div class="f79-name"><span>${Fin79.esc(F.name)}</span></div>` : ''}
      ${motes}`;
  },

  // ---------- 畫面 ----------
  buffer() {
    if (!Fin79.buf) { Fin79.buf = document.createElement('canvas'); Fin79.buf.width = 320; Fin79.buf.height = 180; }
    return Fin79.buf;
  },
  // 集中線：從畫面邊緣尖尖地指向對手，每 70 毫秒換一組
  rays(g, F, a) {
    let s = Math.floor(performance.now() / 70) * 7919 % 233280;
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    g.fillStyle = `rgba(255,255,255,${0.2 * a})`;
    for (let i = 0; i < 36; i++) {
      const an = rnd() * Math.PI * 2, r0 = 62 + rnd() * 46, r1 = 360, w = 1 + rnd() * 2.6;
      const c = Math.cos(an), sn = Math.sin(an);
      g.beginPath();
      g.moveTo(F.fx + c * r0, F.fy + sn * r0);
      g.lineTo(F.fx + c * r1 - sn * w, F.fy + sn * r1 + c * w);
      g.lineTo(F.fx + c * r1 + sn * w, F.fy + sn * r1 - c * w);
      g.closePath(); g.fill();
    }
  },
  // 對手身上聚起的金光：光點往中間收
  gather(g, F, t, a) {
    g.globalCompositeOperation = 'lighter';
    const R = 9 + 3 * Math.sin(t * 9) + 10 * Math.min(1, t / F.slow);
    Entry201.glow(g, F.fx, F.fy, R * 2.2, '255,180,64', 0.4 * a); Entry201.glow(g, F.fx, F.fy, R * 1.1, '255,240,190', 0.26 * a);
    for (let i = 0; i < 18; i++) {
      const ph = (t * 0.9 + i / 18) % 1, an = i * 2.39996 + Math.floor(t * 0.9 + i / 18) * 1.3, d = 96 * (1 - ph);
      g.fillStyle = i % 3 ? `rgba(255,220,120,${a * ph})` : `rgba(255,255,255,${a * ph})`;
      g.fillRect(Math.round(F.fx + Math.cos(an) * d) - 1, Math.round(F.fy + Math.sin(an) * d * 0.8) - 1, 2, 2);
    }
    g.globalCompositeOperation = 'source-over';
  },
  post(g, F) { Hard201.run(g, () => Fin79.paint(g, F)); },   // v201：集中線、劍光、衝擊波都對齊格子
  paint(g, F) {
    const W = 320, H = 180, now = performance.now();
    const buf = Fin79.buffer(), bg = buf.getContext('2d');
    bg.imageSmoothingEnabled = false;
    bg.clearRect(0, 0, W, H); bg.drawImage(g.canvas, 0, 0);
    g.save();
    try {   // v172：中間不管哪裡出錯或提早結束，最外面這一層一定還原
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
    if (!F.struck) {
      // ——— 慢動作 ———
      const t = (now - F.t0) / 1000, a = Fin79.ease(t / 0.3);
      const z = 1 + 0.1 * Fin79.out(t / F.slow);
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      g.translate(F.fx, F.fy); g.scale(z, z); g.translate(-F.fx, -F.fy);
      g.drawImage(buf, 0, 0);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'saturation';
      g.fillStyle = `rgba(128,128,128,${0.8 * a})`; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = `rgba(12,16,32,${0.24 * a})`; g.fillRect(0, 0, W, H);
      const vg = g.createRadialGradient(F.fx, F.fy, 26, F.fx, F.fy, 250);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.72 * a})`);
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      Fin79.rays(g, F, a);
      Fin79.gather(g, F, t, a);
      const lb = Math.round(16 * a);
      g.fillStyle = '#000'; g.fillRect(0, 0, W, lb); g.fillRect(0, H - lb, W, lb);
    } else {
      // ——— 劈開、震動 ———
      const ts = (now - F.ts) / 1000, u = ts / Fin79.SHAKE;
      if (u >= 1) { Fin79.vis = null; return; }
      const z = 1 + 0.1 * (1 - Fin79.out(u / 0.22));
      const amp = 8 * (1 - u) * (1 - u);
      const sx = amp * Math.sin(ts * Math.PI * 2 * 14), sy = amp * 0.65 * Math.sin(ts * Math.PI * 2 * 19 + 1.3);
      const SP = 9, sp = u < 0.05 ? SP * u / 0.05 : u < 0.18 ? SP : u < 0.45 ? SP * Math.pow(1 - (u - 0.18) / 0.27, 2) : 0;
      const an = -0.4, dx = Math.cos(an), dy = Math.sin(an), nx = -dy, ny = dx, L = 900;
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      g.translate(Math.round(sx), Math.round(sy));
      g.translate(F.fx, F.fy); g.scale(z, z); g.translate(-F.fx, -F.fy);
      if (sp > 0.3) {
        for (const side of [-1, 1]) {
          g.save();
          g.beginPath();
          g.moveTo(F.fx - dx * L, F.fy - dy * L); g.lineTo(F.fx + dx * L, F.fy + dy * L);
          g.lineTo(F.fx + dx * L + nx * L * side, F.fy + dy * L + ny * L * side); g.lineTo(F.fx - dx * L + nx * L * side, F.fy - dy * L + ny * L * side);
          g.closePath(); g.clip();
          g.drawImage(buf, Math.round(dx * sp * side + nx * sp * 0.5 * side), Math.round(dy * sp * side + ny * sp * 0.5 * side));
          g.restore();
        }
      } else g.drawImage(buf, 0, 0);
      // 劍光
      const la = u < 0.5 ? 1 - u / 0.5 : 0;
      if (la > 0) {
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        g.strokeStyle = `rgba(255,214,130,${0.55 * la})`; g.lineWidth = 7 * la + 1;
        g.beginPath(); g.moveTo(F.fx - dx * L, F.fy - dy * L); g.lineTo(F.fx + dx * L, F.fy + dy * L); g.stroke();
        g.strokeStyle = `rgba(255,255,255,${la})`; g.lineWidth = 2.4 * la + 0.6;
        g.beginPath(); g.moveTo(F.fx - dx * L, F.fy - dy * L); g.lineTo(F.fx + dx * L, F.fy + dy * L); g.stroke();
        g.globalCompositeOperation = 'source-over';
      }
      // 衝擊波
      for (const [d0, k] of [[0, 1], [0.12, 0.6]]) {
        const v = (u - d0) / (1 - d0);
        if (v <= 0) continue;
        const rr = 8 + 250 * Fin79.out(v), ra = Math.pow(1 - v, 1.5) * k;
        g.strokeStyle = `rgba(255,242,205,${ra})`; g.lineWidth = 4 * (1 - v) + 0.6;
        g.beginPath(); g.ellipse(F.fx, F.fy, rr, rr * 0.62, 0, 0, Math.PI * 2); g.stroke();
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      const lb = Math.round(16 * (1 - Fin79.out(u / 0.4)));
      if (lb > 0) { g.fillStyle = '#000'; g.fillRect(0, 0, W, lb); g.fillRect(0, H - lb, W, lb); }
    }
    } finally { g.restore(); }
  },

  // ---------- 掛上去 ----------
  install() {
    if (typeof Explore === 'undefined' || Explore.win._fin79) return;
    const E = Explore;
    const w0 = Layers.below('Explore.win', 'v79finish', E);
    Layers.add('Explore.win', 'v79finish', function () {
      const r = E.run, b = r && r.battle;
      if (Fin79.cur && Fin79.cur.b === b && b) return;   // 已經在收尾了
      if (r && b && !b.boss && !r.arena) Fin79.normalHold();   // 一般戰鬥：通知等怪物倒地再跳
      if (!Fin79.live(r, b)) return w0.apply(this, arguments);
      if (r.arena && typeof ARENA_KO_ALL !== 'undefined' && ARENA_KO_ALL && E.liveAdds(b).length) return w0.apply(this, arguments);   // v78ko：比武要把對面全部打倒，主將先倒下還不算完

      Fin79.start(w0, this, arguments, r, b);
    }, E);
    E.win._fin79 = true;
    // 記下最後倒下的同伴／小兵（比武最後一擊落在同伴身上時，鏡頭要對準他）
    const ad0 = Layers.below('Explore.addDown', 'v79finish', E);
    if (ad0) Layers.add('Explore.addDown', 'v79finish', function (a) { const r = E.run; Fin79.lastAdd = { a, b: r && r.battle }; return ad0.apply(this, arguments); }, E);
    // 慢動作：畫面時間放慢
    const u0 = Layers.below('Explore.update', 'v79finish', E);
    Layers.add('Explore.update', 'v79finish', function (dt) {
      const F = Fin79.vis;
      if (F && !F.struck && F === Fin79.cur) { E.slowmo = 0; E.hitStop = 0; dt *= Fin79.RATE; }
      return u0.call(this, dt);
    }, E);
    // 畫完整個戰鬥畫面之後，再整張加工（鏡頭、褪色、劈開、震動）
    const d0 = Layers.below('Explore.draw', 'v79finish', E);
    Layers.add('Explore.draw', 'v79finish', function (g) {
      const out = d0.apply(this, arguments);
      const F = Fin79.vis;
      if (F && g && g.canvas) { try { Fin79.post(g, F); } catch (e) { Dbg.err(e, 'v79finish'); Fin79.vis = null; } }
      const C = Fin79.cur;   // v82：晚到的台詞也搬上來（主迴圈畫完戰鬥畫面才跑 UI.syncSpeech）
      if (C && C.struck) { try { Fin79.grab(C); } catch (e) { Dbg.err(e); } }
      return out;
    }, E);
    Object.keys(d0).forEach((k) => { if (!(k in E.draw)) E.draw[k] = d0[k]; });
    // 字還在的時候，對話、戰利品頁先等著
    const gate = (f0) => function () {
      if (Fin79.gate) { const self = this, a = arguments; Fin79.gate.push(() => f0.apply(self, a)); return; }
      return f0.apply(this, arguments);
    };
    Layers.wrap(UI, 'UI', 'dialog', 'v79finish', gate);
    Layers.wrap(Win55, 'Win55', 'page', 'v79finish', gate);
    // 比武：結算起收著通知，對話說完才放（勁敵的那段對話也說完）
    if (typeof Arena !== 'undefined' && Arena.end && Arena.finish) {
      const ae0 = Layers.below('Arena.end', 'v79finish', Arena);
      Layers.add('Arena.end', 'v79finish', function () {
        const r = E.run;
        if (r && r.arena && !r.over && !E.headless && typeof document !== 'undefined') Fin79.arenaHold();
        return ae0.apply(this, arguments);
      }, Arena);
      const af0 = Layers.below('Arena.finish', 'v79finish', Arena);
      Layers.add('Arena.finish', 'v79finish', function () {
        if (Fin79.aHeld) {
          const cb = Arena.onDone;
          Arena.onDone = function () { Arena.onDone = null; Fin79.arenaRelease(); if (cb) return cb.apply(this, arguments); };
        }
        return af0.apply(this, arguments);
      }, Arena);
    }
  },
};

// Win55 在 load＋120ms 才包 Explore.win，這裡排在它後面（包在它外面）；v66 重播在 load＋400ms 才包，會在這一層外面
if (typeof window !== 'undefined') Boot.onLoad(() => setTimeout(() => Fin79.install(), 250));
