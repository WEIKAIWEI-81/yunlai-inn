// 用途：流霞仙島的採集地、仙材與夜探地圖
// ============================================================
//  v9：流霞仙島 — 瑤光或劍無歸加入後開放的白天採集地與夜間探索地圖
//  島上的六種仙材人間買不到（行商也不賣），只能在島上找。
//  （載入順序：… → legends → … → flip → isle → …）
// ============================================================

// ---------------- 極珍奇的仙材 ----------------
Object.assign(INGREDIENTS, {
  xiapeach:     { name: '流霞蟠桃', price: 180, rare: true, xian: true },
  cloudtea:     { name: '雲頂仙茶', price: 150, rare: true, xian: true },
  dragonshrimp: { name: '龍鬚仙蝦', price: 160, rare: true, xian: true },
  moondew:      { name: '瑤池月露', price: 140, rare: true, xian: true },
  xiaegg:       { name: '霞鳥金蛋', price: 130, rare: true, xian: true },
  jadeshroom:   { name: '玉髓仙芝', price: 200, rare: true, xian: true },
});
Object.assign(ICON_DEFS, {
  xiapeach:     { rows: ICON_DEFS.peach.rows, pal: { g: '#5ab04a', p: '#ffd0e0', P: '#ff6a9a' } },
  cloudtea:     { rows: ICON_DEFS.tea.rows, pal: { g: '#a8e0a0', G: '#4aa070' } },
  dragonshrimp: { rows: ICON_DEFS.shrimp.rows, pal: { o: '#8a5a10', r: '#ffd060' } },
  moondew:      { rows: ICON_DEFS.spring.rows, pal: { o: '#5a4a9a', b: '#c8c0ff', w: '#ffffff' } },
  xiaegg:       { rows: ICON_DEFS.egg.rows, pal: { o: '#a06a20', w: '#ffe890', l: '#f0b040' } },
  jadeshroom:   { rows: ICON_DEFS.lingzhi.rows, pal: { o: '#1a4a3a', r: '#5ac8a0', R: '#a0f0d0', y: '#f8ffe0' } },
});

// ---------------- 仙材做的菜（也能在「研發」用食材組合試出來） ----------------
[
  R('cloudmingtea',  '雲頂仙茗',   '仙膳', '茶酒', { cloudtea: 1, spring: 1 }, 260, 10, ['清', '補'], 5, '#c8e8b0'),
  R('xiapeachjelly', '流霞蟠桃凍', '仙膳', '甜品', { xiapeach: 1, sugar: 1 }, 280, 20, ['甜', '補'], 5, '#ffb0c8'),
  R('dragondumpling','龍鬚仙蝦餃', '仙膳', '點心', { dragonshrimp: 1, flour: 1 }, 300, 25, ['鮮', '香'], 5, '#f8d8b0'),
  R('moondewsoup',   '瑤池月露羹', '仙膳', '湯羹', { moondew: 1, lotus: 1 }, 330, 30, ['清', '甜', '補'], 5, '#e8eeff'),
  R('goldeggrice',   '霞光金蛋飯', '仙膳', '飯麵', { xiaegg: 1, rice: 1 }, 240, 15, ['香', '鮮'], 5, '#ffd040'),
  R('jadeshroomstew','玉髓仙芝燉', '仙膳', '蒸燉', { jadeshroom: 1, chicken: 1, ginseng: 1 }, 420, 60, ['補', '鮮', '醇'], 5, '#e8f0d8'),
  R('xiafeast',      '流霞仙宴',   '仙膳', '湯羹', { xiapeach: 1, cloudtea: 1, dragonshrimp: 1, jadeshroom: 1 }, 680, 70, ['甜', '鮮', '補', '清'], 5, '#ffc8a8'),
].forEach(r => { RECIPES.push(r); RECIPE[r.id] = r; });

// ---------------- 解鎖：瑤光或劍無歸加入時說起仙島 ----------------
// v184（作者 2026-12-22）：劍無歸和瑤光同一輪只能留一位，先加入的那一位都會說出仙島在哪裡
const xiaRoute = () => !!(G.companions.yaoguang || G.companions.yan);
MAP_RUMORS.r_xia = { month: 1, src: ['story'], text: '東海外面有一座「流霞仙島」，晚霞四季不散，島上長著人間沒有的蟠桃、仙茶與仙蝦。瑤光在天上看過它，劍無歸看過別人畫的航路，有他們指路就找得到。' };
SECRETS.area.xia = { rumor: 'r_xia', conds: [{ text: '有人說出航路', ok: xiaRoute }] };
SECRETS.loc.xia = { rumor: 'r_xia', conds: [{ text: '有人說出航路', ok: xiaRoute }] };
LOCATIONS.push({ id: 'xia', name: '流霞仙島', days: 4, req: 70, month: 1, secret: true,
  desc: '東海外面的一座仙島，晚霞四季不散。島上的蟠桃、仙茶、仙蝦，人間一樣也買不到。',
  loot: [['xiapeach', 1, 2, 0.45], ['cloudtea', 1, 2, 0.45], ['dragonshrimp', 1, 2, 0.4], ['xiaegg', 1, 2, 0.35], ['moondew', 1, 1, 0.3], ['jadeshroom', 1, 1, 0.15]],
  tools: ['jadesteamer', 'dustpearl', 'spiritsoil', 'jadefan', 'cloudboots'], toolChance: 0.15 });
const XIA_JOIN_LINES = [
  ['yaoguang', '對了，{P}。我在天上的時候，最喜歡看東海外面的一座小島。'],
  ['yaoguang', '那裡的晚霞，到了半夜也不會散。島上的桃子會發光，茶葉長在雲裡，連蝦子都長著金色的鬍鬚。'],
  ['yaoguang', '我記得航路。下次……我們一起去好不好？'],
  ['narr', '（新的採集地與探索地圖「流霞仙島」開放了）'],
];
// 劍無歸說的：航路是三百年前那位故人畫給他看的，茶約（hearts.js）之前不說是誰
const XIA_YAN_LINES = [
  ['yan', '你們店裡的茶不差，可是還不是最好的。'],
  ['yan', '東海外面有一座流霞仙島，山頂上長著雲頂茶。以前有人把航路畫給我看過，我一直沒有去。'],
  ['player', '那麼久以前的事，你還記得怎麼走？'],
  ['yan', '記得。拿紙筆來。'],
  ['narr', '（新的採集地與探索地圖「流霞仙島」開放了）'],
];
(function () {
  const base = Layers.below('Legends.talk', 'isle', Legends);
  Layers.add('Legends.talk', 'isle', function (id) {
    const had = !!G.companions[id];
    const L = base.call(Legends, id);
    if (!had && G.companions[id] && (id === 'yaoguang' || (id === 'yan' && !Secrets.heard('r_xia')))) { Secrets.hear('r_xia'); L.push(...(id === 'yan' ? XIA_YAN_LINES : XIA_JOIN_LINES).map(l => [...l])); }
    return L;
  }, Legends);
})();
// 行商不賣仙材、寶箱也開不出仙材
(function () {
  const base = Layers.below('State.rareIds', 'isle', State);
  Layers.add('State.rareIds', 'isle', function () { return base.call(State).filter(k => !INGREDIENTS[k].xian); }, State);
})();

// ---------------- 島上的妖物 ----------------
Object.assign(ENEMIES, {
  xiacrab:    { name: '霞殼蟹',   spr: 'bug',    L: 94,  tags: ['beast', 'stone'], def: 1.4, drop: ['dragonshrimp', 0.12], pal: { o: '#3a1020', a: '#f08aa0', b: '#b84a6a', c: '#ffd0d8', e: '#ffe060' } },
  xiacrane:   { name: '流霞仙鶴', spr: 'bird',   L: 94,  tags: ['beast', 'spirit'], drop: ['xiaegg', 0.12], pal: { o: '#2a1a24', a: '#f8f4f0', b: '#d8c8d0', c: '#ff6a6a', e: '#1a1010', w: '#ffffff', y: '#f0a030' } },
  peachspirit:{ name: '蟠桃樹精', spr: 'plant',  L: 99,  tags: ['plant', 'spirit'], drop: ['xiapeach', 0.15], pal: { o: '#2a0a14', a: '#ff9ac0', b: '#7a4a30', e: '#60ff80', w: '#fff0f4' } },
  xiafox:     { name: '霞尾靈狐', spr: 'fox',    L: 99,  tags: ['spirit', 'beast'], atk: 1.1, pal: { o: '#2a0a18', a: '#ffb070', e: '#a040ff', w: '#fff0e0' } },
  xiawisp:    { name: '霞光精魄', spr: 'wisp',   L: 104, tags: ['spirit'], drop: ['moondew', 0.12], pal: { o: '#3a1030', a: '#ff9ad0', c: '#fff0c0', e: '#3a1030', w: '#ffffff' } },
  jadegolem:  { name: '玉髓靈像', spr: 'golem',  L: 104, tags: ['stone'], def: 1.4, drop: ['jadeshroom', 0.08], pal: { o: '#0a2a20', a: '#9ae0c0', b: '#5aa088', c: '#f0fff8', e: '#ffe080' } },
  xiadragon:  { name: '流霞蛟王', spr: 'lizard', L: 109, tags: ['beast', 'spirit'], boss: true, mech: 'tide', hp: 1.1, pal: { o: '#1a0818', a: '#f07aa0', b: '#8a3a7a', e: '#fff080', w: '#ffe0f0' },
    reward: (x) => { x.flag('xiaBoss', true); x.rep(120); x.item('xiapeach', 2); x.item('cloudtea', 2); x.item('dragonshrimp', 2); x.item('jadeshroom', 1); x.potion('elixir', 1);
      const learned = State.learn('xiafeast');
      return ['流霞蛟王長嘯一聲，化成一道粉色的霞光沉進海裡。潮水退去，雲頂瑤池又安靜了下來。', '池底浮上來一個古老的玉匣，裡面是一張寫滿仙家菜式的玉簡，還有幾樣島上的仙材。',
        `（獲得流霞蟠桃 ×2、雲頂仙茶 ×2、龍鬚仙蝦 ×2、玉髓仙芝 ×1、九轉還魂丹 ×1、名聲 +120${learned ? '，學會「流霞仙宴」' : ''}）`]; } },
});
BOSS_MECH.tide = { name: '潮汐靈脈', tip: '流霞蛟王會跟著潮水漲退改變護身的方式，兩種狀態要用不同方式克制。' };
Object.assign(BESTIARY_INFO, {
  xiacrab: '流霞仙島沙灘上的螃蟹，殼被晚霞染成桃紅色。夾子一合，連鐵鍋都能夾出洞。',
  xiacrane: '守島的仙鶴，一身白羽在霞光裡會變成粉色。窩裡偶爾會留下金色的蛋。',
  peachspirit: '蟠桃仙林裡的老桃樹化成的精怪，最討厭有人偷桃。',
  xiafox: '尾巴像晚霞一樣漸層的靈狐，喜歡跟著旅人，再偷走他們的乾糧。',
  xiawisp: '晚霞凝成的精魄，飄在瑤池邊上。抓到時，手心會留下一滴月露。',
  jadegolem: '雲頂瑤池旁的玉石像，守著池邊的仙芝。據說是天上掉下來的。',
  xiadragon: '盤踞在雲頂瑤池的蛟龍，能呼風喚潮。',
});
BOSS_LOOT.xiadragon = () => ['流霞蟠桃、雲頂仙茶、龍鬚仙蝦 ×2', '玉髓仙芝 ×1', '仙膳菜譜「流霞仙宴」', '九轉還魂丹 ×1', '名聲 +120'];
Object.assign(MONSTER_TALK, {
  xiacrane: { enc: ['凡人？……多少年沒見過了。', '此島不留俗客。'], hurt: ['好大的膽子！'], die: ['去吧……島上的霞光，替我看好。'] },
  peachspirit: { enc: ['又是來偷桃的？', '三千年才結一次果，不准摘！'], hurt: ['我的花……我的花！'], low: ['好、好，給你們一顆就是了……'], die: ['（花瓣落了一地）'] },
  xiafox: { enc: ['嘻嘻，有乾糧的味道～', '人類？好稀奇！'], hurt: ['嗚，好痛！'], die: ['下次再偷你們的乾糧……'], flee: ['欸？別走嘛～'] },
  xiadragon: { enc: ['……何人擾我瑤池清夢？'], start: ['潮起——', '這座島，是我的。'], hurt: ['有點本事。'], low: ['潮……退了。'], charge: ['海嘯！'], die: ['好久沒輸過了……'] },
});

// ---------------- 地圖 ----------------
DUNGEONS.xia = { name: '流霞仙島', icon: 'peach', secret: true, gain: '六種仙材、仙膳菜譜', desc: '東海外的仙島，晚霞徹夜不散。知道航路的人不多。', floors: [
  { id: 'w1', name: '霞光沙洲', lv: 94, cost: 26, nodes: 3, ambush: 0.2, desc: '粉金色的沙灘一路延伸進海裡。天邊的晚霞到了半夜也不散，把浪花染成了桃紅色。',
    loot: [{ k: 'item', id: 'dragonshrimp', p: 0.3, n: [1, 1] }, { k: 'item', id: 'xiaegg', p: 0.18, n: [1, 1] }, { k: 'item', id: 'crab', p: 0.5, n: [1, 3] }, { k: 'item', id: 'goldcarp', p: 0.15, n: [1, 1] }, { k: 'money', p: 0.3, n: [60, 150] }],
    enemies: ['xiacrab', 'xiacrane'], special: { 2: 'w_shell' } },
  { id: 'w2', name: '蟠桃仙林', lv: 99, cost: 30, nodes: 3, desc: '長在雲上的桃林，花四季不謝，枝頭掛著拳頭大的蟠桃。風一吹，花瓣像雪一樣落下。',
    loot: [{ k: 'item', id: 'xiapeach', p: 0.35, n: [1, 1] }, { k: 'item', id: 'cloudtea', p: 0.25, n: [1, 1] }, { k: 'item', id: 'peach', p: 0.6, n: [2, 3] }, { k: 'item', id: 'honey', p: 0.3, n: [1, 2] }, { k: 'tool', p: 0.08 }],
    enemies: ['peachspirit', 'xiafox'], special: { 3: 'w_peachtree' } },
  { id: 'w3', name: '雲頂瑤池', lv: 104, cost: 34, nodes: 3, desc: '島的最高處，一座白玉亭立在雲海上。亭前的池水映著月亮，池邊長著會發光的仙芝。',
    loot: [{ k: 'item', id: 'moondew', p: 0.3, n: [1, 1] }, { k: 'item', id: 'jadeshroom', p: 0.18, n: [1, 1] }, { k: 'item', id: 'lingzhi', p: 0.25, n: [1, 1] }, { k: 'curio', id: 'pearl', rare: true, p: 0.06 }, { k: 'tool', p: 0.12 }],
    enemies: [['xiawisp', 104], ['jadegolem', 104]], special: { 3: 'boss_w3' } },
] };
EX_AREA_ORDER.push('xia');

// ---------------- 背景 ----------------
const XGX = {
  clouds(g, R, y, n, c, a = 0.85) { g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { const x = R() * 340 - 10; for (let k = 0; k < 4; k++) BGX.disc(g, x + k * 9, y + (R() - 0.5) * 6, 6 + Math.round(R() * 8), c); } g.restore(); },
  shell(g, x, y, w, c) { for (let dy = 0; dy < w / 2; dy++) { const ww = Math.round(w * Math.sqrt(1 - (dy / (w / 2)) ** 2)); BGX.r(g, x - ww / 2, y - dy, ww, 1, dy % 3 ? c : BGX.dark(c, 0.15)); } },
  peachTree(g, R, x, y, h) {
    BGX.r(g, x - 2, y - h, 4, h, '#5a3424'); BGX.line(g, x, y - h * 0.6, x - h * 0.3, y - h * 0.85, '#5a3424', 2); BGX.line(g, x, y - h * 0.5, x + h * 0.32, y - h * 0.8, '#5a3424', 2);
    for (let i = 0; i < 9; i++) BGX.disc(g, x + (R() - 0.5) * h * 0.9, y - h + (R() - 0.6) * h * 0.45, Math.round(h * (0.14 + R() * 0.12)), i % 3 ? '#f8a8c8' : '#ffd0e0');
    for (let i = 0; i < 4; i++) { const px = x + (R() - 0.5) * h * 0.7, py = y - h * 0.9 + R() * h * 0.3; BGX.disc(g, px, py, 2, '#ff8a9a'); BGX.r(g, px, py - 3, 1, 1, '#5ab04a'); }
  },
  pavilion(g, x, y, c) {
    BGX.r(g, x - 30, y - 4, 60, 4, BGX.dark(c, 0.2));
    for (const dx of [-24, -8, 8, 24]) BGX.r(g, x + dx - 1, y - 30, 3, 26, c);
    for (let i = 0; i < 8; i++) BGX.r(g, x - 36 + i, y - 34 - i, 72 - i * 2, 1, i < 2 ? '#c8a050' : BGX.light(c, 0.1));
    BGX.r(g, x - 1, y - 46, 2, 5, '#c8a050'); BGX.disc(g, x, y - 47, 2, '#f0d070');
  },
};
Object.assign(FLOOR_ART, {
  w1(g, R) {
    BGX.vgrad(g, 0, 100, '#2a1840', '#e07a98'); BGX.stars(g, R, 40, 60, '#ffe0f0');
    XGX.clouds(g, R, 40, 6, '#ffb0c0', 0.5); XGX.clouds(g, R, 70, 7, '#ffd0a0', 0.45);
    BGX.moon(g, 70, 30, 10, '#fff4e8', '#ffd8e8');
    BGX.water(g, R, 100, 128, '#b85a8a');
    for (let i = 0; i < 30; i++) BGX.r(g, R() * 320, 124 + R() * 4, 6 + R() * 12, 1, '#ffe0f0');
    BGX.ground(g, 128, '#f0c8a8', '#e0a888', R, 140);
    for (let i = 0; i < 7; i++) XGX.shell(g, 20 + R() * 280, 150 + R() * 26, 8 + R() * 6, R() < 0.5 ? '#ffd8e0' : '#f8e8c8');
    BGX.rock(g, 40, 140, 30, 18, '#a8788a'); BGX.rock(g, 282, 146, 38, 22, '#9a6a80');
    XGX.shell(g, 160, 150, 26, '#ffc0d0');
    return { L: [{ x: 160, y: 140, c: '#ffb0d0', r: 18 }, { x: 70, y: 30, c: '#ffe8f0', r: 22 }], fx: ['sparkles', 'petals'] };
  },
  w2(g, R) {
    BGX.vgrad(g, 0, 110, '#2a1830', '#a85a7a'); BGX.stars(g, R, 50, 80, '#ffe8f4');
    XGX.clouds(g, R, 96, 10, '#f8d0dc', 0.6);
    BGX.ground(g, 124, '#5a8a4a', '#7aa860', R, 120); BGX.grass(g, R, 124, 180, '#8ab868', 80);
    BGX.flowers(g, R, 0, 320, 132, 178, '#ffb0c8', 40);
    for (const [x, h] of [[20, 70], [80, 54], [250, 60], [305, 74]]) XGX.peachTree(g, R, x, 132 + (h % 9), h);
    XGX.peachTree(g, R, 160, 124, 88);
    BGX.stoneLantern(g, 118, 160, '#d8d0c8'); BGX.stoneLantern(g, 204, 160, '#d8d0c8');
    return { L: [{ x: 118, y: 146, c: '#ffd080', r: 10 }, { x: 204, y: 146, c: '#ffd080', r: 10 }], fx: ['petals', 'fireflies'] };
  },
  w3(g, R) {
    BGX.vgrad(g, 0, 130, '#140c2a', '#5a3a7a'); BGX.stars(g, R, 120, 110, '#f0e8ff');
    BGX.moon(g, 250, 34, 14, '#fffaf0', '#ffe8f8');
    XGX.clouds(g, R, 124, 14, '#e8d8f0', 0.9);
    BGX.r(g, 0, 132, 320, 48, '#d8d0e0');
    for (let y = 140; y < 172; y++) { const w = 220 - Math.abs(y - 156) * 5; BGX.r(g, 160 - w / 2, y, w, 1, y % 4 ? '#7aa8d8' : '#a0c8f0'); }
    for (let i = 0; i < 10; i++) BGX.r(g, 110 + R() * 100, 148 + R() * 18, 4 + R() * 8, 1, '#fffaf0');
    XGX.pavilion(g, 160, 132, '#e8e4f0');
    for (const x of [40, 74, 250, 284]) { BGX.r(g, x, 164, 1, 6, '#3a6a5a'); BGX.disc(g, x, 162, 4, '#7ae0c0'); BGX.disc(g, x, 161, 2, '#f0fff8'); }
    return { L: [{ x: 160, y: 156, c: '#a0d0ff', r: 28 }, { x: 40, y: 162, c: '#80ffd0', r: 8 }, { x: 284, y: 162, c: '#80ffd0', r: 8 }], fx: ['sparkles'] };
  },
});

// ---------------- 島上的事件 ----------------
Object.assign(EX_EVENTS, {
  w_shell: { once: true, make: (x) => ({
    title: '霞光巨貝', text: '沙灘上躺著一隻比水缸還大的貝殼。殼縫裡透出粉色的光，還有細細的歌聲飄出來。',
    choices: [
      { text: '讓瑤光唱歌回應', req: () => x.with('yaoguang'), reqText: '需要瑤光同行',
        fn: () => { x.item('moondew', 2); x.affTo('yaoguang', 3); return '瑤光輕輕哼起天上的歌。巨貝慢慢張開，裡面盛著一汪像月光一樣的露水，是「瑤池月露」！（瑤池月露 ×2、瑤光好感 +3）'; } },
      { text: '用力撬開', req: () => x.attr('str') >= 55, reqText: '需要隊伍裡有人體魄 ≥ 550',
        fn: () => { x.stamina(-15); x.item('dragonshrimp', 2); const c = Math.random() < 0.3 ? x.curio('pearl', true) : null; return `你們撬了半天，貝殼才「啪」地一聲彈開，裡面躲著兩隻龍鬚仙蝦${c ? `，還有一顆「${c}」` : ''}！（龍鬚仙蝦 ×2${c ? `、古玩「${c}」` : ''}、全隊體力 -15）`; } },
      { text: '不打擾它，靜靜聽完歌', fn: () => { x.exp(80); x.stamina(10); return '歌聲停了，貝殼輕輕開合了一下。大家聽完，精神都好了不少。（經驗 +80、全隊體力 +10）'; } },
    ] }) },
  w_peachtree: { once: true, make: (x) => ({
    title: '蟠桃老樹', text: '林子正中有一棵比客棧還高的老桃樹，樹皮上浮出一張皺巴巴的臉：「我三千年才開一次花，再三千年才結一次果……人類，你們又是來偷桃子的嗎？」',
    choices: [
      { text: '讓青苗跟老樹說話', req: () => x.with('miao'), reqText: '需要青苗同行',
        fn: () => { x.item('xiapeach', 3); x.affTo('miao', 5); return '「老爺爺！」青苗撲上去抱住樹幹。老樹沉默了好久，然後笑得滿樹的花都在抖：「三百歲的小苗苗……好，好啊。」（流霞蟠桃 ×3、青苗好感 +5）'; } },
      { text: '請它嚐嚐人間的點心', req: () => x.pattr('cook') >= 50, reqText: '需要少掌櫃廚藝 ≥ 500',
        fn: () => { x.item('xiapeach', 2); x.item('cloudtea', 1); return '你掏出隨身帶的桃花酥。老樹嚐了一口，枝葉沙沙作響：「人間的桃花……也能做成這麼好吃的東西？」它抖下幾顆蟠桃，還送了一把樹下的仙茶。（流霞蟠桃 ×2、雲頂仙茶 ×1）'; } },
      { text: '老實道歉，不摘桃', fn: () => { x.exp(90); x.rep(20); return '「……難得有懂規矩的人類。」老樹哼了一聲，地上卻多了幾片會發光的花瓣，照亮了下山的路。（經驗 +90、名聲 +20）'; } },
    ] }) },
  boss_w3: { boss: 'xiadragon', cond: (x) => !x.boss('xiadragon'), make: bossEvent('xiadragon', '池水忽然翻騰起來，一條鱗片泛著粉光的巨蛟從瑤池裡抬起頭，四周的雲海跟著它的呼吸一漲一落。是流霞蛟王！') },
  w_fisher: { floors: ['w1'], weight: 3, make: (x) => ({
    title: '仙島漁翁', text: '礁石上坐著一個戴斗笠的老漁翁，釣竿上沒有餌，魚卻一條接一條地跳上來。「年輕人，要不要拿點人間的東西，跟老夫換幾隻仙蝦？」',
    choices: [
      { text: '用一件古玩交換', req: () => x.G.curios.length > 0, reqText: '身上沒有古玩',
        fn: () => { const c = x.payCurio(); x.item('dragonshrimp', 2); x.item('xiaegg', 1); return `老漁翁拿著「${c}」端詳了半天，笑著把魚簍推了過來。（龍鬚仙蝦 ×2、霞鳥金蛋 ×1）`; } },
      { text: '陪他釣一會兒魚', fn: () => { x.exp(60); if (Math.random() < 0.5) { x.item('goldcarp', 1); return '你們坐了半個時辰，只釣到一條金鱗鯉。老漁翁說：「急什麼，仙島的魚是看緣分的。」（金鱗鯉 ×1、經驗 +60）'; } return '一條也沒釣到。老漁翁笑得斗笠都歪了。（經驗 +60）'; } },
    ] }) },
  w_teafairy: { floors: ['w2'], weight: 3, make: (x) => ({
    title: '雲頂茶仙', text: '雲霧裡，一個穿綠衣的小姑娘正踮著腳採茶，看到你們嚇了一跳：「你、你們怎麼上來的？這片茶是要給天上喝的！」',
    choices: [
      { text: '讓劍無歸跟她聊茶', req: () => x.with('yan'), reqText: '需要劍無歸同行',
        fn: () => { x.item('cloudtea', 3); x.affTo('yan', 3); return '劍無歸只看了一眼她手裡的茶芽：「這是頭採的茶，一芽一葉，早上的露水都還沒乾。是好茶。」茶仙高興得臉都紅了，硬是塞了三包給他。（雲頂仙茶 ×3、劍無歸好感 +3）'; } },
      ...(x.with('zhongwan') ? [{ text: '讓鍾晚問她，茶都送去哪裡',
        fn: () => { x.item('cloudtea', 2); x.affTo('zhongwan', 3); return '「放在雲階底下的石頭上呀，隔天就不見了。」鍾晚愣了一下，臉慢慢紅了起來：「……是我收走的。我以為是仙人留給更夫的。」茶仙看看鍾晚，又看看自己的茶簍，噗哧一聲笑了出來：「那妳喝了這麼多年，好不好喝？」鍾晚很認真地點頭：「很好喝。喝了就不會打瞌睡。」（雲頂仙茶 ×2、鍾晚好感 +3）'; } }] : []),
      { text: '付 300 文買一些', req: () => x.G.money >= 300, reqText: '需要 300 文',
        fn: () => { x.money(-300); x.item('cloudtea', 2); return '「人間的錢……好吧，拿去買糖葫蘆也好。」（雲頂仙茶 ×2、-300 文）'; } },
      { text: '說聲打擾了', fn: () => { x.exp(50); return '茶仙鬆了一口氣，偷偷朝你們揮了揮手。（經驗 +50）'; } },
    ] }) },
  w_crane: { floors: ['w1', 'w2'], weight: 2, make: (x) => ({
    title: '仙鶴引路', text: '一隻白鶴落在你們面前，歪著頭看了看，然後往樹叢裡走了幾步，又回頭看你們。',
    choices: [
      { text: '跟上去', fn: () => { const k = U.pick(['xiapeach', 'cloudtea', 'dragonshrimp', 'xiaegg']); x.item(k, 1); x.stamina(-6); return `白鶴帶著你們繞到一個隱密的角落，那裡長著${INGREDIENTS[k].name}！（${INGREDIENTS[k].name} ×1、全隊體力 -6）`; } },
      { text: '不跟了', fn: () => '白鶴失望地拍拍翅膀飛走了。' },
    ] }) },
  w_dew: { floors: ['w3'], weight: 3, make: (x) => ({
    title: '月下仙池', text: '池邊的石頭上凝著一顆顆露珠，月光照下來，每一顆裡面都映著一個小小的月亮。',
    choices: [
      { text: '小心收集露水', fn: () => { x.item('moondew', 1); return '你們用葉子一滴一滴地接，接了好一陣子，終於收滿一小瓶。（瑤池月露 ×1）'; } },
      { text: '在池邊歇一會兒', fn: () => { x.stamina(30); return '池邊的空氣又涼又甜，大家靠著亭柱打了個盹。（全隊體力 +30）'; } },
    ] }) },
});
