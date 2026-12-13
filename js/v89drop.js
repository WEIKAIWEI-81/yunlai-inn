// ============================================================
//  v89：一般妖物掉食材（2026-12-13，說明見 docs/祕境食材與深層新樓層-2026-12-13.md）
//  ・本來不掉食材的一般妖物，補上牠那一帶找得到的食材（DROP89.MAIN，寫進 ENEMIES[id].drop）
//  ・一、二周目祕境的一般妖物，另外有一點點機會掉那一帶的稀有食材（DROP89.RARE，寫進 ENEMIES[id].drops）
//  ・隨機遇到的異種：掉食材的機會乘 EX_ELITE_DROP（explore.js 的 Explore.ingDrop）
//  ・劇情裡的異種戰（墨羽、蘇嵐、姜鐵兒、玄塵的事件，赤鱗蜥王、百屍陣）照舊只掉原本那一樣，不擲另外的稀有食材
//  ・三周目深層的新妖物，另外會掉那一帶才有的稀有食材（寫在 v89deep.js）
//  ・圖鑑的掉落格子跟著列出來（bestiary.js、v86elite.js 的 dropList）
// ============================================================
const DROP89 = {
  // 本來不掉食材的妖物：[食材, 機率]
  MAIN: {
    // 後山礦坑
    bat: ['mushroom', 0.2], beetle: ['aicao', 0.2], crystalgolem: ['spring', 0.08], scorpion: ['firepepper', 0.12], emberling: ['chili', 0.25],
    // 荒山古墓
    wisp: ['aicao', 0.2], wilddog: ['mushroom', 0.2], owl: ['huangqi', 0.15], zombie: ['glutinous', 0.25], ghostfire: ['shouwu', 0.1],
    skeleton: ['wine', 0.2], ghoul: ['qiye', 0.1], wraith: ['dates', 0.2], tombguard: ['longxue', 0.04], boneknight: ['ham', 0.15], zgeneral: ['ginseng', 0.06],
    // 狐仙古林
    wildfox: ['chicken', 0.2], mist: ['bohe', 0.2], foxfire: ['osmanthus', 0.06], redfox: ['duck', 0.2], foxguard: ['wine', 0.2], phantom: ['tianma', 0.1],
    // 偃師地宮
    cograt: ['sesame', 0.2], puppet: ['tea', 0.2], mechbird: ['redbean', 0.2], gearspider: ['danggui', 0.12],
    // 孤峰劍冢
    swordwisp: ['tea', 0.2], swordghost: ['wine', 0.2], swordslave: ['huangqi', 0.15], swordcrow: ['shouwu', 0.1],
    // 摘星台
    starfox: ['lotus', 0.08], meteorgolem: ['spring', 0.1],
    // 虎牢古關
    oldsoldier: ['rice', 0.25], warhorse: ['cumin', 0.2], banneret: ['danggui', 0.15], wardrum: ['huangqi', 0.15],
    // 流霞仙島、歸墟海眼、鏡淵
    xiafox: ['peach', 0.25], wreckbone: ['icecod', 0.1], shadowblade: ['jinghua', 0.1],
    // 三周目深層（v88 的新妖物裡本來不掉的）
    magmacolossus: ['dixinsalt', 0.08], letheguard: ['lingzhi', 0.1], armillspider: ['longxue', 0.08], goldkite: ['honey', 0.15],
    ninesword: ['ginseng', 0.1], ghostarmor: ['dixinsalt', 0.08], bonedrum: ['longxue', 0.08],
  },
  // 另外一點點機會掉的稀有食材：[食材, 機率]
  RARE: {
    // 後山礦坑
    rat: ['honey', 0.03], bat: ['spring', 0.03], beetle: ['changpu', 0.03], lizard: ['spring', 0.03],
    crystalgolem: ['qixing', 0.03], scorpion: ['qixing', 0.03], lavalizard: ['longxue', 0.02], emberling: ['firepepper', 0.03],
    // 荒山古墓
    wisp: ['lingzhi', 0.03], wilddog: ['shouwu', 0.03], vine: ['lingzhi', 0.03], owl: ['honey', 0.03], zombie: ['shouwu', 0.03],
    skeleton: ['ginseng', 0.02], ghoul: ['ginseng', 0.02], wraith: ['qiye', 0.03], boneknight: ['ginseng', 0.03], zgeneral: ['longxue', 0.02],
    // 狐仙古林
    tanuki: ['honey', 0.03], wildfox: ['osmanthus', 0.03], bamboospirit: ['spring', 0.03], mist: ['spring', 0.03],
    redfox: ['goldcarp', 0.03], foxguard: ['ginseng', 0.03], phantom: ['lingzhi', 0.03],
    // 偃師地宮
    cograt: ['spring', 0.03], puppet: ['longxue', 0.02], mechbird: ['spring', 0.03], gearspider: ['longxue', 0.03],
    // 孤峰劍冢
    swordwisp: ['tianma', 0.03], swordghost: ['ginseng', 0.02], swordslave: ['shouwu', 0.03], swordcrow: ['qixing', 0.03],
    // 摘星台
    starfox: ['spring', 0.03], jaderabbit: ['lingzhi', 0.03], meteorgolem: ['qixing', 0.03], starmoth: ['lotus', 0.03],
    // 虎牢古關
    oldsoldier: ['longxue', 0.02], warhorse: ['ginseng', 0.02], banneret: ['longxue', 0.02], wardrum: ['longxue', 0.03],
    // 流霞仙島
    xiafox: ['cloudtea', 0.03],
  },
};

(function () {
  if (typeof ENEMIES === 'undefined' || typeof INGREDIENTS === 'undefined') return;
  const ok = (x) => Array.isArray(x) && INGREDIENTS[x[0]] && Number.isFinite(x[1]);
  for (const id in DROP89.MAIN) {
    const e = ENEMIES[id], x = DROP89.MAIN[id];
    if (!e || e.boss || e.drop || !ok(x)) continue;
    e.drop = x.slice();
  }
  for (const id in DROP89.RARE) {
    const e = ENEMIES[id], x = DROP89.RARE[id];
    if (!e || e.boss || !ok(x)) continue;
    e.drops = Array.isArray(e.drops) ? e.drops : [];
    if (!e.drops.some(d => d[0] === x[0]) && !(e.drop && e.drop[0] === x[0])) e.drops.push(x.slice());
  }
})();
