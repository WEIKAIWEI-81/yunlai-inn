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
        const d = Math.min(Math.floor((own ? r.hp[id] : r.pool) - 1), Math.max(1, Math.round(r.pool0 * BREW_STATUS.poison.per)));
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
  const ad0 = State.advanceDay;
  State.advanceDay = function () {
    const extra = farmers().reduce((s, id) => s + Skills.bizVal(id, 'herbGrow'), 0);
    const out = ad0.apply(this, arguments);
    if (extra > 0) for (const p of G.farm) {
      const c = p.crop && CROPS[p.crop];
      if (!c || !c.herb || p.progress >= c.days) continue;
      p.progress = Math.min(c.days, p.progress + extra);
      if (p.progress >= c.days && !p.notified) { p.notified = true; if (Array.isArray(out)) out.push(`田園：${c.name}成熟了，可以收成！`); }
    }
    return out;
  };
  const hv0 = State.harvest;
  State.harvest = function (i) {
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
  };
  const pl0 = State.plant;
  State.plant = function (i, cropId) {
    const c = CROPS[cropId];
    if (c && c.needHerbalist && !G.companions.baizhi) return false;
    return pl0.apply(this, arguments);
  };
})();

// —— 傳聞：打烊前另外聽到藥方（main.js 的每日結算呼叫；不佔掉菜的傳聞） ——
Brew.dayRumor = function () { return Brew.on() && Math.random() < 0.2 ? Brew.makeRumor() : null; };

// —— 夜探：藥效、狀態、藥材掉落 ——
(function () {
  if (typeof Explore === 'undefined') return;
  const E = Explore;
  const f0 = E.fx;
  E.fx = function (key, r = E.run) { const v = f0.call(this, key, r); return key === 'crit' && r && r.brew && r.brew.crit ? (v || 0) + r.brew.crit : v; };
  const mul = (id) => { const r = E.run, b = r && r.battle; let m = r && r.brew && r.brew.dmg ? r.brew.dmg : 1; const s = Brew.stOf(b, id); if (s && s.weak > 0) m *= BREW_STATUS.weak.mul; return m; };
  const he0 = E.hitEnemy;
  E.hitEnemy = function (raw, crit, id, o) { return he0.call(this, raw * mul(id), crit, id, o); };
  const ha0 = E.hitAdd;
  E.hitAdd = function (a, raw, crit, id, o) { return ha0.call(this, a, raw * mul(id), crit, id, o); };
  const mi0 = E.mitigate;
  E.mitigate = function () { const out = mi0.apply(this, arguments), r = E.run; return r && r.brew && r.brew.taken ? out * r.brew.taken : out; };
  const eh0 = E.enemyHit;
  E.enemyHit = function () { const r = E.run, b = r && r.battle, p0 = r ? r.pool : 0; const out = eh0.apply(this, arguments); if (b && out !== false) Brew.inflict(b.id, b.elite, r, b, p0); return out; };
  const aa0 = E.addAttack;
  E.addAttack = function (a) { const r = E.run, b = r && r.battle, p0 = r ? r.pool : 0; const out = aa0.apply(this, arguments); if (b && a) Brew.inflict(a.id, false, r, b, p0); return out; };
  const re0 = E.roundEnd;
  E.roundEnd = function () { const r = E.run, b = r && r.battle; if (b && !r.over && b.mst) Brew.tick(r, b); return re0.apply(this, arguments); };
  const md0 = E.memberDo;
  E.memberDo = function (id, plan) {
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
  };
  const w0 = E.win;
  E.win = function () {
    const r = E.run, b = r && r.battle;
    const boss = b && b.boss && !r.arena && !(b.d && b.d.arena), first = boss && !((G.dungeon && G.dungeon.bosses) || {})[b.id];
    const out = w0.apply(this, arguments);
    if (boss && (first || Math.random() < 0.35)) Brew.gain('longxue', 1, r);
    return out;
  };
  const ac0 = E.act;
  E.act = function (op, ds) { if (op === 'brew') return Brew.use(ds.id); return ac0.apply(this, arguments); };
  const q0 = E.qiPotHTML;
  E.qiPotHTML = function (r) { return q0.apply(this, arguments) + (r && !r.battle && !r.encounter ? Brew.chips(r) : ''); };
  const t0 = E.tacticHTML;
  E.tacticHTML = function () { const out = t0.apply(this, arguments), r = E.run; return r && !r.over && (r.battle || r.encounter) ? out + Brew.chips(r) : out; };
  const p0 = E.partyHTML;
  E.partyHTML = function (r) { return p0.apply(this, arguments) + Brew.stLine(r); };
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
  const rs0 = State.research;
  const FAIL = ['熬出一鍋苦水，什麼用也沒有。', '藥渣黏在爐底，這一爐白費了。'];
  State.research = function (ids) {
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
  };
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
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  UI.makeSub = 'cook';
  const tr0 = UI.tabResearch;
  UI.tabResearch = function () {
    let h = tr0.apply(this, arguments);
    h = h.replace('選 1~4 種食材試做，組合對了就能學會新菜。', '選 1~4 種食材或藥材試做，組合對了就能學會新菜或藥方。');
    const i = h.indexOf('<div class="ingpick">');
    if (i >= 0) h = h.slice(0, i) + Brew.rumorHTML() + h.slice(i);
    const j = h.indexOf('<h3 title="點一道菜看取得方式">');
    if (j >= 0) h = h.slice(0, j) + Brew.switchHTML() + (UI.makeSub === 'brew' ? Brew.listHTML() : h.slice(j));
    return h;
  };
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
