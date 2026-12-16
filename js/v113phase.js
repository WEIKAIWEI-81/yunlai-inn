// ============================================================
//  v113：頭目變身階段（2026-12-16）
//  ・二周目起，所有頭目（一周目祕境頭目的加強版、二三周目新祕境的頭目、三周目隱藏王、最終主線的砂衛）
//    都有第二階段；司歲、蝕歲龍有三階段。一周目打的頭目維持一階段，比武不套用
//  ・生命掉到三成以下就變身（2026-12-16 使用者追加）：生命上限、攻擊 ×1.1（以上一階段為準，第三階段是原本的 1.21 倍），
//    生命回到新上限的七成；司歲、蝕歲龍第二階段再掉到三成時變第三階段，回到五成（PH113.CUT／HEAL）。
//    一下打穿門檻（甚至歸零）時，多出來的傷害被變身吃掉。PH113.REFILL = true 時改成「歸零才變身、生命補滿」
//    變身時身上的定身、中毒、蓄力、正在蓄的變身殺招都散掉；v72 的殺招照舊（歸零才變身的模式會一起散掉）
//  ・變身演出（瀏覽器才有，約 3.4 秒，點畫面跳過）：鏡頭拉近頭目、頭目說一句話、爆氣、血條像充值一樣亮著往上充、
//    鏡頭拉回、浮出「第二階段」；演出期間攔下 Explore.beat／later，戰鬥停住（畫面在 v113fx.js）
//  ・第二階段起身上一直散發鬥氣（每隻頭目各自的顏色和粒子，例如九霄鸞鳥全身燃起火焰）
//  ・第三階段（司歲、蝕歲龍）換一套造型：改色、加上新的部件（FX113.form3，在 v113fx.js）
//  ・每個新階段有一個新的殺招（MOVE113），用法跟 v72 的殺招一樣：蓄勢、照常出手、蓄滿停手、打出來；
//    做到破解的條件就被破解，之後兩回合受到的傷害 +10%。遊戲裡的文字只寫頭目在做什麼，不寫怎麼破解
//  ・殺招的方牌圖示（紫框金釘，跟 v74 的殺招方牌分開）放在圖鑑、出發前的頭目提示、戰鬥中的蓄勢提示
//  ・接點：v72boss.js 的 hitEnemy／enemyMain／memberDo 那一層直接呼叫 PH113（變身判定在最裡面幾層，外面的層看到的是變身後的生命）；
//    毒發（Res65.tick）、反傷類的飾品（v105 在敵人出手之後扣血）、萬一漏掉時的 Explore.win 也各補一層
//  ・亂數：戰鬥邏輯只用 Math.random（重播時是種子亂數）；畫面用固定的雜湊，不碰 Math.random
//  （載入順序：放在 v105gear 之後；Explore.win 的保險在 load 後 900ms 才包，在 v66 重播外面）
// ============================================================

const PH113 = {
  UP: 1.1,            // 每進一階段：生命上限、攻擊 ×1.1（以上一階段為準）
  // 2026-12-16 使用者追加：生命掉到三成以下變身，回到七成（第三階段回到五成）
  CUT: { 2: [0.3], 3: [0.3, 0.3] },    // 生命掉到上限的幾成時變身（照總階段數；第 i 個是第 i 階段結束的門檻）
  HEAL: { 2: [0.7], 3: [0.7, 0.5] },   // 變身後生命回到「新上限」的幾成（第 i 個是變成第 i+1 階段時）
  REFILL: false,      // true：改成歸零才變身、生命補滿（HEAL 不用）
  FIRST: 1,           // 變身之後，第幾次出手開始蓄新的殺招（0＝變身後第一次出手就開始）
  EVERY: 4,           // 殺招打出或被破解之後，隔幾次出手再蓄一次
  VULN: 1.1, VULN_N: 2,
  CINE: 3.4,          // 瀏覽器裡變身演出多長（秒），演出期間戰鬥停住，點畫面可以跳過
  THREE: { sisui: 1, shisuilong: 1 },
  fx: null,           // 正在播的變身演出 { b, n, t0, dur, r0, r1, line, q: 攔下來的下一步 }
  act: null,
  cyc() { return (typeof G !== 'undefined' && G && G.cycle) || 1; },
  now() { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); },
  // 這一場的頭目有沒有變身
  eligible(b, r) {
    if (!b || !b.boss || !r || r.arena || (b.d && b.d.arena)) return false;
    return PH113.cyc() >= 2 || !!PH113.THREE[b.id];
  },
  st(b, r) {
    if (b && b.ph113) return b.ph113;
    if (!PH113.eligible(b, r)) return null;
    return (b.ph113 = { n: 1, max: PH113.THREE[b.id] ? 3 : 2, cd: 0, cur: null, vuln: 0, dot: null, imm0: 0 });
  },
  can(b, r) { const P = PH113.st(b, r); return !!(P && P.n < P.max); },
  cut(b) { const P = b.ph113; return PH113.REFILL ? 0 : ((PH113.CUT[P.max] || [])[P.n - 1] || 0); },
  healTo(b) { const P = b.ph113; return PH113.REFILL ? 1 : ((PH113.HEAL[P.max] || [])[P.n - 1] || 0.7); },
  // 這一下之後該不該變身
  need(b, r) { const P = PH113.st(b, r); return !!(P && P.n < P.max && b.hp <= b.hpMax * PH113.cut(b)); },
  move(b) { const P = b && b.ph113; if (!P || P.n < 2) return null; const L = MOVE113[b.id]; return L ? L[P.n - 2] || null : null; },
  rec(id) { return typeof Bestiary !== 'undefined' && Bestiary.rec && typeof G !== 'undefined' && G ? Bestiary.rec(id) : null; },
  log(t, c) { Explore.log(t, c); },
  // 頭上冒一句話（跟 Explore.mon 一樣排進台詞佇列；無頭不做）
  say(b, text) {
    if (!text || Explore.headless || typeof document === 'undefined') return;
    const A = Explore.monAnchor || (Explore.monAnchor = { mon: true, x: 240, y: 110 });
    A.t = PH113.now();
    Explore.speechQ = Explore.speechQ || [];
    Explore.speechQ.push({ m: A, text: typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(text) : text, pri: 3, cls: 'mon' });
    if (Explore.speechQ.length > 6) Explore.speechQ.shift();
  },
  snd(name) { try { if (!Explore.headless && typeof Sfx !== 'undefined' && Sfx.play) Sfx.play(name); } catch (e) { } },

  // ---------- 變身 ----------
  shift(b, r) {
    if (!b || !r || r.over || r.battle !== b || !PH113.need(b, r)) return false;
    const P = b.ph113, T = PH113.cut(b), HL = PH113.healTo(b), old = b.hpMax;
    // 正在蓄的變身殺招散掉；v72 的殺招只有在歸零才變身的模式下散掉
    if (PH113.REFILL && b.k72 && b.k72.cur && typeof KILL72 !== 'undefined') KILL72.end(b);
    if (P.cur) PH113.end(b, true);
    P.n++;
    b.hpMax = Math.round(old * PH113.UP);
    b.hp = Math.max(1, Math.round(b.hpMax * HL));   // 一下打穿門檻（甚至歸零）也一樣回到這裡
    b.atk *= PH113.UP;
    b.charging = false; b.stun = false; b.stunTried = false; b.weak = undefined;
    b.psn65 = null; b.wk65 = null;
    b.saidLow = b.saidHurt = false;
    P.cd = PH113.FIRST; P.vuln = 0;
    const D = PH113D[b.id] || PH113D._default, ph = P.n, A = (D.ph && D.ph[ph - 2]) || {};
    const rc = PH113.rec(b.id); if (rc) rc.ph113 = Math.max(rc.ph113 || 1, ph);
    Explore.shake = Math.max(Explore.shake || 0, 0.9);
    if (Explore.emit) Explore.emit('charge', {});
    PH113.log(`【變身】${b.name}${A.tf || '的氣息一下子變了，又站了起來'}！`, 'boss');
    const nar = !!(A.line && A.line[0] === '（');   // 括號裡的是旁白，不是台詞
    if (A.line) PH113.log(nar ? A.line : `${b.name}：「${A.line}」`, nar ? 'boss' : 'talk');
    PH113.log(`${b.name}爆出一股鬥氣，生命回到了${PH113.REFILL ? '全滿' : '零一二三四五六七八九十'[Math.round(HL * 10)] + '成'}，進入第${'一二三四'[ph - 1]}階段，出手也更重。`, 'boss');
    if (!Explore.headless && typeof document !== 'undefined' && !(Explore.sync && Explore.sync(r))) PH113.cine(b, ph, Math.min(T, 1) * old / b.hpMax, HL, nar ? '' : A.line);
    else if (!Explore.headless && typeof document !== 'undefined') PH113.snd('boss_in');
    return true;
  },
  // 演出：開始、結束（攔下來的下一步放出去）；點畫面跳過
  cine(b, n, r0, r1, line) {
    if (PH113.fx) PH113.release();
    const F = PH113.fx = { b, n, t0: PH113.now(), dur: PH113.CINE, r0: Math.max(0, r0), r1, line, q: [] };
    if (line) setTimeout(() => { if (PH113.fx === F) PH113.say(b, line); }, 350);
    PH113.snd('enemy_charge');
    setTimeout(() => { if (PH113.fx === F) PH113.snd('boss_in'); }, 1150);
    F.timer = setTimeout(() => { if (PH113.fx === F) PH113.release(); }, PH113.CINE * 1000);
    if (!PH113._skip && typeof window !== 'undefined' && window.addEventListener) {
      PH113._skip = true;
      window.addEventListener('pointerdown', (e) => { const F2 = PH113.fx; if (F2 && e && e.target && e.target.tagName === 'CANVAS' && PH113.now() - F2.t0 > 250) PH113.release(); }, true);
    }
  },
  release() {
    const F = PH113.fx; if (!F) return;
    PH113.fx = null;
    if (F.timer) clearTimeout(F.timer);
    for (const x of F.q) { try { x.f.call(Explore, x.fn, 0); } catch (e) { if (typeof console !== 'undefined') console.warn('v113 release', e); } }
    try { Explore.render(); } catch (e) { }
    return true;
  },

  // ---------- 殺招 ----------
  start(b, r, m) {
    const P = b.ph113;
    P.cur = { left: m.rounds || 2, held: 0, dealt: 0, mag: 0, magDmg: 0, phys: 0, aoe: 0, lastAct: null };
    P.imm0 = Number.isFinite(b.stunImm) ? b.stunImm : 0; b.stunImm = 9999;
    b.charging = false; b.stun = false; b.sk42plan = null;
    const rc = PH113.rec(b.id); if (rc) { rc.ph113k = rc.ph113k || {}; rc.ph113k[P.n] = 1; }
    Explore.shake = Math.max(Explore.shake || 0, 0.5);
    Explore.mon(b.id, 'charge'); if (Explore.emit) Explore.emit('charge', {});
    PH113.log(`【殺招】${b.name}開始蓄勢，準備使出「${m.name}」！${m.look}`, 'boss');
  },
  end(b, quiet) {
    const P = b.ph113; if (!P) return;
    P.cur = null; b.stunImm = P.imm0 || 0; b.charging = false; P.cd = PH113.EVERY;
  },
  broke(b, r, m, quiet) {
    const P = b.ph113;
    if (!quiet) PH113.log(`殺招「${m.name}」被破解了！${b.name}亂了陣腳，露出了破綻。`, 'good');
    P.vuln = b.round + PH113.VULN_N;
    const rc = PH113.rec(b.id); if (rc) { rc.ph113b = rc.ph113b || {}; rc.ph113b[P.n] = 1; }
    PH113.end(b);
    if (Explore.emit) Explore.emit('stun', {});
  },
  check(b, r) {
    const P = b && b.ph113, c = P && P.cur, m = PH113.move(b);
    if (!c || !m || !(b.hp > 0)) return;
    const K = KIND113[m.kind];
    if (K && K.check && K.check(b, r, c, m)) PH113.broke(b, r, m);
  },
  // 打中頭目之前：回傳倍率（-1 沒打到）
  pre(b, r, o, id) {
    const P = PH113.st(b, r); if (!P) return 1;
    let k = 1;
    if (P.vuln && b.round <= P.vuln) k *= PH113.VULN;
    const c = P.cur, m = c && PH113.move(b), K = m && KIND113[m.kind];
    if (K && K.pre) k *= K.pre(b, r, c, m, o || {});
    return k;
  },
  post(b, r, dmg, o, id) {
    const P = b && b.ph113, c = P && P.cur;
    if (!c || !(dmg > 0)) return;
    o = o || {};
    const mag = !!(o.mag || o.qi);
    c.dealt += dmg;
    if (mag) { c.mag++; c.magDmg += dmg; } else c.phys += dmg;
    const A = typeof KILL72 !== 'undefined' ? KILL72.act : null;
    if (A && A.aoe && c.lastAct !== A) { c.lastAct = A; c.aoe++; }
    if (b.hp > 0) PH113.check(b, r);
  },
  // 頭目的回合（v72 的 enemyMain 那一層先問這裡）：undefined＝照舊，true／false＝這一手做完了（是不是重擊）
  turn(b, r) {
    const P = PH113.st(b, r);
    if (!P || P.n < 2 || r.over || !(b.hp > 0)) return undefined;
    if (b.k72 && b.k72.cur) return undefined;   // v72 的殺招正在蓄
    const m = PH113.move(b); if (!m) return undefined;
    if (!P.cur) {
      if (b.charging || b.stun) return undefined;   // 平常的重擊還沒打出、被定住的這一手照舊
      if (P.cd > 0) { P.cd--; return undefined; }
      PH113.start(b, r, m);
    }
    PH113.check(b, r);
    const c = P.cur; if (!c) return undefined;
    b.stun = false; b.charging = false;
    if (c.left > 0) {
      c.left--; c.held++;
      PH113.log(c.left ? `${b.name}還在蓄勢，再 ${c.left} 次就要使出「${m.name}」！` : `${b.name}的「${m.name}」蓄滿了，下一次出手就會打出來！`, 'boss');
      if (!c.left) { b.charging = true; b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b); return false; }
      b.hit56 = [];
      const n = b.mech === 'double' ? 2 : 1;
      for (let i = 0; i < n && r.pool > 0 && b.hp > 0; i++) Explore.enemyHit(false, n > 1 ? 0.7 : 1, i);
      b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b);
      return false;
    }
    PH113.end(b);
    Explore.shake = Math.max(Explore.shake || 0, 0.7);
    const K = KIND113[m.kind];
    try { if (K && K.release) K.release(b, r, c, m); }
    finally { b.weak = undefined; if (typeof Res65 !== 'undefined') Res65.spent(b); }
    return true;
  },
  // 頭目對隊伍出手（借 v72 的寫法）
  strike(b, o) {
    if (typeof KILL72 !== 'undefined' && KILL72.strike) return KILL72.strike(b, o);
    const s0 = b.sk42; b.sk42 = { name: o.name, aoe: !!o.aoe, verb: o.verb || `使出殺招「${o.name}」`, mul: o.mul, target: o.target || null };
    try { return Explore.enemyHit(true, 1, 0); } finally { b.sk42 = s0; }
  },
  alive(r) { return typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party.slice(); },
  heal(b, k) {
    const n = Math.min(b.hpMax - b.hp, Math.round(b.hpMax * k));
    if (n > 0) { b.hp += n; Explore.floatEnemy('+' + n, '#60ff80'); }
    return Math.max(0, n);
  },
  seal(b, ids, n) {
    b.mst = b.mst || {};
    const got = [];
    for (const t of ids) { const r = Explore.run; if (r && r.down && r.down[t]) continue; const s = b.mst[t] = b.mst[t] || {}; s.seal = Math.max(s.seal || 0, n); got.push(State.name(t)); }
    return got;
  },
};

// ---------- 殺招的種類（同一類的名字、樣子各頭目不同） ----------
// check：破解了沒｜pre：蓄勢時打中頭目的倍率｜release：打出來｜want：自動戰鬥蓄勢時優先用的招式
const KIND113 = {
  // 群體重擊，之後幾回合持續掉血
  blast: {
    check: (b, r, c) => c.dealt >= b.hpMax * 0.2,
    release(b, r, c, m) {
      PH113.strike(b, { name: m.name, aoe: true, mul: m.mul || 0.95 });
      b.ph113.dot = { n: 3, k: 0.03, text: m.dot || '傷口', col: m.col || '#ff8040' };
    },
    want: (s) => (s.mul || 0) >= 1.6 && s.type !== 'heal',
  },
  // 刺向攻擊最高的人，護體擋不住，被刺中的人放不出招式
  pierce: {
    check: (b, r, c) => c.mag >= 3,
    release(b, r, c, m) {
      const up = PH113.alive(r); if (!up.length) return;
      const t = up.slice().sort((x, y) => (Explore.atk(y) || 0) - (Explore.atk(x) || 0))[0];
      PH113.strike(b, { name: m.name, aoe: false, mul: m.mul || 2.2, target: t, noGuard: true });
      if (r.pool > 0) { const got = PH113.seal(b, [t], 2); if (got.length) PH113.log(`${got.join('、')}的經脈被封住，放不出招式！`, 'hurt'); }
    },
    want: (s) => s.type === 'mag' || !!s.qi,
  },
  // 打出來時連打好幾下；那時候有人在防禦或護體，只打得出兩下
  storm: {
    release(b, r, c, m) {
      const ok = !!b.guard || Object.keys(b.defend || {}).length > 0;
      const n = ok ? 2 : (m.hits || 5);
      if (ok) PH113.log(`${b.name}的「${m.name}」被擋下了大半，只打出了兩下。`, 'good');
      else PH113.log(`【殺招】「${m.name}」！`, 'boss');
      for (let i = 0; i < n && r.pool > 0; i++) PH113.strike(b, { name: m.name, verb: i ? (m.verb2 || '又打了一下') : (m.verb || `使出殺招「${m.name}」`), aoe: false, mul: m.mul || 0.5 });
      if (ok) PH113.broke(b, r, m, true);
    },
  },
  // 蓄勢時護住全身（傷害減半），打出來時打向全隊並補一些生命
  ward: {
    pre: () => 0.5,
    check: (b, r, c) => c.aoe >= 2,
    release(b, r, c, m) {
      PH113.strike(b, { name: m.name, aoe: true, mul: m.mul || 0.85 });
      const n = PH113.heal(b, 0.1);
      if (n) PH113.log(`${b.name}趁勢回復了生命（+${n}）。`, 'boss');
    },
    want: (s) => !!s.aoe,
  },
  // 群體攻擊，吸走生氣補自己
  drain: {
    check: (b, r, c) => c.phys >= b.hpMax * 0.15,
    release(b, r, c, m) {
      PH113.strike(b, { name: m.name, aoe: true, mul: m.mul || 0.8 });
      const n = PH113.heal(b, 0.08);
      if (n) PH113.log(`${b.name}把吸來的生氣吞了下去（生命 +${n}）。`, 'boss');
    },
    want: (s) => s.type !== 'mag' && !s.qi && s.type !== 'heal' && (s.mul || 0) > 0,
  },
  // 群體攻擊，再封住兩個人的招式
  curse: {
    check: (b, r, c) => c.magDmg >= b.hpMax * 0.12,
    release(b, r, c, m) {
      PH113.strike(b, { name: m.name, aoe: true, mul: m.mul || 0.7 });
      if (!(r.pool > 0)) return;
      const up = PH113.alive(r).slice();
      for (let i = up.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [up[i], up[j]] = [up[j], up[i]]; }   // Fisher–Yates
      const got = PH113.seal(b, up.slice(0, 2), 2);
      if (got.length) PH113.log(`${got.join('、')}被纏住了，一時放不出招式！`, 'hurt');
    },
    want: (s) => s.type === 'mag' || !!s.qi,
  },
};

// ---------- 每隻頭目各階段的殺招 ----------
// look：開始蓄勢時看得到的樣子｜desc：圖鑑上的描述（不寫破解方法）｜icon：[圖形, 配色]｜dot：持續傷害寫成什麼
const MOVE113 = {
  lavagolem: [{ name: '熔岩怒濤', kind: 'blast', look: '腳下的地面越來越燙，岩漿從裂縫裡冒了出來。', desc: '岩漿從地底湧出淹向全隊，沾上的人之後還會被燒好幾回合。', dot: '岩漿還黏在身上', col: '#ff8040', icon: ['volcano', 'ember'] }],
  zombieking: [{ name: '屍王號令', kind: 'drain', look: '王冠發出綠光，屍氣一圈一圈往外擴。', desc: '屍氣漫過全隊，吸走大家的生氣補到自己身上。', icon: ['crown', ['#9ad08a', '#2e5a28', '#f4cc48']] }],
  blackfox: [{ name: '玄尾狐火', kind: 'curse', look: '九條尾巴各點起一團紫火，慢慢圍成一圈。', desc: '狐火燒向全隊，被燒到的人有一陣子放不出招式。', icon: ['m_ninefire', 'shade'] }],
  colossus: [{ name: '千機連弩', kind: 'storm', hits: 6, mul: 0.45, verb: '胸口射出一排弩箭', verb2: '又射出一排弩箭', look: '胸口的機關打開，露出一整排弩箭。', desc: '一口氣射出好幾排弩箭，打在隊伍各處。', icon: ['m_mechvolley', 'brass'] }],
  swordsoul: [{ name: '萬劍歸宗', kind: 'pierce', look: '斷劍在它身後排成一圈，劍尖都對準了同一個人。', desc: '所有斷劍一起刺向最能打的那個人，護體也擋不住，被刺中的人有一陣子放不出招式。', icon: ['m_myriadswords', 'steel'] }],
  skywolf: [{ name: '天狼嘯月', kind: 'storm', hits: 5, mul: 0.5, verb: '踩著星光撲了上來', verb2: '又撲咬了一口', look: '仰頭長嚎，星光聚到了爪子上。', desc: '踩著星光在隊伍裡來回撲咬好幾下。', icon: ['m_starhowl', 'moon'] }],
  halberdsoul: [{ name: '方天裂地', kind: 'blast', look: '畫戟拖在地上，劃出一道燒紅的弧。', desc: '一戟劈開地面，裂縫裡的戰火燒向全隊，之後還會燒好幾回合。', dot: '戰火還在身上燒著', col: '#ff6040', icon: ['m_skyhalberd', 'blood'] }],
  xiadragon: [{ name: '霞光覆海', kind: 'ward', rounds: 3, look: '霞光化成一層水幕，把全身包了起來。', desc: '水幕包住全身，打上去的力道會被吃掉一大半；蓄滿之後掀起大浪打向全隊，自己也補回一些生命。', icon: ['m_xiawave', 'water'] }],
  yandemon: [{ name: '心魔劍獄', kind: 'pierce', look: '黑色的劍氣在它身後排成一圈。', desc: '黑色劍氣刺向最能打的那個人，護體也擋不住，被刺中的人有一陣子放不出招式。', icon: ['m_demonswords', 'shade'] }],
  guiao: [{ name: '玄甲歸墟', kind: 'ward', rounds: 3, look: '縮進殼裡，殼上的紋路一條一條亮了起來。', desc: '縮進殼裡，打上去的力道會被吃掉一大半；紋路全亮之後撞向全隊，自己也補回一些生命。', icon: ['m_turtleshell', 'deep'] }],
  qianhui: [{ name: '千悔纏心', kind: 'curse', look: '一張張哭泣的臉繞著它轉，越轉越快。', desc: '把後悔的念頭塞進全隊心裡，被纏上的人有一陣子放不出招式。', icon: ['m_regretspike', 'shade'] }],
  emberwyrm: [{ name: '燼心焚城', kind: 'blast', look: '胸口的熔核越來越亮，熱氣把四周都扭曲了。', desc: '熔核炸開，火浪掃過全隊，之後還會燒好幾回合。', dot: '火還在身上燒著', col: '#ff7030', icon: ['m_dragonbreath', 'ember'] }],
  ferrylord: [{ name: '冥河引渡', kind: 'drain', look: '船槳在地上一攪，黑色的河水慢慢漫了上來。', desc: '冥河水漫過全隊，吸走大家的生氣補到自己身上。', icon: ['m_styxwave', 'ghost'] }],
  frostfox: [{ name: '霜華千尾', kind: 'storm', hits: 6, mul: 0.42, verb: '射出一陣冰晶', verb2: '又射出一陣冰晶', look: '尾巴上的冰晶全部豎了起來，對準了你們。', desc: '冰晶像雨一樣射下來，打在隊伍各處。', icon: ['m_icefeather', 'ice'] }],
  tianshu: [{ name: '天樞轉輪', kind: 'ward', rounds: 3, look: '星盤繞著它飛快轉動，擋在身前。', desc: '星盤繞身擋住攻擊，打上去的力道會被吃掉一大半；轉滿之後放出雷光打向全隊，自己也修好一些。', icon: ['gear', 'thunder'] }],
  skyblade: [{ name: '天劍斷空', kind: 'pierce', look: '劍光越來越亮，劍尖慢慢轉向一個人。', desc: '一劍斬向最能打的那個人，護體也擋不住，被斬中的人有一陣子放不出招式。', icon: ['m_relicsword', 'gold'] }],
  meteorhound: [{ name: '隕星連墜', kind: 'storm', hits: 5, mul: 0.5, verb: '叫下一顆流星', verb2: '又落下一顆流星', look: '天上亮起一顆一顆流星，往這裡落了下來。', desc: '流星接連砸下來，打在隊伍各處。', icon: ['m_starfall', 'star'] }],
  wargeneral: [{ name: '鬼將點兵', kind: 'blast', look: '戰鼓越敲越急，陰兵在它身後列好了陣。', desc: '陰兵一起衝陣撞向全隊，被撞到的人之後好幾回合都被鬼氣纏著。', dot: '鬼氣纏在身上', col: '#c060ff', icon: ['m_ghostcharge', 'blood'] }],
  luanbird: [{ name: '鸞火焚天', kind: 'blast', look: '火焰在翅膀上越聚越多，整片天都被映紅了。', desc: '張開火翼掃過全隊，被燒到的人之後還會燒好幾回合。', dot: '鸞火還在身上燒著', col: '#ffa030', icon: ['m_fireplume', 'ember'] }],
  deepwhale: [{ name: '沉淵怒潮', kind: 'drain', look: '張開大口，把四周的海水往肚子裡吸。', desc: '把全隊捲進漩渦，吸走大家的生氣補到自己身上。', icon: ['m_pressure', 'deep'] }],
  wuxiang: [{ name: '無相鏡獄', kind: 'curse', look: '四周升起一面面鏡子，把你們團團圍住。', desc: '鏡光照向全隊，被照到的人有一陣子放不出招式。', icon: ['mirror', 'ice'] }],
  bellsoul: [{ name: '雷霆萬鈞', kind: 'blast', look: '雷雲在頭頂越積越厚，雷聲一聲比一聲近。', desc: '落雷劈向全隊，被劈中的人之後幾回合身上還會一直發麻作痛。', dot: '雷勁還在身上竄', col: '#fff080', icon: ['m_thunderdrums', 'thunder'] }],
  shazuo: [{ name: '昨日重現', kind: 'ward', rounds: 3, look: '砂一層一層堆回身上，把剛才的傷都蓋住了。', desc: '砂堆滿全身，打上去的力道會被吃掉一大半；堆滿之後整座砂身壓向全隊，自己也補回一些生命。', icon: ['m_sandwhirl', 'sand'] }],
  shaci: [{ name: '此刻凝滯', kind: 'curse', look: '半空中的砂粒排成一圈，慢慢往內收緊。', desc: '把全隊定在這一刻，被定住的人有一陣子放不出招式。', icon: ['hourglass', 'sand'] }],
  shalai: [{ name: '來日無多', kind: 'storm', hits: 6, mul: 0.45, verb: '刺出一根砂刺', verb2: '又刺出一根砂刺', look: '砂丘上的砂刺越長越高，尖端都對著你們。', desc: '砂刺接連刺出，打在隊伍各處。', icon: ['m_sandthorn', 'sand'] }],
  sisui: [
    { name: '歲簿勾銷', kind: 'pierce', look: '歲簿上浮出一個名字，筆尖慢慢落了下去。', desc: '在歲簿上勾掉一個名字，刺向最能打的那個人，護體也擋不住，被勾到的人有一陣子放不出招式。', icon: ['book', 'gold'] },
    { name: '光陰倒懸', kind: 'blast', mul: 1.05, look: '四周的時光倒著流，連影子都往回走。', desc: '把全隊捲進倒流的時光，之後幾回合身上的傷還會一直裂開。', dot: '傷口在時光倒流裡一直裂開', col: '#a0f0ff', icon: ['loop', ['#a0f0ff', '#4a3a8a', '#ffffff']] },
  ],
  shisuilong: [
    { name: '吞年', kind: 'drain', look: '張開大口，把四周的時光往肚子裡吸。', desc: '吞掉全隊的一段時光，吸走大家的生氣補到自己身上。', icon: ['m_dayeater', ['#ffd068', '#5a2a88', '#fff8e0']] },
    { name: '蝕盡萬古', kind: 'blast', mul: 1.05, look: '身後那輪黑日越來越大，光一點一點被吃掉。', desc: '黑日炸開，光陰的碎片砸向全隊，之後幾回合身上還會一直發痛。', dot: '黑日的餘燼還在身上燒著', col: '#ff5030', icon: ['m_eclipse', ['#ff5030', '#200818', '#ffd0a0']] },
  ],
};

// ---------- 變身的樣子：log 裡的描述、台詞、鬥氣 ----------
// ph[0]＝第二階段、ph[1]＝第三階段｜tf：變身時的樣子（接在名字後面）｜line：台詞｜aura：鬥氣 { k: 粒子種類, c: [主色, 暗色, 亮色] }
const PH113D = {
  _default: { ph: [{ tf: '的氣息一下子變了，又站了起來', aura: { k: ['mist', 'spark'], c: ['#e0c0ff', '#6040a0', '#ffffff'] } }] },
  lavagolem: { ph: [{ tf: '身上的岩殼一塊塊裂開，底下的岩漿翻滾著湧了出來', line: '區區凡人……竟然把吾逼到這一步！燒吧，全都燒起來！', aura: { k: ['flame', 'ember'], c: ['#ff7a30', '#c02810', '#ffe080'] } }] },
  zombieking: { ph: [{ tf: '頭上的王冠裂開，一股綠色的屍氣從身體裡衝了出來', line: '本王在墳裡睡了上百年，沒想到要被你們這些小輩逼成這樣！', aura: { k: ['mist', 'wisp'], c: ['#80e060', '#2e6a28', '#e0ffb0'] } }] },
  blackfox: { ph: [{ tf: '九條尾巴同時點起紫色的狐火，身形拉長了一截', line: '好，好得很。已經好久沒有人讓我認真了。', aura: { k: ['wisp', 'flame'], c: ['#b070ff', '#5a2a98', '#f0d8ff'] } }] },
  colossus: { ph: [{ tf: '胸口的銅板彈開，裡面的機關全速轉了起來，白煙不停往外噴', line: '損毀……過半。解除……全部限制。', aura: { k: ['steam', 'spark'], c: ['#f0ece0', '#c89040', '#fff0b0'] } }] },
  swordsoul: { ph: [{ tf: '散落一地的斷劍飛了起來，一把一把插在它身後', line: '劍斷了，劍意還在。……再來！', aura: { k: ['blade', 'spark'], c: ['#c8e8ff', '#6a8ab0', '#ffffff'] } }] },
  skywolf: { ph: [{ tf: '身上的毛一根根亮起星光，眼睛變成了兩點寒星', line: '嗷嗚——！', aura: { k: ['spark', 'wisp'], c: ['#a8c8ff', '#4a5aa8', '#ffffff'] } }] },
  halberdsoul: { ph: [{ tf: '身上的戰甲燃起暗紅色的戰火，畫戟上的紅纓整條燒了起來', line: '好！好久沒打得這麼痛快了！本將還沒倒！', aura: { k: ['flame', 'ember'], c: ['#ff5030', '#801810', '#ffd080'] } }] },
  xiadragon: { ph: [{ tf: '鱗片亮起七彩霞光，海水捲上來繞著牠轉', line: '區區凡人，也配逼本王至此？', aura: { k: ['mist', 'bubble'], c: ['#ff9ec8', '#3a90c8', '#ffffff'] } }] },
  yandemon: { ph: [{ tf: '背後竄出黑色的劍氣，一道一道排成了劍獄', line: '沒想到你心裡的劍，比我想的還硬。那我就親手把它折斷。', aura: { k: ['blade', 'mist'], c: ['#ff4060', '#401020', '#ffc0c8'] } }] },
  guiao: { ph: [{ tf: '殼上的古紋亮了起來，四周的海水開始倒著流', line: '嗚——嗡——！', aura: { k: ['bubble', 'mist'], c: ['#60a8ff', '#183878', '#d0f0ff'] } }] },
  qianhui: { ph: [{ tf: '身邊浮出一張又一張的臉，有的在哭，有的在笑', line: '好痛……這就是後悔的滋味嗎？那就讓你們也嚐一嚐。', aura: { k: ['wisp', 'mist'], c: ['#c090ff', '#402060', '#ffffff'] } }] },
  emberwyrm: { ph: [{ tf: '胸口的熔核整個亮了起來，岩漿順著鱗片往下流', line: '吼——！！', aura: { k: ['flame', 'ember'], c: ['#ff6020', '#901008', '#ffe060'] } }] },
  ferrylord: { ph: [{ tf: '斗笠底下冒出青色的鬼火，冥河水從船底漫了出來', line: '幾百年來，還沒有人能讓我停下船槳。……上船吧，這一趟不收錢。', aura: { k: ['wisp', 'mist'], c: ['#80ffd0', '#205a58', '#e0fff8'] } }] },
  frostfox: { ph: [{ tf: '尾巴上的冰晶一根根長長，四周下起了大雪', line: '竟敢傷我的尾巴……我要你們全都凍成冰雕。', aura: { k: ['snow', 'spark'], c: ['#c8f0ff', '#5ab0e0', '#ffffff'] } }] },
  tianshu: { ph: [{ tf: '身邊的星盤越轉越快，雷光在齒輪之間跳來跳去', line: '推演有誤……重新推演。這一次，不會再錯。', aura: { k: ['bolt', 'spark'], c: ['#a0d0ff', '#3a5aa0', '#ffffff'] } }] },
  skyblade: { ph: [{ tf: '劍身上的鏽一片片剝落，露出底下雪亮的劍光', line: '這一劍，等了很久了。', aura: { k: ['blade', 'spark'], c: ['#fff0a0', '#c09030', '#ffffff'] } }] },
  meteorhound: { ph: [{ tf: '身上燒起流星一樣的火尾，每走一步就落下一串火星', line: '嗷——嗚嗚——！', aura: { k: ['ember', 'spark'], c: ['#ffb040', '#a03010', '#fff0c0'] } }] },
  wargeneral: { ph: [{ tf: '四面八方響起戰鼓聲，鬼火從盔甲的縫裡燒了出來', line: '沒想到本將會被逼到這種地步……全軍聽令，死戰不退！', aura: { k: ['flame', 'mist'], c: ['#ff4030', '#501010', '#ffb080'] } }] },
  luanbird: { ph: [{ tf: '全身燃起熊熊烈火，每一根羽毛都變成了火焰', line: '沒想到吾會被逼到這一步……涅槃之火，燒盡一切！', aura: { k: ['flame', 'ember', 'flame'], c: ['#ffa030', '#e03010', '#fff8c0'] } }] },
  deepwhale: { ph: [{ tf: '背上的噴口噴出一道道水柱，四周的水越壓越重', line: '嗚————嗡！', aura: { k: ['bubble', 'mist'], c: ['#4080d0', '#102040', '#c0e8ff'] } }] },
  wuxiang: { ph: [{ tf: '身上的鏡面一塊塊翻轉，照出好幾個不一樣的你們', line: '你們看到的我，是哪一個？……都不是。', aura: { k: ['shard', 'spark'], c: ['#e0f0ff', '#7080c0', '#ffffff'] } }] },
  bellsoul: { ph: [{ tf: '頭頂的雷雲壓得更低，雷光順著身體不停往下竄', line: '本座執掌雷閣上千年，豈容爾等放肆！', aura: { k: ['bolt', 'spark'], c: ['#fff080', '#6070ff', '#ffffff'] } }] },
  shazuo: { ph: [{ tf: '身上的砂一層層剝落又堆回去，好像在重演剛才的每一下', line: '昨日之傷，本衛記得一清二楚。這一下，不會再挨。', aura: { k: ['sand', 'mist'], c: ['#e8c880', '#8a6a38', '#fff4d0'] } }] },
  shaci: { ph: [{ tf: '四周的砂粒停在半空，連風都不動了', line: '停下。此刻，不准走。', aura: { k: ['sand', 'spark'], c: ['#f0d890', '#806030', '#ffffff'] } }] },
  shalai: { ph: [{ tf: '腳下的砂丘不停往上長，長出一根根砂刺', line: '來日方長……可你們沒有來日了。', aura: { k: ['sand', 'ember'], c: ['#d8c070', '#6a5020', '#fff0b0'] } }] },
  sisui: { ph: [
    { tf: '手裡的歲簿翻開，一頁一頁飛到身邊繞著轉', line: '妨礙當值到這種地步……本靈只好認真了。', aura: { k: ['sand', 'spark'], c: ['#ffe088', '#a07830', '#fffbe8'] } },
    { tf: '手上的更漏燈碎了，身上的砂倒著往上流，整個形體換了樣子', line: '那就不照規矩了。這一次，是本靈自己要攔你們。', aura: { k: ['sand', 'spark', 'ring'], c: ['#a0f0ff', '#4a3a8a', '#ffffff'] } },
  ] },
  shisuilong: { ph: [
    { tf: '盤著的身體一圈圈收緊，背後碎掉的沙漏流出金色的砂', line: '吾吞過的歲月，比你們活過的還多。', aura: { k: ['mist', 'sand'], c: ['#ffd068', '#5a2a88', '#fff8e0'] } },
    { tf: '鱗片一片片轉黑，背脊長出骨刺，身後升起一輪被吃掉一半的太陽', line: '吼啊啊——！全都……吞掉！', aura: { k: ['flame', 'ember', 'ring'], c: ['#ff5030', '#300818', '#ffd0a0'] } },
  ] },
};

// ---------- 戰鬥接點 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore, P = PH113;
  const warn = (e) => { if (typeof console !== 'undefined') console.warn('v113', e); };

  // 擊倒的那一下：還能變身時，不放「擊倒」的頓點和慢動作
  const im0 = E.impact;
  if (im0) E.impact = function (o) {
    try {
      const r = E.run, b = r && r.battle;
      if (o && o.ko && b && b.boss && b.hp <= 0 && P.can(b, r)) arguments[0] = Object.assign({}, o, { ko: false });
    } catch (e) { warn(e); }
    return im0.apply(this, arguments);
  };

  // 毒發把頭目毒倒：變身
  if (typeof Res65 !== 'undefined' && Res65.tick) {
    const tk0 = Res65.tick;
    Res65.tick = function (b, r) {
      const out = tk0.apply(this, arguments);
      if (b && b.boss && P.shift(b, r)) return false;   // 毒到門檻以下也變身（變身後一定還站著）
      return out;
    };
  }

  // 敵人出手之後（v105 的反傷飾品在這之後扣血）：頭目被反傷打倒也變身
  for (const k of ['enemyMain', 'addAttack']) {
    const f0 = E[k];
    if (typeof f0 !== 'function') continue;
    E[k] = function () {
      const out = f0.apply(this, arguments);
      try { const r = E.run, b = r && r.battle; if (b && b.boss) P.shift(b, r); } catch (e) { warn(e); }
      return out;
    };
  }

  // 回合結束：殺招留下的持續傷害
  const re0 = E.roundEnd;
  E.roundEnd = function () {
    const r = E.run, b = r && r.battle;
    try {
      const d = b && b.ph113 && b.ph113.dot;
      if (d && d.n > 0 && b.hp > 0 && !r.over && r.hp && typeof HP42 !== 'undefined') {
        d.n--;
        const got = [];
        for (const t of HP42.alive(r)) {
          const n = Math.min(Math.round(r.hpMax[t] * d.k), Math.floor(r.hp[t] - 1));
          if (n > 0) { r.aim = t; r.pool -= n; r.aim = null; got.push(`${State.name(t)}生命 -${n}`); E.float(t, '-' + n, d.col || '#ff8040'); }
        }
        if (got.length) P.log(`${d.text}，${got.join('、')}。`, 'hurt');
        if (d.n <= 0) b.ph113.dot = null;
      }
    } catch (e) { warn(e); }
    return re0.apply(this, arguments);
  };

  // 變身演出：演出期間戰鬥的下一步先攔下來，演出完（或點畫面跳過）才放出去
  const gate = () => !!(P.fx && !E.headless && E.run && !(E.sync && E.sync(E.run)));
  const bt0 = E.beat;
  if (bt0) E.beat = function (fn, ms) {
    if (gate()) { P.fx.q.push({ f: bt0, fn }); return; }
    return bt0.call(this, fn, ms);
  };
  const lt0 = E.later;
  if (lt0) E.later = function (fn, ms) {
    if (gate()) { P.fx.q.push({ f: lt0, fn }); return; }
    return lt0.call(this, fn, ms);
  };

  // 「正在蓄力」那一行寫殺招名字
  const so0 = E.skillOf;
  if (so0) E.skillOf = function (b) {
    const c = b && b.ph113 && b.ph113.cur, m = PH113.move(b);
    if (c && m && !c.left) return { name: m.name, aoe: m.kind !== 'pierce' && m.kind !== 'storm' };
    return so0.apply(this, arguments);
  };

  // 戰鬥畫面的狀態列：第幾階段、蓄勢中
  const ms0 = E.mechStatus;
  if (ms0) E.mechStatus = function (b) {
    let h = ms0.apply(this, arguments) || '';
    try {
      const Q = b && b.ph113;
      if (Q && Q.n >= 2) h += `<div class="ph113-tag">第${'一二三四'[Q.n - 1]}階段</div>`;
      const c = Q && Q.cur, m = PH113.move(b);
      if (c && m && c.left > 0) h += `<div class="warn k72 ph113">${PHI113.img(b.id, Q.n, 22, 'ki74-warn')}殺招「${U.esc(m.name)}」蓄勢中，還要 ${c.left} 次</div>`;
    } catch (e) { warn(e); }
    return h;
  };

  // 出發前的頭目提示：這一輪會變身（看過才寫殺招）
  const tp0 = E.bossTipHTML;
  if (tp0) E.bossTipHTML = function (id) {
    let h = tp0.apply(this, arguments) || '';
    try {
      const d = ENEMIES[id];
      if (!d || !d.boss || d.arena || !(P.cyc() >= 2 || P.THREE[id])) return h;
      const rc = typeof G !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
      const seen = rc && rc.ph113k ? Object.keys(rc.ph113k).map(Number).filter(n => MOVE113[id] && MOVE113[id][n - 2]) : [];
      const n = P.THREE[id] ? '兩次' : '一次';
      h += `<div class="boss-tip k72 ph113"><b>⚠ 變身</b>${seen.length
        ? `被逼急了會變身${n}，換上新的殺招：` + seen.map(k => `${PHI113.img(id, k, 22, 'ki74-tip')}「${U.esc(MOVE113[id][k - 2].name)}」`).join('')
        : `這一輪的${U.esc(d.name)}被逼急了會換一副樣子。`}</div>`;
    } catch (e) { warn(e); }
    return h;
  };

  // 自動戰鬥：蓄勢時優先做破解的動作（跟 v72 一樣看戰法）
  if (typeof autoPlan === 'function') {
    const ap0 = autoPlan;
    autoPlan = function (id, b, r) {   // eslint-disable-line no-global-assign
      const plan = ap0.apply(this, arguments);
      try {
        const c = b && b.ph113 && b.ph113.cur, m = PH113.move(b), K = m && KIND113[m.kind];
        if (!c || !K || !K.want || !plan || r.over) return plan;
        if (plan.kind !== 'attack' && !(plan.kind === 'skill' && plan.skill && plan.skill.type !== 'heal')) return plan;
        if (typeof Brew !== 'undefined' && Brew.stOf) { const s = Brew.stOf(b, id); if (s && s.seal > 0) return plan; }
        if (plan.kind === 'skill' && K.want(plan.skill)) return plan;
        c.roll = c.roll || {};
        const R = typeof KILL72 !== 'undefined' ? KILL72.ROLL : { break: 1, balanced: 0.5, guard: 0.5, assault: 0 };
        if (c.roll[id] == null || c.roll[id].n !== c.held) c.roll[id] = { n: c.held, go: Math.random() < (R[G.tactic] != null ? R[G.tactic] : 0.5) };
        if (!c.roll[id].go) return plan;
        const qi = E.qiLeft ? E.qiLeft(id, r) : 999;
        const L = Skills.actives(id).filter(s => s && K.want(s) && qi >= (E.qiCost ? E.qiCost(s) : 0));
        if (!L.length) return plan;
        L.sort((x, y) => (y.mul || 0) - (x.mul || 0));
        return { kind: 'skill', skill: L[0] };
      } catch (e) { warn(e); return plan; }
    };
  }

  // 保險：萬一有哪條路讓頭目歸零後直接叫了 win，先變身再接著打（load 後 900ms，包在 v66 重播外面）
  const installWin = () => {
    const w0 = E.win;
    if (!w0 || w0._ph113) return;
    E.win = function () {
      try {
        const r = E.run, b = r && r.battle;
        if (b && b.boss && b.hp <= 0 && !r.over && P.can(b, r) && P.shift(b, r)) {
          if (typeof console !== 'undefined') console.warn('v113：頭目在 win 才變身', b.id);
          E.render();
          E.beat(() => E.turnStep(), E.pace ? E.pace('enemy') : 600);
          return;
        }
      } catch (e) { warn(e); }
      return w0.apply(this, arguments);
    };
    Object.keys(w0).forEach((k) => { if (!(k in E.win)) E.win[k] = w0[k]; });
    E.win._ph113 = true;
  };
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(installWin, 900));
})();

// ---------- 圖示：殺招方牌（紫框、金釘） ----------
(function () {
  if (typeof MSKI49 === 'undefined' || !MSKI49.GLYPH) return;
  for (const id in MOVE113) for (const m of MOVE113[id]) if (m.icon && !MSKI49.GLYPH[m.name]) MSKI49.GLYPH[m.name] = [m.icon[0], 0, m.icon[1]];
})();
const PHI113 = {
  canvas(id, n) {
    const m = MOVE113[id] && MOVE113[id][n - 2];
    if (!m || typeof MSKI49 === 'undefined' || typeof PX === 'undefined') return null;
    const ck = 'phi113:' + id + ':' + n;
    if (PX.cache.has(ck)) return PX.cache.get(ck);
    const S = 22, c = PX.canvas(S, S), g = c.getContext('2d');
    const INK = '#120a1a', RIM = '#a060f0', BG = '#24123a', GOLD = '#f2d470', DG = '#a8842c';
    const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.min(x, y, S - 1 - x, S - 1 - y);
      if ((x === 0 || x === S - 1) && (y === 0 || y === S - 1)) continue;
      px(x, y, d === 0 ? INK : d === 1 ? RIM : d === 2 ? PX.shade(RIM, -0.45) : BG);
    }
    for (let x = 3; x < S - 3; x++) { px(x, 3, PX.shade(BG, 0.22)); px(x, S - 4, PX.shade(BG, -0.3)); }
    g.drawImage(MSKI49.glyph({ name: m.name, aoe: m.kind !== 'pierce' && m.kind !== 'storm' }, id), 3, 3);
    for (const [x, y] of [[2, 2], [S - 3, 2], [2, S - 3], [S - 3, S - 3], [10, 1], [11, 1], [10, S - 2], [11, S - 2], [1, 10], [1, 11], [S - 2, 10], [S - 2, 11]]) px(x, y, GOLD);
    for (const [x, y] of [[1, 2], [2, 1], [S - 2, 2], [S - 3, 1], [1, S - 3], [2, S - 2], [S - 2, S - 3], [S - 3, S - 2]]) px(x, y, DG);
    // 第三階段的殺招：四邊中間多一顆紫釘
    if (n >= 3) for (const [x, y] of [[6, 1], [15, 1], [6, S - 2], [15, S - 2]]) px(x, y, '#e0b0ff');
    PX.cache.set(ck, c);
    return c;
  },
  url(id, n, scale = 2) {
    const k = 'phi113u:' + id + ':' + n + '@' + scale;
    if (PX.urlCache && PX.urlCache.has(k)) return PX.urlCache.get(k);
    const src = PHI113.canvas(id, n); if (!src) return '';
    const c = PX.canvas(src.width * scale, src.height * scale), g = c.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
    const u = c.toDataURL(); if (PX.urlCache) PX.urlCache.set(k, u); return u;
  },
  img(id, n, size = 22, cls = '') {
    if (typeof document === 'undefined') return '';
    const m = MOVE113[id] && MOVE113[id][n - 2]; if (!m) return '';
    try { const u = PHI113.url(id, n, size > 30 ? 3 : 2); return u ? `<img class="pxicon ki74 ph113i ${cls}" src="${u}" width="${size}" height="${size}" alt="" title="殺招「${m.name}」">` : ''; } catch (e) { return ''; }
  },
};

// 圖鑑：招式那一行下面加上變身後的殺招（看過才有）
(function () {
  if (typeof MSK42 === 'undefined' || !MSK42.row) return;
  const rw0 = MSK42.row;
  MSK42.row = function (id) {
    let h = rw0.apply(this, arguments) || '';
    try {
      const rc = typeof G !== 'undefined' && G && G.bestiary ? G.bestiary[id] : null;
      if (!rc || !rc.ph113k || !MOVE113[id]) return h;
      for (const k of Object.keys(rc.ph113k).map(Number).sort()) {
        const m = MOVE113[id][k - 2]; if (!m) continue;
        h += `<div class="bx-row k72 ph113"><b>殺招</b>${PHI113.img(id, k, 22, 'ki74-row')}${U.esc(m.name)}<small>（第${'一二三四'[k - 1]}階段${rc.ph113b && rc.ph113b[k] ? '・破解過' : ''}）</small>：${m.desc}</div>`;
      }
    } catch (e) { }
    return h;
  };
})();
