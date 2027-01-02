// 用途：夜探資料，祕境樓層、妖物、探索技能、事件
// ============================================================
//  夜間探索資料：地區、樓層、怪物、技能、事件、場景背景
// ============================================================

// ---------------- 角色的探索技能 ----------------
// type: heal 回復體力｜atk 物理｜mag 術法｜guard 護體
const EX_ROLES = {
  player: { skill: { name: '野炊', type: 'heal', base: 14, k: 'cook', mul: 0.3, once: true, desc: '就地煮一鍋熱湯，回復生命（每場一次）' }, passive: '', tags: [] },
  lian:   { skill: { name: '藥膳', type: 'heal', base: 20, k: 'cook', mul: 0.4, once: true, desc: '回復大量生命（每場一次）' }, passive: '隨身點心：每場戰鬥後回復生命 4', tags: ['cook'] },
  qing:   { skill: { name: '青嵐劍訣', type: 'atk', mul: 1.8, crit: true, cost: 6, desc: '攻擊 ×1.8，必定會心' }, passive: '警覺：遭到埋伏的機率減半', tags: ['agile'] },
  mo:     { skill: { name: '符墨', type: 'mag', mul: 2, vs: { undead: 1.5, spirit: 1.5 }, cost: 6, desc: '術法 ×2，對殭屍鬼魂再 ×1.5' }, passive: '博聞強記：經驗 +15%', tags: ['scholar'] },
  miao:   { skill: { name: '藤蔓纏繞', type: 'mag', mul: 1.2, stun: true, cost: 5, desc: '術法 ×1.2，敵人下回合無法行動' }, passive: '草木知音：採集食材更多', tags: ['herb'] },
  shan:   { skill: { name: '金鐘罩', type: 'guard', cost: 4, desc: '本回合受到傷害 -55%（堅守時 -60%），並反擊' }, passive: '腳力：移動消耗體力 -15%', tags: ['strong'] },
  jiu:    { skill: { name: '狐火', type: 'mag', mul: 2.6, cost: 8, desc: '術法 ×2.6' }, passive: '狐仙之眼：找到寶物的機率 ×1.5', tags: ['spirit'] },
  tie:    { skill: { name: '破甲錘', type: 'atk', mul: 1.4, broken: true, cost: 6, desc: '攻擊 ×1.4，擊碎敵人的防禦' }, passive: '礦脈直覺：石材 ×1.5', tags: ['strong', 'smith'] },
  xuan:   { skill: { name: '五雷正法', type: 'mag', mul: 2, vs: { undead: 2, spirit: 2 }, cost: 7, desc: '術法 ×2，對殭屍鬼魂再 ×2' }, passive: '鎮邪：受到妖邪的傷害 -20%', tags: ['exorcist'] },
};
const TAG_NAMES = { beast: '野獸', undead: '殭屍', spirit: '鬼魅', stone: '岩石', plant: '草木', aquatic: '水棲' };

// ---------------- 怪物貼圖（16×16，面向左） ----------------
const ENEMY_SPR = {
  rat: [
    '................', '................', '................', '................',
    '.....oo..oo.....', '....oaao.oao....', '...oaaaaoaao....', '..oaaaaaaaaoo...',
    '.oeaaaaaaaaaao..', 'oaaaaaaaaaaaaao.', 'oaawaaaaaaaaabo.', '.oooaaaaaaaabbo.',
    '...obbaobbaoooo.', '...oo.oo..oo..oo', '..............o.', '................'],
  bat: [
    '................', '................', '..o..........o..', '.oao..o..o..oao.',
    '.oaaooaooaooaao.', 'oaaaaaaaaaaaaaao', 'oaaboaeaaeaobaao', 'oab.oaaaaaao.bao',
    'ob...oawwao...bo', 'o.....oaao.....o', '.......oo.......', '................',
    '................', '................', '................', '................'],
  bug: [
    '................', '................', '................', '.o..........o...',
    '..o.oooooo.o....', '...occaaaao.....', '..ocaaaaaaao....', '.oeaaabaaabao...',
    'oaaaaabaaabaaoo.', 'oaaaaabaaabaaoco', '.oaaaabaaabaoco.', '..oooooooooooo..',
    '.o.o..o..o..o.o.', 'o..o..o..o..o..o', '................', '................'],
  lizard: [
    '................', '................', '................', '................',
    '................', '..oooo..........', '.oeaaao.........', 'oaaaaaaooooo....',
    'owwaaaaaaaaaoo..', '.oooaaaaaaaaaaoo', '...oaaobbaaao.oo', '...oao.oao.oao..',
    '...oo..oo..oo...', '................', '................', '................'],
  golem: [
    '.....oooooo.....', '....oaaaaaao....', '....oaeaaeao....', '....oaaaaaao....',
    '..ooooaaaaoooo..', '.oaaoabbbbaoaao.', '.oaaobccccboaao.', 'oaaaobccccboaaao',
    'oaaoobbbbbbooaao', 'oaao.obbbbo.oaao', '.oo..oaaaao..oo.', '....oaao.oaao...',
    '....oaao.oaao...', '...oaaao.oaaao..', '...ooooo.ooooo..', '................'],
  wisp: [
    '................', '.......o........', '......oco.......', '.....occo.......',
    '....occcco......', '....ocacco.o....', '...occaaccoco...', '...ocaaaacco....',
    '..ocaaaaaacco...', '..oaaeaaeaaco...', '..oaaaaaaaaao...', '..oaaaawaaaao...',
    '...oaaaaaaao....', '....oaaaaao.....', '.....ooooo......', '................'],
  dog: [
    '................', '................', '................', '..o.o...........',
    '.oaoao..........', '.oaaaao.........', 'oeaaaaaoooooo.o.', 'oaaaaaaaaaaaaoao',
    'owwoaaaaaaaaaao.', '.oo.oaaaaaaaao..', '....oaabbbaaao..', '....oao.oao.oao.',
    '....oao.oao.oao.', '....oo..oo..oo..', '................', '................'],
  plant: [
    '................', '...o.ooo..o.....', '..oao.ao.oao....', '..oaaoaaoaao....',
    '...oaaaaaao.....', '....oaaaao......', '...obbbbbbo.....', '..obeebbeebo....',
    '..obbbbbbbbo....', '..obbwwwwbbo....', '...obbbbbbo.....', '.ooobbbbbbooo...',
    'oaao.obbo.oaao..', '.o..oobboo..o...', '...oaaooaao.....', '...ooo..ooo.....'],
  bird: [
    '................', '...o........o...', '...oo......oo...', '...oaoooooooao..',
    '..oaaaaaaaaaaao.', '..oacceaacceao..', '..oaccwaaccwao..', '..oaaaayyaaaao..',
    '.oaabaaaaaabaao.', 'oaabaawwwwabaao.', 'oabaaawwwwaabao.', '.oo.oaaaaaao.oo.',
    '.....oyo.oyo....', '....oyyo.oyyo...', '................', '................'],
  zombie: [
    '.....oooooo.....', '....ohhhhhho....', '...oohhhhhhoo...', '....osstssso....',
    '....oestesso....', '....osstssso....', '.....osssso.....', 'ooooorrrrrrro...',
    'ossrrrrrrrrro...', 'ooooorrrrrrro...', '.....orrRrrro...', '.....orrRrrro...',
    '.....orrRrrro...', '.....orrorrro...', '.....obbobbbo...', '.....oooooooo...'],
  skeleton: [
    '.....oooooo.....', '....owwwwwwo....', '....oeewweeo....', '....owwwwwwo....',
    '.....owowowo....', '......oooo......', '....ooowwooo....', '...owo.ww.owo...',
    '..owo.owwo.owo..', '..oo..owwo..oo..', '......owwo......', '.....owoowo.....',
    '.....owo.owo....', '....owo...owo...', '....oo.....oo...', '................'],
  ghost: [
    '.....oooooo.....', '....ohhhhhho....', '...ohhwwwwhho...', '...ohwewwewho...',
    '...ohwwwwwwho...', '...ohhwrrwhho...', '..ohhaaaaaahho..', '..ohaaaaaaaaho..',
    '.ohaaaaaaaaaaho.', '.ohaabaaaabaaho.', '.oaaabaaaabaaao.', '..oaaaaaaaaaao..',
    '..oaaoaaaoaaao..', '...oao.oao.oo...', '....o...o.......', '................'],
  soldier: [
    '......oooo....o.', '.....oaaaao..oyo', '....oaaaaaao..o.', '....oaeaaeao..o.',
    '....oaaaaaao..o.', '...ooobbbbooo.o.', '..oaaobbbboaaoo.', '..oaaobccboaaoo.',
    '..oaaobbbboaao.o', '...ooobbbbooo..o', '.....obbbbo....o', '.....oboobo....o',
    '.....obo.obo...o', '....oaao.oaao..o', '....oooo.oooo...', '................'],
  fox: [
    '................', '................', '..o..o..........', '.oao.oao........',
    '.oaaoaao........', 'oaeaaaao........', 'owaaaaaao.....oo', '.oooaaaaaoooooao',
    '...oaaaaaaaaaoao', '...owwaaaaaaaao.', '....oaaaaaaaao..', '....oao.oaooao..',
    '....oao.oao.oao.', '....oo..oo..oo..', '................', '................'],
  tanuki: [
    '................', '....oo....oo....', '...oaao..oaao...', '...oaaaooaaao...',
    '..oaaaaaaaaaao..', '..obbwbaabwbbo..', '..obebwaawbebo..', '..oaaaaooaaaao..',
    '...oaaawwaaao...', '..oaaawwwwaaaooo', '.oaaawwwwwwaaoao', '.oaaawwwwwwaaobo',
    '..oaaaaaaaaaaoao', '...oaao..oaaoo..', '...ooo....ooo...', '................'],
};

// ---------------- 怪物 ----------------
// L：等級（決定血量、攻擊、經驗）；hp / atk / def：倍率；drop：[食材, 機率]
const ENEMIES = {
  // —— 礦坑 ——
  rat:       { name: '山鼠',     spr: 'rat',    L: 1,  tags: ['beast'], drop: ['radish', 0.2], pal: { o: '#2a1a14', a: '#8a7a6a', b: '#5a4a3a', e: '#f04040', w: '#f0f0e0' } },
  bat:       { name: '礦坑蝙蝠', spr: 'bat',    L: 6,  tags: ['beast'], pal: { o: '#1a1020', a: '#5a4a6a', b: '#3a2a48', e: '#ff5050', w: '#f0f0f0' } },
  beetle:    { name: '石甲蟲',   spr: 'bug',    L: 16,  tags: ['beast', 'stone'], def: 1.6, pal: { o: '#1a1a1a', a: '#6a6a7a', b: '#3a3a4a', c: '#a8a8b8', e: '#f0d040' } },
  lizard:    { name: '熒光菌妖', spr: 'lizard', L: 27,  tags: ['plant'], drop: ['fish', 0.2], mood: 'mushroom', pal: { o: '#0a1a18', a: '#3a9a8a', b: '#1e4a48', k: '#d8cfb0', e: '#f0ff80', w: '#c8fff0', q: '#80ffd0', m: '#1a0a10', g: '#a89a78', n: '#123c36', v: '#5af0c0' } },   // v119：原本是穴居蜥（地脈蜥），畫法用植物（MON_FORM），spr 留著是為了速度不變
  cavelizard: { name: '地脈蜥', spr: 'lizard', L: 27,  tags: ['beast'], drop: ['fish', 0.2], pal: { o: '#102010', a: '#5a8a5a', b: '#3a5a3a', e: '#f0e040', w: '#e8f0d0' } },   // v126：v119 把原本的地脈蜥（lizard）改成熒光菌妖以後，赤鱗蜥王沒有同類可叫；加回一般的蜥蜴（新代號，顏色照 v119 以前）
  cavelord:  { name: '穴蜥王',   spr: 'lizard', L: 32,  tags: ['beast'], hp: 1.2, pal: { o: '#200a0a', a: '#9a3a2a', b: '#6a2018', e: '#ffe040', w: '#f0e0c0' } },
  crystalgolem: { name: '晶石傀儡', spr: 'golem', L: 42, tags: ['stone'], def: 1.5, pal: { o: '#1a1428', a: '#6a5a8a', b: '#4a3a68', c: '#80f0ff', e: '#80f0ff' } },
  scorpion:  { name: '毒晶蠍',   spr: 'bug',    L: 47, tags: ['beast'], atk: 1.15, pal: { o: '#1a0a20', a: '#8a3aa0', b: '#5a2070', c: '#e080ff', e: '#80ff80' } },
  lavalizard:{ name: '火蜥蜴',   spr: 'lizard', L: 58, tags: ['beast', 'fire'], drop: ['firepepper', 0.15], pal: { o: '#2a0a00', a: '#e0602a', b: '#a03a10', e: '#ffff60', w: '#ffe0a0' } },
  emberling: { name: '炎魂',     spr: 'wisp',   L: 63, tags: ['spirit', 'fire'], pal: { o: '#3a1000', a: '#ff8a2a', c: '#fff060', e: '#3a1000', w: '#ffffff' } },
  lavagolem: { name: '熔岩石魔', spr: 'golem',  L: 63, tags: ['stone', 'fire'], boss: true, mech: 'armor', pal: { o: '#1a0800', a: '#3a2a2a', b: '#2a1a1a', c: '#ff7a1a', e: '#ffd040' },
    reward: (x) => {
      x.giveTool('firecore'); x.stone(30); x.rep(60);
      return ['熔岩石魔胸口的火一炸，整個身子轟的一聲垮了下來。石縫裡的火光一條一條熄滅，只剩下一大堆焦黑的石頭。', '石堆中間，有一團赤紅的火心還在跳。拿回去生火，灶火一定很旺。', '（獲得道具「赤炎火心爐」、石材 +30、名聲 +60）'];
    } },
  // —— 古墓 ——
  wisp:      { name: '遊魂',     spr: 'wisp',   L: 6,  tags: ['spirit'], pal: { o: '#1a2a2a', a: '#a8f0d0', c: '#e8fff0', e: '#1a3a2a', w: '#ffffff' } },
  wilddog:   { name: '野狗',     spr: 'dog',    L: 6,  tags: ['beast'], pal: { o: '#2a1a10', a: '#8a6a4a', b: '#5a4030', e: '#f05030', w: '#f0f0e0' } },
  vine:      { name: '樹妖藤',   spr: 'plant',  L: 16,  tags: ['plant'], drop: ['mushroom', 0.3], pal: { o: '#0a1a0a', a: '#4a8a3a', b: '#5a4030', e: '#ff4040', w: '#f0e0c0' } },
  owl:       { name: '夜梟妖',   spr: 'bird',   L: 22,  tags: ['beast', 'spirit'], pal: { o: '#1a1410', a: '#7a6050', b: '#5a4030', c: '#e8d8a0', e: '#1a1010', w: '#f0e8d0', y: '#f0b030' } },
  zombie:    { name: '殭屍',     spr: 'zombie', L: 27,  tags: ['undead'], pal: { o: '#101018', h: '#2a2a3a', s: '#9ab0a0', t: '#f0d040', e: '#e02020', r: '#3a4a6a', R: '#2a3450', b: '#1a1a20' } },
  ghostfire: { name: '鬼火',     spr: 'wisp',   L: 27,  tags: ['spirit'], pal: { o: '#0a1a28', a: '#5ab0f0', c: '#c8f0ff', e: '#0a1a28', w: '#ffffff' } },
  skeleton:  { name: '白骨精兵', spr: 'skeleton', L: 32, tags: ['undead'], pal: { o: '#1a1a1a', w: '#e8e4d8', e: '#c02020' } },
  ghoul:     { name: '腐屍犬',   spr: 'dog',    L: 37,  tags: ['undead', 'beast'], pal: { o: '#101810', a: '#6a7a5a', b: '#4a5440', e: '#ff3030', w: '#e0e0c0' } },
  wraith:    { name: '怨靈',     spr: 'ghost',  L: 42,  tags: ['spirit'], pal: { o: '#100810', h: '#1a1018', w: '#e8e8f0', e: '#c00020', r: '#a01020', a: '#d8d8e8', b: '#a8a8c0' } },
  horde:     { name: '屍群',     spr: 'zombie', L: 42,  tags: ['undead'], hp: 1.3, pal: { o: '#101010', h: '#3a2a2a', s: '#8aa080', t: '#e0c040', e: '#ff2020', r: '#5a3a3a', R: '#3a2828', b: '#1a1a1a' } },
  tombguard: { name: '陵墓石衛', spr: 'soldier', L: 53, tags: ['stone'], def: 1.4, pal: { o: '#1a1a1a', a: '#8a8a80', b: '#6a6a60', c: '#c0a050', e: '#40f0a0', y: '#c8c8c0' } },
  boneknight:{ name: '白骨將',   spr: 'skeleton', L: 58, tags: ['undead'], atk: 1.1, pal: { o: '#1a1408', w: '#f0d890', e: '#40e0ff' } },
  zgeneral:  { name: '殭屍將',   spr: 'zombie', L: 68, tags: ['undead'], hp: 1.1, pal: { o: '#100808', h: '#6a1a1a', s: '#a8b0a0', t: '#f0d040', e: '#ff2020', r: '#7a6a3a', R: '#5a4a28', b: '#2a2010' } },
  zombieking:{ name: '殭屍王',   spr: 'zombie', L: 78, tags: ['undead'], boss: true, mech: 'regen', pal: { o: '#0a0808', h: '#d0a030', s: '#90a898', t: '#ff4020', e: '#ff1010', r: '#8a1a1a', R: '#5a1010', b: '#d0a030' },
    reward: (x) => {
      x.giveTool('generalsaber'); x.item('ginseng', 2); x.rep(100);   // v53：虎符改成「照難度隨機一件古玩」（v52loot.js）
      return ['殭屍王仰頭長嘯一聲，身上破爛的鎧甲一片一片剝落，還沒落地就化成了塵土。', '青銅棺裡躺著一柄將軍佩刀。', '等這件事傳回桃溪鎮，茶館裡大概就要開始講「少掌櫃夜闖將軍陵」了。', '（獲得道具「將軍佩刀」、千年人參 ×2、名聲 +100）'];
    } },
  // —— 狐林 ——
  tanuki:    { name: '狸貓精',   spr: 'tanuki', L: 32,  tags: ['beast', 'spirit'], drop: ['peach', 0.3], pal: { o: '#1a1008', a: '#8a6a40', b: '#3a2a1a', e: '#f0e040', w: '#f0e8d8' } },
  wildfox:   { name: '迷魂菇',   spr: 'fox',    L: 37,  tags: ['plant'], mood: 'mushroom', pal: { o: '#1a0a24', a: '#9a4ad0', b: '#4a1a70', k: '#e8dcc8', e: '#ffe060', w: '#f8eaff', q: '#d8b0ff', m: '#2a0a20', g: '#b8a898', v: '#ff80e0' } },   // v119：原本是野狐（山野靈狐）
  bamboospirit: { name: '竹精',  spr: 'plant',  L: 42,  tags: ['plant', 'spirit'], drop: ['bamboo', 0.4], pal: { o: '#0a1a08', a: '#8ac050', b: '#5a9a3a', e: '#f0f060', w: '#e8f8d0' } },
  mist:      { name: '霧妖',     spr: 'ghost',  L: 47, tags: ['spirit'], pal: { o: '#4a5058', h: '#a8b0b8', w: '#f0f4f8', e: '#3a4a8a', r: '#6a7a9a', a: '#d8e0e8', b: '#b8c0c8' } },
  foxfire:   { name: '狐火',     spr: 'wisp',   L: 53, tags: ['spirit', 'fire'], pal: { o: '#08103a', a: '#5a7aff', c: '#c0d8ff', e: '#08103a', w: '#ffffff' } },
  redfox:    { name: '赤狐妖',   spr: 'fox',    L: 58, tags: ['beast', 'spirit'], atk: 1.1, pal: { o: '#2a0808', a: '#d03a2a', e: '#ffe060', w: '#ffe0d0' } },
  foxguard:  { name: '妖狐衛',   spr: 'fox',    L: 63, tags: ['spirit'], def: 1.3, pal: { o: '#20183a', a: '#e8e4f8', e: '#a040ff', w: '#c8a8ff' } },
  phantom:   { name: '幻影',     spr: 'ghost',  L: 68, tags: ['spirit'], atk: 1.1, pal: { o: '#1a0828', h: '#4a2a6a', w: '#e8d8f8', e: '#ff60ff', r: '#8a3aa0', a: '#a87ad0', b: '#7a50a8' } },
  blackfox:  { name: '玄尾妖狐', spr: 'fox',    L: 84, tags: ['spirit'], boss: true, mech: 'evade', pal: { o: '#08040e', a: '#2a2038', e: '#ff3060', w: '#a060ff' },
    reward: (x) => {
      x.giveTool('foxbell'); x.rep(120);   // v53：夜明珠改成「照難度隨機一件古玩」（v52loot.js）
      const r = x.recipe(5, '仙膳');
      return ['玄尾妖狐的尾巴一條一條散開，化成一縷黑煙，風一吹就散了。', '祭壇上的古樹晃了晃，一只銀鈴「叮」的一聲，掉進你手心裡。', `（獲得道具「青丘狐仙鈴」、名聲 +120${r ? `，學會仙膳「${r}」` : ''}）`];
    } },
};
const EX_BOSS = { hp: 5.5, atk: 1.6, def: 1.2, exp: 6 };
// v7：一般妖物更耐打、更痛，單靠一個人很難輕鬆打發
const EX_NORMAL = { hp: 1.6, atk: 1.05, def: 1.1, exp: 1.3 };
// 打倒怪物、頭目拿到的經驗乘多少（作者 2026-12-31 訂）：看第幾輪、和那個人自己的等級。等級落後的夥伴在第二輪起會追得比較快
//   每一段 [幾級起, 到幾級, 起點倍率, 終點倍率]，中間照比例；第四輪以後都看最後一列
//   夜探在 explore.js 的 giveExp（battle-02 的 v25balance 標出哪一筆是打倒怪物的），白天的冒險隊在 inn-01 的 Delve.resolve 和 battle-07。比武、事件、首次抵達、採集不乘
const MON_EXP = {
  1: [[1, 100, 0.8, 0.6]],
  2: [[1, 100, 1.1, 1.1], [101, 140, 0.9, 0.8]],
  3: [[1, 100, 1.2, 1.2], [101, 140, 1.1, 1.1], [141, 180, 0.8, 0.7]],
  4: [[1, 100, 1.3, 1.3], [101, 140, 1.2, 1.2], [141, 180, 1.1, 1.1], [181, 200, 0.85, 0.85]],
};
const MON_EXP_ALL = 0.87;      // v245（作者 2027-01-01：加了隱藏祕境，打怪、打王的經驗再降 10～15%）：上面整張表一起乘
const monExp = (lv) => {
  const T = MON_EXP[Math.max(1, Math.min(4, (typeof G !== 'undefined' && G && G.cycle) || 1))], [a, b, x, y] = T.find((r) => lv <= r[1]) || T[T.length - 1];
  return (x + (y - x) * U.clamp((lv - a) / (b - a), 0, 1)) * MON_EXP_ALL;
};
const BOSS_HEAVY = 3.5;        // 頭目蓄力重擊的倍率
const BOSS_POTIONS = 5;      // 比武最多用幾次藥品（v122 起其他頭目戰看下面那一行）；2026-12-22 作者定比武用三到五個藥，3 → 5
const BOSS_POTIONS_HUNT = 5; // v122（2026-12-16 使用者決定）：比武以外的頭目戰最多用幾次藥品（原本 3）；用 Explore.potCap 算；v161 起普通戰鬥也算
const BOSS_LATE = 12;        // 頭目戰拖過這個回合後，每回合攻擊力再 +10%（久戰狂暴）；比武用這個
const BOSS_LATE_HUNT = 18;   // v121（2026-12-16）：比武以外的頭目戰。頭目生命 ×1.5（BOSS117.HP）以後戰鬥跟著拉長，狂暴也晚一半才開始
const BOSS_FURY = 30;        // v121（2026-12-16 使用者決定）：比武以外的頭目戰打完這一回合還沒倒，頭目喊「別再浪費時間了！」，之後攻擊 ×BOSS_FURY_ATK、每回合出手兩次
const BOSS_FURY_ATK = 1.5;
const BOSS_TWIN = { sisui: { 2: 0.5, 3: 0.7 }, shisuilong: { 2: 0.5, 3: 0.7 } };   // v124（2026-12-16 使用者決定）：這幾隻頭目進第二階段以後，每回合有機會多出手一次（{ 第幾階段: 機會 }，第三階段以後用 3）；比武、發狠以後不算（發狠已經一回合兩次）；見 Explore.twinP
const BOSS_TWIN_DMG = { sisui: 0.7, shisuilong: 0.5 };   // v124：多出來的那一次出手，傷害 ×這個｜v125（2026-12-17）：司歲改成 ×0.7（-30%），蝕歲龍維持 ×0.5
const BOSS_ROUND_CAP = 40;   // v121：比武以外的頭目戰打超過這一回合才撤退（發狠以後再給 10 回合）；一般戰鬥和比武是 30
const EX_ELITE = { hp: 1.8, atk: 1.1, def: 1.1, exp: 2.5 };

// ---------------- 地區與樓層 ----------------
// loot：進入樓層時的搜刮表｜special：{ 第幾個探索點: 事件 }｜gate：深入下一層前必須達成的旗標
const EX_AREA_ORDER = ['market', 'river', 'quarry', 'tomb', 'fox'];
const DUNGEONS = {
  // v141（2026-12-18 使用者要求）：原本只有一張「桃溪夜市」，改名「桃溪村內」，分成村口、夜市、碼頭三張圖；
  //   夜市的代號還是 'market'（舊的事件、戀人結局、存檔都對得上），三張圖之間用「走到……」互相往來（explore.js 的 Explore.townGo）
  market: { name: '桃溪村內', icon: 'coin', town: true, gain: '奇遇、奇貨、傳聞、魚蝦', desc: '桃溪村的村口、夜市和碼頭。攤販、船家、各路奇人都有。', floors: [
    { id: 'mk_gate', name: '桃溪村口', lv: 1, cost: 6, nodes: 3, ev: 0.75, desc: '石牌坊底下掛著兩盞燈，驛道從這裡進村。老榕樹下還有幾個睡不著的人在聊天。',
      loot: [{ k: 'rumor', p: 0.3 }, { k: 'item', id: 'tea', p: 0.15, n: [1, 2] }], enemies: [] },
    { id: 'market', name: '桃溪夜市', lv: 1, cost: 6, nodes: 3, ev: 0.85, desc: '人擠著人，走幾步就是一個攤子。賣糖葫蘆的旁邊就是賣烤串的，香味全混在一起。',
      loot: [{ k: 'rumor', p: 0.3 }, { k: 'item', id: 'tea', p: 0.1, n: [1, 2] }, { k: 'item', id: 'sugar', p: 0.2, n: [1, 2] }], enemies: [] },
    { id: 'mk_dock', name: '桃溪碼頭', lv: 1, cost: 6, nodes: 3, ev: 0.75, desc: '夜裡打魚的船陸續靠岸，船頭的漁燈照著木棧道，到處是河水和魚的味道。',
      loot: [{ k: 'item', id: 'fish', p: 0.4, n: [1, 2] }, { k: 'item', id: 'shrimp', p: 0.25, n: [1, 2] }, { k: 'rumor', p: 0.2 }], enemies: [] },
  ] },
  river: { name: '桃溪河畔', icon: 'fish', town: true, gain: '好感大增、魚蝦', desc: '月色下的溪畔，適合散步談心，也能撈些魚蝦。', floors: [
    { id: 'river', name: '桃溪河畔', lv: 1, cost: 6, nodes: 3, ev: 0.45, desc: '溪水潺潺，月亮在水面上碎成一片一片。',
      loot: [{ k: 'item', id: 'fish', p: 0.9, n: [1, 2] }, { k: 'item', id: 'shrimp', p: 0.5, n: [1, 2] }, { k: 'item', id: 'goldcarp', p: 0.05, n: [1, 1] }, { k: 'aff', p: 1, n: [4, 4] }], enemies: [] },
  ] },
  quarry: { name: '後山礦坑', icon: 'stone', month: 1, gain: '石材、水晶、隕鐵', desc: '鎮後的採石場，往下是廢棄多年的礦坑。', floors: [
    { id: 'q1', name: '後山石場', lv: 1, cost: 8, nodes: 3, desc: '荒廢的採石場，月光下堆著不少好石料。', ambush: 0.15,
      loot: [{ k: 'stone', p: 1, n: [2, 4] }, { k: 'item', id: 'honey', p: 0.06, n: [1, 1] }, { k: 'curio', id: 'oldcoin', p: 0.06 }, { k: 'money', p: 0.2, n: [5, 20] }],
      enemies: ['rat', 'bat'], special: { 2: 'q_shed' } },
    { id: 'q2', name: '廢棄礦坑', lv: 11, cost: 12, nodes: 3, desc: '腐朽的木樑撐著坑道，礦車還停在鐵軌上，車斗裡的石頭只裝了一半。',
      loot: [{ k: 'stone', p: 1, n: [3, 6] }, { k: 'curio', id: 'statue', p: 0.08 }, { k: 'money', p: 0.25, n: [10, 40] }, { k: 'tool', p: 0.02 }],
      enemies: ['bat', ['beetle', 16]], special: { 3: 'q_journal' } },
    { id: 'q3', name: '地底暗河', lv: 27, cost: 16, nodes: 3, desc: '地底河黑漆漆的，走近了才看得出是水。岸邊的蘑菇發著幽幽藍光。',
      loot: [{ k: 'stone', p: 1, n: [3, 6] }, { k: 'item', id: 'fish', p: 0.5, n: [1, 2] }, { k: 'item', id: 'mushroom', p: 0.4, n: [1, 2] }, { k: 'curio', id: 'jadepend', p: 0.1 }, { k: 'item', id: 'spring', p: 0.08, n: [1, 1] }],
      enemies: ['lizard', 'cavelizard', ['beetle', 27]], special: { 2: 'q_tie' } },
    { id: 'q4', name: '水晶石窟', lv: 42, cost: 22, nodes: 3, desc: '整座石窟長滿了紫色、青色的水晶，亮得不用點火把。',
      loot: [{ k: 'stone', p: 1, n: [5, 9] }, { k: 'curio', id: 'crystal', p: 0.45 }, { k: 'curio', id: 'inkstone', p: 0.1 }, { k: 'rare', p: 0.12 }, { k: 'tool', p: 0.04 }],
      enemies: ['crystalgolem', 'scorpion'], special: { 3: 'q_meteor' } },
    { id: 'q5', name: '熔岩深淵', lv: 58, cost: 26, nodes: 3, desc: '熔岩河在地底翻湧，熱浪撲得人睜不開眼。黑曜石一根一根往上戳，尖得像獠牙。',
      loot: [{ k: 'stone', p: 1, n: [8, 13] }, { k: 'item', id: 'firepepper', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'vase', p: 0.12 }, { k: 'tool', p: 0.06 }],
      enemies: ['lavalizard', 'emberling'], special: { 3: 'boss_q5' } },
  ] },
  tomb: { name: '荒山古墓', icon: 'curio', month: 2, hint: 'ruinsHint', gain: '古玩、寶物、將軍陵', desc: '荒山上的前朝墓園，最深處據說是鎮北將軍的陵墓。', floors: [
    { id: 'g1', name: '墓園入口', lv: 6, cost: 10, nodes: 3, desc: '石牌坊上的字剝落了大半，認不出寫的是什麼。墓碑東倒西歪，霧一飄過來，就只看得見碑頂。', ambush: 0.2,
      loot: [{ k: 'item', id: 'mushroom', p: 0.4, n: [1, 2] }, { k: 'money', p: 0.3, n: [10, 30] }, { k: 'curio', id: 'oldcoin', p: 0.15 }],
      enemies: ['wisp', 'wilddog'], special: { 2: 'g_keeper' } },
    { id: 'g2', name: '陰森幽林', lv: 16, cost: 14, nodes: 3, desc: '扭曲的老樹遮住了月光，樹縫裡有眼睛在看著你們，不止一雙。',
      loot: [{ k: 'item', id: 'mushroom', p: 0.6, n: [1, 3] }, { k: 'item', id: 'honey', p: 0.12, n: [1, 1] }, { k: 'item', id: 'lingzhi', p: 0.06, n: [1, 1] }, { k: 'curio', id: 'sword', p: 0.08 }],
      enemies: ['vine', 'owl', ['wisp', 16]], special: { 3: 'g_redrope' } },
    { id: 'g3', name: '墓園深處', lv: 27, cost: 20, nodes: 3, desc: '墳塚一排高過一排。石塔塌了半邊，底下飄著幾點鬼火。',
      loot: [{ k: 'curio', id: 'jadepend', p: 0.18 }, { k: 'curio', id: 'bronze', p: 0.1 }, { k: 'money', p: 0.3, n: [20, 60] }, { k: 'tool', p: 0.03 }],
      enemies: ['zombie', 'skeleton', 'ghostfire'], special: { 2: 'g_stele' } },
    { id: 'g4', name: '亂葬崗', lv: 37, cost: 26, nodes: 3, desc: '血紅的月亮下，土丘連著土丘。烏鴉停在枯枝上，人走近了也不飛。',
      loot: [{ k: 'curio', id: 'sword', p: 0.18 }, { k: 'curio', id: 'hairpin', p: 0.1 }, { k: 'money', p: 0.3, n: [30, 80] }, { k: 'item', id: 'ginseng', p: 0.04, n: [1, 1] }],
      enemies: [['zombie', 37], 'ghoul', 'wraith'], special: { 3: 'g_xuan' } },
    { id: 'g5', name: '將軍陵墓', lv: 53, cost: 30, nodes: 3, desc: '石砌的墓道兩旁立著石人石馬，火把的光照不到盡頭。',
      loot: [{ k: 'curio', id: 'scrollart', p: 0.14 }, { k: 'curio', id: 'vase', p: 0.12 }, { k: 'money', p: 0.35, n: [40, 120] }, { k: 'tool', p: 0.05 }],
      enemies: ['tombguard', 'boneknight'], special: { 3: 'g_gate' }, gate: 'tombGate', gateText: '封印石門擋住了去路' },
    { id: 'g6', name: '將軍墳堂', lv: 68, cost: 34, nodes: 3, desc: '巨大的墳堂裡，綠色的火盆照著一口青銅巨棺，四周堆滿了陪葬的寶箱。',
      loot: [{ k: 'curio', id: 'vase', p: 0.25 }, { k: 'curio', id: 'pearl', rare: true, p: 0.05 }, { k: 'money', p: 0.5, n: [80, 200] }, { k: 'item', id: 'ginseng', p: 0.12, n: [1, 1] }, { k: 'tool', p: 0.08 }],
      enemies: ['zgeneral', ['tombguard', 68]], special: { 1: 'boss_g6' } },
  ] },
  fox: { name: '狐仙古林', icon: 'osmanthus', month: 5, rep: 1400, gain: '仙材、稀世寶物', desc: '只在深夜出現的林間小徑，盡頭是傳說中的青丘祭壇。', floors: [
    { id: 'f1', name: '林間小徑', lv: 32, cost: 14, nodes: 3, desc: '走過紅色的牌坊，石燈籠就一盞一盞自己亮了起來，一路排到小徑深處。',
      loot: [{ k: 'item', id: 'peach', p: 0.5, n: [1, 2] }, { k: 'item', id: 'honey', p: 0.2, n: [1, 1] }, { k: 'item', id: 'osmanthus', p: 0.1, n: [1, 1] }],
      enemies: ['tanuki', 'wildfox'], special: { 2: 'f_wedding' } },
    { id: 'f2', name: '迷霧竹林', lv: 42, cost: 18, nodes: 3, desc: '白霧濃得化不開。竹子一根挨著一根，根根都長得一樣。',
      loot: [{ k: 'item', id: 'bamboo', p: 0.7, n: [2, 3] }, { k: 'item', id: 'tea', p: 0.4, n: [1, 2] }, { k: 'item', id: 'spring', p: 0.1, n: [1, 1] }],
      enemies: ['bamboospirit', 'mist'], special: { 2: 'f_maze' } },
    { id: 'f3', name: '狐火溪谷', lv: 53, cost: 24, nodes: 3, desc: '溪谷裡飄著一團團藍色的狐火。水面上也映著一團一團的，分不出哪個是影子。',
      loot: [{ k: 'item', id: 'fish', p: 0.4, n: [1, 2] }, { k: 'item', id: 'lotus', p: 0.1, n: [1, 1] }, { k: 'item', id: 'goldcarp', p: 0.05, n: [1, 1] }, { k: 'curio', id: 'foxjade', rare: true, p: 0.03 }],
      enemies: ['foxfire', 'redfox'], special: { 3: 'f_hermit' } },
    { id: 'f4', name: '月下狐冢', lv: 63, cost: 28, nodes: 3, desc: '大得嚇人的月亮底下，立著一座座小狐冢和石狐像，四周開滿了白色的彼岸花。',
      loot: [{ k: 'item', id: 'osmanthus', p: 0.22, n: [1, 1] }, { k: 'curio', id: 'foxjade', rare: true, p: 0.08 }, { k: 'curio', id: 'hairpin', p: 0.18 }, { k: 'tool', p: 0.06 }],
      enemies: ['foxguard', 'phantom'], special: { 2: 'f_grave' } },
    { id: 'f5', name: '青丘祭壇', lv: 73, cost: 32, nodes: 3, desc: '懸崖上有一座古老的祭壇。神木上掛滿紅繩與燈籠，踮起腳，好像就能摸到枝頭上的星星。',
      loot: [{ k: 'item', id: 'ginseng', p: 0.12, n: [1, 1] }, { k: 'item', id: 'lingzhi', p: 0.18, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.1 }],
      enemies: [['foxguard', 73], ['foxfire', 73]], special: { 3: 'boss_f5' } },
  ] },
};

// 舊有夜間事件對應到哪些樓層
const EVENT_FLOORS = {
  rockfall: ['q1', 'q2'], mason: ['q1'], ghost: ['g3'], trap: ['g5'], robbers: ['g4', 'g5'],
  // v141：找住處的旅人、甩賣的商隊在村口；來路不明的古董攤擺在碼頭邊
  curiostall: ['mk_dock'], raredeal: ['mk_gate'], streetcook: ['market'], acrobat: ['market'], booking: ['mk_gate'],
  riverlantern: ['river'], drowning: ['river'], goldglint: ['river'],
  foxmarket: ['f1'], foxtrial: ['f2'], lostspirit: ['f3'],
};

// ---------------- 探索事件 ----------------
// once：只會發生一次｜floors：會隨機出現的樓層（特定地點事件則寫在樓層的 special）
const bossEvent = (id, text) => (x) => ({
  title: ENEMIES[id].name, text,
  choices: [
    { text: '迎戰！', fn: () => { x.fight(id); return '「上吧！」'; } },
    { text: '先撤退，養足精神再來', fn: () => '你們悄悄退了回來。' },
  ] });

const EX_EVENTS = {
  // —— 礦坑 ——
  q_shed: { once: true, make: (x) => ({
    title: '廢棄工寮', text: '石場邊有間塌了一半的工寮，門板上還掛著「閒人勿進」的木牌。',
    choices: [
      { text: '進去翻翻看', fn: () => { const n = U.randInt(30, 80); x.money(n); x.stone(4); x.exp(10); return `破櫃子的夾層裡塞著一包私房錢，有 ${U.n(n)} 文，不知道是以前哪個礦工藏的。旁邊還有幾塊鑿好的石料。（石材 +4）`; } },
      { text: '不打擾了', fn: () => '你們對著「閒人勿進」的木牌拜了拜就走了。' },
    ] }) },
  // v241：姜鐵兒已經在客棧、或已經在暗河遇到她了，就不會再撿到這本工簿。第二輪起她沒有被困（story-07 的 nr-tie-0）
  q_journal: { hunt: true, once: true, cond: (x) => !x.G.companions.tie && !(R52.on() && R52.P().met.tie != null), make: (x) => ({
    title: '礦工工簿', text: '坑道深處的地上有一本工簿，紙被水泡得皺巴巴的，字也寫得很潦草。',
    choices: [
      { text: '翻開來看', fn: () => { x.exp(15); x.flag('tieHint', true); return '「第三天，暗河那頭傳來叮叮噹噹的打鐵聲，是誰在那裡？」工簿只寫到這裡，後面就沒有字了。（更深的「地底暗河」好像有人' + (R52.on() && R52.blocked('tie') ? '' : '被困') + '）'; } },
    ] }) },
  q_tie: { hunt: true, cond: (x) => !x.G.companions.tie, make: (x) => ({
    title: '被困的少女', text: '暗河邊叮叮噹噹響成一片。一群大蜥蜴圍成了一圈，圈子中間有一個綁著頭巾的少女，正揮著大鐵錘，來一隻就砸一隻！',
    choices: [
      { text: `衝上去救人！（Lv ${Explore.foeLv('cavelord')}）`, fn: () => { x.fight('cavelord', { elite: true, after: 'recruit_tie' }); return '「撐住！我們來了！」'; } },
      { text: '先退到一旁再想辦法', fn: () => '你們悄悄退開了，身後還一直傳來揮錘子的聲音。' },
    ] }) },
  // v138（2026-12-18 使用者要求）：隕鐵菜刀不再當場打好。姜鐵兒把隕鐵帶回客棧，隔天早上才演打刀（story.js 的 s2_forge）
  //   meteorDay＝拿到隕鐵的那天（打刀至少隔一天）；meteorTie＝姜鐵兒自己帶回去的（蠻力撬的是古玩，打刀時用掉那件古玩）；meteorXie＝她沒去，是謝夫揹回去的（v235）
  q_meteor: { hunt: (x) => x.has('smith') || x.attr('str') >= 35, cond: (x) => !x.flag('meteorTaken'), make: (x) => ({
    title: '天外隕鐵', text: '石窟盡頭的岩壁裡嵌著一塊漆黑的石頭。湊近一看，石頭上滿是細紋，像星星一樣一閃一閃的。',
    choices: [
      { text: '讓姜鐵兒動手', req: () => x.has('smith'), reqText: '需要姜鐵兒同行',
        fn: () => { x.flag('meteorTaken', true); x.flag('meteorTie', true); if (!x.with('tie')) x.flag('meteorXie', true); x.flag('meteorDay', G.day); x.aff(6); return '「天外隕鐵！真的有！」姜鐵兒急得鑿子都拿反了。好不容易把黑石鑿下來，她用布包了一層又一層，自己揹在背上，誰說要幫忙揹都不肯。（取得天外隕鐵，好感 +6）'; } },
      { text: '用蠻力撬下來（體力 -15）', req: () => x.has('strong') || x.attr('str') >= 35, reqText: '需要體魄 ≥ 350',
        fn: () => { x.flag('meteorTaken', true); x.flag('meteorDay', G.day); x.stamina(-15); x.curio('meteor'); return '撬棍都撬彎了，那塊黑石才「咚」的一聲掉了下來。（獲得古玩「天外隕鐵」）'; } },
      { text: '記下位置，改天再來', fn: () => '這塊石頭看起來不太尋常，下次帶個懂打鐵的人來看看好了。' },
    ] }) },
  boss_q5: { boss: 'lavagolem', cond: (x) => !x.boss('lavagolem'), make: bossEvent('lavagolem', '深淵的盡頭，熔岩忽然往兩邊分開。岩漿裹著黑曜石越堆越高，堆成了一個巨人。巨人站了起來，兩隻眼睛冒著火。是熔岩石魔！') },

  // —— 古墓 ——
  g_keeper: { make: (x) => ({
    title: '守墓人', text: x.flag('keeperTold') ? '老守墓人還是坐在小屋裡補衣服。看見是你們，他把油燈往旁邊挪了一點，讓出一張板凳。' : '墓園門口的小屋裡住著一位駝背的老守墓人。他正湊著油燈補衣服，線穿了三次才穿進針眼裡。',
    choices: [
      { text: '聽他講古', fn: () => { x.exp(12); const first = !x.flag('keeperTold'); x.flag('keeperTold', true);
        // 第一次聽（古墓夜哭這一步）：先講在門口貼符的那一位，下一步的提示接的就是這件事
        //   v243：不再說「被殭屍圍了好幾天」（有人三個月以後才去救，跟玄塵自己說的三天三夜對不上）
        if (first && !x.G.companions.xuan) return '「前陣子常常有個{小道姑|小道士}在墓園門口貼符，說是要上山捉妖。那符紙啊，貼了就掉，掉了又貼……」（經驗 +12）';
        // 先講還沒講過的，都講完了才會重複（記在 keeperHeard）
        const L = [
        '「墓園深處有一塊無字碑，碑上明明沒有字，可是聽說要讀過書的人才看得出名堂。」', !x.G.companions.xuan ? '「前陣子常常有個{小道姑|小道士}在墓園門口貼符，說是要上山捉妖。」'
          : Story.xuan52() ? '「前陣子常在墓園門口貼符的那個{小道姑|小道士}，聽說後來住進鎮上的客棧了。」' : '「亂葬崗那邊，前陣子有個{小道姑|小道士}進去捉妖，被殭屍圍住了，聽說後來是被人救出來的。」',
        '「將軍陵最裡面那道石門是鎖著的。你問鑰匙？聽說被墓裡一隻很兇的東西帶走了。」', x.boss('zombieking') ? '「鎮北將軍總算睡下了。這些年來，墓園從來沒有這麼安靜過。」' : '「你說殭屍王啊？牠就是前朝的鎮北將軍，戰死以後怨氣一直散不掉。聽說牠力氣大得嚇人，一揮手就能把石碑打成兩截。」',
        '「幽林裡那棵老槐樹底下，常常有個穿嫁衣的姑娘在哭。可憐啊，她等的那個人一直沒有回來。」', '「將軍的親兵都葬在墓園深處和亂葬崗那一帶。聽說有人把將軍寫的家書，也跟他們埋在一起了……」'];
        const H0 = x.G.dungeon.flags.keeperHeard, H = Array.isArray(H0) ? H0 : [], N = L.map((_, i) => i).filter((i) => !H.includes(i)), i = U.pick(N.length ? N : L.map((_, j) => j));
        x.flag('keeperHeard', N.length ? H.concat(i) : H);
        return L[i] + '（經驗 +12）'; } },
      { text: '買他的護身符（-50 文）', req: () => x.G.money >= 50, reqText: '銀兩不足',
        fn: () => { x.money(-50); x.buff('ward', 0.85); return '「戴著它，那些東西就不太敢靠近你們了。」（本次探索受到的傷害 -15%）'; } },
      { text: '打聲招呼就走', fn: () => '老人咬斷線頭，眼睛還是看著手上的衣服：「夜裡涼，早點回去休息。」' },
    ] }) },
  g_redrope: { once: true, make: (x) => ({
    title: '老槐樹下的紅繩', text: '路邊的老槐樹上繫滿了褪色的紅繩。樹下有個穿著嫁衣的女子背對著你們，哭得肩膀一直在抖。',
    choices: [
      { text: '煮一碗喜宴湯給她', req: () => x.has('cook') || x.pattr('cook') >= 30, reqText: '需要阿蓮同行或少掌櫃廚藝 ≥ 300',
        fn: () => { const r = x.recipe(4); const c = x.curio('hairpin'); x.aff(3); return `「是家鄉的味道……」女子把湯喝完，朝你們笑了一下，身子就化成螢光，飄上了樹梢。樹下留著一支${c}${r ? `，還有一張寫著「${r}」做法的紙條（已學會）` : ''}。`; } },
      { text: '讓胡九娘和她說說話', req: () => x.has('spirit'), reqText: '需要胡九娘同行',
        fn: () => { const c = x.curio('jadepend'); x.aff(5); return `胡九娘走過去陪她站了一會兒，低聲跟她說了幾句話。女子轉過身來，眼睛還是紅的，卻笑著朝胡九娘行了個禮，身影就淡掉了，樹下只留下一件東西。（獲得古玩「${c}」，好感 +5）`; } },
      { text: '悄悄離開', fn: () => '你們放輕腳步走開了。走出好遠，還聽得到她在後面哭。' },
    ] }) },
  g_stele: { once: true, make: (x) => ({
    title: '無字碑', text: '墓群正中間立著一塊巨大的石碑，碑面光溜溜的，一個字也沒有。',
    choices: [
      // 2026-12-25 作者回報：靠少掌櫃的口才過關、沒有懂學問的夥伴同行時，寫成少掌櫃自己看出來的（以前寫死白墨，人沒來也會出場）
      { text: !x.has('scholar') && x.pattr('charm') >= 35 ? '自己湊上去端詳' : '讓白墨仔細端詳', req: () => x.has('scholar') || x.pattr('charm') >= 35, reqText: '需要白墨同行或少掌櫃口才 ≥ 350',
        fn: () => { x.exp(40); if (!x.has('scholar')) return `你想起店裡有位客人說過，古時候刻碑有一種陰刻，要碰到水才看得見。你潑了一瓢清水上去，跟頭髮一樣細的刻痕全都浮了出來，指的就是石碑後的暗格。（獲得 ${x.treasure()}，經驗 +40）`; return `「誰說沒有字？這是古人的陰刻，要碰到水才會顯出來！」白墨潑上一瓢清水，跟頭髮一樣細的刻痕全都浮了出來，指的就是石碑後的暗格。（獲得 ${x.treasure()}，經驗 +40）`; } },
      { text: '讓玄塵用符咒照照', req: () => x.has('exorcist'), reqText: '需要玄塵同行',
        fn: () => { x.exp(40); return `玄塵掐了個訣，把符往碑上一拍，碑面浮出了一行金字：「錢財不要外露，藏在石碑後面」。（獲得 ${x.treasure()}，經驗 +40）`; } },
      { text: '摸摸看有沒有機關', fn: () => { if (Math.random() < 0.3) return `你們從碑頭摸到碑腳，居然真的按到一塊鬆動的石頭！（獲得 ${x.treasure()}）`; x.stamina(-5); return '你們從碑頭摸到碑腳，沒有摸到機關，手還被石頭刮破了。（體力 -5）'; } },
    ] }) },
  g_xuan: { hunt: true, cond: (x) => !x.G.companions.xuan, make: (x) => ({
    title: '被困的{小道姑|小道士}', text: '亂葬崗中間，一個{小道姑|小道士}站在用硃砂畫的圓圈裡，手裡只剩下最後一張符紙。圓圈外面圍著一層又一層的殭屍，指甲一直刮那條硃砂線，刮得直冒煙……',
    choices: [
      { text: `殺進去救人！（Lv ${Explore.foeLv('horde')}）`, fn: () => { x.fight('horde', { elite: true, after: 'recruit_xuan' }); return '「{小道姑|小道士}，撐住！」'; } },
      { text: '先撤退，養足精神再來', fn: () => '{小道姑|小道士}眼睜睜看著你們走了。最後那張符，不知道還能撐多久。' },
    ] }) },
  g_gate: { cond: (x) => !x.flag('tombGate'), make: (x) => ({
    title: '封印石門', text: '一扇巨大的石門擋住了去路，門上貼滿褪色的符紙，正中刻著一行字：「非勇、非智、非法，不得入。」',
    choices: [
      { text: '讓玄塵破除封印', req: () => x.has('exorcist'), reqText: '需要玄塵同行',
        fn: () => { x.flag('tombGate', true); x.exp(30); return '玄塵咬破指尖，在門上畫了一道血符：「天地無極，乾坤借法——開！」石門轟然洞開。'; } },
      { text: '讓白墨解開謎題', req: () => x.has('scholar'), reqText: '需要白墨同行',
        fn: () => { x.flag('tombGate', true); x.exp(30); return '「『非勇、非智、非法』，這六個字是拿來唬人的，排的其實是古陣三才的生門位。」白墨依序按下三處暗紋，石門轟隆一聲向內敞開。'; } },
      { text: '讓胡九娘看看', req: () => x.has('spirit'), reqText: '需要胡九娘同行',
        fn: () => { x.flag('tombGate', true); x.exp(30); return '「這種小把戲，五百年前就見過了。」胡九娘伸出一根手指，在門上一點，門後的機關喀地鬆開了。'; } },
      { text: '用蠻力撞開（體力 -30）', req: () => x.has('strong') || x.attr('str') >= 45, reqText: '需要鐵山、姜鐵兒同行或體魄 ≥ 450',
        fn: () => { x.flag('tombGate', true); x.stamina(-30); return '一下、兩下、三下——「轟！」石門被硬生生撞出一個大洞。（體力 -30）'; } },
      { text: '先記下來，改天再來', fn: () => '看來得找個懂法術、懂學問，或是力氣大的夥伴同行。' },
    ] }) },
  boss_g6: { boss: 'zombieking', cond: (x) => !x.boss('zombieking'), make: (x) => ({
    title: '殭屍王', text: '墳堂正中間，青銅巨棺的蓋子吱嘎一聲挪開了。一具穿著破爛盔甲的殭屍坐了起來，額頭上的符紙沒有人點，自己就燒了起來。是前朝的鎮北將軍，殭屍王！',
    choices: [
      { text: '念出將軍家書再迎戰', req: () => x.flag('generalLetter'), reqText: '需要「將軍家書」',
        fn: () => { x.fight('zombieking', { weak: 0.7 }); return '你展開家書，一個字一個字念給牠聽。殭屍王本來已經舉起了手，聽著聽著就不動了，眼睛裡的血光也暗了一些……（殭屍王的生命 -30%）'; } },
      { text: '迎戰！', fn: () => { x.fight('zombieking'); return '「上吧！」'; } },
      { text: '先撤退，養足精神再來', fn: () => '你們悄悄退了回來。' },
    ] }) },

  // —— 狐林 ——
  f_wedding: { once: true, make: (x) => ({
    title: '狐嫁女', text: '樹林裡忽然亮起一串燈籠，一支迎親的隊伍從你們面前走了過去。抬轎的、吹嗩吶的，全是穿著紅衣的狐狸，嗩吶明明舉在嘴邊，卻一點聲音也沒有。',
    choices: [
      { text: '屏住氣靜靜看著', fn: () => { x.flag('foxWedding', true); const id = x.randRare(); x.item(id, 2); return `隊伍走遠以後，路邊多了一個小紅包，裡面是 ${INGREDIENTS[id].name} ×2。原來狐狸娶親也會發喜錢。`; } },
      { text: '跟上去看看', fn: () => {
        if (x.has('spirit')) { const c = x.curio('foxjade'); return `胡九娘大聲跟新娘子道了恭喜。轎簾掀開一角，新娘子伸出手來，回送了她一枚${c}。`; }
        x.stamina(-12); return '一眨眼，整支隊伍就不見了，燈籠也滅了。你們在林子裡繞到腿都軟了，才找到原來那條路。（體力 -12）'; } },
    ] }) },
  f_maze: { make: (x) => ({
    title: '竹林迷陣', text: '你們在濃霧裡走了快半個時辰，低頭一看，地上全是自己剛才踩過的腳印。又繞回來了……',
    choices: [
      { text: '讓青苗問問竹子', req: () => x.has('herb'), reqText: '需要青苗同行',
        fn: () => { x.item('spring', 2); x.exp(20); return '「竹子說往有水聲的地方走！」青苗領著你們穿過竹林，找到了一眼靈泉。（靈泉水 ×2，經驗 +20）'; } },
      { text: '讓胡九娘帶路', req: () => x.has('spirit'), reqText: '需要胡九娘同行',
        fn: () => { x.item('osmanthus', 1); x.exp(20); return '胡九娘「呵」地笑了一聲，霧氣就自己往兩邊散開了，路邊還開著一株月桂。（月桂花 ×1，經驗 +20）'; } },
      { text: '硬闖出去（體力 -12）', fn: () => { x.stamina(-12); return '你們撞了好幾次竹子，額頭上都腫了一個包，總算繞了出來。（體力 -12）'; } },
    ] }) },
  f_hermit: { once: true, make: (x) => ({
    title: '溪谷隱士', text: '溪邊坐著一位白鬍子老人，正用狐火在烤魚，魚油滴下去滋啦滋啦地響。老人轉過頭來：「{年輕人|小姑娘}，要不要嚐一口？」',
    choices: [
      { text: '恭敬地請教他怎麼做菜', req: () => x.pattr('cook') >= 40 || x.has('cook'), reqText: '需要阿蓮同行或少掌櫃廚藝 ≥ 400',
        fn: () => { const r = x.dish(5, '仙膳'); if (r) return `老人哈哈大笑，把仙膳「${r}」要放哪幾樣東西說了一遍：「剩下的，你自己試。」你低頭默背，再抬頭的時候，人已經不見了。他剛才烤魚的手法，你也記了下來。（${Cookbook.memo(r)}）`; x.exp(60); return '老人把你從頭到腳看了一遍：「你學得夠多啦。」說完，一陣清風吹過去，溪邊就沒有人了。不過他烤魚的手法，你已經記下來了。（經驗 +60）'; } },
      { text: '謝過老人家，吃了魚', fn: () => { x.stamina(20); return '魚肉又鮮又甜，一口吃下去，全身都暖了起來。你一邊吃一邊看，把老人烤魚的手法記了下來。（體力 +20）'; } },
    ] }) },
  // v139：九月初五以後就找不到小狐冢了（任務卡上打叉）
  // v220（作者 2026-12-27）：九娘在屋頂上說過舊事就能找，不用等好感 60 的羈絆
  f_grave: { hunt: (x) => x.with('jiu') && !!x.flag('m3Truth'), cond: (x) => !x.flag('foxGraveJiu') && !x.flag('m3Noodle'), make: (x) => ({
    title: '狐冢往事', text: '眼前有一座小小的狐冢，墓碑上刻著：「吾友小狐之墓」。這字跡你認得，跟叔父寫的字一模一樣。',
    choices: [
      // 九娘先說過二十年前的事，才會在墓前說起往事
      { text: '問問胡九娘', req: () => x.with('jiu') && !!x.flag('m3Truth'), reqText: x.with('jiu') ? '九娘看著墓碑，什麼也沒說' : '需要胡九娘同行',
        fn: () => { x.flag('foxGraveJiu', true); x.affTo('jiu', 10); const a = G.companions.jiu.attr; a.charm = Math.min(100, a.charm + 3); return '胡九娘站在墓前，把碑上那幾個字看了一遍又一遍。「……這是當年他替奴家立的。他救了奴家，奴家傷還沒好，就自己跑回林子裡去了。他找不到奴家，大概以為奴家傷重死了。」她用指尖順著碑上的字描過去。「傻瓜，奴家還活著呢。」（胡九娘好感 +10、口才 +30）'; } },
      { text: '獻上一炷香', fn: () => { if (Math.random() < 0.35) return `你們上完香，發現墓前的土裡露出一角玉，正在發亮。（獲得古玩「${x.curio('foxjade')}」）`; x.exp(15); return '你們恭恭敬敬地拜了三拜。（經驗 +15）'; } },
    ] }) },
  boss_f5: { boss: 'blackfox', cond: (x) => !x.boss('blackfox'), make: bossEvent('blackfox', '明明沒有風，祭壇上的神木卻搖了起來，紅繩上的鈴鐺響成一片。樹影裡走出一隻巨大的狐狸，全身漆黑，身後拖著好幾條尾巴：「人類……也敢踏進青丘？」') },

  // —— 各處隨機事件 ——
  chest: { floors: ['q2', 'q3', 'q4', 'q5', 'g3', 'g4', 'g5', 'g6', 'f3', 'f4', 'f5'], weight: 1.2, make: (x) => ({
    title: '布滿灰塵的木箱', text: '角落裡擺著一只舊木箱，鎖頭早就鏽壞了。',
    choices: [
      { text: '打開看看', fn: () => {
        if (Math.random() < 0.25) { x.fight(U.pick(KEY101.foes(Explore.run, x.floor.enemies)), { elite: true }); return '箱蓋才掀開一條縫，裡面的東西就張開了嘴！'; }
        return `箱子裡有 ${x.treasure()}！`; } },
      { text: '算了，不要碰', fn: () => '鎖都壞成這樣了，卻一直沒有人來拿，一定有問題。你們沒有碰它。' },
    ] }) },
  spring: { floors: ['q3', 'g2', 'f2', 'f3'], weight: 1, make: (x) => ({
    title: '清泉', text: '岩縫裡湧出一股泉水，清澈得可以看見底下的青苔。',
    choices: [
      { text: '喝幾口歇歇腳', fn: () => { const n = U.randInt(12, 20); x.stamina(n); return `泉水甘甜，你們喝了幾口，再靠著石頭坐一坐，腿就不痠了。（體力 +${n}）`; } },
      { text: '裝一壺帶回去', fn: () => { x.item('spring', 1); return '你們把壺口湊近泉眼，咕嘟咕嘟地接滿了一壺。（靈泉水 ×1）'; } },
    ] }) },
  shrine: { floors: ['q1', 'g1', 'g3', 'f1', 'f4'], weight: 0.8, make: (x) => ({
    title: '小土地廟', text: '路邊有座只有半人高的小土地廟，香爐裡還插著幾根燒完的香。',
    choices: [
      { text: '投 10 文香油錢，拜一拜', req: () => x.G.money >= 10, reqText: '銀兩不足', fn: () => { x.money(-10); x.buff('luck', 1.5); return '銅錢落進香爐裡，叮的一聲，聽了心裡就踏實多了。（本次探索更容易找到東西）'; } },
      { text: '坐在廟旁邊歇一會', fn: () => { x.stamina(8); return '你們靠著小廟坐了一陣子，腳底總算沒有那麼燙了。（體力 +8）'; } },
    ] }) },
  herbalist: { floors: ['q1', 'q2', 'g1', 'g2', 'f1', 'f2'], weight: 0.8, make: (x) => ({
    title: '迷路的採藥人', text: '一個背著竹簍的採藥人坐在路邊，腳踝腫了一大塊，走不動了。',
    choices: [
      { text: '扶他一程（體力 -6）', fn: () => { x.stamina(-6); x.rep(3); const id = U.pick(['mushroom', 'honey', 'dates']); x.item(id, 2); return `採藥人一路上一直道謝，分手的時候，還硬從竹簍裡拿出兩份${INGREDIENTS[id].name}塞給你們。（名聲 +3）`; } },
      { text: '告訴他怎麼走出去', fn: () => '採藥人拱拱手，一拐一拐地走了。' },
    ] }) },
  campfire: { floors: ['q2', 'q4', 'g4', 'f3'], weight: 0.8, mates: true, make: (x) => ({
    title: '熄滅的營火', text: '路邊有一堆剛熄滅不久的營火，旁邊還有幾根沒燒完的柴。',
    choices: [
      { text: '重新生火休息', fn: () => {
        if (Math.random() < 0.3) { x.fight(U.pick(x.floor.enemies)); return '火光引來了不速之客！'; }
        x.stamina(15); return '火一旺，大家都圍過來烤手烤腳，鞋襪上的濕氣被烤得直冒白煙。（體力 +15）'; } },
      { text: '繼續趕路', fn: () => '你們踢散了灰燼，繼續前進。' },
    ] }) },

  // ============ 季節與節令限定（seasons：0 春 1 夏 2 秋 3 冬；months：月份） ============
  s_peach: { seasons: [0], floors: ['river', 'f1'], weight: 2.5, once: true, make: (x) => ({
    title: '桃花流水', text: '上游的桃花開了，花瓣順著溪水漂下來，一片挨著一片，把整條溪都蓋成了粉紅色。',
    choices: [
      { text: '撈些花瓣和落果', fn: () => { x.item('peach', 3); return '你們撈了滿滿一兜，花瓣底下還藏著幾顆熟透的仙桃。（仙桃 ×3）'; } },
      { text: '和同伴並肩賞花', req: () => !!x.run.mate, reqText: '需要同伴', fn: () => { x.aff(6); return `你們坐在溪邊，看著花瓣漂過去一批又來一批。${x.name}忽然開口：「明年也一起來看吧。」（好感 +6）`; } },
    ] }) },
  s_qingming: { months: [2, 3], floors: ['g1', 'g3'], weight: 2.5, once: true, make: (x) => ({
    title: '清明掃墓人', text: '一位白髮老婦人把竹籃放在旁邊，彎著腰替一座沒有人祭拜的孤墳拔草，拔沒幾下就要停下來捶一捶腰。',
    choices: [
      { text: '幫忙整理墳頭（體力 -6）', fn: () => { x.stamina(-6); x.rep(5); const r = x.dish(3, '家常'); return `老婦人掀開籃子上的布，拿出青團，一直往你們手裡塞${r ? `，還說起「${r}」要放些什麼` : ''}。（名聲 +5${r ? `、${Cookbook.memo(r)}` : ''}）`; } },
      { text: '上一炷香', fn: () => { x.buff('ward', 0.85); return '青煙直直地往上飄，四周的陰氣好像也淡了一些。（本次探索受到的傷害 -15%）'; } },
    ] }) },
  s_shoots: { seasons: [0], floors: ['f2', 'g2'], weight: 2.5, once: true, make: (x) => ({
    title: '春筍破土', text: '一場春雨過後，竹根旁冒出了一片嫩黃的筍尖。',
    choices: [
      { text: '挖筍', fn: () => { const n = x.has('herb') ? 6 : 3; x.item('bamboo', n); return `你們挖了 ${n} 根鮮嫩的春筍${x.has('herb') ? '，青苗還找到了最肥的那幾根' : ''}。（竹筍 ×${n}）`; } },
    ] }) },
  s_firefly: { seasons: [1], floors: ['river', 'f1', 'g2'], weight: 2, mates: true, make: (x) => ({
    title: '流螢之夜', text: '草叢裡飛起成千上萬的螢火蟲，亮到你們連對方臉上的汗都看得見。',
    choices: [
      { text: '靜靜欣賞', fn: () => { x.aff(4); x.stamina(8); return '你們在草地上坐了下來。有一隻螢火蟲停在鞋尖上，你們怕把牠嚇走，誰都不敢動腳。（好感 +4、體力 +8）'; } },
      { text: '抓幾隻裝進紗燈', fn: () => { x.rep(3); return '你們抓了幾隻螢火蟲裝進紗燈，準備帶回去掛在客棧門口，這樣夜裡趕路的人，老遠就看得見客棧在哪裡。（名聲 +3）'; } },
    ] }) },
  s_coldspring: { seasons: [1], floors: ['q3'], weight: 2.5, once: true, make: (x) => ({
    title: '地底寒泉', text: '外面正是大熱天，地底暗河旁邊卻有一眼寒泉，水面上冒著白氣，岩壁上結滿了冰晶。',
    choices: [
      { text: '裝幾壺回去', fn: () => { x.item('spring', 2); return '用這寒泉水冰過的甜湯，客人一定會喜歡。（靈泉水 ×2）'; } },
      { text: '痛快地喝幾口', fn: () => { x.stamina(22); return '一口下去，冰得後腦勺都痛了，身上的暑氣一下子全消了！（體力 +22）'; } },
    ] }) },
  s_ghostfest: { months: [7], floors: ['g2', 'g3', 'g4'], weight: 3, once: true, make: (x) => ({
    title: '中元普渡', text: '七月到了，鬼門開了，墓園裡飄滿了沒有人祭拜的遊魂。他們不會害人，只是跟在你們後面，聞你們身上的飯菜味。',
    choices: [
      { text: '擺上供品（-60 文）', req: () => x.G.money >= 60, reqText: '銀兩不足', fn: () => { x.money(-60); x.rep(12); x.buff('ward', 0.8); return '供品一下子就被吃得乾乾淨淨。遊魂一個接一個散開，有幾個還回頭跟你們作了個揖。（名聲 +12、本次探索受到的傷害 -20%）'; } },
      { text: '讓玄塵誦經超度', req: () => x.with('xuan'), reqText: '需要玄塵同行', fn: () => { x.exp(80); const c = x.curio(null, true); return `玄塵盤腿坐下來，把一卷經從頭念到尾。念完最後一句的時候，一個老鬼飄上前來，留下一件「${c}」當作謝禮。（經驗 +80）`; } },
      { text: '繞道而行', fn: () => '你們悄悄繞開了。' },
    ] }) },
  s_lantern: { months: [8], floors: ['market'], weight: 3, once: true, make: (x) => ({
    title: '中秋燈謎', text: '夜市裡掛滿了花燈，每一盞底下都吊著一張謎題，猜中的人可以把彩頭帶走。',
    choices: [
      { text: '讓白墨出手', req: () => x.with('mo'), reqText: '需要白墨同行', fn: () => { x.item('osmanthus', 2); x.money(120); return '白墨一連猜中了十二題，猜到後面，攤主還沒念完題目，{她|他}就已經說出答案了。攤主哭喪著臉，把彩頭全部搬了出來。（月桂花 ×2、120 文）'; } },
      { text: '自己試試', fn: () => { if (x.pattr('charm') >= 20 || Math.random() < 0.4) { x.item('osmanthus', 1); return '猜中了一題！（月桂花 ×1）'; } return '一題都沒有猜中……你們只好買了一盞兔子燈安慰自己。'; } },
    ] }) },
  s_maple: { months: [8, 9], floors: ['f1', 'f3'], weight: 2.5, once: true, make: (x) => ({
    title: '楓林狐影', text: '滿山的楓葉都紅了，有幾隻小狐狸在落葉堆裡打滾，滾得全身都是葉子。',
    choices: [
      { text: '讓胡九娘打聲招呼', req: () => x.with('jiu'), reqText: '需要胡九娘同行', fn: () => { const c = x.curio('foxjade'); x.aff(5); return `小狐狸們圍著胡九娘撒嬌，一直往她裙子底下鑽，臨走之前還叼來了一塊${c}。（好感 +5）`; } },
      { text: '遠遠看著就好', fn: () => { x.item('osmanthus', 1); return '狐狸們跑遠以後，你們在落葉堆裡找到了一枝月桂。（月桂花 ×1）'; } },
    ] }) },
  s_autumn: { seasons: [2], floors: ['g2', 'q1'], weight: 2.5, once: true, make: (x) => ({
    title: '秋收山貨', text: '入秋以後，山上的東西都熟了，走沒幾步，腳邊就看得到可以撿的山貨。',
    choices: [
      { text: '撿個痛快', fn: () => { x.item('mushroom', 3); x.item('dates', 3); x.item('honey', 1); return '香菇、紅棗、野蜂蜜，你們見一樣撿一樣，袋子裝得太滿，最後連袋口都綁不起來了。（香菇 ×3、紅棗 ×3、蜂蜜 ×1）'; } },
    ] }) },
  s_icefish: { seasons: [3], floors: ['river'], weight: 3, once: true, make: (x) => ({
    title: '冰上垂釣', text: '靠近岸邊的水面結了厚厚一層冰。你們在冰上鑿了一個洞，把釣線放了下去……',
    choices: [
      { text: '耐心等待', fn: () => { x.item('fish', 3); if (Math.random() < 0.35 || x.attr('speed') >= 25) { x.item('goldcarp', 1); return '三條肥魚接連上鉤。要收竿的時候，線又忽然往下一沉，拉上來一看，居然是一條金鱗鯉！（鮮魚 ×3、金鱗鯉 ×1）'; } return '你們凍得一直跺腳，總算釣上了三條肥魚。（鮮魚 ×3）'; } },
    ] }) },
  s_hotspring: { seasons: [3], floors: ['q2', 'q3', 'f3'], weight: 2, make: (x) => ({
    title: '寒夜溫泉', text: '岩縫裡一直冒著白霧，搬開石頭一看，底下居然有一眼溫泉。外面冷得要命，泉水卻是暖呼呼的。',
    choices: [
      { text: '泡一泡再走', fn: () => { x.stamina(25); x.aff(3); return '你們一直泡到手指頭都皺了，才捨得起來。（體力 +25、好感 +3）'; } },
    ] }) },
  s_snowfox: { seasons: [3], cond: () => G.weather === 'snow', floors: ['f4', 'f5'], weight: 2.5, once: true, make: (x) => ({
    title: '雪夜白狐', text: '雪地裡蹲著一隻白狐，背上已經積了一層雪。牠一直望著你們走來的那條路，不知道在等誰。',
    choices: [
      { text: '讓胡九娘上前', req: () => x.with('jiu'), reqText: '需要胡九娘同行', fn: () => { const c = x.curio('pearl'); x.aff(6); return `白狐和胡九娘隔著幾步路，互相看了一會兒，誰也沒有出聲。一陣風雪吹過去，白狐已經不見了，雪地上留著一顆${c}。（好感 +6）`; } },
      { text: '分牠一些乾糧', fn: () => { x.exp(40); x.buff('luck', 1.4); return '白狐把乾糧吃得一粒不剩，抖了抖身上的雪，就走在前面，帶著你們繞過一段危險的路。（經驗 +40、本次探索更容易找到東西）'; } },
    ] }) },
  s_newyear: { months: [12], floors: ['market'], weight: 3, once: true, make: (x) => ({
    title: '年貨大街', text: '快要過年了，夜市裡的南北年貨堆得比人還高，叫賣聲一家比一家大聲。',
    choices: [
      { text: '辦年貨（-100 文）', req: () => x.G.money >= 100, reqText: '銀兩不足', fn: () => { x.money(-100); const a = x.randRare(), b = x.randRare(); x.item(a, 1); x.item(b, 1); x.item('ham', 3); return `你們買到了${INGREDIENTS[a].name}、${INGREDIENTS[b].name}，還有三條上好的火腿。`; } },
      { text: '逛逛就好', fn: () => { x.aff(3); return '你們這攤嚐一口，那攤嚐一口，逛完的時候已經半飽了。（好感 +3）'; } },
    ] }) },

  // ============ 需要前置事件（flag） ============
  p_letter: { hunt: true, flag: 'keeperTold', floors: ['g3', 'g4'], weight: 3, once: true, make: (x) => ({
    title: '將軍的家書', text: '一座墳塌了半邊，土裡露出一只生鏽的鐵匣。守墓人說過，將軍的親兵就葬在這一帶。',
    choices: [
      { text: '打開鐵匣', fn: () => { x.flag('generalLetter', true); x.exp(30); return '匣裡是一封泛黃的家書，落款寫著「鎮北將軍」。信裡沒有一句提到打仗的事，都在問家裡的柴火夠不夠、孩子的冬衣做好了沒有。念給殭屍王聽，說不定有用。（獲得「將軍家書」，經驗 +30）'; } },
    ] }) },
  p_foxgift: { hunt: true, flag: 'foxWedding', floors: ['f3', 'f4'], weight: 3, once: true, make: (x) => ({
    title: '狐新娘的回禮', text: '前面的路邊站著一位穿紅嫁衣的姑娘，裙襬底下拖著一條毛茸茸的尾巴。是那天晚上的狐新娘！「那天晚上，多謝你們沒有出聲。」',
    choices: [
      { text: '收下回禮', fn: () => { x.item('osmanthus', 2); x.item('lingzhi', 1); x.aff(3); x.buff('luck', 1.3); return '她送了你們兩枝月桂和一株靈芝，還說今晚狐林裡的路，她都幫你們打過招呼了。（月桂花 ×2、靈芝 ×1、本次探索更容易找到東西）'; } },
    ] }) },
  // v138（2026-12-18 使用者要求）：要先在客棧打好隕鐵菜刀（姜鐵兒在刀上認出爹的鑿痕）。v215（作者 2026-12-27）：不用再隔一天，早上打好、當晚就找得到。
  //   蠻力撬回隕鐵、古玩又已經不在身上（沒辦法打刀）的話，照舊拿到隕鐵就會遇到
  p_tiefather: { need: ['tie'], with: ['tie'], flag: 'meteorTaken', floors: ['q4', 'q5'], weight: 3, once: true,
    cond: () => { const f = G.dungeon.flags; return G.tools.includes('meteorknife') || (!f.meteorTie && !(G.curios || []).includes('meteor')); },
    make: (x) => ({
    title: '父親的鑄劍爐', text: '岩壁凹進去的地方有一座廢棄的鑄劍爐，爐壁上刻著一個「姜」字。姜鐵兒的錘子從肩上滑了下來，咚的一聲砸在地上。',
    choices: [
      // v149（2026-12-19 使用者要求「姜鐵兒的事件給的道具太多，少一個」）：不再給「姜家祖傳鍛錘」（跟專屬支線的「爹的鐵砧錘」重複）。
      //   鐵兒看爐邊石頭上的錘痕，學會爹開大料的手法（隕鐵開天錘的條件改成 tieFather 這個旗標）
      { text: '陪她走近看看', fn: () => { x.flag('tieFather', true); x.affTo('tie', 8); return '「是爹的爐子……原來他真的在這裡打過鐵。」爐邊的大石頭上留著好幾道錘痕，又深又斜。鐵兒把手掌貼上去比了比，退開一步，舉起自己的錘子照著往石頭上一砸，石頭從中間裂成了兩半。「原來爹是這樣把大塊的料敲開的。」（姜鐵兒好感 +8）'; } },
    ] }) },

  // ============ 需要招攬特定夥伴（need：已加入客棧；with：要帶在身邊） ============
  c_mo_books: { need: ['mo'], with: ['mo'], floors: ['market'], weight: 3, once: true, make: (x) => ({
    // v161（作者 2026-12-20 回報「表現很奇怪」）：重寫。白墨的稱呼跟著主角性別變（{她|他}），學到的菜寫清楚是殘卷裡的一頁
    title: '舊書攤的孤本', text: '夜市角落有個舊書攤，攤主是個打瞌睡的老頭。白墨從一疊發黃的舊書裡抽出一本線裝冊子，翻開一頁又趕緊合上，怕風把紙吹壞了：「這、這是《食經》的殘卷！聽說早就失傳了！」老頭連眼睛都沒有睜開：「一百二十文，不講價。」',
    choices: [
      { text: '買下來（-120 文）', req: () => x.G.money >= 120, reqText: '銀兩不足', fn: () => { x.money(-120); x.affTo('mo', 5); const r = x.recipe(4); return r ? `白墨等不及回去，就借著攤子的燈翻了起來。書有一大半都被蟲蛀掉了，只有一頁還看得清楚，寫的是「${r}」的做法。白墨把那一頁抄下來，等墨乾了，才摺好貼身收著。（學會「${r}」、白墨好感 +5）` : '白墨把書抱在懷裡，一路走一路翻，差點撞上人家的攤子。可惜蟲蛀得太厲害，一道完整的菜都拼不出來。{她|他}倒是不心疼錢：「能看到前人親手寫的字，在下覺得很值得。」（白墨好感 +5）'; } },
      { text: '讓白墨跟攤主講價', fn: () => { if (Math.random() < 0.5) { const r = x.dish(3); return r ? `白墨從紙張講到裝訂，又從裝訂講到書裡有幾頁被蟲蛀了。老頭聽得頭昏腦脹，一直揮手：「好好好，散掉的那幾頁送你們，書我留著賣別人。」散頁上寫著「${r}」要用的材料，寫做法的那一頁還夾在書裡。（${Cookbook.memo(r)}）` : '白墨從紙張講到裝訂，又從裝訂講到書裡有幾頁被蟲蛀了。老頭聽得頭昏腦脹，塞給你們一本舊曆書：「拿去，拿去，別吵我睡覺。」'; } x.affTo('mo', 2); return '老頭睜開一隻眼睛：「懂行的人才會跟我講價。一百二十文，少一文都不賣。」白墨把書放回去，走了兩步，又回頭幫它把灰塵拍乾淨。（白墨好感 +2）'; } },
    ] }) },
  c_miao_lingzhi: { need: ['miao'], with: ['miao'], floors: ['g2', 'f2', 'f3'], weight: 3, once: true, make: (x) => ({
    title: '千年靈芝', text: '青苗忽然蹲下來，撥開一叢枯草：「這裡、這裡！它在跟我打招呼！」',
    choices: [
      { text: '小心採下', fn: () => { x.item('lingzhi', 2); const g = Math.random() < 0.5; if (g) x.item('ginseng', 1); x.affTo('miao', 4); return `枯草底下長著一株巴掌大的靈芝${g ? '，旁邊竟然還長著一支人參' : ''}！（靈芝 ×2${g ? '、千年人參 ×1' : ''}、青苗好感 +4）`; } },
    ] }) },
  // v140：爹娘上門道謝改到隔天早上（story-09.js 的 v140_cavein，名聲 +15 在那裡給）
  c_shan_cavein: { need: ['shan'], floors: ['q2', 'q3'], weight: 3, once: true, make: (x) => ({
    title: '坑道塌方', text: '前面傳來轟隆一聲，坑道塌了！灰塵還沒散掉，碎石堆裡就有人在喊救命，原來是幾個偷偷跑來挖礦的少年。',
    choices: [
      { text: '讓鐵山撐住橫樑', req: () => x.with('shan'), reqText: '需要鐵山同行', fn: () => { x.stone(8); x.exp(30); x.flag('caveinDay', G.day); return '鐵山用肩膀扛住了千斤重的橫樑，少年們一個接一個爬了出來，每個人頭上都被他敲了一下。他們捂著腦袋問你們是哪一家客棧的，說回去要讓爹娘上門道謝。（石材 +8、經驗 +30）'; } },
      { text: '動手搬石頭（體力 -20）', fn: () => { x.stamina(-20); x.rep(8); return '你們搬了大半個時辰的石頭，手掌都磨出了血泡，總算把人救出來了。（名聲 +8）'; } },
    ] }) },
  // 打贏無名劍意才算發生過（explore.js 的 EX_AFTER.qing_sword 記下來）；離開或打輸了，以後還會再遇到
  c_qing_sword: { with: ['qing'], floors: ['g4', 'g5'], weight: 2.5, noflag: 'ev_c_qing_sword', make: (x) => ({
    title: '劍冢', text: '亂石堆裡插著數不清的斷劍，風一吹就嗡嗡地響。忽然有一股劍意對準了蘇嵐，有個聲音說：「拔劍。」',
    choices: [
      { text: '讓蘇嵐應戰', fn: () => { x.fight(['swordwill', 42], { elite: true, after: 'qing_sword' });   /* v157：劇情異種無名劍意（battle-11 的 v157storyel） */ return '「青嵐劍派蘇嵐，請賜教！」'; } },
      { text: '拉著蘇嵐離開', fn: () => '蘇嵐被你拉著走，一路上一直回頭看，手還按在劍柄上。' },
    ] }) },
  c_lian_herbs: { with: ['lian'], floors: ['river', 'q1', 'g1'], weight: 2.5, once: true, make: (x) => ({
    title: '野菜地', text: '阿蓮蹲下去{季:翻葉子|翻葉子|翻葉子|把雪撥開}：「這個能吃，這個也能吃！少掌櫃，這一片全都是野菜呀！拿來包餛飩最好吃了！」',
    choices: [
      { text: '幫她一起挖', fn: () => { x.item('veg', 4); const c = x.G.companions.lian; c.attr.cook = Math.min(100, c.attr.cook + 1); x.aff(3); return '你們一起挖了一大把野菜，阿蓮用衣襟兜著，說明天要包一桌野菜餛飩給大家吃。（青菜 ×4、阿蓮廚藝 +10、好感 +3）'; } },
    ] }) },
  c_jiu_friend: { need: ['jiu'], with: ['jiu'], floors: ['market', 'f1'], weight: 3, once: true, make: (x) => ({
    title: '五百年的老相識', text: '一個賣糖人的老頭盯著胡九娘看，連手裡的糖絲拉斷了都不知道：「九姑娘？妳一點都沒變啊！」',
    choices: [
      { text: '聽他們敘舊', fn: () => { const c = x.curio('foxjade'); x.aff(6); return `原來老頭是一隻修成人形的老狸貓，笑起來鬍子還會抖。分別的時候，他塞給胡九娘一塊${c}：「二十年前請妳吃麵的那個人類小子，替我跟他問聲好。」（好感 +6）`; } },
    ] }) },
  c_xuan_array: { need: ['xuan'], with: ['xuan'], floors: ['g3', 'g5'], weight: 3, once: true, make: (x) => ({
    title: '師父的符陣', text: '玄塵在一座石台前面停了下來，用袖子擦掉上面的灰，底下露出硃砂畫的線：「這是我師父留下來的鎮邪陣……陣眼鬆掉了。」',
    choices: [
      { text: '幫{她|他}重新布陣', fn: () => { x.exp(60); x.buff('ward', 0.75); x.aff(5); return '硃砂線從陣眼一路亮到陣腳，四周的陰氣退得乾乾淨淨。（經驗 +60、本次探索受到的傷害 -25%、好感 +5）'; } },
    ] }) },
  c_tie_scrap: { with: ['tie'], floors: ['q1', 'q2'], weight: 2.5, once: true, make: (x) => ({
    title: '廢鐵山', text: '姜鐵兒走到一堆廢棄的礦具前面，挽起袖子：「這些都還能熔掉重打！」',
    choices: [
      { text: '讓她挑', fn: () => { x.stone(10); const t = Math.random() < 0.5 ? x.tool() : null; return `鐵兒挑出一堆好鐵，連壓在底下的幾塊青石條也沒放過，全都搬了出來。（石材 +10${t ? `，還打出了${t}` : ''}）`; } },
    ] }) },
  c_duo_mural: { need: ['mo', 'xuan'], with: ['mo', 'xuan'], floors: ['g5', 'g6'], weight: 3, once: true, make: (x) => ({
    title: '陵墓壁畫', text: '墓道兩邊畫滿了壁畫，一幅接著一幅，記的是鎮北將軍的一生。' + ['mo', 'xuan'].filter((id) => x.with(id)).map((id) => COMPANIONS[id].name).join('和') + '一幅一幅看過去，腳步越來越慢。',
    choices: [
      { text: '仔細研讀', fn: () => { x.exp(100); const r = x.dish(5); return `最後一幅，畫的是將軍打勝仗回來以後，擺的一場慶功宴${r ? `，連灶房都畫了進去，廚子手邊擺的正是「${r}」要用的材料` : ''}。（經驗 +100${r ? `、${Cookbook.memo(r)}` : ''}）`; } },
    ] }) },
};

// 救出夥伴後的對話
const EX_RECRUIT = {
  tie: [
    ['tie', '呼，總算得救了！謝謝你們！我叫姜鐵兒，是鑄劍世家的女兒。'],
    ['tie', '我是來找傳說中的「天外隕鐵」的，誰知道坑道突然塌了，把我堵在裡面三天！我只能烤蜥蜴來吃，又沒有鹽，咬起來跟草鞋底一樣……'],
    ['player', '三天？！妳先來我們客棧，吃一頓熱騰騰的飽飯再說。'],
    ['tie', '熱、熱騰騰的飯？！去！馬上就去！放心，我不會白吃的，我幫你們打雜抵飯錢！'],
    ['player', '不用抵啦，就是一頓飯而已。'],
    ['tie', '那怎麼行！我爹說，吃人一碗飯，要還人一把刀！對了，你們灶房的菜刀鈍不鈍？等我吃飽了，先幫你們打三把！走走走，客棧在哪邊？'],
    // v140：隊伍還要往下走，救出來的人先自己去客棧
    ['player', '客棧在山腳下的桃溪鎮，叫雲來客棧。我們還要往裡面走一段，妳先過去，跟店裡的人說是我請妳來的。'],
    ['narr', '姜鐵兒扛起大鐵錘，一路小跑著往坑道外去了。'],
    ['narr', '姜鐵兒加入了！'],
  ],
  xuan: [
    ['xuan', '無量天尊！貧道玄塵，多謝施主救命之恩！'],
    ['xuan', '貧道是偷偷溜下山來捉妖的。結果妖沒捉到，自己還差點變成殭屍的宵夜。'],
    ['player', '要不要來我們客棧歇歇腳？'],
    ['xuan', '客棧？有飯吃嗎？……咳，貧道是說，降妖除魔，義不容辭！'],
    ['player', '（玄塵剛剛先問的明明是有沒有飯吃。）'],
    ['player', '我們還要往裡面走一段。{妳|你}先下山，到桃溪鎮的雲來客棧等我們，跟店裡的人說一聲，就有熱飯吃。'],
    ['narr', '玄塵把最後那張符收進袖子裡，一溜煙往山下跑了。'],
    ['narr', '玄塵加入了！'],
  ],
};

// ============================================================
//  場景背景：每一層都有自己的畫面
// ============================================================
function exRand(str) {
  let a = 2166136261;
  for (const ch of str) { a ^= ch.charCodeAt(0); a = Math.imul(a, 16777619); }
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const BGX = {
  hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; },
  mix(a, b, t) { const A = BGX.hex(a), B = BGX.hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); },
  r(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
  disc(g, cx, cy, rad, c) { for (let dy = -rad; dy <= rad; dy++) { const w = Math.round(Math.sqrt(rad * rad - dy * dy)); BGX.r(g, cx - w, cy + dy, w * 2 + 1, 1, c); } },
  line(g, x0, y0, x1, y1, c, w = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) BGX.r(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); },
  dark(c, t = 0.35) { return BGX.mix(c, '#000000', t); },
  light(c, t = 0.25) { return BGX.mix(c, '#ffffff', t); },

  // —— 道具 ——
  // 舊墓碑：圓拱碑首、豎著的一行刻字、寬碑座，旁邊一小堆香灰
  tomb(g, x, y, c = '#8a8a94') {
    const d = BGX.dark(c), l = BGX.light(c, 0.22), k = BGX.dark(c, 0.6);
    BGX.r(g, x - 7, y - 2, 15, 3, k); BGX.r(g, x - 6, y - 3, 13, 2, d); BGX.r(g, x - 6, y - 3, 13, 1, l);
    BGX.r(g, x - 4, y - 16, 9, 13, c); BGX.r(g, x - 4, y - 16, 1, 13, l); BGX.r(g, x + 4, y - 16, 1, 13, k); BGX.r(g, x + 3, y - 14, 1, 11, d);
    BGX.r(g, x - 5, y - 19, 11, 3, d); BGX.r(g, x - 4, y - 20, 9, 1, c); BGX.r(g, x - 2, y - 21, 5, 1, l); BGX.r(g, x - 5, y - 19, 11, 1, l); BGX.r(g, x - 1, y - 19, 3, 2, k);
    for (let i = 0; i < 5; i++) { BGX.r(g, x - 1, y - 14 + i * 2, i % 2 ? 2 : 3, 1, k); } BGX.r(g, x + 2, y - 9, 1, 3, d);
    BGX.r(g, x + 9, y - 1, 3, 1, k); BGX.r(g, x + 10, y - 4, 1, 3, '#a05a3a');
  },
  branch(g, R, x, y, ang, len, w, c, depth) {
    const x1 = x + Math.cos(ang) * len, y1 = y - Math.sin(ang) * len;
    BGX.line(g, x, y, x1, y1, c, w);
    if (depth <= 0 || len < 4) return;
    for (let i = 0; i < 2; i++) BGX.branch(g, R, x1, y1, ang + (R() - 0.5) * 1.5, len * (0.55 + R() * 0.2), Math.max(1, w - 1), c, depth - 1);
  },
  deadTree(g, R, x, y, h, c) { BGX.r(g, x - 2, y - h * 0.4, 4, h * 0.4, c); BGX.branch(g, R, x, y - h * 0.4, Math.PI / 2 + (R() - 0.5) * 0.3, h * 0.5, 3, c, 4); },
  bones(g, R, x, y) { for (let i = 0; i < 3; i++) { const a = R() * Math.PI; BGX.line(g, x + i * 3, y, x + i * 3 + Math.cos(a) * 5, y - Math.sin(a) * 2, '#d8d4c4'); } },
  skull(g, x, y) { BGX.r(g, x - 2, y - 4, 5, 3, '#e0dccc'); BGX.r(g, x - 1, y - 1, 3, 1, '#e0dccc'); BGX.r(g, x - 1, y - 3, 1, 1, '#1a1010'); BGX.r(g, x + 1, y - 3, 1, 1, '#1a1010'); },
  crow(g, x, y) { BGX.r(g, x - 1, y - 2, 3, 2, '#101010'); BGX.r(g, x - 3, y - 3, 2, 1, '#101010'); BGX.r(g, x + 2, y - 3, 2, 1, '#101010'); BGX.r(g, x + 1, y - 2, 1, 1, '#c03020'); },
  statue(g, x, y, c = '#7a7a70') { const d = BGX.dark(c), l = BGX.light(c, 0.15); BGX.r(g, x - 7, y - 3, 14, 3, d); BGX.r(g, x - 5, y - 24, 10, 21, c); BGX.r(g, x - 4, y - 31, 8, 7, c); BGX.r(g, x - 5, y - 34, 10, 3, d); BGX.r(g, x - 3, y - 28, 2, 1, d); BGX.r(g, x + 1, y - 28, 2, 1, d); BGX.r(g, x - 6, y - 20, 12, 3, l); BGX.r(g, x - 1, y - 17, 2, 12, d); BGX.r(g, x + 4, y - 24, 1, 21, d); },
  brazier(g, x, y, c = '#5a4a3a') { const d = BGX.dark(c); BGX.r(g, x - 7, y - 12, 15, 4, c); BGX.r(g, x - 6, y - 8, 13, 2, d); BGX.r(g, x - 5, y - 6, 2, 6, d); BGX.r(g, x + 4, y - 6, 2, 6, d); BGX.r(g, x - 1, y - 6, 3, 6, c); },
  banner(g, x, y, w, h, c) { const d = BGX.dark(c, 0.3); BGX.r(g, x - w / 2 - 2, y, w + 4, 2, '#3a2a10'); BGX.r(g, x - w / 2, y + 2, w, h, c); BGX.r(g, x - w / 2, y + 2, 1, h, d); BGX.r(g, x - 2, y + 8, 4, h - 16, '#e8c860'); for (let i = 0; i < w; i += 3) BGX.r(g, x - w / 2 + i, y + 2 + h, 2, 3, d); },
  chest(g, x, y, c = '#8a5a2a') { const d = BGX.dark(c); BGX.r(g, x - 8, y - 9, 16, 9, c); BGX.r(g, x - 8, y - 11, 16, 3, BGX.light(c, 0.1)); BGX.r(g, x - 8, y - 6, 16, 1, d); BGX.r(g, x - 1, y - 8, 3, 4, '#f0c040'); BGX.r(g, x - 8, y - 11, 1, 11, d); BGX.r(g, x + 7, y - 11, 1, 11, d); },
  flowers(g, R, x0, x1, y0, y1, c, n) { for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); BGX.r(g, x, y, 1, 3, '#3a6a3a'); BGX.r(g, x - 1, y - 1, 3, 1, c); BGX.r(g, x, y - 2, 1, 1, c); } },
  grass(g, R, y0, y1, c, n) { for (let i = 0; i < n; i++) { const x = R() * 320, y = y0 + R() * (y1 - y0); BGX.r(g, x, y - 2, 1, 2, c); BGX.r(g, x + 1, y - 3, 1, 3, c); } },
  fence(g, x0, x1, y, c) { for (let x = x0; x < x1; x += 7) BGX.r(g, x, y - 12, 2, 12, c); BGX.r(g, x0, y - 9, x1 - x0, 1, c); BGX.r(g, x0, y - 4, x1 - x0, 1, c); },
  lanternString(g, x0, x1, y, sag, cols) { for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0); BGX.r(g, x, y + Math.sin(t * Math.PI) * sag, 1, 1, '#2a1a10'); } const L = []; for (let i = 1; i < 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t, yy = y + Math.sin(t * Math.PI) * sag + 5; BGX.lantern(g, x, yy, cols[i % cols.length]); L.push({ x, y: yy, c: '#ffb060', r: 8 }); } return L; },
  reeds(g, R, x0, x1, y, c) { for (let x = x0; x < x1; x += 2 + R() * 3) { const h = 8 + R() * 14; BGX.r(g, x, y - h, 1, h, c); if (R() < 0.4) BGX.r(g, x - 1, y - h - 3, 2, 4, '#8a6a3a'); } },
  lily(g, x, y, c) { BGX.r(g, x, y - 6, 1, 6, '#3a5a3a'); BGX.r(g, x - 2, y - 8, 1, 2, c); BGX.r(g, x + 2, y - 8, 1, 2, c); BGX.r(g, x - 1, y - 9, 3, 2, c); BGX.r(g, x, y - 11, 1, 2, c); },
};

// 各樓層的背景（回傳光源與動態效果）：畫法在 js/art-04.js、js/art-07.js，深層在 js/heaven.js
const FLOOR_ART = {};
