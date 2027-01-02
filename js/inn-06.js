// 營業第 6 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v107visit、v111forge

;
// ===== [v107visit.js] 特別的客人（主線夜訪的人、來訪還沒加入的夥伴）今晚沒談過就不能出門，按「出門」跳提示可直接去談 =====
// ============================================================
//  v107：特別的客人還沒談過話，就不能出門；跟他們談話不花行動點（2026-12-16 劇情問題第 2 項）
//  ・「特別的客人」＝夜裡上門、跟主線有關的人（Saga.guests：秦老、衛清商、殷照夜、鶴使），
//      和夜晚「來訪的人」裡還沒加入的夥伴（G.visitors：傳說夥伴、踢館輸了上門的對手、照劇情來的人）
//  ・按「出門」時，還有沒談過的特別客人 → 跳出「好像有特別的客人來了」，可以直接點名字去談；談完才出得了門
//      同一晚談過一次就算（G.v107 = { day, ids }，只記今晚）；鶴使第二次以後來（灶上還沒有好菜那段）不擋
//  ・跟來訪的夥伴談話（visitorTalk）不扣行動點、不花時間：談話那一下暫時把 UI.spendAP 換成什麼都不做、State.apOK 當成可以（try/finally 換回來）
//      主線客人（sagaTalk）不花行動點直接改在 v25saga.js 的 Saga.talk
//  ・夜晚畫面畫好以後，把這兩種「交談」按鈕的 disabled 拿掉（行動點用完了也能談）
//  （按鈕用 UI.onAct 登記；夜晚畫面在 load 之後才包一層 renderNight）
// ============================================================

const Visit107 = {
  st() {
    if (typeof G === 'undefined' || !G) return null;
    if (!G.v107 || G.v107.day !== G.day) G.v107 = { day: G.day, ids: [] };
    return G.v107;
  },
  mark(key) { const S = Visit107.st(); if (S && !S.ids.includes(key)) S.ids.push(key); },
  talked(key) { const S = Visit107.st(); return !!(S && S.ids.includes(key)); },
  // 今晚還沒談過的特別客人：[{ key, name, run }]
  pending() {
    const out = [];
    if (typeof G === 'undefined' || !G) return out;
    try {
      if (typeof Saga !== 'undefined' && Saga.guests) for (const g of Saga.guests()) {
        if (g.id === 'heshi' && Saga.f('stEnvoy') === 'talk') continue;   // 鶴使回來看灶上有沒有好菜，不擋
        const key = 'saga:' + g.id;
        if (Visit107.talked(key)) continue;
        const N = typeof NPCS !== 'undefined' && NPCS[g.npc];
        out.push({ key, name: N ? N.name : g.id, run: () => Saga.talk(g.id) });
      }
    } catch (e) { console.error(e); }
    try {
      for (const v of (G.visitors || [])) {
        if (!v || !v.id || G.companions[v.id] || typeof COMPANIONS === 'undefined' || !COMPANIONS[v.id]) continue;
        const key = 'vis:' + v.id;
        if (Visit107.talked(key)) continue;
        if (typeof Legends !== 'undefined' && Legends.settled && !Legends.settled(v.id)) continue;   // v138：剛住下來的傳說夥伴，當晚不提醒
        out.push({ key, name: typeof Mask !== 'undefined' ? Mask.nm(v.id) : COMPANIONS[v.id].name, run: () => Visit107.talkVisitor(v.id) });   // v164：還沒報上名字的寫「？？」
      }
    } catch (e) { console.error(e); }
    return out;
  },
  // 跟來訪的夥伴談話：不扣行動點
  talkVisitor(id) {
    if (typeof G === 'undefined' || !G || G.companions[id]) return;
    Visit107.mark('vis:' + id);
    const sp0 = UI.spendAP, ok0 = State.apOK;
    UI.spendAP = function () { };
    State.apOK = function () { return true; };
    try { UI.talkVisitor(id); }
    finally { UI.spendAP = sp0; State.apOK = ok0; }
    try {
      if (typeof Journal !== 'undefined' && Journal.add && COMPANIONS[id]) Journal.add('🌟', `和來訪的${typeof Mask !== 'undefined' ? Mask.nm(id) : COMPANIONS[id].name}談話${G.companions[id] ? '，對方答應留下來了！' : ''}`);
    } catch (e) { Dbg.err(e); }
  },
  // 出門前的提醒
  remind(L) {
    const names = L.map(p => `<b>${p.name}</b>`).join('、');
    UI.modal(`<h3>好像有特別的客人來了</h3><p>${names}在店裡等著。先去打個招呼，再出門吧。</p>`,
      [{ text: '等一下' }, ...L.map(p => ({ text: `去找${p.name}`, cls: L.length > 1 ? '' : 'primary', fn: () => p.run() }))]);   // 不急的在左；來了好幾位就都不用紅色，一個畫面只有一顆紅的
  },
  // 夜晚畫面：交談按鈕不因為行動點用完而不能按
  unlock() {
    if (typeof document === 'undefined') return;
    const np = document.querySelector('#panel .night-panel');
    if (!np || !np.querySelectorAll) return;
    for (const b of np.querySelectorAll('[data-act="visitorTalk"],[data-act="sagaTalk"]')) { b.disabled = false; b.removeAttribute('aria-disabled'); delete b.dataset.why; }   // v203：UI.why 寫的「不能按」也一起拿掉
  },
};
if (typeof window !== 'undefined') window.Visit107 = Visit107;

(function () {
  if (typeof window === 'undefined' || typeof UI === 'undefined' || !UI.onAct) return;
  UI.onAct('outing', function (a, ds, el, next) {
    if (a === 'outing' && typeof Game !== 'undefined' && Game.phase === 'night') {
      const L = Visit107.pending();
      if (L.length) { Visit107.remind(L); return; }
    }
    return next();
  }, 'v107visit.js');
  UI.onAct('visitorTalk', function (a, ds, el, next) {
    if (a === 'visitorTalk') { Visit107.talkVisitor(ds.id); return; }
    return next();
  }, 'v107visit.js');
  const install = () => {
    if (!UI.renderNight || UI.renderNight._v107) return;
    const rn0 = Layers.below('UI.renderNight', 'v107visit', UI);
    Layers.add('UI.renderNight', 'v107visit', function () {
      const out = rn0.apply(this, arguments);
      try { Visit107.unlock(); } catch (e) { console.error(e); }
      return out;
    }, UI);
    for (const k in rn0) if (!(k in UI.renderNight)) UI.renderNight[k] = rn0[k];
    UI.renderNight._v107 = true;
  };
  // 夜晚畫面有些檔案等到 load 之後才包（v65barter 在 load 後 5ms），這裡排在它們後面
  Boot.onLoad(() => setTimeout(install, 30));
})();

;
// ===== [v111forge.js] 製作分成研發（白墨）、製藥（白芷）、冶煉（姜鐵兒）三個子分頁（`Make111`，load 時包 `UI.tabRe… =====
// 用途：製作分成研發（白墨）、製藥（白芷）、冶煉（姜鐵兒）三個子分頁（`Make111`，load 時包 `UI.tabResearch`，包 `Story.unlocked`、`State.research`，換掉 `Brew.on`）；試做一次就把鍋子清空（`UI.onAct('research')`）；礦石 `ORE111`（13 種，`G.ore111`；凡品良品在後山礦坑，v170 起也能派人去西嶺礦場採，傳說礦石只在頭目身上）和冶煉 `Forge`／`FORGE111`（60 件配方，每次都扣石材，會的圖紙存在 `G.forge111.known`）；v127 起鍛造圖紙只從祕境探索、打倒妖物、打倒頭目拿到（`FORGE111.BP`，姜鐵兒加入時先會兩張凡品 `FORGE111.START`），沒拿到的不顯示（包 `Explore.scavenge`、`Explore.ingDrop`、`State.resolveExpedition`、`Delve.resolve`）；頭目戰利品頁列礦石和圖紙、圖鑑列礦石（包 `Win55.diff`、`Loot52.lines`）；圖紙、珍品以上礦石帶到下一輪。樣式 css/v111.css
// ============================================================
//  v111：製作分成研發、製藥、冶煉三頁，新增礦石和冶煉（2026-12-16）
//  ・「製作」分頁上面三顆子分頁：研發（做菜，白墨加入）、製藥（配藥，白芷加入）、冶煉（打造裝備，姜鐵兒加入）
//    沒加入的那一頁鎖住，按了只跳一句提示；研發和製藥各用自己的鍋子（研發只做菜、製藥只配藥）
//    哪一位先來都能打開「製作」分頁（包 Story.unlocked('research')），配藥的傳聞也要白芷在（換掉 Brew.on）
//  ・研發、製藥每按一次試做，鍋子裡的東西就卸下來（UI.onAct('research')）
//  ・礦石（ORE111，存在 G.ore111）：凡品、良品在後山礦坑（搜刮、打倒那裡的妖物），v170 起也能派人去採集地西嶺礦場採；珍品、稀世在其他祕境的搜刮、異種、
//    採集、冒險隊；傳說只在頭目身上（第一次打倒、用聚魄寶珠喚回再打倒都可能掉，照頭目屬性掉不同的一種）
//  ・冶煉（FORGE111）：用礦石＋石材＋銀兩打造兵器、防具、飾品；每次都要石材。配方照品級自動排（越高階礦石越稀有、
//    石材和銀兩越多），傳說要頭目身上的礦石。打造之前要先打聽到打法（G.forge111.known）：
//      姜鐵兒加入時會凡品的；客棧打烊時聽到珍品以下（客棧越大上限越高）；稀世、傳說只在祕境搜刮、採集、冒險隊聽到
//  ・v127（2026-12-17 使用者要求）：
//    礦石改名（id 不變，存檔照讀）：玄鐵砂、赤銅砂、烏金石、青靈晶、寒魄鐵、月魄銀、紫府玄金、星河秘銀、
//      玄黃神鐵（原本的天外隕鐵，跟姜鐵兒的支線撞名）、離火赤晶、蒼龍髓、九天星砂、幽冥魂玉
//    礦石用量：凡品、良品礦石 ×3，珍品、稀世礦石 ×2（FORGE111.COST、LING）；傳說裝備只要 1 塊傳說礦石，加上兩種稀世礦石
//    打法改叫「鍛造圖紙」，只從祕境探索（搜刮）、打倒妖物、打倒頭目拿到（FORGE111.BP），客棧打烊的鐵匠、白天採集、冒險隊都不給了；
//      姜鐵兒加入時先會三張凡品（FORGE111.START：鐵劍、打鐵錘、牛皮短甲；舊存檔已經會的照舊）。
//      還沒拿到的圖紙在冶煉頁不顯示（以前顯示「？？？」）
//  ・異種掉的裝備、專屬兵器、信物不能打造
//    v158（2026-12-20 使用者要求）：例外是鐵匠鋪「量身打造」賣圖紙的專屬兵器（Forge.shopOnly），買了圖紙照一般配方打，
//    打出來的還是本人專用；這幾張不會從祕境、妖物、頭目、冶煉師那裡拿到（Forge.dropOK），也不算進同品級的難度排序
//  ・學會的打法、珍品以上的礦石帶到下一輪（Cycle.onRecord／onApply）
//  ・v126（2026-12-17 使用者要求）：姜鐵兒加入以後跳「解鎖！」視窗「「冶煉」已解鎖！」（Forge.newNote，接在 Story.unlockNotes 裡）。
//    在祕境裡救出她的，等加入的對話、提示、戰利品頁都關掉才跳（Forge.soonNote）；其他時候加入的，回客棧或隔天早上跳
//  ・存檔欄位：G.ore111 { 礦石: 數量 }、G.forge111 { known: { 配方: 1 }, rumors: [ { id, text } ], note: 冶煉的解鎖提示跳過了沒有（v126） }，讀到時補預設值
//  （載入順序：放在 v111gear.js 之後；樣式在 css/v111.css）
// ============================================================
const ORE111 = {
  tie:      { name: '玄鐵砂',   tier: 1, c: '#8a9098', d: '後山礦坑最多，西嶺礦場、各地祕境、採集偶爾也有' },   // v170：d 加上採集地西嶺礦場；v213：其他地方也撿得到一些
  tong:     { name: '赤銅砂',   tier: 1, c: '#c8783a', d: '後山礦坑最多，西嶺礦場、各地祕境、採集偶爾也有' },
  wujin:    { name: '烏金石',   tier: 2, c: '#40404e', d: '後山礦坑深處最多，西嶺礦場、各地祕境、採集偶爾也有' },
  lingjing: { name: '青靈晶',   tier: 2, c: '#78d6f0', d: '後山礦坑深處最多，西嶺礦場、各地祕境、採集偶爾也有' },
  hantie:   { name: '寒魄鐵',   tier: 3, c: '#a8d0e8', d: '各地祕境' },
  yuehua:   { name: '月魄銀',   tier: 3, c: '#e4e6f6', d: '各地祕境' },
  xuanjin:  { name: '紫府玄金', tier: 4, c: '#c8a040', d: '高處的祕境、頭目' },
  xingyin:  { name: '星河秘銀', tier: 4, c: '#b4a4ff', d: '高處的祕境、頭目' },
  yuntie:   { name: '玄黃神鐵', tier: 5, c: '#6a5a50', d: '土、雷屬性和沒有屬性的頭目' },   // v127：原本叫天外隕鐵，跟支線撞名
  fentian:  { name: '離火赤晶', tier: 5, c: '#ff5a2a', d: '火屬性的頭目' },
  longsui:  { name: '蒼龍髓',   tier: 5, c: '#40c0b0', d: '水、木屬性的頭目' },
  xingchen: { name: '九天星砂', tier: 5, c: '#fff0a0', d: '仙屬性的頭目' },
  hunyu:    { name: '幽冥魂玉', tier: 5, c: '#5ae0a0', d: '魔屬性的頭目' },
  // v130：副材料。冶煉時可放可不放一個，放了成功率提高 cat%（FORGE130）；v234：hd 是一錘一錘打的時候的用處（Hand234.start），hs 是畫面上那句話
  huowen:   { name: '火紋石',   tier: 2, c: '#e0703a', d: '後山礦坑深處、西嶺礦場', cat: 5, hd: { v: 0.9 }, hs: '桿子走得慢一點' },
  rongxin:  { name: '熔心晶',   tier: 3, c: '#ff9a4a', d: '各地祕境、異種', cat: 10, hd: { bad: 0.5 }, hs: '失手扣得比較少' },
  tiangong: { name: '天工玉髓', tier: 4, c: '#8ae0c0', d: '高處的祕境、異種、頭目', cat: 15, hd: { big: 1.2 }, hs: '目標圈大一點' },
  hongmeng: { name: '鴻蒙晶核', tier: 5, c: '#f4ecff', d: '頭目', cat: 25, hd: { art: 1 }, hs: '絕活多用一次' },
};
const FORGE111 = {
  ORDER: ['tie', 'tong', 'wujin', 'lingjing', 'hantie', 'yuehua', 'xuanjin', 'xingyin', 'yuntie', 'fentian', 'longsui', 'xingchen', 'hunyu', 'huowen', 'rongxin', 'tiangong', 'hongmeng'],
  M: { 1: 'tie', 2: 'wujin', 3: 'hantie', 4: 'xuanjin' },        // 武力、防禦這一路
  S: { 1: 'tong', 2: 'lingjing', 3: 'yuehua', 4: 'xingyin' },     // 靈力、身法這一路
  EL5: { huo: 'fentian', shui: 'longsui', mu: 'longsui', tu: 'yuntie', jin: 'yuntie', wu: 'yuntie', xian: 'xingchen', mo: 'hunyu' },
  T5: { taixu: 'xingchen', heaveneye: 'hunyu', noshadow: 'fentian', warlord: 'yuntie' },   // 沒有屬性的傳說飾品
  // 每一階的用量：主礦石、前一階的礦石、石材、銀兩
  // v127：凡品、良品礦石 ×3，珍品、稀世礦石 ×2；傳說只要 1 塊頭目礦石（原本 1:a3｜2:a2 b3｜3:a3 b2｜4:a3 b3｜5:a2 b4 c2）
  // 2026-12-26（作者：冶煉容易一點點、更有價值和目的）：石材少三分之一左右（原本 10／25／60／120／250），礦石和銀兩照舊
  COST: {
    1: { a: 9, b: 0, stone: 8,   money: 60 },
    2: { a: 6, b: 9, stone: 18,  money: 300 },
    3: { a: 6, b: 6, stone: 40,  money: 2000 },
    4: { a: 6, b: 6, stone: 80,  money: 8000 },
    5: { a: 1, b: 8, c: 4, stone: 160, money: 30000 },   // a：頭目礦石、b：主線稀世礦石、c：另一線稀世礦石
  },
  LING: { 1: 3, 2: 3, 3: 2, 4: 2 },   // 有靈力的防具多要的靈力那一路礦石（照那一階礦石的倍數，v127 前都是 1）
  // 礦石掉落
  SEARCH: { quarry: [0.6, 1, 3], other: [0.3, 1, 1] },   // 每次搜刮：機會、最少、最多（v213：後山礦坑原本 0.4、1～2 塊）
  // v213（作者 2026-12-26「其餘地點探索也會拿到一些礦石，讓獲取的途徑變多，但要平衡，後山礦場還是拿低級礦石最多的地方」）：
  //   後山礦坑以外的地方也有凡品、良品礦石。search：祕境搜刮（建議等級 60 以上的樓層 high）｜town：桃溪河畔、桃溪村內｜
  //   fight：打贏一般妖物｜gather：採集（西嶺礦場以外）｜delve：冒險隊。p2：是良品的機會，其他是凡品
  LOW: { search: 0.1, high: 0.05, town: 0.06, fight: 0.025, gather: 0.2, delve: 0.35, p2: 0.35 },
  FIGHT: { quarry: 0.16, stone: 0.12, elite: 0.25 },       // 打贏：後山礦坑的妖物（v213：原本 0.12）、石頭類的妖物、異種
  BOSS5: [0.4, 0.6, 0.85],                                   // 頭目掉傳說礦石：一、二、三周目以後；第一次打倒再 +0.3
  BOSS4: [1, 2],                                             // 頭目一定掉 1～2 塊稀世礦石
  // 每座祕境偏哪一路（另一路也會掉，少一點）
  PREF: { tomb: 'M', fox: 'S', mech: 'M', sword: 'M', star: 'S', hulao: 'M', xia: 'S', guixu: 'S', jing: 'S' },
  // v127：鍛造圖紙（原本的打法傳聞 RUMOR { inn 0.12, search 0.02, gather 0.06, delve 0.05 } 拿掉）
  //   search：祕境每次搜刮｜fight：打倒一般妖物｜elite：打倒異種｜boss：第一次打倒頭目｜bossAgain：喚回的頭目再打倒
  //   2026-12-26：v211 以後圖紙從 60 種變成 183 種，掉的機會沒跟著變，這裡補高（原本 .04／.02／.15／1／.3）
  BP: { search: 0.06, fight: 0.03, elite: 0.22, boss: 1, bossAgain: 0.5 },
  START: ['w:ironsword', 'w:datie', 'a:leather'],   // 姜鐵兒加入時先會的三張凡品（v211 多了她自己會用的打鐵錘）
  CAT: { w: '兵器', a: '防具', t: '飾品' },
};

const Forge = {
  _R: null,
  // ---------- 存檔 ----------
  g() {
    if (typeof G === 'undefined' || !G) return null;
    if (!G.ore111 || typeof G.ore111 !== 'object') G.ore111 = {};
    if (!G.forge111 || typeof G.forge111 !== 'object') G.forge111 = {};
    const F = G.forge111;
    if (!F.known || typeof F.known !== 'object') F.known = {};
    if (!Array.isArray(F.rumors)) F.rumors = [];
    // v130：lv 冶煉爐等級｜vars 冶煉出來的裝備（各自的加成，Forge.vput 登記進 WEAPONS／ARMORS／TRINKETS）｜vn 下一件的編號
    if (!Number.isFinite(F.lv)) F.lv = 1;
    if (!F.vars || typeof F.vars !== 'object') F.vars = {};
    if (!F.miss || typeof F.miss !== 'object') F.miss = {};   // 同一張圖紙（或重鍛同一件）連著打壞幾次，打成就歸零
    if (!Number.isFinite(F.vn)) F.vn = 0;
    if (!F.xp || typeof F.xp !== 'object') F.xp = {};   // v234：每個人三類裝備的熟練（Smith130.learn）
    // v126：note 記「冶煉已解鎖」跳過了沒有。舊存檔裡姜鐵兒早就加入（凡品的打法已經發過，start 有值）的，當成已經跳過
    if (F.note == null) F.note = Forge.on() && F.start ? 1 : 0;
    if (Forge.on() && !F.start) { F.start = 1; for (const id of FORGE111.START) if (Forge.get(id)) F.known[id] = 1; }   // 姜鐵兒一來就會三張凡品圖紙（v127 前是全部凡品）
    return G;
  },
  on() { return !!(typeof G !== 'undefined' && G && G.companions && G.companions.tie); },
  // v126：姜鐵兒加入以後，解鎖提示（Story.unlockNotes）多一行「冶煉」，「製作」分頁亮一個「新」；一輪跳一次
  newNote() {
    if (!Forge.on() || !Forge.g()) return null;
    const F = G.forge111;
    if (F.note) return null;
    F.note = 1;
    try { Story.st().newTab.research = true; } catch (e) { Dbg.err(e); }
    return { kind: 'func', text: '「冶煉」已解鎖！', tip: '早上可以在「製作」頁打造裝備。' };
  },
  // v126：在祕境裡救出姜鐵兒以後（explore.js 的 EX_AFTER.recruit_tie 呼叫）：加入的對話、下一步提示、戰利品頁都關掉，
  //   畫面空下來才跳解鎖提示。十分鐘還沒空下來就算了，回客棧時（UI.checkUnlocks）再跳
  soonNote() {
    if ((typeof Explore !== 'undefined' && Explore.headless) || typeof document === 'undefined' || typeof UI === 'undefined' || !UI.checkUnlocks) return;
    const t0 = Date.now();
    const tick = () => {
      if (typeof G === 'undefined' || !G || !Forge.on() || (G.forge111 && G.forge111.note)) return;   // 沒有加入（這一輪她會自己上門）或已經跳過了
      const r = typeof Explore !== 'undefined' ? Explore.run : null;
      const calm = typeof Path109 !== 'undefined' && Path109.calm ? Path109.calm() : !UI.dlg;
      if (!calm || (r && !r.over && (r.battle || r.encounter || r.pendingFight))) { if (Date.now() - t0 < 600000) setTimeout(tick, 250); return; }
      UI.checkUnlocks(() => { try { UI.renderTop(); if (Explore.run && !Explore.run.over) Explore.render(); } catch (e) { Dbg.err(e); } });
    };
    setTimeout(tick, 250);
  },
  // ---------- 礦石 ----------
  have(k) { if (k === 'stone') return Math.max(0, G.stone || 0); if (k === 'money') return Math.max(0, G.money || 0); Forge.g(); return G.ore111[k] || 0; },
  give(k, n, r) {
    if (!ORE111[k] || !(n > 0) || (r && r._rp111)) return;
    Forge.g(); G.ore111[k] = (G.ore111[k] || 0) + n;
    if (r && r.gain) { r.gain.ore111 = r.gain.ore111 || {}; r.gain.ore111[k] = (r.gain.ore111[k] || 0) + n; }
  },
  take(k, n) { G.ore111[k] = Math.max(0, (G.ore111[k] || 0) - n); },
  name(k) { return k === 'stone' ? '石材' : k === 'money' ? '銀兩' : ORE111[k] ? ORE111[k].name : k; },
  icon(k, cls) {
    const o = ORE111[k];
    if (!o) return k === 'stone' && typeof iconImg === 'function' ? iconImg('stone', 20) : '';
    const sz = cls && /\bfg132-oic\b/.test(cls) ? 32 : cls && /\bbig\b/.test(cls) ? 28 : 18;
    if (typeof document !== 'undefined' && typeof ItemIcon !== 'undefined' && typeof Icon51 !== 'undefined' && Icon51.ORE && Icon51.ORE[k]) {
      return `<img class="pxicon ii ore111 ot${o.tier}${cls ? ' ' + cls : ''}" src="${ItemIcon.url('ore:' + k, 2)}" width="${sz}" height="${sz}" data-tip="${o.name}" alt="">`;
    }
    return `<i class="ore111 ot${o.tier} ${cls || ''}" style="--c:${o.c}" data-tip="${o.name}"></i>`;
  },
  // 這一帶掉哪一種：tier 1～4、line M／S
  pickLine(pref) { return Math.random() < 0.65 ? pref : (pref === 'M' ? 'S' : 'M'); },
  areaOre(areaId, L, fi) {
    if (!areaId || !DUNGEONS[areaId] || DUNGEONS[areaId].town) return null;
    if (areaId === 'quarry') {
      const t = fi <= 1 ? 1 : fi === 2 ? (Math.random() < 0.6 ? 1 : 2) : 2;
      return FORGE111[Math.random() < 0.5 ? 'M' : 'S'][t];
    }
    const lv = Number.isFinite(L) ? L : 40;
    const t = lv >= 90 ? 4 : lv >= 60 ? (Math.random() < 0.3 ? 4 : 3) : 3;
    return FORGE111[Forge.pickLine(FORGE111.PREF[areaId] || 'M')][t];
  },
  areaOres(areaId, L, fi) {   // 上面那個會給的每一種（冒險隊的「可能帶回」用）
    if (!areaId || !DUNGEONS[areaId] || DUNGEONS[areaId].town) return [];
    const lv = Number.isFinite(L) ? L : 40, T = areaId === 'quarry' ? (fi <= 1 ? [1] : fi === 2 ? [1, 2] : [2]) : lv >= 90 ? [4] : lv >= 60 ? [3, 4] : [3];
    return T.flatMap((t) => [FORGE111.M[t], FORGE111.S[t]]);
  },
  // 凡品、良品礦石隨便一種；v213
  lowOre(p2 = FORGE111.LOW.p2) { return FORGE111[Math.random() < 0.5 ? 'M' : 'S'][Math.random() < p2 ? 2 : 1]; },
  bossOre5(id) {
    const el = typeof EL56 !== 'undefined' && EL56.monEl ? EL56.monEl(id) : 'wu';
    return FORGE111.EL5[el] || 'yuntie';
  },
  cycle() { return Math.max(1, (typeof G !== 'undefined' && G && G.cycle) || 1); },
  logGot(r, txt) { try { if (typeof Explore !== 'undefined' && Explore.run === r && Explore.log) Explore.log(txt, 'loot'); } catch (e) { Dbg.err(e); } },

  // ---------- 配方 ----------
  defOf(k, id) { return k === 'w' ? WEAPONS[id] : k === 'a' ? (typeof ARMORS !== 'undefined' ? ARMORS[id] : null) : TRINKETS[id]; },
  craftable(k, d) {
    const bp = Forge.shopOnly(d);   // v158：鐵匠鋪賣圖紙的專屬兵器可以打造
    if (!d || !d.tier || d.e105 || (d.only && !bp) || d.sig || d.arenaOnly || d.curioOnly || d.gone111) return false;
    if (d.unique && !d.craft111 && !bp) return false;
    return true;
  },
  shopOnly(d) { return !!(d && d.only && d.src && d.src.shop); },
  // v158：圖紙只在鐵匠鋪賣的（量身打造），祕境、妖物、頭目、冶煉師順手記下的都不給
  dropOK(R) { return !Forge.shopOnly(Forge.d(R)); },
  lineOf(k, d) {
    if (k === 'w') return (d.ling || 0) > (d.wu || 0) ? 'S' : 'M';
    if (k === 'a') return 'M';
    return ((d.wu || 0) + (d.def || 0)) > ((d.ling || 0) + (d.agi || 0) + (d.spd || 0) + (d.per || 0) + (d.qi || 0)) ? 'M' : 'S';
  },
  el5(k, id, d) {
    if (FORGE111.T5[id]) return FORGE111.T5[id];
    const map = typeof EL56 === 'undefined' ? null : k === 'w' ? EL56.WEAPON : k === 'a' ? EL56.ARMOR : null;
    const el = (map && map[id]) || d.el;
    if (el && FORGE111.EL5[el]) return FORGE111.EL5[el];
    return (d.ling || 0) > (d.wu || 0) ? 'xingchen' : 'yuntie';
  },
  build() {
    const out = [];
    const add = (k, T) => {
      if (!T) return;
      for (const id of Object.keys(T)) {
        const d = T[id]; if (!Forge.craftable(k, d)) continue;
        const t = Math.max(1, Math.min(5, d.tier)), C = FORGE111.COST[t], ln = Forge.lineOf(k, d), other = ln === 'M' ? 'S' : 'M';
        const need = {};
        const put = (o, n) => { if (o && n > 0) need[o] = (need[o] || 0) + n; };
        if (t <= 4) {
          put(FORGE111[ln][t], C.a);
          if (t >= 2) put(FORGE111[ln][t - 1], C.b);
          if (k === 'a' && (d.ling || 0) > 0) put(FORGE111.S[Math.min(4, t)], FORGE111.LING[Math.min(4, t)] || 1);   // 有靈力的防具多要靈力那一路的礦石
        } else {
          put(Forge.el5(k, id, d), C.a);
          put(FORGE111[ln][4], C.b);
          put(FORGE111[other][4], C.c);
        }
        out.push({ id: `${k}:${id}`, k, item: id, tier: t, ore: need, stone: C.stone, money: C.money });
      }
    };
    add('w', WEAPONS);
    add('a', typeof ARMORS !== 'undefined' ? ARMORS : null);
    add('t', TRINKETS);
    out.sort((a, b) => 'wat'.indexOf(a.k) - 'wat'.indexOf(b.k) || a.tier - b.tier || (Forge.defOf(a.k, a.item).price || 0) - (Forge.defOf(b.k, b.item).price || 0));
    // v130：同一類、同一品級裡，價錢（沒有價錢的看數值加總）越高越難打：最好打的 +HARD%、最難的 -HARD%
    const score = (R) => { const d = Forge.defOf(R.k, R.item); if (d.price) return d.price; let v = 0; for (const k in CB) v += Math.abs(d[k] || 0); return v * 20; };
    const grp = {};
    for (const R of out) { if (!Forge.dropOK(R)) { R.hard = 0; continue; } (grp[R.k + R.tier] = grp[R.k + R.tier] || []).push(R); }   // v158：量身打造的不算進去，其他兵器的難度照舊
    for (const g in grp) {
      const L = grp[g].slice().sort((a, b) => score(a) - score(b)), H = typeof FORGE130 !== 'undefined' ? FORGE130.HARD : 5;
      L.forEach((R, i) => { R.hard = L.length > 1 ? Math.round(H - 2 * H * i / (L.length - 1)) : 0; });
    }
    return out;
  },
  recipes() { if (!Forge._R) Forge._R = Forge.build(); return Forge._R; },
  get(rid) { return Forge.recipes().find(R => R.id === rid) || null; },
  known(rid) { Forge.g(); return !!G.forge111.known[rid]; },
  d(R) { return Forge.defOf(R.k, R.item); },
  // 缺什麼：[{ k, need, have }]
  lacks(R) {
    const L = [];
    for (const k in R.ore) if (Forge.have(k) < R.ore[k]) L.push({ k, need: R.ore[k], have: Forge.have(k) });
    if (Forge.have('stone') < R.stone) L.push({ k: 'stone', need: R.stone, have: Forge.have('stone') });
    if (Forge.have('money') < R.money) L.push({ k: 'money', need: R.money, have: Math.floor(Forge.have('money')) });
    return L;
  },
  // 打造：回傳 { ok, msg }；失敗時 fail: true（材料照 FORGE130 扣）
  //   v130：opt { smith: 冶煉師, cat: 副材料 }；沒給冶煉師就挑成功率最高的那位（無頭模擬也走這裡）
  make(rid, opt) {
    Forge.g();
    opt = opt || {};
    const R = Forge.get(rid);
    if (!R || !Forge.on()) return { ok: false, msg: '現在還不能打造。' };
    if (!Forge.known(rid)) return { ok: false, msg: '還沒有這張圖紙。' };
    if (R.tier > Forge.lv()) return { ok: false, msg: `冶煉爐要升到 ${R.tier} 級才打得出來。` };
    const who = opt.smith && Smith130.ok(opt.smith) ? opt.smith : Smith130.best(R);
    if (!who) return { ok: false, msg: '現在沒有人能冶煉。' };
    const cat = opt.cat && ORE111[opt.cat] && ORE111[opt.cat].cat && Forge.have(opt.cat) > 0 ? opt.cat : null;
    const L = Forge.lacks(R);
    if (L.length) return { ok: false, msg: `材料不夠：還缺${L.map(x => x.k === 'money' ? `銀兩 ${U.n(x.need - x.have)} 文` : `${Forge.name(x.k)} ${x.need - x.have}`).join('、')}。` };
    // v234：opt.hand 是一錘一錘打出來的結果（Hand234.result），沒有就是一口氣打完；q 是做工（0 平常、1 細工、2 神工），敲得不怎麼樣或沒敲的，還是有原本的運氣
    const S = Smith130.of(who), H = opt.hand || null, p0 = Forge.rate(R, who, cat), p = Forge.handRate(p0, H), win = Math.random() * 100 < p;
    const d = Forge.d(R), wn = State.name(who), up = Smith130.learn(who, R.k, win);
    let back = false;
    if (win) for (const k in R.ore) Forge.take(k, R.ore[k]);
    else {
      back = S.odd === 'fox' && Math.random() < FORGE130.FOX;
      if (!back) for (const k in R.ore) Forge.take(k, Math.ceil(R.ore[k] / 2));
    }
    G.stone = Math.max(0, (G.stone || 0) - R.stone);
    { const dm = Math.max(-G.money, -R.money); G.money += dm; }
    const keepCat = win && S.odd === 'star';
    if (cat && !keepCat) Forge.take(cat, 1);
    G.stats = G.stats || {};
    if (!win) {
      G.stats.forgeFail130 = (G.stats.forgeFail130 || 0) + 1;
      G.forge111.miss[rid] = Forge.missN(rid) + 1;
      const used = [...(back ? [] : Object.keys(R.ore).map(k => [k, Math.ceil(R.ore[k] / 2)])), ['stone', R.stone], ['money', R.money], [cat, cat ? 1 : 0]].filter(x => x[1] > 0);
      return { ok: false, fail: true, who, cat, used, back, p0, up, msg: `${wn}沒能打成「${d.name}」。${back ? '還好礦石一塊都沒少。' : '礦石用掉了一半。'}下次會更有把握。` };
    }
    delete G.forge111.miss[rid];
    const q = Math.max(H ? H.q : 0, Smith130.luck(who, R.k)), add = Hand234.merge(Smith130.add(who, R, q), H), ex = Smith130.trait(who, R, q);   // v130b：有些冶煉師有時會讓裝備帶上特殊能力（TRAIT130）
    const give = () => { const vid = Forge.vmake(R, who, add, ex, q); if (R.k === 'w') Armory.give(vid); else if (R.k === 'a') Armor.give(vid, true); else Gear.give('trinket', vid, true); return vid; };
    const vid = give(), more = [];
    if (q) more.push(FORGE130.Q_SAY[q]);
    if (Hand234.say2(H)) more.push(Hand234.say2(H));
    if (ex.tr) more.push(`還帶上了「${Smith130.name(TRAIT130[ex.tr])}」`);
    if (ex.el && typeof EL56 !== 'undefined') more.push(`屬性換成了「${EL56.NAME[ex.el] || ex.el}」`);
    if (S.odd === 'mirror' && Math.random() < (FORGE130.MIRROR[R.tier] || 0)) { give(); more.push('還多打出一件一模一樣的'); }
    if (S.odd === 'book' && Math.random() < FORGE130.BOOK) { const bp = Forge.learn(R.tier, 'book', null, wn); if (bp) more.push(`順手記下了「${bp.name}」的圖紙`); }
    if (keepCat && cat) more.push(`${Forge.name(cat)}沒有用掉`);
    if (up) more.push(up);
    G.stats.forged111 = (G.stats.forged111 || 0) + 1;
    Forge.vprune();
    const nm = Forge.T(R.k)[vid].name;
    return { ok: true, who, vid, more, msg: `${wn}打好了「${nm}」！${more.length ? more.join('，') + '。' : ''}` };
  },

  // ---------- 鍛造圖紙（v127：拿到就學會，原本是聽傳聞） ----------
  // 祕境、妖物給得出的最高品級：後山礦坑前兩層凡品、再往下良品；其他祕境珍品，五十五級以上的地方或二周目起稀世；
  //   頭目再高一階（最高傳說）
  bpCap(areaId, L, fi, boss) {
    let c;
    if (areaId === 'quarry') c = fi <= 1 ? 1 : 2;
    else { const lv = Number.isFinite(L) ? L : 1; c = lv >= 55 || Forge.cycle() >= 2 ? 4 : 3; }
    return Math.min(5, c + (boss ? 1 : 0));
  },
  // 學會一張：src 'search'／'fight'／'boss'；r 是這一趟（記進戰利品頁）；亂數不管有沒有東西可以給都擲一次（重播才對得上）
  learn(cap, src, r, foe) {
    if (!Forge.on()) return null;
    Forge.g();
    const roll = Math.random();
    const pool = Forge.recipes().filter(R => !Forge.known(R.id) && R.tier <= cap && Forge.dropOK(R));
    if (!pool.length) return null;
    const w = pool.map(x => (src === 'boss' ? x.tier * x.tier : x.tier) * (x.k === 'w' ? Gear211.weight(Forge.d(x)) : 1)), tot = w.reduce((a, b) => a + b, 0);
    let t = roll * tot, R = pool[pool.length - 1];
    for (let i = 0; i < pool.length; i++) { t -= w[i]; if (t < 0) { R = pool[i]; break; } }
    if (r && r._rp111) return null;   // 重播：亂數照擲，不給東西
    G.forge111.known[R.id] = 1;
    const d = Forge.d(R), who = foe || '妖物';
    const T = {
      search: [`在石縫裡找到一張舊圖紙，畫著「${d.name}」的打法。`, `牆角壓著一張發黃的鍛造圖紙，是「${d.name}」。`],
      fight: [`${who}身上掉出一張鍛造圖紙，畫的是「${d.name}」。`],
      boss: [`${who}倒下的地方留著一張鍛造圖紙，畫的是「${d.name}」。`],
      book: [`${who}翻舊書的時候，找到了「${d.name}」的打法，就抄了下來。`],   // v130：白墨冶煉的奇效
    }[src] || [`拿到「${d.name}」的鍛造圖紙。`];
    const text = U.pick(T);
    G.forge111.rumors.unshift({ id: R.id, text });
    G.forge111.rumors = G.forge111.rumors.slice(0, 8);
    if (r && r.gain) { r.gain.bp111 = r.gain.bp111 || []; r.gain.bp111.push(R.id); }
    return { id: R.id, text, name: d.name };
  },

  // ---------- 掉落 ----------
  // 祕境搜刮
  onSearch(r, f) {
    if (!r || r.arena || !Forge.on() || (typeof RP66 !== 'undefined' && RP66.real)) return;
    const q = r.areaId === 'quarry', S = q ? FORGE111.SEARCH.quarry : FORGE111.SEARCH.other;
    const L = f && Number.isFinite(f.lv) ? f.lv : 1, fi = r.fi;
    if (Math.random() < S[0]) {
      const k = Forge.areaOre(r.areaId, L, fi);
      if (k) { const n = U.randInt(S[1], S[2]); Forge.give(k, n, r); Forge.logGot(r, `撿到礦石「${ORE111[k].name}」×${n}。`); }
    }
    if (!q) {   // v213：其他地方偶爾也有低級的礦石
      const town = !!(DUNGEONS[r.areaId] && DUNGEONS[r.areaId].town), W = FORGE111.LOW;
      if (Math.random() < (town ? W.town : L >= 60 ? W.high : W.search)) { const k = Forge.lowOre(), n = town ? 1 : U.randInt(1, 2); Forge.give(k, n, r); Forge.logGot(r, `撿到礦石「${ORE111[k].name}」×${n}。`); }
    }
    if (Math.random() < FORGE111.BP.search) {   // v127：鍛造圖紙（後山礦坑也撿得到）
      const bp = Forge.learn(Forge.bpCap(r.areaId, L, fi, false), 'search', r);
      if (bp) Forge.logGot(r, `${bp.text}（已記在「製作」的冶煉）`);
    }
    // v130：副材料（後山礦坑第三層以下是火紋石；其他祕境看等級）
    const cq = q ? (fi >= 2 ? FORGE130.DROP.qsearch : 0) : FORGE130.DROP.search;
    if (cq && Math.random() < cq) {
      const k = Forge.catOre(r.areaId, L);
      if (k) { Forge.give(k, 1, r); Forge.logGot(r, `撿到副材料「${ORE111[k].name}」×1。`); }
    }
  },
  // 打贏一場（explore.js 的 ingDrop 那一刻）
  onFight(r, b, d, got, isAdd) {
    // 重播（RP66.real）時照樣擲骰、只是不給東西，亂數才會跟錄的那一場一樣（2026-12-16）
    if (!r || r.arena || !b || !d || !Forge.on()) return;
    if (d.arena || b.d && b.d.arena) return;
    if (typeof RP66 !== 'undefined' && RP66.real) { got = []; r = Object.assign(Object.create(r), { _rp111: 1 }); }
    const L = Number.isFinite(b.L) ? b.L : d.L;
    if (!isAdd && b.boss) {
      const first = !(G.dungeon && G.dungeon.bosses && G.dungeon.bosses[b.id]);
      const n4 = U.randInt(FORGE111.BOSS4[0], FORGE111.BOSS4[1]), k4 = FORGE111[Math.random() < 0.5 ? 'M' : 'S'][4];
      Forge.give(k4, n4, r); got.push(`${ORE111[k4].name}×${n4}`);
      const p = FORGE111.BOSS5[Math.min(3, Forge.cycle()) - 1] + (first ? 0.3 : 0);
      if (Math.random() < p) { const k5 = Forge.bossOre5(b.id); Forge.give(k5, 1, r); got.push(`${ORE111[k5].name}×1`); }
      if (Math.random() < (first ? FORGE111.BP.boss : FORGE111.BP.bossAgain)) {   // v127：鍛造圖紙
        const bp = Forge.learn(Forge.bpCap(r.areaId, L, r.fi, true), 'boss', r, b.name || d.name);
        if (bp) got.push(`鍛造圖紙「${bp.name}」`);
      }
      // v130：副材料
      const D = FORGE130.DROP;
      if (Math.random() < D.boss4) { Forge.give('tiangong', 1, r); got.push(`${ORE111.tiangong.name}×1`); }
      if (Math.random() < D.boss5 + (first ? D.boss5First : 0)) { Forge.give('hongmeng', 1, r); got.push(`${ORE111.hongmeng.name}×1`); }
      return;
    }
    const tags = d.tags || [], el = !isAdd && (b.el86 || b.elite) && !b.after, dropK = Explore.dropK(b, r);
    const p = el ? FORGE111.FIGHT.elite : r.areaId === 'quarry' ? FORGE111.FIGHT.quarry : tags.includes('stone') ? FORGE111.FIGHT.stone : 0;
    if (p > 0 && Math.random() < p * dropK) {
      const k = Forge.areaOre(r.areaId, L, r.fi);
      if (k) { Forge.give(k, 1, r); got.push(`${ORE111[k].name}×1`); }
    }
    if (!isAdd && !b.after && Math.random() < (el ? FORGE111.BP.elite : FORGE111.BP.fight) * dropK) {   // v127：鍛造圖紙（帶頭的那一隻）
      const bp = Forge.learn(Forge.bpCap(r.areaId, L, r.fi, false), 'fight', r, b.name || d.name);
      if (bp) got.push(`鍛造圖紙「${bp.name}」`);
    }
    // v130：副材料（異種；後山礦坑第三層以下的妖物）
    const cp = el ? FORGE130.DROP.elite : (r.areaId === 'quarry' && r.fi >= 2 ? FORGE130.DROP.qfight : 0);
    if (cp && Math.random() < cp * dropK) { const k = Forge.catOre(r.areaId, L); if (k) { Forge.give(k, 1, r); got.push(`${ORE111[k].name}×1`); } }
    if (!p && Math.random() < FORGE111.LOW.fight * dropK) { const k = Forge.lowOre(); Forge.give(k, 1, r); got.push(`${ORE111[k].name}×1`); }   // v213：其他地方的一般妖物，偶爾帶著低級的礦石
  },
  // 採集（白天派人出去）：回傳要接在訊息後面的字
  onGather(e) {
    if (!Forge.on() || !e) return '';
    const loc = typeof LOCATIONS !== 'undefined' && LOCATIONS.find(l => l.id === e.loc);
    if (!loc) return '';
    const req = loc.req || 0, out = [];
    if (req >= 45 && Math.random() < 0.25) {
      const t = req >= 60 && Math.random() < 0.3 ? 4 : 3, k = FORGE111[Math.random() < 0.5 ? 'M' : 'S'][t];
      Forge.give(k, 1); out.push(`還找到礦石「${ORE111[k].name}」×1。`);
    }
    if (loc.id !== 'mine' && Math.random() < FORGE111.LOW.gather) { const k = Forge.lowOre(), n = U.randInt(1, 2); Forge.give(k, n); out.push(`路上撿到礦石「${ORE111[k].name}」×${n}。`); }   // v213
    return out.join('');   // v127：採集不再聽到打法
  },
  // 冒險隊
  onDelve(t, res) {
    if (!Forge.on() || !t || !res || res === 'fail') return '';
    const A = DUNGEONS[t.area], f = A && A.floors[t.fi];
    if (!f) return '';
    const out = [];
    const p = (t.area === 'quarry' ? FORGE111.SEARCH.quarry[0] : FORGE111.SEARCH.other[0]) * (res === 'win' ? 1 : 0.5);
    if (Math.random() < p) { const k = Forge.areaOre(t.area, f.lv, t.fi); if (k) { const n = t.area === 'quarry' ? U.randInt(1, 3) : 1; Forge.give(k, n); out.push(`礦石「${ORE111[k].name}」×${n}`); } }
    if (t.area !== 'quarry' && Math.random() < FORGE111.LOW.delve * (res === 'win' ? 1 : 0.5)) { const k = Forge.lowOre(), n = U.randInt(1, 2); Forge.give(k, n); out.push(`礦石「${ORE111[k].name}」×${n}`); }   // v213
    return out.length ? `另外帶回${out.join('、')}。` : '';   // v127：冒險隊不再帶回打法
  },

  // ---------- 畫面 ----------
  cat: 'w',
  oreBarHTML() {
    Forge.g();
    const ks = FORGE111.ORDER.filter(k => (G.ore111[k] || 0) > 0);
    const cells = ks.map(k => `<span class="ore111-c ot${ORE111[k].tier}" data-tip="${ORE111[k].name}（${typeof Tier !== 'undefined' ? Tier.name(ORE111[k].tier) : ''}）：${ORE111[k].d}">${Forge.icon(k)}<b>${G.ore111[k]}</b></span>`).join('');   // v136：只放圖示和數量，名稱在提示裡
    return `<div class="ore111-bar"><span class="ore111-c st" data-tip="石材">${typeof iconImg === 'function' ? iconImg('stone', 20) : ''}<b>${Math.max(0, G.stone || 0)}</b></span>${cells || '<small class="dim">還沒有礦石。後山礦坑裡最多，別的地方偶爾也撿得到，也可以派人去西嶺礦場採。</small>'}</div>`;
  },
  matsHTML(R, big) {
    // v136：材料只放圖示和數量（銀兩寫「文」），名稱和手上有多少放在提示裡，省空間
    const chip = (k, n) => { const h = Forge.have(k), lack = h < n, tip = `${Forge.name(k)}：要 ${n.toLocaleString()}${k === 'money' ? ' 文' : ''}，有 ${Math.floor(h).toLocaleString()}${k === 'money' ? ' 文' : ''}`; return `<span class="rn fg136 ${lack ? 'lack' : 'ok'}" data-tip="${tip}">${Forge.icon(k)}${k === 'money' ? `${n.toLocaleString()} 文` : n}${big ? `<small>${lack ? `有 ${Math.floor(h)}` : '夠'}</small>` : ''}</span>`; };
    return Object.keys(R.ore).map(k => chip(k, R.ore[k])).join('') + chip('stone', R.stone) + chip('money', R.money);
  },
  statOf(R) {
    const d = Forge.d(R);
    try { return R.k === 'w' ? Armory.statText(d) : R.k === 'a' ? Armor.statText(d) : Gear.statText(d); } catch (e) { return ''; }
  },
  iconOf(R) {
    const d = Forge.d(R);
    try { return R.k === 'w' ? Armory.icon(d) : R.k === 'a' ? Armor.icon(d) : Gear.icon(d); } catch (e) { return ''; }
  },
  owned(R) {   // v130：冶煉出來的（id 後面帶 ~編號）也算同一種
    const L = R.k === 'w' ? (G.gear || []) : R.k === 'a' ? (typeof Armor !== 'undefined' ? Armor.list() : []) : (typeof Gear !== 'undefined' ? Gear.list() : []);
    return L.filter(x => Forge.base(x) === R.item).length;
  },
  // 2026-12-26（作者：讓冶煉更有目的）：打這一件，店裡誰換上會變強（那一格空著，或穿的品級比較低）；等級高的排前面
  better(R) {
    const d = Forge.d(R), slot = FORGE131.SLOT[R.k], T = Forge.T(R.k);
    const all = ['player', ...State.joined().filter(id => id !== 'player')];
    const spare = Forge.owned(R) - all.filter(id => G.companions[id] && Forge.base(G.companions[id][slot] || '') === R.item).length;   // 倉庫裡還有沒人穿的
    const L = all.filter(id => {
      const c = G.companions[id]; if (!c) return false;
      if (R.k === 'w' && !(Gear211.fits(id, R.item) && (d[Martial.mainStat(id)] || 0) > 0)) return false;
      if (R.k !== 'w' && d.only && !d.only.includes(id)) return false;
      const now = c[slot] && T[c[slot]];
      return !now || (now.tier || 1) < R.tier;
    });
    return L.length > spare ? L.sort((a, b) => State.lv(b) - State.lv(a)) : [];   // 拿現成的就夠了，不用再打
  },
  upHTML(R, who) {
    const L = who || Forge.better(R);
    if (!L.length) return R.k === 'w' ? Gear211.usersHTML(Forge.d(R)) : '';
    return `<small class="fg111-up">換上會變強：${L.slice(0, 3).map(id => U.esc(State.name(id))).join('、')}${L.length > 3 ? `等 ${L.length} 人` : ''}</small>`;
  },
  tabHTML() {
    Forge.g();
    const all = Forge.recipes(), kn = all.filter(R => Forge.known(R.id)).length;
    // v127：只列拿到的圖紙，沒拿到的不顯示，也不寫總數
    const cats = ['w', 'a', 't'].map(c => {
      const n = all.filter(R => R.k === c && Forge.known(R.id)).length;
      return `<button class="fchip ${Forge.cat === c ? 'on' : ''}" data-act="forge111Cat" data-v="${c}">${FORGE111.CAT[c]} ${n}</button>`;
    }).join('') + `<button class="fchip fg131-chip ${Forge.cat === 'r' ? 'on' : ''}" data-act="forge111Cat" data-v="r">重鍛 ${Forge.reList().length}</button>`;   // v131
    const flv = Forge.lv();
    // 有人換上會變強的排前面，其次是品級高的；冶煉爐等級不夠的放最後
    const list = all.filter(R => R.k === Forge.cat && Forge.known(R.id)).map(R => ({ R, up: Forge.better(R), lock: R.tier > flv }))
      .sort((a, b) => a.lock - b.lock || !!b.up.length - !!a.up.length || (a.lock ? a.R.tier - b.R.tier : b.R.tier - a.R.tier));
    const rows = list.map(({ R, up }) => {
      const d = Forge.d(R), badge = typeof Tier !== 'undefined' ? Tier.badge(R.tier, R.tier >= INHERIT_TIER) : '';
      const L = Forge.lacks(R), own = Forge.owned(R), lock = R.tier > flv;   // v130：冶煉爐等級不夠的圖紙照樣列出來，不能打
      const btn = lock ? `<button class="btn sm" disabled>冶煉爐 ${R.tier} 級</button>` : `<button class="btn sm ${L.length ? 'no246' : ''}" data-act="forge111" data-id="${R.id}">打造</button>`;
      const only = d.only ? `<span class="only-tag">${d.only.map(x => State.name(x)).join('、')}專用</span>` : '';   // v158：量身打造的圖紙
      return `<div class="shop-item fg111 ${lock ? 'fg130-lock' : ''}">${Forge.iconOf(R)}<div class="fg111-main"><div class="fg111-top"><b>${d.name}</b>${badge}${d.kind ? `<span class="k211">${d.kind}</span>` : ''}${only}</div>${Shop39.rows({ w: 'weapon', a: 'armor', t: 'trinket' }[R.k], d, `<span>持有 ${own}</span>`)}${Forge.upHTML(R, up)}
        <div class="fg111-foot"><div class="fg111-mat rumor-need">${Forge.matsHTML(R)}</div>${btn}</div></div></div>`;   // v217：材料、持有、按鈕原本各佔一列，一張卡 165 點高，幾十張要捲很久
    }).join('');
    const ru = (G.forge111.rumors || []).slice(0, 4).map(x => `<span class="ex-chip">${U.esc((x.text.match(/「(.+?)」/) || [0, x.text])[1])}</span>`).join('');
    return `${Forge.lvHTML()}
      ${Forge.oreBarHTML()}
      ${ru ? `<h3>最近拿到的圖紙</h3><div class="sec-items">${ru}</div>` : ''}
      <h3>鍛造圖紙 <small>${kn}</small></h3>
      <div class="fg111-cats">${cats}</div>
      ${Forge.proHTML(Forge.cat)}
      ${Forge.cat === 'r' ? Forge.reTabHTML() : `<div class="shop-list fg111-list">${rows || '<small class="dim">這一類還沒有圖紙。</small>'}</div>`}`;
  },
  // 打造視窗（樣子跟配藥視窗一樣）
  sel: null,
  bodyHTML() {
    const R = Forge.get(Forge.sel); if (!R) return '';
    const d = Forge.d(R), L = Forge.lacks(R);
    const rows = Forge.needRows(R), note = Forge.lackNote(L);
    // v130：冶煉師、副材料、成功率
    const sm = Smith130.list(R);
    if (!Forge.smith || !sm.some(x => x.id === Forge.smith)) Forge.smith = sm.length ? sm[0].id : null;
    const who = Forge.smith;
    const catRow = Forge.catRow();
    // v132：冶煉師、副材料改用另外的選單（Forge.pick），這裡只放目前選的那一個
    if (Forge.pick === 'smith') return Forge.smithPickHTML(sm.map(x => ({ id: x.id, p: x.p, sub: Forge.smithSub(x.id, R), k: R.k })));
    if (Forge.pick === 'cat') return Forge.catPickHTML();
    const chips = Forge.smithRow(who, sm.length, who ? Forge.rate(R, who, null) : 0, R.k);
    const p = who ? Forge.rate(R, who, Forge.catSel) : 0;
    const go = who && !L.length;
    return `<div class="b49-head">${Forge.iconOf(R)}<div${Armory.tip(d)}><b>${d.name}</b>${typeof Tier !== 'undefined' ? Tier.badge(R.tier) : ''}<small>${Forge.statOf(R)}・持有 ${Forge.owned(R)}</small>${Forge.upHTML(R)}</div></div>
      <ul class="b49-ing">${rows}</ul>${note}
      <h4 class="fg130-h">冶煉師</h4><div class="fg130-sms">${chips || '<small class="dim">現在沒有人能冶煉。</small>'}</div>
      ${who ? `<p class="fg130-who">${Smith130.text(who, R)}</p>` : ''}
      <h4 class="fg130-h">副材料</h4>${catRow}
      <div class="fg130-rate">成功率 <b>${p}%</b>${Forge.missHTML(R.id)}<small>失敗時礦石用掉一半，石材、銀兩、副材料照扣。</small></div>
      ${Forge.goHTML('forge111Go', '', go)}`;
  },
  open(rid) {
    const R = Forge.get(rid); if (!R || !Forge.known(rid)) return;
    if (R.tier > Forge.lv()) { UI.toast(`冶煉爐要升到 ${R.tier} 級才打得出來。`); return; }
    Forge.sel = rid; Forge.pick = null;
    UI.modal(`<h2>冶煉</h2><div class="b49 fg111-pop">${Forge.bodyHTML()}</div>`, [{ text: '返回', keep: true, fn: Forge.back }], { cls: 'b49-modal' });
  },
  // v246：下面的「返回」退一步。在選冶煉師、選副材料的時候回到打造的視窗，不是整個關掉（原本上面、下面各有一顆「返回」，去的地方不一樣）
  back() { if (Forge.pick) { Forge.pick = null; Forge.redraw(); } else UI.closeModal(); },
  redraw() {
    if (typeof document === 'undefined') return;
    const el = document.querySelector('#modal .fg111-pop'); if (el) el.innerHTML = Forge.bodyHTML();
    const re = document.querySelector('#modal .fg131-pop'); if (re) re.innerHTML = Forge.reBodyHTML();   // v131：重鍛視窗
  },
  // hand：一錘一錘打出來的結果（v234，Hand234.end 呼叫），沒給就是一口氣打完
  go(hand) {
    const R = Forge.get(Forge.sel); if (!R) return;
    const out = Forge.make(R.id, { smith: Forge.smith, cat: Forge.catSel, hand });
    if (!out.ok && !out.fail) { UI.toast(out.msg, 'bad'); Forge.redraw(); return; }
    // v217：打成、打壞都跳打鐵的畫面（ui-07 的 [v217forge]）
    if (out.ok) { try { Gear.flush(); } catch (e) { Dbg.err(e); } }
    UI.renderTop(); UI.renderTabBody();
    const d = out.ok ? Forge.T(R.k)[out.vid] : Forge.d(R);
    Forge217.show({ ...out, hand: !!hand, k: R.k, d, base: Forge.d(R).name, tier: R.tier, img: Forge.iconOf(R), p: out.ok ? 0 : Forge.rate(R, out.who, Forge.have(out.cat) > 0 ? out.cat : null), lack: Forge.lacks(R).length > 0,
      home: () => Forge.open(R.id), again: () => { Forge.sel = R.id; Forge.smith = out.who; Forge.catSel = out.cat && Forge.have(out.cat) > 0 ? out.cat : null; if (hand) Hand234.start(''); else Forge.go(); } });
  },
  // 冶煉爐升級（v130）
  upGo() {
    const out = Forge.up();
    if (out.ok) Act180.done('in_furnace');
    UI.toast(out.msg, out.ok ? 'good' : 'bad');
    if (out.ok) { UI.renderTop(); UI.renderTabBody(); }
  },
};
if (typeof window !== 'undefined') window.Forge = Forge;

// ---------- 三個子分頁 ----------
const Make111 = {
  SUB: [
    { k: 'cook',  name: '研發', lock: '還沒有人懂得研究新菜。' },
    { k: 'brew',  name: '製藥', lock: '要等懂醫術的人加入。' },
    { k: 'forge', name: '冶煉', lock: '要等會打鐵的人加入。' },
  ],
  u0: null,   // 原本的 Story.unlocked
  open(k) {
    if (typeof G === 'undefined' || !G || !G.companions) return false;
    if (k === 'cook') return !!(Make111.u0 ? Make111.u0.call(Story, 'research') : true) || !!G.companions.mo;
    if (k === 'brew') return !!G.companions.baizhi;
    if (k === 'forge') return Forge.on();
    return false;
  },
  any() { return Make111.SUB.some(s => Make111.open(s.k)); },
  cur() {
    let s = (typeof UI !== 'undefined' && UI.make111) || 'cook';
    if (!Make111.open(s)) { const f = Make111.SUB.find(x => Make111.open(x.k)); s = f ? f.k : 'cook'; }
    return s;
  },
  count(k) {
    if (k === 'cook') return `${Object.keys(G.recipes || {}).length}/${RECIPES.length}`;
    if (k === 'brew') return typeof Brew !== 'undefined' ? `${BREWS.filter(f => Brew.known(f.id)).length}/${BREWS.length}` : '';
    return `${Forge.recipes().filter(R => Forge.known(R.id)).length}`;   // v127：圖紙不寫總數
  },
  barHTML(cur) {
    const rb = (G.brewRumors && G.brewRumors.length) || 0;
    return `<div class="make-sub mk111">${Make111.SUB.map(s => {
      const ok = Make111.open(s.k);
      if (!ok) return `<button class="btn sm locked" data-act="make111" data-v="${s.k}" data-tip="${s.lock}">🔒${s.name}</button>`;
      const badge = s.k === 'brew' && rb ? `<i class="badge">${rb}</i>` : s.k === 'cook' && G.rumors && G.rumors.length ? `<i class="badge">${G.rumors.length}</i>` : '';
      return `<button class="btn sm ${cur === s.k ? 'on' : ''}" data-act="make111" data-v="${s.k}">${s.name} <small>${Make111.count(s.k)}</small>${badge}</button>`;
    }).join('')}</div>`;
  },
  // 製藥頁：只留藥材和藥方用得到的食材
  brewPick(h) {
    const mats = new Set(Brew.mats());
    return h.replace(/<div class="ingpick">([\s\S]*?)<\/div>(?=\s*<h3)/, (m, inner) => {
      let keep = inner.replace(/<span class="ingbtn lack"[^>]*>[\s\S]*?<\/small><\/span>/g, '')
        .replace(/<button class="ingbtn[^"]*"[^>]*data-id="([^"]+)"[^>]*>[\s\S]*?<\/button>/g, (b, id) => mats.has(id) ? b : '');
      if (!/<button/.test(keep)) keep = '<small>手邊沒有藥材。田園種得出來，市集也買得到一些。</small>';
      return `<div class="ingpick">${keep}</div>`;
    });
  },
};
if (typeof window !== 'undefined') window.Make111 = Make111;

(function () {
  // 哪一位先來都能打開「製作」分頁
  if (typeof Story !== 'undefined' && Story.unlocked) {
    const u0 = Make111.u0 = Layers.below('Story.unlocked', 'v111forge', Story);
    Layers.add('Story.unlocked', 'v111forge', function (tab) {
      const v = u0.apply(this, arguments);
      if (v || tab !== 'research') return v;
      return !!(typeof G !== 'undefined' && G && G.companions && (G.companions.baizhi || G.companions.tie));
    }, Story);
  }
  // 藥方的傳聞要白芷在
  if (typeof Brew !== 'undefined') Brew.on = function () { return Make111.open('brew'); };
  // 研發只做菜、製藥只配藥
  if (typeof State !== 'undefined' && State.research && typeof BREWS !== 'undefined') {
    const rs0 = Layers.below('State.research', 'v111forge', State);
    const FAIL = ['一鍋黑漆漆的……這是什麼？', '味道……很有創意。', '連後院的狗都不吃。'];
    Layers.add('State.research', 'v111forge', function (ids) {
      const sub = typeof UI !== 'undefined' ? UI.makeSub : null;
      if (sub === 'brew') return Brew.tryMix(ids);
      const set = [...new Set(ids || [])].sort().join(',');
      const isBrew = BREWS.some(x => Object.keys(x.ing).sort().join(',') === set);
      if (sub === 'cook' && isBrew) return { ok: false, msg: Make111.open('brew') ? '這幾樣比較像藥方的配法，到「製藥」試試看。' : '這幾樣放在一起，好像不是做菜的配法。' };
      const out = rs0.apply(this, arguments);
      if (sub === 'cook' && out && !out.ok && !out.known && /藥性|苦水|藥渣|白芷/.test(out.msg || '')) out.msg = U.pick(FAIL);
      return out;
    }, State);
  }
  // 冶煉的傳聞、礦石
  if (typeof Explore !== 'undefined') {
    const sc0 = Layers.below('Explore.scavenge', 'v111forge', Explore);
    Layers.add('Explore.scavenge', 'v111forge', function (f) {
      const out = sc0.apply(this, arguments);
      try { Forge.onSearch(Explore.run, f); } catch (e) { if (typeof console !== 'undefined') console.warn('v111forge', e); }
      return out;
    }, Explore);
    const id0 = Layers.below('Explore.ingDrop', 'v111forge', Explore);
    Layers.add('Explore.ingDrop', 'v111forge', function (d, got) {
      const out = id0.apply(this, arguments);
      try {
        const r = Explore.run;
        if (r && Array.isArray(got)) {
          const isAdd = !!r.battle, b = isAdd ? ((r.battle.adds || []).find(a => a && (a.d === d || ENEMIES[a.id] === d)) || { d, L: d.L }) : Explore.lastFoes;
          if (b && (isAdd || b.d === d || (b.id && ENEMIES[b.id] === d))) Forge.onFight(r, b, d, got, isAdd);
        }
      } catch (e) { if (typeof console !== 'undefined') console.warn('v111forge', e); }
      return out;
    }, Explore);
  }
  if (typeof State !== 'undefined' && State.resolveExpedition) {
    const re0 = Layers.below('State.resolveExpedition', 'v111forge', State);
    Layers.add('State.resolveExpedition', 'v111forge', function (e) {
      const msg = re0.apply(this, arguments);
      try { const x = Forge.onGather(e); if (x && typeof msg === 'string') return msg + x; } catch (er) { if (typeof console !== 'undefined') console.warn('v111forge', er); }
      return msg;
    }, State);
  }
  if (typeof Delve !== 'undefined' && Delve.resolve) {
    const dr0 = Layers.below('Delve.resolve', 'v111forge', Delve);
    Layers.add('Delve.resolve', 'v111forge', function (t) {
      const o = dr0.apply(this, arguments);
      try { if (o && o.text) { const x = Forge.onDelve(t, o.res); if (x) o.text += x; } } catch (e) { if (typeof console !== 'undefined') console.warn('v111forge', e); }
      return o;
    }, Delve);
  }
  // 頭目戰利品頁：礦石也列出來
  if (typeof Win55 !== 'undefined' && Win55.diff) {
    const df0 = Layers.below('Win55.diff', 'v111forge', Win55);
    Layers.add('Win55.diff', 'v111forge', function (W) {
      const out = df0.apply(this, arguments);
      try {
        const g1 = (W && W.r && W.r.gain && W.r.gain.ore111) || {}, g0 = (W && W.gain0 && W.gain0.ore111) || {};
        for (const k of FORGE111.ORDER) { const n = (g1[k] || 0) - (g0[k] || 0); if (n > 0 && Array.isArray(out)) out.push({ ic: Forge.icon(k, 'big'), name: ORE111[k].name, sub: '礦石', n, rare: ORE111[k].tier >= 4 ? 1 : 0, tip: `冶煉用的礦石。${ORE111[k].d}找得到。` }); }
        // v127：這一場拿到的鍛造圖紙
        const b1 = (W && W.r && W.r.gain && W.r.gain.bp111) || [], b0 = (W && W.gain0 && W.gain0.bp111) || [];
        for (const id of b1.slice(b0.length)) { const R = Forge.get(id), d = R && Forge.d(R); if (d && Array.isArray(out)) out.push({ ic: Forge.iconOf(R), name: d.name, sub: '鍛造圖紙', n: 1, rare: R.tier >= 4 ? 1 : 0, tip: '已記在「製作」的冶煉。' }); }
      } catch (e) { Dbg.err(e); }
      return out;
    }, Win55);
  }
  // 圖鑑：頭目首次擊敗那幾行
  if (typeof Loot52 !== 'undefined' && Loot52.lines) {
    const ln0 = Layers.below('Loot52.lines', 'v111forge', Loot52);
    Layers.add('Loot52.lines', 'v111forge', function (id) {
      const out = ln0.apply(this, arguments);
      try { if (Array.isArray(out) && out.length) out.push({ name: `礦石「${ORE111[Forge.bossOre5(id)].name}」`, rate: '喚回來再打倒也可能掉' }); } catch (e) { Dbg.err(e); }
      return out;
    }, Loot52);
  }
  // 周目：學會的打法、珍品以上的礦石
  if (typeof Cycle !== 'undefined') {
    Cycle.onRecord(function (r) {
      if (!r || !r.carry || typeof G === 'undefined' || !G) return;
      r.carry.forge111 = Object.assign({}, (G.forge111 && G.forge111.known) || {});
      const o = {}; for (const k in (G.ore111 || {})) if (ORE111[k] && ORE111[k].tier >= INHERIT_TIER && G.ore111[k] > 0) o[k] = G.ore111[k];
      r.carry.ore111 = o;
      // v130：冶煉爐等級、編號、帶得過去的那幾件冶煉裝備（其他 onRecord 已經把要帶的裝備放進 r.carry）
      const F = G.forge111 || {}, own = { w: [], a: [], t: [] }, vars = {};
      for (const [k, L] of [['w', r.carry.gear], ['a', r.carry.armors], ['t', r.carry.trinkets]]) for (const id of L || []) if (F.vars && F.vars[id]) { own[k].push(id); vars[id] = F.vars[id]; }
      r.carry.forge130 = { lv: Number.isFinite(F.lv) ? F.lv : 1, vn: F.vn || 0, vars, own, xp: F.xp || {} };   // v234：熟練跟著冶煉爐一起帶
    }, 'v111forge.js');
    Cycle.onApply(function (g, rec) {
      const c = (rec && rec.carry) || {};
      if (!g) return;
      g.forge111 = { known: Object.assign({}, c.forge111 || {}), rumors: [], note: 0 };   // v126：新的一輪，姜鐵兒加入時再跳一次「冶煉已解鎖」
      if (Object.keys(g.forge111.known).length) g.forge111.start = 1;
      g.ore111 = Object.assign({}, c.ore111 || {});
      // v130：冶煉爐等級跟著走；冶煉出來的裝備先登記，再補回裝備袋（前面的 onApply 篩裝備時，這一頁剛打開還沒登記就會被篩掉）
      const f = c.forge130 || {};
      g.forge111.lv = Number.isFinite(f.lv) ? f.lv : 1;
      g.forge111.vn = f.vn || 0;
      g.forge111.vars = Object.assign({}, f.vars || {});
      g.forge111.xp = JSON.parse(JSON.stringify(f.xp || {}));
      Forge.vreg(g);
      const own = f.own || {};
      for (const [k, key] of [['w', 'gear'], ['a', 'armors'], ['t', 'trinkets']]) {
        g[key] = g[key] || [];
        for (const id of own[k] || []) if (Forge.T(k)[id] && !g[key].includes(id)) g[key].push(id);
      }
    }, 'v111forge.js');
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  // v127：打烊結算的鐵匠傳聞拿掉了（原本包 UI.showSummary）
  // 製作分頁
  const tr0 = Layers.below('UI.tabResearch', 'v111forge', UI);
  Layers.add('UI.tabResearch', 'v111forge', function () {
    const sub = Make111.cur();
    const bar = Make111.barHTML(sub);
    if (!Make111.open(sub)) return bar + `<p class="hint">${Make111.SUB.find(s => s.k === sub).lock}</p>`;
    if (sub === 'forge') return bar + Forge.tabHTML();
    UI.makeSub = sub === 'brew' ? 'brew' : 'cook';
    let h = tr0.apply(this, arguments);
    if (typeof h !== 'string') return h;
    h = h.replace(/<div class="make-sub">[\s\S]*?<\/div>/, '');
    if (sub === 'cook') {
      const br = typeof Brew !== 'undefined' ? Brew.rumorHTML() : '';
      if (br) h = h.replace(br, '');
    } else {
      const fr = typeof Ops !== 'undefined' && Ops.rumorHTML ? Ops.rumorHTML() : '';
      if (fr) h = h.replace(fr, '');
      h = h.replace('>試做！<', '>試配！<');
      h = Make111.brewPick(h);
    }
    return bar + h;
  }, UI);
  UI.onAct(['make111', 'forge111', 'forge111Go', 'forge111Cat', 'research', 'forge130Smith', 'forge130Cat', 'forge130Up', 'forge131Re', 'forge131Go', 'forge132Pick', 'forge234Go'], function (a, ds, el, next) {
    ds = ds || {};
    switch (a) {
      case 'make111': {
        const k = ds.v;
        if (!Make111.open(k)) { const s = Make111.SUB.find(x => x.k === k); UI.toast(s ? s.lock : '還不能用'); return; }
        if (UI.make111 !== k) UI.potSel = [];
        UI.make111 = k; UI.lastResearch = null;
        UI.renderTabBody(); return;
      }
      case 'forge111': Forge.open(ds.id); return;
      case 'forge111Go': Forge.go(); return;
      case 'forge234Go': Hand234.start(ds.v || ''); return;   // v234：一錘一錘打（v 是 re 的時候是重鍛）
      case 'forge130Smith': if (Smith130.ok(ds.id)) Forge.smith = ds.id; Forge.pick = null; Forge.redraw(); return;   // v130（v132：從選單選完回到視窗）
      case 'forge130Cat': Forge.catSel = ds.k && ORE111[ds.k] && ORE111[ds.k].cat ? ds.k : null; Forge.pick = null; Forge.redraw(); return;
      case 'forge132Pick': Forge.pick = ds.v === 'smith' || ds.v === 'cat' ? ds.v : null; Forge.redraw(); return;   // v132：打開／關上冶煉師、副材料的選單
      case 'forge130Up': Forge.upGo(); return;
      case 'forge131Re': Forge.reOpen(ds.id); return;   // v131：重鍛
      case 'forge131Go': Forge.reGo(); return;
      case 'forge111Cat': Forge.cat = ['w', 'a', 't', 'r'].includes(ds.v) ? ds.v : 'w'; UI.renderTabBody(); return;
      case 'research': {   // 每試做一次，鍋子裡的東西卸下來
        const out = next();
        UI.potSel = [];
        if (UI.tab === 'research') UI.renderTabBody();
        return out;
      }
    }
    return next();
  }, 'v111forge.js');
});

// ===== [v130forge] 冶煉爐等級、成功率、冶煉師、副材料；冶煉出來的那一件帶著冶煉師的加成 =====
// 用途：冶煉爐升級（FORGE130.UP，Forge.lv／up）才打得出高品級；每次冶煉選一位冶煉師（SMITH130、Smith130），成功率照冶煉爐、裝備難易、冶煉師等級和能力算；副材料（ORE111 的 cat）可放一個；打出來的裝備各自記加成（G.forge111.vars，Forge.vput 登記成看不見的 id「原本~編號」）
// - 2026-12-17 使用者要求：礦石太好湊、道具店沒作用，所以冶煉要有成功率；冶煉爐可以升級，等級不夠的圖紙照樣顯示但不能打；
//   每次冶煉多選一位冶煉師，姜鐵兒、謝夫、艾山特別適合；每個人加在裝備上的能力不一樣，差距不大，幾位有奇效；姜鐵兒學會趁熱打鐵再加一點。
// - 使用者決定：冶煉師的效果加在打出來的那一件上；失敗時礦石扣一半（無條件進位），石材、銀兩、副材料照扣；冶煉爐等級帶到下一輪；第三位冶煉師是艾山。
// - 成功率（%）＝ BASE[冶煉爐等級－裝備品級] ＋ 裝備難易（R.hard，±HARD）＋ 冶煉師（rate）＋ 等級（每級 LV_K，最多 LV_CAP）
//   ＋ 體魄（v132：原本看武力、靈力或防禦，改成看體魄；面板數字每 STR_K 點 +1，最多 STR_CAP）＋ 姜鐵兒的趁熱打鐵（HOT）＋ 少掌櫃的姜家鍛法 ＋ 熟練 ＋ 副材料；夾在 MIN～MAX。
// - v234（作者 2026-12-28「調整成武器、裝備、飾品，各自有各自擅長的人（姜鐵兒是武器、艾山是飾品），再找一個擅長防具；主角是三個都擅長，但成功率沒有以上三個人高」）：
//   ・SMITH130 的 pro：姜鐵兒 w 兵器、鐵山 a 防具、艾山 t 飾品、少掌櫃 wat 三類都會。擅長那一類加 PRO（少掌櫃只加 PRO_ME），體魄那一份直接給滿（本事，不是蠻力），
//     最高可以到 MAX，其他人和少掌櫃最高 MAX_ETC，所以少掌櫃一定比那三位低
//   ・BASE 整排 -8，擅長的人打起來跟以前姜鐵兒差不多難；謝夫從三類都 +20 改成 +4（他跟呂布同一輪只能留一位，加入也晚）
//   ・熟練：每個人每一類各記一份（G.forge111.xp），打成 +2、打壞 +1，到 RANK 就升一階，成功率一階 +RANK_P
//   ・做工（q）：平常、細工、神工。能力點數 ×Q_ADD、帶上特殊能力的機會 ×Q_TR；一口氣打完靠運氣（Q_AUTO），一錘一錘打看每一錘敲得準不準（Hand234）
// - 冶煉出來的裝備：id 是「原本的 id~編號」，用 Object.defineProperty 登記成看不見（不能列舉）的欄位，所以商店、掉落、奇袋、圖鑑名單、
//   冶煉配方都列不到它，用 id 查（裝備、數值、屬性 EL56）照常查得到。讀檔時 State.migrate 登記（Forge.vreg），周目由 v111forge 的 onRecord／onApply 帶。
//   圖示照原本那一件畫（art-02 的 ItemIcon.url 去掉 ~編號），圖鑑也記原本那一件（ui-06 的 Dex128.scan）。
// - 少掌櫃的「開山破甲錘」（跟血手廚魔教的血煞魔焰掌重複）換成「姜家鍛法」：少掌櫃當冶煉師時成功率 +15%（戀人 +20%），學會就有用（v234：改成 +6%／+8%，一錘一錘打的時候絕活換成「姜家鍛法」）。
// - v130b（同一天使用者要求）：莫回多打一件、呂布扣的成功率照品級（FORGE130.MIRROR／BOLD）；
//   二十五位冶煉師各有一種特殊能力（TRAIT130），打成時有時會帶在那一件上（吸血、回血、換屬性等，效果借異種裝備的 fx105）。
//   顯示成像素圖示＋名字的小標籤（.tr130，battle-11 的 GEAR105.FX／Gear105.chips，異種裝備也一樣），說明在滑鼠移上去的提示裡；
//   原本那件已經有同一種效果時，改成把原本的效果微微提高，或換成一種變化（Forge.boost，小標籤寫「飲血・強」「百毒不侵・毒療」，字換顏色）。
const FORGE130 = {
  MAXLV: 5,
  // 冶煉爐升到幾級要的東西（2026-12-26：石材原本 60／150／300／600）
  UP: {
    2: { money: 3000,   stone: 50,  ore: { tie: 6, tong: 6 } },
    3: { money: 15000,  stone: 120, ore: { wujin: 8, lingjing: 8 } },
    4: { money: 50000,  stone: 200, ore: { hantie: 8, yuehua: 8 } },
    5: { money: 150000, stone: 400, ore: { xuanjin: 6, xingyin: 6 } },
  },
  BASE: [28, 42, 54, 63, 69],   // 冶煉爐比裝備高 0、1、2、3、4 級（v234：分了專長，整排 -8；2026-12-26 是 36／50／62／71／77）
  PRO: 28, PRO_ME: 12, MAX_ETC: 90,   // v234：擅長那一類、少掌櫃三類都會、不擅長的人（和少掌櫃）最高到幾成
  RANK: [4, 12, 26], RANK_P: 2, RANK_N: ['', '熟手', '老手', '名匠'],   // v234：熟練
  Q_N: ['', '細工', '神工'], Q_ADD: [1, 1.2, 1.5], Q_TR: [1, 1.5, 2.5],   // v234：做工
  Q_AUTO: { pro: [0.2, 0.04], me: [0.12, 0.02], etc: [0.08, 0.01] },
  Q_SAY: ['', '每個地方都顧到了，做工很細', '一點毛病都挑不出來，是件神工'],
  MISS_K: 5, MISS_CAP: 15,      // 2026-12-26：同一張圖紙每打壞一次，下一次的成功率 +MISS_K，最多 +MISS_CAP，打成就歸零（Forge.missN）
  HARD: 5,
  LV_K: 0.125, LV_CAP: 15,
  STR_K: 40, STR_CAP: 15,   // v132（2026-12-17 使用者要求「能打造的屬性跟成功率跟體魄有關」）：成功率看體魄（原本 AB_K 50／AB_CAP 15 看武力、靈力或防禦）
  // v132：加在裝備上的點數 ×（STR_BASE ＋ 體魄 ÷ STR_DIV），夾在 STR_MIN～STR_MAX（體魄 400 剛好一倍）；
  //   有特殊效果的冶煉師（特殊能力 tr，或多打一件、記圖紙、礦石不少、副材料不用掉這四種奇效）點數再 ×SP_MUL（使用者要求「有特殊效果的，增加屬性的能力就降低」）
  STR_BASE: 0.5, STR_DIV: 800, STR_MIN: 0.7, STR_MAX: 1.5, SP_MUL: 0.7, SP_ODD: ['mirror', 'book', 'fox', 'star'],
  HOT: 5,
  MIN: 5, MAX: 95,
  // 冶煉師加在裝備上的點數（照裝備品級，再乘冶煉師的 k，上下浮動 15%）
  //   2026-12-26：加五成左右（原本 6／10／15／22／30），打出來的跟店裡同一件差得比較明顯
  ADD: { 1: 9, 2: 15, 3: 22, 4: 32, 5: 44 },
  // 奇效的機會（v130b：莫回多打一件照品級，凡品 30%～傳說 1%）
  FOX: 0.5, BOOK: 0.25,
  MIRROR: { 1: 0.30, 2: 0.15, 3: 0.07, 4: 0.03, 5: 0.01 },
  // v130b：呂布的成功率照品級扣，凡品 -10%～傳說 -40%
  BOLD: { 1: -10, 2: -18, 3: -25, 4: -33, 5: -40 },
  // 副材料掉落：qsearch 後山礦坑第三層以下搜刮｜search 其他祕境搜刮｜qfight 後山礦坑第三層以下的妖物｜elite 異種｜boss4 頭目掉天工玉髓｜boss5 頭目掉鴻蒙晶核（第一次打倒再加 boss5First）
  DROP: { qsearch: 0.06, search: 0.04, qfight: 0.03, elite: 0.10, boss4: 0.3, boss5: 0.08, boss5First: 0.12 },
};
// 冶煉師：st 加在裝備上的能力（main＝那件裝備本來最高的一項）、k 點數倍率、rate 成功率、odd 奇效
//   v234：pro 擅長哪幾類（w 兵器、a 防具、t 飾品）、pk 打擅長那一類的點數倍率（加在那件裝備最高的一項上，特殊能力不打折）、why 為什麼會
const SMITH130 = {
  player:   { st: 'main', pro: 'wat', pk: 1.1 },
  tie:      { st: 'wu', pro: 'w', pk: 1.5, why: '鑄劍世家的女兒，從小跟著爹打鐵。' },
  xiefu:    { st: 'main', rate: 4, odd: 'two' },
  aishan:   { st: 'def', pro: 't', pk: 1.3, tr: 'sand', why: '跟著駝隊走了好多年，看過的首飾比吃過的香料還多。' },
  lubu:     { st: 'wu', k: 2, rateT: 'BOLD', odd: 'bold' },
  mohui:    { st: 'main', odd: 'mirror' },
  mo:       { st: 'per', odd: 'book' },
  jiu:      { st: 'ling', odd: 'fox' },
  yaoguang: { st: 'ling', odd: 'star' },
  // v130b：tr＝有時會讓打出來的裝備帶上的特殊能力（TRAIT130）
  lian: { st: 'spd', tr: 'sure' }, qing: { st: 'agi', tr: 'grit' }, miao: { st: 'ling', tr: 'vine' }, shan: { st: 'def', tr: 'guard', pro: 'a', pk: 1.3, why: '走鏢那些年，護甲破了，俺都是自己補的。' }, xuan: { st: 'ling', tr: 'elem' },
  jinling: { st: 'spd', tr: 'heat' }, shenyan: { st: 'per', tr: 'mark' }, ruyan: { st: 'per', tr: 'weak' }, yan: { st: 'wu', tr: 'streak' }, baizhi: { st: 'def', tr: 'regen' },
  moyu: { st: 'per', tr: 'chase' }, aniu: { st: 'wu', tr: 'heavy' }, sunpo: { st: 'def', tr: 'antidote' }, haire: { st: 'ling', tr: 'tideqi' }, tiangu: { st: 'spd', tr: 'sweet' },
  hailao: { st: 'wu', tr: 'wave' }, zhongwan: { st: 'per', tr: 'exec' }, guqu: { st: 'agi', tr: 'breath' }, hongxiao: { st: 'agi', tr: 'dance' }, xiaoqi: { st: 'spd', tr: 'first' },
  qiushui: { st: 'agi', tr: 'net' }, laohuai: { st: 'def', tr: 'root' }, huiming: { st: 'ling', tr: 'calm' }, xueshou: { st: 'wu', tr: 'blood' },
};
const SMITH130_ODD = {
  two: '另外再加一點迅捷',
  bold: '加得特別多，可是容易失敗，品級越高越難打成',
  mirror: '有時會多打出一件一模一樣的，品級越高越難得',
  book: '有時會順手記下另一張圖紙',
  fox: '失敗的時候，有時礦石一塊都不會少',
  star: '打成的時候，副材料不會用掉',
};
// v130b（2026-12-17 使用者要求）：冶煉師的特殊能力。打成時有 p 的機會讓那一件帶上，效果借異種裝備的 fx105（battle-11 v105gear 的 Gear105 用裝備 id 查，
//   冶煉出來的那一件一樣查得到；只在祕境的戰鬥算，比武不算）。數值比同效果的異種裝備弱一些。
//   名字、像素圖示、說明都照 battle-11 的 GEAR105.FX（同一種效果在異種裝備、冶煉裝備上長得一樣：圖示＋名字的小標籤，說明在提示裡）。
//   2026-12-26：機會 p 全部加倍（原本 8%～15%），想要哪一種能力就找哪一位冶煉師，打個幾次就碰得到。
//   elem（玄塵）不是戰鬥效果：把兵器或防具的屬性換成另一種（飾品沒有屬性，不會換），名字和圖示寫在這裡。
const TRAIT130 = {
  blood:    { p: 0.3, fx: { steal: 0.1 } },
  regen:    { p: 0.24, fx: { regen: 0.02 } },
  elem:     { name: '轉屬', ic: ['loop', 0, ['#a878e8', '#4a8ce0', '#fff4b0']], p: 0.3, slot: 'wa' },
  guard:    { p: 0.2, fx: { shield: 0.15 } },
  streak:   { p: 0.2, fx: { streak: { step: 0.06, max: 5 } } },
  mark:     { p: 0.2, fx: { mark: 0.08 } },
  chase:    { p: 0.2, fx: { double: { p: 0.2, mul: 0.7, txt: '又追擊了一下' } } },
  antidote: { p: 0.24, fx: { immune: ['poison', 'weak'] } },
  root:     { p: 0.16, fx: { lastStand: true } },
  calm:     { p: 0.24, fx: { immune: ['charm', 'seal'] } },
  tideqi:   { p: 0.24, fx: { hitQi: 0.04 } },
  wave:     { p: 0.16, fx: { splash: { mul: 0.3, all: true, sure: true, txt: '帶起的餘勁也打中了' } } },
  heavy:    { p: 0.24, fx: { heavyCut: 0.25 } },
  sweet:    { p: 0.24, fx: { healUp: 0.2 } },
  breath:   { p: 0.24, fx: { qiCut: 0.15 } },
  first:    { p: 0.24, fx: { opener: 1.2 } },
  weak:     { p: 0.2, fx: { weak: { p: 0.25 } } },
  dance:    { p: 0.24, fx: { aoeCut: 0.2 } },
  sand:     { p: 0.2, fx: { thorns: 0.1 } },
  vine:     { p: 0.2, fx: { psn: { p: 0.25, k: 0.15 } } },
  exec:     { p: 0.2, fx: { exec: { hp: 0.3, mul: 1.25 } } },
  heat:     { p: 0.2, fx: { spell: 0.08 } },
  net:      { p: 0.16, fx: { stun: { p: 0.15, boss: 0.3, txt: '被網子纏住了' } } },
  sure:     { p: 0.2, fx: { sure: true } },
  grit:     { p: 0.2, fx: { desperate: { hp: 0.3, mul: 1.3 } } },
};
const Smith130 = {
  of(id) { return SMITH130[id] || { st: 'main' }; },
  ok(id) { return !!(typeof G !== 'undefined' && G && G.companions && G.companions[id] && (id === 'player' || State.available(id))); },
  // 這一張圖紙每位冶煉師的成功率，高的排前面
  list(R) {
    const ids = ['player', ...State.joined().filter(id => id !== 'player')].filter(id => Smith130.ok(id));
    return ids.map(id => ({ id, p: Forge.rate(R, id, null) })).sort((a, b) => b.p - a.p);
  },
  best(R) { const L = Smith130.list(R); return L.length ? L[0].id : null; },
  // v132：體魄（面板上的數字，跟戰鬥體力用的一樣）
  str(id) {
    if (typeof HP48 !== 'undefined' && HP48.str) return HP48.str(id);
    const c = G.companions[id]; return c && c.attr ? Math.round((c.attr.str || 0) * 10) : 0;
  },
  strMul(id) { const F = FORGE130; return Math.max(F.STR_MIN, Math.min(F.STR_MAX, F.STR_BASE + Smith130.str(id) / F.STR_DIV)); },
  // v132：有特殊效果（特殊能力，或不是加點數的那幾種奇效）
  special(id) { const S = Smith130.of(id); return !!(S.tr || FORGE130.SP_ODD.includes(S.odd)); },
  // 姜鐵兒學會趁熱打鐵了沒
  hot() { try { return Skills.learned('tie').some(s => s.name === '趁熱打鐵'); } catch (e) { return false; } },
  // 少掌櫃的姜家鍛法（PLAYER_SKILLS.hammer，戀人時 forge 會換成較高的值）
  pskill() { try { const s = PLAYER_SKILLS.hammer; return s && s.forge && Skills.pCan('hammer') ? s.forge : 0; } catch (e) { return 0; } },
  // 那件裝備本來最高的一項能力
  main(R) {
    const d = Forge.d(R); let best = null, v = 0;
    for (const k in CB) if ((d[k] || 0) > v) { v = d[k]; best = k; }
    return best || (R.k === 'a' ? 'def' : R.k === 't' ? 'agi' : 'wu');
  },
  stat(id, R) { const S = Smith130.of(id); return S.st === 'main' || Smith130.pro(id, R.k) ? Smith130.main(R) : S.st; },
  // v234：擅不擅長這一類；全名「擅長兵器」；三類都會的寫「三類都會」
  pro(id, k) { return (Smith130.of(id).pro || '').includes(k); },
  proTag(id, k) { const P = Smith130.of(id).pro; return !P || !P.includes(k) ? '' : `<span class="fg130-good">${P.length > 1 ? '三類都會' : `擅長${FORGE111.CAT[k]}`}</span>`; },
  // 最會打這一類的那一位（不算少掌櫃）
  ace(k) { return Object.keys(SMITH130).find(id => SMITH130[id].pro === k) || null; },
  // 熟練：rank 0～3；learn 記一次，升階的時候回傳一句話
  xp(id, k) { const X = G.forge111 && G.forge111.xp && G.forge111.xp[id], n = X && X[k]; return Number.isFinite(n) ? n : 0; },
  rank(id, k) { const n = Smith130.xp(id, k); return FORGE130.RANK.filter(x => n >= x).length; },
  learn(id, k, win) {
    const r0 = Smith130.rank(id, k), X = G.forge111.xp[id] = G.forge111.xp[id] || {};
    X[k] = Smith130.xp(id, k) + (win ? 2 : 1);
    const r = Smith130.rank(id, k);
    return r > r0 ? `${State.name(id)}打${FORGE111.CAT[k]}，現在算得上${FORGE130.RANK_N[r]}了` : '';
  },
  rankTag(id, k) { const r = Smith130.rank(id, k); return r ? `<span class="fg234-rk r${r}">${FORGE130.RANK_N[r]}</span>` : ''; },
  // 一口氣打完的做工：靠運氣，擅長的人機會高一點
  luck(id, k) {
    const L = FORGE130.Q_AUTO[!Smith130.pro(id, k) ? 'etc' : id === 'player' ? 'me' : 'pro'], r = Math.random();
    return r < L[1] ? 2 : r < L[0] + L[1] ? 1 : 0;
  },
  // v130b：特殊能力的小標籤（圖示＋名字，特別的顏色，說明在提示裡）；戰鬥效果照 Gear105.fxTag，換屬性用自己的
  chip(T) {
    if (!T) return '';
    if (!T.fx) return Gear105.tag(T.ic, T.name, '兵器或防具的屬性換成另一種');
    const k = Object.keys(T.fx)[0];
    return Gear105.fxTag(k, T.fx[k], T.fx);
  },
  name(T) { if (!T) return ''; if (!T.fx) return T.name; const k = Object.keys(T.fx)[0]; return Gear105.fxName(k, T.fx[k]); },
  // v130b：這一次有沒有帶上特殊能力；回傳 { tr, el }
  trait(id, R, q = 0) {
    const T = TRAIT130[Smith130.of(id).tr];
    if (!T || (T.slot && !T.slot.includes(R.k)) || Math.random() >= T.p * FORGE130.Q_TR[q]) return {};
    if (Smith130.of(id).tr !== 'elem') return { tr: Smith130.of(id).tr };
    if (typeof EL56 === 'undefined') return {};
    const M = R.k === 'w' ? EL56.WEAPON : EL56.ARMOR, now = M && M[R.item];
    const L = (EL56.KEYS || []).filter(k => k !== now);
    return L.length ? { el: L[Math.floor(Math.random() * L.length)] } : {};
  },
  // v132：看體魄，有特殊效果的打七折；v234：打擅長的那一類不打折，改乘 pk
  pts(id, R) { const S = Smith130.of(id), pro = Smith130.pro(id, R.k); return (FORGE130.ADD[R.tier] || 6) * (pro ? S.pk : S.k || 1) * Smith130.strMul(id) * (!pro && Smith130.special(id) ? FORGE130.SP_MUL : 1); },
  // 打成時加在裝備上的能力（999 刻度）
  add(id, R, q = 0) {
    const S = Smith130.of(id), st = Smith130.stat(id, R), o = {};
    o[st] = Math.max(1, Math.round(Smith130.pts(id, R) * FORGE130.Q_ADD[q] * (0.85 + Math.random() * 0.3)));
    if (S.odd === 'two') o.spd = (o.spd || 0) + Math.max(1, Math.round((FORGE130.ADD[R.tier] || 6) * 0.5));
    return o;
  },
  // 打造視窗裡那一行：加什麼、奇效
  text(id, R) {
    const S = Smith130.of(id), st = Smith130.stat(id, R), n = Smith130.pts(id, R);
    const lo = Math.max(1, Math.round(n * 0.85)), hi = Math.max(lo, Math.round(n * 1.15));
    const bits = [`打出來的裝備：${CB[st]} +${lo}～${hi}`];
    if (S.odd && SMITH130_ODD[S.odd]) bits.push(SMITH130_ODD[S.odd]);
    const T = TRAIT130[S.tr];
    if (T && (!T.slot || T.slot.includes(R.k))) bits.push(`有時會帶上${Smith130.chip(T)}`);
    if (id === 'tie' && Smith130.pro(id, R.k) && Smith130.hot()) bits.push('趁熱打鐵');
    bits.push(`絕活「${Hand234.art(id).name}」`);
    return `<b>${U.esc(State.name(id))}</b>：${bits.join('・')}`;
  },
};
if (typeof window !== 'undefined') window.Smith130 = Smith130;

Object.assign(Forge, {
  smith: null, catSel: null,
  // ---------- 冶煉爐 ----------
  lv() { Forge.g(); const v = G.forge111.lv; return Number.isFinite(v) ? Math.max(1, Math.min(FORGE130.MAXLV, v)) : 1; },
  upCost() { return FORGE130.UP[Forge.lv() + 1] || null; },
  up() {
    Forge.g();
    const C = Forge.upCost();
    if (!C) return { ok: false, msg: '冶煉爐已經是最高級了。' };
    const L = Forge.lacks({ ore: C.ore, stone: C.stone, money: C.money });
    if (L.length) return { ok: false, msg: `還缺${L.map(x => x.k === 'money' ? `銀兩 ${U.n(x.need - x.have)} 文` : `${Forge.name(x.k)} ${x.need - x.have}`).join('、')}。` };
    for (const k in C.ore) Forge.take(k, C.ore[k]);
    G.stone = Math.max(0, (G.stone || 0) - C.stone);
    { const dm = Math.max(-G.money, -C.money); G.money += dm; }
    G.forge111.lv = Forge.lv() + 1;
    const tn = typeof Tier !== 'undefined' ? Tier.name(G.forge111.lv) : '';
    return { ok: true, msg: `冶煉爐升到 ${G.forge111.lv} 級了！現在打得出${tn}的裝備。` };
  },
  lvHTML() {
    const lv = Forge.lv(), C = Forge.upCost(), tn = (t) => typeof Tier !== 'undefined' ? Tier.name(t) : t;
    const up = C ? `<div class="fg130-up"><span>升到 ${lv + 1} 級：</span><span class="rumor-need">${Forge.matsHTML({ ore: C.ore, stone: C.stone, money: C.money })}</span><button class="btn sm ${Forge.lacks({ ore: C.ore, stone: C.stone, money: C.money }).length ? 'no246' : ''}" data-act="forge130Up">升級</button></div>` : '<small class="dim">已經是最高級了。</small>';
    return `<div class="fg130-lv"><div><b>冶煉爐 Lv ${lv}</b><small>打得出${tn(lv)}以下的裝備</small></div>${up}</div>`;
  },
  // ---------- 成功率 ----------
  // 這張圖紙（重鍛是那一件）連著打壞幾次
  missN(rid) { const M = rid && G.forge111 && G.forge111.miss, n = M && M[rid]; return Number.isFinite(n) ? n : 0; },
  missHTML(rid) { const n = Forge.missN(rid); return n ? `<small>打壞過 ${n} 次，這次比較有把握。</small>` : ''; },
  rate(R, who, cat) {
    const F = FORGE130, diff = Forge.lv() - R.tier;
    if (diff < 0 || !who) return 0;
    const S = Smith130.of(who), pro = Smith130.pro(who, R.k), ace = pro && who !== 'player';   // v234：擅長這一類的人
    const sr = pro ? (ace ? F.PRO : F.PRO_ME) : S.rateT && F[S.rateT] ? (F[S.rateT][R.tier] || 0) : (S.rate || 0);   // v130b：呂布照品級扣
    let p = F.BASE[Math.min(F.BASE.length - 1, diff)] + (R.hard || 0) + sr;
    p += Math.min(F.LV_CAP, (ace ? Math.max(State.lv(who), State.lv('player')) : State.lv(who)) * F.LV_K);   // v234：擅長這一類的人等級太低就照少掌櫃的算，少掌櫃才不會比他們高
    p += ace ? F.STR_CAP : Math.min(F.STR_CAP, Smith130.str(who) / F.STR_K);   // v132：看體魄
    p += Smith130.rank(who, R.k) * F.RANK_P;
    if (who === 'tie' && pro && Smith130.hot()) p += F.HOT;
    if (who === 'player') p += Smith130.pskill();
    p += Math.min(F.MISS_CAP, Forge.missN(R.id) * F.MISS_K);
    if (cat && ORE111[cat] && ORE111[cat].cat) p += ORE111[cat].cat;
    return Math.round(Math.max(F.MIN, Math.min(ace ? F.MAX : F.MAX_ETC, p)));
  },
  // v234：一錘一錘打的時候，成功率再加減每一錘的結果（最高可以到 100）；沒敲就跟原本一樣
  handRate(p, H) { return !H || !H.d ? p : Math.round(Math.max(FORGE130.MIN, Math.min(100, p + H.d))); },
  // v234：打造、重鍛視窗最下面兩顆按鈕
  goHTML(act, v, go) { return `<div class="fg234-go"><button class="btn" data-act="${act}" ${go ? '' : 'disabled'}>一口氣打完</button><button class="btn primary" data-act="forge234Go" data-v="${v}" ${go ? '' : 'disabled'}>一錘一錘打</button></div>`; },
  // v234：這一類誰最會打（冶煉頁分類下面那一行）
  proHTML(k) {
    const id = Smith130.ace(k); if (!id) return '';
    const c = FORGE111.CAT[k], here = !!G.companions[id];
    if (!here) return `<p class="fg234-pro">還沒有人特別會打${c}。</p>`;
    return `<p class="fg234-pro">${Forge.face(id)}<span><b>${U.esc(State.name(id))}</b>最會打${c}${Smith130.ok(id) ? '' : '，現在不在客棧'}。<small>${SMITH130[id].why}</small></span></p>`;
  },
  // 副材料：後山礦坑是火紋石；其他祕境五十五級以上或二周目起一半是天工玉髓，其他是熔心晶
  catOre(areaId, L) {
    if (areaId === 'quarry') return 'huowen';
    const lv = Number.isFinite(L) ? L : 1;
    return (lv >= 55 || Forge.cycle() >= 2) && Math.random() < 0.5 ? 'tiangong' : 'rongxin';
  },
  // ---------- 冶煉出來的那一件 ----------
  base(id) { return String(id).split('~')[0]; },
  // v130c：原本已經有的效果再被冶煉到一次：回傳 { v: 新的值, extra: 另外加的欄位, tag: 小標籤後面的字 }；什麼都不變回傳 null
  //   有數字的：微微提高，標「強」。機會、比例 ×1.5，最多 +0.1（8%→12%）；倍率多出來的部分 ×5/3，最多 +0.2（×1.3→×1.5）；
  //     一個效果裡有好幾個數字時只提高最主要的一個（倍率 > 機會 > 每下加多少 > 減傷 > 波及的比例）
  //   沒有數字的：換成一種變化（使用者要求「加上變化」），戰鬥裡的寫法在 battle-11 的 Gear105（purge、hurt 的護命、hitEnemy 的破綻）
  //     不會中毒、虛弱 → 毒療：擋下的時候回復 2% 生命（immHeal）｜不會封氣、魅惑 → 靜心：擋下的時候回一點真氣（immQi）｜兩種都有 → 化邪
  //     留下一口氣 → 續脈：撐住後留下一成生命（lastStand 變成 0.1）｜攻擊不會被閃開 → 看準：打中的對手露出一點破綻（sure 變成 { mark: 0.05 }）
  //   原本擋不住的異狀，冶煉帶來的擋得住時，直接合在一起（不算強化）
  boost(k, v, tv) {
    const r2 = (x) => Math.round(x * 100) / 100;
    const frac = (x) => r2(Math.min(x * 1.5, x + 0.1, 0.95));
    const mul = (x) => r2(x + Math.min(0.2, (x - 1) * 2 / 3));
    if (k === 'immune' && Array.isArray(v)) {
      const add = (tv || []).filter(x => !v.includes(x));
      if (add.length) return { v: [...v, ...add] };
      const a = (tv || []).some(x => x === 'poison' || x === 'weak'), c = (tv || []).some(x => x === 'charm' || x === 'seal');
      const extra = {};
      if (a) extra.immHeal = 0.02;
      if (c) extra.immQi = 0.05;
      return { v, extra, tag: a && c ? '化邪' : a ? '毒療' : '靜心' };
    }
    if (k === 'lastStand') return v === true ? { v: 0.1, tag: '續脈' } : null;
    if (k === 'sure') return v === true ? { v: { mark: 0.05 }, tag: '看準' } : null;
    if (typeof v === 'number') {
      const n = k === 'opener' || v > 1 ? mul(v) : frac(v);
      return n === v ? null : { v: n, tag: '強' };
    }
    if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
    const o = Object.assign({}, v), num = (f) => typeof o[f] === 'number';
    const f = num('mul') && o.mul > 1 ? 'mul' : ['p', 'step', 'cut', 'mul'].find(num);
    if (!f) return null;
    const old = o[f];
    o[f] = f === 'mul' && old > 1 ? mul(old) : frac(old);
    return o[f] === old ? null : { v: o, tag: '強' };
  },
  T(k) { return k === 'w' ? WEAPONS : k === 'a' ? (typeof ARMORS !== 'undefined' ? ARMORS : {}) : TRINKETS; },
  hide(T, id, v) { Object.defineProperty(T, id, { value: v, enumerable: false, configurable: true, writable: true }); },
  // 登記一件：照原本那一件複製，加上冶煉師的加成；不能列舉，商店、掉落、圖鑑名單都看不到
  vput(vid, v) {
    const T = Forge.T(v.k), d = Forge.vcalc(vid, v);
    if (!d) return null;
    Forge.hide(T, vid, d);
    if (typeof EL56 !== 'undefined') {
      const M = v.k === 'w' ? EL56.WEAPON : v.k === 'a' ? EL56.ARMOR : null;
      if (M && (v.el || M[v.b])) Forge.hide(M, vid, v.el || M[v.b]);
    }
    return d;
  },
  // 算出那一件（不登記）：重鍛視窗預覽打好以後的樣子也用這個（v131）
  vcalc(vid, v) {
    const T = Forge.T(v.k), b = T && T[v.b];
    if (!b) return null;
    const d = Object.assign({}, b);
    for (const k in v.add || {}) d[k] = (d[k] || 0) + v.add[k];
    if (v.q) d.q234 = v.q;   // v234：做工（小標籤由 Gear105.chips 畫）
    d.id = vid; d.name = `${b.name}・${v.nm}鍛`; d.fv = { b: v.b, by: v.by, add: Object.assign({}, v.add || {}) };
    // v130b：特殊能力（效果借異種裝備的 fx105）、玄塵換過的屬性
    //   效果合進 fx105（原本那件有的留著）；畫面上的小標籤由 battle-11 的 Gear105.chips 照 fx105 畫，up105 記哪幾種是冶煉強化過的（「強」或變化的名字）
    //   v130c（使用者要求）：原本那件已經有同一種效果時，不另外加，改成把原本的效果微微提高（Forge.boost）；沒有數字的效果改成一種變化
    //   v131：tr 是打造時帶上的，rt 是重鍛帶上的，依序套上（同一種效果兩次都碰到時，第二次才變強）
    const trs = [v.tr, v.rt].map(k => k && TRAIT130[k]).filter(t => t && t.fx);
    if (trs.length) {
      const fx = b.fx105 ? JSON.parse(JSON.stringify(b.fx105)) : {}, up = Object.assign({}, b.up105 || {});
      for (const tr of trs) for (const k in tr.fx) {
        if (fx[k] === undefined) { fx[k] = JSON.parse(JSON.stringify(tr.fx[k])); continue; }
        const u = Forge.boost(k, fx[k], tr.fx[k]);
        if (!u) continue;
        fx[k] = u.v; Object.assign(fx, u.extra || {});
        if (u.tag) up[k] = u.tag;
      }
      d.fx105 = fx; d.up105 = up;
    }
    if (v.el && typeof EL56 !== 'undefined') { d.el = v.el; d.tag130 = Gear105.tag(TRAIT130.elem.ic, TRAIT130.elem.name, `屬性換成了${EL56.NAME[v.el] || v.el}`); }
    if (v.rf) d.rf131 = 1;   // v131：重鍛過了
    return d;
  },
  vreg(g) {
    const F = g && g.forge111;
    if (!F || !F.vars || typeof F.vars !== 'object') return;
    for (const vid in F.vars) { try { Forge.vput(vid, F.vars[vid]); } catch (e) { Dbg.err(e); } }
  },
  vmake(R, who, add, ex, q) {
    const F = G.forge111;
    F.vn = (F.vn || 0) + 1;
    const vid = `${R.item}~${F.vn}`;
    F.vars[vid] = { k: R.k, b: R.item, by: who, nm: State.name(who), add: Object.assign({}, add) };
    if (ex && ex.tr) F.vars[vid].tr = ex.tr;   // v130b
    if (ex && ex.el) F.vars[vid].el = ex.el;
    if (q) F.vars[vid].q = q;   // v234
    Forge.vput(vid, F.vars[vid]);
    return vid;
  },
  // 已經不在手上（賣掉、交換掉）的就不記了
  vprune() {
    const F = G.forge111; if (!F || !F.vars) return;
    const has = new Set([...(G.gear || []), ...(G.armors || []), ...(G.trinkets || [])]);
    for (const id in G.companions || {}) { const c = G.companions[id]; if (c) { if (c.weapon) has.add(c.weapon); if (c.arm) has.add(c.arm); if (c.acc) has.add(c.acc); } }
    for (const vid of Object.keys(F.vars)) if (!has.has(vid)) delete F.vars[vid];
  },
});

// ===== [v131reforge] 重鍛：異種裝備、冶煉過的裝備再交給冶煉師打一次，帶上那位冶煉師的特殊能力 =====
// 用途：2026-12-17 使用者要求（「加重鍛」）。冶煉的特殊能力碰到原本就有的效果會變強或變化（Forge.boost），可是能冶煉的圖紙都沒有效果，
//   所以加這條路：把帶效果的異種裝備、或冶煉過的裝備拿去重鍛，強化和變化才遇得到。
//  ・冶煉頁的分類多一個「重鍛」（Forge.cat = 'r'）：列出手上的異種裝備（e105）和冶煉出來的那幾件（G.forge111.vars 有記的），重鍛過的標出來不能再打
//  ・選一位有特殊能力的冶煉師（TRAIT130；玄塵換屬性，飾品沒有屬性不能換），打成了一定帶上；原本就有的效果照 Forge.boost 變強或變化，
//    已經一樣強、什麼都不會變的冶煉師不列出來
//  ・成功率照冶煉的算法（Forge.rate），品級當作那件裝備的品級，再減 FORGE131.HARD；冶煉爐等級要到那件的品級。副材料照樣能放
//  ・材料照品級（FORGE131.COST）；失敗時礦石用掉一半，石材、銀兩、副材料照扣，裝備不會壞，可以再試
//  ・打成時換成一件新的冶煉裝備（新的 ~編號，vars 記 rt＝重鍛的特殊能力、rby＝重鍛的人、rf＝重鍛過了），原本那件從裝備袋換掉；
//    有人穿著那一件、又沒有別件一樣的時候，穿著的人直接換上新的（Forge.swap）。冶煉出來的那件照原本的寫法存檔、帶到下一輪（vreg、onRecord）
//  ・異種裝備換成冶煉裝備以後，圖鑑照原本那件算（Dex128.scan 去掉 ~編號），掉落不看手上有沒有，不受影響
const FORGE131 = {
  HARD: -10,
  COST: {
    // 2026-12-26：石材跟著打造一起少（原本 10／25／60／120／250）
    1: { ore: { tie: 6, tong: 6 }, stone: 8, money: 100 },
    2: { ore: { wujin: 5, lingjing: 5 }, stone: 18, money: 500 },
    3: { ore: { hantie: 4, yuehua: 4 }, stone: 40, money: 3000 },
    4: { ore: { xuanjin: 4, xingyin: 4 }, stone: 80, money: 10000 },
    5: { ore: { xuanjin: 6, xingyin: 6 }, stone: 160, money: 30000 },
  },
  SLOT: { w: 'weapon', a: 'arm', t: 'acc' },
};
Object.assign(Forge, {
  reSel: null,
  // 裝備袋：兵器、防具、飾品
  bag(k) { return k === 'w' ? (G.gear = G.gear || []) : k === 'a' ? Armor.list() : Gear.list(); },
  // 'k:id' → 那一件的資料；不能重鍛的回傳 null
  reItem(key) {
    const m = /^([wat]):(.+)$/.exec(String(key || '')); if (!m) return null;
    const k = m[1], id = m[2], d = Forge.defOf(k, id);
    if (!d || d.arenaOnly) return null;
    Forge.g();
    const v = (G.forge111.vars || {})[id] || null;
    if (!v && !(d.e105 && !String(id).includes('~'))) return null;
    const tier = Math.max(1, Math.min(5, d.tier || 1));
    return { key: `${k}:${id}`, k, id, d, v, tier, done: !!(v && v.rf) };
  },
  reList() {
    if (typeof G === 'undefined' || !G || !Forge.on()) return [];
    const out = [];
    for (const k of ['w', 'a', 't']) {
      let L; try { L = Forge.bag(k); } catch (e) { continue; }
      for (const id of [...new Set(L)]) { const it = Forge.reItem(`${k}:${id}`); if (it) out.push(it); }
    }
    return out.sort((a, b) => (a.done - b.done) || 'wat'.indexOf(a.k) - 'wat'.indexOf(b.k) || b.tier - a.tier);
  },
  reCost(it) { return FORGE131.COST[it.tier]; },
  reR(it) { return { id: 're:' + it.key, k: it.k, item: it.id, tier: it.tier, hard: FORGE131.HARD }; },
  // 重鍛後那一件的紀錄（el：玄塵換的屬性，沒給就照目前的）
  reEntry(it, who, el) {
    const S = Smith130.of(who);
    const e = it.v ? JSON.parse(JSON.stringify(it.v)) : { k: it.k, b: it.id, by: who, nm: State.name(who), add: {} };
    e.rt = S.tr; e.rby = who; e.rf = 1;
    if (el) e.el = el;
    return e;
  },
  // 現在的屬性（兵器、防具）
  elOf(it) {
    if (typeof EL56 === 'undefined' || it.k === 't') return null;
    const M = it.k === 'w' ? EL56.WEAPON : EL56.ARMOR;
    return (M && M[it.id]) || it.d.el || null;
  },
  // 這位冶煉師重鍛這一件會得到什麼：{ can, html: 小標籤, name, up, el }
  reGain(it, who) {
    const T = TRAIT130[Smith130.of(who).tr];
    if (!T || (T.slot && !T.slot.includes(it.k))) return { can: false };
    if (!T.fx) {
      if (typeof EL56 === 'undefined' || !(EL56.KEYS || []).some(x => x !== Forge.elOf(it))) return { can: false };
      return { can: true, el: true, name: T.name, html: Gear105.tag(T.ic, T.name, '兵器或防具的屬性換成另一種') };
    }
    const d = Forge.vcalc(it.id, Forge.reEntry(it, who)); if (!d) return { can: false };
    if (JSON.stringify(d.fx105 || {}) === JSON.stringify(it.d.fx105 || {})) return { can: false };   // 已經一樣強，什麼都不會變
    const k = Object.keys(T.fx)[0], up = (d.up105 || {})[k], nm = Gear105.fxName(k, d.fx105[k]);
    return { can: true, k, up, had: !!(it.d.fx105 && it.d.fx105[k] !== undefined), name: up ? `${nm}・${up}` : nm, html: Gear105.fxTag(k, d.fx105[k], d.fx105, up) };
  },
  reSmiths(it) {
    const ids = ['player', ...State.joined().filter(id => id !== 'player')].filter(id => Smith130.ok(id));
    return ids.map(id => ({ id, g: Forge.reGain(it, id), p: Forge.rate(Forge.reR(it), id, null) })).filter(x => x.g.can).sort((a, b) => b.p - a.p);
  },
  // 換掉裝備袋裡的一件；有人穿著、又沒有別件一樣的，穿著的人換上新的
  swap(k, o, n) {
    const L = Forge.bag(k), i = L.indexOf(o);
    if (i < 0) return false;
    L[i] = n;
    const slot = FORGE131.SLOT[k], left = L.filter(x => x === o).length;
    const users = Object.keys(G.companions || {}).filter(id => G.companions[id] && G.companions[id][slot] === o);
    if (users.length > left) G.companions[users[0]][slot] = n;
    return true;
  },
  wearers(k, id) {
    const slot = FORGE131.SLOT[k];
    return Object.keys(G.companions || {}).filter(c => G.companions[c] && G.companions[c][slot] === id && (c === 'player' || State.joined().includes(c)));
  },
  // 重鍛：回傳 { ok, msg }；失敗時 fail: true
  reforge(key, opt) {
    Forge.g();
    opt = opt || {};
    const it = Forge.reItem(key);
    if (!it || !Forge.on()) return { ok: false, msg: '現在還不能重鍛。' };
    if (it.done) return { ok: false, msg: '這一件已經重鍛過了。' };
    if (it.tier > Forge.lv()) return { ok: false, msg: `冶煉爐要升到 ${it.tier} 級才能重鍛這一件。` };
    if (!Forge.bag(it.k).includes(it.id)) return { ok: false, msg: '手上沒有這一件。' };
    const who = opt.smith;
    if (!who || !Smith130.ok(who)) return { ok: false, msg: '先選一位冶煉師。' };
    const g = Forge.reGain(it, who);
    if (!g.can) return { ok: false, msg: `${State.name(who)}重鍛不了這一件。` };
    const cat = opt.cat && ORE111[opt.cat] && ORE111[opt.cat].cat && Forge.have(opt.cat) > 0 ? opt.cat : null;
    const C = Forge.reCost(it), L = Forge.lacks(C);
    if (L.length) return { ok: false, msg: `材料不夠：還缺${L.map(x => x.k === 'money' ? `銀兩 ${U.n(x.need - x.have)} 文` : `${Forge.name(x.k)} ${x.need - x.have}`).join('、')}。` };
    // v234：一錘一錘打（opt.hand），每一錘都是天成的話，礦石只用一半
    const H = opt.hand || null, p0 = Forge.rate(Forge.reR(it), who, cat), p = Forge.handRate(p0, H), win = Math.random() * 100 < p, wn = State.name(who), neat = win && !!H && H.q === 2;
    const up = Smith130.learn(who, it.k, win);
    for (const k in C.ore) Forge.take(k, win && !neat ? C.ore[k] : Math.ceil(C.ore[k] / 2));
    G.stone = Math.max(0, (G.stone || 0) - C.stone);
    { const dm = Math.max(-G.money, -C.money); G.money += dm; }
    if (cat) Forge.take(cat, 1);
    G.stats = G.stats || {};
    if (!win) {
      G.stats.reforgeFail131 = (G.stats.reforgeFail131 || 0) + 1;
      G.forge111.miss['re:' + it.key] = Forge.missN('re:' + it.key) + 1;
      const used = [...Object.keys(C.ore).map(k => [k, Math.ceil(C.ore[k] / 2)]), ['stone', C.stone], ['money', C.money], [cat, cat ? 1 : 0]].filter(x => x[1] > 0);
      return { ok: false, fail: true, who, cat, used, p0, up, msg: `${wn}沒能重鍛好「${it.d.name}」。礦石用掉了一半，裝備沒事。下次會更有把握。` };
    }
    delete G.forge111.miss['re:' + it.key];
    let el = null;
    if (g.el) { const now = Forge.elOf(it), Ls = (EL56.KEYS || []).filter(x => x !== now); el = Ls[Math.floor(Math.random() * Ls.length)]; }
    const F = G.forge111;
    F.vn = (F.vn || 0) + 1;
    const vid = `${Forge.base(it.id)}~${F.vn}`;
    F.vars[vid] = Forge.reEntry(it, who, el); F.vars[vid].add = Hand234.merge(F.vars[vid].add || {}, H);
    const d = Forge.vput(vid, F.vars[vid]);
    Forge.swap(it.k, it.id, vid);
    Forge.vprune();
    G.stats.reforged131 = (G.stats.reforged131 || 0) + 1;
    const what = g.el ? `屬性換成了「${EL56.NAME[el] || el}」` : g.up ? `「${Gear105.fxName(g.k, d.fx105[g.k])}」變成了「${g.name}」` : `帶上了「${g.name}」`;
    return { ok: true, who, vid, more: [what, Hand234.say2(H), neat ? '手腳俐落，礦石只用了一半' : '', up].filter(Boolean), msg: `${wn}重鍛好了「${d.name}」！${what}。` };
  },
  // ---------- 畫面 ----------
  needRows(C) {
    return [...Object.keys(C.ore).map(k => [k, C.ore[k]]), ['stone', C.stone], ['money', C.money]].map(([k, n]) => {
      const h = Math.floor(Forge.have(k)), lack = h < n;
      return `<li class="${lack ? 'lack' : ''}">${Forge.icon(k)}<b>${Forge.name(k)}</b><span class="b49-q">要 ${U.n(n)}${k === 'money' ? ' 文' : ''}・有 ${U.n(h)}</span>${lack ? `<small class="b49-no">還缺 ${U.n(n - h)}${k === 'money' ? ' 文' : ''}${ORE111[k] ? `・${ORE111[k].d}` : ''}</small>` : ''}</li>`;
    }).join('');
  },
  lackNote(L) { return L.length ? `<p class="b49-note bad">還缺：${L.map(x => `${Forge.name(x.k)} ${U.n(x.need - x.have)}${x.k === 'money' ? ' 文' : ''}`).join('、')}</p>` : ''; },
  // v132：副材料只放目前選的那一個，點了開另外的選單（Forge.catPickHTML）
  cats() { return Object.keys(ORE111).filter(k => ORE111[k].cat && Forge.have(k) > 0); },
  catRow() {
    if (Forge.catSel && !(ORE111[Forge.catSel] && Forge.have(Forge.catSel) > 0)) Forge.catSel = null;
    const k = Forge.catSel, n = Forge.cats().length;
    if (!n) return '<div class="fg130-cats"><small class="dim">手上沒有副材料。</small></div>';
    const cur = k ? `${Forge.icon(k)}<span class="fg132-cn"><b>${ORE111[k].name}</b><small>成功率 +${ORE111[k].cat}%・${ORE111[k].hs}・有 ${Forge.have(k)}</small></span>` : `<span class="fg132-cn"><b>不放</b><small>有 ${n} 種可以放</small></span>`;
    return `<div class="fg130-cats"><button class="fg132-cur" data-act="forge132Pick" data-v="cat">${cur}<span class="fg132-chg">換</span></button></div>`;
  },
  reStat(it) { try { return it.k === 'w' ? Armory.statText(it.d) : it.k === 'a' ? Armor.statText(it.d) : Gear.statText(it.d); } catch (e) { return ''; } },
  reIcon(it) { try { return it.k === 'w' ? Armory.icon(it.d) : it.k === 'a' ? Armor.icon(it.d) : Gear.icon(it.d); } catch (e) { return ''; } },
  reTabHTML() {
    const flv = Forge.lv();
    const rows = Forge.reList().map(it => {
      const badge = typeof Tier !== 'undefined' ? Tier.badge(it.tier) : '', lock = it.tier > flv;
      const own = Forge.bag(it.k).filter(x => x === it.id).length, wr = Forge.wearers(it.k, it.id).map(c => State.name(c));
      const btn = it.done ? '<button class="btn sm" disabled>重鍛過了</button>'
        : lock ? `<button class="btn sm" disabled>冶煉爐 ${it.tier} 級</button>`
        : `<button class="btn sm ${Forge.lacks(Forge.reCost(it)).length ? 'no246' : ''}" data-act="forge131Re" data-id="${U.esc(it.key)}">重鍛</button>`;
      return `<div class="shop-item fg111 ${it.done || lock ? 'fg130-lock' : ''}">${Forge.reIcon(it)}<div class="fg111-main"><div class="fg111-top"><b>${it.d.name}</b>${badge}</div><small class="fg111-st">${Forge.reStat(it)}</small>
        <small class="fg111-have">持有 ${own}${wr.length ? `・${wr.map(U.esc).join('、')}穿著` : ''}</small>
        <div class="fg111-foot">${it.done || lock ? '<span class="fg111-mat"></span>' : `<div class="fg111-mat rumor-need">${Forge.matsHTML(Forge.reCost(it))}</div>`}${btn}</div></div></div>`;
    }).join('');
    return `<p class="hint">重鍛會帶上冶煉師的特殊能力，每件只能重鍛一次。</p>
      <div class="shop-list fg111-list">${rows || '<small class="dim">手上還沒有能重鍛的裝備。</small>'}</div>`;
  },
  reBodyHTML() {
    const it = Forge.reItem(Forge.reSel); if (!it) return '';
    const C = Forge.reCost(it), L = Forge.lacks(C), sm = Forge.reSmiths(it);
    if (!Forge.smith || !sm.some(x => x.id === Forge.smith)) Forge.smith = sm.length ? sm[0].id : null;
    const who = Forge.smith, cur = sm.find(x => x.id === who);
    const catRow = Forge.catRow();   // 先篩掉用完的副材料，成功率才算得對
    if (Forge.pick === 'smith') return Forge.smithPickHTML(sm.map(x => ({ id: x.id, p: x.p, sub: x.g.html, k: it.k })));   // v132：另外的選單
    if (Forge.pick === 'cat') return Forge.catPickHTML();
    const chips = Forge.smithRow(who, sm.length, cur ? cur.p : 0, it.k);
    const p = who ? Forge.rate(Forge.reR(it), who, Forge.catSel) : 0, go = who && !L.length && !it.done;
    return `<div class="b49-head">${Forge.reIcon(it)}<div><b>${it.d.name}</b>${typeof Tier !== 'undefined' ? Tier.badge(it.tier) : ''}<small>${Forge.reStat(it)}</small></div></div>
      <ul class="b49-ing">${Forge.needRows(C)}</ul>${Forge.lackNote(L)}
      <h4 class="fg130-h">冶煉師</h4><div class="fg130-sms">${chips || '<small class="dim">現在沒有冶煉師能替這一件帶上新的能力。</small>'}</div>
      ${cur ? `<p class="fg130-who"><b>${U.esc(State.name(who))}</b>：打好以後${cur.g.html}</p>` : ''}
      <h4 class="fg130-h">副材料</h4>${catRow}
      <div class="fg130-rate">成功率 <b>${p}%</b>${Forge.missHTML('re:' + it.key)}<small>失敗時礦石用掉一半，石材、銀兩、副材料照扣，裝備不會壞。</small></div>
      ${Forge.goHTML('forge131Go', 're', go)}`;
  },
  reOpen(key) {
    const it = Forge.reItem(key); if (!it) return;
    if (it.done) { UI.toast('這一件已經重鍛過了。'); return; }
    if (it.tier > Forge.lv()) { UI.toast(`冶煉爐要升到 ${it.tier} 級才能重鍛這一件。`); return; }
    Forge.reSel = it.key; Forge.pick = null;
    UI.modal(`<h2>重鍛</h2><div class="b49 fg131-pop">${Forge.reBodyHTML()}</div>`, [{ text: '返回', keep: true, fn: Forge.back }], { cls: 'b49-modal' });
  },
  reGo(hand) {
    const it = Forge.reItem(Forge.reSel); if (!it) return;
    const out = Forge.reforge(Forge.reSel, { smith: Forge.smith, cat: Forge.catSel, hand });
    if (!out.ok && !out.fail) { UI.toast(out.msg, 'bad'); Forge.redraw(); return; }
    if (out.ok) { try { Gear.flush(); } catch (e) { Dbg.err(e); } }
    UI.renderTop(); UI.renderTabBody();
    const R = Forge.reR(it), d = out.ok ? Forge.T(it.k)[out.vid] : it.d;
    Forge217.show({ ...out, re: true, hand: !!hand, k: it.k, d, base: it.d.name, tier: it.tier, img: Forge.reIcon(it), p: out.ok ? 0 : Forge.rate(R, out.who, Forge.have(out.cat) > 0 ? out.cat : null), lack: Forge.lacks(Forge.reCost(it)).length > 0,
      home: () => Forge.reOpen(it.key), again: () => { Forge.reSel = it.key; Forge.smith = out.who; Forge.catSel = out.cat && Forge.have(out.cat) > 0 ? out.cat : null; if (hand) Hand234.start('re'); else Forge.reGo(); } });
  },
});

// ===== [v132forge] 冶煉師、副材料改用另外的選單（冶煉師用頭像）；冶煉師加的點數和成功率看體魄 =====
// 用途：2026-12-17 使用者要求「選擇鍛造師跟副材料時都開啟另外的選單，用頭像來選擇；有特殊效果的，增加屬性的能力就降低，
//   能打造的屬性跟成功率跟體魄有關」。
//  ・打造視窗、重鍛視窗的冶煉師、副材料只放「目前選的那一個」（Forge.smithRow／catRow），點了 Forge.pick 換成選單，選完回到視窗
//    （同一個視窗裡換內容，不另外疊一層視窗）。冶煉師是頭像卡片：頭像、名字、體魄、成功率，打造時再放加什麼點數和特殊能力，
//    重鍛時放打好以後的小標籤；副材料是礦石圖示卡片，加上「不放」
//  ・體魄：Smith130.str（跟戰鬥體力 HP48.str 一樣的面板數字），成功率 FORGE130.STR_K／STR_CAP，點數 Smith130.strMul，
//    有特殊效果的冶煉師（Smith130.special）點數再打 FORGE130.SP_MUL 折；寫法在 v130forge 那一段的 Smith130.pts、Forge.rate
Object.assign(Forge, {
  pick: null,
  face(id) {
    try { return typeof portraitURL === 'function' && typeof LOOKS !== 'undefined' && LOOKS[id] ? `<img class="pt small fg132-face" src="${portraitURL(LOOKS[id], 3)}" alt="">` : ''; } catch (e) { return ''; }
  },
  // 視窗裡「目前選的冶煉師」那一格
  //   p：這位冶煉師的成功率（不算副材料）
  smithRow(who, n, p, k) {
    if (!who) return '';
    return `<button class="fg132-cur" data-act="forge132Pick" data-v="smith">${Forge.face(who)}<span class="fg132-cn"><b>${U.esc(State.name(who))}${Smith130.proTag(who, k)}${Smith130.rankTag(who, k)}</b><small>體魄 ${Smith130.str(who)}・成功率 ${p}%</small></span>${n > 1 ? '<span class="fg132-chg">換人</span>' : ''}</button>`;
  },
  // 打造時冶煉師卡片下面那一行：加什麼點數、特殊能力的小標籤
  smithSub(id, R) {
    const S = Smith130.of(id), st = Smith130.stat(id, R), n = Smith130.pts(id, R);
    const lo = Math.max(1, Math.round(n * 0.85)), hi = Math.max(lo, Math.round(n * 1.15));
    const T = TRAIT130[S.tr], tr = T && (!T.slot || T.slot.includes(R.k)) ? Smith130.chip(T) : '';
    return `<small>${CB[st]} +${lo}～${hi}</small>${tr}${S.odd && !tr ? '<small class="fg132-odd">奇效</small>' : ''}<small class="fg234-art" data-tip="${Hand234.tip(id)}"><i>絕活</i>${Hand234.art(id).name}</small>`;
  },
  // 冶煉師的選單：L [{ id, p, sub, k 哪一類 }]
  smithPickHTML(L) {
    const who = Forge.smith;
    const cards = L.map(x => `<button class="fg132-mate ${x.id === who ? 'on' : ''} ${Smith130.pro(x.id, x.k) ? 'good' : ''}" data-act="forge130Smith" data-id="${x.id}">${Forge.face(x.id)}<b>${U.esc(State.name(x.id))}</b>${Smith130.proTag(x.id, x.k)}${Smith130.rankTag(x.id, x.k)}<small>體魄 ${Smith130.str(x.id)}</small><span class="fg132-p"><i>成功率</i>${x.p}%</span>${x.sub ? `<span class="fg132-sub">${x.sub}</span>` : ''}</button>`).join('');
    return `<div class="fg132-pick"><div class="fg132-top"><h4 class="fg130-h">選冶煉師</h4></div>
      <div class="fg132-mates">${cards || '<small class="dim">現在沒有人能冶煉。</small>'}</div></div>`;
  },
  // 副材料的選單
  catPickHTML() {
    const cur = Forge.catSel;
    const cards = [`<button class="fg132-mate fg132-ore ${!cur ? 'on' : ''}" data-act="forge130Cat" data-k=""><span class="fg132-none">－</span><b>不放</b></button>`]
      .concat(Forge.cats().map(k => `<button class="fg132-mate fg132-ore ${cur === k ? 'on' : ''}" data-act="forge130Cat" data-k="${k}">${Forge.icon(k, 'fg132-oic')}<b>${ORE111[k].name}</b><span class="fg132-p">+${ORE111[k].cat}%</span><small>${ORE111[k].hs}</small><small>有 ${Forge.have(k)}</small></button>`)).join('');
    return `<div class="fg132-pick"><div class="fg132-top"><h4 class="fg130-h">選副材料</h4></div>
      <div class="fg132-mates">${cards}</div></div>`;
  },
});

// ===== [v133judge] 料理踢館的主審輪流換人（五位，各有長相和來歷）；對手的主廚不一定掌勺開胃，徒弟有自己的長相 =====
// 用途：2026-12-17 使用者說「廚藝踢館評審的圖像一直都是同一個人」「踢館主廚不一定在前菜的位置，可以是主菜或壓軸」。
//  ・MAIN_JUDGE133：每月料理踢館的主審。lao 是原本那位（光頭白鬍子），這一輪的第一場一定是他；之後每場隨機換，不跟上一場同一位
//    （Judge133.pick，選好存在題目 G.duelDemand[m].mj，打聽情報和踢館當天是同一位）。聖上、步千山這種挑戰者自己帶評審的不換
//  ・每位主審：name 名字、who 傳聞裡的說法、kid 小童副審對他的稱呼（JUDGE_SAY101.child 的 {J}）、
//    self 自稱（評審說「○○活了這把歲數」那句；null＝年輕，不說這句）、first 第一次上場報的來歷、again 再次上場說的一句
//    介紹的順序在 v46duel.js 的 Duel.introLines；Duel.judge（duel.js）照 dm.mj 拿
//  ・對手的主廚：題目裡的 dm.lead（0 開胃、1 主菜、2 壓軸；Judge133.pickLead，主菜、壓軸比較常見），
//    Duel.oppDishes 照它把 team[0] 排到那一道，另外兩道照順序給徒弟。招牌菜、弱項跟主廚在哪一道無關，分數不變
//  ・徒弟的長相：Judge133.helperLook 照名字挑髮型、膚色（名字看得出是女的就挑女生的髮型），衣服跟主廚同一套顏色
const MAIN_JUDGE133 = {
  lao: { name: '評審', who: '那位在鎮上一個熟人都沒有的老評審', kid: '評審爺爺', self: '老夫',
    look: typeof LOOKS !== 'undefined' ? LOOKS.judge : null,
    first: ['我在桃溪鎮一個熟人也沒有，吃飯又從來不給好臉色。兩邊都放心，就請了我。'],
    again: '又是我。這一年下來，我在鎮上還是沒交到半個朋友。' },
  yicheng: { name: '驛丞', who: '官道上驛站的驛丞', kid: '驛丞伯伯', self: null,
    look: { skin: '#e3b08a', hair: '#3a2e28', style: ['scholarcap', 'mustache'], acc: '#2a2a34', cloth: '#3e5a4a', clothS: '#2c4436', accent: '#c8a050', pants: '#2a2a26', fig: { outfit: 'official', bangs: 'neat', eye: 'sharp', eyeCol: '#2a2018', trait: 'book' } },
    first: ['我管官道上的驛站。南來北往的人都在我那裡吃飯歇腳，各地的口味，我差不多都嚐過了。', '等驛馬換好蹄鐵我就要走了，在桃溪鎮上跟誰都不熟，所以他們才請我來。'],
    again: '驛馬又在鎮上換蹄鐵了。換好以前，我就再來當一次評審。' },
  xiansheng: { name: '女先生', who: '鄰鎮私塾的女先生', kid: '先生', self: null,
    look: { skin: '#f6d3b3', hair: '#2b2230', style: ['bun', 'pin'], acc: '#c8b070', cloth: '#7a8aa0', clothS: '#5a6a80', accent: '#e8e0cc', pants: '#4a5060', fig: { outfit: 'scholar', bangs: 'part', eye: 'gentle', eyeCol: '#283a5a', trait: 'book' } },
    first: ['我在鄰鎮的私塾教書，學生的文章改了二十年。每次改之前，我都先把名字摺起來，不看是誰寫的。', '今天也一樣，我只吃菜，不問是誰做的。'],
    again: '學生的文章改完了，我又空出一天。今天還是老樣子，先不看是誰做的。' },
  jiangyuan: { name: '醬園老東家', who: '州城醬園的老東家', kid: '評審奶奶', self: '我',
    look: { skin: '#e8c0a0', hair: '#d8d4cc', style: ['bun', 'pin'], acc: '#8a6a3a', cloth: '#6a3a4a', clothS: '#4a2a34', accent: '#d8b060', pants: '#3a2a2a', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', eyeCol: '#2a1a14', trait: 'cane' } },
    first: ['我是州城醬園的老東家。這一帶的館子，十家有九家跟我買醬。', '兩邊都是我的客人，我要是偏了這邊，那邊就不跟我買醬了。為了醬能賣下去，我誰也不偏。'],
    again: '醬園的帳我讓孫子去收了。今天我專心吃。' },
  zhangcheng: { name: '米行掌秤', who: '州城米行掌秤的姑娘', kid: '掌秤姊姊', self: null,
    look: { skin: '#f0c8a0', hair: '#2b2230', style: ['ponytail', 'headband'], acc: '#c83a3a', cloth: '#4a6a7a', clothS: '#344e5c', accent: '#e8d8b0', pants: '#3a3a40', fig: { outfit: 'innkeeper', bangs: 'soft', eye: 'bright', eyeCol: '#2a1a10', trait: null } },
    first: ['我在州城的米行掌秤。一斗米多了一把還是少了一把，我拿起來就知道。', '秤要是偏了，米行的招牌就砸了。評菜也一樣，我不會偏心。'],
    again: '米行的掌櫃說我上次評得很公道，今天又准我出來一天。' },
};

const Judge133 = {
  ids: Object.keys(MAIN_JUDGE133),
  LEAD: [0, 1, 1, 2, 2],   // 主廚掌勺哪一道：開胃 1、主菜 2、壓軸 2 的比重
  pickLead() { return U.pick(Judge133.LEAD); },
  // 第 m 個月的主審：這一輪還沒有人當過主審就是原本那位，之後不跟前一場同一位
  pick(m) {
    if (typeof G === 'undefined' || !G) return 'lao';
    const D = G.duelDemand || {};
    let prev = null;
    for (let k = m - 1; k >= 1 && !prev; k--) if (D[k] && D[k].mj) prev = D[k].mj;
    if (!prev && !(G.judge46 && G.judge46.main)) return 'lao';
    return U.pick(Judge133.ids.filter(id => id !== prev));
  },
  // 徒弟的長相：衣服跟主廚同一套顏色，髮型、膚色、髮色照名字固定挑
  cache: {},
  helperLook(ch, name, t) {
    const b = (ch && ch.look) || {}, key = (ch && ch.name) + '|' + name;
    if (Judge133.cache[key]) return Judge133.cache[key];
    // 照挑戰者的名字挑一組，第二位徒弟往後錯開，兩位徒弟的髮型、髮色、膚色一定不一樣
    let h = 7;
    for (const c of String((ch && ch.name) || name)) h = (h * 31 + c.codePointAt(0)) >>> 0;
    const girl = /[嬸娘姑妹婆姊姐嫂女妞]/.test(name);
    const ST = girl ? [['bun'], ['ponytail'], ['twinbuns'], ['bun', 'kerchief'], ['sidebraid']] : [['short'], ['topknot'], ['ponytail'], ['headband'], ['bandana'], ['short', 'brows']];
    const SKIN = ['#f6d3b3', '#efc39f', '#e3b08a', '#f0c8a0'], HAIR = ['#2b2230', '#3b2a22', '#4a3428', '#1e1a24', '#5a3a28'];
    const L = { skin: SKIN[((h >>> 9) + t) % SKIN.length], hair: HAIR[((h >>> 3) + t) % HAIR.length], style: ST[((h >>> 6) + t * 2) % ST.length], acc: b.accent || '#e8e0cc',
      cloth: b.cloth || '#8a7a5a', clothS: b.clothS || b.cloth || '#6a5a3a', accent: b.accent || '#e8e0cc', pants: b.pants || '#3a2a20' };
    Judge133.cache[key] = L;
    return L;
  },
};

// ===== [v136farm] 田園「快速種植」：照菜單、季節和庫存，一次把空田種滿 =====
// ・2026-12-17 使用者要求：田園頁「全部收成」旁邊多一顆「快速種植」（按鈕在 ui.js 的 tabFarm，v39ui 把它放進同一排）
// ・只挑這一季能種、條件夠（青苗、白芷）、買得起種子或手上有野生種子的作物；迴光果（要特別的種子）和藥材不挑
// ・菜單上的菜用得到的作物優先：算「庫存加上田裡正在長的，夠做幾份」，挑最少的那樣種一塊，再重算，所以會分散著種
// ・菜單用不到任何作物時，挑庫存最少的平價作物（不要青苗的那些）
// ・野生種子（FARM.wildAt，外出和祕境撿到的）照 State.plant 的規則先用，不花錢
const Farm136 = {
  avg(c) { return (c.yield[0] + c.yield[1]) / 2; },
  cands() {
    const s = State.season(), ng = typeof Cycle !== 'undefined' && Cycle.ng && Cycle.ng();
    const farmer = State.joined().some(id => COMPANIONS[id] && COMPANIONS[id].farmer), herb = !!(G.companions && G.companions.baizhi);
    return Object.keys(CROPS).filter(k => {
      const c = CROPS[k];
      return !c.seedItem && !c.herb && (!c.ng || ng) && c.seasons.includes(s) && (!c.needFarmer || farmer) && (!c.needHerbalist || herb);
    });
  },
  // 菜單上每道菜做一份要用到的食材
  need() {
    const n = {};
    for (const rid of (G.menu || [])) { const r = RECIPE[rid]; if (!r) continue; for (const k in r.ing) n[k] = (n[k] || 0) + r.ing[k]; }
    return n;
  },
  // 回傳 [[田的編號, 作物], …]，不真的種
  plan() {
    const empty = G.farm.map((p, i) => (p.crop ? -1 : i)).filter(i => i >= 0);
    const cands = Farm136.cands();
    if (!empty.length || !cands.length) return [];
    const need = Farm136.need(), have = {}, seeds = {};
    for (const k of cands) { have[k] = G.stock[CROPS[k].item] || 0; seeds[k] = State.seeds(k); }
    for (const p of G.farm) if (p.crop && have[p.crop] != null) have[p.crop] += Farm136.avg(CROPS[p.crop]);
    let money = G.money;
    const out = [];
    for (const i of empty) {
      const ok = cands.filter(k => seeds[k] > 0 || money >= CROPS[k].seed);
      if (!ok.length) break;
      const used = ok.filter(k => need[CROPS[k].item] > 0);
      let pool = used, score;
      if (used.length) score = (k) => have[k] / need[CROPS[k].item];
      else { pool = ok.filter(k => !CROPS[k].needFarmer); if (!pool.length) pool = ok; score = (k) => have[k]; }
      let best = null;
      for (const k of pool) {
        if (!best || score(k) < score(best) - 1e-9 || (Math.abs(score(k) - score(best)) < 1e-9 && CROPS[k].seed < CROPS[best].seed)) best = k;
      }
      out.push([i, best]);
      if (seeds[best] > 0) seeds[best]--; else money -= CROPS[best].seed;
      have[best] += Farm136.avg(CROPS[best]);
    }
    return out;
  },
  run() {
    const empty = G.farm.filter(p => !p.crop).length;
    if (!empty) { UI.toast('田都種滿了'); return; }
    const plan = Farm136.plan();
    if (!plan.length) { UI.toast(Farm136.cands().length ? '銀兩不夠買種子' : '這個季節沒有能種的作物', 'bad'); return; }
    const got = {};
    let n = 0;
    for (const [i, k] of plan) { if (!State.plant(i, k)) continue; got[k] = (got[k] || 0) + 1; n++; }
    if (!n) { UI.toast('銀兩不夠買種子', 'bad'); return; }
    Act180.done('act_plant');
    const list = Object.keys(got).map(k => `${CROPS[k].name}×${got[k]}`).join('、');
    UI.toast(`種下：${list}${n < empty ? `（還有 ${empty - n} 塊空著，銀兩不夠了）` : ''}`);
    UI.renderTop(); UI.renderTabBody();
  },
};
if (typeof window !== 'undefined' && typeof UI !== 'undefined' && UI.onAct) {
  UI.onAct('farmQuick', function () { Farm136.run(); }, 'inn-06.js');
}

// ===== [v147work] 營業中夥伴說話、能力不夠或太累時偶爾搞砸 =====
// 用途：營業時各崗位的夥伴冒對話氣泡（櫃台招呼、跑堂端菜、廚房出菜、雜役擦桌，每個人說法不一樣）；崗位能力低或體力低偶爾搞砸（炒焦、摔破碗盤、算錯帳、打翻水桶）並畫出動畫。Sim 在 spawnParty／finishCooking／pickup／deliver／checkIn／payAndLeave／擦完桌子時叫 Work147，Sim.draw 最後畫動畫（`Work147.draw`）
//  ・說話：有事時 35% 機會說一句；同一個人至少隔 30 分鐘、全店至少隔 6 分鐘（遊戲時間），免得滿畫面都是字
//  ・搞砸：崗位主要能力（廚房廚藝、跑堂身法、櫃台口才、雜役體魄）低於 30（畫面上 300）越低越容易，體力低於 40 也會；最多一成二，同一個人至少隔 45 分鐘
//    炒焦 → 這道菜重做｜摔破碗盤 → 賠 5 文，端的菜回廚房重做｜算錯帳（住客入住、客人結帳時）→ 賠 5 文｜打翻水桶 → 那張桌子多擦一會兒
//    v149（2026-12-19 使用者要求「打破餐具收入 -5，燒焦要重新做，掌櫃太累或太菜可能算錯錢 -5 文」）：賠的錢照 `WORK147.LOSS`，錢不會扣到負的；
//    打烊結算多一行今天搞砸幾次、賠了多少（S.stats.oopsKind147／oopsLoss147，ui.js 的 showSummary）
//  ・動畫用現實時間（ANIM.t）：黑煙、碎瓷片、撒出來的銅錢、水花；沒有畫面的無頭測試照樣會搞砸，只是不說話、不畫
//  ・v150（2026-12-19）：各人在各崗位的說法、說完話的動作、搞砸時的說法和反應改由 v150job 的 JOB150／Job150 提供；
//    說話時七成用自己的、搞砸時八成用自己的（太累時三成五說累），這裡的 SAY／OOPS_SAY 是一般的說法，WHO 只剩跑堂去端菜時的說法
//  ・v155（2026-12-19 使用者要求「經營時的對話氣泡，請依據各個角色的性格與說話方式不同調整」）：有自己說法的人一律用自己的，
//    不再混進一般的說法（「客官裡面請～」從劍無歸、謝夫嘴裡說出來不對）；跑堂去端菜（pickup）、太累（tired）也各有自己的說法，WHO 併進 JOB150；
//    一般的 SAY／OOPS_SAY／TIRED 只給 JOB150 沒有的人用
const WORK147 = {
  P_SAY: 0.35, GAP_ONE: 30, GAP_ALL: 6,
  LOW: 30, P_MAX: 0.12, GAP_OOPS: 45,
  ATTR: { cook: 'cook', waiter: 'speed', desk: 'charm', cleaner: 'str' },
  OOPS: { cook: 'burn', waiter: 'break', desk: 'desk', cleaner: 'spill' },
  LOSS: { break: 5, desk: 5 },   // v149：摔破碗盤、算錯帳賠的錢（文）
  NAME: { burn: '炒焦', break: '摔破碗盤', desk: '算錯帳', spill: '打翻水桶' },
  // 一般的說法（沒有自己說法的夥伴、或抽到一般的時候）
  SAY: {
    arrive: ['客官請進！', '客官裡面請～', '幾位？這邊請！', '雲來客棧，裡面請！', '客官吃飯還是住店？', '外頭風大，快進來坐！'],
    checkin: ['上房一間，樓梯在那邊～', '房間收拾好了，客官早點休息。', '熱水等一下就送上去！', '鑰匙拿好，二樓左手邊。'],
    bye: ['多謝惠顧，客官慢走！', '慢走～下回再來！', '路上小心，常來坐坐！', '吃飽了嗎？下回再來喔！'],
    pickup: ['來哩～', '來了來了！', '菜來囉！', '借過借過～'],
    serve: ['菜來囉，小心燙！', '客官請慢用～', '您點的菜都到齊了！', '熱騰騰的，趁熱吃！', '慢用，不夠再叫一聲！'],
    cooked: ['出菜！', '這盤好了，端走！', '起鍋囉！', '下一道！', '好香，快送過去！'],
    cleaned: ['桌子擦好了！', '這桌可以坐人了～', '乾乾淨淨！', '收拾好了，下一桌！'],
  },
  OOPS_SAY: {
    burn: ['糟了，燒焦了！重做一盤！', '火太大了，再來一次。', '咳咳，這盤不能端出去。', '鍋底都黑了！重來重來！'],
    break: ['哎呀！盤子……', '對、對不起！馬上重做一份！', '手一滑……', '啪啦。完了。'],
    desk: ['咦？這帳不對啊……', '房號寫錯了，等等，我改一下！', '一間、兩間，咦？', '哎，找錯錢了，客官留步！'],
    spill: ['哎，水桶翻了！', '這下地板更濕了。', '腳絆了一下，水全灑了！'],
  },
  TIRED: ['累得手都在抖……', '眼皮好重……', '腿好痠，腳一軟就……', '今天真撐不住了……'],
};
const Work147 = {
  fx: [],
  // v152（2026-12-19 使用者回報「夥伴的對話氣泡只有前幾天有，後來有時候一整天都看不到」）：Sim 每天重用同一個物件，
  //   全店的說話間隔 S.say147 沒有歸零，隔天會被前一天最後一句的時間（傍晚）擋住，幾乎整天都不能說。開門時一起清掉
  reset(S) { Work147.fx = []; if (S) S.say147 = null; },
  desk(S) { return (S && S.deskHere && S.deskHere()) || null; },   // 早上還在睡的不算
  // 說一句（沒有畫面時不說，也不動亂數）
  say(S, w, ev) {
    if (!S || !S.speechOn || !w) return false;
    const t = S.t || 0;
    if (t - (S.say147 ?? -99) < WORK147.GAP_ALL || t - (w.say147 ?? -99) < WORK147.GAP_ONE) return false;
    if (Math.random() > WORK147.P_SAY) return false;
    const own = Job150.lines(w, ev), gen = WORK147.SAY[ev] || [];   // v150
    const L = own && own.length ? own : gen;   // v155：有自己的說法就一律用自己的
    if (!L.length) return false;
    S.say147 = t; w.say147 = t;
    S.speak(w, L, { pri: 0 });
    Job150.cue(w, 'say');   // v150：說完做一下自己的動作
    return true;
  },
  // 搞砸的機會
  chance(w) {
    const a = Number(w.attr && w.attr[WORK147.ATTR[w.job]]);
    const low = Number.isFinite(a) ? U.clamp((WORK147.LOW - a) / WORK147.LOW, 0, 1) : 0;
    const tired = w.fat <= 0.6 ? 1 : w.fat <= 0.8 ? 0.4 : 0;
    return Math.min(WORK147.P_MAX, low * 0.12 + tired * 0.08);
  },
  // 有沒有搞砸：搞砸了回傳種類（burn／break／desk／spill），叫的地方自己處理後果
  oops(S, w) {
    const kind = w && WORK147.OOPS[w.job];
    if (!kind) return null;
    const t = S.t || 0;
    if (t - (w.oops147 ?? -99) < WORK147.GAP_OOPS) return null;
    const p = Work147.chance(w);
    if (!(p > 0) || Math.random() >= p) return null;
    w.oops147 = t;
    S.stats.oops147 = (S.stats.oops147 || 0) + 1;
    S.stats.oopsKind147 = S.stats.oopsKind147 || {};
    S.stats.oopsKind147[kind] = (S.stats.oopsKind147[kind] || 0) + 1;
    const lost = Work147.lose(S, WORK147.LOSS[kind] || 0);   // v149
    if (S.speechOn) {
      const own = Job150.oops(w);   // v150：各人在這個崗位搞砸時的說法
      const L = w.fat <= 0.6 && Math.random() < 0.35 ? (Job150.tired(w) || WORK147.TIRED) : own || WORK147.OOPS_SAY[kind];   // v155：一律用自己的說法
      S.speechQ.push({ m: w, text: U.pick(L), pri: 2, cls: 'oops147' });
      Job150.cue(w, 'oops');   // v150：搞砸時的反應動作和頭上的表情
      if (S.speechQ.length > 12) S.speechQ.shift();
      const st = kind === 'burn' && SCENE.stoves && SCENE.stoves[w.stove], dp = SCENE.deskPos;
      const at = st ? { x: st.x, y: st.y } : kind === 'desk' && dp ? { x: dp.x, y: dp.y - 6 } : { x: w.x, y: w.y };
      Work147.fx.push({ kind, x: at.x, y: at.y, t0: ANIM.t, seed: Math.random() * 6 });
      if (kind === 'break' || kind === 'desk') Synth.sfx(kind === 'break' ? 'clatter' : 'in_spill');   // v209：算錯帳是銅錢撒了，原本跟賺錢同一聲
      else InnSnd.cue(kind === 'burn' ? 'inn_burn' : 'inn_spill');   // v180：炒焦、打翻水桶
      if (lost > 0) { S.addFloater(at.x, at.y - 18, '-' + lost, '#ff6a5a'); S.log(`${State.name(w.id)}${WORK147.NAME[kind]}，賠了 ${U.n(lost)} 文。`, 'bad'); }
    }
    return kind;
  },
  // v149：搞砸賠錢（錢不會扣到負的），回傳實際賠了多少
  lose(S, n) {
    if (!(n > 0) || typeof G === 'undefined' || !G) return 0;
    const d = Math.max(-G.money, -n);
    G.money += d;
    S.stats.oopsLoss147 = (S.stats.oopsLoss147 || 0) - d;
    return -d;
  },
  // v149：打烊結算那一行：今天搞砸了幾次、賠了多少
  summary(s) {
    const K = s && s.oopsKind147;
    if (!K) return '';
    const parts = ['burn', 'break', 'desk', 'spill'].filter((k) => K[k]).map((k) => `${WORK147.NAME[k]} ${K[k]} 次`);
    if (!parts.length) return '';
    return `<br>💥 夥計搞砸：${parts.join('・')}${s.oopsLoss147 ? `，<span class="red">賠了 ${U.n(s.oopsLoss147)} 文</span>` : ''}`;
  },
  DUR: { burn: 2.6, break: 2.4, desk: 1.8, spill: 2.4 },
  draw(g, v2) {
    try { Job150.draw(g, v2); } catch (e) { Dbg.err(e, 'v150job'); }   // v150：搞砸的人頭上的表情
    if (!Work147.fx.length) return;
    const now = ANIM.t, F2 = SCENE.F2;
    Work147.fx = Work147.fx.filter((f) => now - f.t0 < (Work147.DUR[f.kind] || 2));
    for (const f of Work147.fx) {
      if ((f.x >= F2) !== !!v2) continue;
      const a = now - f.t0;
      try { Work147[f.kind + 'Fx'](g, f, a); } catch (e) { Dbg.err(e, 'v147work'); }
    }
  },
  px(g, c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); },
  // 黑煙：先冒一下火光，再一團團往上飄
  burnFx(g, f, a) {
    const P = Work147.px;
    if (a < 0.7 && Math.floor(a * 10) % 2 === 0) { P(g, '#ff6a10', f.x - 4, f.y - 10, 8, 3); P(g, '#ffd060', f.x - 2, f.y - 12, 4, 2); }
    for (let k = 0; k < 8; k++) {
      const b = a - k * 0.22;
      if (b < 0 || b > 1.8) continue;
      const al = Math.max(0, 1 - b / 1.8), x = f.x - 2 + Math.sin(b * 3 + k + f.seed) * 4, y = f.y - 12 - b * 20, s = b < 0.5 ? 3 : 4;
      g.globalAlpha = al * 0.9;
      P(g, '#2a2626', x, y, s, s); P(g, '#555050', x + 1, y - 1, 2, 1);
      g.globalAlpha = 1;
    }
  },
  // 碎瓷片：往四面飛出去，落地後慢慢淡掉；中間一灘菜汁
  breakFx(g, f, a) {
    const P = Work147.px, out = Math.min(a, 0.35) / 0.35, al = a > 1.8 ? Math.max(0, 1 - (a - 1.8) / 0.6) : 1;
    g.globalAlpha = al;
    P(g, '#a8683a', f.x - 4, f.y, 9, 2); P(g, '#c88a50', f.x - 2, f.y - 1, 5, 1);
    for (let k = 0; k < 9; k++) {
      const ang = k * Math.PI * 2 / 9 + f.seed, d = 6 + (k % 3) * 4;
      const x = f.x + Math.cos(ang) * d * out, y = f.y - 12 * (1 - out) + Math.sin(ang) * d * 0.45 * out - Math.sin(out * Math.PI) * 8;
      P(g, k % 2 ? '#f8f4ea' : '#4a78c0', x, y, 2, k % 3 ? 1 : 2);
    }
    g.globalAlpha = 1;
  },
  // 算錯帳：銅錢從櫃台上彈起來又掉下去
  deskFx(g, f, a) {
    const P = Work147.px;
    for (let k = 0; k < 6; k++) {
      const b = a - k * 0.1; if (b < 0) continue;
      const u = Math.min(1, b / 0.9), x = f.x - 8 + k * 3 + Math.sin(k + f.seed) * 3 * u, y = f.y - Math.sin(u * Math.PI) * 12 + u * 5;
      g.globalAlpha = a > 1.4 ? Math.max(0, 1 - (a - 1.4) / 0.4) : 1;
      P(g, '#7a5a10', x, y, 3, 3); P(g, '#f0c030', x, y, 2, 2);
      g.globalAlpha = 1;
    }
  },
  // 打翻水桶：水花往外濺，地上留一灘水
  spillFx(g, f, a) {
    const P = Work147.px, al = a > 1.8 ? Math.max(0, 1 - (a - 1.8) / 0.6) : 1, u = Math.min(1, a / 0.4);
    g.globalAlpha = al * 0.85;
    P(g, '#9ad0f0', f.x - 7 * u, f.y + 1, Math.max(1, Math.round(14 * u)), 3);
    for (let k = 0; k < 9; k++) {
      const ang = Math.PI + k * Math.PI / 8, d = 4 + (k % 3) * 3;
      P(g, '#3a90d8', f.x + Math.cos(ang) * d * u * 1.4, f.y - 2 + Math.sin(ang) * d * u + u * u * 4, 2, 2);
    }
    g.globalAlpha = 1;
  },
};
if (typeof window !== 'undefined') window.Work147 = Work147;

// ===== [v150job] 經營時每個人在各崗位自己的台詞、動作和失誤反應 =====
// 用途：2026-12-19 使用者要求「每一個角色站在不同的經營位子，都會有不同的反應跟動作，失敗的反應也不一樣」。少掌櫃和 32 位夥伴，在掌勺、跑堂、櫃檯、雜役各有自己的一組台詞（JOB150）、待命時的招牌動作、搞砸時的反應動作和頭上的表情；v147work 的 Work147.say／oops 從這裡挑台詞，v44b 的 Work44.actOf 從這裡挑動作，Work147.draw 畫表情
//  ・JOB150[人][崗位]：a 待命和說完話時的動作（FL150 的名字，或夜晚招牌動作 ACT32 的名字，例如金鈴的 carve 雕花）
//      say：那個崗位主要那件事說的話（掌勺出菜、跑堂上菜、雜役擦完桌子）；櫃檯分 arrive 迎客、checkin 住房、bye 送客
//      oops：搞砸時說的話（掌勺炒焦、跑堂摔破碗盤、櫃檯算錯帳、雜役打翻水桶）；re 搞砸時的反應動作（RE150）；em 頭上的表情（EM150）
//  ・動作只在站著不動的時候畫（走路、端菜時照舊）：說完一句話做 2.8 秒，搞砸做 2.6 秒；待命時每 28 秒有 7 秒做自己的動作
//  ・表情畫在頭的右上方，走路時也看得到
//  ・台詞裡不寫「你」（女主角時「你」會自動變「妳」，可是這些話是對客人說的）；跑堂收桌子時說的話照舊用一般的
const JOB150 = {
  player: {
    cook:    { a: 'sniff', say: ['起鍋！這盤照叔父的方子做的。', '出菜，下一張單子！', '這道可是雲來的招牌菜！'], oops: ['火候還差一點，重來。', '這盤端出去要砸招牌，重做！'], re: 'head', em: 'sweat' },
    waiter:  { a: 'tray', say: ['菜來了，趁熱吃！', '慢用，有事叫一聲。'], pickup: ['來了，這桌的菜我端！', '借過一下，熱菜來了！'], oops: ['掌櫃自己摔盤子，這臉丟大了。', '沒事沒事，馬上再端一份！'], re: 'bow', em: 'bang' },
    desk:    { a: 'tally', arrive: ['客官請進，今天有好菜！', '雲來客棧，裡面請！'], checkin: ['上房一間，熱水等一下送上去。'], bye: ['多謝惠顧，路上小心！'], oops: ['咦，這筆帳怎麼對不起來……', '算盤撥錯一顆珠子，這下得賠錢了。'], re: 'freeze', em: 'q' },
    cleaner: { a: 'twirl', say: ['桌子擦好了，客官這邊坐！', '自己家的桌子，擦起來就是順手。'], oops: ['水桶怎麼自己倒了？', '地上更濕了，得先拖乾。'], re: 'shrug', em: 'sweat' },
    tired: ['今天的客人怎麼這麼多……', '撐著點，打烊了再睡……'],
  },
  lian: {
    cook:    { a: 'sniff', say: ['出菜囉，小心燙手。', '這鍋火候剛好喔！', '好了，趁熱送過去吧。'], oops: ['哎呀，阿蓮怎麼把它燒焦了……', '鍋太熱了，重做一盤！'], re: 'cover', em: 'sweat' },
    waiter:  { a: 'hum', say: ['慢慢吃，不夠再叫阿蓮呀。', '剛起鍋的湯，小心燙喔。'], pickup: ['來了來了，這盤阿蓮端過去！', '湯是滿的，阿蓮慢慢走。'], oops: ['對不起對不起！阿蓮再端一份來！', '阿蓮平常只拿鍋鏟的……'], re: 'bow', em: 'bang' },
    desk:    { a: 'wave', arrive: ['客官請進，外頭{季:風大|很熱|風大|很冷}吧？', '客官想吃什麼，阿蓮都做得出來喔。'], checkin: ['被子今天剛曬過，香香的。'], bye: ['有吃飽嗎？下回再來呀！'], oops: ['咦？阿蓮想著鍋裡的菜，數錯了……', '哎呀，錢找錯了，阿蓮自己賠。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦乾淨囉。', '桌縫裡的飯粒也要摳乾淨。'], oops: ['水灑了一地，阿蓮去拿拖把。', '哎呀，鞋底一滑……'], re: 'kneel', em: 'sweat' },
    tired: ['阿蓮的手抬不起來了……', '好睏喔，鍋鏟都快拿不住了……'],
  },
  qing: {
    cook:    { a: 'thumb', say: ['出菜！火候穩穩的！', '起鍋！這一手俐落吧？'], oops: ['這火怎麼收都收不住！', '燒焦了！再來一次，這次一定成！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'tray', say: ['來哩～一滴湯都沒灑！', '熱菜到，看我的身手！'], pickup: ['來哩～看我的身手！', '借過借過，熱菜來了！'], oops: ['師父說手要穩……對不起！', '腳太快，盤子沒跟上！'], re: 'head', em: 'sweat' },
    desk:    { a: 'salute', arrive: ['客官請進！要不要看我舞劍……啊不是，裡面請！'], checkin: ['樓上我天天巡，賊都不敢來！'], bye: ['慢走！路上遇到壞人，回來喊我！'], oops: ['這算盤珠子，怎麼撥都不聽話……', '數目又不對了，我再算一遍！'], re: 'slump', em: 'swirl' },
    cleaner: { a: 'twirl', say: ['擦桌子練的也是腕力！', '一招橫掃千軍，桌面乾淨了！'], oops: ['用力過頭，水桶飛出去了！', '糟糕，這一招收得太慢了！'], re: 'jump', em: 'bang' },
    tired: ['練一整天的劍，也沒這麼累……', '師父，徒兒今天快不行了……'],
  },
  mo: {
    cook:    { a: 'think', say: ['這一盤值得題首詩。', '書上說的火候，在下今日總算見識了。'], oops: ['書上沒寫鍋會冒黑煙……', '在下一時分神，把菜炒成墨色了。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'salute', say: ['佳餚到了，請慢用。', '客官請，這道菜有個好名字。'], pickup: ['在下這就送過去。', '借過，菜湯燙手。'], oops: ['失禮，失禮。在下重端一份。', '慚愧，這雙手只拿得動筆。'], re: 'bow', em: 'sweat' },
    desk:    { a: 'abacus', arrive: ['客官請進，小店蓬蓽生輝。'], checkin: ['上房一間，晚上推開窗就看得到月亮。'], bye: ['客官慢走，有緣再會。'], oops: ['奇怪，在下記帳從來不會錯的……', '差了五文，在下對了三遍，還是差五文。'], re: 'head', em: 'q' },
    cleaner: { a: 'tally', say: ['桌面乾淨了，可以鋪紙寫字了。', '擦一張記一筆，這是第十一張。'], oops: ['水桶倒了，跟在下的科考一樣。', '在下連一桶水都扶不住。'], re: 'slump', em: 'gloom' },
    tired: ['在下連筆都拿不動了……', '這盤子怎麼有兩個……'],
  },
  miao: {
    cook:    { a: 'hum', say: ['菜葉說它準備好了！', '起鍋囉～這把菜是我種的喔！'], oops: ['嗚……菜葉被燙得哇哇叫……', '黑掉了！它們說好熱……'], re: 'slump', em: 'tear' },
    waiter:  { a: 'spin', say: ['菜來囉～廚房剛做好的，香香的喔！', '吶吶，這盤青菜早上還在土裡喔！'], pickup: ['來囉～這盤好香！', '吶吶，讓一下，菜要過去了！'], oops: ['它自己跳下去的啦！', '盤子碎掉了，我會賠的……'], re: 'cover', em: 'tear' },
    desk:    { a: 'wave', arrive: ['歡迎光臨喔～', '客官好～今天後院的菜長得好好！'], checkin: ['房間在樓上，窗台有青苗放的小盆栽喔。'], bye: ['下次再來玩喔～'], oops: ['數字好多，數到一半忘記了……', '咦，錢怎麼變少了？'], re: 'head', em: 'swirl' },
    cleaner: { a: 'hop', say: ['亮晶晶的！', '擦好囉，桌子說它好舒服～'], oops: ['水全灑出來了！地板說它喝不完……', '哇啊，滑倒了！'], re: 'kneel', em: 'tear' },
    tired: ['好睏……想回土裡睡覺……', '我的葉子都垂下來了……'],
  },
  shan: {
    cook:    { a: 'flex', say: ['出菜！分量俺給足了！', '端走！這一鍋，夠一整隊鏢師吃！'], oops: ['俺這手拿刀還行，拿鍋鏟嘛……', '燒黑了！俺重來，這回火小一點。'], re: 'head', em: 'sweat' },
    waiter:  { a: 'salute', say: ['菜來了，俺端得穩當！', '客官慢用，俺就在旁邊。'], pickup: ['來了，俺端得穩。', '讓一讓，俺過去了。'], oops: ['這盤子怎麼一捏就碎了。', '哎呀，俺賠！俺賠！'], re: 'bow', em: 'bang' },
    desk:    { a: 'scan', arrive: ['客官裡面請，俺給您帶位！'], checkin: ['行李俺幫您扛上去！'], bye: ['慢走！夜路黑，俺送您到街口。'], oops: ['這帳本上的字，俺看起來都長一個樣……', '俺把客官的房錢收了兩次，要趕快追上去還！'], re: 'freeze', em: 'q' },
    cleaner: { a: 'twirl', say: ['一抹就乾淨，俺力氣多的是！', '桌子擦好了，坐！'], oops: ['水桶太輕，俺一提就飛了！', '地上全是水，俺來拖。'], re: 'shrug', em: 'sweat' },
    tired: ['走鏢都沒這麼累。罷了，撐著。', '俺這把老骨頭……'],
  },
  jiu: {
    cook:    { a: 'foxfire', say: ['呵呵，狐火燒出來的菜，別處吃不到喔。', '起鍋～這道奴家可是使了真本事。'], oops: ['哎呀，火大了點。就當是炭烤吧？', '咳，這盤奴家自己吃，再做一盤。'], re: 'shrug', em: 'sweat' },
    waiter:  { a: 'spin', say: ['慢用～別吃太急喔。', '客官的菜來了，九娘親手端的呢。'], pickup: ['來了來了～別催呀。', '呵，菜要涼了，奴家這就送去。'], oops: ['呵呵，剛剛那個就當沒看到吧。', '哎喲，這盤子自己長腳跑了。'], re: 'cover', em: 'dots' },
    desk:    { a: 'fan', arrive: ['呵呵，客官來得正好。'], checkin: ['樓上清靜，客官一覺睡到天亮吧。'], bye: ['客官慢走，下回記得帶酒來。'], oops: ['好久沒算帳，奴家手都生了。', '呵，那位客官生得好看，看著看著就忘了收錢。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了～尾巴掃一掃也挺好用的。', '乾乾淨淨，客官請坐。'], oops: ['哎，水桶被尾巴掃倒了。', '地上濕了一片。奴家可不拖地喔。'], re: 'stomp', em: 'anger' },
    tired: ['呵，今天的客人，比狐狸還難纏。', '尾巴都拖在地上了……'],
  },
  tie: {
    cook:    { a: 'thumb', say: ['出菜！這火夠旺吧！', '起鍋！早一點晚一點都不行！'], oops: ['火太旺了，這鍋跟煉廢的鐵一樣！', '燒焦了！沒事，我重來！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'hop', say: ['來了來了！燙的！', '菜到！我跑著來的！'], pickup: ['來了來了！', '菜好了？我來！'], oops: ['哎呀，太用力了！', '捏碎了！我還以為是鐵盤子……'], re: 'head', em: 'sweat' },
    desk:    { a: 'tally', arrive: ['客官請進！'], checkin: ['門閂是我打的，晚上鎖好就放心睡。'], bye: ['慢走！刀鈍了記得拿來磨！'], oops: ['算得我頭都大了……', '錢數錯了！我只會數錘子……'], re: 'slump', em: 'swirl' },
    cleaner: { a: 'flex', say: ['擦好了！亮得能照人！', '再擦兩下，還能更亮！'], oops: ['水桶的提把，被我拔斷了……', '力氣太大，水全潑出去了！'], re: 'cover', em: 'bang' },
    tired: ['手痠得掄不動錘子了……', '眼皮一直在打架……'],
  },
  xuan: {
    cook:    { a: 'think', say: ['出菜！貧道掐指一算，大吉！', '起鍋！跟煉丹差不多嘛。'], oops: ['這……一定是有妖氣作祟！', '丹爐都炸過好幾次，焦個鍋算什麼……'], re: 'jump', em: 'bang' },
    waiter:  { a: 'hop', say: ['菜來了，貧道保證上面沒畫符。', '福生無量，客官請慢用。'], pickup: ['菜好了？貧道這就送去。', '借過，貧道只端菜，不畫符。'], oops: ['無量天尊……盤子破了。', '貧道的步法還要再練……'], re: 'bow', em: 'sweat' },
    desk:    { a: 'tally', arrive: ['福生無量，客官請進！'], checkin: ['房門上貼了鎮宅符，客官放心睡。'], bye: ['慢走，貧道替客官唸段平安咒。'], oops: ['怪了，這帳本是不是中了迷魂咒？', '貧道算命都比算帳準。'], re: 'head', em: 'swirl' },
    cleaner: { a: 'fu', say: ['桌面乾淨了，邪氣全消。', '擦一遍，再貼一道清淨符。'], oops: ['水桶是被陰風吹倒的！', '拿桃木劍當拖把，師父知道了可不得了……'], re: 'freeze', em: 'gloom' },
    tired: ['貧道的元氣快用光了……', '無量天尊，腿軟了……'],
  },
  jinling: {
    cook:    { a: 'carve', say: ['出菜！這可是本小姐的手藝。', '擺盤歪一點點都不行。端走！'], oops: ['不、不是燒焦！是故意做的焦香！', '……這口鍋不聽話。重來。'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'tray', say: ['菜來了，好好吃，不准剩。', '這道是我做的。……吃完要說好吃。'], pickup: ['我來端，誰都別碰壞我的擺盤。', '讓開，菜要涼了。'], oops: ['盤子自己滑的！……好啦，我賠。', '看什麼？再端一份就是了。'], re: 'shrug', em: 'anger' },
    desk:    { a: 'hips', arrive: ['來了就坐，別站在門口擋路。'], checkin: ['房間我親自看過，一根頭髮都沒有。'], bye: ['慢走。……下回記得再來。'], oops: ['在金鼎樓，帳房從來不讓我碰算盤……', '我把房錢寫到菜錢那邊去了，不准說出去。'], re: 'head', em: 'swirl' },
    cleaner: { a: 'twirl', say: ['哼，桌子擦得比金鼎樓還亮。', '我在金鼎樓從來沒擦過桌子。……擦好了。'], oops: ['水、水桶怎麼這麼重！', '我的繡花鞋……'], re: 'slump', em: 'tear' },
    tired: ['我、我才不累……', '……就坐一下，一下就好。'],
  },
  shenyan: {
    cook:    { a: 'sniff', say: ['出菜。辣油加了兩勺。', '起鍋，火候照規矩來。'], oops: ['焦了。這盤記一筆，重做。', '下次火小一點。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'scan', say: ['菜到了。慢用。', '客官的菜，一道不差。'], pickup: ['我去端。', '菜好了，我送過去。'], oops: ['盤子破了，我賠。', '是我手慢，不關客官的事。'], re: 'bow', em: 'dots' },
    desk:    { a: 'ruler', arrive: ['客官請進。報一下名字。'], checkin: ['房號記好了，夜裡有事敲櫃檯。'], bye: ['慢走，路上注意扒手。'], oops: ['帳不對，我查查是哪一筆。', '找給客官的錢，我當成證物收起來了。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。不留痕跡。', '清理完畢，下一桌。'], oops: ['水桶倒了。現場我來收拾。', '地上滑，小心。'], re: 'kneel', em: 'dots' },
    tired: ['埋伏三天三夜，都沒這麼累……', '……字都疊在一起了。'],
  },
  ruyan: {
    cook:    { a: 'thumb', say: ['出菜！欲知滋味如何，請客官親口嚐！', '光這盤菜就夠我說上一回書。'], oops: ['哎呀，這一回叫「火燒連鍋」！', '燒焦了！這段就當沒說過，重來！'], re: 'cover', em: 'bang' },
    waiter:  { a: 'spin', say: ['菜來了！客官且聽，這道菜大有來頭！', '慢用慢用，吃完再聽我說一段。'], pickup: ['來也！菜要上桌，書也要開講！', '借過借過，好戲要上場了！'], oops: ['啪！好一個「摔盤驚堂」……', '說書的手只拍醒木，哪會端盤子呀。'], re: 'shrug', em: 'sweat' },
    desk:    { a: 'gavel', arrive: ['客官請進！今天正說到最精彩的地方！'], checkin: ['樓上雅房一間，睡前還能聽我說一段。'], bye: ['客官慢走，欲知後事，明日請早！'], oops: ['帳算錯了。各位，就當沒聽見！', '咦，這數目，前言不搭後語。'], re: 'head', em: 'swirl' },
    cleaner: { a: 'twirl', say: ['桌子擦好了，客官請上座！', '一擦、二抹、三收拾，乾淨！'], oops: ['水桶翻了，好一場「水漫金山」！', '地上一片汪洋……'], re: 'jump', em: 'sweat' },
    tired: ['嗓子說啞了……', '今天這一回，說不下去了……'],
  },
  aishan: {
    cook:    { a: 'spice', say: ['出菜！孜然多撒一把，兄弟！', '烤好囉！駱駝聞了都要回頭！'], oops: ['哎呀，烤過頭了！這火真兇！', '焦的這塊歸我，我愛吃！'], re: 'shrug', em: 'sweat' },
    waiter:  { a: 'tray', say: ['兄弟，菜來了，大口吃！', '肉是剛烤的，配饢最好吃！'], pickup: ['來了兄弟！肉要趁熱！', '借過借過，烤肉來囉！'], oops: ['哎呀，盤子跟駱駝一樣，會跑！', '沒事沒事，我再端一份！'], re: 'jump', em: 'bang' },
    desk:    { a: 'wave', arrive: ['歡迎歡迎！進來就是朋友！'], checkin: ['有床有被，還不漏沙子！'], bye: ['慢走，朋友！下次帶兄弟一起來！'], oops: ['咦，我的算盤只會算羊……', '多找了錢？就當交個朋友！'], re: 'head', em: 'q' },
    cleaner: { a: 'flex', say: ['擦好了！亮得晃眼！', '桌子乾淨了，兄弟坐！'], oops: ['水灑了！在沙漠這可是要命的！', '哎呀，可惜了這桶水……'], re: 'cover', em: 'bang' },
    tired: ['走三天沙漠也沒這麼累……', '兄弟，給我一碗茶……'],
  },
  yan: {
    cook:    { a: 'sniff', say: ['出菜。火候剛好。', '起鍋。刀工還算整齊。'], oops: ['分心了。重來。', '好多年沒碰鍋鏟，手都生了。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'salute', say: ['菜到了。慢用。', '趁熱。'], pickup: ['我去。', '……讓一下。'], oops: ['盤子沒拿穩。我的錯。', '劍接得住，盤子接不住。'], re: 'kneel', em: 'dots' },
    desk:    { a: 'cool', arrive: ['進來吧。'], checkin: ['房間在樓上。晚上別吵。'], bye: ['路上小心。'], oops: ['數錯了。……再數一次。', '……算盤珠子撥飛了一顆。我去撿。'], re: 'bow', em: 'dots' },
    cleaner: { a: 'twirl', say: ['擦好了。', '一抹就乾淨。'], oops: ['水桶倒了。……我來擦。', '地上濕，走路小心。'], re: 'shrug', em: 'dots' },
    tired: ['……有點累。', '三百年都沒這麼累過。'],
  },
  xiefu: {
    cook:    { a: 'gear', say: ['出菜。溫度：剛好。', '起鍋。鹽量誤差：零。'], oops: ['錯誤。火力輸出過高。', '偵測到焦味。重新烹調中。'], re: 'freeze', em: 'swirl' },
    waiter:  { a: 'tray', say: ['送達。請慢用。', '菜餚溫度：適口。請食用。'], pickup: ['取餐。', '前往廚房。路線：最短。'], oops: ['錯誤。盤子，已經不是盤子了。', '碎片數量：十二片。正在回收。'], re: 'kneel', em: 'bang' },
    desk:    { a: 'tally', arrive: ['歡迎光臨。謝夫，為您服務。'], checkin: ['房間已準備。請上樓。'], bye: ['感謝光臨。期待再次為您服務。'], oops: ['計算錯誤。原因：不明。', '帳目差額：五文。謝夫，感到「困惑」。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['清潔完成。光潔度：百分之百。', '桌面殘渣：零。'], oops: ['水桶傾倒。地板含水量：過高。', '錯誤。正在啟動拖地程序。'], re: 'jump', em: 'bang' },
    tired: ['體力：低。謝夫，需要休息。', '動作變慢了。原因：疲勞。'],
  },
  lubu: {
    cook:    { a: 'halberd', say: ['出菜！吾的方天畫戟也能翻炒！', '起鍋！此菜天下無雙！'], oops: ['吾……吾只是火開得大了些！', '焦了？吾再戰一回！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'flex', say: ['讓開讓開，吾送菜來了！', '客官！此菜由吾親送，還不快吃！'], pickup: ['讓開讓開，吾來送菜！', '菜呢？吾來取！'], oops: ['吾……吾只是輕輕一碰！', '這盤子太脆了！吾再端一份來！'], re: 'head', em: 'sweat' },
    desk:    { a: 'hips', arrive: ['客官請進！吾來帶位！'], checkin: ['樓上客房有吾守著，誰敢放肆！'], bye: ['慢走！下回再來，吾還在這裡！'], oops: ['這算盤比方天畫戟難使多了！', '吾撥了半天，只算出個「一」……'], re: 'freeze', em: 'swirl' },
    cleaner: { a: 'thumb', say: ['吾擦過的桌子，桌子都怕了！', '一張！兩張！還有誰！'], oops: ['桶子太小，吾一碰就翻了！', '水……水自己跑出來的！'], re: 'jump', em: 'bang' },
    tired: ['吾……吾還能再戰……', '端了一整天，吾的手麻了……'],
  },
  yaoguang: {
    cook:    { a: 'think', say: ['出菜！我照著北斗的順序放調料。', '好了！原來煮好的菜會冒煙。'], oops: ['它變黑了……是我把它燒成夜空了嗎？', '火太大了，菜一直滋滋叫。'], re: 'freeze', em: 'q' },
    waiter:  { a: 'spin', say: ['菜來了，請慢用！我學會說這句了。', '這盤是熱的喔，星宮裡沒有熱的。'], pickup: ['我來端！這次會好好用腳走。', '菜好了嗎？我送過去！'], oops: ['盤子碎了。人間的東西好容易壞。', '對不起，我還不太會用腳走路……'], re: 'cover', em: 'tear' },
    desk:    { a: 'stars', arrive: ['客官請進！今晚的星星會很亮喔。'], checkin: ['樓上的窗子看得到北斗，第六顆最亮。'], bye: ['慢走，路上有星星照著。'], oops: ['人間的數字會跑來跑去，抓不住……', '算盤的珠子被我排成北斗了，要重來嗎？'], re: 'head', em: 'swirl' },
    cleaner: { a: 'hum', say: ['擦好了，跟星宮的地板一樣亮。', '桌子乾淨了，照得出燈籠呢。'], oops: ['水流到地上了，它要去哪裡？', '原來水桶會倒。記住了。'], re: 'kneel', em: 'dots' },
    tired: ['這就是「累」嗎……', '腳好重。星宮裡不用走路的……'],
  },
  baizhi: {
    cook:    { a: 'pound', say: ['出菜。加了一味山藥，顧胃。', '起鍋。這道吃了，晚上睡得好。'], oops: ['焦了。這個傷胃，不能端出去。', '……火候差了一點，整鍋都毀了。'], re: 'slump', em: 'dots' },
    waiter:  { a: 'think', say: ['菜到了。慢慢嚼，不要整塊吞。', '這位客官臉色發黃，多喝兩口湯。'], pickup: ['我來端。', '菜好了，我送過去，順便看看客人的氣色。'], oops: ['手滑了。沒傷到人就好。', '先別動，地上有碎片。'], re: 'kneel', em: 'sweat' },
    desk:    { a: 'tally', arrive: ['進來吧。哪裡不舒服可以說。'], checkin: ['房裡有熱水，泡個腳再睡。'], bye: ['慢走，記得少喝酒。'], oops: ['數錯了。抓藥我可從來沒錯過。', '我把房錢寫成藥方了。等我一下，重寫。'], re: 'freeze', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦乾淨了，省得有人吃壞肚子。', '桌子用熱水燙過了，很乾淨。'], oops: ['水桶倒了。誰都別過來。', '地滑，小心。摔斷骨頭，接起來很痛的。'], re: 'shrug', em: 'sweat' },
    tired: ['……我也該替自己把個脈了。', '有點累。喝碗湯就好。'],
  },
  moyu: {
    cook:    { a: 'sniff', say: ['出菜。山裡打來的，很香。', '起鍋。肉烤得剛好。'], oops: ['火太大。跟山裡的火不一樣。', '焦了。再來一次。'], re: 'freeze', em: 'sweat' },
    waiter:  { a: 'scan', say: ['菜到了。', '慢用。'], pickup: ['……我去。', '菜好了。'], oops: ['盤子沒拿穩。', '在山裡沒端過盤子。'], re: 'shrug', em: 'dots' },
    desk:    { a: 'tally', arrive: ['……請進。'], checkin: ['房間在樓上，窗子對著山。'], bye: ['慢走，天黑別走山路。'], oops: ['數目不對。', '我只會數腳印，不會數錢。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。', '順著木紋擦，比較亮。'], oops: ['水桶倒了。', '我來收拾。'], re: 'kneel', em: 'dots' },
    tired: ['……累了。', '追一整天的獵物，也沒這麼累。'],
  },
  aniu: {
    cook:    { a: 'gobble', say: ['出菜！俺先替客官試過了，好吃！', '起鍋！俺一個人就吃得下三碗。'], oops: ['燒黑了！俺光顧著聞香……', '碼頭的爐子，火都燒這麼大的呀……'], re: 'head', em: 'sweat' },
    waiter:  { a: 'flex', say: ['菜來了！俺一次端八碗都不灑！', '客官，菜到了，趁熱吃！'], pickup: ['俺來端！', '菜好了？俺一次端兩盤！'], oops: ['碗這麼小，俺都不敢用力……', '碎了！俺賠！扣俺的工錢吧！'], re: 'bow', em: 'bang' },
    desk:    { a: 'wave', arrive: ['客官請進！行李俺來扛！'], checkin: ['行李扛上去了，客官空手上樓就行。'], bye: ['慢走！要扛東西再叫俺！'], oops: ['俺數到三就亂了……', '錢少了？俺、俺再數一次。'], re: 'freeze', em: 'swirl' },
    cleaner: { a: 'hop', say: ['擦好了！一口氣擦三張！', '俺擦得乾乾淨淨！'], oops: ['水桶太輕，俺一甩，整桶飛出去了！', '哎呀，水全灑了，俺來拖！'], re: 'jump', em: 'sweat' },
    tired: ['俺餓得沒力氣了……', '扛米袋都沒這麼累……'],
  },
  sunpo: {
    cook:    { a: 'brew', say: ['出菜囉，婆婆熬的湯，喝了暖胃。', '慢火燉出來的，急不得。'], oops: ['老嘍老嘍，火沒看住……', '焦了，婆婆再燉一鍋。'], re: 'slump', em: 'sweat' },
    waiter:  { a: 'fan', say: ['菜來囉，慢慢吃，別噎著喲。', '趁熱吃，涼了就不香了。'], pickup: ['來囉，婆婆來端。', '慢點慢點，老婆子走不快。'], oops: ['哎喲，手一抖，盤子就掉嘍。', '碎碎平安，碎碎平安。'], re: 'cover', em: 'bang' },
    desk:    { a: 'tally', arrive: ['客官進來歇歇腳，先喝碗茶。'], checkin: ['被子婆婆曬過了，暖和得很。'], bye: ['路上小心，有空再來喝茶。'], oops: ['老眼昏花，看錯數目嘍。', '哎呀，那位是來問路的，婆婆收人家錢做什麼喲。'], re: 'head', em: 'dots' },
    cleaner: { a: 'hum', say: ['擦好囉，乾乾淨淨才好待客。', '桌子擦亮了，看了心情也好。'], oops: ['水桶打翻嘍，婆婆慢慢收。', '哎喲，這腰……'], re: 'kneel', em: 'sweat' },
    tired: ['哎喲，這把老骨頭……', '老婆子坐下來歇歇……'],
  },
  haire: {
    cook:    { a: 'sniff', say: ['出菜。魚說這樣煮剛好。', '好了。湯很清，看得到底。'], oops: ['焦了。以前也焦過一次，我記得。', '沒顧好，火一下子就漲上來了。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'hum', say: ['菜來了。慢慢吃。', '這道湯是海邊的做法。'], pickup: ['我去端。', '菜好了，我送過去。'], oops: ['盤子碎了。一共七片，我來撿。', '我會記得下次走慢一點。'], re: 'kneel', em: 'dots' },
    desk:    { a: 'lantern', arrive: ['進來吧。外面黑，這裡有燈。'], checkin: ['樓上的燈我點好了。'], bye: ['慢走。認得回來的路就好。'], oops: ['我數東西一向很準，今天卻數錯了。', '我一直在看門口的燈，忘了收錢。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。', '桌面亮了，照得出燈。'], oops: ['水灑了……像漲潮。', '我去拿布。'], re: 'shrug', em: 'dots' },
    tired: ['……有點累。很久以前也這樣累過。', '眼皮好重……'],
  },
  mohui: {
    cook:    { a: 'think', say: ['出菜。跟昨天那盤不一樣，比較好。', '起鍋。今天的火候剛好。'], oops: ['焦了。鏡子裡照不出這種事。', '這盤留著，提醒明天的我小心一點。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'salute', say: ['菜到了，請慢用。', '這道菜現在吃最好。'], pickup: ['我去端。', '菜好了。現在送剛好。'], oops: ['碎了。……碎了就回不去了。', '我再端一份，這次會不一樣。'], re: 'slump', em: 'gloom' },
    desk:    { a: 'mirror', arrive: ['歡迎。往前走，裡面有位子。'], checkin: ['房間在樓上。鏡子我擦過了。'], bye: ['慢走，明天見。'], oops: ['帳算錯了。鏡子照不出來。', '收的錢跟找的錢，我看反了。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。桌面照得出人影。', '乾淨了。'], oops: ['水桶倒了。地上全是影子……', '地上多了一面很大的鏡子。'], re: 'kneel', em: 'dots' },
    tired: ['累了……明天會好一點。', '鏡子裡那一位，臉色不好。'],
  },
  tiangu: {
    cook:    { a: 'stir', say: ['出菜！甜不甜？甜就對了！', '好囉！糖分三次放，才不會死甜。'], oops: ['糖燒焦了！變苦的了！', '哎呀，糖水鋪的老招牌砸了！'], re: 'cover', em: 'bang' },
    waiter:  { a: 'hop', say: ['菜來囉！吃完還有糖水喔！', '趁熱吃，不夠甜再跟我說！'], pickup: ['來囉！讓一讓！', '菜好了？我來端！'], oops: ['哎呀！碗飛出去了！', '沒事沒事，本姑娘再盛一碗！'], re: 'jump', em: 'sweat' },
    desk:    { a: 'wave', arrive: ['裡面請！先來碗糖水嗎？'], checkin: ['房裡放了一碟糖，睡前只准吃一顆喔。'], bye: ['慢走！嘴巴甜甜的回家！'], oops: ['算錯了？我只會算糖要幾錢嘛。', '糟糕，我把糖當成銅錢找出去了！客官還說謝謝！'], re: 'shrug', em: 'sweat' },
    cleaner: { a: 'hum', say: ['擦好囉，一點黏黏的都沒有！', '乾淨！跟我的銅鍋一樣亮！'], oops: ['水灑了！還好不是糖水。', '腳底滑了一下……'], re: 'head', em: 'bang' },
    tired: ['誰給我一碗糖水……', '腳好痠……'],
  },
  hailao: {
    cook:    { a: 'flex', say: ['出菜！老子在船上燒的，都沒這麼香！', '起鍋！吃的就是這口鮮！'], oops: ['呸，燒焦了！', '老子火開太猛了，重來！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'tray', say: ['菜來了！大口吃，大口喝！', '客官請！這魚比東海的還鮮！'], pickup: ['來了！老子掌舵的手，端菜還能灑？', '讓開讓開！熱菜！'], oops: ['盤子落海囉！哈哈，不對，要賠的。', '這碗也太薄了，老子一捏就破！'], re: 'head', em: 'sweat' },
    desk:    { a: 'salute', arrive: ['客官請進！上船！不對，進店！'], checkin: ['樓上的床不會晃，客官睡得穩！'], bye: ['慢走！一路順風！'], oops: ['海圖老子從沒看錯過，這帳本有鬼！', '這銅錢是老子的還是客官的？全混在一起了！'], re: 'shrug', em: 'bang' },
    cleaner: { a: 'twirl', say: ['甲板擦好了！不對，是桌子！', '亮了！下一張！'], oops: ['水桶翻了！快，舀水！', '哈哈，就當是浪打上來了！'], re: 'jump', em: 'sweat' },
    tired: ['老子跑船三天不睡，也沒這麼累……', '老子從不暈船，今天暈地……'],
  },
  zhongwan: {
    cook:    { a: 'tally', say: ['出菜。剛好一炷香的時間。', '起鍋。煮菜也要看時辰。'], oops: ['焦了。時辰沒算準。', '我在想別的事，忘了看火。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'hum', say: ['菜到了，請慢用。', '趁熱。過了這個時辰就涼了。'], pickup: ['我去端。', '菜好了，趁熱送過去。'], oops: ['……好大聲。有沒有人被吵醒？', '對不起，我再端一份。'], re: 'slump', em: 'tear' },
    desk:    { a: 'bell', arrive: ['請進。現在是好時辰。'], checkin: ['房間在樓上。半夜我會小聲報更，不吵人。'], bye: ['慢走。明天記得再來。'], oops: ['數錯了。我只會數更次……', '我把現在的時辰，寫到房錢那一格了。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。今天第九張。', '乾淨了。昨天的痕跡都沒了。'], oops: ['水桶倒了。……地上映著燈。', '我去拿布，等我一下。'], re: 'kneel', em: 'dots' },
    tired: ['今天好長……', '……眼睛睜不開了。'],
  },
  guqu: {
    cook:    { a: 'hum', say: ['出菜。鍋鏟都在拍子上。', '起鍋，這一段收得乾淨。'], oops: ['焦了。這個音走調了。', '慢了半拍起鍋，就焦了。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'spin', say: ['菜到了，請慢用。', '腳步踩著拍子走，一滴都沒灑。'], pickup: ['鍋鏟停了，菜好了吧。我去端。', '我去端。'], oops: ['這一聲進得早了半拍。', '碎盤子的聲音，不在調上。'], re: 'head', em: 'sweat' },
    desk:    { a: 'pipa', arrive: ['歡迎，請進。'], checkin: ['樓上安靜，可以好好睡。'], bye: ['慢走，路上聽聽風聲。'], oops: ['算盤的聲音我聽得懂，數目我聽不懂……', '差五文。少的那個音在哪裡？'], re: 'shrug', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。這塊抹布的聲音不錯。', '乾淨了，下一桌。'], oops: ['水桶倒了，這一聲好響。', '水桶倒得不在拍子上。'], re: 'jump', em: 'bang' },
    tired: ['耳朵裡全是碗盤的聲音……', '手指都麻了……'],
  },
  hongxiao: {
    cook:    { a: 'hips', say: ['出菜！翻鍋也要翻得好看。', '起鍋！這一翻漂亮吧？'], oops: ['焦了。這鍋存心跟我作對！', '哼，重做就重做！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'ribbon', say: ['菜來了！看我一個轉身，一滴都不灑！', '慢用！我親自端的。'], pickup: ['菜好了？我來！', '讓開，我轉過去！'], oops: ['哎，盤子飛了！', '地板太滑！……好啦，是我轉太快。'], re: 'head', em: 'sweat' },
    desk:    { a: 'fan', arrive: ['來了？進來吧，今天有好看的。'], checkin: ['樓上的房間，窗子正對戲台。'], bye: ['慢走，下回來看我跳舞。'], oops: ['跳舞才不用數這麼多……', '少收了？誰叫那位客官一直誇我跳得好！'], re: 'shrug', em: 'anger' },
    cleaner: { a: 'spin', say: ['擦好了，連桌腳都擦了。', '一轉身，桌子就乾淨了！'], oops: ['水桶？被我的裙襬掃倒了。', '腳尖濕了。我最討厭濕鞋子。'], re: 'jump', em: 'bang' },
    tired: ['腳好痠，今晚跳不動了……', '裙子都被汗濕了……'],
  },
  xiaoqi: {
    cook:    { a: 'juggle', say: ['出菜！看我拋鍋……開玩笑的！', '起鍋！飛刀切菜，又快又準！'], oops: ['拋太高了，菜掉進灶裡了……', '焦了！這招叫「火中取栗」，沒取到的那種。'], re: 'head', em: 'sweat' },
    waiter:  { a: 'tray', say: ['菜來囉～接好！……放桌上了啦。', '慢用！要不要看我頂碗？'], pickup: ['來囉～看我單手端三盤！', '菜好了？接住……開玩笑的！'], oops: ['頂碗失手了！這招明明練了好多遍……', '啪啦！這個不算，不算！'], re: 'jump', em: 'bang' },
    desk:    { a: 'wave', arrive: ['客官請進～裡面有好吃的，還有好看的！'], checkin: ['房間在樓上，要不要看我翻跟斗上樓？'], bye: ['慢走～下回來看我吞火！'], oops: ['銅板拋著拋著，怎麼少了一個？', '咦，這是障眼法嗎？錢不見了。'], re: 'shrug', em: 'swirl' },
    cleaner: { a: 'twirl', say: ['擦好了！看我抹布轉圈圈！', '一、二、三，乾淨！'], oops: ['抹布甩太遠，水桶也跟著翻了。', '哎呀，這招沒練過！'], re: 'cover', em: 'sweat' },
    tired: ['翻不動了……', '銅板都拋不動了……'],
  },
  qiushui: {
    cook:    { a: 'sniff', say: ['出菜。魚很新鮮。', '好了。'], oops: ['焦了。……魚可惜了。', '火太大。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'tray', say: ['菜到了。', '趁熱吃。'], pickup: ['我去。', '……菜好了。'], oops: ['盤子滑了。', '我賠。'], re: 'kneel', em: 'dots' },
    desk:    { a: 'tally', arrive: ['……請進。'], checkin: ['房間在樓上。'], bye: ['慢走。明天會起風。'], oops: ['數錯了……', '我不會算錢，只會算魚。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。', '跟補網一樣，一格一格慢慢擦。'], oops: ['水桶倒了。', '我去拿布。'], re: 'shrug', em: 'dots' },
    tired: ['……累了。', '想回船上睡一覺。'],
  },
  laohuai: {
    cook:    { a: 'sniff', say: ['出菜囉，自家種的菜，甜！', '起鍋，老頭子的手藝也不差吧。'], oops: ['老頭子打了個盹，菜就焦嘍。', '哎，燒過頭嘍，可惜了這把菜。'], re: 'head', em: 'sweat' },
    waiter:  { a: 'hum', say: ['菜來了，慢慢吃。', '這是後院剛摘的，嚐嚐。'], pickup: ['來囉，老頭子來端。', '慢著慢著，老頭子腳步慢。'], oops: ['老頭子手腳慢，盤子不等人啊。', '碎了碎了，歲歲平安。'], re: 'bow', em: 'sweat' },
    desk:    { a: 'doze', arrive: ['客官請進，坐坐坐。'], checkin: ['樓上窗外看得到果樹。'], bye: ['慢走，有空再來。'], oops: ['老頭子眼花，數錯嘍。', '錢少了？老頭子剛剛怕是睡著了……'], re: 'freeze', em: 'dots' },
    cleaner: { a: 'twirl', say: ['擦乾淨了。一畦一畦來，不急。', '好了，客官坐。'], oops: ['水灑了，正好澆澆地板。', '老骨頭提不動囉……'], re: 'slump', em: 'sweat' },
    tired: ['老頭子不行嘍……', '打個盹，就一下……'],
  },
  huiming: {
    cook:    { a: 'sniff', say: ['出菜。素齋一道，請慢用。', '起鍋。正好念完三遍經。'], oops: ['阿彌陀佛，貧僧走神了。', '焦了。善哉，貧僧自己吃。'], re: 'bow', em: 'dots' },
    waiter:  { a: 'palms', say: ['施主請用。', '慢慢吃，不急著趕路。'], pickup: ['貧僧去端。', '阿彌陀佛，菜好了。'], oops: ['阿彌陀佛，盤子破了。', '碎了，也是緣盡了。'], re: 'kneel', em: 'dots' },
    desk:    { a: 'beads', arrive: ['阿彌陀佛，施主請進。'], checkin: ['樓上清靜，施主好好歇息。'], bye: ['施主慢走，一路平安。'], oops: ['貧僧數念珠從不錯，數錢倒錯了。', '貧僧說了句隨喜就好，那位施主還真只放了一文。'], re: 'head', em: 'dots' },
    cleaner: { a: 'twirl', say: ['擦好了。掃地也是修行。', '擦好了，施主請坐。'], oops: ['水桶倒了，正好洗地。', '阿彌陀佛，貧僧再擦一遍。'], re: 'shrug', em: 'dots' },
    tired: ['阿彌陀佛……貧僧有些累了。', '打坐一整天，也沒這麼累。'],
  },
  xueshou: {
    cook:    { a: 'taste', say: ['出菜！吃了忘不掉。字面上的意思。', '起鍋。這道菜在總壇，只有宗主吃得到。'], oops: ['焦了？本座從來沒失手過！', '誰都不准說出去。重做！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'salute', say: ['菜來了。吃，不准剩。', '本座端的菜，給本座吃乾淨。'], pickup: ['本座去端。', '菜呢？拿來，本座親自送。'], oops: ['盤子太脆。不是本座的錯。', '再端一份。不准笑。'], re: 'freeze', em: 'anger' },
    desk:    { a: 'hips', arrive: ['進來。坐。'], checkin: ['房間在樓上。晚上不准吵。'], bye: ['走吧。下回再來。'], oops: ['算帳的是本座，錯的是算盤。', '少五文。本座補上，此事到此為止。'], re: 'shrug', em: 'anger' },
    cleaner: { a: 'flex', say: ['擦好了。一塵不染。', '本座擦的桌子，誰敢弄髒。'], oops: ['水桶翻了。本座的手勁太大。', '哼，再提一桶來。'], re: 'kneel', em: 'anger' },
    tired: ['本座……才不會累。', '本座坐一下。誰都不准看。'],
  },
};
const Job150 = (() => {
  const R = Math.round, PI = Math.PI;
  const seg = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
  const ease = (u) => u * u * (3 - 2 * u);
  const lerp = (a, b, u) => a + (b - a) * u;
  const shade = (c, v) => (typeof PX !== 'undefined' && PX.shade ? PX.shade(c, v) : c);
  // —— 小圖案（d.f 以腳底為原點；top 裡用，畫在最上層） ——
  const spark = (d, a, b, k) => { const on = Math.floor(k * 10) % 3; if (on === 2) return; d.f('#fff4b0', a, b); if (!on) { d.f('#ffd040', a - 1, b); d.f('#ffd040', a + 1, b); d.f('#ffd040', a, b - 1); d.f('#ffd040', a, b + 1); } };
  const note = (d, c, a, b) => { d.f(c, a, b, 1, 3); d.f(c, a - 1, b + 2); d.f(c, a + 1, b); };
  const qmark = (d, c, a, b) => { d.f(c, a, b, 3, 1); d.f(c, a + 2, b + 1); d.f(c, a + 1, b + 2); d.f(c, a + 1, b + 4); };
  const bangM = (d, c, a, b) => { d.f(c, a, b, 1, 3); d.f(c, a, b + 4); };
  const heart = (d, c, a, b) => { d.f(c, a, b); d.f(c, a + 2, b); d.f(c, a, b + 1, 3, 1); d.f(c, a + 1, b + 2); };

  // ---------- 待命、說完話時的動作（f150_名字） ----------
  //  座標以腳底為原點，人是 x -6..5、y -18..0；肩膀在 (-4,-7)、(3,-7)，手最多伸 4 格（d.arm 會自己縮）
  const FL150 = {
    // 豎起大拇指，旁邊閃一下
    thumb: { P: 2.2,
      body(k) { return { hide: 'R', hy: k > 0.2 && k < 0.3 ? 1 : 0 }; },
      front(d) { const u = ease(seg(d.k, 0, 0.15)) - ease(seg(d.k, 0.8, 0.95)); const [hx, hy] = d.arm('R', R(lerp(3, 6, u)), R(lerp(-5, -10, u))); if (u > 0.6) d.u(d.skin, hx, hy - 1); },
      top(d) { if (d.k > 0.2 && d.k < 0.8) spark(d, 8, -16, d.k); } },
    // 原地蹦一下，兩手舉起來
    hop: { P: 1.8,
      body(k) { const j = Math.sin(seg(k, 0.1, 0.45) * PI); return { hide: 'LR', y: -R(j * 3) }; },
      front(d) { const j = Math.sin(seg(d.k, 0.1, 0.45) * PI); d.arm('L', R(-5 - j), R(-6 - j * 5)); d.arm('R', R(4 + j), R(-6 - j * 5)); } },
    // 抱拳（左掌包右拳），欠一下身
    salute: { P: 2.4,
      body(k) { const b = Math.sin(seg(k, 0.25, 0.7) * PI); return { hide: 'LR', hy: R(b), ly: R(b) }; },
      front(d) { const u = ease(seg(d.k, 0, 0.2)) - ease(seg(d.k, 0.85, 1)), y = R(lerp(-5, -8, u)); d.arm('L', R(lerp(-4, -1, u)), y); d.arm('R', R(lerp(3, 1, u)), y); if (u > 0.5) d.u(d.skin, -1, y - 1, 3, 1); } },
    // 原地轉一圈，衣襬飛起來
    spin: { P: 1.6,
      body(k) { const o = k > 0.15 && k < 0.5; return { hide: 'LR', flip: k > 0.22 && k < 0.42, y: o ? -1 : 0, st: o ? 1 : 0 }; },
      front(d) { const o = d.k > 0.15 && d.k < 0.5; d.arm('L', o ? -8 : -5, o ? -8 : -4); d.arm('R', o ? 7 : 4, o ? -8 : -4); if (o) { d.al(0.6); d.f(d.cloth, -7, -3, 2, 1); d.f(d.cloth, 5, -3, 2, 1); d.al(1); } } },
    // 彎起手臂秀力氣
    flex: { P: 2.4,
      body(k) { return { hide: 'R', lx: k > 0.2 && k < 0.8 ? -1 : 0 }; },
      front(d) {
        if (!(d.k > 0.15 && d.k < 0.85)) { d.arm('R', 3, -4); return; }
        const p = Math.floor(d.t * 4) % 2;
        d.ln(d.sleeve, 3, -7, 6, -7); d.ln(d.sleeve, 6, -7, 6, -10 - p); d.u(d.skin, 6, -11 - p); d.u(d.sleeve, 5, -8 - p);
      },
      top(d) { if (d.k > 0.2 && d.k < 0.8) spark(d, 9, -14, d.k); } },
    // 拿摺扇在臉旁邊搧
    fan: { P: 1.4,
      body() { return { hide: 'L' }; },
      front(d, still) { const w = still ? 0 : Math.floor(d.t * 6) % 2, c = d.look.accent || '#c8a050'; const [hx, hy] = d.arm('L', -6, -9 - w); d.u(c, hx - 2, hy - 3, 4, 1); d.u(c, hx - 1, hy - 2, 3, 1); d.u(shade(c, -0.3), hx, hy - 1); } },
    // 扇子打開停在半空中（七夕，柳如煙問「你排第幾個」）
    fanHold: { P: 1.4, body() { return { hide: 'L' }; }, front(d) { FL150.fan.front(d, true); } },
    // 閉著眼哼歌，頭上飄音符
    hum: { P: 2.4,
      body(k, t) { return { shut: true, hx: Math.sin(t * PI * 1.5) > 0 ? 1 : 0 }; },
      top(d) { for (let i = 0; i < 2; i++) { const q = (d.k + i * 0.5) % 1; d.al(1 - q); note(d, i ? '#6aa0e0' : '#e0a040', 5 + i * 3 + R(Math.sin(q * 6) * 1), -21 - R(q * 7)); } d.al(1); } },
    // 托著下巴想，頭上先冒「？」再冒「！」
    think: { P: 3,
      body(k) { return { hide: 'R', hx: k < 0.6 ? 1 : 0 }; },
      front(d) { d.arm('R', 1, -9); },
      top(d) { if (d.k < 0.6) qmark(d, '#f4f0e8', 6, -24); else bangM(d, '#ffd040', 7, -24); } },
    // 叉腰、閉眼得意一下
    hips: { P: 3,
      body(k) { return { hide: 'LR', shut: k > 0.3 && k < 0.7 }; },
      front(d) { d.ln(d.sleeve, -4, -7, -6, -5); d.ln(d.sleeve, -6, -5, -5, -4); d.u(d.skin, -5, -3); d.ln(d.sleeve, 3, -7, 5, -5); d.ln(d.sleeve, 5, -5, 4, -4); d.u(d.skin, 4, -3); },
      top(d) { if (d.k > 0.3 && d.k < 0.7) spark(d, 7, -19, d.k); } },
    // 舉手揮一揮
    wave: { P: 1.8,
      body() { return { hide: 'R' }; },
      front(d) { const u = ease(seg(d.k, 0, 0.12)) - ease(seg(d.k, 0.85, 1)), w = Math.sin(d.t * PI * 4); d.arm('R', R(lerp(3, 5 + w * 1.5, u)), R(lerp(-4, -11, u))); } },
    // 手搭涼棚往兩邊看
    scan: { P: 3.2,
      body(k) { return { hide: 'R', flip: k > 0.5, hx: 1 }; },
      front(d) { const [hx, hy] = d.arm('R', 2, -12); d.u(d.skin, hx - 1, hy, 2, 1); } },
    // 湊過去閉眼聞一聞，熱氣往上飄，聞完冒個愛心
    sniff: { P: 2.6,
      body(k) { return { shut: k > 0.2 && k < 0.8, lx: k > 0.15 && k < 0.85 ? 1 : 0 }; },
      front(d) { for (let i = 0; i < 3; i++) { const q = (d.t * 0.7 + i / 3) % 1; d.al(0.7 * (1 - q)); d.u('#ffffff', 7 + R(Math.sin(q * 6 + i) * 1.5), -8 - R(q * 6)); } d.al(1); },
      top(d) { if (d.k > 0.6 && d.k < 0.85) heart(d, '#f07090', 5, -22); } },
    // 雙手合十，點一下頭
    palms: { P: 3,
      body(k) { return { hide: 'LR', shut: true, hy: k > 0.4 && k < 0.6 ? 1 : 0 }; },
      front(d) { d.arm('L', -1, -9); d.arm('R', 0, -9); d.u(d.skin, -1, -10, 2, 1); } },
    // 指尖頂著托盤轉
    tray: { P: 1.4,
      body() { return { hide: 'R' }; },
      front(d) { const [hx, hy] = d.arm('R', 4, -12), w = [7, 5, 3, 5][Math.floor(d.t * 8) % 4], x = hx - (w >> 1); d.u('#5a3418', x, hy - 2, w, 1); d.u('#8a5a30', x, hy - 3, w, 1); d.u(d.skin, hx, hy - 1); } },
    // 甩著抹布轉圈
    twirl: { P: 1.2,
      body() { return { hide: 'R' }; },
      front(d) { const a = d.t * PI * 3, [hx, hy] = d.arm('R', 5, -9); d.u('#f0f0f0', hx + R(Math.cos(a) * 3), hy - 1 + R(Math.sin(a) * 2), 2, 2); d.u('#c8d0d8', hx + R(Math.cos(a - 0.6) * 2), hy + R(Math.sin(a - 0.6) * 1.5)); } },
    // 掰手指數數
    tally: { P: 2.8,
      body(k) { return { hide: 'LR', hx: Math.floor(k * 4) % 2 }; },
      front(d) { const n = Math.min(4, Math.floor(d.k * 5)), [lx, ly] = d.arm('L', -3, -9); for (let i = 0; i < n; i++) d.u(d.skin, lx - 1 + i, ly - 1); d.arm('R', 0, -8 + (Math.floor(d.t * 5) % 2)); } },
  };

  // ---------- 搞砸時的反應（r150_名字） ----------
  const RE150 = {
    // 連連鞠躬道歉（平滑欠身＋雙手同步下垂收禮）
    bow: { P: 1.0,
      body(k) { const b = Math.sin(k * PI); return { hide: 'LR', hy: b > 0.35 ? 1 : 0, ly: b > 0.45 ? 1 : 0, shut: b > 0.3 }; },
      front(d) { const b = Math.sin(d.k * PI), y = R(lerp(-5.5, -4, b)); d.arm('L', -2, y); d.arm('R', 1, y); } },
    // 抓後腦勺傻笑
    head: { P: 1.6, body() { return { hide: 'R', shut: true, hx: -1 }; }, front(d) { const s = Math.sin(d.t * PI * 6) > 0 ? 1 : 0; d.ln(d.sleeve, 3, -7, 5, -10); d.u(d.skin, 5, -11 - s); d.u(d.skin, 6, -12 + s); } },
    // 兩手平滑舉起摀住嘴
    cover: { P: 2,
      body(k) { return { hide: 'LR', hy: k > 0.14 && k < 0.88 ? 1 : 0 }; },
      front(d) { const u = ease(seg(d.k, 0, 0.18)) - ease(seg(d.k, 0.85, 1)); d.arm('L', R(lerp(-4, -2, u)), R(lerp(-5, -8, u))); d.arm('R', R(lerp(3, 1, u)), R(lerp(-5, -8, u))); if (u > 0.6) d.h(d.skin, -1, -8, 3, 1); } },
    // 嚇得跳起來
    jump: { P: 1.6,
      body(k) { const j = Math.sin(seg(k, 0, 0.3) * PI); return { hide: 'LR', y: -R(j * 4), st: j > 0.3 ? 1 : 0 }; },
      front(d) { const j = Math.sin(seg(d.k, 0, 0.3) * PI); d.arm('L', R(-6 - j), R(-5 - j * 4)); d.arm('R', R(5 + j), R(-5 - j * 4)); } },
    // 垂頭喪氣，兩手垂下來
    slump: { P: 2.6, body() { return { hide: 'LR', hy: 1, ly: 1, shut: true }; }, front(d) { d.arm('L', -5, -2); d.arm('R', 4, -2); } },
    // 跺腳，腳邊揚起灰
    stomp: { P: 0.7,
      body(k) { return { hide: 'LR', y: k < 0.3 ? -1 : 0, st: k < 0.3 ? 1 : 0 }; },
      front(d) { d.arm('L', -5, -4); d.arm('R', 4, -4); if (d.k > 0.3 && d.k < 0.55) { d.al(0.6); d.f('#d8ccb0', -6, -1); d.f('#d8ccb0', 5, -1); d.al(1); } } },
    // 蹲下去撿碎片
    kneel: { P: 2.4,
      body() { return { hide: 'R', ly: 1, hy: 1, lx: 1 }; },
      front(d) { d.arm('R', 4 + (Math.floor(d.t * 3) % 2), -2); d.f('#f8f4ea', 6, -1); d.f('#4a78c0', 8, -1); d.f('#f8f4ea', 3, 0); } },
    // 攤手
    shrug: { P: 2.2,
      body(k) { return { hide: 'LR', shut: Math.sin(seg(k, 0.1, 0.8) * PI) > 0.5 }; },
      front(d) { const u = Math.sin(seg(d.k, 0.1, 0.8) * PI); d.arm('L', R(lerp(-5, -8, u)), R(lerp(-4, -8, u))); d.arm('R', R(lerp(4, 7, u)), R(lerp(-4, -8, u))); } },
    // 僵住，抖一下
    freeze: { P: 2, body(k, t) { return { hide: 'LR', x: k < 0.3 && Math.floor(t * 16) % 2 ? 1 : 0 }; }, front(d) { d.arm('L', -5, -3); d.arm('R', 4, -3); } },
  };

  // ---------- 頭上的表情（畫面座標，x,y 是腳底） ----------
  const EM150 = {
    sweat(g, x, y, a) { const s = R(Math.min(1, a / 1.2) * 3); px(g, '#7ac8f0', x + 5, y - 17 + s, 2, 2); px(g, '#7ac8f0', x + 5, y - 18 + s); px(g, '#e8f6ff', x + 5, y - 17 + s); },
    bang(g, x, y, a) { const j = a < 0.2 ? -1 : 0; px(g, '#5a1010', x + 5, y - 26 + j, 3, 6); px(g, '#5a1010', x + 5, y - 19 + j, 3, 3); px(g, '#f04a3a', x + 6, y - 25 + j, 1, 4); px(g, '#f04a3a', x + 6, y - 18 + j); },
    dots(g, x, y, a) { const n = Math.min(3, Math.floor(a / 0.4) + 1); for (let i = 0; i < n; i++) px(g, '#f4f0e8', x - 2 + i * 3, y - 23, 2, 1); },
    // 青筋（四個角朝外的小鉤）
    anger(g, x, y, a) {
      const s = Math.floor(a * 4) % 2, e = 4 + s * 2, o = x + 5 - s, b = y - 24 - s;
      for (const [i, j] of [[1, 0], [0, 1], [1, 1], [e - 1, 0], [e, 1], [e - 1, 1], [0, e - 1], [1, e - 1], [1, e], [e, e - 1], [e - 1, e - 1], [e - 1, e]]) px(g, '#e03030', o + i, b + j);
    },
    tear(g, x, y, a) { for (let i = 0; i < 2; i++) { const q = (a * 1.4 + i * 0.5) % 1; px(g, '#7ac8f0', x - 3 + i * 5, y - 10 + R(q * 4)); } },
    swirl(g, x, y, a) { for (let i = 0; i < 6; i++) { const t = a * 6 + i * 1.05, r = 1 + i * 0.4; px(g, i % 2 ? '#c8c0e8' : '#f4f0e8', x + 6 + R(Math.cos(t) * r), y - 22 + R(Math.sin(t) * r)); } },
    q(g, x, y) { const c = '#f4f0e8'; px(g, '#3a3030', x + 4, y - 27, 5, 7); px(g, c, x + 5, y - 26, 3, 1); px(g, c, x + 7, y - 25); px(g, c, x + 6, y - 24); px(g, c, x + 6, y - 22); },
    gloom(g, x, y, a) { for (let i = 0; i < 3; i++) { const h = 3 + ((Math.floor(a * 4) + i) % 2); px(g, 'rgba(120,90,170,0.75)', x - 3 + i * 3, y - 24, 1, h); } },
  };
  function px(g, c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(R(x), R(y), w, h); }

  const MAIN = { cook: 'cooked', waiter: 'serve', cleaner: 'cleaned' };
  const IDLE = new Set(['w_call', 'w_towel', 'c_sweep', 'k_rest', 'abacus']);   // 這幾個待命動作偶爾換成自己的
  const T = () => (typeof ANIM !== 'undefined' ? ANIM.t : 0);
  const J = {
    FL150, RE150, EM150, MAIN, DUR: { say: 2.8, oops: 2.6 },
    get(w) { const t = w && JOB150[w.id]; return (t && t[w.job]) || null; },
    // 這件事（ev）這個人在這個崗位說的話；沒有就回傳 null，用一般的
    //   v155：這件事不是這個崗位平常做的（例如跑堂收桌子），就用這個人在負責這件事的崗位上的說法，不用一般的
    lines(w, ev) {
      const t = w && JOB150[w.id]; if (!t) return null;
      const has = (j, job) => (j && Array.isArray(j[ev]) && j[ev].length ? j[ev] : j && MAIN[job] === ev && Array.isArray(j.say) ? j.say : null);
      const own = has(t[w.job], w.job); if (own) return own;
      for (const job of ['cook', 'waiter', 'desk', 'cleaner']) { const L = has(t[job], job); if (L) return L; }
      return null;
    },
    oops(w) { const j = J.get(w); return j && Array.isArray(j.oops) && j.oops.length ? j.oops : null; },
    tired(w) { const t = w && JOB150[w.id]; return t && Array.isArray(t.tired) && t.tired.length ? t.tired : null; },   // v155：太累時的說法
    // 動作的名字：自己的（f150_）或夜晚招牌動作（ACT32）
    act(name, pre) { if (!name) return null; if ((pre === 'r' ? RE150 : FL150)[name]) return pre + '150_' + name; return typeof Life32 !== 'undefined' && Life32.ACTS && Life32.ACTS[name] ? name : null; },
    // 說完話（say）或搞砸（oops）以後做一下動作；搞砸的反應還沒做完，說話不蓋掉它
    cue(w, kind) {
      const j = J.get(w); if (!w || !j) return;
      const now = T();
      if (kind === 'oops') { w.j150 = { act: J.act(j.re, 'r'), em: j.em, t0: now, until: now + J.DUR.oops }; return; }
      if (w.j150 && w.j150.em && now < w.j150.until) return;
      w.j150 = { act: J.act(j.a, 'f'), t0: now, until: now + J.DUR.say };
    },
    // v44b 的 Work44.actOf 呼叫：base 是照崗位挑好的動作（翻鍋、擦桌子、打算盤……）
    pick(w, base) {
      const c = w && w.j150, now = T();
      if (c && now < c.until && c.act) return c.act;
      if (base && IDLE.has(base) && Math.floor((now + (w.phase0 || 0)) / 7) % 4 === 3) { const j = J.get(w); const a = j && J.act(j.a, 'f'); if (a) return a; }
      return base;
    },
    // Work147.draw 呼叫：搞砸時頭上的表情（走路、端菜時也畫）
    draw(g, v2) {
      const S = typeof Sim !== 'undefined' ? Sim : null, now = T();
      if (!S || !S.workers) return;
      for (const w of S.workers) {
        const c = w && w.j150;
        if (!c || !c.em || now >= c.until || !EM150[c.em]) continue;
        if (w.alpha != null && w.alpha <= 0.3) continue;   // v159：還沒下樓的人不畫
        if ((w.x >= SCENE.F2) !== !!v2) continue;
        try { EM150[c.em](g, R(w.x), R(w.y), now - c.t0); } catch (e) { Dbg.err(e, 'v150job'); }
      }
    },
  };
  return J;
})();
if (typeof window !== 'undefined') {
  window.Job150 = Job150;
  // 動作登記到 Life32（v44b 的工作動作也是這樣登記的）
  Boot.onLoad(() => {
    if (typeof Life32 === 'undefined' || !Life32.ACTS) return;
    for (const k in Job150.FL150) Life32.ACTS['f150_' + k] = Job150.FL150[k];
    for (const k in Job150.RE150) Life32.ACTS['r150_' + k] = Job150.RE150[k];
  });
}

// ===== [v157show] 表演的夥伴在台上各有自己的動作和台詞 =====
// 用途：2026-12-19 使用者要求「表演系也加上一些特別的動作跟對話氣泡（依人不同）」
//  ・柳如煙說書、紅綃跳舞、陸小七頂碗拋接、顧曲彈琵琶、海若唱漁歌：台上一直做自己的動作（p157_ 開頭，登記在 Life32.ACTS），
//    每 20 秒裡有 4 秒換成謝幕的小動作（JOB150[人].perform 的 b，用 v150job 的 FL150）。道具（醒木、水袖、碗、琵琶、漁燈）照舊由 inn-01 的 SHOW_ANIM 畫
//  ・台詞放在 JOB150[人].perform.say；營業時偶爾說一句（stage.js 的 Sim.step 呼叫 Work147.say(…, 'show')，間隔照 WORK147 的規矩）
//  ・動作的挑法在 inn-03 的 Work44.baseAct（表演的人站在台上時用 Show157.act）
//  ・v161（作者 2026-12-20）：動作放慢，人和道具都照現實的秒數（Show157.clock）；陸小七每 10 秒換一套把戲（拋碗、轉盤子、飛刀、頭頂疊碗，Show157.xq）
const Show157 = (function () {
  const R = Math.round, PI = Math.PI;
  const seg = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
  const ease = (u) => u * u * (3 - 2 * u);
  const lerp = (a, b, u) => a + (b - a) * u;
  const note = (d, c, x, y) => { d.u(c, x, y, 1, 3); d.u(c, x - 1, y + 2, 2, 1); d.u(c, x + 1, y); };
  const ACTS = {
    // 柳如煙：左手比畫說書、右手蓄力舉起再俐落拍醒木，說到緊要處自然探身
    p157_tale: { P: 5,
      body(k, t) {
        const hit = k > 0.70 && k < 0.84;
        return { hide: 'LR', hx: Math.sin(t * PI * 0.8) > 0.35 ? 1 : 0, lx: hit ? 1 : 0, hy: k > 0.72 && k < 0.80 ? 1 : 0 };
      },
      front(d) {
        const k = d.k, s = Math.sin(d.t * PI * 1.4), c = Math.cos(d.t * PI * 1.4);
        d.arm('L', R(-6 + s * 1.2), R(-9.5 - c * 1.2));
        // 右手平滑抬高蓄勢 → 俐落拍下醒木 → 緩緩回位
        let ry = -8.5;
        if (k > 0.56 && k <= 0.70) ry = lerp(-8.5, -11, ease(seg(k, 0.56, 0.70)));
        else if (k > 0.70 && k <= 0.76) ry = lerp(-11, -6.5, ease(seg(k, 0.70, 0.76)));
        else if (k > 0.76 && k < 0.92) ry = lerp(-6.5, -8.5, ease(seg(k, 0.76, 0.92)));
        d.arm('R', k > 0.70 && k < 0.80 ? 6 : 5, R(ry));
      } },
    // 紅綃：雙臂劃出柔美 8 字水袖波浪，轉身前先收臂再舒展，裙襬飄影平滑跟隨
    p157_dance: { P: 3,
      body(k, t) {
        const o = k > 0.42 && k < 0.62;
        const hop = o ? Math.sin(seg(k, 0.42, 0.62) * PI) : 0;
        return { hide: 'LR', flip: o, st: hop > 0.35 ? 1 : 0, hx: Math.sin(t * PI * 1.1) > 0.25 ? 1 : 0, y: hop > 0.45 ? -1 : 0 };
      },
      front(d) {
        const ph = d.t * PI * 1.6, s = Math.sin(ph), c = Math.cos(ph);
        const [lx, ly] = d.arm('L', R(-6.5 + c * 1.2), R(-9 + s * 2.2));
        const [rx, ry] = d.arm('R', R(5.5 - c * 1.2), R(-9 - s * 2.2));
        // 隨手腕飛揚的水袖尾端
        d.al(0.72);
        d.u('#f48ca0', lx - 1, ly + (s > 0 ? -1 : 1), 2, 1);
        d.u('#f48ca0', rx + 1, ry + (s > 0 ? 1 : -1), 2, 1);
        if (d.k > 0.4 && d.k < 0.64) { d.f(d.cloth, -7, -3, 2, 1); d.f(d.cloth, 5, -3, 2, 1); }
        d.al(1);
      } },
    // 陸小七：兩手劃圓弧輪流拋接碗，膝蓋隨拋起微微屈伸蓄力（取代 2 幀硬跳）
    p157_juggle: { P: 1.6,
      body(k) { const b = Math.sin(k * PI * 4); return { hide: 'LR', ly: b < -0.5 ? 1 : 0, y: b > 0.7 ? -1 : 0 }; },
      front(d) {
        const a = d.k * PI * 2;
        d.arm('L', R(-5.5 - Math.cos(a) * 1.2), R(-9.5 - Math.sin(a) * 1.8));
        d.arm('R', R(4.5 + Math.cos(a) * 1.2), R(-9.5 + Math.sin(a) * 1.8));
      } },
    // 顧曲：閉目隨樂律輕晃，左手沿琴頸按音微滑、右手劃圓輪指撥弦
    p157_pipa: { P: 1.6,
      body(k, t) { const s = Math.sin(t * PI * 0.65); return { hide: 'LR', shut: true, hx: s > 0.4 ? 1 : s < -0.4 ? -1 : 0, ly: k > 0.48 && k < 0.62 ? 1 : 0 }; },
      front(d) {
        const a = d.k * PI * 2;
        d.arm('L', 0, R(-9.5 + Math.sin(d.t * PI * 1.2) * 0.8));
        d.arm('R', R(3.2 + Math.cos(a) * 1.2), R(-7.5 + Math.sin(a) * 1.1));
      } },
    // 海若：左手提漁燈輕晃，右手隨長音優雅揚開再緩收，頭上音符輕飄
    p157_sing: { P: 4,
      body(k) { return { hide: 'LR', shut: k < 0.58, hy: k > 0.62 && k < 0.78 ? 1 : 0, ly: k > 0.25 && k < 0.5 ? 1 : 0 }; },
      front(d) {
        const sway = Math.sin(d.t * PI * 1.1) * 0.7;
        d.arm('L', -6, R(-8.8 + sway));
        const u = Math.sin(seg(d.k, 0, 0.66) * PI);
        d.arm('R', R(3 + u * 3.8), R(-6.5 - u * 4));
      },
      top(d) { for (let i = 0; i < 2; i++) { const q = (d.k + i * 0.5) % 1; d.al(1 - q); note(d, i ? '#9ad8ff' : '#f4f0e8', 5 + i * 3 + R(Math.sin(q * 6)), -21 - R(q * 6)); } d.al(1); } },
    // v161（作者 2026-12-20：陸小七要有耍盤子、飛刀等）：另外三套把戲，每 10 秒換一套（Show157.xq），道具畫在 inn-01 的 SHOW_ANIM
    //   轉盤子：兩手高舉竹竿，微晃身姿與手腕劃小圈讓盤子穩轉
    p161_plates: { P: 2.4,
      body(k, t) { const s = Math.sin(t * 1.5); return { hide: 'LR', hx: s > 0.55 ? 1 : s < -0.55 ? -1 : 0 }; },
      front(d) {
        const s = Math.sin(d.t * 3), c = Math.cos(d.t * 3);
        d.arm('L', R(-5 + c * 0.6), R(-10.8 - s * 0.6));
        d.arm('R', R(4.5 - c * 0.6), R(-10.8 + s * 1.1));
      } },
    //   丟飛刀：平滑後拉蓄力 → 俐落前甩跟進（與 SHOW_ANIM k=0.3～0.6 同步）→ 緩衝回位
    p161_throw: { P: 1.6,
      body(k) { return { hide: 'LR', lx: k > 0.28 && k < 0.48 ? 1 : 0, hx: k > 0.24 && k < 0.46 ? 1 : 0 }; },
      front(d) {
        const k = d.k;
        d.arm('L', k > 0.28 && k < 0.48 ? -6 : -5, -8);
        let rx, ry;
        if (k < 0.26) {
          const u = ease(seg(k, 0, 0.26));
          rx = lerp(4, 2.5, u); ry = lerp(-8, -11, u);
        } else if (k < 0.42) {
          const u = ease(seg(k, 0.26, 0.42));
          rx = lerp(2.5, 7, u); ry = lerp(-11, -8.5, u);
        } else {
          const u = ease(seg(k, 0.42, 0.85));
          rx = lerp(7, 4, u); ry = lerp(-8.5, -8, u);
        }
        d.arm('R', R(rx), R(ry));
      } },
    //   頭頂疊碗：兩手張開平穩擺動，身姿跟著碗的重心流暢微傾
    p161_balance: { P: 3,
      body(k, t) { const s = Math.sin(t * 2.4); return { hide: 'LR', hx: s > 0.55 ? 1 : s < -0.55 ? -1 : 0, lx: s > 0.75 ? 1 : s < -0.75 ? -1 : 0 }; },
      front(d) { const s = Math.sin(d.t * 2.4); d.arm('L', -7, R(-8.5 - s * 1.4)); d.arm('R', 6, R(-8.5 + s * 1.4)); } },
  };
  const XQ161 = ['p157_juggle', 'p161_plates', 'p161_throw', 'p161_balance'];
  // 台上的動作和台詞（台詞是對客人說的，不寫「你」）
  const PERF = {
    ruyan: { a: 'p157_tale', b: 'fan', say: ['話說那天夜裡，祕境深處亮起了一雙眼睛——', '啪！欲知後事如何，且聽下回分解！', '這一段是我們客棧的人親眼看見的，我一個字都沒編！', '前面那桌的大哥，筷子先放下！最精彩的要來了！'] },
    hongxiao: { a: 'p157_dance', b: 'hips', say: ['看好了，這一轉只跳一次。', '哼，叫好就這麼小聲？飯都白吃了？', '鼓點跟上！……算了，我自己數拍子。', '等一下紅裙轉起來，誰都不准眨眼。'] },
    xiaoqi: { a: 'p157_juggle', b: 'hop', say: ['三個、四個……看好嘍，第五個碗要上去了！', '陸家班的頂碗功夫，獨此一家！', '哪位客官叫聲好，我就再往上疊一層！', '哎、哎……穩住了！沒摔沒摔！'] },
    guqu: { a: 'p157_pipa', b: 'salute', say: ['這一曲叫《暮歸》。各位吃各位的，我彈我的。', '有人拿筷子在敲碗，拍子還滿準的。', '剛才錯了一個音。沒關係，我接著彈。', '聽見了嗎？剛才那一段，是灶房的鍋鏟聲。'] },
    haire: { a: 'p157_sing', b: 'wave', say: ['這是漁村的歌。船回來的晚上，家家戶戶都會唱。', '浪靜了，風也停了。各位慢慢吃。', '燈亮著，出海的人才找得到回家的路。', '再唱一段吧。以前在燈塔上，我常唱這首。'] },
  };
  for (const id in PERF) { JOB150[id] = JOB150[id] || {}; JOB150[id].perform = PERF[id]; }
  Job150.MAIN.perform = 'show';   // Job150.lines(w, 'show') 拿 perform.say
  return {
    ACTS, PERF,
    // 站在台上時的動作：每 20 秒裡 16 秒表演、4 秒謝幕（說完話那 2.8 秒 Job150.cue 照樣做表演的動作）
    act(w) {
      const j = Job150.get(w); if (!j) return null;
      const now = typeof ANIM !== 'undefined' ? ANIM.t : 0;
      const bow = ((now + (w.phase0 || 0) * 3) % 20) >= 16;
      if (!bow && w.id === 'xiaoqi') return XQ161[Show157.xq(Show157.clock(w))];   // v161：陸小七照這一套把戲換動作
      return Job150.act(bow ? j.b : j.a, 'f') || Job150.act(j.a, 'f');
    },
    // v161：台上的人和道具用同一個時鐘：現實的秒數＋每個人錯開的起點（Life32.drawAct 也是這樣算）
    clock(e) { return (typeof Life32 !== 'undefined' ? Life32.now() : 0) + ((e && e.phase) || 0); },
    // 陸小七這 10 秒在耍哪一套：0 拋碗 1 轉盤子 2 飛刀 3 頭頂疊碗
    xq(t) { return Math.floor((((t % 40) + 40) % 40) / 10); },
  };
})();
if (typeof window !== 'undefined') {
  window.Show157 = Show157;
  Boot.onLoad(() => { if (typeof Life32 !== 'undefined' && Life32.ACTS) for (const k in Show157.ACTS) Life32.ACTS[k] = Show157.ACTS[k]; });
}

;
// ===== [v158gather] 外出採集道具（外出頁一到四格）、擅長的地方比較不會受傷 =====
// 用途：2026-12-20 使用者要求。採集道具是職業道具（TOOLS）的一種，job 'gather'，裝在外出頁（G.equip.gather），派出去採集的人都帶著；能力（四捨五入）低於建議能力時受傷的機會，在擅長、拿手、有道具護著的地方變低
// ============================================================
//  v158：外出採集道具
//  ・格子：一開始一格，客棧 4 級（大客棧）、6 級（雲來仙樓）各多一格（state.js 的 State.slots('gather')）
//    v161（作者 2026-12-20）：改成 1～4 格，客棧 2 級、4 級、6 級各多一格
//  ・效果寫在 TOOLS[t].g158：pw 能力、gather 帶回的食材、fishy 魚蝦蟹、rare 少見食材（INGREDIENTS[id].rare）的機會倍數、
//    sta 回來扣的體力倍數、safe 比較不會受傷的地點（SAFE 的類別）＋ safeK 受傷機會倍數。
//    結算在 state.js 的 State.resolveExpedition；派人畫面的能力、收穫預估看 battle-04 的 Fit.power（也加上道具）
//  ・受傷（Gather158.hurtP）：能力（四捨五入）低於建議能力時，基本機會 HURT；擅長（喜歡）的地方 ×PLACE.like、拿手的 ×PLACE.pro；
//    裝的道具護著那個地方再乘 safeK（幾件一起乘）。有「不會受傷而歸」技能的人照舊不會受傷
//  ・取得：
//    市集的「採集用品」攤（g158.shop：幾月起擺出來；外出解鎖以後才有，ui.js 的 UI.tabMarket 呼叫 shopHTML）；
//      v160（作者 2026-12-20）：市集只賣凡品，良品改成行商來的那天帶一到兩件（merchantPick → G.market.gt160，ui.js 行商那一格接 merchantHTML）；
//    外出採集回來、祕境搜刮偶爾撿到（DROP；原地反覆搜刮照 mul 降低；g158.drop 的機會加倍；專屬支線給的不會撿到）；
//    四位夥伴的專屬支線最後一步（QUEST，story-01 的 MateQuest.give 認 reward.tool）
//  ・雜貨鋪、行商、寶物道具的抽法都不會抽到採集道具（state.js 那幾處排除 job 'gather'）
//  ・帶到下一輪照職業道具的規則：珍品以上、不是 unique 的才帶（支線給的四件是 unique，下一輪走完支線再拿）
//  ・圖示：TOOLS[t].form（art-02 的 ItemIcon.spec 先看它）
// ============================================================
const GATHER158 = {
  HURT: 0.45,                         // 能力低於建議能力時受傷的基本機會（原本寫死在 resolveExpedition）
  PLACE: { like: 0.5, pro: 0.25 },    // 擅長（喜歡）、拿手的地方，受傷的機會乘這個
  DROP: { gather: 0.04, search: 0.015 },
  // 道具護著的地方：起霧浪大、山路、很燙、洞裡和荒郊、冰天雪地、海上
  SAFE: {
    wet: ['mist', 'isle', 'tide'], hill: ['mist', 'snow', 'ladder'], hot: ['fire'],
    wild: ['cave', 'north', 'mine'], cold: ['snow', 'ladder', 'north'], sea: ['isle', 'xia', 'tide'],   // v170：西嶺礦場的坑道算「洞裡」（防風燈籠、飛爪繩護著）
  },
  QUEST: { shan: 'g_rope', hailao: 'g_compass', moyu: 'g_flute', aniu: 'g_pole' },
  T: {
    // 凡品：市集一月起（蓑衣二月）
    g_straw:    { name: '草鞋',       tier: 1, price: 120, form: 'boots',   g158: { shop: 1, pw: 3 }, desc: '能力 +3' },
    g_basket:   { name: '竹簍',       tier: 1, price: 180, form: 'bucket',  g158: { shop: 1, gather: 0.1 }, desc: '帶回的食材 +10%' },
    g_ration:   { name: '乾糧袋',     tier: 1, price: 150, form: 'pouch',   g158: { shop: 1, sta: 0.5 }, desc: '外出回來沒那麼累' },
    g_raincoat: { name: '斗笠蓑衣',   tier: 1, price: 240, form: 'cloth',   g158: { shop: 2, safe: ['wet'], safeK: 0.5 }, desc: '起霧、浪大的地方比較不會受傷' },
    // 良品：市集二月以後陸續擺出來
    g_net:      { name: '細目漁網',   tier: 2, price: 450, form: 'cord',    g158: { shop: 2, fishy: 0.2 }, desc: '魚蝦蟹 +20%' },
    g_staff:    { name: '登山杖',     tier: 2, price: 600, form: 'staff',   g158: { shop: 3, pw: 4, safe: ['hill'], safeK: 0.5 }, desc: '能力 +4，走山路比較不會受傷' },
    g_glove:    { name: '牛皮厚手套', tier: 2, price: 520, form: 'fist',    g158: { shop: 4, safe: ['hot'], safeK: 0.5 }, desc: '很燙的地方比較不會受傷' },
    g_lantern:  { name: '防風燈籠',   tier: 2, price: 500, form: 'lamp',    g158: { shop: 4, safe: ['wild'], safeK: 0.5 }, desc: '洞裡、荒郊野外比較不會受傷' },
    g_furcoat:  { name: '羊皮襖',     tier: 2, price: 700, form: 'cloth',   g158: { shop: 6, safe: ['cold'], safeK: 0.5 }, desc: '冰天雪地比較不會受傷' },
    // 珍品：只會在採集、祕境搜刮時撿到
    g_legging:  { name: '追風綁腿',   tier: 3, price: 0, form: 'boots',    g158: { drop: 1, pw: 8 }, desc: '能力 +8' },
    g_pouch:    { name: '百寶囊',     tier: 3, price: 0, form: 'pouch',    g158: { drop: 1, gather: 0.15, rare: 1.2 }, desc: '帶回的食材 +15%，少見的食材比較好找' },
    // 珍品：專屬支線的最後一步
    g_rope:     { name: '飛爪繩',     tier: 3, price: 0, unique: true, form: 'cord',    g158: { quest: 'shan', pw: 4, safe: ['hill', 'wild'], safeK: 0.4 }, desc: '能力 +4，山路、荒郊野外比較不會受傷' },
    g_compass:  { name: '海圖羅盤',   tier: 3, price: 0, unique: true, form: 'dial',    g158: { quest: 'hailao', pw: 3, safe: ['sea'], safeK: 0.4 }, desc: '能力 +3，海上比較不會受傷' },
    g_flute:    { name: '鷹笛',       tier: 3, price: 0, unique: true, form: 'feather', g158: { quest: 'moyu', rare: 1.35 }, desc: '少見的食材比較好找' },
    g_pole:     { name: '老扁擔',     tier: 3, price: 0, unique: true, form: 'staff',   g158: { quest: 'aniu', gather: 0.2 }, desc: '帶回的食材 +20%' },
  },
};
for (const k in GATHER158.T) if (!TOOLS[k]) TOOLS[k] = Object.assign({ job: 'gather' }, GATHER158.T[k]);
TOOL_ICON.gather = 'pouch';

const Gather158 = {
  unlocked() { return Story.unlocked('explore'); },
  isG(t) { return !!(TOOLS[t] && TOOLS[t].job === 'gather' && TOOLS[t].g158); },
  owned() { return (typeof G !== 'undefined' && G && G.tools ? G.tools : []).filter(Gather158.isG); },
  // 裝著的（格子數以內）
  on() {
    if (typeof G === 'undefined' || !G || !G.equip || !Array.isArray(G.equip.gather)) return [];
    return G.equip.gather.filter(t => Gather158.isG(t) && G.tools.includes(t)).slice(0, State.slots('gather'));
  },
  fx() {
    const o = { pw: 0, gather: 0, fishy: 0, rare: 1, sta: 1 };
    for (const t of Gather158.on()) {
      const g = TOOLS[t].g158;
      if (g.pw) o.pw += g.pw;
      if (g.gather) o.gather += g.gather;
      if (g.fishy) o.fishy += g.fishy;
      if (g.rare) o.rare *= g.rare;
      if (g.sta) o.sta = Math.min(o.sta, g.sta);
    }
    return o;
  },
  covers(t, locId) { const g = TOOLS[t].g158; return !!(g.safe && g.safe.some(k => (GATHER158.SAFE[k] || []).includes(locId))); },
  protects(locId) { return Gather158.on().some(t => Gather158.covers(t, locId)); },
  // 能力不夠時受傷的機會
  hurtP(id, loc) {
    const pl = Fit.place(id, 'loc:' + loc.id);
    let p = GATHER158.HURT * ((pl && GATHER158.PLACE[pl.kind]) || 1);
    for (const t of Gather158.on()) if (Gather158.covers(t, loc.id)) p *= TOOLS[t].g158.safeK || 0.5;
    return p;
  },
  // 撿到一件（kind：'gather' 外出採集、'search' 祕境搜刮；mul 是搜刮倍率；r 是這一趟夜探）；亂數不管有沒有東西可以給都擲一次
  drop(kind, mul, r) {
    const p = (GATHER158.DROP[kind] || 0) * (Number.isFinite(mul) ? Math.max(0, Math.min(1, mul)) : 1);
    if (!(Math.random() < p) || !Gather158.unlocked()) return '';
    const pool = [];
    for (const t in TOOLS) {
      const g = TOOLS[t].g158;
      if (!g || g.quest || TOOLS[t].job !== 'gather' || G.tools.includes(t)) continue;
      pool.push(t); if (g.drop) pool.push(t);
    }
    if (!pool.length) return '';
    const t = U.pick(pool);
    if (!State.gainTool(t)) return '';
    if (r && r.gain && Array.isArray(r.gain.tools)) r.gain.tools.push(t);
    return `採集道具「${TOOLS[t].name}」`;
  },
  icon(t, n) { return iconImg('tool:' + t, n || 24); },
  // 外出頁的地點卡：有裝道具護著這裡
  locTag(locId) { return Gather158.protects(locId) ? '<i class="gt158-tag">有道具護著</i>' : ''; },
  // 外出頁上方：採集道具的格子
  //   v160（作者 2026-12-20）：跟其他職業道具一樣，點格子再挑要裝哪一件（pick）；手上的道具不再整排列在下面，格子下面那行說明也拿掉
  panelHTML() {
    if (!Gather158.unlocked()) return '';
    const n = State.slots('gather'), on = Gather158.on();
    const slots = Array.from({ length: n }, (_, i) => {
      const t = on[i];
      if (!t) return `<button class="gt158-slot pick" data-act="gt160Pick" data-i="${i}" title="點一下挑選要帶的採集道具">＋ 空格</button>`;
      const d = TOOLS[t];
      return `<button class="gt158-slot full tb${Tier.tool(t)}" data-act="gt160Pick" data-i="${i}" title="${U.esc(d.desc)}">${Gather158.icon(t, 24)}<span><b>${d.name}</b><small>${d.desc}</small></span><i>更換</i></button>`;
    }).join('');
    return `<div class="gt158"><h3>採集道具 <small>${on.length}/${n} 格</small></h3>
      <div class="gt158-slots n${n}">${slots}</div></div>`;   // v162：格子數（n1～n4）決定一排幾格，排得整齊
  },
  // 點格子：挑一件裝進第 i 格（格子裡已經有東西就換掉）
  pick(i) {
    const on = Gather158.on(), cur = on[i] || null, own = Gather158.owned();
    const rows = own.map(t => {
      const d = TOOLS[t], at = on.indexOf(t);
      const btn = t === cur ? `<button class="btn sm" data-act="gt158Off" data-t="${t}">卸下</button>`
        : at >= 0 ? `<button class="btn sm" data-act="gt160Put" data-t="${t}" data-i="${i}" ${UI.why(`已經裝在第 ${at + 1} 格了`)}>第 ${at + 1} 格</button>`
        : `<button class="btn sm" data-act="gt160Put" data-t="${t}" data-i="${i}">${cur ? '換上' : '裝上'}</button>`;
      return `<div class="shop-item ${at >= 0 ? 'using' : ''}">${Gather158.icon(t, 28)}<div><b>${d.name}</b>${Tier.toolBadge(t)}<small>${d.desc}</small></div>${btn}</div>`;
    }).join('');
    UI.modal(`<h2>採集道具・第 ${i + 1} 格</h2><div class="shop-list">${rows || '<p class="hint">還沒有採集道具。市集和行商買得到。</p>'}</div>`, [{ text: '返回' }], { wide: true });
  },
  // 把 t 放進第 i 格：原本那格的換下來
  put(t, i) {
    if (!Gather158.isG(t) || !G.tools.includes(t)) return false;
    const on = Gather158.on(), cur = on[i];
    if (on.includes(t)) return false;
    if (cur) { G.equip.gather = on.map(x => (x === cur ? t : x)); return true; }
    return State.equip(t);
  },
  // 市集的採集用品攤：v160（作者 2026-12-20）只賣凡品，良品改由行商帶來（merchantPick）
  item(t) {
    const d = TOOLS[t];
    return `<div class="shop-item">${Gather158.icon(t, 28)}<div><b>採集・${d.name}</b>${Tier.toolBadge(t)}<small>${d.desc}</small></div><button class="btn sm" data-act="buyTool" data-id="${t}" ${UI.lack({ money: d.price })}>${U.n(d.price)} 文</button></div>`;
  },
  forSale(tier) { const m = State.month(); return Object.keys(TOOLS).filter(t => Gather158.isG(t) && TOOLS[t].g158.shop && (TOOLS[t].tier || 1) === tier && m >= TOOLS[t].g158.shop && !G.tools.includes(t)); },
  shopHTML() {
    if (!Gather158.unlocked()) return '';
    const L = Gather158.forSale(1);
    if (!L.length) return '';
    return `<h3 title="裝在「外出」頁，派出去採集的人都會帶著">採集道具</h3><div class="shop-list">${L.map(Gather158.item).join('')}</div>`;
  },
  // v160：行商這一次帶來的良品採集道具（state.js 的 rollMarket 呼叫，存在 G.market.gt160）：一到兩件，照月份擺出來的才會帶
  merchantPick() {
    if (!Gather158.unlocked()) return [];
    return U.shuffle(Gather158.forSale(2)).slice(0, Math.random() < 0.5 ? 1 : 2);
  },
  merchantHTML(m) { return ((m && m.gt160) || []).filter(t => Gather158.isG(t) && !G.tools.includes(t)).map(Gather158.item).join(''); },
};
if (typeof window !== 'undefined') window.Gather158 = Gather158;

// 裝上、卸下；v160：點格子挑選（gt160Pick）、挑好放進那一格（gt160Put）
UI.onAct(['gt158On', 'gt158Off', 'gt160Pick', 'gt160Put'], function (a, ds, el, next) {
  if (a === 'gt160Pick') { Gather158.pick(+ds.i || 0); return; }
  const t = ds.t; if (!Gather158.isG(t)) return next();
  if (a === 'gt160Put') { if (!Gather158.put(t, +ds.i || 0)) UI.toast('裝不上去', 'bad'); UI.closeModal(); }
  else if (a === 'gt158On') { if (!State.equip(t)) UI.toast('格子滿了，先卸下一件', 'bad'); }
  else { State.unequip(t); UI.closeModal(); }
  UI.renderTabBody();
}, 'v158gather');

// 專屬支線的最後一步多給一件採集道具（等全部載入完，支線資料不會再被換掉）
Boot.onLoad(() => {
  for (const id in GATHER158.QUEST) {
    const q = MATE_QUESTS[id], t = GATHER158.QUEST[id];
    if (!q || !q.steps || !q.steps.length || !TOOLS[t]) continue;
    const last = q.steps[q.steps.length - 1];
    last.reward = last.reward || {};
    if (!last.reward.tool) last.reward.tool = t;
  }
});

;
// ===== [v160duo] 兩個人同台表演：雙人的招牌、一起的動作、一搭一唱 =====
// 用途：作者 2026-12-20「2 級以上的台子最多站兩名表演者，組合有不同的效果與動作，能力不是疊加而是特殊組合」
//  ・一座表演台站幾個人在 stage.js（Stage.cap：台子 2 級起兩個人；Stage.fix：站不下的人換到另一層）
//  ・同一層兩個人同台：stage.js 的 Sim.init 把兩人的耐心、滿意、小費取比較好的那一位（不相加），兩人一起謝幕；
//    inn-01 的 v25party 不用各自的招牌（SHOW_TRAIT），換成這裡的雙人招牌（DUO160，照 ORDER 排的兩人 id 用「+」接起來）
//  ・招牌的效果：bill 菜錢、tip 小費、calm 耐心、sat 那一層客人的滿意、rich 闊客上門、lodge 住客心情、stay 想留宿的客人
//  ・動作：兩人各自的道具照舊（SHOW_ANIM），再畫兩人之間的效果（fx：ribbon 綵帶、bowl 拋碗、notes 音符、wave 浪花、petal 花瓣、glow 光暈）
//  ・台詞：營業時偶爾一搭一唱（say 每組兩句，前一句是 ORDER 排前面的人說），間隔照 WORK147 的規矩；沒有畫面時不說
const Duo160 = (function () {
  const ORDER = ['ruyan', 'hongxiao', 'xiaoqi', 'guqu', 'haire'];
  const DUO160 = {
    'ruyan+hongxiao': { name: '說到哪，舞到哪', act: '說書・伴舞', desc: '說到打鬥的地方，紅裙就轉起來：菜錢 +6%、小費 +10%', bill: 0.06, tip: 0.10, fx: [['ribbon', '#e04858']],
      say: [['話說那位大俠拔劍一轉——紅綃姑娘，請！', '轉就轉。看好了，這一劍我要轉三圈！'], ['各位客官，這一段打得精不精彩？', '精彩的是我這雙腳，說書的只負責喊。']] },
    'ruyan+xiaoqi': { name: '說唱帶把戲', act: '說書・雜耍', desc: '說一段、耍一段，客人笑得忘了催菜：菜錢 +5%、耐心 +10%', bill: 0.05, calm: 0.10, fx: [['bowl', '#f4f0e8']],
      say: [['那妖怪一口氣吐出三團火——', '三團是吧？來，三個碗一起上去！'], ['小七，這一段不是說好要摔一個碗嗎？', '如煙姊饒命，碗摔了是要扣工錢的！']] },
    'ruyan+guqu': { name: '彈詞', act: '琵琶說書', desc: '琵琶配說書，像大城裡的書場：菜錢 +6%，闊客常來', bill: 0.06, rich: 0.2, fx: [['notes', '#ffe890']],
      say: [['顧先生，這一段要彈得急一點。', '好。這樣的快慢，夠不夠他們打？'], ['欲知後事如何——', '……且聽下一曲。']] },
    'ruyan+haire': { name: '海上奇譚', act: '說書・漁歌', desc: '說海上的故事，配一段漁歌：菜錢 +5%，想留宿的客人變多', bill: 0.05, stay: 0.10, fx: [['wave', '#7ac0f0']],
      say: [['那一夜，海上起了大浪，船上的人只看得見一盞燈——', '那盞燈是我點的。'], ['海若姑娘，這一段是真的嗎？', '一半是真的，另一半是柳姑娘編的。']] },
    'hongxiao+xiaoqi': { name: '班子重開鑼', act: '舞・雜耍', desc: '戲班雖然散了，兩個人還是一起演：小費 +12%、耐心 +8%、客人更滿意', tip: 0.12, calm: 0.08, sat: 3, fx: [['bowl', '#f4f0e8'], ['petal', '#f06878']],
      say: [['小七，拍子跟上！', '跟上了！紅綃姊轉一圈，我就疊一個碗！'], ['以前在戲班子裡，我們也是這樣一搭一唱的。', '班子早就散了，把戲我們可沒忘。各位，叫聲好吧！']] },
    'hongxiao+guqu': { name: '霓裳羽衣', act: '琵琶伴舞', desc: '琵琶彈得越快，紅裙就轉得越快：小費 +12%，闊客常來', tip: 0.12, rich: 0.15, fx: [['petal', '#f06878'], ['notes', '#9ad8ff']],
      say: [['彈快一點，我還沒有轉夠。', '再快的話，琵琶弦就要斷第二根了。'], ['這一曲叫什麼？', '還沒有取名，等紅綃姑娘跳完再取。']] },
    'hongxiao+haire': { name: '浪裡紅裙', act: '漁歌伴舞', desc: '收網的歌配上紅裙：小費 +12%，住客心情變好', tip: 0.12, lodge: 3, fx: [['wave', '#7ac0f0'], ['ribbon', '#e04858']],
      say: [['海若，唱一首可以跳舞的。', '那就唱收網的歌。網收得快，腳步也要快。'], ['漁歌也能跳舞？', '能。船上的人收完網，就是這樣跳的。']] },
    'xiaoqi+guqu': { name: '碗碗合拍', act: '琵琶・頂碗', desc: '一個碗一個音：耐心 +12%，闊客常來', calm: 0.12, rich: 0.12, fx: [['bowl', '#f4f0e8'], ['notes', '#ffe890']],
      say: [['顧先生，彈慢一點，碗要掉了！', '不能再慢了，這一段就是這個拍子。'], ['一個碗一個音，各位聽得出來嗎？', '嗯，第三個碗的音很準。']] },
    'xiaoqi+haire': { name: '漁燈雜耍', act: '漁歌・拋碗', desc: '漁燈照著飛起來的碗：耐心 +10%，住客心情變好', calm: 0.10, lodge: 3, fx: [['glow', '#ffd070'], ['bowl', '#f4f0e8']],
      say: [['海若姊，漁燈借我拋一下？', '不行。燈一熄掉，出海的人就回不了岸了。'], ['我把碗疊得跟燈塔一樣高，厲不厲害？', '厲害。不過燈塔不會這樣晃。']] },
    'guqu+haire': { name: '琴歌相和', act: '琵琶・漁歌', desc: '天上的琴配海上的歌：客人更滿意、住客心情變好，闊客常來', sat: 4, lodge: 4, rich: 0.1, fx: [['glow', '#bfe8ff'], ['notes', '#9ad8ff'], ['wave', '#7ac0f0']],
      say: [['海若姑娘，這一段由妳起頭。', '好。浪聲先來，琵琶再跟上。'], ['我在天上沒有聽過這樣的歌。', '海上也聽不到這樣的琴聲。各位慢慢吃。']] },
  };
  const BASIC = { name: '雙人同台', act: '同台', desc: '兩個人輪流上場：耐心 +5%、客人更滿意', calm: 0.05, sat: 2, fx: [['glow', '#ffe890']], say: [] };
  const rank = (id) => { const i = ORDER.indexOf(id); return i < 0 ? 99 : i; };
  const key = (a, b) => (rank(a) <= rank(b) ? [a, b] : [b, a]).join('+');
  const of = (a, b) => DUO160[key(a, b)] || BASIC;
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const note = (g, x, y, c) => { px(g, x, y, 1, 3, c); px(g, x - 1, y + 2, 2, 2, c); px(g, x + 1, y, 1, 1, c); };
  // 兩人之間的效果（a 左、b 右，t 秒）
  const FX = {
    ribbon(g, a, b, t, c) {
      const n = 14;
      for (let i = 0; i <= n; i++) { const u = i / n; px(g, a.x + (b.x - a.x) * u, a.y - 15 - Math.sin(Math.PI * u) * 5 + Math.sin(t * 3 + i * 0.6) * 1.5, 1, 1, i % 3 ? c : '#ffd0d8'); }
    },
    bowl(g, a, b, t, c) {
      for (let k = 0; k < 2; k++) {
        const q = (t * 0.55 + k) % 2, u = q < 1 ? q : 2 - q;
        const x = a.x + (b.x - a.x) * u, y = a.y - 22 - Math.sin(Math.PI * u) * 10;
        px(g, x - 1, y, 3, 1, c); px(g, x, y + 1, 1, 1, '#b0c8e0');
      }
    },
    notes(g, a, b, t, c) {
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.4 + i / 3) % 1;
        g.globalAlpha = 1 - q * 0.8; note(g, b.x + (a.x - b.x) * q, a.y - 18 - Math.sin(Math.PI * q) * 6, i === 1 ? '#ffffff' : c);
      }
      g.globalAlpha = 1;
    },
    wave(g, a, b, t, c) {
      g.globalAlpha = 0.7;
      for (let x = a.x - 6; x <= b.x + 6; x++) px(g, x, a.y + 1 + Math.round(Math.sin(t * 2.4 + x * 0.5)), 1, 1, (x & 3) ? c : '#e8f6ff');
      g.globalAlpha = 1;
    },
    petal(g, a, b, t, c) {
      const mx = (a.x + b.x) / 2, my = a.y - 16;
      for (let i = 0; i < 6; i++) { const q = t * 1.1 + i * Math.PI / 3; px(g, mx + Math.cos(q) * 10, my + Math.sin(q) * 4 + ((t * 6 + i * 3) % 6) - 3, 1, 1, i % 2 ? c : '#ffd0d8'); }
    },
    glow(g, a, b, t, c) {
      g.globalAlpha = 1; Entry201.pool(g, (a.x + b.x) / 2, a.y - 8, (b.x - a.x) / 2 + 12, 12, c, c, 0.2 + 0.1 * Math.sin(t * 2));
    },
  };
  return {
    DUO160, ORDER, key, of,
    // 營業開始：同台那一層加上雙人的招牌（inn-01 的 v25party 呼叫）
    apply(S) {
      S.duo160 = null;
      for (const w of S.perfs || []) {
        if (!w.duoL) continue;
        const p = S.perfs.find((x) => x.id === w.duo); if (!p) continue;
        const D = of(w.id, p.id), up = w.x >= SCENE.F2, n = up ? 2 : 1;
        const fat = ((w.fat == null ? 1 : w.fat) + (p.fat == null ? 1 : p.fat)) / 2, k = DecorLv.perf() * fat;
        w.trait = p.trait = D;
        if (D.bill) S['showBill' + n] += D.bill * k;
        if (D.tip) S['perfTip' + n] += D.tip * k;
        if (D.sat) S['perfSat' + n] += D.sat * k;
        if (D.calm) S['calm' + n] = Math.min(SHOW.cap + 0.1, S['calm' + n] + D.calm * k);
        if (D.rich && S.dec) S.dec.rich = (S.dec.rich || 0) + D.rich * k;
        if (D.stay && S.dec) S.dec.lodge = (S.dec.lodge || 0) + D.stay * k;
        if (D.lodge) for (const l of G.lodgers) l.sat = U.clamp(l.sat + D.lodge * k, 0, 100);
        const [a, b] = key(w.id, p.id).split('+');
        S.log(`🎭 ${State.name(a)}、${State.name(b)}・${D.act}——「${D.name}」`, 'sys');
      }
    },
    // 畫兩人之間的效果（inn-01 的 v25party 在左邊那位畫完時呼叫）
    draw(S, g, e) {
      const p = (S.perfs || []).find((x) => x.id === e.duo); if (!p) return;
      const a = e.x <= p.x ? e : p, b = a === e ? p : e, t = Show157.clock({ phase: e.phase0 || 0 });   // v161：用現實的秒數（原本的 phase 照遊戲分鐘跑，快得像在抖）
      for (const [k, c] of of(e.id, p.id).fx || []) if (FX[k]) FX[k](g, a, b, t, c);
      g.globalAlpha = 1;
    },
    // 一搭一唱：w 想說話時，換成兩人的一組台詞（前一句先說，過一會兒另一位接話）
    say(S, w) {
      if (!S || !S.speechOn || !w || S.duo160) return false;
      const p = (S.perfs || []).find((x) => x.id === w.duo);
      const D = p && of(w.id, p.id);
      if (!D || !D.say || !D.say.length) return Work147.say(S, w, 'show');
      const t = S.t || 0;
      if (t - (S.say147 ?? -99) < WORK147.GAP_ALL || t - (w.say147 ?? -99) < WORK147.GAP_ONE) return false;
      if (Math.random() > WORK147.P_SAY) return false;
      const [l0, l1] = U.pick(D.say), first = key(w.id, p.id).split('+')[0];
      const wa = first === w.id ? w : p, wb = wa === w ? p : w;
      S.say147 = t; wa.say147 = t; wb.say147 = t + 2.4;
      S.speak(wa, [l0], { pri: 0 });
      Job150.cue(wa, 'say');
      S.duo160 = { t: t + 2.4, w: wb, text: l1 };
      return true;
    },
    // 接話（stage.js 的 Sim.step 每一格呼叫）
    tick(S) {
      const d = S.duo160; if (!d || (S.t || 0) < d.t) return;
      S.duo160 = null;
      S.speak(d.w, [d.text], { pri: 0 });
      Job150.cue(d.w, 'say');
    },
    // 夥計頁表演提示：現在同台的組合
    hintHTML() {
      if (!Stage.on()) return '';
      const out = [];
      for (const fl of [1, 2]) {
        const ids = Stage.perfs().filter((id) => Stage.flOf(id) === fl);
        if (ids.length < 2 || Stage.cap() < 2) continue;
        const D = of(ids[0], ids[1]), [a, b] = key(ids[0], ids[1]).split('+');
        out.push(`<span class="show-trait on duo160"><b>${U.esc(State.name(a))}＋${U.esc(State.name(b))}・${D.act}</b>「${D.name}」<small>${D.desc}</small></span>`);
      }
      return out.join('');
    },
  };
})();
if (typeof window !== 'undefined') window.Duo160 = Duo160;

// ===== [v162guest] 客人看表演的反應、各身分多幾句話、氣走客人隔天街坊傳閒話 =====
// 用途：2026-12-20 作者「客人的對話氣泡中也新增看表演的各種反應，並繼續新增各種身分不同的內容」「如果客人流失，會有一些不良影響，但要夠平衡」
//  ・等菜或吃飯的客人，這一層的表演台上有人時，偶爾說一句看表演的話（每桌最多一次，閒聊的優先順序）。
//    說什麼照台上是誰（SHOW162.by）、客人是什麼身分（SHOW162.type）、兩者的特別搭配（SHOW162.combo），兩個人同台另有幾句（SHOW162.duo）。
//    stage.js 的 Sim.step 呼叫 Show162.tick；女客人照樣經過 Guest104.fit 濾掉「老夫」這類話
//  ・GUEST_LINES162：十七種客人各多幾句閒聊、排隊、普通評價、住店的話，併進 GUEST_LINES_BY_TYPE
//  ・Word162：一天裡排隊走、等菜走、沒有想吃的菜走掉的客人超過兩桌，隔天上門的客人少一些（第三桌起每桌 1.5%，最多 10%，只有隔天一天）。
//    sim.js 打烊時 Word162.record，state.js 的 estimateParties 乘上去；打烊結算和隔天的開店提示各說一句。原本扣名聲的規矩不變
const SHOW162 = {
  rate: 0.02,
  by: {
    ruyan: ['後來呢？那到底是誰的眼睛？', '這段我聽過了。你看，雞皮疙瘩還是起來了。', '我聽得太入神，菜涼了都不知道。', '她說是客棧的人親眼看見的，真的假的？', '醒木一拍，我嚇得筷子都掉了。'],
    hongxiao: ['好！再轉一圈！', '裙子這麼一轉，我眼都花了。', '這支舞太好看了，連跑堂的都忘了上菜。', '我叫好叫得太小聲，被她瞪了一眼。', '腳步快成那樣，怎麼一步都沒亂？'],
    xiaoqi: ['五個碗！還真疊上去了！', '別掉、別掉……好！', '飛刀那一下，我差點鑽到桌子底下。', '那盤子轉得比我家的磨盤還穩。', '小兄弟好身手，賞！'],
    guqu: ['聽著這曲子，我連催菜都忘了。', '糟糕，我拿筷子敲碗，被他聽見了。', '彈得真好，我都不敢大聲嚼了。', '這一段是在下雨吧？', '這首曲子叫什麼？我回去也想學。'],
    haire: ['一聽就是海邊的歌，有風有浪的。', '我家鄉也有人唱這種歌……', '她一開口，整間店都不吵了。', '唉，我多久沒回家了？', '這歌聲聽起來，比井水還乾淨。'],
  },
  any: ['好！', '吃個飯還有表演看，賺到了。', '邊吃邊看，這頓飯吃得真過癮。'],
  duo: ['兩個人一起上台，今天來對了！', '一搭一唱的，比戲班子還熱鬧。', '這兩位是同一個師父教的吧？默契真好。'],
  type: {
    farmer: ['俺砍了一天的柴，看到這個就不累了！', '好看！比村裡廟會還好看！'],
    kid: ['哇！再一次！再一次！', '娘，我長大也要上台！'],
    scholar: ['這一幕一定要寫下來。誰有筆可以借我？', '有飯有戲，風雅，風雅。'],
    wanderer: ['好！這一手江湖上也少見。', '喝酒配戲，痛快！'],
    taoist: ['這位的氣息很穩，應該練過吐納。', '罪過罪過，看得太入神，貧道念到哪一句了？'],
    merchant: ['付一頓飯的錢還能看戲，划算！', '這要是到京城去演，一場能收多少錢啊？'],
    lady: ['好美呀，回去要說給姊妹們聽。', '早知道有表演，我就坐前頭了。'],
    official: ['嗯，衙門裡擺宴也沒這麼熱鬧。', '剛才誰在叫本官？看得太入神，沒聽見。'],
    critic: ['吃飯還配表演，這家店懂得待客。', '戲好看，菜也好吃，今天要多寫幾行。'],
    immortal: ['人間的熱鬧啊，看幾回都不膩。', '這種表演，我幾百年前就看過了。'],
    traveler: ['走了一整天的路，總算有好看的了。', '一路住過來，就這間店有戲看。'],
    escort: ['走鏢到處跑，還是第一次邊吃飯邊看戲。', '好！比看鏢局的兄弟划拳精彩多了。'],
    elder: ['好、好，年輕人真有精神。', '我年輕的時候，也最愛擠到前面看。'],
    artist: ['同行啊！這一手練了不少年吧。', '我們班子要是有這種台柱，就不愁吃飯了。'],
    soldier: ['營裡哪有這種表演可以看。', '看完這段再回營。晚一點點……沒關係吧？'],
    doctor: ['看看表演笑一笑，比我開的藥還有用。', '你看那一桌，看著表演，氣色都變好了。'],
    yao: ['人間的人吃飯的時候會跳舞？', '好厲害！山上沒有這個！'],
  },
  combo: {
    'artist+xiaoqi': ['這頂碗的功夫，比我們班子的還穩。'],
    'artist+hongxiao': ['這個轉圈，我練三年也學不會。'],
    'kid+xiaoqi': ['我回家也要用碗試試看！……娘會不會打我？'],
    'scholar+guqu': ['這琵琶，比書上寫的還好聽。'],
    'scholar+ruyan': ['這段比我枕頭底下那本傳奇還精彩。'],
    'wanderer+ruyan': ['這段江湖事說得好真，她自己走過江湖吧？'],
    'soldier+ruyan': ['說到打妖怪那段，我差點把碗摔出去。'],
    'lady+hongxiao': ['那條紅裙真好看，不知道是在哪裡做的。'],
    'elder+haire': ['這首歌……我老伴以前也會唱。'],
    'traveler+haire': ['聽了這首歌，想早點趕回家。'],
    'yao+haire': ['這首歌我在山上好像也聽過。'],
    'critic+guqu': ['這曲子配這道菜，剛剛好。'],
  },
};
const Show162 = {
  // 每一格看一次：等菜、吃飯的客人，這一層台上有人，就有機會說一句（一格最多一桌）
  tick(S, dt) {
    if (!S.speechOn || !S.perfs || !S.perfs.length) return;
    for (const p of S.parties) {
      if (p.show162 || (p.state !== 'waitFood' && p.state !== 'eating')) continue;
      if (Math.random() > dt * SHOW162.rate) continue;
      const on = S.perfs.filter((w) => (w.x >= SCENE.F2) === !!p.upstairs);
      if (!on.length) continue;
      p.show162 = true;
      S.speak(U.pick(p.members), Show162.lines(p.type, on), { pri: 0 });
      return;
    }
  },
  lines(type, on) {
    const id = U.pick(on).id, r = Math.random(), C = SHOW162.combo[type + '+' + id], T = SHOW162.type[type];
    if (C && r < 0.35) return C;
    if (on.length >= 2 && r < 0.5) return SHOW162.duo;
    if (T && r < 0.75) return T;
    return SHOW162.by[id] || SHOW162.any;
  },
};
const GUEST_LINES162 = {
  farmer: { chatter: ['等一下還要上山，再來一碗。', '今年雨水多，山上的菇長得好。'], queueWait: ['排隊比砍柴還累。'], star3: ['能吃飽就好。'], noMenu: ['這些菜……俺吃不起。'] },
  kid: { chatter: ['我昨天抓到一隻蟋蟀！', '隔壁的阿花說這裡的點心最好吃。'], queueWait: ['我腳好痠……'], star3: ['還好啦。'], noMenu: ['都沒有甜的……'] },
  scholar: { chatter: ['這裡的燈很亮，晚上看書可以省下油錢。', '同窗說考前要吃頓好的，討個好兆頭。'], queueWait: ['趁排隊的時候，再背兩句。'], star3: ['還算可以。'], checkin: ['給我一間有桌子的房間，晚上要讀書。'] },
  wanderer: { chatter: ['刀剛磨好，順便來吃頓飯。', '上個月在北邊遇到一頭大熊，差點回不來。'], queueWait: ['要排隊？好吧，到別人的店就照別人的規矩。'], star3: ['能下肚就行。'], full: ['沒位子？那改天再來。'] },
  taoist: { chatter: ['這碗湯的火候剛好。', '師父說下山要多看看人間，貧道正在看。'], queueWait: ['排隊也是修心。'], star3: ['味道淡了一點。也好，對修行有幫助。'], down: ['早課做完了，下樓吃點東西。'] },
  merchant: { chatter: ['這條街的鋪子，租金怕是要漲了。', '南邊的絲綢今年賣得好。'], queueWait: ['排這麼久，我都少談一筆生意了。'], star3: ['這個價錢，也只能吃到這樣了。'], checkin: ['給我一間能鎖門的房，我身上帶著貨。'] },
  lady: { chatter: ['這家店的窗子真大，看得到街上呢。', '下個月表姊出嫁，我還沒想好送什麼。'], queueWait: ['站久了，鞋子有點磨腳……'], star3: ['還可以吧。'], full: ['人好多呀，下次早點來。'] },
  official: { chatter: ['最近的稅收……算了，吃飯不談公事。', '京城的菜貴，分量又少。'], queueWait: ['本官也要排隊？……好吧，跟百姓一樣排。'], star3: ['還行。'], checkin: ['要一間上房，別讓人打擾。'] },
  critic: { chatter: ['這道菜的刀工很講究。', '鹽放得剛剛好，再多一點就鹹了。'], queueWait: ['這麼多人排隊，應該不會難吃到哪裡去。'], star3: ['不好不壞，寫兩行就夠了。'] },
  immortal: { chatter: ['山上的茶喝起來太清淡，還是這裡的香。', '上次來的時候，這條街上還沒這麼多人。'], queueWait: ['等一下沒關係，我最不缺的就是時間。'], star3: ['人間的菜，能做到這樣已經不錯了。'] },
  traveler: { chatter: ['這張地圖是誰畫的？害我多走了半天。', '前面那座橋修好了沒有？'], queueWait: ['走了一天的路，再站一會兒……'], star3: ['填飽肚子就行。'], back: ['外頭風好大，回來喝口熱茶。'] },
  escort: { chatter: ['鏢局的規矩，喝酒不過三碗。', '這趟的貨主很大方，回去兄弟們都有紅包。'], star3: ['能吃就行，走鏢的不挑。'], full: ['沒位子了？兄弟們，換一家。'] },
  elder: { chatter: ['孫子明年就要上學堂了。', '這條街以前有家豆花攤，不知道還在不在。'], queueWait: ['站久了，我這個腰受不了……'], star3: ['還好，還好。'], down: ['人老了，天沒亮就醒了。'] },
  artist: { chatter: ['剛剛在鎮口，有個小孩給了我一顆糖。', '下一站去哪裡賣藝，還沒想好。'], queueWait: ['這麼多人排隊，我翻個跟斗，賞錢說不定比飯錢多。'], star3: ['還行，能填肚子。'] },
  soldier: { chatter: ['家裡寄信來了，說今年收成不錯。', '營裡的兄弟要是知道我吃得這麼好，會眼紅的。'], queueWait: ['排隊比站崗還累。'], star3: ['夠飽就行。'] },
  doctor: { chatter: ['吃飯要細嚼慢嚥，對胃好。', '這幾天看了十幾個病人，都是吃壞肚子的。'], queueWait: ['站站也好，飯前鬆鬆筋骨。'], star3: ['是清淡了一點，不過對身體好。'] },
  yao: { chatter: ['這個叫「碗」……那個叫「筷子」。我記住了。', '人間的人吃飯都要講話嗎？'], queueWait: ['你們人間連吃飯都要排隊嗎？'], star3: ['還可以吧？我也不太懂。'], checkin: ['我要一間……有窗子的房，能看到山的那種。'] },
};
for (const k in GUEST_LINES162) {
  const T = GUEST_LINES_BY_TYPE[k] || (GUEST_LINES_BY_TYPE[k] = {});
  for (const key in GUEST_LINES162[k]) T[key] = (T[key] || []).concat(GUEST_LINES162[k][key]);
}
const Word162 = {
  K: { free: 2, per: 0.015, max: 0.10 },
  // 打烊時記下今天沒吃到就走的客人（客滿掉頭、打烊時還在排的不算）
  record(s) {
    const n = (s.lostQ || 0) + (s.lostF || 0) + (s.lostM || 0) + (s.lostS || 0), K = Word162.K;
    const cut = Math.min(K.max, Math.max(0, n - K.free) * K.per);
    G.word162 = cut > 0 ? { d: G.day + 1, n, cut } : null;
    s.word162 = cut;
  },
  // 今天上門的客人少幾成（只有隔天那一天）
  cut() { const w = G.word162; return w && w.d === G.day && Number.isFinite(w.cut) ? w.cut : 0; },
  n() { return Word162.cut() ? G.word162.n : 0; },
};
if (typeof window !== 'undefined') { window.Show162 = Show162; window.Word162 = Word162; }

// ===== [v163dish] 洗碗：碗盤有數量，用過的要洗，雜役優先洗，沒有雜役時掌勺、跑堂有空就去洗 =====
// 用途：2026-12-20 作者「雜役新增洗碗工作，如果沒有雜役，沒有工作時，廚師、跑堂會去洗。如果有雜役雜役優先」「洗碗台新增 3 級的升級裝潢，可以加快洗碗速度」
//  ・每天開店時店裡有一定數量的乾淨碗盤（座位數 ×2 再加 6，DISH163.per／base）。掌勺開始做一道菜就拿一個（重做的菜用原本那個）；
//    菜端上桌，碗盤跟著那張桌子；桌子收好以後，碗盤進洗碗台的待洗堆（二樓的桌子要等吊籃送下來）。客人沒吃完就走、菜做好沒人要的，碗盤也進待洗堆（Dish163.tick 每一格對一次帳）
//  ・乾淨的碗盤用完時，掌勺做不了新的菜（sim.js findWork 先問 Dish163.ok）
//  ・誰去洗：雜役先洗（乾淨的少於四分之一時比擦桌優先，否則擦完桌子就洗）；沒有雜役時，掌勺、跑堂沒事做就去洗；
//    有雜役但乾淨的碗盤已經用完、又沒人在洗時，掌勺、跑堂也會先去幫忙。一次只有一個人站在洗碗台前
//  ・洗多快：雜役一個碗盤 0.8 分鐘、其他人 1.3 分鐘，再看體魄、體力、雜役的道具（清掃加成）和洗碗台的等級（data.js DECORS 的 sink，+30%／+60%／+100%）
//  ・跑堂端菜摔破、收桌摔破，碗盤就少一個（當天）
//  ・畫面：洗碗台在廚房右下角（art-08 的 drawSink163），待洗的碗盤疊在左邊、洗好的疊在右邊；洗碗的人做 k_wash163 的動作
//  ・打烊結算「店裡」多一行洗碗（ui.js showSummary）
const DISH163 = {
  per: 2, base: 6,
  t: { cleaner: 0.8, other: 1.3 },
  batch: { cleaner: 6, other: 4 },
  low: 0.25,
  pos: { x: 289, y: 163 },
};
const Dish163 = {
  off: false,   // 測試用：true 就跟以前一樣不用洗碗
  init(S) {
    const seats = S.tables.reduce((a, t) => a + t.seats, 0), cap = seats * DISH163.per + DISH163.base;
    S.dish = { cap, clean: cap, dirty: 0, up: 0, washer: null, short: 0, shortT: -999, washed: 0, byCleaner: 0, broken: 0, min: cap, waitT: 0, washT: 0 };
    for (const t of S.tables) t.dish163 = 0;
    S.stats.dish163 = S.dish;
  },
  on(S) { return !Dish163.off && !!(S && S.dish); },
  sinkMul() { const d = DecorLv.cur('sink'); return 1 + ((d && d.wash) || 0); },
  // 現在能不能開始做菜：有乾淨的碗盤，或排隊的單裡有重做的菜（已經拿過碗盤了）
  ok(S) { return !Dish163.on(S) || S.dish.clean > 0 || S.kq.some((o) => o.dish163); },
  // startCooking 挑好單以後：沒有碗盤可拿時，改做一道已經拿過碗盤的
  pick(S, idx) {
    if (!Dish163.on(S) || S.dish.clean > 0 || S.kq[idx].dish163) return idx;
    const j = S.kq.findIndex((o) => o.dish163);
    return j >= 0 ? j : idx;
  },
  take(S, o) { if (Dish163.on(S) && !o.dish163 && S.dish.clean > 0) { S.dish.clean--; o.dish163 = 1; } },
  // 菜端上桌：碗盤跟著桌子
  served(S, o) { const t = o.party && o.party.table; if (Dish163.on(S) && o.dish163 && t) { t.dish163 = (t.dish163 || 0) + 1; o.dish163 = 0; } },
  // 摔破了：這個碗盤今天沒了
  broke(S, o) { if (Dish163.on(S) && o.dish163) { o.dish163 = 0; S.dish.cap = Math.max(0, S.dish.cap - 1); S.dish.broken++; } },
  breakOne(S, t) { if (Dish163.on(S) && t && t.dish163 > 0) { t.dish163--; S.dish.cap = Math.max(0, S.dish.cap - 1); S.dish.broken++; } },
  // 桌子收好（或客人氣走、桌子直接空出來）：碗盤進待洗堆；二樓有吊籃時先放著，等吊籃送下來
  //   gone：客人氣走的那一桌沒有人去收，不會有空盤放進吊籃，所以直接算進待洗堆（不然碗盤會一直留在樓上）
  fromTable(S, t, gone) {
    if (!Dish163.on(S) || !t || !t.dish163) return;
    const n = t.dish163; t.dish163 = 0;
    if (!gone && S.lift && t.x >= SCENE.F2) S.dish.up += n; else S.dish.dirty += n;
  },
  liftDown(S) { if (Dish163.on(S) && S.dish.up) { S.dish.dirty += S.dish.up; S.dish.up = 0; } },
  // 每一格對一次帳：找不到的碗盤（客人走了、做好沒人要的菜）都算進待洗堆
  tick(S, dt) {
    if (!Dish163.on(S)) return;
    const D = S.dish, wt = D.washer && D.washer.task;
    let use = D.up + (wt && wt.type === 'wash' ? wt.n : 0);
    for (const t of S.tables) use += t.dish163 || 0;
    for (const p of S.parties) for (const o of p.orders || []) use += o.dish163 || 0;
    const lost = D.cap - D.clean - D.dirty - use;
    if (lost > 0) D.dirty += lost; else if (lost < 0) D.clean = Math.max(0, D.clean + lost);
    if (D.washer && (!wt || wt.type !== 'wash')) D.washer = null;
    if (D.clean < D.min) D.min = D.clean;
    if (D.washer && !D.washer.path.length) D.washT += dt || 0;
    if (D.clean <= 0 && S.kq.some((o) => !o.dish163)) D.waitT += dt || 0;   // 廚房在等碗盤的時間
    if (D.clean <= 0 && S.kq.some((o) => !o.dish163) && S.t - D.shortT > 30) {
      D.shortT = S.t; D.short++;
      S.log('乾淨的碗盤用完了，廚房要等人洗好碗才能出菜。', 'bad');
    }
  },
  // 去洗碗（findWork 呼叫）；一次只有一個人站在洗碗台前
  tryWash(S, w) {
    if (!Dish163.on(S)) return false;
    const D = S.dish;
    if (D.dirty <= 0 || D.washer || w.floor === 2 || w.x >= SCENE.F2) return false;
    const cl = w.job === 'cleaner';
    if (!cl) {
      if (w.job !== 'cook' && w.job !== 'waiter') return false;
      if (S.upN(S.cleaners) && D.clean > 0) return false;   // 有雜役就讓雜役洗，除非乾淨的已經用完
    }
    const n = Math.min(D.dirty, DISH163.batch[cl ? 'cleaner' : 'other']);
    const sp = (0.5 + (w.attr.str || 0) / 80) * (w.fat || 1) * (1 + (cl ? (S.jt.cleaner.clean || 0) : 0)) * Dish163.sinkMul();
    const per = DISH163.t[cl ? 'cleaner' : 'other'] / Math.max(0.2, sp);
    D.dirty -= n; D.washer = w;
    w.task = { type: 'wash', n, left: n * per, total: n * per };
    w.path = S.makePath(w.x, w.y, DISH163.pos.x, DISH163.pos.y);
    return true;
  },
  // 雜役：乾淨的不多了，先洗碗再擦桌
  low(S) { return Dish163.on(S) && S.dish.clean < S.dish.cap * DISH163.low; },
  // updateWorker 的 'wash'：走到洗碗台以後一個一個洗
  work(S, w, task, dt) {
    task.left -= dt;
    if (task.left > 0) return;
    const D = S.dish;
    if (D) { D.clean += task.n; D.washed += task.n; if (w.job === 'cleaner') D.byCleaner += task.n; if (D.washer === w) D.washer = null; }
    w.done = (w.done || 0) + Math.ceil(task.n / 3);
    w.task = null;
  },
  // 營業畫面上的一格
  statHTML(S) {
    if (!Dish163.on(S)) return '';
    const D = S.dish;
    return `<div title="乾淨的碗盤／待洗"><small>碗盤</small><b class="${D.clean <= 0 ? 'red' : ''}">${D.clean}</b><small>待洗 ${D.dirty + D.up}</small></div>`;
  },
  // 打烊結算「店裡」的一行
  sumLine(s) {
    const D = s && s.dish163; if (!D || !(D.washed || D.short || D.broken)) return null;
    const other = D.washed - D.byCleaner;
    return ['🍽', '洗碗', `洗了 ${D.washed} 個碗盤${D.byCleaner && other ? `（雜役 ${D.byCleaner} 個，其他人幫忙 ${other} 個）` : !D.byCleaner && other ? '（沒有雜役，大家抽空洗）' : ''}${D.short ? `・<span class="red">乾淨的碗盤用完 ${D.short} 次</span>` : ''}${D.broken ? `・摔破 ${D.broken} 個` : ''}`];
  },
  // 洗碗的動作：微傾身、左手穩托青花瓷盤、右手執抹布劃圓刷洗再浸盆過水，冒出細密泡泡與水花
  ACT: {
    P: 1.2,
    body(k) {
      const dip = k >= 0.72 ? Math.sin(((k - 0.72) / 0.28) * Math.PI) : 0;
      const rub = k < 0.72 ? Math.sin((k / 0.72) * Math.PI * 4) : 0;
      return { hide: 'LR', lx: 1, ly: (dip > 0.35 || rub > 0.45) ? 1 : 0, hy: dip > 0.45 ? 1 : 0 };
    },
    front(d) {
      const k = d.k, R = Math.round, PI = Math.PI;
      if (k < 0.72) {
        const ang = (k / 0.72) * PI * 4;
        const rx = 5.5 + Math.cos(ang) * 1.4, ry = -6.8 + Math.sin(ang) * 1.1;
        d.arm('L', 0, R(-6.5 + Math.sin(ang) * 0.4));
        // 手中斜托的青花瓷盤（落在水槽左側上方）
        const py = R(-6.5 + Math.sin(ang) * 0.4);
        d.u('#3a281c', 1, py - 1, 5, 2);
        d.u('#f4f2ec', 2, py - 1, 3, 1);
        d.u('#3a64ac', 3, py - 1, 1, 1);
        const [hx, hy] = d.arm('R', R(rx), R(ry));
        d.u('#f4f8fa', hx, hy - 1, 2, 1);   // 抹布
        if (Math.sin(ang) > 0.45) {
          d.u('#ffffff', hx + 1, hy - 2);
          d.u('#cfeaf8', hx - 1, hy - 3);
        }
      } else {
        // 浸水沖洗：雙手往水槽裡一按、濺起細小水花
        const u = Math.sin(((k - 0.72) / 0.28) * PI);
        d.arm('L', 0, R(-6 + u * 1.2));
        const [hx, hy] = d.arm('R', R(6 + u), R(-6 + u * 1.5));
        d.u('#f4f2ec', 2, R(-6 + u * 1.2), 4, 1);
        if (u > 0.5) {
          d.u('#dff4fc', hx + 1, hy - 3);
          d.u('#ffffff', hx - 2, hy - 2);
          d.u('#bfe6f6', hx, hy - 4);
        }
      }
    },
  },
};
if (typeof window !== 'undefined') {
  window.Dish163 = Dish163;
  Boot.onLoad(() => { if (typeof Life32 !== 'undefined' && Life32.ACTS) Life32.ACTS.k_wash163 = Dish163.ACT; });
}

// ===== [v163greet] 掌櫃（排在櫃檯的人）不定時走到客棧門口招呼 =====
// 用途：2026-12-20 作者「新增掌櫃的動作：不定時會到客棧門口招呼」。只是動作和台詞，不改任何數值
//  ・開店半小時後、打烊前四十分鐘以內，櫃檯沒事時，每隔 60～150 分鐘（遊戲時間）走到門口站 15～25 分鐘（GREET163）
//  ・有人排隊、有人走向櫃檯或正在辦住宿、門口有要住店的客人時，馬上走回櫃檯
//  ・到門口先吆喝一句，站著的時候隔一陣子再喊一句；有客人進門時，原本的「客官請進」照舊（sim.js spawnParty 的 Work147.say）
//  ・台詞：先看這個人自己的說法（DOOR163），沒有或抽到一般的，就用 GREET163 的一般說法，再看天氣、有沒有空房、今天的菜
//  ・站在門口時做 d_greet 的動作（inn-03 Work44.baseAct）；營業狀態寫「到門口招呼」（ui.js）
//  ・沒有畫面的模擬也會走，但不改任何數值；櫃檯的功能（排隊、住宿、結帳）照舊算櫃檯有人
const GREET163 = {
  every: [60, 150], stay: [15, 25], again: 9,
  from: OPEN_MIN + 30, until: CLOSE_MIN - 40,
  spot: { x: 44, y: 174 },
  say: ['走過路過，進來坐坐吧！', '客官吃飯還是住店？裡面請！', '雲來客棧，飯菜熱騰騰的，進來嚐嚐！', '趕路累了吧？進來歇歇腳。', '裡面還有空桌，客官請進！'],
  rain: ['下雨了，進來躲躲雨吧！', '雨這麼大，進來喝碗熱湯再走！'],
  snow: ['下雪嘍，客官！進來喝碗熱湯，暖暖身子！'],
  hot: ['太陽這麼大，進來喝碗涼茶吧！'],
  room: ['樓上還有空房，要住店的這邊請！'],
  dish: ['今天有{dish}，要不要進來嚐嚐？', '{dish}剛起鍋，隔條街都聞得到！'],
};
// 各人在門口的說法（照 JOB150 櫃檯的口吻）
const DOOR163 = {
  player: ['走過路過，進來坐坐！吃飯住店都有！', '菜剛下鍋，您聞聞看，多香！進來嚐嚐吧！'],
  lian: ['路過的客官，聞到香味了吧？進來吃一碗嘛！', '今天的湯熬了一早上喔，進來喝一碗？'],
  qing: ['走過路過別錯過！飯菜好吃，有妖怪我來擋！', '這位大哥，肚子都叫了吧？進來吃飯！'],
  mo: ['過往的客官，在下這裡有熱茶熱飯，進來歇歇腳吧。', '小店雖小，飯菜一等一。客官，請。'],
  miao: ['路過的人～進來吃飯嘛～', '後院的菜說它今天最新鮮喔，進來吃吃看！'],
  shan: ['路過的！進來吃飯，俺們的飯管飽！', '走累了吧？進來坐，凳子結實得很。'],
  jiu: ['呵呵，這位客官，走那麼快做什麼？進來坐坐。', '天色還早呢，進來喝一杯再走？'],
  tie: ['進來吃飯！吃飽了才有力氣打鐵……啊不是，趕路！', '客官進來坐！飯菜熱騰騰的！'],
  xuan: ['福生無量，路過的客官，進來吃個飯吧。', '客官看起來好累，貧道看著都想睡了。進來歇歇吧。'],
  jinling: ['哼，要吃飯就進來，在門口張望什麼？', '看什麼看？進來坐下看菜單比較快。'],
  shenyan: ['路上不太平，天黑前進來吃飯歇腳吧。', '要吃飯的，這邊請。'],
  ruyan: ['走過路過的，裡面正說到精彩的地方，進來邊吃邊聽！', '想知道後來怎麼了？進來坐，下回分解就在裡面！'],
  aishan: ['朋友！進來吃飯！今天的烤肉香得很！', '水囊空了吧，朋友？進來喝口茶！'],
  yan: ['……要吃飯就進來。', '外頭風大，進來吧。'],
  xiefu: ['過往的客官，本店營業中。謝夫，竭誠為您服務。', '客官的肚子在叫了，謝夫聽得到。請入內用餐。'],
  lubu: ['路過的客官！有吾在此，哪個賊人敢來？進來吃飯！', '天下第一的跑堂在此，客官請進！'],
  yaoguang: ['路過的人，進來吃飯吧！今晚的星星會很好看喔。', '進來坐嘛，吃完飯我帶大家看星星！'],
  baizhi: ['你臉色不太好。進來吃點熱的。', '進來歇一下，喝碗湯，比吃藥還有用。'],
  moyu: ['……裡面有空位。', '……進來吧。'],
  aniu: ['客官，擔子給俺！俺幫您放好，您進來歇歇！', '進來吃飯！俺們這裡的飯菜分量足！'],
  sunpo: ['走累了吧？進來喝碗茶，茶不收錢。', '孩子，進來坐坐，喝碗熱茶再走。'],
  haire: ['路上的人，進來吧。這裡有燈，也有熱飯。', '天要暗了，進來吧。'],
  mohui: ['路過的人，進來吧。走過頭，還要再走回來。', '門是開著的，往裡走就是。'],
  tiangu: ['路過的客官～進來吃碗糖水吧！', '今天的甜湯剛熬好喔，進來嚐一口！'],
  hailao: ['喂——路過的！進來吃飯，比船上的伙食好多了！', '客官，靠岸歇歇吧！進來坐！'],
  zhongwan: ['現在進來，正好趕上熱菜。', '時辰剛好，客官進來吃飯吧。'],
  guqu: ['路過的客官，進來聽一曲吧，飯菜也不錯。', '裡面有琴有茶，請進。'],
  hongxiao: ['路過的，進來坐吧，待會兒有好看的。', '站在外面哪看得清楚？進來坐前面。'],
  xiaoqi: ['走過路過～進來看看嘛，有好吃的還有好看的！', '客官客官，進來坐嘛～'],
  qiushui: ['……請進，裡面{季:很乾淨|很涼快|很安靜|很暖和}。', '……有空位。'],
  laohuai: ['路過的，進來坐坐，吃碗飯再走。', '走得慢也會累的。進來歇歇，歇歇。'],
  huiming: ['阿彌陀佛，施主一路辛苦，進來用些齋飯吧。', '施主請進，喝碗茶再上路。'],
  xueshou: ['餓了就進來。', '進來。今天的菜好吃。'],
};
const Greet163 = {
  init(S) { S.greet163 = { next: S.t + U.rand(20, 80), n: 0 }; },
  // 櫃檯有事：有人排隊、走向櫃檯、正在辦住宿，或門口有要住店的客人
  busy(S) {
    if (S.queue.length) return true;
    return S.parties.some((p) => p.state === 'toDesk' || p.state === 'checkin' || (p.state === 'arrive' && p.intent === 'lodge'));
  },
  // 櫃檯閒著時呼叫：時候到了就出門
  start(S, w) {
    const g = S.greet163;
    if (!g || !S.active || w.late || w.wake159 || (w.path && w.path.length) || w.task) return;
    if (S.t < g.next || S.t < GREET163.from || S.t > GREET163.until || Greet163.busy(S)) return;
    if (Math.abs(w.x - w.home.x) > 1 || Math.abs(w.y - w.home.y) > 1) return;
    g.next = S.t + U.rand(GREET163.every[0], GREET163.every[1]); g.n++;
    w.task = { type: 'greet163', phase: 'go', left: U.rand(GREET163.stay[0], GREET163.stay[1]), shout: -99 };
    w.path = S.makePath(w.x, w.y, GREET163.spot.x, GREET163.spot.y);
  },
  // 出門以後每一格都呼叫（走路中也是），有事就回櫃檯
  tick(S, w, dt) {
    const t = w.task;
    if (Greet163.busy(S) || S.t > CLOSE_MIN - 20 || !S.active) return Greet163.back(S, w);
    if (w.path.length) return;
    if (t.phase === 'go') { t.phase = 'stay'; Greet163.shout(S, w, t, true); return; }
    t.left -= dt;
    if (t.left <= 0) return Greet163.back(S, w);
    if (S.t - t.shout >= GREET163.again) Greet163.shout(S, w, t, false);
  },
  back(S, w) {
    w.task = null;
    w.path = S.makePath(w.x, w.y, w.home.x, w.home.y);
  },
  // 吆喝一句：自己的說法、天氣、空房、今天的菜
  lines(S, w) {
    const own = (DOOR163[w.id] || []).filter((x) => !(/星星/.test(x) && /rain|snow/.test(G.weather)));   // 下雨下雪的晚上看不到星星
    if (own.length && Math.random() < 0.55) return { L: own };
    const L = GREET163.say.slice(), wx = G.weather;
    if (wx === 'rain') L.push(...GREET163.rain, ...GREET163.rain);
    if (wx === 'snow') L.push(...GREET163.snow, ...GREET163.snow);
    if (wx === 'sunny' && State.season() === 1) L.push(...GREET163.hot);   // 夏天
    if (G.rooms.some((r) => !r.occ && !r.dirty)) L.push(...GREET163.room);
    const rid = U.pick((S.menu || []).filter((r) => RECIPE[r] && State.canMake(r)));
    if (rid) return Math.random() < 0.35 ? { L: GREET163.dish, dish: RECIPE[rid].name } : { L };
    return { L };
  },
  shout(S, w, t, first) {
    t.shout = S.t;
    if (!S.speechOn || (!first && Math.random() < 0.4)) return;
    const o = Greet163.lines(S, w);
    InnSnd.cue('in_call');
    S.speak(w, o.L, { pri: 0, dish: o.dish });
    w.say147 = S.t;
    Job150.cue(w, 'say');
  },
};
if (typeof window !== 'undefined') window.Greet163 = Greet163;

// ===== [v166decor] 客棧六級多的那一級裝潢：拉繩吊籃第二級更快、更能裝 =====
// 用途：作者 2026-12-20「客棧升到第六級，所有的裝飾都可以再往上升一級（須購買）」。裝潢資料在 data.js（up 裡寫 inn: 6 的那一級）
//  ・大多數裝潢的第二級（或第四級）只是數字變大，照 State.decorBonus／bizXpMul 讀目前那一級
//  ・拉繩吊籃沒有數字，第二級（fast）改成：廚師拉一次、吊籃上下的時間 ×0.7，二樓托盤、空盤各多放兩個。sim.js 用 Lift166 讀
const Lift166 = {
  fast() { return typeof G !== 'undefined' && G && DecorLv.lvOf(G.decor && G.decor.lift, 'lift') >= 2; },
  cap() { return LIFT_CAP + (Lift166.fast() ? 2 : 0); },
  tray() { return LIFT_TRAY + (Lift166.fast() ? 2 : 0); },
  pull() { return LIFT_PULL * (Lift166.fast() ? 0.7 : 1); },
  travel() { return LIFT_TRAVEL * (Lift166.fast() ? 0.7 : 1); },
};


// ===== [v166biz] 店內事件再加二十件：客棧一到三級十件、四到六級十件，看得出店的大小 =====
// 用途：作者 2026-12-20「店內事件再增加20種，依照低級客棧跟高級客棧會有不同事件」
//  ・寫法跟 inn-05 的 BIZ104 一樣：seated(客人種類, 那一桌的條件) 是店裡坐著那種客人才會出現
//  ・lv 'low' 只在客棧一到三級（簡陋小店、溫馨食肆、熱鬧酒家）出現，'high' 只在四到六級（大客棧、天下名樓、雲來仙樓）
//  ・權重跟 BIZ104 一樣是原本營業事件平均權重的六成；過幾天才有的下文用 G.pending（money、rep）
//  ・屋頂漏水只在下雨天；高級事件花 80 文以上的選項錢不夠就不能選
const BIZ166 = ((seated) => {
  const male = (p) => !(p.members && p.members[0] && p.members[0].look && p.members[0].look.g === 'f');
  const female = (p) => !(p.members && p.members[0] && p.members[0].look && p.members[0].look.g === 'm');
  const cash = (ctx, n) => () => ctx.G.money >= n;
  return [
    // ===================== 低級客棧（簡陋小店、溫馨食肆、熱鬧酒家） =====================
    { id: 'e166_leak', lv: 'low', cond: ((f) => () => G.weather === 'rain' && f())(seated(['farmer'], (p) => !(p.members[0].look && p.members[0].look.n))), make: (ctx) => ({ title: '屋頂漏水',
      text: '外頭下起雨，老屋頂有一處漏水，水正好滴在一張桌子上。吃飯的樵夫抬頭看了看：「補屋頂？俺會。」',
      choices: [
        { text: '請樵夫上去補，這頓不收錢（-15 文）', fn: () => { ctx.money(-15); ctx.rep(3); ctx.allSat(3); return '樵夫爬上去挪了幾片瓦，下來的時候全身都濕透了，還笑說只是小事。後來他上山下山，遇到人就誇這家店實在。（名聲 +3，在座客人滿意度 +3）'; } },
        { text: '讓力氣大的夥計爬上去', req: () => ctx.bestFloor('str') >= 35, reqText: '需要在場夥計體魄 ≥ 350',
          fn: () => { const w = ctx.bestFloorWorker('str'); ctx.allSat(3); return `${w}扛著梯子爬上屋頂，三兩下就把瓦片蓋好了。樵夫在下面看著，直點頭說蓋得好。（在座客人滿意度 +3）`; } },
        { text: '拿個水桶接著', fn: () => { ctx.allSat(-4); return '水滴進桶裡，叮叮咚咚響了一下午。那張桌子從頭到尾都沒有人肯坐。（在座客人滿意度 -4）'; } },
      ] }) },

    { id: 'e166_hen', lv: 'low', cond: seated(['kid']), make: (ctx) => ({ title: '溜進來的母雞',
      text: '隔壁人家的母雞從後門溜了進來，在桌子底下鑽來鑽去，一邊咯咯叫，一邊啄地上的飯粒。',
      choices: [
        { text: '讓手腳快的夥計去抓', req: () => ctx.bestFloor('speed') >= 35, reqText: '需要在場夥計身法 ≥ 350',
          fn: () => { const w = ctx.bestFloorWorker('speed'); ctx.G.stock.egg = (ctx.G.stock.egg || 0) + 4; return `${w}往前一撲，把母雞整隻抱住，送回了隔壁。才剛回到店裡，鄰居大嬸就提著一籃雞蛋來道謝。（雞蛋 ×4）`; } },
        { text: '讓在座的村童幫忙抓', fn: () => { ctx.allSat(4); ctx.dirtyAll(); return '村童追著雞滿屋子跑，客人端著碗躲，邊躲邊笑。雞是抓到了，空桌上也落滿了雞毛。（在座客人滿意度 +4，空桌都髒了）'; } },
        { text: '開門讓牠自己出去', fn: () => { ctx.G.stock.egg = (ctx.G.stock.egg || 0) + 1; ctx.allSat(-3); return '母雞一點也不急，把每張桌子底下都逛了一遍，還在牆角下了一顆蛋，才慢慢走出門去。有幾位客人把腳縮在凳子上，飯都沒吃好。（雞蛋 ×1，在座客人滿意度 -3）'; } },
      ] }) },

    { id: 'e166_bench', lv: 'low', cond: seated(['escort', 'soldier', 'farmer'], male), make: (ctx) => ({ title: '坐斷的板凳',
      text: '「喀啦」一聲，一位壯漢把舊板凳坐斷了，一屁股跌在地上，手裡還端著碗。整間店的人都看了過來。',
      choices: [
        { text: '連聲道歉，送一壺酒壓驚（-15 文）', fn: () => { ctx.money(-15); ctx.rep(3); return '壯漢拍拍屁股站起來，喝了口酒就笑了：「你這板凳跟我一樣，都上了年紀。」（名聲 +3）'; } },
        { text: '讓力氣大的夥計當場修好', req: () => ctx.bestFloor('str') >= 30, reqText: '需要在場夥計體魄 ≥ 300',
          fn: () => { const w = ctx.bestFloorWorker('str'); ctx.rep(2); return `${w}找來木條和釘子，敲敲打打幾下就把板凳修好了，還自己坐上去搖了搖。壯漢也坐上去試了試：「這下夠牢！」（名聲 +2）`; } },
        { text: '請對方賠板凳錢（+10 文）', fn: () => { ctx.money(10); ctx.rep(-2); return '壯漢黑著臉丟下 10 文，飯沒吃完就走了。（+10 文、名聲 -2）'; } },
      ] }) },

    { id: 'e166_rival', lv: 'low', make: (ctx) => ({ title: '對街的麵攤',
      text: '對街新開了一個麵攤，攤主扯著嗓子喊：「三文錢一碗！」路過的人一聽，全都走過去了。',
      choices: [
        { text: '讓口才好的夥計站到門口招呼', req: () => ctx.bestFloor('charm') >= 35, reqText: '需要在場夥計口才 ≥ 350',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.boost(); return `${w}站到門口，跟路過的街坊從天氣聊到誰家要娶媳婦。好幾個人聊著聊著，就跟進來坐下了。（接下來客人變多）`; } },
        { text: '每桌送一碟小菜（-25 文）', fn: () => { ctx.money(-25); ctx.rep(2); ctx.allSat(5); return '一位客人一邊夾小菜，一邊往對街看：「他們的麵再便宜，有送這個嗎？」（名聲 +2，在座客人滿意度 +5）'; } },
        { text: '各做各的生意', fn: () => '對面喊了一下午，喊到喉嚨都啞了。你這邊坐的還是那些熟面孔。' },
      ] }) },

    { id: 'e166_full', lv: 'low', cond: ((f) => () => f() && Sim.tables.every((t) => t.party || t.dirty))(seated(['traveler'], (p) => p.size === 1)), make: (ctx) => ({ title: '沒位子了',
      text: '一對母子站在門口往裡面看。桌子不是有人坐，就是碗盤還沒收。只有一位旅人自己佔著一張大桌子，慢慢喝著茶。',
      choices: [
        { text: '請旅人跟別桌併一下', req: () => ctx.bestFloor('charm') >= 30, reqText: '需要在場夥計口才 ≥ 300',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.money(20); ctx.rep(2); return `${w}過去客客氣氣地問了一聲。「坐，坐！」旅人端起茶就跟隔壁桌擠在一起，沒多久，已經在跟人家比誰走過的山路比較險了。（+20 文、名聲 +2）`; } },
        { text: '搬兩張板凳到門口給他們坐', fn: () => { ctx.money(20); ctx.allSat(-3); return '母子兩個捧著碗，在門口吃完了飯。進進出出的客人都得側著身子走，怕碰翻他們的湯。（+20 文、在座客人滿意度 -3）'; } },
        { text: '請他們晚點再來', fn: () => { ctx.rep(-1); return '孩子回頭看了兩次，才被娘牽著去了別家。（名聲 -1）'; } },
      ] }) },

    { id: 'e166_mouse', lv: 'low', make: (ctx) => ({ title: '竄出來的老鼠',
      text: '一隻老鼠從牆角的破洞竄出來，從客人的腳邊跑過去，有人嚇得連筷子都掉了。',
      choices: [
        { text: '讓手腳快的夥計去抓', req: () => ctx.bestFloor('speed') >= 40, reqText: '需要在場夥計身法 ≥ 400',
          fn: () => { const w = ctx.bestFloorWorker('speed'); ctx.allSat(3); return `${w}拿起掃把一攔，把老鼠趕回洞裡，再搬來一塊磚頭把洞堵死。客人們都拍起手來。（在座客人滿意度 +3）`; } },
        { text: '每桌送一碟花生賠不是（-20 文）', fn: () => { ctx.money(-20); ctx.allSat(4); return '客人嘴上說：「小店嘛，難免。」碟子裡的花生倒是吃得一顆不剩。（在座客人滿意度 +4）'; } },
        { text: '說那是隔壁跑過來的', fn: () => { ctx.allSat(-5); return '沒有人相信。好幾位客人每吃一口飯，就要低頭看一下腳邊。（在座客人滿意度 -5）'; } },
      ] }) },

    { id: 'e166_pot', lv: 'low', make: (ctx) => ({ title: '來借鍋的大嬸',
      text: '隔壁大嬸圍裙都沒解下來就跑來了：「掌櫃的，家裡一下子來了一大群親戚，你們那口大鍋能不能借我用一下？」店裡的大鍋就只有這一口。',
      choices: [
        { text: '借給她', fn: () => {
          ctx.allSat(-4);
          ctx.G.pending.push({ day: ctx.G.day + 1, rep: 3, text: '隔壁大嬸把大鍋送回來了，鍋底洗得亮晶晶的，裡頭還放著一罐自己醃的蘿蔔乾。她逢人就誇雲來客棧。（名聲 +3）' });
          return '大嬸謝了又謝，把鍋扛走了。灶上少了一口大鍋，下午出菜慢了不少。（在座客人滿意度 -4）';
        } },
        { text: '借她一口小鍋，再送一盆熱湯（-10 文）', fn: () => { ctx.money(-10); ctx.rep(1); return '大嬸把小鍋掛在手臂上，端著熱湯回去了：「夠了夠了，這樣就能應急了！」（名聲 +1）'; } },
        { text: '說大鍋正在用', fn: () => '大嬸說了聲「沒關係」，轉身去別家問了。' },
      ] }) },

    { id: 'e166_seat', lv: 'low', cond: seated(['scholar'], (p) => p.size === 1), make: (ctx) => ({ title: '老伯的位子',
      text: '天天來吃麵的老伯拄著拐杖進門，發現他坐慣的窗邊位子，今天坐了一位書生。老伯也不說話，就站在桌邊不肯走。',
      choices: [
        { text: '請書生換個位子', req: () => ctx.bestFloor('charm') >= 30, reqText: '需要在場夥計口才 ≥ 300',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.rep(3); return `${w}過去跟書生說明了一下，書生笑著把位子讓了出來。老伯過意不去，硬是請書生喝了一壺茶。（名聲 +3）`; } },
        { text: '送老伯一碗麵，請他先坐別桌（-8 文）', fn: () => { ctx.money(-8); return '老伯每吃一口麵，就往窗邊看一眼。麵吃完了，氣也只消了一半。'; } },
        { text: '讓老伯自己找位子', fn: () => { ctx.allSat(-3); return '老伯在書生隔壁那桌坐下。書生每翻一頁書，他就故意大聲咳一下，咳了一整個下午。（在座客人滿意度 -3）'; } },
      ] }) },

    { id: 'e166_smith', lv: 'low', cond: seated(['elder']), make: (ctx) => ({ title: '隔壁的打鐵聲',
      text: '隔壁打鐵鋪接了大單，叮叮噹噹敲個不停，連牆上的灰都被震了下來。一位老人家摀著耳朵喊：「吵得我頭都痛了，這頓飯還怎麼吃！」',
      choices: [
        { text: '送鐵匠一壺酒，請他歇一會兒（-12 文）', fn: () => { ctx.money(-12); ctx.allSat(5); return '鐵匠坐在門口，用圍裙擦擦汗，喝起酒來。店裡總算安靜了一陣子。（在座客人滿意度 +5）'; } },
        { text: '讓會唱曲的夥計唱幾句', req: () => ctx.bestFloor('art') >= 35, reqText: '需要在場夥計才藝 ≥ 350',
          fn: () => { const w = ctx.bestFloorWorker('art'); ctx.rep(2); ctx.allSat(3); return `${w}清清嗓子，跟著打鐵聲的拍子唱了起來。隔壁敲得更起勁，客人笑得筷子都拿不穩。（名聲 +2，在座客人滿意度 +3）`; } },
        { text: '大家將就一下', fn: () => { ctx.allSat(-5); return '叮噹聲一直響到傍晚，客人點菜都得用喊的。（在座客人滿意度 -5）'; } },
      ] }) },

    { id: 'e166_dish', lv: 'low', make: (ctx) => ({ title: '想洗碗的孩子',
      text: '街尾那戶人家的孩子在門口站了很久，看著包子出了兩籠，才鼓起勇氣問：「我幫你們洗碗，可以換一個包子嗎？」',
      choices: [
        { text: '讓他洗，洗完給兩個包子（-10 文）', fn: () => { ctx.money(-10); ctx.rep(2); return '孩子把碗一個一個洗得乾乾淨淨，捧著兩個包子就往家裡跑，邊跑邊喊：「一個給妹妹吃！」（名聲 +2）'; } },
        { text: '直接送他一個包子（-5 文）', fn: () => { ctx.money(-5); ctx.rep(1); return '孩子看看包子，又看看你，紅著臉說了聲「謝謝」，抱著包子跑走了。（名聲 +1）'; } },
        { text: '說店裡不缺人手', fn: () => '孩子「喔」了一聲，走到下一家門口去問了。' },
      ] }) },

    // ===================== 高級客棧（大客棧、天下名樓、雲來仙樓） =====================
    { id: 'e166_room', lv: 'high', cond: seated(['official'], (p) => !(p.members[0].look && p.members[0].look.t)), make: (ctx) => ({ title: '雅間訂重了',
      text: '大堂裡的官老爺派隨從來說，要換到樓上的雅間。可是那間雅間三天前就被一位商賈訂走了，你還沒回話，商賈一行人正好進門。',
      choices: [
        { text: '雅間讓給官老爺，送商賈一桌酒菜賠罪（-200 文）', req: cash(ctx, 200), reqText: '銀兩不足',
          fn: () => { ctx.money(-200); ctx.rep(4); return '官老爺背著手上了樓。商賈的臉色很難看，賠罪的酒喝到第三杯，才肯動筷子。（名聲 +4）'; } },
        { text: '照先來後到，雅間給商賈', fn: () => { ctx.rep(8); ctx.allSat(-6); return '客人私底下都說：「這家店有規矩。」不過官老爺黑著臉在大堂坐了一下午，旁邊幾桌連湯都不敢喝出聲音。（名聲 +8，在座客人滿意度 -6）'; } },
        { text: '讓口才好的夥計去跟兩邊商量', req: () => ctx.bestFloor('charm') >= 60, reqText: '需要在場夥計口才 ≥ 600',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.rep(10); return `${w}搬來屏風把雅間隔成兩半，兩邊的菜同時上。官老爺和商賈隔著屏風聊了起來，聊到後來，乾脆把屏風撤了，坐成一桌。（名聲 +10）`; } },
      ] }) },

    { id: 'e166_queue', lv: 'high', cond: () => Sim.queue.length >= 3, make: (ctx) => ({ title: '門口的長隊',
      text: '等位的客人從門口一路排到街口，把對面幾家鋪子的門都堵住了。鋪子的掌櫃們出來抱怨：「我們還做不做生意啊？」',
      choices: [
        { text: '發號碼牌，再請排隊的人喝茶（-150 文）', req: cash(ctx, 150), reqText: '銀兩不足',
          fn: () => { ctx.money(-150); ctx.rep(8); return '大家拿著號碼牌，到旁邊坐下來喝茶，對面鋪子的門口總算空了出來。掌櫃們過來看了一圈，也討了一杯喝。（名聲 +8）'; } },
        { text: '讓手腳快的夥計去門口整隊', req: () => ctx.bestFloor('speed') >= 55, reqText: '需要在場夥計身法 ≥ 550',
          fn: () => { const w = ctx.bestFloorWorker('speed'); ctx.rep(4); ctx.allSat(4); return `${w}在門口來回跑，請大家沿著牆邊排好，還先替排隊的人點好菜。客人一坐下來，熱菜就上桌了。（名聲 +4，在座客人滿意度 +4）`; } },
        { text: '讓客人自己排', fn: () => { ctx.rep(-4); return '對面的掌櫃找來了巡街的差役，差役當著一整條街的人念了你好幾句。（名聲 -4）'; } },
      ] }) },

    { id: 'e166_spy', lv: 'high', make: (ctx) => ({ title: '偷學菜的人',
      text: '有位客人一個人點了八道菜，每道只嚐一口，就低頭在本子上寫個不停。夥計認出來了，那是對街大酒樓的二廚。',
      choices: [
        { text: '大方請他進灶房看', fn: () => {
          ctx.rep(8);
          ctx.G.pending.push({ day: ctx.G.day + 3, money: -150, text: '對街的大酒樓也做起了雲來客棧的招牌菜，這幾天有些客人往那邊去了。（-150 文）' });
          return '二廚愣了一下，跟著進了灶房，一看就是大半天。走的時候對你拱手說：「佩服。」沒多久，鎮上都在說這件事。（名聲 +8）';
        } },
        { text: '讓廚藝最好的夥計當面露一手', req: () => ctx.bestFloor('cook') >= 60, reqText: '需要在場夥計廚藝 ≥ 600',
          fn: () => { const w = ctx.bestFloorWorker('cook'); ctx.rep(5); return `${w}當著他的面切菜下鍋，刀快得看不清楚，菜一下子就進了盤。二廚默默把本子收起來，結了帳就走了。（名聲 +5）`; } },
        { text: '請他把本子收起來', fn: () => { ctx.allSat(-3); return '二廚臉一紅，結了帳就走。旁邊幾桌看得有點尷尬，都低頭吃飯，沒有人說話。（在座客人滿意度 -3）'; } },
      ] }) },

    { id: 'e166_bookout', lv: 'high', cond: seated(['merchant']), make: (ctx) => ({ title: '要包場的富商',
      text: '一位富商把一袋銀子重重放在櫃檯上：「今天這層樓我包了。別的客人，請他們先走。」',
      choices: [
        { text: '收下銀子（+500 文）', fn: () => { ctx.money(500); ctx.rep(-8); ctx.allSat(-10); return '夥計一桌一桌去賠不是，請客人先走。有人一路罵到門口，出了門還在罵。富商倒是蹺著腿，吃得很高興。（+500 文、名聲 -8、在座客人滿意度 -10）'; } },
        { text: '只讓出後廳（+200 文）', fn: () => { ctx.money(200); ctx.allSat(-3); return '富商哼了一聲，還是帶著朋友進了後廳。大堂的客人擠了一點，倒也沒說什麼。（+200 文、在座客人滿意度 -3）'; } },
        { text: '婉拒，小店不趕客人', fn: () => { ctx.rep(5); return '富商抓起銀子，丟下一句「不識抬舉」就走了。你一回頭，在座的客人都對你豎起大拇指。（名聲 +5）'; } },
      ] }) },

    { id: 'e166_jade', lv: 'high', cond: seated(['lady'], female), make: (ctx) => ({ title: '不見的玉珮',
      text: '一位千金吃到一半，發現腰上的玉珮不見了。身邊的丫鬟急得大叫：「快把大門關上！一個一個搜！」',
      choices: [
        { text: '讓手腳快的夥計沿路找', req: () => ctx.bestFloor('speed') >= 55, reqText: '需要在場夥計身法 ≥ 550',
          fn: () => { const w = ctx.bestFloorWorker('speed'); ctx.money(100); ctx.rep(6); return `${w}沿著千金進門走過的路找了一遍，在樓梯旁那盆花的葉子底下找到了玉珮。千金當場賞了 100 文。（+100 文、名聲 +6）`; } },
        { text: '照丫鬟說的關門搜', fn: () => { ctx.rep(-3); ctx.allSat(-10); return '客人一個一個被問話，臉都拉了下來。問到最後，玉珮從千金自己的袖子裡滑了出來。（名聲 -3，在座客人滿意度 -10）'; } },
        { text: '先賠壓驚錢，答應派人慢慢找（-150 文）', req: cash(ctx, 150), reqText: '銀兩不足',
          fn: () => {
            ctx.money(-150);
            ctx.G.pending.push({ day: ctx.G.day + 2, rep: 6, text: '夥計打掃時，在樓梯旁的花盆裡找到了那塊玉珮，趕緊送回千金家。千金家裡派人來道謝，這事在鎮上傳開了。（名聲 +6）' });
            return '千金收下錢，叫丫鬟別再嚷了，就先回去了。';
          } },
      ] }) },

    { id: 'e166_crane', lv: 'high', cond: seated(['immortal']), make: (ctx) => ({ title: '啄魚的仙鶴',
      text: '一位仙客騎來的仙鶴停在後院，脖子一伸，就把廚房門口木盆裡兩尾等著下鍋的鮮魚叼走了。客人全都擠到窗邊去看。',
      choices: [
        { text: '請仙客賠魚錢（+120 文）', fn: () => { ctx.money(120); ctx.rep(-3); return '仙客不太好意思地付了錢。旁邊有人小聲跟同桌說：「這家店連仙客的帳都算得這麼清楚。」（+120 文、名聲 -3）'; } },
        { text: '笑說這兩尾算小店請仙鶴吃的', fn: () => { ctx.rep(6); ctx.allSat(4); return '仙客哈哈一笑，彈了一下手指，仙鶴就在院子裡展開翅膀轉了一圈，捲起一陣大風。客人看得直拍手。（名聲 +6，在座客人滿意度 +4）'; } },
      ] }) },

    { id: 'e166_fakecritic', lv: 'high', cond: seated(['critic']), make: (ctx) => ({ title: '自稱美食家',
      text: '一個衣著講究的人慢慢走到櫃檯前，自稱是名滿京城的美食家：「免了這頓飯錢，我就替你們寫一篇好評。」',
      choices: [
        { text: '免了這頓（-120 文）', req: cash(ctx, 120), reqText: '銀兩不足',
          fn: () => { ctx.money(-120); ctx.boost(); ctx.rep(-2); return '那人打著飽嗝，站在門口大聲誇你們，路過的人聽了，一個接一個走進來。角落裡一位獨自吃飯的客人搖搖頭，在本子上記了一筆。（接下來客人變多，名聲 -2）'; } },
        { text: '照價收錢', fn: () => { ctx.rep(4); ctx.allSat(-4); return '那人當場大吵大鬧，吵到喉嚨都啞了，才肯付錢走人。角落一位獨自吃飯的客人笑了：「那個人我認得，專門挑有名的店白吃。」（名聲 +4，在座客人滿意度 -4）'; } },
        { text: '讓口才好的夥計跟他聊聊幾道名菜', req: () => ctx.bestFloor('charm') >= 55, reqText: '需要在場夥計口才 ≥ 550',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.rep(8); return `${w}跟他聊起幾道名菜的做法。那人一開始還搶著回答，後來越答越心虛，只好乖乖把帳結了。角落一位獨自吃飯的客人聽完，笑著多點了兩道菜。（名聲 +8）`; } },
      ] }) },

    { id: 'e166_fakebranch', lv: 'high', cond: seated(['traveler']), make: (ctx) => ({ title: '冒牌的分號',
      text: '一位外地來的客人放下筷子抱怨：「你們在隔壁縣城開的那間分號，菜難吃，還賣得貴！」可是雲來客棧從來沒開過分號。',
      choices: [
        { text: '請人去隔壁縣城討個說法（-200 文）', req: cash(ctx, 200), reqText: '銀兩不足',
          fn: () => {
            ctx.money(-200);
            ctx.G.pending.push({ day: ctx.G.day + 3, rep: 10, text: '去隔壁縣城的人回來了，說那間冒用「雲來客棧」名號的店，已經把招牌拆了。（名聲 +10）' });
            return '你寫了一封信，請人帶著信和盤纏出發了。';
          } },
        { text: '請這位客人重新吃一頓（-80 文）', req: cash(ctx, 80), reqText: '銀兩不足',
          fn: () => { ctx.money(-80); ctx.rep(4); return '客人吃到一半就拍著桌子說：「這才是雲來客棧嘛！隔壁縣城那間算什麼！」還說回去一定要跟鄉親講清楚。（名聲 +4）'; } },
        { text: '不去管它', fn: () => { ctx.rep(-3); return '客人「喔」了一聲就走了，看起來不太相信。冒牌貨的壞名聲，有一些也算到了你們頭上。（名聲 -3）'; } },
      ] }) },

    { id: 'e166_poach', lv: 'high', cond: seated(['merchant']), make: (ctx) => {
      const w = ctx.bestFloorWorker('cook', 'player');   // v200：富商不會挖少掌櫃本人
      return { title: '被挖角的夥計',
        text: `一位富商吃完飯，把${w}叫到桌邊，伸出三根手指頭：「京城新開的酒樓正缺人，我出三倍工錢，跟我走吧。」`,
        choices: [
          { text: '笑著回絕，送富商一壺好酒（-100 文）', req: cash(ctx, 100), reqText: '銀兩不足',
            fn: () => { ctx.money(-100); ctx.rep(4); ctx.spawnParty(4); return '富商打開酒聞了聞，哈哈大笑：「掌櫃的這麼大方，人我就不搶了。」還叫人去找了幾個朋友來吃飯。（名聲 +4，多來一桌客人）'; } },
          { text: `讓${w}自己回答`, fn: () => { ctx.rep(6); return `${w}把桌上的空盤疊起來：「工錢是很多，可是這裡待慣了，捨不得走。」說完就回去忙了。富商愣了一下，旁邊幾桌倒是拍起手來。（名聲 +6）`; } },
        ] };
    } },

    { id: 'e166_painting', lv: 'high', cond: seated(['artist']), make: (ctx) => ({ title: '畫名樓的畫師',
      text: '一位畫師背著畫具上門，說京城的書坊在收各地名樓的畫，想把你這座樓也畫進去，只是要先收 300 文的紙墨錢。',
      choices: [
        { text: '請他畫（-300 文）', req: cash(ctx, 300), reqText: '銀兩不足',
          fn: () => {
            ctx.money(-300);
            ctx.G.pending.push({ day: ctx.G.day + 4, rep: 15, text: '京城的書坊把那幅畫刻成版畫賣了。這陣子有些外地客人，進門前都會先抬頭看看招牌，一問才知道是看了畫專程來的。（名聲 +15）' });
            return '畫師在對街坐了一下午，凳子跟著太陽搬了好幾次，把整座樓連同招牌都畫了進去。';
          } },
        { text: '讓有才藝的夥計替畫稿出主意', req: () => ctx.bestFloor('art') >= 50, reqText: '需要在場夥計才藝 ≥ 500',
          fn: () => {
            const w = ctx.bestFloorWorker('art');
            ctx.G.pending.push({ day: ctx.G.day + 4, rep: 8, text: '畫師託人帶話來，說畫已經送進京城的書坊了。（名聲 +8）' });
            return `${w}看了看畫稿，指著樓上的燈籠和門口的招牌說：「這兩個地方，再畫清楚一點。」畫師越畫越起勁，連紙墨錢也不收了。`;
          } },
        { text: '婉拒', fn: () => '畫師也不多勸，收起畫具，轉身去畫對街那家酒樓了。' },
      ] }) },
  ];
})((t, f) => () => Sim.parties && Sim.parties.some((p) => p.table && ['toSeat', 'ordering', 'waitFood', 'eating'].includes(p.state) && t.includes(p.type) && (!f || f(p))));
(function () {
  const base = BUSINESS_EVENTS.filter((e) => !e.v52 && !e.v104 && !e.v166);
  const w = base.length ? Math.round(base.reduce((s, e) => s + (e.weight || 1), 0) / base.length * 60) / 100 : 1;
  const tier = (lv) => (lv === 'high' ? () => G.innLevel >= 4 : () => G.innLevel <= 3);
  for (const e of BIZ166) {
    if (BUSINESS_EVENTS.some((b) => b.id === e.id)) continue;
    const c = e.cond, t = tier(e.lv);
    BUSINESS_EVENTS.push(Object.assign({ weight: w, v166: true }, e, { cond: (ctx) => t() && (!c || c(ctx)) }));
  }
})();

;
// ===== [v170mine] 採集地「西嶺礦場」：採得到石材和凡品、良品礦石；姜鐵兒、阿牛、鐵山、謝夫在礦場多拿礦石 =====
// 用途：作者 2026-12-21「採集新增礦場的地點，能採集到良品以下的礦石跟石材。設定一些腳色採集時可以獲得礦石的量。例如姜鐵兒的被動中新增功能」
// ============================================================
//  v170：西嶺礦場（跟夜探的祕境「後山礦坑」是兩個地方）
//  ・地點（MINE170.LOC，排在雲霧嶺後面）：2 天、建議能力 40。loot 寫 'stone' 石材、'ore:礦石代號'（凡品玄鐵砂、赤銅砂，良品烏金石、青靈晶，
//    副材料火紋石）。結算照舊是 state.js 的 State.resolveExpedition：能力、擅長、採集道具、受傷、天數的規則跟採食材一樣，
//    只是不放進食材庫存，改收進 G.stone、G.ore111（Mine170.give，石材和礦石不算食材）
//  ・解鎖：隱藏的採集地（SECRETS.loc.mine），條件是姜鐵兒加入客棧。傳聞 r_mine 是她說的（src 'story'，住客、夜市不會講），
//    她在客棧時就算聽過（Mine170.sync：legends.js 的 Secrets.newlyOpen、ui.js 的 UI.tabExplore 一開始呼叫；舊存檔也這樣補上），
//    接著解鎖提示跳「新的採集地「西嶺礦場」已解鎖！」
//  ・在礦場多拿礦石：每種礦石各多幾塊（小數的部分照機會多一塊；副材料火紋石不加），Mine170.bonus
//      姜鐵兒：被動「礦脈直覺」biz.mineOre 1.5（1～2 塊，skills.js）；在礦場拿手（battle-04 的 PLACE_FIT pro）。學會礦脈直覺以後「挖到的石材 ×1.5」在礦場也算
//      阿牛：被動「扛把子」biz.mineOre 1（battle-07 的 patchSkill；他本來的「帶回的食材 +30%」照舊乘在每一樣帶回的東西上）
//      鐵山、謝夫：沒有說得通的被動，寫在 MINE170.FIT（各 1 塊，鐵山力氣大、謝夫是機關人認得好鐵）；不算擅長，免得比姜鐵兒還會挖
//    派人畫面的收穫預估多一個「礦石 +1～2」標籤（battle-04 的 Fit.gather 呼叫 Mine170.tag）；被動升級（魄）時 mineOre 跟著變大
//  ・採集道具：防風燈籠、飛爪繩護著這裡（GATHER158.SAFE.wild 加了 mine）
//  ・一起改的資料：傳聞分組 RUMOR162（ui-06）、礦石出處 ORE111.d、晨報裡礦石和石材的圖示（ui.js 的 UI.nameIcon）、外出頁地點卡的礦石圖示（UI.tabExplore）
//  ・圖示 ICON38['lc:mine']：山腳的坑道口、木架、礦堆和鐵鎬
//  ・沒有新的存檔欄位：傳聞記在原本的 G.mapRumors，礦石在 G.ore111，石材在 G.stone
// ============================================================
const MINE170 = {
  LOC: { id: 'mine', name: '西嶺礦場', days: 2, req: 40, month: 1, secret: true,
    desc: '鎮西山腳下的礦場，坑道一條接一條。礦工白天開山，碎石堆裡常混著還沒挑走的礦砂。',
    // [東西, 最少, 最多, 機會]：'stone' 石材、'ore:代號' 礦石（ORE111）
    loot: [['stone', 4, 8, 1], ['ore:tie', 1, 3, 0.45], ['ore:tong', 1, 3, 0.45], ['ore:wujin', 1, 2, 0.2], ['ore:lingjing', 1, 2, 0.2], ['ore:huowen', 1, 1, 0.06]] },
  // 沒有合適被動的人：在礦場每種礦石多幾塊（有被動的寫在技能的 biz.mineOre）。鐵山力氣大，謝夫是機關人、認得好鐵
  FIT: { shan: 1, xiefu: 1 },
};
if (!LOCATIONS.some((l) => l.id === MINE170.LOC.id)) {
  const i = LOCATIONS.findIndex((l) => l.id === 'mist');
  LOCATIONS.splice(i >= 0 ? i + 1 : LOCATIONS.length, 0, MINE170.LOC);
}
MAP_RUMORS.r_mine = { month: 1, src: ['story'], text: '姜鐵兒說，鎮西山腳下有一座「西嶺礦場」。礦工白天開山，碎石堆裡常混著沒挑走的礦砂，看起來跟石頭差不多，懂礦的人才挑得出來。' };
SECRETS.loc.mine = { rumor: 'r_mine', conds: [{ text: '姜鐵兒加入客棧', ok: () => !!G.companions.tie }] };

const Mine170 = {
  // 姜鐵兒在客棧，礦場的傳聞就算聽過了
  sync() {
    if (typeof G === 'undefined' || !G || !G.companions || !G.companions.tie || !G.mapRumors) return;
    if (!Secrets.heard('r_mine')) Secrets.hear('r_mine');
  },
  // 'ore:tie' → 'tie'；不是礦石回傳 null
  oreOf(id) { const m = /^ore:(.+)$/.exec(String(id || '')); return m && ORE111[m[1]] ? m[1] : null; },
  // 這個人在礦場每種礦石多幾塊
  bonus(who) { return Skills.bizVal(who, 'mineOre') + (MINE170.FIT[who] || 0); },
  roll(v) { const f = Math.floor(v); return f + (Math.random() < v - f ? 1 : 0); },
  // 派人畫面的標籤（loc 有礦石、這個人有加成才有）
  tag(who, loc) {
    if (!loc || !(loc.loot || []).some((x) => Mine170.oreOf(x[0]))) return '';
    const v = Mine170.bonus(who);
    if (!(v > 0)) return '';
    const lo = Math.floor(v), hi = Math.ceil(v);
    return lo === hi ? `礦石 +${lo}` : `礦石 +${lo}～${hi}`;
  },
  // 採集結算（state.js 的 State.resolveExpedition 每擲中一樣就問一次）：石材、礦石收進來，回傳「帶回：」後面那一段；是食材回傳 null
  give(who, id, n) {
    if (id === 'stone') {
      const k = Skills.fx([who], 'stone') || 1, s = Math.max(1, Math.round(n * k));
      G.stone = (G.stone || 0) + s;
      return `石材×${s}`;
    }
    const k = Mine170.oreOf(id);
    if (!k) return /^ore:/.test(String(id)) ? '' : null;
    const v = ORE111[k].cat ? 0 : Mine170.bonus(who), m = n + (v > 0 ? Mine170.roll(v) : 0);
    Forge.give(k, m);
    return `${ORE111[k].name}×${m}`;
  },
};
if (typeof window !== 'undefined') window.Mine170 = Mine170;

// 外出頁的地點圖示：山腳的坑道口、木架、礦堆和鐵鎬
ICON38['lc:mine'] = { d: (P) => { P.dots(['.......hm.......', '.....hhmmM......', '....hmmmmmMM....', '...hmmmMmmmmM...', '..hmnnnnnnnnNM..', '..mmNNNNNNNNNMM.', '.hmmnNkkkknNmmM.', '.mmMnNkkkknNmMM.', '.mmMnNkkkknNcMM.', '.mMmnNkkkknNcCy.', '.mMMnNkSSknNcyC.', '.MMMnNSkkSnNcCC.', '..MMMSNNNNSMMMM.', '....SkkkkkkS....'], 0, 1); }, p: ['#dcd0c0', null, null, { h: '#dcd0c0', m: '#b0a090', M: '#6c5c54', n: '#c08848', N: '#744820', k: '#181018', c: '#5cc8e8', C: '#2c7ca8', y: '#ffd858', S: '#64708c' }] };

// ===== [v207guest] 客人的泡泡多幾種感覺：每一桌有自己的性子、同桌一搭一唱、看天氣和時辰說話 =====
// 用途：2026-12-25 作者「顧客的對話氣泡跟怪物的對話氣泡等可以多加幾種不同的感覺」
//  ・TEMPER207：進門那一刻隨機挑一種性子（急性子、客氣、愛聽閒話、嘴刁、精打細算、怕生、大嗓門、累壞了、貪吃、有心事、愛吹牛、微醺），
//    從進門、排隊、點菜到付錢都是同一種；有一半的機會說性子的話，其他照原本的台詞。村童、美食家、仙客、山客不挑性子，另外加了自己的句子（OWN207）
//  ・DUO207：兩個人以上的一桌，吃飯時有一半的機會改成一搭一唱（兩三句輪流說）
//  ・NOW207：下雨下雪、四季、早晚、過節、客滿、樓上雅座、店大店小時才會說的話
//  ・泡泡的樣子跟著說話的方式變（extra.css）：loud 大聲、soft 小聲、mad 生氣、act 動作
//  ・只有畫面上的泡泡（speechOn）會用到，不影響營業的結果。sim.js 的 speak、eating 直接呼叫
const TEMPER207 = {
  hasty: { cls: 'loud', not: ['elder', 'taoist'], L: {
    arrive: ['快快快，有什麼現成的？', '坐哪？這裡？那我坐了。'], arriveLodge: ['住一晚，天不亮就走。'],
    queueWait: ['前面到底還有幾桌？', '站著吃也行，先給我上菜！'], queueQuit: ['我數到三！……走了！'], full: ['加張凳子不行嗎？'],
    order: ['{dish}！現在就下鍋！', '{dish}，越快越好！'], foodWait: ['我自己進廚房端行不行？', '半生不熟也行，先端上來！'], foodQuit: ['我餓到都不餓了！走了！'],
    chatter: ['呼、呼……燙！好吃！燙！', '吃完還得趕三個地方。'], star5: ['好吃！錢放桌上，走了！'], star4: ['好，夠快也夠香。'], star3: ['飽了，走。'], star2: ['我一路跑來就為了吃這個？'],
    checkin: ['鑰匙給我就行，房間我自己找。'] } },
  polite: { not: [], L: {
    arrive: ['打擾了，還有位子嗎？', '有勞帶個路。'], arriveLodge: ['天晚了，方便讓我住一晚嗎？'],
    queueWait: ['不要緊，我站一會兒。', '您先請，我不趕。'], queueQuit: ['不好意思，我實在等不下去了。'], full: ['客滿啦？生意興隆，我改日再來。'],
    order: ['麻煩您，來一份{dish}。', '方便的話，我想嚐嚐{dish}。'], foodWait: ['請問一下，我那道菜還在做嗎？'], foodQuit: ['抱歉，我有事要先走了。'],
    chatter: ['廚房的師傅辛苦了。', '這茶是誰泡的？替我道聲謝。'], star5: ['多謝招待，這頓飯我會記很久。'], star4: ['很合胃口，多謝。'], star3: ['還可以的，多謝。'],
    star2: ['這道……可能是我吃不慣。'], star1: ['呃……我先告辭了。'], checkin: ['給您添麻煩了，我想住一晚。'], noMenu: ['我再想想，打擾了。'] } },
  gossip: { not: ['taoist', 'official'], L: {
    arrive: ['先別上菜，鎮上有什麼新鮮事？', '哎呀，我就猜今天這裡熱鬧。'], queueWait: ['靠門那一桌是不是吵架了？都不動筷子。'], queueQuit: ['站在外頭也聽不到什麼，走了。'],
    full: ['客滿？裡頭到底坐了誰呀？'], order: ['街坊都在誇{dish}，我倒要嚐嚐。'], foodWait: ['菜還沒來？那我再說一段。'],
    chatter: ['你看靠牆那桌，那個人一直在擦汗。', '我是聽我表姨說的，你可別往外傳。', '那一位昨天也是一個人來的。'],
    star5: ['等著吧，明天全鎮都會知道這裡好吃。'], star4: ['菜好吃，人也好看。'], star2: ['這一頓我可要跟街坊好好說說。'], checkin: ['給我一間看得到大街的房。'], down: ['昨晚隔壁房聊到半夜，我全都聽見了。'] } },
  picky: { not: ['farmer', 'soldier'], L: {
    arrive: ['碗筷先拿去燙一遍。', '我只吃剛起鍋的。'], queueWait: ['等這麼久，最好值得。'], full: ['沒位子就算了，也省得我失望。'],
    order: ['{dish}，鹽只要半撮，蔥不要。', '{dish}。火候過了我會退的。'], foodWait: ['做這麼久，火候早就過頭了吧？'],
    chatter: ['醋放早了，酸味浮在上面。', '這塊切得比那塊厚半分。', '嗯……挑不出毛病，真不習慣。'],
    star5: ['我挑嘴挑了半輩子，今天沒話說。'], star4: ['差一點點。那一點點我就不說了。'], star3: ['刀工可以，火候再練。'], star2: ['這鍋油用幾天了？我一聞就知道。'], star1: ['好好的食材，可惜了。'],
    checkin: ['枕頭要高的，茶要溫的。'], noMenu: ['這張菜單，我連一道都挑不出來。'] } },
  thrifty: { not: ['official', 'lady', 'merchant'], L: {
    arrive: ['白飯添第二碗要不要錢？', '門口的價牌我看了三天才進來的。'], queueWait: ['反正站著不用錢。'], full: ['也好，省下一頓。'],
    order: ['{dish}，分量要給足啊。', '{dish}……好吧，今天就奢侈一回。'], foodWait: ['茶水不收錢吧？那我再喝一碗。'],
    chatter: ['這一塊肉算起來要兩文錢，慢慢嚼。', '剩的給我包起來，還能再吃一頓。', '湯汁別倒，我要拌飯。'],
    star5: ['一文錢都沒白花！'], star4: ['划算。'], star3: ['這個錢，回家能煮兩頓了。'], star2: ['能不能退一半？'], star1: ['退錢！'],
    noMenu: ['我算了三遍，還是吃不起。', '這一盤夠我買一斗米了。'], checkin: ['最便宜的那間。', '有沒有通鋪？'], downCheckout: ['蠟燭頭我帶走了，反正也付過錢。'] } },
  shy: { cls: 'soft', not: ['official', 'escort', 'soldier', 'merchant', 'artist'], L: {
    arrive: ['那個……還、還有位子嗎？', '我坐角落就好。'], arriveLodge: ['請、請問還有房間嗎？'], queueWait: ['（低頭看鞋尖）', '沒關係，我可以等……'], queueQuit: ['還是……下次再來好了。'],
    full: ['好多人……我還是走吧。'], order: ['我、我要{dish}……謝謝。', '{dish}……不好意思，有嗎？'], foodWait: ['是不是忘了我的……算了，再等等。'], foodQuit: ['（把茶錢放在桌上，悄悄走了）'],
    chatter: ['（吃得很小口）', '好吃……咦，我剛才說出聲了嗎？'], star5: ['很、很好吃！……我說完了。'], star4: ['我還會來的……坐一樣的位子。'], star3: ['嗯……還可以。'],
    star2: ['有一點點鹹……沒事沒事。'], star1: ['（喝了三大口水）'], checkin: ['有沒有……旁邊沒人的房間？'], noMenu: ['對、對不起，我走錯了。'] } },
  loud: { cls: 'loud', not: ['lady', 'scholar', 'doctor', 'taoist'], L: {
    arrive: ['我來啦！有什麼好吃的統統報上來！', '哈哈，這香味在橋頭就把我勾來了！'], queueWait: ['裡面的慢慢吃！我們外頭的撐得住！'], queueQuit: ['撐不住啦！下回再來！'],
    full: ['人這麼多！好事！我明天再來！'], order: ['{dish}！大盤的！', '小二！{dish}！聽見沒！'], foodWait: ['灶上的！加把勁啊！'], foodQuit: ['肚子叫得比我還大聲！不等了！'],
    chatter: ['哈哈哈！這才叫吃飯！', '來來來，碰一個！', '哎，就是這個味道！'], star5: ['痛快！全鎮就屬你們家最好！'], star4: ['吃得好！筷子都捨不得放！'],
    star3: ['還行！下回再加把勁！'], star2: ['哎呀，今天廚子沒睡醒吧！'], star1: ['我的娘啊，這是什麼！'], checkin: ['住一晚！先說好，我會打呼！'], down: ['早啊！各位早啊！'] } },
  tired: { cls: 'soft', not: ['official', 'lady'], L: {
    arrive: ['給我個位子就好，先坐下再說……', '終於到了……'], arriveLodge: ['床在哪裡？'], queueWait: ['我靠著牆睡一下，輪到了叫我。'], queueQuit: ['腿不聽話了，回家吧。'],
    full: ['連坐的地方都沒有啊……'], order: ['{dish}……再給我一壺濃茶。', '隨便……那就{dish}吧。'], foodWait: ['（筷子握在手裡，人睡著了）', '眼皮在打架了……'], foodQuit: ['不吃了……回去睡覺。'],
    chatter: ['這口熱的吃下去，人才醒過來。', '再坐一會兒就好，一會兒。'], star5: ['活過來了……多謝。'], star4: ['吃完這頓，明天又能做工了。'], star3: ['有得吃就好。'],
    star2: ['今天真是什麼都不順。'], checkin: ['明早別叫我，拜託。'], down: ['我睡了多久？', '再睡半個時辰就好了……'] } },
  glutton: { not: ['taoist', 'lady'], L: {
    arrive: ['我餓了一天，就等這一頓！', '廚房在哪？我聞聞就好。'], queueWait: ['剛才端過去的是什麼？我也要那個。'], full: ['那我站著吃行不行？'],
    order: ['{dish}！飯要堆成尖的！', '{dish}，先來一份，等一下再叫！'], foodWait: ['再不來，我要啃筷子了。'], foodQuit: ['餓過頭了……我去啃饅頭。'],
    chatter: ['這盤底的醬汁拿來配飯！', '還吃得下，真的。', '（嘴裡這口還沒吞，眼睛已經在看下一盤）'],
    star5: ['肚子圓得站不起來，扶我一把。'], star4: ['好吃！包兩份我帶回去當宵夜！'], star3: ['飯很香，菜嘛……飯很香。'], star2: ['連我都吃不完，你們想想。'], star1: ['我什麼都吃，就這個不行。'],
    noMenu: ['想吃的都沒有……白餓了。'], lodgerMeal: ['早飯有幾樣？每樣都來。'], down: ['我是被香味叫醒的。'] } },
  worry: { cls: 'soft', not: ['escort', 'soldier'], L: {
    arrive: ['找個安靜的位子，我坐坐就走。'], arriveLodge: ['今晚先不回去了。'], queueWait: ['等就等吧，回去也沒事做。'], queueQuit: ['算了……我去河邊走走。'],
    order: ['來份{dish}，再來一壺酒。', '{dish}。……兩副碗筷，不，一副就好。'], foodWait: ['（盯著窗外，忘了菜還沒來）'],
    chatter: ['（一封信看完摺起來，又打開看）', '……說了你也不認識。', '吃飽了再想要怎麼開口。'], star5: ['好久沒有吃完一整碗飯了。'], star4: ['多坐一會兒，不要緊吧？'],
    star3: ['心裡有事，吃不出味道，不怪你們。'], star2: ['今天吃什麼都是苦的。'], checkin: ['住一晚。有人來找我，就說我不在。'], back: ['在河邊坐了一下午。'], downCheckout: ['想了一夜，還是回家吧。'] } },
  boast: { only: ['wanderer', 'escort', 'merchant', 'soldier', 'artist', 'farmer', 'elder', 'traveler'], L: {
    arrive: ['你們掌櫃的認識我，真的！', '京城最大的酒樓，我都是走後門進去的。'], queueWait: ['我在別家從來不用排隊。'], full: ['跟裡頭說我來了！……沒聽過？'],
    order: ['{dish}！想當年我一個人吃過八盤。', '來{dish}，跟我上回在京城吃的比比看。'], foodWait: ['要不要我進去指點兩手？'], foodQuit: ['你們會後悔的！我認識很多人！'],
    chatter: ['我跟你們說，那頭老虎看到我就跑！', '當年我一拳……咳，這湯不錯。', '這菜我也會做，懶得動手而已。'],
    star5: ['……好吧，這道我真的不會做。'], star4: ['有我當年七成的功力了。'], star3: ['跟我做的差不多。'], star2: ['我閉著眼做都比這個強。'],
    checkin: ['最好的房！……多少錢？'], noMenu: ['這些我都吃膩了。（捏了捏錢袋）'] } },
  tipsy: { from: 16 * 60, only: ['wanderer', 'escort', 'merchant', 'soldier', 'artist', 'farmer', 'traveler'], L: {
    arrive: ['嗝……這家的門怎麼有兩扇？', '再、再喝一壺就好！'], arriveLodge: ['回不了家了，嗝，家會動。'], queueWait: ['隊伍怎麼一直在晃啊？'], queueQuit: ['不排了，嗝，我去跟月亮喝。'],
    order: ['{dish}！嗝，兩份！……一份，我看錯了。'], foodWait: ['菜來了沒？……哦，這是我的手。'], foodQuit: ['走……咦，門呢？'],
    chatter: ['我沒醉。這張桌子醉了。', '月亮怎麼這麼低……哦，是燈籠。', '老兄！……你不是我老兄。'],
    star5: ['好吃！掌櫃的，我們結拜！'], star4: ['嗝，好菜。'], star3: ['嚐不出來，嗝。'], star2: ['這酒裡怎麼有菜？'], checkin: ['給我一間……不會轉的房。'] } },
};
// 不挑性子的四種客人：各加幾句不同口氣的
const OWN207 = {
  kid: { arrive: ['我自己帶錢來的！娘不知道！', '我可以坐高高的那張凳子嗎？'], order: ['我要{dish}！大碗的！', '{dish}！……飯可以不要嗎？'], full: ['那我明天第一個來！'], queueQuit: ['我要回家找娘！'],
    chatter: ['你看，筷子可以放在鼻子上！', '這塊要留給弟弟。', '我會數到一百了！一、二、三、五……'], foodWait: ['我先去看貓，菜好了叫我！'], star5: ['盤子被我吃得亮晶晶的！'], star1: ['呸！'] },
  critic: { arrive: ['不必招呼，當我是普通客人。', '先說好，我不認得你們掌櫃。'], order: ['{dish}。做得如何，一口便知。', '先來{dish}，看看底子。'], full: ['客滿。這兩個字我先記一筆。'],
    foodWait: ['等了多久，我也會寫進去。'], foodQuit: ['沒吃到，這一頁先空著。'], chatter: ['我師父的舌頭分得出井水和河水，我還差得遠。', '（舀起一匙湯，對著光看了看）'],
    critic: ['盤子擦得乾淨，加一筆。', '……再來一份。別誤會，我是要查證。', '（寫了三行，又塗掉兩行）'] },
  immortal: { arrive: ['先把雲收好再進門，免得弄濕地板。', '小友，我有銅錢，真的銅錢。'], order: ['{dish}。三百年前也叫這個名字嗎？'], full: ['無妨，我明年再來。'], foodQuit: ['緣分未到，告辭。'],
    chatter: ['這雙筷子再用二十年，就要有靈了。', '方才那陣風是我的鶴在打呵欠。', '（捧著一碗白飯聞了又聞，笑了）'], star1: ['劫數，劫數。'], checkin: ['給我一間屋頂結實的，夜裡要打坐。'] },
  yao: { arrive: ['我是人。……大家怎麼都在看我？', '門檻要跨過去，不能跳過去，我記得的。'], order: ['{dish}是什麼動物？……喔，是菜。', '我要{dish}，生……熟的。'], full: ['人好多又好香……沒事，我走了。'],
    chatter: ['（筷子拿反了）', '你們吃飯都不用搶的嗎？', '差點把碗也咬下去了。'], foodWait: ['再不來，我要回山上抓……買吃的了。'], foodQuit: ['我回山上吃果子去。'],
    star5: ['（尾巴差點搖出來）好吃！'], star1: ['（齜牙）……咳，失禮。'], down: ['床太軟了，我睡到地上去了。'] },
};
for (const k in OWN207) {
  const T = GUEST_LINES_BY_TYPE[k] || (GUEST_LINES_BY_TYPE[k] = {});
  for (const key in OWN207[k]) T[key] = (T[key] || []).concat(OWN207[k][key]);
}
// 天氣、季節、時辰、店裡的樣子：條件對上才說得出口
const NOW207 = [
  { ok: () => G.weather === 'rain', L: { arrive: ['傘放哪？我這把會滴一地水。', '進來躲雨，順便吃個飯。', '這雨下得真不是時候。'], arriveLodge: ['雨這麼大，今天不走了。'],
    chatter: ['一邊聽雨一邊喝茶，真舒服。', '等雨停了再走，再來一壺茶。', '你們家屋頂不漏吧？'], back: ['鞋子裡全是水。', '傘被風吹翻了三次。'], down: ['外頭還在下啊？'] } },
  { ok: () => G.weather === 'snow', L: { arrive: ['快關門快關門，雪都飄進來了！', '手凍得拿不住筷子了。', '有沒有熱湯？什麼熱湯都行。'], arriveLodge: ['雪都埋到小腿了，今晚不走了。'],
    chatter: ['外頭下著雪，鍋裡冒著煙，真不想走。', '這雪再下，明天的路要封了。'], checkin: ['被子要厚的，給我兩床。'], back: ['外頭好冷……', '眉毛都結霜了。'], down: ['窗子一推，外頭全白了。'] } },
  { ok: () => State.season() === 0, L: { arrive: ['一路上都是花，走著走著就餓了。'], chatter: ['（袖子上沾了兩片花瓣，捨不得拍掉）', '這時候的筍最嫩。'] } },
  { ok: () => State.season() === 1 && G.weather !== 'rain', L: { arrive: ['熱死了熱死了，有沒有涼的？', '太陽好大，進來躲一下。'], chatter: ['蟬叫成這樣，午覺都不用睡了。', '衣服都能擰出水來了。'], back: ['曬到都快脫一層皮了。'] } },
  { ok: () => State.season() === 2, L: { chatter: ['路上的柿子都紅了。', '收完稻子才有空出來吃頓飯。'], back: ['踩了一路的落葉。'] } },
  { ok: () => State.season() === 3 && G.weather !== 'snow', L: { arrive: ['外頭的風跟刀子一樣。', '門簾快放下來，冷。'], chatter: ['捧著這杯熱茶，手才有知覺。'], back: ['外頭好冷……'], checkin: ['有沒有炭盆？'] } },
  { ok: () => State.month() === 12, L: { chatter: ['一年又要過完了。', '年貨還沒辦，腿先走斷了。'] } },
  { ok: () => !!State.festival(), L: { arrive: ['街上好熱鬧，進來歇歇腳。'], chatter: ['今天過節，多叫一道菜。'] } },
  { ok: () => Sim.t < 10 * 60, L: { arrive: ['這麼早，有東西吃了嗎？', '早市逛完了，肚子也空了。'], chatter: ['一大早吃點熱的最舒服。'] } },
  { ok: () => Sim.t >= 11.5 * 60 && Sim.t < 13 * 60, L: { arrive: ['日頭到頭頂了，該吃飯了。', '正好趕上吃飯時間。'] } },
  { ok: () => Sim.t >= 17 * 60, L: { arrive: ['忙到現在才有空吃飯。'], arriveLodge: ['天要黑了，山路不敢走。'], chatter: ['燈一點，菜看起來更香了。', '今天就忙到這裡，明天的事明天再煩。'] } },
  { ok: () => Sim.parties.length >= 8, L: { arrive: ['好多人！這家一定好吃。'], chatter: ['滿堂都是人，說話得用喊的。'] } },
  { ok: (p) => !!p.upstairs, L: { chatter: ['樓上清靜，好說話。', '從這裡看得到整條街。'] } },
  { ok: () => (G.innLevel || 1) <= 2, L: { chatter: ['桌子有點晃，拿塊瓦片墊墊就好。', '店小是小，坐著倒自在。'] } },
  { ok: () => (G.innLevel || 1) >= 5, L: { arrive: ['這麼大的客棧！我沒走錯地方吧？'], chatter: ['這樑柱比我們鎮上的廟還氣派。'] } },
];
// 同桌一搭一唱：一人一句輪流說。any 誰都能說，其他照客人的身分
const DUO207 = {
  any: [
    ['最後一塊歸誰？', '你上回就吃過最後一塊了。'],
    ['這頓算我的。', '上回你也這麼說，結果忘了帶錢。'],
    ['你怎麼老把薑絲挑出來？', '我花錢吃飯，又不是花錢吃薑。'],
    ['小聲點，隔壁桌在看。', '看就看，我又沒吃他們的。'],
    ['辣不辣？', '不辣。', '……你臉都紅了。'],
    ['你吃慢一點。', '你先放下筷子，我就吃慢一點。'],
    ['聽說昨晚後山有怪聲。', '那是你在打呼。'],
    ['這湯跟我煮的比，怎麼樣？', '你想聽真話嗎？', '……不用了。'],
    ['回去還要走二十里。', '那再叫一碗。'],
    ['這個好吃，你嚐嚐。', '你不是說不分人的嗎？'],
    ['別一直看門口，債主不會找到這裡來。', '噓！'],
    ['你那盤給我一口。', '拿你的肉來換。'],
    ['吃完去橋邊走走？', '飽成這樣，走得動再說。'],
    ['三年沒見，你怎麼一點都沒變。', '你倒是寬了一圈。'],
    ['掌櫃的是不是在看我們？', '是在看你那壺茶付錢了沒。'],
    ['我娘問你什麼時候再來家裡坐。', '等她忘了我打破的那口缸。'],
    ['我這碗怎麼見底了？', '你剛才一直說話，我幫你吃了。'],
    ['你看我這樣像不像有錢人？', '像。像欠了很多錢的人。'],
  ],
  farmer: [['你今天砍了幾擔？', '兩擔。', '我三擔，這頓你請。'], ['後坡那棵老松別砍，上頭有個鳥窩。', '曉得，我繞過去了。']],
  kid: [['換你一口！', '你那口比較大！'], ['我的牙齒掉了一顆！', '給我看！……我也要掉！'], ['吃完去抓蟋蟀。', '娘說要先寫字。', '那寫一個字就去。']],
  scholar: [['「學而時習之」，下一句？', '先吃飯。', '不是這一句。'], ['放榜那天你睡得著嗎？', '你別問，我現在就睡不著了。']],
  wanderer: [['你的劍又拿去當了？', '當了劍才有這頓飯。'], ['喝完這壺，我們比一場？', '上回比壞的桌子還沒賠。']],
  taoist: [['道友，這盤裡是不是有肉絲？', '是豆乾。', '……哦，是豆乾。'], ['今晚的晚課你替我唸？', '上個月的你還沒還我。']],
  merchant: [['這批布有三成利，你跟不跟？', '先說好，船沉了算誰的？'], ['你殺價殺到人家老闆都哭了。', '哭完還不是賣了。']],
  lady: [['這支簪子在哪買的？', '不告訴你，上回你就買了一支一樣的。'], ['那戶人家的公子長得倒端正。', '端正是端正，吃飯聲音好大。']],
  official: [['今天那件案子……', '吃飯不談公事。', '那談什麼？'], ['這道有點辣。', '官……咳……官威不能丟，吃。']],
  critic: [['你給幾分？', '你先說。', '不，你先說。']],
  immortal: [['上回一起吃飯是哪一年？', '記不得了，那位廚子的孫子都當曾祖父了。'], ['你的雲停在哪？', '後院。', '別壓著人家曬的衣裳。']],
  traveler: [['地圖拿反了吧？', '難怪走了一天還看得到這座山。'], ['下一個鎮還有多遠？', '你昨天也問過，還是那麼遠。']],
  escort: [['車上那口箱子剛才是不是動了？', '你別嚇我。', '……我說真的。'], ['輪到誰出去看車？', '猜拳。']],
  elder: [['你上回也點這道。', '我上回點的是那道。', '……那是誰記錯了？'], ['你牙還剩幾顆？', '夠啃這塊就行。']],
  artist: [['等一下那個倒立你來。', '我剛吃飽！'], ['嗓子怎麼啞了？', '昨天唱了三遍，賞錢只給一遍的。']],
  soldier: [['伍長說酉時以前要回營。', '那還能再添兩碗飯。'], ['你家信上都寫些什麼？', '寫我在這裡吃得很好。', '今天總算沒騙人。']],
  doctor: [['你看隔壁那位的氣色……', '別在吃飯的時候替人看病。'], ['這湯裡有當歸、黃耆。', '還有蔥。']],
  yao: [['你的耳朵露出來了。', '……現在呢？', '尾巴。'], ['筷子要兩根一起用。', '那另外兩根給誰？']],
};
const Guest207 = {
  K: { temper: 0.5, now: 0.22, duo: 0.5, gap: 1700 },
  // 這一桌的性子（進門說第一句話時決定，之後不變）；沒有就是 ''
  of(p) {
    if (!p || !p.type) return '';
    if (p.mood207 == null) {
      const ks = OWN207[p.type] ? [] : Object.keys(TEMPER207).filter((k) => {
        const T = TEMPER207[k];
        return !(T.only && !T.only.includes(p.type)) && !(T.not && T.not.includes(p.type)) && !(T.from && Sim.t < T.from);
      });
      p.mood207 = ks.length ? U.pick(ks) : '';
    }
    return p.mood207;
  },
  // 這一次要不要改說性子的話、或看天氣時辰的話；不改就回傳 null，照原本的台詞
  lines(m, key) {
    const p = m && m.party;
    if (!p) return null;
    const T = TEMPER207[Guest207.of(p)], K = Guest207.K;
    if (T && T.L[key] && Math.random() < K.temper) return T.L[key];
    if (Math.random() >= K.now) return null;
    const out = [];
    for (const n of NOW207) if (n.L[key] && n.ok(p)) out.push(...n.L[key]);
    return out.length ? out : null;
  },
  // 泡泡的樣子（extra.css 的 .say.loud／.soft／.mad／.act）
  cls(m, key, text) {
    if (/^（[^（）]*）$/.test(text || '')) return 'act';
    const p = m && m.party;
    if (!p) return '';
    const T = TEMPER207[Guest207.of(p)], c = (T && T.cls) || '';
    if (['queueQuit', 'foodQuit', 'star1', 'star0'].includes(key) && c !== 'soft' && p.mood207 !== 'polite') return 'mad';
    return c;
  },
  // 同桌一搭一唱。回傳 true 就不用再說單人的閒聊
  duo(sim, p) {
    if (!sim.speechOn || !p || p.members.length < 2 || Math.random() >= Guest207.K.duo) return false;
    const own = DUO207[p.type], D = U.pick(own && Math.random() < 0.5 ? own : p.type === 'kid' ? DUO207.kid : DUO207.any);
    const a = U.pick(p.members), b = U.pick(p.members.filter((x) => x !== a));
    D.forEach((s, i) => {
      const [m, to] = i % 2 ? [b, a] : [a, b];
      // 客人之間說的「你」看對方是男是女，不跟著主角的性別變
      const t = s.replace(/你(?!們)/g, to.look && to.look.g === 'f' ? '妳' : '{你}');
      const say = () => { if (sim.parties && sim.parties.includes(p) && p.state === 'eating') sim.speak(m, [t], { pri: i ? 1 : 0 }); };
      if (i) setTimeout(say, Guest207.K.gap * i); else say();
    });
    return true;
  },
};
if (typeof window !== 'undefined') window.Guest207 = Guest207;

// ===== [v213ore] 礦石的奇遇：祕境、河邊、村裡、店裡都可能遇到跟礦石有關的事（可以重複遇到） =====
// 用途：作者 2026-12-26「讓礦石能獲取的途徑變多一點（打怪、採集、探索、趣聞等），但要平衡，後山礦場還是能拿低級礦石最多的地方」
//  ・打怪、採集、搜刮、冒險隊多出來的低級礦石寫在上面的 FORGE111.LOW（[v111forge]）；這一段是奇遇和店裡的事件
//  ・姜鐵兒加入以後才會遇到（跟礦石一樣）；同一趟同一件只遇到一次，每一輪都能再遇到
//  ・祕境奇遇 ORE213（EX_EVENTS）
//    v213_ore_cart  翻倒的礦車      後山礦坑 q2、q3
//    v213_ore_vein  露出來的礦脈    荒山古墓 g2、狐仙古林 f3（姜鐵兒同行多一個選項）
//    v213_ore_arms  生鏽的兵器堆    荒山古墓 g4、孤峰劍冢 j1、虎牢古關 h1
//    v213_ore_gear  鬆掉的齒輪      偃師地宮 y1、y2
//    v213_ore_star  還溫著的小坑    摘星台 x1、x2
//    v213_ore_wreck 泡爛的貨箱      歸墟海眼 gx1
//    v213_ore_mirror 鏡子裡的礦石   鏡淵 jy1
//    v213_ore_pan   淘砂的老人      桃溪河畔、桃溪碼頭
//    v213_ore_junk  收破銅爛鐵的擔子 桃溪夜市、桃溪村口
//  ・店裡的事件 BIZ213：e213_miner 拿礦砂抵飯錢、e213_iron 少了買主的生鐵、e213_kid 會發亮的石頭
const Ore213 = {
  on() { return Forge.on(); },
  // 拿 n 塊低級礦石（p2：每一塊是良品的機會），回傳「（玄鐵砂 ×2、赤銅砂 ×1）」；在祕境裡會算進這一趟的收穫
  take(n, p2 = 0) {
    const got = {}, r = typeof Explore !== 'undefined' && Explore.run ? Explore.run : null;
    const a = Forge.lowOre(p2), b = Forge.lowOre(p2);
    for (let i = 0; i < n; i++) { const k = i % 2 ? b : a; got[k] = (got[k] || 0) + 1; }
    for (const k in got) Forge.give(k, got[k], r);
    return `（${Object.keys(got).map((k) => `${ORE111[k].name} ×${got[k]}`).join('、')}）`;
  },
};
Object.assign(EX_EVENTS, {
  v213_ore_cart: { floors: ['q2', 'q3'], weight: 2, cond: Ore213.on, make: (x) => ({
    title: '翻倒的礦車', text: '坑道轉彎的地方翻著一輛礦車，四個輪子朝天，車斗裡的礦砂撒了一地，跟泥水混在一起。',
    choices: [
      { text: '蹲下來慢慢挑（體力 -6）', fn: () => { x.stamina(-6); return `大家圍著那灘泥水，一把一把淘，淘到手指都皺了。裝起來掂一掂，還真不少。${Ore213.take(U.randInt(4, 5), 0.2)}`; } },
      { text: '抓兩把就走', fn: () => `你在最上面抓了兩把，抖掉泥水，塞進布袋裡。${Ore213.take(2)}` },
    ] }) },
  v213_ore_vein: { floors: ['g2', 'f3'], weight: 2, cond: Ore213.on, make: (x) => ({
    title: '露出來的礦脈', text: '前陣子的{季:大雨沖掉|大雨沖掉|大雨沖掉|大雪壓垮}了一片土，底下的石頭露出一條暗紅色的紋路。拿指甲一刮，刮下一層細細的粉。',
    choices: [
      ...(x.with('tie') ? [{ text: '讓姜鐵兒敲', fn: () => { x.affTo('tie', 3); return `姜鐵兒把耳朵貼在石頭上，拿錘子敲了三下，指著旁邊一塊不起眼的灰石頭：「紅的那條是空的，東西在這裡面。」一錘下去，石頭裂成兩半，斷面亮晶晶的。${Ore213.take(4, 0.5)}（姜鐵兒好感 +3）`; } }] : []),
      { text: '拿石頭敲幾塊下來（體力 -8）', fn: () => { x.stamina(-8); return `你敲到手都麻了，總算敲下來幾塊。${Ore213.take(3, 0.35)}`; } },
      { text: '趕路要緊', fn: () => '你拍掉手上的紅粉，記住了這個地方，繼續往前走。' },
    ] }) },
  v213_ore_arms: { floors: ['g4', 'j1', 'h1'], weight: 2, cond: Ore213.on, make: (x) => ({
    title: '生鏽的兵器堆', text: '路邊堆著一堆舊兵器，刀口缺的缺、槍頭斷的斷，鏽得黏成了一團。最底下幾把還沒有鏽透，敲起來聲音很脆。',
    choices: [
      { text: '挑沒鏽透的帶回去熔', fn: () => `挑挑揀揀，把還能用的幾塊鐵包了起來。剩下的，你們照原來的樣子堆好。${Ore213.take(3, 0.35)}` },
      { text: '一把一把擺整齊，不拿', fn: () => { x.exp(20); x.aff(2); return '用過這些兵器的人，早就不在了。大家默默把刀槍排成一排，才接著往前走。（經驗 +20、同行夥伴好感 +2）'; } },
    ] }) },
  v213_ore_gear: { floors: ['y1', 'y2'], weight: 2, cond: Ore213.on, make: (x) => ({
    title: '鬆掉的齒輪', text: '牆上一整排齒輪停著不動，有幾顆已經鬆了，用手一撥就晃。地上掉了兩顆，拿起來很重。',
    choices: [
      { text: '撿地上的', fn: () => `兩顆齒輪撞在一起，噹的一聲，整條迴廊都聽得見。你們站住等了一會兒，什麼都沒有來。${Ore213.take(2, 0.7)}` },
      { text: '連牆上鬆的也拆下來（體力 -8）', fn: () => { x.stamina(-8); return `拆到第三顆，牆裡「喀」的一聲，整排齒輪往下滑了半格。大家手忙腳亂退開，再也沒有人敢伸手。${Ore213.take(4, 0.6)}`; } },
    ] }) },
  v213_ore_star: { floors: ['x1', 'x2'], weight: 2, cond: Ore213.on, make: (x) => ({
    title: '還溫著的小坑', text: '草地上燒出一個臉盆大的小坑，邊上的草都焦了。坑底躺著幾塊黑漆漆的石頭，手伸過去，還有一點溫度。',
    choices: [
      { text: '用布包起來帶走', fn: () => `布角燙出一個小洞，你換了隻手繼續捧著。${Ore213.take(3, 0.6)}` },
      { text: '等石頭涼了，坐下來看一會兒星星', fn: () => { x.stamina(8); return `天上又滑過去兩顆，落在很遠的地方。等石頭涼了，你挑了最小的一塊收進布袋。（體力 +8）${Ore213.take(1, 0.6)}`; } },
    ] }) },
  v213_ore_wreck: { floors: ['gx1'], weight: 2, cond: Ore213.on, make: (x) => ({
    title: '泡爛的貨箱', text: '沙子裡埋著半個貨箱，木板泡得一捏就碎。箱子上還看得出「生鐵」兩個字，不知道是哪一年、哪一條船要送去哪裡的。',
    choices: [
      { text: '把箱子挖出來（體力 -8）', fn: () => { x.stamina(-8); return `最上面一層鏽得一碰就碎，底下幾塊倒還好好的。${Ore213.take(U.randInt(4, 5), 0.2)}`; } },
      { text: '撿露在外面的', fn: () => `你從木板縫裡摳出兩塊，沙子馬上又把洞填滿了。${Ore213.take(2, 0.2)}` },
    ] }) },
  v213_ore_mirror: { floors: ['jy1'], weight: 2, cond: Ore213.on, make: (x) => ({
    title: '鏡子裡的礦石', text: '碎鏡子裡照出一堆礦石，回頭一看，身後的地上什麼都沒有。',
    choices: [
      { text: '伸手到鏡子裡拿', fn: () => `手伸進去，涼得像伸進井水裡。摸到什麼就抓什麼，抽回來一看，手裡真的握著東西。鏡子裡的那個你，手上空空的。${Ore213.take(3, 0.6)}` },
      { text: '不碰鏡子裡的東西', fn: () => { x.exp(20); return '你把手收回來。鏡子裡的那個你也把手收回去，慢了半拍。（經驗 +20）'; } },
    ] }) },
  v213_ore_pan: { floors: ['river', 'mk_dock'], weight: 2, cond: Ore213.on, make: (x) => ({
    title: '淘砂的老人', text: '一位老人捲著褲管站在水裡，拿一個木盆晃來晃去，把水和細沙慢慢晃掉。看見有人來，老人把盆子遞過來：「看，黑的是鐵，紅的是銅。一個晚上也就這麼一小把。」',
    choices: [
      { text: '幫老人淘一會兒（體力 -5）', fn: () => { x.stamina(-5); return `晃了半天，你盆子裡只剩下沙子。老人笑得直拍大腿，從自己的袋子裡倒了一些給你：「工錢，拿去。」${Ore213.take(2)}`; } },
      { text: '跟老人買一小袋（-90 文）', req: () => x.G.money >= 90, reqText: '銀兩不足', fn: () => { x.money(-90); return `老人把袋口紮緊，又解開，多抓了一把放進去：「你們客棧的麵給得多，我也給得多。」${Ore213.take(3)}`; } },
      { text: '站在岸邊聊兩句', fn: () => '老人說，上游的山裡一定有礦，可惜走不動了，只能在這裡等它自己流下來。' },
    ] }) },
  v213_ore_junk: { floors: ['market', 'mk_gate'], weight: 2, cond: Ore213.on, make: (x) => ({
    title: '收破銅爛鐵的擔子', text: '一個挑擔子的人把一堆破鍋、斷鏟子倒在地上慢慢挑，看見你停下來，立刻站直了：「都是好鐵！熔一熔就跟新的一樣。一袋一百文，要不要？」',
    choices: [
      { text: '買一袋（-100 文）', req: () => x.G.money >= 100, reqText: '銀兩不足', fn: () => { x.money(-100); return `袋子提起來沉甸甸的。回去倒出來一看，裡面還混了一把缺角的湯勺。${Ore213.take(3, 0.2)}`; } },
      { text: '自己蹲下來挑（-160 文）', req: () => x.G.money >= 160, reqText: '銀兩不足', fn: () => { x.money(-160); return `你一塊一塊拿起來敲，聲音悶的不要。挑擔子的人越看越不是滋味：「早知道你懂，我就不倒出來了。」${Ore213.take(3, 0.8)}`; } },
      { text: '搖搖頭走開', fn: () => '那人也不生氣，把一口破鍋敲得噹噹響，轉頭去招呼下一位。' },
    ] }) },
});
const BIZ213 = (function () {
  const at = (t) => () => Forge.on() && Sim.parties && Sim.parties.some((p) => p.table && ['toSeat', 'ordering', 'waitFood', 'eating'].includes(p.state) && t.includes(p.type));
  return [
    { id: 'e213_miner', cond: at(['traveler', 'farmer']), make: (ctx) => ({ title: '拿礦砂抵飯錢',
      text: '一位客人吃完飯，把身上的口袋全翻了出來，臉一路紅到脖子，最後把一個小布袋放在桌上：「掌櫃的，礦上的工錢還沒發……這袋礦砂，可以抵這頓飯錢嗎？」',
      choices: [
        { text: '收下礦砂（-40 文）', req: () => ctx.G.money >= 40, reqText: '銀兩不足', fn: () => { ctx.money(-40); return `你收下那袋礦砂，把這頓飯的帳銷了。那人鬆了一口氣，臨走前還教你怎麼看礦砂的好壞。${Ore213.take(3)}`; } },
        { text: '這頓算我請（-40 文）', req: () => ctx.G.money >= 40, reqText: '銀兩不足', fn: () => { ctx.money(-40); ctx.rep(4); return '那人愣住了，把布袋收好，對你深深鞠了一個躬。隔壁桌的客人看在眼裡，多點了一壺酒。（名聲 +4）'; } },
        { text: '請客人回去拿錢', fn: () => { ctx.rep(-1); return '那人低著頭出了門。到了傍晚，門檻上多了一個紙包，裡面是這頓的飯錢。（名聲 -1）'; } },
      ] }) },
    { id: 'e213_iron', cond: at(['escort', 'merchant']), make: (ctx) => ({ title: '少了買主的生鐵',
      text: '門口停著一輛車，押車的人坐在桌邊嘆氣：「說好要買的人跑了，這半箱生鐵總不能再拉回去。掌櫃的，我便宜賣，要不要？」',
      choices: [
        { text: '買下來（-260 文）', req: () => ctx.G.money >= 260, reqText: '銀兩不足', fn: () => { ctx.money(-260); return `兩個人合力才把箱子抬進後院。押車的人心情一好，又加點了一盤肉。${Ore213.take(6, 0.35)}`; } },
        { text: '替他問問在座的客人', fn: () => { ctx.rep(2); return '有位客人的表哥就是打鐵的，當場寫了地址。押車的人把紙條收好，連說了好幾聲謝。（名聲 +2）'; } },
      ] }) },
    { id: 'e213_kid', cond: at(['kid']), make: (ctx) => ({ title: '會發亮的石頭',
      text: '村童把一塊石頭舉得高高的，踮著腳往櫃檯上放：「掌櫃的，這個會發亮！可以換糖嗎？」',
      choices: [
        { text: '用一把糖換石頭（-5 文）', fn: () => { ctx.money(-5); ctx.rep(1); return `村童把糖全塞進嘴裡，兩邊臉頰鼓鼓的，跑到門口又跑回來：「後山還有！我明天再撿！」（名聲 +1）${Ore213.take(1, 0.8)}`; } },
        { text: '給糖，石頭讓孩子自己留著（-5 文）', fn: () => { ctx.money(-5); ctx.rep(3); return '村童看看糖，又看看石頭，決定兩樣都放進同一個口袋。旁邊的客人都笑了。（名聲 +3）'; } },
      ] }) },
  ];
})();
(function () {
  const base = BUSINESS_EVENTS.filter((e) => !e.v52 && !e.v104 && !e.v166);
  const w = base.length ? Math.round(base.reduce((s, e) => s + (e.weight || 1), 0) / base.length * 60) / 100 : 1;   // 跟 v166 的事件一樣多
  for (const e of BIZ213) if (!BUSINESS_EVENTS.some((b) => b.id === e.id)) BUSINESS_EVENTS.push(Object.assign({ weight: w, v213: true }, e));
})();

// ===== [v230biz] 營業中事件多五種：夥計的事、斷案、看天氣和節日、灶房和鎮上、分兩段的事 =====
// 用途：作者 2026-12-28「新增更多種類的經營事件/住客事件/客人對話」
//  ・夥計的事 STAFF230：32 位夥伴一人一件，那位夥伴今天在店裡上工（那個崗位）才會出現
//  ・斷案 ev230 的 j_ 開頭：看文字裡的線索選，選對、選錯結果不一樣
//  ・天氣 w_、節日 f_、灶房和鎮上 k_、時段 h_ 開頭
//  ・分兩段的事 c_ 開頭：第一段選完記在 G.ev230.ch，過幾天才會遇到第二段（日子到了比較容易抽到）
//  ・出現的次數不變：一樣是每天最多一件，跟原本的事件一起抽；同一件 45 天內不會再出現（G.ev230.seen，舊存檔沒有就從空的開始）
//  ・句子都經過 Gender.tx（'narr'）：{你} 是對客人或夥伴說的「你」，不跟著主角變
const Ev230 = {
  GAP: 45,
  st() { const S = G.ev230 || (G.ev230 = {}); S.seen = S.seen || {}; S.ch = S.ch || {}; return S; },
  fresh(id) { const d = Ev230.st().seen[id]; return !Number.isFinite(d) || G.day - d >= Ev230.GAP; },
  tx(t, who) { return Gender.tx(t, who || 'narr'); },
  // 店裡坐著哪一種客人（f 另外的條件）
  seat(t, f) { return () => !!Sim.parties && Sim.parties.some((p) => p.table && ['toSeat', 'ordering', 'waitFood', 'eating'].includes(p.state) && (!t || t.includes(p.type)) && (!f || f(p))); },
  // 這位夥伴今天有沒有在這些崗位上（早上還在睡的不算）
  on(id, jobs) { return !!Sim.workers && Sim.workers.some((w) => w.id === id && !w.late && !w.wake159 && (!jobs || jobs.includes(w.job))); },
  fest(name) { const f = State.festival(); return !!f && f.name === name; },
  give(id, n) { G.stock[id] = (G.stock[id] || 0) + n; },
  sta(n) { const c = G.companions.player; c.stamina = U.clamp(Math.round(c.stamina + n), 0, State.maxSta('player')); },
  aff(id, n) { const c = G.companions[id]; if (c) Aff.add(c, n); return `${State.name(id)}好感 +${n}`; },
  later(days, o) { (G.pending || (G.pending = [])).push(Object.assign({ day: G.day + days }, o)); },
  // 要花錢的選項
  pay(n) { return { req: () => G.money >= n, reqText: '銀兩不足' }; },
  // 分兩段的事：set 第一段選完；due 第二段的日子到了沒；end 結束
  set(k, days, v) { Ev230.st().ch[k] = { d: G.day + days, v }; },
  due(k) { const c = Ev230.st().ch[k]; return !!c && Number.isFinite(c.d) && G.day >= c.d; },
  idle(k) { return !Ev230.st().ch[k]; },
  end(k) { const c = Ev230.st().ch[k]; delete Ev230.st().ch[k]; return c ? c.v : null; },
};
// ---- 夥計的事：[夥伴, 崗位, 標題, 開頭, (c)=>選項, 另外的條件]。HALL 是在外場的崗位 ----
const HALL230 = ['waiter', 'desk', 'cleaner'];
const STAFF230 = [
  ['lian', ['cook'], '廚房裡的哭聲', '一位客人急急忙忙跑到櫃檯：「掌櫃的，廚房裡有人在哭！」你探頭一看，阿蓮守著半籮筐蔥頭，一邊切，一邊拿袖子擦眼淚。', (c, E) => [
    { text: '請那位客人自己進去看', fn: () => { c.allSat(4); return '客人進去不到半刻，也紅著眼睛出來了。隔壁桌問怎麼了，客人說不出話，一直擺手，旁邊幾桌全笑了出來。（在座客人滿意度 +4）'; } },
    { text: '進廚房幫忙切（體力 -5）', fn: () => { E.sta(-5); return `你們兩個對著那半籮筐蔥頭一起哭。阿蓮吸著鼻子說：「少掌櫃……你切得好大塊。」（${E.aff('lian', 3)}）`; } }]],
  ['qing', HALL230, '會轉的抹布', '蘇嵐擦桌子，抹布在手上轉了三圈才落到桌面。旁邊的客人看直了眼，拍著桌子喊再來一次。', (c, E) => [
    { text: '讓蘇嵐再來一次', fn: () => { if (Math.random() < 0.7) { c.allSat(5); return '這一次抹布轉了五圈才落下來，桌面擦得乾乾淨淨，連在外頭排隊的人都探頭進來看。（在座客人滿意度 +5）'; } c.allSat(2); c.rep(2); return '抹布轉到第四圈飛了出去，不偏不倚蓋在那位客人頭上。客人掀開一角：「……再來一次？」（在座客人滿意度 +2、名聲 +2）'; } },
    { text: '請蘇嵐好好擦', fn: () => `蘇嵐應了一聲，老老實實地擦。擦到最後一張，手腕還是忍不住轉了一圈。（${E.aff('qing', 2)}）` }]],
  ['mo', HALL230, '對街的匾', '白墨走到門口，忽然停下來，盯著對街的招牌看：「那塊匾，寫錯了一個字。」對街的掌櫃正好站在匾底下。', (c, E) => [
    { text: '讓白墨過去說一聲', fn: () => { c.rep(4); return `白墨行了個禮，把那個字寫在紙上遞過去。對街的掌櫃看了半天：「這塊匾掛了九年，怎麼都沒有人告訴我！」（名聲 +4、${E.aff('mo', 2)}）`; } },
    { text: '先把店裡的事做完', fn: () => { c.allSat(1); return '白墨回去做事。走三步，回頭看一眼；再走三步，又回頭看一眼。（在座客人滿意度 +1）'; } }]],
  ['miao', HALL230, '盆栽告的狀', '青苗蹲在窗邊的盆栽前面一直點頭，然後跑到一位客人旁邊：「它說，{你}上次把茶倒在它身上，好燙喔。」那位客人的臉一路紅到耳朵。', (c, E) => [
    { text: '請客人幫盆栽換一盆土', fn: () => { c.allSat(3); return `客人捲起袖子，跟青苗一起蹲在窗邊挖土。換好了，青苗又聽了一會兒：「它說算了。」（在座客人滿意度 +3、${E.aff('miao', 3)}）`; } },
    Object.assign({ text: '送上一杯新茶（-5 文）', fn: () => { c.money(-5); c.rep(2); return '這一回，客人一滴都沒剩，喝完還把杯子倒過來給盆栽看。（名聲 +2）'; } }, E.pay(5))]],
  ['shan', HALL230, '一巴掌的招呼', '鐵山照走鏢的老習慣，在客人背上拍了一下：「兄弟，多吃點！」客人一頭栽進了湯碗裡。', (c, E) => [
    Object.assign({ text: '遞上毛巾，湯重上一碗（-12 文）', fn: () => { c.money(-12); c.rep(3); return '客人把臉擦乾淨，倒先笑了：「這湯，我從臉到肚子都嚐過了，好喝。」（名聲 +3）'; } }, E.pay(12)),
    Object.assign({ text: '讓鐵山拿一壺酒去賠罪（-15 文）', fn: () => { c.money(-15); c.rep(3); return `一壺酒喝完，兩個人已經稱兄道弟。這回換客人拍鐵山的背，拍完甩了甩手，手腫了。（名聲 +3、${E.aff('shan', 2)}）`; } }, E.pay(15))]],
  ['jiu', HALL230, '第十二壺茶', '一位客人喝到了第十二壺茶，眼睛一直跟著胡九娘走，茶都倒進了自己的袖子裡。', (c, E) => [
    { text: '讓胡九娘去結帳', fn: () => { c.money(40); return '胡九娘把帳單輕輕放在桌上：「十二壺茶，六碟瓜子，奴家都替客官記著呢。」客人付了錢，站起來的時候，肚子裡咕咚響了一聲。（+40 文）'; } },
    { text: '過去陪客人說說話', fn: () => { c.rep(2); return `聊了才知道，客人是在躲來家裡作客的丈母娘。胡九娘掩著嘴笑：「那就再坐一壺吧，這壺算奴家的。」（名聲 +2、${E.aff('jiu', 2)}）`; } }]],
  ['tie', HALL230, '心疼的刀', '姜鐵兒收盤子的時候，眼睛一直盯著客人放在桌邊的刀：「這把刀鈍成這樣，{你}不心疼嗎？我心疼。」', (c, E) => [
    { text: '讓姜鐵兒拿去磨', fn: () => { c.money(30); c.rep(2); return '後院響了半個時辰的磨刀聲。客人接過刀照了照，看見了自己早上沒刮乾淨的下巴。（+30 文、名聲 +2）'; } },
    { text: '請姜鐵兒先把盤子收完', fn: () => `姜鐵兒把盤子疊得飛快。客人還沒喝完茶，刀也磨好了，插回鞘裡，輕輕放在原來的地方。（${E.aff('tie', 3)}）` }], (E) => E.seat(['wanderer', 'escort', 'soldier'])()],
  ['xuan', HALL230, '貼反的符', '玄塵在門口貼了一道「生意興隆符」。貼完以後，連著三位客人走到門口，又轉身走了。', (c, E) => [
    { text: '撕下來看看', fn: () => { c.spawnParty(2); return `翻過來一看，背面寫著「閒人止步」。玄塵看看手上那一疊，咳了一聲：「……貼反了。」剛才走掉的客人在街角探頭，又走了回來。（${E.aff('xuan', 2)}）`; } },
    { text: '再等等看', fn: () => { c.rep(-1); c.allSat(3); return '又走了兩位。玄塵自己把符撕下來，改貼在庫房門上。整個下午，沒有一隻老鼠進得去，夥計也進不去。（名聲 -1、在座客人滿意度 +3）'; } }]],
  ['jinling', ['cook'], '差哪一點', '一位客人說，這道菜跟京城比，還差一點。金鈴從廚房走出來，袖子已經捲好了：「差哪一點，{你}說。」', (c, E) => [
    Object.assign({ text: '讓金鈴重做一盤（-15 文）', fn: () => { c.money(-15); c.rep(5); return '新的一盤端上來，客人吃完，把筷子擺得整整齊齊。金鈴站在旁邊：「差哪一點？」客人小聲說：「……差一碗飯。」（名聲 +5）'; } }, E.pay(15)),
    { text: '把金鈴勸回廚房', fn: () => { c.rep(2); return `金鈴哼了一聲回去了。過了半個時辰，那位客人的桌上多了一碟沒有點的點心，擺盤漂亮得捨不得動筷子。（名聲 +2、${E.aff('jinling', 2)}）`; } }]],
  ['shenyan', HALL230, '對不上的鞋', '沈硯走到一半停住了，盯著一位客人的腳看。那位客人慢慢把兩隻腳縮到凳子底下。', (c, E) => [
    { text: '過去問沈硯看到什麼', fn: () => { c.rep(6); return '「左腳新，右腳舊，尺寸差了一寸。」沈硯說，「有三戶人家報過案，每一家都只丟了一隻鞋。」客人嘆了口氣，自己站了起來。（名聲 +6）'; } },
    { text: '等客人吃完再說', fn: () => { c.rep(4); return `沈硯點點頭，站在桌邊等。客人一口飯嚼了三十下，總算吃完，付清了帳，自己把兩隻手伸了出來：「走吧，鞋是我偷的。」（名聲 +4、${E.aff('shenyan', 2)}）`; } }]],
  ['ruyan', [...HALL230, 'perform'], '下回分解', '柳如煙替客人說了一段書，說到最要緊的地方，手往桌上一拍：「欲知後事如何，請聽下回分解！」整間店的人都站了起來。', (c, E) => [
    { text: '請柳如煙說完', fn: () => { c.allSat(6); return '結局說完，有人哭，有人笑，還有人低頭一看，自己的麵都糊成一團了。（在座客人滿意度 +6）'; } },
    { text: '請大家明天再來聽', fn: () => { G.buffs.push({ kind: 'guests', v: 0.08, until: G.day + 1 }); return `客人又罵又笑地走了。柳如煙搖著扇子：「放心，明天他們一個都不會少。」（明天客人會多一些、${E.aff('ruyan', 2)}）`; } }]],
  ['aishan', ['cook', ...HALL230], '沙海的歌', '艾山唱起沙海的歌，在座的客人跟著拍桌子打拍子，碗在桌上一跳一跳的。', (c, E) => [
    { text: '讓大家一起拍', fn: () => { c.allSat(6); c.dirtyAll(); return '唱到最後一句，整間店一起喊了出來。湯灑了好幾桌，沒有一個人在意。（在座客人滿意度 +6，空桌都髒了）'; } },
    { text: '請艾山唱一首慢的', fn: () => { c.allSat(3); return `艾山想了想，唱了一首很慢的。那是趕駱駝的人晚上唱的歌，大家聽著聽著都安靜了下來。（在座客人滿意度 +3、${E.aff('aishan', 2)}）`; } }]],
  ['yan', HALL230, '請教一招', '一位俠客把劍放在桌上，請劍無歸指教一招。劍無歸手裡拿著一塊抹布。', (c, E) => [
    { text: '讓劍無歸指教', fn: () => { c.rep(7); return '劍無歸把抹布往劍鞘上輕輕一放。俠客拔了三次，劍只出來半寸。俠客盯著那塊抹布想了半天：「受教了。」（名聲 +7）'; } },
    { text: '請俠客先吃飯', fn: () => { c.rep(3); return `劍無歸點點頭：「麵會糊掉。」俠客愣了一下，坐回去把麵吃完。吃完以後，忘了原本想比什麼。（名聲 +3、${E.aff('yan', 2)}）`; } }], (E) => E.seat(['wanderer'])()],
  ['xiefu', ['cook', 'waiter'], '能醃魚的湯', '一位客人嚐了口湯，笑著說：「這湯鹹得能醃魚。」過了一會兒，謝夫端著一條魚走過來，放進了那碗湯裡。', (c, E) => [
    { text: '跟謝夫說那是玩笑', fn: () => { c.rep(2); return `「玩笑。」謝夫把魚拿出來，「已記錄。鹽減半匙。」重做的那一碗，客人喝得見了底。（名聲 +2、${E.aff('xiefu', 3)}）`; } },
    { text: '看看那條魚醃不醃得成', fn: () => { c.rep(4); return '過了一炷香，謝夫把魚撈出來切片。客人嚐了一片，又夾了一片，問以後能不能都這樣做。（名聲 +4）'; } }]],
  ['lubu', HALL230, '催菜', '一位客人嫌菜上得慢，舉起手正要拍桌子。呂布走過去，一句話也沒說，低頭看著。客人舉著手，放也不是，拍也不是。', (c, E) => [
    Object.assign({ text: '讓呂布去催菜（-10 文）', fn: () => { c.money(-10); c.allSat(4); return `呂布大步走進廚房：「吾的客人餓了！」不到半刻，菜全上齊了，連沒點的都上了。（在座客人滿意度 +4、${E.aff('lubu', 2)}）`; } }, E.pay(10)),
    Object.assign({ text: '送一碟花生打圓場（-8 文）', fn: () => { c.money(-8); c.rep(3); return '客人把手放下來，小聲問你：「那位……平常都是這樣端菜的嗎？」你說，今天算是心情好的。（名聲 +3）'; } }, E.pay(8))]],
  ['yaoguang', HALL230, '七個碗', '瑤光把客人的碗重新擺過，七個碗連起來像一把勺子：「這樣比較好看。」客人舉著筷子，不知道該從哪裡下手。', (c, E) => [
    { text: '請客人照順序吃一圈', fn: () => { c.allSat(4); return `客人從勺柄吃到勺口，抬頭問：「今天晚上看得到這個嗎？」瑤光指了指屋頂：「一直都在上面。」（在座客人滿意度 +4、${E.aff('yaoguang', 2)}）`; } },
    { text: '幫客人把碗擺回來', fn: () => { c.rep(2); return '瑤光在旁邊看著你擺，小聲說：「那一顆……放錯位子了。」客人笑著把碗又挪了回去。（名聲 +2）'; } }]],
  ['baizhi', HALL230, '桌邊看診', '白芷順手替客人把了脈，說這位不能喝酒，那位要少吃鹹。不到一炷香，三桌客人都把酒杯推得遠遠的。', (c, E) => [
    Object.assign({ text: '把酒換成養生茶（-15 文）', fn: () => { c.money(-15); c.allSat(5); return '一人一碗，苦得每個人都瞇著眼睛。喝完互相看看，又都說身子暖了。（在座客人滿意度 +5）'; } }, E.pay(15)),
    { text: '請白芷一次只看一桌', fn: () => { c.rep(4); return `白芷想了想，搬了張凳子坐到門口。今天進來吃飯的人，都要先把舌頭伸出來。（名聲 +4、${E.aff('baizhi', 2)}）`; } }]],
  ['moyu', HALL230, '一個嗯字', '一位客人問墨羽，這道菜好不好吃。墨羽說：「嗯。」客人又問，要不要加辣？墨羽站在那裡，認真地想了很久。', (c, E) => [
    { text: '陪客人一起等', fn: () => { c.allSat(3); return `等了快半炷香，墨羽才說：「加。好吃。」整桌人像聽見放榜一樣，拍起手來。（在座客人滿意度 +3、${E.aff('moyu', 3)}）`; } },
    { text: '替墨羽回答', fn: () => { c.rep(2); return '你說這道菜加辣最下飯。墨羽在旁邊點了點頭。客人說：「早說嘛，你們兩個都點頭，那一定好吃。」（名聲 +2）'; } }]],
  ['aniu', HALL230, '少了一碗麵', '客人點了三碗麵，阿牛端過來只剩兩碗。阿牛打了一個嗝：「俺替客官試過了，好吃。」', (c, E) => [
    Object.assign({ text: '再補一碗（-10 文）', fn: () => { c.money(-10); c.rep(3); return `客人笑得直不起腰，把自己碗裡的滷蛋也夾給了阿牛。（名聲 +3、${E.aff('aniu', 2)}）`; } }, E.pay(10)),
    { text: '叫阿牛搬三袋米抵帳', fn: () => { c.allSat(3); return '阿牛一趟就把三袋米全扛進了庫房，臉不紅，氣不喘。放下來以後，肚子又叫了一聲。（在座客人滿意度 +3）'; } }]],
  ['sunpo', HALL230, '婆婆問到底', '孫婆婆拉著一位客人的手，問家裡幾口人、有沒有對象，已經問了一炷香。隔壁幾桌的茶壺都空了。', (c, E) => [
    { text: '過去替客人解圍', fn: () => { c.rep(2); return '你把茶壺塞進婆婆手裡。客人鬆了一口氣，都走到門口了，又自己折回來：「婆婆，您剛才說的那位……住哪條街？」（名聲 +2）'; } },
    { text: '讓婆婆問完，茶自己去倒（體力 -4）', fn: () => { E.sta(-4); E.later(6, { rep: 8, text: '孫婆婆牽的那條線成了。兩家人提著喜餅上門，指名要謝婆婆。（名聲 +8）' }); return `婆婆越問越高興，還跟你要了一張紙，把客人的生辰記了下來。（${E.aff('sunpo', 2)}）`; } }]],
  ['haire', HALL230, '魚的意思', '海若蹲在水缸前面，跟今天要下鍋的魚說話。點了魚的客人也跟著蹲下來：「牠說什麼？」', (c, E) => [
    { text: '請海若轉告', fn: () => { c.allSat(4); return `海若聽了一會兒：「牠說，清蒸。」客人蹲在那裡說不出話來，最後改點了一盤豆腐。（在座客人滿意度 +4、${E.aff('haire', 2)}）`; } },
    { text: '把那條魚放回河裡（鮮魚 -1）', req: () => State.free('fish') > 0, reqText: '沒有多的鮮魚', fn: () => { G.stock.fish -= 1; c.rep(4); return '幾位客人跟著海若走到河邊，看著魚一擺尾就不見了。回來以後，大家多點了一壺茶，誰也沒有再點魚。（名聲 +4）'; } }]],
  ['mohui', HALL230, '老實的鏡子', '一位客人對著店裡的銅鏡理頭髮。莫回走過去，把鏡子換了一個方向：「這一面，照人比較老實。」客人再照一次，看見自己門牙上黏著一片菜葉。', (c, E) => [
    { text: '遞上一根牙籤', fn: () => { c.rep(3); return '客人摀著嘴道謝，小聲說，自己等一下就要去見未來的岳父了。（名聲 +3）'; } },
    { text: '把鏡子轉回原來那一面', fn: () => { c.allSat(2); return `客人又照了照，總算放心了，背過身去偷偷把菜葉摳下來。莫回看著鏡子：「有時候，不說比較好。我記住了。」（在座客人滿意度 +2、${E.aff('mohui', 2)}）`; } }]],
  ['tiangu', ['cook'], '多一匙糖', '甜姑說今天有喜事，每道菜都多放了一匙糖，連辣椒炒肉都是甜的。問是什麼喜事，甜姑說：「我今天心情好！」', (c, E) => [
    { text: '當成今天的特色端出去', fn: () => { c.allSat(3); return '小孩和老人家都說好。一位愛吃辣的客人眉頭皺了半天，還是把盤子吃空了：「怪了，越吃越順口。」（在座客人滿意度 +3）'; } },
    Object.assign({ text: '重炒幾道（-20 文）', fn: () => { c.money(-20); c.rep(2); return `甜姑把甜的那幾盤收回廚房，一盤一盤自己吃掉了，說不能浪費。（名聲 +2、${E.aff('tiangu', 2)}）`; } }, E.pay(20))]],
  ['hailao', ['cook', ...HALL230], '起錨', '海老大在店裡喊了一聲「起錨！」，站起來的客人不只一位。一問才知道，今天在座的有好幾桌都跑過船。', (c, E) => [
    Object.assign({ text: '請大家喝一輪（-40 文）', fn: () => { c.money(-40); c.allSat(5); c.rep(4); return '大家舉著碗，說起自己遇過最大的浪。每一個人說的，都比前一個人說的高三尺。（在座客人滿意度 +5、名聲 +4）'; } }, E.pay(40)),
    { text: '讓海老大帶著唱一段號子', fn: () => { c.allSat(4); return `「嘿──喲！」整間店的人一起用力，連椅子都往前挪了半尺。（在座客人滿意度 +4、${E.aff('hailao', 2)}）`; } }]],
  ['zhongwan', HALL230, '準時的人', '鍾晚在店裡報了一聲時辰，三位客人同時跳起來，衝出門去。桌上的飯都還沒有動。', (c, E) => [
    { text: '叫腳程快的夥計把飯包好追上去', req: () => c.bestFloor('speed') >= 40, reqText: '需要在場夥計身法 ≥ 400', fn: () => { const w = c.bestFloorWorker('speed'); c.rep(6); return `${w}追到鎮口才追上。三位客人一人抱著一包熱飯，跑得更快了。（名聲 +6）`; } },
    { text: '請鍾晚以後小聲一點', fn: () => { c.allSat(1); return `鍾晚想了想，走到剩下的每一桌旁邊，彎下腰，很小聲地說：「時辰到了。」客人嚇得更厲害。（在座客人滿意度 +1、${E.aff('zhongwan', 2)}）`; } }]],
  ['guqu', [...HALL230, 'perform'], '差半個音', '一位喝了酒的客人放聲唱曲，每一句都差了半個音。顧曲站在原地，手一直在抖。', (c, E) => [
    { text: '請顧曲替客人伴奏', fn: () => { c.allSat(5); return '顧曲抱起琵琶跟著彈，把走掉的音一個一個接了回來。客人唱完，自己也嚇了一跳：「我唱得這麼好？」（在座客人滿意度 +5）'; } },
    { text: '讓顧曲去後院透透氣', fn: () => { c.allSat(1); return `顧曲在後院站了一炷香。回來的時候神色好多了，耳朵裡塞著兩團棉花。（在座客人滿意度 +1、${E.aff('guqu', 2)}）`; } }]],
  ['hongxiao', ['waiter'], '第七圈', '紅綃轉著圈上菜，一圈一道。六道菜上完了，客人沒有一個動筷子，都在等第七圈。', (c, E) => [
    Object.assign({ text: '再送一道菜（-12 文）', fn: () => { c.money(-12); c.allSat(5); return `第七圈最長，裙襬落下來的時候，盤子也剛好落在桌子正中間。（在座客人滿意度 +5、${E.aff('hongxiao', 2)}）`; } }, E.pay(12)),
    { text: '提醒大家菜要涼了', fn: () => { c.rep(3); return '客人這才想起自己是來吃飯的。紅綃擺擺手：「吃吧吃吧，明天還轉。」（名聲 +3）'; } }]],
  ['xiaoqi', [...HALL230, 'perform'], '變不回來的錢袋', '陸小七替一桌客人變戲法，把客人的錢袋變不見了，再變回來的是一隻鴿子。陸小七的笑臉慢慢僵住了。', (c, E) => [
    { text: '幫陸小七一起找（體力 -3）', fn: () => { E.sta(-3); c.allSat(5); return '翻了半間店，最後是鴿子自己飛回窩裡，錢袋就壓在牠的肚子底下。（在座客人滿意度 +5）'; } },
    { text: '跟客人說戲法還沒變完', fn: () => { c.rep(3); return `客人點點頭，等著看。過了半個時辰，陸小七滿頭大汗，從客人自己的帽子裡拿出了錢袋。全店拍手，陸小七拍得最大聲。（名聲 +3、${E.aff('xiaoqi', 2)}）`; } }]],
  ['qiushui', HALL230, '魚的眼睛', '魚販在櫃檯前拍著胸口，說這簍魚是今天早上撈的。秋水路過，看了一眼：「昨天。下午。」', (c, E) => [
    Object.assign({ text: '照昨天的價錢買（-20 文）', fn: () => { c.money(-20); E.give('fish', 4); return '魚販把斗笠往下壓了壓，收了錢。秋水又說：「那條，前天的。」魚販把那一條也留下，沒有算錢。（鮮魚 ×4）'; } }, E.pay(20)),
    { text: '請魚販明天早點來', fn: () => `魚販走到門口，又回頭問秋水是怎麼看出來的。秋水想了想：「眼睛。」魚販湊近去看魚的眼睛，看了一路。（${E.aff('qiushui', 3)}）` }]],
  ['laohuai', HALL230, '一籃醜果子', '槐伯提著一籃果子進來，每一顆都長得歪七扭八，見人就塞一顆。客人捧在手上，不好意思說不要，又不敢咬。', (c, E) => [
    { text: '自己先咬一口', fn: () => { c.allSat(5); return '你甜得瞇起眼睛。客人看了你的臉，一個接一個咬下去，籃子一下子就空了，還有人問哪裡買得到。（在座客人滿意度 +5）'; } },
    { text: '拿進廚房切好再端出來（體力 -3）', fn: () => { E.sta(-3); c.rep(3); return `切成片，就看不出長相了。槐伯站在旁邊小聲說：「長得醜怎麼了，老頭子也長得醜。」（名聲 +3、${E.aff('laohuai', 2)}）`; } }]],
  ['huiming', HALL230, '唸給豬聽的', '慧明禪師端著一盤紅燒肉走到桌邊，合掌唸了一段經，才把盤子放下。客人舉著筷子，不敢下手。', (c, E) => [
    { text: '跟客人說那是祝大家胃口好', fn: () => { c.rep(3); return `客人半信半疑夾了一塊，吃完也跟著唸了一句。慧明禪師點點頭：「施主有慧根。」（名聲 +3、${E.aff('huiming', 2)}）`; } },
    { text: '請慧明禪師改端素菜', fn: () => { c.allSat(3); return '從這一刻起，每一桌都多了一盤青菜。慧明禪師笑瞇瞇地站在旁邊，沒有人敢說自己沒點。（在座客人滿意度 +3）'; } }]],
  ['xueshou', ['cook'], '紅得發亮', '一位客人問，這道菜怎麼紅成這樣。血手廚魔從廚房探出頭來，笑了一笑，沒有回答。整桌人慢慢放下了筷子。', (c, E) => [
    { text: '端起來自己吃一口', fn: () => { c.allSat(4); return '是紅麴。你吃給大家看，忍不住又多吃了一口。客人趕緊把剩下的搶著分了。（在座客人滿意度 +4）'; } },
    { text: '請血手廚魔出來說明', fn: () => { c.rep(2); return `「紅麴。」血手廚魔說，「不然{你}們以為是什麼？」沒有人回答，可是整桌都動筷子了。（名聲 +2、${E.aff('xueshou', 2)}）`; } }]],
];
// ---- 其他的事。cond 都要求今天遇得到；w 是權重的倍數 ----
const BIZ230 = ((E) => {
  const P = E.pay, one = (n) => !!Sim.parties && Sim.parties.length >= n;
  return [
    // ===================== 斷案：線索都寫在開頭那一段裡 =====================
    { id: 'j_umbrella', cond: () => G.weather === 'rain', make: (c) => ({ title: '一把傘兩個人', text: '門邊的傘桶插滿了傘，兩位客人抓著同一把不放。穿藍衣的說：「我剛剛才淋著雨進來，傘是我的。」穿灰衣的說：「我一早就來了，傘是我的。」你摸了摸傘面，是乾的。',
      choices: [
        { text: '把傘交給穿藍衣的', fn: () => { c.rep(-2); return '穿灰衣的客人氣得臉都紅了。過了一會兒，藍衣客人在傘桶最底下看到自己那一把，還在滴水，趕緊把傘送了回去。（名聲 -2）'; } },
        { text: '把傘交給穿灰衣的', fn: () => { c.rep(5); c.allSat(2); return '「剛進門的傘，不會是乾的。」你這麼一說，藍衣客人愣了愣，彎腰從傘桶底下抽出另一把，水滴了一地。兩把傘長得一模一樣。（名聲 +5、在座客人滿意度 +2）'; } },
        { text: '請兩位再找一找', fn: () => '兩個人把十幾把傘一把一把撐開來看，店裡像開了一地的花。最後總算各自拿對了傘。' },
      ] }) },
    { id: 'j_bun', cond: E.seat(['kid']), make: (c) => ({ title: '少了一籠包子', text: '剛蒸好的一籠韭菜包子不見了，三個孩子排成一排，都說不是自己。第一個滿嘴是油，手裡還抓著雞腿；第二個兩隻手全是麵粉；第三個摀著嘴，打了一個嗝，味道有點衝。',
      choices: [
        { text: '問第一個孩子', fn: () => { c.allSat(1); return '孩子舉起雞腿，委屈得快哭了：「這是我娘買給我的！」孩子的娘坐在隔壁桌，瞪了你一眼。你多送了一根雞腿。（在座客人滿意度 +1）'; } },
        { text: '問第二個孩子', fn: () => { c.allSat(1); return '孩子把手藏到背後：「我只有摸，沒有吃……」廚房裡那一盆麵糰上，果然有十根小小的指頭印。（在座客人滿意度 +1）'; } },
        { text: '問第三個孩子', fn: () => { c.money(30); c.rep(3); return '孩子又打了一個嗝，滿屋子都是韭菜味，自己先笑了出來。孩子的娘趕過來付了錢，又多買了一籠帶走。（+30 文、名聲 +3）'; } },
      ] }) },
    { id: 'j_purse', cond: E.seat(['merchant', 'farmer', 'traveler']), make: (c) => ({ title: '誰掉的錢袋', text: '兩桌中間掉了一個錢袋，兩邊都說是自己的。一位是賣布的，一位是賣油的。錢袋裡的銅錢摸起來滑溜溜的。',
      choices: [
        { text: '把銅錢倒進一碗清水裡', fn: () => { c.rep(6); return '水面浮起一圈一圈的油花。整間店的人都湊過來看，賣布的那位摸了摸鼻子：「啊，我想起來了，我的在懷裡。」（名聲 +6）'; } },
        { text: '請兩位說說裡頭有幾文', fn: () => { c.rep(1); return '一位說五十，一位說六十。你數了三遍，八十二文。賣油的一拍腦袋：「早上又賣了一桶！」（名聲 +1）'; } },
        { text: '一人一半', fn: () => { c.rep(-3); return '賣油的把錢接過去，越想越不對，飯沒吃完就走了。（名聲 -3）'; } },
      ] }) },
    { id: 'j_note', cond: E.seat(['merchant', 'elder']), make: (c) => ({ title: '三年前的欠條', text: '一個人拿著欠條進來，要在座的一位客人還錢，說是三年前寫的。那位客人說自己從來沒有見過這張紙。你接過欠條看了看，手指上沾了一點墨。',
      choices: [
        { text: '把手指伸出來給大家看', fn: () => { c.rep(6); return '「三年前的墨，到現在還沒乾？」有人笑出聲來。那個人把欠條搶回去，揉成一團，出門的時候還絆了一下門檻。（名聲 +6）'; } },
        ...(E.on('shenyan') ? [{ text: '請沈硯看一眼', fn: () => { c.rep(6); return `沈硯聞了聞，把欠條摺好收進袖子裡：「墨是新的，印泥也是新的。走吧，去衙門寫一張真的。」（名聲 +6、${E.aff('shenyan', 2)}）`; } }] : []),
        { text: '請兩位到外面去談', fn: () => { c.allSat(-2); return '兩個人在門口吵了快一個時辰，過路的都停下來聽。沒有人知道最後怎麼樣了。（在座客人滿意度 -2）'; } },
      ] }) },

    // ===================== 天氣 =====================
    { id: 'w_mud', cond: () => G.weather === 'rain' && one(3), make: (c) => ({ title: '一人一腳泥', text: '外頭的雨一直沒停，進門的客人每個人都帶一腳泥進來。夥計剛拖乾淨，又踩出一條路，從門口一直通到最裡面那張桌子。',
      choices: [
        Object.assign({ text: '在門口鋪幾個麻袋（-10 文）', fn: () => { c.money(-10); c.allSat(3); return '客人進門先在麻袋上踩兩腳，踩著踩著就踩出了節拍。地上總算看得見原來的顏色了。（在座客人滿意度 +3）'; } }, P(10)),
        { text: '讓手腳快的夥計跟在後面擦', req: () => c.bestFloor('speed') >= 40, reqText: '需要在場夥計身法 ≥ 400', fn: () => { const w = c.bestFloorWorker('speed'); c.allSat(5); return `客人走一步，${w}擦一步，連腳印都來不及留下。有位客人特地又走了一圈。（在座客人滿意度 +5）`; } },
        { text: '等雨停了再說', fn: () => { c.allSat(-3); return '一位客人腳一滑，端著茶一路滑到了櫃檯前面，茶倒是一滴都沒有灑。（在座客人滿意度 -3）'; } },
      ] }) },
    { id: 'w_snowman', cond: () => G.weather === 'snow', make: (c) => ({ title: '擋門的雪人', text: '鎮上的孩子在門口堆了一個雪人，正好擋住半扇門。雪人的鼻子是一根蘿蔔，看著很眼熟。',
      choices: [
        { text: '拿一頂舊帽子給雪人戴上', fn: () => { c.rep(4); return '雪人戴上帽子，看起來像在迎客。進門的客人側著身子走，出來的時候都跟它點了個頭。（名聲 +4）'; } },
        Object.assign({ text: '請孩子們把雪人搬到旁邊（-6 文）', fn: () => { c.money(-6); c.allSat(4); return '一人一杯熱茶，孩子們喝完，十幾隻手推著雪人往旁邊挪。挪好一看，臉朝了牆。（在座客人滿意度 +4）'; } }, P(6)),
        { text: '把蘿蔔拿回來', fn: () => { E.give('radish', 1); c.rep(-1); return '孩子們看著沒有鼻子的雪人，又看著你手上的蘿蔔。過了一會兒，有人給雪人插上了你家的掃把。（蘿蔔 ×1、名聲 -1）'; } },
      ] }) },
    { id: 'w_heat', cond: () => State.season() === 1 && G.weather === 'sunny', make: (c) => ({ title: '曬昏的挑夫', text: '太陽曬得地上發燙。一個挑夫走到門口晃了兩下，扶著門框慢慢坐了下去，臉紅得像煮過的蝦。',
      choices: [
        { text: '扶進來搧風，灌一碗鹽水（體力 -5）', fn: () => { E.sta(-5); c.rep(6); return '挑夫緩過氣來，第一句話是問擔子還在不在。擔子好好地放在門口，旁邊蹲著一隻乘涼的狗。（名聲 +6）'; } },
        ...(E.on('baizhi') ? [{ text: '請白芷過來看看', fn: () => { c.rep(7); return `白芷在挑夫的手腕上按了幾下，又餵了半碗涼茶：「再走一里路就要出事了。今天不准挑。」（名聲 +7、${E.aff('baizhi', 2)}）`; } }] : []),
        { text: '遞一條濕布巾', fn: () => { c.rep(2); return '挑夫把布巾蓋在頭上，坐到太陽沒那麼大了，才挑起擔子往前走。（名聲 +2）'; } },
      ] }) },
    { id: 'w_flag', cond: () => G.weather !== 'rain' && G.weather !== 'snow' && [0, 2].includes(State.season()), make: (c) => ({ title: '飛走的酒旗', text: '一陣大風，門口的酒旗飛了出去，掛在對街那棵大樹的樹梢上，一抖一抖的。',
      choices: [
        { text: '讓身手好的夥計爬上去拿', req: () => c.bestFloor('speed') >= 42, reqText: '需要在場夥計身法 ≥ 420', fn: () => { const w = c.bestFloorWorker('speed'); c.rep(5); return `${w}三兩下上了樹，把酒旗披在背上跳下來。對街茶攤的人拍了好一陣子的手。（名聲 +5）`; } },
        { text: '自己拿竹竿慢慢勾（體力 -6）', fn: () => { E.sta(-6); c.rep(2); return '勾了半個時辰，先勾下來一隻舊鞋，再勾下來一個風箏，最後才是酒旗。風箏的主人一直站在樹下等。（名聲 +2）'; } },
        { text: '先讓它掛著', fn: () => { c.spawnParty(2); return '有兩位外地來的客人站在樹底下，繞著樹找門。對街的茶攤替你指了路。'; } },
      ] }) },

    // ===================== 節日 =====================
    { id: 'f_lantern', cond: () => E.fest('元宵節'), make: (c) => ({ title: '破了洞的燈籠', text: '一個孩子提著兔子燈籠進來，燈籠不知道在哪裡勾破了一個洞，兔子少了半張臉。孩子提著它，站在店中間不肯動。',
      choices: [
        { text: '拿紙補一補（體力 -3）', fn: () => { E.sta(-3); c.rep(4); return '補好的那半張臉有點歪，看起來像在笑。孩子提著燈籠跑出去，逢人就說這是全鎮唯一一隻會笑的兔子。（名聲 +4）'; } },
        Object.assign({ text: '買一個新的給孩子（-15 文）', fn: () => { c.money(-15); c.rep(4); return '孩子一手提新的，一手提舊的，走到門口又回頭，把舊的那隻掛在你們的門把上：「牠說要住這裡。」（名聲 +4）'; } }, P(15)),
        { text: '請孩子坐下來吃湯圓', fn: () => { c.allSat(3); return '孩子吃完三顆，忘了剛才在難過什麼。隔壁桌的客人把自己的燈籠遞了過去。（在座客人滿意度 +3）'; } },
      ] }) },
    { id: 'f_zongzi', cond: () => E.fest('端午節'), make: (c) => ({ title: '甜的還是鹹的', text: '兩桌客人為了粽子該包甜的還是包鹹的吵了起來，一桌敲碗，一桌拍桌子，都轉過頭來看你。',
      choices: [
        Object.assign({ text: '兩種都端上來，請大家吃（-40 文）', fn: () => { c.money(-40); c.allSat(7); c.rep(3); return '吃到最後，吵著要吃甜的那桌把鹹粽子搶光了，吵著要吃鹹的那桌把甜粽子吃完了。兩桌人互相看看，都說自己沒有輸。（在座客人滿意度 +7、名聲 +3）'; } }, P(40)),
        { text: '說自己愛吃甜的', fn: () => { c.allSat(1); return '一桌歡呼，一桌嘆氣。嘆氣那桌還不死心，走的時候，每個人都在你的櫃檯上放了一顆鹹粽子。（在座客人滿意度 +1）'; } },
        { text: '說自己愛吃鹹的', fn: () => { c.allSat(1); return '一桌歡呼，一桌嘆氣。嘆氣那桌還不死心，走的時候，每個人都在你的櫃檯上放了一顆甜粽子。（在座客人滿意度 +1）'; } },
      ] }) },
    { id: 'f_bowl', cond: () => E.fest('中秋節'), make: (c) => ({ title: '多擺的碗筷', text: '一位老人家自己來吃飯，卻請夥計擺了兩副碗筷。外頭還有人在等位子，老人家對面那張凳子一直空著。',
      choices: [
        Object.assign({ text: '替那副空碗也盛上熱湯（-6 文）', fn: () => { c.money(-6); c.rep(5); return '老人家看著對面冒著煙的碗，說了一句：「她怕燙，放涼一點好。」門口等位子的人聽見了，往後退了一步，說不急。（名聲 +5）'; } }, P(6)),
        { text: '問老人家能不能併桌', fn: () => { c.allSat(3); return '老人家想了想，把凳子拉開：「坐吧，她最喜歡熱鬧了。」來的是一家五口。老人家把月餅切成七塊，最後一塊放進了那副空碗裡。（在座客人滿意度 +3）'; } },
      ] }) },
    { id: 'f_climb', cond: () => E.fest('重陽節'), make: (c) => ({ title: '爬不動的山', text: '重陽節，一位老人家坐在門口看著後山：「往年的今天，我都要爬到山頂上去。今年這雙腿不聽話，爬不動了。」',
      choices: [
        { text: '扶老人家上二樓的窗邊（體力 -4）', fn: () => { E.sta(-4); c.rep(5); return '一共十四級樓梯，中間歇了兩回。老人家推開窗子，吹了吹風：「比山頂矮了一點，不過風是一樣的。好，今年也算爬過了。」（名聲 +5）'; } },
        Object.assign({ text: '溫一壺菊花酒送過去（-12 文）', fn: () => { c.money(-12); c.rep(4); c.allSat(2); return '老人家對著後山舉了舉杯，喝一口，又舉一次。旁邊幾桌也跟著舉起杯子。（名聲 +4、在座客人滿意度 +2）'; } }, P(12)),
      ] }) },
    { id: 'f_congee', cond: () => E.fest('臘八節'), make: (c) => ({ title: '門口捧碗的人', text: '臘八這天，門口站了一排捧著碗的人，都以為客棧今天會送粥。可是客棧裡沒有人說過這件事。',
      choices: [
        Object.assign({ text: '真的煮一大鍋（-60 文）', fn: () => { c.money(-60); c.rep(12); return '一人一碗，一大鍋粥盛到見底。後來才知道，這話是前一天來吃飯的孩子說出去的：「這家的粥最好喝，應該要送給大家喝。」（名聲 +12）'; } }, P(60)),
        Object.assign({ text: '每人送半碗（-25 文）', fn: () => { c.money(-25); c.rep(5); return '半碗粥幾口就喝完了，身子倒是一樣暖。有幾個人喝完沒有走，留下來幫忙把那口大鍋洗乾淨了。（名聲 +5）'; } }, P(25)),
        { text: '跟大家說沒有這件事', fn: () => { c.rep(-2); return '隊伍慢慢散了。走在最後面的那個人回頭看了看招牌，把空碗收回懷裡。（名聲 -2）'; } },
      ] }) },

    // ===================== 灶房和鎮上 =====================
    { id: 'k_salt', cond: () => one(2), make: (c) => ({ title: '鹽罐和糖罐', text: '廚房傳出一聲慘叫。不知道是誰把鹽罐和糖罐放反了，剛出鍋的三道菜全是甜的，一鍋甜湯倒是鹹的。',
      choices: [
        Object.assign({ text: '全部重做（-30 文）', fn: () => { c.money(-30); c.allSat(2); return '廚房忙得人仰馬翻。為了不再弄錯，鹽罐上貼了一個「鹽」字，糖罐上也貼了一個「鹽」字，只好又撕下來重寫。（在座客人滿意度 +2）'; } }, P(30)),
        { text: '當成新菜端出去', fn: () => { if (Math.random() < 0.55) { c.rep(6); return '客人吃了一口，停下來想了想，又吃了一口：「這是哪裡的菜？」還有人特地把做法問清楚了才走。（名聲 +6）'; } c.allSat(-5); return '客人喝了一口甜湯，臉皺成一團。夥計趕緊沖了一碗糖水來賠罪，忘了糖罐裡裝的是鹽，客人一喝，臉皺得更緊了。（在座客人滿意度 -5）'; } },
      ] }) },
    { id: 'k_nest', cond: () => [0, 1].includes(State.season()), make: (c) => ({ title: '煙囪裡的鳥窩', text: '灶房的煙排不出去，每個人都被嗆得掉眼淚。你爬上屋頂一看，煙囪口有個鳥窩，三隻小鳥張大了嘴，好像也在咳嗽。',
      choices: [
        { text: '讓手腳輕的夥計把鳥窩移到屋簷下', req: () => c.bestFloor('speed') >= 38, reqText: '需要在場夥計身法 ≥ 380', fn: () => { const w = c.bestFloorWorker('speed'); c.rep(5); return `${w}兩手捧著鳥窩，踩著瓦片一步一步慢慢走。大鳥在頭上跟著飛，叫了一路，等看到窩在屋簷下放好了，才安靜下來。（名聲 +5）`; } },
        { text: '先用另一口灶', fn: () => { c.allSat(-1); c.rep(3); return '菜上得慢了一點。客人聽說了原因，都說不急，還有人撕了一小塊饅頭，請你拿上去餵小鳥。（在座客人滿意度 -1、名聲 +3）'; } },
      ] }) },
    { id: 'k_radish', cond: () => true, make: (c) => ({ title: '一車蘿蔔', text: '菜販送來一整車蘿蔔，可是單子上寫的是一籃。菜販把單子拿遠一點看，又拿近一點看：「這個字，不是『車』嗎？」',
      choices: [
        Object.assign({ text: '便宜買下半車（-40 文）', fn: () => { c.money(-40); E.give('radish', 12); return '庫房的門關不起來了。接下來幾天，夥計們的飯桌上會有很多蘿蔔。（蘿蔔 ×12）'; } }, P(40)),
        Object.assign({ text: '買下來，一桌送一根（-30 文）', fn: () => { c.money(-30); c.rep(6); return '客人吃完飯，一人扛著一根蘿蔔出門。整條街的人都在問，今天是什麼日子。（名聲 +6）'; } }, P(30)),
        { text: '只留單子上的一籃', fn: () => { E.give('radish', 2); return '菜販嘆了口氣，推著車要往下一家去。走之前塞給你兩根最大的：「幫我看看，下一張單子上寫的是什麼。」（蘿蔔 ×2）'; } },
      ] }) },
    { id: 'k_scale', cond: () => true, make: (c) => ({ title: '校秤的差役', text: '縣裡派人來校秤。差役把你家的秤擺在桌上，放上砝碼，在座的客人都伸長了脖子看。',
      choices: [
        { text: '請差役慢慢看', fn: () => { c.rep(5); return '秤桿停得平平的。差役又換了一個砝碼，還是平的：「一分不差。」不知道是誰先拍了手，整間店的人都跟著拍了起來。（名聲 +5）'; } },
        Object.assign({ text: '先端一杯茶上去（-4 文）', fn: () => { c.money(-4); c.rep(3); return '差役把茶推到旁邊：「等校完了再喝，免得人家說我收了你的好處。」秤校過了，是準的，差役這才端起茶來，一口氣喝完。（名聲 +3）'; } }, P(4)),
      ] }) },
    { id: 'k_wanted', cond: E.seat(['traveler', 'wanderer', 'escort', 'farmer']), make: (c) => ({ title: '畫像上的人', text: '差役在門口貼了一張抓賊的告示。畫像上的人濃眉大眼，跟在座一位客人長得一模一樣。那位客人筷子上的肉掉回了碗裡。',
      choices: [
        { text: '小聲跟差役說', fn: () => { c.rep(3); return '差役看看告示，又看看客人，再看看你：「掌櫃的，您也挺像的。」原來縣裡的畫師只會畫這一張臉。（名聲 +3）'; } },
        { text: '請客人站到告示旁邊比一比', fn: () => { c.allSat(5); return '比完一個，第二個也站了上去。半間店的人輪流比，最像的是來貼告示的差役自己。（在座客人滿意度 +5）'; } },
        ...(E.on('shenyan') ? [{ text: '請沈硯看看', fn: () => { c.rep(5); return `沈硯看了一眼，就說不是同一個人：「這個賊左邊的耳朵缺了一角，畫師沒有畫出來。」差役趕緊拿筆補上。（名聲 +5、${E.aff('shenyan', 2)}）`; } }] : []),
      ] }) },
    { id: 'k_god', cond: () => G.weather !== 'rain' && G.weather !== 'snow', make: (c) => ({ title: '不走的神轎', text: '鎮上抬神轎的隊伍走到客棧門口就停住了，八個人怎麼抬都不往前走。領頭的說，是神明看上了這家店。',
      choices: [
        Object.assign({ text: '在門口擺一桌供品（-50 文）', fn: () => { c.money(-50); c.rep(10); return '香一點上，神轎就動了。跟在後面的街坊都說，神明點過頭的店，一定要進去吃一回。（名聲 +10）'; } }, P(50)),
        Object.assign({ text: '請抬轎的人進來喝茶（-10 文）', fn: () => { c.money(-10); c.rep(4); c.allSat(2); return '八個人一口氣喝了六壺。領頭的擦擦汗，小聲說：「其實是我們走不動了。」（名聲 +4、在座客人滿意度 +2）'; } }, P(10)),
      ] }) },
    { id: 'k_coins', cond: () => one(3), make: (c) => ({ title: '地上的一串錢', text: '夥計掃地的時候，從桌子底下掃出一串錢，用紅繩子穿著，整整一百文。',
      choices: [
        { text: '在門口貼一張紙，等人來領', fn: () => { E.later(2, { money: 30, rep: 6, text: '掉了那串錢的人找來了，那是要拿去給孩子抓藥的錢。對方不知道該怎麼道謝，硬是留下 30 文，又把店門口掃了一遍。（名聲 +6）' }); return '紙上只寫了撿到一串錢，沒有寫多少，也沒有寫繩子的顏色，免得有人來冒領。'; } },
        { text: '當場問一圈是誰的', fn: () => { c.allSat(3); return '有七個人舉手。問到繩子是什麼顏色，有六隻手放了下來。剩下那位說是紅的，把錢領了回去，還請全店的人喝了一杯茶。（在座客人滿意度 +3）'; } },
        { text: '收進錢匣子', fn: () => { c.money(100); c.rep(-4); return '傍晚有人低著頭在門口來來回回，看到人就問，有沒有撿到一串錢。你沒有開口，旁邊的人都看在眼裡。（+100 文、名聲 -4）'; } },
      ] }) },
    { id: 'k_wait', cond: () => Sim.t >= 13 * 60 && one(3), make: (c) => ({ title: '一壺茶坐一天', text: '一位客人從早上坐到現在，只點了一壺茶，續了九次水。門口已經有人在等位子了。',
      choices: [
        Object.assign({ text: '再送上一壺新的（-5 文）', fn: () => { c.money(-5); c.spawnParty(4); c.rep(2); return '客人紅著臉說，自己在等一個從小一起長大的朋友，十年沒見了，怕一走開就錯過。話還沒說完，門口就有人喊了客人的小名。（名聲 +2）'; } }, P(5)),
        { text: '請客人讓個位子', fn: () => { c.allSat(1); return '客人站起來說了聲對不起，搬張凳子坐到門邊，還是一直看著街上，像是在等什麼人。（在座客人滿意度 +1）'; } },
      ] }) },
    { id: 'k_sedan', cond: () => (G.innLevel || 1) >= 4, make: (c) => ({ title: '兩頂轎子', text: '兩頂轎子同時到了門口，誰也不肯讓誰先進。兩邊的轎夫大眼瞪小眼，後面的客人全堵在街上。',
      choices: [
        { text: '讓口才好的夥計去說', req: () => c.bestFloor('charm') >= 50, reqText: '需要在場夥計口才 ≥ 500', fn: () => { const w = c.bestFloorWorker('charm'); c.rep(8); c.money(60); return `${w}走到兩頂轎子中間：「先進門的有位子，後進門的有好位子。」兩頂轎子一起往後退了三步。（名聲 +8、+60 文）`; } },
        { text: '把兩扇門都拆下來，一起進', fn: () => { c.allSat(4); c.rep(3); return '門板一拆，兩頂轎子並排進了門，卡在中間。兩位客人掀開簾子一看，才認出來對方是自己的親家。（在座客人滿意度 +4、名聲 +3）'; } },
      ] }) },

    // ===================== 時段 =====================
    { id: 'h_nap', cond: () => Sim.t >= 13.5 * 60 && Sim.t < 16 * 60 && !!Sim.parties && Sim.parties.length <= 4, make: (c) => ({ title: '午後的瞌睡', text: '午後沒什麼人進門。不只夥計在櫃檯前打瞌睡，連在座的客人都趴在桌上睡著了，店裡只剩下打呼的聲音。',
      choices: [
        { text: '跟著瞇一會兒', fn: () => { E.sta(12); c.allSat(3); return '醒來的時候，日頭已經斜到了櫃檯上，不知道是誰替你披了一件衣裳。（體力 +12、在座客人滿意度 +3）'; } },
        { text: '拍拍手，叫大家起來', fn: () => { c.rep(1); c.spawnParty(2); return '所有人一起坐直了。有位客人閉著眼睛就喊：「再來一碗！」剛好走進門的兩位客人嚇了一跳。（名聲 +1）'; } },
      ] }) },
    { id: 'h_ticket', cond: () => Sim.t >= 11 * 60 && Sim.t < 13.5 * 60 && one(5), make: (c) => ({ title: '掉進湯裡的單子', text: '正是最忙的時候，三張點菜的單子一起掉進了湯鍋裡，撈起來一看，字全糊了，只看得出一個「肉」字。',
      choices: [
        { text: '一桌一桌重新問', fn: () => { c.rep(3); return '問到第三桌，客人自己都忘了剛才點了什麼，乾脆說，你們拿手的來一份。（名聲 +3）'; } },
        { text: '讓記性好的夥計背出來', req: () => c.bestFloor('charm') >= 40, reqText: '需要在場夥計口才 ≥ 400', fn: () => { const w = c.bestFloorWorker('charm'); c.allSat(4); return `${w}一口氣背完三桌，連哪一位不要蔥都沒有漏掉。客人聽得忘了自己在等菜。（在座客人滿意度 +4）`; } },
        { text: '三桌都送肉', fn: () => { if (Math.random() < 0.5) { c.allSat(3); return '猜對了兩桌。第三桌點的是青菜，看著那盤肉，誰也沒有開口說要換。（在座客人滿意度 +3）'; } c.allSat(-3); return '其中一桌坐著三位吃素的道長，跟那盤肉對看了很久。（在座客人滿意度 -3）'; } },
      ] }) },

    // ===================== 分兩段的事 =====================
    { id: 'c_jar1', cond: () => E.idle('jar') && E.seat(['merchant', 'escort', 'traveler'])(), make: (c) => ({ title: '寄放的罈子', text: '一位客商把一個封得嚴嚴實實的罈子放在櫃檯上：「寄放幾天，這是保管錢。千萬別打開，也別搖。」',
      choices: [
        { text: '收進庫房，不去動它', fn: () => { c.money(30); E.set('jar', U.randInt(6, 9), 'keep'); return '罈子放在庫房最裡面。經過的夥計，每個人都會停下來看它一眼。（+30 文）'; } },
        { text: '等人走了，掀開一角看看', fn: () => { c.money(30); E.set('jar', U.randInt(6, 9), 'peek'); return '一股臭味直衝腦門，你眼淚都流出來了，趕緊把封紙按回去。整間庫房臭了一個下午。（+30 文）'; } },
        { text: '不收來路不明的東西', fn: () => { E.set('jar', 999, 'no'); return '客商抱著罈子，小心翼翼地出了門，走路的樣子像抱著一個睡著的孩子。'; } },
      ] }) },
    { id: 'c_jar2', w: 10, cond: () => E.due('jar') && E.st().ch.jar.v !== 'no', make: (c) => { const v = E.end('jar'); return { title: '來拿罈子的人', text: `寄放罈子的客商回來了。${v === 'peek' ? '客商湊近封紙聞了聞，又看看你：「掌櫃的，看過了吧？看過的人，眉毛都會皺成這樣。」' : '客商檢查了封紙，一根線都沒有動過：「好，信得過。」'}罈子打開來，是醃了二十年的豆腐乳。`,
      choices: [
        { text: '嚐一口', fn: () => { c.rep(v === 'peek' ? 3 : 7); E.give('tofu', v === 'peek' ? 3 : 8); return `聞起來像踩到了什麼，吃進嘴裡卻鮮得說不出話。你一個人配了三碗飯。${v === 'peek' ? '客商笑著擺擺手，說不跟你計較，留下幾塊新鮮豆腐，教你自己醃。' : '客商留下一板新鮮豆腐，教你自己醃：「二十年以後，換我來嚐嚐你醃的。」'}（豆腐 ×${v === 'peek' ? 3 : 8}、名聲 +${v === 'peek' ? 3 : 7}）`; } },
        { text: '捏著鼻子說心領了', fn: () => { c.money(v === 'peek' ? 20 : 60); return `客商也不勉強，另外多付了保管錢，抱著罈子走了。櫃檯前面那股味道，又過了兩個時辰才散掉。（+${v === 'peek' ? 20 : 60} 文）`; } },
      ] }; } },

    { id: 'c_boy1', cond: () => E.idle('boy') && Sim.workers.some((w) => w.job === 'cook' && !w.late && !w.wake159), make: (c) => ({ title: '借灶台的少年', text: '一位少年背著一口小鍋站在門口：「掌櫃的，灶台能不能借我一個時辰？過幾天是我娘生日，我想學會煮一碗麵。」',
      choices: [
        { text: '借，再請廚房的人教一教', fn: () => { E.set('boy', U.randInt(5, 7), 'teach'); c.rep(2); return '第一碗糊了，第二碗沒有熟，第三碗總算像一碗麵。少年自己吃完三碗，摸著肚子走了。（名聲 +2）'; } },
        { text: '借，讓少年自己試', fn: () => { E.set('boy', U.randInt(5, 7), 'self'); return '一個時辰以後，少年抱著一口黑漆漆的鍋出來，說總算弄懂了一件事：水要先燒開。'; } },
        { text: '廚房正忙，借不得', fn: () => { E.set('boy', 999, 'no'); c.rep(-1); return '少年把小鍋往背上挪了挪，說沒關係，往下一家去了。（名聲 -1）'; } },
      ] }) },
    { id: 'c_boy2', w: 10, cond: () => E.due('boy') && E.st().ch.boy.v !== 'no', make: (c) => { const v = E.end('boy'); return { title: '一碗生日麵', text: v === 'teach' ? '前幾天來借灶台的少年，攙著娘進了門：「娘，就是這裡教我的！」少年的娘一直笑，說那碗麵連湯都喝光了。' : '前幾天來借灶台的少年，攙著娘進了門，自己不好意思抬頭。少年的娘笑著說：「麵是硬的，湯是鹹的，我還是全部吃完了。」',
      choices: [
        Object.assign({ text: '送一盤壽桃上桌（-15 文）', fn: () => { c.money(-15); c.rep(v === 'teach' ? 9 : 6); return `少年的娘把壽桃掰成兩半，大的那一半給了兒子。母子兩個吃得很慢，走的時候一起在門口鞠了個躬。（名聲 +${v === 'teach' ? 9 : 6}）`; } }, P(15)),
        { text: '問少年想不想再借一次灶台', fn: () => { c.rep(4); E.give('egg', 5); return '少年馬上說好。走的時候，少年的娘從籃子裡拿出幾顆雞蛋，硬是要你收下。（雞蛋 ×5、名聲 +4）'; } },
      ] }; } },

    { id: 'c_letter1', cond: () => E.idle('letter') && E.seat(['lady', 'scholar', 'traveler'])(), make: (c) => ({ title: '留在櫃檯的信', text: '一位客人在櫃檯留下一封信：「這幾天會有人打著紅傘來拿。不是紅傘，誰來都別給。」',
      choices: [
        { text: '答應幫忙保管', fn: () => { E.set('letter', U.randInt(3, 6), 'keep'); c.rep(1); return '你把信壓在帳本底下。那位客人走到門口又回頭，看了看帳本，才放心走了。（名聲 +1）'; } },
        { text: '請對方找別人幫忙', fn: () => { E.set('letter', 999, 'no'); return '客人把信收回袖子裡，在門口站了一會兒，往對街的茶攤走過去。'; } },
      ] }) },
    { id: 'c_letter2', w: 10, cond: () => E.due('letter') && E.st().ch.letter.v !== 'no', make: (c) => { E.end('letter'); return { title: '打青傘的人', text: '有人來拿那封壓在帳本底下的信，打的卻是一把青傘：「紅的那把在路上壞了，信給我就行。」',
      choices: [
        { text: '把信交給對方', fn: () => { c.rep(-4); return '過了一個時辰，門口又來了一個人，收起一把紅傘，笑著問信在不在。你站在櫃檯後面，不知道該怎麼開口。（名聲 -4）'; } },
        { text: '說只認紅傘', fn: () => { c.rep(5); return '那人看了你一眼，轉身走了。過了一個時辰，一把紅傘停在門口。拿信的人把信貼在胸口，跟你說了三次謝謝。（名聲 +5）'; } },
        { text: '問對方，寫信的人長什麼樣子', fn: () => { c.rep(6); return '那人一會兒說高，一會兒說矮，說著說著就往門口退。剛好有個打紅傘的人走進來，兩個人撞在一起，打青傘的爬起來就跑，比誰都快。（名聲 +6）'; } },
      ] }; } },

    { id: 'c_bet1', cond: () => E.idle('bet') && E.seat(['merchant', 'farmer', 'elder', 'escort'])(), make: (c) => ({ title: '賭天氣的兩個人', text: '兩位熟客在賭天氣，一位說過幾天一定會變天，一位說不會。兩個人各拿出 50 文，往櫃檯上一放：「掌櫃的，你來做公證。」',
      choices: [
        { text: '把錢收好，替他們記下來', fn: () => { E.set('bet', U.randInt(3, 5), 'ok'); c.rep(1); return '你把錢包在一張紙裡，寫上兩個人的名字。兩位熟客走出門，一起抬頭看天，又一起哼了一聲。（名聲 +1）'; } },
        { text: '勸他們別賭，喝杯茶就好', fn: () => { E.set('bet', 999, 'no'); c.allSat(1); return '兩個人喝完茶，改賭誰先上茅房。（在座客人滿意度 +1）'; } },
      ] }) },
    { id: 'c_bet2', w: 10, cond: () => E.due('bet') && E.st().ch.bet.v !== 'no', make: (c) => { E.end('bet'); const wet = G.weather === 'rain' || G.weather === 'snow'; return { title: '約好的那一天', text: `賭天氣的兩位熟客又來了，並排坐在門口看天。${wet ? (G.weather === 'rain' ? '雨打在屋簷上，一位笑得合不攏嘴，一位把帽子往下壓了壓。' : '雪花一片一片飄下來，一位笑得合不攏嘴，一位把帽子往下壓了壓。') : '天上乾乾淨淨，一滴水都沒有。一位笑得合不攏嘴，另一位還不死心，一直抬頭看天。'}`,
      choices: [
        { text: `把錢交給說${wet ? '會' : '不會'}的那一位`, fn: () => { c.money(70); c.rep(2); return '贏的那位拿了錢，當場點了一桌菜，把輸的那位拉過來一起坐：「我一個人哪吃得完。」（+70 文、名聲 +2）'; } },
        { text: '說這包錢可以抵一頓飯，請兩位一起吃', fn: () => { c.money(50); c.allSat(4); return '兩個人想了想，都說划算。吃到一半，又為了明天的天氣吵了起來。（+50 文、在座客人滿意度 +4）'; } },
      ] }; } },
  ];
})(Ev230);
(function () {
  const E = Ev230, base = BUSINESS_EVENTS.filter((e) => !e.v52 && !e.v104 && !e.v166 && !e.v213 && !e.v230);
  const w0 = base.length ? base.reduce((s, e) => s + (e.weight || 1), 0) / base.length * 0.6 : 1;   // 跟 v166 的事件一樣多
  const wrap = (ev) => Object.assign({}, ev, { title: E.tx(ev.title), text: E.tx(ev.text),
    choices: ev.choices.map((c) => Object.assign({}, c, { text: E.tx(c.text, 'player'), fn: () => E.tx(c.fn()) })) });
  const add = (id, w, cond, make) => {
    const key = 'e230_' + id;
    if (BUSINESS_EVENTS.some((b) => b.id === key)) return;
    BUSINESS_EVENTS.push({ id: key, v230: true, weight: Math.round(w0 * w * 100) / 100,
      cond: (c) => E.fresh(id) && !!cond(c),
      make: (c) => { E.st().seen[id] = G.day; return wrap(make(c)); } });
  };
  for (const e of BIZ230) add(e.id, e.w || 1, e.cond, e.make);
  for (const [id, jobs, title, text, ch, more] of STAFF230) add('s_' + id, 1, () => E.on(id, jobs) && (!more || more(E)), (c) => ({ title, text, choices: ch(c, E) }));
})();

// ===== [v230lodge] 住客事件多四種：兩組住客之間、雨夜雪夜、夥伴和住客、清早的事；住客交談多猜謎這類 =====
// 用途：作者 2026-12-28「新增更多種類的經營事件/住客事件/客人對話」
//  ・LODGE230 跟 LODGE104 一樣放進 V52Ev.extra，一起抽，出現的機會不變（住著對得上的客人才會遇到）
//  ・x230_ 開頭；needs 是另外的條件（天氣、季節、哪位夥伴在店裡），寫在 who 的 f 裡
//  ・交談事件 TALK230 放進 LODGER_EVENTS：猜謎（六題）、三件事一件假、代寫家書、比酒量、畫一張像、別人家的店、山上的規矩
const LODGE230 = ((E) => {
  const X = (l) => State.lodgerCtx(l);
  const ev = (title, text, choices) => ({ title, text: E.tx(text), choices: choices.map((c) => Object.assign({}, c, { text: E.tx(c.text, 'player'), fn: () => E.tx(c.fn()) })) });
  const P = E.pay, here = (id) => V52Ev.present(id, false), one = (l) => l.size === 1;
  const both = (w, n) => { for (const l of w) X(l).sat(n); };
  const all = (n) => { for (const l of G.lodgers || []) X(l).sat(n); };
  return [
    // ---- 兩組住客之間 ----
    { key: 'x230_chess', who: [{ t: ['scholar', 'elder', 'taoist', 'official'] }, { t: ['merchant', 'traveler', 'doctor', 'soldier', 'elder', 'wanderer'] }], make: (l, w) => ev('走廊上的棋局',
      `${w[0].name}和${w[1].name}在走廊上擺了一盤棋，下到半夜還沒有分出勝負。燈油添過兩回，兩個人都說再一步就贏了。`, [
        { text: '搬張凳子坐下來看', fn: () => { both(w, 12); return `你看了一會兒，忍不住「啊」了一聲。${w[0].name}和${w[1].name}同時抬頭：「別說！」棋下到雞叫，是和局。`; } },
        { text: '提醒兩位很晚了', fn: () => { both(w, 5); return '兩個人一人抬棋盤的一邊，半步半步挪回房裡，一顆棋子都沒有碰歪。'; } },
      ]) },
    { key: 'x230_wall', who: [{ t: ['yao'] }, { t: ['taoist'] }], make: (l, w) => ev('隔壁住的是誰',
      `${w[0].name}抱著枕頭站在你房門口，聲音小得快聽不見：「隔、隔壁住的……是不是道士？」`, [
        { text: '去跟隔壁說一聲', fn: () => { both(w, 10); return `${w[1].name}開了門，打了個呵欠：「隔壁是什麼來頭，貧道一進門就看出來了。貧道只怕吵，請隔壁半夜別抓老鼠就好。」${w[0].name}的臉紅了。`; } },
        { text: '說那位道長睡得很沉', fn: () => { X(w[0]).sat(6); return `牆那邊正好傳來一陣打呼聲。${w[0].name}聽了一會兒，放心了，抱著枕頭回了房。`; } },
      ]) },
    { key: 'x230_note', who: [{ t: ['scholar'], f: one }, { t: ['escort', 'soldier', 'wanderer'] }], make: (l, w) => ev('塞錯門的紙條',
      `${w[1].name}捏著一張紙條下樓：「掌櫃的，有人往我門縫裡塞了這個。」上面寫著「月下一見，三日不知飯香」。${w[0].name}躲在柱子後面，臉比燈籠還紅。`, [
        { text: '說是夥計練字掉的', fn: () => { X(w[0]).sat(14); X(w[1]).sat(4); return `${w[1].name}唸了兩遍：「字倒是不錯。」${w[0].name}等人走遠了才從柱子後面出來，對你長長地鞠了一躬。`; } },
        { text: '看著柱子，咳嗽一聲', fn: () => { both(w, 8); return `${w[0].name}只好走出來，說是要塞給對面那一間的，數錯了門。${w[1].name}大笑，拍著胸口：「早說嘛！我替{你}送過去！」`; } },
      ]) },
    { key: 'x230_bath', who: [{ t: null }, { t: null }], make: (l, w) => ev('最後一桶熱水',
      `${w[0].name}和${w[1].name}同時走到灶房門口，一人抓著水桶的一邊。熱水只剩這一桶了。`, [
        { text: '再燒一桶（體力 -8）', fn: () => { E.sta(-8); both(w, 12); return '你添柴，兩位客人蹲在灶前幫你搧火。水還沒有燒開，三個人都已經出了一身汗。'; } },
        { text: '請兩位猜拳', fn: () => { const a = Math.random() < 0.5 ? 0 : 1; X(w[a]).sat(12); X(w[1 - a]).sat(2); return `${w[a].name}猜贏了，提著水走了兩步，又走回來，倒了一半到對方的盆子裡：「泡個腳而已，這樣就夠了。」`; } },
      ]) },
    { key: 'x230_show', who: [{ t: ['artist'] }, { t: ['elder', 'lady', 'official'] }], make: (l, w) => ev('一個人的觀眾',
      `${w[0].name}夜裡在後院練功，翻了七個跟斗，落地的時候聽見有人拍手。${w[1].name}披著衣裳坐在石階上，不知道看了多久。`, [
        Object.assign({ text: '端兩碗熱湯過去（-10 文）', fn: () => { X(w[0]).money(-10); both(w, 12); return `${w[0].name}說，平常台下少說也有幾十個人，今天只有一位，反而更緊張。${w[1].name}聽了就說：「那我明天再來看{你}緊張。」`; } }, P(10)),
        { text: '不去打擾，把後院的燈留著', fn: () => { both(w, 7); return '後院的跟斗聲和拍手聲，一直響到很晚才停。'; } },
      ]) },
    { key: 'x230_shoes', am: true, who: [{ t: null }, { t: null }], make: (l, w) => ev('穿錯的鞋',
      `一早，${w[0].name}在走廊上走兩步就掉一次鞋，${w[1].name}扶著牆，腳擠得直皺眉。兩個人看看自己的腳，又看看對方的腳。`, [
        { text: '蹲下來幫兩位換回來', fn: () => { both(w, 8); return `換好了，兩個人在走廊上各走了一圈，都說舒服多了。${w[1].name}這才想起來，昨晚好心把鞋子排整齊的，就是自己。`; } },
        { text: '忍住不笑，端兩杯熱茶過去', fn: () => { both(w, 6); return '兩位客人坐在樓梯上，一邊喝茶一邊把鞋脫了，互相遞過去，誰也不好意思先開口。'; } },
      ]) },

    // ---- 雨夜、雪夜、夏夜 ----
    { key: 'x230_window', who: [{ t: null, f: () => G.weather === 'rain' }], make: (l) => { const x = X(l), n = l.name; return ev('關不上的窗',
      `外頭雨越下越大，${n}的窗子卡住了關不上，雨水一直往床上打。${n}把被子頂在頭上，來敲你的門。`, [
        { text: '找塊木板把窗子釘好（體力 -6）', fn: () => { E.sta(-6); x.sat(14); return `你在外頭釘，${n}在裡面頂著。窗子釘好了，兩個人都濕透了，互相看了看，一起笑了出來。`; } },
        { text: '先換一床乾的被子', fn: () => { x.sat(6); return `${n}把床搬到房間的另一頭，拿臉盆接著水，聽著叮咚叮咚的聲音睡著了。`; } },
      ]); } },
    { key: 'x230_snow', who: [{ t: null, f: () => G.weather === 'snow' }, { t: null }], make: (l, w) => ev('圍著爐子的人',
      `雪夜裡太冷，住客一個一個抱著被子下樓，圍著大堂的爐子坐了一圈。${w[0].name}往旁邊挪了挪，給你留了一個位子。`, [
        Object.assign({ text: '烤一盤花生和年糕（-12 文）', fn: () => { X(w[0]).money(-12); all(10); return '花生殼丟進火裡，劈啪響了一整晚。天亮的時候，被子疊在一起，分不清哪一床是誰的。'; } }, P(12)),
        { text: '坐下來聽大家說故事', fn: () => { all(6); State.gainExp('player', 30); return `${w[1].name}說了一個鬼故事，說到一半，外頭有東西撞門，所有人都抓住了旁邊的人。等了半天，原來只是風。（經驗 +30）`; } },
      ]) },
    { key: 'x230_cool', who: [{ t: null, f: () => State.season() === 1 && G.weather !== 'rain' }], make: (l) => { const x = X(l), n = l.name; return ev('搬到後院的席子',
      `夏天的夜裡悶得睡不著。${n}把席子搬到後院，躺了一會兒，啪的一聲，又一聲，全是在打蚊子。`, [
        Object.assign({ text: '點一把艾草，切半顆西瓜（-10 文）', fn: () => { x.money(-10); x.sat(14); return `艾草的煙把蚊子趕到了隔壁院子。${n}吃著西瓜，把籽一顆一顆吐得好遠，說小時候也是這樣過夏天的。`; } }, P(10)),
        { text: '遞一把扇子過去', fn: () => { x.sat(6); return `${n}搧著搧著就睡著了。早上起來，扇子還握在手裡，手臂上一個包都沒有，腳上卻有十三個。`; } },
      ]); } },

    // ---- 夥伴和住客 ----
    { key: 'x230_sunpo', who: [{ t: ['traveler', 'soldier', 'wanderer', 'escort'], f: () => here('sunpo') }], make: (l) => { const x = X(l), n = l.name; return ev('婆婆的針線',
      `孫婆婆在燈下縫東西，縫的是${n}那件破了的外衣。${n}站在旁邊搓著手，說這件衣裳都穿了十年了，不值得婆婆費這個工夫。`, [
        { text: '把燈挑亮一點', fn: () => { x.sat(15); return `孫婆婆把線咬斷，拿起來抖了抖：「還能再穿十年。」${n}雙手接過去，摸著那幾排剛縫好的線，謝了又謝。（${E.aff('sunpo', 2)}）`; } },
        { text: '說買一件新的比較快', fn: () => { x.sat(6); return `孫婆婆抬頭看了你一眼：「新的是快，可是新的沒有陪人家走過十年的路。」${n}在旁邊一直點頭。`; } },
      ]); } },
    { key: 'x230_huiming', who: [{ t: null, f: () => here('huiming') }], make: (l) => { const x = X(l), n = l.name; return ev('半夜的木魚',
      `半夜，慧明禪師在房裡敲木魚唸經，篤、篤、篤。${n}頂著兩個黑眼圈來敲你的門：「掌櫃的，那位大師……要唸到什麼時候？」`, [
        { text: '去請慧明禪師歇一歇', fn: () => { x.sat(10); return `「阿彌陀佛，貧僧以為大家都愛聽。」木魚停了。過了一會兒，${n}又來敲門：「……現在太安靜了，反而睡不著。」`; } },
        { text: '勸客人跟著數', fn: () => { x.sat(8); return `${n}回房躺下，跟著數。數到一百零八下，隔壁的木魚停了，這間房的打呼聲剛好開始。（${E.aff('huiming', 2)}）`; } },
      ]); } },
    { key: 'x230_xiefu', who: [{ t: ['merchant', 'traveler', 'lady', 'elder', 'scholar'], f: () => here('xiefu') }], make: (l) => { const x = X(l), n = l.name; return ev('走廊上的兩點光',
      `半夜，樓上傳來一聲尖叫。你跑上去一看，${n}坐在地上，指著走廊盡頭：有兩點亮光飄在半空中，一步一步往這邊走過來。`, [
        { text: '喊一聲謝夫', fn: () => { x.sat(9); return `「在。」謝夫舉起手上的茶壺，「檢查到這間房的熱水不足，前來補充。」${n}愣愣地看著謝夫，把杯子遞了過去。（${E.aff('xiefu', 2)}）`; } },
        { text: '先扶客人起來', fn: () => { x.sat(6); return `亮光走近了，是謝夫。謝夫放下茶壺，把自己的眼睛調暗了一半：「抱歉。夜間亮度，已修正。」${n}拍著胸口，說這輩子的膽子都用完了。`; } },
      ]); } },
    { key: 'x230_lubu', who: [{ t: ['soldier', 'wanderer', 'escort'], f: () => here('lubu') }], make: (l) => { const x = X(l), n = l.name; return ev('不敢坐下的客人',
      `${n}下樓倒水，一看見呂布坐在大堂，整個人站得筆直，水從杯子裡滿出來都不知道。呂布看了看對方：「坐。」${n}還是不敢坐。`, [
        { text: '倒兩碗酒，請兩位一起喝', fn: () => { x.sat(15); x.rep(3); return `喝到第三碗，${n}總算敢坐下了，不過只坐了半張凳子。呂布問起邊關的馬，${n}一說起來就停不住，後來整張凳子都坐滿了。（名聲 +3、${E.aff('lubu', 2)}）`; } },
        { text: '跟客人說，那是我們的跑堂', fn: () => { x.sat(8); return `${n}看看呂布肩上的抹布，又看看你，張了張嘴，最後說了一句：「貴店……真是了不起。」`; } },
      ]); } },
    { key: 'x230_aniu', who: [{ t: null, f: () => here('aniu') }], make: (l) => { const x = X(l), n = l.name; return ev('見底的飯鍋',
      `${n}餓得睡不著，下樓想找點東西吃。掀開飯鍋一看，裡面乾乾淨淨。阿牛蹲在旁邊，嘴邊還黏著一顆飯粒。`, [
        Object.assign({ text: '再煮一鍋，三個人一起吃（-12 文）', fn: () => { x.money(-12); x.sat(14); return `阿牛生火，${n}洗米，你切蔥花。吃完以後，鍋又是乾乾淨淨的。（${E.aff('aniu', 2)}）`; } }, P(12)),
        { text: '叫阿牛把藏起來的饅頭拿出來', fn: () => { x.sat(9); return `阿牛愣了一下，回房從枕頭底下摸出兩個饅頭，分了一個給${n}。阿牛看看自己手上那個，想了想，又掰了一半過去。`; } },
      ]); } },

    // ---- 清早 ----
    { key: 'x230_punch', am: true, who: [{ t: ['escort', 'soldier', 'wanderer'] }], make: (l) => { const x = X(l), n = l.name; return ev('倒下來的曬衣竿',
      `天剛亮，${n}在後院練拳，一拳打在曬衣竿上。竿子倒了，昨天剛洗好的被單全掉在地上弄髒了。${n}舉著拳頭，不知道該不該放下來。`, [
        { text: '一起重洗（體力 -5）', fn: () => { E.sta(-5); x.sat(12); return `${n}的力氣大，擰一下就乾了一半，擰第二下，被單裂成了兩條。你們決定剩下的都只擰一下。`; } },
        { text: '說不要緊，請客人繼續練', fn: () => { x.sat(5); return `${n}說什麼也不肯再練了，自己一床一床洗好，重新曬起來，曬得比原來還整齊。`; } },
      ]); } },
    { key: 'x230_wake', am: true, who: [{ t: ['merchant', 'traveler', 'official', 'escort'] }], make: (l) => { const x = X(l), n = l.name; return ev('叫不醒的客人',
      `${n}昨晚交代過，天亮前一定要叫醒。你敲了三次門，三次裡面都清清楚楚地回答：「醒了。」然後又是打呼聲。`, [
        Object.assign({ text: '端一碗剛起鍋的麵放在門口（-8 文）', fn: () => { x.money(-8); x.sat(14); return `你拿扇子往門縫裡搧了三下。打呼聲停了，門開了一條縫，伸出來一隻手，把碗端了進去。`; } }, P(8)),
        { text: '再敲一次，敲大聲一點', fn: () => { x.sat(6); return `隔壁三間房的門全開了，只有${n}那一間沒有。最後是${n}自己滾下床，才醒過來的。`; } },
      ]); } },
    { key: 'x230_books', am: true, who: [{ t: ['scholar'], f: () => G.weather === 'sunny' }], make: (l) => { const x = X(l), n = l.name; return ev('曬了一院子的書',
      `${n}趁著日頭好，在後院{季:鋪了席子|鋪了席子|鋪了席子|擺了幾張長凳}，把帶來的書一本一本攤開來曬。母雞在書上走來走去，低頭啄了啄，又抬頭看了看，像是在讀。`, [
        { text: '幫忙趕雞、翻書頁（體力 -3）', fn: () => { E.sta(-3); x.sat(12); x.rep(2); return `曬到中午，書都暖呼呼的。${n}翻開其中一本，書頁中間多了一根雞毛：「正好，當書籤。」（名聲 +2）`; } },
        { text: '把雞關回雞舍', fn: () => { x.sat(8); return `${n}在院子裡坐了一個上午，看完了三本書。雞在雞舍裡叫了一個上午。`; } },
      ]); } },
    { key: 'x230_porridge', am: true, who: [{ t: ['lady', 'official', 'merchant'], f: one }], make: (l) => { const x = X(l), n = l.name; return ev('第一次煮粥',
      `${n}一大早捲起袖子進了灶房，說這輩子想自己煮一次粥。過了半炷香，灶房的窗子冒出了黑煙。`, [
        { text: '站在旁邊，一步一步教', fn: () => { x.sat(16); return `第二鍋總算是白的。${n}端著碗，一口一口喝完，問你有沒有罐子，想帶一點回家給家裡人看。`; } },
        { text: '先開窗，再把鍋子搶下來', fn: () => { x.sat(4); return `${n}的臉上一道黑、一道白，看了看鍋底：「原來煮粥要放水啊。」`; } },
      ]); } },
  ];
})(Ev230);
{
  const cat = V52Ev.byCat['住客'] || (V52Ev.byCat['住客'] = []);
  for (const e of LODGE230) if (!cat.some((x) => x.key === e.key)) { const o = Object.assign({ cat: '住客', am: false }, e); V52Ev.extra.push(o); cat.push(o); }
}
const RIDDLE230 = [
  ['有頭沒有脖子，有眼睛沒有眉毛；沒有腳走得遠，有翅膀飛不高。', '魚', ['蛇', '船']],
  ['千條線，萬條線，落進水裡就不見。', '雨', ['麵條', '頭髮']],
  ['一間白房子，沒有門也沒有窗，裡面住著一個黃胖子。', '雞蛋', ['饅頭', '月亮']],
  ['日頭出來跟著走，日頭下山就不見；你跑多快，它就跑多快。', '影子', ['鞋子', '小狗']],
  ['別人越洗越乾淨，它是越洗越髒。', '水', ['抹布', '衣裳']],
  ['身上好幾個洞，一口氣吹進去，滿屋子都聽得見。', '笛子', ['蓮藕', '灶口']],
];
LODGER_EVENTS.push(...((E) => {
  const P = (n) => ({ req: () => G.money >= n, reqText: '銀兩不足' });
  const wrap = (e) => Object.assign(e, { v230: true, make: ((m) => (x) => { const o = m(x); return { title: E.tx(o.title), text: E.tx(o.text), choices: o.choices.map((c) => Object.assign({}, c, { text: E.tx(c.text, 'player'), fn: () => E.tx(c.fn()) })) }; })(e.make) });
  return [
    { id: 'riddle230', types: null, weight: 2, make: (x) => {
      const [q, a, bad] = U.pick(RIDDLE230), n = x.l.name;
      const right = { text: a, fn: () => { x.sat(15); const id = U.pick(['dates', 'honey', 'tea', 'osmanthus']); x.item(id, 2); return `${n}一拍大腿：「對了！」說好了猜中有獎，從包袱裡拿出兩份${INGREDIENTS[id].name}塞給你。（${INGREDIENTS[id].name} ×2）`; } };
      const L = [right, ...bad.map((b) => ({ text: b, fn: () => { x.sat(6); return `${n}笑得眼睛都看不見了，把謎底寫在桌上給你看，是「${a}」。走的時候還在笑。`; } }))];
      return { title: '猜個謎', text: `${n}閒著沒事，要出個謎給你猜：「${q}猜一樣東西。」`, choices: U.shuffle(L) };
    } },
    { id: 'liar230', types: ['traveler', 'wanderer', 'escort', 'merchant'], weight: 2.5, make: (x) => {
      const n = x.l.name, T = [['在雪山頂上睡過一夜', '那晚旁邊還睡著一頭熊，早上起來才發現。'], ['被一隻鵝追了三里路', '那隻鵝到現在還認得我。'], ['跟皇帝在同一間茶館喝過茶', '隔著一條街看到轎子，也算嘛。'], ['一口氣吃過三十個包子', '吃完躺了兩天。'], ['在海上見過會發光的魚', '亮得可以看書。'], ['從來沒有迷過路', '……除了來這裡的時候。']];
      const p = U.shuffle(T.slice()).slice(0, 3), k = Math.floor(Math.random() * 3);
      return { title: '三件事一件假', text: `${n}伸出三根手指：「我說三件事，只有一件是假的，猜中了，今晚的茶錢算我的。我${p[0][0]}；我${p[1][0]}；我${p[2][0]}。」`,
        choices: p.map((t, i) => ({ text: `「${t[0]}」是假的`, fn: () => {
          if (i === k) { x.sat(12); x.money(30); return `${n}愣了一下，乖乖掏出 30 文：「${U.pick(['眼力不錯。這件事我騙過十七個人了。', '你怎麼看出來的？我講的時候連眼睛都沒眨。', '唉，我就知道第幾件要編得更像一點。', '被你猜中了。下一間客棧，我換一件來講。', '算你厲害。我娘到現在還信這件事呢。'])}」（+30 文）`; }
          x.sat(8); return `「這件是真的！」${n}得意得很，「${t[1]}」`;
        } })) };
    } },
    { id: 'writeletter230', types: ['soldier', 'traveler', 'escort'], weight: 2.5, make: (x) => { const n = x.l.name; return { title: '代寫一封家書', text: `${n}拿著紙筆在你旁邊站了半天，才開口說自己不會寫字：「能不能幫我寫一封信回家？就寫……我很好，不用掛念。」`,
      choices: [
        { text: '照著寫，一個字不多', fn: () => { x.sat(10); return `${n}把那張紙看了又看：「原來『我很好』這三個字，是長這個樣子。」`; } },
        { text: '問問對方，還有沒有想說的', fn: () => { x.sat(16); x.later(U.randInt(5, 8), { rep: 5, text: `${n}寄回家的那封信有了回音。家裡人託人帶話來，說信唸了三遍，要謝謝替他們寫字的人。（名聲 +5）` }); return `${n}想了想，問起家裡的狗、門口的棗樹，還有娘的膝蓋好一點了沒有。寫到後來，三張紙都寫滿了。`; } },
      ] }; } },
    { id: 'drink230', types: ['soldier', 'escort', 'wanderer', 'merchant'], weight: 2, make: (x) => { const n = x.l.name; return { title: '比一比酒量', text: `${n}把兩個大碗往桌上一擺，倒得滿滿的：「掌櫃的，你要是喝得過我，明天我把朋友都叫來你這裡吃飯！」`,
      choices: [
        { text: '端起來就喝（體力 -12）', fn: () => { E.sta(-12); x.sat(12); if (Math.random() < 0.55) { x.buff('guests', 0.08, 1); return `喝到第五碗，${n}指著柱子說：「掌櫃的，你怎麼長這麼高了？」然後趴了下去。（明天客人會多一些）`; } return `喝到第四碗，你發現桌子有兩張，${n}也有兩位，兩位都在笑你。`; } },
        { text: '拿茶陪對方喝', fn: () => { x.sat(8); return `一碗酒，一碗茶，喝到最後，${n}在找床，你在找茅房。`; } },
      ] }; } },
    { id: 'draw230', types: ['artist', 'scholar'], weight: 2, make: (x) => { const n = x.l.name; return { title: '畫一張像', text: `${n}鋪開紙，對著你比了比：「掌櫃的，別動。你這個樣子，我想畫下來。」`,
      choices: [
        { text: '坐好讓對方畫', fn: () => { x.sat(12); return `你坐得腰都痠了。畫好一看，畫的是你趴在櫃檯上睡著的樣子，口水都畫出來了。${n}說：「這張最像。」`; } },
        { text: '請對方改畫客棧', fn: () => { x.sat(8); x.rep(4); return `${n}把客棧、燈籠、門口的客人都畫了進去。畫掛在櫃檯旁邊，每個客人都湊過去找，看裡面有沒有自己。（名聲 +4）`; } },
      ] }; } },
    { id: 'advice230', types: ['merchant', 'critic', 'official'], weight: 2, make: (x) => { const n = x.l.name; return { title: '別人家的店', text: `${n}走過不少地方，住過不少店：「掌櫃的，你這裡有一樣不如別人，想不想聽？」`,
      choices: [
        { text: '拿紙筆記下來', fn: () => { x.sat(10); x.buff('guests', 0.05, 3); return `「門口的燈籠，掛高半尺，從橋那頭就看得到了。」你當晚就搬了梯子。${n}在底下喊：「再高一點！過了過了！」（三天內客人會多一些）`; } },
        { text: '先問有哪一樣比別人好', fn: () => { x.sat(14); return `${n}想了想，指指桌上：「別人家的茶，第三泡就淡了。你們每一壺都是新泡的。」至於不如別人的是哪一樣，說著說著就忘了。`; } },
      ] }; } },
    { id: 'rule230', types: ['yao', 'immortal'], weight: 3, make: (x) => { const n = x.l.name; return { title: '人的規矩', text: `${n}很認真地請教你：「付了錢，還要說謝謝；收了錢，也要說謝謝。那到底是誰謝誰？」`,
      choices: [
        { text: '說兩邊都謝，下次才會再見面', fn: () => { x.sat(14); return `${n}想了很久，點點頭，對著你說謝謝，對著茶壺也說謝謝，對著樓梯又說了一次，才上樓去。`; } },
        { text: '說自己也沒想過', fn: () => { x.sat(10); return `你們兩個坐在樓梯口想了半天，誰也沒有想出來。後來${n}說：「不知道也沒有關係，說了心裡很舒服。」`; } },
      ] }; } },
  ].map(wrap);
})(Ev230));

// ===== [v230talk] 客人對話多七種：說夥計、跟夥計一問一答、隔壁桌搭話、吃到什麼味、看別桌的菜、看店裡的擺設、說店裡的近況 =====
// 用途：作者 2026-12-28「新增更多種類的經營事件/住客事件/客人對話」
//  ・一桌吃飯的時候說一次話（sim.js 的 eating），有一部分改成這七種；其他照舊（同桌一搭一唱、性子、天氣、身分）。吃得久的桌子可能再說一次
//  ・CREW230[夥伴] = { see: 客人看著那位夥計說的話, ask: 客人和那位夥計一人一句 }，要在同一層樓上工才會說到
//  ・NEAR230：兩張桌子之間，a 先開口；TASTE230：吃到的那道菜是什麼味；ROOM230：店裡擺了什麼；NEWS230：店裡最近的事
//  ・OWN230 每種客人多幾句；TEMPER207 多四種性子：忘東忘西、信風水、第一次進城、話很少
//  ・句子裡的「你」照對方是男是女換；{dish} 是菜名。只有畫面上的泡泡，不影響營業的結果
//  ・第八種 omen：各地頭目騷動的消息，句子在檔案最後面的 [v240omen]
const CREW230 = {
  player: { see: ['掌櫃的自己端菜啊？真勤快。', '這位就是雲來的掌櫃？比我想的年輕。'], ask: [['掌櫃的，生意好不好？', '託各位的福，還過得去。'], ['掌櫃的吃過飯了沒有？', '等大家吃完，就輪到我了。']] },
  lian: { see: ['阿蓮姑娘剛才又多給我一勺。', '那位姑娘對誰都笑，看了胃口都好。'], ask: [['姑娘，這湯怎麼這麼香？', '阿蓮熬了一個早上喔。'], ['能不能多給點飯？', '好呀，阿蓮給您壓得滿滿的。']] },
  qing: { see: ['那位擦桌子，跟練劍一樣。', '看到沒？盤子剛才在空中轉了一圈！'], ask: [['有這種身手，怎麼在這裡端盤子？', '師父說，端盤子也是修行！'], ['真的會飛嗎？', '會！……可是掌櫃的說，店裡不准飛。']] },
  mo: { see: ['那位一看就是讀過書的。', '上個菜還會說出處，長見識了。'], ask: [['這道菜有什麼典故？', '典故在下還在查，客官先趁熱吃。'], ['幫我看看，這個字怎麼唸？', '唸「饕」。客官現在的樣子，就是這個字。']] },
  miao: { see: ['她剛才是不是在跟青菜說話？', '窗邊的花，今天開得特別好。'], ask: [['小姑娘在跟誰說話呀？', '盆栽呀。它說您今天穿得很好看。'], ['這盤青菜怎麼這麼甜？', '因為早上我有唱歌給它聽！']] },
  shan: { see: ['那位的手臂，比我的大腿還粗。', '有他站在那裡，誰敢鬧事。'], ask: [['大哥以前是做什麼的？', '俺以前走鏢，現在跑堂。'], ['這罈酒搬得動嗎？', '客官，俺連您一起搬都行。']] },
  jiu: { see: ['那位姑娘……我是不是在畫上見過？', '（看著看著，筷子夾到了自己的袖子）'], ask: [['姑娘今年多大了？', '奴家的年紀，客官猜到明年也猜不著。'], ['再來一壺！', '這已經是第六壺了，奴家先扶您出門吧。']] },
  tie: { see: ['那姑娘單手就把桌子挪開了。', '她剛才看我的刀，看得我有點不好意思。'], ask: [['姑娘，我這把刀還能用嗎？', '能！拿去切豆腐剛剛好！'], ['手上怎麼都是繭？', '打鐵打的！您家的鍋破了也可以拿來！']] },
  xuan: { see: ['那位小道長怎麼在端菜？', '門口那道符，是貼給誰看的？'], ask: [['道長，替我算一卦？', '客官今天宜吃肉，宜再加一盤！'], ['道長，這店裡乾不乾淨？', '乾淨！貧道貼了二十張符，還拖了三遍地。']] },
  jinling: { see: ['那位盯著我的盤子看，我不敢剩。', '聽說論刀工，整個鎮上找不到第二個。'], ask: [['這朵花是蘿蔔刻的？', '不然呢？本小姐刻的。吃掉，不准帶走。'], ['可以不放蔥嗎？', '……這一次，就依你。']] },
  shenyan: { see: ['那位一走過來，我就想起自己少繳了稅。', '一直看著門口的那位，是捕快吧？'], ask: [['為什麼一直看我？', '你的鞋，左右穿反了。'], ['今天店裡太平吧？', '太平。你的錢袋掉在凳子底下。']] },
  ruyan: { see: ['光聽那位報菜名，我就飽了。', '昨天那段書沒說完，我今天是來聽結局的。'], ask: [['昨天那位將軍，後來到底死了沒有？', '客官先把麵吃完，將軍自然會醒。'], ['說一段來聽聽？', '開頭兩文，結局五文！']] },
  aishan: { see: ['這個香味是沙海的，我在那邊聞過。', '那位大哥一笑，整間店都聽得見。'], ask: [['門口那隻駱駝會咬人嗎？', '不會，兄弟！牠只會吐口水！'], ['肉怎麼烤才會這麼香？', '火大，孜然多，朋友也要多！']] },
  yan: { see: ['那位白頭髮的，走路怎麼一點聲音都沒有？', '他擦過的桌子，我都不敢放手肘。'], ask: [['您貴姓？', '端菜的。'], ['您是不是……那位劍仙？', '客官，菜要涼了。']] },
  xiefu: { see: ['剛才那位的手，是不是「喀」了一聲？', '湯端過來，連一點波紋都沒有。'], ask: [['不用吃飯嗎？', '不用。請客官，替謝夫多吃一碗。'], ['請問您是人，還是……', '是夥計。請慢用。']] },
  lubu: { see: ['那位跑堂的，站著比門還高。', '他端來的菜，我不敢說不好吃。'], ask: [['這位壯士，茶涼了……', '涼了？吾去把灶燒旺！'], ['您真的是……那個呂布？', '正是跑堂呂布！還要不要加飯！']] },
  yaoguang: { see: ['那位姑娘對著一碗飯看了好久。', '她剛才問我，銅錢為什麼要是圓的。'], ask: [['姑娘是哪裡人？', '上面。……再上面一點。'], ['姑娘沒見過蔥花？', '見過了！今天是第三次！']] },
  baizhi: { see: ['那位看了我一眼，我就把酒放下了。', '來吃飯還能順便看病，划算。'], ask: [['大夫，我最近老是睡不著。', '少喝茶。您手上那杯，是第五杯了。'], ['這道菜我能吃嗎？', '能吃。只准吃半碗。']] },
  moyu: { see: ['那位都不說話，是不是我得罪他了？', '他走過去，桌子底下的貓都沒有醒。'], ask: [['這是什麼肉？', '雞。'], ['今天天氣真好啊。', '……嗯。', '你們家的夥計，真老實。']] },
  aniu: { see: ['那位端著菜，眼睛一直看著我的碗。', '一次扛三罈酒！三罈！'], ask: [['小哥，吃飽了沒有？', '吃了！……客官那塊肉還要嗎？'], ['這道好不好吃？', '好吃！俺早上吃了三盤！']] },
  sunpo: { see: ['婆婆倒的茶，總是剛好不燙嘴。', '婆婆剛才偷偷在我碗裡多放了一顆蛋。'], ask: [['婆婆，這茶怎麼泡的？', '急不得。跟找對象一樣，急不得。'], ['婆婆，不用再添飯了……', '瘦成這樣，哪裡夠！']] },
  haire: { see: ['她說話好輕，要把耳朵湊過去聽。', '那盞燈，怎麼白天也點著？'], ask: [['海上好玩嗎？', '很大。也很安靜。'], ['這魚新不新鮮？', '牠早上還跟我說過話。', '……我改吃豆腐。']] },
  mohui: { see: ['那位擦鏡子，比我洗臉還仔細。', '說話慢慢的，聽了心裡很舒服。'], ask: [['今天有什麼好菜？', '今天的菜，都是今天的。'], ['我們是不是在哪裡見過？', '也許是在哪一面鏡子裡。']] },
  tiangu: { see: ['從旁邊走過去都是甜的，我的牙先痠了。', '她一笑，我就多點了一碗糖水。'], ask: [['糖水可以少糖嗎？', '少糖？那就不叫糖水囉！'], ['我牙痛……', '那喝這碗，不用嚼！']] },
  hailao: { see: ['他說一句話，我碗裡的湯就晃一下。', '那位走路一搖一擺的，是跑船的吧。'], ask: [['船老大，海上最怕什麼？', '最怕船上沒酒！'], ['您抓過最大的魚有多大？', '這麼大！……好吧，沒有那麼大。']] },
  zhongwan: { see: ['那位看了我一眼，說我該回家了。', '店裡有更夫，都不用自己記時辰。'], ask: [['現在什麼時辰了？', '離您上次問，才過了一盞茶。'], ['晚上都不睏嗎？', '晚上不睏。白天請小聲一點。']] },
  guqu: { see: ['我嚼東西的聲音，那位好像都聽得見。', '連放碗的聲音都好聽。'], ask: [['我唱歌好不好聽？', '客官的飯很好吃吧？多吃一點。'], ['怎麼一直皺眉頭？', '隔壁桌在敲碗，拍子一直不對。']] },
  hongxiao: { see: ['走個路也能轉三圈，看得我頭都暈了。', '那麼長的紅袖子，竟然沾不到湯。'], ask: [['再轉一圈吧！', '再點一道，我就再轉一圈！'], ['這樣轉不會暈嗎？', '不會！客官怎麼自己暈了？']] },
  xiaoqi: { see: ['我的筷子呢？……怎麼在那位小哥耳朵後面！', '你看那位，碗疊到第八層了。'], ask: [['變個戲法來看看！', '好！客官請看，您的錢袋……還在還在！'], ['這一招難不難？', '不難，摔破三百個碗就會了！']] },
  qiushui: { see: ['那位姑娘一直看著河那邊。', '問她哪條魚好，她指的那條真的好。'], ask: [['今天哪裡釣得到魚？', '傍晚去東邊，釣得到。'], ['姑娘平常都做些什麼？', '釣魚。', '……然後呢？']] },
  laohuai: { see: ['老伯塞給我一顆梨，說不收錢。', '那位老伯一直在唸後院那幾棵樹的名字。'], ask: [['老伯，這果子甜不甜？', '咬一口就知道，甜到牙齒掉！'], ['您老身體真好。', '天天跟樹說話，不會老。']] },
  huiming: { see: ['大師端的菜，吃起來特別安心。', '大師一笑，我剛才那口氣就消了。'], ask: [['大師，我能再吃一塊肉嗎？', '施主，肉已經在您嘴裡了。'], ['大師，怎樣才能不煩惱？', '先把這碗飯吃完。', '……吃完了。', '再添一碗。']] },
  xueshou: { see: ['那位一笑，我背後就一陣涼。', '菜是真好吃，人是真嚇人。'], ask: [['大、大廚，這道菜叫什麼？', '「最後一頓」。', '……', '名字是新取的，不好聽？'], ['可以少辣嗎？', '可以。……本座今天心情好。']] },
};
// 兩張桌子之間：[先開口的客人, 回話的客人（null 誰都行）, 句子]
const NEAR230 = [
  ['kid', 'soldier', ['你的刀是真的嗎？', '真的。別摸。', '……摸一下下？']],
  ['kid', 'elder', ['你的牙齒去哪裡了？', '跟你一樣，掉了。', '那還會再長嗎？']],
  ['kid', 'immortal', ['你真的會飛嗎？', '會。吃太飽就飛不動。']],
  ['kid', 'escort', ['車上那個箱子裡是什麼？', '裝著一個問太多的小孩。', '……']],
  ['kid', null, ['你碗裡那塊肉不吃了嗎？', '……給你，拿去。', '謝謝！那一塊呢？']],
  ['scholar', 'merchant', ['說話能不能小聲一點？我在背書。', '背得出來，這頓我請！']],
  ['scholar', 'kid', ['你會寫自己的名字嗎？', '會！我畫給你看！']],
  ['wanderer', 'escort', ['這一趟押的是什麼？', '不能說，說了我就沒飯吃了。']],
  ['wanderer', 'artist', ['你那把劍是真的嗎？', '木頭的。你那把呢？', '……我的是真的，劍鞘是借的。']],
  ['taoist', 'yao', ['這位道友，身上有山裡的味道。', '我、我住山上！很普通的山上！']],
  ['yao', 'kid', ['你那塊魚不吃了嗎？', '給你！你的牙齒好尖喔！', '……人都這樣，都這樣。']],
  ['doctor', 'merchant', ['這位，少喝一杯吧。', '大夫，坐在隔壁也收診金嗎？']],
  ['doctor', 'escort', ['肩膀的傷還沒好全吧？', '大夫，我還沒坐下你就看出來了？']],
  ['official', 'farmer', ['今年山上的柴好砍嗎？', '大人要不要來試一天？']],
  ['critic', null, ['你那盤，借我看一眼。', '看可以，筷子放下。']],
  ['elder', 'lady', ['我家孫子今年二十二，人很老實。', '您上回說的是二十一。', '長大了嘛。']],
  ['elder', 'soldier', ['你多吃一點，我兒子以前也穿這身衣服。', '老人家，我敬您一杯。']],
  ['artist', null, ['要不要看我用鼻子接花生？', '接不住呢？', '那就吃掉。']],
  ['soldier', 'doctor', ['大夫，我這膝蓋一下雨就痛。', '那你幫我看看，明天會不會下雨？']],
  ['merchant', 'farmer', ['大哥，你那捆柴賣不賣？', '賣。這一根不賣，這是我的筷子。']],
  ['traveler', null, ['你那道是什麼？看起來好好吃。', '不知道，我是指著隔壁桌點的。']],
  ['lady', 'scholar', ['你的書拿倒了。', '……我在練倒著背。']],
  ['immortal', 'elder', ['小朋友，慢慢吃。', '我都七十了！', '是啊，小朋友。']],
  ['immortal', 'taoist', ['你那套步法，第三步踩錯了。', '前輩怎麼知道？', '那一步是我寫錯的。']],
  ['farmer', 'traveler', ['往北走？橋斷了，走西邊那條。', '難怪我走了一早上，一個人都沒碰到。']],
  [null, null, ['不好意思，醋借一下。', '拿去，我們這桌夠酸了。']],
  [null, null, ['你們也在等那道湯？', '等到一壺茶都喝完了。', '那我們一起等。']],
  [null, null, ['聽口音，你也是北邊來的？', '我住這條街上。', '……喔。']],
  [null, null, ['我們多了一雙筷子，要不要？', '正好，我們少一雙。']],
  [null, null, ['你們這道好吃嗎？', '不好吃。', '那你怎麼吃第二盤了？']],
];
// 吃到什麼味說什麼話（RECIPE 的 tags）
const TASTE230 = {
  辣: ['嘶……好辣……再來一口。', '水！……不是，我是說再來一盤。', '辣到耳朵都在響。', '吃{dish}就是要流汗！', '（一邊擦眼淚，一邊繼續夾）'],
  甜: ['甜的！心情一下就好了。', '甜得剛剛好，再一塊也行。', '小時候過年，才吃得到這麼甜的。', '{dish}要先吃還是最後吃？……先吃。'],
  醇: ['酒香是從裡面透出來的。', '這一口下去，肩膀都鬆了。', '{dish}要慢慢吃，吃快了浪費。', '光吃菜也會醉嗎？我的臉好熱。'],
  清: ['清清淡淡的，胃很舒服。', '看起來沒什麼，越吃越有味道。', '吃這個，晚上睡得好。', '{dish}吃完，嘴裡還有一點甜。'],
  鮮: ['鮮！眉毛都要掉了。', '這盤底的湯我也要喝掉。', '{dish}用的一定是今天的貨。', '先別說話，讓我把這口吞下去。'],
  香: ['這香味，我在街口就聞到了。', '香到隔壁桌一直看我。', '（把盤子端起來，又聞了一遍）', '{dish}的香味會跟著我回家，我家的狗有福了。'],
  補: ['吃完這個，我可以走三十里。', '大夫叫我多吃這個，總算有一次願意聽。', '手腳都暖起來了。', '{dish}要連湯吃完，才不會白補。'],
};
const GLANCE230 = ['隔壁桌那道是什麼？……{dish}啊。', '早知道就點{dish}了。', '你看，又是{dish}，這裡的人都點那個。', '下回一定要點{dish}，我寫在手上了。', '（眼睛跟著隔壁桌的{dish}走）', '跟隔壁桌換一口{dish}，會不會太失禮？'];
// 店裡擺了什麼（DECOR 的 id）
const ROOM230 = {
  plant: ['門邊那盆景，比我上次來又高了。', '（偷偷摸了一下盆景的葉子，是真的）'], lantern: ['這燈籠一照，誰的臉色都好看。', '門口的燈籠，從橋那頭就看得到。'],
  stonelion: ['門口那對石獅子，左邊那隻是不是在笑？', '我進門前摸了石獅子的頭，聽說會發財。'], stonelamp: ['院子裡那盞石燈籠，夜裡一定很好看。'],
  painting: ['牆上那幅山水，看久了好像有風。', '畫裡那個釣魚的人，坐了多久了？'], screen: ['屏風後面坐的是誰呀？', '屏風上那隻鳥，一直在看我的飯。'],
  shrine: ['祖師爺面前的供品，比我這桌還好。'], storyteller: ['今天說書說到哪一段了？', '我是來聽書的，順便吃飯。'], rockery: ['那座假山，我孫子每次來都要爬。', '庭園裡的水聲，聽了很舒服。'],
  stage: ['等一下有沒有人上台？', '我特地挑了看得到台子的位子。', '在這裡吃飯還有戲看，真划算。'], lift: ['樓上的籃子自己上去了！', '我的菜剛才從我頭上飛過去了。'],
  hotspring: ['後院那個溫泉，不住店可以泡嗎？'], goldsign: ['那塊金字招牌，亮得我睜不開眼。', '我是來看招牌的，順便吃飯。'], vip: ['包廂裡坐的是什麼人？門簾都沒掀開過。'],
};
// 店裡最近的事：條件對上才說
const NEWS230 = [
  { ok: () => G.duelResults && G.duelResults[State.month()] === 'win', L: ['聽說這個月有人來踢館，結果輸了回去。', '踢館那天我在場！那盤菜，嘖嘖。'] },
  { ok: () => G.duelResults && G.duelResults[State.month()] === 'lose', L: ['踢館輸了又怎樣，我還是愛吃這家的。', '上回比輸了？下回一定贏得回來。'] },
  { ok: () => { const f = FESTIVALS[`${State.month()}-${State.dom() + 1}`]; NEWS230.f = f && f.name; return !!f; }, L: ['明天就是{fest}了，家裡什麼都還沒買。', '明天{fest}，這裡一定擠滿人，我今天先來。'] },
  { ok: () => (G.lodgers || []).length >= 6, L: ['聽說樓上都住滿了。', '昨天我表哥來投宿，差點沒有房間。'] },
  { ok: () => G.rep >= 1500, L: ['我從隔壁縣走過來的，就為了這一頓。', '現在到哪裡都有人問，你吃過雲來沒有。'] },
  { ok: () => G.rep < 150, L: ['這家新換了掌櫃，味道倒是不錯。', '街坊都說，先來看看再說。'] },
  { ok: () => State.joined().length >= 12, L: ['這店裡的夥計，一個比一個特別。', '你們家夥計是從哪裡找來的？'] },
  { ok: () => State.dom() === 1, L: ['剛發了工錢，今天多點一道。'] }, { ok: () => State.dom() >= 9, L: ['月底了，袋子裡只剩這幾枚銅錢了。'] },
];
const OWN230 = {
  farmer: { chatter: ['今天的柴全賣完了，加個菜。', '{季:山上的筍子冒出來了|山上的野莓紅了|山上的蘑菇冒出來了|山上有冬筍可以挖}，過兩天帶一籃來。'], foodWait: ['再晚天就黑了，我還要走山路回家呢。'], star5: ['吃了這頓，明天多砍兩擔！'] },
  kid: { chatter: ['為什麼大人都要先吹一吹？', '我把飯粒排成一個人了！', '碗底有一條魚！畫的！'], foodWait: ['我數到十就會來！一、二、三……九、九、九……'], star5: ['我長大要住在這裡！'] },
  scholar: { chatter: ['（一邊看書一邊吃，拿筷子翻了一頁）', '這盤吃完，再背三頁。', '要是考吃的，我一定考得上。'], order: ['{dish}……筆畫真多，好名字。'], star5: ['回去要寫一篇〈雲來客棧記〉。'] },
  wanderer: { chatter: ['這裡的凳子，比樹枝好睡多了。', '劍靠牆放，刀放桌下，這是規矩。'], foodWait: ['我追一個人追了三天，都沒有這盤菜難等。'], star5: ['這輩子的仇先放一放，再來一碗。'] },
  merchant: { chatter: ['一桌二十文，十桌兩百文……你們一天賺多少？', '這茶葉進價多少？我可以算你便宜一點。'], star5: ['你們要不要開分號？我出錢！'], star2: ['照這個成本，不該是這個味道。'] },
  official: { chatter: ['本官今天只是來吃飯。……真的。', '（把官帽放在旁邊的凳子上，拍了拍灰）'], foodWait: ['衙門裡等公文，也沒有等這麼久。'], star5: ['這道菜，本官准了。'] },
  traveler: { chatter: ['這是我路上吃過的第三十七碗麵。', '再往前走，還有沒有這樣的店？'], order: ['{dish}，我記在路上的本子裡。'], star5: ['回程我還要繞過來。'] },
  taoist: { chatter: ['師父說不可以貪嘴。師父現在不在。', '（把豆腐切成八塊，一卦一塊）'], foodWait: ['無妨，貧道先打個坐。', '……貧道的肚子不肯打坐。'], star5: ['這一碗，抵得過三天早課。'] },
  lady: { chatter: ['（拿帕子擋著嘴，笑個不停）', '別跟我娘說我吃了三碗。'], order: ['{dish}，要擺得好看的。'], star5: ['我要把你們廚子請回家！'], star2: ['我家的廚子都比這個強。'] },
  escort: { chatter: ['（吃一口，看一眼門外的鏢車）', '這趟走完，回家蓋房子。'], foodWait: ['車在外頭，菜在裡頭，我兩邊都不放心。'], star5: ['以後走這條路，都在這裡歇腳。'] },
  elder: { chatter: ['我年輕的時候，一個人吃這一整桌。', '這條街以前是一片菜園子。', '湯好喝，菜也燉得爛，不費牙。'], star5: ['跟我老伴煮的一樣好吃。'], foodWait: ['不急，我什麼都不多，就是時間多。'] },
  artist: { chatter: ['（拿三個橘子拋著玩，拋著拋著剝了一個）', '今天賞錢不多，菜倒是好。'], star5: ['好！（習慣地鞠了一個躬）'], foodWait: ['我先翻個跟斗給大家看，打發時間。'] },
  soldier: { chatter: ['營裡的飯是拿鏟子盛的。', '（坐得筆直，一口一口，吃得很快）'], star5: ['報告！……不是，我是說，好吃！'], order: ['{dish}，兩份！一份帶給站崗的。'] },
  doctor: { chatter: ['（先聞、再看、再嚐一小口，點頭）', '薑放得剛好，吃了暖胃。', '那位吃那麼快，等一下會來找我看病。'], star5: ['這道菜，比我開的藥有用。'] },
  yao: { chatter: ['人類……我們人類的菜真好吃。', '（聽到狗叫，整個人縮了一下）', '這個不用追，也不會跑，真好。'], order: ['旁邊那位點什麼，我就點什麼。'], star5: ['我可以每天下山嗎？……我是說，出門。'] },
  immortal: { chatter: ['山上三百年，不如這一碗。', '（茶杯自己續滿了，看看四周，裝作沒事）'], foodWait: ['不急，上回等一顆桃子，等了九百年。'], star5: ['這味道，帶得回天上嗎？'] },
  critic: { chatter: ['盤子邊擦得這麼乾淨，有心。', '（閉著眼睛嚼了二十下）', '鹽在前，甜在後，中間還藏了一味。'], star5: ['這一頁，只寫一個字：好。'], star2: ['名氣這麼大，味道怎麼這麼小。'] },
};
for (const k in OWN230) {
  const T = GUEST_LINES_BY_TYPE[k] || (GUEST_LINES_BY_TYPE[k] = {});
  for (const key in OWN230[k]) T[key] = (T[key] || []).concat(OWN230[k][key]);
}
Object.assign(TEMPER207, {
  forget: { only: ['elder', 'scholar', 'artist', 'traveler', 'merchant', 'farmer'], L: {
    arrive: ['我來過這裡嗎？……看起來很眼熟。', '奇怪，我是出門買什麼的？'], order: ['{dish}！……我剛才是不是點過了？'], foodWait: ['我點了什麼來著？'], queueWait: ['我排在這裡是要做什麼？'],
    chatter: ['我的傘呢？……喔，我沒帶傘。', '家裡的火有沒有熄？……熄了吧。', '（把筷子插在頭髮上，到處找筷子）'], star5: ['好吃！我一定記得！……這家叫什麼？'], star4: ['好吃。我出門帶錢了嗎？'], star3: ['我吃過了嗎？……喔，吃過了。'], checkin: ['我住哪一間？……喔，我還沒說要住。'], downCheckout: ['鑰匙還你。……這是我家的鑰匙。'] } },
  omen: { not: ['official', 'doctor', 'soldier'], L: {
    arrive: ['我先踩右腳進門。', '門朝南，好，進去。'], order: ['{dish}！單數吉利，來一份。'], full: ['客滿？那是老天要我回家吃。'], foodWait: ['一隻喜鵲、兩隻喜鵲……菜應該要來了。'], queueQuit: ['烏鴉叫了，今天不宜在外面吃。'],
    chatter: ['筷子不能直直插在飯上！', '剛才茶葉立起來了！今天有好事。', '我坐東邊，財在西邊，跟你換個位子。'], star5: ['出門前算過，今天有口福。真準。'], star4: ['大吉。'], star3: ['中平。'], star2: ['我就說今天不宜出門。'], checkin: ['四樓不要。……沒有四樓？那好。'] } },
  newbie: { only: ['farmer', 'traveler', 'scholar', 'yao', 'soldier', 'artist'], L: {
    arrive: ['哇，好多桌子！', '進來就可以坐嗎？要不要先說一聲？'], order: ['這個字……{dish}？對，就這個！'], foodWait: ['是不是要自己去端？'], queueWait: ['原來城裡吃飯要排隊。'],
    chatter: ['這個小碟子是洗手的嗎？……喔，是醬油。', '回去跟村裡的人說，他們一定不信。', '（學隔壁桌的樣子拿筷子）'], star5: ['原來菜可以是這個味道！'], star4: ['比我們村辦喜事那天還好吃！'], star3: ['城裡的飯，跟我們村裡差不多嘛。'], checkin: ['一間房就住我一個人？'], down: ['床軟得我一晚沒睡著。'] } },
  few: { cls: 'soft', only: ['wanderer', 'escort', 'farmer', 'elder', 'doctor', 'soldier'], L: {
    arrive: ['一位。', '有位子？'], order: ['{dish}。'], foodWait: ['菜。', '……'], queueWait: ['（站著，不動）'], queueQuit: ['走了。'], foodQuit: ['不等。'], full: ['喔。'],
    chatter: ['嗯。', '（點了一下頭）', '好。'], star5: ['好吃。……很好吃。'], star4: ['好吃。'], star3: ['行。'], star2: ['鹹。'], star1: ['（搖頭）'], checkin: ['一晚。'], down: ['早。'], back: ['嗯。'] } },
});
const Talk230 = {
  K: { see: 0.1, ask: 0.16, near: 0.14, taste: 0.14, glance: 0.05, room: 0.06, news: 0.05, omen: 0.1, again: 0.45, gap: 1700 },
  // 句子裡的「你」照聽的人換（泡泡之後還會過一次 Gender.tx，{你} 是不要再換的意思）
  to(t, who) {
    const g = who && who.kind === 'worker' ? (who.id === 'player' ? '' : Sex33.of(who.id)) : (who && who.look && who.look.g) || 'm';
    return g ? String(t).replace(/你(?!們)/g, g === 'f' ? '妳' : '{你}') : t;
  },
  // 輪流說：S 句子，A、B 兩個人；中途走掉就不說了
  play(sim, p, S, A, B, q) {
    S.forEach((s, i) => {
      const m = i % 2 ? B : A, o = i % 2 ? A : B;
      const say = () => {
        if (!sim.parties || !sim.parties.includes(p) || p.state !== 'eating' || (q && !sim.parties.includes(q))) return;
        if (m.kind === 'worker' && !(sim.workers || []).includes(m)) return;
        sim.speak(m, [Talk230.to(s, o)], { pri: i ? 1 : 0 });
        if (m.kind === 'worker') Job150.cue(m, 'say');
      };
      if (i) setTimeout(say, Talk230.K.gap * i); else say();
    });
    return true;
  },
  // 同一層樓、在外場上工的夥計
  crew(sim, p) {
    const f2 = !!p.upstairs;
    return (sim.workers || []).filter((w) => CREW230[w.id] && !w.late && !w.wake159 && w.job !== 'cook' && (w.floor === 2) === f2);
  },
  see(sim, p) { const L = Talk230.crew(sim, p); if (!L.length) return false; const w = U.pick(L); return Talk230.play(sim, p, [U.pick(CREW230[w.id].see)], U.pick(p.members), null); },
  ask(sim, p) { const L = Talk230.crew(sim, p); if (!L.length) return false; const w = U.pick(L); return Talk230.play(sim, p, U.pick(CREW230[w.id].ask), U.pick(p.members), w); },
  dist(p, q) { return Math.hypot(q.members[0].x - p.members[0].x, q.members[0].y - p.members[0].y); },
  // 同一層樓、坐著的其他桌，近的排前面
  side(sim, p) {
    return sim.parties.filter((q) => q !== p && q.table && q.members.length && ['eating', 'waitFood'].includes(q.state) && !!q.upstairs === !!p.upstairs)
      .sort((a, b) => Talk230.dist(p, a) - Talk230.dist(p, b));
  },
  near(sim, p) {
    const Q = Talk230.side(sim, p), dist = (q) => Talk230.dist(p, q);
    if (!Q.length) return false;
    const own = [], any = [];
    for (const n of NEAR230) if (!n[0] || n[0] === p.type) for (const q of Q) if (!n[1] || n[1] === q.type) (n[0] ? own : any).push([n, q]);
    const L = own.length && Math.random() < 0.75 ? own : any;
    if (!L.length) return false;
    L.sort((a, b) => dist(a[1]) - dist(b[1]));
    const d = dist(L[0][1]), [n, q] = U.pick(L.filter((x) => dist(x[1]) <= d + 30));   // 坐得近的才搭得上話
    return Talk230.play(sim, p, n[2], U.pick(p.members), U.pick(q.members), q);
  },
  taste(sim, p) {
    const o = U.pick((p.orders || []).filter((x) => x.state === 'served' && RECIPE[x.rid])); if (!o) return false;
    const L = (RECIPE[o.rid].tags || []).flatMap((t) => TASTE230[t] || []); if (!L.length) return false;
    sim.speak(U.pick(p.members), L, { pri: 0, dish: RECIPE[o.rid].name }); return true;
  },
  glance(sim, p) {
    const mine = new Set((p.orders || []).map((o) => o.rid));
    const L = sim.parties.filter((q) => q !== p && !!q.upstairs === !!p.upstairs).flatMap((q) => (q.orders || []).filter((o) => o.state === 'served' && RECIPE[o.rid] && !mine.has(o.rid)));
    if (!L.length) return false;
    sim.speak(U.pick(p.members), GLANCE230, { pri: 0, dish: RECIPE[U.pick(L).rid].name }); return true;
  },
  room(sim, p) { const ks = Object.keys(ROOM230).filter((k) => G.decor && G.decor[k]); if (!ks.length) return false; sim.speak(U.pick(p.members), ROOM230[U.pick(ks)], { pri: 0 }); return true; },
  news(sim, p) {
    const L = NEWS230.filter((n) => n.ok()); if (!L.length) return false;
    sim.speak(U.pick(p.members), [U.pick(U.pick(L).L).split('{fest}').join(NEWS230.f || '')], { pri: 0 }); return true;
  },
  omen(sim, p) { return Omen240.talk(sim, p); },
  // 這一桌這一次要不要說這幾種；說了回傳 true，不說就照原本的
  table(sim, p) {
    if (!sim.speechOn || !p || !p.members.length) return false;
    let r = Math.random();
    for (const k of ['see', 'ask', 'near', 'taste', 'glance', 'room', 'news', 'omen']) { if (r < Talk230.K[k]) return Talk230[k](sim, p); r -= Talk230.K[k]; }
    return false;
  },
};
if (typeof window !== 'undefined') { window.Talk230 = Talk230; window.Ev230 = Ev230; }

// ===== [v234forge] 一錘一錘打：桿子左右走，敲在目標圈裡；裝備越高級，敲的次數越多、越難 =====
// 用途：作者 2026-12-28「想把敲擊改成像節奏遊戲那樣，有一個目標圈，桿子左右移動，敲下去要剛好在目標圈」
//   （取代同一天稍早做的「看火色、選哪裡敲、敲多重」）。打造、重鍛視窗的「一錘一錘打」（Forge.goHTML 的 forge234Go）開這個畫面
//  ・敲幾下就是品級：凡品 1、良品 2、珍品 3、稀世 4、傳說 5
//  ・每一錘看離圈的正中間多遠，分成天成、得手、平平、失手（圈外），成功率照 TIER 的 add 加減（作者說的是絕品、剛好、尚可、不良，後來要更像仙俠的講法）。品級越高，桿子越快、圈越小
//  ・每一錘的圈在哪裡、多大、桿子多快都重新抽。同一件最快的將近最慢的兩倍，慢的、中間的、快的都會輪到，先後打亂；等越久（折返越多次）桿子越快（作者 2026-12-28「整體速度的變化可以再大一點，難度可以再高一點」）
//  ・可以不敲：還沒敲就淬火，成功率不變；敲到一半也可以收手，沒敲的不加不減（可是做工要每一錘都敲完才算）
//  ・做工：每一錘都是天成＝神工，每一錘都有得手以上＝細工
//  ・每一錘多給的能力（作者 2027-01-02「新增額外屬性獎勵，例如多５～１０點之類的」）：每一錘先寫好是哪一種能力（stats：第一錘是這件裝備最主要的，後面的輪流抽，不會抽到用不到的），天成、得手照 PT 加點。
//    打成才有，打造、重鍛都算；絕活「加成算兩份」連這個一起算，修好、重敲的照新的等級算。一口氣打完沒有
//  ・絕活：每位冶煉師有自己的一招，打一件用一次（ART 的 k 是哪一種效果，FX 是說明）；少掌櫃學會姜家鍛法就換一招
//  ・副材料除了成功率，還有打的時候的用處（ORE111 的 hd）
//  ・淬火以後算結果（result）：{ d 成功率加減多少, q 做工 }，交給 Forge.go／Forge.reGo。淬火之前沒有用掉任何東西
//  ・手指、滑鼠一按下去就算（tap，不等放開），鍵盤用空白鍵或 Enter（key），都從 ui.js 的 bind 叫；桿子的位置照按下去的時間算，不看畫面更新到哪裡
//  ・節奏（作者 2026-12-29「冶煉時的打擊感希望再強一點、節奏感再強一點」）：一件裝備從頭到尾是同一個拍子（BEAT，越高級越快）。冶煉師照拍子點著鐵砧，桿子第一次經過圈的正中間一定在拍子上，那一拍不出聲，留給玩家敲（tempo 排、beat 放）
//    軌道上的刻度是桿子每半拍會到的地方。連續敲得好，拍子多一層鼓、再多一層木魚，鐵聲一階一階往上；失手就只剩點鐵砧的聲音。最後照拍子把每一錘報一次（tally）
//  ・打擊感：按下去那一瞬間錘子已經在鐵上，照等級停一下（STOP）、鏡頭往下壓（slam）、鐵壓扁再彈回來（piece）、房間一暗一亮、火花貼著鐵砧往兩邊噴，手機會震一下，最後一錘最重。打鐵的時候背景音樂退到後面（hush）
//  ・桿子快慢、圈的大小、加減多少都沒有因為這次改動
//  ・數字用模擬調過（docs/冶煉三類專長與一錘一錘打-2026-12-28.md）
const HAND234 = {
  // 每個品級：v 桿子一秒走多遠（整條是 100，慢～快）、r 三層圈的半徑（天成、得手、平平）、add 天成、得手、平平、失手加減多少成功率
  TIER: {
    1: { v: [46, 86], r: [3.3, 6.3, 9.2], add: [15, 5, 0, -15] },
    2: { v: [54, 104], r: [3, 5.8, 8.6], add: [10, 3, 0, -10] },
    3: { v: [64, 128], r: [2.8, 5.4, 8], add: [8, 3, 0, -8] },
    4: { v: [72, 148], r: [2.6, 5, 7.6], add: [7, 2, 0, -7] },
    5: { v: [82, 172], r: [2.4, 4.8, 7.2], add: [6, 2, 0, -6] },
  },
  G: ['天成', '得手', '平平', '失手'],
  PT: { 1: [5, 2], 2: [6, 2], 3: [7, 3], 4: [8, 3], 5: [10, 4] },   // 每個品級：天成、得手的那一錘多給幾點能力
  END: 3, SIDE: 18, FAR: 16,               // 桿子走到離兩邊多遠就折返、圈離兩邊至少多遠、跟上一錘的圈至少隔多遠
  UP: 0.07, UPS: 5, NEAR: 40,              // 桿子每折返一次快多少、最多加幾次；圈離起點至少多遠（太近就從另一邊開始，不然還沒看清楚就過去了）
  ACE: 1.15, ME: 1.06, RANK: 0.04,         // 圈大多少：擅長這一類的人、少掌櫃、熟練一階
  HOLD: 340, LAST: 620, LEAD: 240, WAIT: 60, LAG: 25, // 毫秒：敲完至少停多久看結果、最後一錘至少停多久、新的圈出來以後桿子至少先停多久、桿子動了以後多久才能敲（免得連點）、畫面比算好的慢多少（扣掉，照眼睛看到的位置算）
  BEAT: { 1: 0.5, 2: 0.46, 3: 0.42, 4: 0.385, 5: 0.35 },   // 一拍幾秒
  STOP: [95, 60, 30, 0], NOTE: [0, 2, 4, 7, 9, 12],        // 打中的那一瞬間停幾毫秒（天成、得手、平平、失手）；連續幾錘得手以上，鐵聲往上幾個半音
  SLOW: 0.68, SURE: 1.6, WIDE: 1.35, FOR: 2, FIX: 1, USES: {},   // 絕活的數字：桿子慢多少、正中間大多少、整個圈大多少、管幾錘、修好幾級；USES 沒寫的只能用一次
  FX: {
    all: '下一錘敲得好，加成算兩份', two: '接下來兩錘，每錘敲兩下，算比較準的那一下', fix: '把敲得最差的一錘修好一點', fire: '接下來失手也不扣，下一錘的圈變大', more: '多敲一錘',
    calm: '接下來兩錘，桿子走得比較慢', sure: '接下來兩錘，圈的正中間變大', undo: '剛才那一錘不算，重敲一次', wide: '接下來兩錘，整個圈變大',
  },
  ART: {
    player: ['calm', '看火色'], tie: ['all', '姜家連錘'], shan: ['two', '左右開弓'], aishan: ['fix', '鑲金邊'],
    xiefu: ['fire', '蒸汽加壓'], lubu: ['more', '天生神力'], mohui: ['undo', '退回一步'], mo: ['wide', '翻舊書'], jiu: ['fire', '狐火'], yaoguang: ['wide', '星光指路'],
    lian: ['sure', '手穩'], qing: ['more', '搶快半步'], miao: ['calm', '藤蔓護火'], xuan: ['fire', '火符'], jinling: ['sure', '天才手感'], shenyan: ['sure', '鐵尺量過'],
    ruyan: ['calm', '且聽下回'], yan: ['sure', '劍意'], baizhi: ['undo', '銀針消腫'], moyu: ['sure', '屏住呼吸'], aniu: ['more', '再扛三百斤'], sunpo: ['calm', '文火慢煮'],
    haire: ['calm', '長明燈'], tiangu: ['undo', '刮掉焦糖'], hailao: ['more', '船工號子'], zhongwan: ['calm', '慢打更'], guqu: ['wide', '聽音辨位'], hongxiao: ['all', '一舞到底'],
    xiaoqi: ['undo', '偷天換日'], qiushui: ['two', '撒網'], laohuai: ['wide', '慢慢來'], huiming: ['calm', '入定'], xueshou: ['fire', '血焰'],
  },
  JIANG: ['all', '姜家鍛法'],
  // 冶煉師說的話：天成、得手、平平、失手
  SAY: {
    player: ['正中間！', '嗯，還不錯。', '差了一點。', '糟了，敲歪了……'],
    tie: ['就是這樣！漂亮！', '可以，這一下有敲進去！', '勉強啦，再準一點。', '啊！敲歪了！'],
    xiefu: ['誤差：零。', '誤差：很小。可以。', '誤差：偏大。', '誤差：過大。謝夫，記下了。'],
    aishan: ['好！亮得像沙漠的星星！', '不錯不錯，賣得到好價錢！', '嗯……打個折還行。', '哎呀，手滑了！'],
    lubu: ['哈哈！吾這一錘如何！', '還算像樣。', '哼，是鐵砧擺歪了。', '吾只用了三分力啊……'],
    mohui: ['鏡裡鏡外，都是正中間。', '很近了。', '偏了一點，下一錘再補。', '敲歪了。別一直回頭看，先敲下一錘。'],
    mo: ['分毫不差！', '不錯，在下有點心得了。', '筆畫歪了一點點……', '啊，在下這一錘，寫成錯字了。'],
    jiu: ['嗯，奴家喜歡這一下。', '還不錯呢，奴家再看準一點。', '哎，就差那麼一點點。', '哎呀，奴家手滑了。'],
    yaoguang: ['亮晶晶的！打中星星了！', '很近很近了！', '咦？跑到旁邊去了。', '聲音好悶……這塊鐵是不是生氣了？'],
    lian: ['打中了！跟切菜一樣，看準再下手。', '嗯，這樣可以。', '好像偏了一點。', '啊，敲歪了……對不起。'],
    qing: ['看到沒有！一下就中！', '還行吧，我還能更準！', '嘖，太急了一點。', '啊！我太急了……'],
    miao: ['它說好舒服！', '它說可以喔。', '它說有一點點歪。', '它說好痛……'],
    shan: ['成！這一下結實了！', '行，敲得進去。', '嗯，偏了些。', '俺手勁又大了……'],
    xuan: ['成了成了！今天果然是吉日！', '不錯，這一錘算中上籤！', '唔，這一錘是中下籤。', '完了，剛才該先卜一卦的……'],
    jinling: ['哼，本小姐出手，當然準。', '還可以啦，本小姐只用了一半的本事。', '……剛才有風。', '……剛才那一下不算！'],
    shenyan: ['沒有破綻。', '愛吃辣的可以。', '偏了。', '……是我失手。'],
    ruyan: ['好！這一錘，滿堂彩！', '這一錘，值得一點掌聲。', '這一段平了點，看下一錘。', '哎，這一段說壞了。'],
    yan: ['嗯。', '還可以。', '偏了。', '……三百年沒敲過鐵了。'],
    baizhi: ['正好下在穴道上。', '可以，血路通了。', '偏了半寸。', '下手太重，留疤了。'],
    moyu: ['……中。', '……近了。', '……偏。', '……失手。'],
    aniu: ['嘿嘿，打中了！', '這樣可以吧？可以吧！', '咦，好像歪歪的。', '啊，我力氣又太大了……'],
    sunpo: ['好，好，又準又穩。', '不錯，慢慢來。', '婆婆眼睛花了，偏了一點。', '哎喲，婆婆這一下敲歪了。'],
    haire: ['浪頭來的時候敲，正好。', '快要對上了。', '慢了半個浪。', '啊，浪打太高了。'],
    tiangu: ['好！跟糖起鍋一樣準！', '不錯，夠甜了！', '嗯，還差一匙糖。', '哎呀，這一鍋燒焦了！'],
    hailao: ['好！這一下夠痛快！', '行！船走得很直！', '嗯，船頭偏了一點。', '唉！剛才地板晃了一下！'],
    zhongwan: ['嗯，正是時候。', '差不多到點了。', '時辰沒對上。', '這一下，敲錯更了。'],
    guqu: ['這一聲，準了。', '差半個音，還算好聽。', '音有點飄。', '這一下，走調了。'],
    hongxiao: ['看到沒？踩在點上。', '還跟得上拍子。', '慢了半拍。', '嘖，多轉了半圈。'],
    xiaoqi: ['鏘鏘！正中紅心！', '不錯吧？賞個錢！', '哎，就差一點點！', '呃……剛才是表演失誤！'],
    qiushui: ['網到了。', '差不多。', '魚從旁邊溜走了。', '網收太快了。'],
    laohuai: ['好，長得正。', '不錯，這一枝順了。', '歪了一點，不要緊。', '哎，剪到好的那一枝了。'],
    huiming: ['善哉，正中間。', '阿彌陀佛，還不錯。', '偏了，貧僧的心還不夠靜。', '罪過，罪過，敲歪了。'],
    xueshou: ['好。這一塊，再也跑不掉了。', '還算入味。', '火候差了一點。', '本座下手太重了。……是字面上的意思。'],
  },
};
const Hand234 = {
  cur: null, raf: 0,
  // ---------- 規則 ----------
  // 這位冶煉師的絕活：{ k 哪一種, name, d 說明 }。少掌櫃學會姜家鍛法以後換一招
  art(id) { const A = id === 'player' && Smith130.pskill() ? HAND234.JIANG : HAND234.ART[id] || HAND234.ART.player; return { k: A[0], name: A[1], d: HAND234.FX[A[0]] }; },
  tip(id) { return `一錘一錘打的時候可以用一次。${Hand234.art(id).d}。`; },
  // 開一局的數字（畫面另外開，無頭測試也用這一支）
  //   n 要敲幾下、hits 敲過的 [{ g 哪一級, d 加減多少 }]、big 圈大多少、v 桿子快慢、bad 失手扣幾成；其他是絕活還剩幾錘
  deal(R, who, cat) {
    const hd = (cat && ORE111[cat].hd) || {}, art = Hand234.art(who), pro = Smith130.pro(who, R.k);
    const S = { k: R.k, tier: R.tier, who, cat, n: R.tier, extra: 0, hits: [], art, uses: (HAND234.USES[art.k] || 1) + (hd.art || 0), slow: 0, sure: 0, wide: 0, soft: false, twice: 0, two: 0, first: null, at: null };
    S.big = (!pro ? 1 : who === 'player' ? HAND234.ME : HAND234.ACE) * (1 + Smith130.rank(who, R.k) * HAND234.RANK) * (hd.big || 1); S.v = hd.v || 1; S.bad = Number.isFinite(hd.bad) ? hd.bad : 1; S.st = Hand234.stats(R, S.n);
    S.pace = Array.from({ length: S.n }, (_, i) => i); for (let i = S.n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [S.pace[i], S.pace[j]] = [S.pace[j], S.pace[i]]; }   // 快慢分成 n 段，每一錘拿一段，先後打亂
    Hand234.aim(S); return S;
  },
  // 每一錘加哪一種能力：第一錘是最主要的那一種，後面的先後打亂、輪完一遍才回到最主要的。武力、靈力只會是本來就有的那一種
  stats(R, n) {
    const m = Smith130.main(R), L = Object.keys(CB).filter((k) => k !== m && k !== 'wu' && k !== 'ling'); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    return Array.from({ length: n }, (_, i) => [m, ...L][i % (L.length + 1)]);
  },
  // 下一錘：圈在哪裡、大一點還是小一點、桿子多快、從哪一邊開始
  aim(S) {
    const H = HAND234, T = H.TIER[S.tier], old = S.at ? S.at.c : 50, i = S.hits.length, k = i < S.pace.length ? (S.pace[i] + Math.random()) / S.pace.length : Math.random(); let c = old;
    while (Math.abs(c - old) < H.FAR) c = H.SIDE + Math.random() * (100 - H.SIDE * 2);
    S.at = { c, v: T.v[0] + (T.v[1] - T.v[0]) * k, z: 0.9 + Math.random() * 0.2, left: c - H.END < H.NEAR ? false : 100 - H.END - c < H.NEAR ? true : Math.random() < 0.5 };
    Hand234.ring(S);
  },
  // 算上絕活、副材料以後，這一錘真正的速度和三層圈
  ring(S) {
    const H = HAND234, T = H.TIER[S.tier], A = S.at, z = A.z * S.big * (S.wide > 0 ? H.WIDE : 1);
    A.go = A.v * S.v * (S.slow > 0 ? H.SLOW : 1); A.r = T.r.map((x) => x * z);
    if (S.sure > 0) { A.r[0] *= H.SURE; A.r[1] = Math.max(A.r[1], A.r[0] * 1.25); A.r[2] = Math.max(A.r[2], A.r[1] * 1.2); }
  },
  // 走了 t 秒以後桿子在哪裡（0～100）。每折返一次就快一點
  pace(S, i) { return S.at.go * (1 + HAND234.UP * Math.min(i, HAND234.UPS)); },
  pos(S, t) {
    const H = HAND234, L = 100 - H.END * 2; let i = 0, u = Math.max(0, t);
    while (i < H.UPS && u * Hand234.pace(S, i) >= L) { u -= L / Hand234.pace(S, i); i++; }
    const m = u * Hand234.pace(S, i) % (L * 2), y = m < L ? m : L * 2 - m, x = i % 2 ? L - y : y; return H.END + (S.at.left ? x : L - x);
  },
  grade(S, x) { const i = S.at.r.findIndex((r) => Math.abs(x - S.at.c) <= r); return i < 0 ? 3 : i; },
  // 敲在 x：回傳 { g, d }；左右開弓的第一下回傳 { g, again: true }，同一個圈再敲一下
  strike(S, x) {
    let g = Hand234.grade(S, x), d, p;
    if (S.two > 0) { if (S.first === null && g > 0) { S.first = g; return { g, again: true }; } if (S.first !== null) g = Math.min(g, S.first); S.first = null; S.two--; }
    d = HAND234.TIER[S.tier].add[g]; p = HAND234.PT[S.tier][g] || 0;
    if (g === 3) d = S.soft ? 0 : Math.round(d * S.bad);
    if (S.twice > 0) { S.twice--; if (g < 2) { d *= 2; p *= 2; } }
    for (const k of ['slow', 'sure', 'wide']) if (S[k] > 0) S[k]--;
    const o = { g, d, p }; S.hits.push(o); return o;
  },
  done(S) { return S.hits.length >= S.n; },
  worst(S) { return S.hits.reduce((w, h) => (!w || h.g > w.g ? h : w), null); },
  // 絕活現在為什麼不能用（空字串＝可以用）
  artWhy(S) {
    const k = S.art.k, last = S.hits[S.hits.length - 1];
    if (S.uses <= 0) return '絕活已經用過了。';
    if (k === 'undo' || k === 'fix') return !last ? '還沒開始敲。' : k === 'undo' && last.g === 0 ? '剛才那一錘已經是天成了。' : k === 'fix' && !Hand234.worst(S).g ? '每一錘都是天成了。' : '';
    if (k !== 'more' && Hand234.done(S)) return '已經敲完了，可以淬火了。';
    return (k === 'all' && S.twice) || (k === 'two' && S.two) || S.first !== null ? '先敲完這一錘再用。' : '';
  },
  useArt(S) {
    const k = S.art.k, F = HAND234.FOR; S.uses--; S.used = true;
    if (k === 'all') S.twice = 1; else if (k === 'two') S.two += F; else if (k === 'fire') { S.soft = true; S.wide++; }
    else if (k === 'more') { S.n++; S.extra++; S.st.push(S.st[0]); }
    else if (k === 'calm') S.slow += F; else if (k === 'sure') S.sure += F; else if (k === 'wide') S.wide += F;
    else if (k === 'undo') S.hits.pop();
    else if (k === 'fix') { const w = Hand234.worst(S), g = Math.max(0, w.g - HAND234.FIX); Object.assign(w, { g, d: Math.max(w.d, HAND234.TIER[S.tier].add[g]), p: Math.max(w.p, HAND234.PT[S.tier][g] || 0) }); }
    Hand234.ring(S);
  },
  // 做工看最好的那幾錘（絕活多敲的不算在要求裡）；沒敲完就沒有做工
  result(S) {
    const L = S.hits.map((h) => h.g).sort().slice(0, S.n - S.extra), all = L.length === S.n - S.extra, add = {};
    S.hits.forEach((h, i) => { if (h.p) add[S.st[i]] = (add[S.st[i]] || 0) + h.p; });
    return { add, d: S.hits.reduce((t, h) => t + h.d, 0), q: !all ? 0 : L.every((g) => g === 0) ? 2 : L.every((g) => g < 2) ? 1 : 0 };
  },
  // 敲出來的能力加進裝備本來的加成裡；say 是畫面上那句話
  merge(add, H) { for (const k in (H && H.add) || {}) add[k] = (add[k] || 0) + H.add[k]; return add; },
  say2(H) { const L = Object.keys((H && H.add) || {}).map((k) => `${CB[k]}\u00a0+${H.add[k]}`); return L.length ? `這幾錘敲出了${L.join('、')}` : ''; },
  // ---------- 拍子（作者 2026-12-29「打擊感希望再強一點、節奏感再強一點」） ----------
  // 桿子第 i 次經過圈的正中間，是開始走以後幾秒（跟 pos 同一套算法）
  cross(S, i) {
    const L = 100 - HAND234.END * 2, d = S.at.left ? S.at.c - HAND234.END : 100 - HAND234.END - S.at.c; let u = 0;
    for (let j = 0; j < i; j++) u += L / Hand234.pace(S, j);
    return u + (i % 2 ? L - d : d) / Hand234.pace(S, i);
  },
  // 排這個圈的拍子。S.tick 是上一拍的時間，at 是桿子最早什麼時候可以走（都是毫秒），first 是剛開始（上一拍還沒響過）
  //   桿子第一次經過圈的正中間剛好在拍子上；沒敲的話，下一次經過之前的拍子平均分。S.beats：[{ at, k, e, n }]，k 是 b 一拍、h 半拍、x 經過正中間（留給玩家敲，不出聲），e 是經過前的最後一拍，n 是第幾次經過
  tempo(S, at, first) {
    const q = HAND234.BEAT[S.tier] * 1000, X = (i) => Hand234.cross(S, i) * 1000, B = S.beats = [];
    if (!first) S.tick += Math.max(0, Math.floor((performance.now() - S.tick) / q)) * q;
    const k = Math.max(1, Math.ceil((at + X(0) - S.tick) / q - 1e-6)); S.from = S.tick + k * q - X(0); S.bs = S.bv = 0;
    const fill = (a, b, m, n) => { const d = (b - a) / m; for (let j = 0; j < m; j++) { if (j || (first && !n)) B.push({ at: a + d * j, k: 'b', e: j === m - 1, n }); B.push({ at: a + d * (j + 0.5), k: 'h', n }); } B.push({ at: b, k: 'x', n }); };
    fill(S.tick, S.from + X(0), k, 0);
    for (let i = 1; i < 24; i++) { const a = S.from + X(i - 1), b = S.from + X(i); fill(a, b, Math.max(1, Math.round((b - a) / q)), i); }
  },
  // 從離 t 最近的那一拍接著數，敲早、敲晚一點，拍子都不會亂
  onBeat(S, t) { const q = HAND234.BEAT[S.tier] * 1000; for (const b of S.beats) { if (b.at > t + q / 2) break; if (b.k !== 'h') S.tick = b.at; } },
  // 到了拍子上：冶煉師點一下鐵砧，火和圈跟著亮。聲音提早排進去（扣掉喇叭慢的時間），畫面到了那一刻才動。連續敲得好多一層鼓，再好多一層木魚
  beat(S, now) {
    const C = Synth.ctx, late = C ? Math.min(0.25, C.outputLatency || C.baseLatency || 0) * 1000 : 0, B = S.beats;
    for (; S.bs < B.length; S.bs++) {
      const b = B[S.bs], dl = b.at + HAND234.LAG - late - now, v = 1 - b.n * 0.14; if (dl > 70) break;
      if (dl < -50 || v <= 0) continue;   // 一直不敲的話，聲音越來越小
      if (b.k === 'b') Hand234.snd(S.run > 0 ? 'in_beatd' : 'in_beat', Math.max(0, dl) / 1000, v, b.e ? 5 : 0); else if (b.k === 'h' && S.run > 1) Hand234.snd('in_beatw', Math.max(0, dl) / 1000, v);
    }
    for (; S.bv < B.length && now >= B[S.bv].at; S.bv++) {
      const b = B[S.bv]; if (b.k === 'h' || now - b.at > 120) continue; S.lit = 1;
      if (b.k === 'b') { S.tapAt = S.clk; if (!S.fast) for (let i = 0; i < 3; i++) S.parts.push({ k: 's', x: 58 + i * 3, y: 51, vx: (i - 1) * 16 + (Math.random() - 0.5) * 10, vy: -16 - Math.random() * 16, t: 0, d: 0.22 }); }
    }
  },
  // 打鐵的聲音：v 大小、semi 高幾個半音
  snd(name, dl, v, semi) { Sfx.semi = semi || 0; try { Synth.sfx(name, dl || 0, v); } finally { Sfx.semi = 0; } },
  // 打鐵的時候背景音樂退到後面，離開再慢慢回來
  hush(on) {
    const k = on ? 0.3 : 1; if (BGM.soft === k) return; BGM.soft = k;
    const a = BGM.cur && BGM.audio[BGM.cur]; if (a && !a.paused) BGM.fadeTo(a, BGM.level(), null, on ? 400 : 1200); Synth.vol();
  },
  // 全部敲完：照拍子把每一錘報一次，聲音跟著等級走，每一錘都好就多一聲
  tally(S) {
    const q = HAND234.BEAT[S.tier] * 250, L = S.hits.map((h) => h.g), r = Hand234.result(S), on = (f, i) => setTimeout(() => { if (Hand234.cur === S && S.box.isConnected && S.phase === 'done') f(); }, i * q); let k = 0;
    if (L.length > 1) L.forEach((g, i) => { const nt = HAND234.NOTE[Math.min(g < 2 ? k++ : 0, HAND234.NOTE.length - 1)]; on(() => {
      const li = S.box.querySelectorAll('.hd234-pips > li')[i]; if (li) { li.classList.remove('tl'); void li.offsetWidth; li.classList.add('tl'); }
      if (g < 2) Hand234.snd('in_note', 0, g ? 0.7 : 1, nt); else Hand234.snd(g === 3 ? 'in_off' : 'in_beatw');
    }, i); });
    if (r.q === 2 || (r.q && !S.re)) on(() => { Hand234.snd('in_crown', 0, r.q === 2 ? 1 : 0.6); const t = S.box.querySelector('.hd234-rate > span'); if (t) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); } }, L.length > 1 ? L.length + 1 : 1);
  },
  // ---------- 流程 ----------
  // v：'re' 是重鍛，空字串是打造。phase：aim 桿子在走、hit 剛敲完停一下、done 敲完了等淬火
  start(v) {
    const re = v === 're', it = re ? Forge.reItem(Forge.reSel) : null, R = re ? it && Forge.reR(it) : Forge.get(Forge.sel); if (!R || (it && it.done)) return;
    const who = Forge.smith && Smith130.ok(Forge.smith) ? Forge.smith : re ? (Forge.reSmiths(it)[0] || {}).id : Smith130.best(R);
    if (!who || Forge.lacks(re ? Forge.reCost(it) : R).length) { UI.toast(who ? '材料不夠。' : '現在沒有人能冶煉。', 'bad'); return; }
    const cat = Forge.catSel && ORE111[Forge.catSel] && Forge.have(Forge.catSel) > 0 ? Forge.catSel : null, d = re ? it.d : Forge.d(R);
    // clk 畫面自己的時間（毫秒，打中停住的時候不走）、stop 還要停幾秒、run 連續幾錘得手以上、combo 連續幾錘天成、lit 拍子剛響過多亮、rx 桿子上次停在哪裡、born 這個圈什麼時候出來的
    const S = Hand234.cur = Object.assign(Hand234.deal(R, who, cat), { re, id: re ? it.key : R.id, d, p: Forge.rate(R, who, cat), t: 0, clk: 0, stop: 0, shake: 0, flash: 0, lit: 0, parts: [], hide: true, pose: Hand234.pose, phase: 'aim', mark: null, combo: 0, run: 0, fast: matchMedia('(prefers-reduced-motion: reduce)').matches });
    S.born = performance.now(); S.tick = S.born + 500; Hand234.tempo(S, S.tick + HAND234.BEAT[S.tier] * 1000, true); S.rx = Hand234.pos(S, 0);
    UI.modal(Hand234.html(S), [{ text: '返回', keep: true, fn: Hand234.back }, { text: '淬火', keep: true, fn: Hand234.end }], { noClose: true, cls: 'fg217-mod hd234-mod' });
    S.box = document.querySelector('#modal .hd234-mod'); if (!S.box) return;
    const cv = S.box.querySelector('.fg217-cv'), tk = S.box.querySelector('.hd234-tk canvas'); S.g = cv.getContext('2d'); S.g.imageSmoothingEnabled = false; S.tg = tk.getContext('2d');
    const m = String(re ? Forge.reIcon(it) : Forge.iconOf(R)).match(/src="([^"]+)"/), im = new Image();
    im.onload = () => { S.icon = im; S.hot = Forge217.HEAT.map((c) => Forge217.tint(im, c)); }; if (m) im.src = m[1];
    Hand234.ui(S); Hand234.focus(S); Hand234.hush(true);
    cancelAnimationFrame(Hand234.raf); let last = performance.now();
    const loop = (now) => {
      if (Hand234.cur !== S || !cv.isConnected) { Hand234.hush(false); return; }
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      Hand234.beat(S, now); Hand234.step(S, dt); Hand234.draw(S); Hand234.track(S, now); Hand234.raf = requestAnimationFrame(loop);
    };
    Hand234.draw(S); Hand234.track(S, S.born); Hand234.raf = requestAnimationFrame(loop);
  },
  live() { const S = Hand234.cur; return !!(S && S.box && S.box.isConnected); },   // 打鐵的畫面開著
  stop() { Hand234.cur = null; cancelAnimationFrame(Hand234.raf); Hand234.hush(false); },
  keep(S) { Forge.smith = S.who; Forge.catSel = S.cat; },
  back() { const S = Hand234.cur; if (!S) return; Hand234.stop(); if (S.re) Forge.reOpen(S.id); else Forge.open(S.id); },
  // 淬火：交給原本的打造、重鍛算成不成。剛敲下去的那一瞬間不收，免得手滑
  end() {
    const S = Hand234.cur; if (!S || S.phase === 'hit') return;
    const r = Hand234.result(S); Hand234.stop(); Hand234.keep(S);
    if (S.hits.length) { G.stats = G.stats || {}; G.stats.hand234 = (G.stats.hand234 || 0) + 1; }
    if (S.re) { Forge.reSel = S.id; Forge.reGo(r); } else { Forge.sel = S.id; Forge.go(r); }
    if (document.querySelector('#modal .hd234-mod')) { if (S.re) Forge.reOpen(S.id); else Forge.open(S.id); }   // 沒打成（材料忽然不夠之類的），回打造的視窗
  },
  // 手指、滑鼠一按下去就敲（ui.js 的 pointerdown）；S.ate 記著，等一下同一次按的 click 就不再敲一次
  tap(e) {
    const S = Hand234.cur, b = S && e.target.closest && e.target.closest('.hd234-hit, .hd234-tk'); if (!b || e.button > 0) return;
    e.preventDefault(); S.ate = b.classList.contains('hd234-hit'); Hand234.hit(e.timeStamp);
  },
  // 空白鍵、Enter（ui.js 的 keydown）。焦點在別的按鈕（返回、淬火、絕活）上就照原本的按；按著不放不算
  key(e) {
    const S = Hand234.cur; if (!S || !S.box || !S.box.isConnected) return false;
    const b = document.activeElement, own = b && b.tagName === 'BUTTON' && S.box.contains(b) && !b.classList.contains('hd234-hit');
    if (own && !e.repeat && S.phase !== 'hit') return false;
    e.preventDefault(); if (!e.repeat) Hand234.hit(e.timeStamp);
    return true;
  },
  // 敲下去。at 是按下去的時間；沒給（用程式或輔助工具按的）就用現在
  hit(at) {
    const S = Hand234.cur, now = performance.now(), t = Number.isFinite(at) && Math.abs(now - at) < 500 ? at : now, H = HAND234;
    if (!S || S.phase !== 'aim' || t - S.from < H.WAIT) return;
    const x = Hand234.pos(S, (t - S.from - H.LAG) / 1000), A = S.at, o = Hand234.strike(S, x), g = o.g, last = !o.again && Hand234.done(S);
    S.phase = 'hit'; S.rx = x; S.mark = { x, c: A.c, r: A.r, g, d: o.d, again: !!o.again, at: S.clk }; S.combo = g ? 0 : S.combo + 1; S.run = g < 2 ? S.run + 1 : 0; S.mark.n = S.combo; S.anim = { at: S.clk, g, n: S.combo, last };
    S.stop = S.fast ? 0 : H.STOP[g] * (last ? 1.6 : 1) / 1000; S.flash = [0.1, 0.09, 0.06, 0][g]; S.shake = S.fast ? 0 : [3, 2, 1, 1][g] + (last && g < 2 ? 1 : 0); Hand234.burst(S, g, last); Forge217.punch(g, last);
    Hand234.snd(`in_hit${g}`, 0, 1, g < 2 ? H.NOTE[Math.min(S.run - 1, H.NOTE.length - 1)] : 0); if (last && g < 3) Hand234.snd('in_last', 0.01);
    if (o.again) Hand234.bubble(S, '再一下！'); else Hand234.say(S, g);
    Hand234.ui(S); if (o.d) { const b = S.box.querySelector('.hd234-rate > b'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    // 下一個圈先算好，桿子什麼時候走照拍子排；中間多出來的時間分給「看這一錘的結果」和「看新的圈」
    let wait; Hand234.onBeat(S, t);
    if (last) { const q = H.BEAT[S.tier] * 1000; S.beats = []; wait = S.tick + Math.ceil((now + H.LAST - S.tick) / q) * q - now; } else { const a = o.again ? 300 : H.HOLD, b = now + a + (o.again ? 80 : H.LEAD); if (!o.again) Hand234.aim(S); Hand234.tempo(S, b); wait = a + (S.from - b) * 0.6; }
    setTimeout(() => { if (Hand234.cur === S) Hand234.next(S); }, wait);
  },
  // 火花：天成又多又大（連續越多越大），一半往上、一半貼著鐵砧往兩邊噴；得手、平平少一點，失手是暗的、直接往下掉，還冒黑煙。最後一錘最多。先往外走一點點，打中停住的那一瞬間就看得到散開
  burst(S, g, last) {
    const n = S.combo, z = last ? 1.5 : 1, put = (a, v, o) => { const vx = Math.cos(a) * v, vy = Math.sin(a) * v; S.parts.push(Object.assign({ k: 's', x: 62 + vx * 0.05, y: 52 + vy * 0.05, vx, vy, t: 0, d: 0.3 + Math.random() * 0.36 }, o)); };
    const add = (k, v0, v1, o) => { for (let i = 0; i < k * z; i++) put(-Math.PI * (0.06 + Math.random() * 0.88), v0 + Math.random() * v1, o); }, side = (k, v0, v1, o) => { for (let i = 0; i < k * z; i++) { const a = Math.random() * 0.55; put(i % 2 ? a - Math.PI : -a, v0 + Math.random() * v1, o); } };
    if (g === 0) { add(14 + n * 4, 30, 70); side(14 + n * 3, 60, 90); add(5 + n * 2, 40, 60, { s: 2, d: 0.5 }); } else if (g === 1) { add(8, 26, 50); side(9, 46, 60); add(2, 34, 40, { s: 2, d: 0.42 }); } else if (g === 2) { add(4, 18, 30); side(3, 24, 30); }
    else { add(9, 10, 30, { k: 'd', g: 240, d: 0.55 }); Forge217.smoke(S, 8, 62, 52, '#4a4644'); }
    if (g < 3) for (let i = 0; i < (g < 2 ? 6 : 3) * z; i++) { const s = i % 2 ? 1 : -1; S.parts.push({ k: 'c', c: '#8a7868', x: 62 + s * 12, y: 69, vx: s * (12 + Math.random() * 24), vy: -2 - Math.random() * 7, t: 0, d: 0.3 + Math.random() * 0.25, r: 1.4 }); }   // 鐵砧底下的灰塵往兩邊推
  },
  next(S) {
    const now = performance.now(); S.mark = null; S.phase = Hand234.done(S) ? 'done' : 'aim'; S.born = now;
    if (S.phase === 'aim' && S.from < now + 60) Hand234.tempo(S, now + HAND234.LEAD);   // 分頁切走再回來，桿子不會已經走掉
    Hand234.ui(S); Hand234.focus(S); if (S.phase === 'done') Hand234.tally(S);
  },
  // 用絕活。桿子重新從旁邊開始走（速度變了，走到一半不會忽然跳）
  artGo() {
    const S = Hand234.cur; if (!S || S.phase === 'hit' || Hand234.artWhy(S)) return;
    const k = S.art.k, now = performance.now(); if (S.phase === 'aim') { S.rx = Hand234.pos(S, (now - S.from) / 1000); Hand234.onBeat(S, now); } Hand234.useArt(S); if (k === 'undo' || (k === 'more' && S.phase === 'done')) Hand234.aim(S);
    Hand234.bubble(S, `${S.art.name}！`); Synth.sfx(k === 'fire' ? 'in_fan' : 'in_good'); if (k === 'fire') { S.fan = 0.9; Forge217.spark(S, 14, 97, 50); }
    S.phase = Hand234.done(S) ? 'done' : 'aim'; S.born = now; if (S.phase === 'aim') Hand234.tempo(S, now + HAND234.LEAD); else S.beats = []; Hand234.ui(S); Hand234.focus(S);
  },
  focus(S) { const b = S.phase === 'done' ? S.box.querySelector('.modal-btns button:last-child') : S.box.querySelector('.hd234-hit'); if (b) b.focus({ preventScroll: true }); },
  say(S, i) { const L = HAND234.SAY[S.who] || HAND234.SAY.player; Hand234.bubble(S, Gender.tx(L[i], S.who)); },
  bubble(S, s) { const p = S.box.querySelector('.hd234-say'); p.textContent = s; p.hidden = !s; p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); },
  // ---------- 畫面 ----------
  sign(d) { return d > 0 ? `+${d}%` : d < 0 ? `－${-d}%` : ''; },
  html(S) {
    const first = !((G.stats && G.stats.hand234) >= 3);
    return `<h2>${S.re ? '重鍛' : '打造'}「${U.esc(S.d.name)}」</h2><div class="hd234">
      <div class="fg217-scene hd234-scene"><canvas class="fg217-cv" width="114" height="72" aria-hidden="true"></canvas><p class="hd234-say" aria-live="polite" hidden></p></div>
      <div class="hd234-ctl">
        <ol class="hd234-pips"></ol>
        <div class="hd234-tk"><canvas width="240" height="44" aria-hidden="true"></canvas><b class="hd234-gr" role="status"></b></div>
        <button class="btn primary hd234-hit" data-act="forge234Hit">敲</button>
        <button class="btn hd234-art" data-act="forge234Art"><b>絕活「${S.art.name}」</b><small></small></button>
        ${first ? '<p class="hint hd234-hint">桿子走到圈裡就敲，越靠近中間越好。等越久桿子越快。敲得準，那一錘寫的能力會多幾點。</p>' : ''}
        <p class="hd234-rate">成功率 <b></b><span></span></p>
      </div></div>`;
  },
  // 照現在的數字更新畫面（不重畫整個視窗）
  ui(S) {
    const q = (s) => S.box.querySelector(s), dis = (b, why) => { if (why) { b.setAttribute('aria-disabled', 'true'); b.dataset.why = why; } else { b.removeAttribute('aria-disabled'); delete b.dataset.why; } }, H = HAND234;
    q('.hd234-pips').innerHTML = Array.from({ length: S.n }, (_, i) => { const h = S.hits[i], a = CB[S.st[i]]; return h ? `<li class="g${h.g}${S.mark && !S.mark.again && i === S.hits.length - 1 ? ' new' : ''}">${H.G[h.g]}${h.p ? `<small>${a} +${h.p}</small>` : ''}</li>` : `<li class="${i === S.hits.length && S.phase !== 'done' ? 'on' : ''}" aria-label="第 ${i + 1} 錘，${a}">${a}</li>`; }).join('');
    const M = S.mark, gr = q('.hd234-gr'); gr.className = `hd234-gr${M ? ` g${M.g}` : ''}`; gr.textContent = M ? `${H.G[M.g]}${M.n > 1 ? ` 連${M.n}` : ''}${M.again ? '' : ` ${Hand234.sign(M.d)}`}` : ''; q('.hd234-tk').className = `hd234-tk${M ? ` f${M.g}` : ''} c${Math.min(4, S.combo)}`; if (M) { const L = M.x + M.c > 100; gr.classList.toggle('lt', L); gr.style.left = `${L ? Math.min(M.x, M.c - M.r[2]) - 2 : Math.max(M.x, M.c + M.r[2]) + 2}%`; }   // 放在圈的旁邊，看得到差多少
    dis(q('.hd234-hit'), S.phase === 'done' ? '已經敲完了，可以淬火了。' : ''); dis(q('.hd234-art'), Hand234.artWhy(S));
    const left = [[S.slow, '慢'], [S.sure, '準'], [S.wide, '大']].reduce((n, x) => Math.max(n, x[0]), 0) || S.two;
    q('.hd234-art small').textContent = `${S.art.d}${S.uses > 1 ? `（還能用 ${S.uses} 次）` : S.uses > 0 ? '' : left && S.art.k !== 'fire' ? `（還有 ${left} 錘）` : '（用過了）'}`;
    const r = Hand234.result(S), p = Forge.handRate(S.p, r), rt = q('.hd234-rate'), n2 = S.re ? (r.q === 2 ? '礦石只用一半' : '') : FORGE130.Q_N[r.q], tag = rt.querySelector('span');   // 重鍛沒有做工，每一錘都是天成的話省礦石
    rt.className = `hd234-rate${r.d > 0 ? ' hi' : r.d < 0 ? ' lo' : ''}`; rt.querySelector('b').textContent = `${p}%`;
    tag.className = n2 ? `tr130 q234 q${r.q}` : ''; tag.textContent = n2 || (r.d ? `（不敲是 ${S.p}%）` : '');
    const [bk, en] = S.box.querySelectorAll('.modal-btns button'), done = S.phase === 'done';
    dis(bk, S.hits.length || S.used ? '已經動手了，打完再走。' : ''); en.textContent = done ? '淬火' : S.hits.length ? '收手淬火' : '不敲，直接淬火';
    en.classList.toggle('primary', done); en.classList.toggle('hd234-now', done);
  },
  // 冶煉師的姿勢：舉著錘子，照拍子點一下鐵砧，桿子快到圈的時候往後掄高；敲下去照結果有不同的反應。按下去那一瞬間錘子已經在鐵上，揮下來的那一段用殘影
  pose(S) {
    const P = Forge217.POSE, A = S.anim, t = A ? (S.clk - A.at) / 1000 : 99, tap = (S.clk - S.tapAt) / 1000; let p = P.lift, y = 0, more = null;
    if (t < 0.3 || S.phase === 'hit') {
      p = t < 0.14 ? P.hit : t < 0.22 ? P.back : A.g === 3 ? P.sad : A.g === 0 ? P.look : P.back;
      if (t < 0.1) more = { arc: 1, to: -6, al: (S.fast ? 0.7 : 1.5) * (1 - t / 0.1), ac: A.g === 0 ? '#ffe9a0' : A.g === 3 ? '#b8a8a0' : '#fff8e0' };
      if (A.g === 0 && t > 0.26 && t < 0.44 && !S.fast) y = -1;   // 敲得好，跳一下
    } else if (S.phase === 'done') p = P.look;
    else if (tap >= 0 && tap < 0.09) p = P.tap;
    else { const now = performance.now(), b = S.beats.find((o, i) => i >= S.bv && o.k === 'x'); if (b && b.at - now < HAND234.BEAT[S.tier] * 480) { p = P.up; if (S.hits.length === S.n - 1 && !S.fast) y = -1; } }
    return Object.assign({ x: 0, y: 0 }, p, more, { y: y + (p.y || 0) });
  },
  step(S, dt) {
    if (S.stop > 0) { S.stop -= dt; return; }   // 打中的那一瞬間整個畫面停住
    S.t += dt; S.clk += dt * 1000; S.shake = Math.max(0, S.shake - dt * 11); S.flash = Math.max(0, S.flash - dt); S.fan = Math.max(0, (S.fan || 0) - dt); S.lit = Math.max(0, S.lit - dt * 6);
    if (S.combo > 1 && Math.random() < dt * (3 + S.combo * 4)) S.parts.push({ k: 's', x: 54 + Math.random() * 17, y: 50, vx: (Math.random() - 0.5) * 8, vy: -12 - Math.random() * 14, g: 0, t: 0, d: 0.7 });   // 連續天成：鐵上一直有火星往上飄
    for (const p of S.parts) { p.t += dt; if (p.t < 0) continue; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'c') p.r += dt * 2; else { p.vy += (p.g ?? 150) * dt; if (p.y > 66 && p.vy > 0) { p.y = 66; p.vy *= -0.36; p.vx *= 0.6; } } }   // 掉到地上會彈一下
    S.parts = S.parts.filter((p) => p.t < p.d);
  },
  // 敲下去的回饋（作者 2026-12-28「打中跟沒打中的回饋可以再美化一點」）。u 是敲下去以後幾秒（打中停住的時候是 0）
  //   後面：停住的那一瞬間房間暗下來，只剩人和鐵是亮的，放開以後火光照滿整間；天成多一圈金色的光芒，失手是房間暗一下
  //   前面：天成兩圈衝擊波加一圈速度線、得手一圈，失手的鐵上有裂痕、冶煉師冒汗
  fxBack(g, S, u, A, r) {
    if (A.g < 3 && u < 0.03 && !S.fast) { g.globalAlpha = [0.62, 0.42, 0.22][A.g]; r(-4, -6, 122, 84, '#100604'); g.globalAlpha = 1; }
    if (A.g === 0 && u < 0.6) {
      const k = 1 - u / 0.6; if (!S.fast) Forge217.rays(g, { tier: 5, t: S.t }, 62, 50, k * Math.min(1, 0.55 + A.n * 0.12), 26 + Math.min(1, u / 0.1) * (18 + A.n * 6));
      BGX.glow(g, 62, 50, 34 + A.n * 5 + (A.last ? 14 : 0), '#ffd060', 0.55 * k);
    } else if (A.g < 3 && u < 0.3) BGX.glow(g, 62, 50, A.g ? 34 : 44, '#ffb050', (A.g === 1 ? 0.5 : 0.28) * (1 - u / 0.3));
    else if (A.g === 3 && u < 0.6) { g.globalAlpha = 0.42 * (1 - u / 0.6); r(-4, -6, 122, 84, '#0a0c14'); g.globalAlpha = 1; }
  },
  fxFront(g, S, u, A, r) {
    const wave = (t0, R, c, a) => {
      const q = (u - t0) / 0.42; if (q < 0 || q > 1) return; const rx = 9 + (1 - (1 - q) * (1 - q)) * R, N = Math.round(rx * 2.2); g.globalAlpha = a * (1 - q);
      for (let i = 0; i < N; i++) { const z = i / N * Math.PI * 2; r(62 + Math.cos(z) * rx, 57 + Math.sin(z) * rx * 0.34, 2, 1, c); } g.globalAlpha = 1;
    };
    if (A.g === 0) { wave(0, 38 + A.n * 5, '#fff2b0', 1); wave(0.09, 30 + A.n * 5, '#f0a828', 0.9); if (A.last) wave(0.18, 46, '#fff2b0', 0.8); }
    else if (A.g === 1) { wave(0, 24, '#d8f0a8', 0.9); if (A.last) wave(0.1, 34, '#fff2b0', 0.7); }
    else if (A.g === 2) wave(0, 10, '#e6d8b4', 0.5);
    else {
      if (u < 0.6) for (const [x, y, w] of [[60, 50, 2], [61, 52, 1], [62, 53, 2], [63, 55, 1]]) r(x, y, w, 2, '#1a0c08');
      if (u > 0.22 && u < 0.6) { const y = 33 + Math.min(3, Math.floor((u - 0.22) * 9)) * 2; r(42, y, 4, 4, '#8cc4dc'); r(42, y - 2, 2, 2, '#c8e8f4'); }   // 一滴汗
    }
    if (A.g < 2 && u > 0.01 && u < 0.16 && !S.fast) { g.globalAlpha = (A.g ? 0.12 : 0.24) * (1 - u / 0.16); r(-4, -6, 122, 84, '#ff9034'); g.globalAlpha = 1; }   // 火光照滿整間
    if (A.g < 2 && u < 0.12 && !S.fast) {   // 速度線：從鐵砧往外射
      const n = A.g ? 9 : 16, k = 1 - u / 0.12; for (let i = 0; i < n; i++) { const z = i / n * Math.PI * 2 + 0.23, r0 = 15 + (i * 5) % 7 + u * 160, l = (A.g ? 7 : 11) + (i * 7) % 9; for (let j = 0; j < l * k; j++) r(62 + Math.cos(z) * (r0 + j), 52 + Math.sin(z) * (r0 + j) * 0.8, 1, 1, j < l * 0.4 ? '#fff6d0' : '#ffc860'); }
    }
  },
  // 打下去那一瞬間鐵上的星芒，等級越高越大
  star(g, S, A, r) {
    const z = A ? [1.8, 1.3, 0.9, 0.9][A.g] * (A.last ? 1.2 : 1) : 1, w = Math.round(9 * z), h = Math.round(8 * z);
    r(62 - w * 2, 51, w * 4 + 1, 1, '#ffd890'); r(62 - w, 50, w * 2 + 1, 3, '#fff6d0'); r(62, 51 - h * 2, 1, h * 3, '#ffd890'); r(61, 51 - h, 3, h * 2, '#fff6d0');
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 3; i < 4 + 4 * z; i++) r(62 + a * i, 51 + b * i, 1, 1, i < 3 + 2 * z ? '#fff6d0' : '#ffd060');
    BGX.disc(g, 62, 51, Math.round(3 * z), '#fffbe8');
  },
  // 鐵匠房
  draw(S) {
    const g = S.g, t = S.t, r = (x, y, w, h, c) => Forge217.rr(g, x, y, w, h, c); if (!g) return;
    g.save(); g.globalAlpha = 1; g.clearRect(0, 0, 114, 72);
    try {
      const A = S.anim, u = A ? (S.clk - A.at) / 1000 : 9, room = Forge217.room();
      if (S.shake > 0.3) g.translate(0, Math.round(S.shake * Math.cos(u * 44)));   // 往下壓再彈回來
      if (A && A.g === 3 && u < 0.36 && !S.fast) g.translate(Math.round(Math.sin(u * 58) * 3 * (1 - u / 0.36)), 0);   // 失手：左右晃一下
      g.drawImage(room, 0, 0, 114, 1, -4, -6, 122, 6); g.drawImage(room, 0, 71, 114, 1, -4, 72, 122, 6); g.drawImage(room, 0, 0);
      const f = Math.floor(t * 9), hi = (S.soft ? 1.3 : 0.95) + (S.fan ? 0.4 : 0) + S.lit * 0.22;
      r(87, 46, 21, 9, '#a8300e'); for (let i = 0; i < 7; i++) { const h = (3 + ((f * 5 + i * 7) % 6)) * hi; r(87 + i * 3, 52 - h, 3, h + 2, '#f06a1c'); r(88 + i * 3, 53 - h * 0.6, 1, h * 0.6 + 1, '#ffd060'); }
      BGX.glow(g, 97, 46, (S.soft ? 34 : 28) + S.lit * 5, '#ff7a28', 0.32 + 0.04 * Math.sin(t * 9) + S.lit * 0.1);
      if (A) Hand234.fxBack(g, S, u, A, r);
      Forge217.man(g, S, () => { Forge217.anvil(g, S); Hand234.piece(g, S, r); });
      if (A) Hand234.fxFront(g, S, u, A, r);
      if (S.flash) Hand234.star(g, S, A, r);
      for (const p of S.parts) {
        if (p.t < 0) continue; const k = p.t / p.d, c = p.k === 'd' ? (k < 0.4 ? '#c0502a' : '#6a4038') : k < 0.3 ? '#fff6c8' : k < 0.6 ? '#ffc040' : k < 0.85 ? '#ff7a28' : '#94301a';
        if (p.k === 'c') { g.globalAlpha = 0.6 * (1 - k); BGX.disc(g, Math.round(p.x), Math.round(p.y), Math.max(1, Math.round(p.r)), p.c); g.globalAlpha = 1; continue; }
        if (p.k === 's' && k < 0.7 && Math.abs(p.vx) + Math.abs(p.vy) > 46) { r(p.x - p.vx * 0.016, p.y - p.vy * 0.016, 1, 1, '#ffb040'); r(p.x - p.vx * 0.032, p.y - p.vy * 0.032, 1, 1, '#c8501c'); }   // 飛得快的拖一條尾巴
        if (p.s && k < 0.6) { r(p.x - 1, p.y, 3, 1, c); r(p.x, p.y - 1, 1, 3, c); }   // 大的火花是十字
        else r(p.x, p.y, 1, 1, c);
      }
    } catch (e) { Dbg.err(e, 'v234forge'); } finally { g.restore(); }
  },
  // 鐵砧上的鐵：敲到後面就看得出是那件裝備；每一錘都是天成的話會發亮。剛敲下去會被壓扁、變白熱，再彈回來
  piece(g, S, r) {
    const HT = Forge217.HEAT, k = S.hits.length / S.n, good = S.hits.length && S.hits.every((h) => h.g === 0), A = S.anim, u = A ? (S.clk - A.at) / 1000 : 9, q = A ? Forge217.squash(u, [0.46, 0.36, 0.22, 0.1][A.g]) : 0;
    const h0 = (S.soft ? 1 : 2) - (A && A.g < 2 && u < 0.14 ? 1 : 0), c = Math.max(1, h0), W = (w) => Math.round(w * (1 + q * 0.6)), T = (h) => Math.max(2, Math.round(h * (1 - q)));
    if (S.hot && (S.re || k >= 0.5)) g.drawImage(S.hot[h0], 0, 0, 16, 16, Math.round(62 - W(18) / 2), 57 - T(9), W(18), T(9));
    else { const w = W(k ? 21 : 15), h = T(k ? 3 : 5); r(62 - w / 2, 57 - h, w, h, HT[c]); r(62 - w / 2, 57 - h, w, 1, HT[c - 1]); r(62 - w / 2, 56, w, 1, HT[c + 1]); }
    BGX.glow(g, 62, 53, 15 + S.combo * 3 + (S.flash ? 10 : 0) + S.lit * 2, S.combo > 1 ? '#ffc040' : '#ff9a34', Math.min(0.65, 0.32 + S.combo * 0.06 + S.lit * 0.08));   // 連續天成越來越亮
    if (good) for (let i = 0; i < 3; i++) { const u = (S.t * 0.8 + i / 3) % 1; if (u > 0.45) continue; const x = 54 + ((i * 7 + Math.floor(S.t * 0.8 + i / 3) * 5) % 17), y = 45 + (i * 3) % 8; r(x, y, 1, 1, '#ffffff'); if (u > 0.1 && u < 0.35) { r(x - 1, y, 3, 1, '#fff4c8'); r(x, y - 1, 1, 3, '#fff4c8'); } }
  },
  // 桿子還沒開始走：從上次停的地方滑回起點，走之前往後縮一點點
  wait(S, now) {
    const e = S.at.left ? HAND234.END : 100 - HAND234.END, k = Math.min(1, Math.max(0, (now - S.born) / Math.max(60, Math.min(190, S.from - S.born - 60)))), v = (S.from - now) / 110;
    return S.rx + (e - S.rx) * (1 - Math.pow(1 - k, 3)) - (v > 0 && v < 1 ? (S.at.left ? 1 : -1) * 1.8 * Math.sin(v * Math.PI) : 0);
  },
  // 目標圈和桿子。一整條 240×44 點，桿子的 0～100 換成 0～240
  track(S, now) {
    const g = S.tg, r = (x, y, w, h, c) => Forge217.rr(g, x, y, w, h, c), W = 240, K = 2.4, cy = 22, M = S.mark; if (!g) return;
    g.save(); g.globalAlpha = 1;
    try {
      const warm = Math.min(3, S.run);   // 連續敲得好，底色越來越熱
      r(0, 0, W, 44, ['#2a1d18', '#32201a', '#3c2418', '#482a16'][warm]); r(0, 0, W, 2, '#7a5e50'); r(0, 42, W, 2, '#1a110e'); r(0, 21, W, 2, '#3f2d26'); for (let x = 11; x < W; x += 12) r(x, 20, 1, 4, '#4d382f');
      if (S.lit > 0.05 && !M) { g.globalAlpha = S.lit * 0.8; r(0, 0, W, 2, '#ffc060'); r(0, 42, W, 2, '#c8782c'); g.globalAlpha = S.lit * 0.12; r(0, 2, W, 40, '#ffb050'); g.globalAlpha = 1; }   // 拍子響的時候整條亮一下
      const done = S.phase === 'done', A = M || (done ? null : S.at);
      if (!M && !done) for (let i = Math.max(0, S.bv - 2); i < S.beats.length; i++) {   // 拍子：桿子每半拍會到的地方，走到的時候亮一下
        const b = S.beats[i], past = now >= b.at; if (b.k === 'x') { if (past) continue; break; } if (b.at < S.from || (past && now - b.at > 170)) continue;
        const x = Math.round(Hand234.pos(S, (b.at - S.from) / 1000) * K), big = b.k === 'b'; r(x - 1, big ? 12 : 17, big ? 3 : 2, big ? 20 : 10, past ? '#ffe6a0' : big ? '#a07a48' : '#6e5438'); if (past && big) { r(x - 2, 10, 5, 2, '#fff2c8'); r(x - 2, 32, 5, 2, '#fff2c8'); }
      }
      if (A) {
        const u = M ? (S.clk - M.at) / 1000 : 9, hit = M && M.g === 0, bad = M && M.g === 3, z = M && M.g < 3 && u < 0.3 && !S.fast ? 1 + [0.26, 0.18, 0.1][M.g] * Math.exp(-u * 13) * Math.cos(u * 30) : 1;   // 打中：圈脹開再彈回來
        const cx = Math.round(A.c * K), [a, b, c] = A.r.map((x) => Math.round(x * K * z) + (M ? 0 : Math.round(S.lit * 1.2))), D = (R, f, e) => { BGX.disc(g, cx, cy, R, e); BGX.disc(g, cx, cy, R - 1, f); };
        if (hit) {   // 金光從圈往兩邊掃過去
          const w = Math.min(W, 30 + u * 900), k = Math.max(0, 1 - u / 0.55); g.globalAlpha = 0.6 * k; r(cx - w, 2, w * 2, 40, '#7a5210'); g.globalAlpha = 0.9 * k; r(cx - w, 2, w * 2, 1, '#ffd460'); r(cx - w, 41, w * 2, 1, '#ffd460'); g.globalAlpha = 1;
          BGX.glow(g, cx, cy, c + 18, '#ffd060', 0.65 * k);
        } else if (S.combo > 0 && !M) BGX.glow(g, cx, cy, c + 4 + S.combo * 3, '#ffd060', Math.min(0.45, 0.12 * S.combo));
        const split = bad ? 1 + Math.min(4, Math.round(u * 40)) : 0;   // 失手：圈從中間裂開
        for (const side of split ? [-1, 1] : [0]) {
        g.save(); if (side) { g.beginPath(); g.rect(side < 0 ? 0 : cx + split, 2, side < 0 ? cx - split : W, 40); g.clip(); g.translate(side * split, side * Math.min(2, Math.round(u * 8))); }
        D(c, bad ? '#4a4440' : '#41603a', bad ? '#6a605a' : '#8cb46a'); D(b, bad ? '#5a524c' : '#78a850', bad ? '#7a7068' : '#c4e498'); D(a, bad ? '#7a7068' : '#f0b030', bad ? '#8a8078' : '#fff2b0'); r(cx, cy, 1, 1, '#ffffff'); g.restore();
        }
        if (split) for (let i = 0; i < 7; i++) { const q = u * 1.7, x = cx + (i - 3) * 5 * (0.6 + q), y = cy - 14 + (i * 5) % 11 + 90 * q * q - 26 * q; if (y < 42) r(x, y, 2, 2, i % 2 ? '#8a8078' : '#5a524c'); }   // 碎片往下掉
        const ring = (t0, R, c1, c2, al) => { const q = (u - t0) / 0.4; if (!M || q < 0 || q > 1) return; const rr = a + 2 + (1 - (1 - q) * (1 - q)) * R, n = Math.round(rr * 2.4); g.globalAlpha = al * (1 - q); for (let i = 0; i < n; i++) { const y = i / n * Math.PI * 2; r(cx + Math.cos(y) * rr, cy + Math.sin(y) * rr, 2, 2, i % 2 ? c1 : c2); } g.globalAlpha = 1; };
        if (hit) {
          ring(0, 60, '#fff2b0', '#f0b030', 1); ring(0.1, 44, '#ffd460', '#d88a18', 0.9);
          const n = 6 + M.n * 2, e = 1 - Math.pow(1 - Math.min(1, u / 0.5), 2), k = 1 - Math.min(1, u / 0.55); if (k > 0) for (let i = 0; i < n; i++) { const y = i / n * Math.PI * 2 + 0.3, x = cx + Math.cos(y) * (c + e * 46), yy = cy + Math.sin(y) * (8 + e * 14), s = k > 0.5 ? 2 : 1; r(x - s, yy, s * 2 + 1, 1, '#fff2b0'); r(x, yy - s, 1, s * 2 + 1, '#fff2b0'); }   // 星星
        } else if (M && M.g === 1) ring(0, 32, '#d8f0a8', '#8cc860', 0.95); else if (M && M.g === 2) ring(0, 14, '#d8c8a4', '#a88858', 0.5);
        const gold = hit || (!M && S.combo > 1), body = gold ? '#ffd460' : bad ? '#c07a68' : '#fff8e8', dn = M && !S.fast ? Math.round([9, 7, 5, 3][M.g] * Math.max(0, 1 - u / 0.15)) : 0;   // 連續天成：桿子變成金色。敲下去：上下兩個錘頭往中間夾
        const rod = (x, al) => {
          const X = Math.round(x * K) + (bad && u < 0.3 && !S.fast ? Math.round(Math.sin(u * 70) * 2) : 0), w = dn > 3 && !bad ? 1 : 0; g.globalAlpha = al; r(X - 2 - w, 1, 5 + w * 2, 42, w ? '#ffd460' : '#140c0a'); r(X - 1, 2, 3, 40, w ? '#ffffff' : body);
          r(X - 5, dn, 11, 9, '#140c0a'); r(X - 4, 1 + dn, 9, 7, w ? '#fff2c8' : '#a8b0bc'); r(X - 4, 1 + dn, 9, 2, w ? '#ffffff' : '#dfe5ec'); if (dn) { r(X - 5, 35 - dn, 11, 9, '#140c0a'); r(X - 4, 36 - dn, 9, 7, w ? '#fff2c8' : '#a8b0bc'); } g.globalAlpha = 1;
        };
        if (M) rod(M.x, 1);
        else { const t = (now - S.from) / 1000; for (const [d, al] of [[0.045, 0.14], [0.022, 0.26]]) if (t > d) rod(Hand234.pos(S, t - d), al); rod(t > 0 ? Hand234.pos(S, t) : Hand234.wait(S, now), 1); }
      }
    } catch (e) { Dbg.err(e, 'v234forge'); } finally { g.restore(); }
  },
};
if (typeof window !== 'undefined') window.Hand234 = Hand234;
if (typeof document !== 'undefined') Boot.onLoad(() => {
  UI.onAct(['forge234Hit', 'forge234Art'], function (a) {
    if (typeof Synth !== 'undefined') Synth.actSounded = true;   // 敲下去有自己的聲音，不要再加點擊聲
    const S = Hand234.cur; if (!S) return;
    if (a === 'forge234Art') { Hand234.artGo(); return; }
    if (S.ate) { S.ate = false; return; }   // 按下去的時候已經敲過了（Hand234.tap）
    Hand234.hit();
  }, 'inn-06.js');
});

// ===== [v240omen] 仙脈騷動的消息：各地的頭目慢慢醒過來，鎮上聽得到風聲 =====
// 用途：作者 2026-12-30「因為仙脈開始騷動的緣故，所以遊戲中的各種王才開始又慢慢騷動起來，這些消息在夜間跟客人的傳聞、客人的氣泡對話間有可能會聽到。依照合理的時間開始慢慢接受一些新資訊」
//   同一天再說「所有的王都給予怪事傳聞，並在合適的時間提出，但不要過多造成對話只有這些怪事」「把傳聞跟怪事結合，但把他跟祕境傳聞有所區別」
//  ・OMEN240：每位頭目一筆，at 是每一階段從哪一天起，越晚越嚴重。r 是夜裡住客說的那一則，S／D／N／A 是大堂裡的泡泡（單句、同桌、隔壁桌、跟上工的夥伴），calm 是頭目倒下以後的
//     一周目就有的六位、二周目起的四位（偃甲巨像、畫戟戰魂、玄溟巨鰲、千悔魘，NG240）各三階段；其他的各一則：
//     under＝三周目起祕境更深的那幾位，上面那一位倒下、平息的話說完才開始；when＝要符合的條件（茶約開始、碎裂迴廊開了……），rel＝at 從條件成立那天算
//     main＝最終主線逃出去的三位砂衛（作者：怪事寫在牠們出沒的地方，讓玩家自己猜是哪裡）。輪到哪一位才有哪一位的，夜裡優先說，不用等隔三天；
//       沒有 area，外出頁照 place 分組，不歸到祕境底下。過幾天還沒聽到，早上由阿蓮說（ui-02 的 DISH_TALK39.due）
//  ・泡泡的句子前面放一個陣列，就是只有那幾種客人說；沒放的，村童、仙客、山客、美食家不說。泡泡接在 Talk230.table（一桌吃飯時說話的那一次）
//  ・不讓大家整天只說怪事（數字在 Omen240.K）：一天最多兩次，同一個地方隔四天、同一段隔 25 天，沒有新鮮事的時候一半的機會不說；夜裡兩則至少隔三天。次數用 docs/仙脈騷動-工具-2026-12-30/量次數.js 量
//  ・夜裡跟住客交談多一種結果 omen（state.js 的 lodgerOdds、lodgerTalk）。每位頭目只說現在這一階段的，錯過的不補
//  ・r 是 [外出頁的一句要點, 整段]，｜ 是對話框換一頁的地方。會放進 MAP_RUMORS（src 是空的，祕境傳聞不會抽到），聽過就記在外出頁的「傳聞」（ui-07 的 Rumor162），跟祕境傳聞同一塊、標「怪事」，頭目倒下以後標「平息」。下一輪重新聽（cycle.js）
//     place 是還不知道那座祕境的時候寫的地方，area 是知道以後歸到哪一座
//  ・作者 2026-12-30「句子的AI味都太重了，依照仙俠小說、現代小說融合，把AI味去除」：全部重寫過一次。寫某個人碰上什麼、當下做了什麼，不要一問一答剛好配對、每段都用一句俏皮話收尾，也不要解釋這代表什麼
//  ・鎮上的人不知道仙脈，只說看到、聽到的事，也不說頭目的名字。少掌櫃第一次聽到時自己想一想（th），每位頭目一次；thk 一樣的只想一次
//  ・存檔欄位 G.omen240，用到才建立，舊存檔不用補
const TOWN240 = ['farmer', 'elder', 'lady', 'scholar', 'doctor', 'artist', 'official', 'merchant'];   // 家在附近的客人（說得到「我家」）
const ROAD240 = ['merchant', 'traveler', 'escort'];
const FIN240 = () => '（日子、時辰，還有砂……跟山上那道縫，該是同一件事。）';
const SAND240 = (id) => () => { const h = Final.hiding(); return !!h && h.id === id; };   // 現在要找的是這一位砂衛（story-04）
const NG240 = () => Omen240.cyc() >= 2;   // 偃師地宮、虎牢古關、歸墟海眼、鏡淵二周目才有（cycle.js 的 NG_AREAS）
const OMEN240 = [
  { id: 'lavagolem', place: '後山', area: 'quarry', at: [SD(1, 3), SD(1, 7), SD(2, 2)],
    th: () => Story.f('svStart') && '（後山……青苗說的那個熱熱的塞子，就壓在那底下。仙脈一漏，連底下的東西都給吵醒了？）',
    st: [
      { r: ['後山半夜會悶悶地響', '石場的老石匠這兩天逢人就講，說後山半夜會響，悶悶的，兩聲，有時候三聲。他以為有人摸黑去偷石頭，披了衣服提燈上去看。｜石頭一塊沒少。他在礦坑口蹲了小半個時辰，坑裡的碎石子一直往外滾，滾到他鞋邊。他兒子說他是酒喝多了，老人家氣得兩天沒跟兒子講話。'],
        S: [[TOWN240, '昨晚碗櫃又在響，我還爬起來趕老鼠。'], '剛才桌子是不是動了？'],
        D: [['你踢桌子做什麼？', '我兩隻腳都在凳子上呢。']],
        A: { tie: ['後山半夜那個響聲，是你在打鐵吧？', '我半夜早就封爐了！我也想知道是誰！'] } },
      { r: ['後山一天震好幾回，坑口吹熱風', '後山腳下不是有個賣茶的大嬸嗎，她那裡一天要震上三、四回。原本一摞二十個茶碗，摔得剩六個，客人多了，還得等前一個喝完。｜她說碗倒是小事。前天撿柴走過那個廢坑，裡頭往外吹熱風，跟站在灶口一樣，眉毛捲了半邊。大正月的，坑裡又沒有人生火。'],
        S: [[TOWN240, '又震。我家那口醬缸裂了，醬油流了一地。'], '後山那個廢坑在吹熱風，這種天氣。'],
        D: [['湯別端在手上，先放下。', '怎麼，又要震？', '昨天就是這個時候。']],
        N: [['merchant', 'farmer', ['後山的石料說好今天送，怎麼沒來？', '坑口一直掉石頭，給多少錢也沒人上去。']]],
        A: { aniu: ['地震的時候，你躲哪裡？', '俺抱著米缸！摔破了要賠的。'] } },
      { r: ['後山底下有東西在翻身', '前天有個挑石頭的，走到半山腰碰上地震，扁擔一丟就趴下了。他耳朵貼著地，聽見底下轟隆響了一長聲，停住，過一會兒又是一長聲。｜他說那跟他爹睡覺翻身一個樣，床板先響，人後響。講完自己打了個冷顫。兩筐石頭現在還丟在半路上，工錢他也不去領了。'],
        S: ['底下那個東西，昨晚又翻了一次身。', '（杯裡的水晃個不停，拿手掌蓋著等）'],
        D: [[TOWN240, '聽說你把床腳墊高了？', '墊了四塊磚。睡著睡著滑到門口，誰受得了。']],
        N: [['elder', 'kid', ['再震你就鑽到桌子底下，聽見沒有？', '昨天鑽了，頭撞到兩次。']]],
        A: { shan: ['走鏢的見多識廣，後山底下那是什麼？', '俺走鏢也沒碰過這種事。最近別往那邊去。'] } },
    ],
    calm: { S: ['後山有四、五天沒響了吧？', [TOWN240, '碗總算敢往架子上擺了。']],
      D: [['你那幾塊磚還墊著？', '再墊幾天，誰曉得還震不震。']] } },

  { id: 'zombieking', place: '荒山', area: 'tomb', at: [SD(1, 9), SD(2, 9), SD(3, 8)],
    th: () => Story.f('svFour') && '（荒山。柱子上刻的「陰墓」就在那一帶。釘子鬆了，睡在墓裡的那些也跟著醒了。）',
    st: [
      { r: ['上荒山砍柴的人沒有回家', '我來的路上在荒山腳下歇腳，賣炭的老人請我喝了碗茶，拉著我講了半天。這兩個月，上荒山砍柴的有四個沒回來，都是走了十幾年的熟路。｜有一個的弟弟上去找，在往古墓去的岔路口找到他哥那捆柴，綁得好好的，人沒找著。那捆柴現在還擺在家門口，他娘不讓燒。'],
        S: ['荒山那邊，又有人沒回來。', [['farmer'], '我們現在三個人一起上山，繩子綁一塊。']],
        D: [['走荒山那條近路，天黑前就到了。', '你走，我走大路。']],
        N: [[null, 'farmer', ['這柴怎麼漲了兩文？', '現在上山要湊三個人，自然就貴了。']]],
        A: { sunpo: ['婆婆，荒山是不是出事了？', '天黑了別往那邊去。來，湯趁熱喝。'] } },
      { r: ['夜裡有人點名，綠火多到五盞', '荒山腳下那幾戶人家，夜裡都看得到綠火。去年冬天是一盞，現在五盞。山上沒回來的，前前後後也是五個。沒有人敢把這兩件事擺在一起說。｜前幾天有個布販趕夜路，聽見墳地那頭在點名，一個一個叫，叫到後來是他的名字。他嘴都張開了，那頭驢忽然咬住他的袖子往後扯。他說那頭驢，他這輩子不賣了。'],
        S: ['昨晚我又數了一次，還是五盞。', '夜裡聽見有人叫名字，先別出聲。'],
        D: [['喂，叫你好幾聲了。', '我聽見了。這陣子我都等人走到面前才應。']],
        N: [['taoist', null, ['你身上那張符貼反了。', '難怪昨晚沒睡好。這一面朝外？']]],
        A: { shenyan: ['荒山那幾個人，有下落了嗎？', '還在查。天黑以後，別走那條路。'], xuan: ['有沒有貼了就聽不見人家叫我的符？', '這種符沒有。棉花倒是有兩團，客官先塞著！'] } },
      { r: ['墓裡那一位，吃的是魂', '昨天路過一個老道士，鬍子都白了。他在荒山腳下站了一會兒，叫村裡的人天黑以後別往古墓走，說躺在最裡頭那一位不吃肉，吃的是魂。｜聽見自己的名字、跟著走進去的人，還好好地站著，叫他他不應，推他他也不倒。村裡現在天一黑，當娘的都不敢站在門口喊孩子吃飯。'],
        S: ['那個老道士說，墓裡那個專吃人的魂。', [TOWN240, '天黑了我都到巷口去找孩子，不敢喊。'], [['kid'], '娘說天黑以後，誰叫我都不可以答應。']],
        D: [['人沒了魂，走路還會有聲音嗎？', '吃飯呢，別講這個。']],
        N: [['escort', 'soldier', ['荒山那一段，你們晚上還巡不巡？', '巡，五個人一組。在那裡不點名，用手數。']]],
        A: { huiming: ['大師，走荒山那條路，念經有沒有用？', '貧僧每次走，都念了一路。能不走，還是別走。'] } },
    ],
    calm: { S: ['荒山昨晚黑漆漆的，一盞火都沒看見。', [['farmer'], '今天自己上了一趟山，柴都乾透了。']],
      D: [['回去走哪邊？', '走荒山吧，現在沒事了。']] } },

  { id: 'blackfox', place: '鎮北的林子', area: 'fox', at: [SD(3, 6), SD(4, 7), SD(5, 6)],
    th: () => Story.f('svFour') && '（鎮北的林子再往裡走，就是青丘。那裡也有一根釘子。）',
    st: [
      { r: ['林子裡有個姑娘提燈問路', '送信的驛卒今天腿還在抖。他傍晚走鎮北的林子，碰上一個提燈的姑娘問路，他給她指了。姑娘說天黑她怕，麻煩他帶一段，他就帶了。｜走出十來步，他看見姑娘的鞋面乾乾淨淨。那天下了一整天的雨，他自己兩腳都是泥。他把信袋一扔就跑，今天早上才敢回去撿。信倒是一封沒少。'],
        S: ['鎮北林子一到晚上就有股香味，聞了頭暈。', '有人來問路，先看看他鞋底有沒有泥。'],
        D: [['昨晚林子口有個姑娘跟我招手。', '你過去了？', '我娘在後面喊我，就沒去。']],
        N: [['kid', 'elder', ['狐狸會變成人嗎？', '會。看到了別跟牠走，聽見沒有。']]],
        A: { ruyan: ['書裡的狐狸精，真的有嗎？', '我說書都說是假的。……鎮北那條路，您晚上繞一繞。'] } },
      { r: ['在林子過一夜，魂就不見了', '東街磨豆腐那家，老二晚上跟著人進了鎮北的林子。天亮了，有人看見他坐在林子口，眼睛睜著，叫他不應，衣服都讓露水打濕了。｜他娘請人收驚，一天一次，連收了七天。第七天他開口說餓，吃了三碗飯。問他那晚跟誰走的，他只記得一股香味。豆腐攤這幾天都是他爹在顧。'],
        S: ['收驚用的白米，一斗又漲了兩文。', [['doctor', 'elder', 'lady'], '收到第七天，那孩子才認出他娘。']],
        D: [['你弟弟好些了沒？', '會自己吃飯了，就是不太講話。', '慢慢來吧。']],
        N: [[null, 'doctor', ['大夫，丟了魂有沒有藥吃？', '安神的我開得了。魂的事，你去東街找收驚婆。']]],
        A: { jiu: ['林子裡勾人的那個，是狐狸嗎？', '是狐狸。奴家勸客官一句，聞到香味就往回走。'], baizhi: ['收驚非得七天嗎？', '得七天。這幾天夜裡，要有人守著他睡。'] } },
      { r: ['有人丟了魂，收驚也叫不回來', '從鎮北林子抬回來的，前後六個人了。輕的收七天驚，慢慢就認得人。重的是鎮西賣醬菜的老趙，躺了大半個月。｜飯送到嘴邊他會嚥，叫他的名字，眼珠子不動一下。收驚婆去了三趟，最後一趟把錢退給他媳婦，說人還在，裡頭空了。他媳婦想了想，問她，那飯還餵不餵。'],
        S: ['我早上去看了老趙，還是那個樣子。', '鎮北那條路，太陽下山就沒人走了。'],
        D: [['現在是老趙他媳婦出來賣醬菜？', '嗯，一個人挑兩擔。我買了一罐。', '那我等一下也去買。']],
        N: [['lady', 'taoist', ['道長，這張符擋不擋得住狐狸？', '貼在門上擋得住。人自己走出去，就擋不住了。']]],
        A: { moyu: ['鎮北那片林子，現在還能打獵嗎？', '……別去。鳥都飛光了。'] } },
    ],
    calm: { S: ['鎮北晚上又有人走動了。', '老趙昨天自己拿湯匙吃飯了。'],
      D: [['聽說老趙開口了？', '嚷他媳婦，說醬菜罈子沒蓋好。']] } },

  { id: 'swordsoul', place: '雲霧嶺和孤峰', area: 'sword', at: [SD(5, 3), SD(6, 1), SD(6, 8)],
    th: () => Story.f('svFour') && '（孤峰上那一根，刻的是「劍心」。山上沒有人，劍氣自己往外跑。）',
    st: [
      { r: ['山上沒有風，卻有劍聲', '雲霧嶺採茶的姑娘，現在下山都繞路了。說山上有東西，咻一下從頭頂過去，抬頭看不見鳥，樹葉也沒動。｜有個大嬸採到一半，覺得頭上涼涼的，伸手一摸，包頭髮的布巾裂成兩半，頭髮一根沒斷。茶簍也不要了，蹲著一路挪下山。今年的雲霧茶，恐怕要貴了。'],
        S: ['雲霧嶺上沒風，可是一直咻咻響。', '（摘下帽子翻來翻去地看，帽簷缺了一角）'],
        D: [['你的帽子被狗啃了？', '採茶回來就這樣了。我連是什麼東西都沒看見。']],
        N: [['kid', 'wanderer', ['你的劍會自己飛嗎？', '不會。山上那個聲音不是我。']]],
        A: { qing: ['你練劍的，山上那是什麼聲音？', '是劍氣！師父也沒辦法一放就放一整天，那是誰呀？'] } },
      { r: ['嶺下的野馬，肚子上多了口子', '雲霧嶺下那群野馬，有三匹帶了傷，都在肚子上，一道口子，又細又直。趕馬的湊近去看，口子邊上連毛都是齊的。｜第三匹他是親眼看著的。馬低著頭吃草，走了有半里路，肚子上才滲出血來，馬自己還不曉得。他拿縫鞍子的針給縫了。現在整群馬都不往嶺上去。'],
        S: [[ROAD240, '我那匹馬過雲霧嶺，打也不走，哄也不走。'], '馬肚子上那道口子，比裁布還直。'],
        D: [['馬怎麼包成這樣？', '過雲霧嶺割的。路上連個人都沒碰見。']],
        N: [['farmer', 'doctor', ['大夫，馬被割了一道，您看不看？', '看是看，沒縫過馬。牽到後門來吧。']]],
        A: { shan: ['看得出這是什麼刀割的嗎？', '刀沒有這麼薄的。俺看，不是刀。'] } },
      { r: ['孤峰的草，被削得一樣高', '前幾天有個刀客不信邪，非要上孤峰看看。山道兩邊的草都是一樣高，碗口粗的松樹倒了七、八棵，斷面拿手摸過去，一根刺都沒有。｜他腰上那把刀忽然在鞘裡響，按都按不住。他把刀解下來抱在懷裡下山，到山腳那家店坐了一下午，酒都沒點。第二天刀就賣了。'],
        S: ['孤峰底下的草，齊得像剛剃過頭。', [['wanderer', 'escort'], '我這把劍，昨晚在鞘裡響了半夜。']],
        D: [['你不是要上孤峰嗎？', '走到一半下來了。前面倒了一排松樹。']],
        N: [['soldier', 'wanderer', ['刀捆成這樣，拔得出來嗎？', '就是不要它出來。夜裡老響。']]],
        A: { tie: ['我這把刀夜裡一直響，是不是鐵不好？', '鐵好得很！先放我這裡，我拿濕布裹著。'] } },
    ],
    calm: { S: ['雲霧嶺又有鳥叫了，採茶的今天都上去了。', '那群馬昨天自己走回嶺上吃草。'],
      D: [['你那把刀還響嗎？', '賣掉了。買的人說，一次都沒響過。']] } },

  { id: 'skywolf', place: '夜裡的天上', area: 'star', at: [SD(5, 10), SD(6, 5), SD(7, 3)],
    th: () => Story.f('svFour') && Secrets.heard('r_star') && '（雪頂峰上那一根，刻的是「摘星」。仙脈在地底下漏，怎麼連天上都亂了？）',
    st: [
      { r: ['星星閃得不對勁', '前天我在瓜田的棚子裡借住了一晚。守瓜的老伯在那裡守了三十年，他說最近的星星不對，閃得急，忽明忽暗，盯久了頭會暈。｜三更天，整片天暗了一下，又亮回來。老伯說，看吧，又來了。話沒說完，村裡的狗全叫了起來，叫了一刻鐘才停。我後來就沒睡著。'],
        S: ['昨晚的星星閃得人頭暈，我早早就關窗了。', '半夜整片天暗了一下，有誰看見沒有？'],
        D: [['昨晚狗叫了多久？', '從天暗那一下開始，我數到一百多。']],
        N: [['scholar', 'taoist', ['道長，星象亂成這樣，主何事？', '貧道看了三個晚上，還沒看出來。']]],
        A: { mo: ['書上有沒有寫過這種星象？', '在下翻了三本，三本的說法都不同。今晚再翻一本。'] } },
      { r: ['星星一顆接一顆往下掉', '有個放牛的孩子躺在坡上數星星，一個晚上掉了十一顆。他回去講，他爹說他貪玩編的，隔天晚上自己去看，看到一半抱起孩子就跑，門閂上了兩道。｜北邊那個村子，有戶人家半夜聽見屋頂砰的一聲，鍋裡多了塊石頭，燒得通紅，到天亮還不能用手拿。那口鍋是沒救了。'],
        S: ['昨晚掉得太快，我許願都來不及。', [['farmer'], '田裡砸出一個坑，石頭到早上還燙手。']],
        D: [['昨晚又掉了幾顆？', '我數到七就睏了。', '後面還有，我起來喝水看見的。']],
        N: [['kid', null, ['掉下來的星星要去哪裡撿？', '別去撿，燙得很。隔壁村的鍋都燒穿了。']]],
        A: { xiaoqi: ['天上掉下來的，你接不接得住？', '九個碗我都接得住！那個會燙，我不接。'] } },
      { r: ['有一顆星，每天晚上都在挪', '看星象的老先生在窗紙上點點子，每晚一點，記那顆新冒出來的大白星。七個晚上，七個點，他拿筆連起來給我看，是繞著雪頂峰轉了一圈。｜最後那晚，山頂上有狼叫。老先生說他活到這把年紀，沒聽過狼叫是從天上下來的。那天晚上附近幾個村的狗，沒有一隻肯出聲，全擠在床底下。'],
        S: ['那顆大白星昨天在東邊，今天又換了。', '昨晚那聲狼叫，我聽著是從上頭來的。'],
        D: [[TOWN240, '昨晚那個狼叫，你家的狗怎麼樣？', '鑽進我被子裡，拖都拖不出來。']],
        N: [['elder', 'scholar', ['你讀過書，那顆大白星叫什麼名字？', '我翻過星圖，那個地方本來沒有星星。']]],
        A: { aishan: ['你們沙漠裡，有會走的星星嗎？', '沒有！要是有，駱駝早就跑光了。'] } },
    ],
    calm: { S: ['昨晚我看了，星星都待在原來的地方。', [TOWN240, '好幾天沒掉石頭，可以找人來補屋頂了。']],
      D: [['昨晚沒有流星了。', '沒有才好，我家那口鍋是新的。']] } },

  { id: 'xiadragon', place: '東海', area: 'xia', at: [SD(6, 9), SD(7, 9), SD(8, 8)],
    th: () => Story.f('svFour') && (XiaRoute.open() ? '（流霞仙島就在東海外面，「瑤池」那一根釘在島上。不能再拖了。）' : '（柱子上六個名字，就剩「瑤池」我還不知道在哪裡。會不會就在東海那邊？）'),
    st: [
      { r: ['東海起了桃紅色的霧', '我這趟坐船來的，差點來不成。東海這個月起了一種霧，桃紅色，聞著發甜，船老大一看臉就沉了。進去以後羅盤的針轉個不停，只能憑感覺划。｜划了一整天，總算看見碼頭，船上有人都開始收行李了。靠過去一看，賣早點的還是那個人。我們早上就是從那裡出發的。'],
        S: ['東海那個霧是桃紅色的，聞著還發甜。', [ROAD240, '我那個羅盤出了一趟海，針就停不下來。']],
        D: [['你不是前天就出海了？', '出了。划了一天，又划回碼頭。']],
        N: [['merchant', 'traveler', ['東海那批貨，這個月到得了嗎？', '難。船都在碼頭等霧散。']]],
        A: { hailao: ['船老大，桃紅色的霧你走過沒有？', '走過一回！繞了一天，撞上老子自己放的浮標！'], qiushui: ['河上會不會也起那種霧？', '……不會。河上的霧沒有味道。'] } },
      { r: ['進了霧的船，好幾天才回來', '碼頭有條漁船，帶三天的米出海，第九天才回來。船上四個人說，他們天天往西划，早上醒來都在同一塊礁石旁邊。礁石上有塊鳥糞，他們認得。｜到第四天米就沒了，光吃魚，連鹽都沒有。後來霧自己散開一個口子，才看見岸。四個人下了船就往麵攤走，一共吃了十九碗。'],
        S: [[ROAD240, '我問過了，現在出海至少帶半個月的米。'], '進了霧裡，日頭在哪邊都看不出來。'],
        D: [['海魚又漲了？', '沒船肯出去，能有就不錯了。', '那來一盤豆腐吧。']],
        N: [['escort', null, ['走海路過去要幾天？', '以前四天。現在沒人敢說幾天。']]],
        A: { haire: ['霧這麼大，看得到燈塔嗎？', '看得到。往燈的那一邊划，聞到甜味就掉頭。'] } },
      { r: ['霧裡有東西，身子比船還粗', '有個老船工把工錢退給東家，說這輩子不再上船。他說那天在霧裡，有東西貼著船邊過去，水聲很大，就是看不見頭。｜他蹲在船艙裡，從木板縫往外看，鱗片一片有臉盆大，滑過去一片，又一片。他說那是蛇的身子，比他那條船還粗。等它過完，船已經打橫了。'],
        S: ['有人看見了，是條大蛇，身子比船還粗。', '它貼著船過去，過了半炷香還沒過完。'],
        D: [['到底是什麼東西？', '像蛇。霧太大，我只看見中間一截。']],
        N: [['kid', 'traveler', ['你真的看到大蛇了嗎？', '看見影子了，比這間屋子還長。別跟你娘說是我講的。']]],
        A: { hailao: ['船老大，霧裡那條大蛇，你信不信？', '信！老子船底那道刮痕，有桌面這麼寬！'] } },
    ],
    calm: { S: ['東海的霧散了，今天進來了七條船。', '海魚總算便宜了三文。'],
      D: [['船可以出海了吧？', '修好就走。船底卡了一片鱗，拔了一個早上。']] } },

  { id: 'colossus', place: '後山地底', area: 'mech', when: NG240, at: [SD(4, 3), SD(5, 2), SD(6, 4)],
    th: () => Story.f('svFour') && '（六根釘子，沒有一根在這裡。可是地底下放了幾百年的東西，也跟著動起來了。）',
    st: [
      { r: ['地底下喀啦喀啦，像在推磨', '後山背面有一戶種茶的，家裡沒有磨，半夜卻聽得見推磨的聲音，喀啦，喀啦，從床底下傳上來。老人家說是祖先回來了，燒了三天紙。｜他們家老大不信，拿鋤頭在屋裡挖，挖到一個人那麼深，聲音還是在底下。現在那個洞拿木板蓋著，晚上起來上茅房要繞著走。'],
        S: [[TOWN240, '我家地底下昨晚又推磨，推到雞叫。'], '（拿筷子敲敲地板，側著頭聽）'],
        D: [['你眼睛怎麼紅成這樣？', '地底下喀啦喀啦響了一夜，誰睡得著。']],
        A: { shan: ['後山半夜是不是有人挖礦？', '挖礦是一下一下的。那個聲音不會停，不是人。'] } },
      { r: ['有隻銅鳥掉在曬穀場', '曬穀場掉下來一隻鳥，銅打的，翅膀還會拍。幾個孩子拿米餵牠，牠理都不理，走到牆邊轉身，走到另一邊再轉身，每次都是那幾步。｜有人說拿去融了，夠打兩個臉盆。還沒商量好怎麼分，天就黑了，那隻鳥拍拍翅膀，往後山飛走了。'],
        S: [[TOWN240, '那隻銅鳥又停在我家屋頂，趕也趕不走。'], [['kid'], '銅鳥不吃米，蚯蚓也不吃。']],
        D: [['銅鳥不是讓你關起來了？', '半夜把籠子拆了，竹條還一根一根排好。']],
        N: [['artist', 'merchant', ['那隻銅鳥你賣不賣？', '得先抓得到。上回抓到的，半夜自己走了。']]],
        A: { tie: ['這根銅羽毛，你打不打得出來？', '打不出來，太薄了！誰打的？我想去拜師。'] } },
      { r: ['後山的田，每晚塌一排方坑', '後山背面那片田，這幾天早上起來都多一排坑，方方正正，隔五步一個。田主疑心是隔壁來搗亂，扛了鋤頭在田埂上守了一夜。｜沒有人來。地底下倒是有東西在走，咚，咚，走到田尾停一下，再走回來。踩過的地方，土就往下陷一塊。天亮以後，他給隔壁送了一籃蛋。'],
        S: ['田裡那些坑，四個角都是直的。', '昨晚又走了一趟，我在被窩裡都聽得見。'],
        D: [['你家田裡的坑填了沒？', '天天填，天天塌，不填了。拿來種芋頭。']],
        N: [['soldier', 'farmer', ['夜夜走同一條路，倒像在巡夜。', '巡夜踩我的田做什麼。']]],
        A: { aniu: ['田裡的坑，是不是你踩的？', '不是俺！俺昨晚在後院劈柴，鐵山大哥看到的！'] } },
    ],
    calm: { S: ['後山背面安靜了好幾天，種茶那家把洞填了。'],
      D: [['田裡還塌不塌？', '不塌了。芋頭都長葉子了，就這樣吧。']] } },

  { id: 'halberdsoul', place: '北原古道', area: 'hulao', when: NG240, at: [SD(7, 1), SD(7, 7), SD(8, 5)],
    th: () => Story.f('svFour') && '（柱子上沒有刻到北邊。那裡沒有釘子，怎麼也鬧起來了？）',
    st: [
      { r: ['沒有人的古關，夜裡亮著火', '北原古道盡頭那座關，荒了不曉得幾百年。這個月放羊的天天看見城樓上有火，他想去借個火煮茶，就趕著羊走過去。｜火底下站著一個人，手裡的兵器比人還高，喊了一聲「來者何人」。他沒答，羊先跑了。他追了三里地，才追上最後一隻。茶也沒煮成。'],
        S: [[ROAD240, '古關晚上有火，我寧可多走一天。'], '那一聲「來者何人」，我隔著山都聽見了。'],
        D: [['他問來者何人，你怎麼答？', '哪裡還答得出來，包袱都丟在那裡了。']],
        N: [['kid', 'soldier', ['守城的晚上都不用睡覺嗎？', '輪班睡。那座關早就沒有人守了。']]],
        A: { shenyan: ['古關那邊鬧成這樣，衙門不管嗎？', '管不到那麼遠。別去。'] } },
      { r: ['過古關的人，刀都被打落了', '有個走北線的鏢師，一行八個人過古關。城樓上跳下來一個影子，喊「來戰」，戟一橫，八把刀全掉在地上。八個人連皮都沒破。｜影子沒再動手，站在那裡等他們撿刀。沒有人敢撿。等了一盞茶，它自己走回關裡去了。那鏢師昨天來退鏢銀，刀還丟在古關前面。'],
        S: [[['escort', 'wanderer'], '它站在那裡等我撿刀，我哪裡敢撿。'], '八把刀現在還在古關前面，沒人去拿。'],
        D: [['八個人打不過一個？', '還沒打，刀就不在手上了。']],
        N: [['wanderer', 'escort', ['它使的什麼兵器？', '一桿戟。再多我就不曉得了，那時候都低著頭。']]],
        A: { tie: ['這把刀缺了這麼大一塊，還能補嗎？', '補得起來！誰砍的？這一下好重喔！'] } },
      { r: ['古關夜裡擂鼓，馬賊都搬走了', '北邊那窩馬賊上個月搬家了，寨子都不要了。他們帶頭的在酒館喝多了講的，說古關夜夜擂鼓，幾百個人一起喊，弟兄們沒一個睡得著。｜他派了兩個人去看。空地上沒人，全是馬蹄印，一排一排的，踩平了，隔天早上又是新的。那兩個人回來，當天就收拾行李。'],
        S: ['馬賊都搬了，那條路誰還敢走。', [['soldier'], '那些蹄印我去看過，我們操練都排不了那麼齊。']],
        D: [['馬賊走了，北邊總算能走了吧。', '馬賊是讓什麼嚇走的，你想想。']],
        N: [['merchant', 'escort', ['北線那批貨，我加兩成。', '加五成也不走。換個人問吧。']]],
        A: { moyu: ['你膽子大，敢不敢去古關看看？', '……有鼓聲，不去。'] } },
    ],
    calm: { S: ['北原古道晚上沒聲音了，跑商的又走起來了。', [ROAD240, '我從古關走過來的，一個人都沒碰見。']],
      D: [['古關前面那塊空地呢？', '長草了，放羊的說草不錯。']] } },

  { id: 'guiao', place: '東海', area: 'guixu', when: NG240, at: [SD(4, 5), SD(5, 7), SD(6, 6)],
    th: () => Story.f('svFour') && '（海底下也有東西醒了。仙脈到底通到多遠的地方去？）',
    st: [
      { r: ['東海退了潮，水沒有再漲回來', '東海邊有個漁村，那天退潮退得特別遠，遠到看不見水。等了兩個時辰還不漲，全村人提著桶子下去撿魚，連祠堂的香爐都搬去裝了。｜有個老人家坐在堤上不肯下去，忽然站起來罵人，叫大家滾上來。最後一個剛爬上堤，水就回來了。桶子、香爐，都沒有了。'],
        S: ['海水退到看不見，滿地都是魚在跳。', [ROAD240, '東海的潮水現在不照時辰走，船都不敢靠岸。']],
        D: [['你撿的那桶魚呢？', '跑都來不及，誰還管魚。']],
        A: { hailao: ['船老大，潮水退了不漲，是什麼道理？', '沒有道理！碰到這種事，先往高的地方跑！'] } },
      { r: ['半夜一個大浪，把船送上屋頂', '東海邊那個漁村，前天夜裡沒風沒雨，海水自己抬起來，淹到祠堂的屋簷，又退下去，從頭到尾不到一盞茶。｜早上大家出來一看，有條船端端正正擱在祠堂的屋頂上，船上的碗都沒破。船主天天爬梯子上去擦船。問他擦什麼，他說總有一天要下水的。'],
        S: ['那條船還在祠堂屋頂上，沒人想得出辦法。', '那天晚上連風都沒有，海自己抬上來的。'],
        D: [['那條船要怎麼弄下來？', '有人說拆屋頂，祠堂的人不肯。']],
        N: [['kid', 'traveler', ['船在屋頂上，人要怎麼上去？', '爬梯子。我爬過，上面風很大。']]],
        A: { qiushui: ['河水這幾天怎麼忽高忽低？', '……東邊的水在動。夜裡別待在河邊。'] } },
      { r: ['海上有座小島，自己會走', '有個討海的，在東海碰見一座沒見過的小島，上面長滿藤壺。他把船綁好，上去生火煮魚，想著吃飽再走。｜魚還沒熟，腳底下抖了一下，整座島往東邊走了。他跳回船上拿刀砍繩子，砍了三刀才斷。鍋子、魚、一件晾著的衣服，全讓島帶走了。'],
        S: ['那座島前天在南邊，昨天有人在東邊看見。', '他上了岸，看到石頭都要先踩兩下。'],
        D: [['島還會走路？', '他人就站在上面，腳底下都在動，假得了嗎。']],
        N: [['scholar', 'traveler', ['那座島在哪個方位？我記下來。', '記了也沒用，明天又不在那裡了。']]],
        A: { hailao: ['船老大，靠島要注意什麼？', '上去先拿槳敲兩下！會動的就快走！'] } },
    ],
    calm: { S: ['東海的潮水又準了，漲退都照時辰。', '祠堂屋頂上那條船弄下來了，動了三十個人。'],
      D: [['怎麼還不出海？', '少一口鍋。買了鍋就去。']] } },

  { id: 'qianhui', place: '鎮上', area: 'jing', when: NG240, at: [SD(3, 2), SD(4, 4), SD(5, 9)],
    th: () => Secrets.heard('r_jing') && '（白衣客說過，{她|他}是一面碎掉的鏡子，另一半掉進了鏡淵。鎮上的鏡子鬧成這樣，是從那裡來的？）',
    st: [
      { r: ['鏡子裡的人，慢了一步', '東街賣胭脂的姑娘，今天一個早上沒開門。她說梳頭的時候，梳子都放下了，鏡子裡那個人還在梳。她往後退，那個人把最後一下梳完，才跟著往後退。｜她把鏡子拿布包了，塞到床底下，夜裡床底下有人嘆了一口氣。她抱著被子到隔壁睡了一晚，今天正在打聽，哪裡有收舊鏡子的。'],
        S: [[['lady'], '我今天沒照鏡子，頭髮沒歪吧？'], '（低頭看碗裡的湯，左右晃了晃腦袋）'],
        D: [['你臉上沾了墨。', '哪裡？我三天沒敢照鏡子了。']],
        N: [['lady', 'taoist', ['道長，鏡子要怎麼收才安穩？', '拿布包好，鏡面朝下。夜裡聽見什麼都別理。']]],
        A: { ruyan: ['鏡子那件事，你怎麼不編進書裡？', '編過一段。說完以後，我自己不敢回房梳頭。'] } },
      { r: ['有人對著水缸坐了一整天', '西街補鍋的老吳，前天對著自家水缸坐了一整天，飯送到手邊也不吃。他媳婦拉他，他說缸裡那個自己，當年沒把鋪子賣掉，現在雇了三個夥計，還換了新招牌。｜他媳婦拿瓢子舀水，一瓢一瓢潑到院子裡，舀到見底。老吳站起來，坐到門檻上哭。哭完去補鍋，補到半夜。'],
        S: ['老吳又去井邊了，他媳婦在後頭跟著。', [TOWN240, '我家的水缸都拿木板蓋上了。']],
        D: [['當年那塊地要是沒賣……', '麵都坨了，快吃。']],
        N: [['elder', 'scholar', ['你年紀輕輕，有什麼好後悔的？', '去年那場考試，最後一題我其實會寫。']]],
        A: { sunpo: ['婆婆，您有沒有想重來一次的事？', '有，多著呢。來，先把茶喝了。'] } },
      { r: ['同一句話，他說了一整個下午', '當鋪門口有面大鏡子，昨天有個賣布的站在前面，說「不對，重來」，往後退三步，再走上前。說完又退。布擔子就擱在路中間。｜先是有人笑，後來沒人笑了。走到天黑，鞋底都磨穿了。當鋪的掌櫃自己出來把鏡子砸了，他才停下來，問旁邊的人今天初幾了。'],
        S: ['鏡子砸了，碎片裡那個人還在走。', [TOWN240, '現在整條街的鏡子都蒙著布。']],
        D: [['那個賣布的後來怎麼樣？', '在家躺著，腳底全是水泡。']],
        N: [['merchant', 'lady', ['這面鏡子半價，要不要？', '白送我也不要。這陣子誰還買鏡子。']]],
        A: { huiming: ['大師，後悔的事放不下，怎麼辦？', '貧僧也有放不下的。施主先坐，吃完這碗再說。'] } },
    ],
    calm: { S: [[TOWN240, '街上的鏡子都把布掀開了。'], '老吳在那口水缸裡養了兩尾魚。'],
      D: [['你敢照鏡子了？', '照了。這一個月瘦了不少。']] } },

  { id: 'yandemon', place: '雲霧嶺和孤峰', area: 'sword', at: [2], rel: true, when: () => !!G.companions.yan && Hearts.st('yan').start != null,
    st: [
      { r: ['孤峰上，也有一個白頭髮的', '採藥的昨天傍晚在孤峰崖邊，看見你們店裡那位白頭髮的在使劍。他說那不像在練，一劍一劍都是往死裡刺，崖邊的石頭削掉了一角。他沒敢打招呼。｜下山走到你們店裡喝茶，端茶出來的就是那一位，袖口沾著醬油，還問他要不要添水。他想到現在也沒想通，誰下山能走得那麼快。'],
        S: ['孤峰上有個白頭髮的，跟這裡端茶的一模一樣。'],
        D: [['你去問問他，昨天是不是上山了。', '我不去，你坐得比較近。']],
        A: { yan: ['昨天傍晚，孤峰上練劍的是不是您？', '……不是。昨天傍晚，我在洗碗。'] } },
    ],
    calm: { S: ['採藥的說，孤峰崖邊那個人不在了。'] } },

  // 三周目起，祕境更深的地方。上面那一位倒下、安靜了幾天以後才開始（under），每一位只有一則
  { id: 'emberwyrm', place: '後山', area: 'quarry', under: 'lavagolem',
    st: [
      { r: ['後山的井水，燙得可以泡茶', '後山是不震了，可是山腳下那幾口井，打上來的水都燙手。賣茶的大嬸連柴都省了，直接拿井水泡茶，茶錢也沒見她少收。｜她跟我說，夜裡手按在井邊的石頭上，底下有東西在跳，人喘兩口氣，它才跳一下。她現在白天賣茶，天黑就回娘家睡。'],
        S: ['後山的井水打上來就是燙的，茶葉一丟就開。', '手按在井邊，摸得到底下在跳。'],
        D: [['你的腳怎麼又紅又腫？', '後山打的水，沒試冷熱就踩進去了。']],
        A: { baizhi: ['後山的熱水，拿來泡腰好不好？', '太燙，會傷皮。打上來先放半個時辰。'] } },
    ],
    calm: { S: ['後山的井水涼了，賣茶的大嬸又得買柴。'] } },

  { id: 'ferrylord', place: '荒山', area: 'tomb', under: 'zombieking',
    st: [
      { r: ['荒山上有人搖船，那裡沒有河', '荒山的綠火滅了，又換別的。夜裡聽得到搖船的聲音，咿呀，咿呀，就在腳底下。那座山上連條水溝都沒有。｜有個貨郎趕夜路，旁邊有人問他：「客官，要過河麼？」口氣客氣得很。他說不用，多謝。回到家一摸口袋，少了一枚銅錢。他數了三遍，就是少一枚。'],
        S: ['荒山底下搖了一夜的船，我在山腳都聽見。', '他問得客客氣氣的，我反倒走不動路。'],
        D: [['你在口袋裡放一堆零錢做什麼？', '走荒山用的。聽說它一次只拿一枚。']],
        A: { xuan: ['夜裡有人請我坐船，能不能坐？', '不能！那裡沒有河，貧道也不曉得船往哪裡開！'] } },
    ],
    calm: { S: ['那個貨郎口袋裡多了一枚銅錢，舊得看不出年號。'] } },

  { id: 'frostfox', place: '鎮北的林子', area: 'fox', under: 'blackfox',
    st: [
      { r: ['林子裡下雪，外頭地上是乾的', '鎮北的林子在下雪，積到膝蓋。一步走出來，外頭的地是乾的，鞋上的雪還沒化呢。｜砍柴的說最裡頭有棵結冰的大樹，樹幹上有張女人的臉，閉著眼。他轉身就走，柴刀掉了也沒撿。走出十幾步回頭看，那張臉的眼睛睜開了。'],
        S: ['林子裡的雪，帶出來走兩步就化了。', '那棵樹的眼睛，聽說已經睜開了。'],
        D: [['你拎個空籃子做什麼？', '進林子裝了一籃雪，出來就剩水了。']],
        A: { jiu: ['林子裡那棵冰樹，是什麼來頭？', '年紀比奴家大得多。客官別去碰她。'] } },
    ],
    calm: { S: ['鎮北的雪化了，林子裡草都冒出來了。'] } },

  { id: 'tianshu', place: '後山地底', area: 'mech', under: 'colossus',
    st: [
      { r: ['井裡每晚說一句「今日無客」', '種茶那戶人家，地底下又響了。這回是成千上萬個一起響，碗擺在桌上自己會走，牙齒都跟著發麻。｜到了三更，所有的聲音一起停住。井底有人說話，平平的，一個字一個字：「主人尚未歸來。今日，無客。」說完又一起響起來。他們家現在都趕在三更以前睡，睡不著的拿棉花塞耳朵。'],
        S: ['三更一到，井裡就報一次「今日，無客」。', [TOWN240, '我家的磨昨晚自己轉了三圈，沒人推。']],
        D: [['井裡到底是誰在說話？', '聽說底下那座地宮，是三百年前蓋的。', '三百年，還能是人嗎。']],
        A: { xiefu: ['井底那個聲音，您聽得懂嗎？', '聽得懂。它在報告，今日，無客。'] } },
    ],
    calm: { S: ['井裡昨晚沒出聲。我三更還是醒了。'] } },

  { id: 'skyblade', place: '雲霧嶺和孤峰', area: 'sword', under: 'swordsoul',
    st: [
      { r: ['斷掉的刀，全都指著孤峰', '隔壁鎮的打鐵鋪收了一堆斷刀斷劍，堆在後頭等著回爐。這幾天早上去看，刀尖全朝一邊，對著孤峰。鐵匠以為是徒弟鬧著玩，罵了一頓，把刀翻回來。｜隔天又轉過去了。前天夜裡，最上面那半截劍自己飛走，窗紙上留了一道縫，又細又直。鐵匠今天給徒弟多發了五十文。'],
        S: [[TOWN240, '我家那把斷掉的菜刀，怎麼擺都朝著孤峰轉。'], [['wanderer'], '我包袱裡那半截劍，昨晚不見了。']],
        D: [['你的劍呢？', '斷在包袱裡，今早起來只剩劍鞘。']],
        A: { tie: ['斷掉的劍，你們收不收？', '收！可是要綁好，昨天跑掉了兩把！'] } },
    ],
    calm: { S: ['打鐵鋪那堆斷刀，這兩天都沒再轉了。'] } },

  { id: 'meteorhound', place: '夜裡的天上', area: 'star', under: 'skywolf',
    st: [
      { r: ['掉下來的星星，半路就不見了', '守瓜田的老伯說，星星又開始掉，可是沒有一顆掉到地上。掉到一半，亮光忽然就沒了，跟蠟燭讓人捏掉一樣。｜他叫我看天河，靠東那一頭黑了一塊，邊上缺一口，缺一口的。他家養過狗，餅擱在桌上忘了收，早上起來就是那個樣子。'],
        S: ['天河東邊黑了一塊，邊上都是缺口。', '昨晚那顆掉到一半就沒了，我一直盯著的。'],
        D: [['又沒掉下來？', '沒有。一到半空就黑了。']],
        A: { yaoguang: ['天上的星星，是不是變少了？', '少了。昨天少三顆，今天又少四顆。'] } },
    ],
    calm: { S: ['昨晚有一顆星星落地了，就在瓜田邊上。'] } },

  { id: 'wargeneral', place: '北原古道', area: 'hulao', under: 'halberdsoul',
    st: [
      { r: ['北邊的鼓，敲了一整夜沒有停', '古關才靜了幾天，再往北又有人擂鼓。三更開始，敲到天亮，中間沒歇過。北原那幾戶人家，白天都在補覺。｜放羊的更慘。他那群羊一聽見鼓，自己排成三排往北走。他站在前頭攔，羊從他兩邊繞過去，過去了又排好。他只好跟著走，走到天亮鼓停了，再一隻一隻趕回來。'],
        S: [[['soldier'], '那是衝鋒的鼓。敲一整夜，人都累死了。'], '我走在路上，腳都跟著那個鼓走。'],
        D: [['你的羊怎麼瘦成這樣？', '夜夜往北走，天亮才肯回頭。']],
        A: { lubu: ['北邊夜裡擂的，是什麼鼓？', '衝鋒的鼓！聽得吾手癢，昨晚起來耍了半個時辰的戟！'] } },
    ],
    calm: { S: ['北邊昨晚敲了一聲鑼，鼓就停了。'] } },

  { id: 'luanbird', place: '東海', area: 'xia', under: 'xiadragon',
    st: [
      { r: ['昨天的黃昏，來了兩次', '東海那邊天色亂了。中午好好的，忽然就是黃昏，鳥都回窩了，家家戶戶點燈做飯。飯還沒熟，天又亮了，日頭還在頭頂上。｜我在那裡住了三天，不曉得自己吃的是午飯還是晚飯。村裡的公雞一天叫五回，叫到沒聲音。有個孩子說天黑以前，有隻大鳥從雲上過去，尾巴拖著火。'],
        S: [[ROAD240, '東海那邊昨天黃昏來了兩次，燈油都不夠用。'], '那裡的雞一天叫五回，誰曉得幾時該起床。'],
        D: [['你們那邊現在怎麼開店？', '天黑就收，天亮再擺。昨天擺了三回。']],
        A: { hailao: ['天色這樣變，船上怎麼算時辰？', '看肚子！老子的肚子比日頭準！'] } },
    ],
    calm: { S: ['東海那邊，一天又只黑一次了。'] } },

  { id: 'deepwhale', place: '東海', area: 'guixu', under: 'guiao',
    st: [
      { r: ['海底下有人在唱歌', '東海的漁夫夜裡把耳朵貼在船底，聽得到有人唱歌，低低的，一句要唱一炷香。一船人本來輪著守夜，聽著聽著全睡過去了。｜醒來天都亮了，船沒動，海倒是矮了一截。碼頭的石階多露出三級，上頭爬滿了沒見過的貝殼。膽子大的撿回去煮，說鮮得很。'],
        S: ['海底下那個歌，一句能唱一炷香。', '碼頭石階多出三級，海真的矮了。'],
        D: [['你們船上不是有人守夜？', '有。那個歌一唱，守夜的也睡了。']],
        A: { haire: ['海底下是誰在唱歌？', '住在最底下的那一隻。以前很少唱，最近太勤了。'] } },
    ],
    calm: { S: ['海水漲回來了，石階又只看得到原來那幾級。'] } },

  { id: 'wuxiang', place: '鎮上', area: 'jing', under: 'qianhui',
    st: [
      { r: ['鏡子裡那張臉，不是自己的', '鎮上的鏡子又不對了，這回照出來的不是自己。染布的大嬸早上洗臉，盆裡是她過世的姊姊，朝她笑。｜她沒喊，也沒把水倒掉，蹲在那裡跟盆子說話，說家裡的事，說了半個時辰。說完再低頭看，盆裡那張臉還在，眼睛、嘴巴都沒有了。那個盆子她現在拿來醃菜，蓋得緊緊的。'],
        S: ['我早上照鏡子，裡頭是我隔壁鄰居。', '鏡子裡那個沒有臉，還朝我點頭。'],
        D: [['你今天照鏡子了沒有？', '照了，不是我。我就沒敢再看。']],
        A: { mohui: ['天天擦鏡子，您不怕照出別人來？', '照出來過。看見沒有臉的，別跟它說話。'] } },
    ],
    calm: { S: ['鏡子裡總算又是我自己了。'] } },

  { id: 'bellsoul', place: '雲上', area: 'yunque', at: [SD(4, 1)], when: () => Omen240.cyc() >= 3, thk: 'deep',
    st: [
      { r: ['大晴天，雲上打了一整夜的雷', '好幾天沒下一滴雨，雲上倒是夜夜打雷。賣傘的聽見雷聲，借錢進了五十把傘，到今天一把沒賣掉，正在問人要不要拿傘抵酒錢。｜有個走山路的道士跟我說，那個雷有輕有重，咚，咚咚，一個晚上都是同一個調子。天上打雷哪有調子，他說那是鼓。'],
        S: ['打了三天的雷，我晾在外頭的衣服都乾了。', [['merchant'], '進了五十把傘，一把都沒賣出去。']],
        D: [['又打雷了，收衣服去。', '別收了，這個雷不下雨的。']],
        A: { aishan: ['沙漠也會這樣乾打雷嗎？', '會！一年一兩回。像這樣夜夜打的，我沒聽過！'] } },
    ],
    calm: { S: ['昨晚沒打雷。那五十把傘，還剩四十九把。'] } },

  // 逃出去的三位砂衛（最終主線）：碎裂迴廊裡那個聲音說過侍神都跑了以後才開始，一位找回來再換下一位。寫在牠們躲的地方，讓玩家自己猜是哪一層
  { id: 'shazuo', place: '後山', main: true, at: [0], rel: true, when: SAND240('shazuo'), over: () => Final.key('k1'),
    th: () => '（昨天的東西，今天又回來了……是「昨日」。它就躲在那附近。）',
    st: [
      { r: ['掉進岩漿的鎬子，木柄又長回來', '後山那個老礦工又下了一趟坑。最底下那條岩漿河旁邊，熱得站不住人，他鎬子沒拿穩，木柄掉進去，一下就燒沒了。｜他拎著剩下的鐵頭往回走，手上忽然一沉，木柄又在了，連他去年刻的那道記號都在。他坐下來歇歇，剛才吃掉的半個饅頭，也好好地躺在飯包裡。他沒敢再吃第二次。'],
        S: ['老礦工的鎬柄燒沒了，走幾步又長回來。', [['farmer'], '後山腳下那塊田，昨天翻好的，今天又沒翻過。']],
        D: [['你昨天不是把那捆柴燒了？', '燒了。今天早上又在灶邊，一根都沒少。']],
        A: { lian: ['後山買的雞蛋，怎麼數都是十個？', '阿蓮也覺得怪。昨天打了三個，今天又是十個。'] } },
    ],
    calm: { S: ['後山那塊田，昨天翻過，今天總算還是翻過的。'] } },

  { id: 'shaci', place: '鎮上', main: true, at: [0], rel: true, when: SAND240('shaci'), over: () => Final.key('k2'),
    th: () => '（雨停在半空，是「此刻」。可是它在鏡子裡面，人要怎麼進去？）',
    st: [
      { r: ['鏡子裡有座倒過來的鎮，雨停在半空', '剃頭的昨天給人刮臉，刮到一半不動了，盯著鏡子看。鏡子裡不是他的鋪子，是一條街，屋頂朝下，路在上頭。街上在下雨，雨點一顆一顆停在半空。｜屋簷邊有隻麻雀張著翅膀，沒有飛走，也沒有掉下來。他看了一頓飯的工夫，那隻麻雀動都沒動。客人臉上的皂沫都乾了。'],
        S: ['剃頭鋪那面鏡子裡在下雨，就是落不下來。', '（筷子停在嘴邊，過了幾息才放下）'],
        D: [['你剛才怎麼不說話？', '我說到一半，你就不動了。']],
        A: { qing: ['剃頭鋪那面鏡子，你去看了沒有？', '看了！那條街跟我們鎮上一模一樣，整個倒過來！'] } },
    ],
    calm: { S: ['剃頭鋪的鏡子裡雨停了，又照得見人了。'] } },

  { id: 'shalai', place: '鎮北的林子', main: true, at: [0], rel: true, when: SAND240('shalai'), over: () => Final.key('k3'),
    th: () => '（什麼事都推到明天……這是「來日」，三個裡頭的最後一個了。）',
    st: [
      { r: ['林子裡堆了一座砂丘，祭壇都埋了', '去鎮北林子採藥的人回來，鞋裡倒出半碗砂。他說最裡頭那座老祭壇快看不見了，本來一級一級的石階，現在是一座砂丘，神木只露出半截，紅繩都垂在砂上。｜他想回來叫人去挖，走到林子口，又覺得明天再說吧。說到這裡，他自己愣住了。他昨天也是這麼想的，前天也是。'],
        S: ['鎮北林子吹出來的風裡都是砂，掃也掃不完。', '修橋的昨天說明天來，今天又說明天。'],
        D: [['你什麼時候去提親？', '明天。', '你昨天也說明天。', '……是啊，我怎麼又說明天。']],
        A: { sunpo: ['婆婆，門口那堆砂不掃嗎？', '等一下就掃。……咦，婆婆早上是不是也這麼說？'] } },
    ],
    calm: { S: ['鎮口的橋修好了，修橋的自己也鬆了一口氣。'] } },

  { id: 'sisui', place: '鎮上', area: 'jie', at: [24], rel: true, when: () => Final.open() && !(G.final.fake > 0), over: () => Story.boss('sisui') || !!(G.final && G.final.fakeNow === 'sisui'), thk: 'fin', th: FIN240,
    st: [
      { r: ['打更的旁邊，有人說「準時」', '打更的老郭跟我坐同一桌，酒還沒喝，手先抖。他說這陣子敲完三更，旁邊都有人低聲說一句「準時」。提燈去照，只照到地上一小撮砂。｜前天他鬧肚子，晚敲了半刻。那個聲音沒說話，他聽見紙翻過去一頁，有人拿筆記了一筆。他現在天一黑就去更樓坐著，茅房也不敢上。'],
        S: ['昨晚三更，我聽見有人在翻紙。', '三更一到，整條街的狗都不叫了。'],
        D: [['老郭這麼早就走了？', '他說要先去更樓等著，怕又遲了。']],
        A: { zhongwan: ['夜裡那個說「準時」的，您聽過嗎？', '聽過。……它會記下來。叫老郭別再遲了。'] } },
    ],
    calm: { S: ['老郭昨晚遲了一刻，沒人吭聲。他今天才敢喝酒。'] } },

  { id: 'shisuilong', place: '鎮上', area: 'jie', at: [5], rel: true, when: () => V52Boss.dragonOn(), thk: 'fin', th: () => '（日子整天整天地不見……是沙漏那邊的東西吃掉的？）',
    st: [
      { r: ['整條街的人，都不記得前天', '西街幾家鋪子湊在一起對帳，對到前天，全停了。賣米的問賣油的前天做了什麼，賣油的也問他。帳本上前天那一頁，紙還在，字沒了。｜有個孩子在旁邊哭，說前天他生日。他娘說哪有，還沒到呢。孩子手裡抓著半個紅蛋殼，他娘拿過去看了看，沒再說話。'],
        S: ['我前天……前天我做什麼去了？', [['merchant'], '帳本上前天那一頁，白紙一張。']],
        D: [['前天的飯錢你還沒給我。', '前天我來過嗎？', '我也想不起來了，算了。']],
        A: { mo: ['您記性好，前天的事還記得嗎？', '在下每天都寫日記。前天那一頁，是空的。'] } },
    ],
    calm: { S: [[['kid'], '娘想起來了！她要補我一顆紅蛋！'], '前天的事，早上洗臉的時候全想起來了。'] } },

  // 上了年紀的人想起二十年前：兩個地方以上都不平靜的時候才說
  { id: 'old', place: '鎮上', at: [SD(3, 10)], ok: () => Omen240.busy() >= 2,
    st: [
      { r: ['二十年前也這樣鬧過一回', '鎮上有幾個老人家，這兩天坐在井邊，棋盤擺著也不下。我問他們看什麼，他們說二十年前就是這麼鬧起來的。先是後山夜裡響，再來荒山不太平，後來鎮北的林子也沒人敢走。｜鬧到臘月，鎮上一口氣病倒了好多人，連井裡的水都變了味。再問下去，他們就說起別的事了。'],
        S: [[['elder'], '二十年前也鬧過一回。那年臘月……吃飯，吃飯。'], [['yao'], '山上幾家鄰居都搬了。我是說，老鄉。'], [['immortal'], '地氣跳得厲害。上一回這樣，是二十年前。'], [['soldier'], '上頭叫我們夜裡多巡一趟，沒說巡什麼。']],
        D: [[TOWN240, '你爺爺說的二十年前那一回，後來呢？', '他講到臘月，就不肯往下講了。']],
        A: { player: ['掌櫃的，最近外頭是不是不太平？', '有一點。您回去的時候，走大路。'] } },
    ] },
];
// 深處的那幾位：上面那一位倒下、平息的話說完以後才開始
for (const o of OMEN240) if (o.under) Object.assign(o, { at: [0], rel: true, thk: 'deep', th: () => '（上面那一個已經倒下了……底下還有別的東西？）', when: () => { const d = G.omen240.down[o.under]; return Omen240.cyc() >= 3 && d != null && G.day - d > Omen240.K.calm; } });
for (const o of OMEN240) o.st.forEach((s, i) => { MAP_RUMORS[`r240_${o.id}${i + 1}`] = { month: 1, src: [], omen: o.id, brief: s.r[0], full: s.r[1], text: s.r[1].replace('｜', '') }; });
const Omen240 = {
  // 泡泡：daily 一天幾次、gap 同一段隔幾天、rest 同一個地方隔幾天、calm 平息的話說幾天、fresh 剛開始的幾天比較常說、dull 沒有新鮮事的時候多大的機會說
  // 夜裡：w 交談的比重、more 等著要說的超過兩則的時候（less 閒聊因此少多少）、night 兩則之間隔幾天
  K: { daily: 2, gap: 25, rest: 4, calm: 8, fresh: 6, dull: 0.5, w: 1.5, more: 2.5, less: 0.6, night: 3 },
  OPEN: ['對了，掌櫃的，你有沒有聽過這件事？', '掌櫃的，忙完了沒有？坐一下，我跟你說件事。', '有件事，我昨天就想跟你說了。', '今天在鎮上，我聽人說了一件事。', '掌櫃的，你晚上是不是常出門？那你得聽聽這個。'],
  SKIP: ['kid', 'immortal', 'yao', 'critic'],
  cyc() { return Heaven.n(); },
  // down：頭目哪一天倒下（-99＝開始記之前就倒了，不說平息的話）｜from：有條件的（when）從哪一天開始算｜said：哪一段哪一天說過｜who：哪一位哪一天有人說過｜n：[哪一天, 說了幾次]｜last：上一則傳聞是哪一天聽的｜th：少掌櫃想過的
  s() {
    const s = G.omen240 || (G.omen240 = { down: {}, said: {}, n: [-1, 0], last: -9, th: {}, on: 0 });
    s.from = s.from || {}; s.who = s.who || {};
    for (const o of OMEN240) {
      if (s.down[o.id] == null && Omen240.over(o.id)) s.down[o.id] = s.on ? G.day : -99;
      if (o.when && s.from[o.id] == null && o.when()) s.from[o.id] = G.day;
    }
    s.on = 1;
    return s;
  },
  over(id) { const o = OMEN240.find((x) => x.id === id); return id !== 'old' && (o.over ? !!o.over() : Story.boss(id)); },
  // 第 i 階段從哪一天起；rel 的那幾位，at 寫的是條件（when）成立以後第幾天
  at(o, i) { return o.at[i] + (o.rel ? G.omen240.from[o.id] || 0 : 0); },
  // 現在到第幾階段（0 起算）；還沒開始、已經倒下、過了臘月初八都是 -1
  stage(o) {
    if (G.day >= SAGA_FINALE || Omen240.over(o.id) || (o.ok && !o.ok()) || (o.when && (!o.when() || G.omen240.from[o.id] == null))) return -1;
    let n = -1;
    o.at.forEach((d, i) => { if (G.day >= Omen240.at(o, i)) n = i; });
    return n;
  },
  busy() { return OMEN240.filter((o) => o.id !== 'old' && Omen240.stage(o) >= 0).length; },
  // 現在說得出口、還沒聽過的那幾則：主線在找的砂衛最前面，再來是這一輪一則都還沒聽過的頭目，再來照先開始的先說（深處那幾位往後排 20 天，三周目起一堆同時開始，才不會把四、五月才開始的巨像、戰魂擠掉）
  wait() {
    Omen240.s();
    const L = OMEN240.map((o) => ({ o, i: Omen240.stage(o) })).filter((x) => x.i >= 0 && !Secrets.heard(`r240_${x.o.id}${x.i + 1}`));
    const at = (x) => Omen240.at(x.o, x.i) + (x.o.under ? 20 : 0);
    const old = (x) => (x.o.st.some((y, i) => Secrets.heard(`r240_${x.o.id}${i + 1}`)) ? 1 : 0);
    return L.sort((a, b) => (b.o.main ? 1 : 0) - (a.o.main ? 1 : 0) || old(a) - old(b) || at(a) - at(b));
  },
  // 今晚住客會說的那一則
  next() {
    const s = Omen240.s(); if (!Story.unlocked('explore')) return null;   // 外出頁還沒開（鐵山還沒來），聽到了也沒有地方記
    const L = Omen240.wait();
    return L.length && (L[0].o.main || G.day - s.last >= Omen240.K.night) ? { o: L[0].o, k: `r240_${L[0].o.id}${L[0].i + 1}`, say: L[0].o.st[L[0].i].r[1].split('｜'), n: L.length } : null;
  },
  // 夜裡交談的比重：等著要說的多，機會才大一點（三周目起同時有好幾個地方）
  odds() { const x = Omen240.next(); return x ? (x.o.main || x.n > 2 ? Omen240.K.more : Omen240.K.w) : 0; },
  // 聽到一則：回傳那段話，記進外出頁
  hear() {
    const x = Omen240.next(); if (!x) return null;
    const text = Secrets.hear(x.k); if (!text) return null;
    G.omen240.last = G.day;
    return { o: x.o, text, say: x.say };
  },
  // 夜裡的整段對話（state.js 的 lodgerTalk）
  tell(sp) {
    const x = Omen240.hear(); if (!x) return null;
    const L = [[sp, U.pick(Omen240.OPEN)], ...x.say.map((t) => [sp, t])], s = G.omen240, id = x.o.thk || x.o.id, t = !s.th[id] && x.o.th && x.o.th();
    if (t) { s.th[id] = 1; L.push(['player', t]); }
    L.push(['narr', '（傳聞已記在「外出」頁）']);
    return L;
  },
  // 這一桌現在說得出口的：[[哪一段, 怎麼說, 哪一位, 是不是新鮮事], 比重]
  pool(sim, p) {
    const s = Omen240.s(), K = Omen240.K, out = [], Q = Talk230.side(sim, p), C = Talk230.crew(sim, p);
    const can = (only) => (only ? only.includes(p.type) : !Omen240.SKIP.includes(p.type));
    for (const o of OMEN240) {
      const i = Omen240.stage(o), d = s.down[o.id], calm = i < 0 && o.calm && d != null && G.day - d <= K.calm && G.day < SAGA_FINALE;
      const B = i >= 0 ? o.st[i] : calm ? o.calm : null;
      if (!B || G.day - s.who[o.id] < K.rest) continue;
      const hot = calm || G.day - Omen240.at(o, i) <= K.fresh, w = hot ? 3 : 1, n0 = out.length;
      const add = (key, k, fn) => { const id = `${o.id}${calm ? 'c' : i}${key}`; if (!(G.day - s.said[id] < K.gap)) out.push([[id, fn, o.id, hot], k * w]); };
      (B.S || []).forEach((x, n) => { const a = Array.isArray(x); if (can(a && x[0])) add('S' + n, 1, () => { sim.speak(U.pick(p.members), [a ? x[1] : x], { pri: 0 }); return true; }); });
      if (p.members.length > 1) (B.D || []).forEach((x, n) => {
        const a = Array.isArray(x[0]);
        if (can(a && x[0])) add('D' + n, 1.4, () => { const m = U.pick(p.members); return Talk230.play(sim, p, a ? x.slice(1) : x, m, U.pick(p.members.filter((y) => y !== m))); });
      });
      (B.N || []).forEach((x, n) => {
        if (x[0] ? x[0] !== p.type : Omen240.SKIP.includes(p.type)) return;
        const q = Q.find((y) => (x[1] ? y.type === x[1] : !Omen240.SKIP.includes(y.type)));   // Q 照遠近排好了，挑最近的
        if (q) add('N' + n, 1.4, () => Talk230.play(sim, p, x[2], U.pick(p.members), U.pick(q.members), q));
      });
      for (const w1 of C) if (B.A && B.A[w1.id] && !Omen240.SKIP.includes(p.type)) add('A' + w1.id, 1.4, () => Talk230.play(sim, p, B.A[w1.id], U.pick(p.members), w1));
      for (let j = n0, m = out.length - n0; j < out.length; j++) out[j][1] /= m;   // 句子多的那一位不會比較常說到
    }
    return out;
  },
  talk(sim, p) {
    const s = Omen240.s(), K = Omen240.K;
    if (s.n[0] !== G.day) { s.n = [G.day, 0]; for (const k in s.said) if (G.day - s.said[k] >= K.gap) delete s.said[k]; }
    if (s.n[1] >= K.daily) return false;
    const L = Omen240.pool(sim, p);
    if (!L.length || (!L.some((x) => x[0][3]) && Math.random() > K.dull)) return false;
    const [id, fn, who] = U.weighted(L);
    if (!fn()) return false;
    s.said[id] = G.day; s.who[who] = G.day; s.n[1]++;
    return true;
  },
};
if (typeof window !== 'undefined') window.Omen240 = Omen240;

;
// ===== [v245dish] 菜餚整理成 180 道，分成販賣用和比賽用 =====
// 用途：新增 22 道菜（`DISH245.ROWS`）；`Dish245.use(id)` 說這道菜是 'sell' 販賣用還是 'duel' 比賽用。畫面上不標（作者 2027-01-01「比賽用的標示不需要」）
//  ・怎麼分：用到市場每天買不到的東西（藥材、蜂蜜、仙材、祕境裡的稀有食材）就是比賽用，全部都是市場買得到的就是販賣用。
//    所以新增或改菜的時候不用另外寫，改了食材，用途自己會跟著變
//  ・一星到五星，兩種都有。販賣用的材料便宜、售價實惠；比賽用的材料難找，賣得也貴
//  ・同時把八道做起來很講究的三星菜升成四星（獅子頭、大煮乾絲、水晶蝦餃、叫化雞、雲澤醋魚、醉墨燜肉、百花豆腐、脆皮燒鴨，寫在 data.js），
//    幾道材料比售價還貴的比賽菜調高售價（summit.js、abyss.js、battle-09.js）
//  ・主題食材和忌口撞在一起的時候要有別的路走：羊肉幾乎都是香的、蝦幾乎都是鮮的、牛肉不是辣就是香……
//    每一種都補了一道沒有那個口味的菜（清燉羊肉鍋、薄荷炒蝦、蘿蔔燉牛腩、糟溜魚片、酒釀千層糕）
//  ・最後八道用隱藏祕境的食材，打倒那裡的頭目之後才會做（battle-12 的 Hide245.DISH）
const DISH245 = {
  ROWS: [
    // —— 販賣用：四星、五星（材料都買得到，難在手藝） ——
    R('lambpot',       '清燉羊肉鍋',   '鼎嶽', '湯羹', { lamb: 2, radish: 1 },                            96, 32, ['清', '補'],       4, '#eee6d4'),
    R('beefradish',    '蘿蔔燉牛腩',   '南溟', '蒸燉', { beef: 2, radish: 1, wine: 1 },                   98, 36, ['醇', '補'],       4, '#9a5228'),
    R('malashrimp',    '麻辣河蝦',     '烈陽', '炒菜', { shrimp: 2, chili: 1, pepper: 1 },               100, 16, ['辣', '香'],       4, '#d83420'),
    R('zaofish',       '糟溜魚片',     '鼎嶽', '炒菜', { fish: 2, wine: 1, sugar: 1 },                    92, 15, ['甜', '醇'],       4, '#f4e8c4'),
    R('crabdou',       '芙蓉蟹斗',     '煙水', '蒸燉', { crab: 1, egg: 1, ham: 1 },                      102, 22, ['清', '鮮'],       4, '#f08a48'),
    R('layercake',     '酒釀千層糕',   '南溟', '甜品', { egg: 2, glutinous: 1, wine: 1, sugar: 1 },       88, 24, ['甜', '醇'],       4, '#f8dc98'),
    R('babaoduck',     '八寶葫蘆鴨',   '煙水', '蒸燉', { duck: 1, glutinous: 1, ham: 1, mushroom: 1 },   168, 40, ['香', '補'],       5, '#a8602c'),
    R('kaishui',       '開水白菜',     '烈陽', '湯羹', { veg: 2, chicken: 1, ham: 1 },                   158, 36, ['清', '鮮'],       5, '#f4f0d0'),
    R('dengying',      '燈影牛肉',     '烈陽', '燒烤', { beef: 2, chili: 1, pepper: 1, wine: 1 },        172, 34, ['辣', '香', '醇'], 5, '#b82c1c'),
    R('longxusu',      '龍鬚酥',       '鼎嶽', '點心', { flour: 1, sugar: 2, sesame: 1, redbean: 1 },    150, 26, ['甜', '香'],       5, '#fbf6ea'),
    // —— 比賽用：一星、二星（做法簡單，多一味藥草或蜂蜜） ——
    R('minttofu',      '薄荷豆腐湯',   '家常', '湯羹', { tofu: 1, bohe: 1 },                              36,  8, ['清'],             1, '#dcf0e0'),
    R('honeycrepe',    '蜂蜜薄餅',     '沙海', '點心', { flour: 1, honey: 1 },                            46,  8, ['甜'],             1, '#f0c460'),
    R('mintshrimp',    '薄荷炒蝦',     '蓬海', '炒菜', { shrimp: 1, bohe: 1, vinegar: 1 },                62, 10, ['清', '香'],       2, '#f4a088'),
    R('huangqibeef',   '黃耆牛肉湯',   '蒼嶺', '湯羹', { beef: 1, huangqi: 1 },                           76, 24, ['補', '醇'],       2, '#b47840'),
    // —— 比賽用：隱藏祕境的食材 ——
    R('fengchashrimp', '藏鋒龍井蝦',   '煙水', '炒菜', { fengcha: 1, shrimp: 1, egg: 1 },                270, 16, ['清', '香'],       4, '#c8dc98'),
    R('yunrongtofu',   '雲茸釀豆腐',   '蒼嶺', '蒸燉', { yunrong: 1, tofu: 1, pork: 1 },                 250, 24, ['鮮', '補'],       4, '#eef4ff'),
    R('qikonglotus',   '七孔糯米藕',   '煙水', '甜品', { xiyuanou: 1, glutinous: 1, sugar: 1 },          240, 24, ['甜', '清'],       4, '#f4b8c0'),
    R('shahaimelon',   '沙海蜜瓜盅',   '沙海', '湯羹', { yueyagua: 1, lamb: 1 },                         270, 26, ['甜', '鮮'],       4, '#c8dc70'),
    R('guidengchicken', '鬼燈辣子雞',  '烈陽', '炒菜', { guidengjiao: 1, chicken: 1, pepper: 1 },        350, 20, ['辣', '香'],       5, '#7a3cc0'),
    R('yueguiyuanzi',  '月桂酒釀圓子', '雲澤', '甜品', { yuegonggui: 1, glutinous: 1, wine: 1 },         370, 20, ['甜', '醇'],       5, '#f8e8b0'),
    R('dongcangduck',  '冬藏蜜釀鴨',   '南溟', '燒烤', { dongcangmi: 1, duck: 1, wine: 1 },              360, 34, ['甜', '香', '醇'], 5, '#c8701c'),
    R('suichurice',    '歲除臘味飯',   '蓬海', '飯麵', { chennianrou: 1, rice: 1, mushroom: 1 },         370, 30, ['香', '醇', '補'], 5, '#c0603c'),
  ],
};
const Dish245 = {
  // 市場每天買不到的食材
  hard(k) { const d = INGREDIENTS[k]; return !!d && !!(d.rare || d.xian || d.herb || k === 'honey'); },
  use(id) { const r = RECIPE[id]; return r && Object.keys(r.ing).some(Dish245.hard) ? 'duel' : 'sell'; },
};
if (typeof window !== 'undefined') window.Dish245 = Dish245;
(function () {
  for (const r of DISH245.ROWS) if (!RECIPE[r.id]) { RECIPES.push(r); RECIPE[r.id] = r; }
  const L = RECIPE_SRC_LIST;
  L.research.push('minttofu', 'honeycrepe', 'babaoduck', 'kaishui', 'dengying', 'longxusu', 'lambpot', 'beefradish', 'malashrimp', 'zaofish', 'mintshrimp', 'huangqibeef');
  L.shop.push('crabdou', 'layercake');
  for (const [id, a] of [['fengchashrimp', '藏鋒茶谷'], ['yunrongtofu', '紙鳶雲原'], ['qikonglotus', '水榭戲園'], ['shahaimelon', '蜃樓綠洲'], ['guidengchicken', '中元鬼市'], ['yueguiyuanzi', '桂月蟾宮'], ['dongcangduck', '冬眠谷'], ['suichurice', '歲除鹽村']])
    STORY_SRC[id] = `隱藏祕境「${a}」：把那裡的事情做到最後`;
  Cookbook.build();
})();
