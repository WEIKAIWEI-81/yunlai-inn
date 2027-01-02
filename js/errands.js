// 用途：六位夥伴的支線與二周目支線
// ============================================================
//  雲來客棧 — v14 支線擴充：六位夥伴的個人支線＋兩條二周目限定支線
//  （載入順序：… → cookbook → cycle → errands → ui → main）
// ============================================================
//  s10 擂台舊約（鐵山）　　s11 花開之時（青苗）　　s12 出師宴（金鈴）
//  s13 寫給娘的信（阿牛）　s14 老茶館的招牌（孫婆婆）　s15 白狼（墨羽）
//  s16 食仙的考題（二周目）　s17 輪迴客（二周目：白衣客 → 新夥伴莫回，見 abyss.js）
// v15：後悔寶物改由行商、踢館、祕境頭目取得，支線獎勵換成銀兩、能力與名聲。

Object.assign(NPCS, {
  leijiu:   { name: '雷九', look: { skin: '#d8a07a', hair: '#2a2020', style: ['bald', 'beard'], cloth: '#4a4a5a', clothS: '#33333f', accent: '#c03030', pants: '#2a2a30' } },
  niumom:   { name: '牛大娘', look: { skin: '#e8b890', hair: '#a8a8a8', style: ['bun'], cloth: '#7a6a50', clothS: '#5a4a38', accent: '#c06040', pants: '#4a3a2a' } },
  wanderer: { name: '白衣客', look: { skin: '#f4e4d8', hair: '#e8e8f0', style: ['long'], cloth: '#f0f0f4', clothS: '#c8c8d8', accent: '#80a0d0', pants: '#a0a0b8' } },
  shixian:  { name: '雲中食仙', look: CHALLENGERS[11].look },
});

// 食仙的考題：通過的獎勵
TOOLS.jadechop = { name: '食仙玉箸', job: 'cook', price: 0, unique: true, attr: { cook: 8 }, quality: 12, speed: 0.1, desc: '廚藝 +80、品質 +12、速度 +10%（雲中食仙的考題獎勵）' };

const ER = {
  f: (k) => G.dungeon.flags[k],
  set: (k, v = true) => { G.dungeon.flags[k] = v; },
  ng: () => typeof Cycle !== 'undefined' && Cycle.ng(),
  cu: (c) => Object.keys(G.recipes).filter(id => RECIPE[id] && RECIPE[id].cuisine === c).length,
  cat: (c) => Object.keys(G.recipes).filter(id => RECIPE[id] && RECIPE[id].cat === c).length,
  lv: (id) => G.companions[id] ? State.lv(id) : 0,
  // 發獎勵，回傳一句旁白
  reward(o) {
    const out = [];
    if (o.rep) { G.rep += o.rep; out.push(`名聲 +${o.rep}`); }
    if (o.attr) for (const [id, k, n] of o.attr) { const c = G.companions[id]; if (c) { const d = Caps.gainAttr(id, k, n); if (d > 0) out.push(`${COMPANIONS[id].name}${ATTRS[k] || k} +${Caps.disp(d)}`); } }   // v159：到上限就不寫
    if (o.aff) for (const [id, n] of o.aff) { const c = G.companions[id]; if (c) Aff.add(c, n); }
    if (o.relic) for (const [id, n] of o.relic) out.push(Regret.give(id, n));
    if (o.tool) { State.gainTool(o.tool); out.push(`職業道具「${TOOLS[o.tool].name}」`); }
    if (o.money) { G.money += o.money; out.push(`${U.n(o.money)} 文`); }
    return ['narr', `（得到：${out.join('、')}）`];
  },
};

// ============================================================
//  支線定義
// ============================================================
QUESTS.push(
  // ---------- s10 擂台舊約（鐵山） ----------
  { id: 's10', kind: 'side', name: '擂台舊約', cast: ['shan'], reward: '鐵山的體魄與身法、名聲',
    teaser: '四月比武之後，會有人寄戰帖來。', desc: '鐵山年輕的時候是擂台上的常勝將軍，後來在一場比武失手打傷了師弟雷九，從此不再上台。二十年後，雷九寄來了一封戰帖。',
    started: () => !!ER.f('shanLetter'),
    steps: [
      { text: '鐵山收到一封戰帖', done: () => !!ER.f('shanLetter') },
      { text: '鐵山的心結', done: () => Story.bonds('shan') >= 2, hint: '和鐵山交情夠深時的羈絆事件' },
      { text: () => `比武（戰鬥系踢館）勝 3 場（${Math.min(3, Skills.arenaWins())}/3）`, done: () => Skills.arenaWins() >= 3, hint: '四、五、七、九、十月的比武' },
      { text: () => `鐵山練到 Lv 36（目前 Lv ${ER.lv('shan')}）`, done: () => ER.lv('shan') >= 36, hint: '帶鐵山夜間探索、切磋' },
      { text: '擂台再會', done: () => !!ER.f('shanBout'), hint: '上面都做到之後，雷九會在七月以後上門' },
    ],
    result: () => ER.f('shanBout') ? '完成' : null },
  // ---------- s11 花開之時（青苗） ----------
  { id: 's11', kind: 'side', name: '花開之時', cast: ['miao'], reward: '青苗的口才、名聲',
    teaser: '三月，青苗的臉色不太好。', desc: '草木精青苗一年要開一次花，開不了花的草木精會慢慢枯萎。她得先借田園的靈氣。',
    started: () => !!ER.f('miaoQuest'),
    steps: [
      { text: '青苗說起自己的花期', done: () => !!ER.f('miaoQuest') },
      // v136：12 次改 30 次；收成夠了要等隔天早上青苗說靈氣夠了（er_miao_soil）才算完成，那時才提河邊的清泉
      { text: () => `田園收成 30 次（${Math.min(30, G.stats.harvests || 0)}/30）`, done: () => !!ER.f('miaoSoil') || !!ER.f('miaoWater'), hint: '在「田園」頁種菜、收成' },
      { text: '帶青苗到桃溪河畔，找到月下清泉', done: () => !!ER.f('miaoWater'), hint: '夜間探索・桃溪河畔，帶青苗同行' },
      { text: '六月初十前，青苗開花', done: () => !!ER.f('miaoBloom'), hint: '收成和清泉都齊了，隔天早上就會開花' },
    ],
    result: () => ER.f('miaoBloom') ? '完成' : (G.day > SD(6, 10) ? '花期已過' : null),
    closed: () => !ER.f('miaoBloom') && G.day > SD(6, 10) },   // v139：期限過了，沒做到的步驟打叉（下面三條一樣）
  // ---------- s12 出師宴（金鈴） ----------
  { id: 's12', kind: 'side', name: '出師宴', cast: ['jinling'], reward: '名聲、銀兩',
    teaser: '公堂對質之後，金鈴有話想說。', desc: '金鈴的廚藝是一位煙水老師傅教的。老師傅過世前說過：「等妳能一個人做出一桌煙水菜，就算出師了。」十一月初五，是老師傅的忌日。',
    started: () => !!ER.f('jlFeast'),
    steps: [
      { text: '金鈴想替老師傅辦一場出師宴', done: () => !!ER.f('jlFeast') },
      { text: () => `學會 5 道煙水菜（${Math.min(5, ER.cu('煙水'))}/5）`, done: () => ER.cu('煙水') >= 5 || ER.f('jlFeastDone') === 'ok', hint: '煙水菜大多要自己研發，可以找煙水澤來的住客聊聊；書肆和踢館也有' },
      { text: '金鈴的心結', done: () => Story.bonds('jinling') >= 2, hint: '和金鈴交情夠深時的羈絆事件' },
      { text: '十一月初五・出師宴', done: () => ER.f('jlFeastDone') === 'ok', hint: '忌日當天，菜和心意都要準備好' },
    ],
    result: () => ER.f('jlFeastDone') === 'ok' ? '完成' : ER.f('jlFeastDone') === 'fail' ? '沒能辦成' : null,
    closed: () => ER.f('jlFeastDone') === 'fail' },
  // ---------- s13 寫給娘的信（阿牛） ----------
  { id: 's13', kind: 'side', name: '寫給娘的信', cast: ['aniu'], reward: '阿牛的體魄、名聲',
    teaser: '七月，阿牛想託人寫一封信。', desc: '阿牛不識字。離家六年，他一直想告訴鄉下的娘，自己在鎮上最大的客棧做事，過得很好，好到可以接娘來住幾天。',
    started: () => !!ER.f('anLetter'),
    steps: [
      { text: '阿牛想寫信給娘', done: () => !!ER.f('anLetter') },
      { text: '阿牛的心事', done: () => Story.bonds('aniu') >= 2, hint: '和阿牛交情夠深時的羈絆事件' },
      { text: '客棧升到 3 級「熱鬧酒家」', done: () => G.innLevel >= 3, hint: '讓大娘住得舒服一點' },
      { text: '中秋或重陽，牛大娘來訪', done: () => !!ER.f('anMom'), hint: '八月初十中秋；錯過的話，九月初九重陽還有一次機會' },
    ],
    result: () => ER.f('anMom') ? '完成' : (G.day > SD(9, 9) ? '大娘沒能來' : null),
    closed: () => !ER.f('anMom') && G.day > SD(9, 9) },
  // ---------- s14 老茶館的招牌（孫婆婆） ----------
  { id: 's14', kind: 'side', name: '老茶館的招牌', cast: ['sunpo'], reward: '名聲、銀兩',
    teaser: '重陽回來的那位老客人，心裡還掛著一間老茶館。', desc: '四十年前，孫婆婆的「一壺春」茶館就開在這條街上。茶館收了以後，那塊老招牌下落不明。',
    started: () => !!G.companions.sunpo,
    steps: [
      { text: '孫婆婆加入客棧', done: () => !!G.companions.sunpo },
      { text: () => `學會 6 道茶酒（${Math.min(6, ER.cat('茶酒'))}/6）`, done: () => ER.cat('茶酒') >= 6 || !!ER.f('spSignHung'), hint: '茶館要有茶單才像樣' },
      { text: '夜裡帶孫婆婆到桃溪夜市，找回舊招牌', done: () => !!ER.f('spSign'), hint: '夜間探索・桃溪村內的夜市，帶孫婆婆同行' },
      { text: '把「一壺春」掛回去', done: () => !!ER.f('spSignHung') },
    ],
    result: () => ER.f('spSignHung') ? '完成' : null },
  // ---------- s15 白狼（墨羽） ----------
  { id: 's15', kind: 'side', name: '白狼', cast: ['moyu'], reward: '墨羽的身法、名聲',
    teaser: '山中獵戶熟了之後，會說起一頭白色的狼。', desc: '墨羽說，他小時候在荒山上放走過一頭白色的小狼。最近，又有人在古墓附近的林子裡看到了白狼的影子。',
    started: () => Story.bonds('moyu') >= 1,
    steps: [
      { text: '墨羽說起一頭白狼', done: () => Story.bonds('moyu') >= 1 },
      { text: '在荒山古墓的林子裡，救下受傷的白狼', done: () => !!ER.f('myWolf'), hint: '夜間探索・荒山古墓的「陰森幽林」或「墓園深處」，帶墨羽同行' },
      { text: '墨羽的心事', done: () => Story.bonds('moyu') >= 2, hint: '和墨羽交情夠深時的羈絆事件' },
      { text: '白狼報恩', done: () => !!ER.f('myWolfBack') },
    ],
    result: () => ER.f('myWolfBack') ? '完成' : null },
  // ---------- s16 食仙的考題（二周目） ----------
  { id: 's16', kind: 'side', name: '食仙的考題', cast: [], ng: true, reward: '食仙玉箸（掌勺道具）、名聲',
    teaser: '', desc: '雲中食仙寄來一封信：「你的菜，老夫好像在哪裡嚐過。老夫出三道考題，十二月初一親自來嚐。」他什麼時候嚐過？',
    started: () => !!ER.f('sxExam'),
    steps: [
      { text: '食仙的三道考題', done: () => !!ER.f('sxExam') },
      { text: '考題一：學會一道二周目才有的新菜', done: () => ER.sxOk(1), hint: '用歸墟海眼或鏡淵的奇材研發（圖鑑上標 🌀 的菜）' },
      { text: '考題二：學會一道傳說夥伴或新夥伴傳授的菜', done: () => ER.sxOk(2), hint: '思鄉清湯、星落銀河，或二周目新夥伴的羈絆菜' },
      { text: '考題三：任一道五星菜練到熟練度 100', done: () => ER.sxOk(3), hint: '五星菜多做幾次' },
      { text: '十二月初一・食仙到訪', done: () => ER.f('sxDone') === 'ok' },
    ],
    result: () => ER.f('sxDone') === 'ok' ? '完成' : ER.f('sxDone') === 'fail' ? '沒有通過' : null,
    closed: () => ER.f('sxDone') === 'fail' },
  // ---------- s17 輪迴客（二周目）：v15 白衣客成為夥伴「莫回」 ----------
  { id: 's17', kind: 'side', name: '輪迴客', cast: [], ng: true, reward: '鏡中客・莫回（二周目夥伴）、太虛回溯鏡',
    teaser: '', desc: '一月初九，一位白衣客人坐在角落，笑著對你說：「又見面了。」可是你從來沒見過{她|他}。',
    started: () => !!ER.f('lhStart') || !!G.companions.mohui,
    steps: [
      { text: '白衣客：「又見面了。」', done: () => !!ER.f('lhStart') || !!G.companions.mohui },
      { text: () => `帶回散落的時光碎片（${Math.min(3, ER.shards())}/3）`, done: () => ER.shards() >= 3 || !!G.companions.mohui || Story.boss('qianhui'), hint: '夜間探索・各地區第 3 層以後（一個地區最多一片）' },
      { text: '白衣客說起鏡子的另一半', done: () => (typeof Secrets !== 'undefined' && Secrets.heard('r_jing')) || !!G.companions.mohui || Story.boss('qianhui'), hint: '碎片集齊後的早上，{她|他}會在角落等你' },
      { text: '打倒「千悔之間」的千悔魘', done: () => Story.boss('qianhui') || !!G.companions.mohui, hint: '夜間祕境「鏡淵」第 3 層（名聲 3500 才進得去）。千悔魘每四回合會把時光倒回三回合前' },
      { text: '邀請白衣客「莫回」加入', done: () => !!G.companions.mohui, hint: '打倒千悔魘的隔天早上，{她|他}會住進客棧（要有空房）；晚上找{她|他}交談，客棧要升到第五級「天下名樓」' },
    ],
    result: () => G.companions.mohui ? '加入' : null },
);
QUESTS.forEach(q => { QUEST[q.id] = q; });

ER.sxOk = (k) => {
  if (k === 1) return RECIPES.some(r => G.recipes[r.id] && typeof Cookbook !== 'undefined' && Cookbook.k(r.id) === 'abyss');
  if (k === 2) return !!(G.recipes.homesoup || G.recipes.starriver || G.recipes.lampcongee || G.recipes.mirrornoodle);
  if (k === 3) return RECIPES.some(r => r.tier >= 5 && G.recipes[r.id] && (G.recipes[r.id].mastery || 0) >= 100);
  return false;
};
ER.shards = () => Object.keys(G.dungeon.flags).filter(k => /^lhShard_/.test(k)).length;
const LH_FLOORS = ['q4', 'q5', 'g5', 'g6', 'f4', 'f5', 'y3', 'j3', 'x3', 'h3', 'w3'];
const LH_AREA = (fid) => Object.keys(DUNGEONS).find(a => DUNGEONS[a].floors.some(f => f.id === fid));

// ============================================================
//  早上的劇情
// ============================================================
STORY_DAYS.push(
  // —— s10 擂台舊約 ——
  { id: 'er_shan_letter', day: SD(4, 7), cond: () => !!G.companions.shan,
    lines: () => [
      ['narr', '一早，一個跑腿的孩子塞給鐵山一封信，轉身就跑。'],
      ['narr', '鐵山抖開信紙，上面只寫了短短幾句話：「師兄，二十年了，我們該見一面了。入秋以後，我會去雲來客棧的前院，向{你}討教。——雷九」'],
      ['narr', '鐵山看完，又從頭看了一遍。信紙的邊角被他捏破了一個洞。'],
      ['shan', '小掌櫃，這件事跟客棧沒有關係，是俺年輕的時候欠下的債。'],
      ['player', '你欠了他多少錢？'],
      ['shan', '俺欠的不是錢。當年俺在擂台上失手，打斷了師弟一條胳膊。那條胳膊沒保住，他後來就再也沒上過擂台。'],
      ['shan', '這二十年，俺心裡明白，他總有一天會來討這筆債。可是俺這雙拳頭……也已經二十年沒上過擂台了。'],
      ['player', '他約的是我們客棧的前院。那天不管怎麼樣，我們都會在旁邊陪著你。'],
    ], now: () => ER.set('shanLetter', G.day) },
  { id: 'er_shan_bout', day: SD(7, 8), cond: () => !!ER.f('shanLetter') && Story.bonds('shan') >= 2 && Skills.arenaWins() >= 3 && ER.lv('shan') >= 36,
    lines: () => [
      ['narr', '清晨，客棧前院站著一個獨臂的漢子，一邊的袖管空蕩蕩的，被風吹得一直晃。'],
      ['leijiu', '師兄，我們二十年沒見了。'],
      ['shan', '……師弟。{你}要是來討那條胳膊的，俺就把俺這條賠給{你}。'],
      ['leijiu', '誰要{你}的胳膊？我是來打擂台的！就算只剩這一隻手，我也要跟{你}正正經經地打一場。'],
      ['narr', '兩人在前院擺開架勢，拳風颳得旁邊的人臉皮發麻。阿蓮嚇得兩手抓緊鍋鏟，擋在自己的鼻子前面。'],
      ['narr', '三十招過後，雷九的拳頭停在鐵山的鼻尖前面，鐵山的拳頭也停在雷九的胸口前面。兩個人都收住了力氣，誰也沒有真的打下去。'],
      ['narr', '風停了，雷九那隻空袖管垂了下來。鐵山的眼睛一直盯著它。'],
      ['leijiu', '師兄，{你}怎麼不打了？'],
      ['shan', '當年在擂台上，俺就是這一拳沒有收住。……今天收住了。'],
      ['leijiu', '哈……哈哈哈！平手！師兄，{你}這雙拳頭，一點都沒有退步。'],
      ['leijiu', '這二十年，我在外地的碼頭教孩子們打拳，只剩一隻手，也教得好好的。胳膊的事，我早就不恨{你}了。我恨的是{你}躲著我，一躲就是二十年。'],
      ['shan', '……師弟。'],
      ['shan', '俺對不住{你}。……這句話，俺憋了二十年，一直不敢當面跟{你}說。'], ['leijiu', '我等的就是這一句。……走，我們喝酒去，今天{你}請客！'],
      ['narr', '那天中午，兩個大男人在後院喝光了一罈酒，喝到後來抱頭大哭，誰去勸都沒有用。'],
      ER.reward({ attr: [['shan', 'str', 6], ['shan', 'speed', 3]], rep: 80, money: 300, aff: [['shan', 6]] }),
    ], now: () => ER.set('shanBout', G.day) },
  // —— s11 花開之時 ——
  { id: 'er_miao_start', day: SD(3, 1), cond: () => !!G.companions.miao,
    lines: () => [
      ['narr', '青苗趴在田埂上，頭頂那片嫩葉軟軟地垂著。'],
      ['miao', '少掌櫃……我好像快要開花了。'],
      ['player', '開花？那不是好事嗎？'],
      ['miao', '開得出來才是好事。草木精一年要開一次花，開不出來的話，葉子會一片一片黃掉……'],
      ['miao', '光靠我自己是撐不過去的，得跟我們的田借靈氣。菜收得越多，靈氣就越足。'],
      ['miao', '我的花期最晚到六月初十。要是過了那一天……就來不及了。'],
      ['player', '來得及。田裡的事交給我，還缺什麼妳儘管說。'],
    ], now: () => ER.set('miaoQuest', G.day) },
  // v136：收成到 30 次的隔天早上（就算一開始就超過 30 次，也等說起花期的隔天），青苗說靈氣夠了，這時才提河邊的清泉
  { id: 'er_miao_soil', until: SD(6, 10), cond: () => !!ER.f('miaoQuest') && !ER.f('miaoSoil') && !ER.f('miaoWater') && (G.stats.harvests || 0) >= 30 && G.day > (Number.isFinite(ER.f('miaoQuest')) ? ER.f('miaoQuest') : 0),
    lines: () => [
      ['narr', '青苗蹲在田邊，把手掌貼在土上，閉著眼睛。一隻瓢蟲爬上她的手背，又飛開了，她都沒動。'],
      ['miao', '夠了！田裡的靈氣夠了，暖暖的，一直往我手心裡鑽。'],
      ['miao', '可是光有靈氣還開不出花來。我還要喝一口泉水。'],
      ['miao', '桃溪河邊有一口泉，要等月亮出來，它才肯冒出來。白天去是找不到的喔。'],
      ['miao', '少掌櫃，晚上去河邊的時候，帶我一起去好不好？'],
      ['player', '好。下次夜裡去河邊，就帶妳去。'],
    ], now: () => ER.set('miaoSoil', G.day) },
  { id: 'er_miao_bloom', until: SD(6, 10), cond: () => !!ER.f('miaoQuest') && !!ER.f('miaoWater') && (Story.rested('miaoWater') || G.day >= SD(6, 10)),   // v216：花期最後一天不再等
    lines: () => [
      ['narr', '天剛亮，田園裡飄來一陣花香。'],
      ['narr', '青苗站在田中央，頭頂的嫩葉之間，開出了一朵指甲大的白花。整片田的菜苗，都朝她那邊彎下了腰。'],
      ['miao', '開了……真的開了！少掌櫃，你看！'],
      ['miao', '謝謝你。這朵花我會記一輩子。草木精的一輩子很長很長喔。'], ['player', '很好看。明年妳開花的時候，也要叫我起來看。'],
      ER.reward({ attr: [['miao', 'charm', 5], ['miao', 'cook', 3]], rep: 60, aff: [['miao', 6]] }),
    ], now: () => ER.set('miaoBloom', G.day) },
  // —— s12 出師宴 ——
  { id: 'er_jl_start', day: SD(10, 6), cond: () => !!G.companions.jinling && !!ER.f('m1Trial'),
    lines: () => [
      ['narr', `${G.day === SD(10, 6) ? '公堂對質的隔天' : '公堂對質過了幾天'}，金鈴一個人坐在後院，手裡握著一把舊菜刀。`],
      ...(Story.mainResults().m1 === 'best' ? [['jinling', `${G.day === SD(10, 6) ? '昨天的事' : '公堂上的事'}，我現在不想談。……我們談談菜好了。`]] : []),
      ['jinling', '這把刀是教我做菜的老師傅留下來的。他是煙水澤人，一輩子只做煙水菜。'],
      ['jinling', '我爹教我看帳、教我賺錢，做菜是老師傅教的。他說，菜是做給吃的人看的，秤又不會吃東西。'],
      ['jinling', '他說：「等妳能一個人做出一桌煙水菜，就算出師了。」……可是我還沒出師，他就過世了。'],
      ['jinling', '十一月初五是他的忌日。{P}，我想在客棧辦一場出師宴，做給他看看。'],
      ['player', '行，那天灶房整個讓給妳。要準備什麼材料，開單子給我。'],
    ], now: () => ER.set('jlFeast', G.day) },
  // v243：打烊以後才演（原本早上開店前就把一整天講完了）；公休那天也演
  { id: 'er_jl_feast', day: SD(11, 5), until: SD(11, 5), eve: true, restOk: true, cond: () => !!ER.f('jlFeast'),
    lines: () => {
      const ok = ER.cu('煙水') >= 5 && Story.bonds('jinling') >= 2;
      if (!ok) return [
        ['narr', '十一月初五。金鈴在灶前站到一鍋水都燒乾了，最後只做了一碗陽春麵。'],
        ['jinling', ER.cu('煙水') >= 5 ? '一整桌的煙水菜我都會做了。可是做好了自己嚐一口，還是金鼎樓的味道，不是您教我的那個味道。……老師傅，您再等我一年吧。' : '一整桌的煙水菜我還做不齊。……老師傅，您再等我一年吧。'],
        ['narr', '她把麵端到後院的老桃樹下，一個人坐了很久。那碗麵早就糊成一團了。'],
      ];
      return [
        ['narr', '十一月初五，老師傅的忌日。雪剛掃過，後院的老桃樹下擺了一張空桌，桌邊多放了一副碗筷。'],
        ['narr', '金鈴一道一道地上菜：鹽水鴨、大煮乾絲、清燉獅子頭……乾絲每一根都切得一樣細，盤子邊上連一滴湯汁都沒有沾到。'],
        ['jinling', '老師傅，您嚐嚐看。我的刀工有沒有長進？火候有沒有偷懶？'],
        ['narr', '一陣風吹過，老桃樹的枝條晃了幾下，枝頭的雪掉下來一小團，正好落在那副空碗筷旁邊。'],
        ['jinling', '……嗯，我就當您點頭了。老師傅，我出師了。'],
        ...(Story.mainResults().m1 === 'best' ? [['narr', '收桌以前，她另外盛了一份獅子頭裝進食盒，把蓋子蓋得緊緊的，怕路上涼掉。'], ['jinling', '這一份不是給老師傅的。……要送去給誰，你別問。']] : []),
        ...(Eve155.rest() ? [] : [['narr', '今天來吃飯的客人都說，金鈴姑娘做的煙水菜清清爽爽的，跟金鼎樓的味道完全不一樣。']]),
        ER.reward({ rep: 160, money: 600, attr: [['jinling', 'cook', 4]], aff: [['jinling', 8]] }),
      ];
    },
    now: () => ER.set('jlFeastDone', ER.cu('煙水') >= 5 && Story.bonds('jinling') >= 2 ? 'ok' : 'fail') },
  // —— s13 寫給娘的信 ——
  { id: 'er_an_letter', day: SD(7, 1), until: SD(9, 8), eve: true, cond: () => Story.joinAfter('aniu'),   // v202：加入的隔天起；重陽以前（過了重陽，這條支線就算錯過了）
    lines: () => [
      ['narr', '打烊後，阿牛捧著一張紙走過來，臉漲得通紅。那張紙被他揉得皺巴巴的。'],
      ['aniu', '少、少掌櫃，能不能幫俺寫封信？俺不識字……'],
      ['aniu', '俺想跟娘說，俺在鎮上最大的客棧做事，頓頓吃得飽，穿得也暖，還有好多朋友！'],
      ...(G.day >= SD(8, 10) ? [['aniu', '等客棧再體面一點，俺想接娘來住幾天。重陽的時候……俺想揹她上山看看。'],
        ['player', '好，你慢慢說，我來寫。重陽那一句，我替你寫在最後面。']]
        : [['aniu', '等客棧再體面一點，俺想接娘來住幾天。中秋的時候……她最愛看月亮了。'],
          ['player', '好，你說，我寫。中秋那一句，我替你寫在最後面。']]),
      ['narr', '你替阿牛寫好了信。他把信紙對著燈看了好幾遍，拿倒了也不知道，看夠了才折得方方正正地收好。'],
    ], now: () => ER.set('anLetter', G.day) },
  ...[SD(8, 10), SD(9, 9)].map((D, i) => ({ id: 'er_an_mom' + i, day: D, until: D,
    cond: () => !!ER.f('anLetter') && !ER.f('anMom') && Story.bonds('aniu') >= 2 && G.innLevel >= 3,
    lines: () => [
      ['narr', `${i ? '重陽' : '中秋'}一早，一位瘦小的婦人站在客棧門口，手臂上挽著竹籃，仰頭看著門上那塊招牌。`],
      Story.bonds('aniu') >= 3 ? ['niumom', '牛兒，娘又來看{你}了。'] : ['niumom', '請問，阿牛是在這裡做事嗎？'],
      ['aniu', '娘！'],
      ['narr', '阿牛衝出去，一把背起了牛大娘，在大堂裡轉了一圈又一圈。牛大娘緊緊護著懷裡的竹籃，怕裡面的雞蛋被他晃破了。'],
      ['niumom', '放下來、放下來！這麼大的人了，讓掌櫃的看笑話。'],
      ['niumom', '掌櫃的，俺家牛兒笨手笨腳的，給您添麻煩了。這籃雞蛋是從自家雞窩裡撿的，都很新鮮，您別嫌棄。'],
      ['player', '大娘，阿牛是客棧的大功臣。他一個人能扛三個人的貨，我們高興都來不及，哪會麻煩。'],
      ['narr', '那幾天牛大娘住在最好的客房裡。阿牛每天跑上跑下，隔一會兒就去問娘餓不餓。'],
      ER.reward({ attr: [['aniu', 'str', 5], ['aniu', 'speed', 3]], rep: 80, aff: [['aniu', 8]] }),
    ], now: () => ER.set('anMom', G.day) })),
  // —— s14 老茶館的招牌 ——
  { id: 'er_sp_hang', cond: () => !!ER.f('spSign') && Story.rested('spSign') && ER.cat('茶酒') >= 6,
    lines: () => [
      ['narr', '一早，夥計們踩著梯子，把一塊斑駁的木招牌掛到了客棧側門上。'],
      ['narr', '招牌上三個大字，漆褪得只剩淡淡的筆畫：「一壺春」。'],
      ['sunpo', '老頭子，你看到了嗎？我們的茶館，又開張嘍。'],
      ['sunpo', '乖孫，往後側門這邊就交給老婆子泡茶吧。賣茶賺的錢都歸客棧，老婆子只要能留著這塊招牌就好，行不行呀？'],
      ['player', '行。不過婆婆，開張的第一壺茶，要先倒給我喝。'],
      ['narr', '從那天起，雲來客棧的側門整天都飄著茶香。街坊的老人家們又聚到這裡下棋、鬥嘴，{季:風一暖就來|天再熱也來|天涼了還是來|下著雪也照來}，一坐就是一下午。'],
      ER.reward({ rep: 120, money: 500, aff: [['sunpo', 8]] }),
    ], now: () => ER.set('spSignHung', G.day) },
  // —— s15 白狼 ——
  { id: 'er_my_wolfback', cond: () => !!ER.f('myWolf') && Story.rested('myWolf') && Story.bonds('moyu') >= 2,
    lines: () => [
      ['narr', '天還沒亮，墨羽就把你搖醒了。'],
      ['moyu', '你來看。'],
      ['narr', '客棧門口的石階上，端端正正地放著一支千年老參，參鬚上還沾著山裡的{季:露水|露水|露水|雪花}。遠處的山坡上，一個白色的影子回頭看了你們一眼，然後消失在晨霧裡。'],
      ['moyu', '……是那傢伙。小時候我放牠走的時候，牠也是這樣回頭看了我一眼。'],
      ['player', '這支參是牠送回來的謝禮？'],
      ['moyu', '人家都說狼養不熟。……我看，是人自己沒有耐心。'],
      ER.reward({ attr: [['moyu', 'speed', 5], ['moyu', 'str', 3]], rep: 60, aff: [['moyu', 6]] }),
    ], now: () => ER.set('myWolfBack', G.day) },
  // —— s16 食仙的考題（二周目） ——
  { id: 'er_sx_letter', day: SD(1, 10), cond: () => ER.ng(),
    lines: () => [
      ['narr', '一隻白鶴落在櫃檯上，嘴裡叼著一封信。'],
      ['shixian', '「少掌櫃：你做的菜，老夫總覺得在哪裡嚐過。是什麼味道，老夫已經忘了，只記得很不錯。」'],
      ['player', '（以前就嚐過我做的菜？那是什麼時候的事？）'],
      ['shixian', '「老夫想弄個明白，所以出三道考題給你。第一道是用天地奇材做的仙膳，第二道是世外高人親自教的私房菜，第三道是你自己的拿手菜，要練到爐火純青。」'],
      ['shixian', '「十二月初一，老夫會親自來嚐。」'],
      ['narr', '白鶴叫了一聲，振翅飛走了。'],
    ], now: () => ER.set('sxExam', G.day) },
  { id: 'er_sx_visit', day: SD(12, 1), until: SD(12, 1), cond: () => !!ER.f('sxExam'),
    lines: () => {
      const ok = ER.sxOk(1) && ER.sxOk(2) && ER.sxOk(3);
      if (!ok) return [
        ['narr', '十二月初一，雲中食仙真的來了。他把你端上的菜一道一道嚐過，放下筷子，搖了搖頭。'],
        ['shixian', '還差一點。不過不用急，老夫有的是時間，你也一樣。'],
      ];
      return [
        ['narr', '十二月初一，雲中食仙飄然而至。你端上三道菜：奇材做的仙膳、傳說人物教的菜，還有那道練了不知多少次的五星菜。'],
        ['shixian', '……嗯。嗯！'],
        ['shixian', '這道仙膳，夠格了。故人教你的那道菜，味道你也做出來了。至於這道五星菜，老夫想挑毛病，卻挑不出來。'],
        ['shixian', '三道考題你都過了，老夫認輸。這雙玉箸跟了老夫三百年，今天總算輸給別人了。'],
        ER.reward({ tool: 'jadechop', rep: 150 }),
      ];
    },
    now: () => ER.set('sxDone', ER.sxOk(1) && ER.sxOk(2) && ER.sxOk(3) ? 'ok' : 'fail') },
  // —— s17 輪迴客（二周目） ——
  { id: 'er_lh_start', day: SD(1, 9), eve: true, cond: () => ER.ng(),
    lines: () => [
      ['narr', '客人散了，角落裡還坐著一位白衣客，面前的茶早就沒了熱氣。'],
      ['wanderer', '又見面了，少掌櫃。'],
      ['player', '我們見過嗎？'],
      ['wanderer', '算見過，也算沒見過。你是不是常常覺得，有些人、有些地方，好像以前就見過？'],
      ['wanderer', '那是時光留下來的碎片。它們散落在各地最深的地方，後山、古墓、狐林，還有那些祕境裡都有。'],
      ['wanderer', '你帶三片回來給我，我就告訴你我是誰。'],
      ['narr', '你低頭收完隔壁桌的碗，再抬起頭，椅子上已經沒有人了。門沒有響過，那杯茶還是滿的。'],
    ], now: () => ER.set('lhStart', G.day) },
  { id: 'er_lh_door', cond: () => !!ER.f('lhStart') && ER.shards() >= 3 && Story.rested('lhShard') && typeof Secrets !== 'undefined' && !Secrets.heard('r_jing')
      && !Story.boss('qianhui') && !G.companions.mohui,   // v202：以前開過鏡淵的，可以先打倒千悔魘，那時候鏡子已經找回來了
    lines: () => [
      ['narr', '一早，白衣客又坐在那個角落。你把三片碎片放在{她|他}面前，碎片靠在一起，發出來的光比剛才更亮了。'],
      ['wanderer', '謝謝。……其實我不是人，是一面鏡子。'],
      ['player', '鏡子？那{妳|你}上次點的那杯茶，喝得下去嗎？'],
      ['wanderer', '喝不下去。那杯茶放到涼，我一口都沒動。'],
      ['wanderer', '很久以前，別的地方有一間客棧，掌櫃姓溫。他沒能留住一個人，心裡很後悔，就對著我許願，說想回到過去。'],
      ['wanderer', '我替他把時光倒了回去，一次又一次。倒到後來，我碎了。這一半散落在世上，就是你撿回來的這些碎片。另一半掉進了「鏡淵」。'],
      ['wanderer', '溫掌櫃的悔恨，在鏡淵深處養出了一頭怪物，叫「千悔魘」。牠也會把時光倒回去，用的是我當年的法子。'],
      ['wanderer', '你身上也有時光倒回去過的痕跡，所以你才看得見我。……幫我把另一半找回來吧。'],
      ['narr', '（聽到了祕境傳聞：鏡淵）'],
    ], now: () => { Secrets.hear('r_jing'); } },
);

// ============================================================
//  夜間探索的支線事件
// ============================================================
Object.assign(EX_EVENTS, {
  er_miao_spring: { hunt: true, floors: ['river'], weight: 30, flag: 'miaoSoil', noflag: 'miaoWater', with: ['miao'], make: (x) => ({   // v136：青苗說過靈氣夠了、提過清泉以後才找得到
    title: '月下清泉', text: '河灣的大石頭後面，一股泉水咕嚕咕嚕地冒出來，水面上浮著一層銀色的霧。青苗踮起腳，頭頂的葉子先探了過去。',
    choices: [
      { text: '讓青苗喝下清泉', fn: () => { x.flag('miaoWater', true); x.exp(15); return '青苗捧起泉水喝了一口，頭頂的葉子刷地挺了起來，葉尖微微發亮。「好甜……我覺得快要開花了！」'; } },
      { text: '先記下位置', fn: () => '你們在石頭上刻了個記號，打算等準備好了再回來取水。' },
    ] }) },
  er_sp_sign: { hunt: true, floors: ['market'], weight: 30, need: ['sunpo'], with: ['sunpo'], noflag: 'spSign', make: (x) => ({
    title: '舊貨攤的招牌', text: '夜市角落的舊貨攤上，一堆破鍋爛碗底下壓著一塊斑駁的木板。孫婆婆停下腳步，伸手去摸木板上刻的字，順著筆畫一筆一筆地摸。',
    choices: [
      { text: '問攤主多少錢', fn: () => { x.flag('spSign', true); x.money(-60); return '「這塊破木頭？給六十文就拿走吧。」木板上刻的是「一壺春」三個字。孫婆婆把這塊招牌抱在懷裡，一路上只顧著擦上面的灰，擦得兩隻袖口都黑了。'; } },
      { text: '下次再來', fn: () => '孫婆婆摸著那塊木板看了又看，最後還是放了下來。「……下次再來拿吧。」' },
    ] }) },
  // 墨羽說起白狼（羈絆事件）以後遇得到
  er_my_wolf: { hunt: true, floors: ['g2', 'g3'], weight: 30, with: ['moyu'], noflag: 'myWolf', cond: () => Story.bonds('moyu') >= 1, make: (x) => ({
    title: '受傷的白狼', text: '林子深處傳來低低的嗚咽聲。一頭白狼的後腿被捕獸夾夾住了，雪白的毛染紅了一大片。墨羽一看到牠，就站住了。牠的耳朵上有一道小小的缺口，跟他小時候放走的那頭小狼一模一樣。',
    choices: [
      { text: '讓墨羽替牠解開捕獸夾、包紮傷口', fn: () => { x.flag('myWolf', true); x.exp(20); x.affTo('moyu', 5); return '墨羽低聲跟牠說著話，慢慢靠過去。白狼對著他齜牙，卻沒有咬下去。墨羽把夾子扳開，牠就一瘸一拐地走進了黑暗裡，走之前還回頭看了你們一眼。'; } },
      { text: '別靠近，太危險了', fn: () => '你們退開了。走出半里路以後，還聽得見後面的嗚咽聲。' },
    ] }) },
  er_lh_shard: { hunt: true, huntKey: () => ER.shards(), floors: LH_FLOORS, weight: 15, flag: 'lhStart', cond: (x) => ER.shards() < 3 && !Story.boss('qianhui') && !G.dungeon.flags['lhShard_' + LH_AREA(x.floor.id)], make: (x) => ({
    title: '時光碎片', text: '黑暗中飄著一片指甲大小的碎鏡子，發出微弱的光，裡面映出來的竟然是雲來客棧。一磚一瓦你都認得。燈下有幾個人走來走去，你覺得他們很眼熟，卻連一個名字都叫不出來。',
    choices: [
      { text: '伸手接住碎片', fn: () => { G.dungeon.flags['lhShard_' + LH_AREA(x.floor.id)] = G.day; Story.found('lhShard'); return `碎片落在掌心，冰冰涼涼的。（時光碎片 ${ER.shards()}/3）`; } },
    ] }) },
});

// ============================================================
//  隱晦提示（v10 的 Veil）
// ============================================================
Object.assign(SIDE_VEIL, {
  s10: ['四月比武之後，會有人寄信來。', '鐵山心裡壓著一件舊事，要等再熟一些，他才肯說。', '擂台上的名聲，要靠比武一場一場贏回來。', '二十年沒上過擂台的拳頭，得先把力氣練回來。', '都準備好以後，那位故人會在秋天上門。'],
  s11: ['春天的時候，青苗看起來沒什麼精神。', '田裡的菜收得越多，靈氣就越足。', '她要找的東西，在有月亮的河邊。晚上帶她一起去。', '花期不等人，一定要趕在夏天過完以前。'],
  // v247（作者 2027-01-02）：會過期的這兩條（出師宴、寫給娘的信），卡在心事和客棧等級的時候把日子也寫出來。
  //   日子任務卡或信上本來就寫過。阿牛的信要是中秋以後才寫的，信上寫的是重陽
  s12: ['公堂對質以後，金鈴一個人坐在後院，好像在想誰。', '一桌像樣的煙水菜，少說也要五道。', '老師傅的忌日是十一月初五。金鈴還有心事沒說出口，在那之前，多陪陪她。', '忌日那天，菜和心意都要準備好。'],
  s13: ['入秋以後，阿牛想託你幫一個小忙。',
    () => (ER.f('anLetter') >= SD(8, 10) ? '信上寫了重陽想接娘來。阿牛還有心事沒說出口，九月初九以前，多找他聊聊。'
      : G.day >= SD(8, 10) ? '中秋沒趕上，還有重陽。阿牛還有心事沒說出口，九月初九以前，多找他聊聊。'
        : '信上寫了想接娘來過中秋。阿牛還有心事沒說出口，八月初十以前，多找他聊聊。'),
    () => `客棧要再體面一點，他娘來了才住得舒服。${G.day >= SD(8, 10) ? '要趕在九月初九重陽以前。' : '中秋來不及的話，最晚也要趕上重陽。'}`,
    '中秋看月亮、重陽登高的日子，會有人來。'],
  s14: ['老茶館的事，婆婆一提起來就停不下來。', '茶館要有茶單才像樣。', '夜市的舊貨攤底下，壓著一塊舊東西。帶婆婆一起去看看。', '招牌找回來了，掛上去吧。'],
  s15: ['獵戶說起了一頭白色的狼。', '古墓附近的林子裡，有野獸受傷的嗚咽聲。帶墨羽一起去看看。', '他的心事，要等再熟一些才肯說。', '被人救過的狼，會記得恩情。'],
  s16: ['一封從天上來的信。', '海的盡頭、鏡子的深處，有人間沒有的食材。', '傳說中的人物也有拿手菜，可以請他們教一道。', '同一道五星菜，要練到閉著眼睛做都不會錯。', '十二月初一，他會親自來嚐。'],
  s17: ['角落裡的白衣客，開口就說「又見面了」。', '時光的碎片，散落在各地最深的地方。', '碎片湊齊了，{她|他}有話要說。', '鏡子的另一半，被一頭會倒轉時光的怪物守著。', '{她|他}想留下來，不過客棧還要再氣派一點才行。'],
});
