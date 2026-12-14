// ============================================================
//  v101：料理評審各自有自己的長相，客人的樣子變多
//  ・新的頭飾和鬍子（HAIR_STYLES）：八字鬍、山羊鬍、粗眉、瓜皮帽、兜帽、帷帽的紗、髮冠、烏紗帽、穿過髮髻的簪子
//  ・新的衣服剪裁（Char43.OUTFIT）：胖身材、圍裙、短打
//  ・新的隨身東西（Char43.TRAIT）：斧頭、鋤頭、菜籃、摺扇、毛筆、元寶、餐巾、菜刀、錫杖、佩刀、糖葫蘆、
//    藥箱、煙斗、茶壺、包袱、藥草、葫蘆、包子、油紙傘、仙桃、書本、拂塵、手杖
//  ・十三位副審各有長相（JUDGE_LOOK101 → DUEL_JUDGES[id].look）；黃衣貴客、晏七味分得開
//  ・賽前主審介紹完，副審自己說一句（JUDGE_SAY101，第一次上場和再次上場各一句；v46duel.js 的 introLines 讀它）
//  ・副審在排菜畫面、比賽畫面、準備畫面的情報列都用頭像；比賽時評到自己那一項會點頭或皺眉（Duel.sideReact）
//  ・每一類客人有好幾種樣子（GUEST_TYPES[k].looks，sim.js 的 makeGuestLook 照它挑）
//    looks 每一項：w 權重；hair、cloth、acc、accent、skin 可以是陣列（隨機挑一個）；
//    g 是男女（'m'／'f'），t 是住店時的稱呼（{s} 換成姓，沒寫就照 LODGER_TITLE），n 是名單、紀錄上的身分（沒寫就用類型名稱）；這三個是 v104 加的
//    style 是「髮型組合」的陣列，例如 [['hat'], ['topknot', 'beard']]；fig 是 v43char.js 的畫法（outfit、bangs、eye、eyeCol、trait）
//  ・畫法的入口在 v43char.js：外觀帶 fig 就照 fig 畫（specOf），Char43.OUTFIT／Char43.TRAIT 給這裡登記，配飾用的固定色 G Y n N t T
//  （載入順序：index.html 最後面，v100bgm 之後）
// ============================================================

// ---------- 1. 新的頭飾和鬍子（12×18 格子，[列, 起始欄, 字串]） ----------
if (typeof HAIR_STYLES !== 'undefined') Object.assign(HAIR_STYLES, {
  mustache: [[9, 3, 'hh..hh']],                                   // 八字鬍
  goatee: [[9, 5, 'hh'], [10, 5, 'hh']],                          // 山羊鬍
  brows: [[6, 4, 'h..h']],                                        // 粗眉
  cap: [[0, 0, '.....oo.....'], [1, 0, '....obbo....'], [2, 0, '...oaaaao...'], [3, 0, '..oaaaaaao..'], [4, 0, '.oAAAAAAAAo.']],   // 瓜皮帽，頂上一顆結
  hood: [[2, 0, '...oooooo...'], [3, 0, '..oaaaaaao..'], [4, 0, '.oaaaaaaaao.'], [5, 0, '.oaAhhhhAao.'], [6, 0, '.oa......ao.'], [7, 0, '.oa......ao.'], [8, 0, '.oa......ao.']],   // 兜帽
  veil: [[5, 0, 'w..........w'], [6, 0, 'w..........w'], [7, 0, 'w..........w'], [8, 0, 'W..........W'], [9, 0, 'W..........W'], [10, 0, 'w..........w']],   // 帷帽垂下來的紗（跟 hat 一起用）
  guan: [[0, 0, '....obbo....'], [1, 0, '....obbo....']],             // 髮髻上的小冠（跟 topknot 一起用）
  kpin: [[1, 2, 'aa'], [1, 8, 'aa']],                               // 橫穿過髮髻的簪子（跟 topknot 一起用）
  wusha: [[1, 0, '...oooooo...'], [2, 0, '..oaaaaaao..'], [3, 0, 'aaoaaaaaaoaa'], [4, 0, '.oAAAAAAAAo.']],   // 烏紗帽，兩邊有帽翅
});

// ---------- 2. 新的衣服剪裁（第 10～15 列，每列 12 字） ----------
if (typeof Char43 !== 'undefined' && Char43.OUTFIT) Object.assign(Char43.OUTFIT, {
  // 胖身材：肩膀、肚子寬一格，手在最外側
  stout: [
    '...owbBwo...',
    '.oLcwcccCCo.',
    'osLcwbcccCso',
    '.oCbBbbbBbo.',
    '.oLccwcccCo.',
    '.ocLcwccCCo.',
  ],
  // 圍裙：圍裙的顏色跟頭巾（acc）一樣
  apron: [
    '...obccbo...',
    '..oLcccCCo..',
    '.osLaaaaCso.',
    '..obaaaabo..',
    '..oLaaAaCo..',
    '.ocLaaAaCko.',
  ],
  // 短打：領口敞開、草繩當腰帶，做粗活的人穿
  short: [
    '...osccso...',
    '..oLcsscCo..',
    '.osLcccCCso.',
    '..otTttTto..',
    '..oLcccCCo..',
    '.ocLcKcCCko.',
  ],
});

// ---------- 3. 新的隨身東西 ----------
if (typeof Char43 !== 'undefined' && Char43.TRAIT) (function () {
  const T = Char43.TRAIT;
  const at = (g, x, y) => (g[y] && g[y][x]) || '.';
  const back = (g, put, x, y, ch) => { if (at(g, x, y) === '.') put(g, x, y, ch); };   // 放在身後：只畫在空白的格子
  const col = (g, put, x, y0, y1, ch) => { for (let y = y0; y <= y1; y++) put(g, x, y, ch); };
  // 斧頭：扛在右肩後面
  T.axe = (g, w, put) => { put(g, 10, 3, 'v'); put(g, 11, 3, 'V'); put(g, 11, 4, 'v'); col(g, put, 11, 5, 10, 't'); };
  // 鋤頭
  T.hoe = (g, w, put) => { put(g, 9, 2, 'V'); put(g, 10, 2, 'v'); put(g, 11, 2, 'T'); col(g, put, 11, 3, 10, 't'); };
  // 左手挽著菜籃，籃裡露出一把青菜
  T.basket = (g, w, put) => { put(g, 0, 12, 'n'); put(g, 0, 13, 't'); put(g, 1, 13, 't'); put(g, 0, 14, 'T'); put(g, 1, 14, 'T'); };
  // 摺扇
  T.fan = (g, w, put) => { put(g, 10, 10, 'w'); put(g, 11, 10, 'w'); put(g, 11, 11, 'W'); put(g, 10, 11, 't'); };
  // 毛筆
  T.brush = (g, w, put) => { put(g, 10, 11, 't'); put(g, 11, 10, 't'); put(g, 11, 9, 'u'); };
  // 胸前捧著一錠元寶
  T.ingot = (g, w, put) => { put(g, 4, 12, 'Y'); put(g, 5, 12, 'G'); put(g, 6, 12, 'G'); put(g, 7, 12, 'Y'); put(g, 5, 11, 'G'); put(g, 6, 11, 'Y'); };
  // 領口塞著一條餐巾
  T.bib = (g, w, put) => { put(g, 4, 11, 'w'); put(g, 5, 11, 'w'); put(g, 6, 11, 'w'); put(g, 7, 11, 'w'); put(g, 5, 12, 'w'); put(g, 6, 12, 'W'); };
  // 右手提著菜刀
  T.cleaver = (g, w, put) => { put(g, 10, 12, 'T'); put(g, 10, 13, 'v'); put(g, 11, 13, 'v'); put(g, 10, 14, 'V'); put(g, 11, 14, 'V'); };
  // 錫杖：頂上一個金環
  T.staff = (g, w, put) => { put(g, 11, 1, 'G'); put(g, 10, 2, 'G'); put(g, 11, 2, 'Y'); put(g, 11, 3, 'G'); put(g, 11, 4, 'v'); col(g, put, 11, 5, 16, 'V'); };
  // 左腰掛著一把刀
  T.saber = (g, w, put) => { put(g, 1, 12, 'T'); put(g, 1, 13, 'Y'); col(g, put, 0, 14, 16, 'T'); put(g, 0, 17, 'Y'); };
  // 糖葫蘆
  T.candy = (g, w, put) => { put(g, 10, 11, 't'); put(g, 11, 10, 't'); col(g, put, 11, 7, 9, 'r'); };
  // 背著藥箱，斜背帶
  T.medbox = (g, w, put) => { put(g, 0, 10, 't'); put(g, 1, 10, 't'); put(g, 0, 11, 'T'); put(g, 1, 11, 't'); put(g, 0, 12, 'T'); put(g, 3, 11, 'T'); put(g, 4, 12, 'T'); };
  // 嘴裡叼著煙斗，冒一縷煙
  T.pipe = (g, w, put) => { put(g, 8, 9, 'T'); put(g, 9, 9, 't'); put(g, 10, 9, 't'); put(g, 10, 8, 'T'); back(g, put, 11, 7, 'W'); };
  // 茶博士：肩上搭著布巾，左手提著茶壺
  T.teapot = (g, w, put) => { put(g, 8, 10, 'w'); put(g, 9, 11, 'w'); put(g, 0, 11, 'v'); put(g, 1, 11, 'V'); put(g, 0, 12, 'v'); put(g, 0, 13, 'V'); put(g, 1, 13, 'v'); };
  // 背上的包袱，胸前打個結
  T.bundle = (g, w, put) => { put(g, 0, 10, 'a'); put(g, 1, 10, 'a'); put(g, 0, 11, 'A'); put(g, 1, 11, 'a'); put(g, 7, 12, 'a'); };
  // 手上一把藥草
  T.herbs = (g, w, put) => { put(g, 10, 10, 'n'); put(g, 11, 9, 'n'); put(g, 11, 10, 'N'); put(g, 10, 11, 't'); };
  // 腰間兩邊各掛著葫蘆（晏七味）
  T.gourds = (g, w, put) => { put(g, 2, 13, 'Y'); put(g, 1, 14, 'G'); put(g, 2, 14, 'G'); put(g, 9, 13, 'Y'); put(g, 9, 14, 'G'); put(g, 10, 14, 'G'); };
  // 右腰一只酒葫蘆
  T.gourd = (g, w, put) => { put(g, 9, 13, 'Y'); put(g, 9, 14, 'G'); put(g, 10, 14, 'G'); };
  // 手上拿著包子
  T.baozi = (g, w, put) => { put(g, 10, 11, 'w'); put(g, 11, 11, 'w'); put(g, 11, 10, 'W'); };
  // 油紙傘：傘面在頭的後面
  T.parasol = (g, w, put) => {
    for (let x = 7; x <= 11; x++) back(g, put, x, 0, x === 7 || x === 11 ? 'A' : 'a');
    for (let x = 6; x <= 11; x++) back(g, put, x, 1, 'a');
    for (let x = 9; x <= 11; x++) back(g, put, x, 2, 'A');
    col(g, put, 11, 3, 11, 't');
  };
  // 仙桃
  T.peach = (g, w, put) => { put(g, 10, 11, 'm'); put(g, 11, 11, 'm'); put(g, 11, 10, 'n'); };
  // 書本
  T.book = (g, w, put) => { put(g, 10, 10, 'u'); put(g, 11, 10, 'w'); put(g, 10, 11, 'u'); put(g, 11, 11, 'w'); };
  // 拂塵
  T.whisk = (g, w, put) => { put(g, 10, 11, 't'); put(g, 10, 10, 'T'); put(g, 11, 10, 'w'); put(g, 11, 11, 'w'); put(g, 11, 12, 'W'); put(g, 11, 13, 'w'); };
  // 手杖
  T.cane = (g, w, put) => { put(g, 11, 9, 'T'); col(g, put, 11, 10, 17, 't'); };
})();

// ---------- 4. 料理評審 ----------
// 副審的長相（名字、偏好、為什麼坐在評審席上，見 duel.js 的 DUEL_JUDGES、v46duel.js 的 JUDGE_WHY46）
const JUDGE_LOOK101 = {
  // 老饕：到處賒帳的胖子，領口塞著餐巾
  gourmet: { skin: '#efc39f', hair: '#4a3a30', style: ['topknot', 'mustache'], acc: '#c8a050', cloth: '#8a3a3a', clothS: '#6a2a2a', accent: '#e0b060', pants: '#3a2a20', fig: { outfit: 'stout', bangs: 'neat', eye: 'smile', eyeCol: '#3a2418', trait: 'bib' } },
  // 老師傅：掌了四十年勺，白廚帽、白鬍子，手上還提著菜刀
  master: { skin: '#e3b08a', hair: '#d8d4cc', style: ['toque', 'beard', 'brows'], acc: '#f6f2ea', cloth: '#f0ece0', clothS: '#c8c0b0', accent: '#5a4a3a', pants: '#4a4038', fig: { outfit: 'chef', bangs: 'neat', eye: 'sharp', eyeCol: '#2a2018', trait: 'cleaver' } },
  // 文人：寫吃的書寫到沒錢，髮髻插簪，拿著毛筆
  poet: { skin: '#f6d3b3', hair: '#2b2230', style: ['topknot', 'kpin'], acc: '#c8b070', cloth: '#b8d0dc', clothS: '#8aa8b8', accent: '#4a6a8a', pants: '#4a5060', fig: { outfit: 'scholar', bangs: 'swept', eye: 'gentle', eyeCol: '#283a5a', trait: 'brush' } },
  // 富商：出錢買桌椅的人，金色綢衣，捧著元寶
  rich: { skin: '#f3cba8', hair: '#2b2230', style: ['scholarcap', 'mustache'], acc: '#6a2a1a', cloth: '#e0b030', clothS: '#b08818', accent: '#a02a2a', pants: '#5a3a20', fig: { outfit: 'stout', bangs: 'neat', eye: 'smile', eyeCol: '#3a2414', trait: 'ingot' } },
  // 街坊大娘：藍頭巾、藍圍裙，挽著菜籃
  folk: { skin: '#e3b08a', hair: '#3b2a22', style: ['bun', 'kerchief'], acc: '#4a7ab0', cloth: '#c86a5a', clothS: '#a04a3a', accent: '#e8d8b0', pants: '#4a3a30', fig: { outfit: 'apron', bangs: 'part', eye: 'smile', eyeCol: '#3a2418', trait: 'basket' } },
  // 行腳僧：灰褐僧衣，拄著錫杖
  monk: { skin: '#d8a880', hair: '#d8a880', style: ['bald'], acc: '#8a6a3a', cloth: '#8a8070', clothS: '#6a6254', accent: '#c07a3a', pants: '#4a4438', fig: { outfit: 'monk', bangs: 'bald', eye: 'gentle', eyeCol: '#2a2018', trait: 'staff' } },
  // 鏢頭：掀不動的大漢，濃眉大鬍子，腰上掛刀
  escort: { skin: '#e0a878', hair: '#3a2a24', style: ['topknot', 'beard', 'brows'], acc: '#c83a2a', cloth: '#3a3a48', clothS: '#26263a', accent: '#c83a2a', pants: '#2a2a30', fig: { outfit: 'armor', bangs: 'spiky', eye: 'sharp', eyeCol: '#2a1810', trait: 'saber' } },
  // 小童：雙髻、橘衣，手上一串糖葫蘆
  child: { skin: '#f8e0c8', hair: '#2b2230', style: ['twinbuns'], acc: '#e04848', cloth: '#e8703a', clothS: '#c0502a', accent: '#f0d060', pants: '#5a3a6a', fig: { outfit: 'kid', bangs: 'fringe', eye: 'bright', eyeCol: '#2a1810', trait: 'candy' } },
  // 郎中：瓜皮帽、山羊鬍，背著藥箱
  doctor: { skin: '#f0c8a0', hair: '#6a6058', style: ['cap', 'goatee'], acc: '#2a2a34', cloth: '#5a7488', clothS: '#40566a', accent: '#d8d0b8', pants: '#3a3a40', fig: { outfit: 'herb', bangs: 'neat', eye: 'gentle', eyeCol: '#28303a', trait: 'medbox' } },
  // 船老大：曬得黝黑，白頭巾、八字鬍，叼著煙斗
  sailor: { skin: '#c88a5a', hair: '#2a2420', style: ['bandana', 'mustache'], acc: '#e8e0cc', cloth: '#34587a', clothS: '#223e5a', accent: '#c8a868', pants: '#2a3440', fig: { outfit: 'sea', bangs: 'spiky', eye: 'sharp', eyeCol: '#1c3050', trait: 'pipe' } },
  // 茶博士：黑瓜皮帽、肩上搭布巾，提著茶壺
  tea: { skin: '#efc39f', hair: '#2b2230', style: ['cap'], acc: '#2a3a2a', cloth: '#5a8a5a', clothS: '#3e6a3e', accent: '#e8dcc0', pants: '#3a3a2a', fig: { outfit: 'innkeeper', bangs: 'part', eye: 'smile', eyeCol: '#2a3020', trait: 'teapot' } },
  // 異鄉客：風塵僕僕，兜帽、背著包袱
  homesick: { skin: '#e3b08a', hair: '#3b2a22', style: ['hood'], acc: '#7a6a52', cloth: '#9a8a6a', clothS: '#76684c', accent: '#5a4a3a', pants: '#4a4030', fig: { outfit: 'wuxia', bangs: 'soft', eye: 'gentle', eyeCol: '#3a2a1a', trait: 'bundle' } },
  // 藥鋪掌櫃：花白頭髮、山羊鬍，手上一把藥草
  herbal: { skin: '#efc39f', hair: '#b8b0a4', style: ['topknot', 'goatee'], acc: '#5aa040', cloth: '#3e5e48', clothS: '#2c4636', accent: '#c8a050', pants: '#3a3a30', fig: { outfit: 'herb', bangs: 'part', eye: 'smile', eyeCol: '#2a3020', trait: 'herbs' } },
};
if (typeof DUEL_JUDGES !== 'undefined') for (const id in JUDGE_LOOK101) if (DUEL_JUDGES[id]) DUEL_JUDGES[id].look = JUDGE_LOOK101[id];

// 主審介紹完，副審自己說一句：[第一次上場, 再次上場]（接在 v46duel.js 的 JUDGE_WHY46 那句後面）
// 不說自己愛吃什麼：偏好要晚上跟住客打聽才知道
const JUDGE_SAY101 = {
  gourmet: ['賒帳歸賒帳，舌頭可不賒。菜好不好，我照實說。', '西街那家的帳，比上回東街的還多。所以今天的菜，我會吃得特別仔細。'],
  master: ['我只坐著看，不會進灶房。……除非有人把火開得太大。', '上回我一次都沒進灶房，家裡人都誇我。今天我也會忍住。'],
  poet: ['今天吃到的每一道菜，都會寫進我的書裡。寫好寫壞，就看各位了。', '第三章寫的就是上回那幾道菜。第四章寫到一半，就等今天這幾道了。'],
  rich: ['這套桌椅花了我不少錢，坐起來還真舒服。菜要是也這麼講究就好了。', '桌椅我叫人重新上過漆了。各位端菜的時候小心點，別刮花了。'],
  folk: ['原來不是發米。……也好，有得吃就行。我煮了三十年飯，好不好吃，我一嚐就知道。', '排第一個，才搶得到最好的位子。發不發米都一樣。'],
  monk: ['阿彌陀佛。貧僧只說實話，好吃就說好吃，不好吃……也只好說不好吃。', '阿彌陀佛。貧僧這回化緣的缽，特地帶了個大一點的。'],
  escort: ['我是來坐鎮的。菜我也會吃，不過誰輸了想掀桌，得先問過我。', '我把手放在桌上了。各位放心比。'],
  child: ['評審爺爺說，難吃可以吐。我會吐小聲一點。', '評審爺爺，那今天也可以吐嗎？'],
  doctor: ['各位吃不下就停，別硬撐。去年抬出去的那一位，還是我扎的針。', '針我還是帶了。各位吃到第五道，覺得撐了就舉手。'],
  sailor: ['要是有人問起我那條船，你們就說沒看過我。……菜我會好好評的。', '船我讓夥計先開走了。我晚幾天再追上去。'],
  tea: ['這壺是今年的新茶。各位評得累了，就喝一口。', '茶都準備好了。今天還是六道菜，一道一杯。'],
  homesick: ['我只是來問路的……不過既然坐下了，就嚐嚐看吧。說不定哪一道，能讓我想起回家的路。', '有人跟我說往南走，有人說往北。……先吃了再說。'],
  herbal: ['我坐在這裡，就聞得到灶房裡每一口鍋的味道。各位做菜的時候，別以為我沒注意。', '先說好，上回那兩錢甘草，確實是多放了。我今天還是這麼說。'],
};

// 黃衣貴客（微服的聖上）：髮髻上一頂金冠，手上一把摺扇；晏七味：腰上掛著葫蘆。兩人原本長得幾乎一樣
if (typeof EMPEROR !== 'undefined' && EMPEROR.judge && EMPEROR.judge.look) Object.assign(EMPEROR.judge.look, { style: ['topknot', 'guan', 'beard'], fig: { outfit: 'official', bangs: 'neat', eye: 'sharp', eyeCol: '#2a1a10', trait: 'fan' } });
if (typeof QIWEI !== 'undefined' && QIWEI.look) Object.assign(QIWEI.look, { hair: '#5a5a64', fig: { outfit: 'wuxia', bangs: 'swept', eye: 'smile', eyeCol: '#2a2a20', trait: 'gourds' } });

if (typeof Duel !== 'undefined') Object.assign(Duel, {
  // 副審的頭像（沒有長相的話用原本的圖示）
  sideFace(id) {
    const J = DUEL_JUDGES[id];
    if (!J) return '';
    return J.look && typeof portraitURL === 'function' ? `<img class="pt jf101" src="${portraitURL(J.look, 3)}" alt="">` : (J.icon || '');
  },
  // 比賽畫面上方的副審席
  sidePanel() {
    const S = (this.dm && this.dm.side) || [];
    if (!S.length) return '';
    return `<div class="ds-panel jt101"><small>副審</small>${S.map(sd => `<span class="js101" data-j="${sd.id}">${this.sideFace(sd.id)}<b>${U.esc(this.sideName(sd))}</b><i class="jv101"></i></span>`).join('')}</div>`;
  },
  // 評分跳出〈副審〉那一項時，那位副審點頭（加分）或皺眉（扣分）
  sideReact(k, v) {
    const m = /^〈(.+)〉$/.exec(k || '');
    if (!m || !v || typeof document === 'undefined') return;
    const id = Object.keys(DUEL_JUDGES).find(i => DUEL_JUDGES[i].name === m[1]);
    const el = id && document.querySelector(`.dshow .js101[data-j="${id}"]`);
    if (!el) return;
    el.classList.remove('up', 'down'); void el.offsetWidth; el.classList.add(v > 0 ? 'up' : 'down');
    const t = el.querySelector('.jv101'); if (t) t.textContent = (v > 0 ? '+' : '') + v;
  },
});

// ---------- 5. 客人的樣子 ----------
const GUEST_LOOK101 = {
  farmer: [
    { w: 3, g: 'm', hair: ['#2b2230', '#3b2a22'], style: [['hat'], ['short']], cloth: ['#8a7a5a', '#6a6a4a'], acc: '#c8a868', fig: { outfit: 'short', bangs: 'spiky', trait: 'axe' } },                                                   // 樵夫
    { w: 2, g: 'm', n: '農夫', hair: ['#2b2230', '#4a3a28'], style: [['kerchief'], ['short', 'mustache']], cloth: ['#6a7a4a', '#8a7a5a', '#5a6a7a'], acc: ['#e8e0cc', '#7a8a5a'], fig: { outfit: 'short', bangs: 'neat', trait: 'hoe' } },         // 農夫
    { w: 2, g: 'f', n: '農婦', t: '{s}大嫂', hair: ['#2b2230', '#3b2a22'], style: [['kerchief', 'sidebraid'], ['bun', 'kerchief']], cloth: ['#7a8a5a', '#a87a5a', '#8a5a5a'], acc: ['#c85a4a', '#4a7ab0', '#d8b860'], fig: { outfit: 'apron', bangs: 'soft', eye: 'smile', trait: 'basket' } },   // 農婦
    { w: 1, g: 'm', n: '老農', t: '{s}老伯', hair: ['#c8c4bc', '#a8a49c'], style: [['hat', 'beard'], ['topknot', 'beard']], cloth: ['#7a6a4a', '#6a5a48'], acc: '#c8a868', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'pipe' } },             // 老農
  ],
  kid: [
    { w: 2, g: 'm', hair: ['#2b2230'], style: [['topknot'], ['twinbuns']], cloth: ['#e07050', '#5a90c0', '#6aa060'], acc: '#2b2230', fig: { outfit: 'kid', bangs: 'fringe', trait: 'candy' } },                                       // 男孩
    { w: 2, g: 'f', t: '{s}小妹', hair: ['#2b2230', '#3b2a22'], style: [['twintails'], ['twinbuns', 'flower'], ['ponytail']], cloth: ['#e890a8', '#f0b060', '#90c0e0'], acc: ['#e05070', '#f0c040'], fig: { outfit: 'kid', bangs: 'soft', trait: 'baozi' } },   // 女孩
    { w: 1, g: 'm', n: '放牛娃', hair: ['#2b2230'], style: [['hat']], cloth: ['#6a8a5a', '#8a7a5a'], acc: '#c8a868', fig: { outfit: 'short', bangs: 'spiky', trait: null } },                                                                   // 放牛娃
  ],
  scholar: [
    { w: 3, g: 'm', hair: ['#2b2230'], style: [['scholarcap'], ['topknot']], cloth: ['#d8d8cc', '#a8c0d0', '#c8d8c0'], acc: '#3a3a50', fig: { outfit: 'scholar', bangs: 'part', eye: 'gentle', trait: 'fan' } },                     // 書生
    { w: 1.5, g: 'f', n: '女書生', t: '{s}姑娘', hair: ['#2b2230', '#3b2a22'], style: [['long', 'bun', 'pin'], ['long', 'bun']], cloth: ['#d8c8e8', '#c8e0d8', '#e8e0c8'], acc: '#d0b070', fig: { outfit: 'scholar', bangs: 'soft', eye: 'gentle', trait: 'book' } },   // 女書生
    { w: 1, g: 'm', n: '秀才', t: '{s}老秀才', hair: ['#c8c4bc', '#a8a49c'], style: [['scholarcap', 'goatee'], ['topknot', 'goatee']], cloth: ['#a8a090', '#8a9aa8'], acc: '#3a3a50', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'brush' } },   // 老秀才
    { w: 0.6, g: 'm', n: '書僮', t: '書僮小{s}', hair: ['#2b2230'], style: [['twinbuns']], cloth: ['#8ab0c8', '#c8b88a'], acc: '#8a6a4a', fig: { outfit: 'kid', bangs: 'fringe', trait: 'bundle' } },                                                          // 書僮
  ],
  wanderer: [
    { w: 3, g: 'm', n: '刀客', hair: ['#2b2230', '#5a3a28'], style: [['hat'], ['ponytail', 'headband']], cloth: ['#3a3a3a', '#5a3a3a', '#3a4a5a'], acc: '#b8a070', fig: { outfit: 'wuxia', bangs: 'spiky', eye: 'sharp', trait: 'saber' } },    // 刀客
    { w: 2, g: 'f', n: '女俠', t: '{s}女俠', hair: ['#2b2230', '#3b2a22'], style: [['ponytail', 'headband'], ['long', 'bun', 'pin'], ['bun']], cloth: ['#c84a4a', '#3a5a6a', '#e8e0d0'], acc: ['#c83a3a', '#3a8a7a'], fig: { outfit: 'wuxia', bangs: 'sideR', eye: 'sharp', trait: 'backsword' } },   // 女俠
    { w: 1.5, g: 'm', n: '劍客', hair: ['#2b2230', '#1a1a24'], style: [['long'], ['long', 'headband']], cloth: ['#e0e0d8', '#4a4a5a', '#5a4a6a'], acc: '#8a8aa0', fig: { outfit: 'wuxia', bangs: 'swept', eye: 'cool', eyeCol: '#384868', trait: 'swordhilt' } },   // 劍客
    { w: 1, g: 'm', n: '浪人', hair: ['#2b2230', '#4a3020'], style: [['topknot', 'eyepatch', 'beard'], ['topknot', 'brows', 'beard']], skin: ['#d39a72', '#e3b08a'], cloth: ['#5a4030', '#3a3a3a'], acc: '#8a2a2a', fig: { outfit: 'armor', bangs: 'spiky', eye: 'sharp', trait: 'gourd' } },   // 浪人
  ],
  taoist: [
    { w: 3, g: 'm', hair: ['#2b2230', '#c8c4bc'], style: [['bun'], ['bun', 'beard']], cloth: ['#5a6aa0', '#e0d8c0'], acc: '#2b2230', fig: { outfit: 'daoist', bangs: 'neat', eye: 'gentle', trait: 'whisk' } },                       // 道士
    { w: 1.5, g: 'f', n: '道姑', t: '{s}仙姑', hair: ['#2b2230', '#3b2a22'], style: [['long', 'bun'], ['bun', 'pin']], cloth: ['#e0d8c0', '#5a6aa0', '#8aa0c0'], acc: '#c8b070', fig: { outfit: 'daoist', bangs: 'soft', eye: 'gentle', trait: 'whisk' } },   // 道姑
    { w: 0.8, g: 'm', n: '道童', t: '{s}小道長', hair: ['#2b2230'], style: [['twinbuns']], cloth: ['#5a6aa0', '#e0d8c0'], acc: '#2b2230', fig: { outfit: 'kid', bangs: 'fringe', eye: 'bright', trait: 'pouch' } },                                           // 小道童
    { w: 1, g: 'm', n: '道人', hair: ['#c8c4bc', '#2b2230'], style: [['hat', 'beard']], cloth: ['#6a7a8a', '#7a6a5a'], acc: '#c8a868', fig: { outfit: 'daoist', bangs: 'neat', eye: 'smile', trait: 'gourd' } },                              // 雲遊道人
  ],
  merchant: [
    { w: 2, g: 'm', hair: ['#2b2230'], style: [['scholarcap', 'mustache'], ['scholarcap', 'beard']], cloth: ['#a07a2a', '#7a3a2a', '#8a5a2a'], acc: '#3a2a20', fig: { outfit: 'stout', bangs: 'neat', eye: 'smile', trait: 'ingot' } },   // 胖商人
    { w: 1.5, g: 'm', n: '行商', hair: ['#2b2230', '#4a3a28'], style: [['topknot'], ['bandana']], cloth: ['#7a5a3a', '#5a6a4a'], acc: ['#5a3a2a', '#a07a4a'], fig: { outfit: 'wuxia', bangs: 'neat', eye: 'bright', trait: 'bundle' } },         // 行商
    { w: 1.2, g: 'f', n: '老闆娘', t: '{s}老闆娘', hair: ['#2b2230', '#3b2a22'], style: [['bun', 'pin'], ['bun', 'flower']], cloth: ['#a83a4a', '#7a4a8a', '#3a6a7a'], acc: '#f0c060', fig: { outfit: 'innkeeper', bangs: 'soft', eye: 'smile', trait: 'coin' } },   // 女掌櫃
    { w: 1, g: 'm', n: '胡商', hair: ['#2b2230', '#4a2a1a'], style: [['turban', 'beard']], skin: ['#d39a72', '#c88a5a'], cloth: ['#3a6a8a', '#8a3a5a'], acc: ['#f0ead8', '#c84a3a'], accent: '#e0b040', fig: { outfit: 'desert', bangs: 'neat', eye: 'bright', trait: 'gem' } },   // 胡商
  ],
  lady: [
    { w: 2.5, g: 'f', hair: ['#2b2230', '#3b2a22'], style: [['long', 'flower'], ['bun', 'flower']], cloth: ['#e080a0', '#a080c0', '#f0c0c0'], acc: '#f0d060', fig: { outfit: 'innkeeper', bangs: 'soft', eye: 'gentle', trait: 'pendant' } },   // 千金
    { w: 1.5, g: 'f', hair: ['#2b2230', '#3b2a22'], style: [['long', 'bun', 'pin'], ['bun', 'pin']], cloth: ['#f0d8e0', '#d8e8f0', '#e8d8f0'], acc: ['#e06080', '#80a0d0', '#d8a040'], fig: { outfit: 'innkeeper', bangs: 'soft', eye: 'gentle', trait: 'parasol' } },   // 撐傘的千金
    { w: 1, g: 'f', hair: ['#2b2230'], style: [['hat', 'veil']], cloth: ['#c88aa8', '#8aa0c8'], acc: '#e8e0d0', fig: { outfit: 'dancer', bangs: 'soft', eye: 'gentle', trait: 'shawl' } },                                          // 戴帷帽的千金
    { w: 1.2, g: 'f', n: '丫鬟', t: '丫鬟小{s}', hair: ['#2b2230', '#3b2a22'], style: [['twinbuns'], ['twinbuns', 'flower']], cloth: ['#80b0a0', '#e0a080', '#a0b8d8'], acc: '#e07080', fig: { outfit: 'innkeeper', bangs: 'fringe', eye: 'bright', trait: 'scarf' } },   // 丫鬟
    { w: 1, g: 'm', n: '公子', t: '{s}家公子', hair: ['#2b2230'], style: [['topknot', 'guan']], cloth: ['#e8e0f0', '#c0d8f0', '#f0e8d0'], acc: '#e0c060', accent: '#e0c060', fig: { outfit: 'scholar', bangs: 'swept', eye: 'gentle', trait: 'fan' } },          // 小公子
  ],
  official: [
    { w: 2.5, g: 'm', hair: ['#2b2230'], style: [['wusha', 'beard'], ['wusha', 'mustache']], cloth: ['#3a5a8a', '#8a2a2a', '#3a6a4a'], acc: '#1a1a2a', fig: { outfit: 'official', bangs: 'neat', eye: 'sharp', trait: 'badge' } },   // 官老爺
    { w: 1.2, g: 'm', n: '師爺', t: '{s}師爺', hair: ['#2b2230', '#6a6058'], style: [['scholarcap', 'goatee']], cloth: ['#5a5a6a', '#6a7a5a'], acc: '#2a2a3a', fig: { outfit: 'scholar', bangs: 'part', eye: 'sharp', trait: 'fan' } },                     // 師爺
    { w: 1.2, g: 'm', n: '捕快', t: '{s}捕頭', hair: ['#2b2230'], style: [['hat'], ['cap']], cloth: ['#3a3a4a', '#8a3a2a'], acc: ['#2a2a2a', '#8a2a2a'], fig: { outfit: 'constable', bangs: 'spiky', eye: 'sharp', trait: 'saber' } },                      // 衙役
    { w: 0.8, g: 'f', n: '官夫人', t: '{s}夫人', hair: ['#2b2230', '#3b2a22'], style: [['bun', 'pin', 'flower']], cloth: ['#8a3a6a', '#3a5a8a'], acc: '#f0c060', fig: { outfit: 'dancer', bangs: 'soft', eye: 'gentle', trait: 'shawl' } },                    // 官夫人
  ],
  traveler: [
    { w: 2.5, g: 'm', hair: ['#2b2230', '#3b2a22', '#5a3a28'], style: [['hat'], ['topknot'], ['short']], cloth: ['#6a5a7a', '#5a6a5a', '#8a6a4a'], acc: '#a08050', fig: { outfit: 'wuxia', bangs: 'neat', trait: 'bundle' } },   // 旅人
    { w: 1.5, g: 'f', n: '旅人', t: '{s}姑娘', hair: ['#2b2230', '#3b2a22'], style: [['hat', 'veil'], ['kerchief', 'sidebraid'], ['hood']], cloth: ['#7a6a8a', '#8a6a4a', '#5a7a7a'], acc: ['#8a7a5a', '#a05a4a'], fig: { outfit: 'wuxia', bangs: 'soft', eye: 'bright', trait: 'bundle' } },   // 女旅人
    { w: 1.2, g: 'm', n: '挑夫', t: '{s}大哥', hair: ['#2b2230', '#4a3a28'], style: [['short', 'headband'], ['bandana']], skin: ['#d39a72', '#e3b08a'], cloth: ['#6a6a5a', '#5a5a6a'], acc: '#e8e0cc', fig: { outfit: 'short', bangs: 'spiky', trait: 'towel' } },   // 挑夫
    { w: 0.8, g: 'm', n: '旅人', t: '{s}老伯', hair: ['#c8c4bc', '#a8a49c'], style: [['hat', 'beard'], ['hood', 'beard']], cloth: ['#7a6a5a', '#5a5a5a'], acc: '#8a7a5a', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'cane' } },          // 老旅人
    { w: 0.6, g: 'm', n: '西域旅人', hair: ['#2b2230'], style: [['turban']], skin: ['#d39a72', '#c88a5a'], cloth: ['#c88a3a', '#8a5a3a'], acc: '#f0ead8', accent: '#e0b040', fig: { outfit: 'desert', bangs: 'neat', eye: 'bright', trait: 'gem' } },   // 西域旅人
  ],
  critic: [
    { w: 2, g: 'm', hair: ['#9a9490'], style: [['topknot', 'beard']], cloth: ['#4a2a4a'], acc: '#2b2230', fig: { outfit: 'scholar', bangs: 'part', eye: 'sharp', trait: 'book' } },                                                // 美食家
    { w: 1, g: 'f', n: '美食家', hair: ['#9a9490', '#2b2230'], style: [['long', 'bun', 'pin']], cloth: ['#4a2a4a', '#2a3a4a'], acc: '#c8b070', fig: { outfit: 'scholar', bangs: 'sideL', eye: 'sharp', trait: 'book' } },                             // 女美食家
  ],
  immortal: [
    { w: 1.5, g: 'm', n: '仙翁', hair: ['#f0f0f8'], style: [['bun', 'beard'], ['long', 'beard']], cloth: ['#e8f0ff', '#f0f0e0'], acc: '#a0c0e0', fig: { outfit: 'daoist', bangs: 'neat', eye: 'smile', trait: 'whisk' } },                   // 仙翁
    { w: 1.5, g: 'f', n: '仙子', t: '{s}仙子', hair: ['#f0f0f8', '#c8d8f0', '#2b2230'], style: [['long', 'halo'], ['long', 'bun', 'pin']], cloth: ['#e8f0ff', '#f0e0f0'], acc: ['#a0c0e0', '#f0e0a0'], fig: { outfit: 'dancer', bangs: 'soft', eye: 'mystic', eyeCol: '#5878c8', trait: 'shawl' } },   // 仙子
    { w: 0.8, g: 'm', n: '仙童', t: '{s}仙童', hair: ['#2b2230'], style: [['twinbuns']], cloth: ['#e8f0ff', '#f0d0d0'], acc: '#a0c0e0', fig: { outfit: 'kid', bangs: 'fringe', eye: 'mystic', eyeCol: '#5878c8', trait: 'peach' } },                        // 仙童
  ],
};
if (typeof GUEST_TYPES !== 'undefined') for (const k in GUEST_LOOK101) if (GUEST_TYPES[k]) GUEST_TYPES[k].looks = GUEST_LOOK101[k];

// 包場的客人：照原本的髮型和顏色，再分成幾種穿著
const BQ_FIG101 = {
  shangsi: [{ outfit: 'scholar', eye: 'gentle', trait: 'fan' }, { outfit: 'scholar', bangs: 'soft', eye: 'gentle', trait: 'brush' }, { outfit: 'elder', eye: 'smile', trait: 'book' }],
  duanwu: [{ outfit: 'short', bangs: 'spiky', trait: 'towel' }, { outfit: 'wuxia', bangs: 'spiky', trait: 'gourd' }, { outfit: 'apron', eye: 'smile', trait: null }],
  qixi: [{ outfit: 'dancer', bangs: 'soft', eye: 'gentle', trait: 'shawl' }, { outfit: 'innkeeper', bangs: 'soft', eye: 'smile', trait: 'pendant' }, { outfit: 'scholar', eye: 'smile', trait: 'fan' }],
  zhongqiu: [{ outfit: 'official', eye: 'sharp', trait: 'badge' }, { outfit: 'scholar', eye: 'sharp', trait: 'fan' }, { outfit: 'constable', bangs: 'spiky', eye: 'sharp', trait: null }],
  chongyang: [{ outfit: 'elder', eye: 'smile', trait: 'cane' }, { outfit: 'elder', bangs: 'part', eye: 'smile', trait: 'scarf' }, { outfit: 'stout', eye: 'smile', trait: 'peach' }],
  laba: [{ outfit: 'wuxia', bangs: 'spiky', eye: 'sharp', trait: 'saber' }, { outfit: 'wuxia', bangs: 'sideR', eye: 'sharp', trait: 'backsword' }, { outfit: 'armor', bangs: 'spiky', eye: 'sharp', trait: 'gourd' }],
};
if (typeof BANQUETS !== 'undefined' && typeof GUEST_TYPES !== 'undefined') {
  for (const b of BANQUETS) {
    const T = GUEST_TYPES['bq_' + b.id], F = BQ_FIG101[b.id];
    if (T && T.look && F) T.looks = F.map(fig => ({ w: 1, hair: T.look.hair, style: T.look.style, cloth: T.look.cloth, acc: T.look.acc, fig }));
  }
}
