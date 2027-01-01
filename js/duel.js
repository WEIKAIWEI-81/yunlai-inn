// 用途：每月料理踢館的出題、評分與結算
// ============================================================
//  踢館：料理對決（v11 改版）
//  雙方各派三位廚師、各出三道菜。評審開始前會給一句需求暗示；
//  依評審口味、時令節慶、菜的種類與品級，以及掌勺廚師的手藝評分，三道菜總分高的一方獲勝。
//  戰鬥系的月份（arena.js）在介紹完挑戰者後，會轉去比武。
// ============================================================

const TASTE_WORDS = { 清: '清爽不膩', 香: '香氣撲鼻', 鮮: '鮮得掉眉毛', 辣: '夠勁夠辣', 甜: '甜而不膩', 補: '能補身子', 醇: '滋味醇厚' };
const CAT_WORDS = { 飯麵: '一碗紮實的飯或麵', 炒菜: '鍋氣十足的炒菜', 茶酒: '一壺好茶或好酒', 點心: '精巧的點心', 蒸燉: '燉得軟爛入味的菜', 湯羹: '一碗熱湯', 甜品: '飯後的甜品', 燒烤: '炭火烤出來的菜' };
const SEASON_TALK = ['開春了，嘴裡想來點清清淡淡的。', '天這麼熱，吃不下油膩的，最好清清爽爽、帶點甜。', '秋天一到，鼻子比腿還快，聞著香味就走不動了。', '天寒地凍的，得吃點補的、辣的、醇的暖暖身子。'];
const DUEL_CATS = ['飯麵', '炒菜', '茶酒', '點心', '蒸燉', '湯羹', '甜品', '燒烤'];
// v46：三道菜各有想吃的種類（開胃／主菜／壓軸各自適合的種類）；對上一道 +DUEL_CATFIT
const DUEL_COURSE_CATS = [['湯羹', '點心', '茶酒', '炒菜'], ['飯麵', '炒菜', '蒸燉', '燒烤'], ['甜品', '點心', '茶酒', '湯羹']];
const DUEL_CATFIT = 14;

// 每月挑戰者的出題範圍（評審會從這裡挑口味與菜的種類）
const DUEL_DEMAND = {
  1: { tags: ['香', '鮮'], cats: ['飯麵', '炒菜'], n: 1 },
  2: { tags: ['甜'], cats: ['甜品', '點心'], n: 1 },
  3: { tags: ['香', '鮮', '辣'], cats: ['炒菜', '燒烤'], n: 2 },
  4: { tags: ['醇', '香'], cats: ['茶酒', '燒烤'], n: 2 },
  5: { tags: ['辣', '鮮'], cats: ['湯羹', '炒菜'], n: 2 },
  6: { tags: ['清', '補'], cats: ['蒸燉', '湯羹'], n: 2 },
  7: { tags: ['鮮', '清'], cats: ['湯羹', '炒菜'], n: 2 },
  8: { tags: ['醇', '補', '鮮'], cats: ['湯羹', '蒸燉'], n: 2 },
  9: { tags: ['甜', '香'], cats: ['點心', '甜品'], n: 2 },
  10: { tags: ['辣', '香'], cats: ['燒烤', '炒菜'], n: 2 },
  11: { tags: TAGS, cats: DUEL_CATS, n: 2 },
  12: { tags: TAGS, cats: DUEL_CATS, n: 2 },
};

// 十二月：客棧升到最高級（天下名樓），皇上會帶著御膳房的主廚們微服來訪
const EMPEROR = {
  name: '御膳房總管', title: '奉旨出宮', power: 160, minInn: 5,
  look: { skin: '#f6d3b3', hair: '#9a9490', style: ['scholarcap'], acc: '#8a2a2a', cloth: '#d0a030', clothS: '#a88020', accent: '#8a2a2a', pants: '#5a3a20' },
  team: ['御膳房總管', '御廚・尚食', '御廚・司膳'],
  judge: { name: '黃衣貴客', look: { skin: '#f3cba8', hair: '#1a1a24', style: ['topknot', 'beard'], acc: '#f0c040', cloth: '#e8b828', clothS: '#c09018', accent: '#c83a2a', pants: '#6a4a20' } },
  // v242（作者 2026-12-31「黃衣貴客來時，要有對應的轎子、然後從轎子走下來。對應該氣場」）：轎子畫在 art-10 的 [v242sedan]，走位在 ui-06 的 [v242sedan]，改字要連那邊的關鍵句一起改
  //   MOOD 接前一天門口那場抉擇的心情（Fest196.mood）；公休會把踢館往後挪，所以日期和「昨天」用算的
  get pre() {
    const J = EMPEROR.judge, k = typeof Fest196 !== 'undefined' ? Fest196.mood() : null, near = State.month() === 12 && State.dom() === 9;
    return [
      ['narr', `${State.dateStr()}，街口傳來一聲鑼，隔了一會兒又是一聲，越來越近。街上的人全都停下來，往同一個方向看。`],
      ['narr', '一頂明黃色的大轎子轉過街角。轎頂盤著一條金龍，八個轎夫踩著一樣的步子，轎簾連晃都沒有晃一下。'],
      ['narr', '不知道是誰先跪了下去，後面的人也跟著跪了一地。沒有人敢抬頭，整條街只聽得見轎夫的腳步聲。'],
      ['narr', '轎子穩穩地停在雲來客棧門口。帶路的總管快步走到轎子旁邊，彎著腰，把轎簾掀了起來。'],
      ['narr', '一位黃衣貴客從轎子裡走下來，頭上一頂金冠，一步一步走得很慢。他什麼話都沒有說，只是抬頭看了看招牌，旁邊的人連氣都不敢喘。'],
      ['narr', '這位貴客，就是出宮巡視的當今聖上。'],
      [J, '都起來吧。朕今天不巡視，只是來吃飯的。'],
      ...((EMPEROR.MOOD[k] && EMPEROR.MOOD[k](J, near ? '昨天' : '前幾天')) || []),
      ['narr', '後面兩位御廚已經捲好了袖子，跟總管站成一排，等著進灶房。'],
    ];
  },
  MOOD: {
    good: (J, d) => [[J, `${d}天還沒亮，朕在路上看見桃溪這邊亮得像白天。後來怎麼樣了？`], ['player', '後來大家都餓了，就坐下來一起吃麵。'], [J, '……聽你這麼一說，朕也餓了。']],
    well: (J, d) => [[J, `${d}天還沒亮，朕在路上看見桃溪這邊亮得像白天。掌櫃的，你的臉色不太好。`], ['player', '只是沒睡好。聖上放心，菜不會少放鹽的。'], ['narr', '你把手縮進袖子裡。手心還是燙的，不過鍋子還端得動。']],
    xian: (J, d) => [[J, '朕聽說這間客棧的地底下有水聲，躺在樓上都聽得見。今天怎麼這麼安靜？'], ['player', `以前聽得見的。${d}以後，就安靜下來了。`], ['narr', '聖上看你沒有要往下說，點了點頭，也沒有再問。']],
    mo: (J) => [['narr', '山那邊忽然低低地吼了一聲。舉旗的侍衛握緊了旗桿，跪在地上的人有一半縮了一下脖子。'], [J, '朕在路上就聽人說，桃溪的山裡最近不太平。原來是真的。'], ['player', '白天牠們不會下來。聖上請進，屋裡有火，也有熱湯。']],
    wait: (J, d) => [[J, `${d}天還沒亮，朕在路上看見桃溪這邊亮得像白天。這裡出了什麼事？`], ['narr', '你張開嘴，卻不知道該從哪裡說起。'], ['player', '……已經過去了。聖上，裡面請。'], ['narr', '聖上看了你一眼，沒有再問。']],
  },
  intro: '咱家奉旨前來。聖上聽說桃溪鎮有間「雲來客棧」名氣很大，今日特地帶御膳房來討教。',
  narr: '御膳房主廚們前來踢館！聖上親自品評，雙方各出三道菜。',
  demand: () => { const tags = U.shuffle([...TAGS]).slice(0, 2), cat = U.pick(DUEL_CATS); return { tags, cat,
    hint: ['朕的御膳房，端出來的每一道都是五星的珍饈。不夠五星的菜，朕連筷子都不動。', `朕今天想吃${CAT_WORDS[cat]}，要${tags.map(t => TASTE_WORDS[t]).join('，又要')}的。`],   // v245
    special: (r) => r.tier >= 5 ? { mul: 1, note: '' } : r.tier === 4 ? { mul: 0.6, note: '不夠五星' } : { mul: 0.35, note: '不夠五星' } }; },
  winLine: '……民間居然有這種手藝。聖上說要給你們題一塊匾。',
  loseLine: '聖上說，菜是好菜，只是還差了一口氣。來年再來嚐。',
  reward: { recipe: 'cloudfeast', money: 3000, rep: 300, tool: 'ladle' },
};

// ============================================================
//  v25：料理踢館改版
//  ・評審團：主審出題之外，還有最多兩位「副審」，各有各的偏好（加分或扣分）；沒打聽到的話，當天只看得到人、看不到偏好
//  ・三道菜有次序：開胃 → 主菜 → 壓軸（壓軸的分數 ×1.3）；三道菜的種類重複會扣分，三道三種菜系、三個種類有「一桌三味」
//  ・忌口與主題食材：主審不吃的口味、今天指定的食材
//  ・熟練度的份量加重（滿熟練 +40；不到 30 算「生疏」要扣分）
//  ・對手有一道「招牌菜」（特別強）和一道「弱項」；晚上跟住客打聽得到
//  ・臨場道具（秘製香料、青花瓷盤、醒神茶）：每道菜可以用一件
//  ・對手的實力隨月份、周目提高：一周目從第三場起很難贏，要帶著練熟的高星菜、好廚子（多半是二周目）才比較有機會
// ============================================================
const DUEL_COURSE = [{ name: '開胃', w: 1 }, { name: '主菜', w: 1 }, { name: '壓軸', w: 1.3 }];
const DUEL_MASTERY = { k: 0.4, raw: 30, rawK: 0.5 };
const DUEL_BADHAND = -15;   // v100：手藝不足扣到這裡，廚師會手忙腳亂、評審也會說火候差（兩邊共用）
const DUEL_VARIETY = { dupCat: -12, three: 12, tired: 0.85 };
const DUEL_MEAT = new Set(['pork', 'chicken', 'duck', 'beef', 'lamb', 'ham', 'fish', 'shrimp', 'crab', 'goldcarp', 'dragonshrimp', 'guibei', 'icecod', 'yinyu', 'tieshen', 'egg', 'xiaegg', 'thunderegg', 'wine', 'kaixuan']);   // 葷腥、蛋和酒
const DUEL_TABOO = -20, DUEL_FEAT = 14, DUEL_NOFEAT = -8, DUEL_CLOSE = 0.92;
const DUEL_FEAT_ING = ['chicken', 'fish', 'tofu', 'pork', 'shrimp', 'egg', 'mushroom', 'beef', 'duck', 'lamb', 'flour', 'rice'].filter(k => INGREDIENTS[k]);
// 對手的實力（v245 重做。作者 2027-01-01：「弱敵 60～80%、強敵 30～60%，依照情境與人物來做微調，有些可以設定成一定要買道具否則難贏」）
//  ・ref：每一輪、每個月，一般的客棧三道菜加起來大約幾分（三次從頭玩的實況存檔加上模擬玩家算出來的；e 是御膳房）
//  ・k：對手三道菜加起來大約是 ref 的幾倍 [弱, 平, 強]。十二月只有季冬（平）和御膳房（e）
//    第一輪一月是第一次踢館、二月贏了甜姑才會加入，這兩個月放在範圍裡最好贏的那一頭（弱的八成、強的六成）
//  ・follow：客棧的手藝比 ref 好或差多少，對手就跟著調多少（對手也是打聽過才上門的）。0 完全不跟，1 完全跟著走
//  ・form：對手當天的手感，上下差多少（沒有這個的話，同一個人不是必贏就是必輸）
//  ・sp：天璇、晏七味、食仙這些特別的對手，照他們自己的 power 乘上去
//  ・第四輪以後照第三輪。改完要跑 docs/踢館勝率-2027-01-01/全部.sh 看勝率
const DUEL_POWER = {
  follow: 0.6, form: 0.07, sp: 1.1,
  ref: {
    1: { 1: 185, 2: 303, 3: 405, 6: 535, 8: 510, 11: 605, 12: 660, e: 580 },
    2: { 1: 590, 2: 665, 3: 650, 6: 735, 8: 715, 11: 765, 12: 785, e: 760 },
    3: { 1: 710, 2: 770, 3: 733, 6: 838, 8: 795, 11: 828, 12: 855, e: 842 },
  },
  k: {
    1: { 1: [0.92, 0.945, 0.97], 2: [0.93, 0.95, 0.97], 3: [0.92, 0.95, 0.975], 6: [0.905, 0.91, 0.93], 8: [0.895, 0.9, 0.925], 11: [0.9, 0.905, 0.925], 12: [0, 0.92, 0], e: 0.94 },
    2: { 1: [0.91, 0.925, 0.945], 2: [0.91, 0.925, 0.945], 3: [0.91, 0.925, 0.945], 6: [0.91, 0.92, 0.94], 8: [0.895, 0.91, 0.93], 11: [0.905, 0.915, 0.935], 12: [0, 0.93, 0], e: 0.95 },
    3: { 1: [0.91, 0.925, 0.945], 2: [0.9, 0.925, 0.955], 3: [0.91, 0.925, 0.95], 6: [0.91, 0.92, 0.94], 8: [0.905, 0.915, 0.93], 11: [0.91, 0.92, 0.94], 12: [0, 0.93, 0], e: 0.955 },
  },
};
// 考題（v245）：主審另外出一題，做到了加分，沒做到扣分。每一種都剛好有一件臨場道具解得開，學會的菜夠多的話也可以自己解
//  作者 2027-01-01：「道具需求我覺得不要，而是創造一些考題，然後道具剛好可以克服那個問題」
//  ・第一輪從六月開始有，第二輪起每個月都有；弱的對手一半的機會沒有考題，強的對手專挑客棧會做的菜裡最少見的來考（pickExam）
//  ・k 是哪一種，i 是哪一道。knot 沒有指定哪一道：主題食材幾乎每道菜都帶著忌口的口味（羊肉配上不准香）
//  ・行商在比賽前一定帶著解得開的那一件（inn-01 的 Kitchen.roll），畫面上不寫是哪一件
const DUEL_EXAM = {
  hit: 12, miss: -24,
  low: 0.5,                                                               // 弱的對手有考題的機會
  draw: { low: 1, mid: 2, high: 4 },                                       // 抽幾題，挑比較難的（弱、平挑一題，強從最難的兩題裡挑）
  W: { taste: 4, knot: 3, home: 1, veg: 1.5, star: 1, hand: 1 },         // 抽到每一種的比重
  T: { 甜: ['甜的', 'honey'], 鮮: ['夠鮮', 'broth'], 香: ['夠香', 'sesame'], 補: ['能補身子', 'herbs'], 清: ['清爽', 'mint'], 醇: ['味道醇厚', 'wine'] },
  share: 0.6,                                                             // knot：用那種食材的菜，六成以上都帶著忌口的口味才算
  say: {
    甜: '昨天晚上夢到一碗糖水，還沒喝到就醒了。今天{道}要做成甜的，補給我。',
    鮮: '{道}要夠鮮。上一次那家也說自己的菜很鮮，我吃完了，還在等他們上菜。',
    香: '這幾天我的鼻子不太通。{道}要是香到連我都聞得到，就算你們厲害。',
    補: '剛才從門口走到這張桌子，我歇了兩次。{道}做一樣能補身子的給我吧。',
    清: '這兩天吃了三頓酒席。昨天夜裡打了一個嗝，還是前天的肉。{道}要清爽的。',
    醇: '{道}味道要醇厚。最好是晚上回去躺下了，嘴裡還嚐得到的那一種。',
    veg: '家裡有長輩生病，我答應過替他吃一個月的素，今天是第二十九天。{道}不要放肉。',
    star: '窗戶外面擠了那麼多人，脖子都伸長了。{道}要端出{星}星以上的菜，不要讓人家白站。',
    hand: '你們店裡誰的手藝最好，鎮上每個人都知道。{道}換別人做，那一位站在旁邊，一句話都不准說。',
    home: '我小時候吃過一次{菜}菜，回來講給大家聽，沒有人相信有那麼好吃。{道}就做這個，讓他們看看我沒有說謊。',
  },
  knot: {
    'lamb:香': '昨天晚上住的地方，隔壁就是烤羊肉攤，香得我一整夜沒有睡。今天的羊肉不准香。',
    'beef:香': '牛肉一下鍋就香，換個不會做菜的人來煮也香，這怎麼比？今天不要香的，可是牛肉還是得讓我吃到。',
    'shrimp:香': '爆香的蝦子，我一吃就停不下來，上次是讓人扶著回去的。今天蝦子要有，別再那麼香了。',
    'shrimp:鮮': '蝦子不鮮要怎麼做？我也想知道，所以才出這一題。',
    'fish:鮮': '吃魚都講究一個鮮字。今天把這個字拿掉，看看你們還剩下什麼本事。',
    'tofu:鮮': '豆腐自己沒有味道，大家就一直往裡面加鮮的。有沒有人問過豆腐？今天不要鮮。',
    'chicken:鮮': '雞湯喝太多了，現在聞到那個鮮味就飽。雞肉要有，別的味道隨你們。',
    'egg:香': '蛋一碰到熱油就香，太便宜它了。今天不准香，看誰想得出別的做法。',
    'pork:香': '豬肉不是煎就是烤，滿屋子都是香味。今天換個做法，讓我安靜地吃一塊肉。',
    'flour:香': '麵粉一進油鍋就香，我閉著眼睛都會。今天要用它，可是不准香。',
  },
};
const DUEL_FLESH = new Set([...DUEL_MEAT].filter(k => !['egg', 'xiaegg', 'thunderegg', 'wine'].includes(k)));   // 素菜那一題不能用的（蛋和酒可以）
// 臨場道具：每道菜可以用一件（行商有賣；踢館、包場偶爾會送）
//  v245（作者：「把這道料理的香味去除，換成X味」「把這道料理添加甜味」）：add 多一個口味，from／to 換掉一個口味，
//    veg 肉換成豆皮，star 看起來高一顆星，home 算成主審（或異鄉客）想念的地方口味。效果都在 Duel.dishAs。sm 是排菜時寫在道具旁邊的
const DUEL_KIT = {
  spice: { name: '秘製香料', icon: '🧂', price: 600, desc: '「合口味」的分數 +50%' },
  plate: { name: '青花瓷盤', icon: '🍽', price: 800, star: true, sm: '高一顆星', desc: '擺盤 +16 分，看起來高一顆星' },
  tonic: { name: '醒神茶', icon: '🍵', price: 500, sm: '廚藝 +120', desc: '掌勺的人廚藝 +120，也不會累' },
  honey: { name: '桂花蜜', icon: '🍯', price: 450, add: '甜', sm: '加甜', desc: '多一個「甜」味' },
  broth: { name: '老母雞高湯', icon: '🍲', price: 450, add: '鮮', sm: '加鮮', desc: '多一個「鮮」味' },
  sesame: { name: '小磨麻油', icon: '🏺', price: 450, add: '香', sm: '加香', desc: '多一個「香」味' },
  herbs: { name: '燉補藥包', icon: '🌿', price: 450, add: '補', sm: '加補', desc: '多一個「補」味' },
  mint: { name: '薄荷露', icon: '🌱', price: 500, from: '香', to: '清', sm: '香換成清', desc: '「香」味換成「清」味' },
  wine: { name: '陳年花雕', icon: '🍶', price: 500, from: '鮮', to: '醇', sm: '鮮換成醇', desc: '「鮮」味換成「醇」味' },
  curd: { name: '冰糖奶酪', icon: '🥥', price: 500, from: '辣', to: '甜', sm: '辣換成甜', desc: '「辣」味換成「甜」味' },
  tofuskin: { name: '素料豆皮', icon: '🥬', price: 500, veg: true, sm: '肉換成豆皮', desc: '魚和肉都換成豆皮' },
  sauce: { name: '各地醬料盒', icon: '🧰', price: 600, home: true, sm: '換地方口味', desc: '調成評審想念的地方口味' },
};
const DUEL_KIT_ORDER = ['spice', 'plate', 'tonic', 'honey', 'broth', 'sesame', 'herbs', 'mint', 'wine', 'curd', 'tofuskin', 'sauce'];
// 副審：fn(x) 回傳加減分。x = { r 菜, mastery 熟練, cook 廚藝, need 這道菜要的手藝, dm 題目, arg }
const DUEL_JUDGES = {
  gourmet: { name: '老饕', icon: '🥢', pref: '吃的是火候。練熟的菜加分，生疏的扣分', fn: (x) => x.mastery >= 80 ? 14 : x.mastery >= 50 ? 6 : x.mastery < 30 ? -10 : 0 },
  master: { name: '老師傅', icon: '🔪', pref: '越難越見功夫。難菜做得好加分，太簡單的扣分', fn: (x) => (x.r.diff || x.r.tier) >= 4 && x.cook >= x.need ? 14 : (x.r.diff || x.r.tier) <= 2 ? -8 : 0 },
  poet: { name: '文人', icon: '🖌', pref: '只吃當季的東西。合時令的菜加分，不合的扣分', fn: (x) => x.r.tags.some(t => x.dm.season.includes(t)) ? 12 : -6 },
  rich: { name: '富商', icon: '💰', pref: '只看排場。五星、四星加分，二星以下扣分', fn: (x) => x.r.tier >= 5 ? 14 : x.r.tier === 4 ? 6 : x.r.tier <= 2 ? -12 : 0 },
  folk: { name: '街坊大娘', icon: '🧺', pref: '家常菜、練得很熟的簡單菜加分，太花俏的扣分', fn: (x) => x.r.cuisine === '家常' ? 14 : x.r.tier <= 3 && x.mastery >= 80 ? 10 : x.r.tier >= 5 ? -6 : 0 },
  monk: { name: '行腳僧', icon: '📿', pref: '愛吃清淡、滋補的；怕辣，也怕酒氣', fn: (x) => x.r.tags.some(t => t === '清' || t === '補') ? 12 : x.r.tags.some(t => t === '辣' || t === '醇') ? -8 : 0 },
  escort: { name: '鏢頭', icon: '🗡', pref: '要夠味。辣的、香的、醇的加分，味道太淡的扣分', fn: (x) => x.r.tags.some(t => t === '辣' || t === '香' || t === '醇') ? 12 : -6 },
  child: { name: '小童', icon: '🍡', pref: '喜歡甜的，怕辣', fn: (x) => x.r.tags.includes('甜') ? 14 : x.r.tags.includes('辣') ? -10 : 0 },
  doctor: { name: '郎中', icon: '🌿', pref: '講究食補。滋補的加分，太辣的扣分', fn: (x) => x.r.tags.includes('補') ? 14 : x.r.tags.includes('辣') ? -6 : 0 },
  sailor: { name: '船老大', icon: '⚓', pref: '只認一個「鮮」字', fn: (x) => x.r.tags.includes('鮮') ? 12 : -4 },
  tea: { name: '茶博士', icon: '🫖', pref: '桌上要有一壺好茶或好酒', fn: (x) => x.r.cat === '茶酒' ? 16 : 0 },
  homesick: { name: '異鄉客', icon: '🧳', pref: (a) => `想念${CUISINES[a] ? CUISINES[a].region : ''}的家鄉味，${a}加分`, fn: (x) => x.r.cuisine === x.arg ? 16 : 0, arg: () => U.pick(REGIONAL) },
};

// 踢館平手時挑戰者說的話（用名字找；方子不會留下）
const DUEL_DRAW_LINES = {
  王麻子: '平手？哼，算你們運氣好。方子我先收著，哪天分出高下再說！',
  麥穗兒: '平手！我爹的滷鍋沒有輸！……你們也沒有輸。我回去再多守幾天灶。',
  霍長庚: '一分不差。你們的手藝，霍某服一半。改天到州城，請來臨波樓坐坐。',
  甜姑: '哎呀，分數一樣？那就誰也別得意，改天來渡口喝糖水，我們再比一次！',
  蜜三刀: '一樣甜，誰也沒贏誰。方子在下先收著，下次把糖再熬久一點。',
  金鈴: '平手……？金鼎樓跟一間客棧平手？……這件事，你們不准到處講！',
  慧明禪師: '善哉。兩邊的菜分不出高下。貧僧回去再想一想，是哪裡還沒想通。',
  阮三娘: '平手。水上一半、岸上一半，這樣也好，回去不用被大妞笑了。',
  一粒: '一、一樣的分數？那師父算是贏回來了，還是沒有贏回來啊……',
  御膳房總管: '平手？咱家在宮裡當差這麼多年，還沒碰過這種事。回去以後，這一場比試的紀錄可不好寫。',
  天廚子: '平手。天下第二跟你們打成平手，那我這個第二還算不算數，得回去重新想一想。',
  邵遠舟: '平手。邵某這把刀歇了一年，還能跟你們打平，今晚可以多喝兩杯了。等歸鶴樓開張，我們再比一場。',
  卓青禾: '不分高下。老身二十年沒下山，頭一趟就碰上個平手。方子等你們贏了老身再說。',
  季冬: '三道菜加起來，一分不差！我回去要怎麼跟師父說？師父一定會笑我。',
};
const DUEL_DRAW_EMPEROR = '聖上說兩邊的菜一樣好，匾先不題，等分出高下再說。';

const Duel = {
  // ---------- 出題 ----------
  makeDemand(m) {
    const D = DUEL_DEMAND[m] || DUEL_DEMAND[12];
    const tags = U.shuffle([...D.tags]).slice(0, D.n);
    return this.extendDemand({ tags, cat: U.pick(D.cats) }, m);
  },
  cycleN() { return (G && G.cycle) || 1; },
  // v25：副審、忌口、主題食材、對手的招牌與弱項（舊存檔裡已經出好的題目，讀到時才補）
  extendDemand(base, m, plain) {
    const ng = this.cycleN() >= 2;
    if (!base.side) {
      const n = plain ? 0 : ng ? 2 : m <= 1 ? 0 : m === 2 ? 1 : 2;
      base.side = U.shuffle(Object.keys(DUEL_JUDGES)).slice(0, n).map(id => { const J = DUEL_JUDGES[id]; return J.arg ? { id, arg: J.arg() } : { id }; });
    }
    // v100：忌口不抽時令、節慶喜歡的口味，也不抽「這一類菜幾乎都帶」的口味（例如點了甜品就不忌甜）
    if (base.taboo === undefined) base.taboo = !plain && (ng ? m >= 3 : m >= 6) ? this.pickTaboo(base, m) : null;
    if (base.sig == null) { base.sig = U.randInt(0, 2); base.weak = (base.sig + U.randInt(1, 2)) % 3; }
    // v46：每道菜各點一個種類（自己有一套說法或特殊規則的題目照舊，只看 base.cat）
    if (base.want === undefined) base.want = plain || base.hint || base.special || !base.cat ? null : this.makeWant(base, m);
    // v133：對手的主廚掌勺第幾道（不一定是開胃）、這一場的主審是誰（表在 inn-06.js 的 v133judge）
    if (base.lead == null) base.lead = typeof Judge133 !== 'undefined' ? Judge133.pickLead() : 0;
    if (base.mj === undefined) base.mj = typeof Judge133 !== 'undefined' ? Judge133.pick(m) : null;
    // v245：考題、主題食材（考題抽到 knot 的時候，主題食材就是兜在一起的那一種）
    const feat = !plain && (ng ? m >= 6 : m >= 8);
    if (base.exam === undefined) base.exam = plain || base.feat !== undefined || !(ng || m >= 6) ? null : this.pickExam(base, m, feat);
    if (base.feat === undefined) base.feat = !feat ? null : base.exam && base.exam.k === 'knot' ? base.exam.f : this.pickFeat(base.taboo);
    if (base.exam && base.exam.k === 'hand' && base.lead === base.exam.i) base.lead = (base.lead + 1) % 3;   // 對手的主廚也不能做那一道
    return base;
  },
  makeWant(base, m) {
    const D = DUEL_DEMAND[m] || DUEL_DEMAND[12], W = [null, null, null];
    const ok = (c) => !this.tabooCat(c, base.taboo);   // v100：忌口的口味佔滿的種類不點
    const put = (c) => { if (W.includes(c) || !ok(c)) return; const i = [1, 0, 2].find(k => !W[k] && DUEL_COURSE_CATS[k].includes(c)); if (i != null) W[i] = c; };
    put(base.cat);
    for (const c of U.shuffle(D.cats.filter(c => c !== base.cat))) put(c);
    for (let i = 0; i < 3; i++) if (!W[i]) { const L = DUEL_COURSE_CATS[i].filter(c => !W.includes(c)); W[i] = U.pick(L.filter(ok).length ? L.filter(ok) : L); }
    return W;
  },
  // v100：這一類菜是不是幾乎都帶這個口味（八成以上）
  tabooCat(cat, tag) {
    if (!tag || !cat) return false;
    const L = RECIPES.filter(r => r.cat === cat);
    return L.length > 0 && L.filter(r => r.tags.includes(tag)).length >= L.length * 0.8;
  },
  // v100：挑忌口：不跟題目的口味、時令、當天的節慶撞，也不挑主審點的種類幾乎都帶的口味
  pickTaboo(base, m) {
    const season = SEASON_LIKES[Math.floor((m - 1) / 3)] || [];
    const day = G && G.duelDays ? G.duelDays[m] : null, fest = day != null ? FESTIVALS[`${m}-${day}`] : null;
    const bad = new Set([...base.tags, ...season, ...((fest && fest.likes) || [])]);
    let L = TAGS.filter(t => !bad.has(t) && !this.tabooCat(base.cat, t));
    if (!L.length) L = TAGS.filter(t => !base.tags.includes(t));
    return L.length ? U.pick(L) : null;
  },
  // v245：主題食材跟忌口是不是兜在一起（用那種食材的菜，六成以上都帶著忌口的口味）
  isKnot(feat, taboo) {
    if (!feat || !DUEL_EXAM.knot[`${feat}:${taboo}`]) return false;
    const L = RECIPES.filter(r => r.ing[feat] && !r.duel100), n = L.filter(r => r.tags.includes(taboo)).length;
    return L.length - n >= 2 && n >= L.length * DUEL_EXAM.share;
  },
  // 挑主題食材：不要跟忌口兜在一起（兜在一起的是考題，在 pickExam）
  pickFeat(taboo) {
    const easy = DUEL_FEAT_ING.filter(k => !this.isKnot(k, taboo));
    return U.pick(easy.length ? easy : DUEL_FEAT_ING);
  },
  // ---------- 考題（v245） ----------
  // 抽幾題，留下客棧會做的菜裡最少做得到的那一題；弱的對手一半沒有
  pickExam(base, m, feat) {
    const E = DUEL_EXAM, t = base.special ? 'high' : m === 12 ? 'mid' : (typeof Duel31 !== 'undefined' && Duel31.tier(m)) || 'mid';
    if (t === 'low' && Math.random() >= E.low) return null;
    const own = G && G.recipes ? Object.keys(G.recipes).filter(id => RECIPE[id]).sort((a, b) => this.worth(b) - this.worth(a)).slice(0, 12) : [];
    const hands = G && G.companions ? this.chefs().length : 0, ng = this.cycleN() >= 2;
    const make = {
      knot: () => { const L = feat ? DUEL_FEAT_ING.filter(k => this.isKnot(k, base.taboo)) : []; return L.length ? { k: 'knot', f: U.pick(L) } : null; },
      taste: (i) => { const L = Object.keys(E.T).filter(x => x !== base.taboo && !base.tags.includes(x) && !(base.want && this.tabooCat(base.want[i], x))); return L.length ? { k: 'taste', i, t: U.pick(L) } : null; },
      home: (i) => ({ k: 'home', i, c: U.pick(REGIONAL) }),
      veg: (i) => ({ k: 'veg', i }),
      star: (i) => (base.special ? null : { k: 'star', i, n: ng ? 5 : 4 }),
      hand: (i) => (hands >= 4 ? { k: 'hand', i } : null),
    };
    const bag = Object.keys(E.W).flatMap(k => Array(Math.round(E.W[k] * 2)).fill(k)), got = [];
    for (let n = 0; n < 40 && got.length < E.draw[t]; n++) { const x = make[U.pick(bag)](U.randInt(0, 2)); if (x) got.push(x); }
    if (!got.length) return null;
    const easy = (x) => (x.k === 'hand' ? 5 : own.filter(id => this.examOk(x, RECIPE[id], null, x.k === 'knot' ? { taboo: base.taboo, feat: x.f } : base)).length);
    return U.pick(got.map(x => [x, easy(x)]).sort((a, b) => a[1] - b[1]).slice(0, t === 'high' ? 2 : 1))[0];
  },
  worth(id) { return RECIPE[id].tier * 14 + ((G.recipes[id] || {}).mastery || 0) * DUEL_MASTERY.k; },
  // 手藝最好的那一位（不算道具）
  bestHand() { const L = this.chefs(); return L.length ? L.reduce((a, b) => (this.cookOf(b) > this.cookOf(a) ? b : a)) : null; },
  // 這道菜（用過道具以後的樣子）有沒有做到考題。knot 看哪一道都可以；hand 看掌勺的人
  examOk(x, r, chef, dm) {
    return x.k === 'taste' ? r.tags.includes(x.t)
      : x.k === 'knot' ? !!r.ing[dm.feat] && !r.tags.includes(dm.taboo)
      : x.k === 'veg' ? !Object.keys(r.ing).some(k => DUEL_FLESH.has(k))
      : x.k === 'star' ? r.tier >= x.n
      : x.k === 'home' ? r.cuisine === x.c
      : chef !== this.bestHand();
  },
  // 解得開這一題的道具
  examKit(x, taboo) { return !x ? null : x.k === 'taste' ? DUEL_EXAM.T[x.t][1] : x.k === 'knot' ? (taboo === '鮮' ? 'wine' : 'mint') : { veg: 'tofuskin', star: 'plate', home: 'sauce', hand: 'tonic' }[x.k]; },
  // 考題寫成短短一句（牌子、情報、講評用）
  examText(x, dm = this.dm) {
    if (!x) return '';
    if (x.k === 'knot') return `${INGREDIENTS[dm.feat].name}不能有「${dm.taboo}」味`;
    const at = DUEL_COURSE[x.i].name;
    return at + (x.k === 'taste' ? `要${DUEL_EXAM.T[x.t][0]}` : x.k === 'veg' ? '不能有肉' : x.k === 'star' ? `要${'一二三四五'[x.n - 1]}星以上` : x.k === 'home' ? `要${x.c}菜` : `不能由${State.name(this.bestHand())}掌勺`);
  },
  examLine(x, dm) {
    if (x.k === 'knot') return DUEL_EXAM.knot[`${dm.feat}:${dm.taboo}`];
    return DUEL_EXAM.say[x.k === 'taste' ? x.t : x.k].replace('{道}', `${DUEL_COURSE[x.i].name}那道`).replace('{星}', '一二三四五'[(x.n || 1) - 1]).replace('{菜}', x.c || '');
  },
  // 用了道具以後，這道菜變成什麼樣子（口味、食材、星級、菜系）。難易度不變；沒用道具就是原本那道
  dishAs(r, k, dm = this.dm) {
    const K = k && DUEL_KIT[k]; if (!r || !K || !(K.add || K.from || K.veg || K.star || K.home)) return r;
    let { tags, ing, tier, cuisine } = r;
    if (K.add && !tags.includes(K.add)) tags = [...tags, K.add];
    if (K.from && tags.includes(K.from)) tags = [...new Set(tags.map(t => (t === K.from ? K.to : t)))];
    if (K.veg && Object.keys(ing).some(x => DUEL_FLESH.has(x))) { ing = Object.fromEntries(Object.entries(ing).filter(([x]) => !DUEL_FLESH.has(x))); ing.tofu = ing.tofu || 1; }
    if (K.star) tier = Math.max(tier, Math.min(5, tier + 1));
    if (K.home) cuisine = this.homeOf(dm) || cuisine;
    return Object.assign({}, r, { tags, ing, tier, cuisine, diff: r.diff || r.tier });
  },
  homeOf(dm) { const x = dm && dm.exam, s = dm && (dm.side || []).find(a => a.id === 'homesick'); return x && x.k === 'home' ? x.c : s ? s.arg : null; },
  // 這件道具用在這道菜上有沒有用（排菜時用不上的不給選）
  kitFits(k, rid, dm = this.dm) {
    const K = DUEL_KIT[k], r = RECIPE[rid]; if (!K) return false; if (!r) return !K.home || !!this.homeOf(dm);
    return K.add ? !r.tags.includes(K.add) : K.from ? r.tags.includes(K.from) : K.veg ? Object.keys(r.ing).some(x => DUEL_FLESH.has(x)) : K.home ? !!this.homeOf(dm) && this.homeOf(dm) !== r.cuisine : true;
  },
  kitIcon(k, size = 22) { return typeof I38 !== 'undefined' && I38.has('k38:' + k) ? I38.img('k38:' + k, size) : DUEL_KIT[k].icon; },
  // 這道菜的種類有沒有對上（i：第幾道；沒指定第幾道時，三道裡有人點就算）
  catFit(r, dm, i) {
    if (dm.want) return (i != null ? dm.want[i] === r.cat : dm.want.includes(r.cat)) ? DUEL_CATFIT : 0;
    return r.cat === dm.cat ? 20 : 0;
  },
  sideName(s) { return DUEL_JUDGES[s.id].name; },
  sidePref(s) { const p = DUEL_JUDGES[s.id].pref; return typeof p === 'function' ? p(s.arg) : p; },
  // 打聽到幾成：0 只知道主審的題目｜1 知道副審的偏好｜2 還知道對手的招牌菜與弱項（特別的對手一律看得到）
  //  v133：照 Kitchen.level 算（十二月打聽到的是另一位對手的話，當作沒打聽過）
  intel() { return this.sp ? 2 : typeof Kitchen !== 'undefined' ? Kitchen.level(this.m) : ((G.duelIntel && G.duelIntel[this.m]) || 0); },
  // 對手的實力。每月的對手照 DUEL_POWER 的 ref、k 算，再看客棧的手藝跟著調一部分；特別的對手照自己的 power
  power() {
    const K = DUEL_POWER, c = U.clamp(this.cycleN(), 1, 3), m = this.emperor ? 'e' : this.m;
    if (this.sp) return this.ch.power * K.sp;
    const R = K.ref[c], k = K.k[c], t = this.ch._tier === 'low' ? 0 : this.ch._tier === 'high' ? 2 : 1;
    const ref = R[m] || R[12], kk = k[m] || k[12], mine = this.kitchen();
    return ref * (Array.isArray(kk) ? kk[t] : kk) / 3.31 * (1 + K.follow * (U.clamp(mine / ref, 0.5, 1.6) - 1)) * U.rand(1 - K.form, 1 + K.form);
  },
  // 客棧今天端得出來的三道菜，照這次的題目大約幾分（排最好的陣容，不算考題和臨場道具）
  kitchen() {
    const kit = G.duelKit, full = this.fullIntel, dm = this.dm;
    G.duelKit = {}; this.fullIntel = true; this.dm = Object.assign({}, dm, { exam: null });
    try { const L = this.autoLineup(true); return L && L.length === 3 ? this.scoreLineup(L).reduce((a, x) => a + x.total, 0) : 0; }
    finally { G.duelKit = kit; this.fullIntel = full; this.dm = dm; }
  },
  kitN(k) { return (G.duelKit && G.duelKit[k]) || 0; },
  giveKit(k, n = 1) { G.duelKit = G.duelKit || {}; G.duelKit[k] = (G.duelKit[k] || 0) + n; return `${DUEL_KIT[k].name}×${n}`; },
  // 加上時令與節慶（不存檔）
  fullDemand(base) {
    const fest = State.festival();
    return Object.assign({ season: SEASON_LIKES[State.season()], fest: fest && fest.likes ? fest : null }, base);
  },
  ruleLines(dm) {
    const L = [];
    if (dm.taboo) L.push(`先說好，我今天不碰「${dm.taboo}」的東西。${TASTE_WORDS[dm.taboo]}的菜就別端上來了。`);
    if (dm.feat) L.push(`還有，今天的主題是「${INGREDIENTS[dm.feat].name}」。三道菜裡總得讓我吃到它。`);
    if (dm.exam) L.push(this.examLine(dm.exam, dm));   // v245：考題
    return L.map(t => this.zhen(t));
  },
  zhen(t) { return this.emperor && !this.sp ? t.replace(/我(?!們)/g, '朕') : t; },   // 十二月當主審的是聖上，出題和講評都自稱「朕」
  // v133：每月的主審輪流換人（MAIN_JUDGE133）；聖上、步千山這種自己帶評審的照舊
  judge() {
    if (this.ch && this.ch.judge) return this.ch.judge;
    const J = typeof MAIN_JUDGE133 !== 'undefined' && this.dm && MAIN_JUDGE133[this.dm.mj];
    return J || { name: '評審', look: LOOKS.judge };
  },
  // v133：十二月是不是聖上帶御膳房來。踢館開始以後才定下來（比過以後也照這一次的人算）；
  //       傳聞不定下來，十二月的傳聞也不說是誰（Kitchen.learn）
  isEmperor(m) {
    if (m !== 12 || typeof G === 'undefined' || !G) return false;
    const f = G.duelWho31 && G.duelWho31[12];
    return f ? f === 'emp' : G.innLevel >= EMPEROR.minInn;
  },
  fixEmperor() {
    if (typeof G === 'undefined' || !G) return;
    G.duelWho31 = G.duelWho31 || {};
    if (!G.duelWho31[12]) G.duelWho31[12] = this.isEmperor(12) ? 'emp' : 'base';
  },

  start(onDone, sp) {
    const m = State.month();
    this.m = m;
    this.sp = sp || null;   // 特別的挑戰者（不算每月踢館）
    this.emperor = !sp && this.isEmperor(m);
    if (!sp && m === 12) this.fixEmperor();   // v133：比過以後也照這一次的人算
    this.ch = sp || (this.emperor ? EMPEROR : CHALLENGERS[m - 1]);
    this.onDone = onDone;
    const fight = !this.sp && this.ch.fight && typeof Arena !== 'undefined';
    const pre = this.emperor ? EMPEROR.pre : !this.sp && m === 12 ? STORY.finalDuel : [];
    const lines = [...pre,
      ...(pre.length || (this.ch.pre31 || []).length ? [] : [['narr', Talk245.fresh('館', Talk245.COME)]]),   // v245：對手有自己開場的不再說；句子輪流
      [{ name: this.ch.name, look: this.ch.look }, this.ch.intro],
      ['narr', this.ch.narr ? this.ch.narr : fight ? `${this.ch.title}・${this.ch.name}前來踢館！【戰鬥系踢館】這回不比廚藝，比拳腳。` : `${this.ch.title}・${this.ch.name}前來踢館！【經營系踢館】雙方各派三位廚師、各出三道菜，總分高的一方獲勝！`],
    ];
    if (fight) return UI.dialog(lines, () => Arena.pick(m, onDone));
    this.setup();
    const J = this.judge();
    if (this.introLines) lines.push(...this.introLines());   // v46：介紹今天的評審
    lines.push([J, this.zhen('先說說我今天想吃什麼。')], ...this.hintLines(this.dm).map(t => [J, t]));
    UI.dialog(lines, () => this.pickUI());
  },

  setup() {
    const m = this.m;
    let base;
    if (this.ch.demand) base = this.extendDemand(Object.assign(this.ch.demand(), this.sp ? { exam: null } : {}), m, !!this.sp && !this.ch.panel);   // 特別的挑戰者沒有考題（事先打聽不到，來不及準備）
    else { G.duelDemand = G.duelDemand || {}; base = this.extendDemand(G.duelDemand[m] || (G.duelDemand[m] = this.makeDemand(m)), m); }
    this.dm = this.fullDemand(base);
    this.slots = [{}, {}, {}];
    this.cur = 0;
    this.opp = this.oppDishes();
  },

  // 對手的三道菜（挑最合題目的菜，強度依挑戰者的實力）
  oppDishes() {
    const dm = this.dm, P = this.power();
    const want = Math.min(5, Math.max(1, Math.round(P / 45)));   // v25：對手端幾星的菜，看加成後的實力
    let pool = RECIPES.filter(r => Math.abs(r.tier - want) <= 1 && (!dm.special || dm.special(r, null, 0).mul >= 1 || r.tier >= 5));
    // 節日的點心只在那個月端出來；慧明禪師只做素菜（剩不到三道才放寬）
    const keep = (f) => { const ok = pool.filter(f); if (ok.length >= 3) pool = ok; };
    const fest = Object.fromEntries(Object.keys(FESTIVAL_RECIPES).map(k => [FESTIVAL_RECIPES[k].rid, +k.split('-')[0]]));   // 節日的點心是哪個月的
    keep(r => !fest[r.id] || fest[r.id] === this.m);
    if (this.ch.name === '慧明禪師') keep(r => !Object.keys(r.ing).some(k => DUEL_MEAT.has(k)));
    if (dm.taboo) keep(r => !r.tags.includes(dm.taboo));   // 對手也知道主審的忌口
    const fit = (r) => r.tags.filter(t => dm.tags.includes(t)).length * 2 + (this.catFit(r, dm) ? 2 : 0) + (dm.feat && r.ing[dm.feat] ? 1.5 : 0) + (Dish245.use(r.id) === 'duel' ? 0.6 : 0) + Math.random();   // v245：上門踢館的人，多半帶著材料難找的菜
    // 每道菜先算好一次分數再排（分數裡有亂數，在比較時才算會排不準）
    const F = new Map(pool.map(r => [r, fit(r)])), sorted = [...pool].sort((a, b) => F.get(b) - F.get(a));
    const picks = sorted.slice(0, 3);
    while (picks.length < 3) picks.push(U.pick(RECIPES));
    if (dm.want) {   // v46：對手也照每道菜點的種類出菜（找得到合適的才換）
      const out = [];
      for (let i = 0; i < 3; i++) { const r = sorted.find(x => !out.includes(x) && x.cat === dm.want[i]) || sorted.find(x => !out.includes(x)); if (r) out.push(r); }
      if (out.length === 3) picks.splice(0, 3, ...out);
    }
    // v245：對手也要過考題。帶得出對的菜就換上；帶不出來的，弱的對手就失手，其他的會用一件道具
    const ex = dm.exam, kits = [null, null, null], lowFoe = this.ch._tier === 'low';
    if (ex && ex.k === 'knot') { if (!picks.some(r => r.ing[dm.feat])) { const r = sorted.find(x => x.ing[dm.feat] && !picks.includes(x)); if (r) picks[0] = r; } }
    else if (ex && ex.k !== 'hand' && !this.examOk(ex, picks[ex.i], null, dm)) {
      const r = sorted.find(x => !picks.includes(x) && (!dm.want || x.cat === dm.want[ex.i]) && this.examOk(ex, x, null, dm)), k = this.examKit(ex, dm.taboo);
      if (r) picks[ex.i] = r; else if (!lowFoe && this.examOk(ex, this.dishAs(picks[ex.i], k, dm), null, dm)) kits[ex.i] = k;
    }
    const team = this.ch.team || [this.ch.name, `${this.ch.name}的大徒弟`, `${this.ch.name}的二徒弟`];
    // v133：主廚（team[0]）掌勺第 dm.lead 道，其他兩道照順序給徒弟；徒弟有自己的長相
    const lead = Number.isFinite(dm.lead) ? dm.lead : 0, who = [0, 1, 2].filter(k => k !== lead);
    const seat = [0, 1, 2].map(i => (i === lead ? 0 : who.indexOf(i) + 1));
    const cook = Math.min(100, 30 + P * 0.42), mastery = Math.min(100, 35 + P * 0.4);
    return picks.map((r0, i) => {
      const r = this.dishAs(r0, kits[i], dm);
      // 招牌菜特別強、弱項比較弱；副審也會替對手的菜打分
      const k = i === dm.sig ? 1.15 : i === dm.weak ? 0.86 : 1;
      const base = Math.round(P * k * U.rand(0.95, 1.05));
      const t = seat[i], look = t === 0 || typeof Judge133 === 'undefined' ? this.ch.look : Judge133.helperLook(this.ch, team[t], t);
      const o = Object.assign({ rid: r.id, kit: kits[i], chef: team[t], look, lead: t === 0, sig: i === dm.sig, weak: i === dm.weak }, this.oppParts(r, base, P, i));
      if (o.sig) o.parts.push(['招牌菜', 0]);
      let score = base;
      const add = (k2, v) => { if (v) { o.parts.push([k2, v]); score += v; } };
      for (const s of dm.side || []) add(`〈${this.sideName(s)}〉`, DUEL_JUDGES[s.id].fn({ r, mastery, cook, need: 18 + (r.diff || r.tier) * 12, dm, arg: s.arg }));
      if (dm.taboo && r.tags.includes(dm.taboo)) add('犯忌口', DUEL_TABOO);
      if (dm.feat && r.ing[dm.feat]) add('主題食材', DUEL_FEAT);
      if (ex && (ex.k === 'knot' ? this.examOk(ex, r, null, dm) : ex.i === i)) { const ok = ex.k === 'hand' || this.examOk(ex, r, null, dm); add(ok ? '解開考題' : '沒解開考題', ok ? DUEL_EXAM.hit : DUEL_EXAM.miss); }
      if (DUEL_COURSE[i].w !== 1) add(`${DUEL_COURSE[i].name}加權`, Math.round(score * (DUEL_COURSE[i].w - 1)));
      o.score = Math.max(5, score);
      return o;
    });
  },
  // v12：對手每道菜也由評審逐項評分（明細加起來正好是它的分數）
  oppParts(r, score, P, i) {
    const dm = this.dm, parts = [];
    parts.push(['品級', r.tier * 14]);
    const tm = r.tags.filter(t => dm.tags.includes(t)).length; if (tm) parts.push(['合口味', tm * 18]);
    const sm = r.tags.filter(t => dm.season.includes(t)).length; if (sm) parts.push(['合時令', sm * 8]);
    const fm = dm.fest ? r.tags.filter(t => dm.fest.likes.includes(t)).length : 0; if (fm) parts.push(['應節', fm * 10]);
    const cf = this.catFit(r, dm, i); if (cf) parts.push(['合種類', cf]);
    const cook = Math.min(100, 30 + P * 0.42);
    let mul = 1, note = '';
    if (dm.special) { const s = dm.special(r, null, cook); mul = s.mul; note = s.note; }
    // 剩下的分數分給熟練、廚藝，再多的算名廚功底；不夠的算火候不足
    let rest = Math.round(score / mul - parts.reduce((a, p) => a + p[1], 0));
    if (rest > 0) {
      const ms = Math.min(15, Math.round(rest * 0.3)); rest -= ms; if (ms) parts.push(['熟練', ms]);
      const ck = Math.min(35, rest); rest -= ck; if (ck) parts.push(['廚藝', ck]);
      if (rest) parts.push(['名廚功底', rest]);
    } else if (rest < 0) parts.push(['火候不足', rest]);
    return { parts, mul, note };
  },

  // ---------- 評分 ----------
  chefs() {
    const ids = State.joined().filter(id => State.available(id));
    return ids.sort((a, b) => G.companions[b].attr.cook - G.companions[a].attr.cook);
  },
  cookOf(chef, kit) { return State.effAttr(chef, 'cook').cook + (kit === 'tonic' ? 12 : 0); },   // 30m：含等級、技能、專屬道具與廚具
  needOf(rid) { const r = RECIPE[rid]; return 18 + (r.diff || r.tier) * 12; },   // 這道菜要的手藝（v13 看難易度）：難度一 30、難度五 78
  // o：這道菜在陣容裡的狀況 { i 第幾道, kit 臨場道具, tired 同一位廚師連做, dupCat 種類重複, three 一桌三味, noFeat 三道都沒用主題食材, blind 不算副審（不知道偏好時的估分） }
  score(rid, chef, dm = this.dm, o = {}) {
    const r0 = RECIPE[rid], r = this.dishAs(r0, o.kit, dm), rec = G.recipes[rid] || { mastery: 0 };   // v245：用了道具的菜，口味、食材、星級會變
    const tb = State.toolBonus();
    const cook = this.cookOf(chef, o.kit), need = this.needOf(rid);
    const P = [];
    P.push(['品級', r0.tier * 14]);
    const ms = Math.round(rec.mastery * DUEL_MASTERY.k); if (ms) P.push(['熟練', ms]);
    if (rec.mastery < DUEL_MASTERY.raw) P.push(['生疏', -Math.round((DUEL_MASTERY.raw - rec.mastery) * DUEL_MASTERY.rawK)]);
    const tm = r.tags.filter(t => dm.tags.includes(t)).length;
    if (tm) P.push(['合口味', tm * 18]);
    const sm = r.tags.filter(t => dm.season.includes(t)).length;
    if (sm) P.push(['合時令', sm * 8]);
    const fm = dm.fest ? r.tags.filter(t => dm.fest.likes.includes(t)).length : 0;
    if (fm) P.push(['應節', fm * 10]);
    const cf = this.catFit(r, dm, o.i); if (cf) P.push(['合種類', cf]);
    P.push([o.kit === 'tonic' ? '廚藝（醒神茶）' : '廚藝', Math.round(cook * 0.35)]);
    if (cook < need) P.push(['手藝不足', -Math.round((need - cook) * 1.3)]);
    const sp = State.specMatch(chef, rid); if (sp) P.push(['拿手', sp * 10]);
    const dc = typeof Skills !== 'undefined' ? Skills.duelCook(chef, r) : 0; if (dc) P.push(['技能', dc]);   // v12：廚師技能
    const tool = Math.round((tb.quality || 0) * 0.5 + (tm ? (tb.tagBonus || 0) * 8 : 0)); if (tool) P.push(['廚具', tool]);
    if (typeof FARM !== 'undefined' && State.freshOk(rid)) P.push(['自家栽種', FARM.freshDuel]);   // v19：用自家田裡剛收成的食材
    // v25：副審、忌口、主題食材、菜色搭配、臨場道具
    if (!o.blind) for (const s of dm.side || []) { const v = DUEL_JUDGES[s.id].fn({ r, mastery: rec.mastery, cook, need, dm, arg: s.arg }); if (v) P.push([`〈${this.sideName(s)}〉`, v]); }
    if (dm.taboo && r.tags.includes(dm.taboo)) P.push(['犯忌口', DUEL_TABOO]);
    const ex = dm.exam;   // v245：考題
    if (ex && ex.k === 'knot') { if (this.examOk(ex, r, chef, dm)) P.push(['解開考題', DUEL_EXAM.hit]); }
    else if (ex && o.i === ex.i) P.push(this.examOk(ex, r, chef, dm) ? ['解開考題', DUEL_EXAM.hit] : ['沒解開考題', DUEL_EXAM.miss]);
    if (dm.feat && r.ing[dm.feat]) P.push(['主題食材', DUEL_FEAT]); else if (dm.feat && o.noFeat) P.push(['沒用主題食材', DUEL_NOFEAT]);
    if (o.dupCat) P.push(['菜色重複', DUEL_VARIETY.dupCat]);
    if (o.three) P.push(['一桌三味', DUEL_VARIETY.three]);
    if (o.kit === 'spice') P.push(['秘製香料', tm ? Math.round(tm * 18 * 0.5) : 6]);
    if (o.kit === 'plate') P.push(['青花瓷盤', 16]);
    const sum = () => P.reduce((s, p) => s + p[1], 0);
    if (o.tired && o.kit !== 'tonic') P.push(['連續掌勺', -Math.round(Math.max(0, sum()) * (1 - DUEL_VARIETY.tired))]);
    const W = o.i != null ? DUEL_COURSE[o.i] : null;
    if (W && W.w !== 1) P.push([`${W.name}加權`, Math.round(Math.max(0, sum()) * (W.w - 1))]);
    let total = sum(), mul = 1, note = '';
    if (dm.special) { const s = dm.special(r, chef, cook); mul = s.mul; note = s.note; }
    total = Math.max(5, Math.round(total * mul));
    return { total, parts: P, mul, note, cook, need };
  },
  // 整個陣容互相影響的部分：種類重複、一桌三味、主題食材、連續掌勺
  lineupOpts(slots = this.slots, dm = this.dm) {
    const rs = slots.map(s => s.rid && this.dishAs(RECIPE[s.rid], s.kit, dm));
    const full = rs.every(Boolean);
    const three = full && new Set(rs.map(r => r.cat)).size === 3 && new Set(rs.map(r => r.cuisine)).size === 3;
    const noFeat = !!dm.feat && full && !rs.some(r => r.ing[dm.feat]);
    return slots.map((s, i) => ({
      i, kit: s.kit || null, noFeat,
      dupCat: !!rs[i] && rs.slice(0, i).some(r => r && r.cat === rs[i].cat),
      three: three && i === 2,
      tired: !!s.chef && slots.slice(0, i).some(x => x.chef === s.chef),
    }));
  },
  scoreLineup(slots = this.slots) {
    const O = this.lineupOpts(slots);
    return slots.map((s, i) => this.score(s.rid, s.chef, this.dm, O[i]));
  },
  // 給測試／模擬用：挑最好的三道菜與廚師（smart），或只看品級與廚藝（naive）
  autoLineup(smart = true) {
    const chefs = this.chefs().slice(0, 6), dishes = Object.keys(G.recipes);
    if (!smart) {
      const ds = dishes.sort((a, b) => RECIPE[b].tier - RECIPE[a].tier || G.recipes[b].mastery - G.recipes[a].mastery).slice(0, 3).reverse();
      return ds.map((rid, i) => ({ rid, chef: chefs[(2 - i) % chefs.length] }));
    }
    // v25：blind＝沒打聽到副審的偏好（估分時不算副審）
    const blind = this.intel() < 1 && !this.fullIntel, dm = this.dm, so = { blind };
    const best = dishes.map(rid => ({ rid, s: Math.max(...chefs.map(c => this.score(rid, c, dm, so).total)) })).sort((a, b) => b.s - a.s).slice(0, 9).map(x => x.rid);
    if (dm.feat && !best.some(d => RECIPE[d].ing[dm.feat])) { const f = dishes.filter(d => RECIPE[d].ing[dm.feat]).map(rid => ({ rid, s: Math.max(...chefs.map(c => this.score(rid, c, dm, so).total)) })).sort((a, b) => b.s - a.s)[0]; if (f) best.push(f.rid); }
    const S = {}; for (const d of best) for (const c of chefs) S[d + '|' + c] = this.score(d, c, dm, so).total;
    let top = null, tv = -1e9;
    for (let a = 0; a < best.length; a++) for (let b = a + 1; b < best.length; b++) for (let c = b + 1; c < best.length; c++) {
      const ds = [best[a], best[b], best[c]], rs = ds.map(d => RECIPE[d]);
      const cats = new Set(rs.map(r => r.cat)).size, cus = new Set(rs.map(r => r.cuisine)).size;
      const adj = (3 - cats) * DUEL_VARIETY.dupCat + (cats === 3 && cus === 3 ? DUEL_VARIETY.three : 0) + (dm.feat && !rs.some(r => r.ing[dm.feat]) ? DUEL_NOFEAT * 3 : 0);
      for (const x of chefs) for (const y of chefs) for (const z of chefs) {
        if (chefs.length >= 3 && (x === y || y === z || x === z)) continue;
        const v = S[ds[0] + '|' + x] + S[ds[1] + '|' + y] + S[ds[2] + '|' + z] + adj;
        if (v > tv) { tv = v; top = [{ rid: ds[0], chef: x }, { rid: ds[1], chef: y }, { rid: ds[2], chef: z }]; }
      }
    }
    if (!top) return top;
    // 最好的一道放壓軸；手上有臨場道具就用上（壓軸優先）
    top.sort((p, q) => S[p.rid + '|' + p.chef] - S[q.rid + '|' + q.chef]);
    if (dm.want) {   // v46：每道菜點的種類不同，六種順序都算一次
      let best = top, bv = -1e9;
      for (const o of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
        const sl = o.map(k => top[k]), O = this.lineupOpts(sl, dm);
        const v = sl.reduce((a, x, i) => a + this.score(x.rid, x.chef, dm, Object.assign({}, O[i], so)).total, 0);
        if (v > bv) { bv = v; best = sl; }
      }
      top = best;
    }
    // v245：手上的道具和考題：一道一道試「換菜、換人、換道具」，有進步就換（最多三輪）
    const kits = DUEL_KIT_ORDER.filter(k => this.kitN(k) > 0);
    if (!kits.length && !dm.exam) return top;
    if (dm.exam) { const d = dishes.filter(id => !best.includes(id) && this.examOk(dm.exam, RECIPE[id], null, dm)).sort((a, b) => this.worth(b) - this.worth(a)).slice(0, 2); best.push(...d); }
    const sum = (L) => { const O = this.lineupOpts(L, dm); return L.reduce((a, x, i) => a + this.score(x.rid, x.chef, dm, Object.assign(O[i], so)).total, 0); };
    let cur = sum(top);
    for (let n = 0; n < 3; n++) {
      let up = false;
      const tryIt = (L) => { const v = sum(L); if (v > cur + 0.5) { cur = v; top = L; up = true; } };
      for (const i of [2, 1, 0]) {
        const was = top;
        for (const rid of best) {
          if (was.some((x, j) => j !== i && x.rid === rid)) continue;
          for (const k of [null, ...kits]) if (!k || (this.kitFits(k, rid, dm) && this.kitN(k) > top.filter((x, j) => j !== i && x.kit === k).length)) tryIt(top.map((x, j) => (j === i ? { rid, chef: x.chef, kit: k || undefined } : x)));
        }
        for (const c of chefs) { const j = top.findIndex(x => x.chef === c); if (j !== i) tryIt(top.map((x, q) => (q === i ? Object.assign({}, x, { chef: c }) : q === j ? Object.assign({}, x, { chef: top[i].chef }) : x))); }
      }
      if (!up) break;
    }
    return top;
  },
  // 無頭模擬：直接決定勝負並結算（monthly）
  simulate(m, smart = true) {
    this.m = m; this.sp = null;
    this.emperor = this.isEmperor(m);
    this.ch = this.emperor ? EMPEROR : CHALLENGERS[m - 1];
    this.onDone = null;
    this.setup();
    this.slots = this.autoLineup(smart);
    this.evaluate();
    this.settle();
    return this.won;
  },
  simulateSpecial(sp, smart = true) {
    this.m = State.month(); this.sp = sp; this.emperor = false; this.ch = sp; this.onDone = null;
    this.setup(); this.slots = this.autoLineup(smart); this.evaluate();
    return this.won;
  },

  // ---------- 選菜與廚師 ----------
  nextEmpty() {
    const i = this.slots.findIndex(s => !s.rid || !s.chef);
    if (i >= 0) this.cur = i;
  },
  pickSlot(i) { this.cur = +i; this.pickUI(); },
  // 臨場道具：點一下換下一種（手上有、別道菜還沒用掉的），最後回到不用
  pickKit(i) {
    const s = this.slots[+i]; if (!s) return;
    const free = (k) => this.kitFits(k, s.rid) && this.kitN(k) - this.slots.filter((x, j) => j !== +i && x.kit === k).length > 0;
    const order = [null, ...DUEL_KIT_ORDER.filter(free)];
    s.kit = order[(order.indexOf(s.kit || null) + 1) % order.length] || undefined;
    this.pickUI();
  },
  pickDish(rid) {
    const s = this.slots[this.cur];
    s.rid = rid;
    if (s.chef) this.nextEmpty();
    this.pickUI();
  },
  pickChef(id) {
    const other = this.slots.findIndex((s, i) => s.chef === id && i !== this.cur);
    if (other >= 0) { if (this.chefs().length >= 3) return; }
    const s = this.slots[this.cur];
    s.chef = id;
    if (s.rid) this.nextEmpty();
    this.pickUI();
  },

  // ---------- 評分挑戰 ----------
  evaluate() {
    const SC = this.scoreLineup(this.slots);
    for (const s of this.slots) if (s.kit && this.kitN(s.kit) > 0) G.duelKit[s.kit]--;   // 臨場道具用掉了
    this.rounds = this.slots.map((s, i) => {
      const sc = SC[i];
      const mine = Math.max(5, Math.round(sc.total * U.rand(0.96, 1.04)));
      const o = this.opp[i];
      return { ...s, sc, mine, theirs: o.score, opp: o };
    });
    this.sumMine = this.rounds.reduce((a, r) => a + r.mine, 0);
    this.sumTheirs = this.rounds.reduce((a, r) => a + r.theirs, 0);
    // 作者 2026-12-22：每月踢館同分算平手（獎勵一半、沒有菜譜，對手不會上門加入）；天璇、晏七味、食仙的特別挑戰同分照舊算過關
    this.draw = !this.sp && this.sumMine === this.sumTheirs;
    this.won = !this.draw && this.sumMine >= this.sumTheirs;
    this.close = !this.won && !this.draw && this.sumMine >= this.sumTheirs * DUEL_CLOSE;   // 雖敗猶榮
    this.chef = this.slots[0].chef;   // 舊介面相容：第一位廚師
  },
  // 賽後講評：輸在哪裡、贏在哪裡（給結算畫面用）
  review() {
    const L = [], R = this.rounds || [], dm = this.dm;
    const P = R.map(rd => Object.fromEntries(rd.sc.parts));
    const low = R.filter(rd => rd.sc.note === '不夠五星').map(rd => `「${RECIPE[rd.rid].name}」`);   // 聖上只吃五星的菜：扣得最重，放在最前面
    if (low.length) L.push(`${low.join('')}不到五星，主審給的分數打了很大的折扣。`);
    const avgM = Math.round(R.reduce((s, rd) => s + ((G.recipes[rd.rid] || {}).mastery || 0), 0) / Math.max(1, R.length));
    if (avgM < 60) L.push(`三道菜平均熟練只有 ${avgM}。平常多放上菜單賣，練熟了再來。`);
    const bad = R.filter((rd, i) => P[i]['手藝不足']).map(rd => `${State.name(rd.chef)}做「${RECIPE[rd.rid].name}」`);
    if (bad.length) L.push(`手藝還撐不起這些菜：${bad.join('、')}。換廚藝更高的人掌勺，或選容易一點的菜。`);
    for (const s of dm.side || []) {
      const k = `〈${this.sideName(s)}〉`, mine = P.reduce((a, p) => a + (p[k] || 0), 0), theirs = R.reduce((a, rd) => a + (Object.fromEntries(rd.opp.parts)[k] || 0), 0);
      if (mine < theirs || (mine < 0 && mine <= theirs)) L.push(`副審${k}給你 ${mine > 0 ? '+' : ''}${mine}、給對手 ${theirs > 0 ? '+' : ''}${theirs}：${this.sidePref(s)}。`);
    }
    if (P.some(p => p['犯忌口'])) L.push(`有菜犯了主審的忌口「${dm.taboo}」。`);
    if (P.some(p => p['沒用主題食材'])) L.push(`三道菜都沒用到主題食材「${INGREDIENTS[dm.feat].name}」。`);
    if (dm.exam && (dm.exam.k === 'knot' ? !P.some(p => p['解開考題']) : P.some(p => p['沒解開考題']))) L.push(`主審的考題沒有解開：${this.examText(dm.exam, dm)}。`);
    if (P.some(p => p['菜色重複'])) L.push('有兩道菜的種類一樣。三道菜的種類、菜系都不同的話，壓軸還會多「一桌三味」的加分。');
    const mt = R.reduce((s, rd) => s + RECIPE[rd.rid].tier, 0) / 3, ot = R.reduce((s, rd) => s + RECIPE[rd.opp.rid].tier, 0) / 3;
    if (mt + 0.5 < ot) L.push(`對手端的是平均 ${ot.toFixed(1)} 星的菜，你的是 ${mt.toFixed(1)} 星。`);
    if (R[2] && R[2].mine < Math.max(R[0].mine, R[1].mine)) L.push('壓軸的分數 ×1.3，最有把握的那道要留到最後。');
    if (!this.won && R[dm.sig] && R[dm.weak]) L.push(`對手的招牌菜是第 ${dm.sig + 1} 道、弱項是第 ${dm.weak + 1} 道。${this.intel() < 2 ? '（事先跟住客打聽得到）' : ''}`);
    return L.slice(0, 5);
  },
  go() {
    this.evaluate();
    this.round = 0;
    this.showRound();
  },
  // ---------- 評分表演（v12）：兩隊每道菜都由評審逐項評分 ----------
  // v100：評語跟上面的反應看同一個分數，好壞的口氣不會打架
  //   hi＝反應是拍案叫絕以上（r3、r4），lo＝反應是普普通通以下（r0、r1）
  //   犯忌口優先講；主審沒說口味和種類的題目（dm.hint）不講合不合口味
  comment(rd, side = 'me') {
    const mine = side === 'me';
    const rid = mine ? rd.rid : rd.opp.rid, r = RECIPE[rid], nm = r.name;
    const sc = mine ? rd.sc : rd.opp, P = Object.fromEntries(sc.parts);
    const score = mine ? rd.mine : rd.theirs, other = mine ? rd.theirs : rd.mine;
    const cls = this.reactCls(score), hi = cls === 'r3' || cls === 'r4', lo = cls === 'r0' || cls === 'r1';
    const dm = this.dm || {};
    if (sc.note) {
      if (sc.mul > 1) return `「……${sc.note}。${nm}這一口我記住了。」`;
      return hi || cls === 'r2' ? `「${nm}做得不錯，可惜${sc.note}。」` : `「${sc.note}。${nm}還差了一截。」`;
    }
    if (P['犯忌口']) return hi ? `「${nm}做得很好，可是我說過今天不碰「${dm.taboo}」的。」` : `「我說過今天不碰「${dm.taboo}」的。」`;
    if (P['手藝不足'] && P['手藝不足'] <= DUEL_BADHAND) return hi ? `「${nm}是好菜。掌勺的人手再穩一點，就更好了。」` : `「${nm}是好菜，可惜火候差太多，掌勺的人手藝還撐不起它。」`;
    if (P['沒解開考題']) return hi ? `「${nm}很好吃。可是我剛才出的題，是說給牆壁聽的嗎？」` : `「我不是說了嗎？${this.examText(dm.exam, dm)}。」`;   // v245
    if (P['解開考題'] && !lo) return mine ? (hi ? `「我出題的時候，還以為沒有人做得出來。……${nm}，再給我一口。」` : `「嗯，${nm}過關了。我出的那一題，你們有聽進去。」`) : hi ? `「好一道${nm}！這一題，他們也沒有被難倒。」` : `「${nm}照我的題目做了，味道還差一點。」`;
    if (!dm.hint) {
      const tm = P['合口味'] || 0, cf = P['合種類'] || 0;
      if (tm && cf) {
        if (lo) return `「${nm}，我想吃的就是這個。可惜做得差了點。」`;
        return tm >= 36 ? `「就是這個！${nm}，正是我今天想吃的。」` : `「嗯，${nm}合我的胃口。」`;
      }
      if (!tm && !cf) return hi ? `「${nm}做得真好，只可惜不是我今天點的。」` : lo ? `「${nm}不是我今天想吃的，做得也普通。」` : `「${nm}……味道不壞，可惜不是我今天想吃的。」`;
    }
    if (score >= other) return lo ? `「${nm}比另一道好一些，不過也就只是這樣了。」` : hi ? `「${nm}，好！」` : `「${nm}，做得不錯。」`;
    return hi ? `「${nm}很好，只是另一道更好。」` : `「${nm}平淡了一點。」`;
  },
  reactCls(score) { return score >= 160 ? 'r4' : score >= 125 ? 'r3' : score >= 90 ? 'r2' : score >= 60 ? 'r1' : 'r0'; },
  // 比賽的畫面（一起做菜、評審試吃的反應、上秤、揭曉）都在 ui-08.js 的 Duel239，分數在 evaluate 就算好了
  showRound() { Duel239.round(this); },
  skipShow() { Duel239.skip(); },
  next() {
    if (this.round < 2) { this.round++; this.showRound(); return; }
    this.showFinal();
  },
  showFinal() { Duel239.final(this); },
  finalNext() { Duel239.close(); this.finish(); },

  // ---------- 結算 ----------
  settle() {
    const won = this.won, draw = !!this.draw, ch = this.ch, rw = ch.reward, m = this.m;
    const chefs = [...new Set(this.slots.map(s => s.chef))];
    const got = [];
    let repDelta;
    if (won) {
      G.stats.duelsWon++;
      G.duelResults[m] = 'win';
      G.money += rw.money; got.push(`${U.n(rw.money)} 文`);
      repDelta = rw.rep;
      if (rw.recipe) { if (State.learn(rw.recipe)) got.push(`菜譜「${RECIPE[rw.recipe].name}」`); else { G.money += 150; got.push('（菜譜已會，改得 150 文）'); } }
      if (rw.tool && State.gainTool(rw.tool)) got.push(`道具「${TOOLS[rw.tool].name}」`);
      if (rw.relic && typeof Regret !== 'undefined') got.push(Regret.give(rw.relic, 1));   // v15：踢館送後悔寶物
      if (rw.warp && typeof Warp !== 'undefined') got.push(Warp.give(rw.warp));   // v17：踢館送縮地符
      if (rw.pill && typeof Exp56 !== 'undefined') got.push(Exp56.give(rw.pill));   // v56：踢館送悟道丹
      for (const id of chefs) { const c = G.companions[id]; if (id !== 'player') Aff.add(c, 5); c.attr.cook = Math.min(100, c.attr.cook + 2); }
    } else if (draw) {   // 平手：銀兩、名聲、好感、廚藝都是贏的一半；菜譜、道具、寶物不給
      G.stats.duelsDrawn = (G.stats.duelsDrawn || 0) + 1;
      G.duelResults[m] = 'draw';
      const half = Math.floor(rw.money / 2);
      G.money += half; got.push(`${U.n(half)} 文`);
      repDelta = Math.floor(rw.rep / 2);
      for (const id of chefs) { const c = G.companions[id]; if (id !== 'player') Aff.add(c, 2); c.attr.cook = Math.min(100, c.attr.cook + 1); }
    } else {
      G.stats.duelsLost++;
      G.duelResults[m] = 'lose';
      repDelta = this.close ? 0 : this.emperor ? -50 : -(8 + m);   // v25：只差一點（對手的九成二以上）算雖敗猶榮，不掉名聲
      for (const id of chefs) { const c = G.companions[id]; c.attr.cook = Math.min(100, c.attr.cook + 1); }
    }
    if (this.emperor) { G.dungeon.flags.emperorDuel = won ? 'win' : draw ? 'draw' : 'lose'; }
    G.rep = Math.max(0, G.rep + repDelta);
    this.result = { won, draw, repDelta, got, chefs, mine: this.sumMine, theirs: this.sumTheirs, close: !!this.close };
    return this.result;
  },
  // 踢館戰績：有平手過才寫「平」
  record(st = G.stats) { return `${st.duelsWon} 勝 ${st.duelsLost} 敗${st.duelsDrawn > 0 ? ` ${st.duelsDrawn} 平` : ''}`; },
  drawLine() { return this.emperor ? DUEL_DRAW_EMPEROR : DUEL_DRAW_LINES[this.ch.name] || '平手啊。今天先這樣，下次再分個高下。'; },
  finish() {
    if (this.sp && this.finishSpecial) return this.finishSpecial(this.won);
    const res = this.settle(), ch = this.ch;
    const lines = [[{ name: ch.name, look: ch.look }, res.won ? ch.winLine : res.draw ? this.drawLine() : ch.loseLine]];
    if (res.won) lines.push(['narr', `守館勝利！（總分 ${res.mine} : ${res.theirs}）獲得：${res.got.join('、')}。名聲 +${res.repDelta}`]);
    else if (res.draw) lines.push(['narr', `平手。（總分 ${res.mine} : ${res.theirs}）獲得：${res.got.join('、')}。名聲 +${res.repDelta}`]);
    else if (res.close) lines.push(['narr', `惜敗……（總分 ${res.mine} : ${res.theirs}）只差一點就贏了。街坊都說這一場輸得漂亮，所以名聲沒有掉。掌勺的幾位廚藝進步了一點。`]);
    else lines.push(['narr', `守館失利……（總分 ${res.mine} : ${res.theirs}）名聲 ${res.repDelta}。掌勺的幾位廚藝進步了一點。`]);
    if (this.emperor && res.won) lines.push(['narr', '聖上提筆題了四個字：「天下一味」。這塊御賜的匾掛上了雲來客棧的大堂。']);
    // v133：掌勺的每個人各說一句，寫好的兩人組合先說（台詞在 story-09.js 的 v133talk）
    if (typeof CookTalk133 !== 'undefined') lines.push(...CookTalk133.lines(this.slots, res.won, res.close, res.draw, this.rounds));
    else {
      const helper = res.chefs.find(id => id !== 'player');
      if (res.won && helper) lines.push([helper, U.pick(['贏了！少掌櫃你看到了嗎？', '呼……總算沒給客棧丟臉。', '嘿嘿，這下大家都知道雲來客棧的厲害了吧！'])]);
    }
    UI.closeModal();
    UI.dialog(lines, () => { UI.renderTop(); const cb = this.onDone; this.onDone = null; cb && cb(); });
  },
};
