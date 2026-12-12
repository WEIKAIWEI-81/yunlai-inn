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
      try { if (typeof Gender !== 'undefined') Gender.apply(G); } catch (e) { }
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
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x - 4, y - 1, 8, 2);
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
  const st0 = Game.showTitle;
  Game.showTitle = function () {
    const out = st0.apply(this, arguments);
    try { Title55.setup(); } catch (e) { console.error(e); Title55.on = false; }
    return out;
  };
  // 離開標題就停
  const ri0 = Game.refreshIdle;
  Game.refreshIdle = function () {
    if (this.phase === 'title' && Title55.on) { this.idleWorkers = Title55.list; return; }
    if (this.phase !== 'title') Title55.on = false;
    return ri0.apply(this, arguments);
  };
})();
window.addEventListener('load', () => {
  // 這時候其他檔案的包裝都已經掛好，這一層在最外面
  if (typeof Game !== 'undefined' && Game.refreshIdle) {
    const ri1 = Game.refreshIdle;
    Game.refreshIdle = function () {
      if (this.phase === 'title' && Title55.on) { this.idleWorkers = Title55.list; return; }
      if (this.phase !== 'title') Title55.on = false;
      return ri1.apply(this, arguments);
    };
  }
  if (typeof Sim !== 'undefined') {
    const de0 = Sim.drawEntity;
    Sim.drawEntity = function (g, e) {
      if (e && e.t55) { try { Title55.draw(g, e); } catch (err) { g.globalAlpha = 1; } return; }
      return de0.apply(this, arguments);
    };
    const dr0 = Sim.draw;
    Sim.draw = function (g, opts) {
      if (Title55.on && typeof Game !== 'undefined' && Game.phase === 'title' && opts && opts.idleWorkers === Title55.list) { try { Title55.update(); } catch (err) { } }
      return dr0.apply(this, arguments);
    };
  }
  // 視窗大小改了，標題框擋住的地方也變了：重排
  let rz = 0;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (Title55.on && typeof Game !== 'undefined' && Game.phase === 'title') { try { Title55.setup(); } catch (e) { } } }, 300); });
});
