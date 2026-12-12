// ============================================================
//  v56：屬性——雷（五行裡的金）、木、水、火、土、仙、魔、無
//  ・相剋：雷剋木、木剋水、水剋火、火剋土、土剋雷，仙魔互剋，無屬性不受影響
//  ・妖物：每隻都有屬性和各屬性的抗性（被剋的屬性打 120%、同屬性 80%；頭目 150%／50%；個別妖物另外調）
//  ・普攻用兵器的屬性；技能用技能自己的屬性
//    兵器和技能同屬性：技能威力 +10%；兩者相剋（不論誰剋誰）：技能威力 -10%
//  ・防具：被剋防具屬性的屬性打到 120%，被同屬性打到 80%
//  ・比武（人對人）不算屬性
//  （載入順序：放在最後，包在其他人包好的函式外面）
// ============================================================
const EL56 = {
  KEYS: ['jin', 'mu', 'shui', 'huo', 'tu', 'xian', 'mo', 'wu'],
  NAME: { jin: '雷', mu: '木', shui: '水', huo: '火', tu: '土', xian: '仙', mo: '魔', wu: '無' },
  // 攻方 → 被剋的一方
  BEAT: { jin: 'mu', mu: 'shui', shui: 'huo', huo: 'tu', tu: 'jin', xian: 'mo', mo: 'xian' },
  K_WEAK: 120, K_SAME: 80,       // 妖物抗性的預設（%）
  SYN_UP: 1.1, SYN_DOWN: 0.9,    // 兵器與技能
  ARM_WEAK: 1.2, ARM_SAME: 0.8,  // 防具

  // ---------- 妖物的屬性 ----------
  MON: {
    // 後山礦坑
    rat: 'tu', bat: 'mo', beetle: 'tu', lizard: 'tu', cavelord: 'tu', crystalgolem: 'tu', scorpion: 'tu', lavalizard: 'huo', emberling: 'huo', lavagolem: 'huo',
    // 荒山古墓
    wisp: 'mo', wilddog: 'mu', vine: 'mu', owl: 'mo', zombie: 'mo', ghostfire: 'mo', skeleton: 'mo', ghoul: 'mo', wraith: 'mo', horde: 'mo', tombguard: 'tu', boneknight: 'mo', zgeneral: 'mo', zombieking: 'mo',
    // 狐仙古林
    tanuki: 'mu', wildfox: 'mu', bamboospirit: 'mu', mist: 'shui', foxfire: 'huo', redfox: 'huo', foxguard: 'mo', phantom: 'mo', blackfox: 'mo',
    // 偃師地宮
    cograt: 'jin', puppet: 'jin', mechbird: 'jin', colossus: 'jin', gearspider: 'jin', tianshu: 'jin',
    // 孤峰劍冢
    swordwisp: 'wu', swordghost: 'mo', swordslave: 'mo', swordsoul: 'wu', swordcrow: 'mo', skyblade: 'wu', yandemon: 'mo',
    // 摘星台
    starfox: 'xian', jaderabbit: 'xian', meteorgolem: 'huo', skywolf: 'xian', starmoth: 'xian', meteorhound: 'huo',
    // 虎牢古關
    oldsoldier: 'mo', warhorse: 'mo', banneret: 'mo', halberdsoul: 'mo', wardrum: 'mo', wargeneral: 'mo',
    // 流霞仙島
    xiacrab: 'shui', xiacrane: 'xian', peachspirit: 'mu', xiafox: 'xian', xiawisp: 'xian', jadegolem: 'tu', xiadragon: 'shui', xiacarp: 'shui', luanbird: 'huo',
    // 歸墟海眼
    wreckbone: 'shui', jiaoghost: 'shui', swirljelly: 'shui', lanternfish: 'shui', deepeel: 'shui', guiao: 'shui', deepwhale: 'shui',
    // 鏡淵
    mirrorimp: 'wu', shadowblade: 'mo', regretwisp: 'mo', echopuppet: 'wu', maskshade: 'wu', qianhui: 'mo', wuxiang: 'wu',
    // 雲海天闕
    cloudspirit: 'xian', thunderroc: 'jin', skyguard: 'xian', chimepuppet: 'jin', bellsoul: 'jin',
    // 三周目其他
    emberwyrm: 'huo', ferrylord: 'mo', frostfox: 'shui', clockturtle: 'tu',
    // 沙漏之外
    shazuo: 'tu', shaci: 'wu', shalai: 'mu', sisui: 'xian', shisuilong: 'mo',
  },
  // ---------- 個別妖物的抗性（蓋過預設；%） ----------
  // 頭目：被剋 150%、同屬性 50%
  BOSS_WEAK: 150, BOSS_SAME: 50,
  RES: {
    lavagolem: { shui: 130, huo: 60, wu: 90 },
    zombieking: { huo: 130, wu: 80 },
    blackfox: { jin: 130, huo: 70, wu: 70 },
    colossus: { wu: 70 },
    swordsoul: { huo: 130, wu: 50 },
    skywolf: { wu: 80 },
    halberdsoul: { tu: 120, wu: 70 },
    xiadragon: { huo: 80, wu: 80 },
    yandemon: { wu: 60 },
    guiao: { huo: 70, tu: 110, wu: 80 },
    qianhui: { huo: 120, wu: 80 },
    emberwyrm: { base: 90, shui: 165, huo: 40, wu: 80 },
    ferrylord: { base: 90, jin: 130, shui: 80, wu: 70 },
    frostfox: { base: 90, mu: 165, huo: 110, wu: 80 },
    tianshu: { base: 90, wu: 70 },
    skyblade: { base: 90, huo: 140, jin: 110, wu: 30 },
    meteorhound: { base: 90, shui: 165, wu: 80 },
    wargeneral: { base: 90, huo: 120, wu: 80 },
    luanbird: { base: 90, shui: 165, huo: 30, mo: 100, wu: 80 },
    deepwhale: { base: 90, mu: 165, jin: 120, wu: 70 },
    wuxiang: { huo: 120, shui: 90, jin: 90, mu: 90, tu: 90, xian: 100, mo: 100, wu: 0 },
    bellsoul: { base: 90, jin: 40, wu: 70 },
    shazuo: { wu: 70 },
    shaci: { xian: 120, mo: 120, wu: 20 },
    shalai: { wu: 70 },
    sisui: { wu: 50 },
    shisuilong: { wu: 60 },
    // 小兵
    mirrorimp: { wu: 50 }, echopuppet: { wu: 50 }, maskshade: { wu: 50 }, swordwisp: { wu: 60 },
  },

  // ---------- 技能的屬性（照技能名；回復、護身、增益類不算屬性） ----------
  SKILL: {
    // 雷
    '五雷正法': 'jin', '天罡雷陣': 'jin', '五雷定身符': 'jin', '定身符': 'jin', '金鈴快刀': 'jin',
    // 木
    '青嵐劍訣': 'mu', '流雲劍式': 'mu', '蘇嵐劍訣': 'mu', '藤蔓纏繞': 'mu', '穿雲箭': 'mu', '連珠箭雨': 'mu', '驚堂木': 'mu',
    // 水
    '符墨': 'shui', '照影': 'shui', '鏡照破綻': 'shui', '左右開弓': 'shui', '翻江倒海': 'shui', '破浪豪拳': 'shui', '漁叉': 'shui',
    // 火
    '狐火': 'huo', '狐火燎原': 'huo', '青丘狐火': 'huo', '隕鐵開天錘': 'huo', '蒸汽過載': 'huo', '駝鈴烈火炒': 'huo', '猛火快炒': 'huo',
    // 土
    '崩山拳': 'tu', '開山破甲錘': 'tu', '過肩摔': 'tu', '鐵尺鎖拿': 'tu', '彎刀旋舞': 'tu',
    // 仙
    '七星劍陣': 'xian', '星河倒懸': 'xian', '百味歸一': 'xian', '晨鐘': 'xian', '止水鐘意': 'xian',
    // 魔
    '方天畫戟': 'mo', '轅門射戟': 'mo', '血手印': 'mo', '紅麴潑墨': 'mo', '血煞魔焰掌': 'mo',
    // 無
    '萬劍歸宗': 'wu', '無名一劍': 'wu', '破甲錘': 'wu', '劍氣縱橫': 'wu', '飛刀': 'wu', '菜刀快斬': 'wu', '見招拆招': 'wu',
  },
  // ---------- 兵器 ----------
  WEAPON: {
    ironsword: 'wu', pudao: 'wu', huntbow: 'mu', peachcharm: 'mu', bronzebell: 'xian',
    greensword: 'mu', gauntlet: 'tu', dateCharm: 'jin', ironbow: 'mu', shanhammer: 'tu',
    qiushui: 'shui', zidian: 'jin', xuanhammer: 'tu', meteordart: 'huo', jadefan: 'xian',
    hanguang: 'shui', jiuxiao: 'jin', zhenhai: 'shui', fengling: 'huo',
    taie: 'huo', hunyuan: 'xian', lingxiao: 'mu', zhenyue: 'tu',
    wuming: 'wu', guanhong: 'mo', xuanji: 'xian', jiaowei: 'mu', wanzhong: 'xian',
    qinglan: 'mu', songfeng: 'jin', jiuwei: 'huo', bailian: 'huo', chuanyun: 'mu', zhenlang: 'shui',
    lianwen: 'shui', tiechi: 'tu', zhenyuan: 'tu', xuanhu: 'mu', tiesuan: 'jin',
  },
  // ---------- 防具 ----------
  ARMOR: {
    copperring: 'wu', leather: 'mu', softarmor: 'mu', chainmail: 'jin', heartmirror: 'xian', scalemail: 'shui',
    cloudrobe: 'xian', tortoise: 'shui', coldiron: 'tu', silkguard: 'mu', jadeshroud: 'tu', mingwang: 'huo',
  },

  cur: null,   // 正在出手的人：{ id, s }
  note: null,  // 這一下的相剋（寫進戰鬥紀錄）
  inc: null,   // 正在挨打：{ el, t }

  // ---------- 查表 ----------
  on() { const r = typeof Explore !== 'undefined' && Explore.run; return !!(r && !r.arena); },
  monEl(id) {
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null;
    if (!d || d.look || d.arena) return 'wu';
    if (EL56.MON[id]) return EL56.MON[id];
    if (d.echo && EL56.MON[d.echo]) return EL56.MON[d.echo];
    const T = d.tags || [];
    if (T.includes('fire')) return 'huo';
    if (T.includes('undead')) return 'mo';
    if (T.includes('plant')) return 'mu';
    if (T.includes('stone')) return 'tu';
    return 'wu';
  },
  res(id) {
    const el = EL56.monEl(id), R = {};
    for (const k of EL56.KEYS) R[k] = 100;
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null;
    const boss = !!(d && (d.boss || (d.echo && ENEMIES[d.echo] && ENEMIES[d.echo].boss)));
    if (el !== 'wu') {
      R[el] = boss ? EL56.BOSS_SAME : EL56.K_SAME;
      for (const a in EL56.BEAT) if (EL56.BEAT[a] === el) R[a] = boss ? EL56.BOSS_WEAK : EL56.K_WEAK;
    }
    const o = EL56.RES[id] || (d && d.echo && EL56.RES[d.echo]);
    if (o && o.base) for (const k of EL56.KEYS) if (R[k] === 100) R[k] = o.base;   // 弱點以外的屬性都略有抵抗
    if (o) for (const k of EL56.KEYS) if (o[k] != null) R[k] = o[k];
    return R;
  },
  k(id, el) { const d = typeof ENEMIES !== 'undefined' ? ENEMIES[id] : null; if (!d || d.look || d.arena) return 1; const v = EL56.res(id)[el || 'wu']; return v == null ? 1 : v / 100; },
  isDmg(s) { return !!(s && (s.type === 'atk' || s.type === 'mag')); },
  skillEl(s) { if (!s || !EL56.isDmg(s)) return null; return EL56.SKILL[s.name] || 'wu'; },
  weaponEl(cid) { const c = typeof G !== 'undefined' && G.companions && G.companions[cid]; return (c && c.weapon && EL56.WEAPON[c.weapon]) || 'wu'; },
  armorEl(cid) { const c = typeof G !== 'undefined' && G.companions && G.companions[cid]; return (c && c.arm && EL56.ARMOR[c.arm]) || 'wu'; },
  // 兵器與技能：同屬性 +10%、相剋 -10%
  syn(cid, s) {
    const w = EL56.weaponEl(cid), e = EL56.skillEl(s);
    if (!e || w === 'wu' || e === 'wu') return 1;
    if (w === e) return EL56.SYN_UP;
    if (EL56.BEAT[w] === e || EL56.BEAT[e] === w) return EL56.SYN_DOWN;
    return 1;
  },
  // 防具：被剋 120%、同屬性 80%
  armK(cid, el) {
    const a = EL56.armorEl(cid);
    if (!el || a === 'wu' || el === 'wu') return 1;
    if (EL56.BEAT[el] === a) return EL56.ARM_WEAK;
    if (el === a) return EL56.ARM_SAME;
    return 1;
  },
  // 這一下用什麼屬性打
  atkOf(id) {
    const c = EL56.cur;
    if (c && c.id === id && c.s && EL56.isDmg(c.s)) return { el: EL56.skillEl(c.s), syn: EL56.syn(id, c.s) };
    return { el: EL56.weaponEl(id), syn: 1 };
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const mark = (k, x, isAdd) => {
    // 戰鬥紀錄：主將那一下的相剋優先
    const nt = k <= 0.05 ? '幾乎沒有作用' : k >= 1.15 ? '剋制' : k <= 0.9 ? '被抵抗' : null;
    if (nt && (!isAdd || !EL56.note)) EL56.note = nt;
    if (E.headless) return;
    let t = null, c = null;
    if (k <= 0.05) { t = '無效'; c = '#b8c0d0'; }
    else if (k >= 1.15) { t = '剋'; c = '#ffb030'; }
    else if (k <= 0.9) { t = '抗'; c = '#9ab0d8'; }
    if (!t) return;
    if (isAdd) E.floaters.push({ x: E.addX(x) + 10, y: 98, text: t, color: c, t: 0 });
    else if (E.floatEnemy) E.floatEnemy(t, c);
  };

  // —— 出手的人和招式 ——
  const md0 = E.memberDo;
  E.memberDo = function (id, plan) {
    const keep = EL56.cur;
    EL56.cur = { id, s: plan && plan.kind === 'skill' ? plan.skill : null };
    EL56.note = null;
    try { return md0.apply(this, arguments); } finally { EL56.cur = keep; EL56.note = null; }
  };
  // 「造成 N 點傷害」那一行後面註明相剋
  const lg0 = E.log;
  E.log = function (text, cls) {
    if (EL56.note && typeof text === 'string' && /點傷害/.test(text)) {
      const nt = EL56.note; EL56.note = null;
      text = text.replace(/點傷害(（會心！）)?/, (m) => `${m}（${nt}）`);
      arguments[0] = text;
    }
    return lg0.apply(this, arguments);
  };

  // —— 打頭目／主要的敵人：抗性連防禦一起縮放，等於把扣完防禦的傷害乘上倍率 ——
  const he0 = E.hitEnemy;
  E.hitEnemy = function (raw, crit, id, o) {
    const r = E.run, b = r && r.battle;
    if (!b || r.arena) return he0.apply(this, arguments);
    const a = EL56.atkOf(id), kE = EL56.k(b.id, a.el), f = kE * a.syn;
    if (Math.abs(f - 1) < 1e-6) return he0.apply(this, arguments);
    const d0 = b.def;
    b.def = d0 * f;
    let out;
    try { out = he0.call(this, raw * f, crit, id, o); } finally { b.def = d0; }
    if (out >= 0) mark(kE, b, false);
    return out;
  };
  const ha0 = E.hitAdd;
  E.hitAdd = function (x, raw, crit, id, o) {
    const r = E.run;
    if (!x || !r || r.arena) return ha0.apply(this, arguments);
    const a = EL56.atkOf(id), kE = EL56.k(x.id, a.el), f = kE * a.syn;
    if (Math.abs(f - 1) < 1e-6) return ha0.apply(this, arguments);
    const d0 = x.def;
    x.def = d0 * f;
    let out;
    try { out = ha0.call(this, x, raw * f, crit, id, o); } finally { x.def = d0; }
    mark(kE, x, true);
    return out;
  };

  // —— 挨打：先決定打誰，算減傷時把防具的屬性算進去 ——
  const hitBy = (f0, who, sk) => function () {
    const r = E.run;
    if (!r || r.arena || !r.party) return f0.apply(this, arguments);
    const x = who(r); if (!x) return f0.apply(this, arguments);
    const s = sk(x);
    const H = typeof HP42 !== 'undefined' ? HP42 : null;
    let t = s && s.target ? s.target : null, swap = false, p0 = null;
    if (!t && r.hp && H && H.pick) { t = H.pick(r); p0 = H.pick; H.pick = () => t; swap = true; }
    const keep = EL56.inc;
    EL56.inc = t ? { el: EL56.monEl(x.id), t, x } : null;
    try { return f0.apply(this, arguments); }
    finally { EL56.inc = keep; if (swap) H.pick = p0; }
  };
  // 這一下真正打到誰：群體招會輪流換目標（v42skill 每打一個人就換 sk42.target），要看當下那一個人的防具
  const hitNow = (I) => { const s = I.x && I.x.sk42; return (s && s.aoe && s.target) || I.t; };
  const eh0 = E.enemyHit;
  E.enemyHit = hitBy(eh0, (r) => r.battle, (b) => b.sk42 || null);
  const aa0 = E.addAttack;
  E.addAttack = function (a) { return hitBy(aa0, () => a, (x) => x.sk42 || null).apply(this, arguments); };
  const mi0 = E.mitigate;
  E.mitigate = function (dmg) {
    let out = mi0.apply(this, arguments);
    const I = EL56.inc;
    if (I && I.t) out *= EL56.armK(hitNow(I), I.el);
    return out;
  };

  // —— 自動選招：選到的招式被抵抗得太多，就換成別的招式或普攻 ——
  if (typeof autoPlan === 'function') {
    const ap0 = autoPlan;
    autoPlan = function (id, b, r) {   // eslint-disable-line no-global-assign
      const p = ap0.apply(this, arguments);
      try { return EL56.replan(id, b, r, p) || p; } catch (e) { return p; }
    };
  }
  EL56.replan = function (id, b, r, p) {
    if (!p || !b || !r || r.arena || p.kind !== 'skill' || !EL56.isDmg(p.skill)) return p;
    const s0 = p.skill;
    if (s0.stun || s0.broken || s0.shatter || s0.interrupt || s0.weak) return p;   // 這些是為了效果才出的招
    const live = E.liveAdds ? E.liveAdds(b) : [];
    const tg = E.aimMain ? (E.aimMain(p, b) ? b : E.target(b)) : b;
    const mir = (x) => (E.mirror ? E.mirror(x) : false);
    const f = (s) => EL56.k(tg.id, EL56.skillEl(s)) * EL56.syn(id, s);
    if (f(s0) >= 0.85) return p;
    const qi = E.qiLeft ? E.qiLeft(id, r) : 999;
    const val = (s) => {
      let m = (s.converge && !live.length ? s.converge : (s.mul || 1)) * f(s);
      if (s.aoe) m *= (mir(b) ? 0 : 1) + 0.8 * live.filter((a) => !mir(a)).length;
      return m;
    };
    let best = { p, v: val(s0) };
    for (const s of (Skills.actives(id) || [])) {
      if (!EL56.isDmg(s) || s === s0 || (s.once && b.used && b.used[id + ':' + s.name])) continue;
      if (E.qiCost && qi < E.qiCost(s)) continue;
      const v = val(s);
      if (v > best.v * 1.15) best = { p: { kind: 'skill', skill: s }, v };
    }
    const vb = EL56.k(tg.id, EL56.weaponEl(id));
    if (vb > best.v * 1.15) best = { p: { kind: 'attack' }, v: vb };
    return best.p;
  };
})();
