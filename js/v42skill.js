// ============================================================
//  v42c：妖物的招式（單體／群體）
//  ・每種妖物都有自己的招式：單體招打一個人、力道比較重；群體招掃過全隊每一個還站著的人，每人吃得比較輕
//  ・一般妖物、小兵：第二回合起偶爾使出招式（不會連著兩次）
//  ・頭目：兩招，一招單體、一招群體；每次蓄力輪流用其中一招，蓄力時就說出要用哪一招
//  ・群體招：每個人各自判定閃避；紀錄合成一行（誰扣了多少、誰閃開了）
//  ・圖鑑：打倒之後記下招式（單體／群體）
//  （載入順序：… → v42hp → v42skill；無頭模擬也要載入）
// ============================================================

const MSK42 = {
  // 倍率：單體招（一般妖物、小兵）｜群體招每人（一般妖物、小兵）｜頭目蓄力的群體招每人（乘在蓄力重擊上）
  // v44 平衡：拆分個人體力條後，頭目群體招改為 0.40（全隊約 1.2× 總傷），避免非鐵鍋流派被一回合秒殺
  ONE: 1.3, AOE: 0.55, BOSS_AOE: 0.40,
  // 頭目蓄力的單體重擊倍率（v42hp 的 mitigate 讀這個）｜鐵鍋護身擋下後剩的傷害 [一般, 堅守]
  BOSS_ONE: 0.78, GUARD: [0.45, 0.4],
  // 頭目被定住的機會（乘在原本的機會上）｜被定住之後幾回合內定不住
  STUN: 1, STUN_IMM: 2,
  P_MOB: 0.2, P_ELITE: 0.3, P_ADD: 0.15,
  // [招式名, 1＝群體]；頭目兩招
  T: {
    rat: [['碎石啃咬', 0]], bat: [['血翼亂舞', 1]], beetle: [['甲殼衝撞', 0]], lizard: [['地脈撕咬', 0]],
    cavelord: [['甩尾橫掃', 1]], crystalgolem: [['晶石崩落', 1]], scorpion: [['毒鉤穿刺', 0]], lavalizard: [['噴吐火焰', 1]],
    emberling: [['爆燃', 1]], wisp: [['冷光侵體', 0]], wilddog: [['撲咬咽喉', 0]], vine: [['藤蔓纏身', 0]],
    owl: [['俯衝啄擊', 0]], zombie: [['屍爪撕扯', 0]], ghostfire: [['鬼火四散', 1]], skeleton: [['骨刃劈砍', 0]],
    ghoul: [['腐牙撕咬', 0]], wraith: [['怨念哀號', 1]], horde: [['屍潮湧上', 1]], tombguard: [['石斧橫劈', 1]],
    boneknight: [['白骨連斬', 0]], zgeneral: [['屍將重拳', 0]], tanuki: [['幻形偷襲', 0]], wildfox: [['利爪連抓', 0]],
    bamboospirit: [['竹葉飛刃', 1]], mist: [['迷霧侵蝕', 1]], foxfire: [['狐火焚身', 0]], redfox: [['赤焰狐尾', 1]],
    foxguard: [['妖爪突襲', 0]], phantom: [['幻影分身', 1]], cograt: [['齒輪啃咬', 0]], puppet: [['偃甲劈砍', 0]],
    mechbird: [['木羽連射', 1]], swordwisp: [['劍氣穿心', 0]], swordghost: [['殘劍亂舞', 1]], swordslave: [['斷劍直刺', 0]],
    starfox: [['星光爪', 0]], jaderabbit: [['月杵搗擊', 0]], meteorgolem: [['隕石砸地', 1]], oldsoldier: [['亡兵長槍', 0]],
    warhorse: [['鐵蹄踐踏', 1]], banneret: [['戰旗橫掃', 1]], xiacrab: [['巨螯夾擊', 0]], xiacrane: [['鶴唳長空', 1]],
    peachspirit: [['桃枝鞭笞', 0]], xiafox: [['霞尾橫掃', 1]], xiawisp: [['霞光灼燒', 0]], jadegolem: [['玉拳崩山', 1]],
    wreckbone: [['鏽錨猛砸', 0]], jiaoghost: [['鮫歌惑心', 1]], swirljelly: [['觸鬚電擊', 0]], lanternfish: [['深淵巨口', 0]],
    mirrorimp: [['碎鏡飛散', 1]], shadowblade: [['影刃', 0]], regretwisp: [['悔恨低語', 1]], echopuppet: [['回音震波', 1]],
    cloudspirit: [['雷雲壓頂', 1]], thunderroc: [['雷爪', 0]], skyguard: [['天戟突刺', 0]], chimepuppet: [['鐘聲震盪', 1]],
    gearspider: [['千足穿刺', 0]], swordcrow: [['寒羽如刀', 1]], starmoth: [['星砂飛揚', 1]], wardrum: [['戰鼓震天', 1]],
    xiacarp: [['躍瀑衝撞', 0]], deepeel: [['吞舟一咬', 0]], maskshade: [['千面舞', 1]], clockturtle: [['玄甲撞擊', 0]],
    // 頭目
    lavagolem: [['熔岩重拳', 0], ['岩漿噴發', 1]], zombieking: [['王屍爪', 0], ['屍氣瀰漫', 1]],
    blackfox: [['玄尾穿心', 0], ['九尾狐火', 1]], colossus: [['巨像重錘', 0], ['機關橫掃', 1]],
    swordsoul: [['無名一劍', 0], ['萬劍歸宗', 1]], skywolf: [['天狼噬', 0], ['星嚎', 1]],
    halberdsoul: [['方天一戟', 0], ['橫掃千軍', 1]], xiadragon: [['蛟牙', 0], ['霞潮翻湧', 1]],
    yandemon: [['心魔一劍', 0], ['劍心亂舞', 1]], guiao: [['巨鰲咬合', 0], ['玄溟巨浪', 1]],
    qianhui: [['悔之刺', 0], ['千悔夢魘', 1]], emberwyrm: [['燼心龍爪', 0], ['地龍吐息', 1]],
    ferrylord: [['渡魂槳', 0], ['冥河倒灌', 1]], frostfox: [['冰晶狐爪', 0], ['霜雪漫天', 1]],
    tianshu: [['天樞光柱', 0], ['萬機齊發', 1]], skyblade: [['遺鋒一擊', 0], ['天劍旋斬', 1]],
    meteorhound: [['天狗吞月', 0], ['隕星墜', 1]], wargeneral: [['破陣一刀', 0], ['鬼兵衝陣', 1]],
    luanbird: [['鸞喙', 0], ['九霄焚羽', 1]], deepwhale: [['巨鯨撞擊', 0], ['深淵水壓', 1]],
    wuxiang: [['無相一指', 0], ['萬象鏡光', 1]], bellsoul: [['鐘杵', 0], ['無始鐘鳴', 1]],
    shazuo: [['昨日之拳', 0], ['流砂倒捲', 1]], shaci: [['此刻一擊', 0], ['凝時砂暴', 1]],
    shalai: [['來日荊棘', 0], ['砂丘崩塌', 1]], sisui: [['歲月一刻', 0], ['光陰逆流', 1]],
  },
  // 表上沒有的妖物：依出手的樣子給一招
  WIDE: { slam: 1, wave: 1, sweep: 1, tail: 1, breath: 1 },
  FALL: { slam: '重擊', wave: '浪潮', sweep: '橫掃', tail: '甩尾', breath: '吐息', bite: '撕咬', claw: '利爪', sting: '穿刺', spit: '噴吐', spell: '妖術', slash: '劈砍', peck: '啄擊', rush: '衝撞', vine: '纏繞', sword: '劍擊', beam: '光束' },

  // 這隻妖物的招式：[{ name, aoe }]（殘影用本尊的招）
  of(x) {
    if (!x || !x.id) return null;
    const d = typeof ENEMIES !== 'undefined' ? ENEMIES[x.id] : null;
    if (!d) return null;   // 比武的對手（人）沒有妖物招式
    const id = d.echo || x.id;
    let t = MSK42.T[id];
    if (!t) {
      const M = typeof MFX39 !== 'undefined' ? MFX39 : null;
      const f = M ? (M.form && M.form[d.spr]) || ((M.tagOrder || []).map(k => (d.tags || []).includes(k) ? M.tag[k] : null).find(Boolean)) || 'claw' : 'claw';
      const wide = !!MSK42.WIDE[f], nm = MSK42.FALL[f] || '猛擊';
      t = d.boss ? [[nm === '重擊' ? '猛擊' : nm, 0], [wide ? nm : '橫掃', 1]] : [[nm, wide ? 1 : 0]];
    }
    return t.map(([name, aoe]) => ({ name, aoe: !!aoe }));
  },
  // 頭目：這次蓄力要用的招（輪流；第一次隨機）
  plan(b) {
    if (b.sk42plan) return b.sk42plan;
    const L = MSK42.of(b); if (!L || !L.length) return null;
    if (b.sk42n == null) b.sk42n = Math.floor(Math.random() * L.length);
    b.sk42plan = L[b.sk42n % L.length]; b.sk42n++;
    return b.sk42plan;
  },
  mk(s, boss) {
    if (!s) return null;
    return { name: s.name, aoe: s.aoe, verb: `使出「${s.name}」`, mul: s.aoe ? (boss ? MSK42.BOSS_AOE : MSK42.AOE) : (boss ? 1 : MSK42.ONE) };
  },
  // 圖鑑的一行
  row(id) {
    const L = MSK42.of({ id }); if (!L || !L.length) return '';
    return `<div class="bx-row"><b>招式</b>${L.map(s => `${s.name}<small>（${s.aoe ? '群體' : '單體'}）</small>`).join('、')}</div>`;
  },
  // 群體招：輪流打每一個還站著的人，紀錄合成一行
  sweep(x, sk, call, guardTail) {
    const r = Explore.run;
    const ids = typeof HP42 !== 'undefined' && r.hp ? HP42.alive(r) : r.party.slice();
    sk.res = [];
    const buf = MSK42.buf = [];
    let landed = false, out;
    try {
      ids.forEach((id, j) => {
        if (!(r.pool > 0) || r.over || (x && !(x.hp > 0))) return;   // 出招的妖物被反擊打倒，後面的人就不再挨打
        sk.target = id; sk.j = j;
        const o = call(j);
        if (o !== false) { landed = true; out = o; }
      });
    } finally { MSK42.buf = null; }
    const parts = sk.res.map(e => e.dodge ? `${State.name(e.id)}閃開了` : `${State.name(e.id)}生命 -${e.dmg}`);
    { const li = sk.res.map(e => !e.dodge).lastIndexOf(true); if (landed && li >= 0) parts[li] += guardTail(); }   // 減傷的字跟在最後一個挨打的人後面
    if (parts.length) Explore.log(`${x.name}${sk.verb}打向全隊，${parts.join('、')}。`, landed ? 'hurt' : 'good');
    for (const [t, c] of buf) (MSK42.lg0 || Explore.log).call(Explore, t, c);   // 外層的掛鉤當時已經看過這些字了
    return landed ? out : false;
  },
};

(function () {
  if (typeof Explore === 'undefined') return;
  const run = () => Explore.run;
  const tail = (b) => () => b.guard ? `（${b.guardName || '護體'}擋下大半）` : Object.keys(b.defend || {}).length ? '（防禦減傷）' : '';
  Explore.skillOf = function (b) { return b && b.boss ? MSK42.plan(b) : null; };

  // 群體招打下去的時候，其他紀錄（中毒、反擊、誰倒下）排在合成的那一行後面
  const lg0 = MSK42.lg0 = Explore.log;
  Explore.log = function (text, cls) { if (MSK42.buf) { MSK42.buf.push([text, cls]); return; } return lg0.apply(this, arguments); };

  // 主將這一下：要不要使出招式
  const em0 = Explore.enemyMain;
  Explore.enemyMain = function () {
    const r = run(), b = r && r.battle;
    if (!b || b.sk42 || !MSK42.of(b)) return em0.apply(this, arguments);
    let sk = null;
    if (b.boss) { if (b.charging && !b.stun) sk = MSK42.mk(MSK42.plan(b), true); }
    else if (!b.stun && (b.round || 1) >= 2 && !b.sk42cd && Math.random() < (b.elite ? MSK42.P_ELITE : MSK42.P_MOB)) sk = MSK42.mk(MSK42.of(b)[0], false);
    if (!b.boss) b.sk42cd = sk ? 1 : 0;   // 不會連著兩回合都用招
    b.sk42 = sk;
    try { return em0.apply(this, arguments); }
    finally { b.sk42 = null; if (!b.charging) b.sk42plan = null; }
  };
  const eh0 = Explore.enemyHit;
  Explore.enemyHit = function (heavy, mul, i) {
    const r = run(), b = r && r.battle, sk = b && b.sk42;
    if (!sk || sk.busy) return eh0.apply(this, arguments);
    sk.busy = true;
    try {
      if (!sk.aoe) return eh0.apply(this, arguments);
      return MSK42.sweep(b, sk, (j) => eh0.call(this, heavy, mul, j), tail(b));
    } finally { sk.busy = false; sk.res = null; sk.target = null; }
  };
  // 小兵：偶爾也用招
  const aa0 = Explore.addAttack;
  Explore.addAttack = function (a) {
    const r = run(), b = r && r.battle;
    if (!b || !a || a.stun || a.sk42 || !MSK42.of(a)) return aa0.apply(this, arguments);
    const use = (b.round || 1) >= 2 && !a.sk42cd && Math.random() < MSK42.P_ADD;
    a.sk42cd = use ? 1 : 0;
    if (!use) return aa0.apply(this, arguments);
    const sk = a.sk42 = MSK42.mk(MSK42.of(a)[0], false);
    try {
      if (!sk.aoe) return aa0.apply(this, arguments);
      return MSK42.sweep(a, sk, () => aa0.call(this, a), tail(b));
    } finally { a.sk42 = null; }
  };
})();
