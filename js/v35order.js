// ============================================================
//  v35：事件的前後順序
//   羈絆事件、專屬任務、心意事件的台詞，要跟玩家已經做過的事對得上。
//   ・BOND_EVENTS[id][i].alt、MATE_QUESTS 步驟的 alt、ROMANCE[id].askAlt／yesAlt／noAlt／familyAlt、MATE_QUESTS[id].holdAlt：
//       [{ when: () => 條件, lines: [...] }, ...]，第一個成立的取代原本的 lines
//     （Order35.bond／step／romance／hold 是加 alt 的捷徑）
//   ・Order35.topic(id, i, [{ when, say?, opts? }])：三選一閒聊的話題，條件成立時換掉 say／opts
//   ・Order35.day(劇情 id, (lines) => 新 lines)：固定天數劇情（STORY_DAYS）播出前再改一次
//   ・Order35.heartEnd(id, (lines, r) => 新 lines)：好感結局
//   ・Order35.epi(id, (tier, text) => 新文字)：後日談跟著實際發生的事改寫
// ============================================================
const Order35 = {
  lines(o) {
    if (!o) return [];
    for (const a of o.alt || []) { try { if (a.when()) return a.lines; } catch (e) { } }
    return typeof o.lines === 'function' ? o.lines() : o.lines;
  },
  f(k) { return !!(typeof G !== 'undefined' && G && G.dungeon && G.dungeon.flags && G.dungeon.flags[k]); },
  bond(id, i, alts) { const ev = BOND_EVENTS[id] && BOND_EVENTS[id][i]; if (ev) ev.alt = (ev.alt || []).concat(alts); },
  step(id, i, alts) { const q = typeof MATE_QUESTS !== 'undefined' && MATE_QUESTS[id], s = q && q.steps && q.steps[i]; if (s) s.alt = (s.alt || []).concat(alts); },
  romance(id, key, alts) { const R = typeof ROMANCE !== 'undefined' && ROMANCE[id]; if (R) R[key + 'Alt'] = (R[key + 'Alt'] || []).concat(alts); },
  hold(id, alts) { const q = typeof MATE_QUESTS !== 'undefined' && MATE_QUESTS[id]; if (q) q.holdAlt = (q.holdAlt || []).concat(alts); },
  topic(id, i, alts) {
    const T = (typeof CHAT_TOPICS_A !== 'undefined' && CHAT_TOPICS_A[id]) || (typeof CHAT_TOPICS_B !== 'undefined' && CHAT_TOPICS_B[id]), t = T && T[i];
    if (t) t.alt = (t.alt || []).concat(alts);
  },
  day(id, fn) {
    const d = typeof STORY_DAYS !== 'undefined' && STORY_DAYS.find(x => x.id === id);
    if (!d) return;
    const l0 = d.lines;
    d.lines = function () { const L = l0.apply(this, arguments); try { return fn(L) || L; } catch (e) { return L; } };
  },
  heartEnd(cid, fn) {
    const e = typeof ENDINGS !== 'undefined' && ENDINGS.find(x => x.id === 'h_' + cid);
    if (!e) return;
    const l0 = e.lines;
    e.lines = function (r) { const L = l0.apply(this, arguments); try { return fn(L, r) || L; } catch (x) { return L; } };
  },
  EPI: {},
  epi(id, fn) { (Order35.EPI[id] = Order35.EPI[id] || []).push(fn); },
};

// ---------- 姜鐵兒：天外隕鐵可能在第一次羈絆事件之前就找到了 ----------
Order35.bond('tie', 0, [
  { when: () => Order35.f('meteorTaken') && G.tools.includes('meteorknife'), lines: [
    ['narr', '後院傳來叮叮噹噹的聲響。姜鐵兒架起了小火爐，正在敲打一塊鐵胚。'],
    ['tie', '少掌櫃，吵到你了？我睡不著，手癢。'],
    ['tie', '我爹是鑄劍師，打了一輩子劍，最後那把卻沒能打完。他說，缺的就是一塊天外隕鐵。'],
    ['tie', '結果隕鐵一到手，我高興過頭，當場打成了菜刀。'],
    ['player', '菜刀也好，天天都用得上。'],
    ['tie', '嘿嘿，我也這麼想。……反正我爹那把劍，好像也不是多一塊鐵就打得成的。'],
  ] },
  { when: () => Order35.f('meteorTaken'), lines: [
    ['narr', '後院傳來叮叮噹噹的聲響。姜鐵兒架起了小火爐，正在敲打一塊鐵胚。'],
    ['tie', '少掌櫃，吵到你了？我睡不著，手癢。'],
    ['tie', '我爹是鑄劍師，打了一輩子劍，最後那把卻沒能打完。他說，缺的就是一塊天外隕鐵。'],
    ['tie', '你從礦坑撬回來的那塊，我偷偷摸過了。是真的隕鐵。'],
    ['player', '那就拿去用吧。'],
    ['tie', '……先不要。我還沒想好，我爹那把劍到底缺的是什麼。'],
  ] },
]);
Order35.epi('tie', (tier, text) => {
  const met = Order35.f('meteorTaken'), knife = met && G.tools.includes('meteorknife');
  const sword = typeof MateQuest !== 'undefined' && MateQuest.n('tie') >= 4;   // 無鋒劍已經掛上大堂
  if (tier === '疏遠') return sword ? '姜鐵兒回了鑄劍山莊。父親那把無鋒劍，她留在了雲來客棧的大堂。'
    : met ? '姜鐵兒回了鑄劍山莊。隕鐵是找到了，父親那把劍，她還是沒能打完。' : text;
  if (tier === '戀人') return !met ? text.replace('一對隕鐵戒指', '一對鐵戒指') : knife ? text.replace('打了一對隕鐵戒指', '用打菜刀剩下的隕鐵，打了一對戒指') : text;
  if (!met || knife) return text.replace('終於用隕鐵打出了', '終於打出了');
  return text;
});

// ---------- 陸小七：師兄師姐的事，專屬支線第一步已經說過了 ----------
Order35.bond('xiaoqi', 2, [
  { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('xiaoqi') >= 1, lines: [
    ['xiaoqi', '少掌櫃，六個師兄師姐的事，我跟你說過了吧。'],
    ['xiaoqi', '他們全跑了，只有我留下來。我一直以為，留下來的人就得一個人。'],
    ['xiaoqi', '……現在不是了。'],
    ['narr', '他從袖子裡變出一朵紙花，塞進你手裡，然後一溜煙跑掉了。']] },
]);
// ---------- 陸小七：第七枚銅板還沒刻好之前，結拜用的是一枚新銅板 ----------
(function () {
  const R = typeof ROMANCE !== 'undefined' && ROMANCE.xiaoqi;
  if (!R || !Array.isArray(R.family) || !R.family.length) return;
  Order35.romance('xiaoqi', 'family', [
    { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('xiaoqi') < 3,
      lines: [['narr', '陸小七把六枚銅板排成一排，又摸出一枚新的，難得沒有嘻皮笑臉。']].concat(R.family.slice(1).map(l => [...l])) },
  ]);
})();
// ---------- 槐伯：小桃樹結過果之後，就不是「第一朵花」了 ----------
Order35.bond('laohuai', 2, [
  { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('laohuai') >= 3, lines: [
    ['narr', '後院那棵小桃樹，枝頭又綴滿了花苞。'],
    ['laohuai', '又要開了……結過一回果，它就認得這塊地了。'],
    ['laohuai', '老頭子這把年紀，本來以為不會再種出什麼了。'],
    ['laohuai', '往後每年開花，你們都要記得，這是雲來客棧的樹。'],
    ['narr', '槐伯在樹下擺了一個蜂箱。從此，客棧的後院每天都有蜜蜂嗡嗡地飛。']] },
]);
// ---------- 顧曲：呂布、孫婆婆不一定在客棧 ----------
Order35.step('guqu', 1, [
  { when: () => !(G.companions.lubu && G.companions.sunpo), lines: [
    ['narr', '顧曲閉著眼坐在大堂角落，手指在桌面上輕輕點著。'],
    ['guqu', '少掌櫃，你聽。灶上的鍋鏟是四拍子，跑堂的腳步是亂拍子，算盤永遠搶半拍。'],
    ['guqu', '可是合在一起，一點都不亂。'],
    ['guqu', '瑤闕的曲子每一個音都不能錯，錯一個，晚霞的顏色就不對。'],
    ['guqu', '這裡的每一天都在「彈錯」。湯灑了、帳算錯了、客人吵架了——'],
    ['guqu', '然後到了打烊，你們還是會坐下來一起吃飯。'],
    ['guqu', '原來曲子彈錯了，是可以接著往下彈的。']] },
]);
// ---------- 莫回：阿牛不一定在客棧 ----------
Order35.topic('mohui', 2, [
  { when: () => !G.companions.aniu,
    say: [['mohui', '我今天練習走路不回頭。'], ['mohui', '撞了三次門柱、一次櫃檯。']],
    opts: [
      { t: '明天我走前面，你跟著我走。', aff: 3, re: [['mohui', '好。'], ['mohui', '那你走慢一點，我才剛學。']] },
      { t: '櫃檯沒事吧？', aff: 1, re: [['mohui', '櫃檯沒事。我的額頭有事。'], ['mohui', '……不過我忍住了，沒回頭看它。']] },
      { t: '鏡子學走路，本來就不像話。', aff: -3, re: [['mohui', '……'], ['mohui', '說得也是。那我回櫃檯後面掛著好了。']] },
    ] },
]);

// ====== fork D：燕無歸、謝夫、呂布、瑤光、甜姑、海老大、慧明、血手、季冬／最終主線 ======
(function () {
  const swap = (L, from, to) => L.map(l => (l[1] === from ? [l[0], to] : l));
  const bondsOf = (id) => ((G.companions[id] || {}).bonds || 0);
  const recalled = (id) => typeof Rival29 !== 'undefined' && Rival29.recalled(id);
  const snow = () => G.weather === 'snow';

  // ---------- 燕無歸：呂布是二周目才有的夥伴，一周目就可能聽到「你那個呂布」 ----------
  const yb1 = BOND_EVENTS.yan && BOND_EVENTS.yan[1];
  if (yb1) Order35.bond('yan', 1, [{ when: () => !G.companions.lubu,
    lines: swap(yb1.lines, '跑堂也是一樣。……你那個呂布，就是太快，才老是撞翻桌子。', '跑堂也是一樣。光求快，盤子就容易翻。') }]);

  // ---------- 燕無歸：初雪的茶、心意事件不一定碰上下雪天 ----------
  Order35.day('h_yan_tea', L => snow() ? L : L.map(l => (l[0] === 'narr' && l[1].startsWith('初雪的早上。') ? ['narr', l[1].replace('初雪的早上。', '這天早上。')] : l)));
  const HA = typeof HEART_ASK !== 'undefined' && HEART_ASK.yan;
  if (HA) {
    let ask0 = HA.ask, yes0 = HA.yes;
    Object.defineProperty(HA, 'ask', { configurable: true, enumerable: true, set(v) { ask0 = v; },
      get() { return snow() ? ask0 : swap(ask0, '下雪的夜裡，燕無歸在後院泡了一壺茶。是那天剩下的雲頂仙茶。', '夜裡，燕無歸在後院泡了一壺茶。是那天剩下的雲頂仙茶。'); } });
    Object.defineProperty(HA, 'yes', { configurable: true, enumerable: true, set(v) { yes0 = v; },
      get() { return snow() ? yes0 : swap(yes0, '雪落在兩隻茶杯裡，很快就化了。', '兩隻茶杯裡的茶，冒著一樣的熱氣。'); } });
  }

  // ---------- 瑤光：投宿那晚不一定下雪；金鈴不在客棧時換阿蓮開口 ----------
  Order35.day('legend_yaoguang', L => snow() ? L : L.map(l => (l[0] === 'narr' && l[1].startsWith('下雪的夜裡，') ? ['narr', l[1].replace('下雪的夜裡，', '夜裡，')] : l)));
  const yg2 = BOND_EVENTS.yaoguang && BOND_EVENTS.yaoguang[2];
  if (yg2) Order35.bond('yaoguang', 2, [{ when: () => !G.companions.jinling,
    lines: yg2.lines.map(l => (l[0] === 'jinling' ? ['lian', '……這擺盤，我連想都沒想過。'] : l)) }]);

  // ---------- 謝夫：支線裡已經把「家人」登錄為雲來客棧全員 ----------
  const xf = ROMANCE.xiefu && ROMANCE.xiefu.family;
  if (xf) Order35.romance('xiefu', 'family', [{ when: () => MateQuest.n('xiefu') >= 3,
    lines: xf.map(l => (l[1].startsWith('謝夫發現心核裡還有一格是空的') ? ['xiefu', '「家人」那一格，登錄的是雲來客棧全員。可是謝夫發現，排在第一個的名字，一直是少掌櫃。這樣登錄，正確嗎？'] : l)) }]);

  // ---------- 甜姑：二周目起自己找上門的那一輪，沒有踢館過 ----------
  const tq = MATE_QUESTS.tiangu && MATE_QUESTS.tiangu.steps;
  if (tq && tq[2]) Order35.step('tiangu', 2, [{ when: () => recalled('tiangu'),
    lines: swap(tq[2].lines, '少掌櫃，我跟你說個祕密。踢館那天，我是故意挑你們的。', '少掌櫃，我跟你說個祕密。那天晚上我說是腳自己拐過來的——其實我出門的時候，是想找人踢館。') }]);
  if (tq && tq[4]) Order35.step('tiangu', 4, [{ when: () => recalled('tiangu'),
    lines: swap(tq[4].lines, '六場了。我當初輸給你們的時候，以為只是運氣。', '六場了。我一直在想，要是當初我也上門踢館，能不能贏。') }]);

  // ---------- 海老大：自己找上門的那一輪沒比過武；信寄出之後的支線；結拜時還沒聽過礁門 ----------
  const hb1 = BOND_EVENTS.hailao && BOND_EVENTS.hailao[1];
  if (hb1) Order35.bond('hailao', 1, [{ when: () => recalled('hailao'),
    lines: swap(hb1.lines, '可我後來打著打著，就只為了贏。直到輸給你們那天，我才想起他的話。', '可我後來打著打著，就只為了贏。直到走進你們這扇門，我才想起他的話。') }]);
  const hq = MATE_QUESTS.hailao && MATE_QUESTS.hailao.steps;
  if (hq && hq[1]) Order35.step('hailao', 1, [{ when: () => recalled('hailao'),
    lines: swap(hq[1].lines, '我上岸，不是因為比武輸給你們。', '我說一覺醒來就站在山腳下。可我不回船上，是有原因的。') }]);
  if (hq && hq[2]) Order35.step('hailao', 2, [{ when: () => bondsOf('hailao') >= 3,
    lines: swap(hq[2].lines, '……回去告訴大副：老子再學半年。學會了怎麼當個「不闖礁門也不丟臉」的老大，就回去。', '……回去告訴大副：舵，他先替老子握著。等老子學會怎麼當個「不闖礁門也不丟臉」的老大，再說。') }]);
  const hf = ROMANCE.hailao && ROMANCE.hailao.family;
  if (hf) {
    const f1 = swap(hf, '少掌櫃，老子艙房裡掛著七塊木牌，你見過。', '少掌櫃，老子艙房裡掛著七塊木牌。');
    Order35.romance('hailao', 'family', [
      { when: () => MateQuest.n('hailao') < 1, lines: f1.map(l => (l[1].startsWith('礁門那一回，') ? [l[0], l[1].replace('礁門那一回，', '十二年前闖礁門，')] : l)) },
      { when: () => MateQuest.n('hailao') < 3, lines: f1 },
    ]);
  }

  // ---------- 慧明禪師：不一定在臘八；身世在羈絆與支線各說一次 ----------
  const hm = BOND_EVENTS.huiming;
  if (hm && hm[1]) Order35.bond('huiming', 1, [{ when: () => MateQuest.n('huiming') >= 2,
    lines: swap(swap(swap(hm[1].lines,
      '貧僧出家前，俗家姓屠。家父是鎮上的屠戶，燒得一手好肉。', '家父燒的肉，就是這個顏色。醬多糖少，肥的那一面朝上。'),
      '七歲那年鬧饑荒，他把最後一塊肉燒了給我，自己喝湯。隔年他走了，我進了寺門。', '那年他把肉都給了我，自己喝湯。隔年他走了，我進了寺門。'),
      '貧僧做了三十年的素肉，想找回的，就是那一塊的味道。', '貧僧做的素肉，像的很多。可是聞著這一碗，貧僧還是想起他。') }]);
  if (hm && hm[2]) Order35.bond('huiming', 2, [{ when: () => !(State.month() === 12 && State.dom() === 8),
    lines: hm[2].lines.map((l, i) => (i === 0 ? ['narr', l[1].replace('臘八那天，', '這天，')] : l)) }]);
  const hmq = MATE_QUESTS.huiming && MATE_QUESTS.huiming.steps;
  if (hmq && hmq[1]) Order35.step('huiming', 1, [{ when: () => bondsOf('huiming') >= 2,
    lines: swap(swap(hmq[1].lines,
      '鬧饑荒那年，他把最後一塊肉燒給了貧僧。那是貧僧這輩子最後一口葷。', '那年他燒給貧僧的最後一塊，就是這道菜。那是貧僧這輩子最後一口葷。'),
      '所以禪師一直在找那個味道。', '這一盤，找到了嗎？') }]);

  // ---------- 血手廚魔：教主的「好吃」可能先由食盒帶回來；不一定在除夕前 ----------
  const xs2 = BOND_EVENTS.xueshou && BOND_EVENTS.xueshou[2];
  if (xs2) {
    const mk = (date, met) => {
      let L = xs2.lines;
      if (date) L = L.map((l, i) => (i === 0 ? ['narr', l[1].replace('除夕前，', '這天，')] : l));
      if (met) L = swap(L, '二十年。本座離開了，他才肯寫這兩個字。', '上回寫在字條上。這回，他自己來了。');
      return L;
    };
    const late = () => State.month() !== 12, met = () => MateQuest.n('xueshou') >= 4;
    Order35.bond('xueshou', 2, [
      { when: () => late() && met(), lines: mk(true, true) },
      { when: () => met(), lines: mk(false, true) },
      { when: () => late(), lines: mk(true, false) },
    ]);
  }
  const xq = MATE_QUESTS.xueshou && MATE_QUESTS.xueshou.steps;
  if (xq && xq[2]) Order35.step('xueshou', 2, [{ when: () => bondsOf('xueshou') >= 3,
    lines: swap(xq[2].lines, '替本座帶一句話給教主——「好不好吃，說一聲。不說，下次沒有。」', '替本座帶一句話給教主——「想吃，自己來。不來，下次沒有。」') }]);
  Order35.epi('xueshou', (tier, text) => (bondsOf('xueshou') < 3 && MateQuest.n('xueshou') < 4 ? text.replace('碗底壓著同樣的兩個字', '碗底壓著一張紙條：「好吃。」') : text));

  // ---------- 季冬：公休會把踢館往後挪一天；不一定下雪 ----------
  if (typeof STORY !== 'undefined' && STORY.finalDuel) {
    let fd0 = STORY.finalDuel;
    Object.defineProperty(STORY, 'finalDuel', { configurable: true, enumerable: true, set(v) { fd0 = v; },
      get() {
        try {
          let s = fd0[0][1].replace('十二月初九', State.dateStr());
          if (!snow()) s = s.replace('一大早就下起了雪。', '一大早，北風颳得緊。').replace('踏雪而來', '迎著風走來');
          return [['narr', s], ...fd0.slice(1)];
        } catch (e) { return fd0; }
      } });
  }

  // ---------- 最終主線：真結局不一定在十二月初十打完 ----------
  if (typeof Final !== 'undefined' && Final.endLines) {
    const el0 = Final.endLines;
    Final.endLines = function () {
      const L0 = el0.apply(this, arguments), L = Array.isArray(L0) ? L0.slice() : L0;
      try {
        if (State.month() === 12 && State.dom() === DAYS_PER_MONTH) return L;
        const i = L.findIndex(l => l[0] === 'narr' && l[1] === '回到客棧已經是深夜。沒有人去睡。所有人擠在大堂裡，盯著櫃檯上那只更漏。');
        if (i >= 0) L.splice(i, 1, ['narr', '剩下的日子，客棧照常開門。誰也沒有提沙漏的事，可是每個人都在數日子。'], ['narr', '最後一夜，沒有人去睡。所有人擠在大堂裡，盯著櫃檯上那只更漏。']);
      } catch (e) { }
      return L;
    };
  }
})();

// ---------- 艾山：好感 90 那次駝隊已經走了，送別宴改成駝隊回程路過 ----------
Order35.step('aishan', 4, [
  { when: () => Story.bonds('aishan') >= 3, lines: [
    ['aishan', '掌櫃的！當年那支駝隊從西邊回來了，在鎮上只歇一晚。今晚烤一隻羊，給兄弟們送行！'],
    ['narr', '後院的炭火燒到半夜。駝隊的人一邊吃一邊唱，唱到第三段，所有人都跟著艾山的調子走。'],
    ['aishan', '頭駝的鈴，他們留給我了。說是掛在哪裡，哪裡就是家。'],
    ['aishan', '那就掛在灶房門口吧！']] },
]);
// ---------- 鐵山：黑風口那天的事，專屬支線第三步才說得出口 ----------
(function () {
  const R = typeof ROMANCE !== 'undefined' && ROMANCE.shan;
  if (!R || !Array.isArray(R.family) || R.family.length < 4) return;
  Order35.romance('shan', 'family', [
    { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('shan') < 3,
      lines: R.family.map((l, i) => i === 2 ? ['shan', '那一趟的事，我到現在還說不出口。只說一句：他家裡還有嫂子，還有個剛會走路的娃。'] : [...l]) },
  ]);
})();
// ---------- 青苗：還沒聽清楚桃兒的話之前，不會說自己是那個願望 ----------
(function () {
  const R = typeof ROMANCE !== 'undefined' && ROMANCE.miao;
  if (!R || !Array.isArray(R.family) || R.family.length < 6) return;
  Order35.romance('miao', 'family', [
    { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('miao') < 4,
      lines: R.family.map((l, i) => i === 3 ? ['miao', '可是我不會。我是樹變的，不會長大——我永遠就是這麼高，心也是這麼大。「喜歡一個人」的那種喜歡，我裝不下，也學不會。']
        : i === 4 ? ['miao', '可是「家人」我懂！我在這裡看了三百年：有人一起吃飯，就是家人。'] : [...l]) },
  ]);
})();

// ---------- 接上：心意事件、知己台詞、三選一話題、後日談 ----------
(function () {
  if (typeof Story === 'undefined') return;
  // 心意事件：ask／yes／no／family 有 alt 的，改成每次讀取時才挑（原本的台詞另存一份，讓性別標記照常替換）
  if (typeof ROMANCE !== 'undefined') for (const id in ROMANCE) {
    const R = ROMANCE[id];
    for (const k of ['ask', 'yes', 'no', 'family']) {
      if (!R || !R[k + 'Alt'] || !R[k]) continue;
      const ok = '_' + k + '0';
      R[ok] = R[k];
      Object.defineProperty(R, k, { configurable: true, enumerable: false, get() { return Order35.lines({ lines: R[ok], alt: R[k + 'Alt'] }); }, set(v) { R[ok] = v; } });
    }
  }
  // 專屬支線沒走完時的知己台詞
  if (typeof MATE_QUESTS !== 'undefined') for (const id in MATE_QUESTS) {
    const q = MATE_QUESTS[id];
    if (!q || !q.holdAlt || !q.hold) continue;
    q._hold0 = q.hold;
    Object.defineProperty(q, 'hold', { configurable: true, enumerable: false, get() { return Order35.lines({ lines: q._hold0, alt: q.holdAlt }); }, set(v) { q._hold0 = v; } });
  }
  // 三選一閒聊
  if (typeof Chat32 !== 'undefined' && Chat32.pick) {
    const pk0 = Chat32.pick;
    Chat32.pick = function () {
      const tp = pk0.apply(this, arguments);
      for (const a of (tp && tp.alt) || []) { try { if (a.when()) return Object.assign({}, tp, a); } catch (e) { } }
      return tp;
    };
  }
  if (Story.epilogue) {
    const ep0 = Story.epilogue;
    Story.epilogue = function (id) {
      const out = ep0.apply(this, arguments);
      const fs = Order35.EPI[id];
      if (out && out.text && fs) for (const fn of fs) { try { out.text = fn(out.tier, out.text); } catch (e) { } }
      return out;
    };
  }
})();
if (typeof GenderText !== 'undefined') GenderText.store = null;
