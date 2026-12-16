// 用途：性別跟主角相反的四位夥伴、{a／b} 句子換性別
// ============================================================
//  v9：性別與主角相反的四位夥伴（蘇嵐、白墨、沈硯、玄塵）
//  主角是男的，這四位是女的；主角是女的，這四位是男的。
//  文字標記沿用 {主角是男時|主角是女時}，所以寫這四位時：{她|他}、{妳|你}。
//  （載入順序：… → folk → bestiary → flip → …）
// ============================================================

const FLIP_IDS = ['qing', 'mo', 'shenyan', 'xuan'];
const FLIP = {
  qing: {
    f: { look: { ...LOOKS.qing }, title: '劍修', bio: '青嵐劍派下山歷練的女弟子，打破了雲伯的花瓶賠不起，只好留下來跑堂抵債。性子急、腳程快，最愛吃辣。' },
    m: { look: { ...LOOKS.qing, skin: '#e8b890', style: ['topknot', 'headband'] }, title: '劍修', bio: '青嵐劍派下山歷練的少年弟子，打破了雲伯的花瓶賠不起，只好留下來跑堂抵債。性子急、腳程快，最愛吃辣。' },
  },
  mo: {
    m: { look: { ...LOOKS.mo }, title: '書生', bio: COMPANIONS.mo.bio },
    f: { look: { ...LOOKS.mo, skin: '#f8dcc0', style: ['long', 'scholarcap'] }, title: '女書生',
      bio: '女扮男裝考了三次科舉，三次落榜。字寫得好，算盤打得更好；滿口之乎者也，「在下」兩個字改不掉，心腸其實很軟。' },
  },
  shenyan: {
    m: { look: { ...LOOKS.shenyan }, title: '捕快', bio: COMPANIONS.shenyan.bio },
    f: { look: { ...LOOKS.shenyan, skin: '#f3cba8', style: ['ponytail', 'hat'] }, title: '女捕快',
      bio: '縣衙派駐桃溪鎮的女捕快，為了查荒山古墓一帶的失蹤案住進客棧。平常不太笑，做事一板一眼，衙門裡的男捕快都怕她三分。吃麵一定要加兩勺辣油。' },
  },
  xuan: {
    m: { look: { ...LOOKS.xuan }, title: '小道士', bio: COMPANIONS.xuan.bio },
    f: { look: { ...LOOKS.xuan, skin: '#f8dcc0', style: ['long', 'bun'], acc: '#4a6ab0' }, title: '小道姑',
      bio: '二十歲，從山上道觀偷溜下山捉妖的小道姑，道行不深、膽子不小，在亂葬崗被屍群困了三天三夜。嘴饞，最怕師父的戒尺。' },
  },
};

const Flip = {
  // 這位夥伴現在的性別
  sex(id) { return FLIP[id] ? (Gender.is() ? 'm' : 'f') : null; },
  is(id) { return FLIP_IDS.includes(id); },
};

// 資料裡的 {男|女} 標記：開新遊戲／讀檔時就地換成對應的文字（原文另外存著，換性別時再換一次）
const GenderText = {
  roots: [],
  store: null,
  RX: /\{[^{}|]*\|[^{}|]*\}/,
  add(...objs) { GenderText.roots.push(...objs); GenderText.store = null; },
  scan() {
    const out = [], seen = new Set();
    const walk = (o) => {
      if (!o || typeof o !== 'object' || seen.has(o)) return;
      seen.add(o);
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (typeof v === 'string') { if (GenderText.RX.test(v)) out.push([o, k, v]); }
        else if (v && typeof v === 'object') walk(v);
      }
    };
    GenderText.roots.forEach(walk);
    GenderText.store = out;
  },
  apply(f) {
    if (!GenderText.store) GenderText.scan();
    for (const [o, k, t] of GenderText.store) o[k] = t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (f ? b : a));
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
      LOOKS[id] = { ...v.look };
      COMPANIONS[id].title = v.title;
      COMPANIONS[id].bio = v.bio;
    }
    GenderText.apply(f);
  }, Gender);
})();
