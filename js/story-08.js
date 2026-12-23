// 劇情第 8 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v76bond、v77arena、v85keep

;
// ===== [v76bond.js] 招式習得等級、羈絆事件教招台詞 =====
// ============================================================
//  v76：技能習得等級、夥伴加入等級調整；靠好感學會的技能全部改成在羈絆事件裡學會
//  ・17 招改學會的等級（LV76），回魂針、醍醐灌頂從好感改成等級
//  ・呂布：方天畫戟一開始就會，天下無雙在好感 30 的羈絆事件，轅門射戟在好感 90 的羈絆事件
//  ・劍無歸 Lv68 加入；呂布、海若、莫回 Lv90；鍾晚、顧曲 Lv110
//  ・原本「好感到了就會」的招式，改成好感 30／60／90 的羈絆事件裡學會（BOND76），
//    事件結尾多幾句對話，講到這一招是怎麼來的（ADD76）
//  ・舊存檔已經學會的招式不會因為條件變了就忘掉（G.skSeen 有記錄的照樣算學會）
// ============================================================
const LV76 = {
  qing: { '劍隨身轉': 45 }, miao: { '寄生藤': 35 }, shan: { '老當益壯': 40 }, jiu: { '狐火附骨': 50 },
  hongxiao: { '劍器舞': 42 },   // v166（作者 2026-12-20）：劍器舞改成 42 級學會，第二次羈絆事件改教情焰舞
  tie: { '趁熱打鐵': 45 }, xuan: { '步罡踏斗': 50 }, jinling: { '金鈴快刀': 35 }, shenyan: { '追緝': 45 },
  baizhi: { '回魂針': 45 }, moyu: { '連珠箭雨': 60, '獸夾': 40 }, aniu: { '牛脾氣': 30 }, xiaoqi: { '漫天花雨': 50 },
  qiushui: { '拋網': 45 }, yan: { '踏雪無痕': 70 }, huiming: { '醍醐灌頂': 50 }, shiguang: { '光陰似箭': 118 },
};
const JOIN76 = { yan: 68, lubu: 90, haire: 90, mohui: 90, zhongwan: 110, guqu: 110 };
const START76 = { lubu: ['方天畫戟'] };
// 第幾次羈絆事件學會：1 = 好感 30，2 = 好感 60，3 = 好感 90
const BOND76 = {
  lian: { '藥膳': 1, '提神藥湯': 2 }, haire: { '潮聲': 1 }, tiangu: { '桂花糖水': 1 }, huiming: { '甘露齋湯': 1 },
  lubu: { '天下無雙': 1, '轅門射戟': 3 },
  mo: { '符墨': 2 }, xuan: { '天罡雷陣': 2 }, shenyan: { '捕快直覺': 2 }, ruyan: { '滿堂彩': 2 }, baizhi: { '妙手仁心': 2 },
  aniu: { '過肩摔': 2 }, sunpo: { '四十年茶經': 2 }, mohui: { '照影': 2 }, hailao: { '翻江倒海': 2 }, zhongwan: { '報平安': 2 },
  guqu: { '破陣樂': 2 }, hongxiao: { '情焰舞': 2 }, xiaoqi: { '滿堂喝采': 2 }, qiushui: { '看水色': 2 }, laohuai: { '老樹結果': 2 },
  xueshou: { '紅麴潑墨': 2 }, shiguang: { '昨日重現': 2 }, yan: { '無名一劍': 3 },
};
const BOND76_AFF = [0, 30, 60, 90];

// 羈絆事件結尾多出來的對話：[夥伴][第幾次事件] = 台詞
const ADD76 = {
  lian: {
    1: [['narr', '阿蓮說完，從櫃子裡拿出一個小砂鍋，往裡頭放了幾片當歸和紅棗。'],
      ['lian', '對了，少掌櫃最近每天晚上都帶大家進山，回來的時候一個個身上都是傷。'],
      ['lian', '我照娘教的方子燉了一鍋藥膳。下次出門帶上阿蓮吧，誰受了傷，阿蓮就盛一碗給他。熱湯要慢慢喝，傷也會慢慢好。']],
    2: [['lian', '對了，那半本食譜的最後一頁，夾著一張藥湯的方子，是爺爺自己寫上去的。'],
      ['lian', '爺爺說，御膳房的廚子一站就是一整天，全靠這碗湯撐著精神。往後夜裡出門帶上阿蓮，阿蓮也燉一壺帶著。']],
  },
  haire: {
    1: [['haire', '以前在燈塔，有船夜裡回不了港，我就唱潮聲給他們聽。'],
      ['haire', '聽到潮聲，他們就知道離岸不遠了，划槳的手也會多一點力氣。'],
      ['haire', '往後夜裡出門帶上我。大家累了，我就唱給你們聽。']],
    // 2026-12-22：補上這一招是怎麼來的
    2: [['haire', '對了，我離開燈塔的時候，帶了一盞小燈出來，一直收著沒有點。'],
      ['haire', '從今天起，我把它點在客棧裡，誰晚回來都看得見。夜裡出門，我也提著。']],
  },
  tiangu: {
    1: [['tiangu', '對了對了，這碗少放糖的桂花糖水，下次出門帶上我，我也裝一壺帶著。'],
      ['tiangu', '誰受了傷就先喝一碗，喝完就有力氣了。這可是少掌櫃挑過的甜度喔！']],
    // 2026-12-22：補上這一招是怎麼來的
    3: [['tiangu', '對了，我把渡口那套招呼也搬過來了。客人一進門，先誇他今天氣色好，再問他要不要來一碗甜的。'],
      ['player', '妳對每個人都這樣說？'],
      ['tiangu', '對呀，可是每一句都是真心的，嘻嘻。']],
  },
  huiming: {
    1: [['huiming', '施主夜裡帶人進山，回來的時候常常有人中了毒，臉色發青。'],
      ['huiming', '貧僧想了想，不如熬一缽清湯，不放蔥蒜，也不放肉。喝下去，身上那些不乾淨的東西就散了。'],
      ['huiming', '這一缽湯裡的豆腐不用扮成別的東西，它就只是一碗湯。']],
    // 2026-12-22：補上這一招是怎麼來的
    3: [['huiming', '這鍋粥，貧僧想多煮一些。往後貧僧托著缽去鎮上走一走，一家送一碗。'],
      ['player', '禪師以前托缽，不是去跟人家化緣嗎？'],
      ['huiming', '以前是一家給貧僧一口。如今貧僧有灶了，也該還回去。']],
  },
  lubu: {
    1: [['narr', '那天打烊以後，呂布把擂台邊的木樁一根一根扛回後院，又一根一根擦乾淨。'],
      ['lubu', '少掌櫃，吾今日在大堂聽客人說，鎮上的擂台已經好幾年沒有人能站到最後了。'],
      ['lubu', '下次比武帶吾去。有吾站在擂台邊上，你們誰也不用怕。'],
      ['player', '……先把明天的盤子端穩再說。']],
    3: [['narr', '收攤的時候，你問呂布，剛才為什麼不用畫戟。'],
      ['lubu', '在客棧裡動兵器，會嚇到客人。'],
      ['lubu', '吾當年在轅門外，隔著一百五十步射中一枝戟尖，兩邊幾萬人馬就這樣退了兵。那一箭，沒有傷到任何一個人。'],
      ['lubu', '以後要是真的碰上非打不可的時候，吾就用那一箭。一箭就夠了。']],
  },
  mo: {
    2: [['narr', '那天夜裡，白墨把以前的詩稿全翻了出來，一張一張蘸了硃砂重新寫過。'],
      ['mo', '那些詩寫得再好，也只能鎖在箱子裡。改寫成鎮邪的符，至少還能護著夜裡出門的人。'],
      ['mo', '掌櫃下回進山，帶上在下。這些符，在下要親手去貼。']],
  },
  xuan: {
    2: [['xuan', '喝了師父的湯，貧道也該拿出一點真本事了。'],
      ['xuan', '師父還教過一個雷陣，貧道一直不敢在人前用，怕劈壞東西。現在吃飽了，心也靜了，應該劈得準。'],
      ['player', '……應該？'],
      ['xuan', '嘿嘿，劈歪了算貧道的。']],
  },
  shenyan: {
    2: [['shenyan', '對了，那個扒手吃完麵，跟我說了一件事。山上那幾條小路，最近常有人埋伏過路的客商。'],
      ['shenyan', '我在衙門辦了這麼多年的案，什麼地方好躲人，什麼人身上藏了錢，看一眼就知道。以後你們夜裡進山，我走前面。']],
  },
  ruyan: {
    2: [['narr', '散場以後，阿蓮從灶房探出頭來，說剛才聽到書裡講百花豆腐那一段，手癢得一直想去切豆腐。'],
      ['ruyan', '那我以後說書，就多說一點名菜的來歷。灶房的人聽得手癢，菜就做得更好了。']],
  },
  baizhi: {
    2: [['baizhi', '說起來，你們帶出門的那些藥，有一半是熬錯的。藥性都還沒出來，就收進瓶子裡了。'],
      ['baizhi', '以後藥都讓我先看過。打完架誰受了傷，也先到我這裡來包紮。']],
  },
  aniu: {
    2: [['narr', '第二天一早，後院傳來一聲巨響。阿牛把一袋米從肩膀上摔了過去，米袋沒破，地上多了一個坑。'],
      ['shan', '對了！就是這股巧勁！以後碰上個子比你大的妖物，就照這樣摔！']],
  },
  sunpo: {
    2: [['sunpo', '好，那老婆子就站在旁邊看著。順便把後院那幾棵茶樹也照顧照顧。'],
      ['sunpo', '茶葉什麼時候摘、藥草什麼時候收，差一天味道就不一樣。這四十年，老婆子別的沒學會，就學會了這個。']],
  },
  mohui: {
    2: [['mohui', '那位掌櫃還教過我一件事。鏡子照人，會把人想藏起來的地方照出來。'],
      ['mohui', '妖物也一樣。我用鏡子照一照，就看得到牠哪裡最軟。……以後進山，讓我替你們照路。']],
    // 2026-12-22：補上這一招是怎麼來的
    3: [['player', '你看到了什麼？'],
      ['mohui', '一道影子，有點像我。走得很慢，一直在回頭。'],
      ['mohui', '我跟它說，別回頭了，前面還有人在等。……這句話，以後我也說給你們聽。']],
  },
  hailao: {
    2: [['hailao', '老船長還教過我一招，叫翻江倒海。整條船被海妖圍住的時候，一拳打下去，浪頭會把牠們全掀開。'],
      ['hailao', '我好多年沒用了，因為只想著贏的時候，這一招用不出來。現在應該用得出來了。']],
    // 2026-12-22：補上這一招是怎麼來的
    3: [['narr', '過了一會兒，門外颳起大風，招牌被吹得直晃。海老大走過去，兩腳一站，一隻手就把它按住了。'],
      ['hailao', '在船上，風浪再大，老子往船頭這麼一站，後面的人就不慌了。'],
      ['hailao', '這一招本來只給破浪號用。現在，給雲來用！']],
  },
  zhongwan: {
    2: [['zhongwan', '少掌櫃，以後夜裡進山帶上我，我替大家報一聲平安。'],
      ['zhongwan', '鈴聲一響，大家就會想起客棧裡還有人在等。想起來了，就會想著要平平安安走回去。']],
    // 2026-12-22：補上這一招是怎麼來的
    3: [['zhongwan', '還有，我每天晚上都會繞著客棧走一圈，看看門關好了沒、大家都回來了沒。'],
      ['zhongwan', '夜裡在山上，我也會走一圈。有人倒下了，我就把他扶起來。']],
  },
  guqu: {
    2: [['guqu', '既然明天要一起看，今晚你們就得平平安安回來。'],
      ['guqu', '我在天上只彈過留住黃昏的曲子。人間打仗用的曲子，我前幾天學了一首，叫破陣樂。下回帶我去，我彈給那些妖物聽。']],
    // 2026-12-22：補上這一招是怎麼來的
    3: [['guqu', '我彈的時候，看見跑堂的踩著拍子走，一步都沒有亂。'],
      ['guqu', '以後店裡忙，我就彈這一段。琴聲停了，拍子也還會留在你們腳上。']],
  },
  hongxiao: {
    // v166：這一次改教情焰舞（劍器舞改成 42 級學會）
    2: [['hongxiao', '我娘還說過，跳舞的人心裡要有一把火，袖子甩出去才會燙人。'],
      ['hongxiao', '以前我不懂。最近……好像有一點懂了。下回你們夜裡進山，我把這把火甩給那些妖物看。']],
    // 2026-12-22：補上這一招是怎麼來的
    3: [['hongxiao', '笑什麼。去把燈挑亮一點，今天我跳一支沒在這裡跳過的舞。'],
      ['narr', '那支舞跳完，滿堂的客人連筷子都忘了放下。結帳的時候，沒有一個人還價。'],
      ['hongxiao', '這支舞我練了很多年，一直沒有跳給人看。我以前想，要留給留得住我的地方。']],
  },
  xiaoqi: {
    2: [['narr', '第二天，那些孩子把爹娘都拉來了，說要看陸小七頂碗。看完了，一家一家順便進來吃飯。'],
      ['xiaoqi', '你看吧，十二個碗沒有白摔。以後我上台，外頭的人都會圍過來。']],
  },
  qiushui: {
    2: [['qiushui', '還有。外出捕魚之前，先看水色。水發綠的地方有魚，水發黑的地方別下去。'],
      ['qiushui', '我在桃溪上撐了這麼多年船，看一眼就知道。以後派我出門，你們等著吃魚就好。']],
  },
  laohuai: {
    2: [['laohuai', '她還說過，地是會記得人的。誰天天去看它，它就多長一點給誰。'],
      ['laohuai', '後院那片田，以後老頭子每天都去看看。']],
  },
  xueshou: {
    2: [['narr', '第四次端出來的時候，他手上還沾著紅麴，袖子一甩，灶房裡飄起一片紅霧。'],
      ['xueshou', '……以前在總壇，本座拿這一手對付闖進來的人。今日才知道，這紅麴原來是拿來做菜的。'],
      ['xueshou', '不過拿來對付山裡那些東西，也還是好用。你們夜裡出門，本座跟著去。']],
    // 2026-12-22：補上這一招是怎麼來的
    3: [['narr', '他轉身走回灶房。身上那股血煞氣還在，可是灶邊的人沒有一個往後退。'],
      ['xueshou', '這股煞氣，本座壓了二十年，怕嚇到人。既然你們不怕，那就留著。'],
      ['xueshou', '誰想動你們，先過本座這一關。']],
  },
  shiguang: {
    2: [['shiguang', '還有一件事。迴廊裡撿到的時光，我一直收在身上，沒有給過任何人。'],
      ['shiguang', '你們受了傷，我可以借一點昨天給你們，傷口會回到還沒受傷的時候。……這件事，我也要記下來。']],
  },
  yan: {
    3: [['yan', '那一年我替他守茶攤，悟出了一劍。沒有名字，因為只出一劍，用不著名字。'],
      ['yan', '三百年來，我沒有對誰用過。這間客棧要是有人來犯，我就用那一劍。']],
  },
  miao: {
    // 2026-12-22：補上這一招是怎麼來的
    1: [['narr', '吃完麵，一個空碗從桌邊滾了下去。青苗急得一伸手，地板縫裡鑽出一條藤蔓，把碗接住了。'],
      ['miao', '咦？它自己跑出來的！我肚子飽飽的，藤蔓就有力氣了。'],
      ['miao', '以後有誰要欺負你們，我就叫它把壞人綁起來！']],
  },
  aishan: {
    // 2026-12-22：補上這一招是怎麼來的
    2: [['narr', '艾山解下腰間的香料袋，往鍋裡又撒了一把，香味一下子竄滿了灶房。'],
      ['aishan', '這是駝隊一路帶著走的香料，配法是我母親教的。以後灶上的菜，我都讓它帶一點沙漠的味道！']],
  },
  xiefu: {
    // 2026-12-22：補上這一招是怎麼來的
    2: [['narr', '話才說完，謝夫甲殼的縫隙噴出一道白色的蒸汽，把灶上的鐵鍋掀翻了。'],
      ['xiefu', '報告。上油以後，蒸汽壓力上升。這股力氣，原本沒有記錄。'],
      ['xiefu', '已學會控制。用途，保護大家。鐵鍋……謝夫會修。']],
  },
};

const Bond76 = {
  keep: new Set(),   // 這次改過條件的招式：'id|name'
  log: [],
  sk(id, name) { const C = CHAR_SKILLS[id]; return C && C.skills ? C.skills.find(s => s && s.name === name) : null; },
  name(id) { return COMPANIONS[id] ? COMPANIONS[id].name : id; },
  apply() {
    // 學會的等級
    for (const id in LV76) for (const n in LV76[id]) {
      const s = Bond76.sk(id, n); if (!s) { Bond76.log.push('no skill ' + id + '|' + n); continue; }
      s.lv = LV76[id][n]; s.rk = 'lv'; delete s.req; delete s.reqText; delete s.reqFull;
      Bond76.keep.add(id + '|' + n);
    }
    // 一開始就會
    for (const id in START76) for (const n of START76[id]) {
      const s = Bond76.sk(id, n); if (!s) { Bond76.log.push('no skill ' + id + '|' + n); continue; }
      s.lv = 1; delete s.rk; delete s.req; delete s.reqText; delete s.reqFull;
    }
    // 羈絆事件
    for (const id in BOND76) for (const n in BOND76[id]) {
      const s = Bond76.sk(id, n), k = BOND76[id][n]; if (!s) { Bond76.log.push('no skill ' + id + '|' + n); continue; }
      s.rk = 'aff'; s.req = SKQ.bond(id, k); s.reqText = `${Bond76.name(id)}好感 ${BOND76_AFF[k]} 的羈絆事件`; delete s.reqFull; delete s.lv;
      Bond76.keep.add(id + '|' + n);
    }
    // 還有漏掉的「好感 N」招式：照最接近的羈絆事件
    const ids = Object.keys(CHAR_SKILLS); if (CHAR_SKILLS.shiguang && !ids.includes('shiguang')) ids.push('shiguang');
    for (const id of ids) {
      const C = CHAR_SKILLS[id]; if (!C || !C.skills || id === 'player') continue;
      for (const s of C.skills) {
        const t = typeof s.reqText === 'string' ? s.reqText : '';
        const m = t.match(/好感\s*(\d+)/);
        if (s.rk !== 'aff' || !m || /羈絆/.test(t)) continue;
        const a = +m[1], k = a <= 45 ? 1 : a <= 75 ? 2 : 3;
        s.req = SKQ.bond(id, k); s.reqText = `${Bond76.name(id)}好感 ${BOND76_AFF[k]} 的羈絆事件`;
        Bond76.keep.add(id + '|' + s.name); Bond76.log.push('auto ' + id + '|' + s.name + ' → bond ' + k);
      }
    }
    // 加入等級
    for (const id in JOIN76) if (COMPANIONS[id]) COMPANIONS[id].lv = JOIN76[id];
    // 羈絆事件的對話
    for (const id in ADD76) for (const k in ADD76[id]) {
      const ev = BOND_EVENTS[id] && BOND_EVENTS[id][k - 1];
      if (ev) ev.add76 = ADD76[id][k]; else Bond76.log.push('no event ' + id + ' ' + k);
    }
  },
};
if (typeof window !== 'undefined') window.Bond76 = Bond76;

(function () {
  if (typeof CHAR_SKILLS === 'undefined' || typeof SKQ === 'undefined') return;
  Bond76.apply();
  // 有些檔案在 load 時才補招式：load 後再套一次
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(() => setTimeout(() => Bond76.apply(), 30));
  // 事件結尾接上這次加的對話（替代版本的台詞也一樣接）
  if (typeof Order35 !== 'undefined') {
    const l0 = Layers.below('Order35.lines', 'v76bond', Order35);
    Layers.add('Order35.lines', 'v76bond', function (o) {
      const L = l0.apply(this, arguments);
      return o && o.add76 ? (L || []).concat(o.add76) : L;
    }, Order35);
  }
  // 羈絆事件一結束就看看有沒有學會新招式（跳出習得新招式的卡片），不用等到打烊
  if (typeof UI !== 'undefined' && UI.checkBond) {
    const cb0 = Layers.below('UI.checkBond', 'v76bond', UI);
    Layers.add('UI.checkBond', 'v76bond', function (id, after) {
      return cb0.call(this, id, function () {
        try { if (typeof Skills !== 'undefined' && G && G.skSeen && G.skSeen[id]) Skills.fresh(id); } catch (e) { Dbg.err(e); }
        return after && after.apply(this, arguments);
      });
    }, UI);
  }
  // 舊存檔已經學會的招式，條件改了也不會忘
  if (typeof Skills !== 'undefined') {
    const ok0 = Layers.below('Skills.ok', 'v76bond', Skills);
    Layers.add('Skills.ok', 'v76bond', function (id, s) {
      try {
        if (s && id !== 'player' && Bond76.keep.has(id + '|' + s.name) && G && G.companions && G.companions[id]
          && G.skSeen && Array.isArray(G.skSeen[id]) && G.skSeen[id].includes(s.name)) return true;
      } catch (e) { Dbg.err(e); }
      return ok0.apply(this, arguments);
    }, Skills);
  }
})();

;
// ===== [v77arena.js] 比武後依出戰組合說的對話 =====
// ============================================================
//  v77：比武結束後的對話，依出戰的組合而不同
//  ・出戰的每個人都說一句。
//  ・夥伴裡有寫好的兩人組合（ARENA_PAIR）就先說那一段，其餘的人說自己的（ARENA_SOLO）。
//    三個夥伴裡有兩組以上寫好的組合時，隨機挑一組。
//  ・少掌櫃有上場的話，最後說一句（ARENA_ME）。
//  寫法注意：台詞會經過 Gender.tx，主角是女的時候，夥伴說的「你」都會變成「妳」。
//  所以夥伴對男性夥伴、或蘇嵐／白墨／沈硯／玄塵說話時不用「你」，改叫名字或省掉。
//  （arena.js 的結算會呼叫 ArenaTalk.lines）
// ============================================================

const ARENA_SOLO = {
  lian: {
    win: '呼……我的手到現在還在抖。少掌櫃，我先回灶房熬一鍋湯，大家打完一定都餓了吧？',
    lose: '對不起，我的刀只會切菜，上了比武場就慢了半拍。晚上我熬一鍋補湯，大家喝完早點睡吧。',
  },
  qing: {
    win: '贏了！師父要是看到我今天這幾劍，一定會說我的劍終於穩了！少掌櫃，今晚的菜可以多放點辣嗎？',
    lose: '是我太急了，對手一露出空檔我就衝上去，結果正好中了圈套。明天天一亮，我就上屋頂練劍！',
  },
  mo: {
    win: '在下手無縛雞之力，居然也打贏了一場比武……這件事，在下要寫進家書裡，讓爹娘看看。',
    lose: '在下只會寫字和打算盤，拳腳實在不是在下的長處。不過對手剛才出了哪幾招，在下都記下來了，回去大家一起研究吧。',
  },
  miao: {
    win: '贏了贏了！我的藤蔓剛剛把對手絆了一跤，你們有看到嗎？',
    lose: '嗚……我的藤蔓被扯斷了好幾根。沒關係，澆點水，明天就會長回來了。',
  },
  shan: {
    win: '哈！俺這把老骨頭還沒生鏽嘛！小掌櫃，今晚酒窖裡的米酒，俺可要多喝兩碗。',
    lose: '俺走了半輩子的鏢，輸過的場子也不少。輸了不丟人，下回把今天的虧討回來就是了。',
  },
  jiu: {
    win: '哎呀，才剛熱完身就結束了？小掌櫃，下回找個能讓姊姊多玩一會兒的對手來吧。',
    lose: '今天姊姊心情不好，狐火燒得不夠旺。……好啦，是對手真的厲害，我認輸就是了。',
  },
  tie: {
    win: '贏了！我的錘子一下都沒落空！回去我要把大家的兵器都重新磨一遍，下次贏得更漂亮！',
    lose: '可惡，對手的護身功夫太硬了，我的錘子敲上去都被彈回來。今晚我要在後院打鐵，打到想出辦法為止！',
  },
  xuan: {
    win: '贏了！師父要是知道我用五雷正法打贏了比武，應該就不會拿戒尺打我手心了吧？……少掌櫃，打完好餓喔。',
    lose: '我的符畫歪了，雷全都打偏了。這件事千萬別讓師父知道，不然我的手心又要挨戒尺了。',
  },
  jinling: {
    win: '哼，這種對手，我切一盤菜的工夫就能收拾掉。……看我做什麼？我才沒有很開心。',
    lose: '我、我沒有輸！是今天的刀沒開好鋒……好吧，是我輸了。下次再碰上那個人，我一定把今天的帳討回來。',
  },
  shenyan: {
    win: '對手已經認輸，這件事就到此為止。……少掌櫃，我只是盡了捕快的本分，不用那樣看我。',
    lose: '是我判斷錯了，對手那一招往哪裡打，我看錯了一步。回去我會把今天的每一招寫下來，再查一遍。',
  },
  ruyan: {
    win: '今天這一場打得好精彩！明天我就把它編成一回書，回目就叫「雲來客棧前院退強敵」，你們說好不好？',
    lose: '說書的人都知道，故事要先輸一回，後面再贏回來才好聽。所以今天這一場，就當作是上半回吧。',
  },
  aishan: {
    win: '贏了！我們駝隊的規矩是，打了勝仗就要烤一整隻羊。今晚大家一起來吃吧！',
    lose: '沙漠裡起風暴的時候，駱駝也會先趴下來，等風過去再走。今天我們就先趴一下，明天再站起來吧。',
  },
  yan: {
    win: '打完了？那就回去泡茶吧。剛才那壺茶還放在櫃檯上，應該還沒涼。',
    lose: '我已經很久沒有輸過了。……先回去泡壺茶，坐下來好好想想，剛才是哪裡出了錯。',
  },
  xiefu: {
    win: '比武結果：勝利。損傷：輕微。結論：今晚可以照常做菜。',
    lose: '比武結果：落敗。原因：分析中。謝夫，需要更多機油。',
  },
  lubu: {
    win: '哈哈哈！有吾呂奉先在，怎麼可能會輸！少掌櫃，今晚吾要吃三大碗飯！',
    lose: '吾、吾只是今天沒騎赤兔！要是赤兔在，勝負還說不定呢！……赤兔又跑去後院吃菜了。',
  },
  yaoguang: {
    win: '贏了的話，大家會請我吃糖葫蘆嗎？書上說，打了勝仗的人都要慶功。',
    lose: '原來輸了是這種感覺，胸口悶悶的。少掌櫃，人間的人輸了以後，都會做些什麼呢？',
  },
  baizhi: {
    win: '贏了就好，先別急著高興。剛才挨了打的人，全部過來排隊，我一個一個替你們看。',
    lose: '輸了先不要難過，傷口比面子要緊。全部坐下，誰都不准走，我先替你們上藥。',
  },
  moyu: {
    win: '……對手出手之前，左腳會先往後踩半步。看準了，就不難打。',
    lose: '……對手的腳步太輕，我沒看出來。下次我會看得更仔細。',
  },
  aniu: {
    win: '嘿嘿，贏了！這比扛三百斤米還累！少掌櫃，俺今晚可以吃六碗飯嗎？',
    lose: '俺不怕挨打，可是俺沒護住大家……都怪俺。俺回去多扛幾趟米，把力氣練回來。',
  },
  sunpo: {
    win: '哎喲，老婆子這把年紀還能上場，回去可有得跟街坊說了。乖孫們，來，先喝口茶。',
    lose: '輸一場有什麼要緊？老婆子活了七十年，輸過的次數多到記不清了，還不是好好的。來，先喝口熱茶。',
  },
  haire: {
    win: '這一場我會記得很牢。等到明年，我要第一個告訴你，我們在這裡贏過。',
    lose: '輸了也沒關係，我會把今天記下來。下次再站到這裡的時候，我就知道對手會從哪裡出手了。',
  },
  mohui: {
    win: '贏了。要是在以前，我會想把剛才那一招倒回去重打一遍。現在不用了，這樣就很好。',
    lose: '輸了也不倒回去。我答應過自己，要看看往前走會遇到什麼。今天遇到的是輸，那也沒關係。',
  },
  tiangu: {
    win: '贏啦！今天的紅豆沙我請客，誰都不准跟我搶著付錢！',
    lose: '氣死我了！……沒事，我回去熬一大鍋糖水，喝完就不氣了。你們要不要一起喝？',
  },
  hailao: {
    win: '哈哈哈！痛快！這一架打得比在海上跟鯊魚打還過癮！今晚老子請大家喝海酒！',
    lose: '翻過船的人才算是好水手！今天這一跤老子記住了，下次加倍還給他們！',
  },
  zhongwan: {
    win: '結束了嗎？那我可以輕輕敲一下鐘嗎？在天闕上，平安的時候要報一聲「平安」。',
    lose: '我的鐘聲太輕了，對手一點都沒被嚇到。下次我會敲大聲一點……可是敲太大聲，會不會吵醒客棧裡睡覺的客人呢？',
  },
  guqu: {
    win: '剛才打到一半，我想到了一段新的曲子。贏了正好，今晚就彈給大家聽吧。',
    lose: '輸的時候心裡是什麼聲音，我今天總算聽到了。回去我想把它寫成一首曲子。',
  },
  hongxiao: {
    win: '看到沒有？剛才那一圈胡旋舞，對手連我的裙角都碰不到！',
    lose: '哼，今天鞋子不合腳！……好啦，是我轉慢了。下次我要轉得快到讓對手頭暈。',
  },
  xiaoqi: {
    win: '各位看官，比武贏了！有錢的捧個錢場，沒錢的……就請我吃碗麵吧！',
    lose: '輸了？沒有沒有，剛才那是我們排好的戲，先讓對手贏一場，下回再來個大翻盤！……好吧，是真的輸了。',
  },
  qiushui: {
    win: '……贏了。今天的風是往我們這邊吹的。',
    lose: '……今天的水是濁的，我早上就覺得不太對。明天會轉晴，下次就會好了。',
  },
  laohuai: {
    win: '老頭子這雙手只會嫁接果樹，沒想到也能打贏比武。……回去得跟院子裡那棵老桃樹說一聲。',
    lose: '樹被風吹倒了，扶起來還能結果子。輸了一場，慢慢再來就是了，急不得。',
  },
  huiming: {
    win: '阿彌陀佛。貧僧出手已經很輕了，希望那位施主回去不用貼膏藥。',
    lose: '阿彌陀佛。勝負本來就是一時的事……可是貧僧的腰，大概會痛好幾天。',
  },
  xueshou: {
    win: '本座說過，今天要讓對手站著進來、躺著出去。……躺著，是說他回去要好好休息。別那樣看本座。',
    lose: '本座記住對手的臉了。下次見面，本座要做一桌菜請他吃，再跟他打一場。……請吃飯是真的請，不是下毒。',
  },
  shiguang: {
    win: '這一場比武，我看過一千多次，贏的次數大概只有一半。今天是贏的那一半。',
    lose: '這一場我看過很多次。輸了的那幾次，第二天大家都會起得特別早去練功。我想今年也一樣吧。',
  },
};

// 兩人組合：[先說的人, 台詞], [後說的人, 台詞]
const ARENA_PAIR = {
  // ---- 劍與江湖 ----
  'qing+yan': {
    win: [['yan', '蘇嵐，剛才那招流雲劍式，出劍的時候手腕再沉半寸，劍尖就不會飄了。今晚到後院來，我再比劃一遍。'],
      ['qing', '謝謝劍前輩……啊不對，是劍大哥！謝謝劍大哥的指教！今晚我一定到！']],
    lose: [['yan', '蘇嵐的劍太急，我的劍太慢。兩個人各差了一點，所以才會輸。'],
      ['qing', '那劍大哥明天一早陪我練劍好不好？我的劍放慢一點，劍大哥的劍快一點，下次就剛剛好了！']],
  },
  'qing+xuan': {
    win: [['qing', '玄塵，剛才那道雷打得真準！要不是那一下，我的劍根本近不了對手的身。'],
      ['xuan', '嘿嘿，那是因為蘇嵐把對手引到了我畫好的雷陣上！我們兩個以後乾脆一起去捉妖吧？']],
    lose: [['xuan', '對不起，我的符畫慢了，雷落下來的時候，對手早就跑開了。'],
      ['qing', '我也沒好到哪裡去，劍都劈到地上了。今晚一起去後院練吧！我練劍，玄塵在旁邊畫符，誰先喊累誰洗碗！']],
  },
  'qing+shan': {
    win: [['shan', '{丫頭|小子}，剛才那一劍從俺身後穿出去，俺的鬍子都差點被削掉了！'],
      ['qing', '鐵山大哥站得那麼穩，我才敢從後面出劍嘛！下次換我在前面擋！']],
    lose: [['shan', '俺走鏢的時候，最怕的就是這種對手，不聲不響地就把人撂倒了。'],
      ['qing', '鐵山大哥，下次讓我在前面衝吧！我腳程快，對手還沒打到我，我就已經跑開了。']],
  },
  'qing+tie': {
    win: [['tie', '蘇嵐，把劍拿來給我看看！……刃口捲了兩個小缺口，今晚我拿去後院重新開鋒。'],
      ['qing', '謝謝鐵兒！開完鋒以後，我一定會更小心地用它。']],
    lose: [['qing', '鐵兒，對不起，劍被對手的兵器磕出了一道缺口……'],
      ['tie', '人沒事就好！劍有缺口我會補，人受傷了我可補不了。']],
  },
  'yan+tie': {
    win: [['tie', '劍大哥，剛才那一劍是怎麼出的？我連劍光都沒看清楚！可以把劍借我看一下嗎？'],
      ['yan', '這把劍三百年沒給人看過了。……好吧，只能看，不准拿去回爐。']],
    lose: [['yan', '鐵兒，剛才我的劍是不是鈍了？'],
      ['tie', '劍沒有鈍，是劍大哥的手慢了。……啊，我是說，劍大哥今天可能有點累了。']],
  },
  'yan+yaoguang': {
    win: [['yaoguang', '劍大哥，剛才我們的劍光疊在一起，好像天上的星河掉下來了！'],
      ['yan', '瑤光的劍陣排得很好，我只是跟著劃了一劍而已。……回去喝茶吧，今天的茶我來泡。']],
    lose: [['yan', '瑤光，人間的比武有贏就有輸，不用太在意。'],
      ['yaoguang', '嗯。那我們回去喝劍大哥泡的茶吧？書上說，輸了以後要喝點熱的。']],
  },
  'yan+lubu': {
    win: [['lubu', '劍無歸！剛才是吾的畫戟先打中對手的，這一場算吾的功勞！'],
      ['yan', '功勞全都給呂布吧。那今晚的柴也交給呂布劈了，有功勞的人力氣比較大。']],
    lose: [['yan', '呂布，剛才那一戟掃到的是我的劍，不是對手。'],
      ['lubu', '……那是吾想替劍無歸擋下那一刀！只是方向稍微偏了一點點！']],
  },
  'jiu+yan': {
    win: [['jiu', '哎呀，劍老前輩的劍還是這麼快呀。'],
      ['yan', '……胡九娘，妳比我還老兩百歲。']],
    lose: [['yan', '九娘，剛才那把狐火燒到我的袖子了。'],
      ['jiu', '哎呀，是嗎？那袖子回去讓姊姊補吧。……放心，姊姊這回絕對不叫劍老前輩。']],
  },
  'lubu+hailao': {
    win: [['hailao', '哈哈哈！呂老弟這一戟，比老子在海上掄的船槳還猛！'],
      ['lubu', '海老大這雙拳頭也不簡單！走，今晚不醉不歸！']],
    lose: [['lubu', '吾跟海老大兩個人一起衝上去，竟然還是輸了！'],
      ['hailao', '兩個人只顧著往前衝，後頭都沒人看著。下回咱們輪流衝吧！']],
  },
  'xueshou+hailao': {
    win: [['hailao', '血手兄，想當年咱們都是輸給雲來客棧的人，現在倒站到同一邊來了！'],
      ['xueshou', '本座記得那天。本座輸了，所以本座站到贏的那一邊。這很合理。']],
    lose: [['xueshou', '本座又輸了。上一次輸了以後，本座就留下來沒走。'],
      ['hailao', '哈哈哈！老子也是！不過上回是輸給雲來客棧，這回是跟雲來客棧一起輸，感覺好多了！']],
  },

  // ---- 鏢師、獵戶、力氣大的 ----
  'shan+moyu': {
    win: [['moyu', '……鐵山大哥往前一站，對手的眼睛就只盯著鐵山大哥。我在後面放箭，很順手。'],
      ['shan', '哈！原來俺是活靶子啊！好小子，下回換墨羽站前面，讓俺也在後頭歇歇腿！']],
    lose: [['shan', '這對手比山裡的熊還難纏，俺的拳頭打上去，跟打在棉花上一樣。'],
      ['moyu', '……熊比較好打。熊不會躲。']],
  },
  'shan+aniu': {
    win: [['aniu', '鐵山大哥，剛才那個人被俺們兩個一起推出去的時候，俺還以為他會飛到隔壁街呢！'],
      ['shan', '哈哈，阿牛這把力氣真不小！走，俺請客，陽春麵吃到飽！']],
    lose: [['shan', '兩個大塊頭擋在前面，還是讓人給繞過去了……俺們是不是太慢了？'],
      ['aniu', '俺……俺回去以後，扛米的時候都用跑的！這樣就會變快了吧？']],
  },
  'baizhi+shan': {
    win: [['baizhi', '鐵山大哥，剛才又是用左肩去擋的吧？那裡的舊傷還沒好全。'],
      ['shan', '嘿嘿，被白芷大夫看出來了……不痛，真的不痛！哎喲！']],
    lose: [['shan', '白芷大夫，俺沒事，就是被打了兩拳……'],
      ['baizhi', '兩拳？我數了，是五拳。坐下，把衣服脫了，我替鐵山大哥上藥。']],
  },
  'aniu+laohuai': {
    win: [['laohuai', '阿牛站在那裡，就跟老頭子院子裡那棵老槐樹一樣，風怎麼吹都不倒。'],
      ['aniu', '嘿嘿，俺娘也常說俺是木頭……不對，她是說俺很結實！']],
    lose: [['aniu', '槐伯，俺被打倒了……'],
      ['laohuai', '倒了就再站起來。樹也是這樣，根紮得深，倒了也能再長起來。走吧，回去吃飯。']],
  },
  'moyu+qiushui': {
    win: [['qiushui', '……墨羽，剛才那一箭，射得很準。'],
      ['moyu', '……是秋水的網先撒出去，對手才停下來的。']],
    lose: [['moyu', '……秋水，有沒有受傷？'],
      ['qiushui', '……沒有。墨羽的手在流血，回去我幫忙包。']],
  },

  // ---- 灶房 ----
  'lian+jinling': {
    win: [['jinling', '阿蓮，剛才那一刀切得真漂亮……我只是說刀法漂亮，可沒說我的刀比你慢。'],
      ['lian', '金鈴的刀比我快，我的刀比金鈴穩。所以我們一起上場，就不會輸了。']],
    lose: [['lian', '對手的動作比魚還滑，我的刀一直落不下去。'],
      ['jinling', '我也是……不准跟別人說，聽到沒有？就說我們今天是故意讓的。']],
  },
  'jinling+aishan': {
    win: [['aishan', '金鈴的刀好快！剛才那一下，比我片羊肉還要乾淨俐落！'],
      ['jinling', '哼，拿我跟片羊肉比？……算了，今晚艾山烤羊，我來切，看誰的手比較快。']],
    lose: [['jinling', '火候不對，刀也不對，今天什麼都不對！'],
      ['aishan', '沒關係！我們沙漠裡的人說，肚子餓的時候不要做決定。我們先回去吃飯，吃飽再想吧！']],
  },
  'lian+baizhi': {
    win: [['baizhi', '阿蓮，晚上的湯多放兩片當歸，剛才好幾個人都被打得氣血不順。'],
      ['lian', '好，我再加一點紅棗。白芷姊開藥方，我來煮，大家很快就會好起來的。']],
    lose: [['lian', '白芷姊，大家都受傷了……我能做些什麼呢？'],
      ['baizhi', '你去熬一鍋粥，熬得稀一點，我在裡面加藥。人吃得下東西，傷就好得快。']],
  },
  'lian+tiangu': {
    win: [['tiangu', '阿蓮，晚上妳熬藥膳，我熬糖水，大家喝完明天一定精神百倍！'],
      ['lian', '好呀。那我在藥膳裡少放一點苦的藥材，配甜姑的糖水剛剛好。']],
    lose: [['lian', '甜姑，大家都累壞了，我們回去煮點東西吧？'],
      ['tiangu', '好，阿蓮煮藥膳，我煮糖水。苦的先喝，甜的後喝，喝完就不難過了。']],
  },
  'jinling+tiangu': {
    win: [['tiangu', '金鈴，今晚我做甜的，妳做鹹的，好好慶祝一下！'],
      ['jinling', '哼，那就看誰做的菜先被吃光……先說好，輸的人負責洗碗。']],
    lose: [['jinling', '氣死人了！我的刀明明比對手快，怎麼還是輸了！'],
      ['tiangu', '我也氣死了！走，回去熬一鍋糖水，我們兩個一起喝光。']],
  },
  'moyu+jinling': {
    win: [['jinling', '墨羽剛才那一箭還不錯嘛……我只是實話實說，沒有在誇獎。'],
      ['moyu', '……嗯。明天上山打幾隻野雞，給金鈴做菜。']],
    lose: [['moyu', '……對手的動作太快，箭跟不上。'],
      ['jinling', '我的刀也跟不上。……喂，墨羽，明天帶我上山練練眼力，我想學怎麼看清楚動得快的東西。']],
  },
  'xueshou+jinling': {
    win: [['xueshou', '金家丫頭，剛才那一刀，夠格進玄冥宗的灶房了。'],
      ['jinling', '誰要進魔教的灶房啊！……不過，血手前輩的那一刀也不錯，我承認。']],
    lose: [['jinling', '血手前輩，剛才為什麼不使出全力？'],
      ['xueshou', '本座使了全力。……本座的全力，是用來剁肉的，不是用來打架的。']],
  },
  'xueshou+huiming': {
    win: [['xueshou', '和尚，剛才那段經念得不錯，本座的刀都跟著快了三分。'],
      ['huiming', '阿彌陀佛，貧僧念的是往生咒……是替對手念的，不是替施主加油。']],
    lose: [['huiming', '阿彌陀佛，施主的臉比紅麴還紅。'],
      ['xueshou', '本座只是在生氣，沒有要殺人。……回去以後，本座做一鍋素菜給和尚吃，消消氣。']],
  },
  'aniu+tiangu': {
    win: [['tiangu', '阿牛，今天表現不錯嘛！來，這碗紅豆沙姊姊請客。'],
      ['aniu', '真的嗎？謝謝甜姑！俺……俺可以要兩碗嗎？']],
    lose: [['aniu', '甜姑，對不起，俺剛才沒擋住那一拳，害妳的銅鍋被打凹了。'],
      ['tiangu', '鍋凹了再敲平就好！阿牛別哭喪著臉，回去先喝碗糖水再說。']],
  },
  'sunpo+tiangu': {
    win: [['sunpo', '甜丫頭，剛才妳那一鍋砸下去，老婆子看得好痛快喲。'],
      ['tiangu', '孫婆婆，那可是我熬了十年糖水的鍋！砸人跟熬紅豆沙一樣，都要使勁。']],
    lose: [['tiangu', '氣死我了！孫婆婆，您別攔我，我要再去找他們打一場！'],
      ['sunpo', '急什麼呢？紅豆要熬到起沙才好吃，討回公道也一樣。先回去喝口茶吧。']],
  },

  // ---- 醫、茶、草木 ----
  'jiu+sunpo': {
    win: [['sunpo', '九娘啊，妳剛才那把火放得可真漂亮，老婆子在旁邊都覺得暖和。'],
      ['jiu', '孫婆婆過獎了。今晚月亮好，我們泡一壺老茶，在院子裡慢慢聊吧。']],
    lose: [['jiu', '真掃興，姊姊我五百年沒這麼狼狽過了。'],
      ['sunpo', '狼狽一次也好，才知道誰會來扶妳。來，婆婆扶妳回去喝茶。']],
  },
  'sunpo+baizhi': {
    win: [['baizhi', '孫婆婆，您這把年紀還上場，我在旁邊看得心都提起來了。回去讓我把把脈。'],
      ['sunpo', '好好好，給妳把。白芷丫頭，把完了可得陪婆婆喝杯薑茶。']],
    lose: [['sunpo', '哎，老婆子腿腳不中用，拖累你們了。'],
      ['baizhi', '孫婆婆別這麼說。您先坐下來別動，我替您扎兩針，扎完再喝一碗您自己煮的薑茶。']],
  },
  'miao+baizhi': {
    win: [['miao', '白芷姊姊，剛剛被打傷的地方，我拿草藥敷上去了，有沒有好一點？'],
      ['baizhi', '有，青苗採的藥都是最新鮮的。不過下次記得先洗過，上面還有泥巴。']],
    lose: [['baizhi', '青苗，過來，讓我看看你的手。被扯斷的藤蔓會不會痛？'],
      ['miao', '一點點痛……白芷姊姊幫我包起來，明天就會冒新芽了。']],
  },
  'baizhi+huiming': {
    win: [['baizhi', '大師的腰剛才是不是閃到了？過來，我替您看看。'],
      ['huiming', '阿彌陀佛，被白芷施主看出來了。貧僧本來想等回去以後，再偷偷貼膏藥的。']],
    lose: [['huiming', '阿彌陀佛。白芷施主，受傷的人有點多，貧僧幫妳煎藥吧。'],
      ['baizhi', '好，大師負責煎藥，我負責扎針。不過藥裡不准放豆腐。']],
  },
  'miao+laohuai': {
    win: [['laohuai', '青苗，剛才妳的藤蔓一纏，那個人就跟嫁接住的樹枝一樣，動都動不了了。'],
      ['miao', '是槐伯教我的呀！槐伯說藤蔓要纏在最粗的地方，才不會被甩開。']],
    lose: [['miao', '槐伯，我們輸了……'],
      ['laohuai', '輸了就輸了。果樹也不是每年都結果，明年再來。……走，回去給桃樹澆水。']],
  },

  // ---- 鑄劍、道士、捕快、書生 ----
  'tie+xuan': {
    win: [['tie', '玄塵！我一錘砸下去，雷剛好劈在同一個地方，配合得太好了吧！'],
      ['xuan', '那是因為鐵兒的錘子是鐵打的呀，雷最喜歡往鐵上劈了。……鐵兒的手沒事吧？']],
    lose: [['xuan', '對不起，鐵兒，我的雷劈到了你的錘子……'],
      ['tie', '難怪剛才手麻了半天！沒關係，回去我把錘柄換成木頭的，下次就不怕雷了。']],
  },
  'tie+miao': {
    win: [['miao', '鐵兒姊姊，我的藤蔓把他綁住，你就一錘敲下去，好厲害喔！'],
      ['tie', '是青苗綁得緊！下次我幫青苗打一副鐵環，套在藤蔓上，保證他掙不開！']],
    lose: [['tie', '青苗，對不起，我的錘子剛才砸斷了你的藤蔓。'],
      ['miao', '沒關係，藤蔓斷了還會長。可是鐵兒姊姊下次砸之前，要先喊一聲喔！']],
  },
  'tie+xiefu': {
    win: [['tie', '謝夫，剛才擋那一下好帥！回去我幫謝夫的關節上點油！'],
      ['xiefu', '感謝。關節磨損：三成。上油之後：預計恢復九成。姜鐵兒，可靠。']],
    lose: [['xiefu', '左臂齒輪：鬆脫兩枚。比武表現：不合格。'],
      ['tie', '別說了別說了，齒輪我今晚就幫謝夫裝回去！順便把手臂再加厚一層鐵！']],
  },
  'xuan+shenyan': {
    // v153：玄塵可能在沈硯來以前就從古墓回來了，兩人不一定一起進過古墓，不寫「那天晚上在古墓裡」
    win: [['xuan', '沈硯，我在後面畫符，沈硯在前面頂著，這樣打好順手！'],
      ['shenyan', '這回符總算沒貼到我背上。……做得好，玄塵。']],
    lose: [['shenyan', '玄塵，剛才那張符貼到我背上了。'],
      ['xuan', '啊！難怪雷一直往沈硯那邊打……對不起對不起！我回去一定把符分清楚！']],
  },
  'xuan+huiming': {
    win: [['huiming', '阿彌陀佛。小道長的雷，加上貧僧的經，那位施主回去大概要拜好幾天了。'],
      ['xuan', '大師，我們一個念經、一個畫符，好像在做法事喔……可是對手明明還活得好好的呀。']],
    lose: [['xuan', '大師，我們下次是不是應該先拜一拜再上場啊？'],
      ['huiming', '阿彌陀佛。拜是可以拜，可是小道長拜的是三清，貧僧拜的是佛祖，要先拜哪一邊呢？']],
  },
  'mo+shenyan': {
    win: [['shenyan', '白墨，剛才那一場，對手一共出了幾招？'],
      ['mo', '一共四十三招，在下一招不漏全記下來了。沈捕快要是需要，在下可以抄一份給衙門。']],
    lose: [['mo', '在下早就看出來，對手出招之前左肩會先動……可惜在下說得太小聲了。'],
      ['shenyan', '下次說大聲一點。白墨看得出來的事，我以後一定會聽。']],
  },
  'mo+yaoguang': {
    win: [['yaoguang', '白墨，剛剛我照書上寫的，先看清楚對手再出手，真的有用耶！'],
      ['mo', '瑤光姑娘一學就會，在下這個先生當得真輕鬆。今晚我們再讀一章兵書吧。']],
    lose: [['yaoguang', '白墨，書上不是說「知己知彼，百戰不殆」嗎？為什麼我們還是輸了呢？'],
      ['mo', '……這個嘛，大概是因為我們只知道自己，還不太知道對手。在下回去再查查書。']],
  },
  'shenyan+ruyan': {
    win: [['ruyan', '沈捕快，對手剛才是怎麼露出破綻的？我想問清楚，好寫進書裡。'],
      ['shenyan', '他每出三招，就會換一次氣。這件事可以寫進書裡，可是不准寫我的名字。']],
    lose: [['shenyan', '對手的來歷不簡單，我要回去查一查。'],
      ['ruyan', '我也要一起查！說不定他背後有什麼故事……沈捕快別那樣看我，我不會亂寫的。']],
  },

  // ---- 賣藝、說書、表演 ----
  'ruyan+xiaoqi': {
    win: [['xiaoqi', '如煙姊，剛才那一場夠不夠精彩？夠精彩的話，說書的時候記得把我寫帥一點！'],
      ['ruyan', '寫是會寫，可是要照實寫。陸小七剛才差點被自己的飛刀絆倒，那一段我也要一起寫進去。']],
    lose: [['ruyan', '今天這一場要是寫成書，聽的人大概都會想退錢。'],
      ['xiaoqi', '那就改一下嘛！說書的人不是都會加油添醋嗎？']],
  },
  'hongxiao+xiaoqi': {
    win: [['xiaoqi', '紅綃姊，我的飛刀配上妳的旋舞，下次在夜市擺攤，保證圍滿三圈人！'],
      ['hongxiao', '誰要陪陸小七擺攤？……要擺也行，分帳我拿七成。']],
    lose: [['hongxiao', '陸小七！剛才那把飛刀差點射穿我的裙子！'],
      ['xiaoqi', '那是故意的，我想讓對手以為我們不是一夥的……好啦，是手滑。']],
  },
  'jiu+xiaoqi': {
    win: [['xiaoqi', '九娘姊，我的飛刀沾上妳的狐火，飛出去還會冒煙，帥不帥？'],
      ['jiu', '帥是帥，可是小七的袖子也跟著燒起來了喔。']],
    lose: [['jiu', '小七，下回飛刀別往姊姊這邊丟，差點把我的尾巴削掉了。'],
      ['xiaoqi', '九娘姊有尾巴？……我、我什麼都沒聽到！']],
  },
  'guqu+hongxiao': {
    win: [['guqu', '紅綃姑娘踩的每一步，都剛好落在我的拍子上。這樣的舞，我三百年來第一次見到。'],
      ['hongxiao', '是顧曲的琵琶彈得好，我的腳自己就跟上去了。今晚再合一曲吧？']],
    lose: [['hongxiao', '顧曲，剛才那一段的拍子怎麼突然變慢了？害我差點摔倒。'],
      ['guqu', '……對不起，琴弦被對手的刀氣割斷了一根。現在只剩兩根，我得重新想想要怎麼彈了。']],
  },
  'aishan+hongxiao': {
    win: [['aishan', '紅綃，剛才妳在場上轉圈的時候，我差點忘了自己在比武。'],
      ['hongxiao', '笨蛋，比武的時候看我做什麼……看對手啦！']],
    lose: [['hongxiao', '艾山，剛才那一刀為什麼要替我擋下來？手臂都流血了！'],
      ['aishan', '因為我答應過妳啊。沙海的男人說話算話，回去包紮一下就好了。']],
  },
  'guqu+ruyan': {
    win: [['ruyan', '顧曲剛才那一段破陣樂，比我的醒木還提神！'],
      ['guqu', '如煙姑娘的醒木也打得很準，每一下都落在拍子上。下次說書的時候，我來替妳配樂吧。']],
    lose: [['guqu', '這一場的曲子，彈到最後一段就斷了。'],
      ['ruyan', '書說到一半，也常常要「且聽下回分解」。我們下次再把後半段補上。']],
  },
  'hongxiao+ruyan': {
    win: [['ruyan', '紅綃妹妹剛才那一圈，真是比我書裡寫的還好看。'],
      ['hongxiao', '那如煙姊說書的時候，可要把我寫得更好看一點。']],
    lose: [['hongxiao', '如煙姊，這一段妳可千萬不能寫進書裡！'],
      ['ruyan', '放心，我會寫成「紅衣舞娘暫時退下，是為了下一回的大翻身」。']],
  },

  // ---- 海上與天上 ----
  'hailao+haire': {
    win: [['hailao', '海若姑娘，剛才妳的燈一亮，老子就知道該往哪裡打了！跟在海上看燈塔一模一樣！'],
      ['haire', '海老大在浪裡總是往最亮的地方去。所以我只要把燈點亮就好了。']],
    lose: [['haire', '海老大，是我的燈太暗了嗎？'],
      ['hailao', '不是燈的問題！是老子太急，沒看清楚就衝出去了。下回老子先看燈再出拳！']],
  },
  'hailao+qiushui': {
    win: [['hailao', '秋水丫頭，妳那一網撒得漂亮！要不要跟老子出海？當副手剛剛好！'],
      ['qiushui', '……不要。海水太鹹，我喜歡溪水。']],
    lose: [['qiushui', '……今天風向不對。'],
      ['hailao', '哈哈！行船的人都這麼說！風向不對，那就等風轉了再來！']],
  },
  'qiushui+haire': {
    win: [['qiushui', '……海若姊姊的燈一亮，我就看清楚對手在哪裡了。跟晚上在溪上撒網一樣。'],
      ['haire', '秋水的網撒得好準。要是燈塔下面也有這樣的漁家，我就不用那麼擔心了。']],
    lose: [['haire', '秋水，有沒有被打疼？'],
      ['qiushui', '……還好。明天會下雨，傷口要包好。']],
  },
  'haire+mohui': {
    win: [['mohui', '海若，今天這一場，我們兩個都會記得吧？'],
      ['haire', '會的。我們兩個記得的事，大多是想忘也忘不掉的。今天這一件，是想一直記著的。']],
    lose: [['haire', '莫回，會不會想把剛才那一場倒回去，重打一次？'],
      ['mohui', '會想。可是我不會那樣做了。輸了就記下來，下一場再往前走。']],
  },
  'haire+zhongwan': {
    win: [['zhongwan', '海若，你的燈亮著，我的鐘響著，今晚大家都能平平安安地回去了。'],
      ['haire', '鍾晚敲的那一聲鐘好好聽。我在燈塔上守了三百年，從來沒有人替我報過平安。']],
    lose: [['haire', '天要黑了，大家都累了。鍾晚，我們一起送大家回客棧吧。'],
      ['zhongwan', '好。我走在前面敲鐘，海若在後面提燈，這樣就不會有人走丟了。']],
  },
  'haire+shiguang': {
    win: [['shiguang', '海若，這一場我看過一千多次，今天是我們兩個第一次一起上場。'],
      ['haire', '那我們就把今天記得牢一點。拾光記一份，我也記一份，以後就不怕忘了。']],
    lose: [['haire', '拾光，以前也是這樣輸的嗎？'],
      ['shiguang', '不一樣。以前輸了，大家第二天就忘了。今年妳記得，我也記得，我們可以一起想想哪裡要改。']],
  },
  'shiguang+mohui': {
    win: [['mohui', '拾光，這一場以前看過幾次了？'],
      ['shiguang', '一千兩百多次。莫回每次都站在左邊，今天是第一次站在右邊。所以今天贏了。']],
    lose: [['shiguang', '莫回，我們輸了。這一千多次裡，輸的時候大家都會想把時間倒回去。'],
      ['mohui', '我不倒回去了。拾光也是吧？我們就從這一場往前走。']],
  },
  'xiefu+mohui': {
    win: [['xiefu', '莫回的鏡影，騙過對手：三次。謝夫的判斷：配合，良好。'],
      ['mohui', '謝夫算得真清楚。我們兩個都是很久以前被人做出來的東西，想不到會在這裡一起比武。']],
    lose: [['mohui', '謝夫，剛才那一下，是不是連謝夫也被我的鏡影騙過去了？'],
      ['xiefu', '是。謝夫攻擊了：鏡子，兩次。對手，零次。請莫回下次先打招呼。']],
  },
  'yaoguang+zhongwan': {
    win: [['yaoguang', '鍾晚，你在天闕上也看過這麼熱鬧的比武嗎？'],
      ['zhongwan', '沒有。天闕上太安靜了，連打噴嚏都要小聲。瑤光以前住的星宮也是這樣嗎？']],
    lose: [['zhongwan', '瑤光，我們從天上下來，好像還不太會打架。'],
      ['yaoguang', '嗯。可是書上說，人間的人都是一邊輸一邊學會的。我們也慢慢學吧。']],
  },
  'guqu+zhongwan': {
    win: [['zhongwan', '顧曲的曲子和我的鐘聲合在一起，聽起來好像天闕上的晚課。'],
      ['guqu', '我在瑤闕彈了三百年，從來沒有人跟我合奏過。今天總算有了。']],
    lose: [['guqu', '鍾晚，是我的曲子太吵，蓋過了你的鐘聲吧？'],
      ['zhongwan', '不是的，是我敲得太輕了。下次我敲大聲一點，顧曲也彈大聲一點。']],
  },
};

// 少掌櫃的最後一句（有夥伴一起上場／自己一個人上場）
const ARENA_ME = {
  win: ['大家辛苦了！今晚灶房加菜，想吃什麼儘管說。', '贏了！雲來客棧的招牌，今天總算沒有被人拆下來。', '呼，總算贏了。大家先回去休息，晚上再一起慶功吧。'],
  winSolo: ['一個人上場還真累……不過總算是贏了。', '贏是贏了，可是我的手到現在還在發抖。'],
  lose: ['今天是我們輸了。先回去把傷養好，晚上再一起想想哪裡要改。', '輸了就是輸了，大家都盡力了。下次我們一定贏回來。'],
  loseSolo: ['一個人果然撐不住……下次還是找大家一起上場吧。', '輸了。看來我還得再多練一練。'],
};

const ArenaTalk = {
  pair(a, b) { return ARENA_PAIR[a + '+' + b] || ARENA_PAIR[b + '+' + a] || null; },
  // party：出戰的人（可以有少掌櫃）；回傳 UI.dialog 用的台詞
  lines(party, won) {
    const k = won ? 'win' : 'lose';
    const mates = (party || []).filter(id => id !== 'player' && COMPANIONS[id]);
    const out = [], said = new Set();
    const cands = [];
    for (let i = 0; i < mates.length; i++) for (let j = i + 1; j < mates.length; j++) {
      const p = ArenaTalk.pair(mates[i], mates[j]);
      if (p && p[k]) cands.push(p[k]);
    }
    if (cands.length) for (const [who, t] of U.pick(cands)) { out.push([who, t]); said.add(who); }
    for (const id of mates) {
      if (said.has(id)) continue;
      const s = ARENA_SOLO[id];
      out.push([id, s ? s[k] : (won ? '呼……總算沒給客棧丟臉。' : '……下次一定贏回來。')]);
    }
    if ((party || []).includes('player')) out.push(['player', U.pick(ARENA_ME[k + (mates.length ? '' : 'Solo')])]);
    return out;
  },
};

;
// ===== [v85keep.js] 支線做完一次就保留到之後每一輪（劇情不再發生、結果旗標放回去，表在 `KEEP85`） =====
// ============================================================
//  v85：支線做完一次就保留、萬象之卷改看怪物圖鑑、最終主線改成年底拾光求救後下一輪才開始（作者 2026-12-13）
//  ・支線保留：照收集冊的標準做完的支線（林家沉冤、古墓夜哭、狐仙舊約要最好的結局，蘇嵐要留下……），
//      年底寫進通關紀錄，之後每一輪都算完成，任務卡顯示當時的結果。沒做成的（花期已過、離開……）不保留，下一輪還能再做。
//      二周目的繼承畫面多一列「支線」。
//      這些支線自己的劇情事件不再發生（KEEP85.ev）；它們的結果旗標放回去（KEEP85.flags），
//      所以看這些旗標的夥伴招式（林家刀譜、流雲劍式、文曲星照……）和別條支線的開頭照舊成立；
//      專屬道具（隕鐵菜刀、食仙玉箸）也放回去。
//      支線裡帶夥伴加入的那一段（KEEP85.join）：夥伴不在、v52return 也不會帶他回來時，照舊發生。
//      其他帶夥伴加入的支線（柳如煙、艾山、劍無歸……）本來就由 v52return 接手，不另外處理。
//      主線（四條）照舊每一輪重來。
//  ・萬象之卷：拿掉「祕境頭目」「隱藏頭目」兩項，改成怪物圖鑑一項：
//      一般妖物打倒 BX85_NEED 次（圖鑑上的「弱點解析」完成；v91 起 5 次，v100 起 3 次），頭目打倒 1 次；樓層裡不會一直出現的妖物（只在特別場合遇到）打倒 1 次。
//      v100（2026-12-14）：每一種異種（v86，一般妖物的異種）打倒 1 次、頭目在二三周目的每一種變化（v97，VAR97.beaten）打倒 1 次也算進來。
//      圖鑑跨輪保留，所以打倒過一次的頭目一直算數（劍心魔也是）。
//      收集冊的「祕境頭目」也改成打倒過就算（以前要同一輪打完）。
//  ・最終主線「沙漏之外」：
//      收齊萬象之卷的隔天早上只有慶祝視窗（Final.ready 不再直接開始最終主線）
//      v107（2026-12-16）：萬象之卷只是成就（萬象歸一），不再開最終主線。改成年底拿到主結局「客似雲來」（Saga.route().kind === 'good'）
//        而且是第二輪以後（作者 2026-12-22：不看客棧幾級）：Keep85.finalReady()。已經在最終主線裡的存檔（有 G.final）照舊
//      → 那一輪年底結算，結局對話的最後，一個看不清臉的人（拾光）跳出來說「救救我」，G.final.stage = 'call'
//      → 下一輪一月初一：開場對話播完後一段短提示，任務卡上出現最終主線（營業時還不會有殘影，迴廊也還沒開）
//      → 同一輪三月初一：那個聲音再出現（stage 'echo'），接下來照原本的鋪陳：殘影 → 海若上門 → 步千山 → 碎裂迴廊
//  存檔：G.side85 { ids: { 支線: 結果 }, flags: { 支線: { 旗標: 值 } }, tools: { 支線: [道具] }, given }（跟著通關紀錄 carry.side85 帶到下一輪）
//        G.c85 { cele: 慶祝視窗那天 }（只在這一輪）
//  （載入順序：放在 index.html 最後面；beginDay、ending 在 load 時才包）
// ============================================================

// 支線保留：ev＝不再發生的劇情事件；join＝帶夥伴加入的事件（夥伴不在、也不會自己回來才發生）；
//          flags＝放回去的結果旗標；tools＝放回去的專屬道具（年底身上有才放）
const KEEP85 = {
  m1:  { ev: ['m1_start', 'm1_duel', 'm1_suit', 'm1_file', 'm1_trial'], join: { m1_join: 'jinling' }, flags: ['m1Start', 'm1Duel', 'm1Ledger', 'm1File', 'm1Trial', 'm1Result'] },
  m2:  { join: { m2_start: 'shenyan' }, flags: ['m2Start', 'keeperTold', 'generalLetter', 'letterRead'] },
  m3:  { ev: ['m3_truth'], join: { m3_start: 'jiu' }, flags: ['m3Start', 'm3Truth', 'foxGraveJiu', 'foxJiu'] },
  s1:  { ev: ['qing_mono', 'qing_decide', 's1_letter'], flags: ['qingMono', 'qingTalk', 'qingChoice'] },
  s2:  { flags: ['tieHint', 'meteorTaken'], tools: ['meteorknife'] },
  s5:  { ev: ['s5_exam', 's5_back'], flags: ['moExam', 'moExamDone'] },
  s10: { ev: ['er_shan_letter', 'er_shan_bout'], flags: ['shanLetter', 'shanBout'] },
  s11: { ev: ['er_miao_start', 'er_miao_soil', 'er_miao_bloom'], flags: ['miaoQuest', 'miaoSoil', 'miaoWater', 'miaoBloom'] },
  s12: { ev: ['er_jl_start', 'er_jl_feast'], flags: ['jlFeast', 'jlFeastDone'] },
  s13: { ev: ['er_an_letter', 'er_an_mom0', 'er_an_mom1'], flags: ['anLetter', 'anMom'] },
  s14: { ev: ['er_sp_hang'], flags: ['spSign', 'spSignHung'] },
  s15: { ev: ['er_my_wolfback'], flags: ['myWolf', 'myWolfBack'] },
  s16: { ev: ['er_sx_letter', 'er_sx_visit'], flags: ['sxExam', 'sxDone'], tools: ['jadechop'] },
};
// 沒做成的結果：收集冊照舊算「有結果」，但不保留，下一輪還能再做一次
const KEEP85_FAIL = ['fail', '離開', '離開・收到來信', '駝隊已離開', '花期已過', '沒能辦成', '大娘沒能來', '沒有通過', '沒有留下'];
const BX85_NEED = typeof BX_WEAK !== 'undefined' ? BX_WEAK.need : 3;   // 一般妖物打倒幾次算摸清弱點（跟著 bestiary.js 的 BX_WEAK.need；v91 5 次，v100 3 次）

const Keep85 = {
  st() { return (typeof G !== 'undefined' && G && G.side85) || null; },
  has(id) { const s = Keep85.st(); return !!(s && s.ids && s.ids[id] != null); },
  res(id) { const s = Keep85.st(); return s && s.ids ? s.ids[id] : null; },
  // v123：noKeep 的支線（祕境深入調查）自己帶到下一輪，不走這裡，也不算進萬象之卷
  sides() { return QUESTS.filter(q => q.kind === 'side' && !q.heart && !q.noKeep); },
  // v52return 會不會把這位夥伴帶回來（自己上門、夜探、照劇情，而且還沒錯過）
  r52brings(id) {
    try { return !!(typeof R52 !== 'undefined' && R52.on() && R52.planned(id) && !R52.lost(id)); } catch (e) { return false; }
  },
  // 支線的劇情事件：保留下來的支線不再發生；帶夥伴加入的那一段，夥伴不在、也不會自己回來才發生
  wrapEvents() {
    const byId = {};
    for (const d of STORY_DAYS) byId[d.id] = d;
    for (const sid in KEEP85) {
      const K = KEEP85[sid], list = [...(K.ev || []).map(id => [id, null]), ...Object.entries(K.join || {})];
      for (const [id, mate] of list) {
        const def = byId[id];
        if (!def || def._k85) continue;
        def._k85 = true;
        const c0 = def.cond;
        def.cond = function () {
          if (Keep85.has(sid) && (!mate || G.companions[mate] || Keep85.r52brings(mate))) return false;
          return c0 ? c0.apply(this, arguments) : true;
        };
      }
    }
  },
  // 任務卡：保留下來的支線一開始就是完成的，結果照當時的
  wrapQuests() {
    for (const q of Keep85.sides()) {
      if (q._k85) continue;
      q._k85 = true;
      const s0 = q.started, r0 = q.result;
      q.started = function () { return Keep85.has(q.id) || s0.apply(this, arguments); };
      q.result = function () { return Keep85.has(q.id) ? Keep85.res(q.id) : r0.apply(this, arguments); };
      for (const s of q.steps || []) {
        if (typeof s.done !== 'function') continue;
        const d0 = s.done;
        s.done = function () { return Keep85.has(q.id) || d0.apply(this, arguments); };
      }
    }
  },
  // 新的一輪：保留下來的支線不要再跳「劇情已解鎖」「步驟完成」的通知；專屬道具放回去
  prep() {
    const s = Keep85.st();
    if (!s || s.given) return;
    s.given = G.day;
    try {
      const S = Story.st(); S.qOpen = S.qOpen || {}; S.done = S.done || {};
      for (const q of Keep85.sides()) {
        if (!Keep85.has(q.id)) continue;
        if (S.qOpen[q.id] == null) S.qOpen[q.id] = G.day;
        (q.steps || []).forEach((st, i) => { S.done[q.id + ':' + i] = true; });
      }
    } catch (e) { Dbg.err(e); }
    for (const id in s.tools || {}) for (const t of s.tools[id]) { try { State.gainTool(t); } catch (e) { Dbg.err(e); } }
  },
  // ---------- 怪物圖鑑 ----------
  // 樓層裡會一直出現的妖物（夜探遇得到、打得到好幾次的）
  // 三周目的深層和雲海天闕要等 Heaven.sync 才接進 DUNGEONS，這裡直接算進去，每一輪的標準才會一樣
  farmable() {
    const S = new Set(), add = (fl) => { for (const f of (fl || [])) for (const e of ((f && f.enemies) || [])) S.add(Array.isArray(e) ? e[0] : e); };
    for (const a in DUNGEONS) add(DUNGEONS[a].floors);
    if (typeof DEEP !== 'undefined') add(Object.values(DEEP));
    if (typeof YUNQUE !== 'undefined' && YUNQUE) add(YUNQUE.floors);
    return S;
  },
  need(id, farm) { return (ENEMIES[id].boss || !farm.has(id)) ? 1 : BX85_NEED; },
  // v100：圖鑑一項要收的每一格：妖物、異種、頭目的每一種變化（got：收了沒有）
  beastList() {
    const B = G.bestiary || {}, ids = Object.keys(ENEMIES), farm = Keep85.farmable(), out = [];
    for (const id of ids) out.push({ kind: 'mon', id, name: ENEMIES[id].name, got: ((B[id] && B[id].k) || 0) >= Keep85.need(id, farm) });
    if (typeof Elite86 !== 'undefined') for (const id of ids) if (Elite86.isVar(id)) { const e = Elite86.get(id); out.push({ kind: 'elite', id, name: Elite86.name(id), got: !!(e && e.k > 0) }); }
    if (typeof VAR97 !== 'undefined' && VAR97.all) for (const v of VAR97.all()) out.push({ kind: 'var', id: v.id, c: v.c, name: ENEMIES[v.id].name + '・' + v.name, got: VAR97.beaten(v.id, v.c) });
    return out;
  },
  beast() {
    const L = Keep85.beastList();
    return { have: L.filter(x => x.got).length, total: L.length };
  },
  // 頭目打倒過沒有（圖鑑跨輪保留）
  beaten(id) { const e = G.bestiary && G.bestiary[id]; return !!((e && e.k > 0) || (G.dungeon && G.dungeon.bosses && G.dungeon.bosses[id])); },
  // ---------- 最終主線 ----------
  // 年底結算：一個看不清臉的人（拾光）跳出來求救
  callLines() {
    const V = { name: '？？？', look: (typeof LOOKS !== 'undefined' && LOOKS[FINAL_MATE]) || null };
    return [
      ['narr', '大家都睡了以後，你回到大堂，想把櫃檯上的燈吹熄。'],
      ['narr', '燈影裡，櫃檯後面站著一個人。看不清他的臉，只看得到一雙很亮的眼睛。'],
      [V, '……你聽得到我嗎……'],
      [V, '……救救我……'],
      ['narr', '你才眨了一下眼，櫃檯後面就沒有人了，只剩那盞燈還在晃。'],
      ['player', '……是我太累了嗎？'],
    ];
  },
  // 下一輪一月初一：最終主線出現在任務卡上
  unlockLines() {
    return [
      ['narr', '一月初一。你剛掛好招牌，耳邊好像有人輕輕說了一句話。'],
      ['narr', '回頭一看，門口只有風。'],
      ['narr', `【最終主線「${FINAL_NAME}」】「劇情」分頁的主線多了一張任務卡。`],
    ];
  },
  // 三月初一：那個聲音又來了（接原本的求救那一段）
  voiceLines() {
    const L = Final.voiceLines().map(l => l.slice());
    if (L[0] && L[0][0] === 'narr') L[0] = ['narr', '三月初一。你正要開門，那個聲音又來了，這一次聽得清清楚楚。'];
    return L;
  },
  // 最終主線的開啟條件：第二輪起，這一輪年底拿到「客似雲來」（v107 還要客棧六級，作者 2026-12-22 拿掉）
  FINAL_CYCLE: 2,
  finalReady() {
    try { return !!(typeof G !== 'undefined' && G && !G.final && ((typeof Cycle !== 'undefined' && Cycle.n && Cycle.n()) || G.cycle || 1) >= Keep85.FINAL_CYCLE && typeof Saga !== 'undefined' && Saga.route().kind === 'good'); }
    catch (e) { return false; }
  },
  callStage() { return !!(typeof G !== 'undefined' && G && G.final && G.final.stage === 'call' && !G.final.done && !G.final.broken); },
  // 等開場的對話、視窗都結束（回到準備畫面）再播，跟 Final.joinWhenFree 一樣
  whenFree(lines) {
    if (typeof document === 'undefined' || typeof UI === 'undefined' || !UI.dialog) return;
    const busy = () => document.querySelector('#dialog.show') || document.querySelector('#modal.show') || document.querySelector('#overlay.show') || (typeof Game !== 'undefined' && Game.phase !== 'prep');
    let n = 0;
    const tick = () => {
      if (busy()) { if (++n < 1200) setTimeout(tick, 300); return; }
      UI.dialog(lines, () => { try { UI.renderTop(); if (UI.renderPrep) UI.renderPrep(); } catch (e) { Dbg.err(e); } });
    };
    setTimeout(tick, 300);
  },
};

(function () {
  if (typeof QUESTS === 'undefined' || typeof Collect === 'undefined') return;

  // ---------- 支線保留 ----------
  Keep85.wrapEvents();
  Keep85.wrapQuests();
  const sd0 = Layers.below('Collect.sideDone', 'v85keep', Collect);
  Layers.add('Collect.sideDone', 'v85keep', function (q) { if (q && Keep85.has(q.id)) return true; return sd0.apply(this, arguments); }, Collect);

  if (typeof Cycle !== 'undefined' && Cycle.onRecord) {
    // 年底：這一輪做完的支線加進保留名單（以前保留的照舊）
    Cycle.onRecord(function (r) {
      if (!r || !r.carry || typeof G === 'undefined' || !G) return;
      const prev = G.side85 || {};
      const out = { ids: { ...(prev.ids || {}) }, flags: JSON.parse(JSON.stringify(prev.flags || {})), tools: JSON.parse(JSON.stringify(prev.tools || {})) };
      const fl = (G.dungeon && G.dungeon.flags) || {};
      for (const q of Keep85.sides()) {
        if (out.ids[q.id] != null) continue;
        let ok = false, res = null;
        try { ok = sd0.call(Collect, q); } catch (e) { Dbg.err(e); }
        if (!ok) continue;
        try { res = q.result(); } catch (e) { Dbg.err(e); }
        if (KEEP85_FAIL.includes(res)) continue;
        out.ids[q.id] = res == null || res === true ? '完成' : res;
        const K = KEEP85[q.id];
        if (K && K.flags) { const f = {}; for (const k of K.flags) if (fl[k] != null) f[k] = fl[k]; out.flags[q.id] = f; }
        if (K && K.tools) { const t = K.tools.filter(x => (G.tools || []).includes(x)); if (t.length) out.tools[q.id] = t; }
      }
      r.carry.side85 = out;
    }, 'v85keep.js');
    // 繼承畫面：多一列「支線」
    if (typeof Cycle.summaryHTML === 'function') {
      const sm0 = Layers.below('Cycle.summaryHTML', 'v85keep', Cycle);
      Layers.add('Cycle.summaryHTML', 'v85keep', function (rec) {
        const h = sm0.apply(this, arguments), s = rec && rec.carry && rec.carry.side85, n = s && s.ids ? Object.keys(s.ids).length : 0;
        if (typeof h !== 'string' || !n) return h;
        const row = `<div class="ih-row on sum"><b>✓ 支線</b><span class="ih-cost">做完的支線 ${n} 條</span><small>之後每一輪都算完成，劇情不會再發生一次</small></div>`;
        return h.replace(/(<div class="ih-list">[\s\S]*?)(<\/div>\s*<p class="hint">這一輪)/, `$1${row}$2`);
      }, Cycle);
    }
    // 新的一輪：保留名單和結果旗標放回去（道具等第一天早上再放，那時才有裝備欄）
    Cycle.onApply(function (g, rec) {
      const s = rec && rec.carry && rec.carry.side85;
      if (!g || !s) return;
      g.side85 = { ids: { ...(s.ids || {}) }, flags: JSON.parse(JSON.stringify(s.flags || {})), tools: JSON.parse(JSON.stringify(s.tools || {})) };
      const fl = g.dungeon && g.dungeon.flags;
      if (fl) for (const id in g.side85.flags) for (const k in g.side85.flags[id]) if (fl[k] == null) fl[k] = g.side85.flags[id][k];
    }, 'v85keep.js');
  }

  // v128：萬象之卷改成五種圖鑑（achieve.js 的 Collect2、ui-06.js 的 Dex128），這裡原本換掉的 items 和說明文字拿掉
  // 收集冊的頭目：打倒過就算
  const ci0 = Layers.below('Collect.items', 'v85keep', Collect);
  Layers.add('Collect.items', 'v85keep', function () {
    const out = ci0.apply(this, arguments);
    const b = Array.isArray(out) ? out.find(i => i.key === 'boss') : null;
    if (b && typeof BOSS_IDS !== 'undefined') {
      const c3 = typeof C3_BOSSES !== 'undefined' ? C3_BOSSES : [];
      const L = [...new Set(BOSS_IDS)].filter(k => !c3.includes(k));
      b.have = L.filter(Keep85.beaten).length; b.total = L.length;
    }
    return out;
  }, Collect);

  // ---------- 最終主線 ----------
  if (typeof Final === 'undefined') return;
  Final.ready = () => false;   // 收齊之後不再隔天就開始：年底拾光求救，下一輪才開始（下面的 beginDay、ending）
  const hn0 = Layers.below('Final.haunt', 'v85keep', Final);
  Layers.add('Final.haunt', 'v85keep', function () { if (Keep85.callStage()) return false; return hn0.apply(this, arguments); }, Final);
  // v128：萬象之卷慶祝視窗的字改在 story-04.js 原本那一句（五種圖鑑），原本換字的那一層拿掉

  const install = () => {
    if (Keep85._on || typeof Game === 'undefined' || !Game || typeof Game.beginDay !== 'function' || typeof Game.ending !== 'function') return;
    Keep85._on = true;
    Keep85.wrapEvents();   // 載入時才加進來的事件

    // 任務卡：等待中的那一段只看得到第一步
    const fs0 = Layers.below('Final.steps', 'v85keep', Final);
    Layers.add('Final.steps', 'v85keep', function () {
      const L = fs0.apply(this, arguments);
      if (!Keep85.callStage() || !Array.isArray(L) || !L.length) return L;
      return L.map((s, i) => i === 0 ? { ...s, t: '年底聽到的求救聲', d: false, h: '照常營業吧。那個聲音也許還會再出現。', vis: true } : { ...s, t: '？？？', d: false, h: '', vis: false });
    }, Final);

    // 每天早上：萬象之卷收齊的慶祝視窗；最終主線等待中的一月初一、三月初一
    const bd0 = Layers.below('Game.beginDay', 'v85keep', Game);
    Layers.add('Game.beginDay', 'v85keep', function () {
      const self = this, a = arguments, go = () => bd0.apply(self, a);
      try {
        if (typeof G !== 'undefined' && G) {
          Keep85.prep();
          // v128：萬象之卷改成累計所有周目的圖鑑，慶祝過一次就記在 G.dex128.cele（跟著周目帶走），之後每一輪不再跳
          if (!G.final && !(G.c85 && G.c85.cele != null) && !(G.dex128 && G.dex128.cele) && typeof Collect2 !== 'undefined' && Collect2.done()) {
            G.c85 = { cele: G.day };
            G.dex128 = G.dex128 || {}; G.dex128.cele = G.day;
            if (typeof UI !== 'undefined' && UI.modal) return UI.modal(Final.celebrateHTML(), [{ text: '確定', cls: 'primary', fn: go }], { noClose: true });
          }
          const F = G.final;
          if (Keep85.callStage()) {
            if (F.carried && !F.told) { F.told = true; F.day = G.day; const out = go(); Keep85.whenFree(Keep85.unlockLines()); return out; }
            if (G.day >= SD(3, 1)) {
              F.stage = 'echo'; F.day = G.day; F.seen = false; F.told = true;
              Final.gh.next = 10;
              Final.sync();
              self.dawn();
              return UI.dialog(Keep85.voiceLines(), go);
            }
          }
        }
      } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      return go();
    }, Game);

    // 年底結算：第二輪起拿到客似雲來的這一輪（v107 以前是收齊萬象之卷），結局對話的最後拾光跳出來求救；最終主線記成「等待中」帶到下一輪
    const ge0 = Layers.below('Game.ending', 'v85keep', Game);
    Layers.add('Game.ending', 'v85keep', function () {
      let add = null;
      try {
        if (Keep85.finalReady()) {
          G.final = { stage: 'call', day: G.day, keys: {}, clues: {}, q: [] };   // 通關紀錄在 ending 裡面寫，要先放好
          add = Keep85.callLines();
        }
      } catch (e) { if (typeof console !== 'undefined') console.error(e); }
      if (!add || typeof UI === 'undefined' || typeof UI.dialog !== 'function') return ge0.apply(this, arguments);
      const d0 = UI.dialog;
      UI.dialog = function (lines, cb) { UI.dialog = d0; return d0.call(this, [...(lines || []), ...add], cb); };
      try { return ge0.apply(this, arguments); }
      finally { if (UI.dialog !== d0) UI.dialog = d0; }
    }, Game);
  };
  // 要包在 v30final、v52saga 的 beginDay 外面（它們在 load 時才包），所以也等 load
  if (typeof window !== 'undefined' && window.addEventListener) Boot.onLoad(install);
  else install();
})();
