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
    } catch (e) { }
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
  window.addEventListener('load', () => setTimeout(install, 30));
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
};
const FORGE111 = {
  ORDER: ['tie', 'tong', 'wujin', 'lingjing', 'hantie', 'yuehua', 'xuanjin', 'xingyin', 'yuntie', 'fentian', 'longsui', 'xingchen', 'hunyu'],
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
    try { Story.st().newTab.research = true; } catch (e) { }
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
      UI.checkUnlocks(() => { try { UI.renderTop(); if (Explore.run && !Explore.run.over) Explore.render(); } catch (e) { } });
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
  logGot(r, txt) { try { if (typeof Explore !== 'undefined' && Explore.run === r && Explore.log) Explore.log(txt, 'loot'); } catch (e) { } },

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
  // 打造：回傳 { ok, msg }
  make(rid) {
    Forge.g();
    const R = Forge.get(rid);
    if (!R || !Forge.on()) return { ok: false, msg: '現在還不能打造。' };
    if (!Forge.known(rid)) return { ok: false, msg: '還沒有這張圖紙。' };
    const L = Forge.lacks(R);
    if (L.length) return { ok: false, msg: `材料不夠：還缺${L.map(x => x.k === 'money' ? `銀兩 ${x.need - x.have} 文` : `${Forge.name(x.k)} ${x.need - x.have}`).join('、')}。` };
    for (const k in R.ore) Forge.take(k, R.ore[k]);
    G.stone = Math.max(0, (G.stone || 0) - R.stone);
    { const d = Math.max(-G.money, -R.money); G.money += d; }
    const d = Forge.d(R);
    if (R.k === 'w') Armory.give(R.item);
    else if (R.k === 'a') Armor.give(R.item, true);
    else Gear.give('trinket', R.item, true);
    G.stats = G.stats || {}; G.stats.forged111 = (G.stats.forged111 || 0) + 1;
    return { ok: true, msg: `打好了「${d.name}」！` };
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
    const cells = ks.map(k => `<span class="ore111-c ot${ORE111[k].tier}" data-tip="${ORE111[k].name}（${typeof Tier !== 'undefined' ? Tier.name(ORE111[k].tier) : ''}）：${ORE111[k].d}">${Forge.icon(k)}<small>${ORE111[k].name}</small><b>${G.ore111[k]}</b></span>`).join('');
    return `<div class="ore111-bar"><span class="ore111-c st">${typeof iconImg === 'function' ? iconImg('stone', 20) : ''}<small>石材</small><b>${Math.max(0, G.stone || 0)}</b></span>${cells || '<small class="dim">還沒有礦石。後山礦坑裡挖得到。</small>'}</div>`;
  },
  matsHTML(R, big) {
    const chip = (k, n) => { const h = Forge.have(k), lack = h < n; return `<span class="rn ${lack ? 'lack' : 'ok'}">${Forge.icon(k)}${Forge.name(k)}${k === 'money' ? ` ${n} 文` : ` ${n}`}${big ? `<small>${lack ? `有 ${Math.floor(h)}` : '夠'}</small>` : ''}</span>`; };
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
  owned(R) { return R.k === 'w' ? Armory.owned(R.item) : R.k === 'a' ? Armor.owned(R.item) : Gear.owned(R.item); },
  tabHTML() {
    Forge.g();
    const all = Forge.recipes(), kn = all.filter(R => Forge.known(R.id)).length;
    // v127：只列拿到的圖紙，沒拿到的不顯示，也不寫總數
    const cats = ['w', 'a', 't'].map(c => {
      const n = all.filter(R => R.k === c && Forge.known(R.id)).length;
      return `<button class="fchip ${Forge.cat === c ? 'on' : ''}" data-act="forge111Cat" data-v="${c}">${FORGE111.CAT[c]} ${n}</button>`;
    }).join('');
    const rows = all.filter(R => R.k === Forge.cat && Forge.known(R.id)).map(R => {
      const d = Forge.d(R), badge = typeof Tier !== 'undefined' ? Tier.badge(R.tier, R.tier >= INHERIT_TIER) : '';
      const L = Forge.lacks(R), own = Forge.owned(R);
      return `<div class="shop-item fg111">${Forge.iconOf(R)}<div class="fg111-main"><div class="fg111-top"><b>${d.name}</b>${badge}</div><small class="fg111-st">${Forge.statOf(R)}</small>
        <div class="fg111-mat rumor-need">${Forge.matsHTML(R)}</div>
        <div class="fg111-foot"><span class="fg111-have">持有 ${own}</span><button class="btn sm ${L.length ? '' : 'primary'}" data-act="forge111" data-id="${R.id}">打造</button></div></div></div>`;
    }).join('');
    const ru = (G.forge111.rumors || []).slice(0, 4).map(x => `<li class="rumor-li">${U.esc(x.text)}</li>`).join('');
    return `<p class="hint">照手上的鍛造圖紙，用礦石、石材和銀兩打造裝備。打好的到夥伴卡上的裝備按鈕換上。</p>
      ${Forge.oreBarHTML()}
      ${ru ? `<h3>最近拿到的圖紙</h3><ul class="rumors">${ru}</ul>` : ''}
      <h3>鍛造圖紙 <small>${kn}</small></h3>
      <div class="fg111-cats">${cats}</div>
      <div class="shop-list fg111-list">${rows || '<small class="dim">這一類還沒有圖紙。</small>'}</div>`;
  },
  // 打造視窗（樣子跟配藥視窗一樣）
  sel: null,
  bodyHTML() {
    const R = Forge.get(Forge.sel); if (!R) return '';
    const d = Forge.d(R), L = Forge.lacks(R);
    const rows = [...Object.keys(R.ore).map(k => [k, R.ore[k]]), ['stone', R.stone], ['money', R.money]].map(([k, n]) => {
      const h = Math.floor(Forge.have(k)), lack = h < n;
      return `<li class="${lack ? 'lack' : ''}">${Forge.icon(k)}<b>${Forge.name(k)}</b><span class="b49-q">要 ${n}${k === 'money' ? ' 文' : ''}・有 ${h}</span>${lack ? `<small class="b49-no">還缺 ${n - h}${k === 'money' ? ' 文' : ''}${ORE111[k] ? `・${ORE111[k].d}` : ''}</small>` : ''}</li>`;
    }).join('');
    const note = L.length ? `<p class="b49-note bad">還缺：${L.map(x => `${Forge.name(x.k)} ${x.need - x.have}${x.k === 'money' ? ' 文' : ''}`).join('、')}</p>` : '';
    return `<div class="b49-head">${Forge.iconOf(R)}<div><b>${d.name}</b>${typeof Tier !== 'undefined' ? Tier.badge(R.tier) : ''}<small>${Forge.statOf(R)}・持有 ${Forge.owned(R)}</small>${d.lore ? `<small class="dim">${U.esc(d.lore)}</small>` : ''}</div></div>
      <ul class="b49-ing">${rows}</ul>${note}
      <button class="btn primary b49-go" data-act="forge111Go" ${L.length ? 'disabled' : ''}>打造</button>`;
  },
  open(rid) {
    const R = Forge.get(rid); if (!R || !Forge.known(rid)) return;
    Forge.sel = rid;
    UI.modal(`<h2>冶煉</h2><div class="b49 fg111-pop">${Forge.bodyHTML()}</div>`, [{ text: '返回' }], { cls: 'b49-modal' });
  },
  go() {
    const R = Forge.get(Forge.sel); if (!R) return;
    const out = Forge.make(R.id);
    if (!out.ok) { UI.toast(out.msg, 'bad'); const el = typeof document !== 'undefined' && document.querySelector('#modal .fg111-pop'); if (el) el.innerHTML = Forge.bodyHTML(); return; }
    UI.closeModal();
    UI.toast(`${out.msg}到夥伴卡上的裝備按鈕換上`, 'good');
    try { if (typeof Gear !== 'undefined' && Gear.flush) Gear.flush(); } catch (e) { }
    UI.renderTop(); UI.renderTabBody();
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
      } catch (e) { }
      return out;
    }, Win55);
  }
  // 圖鑑：頭目首次擊敗那幾行
  if (typeof Loot52 !== 'undefined' && Loot52.lines) {
    const ln0 = Layers.below('Loot52.lines', 'v111forge', Loot52);
    Layers.add('Loot52.lines', 'v111forge', function (id) {
      const out = ln0.apply(this, arguments);
      try { if (Array.isArray(out) && out.length) out.push({ name: `礦石「${ORE111[Forge.bossOre5(id)].name}」`, rate: '喚回再打倒也可能掉' }); } catch (e) { }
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
    }, 'v111forge.js');
    Cycle.onApply(function (g, rec) {
      const c = (rec && rec.carry) || {};
      if (!g) return;
      g.forge111 = { known: Object.assign({}, c.forge111 || {}), rumors: [], note: 0 };   // v126：新的一輪，姜鐵兒加入時再跳一次「冶煉已解鎖」
      if (Object.keys(g.forge111.known).length) g.forge111.start = 1;
      g.ore111 = Object.assign({}, c.ore111 || {});
    }, 'v111forge.js');
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') window.addEventListener('load', () => {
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
  UI.onAct(['make111', 'forge111', 'forge111Go', 'forge111Cat', 'research'], function (a, ds, el, next) {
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
      case 'forge111Cat': Forge.cat = ['w', 'a', 't'].includes(ds.v) ? ds.v : 'w'; UI.renderTabBody(); return;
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
