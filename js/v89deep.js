// ============================================================
//  v89：三周目隱藏王前面再多一層（2026-12-13，說明見 docs/祕境食材與深層新樓層-2026-12-13.md）
//  ・十座祕境的深層和深層頭目的地盤中間，各接上一層新樓層（DEEP89.A[祕境].f，三周目才接上）：
//    熔脈晶廊、忘川河灘、冰鏡狐湖、百工蜂巢、劍竹幽谷、銀漢淺灘、烽燧糧倉、瓊花苑、沉鐵海溝、素影林
//  ・每層有那一帶才找得到的稀有食材（DEEP89.ING，十種，人間買不到），也撿得到三周目的奇材和二周目的仙材
//  ・妖物是那座深層的兩種新妖物（v88），另外加一種 v90 的新妖物（v90mon.js）。等級由 v90mon.js 照隱藏王重排，不會比隱藏王高；
//    牠們另外有一點點機會掉那一帶的稀有食材（深層那層也會掉）
//  ・每層一個只在那裡發生的事件（每一輪一次），十層共用一個「深處的灶」
//  ・六道新菜（研發，用到全部十種食材，其中四道各用兩種），算在萬象之卷，不算收集冊（跟三周目其他新菜一樣，放進 C3_RECIPES）
//  ・沒聽過深層傳聞時，名字和介紹是「？？？」（跟 v73 的深層一樣）
//  ・舊存檔：這一輪已經走到深層頭目地盤的，到過的層數 +1（只做一次，記在 G.f89）
//  ・背景在 v89bg.js；食材、菜的圖示畫在這裡（Icon51.ING、DishIcon.SPECS）
// ============================================================
const DEEP89 = {
  // ---------- 十種地區稀有食材 ----------
  ING: {
    yanshier:   { name: '焰心石耳', price: 260 },
    wanglian:   { name: '忘川蓮子', price: 270 },
    shuangli:   { name: '霜華雪梨', price: 260 },
    tiangongmi: { name: '天工蜂蜜', price: 280 },
    jianshun:   { name: '劍脊玉筍', price: 270 },
    yinyu:      { name: '星河銀魚', price: 290 },
    kaixuan:    { name: '凱旋古釀', price: 300 },
    qionghua:   { name: '瓊花蕊',   price: 290 },
    tieshen:    { name: '玄鐵海參', price: 320 },
    baiguo:     { name: '無相白果', price: 320 },
  },
  // 妖物另外掉那一帶稀有食材的機會
  MON_DROP: 0.04,
  // 新樓層的妖物等級：先照深層那一層再加幾級，載入 v90mon.js 以後會照隱藏王的等級重排；走路的體力比深層多一點；建議等級跟深層一樣
  LV: 3, FLV: 0, COST: 2,
  // ---------- 十座祕境 ----------
  // ing：那一帶的稀有食材｜ev：只在那一層發生的事件｜f：樓層（等級、妖物在載入時照深層那一層算）
  A: {
    quarry: { ing: 'yanshier', ev: 'e89_q', f: { id: 'q6b', name: '熔脈晶廊', nodes: 3,
      desc: '熔爐旁邊岔出一條很長的岩廊，牆上長滿紅色的晶石，晶石裡有岩漿在慢慢流。石縫裡冒出一叢一叢火紅的石耳，摸起來是溫的。',
      loot: [{ k: 'item', id: 'yanshier', p: 0.3, n: [1, 2] }, { k: 'item', id: 'dixinsalt', p: 0.25, n: [1, 1] }, { k: 'item', id: 'firepepper', p: 0.3, n: [1, 2] }, { k: 'stone', p: 0.4, n: [8, 14] }, { k: 'curio', id: 'crystal', p: 0.15 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    tomb: { ing: 'wanglian', ev: 'e89_g', f: { id: 'g7b', name: '忘川河灘', nodes: 3,
      desc: '渡口下游，地下河變得又寬又慢，河灘上開滿了白色的蓮花。這裡照不到太陽，蓮花卻一年到頭都開著。',
      loot: [{ k: 'item', id: 'wanglian', p: 0.3, n: [1, 2] }, { k: 'item', id: 'ginseng', p: 0.25, n: [1, 1] }, { k: 'item', id: 'lingzhi', p: 0.2, n: [1, 1] }, { k: 'item', id: 'moondew', p: 0.15, n: [1, 1] }, { k: 'money', p: 0.3, n: [200, 400] }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    fox: { ing: 'shuangli', ev: 'e89_f', f: { id: 'f6b', name: '冰鏡狐湖', nodes: 3,
      desc: '雪林裡有一座結冰的湖，冰面亮得像一面鏡子。湖邊長著幾棵雪梨樹，梨子外面結了一層霜，狐狸每年冬天都來這裡過冬。',
      loot: [{ k: 'item', id: 'shuangli', p: 0.3, n: [1, 2] }, { k: 'item', id: 'cloudear', p: 0.25, n: [1, 1] }, { k: 'item', id: 'osmanthus', p: 0.3, n: [1, 2] }, { k: 'item', id: 'lotus', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.1 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    mech: { ing: 'tiangongmi', ev: 'e89_y', f: { id: 'y4b', name: '百工蜂巢', nodes: 3,
      desc: '機巢的一角，偃師種了一片花，又做了一窩銅蜂替他照顧。人走了好幾百年，花還開著，銅蜂也還在一格一格地釀蜜。',
      loot: [{ k: 'item', id: 'tiangongmi', p: 0.3, n: [1, 2] }, { k: 'item', id: 'honey', p: 0.3, n: [1, 2] }, { k: 'stone', p: 0.4, n: [8, 14] }, { k: 'tool', p: 0.16 }, { k: 'curio', id: 'inkstone', p: 0.15 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    sword: { ing: 'jianshun', ev: 'e89_j', f: { id: 'j4b', name: '劍竹幽谷', nodes: 3,
      desc: '天淵的崖壁上裂開一道山谷，谷裡長滿了竹子，竹葉尖得像劍。竹子是從斷劍旁邊長出來的，剛冒頭的筍硬得像鐵，煮過以後卻又脆又甜。',
      loot: [{ k: 'item', id: 'jianshun', p: 0.3, n: [1, 2] }, { k: 'item', id: 'ginseng', p: 0.2, n: [1, 1] }, { k: 'item', id: 'tea', p: 0.4, n: [1, 2] }, { k: 'curio', id: 'scrollart', p: 0.2 }, { k: 'tool', p: 0.14 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    star: { ing: 'yinyu', ev: 'e89_x', f: { id: 'x4b', name: '銀漢淺灘', nodes: 3,
      desc: '天河在斷岸上游分出一片淺灘，河水只淹到腳踝。水裡游著一群一群銀色的小魚，鱗片一閃一閃，跟天上的星星一樣亮。',
      loot: [{ k: 'item', id: 'yinyu', p: 0.3, n: [1, 2] }, { k: 'item', id: 'starroot', p: 0.25, n: [1, 1] }, { k: 'item', id: 'spring', p: 0.3, n: [1, 2] }, { k: 'item', id: 'osmanthus', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.03, n: [1, 1] }] } },
    hulao: { ing: 'kaixuan', ev: 'e89_h', f: { id: 'h4b', name: '烽燧糧倉', nodes: 3,
      desc: '古陣後面是當年大軍的糧倉，糧食早就爛光了，只有地窖裡還埋著一排酒罈。罈口的泥封上寫著四個字：「凱旋再開」。',
      loot: [{ k: 'item', id: 'kaixuan', p: 0.3, n: [1, 1] }, { k: 'item', id: 'dixinsalt', p: 0.2, n: [1, 1] }, { k: 'item', id: 'rice', p: 0.5, n: [2, 4] }, { k: 'money', p: 0.4, n: [250, 450] }, { k: 'curio', id: 'tiger', p: 0.15 }, { k: 'tool', p: 0.14 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }] } },
    xia: { ing: 'qionghua', ev: 'e89_w', f: { id: 'w4b', name: '瓊花苑', nodes: 3,
      desc: '瑤闕的後苑種滿了瓊花，一朵花有碗口那麼大，花蕊是淡淡的金色。仙人以前拿它入菜，現在苑子裡只剩幾隻玉鶴在打理。',
      loot: [{ k: 'item', id: 'qionghua', p: 0.3, n: [1, 2] }, { k: 'item', id: 'xiapeach', p: 0.25, n: [1, 1] }, { k: 'item', id: 'moondew', p: 0.2, n: [1, 1] }, { k: 'item', id: 'starroot', p: 0.15, n: [1, 1] }, { k: 'item', id: 'jadeshroom', p: 0.15, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }] } },
    guixu: { ing: 'tieshen', ev: 'e89_gx', f: { id: 'gx4b', name: '沉鐵海溝', nodes: 3,
      desc: '海眼底下裂開一道海溝，溝底的水重得連光都沉了下去。岩壁上趴著一種黑得發亮的海參，摸起來硬得像鐵塊。',
      loot: [{ k: 'item', id: 'tieshen', p: 0.3, n: [1, 2] }, { k: 'item', id: 'guibei', p: 0.25, n: [1, 1] }, { k: 'item', id: 'dragonkelp', p: 0.2, n: [1, 1] }, { k: 'item', id: 'icecod', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }] } },
    jing: { ing: 'baiguo', ev: 'e89_jy', f: { id: 'jy4b', name: '素影林', nodes: 3,
      desc: '白茫茫的地上長出一片白色的樹林，樹沒有影子，樹上結的果子也是白的。果子掉在地上沒有聲音，撿起來卻沉甸甸的。',
      loot: [{ k: 'item', id: 'baiguo', p: 0.3, n: [1, 2] }, { k: 'item', id: 'huiguang', p: 0.25, n: [1, 1] }, { k: 'item', id: 'shuiyue', p: 0.2, n: [1, 1] }, { k: 'item', id: 'jinghua', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }] } },
  },
  // 背景的粒子（v45amb 的樓層設定）
  AMB: { q6b: { ash: 1 }, g7b: { mistLow: 1, water: 1 }, f6b: { snowy: 1, sky: 1 } },   // 其他層照祕境原本的設定
  FID: {},       // 樓層 id → 祕境
  on: {},        // 祕境 → 這一層現在有沒有接上
  // 名字：沒聽過深層傳聞時是「？？？」（跟 v73 一樣）
  shown(a) { return typeof DEEP73 === 'undefined' || DEEP73.heard(a) || DEEP73.open(a); },
  ingName(a) { const k = DEEP89.A[a] && DEEP89.A[a].ing; return k && INGREDIENTS[k] ? INGREDIENTS[k].name : ''; },
  // 接上／拿掉新樓層：放在深層後面、深層頭目的地盤前面
  sync() {
    if (typeof DEEP === 'undefined') return;
    let moved = false;
    for (const a in DEEP89.A) {
      const fl = DUNGEONS[a] && DUNGEONS[a].floors; if (!fl) continue;
      const F = DEEP89.A[a].f, di = fl.indexOf(DEEP[a]), i = fl.indexOf(F);
      if (di >= 0 && i < 0) { fl.splice(di + 1, 0, F); moved = true; }
      else if (di < 0 && i >= 0) { fl.splice(i, 1); moved = true; }
    }
    if (moved && typeof Bestiary !== 'undefined') Bestiary._where = null;
    DEEP89.fixSave();
  },
  // 舊存檔：這一輪已經走到深層頭目地盤的，到過的層數往後挪一層（只做一次）
  fixSave() {
    if (typeof G === 'undefined' || !G || !G.dungeon || G.f89) return;
    if (typeof Heaven !== 'undefined' && !Heaven.want()) return;
    const R = G.dungeon.reach || {};
    for (const a in DEEP89.A) {
      const fl = DUNGEONS[a] && DUNGEONS[a].floors; if (!fl) continue;
      const di = fl.indexOf(DEEP[a]); if (di < 0 || fl[di + 1] !== DEEP89.A[a].f) continue;
      if ((R[a] || 0) > di + 1) R[a] += 1;
      for (const t of [...(G.teams || []), ...(G.teamPrev || [])]) if (t && t.area === a && t.fi > di) t.fi += 1;
    }
    G.f89 = 1;
  },
};

// ---------- 食材 ----------
(function () {
  for (const k in DEEP89.ING) if (!INGREDIENTS[k]) INGREDIENTS[k] = Object.assign({ rare: true, xian: true, c3: true }, DEEP89.ING[k]);
  // 舊的 8×8 小圖（保底；平常顯示 v51 的 16×16）
  if (typeof ICON_DEFS !== 'undefined') {
    const def = (k, base, pal) => { if (!ICON_DEFS[k] && ICON_DEFS[base]) ICON_DEFS[k] = { rows: ICON_DEFS[base].rows, pal }; };
    def('yanshier', 'mushroom', { o: '#5a1408', b: '#c83a1c', w: '#ffb060' });
    def('wanglian', 'redbean', { r: '#5a8a6a', R: '#f0f0e0' });
    def('shuangli', 'peach', { g: '#6a9a5a', p: '#eef2dc', P: '#c8d8b8' });
    def('tiangongmi', 'honey', { o: '#5a3a10', b: '#a87830', y: '#f0b030', Y: '#ffe090' });
    def('jianshun', 'bamboo', { g: '#5a8a6a', y: '#e0f0e0' });
    def('yinyu', 'fish', { o: '#2a3a6a', b: '#c8d8f4', e: '#1a1a2a' });
    def('kaixuan', 'wine', { o: '#4a2a14', y: '#a87848', r: '#c83a2a', R: '#c83a2a' });
    def('qionghua', 'osmanthus', { y: '#f8f4ea', Y: '#f0d070', g: '#6a9a5a' });
    def('tieshen', 'chili', { g: '#3a4a5a', r: '#2c3038', R: '#14161c' });
    def('baiguo', 'dates', { g: '#a8b0a0', o: '#6a6458', r: '#e8e2d0', R: '#fffaf0' });
  }
  // 出處（菜譜圖鑑「研發」那一行會寫）
  if (typeof C3_ING_SRC !== 'undefined') for (const a in DEEP89.A) {
    const A = DEEP89.A[a], mons = (typeof DEEP88 !== 'undefined' && DEEP88.FLOOR[a] ? DEEP88.FLOOR[a] : []).map(id => ENEMIES[id] && ENEMIES[id].name).filter(Boolean);
    C3_ING_SRC[A.ing] = `${(DUNGEONS[a] && DUNGEONS[a].name) || ''}・${A.f.name}${mons.length ? '；' + mons.join('、') : ''}`;
  }
})();

// ---------- 六道新菜（研發） ----------
const C3_RECIPES89 = [
  // 四道用了兩種稀有食材（要走兩座祕境），兩道只用一種
  R('kaixuanchicken', '焰耳醉雞',     '仙膳', '蒸燉', { kaixuan: 1, yanshier: 1, chicken: 1 }, 480, 30, ['醇', '鮮', '辣'], 5, '#f0d8a8'),
  R('wangliansoup',   '霜梨蓮子羹',   '仙膳', '湯羹', { shuangli: 1, wanglian: 1, sugar: 1 }, 420, 25, ['甜', '清', '補'], 5, '#f4ecd8'),
  R('qionghuacake',   '瓊花蜜糕',     '仙膳', '點心', { qionghua: 1, tiangongmi: 1, glutinous: 1 }, 460, 25, ['甜', '香'], 5, '#fff0d0'),
  R('tieshenstew',    '玉筍燒海參',   '仙膳', '蒸燉', { tieshen: 1, jianshun: 1, ham: 1 }, 520, 30, ['鮮', '補', '醇'], 5, '#3a3440'),
  R('yinyuegg',       '銀魚炒蛋',     '仙膳', '炒菜', { yinyu: 1, egg: 1 }, 380, 15, ['鮮', '香'], 4, '#f0e8b0'),
  R('baiguocongee',   '無相白果粥',   '仙膳', '飯麵', { baiguo: 1, rice: 1 }, 360, 20, ['清', '補'], 4, '#f4f2ea'),
];
(function () {
  for (const r of C3_RECIPES89) {
    if (RECIPE[r.id]) continue;
    RECIPES.push(r); RECIPE[r.id] = r;
    if (typeof C3_RECIPES !== 'undefined' && !C3_RECIPES.some(x => x.id === r.id)) C3_RECIPES.push(r);   // 收集冊不算、萬象之卷算
  }
  if (typeof RECIPE_SRC_LIST !== 'undefined') {
    RECIPE_SRC_LIST.summit = RECIPE_SRC_LIST.summit || [];
    for (const r of C3_RECIPES89) if (!RECIPE_SRC_LIST.summit.includes(r.id)) RECIPE_SRC_LIST.summit.push(r.id);
  }
  if (typeof RECIPE_DIFF !== 'undefined') Object.assign(RECIPE_DIFF, { kaixuanchicken: 5, wangliansoup: 4, qionghuacake: 5, tieshenstew: 5, yinyuegg: 4, baiguocongee: 4 });
  if (typeof Cookbook !== 'undefined' && Cookbook.build) Cookbook.build();
})();

// ---------- 新樓層 ----------
(function () {
  if (typeof DEEP === 'undefined') return;
  for (const a in DEEP89.A) {
    const A = DEEP89.A[a], D = DEEP[a], F = A.f;
    if (!D) continue;
    DEEP89.FID[F.id] = a;
    // 等級、體力照深層那一層再往上（深層的等級已經被 v22、v31、v88 挪過，這裡直接接著算）
    F.lv = (D.lv || 100) + DEEP89.FLV;
    F.cost = (D.cost || 30) + DEEP89.COST;
    F.c3 = true; F._v22 = true; F._v31 = true; F._d88 = true; F._v22i = true;
    F.enemies = (D.enemies || []).map(e => Array.isArray(e) ? [e[0], e[1] + DEEP89.LV] : e);
    F.special = { 2: A.ev };
    // 名字和介紹：沒聽過深層傳聞時看不到
    const B = { name: F.name, desc: F.desc };
    Object.defineProperty(F, 'name', { get() { return DEEP89.shown(a) ? B.name : (typeof DEEP73 !== 'undefined' ? DEEP73.NAME_HIDDEN : B.name); }, set(v) { B.name = v; }, enumerable: true, configurable: true });
    Object.defineProperty(F, 'desc', { get() { return DEEP89.shown(a) ? B.desc : (typeof DEEP73 !== 'undefined' ? DEEP73.DESC_HIDDEN : B.desc); }, set(v) { B.desc = v; }, enumerable: true, configurable: true });
    DEEP89.A[a].realName = B.name;
    // 深層那兩種妖物：另外一點點機會掉這一帶的稀有食材
    for (const id of (typeof DEEP88 !== 'undefined' && DEEP88.FLOOR[a]) || []) {
      const e = ENEMIES[id]; if (!e) continue;
      e.drops = Array.isArray(e.drops) ? e.drops : [];
      if (!e.drops.some(d => d[0] === A.ing)) e.drops.push([A.ing, DEEP89.MON_DROP]);
    }
  }
  if (typeof Amb45 !== 'undefined' && Amb45.FLOOR) Object.assign(Amb45.FLOOR, DEEP89.AMB);
})();

// ---------- 事件 ----------
(function () {
  const IN = (k) => (INGREDIENTS[k] ? INGREDIENTS[k].name : k);
  const po = (n) => (typeof Soul !== 'undefined' ? Soul.give(n) : 0);
  Object.assign(EX_EVENTS, {
    e89_q: { once: true, make: (x) => ({
      title: '燒黑的鐵盒', text: '晶廊的轉角卡著一個燒黑的小鐵盒，盒蓋上刻的名字已經看不清了。打開來，裡面的飯早就燒成了炭，底下壓著一張摺好的紙，畫著往晶廊深處走的路，路的盡頭畫了一叢石耳。',
      choices: [
        { text: '照著紙上的路走', fn: () => { x.item('yanshier', 3); x.exp(150); return `紙上的路畫得很仔細，哪裡有裂縫、哪裡要彎腰都標了出來。走到盡頭，岩縫裡果然長著一大叢石耳。（${IN('yanshier')} ×3、經驗 +150）`; } },
        { text: '把鐵盒收好帶回去', fn: () => { x.rep(80); x.exp(100); return '你把鐵盒用布包好，放進行囊。回去以後問問後山的老礦工，說不定還有人記得這個人。（名聲 +80、經驗 +100）'; } },
      ] }) },
    e89_g: { once: true, make: (x) => ({
      title: '蓮花裡的畫面', text: '河灘上有一朵蓮花開得特別大，花心裡映著一段畫面：一個老婆婆坐在門檻上剝蓮子，一邊剝一邊往路口看，像在等誰回家。畫面一遍一遍地重複，旁邊的蓮蓬已經熟了，沉甸甸地垂著。',
      choices: [
        { text: '摘下蓮蓬', fn: () => { x.item('wanglian', 3); return `你把蓮蓬摘了下來，花心裡的畫面跟著淡掉了。剝開來，每一顆蓮子都是溫的。（${IN('wanglian')} ×3）`; } },
        { text: '等畫面播完再走', fn: () => { x.aff(3); x.exp(120); return '大家在河灘上站了很久。最後路口真的走來一個人，老婆婆站起來迎了上去，畫面就停在那裡。回去的路上，誰都沒有說話。（同行夥伴好感 +3、經驗 +120）'; } },
      ] }) },
    e89_f: { once: true, make: (x) => ({
      title: '冰裡的小狐狸', text: '湖邊的冰裡凍著一隻小狐狸，只有鼻子露在外面，還在一下一下地喘氣。幾隻大狐狸遠遠地蹲在旁邊，不敢靠近，也不肯走。',
      choices: [
        { text: '小心把冰鑿開（體魄 ≥ 650）', req: () => x.attr('str') >= 65, reqText: '需要體魄 ≥ 650 的人同行', fn: () => { x.item('shuangli', 4); x.rep(60); return `你們一點一點把冰鑿開，把小狐狸抱了出來。大狐狸圍上來舔了舔牠，其中一隻跑開，叼回來一串結著霜的雪梨，放在你腳邊。（${IN('shuangli')} ×4、名聲 +60）`; } },
        { text: '生一堆火，把冰烤化', fn: () => { x.item('shuangli', 2); x.stamina(-10); return `火烤了很久，冰才化開一角，小狐狸自己掙了出來，一溜煙跑回狐群裡。湖邊的雪梨樹下落了幾顆梨，你撿了起來。（${IN('shuangli')} ×2、體力 -10）`; } },
      ] }) },
    e89_y: { once: true, make: (x) => ({
      title: '卡住的蜂后', text: '蜂房正中間有一隻銅做的大蜂后，翅膀卡在兩個齒輪中間動不了。牠一停下來，四周的銅蜂只會繞著飛，誰也不回巢釀蜜。',
      choices: [
        { text: '看準空檔把翅膀撥出來（身法 ≥ 650）', req: () => x.attr('speed') >= 65, reqText: '需要身法 ≥ 650 的人同行', fn: () => { x.item('tiangongmi', 4); x.exp(150); return `你們看準齒輪轉開的那一下，把卡住的翅膀撥了出來。蜂后抖了抖翅膀，整座蜂房又嗡嗡地動了起來，銅蜂一隻接一隻回巢，還分了你們滿滿一罐蜜。（${IN('tiangongmi')} ×4、經驗 +150）`; } },
        { text: '趁銅蜂不在，取一點蜜就走', fn: () => { x.item('tiangongmi', 2); return `你們從最邊上的蜂格取了一點蜜，銅蜂繞著你們飛了兩圈，沒有追上來。（${IN('tiangongmi')} ×2）`; } },
      ] }) },
    e89_j: { once: true, make: (x) => ({
      title: '竹根裡的斷劍', text: '山谷中間有一叢特別粗的竹子，竹根纏著一柄斷劍，劍身已經跟竹根長在一起了。四周的竹筍全都朝著那柄劍長。',
      choices: [
        { text: '把斷劍拔出來', fn: () => { x.exp(120); const t = x.treasure(); return `你握住劍柄用力一拔，竹根鬆開了。整片竹林嘩地響了一聲，像是有人鬆了一口氣。劍身底下壓著${t}。（經驗 +120）`; } },
        { text: '不動那柄劍，在旁邊挖幾根筍', fn: () => { x.item('jianshun', 3); return `你沒有動那柄劍，只在旁邊挖了幾根筍。筍殼一剝開，筍肉白得像玉。（${IN('jianshun')} ×3）`; } },
      ] }) },
    e89_x: { once: true, make: (x) => ({
      title: '掉進水裡的星星', text: '淺灘裡掉了一顆小星星，一閃一閃地沉在水底。銀魚圍著它打轉，好像把它當成了月亮。',
      choices: [
        { text: '把星星撈起來，丟回天上', fn: () => { x.exp(150); const n = po(20); return `星星離開水面的時候還在滴水。你用力往上一丟，它慢慢飛回天河，在一個空著的地方亮了起來。（經驗 +150${n ? `、魄 +${n}` : ''}）`; } },
        { text: '趁銀魚圍著星星，撈幾條魚', fn: () => { x.item('yinyu', 3); return `銀魚的眼睛都盯著星星，你們一撈就是一網。（${IN('yinyu')} ×3）`; } },
      ] }) },
    e89_h: { once: true, make: (x) => ({
      title: '凱旋再開', text: '地窖裡排著幾十罈酒，每一罈的泥封上都寫著同樣四個字：「凱旋再開」。最前面那一罈的封泥裂了一道縫，聞得到很淡的酒香。',
      choices: [
        { text: '打開裂了的那一罈', fn: () => { x.item('kaixuan', 2); x.stamina(20); return `封泥一揭開，酒香一下子飄滿了整個地窖。放了這麼多年，酒不但沒壞，反而又醇又厚。大家各喝了一小口，身子都暖了起來。（${IN('kaixuan')} ×2、體力 +20）`; } },
        { text: '把裂縫重新封好', fn: () => { x.rep(100); x.exp(120); return '你找來一點濕泥，把裂縫仔細抹平。這些酒是要等仗打完了才開的，就讓它們再等一等。（名聲 +100、經驗 +120）'; } },
      ] }) },
    e89_w: { once: true, make: (x) => ({
      title: '玉鶴的花盆', text: '苑子角落有一隻老玉鶴，嘴裡叼著一個裂開的花盆，盆裡的瓊花快要枯了。牠看見你們沒有飛走，只是把花盆往你們這邊推了推。',
      choices: [
        { text: '幫牠把花種回土裡', fn: () => { x.item('qionghua', 2); x.aff(3); return `你們找了一塊曬得到光的地方，把瓊花連根種下，又澆了點水。老玉鶴低頭看了很久，叼來兩朵剛開的瓊花送給你們。（${IN('qionghua')} ×2、同行夥伴好感 +3）`; } },
        { text: '種好花，再跟牠討幾朵（口才 ≥ 700）', req: () => x.attr('charm') >= 70, reqText: '需要口才 ≥ 700 的人同行', fn: () => { x.item('qionghua', 4); x.aff(3); return `種好花以後，你蹲下來跟老玉鶴說，這花帶回去能做成點心，給客棧的客人嚐嚐。牠歪著頭聽完，領你們走到苑子深處，那裡的瓊花開得正好。（${IN('qionghua')} ×4、同行夥伴好感 +3）`; } },
      ] }) },
    e89_gx: { once: true, make: (x) => ({
      title: '溝底的鐵錨', text: '海溝底下卡著一支巨大的鐵錨，錨鏈往上伸，一直伸到看不見的地方。錨爪底下壓著一個生了鏽的鐵箱，四周趴滿了黑亮的海參。',
      choices: [
        { text: '把鐵錨抬起來（體魄 ≥ 700）', req: () => x.attr('str') >= 70, reqText: '需要體魄 ≥ 700 的人同行', fn: () => { x.money(2500); x.exp(150); const c = x.curio(null, true); return `你們一起扛住錨爪，慢慢把它抬了起來。鐵箱裡是一整箱泡過海水的銅錢，還有一件古玩「${c}」。（2500 文、經驗 +150）`; } },
        { text: '撿錨爪旁邊的海參', fn: () => { x.item('tieshen', 3); return `海參黑得發亮，抓在手裡硬得像鐵塊，要泡過水才會軟下來。（${IN('tieshen')} ×3）`; } },
      ] }) },
    e89_jy: { once: true, make: (x) => ({
      title: '兩只茶杯', text: '白樹林中間有一張石桌，桌上擺著一把茶壺和兩只茶杯，一只倒滿了茶，一只空著。茶還冒著熱氣，四周卻看不到半個人。',
      choices: [
        { text: '坐下來喝那杯茶', fn: () => { x.stamina(30); x.exp(100); x.item('baiguo', 1); return `茶的味道很淡，喝下去卻覺得整個人都輕了。放下杯子的時候，桌上多了一顆白果。（體力 +30、經驗 +100、${IN('baiguo')} ×1）`; } },
        { text: '把空著的那只杯子倒滿', fn: () => { x.item('baiguo', 3); const n = po(20); return `你提起茶壺，把空杯倒滿。茶剛倒滿，林子裡的白果就落了一地，好像有人終於等到了想等的人。（${IN('baiguo')} ×3${n ? `、魄 +${n}` : ''}）`; } },
      ] }) },
    // 十層共用
    e89_hearth: { floors: Object.values(DEEP89.A).map(A => A.f.id), weight: 5, make: (x) => {
      const a = DEEP89.FID[x.floor && x.floor.id], ing = a ? DEEP89.A[a].ing : null;
      return {
        title: '深處的灶', text: '岩壁下有一座用石頭疊起來的小灶，灶裡還有沒燒完的柴，旁邊倒扣著一口鐵鍋。看得出來很久以前，有人在這麼深的地方煮過飯。',
        choices: [
          { text: '生火煮點熱的', fn: () => { x.stamina(30); x.aff(2); return '火一升起來，大家都圍了過來。熱湯下肚，連說話的聲音都大了起來。（體力 +30、同行夥伴好感 +2）'; } },
          { text: '翻翻鐵鍋底下', fn: () => {
            if (ing) { x.item(ing, 2); return `鍋底下壓著一個油紙包，裡面是曬乾的${IN(ing)}，還沒有壞。（${IN(ing)} ×2）`; }
            const t = x.treasure(); return `鍋底下壓著一個油紙包，裡面是${t}。`;
          } },
        ],
      };
    } },
  });
})();

// ---------- 接進遊戲 ----------
(function () {
  // 三周目：深層、地盤接上以後，再把新樓層插在兩層中間
  if (typeof Heaven !== 'undefined' && Heaven.sync) {
    const hs0 = Heaven.sync;
    Heaven.sync = function () { const w = hs0.apply(this, arguments); try { DEEP89.sync(); } catch (e) { console.warn('v89：接新樓層失敗', e); } return w; };
    try { Heaven.sync(); } catch (e) { }
  }
  // 新遊戲不用轉舊存檔
  if (typeof State !== 'undefined' && State.newGame) {
    const ng0 = State.newGame;
    State.newGame = function () { const g = ng0.apply(this, arguments); if (g && typeof g === 'object') g.f89 = 1; return g; };
  }
  // 同行對話：新樓層沒有初次同行的台詞
  if (typeof Travel52 !== 'undefined' && Travel52.floorKey) {
    const fk0 = Travel52.floorKey;
    Travel52.floorKey = function (areaId, fi) {
      const A = DUNGEONS[areaId], f = A && A.floors && A.floors[fi];
      if (f && DEEP89.FID[f.id]) return null;
      return fk0.apply(this, arguments);
    };
  }
  // 圖鑑的出沒地點會把樓層名字存起來：新樓層的名字照現在的樣子重新填
  if (typeof Bestiary !== 'undefined' && Bestiary.where) {
    const wh0 = Bestiary.where;
    Bestiary.where = function () {
      const L = wh0.apply(this, arguments) || [];
      return L.map(w => {
        const a = w && DEEP89.FID[w.floor];
        return a ? Object.assign({}, w, { name: DEEP89.A[a].f.name }) : w;
      });
    };
  }
})();

// ---------- 圖示：十種食材（16×16，跟 v51 同一套畫法） ----------
(function () {
  if (typeof Icon51 === 'undefined' || !Icon51.ING) return;
  const { poly, leaf, drop, fxGlint } = Icon51;
  Object.assign(Icon51.ING, {
    yanshier: [(P) => {
      // 焰心石耳：一片一片捲起來的暗紅石耳，葉脈裡透著火光
      P.e(8.6, 13.4, 6.2, 5.4, 'a').e(15.6, 11.2, 5.6, 5, 'a').e(12.4, 17, 6.8, 3.8, 'b');
      P.e(9, 13, 3.4, 2.6, 'f', true).e(15.2, 10.8, 2.8, 2.2, 'f', true);
      P.l(5.6, 14.6, 11.6, 11.4, 'y', 0.8, true).l(12.6, 10.4, 17.8, 12.8, 'y', 0.8, true).l(9, 17.6, 16.4, 16.8, 'f', 0.7, true);
      P.d(7.2, 10.6, 'w', 1.4, 1.4);
    }, { a: '#a8301c', b: '#6a1a10' }, fxGlint([[13, 2], [3, 6]], '#ffd070')],
    wanglian: [(P) => {
      // 忘川蓮子：青白的蓮蓬，蓮子一顆一顆冒出頭；旁邊滾著兩顆剝好的
      P.l(12, 14, 13.6, 22, 'G', 1.6);
      P.e(12, 10.4, 8, 5.4, 'a').e(12, 9.6, 7, 4, 'b', true);
      for (const [x, y] of [[8.4, 9.4], [11, 8.4], [13.8, 8.6], [16.2, 9.8], [9.8, 11], [12.6, 10.6], [15, 11.4]]) P.e(x, y, 1.2, 1.1, 'w', true);
      P.e(6, 19.2, 1.9, 1.6, 'w').e(18, 19.6, 1.9, 1.6, 'w');
      P.d(5.4, 18.6, 'W', 0.8, 0.8).d(17.4, 19, 'W', 0.8, 0.8);
    }, { a: '#6aa890', b: '#3e7a64' }, fxGlint([[14, 2]], '#e8fff4')],
    shuangli: [(P) => {
      // 霜華雪梨：淡黃白的梨子，外面一層細霜，梗上一片葉子
      P.e(12, 15.8, 6.6, 6, 'a').e(12, 9.8, 4.2, 4.6, 'a');
      P.l(12, 5.8, 12.8, 2.4, 'n', 1.2);
      leaf(P, 12.8, 4, 17.8, 2.6, 1.6, 'g');
      P.d(8.4, 10.4, 'w', 1.6, 2.2).d(9.4, 15, 'w', 1.2, 1.2).d(14.8, 17.6, 'c', 1, 1).d(15.6, 12.6, 'c', 1, 1).d(10.6, 19.2, 'w', 1, 1);
      P.e(14.6, 18.4, 2.6, 2, 'A', true);
    }, { a: '#e8f0d4' }, fxGlint([[2, 3], [13, 12]], '#ffffff', true)],
    tiangongmi: [(P) => {
      // 天工蜂蜜：銅罐子，罐口嵌著小齒輪，金色的蜜從罐邊流下來
      P.e(12, 15, 7.2, 6.4, 'a');
      P.r(8.4, 6.4, 7.2, 3, 'b');
      P.e(12, 6.2, 4.6, 1.8, 'n');
      poly(P, [[12, 11], [15, 12.6], [15, 15.8], [12, 17.4], [9, 15.8], [9, 12.6]], 'y');
      poly(P, [[12, 12.4], [13.6, 13.3], [13.6, 15.1], [12, 16], [10.4, 15.1], [10.4, 13.3]], 'Y', true);
      for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3; P.d(12 + Math.cos(t) * 2.6 - 0.4, 6.2 + Math.sin(t) * 1.2 - 0.4, 'k', 0.8, 0.8); }
      drop(P, 17.8, 19.4, 1.3, 'y');
      P.d(7, 12.4, 'w', 1.2, 2);
    }, { a: '#c8902c', b: '#8a5a1a' }, fxGlint([[19, 4]], '#fff4b0')],
    jianshun: [(P) => {
      // 劍脊玉筍：尖尖的筍，筍殼青白，中間一道像劍脊的亮線
      P.t(6.6, 21, 17.4, 21, 12.6, 2.2, 'a');
      P.t(6.6, 21, 12.2, 21, 8.8, 9.6, 'b');
      P.t(12, 21, 17.4, 21, 15.6, 10.4, 'b');
      P.l(12.5, 4, 12.3, 19.6, 'w', 0.8, true);
      P.r(6, 20.4, 12, 1.8, 'n');
      P.d(10.8, 7.6, 'w', 1, 1);
    }, { a: '#d8ecdc', b: '#6a9a84' }, fxGlint([[12, 1]], '#ffffff', true)],
    yinyu: [(P) => {
      // 星河銀魚：細長的銀魚，身上有幾點星光
      P.e(10.6, 12.2, 7.6, 3.2, 'a');
      P.t(17.4, 12.2, 22.6, 8.2, 22.4, 16, 'b');
      P.t(9, 9.4, 13, 9.4, 12, 7.2, 'b');
      P.l(4.4, 13.6, 16, 13.4, 'b', 0.6, true);
      P.d(5.6, 11.2, 'k', 1.2, 1.2);
      P.d(9.6, 11.4, 'e', 0.9, 0.9).d(12.6, 12, 'e', 0.9, 0.9).d(15, 11.2, 'e', 0.9, 0.9);
      P.e(8, 19, 3.4, 1.4, 'a').t(11, 19, 13, 17.6, 13, 20.4, 'b');
    }, { a: '#c8d8f4', b: '#6a7ec8' }, fxGlint([[2, 3], [13, 2]], '#fff4b0', true)],
    kaixuan: [(P) => {
      // 凱旋古釀：泥封的老酒罈，罈身貼著紅紙
      P.e(12, 15.2, 7.4, 6.4, 'a');
      P.r(8.6, 6.8, 6.8, 3, 'b');
      P.e(12, 6.4, 4.6, 2, 'n');
      P.r(9.6, 11.2, 4.8, 6.2, 'r');
      P.l(11, 12.6, 13, 12.6, 'y', 0.6, true).l(12, 12.6, 12, 16, 'y', 0.6, true).l(11, 15, 13, 15, 'y', 0.6, true);
      P.d(6.6, 12.4, 'h', 1.2, 2.6);
    }, { a: '#8a5a34', b: '#6a4024' }, fxGlint([[15, 3]], '#ffe8b0')],
    qionghua: [(P) => {
      // 瓊花蕊：八片白花瓣，中間一團淡金色的花蕊
      for (let i = 0; i < 8; i++) {
        const t = i * Math.PI / 4, x = 12 + Math.cos(t) * 5.4, y = 12 + Math.sin(t) * 5.4;
        P.e(x, y, 2.6, 2.6, i % 2 ? 'W' : 'a');
      }
      P.e(12, 12, 3.2, 3.2, 'y').e(12, 12, 1.6, 1.6, 'Y', true);
      P.d(10.6, 10.6, 'e', 1, 1).d(13.4, 13, 'e', 0.8, 0.8);
    }, { a: '#f8f6ee', W: '#e4dcc8' }, fxGlint([[3, 3], [13, 13]], '#fff8c0')],
    tieshen: [(P) => {
      // 玄鐵海參：黑亮的長條，背上一排疙瘩，亮面像打磨過的鐵
      P.l(5, 17, 19.4, 8.6, 'a', 6.2);
      for (const [x, y] of [[6.6, 13.2], [9.4, 11.6], [12.2, 10], [15, 8.4], [17.6, 6.8]]) P.e(x, y, 1.2, 1.1, 'b');
      P.l(6.4, 16, 17.6, 9.4, 'm', 0.8, true);
      P.e(4.6, 17.6, 1.6, 1.4, 'k', true);
    }, { a: '#2c3038', b: '#5a6474' }, fxGlint([[18, 5]], '#e8f0ff')],
    baiguo: [(P) => {
      // 無相白果：兩顆白果，上面一片銀白的扇形葉子
      P.e(8.6, 15, 4.4, 5.4, 'a').e(15.6, 14, 4.2, 5.2, 'a');
      P.l(8.6, 10, 8.6, 20, 'W', 0.6, true).l(15.6, 9.2, 15.6, 18.8, 'W', 0.6, true);
      P.d(6.6, 12.4, 'w', 1, 1.6).d(13.8, 11.4, 'w', 1, 1.6);
      P.t(12, 8.4, 17, 2, 20.6, 6.2, 'm');
      P.l(12, 8.4, 9.6, 4.2, 'm', 0.8);
    }, { a: '#f4f0e2', W: '#c8c2b0' }, fxGlint([[3, 3]], '#ffffff', true)],
  });
})();

// ---------- 圖示：六道新菜（v50 同一套器皿畫法） ----------
(function () {
  if (typeof DishIcon === 'undefined' || !DishIcon.SPECS) return;
  const glint = (pts, col) => (g) => { g.fillStyle = col; for (const [x, y] of pts) g.fillRect(x, y, 1, 1); };
  const steam = (g) => { g.fillStyle = 'rgba(255,255,255,0.78)'; for (const x of [5, 10]) { g.fillRect(x, 1, 1, 1); g.fillRect(x + 1, 2, 1, 1); g.fillRect(x, 3, 1, 1); } };
  Object.assign(DishIcon.SPECS, {
    // 霜梨蓮子羹：青瓷碗，白蓮子、淡黃的梨塊和紅棗
    wangliansoup: ['congee', { v: '#a8d0bc', u: '#e4f4ec', a: '#f6eedc' }, (P) => {
      P.d(8, 11, 'w', 1.6, 1.4).d(11.4, 10.2, 'w', 1.6, 1.4).d(14.6, 11.2, 'w', 1.6, 1.4).d(9.8, 12.4, 'Y', 1.8, 1.2).d(13, 12.6, 'Y', 1.8, 1.2).d(12.6, 9.4, 'r', 1.2, 1);
    }, steam],
    // 銀魚炒蛋：金黃的炒蛋裡夾著一條條銀魚
    yinyuegg: ['omelet', { v: '#c8b898', u: '#8a7858', a: '#f4d050', b: '#c8d8f4' }, (P) => {
      P.l(8, 10.4, 11.4, 9.8, 'b', 0.8, true).l(12.6, 11.6, 16, 11, 'b', 0.8, true).l(9.4, 12.4, 12, 12.6, 'b', 0.8, true);
    }, glint([[14, 2]], '#fff4b0')],
    // 焰耳醉雞：切好的醉雞淋著酒汁，旁邊幾片暗紅的石耳
    kaixuanchicken: ['slicedMeat', { v: '#8a5a34', u: '#d8b888', a: '#f8e8c4', b: '#fff4d8' }, (P) => {
      P.d(15.4, 8.4, 'R', 1.6, 1.4).d(8.8, 9.4, 'R', 1.4, 1.2).d(14.6, 12, 'R', 1.4, 1.1).d(12.4, 12.6, 'y', 2, 0.8);
    }, glint([[13, 2], [4, 3]], '#ffd070')],
    // 瓊花蜜糕：花形的白糕，淋了一圈金色的蜜
    qionghuacake: ['flowerPastry', { v: '#c8c0dc', u: '#f4f0fc', a: '#fff6e4', c: '#f0c860' }, (P) => {
      P.l(7.6, 9.6, 10.4, 12.4, 'y', 0.7, true).l(13.6, 12.4, 16.4, 9.6, 'y', 0.7, true).d(12, 13.4, 'Y', 1.2, 0.8);
    }, glint([[2, 2], [14, 1]], '#fff8c0')],
    // 玉筍燒海參：黑砂鍋，黑亮的海參、白玉似的筍塊和火腿
    tieshenstew: ['clayPot', { v: '#3a3440', u: '#8a8094', a: '#5a5664', b: '#e8f0ff' }, (P) => {
      P.l(8, 11, 12, 9.6, 'k', 1.4, true).t(12.6, 11.8, 15, 11.8, 13.6, 8.8, 'w').d(15.6, 11.6, 'k', 1.6, 1).d(10, 12, 'P', 1.6, 1);
    }, steam],
    // 無相白果粥：白瓷碗，白粥上幾顆淡黃的白果
    baiguocongee: ['congee', { v: '#f4f2ea', u: '#c8c4d4', a: '#faf6ec' }, (P) => {
      P.e(8.6, 10.8, 1.6, 1.2, 'y').e(12, 10, 1.6, 1.2, 'y').e(15, 11, 1.6, 1.2, 'y').d(10.6, 12, 'g', 1, 0.8);
    }, steam],
  });
})();
