// 用途：劍無歸「茶約」、瑤光「星願」任務
// ============================================================
//  v9：傳說夥伴的「極難」戀愛任務（劍無歸「茶約」、瑤光「星願」）
//       ＋ 傳說夥伴要等客棧有空房才會入住
// ============================================================

// ---------------- 心魔頭目 ----------------
Object.assign(ENEMIES, {
  yandemon: { name: '劍心魔', spr: 'soldier', L: 108, tags: ['spirit'], boss: true, mech: 'double', atk: 1.34, hp: 1.47,
    pal: { o: '#08060c', a: '#e8e4f0', b: '#8a2a3a', c: '#ff5060', e: '#ff3040', y: '#c8c0d8' },
    reward: (x) => {
      x.flag('yanDemon', true); x.rep(100); x.affTo('yan', 8); x.potion('elixir', 1);
      return ['白衣的影子慢慢散成了雪。劍無歸把劍收回劍鞘，站在原地，肩膀上積了薄薄一層雪，他也沒有去拍。', '「三百年了。……原來我一直在跟自己打。」', '他彎下腰，從崖邊的積雪裡捧起一把雪，裝進竹筒，再把塞子按緊。', '「這是劍心崖的雪。要泡那壺茶，就差這個了。」', '（劍無歸好感 +8、名聲 +100、九轉還魂丹 ×1）'];
    } },
});
BESTIARY_WHERE.yandemon = ['j3'];
BESTIARY_INFO.yandemon = '劍無歸在劍心崖上留下的心魔。白衣、白髮，劍法和他一模一樣，只是出劍更快、更狠，一點猶豫都沒有。';
BOSS_LOOT.yandemon = () => ['劍心崖的雪（茶約）', '九轉還魂丹 ×1', '劍無歸好感 +8', '名聲 +100'];
MONSTER_TALK.yandemon = { enc: ['你終於帶人來了。'], start: ['三百年了，還想著那壺茶？', '放下吧。'], hurt: ['你的劍，鈍了。'], low: ['你……已經不是一個人了……'], charge: ['一劍封山——'], die: ['……去喝你的茶吧。'] };

// ---------------- 任務資料 ----------------
const HEART_Q = {
  yan: { qid: 'h_yan', name: '茶約・劍無歸' },
  yaoguang: { qid: 'h_yao', name: '星願・瑤光' },
};
const YAO_LAMPS = 7;
const TIANXUAN = {
  name: '天璇', title: '北斗星君', power: 172,
  look: { skin: '#f4e6ec', hair: '#c8d4f0', style: ['long', 'flower'], acc: '#a0e0ff', cloth: '#f4f6ff', clothS: '#b8c4e8', accent: '#5a7ad0', pants: '#4a5a9a' },
  intro: '我是北斗第二星，天璇，瑤光的姊姊。人間的味道值不值得她留下，讓我嚐嚐看。',
  narr: '北斗星君・天璇前來「踢館」！三局兩勝。輸了，瑤光就要跟她回天上。',
  winLine: '人間的菜就是這個味道？有點鹹，又有點甜。難怪瑤光不肯回家。',
  loseLine: '還不夠。天上的瓊漿玉露，比這好上百倍。',
};

// 天璇：一定要仙肴；瑤光的廚藝超過 90 親手做，才有天上的味道
TIANXUAN.power = 205;
TIANXUAN.team = ['天璇', '天權', '玉衡'];
TIANXUAN.judge = { name: '天璇', look: TIANXUAN.look };   // v100：題目是她自己出的、菜也由她自己嚐，說話的人寫成她
TIANXUAN.demand = () => ({ tags: ['甜', '清'], cat: U.pick(['甜品', '茶酒', '湯羹']),
  hint: ['人間的菜我嚐不出好壞。把天上才有的仙肴端上來。', '而且，要由懂得星星的那雙手，親自做給我吃。甜甜的、清清的就好。'],
  special: (r, chef, cook) => r.cuisine !== '仙膳' ? { mul: 0.6, note: '不是仙肴' } : chef === 'yaoguang' && cook > 90 ? { mul: 1.8, note: '星宮的手藝' } : { mul: 1, note: '' } });
TIANXUAN.narr = '北斗星君・天璇前來「踢館」！雙方各出三道菜。輸了，瑤光就要跟她回天上。';


const Hearts = {
  st(id) { G.hearts = G.hearts || {}; return G.hearts[id] || (G.hearts[id] = {}); },
  f(k) { return !!(G.dungeon && G.dungeon.flags && G.dungeon.flags[k]); },
  // 任務進行中（開始了、還沒有結果）
  on(id) { const c = G.companions[id]; return !!(c && Hearts.st(id).start != null && !Hearts.over(id)); },
  over(id) { return G.partner === id || !!(G.family && G.family[id]) || !!(G.confidant && G.confidant[id]); },
  // 任務完成，可以告白了
  ready(id) { return id === 'yan' ? Hearts.f('yanTeaDone') : id === 'yaoguang' ? Hearts.f('yaoDuel') : true; },
  lamps() { return typeof Tales !== 'undefined' ? Tales.countWith('yaoguang') : 0; },
  // 天璇今天會上門嗎
  duelToday() { const H = G.hearts && G.hearts.yaoguang; return !!(H && H.duel != null && G.day >= H.duel && !Hearts.f('yaoDuel') && G.companions.yaoguang && !Hearts.over('yaoguang')); },
  duel(next) { Duel.start(next, TIANXUAN); },
  // 天璇的對決結果
  duelDone(won, chef) {
    const H = Hearts.st('yaoguang');
    if (won) {
      G.dungeon.flags.yaoDuel = true; H.duel = null;
      G.rep += 150;
      const c = G.companions.yaoguang; if (c) Aff.add(c, 10);
      return [['yaoguang', '姊姊……'], [{ name: TIANXUAN.name, look: TIANXUAN.look }, '別哭。北斗少一顆星，天塌不下來。'], [{ name: TIANXUAN.name, look: TIANXUAN.look }, '不過每年七夕，妳要記得做一桌甜品給我們。'], ['narr', '天璇化作一道星光，回天上去了。瑤光握著你的手，握得你手指都疼了。（瑤光好感 +10、名聲 +150）']];
    }
    H.duel = G.day + 5;
    return [[{ name: TIANXUAN.name, look: TIANXUAN.look }, '人間煙火倒有點意思，可惜火候還差了點。五天後我再來一趟。下回我要嚐瑤光親手做的仙肴。'], ['yaoguang', '……對不起，都是因為我。'],
    ['player', '還有五天。這次換妳掌勺，我在旁邊陪妳練。'], ['narr', '（五天後的早上，天璇會再來一次。她要的是仙肴，而且要由瑤光親手做。把瑤光的廚藝練到 900 以上吧）']];
  },
};

// 第 100 點好感時（v103 以前是 95），任務還沒完成：劍無歸可以先拜師；瑤光說心願還沒完成
//   （v45pact 起心意事件不先擋下來，改演 story-06 的 PACT，這兩段不會播，只留著文字）
const HEART_WAIT = {
  yan: () => {
    const c = G.companions.yan, R = ROMANCE.yan;
    return [['narr', '月下，劍無歸把那柄無名斷劍放在你手裡。'], ['yan', '三百年來，我沒收過徒弟。'], ['yan', '你守著這間客棧的樣子，跟我那位故人守著茶攤的時候一模一樣。叫我一聲師父吧。'], ['yan', '還是說，你想要的不是這個？', [
      C('「師父。」（拜師，成為師徒）', () => { G.family = G.family || {}; G.family.yan = true; c.bonds = 4; if (R.gift) R.gift();
        return [...R.family.slice(3), ['narr', `師徒【劍無歸】`]]; }),
      C('「我想要的不只是當你的徒弟。」（繼續「茶約」）', () => [['yan', '……'], ['yan', '那壺茶泡成之前，這種話先別說。'], ['narr', '他轉身走了，走得比平常快，耳根紅著。（完成「茶約・劍無歸」之後，才能聽到他的回答）']]),
    ]]];
  },
  yaoguang: () => {
    const c = G.companions.yaoguang;
    return [['yaoguang', '{P}，我有好多好多話想跟你說……'], ['yaoguang', '可是天上的規矩，我還沒有破。現在說出口，姊姊們就會把我帶走。'], ['yaoguang', '等我把心願完成，好不好？', [
      C('「好，我等妳。」（繼續「星願」）', () => [['yaoguang', '嗯！拉鉤！'], ['narr', '（完成「星願・瑤光」之後，才能聽到她想說的話）']]),
      C('「那就當最好的朋友吧。」', () => { G.confidant = G.confidant || {}; G.confidant.yaoguang = true; c.bonds = 4;
        return [...ROMANCE.yaoguang.no, ['narr', '瑤光成了你最信賴的知己。']]; }),
    ]]];
  },
};

// 任務完成後的告白
const HEART_ASK = {
  yan: {
    ask: [['narr', '下雪的夜裡，劍無歸在後院泡了一壺茶，用的是那天剩下的老樹茶芽。'], ['yan', '三百年前，有個人說要用這種茶替我泡一壺。結果我回去得太晚，他沒有等到我。'], ['yan', '我本來以為，往後的茶，我都得一個人喝了。'], ['yan', '結果那壺歸來茶，是你泡成的。……你那天說的心意，現在還算數嗎？']],
    yes: [['yan', '……傻子。我比你大三百歲，你也不多想一想。'], ['yan', '算了。往後的茶都由你來泡。'], ['narr', '雪落進兩隻茶杯裡，一下子就化了。那天晚上，你們兩個人坐到很晚，把一整壺茶都喝完了。']],
    no: [['yan', '……也好。'], ['yan', '那你就叫我一聲師父。這一聲我等了三百年。'], ['narr', '你成了白髮劍仙唯一的弟子。（少掌櫃體魄、身法 +50）']],
  },
};

(function () {
  const baseHeart = Layers.below('Story.heartEvent', 'hearts', Story);
  Layers.add('Story.heartEvent', 'hearts', function (id) {
    if (id !== 'yan') return baseHeart.call(Story, id);
    // 劍無歸：任務完成且沒有戀人 → 告白；否則照舊拜師
    const c = G.companions.yan, R = ROMANCE.yan, A = HEART_ASK.yan;
    if (!Hearts.ready('yan') || (G.partner && G.partner !== 'yan')) return baseHeart.call(Story, id);
    const lines = A.ask.map(l => [...l]);
    lines[lines.length - 1] = [...lines[lines.length - 1], [
      C('「算數。」（成為戀人）', () => { G.partner = 'yan'; c.aff = 100; for (const k in c.attr) c.attr[k] = Math.min(100, c.attr[k] + 3); G.rep += 50;
        return [...A.yes, ['narr', '你與劍無歸成為了戀人。（劍無歸全能力 +30、名聲 +50）']]; }),
      C('「師父。」（成為師徒）', () => { G.family = G.family || {}; G.family.yan = true; if (R.gift) R.gift(); return [...A.no]; }),
    ]];
    return { lines, note: '心意事件' };
  }, Story);
})();
EPI_TIERS.yan.love = '劍無歸說，孤峰劍冢他不回去了。往後每年下第一場雪的時候，後院應該都會擺出兩隻茶杯。江湖上的人聽說了，也許會上門來討一杯白髮劍仙泡的茶。不過他們大概討不到，因為那壺茶只給一個人喝。';

// ---------------- 早上的劇情 ----------------
STORY_DAYS.push(
  { id: 'h_yan_start', cond: () => { const c = G.companions.yan; return !!c && c.bonds >= 2 && !Hearts.over('yan'); },
    lines: () => [['narr', '清晨，後院飄著茶香。劍無歸一個人坐在石桌前，桌上擺著兩隻茶杯。'], ['player', '等人？我看你擺了兩隻杯子。'], ['yan', '等不到了。三百年前，山下有個擺茶攤的故人。他跟我約好，要用流霞仙島的雲頂茶、劍心崖的雪水，替我泡一壺「歸來茶」。'], ['yan', '他說：「等{你}哪天不想再一個人待著了，就回來喝。」'], ['yan', '等我封好劍冢的山門，下山去找他，山腳的茶攤已經空了。是我回去得太晚，那壺茶沒喝上。'], ['yan', '住進你這間客棧以後，我又常常想起這件事。那壺茶，我還是想喝到。'], ['yan', '流霞仙島遠在東海外面，去一趟不容易。至於劍心崖……那裡有我不想見的東西。'],
    ['player', '劍心崖上有什麼？'], ['narr', '他沒有回答，只把第二隻茶杯推到你面前。杯子還是空的，要等那壺茶泡好了才倒。']],
    now: () => { Hearts.st('yan').start = G.day; } },
  // v216：泡茶用的是摘回來的「老樹茶芽」（只看旗標 yanTeaLeaf），不再用掉倉庫裡的雲頂仙茶（那是平常採得到的食材）
  { id: 'h_yan_tea', cond: () => Hearts.on('yan') && Hearts.f('yanDemon') && !Hearts.f('yanTeaDone') && (G.weather === 'snow' || G.day >= SD(12, 1)),
    lines: () => [['narr', '下雪的早上。從劍心崖帶回來的雪水一直封在罈子裡，今天才打開。你把水煮滾，再把那包老樹茶芽撥進壺裡。你怕把茶泡壞了，手比平常慢了許多。'], ['narr', '茶香飄出後院的時候，劍無歸正好推門出來。他聞到那個味道，一隻手還搭在門板上，就站在那裡不動了。'],
          ['yan', '……就是這個味道。'],
          ['narr', '雪落在他的頭髮上，分不出哪些是雪，哪些是白頭髮。他沒有往前走，也忘了要把門關上。'],
          ['yan', '三百年沒聞過了。我還以為這個味道，早就跟著那個茶攤一起不見了。'],
          ['player', '茶還熱著，過來坐著喝吧。'],
          ['yan', '水溫高了半分，茶葉也多放了兩片。……還過得去。'], ['player', '你教過我，水滾了要先等三口氣再沖。這次我有等。'], ['yan', '嗯，喝得出來。比你第一次泡的好喝多了。'],
          ['yan', '我那位故人說得沒錯，我早就該回來了。一個人待久了，連茶該怎麼喝都忘了。以前他泡的茶我老是嫌，現在想誇他一句，已經來不及了。'],
    ['player', '往後想喝，說一聲就好。雪水用完了，我們再一起上劍心崖去裝。'], ['narr', '他把那壺茶喝得一滴都不剩。住進客棧這麼久，他抬眼看你，頭一回笑了。（劍無歸好感 +8）']],
    now: () => { G.dungeon.flags.yanTeaDone = G.day; const c = G.companions.yan; Aff.add(c, 8); } },
  { id: 'h_yao_start', eve: true, cond: () => { const c = G.companions.yaoguang; return !!c && c.bonds >= 2 && !Hearts.over('yaoguang'); },
    lines: () => [['narr', '夜裡，瑤光坐在屋頂上晃著腿數天上的星星，數亂了又從頭數起。'], ['yaoguang', '{P}，天上的規矩好煩人喔。我出門忘了關星門，天璇姊姊就能唸上三天。最煩的一條是，墜到凡間的星星，到了歲末那天一定要回去。'], ['yaoguang', '除非……我在人間點亮七盞「星燈」。'], ['player', '星燈？那要怎麼點？'], ['yaoguang', '跟心裡最在乎的人，一起去一個沒去過的地方，我的心口就會亮起一盞。'], ['yaoguang', '七盞都亮了，還要到人間最高、離天最近的瑤池去，讓天上的姊姊們看見。'], ['yaoguang', '我不想回去。天上沒有糖葫蘆，也沒有你們。'], ['yaoguang', '你陪我去，好不好？']],
    now: () => { Hearts.st('yaoguang').start = G.day; } },
);

// ---------------- 探索中的事件 ----------------
Object.assign(EX_EVENTS, {
  h_yan_leaf: { hunt: true, floors: ['w2'], weight: 40, cond: (x) => x.with('yan') && Hearts.st('yan').start != null && !x.flag('yanTeaLeaf'), make: (x) => ({
    title: '雲頂老茶樹', text: '桃林的最深處，有一棵老茶樹從雲裡長出來，樹幹上刻著兩個模糊的字。劍無歸站在樹下，伸出手指，照著那兩個字的筆畫慢慢描了一遍。',
    choices: [
      { text: '陪他摘下新芽', fn: () => { x.flag('yanTeaLeaf', true); x.affTo('yan', 5); return '「……是他的名字。原來他真的來過這裡。」劍無歸摘下幾片新芽，用布包好，放進懷裡。（茶約：取得「老樹茶芽」、劍無歸好感 +5）'; } },
    ] }) },
  h_yan_demon: { hunt: true, floors: ['j3'], weight: 40, boss: 'yandemon', cond: (x) => x.with('yan') && Hearts.st('yan').start != null && x.flag('yanTeaLeaf') && !x.boss('yandemon'), make: (x) => ({
    title: '劍心魔', text: '崖邊的巨劍前面，站著一個白衣白髮的人影，長得和劍無歸一模一樣。劍無歸停下腳步：「三百年前，我在這裡把自己的心封進了劍裡。那是我留下來的心魔。」',
    choices: [
      { text: '「我們陪{你}一起。」（迎戰）', fn: () => { x.fight('yandemon'); return '劍無歸拔出了劍。他聽見你們的腳步聲跟在後面，沒有叫你們退開。'; } },
      { text: '先撤退，養足精神再來', fn: () => '人影沒有追上來。它站在原地，看著劍無歸退遠。' },
    ] }) },
  h_yao_pool: { hunt: true, floors: ['w3'], weight: 40, cond: (x) => x.with('yaoguang') && Hearts.on('yaoguang') && Hearts.lamps() >= YAO_LAMPS && !x.flag('yaoPool'), make: (x) => ({
    title: '瑤池星影', text: '瑤池的水平得像一面鏡子，一道波紋都沒有。北斗七星倒映在水上，數來數去只有六顆。瑤光在池邊蹲了下來。',
    choices: [
      { text: '握住瑤光的手', fn: () => { x.flag('yaoPool', true); Hearts.st('yaoguang').duel = G.day + 1; x.affTo('yaoguang', 5);
        return '倒影開口了，那是瑤光的姊姊天璇：「瑤光，妳那七盞燈，真的都點亮了？我倒要看看，是一間什麼樣的破客棧，能把我們北斗七星拐去洗碗。明天一早我親自上門，試試你們的廚藝！」（星願：天璇明天早上會上門比試料理、瑤光好感 +5）'; } },
    ],
    // v233：整段演出來（Talk159.play 看到 acts 就照這個演，演完才執行上面那個選項）
    acts: () => { const TX = { name: TIANXUAN.name, look: TIANXUAN.look, noact: true }; return [
      ['narr', '瑤池的水平得像一面鏡子，一道波紋都沒有。北斗七星倒映在水上，數來數去只有六顆。抬頭看天上，也是六顆。'],
      ['yaoguang', '咦，少了一顆耶。……喔，對喔，少的那一顆就是我。我在這裡嘛。'],
      ['narr', '瑤光蹲在池邊，想看看自己的臉。水裡的倒影忽然變成了另一個少女。'],
      ['yaoguang', '天璇姊姊！妳怎麼在水裡？會不會冷？'],
      [TX, '瑤光，妳那七盞燈，真的都點亮了？'],
      [TX, '燈是亮了，我還是不放心。我倒要看看，是一間什麼樣的破客棧，能把我們北斗七星拐去洗碗。'],
      ['yaoguang', '才不是破客棧！而且洗碗很好玩喔，泡泡裡面有彩虹。'],
      [TX, '明天一早我親自上門，試試你們的廚藝！要是輸了，妳就跟我回天上去。'],
      ['narr', '水面晃了一下，天璇不見了。倒影又變回瑤光自己，眼睛睜得圓圓的。'],
      ['narr', '你握住瑤光的手。她的手有點涼，把你抓得很緊。'],
      ['yaoguang', '{P}，天璇姊姊說要來，就真的會來喔。我還不想回天上去……走，我們先回去刷鍋子！'], ['player', '好，鍋子我跟妳一起刷。不管她的嘴巴有多挑，我都不會讓她把妳帶走。'],
      ['narr', '（星願：天璇明天早上會上門比試料理、瑤光好感 +5）'],
    ]; } }) },
});

// ---------------- 任務 ----------------
QUESTS.push(
  { id: 'h_yan', kind: 'side', name: HEART_Q.yan.name, cast: ['yan'], reward: '劍無歸的心意', teaser: '',
    desc: '三百年前，有人跟劍無歸約好，要用流霞仙島的雲頂茶、劍心崖的雪水泡一壺「歸來茶」。可是那個人沒有等到他。',
    started: () => Hearts.st('yan').start != null,
    steps: [
      { text: '聽劍無歸說起三百年前的茶約', done: () => Hearts.st('yan').start != null },
      { text: '帶劍無歸到流霞仙島「蟠桃仙林」，找到雲頂老茶樹', done: () => Hearts.f('yanTeaLeaf'), get hint() { return XiaRoute.open() ? '劍無歸要同行' : '還沒找到去流霞仙島的路；劍無歸要同行'; } },
      { text: '帶劍無歸到孤峰劍冢「劍心崖」，斬斷他的心魔', done: () => Hearts.f('yanDemon'), hint: '劍無歸要同行。劍心魔 Lv108，每回合連擊兩次' },
      { text: '在下雪的早上泡一壺「歸來茶」', done: () => Hearts.f('yanTeaDone'), hint: '十月起的雪天早上（十二月起不看天氣）' },
      { text: '和劍無歸的交情夠深', done: () => !!G.companions.yan && G.companions.yan.aff >= 100, hint: '聊天、送他愛吃的（醇、清）' },
    ] },
  { id: 'h_yao', kind: 'side', name: HEART_Q.yaoguang.name, cast: ['yaoguang'], reward: '瑤光的心意', teaser: '',
    desc: '墜到凡間的星星，除夕一定要回到天上。除非她在人間點亮七盞星燈，再讓天上的姊姊們看見。',
    started: () => Hearts.st('yaoguang').start != null,
    steps: [
      { text: '聽瑤光說起天上的規矩', done: () => Hearts.st('yaoguang').start != null },
      { text: () => `和瑤光一起走過七個不同的地方（星燈 ${Math.min(YAO_LAMPS, Hearts.lamps())}／${YAO_LAMPS}）`, done: () => Hearts.lamps() >= YAO_LAMPS, hint: '夜間探索帶瑤光同行；每張地圖第一次一起去的時候，會點亮一盞' },
      { text: '帶瑤光到流霞仙島「雲頂瑤池」', done: () => Hearts.f('yaoPool'), get hint() { return `七盞星燈都亮了之後，瑤光要同行${XiaRoute.open() ? '' : '；還沒找到去流霞仙島的路'}`; } },
      { text: '在料理對決中贏過天璇', done: () => Hearts.f('yaoDuel'), hint: '天璇會在開店前上門（實力 205，比十二月的踢館還強）；輸了的話，五天後會再來' },
      { text: '和瑤光的交情夠深', done: () => !!G.companions.yaoguang && G.companions.yaoguang.aff >= 100, hint: '聊天、送她愛吃的（甜、清）' },
    ] },
);
QUEST.h_yan = QUESTS[QUESTS.length - 2];
QUEST.h_yao = QUESTS[QUESTS.length - 1];

// 料理對決：天璇（特別的挑戰者，不算每月踢館）
if (typeof Duel !== 'undefined') Duel.finishSpecial = function (won) {
  for (const id of new Set((this.slots || [{ chef: this.chef }]).map(s => s.chef))) {
    const c = G.companions[id];
    c.attr.cook = Math.min(100, c.attr.cook + (won ? 2 : 1));
    if (won && id !== 'player') Aff.add(c, 5);
  }
  const sp = this.sp; this.sp = null;
  this.result = { won, repDelta: 0, special: true };
  const lines = [[{ name: sp.name, look: sp.look }, won ? sp.winLine : sp.loseLine], ['narr', `（總分 ${this.sumMine} : ${this.sumTheirs}）`], ...Hearts.duelDone(won, this.chef)];
  UI.closeModal();
  UI.dialog(lines, () => { UI.renderTop(); const cb = this.onDone; this.onDone = null; cb && cb(); });
};

// ---------------- 傳說夥伴：解鎖的隔天、有空房才入住（v13：三天 → 隔天） ----------------
for (const id of Object.keys(LEGENDS)) LEGENDS[id].arrive = 1;
// 房間：occ = 'L:id' 表示傳說來客住著；hold = 'L:id' 表示今天退房的房間已經被他訂下，房客一走就住進去
Legends.roomOf = (id) => G.rooms.findIndex(r => r.occ === 'L:' + id || r.hold === 'L:' + id);
Legends.freeRoom = () => { const i = G.rooms.findIndex(r => !r.occ && !r.hold && !r.dirty); return i >= 0 ? i : G.rooms.findIndex(r => !r.occ && !r.hold); };
Legends.leavingRoom = () => G.rooms.findIndex(r => !r.hold && typeof r.occ === 'number' && (G.lodgers.find(l => l.id === r.occ) || {}).checkout);
// 住進客房（沒有空房就訂下今天退房的那一間）／退房。v184：兩位合不來的傳說夥伴也用這兩個（story-11 的 Pair184）
Legends.takeRoom = (id) => {
  if (Legends.roomOf(id) >= 0) return;
  const i = Legends.freeRoom();
  if (i >= 0) { G.rooms[i].occ = 'L:' + id; G.rooms[i].dirty = false; return; }
  const j = Legends.leavingRoom();
  if (j >= 0) G.rooms[j].hold = 'L:' + id;
};
Legends.leaveRoom = (id) => {
  for (const r of G.rooms) {
    if (r.occ === 'L:' + id) { r.occ = null; r.dirty = true; }
    if (r.hold === 'L:' + id) delete r.hold;
  }
};
for (const id of Object.keys(LEGENDS)) {
  const ev = STORY_DAYS.find(e => e.id === 'legend_' + id);
  if (!ev) continue;
  const c0 = ev.cond, n0 = ev.now;
  ev.cond = () => c0() && (Legends.roomOf(id) >= 0 || Legends.freeRoom() >= 0 || Legends.leavingRoom() >= 0);
  ev.now = () => { n0(); Legends.takeRoom(id); };
}
(function () {
  const base = Layers.below('Legends.talk', 'hearts', Legends);
  Layers.add('Legends.talk', 'hearts', function (id) {
    const out = base.call(Legends, id);
    if (G.companions[id]) Legends.leaveRoom(id);
    return out;
  }, Legends);
  // 房客退房：訂下這間房的傳說來客馬上住進去
  const rm = Layers.below('State.removeLodger', 'hearts', State);
  Layers.add('State.removeLodger', 'hearts', function (l, dirty) {
    rm.call(State, l, dirty);
    const r = G.rooms[l.room];
    if (r && r.hold && !r.occ) { r.occ = r.hold; delete r.hold; r.dirty = false; }
  }, State);
})();
for (const k of ['l_xiefu', 'l_yan', 'l_yaoguang', 'l_lubu']) {
  const q = QUEST[k]; if (q && q.steps[3]) q.steps[3].hint = '打倒頭目的隔天早上；客棧要有空房才會住進來（客房滿了，就等到有空房的那天）';
}
GenderText.add(HEART_WAIT, HEART_ASK);
