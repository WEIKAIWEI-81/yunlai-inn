// 用途：成就、萬象之卷與魄的新用途；v101 起達成過的成就不再重跳通知（Achv.mem 記在記憶體、Achv.merge 合併兩份紀錄）
// ============================================================
//  v21：成就、萬象之卷（新的全收集）、魄的新用途
//  ・收集冊（百味圓滿）維持二周目的範圍：三周目新增的頭目、妖物、鍾晚、她的支線都不算進去
//  ・完成收集冊（任何一輪都算）之後，開啟「萬象之卷」：連三周目的深層、天闕、鍾晚一起收齊 → 新結局「萬象歸一」
//  ・新結局：萬象歸一、群魔盡伏（全部隱藏頭目）、前緣再續（連續兩輪同一位戀人）；鍾晚的好感度結局在 bellkeeper.js
//  ・成就存在 localStorage（跟結局畫廊一樣，重開新遊戲也不會清掉），結局畫廊裡多一個「成就」區
//  ・魄商店（點頂欄的「魄」打開）：換物隨時可用；突破上限只限技能全部練滿的夥伴（魄不加好感）
//  ・v101：達成過的成就不會再跳通知（存檔寫不進去時記在記憶體、下次再寫；換雲端存檔時兩邊的成就合在一起，Achv.merge）
//  （載入順序：… → heaven → rivals → tiers → bellkeeper → achieve → ui → main）
// ============================================================

const ACHV_KEY = 'yunlai_inn_achv_v1';
// 隱藏頭目：二周目隱藏祕境（歸墟、鏡淵）＋三周目十座深層＋雲海天闕
const HIDDEN_BOSSES = ['guiao', 'qianhui', ...C3_BOSSES];
const GALLERY_GOAL = 40;

// ---------- 收集冊：維持二周目的範圍 ----------
(function () {
  const ci0 = Layers.below('Collect.items', 'achieve', Collect);
  Layers.add('Collect.items', 'achieve', function () {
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
  }, Collect);
  const cs0 = Layers.below('Collect.sides', 'achieve', Collect);
  Layers.add('Collect.sides', 'achieve', function () { return cs0.call(this).filter(q => !q.c3); }, Collect);
})();

// ---------- 萬象之卷 ----------
// v128（2026-12-17 使用者決定）：收集冊換成萬象之卷，內容就是「圖鑑」視窗的五種圖鑑（夥伴、怪物、道具、裝備、菜餚）。
// 不用先完成收集冊，一開始就打開；圖鑑累計所有周目，真結局之後的新世界從零開始。名單和紀錄在 ui-06.js 的 Dex128
// 收集冊不再顯示（劇情分頁、年底畫面都改放萬象之卷），原本接在 Collect.html 後面的那一層也拿掉了
const Collect2 = {
  open() { return true; },
  items() {
    if (typeof Heaven !== 'undefined') Heaven.sync();
    return typeof Dex128 !== 'undefined' ? Dex128.items() : [];
  },
  done() { const it = Collect2.items(); return it.length > 0 && it.every(i => i.have >= i.total); },
  html() {
    const it = Collect2.items(), all = it.length > 0 && it.every(i => i.have >= i.total);
    return `<details class="collect collect2" ${all ? 'open' : ''}><summary>📜 萬象之卷 ${all ? '・<b>萬象歸一！</b>' : `・${it.filter(i => i.have >= i.total).length}/${it.length} 種圖鑑收齊`}</summary>
      <div class="col-grid">${it.map(i => `<button class="col-item ${i.have >= i.total ? 'ok' : ''}" data-act="dx128tab" data-k="${i.key}"><b>${i.name}</b><span>${i.have}/${i.total}</span><i style="width:${Math.round(i.have / Math.max(1, i.total) * 100)}%"></i></button>`).join('')}</div>
      <p class="hint">點一項打開那一種圖鑑。</p></details>`;
  },
};

// ---------- 新結局 ----------
const NEW_ENDINGS_21 = [
  { at: 'bell', e: { id: 'collect2', cat: 'special', name: '萬象歸一', icon: '📜', desc: '萬象之卷一頁不缺，連天上的事都記下來了。',
    hint: '萬象之卷的五種圖鑑全部收齊',
    cond: () => Collect2.done() && !Endings.got('collect2'),   // v128：圖鑑累計所有周目，收齊那一年播一次就好，不然之後每年都會蓋掉別的特殊結局
    lines: () => [['narr', '十二月初十的雪夜，櫃檯上並排放著兩本冊子。一本翻得卷了邊，一本還很新，封面上寫著「萬象」。'],
      ['uncle', '{P}，一本記人間，一本記天上……雲家祖宗十八代，也沒人記過這麼多東西。'],
      ['narr', '冊子裡記著十座祕境的最深處、雲海上的空城，還有從天上走下來的更夫。每一頁都寫得滿滿的，最後一頁則畫著一間亮著燈的客棧。'],
      ['uncle', '冊子記完了。可是客棧的帳，明天還要接著記。'], ['player', '那就再開一本吧。'],
      ['narr', '那一夜，叔父把兩本冊子從頭翻到尾，邊翻邊念「這個我聽過」，一直念到天亮。']] } },
  { at: 'bell', e: { id: 'hidden', cat: 'special', name: '群魔盡伏', icon: '👹', desc: '藏在最深處的頭目，一隻不剩。',
    hint: `打倒全部 ${HIDDEN_BOSSES.length} 隻隱藏頭目（歸墟、鏡淵、十座祕境的底層、雲海天闕）`,
    cond: () => HIDDEN_BOSSES.every(k => G.dungeon.bosses[k]),
    lines: () => [['narr', '年底，客棧後院堆滿了這一年從祕境深處帶回來的東西：巨鰲的殼、碎掉的鏡子、地龍的鱗、鸞鳥的羽毛，還有一段撞鐘的木杵。'],
      ['uncle', '這些……全是你打下來的？'], ['player', '大家一起打的。'],
      ['uncle', '叔父年輕時聽說過其中一兩樣，一輩子都沒敢去找。你倒好，一網打盡了。'],
      ['narr', '從那年起，說書先生多了一段新故事：「雲來掌櫃夜闖十方，一夜伏盡天下群魔」。茶館裡回回叫好，沒人計較那其實花了一整年。']] } },
  { at: 'grand', e: { id: 'rekindle', cat: 'special', name: '前緣再續', icon: '💞', desc: '上一輪的那個人，這一輪也牽起了你的手。',
    hint: '連續兩輪，都和同一位夥伴成為戀人',
    cond: () => { const C = Cycle.carry(); return !!(G.partner && C && C.prevPartner === G.partner); },
    lines: (r) => {
      const pid = (r && r.pid) || (typeof G !== 'undefined' && G && G.partner) || 'lian';
      return [['narr', '十二月初十的雪夜，大家都在前廳圍爐歡笑。後院只剩下你們兩個人，和一盞快燒完的燈。'],
        [pid, '……好奇怪。我總覺得，好像在哪裡也跟你這樣過了一個雪夜。'], ['player', '也許是上一輪吧。'],
        [pid, '上一輪？……那上一輪的我，也是這樣喜歡你嗎？'], ['player', '嗯。一模一樣。'],
        [pid, '那下一輪，也要先找到我喔。不管重來幾次。'],
        ['player', '好。到時候就算認不出我也沒關係，我認得出來。'],
        ['narr', '燈芯「噗」的一聲滅了。遠處好像傳來很輕的一聲沙漏翻轉，雪又靜靜落了下來。']];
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
  Cycle.onRecord(function (r) {
    if (r && r.carry) { r.carry.partner = G.partner || null; }
  }, 'achieve.js');
  Cycle.onApply(function (g, rec) {
    if (g && g.ngCarry) g.ngCarry.prevPartner = (rec && rec.carry && rec.carry.partner) || null;
  }, 'achieve.js');
  const ev0 = Layers.below('Endings.evaluate', 'achieve', Endings);
  Layers.add('Endings.evaluate', 'achieve', function () {
    const out = ev0.apply(this, arguments);
    if (out && out.got && out.got.includes('rekindle')) { const st = Endings.load(); if (st.got.rekindle) { st.got.rekindle.pid = G.partner; Endings.save(st); } }
    Achv.check(true);
    return out;
  }, Endings);
})();

// ---------- 成就 ----------
const ACHVS = [
  // v128：收集冊（百味圓滿）換成萬象之卷，這個成就拿掉；以前達成過的還留在紀錄裡
  { id: 'collect2', icon: '📜', name: '萬象歸一', desc: '萬象之卷的五種圖鑑全部收齊',
    test: () => Collect2.done() || !!Endings.got('collect2') },
  { id: 'hidden', icon: '👹', name: '群魔盡伏', desc: `打倒全部 ${HIDDEN_BOSSES.length} 隻隱藏頭目（歸墟、鏡淵、十座底層、雲海天闕）`,
    test: () => HIDDEN_BOSSES.every(k => G.dungeon.bosses[k]) },
  { id: 'bell', icon: '⚡', name: '雷息之後', desc: '三周目：打倒雲海天闕的雷閣舊主',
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
  { id: 'body', icon: '💪', name: '魄煉金身', desc: '用多出來的魄突破上限 10 次',
    test: () => ((G.poStat && G.poStat.body) || 0) >= 10 },
  { id: 'gallery', icon: '🎞', name: '結局收藏家', desc: `結局畫廊解鎖 ${GALLERY_GOAL} 個結局`,
    test: () => Endings.count() >= GALLERY_GOAL },
];
const ACHV = Object.fromEntries(ACHVS.map(a => [a.id, a]));
const Achv = {
  _t: 0,
  // v101：這次開遊戲已經達成的成就也記在記憶體裡。存檔寫不進去（空間滿、無痕模式）時，同一個成就不會每隔幾秒重跳
  mem: {},
  stored() { try { const s = JSON.parse(localStorage.getItem(ACHV_KEY) || 'null'); if (s && s.got) return s; } catch (e) { Dbg.err(e); } return { v: 1, got: {} }; },
  load() { const s = Achv.stored(); for (const k in Achv.mem) if (!s.got[k]) s.got[k] = Achv.mem[k]; return s; },
  save(st) { try { localStorage.setItem(ACHV_KEY, JSON.stringify(st)); return true; } catch (e) { return false; } },
  // v101：兩份成就紀錄合在一起（換雲端存檔時用，達成過的不會因為換了存檔又變回沒達成）；回傳 JSON 字串
  merge(a, b) {
    const p = (s) => { try { const o = typeof s === 'string' ? JSON.parse(s) : s; return o && o.got ? o : null; } catch (e) { return null; } };
    const A = p(a), B = p(b);
    if (!A && !B) return null;
    const got = Object.assign({}, (B || {}).got);
    for (const [k, r] of Object.entries((A || {}).got || {})) if (!got[k] || (r && r.t && got[k].t && r.t < got[k].t)) got[k] = r;
    return JSON.stringify({ v: 1, got });
  },
  has(id) { return !!Achv.load().got[id]; },
  count() { const g = Achv.load().got; return ACHVS.filter(a => g[a.id]).length; },
  give(id) {
    const st = Achv.load();
    if (st.got[id] || !ACHV[id]) return false;
    st.got[id] = Achv.mem[id] = { t: Date.now(), cy: typeof Cycle !== 'undefined' ? Cycle.n() : 1, name: (typeof G !== 'undefined' && G && G.playerName) || '' };
    Achv.save(st);
    if (typeof UI !== 'undefined' && UI.toast) {
      UI.toast(`🏅 達成成就「${ACHV[id].name}」！`, 'good');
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
    // v101：之前沒寫進存檔的成就，再寫一次
    const s0 = Achv.stored();
    if (Object.keys(Achv.mem).some(k => !s0.got[k])) Achv.save(Achv.load());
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
  const h0 = Layers.below('Endings.html', 'achieve', Endings);
  Layers.add('Endings.html', 'achieve', function () { return h0.call(this).replace(/(<\/p>)/, `$1${Achv.html()}`); }, Endings);
})();

// ---------- 魄商店：技能練滿之後 ----------
const PO_SHOP = {
  body: { cost: 20, min: 1, max: 5, cap: 100 },  // 突破上限：技能全部練滿的夥伴，某項戰鬥能力和它的上限一起 +1～5；cap：一項最多用魄加 100（v165，作者 12-20）
  // v156（2026-12-19 使用者要求「雲生用魄提升上限的規定跟其他夥伴要有區別，技能太多難以練到全上限」）：
  //   少掌櫃的技能有四十多招，不要求全部練滿；學會的技能裡有 pN 招練到 Lv5 就能突破（跟夥伴一人三招一樣多）
  pN: 3,
  goods: [
    { id: 'warp', cost: 15, name: () => (typeof WARP !== 'undefined' ? WARP.name : '縮地符'), icon: '🧭', ok: () => typeof Warp !== 'undefined', give: () => Warp.give(1) },
    { id: 'elixir', cost: 30, per: 3, name: () => POTIONS.elixir.name, icon: '💊', give: () => { G.potions = G.potions || {}; G.potions.elixir = (G.potions.elixir || 0) + 1; } },
    { id: 'seed', cost: 40, name: () => (typeof FARM !== 'undefined' ? FARM.seedName.huiguang : '迴光果種子'), icon: '🌱', ok: () => typeof Cycle !== 'undefined' && Cycle.ng() && typeof FARM !== 'undefined', give: () => State.giveSeed('huiguang', 1) },
    { id: 'pill', cost: 120, per: 1, name: () => RELICS.pill.name, icon: RELICS.pill.icon, give: () => Regret.give('pill', 1) },
  ],
};
const ATTR_NAME_21 = typeof CB !== 'undefined' ? CB : { wu: '武力', ling: '靈力', def: '防禦', agi: '矯健' };   // 突破的是戰鬥能力的上限
const PoShop = {
  st() { G.poStat = G.poStat || { body: 0, lampDay: -1, bought: {} }; G.poStat.bought = G.poStat.bought || {}; return G.poStat; },
  // 技能全部學會、全部練到頂的夥伴
  maxedIds() {
    if (typeof G === 'undefined' || !G || typeof Skills === 'undefined' || typeof Soul === 'undefined') return [];
    return State.joined().filter(id => id !== 'player' && CHAR_SKILLS[id]).filter(id => {
      const L = Skills.list(id); return L.length > 0 && L.every(s => Skills.ok(id, s) && Soul.lv(id, s.name) >= SOUL.max);
    });
  },
  // v156：少掌櫃學會的技能裡，練到 Lv5 的有幾招（同名的只算一次）
  playerTop() {
    if (typeof G === 'undefined' || !G || typeof PLAYER_SKILLS === 'undefined' || typeof Soul === 'undefined') return 0;
    const seen = new Set();
    for (const k in PLAYER_SKILLS) { const s = PLAYER_SKILLS[k]; if (s && Skills.pCan(k) && Soul.lv('player', s.name) >= SOUL.max) seen.add(s.name); }
    return seen.size;
  },
  // 能突破上限的人：技能全部練滿的夥伴（maxedIds，成就「技藝通神」只看這份），加上有 pN 招練到 Lv5 的少掌櫃
  breakIds() {
    const L = PoShop.maxedIds();
    return PoShop.playerTop() >= PO_SHOP.pN ? ['player', ...L] : L;
  },
  buy(id) {
    const g = PO_SHOP.goods.find(x => x.id === id); if (!g || (g.ok && !g.ok())) return '現在換不到';
    const st = PoShop.st();
    if (g.per && (st.bought[id] || 0) >= g.per) return '這一輪已經換過了';
    if (Soul.n() < g.cost) return `魄不夠（要 ${g.cost}）`;
    G.po -= g.cost; st.bought[id] = (st.bought[id] || 0) + 1; g.give();
    return `用 ${g.cost} 個魄換到了「${g.name()}」×1`;
  },
  // v149（2026-12-19 使用者要求「魄的突破上限：突破戰鬥能力的上限，而非單純加數值」）：
  //   原本是直接把能力加 3～8；改成把這一項的個人上限往上推 3～8（記在 c.capUp，Caps.up 讀），能力本身要靠升級、打贏戰鬥再練上去
  // v165（2026-12-20 作者定的新能力規則）：每次 +1～5，數值和上限一起加（State.cb 把 c.capUp 算進去），一項最多 100
  body(cid, k) {
    const st = PoShop.st(), c = G.companions[cid];
    if (!c || !PoShop.breakIds().includes(cid)) return cid === 'player' ? `少掌櫃要有 ${PO_SHOP.pN} 招技能練到 Lv5 才能突破上限` : '技能全部練滿的夥伴才能突破上限';
    if (!ATTR_NAME_21[k]) return '';
    const up0 = Caps.up(cid, k);
    if (up0 >= PO_SHOP.body.cap) return `${ATTR_NAME_21[k]}已經突破到頂了`;
    if (Soul.n() < PO_SHOP.body.cost) return `魄不夠（要 ${PO_SHOP.body.cost}）`;
    G.po -= PO_SHOP.body.cost; st.body = (st.body || 0) + 1;
    const gain = Math.min(PO_SHOP.body.cap - up0, PO_SHOP.body.min + Math.floor(Math.random() * (PO_SHOP.body.max - PO_SHOP.body.min + 1)));
    const v0 = Math.round(State.cb(cid)[k]), cap0 = Martial.cap(cid, k);
    c.capUp = c.capUp || {};
    c.capUp[k] = up0 + gain;
    const v1 = Math.round(State.cb(cid)[k]), cap1 = Martial.cap(cid, k);
    return `${State.name(cid)}把魄煉進了身體：${ATTR_NAME_21[k]} ${v0} → ${v1}（上限 ${cap0} → ${cap1}）`;
  },
  // v175（作者 2026-12-21「讓魄商店看起來更整齊更有趣」）：
  //  ・標題右邊一塊牌子寫手上有幾個魄
  //  ・換物排成一樣大的格子：圖示、名字、說明（SHOP65.text，ui-04）、價錢；魄不夠的寫還差幾個，換完的寫換完了
  //  ・別的段落會找這裡的字串，改的時候要留著：按鈕開頭的 class="btn small po-good"（ui-04 的 v65shop、art-03 的圖示），
  //    還有突破上限那一區開頭的 <div class="po-sec"><h3>💪（battle-06 的 v39orb、inn-05 的 v101cash 插在它前面）
  html() {
    const st = PoShop.st(), n = Soul.n();
    const goods = PO_SHOP.goods.filter(g => !g.ok || g.ok()).map(g => {
      const got = st.bought[g.id] || 0, used = g.per && got >= g.per, lack = g.cost - n;
      const tip = typeof SHOP65 !== 'undefined' ? SHOP65.text(g.id) : '';
      const note = used ? '<small class="po175-x">這一輪換完了</small>' : lack > 0 ? `<small class="po175-x">還差 ${Math.ceil(lack).toLocaleString()} 個</small>` : g.per ? `<small>這一輪還能換 ${g.per - got} 個</small>` : '<small>不限次數</small>';
      return `<button class="btn small po-good" data-act="poBuy" data-id="${g.id}" ${n < g.cost || used ? 'disabled' : ''}>${g.icon} <b class="po175-n">${g.name()}</b>${tip ? `<span class="po175-d">${U.esc(tip)}</span>` : ''}<span class="po175-p"><span class="po-ic">魄</span>${g.cost}</span>${note}</button>`;
    }).join('');
    const maxed = PoShop.breakIds();   // v156：少掌櫃另外算（有 pN 招練到 Lv5）
    const body = maxed.length ? `<div class="po-mates">${maxed.map(id => `<button class="po-mate" data-act="poPick" data-id="${id}"><img class="pt small" src="${portraitURL(LOOKS[id], 3)}" alt=""><small>${U.esc(State.name(id))}</small></button>`).join('')}</div>` : '<p class="hint">還沒有人能突破上限</p>';
    return `<div class="po175-head"><h2><span class="po-ic">魄</span> 魄商店</h2><div class="po175-bal"><small>持有</small><span class="po-ic">魄</span><b>${n.toLocaleString()}</b><small>個</small></div></div>
      <div class="po-sec"><h3>🎁 換物</h3><div class="po-goods po175-goods">${goods}</div></div>
      <div class="po-sec"><h3>💪 突破上限 <small>每次 ${PO_SHOP.body.cost} 魄</small></h3><p class="po175-note">技能全部練滿的夥伴、${PO_SHOP.pN} 招練到 Lv5 的少掌櫃，可以把一項戰鬥能力和上限 +${PO_SHOP.body.min}～${PO_SHOP.body.max}。</p>${body}</div>`;
  },
  // 突破上限：點了頭像之後選要突破哪一項
  pickHtml(id) {
    const n = Soul.n(), b = State.cb(id), cost = PO_SHOP.body.cost;
    const rows = Object.keys(ATTR_NAME_21).map(k => {
      const v = Math.round(b[k]), cap = Martial.cap(id, k), top = Caps.up(id, k) >= PO_SHOP.body.cap;   // v165：這一項用魄加滿 100 才不能再突破
      const cell = typeof Stat33 !== 'undefined' ? Stat33.cell(ATTR_NAME_21[k], v, v / 999, 'cb33', `${ATTR_NAME_21[k]}：上限 ${cap}`) : `<span>${ATTR_NAME_21[k]} ${v}</span>`;
      return `<div class="po-up">${cell}<small>/${cap}</small><button class="job" data-act="poBody" data-id="${id}" data-k="${k}" ${top || n < cost ? 'disabled' : ''}>${top ? '突破到頂' : `+${PO_SHOP.body.min}～${PO_SHOP.body.max}`}</button></div>`;
    }).join('');
    return `<h2><img class="pt small" src="${portraitURL(LOOKS[id], 3)}" alt=""> ${U.esc(State.name(id))}・突破上限 <small><span class="po-ic">魄</span> ${n.toLocaleString()}・每次 ${cost}</small></h2><div class="po-ups">${rows}</div>`;
  },
  pick(id) { UI.modal(PoShop.pickHtml(id), [{ text: '返回', fn: () => PoShop.open() }], { cls: 'po-shop' }); },
  open() { UI.modal(PoShop.html(), [{ text: '關閉' }], { wide: true, cls: 'po-shop' }); },
};

// ---------- 介面掛鉤 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  UI.onAct(['poShop', 'poPick', 'poBuy', 'poBody'], function (a, ds, el, next) {
    if (a === 'poShop') { if (!G) return; PoShop.open(); return; }
    if (a === 'poPick') { PoShop.pick(ds.id); return; }
    if (a === 'poBuy' || a === 'poBody') {
      const msg = a === 'poBuy' ? PoShop.buy(ds.id) : PoShop.body(ds.id, ds.k);
      if (msg) UI.toast(msg, /不夠|已經|才能|請選|換不到/.test(msg) ? '' : 'good');
      Achv.check(true);
      if (a === 'poBody') PoShop.pick(ds.id); else PoShop.open();
      if (UI.renderTop) UI.renderTop();
      return;
    }
    return next();
  }, 'achieve.js');
  if (UI.renderTop) { const rt0 = Layers.below('UI.renderTop', 'achieve', UI); Layers.add('UI.renderTop', 'achieve', function () { const out = rt0.apply(this, arguments); try { Achv.check(); } catch (e) { Dbg.err(e); } return out; }, UI); }
});
