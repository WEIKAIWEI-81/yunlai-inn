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
    ['tie', '我爹是鑄劍師，他打了一輩子的劍，最後那一把卻沒能打完。他說，還缺一塊天外隕鐵。'],
    ['tie', '結果隕鐵一到手，我盯著它看了半宿，反倒不敢輕易落錘鑄劍，只切了塊邊角料先打了把菜刀試試火候。'],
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
    ['narr', '後院那棵小桃樹，枝頭又綴滿了花苞。'],
    ['laohuai', '又要開了……結過一回果，它就認得這塊地了。'],
    ['laohuai', '老頭子這把年紀，本來以為不會再種出什麼了。'],
    ['laohuai', '往後每年開花，你們都要記得，這是雲來客棧的樹。'],
    ['narr', '槐伯在樹下擺了一個蜂箱。從此，客棧的後院每天都有蜜蜂嗡嗡地飛。']] },
]);
// ---------- 顧曲：呂布、孫婆婆不一定在客棧 ----------
Order35.step('guqu', 1, [
  { when: () => !(G.companions.lubu && G.companions.sunpo), lines: [
    ['narr', '顧曲閉著眼坐在大堂角落，手指在桌面上輕輕點著，眉頭時皺時鬆。'],
    ['guqu', '少掌櫃，你聽。灶上的鍋鏟是工整的四拍子，算盤永遠搶半拍，至於跑堂的腳步——根本沒在拍子上，偶爾還附帶一聲瓷盤落地的定音鼓。'],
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
    lines: yg2.lines.map(l => (l[0] === 'jinling' ? ['lian', '……這樣的擺盤，阿蓮連想都沒有想過。'] : l)) }]);

  // ---------- 謝夫：支線裡已經把「家人」登錄為雲來客棧全員 ----------
  const xf = ROMANCE.xiefu && ROMANCE.xiefu.family;
  if (xf) Order35.romance('xiefu', 'family', [{ when: () => MateQuest.n('xiefu') >= 3,
    lines: xf.map(l => (l[1].startsWith('謝夫發現心核裡還有一格是空的') ? ['xiefu', '「家人」那一格，登錄的是雲來客棧全員。可是謝夫發現，排在第一個的名字，一直是少掌櫃。這樣登錄，正確嗎？'] : l)) }]);

  // ---------- 甜姑：二周目起自己找上門的那一輪，沒有踢館過 ----------
  const tq = MATE_QUESTS.tiangu && MATE_QUESTS.tiangu.steps;
  if (tq && tq[2]) Order35.step('tiangu', 2, [{ when: () => recalled('tiangu'),
    lines: swap(tq[2].lines, '少掌櫃，我跟你說個祕密喔。踢館那天，我是故意挑你們的。', '少掌櫃，我跟你說個祕密喔。那天晚上我說是腳自己拐過來的——其實我出門的時候，是想找人踢館。') }]);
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
      if (met) L = swap(L, '二十年了。要等到本座離開，他才肯寫這兩個字。', '上回寫在字條上。這回，他自己來了。');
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
    lines: swap(xq[2].lines, '替本座帶一句話給教主。「好不好吃，要說一聲。不說的話，下次就沒有了。」', '替本座帶一句話給教主。「想吃，自己來。不來的話，下次就沒有了。」') }]);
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

// ---------- 艾山：駝隊已經走了（好感 90 那次，或九月起），送別宴改成駝隊回程路過 ----------
Order35.step('aishan', 4, [
  { when: () => Story.bonds('aishan') >= 3 || G.day >= SD(9, 1), lines: [
    ['aishan', '少掌櫃！那支駝隊從西邊回來了，可是他們在鎮上只歇一宿。今晚我要烤一隻全羊，替兄弟們餞行！'],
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
  if (s0 && s0.length >= 6) Order35.bond('shenyan', 0, [{ when: () => mq('shenyan') >= 1,
    lines: s0.map((l, i) => (i === 2 ? ['shenyan', '我一閉上眼睛，看見的就是那把柴刀。'] : l)) }]);
  // 好感 90 已經推過一次調職，年底再推一次
  Order35.heartEnd('shenyan', (L) => (bondsOf('shenyan') >= 3 ? swap(L, '縣衙要調我回城。我……推了。', '縣衙又要調我回城。我……又推了。') : L));
  // 腰牌是好感 90 那次才掛上櫃檯的
  Order35.epi('shenyan', (tier, text) => ((tier === '摯友' || tier === '知己') && bondsOf('shenyan') < 3
    ? text.replace('櫃檯上那塊腰牌，成了比門神還靈的護身符。', '有沈捕頭在，鎮上連偷雞的都少了。') : text));

  // ---------- 柳如煙：戲班的事專屬支線先說了；「收集故事」其實是在找人 ----------
  const r0 = cp(BOND_EVENTS.ruyan && BOND_EVENTS.ruyan[0]);
  if (r0 && r0.length >= 6) Order35.bond('ruyan', 0, [{ when: () => mq('ruyan') >= 1,
    lines: r0.filter((l, i) => i !== 2).map((l, i) => (i === 2 ? ['ruyan', '我自己的故事……好像一直停在台塌的那天。'] : l)) }]);
  const r2 = cp(BOND_EVENTS.ruyan && BOND_EVENTS.ruyan[2]);
  if (r2) Order35.bond('ruyan', 2, [{ when: () => mq('ruyan') >= 2,
    lines: swap(r2, '我本來打算，等故事收集夠了就離開。', '我本來打算，等戲單上的名字都圈上了就離開。') }]);

  // ---------- 金鈴：好感 90 已經回絕過金鼎樓一次；「有味道了」是她娘說的 ----------
  Order35.heartEnd('jinling', (L) => {
    let out = L;
    if (bondsOf('jinling') >= 3) out = swap(out, '金鼎樓派人來請金鈴回去掌勺，帶來的聘書比菜單還厚。', '金鼎樓又派人來請金鈴回去掌勺，這回帶來的聘書比菜單還厚。');
    if (mq('jinling') >= 3) out = swap(out, '這一年，有人說我的菜「有味道了」。……是誰說的，你自己清楚。不准得意！', '這一年，我娘說我的菜「有味道了」。……味道是打哪兒來的，你自己清楚。不准得意！');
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
      '我想，等到明年過年，客棧裡大概會多出一位笑起來跟阿牛一模一樣的老太太，一口氣吃下三碗熱騰騰的陽春麵吧。', '我想，等到明年過年，牛大娘大概又會笑瞇瞇地登門，跟阿牛一模一樣地一口氣吃下三碗熱騰騰的陽春麵吧。')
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
      L = L.filter(l => l[1] !== '你告訴九娘，玄尾早就被你們收拾了。九娘愣了半晌，又哭又笑：「……白操心了。」');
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
    { when: () => beatBefore('guiao'), lines: [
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
    if (met('haire')) out = swap(out, '少掌櫃，你知道嗎？這是第一個不用一個人守的冬天。', '少掌櫃，你知道嗎？今年冬天，又不用一個人守了。');
    if (hrSelf()) out = swap(out, '這一次不一樣。這一次，是你走到燈塔下面，抬頭看見了我。', '這一次不一樣。這一次，是我自己走到了你的門口。');
    if (!Story.boss('guiao')) out = swap(out, '海若帶你登上燈塔的最頂層。燈還亮著，海眼已經不再轉了。', '海若帶你登上燈塔的最頂層。燈還亮著，海眼在底下慢慢地轉。');
    return out;
  });

  // ---------- 莫回：鏡子「第一次照出他」，羈絆事件和專屬支線各說一次 ----------
  const mb2 = BOND_EVENTS.mohui && BOND_EVENTS.mohui[2];
  if (mb2) Order35.bond('mohui', 2, [{ when: () => mqN('mohui') >= 3,
    lines: swap(mb2.lines, '那天，櫃檯後的鏡子第一次照出了莫回自己。他對著鏡子看了很久，伸手把頭髮撥好。', '那天，莫回對著櫃檯後的鏡子看了很久，伸手把頭髮撥好。') }]);
  const ms = MATE_QUESTS.mohui && MATE_QUESTS.mohui.steps;
  if (ms && ms[2] && Array.isArray(ms[2].lines)) Order35.step('mohui', 2, [{ when: () => bondsOf('mohui') >= 3,
    lines: swap(ms[2].lines, '他掌心的鏡痕亮了一下，慢慢淡去。銅鏡裡，第一次映出了一個白衣人的身影——有些模糊，但確實在那裡。', '他掌心的鏡痕亮了一下，慢慢淡去。銅鏡裡那個白衣人的身影，比平常清楚了一些。')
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
    ['mo', '……掌櫃這一句話，勝過在下讀十年書。'],
  ] },
]);

// ---------- A1：白墨——七月初三的告示：之前已經說過「不考了」或「考場已經考完了」 ----------
Order35.day('s5_exam', (L) => (Story.bonds('mo') >= 3 || MateQuest.n('mo') >= 4)
  ? L.map(l => (l[1] === '掌櫃，在下……想再考一次。這回不抄聖賢書了，想寫寫在客棧裡看到的東西。'
    ? ['mo', '掌櫃，在下說過不再考了。可是看到這張告示……在下還是想再考一次。這一回在下不抄聖賢書了，想寫一寫在客棧裡看到的東西。'] : l))
  : L);

// ---------- A1：白墨的好感結局——七月秋闈中了舉人，就不是「從沒上過榜」 ----------
Order35.heartEnd('mo', (L) => (Story.f('moExamDone')
  ? L.map(l => (l[1] === '在下考了三次科舉，名字從沒上過榜。可這塊招牌底下……在下想留個名字。可以嗎？'
    ? ['mo', '在下考了四回科舉，名字上過一回榜。可是在這塊招牌底下……在下也想留個名字。可以嗎？']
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
    lines: swap(jb0.lines, [['屋頂上，胡九娘一個人對著月亮喝酒。', '夜裡，胡九娘倚在窗邊，獨自飲酒。']]) }]);

  // ---------- 胡九娘：主線九月初五已經說過，請她吃麵的是叔父 ----------
  const jb1 = BOND_EVENTS.jiu && BOND_EVENTS.jiu[1];
  if (jb1) Order35.bond('jiu', 1, [{ when: () => Order35.f('m3Truth'),
    lines: swap(jb1.lines.filter(l => !String(l[1]).startsWith('很久以前，他在這間客棧請我吃了一碗麵。')), [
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
  return [...L.slice(0, i + 1), ['jiu', '五百年前是雲家的祖先，二十年前是在灶房掌勺的你叔父。……我欠雲家的，是兩碗麵。'], ...L.slice(i + 1)];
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
