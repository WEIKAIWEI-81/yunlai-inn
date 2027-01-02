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
//  ・晚上出門可以帶菜（出發時用庫存的食材現做）；在外面吃掉：回生命，再加一種效果（看菜的種類）
//  ・v206：一次可以帶好幾道（食盒 r.box39，客棧 3 級、5 級各多一格）；坐下來吃、加料、餵妖物、聞香來的客人在 battle-11 的 v206dish
//  ・頭目所在的那一層變成「頭目的地盤」：原本的食材、古玩、妖物、事件搬到上一層；在地盤裡探索什麼也找不到
//    （劍無歸、瑤光的心事照舊在原地）
//  ・2026-12-30（作者）：最終主線逃出去的三位砂衛也要用菜引出來。它們躲的那一層不一定是頭目的地盤（Dish39.sand、SAND39）
//  ・每個頭目都有愛吃的菜；帶著那道菜走進地盤，會問要不要用它把頭目引出來（第一次也一樣）
//  ・頭目愛吃什麼：從傳聞聽來（順便記下做法）；聽過或打倒過之後，圖鑑也會寫
//  ・三周目的深層：深層那一層照舊探索，頭目的地盤是再往下的一層
//  ・幾個夜探事件可以用上隨身的菜
//  （載入順序：… → v39orb → v39dish → v39pose）
// ============================================================

// 頭目愛吃的菜：[菜譜, 傳聞]
const BOSS_DISH39 = {
  lavagolem:   ['mapo', '老礦工說，熔岩深淵裡那個石頭巨人不怕燙，就愛吃辣。以前工寮一煮麻辣豆腐，牠一定會從岩漿裡探出頭來。'],
  zombieking:  ['jianbing', '守墓的老人說，鎮北將軍是北方人，生前最想念家鄉的煎餅。有一年清明，有人在墳堂擺上一疊，當晚棺蓋就動了。'],
  blackfox:    ['chickensoup', '林邊的獵戶說，狐仙古林那隻黑狐狸鼻子最靈。哪家燉了香菇雞湯，牠半夜就會到祭壇邊走來走去。'],
  colossus:    ['sweetsourpork', '聽說地宮裡那尊銅巨像，當年是替偃師端菜的。偃師最愛吃糖醋里脊。一聞到那股酸甜味，它就會以為是主人回來了。'],
  swordsoul:   ['huangjiu', '樵夫說，劍心崖那位劍客生前夜夜溫一壺黃酒，對著雲海自己喝。如今酒香一飄上崖頂，劍光就會亮起來。'],
  skywolf:     ['lambskewer', '牧羊人說，摘星台上那頭星光巨狼，當年是循著烤羊肉的味道下來的。孜然一撒，牠就會從天上望過來。'],
  halberdsoul: ['cuminbeef', '老兵說，白門樓上舞戟的戰魂，守城那年最後一頓吃的是孜然牛肉，沒能吃完。把這道菜擺在城樓下，他會出來把飯吃完。'],
  xiadragon:   ['honeypeach', '仙島的漁翁說，瑤池裡那條蛟王最愛吃甜的，蟠桃還得淋上野蜂蜜才行。月夜裡在池邊擺一盤，池水就會翻起來。'],
  guiao:       ['icecodsteam', '跑船的人說，海眼底下那隻巨鰲老了，咬不動硬東西，只吃得下清蒸的冰鱈。在燈塔下擺一盤，牠會慢慢浮上來。'],
  qianhui:     ['jinghuacake', '鏡淵來的客人說，巨鏡裡的那個東西，一直惦記著鏡花瓣做的酥餅。那是它還有臉的時候吃過的。'],
  emberwyrm:   ['emberlamb', '從地底回來的人說，熔爐裡那條火地龍很挑嘴，只吃用地心火鹽烤的羊排。別的東西還沒送到牠嘴邊，就已經燒成灰了。'],
  ferrylord:   ['warmwine', '黃泉渡口那位撐篙的，載人過河載了幾千年，沒有一個人請他喝過一杯。聽說在岸邊擺一壺溫米酒，他就會把船靠過來。'],
  frostfox:    ['spicychicken', '雪庭那棵老樹凍了好幾百年，就想吃口熱的。聽說端一盤辣子雞過去，她連樹根都會往這邊伸。'],
  tianshu:     ['eggcustard', '天樞什麼都算得準，就是算不準蒸蛋的火候。誰端來一碗滑嫩的蒸水蛋，它非現身看個究竟不可。'],
  skyblade:    ['peachwine', '斷劍天淵的劍光，據說是一位劍仙的執念。他生前在桃樹下埋了一罈桃花釀，到死都沒能喝到。'],
  meteorhound: ['braised', '天河邊那隻大黑犬，原本是一位老天官養的，老天官每天都會分牠一塊紅燒肉。到現在，一聞到那個味道，牠還是會跑出來。'],
  wargeneral:  ['naan', '萬骨古陣的鬼將，打最後一仗時斷了糧。把烤饢擺在陣前，他會以為糧草送到了。'],
  luanbird:    ['starrootcake', '九霄瑤闕的鸞鳥只吃天上的東西。用天河的星藕和月宮的桂花蒸成的星藕桂花糕，牠在千年前的天宮宴上吃過。'],
  deepwhale:   ['guibeisoup', '海眼最底下那隻眼睛的主人，吃的是歸墟的玄貝。用玄貝熬一鍋清湯沉下去，牠會循著味道醒來。'],
  wuxiang:     ['noodle', '無鏡之境裡那個沒有臉的人，什麼都忘了，只記得一碗什麼都沒加的陽春麵。'],
  bellsoul:    ['thundercustard', '望更樓的雷閣舊主最愛吃雷羽鳳卵蒸的蛋。蛋一熟會響一聲雷，牠聽了會以為是同伴在叫。'],
  // 逃出去的砂衛（最終主線）：輪到它、而且它躲的地方已經聽人說過了，才聽得到（Dish39.sandDish）
  shazuo:      ['friedrice', '後山腳下賣茶的大嬸炒了一盤蛋炒飯放在窗台上，一轉頭，盤子空了。她去拿抹布回來，盤子又是滿的，邊上多了一圈砂。換成炒麵，放到隔天都沒有人碰。'],
  shaci:       ['friedshrimp', '剃頭鋪門口有個孩子，拿著剛買的酥炸河蝦湊到鏡子前面吃。鏡子裡伸出一隻灰藍色的手，把蝦拿走了。第二天他拿放涼的去試，那隻手沒有出來。'],
  shalai:      ['nuerhong', '鎮北有戶人家埋了十八年的女兒紅，上個月挖出來準備辦喜事。泥封好好的，罈子裡裝的全是砂。旁邊兩罈米酒，一滴都沒有少。'],
};
// 砂衛躲在這一層的時候，走進來看得到的樣子
const SAND39 = {
  shazuo: '腳邊的砂子一粒一粒往上滾，滾回它們掉下來的地方。',
  shaci: '一滴雨停在你的鼻子前面，伸手去撥，它也不動。',
  shalai: '地上全是砂。你把鞋子裡的倒掉，走沒幾步又滿了。',
};

// 三周目深層頭目的地盤（接在深層那一層後面）
const DEEP_LAIR39 = {
  quarry: { id: 'q7',  name: '熔爐之心', desc: '熔爐正中，一塊黑岩燒得通紅。四周的岩漿一漲一落，只聽得見火聲。' },
  tomb:   { id: 'g8',  name: '渡船泊處', desc: '地下河到這裡就不流了。一艘空船的船頭掛著一盞青燈，四周靜得能聽見自己的心跳。' },
  fox:    { id: 'f7',  name: '玄霜雪庭', desc: '雪林盡頭的一片空地。雪下得很密，地上卻一個腳印也沒有。' },
  mech:   { id: 'y5',  name: '天樞中樞', desc: '所有的齒輪都朝著這裡轉。正中央有一座圓台，上面是空的。' },
  sword:  { id: 'j5',  name: '斷劍之底', desc: '深淵的最底下，斷劍一柄一柄插在地上，劍尖全朝著上方。風一吹，劍身就嗡嗡作響。' },
  star:   { id: 'x5',  name: '斷岸盡頭', desc: '天河在這裡斷了，河水化成星光往下掉。岸邊一塊燒黑的大石上，滿是爪痕。' },
  hulao:  { id: 'h5',  name: '中軍帳',   desc: '古陣的正中央是一座帥帳。帳裡擺著一張帥案，案上沒有令箭，也沒有糧食。' },
  xia:    { id: 'w5',  name: '瑤闕正殿', desc: '宮闕最深處的正殿，殿頂開了一個圓口，光從那裡照進來。殿裡空無一人。' },
  guixu:  { id: 'gx5', name: '眼底深淵', desc: '海眼的最底下，連水都不動了。黑暗裡，有什麼東西在很遠的地方慢慢呼吸。' },
  jing:   { id: 'jy5', name: '無影之地', desc: '四面八方都是白的，沒有邊，也沒有影子。站在這裡，連自己長什麼樣子都快想不起來了。' },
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

// v206：照名字和食材分會分錯的幾道，直接寫明（湯圓是甜點、鍋塌豆腐沒有湯、茶香蝦仁是蝦）
const DISH_CLS_FIX206 = { 雲澤湯圓: 'sweet', 鍋塌豆腐: 'veg', 茶香蝦仁: 'sea', 蟹黃湯包: 'sea', 滷肉飯: 'meat', 醬牛肉: 'meat' };
// v206：客棧升到這幾級，食盒各多一格（一開始一格）
const DISH_SLOTS206 = [3, 5];
// v206：打頭目時，吃過的菜只剩一半的效果（以前唯一的一道菜都拿去引頭目了，打頭目時身上不會有菜的效果）
const DISH_BOSS206 = 0.5;

const Dish39 = {
  PREV: {},     // 地盤的樓層 id → 東西搬去的那一層
  DEEPL: {},    // 深層頭目的地盤（三周目才接上）
  evOf: {},     // 頭目 → 頭目事件
  pending: null,
  autoSummon: () => true,   // 無頭模擬：要不要召喚（模擬程式可以換掉）
  name(rid) { return RECIPE[rid] ? RECIPE[rid].name : ''; },
  cls(rid) {
    const r = RECIPE[rid]; if (!r) return 'veg';
    if (DISH_CLS_FIX206[r.name]) return DISH_CLS_FIX206[r.name];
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
  // ---------- 食盒（v206） ----------
  slots() { return 1 + DISH_SLOTS206.filter((lv) => G.innLevel >= lv).length; },
  // 食盒裡的菜（還沒吃、還沒用掉的）
  box(r = Explore.run) { return (r && r.box39) || []; },
  // 從食盒拿出一道
  take(r, rid) { const L = Dish39.box(r), i = L.indexOf(rid); if (i < 0) return false; L.splice(i, 1); return true; },
  // 出發設定挑好的菜
  sel() { const S = Explore.sel; if (!S) return []; if (!Array.isArray(S.box39)) S.box39 = []; return S.box39; },
  // 庫存夠不夠把這幾道都做出來
  canCookAll(list) {
    const use = {};
    for (const rid of list) { if (!Dish39.canCook(rid)) return false; const r = RECIPE[rid]; for (const k in r.ing) use[k] = (use[k] || 0) + Dish39.need(r, k); }
    return Object.keys(use).every((k) => (G.stock[k] || 0) >= use[k]);
  },
  // 吃過的菜現在有沒有這種效果：沒有是 -1，小是 0，大是 1
  // v211：兩樣不同類的東西吃在一起會變成另一種效果（e.mix，battle-11 的 Mix211），原本的效果就不算了
  on(k, r = Explore.run) { const e = r && r.dishEaten39; return !e || e.mix || e.k !== k ? -1 : e.big; },
  // 這種效果現在的數字（none：沒有效果時的值）。打頭目只剩一半
  val(k, vk, none, r = Explore.run) {
    const i = Dish39.on(k, r); if (i < 0) return none;
    const v = DISH_VAL39[vk][i];
    return r.battle && r.battle.boss && !r.arena ? none + (v - none) * DISH_BOSS206 : v;
  },
  // ---------- 頭目 ----------
  favOf(id) { return BOSS_DISH39[id] ? BOSS_DISH39[id][0] : null; },
  heard(id) { return !!(G && G.bossDish39 && G.bossDish39[id]); },
  known(id) { return !!ENEMIES[id] && (Dish39.heard(id) || !!(G && G.dungeon && G.dungeon.bosses[id])); },   // 最終主線沒開的時候，ENEMIES 裡沒有砂衛
  avail(id) {
    const k = Dish39.evOf[id], e = k && EX_EVENTS[k]; if (!e) return false;
    try { const x = Explore.ctx(); return Explore.evOK(e, x); } catch (err) { return false; }
  },
  // 現在躲在這一層的砂衛（最終主線，story-04 的 Final.hiding）；沒有就是 null
  sand() { const r = Explore.run, f = r && !r.arena && Explore.floorDef(r), h = f && Final.hiding(); return h && h.floor === f.id ? h.id : null; },
  // 可以聽到它愛吃什麼的砂衛：輪到它了、躲的地方已經聽人說過、愛吃的菜還沒聽過；沒有就是 null
  sandDish() { const h = Final.hiding(); return h && Secrets.heard(`r240_${h.id}1`) && !Dish39.heard(h.id) ? h.id : null; },
  // 在這裡擺出這道菜會引出誰（不給菜就看食盒裡的）：先看砂衛，再看這塊地盤的頭目；沒有就是 null
  callable(rid) {
    const L = rid ? [rid] : Dish39.box();
    return [Dish39.sand(), Dish39.lairBoss()].find((id) => id && L.includes(Dish39.favOf(id)) && Dish39.avail(id)) || null;
  },
  where(id) {
    const h = Final.hiding(); if (h && h.id === id) { const fl = DUNGEONS[h.area].floors, fi = fl.findIndex((f) => f.id === h.floor); return { area: h.area, fi, f: fl[fi] }; }
    for (const a in DUNGEONS) { const fl = DUNGEONS[a].floors || []; const fi = fl.findIndex((f) => f.lair39 === id); if (fi >= 0) return { area: a, fi, f: fl[fi] }; }
    return null;
  },
  // 還沒聽過、這輪已經走得到那個祕境的頭目；near：已經走到地盤的上一層
  rumorCands() {
    if (typeof G === 'undefined' || !G || !G.dungeon) return [];
    const out = [], sand = Dish39.sandDish();
    if (sand) out.push({ id: sand, near: true, sand: true });
    for (const id in BOSS_DISH39) {
      if (Dish39.heard(id) || G.dungeon.bosses[id] || SAND39[id]) continue;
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
    if (!r || G.recipes[rid]) { Dish39.lastKnown = text; Dish39.lastAt = SAND39[id] ? '「劇情」頁' : '怪物圖鑑'; return { rid, text, boss39: id }; }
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
    const sand = Dish39.sand(), id = Dish39.lairBoss();
    if (sand) {
      Explore.log(SAND39[sand], 'mark');
      if (Dish39.callable() === sand) { if (!Explore.headless) setTimeout(() => Dish39.ask(), 0); else if (Dish39.autoSummon(sand)) Dish39.summon(); return 'render'; }
      Explore.log(`有東西躲在附近，不肯出來。${Dish39.heard(sand) ? `聽說它愛吃『${Dish39.name(Dish39.favOf(sand))}』。` : ''}`, 'dim');
      if (!id || !Dish39.avail(id)) return 'render';
    }
    if (!id) return;
    const nm = ENEMIES[id].name, want = Dish39.favOf(id);
    // v44：修正二周目提早擊敗玄尾妖狐導致主線 m3「狐仙舊約」無法圓滿的死結——帶九娘重返祭壇可了結殘怨（v220：說過舊事就行，不用先找到小狐冢）
    if (id === 'blackfox' && !Dish39.avail(id) && G.dungeon.bosses.blackfox && !Story.f('foxJiu') && Explore.inParty('jiu') && Story.f('m3Truth')) {
      G.dungeon.flags.foxJiu = true;
      const lines = [
        '祭壇上的妖氣早就散了，只剩一縷黑煙還繞著殘碑打轉。',
        '胡九娘走上前去，指尖在眉心一點，一滴赤金色的狐血落在碑上。',
        '「哥哥，別再追了。{你}教奴家放的第一把火，奴家到現在都還會。」',
        '黑煙一顫，化成滿天青火隨風散了。青丘上只剩山風。',
        '（主線「狐仙舊約」心結解開了，圓滿！胡九娘好感 +10、名聲 +80）',
      ];
      G.rep += 80;
      if (G.companions.jiu && typeof Aff !== 'undefined') Aff.add(G.companions.jiu, 10);
      for (const t of lines) Explore.log(t, 'good');
      return 'render';
    }
    if (!Dish39.avail(id)) { Explore.log(`${nm}已經不在這裡了，四下空蕩蕩的。`, 'dim'); return 'render'; }
    Explore.log('這裡妖氣很重，暗處好像躲著一頭大妖。', 'mark');   // 還沒現身前不說是哪個頭目
    if (Dish39.box(r).includes(want)) {
      if (Explore.headless) { if (Dish39.autoSummon(id)) Dish39.summon(); return; }
      setTimeout(() => Dish39.ask(), 0);
    } else if (Dish39.known(id)) Explore.log(`聽說盤踞在這裡的大妖愛吃『${Dish39.name(want)}』。`, 'dim');
    else Explore.log('那頭大妖始終不肯現身。也許要帶著牠愛吃的東西來，才引得出來。', 'dim');
    return 'render';
  },
  ask() {
    // 詢問的視窗寫在 ui-02 的 v39bag
  },
  summon(dish) {
    const r = Explore.run; if (!r || r.over || r.battle || r.encounter) return false;
    const id = Dish39.callable(dish), rid = id && Dish39.favOf(id); if (!id || !Dish39.box(r).includes(rid)) return false;
    const ev = Dish39.evOf[id], def = EX_EVENTS[ev]; if (!def) return false;
    const nm = Dish39.name(rid);
    Dish39.take(r, rid);
    Explore.log(`你們把『${nm}』擺在地上，香味慢慢散開……`, 'mark');
    // v220：有 pre 的頭目先在畫面上說幾句，說完才出選項（目前只有玄尾妖狐跟胡九娘）
    const go = () => Explore.event(def, ev, Explore.ctx()), pre = def.pre && !Explore.headless ? def.pre(Explore.ctx()) : null;
    if (!pre) { go(); return true; }
    r.showFoe = id; Explore.anim.enemyIn = 1;
    Explore.render();
    Explore.say(pre, () => { if (Explore.run === r && !r.over) go(); });
    return true;
  },
  // ---------- 吃掉 ----------
  // o.camp：坐下來吃（回得多一些、補一點體力）；o.add：加的料（食材代號）（v206，battle-11 的 Camp206 叫的）
  // v211：加了料就跟料搭，沒加料就跟上一道菜搭。同一類的效果更足；不同類的變成另一種效果，不會兩種都拿到（Mix211）
  eat(rid, o = {}) {
    const r = Explore.run; if (!r || r.battle || r.encounter || r.over || !Dish39.take(r, rid)) return false;
    const k = Dish39.fxKey(rid), V = DISH_VAL39, e = { rid, k, big: Dish39.big(rid) }, old = r.dishEaten39;
    const k2 = o.add ? Dish39.ingFx(o.add) : old ? old.k : null;
    if (k2 === k) e.big = 1;
    else if (k2) { e.mix = Mix211.pair(k, k2); e.mbig = Math.max(e.big, o.add ? 0 : old.big); }
    r.dishEaten39 = e;
    const n = Explore.heal(Math.round(r.pool0 * Dish39.healPct(rid) * (o.camp ? Dish39.CAMP_HEAL : 1)));
    // 只在吃的當下算一次的效果（受傷變輕、收穫變多寫在 explore.js 的 mitigate、scavenge）
    const once = (key, big) => {
      if (key === 'aff') for (const id of r.mates) Aff.add(G.companions[id], V.aff[big]);
      if (key === 'calm') for (const id of r.party) Explore.qiAdd(id, Math.round(Explore.qiMax(id, r) * V.calm[big]), r);
    };
    if (!e.mix) once(k, e.big);
    const fx = e.mix ? '' : `${DISH_FX39[k][e.big]}。`;
    Explore.log(o.camp ? `大家圍著坐下來，把『${Dish39.name(rid)}』${o.add ? `加上${INGREDIENTS[o.add].name}` : ''}熱了熱，慢慢吃完${n ? `，全隊生命 +${n}` : ''}。${fx}`
      : `大家邊走邊分著吃了『${Dish39.name(rid)}』${n ? `，全隊生命 +${n}` : ''}。${fx}`, 'good');
    if (e.mix) Mix211.eaten(r, e);
    if (!Explore.headless && !o.camp) Explore.render();
    return true;
  },
  CAMP_HEAL: 1.5,
  // 食材拿來加料，會多哪一種效果
  ingFx(k) {
    const I = INGREDIENTS[k] || {}, has = (L) => L.includes(k);
    if (I.xian) return 'exp';
    if (I.herb || k === 'ginseng' || k === 'lingzhi') return 'potion';
    if (has(ING39.spicy)) return 'crit';
    if (k === 'tea' || k === 'spring') return 'calm';
    if (k === 'wine') return 'brave';
    if (has(ING39.meat)) return 'atk';
    if (has(ING39.sea)) return 'dodge';
    if (has(ING39.sweet)) return 'aff';
    if (I.rare) return 'treasure';
    if (has(ING39.staple)) return 'move';
    if (['egg', 'tofu', 'lotusroot', 'sesame'].includes(k)) return 'ward';
    return 'luck';
  },
  // ---------- 介面 ----------
  favMap() { const M = {}; for (const id in BOSS_DISH39) if (Dish39.known(id) && Dish39.where(id)) (M[BOSS_DISH39[id][0]] = M[BOSS_DISH39[id][0]] || []).push(id); return M; },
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
  shrine: { text: (nm) => nm ? `把『${nm}』供在廟前` : '把隨身的菜供在廟前', fn: (x) => { x.buff('luck', 1.8); return '你把菜擺好，恭恭敬敬拜了三拜。走出廟門的時候，風轉了方向，從背後推著你們往前走。（今晚找到東西的機會變多了）'; } },
  s_ghostfest: { text: (nm) => nm ? `把『${nm}』擺上供桌` : '把隨身的菜擺上供桌', fn: (x) => { x.rep(20); x.buff('ward', 0.75); return '遊魂們圍著那道菜轉了好幾圈。等香氣散了，他們也跟著散了，只有一個回過頭來說：「好久沒吃到熱的了。」（名聲 +20、今晚受的傷輕一些）'; } },
  f_hermit: { big: true, reqText: '要帶著一道功夫菜', text: (nm) => nm ? `請老人嚐嚐你帶的『${nm}』` : '請老人嚐嚐你帶的菜', fn: (x) => {
    const r = x.dish(5, '仙膳');
    if (r) return `老人嚐了一口，瞇起眼睛：「人間的飯菜，好久沒嚐到了。」他告訴你仙膳「${r}」要放哪幾樣東西，話才說完，人就化成了一陣清風。（${Cookbook.memo(r)}）`;
    x.exp(80); return '老人嚐了一口，又嚐了一口：「好手藝。」筷子剛放下，人就化成了一陣清風。（經驗 +80）';
  } },
  w_fisher: { cls: 'wine', reqText: '要帶著酒', text: (nm) => nm ? `請老漁翁喝『${nm}』` : '請老漁翁喝你帶的酒', fn: (x) => { x.item('dragonshrimp', 2); return '老漁翁喝了一口，咂咂嘴：「人間的酒，還是這個味道好。」他把魚簍推了過來。（龍鬚仙蝦 ×2）'; } },
  campfire: { text: (nm) => nm ? `生火把『${nm}』熱一熱，大家分著吃` : '生火把隨身的菜熱一熱', fn: (x) => { x.stamina(30); x.aff(2); return '菜在火上熱透了，香氣飄得到處都是。大家圍著火堆邊吃邊聊，盤子都見底了，還捨不得散。（體力 +30、同行夥伴好感上升）'; } },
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
    if (typeof FLOOR_ART !== 'undefined' && FLOOR_ART[d.id] && !FLOOR_ART[L.id]) FLOOR_ART[L.id] = FLOOR_ART[d.id];   // 沒有自己的圖才借前一層的（頭目層的圖在 art-04 和 art-10 的 Lair235）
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
        // v206：食盒裡用得上的每一道各一個選項（最多三道）；一道都沒有就留一個不能選的
        const fit = (rid) => (!S.big || Dish39.big(rid)) && (!S.cls || Dish39.cls(rid) === S.cls);
        const L = Dish39.box(r).filter(fit).slice(0, 3), mk = (rid) => ({ text: S.text(rid ? Dish39.name(rid) : ''), req: () => !!rid && Dish39.box(r).includes(rid), reqText: S.reqText || '要隨身帶著一道菜',
          fn: () => { Dish39.take(r, rid); return S.fn(x); } });
        const cs = L.length ? L.map(mk) : [mk(null)];
        ev.choices.splice(Math.max(0, ev.choices.length - 1), 0, ...cs);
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
        const pick = C[0] && C[0].sand ? C[0] : near.length ? U.pick(near) : C.length && Math.random() < 0.35 ? U.pick(C) : null;
        if (pick) return Dish39.hear(pick.id);
      } catch (e) { Dbg.err(e); }
      return mr0.apply(this, arguments);
    }, State);
  }

  // 已經會做的菜：傳聞只記在怪物圖鑑（不是「製作」頁）；砂衛的記在「劇情」頁的任務卡（Dish39.lastAt）
  const relabel = (s) => { const t = Dish39.lastKnown; if (!t || typeof s !== 'string' || !s.includes(t.slice(0, 12))) return s; return s.replace('（已記在「製作」頁）', `（已記在${Dish39.lastAt}）`).replace('（傳聞已記在「製作」頁）', `（傳聞已記在${Dish39.lastAt}）`); };
  if (typeof State !== 'undefined' && State.lodgerTalk) {
    const lt0 = Layers.below('State.lodgerTalk', 'v39dish', State);
    Layers.add('State.lodgerTalk', 'v39dish', function () {
      Dish39.lastKnown = null;
      const out = lt0.apply(this, arguments);
      try { if (Dish39.lastKnown && out && Array.isArray(out.lines)) { const L = out.lines; const i = L.findIndex((l) => typeof l[1] === 'string' && l[1].includes(Dish39.lastKnown.slice(0, 12))); if (i >= 0 && L[i + 1] && L[i + 1][0] === 'narr') L[i + 1] = ['narr', `（傳聞已記在${Dish39.lastAt}）`]; } } catch (e) { Dbg.err(e); }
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
  const take = () => {
    const r = E.run, L = Dish39.pending; if (!r || !L || r.over) return;
    Dish39.pending = null; r.box39 = L; r.dishEaten39 = null;
    E.log(`出門前做好了${L.map((rid) => `『${Dish39.name(rid)}』`).join('、')}，${L.length > 1 ? '裝進食盒' : '用布包著'}帶上。`, 'dim');
  };
  const b0 = Layers.below('Explore.begin', 'v39dish', E);
  Layers.add('Explore.begin', 'v39dish', function (areaId) {
    const want = Dish39.sel().slice(0, Dish39.slots()), r0 = E.run;
    Dish39.pending = null;
    if (want.length && !G.outedTonight && State.outSlots() >= 1) {
      const L = want.filter((rid) => { if (!Dish39.canCook(rid)) return false; Dish39.cook(rid); return true; });
      if (L.length) Dish39.pending = L;
    }
    const out = b0.apply(this, arguments);
    if (E.sel) E.sel.box39 = [];
    if (Dish39.pending) {
      if (out === false || E.run === r0) { for (const rid of Dish39.pending) { const r = RECIPE[rid]; for (const k in r.ing) G.stock[k] = (G.stock[k] || 0) + Dish39.need(r, k); } }   // 沒出門：食材還回去
      else { G.box206 = Dish39.pending.slice(); take(); }   // G.box206：上一次帶的，出發設定可以一次選回來
    }
    Dish39.pending = null;
    return out;
  }, E);
  const en0 = Layers.below('Explore.enter', 'v39dish', E);
  Layers.add('Explore.enter', 'v39dish', function () {
    take();
    const out = en0.apply(this, arguments);
    const r = E.run;
    Mix211.floor(r);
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
    const due = E.huntDue(f, true);   // v215：累積搜索到上限，一定找到（explore.js）
    if (due) return E.event(due.def, due.id);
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
    if (r && !r.over && Dish39.box(r).length) { E.log(`回程路上，大家把沒動過的${Dish39.box(r).map((rid) => `『${Dish39.name(rid)}』`).join('、')}分著吃了。`, 'dim'); r.box39 = []; }
    return fi0.apply(this, arguments);
  }, E);
  // ---------- 吃掉之後的效果 ----------
  // 打頭目時只剩一半（Dish39.val）；兩樣東西搭出來的效果在 battle-11 的 Mix211
  const D = Dish39;
  for (const k of ['atk', 'mag']) {
    Layers.wrap(E, 'Explore', k, 'v39dish/fx', (f0) => function () { return f0.apply(this, arguments) * D.val('atk', 'atk', 1) * D.val('brave', 'brave', 1); });
  }
  const fx0 = Layers.below('Explore.fx', 'v39dish', E);
  Layers.add('Explore.fx', 'v39dish', function (key) {
    const v = fx0.apply(this, arguments), r = arguments.length > 1 ? arguments[1] : E.run;
    if (!r || !r.dishEaten39) return v;
    if (key === 'crit' && D.on('crit', r) >= 0) return (v || 0) + D.val('crit', 'crit', 0, r);
    if (key === 'potion' && D.on('potion', r) >= 0) return (v || 1) * D.val('potion', 'potion', 1, r);
    if (key === 'treasure' && D.on('treasure', r) >= 0) return (v || 1) * D.val('treasure', 'treasure', 1, r);
    if (key === 'ambush' && Mix211.is('first', r)) return (v == null ? 1 : v) * Mix211.val('first', 1, r);
    if (key === 'ambush' && (D.on('calm', r) >= 0 || D.on('brave', r) >= 0)) return (v == null ? 1 : v) * D.val('calm', 'ambushCalm', 1, r) * D.val('brave', 'ambushBrave', 1, r);
    return v;
  }, E);
  const d0 = Layers.below('Explore.dodgeOf', 'v39dish', E);
  Layers.add('Explore.dodgeOf', 'v39dish', function () { return d0.apply(this, arguments) + D.val('dodge', 'dodge', 0); }, E);
  const ge0 = Layers.below('Explore.giveExp', 'v39dish', E);
  Layers.add('Explore.giveExp', 'v39dish', function (n) { const i = D.on('exp'), a = [].slice.call(arguments); if (i >= 0 && n > 0) a[0] = Math.round(n * DISH_VAL39.exp[i]); const out = ge0.apply(this, a); Mix211.teach(n, a[1], (m, ids) => ge0.call(this, m, ids)); return out; }, E);
  const mc0 = Layers.below('Explore.moveCost', 'v39dish', E);
  Layers.add('Explore.moveCost', 'v39dish', function (f, r) { const v = mc0.apply(this, arguments), i = D.on('move', r || E.run); return i >= 0 ? Math.round(v * DISH_VAL39.move[i]) : Mix211.is('full', r || E.run) ? Math.round(v * MIX211.full.walk) : v; }, E);
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined' || typeof Explore === 'undefined') return;
  const E = Explore;
  // v245：頭目地盤上面那顆「獻上」。帶了好幾道又不知道牠愛吃什麼，就先問要擺哪一道
  UI.onAct('offer245', function (a, ds) {
    if (ds.rid) return Bag39.offer(ds.rid);
    UI.modal('<h2>獻上哪一道？</h2>', [...Dish39.box(Explore.run).map((rid) => ({ text: Dish39.name(rid), fn: () => setTimeout(() => Bag39.offer(rid), 0) })), { text: '先不要' }]);
  }, 'battle-06.js');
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
          const go = P.querySelector('.ex-btn[data-op="explore"]'), sm = go && go.querySelector('small'); if (sm) sm.textContent = `30 分鐘・體力 -${E.exploreCost(f)}・這裡什麼也找不到`;
          // v245（作者 2027-01-01）：帶了菜走到這裡，「獻上」原本要先點下面的隨身菜才看得到，放一顆在最上面
          const box = Dish39.box(r), fav = Dish39.known(f.lair39) && box.find((rid) => Dish39.callable(rid));
          if (go && box.length) { go.classList.remove('primary'); go.insertAdjacentHTML('beforebegin', `<button class="btn ex-btn primary" data-act="offer245" data-rid="${fav || (box.length === 1 ? box[0] : '')}"><b>🍲 獻上${fav || box.length === 1 ? `『${Dish39.name(fav || box[0])}』` : '一道隨身菜'}</b><small>把菜擺在地上，看看有誰會來</small></button>`); }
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
  // 打烊時聽到的傳聞
  if (UI.showSummary) {
    const ss0 = Layers.below('UI.showSummary', 'v39dish', UI);
    Layers.add('UI.showSummary', 'v39dish', function (s, extra) { const a = [].slice.call(arguments); if (Dish39.lastKnown) { a[1] = Dish39.relabel(extra); Dish39.lastKnown = null; } return ss0.apply(this, a); }, UI);
  }
  // 圖鑑：愛吃什麼
  if (typeof Bestiary !== 'undefined' && Bestiary.detail) {
    const bd0 = Layers.below('Bestiary.detail', 'v39dish', Bestiary);
    Layers.add('Bestiary.detail', 'v39dish', function (id) {
      const h = bd0.apply(this, arguments);
      if (id && ENEMIES[id] && !ENEMIES[id].boss) {   // v206：端菜試出來的
        const L = Feed206.loves(id), at = '<div class="bx-row"><b>出沒</b>';
        return L.length ? h.replace(at, `<div class="bx-row"><b>愛吃</b>${L.join('、')}</div>${at}`) : h;
      }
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
  UI.onAct('dvArea', function (a, ds, _el, next) {
    const out = next();
    if (fixDv()) Delve.modal();
    return out;
  }, 'v39dish.js');
});
