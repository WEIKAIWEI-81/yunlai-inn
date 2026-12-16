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
  guqu: { '破陣樂': 2 }, hongxiao: { '劍器舞': 2 }, xiaoqi: { '滿堂喝采': 2 }, qiushui: { '看水色': 2 }, laohuai: { '老樹結果': 2 },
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
  },
  tiangu: {
    1: [['tiangu', '對了對了，這碗少放糖的桂花糖水，下次出門帶上我，我也裝一壺帶著。'],
      ['tiangu', '誰受了傷就先喝一碗，喝完就有力氣了。這可是少掌櫃挑過的甜度喔！']],
  },
  huiming: {
    1: [['huiming', '施主夜裡帶人進山，回來的時候常常有人中了毒，臉色發青。'],
      ['huiming', '貧僧想了想，熬一缽清湯，不放蔥蒜，也不放肉。喝下去，身上那些不乾淨的東西就散了。'],
      ['huiming', '這一缽湯，豆腐不用去像別的東西，它就是一碗湯。']],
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
    2: [['mohui', '那位掌櫃還教過我一件事。鏡子照人，會把人藏起來的地方照出來。'],
      ['mohui', '妖物也一樣。我用鏡子照一照，就看得到牠哪裡最軟。……以後進山，讓我替你們照路。']],
  },
  hailao: {
    2: [['hailao', '老船長還教過我一招，叫翻江倒海。整條船被海妖圍住的時候，一拳打下去，浪頭會把牠們全掀開。'],
      ['hailao', '我好多年沒用了，因為只想著贏的時候，這一招用不出來。現在應該用得出來了。']],
  },
  zhongwan: {
    2: [['zhongwan', '少掌櫃，以後夜裡進山帶上我，我替大家報一聲平安。'],
      ['zhongwan', '鈴聲一響，大家就會想起客棧裡還有人在等。想起來了，就會想著要平平安安走回去。']],
  },
  guqu: {
    2: [['guqu', '既然明天要一起看，今晚你們就得平平安安回來。'],
      ['guqu', '我在天上只彈過留住黃昏的曲子。人間打仗用的曲子，我前幾天學了一首，叫破陣樂。下回帶我去，我彈給那些妖物聽。']],
  },
  hongxiao: {
    2: [['hongxiao', '我娘還教過我一支劍器舞，是從前在軍營裡跳給士兵看的。士兵看完，上陣都不怕了。'],
      ['hongxiao', '你們夜裡進山的時候帶我去吧，我跳給你們看。']],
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
  },
  shiguang: {
    2: [['shiguang', '還有一件事。迴廊裡撿到的時光，我一直收在身上，沒有給過任何人。'],
      ['shiguang', '你們受了傷，我可以借一點昨天給你們，傷口會回到還沒受傷的時候。……這件事，我也要記下來。']],
  },
  yan: {
    3: [['yan', '那一年我替他守茶攤，悟出了一劍。沒有名字，因為只出一劍，用不著名字。'],
      ['yan', '三百年來，我沒有對誰用過。這間客棧要是有人來犯，我就用那一劍。']],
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
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(() => Bond76.apply(), 30));
  // 事件結尾接上這次加的對話（替代版本的台詞也一樣接）
  if (typeof Order35 !== 'undefined') {
    const l0 = Order35.lines;
    Order35.lines = function (o) {
      const L = l0.apply(this, arguments);
      return o && o.add76 ? (L || []).concat(o.add76) : L;
    };
  }
  // 羈絆事件一結束就看看有沒有學會新招式（跳出習得新招式的卡片），不用等到打烊
  if (typeof UI !== 'undefined' && UI.checkBond) {
    const cb0 = UI.checkBond;
    UI.checkBond = function (id, after) {
      return cb0.call(this, id, function () {
        try { if (typeof Skills !== 'undefined' && G && G.skSeen && G.skSeen[id]) Skills.fresh(id); } catch (e) { }
        return after && after.apply(this, arguments);
      });
    };
  }
  // 舊存檔已經學會的招式，條件改了也不會忘
  if (typeof Skills !== 'undefined') {
    const ok0 = Skills.ok;
    Skills.ok = function (id, s) {
      try {
        if (s && id !== 'player' && Bond76.keep.has(id + '|' + s.name) && G && G.companions && G.companions[id]
          && G.skSeen && Array.isArray(G.skSeen[id]) && G.skSeen[id].includes(s.name)) return true;
      } catch (e) { }
      return ok0.apply(this, arguments);
    };
  }
})();
