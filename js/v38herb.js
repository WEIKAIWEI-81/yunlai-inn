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
    market: { 0: [it('gancao', 0.2), it('bohe', 0.15)] },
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
  const ri0 = State.rareIds;
  State.rareIds = function () { return ri0.apply(this, arguments).filter(k => !isHerb(k)); };
  // 行商原本的三樣珍稀食材不受影響，另外帶一樣藥材（不是每次）
  const rm0 = State.rollMarket;
  State.rollMarket = function () {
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
  };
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
  const mg0 = State.migrate;
  State.migrate = function (g) {
    const out = mg0.apply(this, arguments);
    try { if (g && g.herbs) { g.stock = g.stock || {}; for (const k in g.herbs) if (g.herbs[k] > 0) g.stock[k] = (g.stock[k] || 0) + g.herbs[k]; delete g.herbs; } } catch (e) { }
    return out;
  };
})();
