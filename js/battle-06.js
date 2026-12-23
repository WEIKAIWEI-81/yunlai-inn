// 戰鬥第 6 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v39orb、v39dish

;
// ===== [v39orb.js] 聚魄寶珠：喚回打倒過的頭目 =====
// ============================================================
//  v39 聚魄寶珠（魄商店・換物）
//  ・用 100 個魄換一顆；在「魄商店」裡捏碎，打倒過的祕境頭目都會回到原來的地方
//  ・重現的頭目打倒之後照常掉戰利品、魄、經驗；第一次打倒時的劇情獎賞、必掉的裝備、法寶不會再給
//  ・不會重現的：劍無歸心結裡的劍心魔、最終主線的砂之頭目與碎歲（跟劇情綁在一起）
//  （載入順序：… → v39ui → v39orb）
// ============================================================
const ORB39 = {
  cost: 100,
  name: '聚魄寶珠',
  icon: '🔮',
  skip: ['yandemon', 'shazuo', 'shaci', 'shalai', 'sisui'],
};

const Orb39 = {
  _ids: null,
  // 會重現的頭目：有固定頭目事件的那些
  ids() {
    if (Orb39._ids) return Orb39._ids;
    const out = [];
    for (const k in EX_EVENTS) { const e = EX_EVENTS[k]; if (e && e.boss && ENEMIES[e.boss] && !ORB39.skip.includes(e.boss) && !out.includes(e.boss)) out.push(e.boss); }
    return (Orb39._ids = out);
  },
  st() { G.dungeon.revived = G.dungeon.revived || {}; return G.dungeon.revived; },
  on(id) { return !!(typeof G !== 'undefined' && G && G.dungeon && G.dungeon.revived && G.dungeon.revived[id]); },
  n() { return (G && G.orb39) || 0; },
  give(n = 1) { G.orb39 = Orb39.n() + n; },
  beaten() { return Orb39.ids().filter(id => G.dungeon && G.dungeon.bosses[id]); },
  targets() { return Orb39.beaten().filter(id => !Orb39.on(id)); },
  live() { return Orb39.ids().filter(id => Orb39.on(id)); },
  // 頭目在哪個祕境
  where(id) {
    if (typeof DUNGEONS === 'undefined') return '';
    for (const ak in DUNGEONS) for (const f of DUNGEONS[ak].floors || []) for (const ev of Object.values(f.special || {})) if (EX_EVENTS[ev] && EX_EVENTS[ev].boss === id) return DUNGEONS[ak].name || '';
    return '';
  },
  use() {
    if (!Orb39.n()) return { ok: false, msg: `沒有${ORB39.name}` };
    const L = Orb39.targets();
    if (!L.length) return { ok: false, msg: '沒有可以喚回的頭目' };
    G.orb39--;
    const s = Orb39.st(); L.forEach(id => { s[id] = true; });
    return { ok: true, msg: `寶珠碎成一陣青煙，散進了夜色裡。${L.map(id => ENEMIES[id].name).join('、')}又回到了祕境深處。` };
  },
  html() {
    if (!G || (!Orb39.n() && !Orb39.live().length)) return '';
    const T = Orb39.targets(), live = Orb39.live();
    const list = live.length ? `<p class="hint">還在祕境裡的：${live.map(id => { const w = Orb39.where(id); return `${ENEMIES[id].name}${w ? `（${w}）` : ''}`; }).join('、')}</p>` : '';
    return `<div class="po-sec"><h3>${ORB39.icon} ${ORB39.name} <small>持有 ${Orb39.n()} 顆</small></h3><p class="hint">捏碎之後，打倒過的祕境頭目會回到原來的地方。</p>${list}<button class="btn small" data-act="orbUse39" ${Orb39.n() && T.length ? '' : 'disabled'}>使用</button></div>`;
  },
};

(function () {
  if (typeof PO_SHOP !== 'undefined') {
    PO_SHOP.goods.push({ id: 'orb39', cost: ORB39.cost, name: () => ORB39.name, icon: ORB39.icon, ok: () => typeof G !== 'undefined' && G && G.dungeon && Orb39.beaten().length > 0, give: () => Orb39.give(1) });
  }
  if (typeof EX_EVENTS === 'undefined' || typeof Explore === 'undefined') return;
  // 頭目事件：重現的頭目也會出來
  for (const k in EX_EVENTS) {
    const e = EX_EVENTS[k];
    if (!e || !e.boss || ORB39.skip.includes(e.boss)) continue;
    const c0 = e.cond, id = e.boss;
    e.cond = function (x) { return (c0 ? c0.apply(this, arguments) : true) || Orb39.on(id); };
  }
  // 重現的頭目被打倒：不再給第一次的劇情獎賞
  const w0 = Layers.below('Explore.win', 'v39orb', Explore);
  Layers.add('Explore.win', 'v39orb', function () {
    const r = Explore.run, b = r && r.battle;
    if (!b || !b.boss || r.arena || !Orb39.on(b.id) || !G.dungeon.bosses[b.id]) return w0.apply(this, arguments);
    const d = ENEMIES[b.id], rw = d.reward;
    delete G.dungeon.revived[b.id];
    d.reward = null;
    try { return w0.apply(this, arguments); } finally { d.reward = rw; }
  }, Explore);
})();

if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined' || typeof PoShop === 'undefined') return;
  const h0 = Layers.below('PoShop.html', 'v39orb', PoShop);
  Layers.add('PoShop.html', 'v39orb', function () {
    const h = h0.apply(this, arguments), x = Orb39.html(), mk = '<div class="po-sec"><h3>💪';
    if (!x) return h;
    const i = h.indexOf(mk);
    return i >= 0 ? h.slice(0, i) + x + h.slice(i) : h + x;
  }, PoShop);
  UI.onAct('orbUse39', function (a, _ds, _el, next) {
    if (a === 'orbUse39') {
      const r = Orb39.use();
      UI.toast(r.msg, r.ok ? 'good' : '');
      PoShop.open();
      if (UI.renderTop) UI.renderTop();
      return;
    }
    return next();
  }, 'v39orb.js');
});

;
// ===== [v39dish.js] 隨身菜、頭目地盤與用菜召喚 =====
// ============================================================
//  v39 隨身菜、頭目召喚
//  ・晚上出門可以帶一道菜（出發時用庫存的食材現做）；在外面吃掉：回綜合體力，再加一種效果（看菜的種類）
//  ・頭目所在的那一層變成「頭目的地盤」：原本的食材、古玩、妖物、事件搬到上一層；在地盤裡探索什麼也找不到
//    （劍無歸、瑤光的心事，最終主線的砂之頭目，照舊在原地）
//  ・每個頭目都有愛吃的菜；帶著那道菜走進地盤，會問要不要用它把頭目引出來（第一次也一樣）
//  ・頭目愛吃什麼：從傳聞聽來（順便記下做法）；聽過或打倒過之後，圖鑑也會寫
//  ・三周目的深層：深層那一層照舊探索，頭目的地盤是再往下的一層
//  ・幾個夜探事件可以用上隨身的菜
//  （載入順序：… → v39orb → v39dish → v39pose）
// ============================================================

// 頭目愛吃的菜：[菜譜, 傳聞]
const BOSS_DISH39 = {
  lavagolem:   ['mapo', '老礦工說，熔岩深淵裡那個石頭巨人不怕燙，就愛那股辣勁。以前工寮一煮麻辣豆腐，牠就會從岩漿裡探出頭來。'],
  zombieking:  ['jianbing', '守墓的老人說，鎮北將軍是北方人，生前最想念家鄉的煎餅。有一年清明，有人在墳堂擺上一疊，當晚棺蓋就動了。'],
  blackfox:    ['chickensoup', '林邊的獵戶說，狐仙古林那隻黑狐狸鼻子最靈。哪家燉了香菇雞湯，牠半夜就會到祭壇邊轉悠。'],
  colossus:    ['sweetsourpork', '聽說地宮裡那尊銅巨像，當年是替偃師端菜的。偃師最愛吃糖醋里脊。只要聞到那股酸甜味，它就會以為主人回來了。'],
  swordsoul:   ['huangjiu', '樵夫說，劍心崖那位劍客生前每天晚上都溫一壺黃酒，對著雲海一個人喝。酒香飄上崖頂，劍光就會亮起來。'],
  skywolf:     ['lambskewer', '牧羊人說，摘星台上那頭星光巨狼，當年是循著烤羊肉的味道下來的。孜然一撒，牠就會從天上望過來。'],
  halberdsoul: ['cuminbeef', '老兵說，白門樓上舞戟的戰魂，守城那年最後一頓吃的是孜然牛肉，沒能吃完。把這道菜擺在城樓下，他會出來把飯吃完。'],
  xiadragon:   ['honeypeach', '仙島的漁翁說，瑤池裡那條蛟王最愛吃甜的，尤其是淋了野蜂蜜的蟠桃。月夜裡在池邊擺一盤，池水就會翻起來。'],
  guiao:       ['icecodsteam', '跑船的人說，海眼底下那隻巨鰲老了，咬不動硬東西，只吃得下清蒸的冰鱈。在燈塔下擺一盤，牠會慢慢浮上來。'],
  qianhui:     ['jinghuacake', '鏡淵來的客人說，巨鏡裡的那個東西，最懷念用鏡花瓣做的酥餅。那是它還有臉的時候吃過的味道。'],
  emberwyrm:   ['emberlamb', '從地底回來的人說，熔爐裡那條火地龍很挑嘴，只吃用地心火鹽烤的羊排。別的東西還沒送到牠嘴邊，就已經燒成灰了。'],
  ferrylord:   ['warmwine', '黃泉渡口那位撐篙的，載人過河載了幾千年，卻從來沒有人請他喝過一杯。聽說在岸邊擺一壺溫米酒，他就會把船靠過來。'],
  frostfox:    ['spicychicken', '雪庭那棵老樹凍了好幾百年，最想要的是一口熱的。聽說端一盤又香又辣的辣子雞過去，她連樹根都會往這邊伸。'],
  tianshu:     ['eggcustard', '天樞什麼都算得準，就是算不準蒸蛋的火候。誰端來一碗滑嫩的蒸水蛋，它就會現身看個究竟。'],
  skyblade:    ['peachwine', '斷劍天淵的劍光，據說是一位劍仙的執念。他生前在桃樹下埋了一罈桃花釀，到死都沒能喝上。'],
  meteorhound: ['braised', '天河邊那隻大黑犬，原本是一位老天官養的。老天官每天都分牠一塊紅燒肉。只要聞到那個味道，牠就會出來。'],
  wargeneral:  ['naan', '萬骨古陣的鬼將，打最後一仗時斷了糧。把烤饢擺在陣前，他會以為糧草送到了。'],
  luanbird:    ['starrootcake', '九霄瑤闕的鸞鳥只吃天上的東西。用天河的星藕和月宮的桂花蒸成的星藕桂花糕，是牠千年前在天宮宴上吃過的點心。'],
  deepwhale:   ['guibeisoup', '海眼最底下那隻眼睛的主人，吃的是歸墟的玄貝。用玄貝熬一鍋清湯沉下去，牠會循著味道醒來。'],
  wuxiang:     ['noodle', '無鏡之境裡那個沒有臉的人，什麼都忘了，只記得一碗什麼都沒加的陽春麵。'],
  bellsoul:    ['thundercustard', '望更樓的雷閣舊主，最愛吃用雷羽鳳卵蒸的蛋。蛋蒸熟的時候會響一聲雷，所以牠聽了會以為是同伴在叫。'],
};

// 三周目深層頭目的地盤（接在深層那一層後面）
const DEEP_LAIR39 = {
  quarry: { id: 'q7',  name: '熔爐之心', desc: '熔爐正中，一塊黑岩被燒得通紅。四周的岩漿一漲一落，除了火聲，什麼也沒有。' },
  tomb:   { id: 'g8',  name: '渡船泊處', desc: '地下河在這裡停住了。一盞青燈掛在空蕩蕩的船頭，河水靜得聽得見自己的心跳。' },
  fox:    { id: 'f7',  name: '玄霜雪庭', desc: '雪林盡頭的一片空地。雪下得很密，地上卻一個腳印也沒有。' },
  mech:   { id: 'y5',  name: '天樞中樞', desc: '所有的齒輪都朝著這裡轉。正中央空出一座圓台，像在等誰坐上去。' },
  sword:  { id: 'j5',  name: '斷劍之底', desc: '深淵的最底下，斷劍一柄一柄插在地上，劍尖全朝著上方。風一吹，劍身就嗡嗡作響。' },
  star:   { id: 'x5',  name: '斷岸盡頭', desc: '天河在這裡斷了，河水化成星光往下掉。岸邊一塊燒黑的大石上，滿是爪痕。' },
  hulao:  { id: 'h5',  name: '中軍帳',   desc: '古陣正中的帥帳。帳裡擺著一張帥案，案上沒有令箭，也沒有糧。' },
  xia:    { id: 'w5',  name: '瑤闕正殿', desc: '宮闕最深處的正殿，殿頂開了一個圓口，霞光從那裡照進來。殿裡空無一人。' },
  guixu:  { id: 'gx5', name: '眼底深淵', desc: '海眼的最底下，連水都不動了。黑暗裡，有什麼東西在很遠的地方慢慢呼吸。' },
  jing:   { id: 'jy5', name: '無影之地', desc: '一片白得什麼都沒有的地方。站在這裡，連自己長什麼樣子都快想不起來了。' },
};

// 菜的種類 → 吃掉時的效果
const DISH_CLS39 = {
  xian:   { name: '仙膳',   fx: 'exp' },
  herb:   { name: '藥膳',   fx: 'potion' },
  tea:    { name: '茶飲',   fx: 'calm' },
  wine:   { name: '酒釀',   fx: 'brave' },
  spicy:  { name: '辣菜',   fx: 'crit' },
  soup:   { name: '湯羹',   fx: 'ward' },
  rare:   { name: '珍饈',   fx: 'treasure' },
  meat:   { name: '葷菜',   fx: 'atk' },
  sea:    { name: '河海鮮', fx: 'dodge' },
  sweet:  { name: '甜點',   fx: 'aff' },
  staple: { name: '主食',   fx: 'move' },
  veg:    { name: '素菜',   fx: 'luck' },
};
const DISH_FX39 = {
  exp:      ['今晚得到的經驗多一些', '今晚得到的經驗多了不少'],
  potion:   ['今晚藥品的效果好一些', '今晚藥品的效果好上許多'],
  calm:     ['真氣回來一些，今晚不容易被偷襲', '真氣回來大半，今晚很難被偷襲'],
  brave:    ['壯了膽，今晚出手重一些，也不怕偷襲', '膽氣十足，今晚出手更重，也不怕偷襲'],
  crit:     ['今晚比較容易打出會心', '今晚很容易打出會心'],
  ward:     ['今晚受的傷輕一些', '今晚受的傷輕了許多'],
  treasure: ['今晚比較容易找到寶物', '今晚很容易找到寶物'],
  atk:      ['今晚出手重一些', '今晚出手重了許多'],
  dodge:    ['今晚身手輕快，比較閃得開', '今晚身手輕快許多，很閃得開'],
  aff:      ['同行的夥伴心情變好', '同行的夥伴心情大好'],
  move:     ['今晚走路省力一些', '今晚走路省力許多'],
  luck:     ['今晚搜刮的收穫多一些', '今晚搜刮的收穫多了不少'],
};
const DISH_VAL39 = {
  exp: [1.12, 1.25], potion: [1.25, 1.45], calm: [0.3, 0.55], ambushCalm: [0.6, 0.35], brave: [1.05, 1.1], ambushBrave: [0.75, 0.5],
  crit: [0.05, 0.1], ward: [0.92, 0.84], treasure: [1.3, 1.6], atk: [1.08, 1.16], dodge: [0.04, 0.08], aff: [2, 4], move: [0.85, 0.7], luck: [1.25, 1.5],
};
const ING39 = {
  spicy: ['chili', 'pepper', 'cumin', 'firepepper', 'dixinsalt'],
  meat: ['pork', 'chicken', 'duck', 'beef', 'lamb', 'ham'],
  sea: ['fish', 'shrimp', 'crab', 'goldcarp'],
  sweet: ['sugar', 'honey', 'redbean', 'peach', 'dates'],
  staple: ['rice', 'glutinous', 'flour'],
};

const Dish39 = {
  PREV: {},     // 地盤的樓層 id → 東西搬去的那一層
  DEEPL: {},    // 深層頭目的地盤（三周目才接上）
  evOf: {},     // 頭目 → 頭目事件
  pending: null,
  autoSummon: () => true,   // 無頭模擬：要不要召喚（模擬程式可以換掉）
  name(rid) { return RECIPE[rid] ? RECIPE[rid].name : ''; },
  cls(rid) {
    const r = RECIPE[rid]; if (!r) return 'veg';
    const ks = Object.keys(r.ing), I = (k) => INGREDIENTS[k] || {}, has = (L) => ks.some((k) => L.includes(k)), n = r.name;
    if (ks.some((k) => I(k).xian)) return 'xian';
    if (ks.some((k) => I(k).herb)) return 'herb';
    if (ks.includes('tea') || /茶|茗/.test(n)) return 'tea';
    if (/酒|釀|女兒紅/.test(n)) return 'wine';
    if (has(ING39.spicy)) return 'spicy';
    if (/湯|羹|粥|燉|煲|鍋|篤/.test(n)) return 'soup';
    if (ks.some((k) => I(k).rare)) return 'rare';
    if (has(ING39.meat)) return 'meat';
    if (has(ING39.sea)) return 'sea';
    if (has(ING39.sweet) || /糕|酥|甜|蜜|圓|巧果|月餅/.test(n)) return 'sweet';
    if (has(ING39.staple)) return 'staple';
    return 'veg';
  },
  big(rid) { return ((RECIPE[rid] && RECIPE[rid].tier) || 1) >= 3 ? 1 : 0; },
  fxKey(rid) { return DISH_CLS39[Dish39.cls(rid)].fx; },
  fxText(rid) { return DISH_FX39[Dish39.fxKey(rid)][Dish39.big(rid)]; },
  healPct(rid) { return 0.1 + ((RECIPE[rid] && RECIPE[rid].tier) || 1) * 0.04; },
  need(r, k) { const n = r.ing[k]; return typeof n === 'number' && n > 0 ? n : 1; },
  canCook(rid) { const r = RECIPE[rid]; return !!(r && G.recipes[rid] && Object.keys(r.ing).every((k) => (G.stock[k] || 0) >= Dish39.need(r, k))); },
  missing(rid) { const r = RECIPE[rid]; return r ? Object.keys(r.ing).filter((k) => (G.stock[k] || 0) < Dish39.need(r, k)).map((k) => INGREDIENTS[k].name) : []; },
  cook(rid) { const r = RECIPE[rid]; for (const k in r.ing) G.stock[k] = Math.max(0, (G.stock[k] || 0) - Dish39.need(r, k)); },
  // ---------- 頭目 ----------
  favOf(id) { return BOSS_DISH39[id] ? BOSS_DISH39[id][0] : null; },
  heard(id) { return !!(G && G.bossDish39 && G.bossDish39[id]); },
  known(id) { return Dish39.heard(id) || !!(G && G.dungeon && G.dungeon.bosses[id]); },
  avail(id) {
    const k = Dish39.evOf[id], e = k && EX_EVENTS[k]; if (!e) return false;
    try { const x = Explore.ctx(); return Explore.evOK(e, x); } catch (err) { return false; }
  },
  where(id) {
    for (const a in DUNGEONS) { const fl = DUNGEONS[a].floors || []; const fi = fl.findIndex((f) => f.lair39 === id); if (fi >= 0) return { area: a, fi, f: fl[fi] }; }
    return null;
  },
  // 還沒聽過、這輪已經走得到那個祕境的頭目；near：已經走到地盤的上一層
  rumorCands() {
    if (typeof G === 'undefined' || !G || !G.dungeon) return [];
    const out = [];
    for (const id in BOSS_DISH39) {
      if (Dish39.heard(id) || G.dungeon.bosses[id]) continue;
      const w = Dish39.where(id); if (!w) continue;
      const reach = G.dungeon.reach[w.area] || 0; if (reach < 1) continue;
      if (typeof Explore !== 'undefined' && Explore.unlocked && !Explore.unlocked(w.area).ok) continue;
      out.push({ id, near: reach >= w.fi });
    }
    return out;
  },
  hear(id) {
    G.bossDish39 = G.bossDish39 || {}; G.bossDish39[id] = G.day || 1;
    const [rid, text] = BOSS_DISH39[id], r = RECIPE[rid];
    if (!r || G.recipes[rid]) { Dish39.lastKnown = text; return { rid, text, boss39: id }; }
    const full = `${text}（『${r.name}』要用${Object.keys(r.ing).map((k) => INGREDIENTS[k].name).join('、')}）`;
    G.rumors = G.rumors || [];
    let ru = G.rumors.find((x) => x.rid === rid);
    if (ru) { delete ru.known; ru.text = full; } else { ru = { rid, text: full }; G.rumors.push(ru); }
    ru.boss39 = id;
    return ru;
  },
  // ---------- 地盤 ----------
  story(k, e) { const skip = typeof ORB39 !== 'undefined' ? ORB39.skip : []; return !!((e && e.boss && skip.includes(e.boss)) || /^h_/.test(k)); },
  lairBoss() { const r = Explore.run, f = r && Explore.floorDef(r); return f && f.lair39 ? f.lair39 : null; },
  onEnter() {
    const r = Explore.run; if (!r || r.over || r.battle || r.encounter) return;
    const id = Dish39.lairBoss(); if (!id) return;
    const nm = ENEMIES[id].name, want = Dish39.favOf(id);
    // v44：修正二周目提早擊敗玄尾妖狐導致主線 m3「狐仙舊約」無法圓滿的死結——帶九娘（已完成小狐冢）重返祭壇可了結殘怨
    if (id === 'blackfox' && !Dish39.avail(id) && G.dungeon.bosses.blackfox && !Story.f('foxJiu') && Explore.inParty('jiu') && Story.f('foxGraveJiu')) {
      G.dungeon.flags.foxJiu = true;
      const lines = [
        '祭壇上妖氣早已散去，只剩一縷淡淡的黑煙還繞著殘碑不肯散。',
        '胡九娘走上前去，指尖輕點眉心，一滴赤金色的狐血落在碑上。',
        '「……哥哥，別再守著舊仇了。你教我放的第一把火，我到現在還會。」',
        '黑煙微微一顫，化成滿天青火，隨風散了。山風吹過青丘，再也沒有半點怨氣。',
        '（主線「狐仙舊約」心結解開了，圓滿！胡九娘好感 +10、名聲 +80）',
      ];
      G.rep += 80;
      if (G.companions.jiu && typeof Aff !== 'undefined') Aff.add(G.companions.jiu, 10);
      for (const t of lines) Explore.log(t, 'good');
      return 'render';
    }
    if (!Dish39.avail(id)) { Explore.log(`${nm}已經不在這裡了，四下空蕩蕩的。`, 'dim'); return 'render'; }
    Explore.log('這裡妖氣很重，暗處好像躲著一頭大妖。', 'mark');   // 還沒現身前不說是哪個頭目
    if (r.dish39 && r.dish39 === want) {
      if (Explore.headless) { if (Dish39.autoSummon(id)) Dish39.summon(); return; }
      setTimeout(() => Dish39.ask(), 0);
    } else if (Dish39.known(id)) Explore.log(`聽說盤踞在這裡的大妖愛吃『${Dish39.name(want)}』。`, 'dim');
    else Explore.log('那頭大妖始終不肯現身。也許要帶著牠愛吃的東西來，才引得出來。', 'dim');
    return 'render';
  },
  ask() {
    const r = Explore.run; if (!r || r.over || r.battle || r.encounter || !r.dish39) return;
    const id = Dish39.lairBoss(); if (!id || r.dish39 !== Dish39.favOf(id) || !Dish39.avail(id)) return;
    UI.modal(`<h2>大妖的氣息</h2><p>是否要用『${Dish39.name(r.dish39)}』把牠引出來？</p>`,
      [{ text: '召喚', cls: 'primary', fn: () => setTimeout(() => Dish39.summon(), 0) }, { text: '先不要' }], { cls: 'd39-ask' });
  },
  summon() {
    const r = Explore.run; if (!r || r.over || r.battle || r.encounter || !r.dish39) return false;
    const f = Explore.floorDef(r), id = f && f.lair39; if (!id || r.dish39 !== Dish39.favOf(id) || !Dish39.avail(id)) return false;
    const ev = Dish39.evOf[id], def = EX_EVENTS[ev]; if (!def) return false;
    const nm = Dish39.name(r.dish39);
    r.dishUsed39 = r.dish39; r.dish39 = null;
    Explore.log(`你們把『${nm}』擺在地上，香味慢慢散開……`, 'mark');
    Explore.event(def, ev, Explore.ctx());
    return true;
  },
  // ---------- 吃掉 ----------
  eat() {
    const r = Explore.run; if (!r || !r.dish39 || r.battle || r.encounter || r.over) return false;
    const rid = r.dish39, k = Dish39.fxKey(rid), big = Dish39.big(rid), V = DISH_VAL39;
    r.dish39 = null; r.dishEaten39 = { rid, k, big };
    const n = Explore.heal(Math.round(r.pool0 * Dish39.healPct(rid)));
    if (k === 'ward') r.buffs.ward = Math.min(r.buffs.ward || 1, V.ward[big]);
    if (k === 'luck') r.buffs.luck = Math.max(r.buffs.luck || 1, V.luck[big]);
    if (k === 'aff' && typeof Aff !== 'undefined') for (const id of r.mates) Aff.add(G.companions[id], V.aff[big]);
    if (k === 'calm' && Explore.qiAdd && Explore.qiMax) for (const id of r.party) Explore.qiAdd(id, Math.round(Explore.qiMax(id, r) * V.calm[big]), r);
    Explore.log(`大家分著吃了『${Dish39.name(rid)}』，全隊生命 +${n}。${DISH_FX39[k][big]}。`, 'good');
    if (!Explore.headless) Explore.render();
    return true;
  },
  fx() { const r = typeof Explore !== 'undefined' && Explore.run; return r && r.dishEaten39; },
  // ---------- 介面 ----------
  boxHTML(r) {
    if (!r || r.arena) return '';
    const f = Explore.floorDef(r), out = [];
    if (f && f.lair39) {
      const id = f.lair39, nm = ENEMIES[id].name, want = Dish39.favOf(id), av = Dish39.avail(id), has = av && r.dish39 === want;
      const line = !av ? `${nm}已經不在了。` : has ? `${nm}的地盤。` : Dish39.known(id) ? `${nm}的地盤。聽說牠愛吃『${Dish39.name(want)}』。` : `${nm}的地盤。牠不肯現身，也許要帶牠愛吃的東西來。`;
      out.push(`<div class="d39-lair"><span>${line}</span>${has ? `<button class="btn ex-btn primary" data-act="dish39sum"><b>用『${Dish39.name(want)}』召喚${nm}</b></button>` : ''}</div>`);
    }
    if (r.dish39) out.push(`<div class="d39-carry"><span class="d39-k">隨身菜</span><b>『${Dish39.name(r.dish39)}』</b><small>${Dish39.fxText(r.dish39)}</small><button class="btn sm" data-act="dish39eat">吃掉</button></div>`);
    else if (r.dishEaten39) out.push(`<div class="d39-carry done"><span class="d39-k">吃過了</span><b>『${Dish39.name(r.dishEaten39.rid)}』</b><small>${DISH_FX39[r.dishEaten39.k][r.dishEaten39.big]}</small></div>`);
    return out.join('');
  },
  favMap() { const M = {}; for (const id in BOSS_DISH39) if (Dish39.known(id) && Dish39.where(id)) (M[BOSS_DISH39[id][0]] = M[BOSS_DISH39[id][0]] || []).push(id); return M; },
  pickHTML() {
    const S = Explore.sel || {}, fav = Dish39.favMap();
    const ok = Object.keys(G.recipes).filter((k) => RECIPE[k] && Dish39.canCook(k));
    const sortK = (a, b) => (fav[b] ? 1 : 0) - (fav[a] ? 1 : 0) || RECIPE[b].tier - RECIPE[a].tier || RECIPE[b].price - RECIPE[a].price;
    const favTag = (rid) => (fav[rid] || []).map((b) => `<em class="d39-fav">${ENEMIES[b].name}愛吃</em>`).join('');
    const opt = (rid, note) => `<button class="d39-opt ${S.dish39 === rid ? 'on' : ''} ${note ? 'off' : ''}" ${note ? 'disabled' : `data-act="dish39set" data-id="${rid}"`}>
      <span class="d39-n"><b>${RECIPE[rid].name}</b><i class="d39-c">${DISH_CLS39[Dish39.cls(rid)].name}</i>${favTag(rid)}</span>
      <small>${note || Dish39.fxText(rid)}</small></button>`;
    const miss = Object.keys(fav).filter((rid) => !ok.includes(rid)).map((rid) => opt(rid, G.recipes[rid] ? `缺：${Dish39.missing(rid).join('、')}` : '還不會做'));
    return `<h2>帶哪一道菜出門？</h2><p class="hint">出發時用庫存的食材做好帶走。</p>
      <div class="d39-list"><button class="d39-opt ${!S.dish39 ? 'on' : ''}" data-act="dish39set" data-id=""><span class="d39-n"><b>不帶</b></span></button>${miss.join('')}${ok.sort(sortK).map((rid) => opt(rid)).join('')}</div>`;
  },
  rowHTML() {
    const S = Explore.sel || {};
    if (S.dish39 && !Dish39.canCook(S.dish39)) S.dish39 = null;
    const rid = S.dish39;
    return `<div class="p33-row"><span class="p33-k">隨身菜</span><span class="p33-v"><button class="fchip ${rid ? 'on' : ''}" data-act="dish39pick">${rid ? `『${Dish39.name(rid)}』` : '不帶'} ▼</button>${rid ? `<small class="d39-eff">${Dish39.fxText(rid)}</small>` : ''}</span></div>`;
  },
  // ---------- 三周目深層 ----------
  syncDeep() {
    if (typeof DEEP === 'undefined') return;
    for (const a in Dish39.DEEPL) {
      const fl = DUNGEONS[a] && DUNGEONS[a].floors; if (!fl) continue;
      const lf = Dish39.DEEPL[a], i = fl.indexOf(lf), di = fl.indexOf(DEEP[a]);
      if (di >= 0 && i < 0) fl.splice(di + 1, 0, lf);
      else if (di < 0 && i >= 0) fl.splice(i, 1);
    }
    if (typeof Bestiary !== 'undefined') Bestiary._where = null;
  },
};

// ---------- 夜探事件：用上隨身的菜 ----------
const DISH_STORY39 = {
  herbalist: { text: (nm) => nm ? `把『${nm}』分給他` : '把隨身的菜分給他', fn: (x) => {
    const L = ['gancao', 'bohe', 'jinyin', 'danggui', 'huangqi'].filter((k) => INGREDIENTS[k]); const k = U.pick(L);
    x.item(k, 3); x.rep(3);
    return `採藥人狼吞虎嚥地吃完，從竹簍裡抓了一把${INGREDIENTS[k].name}塞給你：「山上採的，不值錢，拿回去燉湯。」（${INGREDIENTS[k].name} ×3、名聲 +3）`;
  } },
  shrine: { text: (nm) => nm ? `把『${nm}』供在廟前` : '把隨身的菜供在廟前', fn: (x) => { x.buff('luck', 1.8); return '你把菜擺好，恭恭敬敬拜了三拜。走出廟門時，風好像都順了一些。（今晚找到東西的機會變多了）'; } },
  s_ghostfest: { text: (nm) => nm ? `把『${nm}』擺上供桌` : '把隨身的菜擺上供桌', fn: (x) => { x.rep(20); x.buff('ward', 0.75); return '遊魂們圍著那道菜轉了好幾圈，香氣散盡時，牠們也散了。有一個回頭說了一聲：「好久沒吃到熱的了。」（名聲 +20、今晚受的傷輕一些）'; } },
  f_hermit: { big: true, reqText: '要帶著一道功夫菜', text: (nm) => nm ? `請老人嚐嚐你帶的『${nm}』` : '請老人嚐嚐你帶的菜', fn: (x) => {
    const r = x.recipe(5, '仙膳');
    if (r) return `老人嚐了一口，瞇起眼睛：「人間煙火，好久沒嚐到了。」他把仙膳「${r}」的做法說給你聽，說完就化作一陣清風。`;
    x.exp(80); return '老人嚐了一口，點點頭：「好手藝。」說完就化作一陣清風。（經驗 +80）';
  } },
  w_fisher: { cls: 'wine', reqText: '要帶著酒', text: (nm) => nm ? `請老漁翁喝『${nm}』` : '請老漁翁喝你帶的酒', fn: (x) => { x.item('dragonshrimp', 2); return '老漁翁喝了一口，咂咂嘴：「人間的酒，還是這個味。」他把魚簍推了過來。（龍鬚仙蝦 ×2）'; } },
  campfire: { text: (nm) => nm ? `生火把『${nm}』熱一熱，大家分著吃` : '生火把隨身的菜熱一熱', fn: (x) => { x.stamina(30); x.aff(2); return '火光暖暖的，熱過的菜香氣四溢。大家圍著火堆吃完，話也多了起來。（體力 +30、同行夥伴好感上升）'; } },
};

(function () {
  if (typeof EX_EVENTS === 'undefined' || typeof DUNGEONS === 'undefined') return;
  const skip = typeof ORB39 !== 'undefined' ? ORB39.skip : [];
  const bossOf = (f) => { for (const k in f.special || {}) { const e = EX_EVENTS[f.special[k]]; if (e && e.boss && !skip.includes(e.boss)) return { boss: e.boss, ev: f.special[k], slot: k }; } return null; };
  for (const k in EX_EVENTS) { const e = EX_EVENTS[k]; if (e && e.boss && BOSS_DISH39[e.boss] && !Dish39.evOf[e.boss]) Dish39.evOf[e.boss] = k; }

  // ---------- 頭目那一層 → 地盤；東西搬到上一層 ----------
  const key = (l) => l.k + ':' + (l.id || '');
  const merge = (p, f) => {
    p.loot = p.loot || [];
    for (const l of f.loot || []) {
      const o = p.loot.find((x) => key(x) === key(l));
      if (o) { o.p = Math.max(o.p || 0, l.p || 0); if (l.n && o.n) o.n = [Math.max(o.n[0], l.n[0]), Math.max(o.n[1], l.n[1])]; }
      else p.loot.push(Object.assign({}, l));
    }
    p.enemies = (p.enemies || []).concat(f.enemies || []);
    for (const k in f.special || {}) {
      const e = EX_EVENTS[f.special[k]]; if (e && e.boss) continue;
      p.special = p.special || {}; let s = +k; while (p.special[s]) s++;
      p.special[s] = f.special[k]; delete f.special[k];
    }
    f.loot = []; f.enemies = [];
  };
  const names = {};
  const doFloors = (floors) => {
    floors.forEach((f) => { names[f.id] = f.name; });
    for (let i = 1; i < floors.length; i++) {
      const f = floors[i], b = bossOf(f); if (!b || f.lair39) continue;
      let j = i - 1; while (j >= 0 && floors[j].lair39) j--; if (j < 0) continue;
      merge(floors[j], f);
      f.lair39 = b.boss; f.lairEv39 = b.ev;
      Dish39.PREV[f.id] = floors[j].id;
    }
  };
  for (const a in DUNGEONS) if (!DUNGEONS[a].town) doFloors(DUNGEONS[a].floors || []);
  if (typeof YUNQUE !== 'undefined' && YUNQUE && YUNQUE.floors) doFloors(YUNQUE.floors);
  // 深層頭目：另開一層當地盤
  if (typeof DEEP !== 'undefined') for (const a in DEEP) {
    const d = DEEP[a], L = DEEP_LAIR39[a], b = d && bossOf(d); if (!L || !b) continue;
    delete d.special[b.slot];
    Dish39.DEEPL[a] = Object.assign({ lv: d.lv, cost: d.cost, nodes: 3, c3: true }, L, { loot: [], enemies: [], special: { 3: b.ev }, lair39: b.boss, lairEv39: b.ev });
    if (typeof FLOOR_ART !== 'undefined' && FLOOR_ART[d.id] && !FLOOR_ART[L.id]) FLOOR_ART[L.id] = FLOOR_ART[d.id];
  }
  // 事件、圖鑑出沒地點跟著搬
  const mapF = (L) => [...new Set(L.map((id) => Dish39.PREV[id] || id))];
  for (const k in EX_EVENTS) { const e = EX_EVENTS[k]; if (e && Array.isArray(e.floors) && !Dish39.story(k, e)) e.floors = mapF(e.floors); }
  if (typeof EVENT_FLOORS !== 'undefined') for (const k in EVENT_FLOORS) if (Array.isArray(EVENT_FLOORS[k])) EVENT_FLOORS[k] = mapF(EVENT_FLOORS[k]);
  if (typeof BESTIARY_WHERE !== 'undefined') for (const k in BESTIARY_WHERE) if (!(ENEMIES[k] && ENEMIES[k].boss) && Array.isArray(BESTIARY_WHERE[k])) BESTIARY_WHERE[k] = mapF(BESTIARY_WHERE[k]);
  // 二、三周目奇材的出處文字
  const areaNames = new Set(Object.values(DUNGEONS).map((a) => a.name));
  const fix = (s) => {
    if (typeof s !== 'string') return s;
    for (const lid in Dish39.PREV) { const ln = names[lid], pn = names[Dish39.PREV[lid]]; if (ln && pn && !areaNames.has(ln)) s = s.split(ln).join(pn); }
    return s.split('；').map((seg) => { const i = seg.indexOf('・'), head = i >= 0 ? seg.slice(0, i + 1) : '', body = i >= 0 ? seg.slice(i + 1) : seg; return head + [...new Set(body.split('、'))].join('、'); }).join('；');
  };
  for (const M of [typeof NG_ING_SRC !== 'undefined' ? NG_ING_SRC : null, typeof C3_ING_SRC !== 'undefined' ? C3_ING_SRC : null]) if (M) for (const k in M) M[k] = fix(M[k]);
  if (typeof Bestiary !== 'undefined') Bestiary._where = null;

  // ---------- 夜探事件：多一個用菜的選項 ----------
  const evDef = (id) => EX_EVENTS[id] || (typeof NIGHT_EVENTS !== 'undefined' ? NIGHT_EVENTS.find((e) => e.id === id) : null);
  for (const id in DISH_STORY39) {
    const def = evDef(id), S = DISH_STORY39[id]; if (!def || !def.make) continue;
    const m0 = def.make;
    def.make = function (x) {
      const ev = m0.apply(this, arguments);
      try {
        const r = Explore.run; if (!r || !ev || !Array.isArray(ev.choices)) return ev;
        const rid = r.dish39, nm = rid ? Dish39.name(rid) : '';
        const ok = () => !!(r.dish39 && (!S.big || Dish39.big(r.dish39)) && (!S.cls || Dish39.cls(r.dish39) === S.cls));
        const c = { text: S.text(ok() ? nm : ''), req: ok, reqText: S.reqText || '要隨身帶著一道菜',
          fn: () => { r.dishUsed39 = r.dish39; r.dish39 = null; return S.fn(x); } };
        ev.choices.splice(Math.max(0, ev.choices.length - 1), 0, c);
      } catch (e) { Dbg.err(e); }
      return ev;
    };
  }

  // ---------- 傳聞：頭目愛吃什麼 ----------
  if (typeof State !== 'undefined' && State.makeRumor) {
    const mr0 = Layers.below('State.makeRumor', 'v39dish', State);
    Layers.add('State.makeRumor', 'v39dish', function () {
      try {
        if (Dish39.noRumor) return mr0.apply(this, arguments);
        const C = Dish39.rumorCands(), near = C.filter((c) => c.near);
        const pick = near.length ? U.pick(near) : C.length && Math.random() < 0.35 ? U.pick(C) : null;
        if (pick) return Dish39.hear(pick.id);
      } catch (e) { Dbg.err(e); }
      return mr0.apply(this, arguments);
    }, State);
  }

  // 已經會做的菜：傳聞只記在怪物圖鑑（不是「製作」頁）
  const relabel = (s) => { const t = Dish39.lastKnown; if (!t || typeof s !== 'string' || !s.includes(t.slice(0, 12))) return s; return s.replace('（已記在「製作」頁）', '（已記在怪物圖鑑）').replace('（傳聞已記在「製作」頁）', '（傳聞已記在怪物圖鑑）'); };
  if (typeof State !== 'undefined' && State.lodgerTalk) {
    const lt0 = Layers.below('State.lodgerTalk', 'v39dish', State);
    Layers.add('State.lodgerTalk', 'v39dish', function () {
      Dish39.lastKnown = null;
      const out = lt0.apply(this, arguments);
      try { if (Dish39.lastKnown && out && Array.isArray(out.lines)) { const L = out.lines; const i = L.findIndex((l) => typeof l[1] === 'string' && l[1].includes(Dish39.lastKnown.slice(0, 12))); if (i >= 0 && L[i + 1] && L[i + 1][0] === 'narr') L[i + 1] = ['narr', '（傳聞已記在怪物圖鑑）']; } } catch (e) { Dbg.err(e); }
      Dish39.lastKnown = null;
      return out;
    }, State);
  }
  Dish39.relabel = relabel;
  if (typeof Oddity !== 'undefined' && Oddity.find) {   // 田裡翻出的舊菜單：不會是頭目的傳聞
    const of0 = Layers.below('Oddity.find', 'v39dish', Oddity);
    Layers.add('Oddity.find', 'v39dish', function () { Dish39.noRumor = true; try { return of0.apply(this, arguments); } finally { Dish39.noRumor = false; } }, Oddity);
  }

  // 冒險隊：以前派去頭目那一層的隊伍，改去上一層
  if (typeof Delve !== 'undefined' && Delve.resolve) {
    const rv0 = Layers.below('Delve.resolve', 'v39dish', Delve);
    Layers.add('Delve.resolve', 'v39dish', function (t) { try { const fl = t && DUNGEONS[t.area] && DUNGEONS[t.area].floors; while (fl && t.fi > 0 && fl[t.fi] && fl[t.fi].lair39) t.fi--; } catch (e) { Dbg.err(e); } return rv0.apply(this, arguments); }, Delve);
  }

  // ---------- 三周目深層：接上頭目的地盤 ----------
  if (typeof Heaven !== 'undefined' && Heaven.sync) {
    const hs0 = Layers.below('Heaven.sync', 'v39dish', Heaven);
    Layers.add('Heaven.sync', 'v39dish', function () { const w = hs0.apply(this, arguments); Dish39.syncDeep(); return w; }, Heaven);
  }

  if (typeof Explore === 'undefined') return;
  const E = Explore;
  // ---------- 出發：用庫存食材做好帶走 ----------
  const take = () => { const r = E.run, rid = Dish39.pending; if (!r || !rid || r.over) return; Dish39.pending = null; r.dish39 = rid; r.dishEaten39 = null; E.log(`出門前做好了『${Dish39.name(rid)}』，用布包著帶上。`, 'dim'); };
  const b0 = Layers.below('Explore.begin', 'v39dish', E);
  Layers.add('Explore.begin', 'v39dish', function (areaId) {
    const want = E.sel && E.sel.dish39, r0 = E.run;
    Dish39.pending = null;
    if (want && typeof G !== 'undefined' && G && !G.outedTonight && State.outSlots() >= 1 && Dish39.canCook(want)) { Dish39.cook(want); Dish39.pending = want; }
    const out = b0.apply(this, arguments);
    if (E.sel) E.sel.dish39 = null;
    if (Dish39.pending) {
      if (out === false || E.run === r0) { const r = RECIPE[Dish39.pending]; for (const k in r.ing) G.stock[k] = (G.stock[k] || 0) + Dish39.need(r, k); }   // 沒出門：食材還回去
      else take();
    }
    Dish39.pending = null;
    return out;
  }, E);
  const en0 = Layers.below('Explore.enter', 'v39dish', E);
  Layers.add('Explore.enter', 'v39dish', function () {
    take();
    const out = en0.apply(this, arguments);
    const r = E.run;
    try { if (Dish39.onEnter() === 'render' && r && !E.headless && !r.battle && !r.encounter && !r.over) E.render(); } catch (e) { if (typeof console !== 'undefined') console.error(e); }
    return out;
  }, E);
  const sv0 = Layers.below('Explore.scavenge', 'v39dish', E);
  Layers.add('Explore.scavenge', 'v39dish', function (f) { if (f && f.lair39) return []; return sv0.apply(this, arguments); }, E);
  // ---------- 地盤裡探索：什麼也找不到（心事、最終主線的事件照舊） ----------
  const ex0 = Layers.below('Explore.explore', 'v39dish', E);
  Layers.add('Explore.explore', 'v39dish', function () {
    const r = E.run, f = r && E.floorDef(r);
    if (!r || !f || !f.lair39 || r.battle || r.encounter || r.over) return ex0.apply(this, arguments);
    const cost = E.exploreCost(f);
    if (E.staLeft(r) <= cost || E.timeLeft() <= 0) return;
    E.spend(cost, r); r.nodes++; E.tick();
    const sp = f.special && f.special[r.nodes], spDef = sp && EX_EVENTS[sp];
    if (spDef && Dish39.story(sp, spDef)) {
      const x = E.ctx();
      if (E.evOK(spDef, x) && !(spDef.once && G.dungeon.flags['ev_' + sp])) { E.log('你們來到了這一層的某處……', 'mark'); return E.event(spDef, sp, x); }
    }
    const evs = E.eventPool(f).filter((e) => Dish39.story(e.id, e.def));
    if (evs.length && Math.random() < 0.5) { const e = U.weighted(evs.map((e) => [e, e.def.weight || 1])); return E.event(e.def, e.id); }
    E.log('四下翻找了一陣，除了大妖留下的痕跡，什麼也沒有。', 'dim');
    if (!E.headless) E.render();
  }, E);
  // ---------- 回程：沒用上的菜 ----------
  const fi0 = Layers.below('Explore.finish', 'v39dish', E);
  Layers.add('Explore.finish', 'v39dish', function () {
    const r = E.run;
    if (r && !r.over && r.dish39) { E.log(`回程路上，大家把沒動過的『${Dish39.name(r.dish39)}』分著吃了。`, 'dim'); r.dish39 = null; }
    return fi0.apply(this, arguments);
  }, E);
  // ---------- 吃掉之後的效果 ----------
  const V = DISH_VAL39;
  for (const k of ['atk', 'mag']) {
    Layers.wrap(E, 'Explore', k, 'v39dish/fx', (f0) =>
    function () { const v = f0.apply(this, arguments), e = Dish39.fx(); return e && (e.k === 'atk' || e.k === 'brave') ? v * V[e.k][e.big] : v; });
  }
  const fx0 = Layers.below('Explore.fx', 'v39dish', E);
  Layers.add('Explore.fx', 'v39dish', function (key) {
    let v = fx0.apply(this, arguments);
    const r = arguments.length > 1 ? arguments[1] : E.run, e = r && r.dishEaten39; if (!e) return v;
    if (key === 'crit' && e.k === 'crit') v = (v || 0) + V.crit[e.big];
    else if (key === 'potion' && e.k === 'potion') v = (v || 1) * V.potion[e.big];
    else if (key === 'treasure' && e.k === 'treasure') v = (v || 1) * V.treasure[e.big];
    else if (key === 'ambush' && (e.k === 'calm' || e.k === 'brave')) v = (v == null ? 1 : v) * V[e.k === 'calm' ? 'ambushCalm' : 'ambushBrave'][e.big];
    return v;
  }, E);
  if (typeof E.dodgeOf === 'function') {
    const d0 = Layers.below('Explore.dodgeOf', 'v39dish', E);
    Layers.add('Explore.dodgeOf', 'v39dish', function () { const v = d0.apply(this, arguments), e = Dish39.fx(); return e && e.k === 'dodge' ? v + V.dodge[e.big] : v; }, E);
  }
  const ge0 = Layers.below('Explore.giveExp', 'v39dish', E);
  Layers.add('Explore.giveExp', 'v39dish', function (n) { const e = Dish39.fx(), a = [].slice.call(arguments); if (e && e.k === 'exp' && n > 0) a[0] = Math.round(n * V.exp[e.big]); return ge0.apply(this, a); }, E);
  const mc0 = Layers.below('Explore.moveCost', 'v39dish', E);
  Layers.add('Explore.moveCost', 'v39dish', function (f, r) { const v = mc0.apply(this, arguments), rr = r || E.run, e = rr && rr.dishEaten39; return e && e.k === 'move' ? Math.round(v * V.move[e.big]) : v; }, E);
  if (E.qiPotHTML) { const q0 = Layers.below('Explore.qiPotHTML', 'v39dish', E); Layers.add('Explore.qiPotHTML', 'v39dish', function (r) { return q0.apply(this, arguments) + Dish39.boxHTML(r || E.run); }, E); }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined' || typeof Explore === 'undefined') return;
  const E = Explore;
  // 地盤：拿掉探索進度、此地資源
  const rd0 = Layers.below('Explore.render', 'v39dish', E);
  Layers.add('Explore.render', 'v39dish', function () {
    const out = rd0.apply(this, arguments);
    try {
      const r = E.run, f = r && !r.over && E.floorDef(r);
      if (f && f.lair39 && !r.battle && !r.encounter) {
        const P = document.querySelector('#panel .ex-panel');
        if (P) {
          ['.ex-nodes', '.ex-res'].forEach((s) => { const el = P.querySelector(s); if (el) el.remove(); });
          const sm = P.querySelector('.ex-btn[data-op="explore"] small'); if (sm) sm.textContent = `30 分鐘・體力 -${E.exploreCost(f)}・這裡什麼也找不到`;
        }
      }
    } catch (e) { Dbg.err(e); }
    return out;
  }, E);
  // 出發設定：隨身菜
  if (E.openMates) {
    const om0 = Layers.below('Explore.openMates', 'v39dish', E);
    Layers.add('Explore.openMates', 'v39dish', function () {
      const m0 = UI.modal;
      UI.modal = function (html) {
        const a = [].slice.call(arguments), mk = '<details class="p33-set"';   // v42：放在隊伍下面、出發設定上面
        if (typeof html === 'string' && html.includes(mk)) a[0] = html.replace(mk, Dish39.rowHTML() + mk);
        return m0.apply(UI, a);
      };
      try { return om0.apply(this, arguments); } finally { UI.modal = m0; }
    }, E);
  }
  if (typeof P33 !== 'undefined' && P33.sumText) {
    const st0 = Layers.below('P33.sumText', 'v39dish', P33);
    Layers.add('P33.sumText', 'v39dish', function () { return st0.apply(this, arguments); }, P33);   // v42：隨身菜已經單獨一條，摘要不再重複
  }
  // 打烊時聽到的傳聞
  if (UI.showSummary) {
    const ss0 = Layers.below('UI.showSummary', 'v39dish', UI);
    Layers.add('UI.showSummary', 'v39dish', function (s, extra) { const a = [].slice.call(arguments); if (Dish39.lastKnown) { a[1] = Dish39.relabel(extra); Dish39.lastKnown = null; } return ss0.apply(this, a); }, UI);
  }
  // 圖鑑：頭目愛吃什麼
  if (typeof Bestiary !== 'undefined' && Bestiary.detail) {
    const bd0 = Layers.below('Bestiary.detail', 'v39dish', Bestiary);
    Layers.add('Bestiary.detail', 'v39dish', function (id) {
      const h = bd0.apply(this, arguments);
      if (!id || !BOSS_DISH39[id] || !Dish39.known(id)) return h;
      const row = `<div class="bx-row"><b>愛吃</b>『${Dish39.name(Dish39.favOf(id))}』</div>`, mk = '<div class="bx-row"><b>出沒</b>';
      if (h.includes(mk)) return h.replace(mk, row + mk);
      return h.replace('<p class="hint">還沒遇過這種妖物。</p>', `<p class="hint">還沒遇過這種妖物。聽說牠愛吃『${Dish39.name(Dish39.favOf(id))}』。</p>`);
    }, Bestiary);
  }
  // 冒險隊：不派去頭目的地盤
  const fixDv = () => { const D = typeof Delve !== 'undefined' && Delve.draft; if (!D) return false; const fl = Delve.floors(D.area); let moved = false; while (D.fi > 0 && fl[D.fi] && fl[D.fi].lair39) { D.fi--; moved = true; } return moved; };
  if (typeof Delve !== 'undefined' && Delve.openDraft) {
    const od0 = Layers.below('Delve.openDraft', 'v39dish', Delve);
    Layers.add('Delve.openDraft', 'v39dish', function () { const out = od0.apply(this, arguments); if (fixDv()) Delve.modal(); return out; }, Delve);
  }
  // dish39pick／dish39set（挑隨身菜）由 v39bag.js 處理，它比這裡晚登記，所以先拿到
  UI.onAct(['dish39eat', 'dish39sum', 'dvArea'], function (a, ds, _el, next) {
    ds = ds || {};
    if (a === 'dish39eat') { Dish39.eat(); return; }
    if (a === 'dish39sum') { Dish39.summon(); return; }
    const out = next();
    if (a === 'dvArea' && fixDv()) Delve.modal();
    return out;
  }, 'v39dish.js');
});
