// 營業第 3 包：原本的 5 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v37brew、v38herb、v39cook、v39shop、v44b

;
// ===== [v37brew.js] 藥材、配藥、妖物異狀與藥效（v84 藥方點了才選取，缺的材料可以直接買：`Brew.rumorLack`、`Brew… =====
// 用途：藥材、配藥、妖物異狀與藥效（v84 藥方點了才選取，缺的材料可以直接買：`Brew.rumorLack`、`Brew.buyLack`）
// v37：藥材、配藥、妖物的狀態
// ・田園多了藥材：普通的直接種，稀有的要白芷；藥材也是食材（放在同一個庫存，v38 起取得方式見 v38herb.js）
// ・「製作」頁：同一個鍋子試做，食材＋藥材配對了學會新菜或藥方；藥方之後照方配製
// ・客人的傳聞會提到藥方
//   （v84：點聽來的藥方會列出要用的材料，跟研發的傳聞一樣可以「把有的放進鍋裡」「購買不足的材料」）
// ・妖物會讓隊員中毒、虛弱、封氣；功能性的藥在夜探時從「藥囊」服用，今晚外出有效

const HERBS = {
  gancao:  { name: '甘草',       tier: 1 },
  jinyin:  { name: '金銀花',     tier: 1 },
  aicao:   { name: '艾草',       tier: 1 },
  bohe:    { name: '薄荷',       tier: 1 },
  danggui: { name: '當歸',       tier: 1 },
  huangqi: { name: '黃耆',       tier: 1 },
  shouwu:  { name: '何首烏',     tier: 3 },
  tianma:  { name: '天麻',       tier: 3 },
  qiye:    { name: '七葉一枝花', tier: 3 },
  changpu: { name: '九節菖蒲',   tier: 3 },
  qixing:  { name: '七星草',     tier: 4, src: '後山礦坑第三層以下（白芷加入後）' },
  longxue: { name: '龍血竭',     tier: 5 },
};
// v38：藥材也是食材（同一個庫存；常見的在市集賣，其他的 rare 不上市集）
Object.assign(INGREDIENTS, {
  gancao:  { name: '甘草',       price: 6,   herb: true },
  bohe:    { name: '薄荷',       price: 5,   herb: true, season: [1, 0.8, 1, 1.4] },
  aicao:   { name: '艾草',       price: 4,   herb: true, season: [0.7, 1, 1.2, 1.5] },
  jinyin:  { name: '金銀花',     price: 8,   herb: true, season: [1.2, 0.8, 1, null] },
  danggui: { name: '當歸',       price: 14,  herb: true, rare: true },
  huangqi: { name: '黃耆',       price: 14,  herb: true, rare: true },
  shouwu:  { name: '何首烏',     price: 45,  herb: true, rare: true },
  tianma:  { name: '天麻',       price: 48,  herb: true, rare: true },
  qiye:    { name: '七葉一枝花', price: 52,  herb: true, rare: true },
  changpu: { name: '九節菖蒲',   price: 46,  herb: true, rare: true },
  qixing:  { name: '七星草',     price: 95,  herb: true, rare: true },
  longxue: { name: '龍血竭',     price: 160, herb: true, rare: true },
});

// 藥材種在田園（herb：收成進藥櫃；needHerbalist：要白芷）
Object.assign(CROPS, {
  h_gancao:  { name: '甘草',       seed: 3,  days: 3, yield: [3, 5], item: 'gancao',  seasons: [0, 1, 2],    herb: true },
  h_jinyin:  { name: '金銀花',     seed: 3,  days: 3, yield: [3, 5], item: 'jinyin',  seasons: [0, 1],       herb: true },
  h_aicao:   { name: '艾草',       seed: 2,  days: 2, yield: [3, 5], item: 'aicao',   seasons: [0, 1, 2],    herb: true },
  h_bohe:    { name: '薄荷',       seed: 2,  days: 2, yield: [3, 5], item: 'bohe',    seasons: [1, 2],       herb: true },
  h_danggui: { name: '當歸',       seed: 5,  days: 4, yield: [2, 4], item: 'danggui', seasons: [2, 3],       herb: true },
  h_huangqi: { name: '黃耆',       seed: 5,  days: 4, yield: [2, 4], item: 'huangqi', seasons: [0, 2, 3],    herb: true },
  h_shouwu:  { name: '何首烏',     seed: 40, days: 7, yield: [1, 2], item: 'shouwu',  seasons: [0, 1, 2, 3], herb: true, needHerbalist: true },
  h_tianma:  { name: '天麻',       seed: 45, days: 6, yield: [1, 2], item: 'tianma',  seasons: [2, 3],       herb: true, needHerbalist: true },
  h_qiye:    { name: '七葉一枝花', seed: 50, days: 8, yield: [1, 2], item: 'qiye',    seasons: [1],          herb: true, needHerbalist: true },
  h_changpu: { name: '九節菖蒲',   seed: 45, days: 7, yield: [1, 2], item: 'changpu', seasons: [0],          herb: true, needHerbalist: true },
});

// 妖物讓隊員陷入的狀態（戰鬥結束就消失）
const BREW_STATUS = {
  poison: { name: '中毒', turns: 3, per: 0.02, hit: '中了毒！',                   desc: '每回合扣中毒那個人的生命' },
  weak:   { name: '虛弱', turns: 3, mul: 0.75, hit: '被吸走了力氣，陷入虛弱！',   desc: '造成的傷害變低' },
  seal:   { name: '封氣', turns: 2,            hit: '的經脈被封住，放不出招式！', desc: '不能放招式，只能普攻' },
};
const ENEMY_STATUS = {
  scorpion: 'poison', bat: 'poison', beetle: 'poison', vine: 'poison', zombie: 'poison', ghoul: 'poison', mist: 'poison', swirljelly: 'poison',
  wisp: 'weak', ghostfire: 'weak', wraith: 'weak', swordghost: 'weak', banneret: 'weak', jiaoghost: 'weak', regretwisp: 'weak',
  owl: 'seal', foxfire: 'seal', phantom: 'seal', mirrorimp: 'seal', shadowblade: 'seal', echopuppet: 'seal', chimepuppet: 'seal',
};

// 功能性的藥（不在藥鋪賣，只能自己配；珍品以上會帶到下一輪）
Object.assign(POTIONS, {
  jiedu:    { name: '解毒散',   tier: 1, brew: true, cure: ['poison'],                 desc: '解除全隊的中毒' },
  dali:     { name: '大力散',   tier: 1, brew: true, dmg: 1.08,                        desc: '今晚外出：攻擊 +8%' },
  hushen:   { name: '護身散',   tier: 1, brew: true, taken: 0.94,                      desc: '今晚外出：受到的傷害 -6%' },
  qingxin:  { name: '清心丹',   tier: 2, brew: true, cure: ['poison', 'weak', 'seal'], desc: '解除全隊的中毒、虛弱、封氣' },
  longhu:   { name: '龍虎丹',   tier: 2, brew: true, dmg: 1.15,                        desc: '今晚外出：攻擊 +15%' },
  jingang:  { name: '金剛散',   tier: 2, brew: true, taken: 0.88,                      desc: '今晚外出：受到的傷害 -12%' },
  xingshen: { name: '醒神丹',   tier: 2, brew: true, crit: 0.08,                       desc: '今晚外出：會心率 +8%' },
  lieyang:  { name: '烈陽丹',   tier: 3, brew: true, dmg: 1.22,                        desc: '今晚外出：攻擊 +22%' },
  xuangui:  { name: '玄龜丹',   tier: 3, brew: true, taken: 0.82,                      desc: '今晚外出：受到的傷害 -18%' },
  baicao:   { name: '百草丹',   tier: 3, brew: true, immune: true,                     desc: '今晚外出：不會中毒、虛弱、封氣' },
  tiangang: { name: '天罡丹',   tier: 4, brew: true, dmg: 1.3, crit: 0.1,              desc: '今晚外出：攻擊 +30%、會心率 +10%' },
  jinshen:  { name: '金身丹',   tier: 4, brew: true, taken: 0.75,                      desc: '今晚外出：受到的傷害 -25%' },
  taiyi:    { name: '太乙仙丹', tier: 5, brew: true, dmg: 1.35, taken: 0.75, immune: true, desc: '今晚外出：攻擊 +35%、受到的傷害 -25%、不會陷入任何狀態' },
});
const BREW_ORDER = ['jiedu', 'qingxin', 'dali', 'longhu', 'lieyang', 'tiangang', 'hushen', 'jingang', 'xuangui', 'jinshen', 'xingshen', 'baicao', 'taiyi'];

// 藥方（id＝藥的代號；ing：藥材或食材 → 份量）
const BREWS = [
  { id: 'salve',    ing: { aicao: 1, bohe: 1 },                              say: '敷在傷口上，血很快就止住' },
  { id: 'jiedu',    ing: { gancao: 1, jinyin: 1 },                           say: '能解蛇蠍的毒' },
  { id: 'dali',     ing: { danggui: 1, aicao: 1 },                           say: '喝了渾身是勁' },
  { id: 'hushen',   ing: { huangqi: 1, gancao: 1 },                          say: '挨了打也不怎麼疼' },
  { id: 'pill',     ing: { huangqi: 1, danggui: 1, gancao: 1 },              say: '比金創藥更補元氣' },
  { id: 'qingxin',  ing: { bohe: 1, jinyin: 1, gancao: 1 },                  say: '中了邪毒、使不上力都化得開' },
  { id: 'longhu',   ing: { danggui: 1, huangqi: 1, aicao: 1 },               say: '吃了力大如虎' },
  { id: 'jingang',  ing: { huangqi: 1, tianma: 1 },                          say: '吃了筋骨硬得像鐵' },
  { id: 'xingshen', ing: { bohe: 1, changpu: 1 },                            say: '吃了眼明手快，專打要害' },
  { id: 'lieyang',  ing: { shouwu: 1, danggui: 1, firepepper: 1 },           say: '藥性猛烈，出手更重' },
  { id: 'xuangui',  ing: { tianma: 1, huangqi: 1, lingzhi: 1 },              say: '吃了不容易受傷' },
  { id: 'baicao',   ing: { qiye: 1, changpu: 1, jinyin: 1 },                 say: '百毒不侵，邪氣也近不了身' },
  { id: 'tiangang', ing: { qixing: 1, shouwu: 1, ginseng: 1 },               say: '服下之後一招一式都帶著罡氣' },
  { id: 'jinshen',  ing: { qixing: 1, tianma: 1, lotus: 1 },                 say: '服下之後就像有金身護體' },
  { id: 'taiyi',    ing: { longxue: 1, qixing: 1, ginseng: 1, shouwu: 1 },   say: '是傳說中的仙丹，能攻能守，百邪不侵' },
  { id: 'revive',   ing: { shouwu: 1, changpu: 1, danggui: 1 },              say: '倒下的人聞一聞、灌一口，就能醒過來' },   // v42c：還陽散（藥品本身在 v42hp.js）
];

const Brew = {
  g() {
    if (G.herbs) { for (const k in G.herbs) if (G.herbs[k] > 0) G.stock[k] = (G.stock[k] || 0) + G.herbs[k]; delete G.herbs; }   // v38：舊存檔的藥櫃併進庫存
    if (!G.brewKnown) G.brewKnown = { salve: 1, jiedu: 1 };   // 一開始就會金創藥、解毒散
    if (!G.brewRumors) G.brewRumors = [];
    return G;
  },
  on() { return typeof Story === 'undefined' || Story.unlocked('research'); },
  name(k) { return HERBS[k] ? HERBS[k].name : INGREDIENTS[k] ? INGREDIENTS[k].name : k; },
  have(k) { Brew.g(); return G.stock[k] || 0; },
  take(k, n) { G.stock[k] = Math.max(0, (G.stock[k] || 0) - n); },
  give(k, n) { Brew.g(); G.stock[k] = (G.stock[k] || 0) + n; },
  def(id) { return BREWS.find(f => f.id === id); },
  known(id) { Brew.g(); return !!G.brewKnown[id]; },
  tier(id) { return typeof Tier !== 'undefined' ? Tier.potion(id) : (POTIONS[id].tier || 1); },
  // 藥爐能放的東西：藥材＋藥方用得到的食材
  mats() { const set = new Set(Object.keys(HERBS)); for (const f of BREWS) for (const k in f.ing) set.add(k); return [...set]; },
  maxN(f) { return Math.min(...Object.keys(f.ing).map(k => Math.floor(Brew.have(k) / f.ing[k]))); },

  // 試配：放進去的東西各用掉一份；配對了就學會（已經會的照樣配出一份）
  tryMix(ids) {
    Brew.g();
    ids = [...new Set(ids)];
    if (!ids.length) return { ok: false, msg: '藥爐是空的。' };
    for (const k of ids) if (Brew.have(k) < 1) return { ok: false, msg: '藥材不夠。' };
    const set = ids.slice().sort().join(',');
    const f = BREWS.find(x => Object.keys(x.ing).sort().join(',') === set);
    if (f && Object.keys(f.ing).every(k => Brew.have(k) >= f.ing[k])) {
      for (const k in f.ing) Brew.take(k, f.ing[k]);
      G.potions[f.id] = (G.potions[f.id] || 0) + 1;
      const p = POTIONS[f.id];
      if (Brew.known(f.id)) return { ok: false, known: true, msg: `配出了一份「${p.name}」。` };
      G.brewKnown[f.id] = 1;
      G.brewRumors = G.brewRumors.filter(r => r.id !== f.id);
      G.stats.brewLearn = (G.stats.brewLearn || 0) + 1;
      if (typeof Fanfare !== 'undefined' && Fanfare.brew) Fanfare.brew(f.id);   // v161（作者 2026-12-20）：跟學會新菜一樣跳出通知
      return { ok: true, id: f.id, msg: `配出了新藥「${p.name}」！以後照方就能配。` };
    }
    ids.forEach(k => Brew.take(k, 1));
    const unk = BREWS.filter(x => !Brew.known(x.id));
    if (unk.some(x => ids.every(k => x.ing[k]))) return { ok: false, msg: '藥性不足，好像還少了一味……' };
    if (unk.some(x => Object.keys(x.ing).every(k => ids.includes(k)))) return { ok: false, msg: '藥性相沖，也許該少放一兩樣。' };
    return { ok: false, msg: U.pick(['熬出一鍋苦水，什麼用也沒有。', '藥渣黏在爐底，這一爐白費了。', G.companions.baizhi ? '白芷聞了一下，搖搖頭把它倒掉了。' : '聞起來不對，只好倒掉。']) };
  },
  make(id, n = 1) {
    const f = Brew.def(id);
    if (!f || !Brew.known(id) || Brew.maxN(f) < n) return false;
    for (const k in f.ing) Brew.take(k, f.ing[k] * n);
    G.potions[id] = (G.potions[id] || 0) + n;
    G.stats.brewed = (G.stats.brewed || 0) + n;
    return true;
  },

  // —— 傳聞 ——
  maxRumorTier() {
    if (typeof Cycle !== 'undefined' && Cycle.ng()) return 5;
    const m = State.month();
    return m >= 10 ? 5 : m >= 7 ? 4 : m >= 4 ? 3 : 2;
  },
  makeRumor() {
    Brew.g();
    const mx = Brew.maxRumorTier();
    const pool = BREWS.filter(f => !Brew.known(f.id) && Brew.tier(f.id) <= mx && !G.brewRumors.some(r => r.id === f.id));
    if (!pool.length) return null;
    const f = U.pick(pool), names = Object.keys(f.ing).map(Brew.name), p = POTIONS[f.id];
    const text = U.pick([
      `${names.join('、')}一起熬，${f.say}。`,
      `有一帖「${p.name}」，用的是${names.join('、')}。`,
      `${names.join('配')}，${f.say}。`,
    ]);
    G.brewRumors.push({ id: f.id, text });
    return { text, brew: f.id };
  },

  // —— 夜探：藥效、狀態 ——
  gain(k, n, r) {
    Brew.give(k, n);
    if (r && r.gain && r.gain.items) r.gain.items[k] = (r.gain.items[k] || 0) + n;
    if (typeof Explore !== 'undefined' && Explore.run === r) Explore.log(`找到了「${HERBS[k].name}」×${n}！`, 'good');
  },
  stOf(b, id) { return b && b.mst && b.mst[id]; },
  hasAny(b, kinds) { return !!(b && b.mst && Object.values(b.mst).some(m => kinds.some(k => m[k] > 0))); },
  cure(b, kinds) {
    if (!b || !b.mst) return;
    for (const id of Object.keys(b.mst)) { const m = b.mst[id]; kinds.forEach(k => delete m[k]); if (!Object.keys(m).length) delete b.mst[id]; }
  },
  cureText(kinds) { return kinds.length > 1 ? '大家身上的異狀都解除了。' : `大家的${BREW_STATUS[kinds[0]].name}解除了。`; },
  inflict(src, elite, r, b, pool0) {
    const st = ENEMY_STATUS[src];
    if (!st || !r || r.arena || !b || r.pool >= pool0 || (r.brew && r.brew.immune)) return;
    const t = Explore.anim && Explore.anim.hurt && Explore.anim.hurt.id;
    if (!t || !r.party.includes(t) || Math.random() >= (elite ? 0.35 : 0.25)) return;
    b.mst = b.mst || {};
    const m = b.mst[t] = b.mst[t] || {}, fresh = !(m[st] > 0);
    m[st] = BREW_STATUS[st].turns;
    if (fresh) Explore.log(`${State.name(t)}${BREW_STATUS[st].hit}`, 'hurt');
  },
  tick(r, b) {
    for (const id of Object.keys(b.mst || {})) {
      const m = b.mst[id];
      if (r.hp && r.down && r.down[id]) { delete b.mst[id]; continue; }   // v42c：倒下的人身上的狀態解除
      const own = r.hp && r.hp[id] != null;   // v42c：毒只傷中毒的那個人，不會毒倒人
      if (m.poison > 0 && (own ? r.hp[id] >= 2 : r.pool > 1)) {
        let n = r.pool0 * BREW_STATUS.poison.per;
        if (b.boss && !r.arena) n = Math.min(n, EX_MINION.top * Math.max(0, b.atk - Explore.pdef() * 0.6));   // 頭目戰的毒是小兵下的，跟小兵出手一樣不超過頭目一下的五分之一（作者 2026-12-23）
        const d = Math.min(Math.floor((own ? r.hp[id] : r.pool) - 1), Math.max(1, Math.round(Explore.foeDmg(n))));
        if (own) r.hp[id] -= d; else r.pool -= d;
        if (Explore.float) Explore.float(id, '-' + d, '#a060e0');
        Explore.log(`${State.name(id)}毒性發作，生命 -${d}。`, 'hurt');
      }
      for (const k of Object.keys(m)) { m[k]--; if (m[k] <= 0) delete m[k]; }
      if (!Object.keys(m).length) delete b.mst[id];
    }
  },
  // 自動戰鬥：有人陷入狀態、還要撐幾回合，就拿解藥
  cureFor(b, r) {
    if (!b || !b.mst || b.potionUsed || (b.potLeft != null && b.potLeft <= 0)) return null;
    const left = {};
    for (const m of Object.values(b.mst)) for (const k in m) left[k] = (left[k] || 0) + m[k];
    const tot = Object.values(left).reduce((s, v) => s + v, 0);
    if (!tot || (!b.boss && !b.elite && tot < 4)) return null;
    const onlyPoison = Object.keys(left).every(k => k === 'poison');
    if (onlyPoison && (G.potions.jiedu || 0) > 0) return 'jiedu';
    if ((G.potions.qingxin || 0) > 0) return 'qingxin';
    if (left.poison && (G.potions.jiedu || 0) > 0) return 'jiedu';
    return null;
  },
  // 藥囊：沒在打的時候、戰鬥中都能服；解藥只在有人陷入狀態時出現
  use(k) {
    const r = typeof Explore !== 'undefined' && Explore.run, p = POTIONS[k];
    const say = (t) => { if (!Explore.headless && typeof UI !== 'undefined') UI.toast(t, ''); };
    if (!r || r.over || r.arena || !p || !p.brew || !((G.potions[k] || 0) > 0)) return false;
    if (p.cure) {
      const b = r.battle;
      if (!Brew.hasAny(b, p.cure)) { say('現在沒有人需要'); return false; }
      G.potions[k]--;
      Brew.cure(b, p.cure);
      Explore.log(`服下「${p.name}」，${Brew.cureText(p.cure)}（剩 ${G.potions[k]} 個）`, 'good');
      Explore.render();
      return true;
    }
    const c = r.brew || {};
    if (!Brew.better(p, r)) { say('身上已經有同樣或更強的藥效'); return false; }
    G.potions[k]--;
    r.brew = { dmg: Math.max(c.dmg || 1, p.dmg || 1), taken: Math.min(c.taken || 1, p.taken || 1), crit: Math.max(c.crit || 0, p.crit || 0), immune: !!(c.immune || p.immune) };
    if (p.immune && r.battle) r.battle.mst = {};
    Explore.log(`大家服下「${p.name}」，${p.desc.replace('今晚外出：', '今晚')}。（剩 ${G.potions[k]} 個）`, 'good');
    Explore.render();
    return true;
  },
  better(p, r) { const c = (r && r.brew) || {}; return !!((p.dmg && p.dmg > (c.dmg || 1)) || (p.taken && p.taken < (c.taken || 1)) || (p.crit && p.crit > (c.crit || 0)) || (p.immune && !c.immune)); },
  buffText(r) {
    const c = r && r.brew; if (!c) return '';
    const t = [];
    if (c.dmg > 1) t.push(`攻擊 +${Math.round((c.dmg - 1) * 100)}%`);
    if (c.taken < 1) t.push(`受傷 -${Math.round((1 - c.taken) * 100)}%`);
    if (c.crit) t.push(`會心 +${Math.round(c.crit * 100)}%`);
    if (c.immune) t.push('不受異狀');
    return t.join('・');
  },
  chips(r) {
    if (!r || r.arena || r.over) return '';
    const ks = BREW_ORDER.filter(k => POTIONS[k] && (G.potions[k] || 0) > 0 && (POTIONS[k].cure ? Brew.hasAny(r.battle, POTIONS[k].cure) : Brew.better(POTIONS[k], r)));
    const bt = Brew.buffText(r);
    if (!ks.length && !bt) return '';
    return `<div class="ex-qipot ex-brewpot"><span>藥囊</span>${ks.map(k => `<button class="fchip" data-act="ex" data-op="brew" data-id="${k}" title="${U.esc(POTIONS[k].desc)}">${POTIONS[k].name} ×${G.potions[k]}</button>`).join('')}${bt ? `<small class="g">藥效：${bt}</small>` : ''}</div>`;
  },
  stLine(r) {
    const b = r && r.battle;
    if (!b || !b.mst) return '';
    const parts = [];
    for (const id of r.party) { const m = b.mst[id]; if (m) for (const k in m) parts.push(`${State.name(id)} ${BREW_STATUS[k].name}（${m[k]}）`); }
    return parts.length ? `<div class="ex-st" title="${Object.values(BREW_STATUS).map(s => `${s.name}：${s.desc}`).join('；')}">${parts.join('・')}</div>` : '';
  },

  // —— 製作頁：配藥 ——
  // 製作頁下半部：藥方清單
  listHTML() {
    Brew.g();
    const kn = BREWS.filter(f => Brew.known(f.id)).length;
    const list = BREWS.map(f => {
      const p = POTIONS[f.id], badge = typeof Tier !== 'undefined' ? Tier.potionBadge(f.id) : '';
      if (!Brew.known(f.id)) return `<div class="shop-item brew-row unk"><span class="potion-ic unk"></span><div><b>？？？</b>${badge}</div></div>`;
      const ing = Object.keys(f.ing).map(k => `<span class="${Brew.have(k) >= f.ing[k] ? '' : 'red'}">${Brew.name(k)}</span>`).join('＋');
      const n = Brew.maxN(f);
      return `<div class="shop-item brew-row">${UI.potionIcon(f.id)}<div><b>${p.name}</b>${badge}<small>${p.desc}<br>${ing}・持有 ${G.potions[f.id] || 0}</small></div>
        <span class="shop-buys">${[1, 3].map(m => `<button class="btn sm" data-act="brewMake" data-id="${f.id}" data-n="${m}" ${n >= m ? '' : 'disabled'}>配 ${m} 份</button>`).join('')}</span></div>`;
    }).join('');
    return `<h3>藥方 <small>${kn}/${BREWS.length}</small></h3><div class="shop-list">${list}</div>`;
  },
  rumorHTML() {
    Brew.g();
    if (!G.brewRumors.length) return '';
    const sel = UI.brewSel && G.brewRumors.some(r => r.id === UI.brewSel) ? UI.brewSel : (UI.brewSel = null);
    const li = G.brewRumors.map(r => `<li class="rumor-li ${sel === r.id ? 'on' : ''}" data-act="brewRumor" data-id="${r.id}">${U.esc(r.text)}</li>`).join('');
    // v84：點了藥方，列出要用的材料；缺的可以買（跟研發的傳聞一樣）
    let need = '';
    const f = sel && Brew.def(sel);
    if (f) {
      const ks = Object.keys(f.ing), L = Brew.rumorLack(sel), has = ks.filter(k => Brew.have(k) > 0);
      const chip = (k) => { const n = f.ing[k], h = Brew.have(k), lack = h < n; return `<span class="rn ${lack ? 'lack' : 'ok'}">${iconImg(k, 20)}${Brew.name(k)}${n > 1 ? `×${n}` : ''}<small>${lack ? '不夠' : '有 ' + h}</small></span>`; };
      need = `<div class="rumor-need"><span>要用：</span>${ks.map(chip).join('')}
        <button class="btn sm ${L.length ? '' : 'primary'}" data-act="brewRumorFill" ${has.length ? '' : 'disabled'}>${L.length ? '把有的放進鍋裡' : '全部放進鍋裡'}</button>${L.length ? '<button class="btn sm" data-act="brewRumorBuy">購買不足的材料</button>' : ''}</div>`;
    }
    return `<h3>聽來的藥方</h3><ul class="rumors pick">${li}</ul>${need}`;
  },
  // v84：照藥方配一份還缺的材料：[{ k, lack, price, ok, rare }]。市集的不限量；行商的貨要夠
  rumorLack(id) {
    const f = Brew.def(id); if (!f) return [];
    const m = G.market || {};
    return Object.keys(f.ing).map(k => ({ k, lack: Math.max(0, f.ing[k] - Brew.have(k)) })).filter(x => x.lack > 0).map(x => {
      const pr = m.prices && m.prices[x.k] != null ? m.prices[x.k] : null, rr = m.rare && m.rare[x.k];
      if (pr != null) return Object.assign(x, { price: pr, ok: true, rare: false });
      if (rr && rr.qty >= x.lack) return Object.assign(x, { price: rr.price, ok: true, rare: true });
      return Object.assign(x, { price: null, ok: false, rare: false });
    });
  },
  // 把缺的材料買齊：回傳 { can, no, cost }；錢不夠就什麼都不買（cost 為 -1）
  buyLack(id) {
    const L = Brew.rumorLack(id), can = L.filter(x => x.ok), no = L.filter(x => !x.ok);
    const cost = can.reduce((t, x) => t + x.price * x.lack, 0);
    if (can.length && G.money < cost) return { can, no, cost: -1 };
    for (const x of can) {
      if (!x.rare) State.buy(x.k, x.lack);
      else { const it = G.market.rare[x.k]; G.money = Math.max(0, G.money - it.price * x.lack); it.qty -= x.lack; Brew.give(x.k, x.lack); }
    }
    return { can, no, cost };
  },
  switchHTML() {
    const sub = UI.makeSub === 'brew' ? 'brew' : 'cook', kn = BREWS.filter(f => Brew.known(f.id)).length;
    return `<div class="make-sub"><button class="btn sm ${sub === 'cook' ? 'primary' : ''}" data-act="makeSub" data-v="cook">菜譜 ${Object.keys(G.recipes).length}/${RECIPES.length}</button><button class="btn sm ${sub === 'brew' ? 'primary' : ''}" data-act="makeSub" data-v="brew">藥方 ${kn}/${BREWS.length}</button></div>`;
  },
};

// —— 作物系夥伴：改成對藥材有利 ——
(function () {
  const S = typeof CHAR_SKILLS !== 'undefined' ? CHAR_SKILLS : null; if (!S) return;
  const sk = (id, name) => S[id] && (S[id].skills || []).find(s => s.name === name);
  const bz = sk('baizhi', '辨藥');
  if (bz) { bz.biz = { herbGrow: 0.4, herbYield: 1, safe: 1 }; bz.desc = '藥材成長 +40%、每次收成藥材 +1；外出不會帶傷回來'; }
  const lh = sk('laohuai', '嫁接');
  if (lh) { lh.biz = { farm: 0.15, herbGrow: 0.4 }; lh.desc = '作物成長 +15%、藥材成長 +40%'; }
  const sp = sk('sunpo', '四十年茶經');
  if (sp) { sp.biz = { tea: 1, herbYield: 1 }; sp.desc = '茶葉、藥材每次收成 +1；料理踢館做茶酒時評分 +15'; }
})();

// —— 田園：藥材的成長、收成、種植條件 ——
(function () {
  const farmers = () => State.joined().filter(id => State.available(id) && G.companions[id].job === 'farm');
  const ad0 = Layers.below('State.advanceDay', 'v37brew', State);
  Layers.add('State.advanceDay', 'v37brew', function () {
    const extra = farmers().reduce((s, id) => s + Skills.bizVal(id, 'herbGrow'), 0);
    const out = ad0.apply(this, arguments);
    if (extra > 0) for (const p of G.farm) {
      const c = p.crop && CROPS[p.crop];
      if (!c || !c.herb || p.progress >= c.days) continue;
      p.progress = Math.min(c.days, p.progress + extra);
      if (p.progress >= c.days && !p.notified) { p.notified = true; if (Array.isArray(out)) out.push(`田園：${c.name}成熟了，可以收成！`); }
    }
    return out;
  }, State);
  const hv0 = Layers.below('State.harvest', 'v37brew', State);
  Layers.add('State.harvest', 'v37brew', function (i) {
    const p = G.farm[i], c = p && p.crop && CROPS[p.crop];
    if (!c || !c.herb) return hv0.apply(this, arguments);
    if (p.progress < c.days) return null;
    let n = U.randInt(c.yield[0], c.yield[1]);
    const y = farmers().reduce((s, id) => s + Skills.bizVal(id, 'herbYield'), 0);
    n += Math.floor(y) + (Math.random() < y - Math.floor(y) ? 1 : 0);
    Brew.give(c.item, n);
    G.stats.harvests = (G.stats.harvests || 0) + 1;
    p.crop = null; p.progress = 0;
    return `${HERBS[c.item].name}×${n}`;
  }, State);
  const pl0 = Layers.below('State.plant', 'v37brew', State);
  Layers.add('State.plant', 'v37brew', function (i, cropId) {
    const c = CROPS[cropId];
    if (c && c.needHerbalist && !G.companions.baizhi) return false;
    return pl0.apply(this, arguments);
  }, State);
})();

// —— 傳聞：打烊前另外聽到藥方（main.js 的每日結算呼叫；不佔掉菜的傳聞） ——
Brew.dayRumor = function () { return Brew.on() && Math.random() < 0.2 ? Brew.makeRumor() : null; };

// —— 夜探：藥效、狀態、藥材掉落 ——
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const f0 = Layers.below('Explore.fx', 'v37brew', E);
  Layers.add('Explore.fx', 'v37brew', function (key, r = E.run) { const v = f0.call(this, key, r); return key === 'crit' && r && r.brew && r.brew.crit ? (v || 0) + r.brew.crit : v; }, E);
  const mul = (id) => { const r = E.run, b = r && r.battle; let m = r && r.brew && r.brew.dmg ? r.brew.dmg : 1; const s = Brew.stOf(b, id); if (s && s.weak > 0) m *= BREW_STATUS.weak.mul; return m; };
  const he0 = Layers.below('Explore.hitEnemy', 'v37brew', E);
  Layers.add('Explore.hitEnemy', 'v37brew', function (raw, crit, id, o) { return he0.call(this, raw * mul(id), crit, id, o); }, E);
  const ha0 = Layers.below('Explore.hitAdd', 'v37brew', E);
  Layers.add('Explore.hitAdd', 'v37brew', function (a, raw, crit, id, o) { return ha0.call(this, a, raw * mul(id), crit, id, o); }, E);
  const mi0 = Layers.below('Explore.mitigate', 'v37brew', E);
  Layers.add('Explore.mitigate', 'v37brew', function () { const out = mi0.apply(this, arguments), r = E.run; return r && r.brew && r.brew.taken ? out * r.brew.taken : out; }, E);
  const eh0 = Layers.below('Explore.enemyHit', 'v37brew', E);
  Layers.add('Explore.enemyHit', 'v37brew', function () { const r = E.run, b = r && r.battle, p0 = r ? r.pool : 0; const out = eh0.apply(this, arguments); if (b && out !== false) Brew.inflict(b.id, b.elite, r, b, p0); return out; }, E);
  const aa0 = Layers.below('Explore.addAttack', 'v37brew', E);
  Layers.add('Explore.addAttack', 'v37brew', function (a) { const r = E.run, b = r && r.battle, p0 = r ? r.pool : 0; const out = aa0.apply(this, arguments); if (b && a) Brew.inflict(a.id, false, r, b, p0); return out; }, E);
  const re0 = Layers.below('Explore.roundEnd', 'v37brew', E);
  Layers.add('Explore.roundEnd', 'v37brew', function () { const r = E.run, b = r && r.battle; if (b && !r.over && b.mst) Brew.tick(r, b); return re0.apply(this, arguments); }, E);
  const md0 = Layers.below('Explore.memberDo', 'v37brew', E);
  Layers.add('Explore.memberDo', 'v37brew', function (id, plan) {
    const p = plan && plan.kind === 'potion' && POTIONS[plan.potion];
    if (!p || !p.brew) return md0.apply(this, arguments);
    const r = E.run, b = r.battle;
    G.potions[plan.potion]--;
    b.potionUsed = true;
    if (b.potLeft != null) b.potLeft--;
    if (E.emit) E.emit('potion', { id, potion: plan.potion });
    Brew.cure(b, p.cure || []);
    E.log(`${State.name(id)}拿出「${p.name}」分給大家，${Brew.cureText(p.cure)}（剩 ${G.potions[plan.potion]} 個${b.potLeft != null ? `・這場還能再用 ${b.potLeft} 次` : ''}）`, 'good');
    return { crit: false };
  }, E);
  const w0 = Layers.below('Explore.win', 'v37brew', E);
  Layers.add('Explore.win', 'v37brew', function () {
    const r = E.run, b = r && r.battle;
    const boss = b && b.boss && !r.arena && !(b.d && b.d.arena), first = boss && !((G.dungeon && G.dungeon.bosses) || {})[b.id];
    const out = w0.apply(this, arguments);
    if (boss && (first || Math.random() < 0.35)) Brew.gain('longxue', 1, r);
    return out;
  }, E);
  const ac0 = Layers.below('Explore.act', 'v37brew', E);
  Layers.add('Explore.act', 'v37brew', function (op, ds) { if (op === 'brew') return Brew.use(ds.id); return ac0.apply(this, arguments); }, E);
  const q0 = Layers.below('Explore.qiPotHTML', 'v37brew', E);
  Layers.add('Explore.qiPotHTML', 'v37brew', function (r) { return q0.apply(this, arguments) + (r && !r.battle && !r.encounter ? Brew.chips(r) : ''); }, E);
  const t0 = Layers.below('Explore.tacticHTML', 'v37brew', E);
  Layers.add('Explore.tacticHTML', 'v37brew', function () { const out = t0.apply(this, arguments), r = E.run; return r && !r.over && (r.battle || r.encounter) ? out + Brew.chips(r) : out; }, E);
  const p0 = Layers.below('Explore.partyHTML', 'v37brew', E);
  Layers.add('Explore.partyHTML', 'v37brew', function (r) { return p0.apply(this, arguments) + Brew.stLine(r); }, E);
})();

// 自動戰鬥：封氣的人只能普攻；有人陷入狀態時拿解藥
if (typeof autoPlan === 'function') {
  const ap0 = autoPlan;
  autoPlan = function (id, b, r) {
    let plan = ap0(id, b, r);
    if (!r || r.arena || plan.kind === 'potion') return plan;
    const m = Brew.stOf(b, id);
    if (m && m.seal > 0 && plan.kind === 'skill') plan = { kind: 'attack' };
    if (plan.kind === 'skill' && plan.skill && plan.skill.type === 'heal') return plan;
    const c = Brew.cureFor(b, r);
    return c ? { kind: 'potion', potion: c } : plan;
  };
}

// —— 製作：同一個鍋子，配對到藥方就配藥，其他照做菜 ——
(function () {
  const rs0 = Layers.below('State.research', 'v37brew', State);
  const FAIL = ['熬出一鍋苦水，什麼用也沒有。', '藥渣黏在爐底，這一爐白費了。'];
  Layers.add('State.research', 'v37brew', function (ids) {
    ids = [...new Set(ids)];
    const set = ids.slice().sort().join(',');
    if (BREWS.some(x => Object.keys(x.ing).sort().join(',') === set)) return Brew.tryMix(ids);
    const out = rs0.call(this, ids);
    if (out.ok || out.known || /少了一味|太雜|不足/.test(out.msg)) return out;
    const unk = BREWS.filter(x => !Brew.known(x.id));
    if (unk.some(x => ids.every(k => x.ing[k]))) out.msg = '藥性不足，好像還少了一味……';
    else if (unk.some(x => Object.keys(x.ing).every(k => ids.includes(k)))) out.msg = '藥性相沖，也許該少放一兩樣。';
    else if (ids.every(k => HERBS[k])) out.msg = U.pick(G.companions.baizhi ? [...FAIL, '白芷聞了一下，搖搖頭把它倒掉了。'] : FAIL);
    return out;
  }, State);
})();

// —— 周目繼承：學會的藥方都還記得 ——
if (typeof Cycle !== 'undefined') {
  Cycle.onRecord(function (r) {
    if (r && r.carry) { r.carry.brewKnown = { ...(G.brewKnown || {}) }; }
  }, 'v37brew.js');
  Cycle.onApply(function (g, rec) {
    const c = (rec && rec.carry) || {};
    if (g && c.brewKnown) g.brewKnown = { salve: 1, jiedu: 1, ...c.brewKnown };
  }, 'v37brew.js');
}

// —— 圖示 ——
(function () {
  if (typeof ICON_DEFS === 'undefined') return;
  const ROOT = ['...gg...', '..g..g..', '...rr...', '..rRRr..', '..rRRr..', '.r.rr.r.', 'r..r.r.r', '..r...r.'];
  const SPRIG = ['......g.', '....ggg.', '...gGgg.', '..ggGg..', '.gGgg...', '.gg.....', 'g.......', '........'];
  const FLOWER = ['.w...w..', 'wyw.wyw.', '.w...w..', '..g..g..', '..gggg..', '...gg...', '...g....', '...g....'];
  const LEAFY = ['..g..g..', '.gGggGg.', '.gGggGg.', '..gGGg..', '...gg...', '...gg...', '...g....', '........'];
  const STALK = ['...G....', '..gGg...', '...g..G.', '.g.g.gGg', 'gGgg..g.', '.g.g....', '...g....', '...b....'];
  const DROP = ['...r....', '..rR....', '..rRr...', '.rRRrr..', '.rRRRr..', '.rrRRr..', '..rrr...', '........'];
  Object.assign(ICON_DEFS, {
    gancao:  { rows: ROOT, pal: { g: '#4a8a3a', r: '#c8a050', R: '#e8d090' } },
    jinyin:  { rows: FLOWER, pal: { w: '#f8f4e0', y: '#f0c040', g: '#4a9a4a' } },
    aicao:   { rows: LEAFY, pal: { g: '#7aa060', G: '#4a7040' } },
    bohe:    { rows: SPRIG, pal: { g: '#60c080', G: '#2a8a50' } },
    danggui: { rows: ROOT, pal: { g: '#3a7a3a', r: '#a06040', R: '#c89060' } },
    huangqi: { rows: ROOT, pal: { g: '#5a8a3a', r: '#d8b060', R: '#f0d890' } },
    shouwu:  { rows: ROOT, pal: { g: '#3a7a2a', r: '#6a3018', R: '#9a5030' } },
    tianma:  { rows: ROOT, pal: { g: '#6a8a5a', r: '#b8a080', R: '#e8dcc0' } },
    qiye:    { rows: FLOWER, pal: { w: '#3a9a3a', y: '#e0d040', g: '#2a6a2a' } },
    changpu: { rows: STALK, pal: { g: '#5aa060', G: '#2a6a3a', b: '#8a6a40' } },
    qixing:  { rows: STALK, pal: { g: '#3a8a6a', G: '#b0f8e0', b: '#6a5a40' } },
    longxue: { rows: DROP, pal: { r: '#7a1010', R: '#d03030' } },
  });
})();

// —— 介面：製作頁（做菜、配藥共用一個鍋子；下半部切換菜譜／藥方） ——
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  UI.makeSub = 'cook';
  const tr0 = Layers.below('UI.tabResearch', 'v37brew', UI);
  Layers.add('UI.tabResearch', 'v37brew', function () {
    let h = tr0.apply(this, arguments);
    h = h.replace('選 1~4 種食材試做，組合對了就能學會新菜。', '選 1~4 種食材或藥材試做，組合對了就能學會新菜或藥方。');
    const i = h.indexOf('<div class="ingpick">');
    if (i >= 0) h = h.slice(0, i) + Brew.rumorHTML() + h.slice(i);
    const j = h.indexOf('<div class="rs128-end">');   // v128：菜譜圖鑑搬走了，改認研發頁最後面的空 div
    if (j >= 0) h = h.slice(0, j) + Brew.switchHTML() + (UI.makeSub === 'brew' ? Brew.listHTML() : h.slice(j));
    return h;
  }, UI);
  UI.onAct(['makeSub', 'brewMake', 'brewRumor', 'brewRumorFill', 'brewRumorBuy'], function (a, ds, el, next) {
    switch (a) {
      case 'makeSub': UI.makeSub = ds.v === 'brew' ? 'brew' : 'cook'; UI.renderTabBody(); return;
      case 'brewMake': {
        const n = +ds.n || 1;
        if (Brew.make(ds.id, n)) UI.toast(`配好了「${POTIONS[ds.id].name}」×${n}`, 'good'); else UI.toast('藥材不夠', 'bad');
        UI.renderTabBody(); return;
      }
      // v84：點藥方只是選起來，下面列出材料（跟研發的傳聞一樣）
      case 'brewRumor': {
        if (!Brew.def(ds.id)) return;
        UI.brewSel = UI.brewSel === ds.id ? null : ds.id;
        UI.renderTabBody(); return;
      }
      case 'brewRumorFill': {
        const f = UI.brewSel && Brew.def(UI.brewSel); if (!f) return;
        const have = Object.keys(f.ing).filter(k => Brew.have(k) > 0);
        if (have.length) { UI.potSel = have.slice(0, 4); UI.renderTabBody(); }
        return;
      }
      case 'brewRumorBuy': {
        if (!UI.brewSel || !Brew.def(UI.brewSel)) return;
        const r = Brew.buyLack(UI.brewSel);
        const nm = (L) => L.map(x => Brew.name(x.k) + (x.lack > 1 ? `×${x.lack}` : '')).join('、');
        if (!r.can.length && !r.no.length) { UI.toast('材料都有了'); return; }
        if (r.cost < 0) { UI.toast('銀兩不足！', 'bad'); return; }
        if (r.can.length) UI.toast(`買了${nm(r.can)}，花了 ${r.cost} 文${r.no.length ? `。${nm(r.no)}今天買不到` : ''}`, r.no.length ? 'bad' : 'good');
        else UI.toast(`${nm(r.no)}今天買不到`, 'bad');
        UI.renderTop(); UI.renderTabBody(); return;
      }
    }
    return next();
  }, 'v37brew.js');
});

;
// ===== [v38herb.js] 藥材的取得地點與藥膳菜譜 =====
// ============================================================
//  v38：藥材入菜、藥材的取得分散到各處
//  ・藥材＝食材（v37brew.js 已併進同一個庫存、同一個鍋子）
//  ・常見的（甘草、薄荷、艾草、金銀花）市集天天有；當歸以上不上市集，行商偶爾帶一樣
//  ・採集地、夜探／冒險隊的祕境樓層各有幾種藥材；龍血竭另外從頭目身上拿
//  ・十二道藥膳；艾草青團改用艾草
// ============================================================

// —— 採集地 ——
(function () {
  const ADD = {
    bamboo: [['aicao', 1, 3, 0.5], ['gancao', 1, 2, 0.35]],
    creek:  [['bohe', 1, 3, 0.45], ['changpu', 1, 1, 0.08]],
    mist:   [['danggui', 1, 2, 0.4], ['tianma', 1, 1, 0.2]],
    fire:   [['longxue', 1, 1, 0.06]],
    snow:   [['tianma', 1, 2, 0.3], ['qixing', 1, 1, 0.06]],
    cave:   [['qiye', 1, 2, 0.3], ['shouwu', 1, 2, 0.3], ['qixing', 1, 1, 0.1]],
    north:  [['huangqi', 1, 3, 0.5], ['danggui', 1, 2, 0.35]],
    isle:   [['changpu', 1, 2, 0.3]],
    xia:    [['qixing', 1, 1, 0.2]],
  };
  for (const l of LOCATIONS) if (ADD[l.id]) l.loot.push(...ADD[l.id]);
})();

// —— 祕境樓層（夜探、冒險隊都從這裡搜刮） ——
(function () {
  const it = (id, p, a = 1, b = 2) => ({ k: 'item', id, n: [a, b], p });
  const ADD = {
    market: { 1: [it('gancao', 0.2), it('bohe', 0.15)] },   // v141：桃溪村內的第 2 張圖才是夜市（藥攤）
    river:  { 0: [it('changpu', 0.06, 1, 1)] },
    quarry: { 0: [it('aicao', 0.3)], 2: [it('changpu', 0.1, 1, 1)], 3: [it('qixing', 0.06, 1, 1)], 4: [it('qixing', 0.08, 1, 1)] },
    tomb:   { 0: [it('aicao', 0.3)], 1: [it('danggui', 0.25), it('huangqi', 0.2)], 2: [it('shouwu', 0.12, 1, 1)], 3: [it('qiye', 0.12, 1, 1)], 5: [it('longxue', 0.06, 1, 1)] },
    fox:    { 0: [it('jinyin', 0.3)], 1: [it('bohe', 0.3)], 2: [it('changpu', 0.15, 1, 1)], 3: [it('tianma', 0.15, 1, 1), it('qiye', 0.1, 1, 1)], 4: [it('qixing', 0.08, 1, 1)] },
    mech:   { 0: [it('danggui', 0.2)], 2: [it('longxue', 0.05, 1, 1)] },
    sword:  { 0: [it('huangqi', 0.25), it('tianma', 0.12, 1, 1)], 1: [it('shouwu', 0.15, 1, 1)], 2: [it('qixing', 0.12, 1, 1)] },
    star:   { 0: [it('tianma', 0.15, 1, 1)], 1: [it('changpu', 0.18, 1, 1)], 2: [it('qixing', 0.2, 1, 1)] },
    hulao:  { 0: [it('danggui', 0.3), it('huangqi', 0.3)], 1: [it('longxue', 0.08, 1, 1)], 2: [it('longxue', 0.12, 1, 1)] },
    xia:    { 1: [it('qixing', 0.15, 1, 1)], 2: [it('longxue', 0.1, 1, 1)] },
    guixu:  { 2: [it('longxue', 0.12, 1, 1)] },
    jing:   { 1: [it('qixing', 0.15, 1, 1)], 2: [it('qiye', 0.15, 1, 1)] },
  };
  for (const a in ADD) {
    const d = DUNGEONS[a]; if (!d || !d.floors) continue;
    for (const i in ADD[a]) { const f = d.floors[i]; if (f) (f.loot = f.loot || []).push(...ADD[a][i]); }
  }
})();

// —— 市集、行商、隨機珍稀食材 ——
const HERB_MERCHANT = ['danggui', 'huangqi', 'shouwu', 'tianma', 'changpu', 'qiye'];
(function () {
  const isHerb = (k) => !!(INGREDIENTS[k] && INGREDIENTS[k].herb);
  // 「隨機一樣珍稀食材」不會抽到藥材
  const ri0 = Layers.below('State.rareIds', 'v38herb', State);
  Layers.add('State.rareIds', 'v38herb', function () { return ri0.apply(this, arguments).filter(k => !isHerb(k)); }, State);
  // 行商原本的三樣珍稀食材不受影響，另外帶一樣藥材（不是每次）
  const rm0 = Layers.below('State.rollMarket', 'v38herb', State);
  Layers.add('State.rollMarket', 'v38herb', function () {
    const tmp = Object.keys(INGREDIENTS).filter(k => isHerb(k) && INGREDIENTS[k].rare && !INGREDIENTS[k].xian);
    tmp.forEach(k => INGREDIENTS[k].xian = true);
    let out;
    try { out = rm0.apply(this, arguments); } finally { tmp.forEach(k => delete INGREDIENTS[k].xian); }
    const m = G.market;
    if (m && m.merchant && Math.random() < 0.7) {
      const k = U.pick(HERB_MERCHANT);
      m.rare[k] = { price: Math.round(INGREDIENTS[k].price * U.rand(1.1, 1.3)), qty: U.randInt(2, 3) };
    }
    return out;
  }, State);
})();

// —— 去哪裡找（製作頁、內容一覽用） ——
Brew.src = function (k) {
  const ing = INGREDIENTS[k] || {}, out = [];
  if (!ing.rare) out.push('市集');
  if (HERB_MERCHANT.includes(k)) out.push('行商');
  const c = Object.values(CROPS).find(x => x.herb && x.item === k);
  if (c) out.push(c.needHerbalist ? '田園（白芷加入後能種）' : '田園');
  const locs = LOCATIONS.filter(l => l.loot.some(x => x[0] === k)).map(l => l.name);
  if (locs.length) out.push('採集：' + locs.join('、'));
  const ds = Object.keys(DUNGEONS).filter(a => (DUNGEONS[a].floors || []).some(f => (f.loot || []).some(l => l.k === 'item' && l.id === k))).map(a => DUNGEONS[a].name);
  if (ds.length) out.push('祕境：' + ds.join('、'));
  if (k === 'longxue') out.push('打倒祕境頭目');
  return out.join('；');
};

// —— 藥膳 ——
[
  R('aiyeegg',        '艾葉煎蛋',   '家常', '炒菜', { egg: 1, aicao: 1 },                                  18,  8, ['清', '香'],       1, '#c8d070'),
  R('mintea',         '薄荷涼茶',   '家常', '茶酒', { bohe: 1, tea: 1 },                                   22,  5, ['清'],             1, '#a8e0b0'),
  R('jinyintea',      '金銀花蜜茶', '雲澤', '茶酒', { jinyin: 1, sugar: 1 },                               28,  6, ['清', '甜'],       2, '#f0e8a0'),
  R('gancaobean',     '甘草紅豆湯', '家常', '甜品', { redbean: 1, gancao: 1, sugar: 1 },                   32, 14, ['甜', '補'],       2, '#a04a40'),
  R('mintlamb',       '薄荷烤羊排', '沙海', '燒烤', { lamb: 1, bohe: 1, cumin: 1 },                        62, 22, ['香', '鮮'],       3, '#b07040'),
  R('dangguiduck',    '當歸鴨',     '蓬海', '蒸燉', { duck: 1, danggui: 1, wine: 1 },                      88, 30, ['補', '醇'],       3, '#7a4a30'),
  R('huangqichicken', '黃耆燉雞',   '蒼嶺', '湯羹', { chicken: 1, huangqi: 1, dates: 1 },                  82, 28, ['補', '鮮'],       3, '#e8c880'),
  R('shouwupork',     '首烏排骨湯', '南溟', '湯羹', { pork: 1, shouwu: 1, dates: 1 },                      130, 30, ['補', '鮮'],      4, '#6a4030'),
  R('tianmafish',     '天麻燉魚頭', '蒼嶺', '蒸燉', { fish: 1, tianma: 1, mushroom: 1 },                   138, 30, ['補', '鮮'],      4, '#d8c8a0'),
  R('changpuwine',    '菖蒲酒',     '雲澤', '茶酒', { changpu: 1, wine: 1 },                               118,  8, ['醇', '清'],      4, '#c8d890'),
  R('shiquan',        '十全大補湯', '鼎嶽', '湯羹', { danggui: 1, huangqi: 1, chicken: 1, ginseng: 1 },    260, 45, ['補', '醇', '鮮'], 5, '#8a5a30'),
  R('qixingsoup',     '七星仙草羹', '仙膳', '湯羹', { qixing: 1, lingzhi: 1, spring: 1 },                  360, 40, ['清', '補'],      5, '#a8f0d8'),
].forEach(r => { RECIPES.push(r); RECIPE[r.id] = r; });
RECIPE_SRC_LIST.lodger.push('mintlamb', 'dangguiduck');
RECIPE_SRC_LIST.shop.push('shouwupork');
RECIPE_SRC_LIST.explore.push('tianmafish', 'qixingsoup');
if (RECIPE_SRC_LIST.research) RECIPE_SRC_LIST.research.push('aiyeegg', 'mintea', 'jinyintea', 'gancaobean', 'huangqichicken', 'changpuwine', 'shiquan');
// 青團本來就該用艾草
if (RECIPE.qingtuan) RECIPE.qingtuan.ing = { glutinous: 1, aicao: 1, redbean: 1 };
Cookbook.build();

// —— 舊存檔：藥櫃裡的藥材一讀檔就併進庫存 ——
(function () {
  const mg0 = Layers.below('State.migrate', 'v38herb', State);
  Layers.add('State.migrate', 'v38herb', function (g) {
    const out = mg0.apply(this, arguments);
    try { if (g && g.herbs) { g.stock = g.stock || {}; for (const k in g.herbs) if (g.herbs[k] > 0) g.stock[k] = (g.stock[k] || 0) + g.herbs[k]; delete g.herbs; } } catch (e) { Dbg.err(e); }
    return out;
  }, State);
})();

;
// ===== [v39cook.js] 舊菜改用藥材、藥鋪掌櫃副審 =====
// ============================================================
//  v39 料理
//  ・菜譜圖鑑上方不再列「開店就會／研發／住客……」的分類統計（等於劇透）
//  ・十四道原有的菜改成用藥材入菜（當歸羊肉湯、醉雞、老火靚湯……），售價跟著調
//  ・配藥也用得到一般食材：回春丹加紅棗、清心丹加茶葉、龍虎丹用蜂蜜做蜜丸、金剛散用米酒送服
//  ・料理踢館多一位副審「藥鋪掌櫃」：想吃藥膳
//  （載入順序：… → v39bal → v39cook → v39shop → …）
// ============================================================

// ---------- 菜譜圖鑑：拿掉上方的來源分類 ----------
Cookbook.summaryHTML = function () { return ''; };

// ---------- 原有的菜改用藥材 ----------
// [id, 新食材, 新售價, 新名字]
const HERB_REWORK39 = [
  ['leicha',         { tea: 1, sesame: 1, rice: 1, bohe: 1 },             30],
  ['braisedbeef',    { beef: 1, wine: 1, gancao: 1 },                     56],
  ['dezhouchicken',  { chicken: 1, sugar: 1, gancao: 1 },                 56],
  ['porkrice',       { rice: 1, pork: 1, gancao: 1 },                     34],
  ['datetea',        { dates: 1, huangqi: 1 },                            28],
  ['muttonsoup',     { lamb: 1, danggui: 1, radish: 1 },                  62, '當歸羊肉湯'],
  ['drunkchicken',   { chicken: 1, wine: 1, danggui: 1 },                 74],
  ['slowsoup',       { pork: 1, lotusroot: 1, dates: 1, huangqi: 1 },     60],
  ['lingzhichicken', { lingzhi: 1, chicken: 1, huangqi: 1 },              180],
  ['eightsoup',      { mushroom: 1, chicken: 1, bamboo: 1, danggui: 1 },  115],
  ['cloudfeast',     { lingzhi: 1, lotus: 1, spring: 1, tianma: 1 },      380],
  ['starriver',      { sugar: 1, honey: 1, spring: 1, qixing: 1 },        290],
  ['shuiyuetea',     { shuiyue: 1, tea: 1, bohe: 1 },                     288],
  ['jadeshroomstew', { jadeshroom: 1, chicken: 1, ginseng: 1, shouwu: 1 }, 480],
];
(function () {
  for (const [id, ing, price, name] of HERB_REWORK39) {
    const r = RECIPE[id]; if (!r) continue;
    if (Object.keys(ing).some(k => !INGREDIENTS[k])) continue;   // 食材 id 對不上就不動
    r.ing = ing; r.price = price; if (name) r.name = name;
  }
  if (typeof Cookbook !== 'undefined' && Cookbook.build) Cookbook.build();
})();

// ---------- 配藥用到食材 ----------
const BREW_REWORK39 = {
  pill:    { huangqi: 1, danggui: 1, dates: 1 },
  qingxin: { bohe: 1, jinyin: 1, tea: 1 },
  longhu:  { danggui: 1, huangqi: 1, honey: 1 },
  jingang: { huangqi: 1, tianma: 1, wine: 1 },
};
(function () {
  if (typeof BREWS === 'undefined') return;
  for (const f of BREWS) if (BREW_REWORK39[f.id] && Object.keys(BREW_REWORK39[f.id]).every(k => INGREDIENTS[k])) f.ing = BREW_REWORK39[f.id];
})();

// ---------- 料理踢館：想吃藥膳的副審 ----------
const isHerbDish = (r) => Object.keys((r && r.ing) || {}).some(k => INGREDIENTS[k] && INGREDIENTS[k].herb);
if (typeof DUEL_JUDGES !== 'undefined') {
  DUEL_JUDGES.herbal = { name: '藥鋪掌櫃', icon: '🍲', pref: '想吃藥膳。用了藥材的菜加分', fn: (x) => isHerbDish(x.r) ? 16 : -4 };
}

;
// ===== [v39shop.js] 每日兵器飾品防具店與行商貨 =====
// ============================================================
//  v39 商店
//  ・鐵匠鋪（兵器）、飾品攤、防具鋪：每天各進 4 件貨，抽到什麼賣什麼；買走就沒了
//    凡品最常見，良品次之；每家每天 5% 機會有一件珍品（四月起）；稀世不在這三家賣
//    兵器的良品以上要姜鐵兒在才打得出來（跟以前一樣）
//  ・行商（每月四日、八日、節慶）偶爾帶一件稀世的兵器、飾品或防具（一周目六月起）
//    古玩童的即期好貨本來就有稀世兵器
//  ・本來只會掉落的珍品、稀世裝備有了售價
//  ・隕鐵菜刀：傳說 → 珍品，能力往下調（第一個月就拿得到）
//  （載入順序：… → v39cook → v39shop → v39hint → v39ui）
// ============================================================
const SHOP39 = {
  n: 4,
  maxTier: 3,                               // 每天的店只賣到珍品
  weight: { 1: 10, 2: 7 },
  rareP: 0.05,                              // 每家店每天有珍品的機率（最多一件）
  month: { 1: 1, 2: 2, 3: 4, 4: 6 },        // 一周目：幾月起會進這個階級的貨（4：行商）
  monthNG: { 1: 1, 2: 1, 3: 2, 4: 3 },      // 二周目起
  merchantP: 0.4,                           // 行商帶稀世裝備的機率
  price: { weapon: { 3: 4200, 4: 14000 }, trinket: { 3: 4500, 4: 15000 }, armor: { 3: 6000, 4: 18000 } },
};

// ---------- 隕鐵菜刀 ----------
if (typeof TOOLS !== 'undefined' && TOOLS.meteorknife) {
  Object.assign(TOOLS.meteorknife, { tier: 3, attr: { cook: 5 }, quality: 4, speed: 0.10, desc: '廚藝 +50、品質 +4、速度 +10%' });
}

const Shop39 = {
  defs: { weapon: () => WEAPONS, trinket: () => TRINKETS, armor: () => (typeof ARMORS !== 'undefined' ? ARMORS : {}) },
  // 能進貨的：不是專屬、珍品以下
  pool(kind) {
    const D = Shop39.defs[kind](), c = (G && G.cycle) || 1, m = State.month();
    const M = c >= 2 ? SHOP39.monthNG : SHOP39.month;
    return Object.keys(D).filter(id => {
      const d = D[id];
      if (!d || d.only || d.unique || d.sig || d.arenaOnly || d.curioOnly || !d.tier || d.tier > SHOP39.maxTier || !d.price) return false;
      if (m < (M[d.tier] || 99)) return false;
      if (kind === 'weapon' && d.tier >= 2 && !(G.companions && G.companions.tie)) return false;
      return true;
    });
  },
  draw(kind) {
    const D = Shop39.defs[kind](), L = Shop39.pool(kind), out = [];
    const top = L.filter(id => D[id].tier === SHOP39.maxTier);
    if (top.length && Math.random() < SHOP39.rareP) out.push(U.pick(top));
    const bag = L.filter(id => D[id].tier < SHOP39.maxTier).map(id => [id, SHOP39.weight[D[id].tier] || 1]);
    while (out.length < SHOP39.n && bag.length) {
      const id = U.weighted(bag); out.push(id);
      bag.splice(bag.findIndex(x => x[0] === id), 1);
    }
    return out.sort((a, b) => D[a].tier - D[b].tier || D[a].price - D[b].price);
  },
  today() {
    const s = G.shop39;
    if (!s || s.d !== G.day || s.c !== (G.cycle || 1)) {
      G.shop39 = { d: G.day, c: G.cycle || 1, weapon: Shop39.draw('weapon'), trinket: Shop39.draw('trinket'), armor: Shop39.draw('armor'), sold: [] };
    }
    return G.shop39;
  },
  list(kind) { const s = Shop39.today(); return (s[kind] || []).filter(id => !s.sold.includes(kind + ':' + id)); },
  sold(kind, id) { const s = Shop39.today(); if (!s.sold.includes(kind + ':' + id)) s.sold.push(kind + ':' + id); },
  KIND_NAME: { weapon: '兵器', trinket: '飾品', armor: '防具' },
  // 行商的稀世裝備
  rare(kind) { const D = Shop39.defs[kind](); return Object.keys(D).filter(id => { const d = D[id]; return d && d.tier === 4 && !d.only && !d.unique && !d.sig && !d.arenaOnly && !d.curioOnly && d.price; }); },
  rollMerchant(m) {
    if (!m || !m.merchant) return;
    const c = (G && G.cycle) || 1, M = c >= 2 ? SHOP39.monthNG : SHOP39.month;
    if (State.month() < M[4] || Math.random() >= SHOP39.merchantP) return;
    const kinds = ['weapon', 'trinket', 'armor'].filter(k => Shop39.rare(k).length && (k !== 'weapon' || (G.companions && G.companions.tie)));
    if (!kinds.length) return;
    const kind = U.pick(kinds), id = U.pick(Shop39.rare(kind));
    m.gear39 = { kind, id, price: Shop39.defs[kind]()[id].price, sold: false };
  },
  icon(kind, d) { try { return kind === 'weapon' ? Armory.icon(d) : kind === 'trinket' ? Gear.icon(d) : Armor.icon(d); } catch (e) { return ''; } },
  stat(kind, d) { try { return kind === 'weapon' ? Armory.statText(d) : kind === 'trinket' ? Gear.statText(d) : Armor.statText(d); } catch (e) { return ''; } },
  buyMerchant() {
    const x = G.market && G.market.gear39; if (!x || x.sold || G.money < x.price) return false;
    G.money -= x.price; x.sold = true;
    if (x.kind === 'armor') Armor.give(x.id, true);
    else if (typeof Gear !== 'undefined' && Gear.give) Gear.give(x.kind, x.id, true);
    else Armory.give(x.id);
    return true;
  },
  merchantHTML() {
    const x = G.market && G.market.gear39; if (!x) return '';
    const d = Shop39.defs[x.kind]()[x.id]; if (!d) return '';
    return `<h3>行商・稀世${Shop39.KIND_NAME[x.kind]}</h3><div class="shop-list"><div class="shop-item">${Shop39.icon(x.kind, d)}<div><b>${Shop39.KIND_NAME[x.kind]}・${d.name}</b>${typeof Tier !== 'undefined' ? Tier.badge(d.tier) : ''}<small>${Shop39.stat(x.kind, d)}</small></div><button class="btn sm" data-act="buyGear39" ${x.sold || G.money < x.price ? 'disabled' : ''}>${x.sold ? '已售出' : `${x.price.toLocaleString()} 文`}</button></div></div>`;
  },
};

(function () {
  // 只會掉落的珍品、稀世：進貨時的售價
  for (const kind of ['weapon', 'trinket', 'armor']) {
    const D = Shop39.defs[kind]();
    for (const id in D) { const d = D[id]; if (d && !d.price && !d.only && !d.unique && (d.tier === 3 || d.tier === 4)) d.price = SHOP39.price[kind][d.tier]; }
  }
  const wrap = (obj, kind) => {
    if (!obj) return;
    obj.shopList = function () { return Shop39.list(kind); };
    const buy0 = obj.buy;
    if (buy0) obj.buy = function (id) { const ok = buy0.apply(this, arguments); if (ok) Shop39.sold(kind, id); return ok; };
  };
  wrap(typeof Armory !== 'undefined' ? Armory : null, 'weapon');
  wrap(typeof Gear !== 'undefined' ? Gear : null, 'trinket');
  wrap(typeof Armor !== 'undefined' ? Armor : null, 'armor');
  // 行商：每次來的時候決定帶不帶稀世裝備
  const rm0 = Layers.below('State.rollMarket', 'v39shop', State);
  Layers.add('State.rollMarket', 'v39shop', function () { const out = rm0.apply(this, arguments); try { Shop39.rollMerchant(G.market); } catch (e) { Dbg.err(e); } return out; }, State);
})();

if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  if (UI.tabMarket) {
    const tm0 = Layers.below('UI.tabMarket', 'v39shop', UI);
    Layers.add('UI.tabMarket', 'v39shop', function () { return tm0.apply(this, arguments) + Shop39.merchantHTML(); }, UI);
  }
  UI.onAct('buyGear39', function (a, ds, _el, next) {
    if (a === 'buyGear39') {
      const x = G.market && G.market.gear39;
      if (Shop39.buyMerchant()) { UI.toast(`向行商買下了「${Shop39.defs[x.kind]()[x.id].name}」`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    return next();
  }, 'v39shop.js');
});

;
// ===== [v44b.js] 經營工作動作、回到頂端、支線收合 =====
// ============================================================
//  v44b：
//   1. 經營時的工作動作：掌勺照菜的種類有不同的動作（翻鍋、攪湯、掀蒸籠、搧炭火、擀麵、拉麵、撒糖、沖茶），
//      清掃擦桌子，站櫃檯打算盤。用的是 v32anim 的動作畫法（Life32.ACTS），道具畫在灶台上。
//      v150：Work44.actOf 先問 inn-06 v150job 的 Job150.pick（每個人自己的動作、搞砸的反應），崗位的動作移到 Work44.baseAct。
//   2. 手機版：往下捲之後，右下角出現「回到最上面」的小按鈕。
//   3. 劇情頁：做完的支線先收成一行，點「展開」才看過程。
// ============================================================
(function () {
  if (typeof window === 'undefined') return;
  const R = Math.round, PI = Math.PI;
  const seg = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
  const ease = (u) => u * u * (3 - 2 * u);
  const lerp = (a, b, u) => a + (b - a) * u;

  // ---------- 1. 工作動作 ----------
  //  座標以腳底為原點，人是 x -6..5、y -18..0。掌勺的人站在灶台左邊，灶面大約在 x 11..20、y -10 上下。
  //  身體前傾時（p.lx）道具要扣回來，才不會跟著人晃。
  const steam = (d, x, y, n, sp) => {      // 往上飄的白煙
    for (let i = 0; i < n; i++) {
      const q = ((d.t * (sp || 0.6)) + i / n) % 1;
      d.al(0.6 * (1 - q)); d.u('#ffffff', x + i * 2 + R(Math.sin(q * 6 + i) * 1), y - R(q * 7));
    }
    d.al(1);
  };
  const fire = (d, x, y, w) => {            // 灶口的火苗
    const f = Math.floor(d.t * 8);
    for (let i = 0; i < w; i++) if ((f + i * 3) % 4 < 2) d.u((f + i) % 3 ? '#ff8030' : '#ffd060', x + i, y - ((f + i) % 3 === 0 ? 1 : 0));
  };
  const WORK = {
    // v55：手臂固定長度，鍋碗都挪到胸前手搆得到的地方
    // 炒菜：翻鍋，手腕平滑抖起、菜料在空中翻個身，火苗竄上來
    k_wok: {
      P: 1.2,
      body(k) { return { hide: 'R', lx: k > 0.14 && k < 0.36 ? 1 : 0 }; },
      front(d) {
        const k = d.k, lift = k > 0.10 && k < 0.38 ? Math.sin(seg(k, 0.10, 0.38) * PI) : 0;
        const up = R(lift * 2), lx = d.p.lx, X = 9 - lx, Y = -9 - up;
        const [hx, hy] = armReach('R', X - 1, Y + 1);
        d.ln('#6a4a2a', hx, hy, X, Y + 1);
        d.u('#d8d8e4', X, Y, 7, 1); d.u('#6a6a78', X, Y + 1, 7, 1); d.u('#4a4a56', X + 1, Y + 2, 5, 1);
        d.arm('R', hx, hy);
        const F = ['#7ad050', '#f08a3a', '#fff4dc', '#e04a3a'];
        for (let i = 0; i < 4; i++) {
          const u = (k - 0.18 - i * 0.03) / 0.5;
          if (u > 0 && u < 1) d.u(F[i], X + 1 + i + R((i - 1.5) * Math.sin(u * PI) * 1.2), Y - R(4 * u * (1 - u) * 8));
          else d.u(F[i], X + 1 + i, Y - 1);
        }
        if (lift > 0.55) { d.u('#ffd060', X + 2, Y + 4); d.u('#ff8030', X + 4, Y + 3); d.u('#ff5020', X + 3, Y + 4); d.u('#ffd060', X + 5, Y + 4); }
        else fire(d, X + 1, Y + 3, 5);
      },
    },
    // 湯羹：砂鍋裡攪長勺，熱氣往上冒，攪一陣舀起來嚐一口
    k_soup: {
      P: 3.2,
      body(k) { return { hide: 'R', hy: k > 0.8 && k < 0.92 ? 1 : 0 }; },
      front(d) {
        const k = d.k, X = 8;
        d.u('#8a5a30', X, -9, 7, 3); d.u('#b88a58', X, -10, 7, 1); d.u('#f0dca0', X + 1, -10, 5, 1); d.u('#5a3a1c', X - 1, -9); d.u('#5a3a1c', X + 7, -9);
        if (k < 0.74) {
          const th = d.t * PI * 2.2, qa = X + 3 + R(Math.cos(th) * 2), [hx, hy] = armReach('R', 6, -11);
          d.ln('#6a4a2a', hx, hy - 1, qa, -10); d.arm('R', hx, hy);
          if (Math.floor(d.t * 4) % 2) d.u('#fff4c8', qa + (Math.cos(th) > 0 ? -1 : 1), -10);
        } else {                                  // 舀一勺湊到嘴邊
          const u = seg(k, 0.74, 0.84) - seg(k, 0.92, 1);
          const [hx, hy] = d.arm('R', R(6 - u * 4), R(-11 + u * 1));
          d.u('#c8c8d0', hx - 1, hy - 1, 2, 1); d.u('#f0dca0', hx - 1, hy - 2);
        }
        steam(d, X + 1, -12, 3, 0.5);
      },
    },
    // 蒸燉：掀開蒸籠蓋往身邊拉，一大團白霧湧出來，再蓋回去
    k_steam: {
      P: 3.4,
      body(k) { return { hide: 'R', hy: k > 0.32 && k < 0.62 ? -1 : 0 }; },
      front(d) {
        const k = d.k, X = 8, open = seg(k, 0.22, 0.32) - seg(k, 0.62, 0.72);
        d.u('#d8b070', X, -9, 7, 3); d.u('#a07a40', X, -8, 7, 1); d.u('#a07a40', X, -6, 7, 1);
        if (open > 0.5) { d.u('#fff8e8', X + 1, -9, 2, 1); d.u('#fff8e8', X + 4, -9, 2, 1); }      // 籠裡的包子
        const lx = X - R(open * 3), ly = -10 - R(open * 2);
        d.u('#c89a58', lx, ly, 7, 1); d.u('#e0b878', lx + 1, ly - 1, 5, 1); d.u('#8a6030', lx + 3, ly - 2);
        d.arm('R', lx - 1, ly);
        if (open > 0.2) {
          const u = seg(k, 0.26, 0.7);
          d.al(0.75 * (1 - u));
          for (let i = 0; i < 6; i++) d.u('#ffffff', X + 1 + (i % 3) * 2 + R(Math.sin(u * 5 + i) * 2), -11 - R(u * (6 + i * 1.5)), i % 2 ? 2 : 1, 1);
          d.al(1);
        } else steam(d, X + 2, -12, 2, 0.4);
      },
    },
    // 燒烤：拿蒲扇搧炭火，火星往上飄，烤得差不多就平滑抬手翻一下肉串
    k_grill: {
      P: 1.6,
      body(k, t) { return { hide: 'R', lx: R(Math.sin(t * PI * 2.5) * 0.6) }; },
      front(d) {
        const k = d.k, lx = d.p.lx, X = 6 - lx, flip = k > 0.72;
        const fu = k < 0.64 ? 0 : k < 0.74 ? ease(seg(k, 0.64, 0.74)) : k < 0.90 ? 1 : 1 - ease(seg(k, 0.90, 1));
        d.u('#3a3a42', X, -7, 8, 1); fire(d, X + 1, -6, 6);
        for (let i = 0; i < 3; i++) { d.u('#d8c090', X + 1 + i * 2, -10, 1, 3); d.u(flip ? '#c8703a' : '#a8502a', X + 1 + i * 2, -9, 1, 2); }
        if (fu < 0.25) {
          const [hx, hy] = d.arm('R', 5 + R(Math.sin(d.t * PI * 5) * 1.5) - lx, -4);
          d.u('#e8d8a0', hx + 1, hy - 2, 3, 3); d.u('#c0a868', hx + 2, hy - 1);
        } else {
          d.arm('R', R(lerp(5 - lx, X + 1, fu)), R(lerp(-4, -10, fu)));
        }
        const q = (d.t * 1.3) % 1;
        d.al(1 - q); d.u('#ffb040', X + 2 + R(Math.sin(q * 9) * 2), -10 - R(q * 6)); d.u('#ffe080', X + 6, -9 - R(((q + 0.5) % 1) * 5)); d.al(1);
      },
    },
    // 點心：案板擋在身前，雙手推擀麵棍，麵皮越擀越大，麵粉揚起來
    k_dough: {
      P: 1.3,
      body(k) { return { hide: 'LR', lx: R(Math.sin(k * PI * 2) * 1), ly: 1 }; },
      front(d) {
        const k = d.k, lx = d.p.lx, Y = -4, s = Math.sin(k * PI * 2), px = -2 + R(s * 1.5) - lx;
        d.u('#e8d8b0', -6, Y, 12, 1); d.u('#c0a878', -6, Y + 1, 12, 1);
        d.u('#fff4dc', -3, Y - 1, 6, 1);
        d.u('#b08050', px, Y - 2, 5, 1); d.u('#8a5a30', px - 1, Y - 2); d.u('#8a5a30', px + 5, Y - 2);
        d.arm('L', px - 1, Y - 3); d.arm('R', px + 5, Y - 3);
        if (s > 0.6) { d.al(0.6); d.u('#ffffff', px + 6, Y - 3); d.u('#ffffff', px + 7, Y - 5); d.al(1); }
      },
    },
    // 飯麵：拉麵。雙手一張一合，麵條越拉越細，再甩進鍋裡
    k_noodle: {
      P: 2,
      body(k) { return { hide: 'LR', y: k > 0.45 && k < 0.55 ? -1 : 0 }; },
      front(d) {
        const k = d.k, X = 9;
        d.u('#3a3a42', X, -7, 6, 3); d.u('#c0c0cc', X, -8, 6, 1); d.u('#e8f0f4', X + 1, -8, 4, 1);
        steam(d, X + 1, -10, 2, 0.5);
        const w = k < 0.5 ? Math.sin(k * PI * 2) : Math.sin((k - 0.5) * PI * 2), sp = R(2 + w * 4);
        const [hl, hy] = d.arm('L', -sp, -9), [hr] = d.arm('R', sp + 1, -9);
        const N = '#ffd870', sag = R(2 + (1 - w) * 2);
        for (let x = hl + 1; x < hr; x++) {
          const u = (x - hl) / (hr - hl), yy = hy + R(Math.sin(u * PI) * sag);
          d.u(N, x, yy); if (k >= 0.5) d.u(N, x, yy + 1 + (x % 2));
        }
      },
    },
    // 甜品：抬手撒糖，糖粒落進碗裡，再攪兩下
    k_sweet: {
      P: 2.4,
      body() { return { hide: 'R' }; },
      front(d) {
        const k = d.k, X = 7;
        d.u('#f4f4f8', X, -6, 6, 1); d.u('#d0d0dc', X + 1, -5, 4, 1); d.u('#f0a0b8', X + 1, -7, 4, 1);
        if (k < 0.62) {
          const [hx, hy] = d.arm('R', 6, -11); d.u(d.skin, hx + 1, hy);
          for (let i = 0; i < 4; i++) { const q = ((d.t * 1.6) + i / 4) % 1; d.u(i % 2 ? '#ffffff' : '#ffe0a0', hx + 1 + (i % 3), hy + 1 + R(q * 3)); }
        } else {
          const qa = X + 2 + R(Math.cos(d.t * PI * 4) * 1.5), [hx, hy] = armReach('R', 6, -9);
          d.ln('#b08050', hx, hy, qa, -7); d.arm('R', hx, hy);
        }
      },
    },
    // 茶酒：提壺高沖，茶湯拉成一條線落進杯裡
    k_tea: {
      P: 2.8,
      body() { return { hide: 'R' }; },
      front(d) {
        const k = d.k, X = 10, pour = seg(k, 0.15, 0.3) - seg(k, 0.68, 0.8);
        d.u('#e8f0e0', X, -6, 4, 2); d.u('#b8c8b0', X + 1, -4, 2, 1);
        const [hx, py] = d.arm('R', 6, R(-8 - pour * 3));
        d.u('#7a4a2a', hx, py - 2, 3, 3); d.u('#5a3018', hx + 1, py - 3); d.u('#7a4a2a', hx + 3, py - 1);
        if (pour > 0.6) { for (let y = py; y <= -7; y++) d.u((y + Math.floor(d.t * 10)) % 2 ? '#c8a050' : '#e0c070', y > py ? hx + 4 : hx + 3, y); d.u('#c8a050', X + 1, -6, 2, 1); }
        if (k > 0.68) steam(d, X + 1, -8, 2, 0.5);
      },
    },
    // 清掃：彎腰拿抹布來回擦
    k_wipe: {
      P: 0.9,
      body(k) { return { hide: 'R', ly: 1, lx: R(Math.sin(k * PI * 2) * 1) }; },
      front(d) {
        const hx = 5 + R(Math.sin(d.k * PI * 2) * 2.5) - d.p.lx;
        d.arm('R', hx, -6); d.u('#f0f0f0', hx, -5, 3, 1); d.u('#c8d0d8', hx + 1, -4, 2, 1);
      },
    },
  };
  // —— 跑堂、雜役、櫃檯、掌勺空檔的動作 ——
  Object.assign(WORK, {
    // 跑堂待命：肩上搭著白巾，隔一陣子拿下來擦擦手
    w_towel: {
      P: 4.6,
      body(k) { return { hide: k > 0.62 ? 'LR' : '', hy: k > 0.62 && k < 0.95 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        if (k <= 0.62) { d.u('#f6f2e6', 3, -9, 2, 4); d.u('#cfc8b4', 3, -5, 2, 1); return; }
        const w = R(Math.sin(d.t * PI * 5) * 1);
        d.arm('L', -2 + w, -5); d.arm('R', 2 - w, -5);
        d.u('#f6f2e6', -1, -5, 3, 2); d.u('#cfc8b4', -1 + (w > 0 ? 1 : 0), -3, 2, 1);
      },
    },
    // 跑堂吆喝：平滑舉手攏在嘴邊招呼客人，再緩緩放下
    w_call: {
      P: 2.4,
      body(k) { return { hide: 'R', lx: k > 0.08 && k < 0.72 ? 1 : 0, hy: k > 0.16 && k < 0.60 ? -1 : 0 }; },
      front(d) {
        const k = d.k;
        const u = k < 0.14 ? ease(seg(k, 0, 0.14)) : k < 0.64 ? 1 : k < 0.78 ? 1 - ease(seg(k, 0.64, 0.78)) : 0;
        d.u('#f6f2e6', -5, -9, 2, 4); d.u('#cfc8b4', -5, -5, 2, 1);
        d.arm('R', R(lerp(5, 4, u)), R(lerp(-5, -10, u)));
        if (k > 0.14 && k < 0.62 && Math.floor(d.t * 6) % 2) { d.al(0.8); d.u('#fff8d0', 7, -13); d.u('#fff8d0', 8, -11); d.u('#fff8d0', 7, -9); d.al(1); }
      },
    },
    // 雜役掃地：掃帚左右掃，帶起一點灰
    c_sweep: {
      P: 1.5,
      body(k) { return { hide: 'LR', lx: R(Math.sin(k * PI * 2) * 1), ly: 1 }; },
      front(d) {
        const sw = Math.sin(d.k * PI * 2), bx = 6 + R(sw * 3) - d.p.lx;
        d.ln('#c8a060', 0, -9, bx, -1, 'u'); d.arm('L', -1, -8); d.arm('R', 2, -5);
        d.u('#d8b860', bx - 1, -1, 3, 2); d.u('#a88838', bx - 1, 1, 3, 1);
        if (Math.abs(sw) > 0.7) { d.al(0.55); d.u('#e8e0c8', bx + (sw > 0 ? 3 : -3), 0); d.u('#e8e0c8', bx + (sw > 0 ? 4 : -4), -1); d.al(1); }
      },
    },
    // 拉吊籃：雙手平滑交替抓繩往下拉，配合身體微蹲與繩結向下滑動
    k_pull: {
      P: 1.0,
      body(k) { const s = Math.sin(k * PI * 4); return { hide: 'LR', ly: s > 0.35 ? 1 : 0, hy: s > 0.55 ? 1 : 0 }; },
      front(d) {
        const k = d.k, a = Math.sin(k * PI * 2);
        const shift = Math.floor(k * 8) % 4;
        d.u('#c8b080', 5, -22, 1, 22);
        for (let y = -22 + shift; y < 0; y += 4) d.u('#8e7442', 5, y, 1, 1);
        // 雙手交替上探抓繩、下拉發力（皆在 ARM_MAX=4 內）
        d.arm('L', 0, R(-8.5 - a * 2.2));
        d.arm('R', 5, R(-8.5 + a * 2.2));
      },
    },
    // 掌勺沒單子：抬袖擦汗，順手搧兩下
    k_rest: {
      P: 5,
      body(k) { return { hide: k > 0.55 ? 'R' : '', hy: k > 0.6 && k < 0.8 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        if (k <= 0.55) return;
        if (k < 0.8) {
          const u = ease(seg(k, 0.55, 0.63)) - ease(seg(k, 0.74, 0.8));
          const [hx, hy] = d.arm('R', R(lerp(4, 2, u)), R(lerp(-7, -11, u)));
          if (u > 0.5) d.u(d.sleeve, hx - 1, hy - 1, 3, 1);
        } else {
          const w = Math.sin(d.t * PI * 5.5) * 1.3;
          d.arm('R', R(5 + w), -10);
          if (w > 0.5) { d.al(0.5); d.u('#ffffff', R(7 + w), -12); d.al(1); }
        }
      },
    },
    // 櫃檯登記：提筆平滑書寫、緩移硯台沾墨再回筆（消除瞬移跳格）
    d_ledger: {
      P: 2.8,
      body(k) { const dip = k > 0.68 && k < 0.9; return { hide: 'R', hy: 1, hx: dip ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        const inkProg = k < 0.66 ? k / 0.66 : 1;
        d.u('#f4ecd4', 2, -4, 5, 3); d.u('#c8b890', 2, -4, 5, 1);
        d.u('#3a3030', 3, -3, R(inkProg * 3), 1);
        d.u('#2a2428', 7, -4, 2, 2); d.u('#4a444a', 7, -4, 1, 1);   // 硯台
        let px, py;
        if (k < 0.66) {
          const u = k / 0.66;
          px = 3 + u * 2.8;
          py = -5.5 + Math.sin(d.t * PI * 7) * 0.7;
        } else if (k < 0.76) {
          const u = ease(seg(k, 0.66, 0.76));
          px = lerp(5.8, 7, u); py = lerp(-5.5, -6.8, u);
        } else if (k < 0.86) {
          const dip = Math.sin(seg(k, 0.76, 0.86) * PI);
          px = 7; py = -6.2 + dip * 1.4;
        } else {
          const u = ease(seg(k, 0.86, 1));
          px = lerp(7, 3, u); py = lerp(-6.2, -5.5, u);
        }
        const [hx, hy] = d.arm('R', R(px), R(py));
        d.u('#5a3a1c', hx, hy - 3, 1, 3);
        d.u('#241c18', hx, hy + 1, 1, 1);   // 筆毫
      },
    },
    // 櫃檯迎客：平滑抬手拱袖作揖、隨上半身優雅欠身再緩緩收禮
    d_greet: {
      P: 2.4,
      body(k) { const b = Math.sin(seg(k, 0.2, 0.78) * PI); return { hide: 'LR', hy: b > 0.35 ? 1 : 0, ly: b > 0.45 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        const raise = ease(seg(k, 0, 0.22)) - ease(seg(k, 0.78, 1));
        const bow = Math.sin(seg(k, 0.2, 0.78) * PI);
        const hy = R(lerp(-5, -8.2, raise) + bow * 1.2);
        const lx = R(lerp(-4, -1, raise)), rx = R(lerp(3, 1, raise));
        d.arm('L', lx, hy);
        d.arm('R', rx, hy);
        if (raise > 0.45) {
          d.u(d.sleeve, -2, hy + 1, 5, 1);   // 拱手垂袖
          d.u(d.skin, -1, hy, 3, 1);
        }
      },
    },
    // 門口招呼客人（v163greet 專用）：一手親切向街外揮手招客、一手比向店內請進，隨微傾身吆喝
    d_door: {
      P: 2.2,
      body(k) {
        const wave = k > 0.14 && k < 0.82;
        return { hide: 'LR', lx: wave && Math.sin(k * PI * 4) > 0.3 ? 1 : 0, hy: wave && Math.sin(k * PI * 4) < -0.5 ? 1 : 0 };
      },
      front(d) {
        const k = d.k;
        const u = ease(seg(k, 0, 0.16)) - ease(seg(k, 0.82, 1));
        const sw = Math.sin(d.t * PI * 4.5);
        // 左手微微攤開比向客棧內請進
        d.arm('L', R(lerp(-4, -6, u)), R(lerp(-5, -7.5 + sw * 0.4, u)));
        // 右手抬起向路過客人親切揮手招呼
        const [rx, ry] = d.arm('R', R(lerp(3, 5.5 + sw * 1.4, u)), R(lerp(-5, -10.5 - sw * 0.5, u)));
        if (u > 0.65 && sw > 0.45) {
          d.al(0.75);
          d.u('#fff4c0', rx + 2, ry - 2);
          d.u('#ffe088', rx + 3, ry);
          d.al(1);
        }
      },
    },
  });

  const CAT = { 炒菜: 'k_wok', 湯羹: 'k_soup', 蒸燉: 'k_steam', 燒烤: 'k_grill', 點心: 'k_dough', 飯麵: 'k_noodle', 甜品: 'k_sweet', 茶酒: 'k_tea' };
  const Work44 = {
    CAT,
    // v150：站著不動時，先看 v150job 有沒有這個人自己的動作（說完話、搞砸、待命時偶爾），沒有才用崗位的動作
    actOf(w) {
      if (!w || w.moving || (w.path && w.path.length) || (w.carry && w.carry.length)) return null;
      return Job150.pick(w, Work44.baseAct(w));
    },
    baseAct(w) {
      if (w.job === 'perform') return Show157.act(w);   // v157：表演的人在台上做自己的動作（inn-06 的 v157show）
      const t = w.task;
      if (t && t.type === 'cook' && t.order && w.home && w.x === w.home.x && w.y === w.home.y) { const r = RECIPE[t.order.rid]; return (r && CAT[r.cat]) || 'k_wok'; }
      if (t && t.type === 'clean') return 'k_wipe';
      if (t && t.type === 'wash') return 'k_wash163';   // v163：在洗碗台前刷碗（inn-06 的 v163dish）
      if (t && t.type === 'greet163') return t.phase === 'stay' ? 'd_door' : null;   // v163：掌櫃在門口揮手招呼（inn-06 的 v163greet）
      if (t && t.type === 'pull') return 'k_pull';
      const home = w.home && Math.abs(w.x - w.home.x) <= 1 && Math.abs(w.y - w.home.y) <= 1;
      if (w.job === 'desk' && home) {
        const ps = (typeof Sim !== 'undefined' && Sim.parties) || [];
        if (ps.some(p => p.state === 'checkin')) return 'd_ledger';
        if (ps.some(p => p.state === 'toDesk' || p.state === 'arrive' || p.state === 'queue')) return 'd_greet';
        return 'abacus';
      }
      if (t && t.type !== 'plates') return null;
      const slice = Math.floor(((typeof ANIM !== 'undefined' ? ANIM.t : 0) + (w.phase0 || 0)) / 7) % 3;
      if (w.job === 'waiter' && (home || (t && t.type === 'plates'))) return slice === 0 ? 'w_call' : 'w_towel';
      if (w.job === 'cleaner' && home) return 'c_sweep';
      if (w.job === 'cook' && home && !t) return 'k_rest';
      return null;
    },
    mark(sim) {
      const on = sim.active && typeof Game !== 'undefined' && Game.phase === 'business';
      Work44.on = !!on;
      for (const w of (sim.workers || [])) { const a = on ? Work44.actOf(w) : null; if (a || (w.act && w._act44)) { w.act = a; w._act44 = !!a; } }
    },
    // 走動時身上的行頭：跑堂肩上的白巾、端菜的托盤；雜役扛著掃帚
    prop(g, e) {
      if (!Work44.on || !e || !e.job || e.party || (e.alpha != null && e.alpha < 1)) return;
      const carrying = e.carry && e.carry.length;
      if (!e.moving && !carrying) return;   // 站著的時候由動作自己畫
      const sp = (typeof Sim !== 'undefined' && Sim.speed) || 1;
      // 與 Sim.drawEntity 完全同步的四拍走路節奏（5.2 / 7.2），消除托盤、白巾與腳步脫拍抖動
      const rate = sp >= 2 ? 7.2 : 5.2;
      const phase = Math.floor(((typeof ANIM !== 'undefined' ? ANIM.t : 0) + (e.phase0 || 0)) * rate) % 4;
      const bob = e.moving && (phase === 1 || phase === 3) ? 1 : 0, x = Math.round(e.x), y = Math.round(e.y) - bob;
      const px = (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
      if (e.job === 'waiter') {
        px('#f6f2e6', -5, -9, 2, 4); px('#cfc8b4', -5, -5, 2, 1);
        if (carrying) {
          const n = e.carry.length, w = 8 + (n - 1) * 5, x0 = -4 - (n - 1) * 2;
          px('#5a3418', x0 - 1, -19, w + 2, 1); px('#8a5a30', x0, -20, w, 1);
          const sl = (e.look && (e.look.clothS || e.look.cloth)) || '#6a6a6a';
          px(sl, 4, -17, 1, 9); px((e.look && e.look.skin) || '#f6d3b3', 4, -18, 1, 1);
        }
      } else if (e.job === 'cleaner' && !carrying) {
        for (let i = 0; i < 12; i++) px('#c8a060', 3 + Math.round(i * 0.28), -6 - i, 1, 1);
        px('#d8b860', 5, -20, 3, 2); px('#a88838', 5, -21, 3, 1);
      }
    },
  };
  window.Work44 = Work44;

  // ---------- 2. 手機版：回到最上面 ----------
  const Top44 = {
    el: null,
    mobile() { return typeof Mob42 !== 'undefined' ? Mob42.portrait() : (typeof matchMedia === 'function' && matchMedia('(max-width: 760px)').matches); },
    sync() {
      const b = Top44.el; if (!b) return;
      const covered = typeof Mob42 !== 'undefined' && Mob42.covered();
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      // v183：停下來兩秒多就收起來，不然會蓋住清單右邊的數字和 +10 按鈕；再捲就會出來
      b.classList.toggle('show', Top44.mobile() && !covered && y > 260 && Date.now() - Top44.at < 2400);
    },
    at: 0,
    install() {
      const b = document.createElement('button');
      b.type = 'button'; b.id = 'top44'; b.setAttribute('aria-label', '回到最上面'); b.innerHTML = '<i></i>';
      b.addEventListener('click', () => {
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
        // 有些瀏覽器不會跑平滑捲動，過一下還沒到頂就直接跳上去
        setTimeout(() => { if ((window.scrollY || document.documentElement.scrollTop || 0) > 4) { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; } Top44.sync(); }, 650);
      });
      document.body.appendChild(b); Top44.el = b;
      window.Top44 = Top44;
      window.addEventListener('scroll', () => { Top44.at = Date.now(); Top44.sync(); }, { passive: true });
      window.addEventListener('resize', Top44.sync);
      setInterval(Top44.sync, 500);
    },
  };

  // ---------- 菜譜：過濾和排序 ----------
  //  ・第一列是「顯示哪些」：全部、可做、時令、拿手
  //  ・第二列三個選單：菜系、種類、排序（自己畫的，不用瀏覽器的下拉選單）；旁邊的箭頭切換由低到高或由高到低
  //  ・三種條件一起算
  const Mf44 = {
    st: { show: '', cu: '', cat: '', sort: 'tier', dir: 1 },
    open: '',          // 現在打開的是哪一個選單（cu｜cat｜sort）
    SORTS: [['tier', '品級'], ['price', '價格'], ['diff', '難度'], ['mastery', '熟練度'], ['n', '可做份數']],
    likes() { return [...SEASON_LIKES[State.season()], ...(State.festival() ? State.festival().likes : [])]; },
    val(id, k) {
      const r = RECIPE[id];
      if (k === 'price') return Sim.price(id);
      if (k === 'diff') return r.diff || r.tier;
      if (k === 'mastery') return (G.recipes[id] && G.recipes[id].mastery) || 0;
      if (k === 'n') return State.servings(id);
      return r.tier;
    },
    okShow(id, v, likes) {
      if (v === 'can') return State.servings(id) > 0;
      if (v === 'season') return RECIPE[id].tags.some(t => likes.includes(t));
      if (v === 'spec') return !!State.bestSpecCook(id);
      return true;
    },
    list() {
      const S = Mf44.st, likes = Mf44.likes();
      const ids = Object.keys(G.recipes).filter(id => RECIPE[id] && Mf44.okShow(id, S.show, likes) && (!S.cu || RECIPE[id].cuisine === S.cu) && (!S.cat || RECIPE[id].cat === S.cat));
      const base = (a, b) => RECIPE[a].tier - RECIPE[b].tier || RECIPE[a].price - RECIPE[b].price;
      return ids.sort((a, b) => (Mf44.val(a, S.sort) - Mf44.val(b, S.sort)) * S.dir || base(a, b));
    },
    bar() {
      const S = Mf44.st, all = Object.keys(G.recipes).filter(id => RECIPE[id]), likes = Mf44.likes();
      const cntS = (v) => all.filter(id => Mf44.okShow(id, v, likes)).length;
      const chip = (v, label, n) => `<button class="fchip ${S.show === v ? 'on' : ''}" data-act="mf44" data-k="show" data-v="${v}">${label}${n != null ? `<small>${n}</small>` : ''}</button>`;
      const cus = CUISINE_ORDER.filter(k => all.some(id => RECIPE[id].cuisine === k));
      const cats = DISH_CATS.filter(c => all.some(id => RECIPE[id].cat === c));
      if (S.cu && !cus.includes(S.cu)) S.cu = '';
      if (S.cat && !cats.includes(S.cat)) S.cat = '';
      // 自己畫的選單：一顆按鈕寫著現在選的，點了在下面展開清單
      const dd = (k, label, opts) => {
        const cur = opts.find(o => o[0] === S[k]) || opts[0], on = Mf44.open === k;
        const menu = on ? `<div class="mf44-menu" role="listbox">${opts.map(([v, name, n]) => `<button class="mf44-opt ${v === S[k] ? 'on' : ''}" role="option" data-act="mf44" data-k="${k}" data-v="${v}">${name}${n != null ? `<small>${n}</small>` : ''}</button>`).join('')}</div>` : '';
        return `<span class="mf44-dd ${on ? 'open' : ''}"><span class="mf44-lab">${label}</span><button class="mf44-pick ${S[k] && k !== 'sort' ? 'set' : ''}" data-act="mf44" data-k="open" data-v="${k}" aria-expanded="${on}">${cur[1]}<i></i></button>${menu}</span>`;
      };
      return `<div class="mf44">
        <div class="mf44-row">${chip('', '全部', all.length)}${chip('can', '可做', cntS('can'))}${chip('season', '時令', cntS('season'))}${chip('spec', '拿手', cntS('spec'))}</div>
        <div class="mf44-row sel">
          ${dd('cu', '菜系', [['', '全部', all.length], ...cus.map(k => [k, k, all.filter(id => RECIPE[id].cuisine === k).length])])}
          ${dd('cat', '種類', [['', '全部', all.length], ...cats.map(c => [c, c, all.filter(id => RECIPE[id].cat === c).length])])}
          ${dd('sort', '排序', Mf44.SORTS.map(([k, n]) => [k, n, null]))}
          <button class="mf44-dir ${S.dir < 0 ? 'desc' : ''}" data-act="mf44" data-k="dir" title="${S.dir < 0 ? '由高到低' : '由低到高'}" aria-label="${S.dir < 0 ? '由高到低' : '由低到高'}"><i></i></button>
        </div>
      </div>`;
    },
    wrap(html) {
      const t = document.createElement('template'); t.innerHTML = html;
      const fc = t.content.querySelector('.fchips'), grid = t.content.querySelector('.rgrid');
      if (!fc || !grid) return html;
      const ids = Mf44.list();
      const bar = document.createElement('div'); bar.innerHTML = Mf44.bar(); fc.replaceWith(bar.firstElementChild);
      grid.innerHTML = ids.map(id => UI.recipeCard(id, G.menu.includes(id))).join('') || '<p class="hint">沒有符合條件的菜</p>';
      return t.innerHTML;
    },
    set(k, v) {
      const S = Mf44.st;
      if (k === 'open') Mf44.open = Mf44.open === v ? '' : v;
      else {
        if (k === 'dir') S.dir = -S.dir; else S[k] = v || '';
        if (k === 'sort') S.dir = (v === 'tier' || v === 'diff') ? 1 : -1;   // 品級、難度先看低的；價格、熟練度、份數先看高的
        Mf44.open = '';
      }
      if (typeof UI !== 'undefined' && UI.renderTabBody) UI.renderTabBody();
    },
  };
  window.Mf44 = Mf44;

  // ---------- 3. 做完的支線先收起來 ----------
  const Fold44 = {
    open: new Set(),
    key(card) { const b = card.querySelector('.q-title b'); return b ? b.textContent.trim() : ''; },
    decorate(root) {
      if (!root) return;
      root.querySelectorAll('.quest.side.done').forEach(card => {
        const k = Fold44.key(card), h = card.querySelector('.q-title'); if (!k || !h) return;
        const isOpen = Fold44.open.has(k);
        card.classList.add('fold44'); card.classList.toggle('open44', isOpen);
        let btn = card.querySelector('.q-fold44');
        if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'q-fold44'; card.querySelector('.q-head').appendChild(btn); }
        if (!btn.firstElementChild) btn.innerHTML = '<i></i>';
        btn.setAttribute('aria-label', isOpen ? '收起' : '展開'); btn.title = isOpen ? '收起' : '展開';
      });
      Fold44.sort(root);
    },
    // v183：還在走的支線排前面，走完的收在後面（原本混在一起，要捲過一長串走完的才看得到還在走的）
    sort(root) {
      const side = [...root.querySelectorAll('.quest.side')], done = side.filter((q) => q.classList.contains('done') || q.classList.contains('fail')), live = side.filter((q) => !done.includes(q));
      if (!done.length || !live.length || root.querySelector('.q-done183')) return;
      let at = side[side.length - 1];
      const lab = document.createElement('p'); lab.className = 'q-done183'; lab.textContent = `走完的支線 ${done.length} 條`;
      at.after(lab); at = lab;
      for (const q of done) { at.after(q); at = q; }
    },
    all() {
      Fold44.decorate(document.getElementById('tab-body'));
      Fold44.decorate(document.querySelector('#panel .night-panel'));
    },
  };
  window.Fold44 = Fold44;

  const install = () => {
    // 動作登記到 Life32
    if (typeof Life32 !== 'undefined' && Life32.ACTS) for (const k in WORK) if (!Life32.ACTS[k]) Life32.ACTS[k] = WORK[k];
    if (typeof Sim !== 'undefined' && Sim.draw && typeof Life32 !== 'undefined') {
      const dr0 = Layers.below('Sim.draw', 'v44b', Sim);
      Layers.add('Sim.draw', 'v44b', function () { try { Work44.mark(this); } catch (e) { Dbg.err(e); } return dr0.apply(this, arguments); }, Sim);
    }
    if (typeof Sim !== 'undefined' && Sim.drawEntity) {
      const de0 = Layers.below('Sim.drawEntity', 'v44b', Sim);
      Layers.add('Sim.drawEntity', 'v44b', function (g, e) { const out = de0.apply(this, arguments); try { Work44.prop(g, e); } catch (err) { Dbg.err(err); } return out; }, Sim);
    }
    try { Top44.install(); } catch (e) { Dbg.err(e); }
    if (typeof UI !== 'undefined' && UI.tabMenu) {
      const tm0 = Layers.below('UI.tabMenu', 'v44b', UI);
      Layers.add('UI.tabMenu', 'v44b', function () { UI.cuFilter = ''; const html = tm0.apply(this, arguments); try { return Mf44.wrap(html); } catch (e) { return html; } }, UI);
      UI.onAct('mf44', function (a, ds, _el, next) { if (a === 'mf44') return Mf44.set(ds.k, ds.v); return next(); }, 'v44b.js');
      // 點到選單外面就收起來
      document.addEventListener('click', (e) => { if (!Mf44.open || (e.target.closest && e.target.closest('.mf44-dd'))) return; Mf44.open = ''; if (document.querySelector('.mf44-menu') && UI.renderTabBody) UI.renderTabBody(); });
    }
    if (typeof UI !== 'undefined' && UI.renderTabBody) {
      const tb0 = Layers.below('UI.renderTabBody', 'v44b', UI);
      Layers.add('UI.renderTabBody', 'v44b', function () { const out = tb0.apply(this, arguments); try { if (UI.tab === 'story') Fold44.decorate(document.getElementById('tab-body')); } catch (e) { Dbg.err(e); } return out; }, UI);
    }
    if (typeof Night42 !== 'undefined') {
      for (const fn of ['decorate', 'refresh']) {
        if (typeof Night42[fn] !== 'function') continue;
        Layers.wrap(Night42, 'Night42', fn, 'v44b/fold', (f0) => function () { const out = f0.apply(this, arguments); try { Fold44.decorate(document.querySelector('#panel .night-panel')); } catch (e) { Dbg.err(e); } return out; });
      }
    }
    document.addEventListener('click', (e) => {
      const btn = e.target.closest && e.target.closest('.q-fold44'); if (!btn) return;
      e.stopPropagation();
      const card = btn.closest('.quest'), k = card && Fold44.key(card); if (!k) return;
      if (Fold44.open.has(k)) Fold44.open.delete(k); else Fold44.open.add(k);
      card.classList.toggle('open44', Fold44.open.has(k)); btn.setAttribute('aria-label', Fold44.open.has(k) ? '收起' : '展開'); btn.title = Fold44.open.has(k) ? '收起' : '展開';
    }, true);
  };
  Boot.onLoad(() => setTimeout(install, 40));
})();
