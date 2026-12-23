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
MAP_RUMORS.r_guixu = { month: 4, src: ['lodger', 'market'], text: '東海最東邊，海水是往下流的。漁人說那裡就是「歸墟」，天下的水都流進那個海眼裡。海眼邊上有座燈塔，燈從來沒熄過。' };
MAP_RUMORS.r_jing = { month: 1, src: ['story'], text: '白衣客說，他是一面碎掉的鏡子。另一半掉進了「鏡淵」。那裡的每一面鏡子，都映著某個人後悔的事。最深處，住著一頭會倒轉時光的「千悔魘」。' };
NG_RUMORS.push('r_guixu', 'r_jing');
SECRETS.area.guixu = { rumor: 'r_guixu', ng: true, conds: [{ text: '取得「海眼羅盤」（派夥伴到「蓬萊外島」採集）', ok: () => !!G.dungeon.flags.mapGuixu }, { text: '名聲 2600', ok: () => G.rep >= 2600 }] };
SECRETS.area.jing = { rumor: 'r_jing', ng: true, conds: [{ text: '時光碎片 3 片（支線「輪迴客」）', ok: () => typeof ER !== 'undefined' && ER.shards() >= 3 }, { text: '名聲 3200', ok: () => G.rep >= 3200 }] };
LOC_MAPS.isle = { rumor: 'r_guixu', flag: 'mapGuixu', name: '海眼羅盤' };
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
      return ['巨鰲長長嘆了一口氣，像潮水退去，身子沉回了海眼深處。', '漩渦停了。燈塔頂上的燈忽然大亮，整片黑海照得跟白天一樣。', '一枚小小的燈芯漂到你腳邊，摸起來還是熱的。抬頭一看，燈塔的窗邊好像站著一個人。',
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
      return ['千悔魘碎成了千萬片，每一片裡都是同一個掌櫃，皺著眉在後悔。', '碎片一片片暗下去，最後還亮著的那一片裡，映著你自己。', '你撿起地上那半面古鏡。鏡面冰涼，背面刻著一行小字：「往前走的路，也很好看。」',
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
    if (stunned || Explore.stunImmune(b)) { Explore.log(`${b.name}想把時光倒回去，卻被定住了，鏡面裂開一道縫！`, 'good'); return; }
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
    { id: 'gx1', name: '沉船墳場', lv: 98, cost: 30, nodes: 3, ambush: 0.25, desc: '被漩渦拖進來的船，一艘疊著一艘，桅杆像墓碑一樣插在沙裡。船艙裡偶爾還亮著燈。',
      loot: [{ k: 'item', id: 'guibei', p: 0.35, n: [1, 1] }, { k: 'item', id: 'icecod', p: 0.2, n: [1, 1] }, { k: 'curio', id: 'oldcoin', p: 0.25 }, { k: 'money', p: 0.35, n: [80, 160] }, { k: 'potion', id: 'salve', p: 0.15, n: [1, 2] }],
      enemies: [['wreckbone', 112], ['jiaoghost', 114]], special: { 2: 'gx_wreck' } },
    { id: 'gx2', name: '逆流水宮', lv: 102, cost: 34, nodes: 3, desc: '海水在這裡往上流，一座沉在水底的宮殿倒掛在頭頂，殿裡的珊瑚燈一盞接一盞亮著。',
      loot: [{ k: 'item', id: 'dragonkelp', p: 0.35, n: [1, 1] }, { k: 'item', id: 'guibei', p: 0.25, n: [1, 1] }, { k: 'curio', id: 'crystal', p: 0.2 }, { k: 'tool', p: 0.08 }, { k: 'potion', id: 'pill', p: 0.08, n: [1, 1] }],
      enemies: [['jiaoghost', 118], ['swirljelly', 120]], special: { 3: 'gx_palace' } },
    { id: 'gx3', name: '海眼燈塔', lv: 105, cost: 38, nodes: 3, desc: '巨大的漩渦中央立著一座白石燈塔，塔頂的燈照亮整片黑海。漩渦底下，有什麼東西在慢慢翻身。',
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
    { id: 'jy3', name: '千悔之間', lv: 107, cost: 40, nodes: 3, desc: '一片什麼都沒有的虛空，正中央懸著一面裂開的巨鏡。鏡子裡，有人一直在說「如果那時候……」。',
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
  jiaoghost: '傳說鮫人哭出來的眼淚會變成珍珠。這些鮫人哭了太久，最後只剩下哭聲。',
  swirljelly: '在逆流裡打轉的大水母，傘蓋下的觸鬚一碰就麻。牠們是海眼漩渦的碎片。',
  lanternfish: '頭上掛著一盞燈的深海魚。燈光很溫暖，被吸引過去的東西都沒再回來。',
  guiao: '馱著歸墟海眼的巨鰲。牠一翻身，東海就起一次大潮；牠睡著的時候，漩渦就轉得慢一點。',
  mirrorimp: '鏡子碎掉時飛出來的小妖，會學人說話，學得最像的一句是「如果那時候……」。',
  shadowblade: '鏡子裡的倒影，學會了拿刀。它的招式跟你一模一樣，只是慢了半拍，或者快了半拍。',
  regretwisp: '某個人說不出口的後悔，在鏡淵裡飄了幾百年，變成了一團會哭的霧。',
  echopuppet: '用碎鏡片拼成的傀儡。打它一拳，它會把聲音、還有一部分力氣，原封不動地還給你。',
  qianhui: '一位掌櫃幾百年的悔恨，在鏡淵深處長成了怪物。它每隔一陣子就把時光倒回去，總覺得再來一次就會更好。',
});
Object.assign(MONSTER_TALK, {
  guiao: { enc: ['……又有船掉進來了。'], start: ['海眼……不能空著。'], hurt: ['好久沒這麼痛了……'], low: ['燈……還亮著嗎？'], charge: ['潮來了——！'], die: ['……該睡了。'] },
  qianhui: { enc: ['你也是來後悔的嗎？'], start: ['再來一次吧。這次一定會更好。', '如果那時候……'], hurt: ['不對、不對，重來——'], low: ['為什麼每一次都一樣……'], charge: ['把你最後悔的事，拿出來看看。'], die: ['……原來，往前走也可以嗎。'] },
  shadowblade: { enc: ['……'], hurt: ['……'], die: ['……（它對你點了點頭）'] },
});
Object.assign(BOSS_LOOT, {
  guiao: () => ['長明燈芯（海若會來投宿）', '菜譜「歸墟潮宴」', '🪞 太虛回溯鏡', '九轉還魂丹 ×1', '名聲 +150'],
  qianhui: () => ['半面古鏡（莫回會來投宿）', '菜譜「千悔忘憂羹」', '🪞 太虛回溯鏡', '九轉還魂丹 ×1', '名聲 +150'],
});
BOSS_IDS.push('guiao', 'qianhui');

// ---------------- 新祕境的畫面 ----------------
const AGX = {
  hull(g, x, y, w, h, c, tilt) { const d = BGX.dark(c, 0.3), l = BGX.light(c, 0.12); for (let i = 0; i < w; i++) { const yy = y + Math.round(i * tilt); BGX.r(g, x + i, yy, 1, h - Math.round(Math.abs(i - w / 2) / w * h * 0.5), i % 6 ? c : d); } BGX.r(g, x, y + Math.round(w * tilt * 0.5) - 1, w, 1, l); },
  mast(g, x, y, h, c) { BGX.r(g, x, y - h, 2, h, c); BGX.r(g, x - 8, y - h + 8, 18, 1, c); BGX.line(g, x + 1, y - h + 2, x + 14, y - h + 26, BGX.dark(c, 0.2)); },
  swirl(g, cx, cy, rad, c) { for (let k = rad; k > 2; k -= 5) { const t = k / rad; g.save(); g.globalAlpha = 0.35 + 0.4 * (1 - t); for (let a = 0; a < Math.PI * 2; a += 0.06) { const rr = k + Math.sin(a * 3 + k) * 2; BGX.r(g, cx + Math.cos(a) * rr * 1.6, cy + Math.sin(a) * rr * 0.5, 2, 1, BGX.mix(c, '#ffffff', 1 - t)); } g.restore(); } },
  tower(g, x, y, h, c) { const d = BGX.dark(c, 0.25); for (let k = 0; k < h; k++) { const w = 18 - k / h * 8; BGX.r(g, x - w / 2, y - k, w, 1, k % 14 < 3 ? '#b03a30' : c); BGX.r(g, x + w / 2 - 2, y - k, 2, 1, d); } BGX.r(g, x - 9, y - h - 10, 18, 10, '#3a3a3a'); BGX.r(g, x - 6, y - h - 9, 12, 7, '#fff2b0'); BGX.r(g, x - 10, y - h - 13, 20, 3, '#2a2a2a'); },
  pane(g, x, y, w, h, c) { BGX.r(g, x - 1, y - 1, w + 2, h + 2, BGX.dark(c, 0.5)); BGX.r(g, x, y, w, h, c); BGX.line(g, x + 2, y + h - 3, x + w - 3, y + 2, BGX.light(c, 0.5)); BGX.r(g, x + 2, y + 2, 2, h - 4, BGX.light(c, 0.3)); },
  crack(g, R, cx, cy, n, len, c) { for (let i = 0; i < n; i++) { let x = cx, y = cy, a = R() * Math.PI * 2; for (let k = 0; k < len; k += 4) { const nx = x + Math.cos(a) * 4, ny = y + Math.sin(a) * 4; BGX.line(g, x, y, nx, ny, c); x = nx; y = ny; a += (R() - 0.5) * 0.8; } } },
  coral(g, R, x, y, h, c) { BGX.r(g, x, y - h, 2, h, c); for (let k = 0; k < 4; k++) { const yy = y - h * (0.3 + R() * 0.6), s = R() < 0.5 ? -1 : 1; BGX.line(g, x + 1, yy, x + 1 + s * (4 + R() * 6), yy - 4 - R() * 6, c, 1); } },
};
Object.assign(FLOOR_ART, {
  gx1(g, R) {
    BGX.vgrad(g, 0, 130, '#02121a', '#0a3a44');
    for (let i = 0; i < 14; i++) BGX.r(g, R() * 320, R() * 120, 1, 6 + R() * 10, '#1a5a64');
    AGX.hull(g, 20, 104, 90, 30, '#3a2a1a', 0.08); AGX.mast(g, 70, 104, 70, '#4a3a28');
    AGX.hull(g, 200, 96, 110, 36, '#4a3220', -0.06); AGX.mast(g, 240, 98, 80, '#5a4430'); AGX.mast(g, 285, 100, 56, '#5a4430');
    BGX.ground(g, 132, '#1a3a3a', '#2a4a48', R, 140);
    for (let i = 0; i < 4; i++) BGX.bones(g, R, 30 + R() * 260, 150 + R() * 20);
    BGX.lantern(g, 92, 96, '#40e0c0'); BGX.lantern(g, 228, 92, '#40e0c0');
    return { L: [{ x: 92, y: 96, c: '#60f0d0', r: 14 }, { x: 228, y: 92, c: '#60f0d0', r: 14 }], fx: ['drips', 'wispsBlue'] };
  },
  gx2(g, R) {
    BGX.vgrad(g, 0, 180, '#04182a', '#0e4a5a');
    for (let x = 0; x < 320; x += 6) BGX.r(g, x, 0, 1, 34 + (x * 7 % 23), '#2a6a7a');
    for (const x of [30, 100, 220, 290]) { BGX.r(g, x - 7, 0, 14, 40, '#2a5a6a'); BGX.r(g, x - 10, 38, 20, 4, '#1a4a58'); }
    for (const x of [30, 100, 220, 290]) BGX.pillar(g, x, 150, 14, 96, '#3a7a84');
    BGX.ground(g, 150, '#1a4a50', '#2a5a60', R, 100);
    for (let i = 0; i < 10; i++) AGX.coral(g, R, 10 + R() * 300, 156 + R() * 18, 10 + R() * 14, R() < 0.5 ? '#e06a8a' : '#f0a040');
    for (let i = 0; i < 26; i++) BGX.r(g, R() * 320, 60 + R() * 90, 1, 1, '#c0f8ff');
    BGX.glow(g, 160, 80, 40, '#60e0f0', 0.1);
    return { L: [{ x: 160, y: 80, c: '#80f0ff', r: 22 }, { x: 60, y: 46, c: '#ffb080', r: 10 }, { x: 260, y: 46, c: '#ffb080', r: 10 }], fx: ['wispsBlue', 'sparkles'] };
  },
  gx3(g, R) {
    BGX.vgrad(g, 0, 110, '#020610', '#0a1a30'); BGX.stars(g, R, 70, 90, '#c8e8ff');
    BGX.r(g, 0, 100, 320, 80, '#06182a');
    AGX.swirl(g, 150, 136, 40, '#2a6a8a');
    AGX.tower(g, 262, 150, 84, '#e8e4dc');
    BGX.glow(g, 262, 60, 56, '#fff0a0', 0.08);
    BGX.line(g, 262, 60, 120, 20, '#fff4c0'); BGX.line(g, 262, 62, 110, 40, '#fff4c0');
    BGX.rock(g, 228, 158, 70, 20, '#2a3a40');
    return { L: [{ x: 262, y: 60, c: '#fff0a0', r: 26 }, { x: 150, y: 136, c: '#60e0f0', r: 18 }], fx: ['fog', 'sparkles'] };
  },
  jy1(g, R) {
    BGX.vgrad(g, 0, 180, '#100a1e', '#2a2048');
    for (let x = 6; x < 320; x += 30) { const h = 40 + ((x * 13) % 30); AGX.pane(g, x, 40 + ((x * 7) % 20), 20, h, '#8a90c8'); }
    BGX.ground(g, 140, '#1a1430', '#2a2240', R, 100);
    for (let x = 0; x < 320; x += 20) BGX.r(g, x, 140, 18, 1, '#6a6aa0');
    for (let i = 0; i < 30; i++) BGX.r(g, R() * 320, 145 + R() * 30, 2, 1, '#c8d0ff');
    return { L: [{ x: 80, y: 70, c: '#c0c8ff', r: 14 }, { x: 240, y: 70, c: '#c0c8ff', r: 14 }], fx: ['sparkles', 'dust'] };
  },
  jy2(g, R) {
    BGX.vgrad(g, 0, 90, '#1a1030', '#4a3a6a');
    g.save(); g.translate(0, 90); g.scale(1, -1); BGX.houses(g, R, 60, '#3a2a50'); g.restore();
    BGX.r(g, 0, 88, 320, 4, '#c8b8f0');
    BGX.vgrad(g, 92, 180, '#4a3a6a', '#1a1030');
    BGX.houses(g, R, 150, '#2a2040');
    BGX.r(g, 136, 112, 48, 38, '#5a3a2a'); BGX.r(g, 130, 106, 60, 8, '#3a2418'); BGX.r(g, 150, 124, 20, 26, '#2a1a10'); BGX.r(g, 146, 114, 28, 8, '#d8c080');
    BGX.lantern(g, 134, 120, '#d83a6a'); BGX.lantern(g, 186, 120, '#d83a6a');
    return { L: [{ x: 134, y: 120, c: '#ff80a0', r: 12 }, { x: 186, y: 120, c: '#ff80a0', r: 12 }], fx: ['fogPurple', 'sparkles'] };
  },
  jy3(g, R) {
    BGX.vgrad(g, 0, 180, '#050208', '#1a0a24');
    BGX.stars(g, R, 40, 180, '#8a6aa0');
    BGX.glow(g, 160, 80, 70, '#c080ff', 0.08);
    BGX.disc(g, 160, 80, 52, '#3a2a4a'); BGX.disc(g, 160, 80, 48, '#a8a0c8'); BGX.disc(g, 160, 80, 44, '#d8d4f0');
    AGX.crack(g, R, 160, 80, 7, 44, '#3a2a4a');
    for (let i = 0; i < 14; i++) { const x = R() * 320, y = R() * 170; AGX.pane(g, x, y, 4 + R() * 6, 4 + R() * 6, '#9a90c0'); }
    BGX.r(g, 0, 160, 320, 20, '#0a0410');
    return { L: [{ x: 160, y: 80, c: '#e0c8ff', r: 30 }], fx: ['fogPurple', 'wisps'] };
  },
});

// ---------------- 新祕境的事件 ----------------
Object.assign(EX_EVENTS, {
  gx_wreck: { once: true, make: (x) => ({
    title: '沉船裡的水程簿', text: '一艘還算完整的商船斜插在沙裡，舵樓的桌上攤著一本水程簿，最後一頁寫著：「燈塔的燈又亮了。有個姑娘在塔頂對我們揮手。」',
    choices: [
      { text: '把水程簿讀完', fn: () => { x.exp(80); x.money(200); return '水程簿裡夾著一袋沒用完的銀子。最後一行字寫得很潦草：「她說，她會一直點著燈，直到最後一艘船回家。」（經驗 +80、200 文）'; } },
      { text: '搬開壓住貨艙的船板（體魄 ≥ 600）', req: () => x.attr('str') >= 60, reqText: '需要體魄 ≥ 600 的人同行', fn: () => { x.stamina(-15); x.item('guibei', 2); return `船板底下的貨艙裡，竟然裝著一箱還活著的玄貝，還有 ${x.treasure()}。（體力 -15、歸墟玄貝 ×2）`; } },
    ] }) },
  gx_palace: { cond: () => !G.recipes.pearlball, make: (x) => ({
    title: '水宮御膳房', text: '倒掛的宮殿深處，是一間還飄著香味的御膳房。白玉石壁上刻滿了字，寫的是一道菜的做法，旁邊還畫著一顆顆圓滾滾的丸子。',
    choices: [
      { text: '讓懂行的廚子把食譜抄下來（廚藝 ≥ 650）', req: () => x.attr('cook') >= 65, reqText: '需要廚藝 ≥ 650 的人同行', fn: () => { const ok = State.learn('pearlball'); x.exp(60); return ok ? '「先把玄貝剁碎，拌上肉末，再裹一層糯米……原來是這樣做的！」學會了「海眼明珠丸」！（經驗 +60）' : '石壁上的菜你早就會了。不過，看著古人刻的字，還是學到了不少。（經驗 +60）'; } },
      { text: '看不太懂，先記住位置', fn: () => '石壁上的字太講究了。下次帶個廚藝好的人來吧。' },
    ] }) },
  boss_gx3: { boss: 'guiao', cond: (x) => !x.boss('guiao'), make: bossEvent('guiao', '漩渦底下有一座小山慢慢浮了起來，那是一隻背上長滿珊瑚的巨鰲。牠睜開眼睛，整片海都跟著轉了起來。') },
  gx_song: { floors: ['gx2', 'gx3'], once: true, weight: 8, make: (x) => ({
    title: '塔上的歌聲', text: '海風裡飄來一首歌，很老、很慢，像是在哄小孩睡覺。抬頭一看，燈塔的窗邊有個影子。',
    choices: [
      { text: '靜靜聽完', fn: () => { x.stamina(20); x.exp(40); return '歌停了，窗邊的影子也不見了。大家身上都暖了起來。（體力 +20、經驗 +40）'; } },
    ] }) },
  gx_drift: { floors: ['gx1', 'gx2'], weight: 6, make: (x) => ({
    title: '漂來的海產', text: '一陣逆流捲過，沙地上留下一堆亮晶晶的東西。',
    choices: [
      { text: '撿起來', fn: () => { const k = U.pick(['guibei', 'dragonkelp', 'icecod']); x.item(k, 1); return `撿到了${INGREDIENTS[k].name} ×1。`; } },
    ] }) },
  jy_corridor: { once: true, make: (x) => ({
    title: '千面鏡', text: '長廊盡頭有一面特別大的鏡子。鏡子裡的你，正在一間一模一樣的客棧裡忙進忙出。那個你穿著同一件衣服，招牌卻掛在門的另一邊。',
    choices: [
      { text: '看下去', fn: () => { x.exp(100); x.stamina(-10); return '鏡子裡的你抬起頭，指了指門外，好像在催你快點回去開店。（經驗 +100、體力 -10）'; } },
      { text: '把鏡子打碎', fn: () => { x.item('jinghua', 2); return `鏡子碎了一地，碎片裡長出了幾朵銀白色的花，還滾出 ${x.treasure()}。（鏡花瓣 ×2）`; } },
    ] }) },
  jy_city: { once: true, make: (x) => ({
    title: '倒影城的客棧', text: '倒影城裡的雲來客棧，櫃檯後站著一位白髮老掌櫃。他看見你，愣了一下：「……你也回來了啊。坐，吃碗麵再走。」',
    choices: [
      { text: '坐下來吃一碗', fn: () => { x.stamina(40); x.item('huiguang', 2); return '麵煮得很好，就是鹹了一點，像是煮到一半想起了別的事。老掌櫃說：「我已經後悔了幾百年。你啊，可別學我。」臨走前，他塞給你兩顆會發光的果子。（體力 +40、迴光果 ×2）'; } },
      { text: '問他是誰', fn: () => { x.exp(80); return '「我？我是那個一直在後悔的掌櫃。」他擦著碗，頭也不抬。「鏡子最深的地方有我留下來的東西。那個東西不應該留在世上。」（經驗 +80）'; } },
    ] }) },
  boss_jy3: { boss: 'qianhui', cond: (x) => !x.boss('qianhui'), make: bossEvent('qianhui', '巨鏡裡伸出一隻手，接著是一張沒有五官的臉。千萬個聲音一起說：「再來一次吧。這次一定會更好。」') },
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
  mohui: { skin: '#f4e4d8', hair: '#c8d0e8', style: ['long'], acc: '#a080d0', cloth: '#f0f0f4', clothS: '#c8c8d8', accent: '#a080d0', pants: '#9a98b8' },
});
if (typeof NPCS !== 'undefined' && NPCS.wanderer) NPCS.wanderer.look = LOOKS.mohui;
Object.assign(COMPANIONS, {
  haire: {
    name: '海若', title: '歸墟守燈人', lv: 92, attr: { cook: 44, speed: 74, charm: 62, str: 66 }, salary: 180, likes: ['鮮', '清'], spec: { cu: ['蓬海'], cat: ['湯羹'] },
    bio: '守在歸墟海眼燈塔上的女子，替被漩渦拖進來的船點燈引路，一守三百年。歸墟會吞掉時光，所以她記得以前的事，第一次見面就叫得出你的名字。',
    chat: ['燈塔上的燈我點了三百年，一次都沒熄過。客棧打烊以後，我也想在門口留一盞。', '你以前也站在這個位置，也是這樣皺著眉頭算帳。', '海裡的魚會說話喔。牠們說，你們的魚湯太鹹了。', '岸上的人走路好快。在海眼邊上，一天跟一年差不多長。', '不用替我擔心。我很習慣等人了。'],
  },
  mohui: {
    name: '莫回', title: '鏡中客', lv: 95, attr: { cook: 36, speed: 86, charm: 84, str: 58 }, salary: 0, likes: ['甜', '醇'], spec: { cu: ['煙水'], cat: ['點心'] },
    bio: '一面古鏡化成的白衣客。很久以前，他替一位後悔的掌櫃把時光倒回去，一次又一次，直到自己碎成兩半。現在他說，自己只想看看「往前走」是什麼樣子。月俸：一塊擦鏡布。',
    chat: ['別太常回頭。這句話我常拿來提醒自己，現在說給你聽。', '客人照鏡子整理衣冠的時候，我都會偷偷幫他們把頭髮撥好。', '少掌櫃，你袖子快沾到湯了。……我在鏡子裡先看到的。', '鏡子只能照出過去的你。所以我喜歡站在櫃檯，每天都能看到新的客人。', '月俸？擦鏡布就好。要軟一點的。'],
  },
});
COMPANION_ORDER.push(...NG_MATES);
Object.assign(OUTING_TALK, {
  haire: ['跟著燈光走，就不會迷路。', '這裡雖然黑，可是跟海眼底下不一樣，到處都還看得到一點光。'],
  mohui: ['這條路我在鏡子裡看人走過。左邊那條，比較好走。', '後面沒有東西。別回頭。'],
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
    { lines: [['haire', '{P}，客棧的燈為什麼要在打烊後熄掉？'], ['player', '……因為大家要睡覺啊。'], ['haire', '可是，萬一有人半夜才走到這裡呢？'], ['narr', '那天晚上，客棧門口多了一盞小小的燈。第二天早上，門口睡著一個趕了一夜路的貨郎。'], ['haire', '你看。']], reward: { attr: ['charm', 3] } },
    { lines: [['narr', '深夜，海若一個人坐在屋頂上，望著東邊。'], ['haire', '燈塔的燈，現在是誰在點呢？'], ['player', '想回去嗎？'], ['haire', '……不想。可是我怕，有船回不了家。'], ['narr', '第二天一早，她端了一碗熱粥放在你面前，粥裡是切得細細的冰鱈。'], ['haire', '這是燈塔上的粥。以前每次有船平安靠岸，我就煮一碗給自己。今天……煮給你。']], reward: { recipe: 'lampcongee', attr: ['cook', 4] } },
    { lines: [['haire', '{P}，你知道嗎？以前，你沒有來過燈塔。'], ['haire', '我在塔上看著你的客棧，看了一整年。然後那一年又從頭來過了。'], ['haire', '可是這一次你來了。你打倒了巨鰲，還把我帶上了岸。'], ['haire', '……我等過很多船。這是第一次有人來接我。'], ['narr', '沒過多久，整條商道上的人都知道，雲來客棧有一盞不會熄的燈。']], reward: { rep: 150 } },
  ],
  mohui: [
    { lines: [['mohui', '少掌櫃，你每天早上都會先照一下櫃檯後面那面鏡子。'], ['player', '……有嗎？'], ['mohui', '有。而且你每次都會嘆一口氣。'], ['mohui', '鏡子很喜歡被人看。可是你不要對著它嘆氣，它會以為是自己的錯。']], reward: { attr: ['charm', 4] } },
    { lines: [['narr', '莫回在廚房裡煮了一碗麵，湯頭金黃，麵上臥著一顆蛋。'], ['mohui', '那位掌櫃每次要把日子倒回去之前，都要先吃一碗這個。'], ['mohui', '他說吃完這碗麵，就能「莫回頭」。可是他每一次都還是回頭了。'], ['mohui', '這一碗，給你。你吃完，就往前走吧。'],
    ['narr', '你把麵吃完，連湯也喝了。莫回收碗的時候，嘴角動了一下。']], reward: { recipe: 'mirrornoodle', attr: ['cook', 3] } },
    { lines: [['mohui', '少掌櫃，如果哪天我把這座更漏和那面古鏡全都藏起來，不讓你再重來，你會生氣嗎？'], ['player', '……會有一點。'], ['mohui', '哈哈，我不會藏的。'], ['mohui', '我只是覺得，能回頭當然很難得，不過你已經很久沒有回頭張望了。'], ['mohui', '這陣子你照鏡子，照一下就走了。鏡子有點寂寞，我倒是鬆了一口氣。'], ['narr', '那天，櫃檯後的鏡子裡有一道很淡的影子晃了一下，馬上就不見了。莫回盯著鏡面看了很久。']], reward: { rep: 150 } },
  ],
});
Object.assign(ROMANCE, {
  haire: {
    ask: [['narr', '起霧的夜裡，海若在客棧門口點起那盞燈，回頭看著你。'], ['haire', '昨天我去碼頭送人，回來晚了。'], ['haire', '走到街口，看見門口那盞燈還亮著，你坐在底下打瞌睡。'], ['haire', '三百年來，都是我等船。……{P}，以後也等等我，好不好？']],
    yes: [['haire', '……嗯。那我以後出門，都會記得要回來。'], ['narr', '那天晚上，門口那盞燈旁邊，多掛了一盞。']],
    no: [['haire', '……沒關係。我很會等人。'], ['haire', '那我就繼續替這間客棧點燈，讓你和大家晚上回來都看得到路。']],
  },
  mohui: {
    ask: [['narr', '打烊後，莫回站在櫃檯後的鏡子前，鏡子裡映著你們兩個人。'], ['mohui', '你每天早上照鏡子，先壓一下翹起來的頭髮，再嘆一口氣，然後就去開門了。'], ['mohui', '我照過很多人。照完還站在那裡不走的，才是大多數。'], ['mohui', '明天早上，我還想看你壓頭髮。……後天也想。可以嗎？']],
    yes: [['mohui', '……那說好了。翹起來的那一撮，明天我幫你壓。'], ['narr', '鏡子裡的兩個人，一起笑了。']],
    no: [['mohui', '我懂。鏡子只要能照著你，就夠了。'], ['mohui', '那我就一直站在櫃檯後面，當你最可靠的那面鏡子。']],
  },
});
Object.assign(EPILOGUES, {
  haire: '雲來客棧門口那盞燈，海若說她會一直點下去。往後夜歸的旅人遠遠看見那盞燈，應該就知道快到家了。',
  mohui: '櫃檯後那面鏡子，說不定會變成雲來客棧最出名的擺設。客人照一照，也許就會覺得今天是個好日子。',
});
Object.assign(EPI_TIERS, {
  haire: { low: '也許在某個起霧的早上，海若會留下一盞燈，回到歸墟去。燈塔的燈應該會再亮起來，只是塔上恐怕沒有人再揮手了。', mid: '海若往後大概還是每天傍晚在客棧門口點燈。她說，岸上的燈比海上的好點，因為點燈的時候，背後有人在吵吵鬧鬧。',
    love: '海若說她不回燈塔了，歸墟的燈想交給後來的守燈人，她自己的燈就掛在雲來客棧門口。往後每天晚上，她應該都會等你打烊，兩個人一起點燈。' },
  mohui: { low: '說不定哪天早上，櫃檯後的鏡子就空了，鏡面上只留著一行字：「麵在鍋裡，趁熱。」', mid: '莫回應該還是會站在櫃檯後面，替每一位客人照出最好的樣子。他說，鏡子本來就該做這個。',
    love: '莫回早就不只是一面鏡子了。他會做麵、會算帳，還會在你嘆氣的時候把算盤搶走。往後的日子鏡子照不出來，不過他說，兩個人一起走過去看就知道了。' },
});

// 投宿：打倒頭目的隔天早上，有空房才住進來；晚上去找他們交談
Object.assign(LEGENDS, {
  haire: { arrive: 1, need: () => G.innLevel >= 4, needText: '客棧升到第四級「大客棧」',
    intro: [['narr', '一個起霧的早上，客棧門口站著一位穿著海青色長衣的女子，手裡提著一盞還亮著的燈。'], ['haire', '……你好。又見面了，{P}。'], ['player', '又？我們……見過？'], ['haire', '我一直在歸墟的燈塔上看著你，已經看了很久很久了。'], ['haire', '現在巨鰲睡著了，燈不用我守了。所以我想到岸上住幾天。'], ['narr', '提燈的女子住了下來。等她住上一兩天，晚上再去和她談談。']],
    yes: [['haire', '這幾天，我看著客棧的燈一盞一盞亮起來，又一盞一盞熄掉。'], ['haire', '燈底下總是吵吵鬧鬧的。我喜歡。'], ['haire', '我想留下來。打烊後最後一盞燈，換我來點。'],
    ['player', '好。那以後打烊，最後一盞燈我就留給妳。'], ['narr', '歸墟守燈人海若加入了！']],
    no: [['haire', '這間店的燈……還太少了。'], ['haire', '海上的船，要從很遠的地方就看得見燈才行。等這裡成了「大客棧」，再讓我留下來吧。']] },
  mohui: { arrive: 1, need: () => G.innLevel >= 5, needText: '客棧升到第五級「天下名樓」',
    intro: [['narr', '一大早，櫃檯後面的鏡面起了一陣漣漪。你一回頭，就看到他坐在角落，跟那天一樣，面前擺著一杯涼掉的茶。'], ['wanderer', '鏡子的另一半，找回來了。謝謝你。'], ['wanderer', '那位掌櫃的悔恨也散了。我……不知道接下來要做什麼。'], ['wanderer', '我可以在這裡住幾天嗎？我想看看，一間不必回頭的客棧，是什麼樣子。'],
    ['player', '住多久都行。不過你每次茶都放到涼，這回我先替你換一杯滾燙的。'], ['narr', '白衣客住了下來。等他住上一兩天，晚上再去和他談談。']],
    yes: [['mohui', '這幾天我站在櫃檯後面，看著客人一個一個進來、一個一個離開。'], ['mohui', '他們沒有一個人想回到昨天。我看著看著，覺得很安心。'], ['mohui', '我叫「莫回」，這是那位掌櫃替我取的名字。他自己做不到不回頭，所以把這兩個字給了我。'], ['mohui', '讓我留下來吧。我想替他，好好地往前走一次。'], ['narr', '鏡中客莫回加入了！']],
    no: [['wanderer', '這裡很好。可是……還不夠「不必回頭」。'], ['wanderer', '那位掌櫃的客棧，曾經是天下第一的名樓。等這裡也成了「天下名樓」，我就留下來。']] },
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
    ['narr', '一早，灶房裡傳來兩個非常認真、卻完全不像在做菜的爭論聲。'],
    ['haire', '歸墟的玄貝要配仙島的蟠桃。一個來自海的盡頭，一個來自天的盡頭。'],
    ['mohui', '那鏡花就該配雲頂仙茶。一個是過去的味道，一個是現在的味道。'],
    ['player', '……一個放海的盡頭，一個放過去的味道，你們倆到底有沒有放鹽啊？'],
    ['haire', '……啊，鹽忘了放。我和莫回只是想做一道菜，把以前和現在的味道都放在一起。'],
    ['mohui', '鹽我剛才補上了。菜名我也想好了，就叫「輪迴宴」。吃過的人，明年也要記得再來。'],
    ['narr', `學會了「輪迴宴」！（${RECIPE.samsarafeast.cuisine}・${RECIPE.samsarafeast.cat}・${'★'.repeat(RECIPE.samsarafeast.tier)}）`],
  ],
  // 2026-12-18：跟節慶菜一樣，對話演完才學會，「學會新菜」的通知才不會比對話先跳
  after: () => { State.learn('samsarafeast'); } });

// 第一次帶新夥伴（或帶大家去新祕境）時的對話
TALE_AREAS.push('guixu', 'jing');
Object.assign(FIRST_TALK, {
  haire: { market: '岸上的夜市，比海上的漁火熱鬧好多。這些燈，都是為誰點的？', river: '河水是往海裡流的。最後，都會流到我的燈塔那裡。', quarry: '地底下也有海的味道……很久很久以前，這裡也是海。', tomb: '這些人都沒能回家。我替他們點一盞燈吧。', fox: '狐狸的眼睛，在黑暗裡跟燈一樣亮。', mech: '這些機關人跟我一樣，守著一個地方很久很久。', sword: '劍插在山上，跟桅杆插在沙裡，是一樣的。', star: '在燈塔上，我每天晚上都跟星星說話。', hulao: '這裡打過很大的仗。海上也是，只是沒有人記得。', xia: '仙島的霞光……從燈塔上看，只是天邊的一點紅。', guixu: '……我回來了。燈還亮著呢。', jing: '這裡的鏡子，跟海眼一樣，會把東西吞進去。' },
  mohui: { market: '去年這個時候，那個攤子賣的是糖人。今年換成了糖葫蘆。', river: '水面也是一面鏡子。只是它從來不肯停下來照人。', quarry: '這裡的水晶……有一點像我的碎片。', tomb: '他們都有後悔的事吧。會後悔，就表示他們一直沒有忘記。', fox: '狐仙最會變幻。可是她們變不出「明天」。', mech: '偃師造人，是因為不想一個人。我猜那位掌櫃造我的時候，心裡想的是同一件事。', sword: '每一柄劍，都是某個人「如果那時候……」。', star: '星星的光，是很久以前出發的。我們看到的，都是過去。', hulao: '一千年前的人，也在這裡後悔過吧。', xia: '這座島的晚霞不會散。那它一定很想念白天吧。', guixu: '歸墟會吞掉時光，跟我做過的事很像。', jing: '……這裡，是我的另一半。不用擔心，我不會留下來的。' },
});
const NEW_AREA_TALK = {
  lian: { guixu: '這些海產……阿蓮連御膳房的菜譜裡都沒看過！', jing: '鏡子裡的阿蓮，好像在哭……少掌櫃，阿蓮現在很好喔。' },
  qing: { guixu: '腳底下的水在往下流！……我才沒有腿軟！', jing: '影子在學我的劍法！……學得還挺像的，可惡。' },
  jiu: { guixu: '連狐仙都沒來過這麼遠的地方呢。', jing: '這裡的幻術，比青丘還厲害……有意思。' },
  xuan: { guixu: '天下之水，皆歸於此。師父講了十年，貧道今天才算見到。', jing: '鏡花水月，皆是虛妄。……可是鏡子裡那個{小道姑|小道士}，是貧道小時候。' },
  yan: { guixu: '三百年前，有人說要帶我來看海。原來海的盡頭，長這個樣子。', jing: '鏡子裡有一個沒封劍的我。……他看起來，比較寂寞。' },
  yaoguang: { guixu: '從天上看，這裡是一個黑黑的洞，所有星光都掉進去了。', jing: '這裡的每一面鏡子，都有人在說「如果」。天上沒有這個詞。' },
  xiefu: { guixu: '水勢太沉，謝夫的銅殼快滲水了。……少掌櫃，咱們走快些。', jing: '鏡裡照出無數個謝夫。……謝夫，有這一個就夠了。' },
  lubu: { guixu: '哈哈哈！吾連海眼都不怕！……赤兔怕水，留在岸上了。', jing: '鏡中的吾也是天下無雙！……那到底誰比較無雙？' },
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
    { text: '打倒「海眼燈塔」的玄溟巨鰲', done: () => Story.boss('guiao') || !!G.companions.haire, hint: '夜間祕境「歸墟海眼」第 3 層（名聲 2600 才進得去）；巨鰲越拖越猛' },
    { text: '等待燈塔的主人上門', done: () => Legends.visiting('haire') || !!G.companions.haire, hint: '打倒頭目的隔天早上；客棧要有空房' },
    { text: '邀請海若加入', done: () => !!G.companions.haire, hint: '晚上找她交談；客棧要升到第四級「大客棧」' },
  ],
});
QUEST.s18 = QUESTS[QUESTS.length - 1];
Object.assign(SIDE_VEIL, {
  s18: ['住客和夜市裡，有人說起海的盡頭。', '指著海眼的東西，在東海外的小島上。', '燈塔底下有個大傢伙在翻身，海眼的漩渦跟著它轉。', '燈塔的主人，會在某個起霧的早上出現。', '她想要一間燈夠多、夠亮的客棧。'],
});
if (typeof GenderText !== 'undefined' && GenderText.add) GenderText.add(LEGENDS, ROMANCE, BOND_EVENTS);
Cookbook.build();
