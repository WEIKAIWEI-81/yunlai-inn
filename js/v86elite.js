// ============================================================
//  v86：異種（以前的「★精英」）記進怪物圖鑑，很少碰上，但比一般的強
//  ・每個祕境只有兩三種異種（ELITE86.N），各有自己的名字和說明。其他妖物不會變成異種
//  ・劇情裡本來就是首領的妖物（救姜鐵兒的赤鱗蜥王、救玄塵的百屍陣）也算異種（ELITE86.OWN），名字換成仙俠的寫法
//  ・墨羽、蘇嵐事件裡的精英戰，打的是三目犬王、玄骨劍將這兩種異種；平常在牠們出沒的樓層也會遇到
//  ・遇到的機會：一周目 3%；二周目以後照舊 5%、鏡淵 10%（FARM.eliteSpawn）。v100（2026-12-14）：每一輪、每個祕境都改成 10%
//    擲中了但這次的妖物沒有異種時，換成這一層有異種的那一種；這一層都沒有，就當一般的
//  ・強度：隨機遇到的、寶箱跳出來的，在原本精英倍率（EX_ELITE）上面再乘 ELITE86.MUL；劇情精英戰（有 after）照舊
//  ・遇敵畫面的「危險程度」把異種當成高 ELITE86.DANGER 級來看；名字旁邊多一個「異種」小牌子
//  ・戰場上和圖鑑裡的異種，身體外面多一圈紫色妖氣（Explore.enemySprite 換一張描了邊的圖，大小、留白不變）
//  ・異種有自己的樣子：照同類的圖換一套顏色、加一個小特徵（ELITE86.ART，畫法在 FX86；包 MonArt.poseSprite）
//  ・異種戰放自己的戰鬥曲 BGM/異種戰鬥.mp3（包 BGM.scene，只換一般戰鬥那三級）
//  ・圖鑑：異種的卡片接在同類後面，紫色外框；頭目的卡片改成粗金框，四角角飾，四邊鑲古寶石（css/v86.css）
//    遇到一次就記下全部資料。紀錄放在 G.bestiary[妖物].el（赤鱗蜥王、百屍陣用原本那一筆），跟著圖鑑帶到下一輪
//    v100（2026-12-14）：遇到只記下名字和模樣，打倒一次才記下全部資料（跟一般妖物一樣）；萬象之卷的圖鑑也算每一種異種（v85keep）
//    打倒異種也算打倒那種妖物一次。原本的收集數、圖鑑寶箱、萬象之卷都不變
//  ・圖鑑只列這一輪會遇到的妖物：一周目不列偃師地宮、虎牢古關、歸墟海眼、鏡淵（cycle.js 的 NG_AREAS）；
//    三周目才有的，heaven.js 本來就不列
//  ・explore.js 的 Explore.foeName、Explore.dangerLv（v86 加的）在這裡換掉；Explore.ngElite 整個換掉
// ============================================================
const ELITE86 = {
  P1: 0.10,                                            // 一周目遇到異種的機會（二周目以後用 FARM.eliteSpawn）；v100：3% → 10%
  MUL: { hp: 1.3, atk: 1.15, def: 1.1, exp: 1.2 },     // 疊在 EX_ELITE（生命 ×1.8、攻擊 ×1.1、防禦 ×1.1、經驗 ×2.5）上面
  DANGER: 10,                                          // 遇敵畫面判斷危險程度時多算幾級
  COL: ['#b45cff', '#e6c4ff'],                         // 妖氣：貼著身體那一圈、外面淡淡的那一圈
  // 一般妖物的異種：[名字, 圖鑑說明]。每個祕境兩三種
  N: {
    // 後山礦坑（另有赤鱗蜥王）
    rat: ['金齒鼠王', '啃了十幾年礦脈的老鼠王，一口金牙連鐵鎬都咬得斷。'],
    scorpion: ['晶毒蠍后', '晶毒蠍的蠍后，尾刺上的晶毒顏色一直在變。'],
    // 荒山古墓（另有百屍陣）
    wilddog: ['三目犬王', '額頭裂開第三隻眼的野狗，看得見躲起來的魂魄。墓園一帶的野狗都跟著牠跑。'],
    boneknight: ['玄骨劍將', '鎮北將軍手下用劍的副將，骨頭被陵裡的陰氣養得發黑。看見帶劍的人，就要對方拔劍。'],
    // 狐仙古林
    wildfox: ['白眉靈狐', '眉心長了一撮白毛的老狐狸，已經開了靈智，記仇也記得更久。'],
    redfox: ['赤狐夫人', '修了三百年的赤狐，說話輕聲細語，林子裡的狐狸卻沒一隻敢不聽她的。'],
    foxguard: ['白狐衛長', '白狐武士的頭領。玄尾被封印以後，她守著祭壇二十年，一天都沒離開過。'],
    // 偃師地宮
    puppet: ['玄鐵傀儡', '偃師留給自己的貼身護衛，木甲外面又包了一層玄鐵。'],
    gearspider: ['機蛛母', '肚子裡一直在造小機蛛的大機蛛，爬過的地方會掉下一串齒輪。'],
    // 孤峰劍冢
    swordghost: ['劍痴亡魂', '生前一輩子只會練劍的劍客，死了三百年，還是天天在練。'],
    swordcrow: ['寒鐵鴉王', '吞了太多斷劍碎片的老鴉，羽毛摸起來冰冰的，像鐵。'],
    // 摘星台
    jaderabbit: ['月宮兔將', '據說在月宮守過門的兔子，力氣大得能把搗藥杵當棍子掄。'],
    starmoth: ['星砂蛾后', '翅膀上的花紋像一張星圖，一扇就灑下一片星砂。'],
    // 虎牢古關
    warhorse: ['火鬃戰駒', '鬃毛燒成一片火的戰馬，跑起來整座關口都聽得見蹄聲。'],
    banneret: ['帥旗亡魂', '扛主帥大旗的旗手，旗上的字早就看不清了，他還是不肯放手。'],
    // 流霞仙島
    xiacrane: ['千歲仙鶴', '在仙島上活了一千年的老鶴，據說背上載過仙人。'],
    peachspirit: ['蟠桃樹王', '三千年才結一次果的老桃樹精，樹皮上刻著很多人的名字。'],
    xiacarp: ['龍門金鯉', '差一點就跳過龍門的金鯉，頭上已經長出兩根龍鬚。'],
    // 歸墟海眼
    jiaoghost: ['黑珠鮫后', '鮫人的王后。鮫人哭出來的是珍珠，她哭出來的珠子是黑的。'],
    lanternfish: ['冥燈魚王', '頭上的燈比月亮還亮，深海裡的魚都跟著牠的燈游。'],
    // 鏡淵
    mirrorimp: ['千鏡妖', '身上每一塊碎鏡照出來的人，都跟本人有一點不一樣。'],
    regretwisp: ['執念', '放不下的悔念越積越深，最後成了執念。'],
    // 雲海天闕
    thunderroc: ['九天雷鵬', '翅膀一扇就是一道雷的大鵬，飛得比雲海還高。'],
    clockturtle: ['千漏玄龜', '背上馱著好幾座漏壺的老龜，每一座記的時辰都不一樣。'],
  },
  // 本來就是首領、只在事件裡遇到的妖物：整種都算異種（名字換掉，劇情裡的「屍群」這種說法不動）
  OWN: {
    cavelord: ['赤鱗蜥王', '穴居蜥的首領，體型大上一倍，鱗片紅得發黑。地底暗河的穴居蜥都聽牠的。'],
    horde: ['百屍陣', '亂葬崗上成百的殭屍擠成一堵牆，推也推不動，砍也砍不完。'],
  },
  // 異種自己的樣子：照同類的圖換一套顏色（pal，只寫要換的字母），再加一個小特徵（fx，畫法在 FX86）
  //   數字字母 '1''2''3' 是小特徵用的顏色，避開各造型自己的字母。位置寫成身體範圍的比例（0＝最左／最上，1＝最右／最下），妖物都面向左邊
  ART: {
    rat: { pal: { a: '#5a3a26', b: '#2e1c12', w: '#ffd040', e: '#ff2a2a', o: '#1e120c', 1: '#f0c030', 2: '#e03030' }, fx: [['crown', 0.3, 1]] },
    scorpion: { pal: { a: '#7a1e4a', b: '#4a0c2c', c: '#40f0c8', e: '#ffe040', w: '#d8fff4', o: '#1a0610', 1: '#40f0c8' }, fx: [['spikes', 0.3, 0.55, 3, 2.4, 0.35, '1']] },
    wilddog: { pal: { a: '#4a4652', b: '#2a2732', e: '#ffb020', w: '#e8e4dc', o: '#141018', 1: '#d8fff0', 2: '#20f080' }, fx: [['eye3', 0.2, 0.9]] },
    boneknight: { pal: { w: '#4e4860', y: '#a8b4cc', e: '#a8f4ff', k: '#c0d0e8', r: '#3a2a6a', o: '#0c0a14', 1: '#60c8ff', 2: '#e0faff' }, fx: [['flame', 0.47, 3.2, 2.2]] },
    wildfox: { pal: { a: '#a8502a', o: '#200a04', e: '#ffc040', w: '#fffaf0', 1: '#ffffff' }, fx: [['tuft', 0.2, '1']] },
    redfox: { pal: { a: '#a82050', o: '#24040e', e: '#ffd040', w: '#ffd8e4', 1: '#f0c030', 2: '#ff4060', 3: '#fff0a0' }, fx: [['hairpin', 0.24]] },
    foxguard: { pal: { a: '#f8f6ff', o: '#2a1630', e: '#ff3050', w: '#f0c050', 1: '#f0c030', 2: '#e02838' }, fx: [['plume', 0.25, '2']] },
    puppet: { pal: { a: '#4a4e5a', b: '#2a2d36', c: '#c8903a', e: '#ff4a2a', y: '#7a808e', k: '#e0e4ec', o: '#0c0c10', 1: '#d0a040' }, fx: [['horns', 0.5, 2.0, 2.0, '1']] },
    gearspider: { pal: { a: '#3a7a68', b: '#1e463c', c: '#e8c060', e: '#ff3a3a', w: '#c8f0e0', o: '#081410', 1: '#d8a840', 2: '#5a3a10' }, fx: [['gear', 0.62, 0.5, 2.0]] },
    swordghost: { pal: { a: '#b8b0c0', b: '#887c94', h: '#3a2830', r: '#8a2a3a', e: '#ff4848', w: '#f4eef0', o: '#120a0e', 1: '#d02838' }, fx: [['ribbon', 0.6, 1.4, '1']] },
    swordcrow: { pal: { a: '#3e5878', b: '#1e2c42', c: '#a8d0f0', y: '#e4f2ff', w: '#4a5c78', e: '#9ae8ff', o: '#04080e', 1: '#f4fbff', 2: '#7a8ca4' }, fx: [['crest', 0.18, 3, '1']] },
    jaderabbit: { pal: { a: '#fff2d4', b: '#e2c890', p: '#ffb070', e: '#c01838', g: '#e0b040', k: '#a8783a', o: '#4a3420', 1: '#f0c030' }, fx: [['crescent', 0.4, 1.8, '1']] },
    starmoth: { pal: { a: '#2a1c50', b: '#140c30', c: '#ffe8a0', y: '#e4d0ff', e: '#ff80ff', o: '#08041a', 1: '#ffe070' }, fx: [['stars', [[0.18, 0.3], [0.28, 0.45], [0.72, 0.3], [0.82, 0.45], [0.25, 0.62], [0.75, 0.62]]]] },
    warhorse: { pal: { a: '#2c1c1c', b: '#160c0c', r: '#ff6a10', q: '#fff080', e: '#ff3010', k: '#d8a040', o: '#0a0404', w: '#f0b090', 1: '#ff7a18', 2: '#fff070' }, fx: [['flames', 0.17, 0.32, 3]] },
    banneret: { pal: { a: '#3a2a3c', b: '#22161f', c: '#ff4a20', r: '#e0b030', e: '#40e8ff', y: '#b8a090', o: '#0a0608', 1: '#d8a838', 2: '#e02828' }, fx: [['plume', 0.35, '2']] },
    xiacrane: { pal: { a: '#fff0c8', b: '#e0b45c', c: '#ff2a3a', n: '#3a2a48', q: '#a8d8ff', y: '#f0b030', o: '#2a1a20', 1: '#ffd870', 2: '#ff8aa0' }, fx: [['plumes', 0.1, '1']] },
    peachspirit: { pal: { a: '#ff78a8', b: '#5a3420', r: '#e89020', y: '#ffd080', e: '#ffe060', w: '#fff0f4', o: '#280614', 1: '#ffb040', 2: '#50b040', 3: '#fff0c0' }, fx: [['peaches', [[0.28, 0.6], [0.55, 0.3], [0.78, 0.8]]]] },
    xiacarp: { pal: { a: '#ffc828', b: '#e08810', c: '#ff2a3a', y: '#fff09a', o: '#3a1404', 1: '#ffe080' }, fx: [['whiskers', 0.04, 0.42, '1']] },
    jiaoghost: { pal: { a: '#4a6c7c', b: '#2a4454', h: '#08141c', w: '#e4eef4', e: '#d8a8ff', r: '#183a50', o: '#040a10', 1: '#1a1424', 3: '#c8b8e8' }, fx: [['pearls', 0.32, 5]] },
    lanternfish: { pal: { a: '#4a1a2c', b: '#260c16', c: '#7a2a44', e: '#a8ffd8', w: '#c8ffe8', t: '#f4f4ea', o: '#0a0206', 1: '#b84060' }, fx: [['spikes', 0.5, 0.78, 3, 2.2, 0.15, '1']] },
    mirrorimp: { pal: { a: '#9a88c8', c: '#fff0ff', e: '#ff50e0', w: '#e0d0ff', o: '#140c24', 1: '#d8c8ff', 2: '#ffffff' }, fx: [['shards', [[-0.06, 0.18, 2.2], [1.04, 0.55, 1.9], [0.2, 1.0, 1.6]]]] },
    regretwisp: { pal: { a: '#6e3450', b: '#4a1c32', h: '#1a0812', w: '#f4c8d8', e: '#ff2040', r: '#3a0a1a', o: '#0c0408', 1: '#e02040' }, fx: [['threads', [[0.45, 3], [0.62, 4]]]] },
    thunderroc: { pal: { a: '#2c2c5c', b: '#16163c', c: '#e8f4ff', y: '#b0c4ff', e: '#ffffff', w: '#c8a8ff', o: '#06061a', 1: '#ffffff', 2: '#e0c8ff' }, fx: [['bolts', [[0.6, 0.24, 2.4], [0.8, 0.4, 2.0]]]] },
    clockturtle: { pal: { a: '#2a3838', b: '#141e1e', c: '#e8c060', e: '#80ffd0', w: '#ffe8a0', k: '#a87830', o: '#060808', 1: '#a87830', 2: '#e8c060', 3: '#80d8ff' }, fx: [['pots', [[0.3, 3.0], [0.8, 2.6]]]] },
  },
  // 遇到異種時多說的一句（接在「擋住了去路」後面）
  ENC: [
    '牠身上的妖氣比同類濃得多，是修行多年的異種。',
    '附近的妖物全都躲得遠遠的。這是一隻異種。',
    '光是站在那裡，就壓得人喘不過氣。是異種。',
  ],
};

// 小特徵的畫法：P 是妖物的畫布（24 格座標），B 是身體的量尺，f 是動畫格。位置寫成站姿身體範圍的比例（0＝最左／最上，1＝最右／最下）
//   B.top(比例, 從哪個比例開始往下找)：那一欄身體最上面的點；B.at(比例x, 比例y)：身上某一點；B.bot(比例)：那一欄身體最下面的點
//   三個都回傳 [x, y]，已經換算到這個姿勢下的位置（頭往前伸、身體往後仰都跟得上）
const FX86 = {
  // 頭上的小金冠（三個尖、中間一顆紅寶石）
  crown(P, B, f, [fx, s = 1]) {
    const [x, y] = B.top(fx);
    P.r(x - 1.6 * s, y - 1.3 * s, 3.2 * s, 1.3 * s, '1');
    P.t(x - 1.6 * s, y - 1.2 * s, x - 1.1 * s, y - 2.9 * s, x - 0.5 * s, y - 1.2 * s, '1');
    P.t(x - 0.6 * s, y - 1.2 * s, x, y - 3.3 * s, x + 0.6 * s, y - 1.2 * s, '1');
    P.t(x + 0.5 * s, y - 1.2 * s, x + 1.1 * s, y - 2.9 * s, x + 1.6 * s, y - 1.2 * s, '1');
    P.d(x - 0.4, y - 1.0, '2', 0.8, 0.7);
  },
  // 背上一排尖刺（往後斜）
  spikes(P, B, f, [fx0, fx1, n, h, fy0 = 0, L = '1']) {
    for (let i = 0; i < n; i++) {
      const r = n > 1 ? fx0 + (fx1 - fx0) * i / (n - 1) : fx0, [x, y] = B.top(r, fy0), hh = h * (i === Math.floor(n / 2) ? 1.15 : 0.9);
      P.t(x - 0.8, y + 0.6, x + 0.8, y + 0.6, x + 0.5, y - hh, L);
    }
  },
  // 額頭的第三隻眼
  eye3(P, B, f, [fx, dy]) {
    const [x, y0] = B.top(fx), y = y0 + dy;
    P.e(x, y, 0.9, 1.3, 'o', true);
    P.e(x, y, 0.55, 0.95, '1', true);
    P.d(x - 0.25, y - 0.3, '2', 0.55, 0.8);
  },
  // 頭頂的鬼火
  flame(P, B, f, [fx, h, w]) {
    const [x, y] = B.top(fx);
    P.flame(x, y + 0.6, w, h, '2', '1', f);
  },
  // 額頭一撮白毛
  tuft(P, B, f, [fx, L = '1']) {
    const [x, y] = B.top(fx);
    P.l(x - 0.3, y + 0.6, x - 1.0, y - 1.6, L, 0.9).l(x + 0.3, y + 0.5, x + 0.2, y - 1.9, L, 0.9).l(x + 0.8, y + 0.6, x + 1.6, y - 1.2, L, 0.8);
  },
  // 金髮簪＋紅花
  hairpin(P, B, f, [fx]) {
    const [x, y] = B.top(fx);
    P.l(x - 1.4, y + 0.6, x + 2.4, y - 1.6, '1', 0.6);
    P.e(x - 1.2, y - 0.4, 1.1, 1.0, '2');
    P.d(x - 1.4, y - 0.6, '3', 0.6, 0.6);
  },
  // 頭盔上的紅纓（往後飄）
  plume(P, B, f, [fx, L = '2']) {
    const [x, y] = B.top(fx);
    P.l(x, y + 0.3, x + 0.2, y - 1.4, '1', 0.6);
    P.e(x + 0.6, y - 2.0, 1.2, 0.9, L).l(x + 0.6, y - 2.0, x + 2.6, y - 1.1 + f * 0.3, L, 1.0);
  },
  // 兩根短角
  horns(P, B, f, [fx, gap, h, L = '1']) {
    const [x, y] = B.top(fx);
    for (const dx of [-gap / 2, gap / 2]) P.t(x + dx - 0.6, y + 0.6, x + dx + 0.6, y + 0.6, x + dx + 0.5, y - h, L);
  },
  // 背上的大齒輪
  gear(P, B, f, [fx, dy, r]) {
    const [x, y0] = B.top(fx), y = y0 + dy;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + f * 0.2; P.e(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.6, 0.6, '1'); }
    P.e(x, y, r, r, '1');
    P.e(x, y, r * 0.42, r * 0.42, '2', true);
  },
  // 頭帶和往後飄的兩條帶子
  ribbon(P, B, f, [fx, dy, L = '1']) {
    const [x, y0] = B.top(fx), y = y0 + dy;
    P.l(x - 1.4, y, x + 1.4, y, L, 0.8);
    P.l(x + 1.4, y, x + 3.6, y + 0.9 + f * 0.4, L, 0.6).l(x + 1.4, y + 0.3, x + 3.1, y + 2.2 - f * 0.3, L, 0.6);
  },
  // 頭上幾根斷劍似的羽冠
  crest(P, B, f, [fx, n, L = '1']) {
    const [x, y] = B.top(fx);
    for (let i = 0; i < n; i++) { const bx = x + i * 1.1; P.t(bx - 0.6, y + 0.6, bx + 0.6, y + 0.6, bx + 1.3, y - 3.4 + i * 0.5, L).l(bx, y + 0.2, bx + 1.0, y - 2.6 + i * 0.5, '2', 0.3, true); }
  },
  // 額頭的彎月
  crescent(P, B, f, [fx, dy, L = '1']) {
    const [x, y0] = B.top(fx), y = y0 + dy, pts = [];
    for (let a = 110; a <= 250; a += 35) pts.push([x + Math.cos(a * Math.PI / 180) * 1.3, y + Math.sin(a * Math.PI / 180) * 1.3]);
    for (let i = 1; i < pts.length; i++) P.l(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], L, 0.6, true);
  },
  // 翅膀上的星點（只點在身上）
  stars(P, B, f, [list]) {
    list.forEach(([fx, fy], i) => {
      const [x, y] = B.at(fx, fy);
      if (!B.has(x, y)) return;
      const a = (i + f) % 2 ? 0.8 : 1.2;
      P.d(x - 0.4, y - 0.4, '1', 0.8, 0.8).d(x - a, y - 0.2, '1', a * 2, 0.45).d(x - 0.2, y - a, '1', 0.45, a * 2);
    });
  },
  // 鬃毛上的火
  flames(P, B, f, [fx0, fx1, n]) {
    for (let i = 0; i < n; i++) {
      const r = fx0 + (fx1 - fx0) * i / Math.max(1, n - 1), [x, y] = B.top(r);
      P.flame(x, y + 0.8, 1.5, 2.6 + (i % 2) * 0.5, '2', '1', (f + i) % 2);
    }
  },
  // 頭上往後的兩根長冠羽
  plumes(P, B, f, [fx, L = '1']) {
    const [x, y] = B.top(fx);
    P.l(x, y + 0.3, x + 2.2, y - 1.4, L, 0.5).l(x + 2.2, y - 1.4, x + 4.4, y - 1.6 + f * 0.3, L, 0.5);
    P.l(x + 0.4, y + 0.5, x + 2.6, y - 0.4, L, 0.5).l(x + 2.6, y - 0.4, x + 4.6, y - 0.1 + f * 0.3, L, 0.5);
  },
  // 樹冠上的金桃
  peaches(P, B, f, [list]) {
    for (const [fx, dy] of list) {
      const [x, y0] = B.top(fx), y = y0 + dy;
      P.e(x, y, 1.1, 1.0, '1');
      P.d(x - 0.5, y - 0.5, '3', 0.5, 0.5);
      P.e(x + 0.8, y - 0.9, 0.6, 0.35, '2');
    }
  },
  // 嘴邊的兩根龍鬚
  whiskers(P, B, f, [fx, fy, L = '1']) {
    const [x, y] = B.at(fx, fy), w = f * 0.3;
    P.l(x, y, x - 1.8, y - 0.9, L, 0.5).l(x - 1.8, y - 0.9, x - 3.2, y - 0.2 + w, L, 0.5);
    P.l(x, y + 0.6, x - 1.6, y + 1.6, L, 0.5).l(x - 1.6, y + 1.6, x - 2.6, y + 3.0 - w, L, 0.5);
  },
  // 頭上一圈黑珍珠
  pearls(P, B, f, [fx, n]) {
    const [x, y] = B.top(fx);
    for (let i = 0; i < n; i++) {
      const a = Math.PI * i / (n - 1), px = x - Math.cos(a) * 1.9, py = y - 0.3 - Math.sin(a) * 1.1;
      P.e(px, py, 0.6, 0.6, '1');
      P.d(px - 0.3, py - 0.3, '3', 0.4, 0.4);
    }
  },
  // 身邊飄著的小鏡片（可以在身體範圍外面）
  shards(P, B, f, [list]) {
    list.forEach(([fx, fy, s], i) => {
      const [x, y0] = B.at(fx, fy), y = y0 + ((i + f) % 2 ? -0.4 : 0.4);
      P.t(x, y - s, x + s * 0.6, y, x, y + s, '1').t(x, y - s, x - s * 0.6, y, x, y + s, '1');
      P.d(x - 0.2, y - s * 0.4, '2', 0.4, 0.6);
    });
  },
  // 身下垂著的紅線
  threads(P, B, f, [list]) {
    list.forEach(([fx, len], i) => {
      const [x, y0] = B.bot(fx), y = y0 - 0.4, w = (i + f) % 2 ? 0.5 : -0.5;
      P.l(x, y, x + w, y + len * 0.6, '1', 0.5).l(x + w, y + len * 0.6, x - w * 0.6, y + len, '1', 0.5);
    });
  },
  // 翅膀上的閃電
  bolts(P, B, f, [list]) {
    list.forEach(([fx, fy, s], i) => {
      const [x, y] = B.at(fx, fy), L = (i + f) % 2 ? '1' : '2';
      P.l(x + 0.4 * s, y - s, x - 0.3 * s, y - 0.1 * s, L, 0.9, true).l(x - 0.3 * s, y - 0.1 * s, x + 0.3 * s, y + 0.1 * s, L, 0.9, true).l(x + 0.3 * s, y + 0.1 * s, x - 0.4 * s, y + s, L, 0.9, true);
    });
  },
  // 殼上的小漏壺
  pots(P, B, f, [list]) {
    for (const [fx, h] of list) {
      const [x, y] = B.top(fx, 0.25);
      P.r(x - 1.1, y - h, 2.2, h + 0.4, '1');
      P.e(x, y - h, 1.4, 0.6, '2');
      P.d(x - 0.3, y - h + 0.7, '3', 0.6, 1.1);
    }
  },
};

const Elite86 = {
  pend: null, drawEl: null,
  cache: typeof WeakMap !== 'undefined' ? new WeakMap() : null, urls: {},
  // 一般妖物的異種／整種都是異種的劇情妖物
  isVar(id) { return !!(ELITE86.N[id] && typeof ENEMIES !== 'undefined' && ENEMIES[id] && !ENEMIES[id].boss && !ENEMIES[id].arena); },
  isOwn(id) { return !!(ELITE86.OWN[id] && typeof ENEMIES !== 'undefined' && ENEMIES[id]); },
  has(id) { return Elite86.isVar(id) || Elite86.isOwn(id); },
  // 圖鑑卡片用的 id：一般妖物的異種加上 el:，劇情妖物用原本的
  key(id) { return Elite86.isVar(id) ? 'el:' + id : id; },
  name(id) { const n = ELITE86.N[id] || ELITE86.OWN[id]; return n ? n[0] : (ENEMIES[id] ? ENEMIES[id].name : String(id)); },
  info(id) { const n = ELITE86.N[id] || ELITE86.OWN[id]; return n ? n[1] : ''; },
  ng() { return !!(typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng()); },
  // 紀錄：一般妖物的異種放在 G.bestiary[id].el；劇情妖物用 G.bestiary[id]
  get(id) {
    const e = typeof G !== 'undefined' && G && G.bestiary && G.bestiary[id];
    if (!e) return null;
    return Elite86.isOwn(id) ? e : (e.el || null);
  },
  rec(id) {
    const b = Bestiary.rec(id);
    if (Elite86.isOwn(id)) { b.s = 1; return b; }
    return b.el || (b.el = { s: 1, k: 0, d: {} });
  },
  // 遇到了：第一次遇到記下名字和模樣（v100：全部資料要打倒才記）
  seen(id) {
    if (typeof G === 'undefined' || !G || !Elite86.has(id) || typeof Bestiary === 'undefined') return false;
    const e = Elite86.rec(id);
    if (e.m != null) return false;
    e.m = G.day;
    if (typeof Explore !== 'undefined' && Explore.log && !(e.k > 0)) Explore.log(`📖 怪物圖鑑記下了異種「${Elite86.name(id)}」的模樣。`, 'up');
    return true;
  },
  // 這一輪圖鑑裡看得到的異種（同類不在這一輪的圖鑑裡，就不列）
  shown() {
    const ids = typeof Bestiary !== 'undefined' ? Bestiary.ids() : [];
    return ids.filter((id) => Elite86.has(id));
  },
  met(id) { const e = Elite86.get(id); return !!(e && (e.m != null || e.k > 0)); },
  seenCount() { return Elite86.shown().filter((id) => Elite86.met(id)).length; },
  // v100：打倒過的異種（圖鑑收了幾種）
  got(id) { const e = Elite86.get(id); return !!(e && e.k > 0); },
  gotCount() { return Elite86.shown().filter((id) => Elite86.got(id)).length; },
  // 一般妖物的異種被打倒：記次數、等級、掉落物（打倒同類的那一筆由 Bestiary.kill 自己記）
  kill(b, drops) {
    const e = Elite86.rec(b.id);
    if (e.m == null) e.m = G.day;
    e.k = (e.k || 0) + 1;
    e.lv = Math.max(e.lv || 0, b.L || 0);
    e.d = e.d || {};
    for (const k of drops || []) e.d[k] = (e.d[k] || 0) + 1;
    if (e.k === 1) {
      e.f = G.day;
      if (typeof Explore !== 'undefined' && Explore.log) Explore.log(`📖 怪物圖鑑新增異種「${Elite86.name(b.id)}」（已收集 ${Elite86.gotCount()}／${Elite86.shown().length} 種）`, 'up');
    }
  },
  // 這一場是不是異種（遇敵、開打、剛打倒的那一下都算）
  cur() {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r) return null;
    if (r.battle) return r.battle.el86 ? r.battle.id : null;
    if (r.encounter) return r.encounter.opts && r.encounter.opts.el86 ? r.encounter.spec.id : null;
    const lf = Explore.lastFoes;
    return lf && lf.el86 ? lf.id : null;
  },
  // 一周目 3%；二周目以後照 v19 的機會
  chance(r) {
    if (!Elite86.ng()) return ELITE86.P1;
    const sp = typeof FARM !== 'undefined' && FARM.eliteSpawn;
    return sp ? (r.areaId === 'jing' ? sp.jing : sp.ng) : 0.05;
  },
  // 這一層有異種的妖物，挑一種（等級照這一層的寫法）
  floorPick() {
    const f = typeof Explore !== 'undefined' && Explore.floorDef ? Explore.floorDef() : null;
    const L = ((f && f.enemies) || []).map((e) => (Array.isArray(e) ? { id: e[0], L: e[1] } : { id: e })).filter((m) => Elite86.isVar(m.id));
    return L.length ? Object.assign({}, U.pick(L)) : null;
  },

  // ---------- 妖氣外框 ----------
  // 描一圈紫色的邊：貼著身體一格、外面兩格淡淡的。大小、留白（pad43）都跟原圖一樣，別的檔案照寬度認妖物不會認錯
  aura(src) {
    if (!src || !src.width || typeof document === 'undefined') return src;
    const C = Elite86.cache;
    if (C && C.has(src)) return C.get(src);
    const W = src.width, H = src.height;
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const s = mk(), sg = s.getContext('2d'), c = mk(), g = c.getContext('2d');
    sg.imageSmoothingEnabled = false; g.imageSmoothingEnabled = false;
    sg.drawImage(src, 0, 0);
    sg.globalCompositeOperation = 'source-in';
    sg.fillStyle = ELITE86.COL[1]; sg.fillRect(0, 0, W, H);
    g.globalAlpha = 0.38;
    for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) g.drawImage(s, dx, dy);
    sg.fillStyle = ELITE86.COL[0]; sg.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(s, dx, dy);
    g.drawImage(src, 0, 0);
    for (const k of Object.keys(src)) { try { c[k] = src[k]; } catch (e) { } }
    if (src.pad43 != null) c.pad43 = src.pad43;
    if (C) C.set(src, c);
    return c;
  },
  // ---------- 異種自己的圖 ----------
  // 身體的量尺。Q 是站姿的格子，P 是這個姿勢的格子（站姿時同一個）；格子四邊有留白 m
  //   位置先在站姿上找，再拿那一點附近的一小塊去這個姿勢的身體上比對，找出它移到哪裡（出招時頭往前伸、蓄力時往後仰）
  box(Q, P) {
    P = P || Q;
    const S = Q.S, k = Q.k, m = (S - 24 * k) / 2, gq = Q.g, gp = P.g;
    let x0 = S, x1 = -1, y0 = S, y1 = -1;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (gq[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    const U = (p) => (p - m) / k, R = (u) => Math.round(u * k + m);
    const B = { x0: U(x0), y0: U(y0), w: U(x1 + 1) - U(x0), h: U(y1 + 1) - U(y0) };
    B.X = (fx) => B.x0 + fx * B.w;
    B.Y = (fy) => B.y0 + fy * B.h;
    const on = (g, x, y) => x >= 0 && y >= 0 && x < S && y < S && !!g[y * S + x];
    const memo = {};
    const map = (ux, uy) => {
      if (P === Q) return [ux, uy];
      const cx = R(ux), cy = R(uy), key = cx + ',' + cy;
      if (memo[key]) return memo[key];
      const W = Math.max(6, Math.round(6 * k)), D = Math.max(6, Math.round(8 * k));
      let best = -1, bx = 0, by = 0;
      for (let dy = -D; dy <= D; dy++) for (let dx = -D; dx <= D; dx++) {
        let sc = 0;
        for (let y = cy - W; y <= cy + W; y++) for (let x = cx - W; x <= cx + W; x++) if (on(gq, x, y) === on(gp, x + dx, y + dy)) sc++;
        sc -= (Math.abs(dx) + Math.abs(dy)) * 0.01;   // 一樣好的時候選移得少的
        if (sc > best) { best = sc; bx = dx; by = dy; }
      }
      return (memo[key] = [ux + bx / k, uy + by / k]);
    };
    // 那一欄身體最上面（從 fy0 那個高度開始往下找，避開翹起來的尾巴）
    B.top = (fx, fy0 = 0) => {
      const ux = B.X(fx), x = R(ux);
      let uy = B.Y(fy0);
      if (x >= 0 && x < S) for (let y = Math.max(0, R(B.Y(fy0))); y < S; y++) if (gq[y * S + x]) { uy = U(y); break; }
      return map(ux, uy);
    };
    B.at = (fx, fy) => map(B.X(fx), B.Y(fy));
    B.bot = (fx) => {
      const ux = B.X(fx), x = R(ux);
      let uy = B.y0 + B.h;
      if (x >= 0 && x < S) for (let y = S - 1; y >= 0; y--) if (gq[y * S + x]) { uy = U(y + 1); break; }
      return map(ux, uy);
    };
    B.has = (ux, uy) => on(gp, Math.floor(ux * k + m), Math.floor(uy * k + m));
    return B;
  },
  feat(P, id, f) {
    const A = ELITE86.ART[id];
    if (!A || !A.fx) return;
    // 不是站姿的時候，另外畫一份站姿的格子來量位置（出招、蓄力時舉起的兵器不會被當成頭）
    let Q = P;
    if (P._pose && P._pose !== 'idle' && typeof MON_DRAW !== 'undefined' && typeof MonPix !== 'undefined') {
      const fn = MON_DRAW[MonArt.formOf(id)], size = Math.round(P.k * 24), m = (P.S - size) / 2;
      if (fn) {
        Q = new MonPix(size);
        Q.S = P.S; Q.g = new Array(Q.S * Q.S).fill(null);
        const put0 = MonPix.prototype.put;
        Q.put = function (x, y, L, ns) { return put0.call(this, x + m, y + m, L, ns); };
        Q.setPose('idle', f);
        fn(Q, f, ENEMIES[id]);
      }
    }
    const B = Elite86.box(Q, P);
    if (!B) return;
    // 這些妖物的姿勢都是自己重畫的，位置已經換算好，畫的時候先關掉 v43 的整體變形，不然會再歪一次
    const pose0 = P._pose;
    P._pose = 'idle';
    try {
      for (const x of A.fx) { const fn = FX86[x[0]]; if (fn) fn(P, B, f || 0, x.slice(1)); }
    } finally { P._pose = pose0; }
  },
  // 畫一張異種的圖：暫時把同類換成異種的顏色、加上小特徵，畫完換回來（同類那張快取也放回去）
  art(ps0, id, size, pose, frame) {
    size = size || 24; pose = pose || 'idle'; frame = frame || 0;
    const key = 'el86:' + id + ':' + size + ':' + pose + ':' + frame;
    if (PX.cache.has(key)) return PX.cache.get(key);
    const A = ELITE86.ART[id], d0 = ENEMIES[id];
    const form = MonArt.formOf(id), nkey = 'en43c:' + id + ':' + form + ':' + size + ':' + pose + ':' + frame;
    const DET = MonArt.DETAIL43;
    const hadC = PX.cache.has(nkey), oldC = hadC ? PX.cache.get(nkey) : null;
    const hadD = !!DET && Object.prototype.hasOwnProperty.call(DET, form), oldD = hadD ? DET[form] : undefined;
    let c;
    try {
      ENEMIES[id] = Object.assign({}, d0, { pal: Object.assign({}, d0.pal, A.pal), el86: true });
      if (DET) DET[form] = function (P, f) {
        if (oldD) oldD.apply(this, arguments);
        try { Elite86.feat(P, id, f); } catch (e) { if (typeof console !== 'undefined') console.warn('v86elite art', e); }
      };
      PX.cache.delete(nkey);
      c = ps0.call(MonArt, id, size, pose, frame);
    } finally {
      ENEMIES[id] = d0;
      if (DET) { if (hadD) DET[form] = oldD; else delete DET[form]; }
      if (hadC) PX.cache.set(nkey, oldC); else PX.cache.delete(nkey);
    }
    PX.cache.set(key, c);
    return c;
  },
  // 圖鑑用的圖：跟 Bestiary.sprite 一樣裁成正方形，只是先描好邊（還沒遇過的剪影不描邊，描了邊的剪影會糊成一團）
  sprite(id, scale, dark) {
    const key = id + ':' + scale + (dark ? ':d' : '');
    if (Elite86.urls[key]) return Elite86.urls[key];
    const size = Explore.foeW ? Math.max(24, Explore.foeW(id) / 2) : 24;
    let src;
    Elite86.drawEl = id;
    try { src = typeof MonArt !== 'undefined' ? MonArt.sprite(id, size, 0) : Explore.enemySprite(id); } finally { Elite86.drawEl = null; }
    const pad = src.pad43;
    if (!dark) src = Elite86.aura(src);
    let sx = 0, sy = 0, sw = src.width;
    if (pad) {
      const W = src.width, d = src.getContext('2d').getImageData(0, 0, W, W).data, base = W - 2 * pad;
      let x0 = W, x1 = -1, y0 = W, y1 = -1;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= 0) { sw = Math.min(W, Math.max(base, x1 - x0 + 1, y1 - y0 + 1)); sx = Math.max(0, Math.min(W - sw, Math.round((x0 + x1 + 1 - sw) / 2))); sy = Math.max(0, Math.min(W - sw, Math.round((y0 + y1 + 1 - sw) / 2))); }
    }
    const k = Math.max(1, Math.round(16 * scale / sw));
    const c = PX.canvas(sw * k, sw * k), g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(src, sx, sy, sw, sw, 0, 0, c.width, c.height);
    if (dark) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3a2450'; g.fillRect(0, 0, c.width, c.height); }
    return (Elite86.urls[key] = c.toDataURL());
  },

  // ---------- 圖鑑 ----------
  card(id) {
    const e = Elite86.get(id), met = Elite86.met(id), key = Elite86.key(id), st = !met ? 'unk' : e.k > 0 ? 'got' : 'seen';
    return `<button class="bx-card bx86c ${st} ${Bestiary.sel === key ? 'on' : ''}" data-act="bxPick" data-id="${key}">
      <img src="${Elite86.sprite(id, 3, !met)}" alt=""><b>${met ? Elite86.name(id) : '？？？'}</b><small>${st === 'unk' ? '未遭遇' : st === 'got' ? `×${e.k}` : '未擊敗'}</small></button>`;
  },
  dropList(id) {
    const d = ENEMIES[id], out = [];
    const ng = Elite86.ng();
    // v89：隨機遇到的異種掉食材的機會乘 EX_ELITE_DROP；只在劇情裡出現的（ELITE86.OWN）照原本的機會，也不掉另外那一樣
    const own = !!ELITE86.OWN[id], km = own || typeof EX_ELITE_DROP === 'undefined' ? 1 : EX_ELITE_DROP;
    const ing = (d.drop ? [d.drop] : []).concat(!own && Array.isArray(d.drops) ? d.drops : []);
    for (const x of ing) if (x && INGREDIENTS[x[0]] && !out.some(o => o.k === 'i:' + x[0])) out.push({ k: 'i:' + x[0], name: INGREDIENTS[x[0]].name + '（食材）', rate: Bestiary.ingRateText(id, x, km) });   // v90：照等級算
    out.push({ k: 'money', name: '銅錢', rate: '必掉' });
    if ((d.tags || []).some(t => t === 'stone' || t === 'machine')) out.push({ k: 'stone', name: '石材', rate: '50%' });   // v112：機關也掉石材
    if (typeof POTIONS !== 'undefined') {
      if (POTIONS.salve) out.push({ k: 'p:salve', name: POTIONS.salve.name, rate: '40%' });
      if (POTIONS.qipill) out.push({ k: 'p:qipill', name: POTIONS.qipill.name, rate: ng ? '8%' : '15%' });
      if (ng && POTIONS.qidew) out.push({ k: 'p:qidew', name: POTIONS.qidew.name, rate: '8%' });
    }
    if (typeof WARP !== 'undefined') out.push({ k: 'warp', name: WARP.name, rate: `${Math.round(WARP.drop.elite * 100)}%` });
    if (typeof FARM !== 'undefined' && ng) out.push({ k: 'seed', name: FARM.seedName.huiguang, rate: `${Math.round(FARM.seedDrop.elite * 100)}%（鏡淵 ${Math.round(FARM.seedDrop.jing * 100)}%）` });
    return out;
  },
  // 遇過就全部列出來；拿到過的才標數量
  dropsHTML(id, e) {
    const d = (e && e.d) || {};
    const cell = (x) => {
      const got = d[x.k];
      let ic = '', name = x.name;
      try { const r = Bestiary.dropIcon(x); ic = r.ic; name = r.name; } catch (er) { }
      return `<li class="got"><span class="bxd-ic">${ic}</span><span class="bxd-n">${name}${x.rate ? `<small>${x.rate}</small>` : ''}${got ? `<i>×${got}</i>` : ''}</span></li>`;
    };
    return `<div class="bxd-w"><ul class="bxd-l">${Elite86.dropList(id).map(cell).join('')}</ul></div>`;
  },
  detail(id) {
    const e = Elite86.get(id), d = ENEMIES[id];
    if (!Elite86.met(id)) return `<div class="bx-detail bx86d"><img class="bx-big" src="${Elite86.sprite(id, 5, true)}" alt=""><div><h3>？？？<span class="bx86-tag">異種</span></h3><p class="hint">還沒遇過這種異種。</p></div></div>`;
    // v100：異種的等級照樓層等級（這一輪的）
    const flv = (w) => { const f = typeof Elite100 !== 'undefined' && DUNGEONS[w.area] ? (DUNGEONS[w.area].floors || []).find((x) => x && x.id === w.floor) : null; return f && Number.isFinite(f.lv) ? f.lv : w.lv; };
    const where = Bestiary.where(id).map((w) => `${w.name}<small>Lv ${Elite86.isVar(id) ? flv(w) : w.lv}</small>`).join('、') || '？？？';
    const kin = Elite86.isVar(id) ? `<div class="bx-row"><b>同類</b><button class="bx86-link" data-act="bxPick" data-id="${id}">${Bestiary.get(id) ? d.name : '？？？'}</button></div>` : '';
    let el = '', res = '', msk = '';
    try { if (typeof EL56UI !== 'undefined' && EL56UI.grid) el = EL56UI.grid(id); } catch (er) { }
    try { const t = typeof Res65 !== 'undefined' && Res65.resHTML ? Res65.resHTML(id) : ''; if (t) res = `<div class="bx-row res65"><b>抗性</b><span class="res84s">${t}</span></div>`; } catch (er) { }
    try { msk = (typeof Elite100 !== 'undefined' && Elite100.row(id)) || (typeof MSK42 !== 'undefined' && MSK42.row ? MSK42.row(id) : ''); } catch (er) { }   // v100：異種寫自己的招式
    const mirror = d.mirror ? `<div class="bx-mech"><b>特性【鏡壁】</b>群體攻擊對牠沒有作用。</div>` : '';
    // v100：還沒打倒過，只記名字、模樣和出沒的地方
    if (!(e.k > 0)) return `<div class="bx-detail bx86d"><img class="bx-big bx86b" src="${Elite86.sprite(id, 5)}" alt=""><div>
      <h3>${Elite86.name(id)}<span class="bx86-tag">異種</span></h3>
      <div class="bx-tags">${Bestiary.tagChips(id)}</div>
      ${kin}<div class="bx-row"><b>出沒</b>${where}</div>${mirror}
      <p class="hint">還沒打倒過。打倒之後才會記下習性與掉落物。</p></div></div>`;
    const tips = [];
    if ((d.def || 1) >= 1.3) tips.push('外殼堅硬');
    if ((d.atk || 1) >= 1.1) tips.push('攻擊兇猛');
    if ((d.hp || 1) >= 1.2) tips.push('特別耐打');
    const date = (n) => (n != null && typeof State !== 'undefined' && State.dateStr ? State.dateStr(n) : '？');
    const rec = `${e.k > 0 ? `打倒 ${e.k} 次・遇過最高 Lv ${e.lv || d.L}` : '還沒打倒過'}・初次遭遇：${date(e.m != null ? e.m : e.f)}`;
    return `<div class="bx-detail bx86d"><img class="bx-big bx86b" src="${Elite86.sprite(id, 5)}" alt=""><div>
      <h3>${Elite86.name(id)}<span class="bx86-tag">異種</span></h3>
      <div class="bx-tags">${Bestiary.tagChips(id)}</div>
      <p>${Elite86.info(id)}</p>
      ${kin}${el}${res}
      <div class="bx-row"><b>出沒</b>${where}</div>
      <div class="bx-row"><b>紀錄</b>${rec}</div>
      ${mirror}${msk}
      ${tips.length ? `<div class="bx-row"><b>習性</b>${tips.join('；')}</div>` : ''}
      <div class="bx-row bxd"><b>掉落</b>${Elite86.dropsHTML(id, e)}</div>
    </div></div>`;
  },
  // 一般妖物那一頁：遇過牠的異種，就多一行連過去
  kinRow(id) {
    if (!Elite86.isVar(id) || !Elite86.met(id)) return '';
    const e = Elite86.get(id);
    return `<div class="bx-row"><b>異種</b><button class="bx86-link" data-act="bxPick" data-id="el:${id}">${Elite86.name(id)}</button>${e.k ? `<small>打倒 ${e.k} 次</small>` : ''}</div>`;
  },
  // 圖鑑整頁：異種的卡片接在同類的卡片後面；上面的總數多一段「異種」
  inject(h) {
    for (const id of Elite86.shown()) {
      if (!Elite86.isVar(id)) continue;
      // 只找圖鑑格子裡的卡片（詳細資料裡「同類」那一行的連結也帶 data-id，不能插在那裡）
      const m = new RegExp(`<button class="bx-card[^>]*data-id="${id}"[^>]*>[\\s\\S]*?</button>`).exec(h);
      if (!m) continue;
      const end = m.index + m[0].length;
      h = h.slice(0, end) + Elite86.card(id) + h.slice(end);
    }
    const sum = h.indexOf('<div class="bx-sum">');
    if (sum >= 0) {
      const close = h.indexOf('</div>', sum);
      if (close >= 0) h = h.slice(0, close) + `<span class="bx86-sum">異種 <b>${Elite86.gotCount()}</b>／${Elite86.shown().length}</span>` + h.slice(close);
    }
    return h;
  },
  // 遇敵、戰鬥畫面：名字旁邊的「異種」小牌子
  decorate() {
    if (typeof document === 'undefined' || Explore.headless) return;
    const r = Explore.run;
    if (!r || !(r.battle ? r.battle.el86 : r.encounter && r.encounter.opts && r.encounter.opts.el86)) return;
    const box = document.querySelector('.ex-enemy');
    if (!box || box.querySelector('.bx86-chip')) return;
    const b = box.querySelector(':scope > b');
    if (b) b.insertAdjacentHTML('afterend', '<span class="bx86-chip">異種</span>');
  },
};

// 劇情妖物換成仙俠的名字（圖鑑、戰鬥都用這個）
(function () {
  if (typeof ENEMIES === 'undefined') return;
  for (const id in ELITE86.OWN) {
    if (!ENEMIES[id]) continue;
    ENEMIES[id].name = ELITE86.OWN[id][0];
    if (typeof BESTIARY_INFO !== 'undefined') BESTIARY_INFO[id] = ELITE86.OWN[id][1];
  }
})();

// ---------- 掛上去 ----------
(function () {
  if (typeof Explore === 'undefined' || typeof ENEMIES === 'undefined') return;
  const E = Explore;

  // 隨機遇敵：一周目也會遇到異種；這次的妖物有沒有異種，在 encounter 裡再看
  E.ngElite = function () {
    const r = E.run;
    if (!r || r.arena || (r.area && r.area.town)) return {};
    return Math.random() < Elite86.chance(r) ? { elite: true, el86: true } : {};
  };

  const fn0 = E.foeName;
  E.foeName = function (id, opts) {
    if (opts && opts.el86 && Elite86.isVar(id)) return Elite86.name(id);
    return fn0.apply(this, arguments);
  };
  const dl0 = E.dangerLv;
  E.dangerLv = function (en, L) {
    const v = dl0.apply(this, arguments);
    return en && en.opts && en.opts.el86 ? v + ELITE86.DANGER : v;
  };

  // 遇敵：這次的妖物沒有異種，就換成這一層有異種的那一種；這一層都沒有，就當一般的
  const enc0 = E.encounter;
  E.encounter = function (spec, opts, loot) {
    let id = typeof spec === 'string' ? spec : spec && spec.id;
    let o = opts || {};
    if (o.el86 && !Elite86.isVar(id)) {
      const alt = Elite86.floorPick();
      if (alt) { spec = alt; id = alt.id; }
      else { o = Object.assign({}, o); delete o.el86; delete o.elite; }
    }
    if (!o.el86) return enc0.call(this, spec, o, loot);
    const out = enc0.call(this, spec, o, loot);
    if (!E.headless && E.run && E.run.encounter && E.run.encounter.opts === o) { E.log(U.pick(ELITE86.ENC), 'fight'); Elite86.seen(id); E.render(); }
    else Elite86.seen(id);
    return out;
  };

  // 開打：有異種的妖物以精英身分出手，就是異種（寶箱跳出來的、劇情精英戰都算）
  const sb0 = E.startBattle;
  E.startBattle = function (spec, opts) {
    const id = typeof spec === 'string' ? spec : Array.isArray(spec) ? spec[0] : spec && spec.id;
    let o = opts || {};
    const arena = !!(E.run && E.run.arena);
    if (o.elite && !arena && Elite86.has(id)) { if (!o.el86) o = Object.assign({}, o, { el86: true }); }
    else if (o.el86) { o = Object.assign({}, o); delete o.el86; }
    // 隨機遇到的、寶箱跳出來的才加強；劇情精英戰、本來就是首領的劇情妖物照舊
    Elite86.pend = o.el86 ? { id, mul: !o.after && Elite86.isVar(id) } : null;
    if (o.el86) Elite86.seen(id);
    try { return sb0.call(this, spec, o); } finally { Elite86.pend = null; }
  };

  // 開打前（startBattle 裡，排出手順序之前）：標上異種、加強
  const pa0 = E.passiveAuras;
  if (pa0) E.passiveAuras = function (b) {
    try {
      const P = Elite86.pend;
      if (b && !b.boss && P && b.id === P.id && !b._e86) {
        b._e86 = true; b.el86 = true; Elite86.pend = null;
        if (P.mul) {
          const M = ELITE86.MUL;
          b.hpMax = Math.round(b.hpMax * M.hp); b.hp = Math.round(b.hp * M.hp);
          b.atk *= M.atk; b.def *= M.def; b.exp = Math.round(b.exp * M.exp);
        }
        if (typeof G !== 'undefined' && G) { const e = Elite86.rec(b.id); e.lv = Math.max(e.lv || 0, b.L || 0); }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v86elite', e); }
    return pa0.apply(this, arguments);
  };

  // 異種自己的圖：Elite86.drawEl 是這一隻的時候，畫異種的配色和小特徵（MonArt.poseSprite 是戰場、圖鑑共用的那一層）
  if (typeof MonArt !== 'undefined' && MonArt.poseSprite) {
    const ps0 = MonArt.poseSprite;
    MonArt.poseSprite = function (id, size, pose, frame) {
      if (Elite86.drawEl === id && ELITE86.ART[id] && ENEMIES[id] && typeof PX !== 'undefined' && PX.cache) {
        try { return Elite86.art(ps0, id, size, pose, frame); } catch (e) { if (typeof console !== 'undefined') console.warn('v86elite art', e); }
      }
      return ps0.apply(this, arguments);
    };
  }

  // 戰場上的異種：換成異種自己的圖，再描一圈紫色妖氣（同夥比較小，大小對不上就不換）
  const es0 = E.enemySprite;
  if (es0) E.enemySprite = function (id, size) {
    let el = false;
    try { el = typeof document !== 'undefined' && Elite86.cur() === id && !!E.foeW && Math.abs((size || 24) - E.foeW(id, true) / 2) <= 0.6; } catch (e) { el = false; }
    if (!el) return es0.apply(this, arguments);
    let c;
    Elite86.drawEl = id;
    try { c = es0.apply(this, arguments); } finally { Elite86.drawEl = null; }
    try { return c ? Elite86.aura(c) : c; } catch (e) { return c; }
  };

  const rn0 = E.render;
  E.render = function () {
    const out = rn0.apply(this, arguments);
    try { Elite86.decorate(); } catch (e) { }
    return out;
  };
})();

// ---------- 圖鑑 ----------
(function () {
  if (typeof Bestiary === 'undefined') return;
  // 只列這一輪會遇到的妖物：一周目不列二周目才開的祕境
  const ids0 = Bestiary.ids;
  Bestiary.ids = function () {
    const out = ids0.apply(this, arguments);
    if (Elite86.ng() || typeof NG_AREAS === 'undefined') return out;
    return out.filter((id) => !NG_AREAS.includes(Bestiary.areaOf(id)));
  };
  const k0 = Bestiary.kill;
  Bestiary.kill = function (b, drops) {
    const out = k0.apply(this, arguments);
    try { if (b && b.el86 && typeof G !== 'undefined' && G && Elite86.isVar(b.id)) Elite86.kill(b, drops); } catch (e) { if (typeof console !== 'undefined') console.warn('v86elite', e); }
    return out;
  };
  const c0 = Bestiary.card;
  Bestiary.card = function (id) {
    if (Elite86.isOwn(id)) return Elite86.card(id);
    return c0.apply(this, arguments);
  };
  const h0 = Bestiary.html;
  Bestiary.html = function () {
    const h = h0.apply(this, arguments);
    try { return typeof h === 'string' ? Elite86.inject(h) : h; } catch (e) { return h; }
  };
  const d0 = Bestiary.detail;
  Bestiary.detail = function (id) {
    if (typeof id === 'string' && id.indexOf('el:') === 0) return Elite86.detail(id.slice(3));
    if (Elite86.isOwn(id)) return Elite86.detail(id);
    const h = d0.apply(this, arguments);
    try {
      const row = typeof h === 'string' && id ? Elite86.kinRow(id) : '';
      if (!row) return h;
      const m = h.match(/<div class="bx-row"><b>出沒<\/b>[\s\S]*?<\/div>/);
      return m ? h.replace(m[0], m[0] + row) : h;
    } catch (e) { return h; }
  };
})();

// ---------- 異種的戰鬥曲 ----------
// 所有異種戰（隨機遇到、寶箱跳出來、事件裡的赤鱗蜥王、百屍陣、三目犬王、玄骨劍將）都放 BGM/異種戰鬥.mp3
// 頭目戰、比武擂台、對話指定的曲子不動；MIDI（程式合成）模式或找不到檔案時，照舊放一般戰鬥曲
(function () {
  if (typeof BGM === 'undefined' || !BGM.scene || typeof BGM_TRACKS === 'undefined') return;
  BGM_TRACKS.elite86 = '異種戰鬥';
  if (typeof BGM_RESTART !== 'undefined' && BGM_RESTART.indexOf('elite86') < 0) BGM_RESTART.push('elite86');
  if (typeof SYN_TRACKS !== 'undefined' && !SYN_TRACKS.elite86 && SYN_TRACKS.battle) SYN_TRACKS.elite86 = SYN_TRACKS.battle;
  const sc0 = BGM.scene;
  BGM.scene = function () {
    const s = sc0.apply(this, arguments);
    try {
      if (s !== 'battle' && s !== 'battle2' && s !== 'battle3') return s;   // 只換一般戰鬥那三級
      const r = typeof Explore !== 'undefined' ? Explore.run : null, b = r && r.battle;
      if (!b || r.over || r.arena || b.boss || !b.el86) return s;
      return 'elite86';
    } catch (e) { return s; }
  };
})();
