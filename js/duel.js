// 用途：每月料理踢館的出題、評分與結算
// ============================================================
//  踢館：料理對決（v11 改版）
//  雙方各派三位廚師、各出三道菜。評審開始前會給一句需求暗示；
//  依評審口味、時令節慶、菜的種類與品級，以及掌勺廚師的手藝評分，三道菜總分高的一方獲勝。
//  戰鬥系的月份（arena.js）在介紹完挑戰者後，會轉去比武。
// ============================================================

const TASTE_WORDS = { 清: '清爽不膩', 香: '香氣撲鼻', 鮮: '鮮得掉眉毛', 辣: '夠勁夠辣', 甜: '甜而不膩', 補: '能補身子', 醇: '滋味醇厚' };
const CAT_WORDS = { 飯麵: '一碗紮實的飯或麵', 炒菜: '鍋氣十足的炒菜', 茶酒: '一壺好茶或好酒', 點心: '精巧的點心', 蒸燉: '燉得軟爛入味的菜', 湯羹: '一碗熱湯', 甜品: '飯後的甜品', 燒烤: '炭火烤出來的菜' };
const SEASON_TALK = ['開春了，嘴裡想來點清清淡淡的。', '天這麼熱，吃不下油膩的，最好清清爽爽、帶點甜。', '秋高氣爽，聞到香味就走不動了。', '天寒地凍的，得吃點補的、辣的、醇的暖暖身子。'];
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
  pre: [
    ['narr', '十二月初九，一隊車馬停在雲來客棧門口。下車的貴客一身黃衣，身後跟著三位繫著明黃圍裙的廚子。'],
    ['narr', '鎮上的人遠遠地跪了一地。原來這位貴客，就是微服出巡的當今聖上。'],
    ['narr', '聖上擺了擺手叫大家起來，說他今天不是來巡視的，是來吃飯的。'],
    ['narr', '那三位廚子已經捲好了袖子，在門口站成一排，等著進灶房。'],
  ],
  intro: '咱家奉旨。聖上聽說桃溪鎮有間「雲來客棧」名滿一方，今日特地帶御膳房來討教。',
  narr: '御膳房主廚們前來踢館！聖上親自品評，雙方各出三道菜。',
  demand: () => ({ tags: U.shuffle([...TAGS]).slice(0, 2), cat: U.pick(DUEL_CATS),
    hint: ['朕的御膳房，道道都是五星的珍饈。不夠五星的菜，朕連筷子都不動。'],
    special: (r) => r.tier >= 5 ? { mul: 1, note: '' } : r.tier === 4 ? { mul: 0.6, note: '不夠五星' } : { mul: 0.35, note: '不夠五星' } }),
  winLine: '……民間居然有這種手藝。聖上說，要給你們題一塊匾。',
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
const DUEL_TABOO = -20, DUEL_FEAT = 14, DUEL_NOFEAT = -8, DUEL_CLOSE = 0.92;
const DUEL_FEAT_ING = ['chicken', 'fish', 'tofu', 'pork', 'shrimp', 'egg', 'mushroom', 'beef', 'duck', 'lamb', 'flour', 'rice'].filter(k => INGREDIENTS[k]);
// 對手實力的倍率：m＝一周目各月；c2／c3＝二、三周目再乘上去；emperor＝御膳房；sp＝特別的對手（天璇等）
const DUEL_POWER = {
  m: { 1: 1.0, 2: 1.45, 3: 2.08, 6: 1.99, 8: 1.69, 11: 1.67, 12: 1.62 },
  c2: 1.0, c3: 1.05, emperor: 1.38, sp: 1.1,
  // 二周目以後各月再乘的倍率（e＝年終御膳房）；有列的月份取代上面的 c2／c3，一周目不受影響
  ng: {
    2: { 1: 3.25, 2: 1.75, 3: 1.19, 6: 0.91, 8: 0.96, 11: 0.89, 12: 0.84, e: 0.93 },   // 30m：十二月（季冬）補上周目倍率
    3: { 1: 3.4, 2: 1.81, 3: 1.23, 6: 0.98, 8: 1.04, 11: 0.92, 12: 0.88, e: 0.97 },
  },
};
// 臨場道具：每道菜可以用一件（行商有賣；踢館、包場偶爾會送）
const DUEL_KIT = {
  spice: { name: '秘製香料', icon: '🧂', price: 600, desc: '這道菜「合口味」的分數再 +50%（沒對到口味也 +6）' },
  plate: { name: '青花瓷盤', icon: '🍽', price: 800, desc: '擺盤 +16 分' },
  tonic: { name: '醒神茶', icon: '🍵', price: 500, desc: '掌勺的人這道菜廚藝 +120，連續掌勺也不累' },
};
const DUEL_KIT_ORDER = ['spice', 'plate', 'tonic'];
// 副審：fn(x) 回傳加減分。x = { r 菜, mastery 熟練, cook 廚藝, need 這道菜要的手藝, dm 題目, arg }
const DUEL_JUDGES = {
  gourmet: { name: '老饕', icon: '🥢', pref: '吃的是火候。練熟的菜加分，生疏的扣分', fn: (x) => x.mastery >= 80 ? 14 : x.mastery >= 50 ? 6 : x.mastery < 30 ? -10 : 0 },
  master: { name: '老師傅', icon: '🔪', pref: '越難越見功夫。難菜做得好加分，太簡單的扣分', fn: (x) => (x.r.diff || x.r.tier) >= 4 && x.cook >= x.need ? 14 : (x.r.diff || x.r.tier) <= 2 ? -8 : 0 },
  poet: { name: '文人', icon: '🖌', pref: '不時不食。合時令的加分，不合的扣分', fn: (x) => x.r.tags.some(t => x.dm.season.includes(t)) ? 12 : -6 },
  rich: { name: '富商', icon: '💰', pref: '只看排場。五星、四星加分，二星以下扣分', fn: (x) => x.r.tier >= 5 ? 14 : x.r.tier === 4 ? 6 : x.r.tier <= 2 ? -12 : 0 },
  folk: { name: '街坊大娘', icon: '🧺', pref: '家常菜、練到爐火純青的平實菜加分，太花俏的扣分', fn: (x) => x.r.cuisine === '家常' ? 14 : x.r.tier <= 3 && x.mastery >= 80 ? 10 : x.r.tier >= 5 ? -6 : 0 },
  monk: { name: '行腳僧', icon: '📿', pref: '愛清淡、滋補；怕辣、怕酒氣', fn: (x) => x.r.tags.some(t => t === '清' || t === '補') ? 12 : x.r.tags.some(t => t === '辣' || t === '醇') ? -8 : 0 },
  escort: { name: '鏢頭', icon: '🗡', pref: '要夠味。辣的、香的、醇的加分；清湯寡水扣分', fn: (x) => x.r.tags.some(t => t === '辣' || t === '香' || t === '醇') ? 12 : -6 },
  child: { name: '小童', icon: '🍡', pref: '喜歡甜的，怕辣', fn: (x) => x.r.tags.includes('甜') ? 14 : x.r.tags.includes('辣') ? -10 : 0 },
  doctor: { name: '郎中', icon: '🌿', pref: '講究食補。滋補的加分，太辣的扣分', fn: (x) => x.r.tags.includes('補') ? 14 : x.r.tags.includes('辣') ? -6 : 0 },
  sailor: { name: '船老大', icon: '⚓', pref: '只認一個「鮮」字', fn: (x) => x.r.tags.includes('鮮') ? 12 : -4 },
  tea: { name: '茶博士', icon: '🫖', pref: '桌上要有一壺好茶或好酒', fn: (x) => x.r.cat === '茶酒' ? 16 : 0 },
  homesick: { name: '異鄉客', icon: '🧳', pref: (a) => `想念${CUISINES[a] ? CUISINES[a].region : ''}的家鄉味，${a}加分`, fn: (x) => x.r.cuisine === x.arg ? 16 : 0, arg: () => U.pick(REGIONAL) },
};

// 踢館平手時挑戰者說的話（用名字找；方子不會留下）
const DUEL_DRAW_LINES = {
  王麻子: '平手？哼，算你們運氣好。方子我先收著，哪天分出高下再說！',
  麥穗兒: '平手！我爹的滷鍋沒有輸！……你們的也沒有。我回去再守幾天灶。',
  霍長庚: '一分不差。你們的手藝，霍某服一半。改天到州城，請來臨波樓坐坐。',
  甜姑: '哎呀，一樣分？那就誰也別得意，改天來渡口喝糖水，我們再比過！',
  蜜三刀: '一樣甜，誰也沒贏誰。方子在下先收著，下次糖再熬得久一點。',
  金鈴: '平手……？金鼎樓跟一間客棧平手？……這件事，你們不准到處講！',
  慧明禪師: '善哉。兩邊的菜分不出高下。貧僧回去再想一想，是哪裡還沒想通。',
  一粒: '一、一樣分？那師父算是贏回來了，還是沒有贏回來啊……',
  御膳房總管: '平手？咱家在宮裡當差這麼多年，還沒碰過這種事。回去這一趟，可不好寫。',
  天廚子: '平手。天下第二跟你們打成平手……這個第二，我得回去重新想一想。',
  邵遠舟: '平手。歇了一年的刀還能跟你們打平，邵某很高興。等歸鶴樓開張，我們再比一場。',
  卓青禾: '不分高下。老身二十年沒下山，這一趟沒有白走。方子等你們贏了老身再說。',
  季冬: '三道菜加起來，一分不差……我回去要怎麼跟師父說？師父一定會笑我。',
};
const DUEL_DRAW_EMPEROR = '聖上說，兩邊的菜一樣好，誰也沒有輸。匾先不題，等分出高下再說。';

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
    if (base.feat === undefined) base.feat = !plain && (ng ? m >= 6 : m >= 8) ? U.pick(DUEL_FEAT_ING) : null;
    if (base.sig == null) { base.sig = U.randInt(0, 2); base.weak = (base.sig + U.randInt(1, 2)) % 3; }
    // v46：每道菜各點一個種類（自己有一套說法或特殊規則的題目照舊，只看 base.cat）
    if (base.want === undefined) base.want = plain || base.hint || base.special || !base.cat ? null : this.makeWant(base, m);
    // v133：對手的主廚掌勺第幾道（不一定是開胃）、這一場的主審是誰（表在 inn-06.js 的 v133judge）
    if (base.lead == null) base.lead = typeof Judge133 !== 'undefined' ? Judge133.pickLead() : 0;
    if (base.mj === undefined) base.mj = typeof Judge133 !== 'undefined' ? Judge133.pick(m) : null;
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
  // 對手的實力（隨月份、周目提高）
  power() {
    const P = this.ch.power, K = DUEL_POWER, c = this.cycleN();
    if (this.sp) return P * K.sp;
    const ng = c >= 2 ? (K.ng[Math.min(3, c)] || {})[this.emperor ? 'e' : this.m] : 0;
    return P * (this.emperor ? K.emperor : (K.m[this.m] || 1)) * (ng || (c >= 3 ? K.c3 : c >= 2 ? K.c2 : 1));
  },
  kitN(k) { return (G.duelKit && G.duelKit[k]) || 0; },
  giveKit(k, n = 1) { G.duelKit = G.duelKit || {}; G.duelKit[k] = (G.duelKit[k] || 0) + n; return `${DUEL_KIT[k].name}×${n}`; },
  // 加上時令與節慶（不存檔）
  fullDemand(base) {
    const fest = State.festival();
    return Object.assign({ season: SEASON_LIKES[State.season()], fest: fest && fest.likes ? fest : null }, base);
  },
  hintLines(dm) {
    if (dm.hint) return dm.hint.concat(this.ruleLines(dm));
    const L = [SEASON_TALK[State.season()]];
    L.push(`今天想吃${CAT_WORDS[dm.cat]}，要${dm.tags.map(t => TASTE_WORDS[t]).join('，又要')}的。`);
    if (dm.fest) L.push(`今天是${dm.fest.name}，應個景也不錯。`);
    return L.concat(this.ruleLines(dm));
  },
  ruleLines(dm) {
    const L = [];
    if (dm.taboo) L.push(`先說好，我今天不碰「${dm.taboo}」的東西。${TASTE_WORDS[dm.taboo]}的菜就別端上來了。`);
    if (dm.feat) L.push(`還有，今天的主題是「${INGREDIENTS[dm.feat].name}」。三道菜裡，總得讓我吃到它。`);
    return L;
  },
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
      ...(pre.length ? [] : [['narr', '「砰！」的一聲，客棧的門被人一把推開了。']]),
      [{ name: this.ch.name, look: this.ch.look }, this.ch.intro],
      ['narr', this.ch.narr ? this.ch.narr : fight ? `${this.ch.title}・${this.ch.name}前來踢館！【戰鬥系踢館】這回不比廚藝，比拳腳。` : `${this.ch.title}・${this.ch.name}前來踢館！【經營系踢館】雙方各派三位廚師、各出三道菜，總分高的一方獲勝！`],
    ];
    if (fight) return UI.dialog(lines, () => Arena.pick(m, onDone));
    this.setup();
    const J = this.judge();
    if (this.introLines) lines.push(...this.introLines());   // v46：介紹今天的評審
    lines.push([J, '先說說我今天想吃什麼。'], ...this.hintLines(this.dm).map(t => [J, t]));
    UI.dialog(lines, () => this.pickUI());
  },

  setup() {
    const m = this.m;
    let base;
    if (this.ch.demand) base = this.extendDemand(this.ch.demand(), m, !!this.sp && !this.ch.panel);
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
    if (dm.taboo) { const ok = pool.filter(r => !r.tags.includes(dm.taboo)); if (ok.length >= 3) pool = ok; }   // 對手也知道主審的忌口
    const fit = (r) => r.tags.filter(t => dm.tags.includes(t)).length * 2 + (this.catFit(r, dm) ? 2 : 0) + (dm.feat && r.ing[dm.feat] ? 1.5 : 0) + Math.random();
    // 每道菜先算好一次分數再排（分數裡有亂數，在比較時才算會排不準）
    const F = new Map(pool.map(r => [r, fit(r)])), sorted = [...pool].sort((a, b) => F.get(b) - F.get(a));
    const picks = sorted.slice(0, 3);
    while (picks.length < 3) picks.push(U.pick(RECIPES));
    if (dm.want) {   // v46：對手也照每道菜點的種類出菜（找得到合適的才換）
      const out = [];
      for (let i = 0; i < 3; i++) { const r = sorted.find(x => !out.includes(x) && x.cat === dm.want[i]) || sorted.find(x => !out.includes(x)); if (r) out.push(r); }
      if (out.length === 3) picks.splice(0, 3, ...out);
    }
    const team = this.ch.team || [this.ch.name, `${this.ch.name}的大徒弟`, `${this.ch.name}的二徒弟`];
    // v133：主廚（team[0]）掌勺第 dm.lead 道，其他兩道照順序給徒弟；徒弟有自己的長相
    const lead = Number.isFinite(dm.lead) ? dm.lead : 0, who = [0, 1, 2].filter(k => k !== lead);
    const seat = [0, 1, 2].map(i => (i === lead ? 0 : who.indexOf(i) + 1));
    const cook = Math.min(100, 30 + P * 0.42), mastery = Math.min(100, 35 + P * 0.4);
    return picks.map((r, i) => {
      // 招牌菜特別強、弱項比較弱；副審也會替對手的菜打分
      const k = i === dm.sig ? 1.15 : i === dm.weak ? 0.86 : 1;
      const base = Math.round(P * k * U.rand(0.95, 1.05));
      const t = seat[i], look = t === 0 || typeof Judge133 === 'undefined' ? this.ch.look : Judge133.helperLook(this.ch, team[t], t);
      const o = Object.assign({ rid: r.id, chef: team[t], look, lead: t === 0, sig: i === dm.sig, weak: i === dm.weak }, this.oppParts(r, base, P, i));
      if (o.sig) o.parts.push(['招牌菜', 0]);
      let score = base;
      const add = (k2, v) => { if (v) { o.parts.push([k2, v]); score += v; } };
      for (const s of dm.side || []) add(`〈${this.sideName(s)}〉`, DUEL_JUDGES[s.id].fn({ r, mastery, cook, need: 18 + (r.diff || r.tier) * 12, dm, arg: s.arg }));
      if (dm.taboo && r.tags.includes(dm.taboo)) add('犯忌口', DUEL_TABOO);
      if (dm.feat && r.ing[dm.feat]) add('主題食材', DUEL_FEAT);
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
  // o：這道菜在陣容裡的狀況 { i 第幾道, kit 臨場道具, tired 同一位廚師連做, dupCat 種類重複, three 一桌三味, noFeat 三道都沒用主題食材, blind 不算副審（不知道偏好時的估分） }
  score(rid, chef, dm = this.dm, o = {}) {
    const r = RECIPE[rid], rec = G.recipes[rid] || { mastery: 0 }, c = G.companions[chef];
    const tb = State.toolBonus();
    const cook = State.effAttr(chef, 'cook').cook + (o.kit === 'tonic' ? 12 : 0);   // 30m：含等級、技能、專屬道具與廚具
    const need = 18 + (r.diff || r.tier) * 12;   // 這道菜要的手藝（v13 看難易度）：難度一 30、難度五 78
    const P = [];
    P.push(['品級', r.tier * 14]);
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
    const tool = Math.round((tb.quality || 0) * 0.5 + (tm ? (tb.tagBonus || 0) * 8 : 0)); if (tool) P.push(['道具', tool]);
    if (typeof FARM !== 'undefined' && State.freshOk(rid)) P.push(['自家栽種', FARM.freshDuel]);   // v19：用自家田裡剛收成的食材
    // v25：副審、忌口、主題食材、菜色搭配、臨場道具
    if (!o.blind) for (const s of dm.side || []) { const v = DUEL_JUDGES[s.id].fn({ r, mastery: rec.mastery, cook, need, dm, arg: s.arg }); if (v) P.push([`〈${this.sideName(s)}〉`, v]); }
    if (dm.taboo && r.tags.includes(dm.taboo)) P.push(['犯忌口', DUEL_TABOO]);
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
    const rs = slots.map(s => s.rid && RECIPE[s.rid]);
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
    const left = {}; for (const k of DUEL_KIT_ORDER) left[k] = this.kitN(k);
    for (const i of [2, 1, 0]) {
      const r = RECIPE[top[i].rid], tm = r.tags.filter(t => dm.tags.includes(t)).length;
      const k = left.spice && tm >= 2 ? 'spice' : left.plate ? 'plate' : left.spice && tm ? 'spice' : left.tonic ? 'tonic' : null;
      if (k) { top[i].kit = k; left[k]--; }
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
  pickUI() {
    const dm = this.dm, J = this.judge(), intel = this.intel();
    const kitAny = DUEL_KIT_ORDER.some(k => this.kitN(k) > 0);
    const slotHTML = this.slots.map((s, i) => {
      const r = s.rid && RECIPE[s.rid];
      const C = DUEL_COURSE[i], K = s.kit && DUEL_KIT[s.kit];
      const oppTag = intel >= 2 ? (dm.sig === i ? '<em class="dk-sig">對手的招牌菜</em>' : dm.weak === i ? '<em class="dk-weak">對手的弱項</em>' : '') : '';
      return `<div class="dslot-wrap"><button class="dslot ${this.cur === i ? 'cur' : ''}" data-act="duelSlot" data-i="${i}">
        <span class="dslot-n">第 ${i + 1} 道・${C.name}${C.w !== 1 ? `<em class="dk-w">×${C.w}</em>` : ''}${oppTag}</span>
        <span class="dslot-dish">${r ? `${iconImg(s.rid, 24)}<b>${r.name}</b>` : '<i>選一道菜</i>'}</span>
        <span class="dslot-chef">${s.chef ? `<img class="pt small" src="${portraitURL(LOOKS[s.chef], 2)}" alt=""><b>${U.esc(State.name(s.chef))}</b>` : '<i>選掌勺廚師</i>'}</span>
      </button>${kitAny ? `<button class="dkit ${K ? 'on' : ''}" data-act="duelKit" data-i="${i}" title="${K ? K.desc : '臨場道具：每道菜可以用一件，點一下切換'}">${K ? `${K.icon} ${K.name}` : '＋臨場道具'}</button>` : ''}</div>`;
    }).join('');
    const sideHTML = (dm.side || []).map(sd => { const J = DUEL_JUDGES[sd.id]; return `<span class="dside ${intel >= 1 ? '' : 'unk'}" title="${intel >= 1 ? '' : '晚上跟住客打聽，才知道偏好'}">${J.icon} <b>${J.name}</b>${intel >= 1 ? `：${U.esc(this.sidePref(sd))}` : '：偏好？？？'}</span>`; }).join('');
    const ruleHTML = `${dm.taboo ? `<span class="drule bad">🚫 忌口：${UI.tagChip(dm.taboo)}（${DUEL_TABOO} 分）</span>` : ''}${dm.feat ? `<span class="drule">🥇 主題食材：<b>${INGREDIENTS[dm.feat].name}</b>（用了 +${DUEL_FEAT}；三道都沒用，每道 ${DUEL_NOFEAT}）</span>` : ''}`;
    const kitHTML = kitAny ? `<div class="dkit-have">臨場道具：${DUEL_KIT_ORDER.filter(k => this.kitN(k)).map(k => `<span title="${DUEL_KIT[k].desc}">${DUEL_KIT[k].icon} ${DUEL_KIT[k].name} ×${this.kitN(k) - this.slots.filter(x => x.kit === k).length}</span>`).join('')}</div>` : '';
    const usedD = new Set(this.slots.map(s => s.rid).filter(Boolean)), usedC = new Set(this.slots.map(s => s.chef).filter(Boolean));
    const known = Object.keys(G.recipes).sort((a, b) => RECIPE[b].tier - RECIPE[a].tier || G.recipes[b].mastery - G.recipes[a].mastery);
    const dishes = known.map(id => {
      const r = RECIPE[id];
      return `<button class="duel-dish ${usedD.has(id) ? 'used' : ''}" data-act="duelDish" data-id="${id}" ${usedD.has(id) ? 'disabled' : ''}>
        ${iconImg(id, 28)}
        <div class="dn"><b>${r.name}</b> <span class="tier">${'★'.repeat(r.tier)}</span>${dm.taboo && r.tags.includes(dm.taboo) ? '<em class="dk-weak">忌口</em>' : ''}${dm.feat && r.ing[dm.feat] ? '<em class="dk-sig">主題食材</em>' : ''}<div>${r.tags.map(t => UI.tagChip(t)).join('')}${UI.cuChip(r.cuisine)}<span class="chip">${r.cat}</span></div></div>
        <div class="ds ${G.recipes[id].mastery < DUEL_MASTERY.raw ? 'raw' : G.recipes[id].mastery >= 80 ? 'ripe' : ''}">熟練<br><b>${Math.floor(G.recipes[id].mastery)}</b></div>
      </button>`;
    }).join('');
    const chefs = this.chefs().map(id => {
      const c = G.companions[id], sp = State.specOf(id);
      return `<button class="chef-card ${usedC.has(id) ? 'used' : ''}" data-act="duelChef" data-id="${id}" ${usedC.has(id) && this.chefs().length >= 3 ? 'disabled' : ''}>
        <img class="pt" src="${portraitURL(LOOKS[id], 3)}" alt="">
        <div><b>${U.esc(State.name(id))}</b><div class="sub">廚藝 <b>${Math.round(c.attr.cook * 10)}</b></div><div class="sub">拿手：${[...sp.cu, ...sp.cat].join('、')}</div></div>
      </button>`;
    }).join('');
    const ready = this.slots.every(s => s.rid && s.chef);
    const step = this.slots[this.cur] && !this.slots[this.cur].rid ? 'dish' : 'chef';
    UI.modal(`<div class="duel duel2">
      <h2>🍳 經營系踢館 — 排菜與廚師</h2>
      <div class="duel-theme"><img class="pt small" src="${portraitURL(J.look, 3)}" alt="">
        <div><small>${U.esc(J.name)}的需求：</small>${this.hintLines(dm).map(t => `<div>「${U.esc(t)}」</div>`).join('')}</div></div>
      ${sideHTML || ruleHTML ? `<div class="duel-panel">${sideHTML ? `<div class="dsides"><small>副審</small>${sideHTML}</div>` : ''}${ruleHTML ? `<div class="drules">${ruleHTML}</div>` : ''}</div>` : ''}
      <div class="duel-opp">對手：${this.opp.map(o => `<span>${U.esc(o.chef)}</span>`).join('、')}${intel >= 2 ? '' : '<small>（招牌菜與弱項：沒打聽到）</small>'}</div>
      <p class="hint">壓軸 ×${DUEL_COURSE[2].w}；熟練不到 ${DUEL_MASTERY.raw} 算生疏；三道種類別重複。${this.chefs().length >= 3 ? '每位廚師只能掌勺一道。' : '同一個人連續掌勺會累（-15%）。'}</p>
      ${kitHTML}
      <div class="dslots">${slotHTML}</div>
      <div class="duel2-cols">
        <div class="${step === 'dish' ? 'focus' : ''}"><h3>菜</h3><div class="duel-dishes">${dishes}</div></div>
        <div class="${step === 'chef' ? 'focus' : ''}"><h3>掌勺廚師</h3><div class="chef-list duel-chefs">${chefs}</div></div>
      </div>
    </div>`, [{ text: ready ? '🍽 上菜！' : `還差 ${this.slots.filter(s => !s.rid || !s.chef).length} 個空位`, cls: 'primary', disabled: !ready, fn: () => this.go() }], { noClose: true, wide: true });
  },
  nextEmpty() {
    const i = this.slots.findIndex(s => !s.rid || !s.chef);
    if (i >= 0) this.cur = i;
  },
  pickSlot(i) { this.cur = +i; this.pickUI(); },
  // 臨場道具：點一下換下一種（手上有、別道菜還沒用掉的），最後回到不用
  pickKit(i) {
    const s = this.slots[+i]; if (!s) return;
    const free = (k) => this.kitN(k) - this.slots.filter((x, j) => j !== +i && x.kit === k).length > 0;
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
    const avgM = Math.round(R.reduce((s, rd) => s + ((G.recipes[rd.rid] || {}).mastery || 0), 0) / Math.max(1, R.length));
    if (avgM < 60) L.push(`三道菜平均熟練只有 ${avgM}。平常多放上菜單賣，練熟了再來（滿熟練每道 +${Math.round(100 * DUEL_MASTERY.k)} 分）。`);
    const bad = R.filter((rd, i) => P[i]['手藝不足']).map(rd => `${State.name(rd.chef)}做「${RECIPE[rd.rid].name}」`);
    if (bad.length) L.push(`手藝撐不起菜：${bad.join('、')}。換廚藝更高的人，或選容易一點的菜。`);
    for (const s of dm.side || []) {
      const k = `〈${this.sideName(s)}〉`, mine = P.reduce((a, p) => a + (p[k] || 0), 0), theirs = R.reduce((a, rd) => a + (Object.fromEntries(rd.opp.parts)[k] || 0), 0);
      if (mine < theirs || (mine < 0 && mine <= theirs)) L.push(`副審${k}給你 ${mine > 0 ? '+' : ''}${mine}、給對手 ${theirs > 0 ? '+' : ''}${theirs}：${this.sidePref(s)}。`);
    }
    if (P.some(p => p['犯忌口'])) L.push(`端了主審忌口的「${dm.taboo}」。`);
    if (P.some(p => p['沒用主題食材'])) L.push(`三道菜都沒用到主題食材「${INGREDIENTS[dm.feat].name}」。`);
    if (P.some(p => p['菜色重複'])) L.push('有兩道菜同種類。三道種類、菜系都不同的話，壓軸另有「一桌三味」加分。');
    const mt = R.reduce((s, rd) => s + RECIPE[rd.rid].tier, 0) / 3, ot = R.reduce((s, rd) => s + RECIPE[rd.opp.rid].tier, 0) / 3;
    if (mt + 0.5 < ot) L.push(`對手端的是平均 ${ot.toFixed(1)} 星的菜，你的是 ${mt.toFixed(1)} 星。`);
    if (R[2] && R[2].mine < Math.max(R[0].mine, R[1].mine)) L.push('壓軸 ×1.3，最有把握的那道留到最後。');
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
      if (sc.mul > 1) return `「……${sc.note}。${nm}這一口，我記住了。」`;
      return hi || cls === 'r2' ? `「${nm}的滋味是有的，可惜${sc.note}。」` : `「${sc.note}。${nm}還差了一截。」`;
    }
    if (P['犯忌口']) return hi ? `「${nm}做得是好，可我說過，今天不碰「${dm.taboo}」的。」` : `「我說過，今天不碰「${dm.taboo}」的。」`;
    if (P['手藝不足'] && P['手藝不足'] <= DUEL_BADHAND) return hi ? `「${nm}是好菜。掌勺的手要是再穩一點，會更好。」` : `「${nm}是好菜，可惜火候差太多。掌勺的還撐不起它。」`;
    if (!dm.hint) {
      const tm = P['合口味'] || 0, cf = P['合種類'] || 0;
      if (tm && cf) {
        if (lo) return `「${nm}是我想吃的，可惜做得不夠好。」`;
        return tm >= 36 ? `「就是這個！${nm}，正是我今天想吃的。」` : `「嗯，${nm}合我的胃口。」`;
      }
      if (!tm && !cf) return hi ? `「${nm}做得真好，只可惜不是我今天點的。」` : lo ? `「${nm}不是我今天想吃的，做得也普通。」` : `「${nm}……味道不壞，可不是我今天想吃的。」`;
    }
    if (score >= other) return lo ? `「${nm}比另一道好一些，可也就這樣了。」` : hi ? `「${nm}，好！」` : `「${nm}，做得不錯。」`;
    return hi ? `「${nm}很好，只是另一道更好。」` : `「${nm}平淡了一點。」`;
  },
  reactCls(score) { return score >= 160 ? 'r4' : score >= 125 ? 'r3' : score >= 90 ? 'r2' : score >= 60 ? 'r1' : 'r0'; },
  // 評審的浮誇反應（依分數）
  // v100：sc（這道菜的分數明細）有手藝不足、生疏、火候不足時，不說「樣樣到位」；聖上不說「老夫」
  // v133：輪流的主審照自己的年紀和自稱說（MAIN_JUDGE133 的 self，沒有就是年輕人，不說這一句）
  reaction(score, sc) {
    const rough = !!(sc && sc.parts && sc.parts.some(([k, v]) => v < 0 && /手藝不足|生疏|火候不足/.test(k)));
    const J = this.judge(), self = this.emperor ? null : J.self !== undefined ? J.self : '老夫';
    if (score >= 160) return { cls: 'r4', act: U.pick(['評審雙眼放光，差點從椅子上站起來！', '評審手中的筷子「啪」地斷成兩截！', '一口下去，評審眼眶紅了，半天沒說話。']), say: U.pick(['這、這是……！小時候家裡灶上就是這個味道！', '天上人間，就這一口！', ...(self ? [`${self}活了這把歲數，今天才算吃過飯！`] : [])]) };
    if (score >= 125) return { cls: 'r3', act: U.pick(['評審拍案叫絕，桌上的碗碟都跳了起來！', '評審閉上眼睛，細細回味了好一會兒。', '滿堂賓客跟著倒抽一口氣。']), say: U.pick([...(rough ? [] : ['好！火候、刀工、滋味，樣樣到位！']), '妙啊！這一道，有功夫！', '香得我差點把舌頭吞下去。']) };
    if (score >= 90) return { cls: 'r2', act: U.pick(['評審點了點頭，又夾了第二筷。', '評審輕輕「嗯」了一聲。']), say: U.pick(['不錯，有幾分功夫。', '中規中矩，挑不出大毛病。']) };
    if (score >= 60) return { cls: 'r1', act: U.pick(['評審嚼了兩下，表情沒什麼變化。', '評審喝了口茶，沖淡嘴裡的味道。']), say: U.pick(['普普通通吧。', '嗯……還行。']) };
    return { cls: 'r0', act: U.pick(['評審皺起眉頭，默默放下了筷子。', '評審的臉一陣青一陣白。']), say: U.pick(['這……下一道吧。', '可惜了這些好食材。']) };
  },
  cookTalk(rid, chefName, bad) {
    const r = RECIPE[rid];
    const T = { 炒菜: '大火爆炒，鍋氣沖天！', 湯羹: '文火慢熬，湯色清亮如鏡。', 蒸燉: '蒸籠一掀，白霧繚繞！', 燒烤: '炭火劈啪作響，油脂滴落滋滋冒煙！', 點心: '揉、捏、折、蒸，一氣呵成！', 甜品: '糖絲在空中拉出一道金色的弧！', 茶酒: '沸水高沖，茶香滿堂！', 飯麵: '麵團在空中甩出一道白練！' };
    return bad ? `${chefName}手忙腳亂，差點打翻了鍋……` : `${chefName}：${T[r.cat] || '刀光閃動，香氣四溢！'}`;
  },
  showRound() {
    const i = this.round, rd = this.rounds[i], J = this.judge(), ch = this.ch;
    const prev = this.rounds.slice(0, i);
    this.tm0 = prev.reduce((a, x) => a + x.mine, 0); this.tt0 = prev.reduce((a, x) => a + x.theirs, 0);
    const last = i >= 2, num = ['一', '二', '三'][i];
    const side = (who) => {
      const me = who === 'me', rid = me ? rd.rid : rd.opp.rid, r = RECIPE[rid];
      const look = me ? LOOKS[rd.chef] : (rd.opp.look || ch.look || LOOKS.judge);   // v133：徒弟用自己的長相
      const name = me ? State.name(rd.chef) : rd.opp.chef;
      const tag = me ? '雲來客棧' : rd.opp.lead && rd.opp.chef === ch.name ? '主廚' : ch.name;
      return `<div class="ds-side ${who}" id="ds-${who}">
        <div class="ds-chef"><div class="ds-flames">${'<i></i>'.repeat(7)}</div><img class="pt" src="${portraitURL(look, 3)}" alt=""><b>${U.esc(name)}</b><small>${U.esc(tag)}</small></div>
        <div class="ds-talk"></div>
        <div class="ds-dish"><div class="ds-rays"></div><div class="ds-plate">${iconImg(rid, 44)}</div><b>${r.name}</b><span class="tier">${'★'.repeat(r.tier)}</span>${!me && rd.opp.sig ? '<em class="dk-sig">招牌菜</em>' : !me && rd.opp.weak ? '<em class="dk-weak">弱項</em>' : ''}${me && rd.kit ? `<em class="dk-kit">${DUEL_KIT[rd.kit].icon}${DUEL_KIT[rd.kit].name}</em>` : ''}</div>
        <div class="ds-parts"></div>
        <div class="ds-score"><span>0</span><small>分</small></div>
        <div class="ds-stamp">勝</div>
      </div>`;
    };
    UI.modal(`<div class="dshow">
      <div class="ds-banner"><span>第${num}道・${DUEL_COURSE[i].name}${DUEL_COURSE[i].w !== 1 ? ` ×${DUEL_COURSE[i].w}` : ''}</span></div>
      ${this.sidePanel ? this.sidePanel() : ''}
      <div class="ds-stage">
        ${side('me')}
        <div class="ds-mid"><img class="pt ds-judge" src="${portraitURL(J.look, 3)}" alt=""><small>${U.esc(J.name)}</small><div class="ds-say"></div><div class="ds-vs">VS</div></div>
        ${side('opp')}
      </div>
      <div class="ds-total">你 <b class="ds-tm">${this.tm0}</b> <i>:</i> <b class="ds-tt">${this.tt0}</b> ${U.esc(ch.name)}</div>
      <div class="ds-ctrl"><button class="btn" data-act="duelSkip">跳過表演 ⏩</button><button class="btn big primary ds-next" data-act="duelNext" hidden>${last ? '揭曉結果 🎉' : `下一道 ▶`}</button></div>
    </div>`, [], { noClose: true, wide: true, cls: 'dshow-modal' });
    this.runShow(rd);
  },
  // 依時間軸播放；跳過時把剩下的步驟一次做完
  runShow(rd) {
    this.clearShow();
    const $m = (s) => document.querySelector('.dshow ' + s);
    const steps = [];
    const at = (ms, fn) => steps.push([ms, fn]);
    let t = 650;
    for (const who of ['me', 'opp']) {
      const me = who === 'me', sc = me ? rd.sc : rd.opp, score = me ? rd.mine : rd.theirs;
      const rid = me ? rd.rid : rd.opp.rid;
      const el = () => $m('#ds-' + who);
      const bad = sc.parts.some(([k, v]) => k === '手藝不足' && v <= DUEL_BADHAND);
      const rc = this.reaction(score, sc);
      at(t, () => { const e = el(); if (!e) return; e.classList.add('in', 'cooking'); e.querySelector('.ds-talk').textContent = this.cookTalk(rid, me ? State.name(rd.chef) : rd.opp.chef, bad); });
      t += 1000;
      at(t, () => { const e = el(); if (!e) return; e.classList.remove('cooking'); e.classList.add('reveal', rc.cls); });
      t += 700;
      at(t, () => { const s = $m('.ds-say'), j = $m('.ds-judge'); if (!s) return; s.innerHTML = `<i>${U.esc(rc.act)}</i>「${U.esc(rc.say)}」<br>${U.esc(this.comment(rd, who))}`; s.className = 'ds-say on ' + rc.cls; j.className = 'pt ds-judge ' + rc.cls; void j.offsetWidth; j.classList.add('react'); });
      t += 900;
      let run = 0;
      sc.parts.filter(([, v]) => v).forEach(([k, v]) => {
        at(t, () => { const e = el(); if (!e) return; run += v; e.querySelector('.ds-parts').insertAdjacentHTML('beforeend', `<span class="pp ${v < 0 ? 'neg' : v >= 30 ? 'big' : ''}">${k} ${v > 0 ? '+' : ''}${v}</span>`); e.querySelector('.ds-score span').textContent = Math.max(0, run); if (this.sideReact) this.sideReact(k, v); });   // v101：副審點頭或皺眉
        t += 170;
      });
      if (sc.mul !== 1) { at(t, () => { const e = el(); if (!e) return; e.querySelector('.ds-parts').insertAdjacentHTML('beforeend', `<span class="pp ${sc.mul < 1 ? 'neg' : 'big'}">${U.esc(sc.note)} ×${sc.mul}</span>`); }); t += 260; }
      at(t, () => { const e = el(); if (!e) return; const s = e.querySelector('.ds-score'); s.querySelector('span').textContent = score; s.classList.add('done', rc.cls); const tot = $m(me ? '.ds-tm' : '.ds-tt'); if (tot) { tot.textContent = (me ? this.tm0 : this.tt0) + score; tot.classList.remove('bump'); void tot.offsetWidth; tot.classList.add('bump'); } });
      t += 800;
    }
    at(t, () => {
      const tie = rd.mine === rd.theirs, win = tie ? '' : rd.mine > rd.theirs ? 'me' : 'opp';
      const e = win && $m('#ds-' + win); if (e) e.classList.add('win');
      const s = $m('.ds-say'); if (s) { s.className = 'ds-say on'; s.innerHTML = tie ? `這一道，兩邊<b>平手</b>。（${rd.mine} : ${rd.theirs}）` : win === 'me' ? `這一道，<b>雲來客棧</b>勝！（${rd.mine} : ${rd.theirs}）` : `這一道，<b>${U.esc(this.ch.name)}</b>勝。（${rd.mine} : ${rd.theirs}）`; }
      const sk = $m('[data-act="duelSkip"]'); if (sk) sk.hidden = true;
      const nx = $m('.ds-next'); if (nx) nx.hidden = false;
    });
    this.steps = steps;
    this.timers = steps.map(([ms, fn], i) => setTimeout(() => { fn(); steps[i] = null; }, ms));
  },
  clearShow() { (this.timers || []).forEach(clearTimeout); this.timers = []; },
  skipShow() {
    this.clearShow();
    const left = (this.steps || []).filter(Boolean);
    this.steps = [];
    for (const [, fn] of left) fn();
    document.querySelectorAll('.dshow .ds-side').forEach(e => e.classList.add('instant'));
  },
  next() {
    this.clearShow();
    if (this.round < 2) { this.round++; this.showRound(); return; }
    this.showFinal();
  },
  // 最終揭曉：總分跳動、勝方彩帶
  showFinal() {
    const ch = this.ch, won = this.won, draw = this.draw, rev = this.review();
    const rows = this.rounds.map((rd, i) => `<tr class="${rd.mine === rd.theirs ? '' : rd.mine > rd.theirs ? 'w' : 'l'}"><td>${DUEL_COURSE[i].name}</td><td>${RECIPE[rd.rid].name}<small>（${U.esc(State.name(rd.chef))}）</small></td><td><b>${rd.mine}</b></td><td><b>${rd.theirs}</b></td><td>${RECIPE[rd.opp.rid].name}<small>（${U.esc(rd.opp.chef)}）</small></td></tr>`).join('');
    const conf = won ? `<div class="ds-confetti">${Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 97) % 100}%;animation-delay:${(i % 9) * 0.18}s;background:${['#e8b828', '#d84a3a', '#5aa0e0', '#60c060', '#e070c0'][i % 5]}"></i>`).join('')}</div>` : '';
    UI.modal(`<div class="dshow final ${won ? 'won' : draw ? 'drawn' : 'lost'}">${conf}
      <div class="ds-banner"><span>${won ? '守館勝利！' : draw ? '平手' : this.close ? '惜敗……' : '敗北……'}</span></div>
      <div class="ds-final"><div><small>雲來客棧</small><b class="ds-count" data-n="${this.sumMine}">0</b></div><i>:</i><div><small>${U.esc(ch.name)}</small><b class="ds-count" data-n="${this.sumTheirs}">0</b></div></div>
      <table class="ds-table"><tr><th></th><th>我方</th><th>分</th><th>分</th><th>對手</th></tr>${rows}</table>
      ${rev.length ? `<div class="ds-review"><b>${won || draw ? '評審講評' : this.close ? '評審講評：只差一點' : '評審講評：輸在哪裡'}</b><ul>${rev.map(t => `<li>${U.esc(t)}</li>`).join('')}</ul></div>` : ''}
      <div class="ds-ctrl"><button class="btn big primary" data-act="duelFinal">繼續 ▶</button></div>
    </div>`, [], { noClose: true, wide: true, cls: 'dshow-modal' });
    const els = [...document.querySelectorAll('.dshow .ds-count')];
    const t0 = Date.now(), D = 1400;
    const tick = () => {
      const q = Math.min(1, (Date.now() - t0) / D), e = 1 - Math.pow(1 - q, 3);
      els.forEach(el => { el.textContent = Math.round(+el.dataset.n * e); });
      if (q < 1 && document.querySelector('.dshow.final')) setTimeout(tick, 33);
      else els.forEach(el => el.classList.add('done'));
    };
    setTimeout(tick, 33);
  },
  finalNext() { this.finish(); },

  // ---------- 結算 ----------
  settle() {
    const won = this.won, draw = !!this.draw, ch = this.ch, rw = ch.reward, m = this.m;
    const chefs = [...new Set(this.slots.map(s => s.chef))];
    const got = [];
    let repDelta;
    if (won) {
      G.stats.duelsWon++;
      G.duelResults[m] = 'win';
      G.money += rw.money; got.push(`${rw.money} 文`);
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
      G.money += half; got.push(`${half} 文`);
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
  drawLine() { return this.emperor ? DUEL_DRAW_EMPEROR : DUEL_DRAW_LINES[this.ch.name] || '平手……今天就先這樣，下次再分個高下。'; },
  finish() {
    if (this.sp && this.finishSpecial) return this.finishSpecial(this.won);
    const res = this.settle(), ch = this.ch;
    const lines = [[{ name: ch.name, look: ch.look }, res.won ? ch.winLine : res.draw ? this.drawLine() : ch.loseLine]];
    if (res.won) lines.push(['narr', `守館勝利！（總分 ${res.mine} : ${res.theirs}）獲得：${res.got.join('、')}。名聲 +${res.repDelta}`]);
    else if (res.draw) lines.push(['narr', `平手。（總分 ${res.mine} : ${res.theirs}）獲得：${res.got.join('、')}。名聲 +${res.repDelta}`]);
    else if (res.close) lines.push(['narr', `惜敗……（總分 ${res.mine} : ${res.theirs}）只差一點就贏了，街坊都說你們輸得很漂亮，所以名聲沒有掉。掌勺的幾位廚藝進步了一點。`]);
    else lines.push(['narr', `守館失利……（總分 ${res.mine} : ${res.theirs}）名聲 ${res.repDelta}。掌勺的幾位廚藝進步了一點。`]);
    if (this.emperor && res.won) lines.push(['narr', '聖上提筆，題了四個字：「天下一味」。這塊御賜的匾，掛上了雲來客棧的大堂。']);
    // v133：掌勺的每個人各說一句，寫好的兩人組合先說（台詞在 story-09.js 的 v133talk）
    if (typeof CookTalk133 !== 'undefined') lines.push(...CookTalk133.lines(this.slots, res.won, res.close, res.draw));
    else {
      const helper = res.chefs.find(id => id !== 'player');
      if (res.won && helper) lines.push([helper, U.pick(['贏了！少掌櫃你看到了嗎？', '呼……總算沒給客棧丟臉。', '嘿嘿，這下大家都知道雲來客棧的厲害了吧！'])]);
    }
    UI.closeModal();
    UI.dialog(lines, () => { UI.renderTop(); const cb = this.onDone; this.onDone = null; cb && cb(); });
  },
};
