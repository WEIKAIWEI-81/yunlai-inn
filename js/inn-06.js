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
      [...L.map(p => ({ text: `去找${p.name}`, cls: 'primary', fn: () => p.run() })), { text: '等一下' }]);
  },
  // 夜晚畫面：交談按鈕不因為行動點用完而不能按
  unlock() {
    if (typeof document === 'undefined') return;
    const np = document.querySelector('#panel .night-panel');
    if (!np || !np.querySelectorAll) return;
    for (const b of np.querySelectorAll('[data-act="visitorTalk"],[data-act="sagaTalk"]')) b.disabled = false;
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
//      姜鐵兒加入時先會兩張凡品（FORGE111.START：鐵劍、牛皮短甲；舊存檔已經會的照舊）。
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
  tie:      { name: '玄鐵砂',   tier: 1, c: '#8a9098', d: '後山礦坑、西嶺礦場' },   // v170：d 加上採集地西嶺礦場
  tong:     { name: '赤銅砂',   tier: 1, c: '#c8783a', d: '後山礦坑、西嶺礦場' },
  wujin:    { name: '烏金石',   tier: 2, c: '#40404e', d: '後山礦坑深處、西嶺礦場' },
  lingjing: { name: '青靈晶',   tier: 2, c: '#78d6f0', d: '後山礦坑深處、西嶺礦場' },
  hantie:   { name: '寒魄鐵',   tier: 3, c: '#a8d0e8', d: '各地祕境' },
  yuehua:   { name: '月魄銀',   tier: 3, c: '#e4e6f6', d: '各地祕境' },
  xuanjin:  { name: '紫府玄金', tier: 4, c: '#c8a040', d: '高處的祕境、頭目' },
  xingyin:  { name: '星河秘銀', tier: 4, c: '#b4a4ff', d: '高處的祕境、頭目' },
  yuntie:   { name: '玄黃神鐵', tier: 5, c: '#6a5a50', d: '土、雷屬性和沒有屬性的頭目' },   // v127：原本叫天外隕鐵，跟支線撞名
  fentian:  { name: '離火赤晶', tier: 5, c: '#ff5a2a', d: '火屬性的頭目' },
  longsui:  { name: '蒼龍髓',   tier: 5, c: '#40c0b0', d: '水、木屬性的頭目' },
  xingchen: { name: '九天星砂', tier: 5, c: '#fff0a0', d: '仙屬性的頭目' },
  hunyu:    { name: '幽冥魂玉', tier: 5, c: '#5ae0a0', d: '魔屬性的頭目' },
  // v130：副材料。冶煉時可放可不放一個，放了成功率提高 cat%（FORGE130）
  huowen:   { name: '火紋石',   tier: 2, c: '#e0703a', d: '後山礦坑深處、西嶺礦場', cat: 5 },
  rongxin:  { name: '熔心晶',   tier: 3, c: '#ff9a4a', d: '各地祕境、異種', cat: 10 },
  tiangong: { name: '天工玉髓', tier: 4, c: '#8ae0c0', d: '高處的祕境、異種、頭目', cat: 15 },
  hongmeng: { name: '鴻蒙晶核', tier: 5, c: '#f4ecff', d: '頭目', cat: 25 },
};
const FORGE111 = {
  ORDER: ['tie', 'tong', 'wujin', 'lingjing', 'hantie', 'yuehua', 'xuanjin', 'xingyin', 'yuntie', 'fentian', 'longsui', 'xingchen', 'hunyu', 'huowen', 'rongxin', 'tiangong', 'hongmeng'],
  M: { 1: 'tie', 2: 'wujin', 3: 'hantie', 4: 'xuanjin' },        // 武力、防禦這一路
  S: { 1: 'tong', 2: 'lingjing', 3: 'yuehua', 4: 'xingyin' },     // 靈力、身法這一路
  EL5: { huo: 'fentian', shui: 'longsui', mu: 'longsui', tu: 'yuntie', jin: 'yuntie', wu: 'yuntie', xian: 'xingchen', mo: 'hunyu' },
  T5: { taixu: 'xingchen', heaveneye: 'hunyu', noshadow: 'fentian', warlord: 'yuntie' },   // 沒有屬性的傳說飾品
  // 每一階的用量：主礦石、前一階的礦石、石材、銀兩
  // v127：凡品、良品礦石 ×3，珍品、稀世礦石 ×2；傳說只要 1 塊頭目礦石（原本 1:a3｜2:a2 b3｜3:a3 b2｜4:a3 b3｜5:a2 b4 c2）
  COST: {
    1: { a: 9, b: 0, stone: 10,  money: 60 },
    2: { a: 6, b: 9, stone: 25,  money: 300 },
    3: { a: 6, b: 6, stone: 60,  money: 2000 },
    4: { a: 6, b: 6, stone: 120, money: 8000 },
    5: { a: 1, b: 8, c: 4, stone: 250, money: 30000 },   // a：頭目礦石、b：主線稀世礦石、c：另一線稀世礦石
  },
  LING: { 1: 3, 2: 3, 3: 2, 4: 2 },   // 有靈力的防具多要的靈力那一路礦石（照那一階礦石的倍數，v127 前都是 1）
  // 礦石掉落
  SEARCH: { quarry: [0.4, 1, 2], other: [0.3, 1, 1] },   // 每次搜刮：機會、最少、最多
  FIGHT: { quarry: 0.12, stone: 0.12, elite: 0.25 },       // 打贏：後山礦坑的妖物、石頭類的妖物、異種
  BOSS5: [0.4, 0.6, 0.85],                                   // 頭目掉傳說礦石：一、二、三周目以後；第一次打倒再 +0.3
  BOSS4: [1, 2],                                             // 頭目一定掉 1～2 塊稀世礦石
  // 每座祕境偏哪一路（另一路也會掉，少一點）
  PREF: { tomb: 'M', fox: 'S', mech: 'M', sword: 'M', star: 'S', hulao: 'M', xia: 'S', guixu: 'S', jing: 'S' },
  // v127：鍛造圖紙（原本的打法傳聞 RUMOR { inn 0.12, search 0.02, gather 0.06, delve 0.05 } 拿掉）
  //   search：祕境每次搜刮｜fight：打倒一般妖物｜elite：打倒異種｜boss：第一次打倒頭目｜bossAgain：喚回的頭目再打倒
  BP: { search: 0.04, fight: 0.02, elite: 0.15, boss: 1, bossAgain: 0.3 },
  START: ['w:ironsword', 'a:leather'],   // 姜鐵兒加入時先會的兩張凡品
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
    if (!Number.isFinite(F.vn)) F.vn = 0;
    // v126：note 記「冶煉已解鎖」跳過了沒有。舊存檔裡姜鐵兒早就加入（凡品的打法已經發過，start 有值）的，當成已經跳過
    if (F.note == null) F.note = Forge.on() && F.start ? 1 : 0;
    if (Forge.on() && !F.start) { F.start = 1; for (const id of FORGE111.START) if (Forge.get(id)) F.known[id] = 1; }   // 姜鐵兒一來就會兩張凡品圖紙（v127 前是全部凡品）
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
    return { kind: 'func', text: '「冶煉」已解鎖！', tip: '可以在準備階段的「製作」分頁打造裝備。' };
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
    if (L.length) return { ok: false, msg: `材料不夠：還缺${L.map(x => x.k === 'money' ? `銀兩 ${x.need - x.have} 文` : `${Forge.name(x.k)} ${x.need - x.have}`).join('、')}。` };
    const S = Smith130.of(who), p = Forge.rate(R, who, cat), win = Math.random() * 100 < p;
    const d = Forge.d(R), wn = State.name(who);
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
      return { ok: false, fail: true, msg: `${wn}沒能打成「${d.name}」……${back ? '還好礦石一塊都沒少。' : '礦石用掉了一半。'}` };
    }
    const add = Smith130.add(who, R), ex = Smith130.trait(who, R);   // v130b：有些冶煉師有時會讓裝備帶上特殊能力（TRAIT130）
    const give = () => { const vid = Forge.vmake(R, who, add, ex); if (R.k === 'w') Armory.give(vid); else if (R.k === 'a') Armor.give(vid, true); else Gear.give('trinket', vid, true); return vid; };
    const vid = give(), more = [];
    if (ex.tr) more.push(`還帶上了「${Smith130.name(TRAIT130[ex.tr])}」`);
    if (ex.el && typeof EL56 !== 'undefined') more.push(`屬性換成了「${EL56.NAME[ex.el] || ex.el}」`);
    if (S.odd === 'mirror' && Math.random() < (FORGE130.MIRROR[R.tier] || 0)) { give(); more.push('還多打出一件一模一樣的'); }
    if (S.odd === 'book' && Math.random() < FORGE130.BOOK) { const bp = Forge.learn(R.tier, 'book', null, wn); if (bp) more.push(`順手記下了「${bp.name}」的圖紙`); }
    if (keepCat && cat) more.push(`${Forge.name(cat)}沒有用掉`);
    G.stats.forged111 = (G.stats.forged111 || 0) + 1;
    Forge.vprune();
    const nm = Forge.T(R.k)[vid].name;
    return { ok: true, msg: `${wn}打好了「${nm}」！${more.length ? more.join('，') + '。' : ''}` };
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
    const w = pool.map(x => src === 'boss' ? x.tier * x.tier : x.tier), tot = w.reduce((a, b) => a + b, 0);
    let t = roll * tot, R = pool[pool.length - 1];
    for (let i = 0; i < pool.length; i++) { t -= w[i]; if (t < 0) { R = pool[i]; break; } }
    if (r && r._rp111) return null;   // 重播：亂數照擲，不給東西
    G.forge111.known[R.id] = 1;
    const d = Forge.d(R), who = foe || '妖物';
    const T = {
      search: [`在石縫裡找到一張舊圖紙，畫著「${d.name}」的打法。`, `牆角壓著一張發黃的鍛造圖紙，是「${d.name}」。`],
      fight: [`${who}身上掉出一張鍛造圖紙，畫的是「${d.name}」。`],
      boss: [`${who}倒下的地方留著一張鍛造圖紙，畫的是「${d.name}」。`],
      book: [`${who}翻著舊書，把「${d.name}」的打法也抄了下來。`],   // v130：白墨冶煉的奇效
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
    return out.join('');   // v127：採集不再聽到打法
  },
  // 冒險隊
  onDelve(t, res) {
    if (!Forge.on() || !t || !res || res === 'fail') return '';
    const A = DUNGEONS[t.area], f = A && A.floors[t.fi];
    if (!f) return '';
    const out = [];
    const p = (t.area === 'quarry' ? FORGE111.SEARCH.quarry[0] : FORGE111.SEARCH.other[0]) * (res === 'win' ? 1 : 0.5);
    if (Math.random() < p) { const k = Forge.areaOre(t.area, f.lv, t.fi); if (k) { const n = t.area === 'quarry' ? U.randInt(1, 2) : 1; Forge.give(k, n); out.push(`礦石「${ORE111[k].name}」×${n}`); } }
    return out.length ? `另外帶回${out.join('、')}。` : '';   // v127：冒險隊不再帶回打法
  },

  // ---------- 畫面 ----------
  cat: 'w',
  oreBarHTML() {
    Forge.g();
    const ks = FORGE111.ORDER.filter(k => (G.ore111[k] || 0) > 0);
    const cells = ks.map(k => `<span class="ore111-c ot${ORE111[k].tier}" data-tip="${ORE111[k].name}（${typeof Tier !== 'undefined' ? Tier.name(ORE111[k].tier) : ''}）：${ORE111[k].d}">${Forge.icon(k)}<b>${G.ore111[k]}</b></span>`).join('');   // v136：只放圖示和數量，名稱在提示裡
    return `<div class="ore111-bar"><span class="ore111-c st" data-tip="石材">${typeof iconImg === 'function' ? iconImg('stone', 20) : ''}<b>${Math.max(0, G.stone || 0)}</b></span>${cells || '<small class="dim">還沒有礦石。後山礦坑裡挖得到，也可以派人去西嶺礦場採。</small>'}</div>`;
  },
  matsHTML(R, big) {
    // v136：材料只放圖示和數量（銀兩寫「文」），名稱和手上有多少放在提示裡，省空間
    const chip = (k, n) => { const h = Forge.have(k), lack = h < n, tip = `${Forge.name(k)}：要 ${n}${k === 'money' ? ' 文' : ''}，有 ${Math.floor(h)}${k === 'money' ? ' 文' : ''}`; return `<span class="rn fg136 ${lack ? 'lack' : 'ok'}" data-tip="${tip}">${Forge.icon(k)}${k === 'money' ? `${n} 文` : n}${big ? `<small>${lack ? `有 ${Math.floor(h)}` : '夠'}</small>` : ''}</span>`; };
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
  tabHTML() {
    Forge.g();
    const all = Forge.recipes(), kn = all.filter(R => Forge.known(R.id)).length;
    // v127：只列拿到的圖紙，沒拿到的不顯示，也不寫總數
    const cats = ['w', 'a', 't'].map(c => {
      const n = all.filter(R => R.k === c && Forge.known(R.id)).length;
      return `<button class="fchip ${Forge.cat === c ? 'on' : ''}" data-act="forge111Cat" data-v="${c}">${FORGE111.CAT[c]} ${n}</button>`;
    }).join('') + `<button class="fchip fg131-chip ${Forge.cat === 'r' ? 'on' : ''}" data-act="forge111Cat" data-v="r">重鍛 ${Forge.reList().length}</button>`;   // v131
    const flv = Forge.lv();
    const rows = all.filter(R => R.k === Forge.cat && Forge.known(R.id)).map(R => {
      const d = Forge.d(R), badge = typeof Tier !== 'undefined' ? Tier.badge(R.tier, R.tier >= INHERIT_TIER) : '';
      const L = Forge.lacks(R), own = Forge.owned(R), lock = R.tier > flv;   // v130：冶煉爐等級不夠的圖紙照樣列出來，不能打
      const btn = lock ? `<button class="btn sm" disabled>冶煉爐 ${R.tier} 級</button>` : `<button class="btn sm ${L.length ? '' : 'primary'}" data-act="forge111" data-id="${R.id}">打造</button>`;
      const only = d.only ? `<span class="only-tag">${d.only.map(x => State.name(x)).join('、')}專用</span>` : '';   // v158：量身打造的圖紙
      return `<div class="shop-item fg111 ${lock ? 'fg130-lock' : ''}">${Forge.iconOf(R)}<div class="fg111-main"><div class="fg111-top"><b>${d.name}</b>${badge}${only}</div><small class="fg111-st">${Forge.statOf(R)}</small>
        <div class="fg111-mat rumor-need">${Forge.matsHTML(R)}</div>
        <div class="fg111-foot"><span class="fg111-have">持有 ${own}</span>${btn}</div></div></div>`;
    }).join('');
    const ru = (G.forge111.rumors || []).slice(0, 4).map(x => `<li class="rumor-li">${U.esc(x.text)}</li>`).join('');
    return `<p class="hint">照手上的鍛造圖紙，選一位冶煉師，用礦石、石材和銀兩打造裝備。打好的到夥伴卡上的裝備按鈕換上。</p>
      ${Forge.lvHTML()}
      ${Forge.oreBarHTML()}
      ${ru ? `<h3>最近拿到的圖紙</h3><ul class="rumors">${ru}</ul>` : ''}
      <h3>鍛造圖紙 <small>${kn}</small></h3>
      <div class="fg111-cats">${cats}</div>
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
    if (Forge.pick === 'smith') return Forge.smithPickHTML(sm.map(x => ({ id: x.id, p: x.p, sub: Forge.smithSub(x.id, R), good: Smith130.of(x.id).good })));
    if (Forge.pick === 'cat') return Forge.catPickHTML();
    const chips = Forge.smithRow(who, sm.length, who ? Forge.rate(R, who, null) : 0);
    const p = who ? Forge.rate(R, who, Forge.catSel) : 0;
    const go = who && !L.length;
    return `<div class="b49-head">${Forge.iconOf(R)}<div${Armory.tip(d)}><b>${d.name}</b>${typeof Tier !== 'undefined' ? Tier.badge(R.tier) : ''}<small>${Forge.statOf(R)}・持有 ${Forge.owned(R)}</small></div></div>
      <ul class="b49-ing">${rows}</ul>${note}
      <h4 class="fg130-h">冶煉師</h4><div class="fg130-sms">${chips || '<small class="dim">現在沒有人能冶煉。</small>'}</div>
      ${who ? `<p class="fg130-who">${Smith130.text(who, R)}</p>` : ''}
      <h4 class="fg130-h">副材料</h4>${catRow}
      <div class="fg130-rate">成功率 <b>${p}%</b><small>失敗時礦石用掉一半，石材、銀兩、副材料照扣。</small></div>
      <button class="btn primary b49-go" data-act="forge111Go" ${go ? '' : 'disabled'}>打造</button>`;
  },
  open(rid) {
    const R = Forge.get(rid); if (!R || !Forge.known(rid)) return;
    if (R.tier > Forge.lv()) { UI.toast(`冶煉爐要升到 ${R.tier} 級才打得出來。`); return; }
    Forge.sel = rid; Forge.pick = null;
    UI.modal(`<h2>冶煉</h2><div class="b49 fg111-pop">${Forge.bodyHTML()}</div>`, [{ text: '返回' }], { cls: 'b49-modal' });
  },
  redraw() {
    if (typeof document === 'undefined') return;
    const el = document.querySelector('#modal .fg111-pop'); if (el) el.innerHTML = Forge.bodyHTML();
    const re = document.querySelector('#modal .fg131-pop'); if (re) re.innerHTML = Forge.reBodyHTML();   // v131：重鍛視窗
  },
  go() {
    const R = Forge.get(Forge.sel); if (!R) return;
    const out = Forge.make(R.id, { smith: Forge.smith, cat: Forge.catSel });
    if (!out.ok) {
      UI.toast(out.msg, 'bad');
      Forge.redraw();
      if (out.fail) { UI.renderTop(); UI.renderTabBody(); }
      return;
    }
    UI.closeModal();
    UI.toast(`${out.msg}到夥伴卡上的裝備按鈕換上`, 'good');
    try { if (typeof Gear !== 'undefined' && Gear.flush) Gear.flush(); } catch (e) { Dbg.err(e); }
    UI.renderTop(); UI.renderTabBody();
  },
  // 冶煉爐升級（v130）
  upGo() {
    const out = Forge.up();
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
      return `<button class="btn sm ${cur === s.k ? 'primary' : ''}" data-act="make111" data-v="${s.k}">${s.name} <small>${Make111.count(s.k)}</small>${badge}</button>`;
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
      try { if (Array.isArray(out) && out.length) out.push({ name: `礦石「${ORE111[Forge.bossOre5(id)].name}」`, rate: '喚回再打倒也可能掉' }); } catch (e) { Dbg.err(e); }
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
      r.carry.forge130 = { lv: Number.isFinite(F.lv) ? F.lv : 1, vn: F.vn || 0, vars, own };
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
      h = h.replace('選 1~4 種食材或藥材試做，組合對了就能學會新菜或藥方。', '選 1~4 種食材試做，組合對了就能學會新菜。');
    } else {
      const fr = typeof Ops !== 'undefined' && Ops.rumorHTML ? Ops.rumorHTML() : '';
      if (fr) h = h.replace(fr, '');
      h = h.replace('選 1~4 種食材或藥材試做，組合對了就能學會新菜或藥方。', '選 1~4 種藥材試配，配對了就能學會新的藥方。')
        .replace('>試做！<', '>試配！<');
      h = Make111.brewPick(h);
    }
    return bar + h;
  }, UI);
  UI.onAct(['make111', 'forge111', 'forge111Go', 'forge111Cat', 'research', 'forge130Smith', 'forge130Cat', 'forge130Up', 'forge131Re', 'forge131Go', 'forge132Pick'], function (a, ds, el, next) {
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
//   ＋ 體魄（v132：原本看武力、靈力或防禦，改成看體魄；面板數字每 STR_K 點 +1，最多 STR_CAP）＋ 姜鐵兒的趁熱打鐵（HOT）＋ 少掌櫃的姜家鍛法 ＋ 副材料；夾在 MIN～MAX。
// - 冶煉出來的裝備：id 是「原本的 id~編號」，用 Object.defineProperty 登記成看不見（不能列舉）的欄位，所以商店、掉落、奇袋、圖鑑名單、
//   冶煉配方都列不到它，用 id 查（裝備、數值、屬性 EL56）照常查得到。讀檔時 State.migrate 登記（Forge.vreg），周目由 v111forge 的 onRecord／onApply 帶。
//   圖示照原本那一件畫（art-02 的 ItemIcon.url 去掉 ~編號），圖鑑也記原本那一件（ui-06 的 Dex128.scan）。
// - 少掌櫃的「開山破甲錘」（跟血手廚魔教的血煞魔焰掌重複）換成「姜家鍛法」：少掌櫃當冶煉師時成功率 +15%（戀人 +20%），學會就有用。
// - v130b（同一天使用者要求）：莫回多打一件、呂布扣的成功率照品級（FORGE130.MIRROR／BOLD）；
//   二十五位冶煉師各有一種特殊能力（TRAIT130），打成時有時會帶在那一件上（吸血、回血、換屬性等，效果借異種裝備的 fx105）。
//   顯示成像素圖示＋名字的小標籤（.tr130，battle-11 的 GEAR105.FX／Gear105.chips，異種裝備也一樣），說明在滑鼠移上去的提示裡；
//   原本那件已經有同一種效果時，改成把原本的效果微微提高，或換成一種變化（Forge.boost，小標籤寫「飲血・強」「百毒不侵・毒療」，字換顏色）。
const FORGE130 = {
  MAXLV: 5,
  // 冶煉爐升到幾級要的東西
  UP: {
    2: { money: 3000,   stone: 60,  ore: { tie: 6, tong: 6 } },
    3: { money: 15000,  stone: 150, ore: { wujin: 8, lingjing: 8 } },
    4: { money: 50000,  stone: 300, ore: { hantie: 8, yuehua: 8 } },
    5: { money: 150000, stone: 600, ore: { xuanjin: 6, xingyin: 6 } },
  },
  BASE: [30, 45, 58, 68, 75],   // 冶煉爐比裝備高 0、1、2、3、4 級
  HARD: 5,
  LV_K: 0.125, LV_CAP: 15,
  STR_K: 40, STR_CAP: 15,   // v132（2026-12-17 使用者要求「能打造的屬性跟成功率跟體魄有關」）：成功率看體魄（原本 AB_K 50／AB_CAP 15 看武力、靈力或防禦）
  // v132：加在裝備上的點數 ×（STR_BASE ＋ 體魄 ÷ STR_DIV），夾在 STR_MIN～STR_MAX（體魄 400 剛好一倍）；
  //   有特殊效果的冶煉師（特殊能力 tr，或多打一件、記圖紙、礦石不少、副材料不用掉這四種奇效）點數再 ×SP_MUL（使用者要求「有特殊效果的，增加屬性的能力就降低」）
  STR_BASE: 0.5, STR_DIV: 800, STR_MIN: 0.7, STR_MAX: 1.5, SP_MUL: 0.7, SP_ODD: ['mirror', 'book', 'fox', 'star'],
  HOT: 5,
  MIN: 5, MAX: 95,
  // 冶煉師加在裝備上的點數（照裝備品級，再乘冶煉師的 k，上下浮動 15%）
  ADD: { 1: 6, 2: 10, 3: 15, 4: 22, 5: 30 },
  // 奇效的機會（v130b：莫回多打一件照品級，凡品 30%～傳說 1%）
  FOX: 0.5, BOOK: 0.25,
  MIRROR: { 1: 0.30, 2: 0.15, 3: 0.07, 4: 0.03, 5: 0.01 },
  // v130b：呂布的成功率照品級扣，凡品 -10%～傳說 -40%
  BOLD: { 1: -10, 2: -18, 3: -25, 4: -33, 5: -40 },
  // 副材料掉落：qsearch 後山礦坑第三層以下搜刮｜search 其他祕境搜刮｜qfight 後山礦坑第三層以下的妖物｜elite 異種｜boss4 頭目掉天工玉髓｜boss5 頭目掉鴻蒙晶核（第一次打倒再加 boss5First）
  DROP: { qsearch: 0.06, search: 0.04, qfight: 0.03, elite: 0.10, boss4: 0.3, boss5: 0.08, boss5First: 0.12 },
};
// 冶煉師：st 加在裝備上的能力（main＝那件裝備本來最高的一項）、k 點數倍率、rate 成功率、good 特別適合（畫面上標出來）、odd 奇效
const SMITH130 = {
  player:   { st: 'main' },
  tie:      { st: 'wu', k: 1.5, rate: 20, good: 1 },
  xiefu:    { st: 'main', rate: 20, good: 1, odd: 'two' },
  aishan:   { st: 'def', k: 1.2, rate: 15, good: 1, tr: 'sand' },
  lubu:     { st: 'wu', k: 2, rateT: 'BOLD', odd: 'bold' },
  mohui:    { st: 'main', odd: 'mirror' },
  mo:       { st: 'per', odd: 'book' },
  jiu:      { st: 'ling', odd: 'fox' },
  yaoguang: { st: 'ling', odd: 'star' },
  // v130b：tr＝有時會讓打出來的裝備帶上的特殊能力（TRAIT130）
  lian: { st: 'spd', tr: 'sure' }, qing: { st: 'agi', tr: 'grit' }, miao: { st: 'ling', tr: 'vine' }, shan: { st: 'def', tr: 'guard' }, xuan: { st: 'ling', tr: 'elem' },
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
//   elem（玄塵）不是戰鬥效果：把兵器或防具的屬性換成另一種（飾品沒有屬性，不會換），名字和圖示寫在這裡。
const TRAIT130 = {
  blood:    { p: 0.15, fx: { steal: 0.1 } },
  regen:    { p: 0.12, fx: { regen: 0.02 } },
  elem:     { name: '轉屬', ic: ['loop', 0, ['#a878e8', '#4a8ce0', '#fff4b0']], p: 0.15, slot: 'wa' },
  guard:    { p: 0.10, fx: { shield: 0.15 } },
  streak:   { p: 0.10, fx: { streak: { step: 0.06, max: 5 } } },
  mark:     { p: 0.10, fx: { mark: 0.08 } },
  chase:    { p: 0.10, fx: { double: { p: 0.2, mul: 0.7, txt: '又追擊了一下' } } },
  antidote: { p: 0.12, fx: { immune: ['poison', 'weak'] } },
  root:     { p: 0.08, fx: { lastStand: true } },
  calm:     { p: 0.12, fx: { immune: ['charm', 'seal'] } },
  tideqi:   { p: 0.12, fx: { hitQi: 0.04 } },
  wave:     { p: 0.08, fx: { splash: { mul: 0.3, all: true, sure: true, txt: '帶起的餘勁也打中了' } } },
  heavy:    { p: 0.12, fx: { heavyCut: 0.25 } },
  sweet:    { p: 0.12, fx: { healUp: 0.2 } },
  breath:   { p: 0.12, fx: { qiCut: 0.15 } },
  first:    { p: 0.12, fx: { opener: 1.2 } },
  weak:     { p: 0.10, fx: { weak: { p: 0.25 } } },
  dance:    { p: 0.12, fx: { aoeCut: 0.2 } },
  sand:     { p: 0.10, fx: { thorns: 0.1 } },
  vine:     { p: 0.10, fx: { psn: { p: 0.25, k: 0.15 } } },
  exec:     { p: 0.10, fx: { exec: { hp: 0.3, mul: 1.25 } } },
  heat:     { p: 0.10, fx: { spell: 0.08 } },
  net:      { p: 0.08, fx: { stun: { p: 0.15, boss: 0.3, txt: '被網子纏住了' } } },
  sure:     { p: 0.10, fx: { sure: true } },
  grit:     { p: 0.10, fx: { desperate: { hp: 0.3, mul: 1.3 } } },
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
  // 能力：兵器、飾品看那一路（武力或靈力），防具看防禦；不算身上的裝備（v132 起成功率改看體魄，這個沒有再用到）
  ab(id, R) {
    const d = Forge.d(R), k = R.k === 'a' ? 'def' : Forge.lineOf(R.k, d) === 'S' ? 'ling' : 'wu';
    try { const b = State.cb(id); return Math.max(0, (b && b[k]) || 0); } catch (e) { return 0; }
  },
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
  stat(id, R) { const S = Smith130.of(id); return S.st === 'main' ? Smith130.main(R) : S.st; },
  // v130b：特殊能力的小標籤（圖示＋名字，特別的顏色，說明在提示裡）；戰鬥效果照 Gear105.fxTag，換屬性用自己的
  chip(T) {
    if (!T) return '';
    if (!T.fx) return Gear105.tag(T.ic, T.name, '兵器或防具的屬性換成另一種');
    const k = Object.keys(T.fx)[0];
    return Gear105.fxTag(k, T.fx[k], T.fx);
  },
  name(T) { if (!T) return ''; if (!T.fx) return T.name; const k = Object.keys(T.fx)[0]; return Gear105.fxName(k, T.fx[k]); },
  // v130b：這一次有沒有帶上特殊能力；回傳 { tr, el }
  trait(id, R) {
    const T = TRAIT130[Smith130.of(id).tr];
    if (!T || (T.slot && !T.slot.includes(R.k)) || Math.random() >= T.p) return {};
    if (Smith130.of(id).tr !== 'elem') return { tr: Smith130.of(id).tr };
    if (typeof EL56 === 'undefined') return {};
    const M = R.k === 'w' ? EL56.WEAPON : EL56.ARMOR, now = M && M[R.item];
    const L = (EL56.KEYS || []).filter(k => k !== now);
    return L.length ? { el: L[Math.floor(Math.random() * L.length)] } : {};
  },
  pts(id, R) { return (FORGE130.ADD[R.tier] || 6) * (Smith130.of(id).k || 1) * Smith130.strMul(id) * (Smith130.special(id) ? FORGE130.SP_MUL : 1); },   // v132：看體魄，有特殊效果的打七折
  // 打成時加在裝備上的能力（999 刻度）
  add(id, R) {
    const S = Smith130.of(id), st = Smith130.stat(id, R), o = {};
    o[st] = Math.max(1, Math.round(Smith130.pts(id, R) * (0.85 + Math.random() * 0.3)));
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
    if (id === 'tie' && Smith130.hot()) bits.push('趁熱打鐵');
    return `<b>${U.esc(State.name(id))}</b>${S.good ? '<span class="fg130-good">擅長冶煉</span>' : ''}：${bits.join('・')}`;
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
    if (L.length) return { ok: false, msg: `還缺${L.map(x => x.k === 'money' ? `銀兩 ${x.need - x.have} 文` : `${Forge.name(x.k)} ${x.need - x.have}`).join('、')}。` };
    for (const k in C.ore) Forge.take(k, C.ore[k]);
    G.stone = Math.max(0, (G.stone || 0) - C.stone);
    { const dm = Math.max(-G.money, -C.money); G.money += dm; }
    G.forge111.lv = Forge.lv() + 1;
    const tn = typeof Tier !== 'undefined' ? Tier.name(G.forge111.lv) : '';
    return { ok: true, msg: `冶煉爐升到 ${G.forge111.lv} 級了！現在打得出${tn}的裝備。` };
  },
  lvHTML() {
    const lv = Forge.lv(), C = Forge.upCost(), tn = (t) => typeof Tier !== 'undefined' ? Tier.name(t) : t;
    const up = C ? `<div class="fg130-up"><span>升到 ${lv + 1} 級：</span><span class="rumor-need">${Forge.matsHTML({ ore: C.ore, stone: C.stone, money: C.money })}</span><button class="btn sm ${Forge.lacks({ ore: C.ore, stone: C.stone, money: C.money }).length ? '' : 'primary'}" data-act="forge130Up">升級</button></div>` : '<small class="dim">已經是最高級了。</small>';
    return `<div class="fg130-lv"><div><b>冶煉爐 Lv ${lv}</b><small>打得出${tn(lv)}以下的裝備</small></div>${up}</div>`;
  },
  // ---------- 成功率 ----------
  rate(R, who, cat) {
    const F = FORGE130, diff = Forge.lv() - R.tier;
    if (diff < 0 || !who) return 0;
    const S = Smith130.of(who);
    const sr = S.rateT && F[S.rateT] ? (F[S.rateT][R.tier] || 0) : (S.rate || 0);   // v130b：呂布照品級扣
    let p = F.BASE[Math.min(F.BASE.length - 1, diff)] + (R.hard || 0) + sr;
    p += Math.min(F.LV_CAP, State.lv(who) * F.LV_K);
    p += Math.min(F.STR_CAP, Smith130.str(who) / F.STR_K);   // v132：看體魄
    if (who === 'tie' && Smith130.hot()) p += F.HOT;
    if (who === 'player') p += Smith130.pskill();
    if (cat && ORE111[cat] && ORE111[cat].cat) p += ORE111[cat].cat;
    return Math.round(Math.max(F.MIN, Math.min(F.MAX, p)));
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
  vmake(R, who, add, ex) {
    const F = G.forge111;
    F.vn = (F.vn || 0) + 1;
    const vid = `${R.item}~${F.vn}`;
    F.vars[vid] = { k: R.k, b: R.item, by: who, nm: State.name(who), add: Object.assign({}, add) };
    if (ex && ex.tr) F.vars[vid].tr = ex.tr;   // v130b
    if (ex && ex.el) F.vars[vid].el = ex.el;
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
    1: { ore: { tie: 6, tong: 6 }, stone: 10, money: 100 },
    2: { ore: { wujin: 5, lingjing: 5 }, stone: 25, money: 500 },
    3: { ore: { hantie: 4, yuehua: 4 }, stone: 60, money: 3000 },
    4: { ore: { xuanjin: 4, xingyin: 4 }, stone: 120, money: 10000 },
    5: { ore: { xuanjin: 6, xingyin: 6 }, stone: 250, money: 30000 },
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
  reR(it) { return { k: it.k, item: it.id, tier: it.tier, hard: FORGE131.HARD }; },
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
    if (L.length) return { ok: false, msg: `材料不夠：還缺${L.map(x => x.k === 'money' ? `銀兩 ${x.need - x.have} 文` : `${Forge.name(x.k)} ${x.need - x.have}`).join('、')}。` };
    const p = Forge.rate(Forge.reR(it), who, cat), win = Math.random() * 100 < p, wn = State.name(who);
    for (const k in C.ore) Forge.take(k, win ? C.ore[k] : Math.ceil(C.ore[k] / 2));
    G.stone = Math.max(0, (G.stone || 0) - C.stone);
    { const dm = Math.max(-G.money, -C.money); G.money += dm; }
    if (cat) Forge.take(cat, 1);
    G.stats = G.stats || {};
    if (!win) {
      G.stats.reforgeFail131 = (G.stats.reforgeFail131 || 0) + 1;
      return { ok: false, fail: true, msg: `${wn}沒能重鍛好「${it.d.name}」……礦石用掉了一半，裝備沒事。` };
    }
    let el = null;
    if (g.el) { const now = Forge.elOf(it), Ls = (EL56.KEYS || []).filter(x => x !== now); el = Ls[Math.floor(Math.random() * Ls.length)]; }
    const F = G.forge111;
    F.vn = (F.vn || 0) + 1;
    const vid = `${Forge.base(it.id)}~${F.vn}`;
    F.vars[vid] = Forge.reEntry(it, who, el);
    const d = Forge.vput(vid, F.vars[vid]);
    Forge.swap(it.k, it.id, vid);
    Forge.vprune();
    G.stats.reforged131 = (G.stats.reforged131 || 0) + 1;
    const what = g.el ? `屬性換成了「${EL56.NAME[el] || el}」` : g.up ? `「${Gear105.fxName(g.k, d.fx105[g.k])}」變成了「${g.name}」` : `帶上了「${g.name}」`;
    return { ok: true, vid, msg: `${wn}重鍛好了「${d.name}」！${what}。` };
  },
  // ---------- 畫面 ----------
  needRows(C) {
    return [...Object.keys(C.ore).map(k => [k, C.ore[k]]), ['stone', C.stone], ['money', C.money]].map(([k, n]) => {
      const h = Math.floor(Forge.have(k)), lack = h < n;
      return `<li class="${lack ? 'lack' : ''}">${Forge.icon(k)}<b>${Forge.name(k)}</b><span class="b49-q">要 ${n}${k === 'money' ? ' 文' : ''}・有 ${h}</span>${lack ? `<small class="b49-no">還缺 ${n - h}${k === 'money' ? ' 文' : ''}${ORE111[k] ? `・${ORE111[k].d}` : ''}</small>` : ''}</li>`;
    }).join('');
  },
  lackNote(L) { return L.length ? `<p class="b49-note bad">還缺：${L.map(x => `${Forge.name(x.k)} ${x.need - x.have}${x.k === 'money' ? ' 文' : ''}`).join('、')}</p>` : ''; },
  // v132：副材料只放目前選的那一個，點了開另外的選單（Forge.catPickHTML）
  cats() { return Object.keys(ORE111).filter(k => ORE111[k].cat && Forge.have(k) > 0); },
  catRow() {
    if (Forge.catSel && !(ORE111[Forge.catSel] && Forge.have(Forge.catSel) > 0)) Forge.catSel = null;
    const k = Forge.catSel, n = Forge.cats().length;
    if (!n) return '<div class="fg130-cats"><small class="dim">手上沒有副材料。</small></div>';
    const cur = k ? `${Forge.icon(k)}<span class="fg132-cn"><b>${ORE111[k].name}</b><small>成功率 +${ORE111[k].cat}%・有 ${Forge.have(k)}</small></span>` : `<span class="fg132-cn"><b>不放</b><small>有 ${n} 種可以放</small></span>`;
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
        : `<button class="btn sm ${Forge.lacks(Forge.reCost(it)).length ? '' : 'primary'}" data-act="forge131Re" data-id="${U.esc(it.key)}">重鍛</button>`;
      return `<div class="shop-item fg111 ${it.done || lock ? 'fg130-lock' : ''}">${Forge.reIcon(it)}<div class="fg111-main"><div class="fg111-top"><b>${it.d.name}</b>${badge}</div><small class="fg111-st">${Forge.reStat(it)}</small>
        ${it.done || lock ? '' : `<div class="fg111-mat rumor-need">${Forge.matsHTML(Forge.reCost(it))}</div>`}
        <div class="fg111-foot"><span class="fg111-have">持有 ${own}${wr.length ? `・${wr.map(U.esc).join('、')}穿著` : ''}</span>${btn}</div></div></div>`;
    }).join('');
    return `<p class="hint">把異種裝備或冶煉過的裝備再交給冶煉師打一次，帶上那位冶煉師的特殊能力。每件只能重鍛一次。</p>
      <div class="shop-list fg111-list">${rows || '<small class="dim">手上還沒有能重鍛的裝備。</small>'}</div>`;
  },
  reBodyHTML() {
    const it = Forge.reItem(Forge.reSel); if (!it) return '';
    const C = Forge.reCost(it), L = Forge.lacks(C), sm = Forge.reSmiths(it);
    if (!Forge.smith || !sm.some(x => x.id === Forge.smith)) Forge.smith = sm.length ? sm[0].id : null;
    const who = Forge.smith, cur = sm.find(x => x.id === who);
    const catRow = Forge.catRow();   // 先篩掉用完的副材料，成功率才算得對
    if (Forge.pick === 'smith') return Forge.smithPickHTML(sm.map(x => ({ id: x.id, p: x.p, sub: x.g.html })));   // v132：另外的選單
    if (Forge.pick === 'cat') return Forge.catPickHTML();
    const chips = Forge.smithRow(who, sm.length, cur ? cur.p : 0);
    const p = who ? Forge.rate(Forge.reR(it), who, Forge.catSel) : 0, go = who && !L.length && !it.done;
    return `<div class="b49-head">${Forge.reIcon(it)}<div><b>${it.d.name}</b>${typeof Tier !== 'undefined' ? Tier.badge(it.tier) : ''}<small>${Forge.reStat(it)}</small></div></div>
      <ul class="b49-ing">${Forge.needRows(C)}</ul>${Forge.lackNote(L)}
      <h4 class="fg130-h">冶煉師</h4><div class="fg130-sms">${chips || '<small class="dim">現在沒有冶煉師能替這一件帶上新的能力。</small>'}</div>
      ${cur ? `<p class="fg130-who"><b>${U.esc(State.name(who))}</b>：打好以後${cur.g.html}</p>` : ''}
      <h4 class="fg130-h">副材料</h4>${catRow}
      <div class="fg130-rate">成功率 <b>${p}%</b><small>失敗時礦石用掉一半，石材、銀兩、副材料照扣，裝備不會壞。</small></div>
      <button class="btn primary b49-go" data-act="forge131Go" ${go ? '' : 'disabled'}>重鍛</button>`;
  },
  reOpen(key) {
    const it = Forge.reItem(key); if (!it) return;
    if (it.done) { UI.toast('這一件已經重鍛過了。'); return; }
    if (it.tier > Forge.lv()) { UI.toast(`冶煉爐要升到 ${it.tier} 級才能重鍛這一件。`); return; }
    Forge.reSel = it.key; Forge.pick = null;
    UI.modal(`<h2>重鍛</h2><div class="b49 fg131-pop">${Forge.reBodyHTML()}</div>`, [{ text: '返回' }], { cls: 'b49-modal' });
  },
  reGo() {
    const out = Forge.reforge(Forge.reSel, { smith: Forge.smith, cat: Forge.catSel });
    if (!out.ok) {
      UI.toast(out.msg, 'bad');
      Forge.redraw();
      if (out.fail) { UI.renderTop(); UI.renderTabBody(); }
      return;
    }
    UI.closeModal();
    UI.toast(out.msg, 'good');
    try { if (typeof Gear !== 'undefined' && Gear.flush) Gear.flush(); } catch (e) { Dbg.err(e); }
    UI.renderTop(); UI.renderTabBody();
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
  smithRow(who, n, p) {
    if (!who) return '';
    return `<button class="fg132-cur" data-act="forge132Pick" data-v="smith">${Forge.face(who)}<span class="fg132-cn"><b>${U.esc(State.name(who))}</b><small>體魄 ${Smith130.str(who)}・成功率 ${p}%</small></span>${n > 1 ? '<span class="fg132-chg">換人</span>' : ''}</button>`;
  },
  // 打造時冶煉師卡片下面那一行：加什麼點數、特殊能力的小標籤
  smithSub(id, R) {
    const S = Smith130.of(id), st = Smith130.stat(id, R), n = Smith130.pts(id, R);
    const lo = Math.max(1, Math.round(n * 0.85)), hi = Math.max(lo, Math.round(n * 1.15));
    const T = TRAIT130[S.tr], tr = T && (!T.slot || T.slot.includes(R.k)) ? Smith130.chip(T) : '';
    return `<small>${CB[st]} +${lo}～${hi}</small>${tr}${S.odd && !tr ? '<small class="fg132-odd">奇效</small>' : ''}`;
  },
  // 冶煉師的選單：L [{ id, p, sub, good }]
  smithPickHTML(L) {
    const who = Forge.smith;
    const cards = L.map(x => `<button class="fg132-mate ${x.id === who ? 'on' : ''} ${x.good ? 'good' : ''}" data-act="forge130Smith" data-id="${x.id}">${Forge.face(x.id)}<b>${U.esc(State.name(x.id))}</b><small>體魄 ${Smith130.str(x.id)}</small><span class="fg132-p">${x.p}%</span>${x.sub ? `<span class="fg132-sub">${x.sub}</span>` : ''}</button>`).join('');
    return `<div class="fg132-pick"><div class="fg132-top"><h4 class="fg130-h">選冶煉師</h4><button class="btn sm" data-act="forge132Pick" data-v="">返回</button></div>
      <p class="hint">百分比是成功率，滑鼠移到小標籤上看特殊能力。</p>
      <div class="fg132-mates">${cards || '<small class="dim">現在沒有人能冶煉。</small>'}</div></div>`;
  },
  // 副材料的選單
  catPickHTML() {
    const cur = Forge.catSel;
    const cards = [`<button class="fg132-mate fg132-ore ${!cur ? 'on' : ''}" data-act="forge130Cat" data-k=""><span class="fg132-none">－</span><b>不放</b></button>`]
      .concat(Forge.cats().map(k => `<button class="fg132-mate fg132-ore ${cur === k ? 'on' : ''}" data-act="forge130Cat" data-k="${k}">${Forge.icon(k, 'fg132-oic')}<b>${ORE111[k].name}</b><span class="fg132-p">+${ORE111[k].cat}%</span><small>有 ${Forge.have(k)}</small></button>`)).join('');
    return `<div class="fg132-pick"><div class="fg132-top"><h4 class="fg130-h">選副材料</h4><button class="btn sm" data-act="forge132Pick" data-v="">返回</button></div>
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
    first: ['我在桃溪鎮沒有一個熟人，吃飯又從來不給好臉色。兩邊都放心，就請了我。'],
    again: '又是我。這一年下來，我在鎮上還是沒交到半個朋友。' },
  yicheng: { name: '驛丞', who: '官道上驛站的驛丞', kid: '驛丞伯伯', self: null,
    look: { skin: '#e3b08a', hair: '#3a2e28', style: ['scholarcap', 'mustache'], acc: '#2a2a34', cloth: '#3e5a4a', clothS: '#2c4436', accent: '#c8a050', pants: '#2a2a26', fig: { outfit: 'official', bangs: 'neat', eye: 'sharp', eyeCol: '#2a2018', trait: 'book' } },
    first: ['我管官道上的驛站。南來北往的人都在驛站吃飯，各地的口味，我差不多都嚐過了。', '驛馬換好蹄鐵我就走，在桃溪鎮跟誰都不熟。所以請了我。'],
    again: '驛馬又在鎮上換蹄鐵了。換好以前，這個位子我再坐一回。' },
  xiansheng: { name: '女先生', who: '鄰鎮私塾的女先生', kid: '先生', self: null,
    look: { skin: '#f6d3b3', hair: '#2b2230', style: ['bun', 'pin'], acc: '#c8b070', cloth: '#7a8aa0', clothS: '#5a6a80', accent: '#e8e0cc', pants: '#4a5060', fig: { outfit: 'scholar', bangs: 'part', eye: 'gentle', eyeCol: '#283a5a', trait: 'book' } },
    first: ['我在鄰鎮的私塾教書。學生的文章我改了二十年，改之前從來不看是誰寫的。', '今天也一樣。我只吃菜，不問是誰做的。'],
    again: '學生的文章改完了，我又空出一天。今天的菜，我也照改文章的規矩評。' },
  jiangyuan: { name: '醬園老東家', who: '州城醬園的老東家', kid: '評審奶奶', self: '我',
    look: { skin: '#e8c0a0', hair: '#d8d4cc', style: ['bun', 'pin'], acc: '#8a6a3a', cloth: '#6a3a4a', clothS: '#4a2a34', accent: '#d8b060', pants: '#3a2a2a', fig: { outfit: 'elder', bangs: 'part', eye: 'smile', eyeCol: '#2a1a14', trait: 'cane' } },
    first: ['我是州城醬園的老東家。這一帶的館子，十家有九家跟我買醬。', '兩邊都是我的客人，偏了哪一邊，另一邊就不跟我買醬了。所以我誰也不偏。'],
    again: '醬園的帳，我讓孫子去收了。今天我專心吃。' },
  zhangcheng: { name: '米行掌秤', who: '州城米行掌秤的姑娘', kid: '掌秤姊姊', self: null,
    look: { skin: '#f0c8a0', hair: '#2b2230', style: ['ponytail', 'headband'], acc: '#c83a3a', cloth: '#4a6a7a', clothS: '#344e5c', accent: '#e8d8b0', pants: '#3a3a40', fig: { outfit: 'innkeeper', bangs: 'soft', eye: 'bright', eyeCol: '#2a1a10', trait: null } },
    first: ['我在州城的米行掌秤。一斗米多一把、少一把，我一眼就看得出來。', '秤要是偏了，米行就開不下去。評菜也一樣，我不會偏。'],
    again: '米行的掌櫃說上回我評得公道，今天又放我出來一天。' },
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
    arrive: ['客官請進！', '客官裡面請～', '幾位？這邊請！', '歡迎光臨雲來客棧！', '客官吃飯還是住店？', '外頭風大，快進來坐！'],
    checkin: ['上房一間，樓梯在那邊～', '房間收拾好了，客官慢慢歇著。', '熱水等一下就送上去！', '鑰匙拿好，二樓左手邊。'],
    bye: ['多謝惠顧，客官慢走！', '慢走～下回再來！', '路上小心，常來坐坐！', '吃飽了嗎？下回再來喔！'],
    pickup: ['來哩～', '來了來了！', '菜來囉！', '借過借過～'],
    serve: ['菜來囉，小心燙！', '客官請慢用～', '您點的菜齊了！', '熱騰騰的，趁熱吃！', '慢用，不夠再叫一聲！'],
    cooked: ['出菜！', '這盤好了，端走！', '起鍋囉！', '下一道！', '好香，快送過去！'],
    cleaned: ['桌子擦好了！', '這桌可以坐人了～', '乾乾淨淨！', '收拾好了，下一桌！'],
  },
  OOPS_SAY: {
    burn: ['糟了，燒焦了……重做一盤！', '火太大了……再來一次。', '咳咳……這盤不能端出去。', '鍋底黑了……重來重來！'],
    break: ['哎呀！盤子……', '對、對不起！馬上重做一份！', '手一滑……', '啪啦……完了。'],
    desk: ['咦？帳好像算錯了……', '房號寫錯了，等等，我改一下！', '一間、兩間……咦？', '找錯錢了，客官稍等！'],
    spill: ['水桶打翻了……', '哎呀，地板更濕了。', '腳一絆……水全灑了。'],
  },
  TIRED: ['累得手都在抖……', '眼皮好重……', '腿好痠，一不小心就……', '今天真的撐不住了……'],
};
const Work147 = {
  fx: [],
  // v152（2026-12-19 使用者回報「夥伴的對話氣泡只有前幾天有，後來有時候一整天都看不到」）：Sim 每天重用同一個物件，
  //   全店的說話間隔 S.say147 沒有歸零，隔天會被前一天最後一句的時間（傍晚）擋住，幾乎整天都不能說。開門時一起清掉
  reset(S) { Work147.fx = []; if (S) S.say147 = null; },
  desk(S) { return (S.workers || []).find((w) => w.job === 'desk') || null; },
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
      if (kind === 'break' || kind === 'desk') Synth.sfx(kind === 'break' ? 'clatter' : 'coin');
      else InnSnd.cue(kind === 'burn' ? 'inn_burn' : 'inn_spill');   // v180：炒焦、打翻水桶
      if (lost > 0) { S.addFloater(at.x, at.y - 18, '-' + lost, '#ff6a5a'); S.log(`${State.name(w.id)}${WORK147.NAME[kind]}，賠了 ${lost} 文。`, 'bad'); }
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
    return `<br>💥 夥計搞砸：${parts.join('・')}${s.oopsLoss147 ? `，<span class="red">賠了 ${s.oopsLoss147} 文</span>` : ''}`;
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
    cook:    { a: 'sniff', say: ['起鍋！這盤照叔父的方子做的。', '出菜，下一張單子！', '這道菜，雲來的招牌。'], oops: ['火候差了一點……重來。', '這盤不能砸了雲來的招牌，重做！'], re: 'head', em: 'sweat' },
    waiter:  { a: 'tray', say: ['菜來了，趁熱吃！', '慢用，有事叫一聲。'], pickup: ['來了，這桌的菜我端！', '借過一下，熱菜來了！'], oops: ['掌櫃自己摔盤子，說出去真丟臉……', '沒事沒事，馬上再端一份！'], re: 'bow', em: 'bang' },
    desk:    { a: 'tally', arrive: ['客官請進，今天有好菜！', '歡迎光臨雲來客棧！'], checkin: ['上房一間，熱水等一下送上去。'], bye: ['多謝惠顧，路上小心！'], oops: ['咦，這筆帳怎麼對不上……', '算盤撥錯一顆珠子，這下得賠了。'], re: 'freeze', em: 'q' },
    cleaner: { a: 'twirl', say: ['桌子擦好了，客官這邊坐！', '自家的店，擦起來特別順手。'], oops: ['水桶怎麼自己倒了……', '地上更濕了，得先拖乾。'], re: 'shrug', em: 'sweat' },
    tired: ['今天的客人怎麼這麼多……', '撐著點，打烊再睡……'],
  },
  lian: {
    cook:    { a: 'sniff', say: ['出菜囉，小心燙手。', '這道今天火候剛好！', '好了，趁熱送過去吧。'], oops: ['哎呀……阿蓮怎麼會把它燒焦了……', '鍋太熱了，重做一盤！'], re: 'cover', em: 'sweat' },
    waiter:  { a: 'hum', say: ['慢慢吃，不夠再叫阿蓮呀。', '湯是剛起鍋的，小心燙。'], pickup: ['來了來了，這盤阿蓮端過去！', '湯是滿的，阿蓮走慢一點。'], oops: ['對不起對不起！阿蓮再端一份來！', '盤子……阿蓮平常只拿鍋鏟的。'], re: 'bow', em: 'bang' },
    desk:    { a: 'wave', arrive: ['客官請進，外頭冷吧？', '客官想吃什麼，阿蓮都做得出來喔。'], checkin: ['被子今天剛曬過，香香的。'], bye: ['吃得還合口味嗎？下回再來呀！'], oops: ['咦？阿蓮算帳的時候想著鍋裡的菜……', '哎，錢找錯了，阿蓮自己貼。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦乾淨囉。', '桌子跟砧板一樣，要擦到發亮。'], oops: ['水灑了一地……阿蓮去拿拖把。', '哎呀，腳底一滑……'], re: 'kneel', em: 'sweat' },
    tired: ['阿蓮的手……有點抬不起來了……', '好睏……鍋鏟都快拿不住了……'],
  },
  qing: {
    cook:    { a: 'thumb', say: ['出菜！火候跟練劍一樣要穩！', '起鍋！這一手乾淨俐落吧？'], oops: ['鍋裡的火比劍氣還難收……', '燒焦了！再來一次，這次一定成！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'tray', say: ['來哩～一滴湯都沒灑！', '熱菜到，看我的身手！'], pickup: ['來哩～看我的身手！', '借過借過，熱菜來了！'], oops: ['師父說劍要穩，盤子也是……對不起！', '腳步太快了，盤子沒跟上……'], re: 'head', em: 'sweat' },
    desk:    { a: 'salute', arrive: ['客官請進！要不要看我舞劍……啊不是，裡面請！'], checkin: ['樓上的房間我每天都巡過，安全得很！'], bye: ['慢走！路上要是遇到壞人，回來找我！'], oops: ['這算盤珠子比劍招還難記……', '數目又不對了，我再算一遍！'], re: 'slump', em: 'swirl' },
    cleaner: { a: 'twirl', say: ['擦桌子也是在練腕力！', '一招橫掃千軍，桌面乾淨了！'], oops: ['用力過頭，水桶飛出去了……', '這一招收得太慢……'], re: 'jump', em: 'bang' },
    tired: ['練一整天的劍都沒這麼累……', '師父，徒兒今天快撐不住了……'],
  },
  mo: {
    cook:    { a: 'think', say: ['這盤色香味都有了，可以寫進詩裡。', '書上說的火候，在下總算抓到了。'], oops: ['書上沒寫鍋會冒黑煙……', '在下一時分神，炒成了焦墨色。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'salute', say: ['佳餚到了，請慢用。', '客官請，這道菜有個好名字。'], pickup: ['在下這就送過去。', '借過，菜湯燙手。'], oops: ['在下失禮了，馬上重新端一份。', '手不穩……讀書人的手只拿得動筆。'], re: 'bow', em: 'sweat' },
    desk:    { a: 'abacus', arrive: ['客官請進，小店蓬蓽生輝。'], checkin: ['上房一間，窗外正好看得到月亮。'], bye: ['客官慢走，有緣再會。'], oops: ['奇怪，在下記帳從來不錯的……', '差了五文，在下對了三遍還是差五文。'], re: 'head', em: 'q' },
    cleaner: { a: 'tally', say: ['桌面乾淨了，比在下的字還整齊。', '擦一張記一筆，今天第十一張。'], oops: ['水桶倒了，跟在下的科考一樣。', '在下扶不穩水桶，慚愧。'], re: 'slump', em: 'gloom' },
    tired: ['在下……連拿筆的力氣都沒了……', '眼前的盤子……怎麼在晃……'],
  },
  miao: {
    cook:    { a: 'hum', say: ['菜葉說它準備好了！', '起鍋囉～這把菜是我種的喔！'], oops: ['嗚……菜葉被燙得哇哇叫……', '黑掉了……它們說好熱……'], re: 'slump', em: 'tear' },
    waiter:  { a: 'spin', say: ['菜來囉～廚房剛做好的，香香的喔！', '吶吶，這盤青菜是今天早上才摘的！'], pickup: ['來囉～這盤好香！', '吶吶，讓一下，菜要過去了！'], oops: ['嗚……它自己跳下去的啦！', '盤子碎掉了……我會賠的……'], re: 'cover', em: 'tear' },
    desk:    { a: 'wave', arrive: ['歡迎光臨喔～', '客官好～今天後院的菜長得好好！'], checkin: ['房間在樓上，窗台有青苗放的小盆栽喔。'], bye: ['下次再來玩喔～'], oops: ['數字好多……我數到一半忘記了……', '咦，錢怎麼變少了？'], re: 'head', em: 'swirl' },
    cleaner: { a: 'hop', say: ['亮晶晶的！', '擦好囉，桌子說它好舒服～'], oops: ['水全灑出來了……地板說它喝不完……', '哇啊，滑倒了！'], re: 'kneel', em: 'tear' },
    tired: ['好睏……想回土裡睡覺……', '葉子都垂下來了……'],
  },
  shan: {
    cook:    { a: 'flex', say: ['出菜！分量俺給足了！', '這鍋端出去，夠走一趟鏢吃的。'], oops: ['俺這手……拿刀比拿鍋鏟穩。', '燒黑了！俺重來，這回火小一點。'], re: 'head', em: 'sweat' },
    waiter:  { a: 'salute', say: ['菜來了，俺端得穩當！', '客官慢用，俺就在旁邊。'], pickup: ['來了，俺端得穩。', '讓一讓，俺過去了。'], oops: ['俺這手勁……盤子受不住。', '哎呀，俺賠！俺賠！'], re: 'bow', em: 'bang' },
    desk:    { a: 'scan', arrive: ['客官裡面請，俺給您帶位！'], checkin: ['行李俺幫您扛上去！'], bye: ['慢走！夜路不好走，俺送您到街口。'], oops: ['這帳本比山路還難認……', '俺把客官的房錢收了兩回，得追出去還！'], re: 'freeze', em: 'q' },
    cleaner: { a: 'twirl', say: ['一抹就乾淨，俺力氣多的是！', '桌子擦好了，比鏢車還亮。'], oops: ['水桶太輕，俺一提就飛了……', '地上全是水，俺來拖。'], re: 'shrug', em: 'sweat' },
    tired: ['走一趟鏢都沒這麼累……罷了，撐著。', '俺這把老骨頭……'],
  },
  jiu: {
    cook:    { a: 'foxfire', say: ['呵呵，狐火燒出來的菜，別處吃不到喔。', '起鍋～這道我可是拿出真本事了。'], oops: ['哎呀，火大了點……就當是炭烤吧？', '這盤我自己吃掉，再做一盤。'], re: 'shrug', em: 'sweat' },
    waiter:  { a: 'spin', say: ['慢用～別吃太急喔。', '客官的菜來了，九娘親手端的呢。'], pickup: ['來了來了～別催呀。', '呵，菜要涼了，我這就送去。'], oops: ['呵呵……剛剛那個，就當沒看到吧。', '盤子比狐狸還調皮呢。'], re: 'cover', em: 'dots' },
    desk:    { a: 'fan', arrive: ['呵呵，客官來得正好。'], checkin: ['樓上清靜，客官睡個好覺吧。'], bye: ['客官慢走，下回再來找我聊天。'], oops: ['好久沒算過帳，手生了……', '呵，那位客官生得好看，看著看著就忘了收錢。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了～尾巴掃一掃也挺好用的。', '乾乾淨淨，客官請坐。'], oops: ['哎，水桶被尾巴掃倒了。', '地上濕了一片……我可不拖地喔。'], re: 'stomp', em: 'anger' },
    tired: ['呵……今天的客人，比狐林的狐狸還難纏。', '尾巴都累得拖在地上了……'],
  },
  tie: {
    cook:    { a: 'thumb', say: ['出菜！這火比打鐵的爐子還旺！', '起鍋！火候跟淬火一樣，差一點都不行。'], oops: ['火太旺了……這鍋跟煉廢的鐵一樣。', '燒焦了，我重來！打鐵也是一錘一錘試出來的。'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'hop', say: ['來了來了！熱的！', '菜到！我跑得比風箱還快！'], pickup: ['來了來了！', '菜好了？我來！'], oops: ['哎呀，我力氣太大了……', '捏碎了……我以為是鐵盤子……'], re: 'head', em: 'sweat' },
    desk:    { a: 'tally', arrive: ['客官請進！'], checkin: ['門閂是我打的，晚上鎖好就放心睡。'], bye: ['慢走！刀鈍了記得拿來磨！'], oops: ['算帳比看火候難多了……', '錢數錯了……我只會數錘子。'], re: 'slump', em: 'swirl' },
    cleaner: { a: 'flex', say: ['擦好了！亮得能照人！', '跟磨刀一樣，越擦越亮！'], oops: ['水桶的提把被我拔斷了……', '力氣太大，水全潑出去了！'], re: 'cover', em: 'bang' },
    tired: ['手比掄了一天鍛鎚還痠……', '眼睛快睜不開了……'],
  },
  xuan: {
    cook:    { a: 'think', say: ['出菜！貧道掐指一算，這盤很好吃。', '起鍋！跟煉丹差不多嘛。'], oops: ['這……一定是有妖氣作祟！', '丹爐都炸過好幾次，鍋子燒焦也是常有的事……'], re: 'jump', em: 'bang' },
    waiter:  { a: 'hop', say: ['菜來了，貧道保證沒在上面畫符。', '福生無量，客官請慢用。'], pickup: ['菜好了？貧道這就送去。', '讓讓，貧道端菜，不畫符。'], oops: ['無量天尊……盤子破了。', '貧道的步法還要再練……'], re: 'bow', em: 'sweat' },
    desk:    { a: 'tally', arrive: ['福生無量……客官請進！'], checkin: ['房門上貼了鎮宅符，客官放心睡。'], bye: ['慢走，貧道祝客官一路平安。'], oops: ['怪了，這帳本是不是被下了迷魂咒……', '貧道算命都比算帳準……'], re: 'head', em: 'swirl' },
    cleaner: { a: 'fu', say: ['桌面乾淨了，邪氣全消。', '擦一遍，再貼一道清淨符。'], oops: ['水桶是被陰風吹倒的！', '貧道的桃木劍拿來當拖把……好像不太對。'], re: 'freeze', em: 'gloom' },
    tired: ['貧道的元氣……快用光了……', '無量天尊，腿都軟了……'],
  },
  jinling: {
    cook:    { a: 'carve', say: ['出菜！這可是本小姐的手藝。', '擺盤要是走樣一點點，我就重做。'], oops: ['不、不是燒焦！是故意做的焦香！', '……今天的鍋不聽話。重來。'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'tray', say: ['菜來了，好好吃，不准剩。', '這道是我做的。……吃完要說好吃。'], pickup: ['我來端。別碰壞我的擺盤。', '讓開，菜要涼了。'], oops: ['盤子自己滑的！……好啦，我賠。', '……別看了，再端一份就是了。'], re: 'shrug', em: 'anger' },
    desk:    { a: 'hips', arrive: ['來了就坐，別站在門口擋路。'], checkin: ['房間我親自看過了，乾淨得很。'], bye: ['慢走。……下回記得再來。'], oops: ['金鼎樓的帳房從來不讓我碰算盤……', '我把房錢寫到菜錢那邊去了……不准說出去。'], re: 'head', em: 'swirl' },
    cleaner: { a: 'twirl', say: ['哼，桌子擦得比金鼎樓還亮。', '我在金鼎樓從來沒擦過桌子。……擦好了。'], oops: ['水、水桶怎麼這麼重！', '鞋子濕了……我的繡花鞋……'], re: 'slump', em: 'tear' },
    tired: ['我、我才不累……', '……就坐一下，一下就好。'],
  },
  shenyan: {
    cook:    { a: 'sniff', say: ['出菜。辣油加了兩勺。', '起鍋，火候照規矩來。'], oops: ['焦了。這盤記一筆，重做。', '……下次火小一點。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'scan', say: ['菜到了。慢用。', '客官的菜，一道不差。'], pickup: ['我去端。', '菜好了，我送過去。'], oops: ['盤子破了，我賠。', '是我手慢了，不關客官的事。'], re: 'bow', em: 'dots' },
    desk:    { a: 'ruler', arrive: ['客官請進。報一下名字。'], checkin: ['房號記好了，夜裡有事敲櫃檯。'], bye: ['慢走，路上注意扒手。'], oops: ['……帳不對，我查查是哪一筆。', '……找給客官的錢，我當成證物收起來了。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['桌子擦好了，沒有留下一點痕跡。', '清理完畢，下一桌。'], oops: ['水桶倒了。現場我來收拾。', '……地上滑，小心。'], re: 'kneel', em: 'dots' },
    tired: ['查案三天三夜都沒這麼累……', '……眼睛有點花。'],
  },
  ruyan: {
    cook:    { a: 'thumb', say: ['出菜！欲知滋味如何，請客官親口嚐！', '這盤菜，夠我說上一回書。'], oops: ['哎呀，這一回叫「火燒連鍋」……', '燒焦了！這段就當沒說過，重來！'], re: 'cover', em: 'bang' },
    waiter:  { a: 'spin', say: ['菜來了！客官且聽，這道菜大有來頭……', '慢用慢用，吃完再聽我說一段。'], pickup: ['來也！菜要上桌，書也要開講！', '借過借過，好戲要上場了！'], oops: ['啪！好一個「摔盤驚堂」……', '說書的手只拍醒木，不端盤子啊……'], re: 'shrug', em: 'sweat' },
    desk:    { a: 'gavel', arrive: ['客官請進！今天說到緊要處，來得正好！'], checkin: ['樓上雅房一間，睡前還能聽我說一段。'], bye: ['客官慢走，欲知後事，明日請早！'], oops: ['帳算岔了，比說書說岔了還糗。', '咦，這數目跟昨天說的書一樣，對不上。'], re: 'head', em: 'swirl' },
    cleaner: { a: 'twirl', say: ['桌子擦好了，客官請上座！', '一擦、二抹、三收拾，乾淨！'], oops: ['水桶翻了，好一場「水漫金山」！', '地上一片汪洋……'], re: 'jump', em: 'sweat' },
    tired: ['嗓子都說啞了……', '今天這一回……說不下去了……'],
  },
  aishan: {
    cook:    { a: 'spice', say: ['出菜！孜然多撒一把，兄弟！', '烤好囉！香得沙漠裡的駱駝都會回頭！'], oops: ['哎呀，烤過頭了！沙漠的太陽都沒這麼兇！', '焦了，這塊我自己吃！'], re: 'shrug', em: 'sweat' },
    waiter:  { a: 'tray', say: ['兄弟，菜來了，大口吃！', '肉是剛烤的，配饢最好吃！'], pickup: ['來了兄弟！肉要趁熱！', '讓讓，烤肉來囉！'], oops: ['哎呀，盤子跟駱駝一樣，會跑！', '沒關係沒關係，我再端一份！'], re: 'jump', em: 'bang' },
    desk:    { a: 'wave', arrive: ['歡迎歡迎！進來就是朋友！'], checkin: ['房間有床有被，比沙漠的帳篷舒服多了！'], bye: ['慢走，朋友！下次帶兄弟一起來！'], oops: ['咦，我的算盤只會算羊……', '多找了錢？就當交個朋友！'], re: 'head', em: 'q' },
    cleaner: { a: 'flex', say: ['擦好了！比沙漠裡的月亮還亮！', '桌子乾淨了，兄弟坐！'], oops: ['水灑了！在沙漠這可是要命的事！', '哎呀，可惜了這桶水……'], re: 'cover', em: 'bang' },
    tired: ['比在沙漠裡走三天還累……', '兄弟，給我一碗茶……'],
  },
  yan: {
    cook:    { a: 'sniff', say: ['出菜。火候剛好，不多不少。', '起鍋。這一刀切得還算整齊。'], oops: ['……分心了。重來。', '好久沒碰過鍋鏟，手生。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'salute', say: ['菜到了。慢用。', '趁熱。'], pickup: ['我去。', '……讓一下。'], oops: ['……盤子沒拿穩。我的錯。', '劍接得住，盤子倒是接不住。'], re: 'kneel', em: 'dots' },
    desk:    { a: 'cool', arrive: ['進來吧。'], checkin: ['樓上。夜裡別吵。'], bye: ['走好。'], oops: ['數錯了。……再數一次。', '……算盤珠子撥飛了一顆。我去撿。'], re: 'bow', em: 'dots' },
    cleaner: { a: 'twirl', say: ['擦好了。', '一抹就乾淨，跟收劍一樣。'], oops: ['……水桶倒了。', '地濕了，走路小心。'], re: 'shrug', em: 'dots' },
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
    waiter:  { a: 'flex', say: ['讓開讓開，吾送菜來了！', '客官！此菜由吾親送，還不快吃！'], pickup: ['讓開讓開，吾來送菜！', '菜呢？吾來取！'], oops: ['吾……吾只是輕輕一碰！', '盤子不經打！吾再端一份來！'], re: 'head', em: 'sweat' },
    desk:    { a: 'hips', arrive: ['客官請進！吾來帶位！'], checkin: ['樓上客房有吾守著，誰敢放肆！'], bye: ['慢走！下回再來，吾還在這裡！'], oops: ['這算盤比方天畫戟難使多了！', '吾撥了半天，只算出個「一」……'], re: 'freeze', em: 'swirl' },
    cleaner: { a: 'thumb', say: ['吾擦過的桌子，桌子都怕了！', '一張！兩張！吾擦得比打仗還快！'], oops: ['桶子太小，吾一碰就翻了！', '水……水自己跑出來的！'], re: 'jump', em: 'bang' },
    tired: ['吾……吾還能再戰……', '端了一整天，吾的手都麻了……'],
  },
  yaoguang: {
    cook:    { a: 'think', say: ['出菜！我照著北斗的順序放調料。', '好了！原來人間的菜會冒煙。'], oops: ['它變成黑色的了……是我把它燒成夜空了嗎？', '原來火太大，菜會哭。'], re: 'freeze', em: 'q' },
    waiter:  { a: 'spin', say: ['菜來了，請慢用！我學會說這句了。', '這盤是熱的喔，星宮的東西都是冷的。'], pickup: ['我來端！這次會好好用腳走。', '菜好了嗎？我送過去！'], oops: ['盤子碎了……人間的東西好容易壞。', '對不起，我還不太會用腳走路……'], re: 'cover', em: 'tear' },
    desk:    { a: 'stars', arrive: ['歡迎光臨！今晚的星星很亮喔。'], checkin: ['樓上的窗子看得到北斗，第六顆最亮。'], bye: ['慢走，路上有星星照著。'], oops: ['人間的數字會跑來跑去……', '算盤的珠子被我排成北斗了……要重來嗎？'], re: 'head', em: 'swirl' },
    cleaner: { a: 'hum', say: ['擦好了，跟星宮的地板一樣亮。', '桌子乾淨了，可以照出星星了。'], oops: ['水流到地上了……像銀河一樣。', '原來水桶會倒。我記住了。'], re: 'kneel', em: 'dots' },
    tired: ['原來人間的累，是這種感覺……', '腳好重……星宮裡不用走路的……'],
  },
  baizhi: {
    cook:    { a: 'pound', say: ['出菜。加了一味山藥，顧胃。', '起鍋。這道吃了，晚上睡得好。'], oops: ['焦了。焦的東西傷胃，不能端出去。', '……火候跟煎藥一樣，差一點就毀了。'], re: 'slump', em: 'dots' },
    waiter:  { a: 'think', say: ['菜到了。慢慢嚼，別囫圇吞。', '這位客官臉色發黃，多喝兩口湯。'], pickup: ['我來端。', '菜好了，我送過去，順便看看客人的氣色。'], oops: ['手滑了。沒傷到人就好。', '先別動，地上有碎片。'], re: 'kneel', em: 'sweat' },
    desk:    { a: 'tally', arrive: ['進來吧。哪裡不舒服可以說。'], checkin: ['房裡有熱水，泡個腳再睡。'], bye: ['慢走，記得少喝酒。'], oops: ['數錯了。抓藥從來沒錯過的……', '我把房錢寫成藥方了。等我一下，重寫。'], re: 'freeze', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦乾淨了。桌子不乾淨，客人會吃壞肚子。', '用熱水燙過，比較乾淨。'], oops: ['水桶倒了。誰都別過來。', '地滑，小心跌倒。'], re: 'shrug', em: 'sweat' },
    tired: ['……我也該替自己把個脈了。', '有點累。喝碗湯就好。'],
  },
  moyu: {
    cook:    { a: 'sniff', say: ['出菜。山裡的獵物，這樣做最香。', '起鍋。肉烤得剛好。'], oops: ['火太大……跟在山裡烤的不一樣。', '焦了。再來一次。'], re: 'freeze', em: 'sweat' },
    waiter:  { a: 'scan', say: ['菜到了。', '慢用。'], pickup: ['……我去。', '菜好了。'], oops: ['……盤子沒拿穩。', '在山裡沒端過盤子。'], re: 'shrug', em: 'dots' },
    desk:    { a: 'tally', arrive: ['……請進。'], checkin: ['樓上。窗子朝山。'], bye: ['慢走，天黑別走山路。'], oops: ['數目……不對。', '我只會數腳印，不會數錢。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。', '跟擦弓一樣，要順著紋路擦。'], oops: ['水桶倒了。', '……我來收拾。'], re: 'kneel', em: 'dots' },
    tired: ['……累了。', '比追一整天的獵物還累。'],
  },
  aniu: {
    cook:    { a: 'gobble', say: ['出菜！俺先替客官試過了，好吃！', '起鍋！這一鍋夠俺吃三碗。'], oops: ['燒黑了……俺光顧著聞香。', '俺把火當成碼頭的爐子燒了……'], re: 'head', em: 'sweat' },
    waiter:  { a: 'flex', say: ['菜來了！俺一次端八碗都不灑！', '客官，菜到了，趁熱吃！'], pickup: ['俺來端！', '菜好了？俺一次端兩盤！'], oops: ['俺端碗比扛米袋還難……', '碎了！俺賠！扣俺的工錢吧！'], re: 'bow', em: 'bang' },
    desk:    { a: 'wave', arrive: ['客官請進！行李俺來扛！'], checkin: ['行李俺扛上去了，客官空手上樓就行。'], bye: ['慢走！要扛東西再叫俺！'], oops: ['俺數到三就亂了……', '錢少了？俺……俺再數一次。'], re: 'freeze', em: 'swirl' },
    cleaner: { a: 'hop', say: ['擦好了！一口氣擦三張！', '俺擦得乾乾淨淨！'], oops: ['水桶太輕，俺一甩就飛了！', '哎呀，水全灑了，俺來拖！'], re: 'jump', em: 'sweat' },
    tired: ['俺……俺餓得沒力氣了……', '扛米袋都沒這麼累……'],
  },
  sunpo: {
    cook:    { a: 'brew', say: ['出菜囉，婆婆熬的湯，喝了暖胃。', '慢火燉出來的，急不得。'], oops: ['老了老了，眼睛花，火沒看住……', '焦了，婆婆再燉一鍋。'], re: 'slump', em: 'sweat' },
    waiter:  { a: 'fan', say: ['菜來囉，慢慢吃，別噎著。', '趁熱吃，涼了就不香了。'], pickup: ['來囉，婆婆來端。', '慢點慢點，老婆子走不快。'], oops: ['哎喲，手一抖……老骨頭不中用了。', '碎碎平安，碎碎平安。'], re: 'cover', em: 'bang' },
    desk:    { a: 'tally', arrive: ['客官進來歇歇腳，先喝碗茶。'], checkin: ['被子婆婆曬過了，暖和得很。'], bye: ['路上小心，有空再來喝茶。'], oops: ['老眼昏花，看錯數目了……', '哎呀，那位是來問路的，婆婆收人家錢做什麼喲。'], re: 'head', em: 'dots' },
    cleaner: { a: 'hum', say: ['擦好囉，乾乾淨淨才好待客。', '桌子擦亮了，看了心情也好。'], oops: ['水桶打翻了……婆婆慢慢收。', '哎喲，這腰……'], re: 'kneel', em: 'sweat' },
    tired: ['哎喲，這把老骨頭……', '老婆子得坐下來歇歇……'],
  },
  haire: {
    cook:    { a: 'sniff', say: ['出菜。魚說，這樣煮剛好。', '好了。湯的顏色，跟海一樣。'], oops: ['焦了……以前也焦過一次，我記得。', '火跟浪一樣，不容易看住。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'hum', say: ['菜來了。慢慢吃。', '這道湯，是照著海邊的做法。'], pickup: ['我去端。', '菜好了，我送過去。'], oops: ['盤子碎了。碎掉的聲音，跟浪打在礁石上一樣。', '……我會記得，下次走慢一點。'], re: 'kneel', em: 'dots' },
    desk:    { a: 'lantern', arrive: ['進來吧。外面黑，這裡有燈。'], checkin: ['樓上的燈我點好了。'], bye: ['慢走。認得回來的路就好。'], oops: ['數字……我記得很多事，可是不記得數字。', '……我一直在看門口的燈，忘了收錢。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。', '桌面亮了，像退潮以後的沙灘。'], oops: ['水灑了……像漲潮。', '……我去拿布。'], re: 'shrug', em: 'dots' },
    tired: ['……有點累。很久以前，也這樣累過。', '眼皮好重……'],
  },
  mohui: {
    cook:    { a: 'think', say: ['出菜。跟昨天那盤不一樣，比較好。', '起鍋。今天的火候，是今天的。'], oops: ['焦了。……鏡子裡照不出這種事。', '這盤留著，給明天的我記取教訓。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'salute', say: ['菜到了，請慢用。', '這道菜只有現在最好吃。'], pickup: ['我去端。', '菜好了。現在送，剛好。'], oops: ['碎了。……碎了就回不去了。', '我再端一份，這次會不一樣。'], re: 'slump', em: 'gloom' },
    desk:    { a: 'mirror', arrive: ['歡迎。進門的人，第一眼看到的都是「現在」。'], checkin: ['房間在樓上。鏡子我擦過了。'], bye: ['慢走，明天見。'], oops: ['鏡子照得出從前，照不出算錯的地方。', '收進來跟找出去，我看成反的了。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。桌面照得出人影。', '乾淨了。跟擦鏡子一樣。'], oops: ['水桶倒了。地上全是我的影子……', '……地上多了一面很大的鏡子。'], re: 'kneel', em: 'dots' },
    tired: ['累了……明天會好一點。', '鏡子裡的我，看起來很累。'],
  },
  tiangu: {
    cook:    { a: 'stir', say: ['出菜！甜不甜？甜就對了！', '好囉！糖分三次下，甜才是活的。'], oops: ['糖燒焦了……變苦的了！', '哎呀，糖水鋪的老招牌砸了……'], re: 'cover', em: 'bang' },
    waiter:  { a: 'hop', say: ['菜來囉！吃完還有糖水喔！', '趁熱吃，不夠甜再跟我說！'], pickup: ['來囉！讓一讓！', '菜好了？我來端！'], oops: ['哎呀！碗飛出去了！', '沒事沒事，本姑娘再盛一碗！'], re: 'jump', em: 'sweat' },
    desk:    { a: 'wave', arrive: ['歡迎光臨！先來碗糖水嗎？'], checkin: ['房裡放了一碟糖，睡前吃一顆。'], bye: ['慢走！嘴巴甜甜的回家！'], oops: ['算錯了？我只會算糖要幾錢……', '糟糕，我把糖當成銅錢找出去了！客官還說謝謝！'], re: 'shrug', em: 'sweat' },
    cleaner: { a: 'hum', say: ['擦好囉，一點黏黏的都沒有！', '乾淨！跟我的銅鍋一樣亮！'], oops: ['水灑了！還好不是糖水……', '腳底滑了一下……'], re: 'head', em: 'bang' },
    tired: ['糖水……誰給我一碗糖水……', '腳好痠……'],
  },
  hailao: {
    cook:    { a: 'flex', say: ['出菜！老子在船上燒的，都沒這麼香！', '起鍋！海上的人，吃的就是一口鮮！'], oops: ['燒焦了！比遇上大風浪還糟！', '老子火開太猛了，重來！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'tray', say: ['菜來了！大口吃，大口喝！', '客官請！這魚比東海的還鮮！'], pickup: ['來了！老子端菜跟掌舵一樣穩！', '讓開讓開！熱菜！'], oops: ['盤子落海囉！哈哈……不對，要賠的。', '老子的手比船槳粗，端不了細碗。'], re: 'head', em: 'sweat' },
    desk:    { a: 'salute', arrive: ['客官請進！上船……不對，進店！'], checkin: ['樓上的床不會晃，客官睡得穩！'], bye: ['慢走！一路順風！'], oops: ['老子看海圖從沒錯過，看帳本就錯了！', '這銅錢是老子的還是客官的？混在一塊了！'], re: 'shrug', em: 'bang' },
    cleaner: { a: 'twirl', say: ['甲板……不對，桌子擦好了！', '擦得跟船頭一樣亮！'], oops: ['水桶翻了！比船艙進水還糟！', '哈哈，就當是浪打上來了！'], re: 'jump', em: 'sweat' },
    tired: ['老子在船上三天不睡都沒這麼累……', '腿軟了，比暈船還難受……'],
  },
  zhongwan: {
    cook:    { a: 'tally', say: ['出菜。剛好一炷香的時間。', '起鍋。菜也是有時辰的。'], oops: ['焦了……時辰沒算準。', '我在想別的事，忘了看火。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'hum', say: ['菜到了，請慢用。', '趁熱。過了這個時辰就涼了。'], pickup: ['我去端。', '菜好了，趁熱送過去。'], oops: ['……好大聲。有沒有人被吵醒？', '對不起，我再端一份。'], re: 'slump', em: 'tear' },
    desk:    { a: 'bell', arrive: ['歡迎光臨。現在是好時辰。'], checkin: ['樓上。半夜我會小聲報更，不吵人。'], bye: ['慢走。明天記得再來。'], oops: ['數錯了……我只會數更次。', '我把現在的時辰寫到房錢那一格了……'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。今天第九張。', '乾淨了。昨天的痕跡都沒了。'], oops: ['水桶倒了。……地上映著燈。', '我去拿布，等我一下。'], re: 'kneel', em: 'dots' },
    tired: ['今天好長……', '……眼睛有點睜不開了。'],
  },
  guqu: {
    cook:    { a: 'hum', say: ['出菜。鍋鏟的節奏剛好。', '起鍋，這一段收得乾淨。'], oops: ['焦了……這個音走調了。', '火候跟拍子一樣，搶了半拍。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'spin', say: ['菜到了，請慢用。', '腳步跟著拍子走，一滴都沒灑。'], pickup: ['鍋鏟停了，菜好了吧。我去端。', '我去端。'], oops: ['這一聲，進得早了半拍。', '碎盤子的聲音……不在調上。'], re: 'head', em: 'sweat' },
    desk:    { a: 'pipa', arrive: ['歡迎，請進。'], checkin: ['樓上安靜，可以好好睡。'], bye: ['慢走，路上聽聽風聲。'], oops: ['算盤的聲音我聽得懂，數目我聽不懂……', '差五文。就像少了一個音。'], re: 'shrug', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。抹布擦過的聲音很好聽。', '乾淨了，下一桌。'], oops: ['水桶倒了，好響的一聲。', '……這一聲不在拍子上。'], re: 'jump', em: 'bang' },
    tired: ['耳朵裡全是碗盤的聲音……', '手指都麻了……'],
  },
  hongxiao: {
    cook:    { a: 'hips', say: ['出菜！做菜也要有架勢。', '起鍋！這一翻，跟轉身一樣漂亮。'], oops: ['焦了……今天的鍋跟我不合拍。', '哼，重做就重做！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'ribbon', say: ['菜來了！看我一個轉身，一滴都不灑！', '慢用！我親自端的。'], pickup: ['菜好了？我來！', '讓開，我轉過去！'], oops: ['轉太快了……盤子飛了。', '地板太滑！……好啦，是我轉太快。'], re: 'head', em: 'sweat' },
    desk:    { a: 'fan', arrive: ['來了？進來吧，今天有好看的。'], checkin: ['樓上的房間，窗子正對戲台。'], bye: ['慢走，下回來看我跳舞。'], oops: ['算帳又不是跳舞，數這麼多做什麼……', '少收了？……誰叫那位客官一直誇我跳得好！'], re: 'shrug', em: 'anger' },
    cleaner: { a: 'spin', say: ['擦好了，連桌腳都擦了。', '一轉身，桌子就乾淨了！'], oops: ['水桶被我的裙襬掃倒了。', '腳尖濕了……我最討厭濕鞋子。'], re: 'jump', em: 'bang' },
    tired: ['腳好痠……今晚跳不動了。', '裙子都被汗濕了……'],
  },
  xiaoqi: {
    cook:    { a: 'juggle', say: ['出菜！看我拋鍋……開玩笑的！', '起鍋！飛刀切菜，又快又準！'], oops: ['拋太高了……菜掉進灶裡了。', '焦了！這招叫「火中取栗」，失敗的那種。'], re: 'head', em: 'sweat' },
    waiter:  { a: 'tray', say: ['菜來囉～接好！……放桌上了啦。', '慢用！要不要看我頂碗？'], pickup: ['來囉～看我單手端三盤！', '菜好了？接住……開玩笑的！'], oops: ['頂碗失手了……這招明明練了好多遍。', '啪啦！這不是表演的一部分……'], re: 'jump', em: 'bang' },
    desk:    { a: 'wave', arrive: ['客官請進～裡面有好吃的，還有好看的！'], checkin: ['房間在樓上，要不要看我翻跟斗上樓？'], bye: ['慢走～下回來看我吞火！'], oops: ['銅板拋著拋著就少了一個……', '咦，這是障眼法嗎？錢不見了。'], re: 'shrug', em: 'swirl' },
    cleaner: { a: 'twirl', say: ['擦好了！看我抹布轉圈圈！', '一、二、三，乾淨！'], oops: ['抹布甩太遠，水桶也跟著翻了。', '哎呀，這招沒練過！'], re: 'cover', em: 'sweat' },
    tired: ['翻不動了……', '連拋銅板的力氣都沒了……'],
  },
  qiushui: {
    cook:    { a: 'sniff', say: ['出菜。魚很新鮮。', '好了。'], oops: ['焦了。……魚可惜了。', '火太大。'], re: 'freeze', em: 'dots' },
    waiter:  { a: 'tray', say: ['菜到了。', '趁熱吃。'], pickup: ['我去。', '……菜好了。'], oops: ['……盤子滑了。', '我賠。'], re: 'kneel', em: 'dots' },
    desk:    { a: 'tally', arrive: ['……請進。'], checkin: ['樓上。'], bye: ['慢走。明天會起風。'], oops: ['數錯了……', '我不太會算錢，只會算魚。'], re: 'head', em: 'q' },
    cleaner: { a: 'twirl', say: ['擦好了。', '跟補網一樣，一格一格擦。'], oops: ['水桶倒了。', '……我去拿布。'], re: 'shrug', em: 'dots' },
    tired: ['……累了。', '想回船上睡一覺。'],
  },
  laohuai: {
    cook:    { a: 'sniff', say: ['出菜囉，自家種的菜，甜！', '起鍋，老頭子的手藝也不差吧。'], oops: ['老頭子打了個盹，菜就焦了……', '哎，燒過頭了，可惜了這把菜。'], re: 'head', em: 'sweat' },
    waiter:  { a: 'hum', say: ['菜來了，慢慢吃。', '這是後院剛摘的，嚐嚐。'], pickup: ['來囉，老頭子來端。', '慢著慢著，老頭子腳步慢。'], oops: ['老頭子手腳慢，盤子不等人……', '碎了碎了，歲歲平安。'], re: 'bow', em: 'sweat' },
    desk:    { a: 'doze', arrive: ['客官請進，坐坐坐。'], checkin: ['樓上，窗外看得到果樹。'], bye: ['慢走，有空再來。'], oops: ['老頭子眼花，數錯了……', '錢少了？老頭子剛剛是不是睡著了……'], re: 'freeze', em: 'dots' },
    cleaner: { a: 'twirl', say: ['擦乾淨了，跟除草一樣，一畦一畦來。', '好了，客官坐。'], oops: ['水灑了，正好澆澆地板。', '老骨頭，提不動囉……'], re: 'slump', em: 'sweat' },
    tired: ['老頭子不行囉……', '打個盹……就一下……'],
  },
  huiming: {
    cook:    { a: 'sniff', say: ['出菜。素齋一道，請慢用。', '起鍋。火候到了，心也到了。'], oops: ['阿彌陀佛，貧僧分心了。', '焦了。這也是一種修行。'], re: 'bow', em: 'dots' },
    waiter:  { a: 'palms', say: ['施主請用。', '慢慢吃，每一口都要嚐出滋味。'], pickup: ['貧僧去端。', '阿彌陀佛，菜好了。'], oops: ['阿彌陀佛……盤子破了。', '碎了，也是緣盡了。'], re: 'kneel', em: 'dots' },
    desk:    { a: 'beads', arrive: ['阿彌陀佛，施主請進。'], checkin: ['樓上清靜，施主好好歇息。'], bye: ['施主慢走，一路平安。'], oops: ['貧僧數念珠從不錯，數錢倒錯了。', '貧僧說了一句隨喜就好，那位施主就真的只放了一文。'], re: 'head', em: 'dots' },
    cleaner: { a: 'twirl', say: ['擦好了。掃地也是修行。', '桌面乾淨，心也乾淨。'], oops: ['水桶倒了。……正好洗地。', '阿彌陀佛，貧僧再擦一遍。'], re: 'shrug', em: 'dots' },
    tired: ['阿彌陀佛……貧僧有些乏了。', '貧僧打坐一整天，都沒這麼累。'],
  },
  xueshou: {
    cook:    { a: 'taste', say: ['出菜！本座的菜，吃了就忘不了。', '起鍋。這道菜在總壇，只有宗主吃得到。'], oops: ['焦了？本座從來沒失手過！', '……誰都不准說出去。重做！'], re: 'stomp', em: 'anger' },
    waiter:  { a: 'salute', say: ['菜來了。吃，不准剩。', '本座端的菜，給本座吃乾淨。'], pickup: ['本座去端。', '菜呢？本座親自送。'], oops: ['盤子太脆。不是本座的錯。', '……再端一份。不准笑。'], re: 'freeze', em: 'anger' },
    desk:    { a: 'hips', arrive: ['進來。坐。'], checkin: ['樓上。夜裡不准吵。'], bye: ['走吧。下回再來。'], oops: ['算帳的是本座，錯的是算盤。', '少五文。本座補上，此事到此為止。'], re: 'shrug', em: 'anger' },
    cleaner: { a: 'flex', say: ['擦好了。一塵不染。', '本座擦的桌子，誰敢弄髒。'], oops: ['水桶翻了……本座的手勁太大。', '哼，再提一桶來。'], re: 'kneel', em: 'anger' },
    tired: ['本座……才不會累。', '……坐一下。誰都不准看。'],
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
      front(d) { const w = Math.floor(d.t * 6) % 2, c = d.look.accent || '#c8a050'; const [hx, hy] = d.arm('L', -6, -9 - w); d.u(c, hx - 2, hy - 3, 4, 1); d.u(c, hx - 1, hy - 2, 3, 1); d.u(shade(c, -0.3), hx, hy - 1); } },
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
    ruyan: { a: 'p157_tale', b: 'fan', say: ['話說那天夜裡，祕境深處亮起了一雙眼睛——', '啪！欲知後事如何，且聽下回分解！', '這一段是我們客棧的人親眼看到的，一個字都沒編！', '前面那桌的大哥，筷子先放下，這段最精彩！'] },
    hongxiao: { a: 'p157_dance', b: 'hips', say: ['看好了，這一轉只跳一次。', '哼，叫好聲太小了，再大聲一點！', '鼓點跟上！……算了，我自己數拍子。', '紅裙轉起來的時候，誰都不准眨眼。'] },
    xiaoqi: { a: 'p157_juggle', b: 'hop', say: ['三個碗、四個碗……各位看好，第五個要上去了！', '陸家班的頂碗功夫，獨此一家！', '叫一聲好，碗就再疊高一層！', '哎、哎……穩住了！一個都沒摔！'] },
    guqu: { a: 'p157_pipa', b: 'salute', say: ['這一曲叫《暮歸》，各位邊吃邊聽就好。', '有人拿筷子敲碗打拍子，打得還不錯。', '方才那一下彈錯了……沒關係，接著往下彈。', '店裡的聲音很好聽，我把它們彈進曲子裡了。'] },
    haire: { a: 'p157_sing', b: 'wave', say: ['這是漁村的歌。船回來的晚上，大家都唱這一首。', '浪靜了，風也停了……各位慢慢吃。', '燈還亮著，出海的人就找得到路回家。', '再唱一段吧。這首歌，我在燈塔上唱了很久。'] },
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
      return `<button class="gt158-slot full tb${Tier.tool(t)}" data-act="gt160Pick" data-i="${i}" title="${U.esc(d.desc)}（點一下更換）">${Gather158.icon(t, 24)}<span><b>${d.name}</b><small>${d.desc}</small></span><i>更換</i></button>`;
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
        : at >= 0 ? `<button class="btn sm" disabled>裝在第 ${at + 1} 格</button>`
        : `<button class="btn sm primary" data-act="gt160Put" data-t="${t}" data-i="${i}">${cur ? '換上' : '裝上'}</button>`;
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
    return `<div class="shop-item">${Gather158.icon(t, 28)}<div><b>採集・${d.name}</b>${Tier.toolBadge(t)}<small>${d.desc}</small></div><button class="btn sm" data-act="buyTool" data-id="${t}" ${G.money < d.price ? 'disabled' : ''}>${d.price} 文</button></div>`;
  },
  forSale(tier) { const m = State.month(); return Object.keys(TOOLS).filter(t => Gather158.isG(t) && TOOLS[t].g158.shop && (TOOLS[t].tier || 1) === tier && m >= TOOLS[t].g158.shop && !G.tools.includes(t)); },
  shopHTML() {
    if (!Gather158.unlocked()) return '';
    const L = Gather158.forSale(1);
    if (!L.length) return '';
    return `<h3 title="裝在「外出」頁，派出去採集的人都會帶著">採集用品</h3><div class="shop-list">${L.map(Gather158.item).join('')}</div>`;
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
      say: [['話說那位大俠拔劍一轉——紅綃姑娘，請！', '轉就轉，看好了，這一劍轉了三圈！'], ['各位客官，這一段打得精不精彩？', '精彩的是我的腳步，說書的只管喊。']] },
    'ruyan+xiaoqi': { name: '說唱帶把戲', act: '說書・雜耍', desc: '說一段、耍一段，客人笑得忘了催菜：菜錢 +5%、耐心 +10%', bill: 0.05, calm: 0.10, fx: [['bowl', '#f4f0e8']],
      say: [['那妖怪一口氣吐出三團火——', '三團是吧？來，三個碗一起上去！'], ['小七，說好了這一段要摔一個碗的。', '柳姊，碗一個都不能摔，摔了要扣工錢！']] },
    'ruyan+guqu': { name: '彈詞', act: '琵琶說書', desc: '琵琶配說書，像大城裡的書場：菜錢 +6%，闊客常來', bill: 0.06, rich: 0.2, fx: [['notes', '#ffe890']],
      say: [['顧先生，這一段要彈得急一點。', '好。刀光劍影，就這個快慢。'], ['欲知後事如何——', '……且聽下一曲。']] },
    'ruyan+haire': { name: '海上奇譚', act: '說書・漁歌', desc: '說海上的故事，配一段漁歌：菜錢 +5%，想留宿的客人變多', bill: 0.05, stay: 0.10, fx: [['wave', '#7ac0f0']],
      say: [['那一夜海上起了大浪，船上只看得見一盞燈——', '那盞燈，是我點的。'], ['海若姑娘，這段故事是真的嗎？', '一半是真的。另一半，柳姑娘說得比較好聽。']] },
    'hongxiao+xiaoqi': { name: '班子重開鑼', act: '舞・雜耍', desc: '戲班散了，兩個人的戲沒散：小費 +12%、耐心 +8%、客人更滿意', tip: 0.12, calm: 0.08, sat: 3, fx: [['bowl', '#f4f0e8'], ['petal', '#f06878']],
      say: [['小七，拍子跟上！', '跟著呢！紅綃姊轉一圈，我疊一個碗！'], ['以前在班子裡，就是這樣一搭一唱的。', '班子散了，戲還沒散。各位，叫聲好吧！']] },
    'hongxiao+guqu': { name: '霓裳羽衣', act: '琵琶伴舞', desc: '琵琶聲裡一團紅影：小費 +12%，闊客常來', tip: 0.12, rich: 0.15, fx: [['petal', '#f06878'], ['notes', '#9ad8ff']],
      say: [['彈快一點，我還沒轉夠。', '再快，琵琶弦要斷第二根了。'], ['這一曲叫什麼？', '還沒取名。等紅綃姑娘跳完再取。']] },
    'hongxiao+haire': { name: '浪裡紅裙', act: '漁歌伴舞', desc: '收網的歌配上紅裙：小費 +12%，住客心情變好', tip: 0.12, lodge: 3, fx: [['wave', '#7ac0f0'], ['ribbon', '#e04858']],
      say: [['海若，唱一首能跳的。', '那就唱收網的歌吧。網收得快，腳步也要快。'], ['漁歌也能跳舞？', '船上的人收完網，也是這樣跳的。']] },
    'xiaoqi+guqu': { name: '碗碗合拍', act: '琵琶・頂碗', desc: '一個碗一個音：耐心 +12%，闊客常來', calm: 0.12, rich: 0.12, fx: [['bowl', '#f4f0e8'], ['notes', '#ffe890']],
      say: [['顧先生，彈慢一點，碗要掉了！', '慢不了。這一段本來就是這個拍子。'], ['一個碗一個音，各位聽得出來嗎？', '……第三個碗，音準了。']] },
    'xiaoqi+haire': { name: '漁燈雜耍', act: '漁歌・拋碗', desc: '漁燈照著飛起來的碗：耐心 +10%，住客心情變好', calm: 0.10, lodge: 3, fx: [['glow', '#ffd070'], ['bowl', '#f4f0e8']],
      say: [['海若姊，漁燈借我拋一下？', '不行。燈一熄，出海的人就找不到路了。'], ['碗疊得跟燈塔一樣高，算不算數？', '算。可是燈塔不會晃。']] },
    'guqu+haire': { name: '琴歌相和', act: '琵琶・漁歌', desc: '天上的琴配海上的歌：客人更滿意、住客心情變好，闊客常來', sat: 4, lodge: 4, rich: 0.1, fx: [['glow', '#bfe8ff'], ['notes', '#9ad8ff'], ['wave', '#7ac0f0']],
      say: [['海若姑娘，這一段由妳起頭。', '好。浪聲先來，琵琶再跟上。'], ['天上沒有這樣的歌。', '海上也沒有這樣的琴。各位慢慢吃。']] },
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
      g.globalAlpha = 0.16 + 0.08 * Math.sin(t * 2);
      g.fillStyle = c; g.beginPath(); g.ellipse((a.x + b.x) / 2, a.y - 8, (b.x - a.x) / 2 + 9, 10, 0, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1;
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
    ruyan: ['後來呢？那雙眼睛到底是什麼？', '這段我上次聽過，再聽一次還是起雞皮疙瘩。', '說得真好，菜涼了都沒發現。', '她說是客棧的人親眼看到的……真的假的？', '醒木一拍，我的筷子都掉了。'],
    hongxiao: ['好！再轉一圈！', '那裙子轉起來像一朵花。', '這舞跳得，連跑堂的都看呆了。', '我剛剛叫好叫得太小聲，她瞪了我一眼。', '腳步那麼快，怎麼都不會亂？'],
    xiaoqi: ['五個碗！真的疊上去了！', '別掉、別掉……好！', '飛刀那一下，我心都跳到喉嚨了。', '那盤子轉得比我家的磨盤還穩。', '小兄弟好身手，賞！'],
    guqu: ['這曲子聽得人心裡靜下來了。', '我剛剛跟著拍子敲碗，被他聽到了。', '彈得真好……飯都捨不得吃快了。', '這一段像下雨的聲音。', '這首曲子叫什麼？回去想學。'],
    haire: ['這歌聽著，像是在海邊吹風。', '我家鄉也有人唱這種歌……', '唱得好安靜，整間店都不吵了。', '聽著聽著，有點想家了。', '這聲音乾淨得像早上的海。'],
  },
  any: ['好！', '這家店還有表演看，賺到了。', '邊吃邊看，這頓飯吃得真舒服。'],
  duo: ['兩個人一起上台，今天來對了！', '一搭一唱的，比戲班子還熱鬧。', '這兩位配合得真好，像排練了好多年。'],
  type: {
    farmer: ['俺砍一天柴，就是為了這一刻。', '好看！比村裡廟會還好看！'],
    kid: ['哇！再一次！再一次！', '娘，我長大也要上台！'],
    scholar: ['這一幕，回去要寫進文章裡。', '邊吃邊看，這頓飯吃得真風雅。'],
    wanderer: ['好！這一手，江湖上也少見。', '喝酒配戲，痛快！'],
    taoist: ['動中有靜，有點修行的意思。', '貧道看得忘了念經。'],
    merchant: ['有表演看，這頓飯錢花得值。', '這班子要是到京城去，一場能賺不少。'],
    lady: ['好美……回去要說給姊妹們聽。', '早知道有表演，就坐前面一點了。'],
    official: ['嗯，比衙門裡的宴席還熱鬧。', '本官難得看得這麼入神。'],
    critic: ['吃飯配表演……這家店懂得待客。', '戲好菜也好，今天要多寫幾行。'],
    immortal: ['人間的熱鬧，看多少次都不膩。', '這一段……讓老夫想起很久以前的事。'],
    traveler: ['走了這麼遠的路，總算有點樂子。', '這一路上，就這間店有戲看。'],
    escort: ['走鏢這麼多年，頭一回邊吃飯邊看戲。', '好！比鏢局的兄弟們划拳好看多了。'],
    elder: ['好、好，年輕人真有精神。', '我年輕的時候，也愛看這個。'],
    artist: ['同行啊！這一手練了不少年吧。', '我們班子要是有這種角兒，就不愁吃了。'],
    soldier: ['營裡可沒有這種熱鬧。', '看完這段再走，晚一點歸營……應該沒關係吧。'],
    doctor: ['笑一笑、聽聽曲，比吃藥還管用。', '看戲的人，氣色都變好了。'],
    yao: ['人間的人……會在吃飯的時候跳舞？', '好厲害！山上沒有這個！'],
  },
  combo: {
    'artist+xiaoqi': ['這頂碗的功夫，比我們班子的還穩。'],
    'artist+hongxiao': ['這一轉，我練三年也轉不出來。'],
    'kid+xiaoqi': ['我回家也要用碗試試看！……娘會不會打我？'],
    'scholar+guqu': ['這琵琶彈得，比書上寫的還好聽。'],
    'scholar+ruyan': ['這段故事，比我讀過的傳奇還精彩。'],
    'wanderer+ruyan': ['這段江湖事，說得跟真的一樣。'],
    'soldier+ruyan': ['說到打妖怪那段，我的手都握成拳頭了。'],
    'lady+hongxiao': ['那件紅裙真好看，我也想做一件。'],
    'elder+haire': ['這首歌……我老伴以前也會唱。'],
    'traveler+haire': ['聽了這首歌，想早點回家了。'],
    'yao+haire': ['這首歌……好像在山上的時候也聽過。'],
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
  farmer: { chatter: ['下午還要上山，多吃一碗。', '今年雨水多，山上的菇長得好。'], queueWait: ['排隊比砍柴還累。'], star3: ['能吃飽就好。'], noMenu: ['這些菜……俺吃不起。'] },
  kid: { chatter: ['我昨天抓到一隻蟋蟀！', '隔壁的阿花說這裡的點心最好吃。'], queueWait: ['我腳好痠……'], star3: ['還好啦。'], noMenu: ['都沒有甜的……'] },
  scholar: { chatter: ['這裡的燈夠亮，晚上能看書。', '同窗說考前要吃頓好的，討個好兆頭。'], queueWait: ['排隊的時間，夠我再背兩句。'], star3: ['還算可以。'], checkin: ['給我一間有桌子的房，晚上要讀書。'] },
  wanderer: { chatter: ['刀磨好了，飯也要吃好。', '上個月在北邊遇到一頭大熊，差點回不來。'], queueWait: ['排隊？……好吧，到了別人的地方就守別人的規矩。'], star3: ['能下肚就行。'], full: ['沒位子？那改天再來。'] },
  taoist: { chatter: ['這碗湯的火候剛好。', '師父說下山要多看看人間，貧道正在看。'], queueWait: ['排隊也是修心。'], star3: ['平平淡淡，也是一種味道。'], down: ['早課做完了，下樓吃點東西。'] },
  merchant: { chatter: ['這條街的鋪子，租金怕是要漲了。', '南邊的絲綢今年賣得好。'], queueWait: ['排這麼久，我都少談一筆生意了。'], star3: ['這價錢，也就這樣了。'], checkin: ['要一間能鎖門的房，貨在身上。'] },
  lady: { chatter: ['這家店的窗子開得好，風很涼。', '下個月表姊出嫁，我還沒想好送什麼。'], queueWait: ['站久了，鞋子有點磨腳……'], star3: ['還可以吧。'], full: ['人好多呀，下次早點來。'] },
  official: { chatter: ['最近的稅收……算了，吃飯不談公事。', '京城的菜貴，分量又少。'], queueWait: ['本官也得排隊？……好吧，跟百姓一樣排。'], star3: ['還行。'], checkin: ['要一間上房，別讓人打擾。'] },
  critic: { chatter: ['這道菜的刀工，有點東西。', '鹽下得很準，多一分就鹹了。'], queueWait: ['排隊的人多，至少說明這家店有點名氣。'], star3: ['不好不壞，寫兩行就夠了。'] },
  immortal: { chatter: ['人間的茶，有人間的好。', '這條街的人，比上次來的時候多了。'], queueWait: ['等一等也無妨，時間多的是。'], star3: ['人間的菜，七分就很好了。'] },
  traveler: { chatter: ['這張地圖畫錯了，害我多走了半天。', '前面那座橋修好了沒有？'], queueWait: ['走了一天的路，再站一會兒……'], star3: ['填飽肚子就行。'], back: ['外頭風好大，回來喝口熱茶。'] },
  escort: { chatter: ['鏢局的規矩，喝酒不過三碗。', '這趟的貨主很大方，回去分紅包。'], star3: ['能吃就行，走鏢的不挑。'], full: ['沒位子了？兄弟們，換一家。'] },
  elder: { chatter: ['孫子明年就要上學堂了。', '這條街以前有家豆花攤，不知道還在不在。'], queueWait: ['站久了，腰有點受不了……'], star3: ['還好，還好。'], down: ['人老了，天沒亮就醒了。'] },
  artist: { chatter: ['剛剛在鎮口，有個小孩給了我一顆糖。', '下一站去哪裡賣藝，還沒想好。'], queueWait: ['排隊的人這麼多，我在這裡翻個跟斗，賞錢說不定比飯錢多。'], star3: ['還行，能填肚子。'] },
  soldier: { chatter: ['家裡寄信來了，說麥子收得不錯。', '營裡的兄弟要是知道我吃得這麼好，會眼紅的。'], queueWait: ['排隊比站崗還累。'], star3: ['夠飽就行。'] },
  doctor: { chatter: ['吃飯要細嚼慢嚥，對胃好。', '這幾天看了十幾個病人，都是吃壞肚子的。'], queueWait: ['站一站也好，飯前活動一下筋骨。'], star3: ['清淡是清淡了點，對身子好。'] },
  yao: { chatter: ['這個叫「碗」……那個叫「筷子」。我記住了。', '人間的人，吃飯都要講話嗎？'], queueWait: ['人間的人，都這麼喜歡排隊嗎？'], star3: ['……還可以吧，我也不太懂。'], checkin: ['我要一間……有窗子的房，能看到山的那種。'] },
};
for (const k in GUEST_LINES162) {
  const T = GUEST_LINES_BY_TYPE[k] || (GUEST_LINES_BY_TYPE[k] = {});
  for (const key in GUEST_LINES162[k]) T[key] = (T[key] || []).concat(GUEST_LINES162[k][key]);
}
const Word162 = {
  K: { free: 2, per: 0.015, max: 0.10 },
  // 打烊時記下今天沒吃到就走的客人（客滿掉頭、打烊時還在排的不算）
  record(s) {
    const n = (s.lostQ || 0) + (s.lostF || 0) + (s.lostM || 0), K = Word162.K;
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
  fromTable(S, t) {
    if (!Dish163.on(S) || !t || !t.dish163) return;
    const n = t.dish163; t.dish163 = 0;
    if (S.lift && t.x >= SCENE.F2) S.dish.up += n; else S.dish.dirty += n;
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
      S.log('乾淨的碗盤用完了，廚房得等人洗好碗才能出菜。', 'bad');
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
      if (S.cleaners.length && D.clean > 0) return false;   // 有雜役就讓雜役洗，除非乾淨的已經用完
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
  snow: ['外頭下雪了，進來喝碗熱湯暖暖身子！'],
  hot: ['日頭這麼大，進來喝碗涼茶吧！'],
  room: ['樓上還有空房，要住店的這邊請！'],
  dish: ['今天有{dish}，要不要進來嚐嚐？', '剛起鍋的{dish}，香味都飄到街上了！'],
};
// 各人在門口的說法（照 JOB150 櫃檯的口吻）
const DOOR163 = {
  player: ['走過路過，進來坐坐！吃飯住店都有！', '今天的菜剛下鍋，香味都飄到街上了，進來嚐嚐！'],
  lian: ['路過的客官，聞到香味了吧？進來吃一碗嘛！', '今天的湯熬了一早上喔，進來喝一碗？'],
  qing: ['走過路過別錯過！飯菜好吃，還有人保護！', '這位大哥，肚子餓了吧？進來吃飯！'],
  mo: ['過往的客官，在下這裡有熱茶熱飯，進來歇歇腳吧。', '小店雖小，飯菜卻是一等一的，客官請。'],
  miao: ['路過的人～進來吃飯嘛～', '後院的菜今天好新鮮喔，進來吃吃看！'],
  shan: ['路過的！進來吃飯，俺們的飯管飽！', '走累了吧？進來坐，凳子結實得很。'],
  jiu: ['呵呵，這位客官，走那麼快做什麼？進來坐坐。', '天色還早，進來喝杯茶再走吧。'],
  tie: ['進來吃飯！吃飽了才有力氣打鐵……啊不是，趕路！', '客官進來坐！飯菜熱騰騰的！'],
  xuan: ['福生無量，過往的善信，進來用個飯吧。', '客官一臉倦容，進來歇一歇吧。'],
  jinling: ['要吃飯就進來，別在門口張望了。', '看什麼看？進來坐下看菜單比較快。'],
  shenyan: ['路上不太平，天黑前進來吃飯歇腳吧。', '要吃飯的，這邊請。'],
  ruyan: ['各位走過路過，裡面正說到精彩處，進來邊吃邊聽！', '想知道後來怎麼了？進來坐，下回分解就在裡面！'],
  aishan: ['朋友！進來吃飯！今天的烤肉香得很！', '走了那麼遠的路，進來喝口茶吧，朋友！'],
  yan: ['……要吃飯就進來。', '外頭風大，進來吧。'],
  xiefu: ['過往的客官，本店營業中。謝夫，竭誠為您服務。', '客官的肚子在叫了，謝夫聽得到。請入內用餐。'],
  lubu: ['路過的客官！吾在此，進來吃飯保證安全！', '天下第一的跑堂在此，客官請進！'],
  yaoguang: ['路過的人，進來吃飯吧！今晚的星星會很好看喔。', '進來坐嘛，吃完飯我帶大家看星星！'],
  baizhi: ['趕路的人，臉色不太好，進來吃點熱的吧。', '進來歇一下，喝碗湯，比吃藥強。'],
  moyu: ['……裡面有空位。', '……進來吧。'],
  aniu: ['客官挑著擔子累了吧？進來歇歇，擔子俺幫您放好！', '進來吃飯！俺們這裡的飯菜分量足！'],
  sunpo: ['走累了吧？進來喝碗茶，茶不收錢。', '孩子，進來坐坐，喝碗熱茶再走。'],
  haire: ['路上的人，進來吧。這裡有燈，也有熱飯。', '天要暗了，進來吧。'],
  mohui: ['路過的人，進來吧。走過這扇門，就不算錯過了。', '這扇門開著，就是在等人。'],
  tiangu: ['路過的客官～進來吃碗糖水吧！', '今天的甜湯剛熬好喔，進來嚐一口！'],
  hailao: ['喂——路過的！進來吃飯，比船上的伙食好多了！', '客官，靠岸歇歇吧！進來坐！'],
  zhongwan: ['現在進來，正好趕上熱菜。', '時辰剛好，客官進來用飯吧。'],
  guqu: ['路過的客官，進來聽一曲吧，飯菜也不錯。', '裡面有琴有茶，請進。'],
  hongxiao: ['路過的，進來坐吧，待會兒有好看的。', '站在外頭看不清楚的，進來坐前面。'],
  xiaoqi: ['走過路過～進來看看嘛，有好吃的還有好看的！', '客官客官，進來坐嘛～'],
  qiushui: ['……請進，裡面暖和。', '……有空位。'],
  laohuai: ['路過的，進來坐坐，吃碗飯再走。', '慢慢走也會累的，進來歇歇吧。'],
  huiming: ['阿彌陀佛，施主一路辛苦，進來用些齋飯吧。', '施主請進，喝碗茶再上路。'],
  xueshou: ['餓了就進來。', '進來。今天的菜，好吃。'],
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
    const own = DOOR163[w.id];
    if (own && own.length && Math.random() < 0.55) return { L: own };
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
      text: '外面下起雨，老屋頂有一處漏了，水正好滴在一張桌子上。吃飯的樵夫抬頭看了看，說他會補屋頂。',
      choices: [
        { text: '請樵夫上去補，這頓不收錢（-15 文）', fn: () => { ctx.money(-15); ctx.rep(3); ctx.allSat(3); return '樵夫爬上去挪了幾片瓦，下來時渾身溼透，還笑說小事一樁。後來他逢人就說這家店實在。（名聲 +3，在座客人滿意度 +3）'; } },
        { text: '讓力氣大的夥計爬上去', req: () => ctx.bestFloor('str') >= 35, reqText: '需要在場夥計體魄 ≥ 350',
          fn: () => { const w = ctx.bestFloorWorker('str'); ctx.allSat(3); return `${w}扛著梯子爬上屋頂，三兩下就把瓦片蓋好了。樵夫在下面直點頭。（在座客人滿意度 +3）`; } },
        { text: '拿個水桶接著', fn: () => { ctx.allSat(-4); return '水滴進桶裡叮叮咚咚響了一下午，那張桌子也沒人肯坐。（在座客人滿意度 -4）'; } },
      ] }) },

    { id: 'e166_hen', lv: 'low', cond: seated(['kid']), make: (ctx) => ({ title: '溜進來的母雞',
      text: '隔壁人家的母雞從後門溜了進來，在桌子底下鑽來鑽去，咯咯叫個不停。',
      choices: [
        { text: '讓手腳快的夥計去抓', req: () => ctx.bestFloor('speed') >= 35, reqText: '需要在場夥計身法 ≥ 350',
          fn: () => { const w = ctx.bestFloorWorker('speed'); ctx.G.stock.egg = (ctx.G.stock.egg || 0) + 4; return `${w}一個撲身就把母雞抱住了，送回隔壁。過了一會兒，鄰居大嬸提著一籃雞蛋來道謝。（雞蛋 ×4）`; } },
        { text: '讓在座的村童幫忙抓', fn: () => { ctx.allSat(4); ctx.dirtyAll(); return '村童追著雞滿屋子跑，大家看得哈哈大笑。雞是抓到了，空桌上也落滿了雞毛。（在座客人滿意度 +4，空桌都髒了）'; } },
        { text: '開門讓牠自己出去', fn: () => { ctx.G.stock.egg = (ctx.G.stock.egg || 0) + 1; ctx.allSat(-3); return '母雞在店裡晃了好一陣子，還在牆角下了一顆蛋，才慢慢走出門。有幾位客人一直皺著眉頭。（雞蛋 ×1，在座客人滿意度 -3）'; } },
      ] }) },

    { id: 'e166_bench', lv: 'low', cond: seated(['escort', 'soldier', 'farmer'], male), make: (ctx) => ({ title: '坐斷的板凳',
      text: '「喀啦」一聲，一張老板凳被一位壯漢坐斷了，對方一屁股跌在地上，整間店的人都看了過來。',
      choices: [
        { text: '連聲道歉，送一壺酒壓驚（-15 文）', fn: () => { ctx.money(-15); ctx.rep(3); return '壯漢拍拍褲子站起來，喝了口酒就笑了：「你這板凳跟我一樣，都上了年紀。」（名聲 +3）'; } },
        { text: '讓力氣大的夥計當場修好', req: () => ctx.bestFloor('str') >= 30, reqText: '需要在場夥計體魄 ≥ 300',
          fn: () => { const w = ctx.bestFloorWorker('str'); ctx.rep(2); return `${w}找來木條和釘子，敲敲打打幾下就把板凳修好了，還自己坐上去搖了搖。壯漢看了直說這家店實在。（名聲 +2）`; } },
        { text: '請對方賠板凳錢（+10 文）', fn: () => { ctx.money(10); ctx.rep(-2); return '壯漢黑著臉丟下 10 文，飯沒吃完就走了。（+10 文、名聲 -2）'; } },
      ] }) },

    { id: 'e166_rival', lv: 'low', make: (ctx) => ({ title: '對街的麵攤',
      text: '對街新開了一個麵攤，攤主扯著嗓子喊「三文錢一碗」，路過的人都被叫了過去。',
      choices: [
        { text: '讓口才好的夥計站到門口招呼', req: () => ctx.bestFloor('charm') >= 35, reqText: '需要在場夥計口才 ≥ 350',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.boost(); return `${w}站在門口跟路過的街坊有說有笑，好幾個人聊著聊著就進來坐了。（接下來客人變多）`; } },
        { text: '每桌送一碟小菜（-25 文）', fn: () => { ctx.money(-25); ctx.rep(2); ctx.allSat(5); return '在座的客人吃得開心，說對面的麵再便宜，也沒有這碟小菜。（名聲 +2，在座客人滿意度 +5）'; } },
        { text: '各做各的生意', fn: () => '對面喊了一下午，喉嚨都啞了。你這邊來的還是那些熟面孔。' },
      ] }) },

    { id: 'e166_full', lv: 'low', cond: seated(['traveler'], (p) => p.size === 1), make: (ctx) => ({ title: '沒位子了',
      text: '一對母子站在門口，店裡的桌子全坐滿了。只有一位旅人自己佔著一張桌子，慢慢喝著茶。',
      choices: [
        { text: '請旅人跟別桌併一下', req: () => ctx.bestFloor('charm') >= 30, reqText: '需要在場夥計口才 ≥ 300',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.money(20); ctx.rep(2); return `${w}過去客客氣氣地問了一聲，旅人爽快答應，端著茶跟隔壁桌擠在一起，還聊起了路上的見聞。（+20 文、名聲 +2）`; } },
        { text: '搬兩張板凳到門口給他們坐', fn: () => { ctx.money(20); ctx.allSat(-3); return '母子倆在門口吃完了飯，進出的客人都得側著身子走。（+20 文、在座客人滿意度 -3）'; } },
        { text: '請他們晚點再來', fn: () => { ctx.rep(-1); return '母子倆往街上看了看，去了別家。（名聲 -1）'; } },
      ] }) },

    { id: 'e166_mouse', lv: 'low', make: (ctx) => ({ title: '竄出來的老鼠',
      text: '一隻老鼠從牆角的破洞竄出來，從客人腳邊跑過去，有人嚇得連筷子都掉了。',
      choices: [
        { text: '讓手腳快的夥計去抓', req: () => ctx.bestFloor('speed') >= 40, reqText: '需要在場夥計身法 ≥ 400',
          fn: () => { const w = ctx.bestFloorWorker('speed'); ctx.allSat(3); return `${w}拿起掃把一攔，把老鼠趕回洞裡，順手搬了塊磚頭把洞堵上。客人們拍起手來。（在座客人滿意度 +3）`; } },
        { text: '每桌送一碟花生賠不是（-20 文）', fn: () => { ctx.money(-20); ctx.allSat(4); return '客人嘴上說小店難免，花生倒是吃得乾乾淨淨。（在座客人滿意度 +4）'; } },
        { text: '說那是隔壁跑過來的', fn: () => { ctx.allSat(-5); return '沒有人相信。好幾位客人吃飯時一直低頭看腳邊。（在座客人滿意度 -5）'; } },
      ] }) },

    { id: 'e166_pot', lv: 'low', make: (ctx) => ({ title: '來借鍋的大嬸',
      text: '隔壁大嬸匆匆跑來：「掌櫃的，家裡突然來了一大群親戚，能不能借你們的大鍋用一下？」店裡就只有這一口大鍋。',
      choices: [
        { text: '借給她', fn: () => {
          ctx.allSat(-4);
          ctx.G.pending.push({ day: ctx.G.day + 1, rep: 3, text: '隔壁大嬸把大鍋洗得亮晶晶地送回來，還附上一罐自己醃的蘿蔔乾，逢人就說雲來客棧的好話。（名聲 +3）' });
          return '大嬸連聲道謝，把鍋端走了。灶上少了一口鍋，下午出菜慢了不少。（在座客人滿意度 -4）';
        } },
        { text: '借她一口小鍋，再送一盆熱湯（-10 文）', fn: () => { ctx.money(-10); ctx.rep(1); return '大嬸端著熱湯回去，說這樣就夠應急了。（名聲 +1）'; } },
        { text: '說大鍋正在用', fn: () => '大嬸說聲「沒關係」，轉身去別家問了。' },
      ] }) },

    { id: 'e166_seat', lv: 'low', cond: seated(['scholar'], (p) => p.size === 1), make: (ctx) => ({ title: '老伯的位子',
      text: '天天來吃麵的老伯拄著拐杖進門，發現他坐慣的窗邊位子，今天坐了一位書生。老伯站在桌邊不肯走。',
      choices: [
        { text: '請書生換個位子', req: () => ctx.bestFloor('charm') >= 30, reqText: '需要在場夥計口才 ≥ 300',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.rep(3); return `${w}過去說明了一下，書生笑著讓了位。老伯過意不去，硬是請書生喝了一壺茶。（名聲 +3）`; } },
        { text: '送老伯一碗麵，請他先坐別桌（-8 文）', fn: () => { ctx.money(-8); return '老伯吃著麵，氣消了一半，眼睛還是一直往窗邊瞄。'; } },
        { text: '讓老伯自己找位子', fn: () => { ctx.allSat(-3); return '老伯在書生隔壁桌坐下，故意大聲咳了一下午。（在座客人滿意度 -3）'; } },
      ] }) },

    { id: 'e166_smith', lv: 'low', cond: seated(['elder']), make: (ctx) => ({ title: '隔壁的打鐵聲',
      text: '隔壁打鐵舖接了大單，叮叮噹噹敲個不停，連牆都在震。一位老人家摀著耳朵說，這頓飯吃得頭都痛了。',
      choices: [
        { text: '送鐵匠一壺酒，請他歇一會兒（-12 文）', fn: () => { ctx.money(-12); ctx.allSat(5); return '鐵匠擦擦汗，坐在門口喝起酒來。店裡總算安靜了一陣子。（在座客人滿意度 +5）'; } },
        { text: '讓會唱曲的夥計唱幾句', req: () => ctx.bestFloor('art') >= 35, reqText: '需要在場夥計才藝 ≥ 350',
          fn: () => { const w = ctx.bestFloorWorker('art'); ctx.rep(2); ctx.allSat(3); return `${w}清清嗓子唱了起來，還跟著打鐵聲打拍子。客人聽得直笑。（名聲 +2，在座客人滿意度 +3）`; } },
        { text: '大家將就一下', fn: () => { ctx.allSat(-5); return '叮噹聲一直響到傍晚，客人說話都得用喊的。（在座客人滿意度 -5）'; } },
      ] }) },

    { id: 'e166_dish', lv: 'low', make: (ctx) => ({ title: '想洗碗的孩子',
      text: '街尾那戶人家的孩子在門口站了好久，最後鼓起勇氣問：「我幫你們洗碗，可以換一個包子嗎？」',
      choices: [
        { text: '讓他洗，洗完給兩個包子（-10 文）', fn: () => { ctx.money(-10); ctx.rep(2); return '孩子把碗一個一個洗得乾乾淨淨，捧著包子跑回家，說要分給妹妹吃。（名聲 +2）'; } },
        { text: '直接送他一個包子（-5 文）', fn: () => { ctx.money(-5); ctx.rep(1); return '孩子愣了一下，紅著臉說了聲謝謝，抱著包子跑走了。（名聲 +1）'; } },
        { text: '說店裡不缺人手', fn: () => '孩子點點頭，走到下一家門口去問了。' },
      ] }) },

    // ===================== 高級客棧（大客棧、天下名樓、雲來仙樓） =====================
    { id: 'e166_room', lv: 'high', cond: seated(['official'], (p) => !(p.members[0].look && p.members[0].look.t)), make: (ctx) => ({ title: '雅間訂重了',
      text: '大堂裡的官老爺派隨從來說要換到樓上雅間，可是雅間三天前就被一位商賈訂走了，商賈一行人這時剛好進門。',
      choices: [
        { text: '雅間讓給官老爺，送商賈一桌酒菜賠罪（-200 文）', req: cash(ctx, 200), reqText: '銀兩不足',
          fn: () => { ctx.money(-200); ctx.rep(4); return '官老爺滿意地上了樓。商賈吃著送來的酒菜，臉色才慢慢好起來。（名聲 +4）'; } },
        { text: '照先來後到，雅間給商賈', fn: () => { ctx.rep(8); ctx.allSat(-6); return '在座的客人都說這家店有規矩。只是官老爺在大堂坐了一下午，臉色難看，旁邊幾桌也不太敢出聲。（名聲 +8，在座客人滿意度 -6）'; } },
        { text: '讓口才好的夥計兩邊說和', req: () => ctx.bestFloor('charm') >= 60, reqText: '需要在場夥計口才 ≥ 600',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.rep(10); return `${w}用屏風把雅間隔成兩半，兩邊的菜同時上。官老爺和商賈隔著屏風聊了起來，最後乾脆把屏風撤了，坐成一桌。（名聲 +10）`; } },
      ] }) },

    { id: 'e166_queue', lv: 'high', make: (ctx) => ({ title: '門口的長隊',
      text: '門口等位的客人一路排到了街口，把對面幾家鋪子的門都擋住了，鋪子掌櫃們出來抱怨。',
      choices: [
        { text: '發號碼牌，再請排隊的人喝茶（-150 文）', req: cash(ctx, 150), reqText: '銀兩不足',
          fn: () => { ctx.money(-150); ctx.rep(8); return '大家拿著號碼牌到樹蔭下喝茶，對面鋪子的門口空了出來，掌櫃們也來討了一杯。（名聲 +8）'; } },
        { text: '讓手腳快的夥計去門口整隊', req: () => ctx.bestFloor('speed') >= 55, reqText: '需要在場夥計身法 ≥ 550',
          fn: () => { const w = ctx.bestFloorWorker('speed'); ctx.rep(4); ctx.allSat(4); return `${w}在門口來回跑，把隊伍排到牆邊，還先替排隊的人點好菜，客人一坐下菜就上桌了。（名聲 +4，在座客人滿意度 +4）`; } },
        { text: '讓客人自己排', fn: () => { ctx.rep(-4); return '對面的掌櫃找來了巡街的差役，差役當著一整條街的人念了你幾句。（名聲 -4）'; } },
      ] }) },

    { id: 'e166_spy', lv: 'high', make: (ctx) => ({ title: '偷學菜的人',
      text: '有位客人一個人點了八道菜，每道只吃一口，就低頭在本子上寫個不停。夥計認出來，那是對街大酒樓的二廚。',
      choices: [
        { text: '大方請他進灶房看', fn: () => {
          ctx.rep(8);
          ctx.G.pending.push({ day: ctx.G.day + 3, money: -150, text: '對街的大酒樓也做起了雲來客棧的招牌菜，這幾天客人被分走了一些。（-150 文）' });
          return '二廚愣了一下，在灶房看了大半天，走的時候對你拱手說了聲「佩服」。這件事很快就在鎮上傳開了。（名聲 +8）';
        } },
        { text: '讓廚藝最好的夥計當面露一手', req: () => ctx.bestFloor('cook') >= 60, reqText: '需要在場夥計廚藝 ≥ 600',
          fn: () => { const w = ctx.bestFloorWorker('cook'); ctx.rep(5); return `${w}當著他的面切菜下鍋，手快得看不清。二廚看完默默把本子收起來，結了帳就走了。（名聲 +5）`; } },
        { text: '請他把本子收起來', fn: () => { ctx.allSat(-3); return '二廚臉一紅，結了帳就走。旁邊幾桌看得有點尷尬。（在座客人滿意度 -3）'; } },
      ] }) },

    { id: 'e166_bookout', lv: 'high', cond: seated(['merchant']), make: (ctx) => ({ title: '要包場的富商',
      text: '一位富商把一袋銀子放在櫃檯上：「今天這層樓我包了，其他客人請他們先走。」',
      choices: [
        { text: '收下銀子（+500 文）', fn: () => { ctx.money(500); ctx.rep(-8); ctx.allSat(-10); return '夥計一桌一桌去賠不是，請客人先走，有人邊走邊罵。富商倒是吃得很高興。（+500 文、名聲 -8、在座客人滿意度 -10）'; } },
        { text: '只讓出後廳（+200 文）', fn: () => { ctx.money(200); ctx.allSat(-3); return '富商哼了一聲，還是帶著朋友進了後廳。大堂的客人擠了一點，倒也沒說什麼。（+200 文、在座客人滿意度 -3）'; } },
        { text: '婉拒，小店不趕客人', fn: () => { ctx.rep(5); return '富商收回銀子，丟下一句「不識抬舉」就走了。在座的客人聽見了，都對你豎起大拇指。（名聲 +5）'; } },
      ] }) },

    { id: 'e166_jade', lv: 'high', cond: seated(['lady'], female), make: (ctx) => ({ title: '不見的玉珮',
      text: '一位千金吃到一半，發現腰上的玉珮不見了。身邊的丫鬟嚷著要店裡關上大門，一個一個搜。',
      choices: [
        { text: '讓手腳快的夥計沿路找', req: () => ctx.bestFloor('speed') >= 55, reqText: '需要在場夥計身法 ≥ 550',
          fn: () => { const w = ctx.bestFloorWorker('speed'); ctx.money(100); ctx.rep(6); return `${w}沿著千金進門走過的路找了一遍，在樓梯旁的花盆裡找到了玉珮。千金當場賞了 100 文。（+100 文、名聲 +6）`; } },
        { text: '照丫鬟說的關門搜', fn: () => { ctx.rep(-3); ctx.allSat(-10); return '客人一個一個被問話，臉都拉了下來。最後玉珮是在千金自己的袖子裡找到的。（名聲 -3，在座客人滿意度 -10）'; } },
        { text: '先賠壓驚錢，答應派人慢慢找（-150 文）', req: cash(ctx, 150), reqText: '銀兩不足',
          fn: () => {
            ctx.money(-150);
            ctx.G.pending.push({ day: ctx.G.day + 2, rep: 6, text: '夥計打掃時在樓梯旁的花盆裡找到了那塊玉珮，送回千金家。千金家裡派人來道謝，這件事在鎮上傳開了。（名聲 +6）' });
            return '千金收下錢，臉色緩和了一些，帶著丫鬟先回去了。';
          } },
      ] }) },

    { id: 'e166_crane', lv: 'high', cond: seated(['immortal']), make: (ctx) => ({ title: '啄魚的仙鶴',
      text: '一位仙客騎來的仙鶴停在後院，一低頭就從廚房門口的木盆裡叼走了兩尾等著下鍋的鮮魚。客人都擠到窗邊去看。',
      choices: [
        { text: '請仙客賠魚錢（+120 文）', fn: () => { ctx.money(120); ctx.rep(-3); return '仙客不太好意思地付了錢。只是旁邊有人小聲說，這家店連仙客的帳都算得這麼清楚。（+120 文、名聲 -3）'; } },
        { text: '笑說這兩尾算小店請仙鶴吃的', fn: () => { ctx.rep(6); ctx.allSat(4); return '仙客哈哈一笑，讓仙鶴在院子裡展開翅膀轉了一圈。客人看得直拍手。（名聲 +6，在座客人滿意度 +4）'; } },
      ] }) },

    { id: 'e166_fakecritic', lv: 'high', cond: seated(['critic']), make: (ctx) => ({ title: '自稱美食家',
      text: '一個衣著講究的人走到櫃檯，自稱是名滿京城的美食家，說只要免了這頓，就替你們寫一篇好評。',
      choices: [
        { text: '免了這頓（-120 文）', req: cash(ctx, 120), reqText: '銀兩不足',
          fn: () => { ctx.money(-120); ctx.boost(); ctx.rep(-2); return '那人吃飽以後，在門口大聲誇了你們好一陣子，路過的人都被吸引進來。只是角落一位獨自吃飯的客人搖搖頭，在本子上記了一筆。（接下來客人變多，名聲 -2）'; } },
        { text: '照價收錢', fn: () => { ctx.rep(4); ctx.allSat(-4); return '那人當場嚷了起來，鬧了好一陣子才付錢走人。角落一位獨自吃飯的客人笑了：「那傢伙我認得，專挑有名的店白吃。」（名聲 +4，在座客人滿意度 -4）'; } },
        { text: '讓口才好的夥計跟他聊聊幾道名菜', req: () => ctx.bestFloor('charm') >= 55, reqText: '需要在場夥計口才 ≥ 550',
          fn: () => { const w = ctx.bestFloorWorker('charm'); ctx.rep(8); return `${w}跟他聊起幾道名菜的做法，那人越答越心虛，最後乖乖付了錢。角落一位獨自吃飯的客人聽完，笑著多點了兩道菜。（名聲 +8）`; } },
      ] }) },

    { id: 'e166_fakebranch', lv: 'high', cond: seated(['traveler']), make: (ctx) => ({ title: '冒牌的分號',
      text: '一位外地來的客人抱怨：「你們在隔壁縣城開的分號，菜難吃，價錢又貴。」可是雲來客棧從來沒開過分號。',
      choices: [
        { text: '請人去隔壁縣城討個說法（-200 文）', req: cash(ctx, 200), reqText: '銀兩不足',
          fn: () => {
            ctx.money(-200);
            ctx.G.pending.push({ day: ctx.G.day + 3, rep: 10, text: '去隔壁縣城的人回來了，說那間冒用「雲來客棧」名號的店已經把招牌拆了。（名聲 +10）' });
            return '你寫了一封信，請人帶著信和盤纏出發了。';
          } },
        { text: '請這位客人重新吃一頓（-80 文）', req: cash(ctx, 80), reqText: '銀兩不足',
          fn: () => { ctx.money(-80); ctx.rep(4); return '客人吃完拍著桌子說：「原來真的雲來客棧是這個味道！」說回去一定要跟鄉親講清楚。（名聲 +4）'; } },
        { text: '不去管它', fn: () => { ctx.rep(-3); return '客人半信半疑地走了。冒牌貨的壞名聲，有一些也算到了你們頭上。（名聲 -3）'; } },
      ] }) },

    { id: 'e166_poach', lv: 'high', cond: seated(['merchant']), make: (ctx) => {
      const w = ctx.bestFloorWorker('cook');
      return { title: '被挖角的夥計',
        text: `一位富商吃完飯，把${w}叫到桌邊：「京城新開的酒樓正缺人，我出三倍工錢，跟我走吧。」`,
        choices: [
          { text: '笑著回絕，送富商一壺好酒（-100 文）', req: cash(ctx, 100), reqText: '銀兩不足',
            fn: () => { ctx.money(-100); ctx.rep(4); ctx.spawnParty(4); return '富商哈哈大笑：「掌櫃的大方，人我就不搶了。」還差人去叫了幾個朋友來吃飯。（名聲 +4，多來一桌客人）'; } },
          { text: `讓${w}自己回答`, fn: () => { ctx.rep(6); return `${w}想了一下說：「工錢是很多，可是我在這裡待慣了。」說完就回去忙了。富商愣了半天，旁邊幾桌倒是拍起手來。（名聲 +6）`; } },
        ] };
    } },

    { id: 'e166_painting', lv: 'high', cond: seated(['artist']), make: (ctx) => ({ title: '畫名樓的畫師',
      text: '一位畫師說，京城的書坊在收各地名樓的畫，想把你這座樓畫進去，只是要先收 300 文紙墨錢。',
      choices: [
        { text: '請他畫（-300 文）', req: cash(ctx, 300), reqText: '銀兩不足',
          fn: () => {
            ctx.money(-300);
            ctx.G.pending.push({ day: ctx.G.day + 4, rep: 15, text: '那幅畫被京城的書坊刻成版畫賣，聽說不少外地客人就是看了畫才專程來的。（名聲 +15）' });
            return '畫師在對街坐了一下午，把整座樓連同招牌都畫了進去。';
          } },
        { text: '讓有才藝的夥計替畫稿出主意', req: () => ctx.bestFloor('art') >= 50, reqText: '需要在場夥計才藝 ≥ 500',
          fn: () => {
            const w = ctx.bestFloorWorker('art');
            ctx.G.pending.push({ day: ctx.G.day + 4, rep: 8, text: '畫師託人帶話，說畫已經送進京城的書坊了。（名聲 +8）' });
            return `${w}看了畫稿，請畫師把樓上的燈籠和門口的招牌畫得更清楚。畫師越畫越起勁，紙墨錢也不收了。`;
          } },
        { text: '婉拒', fn: () => '畫師點點頭，收起畫具，轉身去畫對街那家酒樓了。' },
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
MAP_RUMORS.r_mine = { month: 1, src: ['story'], text: '姜鐵兒說，鎮西山腳下有一座「西嶺礦場」。礦工白天開山，碎石堆裡常混著沒挑走的礦砂。礦砂跟石頭長得差不多，懂礦的人才挑得出來。' };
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
ICON38['lc:mine'] = { d: (P) => {
  P.t(0, 21, 9.6, 4, 19.4, 21, 'a').t(8.6, 21, 17.4, 7.4, 24, 21, 'b');
  P.r(0, 20.6, 24, 3.4, 'A');
  P.e(11.6, 14.8, 4, 4.2, 'k').r(7.6, 14.8, 8, 6, 'k');
  P.r(6.4, 11.6, 1.8, 9.2, 'n').r(15, 11.6, 1.8, 9.2, 'n').r(5.4, 10.2, 12.4, 1.9, 'n');
  P.e(20.2, 20, 3.6, 2.3, 'm'); P.d(18.8, 18.8, 'y', 1.5, 1.3).d(20.8, 18.4, 'e', 1.5, 1.3).d(21.6, 20.2, 'c', 1.5, 1.3);
  P.l(1.8, 22.4, 5.4, 13.8, 'n', 1.1); P.l(2.4, 13.4, 7.4, 15.6, 'z', 1.3);
}, p: ['#8a7e70', '#a89a88', '#78d6f0', { c: '#c8783a', z: '#c8ccd4' }] };
