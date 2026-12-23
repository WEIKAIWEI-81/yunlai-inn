// 劇情第 5 包：原本的 3 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v35order、v39hint、v42aff

;
// ===== [v35order.js] 依事件先後替換台詞 =====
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
    for (const a of o.alt || []) { try { if (a.when()) return a.lines; } catch (e) { Dbg.err(e); } }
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
  // v138：姜鐵兒自己把隕鐵帶回來的那一晚，菜刀還沒打好，她正在後院打（台詞照這一段）
  { when: () => Order35.f('meteorTaken') && (G.tools.includes('meteorknife') || !!Order35.f('meteorTie')), lines: [
    ['narr', '後院傳來叮叮噹噹的聲響。姜鐵兒架起了小火爐，正在敲打一塊鐵胚。'],
    ['tie', '少掌櫃，吵到你了？我睡不著，手癢。'],
    ['tie', '我爹是鑄劍師，他打了一輩子的劍，最後那一把卻沒能打完。他說，還缺一塊天外隕鐵。'],
    ['tie', '結果隕鐵一到手，我盯著它看了大半夜，反倒不敢隨便下錘鑄劍，只切了塊邊角料先打了把菜刀試試火候。'],
    ['player', '菜刀也好，天天都用得上。'],
    ['tie', '嘿嘿，我也這麼想。……反正我爹那把劍，好像也不是多一塊鐵就打得成的。'],
  ] },
  { when: () => Order35.f('meteorTaken'), lines: [
    ['narr', '後院傳來叮叮噹噹的聲響。姜鐵兒架起了小火爐，正在敲打一塊鐵胚。'],
    ['tie', '少掌櫃，吵到你了？我睡不著，手癢。'],
    ['tie', '我爹是鑄劍師，他打了一輩子的劍，最後那一把卻沒能打完。他說，還缺一塊天外隕鐵。'],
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
    ['narr', '後院那棵小桃樹，枝頭又長滿了花苞。'],
    ['laohuai', '又要開了……結過一回果，它就認得這塊地了。'],
    ['laohuai', '老頭子這把年紀，本來以為不會再種出什麼了。'],
    ['laohuai', '往後每年開花，你們都要記得，這是雲來客棧的樹。'],
    ['narr', '槐伯在樹下擺了一個蜂箱。從此，客棧的後院每天都有蜜蜂嗡嗡地飛。']] },
]);
// ---------- 顧曲：呂布、孫婆婆不一定在客棧 ----------
Order35.step('guqu', 1, [
  { when: () => !(G.companions.lubu && G.companions.sunpo), lines: [
    ['narr', '顧曲閉著眼坐在大堂角落，手指在桌面上輕輕點著，眉頭一下皺一下鬆。'],
    ['guqu', '少掌櫃，你聽。灶上的鍋鏟是工整的四拍子，算盤永遠搶半拍，至於跑堂的腳步，根本沒在拍子上，偶爾還會配上一聲瓷盤落地的定音鼓。'],
    ['guqu', '奇了，合在一起，倒一點都不亂。'],
    ['guqu', '瑤闕的曲子每一個音都不能錯。只要錯一個，晚霞的顏色就不對了。'],
    ['guqu', '這裡的每一天都在「彈錯」。湯灑了、帳算錯了、客人吵架了——'],
    ['guqu', '可是到了打烊，你們還是會坐下來一起吃飯。'],
    ['guqu', '原來曲子彈錯了，是可以接著往下彈的。']] },
]);
// ---------- 莫回：阿牛不一定在客棧 ----------
Order35.topic('mohui', 2, [
  { when: () => !G.companions.aniu,
    say: [['mohui', '我今天練習走路不回頭。'], ['mohui', '撞了三次門柱、一次櫃檯。']],
    opts: [
      { t: '明天我走前面，你跟著我走。', aff: 3, re: [['mohui', '好。'], ['mohui', '那你走慢一點，我才剛學。']] },
      { t: '櫃檯沒事吧？', aff: 1, re: [['mohui', '櫃檯沒事。我的額頭有事。'], ['mohui', '……不過我忍住了，沒回頭看它。']] },
      { t: '撞成這樣，還是站著別動比較好。', aff: -3, re: [['mohui', '我掛在牆上幾百年，都沒有動過。'], ['mohui', '……好不容易才下來走，讓我再撞幾次吧。']] },
    ] },
]);

// ====== fork D：劍無歸、謝夫、呂布、瑤光、甜姑、海老大、慧明、血手、季冬／最終主線 ======
(function () {
  const swap = (L, from, to) => L.map(l => (l[1] === from ? [l[0], to] : l));
  const bondsOf = (id) => ((G.companions[id] || {}).bonds || 0);
  const recalled = (id) => typeof Rival29 !== 'undefined' && Rival29.recalled(id);
  const snow = () => G.weather === 'snow';

  // （劍無歸羈絆二：原文改寫後已經不提呂布，不用再換）

  // ---------- 劍無歸：初雪的茶、心意事件不一定碰上下雪天 ----------
  Order35.day('h_yan_tea', L => snow() ? L : L.map(l => (l[0] === 'narr' && l[1].startsWith('初雪的早上。') ? ['narr', l[1].replace('初雪的早上。', '這天早上。')] : l)));
  const HA = typeof HEART_ASK !== 'undefined' && HEART_ASK.yan;
  if (HA) {
    let ask0 = HA.ask, yes0 = HA.yes;
    Object.defineProperty(HA, 'ask', { configurable: true, enumerable: true, set(v) { ask0 = v; },
      get() { return snow() ? ask0 : swap(ask0, '下雪的夜裡，劍無歸在後院泡了一壺茶。用的是那天剩下的雲頂仙茶。', '夜裡，劍無歸在後院泡了一壺茶。用的是那天剩下的雲頂仙茶。'); } });
    Object.defineProperty(HA, 'yes', { configurable: true, enumerable: true, set(v) { yes0 = v; },
      get() { return snow() ? yes0 : swap(yes0, '雪落在兩隻茶杯裡，很快就化了。', '兩隻茶杯裡的茶，冒著一樣的熱氣。'); } });
  }

  // ---------- 瑤光：投宿那天早上不一定下雪；金鈴不在客棧時換阿蓮開口（v155：上門改成天亮前，早上演） ----------
  Order35.day('legend_yaoguang', L => snow() ? L : L.map(l => (l[0] === 'narr' && l[1].startsWith('下雪的清晨，') ? ['narr', l[1].replace('下雪的清晨，天還沒亮，', '天快亮的時候，')] : l[0] === 'player' && l[1].endsWith('外頭雪大。') ? ['player', l[1].replace('外頭雪大。', '外頭風涼。')] : l)));
  const yg2 = BOND_EVENTS.yaoguang && BOND_EVENTS.yaoguang[2];
  if (yg2) Order35.bond('yaoguang', 2, [{ when: () => !G.companions.jinling,
    lines: yg2.lines.map(l => (l[0] === 'jinling' ? ['lian', '……這樣的擺盤，阿蓮連想都沒有想過。'] : l)) }]);

  // ---------- 謝夫：支線裡已經把「家人」登錄為雲來客棧全員 ----------
  const xf = ROMANCE.xiefu && ROMANCE.xiefu.family;
  if (xf) Order35.romance('xiefu', 'family', [{ when: () => MateQuest.n('xiefu') >= 3,
    lines: xf.map(l => (l[1].startsWith('謝夫發現心核裡還有一格是空的') ? ['xiefu', '「家人」那一格，登錄的是雲來客棧全員。可是謝夫發現，排在第一個的名字，一直是少掌櫃。這樣登錄，正確嗎？'] : l)) }]);

  // ---------- 甜姑：二周目起自己找上門的那一輪，沒有踢館過 ----------
  const tq = MATE_QUESTS.tiangu && MATE_QUESTS.tiangu.steps;
  if (tq && tq[2]) Order35.step('tiangu', 2, [{ when: () => recalled('tiangu'),
    lines: swap(tq[2].lines, '少掌櫃，我跟你說個祕密喔。踢館那天，我是故意挑你們的。', '少掌櫃，我跟你說個祕密喔。那天晚上我說是腳自己拐過來的，其實我出門的時候，是想找人踢館。') }]);
  if (tq && tq[4]) Order35.step('tiangu', 4, [{ when: () => recalled('tiangu'),
    lines: swap(tq[4].lines, '已經贏六場了。我當初輸給你們的時候，還以為你們只是運氣好。', '已經贏六場了。我一直在想，要是當初我也上門踢館，能不能贏。') }]);

  // ---------- 海老大：自己找上門的那一輪沒比過武；信寄出之後的支線；結拜時還沒聽過礁門 ----------
  const hb1 = BOND_EVENTS.hailao && BOND_EVENTS.hailao[1];
  if (hb1) Order35.bond('hailao', 1, [{ when: () => recalled('hailao'),
    lines: swap(hb1.lines, '可是我後來打著打著，就變成只為了贏。直到輸給你們的那天，我才想起他說的話。', '可是我後來打著打著，就變成只為了贏。直到走進你們這扇門，我才想起他說的話。') }]);
  const hq = MATE_QUESTS.hailao && MATE_QUESTS.hailao.steps;
  if (hq && hq[1]) Order35.step('hailao', 1, [{ when: () => recalled('hailao'),
    lines: swap(hq[1].lines, '我會上岸，不是因為比武輸給你們。', '我說一覺醒來就站在山腳下。可我不回船上，是有原因的。') }]);
  if (hq && hq[2]) Order35.step('hailao', 2, [{ when: () => bondsOf('hailao') >= 3,
    lines: swap(hq[2].lines, '……回去告訴大副，老子要在這裡再學半年。等老子學會了怎麼當一個「不闖礁門也不丟臉」的老大，就回去。', '……回去告訴大副：舵，他先替老子握著。等老子學會怎麼當個「不闖礁門也不丟臉」的老大，再說。') }]);
  const hf = ROMANCE.hailao && ROMANCE.hailao.family;
  if (hf) {
    const f1 = swap(hf, '少掌櫃，老子艙房裡掛的那七塊木牌，你是見過的。', '少掌櫃，老子艙房裡掛了七塊木牌。');
    Order35.romance('hailao', 'family', [
      { when: () => MateQuest.n('hailao') < 1, lines: f1.map(l => (l[1].startsWith('礁門那一次，') ? [l[0], l[1].replace('礁門那一次，', '十二年前闖礁門，')] : l)) },
      { when: () => MateQuest.n('hailao') < 3, lines: f1 },
    ]);
  }

  // ---------- 慧明禪師：不一定在臘八；身世在羈絆與支線各說一次 ----------
  const hm = BOND_EVENTS.huiming;
  if (hm && hm[1]) Order35.bond('huiming', 1, [{ when: () => MateQuest.n('huiming') >= 2,
    lines: swap(swap(swap(hm[1].lines,
      '貧僧出家前，俗家姓屠。家父是鎮上的屠戶，燒得一手好肉。', '家父燒的肉，就是這個顏色。醬多糖少，肥的那一面朝上。'),
      '七歲那年鬧饑荒，他把家裡最後一塊肉燒給了我，自己只喝湯。隔年他就走了，我也進了寺門。', '那年他把肉都留給了我，自己只喝湯。隔年他就走了，我也進了寺門。'),
      '貧僧做了三十年的素肉，就是想把那一塊肉的味道找回來。', '貧僧做的素肉，像的很多。可是聞著這一碗，貧僧還是想起他。') }]);
  // （慧明羈絆三：原文改寫後已經不寫「臘八那天」，不用再換）
  const hmq = MATE_QUESTS.huiming && MATE_QUESTS.huiming.steps;
  if (hmq && hmq[1]) Order35.step('huiming', 1, [{ when: () => bondsOf('huiming') >= 2,
    lines: swap(swap(hmq[1].lines,
      '鬧饑荒那年，他把最後一塊肉燒給了貧僧。那是貧僧這輩子最後一口葷。', '那年他燒給貧僧的最後一塊，就是這道菜。那是貧僧這輩子最後一口葷。'),
      '所以禪師一直在找那個味道。', '禪師一直在找的，就是那個味道吧。這一盤，找到了嗎？') }]);

  // ---------- 血手廚魔：宗主的「好吃」可能先由食盒帶回來（原文改寫後已經不寫「除夕前」，日期不用再換） ----------
  const xs2 = BOND_EVENTS.xueshou && BOND_EVENTS.xueshou[2];
  if (xs2) Order35.bond('xueshou', 2, [{ when: () => MateQuest.n('xueshou') >= 4,
    lines: swap(xs2.lines, '二十年了。要等到本座離開，他才肯寫這兩個字。', '上回寫在字條上。這回，他自己來了。') }]);
  const xq = MATE_QUESTS.xueshou && MATE_QUESTS.xueshou.steps;
  if (xq && xq[2]) Order35.step('xueshou', 2, [{ when: () => bondsOf('xueshou') >= 3,
    lines: swap(xq[2].lines, '替本座帶一句話給宗主。「好不好吃，要說一聲。不說的話，下次就沒有了。」', '替本座帶一句話給宗主。「想吃，自己來。不來的話，下次就沒有了。」') }]);
  Order35.epi('xueshou', (tier, text) => (bondsOf('xueshou') < 3 && MateQuest.n('xueshou') < 4 ? text.replace('碗底壓著同樣的兩個字', '碗底壓著一張紙條：「好吃。」') : text));

  // ---------- 季冬：公休會把踢館往後挪一天；不一定下雪 ----------
  if (typeof STORY !== 'undefined' && STORY.finalDuel) {
    let fd0 = STORY.finalDuel;
    Object.defineProperty(STORY, 'finalDuel', { configurable: true, enumerable: true, set(v) { fd0 = v; },
      get() {
        try {
          let s = fd0[0][1].replace('十二月初九', State.dateStr());
          if (!snow()) s = s.replace('一大早就下起了雪。', '一大早，北風颳得緊。').replace('踩著雪走過來', '迎著風走過來');
          return [['narr', s], ...fd0.slice(1)];
        } catch (e) { return fd0; }
      } });
  }

  // ---------- 最終主線：真結局不一定在十二月初十打完 ----------
  if (typeof Final !== 'undefined' && Final.endLines) {
    const el0 = Layers.below('Final.endLines', 'v35order', Final);
    Layers.add('Final.endLines', 'v35order', function () {
      const L0 = el0.apply(this, arguments), L = Array.isArray(L0) ? L0.slice() : L0;
      try {
        if (State.month() === 12 && State.dom() >= DAYS_PER_MONTH - 1) return L;   // v178：初九那一晚打完，子時就是初十
        const i = L.findIndex(l => l[0] === 'narr' && l[1] === '回到客棧已經是深夜。沒有人去睡。所有人擠在大堂裡，盯著櫃檯上那只更漏。');
        if (i >= 0) L.splice(i, 1, ['narr', '剩下的那一天，客棧照常開門。誰也沒有提沙漏的事，可是每個人都在數時辰。'], ['narr', '最後一夜，沒有人去睡。所有人擠在大堂裡，盯著櫃檯上那只更漏。']);
      } catch (e) { Dbg.err(e); }
      return L;
    }, Final);
  }
})();

// ---------- 艾山：駝隊已經走了（好感 90 那次，或九月起），送別宴改成駝隊回程路過 ----------
Order35.step('aishan', 4, [
  { when: () => Story.bonds('aishan') >= 3 || G.day >= SD(9, 1) || (typeof R52 !== 'undefined' && R52.joined52 && R52.joined52('aishan') && !(G.dungeon && G.dungeon.flags && G.dungeon.flags.spiceQuest)), lines: [
    ['aishan', '少掌櫃！駝隊路過鎮上了，可是他們只待一晚。今晚我要烤一隻全羊，替兄弟們餞行！'],
    ['narr', '後院的炭火燒到半夜。駝隊的人一邊吃一邊唱，唱到第三段，所有人都跟著艾山的調子走。'],
    ['aishan', '頭駝的鈴，他們留給我了。他們說這只鈴掛在哪裡，哪裡就是我的家。'],
    ['aishan', '那就掛在灶房門口吧！']] },
]);
// ---------- 鐵山：黑風口那天的事，專屬支線第三步才說得出口 ----------
(function () {
  const R = typeof ROMANCE !== 'undefined' && ROMANCE.shan;
  if (!R || !Array.isArray(R.family) || R.family.length < 4) return;
  Order35.romance('shan', 'family', [
    { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('shan') < 3,
      lines: R.family.map((l, i) => i === 2 ? ['shan', '那一趟的事，俺到現在還是說不出口。俺只說一句就好，老周家裡還有嫂子，還有一個才六歲的娃。'] : [...l]) },
  ]);
})();
// ---------- 青苗：還沒聽清楚桃兒的話之前，不會說自己是那個願望 ----------
(function () {
  const R = typeof ROMANCE !== 'undefined' && ROMANCE.miao;
  if (!R || !Array.isArray(R.family) || R.family.length < 6) return;
  Order35.romance('miao', 'family', [
    { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('miao') < 4,
      lines: R.family.map((l, i) => i === 3 ? ['miao', '可是我不會。我是樹變的，所以不會長大。我永遠就是這麼高，心也只有這麼大。「喜歡一個人」的那種喜歡，我的心裝不下，也學不會。']
        : i === 4 ? ['miao', '可是「家人」我懂喔！我在這裡看了三百年，會一起吃飯的人，就是家人。'] : [...l]) },
  ]);
})();

// ===== fix_B2 =====
// ====== fork B2：艾山、孫婆婆、沈硯、柳如煙、墨羽、白芷、金鈴、阿牛 ======
(function () {
  const swap = (L, from, to) => L.map(l => (l[1] === from ? [l[0], to] : l));
  const bondsOf = (id) => ((G.companions[id] || {}).bonds || 0);
  const mq = (id) => (typeof MateQuest !== 'undefined' ? MateQuest.n(id) : 0);
  const erf = (k) => typeof ER !== 'undefined' && !!ER.f(k);
  const cp = (ev) => (ev && Array.isArray(ev.lines) ? ev.lines.map(l => [...l]) : null);

  // ---------- 艾山：好感 90 時駝隊已經走了（九月起，或送別宴辦過） ----------
  Order35.bond('aishan', 2, [{ when: () => G.day >= SD(9, 1) || mq('aishan') >= 5, lines: [
    ['aishan', '駝隊這會兒，不知道走到哪裡了。'],
    ['aishan', '我想了一整夜，要不要追上去。……我還是決定不追了。駝隊少了一個廚子，頂多就是大家瘦一圈。'],
    ['aishan', '在沙漠裡，找到有水的地方就該停下來。我已經找到了。'],
    ['narr', '那天早上，艾山在鎮口站了很久，望著西邊的官道。然後他轉身回到廚房，生起了火。']] }]);

  // ---------- 沈硯：弟弟的事，專屬支線第一步已經說過了 ----------
  const s0 = cp(BOND_EVENTS.shenyan && BOND_EVENTS.shenyan[0]);
  // （用句子開頭找，不看第幾句：劇情工具裡增刪別句也不會換錯）
  if (s0 && s0.some(l => String(l[1]).startsWith('十七年前，我弟弟一個人上荒山採藥'))) Order35.bond('shenyan', 0, [{ when: () => mq('shenyan') >= 1,
    lines: s0.map(l => (String(l[1]).startsWith('十七年前，我弟弟一個人上荒山採藥') ? ['shenyan', '我一閉上眼睛，看見的就是那把鐮刀。'] : l)) }]);   // v168：句子改成採藥、鐮刀
  // 好感 90 已經推過一次調職，年底再推一次
  Order35.heartEnd('shenyan', (L) => (bondsOf('shenyan') >= 3 ? swap(L, '縣衙要調我回城裡。可是我……推掉了。', '縣衙又要調我回城裡。可是我……又推掉了。') : L));
  // 腰牌是好感 90 那次才掛上櫃檯的
  Order35.epi('shenyan', (tier, text) => ((tier === '摯友' || tier === '知己') && bondsOf('shenyan') < 3
    ? text.replace('櫃檯上那塊腰牌，成了比門神還靈的護身符。', '有沈捕頭在，鎮上連偷雞的都少了。') : text));

  // ---------- 柳如煙：戲班的事專屬支線先說了；「收集故事」其實是在找人 ----------
  const r0 = cp(BOND_EVENTS.ruyan && BOND_EVENTS.ruyan[0]);
  const rA = '我是在戲班裡長大的。', rB = '可是我自己的故事……';
  if (r0 && r0.some(l => String(l[1]).startsWith(rA)) && r0.some(l => String(l[1]).startsWith(rB))) Order35.bond('ruyan', 0, [{ when: () => mq('ruyan') >= 1,
    lines: r0.filter(l => !String(l[1]).startsWith(rA)).map(l => (String(l[1]).startsWith(rB) ? ['ruyan', '我自己的故事……好像一直停在台塌的那天。'] : l)) }]);
  const r2 = cp(BOND_EVENTS.ruyan && BOND_EVENTS.ruyan[2]);
  if (r2) Order35.bond('ruyan', 2, [{ when: () => mq('ruyan') >= 2,
    lines: swap(r2, '我本來打算，等故事收集夠了就離開。', '我本來打算，等戲單上的名字都圈上了就離開。') }]);

  // ---------- 金鈴：好感 90 已經替金鼎樓做過一天壽宴（2026-12-24 改，原本是回絕過一次）；娘的字條是專屬支線第三步才收到的 ----------
  Order35.heartEnd('jinling', (L) => {
    let out = L;
    if (bondsOf('jinling') >= 3) out = swap(out, '金鼎樓派人來請金鈴回去掌勺，帶來的聘書比菜單還厚。', '金鼎樓又派人來請金鈴回去掌勺，這回帶來的聘書比菜單還厚。');
    if (mq('jinling') < 3) out = swap(out, '娘留字條說我如今的菜「有味道了」，可這味道是誰陪我一鍋鍋熬焦了才找回來的，你自己心裡清楚！……不准得意！', '這一年，有人說我的菜「有味道了」，可這味道是誰陪我一鍋鍋熬焦了才找回來的，你自己心裡清楚！……不准得意！');
    return out;
  });

  // ---------- 阿牛：娘可能已經在中秋／重陽來過；年底結局時也可能來過 ----------
  Order35.bond('aniu', 2, [{ when: () => erf('anMom'), lines: [
    ['narr', '牛大娘又提著一籃雞蛋，走進了客棧。'],
    ['aniu', '娘！妳怎麼又來了！'],
    ['narr', '「牛兒來信說，掌櫃的教他寫字，還讓他天天吃飽飯……俺沒什麼能報答的，這籃雞蛋，是自家的雞下的。」'],
    ['narr', '這回她還留下了一張蘿蔔排骨湯的方子，那是阿牛從小喝到大的味道。'],
    ['aniu', '少掌櫃，俺這輩子，跟定雲來客棧了！']] }]);
  Order35.heartEnd('aniu', (L) => (bondsOf('aniu') >= 3 || erf('anMom')
    ? swap(swap(L,
      '俺想讓俺娘也來吃一碗阿蓮姊的陽春麵……少掌櫃，明年過年，能請她來嗎？', '俺想讓俺娘再來吃一碗阿蓮姊的陽春麵……少掌櫃，明年過年，能再請她來嗎？'),
      '我想，等到明年過年，客棧裡大概會多出一位笑起來跟阿牛一模一樣的老太太，一口氣吃下三碗熱騰騰的陽春麵吧。', '我想，等到明年過年，牛大娘大概又會笑瞇瞇地登門，跟阿牛一個樣，一口氣吃下三碗熱騰騰的陽春麵吧。')
    : L));
})();

// ===== fix_A3b =====
// ---------- A3：主線、支線、固定天數劇情、共同支線的前後順序 ----------
(function () {
  // 換掉一行的文字，保留後面的選項
  const swap = (L, from, to) => L.map(l => (l[1] === from ? [l[0], to, ...l.slice(2)] : l));

  // 主線三（九月初五）：那天不一定看得到月亮；九娘若親手了結過玄尾，不會不知道
  Order35.day('m3_truth', (L) => {
    const w = G.weather;
    if (w === 'rain') L = swap(L, '九月初五，月圓之夜。胡九娘把你叫到屋頂上，手中的酒一口也沒喝。', '九月初五，入夜，雨剛停。胡九娘把你叫到屋頂上，手中的酒一口也沒喝。');
    else if (w !== 'sunny') L = swap(L, '九月初五，月圓之夜。胡九娘把你叫到屋頂上，手中的酒一口也沒喝。', '九月初五，入夜，月亮躲在雲後面。胡九娘把你叫到屋頂上，手中的酒一口也沒喝。');
    if (Story.boss('blackfox') && Order35.f('foxJiu')) {
      L = L.filter(l => l[1] !== '你輕輕按住她的手背，把青丘祭壇上玄尾已伏誅的事細細說了一遍。九娘怔了好半晌，眼角泛起水光，隨即又嗤地笑出聲來：「……虧我提心吊膽這許久，倒是我白操心了。」');
      L = swap(L, '所以……在他回來之前，我想親手了結玄尾。小掌櫃，你願意陪我嗎？', '所以在他回來之前，我非親手了結玄尾不可。……那一天，謝謝你陪我。');
      L.push(['narr', '九娘這才舉起酒杯，一口喝乾。']);
    }
    return L;
  });

})();

// ===== fix_C2 =====
// ====== 組 C2：海若、莫回、鍾晚、顧曲 ======
(function () {
  const swap = (L, from, to) => L.map(l => (l[1] === from ? [l[0], to] : l));
  const bondsOf = (id) => ((G.companions[id] || {}).bonds || 0);
  const mqN = (id) => (typeof MateQuest !== 'undefined' ? MateQuest.n(id) : 0);
  const snow = () => G.weather === 'snow';
  const met = (id) => typeof Cycle !== 'undefined' && Cycle.met(id);
  const beatBefore = (b) => typeof Cycle !== 'undefined' && Cycle.beat(b);
  const hrSelf = () => !!(G.final && G.final.hrDay != null);   // 最終主線開始後，海若自己上門（不一定打倒過巨鰲）

  // ---------- 海若：自己上門的那一輪沒有人接她；以前的周目可能已經來過燈塔 ----------
  const hb2 = BOND_EVENTS.haire && BOND_EVENTS.haire[2];
  const hbEnd = hb2 && hb2.lines.find(l => l[0] === 'narr');
  if (hb2 && hbEnd) Order35.bond('haire', 2, [
    { when: () => hrSelf(), lines: [
      ['haire', '{P}，你知道嗎？我在塔上看著你的客棧，看了一整年。然後那一年又從頭來過了。'],
      ['haire', '今年，是我自己下了燈塔，走到你的門口。'],
      ['haire', '……我等過很多船。這一次，換我自己上岸。'],
      hbEnd] },
    // v198：真結局之後的新世界，海若也不記得以前的事（story-11 的 v198newworld 另外有一段）
    { when: () => beatBefore('guiao') && !Final.broken(), lines: [
      ['haire', '{P}，你知道嗎？你不是第一次來燈塔了。'],
      ['haire', '可是那一年過完以後，一切又從頭來過，我又站回了塔上。'],
      ['haire', '今年你又來了。你打倒了巨鰲，把我帶上了岸。'],
      ['haire', '……我等過很多船。來接我的，一直都是你。'],
      hbEnd] },
  ]);
  // ---------- 海若：門口那盞燈是好感 30 的羈絆事件才掛上的（自己上門時好感從 20 起，閒聊可能先到） ----------
  Order35.topic('haire', 1, [
    { when: () => bondsOf('haire') < 1, say: [['haire', '{P}，我那盞燈，這個月燒了三斤燈油。'], ['haire', '要不要我改成半夜就熄？']] },
  ]);
  // ---------- 海若：上一輪住過客棧的話不是「第一個」冬天；自己上門的那一輪，戀人結局的燈塔 ----------
  Order35.heartEnd('haire', (L) => {
    let out = L;
    if (met('haire') && !Final.broken()) out = swap(out, '{P}，你知道嗎？這是第一個不用一個人守的冬天。', '{P}，你知道嗎？今年冬天，又不用一個人守了。');
    if (hrSelf()) out = swap(out, '可是這一年不一樣。你自己走到燈塔下面，抬頭看見了我。', '可是這一年不一樣。是我自己走到了你的門口。');
    if (!Story.boss('guiao')) out = swap(out, '海若帶你登上燈塔的最頂層。燈還亮著，海眼已經不再轉了。', '海若帶你登上燈塔的最頂層。燈還亮著，海眼在底下慢慢地轉。');
    return out;
  });

  // ---------- 莫回：鏡子「第一次照出他」只在專屬支線說（羈絆三的原文改寫後已經不這樣寫，不用再換） ----------
  const ms = MATE_QUESTS.mohui && MATE_QUESTS.mohui.steps;
  if (ms && ms[2] && Array.isArray(ms[2].lines)) Order35.step('mohui', 2, [{ when: () => bondsOf('mohui') >= 3,
    lines: swap(ms[2].lines, '他掌心的鏡痕亮了一下，慢慢淡去。銅鏡裡，第一次映出了一個白衣人的身影，有些模糊，可是真的照出來了。', '他掌心的鏡痕亮了一下，慢慢淡去。銅鏡裡那個白衣人的身影，比平常清楚了一些。')
      .filter(l => l[1] !== '……原來我長這個樣子。') }]);

  // ---------- 鍾晚：門口的銅鈴，羈絆事件和專屬支線各掛一次 ----------
  const zb2 = BOND_EVENTS.zhongwan && BOND_EVENTS.zhongwan[2];
  if (zb2 && zb2.lines.length >= 6) Order35.bond('zhongwan', 2, [{ when: () => mqN('zhongwan') >= 3,
    lines: [['narr', '一早，門楣下的銅鈴被風吹得輕輕地響。鍾晚站在門邊，等著開門。'], ...zb2.lines.slice(3)] }]);
  const zs = MATE_QUESTS.zhongwan && MATE_QUESTS.zhongwan.steps;
  if (zs && zs[2] && Array.isArray(zs[2].lines)) Order35.step('zhongwan', 2, [{ when: () => bondsOf('zhongwan') >= 3,
    lines: zs[2].lines.filter(l => l[1] !== '以後它不用再小聲了。它只需要做一件事，就是在有人推門進來的時候，好好地響一聲。').map(l =>
      l[1] === '從天闕回來的隔天，鍾晚解下腰間的銅鈴，放在掌心。那枚銅鈴是用她那口小鐘的鐘舌碎片做的。' ? ['narr', '從天闕回來的隔天，鍾晚站在門口，抬頭看著門楣下那枚銅鈴。那是用她那口小鐘的鐘舌碎片做的，是她自己掛上去的。']
        : l[1] === '我要把它掛在客棧的門上。' ? ['zhongwan', '我要讓它一直掛在客棧的門上。']
          : l[1] === '她踮起腳，把銅鈴繫在門楣下。風一吹，叮鈴一聲，清清脆脆。' ? ['narr', '她伸手碰了一下銅鈴。叮鈴一聲，清清脆脆。']
            : l) }]);
  // ---------- 鍾晚：心意事件、戀人結局不一定碰上下雪 ----------
  const za = ROMANCE.zhongwan && ROMANCE.zhongwan.ask;
  if (Array.isArray(za)) Order35.romance('zhongwan', 'ask', [{ when: () => !snow(),
    lines: swap(za, '雪夜打烊後，鍾晚站在門口，伸手輕輕碰了一下那枚銅鈴。', '打烊後，鍾晚站在門口，伸手輕輕碰了一下那枚銅鈴。') }]);
  Order35.heartEnd('zhongwan', (L) => (snow() ? L : swap(L, '雪落在銅鈴上，發出細細的聲響。', '夜風吹過銅鈴，發出細細的聲響。')));
  // ---------- 鍾晚：門口還沒有銅鈴（羈絆事件、專屬支線都還沒走到） ----------
  Order35.epi('zhongwan', (tier, text) => {
    if (bondsOf('zhongwan') >= 3 || mqN('zhongwan') >= 3) return text;
    if (tier === '疏遠') return text.replace('門口的銅鈴不見了', '鍾晚的房間空了');
    return text.replace('雲來客棧門口掛著一枚小銅鈴。', '後來，鍾晚把腰間的小銅鈴掛在了客棧門口。');
  });

  // ---------- 顧曲：「雲來」是好感 90 的羈絆事件才寫好的；斷弦是專屬支線才接回去的 ----------
  Order35.epi('guqu', (tier, text) => {
    if (tier === '疏遠' && mqN('guqu') >= 3) return text.replace('一把斷了一根弦的琵琶', '一把琵琶');
    if (bondsOf('guqu') < 3) return text.replace('聽過顧曲彈「雲來」的人', '聽過顧曲彈琵琶的人');
    return text;
  });
  // ---------- 孫婆婆：「一壺春」的招牌已經掛回側門了（v198） ----------
  Order35.epi('sunpo', (tier, text) => (ER.f('spSignHung')
    ? text.replace('孫婆婆說想在客棧側門重開「一壺春」。開起來以後，鎮上的老人家大概每天都會來這裡下棋聊天。', '孫婆婆往後大概還是天天在側門顧著「一壺春」。鎮上的老人家應該也會照樣來下棋聊天，坐到打烊才肯走。') : text));
  Order35.heartEnd('guqu', (L) => {
    let out = L;
    if (bondsOf('guqu') < 3) out = swap(out, '他彈起了「雲來」。琵琶聲在空蕩蕩的大堂裡繞了一圈，又一圈。', '他彈起了一首新曲子。琵琶聲在空蕩蕩的大堂裡繞了一圈，又一圈。');
    if (mqN('guqu') < 3) out = swap(out, '傍晚，顧曲抱著琵琶在湖邊坐下。四根弦，一根不少。', '傍晚，顧曲抱著琵琶在湖邊坐下。');
    return out;
  });
})();

// ===== fix_A1 =====
// ---------- A1：阿蓮的閒聊——頭幾晚鐵山（一月初三）、青苗（一月初五）還沒來 ----------
Order35.topic('lian', 0, [
  { when: () => !G.companions.shan, opts: [
    { t: '想喝妳熬了三個時辰的那鍋高湯。', aff: 3, re: [['lian', '那我現在就去泡大骨。'], ['lian', '原來少掌櫃有在喝。我還以為都是我自己喝掉的。']] },
    { t: '妳拿手的就好。', aff: 1, re: [['lian', '我拿手的有四十幾道呢。'], ['lian', '算了，我自己挑。總比「都好」強一點。']] },
    { t: '都好。', aff: -3, re: [['lian', '……那明天就白飯配鹽。反正都好嘛。']] },
  ] },
]);
Order35.topic('lian', 1, [
  { when: () => !G.companions.shan,
    say: [['lian', '料酒又少了。我在瓶子上畫了線，今天一看，少了兩指。'], ['lian', '少掌櫃，你說是誰偷喝的？']],
    opts: [
      { t: '我去問問看。', aff: 1, re: [['lian', '那你問得委婉一點。說不定人家會說，他是在替我試味道。']] },
      { t: '一點料酒，計較什麼。', aff: -3, re: [['lian', '那是醉雞的酒。'], ['lian', '……下次醉雞要是沒有酒味，客人問起來，少掌櫃就自己去解釋。']] },
      { t: '換個瓶子，貼張「醋」字。', aff: 3, re: [['lian', '噗。'], ['lian', '這個好。誰要是偷喝到一口醋，臉一定會皺一整個下午。']] },
    ] },
]);
Order35.topic('lian', 2, [
  { when: () => !G.companions.miao, say: [['lian', '我試做了桃花糕，花瓣是市集買的。'], ['lian', '少掌櫃嚐嚐，哪裡不好要老實說。']] },
]);

// ---------- A1：白墨——施粥那一步已經講過策論，羈絆事件不再從頭說 ----------
Order35.bond('mo', 1, [
  { when: () => MateQuest.n('mo') >= 2, lines: [
    ['mo', '掌櫃，考官說完那句話以後，就當場把在下的卷子撕了。'],
    ['mo', '在下並不後悔。只是……有時候還是會想，讀書究竟是為了什麼。'],
    ['player', '至少在這裡，{妳|你}的算盤讓大家都吃得上飯。'],
    ['mo', '……掌櫃，剛才那句能不能再說一次？在下想抄在帳本第一頁。哪天又想不通了，翻開就看得到。'],
  ] },
]);

// ---------- A1：白墨——七月初三的告示：之前已經說過「不考了」或「考場已經考完了」 ----------
Order35.day('s5_exam', (L) => (Story.bonds('mo') >= 3 || MateQuest.n('mo') >= 4)
  ? L.map(l => (l[1] === '掌櫃，在下……想再考一次。這一回在下不抄聖賢書了，想寫一寫在客棧裡看到的東西。'
    ? ['mo', '掌櫃，在下說過不再考了。可是看到這張告示……在下還是想再考一次。這一回在下不抄聖賢書了，想寫一寫在客棧裡看到的東西。'] : l))
  : L);

// ---------- A1：白墨的好感結局——七月秋闈中了舉人，就不是「從沒上過榜」 ----------
Order35.heartEnd('mo', (L) => (Story.f('moExamDone')
  ? L.map(l => (l[1] === '在下考了三次科舉，名字從來沒有上過榜。可是在這副對聯上……在下想留一個名字。可以嗎？'
    ? ['mo', '在下考了四次科舉，名字上過一次榜。可是在這副對聯上……在下也想留一個名字。可以嗎？']
    : l[1] === '……落第書生白墨，今年終於有一張榜，上面寫著在下的名字了。'
      ? ['mo', '……秋闈那張榜，在下看過一眼就收起來了。這一張，在下要掛在門口。'] : l))
  : L));

// ===== fix_A2 =====
// ====== fork A2：鐵山、胡九娘、玄塵、姜鐵兒 ======
(function () {
  if (typeof BOND_EVENTS === 'undefined') return;
  const swap = (L, pairs) => L.map(l => { const p = pairs.find(q => q[0] === l[1]); return p ? [l[0], p[1]] : l; });
  const wet = () => G.weather === 'rain' || G.weather === 'snow';

  // ---------- 胡九娘：屋頂上對月喝酒，那天晚上不一定看得到月亮 ----------
  const jb0 = BOND_EVENTS.jiu && BOND_EVENTS.jiu[0];
  if (jb0) Order35.bond('jiu', 0, [{ when: wet,
    lines: swap(jb0.lines, [['屋頂上，胡九娘一個人對著月亮喝酒。', '夜裡，胡九娘靠在窗邊，一個人喝酒。']]) }]);

  // ---------- 胡九娘：主線九月初五已經說過，請她吃麵的是叔父 ----------
  const jb1 = BOND_EVENTS.jiu && BOND_EVENTS.jiu[1];
  if (jb1) Order35.bond('jiu', 1, [{ when: () => Order35.f('m3Truth'),
    lines: swap(jb1.lines.filter(l => !String(l[1]).startsWith('二十年前，他在這間客棧請我吃了一碗麵。')), [
      ['我在等一個人。', '我在等你叔父回來。'],
      ['他說：「吃飽了，就不疼了。」', '那碗麵端到我面前的時候，他說：「吃飽了，就不疼了。」'],
      ['那個人就是你叔父，二十年前他還在這間客棧的灶房掌勺。說來也巧，他端碗遞麵的架勢，跟五百年前的那個人簡直一個模子刻出來的。', '那時候的他，比你現在還年輕呢。'],
    ]) }]);

  const MQ = typeof MATE_QUESTS !== 'undefined' && MATE_QUESTS.jiu;
  // ---------- 胡九娘：樑上的祖訓。主線已經說過叔父那碗麵，就把兩碗麵接起來 ----------
  const js2 = MQ && MQ.steps && MQ.steps[2];
  if (js2 && Array.isArray(js2.lines) && js2.lines.some(l => l[0] === 'jiu' && l[1] === '……這個傻子。'))
    Order35.step('jiu', 2, [{ when: () => Order35.f('m3Truth'),
      lines: [...js2.lines, ['jiu', '二十年前，你叔父還在這間客棧的灶房掌勺。他也是照著這條規矩，端了一碗麵給我。']] }]);
  // ---------- 胡九娘：玄尾倒下的時候，她不一定在場 ----------
  const js5 = MQ && MQ.steps && MQ.steps[5];
  if (js5 && Array.isArray(js5.lines) && js5.lines.some(l => l[1] === '牠倒下去的時候，叫了我的小名。已經五百年沒有人那樣叫過我了。'))
    Order35.step('jiu', 5, [{ when: () => !Order35.f('foxJiu'),
      lines: swap(js5.lines, [['牠倒下去的時候，叫了我的小名。已經五百年沒有人那樣叫過我了。', '牠倒下去的時候，我心口忽然一鬆。隔得再遠，我還是知道。']]) }]);
  // ---------- v160（作者 2026-12-20）：擺那桌酒之前（或當天）就打倒了玄尾：尾巴不是在牠倒下的那天長的 ----------
  //   foxMq 是打倒玄尾那時候支線走完幾步（explore.js）；還沒走到 5（擺酒那一步還沒做）就是先打倒的。
  //   擺酒那一段結束時演的提示（v100hint 的 mq:jiu:5）也是看那時候打倒了沒，兩邊一致。
  //   這個版本播過，身世最後一句也跟著換（G.dungeon.flags.jiuLate，story-01 的 backstory）
  if (js5 && Array.isArray(js5.lines)) {
    const early = () => { const fm = G.dungeon.flags.foxMq; return Number.isFinite(fm) && fm < 5 && MateQuest.n('jiu') === 5; };
    const fall = (jiu) => jiu ? ['jiu', '那天在祭壇底下，牠倒下去的時候，叫了我的小名。已經五百年沒有人那樣叫過我了。'] : ['jiu', '牠倒下去的那天，我心口忽然一鬆。隔得再遠，我還是知道。'];
    const lateLines = (jiu) => [
      ['narr', '這幾天夜裡，胡九娘都在屋頂上坐到天亮。那只沒人喝的酒杯，一直擺在她身邊。'],
      fall(jiu),
      ['jiu', '可是那天之後，我一直不肯去想。牠走的路是牠自己選的，我跟自己說，那跟我沒關係。'],
      ['jiu', '擺了那桌酒我才明白，我還在等牠回來喝這一杯。今天天快亮的時候，我把那杯酒喝了。'],
      ['narr', '她低下頭，手指輕輕摸著膝上那縷新長出來的雪白狐毛，過了好一陣子，眼裡的難過才散去。'],
      ['jiu', '第九條尾巴，就是那時候長出來的。牠倒下的那天它一點動靜都沒有，我還當它不會來了。結果一杯酒下肚，它就冒出來了，害我打翻半壺。'],
      ['jiu', '喏，這縷毛分你，留著當個念想。別弄丟了，更不准拿去塞枕頭。這可是姊姊五百年的心事呢。'],
    ];
    const mark = () => { G.dungeon.flags.jiuLate = true; return true; };
    js5.alt = [
      { when: () => early() && Order35.f('foxJiu') && mark(), lines: lateLines(true) },
      { when: () => early() && !Order35.f('foxJiu') && mark(), lines: lateLines(false) },
    ].concat(js5.alt || []);
  }

  // ---------- 胡九娘：「今晚月色不錯」，雨天、雪天 ----------
  const JT = typeof CHAT_TOPICS_A !== 'undefined' && CHAT_TOPICS_A.jiu, jt2 = JT && JT[2];
  if (jt2 && jt2.say && jt2.say[0] && jt2.say[0][1] === '今晚月色不錯。' && Array.isArray(jt2.opts))
    Order35.topic('jiu', 2, [{ when: wet,
      say: swap(jt2.say, [['今晚月色不錯。', '今晚看不見月亮。'], ['小掌櫃，上屋頂陪我坐坐？', '小掌櫃，陪我在窗邊坐坐？']]),
      opts: jt2.opts.map(o => (
        o.t === '坐一會兒就下來，明早要開店。' ? Object.assign({}, o, { t: '坐一會兒就好，明早要開店。', re: swap(o.re, [['你們人類，連賞月都要算時辰。', '你們人類，連發呆都要算時辰。']]) })
        : o.t === '好，我帶件披風上去。' ? Object.assign({}, o, { t: '好，我帶件披風過去。' })
        : o)) }]);

  // ---------- 玄塵：屋頂上對著月亮畫符，那天晚上不一定看得到月亮 ----------
  const xb0 = BOND_EVENTS.xuan && BOND_EVENTS.xuan[0];
  if (xb0) Order35.bond('xuan', 0, [{ when: wet,
    lines: swap(xb0.lines, [['夜裡，玄塵坐在屋頂上，對著月亮畫符。', '夜裡，玄塵趴在窗台上，就著燈畫符。']]) }]);
})();

// ===== fix_Z =====
// ---------- 九娘：兩碗麵（五百年前雲家的祖先、二十年前的叔父）——支線已經讀過雲氏字條時，主線三把兩件事接起來 ----------
Order35.day('m3_truth', (L) => {
  if (!(typeof MateQuest !== 'undefined' && MateQuest.n('jiu') >= 3)) return L;
  const i = L.findIndex(l => l[0] === 'jiu' && /^嗯。(可是)?那道封印/.test(l[1]));
  if (i < 0) return L;
  return [...L.slice(0, i + 1), ['jiu', '五百年前是雲家的祖先，二十年前是在灶房掌勺的你叔父。這兩碗麵的恩情，我一直記著。'], ...L.slice(i + 1)];
});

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
    const pk0 = Layers.below('Chat32.pick', 'v35order', Chat32);
    Layers.add('Chat32.pick', 'v35order', function () {
      const tp = pk0.apply(this, arguments);
      for (const a of (tp && tp.alt) || []) { try { if (a.when()) return Object.assign({}, tp, a); } catch (e) { Dbg.err(e); } }
      return tp;
    }, Chat32);
  }
  if (Story.epilogue) {
    const ep0 = Layers.below('Story.epilogue', 'v35order', Story);
    Layers.add('Story.epilogue', 'v35order', function (id) {
      const out = ep0.apply(this, arguments);
      const fs = Order35.EPI[id];
      if (out && out.text && fs) for (const fn of fs) { try { out.text = fn(out.tier, out.text); } catch (e) { Dbg.err(e); } }
      return out;
    }, Story);
  }
})();
if (typeof GenderText !== 'undefined') GenderText.store = null;

;
// ===== [v39hint.js] 劇情頁提示改成含蓄說法 =====
// ============================================================
//  v39：劇情頁的提示改得含蓄一點
//  ・夥伴專屬支線、共同支線、最終主線的「下一步」只說找誰、去哪裡、做什麼，
//    不寫要打幾隻、賣幾道、幾場、幾級、第幾層，也不顯示 n/m 的進度
//  ・要準備的東西只寫名稱，另外標出備齊了沒有
//  ・主線／支線原本就只給一句隱晦提示（veil.js、honors.js），只改掉帶數字的那一句
//  ・只在瀏覽器裡換（load 之後）；node 匯出的內容一覽照舊是完整的做法
// ============================================================

// 夥伴專屬支線裡「要去辦的事」（v27 MQ27_TASKS）：key＝「夥伴 id.步驟序號」
const HINT39_TASK = {
  'qing.2': '屋頂上練不出實戰的劍，帶著{她|他}去對付野獸吧。',
  'miao.2': '後院種了一輩子樹的槐伯，也許認得那棵桃樹，夜裡去問問他吧。',
  'xuan.1': '符要畫得端正，得先在亡者身上試過，帶著{她|他}去對付亡者吧。',
  'xuan.3': '那道符只對鬼魅有用，帶著{她|他}去試試吧。',
  'shenyan.3': '{她|他}要想一想，先照常上工一陣子。',
  'ruyan.3': '那半句詞，她想在台前慢慢磨出來。',
  'aishan.3': '橋頭那戶人家住在河邊，帶著他去桃溪河畔一趟吧。',
  'moyu.3': '弓弦要用獸筋來絞，帶著他去獵些野獸吧。',
  'hongxiao.1': '陪她熬夜之前，先讓她在台上把身段找回來。',
  'qiushui.2': '那盞燈要在下游的河面上點，帶著她去桃溪河畔吧。',
  'laohuai.2': '樹要人天天看著，讓他在田裡多待一陣子吧。',
  'xiefu.2': '要改寫心核裡的做法，它得先記下許多道菜出鍋時客人的表情。',
  'haire.2': '名冊泡爛的頭幾頁還夾在燈塔的石縫裡，帶著她去歸墟海眼取回來吧。',
  'huiming.2': '動身之前，他想先把齋湯送到更多客人的碗裡。',
};
// 夥伴專屬支線「下一步」（還沒發生的那一步）：只寫已經知道的事和該做什麼，不先講出那一步會發生什麼
const HINT39_PEND = {
  'lian.1': '她想做一道小時候家裡的菜',
  'lian.2': '她想讓客人多吃吃林家的家常味，讓客棧多賣些家常菜吧。',
  'qing.1': '蘇嵐一直很想贏，帶著{她|他}出門夜探，練練劍吧。',
  'qing.3': '劍試的日子近了，{她|他}想照常跑堂，把心靜下來。',
  'mo.2': '考官不肯看那本帳，{她|他}就一直收著。等客棧的客人多起來吧。',
  'mo.3': '御史帶走了帳冊的抄本，{她|他}只能照常上工，等消息。',
  'miao.1': '夢裡那個人蹲在地上挖土。帶著青苗去桃溪河畔走走，也許想得起來。',
  'miao.3': '夢裡那個聲音，她還是聽不清楚。讓她在田裡多待一陣子吧。',
  'shan.1': '十一年了，鐵山還是不敢去見老周的家人。帶著他出門夜探，讓他散散心吧。',
  'shan.3': '話說開了，那孩子還沒走。帶著鐵山去後山礦坑探險吧。',
  'jiu.2': '那條尾巴後來怎麼樣了，她沒有說。讓客棧多賣些茶酒吧。',
  'jiu.3': '那條尾巴，要不要拿回來？帶著她回狐仙古林走一趟吧。',
  'tie.2': '劍胚又裂了。她想換一批好鐵再打一次，帶著她去後山礦坑探險吧。',
  'jinling.2': '那鍋粥的味道找回來了，她想把點心也做出味道。讓客棧多賣些點心吧。',
  'jinling.3': '字條上寫著鄰縣的柳橋頭，她還拿不定主意。帶著她去桃溪村內的夜市走走吧。',
  'shenyan.2': '{她|他}想把那天上山的路再走一次，帶著{她|他}出門夜探吧。',
  'ruyan.1': '她想知道慶雲班的人後來都去了哪裡。帶著她去桃溪村內的夜市問問吧。',
  'ruyan.2': '師姊還是沒有消息。等客棧的客人多起來吧。',
  'aishan.1': '他想讓鎮上的人多嚐嚐沙海的味道。讓客棧多賣些沙海菜吧。',
  'baizhi.1': '師父的針包，她還是不敢解開',
  'baizhi.2': '針包解開了，她想去採師父教她認的第一味藥。帶著她去狐仙古林探險吧。',
  'baizhi.3': '師父留下的話，她想好好記下來',
  'baizhi.4': '師父的針包裡還壓著半張沒寫完的方子，她想把它配完',
  'moyu.1': '天冷以後，他想回山腳的舊屋看看',
  'aniu.1': '一頓少吃三碗，還是湊不出束脩。讓阿牛在客棧好好上工吧。',
  'aniu.2': '三兩銀子的束脩，光靠他一個人扛不動',
  'sunpo.2': '那塊茶餅，她還捨不得開。等客棧的茶賣得熱鬧些吧。',
  'hongxiao.2': '最後那個動作，要有人接住她。等客棧的客人多起來，挑一個熱鬧的晚上吧。',
  'xiaoqi.1': '第七枚銅板，師父沒來得及刻。帶著他去桃溪村內的夜市逛逛吧。',
  'xiaoqi.2': '暗格裡的紙條，他一直不敢看。先讓他上工分分心吧。',
  'laohuai.1': '他每天都要去後院看那棵小桃樹好幾回',
  'xiefu.1': '程序沒有寫停止的條件，謝夫不知道該怎麼停',
  'xiefu.4': '歸墟深處的那一位，該去會一會了',
  'lubu.2': '赤兔還是常朝著東邊叫。帶著呂布去虎牢古關探險吧。',
  'mohui.1': '另外那一半，他一直沒有提起',
  'mohui.2': '那件事，他一直不敢告訴溫掌櫃。帶著莫回去鏡淵探險吧。',
  'mohui.3': '他想贖回一樣舊東西',
  'tiangu.2': '那碗紅豆沙，她擺在灶台上沒動。讓客棧多賣些甜品吧。',
  'hailao.2': '闖不闖礁門，他沒能回答大副。帶著海老大去桃溪河畔走走吧。',
  'hailao.3': '舵還替他留著，他想替破浪號出一份力',
  'zhongwan.2': '米酒還要等很多天。讓鍾晚在客棧上工，過一段尋常的日子吧。',
  'guqu.1': '第九疊，他還是不敢彈。等客棧的客人多起來吧。',
  'guqu.2': '斷弦還收在琴盒裡。讓顧曲在客棧上工一陣子吧。',
  'xueshou.2': '離開總壇以後，他一次也沒回去過。帶著他出門夜探吧。',
};
// 夥伴專屬支線：拿掉括號裡的條件之後還需要一點方向的
const HINT39_BASE = {
  'tiangu.4': '讓她看看，這間客棧在料理踢館上贏得了多少人',
};
// 共同支線
const HINT39_ENS = {
  'e2.0': '三個走慣了夜路的人',
  'e5.2': '客棧再像樣一些，等到春夏的第一次收成',
  'm2.2': '兩邊的私心都聽過之後，把查到的事當面告訴那兩個人',
};
// 主線／支線的隱晦提示裡帶數字的句子
const HINT39_VEIL = {
  '一桌像樣的煙水菜，少說也要五道。': '一桌像樣的煙水菜，得多學幾道才湊得起來。',
};
// 最終主線「沙漏之外」的步驟（Final.steps 的順序）：[標題, 提示]
const HINT39_FINAL = [
  ['照常營業：客棧裡出現別的時空的殘影', '照常營業吧，會有一位沒見過的客人來住店。'],
  ['向住店的輿圖師步千山打聽', '找個空閒的時候，向他打聽看看。'],
  ['夜間祕境「碎裂迴廊」：查看往上流的砂牆', '夜裡出門，到碎裂迴廊走走吧。'],
  ['到熔岩深淵打倒「砂衛・昨日」，拿到昨日之砂', '去後山礦坑的熔岩深淵探險吧。'],
  ['迴廊深處「不散的宴席」：找到那個空位', '往迴廊更深處走走吧。'],
  ['到倒影城打倒「砂衛・此刻」，拿到此刻之砂', '去鏡淵的倒影城探險吧。'],
  ['迴廊深處「無字的書庫」：看書庫盡頭的窗', '往迴廊更深處走走吧。'],
  ['到青丘祭壇打倒「砂衛・來日」，拿到來日之砂', '去狐仙古林的青丘祭壇探險吧。'],
  ['迴廊深處「沒有人的客棧」：見到拾光', '往迴廊更深處走走吧。'],
  // v179：拾光還沒說湯勺的事以前，先不寫食仙
  { get 0() { return G.final && !G.final.sxTold && !Final.key('k4') ? '拾光在客棧住下來了' : '迎戰上門的雲中食仙，拿到雲中仙勺'; }, get 1() { return G.final && !G.final.sxTold && !Final.key('k4') ? '他好像有話想說。照常營業，過幾天看看吧。' : '食仙會親自上門比試料理。把拿手的菜練熟吧。'; } },
  ['打倒守護靈「司歲」', '守護靈在迴廊的最深處等著。'],
];

const Hint39 = {
  done: false,
  // 夥伴名字：還沒見過的人照舊遮起來
  tx(s) {
    let t = typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s;
    if (typeof Mask !== 'undefined' && Mask.t) t = Mask.t(t);
    return U.esc(t);
  },
  // 句尾括號裡的條件（打倒誰、幾級、幾場……）拿掉
  strip(h) { return String(h || '').replace(/\s*（[^（）]*）\s*$/, ''); },
  area(k) { return (typeof DUNGEONS !== 'undefined' && DUNGEONS[k] && DUNGEONS[k].name) || k; },
  // 任務的方向：找誰、去哪、做什麼，不帶數字
  goal(id, t) {
    const nm = (x) => (typeof State !== 'undefined' && typeof G !== 'undefined' && G ? State.name(x) : (COMPANIONS[x] || {}).name || x);
    const who = nm(id);
    if (t.type === 'hunt') return t.tag ? `帶著${who}去對付${(typeof MQ27_TAG !== 'undefined' && MQ27_TAG[t.tag]) || '妖物'}吧` : `帶著${who}出門夜探吧`;
    if (t.type === 'area') return `帶著${who}去${Hint39.area(t.area)}探險吧`;
    if (t.type === 'visit') return `帶著${who}去${Hint39.area(t.area)}走走吧`;
    if (t.type === 'work') return `讓${who}在客棧上工一陣子吧`;
    if (t.type === 'sell') return `讓客棧多賣些${t.cu ? (t.cu === '家常' ? '家常菜' : t.cu + '菜') : t.cat ? t.cat : '菜'}吧`;
    if (t.type === 'serve') return '等客棧的客人多起來吧';
    if (t.type === 'talk') return `夜裡去找${nm(t.who)}聊聊吧`;
    return '';
  },
  // 夥伴專屬支線某一步的原始提示（不含 v27 接在後面的任務）
  base(id, i, s) {
    const key = id + '.' + i;
    if (HINT39_BASE[key]) return HINT39_BASE[key];
    let h = s.hint || '';
    const t = s.task;
    if (t) { const at = h.lastIndexOf('——' + t.text + '【'); if (at >= 0) h = h.slice(0, at); }
    return Hint39.strip(h) || '……';
  },
  // 下一步：原本的提示＋含蓄的方向
  next(id, i, s) {
    if (HINT39_PEND[id + '.' + i]) return HINT39_PEND[id + '.' + i];
    const b = Hint39.base(id, i, s), t = s.task;
    if (!t) return b;
    const v = HINT39_TASK[id + '.' + i];
    // v101：跟 HINT39_PEND 一樣用句號接，不用破折號
    const j = (x) => b + (/[。！？…」』]$/.test(b) ? '' : '。') + x;
    if (v) return j(v);
    const txt = /[0-9０-９]/.test(t.text) ? '' : t.text.replace(/：.*$/, '');
    return j(`${txt ? txt + '，' : ''}${Hint39.goal(id, t)}。`);
  },
  // 要準備的東西：只寫名稱，再標出夠不夠
  need(s) {
    const nd = s && s.need; if (!nd || typeof G === 'undefined' || !G) return '';
    const nm = (k) => (INGREDIENTS[k] ? INGREDIENTS[k].name : k);
    const items = nd.item ? Object.keys(nd.item) : [];
    const parts = [];
    if (s.dish32) parts.push(`請吃「${s.dish32.name}」（${items.map(nm).join('、')}）`);
    else if (items.length) parts.push(items.map(nm).join('、'));
    if (nd.stone) parts.push('石材');
    if (nd.money) parts.push('一筆銀兩');
    if (!parts.length) return '';
    const lack = items.filter((k) => ((G.stock || {})[k] || 0) < nd.item[k]).map(nm);
    if (nd.stone && (G.stone || 0) < nd.stone) lack.push('石材');
    if (nd.money && (G.money || 0) < nd.money) lack.push('銀兩');
    const kinds = items.length + (nd.stone ? 1 : 0) + (nd.money ? 1 : 0);
    return parts.join('、') + (!lack.length ? '・都備齊了' : kinds === 1 ? '・還不夠' : `・還缺${lack.join('、')}`);
  },

  // ---------- 劇情頁：夥伴的專屬支線（取代 v25 MateQuest.storyHTML） ----------
  mateHTML() {
    const ids = State.joined().filter((id) => id !== 'player' && MateQuest.has(id));
    if (!ids.length) return '';
    const cards = ids.map((id) => {
      const q = MATE_QUESTS[id], n = MateQuest.n(id), tot = q.steps.length, fin = n >= tot, on = MateQuest.started(id);
      const pt = `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">`;
      if (!on) return `<div class="quest side mq locked"><div class="q-head">${pt}<div class="q-title"><b>？？？</b><span class="q-st">未開始</span><small>${U.esc(State.name(id))}</small></div></div><div class="sub">${Hint39.tx(q.teaser || '……')}</div></div>`;
      const steps = q.steps.map((s, i) => {
        if (i < n) return `<li class="ok"><i>✓</i>${Hint39.tx(Hint39.base(id, i, s))}</li>`;
        if (i === n) {
          const nd = Hint39.need(s), ready = MateQuest.ready(id);
          const ok = s.task && typeof MQTask !== 'undefined' && MQTask.done(id) && !ready;
          return `<li><i>○</i>${Hint39.tx(Hint39.next(id, i, s))}${nd ? `<small>要準備：${nd}</small>` : ''}${ok ? '<small>事情辦妥了</small>' : ''}${ready ? '<small class="mq-go">✦ 今晚可以找對方聊聊</small>' : ''}</li>`;
        }
        return '<li class="dim"><i>・</i>？？？</li>';
      }).join('');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head">${pt}<div class="q-title"><b>${U.esc(q.title)}</b><span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : '進行中'}</span><small>${U.esc(State.name(id))}</small></div></div>
        <ul class="q-steps">${steps}</ul>${fin ? `<div class="q-end"><button class="btn sm" data-act="mqStory" data-id="${id}">📖 讀${U.esc(State.name(id))}的身世</button></div>` : ''}</div>`;
    }).join('');
    const nDone = ids.filter((id) => MateQuest.done(id)).length;
    return `<h3>夥伴的專屬支線 <small>${nDone}/${ids.length}・夜裡找夥伴閒聊；走完之前，對方的心裡話不會說出口</small></h3>${cards}`;
  },

  // ---------- 劇情頁：共同支線（取代 v26 Ens.storyHTML） ----------
  ensHTML() {
    const keys = Object.keys(ENSEMBLES).filter((k) => ENSEMBLES[k].cast.some((id) => G.companions[id]));
    if (!keys.length) return '';
    const tx = (s) => U.esc(typeof Gender !== 'undefined' ? Gender.tx(s, 'narr') : s);
    const cards = keys.map((k) => {
      const e = ENSEMBLES[k], n = Ens.n(k), tot = e.steps.length, fin = n >= tot, all = Ens.all(k);
      const pts = e.cast.map((id) => G.companions[id] ? `<img class="pt qcast" src="${portraitURL(LOOKS[id], 3)}" alt="">` : '<span class="pt qcast ens-q">？</span>').join('');
      const who = e.cast.map(Ens.nm).join('、');
      if (!all) return `<div class="quest side mq locked"><div class="q-head"><div class="ens-cast">${pts}</div><div class="q-title"><b>？？？</b><span class="q-st">人還沒到齊</span><small>${U.esc(who)}</small></div></div><div class="sub">${tx(e.teaser)}</div></div>`;
      const steps = e.steps.map((s, i) => {
        const h = HINT39_ENS[k + '.' + i] || Hint39.strip(s.hint);
        if (i < n) return `<li class="ok"><i>✓</i>${tx(h)}</li>`;
        if (i === n) {
          const nd = Hint39.need(s), low = s.aff && e.cast.some((id) => G.companions[id] && G.companions[id].aff < s.aff);
          return `<li><i>○</i>${tx(h)}${low ? '<small>大家還要再熟一些</small>' : ''}${nd ? `<small>要準備：${nd}</small>` : ''}${s.field && Ens.st(k).field ? '<small>已經一起去過了</small>' : ''}${Ens.ready(k) ? '<small class="mq-go">✦ 今晚找其中一位聊聊</small>' : ''}</li>`;
        }
        return '<li class="dim"><i>・</i>？？？</li>';
      }).join('');
      return `<div class="quest side mq ${fin ? 'done' : 'active'}"><div class="q-head"><div class="ens-cast">${pts}</div><div class="q-title"><b>${U.esc(e.name)}</b>${e.main ? '<span class="ens-main">主線旁支</span>' : ''}<span class="q-st ${fin ? 'done' : 'active'}">${fin ? '完成' : '進行中'}</span><small>${U.esc(who)}</small></div></div><div class="sub">${tx(e.desc)}</div><ul class="q-steps">${steps}</ul>${fin ? '<div class="sub ens-bonus">默契：兩位以上一起出門，打起來更順手；大家都上工的日子，店裡也更順。</div>' : ''}</div>`;
    }).join('');
    return `<h3>共同支線 <small>${keys.filter(Ens.done).length}/${keys.length}・要參與的夥伴都在客棧；夜裡找其中一位閒聊</small></h3>${cards}`;
  },

  install() {
    if (Hint39.done) return;
    Hint39.done = true;
    // 主線／支線的隱晦提示：帶數字的句子換掉
    for (const tbl of [typeof SIDE_VEIL !== 'undefined' ? SIDE_VEIL : null, typeof MAIN_VEIL !== 'undefined' ? MAIN_VEIL : null]) {
      if (!tbl) continue;
      for (const k in tbl) if (Array.isArray(tbl[k])) tbl[k].forEach((v, i) => { if (HINT39_VEIL[v]) tbl[k][i] = HINT39_VEIL[v]; });   // 原地換：GenderText 記著陣列本身
    }
    if (typeof MateQuest !== 'undefined') {
      MateQuest.storyHTML = Hint39.mateHTML;
      // 夥伴卡：只寫支線名稱，不寫第幾步
      const b0 = Layers.below('MateQuest.btnHTML', 'v39hint', MateQuest);
      if (b0) Layers.add('MateQuest.btnHTML', 'v39hint', function () { const h = b0.apply(this, arguments); return typeof h === 'string' ? h.replace(/ \d+\/\d+<\/span>/, '</span>') : h; }, MateQuest);
    }
    if (typeof Ens !== 'undefined' && typeof ENSEMBLES !== 'undefined') Ens.storyHTML = Hint39.ensHTML;
    // 出門選人時「任務」小標的說明
    if (typeof MQTask !== 'undefined') MQTask.goal = Hint39.goal;
    // 最終主線
    if (typeof Final !== 'undefined' && Final.steps) {
      const st0 = Layers.below('Final.steps', 'v39hint', Final);
      Layers.add('Final.steps', 'v39hint', function () {
        const L = st0.apply(this, arguments);
        if (!Array.isArray(L) || L.length !== HINT39_FINAL.length) return L;
        return L.map((s, i) => ({ ...s, t: s.vis ? HINT39_FINAL[i][0] : s.t, h: s.h ? HINT39_FINAL[i][1] : s.h }));
      }, Final);
    }
  },
};
if (typeof window !== 'undefined') Boot.onLoad(() => Hint39.install());

;
// ===== [v42aff.js] 好感上升放慢 =====
// ============================================================
//  v42c：好感上升放慢
//  ・外出、夜裡的閒聊與請客、各種劇情與任務事件、比賽獲勝……加好感的數值一律乘 0.6（四捨五入；小數照乘）
//  ・不變的：每天上工的一點點、公休日 +1、二周目的故人情誼 +15、扣好感
//  ・畫面上寫著「好感 +N」的地方跟著改成實際加的數字（改過的數字後面帶一個看不見的記號，不會被改第二次）
//  ・甜姑、海老大用傳說夥伴的「來訪」機制加入，原本好感一律設成 40；改回和一般夥伴一樣
//  （載入順序：… → v42night → v42aff）
// ============================================================

const Aff42 = {
  K: 0.6,
  raw: 0,              // >0 時照原數值加（每天上工、公休、故人情誼）
  MARK: '⁠',      // 改過的數字後面的記號（看不見、不換行）
  amt(n) {
    if (!(n > 0)) return n;
    return Number.isInteger(n) ? Math.round(n * Aff42.K) : Math.round(n * Aff42.K * 100) / 100;
  },
  RE: /(好感\s?\+\s?)(\d+)(?![\d⁠.])/g,
  txt(s) {
    if (typeof s !== 'string' || s.indexOf('好感') < 0) return s;
    return s.replace(Aff42.RE, (m, pre, num, off) => {
      if (/重新加入|故人/.test(s.slice(Math.max(0, off - 12), off))) return m;   // 二周目的故人情誼不變
      return pre + Aff42.amt(+num) + Aff42.MARK;
    });
  },
  // 包一個函式：執行期間加的好感照原數值
  rawWrap(obj, key) {
    if (!obj || typeof obj[key] !== 'function' || obj[key]._a42) return;
    Layers.wrapAny(obj, key, 'v42aff/raw', (f0) => function () { Aff42.raw++; try { return f0.apply(this, arguments); } finally { Aff42.raw--; } });
    obj[key]._a42 = true;
  },
};

if (typeof Aff !== 'undefined') {
  const add0 = Layers.below('Aff.add', 'v42aff', Aff);
  Layers.add('Aff.add', 'v42aff', function (c, n) {
    if (n > 0 && !Aff42.raw) n = Aff42.amt(n);
    return add0.call(this, c, n);
  }, Aff);
}
if (typeof State !== 'undefined') { Aff42.rawWrap(State, 'applyWork'); }

(function () {
  if (typeof window === 'undefined') return;
  const install = () => {
    if (typeof Game !== 'undefined') Aff42.rawWrap(Game, 'restDay');
    if (typeof State !== 'undefined') Aff42.rawWrap(State, 'addCompanion');   // 二周目重新加入的故人情誼
    // 甜姑、海老大：加入時的好感和一般夥伴一樣（傳說夥伴照舊 40）
    if (typeof Legends !== 'undefined' && Legends.talk && !Legends.talk._a42) {
      const t0 = Layers.below('Legends.talk', 'v42aff', Legends);
      Layers.add('Legends.talk', 'v42aff', function (id) {
        const L = typeof LEGENDS !== 'undefined' ? LEGENDS[id] : null;
        const fresh = !!(L && L.rival && G && !G.companions[id] && typeof Story !== 'undefined' && Story.join);
        let base = null, j0 = null;
        if (fresh) {
          j0 = Story.join;
          Story.join = function (jid) { const out = j0.apply(this, arguments); if (jid === id && base == null && G.companions[id]) base = G.companions[id].aff; return out; };
        }
        Aff42.raw++;
        try { return t0.apply(this, arguments); }
        finally {
          Aff42.raw--;
          if (j0) Story.join = j0;
          const c = fresh && base != null ? G.companions[id] : null;
          if (c) c.aff = Math.max(0, Math.min(100, base + (c.aff - 40)));
        }
      }, Legends);
      Legends.talk._a42 = true;
    }
    // 畫面上的「好感 +N」
    if (typeof UI !== 'undefined') {
      const t0 = Layers.below('UI.toast', 'v42aff', UI);
      Layers.add('UI.toast', 'v42aff', function (msg) { arguments[0] = Aff42.txt(msg); return t0.apply(this, arguments); }, UI);
      const m0 = Layers.below('UI.modal', 'v42aff', UI);
      Layers.add('UI.modal', 'v42aff', function (html) { arguments[0] = Aff42.txt(html); return m0.apply(this, arguments); }, UI);
      const rd0 = Layers.below('UI.renderDialog', 'v42aff', UI);
      Layers.add('UI.renderDialog', 'v42aff', function () {
        try {
          const d = UI.dlg, l = d && d.lines && d.lines[d.i];
          if (Array.isArray(l) && typeof l[1] === 'string') {
            const t = Aff42.txt(l[1]);
            if (t !== l[1]) { const c = l.slice(); for (const k of Object.keys(l)) if (isNaN(+k)) c[k] = l[k]; c[1] = t; d.lines[d.i] = c; }
          }
        } catch (e) { Dbg.err(e); }
        return rd0.apply(this, arguments);
      }, UI);
    }
    if (typeof Explore !== 'undefined' && Explore.log) {
      const l0 = Layers.below('Explore.log', 'v42aff', Explore);
      Layers.add('Explore.log', 'v42aff', function (text) { arguments[0] = Aff42.txt(text); return l0.apply(this, arguments); }, Explore);
    }
    if (typeof Note42 !== 'undefined' && Note42.show) {
      const n0 = Layers.below('Note42.show', 'v42aff', Note42);
      Layers.add('Note42.show', 'v42aff', function (o) { if (o && o.sub) o.sub = Aff42.txt(o.sub); return n0.apply(this, arguments); }, Note42);
    }
    // 怪物圖鑑點開頭目時直接換 innerHTML，不經過彈窗（例：劍心魔的「劍無歸好感 +8」）
    if (typeof Bestiary !== 'undefined' && Bestiary.detail) {
      const bd0 = Layers.below('Bestiary.detail', 'v42aff', Bestiary);
      Layers.add('Bestiary.detail', 'v42aff', function () { const h = bd0.apply(this, arguments); return typeof h === 'string' ? Aff42.txt(h) : h; }, Bestiary);
    }
  };
  Boot.onLoad(() => setTimeout(install, 0));
})();
