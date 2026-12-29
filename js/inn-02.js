// 營業第 2 包：原本的 7 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v31money、v31cast、v31duel、v32life、v32core、v35inn、v42path

;
// ===== [v31money.js] 技能升級、古玩童與高階裝備加價 =====
// ============================================================
//  v31：銀兩的去處
//  ・技能升級：除了魄，還要付銀兩（Lv2 500／Lv3 1200／Lv4 3500／Lv5 9000；v158：Lv2 400 → 500，作者 2026-12-20）
//  ・古玩童：除了古玩，每一樣還要另付銀兩
//  ・珍品以上的兵器、飾品、寶物道具漲價（防具的價錢寫在 v31armor）
//  （以前一周目九月起每天淨賺五、六千文，年底存到二十萬，卻沒有東西可買）
// ============================================================
const SOUL_MONEY = [0, 500, 1200, 3500, 9000];   // 從 Lv L 升到 L+1 要付的銀兩（index＝L）
const KID_MONEY_K = 1.2;                         // 古玩童：沒寫 money 的貨另付「古玩價值 ×1.2」文（v147 起各樣貨都在 KID_GOODS 寫了 money，只剩法寶用這個）
const KID_MONEY_WANT = 2000;                     // 古玩童：即期（指定古玩）沒寫 money 時另付
const PRICE31 = { 3: 2.5, 4: 3.5 };              // 珍品 ×2.5、稀世 ×3.5（取整到 50 文）

// ---------- 漲價 ----------
(function () {
  const r50 = (n) => Math.round(n / 50) * 50;
  const up = (o, tier) => { if (o && o.price && !o._p31 && PRICE31[tier]) { o._p31 = o.price; o.price = r50(o.price * PRICE31[tier]); } };
  if (typeof WEAPONS !== 'undefined') for (const k in WEAPONS) { const d = WEAPONS[k]; up(d, d.tier); if (d.src && d.src.price && !d.src._p31 && PRICE31[d.tier]) { d.src._p31 = d.src.price; d.src.price = r50(d.src.price * PRICE31[d.tier]); } }
  if (typeof TRINKETS !== 'undefined') for (const k in TRINKETS) up(TRINKETS[k], TRINKETS[k].tier);
  if (typeof TOOLS !== 'undefined' && typeof Tier !== 'undefined') for (const k in TOOLS) { const t = Tier.tool(k); if (TOOLS[k].price < 9000 && PRICE31[t]) { TOOLS[k].tier = TOOLS[k].tier || t; up(TOOLS[k], t); } }
})();

// ---------- 技能升級要錢 ----------
if (typeof Soul !== 'undefined') {
  Soul.moneyOf = (L) => SOUL_MONEY[L] || 0;
  const cu0 = Layers.below('Soul.canUp', 'v31money', Soul);
  Layers.add('Soul.canUp', 'v31money', function (id, s) {
    const q = cu0.apply(this, arguments);
    const L = Soul.lv(id, s.name), m = Soul.moneyOf(L);
    if (q.ok && G.money < m) return { ok: false, why: `銀兩不夠（要 ${U.n(m)} 文）`, cost: q.cost, money: m };
    return Object.assign(q, { money: m });
  }, Soul);
  const up0 = Layers.below('Soul.up', 'v31money', Soul);
  Layers.add('Soul.up', 'v31money', function (id, name) {
    const s = Skills.list(id).find(x => x.name === name) || (id === 'player' && typeof PLAYER_SKILLS !== 'undefined' ? Object.values(PLAYER_SKILLS).find(x => x.name === name) : null);
    const m = s ? Soul.moneyOf(Soul.lv(id, name)) : 0;
    const L = up0.apply(this, arguments);
    if (L) G.money -= m;
    return L;
  }, Soul);
  Soul.btn = (function (b0) {
    return function (id, s) {
      const h = b0.apply(this, arguments);
      if (!/sk-up/.test(h)) return h;
      const L = Soul.lv(id, s.name), c = Soul.costOf(L), m = Soul.moneyOf(L), can = Soul.n() >= c && G.money >= m;
      return h.replace(/ (disabled )?title="花 (\d+) 個魄，/, ` ${can ? '' : UI.why(Soul.n() >= c ? '銀兩不足' : G.money >= m ? '魄不足' : '魄和銀兩都不足') + ' '}title="花 $2 個魄、${m.toLocaleString()} 文，`).replace(/・(\d+) 魄<\/button>/, `・$1 魄＋${m.toLocaleString()} 文</button>`);
    };
  })(Soul.btn);
}

// ---------- 古玩童：另付銀兩 ----------
if (typeof Kid !== 'undefined') {
  Kid.money = function (d) { if (!d) return 0; if (d.money != null) return d.money; return d.want ? KID_MONEY_WANT : Math.round((d.cost || 0) * KID_MONEY_K / 50) * 50; };
  const def0 = Layers.below('Kid.def', 'v31money', Kid);
  Layers.add('Kid.def', 'v31money', function (o) {
    const d = def0.apply(this, arguments); if (!d) return d;
    const m = Kid.money(d);
    return Object.assign({}, d, { money: m, desc: m > 0 ? (d.desc ? d.desc + '・' : '') + `另付 ${U.n(m)} 文` : (d.desc || '') });
  }, Kid);
  const tr0 = Layers.below('Kid.trade', 'v31money', Kid);
  Layers.add('Kid.trade', 'v31money', function (i) {
    const o = Kid.offers()[i], d = o && Kid.def(o);
    if (!d) return null;
    if (G.money < d.money) return null;
    const out = tr0.apply(this, arguments);
    if (out) G.money -= d.money;
    return out;
  }, Kid);
}

;
// ===== [v31cast.js] 料理踢館強弱兩版的對手資料 =====
// ============================================================
//  v31：踢館依客棧等級換人／換劇情（料理對決的月份）
//  low：客棧還小；high：客棧已經很有名。中間等級維持原本的挑戰者。
// ============================================================
const DUEL_CAST_COOK = {
  // 一月：王麻子的那一格整個換人
  1: {
    // 鎮口新開的滷肉攤，攤主接手爹的滷鍋才三個月
    low: { name: '麥穗兒', title: '新開張的滷肉攤',
      look: { skin: '#f0c49c', hair: '#3e2a1e', style: ['ponytail', 'bandana'], acc: '#5a8a3a', cloth: '#d8b458', clothS: '#b08e3a', accent: '#f4ead0', pants: '#5a4630' },
      team: ['麥穗兒', '賣豆花的小順', '菜攤的胖嬸'],
      pre: [
        ['narr', '鎮口新開了個滷肉攤。攤主麥穗兒從她爹手上接下滷鍋才三個月，攤前冷冷清清，蒼蠅都比客人多。'],
        ['narr', '一聽說雲來客棧也換了新手當家，她拉了兩個街坊幫忙，扛著滷鍋就找上門來了。'],
        ['narr', '她把滷鍋往地上一放，滷汁都晃了出來。她臉漲得通紅，嗓門倒是很大：「都是新手，我們比一比嘛！輸了也不丟人！」'],
        ['player', '妳連鍋都扛來了，那我們就比一場吧。妳先進來坐，我去生火。'],
      ],
      intro: '說好了，誰也別笑誰！今天贏了你們，我那攤子就有名了！請指教！',
      winLine: '……輸了。這張方子給你們。我爹老說，光有方子滷不出好肉，還要有耐心守在灶前。',
      loseLine: '我贏了！你們也別灰心，新手嘛，回去再滷一鍋就是。' },
    // 州城大酒樓的主廚：客棧換了主人不到一個月，就搶走了州城的客人
    high: { name: '霍長庚', title: '州城臨波樓主廚',
      look: { skin: '#e0ad86', hair: '#2a2228', style: ['toque', 'beard'], acc: '#f4f2ea', cloth: '#34527a', clothS: '#243a58', accent: '#e8e2cc', pants: '#262a36' },
      team: ['霍長庚', '臨波樓・紅案', '臨波樓・白案'],
      pre: [
        ['narr', '雲來客棧換人當家還不到一個月，名聲就傳進了州城，臨波樓的熟客一下子少了好幾桌。'],
        ['narr', '臨波樓的主廚霍長庚坐不住了，帶著紅案、白案兩位師傅，趕了大半天的路，找到桃溪鎮來。'],
        ['narr', '霍長庚進門先不開口，把大堂裡每張桌上的菜都看了一遍，才拱手：「我想親眼看看，是什麼菜把我的客人留住了。」'],
      ],
      intro: '在下是州城臨波樓的主廚霍長庚。一間鄉下客棧，才一個月就搶走了州城的客人。今天霍某要來看看，你們憑的是什麼。',
      winLine: '憑的是真本事。霍某服了。這張方子請收下。',
      loseLine: '名聲來得太快，手藝還沒跟上。州城的客人，霍某就先帶回去了。' },
  },

  // 二月：甜姑（之後會加入，只換劇情）
  2: {
    low: { same: true,
      pre: [
        ['narr', '渡口的甜姑挑著糖水擔子到鎮上送貨，路過雲來客棧，聽人說這間小店換了位少掌櫃。'],
        ['narr', '她把擔子往門邊一放，連圍裙都沒解，就大搖大擺地走了進來，下巴一揚：「貨都送完啦！順路來看看新掌櫃的手藝。我比一場就走，不耽誤你做生意！」'],
      ],
      intro: '嘻嘻，踢個館嘛，很快的！這麼小的店，比完了我還趕得及回渡口開鋪子。',
      winLine: '哎呀，順路踢個館，踢到鐵板了！好嘛，我服氣。這張紅豆沙的方子給你們。',
      loseLine: '嘻嘻，下次多放點糖嘛！店小不要緊，糖不能小氣喔。' },
    high: { same: true,
      pre: [
        ['narr', '「雲來客棧的甜品，比渡口那家還好吃。」這句話，甜姑已經在自己的鋪子裡聽到第三遍了。'],
        ['narr', '她掛出牌子，讓糖水鋪歇業一天，熬了一整夜的糖底，又帶上渡口最好的蔗糖，上門踢館來了。'],
        ['narr', '她板著臉進門，反手把圍裙的帶子勒緊，打了個死結：「渡口那家甜品鋪子就是我開的！我今天專程過來，就是要把招牌贏回去！」'],
      ],
      intro: '我鋪子裡的熟客全跑到你們這裡來了！熬了一夜的糖底，我一滴不剩都帶來啦！甜得過我才算數！',
      winLine: '熬了一整夜，還是輸……哎呀，服了服了！這張紅豆沙的方子給你們。',
      loseLine: '嘻嘻，名氣大有什麼用，又不能當糖放！回去多熬幾鍋吧！' },
  },

  // 三月：金鼎樓少東・金鈴（主線一：隔天她會回來問阿蓮的刀法）
  3: {
    low: { same: true,
      pre: [
        ['narr', '一個滿身金飾的姑娘晃進了客棧，走一步叮噹響一聲。她身後跟著兩個小徒弟，兩手空空，一樣食材也沒帶。'],
        ['narr', '這位是縣城金鼎樓的少東金鈴。她爹要派人來踢這間不肯賣地的小店，她說用不著勞動大師傅，自己來就夠了。'],
        ['narr', '她把大堂掃了一圈，挑了挑眉毛：「食材？我懶得帶。就用你們灶房裡現成的，隨手玩一場。」'],
      ],
      intro: '我是金鼎樓的金鈴。對付這種破客棧，用你們灶房裡的粗料就夠了。讓我看看你們有幾斤幾兩。',
      winLine: '怎麼可能？今、今天是我沒帶自己的刀！……這張方子給你們就是了！',
      loseLine: '哼，用粗料都贏得了。金鼎樓的門檻，你們摸都摸不到。' },
    high: { same: true,
      pre: [
        ['narr', '金鼎樓的轎子停在門口。少東金鈴下了轎，身後跟著一排挑夫，扁擔都壓彎了，挑的全是金鼎樓的上等食材。'],
        ['narr', '雲來客棧的名聲越來越響，縣城金鼎樓的客人一天比一天少。金大福放話要派人來踢館，金鈴自己要了這趟差事，她爹當場就答應了。'],
        ['narr', '她的袖子挽過了手肘，滿身金飾也摘了大半，眼睛直盯著灶房：「金鼎樓的客人被你們搶走了不少。今天，我要靠這雙手全部搶回來。」'],
      ],
      intro: '我是金鼎樓的金鈴。你們搶了誰家的客人，自己心裡有數吧？今天這個面子，我要替金鼎樓討回來。',
      winLine: '怎麼可能？金鼎樓最好的食材我全帶來了……拿去！這張方子你們拿去。',
      loseLine: '名氣再大又怎樣？金鼎樓的門檻，你們還是摸不到。' },
  },

  // 六月：慧明禪師（二周目起贏了會來掛單，只換劇情）
  6: {
    low: { same: true,
      pre: [
        ['narr', '雲遊四方的慧明禪師托著缽路過桃溪鎮，進門來化一碗齋飯。'],
        ['narr', '灶房端出一碗素麵。他嚐了一口，就放下筷子說：「可惜了這口灶。」'],
        ['narr', '他合掌說：「阿彌陀佛。灶是好灶，可惜掌灶的人心還浮著。貧僧想留下來切磋一場，請各位看看，幾樣平常的素菜能做到什麼地步。」'],
        ['player', '禪師請坐。這口灶可不可惜，我們比過了再說。'],
      ],
      intro: '阿彌陀佛。貧僧只是來化緣，什麼也沒準備。就借施主灶上現成的材料，隨緣切磋一場吧。',
      winLine: '善哉。貧僧看輕了這口小灶，是貧僧修行不夠。這張方子留給施主。',
      loseLine: '這口灶很好，是掌灶的人心還浮著。心一浮，菜也跟著浮。' },
    high: { same: true,
      pre: [
        ['narr', '雲來客棧在這一帶已經很有名，每天客人都坐得滿滿的，後廚宰的雞鴨也一天比一天多。'],
        ['narr', '慧明禪師聽說了這件事，在山寺裡關起門，試了三個月的齋菜，才背起缽下山。'],
        ['narr', '他進門先合掌行了一禮：「施主放心，貧僧沒有要勸各位吃素，只是想請滿堂的客人嚐嚐，一桌清齋不用殺生，也能做得很香。」'],
      ],
      intro: '阿彌陀佛。名聲越大，殺生越多。貧僧準備了三個月，想請施主嚐嚐這桌齋菜。',
      winLine: '善哉。除了殺生，施主的菜貧僧挑不出毛病。這張方子留給施主。',
      loseLine: '施主的菜不差。只是人在灶前，心思都跑去門口數客人了。心浮，菜也浮。' },
  },

  // 八月：御膳房總管（贏了會交出御膳房存檔，只換劇情）
  8: {
    low: { same: true,
      pre: [
        ['narr', '一位臉很白、沒有鬍子的老人帶著兩個徒弟進門歇腳，要了一壺茶。他說話細聲細氣的，自稱「咱家」。'],
        ['narr', '他是微服出京的御膳房總管。他手上有一份民間名廚的名單，從頭翻到尾都沒有這間小店。'],
        ['narr', '茶喝到一半，灶房飄出一股香氣。他用力聞了兩下，放下茶杯，掩著嘴笑：「名冊上沒有記的小店，偶爾也能碰到幾塊璞玉。既然進了門，咱家就順手替宮裡試試你們的成色。」'],
      ],
      intro: '咱家奉命尋訪民間名廚，你們這間小店本來不在名單上。今天算你們運氣好。來，露兩手給咱家看看。',
      winLine: '嘖，這麼好的一家店，名單上居然漏了。咱家記下了。這張方子賞給你們。',
      loseLine: '粗茶淡飯，上不了檯面。咱家還是照著名單走吧。' },
    high: { same: true,
      pre: [
        ['narr', '雲來客棧的名聲傳進了京城。幾輛不起眼的馬車停在門口，車上抬下來一口貼著封條的食材箱。'],
        ['narr', '下車的是微服出京的御膳房總管。他那份民間名廚的名單，第一行寫的就是這間客棧。'],
        ['narr', '他親手揭開封條，細聲細氣地說：「咱家這趟是專程來的。這箱東西，宮外的人一輩子也見不到幾次。」'],
      ],
      intro: '咱家奉命微服尋訪民間名廚。你們的名字，京城裡已經有人在說了。可別讓咱家白跑這一趟。',
      winLine: '名不虛傳。咱家回京照實稟報。這張方子賞給你們。',
      loseLine: '名氣跑得比手藝快。在宮裡，名不副實比沒有名氣還糟。' },
  },

  // 十一月：天廚子的那一格整個換人
  11: {
    // 與天廚子齊名、酒樓毀於大火的老廚子：重開之前，挑一間沒名氣的小店試刀
    low: { name: '邵遠舟', title: '歸鶴樓舊主',
      look: { skin: '#d6a27a', hair: '#8a8480', style: ['short', 'beard'], cloth: '#4c4844', clothS: '#34302c', accent: '#d0682e', pants: '#2a2624' },
      team: ['邵遠舟', '舊徒・阿鈞', '舊徒・阿錚'],
      pre: [
        ['narr', '十年前，歸鶴樓的邵遠舟和天廚子齊名。一年前，一場大火把歸鶴樓燒得什麼都不剩。'],
        ['narr', '現在他打算重開歸鶴樓。開灶之前，他想先找一間沒什麼名氣的小店，悄悄試一試刀。'],
        ['narr', '他的刀包邊角焦了一塊，是在火場裡被燻的。他朝大堂拱了拱手：「邵某歇灶一年，手生得很。今天想借貴店的爐火試試刀，請掌櫃成全。」'],
      ],
      intro: '在下邵遠舟。歇了一年，刀工都生疏了，要是切壞了什麼，掌櫃別見怪。這件事也請別張揚。',
      winLine: '是我看輕了這間小店。這張方子是從火場裡搶出來的，與其跟著我，不如交給你們。',
      loseLine: '手感回來了一些，多謝。等歸鶴樓重新開張，請你們來吃第一桌。' },
    // 二十年不下山的鼎嶽廚門掌門：她說好的館子天下廚子都服，說不好的招牌難保
    high: { name: '卓青禾', title: '鼎嶽廚門掌門',
      look: { skin: '#f2dcc6', hair: '#dcdcd8', style: ['bun', 'pin'], acc: '#d8b050', cloth: '#2a5a4a', clothS: '#1c4034', accent: '#efe4c0', pants: '#1a2c26' },
      team: ['卓青禾', '鼎嶽首徒', '鼎嶽次徒'],
      pre: [
        ['narr', '雲來客棧的名聲傳遍了九州。鼎嶽廚門的弟子在各地酒樓掌勺，他們寄回山上的信，十封裡有三封提到這裡。'],
        ['narr', '鼎嶽廚門說好的館子，天下的廚子都服氣。被他們說不好的館子，招牌多半掛不到三年。'],
        ['narr', '掌門卓青禾二十年沒有下過山，這一次親自帶著兩名得意弟子來了。'],
        ['narr', '卓青禾在門口站了一會，把匾額上的字一筆一筆看完，才走進門：「弟子們在信上誇得再好，也只是紙上的話。雲來客棧到底有幾分本事，老身要親口嚐過才知道。」'],
      ],
      intro: '老身卓青禾。別人說好說壞，老身不管，只信自己這條舌頭。三道菜就知道了。',
      winLine: '名副其實。鼎嶽廚門的方子向來不外傳，老身今天破一回例。這一張拿去。',
      loseLine: '手藝還差半步。招牌掛得這麼高，掉下來是會砸人的。' },
  },
};

;
// ===== [v31duel.js] 踢館依客棧實力換強弱對手 =====
// ============================================================
//  v31：每月踢館依客棧的情況換人／換劇情
//  ・料理對決（一、二、三、六、八、十一月）看「客棧等級」（含名聲往下一級走了幾成）
//  ・比武（四、五、七、九、十月）看「客棧裡等級最高的五個人的平均等級」，和這個月的進度等級（ARENA_LV）比，決定是哪一版的對手；
//    對手的等級另外算：前三名平均 +2（2026-12-22，Duel31.foeLv）
//  ・落後：low（對手弱一些、獎勵少一些）｜持平：原本的挑戰者｜領先：high（對手強、獎勵多）
//  ・對手資料在 v31cast.js（料理）、v31castb.js（比武）；十二月的季冬／皇上已經依客棧等級分開，不在這裡
//  ・二周目起被別人頂替的月份（v29：蜜三刀、一粒、浪七娘、剔骨娘）不套用
// ============================================================
const DUEL_TIER = {
  cook: { low: 0.82, high: 1.12 },                         // 料理對手實力
  fight: { low: { k: 0.9 }, high: { k: 1 } },   // 比武對手：體力與攻擊倍率（等級照 foe 算，不看領先或落後）
  foe: { top: 3, dL: 2 },                         // 比武對手的等級＝客棧裡等級最高的前三位平均，再加 2 級（2026-12-22 作者決定）。比武當天開場才定下來；聽到傳聞那天就定的話，等二十幾天後比武，我方早就高出一大截
  reward: { low: 0.6, high: 1.5 },                        // 贏了拿到的銀兩、名聲
  // 料理：客棧分數（等級＋往下一級的名聲進度）低於 [0] 算落後、到 [1] 算領先
  inn: { 1: [1.25, 2], 2: [1.5, 2.5], 3: [2, 3], 6: [3, 4], 8: [3.5, 4.5], 11: [4, 5] },
  // 比武：前五人的平均等級 − 這個月的比武等級；≤ low 算落後、≥ high 算領先
  lv: { low: -10, high: 12 },   // 2026-12-22：領先從 5 級改成 12 級
  name: { low: '客棧還小', high: '名聲在外' },
};

const Duel31 = {
  lock: null,
  cast(m) { return (typeof DUEL_CAST_COOK !== 'undefined' && DUEL_CAST_COOK[m]) || (typeof DUEL_CAST_FIGHT !== 'undefined' && DUEL_CAST_FIGHT[m]) || null; },
  isFight(m) { return typeof DUEL_CAST_FIGHT !== 'undefined' && !!DUEL_CAST_FIGHT[m]; },
  innScore(g) {
    g = g || G;
    const L = g.innLevel || 1, a = INN_LEVELS[L], b = INN_LEVELS[L + 1];
    const lo = (a && a.rep) || 0, hi = b ? b.rep : lo + 1500;
    return L + Math.max(0, Math.min(0.99, ((g.rep || 0) - lo) / Math.max(1, hi - lo)));
  },
  topAvg(n) {
    const L = State.joined().map(id => State.lv(id)).sort((a, b) => b - a).slice(0, n);
    return L.length ? L.reduce((s, x) => s + x, 0) / L.length : 1;
  },
  top5() { return Duel31.topAvg(5); },
  // 比武對手的等級：比武當天開場時定下來（G.duelLv31[月]，存檔欄位，舊存檔沒有就照現在算），在那之前跟著客棧前三名走
  foeLv(m) {
    const v = typeof G !== 'undefined' && G && G.duelLv31 && G.duelLv31[m];
    return Number.isFinite(v) ? v : U.clamp(Math.round(Duel31.topAvg(DUEL_TIER.foe.top) + DUEL_TIER.foe.dL), 1, State.maxLv());
  },
  raw: {},
  // 這個月比武對手原本的等級（不經過分級，免得互相呼叫）
  baseLv(m) {
    const base = Duel31.raw[m] ? Duel31.raw[m]() : null, f = base && base.fight;
    if (!f) return 0;
    return ARENA_BASE_LV(m, State.tier(), f.L);
  },
  // 'low' | 'high' | null（持平）
  calc(m) {
    if (typeof G === 'undefined' || !G || !Duel31.cast(m)) return null;
    if (Duel31.isFight(m)) {
      if (typeof Arena === 'undefined') return null;
      const d = Duel31.top5() - Duel31.baseLv(m);
      return d <= DUEL_TIER.lv.low ? 'low' : d >= DUEL_TIER.lv.high ? 'high' : null;
    }
    const B = DUEL_TIER.inn[m]; if (!B) return null;
    const s = Duel31.innScore();
    return s < B[0] ? 'low' : s >= B[1] ? 'high' : null;
  },
  // 踢館開始時鎖住（比武途中升級不會換人）
  // v133：聽到傳聞（Kitchen.learn）或踢館開始時，把這個月是哪一版記在 G.duelWho31[m]（'low'／'high'／'mid'），
  //   之後客棧升級也照這一版，傳聞說的人和真的上門的人才會一樣；比完以後提到這個月的對手也是同一個人
  tier(m) {
    const k = Duel31.lock;
    if (k && k.m === m && typeof G !== 'undefined' && G && k.day === G.day && k.cycle === (G.cycle || 1)) return k.tier;
    const f = Duel31.fixed(m);
    return f !== undefined ? f : Duel31.calc(m);
  },
  fixed(m) {
    const f = typeof G !== 'undefined' && G && G.duelWho31 && G.duelWho31[m];
    return f ? (f === 'mid' ? null : f) : undefined;
  },
  fix(m) {
    if (typeof G === 'undefined' || !G || !Duel31.cast(m)) return;
    G.duelWho31 = G.duelWho31 || {};
    if (!G.duelWho31[m]) G.duelWho31[m] = Duel31.calc(m) || 'mid';
  },
  cache: {},
  make(m, t, base) {
    const v = (Duel31.cast(m) || {})[t]; if (!v || !base) return base;
    const key = m + t + (base._sub29 ? 's' : '');
    const c = Duel31.cache[key];
    if (c && c._base === base) return c;
    const o = Object.assign({}, base, v.same ? {} : { name: v.name, title: v.title, look: v.look, team: v.team || null },
      { intro: v.intro, winLine: v.winLine, loseLine: v.loseLine, pre31: v.pre || [], _tier: t, _base: base });
    if (v.same) o.team = base.team;
    if (!o.team) delete o.team;
    if (!Duel31.isFight(m)) o.power = Math.round(base.power * DUEL_TIER.cook[t]);
    if (base.reward) {
      const k = DUEL_TIER.reward[t];
      o.reward = Object.assign({}, base.reward, { money: Math.round((base.reward.money || 0) * k / 10) * 10, rep: Math.round((base.reward.rep || 0) * k) });
    }
    if (base.fight) {
      o.fight = Object.assign({}, base.fight, v.fight || {});
      if (v.fight && v.fight.mi) o.fight.mi = Object.assign({}, base.fight.mi, v.fight.mi);
      if (v.fight && v.fight.talk) o.fight.talk = v.fight.talk;
      else if (v.talk) o.fight.talk = v.talk;
    }
    o.partners31 = v.partners || null;
    Duel31.cache[key] = o;
    return o;
  },
  // 給介面用：這個月的踢館是哪一級
};

// ---------- 把 CHALLENGERS 的那幾格換成「看情況」的 ----------
(function () {
  if (typeof CHALLENGERS === 'undefined') return;
  for (let m = 1; m <= 11; m++) {
    if (!Duel31.cast(m)) continue;
    const i = m - 1, d = Object.getOwnPropertyDescriptor(CHALLENGERS, i);
    if (!d) continue;
    const get0 = d.get ? d.get : () => d.value;
    Duel31.raw[m] = () => get0.call(CHALLENGERS);
    Object.defineProperty(CHALLENGERS, i, { configurable: true, enumerable: true, set() { },
      get() {
        const base = get0.call(CHALLENGERS);
        if (!base || base._sub29) return base;
        const t = Duel31.tier(m);
        return t ? Duel31.make(m, t, base) : base;
      } });
  }
})();

// ---------- 踢館開始：鎖住級別、上門前的劇情 ----------
if (typeof Duel !== 'undefined') {
  const st0 = Layers.below('Duel.start', 'v31duel', Duel);
  Layers.add('Duel.start', 'v31duel', function (onDone, sp) {
    const m = State.month();
    const emperor = !sp && m === 12;
    if (sp || emperor) return st0.apply(this, arguments);
    Duel31.fix(m);   // v133：聽過傳聞的話照傳聞那一版
    if (Duel31.isFight(m)) { G.duelLv31 = G.duelLv31 || {}; if (!Number.isFinite(G.duelLv31[m])) G.duelLv31[m] = Duel31.foeLv(m); }   // 對手等級當天定下來，打到一半升級、重打都不變
    Duel31.lock = { m, day: G.day, cycle: G.cycle || 1, tier: Duel31.tier(m) };
    const ch = CHALLENGERS[m - 1], pre = (ch && ch.pre31) || [];
    if (!pre.length) return st0.apply(this, arguments);
    const dg0 = UI.dialog;
    let once = false;
    UI.dialog = function (lines) {
      if (!once) { once = true; UI.dialog = dg0; arguments[0] = [...pre, ...lines]; }
      return dg0.apply(UI, arguments);
    };
    try { return st0.apply(this, arguments); } finally { UI.dialog = dg0; }
  }, Duel);
}

// ---------- 比武：等級、強度、同伴換人 ----------
if (typeof Arena !== 'undefined') {
  Duel31._lv0 = Arena.lv;
  Arena.lv = function (m = Arena.m) {
    return ARENA_LV[m] && typeof G !== 'undefined' && G && G.companions ? Duel31.foeLv(m) : Duel31._lv0.call(this, m);
  };
  const tu0 = Layers.below('Arena.tune', 'v31duel', Arena);
  Layers.add('Arena.tune', 'v31duel', function (m = Arena.m) {
    const T = tu0.apply(this, arguments), ch = CHALLENGERS[m - 1];
    const t = ch && ch._tier;
    if (!t || !Duel31.isFight(m)) return T;
    const k = DUEL_TIER.fight[t].k;
    return Object.assign({}, T, { hp: (T.hp || 1) * k, atk: (T.atk || 1) * k });
  }, Arena);
  const pa0 = Layers.below('Arena.partners', 'v31duel', Arena);
  Layers.add('Arena.partners', 'v31duel', function (m = Arena.m) {
    const out = pa0.apply(this, arguments), ch = CHALLENGERS[m - 1], P = ch && ch.partners31;
    if (!P) return out;
    return out.map(p => {
      const o = P[p.key]; if (!o) return p;
      const suf = /・?[甲乙丙]$/.test(p.name || '') && (ARENA_TEAMS[m] || []).some(x => x.key === p.key && (x.n || 1) > 1) ? '・' + p.name.slice(-1) : '';
      return Object.assign({}, p, o, { name: (o.name || p.name.replace(/・?[甲乙丙]$/, '')) + suf, base31: o.name || null });
    });
  }, Arena);
}

// ---------- 介面：準備畫面「本月踢館」那一行 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined' || !UI.renderPrep) return;
  const rp0 = Layers.below('UI.renderPrep', 'v31duel', UI);
  Layers.add('UI.renderPrep', 'v31duel', function () {
    const out = rp0.apply(this, arguments);
    try {
      const m = State.month();
      if (m <= 11 && !G.duelResults[m] && typeof document !== 'undefined') {
        const row = [...document.querySelectorAll('#feed .prep-info > div')].find(d => /本月踢館：/.test(d.textContent));
        if (row) {
          // 比武對手的等級以實際上場的為準
          if (typeof Arena !== 'undefined' && Arena.is(m)) row.innerHTML = row.innerHTML.replace(/對手 Lv \d+/, `對手 Lv ${Arena.lv(m)}`);
          const t = Duel31.tier(m);
          if (t) row.insertAdjacentHTML('beforeend', ` <small class="${t === 'high' ? 'red' : 'g'}">${t === 'high' ? '強敵・獎勵多' : '弱敵・獎勵少'}</small>`);
        }
      }
    } catch (e) { Dbg.err(e); }
    return out;
  }, UI);
});

;
// ===== [v32life.js] 夥伴作息、夜晚位置與動作資料 =====
// ============================================================
//  v32：每個人的作息、晚上在客棧的位置與動作、待機與戰鬥動作
//  ・sleep: [幾點睡, 幾點醒]，睡著的時段是「睡的那個鐘頭」到「醒的那個鐘頭之前」，會跨過子夜
//    例：[21, 1] = 21、22、23、0 點睡著，1 點醒著；null = 不睡
//  ・spot: 晚上在大堂的位置；act: 晚上的招牌動作（畫法見 v32anim.js 的 ACT32）；doing: 滑鼠移上去看到的那句
//  ・idle: 顧店時站著的樣子；battle: 戰鬥出手的樣子
// ============================================================
const LIFE = {
  // —— 早睡的 ——
  lian:     { sleep: [22, 5],  why: '天亮前要起來熬高湯',             spot: 'kitchen', act: 'wok',      doing: '翻鍋練手腕，菜在半空翻個身',   idle: 'bob',    battle: 'dash' },
  miao:     { sleep: [22, 6],  why: '草木跟著太陽作息，天黑就想睡',     spot: 'window',  act: 'sprout',   doing: '捧著一株嫩芽，看它開花', idle: 'bounce', battle: 'cast' },
  laohuai:  { sleep: [22, 4],  why: '種田的人雞一叫就起床，亥時就睡了',       spot: 'door',    act: 'doze',     doing: '拄著鋤頭打盹，點一下頭又醒',   idle: 'nod',    battle: 'cast' },
  huiming:  { sleep: [22, 3],  why: '寅時要上早課，亥時就熄燈',       spot: 'corner',  act: 'beads',    doing: '閉目撥念珠', idle: 'nod',    battle: 'cast' },
  // —— 半夜才醒的 ——
  yan:      { sleep: [21, 1],  why: '劍冢裡不分白天晚上，睡兩個時辰就醒',   spot: 'corner',  act: 'cool',     doing: '閉著眼靠在柱邊，不知在想什麼',   idle: 'still',  battle: 'dash' },
  zhongwan: { sleep: [21, 0],  why: '更夫當久了，半夜總會醒來報更',   spot: 'window',  act: 'bell',     doing: '輕輕搖一下銅鈴，報一聲更',       idle: 'still',  battle: 'heavy' },
  baizhi:   { sleep: [23, 1],  why: '半夜總會醒一次，醒了就碾藥',     spot: 'corner',  act: 'pound',    doing: '搗藥',   idle: 'bob',    battle: 'throw' },
  // —— 亥時、子時睡的 ——
  qing:     { sleep: [23, 6],  why: '師門規矩，卯時要練劍',           spot: 'open',    act: 'sword',    doing: '在後院練劍，一招接一招', idle: 'fidget', battle: 'flurry' },
  lubu:     { sleep: [23, 5],  why: '軍中作息，五更就起來操練',       spot: 'counter', act: 'halberd',  doing: '把畫戟舞了一圈，重重往地上一放',   idle: 'bounce', battle: 'leap' },
  moyu:     { sleep: [23, 4],  why: '寅時就要進山，睡得早',           spot: 'corner',  act: 'bow',      doing: '拉弓、瞄準，又慢慢放下',         idle: 'still',  battle: 'shoot' },
  aniu:     { sleep: [23, 5],  why: '碼頭天沒亮就開工，頭一沾枕頭就睡著',     spot: 'table',   act: 'gobble',   doing: '一碗接一碗扒飯',         idle: 'bob',    battle: 'heavy' },
  mohui:    { sleep: [23, 7],  why: '鏡子照不到暗的地方，熄了燈就睡',       spot: 'desk',    act: 'mirror',   doing: '鏡子裡的影子走出來又走回去',   idle: 'float',  battle: 'cast' },
  qiushui:  { sleep: [23, 4],  why: '打魚的人要比魚早起',             spot: 'stairs',  act: 'net',      doing: '撒網、收網',     idle: 'still',  battle: 'throw' },
  shan:     { sleep: [0, 6],   why: '走鏢守夜慣了，子時前睡不著',     spot: 'door',    act: 'jar',      doing: '單手提起酒罈灌一口', idle: 'still',  battle: 'heavy' },
  tie:      { sleep: [0, 7],   why: '手一癢就睡不著，總要磨到半夜',   spot: 'table',   act: 'forge',    doing: '在鐵砧上敲打，火星四濺',       idle: 'bounce', battle: 'heavy' },
  xuan:     { sleep: [0, 6],   why: '子時前得畫完當天的符',           spot: 'table',   act: 'fu',       doing: '踏步畫符，符紙亮了一下',   idle: 'fidget', battle: 'cast' },
  shenyan:  { sleep: [0, 6],   why: '子時巡完最後一趟才睡',           spot: 'door',    act: 'ruler',    doing: '轉著鐵尺，四下打量',   idle: 'still',  battle: 'dash' },
  ruyan:    { sleep: [0, 8],   why: '白天說書，夜裡整理故事',         spot: 'table',   act: 'gavel',    doing: '搖扇，拍一下醒木',     idle: 'sway',   battle: 'cast' },
  aishan:   { sleep: [0, 7],   why: '烤爐的炭火要守到熄才睡',         spot: 'counter', act: 'spice',    doing: '往烤串上撒孜然，一邊哼歌',     idle: 'bob',    battle: 'spin' },
  sunpo:    { sleep: [0, 5],   why: '老人家睡得淺，躺早了也睡不著',     spot: 'table',   act: 'brew',     doing: '搧著茶爐',   idle: 'nod',    battle: 'cast' },
  hailao:   { sleep: [0, 6],   why: '岸上的床不晃，總要喝到睏',       spot: 'open',    act: 'punch',    doing: '打一套空拳',   idle: 'sway',   battle: 'flurry' },
  guqu:     { sleep: [0, 9],   why: '黃昏彈了三百年，入夜才算下工',   spot: 'stairs',  act: 'pipa',     doing: '閉眼彈琵琶',   idle: 'nod',    battle: 'cast' },
  // —— 夜貓子 ——
  mo:       { sleep: [1, 8],   why: '挑燈夜讀的習慣，落榜了也改不掉', spot: 'desk',    act: 'abacus',   doing: '打算盤',   idle: 'nod',    battle: 'cast' },
  jinling:  { sleep: [1, 7],   why: '白天嘴硬，半夜偷偷在灶房練菜',   spot: 'kitchen', act: 'carve',    doing: '把蘿蔔刻成一朵花',       idle: 'bob',    battle: 'flurry' },
  tiangu:   { sleep: [1, 9],   why: '糖水鋪做宵夜生意，丑時才收攤',   spot: 'counter', act: 'stir',     doing: '攪著銅鍋裡的糖水',       idle: 'fidget', battle: 'cast' },
  hongxiao: { sleep: [1, 9],   why: '跑戲班的人，散了場才吃晚飯',     spot: 'open',    act: 'ribbon',   doing: '甩著彩帶轉圈',         idle: 'bounce', battle: 'spin' },
  xiaoqi:   { sleep: [2, 10],  why: '夜市的燈不熄，人就不睏',         spot: 'table',   act: 'juggle',   doing: '拋三顆球',   idle: 'fidget', battle: 'throw' },
  xueshou:  { sleep: [3, 10],  why: '魔教總壇的灶，向來半夜才開',     spot: 'kitchen', act: 'taste',    doing: '嚐一口湯，皺起眉頭', idle: 'still',  battle: 'dash' },
  haire:    { sleep: [4, 10],  why: '守了三百年燈，夜裡反而清醒',     spot: 'door',    act: 'lantern',  doing: '提著燈，輕輕唱歌', idle: 'sway',   battle: 'cast' },
  jiu:      { sleep: [5, 12],  why: '狐狸晝伏夜出，天亮才肯睡',       spot: 'window',  act: 'foxfire',  doing: '甩著尾巴，玩一團狐火', idle: 'sway', battle: 'cast' },
  yaoguang: { sleep: [5, 11],  why: '當了幾千年星星，天亮才睏',       spot: 'window',  act: 'stars',    doing: '數北斗的星，數到第六顆就發亮',   idle: 'float',  battle: 'cast' },
  // —— 不睡的 ——
  xiefu:    { sleep: null,     why: '機關人不用睡，只要換機油',       spot: 'kitchen', act: 'gear',     doing: '齒輪手臂轉個不停',       idle: 'still',  battle: 'dash' },
  shiguang: { sleep: null,     why: '一千多年沒睡過，不知道怎麼睡',   spot: 'desk',    act: 'hourglass', doing: '把沙漏翻過來',       idle: 'float',  battle: 'cast' },
};

;
// ===== [v32core.js] 夜晚規矩、作息與幾個系統調整 =====
// ============================================================
//  v32：夜晚的規矩與幾個系統調整
//  ・每個人有自己的作息（LIFE，見 v32life.js）：睡著了就不能聊天、請吃飯、切磋
//    住客、訪客子時就睡；夥伴醒著的話，最晚聊到 02:00
//  ・夜歸的體力：21:00 就寢回復 100%，02:00 回來只回復 30%，中間照比例
//  ・閒聊改成三選一，有加好感也有扣好感的回答（CHAT_TOPICS_A／B）
//  ・好感扣分先扣情誼（金色愛心），不會一口氣把情誼歸零
//  ・菜系改成兩個字：舊存檔的菜系名稱自動換掉
// ============================================================
const REST32 = { full: 1, last: 0.3, relicLast: 0.65, span: NIGHT_OUT_END - NIGHT_START };

const Life = {
  of(id) { return typeof LIFE !== 'undefined' ? LIFE[id] || null : null; },
  hourAt(min) { return Math.floor(min / 60) % 24; },
  // 某個時刻（一天中的分鐘數，可超過 24:00）睡著了沒
  asleep(id, min) {
    const L = Life.of(id); if (!L || !L.sleep) return false;
    const h = Life.hourAt(min == null ? State.nightNow() : min), [s, w] = L.sleep;
    return s < w ? (h >= s && h < w) : (h >= s || h < w);
  },
  hh(h) { return String(h).padStart(2, '0') + ':00'; },
  // 今晚還醒著的時段（給夜晚卡片的說明用）
  // 現在睡著、但 02:00 前會醒，醒來還來得及做一件事：要等幾分鐘（不行就回傳 -1）
  waitMin(id, min) {   // min：從幾點算（沒給就是現在）
    const L = Life.of(id), now = min == null ? State.nightNow() : min; if (!L || !L.sleep || !Life.asleep(id, now) || G.nightAP < 1) return -1;
    const w = L.sleep[1] * 60, at = w >= now ? w : w + 24 * 60;
    return at + NIGHT_AP_MIN <= NIGHT_OUT_END ? at - now : -1;
  },
};

const Rest32 = {
  // t：就寢時刻離 21:00 幾分鐘
  frac(t) {
    const relic = typeof Fabao !== 'undefined' && Fabao.has && Fabao.has('guiyun');
    const last = relic ? REST32.relicLast : REST32.last;
    const k = Math.max(0, Math.min(1, (t || 0) / REST32.span));
    return REST32.full - (REST32.full - last) * k;
  },
};

(function () {
  // —— 菜系名稱：舊存檔 ——
  const CU_OLD = /(烈陽|赤霞|南溟|煙水|鼎嶽|蓬海|雲澤|蒼嶺|沙海)饌/g;
  const mg0 = Layers.below('State.migrate', 'v32core', State);
  Layers.add('State.migrate', 'v32core', function (g) {
    const gg = g || G;
    try {
      if (gg) {
        const s = JSON.stringify(gg);
        if (CU_OLD.test(s)) { CU_OLD.lastIndex = 0; const n = JSON.parse(s.replace(CU_OLD, '$1')); for (const k of Object.keys(gg)) delete gg[k]; Object.assign(gg, n); }
        CU_OLD.lastIndex = 0;
      }
    } catch (e) { Dbg.err(e); }
    return mg0.apply(this, arguments);
  }, State);

  // —— 好感扣分先扣情誼 ——
  const aa0 = Layers.below('Aff.add', 'v32core', Aff);
  Layers.add('Aff.add', 'v32core', function (c, n) {
    if (c && n < 0 && c.affx > 0) { const take = Math.min(c.affx, -n); c.affx -= take; n += take; if (!n) return; }
    return aa0.call(this, c, n);
  }, Aff);

  // —— 夜歸的體力 ——
  const fin0 = Layers.below('Explore.finish', 'v32core', Explore);
  Layers.add('Explore.finish', 'v32core', function () {
    const r = Explore.run, was = r && !r.over;
    const out = fin0.apply(this, arguments);
    if (was && r && !r.arena && r.party) { G.backAt = G.backAt || {}; for (const id of r.party) G.backAt[id] = G.nightMin || 0; }
    return out;
  }, Explore);
  if (typeof Fabao !== 'undefined' && Fabao.restBack) {
    const ad0 = Layers.below('State.advanceDay', 'v32core', State);
    Layers.add('State.advanceDay', 'v32core', function () {
      const tired = (G.exploredTonight || []).filter(id => G.companions[id]);
      const back = Object.assign({}, G.backAt || {}), bed = G.nightMin || 0;
      const rb0 = Fabao.restBack;
      Fabao.restBack = () => 0;   // 舊的固定比例不算了，下面照時間算
      let notes;
      try { notes = ad0.apply(this, arguments); } finally { Fabao.restBack = rb0; }
      G.backAt = {};
      const groups = {};
      for (const id of tired) {
        const t = id === 'player' ? Math.max(back[id] || 0, bed) : (back[id] != null ? back[id] : bed);
        const f = Rest32.frac(t);
        State.restore(id, Math.round(18 * State.maxSta(id) / 100 * f));
        const key = `${State.hm(NIGHT_START + t)}|${Math.round(f * 100)}`;
        (groups[key] = groups[key] || []).push(State.name(id));
      }
      if (Array.isArray(notes)) {
        const i = notes.findIndex(n => /昨晚出門探索/.test(n));
        const txt = Object.keys(groups).map(k => { const [hm, p] = k.split('|'); return +p >= 100 ? '' : `${groups[k].join('、')}昨晚 ${hm} 才睡，體力只回復了 ${p}%。`; }).filter(Boolean);   // 回滿的不寫
        if (i >= 0) notes.splice(i, 1, ...txt); else notes.push(...txt);
      }
      return notes;
    }, State);
  }
})();

// ---------- 食材傳聞：一次只聽到一半 ----------
const Rumor32 = {
  ings(rid) { return RECIPE[rid] ? Object.keys(RECIPE[rid].ing) : []; },
  known(r) { const all = Rumor32.ings(r.rid); return r.known ? r.known.filter(k => all.includes(k)) : all; },
  full(r) { return Rumor32.known(r).length >= Rumor32.ings(r.rid).length; },
  listText(r) {
    if (!r.known || !RECIPE[r.rid]) return r.text;
    const all = Rumor32.ings(r.rid), kn = Rumor32.known(r);
    return `『${RECIPE[r.rid].name}』的食材有${kn.map(k => INGREDIENTS[k].name).concat(Array(all.length - kn.length).fill('???')).join('、')}`;
  },
  names(ks) { return ks.map(k => INGREDIENTS[k].name).join('、'); },
  // 第一次聽到：說到一半就忘了
  say(r) {
    const d = RECIPE[r.rid], kn = Rumor32.names(Rumor32.known(r));
    if (Rumor32.full(r)) return `『${d.name}』要用${kn}，一樣都不能少。`;
    return U.pick([
      `說到這個『${d.name}』的食材呀，有${kn}……咦？還有什麼來著？`,
      `『${d.name}』？我只記得要放${kn}，剩下的……想不起來了。`,
      `${CUISINES[d.cuisine] ? CUISINES[d.cuisine].region : '外地'}有道『${d.name}』，裡面有${kn}，還有……算了，下回再說。`,
      `『${d.name}』嘛，${kn}是一定要的。其他的？那家掌櫃不肯講。`,
    ]);
  },
  // 又聽到同一道菜：多想起一樣
  more(r, k) {
    const d = RECIPE[r.rid], nm = INGREDIENTS[k].name;
    return Rumor32.full(r) ? `上回說的『${d.name}』，最後一樣是${nm}！這下全想起來了。` : U.pick([
      `上回說的『${d.name}』，我想起來了，還要放${nm}！`,
      `對了，『${d.name}』裡還有${nm}。別的嘛……還是想不起來。`,
    ]);
  },
};
(function () {
  const mr0 = Layers.below('State.makeRumor', 'v32core', State);
  Layers.add('State.makeRumor', 'v32core', function () {
    const part = (G.rumors || []).filter(r => r.known && RECIPE[r.rid] && !G.recipes[r.rid] && !Rumor32.full(r));
    const reveal = () => {
      const r = U.pick(part), left = Rumor32.ings(r.rid).filter(k => !r.known.includes(k)), k = U.pick(left);
      r.known.push(k); r.text = Rumor32.more(r, k);
      return r;
    };
    if (part.length && Math.random() < 0.4) return reveal();
    const ru = mr0.apply(this, arguments);
    if (!ru) return part.length ? reveal() : null;
    const all = Rumor32.ings(ru.rid);
    ru.known = U.shuffle ? U.shuffle(all.slice()).slice(0, Math.max(1, Math.floor(all.length / 2))) : all.slice(0, Math.max(1, Math.floor(all.length / 2)));
    ru.text = Rumor32.say(ru);
    return ru;
  }, State);
})();

// ---------- 支線裡「帶食材」改成「請吃一道菜」（QUEST_DISHES，見 v32qdish.js） ----------
(function () {
  if (typeof QUEST_DISHES === 'undefined' || typeof MATE_QUESTS === 'undefined' || typeof MateQuest === 'undefined') return;
  for (const key in QUEST_DISHES) {
    const [id, i] = key.split('.'), q = MATE_QUESTS[id], s = q && q.steps[+i], d = QUEST_DISHES[key];
    if (!s || !s.need || !s.need.item) continue;
    const same = Object.keys(d.ing).length === Object.keys(s.need.item).length && Object.keys(d.ing).every(k => s.need.item[k] === d.ing[k]);
    if (same) s.dish32 = d;
  }
  const nt0 = Layers.below('MateQuest.needText', 'v32core', MateQuest);
  Layers.add('MateQuest.needText', 'v32core', function (s) {
    if (!s || !s.dish32) return nt0.apply(this, arguments);
    const nd = s.need, p = [];
    for (const k in nd.item) p.push(`${INGREDIENTS[k] ? INGREDIENTS[k].name : k}×${nd.item[k]}`);
    const extra = [nd.stone ? `石材 ${nd.stone}` : '', nd.money ? `${U.n(nd.money)} 文` : ''].filter(Boolean);
    return `請吃「${s.dish32.name}」（${p.join('、')}）${extra.length ? '、' + extra.join('、') : ''}`;
  }, MateQuest);
  const adv0 = Layers.below('MateQuest.advance', 'v32core', MateQuest);
  Layers.add('MateQuest.advance', 'v32core', function (id) {
    const s = MateQuest.step(id), d = s && s.dish32;
    const r = adv0.apply(this, arguments);
    if (r && d) {
      if (d.serve) r.lines.unshift(['narr', d.serve]);
      const money = s.need.money ? `${U.n(s.need.money)} 文` : '';
      r.need = money;
    }
    return r;
  }, MateQuest);
})();

// ---------- 感情線：拾光、七夕、夥伴自己湊成一對（文字在 v32love.js） ----------
const Love32 = {
  pairOf(id) { return (G && G.couple32 && G.couple32[id]) || null; },
  free(id) { return !!(G.companions[id] && G.partner !== id && !(G.family && G.family[id]) && !(G.confidant && G.confidant[id]) && !Love32.pairOf(id)); },
  here(id) { return !!(G.companions[id] && State.available(id)); },
  dayNo(m, d) { return (m - 1) * DAYS_PER_MONTH + (d - 1); },
  // v202：這一對兩個人都在客棧住滿 n 天了沒（沒有記加入日子的舊存檔算住滿了）
  stay(cp, n) { return [cp.a, cp.b].every((id) => { const c = G.companions[id], d = c && c.joinedDay; return !!c && (!Number.isFinite(d) || G.day - d >= n); }); },
  // v202：晚幾天才演到的，開頭寫死的日子（九月初四、十月初三）換成今天
  dated(cp) {
    if (G.day === Love32.dayNo(cp.by.m, cp.by.d)) return cp.lines;
    return cp.lines.map((l, i) => (i ? l : [l[0], l[1].replace(/^[^，。]*月[^，。]*，/, State.dateStr() + '，')]));
  },
  // 劇情頁：已經湊成一對的夥伴
  pairsHTML() {
    const done = (G.love32 && G.love32.done) || {};
    const rows = (typeof COUPLES === 'undefined' ? [] : COUPLES).filter(cp => done[cp.tag]).map(cp => `<div class="pair32"><img class="pt" src="${portraitURL(LOOKS[cp.a], 3)}" alt="">♥<img class="pt" src="${portraitURL(LOOKS[cp.b], 3)}" alt=""><b>${State.name(cp.a)}・${State.name(cp.b)}</b><small>在一起了</small></div>`).join('');
    return rows ? `<div class="pairs32">${rows}</div>` : '';
  },
  // 今晚要播的感情戲（一晚最多一段）
  tonight() {
    if (!G) return null;
    const m = State.month(), d = State.dom();
    G.love32 = G.love32 || {};
    // 七夕
    const p = G.partner;
    if (m === 7 && d === 7 && p && typeof QIXI !== 'undefined' && QIXI[p] && G.companions[p] && G.love32.qixi !== G.day) {
      // 2026-12-29：戀人被派出去採集的話，今天會自己提早趕回來（東西照結算，通知先跳一頁，演出照舊從第一句開始）
      const pre = Here202.lines([p], '今天是七夕');
      // v198：每一輪挑沒演過的那一種（story-11 的 v198qixi）
      if (Love32.here(p)) return { pre, lines: QIXI198.lines(p), qixi: p, after: () => { Fest197.done(QIXI198.rid(p)); G.love32.qixi = G.day; if (p === 'shiguang') G.sgQixi198 = true; Aff.add(G.companions[p], 8); UI.toast(`和${State.name(p)}過了七夕`, 'good'); } };
    }
    if (typeof COUPLES === 'undefined') return null;
    for (const cp of COUPLES) {
      const k = cp.tag;
      if ((G.love32.done || {})[k] || (G.love32.gone || {})[k]) continue;
      const both = Love32.here(cp.a) && Love32.here(cp.b);
      // 期限前玩家已經和其中一位在一起：這一對就不會成了
      if ((G.companions[cp.a] && !Love32.free(cp.a)) || (G.companions[cp.b] && !Love32.free(cp.b))) { (G.love32.gone = G.love32.gone || {})[k] = true; continue; }
      if (cp.hint && both && !(G.love32.hint || {})[k] && Love32.stay(cp, 3) && G.day >= Love32.dayNo(cp.hint.m, cp.hint.d) && G.day < Love32.dayNo(cp.by.m, cp.by.d))
        return { lines: cp.hint.lines, after: () => { (G.love32.hint = G.love32.hint || {})[k] = true; } };
      if (both && Love32.stay(cp, 10) && G.day >= Love32.dayNo(cp.by.m, cp.by.d))
        return { lines: Love32.dated(cp), after: () => {
          (G.love32.done = G.love32.done || {})[k] = true;
          G.couple32 = G.couple32 || {}; G.couple32[cp.a] = cp.b; G.couple32[cp.b] = cp.a;
          if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('♥', `${State.name(cp.a)}和${State.name(cp.b)}在一起了`);
          UI.toast(`${State.name(cp.a)}和${State.name(cp.b)}在一起了`, 'good');
        } };
    }
    return null;
  },
};
(function () {
  if (typeof Story === 'undefined' || !Story.heartEvent) return;
  // 拾光：戀人或家人
  if (typeof SHIGUANG_LOVE !== 'undefined') {
    if (typeof EPI_TIERS !== 'undefined' && EPI_TIERS.shiguang && SHIGUANG_LOVE.epi) EPI_TIERS.shiguang.love = SHIGUANG_LOVE.epi;
  }
  const he0 = Layers.below('Story.heartEvent', 'v32core', Story);
  Layers.add('Story.heartEvent', 'v32core', function (id) {
    const other = typeof G !== 'undefined' && G ? Love32.pairOf(id) : null;
    if (other) return { lines: [[id, `少掌櫃，你的心意我知道了。可是我心裡已經有${State.name(other)}了。`], ['narr', `${State.name(id)}成了你最信賴的知己。`]],
      after: () => { G.confidant = G.confidant || {}; G.confidant[id] = true; }, note: `知己【${State.name(id)}】` };
    if (id === 'shiguang' && typeof SHIGUANG_LOVE !== 'undefined' && !(G.partner && G.partner !== id)) {
      const c = G.companions[id], R = ROMANCE[id] || {};
      const lines = SHIGUANG_LOVE.ask.map(l => [...l]);
      lines[lines.length - 1] = [...lines[lines.length - 1], [
        C('回應這份心意（成為戀人）', () => { G.partner = id; c.aff = 100; for (const k in c.attr) c.attr[k] = Math.min(100, c.attr[k] + 3); G.rep += 50;
          return [...SHIGUANG_LOVE.yes, ['narr', `你與拾光成了戀人。（拾光全能力 +30、名聲 +50）`]]; }),
        C('當彼此的家人', () => { G.family = G.family || {}; G.family[id] = true; if (R.gift) R.gift();
          return [...(SHIGUANG_LOVE.no || R.family || []), ['narr', '拾光成了你的家人。']]; }),
      ]];
      return { lines, note: '心意事件' };
    }
    return he0.apply(this, arguments);
  }, Story);
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  // 夜晚開始：七夕、夥伴湊成一對
  if (typeof Game !== 'undefined' && Game.toNight) {
    const tn0 = Layers.below('Game.toNight', 'v32core', Game);
    Layers.add('Game.toNight', 'v32core', function () {
      const L = Love32.tonight(), self = this, args = arguments;
      if (L) Fit190.eve(L.lines, 'love32');
      const play = () => UI.dialog(Seen197.s(L.lines, 'love32'), () => { try { L.after && L.after(); } catch (e) { Dbg.err(e); } tn0.apply(self, args); });
      if (L) return L.pre && L.pre.length ? UI.dialog(L.pre, play) : play();
      return tn0.apply(this, arguments);
    }, Game);
  }
  if (typeof UI === 'undefined') return;
  // 研發：買齊傳聞裡缺的食材
  UI.onAct('rumorBuy', function (a, ds, el, next) {
    if (a !== 'rumorBuy') return next();
    const lack = Ops.rumorNeed().filter(k => (G.stock[k] || 0) < 1);
    if (!lack.length) { UI.toast('材料都有了'); return; }
    const no = lack.filter(k => G.market.prices[k] == null), can = lack.filter(k => G.market.prices[k] != null);
    const cost = can.reduce((s, k) => s + G.market.prices[k], 0);
    if (can.length && G.money < cost) { UI.toast('銀兩不足！', 'bad'); return; }
    for (const k of can) State.buy(k, 1);
    if (can.length) Act180.done('in_goods');
    if (no.length) UI.toast(`現在買不到${Rumor32.names(no)}！`, 'bad');
    else UI.toast(`買了${Rumor32.names(can)}，花了 ${U.n(cost)} 文`, 'good');
    UI.renderTop(); UI.renderTabBody();
  }, 'v32core.js');
  // 找夥伴做事的時候，用夥伴的作息判斷
  for (const k of ['nightChat', 'nightTreat', 'doTreat', 'nightTrain', 'doTrain']) {
    if (!UI[k]) continue;
    Layers.wrap(UI, 'UI', k, 'v32core/asleep', (f0) => function (id) {
      if (id !== 'player' && typeof Life !== 'undefined' && Life.asleep(id)) {
        // 晚醒的夥伴（劍無歸 01:00、鍾晚 00:00 醒）：可以等到醒來再找
        const wm = k.startsWith('night') ? Life.waitMin(id) : -1;
        if (wm > 0) return UI.confirm(`${State.name(id)}還在睡。要跟${State.name(id)}${k === 'nightChat' ? '閒聊' : '說話'}，要等到 ${Life.hh(Life.of(id).sleep[1])} 才行。要等到那時候嗎？<br><small>時間會直接跳到那個時候</small>`, () => { State.spendNight(wm); UI[k](id); }, `等到 ${Life.hh(Life.of(id).sleep[1])}`);   // v161：寫成作者給的問法
        UI.toast(`${State.name(id)}已經睡了`); return;
      }
      const prev = State._mate; State._mate = id === 'player' ? null : id;
      try { return f0.apply(this, arguments); } finally { State._mate = prev; }
    });
  }
  // 少掌櫃的自修：住客睡了也能練到 02:00
  const tr0 = Layers.below('UI.doTrain', 'v32core', UI);
  Layers.add('UI.doTrain', 'v32core', function (id) {
    if (id !== 'player') return tr0.apply(this, arguments);
    const ok0 = State.apOK; State.apOK = () => !State.nightOver();
    try { return tr0.apply(this, arguments); } finally { State.apOK = ok0; }
  }, UI);

});

const Chat32 = {
  run(id) {
    // v166：已經是戀人、知己或家人，改聊那一組話題（story-09.js 的 CLOSE166），輪替另外記
    const close = Close166.on(id), near = close || Close166.near(id);
    const T = close ? Close166.topics(id) : Chat32.topics(id);
    if (!T) return false;
    UI.spendAP();
    const first = !G.chattedToday[id];
    G.chattedToday[id] = true;
    const tp = Chat32.pick(close ? id + ':close' : id, T);
    const lines = tp.say.map(l => l.slice());
    lines[lines.length - 1][2] = tp.opts.map(o => C(o.t, () => {
      // v166（作者 2026-12-20）：戀人、知己、家人的閒聊不再加減好感，選了只看對方怎麼回（沒有戀人版話題的戀人聊一般話題，也一樣不加減）
      if (near) return o.re.map(l => l.slice());
      const n = o.aff > 0 && !first ? 1 : o.aff;
      UI.addAff(id, n);
      return [...o.re, ['narr', `${State.name(id)}的好感 ${n >= 0 ? '+' : '−'}${Math.abs(n)}${first || o.aff < 0 ? '' : '（今天已經聊過了）'}`]];
    }));
    UI.dialog(lines, () => UI.checkBond(id, () => UI.renderNight()));
    return true;
  },
  topics(id) {
    const A = typeof CHAT_TOPICS_A !== 'undefined' ? CHAT_TOPICS_A : {}, B = typeof CHAT_TOPICS_B !== 'undefined' ? CHAT_TOPICS_B : {};
    const L = A[id] || B[id];
    return L && L.length ? L : null;
  },
  // 輪著聊，聊完一輪再從頭（會略過條件未達成的話題，例如提及尚未入隊夥伴的閒聊）
  pick(id, T) {
    G.chatSeen = G.chatSeen || {};
    let seen = G.chatSeen[id] || [];
    const ok = (i) => { const c = T[i] && T[i].cond; return !c || !!c(); };
    const avail = T.map((_, i) => i).filter(ok);
    const pool = avail.length ? avail : T.map((_, i) => i);
    let left = pool.filter(i => !seen.includes(i));
    if (!left.length) { seen = seen.filter(i => !pool.includes(i)); left = pool; }
    const i = U.pick(left);
    G.chatSeen[id] = seen.concat(i);
    return T[i];
  },
};

;
// ===== [v35inn.js] 各級客棧的桌子配置與大桌客人 =====
// ============================================================
//  v35：每一級的桌子
//   一級 雙人×3；二級 雙人×3＋四人×1；三級 雙人×3＋四人×3
//   四級 雙人×4＋四人×4；五級 再加六人長桌×2；六級 再加八人圓桌×2
//   四級起一半在二樓。每一項：[座位, x, y]（二樓的 x 不含 SCENE.F2）
// ============================================================
const TABLE_SETS = {
  1: { f1: [[2, 88, 72], [2, 136, 72], [2, 184, 72]] },
  2: { f1: [[2, 88, 72], [2, 136, 72], [2, 184, 72], [4, 136, 114]] },
  3: { f1: [[2, 88, 72], [2, 136, 72], [2, 184, 72], [4, 88, 114], [4, 136, 114], [4, 184, 114]] },
  4: { f1: [[2, 104, 72], [2, 168, 72], [4, 80, 108], [4, 192, 108]],
       f2: [[2, 150, 90], [2, 210, 90], [4, 130, 138], [4, 230, 138]] },
  5: { f1: [[2, 76, 72], [6, 136, 72], [2, 196, 72], [4, 84, 108], [4, 188, 108]],
       f2: [[2, 120, 92], [6, 180, 92], [2, 240, 92], [4, 140, 138], [4, 220, 138]] },
  6: { f1: [[2, 76, 72], [6, 136, 72], [2, 196, 72], [4, 80, 108], [6, 136, 108], [4, 192, 108]],
       f2: [[8, 135, 94], [8, 225, 94], [2, 100, 140], [4, 152, 140], [4, 208, 140], [2, 260, 140]] },
};

const Table35 = {
  list(lv) {
    const S = TABLE_SETS[Math.max(1, Math.min(6, lv || 1))];
    return [...S.f1.map(([s, x, y]) => ({ seats: s, x, y })), ...(S.f2 || []).map(([s, x, y]) => ({ seats: s, x: x + SCENE.F2, y }))];
  },
  // 六人長桌、八人圓桌的座位（腳底）；雙人、四人桌照舊
  seats(t) {
    const { x, y } = t;
    if (t.seats >= 8) return [{ x: x - 30, y: y + 2 }, { x: x + 30, y: y + 2 }, { x, y: y - 15 }, { x, y: y + 19 },
      { x: x - 19, y: y - 11 }, { x: x + 19, y: y - 11 }, { x: x - 21, y: y + 15 }, { x: x + 21, y: y + 15 }];
    if (t.seats >= 6) return [{ x: x - 26, y: y + 4 }, { x: x + 26, y: y + 4 }, { x: x - 10, y: y - 8 }, { x: x + 10, y: y - 8 },
      { x: x - 10, y: y + 15 }, { x: x + 10, y: y + 15 }];
    return null;
  },
  // 升級畫面用：雙人桌 3、四人桌 1…
  desc(seats) {
    const N = { 2: '雙人桌', 4: '四人桌', 6: '六人長桌', 8: '八人圓桌' };
    return Object.keys(N).map(Number).filter(k => seats.includes(k)).map(k => N[k] + ' ' + seats.filter(x => x === k).length).join('、');
  },
  // 桌椅佔的範圍（夜裡排位置用）：半寬、上緣、下緣
  ext(t) {
    if (t.seats >= 8) return { hw: 34, top: -18, bot: 21 };
    if (t.seats >= 6) return { hw: 30, top: -12, bot: 18 };
    if (t.seats >= 4) return { hw: 23, top: -12, bot: 18 };
    return { hw: 20, top: -7, bot: 11 };
  },
};

// 每一級的座位數、桌子位置都從 TABLE_SETS 來
for (let lv = 1; lv <= 6; lv++) if (INN_LEVELS[lv]) INN_LEVELS[lv].tables = Table35.list(lv).map(t => t.seats);
SCENE.slots = function (lv) { return Table35.list(lv).map(t => ({ x: t.x, y: t.y })); };

// 座位
if (typeof Sim !== 'undefined') {
  const sp0 = Layers.below('Sim.seatPos', 'v35inn', Sim);
  Layers.add('Sim.seatPos', 'v35inn', function (t, k) { const S = Table35.seats(t); return S ? S[Math.min(k, S.length - 1)] : sp0.call(this, t, k); }, Sim);
  // 有六人、八人桌的時候，偶爾來一大群人
  const sp1 = Layers.below('Sim.spawnParty', 'v35inn', Sim);
  Layers.add('Sim.spawnParty', 'v35inn', function (type, size, opts = {}) {
    if (!size && !opts.lodger && (opts.intent || 'dine') === 'dine' && Array.isArray(this.tables)) {
      const big = Math.max(0, ...this.tables.map(t => t.seats));
      const r = Math.random();
      if (big >= 8 && r < 0.04) size = U.randInt(7, 8);
      else if (big >= 6 && r < 0.12) size = U.randInt(4, 6);
    }
    return sp1.call(this, type, size, opts);
  }, Sim);
}

// 畫：六人長桌、八人圓桌（雙人、四人桌用原本的畫法）
if (typeof drawTable === 'function') {
  const dt0 = drawTable;
  drawTable = function (g, t, noStools) {
    if (!(t.seats >= 6)) return dt0(g, t, noStools);
    const { x, y, dirty } = t, lv = SCENE.lux || 1, red = lv >= 5;
    const S = Table35.seats(t);
    g.fillStyle = 'rgba(30,12,4,0.2)';
    if (t.seats >= 8) { g.fillRect(x - 18, y + 9, 36, 3); g.fillRect(x - 14, y + 12, 28, 1); }
    else { g.fillRect(x - 19, y + 7, 38, 3); g.fillRect(x - 17, y + 10, 34, 1); }
    if (!noStools) for (const s of S) Inn201.stool(g, s.x - 3, s.y - 2, lv);   // 凳子（art-09）
    if (t.seats >= 8) {
      const R = [11, 14, 16, 17, 18, 19, 19, 19, 19, 19, 18, 17, 16, 14, 11];
      innRows(g, x, y - 9, R, '#2a1a10');
      innRows(g, x, y - 8, R.slice(1, -1).map(v => v - 1), lv >= 6 ? '#2a6a6a' : '#b02a26');
      innRows(g, x, y - 7, [11, 13, 14, 15, 15, 15, 14, 13, 11], lv >= 6 ? '#3a8a84' : '#c83a30');
      g.fillStyle = '#e0b048'; g.fillRect(x - 18, y + 5, 36, 1);
      g.fillStyle = lv >= 6 ? '#1e4a50' : '#8a1a18'; g.fillRect(x - 17, y + 6, 34, 2);
      g.fillStyle = '#3a2418'; g.fillRect(x - 10, y + 8, 2, 3); g.fillRect(x + 8, y + 8, 2, 3);
      if (lv >= 6) { g.fillStyle = '#9ad8c8'; g.fillRect(x - 5, y - 3, 10, 1); g.fillRect(x - 4, y - 4, 4, 1); g.fillRect(x + 1, y - 5, 4, 1); g.fillRect(x - 6, y - 2, 1, 1); }
    } else {
      const w = 40;
      g.fillStyle = '#3a2418'; g.fillRect(x - w / 2, y - 6, w, 12);
      g.fillStyle = '#8a5e3c'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 9);
      g.fillStyle = '#a0704a'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 2);
      g.fillStyle = '#6e4a2e'; g.fillRect(x - w / 2 + 1, y + 3, w - 2, 1);
      g.fillStyle = '#3a2418'; g.fillRect(x - w / 2 + 1, y + 6, 2, 3); g.fillRect(x + w / 2 - 3, y + 6, 2, 3); g.fillRect(x - 1, y + 6, 2, 3);
      if (lv >= 4) {
        g.fillStyle = red ? '#b02a26' : '#f0e8d8'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 8);
        g.fillStyle = red ? '#8a1a18' : '#d8ccb4'; g.fillRect(x - w / 2 + 1, y + 3, w - 2, 3);
        g.fillStyle = red ? '#c83a30' : '#a8483a'; g.fillRect(x - w / 2 + 1, y - 5, w - 2, 2);
        if (red) { g.fillStyle = '#e0b048'; g.fillRect(x - w / 2 + 1, y + 3, w - 2, 1); g.fillRect(x - 2, y - 3, 4, 4); }
        else { g.fillStyle = '#a8483a'; g.fillRect(x - 2, y - 5, 4, 11); }
      }
    }
    if (dirty) {
      g.fillStyle = '#e8e0d0'; g.fillRect(x - 8, y - 3, 4, 3); g.fillRect(x + 3, y - 2, 4, 3); g.fillRect(x - 2, y + 1, 4, 2);
    }
  };
}

;
// ===== [v42path.js] 店內走路繞開桌子、櫃檯和家具的路線（v146 起可以斜著走） =====
// ============================================================
//  v42：跑堂、客人走路要繞開桌子
//  v146：改成格子找路，八個方向都能走
//   ・一樓（大堂連廚房）、二樓各用一張 4px 一格的格子。擋路的有：牆、門口以外的下緣、樓梯、
//     候客長凳、櫃檯（帳台）、出菜櫃台、灶台、有擺才算的盆景和屏風、二樓雅座之間的屏風，
//     還有桌子（連凳子和坐著的客人）。
//   ・斜著走不切牆角；多轉一個彎算多走一格半，所以一樣近的時候挑少轉彎的走法。
//   ・自己要去（或正要離開）的那張桌子只算桌面。起點、終點在擋路的東西裡面時，
//     先走到最近的空格（樓梯就走樓梯口），最後一小步再走過去。
//   ・上下樓照原本的走法（走到樓梯口、瞬移到另一層），兩層各自用格子找路。
//   ・格子和找到的路線都記起來，同樣的起點、終點不用再找一次。
//   ・Path42.zone／body 也給劇情演出排站位用（ui-06 [v140play]）。
// ============================================================
const Path42 = {
  M: 3,           // 人的半寬
  C: 4,           // 一格幾 px
  GW: 80, GH: 53, // 格子寬、高（320 × 212）
  TURN: 1.5,      // 多轉一個彎，當作多走幾格
  EDGE: 0.2,      // 貼著牆或家具走，每一格多算一點（走道有空間時走中間）
  // 桌面加桌腳
  body(t) {
    const s = t.seats || 2;
    if (s >= 8) return { l: t.x - 20, r: t.x + 20, t: t.y - 10, b: t.y + 12 };
    const hw = s >= 6 ? 21 : s >= 4 ? 14 : 11;
    return { l: t.x - hw, r: t.x + hw, t: t.y - 7, b: t.y + 10 };
  },
  // 連凳子、坐著的客人一起算
  zone(t) {
    const e = Table35.ext(t);
    return { l: t.x - e.hw + 1, r: t.x + e.hw - 1, t: t.y + e.top + 1, b: t.y + e.bot - 1 };
  },
  inside(R, x, y) { return x > R.l - Path42.M && x < R.r + Path42.M && y > R.t - 1 && y < R.b + 1; },
  // 牆：後牆、左右兩邊、門口以外的下緣
  wall(x, y) { return y < 42 || y >= 212 || x < 4 || x > 316 || (y > 180 && (x < 16 || x > 46)); },
  // 一樓不會動的東西（腳踩得到的範圍）；exit：站在裡面的人從這裡進出
  fixed1(decor) {
    const R = [
      { l: 4, r: 40, t: 38, b: 77, exit: SCENE.stairsFoot },   // 樓梯
      { l: 4, r: 10, t: 103, b: 160 },                         // 候客長凳
      { l: 62, r: 98, t: 157, b: 171 },                        // 櫃檯（帳台）
      { l: 234, r: 244, t: 38, b: 152 },                       // 出菜櫃台
      { l: 293, r: 318, t: 146, b: 174 },                      // v163：洗碗台（廚房右下角，art-08 的 drawSink163）
    ];
    for (const s of SCENE.stoves) R.push({ l: s.x - 9, r: s.x + 11, t: s.y - 8, b: s.y + 12 });   // 灶台（沒開的灶也有底座）
    if (decor && decor.plant) R.push({ l: 207, r: 221, t: 52, b: 62 });   // 盆景（v159 搬到右上角，Plant159.spots）
    if (decor && decor.screen) R.push({ l: 44, r: 58, t: 92, b: 106 });     // 屏風
    return R;
  },
  // 二樓雅座之間的屏風（跟 drawInnUpstairs 同一套算法；座標已經減掉 F2）
  fixed2(up) {
    const R = [];
    for (const a of up) {
      const b = up.filter(t => t.y === a.y && t.x > a.x).sort((p, q) => p.x - q.x)[0];
      if (!b) continue;
      const l = a.x + Table35.ext(a).hw, r = b.x - Table35.ext(b).hw;
      if (r - l >= 12) { const sx = Math.round((l + r) / 2) - 3; R.push({ l: sx - 1, r: sx + 7, t: a.y - 12, b: a.y + 12 }); }
    }
    return R;
  },
  free(g, x, y) { return !Path42.wall(x, y) && !g.rects.some(R => Path42.inside(R, x, y)); },
  cell(x, y) { const C = Path42.C; return Math.floor(y / C) * Path42.GW + Math.floor(x / C); },
  mid(c, off) { const C = Path42.C, W = Path42.GW; return { x: (c % W) * C + C / 2 + off, y: Math.floor(c / W) * C + C / 2 }; },
  // 這一趟用的格子（照樓層、桌子、擺設、哪幾張桌子只算桌面記起來）
  gcache: new Map(),
  grid(up, tables, x0, y0, x1, y1) {
    const F2 = SCENE.F2, off = up ? F2 : 0;
    const decor = !up && typeof G !== 'undefined' && G && G.decor ? G.decor : null;
    const mine = [];
    let key = (up ? 'u' : 'd') + (decor && decor.plant ? 'p' : '') + (decor && decor.screen ? 's' : '');
    for (const t of tables) {
      if ((t.x >= F2) !== up) continue;
      const Z = Path42.zone(t), own = Path42.inside(Z, x0, y0) || Path42.inside(Z, x1, y1);
      const R = own ? Path42.body(t) : Z;
      mine.push({ l: R.l - off, r: R.r - off, t: R.t, b: R.b });
      key += '|' + t.x + ',' + t.y + ',' + (t.seats || 2) + (own ? '*' : '');
    }
    let g = Path42.gcache.get(key);
    if (g) return g;
    const up2 = up ? tables.filter(t => t.x >= F2).map(t => ({ x: t.x - F2, y: t.y, seats: t.seats })) : null;
    const rects = [...(up ? Path42.fixed2(up2) : Path42.fixed1(decor)), ...mine];
    const W = Path42.GW, H = Path42.GH, C = Path42.C, blk = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const cx = i * C + C / 2, cy = j * C + C / 2;
      if (Path42.wall(cx, cy) || rects.some(R => Path42.inside(R, cx, cy))) blk[j * W + i] = 1;
    }
    // 緊貼著擋路東西的格子
    const near = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      if (blk[j * W + i]) continue;
      for (let dj = -1; dj <= 1 && !near[j * W + i]; dj++) for (let di = -1; di <= 1; di++) {
        const a = i + di, b = j + dj;
        if (a >= 0 && b >= 0 && a < W && b < H && blk[b * W + a]) { near[j * W + i] = 1; break; }
      }
    }
    g = { key, rects, blk, near, off };
    if (Path42.gcache.size > 64) Path42.gcache.clear();
    Path42.gcache.set(key, g);
    return g;
  },
  // 起點／終點：站得住就用自己那一格；站在東西裡面就先走到出口或最近的空格
  snap(g, x, y) {
    const c = Path42.cell(x, y);
    if (Path42.free(g, x, y)) return { c, via: null };
    const R = g.rects.find(R => R.exit && Path42.inside(R, x, y));
    if (R) { const e = { x: R.exit.x, y: R.exit.y }; return { c: Path42.cell(e.x, e.y), via: { x: e.x + g.off, y: e.y } }; }
    const W = Path42.GW, H = Path42.GH, ci = c % W, cj = Math.floor(c / W);
    let best = -1, bd = 1e9;
    for (let r = 1; r <= 12 && best < 0; r++) {
      for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
        if (i < 0 || j < 0 || i >= W || j >= H || g.blk[j * W + i]) continue;
        const m = Path42.mid(j * W + i, 0), d = Math.hypot(m.x - x, m.y - y);
        if (d < bd) { bd = d; best = j * W + i; }
      }
    }
    if (best < 0) return null;
    return { c: best, via: Path42.mid(best, g.off) };
  },
  // 八方向 A*（狀態帶著上一步的方向，轉彎要多算）；回傳轉彎的那幾格
  DX: [1, 1, 0, -1, -1, -1, 0, 1], DY: [0, 1, 1, 1, 0, -1, -1, -1],
  buf: null,
  astar(g, sc, ec) {
    const W = Path42.GW, H = Path42.GH, N = W * H, S = N * 9, blk = g.blk, near = g.near, TURN = Path42.TURN, EDGE = Path42.EDGE, SQ = Math.SQRT2;
    // 每次找路共用同一組陣列；st＝這一次看過、cl＝這一次走完（跟 gen 一樣才算數）
    if (!Path42.buf) Path42.buf = { gs: new Float64Array(S), st: new Uint32Array(S), cl: new Uint32Array(S), par: new Int32Array(S), gen: 0 };
    const B = Path42.buf; B.gen++;
    if (B.gen > 4e9) { B.st.fill(0); B.cl.fill(0); B.gen = 1; }
    const gen = B.gen, gs = B.gs, st = B.st, cl = B.cl, par = B.par;
    const ex = ec % W, ey = Math.floor(ec / W);
    const hh = (c) => { const dx = Math.abs(c % W - ex), dy = Math.abs(Math.floor(c / W) - ey); return dx + dy + (SQ - 2) * Math.min(dx, dy); };
    const pass = (i, j) => i >= 0 && j >= 0 && i < W && j < H && (!blk[j * W + i] || j * W + i === sc || j * W + i === ec);
    const hf = [], hs = [];
    const push = (f, s) => {
      let k = hf.length; hf.push(f); hs.push(s);
      while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= f) break; hf[k] = hf[p]; hs[k] = hs[p]; k = p; }
      hf[k] = f; hs[k] = s;
    };
    const pop = () => {
      const s = hs[0], lf = hf.pop(), ls = hs.pop(), n = hf.length;
      if (n) {
        let k = 0;
        for (;;) {
          let c = 2 * k + 1; if (c >= n) break;
          if (c + 1 < n && hf[c + 1] < hf[c]) c++;
          if (hf[c] >= lf) break;
          hf[k] = hf[c]; hs[k] = hs[c]; k = c;
        }
        hf[k] = lf; hs[k] = ls;
      }
      return s;
    };
    const s0 = sc * 9 + 8;
    st[s0] = gen; gs[s0] = 0; par[s0] = -1;
    push(hh(sc), s0);
    let end = -1;
    while (hf.length) {
      const s = pop();
      if (cl[s] === gen) continue;
      cl[s] = gen;
      const c = (s / 9) | 0, d0 = s % 9;
      if (c === ec) { end = s; break; }
      const ci = c % W, cj = (c / W) | 0, g0 = gs[s];
      for (let d = 0; d < 8; d++) {
        const ni = ci + Path42.DX[d], nj = cj + Path42.DY[d];
        if (!pass(ni, nj)) continue;
        if (d & 1 && (!pass(ni, cj) || !pass(ci, nj))) continue;   // 斜走不切牆角
        const nc = nj * W + ni, ns = nc * 9 + d;
        if (cl[ns] === gen) continue;
        const ng = g0 + (d & 1 ? SQ : 1) + (d0 !== 8 && d0 !== d ? TURN : 0) + (near[nc] ? EDGE : 0);
        if (st[ns] === gen && gs[ns] <= ng) continue;
        st[ns] = gen; gs[ns] = ng; par[ns] = s;
        const h = hh(nc);
        push(ng + h + h * 1e-3, ns);
      }
    }
    if (end < 0) return null;
    // 倒回去，只留轉彎的格子（上一步跟下一步方向不同的那一格），最後接終點那一格
    const cells = [], turns = [];
    let s = end;
    while (s >= 0 && par[s] >= 0) {
      const p = par[s], pd = p % 9;
      if (pd !== 8 && pd !== s % 9) turns.push((p / 9) | 0);
      s = p;
    }
    for (let i = turns.length - 1; i >= 0; i--) cells.push(turns[i]);
    cells.push(ec);
    return cells;
  },
  pcache: new Map(),
  tidy(x0, y0, pts) {
    const out = []; let px = x0, py = y0;
    for (const p of pts) { if (Math.abs(p.x - px) < 0.5 && Math.abs(p.y - py) < 0.5) continue; out.push({ x: p.x, y: p.y }); px = p.x; py = p.y; }
    return out;
  },
  // 同一層樓從 (x0,y0) 走到 (x1,y1)；找不到（或在格子外）回傳 null
  plan(x0, y0, x1, y1, tables, up) {
    const off = up ? SCENE.F2 : 0, lx0 = x0 - off, lx1 = x1 - off, Wd = Path42.GW * Path42.C, Hd = Path42.GH * Path42.C;
    if (!(lx0 >= 0 && lx0 < Wd && lx1 >= 0 && lx1 < Wd && y0 >= 0 && y0 < Hd && y1 >= 0 && y1 < Hd)) return null;
    const g = Path42.grid(up, tables, x0, y0, x1, y1);
    const a = Path42.snap(g, lx0, y0), b = Path42.snap(g, lx1, y1);
    if (!a || !b) return null;
    const key = g.key + '#' + a.c + '>' + b.c;
    let cells = Path42.pcache.get(key);
    if (cells === undefined) {
      cells = a.c === b.c ? [b.c] : Path42.astar(g, a.c, b.c);
      if (Path42.pcache.size > 20000) Path42.pcache.clear();
      Path42.pcache.set(key, cells);
    }
    if (!cells) return null;
    const pts = [];
    if (a.via) pts.push(a.via);
    for (let i = 0; i < cells.length - 1; i++) pts.push(Path42.mid(cells[i], off));
    // 終點站得住就從最後一個轉彎直接走過去；站不住就先到出口或空格
    if (b.via) pts.push(b.via);
    pts.push({ x: x1, y: y1 });
    return Path42.tidy(x0, y0, pts);
  },
};

if (typeof Sim !== 'undefined' && Sim.makePath) {
  const mp0 = Path42.orig = Sim.makePath;
  Sim.makePath = function (x0, y0, x1, y1) {
    const F2 = SCENE.F2, tables = Array.isArray(this.tables) ? this.tables : null;
    if (tables && typeof Table35 !== 'undefined') {
      const a2 = x0 >= F2, b2 = x1 >= F2;
      const p = a2 === b2 ? Path42.plan(x0, y0, x1, y1, tables, a2) : null;
      if (p) return p;
    }
    return mp0.apply(this, arguments);
  };
}
