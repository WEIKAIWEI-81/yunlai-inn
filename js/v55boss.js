// ============================================================
//  v55 頭目的小怪與召喚
//  ・每隻頭目開場都帶著兩隻跟牠有關的小怪
//  ・開場的小怪全倒之後，頭目輪到自己時有機會召喚新的小怪：血越少越常叫，但不會每次都叫
//  ・召喚不算一回合：先叫出小怪，頭目照樣出招；新叫出來的小怪這回合不動
//  ・召喚出來的小怪只掉魄，其他東西都不掉
// ============================================================
const BOSS55 = {
  // start：開場帶的兩隻｜call：召喚時從這裡挑｜sk：召喚的招式名
  T: {
    // —— 第一輪 ——
    lavagolem: { start: ['lavalizard', 'emberling'], call: ['emberling', 'lavalizard'], sk: '岩漿化生' },
    zombieking: { start: ['zgeneral', 'boneknight'], call: ['zombie', 'boneknight'], sk: '召舊部' },
    blackfox: { start: ['foxguard', 'foxfire'], call: ['foxfire', 'phantom'], sk: '狐火喚靈' },
    swordsoul: { start: ['swordslave', 'swordghost'], call: ['swordghost', 'swordwisp'], sk: '劍冢迴響' },
    skywolf: { start: ['starfox', 'meteorgolem'], call: ['starfox', 'starmoth'], sk: '星嚎喚群' },
    xiadragon: { start: ['xiacarp', 'xiacrane'], call: ['xiacarp', 'xiawisp'], sk: '霞浪捲鱗' },
    // —— 第二輪 ——
    colossus: { start: ['puppet', 'gearspider'], call: ['puppet', 'mechbird'], sk: '機匣吐偶' },
    halberdsoul: { start: ['warhorse', 'banneret'], call: ['oldsoldier', 'banneret'], sk: '揮旗聚兵' },
    yandemon: { start: ['swordwisp', 'shadowblade'], call: ['shadowblade', 'swordwisp'], sk: '心魔分影' },
    guiao: { start: ['deepeel', 'lanternfish'], call: ['jiaoghost', 'swirljelly'], sk: '海眼漩渦' },
    qianhui: { start: ['regretwisp', 'maskshade'], call: ['regretwisp', 'echopuppet'], sk: '悔念成形' },
    // —— 第三輪 ——
    emberwyrm: { start: ['lavalizard', 'crystalgolem'], call: ['emberling', 'lavalizard'], sk: '熔爐孵火' },
    ferrylord: { start: ['wraith', 'ghostfire'], call: ['wraith', 'ghoul'], sk: '渡魂上岸' },
    frostfox: { start: ['phantom', 'foxguard'], call: ['phantom', 'mist'], sk: '雪中分身' },
    tianshu: { start: ['mechbird', 'gearspider'], call: ['gearspider', 'puppet'], sk: '萬機開匣' },
    skyblade: { start: ['swordcrow', 'swordslave'], call: ['swordghost', 'swordwisp'], sk: '劍林豎起' },
    meteorhound: { start: ['meteorgolem', 'starmoth'], call: ['meteorgolem', 'starfox'], sk: '流星化獸' },
    wargeneral: { start: ['wardrum', 'oldsoldier'], call: ['oldsoldier', 'banneret'], sk: '擂鼓點兵' },
    luanbird: { start: ['xiacrane', 'xiawisp'], call: ['xiacrane', 'thunderroc'], sk: '百鳥來朝' },
    deepwhale: { start: ['lanternfish', 'deepeel'], call: ['lanternfish', 'swirljelly'], sk: '鯨歌引魚' },
    wuxiang: { start: ['mirrorimp', 'echopuppet'], call: ['mirrorimp', 'maskshade'], sk: '鏡中走出' },
    bellsoul: { start: ['chimepuppet', 'skyguard'], call: ['chimepuppet', 'thunderroc'], sk: '鐘聲喚守' },
    // —— 沙漏之外 ——
    shazuo: { start: ['crystalgolem', 'scorpion'], call: ['scorpion', 'crystalgolem'], sk: '流砂聚形' },
    shaci: { start: ['mirrorimp', 'shadowblade'], call: ['shadowblade', 'maskshade'], sk: '凝砂成兵' },
    shalai: { start: ['foxguard', 'phantom'], call: ['phantom', 'foxfire'], sk: '砂中來客' },
    sisui: { start: ['regretwisp', 'clockturtle'], call: ['clockturtle', 'regretwisp'], sk: '光陰回流' },
    shisuilong: { start: ['regretwisp', 'clockturtle'], call: ['regretwisp', 'echopuppet'], sk: '吐出舊日' },
  },
  GAP: 6,          // 小怪比頭目低幾級
  P0: 0.08, P1: 0.34, PMAX: 0.38,   // 召喚機會：滿血 P0，每少一成血多 P1 的一成，最多 PMAX
  LOW: 0.25,       // 頭目血少於這個比例時，一次叫兩隻
  MAX: 4,          // 一場最多叫幾次
  curL: null,
  key(b) { const d = b && (b.d || ENEMIES[b.id]); return d && d.echo ? d.echo : b && b.id; },
  of(b) { return BOSS55.T[BOSS55.key(b)] || null; },
  lv(L) { return Math.max(1, Math.round((L || 1) - BOSS55.GAP)); },
  ok(id) { return typeof ENEMIES !== 'undefined' && ENEMIES[id] && !ENEMIES[id].boss; },
  chance(b) {
    const lost = 1 - Math.max(0, Math.min(1, b.hp / b.hpMax));
    return Math.min(BOSS55.PMAX, BOSS55.P0 + BOSS55.P1 * lost);
  },
  // 這回合要不要叫
  want(b, r) {
    if (!b || !b.boss || !r || r.arena || (b.d && b.d.arena) || r.over) return false;
    const T = BOSS55.of(b);
    if (!T || !b.s55 || b.stun || b.hp <= 0 || (b.n55 || 0) >= BOSS55.MAX) return false;
    if (Explore.liveAdds(b).length) return false;   // 開場的（或上一批叫出來的）還有活著的就不叫
    return Math.random() < BOSS55.chance(b);
  },
  summon(b, r) {
    const T = BOSS55.of(b); if (!T) return;
    const pool = T.call.filter(BOSS55.ok); if (!pool.length) return;
    const n = b.hp / b.hpMax < BOSS55.LOW ? 2 : 1;
    const L = BOSS55.lv(b.L), made = [];
    for (let i = 0; i < n; i++) {
      const a = Explore.mkFoe({ id: U.pick(pool), L }, EX_MINION, i);
      a.sum55 = true; a.born55 = b.round; a.hit = 0.45;
      b.adds.push(a); made.push(a);
    }
    // 同名的加上甲、乙（只看這一批）
    const cnt = {}; for (const a of made) cnt[a.d.name] = (cnt[a.d.name] || 0) + 1;
    const k = {}; for (const a of made) if (cnt[a.d.name] > 1) { k[a.d.name] = (k[a.d.name] || 0) + 1; a.name = a.d.name + '・' + '甲乙丙丁'[k[a.d.name] - 1]; }
    b.n55 = (b.n55 || 0) + 1;
    Explore.mon(b.id, 'summon');
    if (Explore.emit) Explore.emit('bossIn', { summon: true });
    Explore.log(`${b.name}使出「${T.sk}」，叫出了${made.map(a => a.name).join('、')}！`, 'boss');
    if (typeof Bestiary !== 'undefined' && Bestiary.seen) for (const a of made) Bestiary.seen(a.id);
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  if (typeof MONSTER_TALK_P !== 'undefined') MONSTER_TALK_P.summon = [1, 0];

  // 開場的兩隻小怪
  const mf0 = E.minionsFor;
  E.minionsFor = function (id) {
    const b0 = { id, d: ENEMIES[id] }, T = BOSS55.of(b0);
    if (!T) return mf0.apply(this, arguments);
    const L = BOSS55.lv(BOSS55.curL || (ENEMIES[id] && ENEMIES[id].L));
    return T.start.filter(BOSS55.ok).slice(0, 2).map((m) => ({ id: m, L }));
  };
  const sb0 = E.startBattle;
  E.startBattle = function (spec, opts) {
    const s = typeof spec === 'string' ? { id: spec } : Array.isArray(spec) ? { id: spec[0], L: spec[1] } : spec || {};
    BOSS55.curL = s.L || (ENEMIES[s.id] && ENEMIES[s.id].L) || null;
    let out;
    try { out = sb0.apply(this, arguments); } finally { BOSS55.curL = null; }
    const b = E.run && E.run.battle;
    if (b && b.boss && b.adds && b.adds.length && BOSS55.of(b)) b.s55 = true;   // 開場有帶小怪，之後才會召喚
    return out;
  };

  // 頭目輪到自己：先看要不要召喚，再照常出招（召喚不算一回合）
  const em0 = E.enemyMain;
  E.enemyMain = function () {
    const r = E.run, b = r && r.battle;
    try { if (BOSS55.want(b, r)) BOSS55.summon(b, r); } catch (e) { }
    return em0.apply(this, arguments);
  };

  // 召喚出來的小怪：只掉魄
  const ad0 = E.addDown;
  E.addDown = function (a) {
    if (!a || !a.sum55) return ad0.apply(this, arguments);
    const keep = { gItem: E.gItem, gMoney: E.gMoney, gStone: E.gStone, log: E.log };
    const bk = typeof Bestiary !== 'undefined' ? Bestiary.kill : null;
    E.gItem = E.gMoney = E.gStone = function () { };
    E.log = function (t, c) {
      if (c === 'loot') { const m = String(t).match(/魄 \+\d+/); if (!m) return; t = `戰利品：${m[0]}`; }
      return keep.log.apply(E, [t, c].concat([].slice.call(arguments, 2)));
    };
    if (bk) Bestiary.kill = function (x) { return bk.call(this, x, []); };
    try { return ad0.apply(this, arguments); }
    finally { E.gItem = keep.gItem; E.gMoney = keep.gMoney; E.gStone = keep.gStone; E.log = keep.log; if (bk) Bestiary.kill = bk; }
  };

  // 招式表：頭目多一招「召喚」（圖鑑、戰鬥畫面看得到；蓄力不會輪到它）
  if (typeof MSK42 !== 'undefined') {
    const of0 = MSK42.of;
    MSK42.of = function (x) {
      const L = of0.apply(this, arguments);
      if (!L || !x || !x.id) return L;
      const d = ENEMIES[x.id], T = d && d.boss ? BOSS55.T[d.echo || x.id] : null;
      return T ? L.concat([{ name: T.sk, aoe: false, call: true }]) : L;
    };
    MSK42.plan = function (b) {
      if (b.sk42plan) return b.sk42plan;
      const L = (MSK42.of(b) || []).filter((s) => !s.call); if (!L.length) return null;
      if (b.sk42n == null) b.sk42n = Math.floor(Math.random() * L.length);
      b.sk42plan = L[b.sk42n % L.length]; b.sk42n++;
      return b.sk42plan;
    };
    const kind = (s) => (s.call ? '召喚' : s.aoe ? '群體' : '單體');
    MSK42.row = function (id) {
      const L = MSK42.of({ id }); if (!L || !L.length) return '';
      const ic = (s) => (typeof MSKI49 !== 'undefined' ? MSKI49.img(s, id, 22) : '');
      return `<div class="bx-row mski49-row"><b>招式</b><span class="mski49-list">${L.map((s) => `<span class="mski49-it">${ic(s)}${s.name}<small>（${kind(s)}）</small></span>`).join('')}</span></div>`;
    };
  }
  if (typeof MSKI49 !== 'undefined') {
    MSKI49.label = function (s) { return `${s.name}（${s.call ? '召喚' : s.aoe ? '群體' : '單體'}）`; };
    for (const k in BOSS55.T) if (!MSKI49.GLYPH[BOSS55.T[k].sk]) MSKI49.GLYPH[BOSS55.T[k].sk] = ['m_horde'];
  }
})();
