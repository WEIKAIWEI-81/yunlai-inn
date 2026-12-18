// 用途：怪物圖鑑、擊殺紀錄、熟悉後加傷害（v84 掉落清單分成平常掉落和首次擊敗兩組，附圖示：`Bestiary.dropsHTML`；v89 起 `drops` 裡另外的食材也列出來；v90 機會照這一輪出沒的等級寫：`Bestiary.curLv`、`Bestiary.ingRateText`，`v86elite.js` 的異種掉落也用它；v91 弱點解析：`BX_WEAK` 打倒 5 隻完成（+5%）、每隻 +20%，15 隻 +10%，`Bestiary.weakPct`，萬象之卷的 `BX85_NEED` 跟著它；v100 改成 3 隻完成）
// ============================================================
//  v8：怪物圖鑑、怪物的心情氣泡與對話
//  （v84：掉落分成「平常會掉」和「首次擊敗」兩組，每格一個圖示，排成整齊的格子）
//  （v91：怪物變多了，弱點解析改成打倒 5 隻就完成，每打倒一隻進度 +20%，見 BX_WEAK）
//  （v100（2026-12-14）：再改成打倒 3 隻就完成）
// ============================================================

// v112：鬼魅、精怪拆開，岩石、機關拆開（spirit 是舊的標籤，留著讓舊資料顯示得出來；妖物的分類在 v112race.js 的 RACE112.TAG）
const TAG_NAME = { beast: '野獸', stone: '岩石', machine: '機關', ghost: '鬼魅', sprite: '精怪', undead: '殭屍・亡者', plant: '草木', aquatic: '水棲', spirit: '鬼魅・精怪' };   // 'fire' 是外觀標記，不是種族（v119）

// 圖鑑說明
const BESTIARY_INFO = {
  // 礦坑
  rat: '石場裡到處亂竄的大老鼠，專偷礦工的乾糧，偶爾會叼著蘿蔔跑。',
  bat: '倒掛在坑道頂上的蝙蝠，一受驚就成群撲向火光。',
  beetle: '背殼硬得像石頭的甲蟲，刀砍上去會冒火星。',
  lizard: '地底暗河邊長出來的大菌傘，吸地脈的靈氣長大。傘下的菌絲會發光，常纏著被它困住的河魚。',
  cavelizard: '住在地底暗河邊的蜥蜴，以河魚為食，肚子裡常有沒消化的魚。',
  cavelord: '地底暗河邊的大蜥蜴，體型比人還長，鱗片紅得發黑。',
  crystalgolem: '水晶石窟裡的晶石吸了地氣，自己長出了手腳，走起路來叮叮作響。',
  scorpion: '尾巴長著紫色晶刺的蠍子，被螫一下會麻上半天。',
  lavalizard: '在熔岩裡游泳的蜥蜴。據說牠吐出的火，能把辣椒烤成「火鳳椒」。',
  emberling: '熔岩深淵裡飄蕩的火焰精魂，碰到什麼就燒什麼。',
  lavagolem: '由岩漿與黑曜石組成的巨人，盤踞在熔岩深淵最深處。',
  // 古墓
  wisp: '迷路的亡魂，大多沒有惡意，只是很怕寂寞。',
  wilddog: '在墓園一帶覓食的野狗，餓急了連人都敢咬。',
  vine: '吸了陰氣的老藤，會悄悄纏住路人的腳。根部常長著肥美的香菇。',
  owl: '半夜咕咕叫的貓頭鷹妖，最愛在人背後突然出聲。',
  zombie: '被陰氣喚醒的死者，一跳一跳地巡著墓園。',
  ghostfire: '墳頭上飄忽的藍色火焰，看著漂亮，摸了會凍傷。',
  skeleton: '前朝陪葬的士兵，骨頭裡還記得生前的操練。',
  ghoul: '吃了腐肉而屍變的野狗，嗅覺比生前更靈。',
  wraith: '含冤而死的亡魂。心裡的怨氣不散，就永遠困在原地。',
  horde: '一大群殭屍擠在一起，推也推不動，砍也砍不完。',
  tombguard: '立在將軍陵前的石人，靠陵裡的封印驅動，除了守陵什麼都不會。',
  boneknight: '鎮北將軍手下的副將，死後還穿著金色的骨甲。',
  zgeneral: '生前身經百戰的猛將，屍變後力氣大得驚人。',
  zombieking: '前朝鎮北將軍的遺骸。心事放不下，三百年後又在墳堂裡站了起來。',
  // 狐林
  tanuki: '愛惡作劇的狸貓精，最喜歡變成路人騙吃騙喝。身上常藏著偷來的仙桃。',
  wildfox: '長在狐狸窩旁邊的紫色菇群，聞到它的氣味會頭昏、認不得路。古林的狐狸常把偷來的雞藏在菇群裡，靠它擋外人。',
  bamboospirit: '迷霧竹林裡修行的竹子精，脾氣溫和，惹惱了也會掄起竹竿打人。',
  mist: '由林間白霧凝成的妖物，會把迷路的人引進更深的霧裡。',
  foxfire: '妖狐點起的藍色火焰，飄在溪谷上替狐狸們照路。',
  redfox: '修行百年的赤狐，已經能說人話，最擅長魅惑人心。',
  foxguard: '守衛青丘祭壇的白狐武士，對玄尾忠心耿耿。',
  phantom: '妖狐用幻術變出來的影子，會化成你心裡最害怕的模樣。',
  blackfox: '修行五百年的黑狐，被封印在青丘祭壇之下。',
  // 祕境
  cograt: '偃師做來打掃地宮的機關鼠，三百年來一直在掃同一條走廊。',
  puppet: '偃師打造的木甲護衛，一板一眼地執行最後一道命令：驅逐入侵者。',
  mechbird: '用竹片與齒輪做成的木鳶，能在地宮裡盤旋三天三夜。',
  colossus: '偃師工坊的守衛巨像，全身覆滿銅甲。',
  swordwisp: '古劍的劍意化成的光點，一靠近就發出錚錚劍鳴。',
  swordghost: '死在劍冢的劍客，至死都在等一個值得出劍的對手。',
  swordslave: '被劍意操控的白骨，手中的鏽劍比活人還快。',
  swordsoul: '孤峰劍冢所有劍意的集合。沒有名字，只有劍。',
  starfox: '摘星台上追逐流星的狐狸，尾巴上沾著星光。',
  jaderabbit: '據說是從月宮偷跑下來的兔子，身上總帶著月桂花香。',
  meteorgolem: '天外隕石落在摘星台後化成的傀儡，身上還燒著星火。',
  skywolf: '天狼星墜地化成的巨狼，一出手就是連環兩爪。',
  oldsoldier: '千年前死在虎牢關前的士兵，到現在還守著城門。',
  warhorse: '古戰場上失去主人的戰馬，鬃毛像火一樣燒著。',
  banneret: '至死不肯放下軍旗的旗手。旗在，人在。',
  halberdsoul: '虎牢古關上的戰魂，手持一柄月牙長戟，越打越狂。',
};
// 只出現在劇情事件裡的妖物
const BESTIARY_WHERE = { cavelord: ['q3'], horde: ['g4'] };

// 頭目的固定戰利品
const BOSS_LOOT = {
  lavagolem: () => [`道具「${TOOLS.firecore.name}」`, '石材 ×30', '名聲 +60'],
  zombieking: () => [`道具「${TOOLS.generalsaber.name}」`, `古玩「${CURIOS.tiger.name}」`, '千年人參 ×2', '名聲 +100'],
  blackfox: () => [`道具「${TOOLS.foxbell.name}」`, `古玩「${CURIOS.pearl.name}」`, '仙膳菜譜', '名聲 +120'],
  colossus: () => ['偃甲心核', '石材 ×40', '回春丹 ×2', '名聲 +80'],
  swordsoul: () => ['無名斷劍', '回春丹 ×2', '名聲 +100'],
  skywolf: () => ['瑤光星石', '九轉還魂丹 ×1', '名聲 +100'],
  halberdsoul: () => ['方天畫戟', '九轉還魂丹 ×1', '名聲 +120'],
};

// 收集獎勵（擊敗的種類數）
Object.assign(TOOLS, {
  monscroll: { name: '百妖圖譜', job: 'desk', price: 0, unique: true, attr: { charm: 8, speed: 4 }, desc: '口才 +80、身法 +40（怪物圖鑑收集 45 種的獎勵）' },
});
const BESTIARY_GOALS = [
  { n: 5, text: '金創藥 ×3', give: () => { G.potions.salve = (G.potions.salve || 0) + 3; } },
  { n: 15, text: '800 文', give: () => { G.money += 800; } },
  { n: 25, text: '回春丹 ×2', give: () => { G.potions.pill = (G.potions.pill || 0) + 2; } },
  { n: 35, text: '九轉還魂丹 ×1、名聲 +80', give: () => { G.potions.elixir = (G.potions.elixir || 0) + 1; G.rep += 80; } },
  { n: 45, text: '道具「百妖圖譜」', give: () => { State.gainTool('monscroll'); } },
];

// ---------------- 怪物會說的話 ----------------
// enc 遇敵｜start 開戰｜hurt 受傷過半｜low 快倒下｜charge 蓄力｜die 被打倒｜flee 我方逃走
// {男|女}：依主角性別換字
const MONSTER_TALK = {
  tanuki: { enc: ['嘿嘿，{小哥|小姑娘}，留下點吃的再走！', '這片林子是本大爺的地盤！', '咦？你們看得見我？'],
    hurt: ['哎喲，打人不打臉啦！'], low: ['饒命饒命！仙桃分你們一半！'], die: ['下、下次不敢了——'], flee: ['跑什麼嘛，陪我玩玩～'] },
  redfox: { enc: ['人類……好香的味道。', '嘻嘻，迷路了嗎？跟姊姊走吧。'], hurt: ['竟敢傷我的臉！'], low: ['可惡……可惡！'], die: ['姥姥，救我……'], flee: ['呵呵，膽小鬼。'] },
  foxguard: { enc: ['擅闖青丘者，死。', '退下，人類。'], hurt: ['……有兩下子。'], low: ['青丘……不可辱。'], die: ['玄尾大人……'] },
  phantom: { enc: ['我是你心裡最害怕的東西。', '猜猜看，哪一個才是真的我？'], hurt: ['嘻嘻，打中的是影子喔。'], die: ['……被看穿了。'] },
  mist: { enc: ['迷路吧，永遠迷路吧……', '回不去了，回不去了……'], die: ['霧……散了。'] },
  bamboospirit: { enc: ['這片竹林，不歡迎外人。', '別踩我的竹筍！'], low: ['竹子……是不會輕易折斷的！'], die: ['哼，竹子明年還會再長出來……'] },
  owl: { enc: ['咕咕……今晚的獵物，就是你們。', '咕——回頭看看？'], die: ['咕……'] },
  vine: { enc: ['餓……好餓。', '沙沙……抓住了。'], die: ['……沙。'] },
  wraith: { enc: ['好冷，好冷啊……', '為什麼沒有人來找我……'], hurt: ['好痛……'], low: ['不要再丟下我……'], die: ['……謝謝。終於可以走了。'] },
  wisp: { enc: ['陪我……玩。', '你們也迷路了嗎……'], die: ['……謝謝。'] },
  boneknight: { enc: ['將軍有令……擅入者斬！', '陵前三尺，生人止步！'], low: ['末將……還能戰！'], die: ['將軍，末將先走一步……'] },
  tombguard: { enc: ['此乃鎮北將軍陵。生人退避。', '……守陵。'], die: ['……碎了。'] },
  zgeneral: { enc: ['吼……北疆還沒守住。', '誰敢闖……'], die: ['……北疆。'] },
  skeleton: { enc: ['（喀啦喀啦）……列陣，列陣。'], die: ['（散成一地白骨）'] },
  oldsoldier: { enc: ['殺啊……', '守住城門……'], die: ['終於可以回家了……'] },
  banneret: { enc: ['旗在人在！', '軍旗所指，有進無退！'], low: ['旗不能倒……'], die: ['旗……交給你們了。'] },
  swordghost: { enc: ['拔劍吧。', '三百年了……終於有對手了。'], hurt: ['好劍法。'], die: ['好劍……好劍。'] },
  puppet: { enc: ['外客闖宮，依陣逐客。', '此地禁行，速退。'], low: ['機身受損七成……'], die: ['機關……停轉。'] },
  jaderabbit: { enc: ['搗藥好累，陪我玩！', '不准偷看月宮！'], low: ['嗚嗚，我要告訴嫦娥姊姊！'], die: ['兔、兔子才不會哭呢！'] },
  emberling: { enc: ['燒吧，燒吧……', '好冷……讓我暖一暖。'], die: ['……熄了。'] },
  // —— 頭目 ——
  lavagolem: { start: ['……轟。誰吵醒我？', '熔岩……吞掉一切。'], hurt: ['……痛。'], low: ['岩漿……冷了。'], charge: ['轟隆隆隆——！'], die: ['終於……可以睡了。'], flee: ['……走吧。'] },
  zombieking: { start: ['誰……擾了本將軍的長眠？', '北疆的戰鼓……又響了嗎？'], hurt: ['好！再來！'], low: ['本將軍還不能倒下……'], charge: ['全軍——衝鋒！'], die: ['……終於可以卸甲了。'], flee: ['哼，懦夫。'] },
  blackfox: { start: ['二十年了……又是人類。', '你們身上，有那隻白狐的味道。'], hurt: ['有點本事嘛。'], low: ['不……我不甘心！'], charge: ['看清楚——這才是妖狐的真本事！'], die: ['……月亮，還是那麼亮啊。'], flee: ['逃吧，逃得越遠越好。'] },
  colossus: { start: ['地宮守衛，第零號。啟動。', '主人的工坊，不容侵犯。'], hurt: ['裝甲受損。啟動修復。'], low: ['主人的命令，無法完成……'], charge: ['能量充填：百分之百。'], die: ['……主人，您回來了嗎？'] },
  swordsoul: { start: ['持劍者，報上名來。', '劍冢之中，只論劍，不論生死。'], hurt: ['不錯的一劍。'], low: ['原來我也會輸……'], charge: ['看劍！'], die: ['……替我，把劍帶出去吧。'], flee: ['劍心不定，回去再練吧。'] },
  halberdsoul: { start: ['來者何人！報上名來！', '吾之畫戟，久未飲血！'], hurt: ['痛快！痛快！'], low: ['哈哈哈……天下竟還有這等高手！'], charge: ['看吾畫戟——！'], die: ['……好。這一戰，吾輸得心服。'], flee: ['回來！與吾再戰三百回合！'] },
};
// 不會說話的妖物：依外形冒出心情或叫聲
const MONSTER_MOOD = {
  rat: { enc: ['吱吱！', '❗'], die: ['吱……'] },
  bat: { enc: ['吱——！', '❗'], die: ['（啪噠）'] },
  bug: { enc: ['喀喀喀……', '❗'], die: ['（翻肚）'] },
  lizard: { enc: ['嘶嘶……', '💢'], die: ['嘶……'] },
  mushroom: { enc: ['噗……噗……', '💢'], die: ['（菌傘塌了下去）'] },   // 熒光菌妖、迷魂菇（妖物資料寫 mood: 'mushroom'）
  golem: { enc: ['喀啦喀啦……', '……轟。'], die: ['（碎成一地）'] },
  wisp: { enc: ['（忽明忽暗）', '……'], die: ['（啵）'] },
  dog: { enc: ['嗚——汪！', '💢'], die: ['嗚嗚……'] },
  plant: { enc: ['沙沙沙……', '❗'], die: ['（枯萎）'] },
  bird: { enc: ['嘎——！', '❗'], die: ['（羽毛亂飛）'] },
  zombie: { enc: ['呃啊——', '吼……'], die: ['……'] },
  skeleton: { enc: ['（喀啦喀啦）', '❗'], die: ['（散架）'] },
  ghost: { enc: ['嘻嘻嘻……', '嗚嗚——'], die: ['……'] },
  soldier: { enc: ['……', '❗'], die: ['（倒地）'] },
  tanuki: { enc: ['❗'], die: ['嗚……'] },
  fox: { enc: ['嗷嗚——', '💢'], die: ['嗚……'] },
};
const MOOD_ANY = { hurt: ['💢', '💢💢'], low: ['💦', '😵'], charge: ['💢💢💢'], stun: ['💫'], evade: ['嘻～'], flee: ['……？'] };
// 各情境冒泡的機率（會說話的／只有心情的）
const MONSTER_TALK_P = { enc: [1, 1], start: [0.9, 0], hurt: [0.7, 0.5], low: [1, 0.8], charge: [1, 1], stun: [0, 0.9], evade: [0, 0.6], die: [1, 0.8], flee: [1, 0.6] };

// ---------------- 圖鑑 ----------------
// v91：弱點解析。打倒 need 隻就摸清弱點（傷害 +5%），打倒 deep 隻更熟（傷害 +10%，原本 30 隻）；萬象之卷的圖鑑也照 need 算（v85keep 的 BX85_NEED）
// v100：need 5 → 3
const BX_WEAK = { need: 3, deep: 15 };

const Bestiary = {
  sel: null,
  urls: {},
  ids() { return Object.keys(ENEMIES); },
  book() { if (!G.bestiary) G.bestiary = {}; return G.bestiary; },
  get(id) { return (G && G.bestiary && G.bestiary[id]) || null; },
  rec(id) { const B = Bestiary.book(); return B[id] || (B[id] = { s: 1, k: 0, d: {} }); },
  seen(id) { if (G && ENEMIES[id]) Bestiary.rec(id).s = 1; },
  killed() { const B = (G && G.bestiary) || {}; return Object.keys(B).filter(k => ENEMIES[k] && B[k].k > 0).length; },
  seenCount() { const B = (G && G.bestiary) || {}; return Object.keys(B).filter(k => ENEMIES[k]).length; },
  // 打倒一隻：記錄次數、最高等級與掉落物
  kill(b, drops) {
    if (!G || !ENEMIES[b.id]) return;
    const e = Bestiary.rec(b.id);
    e.k = (e.k || 0) + 1;
    e.lv = Math.max(e.lv || 0, b.L || 0);
    e.d = e.d || {};
    for (const k of drops) e.d[k] = (e.d[k] || 0) + 1;
    const nm = ENEMIES[b.id].name, boss = !!ENEMIES[b.id].boss;
    if (e.k === 1) {
      e.f = G.day;
      Explore.log(`📖 怪物圖鑑新增：「${nm}」（已收集 ${Bestiary.killed()} 種${boss ? '' : `・弱點解析 ${Bestiary.weakPct(b.id)}%`}）`, 'up');
      Bestiary.checkGoals();
    } else if (e.k === BX_WEAK.need) Explore.log(`📖 ${nm}的弱點解析完成，之後對牠的傷害 +5%。`, 'up');
    else if (e.k === BX_WEAK.deep) Explore.log(`📖 已經打倒 ${e.k} 隻${nm}，對牠的弱點瞭如指掌，之後對牠的傷害 +10%。`, 'up');
    else if (!boss && e.k < BX_WEAK.need) Explore.log(`📖 ${nm}的弱點解析 ${Bestiary.weakPct(b.id)}%`, 'up');
  },
  checkGoals() {
    G.bestiaryGoals = G.bestiaryGoals || {};
    const n = Bestiary.killed();
    for (const g of BESTIARY_GOALS) {
      if (n < g.n || G.bestiaryGoals[g.n]) continue;
      G.bestiaryGoals[g.n] = G.day;
      g.give();
      Explore.log(`📖 圖鑑收集 ${g.n} 種！獲得獎勵：${g.text}`, 'up');
      if (!Explore.headless && typeof UI !== 'undefined' && typeof document !== 'undefined') UI.toast(`📖 怪物圖鑑收集 ${g.n} 種：${g.text}`, 'good');
    }
  },
  // 打得越多越熟悉弱點
  dmgBonus(id) { const e = Bestiary.get(id); const k = e ? e.k || 0 : 0; return k >= BX_WEAK.deep ? 1.1 : k >= BX_WEAK.need ? 1.05 : 1; },
  // v91：弱點解析的進度（%），每打倒一隻加一格，need 隻就是 100%
  weakPct(id) { const e = Bestiary.get(id); const k = e ? e.k || 0 : 0; return Math.min(100, Math.round(k * 100 / BX_WEAK.need)); },

  // —— 出沒地點 ——
  where(id) {
    if (!Bestiary._where) {
      const W = {};
      const add = (eid, area, f, lv) => { (W[eid] = W[eid] || []).push({ area, floor: f.id, name: f.name, lv }); };
      for (const ak in DUNGEONS) for (const f of DUNGEONS[ak].floors) {
        for (const e of f.enemies || []) { const eid = Array.isArray(e) ? e[0] : e; if (ENEMIES[eid]) add(eid, ak, f, Array.isArray(e) ? e[1] : ENEMIES[eid].L); }
        for (const k in f.special || {}) { const ev = EX_EVENTS[f.special[k]]; if (ev && ev.boss && ENEMIES[ev.boss]) add(ev.boss, ak, f, ENEMIES[ev.boss].L); }
      }
      for (const eid in BESTIARY_WHERE) { if (!ENEMIES[eid]) continue; for (const fid of BESTIARY_WHERE[eid]) for (const ak in DUNGEONS) { const f = DUNGEONS[ak].floors.find(x => x.id === fid); if (f && !(W[eid] || []).some(w => w.floor === fid)) add(eid, ak, f, ENEMIES[eid].L); } }
      Bestiary._where = W;
    }
    return Bestiary._where[id] || [];
  },
  areaOf(id) { const w = Bestiary.where(id); return w.length ? w[0].area : 'other'; },
  // —— 可能的掉落物 ——
  // v90：這一輪出沒的等級（二周目起一周目祕境的妖物會往上挪，跟遇敵時一樣算）
  curLv(w) {
    const A = DUNGEONS[w.area], f = A && A.floors && A.floors.find(x => x.id === w.floor);
    return typeof LV72 !== 'undefined' && LV72.map && !(f && f.c3) ? LV72.map(w.area, w.lv) : w.lv;
  },
  // v90：食材掉落的機會照等級算；出沒的地方等級不一樣時寫成範圍。k 是另外的倍數（異種）
  ingRateText(id, it, k = 1) {
    const W = Bestiary.where(id) || [], lvs = W.length ? W.map(w => Bestiary.curLv(w)) : [(ENEMIES[id] && ENEMIES[id].L) || 1];
    const pct = (L) => Math.max(1, Math.round(Math.min(0.9, Explore.ingRate(it, L) * k) * 100));
    const a = pct(Math.min.apply(null, lvs)), b = pct(Math.max.apply(null, lvs));
    return a === b ? a + '%' : a + '～' + b + '%';
  },
  dropList(id) {
    const d = ENEMIES[id], out = [];
    if (d.drop && INGREDIENTS[d.drop[0]]) out.push({ k: 'i:' + d.drop[0], name: INGREDIENTS[d.drop[0]].name + '（食材）', rate: Bestiary.ingRateText(id, d.drop) });
    for (const x of d.drops || []) if (INGREDIENTS[x[0]] && !out.some(o => o.k === 'i:' + x[0])) out.push({ k: 'i:' + x[0], name: INGREDIENTS[x[0]].name + '（食材）', rate: Bestiary.ingRateText(id, x) });   // v89：另外的食材
    // v86：異種（精英）的掉落寫在圖鑑的「異種」那一頁（Elite86.dropList），這裡只寫一般的；迴光果種子只有異種會掉
    out.push({ k: 'money', name: '銅錢', rate: d.boss ? '' : '30%' });
    if ((d.tags || []).some(t => t === 'stone' || t === 'machine')) out.push({ k: 'stone', name: '石材', rate: '50%' });   // v112：機關也掉石材
    if (d.boss) out.push({ k: 'p:pill', name: POTIONS.pill.name, rate: '必掉' });
    else out.push({ k: 'p:salve', name: POTIONS.salve.name, rate: '6%' });
    if (typeof WARP !== 'undefined') out.push({ k: 'warp', name: WARP.name, rate: d.boss ? '必掉' : `${Math.round(WARP.drop.normal * 100)}%` });   // v17
    if (BOSS_LOOT[id]) for (const t of BOSS_LOOT[id]()) out.push({ k: 'reward', name: t, rate: '首次擊敗' });
    return out;
  },
  // —— v84：圖鑑的掉落格子 ——
  // 平常會掉的一組（寫機率和打到幾個），首次擊敗的一組（不再每格重寫「首次擊敗」）
  dropsHTML(id, e) {
    const L = Bestiary.dropList(id), d = (e && e.d) || {};
    const cell = (x) => {
      const got = d[x.k];
      if (!got) return '<li class="unk"><span class="bxd-ic"></span><span class="bxd-n">？？？</span></li>';
      let ic = '', name = x.name;
      try { const r = Bestiary.dropIcon(x); ic = r.ic; name = r.name; } catch (er) { Dbg.err(er); }
      const rate = x.rate && x.rate !== '首次擊敗' ? x.rate : '';
      return `<li class="got${x.wide ? ' wide' : ''}"><span class="bxd-ic">${ic}</span><span class="bxd-n">${name}${rate ? `<small>${rate}</small>` : ''}${x.k !== 'reward' ? `<i>×${got}</i>` : ''}</span></li>`;
    };
    const norm = L.filter(x => x.k !== 'reward'), first = L.filter(x => x.k === 'reward');
    return `<div class="bxd-w"><ul class="bxd-l">${norm.map(cell).join('')}</ul>${first.length ? `<div class="bxd-h">首次擊敗</div><ul class="bxd-l">${first.map(cell).join('')}</ul>` : ''}</div>`;
  },
  // 掉落物的圖示；首次擊敗的獎勵只有文字，照名字找
  dropIcon(x) {
    const S = 16, k = x.k, II = (key) => (typeof ItemIcon !== 'undefined' && ItemIcon.img ? ItemIcon.img(key, S, 'in38') : '');
    const I8 = (key) => (typeof I38 !== 'undefined' && I38.has(key) ? I38.img(key, S, 'in38') : '');
    const ICO = (key) => (typeof iconImg === 'function' ? iconImg(key, S, 'in38') : '');
    const pot = (pk) => I8('pot:' + pk) || II('p:' + pk);
    const find = (T, nm) => T ? Object.keys(T).find(t => T[t] && T[t].name === nm) : null;
    if (k.startsWith('i:')) return { ic: ICO(k.slice(2)), name: x.name };
    if (k === 'money') return { ic: ICO('coin'), name: x.name };
    if (k === 'stone') return { ic: ICO('stone'), name: x.name };
    if (k.startsWith('p:')) return { ic: pot(k.slice(2)), name: x.name };
    if (k === 'warp') return { ic: I8('warp38'), name: x.name };
    if (k === 'seed') return { ic: I8('seed38'), name: x.name };
    if (k !== 'reward') return { ic: '', name: x.name };
    let nm = String(x.name), m;
    if (x.ic === 'gear') return { ic: II('swords:3'), name: nm };
    if (x.ic === 'curio') return { ic: II('vase:3'), name: nm };
    if ((m = nm.match(/^道具「(.+)」$/))) { const t = find(typeof TOOLS !== 'undefined' ? TOOLS : null, m[1]); return { ic: t && typeof UI !== 'undefined' && UI.toolIcon ? UI.toolIcon(t, S) : II('box:3'), name: m[1] }; }
    if ((m = nm.match(/^丹藥「(.+)」$/))) { const t = find(typeof POTIONS !== 'undefined' ? POTIONS : null, m[1]); return { ic: t ? pot(t) : '', name: m[1] }; }
    if (/^石材 /.test(nm)) return { ic: ICO('stone'), name: nm };
    if (/^名聲 /.test(nm)) return { ic: II('medal:3'), name: nm };
    if (/^魄 /.test(nm)) return { ic: I8('po38'), name: nm };
    // 後悔寶物：名字前面帶一個表情符號
    const bare = nm.replace(/^[^\u3400-\u9fff「]+\s*/, '');
    const rl = find(typeof RELICS !== 'undefined' ? RELICS : null, bare);
    if (rl) return { ic: I8('r38:' + rl) || II('r:' + rl), name: bare };
    if ((m = bare.match(/^(.+?) ×\d+$/))) {
      const p = find(typeof POTIONS !== 'undefined' ? POTIONS : null, m[1]);
      if (p) return { ic: pot(p), name: bare };
      // 食材：名字對不上時，找名字收在尾巴的（千年人參 → 人參）
      const IN = typeof INGREDIENTS !== 'undefined' ? INGREDIENTS : {};
      const t = find(IN, m[1]) || Object.keys(IN).filter(k => IN[k].name && (m[1].endsWith(IN[k].name) || IN[k].name.endsWith(m[1]))).sort((a, b) => IN[b].name.length - IN[a].name.length)[0];
      if (t) return { ic: ICO(t), name: bare };
    }
    if (/^\d+ 文$/.test(nm)) return { ic: ICO('coin'), name: nm };
    if (/菜譜/.test(nm)) return { ic: II('book:3'), name: nm };
    if (/好感/.test(nm)) return { ic: II('heart:3'), name: nm };
    const w = find(typeof WEAPONS !== 'undefined' ? WEAPONS : null, bare);
    if (w) return { ic: II('w:' + w), name: bare };
    return { ic: '', name: nm };
  },
  // —— 剋制它的夥伴技能 ——
  counters(id) {
    const d = ENEMIES[id], tags = d.tags || [], out = [];
    for (const cid of COMPANION_ORDER) {
      if (cid === 'player' || !G.companions[cid] || typeof CHAR_SKILLS === 'undefined' || !CHAR_SKILLS[cid]) continue;
      for (const s of CHAR_SKILLS[cid].skills) {
        if (s.vs && tags.some(t => s.vs[t])) out.push(`${COMPANIONS[cid].name}「${s.name}」`);
        else if (s.broken && (d.def || 1) >= 1.2) out.push(`${COMPANIONS[cid].name}「${s.name}」（破甲）`);
      }
    }
    return out;
  },

  // ---------- 介面 ----------
  sprite(id, scale, dark) {
    const key = id + ':' + scale + (dark ? ':d' : '');
    if (Bestiary.urls[key]) return Bestiary.urls[key];
    const src = typeof MonArt !== 'undefined' ? MonArt.sprite(id, ENEMIES[id] && ENEMIES[id].boss ? 40 : (Explore.foeW ? Math.max(24, Explore.foeW(id) / 2) : 24), 0) : Explore.enemySprite(id);   // v25：新版怪物貼圖
    // v43：新圖四邊有留白，裁到身體實際的範圍（正方形），圖鑑裡才不會變小
    let sx = 0, sy = 0, sw = src.width;
    if (src.pad43) {
      const W = src.width, d = src.getContext('2d').getImageData(0, 0, W, W).data, base = W - 2 * src.pad43;
      let x0 = W, x1 = -1, y0 = W, y1 = -1;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 >= 0) { sw = Math.min(W, Math.max(base, x1 - x0 + 1, y1 - y0 + 1)); sx = Math.max(0, Math.min(W - sw, Math.round((x0 + x1 + 1 - sw) / 2))); sy = Math.max(0, Math.min(W - sw, Math.round((y0 + y1 + 1 - sw) / 2))); }
    }
    const k = Math.max(1, Math.round(16 * scale / sw));
    const c = PX.canvas(sw * k, sw * k), g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(src, sx, sy, sw, sw, 0, 0, c.width, c.height);
    if (dark) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a2230'; g.fillRect(0, 0, c.width, c.height); }
    return (Bestiary.urls[key] = c.toDataURL());
  },
  tagChips(id) { return (ENEMIES[id].tags || []).filter(t => TAG_NAME[t]).map(t => `<span class="bx-tag ${t}">${TAG_NAME[t] || t}</span>`).join(''); },
  card(id) {
    const e = Bestiary.get(id), d = ENEMIES[id];
    const st = !e ? 'unk' : e.k > 0 ? 'got' : 'seen';
    const name = st === 'unk' ? '？？？' : d.name;
    return `<button class="bx-card ${st} ${d.boss ? 'boss' : ''} ${Bestiary.sel === id ? 'on' : ''}" data-act="bxPick" data-id="${id}">
      <img src="${Bestiary.sprite(id, 3, st === 'unk')}" alt=""><b>${name}</b><small>${st === 'got' ? `×${e.k}` : st === 'seen' ? '未擊敗' : '未遭遇'}</small></button>`;
  },
  detail(id) {
    if (!id) return `<div class="bx-detail empty"><p class="hint">點下方的妖物看詳細資料。遇過的會記下名字和模樣，打倒之後才記下習性與掉落物。</p></div>`;
    const e = Bestiary.get(id), d = ENEMIES[id];
    if (!e) return `<div class="bx-detail"><img class="bx-big" src="${Bestiary.sprite(id, 5, true)}" alt=""><div><h3>？？？</h3><p class="hint">還沒遇過這種妖物。</p></div></div>`;
    const where = Bestiary.where(id).map(w => `${w.name}<small>Lv ${w.lv}</small>`).join('、') || '？？？';
    const mech0 = d.boss && BOSS_MECH[d.mech] ? `<div class="bx-mech"><b>頭目特性【${BOSS_MECH[d.mech].name}】</b>${BOSS_MECH[d.mech].tip}</div>` : '';
    const mech = mech0 + (d.mirror ? `<div class="bx-mech"><b>特性【鏡壁】</b>群體攻擊對牠沒有作用。</div>` : '');   // v16
    const head = `<img class="bx-big" src="${Bestiary.sprite(id, 5)}" alt="">`;
    if (!e.k) return `<div class="bx-detail">${head}<div><h3>${d.name}${d.boss ? '<span class="bx-boss">頭目</span>' : ''}</h3>
      <div class="bx-tags">${Bestiary.tagChips(id)}</div><div class="bx-row"><b>出沒</b>${where}</div>${mech}
      <p class="hint">還沒打倒過。打倒之後才會記下習性與掉落物。</p></div></div>`;
    const drops = Bestiary.dropsHTML(id, e);
    const ctr = Bestiary.counters(id);
    const tips = [];
    if ((d.def || 1) >= 1.3) tips.push('外殼堅硬');
    if ((d.atk || 1) >= 1.1) tips.push('攻擊兇猛');
    if ((d.hp || 1) >= 1.2) tips.push('特別耐打');
    const kb = Bestiary.dmgBonus(id);
    return `<div class="bx-detail">${head}<div>
      <h3>${d.name}${d.boss ? '<span class="bx-boss">頭目</span>' : ''}</h3>
      <div class="bx-tags">${Bestiary.tagChips(id)}</div>
      <p>${BESTIARY_INFO[id] || ''}</p>
      <div class="bx-row"><b>出沒</b>${where}</div>
      <div class="bx-row"><b>紀錄</b>打倒 ${e.k} 次・遇過最高 Lv ${e.lv || d.L}・初次擊敗：${e.f != null ? State.dateStr(e.f) : '？'}${kb > 1 ? `<span class="bx-know">熟知弱點・傷害 +${Math.round((kb - 1) * 100)}%</span>` : ''}</div>
      ${!d.boss && e.k < BX_WEAK.need ? `<div class="bx-row"><b>解析</b><span class="bx-weak"><i style="width:${Bestiary.weakPct(id)}%"></i></span><small>弱點解析 ${Bestiary.weakPct(id)}%</small></div>` : ''}
      ${mech}
      ${typeof MSK42 !== 'undefined' ? MSK42.row(id) : ''}
      ${tips.length ? `<div class="bx-row"><b>習性</b>${tips.join('；')}</div>` : ''}
      ${ctr.length ? `<div class="bx-row"><b>剋制</b>${ctr.join('、')}</div>` : ''}
      <div class="bx-row bxd"><b>掉落</b>${drops}</div>
    </div></div>`;
  },
  html() {
    const ids = Bestiary.ids(), total = ids.length;
    const groups = {};
    for (const id of ids) (groups[Bestiary.areaOf(id)] = groups[Bestiary.areaOf(id)] || []).push(id);
    const order = [...EX_AREA_ORDER, ...Object.keys(DUNGEONS).filter(k => !EX_AREA_ORDER.includes(k)), 'other'].filter(k => groups[k]);
    const secs = order.map(ak => {
      const list = groups[ak].sort((a, b) => (ENEMIES[a].boss ? 1 : 0) - (ENEMIES[b].boss ? 1 : 0) || ENEMIES[a].L - ENEMIES[b].L);
      const any = list.some(id => Bestiary.get(id));
      const A = DUNGEONS[ak];
      const nm = !A ? '其他' : (A.secret && !any) ? '？？？（祕境）' : A.name;
      const got = list.filter(id => (Bestiary.get(id) || {}).k > 0).length;
      return `<h3 class="bx-area">${nm}<small>${got}/${list.length}</small></h3><div class="bx-grid">${list.map(id => Bestiary.card(id)).join('')}</div>`;
    }).join('');
    const done = (G.bestiaryGoals || {});
    const n = Bestiary.killed();
    const goals = BESTIARY_GOALS.map(g => `<span class="bx-goal ${done[g.n] != null ? 'ok' : n >= g.n ? 'ok' : ''}">${g.n} 種<small>${g.text}</small></span>`).join('');
    return `<div class="bestiary">
      <h2>📖 怪物圖鑑</h2>
      <div class="bx-sum">遭遇 <b>${Bestiary.seenCount()}</b>／${total}・擊敗 <b>${n}</b>／${total}　${UI.bar(n, total, 'gold')}</div>
      <div class="bx-goals">${goals}</div>
      <div id="bx-detail-wrap">${Bestiary.detail(Bestiary.sel)}</div>
      ${secs}
    </div>`;
  },
  open(id) {
    const shown = !!document.querySelector('#modal.show .bestiary, #modal.show .dx128');
    if (id !== undefined) Bestiary.sel = id;
    else if (!shown) Bestiary.sel = null;   // 2026-12-17 使用者要求：關掉圖鑑再打開，點開的怪物收起來（圖鑑開著時重畫、換分頁照舊）
    const keep = document.querySelector('.modal-box .bestiary') ? document.querySelector('.modal-body').scrollTop : 0;
    // v128：放進「圖鑑」視窗的怪物分頁（ui-06.js 的 Dex128）；class、id 照舊，圖鑑寶箱、過濾列、重播都照常找得到
    const body = Bestiary.html();
    UI.modal(typeof Dex128 !== 'undefined' ? Dex128.frame('mon', body) : body, [{ text: '關閉' }], { wide: true });
    const mb = document.querySelector('.modal-body'); if (mb) mb.scrollTop = keep;
  },
  pick(id) {
    Bestiary.sel = id;
    const w = document.getElementById('bx-detail-wrap');
    if (!w) return Bestiary.open(id);
    w.innerHTML = Bestiary.detail(id);
    document.querySelectorAll('.bx-card.on').forEach(el => el.classList.remove('on'));
    const c = document.querySelector(`.bx-card[data-id="${id}"]`); if (c) c.classList.add('on');
    const mb = document.querySelector('.modal-body');
    if (mb && w.getBoundingClientRect().top < mb.getBoundingClientRect().top) w.scrollIntoView({ block: 'start', behavior: 'smooth' });
  },

  // ---------- 怪物的氣泡 ----------
  line(id, ev) {
    const d = ENEMIES[id]; if (!d) return null;
    const T = MONSTER_TALK[id], P = MONSTER_TALK_P[ev] || [0, 0];
    const tx = (s) => (typeof Gender !== 'undefined' ? Gender.tx(s, 'npc') : s);
    if (T && T[ev] && Math.random() < P[0]) return { text: tx(U.pick(T[ev])), talk: true };
    if (T && ev === 'start' && T.enc && !d.boss && Math.random() < 0.3) return { text: tx(U.pick(T.enc)), talk: true };
    if (Math.random() >= P[1]) return null;
    // v126：先看妖物自己寫的 mood，再看畫法（v119 起熒光菌妖、地心火蓮的 spr 是 lizard，畫法卻是草木），最後才看 spr。
    //   以前只看 spr，v119 把 lizard 那組改成菇的台詞，赤鱗蜥王、赤焰螭這些蜥蜴也跟著冒「噗……噗……」
    const fm = typeof MonArt !== 'undefined' && MonArt.formOf ? MonArt.formOf(id) : d.spr;
    const M = MONSTER_MOOD[d.mood] || MONSTER_MOOD[fm] || MONSTER_MOOD[d.spr] || {};
    const pool = M[ev] || MOOD_ANY[ev];
    return pool ? { text: U.pick(pool), mood: true } : null;
  },
};
