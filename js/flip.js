// 用途：性別跟主角相反的六位夥伴、{a／b} 句子換性別
// ============================================================
//  v9：性別與主角相反的夥伴（蘇嵐、白墨、沈硯、玄塵；莫回、拾光 2026-12-27 加入）
//  主角是男的，這六位是女的；主角是女的，這六位是男的。
//  文字標記沿用 {主角是男時|主角是女時}，所以寫這六位時：{她|他}、{妳|你}。
//  莫回、拾光的夥伴資料比這支檔案晚載入（abyss.js、story-04.js），兩套長相先寫在這裡，那兩支再拿去用。
//  （載入順序：… → folk → bestiary → flip → …）
// ============================================================

const FLIP_IDS = ['qing', 'mo', 'shenyan', 'xuan', 'mohui', 'shiguang'];
const FLIP = {
  qing: {
    f: { look: { ...LOOKS.qing }, title: '劍修', bio: '青嵐劍派的女弟子，下山歷練時打破了雲伯的花瓶賠不起，只好留下來跑堂抵債。性子急，腳程快，吃什麼都要先找辣椒罐。' },
    m: { look: { ...LOOKS.qing, skin: '#e8b890', style: ['topknot', 'headband'] }, title: '劍修', bio: '青嵐劍派的少年弟子，下山歷練時打破了雲伯的花瓶賠不起，只好留下來跑堂抵債。性子急，腳程快，吃什麼都要先找辣椒罐。' },
  },
  mo: {
    m: { look: { ...LOOKS.mo }, title: '書生', bio: COMPANIONS.mo.bio },
    f: { look: { ...LOOKS.mo, skin: '#f8dcc0', style: ['long', 'scholarcap'] }, title: '女書生',
      bio: '女扮男裝考了三次科舉，三次落榜。字寫得好，算盤打得更好。滿口之乎者也，「在下」兩個字改不掉，心腸倒是軟的。' },
  },
  shenyan: {
    m: { look: { ...LOOKS.shenyan }, title: '捕快', bio: COMPANIONS.shenyan.bio },
    f: { look: { ...LOOKS.shenyan, skin: '#f3cba8', style: ['ponytail', 'hat'] }, title: '女捕快',
      bio: '縣衙派駐桃溪鎮的女捕快，為了查荒山古墓一帶的失蹤案住進客棧。不太笑，做事一板一眼，衙門裡的男捕快見了她都繞著走。吃麵一定要加兩勺辣油。' },
  },
  xuan: {
    m: { look: { ...LOOKS.xuan }, title: '小道士', bio: COMPANIONS.xuan.bio },
    f: { look: { ...LOOKS.xuan, skin: '#f8dcc0', style: ['long', 'bun'], acc: '#4a6ab0' }, title: '小道姑',
      bio: '二十歲，從山上道觀偷溜下山捉妖的小道姑。道行不深，膽子不小，在亂葬崗被屍群困了三天三夜。嘴饞，一提到師父的戒尺就縮手。' },
  },
  // 莫回：一面碎成兩半的鏡子。女版長直髮左黑右白、額頭銀帶嵌一面小圓鏡、深紫藍長裙上有銀色的裂紋
  mohui: {
    m: { look: { skin: '#f4e4d8', hair: '#eef0fa', style: ['long', 'split'], acc: '#221c34', cloth: '#2c2646', clothS: '#1a1630', accent: '#c8d0e8', pants: '#15122a' }, title: '鏡中客',
      bio: '一面古鏡化成的白衣客。很久以前，他替一位後悔的掌櫃把時光倒回去，一次又一次，倒到自己碎成兩半。現在他說只想看看「往前走」是什麼樣子。月俸：一塊擦鏡布。' },
    f: { look: { skin: '#f8e8de', hair: '#eef0fa', style: ['long', 'splitF', 'mirrorband'], acc: '#2a2640', cloth: '#45407a', clothS: '#2e2a58', accent: '#c8d0e8', pants: '#2e2a58', spec: 'mohui_f' }, title: '鏡中客',
      bio: '一面古鏡化成的白衣客。很久以前，她替一位後悔的掌櫃把時光倒回去，一次又一次，倒到自己碎成兩半。現在她說只想看看「往前走」是什麼樣子。月俸：一塊擦鏡布。' },
  },
  // 拾光：女版砂金色短髮到脖子、頭髮邊別著小沙漏、米白長裙滾淡金邊，裙襬散成細砂。
  // 簡介跟著世界換（story-04.js 的 worldProp），裡面自己有 {她|他} 標記，這裡不寫 bio
  // noshade：腳邊沒有影子（沙漏底下走出來的人），男女都一樣
  shiguang: {
    m: { look: { skin: '#fbead4', hair: '#f0d078', style: ['short', 'sandglass'], acc: '#8ad0e8', cloth: '#f6f0e0', clothS: '#d8c8a0', accent: '#e0a830', pants: '#b89860', noshade: true }, title: '沙漏之心' },
    f: { look: { skin: '#fcecd8', hair: '#e8c06a', style: ['bob', 'glasspin'], acc: '#8ad0e8', cloth: '#f8f2e4', clothS: '#dccca8', accent: '#e4c070', pants: '#dccca8', spec: 'shiguang_f', noshade: true }, title: '沙漏之心' },
  },
};

// 資料裡的 {男|女} 標記：開新遊戲／讀檔時就地換成對應的文字（原文另外存著，換性別時再換一次）
const GenderText = {
  roots: [],
  store: null,
  RX: /\{[^{}|]*\|[^{}|]*\}/,
  add(...objs) { GenderText.roots.push(...objs); GenderText.store = null; },
  scan() {
    const out = [], seen = new Set();
    // hid：拾光的資料是用「不可列舉」掛上去的（story-04.js 的 finHide），那底下也要看。
    // 那裡面會跟著世界換的欄位（getter）不能就地改成定字，留著標記，顯示的地方都有經過 Gender.tx
    const walk = (o, hid) => {
      if (!o || typeof o !== 'object' || seen.has(o)) return;
      seen.add(o);
      const at = (k, h) => {
        if (h) { const d = Object.getOwnPropertyDescriptor(o, k); if (!d || !('value' in d)) return; }
        const v = o[k];
        if (typeof v === 'string') { if (GenderText.RX.test(v)) out.push([o, k, v]); }
        else if (v && typeof v === 'object') walk(v, h);
      };
      for (const k of Object.keys(o)) at(k, hid);
      if (!Array.isArray(o)) for (const k of Object.getOwnPropertyNames(o)) if (!Object.prototype.propertyIsEnumerable.call(o, k)) at(k, true);
    };
    GenderText.roots.forEach(o => walk(o, false));
    GenderText.store = out;
  },
  apply(f) {
    if (!GenderText.store) GenderText.scan();
    // v202：{妳|你}＝對 FLIP_IDS 這幾位說的。女主角時留成 {你}，播放的時候才不會又被改成「妳」（跟 folk.js 的 Gender.tx 一樣）
    for (const [o, k, t] of GenderText.store) o[k] = (f ? t.replace(/\{妳\|你\}/g, '{你}') : t).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (f ? b : a));
  },
};
GenderText.add(COMPANIONS, BOND_EVENTS, ROMANCE, EPI_TIERS, EPILOGUES, QUESTS, OUTING_TALK, STORY, EX_RECRUIT, LEGENDS);

(function () {
  const base = Layers.below('Gender.apply', 'flip', Gender);
  Layers.add('Gender.apply', 'flip', function (g) {
    g = g || (typeof G !== 'undefined' ? G : null);
    base.call(Gender, g);
    const f = !!(g && g.gender === 'f');
    for (const id of FLIP_IDS) {
      const v = FLIP[id][f ? 'm' : 'f'];
      if (!COMPANIONS[id]) continue;
      LOOKS[id] = { ...v.look };   // look.spec：畫法用 art-04.js CHAR_SPEC 的另一列（女版的衣服、頭髮和男版不同）
      COMPANIONS[id].title = v.title;
      if (v.bio) COMPANIONS[id].bio = v.bio;
    }
    GenderText.apply(f);
  }, Gender);
})();
