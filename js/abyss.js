// 用途：二周目祕境、海若與莫回
// ============================================================
//  雲來客棧 — v15 二周目新內容：兩座新祕境、兩位新夥伴、十二道新菜
//  （載入順序：… → cycle → errands → abyss → ui → main）
// ============================================================
//  歸墟海眼（guixu）：東海盡頭、天下的水都往下流的海眼。頭目「玄溟巨鰲」→ 守燈人「海若」來投宿。
//  鏡淵（jing）：白衣客那面鏡子碎掉的另一半。頭目「千悔魘」→ 白衣客「莫回」來投宿（支線「輪迴客」）。
//  兩座祕境都只在二周目出現；樓層的建議等級壓在 109 以內（隊伍滿級 99 才下得去最深處），
//  但妖物本身是 Lv 112～154，比上一輪任何頭目都強，二周目繼承了能力也要好好準備。
//  新菜：六道要用新祕境的奇材研發、兩道新夥伴的羈絆菜、兩道頭目掉落、一道祕境奇遇、一道兩位新夥伴合作的「輪迴宴」。

// ---------------- 新祕境的奇材（人間買不到） ----------------
Object.assign(INGREDIENTS, {
  guibei:     { name: '歸墟玄貝', price: 210, rare: true, xian: true, ng: true },
  icecod:     { name: '沉海冰鱈', price: 190, rare: true, xian: true, ng: true },
  dragonkelp: { name: '龍涎香藻', price: 170, rare: true, xian: true, ng: true },
  jinghua:    { name: '鏡花瓣',   price: 180, rare: true, xian: true, ng: true },
  shuiyue:    { name: '水月露',   price: 200, rare: true, xian: true, ng: true },
  huiguang:   { name: '迴光果',   price: 220, rare: true, xian: true, ng: true },
});
Object.assign(ICON_DEFS, {
  guibei:     { rows: ICON_DEFS.egg.rows, pal: { o: '#0a2a2e', w: '#3a6a74', l: '#80e8d8' } },
  icecod:     { rows: ICON_DEFS.fish.rows, pal: { o: '#4a6a8a', b: '#e0f4ff', e: '#1a2a4a' } },
  dragonkelp: { rows: ICON_DEFS.veg.rows, pal: { g: '#3a8a7a', G: '#1a5a4a', w: '#e8d890' } },
  jinghua:    { rows: ICON_DEFS.osmanthus.rows, pal: { y: '#c8d8ff', Y: '#ffffff', g: '#7a7aa8' } },
  shuiyue:    { rows: ICON_DEFS.spring.rows, pal: { o: '#5a5a8a', b: '#d8d8ff', w: '#ffffff' } },
  huiguang:   { rows: ICON_DEFS.peach.rows, pal: { g: '#8a7ad0', p: '#ffe8a0', P: '#ffb040' } },
});

// ---------------- 十二道新菜 ----------------
const NG_RECIPES = [
  // 研發（要用新祕境的奇材）
  R('guibeisoup',   '玄貝清湯',     '仙膳', '湯羹', { guibei: 1, spring: 1 }, 300, 20, ['鮮', '清'], 5, '#c8f0e8'),
  R('icecodsteam',  '冰鱈清蒸',     '仙膳', '蒸燉', { icecod: 1, wine: 1 }, 320, 30, ['鮮', '醇'], 4, '#e8f4ff'),
  R('kelpdumpling', '龍涎海藻餃',   '仙膳', '點心', { dragonkelp: 1, shrimp: 1, flour: 1 }, 340, 30, ['鮮', '香'], 4, '#b8e0c8'),
  R('jinghuacake',  '鏡花酥',       '仙膳', '甜品', { jinghua: 1, flour: 1, sugar: 1 }, 300, 25, ['甜', '香'], 4, '#e8ecff'),
  R('shuiyuetea',   '水月清露茶',   '仙膳', '茶酒', { shuiyue: 1, tea: 1 }, 280, 10, ['清', '補'], 5, '#dce4ff'),
  R('huiguangwine', '迴光果釀',     '仙膳', '茶酒', { huiguang: 1, honey: 1 }, 300, 15, ['甜', '醇'], 4, '#ffd890'),
  // 頭目、奇遇、羈絆、劇情
  R('tidefeast',    '歸墟潮宴',     '仙膳', '湯羹', { guibei: 1, icecod: 1, dragonkelp: 1, crab: 1 }, 720, 60, ['鮮', '醇', '補'], 5, '#9ad8d0'),
  R('regretsoup',   '千悔忘憂羹',   '仙膳', '湯羹', { jinghua: 1, shuiyue: 1, huiguang: 1, lotus: 1 }, 700, 60, ['清', '甜', '補'], 5, '#e0d0ff'),
  R('pearlball',    '海眼明珠丸',   '仙膳', '點心', { guibei: 1, pork: 1, glutinous: 1 }, 360, 35, ['鮮', '香'], 5, '#f0f0e0'),
  R('lampcongee',   '守燈人的海粥', '仙膳', '飯麵', { icecod: 1, rice: 1 }, 260, 20, ['鮮', '補'], 4, '#f4f0e0'),
  R('mirrornoodle', '莫回頭麵',     '仙膳', '飯麵', { huiguang: 1, flour: 1, egg: 1 }, 260, 20, ['香', '甜'], 4, '#ffe8b0'),
  R('samsarafeast', '輪迴宴',       '仙膳', '蒸燉', { guibei: 1, jinghua: 1, xiapeach: 1, cloudtea: 1 }, 900, 80, ['甜', '鮮', '補', '醇'], 5, '#ffd8e8'),
];
NG_RECIPES.forEach(r => { RECIPES.push(r); RECIPE[r.id] = r; });
SRC_KIND.abyss = { icon: '🌀', name: '奇材研發（二周目）' };
SRC_ORDER.push('abyss');
RECIPE_SRC_LIST.abyss = ['guibeisoup', 'icecodsteam', 'kelpdumpling', 'jinghuacake', 'shuiyuetea', 'huiguangwine'];
Object.assign(STORY_SRC, {
  tidefeast: '二周目・歸墟海眼：打倒海眼燈塔的玄溟巨鰲',
  regretsoup: '二周目・鏡淵：打倒千悔之間的千悔魘',
  pearlball: '二周目・歸墟海眼「逆流水宮」：水宮御膳房的石壁（要廚藝 80 的人同行）',
  samsarafeast: '二周目：海若和莫回都加入之後的早上，兩人一起想出來的菜',
});
Object.assign(RECIPE_DIFF, { lampcongee: 3, mirrornoodle: 3, guibeisoup: 4, shuiyuetea: 4, tidefeast: 5, regretsoup: 5, samsarafeast: 5, pearlball: 5 });
// v16：二周目奇材的出處（市集、行商都買不到）
const NG_ING_SRC = {
  guibei: '歸墟海眼・沉船墳場、逆流水宮；深淵燈魚', icecod: '歸墟海眼・沉船墳場、海眼燈塔；鮫人怨靈', dragonkelp: '歸墟海眼・逆流水宮、海眼燈塔；漩渦水母',
  jinghua: '鏡淵・碎鏡長廊、千悔之間；碎鏡妖', shuiyue: '鏡淵・碎鏡長廊、倒影城；悔念', huiguang: '鏡淵・倒影城、千悔之間；回聲傀儡',
};
(function () {
  const t0 = Layers.below('Cookbook.text', 'abyss', Cookbook);
  Layers.add('Cookbook.text', 'abyss', function (rid) {
    const ng = Object.keys((RECIPE[rid] || {}).ing || {}).filter(k => NG_ING_SRC[k]);
    const tail = ng.length ? `｜奇材：${ng.map(k => `${INGREDIENTS[k].name}（${NG_ING_SRC[k]}）`).join('、')}` : '';   // v16：新菜的奇材只在新祕境找得到
    if (Cookbook.k(rid) === 'abyss') return '研發：要用二周目新祕境（歸墟海眼、鏡淵）的奇材' + tail;
    const t = t0.call(Cookbook, rid);
    return (NG_RECIPES.some(r => r.id === rid) && !/二周目/.test(t) ? `${t}（二周目）` : t) + tail;
  }, Cookbook);
})();

// ---------------- 傳聞與解鎖 ----------------
MAP_RUMORS.r_guixu = { month: 4, src: ['lodger', 'market'], text: '東海的最東邊，海水是往下流的。漁人把那裡叫做「歸墟」，說天底下的水都會流進那個海眼裡。海眼旁邊有座燈塔，塔上的燈從來沒有熄過。' };
MAP_RUMORS.r_jing = { month: 1, src: ['story'], text: '白衣客說，{她|他}是一面碎掉的鏡子，另一半掉進了「鏡淵」。那裡的每一面鏡子都映著某個人後悔的事。最深處住著一頭會倒轉時光的「千悔魘」。' };
NG_RUMORS.push('r_guixu', 'r_jing');
GenderText.add(MAP_RUMORS);
SECRETS.area.guixu = { rumor: 'r_guixu', ng: true, conds: [{ text: '取得「海眼羅盤」（派夥伴到「蓬萊外島」採集）', ok: () => !!G.dungeon.flags.mapGuixu }, { text: '名聲 2900', ok: () => G.rep >= 2900 }] };
SECRETS.area.jing = { rumor: 'r_jing', ng: true, conds: [{ text: '時光碎片 3 片（支線「輪迴客」）', ok: () => typeof ER !== 'undefined' && ER.shards() >= 3 }, { text: '名聲 3500', ok: () => G.rep >= 3500 }] };
LOC_MAPS.isle = [...(LOC_MAPS.isle || []), { rumor: 'r_guixu', flag: 'mapGuixu', name: '海眼羅盤' }];
(function () {
  const it0 = Layers.below('Secrets.items', 'abyss', Secrets);
  Layers.add('Secrets.items', 'abyss', function () { const out = it0.call(Secrets); if (G.dungeon.flags.mapGuixu) out.push('海眼羅盤'); if (G.dungeon.flags.guixuLamp) out.push('長明燈芯'); if (G.dungeon.flags.mirrorHalf) out.push('半面古鏡'); return out; }, Secrets);
})();

// ---------------- 新祕境的妖物 ----------------
Object.assign(ENEMIES, {
  // 歸墟海眼
  wreckbone:   { name: '沉船骸兵', spr: 'skeleton', L: 112, tags: ['undead'], def: 1.1, pal: { o: '#0a1418', w: '#c8d8d0', e: '#40f0d0' } },
  jiaoghost:   { name: '鮫人怨靈', spr: 'ghost',    L: 116, tags: ['spirit'], atk: 1.05, drop: ['icecod', 0.15], pal: { o: '#06101a', h: '#1a3a4a', w: '#d0f0f8', e: '#60f0ff', r: '#2a6a8a', a: '#a8d8e8', b: '#78a8c0' } },
  swirljelly:  { name: '漩渦水母', spr: 'wisp',     L: 120, tags: ['spirit'], hp: 1.1, drop: ['dragonkelp', 0.15], pal: { o: '#0a0a2a', a: '#7a8aff', c: '#e0e8ff', e: '#ff80c0', w: '#ffffff' } },
  lanternfish: { name: '深淵燈魚', spr: 'lizard',   L: 124, tags: ['beast'], atk: 1.1, drop: ['guibei', 0.12], pal: { o: '#04080e', a: '#2a4a6a', b: '#14283a', e: '#fff060', w: '#a0e0ff' } },
  guiao:       { name: '玄溟巨鰲', spr: 'golem',    L: 136, tags: ['beast', 'stone'], boss: true, mech: 'abyss', hp: 1.8, def: 1.1, pal: { o: '#040a0c', a: '#2a4a48', b: '#14282a', c: '#60f0d0', e: '#c0fff0' },
    reward: (x) => {
      x.flag('guixuLamp', true); x.rep(150); x.potion('elixir', 1); x.item('guibei', 2); x.item('icecod', 2);
      if (typeof Legends !== 'undefined') Legends.schedule('haire');
      const rc = State.learn('tidefeast') ? '、菜譜「歸墟潮宴」' : '';
      const t = Regret.give('mirror', 1);
      return ['巨鰲長長地吐出一口氣，黑海的水面也跟著降下去一大截。牠的身子慢慢沉回了海眼深處。', '漩渦停了下來。燈塔頂上的燈忽然大亮，把整片黑海照得跟白天一樣。', '一枚小小的燈芯漂到你的腳邊，摸起來還是熱的。你抬頭一看，燈塔的窗邊有個人影。',
        `（獲得「長明燈芯」、名聲 +150、九轉還魂丹 ×1、歸墟玄貝 ×2、沉海冰鱈 ×2${rc}、${t}）`];
    } },
  // 鏡淵
  mirrorimp:   { name: '碎鏡妖', spr: 'wisp',    L: 120, tags: ['spirit'], drop: ['jinghua', 0.15], pal: { o: '#141420', a: '#c8d0e8', c: '#ffffff', e: '#8080ff', w: '#f0f4ff' } },
  shadowblade: { name: '影武者', spr: 'soldier', L: 126, tags: ['spirit'], atk: 1.1, pal: { o: '#06060c', a: '#3a3a4a', b: '#22222e', c: '#8a8aa0', e: '#e0e0ff', y: '#5a5a6a' } },
  regretwisp:  { name: '悔念',   spr: 'ghost',   L: 132, tags: ['spirit'], drop: ['shuiyue', 0.15], pal: { o: '#0c0610', h: '#2a1a30', w: '#e8d8f0', e: '#ff60a0', r: '#5a2a5a', a: '#c8b0d0', b: '#9a80a8' } },
  echopuppet:  { name: '回聲傀儡', spr: 'golem', L: 136, tags: ['stone'], mirror: true, def: 1.25, drop: ['huiguang', 0.12], pal: { o: '#101018', a: '#9aa0b8', b: '#6a7088', c: '#e0e8ff', e: '#ffffff' } },
  qianhui:     { name: '千悔魘', spr: 'ghost',   L: 154, tags: ['spirit'], boss: true, mirror: true, mech: 'regret', hp: 1.8, atk: 1.1, pal: { o: '#08040c', h: '#3a2048', w: '#f0e8ff', e: '#ff3070', r: '#6a2a6a', a: '#d0c0e0', b: '#a090b8' },
    reward: (x) => {
      x.flag('mirrorHalf', true); x.rep(150); x.potion('elixir', 1); x.item('jinghua', 2); x.item('huiguang', 2);
      if (typeof Legends !== 'undefined') Legends.schedule('mohui');
      const rc = State.learn('regretsoup') ? '、菜譜「千悔忘憂羹」' : '';
      const t = Regret.give('mirror', 1);
      return ['千悔魘碎成了千萬片。每一片裡面都是同一個掌櫃，每一個都皺著眉頭。', '碎片一片接一片暗了下去。最後還亮著的那一片，映出來的是你自己。', '你撿起地上那半面古鏡。鏡面冰涼，背面刻著一行小字：「往前走的路，也很好看。」',
        `（獲得「半面古鏡」、名聲 +150、九轉還魂丹 ×1、鏡花瓣 ×2、迴光果 ×2${rc}、${t}）`];
    } },
});

// ---------------- 新的頭目特性（explore.js 的 hit／atkMul／end／heavy 掛勾） ----------------
BOSS_MECH.abyss = {
  name: '歸墟漩渦',
  tip: '玄溟巨鰲背著一身玄甲，刀劍拳腳不容易打傷牠。牠身邊的漩渦每回合都會讓牠的攻擊力再提高，而且牠非常耐打。',
  hit: (b, dmg, o, brk) => (!o.mag && !o.qi && !o.broken && !b.broken) ? dmg * (brk ? 0.8 : 0.6) : dmg,
  atkMul: (b) => 1 + 0.12 * (b.swirl || 0),
  end: (b, stunned) => {
    if (stunned) { if (b.swirl) Explore.log(`${b.name}被定住了，漩渦散了！`, 'good'); b.swirl = 0; return; }
    b.swirl = (b.swirl || 0) + 1;
    if (b.swirl % 3 === 0) Explore.log(`漩渦越轉越急，${b.name}的力道 +${b.swirl * 12}%！`, 'boss');
  },
  st: (b) => `🌀 漩渦 ${b.swirl || 0} 層`,
};
BOSS_MECH.regret = {
  name: '千悔回溯',
  tip: '千悔魘每隔幾回合會讓時間倒流，生命也會回到之前的樣子。蓄力後的重擊會讓一名隊員陷入「後悔」，下一回合不能行動。千悔魘和回聲傀儡都有鏡壁，群體攻擊對它們沒有作用。',
  end: (b, stunned) => {
    b.hist = b.hist || {};
    b.hist[b.round] = b.hp;
    if (b.round % 4 !== 0) return;
    if (b.calm186 >= b.round) { Explore.log(`${b.name}想把時光倒回去，卻一時想不起剛才的事。`, 'good'); return; }   // 甜姑的糖水
    if (stunned || Explore.stunImmune(b)) { Explore.log(!stunned && Explore.winding(b) ? `${b.name}正忙著蓄勢，沒有把時光倒回去。` : `${b.name}想把時光倒回去，卻被定住了，鏡面裂開一道縫！`, 'good'); return; }
    const prev = b.hist[b.round - 3];
    if (prev == null || prev <= b.hp) return;
    const n = Math.min(prev - b.hp, Math.round(b.hpMax * 0.2));
    b.hp += n;
    Explore.floatEnemy('+' + n, '#c080ff');
    Explore.log(`${b.name}周圍的鏡片一齊倒轉，身上的傷回到了三回合前。（生命 +${n}）`, 'boss');
  },
  heavy: (b, r) => {
    const cand = r.party.filter(id => !b.defend[id]);
    const pool = cand.length ? cand : G.tactic === 'guard' ? [] : r.party;
    if (!pool.length) return;
    const t = U.pick(pool); b.charm[t] = true;
    Explore.log(`鏡子裡映出${State.name(t)}最後悔的那件事，${State.name(t)}看得愣住了！`, 'hurt');
  },
  st: (b) => `⏳ 第 ${Math.max(4, Math.ceil(b.round / 4) * 4)} 回合回溯`,
};

// ---------------- 新祕境地圖 ----------------
Object.assign(DUNGEONS, {
  guixu: { name: '歸墟海眼', icon: 'goldcarp', secret: true, ng: true, gain: '海中奇材、寶物、後悔寶物', desc: '東海的盡頭，海水往下流進一個看不見底的大洞。洞邊的燈塔亮了幾百年，從來沒熄過。', floors: [
    { id: 'gx1', name: '沉船墳場', lv: 98, cost: 30, nodes: 3, ambush: 0.25, desc: '被漩渦拖進來的船，一艘疊著一艘，桅杆東倒西歪地插在沙裡。船艙裡偶爾還亮著燈。',
      loot: [{ k: 'item', id: 'guibei', p: 0.35, n: [1, 1] }, { k: 'item', id: 'icecod', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'oldcoin', p: 0.25 }, { k: 'money', p: 0.35, n: [80, 160] }, { k: 'potion', id: 'salve', p: 0.15, n: [1, 2] }],
      enemies: [['wreckbone', 112], ['jiaoghost', 114]], special: { 2: 'gx_wreck' } },
    { id: 'gx2', name: '逆流水宮', lv: 102, cost: 34, nodes: 3, desc: '海水在這裡往上流，一座沉在水底的宮殿倒掛在頭頂，殿裡的珊瑚燈一盞接一盞亮著。',
      loot: [{ k: 'item', id: 'dragonkelp', p: 0.35, n: [1, 1] }, { k: 'item', id: 'guibei', p: 0.25, n: [1, 1] }, { k: 'curio', id: 'crystal', p: 0.2 }, { k: 'tool', p: 0.08 }, { k: 'potion', id: 'pill', p: 0.08, n: [1, 1] }],
      enemies: [['jiaoghost', 118], ['swirljelly', 120]], special: { 3: 'gx_palace' } },
    { id: 'gx3', name: '海眼燈塔', lv: 105, cost: 38, nodes: 3, desc: '巨大的漩渦中央立著一座白石燈塔，塔頂的燈照亮整片黑海。漩渦底下，有個東西翻了個身。',
      loot: [{ k: 'item', id: 'icecod', p: 0.3, n: [1, 1] }, { k: 'item', id: 'dragonkelp', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }],
      enemies: [['swirljelly', 124], ['lanternfish', 126]], special: { 3: 'boss_gx3' } },
  ] },
  jing: { name: '鏡淵', icon: 'moon', secret: true, ng: true, gain: '鏡中奇材、寶物、後悔寶物', desc: '白衣客那面鏡子碎掉的另一半。每一片鏡子裡，都映著某個人後悔的事。', floors: [
    { id: 'jy1', name: '碎鏡長廊', lv: 100, cost: 32, nodes: 3, ambush: 0.25, desc: '一條看不到盡頭的長廊，兩邊掛滿了碎鏡。每走一步，鏡子裡就多一個你。',
      loot: [{ k: 'item', id: 'jinghua', p: 0.35, n: [1, 1] }, { k: 'item', id: 'shuiyue', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'jadepend', p: 0.2 }, { k: 'money', p: 0.3, n: [80, 180] }, { k: 'potion', id: 'salve', p: 0.15, n: [1, 2] }],
      enemies: [['mirrorimp', 120], ['shadowblade', 124]], special: { 2: 'jy_corridor' } },
    { id: 'jy2', name: '倒影城', lv: 104, cost: 36, nodes: 3, desc: '一座倒過來的桃溪鎮，屋頂朝下、街道朝天。城中央，竟然有一間一模一樣的雲來客棧。',
      loot: [{ k: 'item', id: 'shuiyue', p: 0.35, n: [1, 1] }, { k: 'item', id: 'huiguang', p: 0.2, n: [1, 1] }, { k: 'tool', p: 0.1 }, { k: 'curio', id: 'scrollart', p: 0.15 }, { k: 'potion', id: 'pill', p: 0.08, n: [1, 1] }],
      enemies: [['shadowblade', 128], ['regretwisp', 130]], special: { 3: 'jy_city' } },
    { id: 'jy3', name: '千悔之間', lv: 107, cost: 40, nodes: 3, desc: '四面空空蕩蕩，沒有牆，也沒有路，正中央懸著一面裂開的巨鏡。鏡子裡，有人翻來覆去地說「如果那時候……」。',
      loot: [{ k: 'item', id: 'huiguang', p: 0.3, n: [1, 1] }, { k: 'item', id: 'jinghua', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.12 }, { k: 'potion', id: 'elixir', p: 0.04, n: [1, 1] }],
      enemies: [['regretwisp', 134], ['echopuppet', 136]], special: { 3: 'boss_jy3' } },
  ] },
});
EX_AREA_ORDER.push('guixu', 'jing');
Object.assign(BESTIARY_WHERE, {
  wreckbone: ['gx1'], jiaoghost: ['gx1', 'gx2'], swirljelly: ['gx2', 'gx3'], lanternfish: ['gx3'], guiao: ['gx3'],
  mirrorimp: ['jy1'], shadowblade: ['jy1', 'jy2'], regretwisp: ['jy2', 'jy3'], echopuppet: ['jy3'], qianhui: ['jy3'],
});
Object.assign(BESTIARY_INFO, {
  wreckbone: '被漩渦拖進歸墟的水手，骨頭泡成了青綠色，還握著生鏽的船槳不肯放。',
  jiaoghost: '傳說鮫人哭出來的眼淚會變成珍珠。這些鮫人哭了太久，珍珠哭完了，只剩下哭聲。',
  swirljelly: '在逆流裡打轉的大水母，傘蓋下的觸鬚一碰就麻。牠們是海眼漩渦的碎片。',
  lanternfish: '頭上掛著一盞燈的深海魚。燈光看起來很暖和，不過游過去看的魚，都沒有再回來過。',
  guiao: '馱著歸墟海眼的巨鰲。牠一翻身，東海就起一次大潮。牠睡著了，漩渦才轉得慢一點。',
  mirrorimp: '鏡子碎掉時飛出來的小妖，會學人說話，學得最像的一句是「如果那時候……」。',
  shadowblade: '鏡子裡的倒影，學會了拿刀。它的招式跟你一模一樣，只是慢了半拍，或者快了半拍。',
  regretwisp: '某個人說不出口的後悔，在鏡淵裡飄了幾百年，飄成了一團會哭的霧。',
  echopuppet: '用碎鏡片拼成的傀儡。打它一拳，聲音原封不動還給你，力氣也還你一部分。',
  qianhui: '一位掌櫃幾百年的悔恨，在鏡淵深處長成了怪物。它每隔一陣子就把時光倒回去，總說再來一次就會更好。',
});
Object.assign(MONSTER_TALK, {
  guiao: { enc: ['又有船掉進來了。'], start: ['海眼……不能空著。'], hurt: ['好久沒這麼痛了……'], low: ['燈……還亮著嗎？'], charge: ['潮來了——！'], die: ['……該睡了。'] },
  qianhui: { enc: ['你也是來後悔的嗎？'], start: ['再來一次吧。這次一定會更好。', '如果那時候……'], hurt: ['不對、不對，重來——'], low: ['為什麼每一次都一樣……'], charge: ['把你最後悔的事，拿出來看看。'], die: ['……往前走，也可以嗎。'] },
  shadowblade: { enc: ['……'], hurt: ['……'], die: ['……（它對你點了點頭）'] },
});
Object.assign(BOSS_LOOT, {
  guiao: () => ['長明燈芯（海若會來投宿）', '菜譜「歸墟潮宴」', '🪞 太虛回溯鏡', '九轉還魂丹 ×1', '名聲 +150'],
  qianhui: () => ['半面古鏡（莫回會來投宿）', '菜譜「千悔忘憂羹」', '🪞 太虛回溯鏡', '九轉還魂丹 ×1', '名聲 +150'],
});
BOSS_IDS.push('guiao', 'qianhui');

// ---------------- 新祕境的畫面 ----------------
const AGX = {
  crack(g, R, cx, cy, n, len, c) { for (let i = 0; i < n; i++) { let x = cx, y = cy, a = R() * Math.PI * 2; for (let k = 0; k < len; k += 4) { const nx = x + Math.cos(a) * 4, ny = y + Math.sin(a) * 4; BGX.line(g, x, y, nx, ny, c); x = nx; y = ny; a += (R() - 0.5) * 0.8; } } },
  coral(g, R, x, y, h, c) { BGX.r(g, x, y - h, 2, h, c); for (let k = 0; k < 4; k++) { const yy = y - h * (0.3 + R() * 0.6), s = R() < 0.5 ? -1 : 1; BGX.line(g, x + 1, yy, x + 1 + s * (4 + R() * 6), yy - 4 - R() * 6, c, 1); } },
};

// ---------------- 新祕境的事件 ----------------
Object.assign(EX_EVENTS, {
  gx_wreck: { once: true, make: (x) => ({
    title: '沉船裡的水程簿', text: '一艘商船斜插在沙裡，還算完整。舵樓的桌上攤著一本記航程的水程簿，最後一頁寫著：「燈塔的燈又亮了。有個姑娘在塔頂對我們揮手。」',
    choices: [
      { text: '把水程簿讀完', fn: () => { x.exp(80); x.money(200); return '水程簿底下壓著一袋沒用完的銀子。最後一行字寫得很潦草，墨都拖花了：「她說她會一直點著燈，直到最後一艘船回家。」（經驗 +80、200 文）'; } },
      { text: '搬開壓住貨艙的船板（體魄 ≥ 600）', req: () => x.attr('str') >= 60, reqText: '需要體魄 ≥ 600 的人同行', fn: () => { x.stamina(-15); x.item('guibei', 2); return `船板底下的貨艙裡有一箱玄貝，殼一張一合，還是活的，旁邊還有 ${x.treasure()}。（體力 -15、歸墟玄貝 ×2）`; } },
    ] }) },
  gx_palace: { cond: () => !G.recipes.pearlball, make: (x) => ({
    title: '水宮御膳房', text: '倒掛的宮殿深處是一間御膳房，到現在還飄著香味。白玉石壁上刻滿了字，寫的是一道菜的做法，旁邊畫著一顆顆圓滾滾的丸子。',
    choices: [
      { text: '讓懂行的廚子把食譜抄下來（廚藝 ≥ 650）', req: () => x.attr('cook') >= 65, reqText: '需要廚藝 ≥ 650 的人同行', fn: () => { const ok = State.learn('pearlball'); x.exp(60); return ok ? '「先把玄貝剁碎，拌上肉末，再裹一層糯米……原來是這樣做的！」你們把做法抄了下來，學會了「海眼明珠丸」！（經驗 +60）' : '石壁上的這道菜你早就會了。不過古人連火候幾分都刻得清清楚楚，你還是站著把它看完了。（經驗 +60）'; } },
      { text: '看不太懂，先記住位置', fn: () => '石壁上的字太講究，看得人頭暈。下次帶個廚藝好的人來吧。' },
    ] }) },
  boss_gx3: { boss: 'guiao', cond: (x) => !x.boss('guiao'), make: bossEvent('guiao', '漩渦底下，一座長滿珊瑚的小山浮了起來。等它浮近了，你們才看清楚，珊瑚底下是一片好大的殼。一隻巨鰲睜開眼睛，整片海都跟著轉了起來。') },
  gx_song: { floors: ['gx2', 'gx3'], once: true, weight: 8, make: (x) => ({
    title: '塔上的歌聲', text: '海風裡飄來一首很老、很慢的歌，聽起來是哄小孩睡覺用的。抬頭一看，燈塔的窗邊有個人影。',
    choices: [
      { text: '靜靜聽完', fn: () => { x.stamina(20); x.exp(40); return '歌停了，窗邊的人影也不見了。大家這才發現，剛才凍得發麻的手指，已經暖和起來了。（體力 +20、經驗 +40）'; } },
    ] }) },
  gx_drift: { floors: ['gx1', 'gx2'], weight: 6, make: (x) => ({
    title: '漂來的海產', text: '一陣逆流捲過，沙地上留下一堆亮晶晶的東西。',
    choices: [
      { text: '撿起來', fn: () => { const k = U.pick(['guibei', 'dragonkelp', 'icecod']); x.item(k, 1); return `撿到了${INGREDIENTS[k].name} ×1。`; } },
    ] }) },
  jy_corridor: { once: true, make: (x) => ({
    title: '千面鏡', text: '長廊盡頭有一面特別大的鏡子。鏡子裡的你，正在一間一模一樣的客棧裡忙進忙出，衣服也是同一件。只有招牌掛在門的另一邊。',
    choices: [
      { text: '看下去', fn: () => { x.exp(100); x.stamina(-10); return '鏡子裡的你抬起頭，指了指門外，又比了個卸門板的手勢，催你快回去開店。（經驗 +100、體力 -10）'; } },
      { text: '把鏡子打碎', fn: () => { x.item('jinghua', 2); return `鏡子碎了一地，碎片縫裡長出了幾朵銀白色的花，還滾出 ${x.treasure()}。（鏡花瓣 ×2）`; } },
    ] }) },
  jy_city: { once: true, make: (x) => ({
    title: '倒影城的客棧', text: '倒影城裡的雲來客棧，櫃檯後站著一位白髮老掌櫃。他看見你，手裡的抹布停了：「你也回來了啊。……坐，吃碗麵再走。」',
    choices: [
      { text: '坐下來吃一碗', fn: () => { x.stamina(40); x.item('huiguang', 2); return '麵煮得很好，就是太鹹了。老掌櫃見你直喝水，才想起來：「我又把鹽放了兩次。心裡老是想著後悔的事，做事就會這樣。我想了幾百年，你可別學我。」臨走前，他塞給你兩顆會發光的果子。（體力 +40、迴光果 ×2）'; } },
      { text: '問他是誰', fn: () => { x.exp(80); return '老掌櫃擦著碗，頭也不抬：「我？我就是一個老在後悔的掌櫃。鏡子最深的地方，有我留下來的東西。那東西不該留在世上。」（經驗 +80）'; } },
    ] }) },
  boss_jy3: { boss: 'qianhui', cond: (x) => !x.boss('qianhui'), make: bossEvent('qianhui', '巨鏡裡伸出一隻手，接著是一張臉，臉上沒有五官。千萬個聲音一起說：「再來一次吧。這次一定會更好。」') },
  jy_echo: { floors: ['jy1', 'jy2'], weight: 6, make: (x) => ({
    title: '鏡中回聲', text: '一面鏡子裡傳來你自己的聲音：「這裡、這裡有好東西。」',
    choices: [
      { text: '伸手進鏡子裡摸摸看', fn: () => { const k = U.pick(['jinghua', 'shuiyue', 'huiguang']); x.item(k, 1); return `指尖碰到了一樣東西。拿出來一看，是${INGREDIENTS[k].name} ×1。`; } },
      { text: '不理它', fn: () => '鏡子裡的你聳聳肩，走開了。' },
    ] }) },
});

// ============================================================
//  二周目限定夥伴：海若、莫回
// ============================================================
const NG_MATES = ['haire', 'mohui'];
Object.assign(LOOKS, {
  haire: { skin: '#f0dcd0', hair: '#2a4a5a', style: ['long'], acc: '#60e0d0', cloth: '#3a6a7a', clothS: '#24485a', accent: '#f0d070', pants: '#1a3040' },
  mohui: { ...FLIP.mohui.f.look },   // 性別跟主角相反，兩套長相在 flip.js
});
// 還沒報上名字的那位也是莫回，長相跟著換；鏡子合起來以前穿白衣（圖 meet_mohui 也是），住進客棧那天才換成深藍袍
if (typeof NPCS !== 'undefined' && NPCS.wanderer) { let src = null, key = '', white = null; Object.defineProperty(NPCS.wanderer, 'look', { configurable: true, enumerable: true, get: () => { const L = LOOKS.mohui, k = L.cloth + L.spec; if (src !== L || key !== k) { src = L; key = k; white = { ...L, cloth: '#eceef6', clothS: '#b4bad0', accent: '#7d88b4', pants: '#d2d6e6' }; } return white; } }); }
Object.assign(COMPANIONS, {
  haire: {
    name: '海若', title: '歸墟守燈人', lv: 92, attr: { cook: 44, speed: 74, charm: 62, str: 66 }, salary: 180, likes: ['鮮', '清'], spec: { cu: ['蓬海'], cat: ['湯羹'] },
    bio: '守在歸墟海眼燈塔上的女子，替被漩渦拖進來的船點燈引路，一守就是三百年。歸墟的時光跟外面流得不一樣，以前的事她都記得，所以第一次見面就叫得出你的名字。',
    chat: ['燈塔上的燈我點了三百年，一次都沒熄過。客棧打烊以後，門口也留一盞，好嗎？', '你以前也站在這個位置，也是這樣皺著眉頭算帳。', '海裡的魚會說話喔。牠們說你們的魚湯太鹹了。', '岸上的人走路好快。在海眼邊上，一天跟一年差不多長，用不著趕。', '不用替我擔心。我很習慣等人了。'],
  },
  mohui: {
    name: '莫回', title: '鏡中客', lv: 95, attr: { cook: 36, speed: 86, charm: 84, str: 58 }, salary: 0, likes: ['甜', '醇'], spec: { cu: ['煙水'], cat: ['點心'] },
    bio: FLIP.mohui.f.bio,
    chat: ['別太常回頭。這句話我常拿來提醒自己，今天借你用一次。', '客人照鏡子整理衣冠的時候，我都會偷偷幫他們把頭髮撥好。', '少掌櫃，你的袖子快沾到湯了。我在鏡子裡先看到的。', '鏡子照出來的，都是剛才的你。站在櫃檯後面就不一樣了，每天都有新的客人走進來。', '月俸？擦鏡布就好。要軟一點的。'],
  },
});
COMPANION_ORDER.push(...NG_MATES);
Object.assign(OUTING_TALK, {
  haire: ['跟著燈光走，就不會迷路。', '這裡雖然黑，還看得到一點光。海眼底下是連一點光都沒有的。'],
  mohui: ['這條路，我在鏡子裡看別人走過。左邊那條比較好走。', '後面沒有東西。別回頭。'],
});
Object.assign(EX_ROLES, {
  haire: { skill: { name: '潮聲', type: 'mag', mul: 1.5, aoe: true, cost: 9, desc: '術法 ×1.5，打中所有敵人' }, passive: '', tags: ['spirit'] },
  mohui: { skill: { name: '照影', type: 'mag', mul: 2.2, sure: true, cost: 8, desc: '術法 ×2.2，必定命中' }, passive: '', tags: ['scholar', 'spirit'] },
});
Object.assign(CHAR_SKILLS, {
  haire: { school: 'fight', skills: [
    { name: '潮聲', kind: 'active', lv: 1, type: 'mag', mul: 1.5, aoe: true, cost: 9, vfx: 'starfall', desc: '術法 ×1.5，海潮沖刷所有敵人' },
    { name: '長明燈', kind: 'passive', rk: 'aff', req: SKQ.bond('haire', 2), reqText: '海若好感 60 的羈絆事件（燈塔的燈）', fx: { ward: { all: 0.88 }, snack: 8 }, desc: '全隊受到的傷害 -12%；每場戰鬥後回復全隊生命的 4%' },
    { name: '歸墟引', kind: 'active', rk: 'story', req: SKQ.boss('qianhui'), reqText: '打倒鏡淵深處的千悔魘（她說，那是另一種「歸墟」）', type: 'mag', mul: 2.4, stun: true, cost: 11, vfx: 'thunder', desc: '術法 ×2.4，把敵人拉進漩渦裡，下回合無法行動' },
  ] },
  mohui: { school: 'biz', skills: [
    { name: '鏡花水月', kind: 'passive', lv: 1, biz: { job: 'desk', attr: { charm: 12 } }, bizExp: { all: 0.1 }, desc: '站櫃檯時口才 +12；全店經營經驗 +10%' },
    { name: '照影', kind: 'active', rk: 'aff', req: SKQ.aff('mohui', 50), reqText: '莫回好感 50（願意替你照出敵人的破綻）', type: 'mag', mul: 2.2, sure: true, cost: 8, vfx: 'stars', desc: '術法 ×2.2，照出敵人的破綻，必定命中' },
    { name: '別回頭', kind: 'passive', rk: 'aff', req: SKQ.bond('mohui', 3), reqText: '莫回好感 90 的羈絆事件', fx: { snack: 10, crit: 0.1 }, duelCook: { n: 8 }, desc: '每場戰鬥後回復全隊生命的 5%；全隊會心率 +10%；料理踢館掌勺評分 +8' },
  ] },
});
Object.assign(BOND_EVENTS, {
  haire: [
    { lines: [['haire', '{P}，客棧的燈，為什麼打烊就要熄掉？'], ['player', '因為大家要睡覺啊。'], ['haire', '可是，萬一有人半夜才走到這裡呢？'], ['narr', '那天晚上，客棧門口多了一盞小小的燈。第二天早上，門口睡著一個趕了一夜路的貨郎，{季:|||身上蓋著客棧的棉被，}懷裡還抱著扁擔。'], ['haire', '你看。真的有人半夜才走到。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '深夜，海若一個人坐在屋頂上，望著東邊。'], ['haire', '燈塔的燈現在是誰在點呢？'], ['player', '妳想回去嗎？'], ['haire', '不想。……可是，要是有船回不了家呢？'], ['narr', '第二天一早，她端了一碗熱粥放在你面前，粥裡放了切得細細的冰鱈。'], ['haire', '這是燈塔上的粥。以前每次有船平安靠岸，我就煮一碗給自己吃。今天……煮給你。']], reward: { recipe: 'lampcongee', attr: ['cook', 4] } },
    { lines: [['haire', '{P}，你知道嗎？以前你沒有來過燈塔。'], ['haire', '我在塔上看著你的客棧，看了一整年。看完以後，那一年又從頭來過了。'], ['haire', '這一次你來了。你一路走到塔底下，打倒了巨鰲，我才能上岸。'], ['haire', '……我等過很多船。有人來接我，是第一次。'], ['narr', '沒過多久，整條商道上趕夜路的人都知道，雲來客棧有一盞燈，通宵不熄。']], reward: { rep: 150 } },
  ],
  mohui: [
    { lines: [['mohui', '少掌櫃，你每天早上都會先照一下櫃檯後面那面鏡子。'], ['player', '……有嗎？'], ['mohui', '有。而且每次照完還要嘆一口氣。'], ['mohui', '鏡子很喜歡被人看。可是你別對著它嘆氣，它會以為是自己照得不好。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '莫回在廚房裡煮了一碗麵，湯頭金黃，麵上臥著一顆蛋，蛋黃圓圓的沒有破。'], ['mohui', '那位掌櫃每次要把日子倒回去之前，都先吃一碗這個。'], ['mohui', '他說吃完這碗麵，就能「莫回頭」。可是每一次，他吃完還是回頭了。'], ['mohui', '這一碗給你。吃完就往前走吧。'],
    ['narr', '你把麵吃完，連湯也喝了。莫回收碗的時候，嘴角動了一下。']], reward: { recipe: 'mirrornoodle', attr: ['cook', 3] } },
    { lines: [['mohui', '少掌櫃，如果哪天我把這座更漏和那面古鏡全都藏起來，不讓你再重來，你會生氣嗎？'], ['player', '會。有一點。'], ['mohui', '……開玩笑的，我不會藏的。'], ['mohui', '能回頭當然很難得。不過，你已經很久沒有回頭看了。'], ['mohui', '這陣子你照鏡子，照一下就走了。鏡子有點寂寞，不過我倒是鬆了一口氣。'], ['narr', '那天，櫃檯後的鏡子裡有一道很淡的影子晃了一下，馬上就不見了。莫回盯著鏡面，把手裡的擦鏡布捏成了一團。']], reward: { rep: 150 } },
  ],
});
Object.assign(ROMANCE, {
  haire: {
    ask: [['narr', '起霧的夜裡，海若在客棧門口點起那盞燈。等火苗穩住了，她才回頭看你。'], ['haire', '昨天我去碼頭送人，回來晚了。'], ['haire', '走到街口，看見門口那盞燈還亮著，你坐在底下打瞌睡。'], ['haire', '這三百年，都是我在等船。{P}，以後也換你等等我，好不好？']],
    yes: [['haire', '……嗯。那我以後出門，都會記得要回來。'], ['narr', '那天晚上，門口那盞燈旁邊多掛了一盞。']],
    no: [['haire', '……沒關係。我很會等人。'], ['haire', '那我就繼續替這間客棧點燈，讓你和大家晚上回來都看得到路。']],
  },
  mohui: {
    ask: [['narr', '打烊後，莫回站在櫃檯後的鏡子前，鏡子裡映著你們兩個人。'], ['mohui', '你每天早上照鏡子，先壓一下翹起來的頭髮，再嘆一口氣，然後就去開門了。'], ['mohui', '我照過很多人。照完還站在那裡不走的，才是大多數。像你這樣照完就去開門的，很少。'], ['mohui', '明天早上，我還想看你壓頭髮。……後天也想。可以嗎？']],
    yes: [['mohui', '那說好了。翹起來的那一撮，明天我幫你壓。'], ['narr', '鏡子裡的兩個人，一起笑了。']],
    no: [['mohui', '我懂。鏡子只要照得到你，就夠了。'], ['mohui', '那我就一直站在櫃檯後面。你什麼時候來照，我都在。']],
  },
});
Object.assign(EPILOGUES, {
  haire: '雲來客棧門口那盞燈，海若說她會一直點下去。以後走夜路的旅人遠遠看見那盞燈，應該就知道快到了，腳步也會放快一些。',
  mohui: '櫃檯後那面鏡子，說不定會變成雲來客棧最出名的擺設。客人進門先照一照，把帽子扶正了，才肯坐下來點菜。',
});
Object.assign(EPI_TIERS, {
  haire: { low: '也許在某個起霧的早上，海若會留下一盞燈，自己回到歸墟去。燈塔的燈應該會再亮起來，只是從客棧這裡，大概再也看不到她了。', mid: '海若以後大概還是每天傍晚在客棧門口點燈。她說，岸上的燈比海上的好點，因為點燈的時候，背後有人在吵吵鬧鬧。',
    love: '海若說她不回燈塔了，歸墟的燈想交給後來的守燈人，她自己的燈就掛在雲來客棧門口。以後每天晚上，她應該都會拿著火摺子等你打烊，兩個人一起把燈點起來。' },
  mohui: { low: '說不定哪天早上，櫃檯後的鏡子就空了，鏡面上只留著一行字：「麵在鍋裡，趁熱。」', mid: '莫回應該還是會站在櫃檯後面，替每一位客人照出最好的樣子。衣領歪了的，頭髮亂了的，{她|他}都會偷偷撥正。',
    love: '莫回會做麵、會算帳，還會在你嘆氣的時候把算盤搶走。以後的日子，鏡子照不出來。{她|他}說，那就兩個人一起走過去看。' },
});

// 投宿：打倒頭目的隔天早上，有空房才住進來；晚上去找他們交談
Object.assign(LEGENDS, {
  haire: { arrive: 1, need: () => G.innLevel >= 4, needText: '客棧升到第四級「大客棧」',
    intro: [['narr', '一個起霧的早上，客棧門口站著一位女子，穿著海青色的長衣，手裡提著一盞還亮著的燈。'], ['narr', '霧濃得看不見對街的屋子。她手上那盞燈照不遠，只照亮了門口兩級石階。'], ['haire', '……你好。又見面了，{P}。'], ['player', '又？我們……見過嗎？'], ['haire', '我一直在歸墟的燈塔上看著你，看了很久很久。'], ['haire', '現在巨鰲睡著了，燈不用我守了，所以我想到岸上住幾天。'], ['narr', '提燈的女子住了下來。等她住上一兩天，晚上再去和她談談。']],
    yes: [['haire', '這幾天，我看著客棧的燈一盞一盞亮起來，又一盞一盞熄掉。'], ['haire', '燈底下總是吵吵鬧鬧的。我喜歡。'], ['haire', '我想留下來。每天打烊以後，最後那一盞燈換我來點，好嗎？'],
    ['player', '好。那以後打烊，最後一盞燈我就留給妳。'], ['narr', '歸墟守燈人海若加入了！']],
    no: [['haire', '這間店的燈還太少了。'], ['haire', '燈要讓海上的船從很遠的地方就看得見才行。等這裡成了「大客棧」，再讓我留下來吧。']] },
  mohui: { arrive: 1, need: () => G.innLevel >= 5, needText: '客棧升到第五級「天下名樓」',
    intro: [['narr', '一大早，櫃檯後面的鏡面起了一圈漣漪。你一回頭，那位白衣客已經坐在角落了，跟上次一樣，面前擺著一杯涼掉的茶。'], ['wanderer', '鏡子的另一半，你替我找回來了。謝謝你。'], ['wanderer', '那位掌櫃的悔恨也散了。接下來要做什麼，我自己也不知道。'], ['wanderer', '我可以在這裡住幾天嗎？我想看看，一間不必回頭的客棧是什麼樣子。'],
    ['player', '住多久都行。不過{妳|你}的茶每次都放到涼，這回我先替{妳|你}換一杯滾燙的，喝不下去也可以拿來暖手。'], ['narr', '白衣客住了下來，換上一身深藍的袍子。等{她|他}住上一兩天，晚上再去和{她|他}談談。']],
    yes: [['mohui', '這幾天我都站在櫃檯後面，看客人走進來，再看他們走出去。'], ['mohui', '沒有一個人想回到昨天。我以為是自己看漏了，第二天又看了一整天，還是沒有。'], ['mohui', '我叫「莫回」，是那位掌櫃替我取的名字。他自己做不到不回頭，就把這兩個字給了我。'], ['mohui', '讓我留下來吧。我想替他好好往前走一次。'], ['narr', '鏡中客莫回加入了！']],
    no: [['wanderer', '這裡很好。不過離「不必回頭」的客棧，還差一點。'], ['wanderer', '那位掌櫃的客棧，曾經是天下第一的名樓。等這裡也成了「天下名樓」，我就留下來。']] },
});
for (const id of NG_MATES) {
  STORY_DAYS.push({ id: 'legend_' + id,
    cond: () => G.story.arrive && G.story.arrive[id] != null && G.day >= G.story.arrive[id] && !G.companions[id] && (Legends.roomOf(id) >= 0 || Legends.freeRoom() >= 0 || Legends.leavingRoom() >= 0),
    lines: () => LEGENDS[id].intro.map(l => [...l]),
    now: () => {
      G.visitors = G.visitors || [];
      if (!Legends.visiting(id)) G.visitors.push({ id, since: G.day });
      if (Legends.roomOf(id) >= 0) return;
      const i = Legends.freeRoom();
      if (i >= 0) { G.rooms[i].occ = 'L:' + id; G.rooms[i].dirty = false; return; }
      const j = Legends.leavingRoom();
      if (j >= 0) G.rooms[j].hold = 'L:' + id;
    } });
}
// 莫回加入：支線「輪迴客」完成
(function () {
  const t0 = Layers.below('Legends.talk', 'abyss', Legends);
  Layers.add('Legends.talk', 'abyss', function (id) { const had = !!G.companions[id]; const out = t0.call(Legends, id); if (id === 'mohui' && !had && G.companions.mohui) G.dungeon.flags.lhDone = G.day; return out; }, Legends);
})();

// 兩位新夥伴都到齊的早上：一起想出「輪迴宴」
STORY_DAYS.push({ id: 'ab_feast', cond: () => !!(G.companions.haire && G.companions.mohui) && !G.recipes.samsarafeast,
  lines: () => [
    ['narr', '一早，灶房裡有兩個人在爭。兩個人的嗓門都不大，卻一句也不讓。你聽了幾句，怎麼聽都不像在做菜。'],
    ['haire', '歸墟的玄貝要配仙島的蟠桃。一個長在海的盡頭，一個長在天的盡頭。'],
    ['mohui', '那鏡花就該配雲頂仙茶。一個是過去的味道，一個是現在的味道。'],
    ['player', '一個說海的盡頭，一個說過去的味道，那鹽呢？你們兩個有誰放鹽了？'],
    ['haire', '……啊，鹽忘了。我和莫回只是想一起做一道菜，把以前的味道和現在的味道都放進去。'],
    ['mohui', '鹽我剛才補上了。菜名也想好了，就叫「輪迴宴」。吃過的人，明年記得再來吃。'],
    ['narr', `學會了「輪迴宴」！（${RECIPE.samsarafeast.cuisine}・${RECIPE.samsarafeast.cat}・${'★'.repeat(RECIPE.samsarafeast.tier)}）`],
  ],
  // 2026-12-18：跟節慶菜一樣，對話演完才學會，「學會新菜」的通知才不會比對話先跳
  after: () => { State.learn('samsarafeast'); } });

// 第一次帶新夥伴（或帶大家去新祕境）時的對話
TALE_AREAS.push('guixu', 'jing');
Object.assign(FIRST_TALK, {
  haire: { market: '岸上的夜市比海上的漁火熱鬧好多。這些燈都是為誰點的？', river: '河水都往海裡流，流到最後，會經過我的燈塔。', quarry: '地底下也有海的味道。很久很久以前，這裡應該也是一片海。', tomb: '這些人都沒能回家。我點一盞燈，給他們照路。', fox: '狐狸的眼睛，夜裡跟燈一樣亮。', mech: '這些機關人也守著一個地方，守了很久。……跟我一樣。', sword: '這座山上插滿了劍。海底也有這樣的地方，不過插的是桅杆。', star: '在燈塔上，我每天晚上都跟星星說話。', hulao: '這裡打過很大的仗。海上也打過，只是已經沒有人記得了。', xia: '仙島的霞光，從燈塔上看過來只是天邊的一點紅。走近了才知道，有這麼大一片。', guixu: '……我回來了。塔上的燈還亮著。', jing: '這裡的鏡子，跟海眼一樣，會把東西吞進去。' },
  mohui: { market: '去年這個時候，那個攤子賣的是糖人。今年換成糖葫蘆了。', river: '水面也是一面鏡子。可惜它靜不下來，照不了人。', quarry: '這裡的水晶，跟我的碎片有一點像。', tomb: '他們都有後悔的事吧。還會後悔，就表示他們一直沒有忘記。', fox: '狐仙最會變幻，不過「明天」她們就變不出來。', mech: '偃師造人，是因為不想一個人。那位掌櫃老是對著鏡子說話，我猜也是一樣的原因。', sword: '每一柄劍都有人對著它說過「如果那時候……」。', star: '星星的光很久以前就出發了。我們看到的都是過去。', hulao: '一千年前的人，也在這裡後悔過吧。', xia: '這座島的晚霞不會散。站在這裡等不到早上。', guixu: '歸墟會吞掉時光。我以前也做過差不多的事。', jing: '……這裡是我的另一半。不用擔心，我不會留下來。' },
});
const NEW_AREA_TALK = {
  lian: { guixu: '這些海產，御膳房的菜譜裡都沒有喔！少掌櫃，這個要從哪裡下刀呀？', jing: '鏡子裡的阿蓮一直在哭……少掌櫃，你不要擔心，阿蓮現在過得很好喔。真的。' },
  qing: { guixu: '腳底下的水在往下流！我、我才沒有腿軟！', jing: '影子在學我的劍法！學得還挺像的，可惡！' },
  jiu: { guixu: '呵，這麼遠的地方，連奴家這個狐仙都沒來過呢。', jing: '這裡的幻術，比青丘還厲害。呵，有意思。' },
  xuan: { guixu: '天下之水，皆歸於此。這句話師父講了十年，貧道今天才親眼看到。', jing: '鏡花水月，皆是虛妄。可是鏡子裡那個{小道姑|小道士}，明明就是貧道小時候的樣子。' },
  yan: { guixu: '三百年前，有人說要帶我來看海。原來海的盡頭，是長這個樣子。', jing: '鏡子裡有一個沒有去封劍冢的我。……他看起來，比我還寂寞。' },
  yaoguang: { guixu: '從天上看，這裡是一個黑黑的洞。星光掉進去，就再也看不到了。', jing: '這裡的每一面鏡子，都有人在說「如果」。天上沒有這個詞。' },
  xiefu: { guixu: '水壓太大，謝夫的銅殼快要滲水了。少掌櫃，請走快一點。', jing: '鏡子裡照出了無數個謝夫。……謝夫，有這一個就夠了。' },
  lubu: { guixu: '哈哈哈！吾連海眼都不怕！赤兔怕水，留在岸上了。', jing: '鏡中的吾也是天下無雙！那到底誰比較無雙？' },
};
for (const id in NEW_AREA_TALK) { FIRST_TALK[id] = FIRST_TALK[id] || {}; Object.assign(FIRST_TALK[id], NEW_AREA_TALK[id]); }

// ---------------- 支線：歸墟守燈人（二周目） ----------------
QUESTS.push({
  id: 's18', kind: 'side', name: '歸墟守燈人・海若', cast: [], ng: true, reward: '二周目夥伴「海若」',
  teaser: '', desc: MAP_RUMORS.r_guixu.text,
  started: () => Secrets.heard('r_guixu') || !!G.companions.haire,
  result: () => G.companions.haire ? '加入' : null,
  steps: [
    { text: '聽到歸墟的傳聞', done: () => Secrets.heard('r_guixu') || !!G.companions.haire },
    { text: '取得「海眼羅盤」', done: () => !!G.dungeon.flags.mapGuixu || !!G.companions.haire, hint: '白天派夥伴到祕境採集地「蓬萊外島」' },
    { text: '打倒「海眼燈塔」的玄溟巨鰲', done: () => Story.boss('guiao') || !!G.companions.haire, hint: '夜間祕境「歸墟海眼」第 3 層（名聲 2900 才進得去）；巨鰲越拖越猛' },
    { text: '等待燈塔的主人上門', done: () => Legends.visiting('haire') || !!G.companions.haire, hint: '打倒頭目的隔天早上；客棧要有空房' },
    { text: '邀請海若加入', done: () => !!G.companions.haire, hint: '晚上找她交談；客棧要升到第四級「大客棧」' },
  ],
});
QUEST.s18 = QUESTS[QUESTS.length - 1];
Object.assign(SIDE_VEIL, {
  s18: ['住客閒聊的時候，還有夜市裡，都有人說起海的盡頭。', '有一樣東西會指著海眼的方向，就在東海外面的小島上。', '燈塔底下有個大傢伙在翻身，海眼的漩渦跟著它轉。', '燈塔的主人，會在某個起霧的早上出現。', '她想要一間燈夠多、夠亮的客棧。'],
});
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(LEGENDS, ROMANCE, BOND_EVENTS);
Cookbook.build();
