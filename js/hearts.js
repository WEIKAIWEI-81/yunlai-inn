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
      return ['白衣的影子一點一點散成了雪。劍無歸收劍入鞘，站了很久。', '「……三百年。原來我一直在跟自己打。」', '他彎下腰，從崖邊的積雪裡捧起一把雪，裝進竹筒。', '「劍心崖的雪。泡茶，就差這個了。」', '（劍無歸好感 +8、名聲 +100、九轉還魂丹 ×1）'];
    } },
});
BESTIARY_WHERE.yandemon = ['j3'];
BESTIARY_INFO.yandemon = '劍無歸在劍心崖上留下的心魔。白衣、白髮，劍法和他一模一樣，只是出劍更快、更狠，連一點猶豫都沒有。';
BOSS_LOOT.yandemon = () => ['劍心崖的雪（茶約）', '九轉還魂丹 ×1', '劍無歸好感 +8', '名聲 +100'];
MONSTER_TALK.yandemon = { enc: ['……你終於帶人來了。'], start: ['三百年了，還想著那壺茶？', '放下吧。'], hurt: ['你的劍，變鈍了。'], low: ['原來……你已經不是一個人了……'], charge: ['一劍封山——'], die: ['……去喝你的茶吧。'] };

// ---------------- 任務資料 ----------------
const HEART_Q = {
  yan: { qid: 'h_yan', name: '茶約・劍無歸' },
  yaoguang: { qid: 'h_yao', name: '星願・瑤光' },
};
const YAO_LAMPS = 7;
const TIANXUAN = {
  name: '天璇', title: '北斗星君', power: 172,
  look: { skin: '#f4e6ec', hair: '#c8d4f0', style: ['long', 'flower'], acc: '#a0e0ff', cloth: '#f4f6ff', clothS: '#b8c4e8', accent: '#5a7ad0', pants: '#4a5a9a' },
  intro: '我是北斗第二星，天璇。瑤光的姊姊。讓我嚐嚐看，人間的味道值不值得她留下。',
  narr: '北斗星君・天璇前來「踢館」！三局兩勝。輸了，瑤光就要跟她回天上。',
  winLine: '……人間的菜，原來是這個味道。有點鹹，又有點甜。我好像有點懂瑤光了。',
  loseLine: '還不夠。天上的瓊漿玉露，比這好上百倍。',
};

// 天璇：一定要仙肴；瑤光的廚藝超過 90 親手做，才有天上的味道
TIANXUAN.power = 205;
TIANXUAN.team = ['天璇', '天權', '玉衡'];
TIANXUAN.judge = { name: '天璇', look: TIANXUAN.look };   // v100：題目是她自己出的、菜也由她自己嚐，說話的人寫成她
TIANXUAN.demand = () => ({ tags: ['甜', '清'], cat: U.pick(['甜品', '茶酒', '湯羹']),
  hint: ['人間的菜，我嚐不出好壞。我想嚐的，是天上才有的仙肴。', '而且，要由懂得星星的那雙手，親自做給我吃。甜甜的、清清的就好。'],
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
  // v138：第七盞燈是哪一天點亮的（Tales 記的是第一次同行那天 +1）；還沒七盞、或舊存檔記的不是數字就回傳 null
  lamp7Day() {
    if (typeof Tales === 'undefined' || typeof TALE_AREAS === 'undefined') return null;
    const B = Tales.book(), ds = TALE_AREAS.map(a => B['yaoguang:' + a]).filter(Number.isFinite).sort((a, b) => a - b);
    return ds.length >= YAO_LAMPS ? ds[YAO_LAMPS - 1] - 1 : null;
  },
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
      return [['yaoguang', '姊姊……'], [{ name: TIANXUAN.name, look: TIANXUAN.look }, '別哭。北斗少一顆星，天不會塌的。'], [{ name: TIANXUAN.name, look: TIANXUAN.look }, '不過每年七夕，妳要記得做一桌甜品給我們。'], ['narr', '天璇化作一道星光回到了天上。瑤光握著你的手，握得很緊。（瑤光好感 +10、名聲 +150）']];
    }
    H.duel = G.day + 5;
    return [[{ name: TIANXUAN.name, look: TIANXUAN.look }, '人間煙火倒是有點意思，可惜火候還差了點。五天後我再來一趟。下回，我要嚐瑤光親手做的仙肴。'], ['yaoguang', '……對不起，都是因為我。'],
    ['player', '還有五天。這次換妳掌勺，我在旁邊陪妳練。'], ['narr', '（五天後的早上，天璇會再來一次。她要的是仙肴，而且要由瑤光親手做。把瑤光的廚藝練到 900 以上吧）']];
  },
};

// 第 100 點好感時（v103 以前是 95），任務還沒完成：劍無歸可以先拜師；瑤光說心願還沒完成
const HEART_WAIT = {
  yan: () => {
    const c = G.companions.yan, R = ROMANCE.yan;
    return [['narr', '月下，劍無歸把那柄無名斷劍放在你手裡。'], ['yan', '這三百年來，我沒有收過徒弟。'], ['yan', '你守著這間客棧的樣子，跟我那位故人守著茶攤的時候一模一樣。所以，你就叫我一聲師父吧。'], ['yan', '還是說，你想要的不是這個？', [
      C('「師父。」（拜師，成為師徒）', () => { G.family = G.family || {}; G.family.yan = true; c.bonds = 4; if (R.gift) R.gift();
        return [...R.family.slice(3), ['narr', `師徒【劍無歸】`]]; }),
      C('「我想要的，不只是當你的徒弟。」（繼續「茶約」）', () => [['yan', '……'], ['yan', '在那壺茶泡成之前，你先別說這種話。'], ['narr', '他轉身走了，耳根卻有點紅。（完成「茶約・劍無歸」之後，才能聽到他的回答）']]),
    ]]];
  },
  yaoguang: () => {
    const c = G.companions.yaoguang;
    return [['yaoguang', '{P}，我有好多好多話想跟你說……'], ['yaoguang', '可是天上的規矩，我還沒有破。如果現在說出口，姊姊們就會把我帶走。'], ['yaoguang', '等我把心願完成，好不好？', [
      C('「好，我等妳。」（繼續「星願」）', () => [['yaoguang', '嗯！拉鉤！'], ['narr', '（完成「星願・瑤光」之後，才能聽到她想說的話）']]),
      C('「那就當最好的朋友吧。」', () => { G.confidant = G.confidant || {}; G.confidant.yaoguang = true; c.bonds = 4;
        return [...ROMANCE.yaoguang.no, ['narr', '瑤光成了你最信賴的知己。']]; }),
    ]]];
  },
};

// 任務完成後的告白
const HEART_ASK = {
  yan: {
    ask: [['narr', '下雪的夜裡，劍無歸在後院泡了一壺茶。用的是那天剩下的雲頂仙茶。'], ['yan', '三百年前，有個人說要用這種茶替我泡一壺。可是他沒有等到我。'], ['yan', '我本來以為，我會一個人喝這壺茶，一直喝到天荒地老。'], ['yan', '……可是那壺歸來茶，最後是你泡成的。你那天說的心意，現在還算數嗎？']],
    yes: [['yan', '……傻子。我比你大三百歲。'], ['yan', '算了。那往後的茶，就都由你來泡吧。'], ['narr', '雪落在兩隻茶杯裡，很快就化了。']],
    no: [['yan', '……也好。'], ['yan', '那你就叫我一聲師父。這一聲，我等了三百年。'], ['narr', '你成了白髮劍仙唯一的弟子。（少掌櫃體魄、身法 +50）']],
  },
};

// 第 100 點好感（v103 以前是 95）：任務沒完成就先擋下（UI.checkBond 一開頭會問這裡；回傳要播的對話，或 'skip'，或 null＝照常）
Hearts.gate = function (id) {
  const c = G.companions[id];
  if (!HEART_Q[id] || !c || c.bonds !== 3 || c.aff < 100 || Hearts.over(id) || Hearts.ready(id) || (G.partner && G.partner !== id)) return null;
  const H = Hearts.st(id);
  if (H.wait != null) return 'skip';
  H.wait = G.day;
  return HEART_WAIT[id]();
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
EPI_TIERS.yan.love = '劍無歸說他不回孤峰劍冢了。往後每年初雪，後院應該都會擺出兩隻茶杯。江湖上的人也許會說，白髮劍仙泡的茶，只給一個人喝。';

// ---------------- 早上的劇情 ----------------
STORY_DAYS.push(
  { id: 'h_yan_start', cond: () => { const c = G.companions.yan; return !!c && c.bonds >= 2 && !Hearts.over('yan'); },
    lines: () => [['narr', '清晨，後院飄著茶香。劍無歸一個人坐在石桌前，桌上擺著兩隻茶杯。'], ['player', '在等人嗎？'], ['yan', '……三百年前，山下擺茶攤的那位故人跟我約好，要用流霞仙島的雲頂茶和劍心崖的雪水，替我泡一壺「歸來茶」。'], ['yan', '他說：「等你哪天不想再一個人了，就回來喝。」'], ['yan', '可等我封了劍冢山門、再下山找他的時候，山腳的茶攤早就空了。那壺茶，到最後還是沒能喝上。'], ['yan', '流霞仙島，凡人是上不去的。至於劍心崖……那裡有我不想見到的東西。'],
    ['player', '劍心崖那裡有什麼？'], ['narr', '他把第二隻茶杯推到你面前，裡面是空的。']],
    now: () => { Hearts.st('yan').start = G.day; } },
  { id: 'h_yan_tea', cond: () => Hearts.on('yan') && Hearts.f('yanDemon') && !Hearts.f('yanTeaDone') && (G.stock.cloudtea || 0) >= 1 && (G.weather === 'snow' || G.day >= SD(12, 1)),
    lines: () => [['narr', '初雪的早上。你把從劍心崖帶回來、一直封著的雪水煮開，再把雲頂仙茶輕輕放進壺裡。'], ['narr', '茶香飄出後院的時候，劍無歸正好推門出來。他愣在門口，很久沒有說話。'], ['yan', '……就是這個味道。水溫高了半分，茶葉也多放了兩片……不過，還算湊合。'], ['yan', '那個人說得沒錯，我是該回來的。一個人待久了，連茶要怎麼喝都會忘記。'],
    ['player', '往後你想喝，說一聲就好。雪水我存了好幾罈。'], ['narr', '他喝完了那壺茶，第一次對你笑了。（劍無歸好感 +8）']],
    now: () => { G.stock.cloudtea--; G.dungeon.flags.yanTeaDone = G.day; const c = G.companions.yan; Aff.add(c, 8); } },
  { id: 'h_yao_start', eve: true, cond: () => { const c = G.companions.yaoguang; return !!c && c.bonds >= 2 && !Hearts.over('yaoguang'); },
    lines: () => [['narr', '夜裡，瑤光坐在屋頂上，晃著腿數天上的星星。'], ['yaoguang', '{P}，天上的規矩煩死人了，連我出門忘關星門都要被天璇姊姊唸三天……最麻煩的一條是，墜到凡間的星星，到了歲末那天一定要回去。'], ['yaoguang', '除非……在人間點亮七盞「星燈」。'], ['player', '星燈？'], ['yaoguang', '只要跟心裡最在乎的人一起去一個沒去過的地方，我的心口就會亮起一盞。'], ['yaoguang', '等七盞都亮了，還要到人間最高、離天最近的瑤池去，讓天上的姊姊們看見。'], ['yaoguang', '……你願意陪我嗎？']],
    now: () => { Hearts.st('yaoguang').start = G.day; } },
);

// ---------------- 探索中的事件 ----------------
Object.assign(EX_EVENTS, {
  // v138：茶約說好的隔天以後才找得到老茶樹；七盞燈點齊、說好去瑤池的隔天以後才看得到星影
  h_yan_leaf: { floors: ['w2'], weight: 40, cond: (x) => x.with('yan') && Hearts.st('yan').start != null && G.day > Hearts.st('yan').start && !x.flag('yanTeaLeaf'), make: (x) => ({
    title: '雲頂老茶樹', text: '桃林最深處，一棵老茶樹從雲裡長出來，樹幹上刻著兩個模糊的字。劍無歸站在樹下，伸手摸了摸那兩個字。',
    choices: [
      { text: '陪他摘下新芽', fn: () => { x.flag('yanTeaLeaf', true); x.item('cloudtea', 1); x.affTo('yan', 5); return '「……是他的名字。」劍無歸小心地摘下幾片新芽，用布包好。（茶約：取得雲頂老茶樹的新芽、雲頂仙茶 ×1、劍無歸好感 +5）'; } },
    ] }) },
  h_yan_demon: { floors: ['j3'], weight: 40, boss: 'yandemon', cond: (x) => x.with('yan') && Hearts.st('yan').start != null && x.flag('yanTeaLeaf') && !x.boss('yandemon'), make: (x) => ({
    title: '劍心魔', text: '崖邊的巨劍前面，站著一個白衣白髮的人影，長得和劍無歸一模一樣。劍無歸停下腳步：「三百年前，我就是在這裡把自己的心封進劍裡的。那是我留下來的心魔。」',
    choices: [
      { text: '「我們陪你一起。」（迎戰）', fn: () => { x.fight('yandemon'); return '劍無歸拔出了劍。這一次，他不是一個人。'; } },
      { text: '先撤退，養足精神再來', fn: () => '人影沒有追上來。它只是站在原地，看著劍無歸。' },
    ] }) },
  h_yao_pool: { floors: ['w3'], weight: 40, cond: (x) => x.with('yaoguang') && Hearts.on('yaoguang') && Hearts.lamps() >= YAO_LAMPS && !x.flag('yaoPool')
      && G.day > (Number.isFinite(Hearts.st('yaoguang').start) ? Hearts.st('yaoguang').start : -1) && G.day > (Number.isFinite(Hearts.lamp7Day()) ? Hearts.lamp7Day() : -1), make: (x) => ({
    title: '瑤池星影', text: '池水靜得像一面鏡子，北斗七星倒映在水面上，可是只有六顆。瑤光蹲在池邊，水裡的倒影忽然變成了另一個少女。',
    choices: [
      { text: '握住瑤光的手', fn: () => { x.flag('yaoPool', true); Hearts.st('yaoguang').duel = G.day + 1; x.affTo('yaoguang', 5);
        return '倒影開口了，那是瑤光的姊姊天璇：「瑤光，七盞燈都亮了？……我倒要看看，是一間什麼樣的破客棧，能把我們北斗七星拐去洗碗。明天一早，我要親自上門試試你們的廚藝！」（星願：天璇明天早上會上門比試料理、瑤光好感 +5）'; } },
    ] }) },
});

// ---------------- 任務 ----------------
QUESTS.push(
  { id: 'h_yan', kind: 'side', name: HEART_Q.yan.name, cast: ['yan'], reward: '劍無歸的心意', teaser: '',
    desc: '三百年前，有人跟劍無歸約好，要用流霞仙島的雲頂茶、劍心崖的雪水泡一壺「歸來茶」。可是那個人沒有等到他。',
    started: () => Hearts.st('yan').start != null,
    result: () => G.partner === 'yan' ? '戀人' : G.family && G.family.yan ? '師徒' : G.confidant && G.confidant.yan ? '知己' : null,
    steps: [
      { text: '聽劍無歸說起三百年前的茶約', done: () => Hearts.st('yan').start != null },
      { text: '帶劍無歸到流霞仙島「蟠桃仙林」，找到雲頂老茶樹', done: () => Hearts.f('yanTeaLeaf'), hint: '劍無歸知道流霞仙島怎麼走；他要同行' },
      { text: '帶劍無歸到孤峰劍冢「劍心崖」，斬斷他的心魔', done: () => Hearts.f('yanDemon'), hint: '劍無歸要同行。劍心魔 Lv108，每回合連擊兩次' },
      { text: '在下雪的早上泡一壺「歸來茶」', done: () => Hearts.f('yanTeaDone'), hint: '倉庫裡要留一份雲頂仙茶；十月起的雪天早上（十二月起不看天氣）' },
      { text: '和劍無歸的交情夠深', done: () => !!G.companions.yan && G.companions.yan.aff >= 100, hint: '聊天、送他愛吃的（醇、清）' },
    ] },
  { id: 'h_yao', kind: 'side', name: HEART_Q.yaoguang.name, cast: ['yaoguang'], reward: '瑤光的心意', teaser: '',
    desc: '墜到凡間的星星，除夕一定要回到天上。除非她在人間點亮七盞星燈，再讓天上的姊姊們看見。',
    started: () => Hearts.st('yaoguang').start != null,
    result: () => G.partner === 'yaoguang' ? '戀人' : G.confidant && G.confidant.yaoguang ? '知己' : null,
    steps: [
      { text: '聽瑤光說起天上的規矩', done: () => Hearts.st('yaoguang').start != null },
      { text: () => `和瑤光一起走過七個不同的地方（星燈 ${Math.min(YAO_LAMPS, Hearts.lamps())}／${YAO_LAMPS}）`, done: () => Hearts.lamps() >= YAO_LAMPS, hint: '夜間探索帶瑤光同行；每張地圖第一次同行，點亮一盞' },
      { text: '帶瑤光到流霞仙島「雲頂瑤池」', done: () => Hearts.f('yaoPool'), hint: '七盞星燈都亮了之後，瑤光要同行' },
      { text: '在料理對決中贏過天璇', done: () => Hearts.f('yaoDuel'), hint: '天璇會在開店前上門（實力 205，比十二月的踢館還強）；輸了五天後會再來' },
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
Legends.isRoom = (r) => (typeof r.occ === 'string' && r.occ.startsWith('L:')) || !!r.hold;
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
