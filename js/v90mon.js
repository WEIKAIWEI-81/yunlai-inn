// ============================================================
//  v90：三周目深層一帶的新妖物和異種，等級壓在隱藏王之下（2026-12-13，說明見 docs/祕境食材與深層新樓層-2026-12-13.md）
//  ・十座祕境的新樓層（v89 的深層和頭目地盤中間那一層）各多一種一般妖物（MON90.M），
//    挑那座祕境從來沒有的類型（野獸、岩石・機關、鬼魅、殭屍、草木、火焰），身形也是那座祕境沒有的
//  ・每一種新妖物都有自己的異種（ELITE86.N／ART，畫法照 v86），在新樓層擲中異種時會遇到
//  ・外觀照 v88 的做法：借別種妖物的身形、換一套顏色、再疊上自己的特徵（掛在 DEEP88 的疊圖上）
//  ・掉落：一樣那一帶的食材，再加一點點機會掉那一帶的稀有食材（v89）
//  ・等級：深層、新樓層的妖物（v88 的兩種和這裡的新妖物）都比那座祕境的隱藏王低（MON90.LV）
// ============================================================
const MON90 = {
  // 等級：隱藏王的等級減這個數。deep＝深層那一層的兩種（v88），floor＝新樓層的兩種（v88），neo＝新樓層的新妖物
  LV: { deep: [7, 5], floor: [4, 3], neo: 2 },
  // 每座祕境的新妖物
  AREA: {
    quarry: 'oreghoul', tomb: 'firesteed', fox: 'icegolem', mech: 'gearvine', sword: 'swordbamboo',
    star: 'starbones', hulao: 'beaconfire', xia: 'hazenewt', guixu: 'bloodcoral', jing: 'shadowhound',
  },
  // ref：借誰的身形；el：屬性；sk：招式 [名字, 1＝群體]；art：疊在身上的特徵（24 格的設計座標，妖物面向左邊）
  //   疊圖的顏色用 '5'～'8'，避開身形自己的字母和異種小特徵用的 '1'～'3'
  M: {
    // ---------- 後山礦坑：殭屍（礦坑裡從來沒有殭屍） ----------
    oreghoul: {
      ref: 'zombie', name: '熔骨礦屍', tags: ['undead', 'fire'], hp: 1.25, atk: 1.12, def: 1.15, el: 'tu', sk: ['熔礦重擊', 0],
      drop: ['rice', 0.25], ing: 'yanshier',
      info: '死在礦坑深處的礦工，骨頭被岩漿泡成了礦石。頭上那盞礦燈還亮著，一直往熔爐那邊走。',
      pal: { o: '#140c08', h: '#4a3a26', s: '#8a7a64', t: '#3e3226', e: '#ffb040', r: '#5a4a38', R: '#3e3226', b: '#1e1610', q: '#5a4a38', 5: '#ffe08a', 6: '#ff7a1a', 7: '#ffb040' },
      art(p, f) {
        p.r(7.6, 3.6, 6.4, 0.9, '7');                            // 礦工頭盔的邊
        p.e(7.6, 4.2, 1.1, 1.1, '5'); p.d(6.6, 4.2, '5');          // 礦燈
        if (f) p.d(5.6, 4, '5');
        p.t(14, 9.6, 16.2, 9.6, 15.6, 6.2, '6'); p.t(15.6, 10.2, 17.4, 10.2, 17.4, 7.4, '7');   // 肩上的礦石
        p.l(9, 11, 10.4, 14.2, '6', 0.5, true); p.l(10.4, 14.2, 9.6, 16.4, '6', 0.5, true);     // 身上的岩漿裂縫
        p.l(12.4, 12, 13.2, 15.6, '6', 0.5, true);
      },
    },
    // ---------- 荒山古墓：火焰（古墓一帶從來沒有火屬的妖物） ----------
    firesteed: {
      ref: 'warhorse', name: '引魂火駒', tags: ['fire', 'undead'], hp: 1.2, atk: 1.15, def: 1.05, el: 'mo', sk: ['冥火奔踏', 1],
      drop: ['dates', 0.2], ing: 'wanglian',
      info: '拉著空車在河灘上來回跑的馬，全身燒著藍色的火。牠停在誰面前，誰就會想上車。',
      pal: { o: '#08080e', a: '#2a2438', b: '#16121e', e: '#7ae0ff', w: '#5a5070', m: '#0a0a14', k: '#6a8ab0', j: '#2a2a3a', r: '#40a8ff', q: '#d8f4ff', 5: '#3ab0ff', 6: '#c8f0ff', 7: '#1a5aa0' },
      art(p, f) {
        [[6, 2.6], [8.2, 3.2], [10.4, 2.8], [12.6, 2.2]].forEach(([x, h], i) => {   // 脖子上一排藍火鬃
          const hh = h + ((i + f) % 2) * 0.6;
          p.t(x - 1, 6.2, x + 1, 6.2, x + 0.8, 6.2 - hh, '5'); p.t(x - 0.3, 6.2, x + 0.5, 6.2, x + 0.7, 6.8 - hh, '6', true);
        });
        p.t(20.4, 9, 23, 9, 23.4, 4.2 - f * 0.4, '5'); p.t(21.4, 9, 22.6, 9, 23, 5.6, '6', true);   // 尾巴的火
        for (const x of [4.6, 8.2, 15.6, 19]) p.e(x, 23.2, 1.3, 0.6, '7', true);                    // 蹄下的冷火
      },
    },
    // ---------- 狐仙古林：岩石（狐林從來沒有石像類的妖物） ----------
    icegolem: {
      ref: 'jadegolem', name: '玄冰石像', tags: ['stone'], hp: 1.3, atk: 1.05, def: 1.4, el: 'shui', sk: ['寒冰重拳', 0],
      drop: ['lotus', 0.08], ing: 'shuangli',
      info: '狐仙廟前的石像，被冰封了幾百年。冰裡的石頭不知道什麼時候開始會動，臉上還留著當年刻的笑。',
      pal: { o: '#0a1a2a', a: '#c8e4f4', b: '#7aa8c8', c: '#ffffff', e: '#40d8ff', w: '#ffffff', 5: '#ffffff', 6: '#a8e0ff', 7: '#5a8ab0' },
      art(p, f) {
        p.t(8.6, 6.2, 10.8, 6.2, 9.2, 3, '7'); p.t(13.2, 6.2, 15.4, 6.2, 14.8, 3, '7');         // 石雕的狐耳
        p.t(9.2, 6, 10.2, 6, 9.4, 4.2, '6', true); p.t(13.8, 6, 14.8, 6, 14.6, 4.2, '6', true);
        p.e(12, 5.6, 3.2, 0.9, '5', true);                                                      // 頭頂的雪
        for (const [x, h] of [[3.6, 2.6], [5.4, 1.8], [18.8, 2.2], [20.6, 2.8], [10, 1.6], [14, 1.8]]) p.t(x - 0.6, 15.8, x + 0.6, 15.8, x, 15.8 + h, '6');   // 冰柱
        if (f) p.d(21.6, 9.4, '5');
      },
    },
    // ---------- 偃師地宮：草木（地宮從來只有機關） ----------
    gearvine: {
      ref: 'vine', name: '纏機藤妖', tags: ['plant'], hp: 1.2, atk: 1.12, def: 1.1, el: 'mu', sk: ['齒藤纏絞', 0],
      drop: ['honey', 0.15], ing: 'tiangongmi',
      info: '偃師花園裡的藤，長進了機關的縫隙，把齒輪當成自己的骨頭。轉一圈，就往前爬一步。',
      pal: { o: '#0a140a', a: '#4a7a4a', b: '#8a6a3a', e: '#ffb040', w: '#f0e0c0', r: '#c87a3a', m: '#3a1a0a', y: '#ffd8a0', 5: '#e8c060', 6: '#8a5a20', 7: '#fff0b0' },
      art(p, f) {
        const gear = (x, y, r) => {
          for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + f * 0.25; p.e(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.5, 0.5, '5'); }
          p.e(x, y, r * 0.8, r * 0.8, '5'); p.e(x, y, r * 0.35, r * 0.35, '6', true);
        };
        gear(14, 3.8, 1.6);                // 花心裡的齒輪
        gear(3.4, 10.6, 1.1); gear(20.8, 10, 1.1);   // 藤尖的小齒輪
        p.d(10.4, 14, '7'); p.d(13.8, 17, '7'); p.d(11.6, 20, '7');   // 銅鉚釘
      },
    },
    // ---------- 孤峰劍冢：草木（劍冢從來沒有草木類的妖物） ----------
    swordbamboo: {
      ref: 'bamboospirit', name: '劍竹精', tags: ['plant'], hp: 1.15, atk: 1.18, def: 1.05, el: 'mu', sk: ['竹葉飛刃', 1],
      drop: ['bamboo', 0.25], ing: 'jianshun',
      info: '從斷劍旁邊長出來的竹子成了精，每一片葉子都像劍一樣利。風一吹，整片竹林都在響。',
      pal: { o: '#08140e', a: '#a8d0b8', b: '#5a8a70', e: '#40ffd0', w: '#ffffff', r: '#3a6a5a', m: '#0a2a20', y: '#d8f0e0', 5: '#eef4f8', 6: '#9aa8b8', 7: '#ffffff' },
      art(p, f) {
        // 頭上三片劍葉
        p.t(11, 3.4, 12.2, 3.4, 8.4, -0.2 + f * 0.3, '5'); p.t(12, 3, 13.2, 3, 12.8, -1.4, '5'); p.t(13, 3.4, 14.2, 3.4, 16.8, 0 - f * 0.3, '5');
        p.l(11.4, 3, 9.4, 0.6, '6', 0.3, true); p.l(14, 3, 15.8, 0.8, '6', 0.3, true);
        // 手臂伸出來的劍葉
        p.l(6.4, 11, 2.4, 9, '5', 0.7); p.l(17.8, 11, 21.8, 9.4, '5', 0.7);
        // 竹節
        p.r(10.2, 8.4, 4.8, 0.6, '7', true); p.r(10.2, 15, 4.8, 0.6, '7', true);
      },
    },
    // ---------- 摘星台：殭屍（摘星台從來沒有亡者） ----------
    starbones: {
      ref: 'skeleton', name: '望星枯骨', tags: ['undead'], hp: 1.15, atk: 1.15, def: 1.05, el: 'mo', sk: ['墜星咒', 1],
      drop: ['osmanthus', 0.08], ing: 'yinyu',
      info: '在摘星台上看了一輩子星星的老術士，死了以後骨頭還仰著頭，嘴裡一直念著星星的名字。',
      pal: { o: '#0e0e1a', w: '#d8d4e8', e: '#80c8ff', k: '#4a4a6a', y: '#c8d0f0', r: '#2a2a5a', g: '#d8c060', j: '#5a4a3a', 5: '#22264e', 6: '#ffe680', 7: '#a8c8ff' },
      art(p, f) {
        p.back(() => { p.r(9, 7, 7.4, 12.4, '5'); p.t(9, 19.4, 16.4, 19.4, 17.4, 21.6, '5'); });   // 背後的星袍
        for (const [x, y] of [[15.6, 9.4], [15.2, 13.2], [16.2, 16.6], [9.6, 18.4]]) p.d(x, y, '6');
        p.ring(4.2, 1.8, 1.6, 0.9, '7', 0.4, true, f * 0.3);                                         // 杖頂的星環
        p.d(4.2, 1.8, '6');
      },
    },
    // ---------- 虎牢古關：火焰（古關從來沒有火屬的妖物） ----------
    beaconfire: {
      ref: 'emberling', name: '烽燧火靈', tags: ['fire', 'spirit'], hp: 1.15, atk: 1.18, def: 1, el: 'huo', sk: ['狼煙焚野', 1],
      drop: ['cumin', 0.2], ing: 'kaixuan',
      info: '烽燧台上的火燒了幾百年都沒熄，自己長出了眼睛。有人靠近，牠就燒得更旺，像在報信。',
      pal: { o: '#2a0800', a: '#ff5a1a', c: '#ffd040', e: '#2a0a00', w: '#ffffff', 5: '#8a6a50', 6: '#5a4436', 7: '#b8b0a8', 8: '#ffd060' },
      art(p, f) {
        p.r(6, 20, 12, 2.6, '5'); p.r(6, 22.4, 12, 0.6, '6');                       // 烽燧台的磚
        p.l(9, 20, 9, 22.4, '6', 0.4, true); p.l(13, 20, 13, 22.4, '6', 0.4, true); p.l(16, 20, 16, 22.4, '6', 0.4, true);
        p.c(14, 2, 16 + f, -0.6, 13.4, -2.4, 0.6, '7'); p.c(10, 1.6, 8 - f, -0.8, 10.4, -2.6, 0.5, '7');   // 往上飄的狼煙
        p.d(18.4, 6 + f, '8'); p.d(5.4, 9 - f, '8');
      },
    },
    // ---------- 流霞仙島：火焰（仙島從來沒有火屬的妖物） ----------
    hazenewt: {
      ref: 'lavalizard', name: '赤霞火蠑', tags: ['fire', 'beast'], hp: 1.2, atk: 1.12, def: 1.1, el: 'huo', sk: ['霞火吐息', 1],
      drop: ['xiapeach', 0.08], ing: 'qionghua',
      info: '在霞光裡出生的火蠑螈，背上的花紋像一片一片的晚霞。牠爬過的石頭會燙上好幾天。',
      pal: { o: '#2a0614', a: '#e8506a', b: '#a02a4a', e: '#fff4a0', w: '#ffe0e8', m: '#4a0a1a', r: '#ff9a40', k: '#ffe8d0', q: '#ffd0a0', 5: '#ffb070', 6: '#ffe8a0', 7: '#ff9ab0' },
      art(p, f) {
        // 頭後面的鰓（一邊三根，尖端發亮）
        [[5.4, 12.6, 4.6, 9.8], [6.6, 12.6, 6.8, 9.6], [7.8, 13, 9, 10.4]].forEach(([x0, y0, x1, y1], i) => {
          const w = (i + f) % 2 ? 0.3 : 0; p.l(x0, y0, x1 + w, y1, '5', 0.7); p.d(x1 + w, y1, '6');
        });
        // 背上的雲紋
        p.ring(11.6, 13.4, 1.4, 0.7, '7', 0.4, true); p.ring(15.2, 13.6, 1.2, 0.6, '7', 0.4, true); p.ring(18.4, 13.8, 1, 0.5, '7', 0.4, true);
      },
    },
    // ---------- 歸墟海眼：草木（海眼從來沒有草木類的妖物） ----------
    bloodcoral: {
      ref: 'peachspirit', name: '血珊瑚樹', tags: ['plant'], hp: 1.3, atk: 1.08, def: 1.3, el: 'shui', sk: ['珊瑚棘刺', 0],
      drop: ['dragonkelp', 0.08], ing: 'tieshen',
      info: '海溝底下長了幾百年的紅珊瑚，長得像一棵樹。枝枒會慢慢收攏，把游過去的魚夾住。',
      pal: { o: '#2a0610', a: '#e8405a', b: '#a8304a', e: '#80fff0', w: '#ffd8e0', r: '#ff8090', m: '#2a0a14', y: '#ffc0c8', 5: '#ff6a7a', 6: '#ffd0d8', 7: '#c8f4ff' },
      art(p, f) {
        // 樹冠伸出來的珊瑚枝
        const fork = (x0, y0, x1, y1, s) => { p.l(x0, y0, x1, y1, '5', 0.7); p.l(x1, y1, x1 - s, y1 - 1.2, '5', 0.5); p.l(x1, y1, x1 + s * 0.4, y1 - 1.6, '5', 0.5); p.d(x1 - s, y1 - 1.2, '6'); };
        fork(6.4, 6, 3.8, 3.6, 1); fork(17.4, 5.4, 20.2, 3, -1); fork(11.6, 1.6, 11.2, -0.4, 0.8);
        // 往上冒的泡泡
        p.ring(20.6, 0.6 - f * 0.4, 0.7, 0.7, '7', 0.35, true); p.ring(19.2, 7.6 - f * 0.4, 0.5, 0.5, '7', 0.3, true); p.ring(3.4, 8.4, 0.5, 0.5, '7', 0.3, true);
      },
    },
    // ---------- 鏡淵：野獸（鏡淵從來沒有野獸） ----------
    shadowhound: {
      ref: 'wilddog', name: '尋影犬', tags: ['beast'], hp: 1.15, atk: 1.18, def: 1.05, el: 'wu', sk: ['撲影撕咬', 0],
      drop: ['jinghua', 0.08], ing: 'baiguo',
      info: '在白樹林裡到處嗅的白狗，地上看不到牠的影子。牠一直在找自己的影子，看見別人的也想咬回去。',
      pal: { o: '#2a2a3a', a: '#f0f0f4', b: '#b8b8c8', e: '#8080ff', w: '#ffffff', m: '#3a3a5a', 5: '#4a4a62', 6: '#6a6a88', 7: '#e0e0ff' },
      art(p, f) {
        // 尾巴後面拖著一縷影子
        p.c(21.6, 4.6, 23.6 + f * 0.4, 2.4, 22.8, -0.4, 0.7, '5'); p.c(20.8, 5.4, 23.4, 5.6 - f * 0.4, 24, 3.4, 0.5, '6');
        // 鼻子前面嗅到的影子碎片
        p.d(0.4, 7.4 - f * 0.4, '6'); p.d(-0.4, 6.2, '5');
        p.d(3.6, 6.4, '7');
      },
    },
  },
  // 異種：[名字, 圖鑑說明]，樣子照 v86 的畫法（換顏色＋小特徵）
  ELITE: {
    oreghoul: ['礦脈屍王', '頭盔上鑲滿了礦石，身上的礦石比別的礦屍多一倍。後山礦坑最深的那條礦脈，聽說就是牠挖出來的。',
      { pal: { s: '#6a5a48', 1: '#f0c030', 2: '#e03030', 6: '#ffc040' }, fx: [['crown', 0.42, 1]] }],
    firesteed: ['幽冥角駒', '頭上長出一對黑角，身上的火從藍色燒成了綠色。牠拉的車上，從來沒有空位。',
      { pal: { a: '#1a2a24', b: '#0e1814', e: '#a0ff60', r: '#40e080', q: '#e0ffd0', 5: '#40e080', 6: '#e0ffc0', 7: '#1a6a40', 1: '#d8d0b8' }, fx: [['horns', 0.16, 1.8, 2.6, '1']] }],
    icegolem: ['萬年冰像', '冰封得最久的一尊石像，身上的冰柱比人還長，冷得連狐狸都不敢靠近。',
      { pal: { a: '#e8f8ff', b: '#9ac8e8', e: '#ff4080', 1: '#c8f0ff' }, fx: [['spikes', 0.25, 0.75, 4, 2.6, 0, '1']] }],
    gearvine: ['鐵心藤王', '藤心裡長出一顆鐵齒輪，整座花園的藤都跟著它轉。',
      { pal: { a: '#2a5a3a', 5: '#c8a040', 1: '#d8a840', 2: '#5a3a10' }, fx: [['gear', 0.3, 0.6, 2.0]] }],
    swordbamboo: ['萬刃竹王', '劍竹幽谷裡最老的竹子，頭上的葉子已經跟真劍沒有兩樣。',
      { pal: { a: '#e0f4e8', b: '#7aa890', 1: '#ffffff', 2: '#8a98a8' }, fx: [['crest', 0.45, 3, '1']] }],
    starbones: ['星袍骨王', '穿著繡滿星圖的長袍。摘星台的老術士裡，牠生前的官最大。',
      { pal: { 5: '#3a1a6a', r: '#4a2a7a', 6: '#fff0a0', 1: '#ffe070' }, fx: [['stars', [[0.25, 0.3], [0.7, 0.35], [0.3, 0.6], [0.65, 0.7]]]] }],
    beaconfire: ['狼煙火魁', '最高那座烽燧的火，燒出了兩根黑角。牠一燒起來，整條關口都看得到煙。',
      { pal: { a: '#c82a10', c: '#ffe080', 1: '#2a1a1a' }, fx: [['horns', 0.5, 3, 2.6, '1']] }],
    hazenewt: ['丹霞火蠑王', '頭上長了一排金色的冠，背上的晚霞紅得像要滴下來。',
      { pal: { a: '#d02848', b: '#801434', 1: '#ffd040', 2: '#fff4c0' }, fx: [['crest', 0.12, 3, '1']] }],
    bloodcoral: ['千年血珊瑚', '長了一千年的血珊瑚，枝枒上掛著一圈珍珠，都是被牠夾住的東西留下來的。',
      { pal: { a: '#c01838', b: '#801028', 1: '#fff0f8', 3: '#ffffff' }, fx: [['pearls', 0.5, 5]] }],
    shadowhound: ['影噬犬王', '背上插著幾片碎鏡，每一片都映著一個被牠咬下來的影子。素影林裡的白狗都跟著牠跑。',
      { pal: { a: '#d8d8e8', e: '#6040ff', 1: '#d8d0ff', 2: '#ffffff' }, fx: [['shards', [[0.42, 0.3, 1.8], [0.62, 0.28, 1.6], [0.8, 0.32, 1.4]]]] }],
  },
  boss(a) { const f = typeof Dish39 !== 'undefined' && Dish39.DEEPL && Dish39.DEEPL[a]; const id = f && f.lair39; return id && ENEMIES[id] ? ENEMIES[id] : null; },
};

(function () {
  if (typeof ENEMIES === 'undefined' || typeof DEEP88 === 'undefined' || typeof MonArt === 'undefined') return;
  // ---------- 新妖物 ----------
  for (const id in MON90.M) {
    if (ENEMIES[id]) { console.warn('v90：妖物代號重複', id); continue; }
    const A = MON90.M[id], R = ENEMIES[A.ref];
    if (!R) { console.warn('v90：找不到身形', A.ref); continue; }
    const form = MonArt.formOf(A.ref);
    A.form = form;
    DEEP88.M[id] = A;   // 疊圖照 v88 的掛法畫
    ENEMIES[id] = {
      name: A.name, spr: R.spr, L: R.L, tags: A.tags.slice(), c3: true, deep88: true, ref88: A.ref, _v31: true, v90: true,
      hp: A.hp, atk: A.atk, def: A.def, pal: Object.assign({}, R.pal || {}, A.pal),
    };
    if (A.drop && INGREDIENTS[A.drop[0]]) ENEMIES[id].drop = A.drop.slice();
    if (A.ing && INGREDIENTS[A.ing]) ENEMIES[id].drops = [[A.ing, typeof DEEP89 !== 'undefined' ? DEEP89.MON_DROP : 0.04]];
    MON_FORM[id] = form;
    if (typeof C3_ENEMIES !== 'undefined' && !C3_ENEMIES.includes(id)) C3_ENEMIES.push(id);
    if (typeof BESTIARY_INFO !== 'undefined') BESTIARY_INFO[id] = A.info;
    if (typeof SIZE58 !== 'undefined') {
      SIZE58.byId = SIZE58.byId || {};
      const base = SIZE58.byId[A.ref] || SIZE58[form] || 48;
      SIZE58.byId[id] = Math.round(base * DEEP88.SIZE / 2) * 2;
    }
    if (typeof EL56 !== 'undefined' && EL56.MON) EL56.MON[id] = A.el;
    if (typeof MSK42 !== 'undefined' && MSK42.T) MSK42.T[id] = [A.sk.slice()];
    if (typeof VOICE41 !== 'undefined' && VOICE41.id && VOICE41.id[A.ref]) VOICE41.id[id] = VOICE41.id[A.ref];
    DEEP88.hook(form);
    // 異種
    const E = MON90.ELITE[id];
    if (E && typeof ELITE86 !== 'undefined') { ELITE86.N[id] = [E[0], E[1]]; ELITE86.ART[id] = E[2]; }
  }

  // ---------- 等級：深層一帶的妖物都比隱藏王低 ----------
  MON90.relevel = function () {
    if (typeof DEEP === 'undefined' || typeof DEEP89 === 'undefined') return;
    const LV = MON90.LV;
    for (const a in MON90.AREA) {
      const B = MON90.boss(a), D = DEEP[a], F = DEEP89.A[a] && DEEP89.A[a].f;
      if (!B || !D || !F) continue;
      const top = B.L;
      const old = (D.enemies || []).filter(e => Array.isArray(e) && ENEMIES[e[0]] && ENEMIES[e[0]].deep88 && !ENEMIES[e[0]].v90);
      D.enemies = old.map((e, i) => [e[0], top - (LV.deep[i] ?? LV.deep[LV.deep.length - 1])]);
      for (const e of D.enemies) ENEMIES[e[0]].L = e[1];
      const neo = MON90.AREA[a];
      F.enemies = D.enemies.map((e, i) => [e[0], top - (LV.floor[i] ?? LV.floor[LV.floor.length - 1])]);
      if (ENEMIES[neo]) { F.enemies.push([neo, top - LV.neo]); ENEMIES[neo].L = top - LV.neo; }
    }
    if (typeof Bestiary !== 'undefined') Bestiary._where = null;
  };
  MON90.relevel();

  // 食材的出處加上新妖物的名字
  if (typeof C3_ING_SRC !== 'undefined' && typeof DEEP89 !== 'undefined') for (const a in DEEP89.A) {
    const A = DEEP89.A[a], neo = ENEMIES[MON90.AREA[a]];
    if (neo && C3_ING_SRC[A.ing] && !C3_ING_SRC[A.ing].includes(neo.name)) C3_ING_SRC[A.ing] += '、' + neo.name;
  }
})();
