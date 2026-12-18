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
        out.push({ key, name: COMPANIONS[v.id].name, run: () => Visit107.talkVisitor(v.id) });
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
      if (typeof Journal !== 'undefined' && Journal.add && COMPANIONS[id]) Journal.add('🌟', `和來訪的${COMPANIONS[id].name}談話${G.companions[id] ? '，對方答應留下來了！' : ''}`);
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
// 用途：製作分成研發（白墨）、製藥（白芷）、冶煉（姜鐵兒）三個子分頁（`Make111`，load 時包 `UI.tabResearch`，包 `Story.unlocked`、`State.research`，換掉 `Brew.on`）；試做一次就把鍋子清空（`UI.onAct('research')`）；礦石 `ORE111`（13 種，`G.ore111`；凡品良品只在後山礦坑，傳說礦石只在頭目身上）和冶煉 `Forge`／`FORGE111`（60 件配方，每次都扣石材，會的圖紙存在 `G.forge111.known`）；v127 起鍛造圖紙只從祕境探索、打倒妖物、打倒頭目拿到（`FORGE111.BP`，姜鐵兒加入時先會兩張凡品 `FORGE111.START`），沒拿到的不顯示（包 `Explore.scavenge`、`Explore.ingDrop`、`State.resolveExpedition`、`Delve.resolve`）；頭目戰利品頁列礦石和圖紙、圖鑑列礦石（包 `Win55.diff`、`Loot52.lines`）；圖紙、珍品以上礦石帶到下一輪。樣式 css/v111.css
// ============================================================
//  v111：製作分成研發、製藥、冶煉三頁，新增礦石和冶煉（2026-12-16）
//  ・「製作」分頁上面三顆子分頁：研發（做菜，白墨加入）、製藥（配藥，白芷加入）、冶煉（打造裝備，姜鐵兒加入）
//    沒加入的那一頁鎖住，按了只跳一句提示；研發和製藥各用自己的鍋子（研發只做菜、製藥只配藥）
//    哪一位先來都能打開「製作」分頁（包 Story.unlocked('research')），配藥的傳聞也要白芷在（換掉 Brew.on）
//  ・研發、製藥每按一次試做，鍋子裡的東西就卸下來（UI.onAct('research')）
//  ・礦石（ORE111，存在 G.ore111）：凡品、良品在後山礦坑（搜刮、打倒那裡的妖物）；珍品、稀世在其他祕境的搜刮、異種、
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
//  ・學會的打法、珍品以上的礦石帶到下一輪（Cycle.onRecord／onApply）
//  ・v126（2026-12-17 使用者要求）：姜鐵兒加入以後跳「解鎖！」視窗「「冶煉」已解鎖！」（Forge.newNote，接在 Story.unlockNotes 裡）。
//    在祕境裡救出她的，等加入的對話、提示、戰利品頁都關掉才跳（Forge.soonNote）；其他時候加入的，回客棧或隔天早上跳
//  ・存檔欄位：G.ore111 { 礦石: 數量 }、G.forge111 { known: { 配方: 1 }, rumors: [ { id, text } ], note: 冶煉的解鎖提示跳過了沒有（v126） }，讀到時補預設值
//  （載入順序：放在 v111gear.js 之後；樣式在 css/v111.css）
// ============================================================
const ORE111 = {
  tie:      { name: '玄鐵砂',   tier: 1, c: '#8a9098', d: '後山礦坑' },
  tong:     { name: '赤銅砂',   tier: 1, c: '#c8783a', d: '後山礦坑' },
  wujin:    { name: '烏金石',   tier: 2, c: '#40404e', d: '後山礦坑深處' },
  lingjing: { name: '青靈晶',   tier: 2, c: '#78d6f0', d: '後山礦坑深處' },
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
  huowen:   { name: '火紋石',   tier: 2, c: '#e0703a', d: '後山礦坑深處', cat: 5 },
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
    if (!d || !d.tier || d.e105 || d.only || d.sig || d.arenaOnly || d.curioOnly || d.gone111) return false;
    if (d.unique && !d.craft111) return false;
    return true;
  },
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
    for (const R of out) (grp[R.k + R.tier] = grp[R.k + R.tier] || []).push(R);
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
    const pool = Forge.recipes().filter(R => !Forge.known(R.id) && R.tier <= cap);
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
    const tags = d.tags || [], el = !isAdd && (b.el86 || b.elite) && !b.after;
    const p = el ? FORGE111.FIGHT.elite : r.areaId === 'quarry' ? FORGE111.FIGHT.quarry : tags.includes('stone') ? FORGE111.FIGHT.stone : 0;
    if (p > 0 && Math.random() < p) {
      const k = Forge.areaOre(r.areaId, L, r.fi);
      if (k) { Forge.give(k, 1, r); got.push(`${ORE111[k].name}×1`); }
    }
    if (!isAdd && !b.after && Math.random() < (el ? FORGE111.BP.elite : FORGE111.BP.fight)) {   // v127：鍛造圖紙（帶頭的那一隻）
      const bp = Forge.learn(Forge.bpCap(r.areaId, L, r.fi, false), 'fight', r, b.name || d.name);
      if (bp) got.push(`鍛造圖紙「${bp.name}」`);
    }
    // v130：副材料（異種；後山礦坑第三層以下的妖物）
    const cp = el ? FORGE130.DROP.elite : (r.areaId === 'quarry' && r.fi >= 2 ? FORGE130.DROP.qfight : 0);
    if (cp && Math.random() < cp) { const k = Forge.catOre(r.areaId, L); if (k) { Forge.give(k, 1, r); got.push(`${ORE111[k].name}×1`); } }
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
    return `<div class="ore111-bar"><span class="ore111-c st" data-tip="石材">${typeof iconImg === 'function' ? iconImg('stone', 20) : ''}<b>${Math.max(0, G.stone || 0)}</b></span>${cells || '<small class="dim">還沒有礦石。後山礦坑裡挖得到。</small>'}</div>`;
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
      return `<div class="shop-item fg111 ${lock ? 'fg130-lock' : ''}">${Forge.iconOf(R)}<div class="fg111-main"><div class="fg111-top"><b>${d.name}</b>${badge}</div><small class="fg111-st">${Forge.statOf(R)}</small>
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
  // 各人的說法：沒寫的事件用上面一般的
  WHO: {
    player: { arrive: ['客官請進，裡面坐！', '歡迎光臨，今天有好菜！'], serve: ['菜來了，請慢用！'], bye: ['多謝惠顧，路上小心！'], oops: ['哎呀……今天手腳不太俐落。'] },
    lian: { arrive: ['客官請進，外頭冷吧？'], serve: ['慢慢吃，不夠再叫我呀。'], cooked: ['好了，趁熱送過去吧。', '這道今天火候剛好！', '出菜囉，小心燙手。'], cleaned: ['擦乾淨囉。'], oops: ['哎呀……我怎麼會把它燒焦了……'] },
    qing: { arrive: ['客官請進！要不要看我舞劍……啊不是，裡面請！'], pickup: ['來哩～看我的身手！'], serve: ['一滴湯都沒灑！', '來哩～熱菜到！'], cooked: ['出菜！火候跟練劍一樣要穩！'], cleaned: ['擦桌子也是在練腕力！'], oops: ['師父說劍要穩，盤子也是……對不起！'] },
    mo: { arrive: ['客官請進，小店蓬蓽生輝。'], serve: ['佳餚到了，請慢用。'], checkin: ['上房一間，窗外正好看得到月亮。'], cooked: ['這盤色香味都有了，可以寫進詩裡。'], bye: ['客官慢走，有緣再會。'], oops: ['在下一時分神……失禮了。'] },
    miao: { arrive: ['歡迎光臨喔～'], serve: ['菜來囉～是阿蓮姐姐做的喔！'], cooked: ['菜葉說它準備好了！'], cleaned: ['亮晶晶的！'], oops: ['嗚……它自己跳下去的啦！'] },
    shan: { arrive: ['客官裡面請，俺給您帶位！'], serve: ['菜來了，俺端得穩當！'], checkin: ['行李俺幫您扛上去！'], cooked: ['出菜！分量俺給足了！'], oops: ['俺這手……拿刀比拿盤子穩。'] },
    jiu: { arrive: ['呵呵，客官來得正好。'], serve: ['慢用～別吃太急喔。'], checkin: ['樓上清靜，客官睡個好覺吧。'], bye: ['客官慢走，下回再來找九娘聊天。'], oops: ['呵呵……剛剛那個，就當沒看到吧。'] },
    tie: { arrive: ['客官請進！'], pickup: ['來了來了！'], cooked: ['出菜！這火比打鐵的爐子還旺！'], cleaned: ['擦好了！亮得能照人！'], oops: ['哎呀，我力氣太大了……'] },
    xuan: { arrive: ['福生無量……客官請進！'], serve: ['菜來了，貧道保證沒在上面畫符。'], cooked: ['出菜！貧道掐指一算，這盤很好吃。'], cleaned: ['桌面乾淨了，邪氣全消。'], oops: ['這……一定是有妖氣作祟！'] },
    lubu: { arrive: ['客官請進！吾來帶位！'], pickup: ['讓開讓開，吾來送菜！'], serve: ['吾送菜來了！'], cooked: ['出菜！吾的方天畫戟也能翻炒！'], cleaned: ['吾擦過的桌子，桌子都怕了！'], oops: ['吾……吾只是輕輕一碰！'] },
    xiefu: { arrive: ['歡迎光臨。謝夫，為您服務。'], serve: ['送達。請慢用。'], checkin: ['房間已準備。請上樓。'], cooked: ['出菜。溫度：剛好。'], cleaned: ['清潔完成。光潔度：百分之百。'], oops: ['錯誤。盤子，已經不是盤子了。'] },
  },
};
const Work147 = {
  fx: [],
  reset() { Work147.fx = []; },
  desk(S) { return (S.workers || []).find((w) => w.job === 'desk') || null; },
  // 說一句（沒有畫面時不說，也不動亂數）
  say(S, w, ev) {
    if (!S || !S.speechOn || !w) return false;
    const t = S.t || 0;
    if (t - (S.say147 ?? -99) < WORK147.GAP_ALL || t - (w.say147 ?? -99) < WORK147.GAP_ONE) return false;
    if (Math.random() > WORK147.P_SAY) return false;
    const own = WORK147.WHO[w.id] && WORK147.WHO[w.id][ev], gen = WORK147.SAY[ev] || [];
    const L = own && own.length && (Math.random() < 0.6 || !gen.length) ? own : gen;
    if (!L.length) return false;
    S.say147 = t; w.say147 = t;
    S.speak(w, L, { pri: 0 });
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
      const own = WORK147.WHO[w.id] && WORK147.WHO[w.id].oops;
      const L = w.fat <= 0.6 && Math.random() < 0.5 ? WORK147.TIRED : own && Math.random() < 0.6 ? own : WORK147.OOPS_SAY[kind];
      S.speechQ.push({ m: w, text: U.pick(L), pri: 2, cls: 'oops147' });
      if (S.speechQ.length > 12) S.speechQ.shift();
      const st = kind === 'burn' && SCENE.stoves && SCENE.stoves[w.stove], dp = SCENE.deskPos;
      const at = st ? { x: st.x, y: st.y } : kind === 'desk' && dp ? { x: dp.x, y: dp.y - 6 } : { x: w.x, y: w.y };
      Work147.fx.push({ kind, x: at.x, y: at.y, t0: ANIM.t, seed: Math.random() * 6 });
      if (kind === 'break' || kind === 'desk') Synth.sfx(kind === 'break' ? 'clatter' : 'coin');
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
