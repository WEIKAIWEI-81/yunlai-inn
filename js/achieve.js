// ============================================================
//  v21：成就、萬象之卷（新的全收集）、魄的新用途
//  ・收集冊（百味圓滿）維持二周目的範圍：三周目新增的頭目、妖物、鍾晚、她的支線都不算進去
//  ・完成收集冊（任何一輪都算）之後，開啟「萬象之卷」：連三周目的深層、天闕、鍾晚一起收齊 → 新結局「萬象歸一」
//  ・新結局：萬象歸一、群魔盡伏（全部隱藏頭目）、前緣再續（連續兩輪同一位戀人）；鍾晚的好感度結局在 bellkeeper.js
//  ・成就存在 localStorage（跟結局畫廊一樣，重開新遊戲也不會清掉），結局畫廊裡多一個「成就」區
//  ・魄的去處：技能練滿之後，多的魄可以「煉體」、「魂燈祈福」、「換物」（點頂欄的「魄」打開）
//  （載入順序：… → heaven → rivals → tiers → bellkeeper → achieve → ui → main）
// ============================================================

const ACHV_KEY = 'yunlai_inn_achv_v1';
// 隱藏頭目：二周目隱藏祕境（歸墟、鏡淵）＋三周目十座深層＋雲海天闕
const HIDDEN_BOSSES = ['guiao', 'qianhui', ...C3_BOSSES];
const GALLERY_GOAL = 40;

// ---------- 收集冊：維持二周目的範圍 ----------
(function () {
  const ci0 = Collect.items;
  Collect.items = function () {
    const out = ci0.call(this);
    const B = G.bestiary || {};
    const comp = out.find(i => i.key === 'comp');
    if (comp) for (const id of C3_MATES) if (COMPANIONS[id]) { comp.total--; if (G.companions[id]) comp.have--; }
    if (typeof Heaven !== 'undefined' && Heaven.n() >= 3) {   // heaven.js 在三周目把新頭目、新妖物加了進來 → 移到萬象之卷
      const beast = out.find(i => i.key === 'beast'), boss = out.find(i => i.key === 'boss');
      if (beast) { beast.total -= C3_ENEMIES.length; beast.have -= C3_ENEMIES.filter(k => B[k] && B[k].k > 0).length; }
      if (boss) { boss.total -= C3_BOSSES.length; boss.have -= C3_BOSSES.filter(k => G.dungeon.bosses[k]).length; }
    }
    return out;
  };
  const cs0 = Collect.sides;
  Collect.sides = function () { return cs0.call(this).filter(q => !q.c3); };
})();

// ---------- 萬象之卷 ----------
const Collect2 = {
  open() { return Achv.has('collect'); },
  items() {
    if (typeof Heaven !== 'undefined') Heaven.sync();
    const comp = Object.keys(COMPANIONS).filter(id => id !== 'player');
    const mains = QUESTS.filter(q => q.kind === 'main');
    const sides = QUESTS.filter(q => q.kind === 'side' && !q.heart);
    const enemyIds = Object.keys(ENEMIES);
    const bosses = [...new Set([...BOSS_IDS, ...C3_BOSSES])];
    const B = G.bestiary || {};
    return [
      { key: 'comp', name: '夥伴', have: comp.filter(id => G.companions[id]).length, total: comp.length },
      { key: 'main', name: '主線圓滿', have: mains.filter(q => q.result() === 'best').length, total: mains.length },
      { key: 'side', name: '支線', have: sides.filter(q => Collect.sideDone(q)).length, total: sides.length },
      { key: 'recipe', name: '菜譜', have: Object.keys(G.recipes).filter(id => RECIPE[id]).length, total: RECIPES.length },
      { key: 'beast', name: '怪物圖鑑', have: enemyIds.filter(k => B[k] && B[k].k > 0).length, total: enemyIds.length },
      { key: 'boss', name: '祕境頭目', have: bosses.filter(k => G.dungeon.bosses[k]).length, total: bosses.length },
      { key: 'hidden', name: '隱藏頭目', have: HIDDEN_BOSSES.filter(k => G.dungeon.bosses[k]).length, total: HIDDEN_BOSSES.length },
    ];
  },
  done() { return Collect2.open() && Collect2.items().every(i => i.have >= i.total); },
  html() {
    if (!Collect2.open()) return `<div class="collect collect2 locked"><b>📜 萬象之卷・？？？</b><small>完成收集冊（百味圓滿）之後才會打開。哪一輪完成都算。</small></div>`;
    const it = Collect2.items(), all = it.every(i => i.have >= i.total), c3 = typeof Heaven !== 'undefined' && Heaven.n() >= 3;
    return `<details class="collect collect2" ${all ? 'open' : ''}><summary>📜 萬象之卷 ${all ? '・<b>萬象歸一！</b>' : `・${it.filter(i => i.have >= i.total).length}/${it.length} 項完成`}</summary>
      <div class="col-grid">${it.map(i => `<div class="col-item ${i.have >= i.total ? 'ok' : ''}"><b>${i.name}</b><span>${i.have}/${i.total}</span><i style="width:${Math.round(i.have / Math.max(1, i.total) * 100)}%"></i></div>`).join('')}</div>
      <p class="hint">收集冊之後的第二本冊子。</p></details>`;
  },
};
(function () {
  const h0 = Collect.html;
  Collect.html = function () {
    let h = h0.call(this);
    if (typeof Heaven !== 'undefined' && Heaven.n() >= 3) h = h.replace(/<p class="hint">[^<]*<\/p><\/details>$/, '<p class="hint">三周目的新內容收在「萬象之卷」。</p></details>');
    return h + Collect2.html();
  };
})();

// ---------- 新結局 ----------
const NEW_ENDINGS_21 = [
  { at: 'bell', e: { id: 'collect2', cat: 'special', name: '萬象歸一', icon: '📜', desc: '萬象之卷一頁不缺——連天上的事都記下來了。',
    hint: '完成「百味圓滿」之後打開的萬象之卷，全部收齊（三周目起）',
    cond: () => Collect2.done(),
    lines: () => [['narr', '臘月最後一夜，櫃檯上並排放著兩本冊子。一本翻得卷了邊，一本還很新，封面上寫著「萬象」。'],
      ['uncle', '{P}，一本記人間，一本記天上……雲家祖宗十八代，也沒人記過這麼多東西。'],
      ['narr', '十座祕境的最深處、雲海上的鐘樓、從天上走下來的守鐘人……每一頁都寫得滿滿的，最後一頁，畫著一間亮著燈的客棧。'],
      ['uncle', '冊子記完了。可是客棧的帳，明天還要接著記。'], ['player', '那就再開一本吧。'],
      ['narr', '那一夜，雲來客棧的燈一直亮到天明。據說從雲海上往下看，那是人間最亮的一盞。']] } },
  { at: 'bell', e: { id: 'hidden', cat: 'special', name: '群魔盡伏', icon: '👹', desc: '藏在最深處的頭目，一隻不剩。',
    hint: `打倒全部 ${HIDDEN_BOSSES.length} 隻隱藏頭目（歸墟、鏡淵、十座祕境的深層、雲海天闕）`,
    cond: () => HIDDEN_BOSSES.every(k => G.dungeon.bosses[k]),
    lines: () => [['narr', '年底，客棧後院堆滿了這一年從祕境深處帶回來的東西：巨鰲的殼、碎掉的鏡子、地龍的鱗、鸞鳥的羽毛，還有一段撞鐘的木杵。'],
      ['uncle', '這些……全是你打下來的？'], ['player', '大家一起打的。'],
      ['uncle', '叔父年輕時聽說過其中一兩樣，一輩子都沒敢去找。你倒好，一網打盡了。'],
      ['narr', '從那年起，說書先生多了一段新故事——「雲來掌櫃夜闖十方，一夜伏盡天下群魔」。每次講到這裡，茶館裡都是一片叫好聲。']] } },
  { at: 'grand', e: { id: 'rekindle', cat: 'special', name: '前緣再續', icon: '💞', desc: '上一輪的那個人，這一輪也牽起了你的手。',
    hint: '連續兩輪，都和同一位夥伴成為戀人',
    cond: () => { const C = Cycle.carry(); return !!(G.partner && C && C.prevPartner === G.partner); },
    lines: (r) => {
      const pid = (r && r.pid) || (typeof G !== 'undefined' && G && G.partner) || 'lian';
      return [['narr', '除夕夜，大家都去前廳守歲了。後院只剩下你們兩個人，和一盞快燒完的燈。'],
        [pid, '……好奇怪。我總覺得，好像在哪裡也跟你這樣過了一個除夕。'], ['player', '也許是上一輪吧。'],
        [pid, '上一輪？……那上一輪的我，也是這樣喜歡你嗎？'], ['player', '嗯。一模一樣。'],
        [pid, '那下一輪，也要先找到我喔。不管重來幾次。'],
        ['narr', '燈芯「噗」的一聲滅了。可是天邊已經亮了起來——那是新的一年，也是你們又一次一起迎來的早晨。']];
    } } },
];
for (const { at, e } of NEW_ENDINGS_21) {
  const i = ENDINGS.findIndex(x => x.id === at);
  ENDINGS.splice(i < 0 ? ENDINGS.length : i, 0, e);
  ENDING[e.id] = e;
}
SPECIAL_ORDER.length = 0;
SPECIAL_ORDER.push(...ENDINGS.filter(e => e.cat === 'special').map(e => e.id));

// 通關紀錄記下這一輪的戀人 → 下一輪判斷「前緣再續」
(function () {
  const rec0 = Cycle.recordClear;
  Cycle.recordClear = function () {
    const r = rec0.apply(this, arguments);
    if (r && r.carry) { r.carry.partner = G.partner || null; try { localStorage.setItem(CLEAR_KEY, JSON.stringify(r)); } catch (e) { } }
    return r;
  };
  const ap0 = Cycle.apply;
  Cycle.apply = function (g, rec) {
    const out = ap0.apply(this, arguments);
    if (g && g.ngCarry) g.ngCarry.prevPartner = (rec && rec.carry && rec.carry.partner) || null;
    return out;
  };
  const ev0 = Endings.evaluate;
  Endings.evaluate = function () {
    const out = ev0.apply(this, arguments);
    if (out && out.got && out.got.includes('rekindle')) { const st = Endings.load(); if (st.got.rekindle) { st.got.rekindle.pid = G.partner; Endings.save(st); } }
    Achv.check(true);
    return out;
  };
})();

// ---------- 成就 ----------
const ACHVS = [
  { id: 'collect', icon: '📚', name: '百味圓滿', desc: '收集冊全部完成（二周目起辦得到）。完成後打開「萬象之卷」',
    test: () => Collect.done() || !!Endings.got('collect') },
  { id: 'collect2', icon: '📜', name: '萬象歸一', desc: '萬象之卷全部完成（三周目起）', secret: () => !Achv.has('collect'),
    test: () => Collect2.done() || !!Endings.got('collect2') },
  { id: 'hidden', icon: '👹', name: '群魔盡伏', desc: `打倒全部 ${HIDDEN_BOSSES.length} 隻隱藏頭目（歸墟、鏡淵、十座深層、雲海天闕）`,
    test: () => HIDDEN_BOSSES.every(k => G.dungeon.bosses[k]) },
  { id: 'bell', icon: '🔔', name: '鐘停之後', desc: '三周目：打倒雲海天闕的無始鐘靈',
    test: () => !!G.dungeon.bosses.bellsoul },
  { id: 'zhongwan', icon: '🎐', name: '守鐘人下凡', desc: '三周目：請到傳說夥伴鍾晚',
    test: () => !!G.companions.zhongwan },
  { id: 'heart_zw', icon: '♥', name: '晚鐘', desc: '迎來鍾晚的好感度結局',
    test: () => !!Endings.got('h_zhongwan') },
  { id: 'rekindle', icon: '💞', name: '前緣再續', desc: '連續兩輪，都和同一位夥伴成為戀人，迎來年底',
    test: () => !!Endings.got('rekindle') },
  { id: 'master', icon: '✨', name: '技藝通神', desc: '一位夥伴的技能全部用魄練到 Lv5',
    test: () => PoShop.maxedIds().length > 0 },
  { id: 'guqu', icon: '🎵', name: '知音難覓', desc: '三周目：請到傳說表演夥伴顧曲',
    test: () => !!G.companions.guqu },
  { id: 'heart_gq', icon: '♥', name: '知音', desc: '迎來顧曲的好感度結局',
    test: () => !!Endings.got('h_guqu') },
  { id: 'calm', icon: '🎭', name: '繞樑三日', desc: '累計 500 組客人在表演台前看過表演',
    test: () => ((G.stats && G.stats.showSeen) || 0) >= 500 },
  { id: 'body', icon: '💪', name: '魄煉金身', desc: '用多出來的魄「煉體」10 次',
    test: () => ((G.poStat && G.poStat.body) || 0) >= 10 },
  { id: 'gallery', icon: '🎞', name: '結局收藏家', desc: `結局畫廊解鎖 ${GALLERY_GOAL} 個結局`,
    test: () => Endings.count() >= GALLERY_GOAL },
];
const ACHV = Object.fromEntries(ACHVS.map(a => [a.id, a]));
const Achv = {
  _t: 0,
  load() { try { const s = JSON.parse(localStorage.getItem(ACHV_KEY) || 'null'); if (s && s.got) return s; } catch (e) { } return { v: 1, got: {} }; },
  save(st) { try { localStorage.setItem(ACHV_KEY, JSON.stringify(st)); return true; } catch (e) { return false; } },
  has(id) { return !!Achv.load().got[id] || (id === 'collect' && !!Endings.got('collect')); },
  count() { const g = Achv.load().got; return ACHVS.filter(a => g[a.id]).length; },
  give(id) {
    const st = Achv.load();
    if (st.got[id] || !ACHV[id]) return false;
    st.got[id] = { t: Date.now(), cy: typeof Cycle !== 'undefined' ? Cycle.n() : 1, name: (typeof G !== 'undefined' && G && G.playerName) || '' };
    Achv.save(st);
    if (typeof UI !== 'undefined' && UI.toast) {
      UI.toast(`🏅 達成成就「${ACHV[id].name}」！`, 'good');
      if (id === 'collect') UI.toast('📜 「萬象之卷」打開了（劇情分頁的收集冊下面）', 'good');
    }
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('🏅', `達成成就「${ACHV[id].name}」`);
    return true;
  },
  // force：不管節流，立刻檢查（年底結算時）
  check(force) {
    if (typeof G === 'undefined' || !G || !G.dungeon) return [];
    const now = Date.now();
    if (!force && now - Achv._t < 1500) return [];
    Achv._t = now;
    const got = Achv.load().got, fresh = [];
    for (const a of ACHVS) { if (got[a.id]) continue; let ok = false; try { ok = !!a.test(); } catch (e) { ok = false; } if (ok && Achv.give(a.id)) fresh.push(a.id); }
    return fresh;
  },
  html() {
    const g = Achv.load().got;
    const card = (a) => {
      const r = g[a.id], sec = !r && a.secret && a.secret();
      return `<div class="ac-card ${r ? 'on' : 'off'}"><span class="ac-icon">${r ? a.icon : sec ? '？' : a.icon}</span><div><b>${r || !sec ? a.name : '？？？'}</b><small>${sec ? '完成某件事之後才會出現' : a.desc}</small>${r ? `<i>第 ${r.cy} 周目達成</i>` : ''}</div></div>`;
    };
    return `<div class="eg-sec achv"><h3>🏅 成就 <small>${Achv.count()}/${ACHVS.length}・二周目以後的新目標</small></h3><div class="ac-grid">${ACHVS.map(card).join('')}</div></div>`;
  },
};
(function () {
  const h0 = Endings.html;
  Endings.html = function () { return h0.call(this).replace(/(<\/p>)/, `$1${Achv.html()}`); };
})();

// ---------- 魄的去處：技能練滿之後 ----------
const PO_SHOP = {
  body: { cost: 20, gain: 2, cap: 100 },          // 煉體：技能全部 Lv5 的夥伴，某項戰鬥能力 +2（上限 100）
  lamp: { cost: 20, aff: 4 },                     // 魂燈祈福：每天一次，一位夥伴好感 +4
  goods: [
    { id: 'warp', cost: 15, name: () => (typeof WARP !== 'undefined' ? WARP.name : '縮地符'), icon: '🧭', ok: () => typeof Warp !== 'undefined', give: () => Warp.give(1) },
    { id: 'elixir', cost: 30, name: () => POTIONS.elixir.name, icon: '💊', give: () => { G.potions = G.potions || {}; G.potions.elixir = (G.potions.elixir || 0) + 1; } },
    { id: 'seed', cost: 40, name: () => (typeof FARM !== 'undefined' ? FARM.seedName.huiguang : '迴光果種子'), icon: '🌱', ok: () => typeof Cycle !== 'undefined' && Cycle.ng() && typeof FARM !== 'undefined', give: () => State.giveSeed('huiguang', 1) },
    { id: 'pill', cost: 120, per: 1, name: () => RELICS.pill.name, icon: RELICS.pill.icon, give: () => Regret.give('pill', 1) },
  ],
};
const ATTR_NAME_21 = typeof CB !== 'undefined' ? CB : { wu: '武力', ling: '靈力', def: '防禦', agi: '矯健' };   // 煉體練的是戰鬥能力
const PoShop = {
  st() { G.poStat = G.poStat || { body: 0, lampDay: -1, bought: {} }; G.poStat.bought = G.poStat.bought || {}; return G.poStat; },
  // 技能全部學會、全部練到頂的夥伴
  maxedIds() {
    if (typeof G === 'undefined' || !G || typeof Skills === 'undefined' || typeof Soul === 'undefined') return [];
    return State.joined().filter(id => id !== 'player' && CHAR_SKILLS[id]).filter(id => {
      const L = Skills.list(id); return L.length > 0 && L.every(s => Skills.ok(id, s) && Soul.lv(id, s.name) >= SOUL.max);
    });
  },
  buy(id) {
    const g = PO_SHOP.goods.find(x => x.id === id); if (!g || (g.ok && !g.ok())) return '現在換不到';
    const st = PoShop.st();
    if (g.per && (st.bought[id] || 0) >= g.per) return '這一輪已經換過了';
    if (Soul.n() < g.cost) return `魄不夠（要 ${g.cost}）`;
    G.po -= g.cost; st.bought[id] = (st.bought[id] || 0) + 1; g.give();
    return `用 ${g.cost} 個魄換到了「${g.name()}」×1`;
  },
  lamp(cid) {
    const st = PoShop.st(), c = G.companions[cid];
    if (!c || cid === 'player') return '請選一位夥伴';
    if (st.lampDay === G.day) return '今天已經點過魂燈了';
    if (Soul.n() < PO_SHOP.lamp.cost) return `魄不夠（要 ${PO_SHOP.lamp.cost}）`;
    G.po -= PO_SHOP.lamp.cost; st.lampDay = G.day;
    c.aff = Math.min(100, c.aff + PO_SHOP.lamp.aff);
    return `替${State.name(cid)}點了一盞魂燈，好感 +${PO_SHOP.lamp.aff}`;
  },
  body(cid, k) {
    const st = PoShop.st(), c = G.companions[cid];
    if (!c || !PoShop.maxedIds().includes(cid)) return '技能全部練到 Lv5 的夥伴才能煉體';
    if (!ATTR_NAME_21[k]) return '';
    const b = State.cb(cid);
    if (b[k] >= PO_SHOP.body.cap) return `${ATTR_NAME_21[k]}已經到頂了`;
    if (Soul.n() < PO_SHOP.body.cost) return `魄不夠（要 ${PO_SHOP.body.cost}）`;
    G.po -= PO_SHOP.body.cost; st.body = (st.body || 0) + 1;
    Martial.add(cid, k, PO_SHOP.body.gain);
    return `${State.name(cid)}把魄煉進了身體：${ATTR_NAME_21[k]} +${PO_SHOP.body.gain}`;
  },
  html() {
    const st = PoShop.st(), n = Soul.n();
    const goods = PO_SHOP.goods.filter(g => !g.ok || g.ok()).map(g => {
      const used = g.per && (st.bought[g.id] || 0) >= g.per;
      return `<button class="btn small po-good" data-act="poBuy" data-id="${g.id}" ${n < g.cost || used ? 'disabled' : ''}>${g.icon} ${g.name()}<small>${used ? '這一輪換過了' : `${g.cost} 魄${g.per ? '・每輪一次' : ''}`}</small></button>`;
    }).join('');
    const mates = State.joined().filter(id => id !== 'player');
    const lampDone = st.lampDay === G.day;
    const lamp = mates.map(id => `<button class="po-mate" data-act="poLamp" data-id="${id}" ${lampDone || n < PO_SHOP.lamp.cost ? 'disabled' : ''} title="${State.name(id)}：好感 ${Math.round(G.companions[id].aff)}"><img class="pt small" src="${portraitURL(LOOKS[id], 3)}" alt=""><small>${U.esc(State.name(id))}</small></button>`).join('');
    const maxed = PoShop.maxedIds();
    const body = maxed.length ? maxed.map(id => {
      const b = State.cb(id);
      return `<div class="po-body"><img class="pt small" src="${portraitURL(LOOKS[id], 3)}" alt=""><b>${U.esc(State.name(id))}</b>${Object.keys(ATTR_NAME_21).map(k => `<button class="job" data-act="poBody" data-id="${id}" data-k="${k}" ${n < PO_SHOP.body.cost || b[k] >= PO_SHOP.body.cap ? 'disabled' : ''}>${ATTR_NAME_21[k]} ${Math.round(b[k])}${b[k] >= PO_SHOP.body.cap ? '（頂）' : ' +' + PO_SHOP.body.gain}</button>`).join('')}</div>`;
    }).join('') : '<p class="hint">還沒有夥伴把技能全部練到 Lv5。三個技能都學會、都練滿之後，多出來的魄就能煉進身體裡。</p>';
    return `<h2><span class="po-ic">魄</span> 魄的去處 <small>持有 ${n.toLocaleString()} 個</small></h2>
      <p class="hint">魄用來練技能；練滿之後還能這樣用：</p>
      <div class="po-sec"><h3>💪 煉體 <small>技能全部 Lv5 的夥伴・${PO_SHOP.body.cost} 魄：一項戰鬥能力 +${PO_SHOP.body.gain}（上限 ${PO_SHOP.body.cap}）・已煉 ${st.body || 0} 次</small></h3>${body}</div>
      <div class="po-sec"><h3>🏮 魂燈祈福 <small>每天一次・${PO_SHOP.lamp.cost} 魄：一位夥伴好感 +${PO_SHOP.lamp.aff}${lampDone ? '・<b>今天點過了</b>' : ''}</small></h3><div class="po-mates">${lamp || '<p class="hint">還沒有夥伴。</p>'}</div></div>
      <div class="po-sec"><h3>🎁 換物</h3><div class="po-goods">${goods}</div></div>`;
  },
  open() { UI.modal(PoShop.html(), [{ text: '關閉' }], { wide: true, cls: 'po-shop' }); },
};

// ---------- 介面掛鉤 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
  if (typeof UI === 'undefined') return;
  const act0 = UI.act;
  UI.act = function (a, ds, el) {
    if (a === 'poShop') { if (!G) return; PoShop.open(); return; }
    if (a === 'poBuy' || a === 'poLamp' || a === 'poBody') {
      const msg = a === 'poBuy' ? PoShop.buy(ds.id) : a === 'poLamp' ? PoShop.lamp(ds.id) : PoShop.body(ds.id, ds.k);
      if (msg) UI.toast(msg, /不夠|已經|才能|請選|換不到/.test(msg) ? '' : 'good');
      Achv.check(true);
      PoShop.open(); if (UI.renderTop) UI.renderTop();
      return;
    }
    return act0.apply(this, arguments);
  };
  if (UI.renderTop) { const rt0 = UI.renderTop; UI.renderTop = function () { const out = rt0.apply(this, arguments); try { Achv.check(); } catch (e) { } return out; }; }
});
