// ============================================================
//  v72 多周目：一周目祕境變難、頭目殺招、獎勵（2026-12-13，構思見 docs/v72-二周目難度構思.md）
//  一、等級
//    ・一周目祕境的妖物：二周目 +35、三周目再 +35；最高到 112／122，最低那一層最多 100／110
//      （取代 v39bal 的 LV39.ng：二周目 +20、三周目 +30）
//    ・被上限切掉的等級，換成生命、攻擊加成（BONUS）
//    ・偃師地宮、虎牢古關的頭目是二周目才打的，這兩個祕境二周目維持 +20，三周目才再加
//    ・樓層的建議等級跟著周目變（getter），越級懲罰、畫面上的建議等級都照新的算
//    ・頭目的等級照 BOSS 表，等級上限以上的部分同樣換成生命、攻擊加成
//  二、殺招（KILL72）
//    ・頭目在「本來該打的周目」的下一個周目起才有；生命第一次掉到一半以下時開始蓄勢
//      再下一個周目起（強化版）多一個效果，剩兩成時會再用一次
//    ・蓄勢期間頭目照常出手，蓄滿的那一次停手；定身沒有作用；做到破解的條件就被破解，之後兩回合受到的傷害 +10%
//    ・畫戟戰魂不蓄勢：倒下時站起來一次
//    ・自動戰鬥：「破招」蓄勢時一定先做破解的動作，「均衡」「堅守」一半機會，「猛攻」不管
//    ・遊戲裡的文字只寫頭目在做什麼，不寫怎麼破解
//  三、獎勵
//    ・有殺招的頭目：兵器、飾品、防具的階級每多一個周目 +1（最多到 5）
//    ・魄 ×1.5，這一場破解過殺招再打贏 ×2
//    ・強化版的頭目第一次倒下，培元丹換成洗髓丹
//  （載入順序：… → v70skill → v71combo → v72boss）
//  v113：這裡的 hitEnemy／enemyMain／memberDo 也替 v113phase 的變身階段（PH113）開了接點：
//    打中頭目的倍率與破解條件、生命歸零時變身、頭目回合先問 PH113.turn、蓄勢中打不斷；tryStart 在 v113 蓄勢時不開始
// ============================================================

// ---------- 一、等級 ----------
const LV72 = {
  // 一般妖物：一周目的等級範圍 → 各周目的等級範圍（中間照比例對應）
  AREA: {
    quarry: { 1: [1, 37],  2: [36, 72],   3: [71, 107] },
    tomb:   { 1: [18, 58], 2: [53, 93],   3: [88, 122] },
    fox:    { 1: [36, 64], 2: [71, 99],   3: [106, 122] },
    mech:   { 1: [40, 60], 2: [60, 80],   3: [95, 115] },
    sword:  { 1: [58, 72], 2: [93, 107],  3: [110, 122] },
    star:   { 1: [58, 72], 2: [93, 107],  3: [110, 122] },
    hulao:  { 1: [68, 92], 2: [88, 112],  3: [110, 122] },
    xia:    { 1: [72, 92], 2: [100, 112], 3: [110, 122] },
  },
  // 被上限切掉的等級換成的 [生命, 攻擊] 加成（每級生命 +2%、攻擊 +1%，最多 +30%、+15%）
  BONUS: {
    2: { xia: [0.22, 0.11] },
    3: { tomb: [0.06, 0.03], fox: [0.12, 0.06], sword: [0.3, 0.15], star: [0.3, 0.15], hulao: [0.3, 0.15], xia: [0.3, 0.15] },
  },
  // 頭目的等級（那個祕境最高那一層 +4，不超過那個周目的等級上限）
  BOSS: {
    lavagolem: { 2: 76, 3: 111 }, zombieking: { 2: 97, 3: 120 }, blackfox: { 2: 103, 3: 120 }, colossus: { 3: 119 },
    swordsoul: { 2: 110, 3: 120 }, skywolf: { 2: 110, 3: 120 }, halberdsoul: { 3: 120 }, xiadragon: { 2: 110, 3: 120 },
  },
  BOSSB: {
    2: { swordsoul: [0.02, 0.01], skywolf: [0.02, 0.01], xiadragon: [0.3, 0.15] },
    3: { zombieking: [0.24, 0.12], blackfox: [0.3, 0.15], swordsoul: [0.3, 0.15], skywolf: [0.3, 0.15], halberdsoul: [0.3, 0.15], xiadragon: [0.3, 0.15] },
  },
  cyc() { return Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1); },
  map(area, L, c = LV72.cyc()) {
    const A = LV72.AREA[area]; if (!A || c < 2 || !A[c]) return L;
    const [a0, a1] = A[1], [b0, b1] = A[c];
    return Math.max(1, Math.round(b0 + (L - a0) * (b1 - b0) / Math.max(1, a1 - a0)));
  },
  here(r) {
    if (!r || r.arena || !LV72.AREA[r.areaId] || LV72.cyc() < 2) return false;
    const f = r.area && r.area.floors && r.area.floors[r.fi];
    return !(f && f.c3);
  },
  boost(x, k) {
    if (!x || !k || x._b72) return; x._b72 = true;
    x.hp = Math.round(x.hp * (1 + k[0])); x.hpMax = Math.round(x.hpMax * (1 + k[0])); x.atk *= 1 + k[1];
  },
};

(function () {
  if (typeof DUNGEONS === 'undefined' || typeof Explore === 'undefined') return;
  const E = Explore;
  // v39 的「二周目 +20、三周目 +30」關掉，改用上面的表
  if (typeof LV39 !== 'undefined') LV39.ng = {};

  // 樓層的建議等級：照現在的周目算
  for (const a in LV72.AREA) {
    const A = DUNGEONS[a]; if (!A || !A.floors) continue;
    for (const f of A.floors) {
      if (!f || f.c3 || f._lv72) continue;
      let base = f.lv; f._lv72 = true;
      Object.defineProperty(f, 'lv', { get() { return LV72.map(a, base); }, set(v) { base = v; }, enumerable: true, configurable: true });
    }
  }

  // 一般妖物（遇敵時帶頭的、同夥、劇情引發的戰鬥）
  const lv0 = E.lvSpec;
  E.lvSpec = function (m) {
    m = lv0.apply(this, arguments);
    const r = E.run;
    if (!m || !LV72.here(r) || !ENEMIES[m.id] || ENEMIES[m.id].boss) return m;
    return Object.assign({}, m, { L: LV72.map(r.areaId, m.L || ENEMIES[m.id].L || 1) });
  };

  // 頭目的等級（小兵跟著頭目，v55boss 用頭目等級 -6）
  const sb0 = E.startBattle;
  E.startBattle = function (spec, opts) {
    const s = typeof spec === 'string' ? { id: spec } : Array.isArray(spec) ? { id: spec[0], L: spec[1] } : spec;
    const r = E.run, c = LV72.cyc(), T = s && LV72.BOSS[s.id];
    if (T && T[c] && r && !r.arena) return sb0.call(this, Object.assign({}, s, { L: T[c] }), opts);
    return sb0.apply(this, arguments);
  };

  // 等級上限以上的部分：生命、攻擊加成
  const mk0 = E.mkFoe;
  E.mkFoe = function () {
    const a = mk0.apply(this, arguments), r = E.run;
    if (a && LV72.here(r)) LV72.boost(a, (LV72.BONUS[LV72.cyc()] || {})[r.areaId]);
    return a;
  };
  const pa0 = E.passiveAuras;
  E.passiveAuras = function (b) {
    const r = E.run;
    if (b && r && !r.arena && LV72.cyc() >= 2) {
      const c = LV72.cyc();
      if (b.boss) { const k = (LV72.BOSSB[c] || {})[b.id]; if (k && LV72.BOSS[b.id] && LV72.BOSS[b.id][c]) LV72.boost(b, k); }
      else if (LV72.here(r)) LV72.boost(b, (LV72.BONUS[c] || {})[r.areaId]);
    }
    return pa0 ? pa0.apply(this, arguments) : undefined;
  };
})();

// ---------- 二、殺招 ----------
const KILL72 = {
  HP: [0.5, 0.2],        // 第一次、強化版第二次開始蓄勢的生命比例
  VULN: 1.1, VULN_N: 2,  // 被破解後：受到的傷害、持續幾回合（v72 測試：+20% 讓破解後反而比沒有殺招好打）
  act: null,             // 這一手：{ aoe, done }
  ROLL: { break: 1, balanced: 0.5, guard: 0.5, assault: 0 },   // 自動戰鬥優先破解的機會
  T: {},
  cyc() { return (typeof G !== 'undefined' && G && G.cycle) || 1; },
  def(b) { return b && b.boss ? KILL72.T[b.id] || null : null; },
  onId(id) { const t = KILL72.T[id]; return !!t && KILL72.cyc() >= t.home + 1; },
  on(b, r) { return !!(KILL72.def(b) && r && !r.arena && !(b.d && b.d.arena) && KILL72.onId(b.id)); },
  strong(b) { const t = KILL72.def(b); return !!t && KILL72.cyc() >= t.home + 2; },
  k(b) { return b.k72 || (b.k72 = { n: 0, broke: false, cur: null }); },
  log(t, c) { Explore.log(t, c); },
  rec(id) { return typeof Bestiary !== 'undefined' && Bestiary.rec && G ? Bestiary.rec(id) : null; },
  // 這一次該不該開始蓄勢
  tryStart(b, r) {
    const t = KILL72.def(b); if (!t || t.revive || !KILL72.on(b, r) || r.over || !(b.hp > 0)) return;
    const k = KILL72.k(b); if (k.cur || b.charging) return;   // 正在蓄平常的重擊：等那一下打完再開始
    if (b.ph113 && b.ph113.cur) return;   // v113：變身後的殺招正在蓄
    const th = k.n === 0 ? KILL72.HP[0] : k.n === 1 && KILL72.strong(b) ? KILL72.HP[1] : -1;
    if (b.hp > b.hpMax * th) return;
    k.n++;
    k.cur = { left: t.rounds, held: 0, armed: false };
    // 剛被定住、還沒停手（stunImm 是 Infinity 佔位）時，那次定身會被殺招吃掉，結束後不該留下定身冷卻
    k.imm0 = Number.isFinite(b.stunImm) ? b.stunImm : 0; b.stunImm = 9999;
    b.charging = false; b.stun = false; b.sk42plan = null;
    const rc = KILL72.rec(b.id); if (rc) rc.k72 = 1;
    Explore.shake = Math.max(Explore.shake || 0, 0.5);
    Explore.mon(b.id, 'charge'); if (Explore.emit) Explore.emit('charge', {});
    KILL72.log(`【殺招】${b.name}開始蓄勢，準備使出「${t.name}」！${t.look}`, 'boss');
    if (t.start) t.start(b, r, k.cur, KILL72.strong(b));
  },
  end(b) {
    const k = KILL72.k(b), t = KILL72.def(b);
    if (k.cur && t && t.stop) t.stop(b, k.cur);
    k.cur = null; b.stunImm = k.imm0 || 0; b.charging = false;
  },
  // 破解了
  broke(b, r, quiet) {
    const k = KILL72.k(b), t = KILL72.def(b);
    if (!quiet) KILL72.log(`殺招「${t.name}」被破解了！${b.name}亂了陣腳，露出了破綻。`, 'good');
    k.broke = true; k.vuln = b.round + KILL72.VULN_N;
    const rc = KILL72.rec(b.id); if (rc) rc.k72b = 1;
    KILL72.end(b);
    if (Explore.emit) Explore.emit('stun', {});
  },
  check(b, r) {
    const k = b && b.k72, t = KILL72.def(b);
    if (k && k.cur && t && t.check && k.cur.armed && t.check(b, r, k.cur)) KILL72.broke(b, r);
  },
  // 頭目對隊伍出手：o = { name, aoe, mul, target, noGuard }
  strike(b, o) {
    const sk = { name: o.name, aoe: !!o.aoe, verb: o.verb || `使出殺招「${o.name}」`, mul: o.mul, target: o.target || null };
    const g0 = b.guard, s0 = b.sk42;
    if (o.noGuard) b.guard = null;
    b.sk42 = sk;
    try { return Explore.enemyHit(true, 1, 0); }
    finally { b.sk42 = s0; const r = Explore.run; if (o.noGuard && g0 && !(r && r.down && r.down[g0])) b.guard = g0; }
  },
  // 叫小兵補滿兩側
  summon(b, ids, flag) {
    const used = new Set(Explore.liveAdds(b).map(a => (a.slot || 0) % 2));
    const made = [];
    const L = typeof BOSS55 !== 'undefined' ? BOSS55.lv(b.L) : Math.max(1, b.L - 6);
    [0, 1].filter(s => !used.has(s)).forEach((s, i) => {
      const id = ids[i % ids.length]; if (!ENEMIES[id]) return;
      const a = Explore.mkFoe({ id, L }, EX_MINION, s);
      a.k72 = flag; a.hit = 0.45; b.adds.push(a); made.push(a);
    });
    const cnt = {}; for (const a of made) cnt[a.d.name] = (cnt[a.d.name] || 0) + 1;
    const n = {}; for (const a of made) if (cnt[a.d.name] > 1) { n[a.d.name] = (n[a.d.name] || 0) + 1; a.name = a.d.name + '・' + '甲乙'[n[a.d.name] - 1]; }
    if (typeof Bestiary !== 'undefined' && Bestiary.seen) for (const a of made) Bestiary.seen(a.id);
    return made;
  },
  alive(r) { return typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party.slice(); },
};

// 八隻頭目
// home：本來該打的周目｜rounds：蓄勢幾次出手｜look：開始蓄勢時看得到的樣子｜desc：圖鑑上的描述（不寫破解方法）
// start/stop：蓄勢開始、結束｜pre：打中頭目之前（回傳倍率，-1 表示沒打到本體）｜post：打中之後｜check：破解了沒｜release：打出來｜tick：頭目每次蓄勢
// want：自動戰鬥蓄勢時優先用的招式
Object.assign(KILL72.T, {
  lavagolem: {
    home: 1, name: '熔核爆裂', aoe: true, rounds: 2, look: '熔岩甲殼越燒越紅。',
    desc: '熔岩甲殼越燒越紅，蓄勢之後炸開，燒向全隊，之後幾回合身上還會一直燒。',
    start(b) { if (b.mech === 'armor' && b.broken) { b.broken = false; KILL72.log(`${b.name}身上的熔岩甲殼重新凝固了。`, 'boss'); } },
    pre(b) { return b.broken ? 1 : 0.5; },
    check(b) { return !!b.broken; },
    release(b, r, c, strong) {
      KILL72.strike(b, { name: this.name, aoe: true, mul: 0.9 });
      KILL72.k(b).burn = 3;
      if (b.mech === 'armor') { b.broken = false; b.brokenAt = b.round; }
      if (strong && r.pool > 0) { const m = KILL72.summon(b, ['lavalizard']); if (m.length) KILL72.log(`岩漿裡爬出了${m.map(a => a.name).join('、')}！`, 'boss'); }
    },
    want: (s) => !!(s.broken || (s.sk69 && s.sk69.breakMain)),
  },
  zombieking: {
    home: 1, name: '萬屍朝王', rounds: 2, look: '墓土翻動，屍氣往牠身邊聚了過去。',
    desc: '叫出行屍守在身邊，蓄勢之後把身邊還站著的小兵吸進身體，回復生命，也變得更耐打。',
    start(b) {
      for (const a of Explore.liveAdds(b)) a.k72 = 1;
      const m = KILL72.summon(b, ['zombie'], 1);
      if (m.length) KILL72.log(`${m.map(a => a.name).join('、')}爬到了${b.name}身邊。`, 'boss');
    },
    check(b) { return !b.adds.some(a => a.k72 && a.hp > 0 && !a.fled); },
    release(b, r, c, strong) {
      const L = b.adds.filter(a => a.k72 && a.hp > 0 && !a.fled), n = L.length;
      if (!n) return;
      for (const a of L) { a.hp = 0; a.fled = true; }
      const heal = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * 0.1 * n));
      b.hp += heal; if (heal) Explore.floatEnemy('+' + heal, '#60ff80');
      const k = KILL72.k(b); k.sh = { k: Math.max(0.6, 1 - 0.2 * n), until: b.round + 3 };
      if (strong) b.atk *= 1 + 0.1 * n;
      KILL72.log(`【殺招】「${this.name}」！${b.name}把${L.map(a => a.name).join('、')}吸進了身體，生命 +${heal}，身上的屍氣更濃了${strong ? '，出手也更重' : ''}。`, 'boss');
    },
    want: (s) => !!s.aoe,
  },
  blackfox: {
    home: 1, name: '九尾千幻', rounds: 3, look: '九條尾巴散開，分出了兩個幻影。',
    desc: '分出兩個幻影，攻擊常常打在幻影上；蓄勢之後魅惑兩個人，再補上一記重擊。',
    start(b, r, c) { c.ill = 2; },
    pre(b, r, c, o) {
      if (!(c.ill > 0)) return 1;
      const A = KILL72.act;
      if (A && A.aoe) { if (!A.done) { A.done = true; c.ill--; KILL72.log(`一個幻影被打散了${c.ill ? `，還剩 ${c.ill} 個` : ''}。`, 'good'); } return 1; }
      if (Math.random() < c.ill / (c.ill + 2)) { Explore.floatEnemy('幻', '#c8a8ff'); KILL72.ill = true; return -1; }
      return 1;
    },
    check(b, r, c) { return !(c.ill > 0); },
    tick(b, r, c, strong) {
      if (!strong || !(c.ill > 0)) return;
      for (let i = 0; i < c.ill && r.pool > 0; i++) KILL72.strike(b, { name: '幻影', verb: '的幻影撲了上來', aoe: false, mul: 0.2 });
    },
    release(b, r) {
      const up = KILL72.alive(r);
      const pick = up.slice();
      for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }   // 公平洗牌
      pick.length = Math.min(2, pick.length);
      for (const t of pick) b.charm[t] = true;
      if (pick.length) KILL72.log(`【殺招】「${this.name}」！${pick.map(t => State.name(t)).join('、')}被魅惑了！`, 'boss');
      if (r.pool > 0) KILL72.strike(b, { name: this.name, aoe: false, mul: 2.0 });
    },
    want: (s) => !!s.aoe,
  },
  colossus: {
    home: 2, name: '機關過載', aoe: true, rounds: 2, look: '全身噴出白色蒸汽，機關越轉越快。',
    desc: '全身噴出蒸汽，一層層裝上銅甲；蓄勢之後重擊全隊，自己也修好一些。',
    start(b, r, c) { c.dealt = 0; c.plate = 0; },
    tick(b, r, c) { c.plate++; },
    pre(b, r, c) { return Math.max(0.6, 1 - 0.1 * (c.plate || 0)); },
    post(b, r, c, dmg) { if (c.armed) c.dealt += dmg; },
    check(b, r, c) { return c.dealt >= b.hpMax * 0.25; },
    release(b, r, c, strong) {
      KILL72.strike(b, { name: this.name, aoe: true, mul: 1.0 });
      const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * 0.15));
      b.hp += n; if (n) Explore.floatEnemy('+' + n, '#60ff80');
      KILL72.log(`${b.name}的機關喀喀作響，自己修好了一些（生命 +${n}）。`, 'boss');
      if (strong) for (const a of Explore.liveAdds(b)) {
        if (!(r.pool > 0)) break;
        a.hp = 0; a.fled = true;
        KILL72.strike(b, { name: `${a.name}自爆`, verb: `身邊的${a.name}跟著炸開`, aoe: false, mul: 0.5 });
      }
    },
  },
  swordsoul: {
    home: 1, name: '劍冢埋鋒', rounds: 2, look: '全身的劍意暴漲，刀劍拳腳打上去，力道全被震了回來。',
    desc: '劍意暴漲，刀劍拳腳打上去力道全被震回；蓄勢之後對最能打的人砍出一劍，護體也擋不住。',
    start(b, r, c) { c.mq = 0; },
    post(b, r, c, dmg, o, id) {
      if (o.mag || o.qi) { if (c.armed) c.mq++; return; }
      if (o.counter || !id || !(dmg > 0)) return;
      const back = Math.max(1, Math.round(dmg * 0.7 * Explore.tactic().taken));
      const rr = Explore.run; if (rr.hp) rr.aim = id;
      rr.pool -= back; if (rr.hp) rr.aim = null;
      Explore.float(id, '-' + back, '#ff8080');
    },
    check(b, r, c) { return c.mq >= 3; },
    release(b, r, c, strong) {
      const up = KILL72.alive(r);
      if (!up.length) return;
      const t = up.slice().sort((x, y) => (Explore.atk(y) || 0) - (Explore.atk(x) || 0))[0];
      KILL72.strike(b, { name: this.name, aoe: false, mul: 2.5, target: t, noGuard: true });
      if (strong && !(r.down && r.down[t])) { b.mst = b.mst || {}; const m = b.mst[t] = b.mst[t] || {}; m.seal = 2; KILL72.log(`${State.name(t)}的經脈被劍意封住，放不出招式！`, 'hurt'); }
    },
    want: (s) => s.type === 'mag' || !!s.qi,
  },
  skywolf: {
    home: 1, name: '天狼噬月', rounds: 2, look: '',
    desc: '盯上生命最少的人，蓄勢之後撲上去連咬好幾口。',
    start(b, r, c, strong) {
      const ratio = (x) => r.hp && typeof HP42 !== 'undefined' ? HP42.ratio(r, x) : 1;
      const up = KILL72.alive(r).sort((x, y) => ratio(x) - ratio(y));
      c.mark = up.slice(0, strong ? 2 : 1);
      KILL72.log(`${b.name}的眼睛盯住了${c.mark.map(t => State.name(t)).join('、')}，伏低了身子……`, 'boss');
    },
    release(b, r, c) {
      let safe = 0, n = 0;
      for (const t of c.mark || []) {
        if (!(r.pool > 0) || (r.down && r.down[t])) continue;
        n++;
        const ok = (r.hp ? HP42.ratio(r, t) >= 0.7 : false) || !!b.guard;
        if (ok) safe++;
        const bites = ok ? 2 : 4;
        KILL72.log(ok ? `${b.name}撲向${State.name(t)}，${State.name(t)}站穩了腳步，沒讓牠一口接一口咬下去。` : `【殺招】「${this.name}」！${b.name}撲向${State.name(t)}，一口接著一口。`, ok ? 'good' : 'boss');
        let who = t;
        for (let i = 0; i < bites && r.pool > 0; i++) {
          if (r.down && r.down[who]) {   // 咬倒了：撲向下一個生命最少的人
            const nx = KILL72.alive(r).sort((x, y) => HP42.ratio(r, x) - HP42.ratio(r, y))[0];
            if (!nx) break;
            who = nx; KILL72.log(`${b.name}轉身撲向${State.name(who)}！`, 'boss');
          }
          KILL72.strike(b, { name: this.name, verb: i ? '又咬了一口' : '咬了下去', aoe: false, mul: 0.55, target: who });
        }
      }
      if (n && safe === n) KILL72.broke(b, r);
    },
  },
  halberdsoul: {
    home: 2, name: '戰魂不滅', look: '',
    desc: '倒下以後會再站起來一次，攻擊也比之前更重。',
    revive(b, r, k, strong) {
      if (k.revived) return false;
      k.revived = true;
      const rc = KILL72.rec(b.id); if (rc) rc.k72 = 1;
      if (k.lastStun != null && b.round - k.lastStun <= 3) {
        KILL72.log(`${b.name}想撐著再站起來，可是身子還麻著，終於倒了下去。`, 'good');
        k.broke = true; if (rc) rc.k72b = 1;
        return false;
      }
      b.hp = Math.round(b.hpMax * 0.3); b.rage = (b.rage || 0) + 5;
      if (strong) b.stunImm = 9999;
      Explore.shake = Math.max(Explore.shake || 0, 0.6);
      KILL72.log(`【殺招】「${this.name}」！${b.name}倒下以後又站了起來，戰意比剛才更強${strong ? '，再也定不住了' : ''}！`, 'boss');
      return true;
    },
  },
  xiadragon: {
    home: 1, name: '大潮吞天', aoe: true, rounds: 3, look: '大潮從四面八方湧了上來。',
    desc: '大潮湧上來時，敵人搶在前面出手；潮水蓄得越久，最後打得越重。',
    start(b, r, c) { c.flood = true; c.mag = 0; },
    post(b, r, c, dmg, o) { if (o.mag && c.armed) c.mag += dmg; },
    check(b, r, c) { return c.mag >= b.hpMax * 0.12; },
    release(b, r, c, strong) {
      KILL72.strike(b, { name: this.name, aoe: true, mul: 0.6 * (1 + 0.2 * (c.held || 0)) });
      if (strong) { KILL72.k(b).slow = b.round + 2; KILL72.log('潮水拖住了大家的腳，接下來兩回合閃不開攻擊。', 'hurt'); }
    },
    want: (s) => s.type === 'mag',
  },
});

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const K = KILL72;

  // 頭目的回合：蓄勢、打出殺招
  const em0 = E.enemyMain;
  E.enemyMain = function () {
    const r = E.run, b = r && r.battle;
    if (b && b.boss && typeof PH113 !== 'undefined') { const ph = PH113.turn(b, r); if (ph !== undefined) return ph; }   // v113：變身後的殺招
    if (!b || !b.boss || !K.on(b, r)) return em0.apply(this, arguments);
    const k = K.k(b), t = K.def(b);
    if (b.stun) k.lastStun = b.round;
    K.tryStart(b, r);
    if (k.cur) K.check(b, r);
    if (k.cur) {
      b.stun = false; b.charging = false;
      const c = k.cur;
      if (c.left > 0) {
        c.left--; c.held++;
        if (t.tick) t.tick(b, r, c, K.strong(b));
        K.log(c.left ? `${b.name}還在蓄勢，再 ${c.left} 次就要使出「${t.name}」！` : `${b.name}的「${t.name}」蓄滿了，下一次出手就會打出來！`, 'boss');
        if (!c.left) { b.charging = true; b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b); return false; }   // 蓄滿的這一次停手，和平常的蓄力一樣
        // 還在蓄勢：照常出手（一般攻擊，不會另外蓄力）
        b.hit56 = [];
        const n = b.mech === 'double' ? 2 : 1;
        for (let i = 0; i < n && r.pool > 0 && b.hp > 0; i++) Explore.enemyHit(false, n > 1 ? 0.7 : 1, i);
        b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b);
        return false;
      }
      const strong = K.strong(b);
      K.end(b);
      Explore.shake = Math.max(Explore.shake || 0, 0.7);
      t.release.call(t, b, r, c, strong);
      b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b);
      return true;
    }
    return em0.apply(this, arguments);
  };

  // 打中頭目：蓄勢時的減傷、被破解後的增傷、破解條件、開始蓄勢、畫戟戰魂站起來
  const he0 = E.hitEnemy;
  // v113：變身階段（倍率、破解條件、生命歸零時變身）包在殺招這一層外面，比這一層外面的都早知道頭目沒倒
  const hitK = function (raw, crit, id, o = {}) {
    const r = E.run, b = r && r.battle;
    if (!b || !b.boss || !K.on(b, r)) return he0.apply(this, arguments);
    const k = K.k(b), t = K.def(b), c = k.cur;
    let m = 1;
    if (k.vuln && b.round <= k.vuln) m *= K.VULN;
    if (k.sh && b.round <= k.sh.until) m *= k.sh.k;
    if (c && t.pre) { const p = t.pre(b, r, c, o, id); if (p === -1) return -1; m *= p; }
    const dmg = he0.call(this, raw * m, crit, id, o);
    if (dmg > 0 && c && k.cur === c && t.post) t.post(b, r, c, dmg, o, id);
    if (b.hp <= 0 && t.revive) t.revive(b, r, k, K.strong(b));
    else if (b.hp > 0) { K.check(b, r); K.tryStart(b, r); }
    return dmg;
  };
  E.hitEnemy = function (raw, crit, id, o = {}) {
    const r = E.run, b = r && r.battle;
    const P = b && b.boss && typeof PH113 !== 'undefined' && PH113.st(b, r) ? PH113 : null;
    if (!P) return hitK.apply(this, arguments);
    const m = P.pre(b, r, o, id);
    if (m === -1) return -1;
    const dmg = hitK.call(this, raw * m, crit, id, o);
    if (r.battle === b) { P.post(b, r, dmg, o, id); P.shift(b, r); }   // 掉到門檻（或歸零）就變身，PH113.shift 自己判斷
    return dmg;
  };

  // 隊員出手：記下這一手是不是群體；出手完再看一次破解條件（破甲在傷害之後才標上）
  const md0 = E.memberDo;
  E.memberDo = function (id, plan) {
    const r = E.run, b = r && r.battle;
    const pc = b && b.ph113 && b.ph113.cur;   // v113：變身後的殺招一樣打不斷
    const c = (b && b.k72 && b.k72.cur) || pc;
    if (c) c.armed = true;
    const ch = !!(c && b.charging);
    if (ch) b.charging = false;   // 殺招打不斷
    const a0 = K.act;
    K.act = { aoe: !!(plan && plan.kind === 'skill' && plan.skill && plan.skill.aoe), done: false };
    try { return md0.apply(this, arguments); }
    finally {
      K.act = a0; K.ill = false;
      if (b && r.battle === b && b.k72 && b.k72.cur && b.hp > 0) { K.check(b, r); if (ch && b.k72.cur) b.charging = true; }
      else if (pc && b && r.battle === b && b.ph113 && b.ph113.cur === pc && b.hp > 0) { PH113.check(b, r); if (ch && b.ph113.cur) b.charging = true; }
    }
  };

  // 毒死頭目時，畫戟戰魂也會站起來
  if (typeof Res65 !== 'undefined' && Res65.tick) {
    const tk0 = Res65.tick;
    Res65.tick = function (b, r) {
      const out = tk0.apply(this, arguments);
      if (out && b && b.hp <= 0 && K.on(b, r)) { const t = K.def(b); if (t.revive && t.revive(b, r, K.k(b), K.strong(b))) return false; }
      return out;
    };
  }

  // 回合結束：灼燒；毒讓頭目掉到門檻以下也開始蓄勢
  const re0 = E.roundEnd;
  E.roundEnd = function () {
    const r = E.run, b = r && r.battle;
    try {
      const k = b && b.k72;
      if (k && k.burn > 0 && b.hp > 0 && !r.over && r.hp && typeof HP42 !== 'undefined') {
        k.burn--;
        const got = [];
        for (const t of HP42.alive(r)) {
          const n = Math.min(Math.round(r.hpMax[t] * 0.03), Math.floor(r.hp[t] - 1));
          if (n > 0) { r.aim = t; r.pool -= n; r.aim = null; got.push(`${State.name(t)}生命 -${n}`); Explore.float(t, '-' + n, '#ff8040'); }
        }
        if (got.length) K.log(`熔岩還黏在身上燒著，${got.join('、')}。`, 'hurt');
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v72 burn', e); }
    return re0.apply(this, arguments);
  };

  // 蓄滿時，「正在蓄力」那一行寫殺招的名字
  const so0 = E.skillOf;
  if (so0) E.skillOf = function (b) {
    const c = b && b.k72 && b.k72.cur, t = K.def(b);
    if (c && t && !c.left) return { name: t.name, aoe: !!t.aoe };
    return so0.apply(this, arguments);
  };
  // 打在狐狸的幻影上：不寫「閃了過去」
  const lg0 = E.log;
  E.log = function (s) {
    if (K.ill && typeof s === 'string' && s.includes('閃了過去')) { K.ill = false; arguments[0] = s.replace(/卻被.+?閃了過去！/, '打中的卻是幻影！'); }
    return lg0.apply(this, arguments);
  };

  // 大潮吞天：蓄勢時敵人先出手（潮水照常漲退；固定漲潮會讓術法隊白賺、刀劍隊吃太多虧）
  const bo0 = E.buildOrder;
  if (bo0) E.buildOrder = function (b) {
    const L = bo0.apply(this, arguments);
    if (!(b && b.k72 && b.k72.cur && b.k72.cur.flood)) return L;
    return [...L.filter(u => !u.id), ...L.filter(u => u.id)];
  };
  // 強化版的潮水：兩回合閃不開
  const dg0 = E.dodged;
  if (dg0) E.dodged = function () {
    const r = E.run, b = r && r.battle;
    if (b && b.k72 && b.k72.slow && b.round <= b.k72.slow) return false;
    return dg0.apply(this, arguments);
  };

  // 戰鬥畫面：蓄勢中
  const ms0 = E.mechStatus;
  if (ms0) E.mechStatus = function (b) {
    const h = ms0.apply(this, arguments) || '';
    const c = b && b.k72 && b.k72.cur, t = K.def(b);
    if (!c || !t || !c.left) return h;
    const more = c.ill > 0 ? `・幻影 ${c.ill} 個` : c.mark ? `・盯著${c.mark.map(x => State.name(x)).join('、')}` : '';
    return h + `<div class="warn k72">⚠ 殺招「${U.esc(t.name)}」蓄勢中，還要 ${c.left} 次${more}</div>`;
  };

  // 出發前的頭目提示：這一輪有殺招（只說有，看過才寫樣子）
  const bt0 = E.bossTipHTML;
  if (bt0) E.bossTipHTML = function (id) {
    const h = bt0.apply(this, arguments);
    const t = K.T[id];
    if (!t || !K.onId(id)) return h;
    const rc = typeof Bestiary !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
    const name = (ENEMIES[id] || {}).name || '';
    return h + `<div class="boss-tip k72"><b>⚠ 殺招</b>${rc && rc.k72 ? `「${U.esc(t.name)}」：${t.desc}` : `這一輪的${name}被逼急了，會使出以前沒見過的殺招。`}</div>`;
  };

  // 自動戰鬥：蓄勢時優先做破解的動作
  if (typeof autoPlan === 'function') {
    const ap0 = autoPlan;
    autoPlan = function (id, b, r) {   // eslint-disable-line no-global-assign
      const plan = ap0.apply(this, arguments);
      const c = b && b.k72 && b.k72.cur, t = K.def(b);
      if (!c || !t || !t.want || !plan || r.over) return plan;
      if (plan.kind !== 'attack' && !(plan.kind === 'skill' && plan.skill && plan.skill.type !== 'heal')) return plan;   // 補血、吃藥、防禦照舊
      if (typeof Brew !== 'undefined') { const m = Brew.stOf(b, id); if (m && m.seal > 0) return plan; }
      if (plan.kind === 'skill' && t.want(plan.skill)) return plan;
      c.roll = c.roll || {};
      if (c.roll[id] == null || c.roll[id].n !== c.held) c.roll[id] = { n: c.held, go: Math.random() < (K.ROLL[G.tactic] != null ? K.ROLL[G.tactic] : 0.5) };
      if (!c.roll[id].go) return plan;
      const qi = Explore.qiLeft ? Explore.qiLeft(id, r) : 999;
      const L = Skills.actives(id).filter(s => s && t.want(s) && qi >= (Explore.qiCost ? Explore.qiCost(s) : 0));
      if (!L.length) return plan;
      L.sort((x, y) => (y.mul || 0) - (x.mul || 0));
      return { kind: 'skill', skill: L[0] };
    };
  }
})();

// 圖鑑：招式那一行下面加上殺招（看過才有）
(function () {
  if (typeof MSK42 === 'undefined' || !MSK42.row) return;
  const rw0 = MSK42.row;
  MSK42.row = function (id) {
    const h = rw0.apply(this, arguments), t = KILL72.T[id];
    const rc = t && typeof G !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
    if (!rc || !rc.k72) return h;
    return h + `<div class="bx-row k72"><b>殺招</b>${U.esc(t.name)}<small>（${['', '一', '二', '三', '四'][t.home + 1] || ''}周目起${rc.k72b ? '・破解過' : ''}）</small>：${t.desc}</div>`;
  };
})();

// ---------- 三、獎勵 ----------
(function () {
  const C = () => KILL72.cyc();
  const up = (id) => { const t = KILL72.T[id]; return t ? Math.max(0, Math.min(C(), 3) - t.home) : 0; };
  const bump = (T, n) => { const o = Object.assign({}, T); for (const k of ['w', 't', 'a']) if (o[k]) o[k] = Math.min(5, o[k] + n); return o; };

  if (typeof Armory !== 'undefined' && Armory.drop && typeof LOOT52 !== 'undefined') {
    const d0 = Armory.drop;
    Armory.drop = function (b) {
      const n = b && b.boss && LOOT52[b.id] ? up(b.id) : 0;
      const r = typeof Explore !== 'undefined' && Explore.run;
      const first = !!(b && b.boss && r && !r.arena && G.dungeon && G.dungeon.bosses && !G.dungeon.bosses[b.id]);
      if (!n) return d0.apply(this, arguments);
      const keep = LOOT52[b.id];
      LOOT52[b.id] = bump(keep, n);
      let out;
      try { out = d0.apply(this, arguments); } finally { LOOT52[b.id] = keep; }
      // 強化版的頭目第一次倒下：培元丹換成洗髓丹
      if (first && KILL72.strong(b) && typeof out === 'string' && out.includes('丹藥「培元丹」') && G.potions && G.potions.peiyuan > 0 && typeof POTIONS !== 'undefined' && POTIONS.xisui) {
        G.potions.peiyuan--; G.potions.xisui = (G.potions.xisui || 0) + 1;
        out = out.replace('丹藥「培元丹」', '丹藥「洗髓丹」');
      }
      return out;
    };
  }
  // 圖鑑的「首次擊敗」照現在的周目寫階級
  if (typeof Loot52 !== 'undefined' && Loot52.lines && typeof LOOT52 !== 'undefined') {
    const ln0 = Loot52.lines;
    Loot52.lines = function (id) {
      const n = LOOT52[id] ? up(id) : 0;
      if (!n) return ln0.apply(this, arguments);
      const keep = LOOT52[id]; LOOT52[id] = bump(keep, n);
      try { return ln0.apply(this, arguments); } finally { LOOT52[id] = keep; }
    };
  }
  // 魄：有殺招的頭目 ×1.5，破解過再打贏 ×2
  if (typeof Soul !== 'undefined' && Soul.drop && typeof SOUL !== 'undefined') {
    const sd0 = Soul.drop;
    Soul.drop = function (b, isAdd) {
      const r = typeof Explore !== 'undefined' && Explore.run;
      if (isAdd || !b || !b.boss || !KILL72.on(b, r)) return sd0.apply(this, arguments);
      const keep = SOUL.drop.mul;
      SOUL.drop.mul = (keep || 1) * (b.k72 && b.k72.broke ? 2 : 1.5);
      try { return sd0.apply(this, arguments); } finally { SOUL.drop.mul = keep; }
    };
  }
})();
