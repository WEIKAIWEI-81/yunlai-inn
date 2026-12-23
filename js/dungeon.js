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
      return ['熔岩石魔轟然倒下，化作一地焦黑的碎石。', '碎石中間，一團赤紅的火心還在跳。拿回去生火，灶台肯定旺。', '（獲得道具「赤炎火心爐」、石材 +30、名聲 +60）'];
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
      return ['殭屍王發出一聲長嘯，身上的殘甲片片剝落，化作塵土。', '青銅棺裡，靜靜躺著一柄將軍佩刀。', '明天一早，桃溪鎮的茶館大概都在講「少掌櫃夜闖將軍陵」。', '（獲得道具「將軍佩刀」、千年人參 ×2、名聲 +100）'];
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
      return ['玄尾妖狐化作一縷黑煙，消散在月光裡。', '祭壇上的古樹晃了晃，一只銀鈴掉進你手心，叮的一聲。', `（獲得道具「青丘狐仙鈴」、名聲 +120${r ? `，學會仙膳「${r}」` : ''}）`];
    } },
};
const EX_BOSS = { hp: 5.5, atk: 1.6, def: 1.2, exp: 6 };
// v7：一般妖物更耐打、更痛，單靠一個人很難輕鬆打發
const EX_NORMAL = { hp: 1.6, atk: 1.05, def: 1.1, exp: 1.3 };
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
    { id: 'market', name: '桃溪夜市', lv: 1, cost: 6, nodes: 3, ev: 0.85, desc: '人聲鼎沸，空氣裡飄著糖葫蘆和烤串的香味。',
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
    { id: 'q2', name: '廢棄礦坑', lv: 11, cost: 12, nodes: 3, desc: '腐朽的木樑撐著坑道，礦車還停在鐵軌上，像是礦工昨天才收工。',
      loot: [{ k: 'stone', p: 1, n: [3, 6] }, { k: 'curio', id: 'statue', p: 0.08 }, { k: 'money', p: 0.25, n: [10, 40] }, { k: 'tool', p: 0.02 }],
      enemies: ['bat', ['beetle', 16]], special: { 3: 'q_journal' } },
    { id: 'q3', name: '地底暗河', lv: 27, cost: 16, nodes: 3, desc: '漆黑的地底河無聲流淌，岸邊的蘑菇發著幽幽藍光。',
      loot: [{ k: 'stone', p: 1, n: [3, 6] }, { k: 'item', id: 'fish', p: 0.5, n: [1, 2] }, { k: 'item', id: 'mushroom', p: 0.4, n: [1, 2] }, { k: 'curio', id: 'jadepend', p: 0.1 }, { k: 'item', id: 'spring', p: 0.08, n: [1, 1] }],
      enemies: ['lizard', 'cavelizard', ['beetle', 27]], special: { 2: 'q_tie' } },
    { id: 'q4', name: '水晶石窟', lv: 42, cost: 22, nodes: 3, desc: '整座石窟長滿了紫色、青色的水晶，亮得不用點火把。',
      loot: [{ k: 'stone', p: 1, n: [5, 9] }, { k: 'curio', id: 'crystal', p: 0.45 }, { k: 'curio', id: 'inkstone', p: 0.1 }, { k: 'rare', p: 0.12 }, { k: 'tool', p: 0.04 }],
      enemies: ['crystalgolem', 'scorpion'], special: { 3: 'q_meteor' } },
    { id: 'q5', name: '熔岩深淵', lv: 58, cost: 26, nodes: 3, desc: '地底深處的熔岩河翻湧著熱浪，黑曜石的尖塔像一排排獠牙。',
      loot: [{ k: 'stone', p: 1, n: [8, 13] }, { k: 'item', id: 'firepepper', p: 0.3, n: [1, 2] }, { k: 'curio', id: 'vase', p: 0.12 }, { k: 'tool', p: 0.06 }],
      enemies: ['lavalizard', 'emberling'], special: { 3: 'boss_q5' } },
  ] },
  tomb: { name: '荒山古墓', icon: 'curio', month: 2, hint: 'ruinsHint', gain: '古玩、寶物、將軍陵', desc: '荒山上的前朝墓園，最深處據說是鎮北將軍的陵墓。', floors: [
    { id: 'g1', name: '墓園入口', lv: 6, cost: 10, nodes: 3, desc: '石牌坊上的字早已斑駁，歪斜的墓碑在霧裡若隱若現。', ambush: 0.2,
      loot: [{ k: 'item', id: 'mushroom', p: 0.4, n: [1, 2] }, { k: 'money', p: 0.3, n: [10, 30] }, { k: 'curio', id: 'oldcoin', p: 0.15 }],
      enemies: ['wisp', 'wilddog'], special: { 2: 'g_keeper' } },
    { id: 'g2', name: '陰森幽林', lv: 16, cost: 14, nodes: 3, desc: '扭曲的老樹遮住了月光，黑暗中有東西在看著你們。',
      loot: [{ k: 'item', id: 'mushroom', p: 0.6, n: [1, 3] }, { k: 'item', id: 'honey', p: 0.12, n: [1, 1] }, { k: 'item', id: 'lingzhi', p: 0.06, n: [1, 1] }, { k: 'curio', id: 'sword', p: 0.08 }],
      enemies: ['vine', 'owl', ['wisp', 16]], special: { 3: 'g_redrope' } },
    { id: 'g3', name: '墓園深處', lv: 27, cost: 20, nodes: 3, desc: '一排排高大的墳塚，殘破的石塔下鬼火飄搖。',
      loot: [{ k: 'curio', id: 'jadepend', p: 0.18 }, { k: 'curio', id: 'bronze', p: 0.1 }, { k: 'money', p: 0.3, n: [20, 60] }, { k: 'tool', p: 0.03 }],
      enemies: ['zombie', 'skeleton', 'ghostfire'], special: { 2: 'g_stele' } },
    { id: 'g4', name: '亂葬崗', lv: 37, cost: 26, nodes: 3, desc: '血紅的月亮下，土丘連著土丘，烏鴉在枯枝上冷冷地叫著。',
      loot: [{ k: 'curio', id: 'sword', p: 0.18 }, { k: 'curio', id: 'hairpin', p: 0.1 }, { k: 'money', p: 0.3, n: [30, 80] }, { k: 'item', id: 'ginseng', p: 0.04, n: [1, 1] }],
      enemies: [['zombie', 37], 'ghoul', 'wraith'], special: { 3: 'g_xuan' } },
    { id: 'g5', name: '將軍陵墓', lv: 53, cost: 30, nodes: 3, desc: '石砌的墓道兩旁立著石人石馬，火把的光照不到盡頭。',
      loot: [{ k: 'curio', id: 'scrollart', p: 0.14 }, { k: 'curio', id: 'vase', p: 0.12 }, { k: 'money', p: 0.35, n: [40, 120] }, { k: 'tool', p: 0.05 }],
      enemies: ['tombguard', 'boneknight'], special: { 3: 'g_gate' }, gate: 'tombGate', gateText: '封印石門擋住了去路' },
    { id: 'g6', name: '將軍墳堂', lv: 68, cost: 34, nodes: 3, desc: '巨大的墳堂裡，綠色的火盆照著一口青銅巨棺，四周堆滿了陪葬的寶箱。',
      loot: [{ k: 'curio', id: 'vase', p: 0.25 }, { k: 'curio', id: 'pearl', rare: true, p: 0.05 }, { k: 'money', p: 0.5, n: [80, 200] }, { k: 'item', id: 'ginseng', p: 0.12, n: [1, 1] }, { k: 'tool', p: 0.08 }],
      enemies: ['zgeneral', ['tombguard', 68]], special: { 1: 'boss_g6' } },
  ] },
  fox: { name: '狐仙古林', icon: 'osmanthus', month: 5, rep: 1200, gain: '仙材、稀世寶物', desc: '只在深夜出現的林間小徑，盡頭是傳說中的青丘祭壇。', floors: [
    { id: 'f1', name: '林間小徑', lv: 32, cost: 14, nodes: 3, desc: '紅色的牌坊後，石燈籠一盞一盞地亮起，像在為你們引路。',
      loot: [{ k: 'item', id: 'peach', p: 0.5, n: [1, 2] }, { k: 'item', id: 'honey', p: 0.2, n: [1, 1] }, { k: 'item', id: 'osmanthus', p: 0.1, n: [1, 1] }],
      enemies: ['tanuki', 'wildfox'], special: { 2: 'f_wedding' } },
    { id: 'f2', name: '迷霧竹林', lv: 42, cost: 18, nodes: 3, desc: '白霧濃得化不開，每一根竹子看起來都一模一樣。',
      loot: [{ k: 'item', id: 'bamboo', p: 0.7, n: [2, 3] }, { k: 'item', id: 'tea', p: 0.4, n: [1, 2] }, { k: 'item', id: 'spring', p: 0.1, n: [1, 1] }],
      enemies: ['bamboospirit', 'mist'], special: { 2: 'f_maze' } },
    { id: 'f3', name: '狐火溪谷', lv: 53, cost: 24, nodes: 3, desc: '溪谷裡飄著一團團藍色的狐火，照得溪水像撒滿了星星。',
      loot: [{ k: 'item', id: 'fish', p: 0.4, n: [1, 2] }, { k: 'item', id: 'lotus', p: 0.1, n: [1, 1] }, { k: 'item', id: 'goldcarp', p: 0.05, n: [1, 1] }, { k: 'curio', id: 'foxjade', rare: true, p: 0.03 }],
      enemies: ['foxfire', 'redfox'], special: { 3: 'f_hermit' } },
    { id: 'f4', name: '月下狐冢', lv: 63, cost: 28, nodes: 3, desc: '大得嚇人的月亮底下，一座座小狐冢和石狐像，四周開滿白色的彼岸花。',
      loot: [{ k: 'item', id: 'osmanthus', p: 0.22, n: [1, 1] }, { k: 'curio', id: 'foxjade', rare: true, p: 0.08 }, { k: 'curio', id: 'hairpin', p: 0.18 }, { k: 'tool', p: 0.06 }],
      enemies: ['foxguard', 'phantom'], special: { 2: 'f_grave' } },
    { id: 'f5', name: '青丘祭壇', lv: 73, cost: 32, nodes: 3, desc: '懸崖上的古老祭壇，神木上掛滿紅繩與燈籠，星空近得伸手可及。',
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
      { text: '進去翻翻看', fn: () => { const n = U.randInt(30, 80); x.money(n); x.stone(4); x.exp(10); return `在破櫃子裡找到礦工藏的私房錢 ${n} 文，還有幾塊鑿好的石料。（石材 +4）`; } },
      { text: '不打擾了', fn: () => '你們對著「閒人勿進」的木牌拜了拜，就走了。' },
    ] }) },
  q_journal: { once: true, make: (x) => ({
    title: '礦工工簿', text: '坑道深處躺著一本被水泡皺的工簿，字寫得很潦草。',
    choices: [
      { text: '翻開來看', fn: () => { x.exp(15); x.flag('tieHint', true); return '「第三天，暗河那頭傳來叮叮噹噹的打鐵聲，是誰在那裡？」工簿到這裡就斷了。（更深的「地底暗河」好像有人被困）'; } },
    ] }) },
  q_tie: { cond: (x) => !x.G.companions.tie, make: (x) => ({
    title: '被困的少女', text: '暗河邊傳來叮叮噹噹的聲音。一個綁著頭巾的少女揮著大鐵錘，正被一群大蜥蜴團團圍住！',
    choices: [
      { text: '衝上去救人！', fn: () => { x.fight('cavelord', { elite: true, after: 'recruit_tie' }); return '「撐住！我們來了！」'; } },
      { text: '先退到一旁，再想辦法', fn: () => '你們悄悄退開了。身後的錘聲還沒停。' },
    ] }) },
  // v138（2026-12-18 使用者要求）：隕鐵菜刀不再當場打好。姜鐵兒把隕鐵帶回客棧，隔天早上才演打刀（story.js 的 s2_forge）
  //   meteorDay＝拿到隕鐵的那天（打刀至少隔一天）；meteorTie＝姜鐵兒自己帶回去的（蠻力撬的是古玩，打刀時用掉那件古玩）
  q_meteor: { cond: (x) => !x.flag('meteorTaken'), make: (x) => ({
    title: '天外隕鐵', text: '石窟盡頭，一塊漆黑的石頭嵌在岩壁裡，表面泛著星光般的細紋。',
    choices: [
      { text: '讓姜鐵兒動手', req: () => x.has('smith'), reqText: '需要姜鐵兒同行',
        fn: () => { x.flag('meteorTaken', true); x.flag('meteorTie', true); x.flag('meteorDay', G.day); x.aff(6); return '「天外隕鐵！真的有！」姜鐵兒雙眼發亮，連忙把黑石鑿下來，用布包了好幾層，揹在背上。（取得天外隕鐵，好感 +6）'; } },
      { text: '用蠻力撬下來（體力 -15）', req: () => x.has('strong') || x.attr('str') >= 35, reqText: '需要體魄 ≥ 350',
        fn: () => { x.flag('meteorTaken', true); x.flag('meteorDay', G.day); x.stamina(-15); x.curio('meteor'); return '費了好大的勁，才把那塊黑石撬了下來。（獲得古玩「天外隕鐵」）'; } },
      { text: '記下位置，改天再來', fn: () => '這石頭不太尋常。下次找個懂打鐵的人來看看。' },
    ] }) },
  boss_q5: { boss: 'lavagolem', cond: (x) => !x.boss('lavagolem'), make: bossEvent('lavagolem', '深淵的盡頭，熔岩不停地翻湧。一個用岩漿和黑曜石堆成的巨人站了起來，兩隻眼睛冒著火。是熔岩石魔！') },

  // —— 古墓 ——
  g_keeper: { make: (x) => ({
    title: '守墓人', text: '墓園門口的小屋裡住著一位駝背的老守墓人，正就著油燈補衣服。',
    choices: [
      { text: '聽他講古', fn: () => { x.exp(12); const first = !x.flag('keeperTold'); x.flag('keeperTold', true); if (first) x.flag('keeperDay', x.G.day);   // v138：救人、家書都隔天以後
        // 第一次聽（古墓夜哭這一步）：先講亂葬崗被困的人，下一步的提示接的就是這件事
        // v153：多周目玄塵這一輪是在古墓門口遇到的（Story.xuan52），沒有被困：老人講的是在門口貼符的那一位
        if (first && !x.G.companions.xuan) return Story.xuan52() ? '「前陣子常有個{小道姑|小道士}在墓園門口貼符，說是要上山捉妖。符貼了好幾次都掉下來……」（經驗 +12）'
          : '「亂葬崗那頭，前陣子有個{小道姑|小道士}進去捉妖，被屍群圍了好幾天，到現在還沒見人出來……」（經驗 +12）';
        return U.pick([
        '「墓園深處有一塊無字碑，要識字的人才看得出其中的門道。」', Story.xuan52() ? (x.G.companions.xuan ? '「前陣子在墓園門口貼符的那個{小道姑|小道士}，聽說住進鎮上的客棧了。」' : '「前陣子常有個{小道姑|小道士}在墓園門口貼符，說是要上山捉妖。」')
          : x.G.companions.xuan ? '「亂葬崗那頭，前陣子有個{小道姑|小道士}進去捉妖，聽說被人救出來了。」' : '「亂葬崗那頭，前陣子有個{小道姑|小道士}進去捉妖，被屍群圍了好幾天……」',
        '「將軍陵最裡面那道石門是鎖著的。鑰匙？聽說被墓裡一隻很兇的東西帶走了。」', x.boss('zombieking') ? '「鎮北將軍總算睡下了。墓園這些年，從沒這麼安靜過。」' : '「殭屍王啊……那是前朝的鎮北將軍，戰死以後怨氣一直散不掉。聽說牠力氣大得嚇人，一揮手就能把石碑打成兩截。」',
        '「幽林裡那棵老槐樹下，常有個穿嫁衣的姑娘在哭。可憐啊，她等的人沒回來。」', '「將軍的親兵就葬在墓園深處和亂葬崗一帶，聽說有人把將軍的家書一起埋了……」']) + '（經驗 +12）'; } },
      { text: '買他的護身符（-50 文）', req: () => x.G.money >= 50, reqText: '銀兩不足',
        fn: () => { x.money(-50); x.buff('ward', 0.85); return '「戴著它，那些東西就不太敢近身了。」（本次探索受到的傷害 -15%）'; } },
      { text: '打聲招呼就走', fn: () => '老人點點頭：「夜裡涼，早點回去。」' },
    ] }) },
  g_redrope: { once: true, make: (x) => ({
    title: '老槐樹下的紅繩', text: '一棵老槐樹上繫滿了褪色的紅繩。樹下有一個穿著嫁衣的女子背對著你們，正在低聲哭泣。',
    choices: [
      { text: '煮一碗喜宴湯給她', req: () => x.has('cook') || x.pattr('cook') >= 30, reqText: '需要阿蓮同行或少掌櫃廚藝 ≥ 300',
        fn: () => { const r = x.recipe(4); const c = x.curio('hairpin'); x.aff(3); return `「是家鄉的味道……」女子喝完湯，就化成點點螢光散開了。樹下留著一支${c}${r ? `，還有一張寫著「${r}」做法的紙條（已學會）` : ''}。`; } },
      { text: '讓胡九娘和她說說話', req: () => x.has('spirit'), reqText: '需要胡九娘同行',
        fn: () => { const c = x.curio('jadepend'); x.aff(5); return `胡九娘輕聲跟她說了幾句話，女子終於轉過身來，含著眼淚笑了一下，然後消失在月色裡。（獲得古玩「${c}」，好感 +5）`; } },
      { text: '悄悄離開', fn: () => '你們躡手躡腳地走開了，可是哭聲一直跟到林子外面。' },
    ] }) },
  g_stele: { once: true, make: (x) => ({
    title: '無字碑', text: '一塊巨大的石碑立在墓群中央，碑面光滑，一個字也沒有。',
    choices: [
      { text: '讓白墨仔細端詳', req: () => x.has('scholar') || x.pattr('charm') >= 35, reqText: '需要白墨同行或少掌櫃口才 ≥ 350',
        fn: () => { x.exp(40); return `「這不是無字碑，是古法陰刻的遇水顯紋！」白墨潑上一瓢清水，細得像頭髮的刻痕吸了水，慢慢浮現出來，指出碑後藏著暗格。（獲得 ${x.treasure()}，經驗 +40）`; } },
      { text: '讓玄塵用符咒照照', req: () => x.has('exorcist'), reqText: '需要玄塵同行',
        fn: () => { x.exp(40); return `符紙一貼，碑面浮出一行金字：「錢財不要外露，藏在石碑後面」。（獲得 ${x.treasure()}，經驗 +40）`; } },
      { text: '摸摸看有沒有機關', fn: () => { if (Math.random() < 0.3) return `摸了半天，居然真的按到一塊鬆動的石頭！（獲得 ${x.treasure()}）`; x.stamina(-5); return '摸了半天什麼也沒有，還被石頭刮破了手。（體力 -5）'; } },
    ] }) },
  g_xuan: { cond: (x) => !x.G.companions.xuan && Story.dayAfter('keeperDay'), make: (x) => ({
    title: '被困的{小道姑|小道士}', text: '亂葬崗中央，一個{小道姑|小道士}站在用硃砂畫的圓圈裡，手裡的符紙只剩最後一張。圈外，殭屍一層又一層地圍著{她|他}……',
    choices: [
      { text: '殺進去救人！', fn: () => { x.fight('horde', { elite: true, after: 'recruit_xuan' }); return '「{小道姑|小道士}，撐住！」'; } },
      { text: '先撤退，養足精神再來', fn: () => '{小道姑|小道士}眼睜睜看著你們走了。最後那張符，不知道還能撐多久。' },
    ] }) },
  g_gate: { cond: (x) => !x.flag('tombGate'), make: (x) => ({
    title: '封印石門', text: '一扇巨大的石門擋住了去路，門上貼滿褪色的符紙，正中刻著一行字：「非勇、非智、非法，不得入。」',
    choices: [
      { text: '讓玄塵破除封印', req: () => x.has('exorcist'), reqText: '需要玄塵同行',
        fn: () => { x.flag('tombGate', true); x.exp(30); return '玄塵咬破指尖，在門上畫了一道血符：「天地無極，乾坤借法——開！」石門轟然洞開。'; } },
      { text: '讓白墨解開謎題', req: () => x.has('scholar'), reqText: '需要白墨同行',
        fn: () => { x.flag('tombGate', true); x.exp(30); return '「『非勇、非智、非法』，這六個字看起來是在擋人，其實是照古陣三才排的生門位。」白墨照順序輕輕推了碑側的三處暗紋，石門轟隆一聲向內敞開。'; } },
      { text: '讓胡九娘看看', req: () => x.has('spirit'), reqText: '需要胡九娘同行',
        fn: () => { x.flag('tombGate', true); x.exp(30); return '「這種小把戲，五百年前就見過了。」胡九娘輕輕一推，門後的機關就鬆開了。'; } },
      { text: '用蠻力撞開（體力 -30）', req: () => x.has('strong') || x.attr('str') >= 45, reqText: '需要鐵山、姜鐵兒同行或體魄 ≥ 450',
        fn: () => { x.flag('tombGate', true); x.stamina(-30); return '一下、兩下、三下——「轟！」石門被硬生生撞出一個大洞。（體力 -30）'; } },
      { text: '先記下來，改天再來', fn: () => '看來得找個懂法術、懂學問，或是力氣大的夥伴同行。' },
    ] }) },
  boss_g6: { boss: 'zombieking', cond: (x) => !x.boss('zombieking'), make: (x) => ({
    title: '殭屍王', text: '墳堂正中，青銅巨棺慢慢打開。一具身披殘甲的殭屍坐了起來，額頭上的符紙沒有風卻自己燒了起來。牠就是前朝的鎮北將軍，殭屍王！',
    choices: [
      { text: '念出將軍家書，再迎戰', req: () => x.flag('generalLetter'), reqText: '需要「將軍家書」',
        fn: () => { x.fight('zombieking', { weak: 0.7 }); return '你展開家書，一字一句念了出來。殭屍王的動作停住了，眼睛裡的血光也暗了一些……（殭屍王的生命 -30%）'; } },
      { text: '迎戰！', fn: () => { x.fight('zombieking'); return '「上吧！」'; } },
      { text: '先撤退，養足精神再來', fn: () => '你們悄悄退了回來。' },
    ] }) },

  // —— 狐林 ——
  f_wedding: { once: true, make: (x) => ({
    title: '狐嫁女', text: '樹林裡忽然亮起一串燈籠，一支迎親隊伍安安靜靜地走了過去。抬轎的、吹嗩吶的，全都是穿著紅衣的狐狸。',
    choices: [
      { text: '屏住氣，靜靜看著', fn: () => { x.flag('foxWedding', true); const id = x.randRare(); x.item(id, 2); return `隊伍走遠以後，路邊留下了一個小紅包，裡面是 ${INGREDIENTS[id].name} ×2。這是狐狸給的喜錢。`; } },
      { text: '跟上去瞧瞧', fn: () => {
        if (x.has('spirit')) { const c = x.curio('foxjade'); return `胡九娘笑著跟新娘子打了聲招呼。新娘子回送了她一枚${c}。`; }
        x.stamina(-12); return '一眨眼，隊伍就不見了，你們在林子裡繞了大半天才走出來。（體力 -12）'; } },
    ] }) },
  f_maze: { make: (x) => ({
    title: '竹林迷陣', text: '你們在濃霧裡走了半天，結果又回到了原地……',
    choices: [
      { text: '讓青苗問問竹子', req: () => x.has('herb'), reqText: '需要青苗同行',
        fn: () => { x.item('spring', 2); x.exp(20); return '「竹子說，往有水聲的地方走！」青苗領著你們找到了一眼靈泉。（靈泉水 ×2，經驗 +20）'; } },
      { text: '讓胡九娘帶路', req: () => x.has('spirit'), reqText: '需要胡九娘同行',
        fn: () => { x.item('osmanthus', 1); x.exp(20); return '胡九娘輕輕笑了一聲，霧氣就自己散開了，路邊還開著一株月桂。（月桂花 ×1，經驗 +20）'; } },
      { text: '硬闖出去（體力 -12）', fn: () => { x.stamina(-12); return '你們撞了好幾次竹子，總算繞了出來。（體力 -12）'; } },
    ] }) },
  f_hermit: { once: true, make: (x) => ({
    title: '溪谷隱士', text: '溪邊坐著一位白鬚老人，他正用狐火烤魚，香味一陣一陣飄過來。「{年輕人|小姑娘}，要不要嚐一口？」',
    choices: [
      { text: '恭敬地請教料理之道', req: () => x.pattr('cook') >= 40 || x.has('cook'), reqText: '需要阿蓮同行或少掌櫃廚藝 ≥ 400',
        fn: () => { const r = x.recipe(5, '仙膳'); if (r) return `老人哈哈大笑，把仙膳「${r}」的做法全部教給了你，一轉眼就不見了。你也把他烤魚的手法記了下來。`; x.exp(60); return '老人看了看你，說：「你學得夠多啦。」說完他就化成一陣清風不見了。不過你把他烤魚的手法記了下來。（經驗 +60）'; } },
      { text: '謝過老人家，吃了魚', fn: () => { x.stamina(20); return '魚肉又鮮又甜，一口吃下去全身都暖洋洋的。你一邊吃一邊看，把老人烤魚的手法記了下來。（體力 +20）'; } },
    ] }) },
  // v139：九月初五九娘說完二十年前的事以後，就找不到小狐冢了（任務卡上打叉）
  f_grave: { cond: (x) => !x.flag('foxGraveJiu') && !x.flag('m3Truth'), make: (x) => ({
    title: '狐冢往事', text: '月光下有一座小小的狐冢，墓碑上刻著：「吾友小狐之墓」。那字跡……居然和叔父的字一模一樣。',
    choices: [
      // v138：九娘先在好感 60 的羈絆事件說過心事，而且隔天以後才會在墓前說起往事
      { text: '問問胡九娘', req: () => x.who === 'jiu' && Story.bonds('jiu') >= 2 && Story.bondAfter('jiu'), reqText: x.who === 'jiu' ? '九娘看著墓碑，什麼也沒說' : '需要胡九娘同行',
        fn: () => { x.flag('foxGraveJiu', true); x.aff(10); x.c.attr.charm = Math.min(100, x.c.attr.charm + 3); return '胡九娘在墓前站了很久。「……這是當年他替我立的。他救了我以後，我傷還沒好，就自己跑回林子裡去了。他找不到我，大概以為我傷重死了。」她輕輕撫過碑上的字。「傻瓜，我還活著呢。」（胡九娘好感 +10、口才 +30）'; } },
      { text: '獻上一炷香', fn: () => { if (Math.random() < 0.35) return `墓前的土裡露出一角玉光。（獲得古玩「${x.curio('foxjade')}」）`; x.exp(15); return '你們恭恭敬敬地拜了三拜。（經驗 +15）'; } },
    ] }) },
  boss_f5: { boss: 'blackfox', cond: (x) => !x.boss('blackfox'), make: bossEvent('blackfox', '祭壇上的神木沒有風卻搖了起來，紅繩上的鈴鐺一齊響起。一隻通體漆黑、身後拖著好幾條尾巴的巨狐從樹影中走了出來：「人類……也敢踏進青丘？」') },

  // —— 各處隨機事件 ——
  chest: { floors: ['q2', 'q3', 'q4', 'q5', 'g3', 'g4', 'g5', 'g6', 'f3', 'f4', 'f5'], weight: 1.2, make: (x) => ({
    title: '布滿灰塵的木箱', text: '角落裡擺著一只舊木箱，鎖頭早就鏽壞了。',
    choices: [
      { text: '打開看看', fn: () => {
        if (Math.random() < 0.25) { x.fight(U.pick(KEY101.foes(Explore.run, x.floor.enemies)), { elite: true }); return '箱蓋才剛掀開，裡面的東西就張開了嘴！'; }
        return `箱子裡有 ${x.treasure()}！`; } },
      { text: '不碰為妙', fn: () => '還是小心一點比較好。' },
    ] }) },
  spring: { floors: ['q3', 'g2', 'f2', 'f3'], weight: 1, make: (x) => ({
    title: '清泉', text: '岩縫裡湧出一股清冽的泉水，四周長著青苔。',
    choices: [
      { text: '喝幾口歇歇腳', fn: () => { const n = U.randInt(12, 20); x.stamina(n); return `泉水很甘甜，喝下去以後疲勞都消失了。（體力 +${n}）`; } },
      { text: '裝一壺帶回去', fn: () => { x.item('spring', 1); return '你們小心地裝了一壺。（靈泉水 ×1）'; } },
    ] }) },
  shrine: { floors: ['q1', 'g1', 'g3', 'f1', 'f4'], weight: 0.8, make: (x) => ({
    title: '小土地廟', text: '路邊有座只有半人高的小土地廟，香爐裡還插著幾根燒完的香。',
    choices: [
      { text: '投 10 文香油錢，拜一拜', req: () => x.G.money >= 10, reqText: '銀兩不足', fn: () => { x.money(-10); x.buff('luck', 1.5); return '心裡踏實多了。（本次探索更容易找到東西）'; } },
      { text: '坐在廟簷下歇一會', fn: () => { x.stamina(8); return '靠著廟牆休息了一陣子。（體力 +8）'; } },
    ] }) },
  herbalist: { floors: ['q1', 'q2', 'g1', 'g2', 'f1', 'f2'], weight: 0.8, make: (x) => ({
    title: '迷路的採藥人', text: '一個背著竹簍的採藥人坐在路邊，腳踝腫了一大塊。',
    choices: [
      { text: '扶他一程（體力 -6）', fn: () => { x.stamina(-6); x.rep(3); const id = U.pick(['mushroom', 'honey', 'dates']); x.item(id, 2); return `採藥人不停地道謝，還硬塞給你們兩份${INGREDIENTS[id].name}。（名聲 +3）`; } },
      { text: '告訴他下山的路', fn: () => '採藥人道了謝，一拐一拐地走了。' },
    ] }) },
  campfire: { floors: ['q2', 'q4', 'g4', 'f3'], weight: 0.8, make: (x) => ({
    title: '熄滅的營火', text: '路邊有一堆剛熄滅不久的營火，旁邊還有幾根沒燒完的柴。',
    choices: [
      { text: '重新生火休息', fn: () => {
        if (Math.random() < 0.3) { x.fight(U.pick(x.floor.enemies)); return '火光引來了不速之客！'; }
        x.stamina(15); return '暖烘烘的火讓大家的精神都好了起來。（體力 +15）'; } },
      { text: '繼續趕路', fn: () => '你們踢散了灰燼，繼續前進。' },
    ] }) },

  // ============ 季節與節令限定（seasons：0 春 1 夏 2 秋 3 冬；months：月份） ============
  s_peach: { seasons: [0], floors: ['river', 'f1'], weight: 2.5, once: true, make: (x) => ({
    title: '桃花流水', text: '上游的桃花開了，粉色的花瓣順著溪水一片片漂下來，在月光下看起來就像一條花河。',
    choices: [
      { text: '撈些花瓣和落果', fn: () => { x.item('peach', 3); return '你們撈了滿滿一兜，還撿到幾顆熟透的仙桃。（仙桃 ×3）'; } },
      { text: '和同伴並肩賞花', req: () => !!x.run.mate, reqText: '需要同伴', fn: () => { x.aff(6); return `${x.name}輕聲說：「明年……也一起來看吧。」（好感 +6）`; } },
    ] }) },
  s_qingming: { seasons: [0], floors: ['g1', 'g3'], weight: 2.5, once: true, make: (x) => ({
    title: '清明掃墓人', text: '一位白髮老婦人提著竹籃，正在吃力地替一座沒有人祭拜的孤墳拔草。',
    choices: [
      { text: '幫忙整理墳頭（體力 -6）', fn: () => { x.stamina(-6); x.rep(5); const r = x.recipe(3, '家常'); return `老婦人一直道謝，還把籃子裡的青團分給你們吃${r ? `，還教了「${r}」的做法` : ''}。（名聲 +5）`; } },
      { text: '上一炷香', fn: () => { x.buff('ward', 0.85); return '香的煙慢慢升了起來，四周的陰氣好像淡了一些。（本次探索受到的傷害 -15%）'; } },
    ] }) },
  s_shoots: { seasons: [0], floors: ['f2', 'g2'], weight: 2.5, once: true, make: (x) => ({
    title: '春筍破土', text: '一場春雨過後，竹根旁冒出了一片嫩黃的筍尖。',
    choices: [
      { text: '挖筍', fn: () => { const n = x.has('herb') ? 6 : 3; x.item('bamboo', n); return `你們挖了 ${n} 根鮮嫩的春筍${x.has('herb') ? '，青苗還找到了最肥的那幾根' : ''}。（竹筍 ×${n}）`; } },
    ] }) },
  s_firefly: { seasons: [1], floors: ['river', 'f1', 'g2'], weight: 2, make: (x) => ({
    title: '流螢之夜', text: '草叢裡飛起成千上萬的螢火蟲，亮到你們能看清楚彼此的臉。',
    choices: [
      { text: '靜靜欣賞', fn: () => { x.aff(4); x.stamina(8); return '看著看著，連疲勞都忘了。（好感 +4、體力 +8）'; } },
      { text: '抓幾隻裝進紗燈', fn: () => { x.rep(3); return '你們把螢火蟲裝進紗燈，準備帶回去掛在客棧門口。這麼亮的燈，路過的人一定會停下來看。（名聲 +3）'; } },
    ] }) },
  s_coldspring: { seasons: [1], floors: ['q3'], weight: 2.5, once: true, make: (x) => ({
    title: '地底寒泉', text: '現在明明是盛夏，地底暗河旁邊卻有一眼冒著寒氣的泉水，岩壁上還結滿了冰晶。',
    choices: [
      { text: '裝幾壺回去', fn: () => { x.item('spring', 2); return '用寒泉水鎮過的甜湯，客人一定喜歡。（靈泉水 ×2）'; } },
      { text: '痛快地喝幾口', fn: () => { x.stamina(22); return '泉水冰得透進骨頭裡，身上的暑氣一下子全消了！（體力 +22）'; } },
    ] }) },
  s_ghostfest: { months: [7], floors: ['g2', 'g3', 'g4'], weight: 3, once: true, make: (x) => ({
    title: '中元普渡', text: '七月是鬼門打開的時候。墓園裡飄滿了沒有人祭拜的遊魂。牠們不會害人，只是肚子餓。',
    choices: [
      { text: '擺上供品（-60 文）', req: () => x.G.money >= 60, reqText: '銀兩不足', fn: () => { x.money(-60); x.rep(12); x.buff('ward', 0.8); return '遊魂們吃飽以後就一個一個散開了，有幾個還回頭向你們作了個揖。（名聲 +12、本次探索受到的傷害 -20%）'; } },
      { text: '讓玄塵誦經超度', req: () => x.with('xuan'), reqText: '需要玄塵同行', fn: () => { x.exp(80); const c = x.curio(null, true); return `玄塵盤腿坐了下來，把一卷經從頭念到尾。念完最後一句，一個老鬼走上前，留下一件「${c}」當作謝禮。（經驗 +80）`; } },
      { text: '繞道而行', fn: () => '你們悄悄繞開了。' },
    ] }) },
  s_lantern: { months: [8], floors: ['market'], weight: 3, once: true, make: (x) => ({
    title: '中秋燈謎', text: '夜市掛滿了花燈，每盞燈下面都掛著一張謎題，只要猜中就能拿走彩頭。',
    choices: [
      { text: '讓白墨出手', req: () => x.with('mo'), reqText: '需要白墨同行', fn: () => { x.item('osmanthus', 2); x.money(120); return '白墨一連猜中了十二題，攤主只好哭喪著臉把彩頭全部搬了出來。（月桂花 ×2、120 文）'; } },
      { text: '自己試試', fn: () => { if (x.pattr('charm') >= 20 || Math.random() < 0.4) { x.item('osmanthus', 1); return '猜中了一題！（月桂花 ×1）'; } return '一題都沒猜中……只好買了盞兔子燈安慰自己。'; } },
    ] }) },
  s_maple: { seasons: [2], floors: ['f1', 'f3'], weight: 2.5, once: true, make: (x) => ({
    title: '楓林狐影', text: '滿山都是紅色的楓葉，有幾隻小狐狸在落葉堆裡打滾玩耍。',
    choices: [
      { text: '讓胡九娘打聲招呼', req: () => x.with('jiu'), reqText: '需要胡九娘同行', fn: () => { const c = x.curio('foxjade'); x.aff(5); return `小狐狸們圍著胡九娘撒嬌，臨走之前還叼來了一塊${c}。（好感 +5）`; } },
      { text: '遠遠看著就好', fn: () => { x.item('osmanthus', 1); return '狐狸們跑遠以後，落葉堆裡留下了一枝月桂。（月桂花 ×1）'; } },
    ] }) },
  s_autumn: { seasons: [2], floors: ['g2', 'q1'], weight: 2.5, once: true, make: (x) => ({
    title: '秋收山貨', text: '已經是深秋了，樹林裡到處都是熟透的山貨。',
    choices: [
      { text: '撿個痛快', fn: () => { x.item('mushroom', 3); x.item('dates', 3); x.item('honey', 1); return '香菇、紅棗、野蜂蜜，你們裝了滿滿一大袋回去。（香菇 ×3、紅棗 ×3、蜂蜜 ×1）'; } },
    ] }) },
  s_icefish: { seasons: [3], floors: ['river'], weight: 3, once: true, make: (x) => ({
    title: '冰上垂釣', text: '溪面結了厚厚一層冰。你們鑿開一個冰洞，放下釣線……',
    choices: [
      { text: '耐心等待', fn: () => { x.item('fish', 3); if (Math.random() < 0.35 || x.attr('speed') >= 25) { x.item('goldcarp', 1); return '你們釣上了三條肥魚，最後竟然還釣到一條金鱗鯉！（鮮魚 ×3、金鱗鯉 ×1）'; } return '你們凍得一直跺腳，總算釣上了三條肥魚。（鮮魚 ×3）'; } },
    ] }) },
  s_hotspring: { seasons: [3], floors: ['q2', 'q3', 'f3'], weight: 2, make: (x) => ({
    title: '雪夜溫泉', text: '岩縫裡冒著白霧，原來是一眼天然的溫泉。外面飄著雪，泉水卻是暖洋洋的。',
    choices: [
      { text: '泡一泡再走', fn: () => { x.stamina(25); x.aff(3); return '你們從頭暖到腳，疲勞全都消失了。（體力 +25、好感 +3）'; } },
    ] }) },
  s_snowfox: { seasons: [3], floors: ['f4', 'f5'], weight: 2.5, once: true, make: (x) => ({
    title: '雪夜白狐', text: '雪地裡有一隻全身雪白的狐狸蹲在狐冢前面，好像在等誰。',
    choices: [
      { text: '讓胡九娘上前', req: () => x.with('jiu'), reqText: '需要胡九娘同行', fn: () => { const c = x.curio('pearl'); x.aff(6); return `白狐和胡九娘互相看了很久，最後牠在雪地上留下一顆${c}，就消失在風雪裡了。（好感 +6）`; } },
      { text: '分牠一些乾糧', fn: () => { x.exp(40); x.buff('luck', 1.4); return '白狐吃完以後朝你們點了點頭，然後帶著你們繞過一段危險的路。（經驗 +40、本次探索更容易找到東西）'; } },
    ] }) },
  s_newyear: { months: [12], floors: ['market'], weight: 3, once: true, make: (x) => ({
    title: '年貨大街', text: '快要過年了，夜市裡擺滿了南北各地的年貨，到處都是叫賣的聲音。',
    choices: [
      { text: '辦年貨（-100 文）', req: () => x.G.money >= 100, reqText: '銀兩不足', fn: () => { x.money(-100); const a = x.randRare(), b = x.randRare(); x.item(a, 1); x.item(b, 1); x.item('ham', 3); return `你們買到了${INGREDIENTS[a].name}、${INGREDIENTS[b].name}，還有三條上好的火腿。`; } },
      { text: '逛逛就好', fn: () => { x.aff(3); return '熱熱鬧鬧地逛了一圈。（好感 +3）'; } },
    ] }) },

  // ============ 需要前置事件（flag） ============
  p_letter: { flag: 'keeperTold', floors: ['g3', 'g4'], weight: 3, once: true, cond: () => Story.dayAfter('keeperDay') && (!G.companions.xuan || Story.joinAfter('xuan')), make: (x) => ({
    title: '將軍的家書', text: '一座半塌的墳裡露出一只鏽蝕的鐵匣。守墓人說過，將軍的親兵就葬在這一帶……',
    choices: [
      { text: '打開鐵匣', fn: () => { x.flag('generalLetter', true); x.exp(30); return '匣裡是一封泛黃的家書，落款「鎮北將軍」，寫的全是問妻兒冷暖的話。念給殭屍王聽，說不定有用。（獲得「將軍家書」，經驗 +30）'; } },
    ] }) },
  p_foxgift: { flag: 'foxWedding', floors: ['f3', 'f4'], weight: 3, once: true, make: (x) => ({
    title: '狐新娘的回禮', text: '溪邊站著一位穿紅嫁衣的姑娘，身後拖著一條毛茸茸的尾巴。她就是那天晚上的狐新娘！「那天晚上，謝謝你們沒有打擾我們。」',
    choices: [
      { text: '收下回禮', fn: () => { x.item('osmanthus', 2); x.item('lingzhi', 1); x.aff(3); x.buff('luck', 1.3); return '她送了你們兩枝月桂和一株靈芝，還說今晚狐林的路會好走一些。（月桂花 ×2、靈芝 ×1、本次探索更容易找到東西）'; } },
    ] }) },
  // v138（2026-12-18 使用者要求）：要先在客棧打好隕鐵菜刀（姜鐵兒在刀上認出爹的鑿痕），而且至少隔一天才會遇到。
  //   蠻力撬回隕鐵、古玩又已經不在身上（沒辦法打刀）的話，照舊拿到隕鐵就會遇到
  p_tiefather: { need: ['tie'], with: ['tie'], flag: 'meteorTaken', floors: ['q4', 'q5'], weight: 3, once: true,
    cond: () => { const f = G.dungeon.flags; return G.tools.includes('meteorknife') ? G.day > (Number.isFinite(f.tieForged) ? f.tieForged : -1) : (!f.meteorTie && !(G.curios || []).includes('meteor')); },
    make: (x) => ({
    title: '父親的鑄劍爐', text: '石窟深處有一座廢棄的鑄劍爐，爐壁上刻著一個「姜」字。姜鐵兒愣住了。',
    choices: [
      // v149（2026-12-19 使用者要求「姜鐵兒的事件給的道具太多，少一個」）：不再給「姜家祖傳鍛鎚」（跟專屬支線的「爹的鐵砧錘」重複）。
      //   鐵兒看爐邊石頭上的錘痕，學會爹開大料的手法（隕鐵開天錘的條件改成 tieFather 這個旗標）
      { text: '陪她走近看看', fn: () => { x.flag('tieFather', true); x.affTo('tie', 8); return '「這是爹的爐子……原來他真的在這裡鍛過鐵。」爐邊的大石頭上留著好幾道很深的錘痕，都是斜著打下去的。鐵兒照著那幾道痕比了比，掄起自己的錘子往石頭上一砸，石頭從中間裂成兩半。「原來爹是這樣開大料的。」（姜鐵兒好感 +8）'; } },
    ] }) },

  // ============ 需要招攬特定夥伴（need：已加入客棧；with：要帶在身邊） ============
  c_mo_books: { need: ['mo'], with: ['mo'], floors: ['market'], weight: 3, once: true, make: (x) => ({
    // v161（作者 2026-12-20 回報「表現很奇怪」）：重寫。白墨的稱呼跟著主角性別變（{她|他}），學到的菜寫清楚是殘卷裡的一頁
    title: '舊書攤的孤本', text: '夜市角落有個舊書攤，攤主是個打瞌睡的老頭。白墨從一疊發黃的舊書裡抽出一本線裝冊子，手指微微發抖：「這、這是《食經》的殘卷！聽說早就失傳了……」老頭眼睛都沒睜開：「一百二十文，不講價。」',
    choices: [
      { text: '買下來（-120 文）', req: () => x.G.money >= 120, reqText: '銀兩不足', fn: () => { x.money(-120); x.affTo('mo', 5); const r = x.recipe(4); return r ? `白墨等不及回去，就著攤子的燈翻了起來。殘卷被蟲蛀了大半，只有一頁還看得清楚，寫的是「${r}」的做法。白墨一個字一個字抄下來，嘴角一路都沒放下來過。（學會「${r}」、白墨好感 +5）` : '白墨把書抱在懷裡，一路走一路翻。蟲蛀得太厲害，一道完整的菜都拼不出來，{她|他}還是說，光是看到前人寫的字就值得了。（白墨好感 +5）'; } },
      { text: '讓白墨跟攤主講價', fn: () => { if (Math.random() < 0.5) { const r = x.recipe(3); return r ? `白墨從紙張、裝訂一路講到書裡蛀了幾頁，老頭聽得頭昏腦脹，揮揮手：「好好好，散掉的那幾頁送你們，書我留著賣別人。」散頁上剛好有一道完整的菜，是「${r}」。（學會「${r}」）` : '白墨從紙張、裝訂一路講到書裡蛀了幾頁，老頭聽得頭昏腦脹，最後塞給你們一本舊曆書，叫你們別再吵他睡覺。'; } x.affTo('mo', 2); return '老頭睜開一隻眼：「懂行的人才會跟我講價。一百二十文，少一文都不賣。」白墨只好依依不捨地把書放回去。（白墨好感 +2）'; } },
    ] }) },
  c_miao_lingzhi: { need: ['miao'], with: ['miao'], floors: ['g2', 'f2', 'f3'], weight: 3, once: true, make: (x) => ({
    title: '千年靈芝', text: '青苗忽然蹲下來，撥開一叢枯草：「這裡、這裡！它在跟我打招呼！」',
    choices: [
      { text: '小心採下', fn: () => { x.item('lingzhi', 2); const g = Math.random() < 0.5; if (g) x.item('ginseng', 1); x.affTo('miao', 4); return `一株巴掌大的靈芝${g ? '，旁邊竟然還長著一支人參' : ''}！（靈芝 ×2${g ? '、千年人參 ×1' : ''}、青苗好感 +4）`; } },
    ] }) },
  // v140：爹娘上門道謝改到隔天早上（story-09.js 的 v140_cavein，名聲 +15 在那裡給）
  c_shan_cavein: { need: ['shan'], floors: ['q2', 'q3'], weight: 3, once: true, make: (x) => ({
    title: '坑道塌方', text: '前面傳來轟隆一聲巨響，是坑道塌了！碎石堆裡有人在喊救命，原來是幾個偷偷跑來挖礦的少年。',
    choices: [
      { text: '讓鐵山撐住橫樑', req: () => x.with('shan'), reqText: '需要鐵山同行', fn: () => { x.stone(8); x.exp(30); x.flag('caveinDay', G.day); return '鐵山扛住了千斤重的橫樑，少年們一個一個爬了出來，每個人頭上都挨了他一記爆栗。少年們問了客棧的名字，說回去要讓爹娘上門道謝。（石材 +8、經驗 +30）'; } },
      { text: '動手搬石頭（體力 -20）', fn: () => { x.stamina(-20); x.rep(8); return '你們搬了大半個時辰，總算把人救出來了。（名聲 +8）'; } },
    ] }) },
  c_qing_sword: { with: ['qing'], floors: ['g4', 'g5'], weight: 2.5, once: true, make: (x) => ({
    title: '劍冢', text: '亂石堆裡插著數不清的斷劍。忽然有一股劍意對準了蘇嵐，還傳來一個聲音：「拔劍。」',
    choices: [
      { text: '讓蘇嵐應戰', fn: () => { x.fight(['swordwill', 42], { elite: true, after: 'qing_sword' });   /* v157：劇情異種無名劍意（battle-11 的 v157storyel） */ return '「青嵐劍派蘇嵐，請賜教！」'; } },
      { text: '拉著蘇嵐離開', fn: () => '蘇嵐被你拉著走，還回頭看了好幾眼。' },
    ] }) },
  c_lian_herbs: { with: ['lian'], floors: ['river', 'q1', 'g1'], weight: 2.5, once: true, make: (x) => ({
    title: '野菜地', text: '阿蓮眼睛一亮：「這一片都是能吃的野菜！包餛飩最好吃了！」',
    choices: [
      { text: '幫她一起挖', fn: () => { x.item('veg', 4); const c = x.G.companions.lian; c.attr.cook = Math.min(100, c.attr.cook + 1); x.aff(3); return '你們挖了一大把野菜，阿蓮說明天要包一桌野菜餛飩。（青菜 ×4、阿蓮廚藝 +10、好感 +3）'; } },
    ] }) },
  c_jiu_friend: { need: ['jiu'], with: ['jiu'], floors: ['market', 'f1'], weight: 3, once: true, make: (x) => ({
    title: '五百年的老相識', text: '一個賣糖人的老頭盯著胡九娘看了半天：「……九姑娘？妳一點都沒變啊！」',
    choices: [
      { text: '聽他們敘舊', fn: () => { const c = x.curio('foxjade'); x.aff(6); return `原來老頭是一隻修成人形的老狸貓。分別的時候，他塞給胡九娘一塊${c}，說：「替我向二十年前請妳吃麵的那個人類小子問好。」（好感 +6）`; } },
    ] }) },
  c_xuan_array: { need: ['xuan'], with: ['xuan'], floors: ['g3', 'g5'], weight: 3, once: true, make: (x) => ({
    title: '師父的符陣', text: '玄塵在一座石台前面停了下來：「這是我師父留下來的鎮邪陣……它的陣眼鬆動了。」',
    choices: [
      { text: '幫{她|他}重新布陣', fn: () => { x.exp(60); x.buff('ward', 0.75); x.aff(5); return '陣法重新亮了起來，四周的陰氣一下子退得乾乾淨淨。（經驗 +60、本次探索受到的傷害 -25%、好感 +5）'; } },
    ] }) },
  c_tie_scrap: { with: ['tie'], floors: ['q1', 'q2'], weight: 2.5, once: true, make: (x) => ({
    title: '廢鐵山', text: '姜鐵兒在一堆廢棄礦具前挽起袖子：「這些都還能回爐！」',
    choices: [
      { text: '讓她挑', fn: () => { x.stone(10); const t = Math.random() < 0.5 ? x.tool() : null; return `鐵兒挑出一堆好鐵，順手連壓在下頭的幾塊上好青石條也一起搬了回來……（石材 +10${t ? `，還打出了${t}` : ''}）`; } },
    ] }) },
  c_duo_mural: { need: ['mo', 'xuan'], with: ['mo', 'xuan'], floors: ['g5', 'g6'], weight: 3, once: true, make: (x) => ({
    title: '陵墓壁畫', text: '墓道兩邊畫滿了壁畫，上面記著鎮北將軍的一生。白墨和玄塵在壁畫前面站了很久。',
    choices: [
      { text: '仔細研讀', fn: () => { x.exp(100); const r = x.recipe(5); return `最後一幅壁畫畫的是將軍打勝仗回來的慶功宴${r ? `，宴席上的菜式居然一道一道都畫了下來（學會「${r}」）` : ''}。（經驗 +100）`; } },
    ] }) },
};

// 救出夥伴後的對話
const EX_RECRUIT = {
  tie: [
    ['tie', '呼……可算得救了！謝謝你們！我叫姜鐵兒，是鑄劍世家的女兒。'],
    ['tie', '我是來找傳說中的「天外隕鐵」的，誰知坑道一塌把我堵裡頭三天，連鹽都沒有，烤蜥蜴咬起來跟草鞋底一樣……'],
    ['player', '聽起來太慘了，要不要先來我們客棧吃頓熱騰騰的飽飯？'],
    ['tie', '熱、熱騰騰的飯？！去！馬上就去！……放心，我可以幫你們打雜抵飯錢！'],
    ['player', '不用抵啦，就請妳吃頓飯而已……'],
    ['tie', '那哪行！我爹說吃人一碗飯，要還人一把刀！對了，你們灶房菜刀鈍不鈍？吃完我先幫你們打三把！走走走，客棧在哪邊？'],
    // v140：隊伍還要往下走，救出來的人先自己去客棧
    ['player', '客棧在山腳下的桃溪鎮，叫雲來客棧。我們還要往裡面走一段，妳先過去，跟店裡的人說是我請的。'],
    ['narr', '姜鐵兒扛起大鐵錘，一路小跑著往坑道外去了。'],
    ['narr', '姜鐵兒加入了！'],
  ],
  xuan: [
    ['xuan', '無量天尊……貧道玄塵，多謝施主救命之恩！'],
    ['xuan', '貧道是偷偷溜下山來捉妖的，結果妖沒有捉到，自己還差點被殭屍當成宵夜……'],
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
  vgrad(g, y0, y1, c0, c1) { const n = Math.max(1, y1 - y0); for (let y = y0; y < y1; y += 2) BGX.r(g, 0, y, 320, 2, BGX.mix(c0, c1, (y - y0) / n)); },
  disc(g, cx, cy, rad, c) { for (let dy = -rad; dy <= rad; dy++) { const w = Math.round(Math.sqrt(rad * rad - dy * dy)); BGX.r(g, cx - w, cy + dy, w * 2 + 1, 1, c); } },
  glow(g, cx, cy, rad, c, a = 0.12) { g.save(); g.globalAlpha = a; for (let k = rad; k > 1; k -= Math.max(2, rad / 5)) BGX.disc(g, cx, cy, Math.round(k), c); g.restore(); },
  stars(g, R, n, y1, c = '#c8c8f0') { for (let i = 0; i < n; i++) BGX.r(g, R() * 320, R() * y1, 1, 1, R() < 0.25 ? '#ffffff' : c); },
  moon(g, x, y, rad, c = '#f4f0d8', halo = '#f8f4e0') { BGX.glow(g, x, y, rad * 3, halo, 0.06); BGX.disc(g, x, y, rad, c); BGX.disc(g, x - rad * 0.35, y - rad * 0.2, Math.max(1, Math.round(rad * 0.22)), BGX.mix(c, '#a09878', 0.35)); BGX.disc(g, x + rad * 0.3, y + rad * 0.35, Math.max(1, Math.round(rad * 0.15)), BGX.mix(c, '#a09878', 0.3)); },
  ridge(g, R, baseY, amp, c, step = 4, rough = 0.5) { let h = amp * (0.3 + R() * 0.5); for (let x = 0; x < 320; x += step) { h = Math.max(2, Math.min(amp, h + (R() - 0.5) * amp * rough)); BGX.r(g, x, baseY - h, step, 200, c); } },
  ground(g, y, c, c2, R, n = 160) { BGX.r(g, 0, y, 320, 180 - y, c); for (let i = 0; i < n; i++) BGX.r(g, R() * 320, y + 1 + R() * (179 - y), 1 + (R() < 0.3 ? 1 : 0), 1, c2); },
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
  grave(g, x, y, w, c, stele) {
    const h = Math.round(w * 0.45), d = BGX.dark(c, 0.25);
    for (let dy = 0; dy < h; dy++) { const ww = Math.round(w * Math.sqrt(1 - (dy / h) ** 2)); BGX.r(g, x - ww, y - dy, ww * 2, 1, dy < 2 ? d : c); BGX.r(g, x - ww, y - dy, 2, 1, BGX.light(c, 0.12)); }
    if (stele) { BGX.r(g, x - 5, y - h - 10, 10, 14, stele); BGX.r(g, x - 6, y - h - 12, 12, 2, BGX.dark(stele, 0.3)); BGX.r(g, x - 1, y - h - 7, 2, 7, BGX.dark(stele, 0.4)); }
  },
  branch(g, R, x, y, ang, len, w, c, depth) {
    const x1 = x + Math.cos(ang) * len, y1 = y - Math.sin(ang) * len;
    BGX.line(g, x, y, x1, y1, c, w);
    if (depth <= 0 || len < 4) return;
    for (let i = 0; i < 2; i++) BGX.branch(g, R, x1, y1, ang + (R() - 0.5) * 1.5, len * (0.55 + R() * 0.2), Math.max(1, w - 1), c, depth - 1);
  },
  deadTree(g, R, x, y, h, c) { BGX.r(g, x - 2, y - h * 0.4, 4, h * 0.4, c); BGX.branch(g, R, x, y - h * 0.4, Math.PI / 2 + (R() - 0.5) * 0.3, h * 0.5, 3, c, 4); },
  tree(g, R, x, y, h, trunk, leaf, leaf2) { BGX.r(g, x - 2, y - h, 4, h, trunk); for (let i = 0; i < 7; i++) BGX.disc(g, x + (R() - 0.5) * h * 0.8, y - h + (R() - 0.6) * h * 0.4, Math.round(h * (0.16 + R() * 0.14)), i % 2 ? leaf : leaf2); },
  pine(g, x, y, h, c) { const d = BGX.dark(c, 0.3); BGX.r(g, x - 1, y - h * 0.25, 3, h * 0.25, '#2a1a10'); for (let i = 0; i < 3; i++) { const top = y - h + i * h * 0.22, hh = h * 0.4; for (let k = 0; k < hh; k++) { const w = Math.round(k * (0.55 + i * 0.08)); BGX.r(g, x - w, top + k, w * 2 + 1, 1, k > hh - 2 ? d : c); } } },
  bamboo(g, R, x, y, h, c) { const d = BGX.dark(c, 0.3); BGX.r(g, x, y - h, 3, h, c); BGX.r(g, x + 2, y - h, 1, h, d); for (let k = y - 8; k > y - h; k -= 10 + Math.floor(R() * 4)) { BGX.r(g, x - 1, k, 5, 1, d); if (R() < 0.5) BGX.line(g, x + 3, k, x + 10, k - 4, c); else BGX.line(g, x, k, x - 7, k - 3, c); } },
  rock(g, x, y, w, h, c) { const d = BGX.dark(c), l = BGX.light(c); for (let dy = 0; dy < h; dy++) { const t = dy / h; const ww = Math.round(w * (0.55 + 0.45 * Math.sqrt(t))); BGX.r(g, x - ww / 2, y - h + dy, ww, 1, c); } BGX.r(g, x - w * 0.22, y - h + 1, w * 0.25, 2, l); BGX.r(g, x - w / 2, y - 2, w, 2, d); },
  crystal(g, x, y, h, w, c) { const l = BGX.light(c, 0.45), d = BGX.dark(c, 0.3); for (let k = 0; k < h; k++) { const t = k / h; const ww = Math.max(1, Math.round(w * (t < 0.3 ? t / 0.3 : 1))); BGX.r(g, x - ww / 2, y - h + k, ww, 1, c); BGX.r(g, x - ww / 2, y - h + k, Math.max(1, ww / 3), 1, l); BGX.r(g, x + ww / 2 - 1, y - h + k, 1, 1, d); } },
  stal(g, x, y, len, w, c, down = true) { for (let k = 0; k < len; k++) { const ww = Math.max(1, Math.round(w * (1 - k / len))); BGX.r(g, x - ww / 2, down ? y + k : y - k, ww, 1, c); } },
  mush(g, x, y, c) { BGX.r(g, x, y - 3, 1, 3, '#d8e8e0'); BGX.r(g, x - 2, y - 5, 5, 2, c); BGX.r(g, x - 1, y - 6, 3, 1, c); },
  lantern(g, x, y, c = '#d83a2a') { BGX.r(g, x, y - 6, 1, 3, '#2a1a10'); BGX.r(g, x - 2, y - 3, 5, 6, c); BGX.r(g, x - 3, y - 2, 7, 4, c); BGX.r(g, x - 2, y - 4, 5, 1, '#3a2a10'); BGX.r(g, x - 2, y + 3, 5, 1, '#3a2a10'); BGX.r(g, x - 1, y - 1, 1, 2, BGX.light(c, 0.5)); },
  stoneLantern(g, x, y, c = '#8a8a80') { const d = BGX.dark(c); BGX.r(g, x - 4, y - 2, 9, 2, d); BGX.r(g, x - 1, y - 10, 3, 8, c); BGX.r(g, x - 3, y - 15, 7, 5, c); BGX.r(g, x - 2, y - 14, 5, 3, '#f0d070'); BGX.r(g, x - 5, y - 17, 11, 2, d); BGX.r(g, x - 1, y - 19, 3, 2, d); },
  bones(g, R, x, y) { for (let i = 0; i < 3; i++) { const a = R() * Math.PI; BGX.line(g, x + i * 3, y, x + i * 3 + Math.cos(a) * 5, y - Math.sin(a) * 2, '#d8d4c4'); } },
  skull(g, x, y) { BGX.r(g, x - 2, y - 4, 5, 3, '#e0dccc'); BGX.r(g, x - 1, y - 1, 3, 1, '#e0dccc'); BGX.r(g, x - 1, y - 3, 1, 1, '#1a1010'); BGX.r(g, x + 1, y - 3, 1, 1, '#1a1010'); },
  coffin(g, x, y, c = '#4a2a1a', open = false) { const d = BGX.dark(c); BGX.r(g, x - 12, y - 6, 24, 6, c); BGX.r(g, x - 12, y - 1, 24, 1, d); BGX.r(g, x - 12, y - 6, 3, 6, d); if (open) { BGX.r(g, x - 4, y - 12, 22, 3, c); BGX.r(g, x - 4, y - 10, 22, 1, d); } else BGX.r(g, x - 13, y - 8, 26, 2, BGX.light(c, 0.1)); },
  crow(g, x, y) { BGX.r(g, x - 1, y - 2, 3, 2, '#101010'); BGX.r(g, x - 3, y - 3, 2, 1, '#101010'); BGX.r(g, x + 2, y - 3, 2, 1, '#101010'); BGX.r(g, x + 1, y - 2, 1, 1, '#c03020'); },
  statue(g, x, y, c = '#7a7a70') { const d = BGX.dark(c), l = BGX.light(c, 0.15); BGX.r(g, x - 7, y - 3, 14, 3, d); BGX.r(g, x - 5, y - 24, 10, 21, c); BGX.r(g, x - 4, y - 31, 8, 7, c); BGX.r(g, x - 5, y - 34, 10, 3, d); BGX.r(g, x - 3, y - 28, 2, 1, d); BGX.r(g, x + 1, y - 28, 2, 1, d); BGX.r(g, x - 6, y - 20, 12, 3, l); BGX.r(g, x - 1, y - 17, 2, 12, d); BGX.r(g, x + 4, y - 24, 1, 21, d); },
  pillar(g, x, y, w, h, c) { const d = BGX.dark(c), l = BGX.light(c, 0.15); BGX.r(g, x - w / 2, y - h, w, h, c); BGX.r(g, x - w / 2, y - h, 2, h, l); BGX.r(g, x + w / 2 - 2, y - h, 2, h, d); BGX.r(g, x - w / 2 - 2, y - 4, w + 4, 4, d); BGX.r(g, x - w / 2 - 2, y - h, w + 4, 4, d); },
  torch(g, x, y) { BGX.r(g, x - 1, y, 3, 8, '#4a3020'); BGX.r(g, x - 2, y, 5, 2, '#2a1a10'); },
  brazier(g, x, y, c = '#5a4a3a') { const d = BGX.dark(c); BGX.r(g, x - 7, y - 12, 15, 4, c); BGX.r(g, x - 6, y - 8, 13, 2, d); BGX.r(g, x - 5, y - 6, 2, 6, d); BGX.r(g, x + 4, y - 6, 2, 6, d); BGX.r(g, x - 1, y - 6, 3, 6, c); },
  banner(g, x, y, w, h, c) { const d = BGX.dark(c, 0.3); BGX.r(g, x - w / 2 - 2, y, w + 4, 2, '#3a2a10'); BGX.r(g, x - w / 2, y + 2, w, h, c); BGX.r(g, x - w / 2, y + 2, 1, h, d); BGX.r(g, x - 2, y + 8, 4, h - 16, '#e8c860'); for (let i = 0; i < w; i += 3) BGX.r(g, x - w / 2 + i, y + 2 + h, 2, 3, d); },
  chest(g, x, y, c = '#8a5a2a') { const d = BGX.dark(c); BGX.r(g, x - 8, y - 9, 16, 9, c); BGX.r(g, x - 8, y - 11, 16, 3, BGX.light(c, 0.1)); BGX.r(g, x - 8, y - 6, 16, 1, d); BGX.r(g, x - 1, y - 8, 3, 4, '#f0c040'); BGX.r(g, x - 8, y - 11, 1, 11, d); BGX.r(g, x + 7, y - 11, 1, 11, d); },
  archway(g, x, y, w, h, c, roof) { const d = BGX.dark(c); BGX.r(g, x - w / 2, y - h, 5, h, c); BGX.r(g, x + w / 2 - 5, y - h, 5, h, c); BGX.r(g, x - w / 2 + 4, y - h, 1, h, d); BGX.r(g, x - w / 2 - 6, y - h - 4, w + 12, 5, c); BGX.r(g, x - w / 2 - 2, y - h + 6, w + 4, 3, c); BGX.r(g, x - 8, y - h + 1, 16, 5, BGX.dark(c, 0.15)); BGX.r(g, x - w / 2 - 9, y - h - 8, w + 18, 4, roof); BGX.r(g, x - w / 2 - 11, y - h - 6, 3, 2, roof); BGX.r(g, x + w / 2 + 8, y - h - 6, 3, 2, roof); },
  frame(g, x, y, w, h, c = '#6a4a2a') { const d = BGX.dark(c); BGX.r(g, x - w / 2, y - h, 4, h, c); BGX.r(g, x + w / 2 - 4, y - h, 4, h, c); BGX.r(g, x - w / 2 - 3, y - h - 4, w + 6, 5, c); BGX.r(g, x - w / 2 - 3, y - h, w + 6, 1, d); BGX.r(g, x - w / 2 + 3, y - h, 1, h, d); },
  rails(g, y, c = '#6a6a6a') { BGX.r(g, 0, y, 320, 1, c); BGX.r(g, 0, y + 5, 320, 1, c); for (let x = 2; x < 320; x += 9) BGX.r(g, x, y - 1, 3, 8, '#4a3020'); BGX.r(g, 0, y, 320, 1, c); BGX.r(g, 0, y + 5, 320, 1, c); },
  minecart(g, x, y) { BGX.r(g, x - 12, y - 12, 24, 9, '#5a4a40'); BGX.r(g, x - 13, y - 13, 26, 2, '#7a6a5a'); BGX.r(g, x - 10, y - 15, 20, 3, '#8a8a90'); BGX.r(g, x - 7, y - 17, 8, 3, '#7a7a80'); BGX.disc(g, x - 7, y - 2, 2, '#2a2a2a'); BGX.disc(g, x + 7, y - 2, 2, '#2a2a2a'); },
  crane(g, x, y) { BGX.r(g, x - 2, y - 70, 4, 70, '#5a3a20'); BGX.line(g, x, y - 66, x + 46, y - 74, '#5a3a20', 3); BGX.line(g, x, y - 40, x + 22, y - 66, '#4a3018', 2); BGX.r(g, x + 44, y - 72, 1, 30, '#c8b890'); BGX.rock(g, x + 44, y - 34, 12, 9, '#a8a098'); BGX.r(g, x - 8, y - 4, 16, 4, '#4a3018'); },
  water(g, R, y0, y1, c) { BGX.r(g, 0, y0, 320, y1 - y0, c); for (let i = 0; i < 40; i++) BGX.r(g, R() * 320, y0 + 2 + R() * (y1 - y0 - 3), 4 + R() * 10, 1, BGX.light(c, 0.15 + R() * 0.15)); },
  lava(g, R, y0, y1) { BGX.r(g, 0, y0, 320, y1 - y0, '#e8601a'); BGX.r(g, 0, y0, 320, 2, '#ffd060'); for (let i = 0; i < 50; i++) BGX.r(g, R() * 320, y0 + 2 + R() * (y1 - y0 - 3), 3 + R() * 9, 1, R() < 0.5 ? '#ffb030' : '#c03a10'); },
  flowers(g, R, x0, x1, y0, y1, c, n) { for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0); BGX.r(g, x, y, 1, 3, '#3a6a3a'); BGX.r(g, x - 1, y - 1, 3, 1, c); BGX.r(g, x, y - 2, 1, 1, c); } },
  grass(g, R, y0, y1, c, n) { for (let i = 0; i < n; i++) { const x = R() * 320, y = y0 + R() * (y1 - y0); BGX.r(g, x, y - 2, 1, 2, c); BGX.r(g, x + 1, y - 3, 1, 3, c); } },
  fence(g, x0, x1, y, c) { for (let x = x0; x < x1; x += 7) BGX.r(g, x, y - 12, 2, 12, c); BGX.r(g, x0, y - 9, x1 - x0, 1, c); BGX.r(g, x0, y - 4, x1 - x0, 1, c); },
  houses(g, R, baseY, c) { let x = -10; while (x < 330) { const w = 30 + R() * 30, h = 14 + R() * 18; BGX.r(g, x, baseY - h, w, h + 10, c); BGX.r(g, x - 5, baseY - h - 4, w + 10, 4, c); BGX.r(g, x - 7, baseY - h - 6, 3, 2, c); BGX.r(g, x + w + 4, baseY - h - 6, 3, 2, c); if (R() < 0.6) BGX.r(g, x + w * 0.3, baseY - h + 5, 4, 4, '#e8a040'); x += w + 6 + R() * 8; } },
  stall(g, x, y, roof, cloth) { BGX.r(g, x - 20, y - 30, 2, 30, '#4a3020'); BGX.r(g, x + 18, y - 30, 2, 30, '#4a3020'); for (let i = 0; i < 6; i++) BGX.r(g, x - 24 + i, y - 34 + i, 48 - i * 2, 1, i % 2 ? roof : BGX.light(roof, 0.2)); BGX.r(g, x - 22, y - 12, 44, 3, '#6a4a2a'); BGX.r(g, x - 20, y - 9, 40, 9, cloth); for (let i = 0; i < 5; i++) BGX.r(g, x - 16 + i * 8, y - 15, 5, 3, ['#f0c040', '#e05040', '#70c060', '#f0f0e0', '#d08040'][i]); },
  lanternString(g, x0, x1, y, sag, cols) { for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0); BGX.r(g, x, y + Math.sin(t * Math.PI) * sag, 1, 1, '#2a1a10'); } const L = []; for (let i = 1; i < 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t, yy = y + Math.sin(t * Math.PI) * sag + 5; BGX.lantern(g, x, yy, cols[i % cols.length]); L.push({ x, y: yy, c: '#ffb060', r: 8 }); } return L; },
  bridge(g, x, y, w, c) { const d = BGX.dark(c); for (let i = 0; i <= w; i++) { const t = i / w; const yy = y - Math.sin(t * Math.PI) * 14; BGX.r(g, x + i, yy, 1, 4, c); BGX.r(g, x + i, yy + 4, 1, 1, d); if (i % 6 === 0) BGX.r(g, x + i, yy - 6, 1, 6, d); } for (let i = 0; i <= w; i++) { const t = i / w; BGX.r(g, x + i, y - Math.sin(t * Math.PI) * 14 - 6, 1, 1, d); } },
  willow(g, R, x, y) { BGX.r(g, x - 3, y - 50, 6, 50, '#3a2a1a'); for (let i = 0; i < 26; i++) { const sx = x - 26 + R() * 52, len = 20 + R() * 26; for (let k = 0; k < len; k++) BGX.r(g, sx + Math.sin(k / 6) * 1.5, y - 56 + k, 1, 1, R() < 0.5 ? '#2a5a2a' : '#3a6a30'); } BGX.disc(g, x, y - 56, 14, '#2a4a24'); },
  reeds(g, R, x0, x1, y, c) { for (let x = x0; x < x1; x += 2 + R() * 3) { const h = 8 + R() * 14; BGX.r(g, x, y - h, 1, h, c); if (R() < 0.4) BGX.r(g, x - 1, y - h - 3, 2, 4, '#8a6a3a'); } },
  altar(g, x, y, c = '#8a8a90') { const d = BGX.dark(c); BGX.r(g, x - 34, y - 6, 68, 6, d); BGX.r(g, x - 28, y - 12, 56, 6, c); BGX.r(g, x - 20, y - 22, 40, 10, c); BGX.r(g, x - 20, y - 22, 40, 2, BGX.light(c, 0.2)); BGX.r(g, x - 6, y - 30, 12, 8, d); BGX.r(g, x - 3, y - 34, 6, 4, '#c8a040'); },
  sacredTree(g, R, x, y) { BGX.r(g, x - 6, y - 70, 12, 70, '#4a3020'); BGX.r(g, x - 9, y - 6, 18, 6, '#3a2418'); for (let i = 0; i < 12; i++) BGX.disc(g, x + (R() - 0.5) * 80, y - 80 + (R() - 0.5) * 36, 10 + Math.round(R() * 10), i % 2 ? '#1e3a2a' : '#2a4a34'); BGX.r(g, x - 7, y - 50, 14, 2, '#e03030'); BGX.r(g, x - 7, y - 46, 14, 1, '#f0e0c0'); const L = []; for (let i = 0; i < 5; i++) { const lx = x - 34 + i * 17, ly = y - 66 + (i % 2) * 10; BGX.r(g, lx, ly - 10, 1, 10, '#e03030'); BGX.lantern(g, lx, ly + 3, '#e04030'); L.push({ x: lx, y: ly + 3, c: '#ffa050', r: 7 }); } return L; },
  foxShrine(g, x, y, c = '#c8c4bc') { const d = BGX.dark(c, 0.3); BGX.r(g, x - 9, y - 3, 18, 3, d); BGX.r(g, x - 6, y - 14, 12, 11, c); BGX.r(g, x - 8, y - 17, 16, 3, '#b83030'); BGX.r(g, x - 2, y - 10, 4, 7, '#2a1a1a'); BGX.r(g, x - 14, y - 9, 4, 6, c); BGX.r(g, x - 14, y - 11, 1, 2, c); BGX.r(g, x - 11, y - 11, 1, 2, c); BGX.r(g, x + 10, y - 9, 4, 6, c); BGX.r(g, x + 10, y - 11, 1, 2, c); BGX.r(g, x + 13, y - 11, 1, 2, c); },
  lily(g, x, y, c) { BGX.r(g, x, y - 6, 1, 6, '#3a5a3a'); BGX.r(g, x - 2, y - 8, 1, 2, c); BGX.r(g, x + 2, y - 8, 1, 2, c); BGX.r(g, x - 1, y - 9, 3, 2, c); BGX.r(g, x, y - 11, 1, 2, c); },
  eyes(g, x, y, c) { BGX.r(g, x, y, 2, 1, c); BGX.r(g, x + 5, y, 2, 1, c); },
  pagoda(g, x, y, c) { for (let i = 0; i < 5; i++) { const w = 26 - i * 4, yy = y - i * 13; BGX.r(g, x - w / 2, yy - 10, w, 10, c); BGX.r(g, x - w / 2 - 5, yy - 12, w + 10, 2, c); } BGX.r(g, x - 1, y - 74, 2, 10, c); },
  blocks(g, y0, y1, c) { const d = BGX.dark(c, 0.25), l = BGX.light(c, 0.08); BGX.r(g, 0, y0, 320, y1 - y0, c); for (let y = y0, row = 0; y < y1; y += 12, row++) { BGX.r(g, 0, y, 320, 1, d); for (let x = (row % 2) * 14; x < 320; x += 28) { BGX.r(g, x, y, 1, 12, d); BGX.r(g, x + 1, y + 1, 26, 1, l); } } },
};

// 各樓層的背景（回傳光源與動態效果）
const FLOOR_ART = {
  market(g, R) {
    BGX.vgrad(g, 0, 110, '#10142e', '#3a2442'); BGX.stars(g, R, 30, 60);
    BGX.houses(g, R, 108, '#1a1226'); BGX.houses(g, R, 116, '#261a2c');
    BGX.ground(g, 120, '#4a3a34', '#5a4840', R, 100);
    for (let y = 126; y < 180; y += 9) BGX.r(g, 0, y, 320, 1, '#3a2c28');
    const L = [...BGX.lanternString(g, -10, 330, 30, 14, ['#e04030', '#f0a030']), ...BGX.lanternString(g, 20, 300, 52, 10, ['#f0a030', '#e04030'])];
    BGX.stall(g, 50, 132, '#b83a2a', '#e8d8b0'); BGX.stall(g, 160, 128, '#3a6aa0', '#e0c890'); BGX.stall(g, 272, 132, '#4a8a4a', '#e8d8b0');
    return { L, fx: ['lights'] };
  },
  river(g, R) {
    BGX.vgrad(g, 0, 104, '#0c1230', '#283858'); BGX.stars(g, R, 60, 90); BGX.moon(g, 250, 32, 11);
    BGX.ridge(g, R, 104, 26, '#18223e', 4, 0.6); BGX.ridge(g, R, 108, 14, '#1a2a30', 3, 0.5);
    BGX.r(g, 0, 104, 320, 14, '#1e3024'); BGX.water(g, R, 118, 150, '#18304e');
    for (let i = 0; i < 8; i++) BGX.r(g, 244 + (R() - 0.5) * 10, 120 + i * 4, 6 + R() * 10, 1, '#c8c8a0');
    BGX.ground(g, 150, '#24402a', '#2e5034', R, 80); BGX.grass(g, R, 150, 180, '#3a6a3a', 70);
    BGX.willow(g, R, 34, 150); BGX.bridge(g, 200, 120, 80, '#6a4a30'); BGX.reeds(g, R, 100, 180, 152, '#4a6a3a'); BGX.reeds(g, R, 286, 320, 152, '#4a6a3a');
    return { L: [], fx: ['fireflies'] };
  },
  q1(g, R) {
    BGX.vgrad(g, 0, 100, '#241a36', '#6a4a58'); BGX.stars(g, R, 25, 50);
    BGX.ridge(g, R, 96, 30, '#3a2c3a', 6, 0.4);
    for (let i = 0; i < 6; i++) { const x = i * 58 + R() * 10, h = 30 + R() * 30; BGX.r(g, x, 128 - h, 56, h, '#8a8078'); BGX.r(g, x, 128 - h, 56, 3, '#a8a098'); BGX.r(g, x + 54, 128 - h, 2, h, '#6a625a'); for (let k = 0; k < 3; k++) BGX.r(g, x + 4 + R() * 40, 128 - h + 6 + R() * (h - 10), 10, 1, '#6a625a'); }
    BGX.ground(g, 128, '#5a5048', '#6a6058', R, 220);
    BGX.rock(g, 110, 156, 26, 16, '#9a9088'); BGX.rock(g, 128, 160, 18, 10, '#8a8078'); BGX.rock(g, 282, 158, 30, 18, '#9a9088'); BGX.rock(g, 300, 164, 16, 9, '#7a7068');
    BGX.crane(g, 180, 132); BGX.lantern(g, 176, 88, '#e0a030');
    return { L: [{ x: 176, y: 88, c: '#ffc060', r: 9 }], fx: ['dust'] };
  },
  q2(g, R) {
    BGX.r(g, 0, 0, 320, 180, '#2a1e16');
    for (let i = 0; i < 400; i++) BGX.r(g, R() * 320, R() * 140, 2 + R() * 4, 1 + R() * 2, R() < 0.5 ? '#36281e' : '#22180f');
    BGX.vgrad(g, 0, 20, '#120c08', '#2a1e16');
    BGX.ground(g, 140, '#3a2c22', '#4a3a2c', R, 160); BGX.rails(g, 160);
    const L = [];
    for (const x of [40, 150, 260]) { BGX.frame(g, x, 140, 70, 108); BGX.lantern(g, x, 46, '#e0a030'); L.push({ x, y: 46, c: '#ffb050', r: 12 }); }
    BGX.minecart(g, 210, 160); BGX.rock(g, 100, 142, 16, 8, '#5a4a3a'); BGX.rock(g, 300, 144, 20, 10, '#5a4a3a');
    return { L, fx: ['lights', 'drips'] };
  },
  q3(g, R) {
    BGX.vgrad(g, 0, 180, '#0a161c', '#14262c');
    for (let i = 0; i < 300; i++) BGX.r(g, R() * 320, R() * 130, 2 + R() * 3, 1, '#0e1e24');
    for (let x = 0; x < 320; x += 10 + R() * 14) BGX.stal(g, x, 0, 10 + R() * 30, 4 + R() * 6, '#1e3238');
    BGX.r(g, 0, 118, 320, 14, '#1a2a2a'); BGX.water(g, R, 132, 152, '#0c2a3a');
    BGX.ground(g, 152, '#1e2e2a', '#283a34', R, 120);
    const L = [];
    for (let i = 0; i < 14; i++) { const x = R() * 320, y = i < 7 ? 120 + R() * 8 : 156 + R() * 18; BGX.mush(g, x, y, '#40e0d0'); L.push({ x, y: y - 5, c: '#60f0e0', r: 5 }); }
    BGX.rock(g, 70, 132, 24, 12, '#2a3a3a'); BGX.rock(g, 250, 132, 30, 14, '#2a3a3a');
    return { L, fx: ['lights', 'drips', 'sparkles'] };
  },
  q4(g, R) {
    BGX.vgrad(g, 0, 180, '#140c24', '#2a1a40');
    for (let x = 0; x < 320; x += 14 + R() * 16) BGX.stal(g, x, 0, 8 + R() * 22, 5 + R() * 6, '#2a1c3c');
    g.save(); g.globalAlpha = 0.08; for (let i = 0; i < 4; i++) { const x = 40 + i * 80; for (let y = 0; y < 140; y++) BGX.r(g, x + y * 0.3, y, 14, 1, '#c8a0ff'); } g.restore();
    BGX.ground(g, 140, '#2a1a3a', '#3a2850', R, 140);
    const L = [];
    const cl = [['#9a5af0', 30], ['#40c8e8', 70], ['#c070f0', 120], ['#50e0f0', 200], ['#a060ff', 250], ['#40d0e0', 300]];
    for (const [c, x] of cl) { const by = 140 + R() * 10; BGX.crystal(g, x, by, 26 + R() * 30, 8 + R() * 4, c); BGX.crystal(g, x - 8, by, 14 + R() * 12, 6, BGX.dark(c, 0.15)); BGX.crystal(g, x + 9, by, 16 + R() * 10, 6, BGX.light(c, 0.1)); L.push({ x, y: by - 20, c, r: 14 }); }
    for (let i = 0; i < 10; i++) BGX.crystal(g, R() * 320, 160 + R() * 18, 6 + R() * 8, 4, R() < 0.5 ? '#9a5af0' : '#40c8e8');
    return { L, fx: ['lights', 'sparkles'] };
  },
  q5(g, R) {
    BGX.vgrad(g, 0, 124, '#140404', '#4a1206');
    for (let x = 0; x < 320; x += 18 + R() * 20) { const h = 30 + R() * 60; for (let k = 0; k < h; k++) { const w = Math.max(1, Math.round(9 * (1 - k / h))); BGX.r(g, x - w / 2, 120 - k, w, 1, k < 3 ? '#3a1408' : '#1a0806'); } }
    BGX.r(g, 0, 116, 320, 8, '#2a0e08'); BGX.lava(g, R, 124, 138);
    BGX.ground(g, 138, '#2a1410', '#3a1c14', R, 140);
    for (let i = 0; i < 6; i++) BGX.r(g, R() * 320, 142 + R() * 34, 6 + R() * 10, 1, '#e0501a');
    BGX.rock(g, 150, 150, 30, 12, '#1e0e0a'); BGX.rock(g, 300, 162, 34, 14, '#1e0e0a'); BGX.rock(g, 14, 152, 22, 10, '#1e0e0a');
    return { L: [{ x: 80, y: 130, c: '#ff8030', r: 30 }, { x: 240, y: 130, c: '#ff8030', r: 30 }, { x: 160, y: 130, c: '#ffa040', r: 24 }], fx: ['lights', 'embers'] };
  },
  g1(g, R) {
    BGX.vgrad(g, 0, 120, '#161c2a', '#4a5262'); BGX.stars(g, R, 20, 50); BGX.moon(g, 60, 30, 10, '#e8e4d0');
    BGX.ridge(g, R, 112, 22, '#1e2430', 3, 0.7);
    BGX.ground(g, 122, '#2e3428', '#3a4032', R, 160);
    BGX.fence(g, 0, 110, 128, '#3a3a3a'); BGX.fence(g, 210, 320, 128, '#3a3a3a');
    BGX.archway(g, 160, 132, 72, 54, '#7a7a74', '#3a3a40');
    BGX.deadTree(g, R, 30, 140, 70, '#1a1614');
    for (const [x, y] of [[90, 146], [118, 152], [228, 148], [258, 156], [292, 146], [72, 166], [200, 170]]) BGX.tomb(g, x, y, R() < 0.5 ? '#8a8a94' : '#7a7a84');
    BGX.grass(g, R, 130, 180, '#3a4a32', 60);
    return { L: [], fx: ['fog'] };
  },
  g2(g, R) {
    BGX.vgrad(g, 0, 180, '#070c0a', '#162016');
    for (let i = 0; i < 10; i++) BGX.deadTree(g, R, R() * 320, 130, 60 + R() * 40, '#141c16');
    for (let i = 0; i < 7; i++) BGX.eyes(g, 20 + R() * 280, 60 + R() * 60, R() < 0.5 ? '#f0e040' : '#e04040');
    for (let i = 0; i < 6; i++) BGX.deadTree(g, R, R() * 320, 150, 70 + R() * 40, '#0c120e');
    BGX.ground(g, 140, '#141c14', '#1e281c', R, 140);
    for (let i = 0; i < 12; i++) BGX.mush(g, R() * 320, 150 + R() * 28, '#8a5ac0');
    return { L: [], fx: ['fogPurple', 'fireflies'] };
  },
  g3(g, R) {
    BGX.vgrad(g, 0, 120, '#12182a', '#2c3242'); BGX.stars(g, R, 30, 70);
    BGX.pagoda(g, 268, 118, '#1a1e2a'); BGX.ridge(g, R, 118, 12, '#1c2230', 4, 0.5);
    BGX.ground(g, 120, '#262a24', '#30342c', R, 160);
    for (const [x, y, w] of [[40, 132, 22], [110, 128, 18], [200, 130, 20], [300, 134, 24]]) BGX.grave(g, x, y, w, '#3a3e34', '#7a7a74');
    for (const [x, y, w] of [[70, 160, 26], [250, 164, 28]]) BGX.grave(g, x, y, w, '#40443a', '#8a8a84');
    BGX.statue(g, 160, 150, '#6a6a64');
    BGX.grass(g, R, 124, 180, '#3a4232', 50);
    return { L: [], fx: ['wisps'] };
  },
  g4(g, R) {
    BGX.vgrad(g, 0, 120, '#1a0606', '#4a1616'); BGX.moon(g, 230, 36, 16, '#d84a3a', '#ff6040');
    BGX.ridge(g, R, 116, 18, '#2a0e0e', 4, 0.6);
    BGX.ground(g, 120, '#2a1e18', '#3a2a20', R, 160);
    for (let i = 0; i < 9; i++) { const x = R() * 320, y = 128 + R() * 40, w = 14 + R() * 12, h = 6 + R() * 6; for (let dy = 0; dy < h; dy++) BGX.r(g, x - w * Math.sqrt(1 - (dy / h) ** 2), y - dy, 2 * w * Math.sqrt(1 - (dy / h) ** 2), 1, dy < 1 ? '#22160f' : '#3a2a1e'); }
    BGX.deadTree(g, R, 40, 130, 80, '#140a0a'); BGX.deadTree(g, R, 290, 136, 70, '#140a0a');
    BGX.crow(g, 52, 70); BGX.crow(g, 30, 82); BGX.crow(g, 284, 84);
    for (let i = 0; i < 8; i++) BGX.bones(g, R, R() * 300, 140 + R() * 36);
    for (let i = 0; i < 5; i++) BGX.skull(g, R() * 320, 140 + R() * 36);
    BGX.coffin(g, 180, 156, '#3a2018', true);
    for (let i = 0; i < 4; i++) BGX.r(g, 90 + i * 60, 140 - R() * 6, 2, 14, '#5a4030');
    return { L: [], fx: ['fogRed'] };
  },
  g5(g, R) {
    BGX.blocks(g, 0, 132, '#3a3630');
    BGX.r(g, 0, 50, 320, 22, '#2e2a24'); for (let x = 6; x < 320; x += 30) { BGX.r(g, x, 54, 18, 14, '#46423a'); BGX.r(g, x + 4, 58, 10, 6, '#2e2a24'); }
    BGX.vgrad(g, 0, 16, '#0e0c0a', '#3a3630');
    BGX.ground(g, 132, '#2a2620', '#36322a', R, 100);
    for (let y = 140; y < 180; y += 10) BGX.r(g, 0, y, 320, 1, '#1e1a16');
    for (let x = 0; x < 320; x += 40) BGX.line(g, 160 + (x - 160) * 0.3, 132, x, 180, '#1e1a16');
    BGX.statue(g, 34, 150); BGX.statue(g, 286, 150); BGX.statue(g, 94, 138, '#6a6a62'); BGX.statue(g, 226, 138, '#6a6a62');
    const L = [];
    for (const x of [64, 160, 256]) { BGX.torch(g, x, 82); L.push({ x: x + 1, y: 79, c: '#ffa040', r: 16, flame: true }); }
    return { L, fx: ['lights'] };
  },
  g6(g, R) {
    BGX.vgrad(g, 0, 140, '#0e0606', '#2a1010');
    for (const x of [24, 84, 236, 296]) BGX.pillar(g, x, 140, 16, 140, '#6a1a18');
    for (const x of [54, 266]) BGX.banner(g, x, 10, 16, 60, '#8a2a1a');
    BGX.ground(g, 140, '#1a1410', '#241c16', R, 100);
    BGX.r(g, 110, 128, 100, 6, '#3a3028'); BGX.r(g, 100, 134, 120, 6, '#2a2018');
    BGX.r(g, 124, 106, 72, 22, '#3a5a4a'); BGX.r(g, 120, 102, 80, 5, '#4a6a5a'); BGX.r(g, 124, 106, 72, 2, '#5a8a6a'); for (let x = 130; x < 194; x += 12) BGX.r(g, x, 112, 6, 10, '#2a4a3a');
    BGX.brazier(g, 100, 150, '#4a4a3a'); BGX.brazier(g, 220, 150, '#4a4a3a');
    BGX.chest(g, 12, 170); BGX.chest(g, 28, 176, '#7a4a20'); BGX.chest(g, 290, 176); BGX.chest(g, 308, 168, '#9a6a2a'); BGX.chest(g, 150, 150, '#9a6a2a');
    return { L: [{ x: 100, y: 136, c: '#40ff80', r: 18, flame: true, fc: '#60ff90' }, { x: 220, y: 136, c: '#40ff80', r: 18, flame: true, fc: '#60ff90' }], fx: ['lights', 'wispsGreen'] };
  },
  f1(g, R) {
    BGX.vgrad(g, 0, 130, '#0a1636', '#1e3058'); BGX.stars(g, R, 50, 80); BGX.moon(g, 270, 30, 12);
    for (let i = 0; i < 8; i++) BGX.tree(g, R, R() * 320, 120, 40 + R() * 20, '#1a1410', '#14281e', '#1a3224');
    BGX.ground(g, 126, '#1c2c24', '#24362c', R, 120);
    for (let y = 126; y < 180; y++) { const w = 16 + (y - 126) * 1.6; BGX.r(g, 160 - w / 2, y, w, 1, BGX.mix('#3a4a40', '#4a5a4c', (y - 126) / 54)); }
    BGX.archway(g, 160, 128, 60, 48, '#b83028', '#2a1a1a');
    const L = [];
    for (const [x, y] of [[96, 140], [224, 140], [70, 160], [250, 160]]) { BGX.stoneLantern(g, x, y); L.push({ x, y: y - 13, c: '#ffd070', r: 9 }); }
    BGX.grass(g, R, 130, 180, '#2a4a34', 60);
    return { L, fx: ['lights', 'fireflies'] };
  },
  f2(g, R) {
    BGX.vgrad(g, 0, 180, '#0c1c14', '#2a4434');
    for (let i = 0; i < 26; i++) BGX.bamboo(g, R, R() * 320, 150, 150, '#2a4a30');
    for (let i = 0; i < 18; i++) BGX.bamboo(g, R, R() * 320, 160, 160, '#3a6a3e');
    BGX.ground(g, 150, '#1a2a1e', '#243828', R, 100);
    for (let i = 0; i < 12; i++) BGX.bamboo(g, R, R() * 320, 182, 182, '#4a8a4a');
    g.save(); g.globalAlpha = 0.18; BGX.r(g, 0, 60, 320, 120, '#d8e8e0'); g.restore();
    return { L: [], fx: ['fogHeavy'] };
  },
  f3(g, R) {
    BGX.vgrad(g, 0, 120, '#0e1636', '#283a5a'); BGX.stars(g, R, 50, 70);
    for (let y = 30; y < 140; y++) { const w = 70 - (y - 30) * 0.2 + Math.sin(y / 7) * 6; BGX.r(g, 0, y, w, 1, '#141c2a'); BGX.r(g, 320 - w - Math.sin(y / 9) * 5, y, w + 10, 1, '#141c2a'); }
    BGX.ground(g, 132, '#1a2634', '#22303e', R, 100);
    for (let y = 132; y < 180; y++) { const cx = 160 + Math.sin(y / 12) * 30, w = 10 + (y - 132) * 1.2; BGX.r(g, cx - w / 2, y, w, 1, (y % 3) ? '#1e3a5a' : '#2a4a70'); }
    BGX.rock(g, 110, 160, 20, 12, '#2a3442'); BGX.rock(g, 230, 166, 26, 14, '#2a3442'); BGX.rock(g, 60, 146, 16, 10, '#2a3442');
    BGX.flowers(g, R, 0, 320, 136, 178, '#a0c0ff', 40);
    return { L: [], fx: ['wispsBlue'] };
  },
  f4(g, R) {
    BGX.vgrad(g, 0, 130, '#141634', '#3a3a62'); BGX.stars(g, R, 40, 80);
    BGX.moon(g, 160, 58, 34, '#f8f4e4', '#fff8e8');
    BGX.ridge(g, R, 124, 16, '#1a1c34', 4, 0.5);
    BGX.ground(g, 126, '#20283a', '#2a3448', R, 100);
    for (const [x, y] of [[18, 144], [124, 138], [178, 140], [300, 146]]) BGX.foxShrine(g, x, y);
    for (let i = 0; i < 40; i++) BGX.lily(g, R() * 320, 150 + R() * 30, R() < 0.8 ? '#f0f0f8' : '#e04040');
    return { L: [], fx: ['petals'] };
  },
  f5(g, R) {
    BGX.vgrad(g, 0, 140, '#160a2a', '#4a2a62'); BGX.stars(g, R, 120, 120, '#e8d8ff');
    for (let i = 0; i < 3; i++) BGX.disc(g, 40 + i * 120, 20 + i * 10, 1, '#ffffff');
    BGX.ridge(g, R, 150, 10, '#1a1028', 4, 0.4);
    for (let y = 140; y < 180; y++) { const w = 260 + (y - 140) * 2; BGX.r(g, 160 - w / 2, y, w, 1, BGX.mix('#2a2238', '#1e1a2a', (y - 140) / 40)); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; BGX.r(g, 160 + Math.cos(a) * 70 - 3, 150 + Math.sin(a) * 10 - 16, 6, 16, '#6a6478'); }
    BGX.altar(g, 160, 162, '#7a7488');
    const L = BGX.sacredTree(g, R, 268, 150);
    return { L, fx: ['lights', 'sparkles', 'petals'] };
  },
};
