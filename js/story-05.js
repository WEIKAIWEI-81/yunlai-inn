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
    ['narr', '後院叮叮噹噹響個不停。姜鐵兒架起了小火爐，正在敲打一塊鐵胚，火星濺到鞋面上也不管。'],
    ['tie', '少掌櫃，吵到你了？我睡不著，手又癢，就起來敲兩下。'],
    ['tie', '我爹是鑄劍師，打了一輩子的劍，就最後那一把沒打完。他說，那把劍還缺一塊天外隕鐵。'],
    ['tie', '結果隕鐵到手了，我盯著它看了大半夜，就是不敢拿來鑄劍。所以先切了一塊邊角料，打把菜刀試試火候。'],
    ['player', '菜刀好啊，天天用得上。'],
    ['tie', '嘿嘿，對吧！……不過我爹那把劍，光是多了這塊鐵，好像還是打不成。'],
  ] },
  { when: () => Order35.f('meteorTaken'), lines: [
    ['narr', '後院叮叮噹噹響個不停。姜鐵兒架起了小火爐，正在敲打一塊鐵胚，火星濺到鞋面上也不管。'],
    ['tie', '少掌櫃，吵到你了？我睡不著，手又癢，就起來敲兩下。'],
    ['tie', '我爹是鑄劍師，打了一輩子的劍，就最後那一把沒打完。他說，那把劍還缺一塊天外隕鐵。'],
    ['tie', '你從礦坑撬回來的那塊黑石頭，我偷偷摸過了，是真的天外隕鐵。'],
    ['player', '那就拿去用吧。'],
    ['tie', '先不要。……我爹那把劍到底缺什麼，我還沒想明白。'],
  ] },
]);
Order35.epi('tie', (tier, text) => {
  const met = Order35.f('meteorTaken'), knife = met && G.tools.includes('meteorknife');
  const sword = typeof MateQuest !== 'undefined' && MateQuest.n('tie') >= 4;   // 無鋒劍已經掛上大堂
  if (tier === '疏遠') return sword ? '姜鐵兒恐怕會回鑄劍山莊去。父親那把無鋒劍，她留在了雲來客棧的大堂裡。'
    : met ? '姜鐵兒恐怕會回鑄劍山莊去。隕鐵是找到了，可是父親那把劍，她到最後還是沒能打完。' : text;
  return text;
});

// ---------- 陸小七：師兄師姊的事，專屬支線第一步已經說過了 ----------
Order35.bond('xiaoqi', 2, [
  { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('xiaoqi') >= 1, lines: [
    ['xiaoqi', '少掌櫃，我那六個師兄師姊的事，我跟你說過了吧。'],
    ['xiaoqi', '他們全跑了，就我留下來。我一直以為，最後留下來的那個人，就只能自己一個人過。'],
    ['xiaoqi', '……現在不是了。這裡有你，還有大家。'],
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
    ['narr', '{季:|||雪還沒化，}後院那棵小桃樹，枝頭又長滿了花苞。'],
    ['laohuai', '又要開了……結過一回果，它就認得這塊地了。'],
    ['laohuai', '老頭子這把年紀，還以為再也種不出什麼嘍。'],
    ['laohuai', '往後它年年都會開花。你們都要記得，這是雲來客棧的樹。'],
    ['narr', '槐伯在樹下擺了一個蜂箱。{季:從那天起，後院每天都有蜜蜂嗡嗡地飛|從那天起，後院每天都有蜜蜂嗡嗡地飛|從那天起，後院每天都有蜜蜂嗡嗡地飛|他說天冷，蜜蜂都躲在裡面不肯出來，等開春就熱鬧了}。']] },
]);
// ---------- 顧曲：呂布、孫婆婆不一定在客棧 ----------
Order35.step('guqu', 1, [
  { when: () => !(G.companions.lubu && G.companions.sunpo), lines: [
    ['narr', '顧曲閉著眼坐在大堂角落，手指輕輕敲著桌面，眉頭皺了又鬆，鬆了又皺。'],
    ['guqu', '少掌櫃，你聽。灶上的鍋鏟是很整齊的四拍子，算盤老是搶快半拍。至於跑堂的腳步，根本不在拍子上，偶爾摔個盤子，剛好就像有人敲了一下鼓。'],
    ['guqu', '奇怪的是，這些聲音合在一起倒不亂。'],
    ['guqu', '瑤闕的曲子是不能彈錯的。只要錯一個音，晚霞的顏色就不對了。'],
    ['guqu', '這裡卻天天都有人「彈錯」。湯灑了、帳算錯了、客人吵起來了……'],
    ['guqu', '可是到了打烊，你們還是坐下來一起吃飯。'],
    ['guqu', '原來曲子彈錯了，還可以接著往下彈。我彈了三百年，都不知道可以這樣。'], ['player', '不然怎麼辦？湯灑了就再盛一碗，帳算錯了就再算一遍，明天還是要開門啊。']] },
]);
// ---------- 莫回：阿牛不一定在客棧 ----------
Order35.topic('mohui', 2, [
  { when: () => !G.companions.aniu,
    say: [['mohui', '我今天練習走路不回頭。'], ['mohui', '撞了三次門柱、一次櫃檯。']],
    opts: [
      { t: '明天我走前面，{妳|你}跟著我走。', aff: 3, re: [['mohui', '好。'], ['mohui', '那你走慢一點，我才剛學。']] },
      { t: '櫃檯沒事吧？', aff: 1, re: [['mohui', '櫃檯沒事。我的額頭有事。'], ['mohui', '……不過我忍住了，沒回頭看它。']] },
      { t: '撞成這樣，還是站著別動比較好。', aff: -3, re: [['mohui', '我在牆上掛了幾百年，從來沒有動過。'], ['mohui', '好不容易才下來走，讓我再撞幾次吧。']] },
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
  //   v233：CG 上院子積著雪，所以改說夜裡下過、早上停了
  Order35.day('h_yan_tea', L => snow() ? L : swap(L.map(l => (l[0] === 'narr' && l[1].startsWith('下雪的早上。') ? ['narr', l[1].replace('下雪的早上。', '夜裡下過一場雪，天亮才停。')] : l)),
    '雪落在他的頭髮上，分不出哪些是雪，哪些是白頭髮。他沒有往前走，也忘了要把門關上。', '屋簷上的雪掉下來，落在他的白頭髮上，分不出哪些是雪。他沒有往前走，也忘了把門關上。'));
  const HA = typeof HEART_ASK !== 'undefined' && HEART_ASK.yan;
  if (HA) {
    let ask0 = HA.ask, yes0 = HA.yes;
    Object.defineProperty(HA, 'ask', { configurable: true, enumerable: true, set(v) { ask0 = v; },
      get() { return snow() ? ask0 : swap(ask0, '下雪的夜裡，劍無歸在後院泡了一壺茶，用的是那天剩下的老樹茶芽。', '夜裡，劍無歸在後院泡了一壺茶，用的是那天剩下的老樹茶芽。'); } });
    Object.defineProperty(HA, 'yes', { configurable: true, enumerable: true, set(v) { yes0 = v; },
      get() { return snow() ? yes0 : swap(yes0, '雪落進兩隻茶杯裡，一下子就化了。那天晚上，你們兩個人坐到很晚，把一整壺茶都喝完了。', '那天晚上，你們兩個人坐到很晚，把一整壺茶都喝完了。'); } });
  }

  // ---------- 瑤光：投宿那天早上不一定下雪；金鈴不在客棧時換阿蓮開口（v155：上門改成天亮前，早上演） ----------
  Order35.day('legend_yaoguang', L => snow() ? L : L.map(l => (l[0] === 'narr' && l[1].startsWith('下雪的清晨，') ? ['narr', l[1].replace('下雪的清晨，天還沒亮，', '天快亮的時候，')] : l[0] === 'player' && l[1].endsWith('外頭雪大。') ? ['player', l[1].replace('外頭雪大。', '外頭風涼。')] : l)));
  const yg2 = BOND_EVENTS.yaoguang && BOND_EVENTS.yaoguang[2];
  if (yg2) Order35.bond('yaoguang', 2, [{ when: () => !G.companions.jinling,
    lines: yg2.lines.map(l => (l[0] === 'jinling' ? ['lian', '……這樣的擺盤，阿蓮連想都沒有想過。'] : l)) }]);

  // ---------- 謝夫：支線裡已經把「家人」登錄為雲來客棧全員 ----------
  const xf = ROMANCE.xiefu && ROMANCE.xiefu.family;
  if (xf) Order35.romance('xiefu', 'family', [{ when: () => MateQuest.n('xiefu') >= 3,
    lines: xf.map(l => (l[1].startsWith('謝夫發現心核裡還有一格是空的') ? ['xiefu', '「家人」那一格，登錄的是，雲來客棧全員。謝夫查過很多次，排在第一個的名字，每次都是少掌櫃。這樣登錄，正確嗎？'] : l)) }]);

  // ---------- 甜姑：二周目起自己找上門的那一輪，沒有踢館過 ----------
  const tq = MATE_QUESTS.tiangu && MATE_QUESTS.tiangu.steps;
  if (tq && tq[2]) Order35.step('tiangu', 2, [{ when: () => recalled('tiangu'),
    lines: swap(tq[2].lines, '少掌櫃，我跟你說個祕密喔。踢館那天，我是故意挑上你們的。', '少掌櫃，我跟你說個祕密喔。我來的那天晚上，說是腳自己拐過來的。騙你的啦！我出門的時候，是想找人踢館。') }]);
  if (tq && tq[4]) Order35.step('tiangu', 4, [{ when: () => recalled('tiangu'),
    lines: swap(tq[4].lines, '已經贏六場了耶。我當初輸給你們的時候，還以為你們只是運氣好。', '已經贏六場了耶。我一直在想，要是當初我也上門踢館，不知道贏不贏得了你們。') }]);

  // ---------- 海老大：自己找上門的那一輪沒比過武；信寄出之後的支線；結拜時還沒聽過礁門 ----------
  const hb1 = BOND_EVENTS.hailao && BOND_EVENTS.hailao[1];
  if (hb1) Order35.bond('hailao', 1, [{ when: () => recalled('hailao'),
    lines: swap(hb1.lines, '後來我打著打著，就變成只想著贏了。直到輸給你們那天，我才想起他說的話。', '後來我打著打著，就變成只想著贏了。直到走進你們這扇門，我才想起他說的話。') }]);
  const hq = MATE_QUESTS.hailao && MATE_QUESTS.hailao.steps;
  if (hq && hq[1]) Order35.step('hailao', 1, [{ when: () => recalled('hailao'),
    lines: swap(hq[1].lines, '其實我上岸，不是因為比武輸給你們。', '我是說過，我莫名其妙就跑到你們這裡來了。可是我不回船上，是有原因的。') }]);
  if (hq && hq[2]) Order35.step('hailao', 2, [{ when: () => bondsOf('hailao') >= 3,
    lines: swap(hq[2].lines, '回去告訴大副，老子要在這裡再學半年。等老子學會了怎麼當一個不闖礁門也不丟臉的老大，就回去。', '……回去告訴大副：舵，他先替老子握著。等老子學會怎麼當一個不闖礁門也不丟臉的老大，再說。') }]);
  const hf = ROMANCE.hailao && ROMANCE.hailao.family;
  if (hf) {
    const f1 = swap(hf, '少掌櫃，老子艙房裡掛的那七塊木牌，你見過的。', '少掌櫃，老子艙房裡掛了七塊木牌。');
    Order35.romance('hailao', 'family', [
      { when: () => MateQuest.n('hailao') < 1, lines: f1.map(l => (l[1].startsWith('礁門那一次，') ? [l[0], l[1].replace('礁門那一次，', '十二年前闖礁門，')] : l)) },
      { when: () => MateQuest.n('hailao') < 3, lines: f1 },
    ]);
  }

  // ---------- 慧明禪師：不一定在臘八；身世在羈絆與支線各說一次 ----------
  const hm = BOND_EVENTS.huiming;
  if (hm && hm[1]) Order35.bond('huiming', 1, [{ when: () => MateQuest.n('huiming') >= 2,
    lines: swap(swap(swap(hm[1].lines,
      '貧僧出家前，俗家姓屠。先父是鎮上的屠戶，燒得一手好肉。', '先父燒的肉，就是這個顏色。醬多糖少，肥的那一面朝上。'),
      '七歲那年鬧饑荒，他把家裡最後一塊肉燒給了我，自己只喝湯。隔年他就走了，我也進了寺門。', '那年他把肉都留給了我，自己只喝湯。隔年他就走了，我也進了寺門。'),
      '貧僧做了三十年的素肉，就是想把那一塊肉的味道找回來。', '貧僧做過的素肉，像的也不少。可是聞到這一碗，貧僧想起的還是他。') }]);
  // （慧明羈絆三：原文改寫後已經不寫「臘八那天」，不用再換）
  const hmq = MATE_QUESTS.huiming && MATE_QUESTS.huiming.steps;
  if (hmq && hmq[1]) Order35.step('huiming', 1, [{ when: () => bondsOf('huiming') >= 2,
    lines: swap(swap(hmq[1].lines,
      '鬧饑荒那年，他把家裡最後一塊肉燒給了貧僧，就是這道東坡肉。那是貧僧這輩子最後一口葷。', '那年他燒給貧僧的最後一塊肉，就是這道菜。那是貧僧這輩子最後一口葷。'),
      '原來禪師一直在找的，就是那個味道。', '禪師一直在找的，就是那個味道吧。這一盤呢，像不像？') }]);

  // ---------- 血手廚魔：宗主的「好吃」可能先由食盒帶回來（原文改寫後已經不寫「除夕前」，日期不用再換） ----------
  const xs2 = BOND_EVENTS.xueshou && BOND_EVENTS.xueshou[2];
  if (xs2) Order35.bond('xueshou', 2, [{ when: () => MateQuest.n('xueshou') >= 4,
    lines: swap(xs2.lines, '本座替他做了二十年的飯。要等到本座走了，他才肯寫這兩個字。', '上回他只寫在字條上，這回他自己來了。') }]);
  const xq = MATE_QUESTS.xueshou && MATE_QUESTS.xueshou.steps;
  if (xq && xq[2]) Order35.step('xueshou', 2, [{ when: () => bondsOf('xueshou') >= 3,
    lines: swap(xq[2].lines, '替本座帶一句話給宗主。「好不好吃，要說一聲。不說的話，下次就沒有了。」', '替本座帶一句話給宗主。「想吃就自己來。不來的話，下次就沒有了。」') }]);
  Order35.epi('xueshou', (tier, text) => (bondsOf('xueshou') < 3 && MateQuest.n('xueshou') < 4 ? text.replace('碗底壓著同樣的兩個字', '碗底壓著一張紙條：「好吃。」') : text));

  // ---------- 季冬：公休會把踢館往後挪一天；不一定下雪 ----------
  if (typeof STORY !== 'undefined' && STORY.finalDuel) {
    let fd0 = STORY.finalDuel;
    Object.defineProperty(STORY, 'finalDuel', { configurable: true, enumerable: true, set(v) { fd0 = v; },
      get() {
        try {
          let s = fd0[0][1].replace('十二月初九', State.dateStr());
          if (!snow()) s = s.replace('一大早就下起了雪。', '一大早北風颳得緊。').replace('踩著雪走過來', '迎著風走過來');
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
        const i = L.findIndex(l => l[0] === 'narr' && l[1] === '回到客棧已經是深夜了，可是沒有人去睡。所有人都擠在大堂裡，盯著櫃檯上那只更漏。');
        if (i >= 0) L.splice(i, 1, ['narr', '剩下的那一天，客棧照常開門。沒有人提沙漏的事，只是外頭梆子一響，每個人都停下手，數著敲了幾聲。'], ['narr', '最後一夜，沒有人去睡。所有人擠在大堂裡，盯著櫃檯上那只更漏。']);
      } catch (e) { Dbg.err(e); }
      return L;
    }, Final);
  }
})();

// ---------- 艾山：駝隊已經走了（好感 90 那次，或九月起），送別宴改成駝隊回程路過 ----------
Order35.step('aishan', 4, [
  { when: () => G.day >= SD(9, 1) || (typeof R52 !== 'undefined' && R52.joined52 && R52.joined52('aishan')), lines: [
    ['aishan', '少掌櫃！駝隊路過鎮上了，可是他們只待一晚！今晚我要烤一隻全羊，替兄弟們送行！'],
    ['narr', '後院的炭火燒到半夜。駝隊的人滿手都是羊油，邊吃邊唱，唱到第三段的時候，全都跟著艾山的調子跑。'],
    ['aishan', '他們把頭駝的鈴留給我了。他們說，這只鈴掛在哪裡，哪裡就是我的家。'],
    ['aishan', '那就掛在灶房門口吧！']] },
]);
// ---------- 鐵山：黑風口那天的事，專屬支線第三步才說得出口 ----------
(function () {
  const R = typeof ROMANCE !== 'undefined' && ROMANCE.shan;
  if (!R || !Array.isArray(R.family) || R.family.length < 4) return;
  Order35.romance('shan', 'family', [
    { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('shan') < 3,
      lines: R.family.map((l, i) => i === 2 ? ['shan', '那一趟的事，俺到現在還說不出口。就說一句吧。老周家裡有嫂子，還有個娃才六歲。'] : [...l]) },
  ]);
})();
// ---------- 青苗：還沒聽清楚桃兒的話之前，不會說自己是那個願望 ----------
(function () {
  const R = typeof ROMANCE !== 'undefined' && ROMANCE.miao;
  if (!R || !Array.isArray(R.family) || R.family.length < 6) return;
  Order35.romance('miao', 'family', [
    { when: () => typeof MateQuest !== 'undefined' && MateQuest.n('miao') < 4,
      lines: R.family.map((l, i) => i === 3 ? ['miao', '可是我不會呀。我是樹變的，不會長大，再過一百年也還是小孩子，心也只有這麼大。「喜歡一個人」的那種喜歡，我裝不下，也學不會。']
        : i === 4 ? ['miao', '不過「家人」我就懂喔！我在這裡看了三百年，會一起吃飯的人，就是家人！'] : [...l]) },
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
    ['aishan', '不知道駝隊現在走到哪裡了。'],
    ['aishan', '我想了一整夜，要不要追上去。……最後還是決定不追了！駝隊少了一個廚子，頂多就是大家瘦一圈！'],
    ['aishan', '在沙漠裡走，找到水就停下來搭帳篷。我找到了。'],
    ['narr', '那天早上，艾山站在鎮口，望著西邊的官道。等到太陽升高了，他才轉身回到廚房，生起了火。']] }]);

  // ---------- 沈硯：弟弟的事，專屬支線第一步已經說過了 ----------
  const s0 = cp(BOND_EVENTS.shenyan && BOND_EVENTS.shenyan[0]);
  // （用句子開頭找，不看第幾句：劇情工具裡增刪別句也不會換錯）
  if (s0 && s0.some(l => String(l[1]).startsWith('十七年前，我弟弟一個人上荒山採藥'))) Order35.bond('shenyan', 0, [{ when: () => mq('shenyan') >= 1,
    lines: s0.map(l => (String(l[1]).startsWith('十七年前，我弟弟一個人上荒山採藥') ? ['shenyan', '那把鐮刀的事，我跟你說過了。我到現在，一閉上眼睛看見的還是它。'] : l)) }]);   // v168：句子改成採藥、鐮刀
  // 好感 90 已經推過一次調職，年底再推一次
  Order35.heartEnd('shenyan', (L) => (bondsOf('shenyan') >= 3 ? swap(L, '縣衙還是想調我回城裡。我推掉了。', '縣衙又要調我回城裡。我又推掉了。') : L));
  // 腰牌是好感 90 那次才掛上櫃檯的
  Order35.epi('shenyan', (tier, text) => ((tier === '摯友' || tier === '知己') && bondsOf('shenyan') < 3
    ? text.replace('櫃檯上那塊腰牌，說不定會比門神還靈。', '有沈捕頭在，鎮上大概連偷雞的都會少很多。') : text));

  // ---------- 柳如煙：戲班的事專屬支線先說了；「收集故事」其實是在找人 ----------
  const r0 = cp(BOND_EVENTS.ruyan && BOND_EVENTS.ruyan[0]);
  const rA = '我是在戲班裡長大的。', rB = '我自己的故事嘛……';
  if (r0 && r0.some(l => String(l[1]).startsWith(rA)) && r0.some(l => String(l[1]).startsWith(rB))) Order35.bond('ruyan', 0, [{ when: () => mq('ruyan') >= 1,
    lines: r0.filter(l => !String(l[1]).startsWith(rA)).map(l => (String(l[1]).startsWith(rB) ? ['ruyan', '我自己的故事嘛……到台塌那天就停了，沒有下一回。後面該怎麼寫，我也不知道。'] : l)) }]);
  const r2 = cp(BOND_EVENTS.ruyan && BOND_EVENTS.ruyan[2]);
  if (r2) Order35.bond('ruyan', 2, [{ when: () => mq('ruyan') >= 2,
    lines: swap(r2, '我本來打算，等故事收集夠了，就離開這裡。', '我本來打算，等戲單上的名字都圈完了，就離開這裡。') }]);

  // ---------- 金鈴：好感 90 已經替金鼎樓做過一天壽宴（2026-12-24 改，原本是回絕過一次）；娘的字條是專屬支線第三步才收到的 ----------
  Order35.heartEnd('jinling', (L) => {
    let out = L;
    if (bondsOf('jinling') >= 3) out = swap(out, '金鼎樓派人來請金鈴回去掌勺，帶來的聘書比菜單還厚。', '金鼎樓又派人來請金鈴回去掌勺，這回帶來的聘書比菜單還厚。');
    if (mq('jinling') < 3) out = swap(out, '我娘留的字條說，我現在的菜「有味道了」。這個味道，是誰陪我燒焦了一鍋又一鍋才找回來的，你自己心裡清楚！……不准得意！', '這一年，有人說我的菜「有味道了」。這個味道，是誰陪我燒焦了一鍋又一鍋才找回來的，你自己心裡清楚！……不准得意！');
    return out;
  });

  // ---------- 阿牛：娘可能已經在中秋／重陽來過；年底結局時也可能來過 ----------
  Order35.bond('aniu', 2, [{ when: () => erf('anMom'), lines: [
    ['narr', '牛大娘又提著一籃雞蛋，走進了客棧。'],
    ['aniu', '娘！妳怎麼又來了！'],
    ['narr', '「牛兒來信說，掌櫃的教他寫字，還讓他天天吃飽飯。俺沒什麼能報答的，就這籃雞蛋，自家的雞下的，您收下吧。」'],
    ['narr', '這回她還留下了一張蘿蔔排骨湯的方子，那是阿牛從小喝到大的湯。'],
    ['aniu', '少掌櫃，俺這輩子跟定雲來客棧了！']] }]);
  Order35.heartEnd('aniu', (L) => (bondsOf('aniu') >= 3 || erf('anMom')
    ? swap(swap(L,
      '俺想……俺想請俺娘也來吃一碗阿蓮姊的陽春麵。少掌櫃，明年過年，能不能請她來？', '俺想讓俺娘再來吃一碗阿蓮姊的陽春麵。少掌櫃，明年過年，能、能再請她來嗎？'),
      '我想，明年過年的時候，客棧裡大概會多一位笑起來跟阿牛一模一樣的大娘，熱騰騰的陽春麵，一口氣能吃三碗。', '我想，明年過年的時候，牛大娘大概又會笑瞇瞇地上門來，跟阿牛一個樣，熱騰騰的陽春麵，一口氣能吃三碗。')
    : L));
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
      ['haire', '{P}，我在塔上看著你的客棧，看了一整年。看完以後，那一年又從頭來過了。'],
      ['haire', '今年是我自己下了燈塔，走到你的門口。'],
      ['haire', '我等過很多船。這一次換我自己上岸。'],
      hbEnd] },
    // v198：真結局之後的新世界，海若也不記得以前的事（story-11 的 v198newworld 另外有一段）
    { when: () => beatBefore('guiao') && !Final.broken(), lines: [
      ['haire', '{P}，你知道嗎？你不是第一次來燈塔了。'],
      ['haire', '以前有一年，你來過。可是那一年過完以後，一切又從頭來過，我又站回塔上。'],
      ['haire', '今年你又來了。打倒了巨鰲，把我帶上岸。'],
      ['haire', '……我等過很多船。來接我的每次都是你。'],
      hbEnd] },
  ]);
  // ---------- 海若：門口那盞燈是好感 30 的羈絆事件才掛上的（自己上門時好感從 20 起，閒聊可能先到） ----------
  Order35.topic('haire', 1, [
    { when: () => bondsOf('haire') < 1, say: [['haire', '{P}，我那盞燈，這個月燒了三斤燈油。'], ['haire', '要不要我以後半夜就把它熄掉？']] },
  ]);
  // ---------- 海若：上一輪住過客棧的話不是「第一個」冬天；自己上門的那一輪，戀人結局的燈塔 ----------
  Order35.heartEnd('haire', (L) => {
    let out = L;
    if (met('haire') && !Final.broken()) out = swap(out, '{P}，你知道嗎？這是第一個冬天，我不用一個人守著燈。', '{P}，今年冬天，我又不用一個人守著燈了。');
    if (hrSelf()) out = swap(out, '這一年不一樣。你自己走到燈塔下面，抬頭看見了我。', '這一年不一樣。是我自己走到了你的門口。');
    if (!Story.boss('guiao')) out = swap(out, '海若帶你登上燈塔的最頂層。燈還亮著，海眼已經不再轉了。', '海若帶你登上燈塔的最頂層。燈還亮著，底下的海眼一圈一圈地轉。');
    return out;
  });

  // ---------- 莫回：鏡子「第一次照出他」只在專屬支線說（羈絆三的原文改寫後已經不這樣寫，不用再換） ----------
  const ms = MATE_QUESTS.mohui && MATE_QUESTS.mohui.steps;
  if (ms && ms[2] && Array.isArray(ms[2].lines)) Order35.step('mohui', 2, [{ when: () => bondsOf('mohui') >= 3,
    lines: swap(ms[2].lines, '椅子旁邊那面銅鏡裡第一次映出一個白衣人的身影，邊上還有些模糊，眉眼已經看得清了。', '銅鏡裡那個白衣人沒有像上次那樣一晃就不見，這一次連眉眼都看得清楚。') }]);

  // ---------- 鍾晚：門口的銅鈴，羈絆事件和專屬支線各掛一次 ----------
  const zb2 = BOND_EVENTS.zhongwan && BOND_EVENTS.zhongwan[2];
  if (zb2 && zb2.lines.length >= 6) Order35.bond('zhongwan', 2, [{ when: () => mqN('zhongwan') >= 3,
    lines: [['narr', '夜裡，門楣下的銅鈴被風吹得叮叮響。鍾晚站在門邊，看著外面的路。'], ...zb2.lines.slice(3)] }]);
  const zs = MATE_QUESTS.zhongwan && MATE_QUESTS.zhongwan.steps;
  if (zs && zs[2] && Array.isArray(zs[2].lines)) Order35.step('zhongwan', 2, [{ when: () => bondsOf('zhongwan') >= 3,
    lines: zs[2].lines.filter(l => l[1] !== '以後它不用再小聲了。有人推門進來，它就可以好好地響一聲。').map(l =>
      l[1] === '從天闕回來的隔天，鍾晚解下腰間的銅鈴，托在掌心。那枚銅鈴，是用她那口小鐘的鐘舌碎片做的。' ? ['narr', '從天闕回來的隔天，鍾晚站在門口，抬頭看著門楣下那枚銅鈴。鈴是用她那口小鐘的鐘舌碎片做的，也是她自己掛上去的。']
        : l[1] === '我要把它掛在客棧的門上。' ? ['zhongwan', '我要讓它一直掛在客棧的門上。']
          : l[1] === '她踮起腳，把銅鈴繫在門楣下。風一吹，叮鈴一聲，很清脆。' ? ['narr', '她伸手碰了一下銅鈴。叮鈴一聲，清清脆脆。']
            : l) }]);
  // ---------- 鍾晚：心意事件、戀人結局不一定碰上下雪 ----------
  const za = ROMANCE.zhongwan && ROMANCE.zhongwan.ask;
  if (Array.isArray(za)) Order35.romance('zhongwan', 'ask', [{ when: () => !snow(),
    lines: swap(za, '下雪的晚上，客棧打烊了。鍾晚站在門口，拿指尖碰了碰那枚銅鈴。', '打烊以後，鍾晚站在門口，伸出一根手指碰了碰那枚銅鈴。') }]);
  Order35.heartEnd('zhongwan', (L) => (snow() ? L : swap(L, '雪落在銅鈴上，很輕地響了一聲，只有靠在一起的兩個人聽得見。', '夜風吹過，銅鈴很輕地響了一聲，只有靠在一起的兩個人聽得見。')));
  // ---------- 鍾晚：門口還沒有銅鈴（羈絆事件、專屬支線都還沒走到） ----------
  Order35.epi('zhongwan', (tier, text) => {
    if (bondsOf('zhongwan') >= 3 || mqN('zhongwan') >= 3) return text;
    if (tier === '疏遠') return text.replace('門口的銅鈴不見了', '鍾晚的房間空了');
    return text.replace('雲來客棧門口多了一枚小銅鈴，客人推門的時候會「叮」地響一聲。', '鍾晚說，想把腰間那枚小銅鈴掛在客棧門口，讓客人推門的時候「叮」地響一聲。');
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
    if (bondsOf('guqu') < 3) out = swap(out, '他彈起了「雲來」。大堂裡已經沒有客人了，琵琶聲聽起來比平常還要清楚。', '他彈起了一首新曲子。大堂裡已經沒有客人了，琵琶聲聽起來比平常還要清楚。');
    if (mqN('guqu') < 3) out = swap(out, '傍晚，顧曲抱著琵琶在湖邊坐下來。四根弦都接好了，一根也沒有少。', '傍晚，顧曲抱著琵琶在湖邊坐下來。');
    return out;
  });
})();

// ===== fix_A1 =====
// ---------- A1：阿蓮的閒聊——頭幾晚鐵山（一月初三）、青苗（一月初五）還沒來 ----------
Order35.topic('lian', 0, [
  { when: () => !G.companions.shan, opts: [
    { t: '想喝妳熬了三個時辰的那鍋高湯。', aff: 3, re: [['lian', '那我現在就去泡大骨！'], ['lian', '原來少掌櫃有在喝。我還以為都是我自己喝掉的。']] },
    { t: '妳拿手的就好。', aff: 1, re: [['lian', '拿手的？我有四十幾道耶。'], ['lian', '算了，我自己挑一道好了。總比你說「都好」強一點。']] },
    { t: '都好。', aff: -3, re: [['lian', '……那明天就白飯配鹽。反正都好嘛。']] },
  ] },
]);
Order35.topic('lian', 1, [
  { when: () => !G.companions.shan,
    say: [['lian', '料酒又變少了。我在瓶子上畫了線，今天一看，少了兩根手指那麼高。'], ['lian', '少掌櫃，你說是誰偷喝的？']],
    opts: [
      { t: '我去問問看。', aff: 1, re: [['lian', '那你問得委婉一點。說不定人家會說，他是在替我試味道。']] },
      { t: '一點料酒，計較什麼。', aff: -3, re: [['lian', '那是要拿來做醉雞的酒耶。'], ['lian', '下次醉雞要是沒有酒味，客人問起來，少掌櫃就自己去跟人家解釋。']] },
      { t: '換個瓶子，貼張「醋」字。', aff: 3, re: [['lian', '噗。'], ['lian', '這個好。誰要是偷喝到一口醋，臉一定會皺一整個下午。']] },
    ] },
]);
Order35.topic('lian', 2, [
  { when: () => !G.companions.miao, say: [['lian', '我試著做了桃花糕，用的是市集買來的乾花瓣。'], ['lian', '少掌櫃嚐嚐看。哪裡不好吃，要老實說喔。']] },
]);

// ---------- A1：白墨——施粥那一步已經講過策論，羈絆事件不再從頭說 ----------
Order35.bond('mo', 1, [
  { when: () => MateQuest.n('mo') >= 2, lines: [
    ['mo', '掌櫃，上回說的那位考官，說完在下管不了糧倉，當場就把在下的卷子撕了。'],
    ['mo', '在下並不後悔。只是有時候撥著算盤，還是會想，在下讀了這麼多年的書，究竟是為了什麼。'],
    ['player', '這個問題我答不上來。不過在這裡，是{妳|你}的算盤讓大家都有飯吃。'],
    ['mo', '……掌櫃，剛才那句能不能再說一次？在下想抄在帳本的第一頁。哪天又想不通了，翻開來就看得到。'],
  ] },
]);

// ---------- A1：白墨——七月初九的告示：之前已經說過「不考了」或「考場已經考完了」 ----------
Order35.day('s5_exam', (L) => (Story.bonds('mo') >= 3 || MateQuest.n('mo') >= 4)
  ? L.map(l => (l[1] === '掌櫃，在下……想再考一次。這一回，在下想寫一寫在客棧裡看到的東西。'
    ? ['mo', '掌櫃，在下說過不再考了。可是看到這張告示……還是想再考一次。這一回，在下想寫一寫在客棧裡看到的東西。'] : l))
  : L);

// ---------- A1：白墨的好感結局——七月秋闈中了舉人，就不是「從沒上過榜」 ----------
Order35.heartEnd('mo', (L) => (Story.f('moExam') === 'stay'
  ? L.map((l) => (/想貼在門口。您看/.test(l[1]) ? ['mo', '掌櫃，七月貼的那副對聯早就褪色了，那時候在下也不敢落款。所以在下重新寫了一副，想貼在門口。您看，這一回手穩了，一筆都沒有寫歪。'] : l))
  : Story.f('moExamDone')
  ? L.map(l => (l[1] === '在下考了三次科舉，名字從來沒有上過榜。這副對聯上……在下想留一個名字。可以嗎？'
    ? ['mo', '在下考了四次科舉，名字上過一次榜。這副對聯上……在下也想留一個名字。可以嗎？']
    : l[1] === '落第書生白墨，今年總算有一張榜，上面寫著在下的名字了。'
      ? ['mo', '秋闈那張榜，在下看過一眼就收起來了。這一張要掛在門口。'] : l))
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
    lines: swap(jb0.lines, [['屋頂上，胡九娘一個人對著月亮喝酒。', '夜裡，胡九娘靠在窗邊一個人喝酒。']]) }]);

  // ---------- 胡九娘：屋頂上已經說過，請她吃麵的是叔父 ----------
  const jb1 = BOND_EVENTS.jiu && BOND_EVENTS.jiu[1];
  if (jb1) Order35.bond('jiu', 1, [{ when: () => Order35.f('m3Truth'),
    lines: swap(jb1.lines.filter(l => !String(l[1]).startsWith('二十年前，他在這間客棧請奴家吃了一碗麵。')), [
      ['奴家在等一個人。', '奴家在等你叔父回來。'],
      ['他說：「吃飽了，就不疼了。」', '那碗麵端到奴家面前的時候，他說：「吃飽了，就不疼了。」'],
      ['就是你叔父。二十年前，他還在這間客棧的灶房掌勺。說來也巧，他端碗遞麵的樣子，跟五百年前請奴家吃麵的那個人，簡直是一個模子刻出來的。', '那時候他還年輕，也沒比你現在大多少呢。'], ['jiu', '奴家到現在，連一聲謝謝都還沒跟他說過。'],
    ]) }]);

  const MQ = typeof MATE_QUESTS !== 'undefined' && MATE_QUESTS.jiu;
  // ---------- 胡九娘：樑上的祖訓。主線已經說過叔父那碗麵，就把兩碗麵接起來 ----------
  const js2 = MQ && MQ.steps && MQ.steps[2];
  if (js2 && Array.isArray(js2.lines) && js2.lines.some(l => l[0] === 'jiu' && l[1] === '……這個傻子。'))
    Order35.step('jiu', 2, [{ when: () => Order35.f('m3Truth'),
      lines: [...js2.lines, ['jiu', '二十年前，你叔父在這間客棧的灶房掌勺。他端給奴家的那碗麵，照的也是這條規矩。']] }]);
  // ---------- 胡九娘：玄尾倒下的時候，她不一定在場 ----------
  const js5 = MQ && MQ.steps && MQ.steps[5];
  if (js5 && Array.isArray(js5.lines) && js5.lines.some(l => l[1] === '牠倒下去的時候，叫了奴家的小名。五百年了，沒有人那樣叫過。'))
    Order35.step('jiu', 5, [{ when: () => !Order35.f('foxJiu'),
      lines: swap(js5.lines, [['牠倒下去的時候，叫了奴家的小名。五百年了，沒有人那樣叫過。', '牠倒下去那天，奴家心口忽然鬆了一下，還以為是酒喝多了。後來聽你說起才知道，是牠不在了。']]) }]);
  // ---------- v160（作者 2026-12-20）：擺那桌酒之前（或當天）就打倒了玄尾：尾巴不是在牠倒下的那天長的 ----------
  //   foxMq 是打倒玄尾那時候支線走完幾步（explore.js）；還沒走到 5（擺酒那一步還沒做）就是先打倒的。
  //   擺酒那一段結束時演的提示（v100hint 的 mq:jiu:5）也是看那時候打倒了沒，兩邊一致。
  //   這個版本播過，身世最後一句也跟著換（G.dungeon.flags.jiuLate，story-01 的 backstory）
  if (js5 && Array.isArray(js5.lines)) {
    const early = () => { const fm = G.dungeon.flags.foxMq; return Number.isFinite(fm) && fm < 5 && MateQuest.n('jiu') === 5; };
    const fall = (jiu) => jiu ? ['jiu', '那天在祭壇底下，牠倒下去的時候叫了奴家的小名。五百年了，沒有人那樣叫過。'] : ['jiu', '牠倒下去那天，奴家心口忽然鬆了一下，還以為是酒喝多了。後來聽你說起才知道，是牠不在了。'];
    const lateLines = (jiu) => [
      ['narr', '一連幾夜，胡九娘都在屋頂上坐到天亮。那只沒人喝的酒杯，就擺在她身邊。'],
      fall(jiu),
      ['jiu', '那天以後，奴家一直不肯去想。路是牠自己選的，關奴家什麼事。'],
      ['jiu', '擺了那桌酒以後才知道，奴家還在等牠回來喝這一杯。今天天快亮的時候，那杯酒，奴家替牠喝了。'],
      ['narr', '她把膝上那縷新長的白狐毛順過去，又逆著撥回來，撥到天都亮了，才抬起頭看你。'],
      ['jiu', '第九條尾巴，就是那時候長出來的。以前奴家每次靜下來要修它，就會想到牠，想著想著，氣就散了。'],
      ['jiu', '牠倒下那天，這條尾巴一點動靜都沒有，奴家還以為它不會再長了。結果一杯酒下肚，噗地就冒出來，害奴家打翻半壺。'],
      ['jiu', '喏，這縷毛分你，留著做個紀念。別弄丟了，更不准拿去塞枕頭。奴家修了五百年，就只長出這麼一點。'], ['player', '我一定收好。這樣，妳現在真的有九條尾巴了。'], ['jiu', '是呀。以後人家再喊九娘，奴家總算不用心虛了。'],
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
      say: swap(jt2.say, [['今晚月色不錯。', '今晚看不見月亮。'], ['小掌櫃，上屋頂陪奴家坐坐？', '小掌櫃，陪奴家在窗邊坐坐？']]),
      opts: jt2.opts.map(o => (
        o.t === '坐一會兒就下來，明早要開店。' ? Object.assign({}, o, { t: '坐一會兒就好，明早要開店。', re: swap(o.re, [['你們人類，連賞個月都要算時辰。', '你們人類連發呆都要算時辰。']]) })
        : o.t === '好，我帶件披風上去。' ? Object.assign({}, o, { t: '好，我帶件披風過去。' })
        : o)) }]);

  // ---------- 玄塵：屋頂上對著月亮畫符，那天晚上不一定看得到月亮 ----------
  const xb0 = BOND_EVENTS.xuan && BOND_EVENTS.xuan[0];
  if (xb0) Order35.bond('xuan', 0, [{ when: wet,
    lines: swap(xb0.lines, [['夜裡，玄塵坐在屋頂上對著月亮畫符。', '夜裡，玄塵趴在窗台上，就著燈畫符。']]) }]);
})();

// ===== fix_Z =====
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
  'xiefu.2': '要改寫心核裡的規矩，它得先記下很多道菜上桌時客人的表情。',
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
  'miao.1': '青苗夢見有人蹲在地上挖土。老桃樹的根一路伸到河邊去了，帶她去桃溪河畔走走，也許問得出來。',
  'miao.3': '夢裡那個人在說什麼，青苗還是聽不清楚。讓她在田裡多待一陣子吧。',
  'shan.1': '十一年了，鐵山還是不敢去見老周的家人。帶著他出門夜探，讓他散散心吧。',
  // v223：鐵山、姜鐵兒、白芷、呂布、海若、莫回也改成走兩趟，照九娘的寫法各寫兩句
  get 'shan.3'() { return MQTask.count('shan') ? '鐵山每天清早教那孩子練刀。帶著他再去一趟後山礦坑，走到廢棄礦坑那裡吧。' : '話說開了，那孩子還沒走。帶著鐵山去後山礦坑的石場走走吧。'; },
  'jiu.2': '那條尾巴後來怎麼樣了，她還不肯說。她想看客人在這裡喝酒，先讓客棧多賣一些茶酒吧。',
  get 'jiu.3'() { return MQTask.count('jiu') ? '九娘想去狐火溪谷看一個地方。帶著她回狐仙古林，走到溪谷那裡吧。' : '那條尾巴要不要拿回來，她還沒想好。帶著她從狐仙古林的林間小徑走進去看看吧。'; },   // v222：兩趟走的地方不一樣
  get 'tie.2'() { return MQTask.count('tie') ? '好鐵還差一截。帶著她再去後山礦坑，往裡面走到地底暗河吧。' : '劍胚又裂了。她想換一批好鐵再打一次，帶著她去後山礦坑，走到廢棄礦坑找找吧。'; },
  'jinling.2': '那鍋粥的味道找回來了，她想把點心也做出味道。讓客棧多賣些點心吧。',
  'jinling.3': '字條上寫著鄰縣的柳橋頭，她還拿不定主意。帶著她去桃溪村內的夜市走走吧。',
  'shenyan.2': '{她|他}想把那天上山的路再走一次，帶著{她|他}出門夜探吧。',
  'ruyan.1': '她想知道慶雲班的人後來都去了哪裡。帶著她去桃溪村內的夜市問問吧。',
  'ruyan.2': '師姊還是沒有消息。等客棧的客人多起來吧。',
  'aishan.1': '他想讓鎮上的人多嚐嚐沙海的味道。讓客棧多賣一些沙海菜吧。',
  'baizhi.1': '師父的針包，她還是不敢解開',
  get 'baizhi.2'() { return MQTask.count('baizhi') ? '竹林裡太陰暗，那味藥不愛長。帶著她去狐仙古林的林間小徑找找吧。' : '針包解開了，她想去採師父教她認的第一味藥。帶著她去狐仙古林，走到迷霧竹林找找吧。'; },
  'baizhi.3': '師父留下的話，她想好好記下來',
  'baizhi.4': '師父的針包裡還壓著半張沒寫完的方子，她想把它配完',
  'moyu.1': '入秋以後，他想回山腳的舊屋看看',
  'moyu.2': '下雪的晚上，他想在舊屋守一夜，看看東西是誰放的',
  'aniu.1': '一頓少吃三碗，還是湊不出弟弟的學費。讓阿牛在客棧好好上工吧。',
  'aniu.2': '三兩銀子的學費，光靠他一個人扛不動',
  'sunpo.2': '那塊茶餅她還捨不得打開。先把客棧的茶賣得熱鬧一點吧。',
  'hongxiao.2': '最後那個動作，要有人接住她。等客棧的客人多起來，挑一個熱鬧的晚上吧。',
  'xiaoqi.1': '第七枚銅板，師父沒來得及刻。帶著他去桃溪村內的夜市逛逛吧。',
  'xiaoqi.2': '暗格裡的紙條，他一直不敢看。先讓他上工分分心吧。',
  'laohuai.1': '他每天都要去後院看那棵小桃樹好幾回',
  'xiefu.1': '規矩裡沒有寫什麼時候可以停，謝夫不知道該怎麼停下來',
  'xiefu.4': '歸墟深處的那一位，該去會一會了',
  get 'lubu.2'() { return MQTask.count('lubu') ? '到了舊戰場，赤兔還是朝著東邊叫。帶著呂布再去一趟虎牢古關，走上烽火台看看吧。' : '赤兔還是常朝著東邊叫。帶著呂布去虎牢古關，到古關殘道走走吧。'; },
  get 'haire.2'() { return MQTask.count('haire') ? '名冊的頭幾頁夾在燈塔的石縫裡。帶著她去歸墟海眼，走到海眼燈塔吧。' : '名冊泡爛的頭幾頁還夾在燈塔的石縫裡。帶著她去歸墟海眼，先到沉船墳場看看吧。'; },
  'mohui.1': '另外那一半的事，{她|他}還沒有說完',
  get 'mohui.2'() { return MQTask.count('mohui') ? '{她|他}想到戲台那邊看看溫掌櫃他們的臉。帶著莫回去鏡淵，走到回影戲台吧。' : '那件事{她|他}一直不敢告訴溫掌櫃。帶著莫回去鏡淵，到碎鏡長廊走走吧。'; },
  'mohui.3': '{她|他}想贖回一樣舊東西',
  'tiangu.2': '那碗紅豆沙，她擺在灶台上沒動。讓客棧多賣些甜品吧。',
  'hailao.2': '大副問他闖不闖礁門，他沒有回答。帶著海老大去桃溪河畔走走吧。',
  'hailao.3': '舵還替他留著，他想替破浪號出一份力',
  'zhongwan.2': '米酒還要等很多天。讓鍾晚在客棧上工，過一段尋常的日子吧。',
  'guqu.1': '第九疊他還是不敢彈。等客棧的客人多起來再說吧。',
  'guqu.2': '那截斷弦還收在琴盒裡。先讓顧曲在客棧上工一陣子吧。',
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
  // 2026-12-26（作者）：三位砂衛寫出建議等級（等級照這一輪算，story-04 的 finLv）
  // 2026-12-30（作者）：不寫砂衛躲在哪裡，照已經聽到的寫（story-04 的 Final.sandHint）
  { 0: '把逃出去的「砂衛・昨日」找回來，拿到昨日之砂', get 1() { return Final.sandHint('shazuo'); } },
  ['迴廊深處「不散的宴席」：找到那個空位', '往迴廊更深處走走吧。'],
  { 0: '把逃出去的「砂衛・此刻」找回來，拿到此刻之砂', get 1() { return Final.sandHint('shaci'); } },
  ['迴廊深處「無字的書庫」：看書庫盡頭的窗', '往迴廊更深處走走吧。'],
  { 0: '把逃出去的「砂衛・來日」找回來，拿到來日之砂', get 1() { return Final.sandHint('shalai'); } },
  ['迴廊深處「沒有人的客棧」：見到拾光', '往迴廊更深處走走吧。'],
  // v179：拾光還沒說湯勺的事以前，先不寫食仙
  { get 0() { return G.final && !G.final.sxTold && !Final.key('k4') ? '拾光在客棧住下來了' : '迎戰上門的雲中食仙，拿到雲中仙勺'; }, get 1() { return G.final && !G.final.sxTold && !Final.key('k4') ? '{她|他}好像有話想說。照常營業，過幾天看看吧。' : '食仙會親自上門比試料理。把拿手的菜練熟吧。'; } },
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
    if (t.type === 'visit') { const at = MQTask.floorOf(id, t), f = at && DUNGEONS[t.area].floors.find((x) => x.id === at); return `帶著${who}去${f ? f.name : Hint39.area(t.area)}走走吧`; }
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
