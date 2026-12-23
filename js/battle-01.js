// 戰鬥第 1 包：原本的 2 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v25stats、v25battle

;
// ===== [v25stats.js] 戰鬥能力上限、真氣與飾品 =====
// ============================================================
//  v25：能力值上限、飾品、專屬兵器、真氣
//  ・戰鬥能力六項（武力・靈力・防禦・矯健＝閃避・迅捷＝出手順序・洞察＝會心），刻度 0～999（martial.js）
//  ・經營能力五項內部仍是 0～100，畫面顯示 ×10
//  ・（經營五項 v192 起改看 BIZ_CAP，下面的總和只用來分配戰鬥六項）
//  ・每個人十一項能力的「個人上限」總和依品級：布衣 5000／英才 5250／豪傑 5500／傳說 5750（STAT_X = 5000）
//    不含裝備與被動加成。上限照角色特性分配（STAT_RAW 是比例，載入時換算成剛好等於總和的 STAT_CAP）
//  ・少掌櫃不分系，經營、戰鬥都到豪傑的程度，總和不壓回 5500，直接用 STAT_RAW.player 寫的數字（v156，見 Caps.budget）
//  ・每人一件兵器（所有系別都能裝）＋一件飾品；專屬兵器（WEAPONS[w].only）；飾品可以強制先手／後手
//  ・真氣：Qi.max(id)、Qi.cost(skill)；回氣藥 qipill／qidew／qielixir
//  （載入順序：… honors → v25stats → v25battle → …）
// ============================================================

const STAT_X = 5000;
const STAT_BUDGET = { common: STAT_X, elite: STAT_X + 250, epic: STAT_X + 500, legend: STAT_X + 750 };
const STAT_KEYS = ['wu', 'ling', 'def', 'agi', 'spd', 'per', 'cook', 'charm', 'speed', 'str', 'art'];
const BIZ_KEYS = ['cook', 'charm', 'speed', 'str', 'art'];
//            武   靈   防   矯   迅   洞 ｜ 廚   口   身   體   藝
const STAT_RAW = {
  // v149（2026-12-19 使用者要求）：少掌櫃武力、術法都通，武力 560→510、靈力 460→510（總和不變）
  // v156（2026-12-19 使用者要求「雲生經營跟戰鬥都為豪傑的程度，術法或武力都可以」）：
  //   戰鬥六項照豪傑戰鬥系（海老大、胡九娘、鍾晚：主攻 840～900，六項 3180～3300）→ 武力、靈力都 840，其餘不變，六項 3320
  //   經營五項照豪傑經營系（甜姑、莫回：最高一項 860～960，五項 2960～3420）→ 口才 860、廚藝和身法 680、體魄 580、才藝 400，五項 3200
  //   總和 6520（不再壓回豪傑的 5500，見 Caps.budget）
  player:   [840, 840, 460, 400, 420, 360, 680, 860, 680, 580, 400],
  lian:     [260, 300, 280, 300, 320, 340, 960, 620, 600, 520, 500],
  qing:     [800, 380, 480, 720, 800, 600, 150, 300, 480, 400, 140],
  mo:       [200, 500, 220, 280, 300, 560, 380, 960, 600, 380, 620],
  miao:     [300, 640, 360, 420, 420, 400, 420, 560, 480, 640, 360],
  shan:     [700, 150, 900, 250, 300, 400, 400, 300, 300, 800, 150],
  jiu:      [300, 960, 400, 700, 640, 620, 500, 820, 460, 260, 600],
  tie:      [860, 250, 700, 350, 420, 560, 340, 320, 360, 760, 330],
  xuan:     [300, 900, 450, 520, 600, 640, 300, 520, 420, 340, 260],
  jinling:  [220, 360, 260, 340, 360, 420, 990, 560, 640, 420, 680],
  shenyan:  [760, 250, 640, 600, 720, 700, 220, 400, 520, 520, 140],
  ruyan:    [200, 520, 240, 380, 400, 520, 280, 900, 460, 300, 990],
  aishan:   [520, 260, 480, 360, 400, 380, 900, 540, 460, 640, 480],
  baizhi:   [240, 820, 340, 480, 520, 640, 480, 640, 480, 360, 300],
  moyu:     [700, 220, 420, 640, 760, 820, 280, 280, 560, 460, 120],
  aniu:     [560, 120, 700, 260, 340, 280, 260, 340, 420, 960, 200],
  sunpo:    [120, 560, 220, 220, 240, 560, 760, 900, 300, 300, 620],
  hongxiao: [300, 300, 240, 660, 620, 420, 200, 720, 620, 260, 960],
  xiaoqi:   [460, 200, 300, 640, 700, 600, 220, 600, 640, 360, 900],
  qiushui:  [520, 240, 440, 480, 520, 560, 520, 440, 560, 620, 300],
  laohuai:  [360, 300, 520, 180, 200, 420, 460, 560, 260, 820, 280],
  xiefu:    [560, 420, 640, 360, 520, 560, 999, 200, 800, 700, 200],
  yaoguang: [300, 999, 480, 500, 610, 600, 960, 500, 300, 200, 300],
  yan:      [960, 460, 700, 720, 950, 720, 150, 300, 400, 360, 100],
  lubu:     [999, 150, 780, 440, 600, 500,  80, 240, 960, 850, 100],
  haire:    [400, 620, 420, 380, 400, 330, 420, 620, 600, 450, 860],
  mohui:    [480, 600, 400, 380, 380, 300, 300, 860, 800, 400, 600],
  tiangu:   [220, 360, 260, 360, 400, 460, 960, 820, 700, 360, 560],
  hailao:   [900, 200, 860, 420, 520, 600, 380, 440, 460, 880, 200],
  zhongwan: [300, 900, 520, 480, 560, 540, 380, 700, 500, 300, 320],
  guqu:     [250, 700, 380, 500, 500, 420, 280, 780, 600, 340, 999],
};
// 沒列到的人（以後新增的隊友）：照系別給一份平均的比例
const STAT_RAW_SCHOOL = {
  biz:   [300, 300, 300, 300, 350, 400, 800, 700, 600, 450, 400],
  show:  [300, 400, 280, 500, 500, 450, 250, 750, 550, 300, 950],
  fight: [750, 500, 600, 550, 650, 600, 250, 350, 450, 500, 200],
  farm:  [400, 400, 450, 350, 400, 450, 500, 500, 450, 750, 300],
};
// v192（2026-12-23 作者要求「某些人上限太低、戰鬥系的經營上限可以低於經營系、每個人都要有發展空間」）：
//   經營五項的個人最大值改成直接寫在這裡，不再跟戰鬥六項搶同一份總和（戰鬥六項的最大值不變）
//   五項總和：經營、表演 布衣 3400／英才 3500／豪傑 3600／傳說 3700；田園 3200～3400；戰鬥 2500～2700；呂布 3000；少掌櫃 3280 不變
//   每個人至少有一項主修（經營系 860 以上、戰鬥系 640 以上），最弱的一項也有 290
const BIZ_CAP = {
  //          廚   口   身   體   藝
  player:   [695, 885, 695, 595, 410],
  lian:     [960, 650, 640, 580, 570],
  mo:       [460, 960, 680, 520, 780],
  jinling:  [990, 620, 680, 480, 730],
  ruyan:    [420, 930, 670, 485, 995],
  aishan:   [900, 640, 600, 760, 600],
  xiefu:    [995, 480, 920, 840, 465],
  lubu:     [300, 480, 985, 900, 335],
  mohui:    [480, 900, 840, 620, 760],
  tiangu:   [960, 860, 760, 455, 565],
  huiming:  [940, 800, 560, 620, 680],
  hongxiao: [400, 800, 740, 540, 920],
  xiaoqi:   [400, 720, 820, 560, 900],
  haire:    [540, 800, 740, 620, 900],
  guqu:     [460, 900, 780, 565, 995],
  miao:     [560, 640, 640, 860, 500],
  baizhi:   [680, 720, 680, 580, 640],
  aniu:     [500, 580, 660, 995, 465],
  sunpo:    [860, 980, 430, 400, 730],
  qiushui:  [640, 600, 780, 760, 420],
  laohuai:  [620, 740, 430, 960, 450],
  qing:     [320, 460, 780, 620, 420],
  shan:     [480, 410, 450, 870, 290],
  jiu:      [440, 800, 500, 320, 640],
  tie:      [420, 460, 500, 820, 400],
  xuan:     [440, 700, 560, 460, 440],
  shenyan:  [340, 600, 700, 620, 340],
  moyu:     [380, 340, 780, 640, 360],
  yaoguang: [985, 560, 420, 325, 460],
  yan:      [320, 460, 760, 680, 480],
  hailao:   [440, 500, 520, 900, 340],
  zhongwan: [460, 750, 610, 420, 460],
  xueshou:  [780, 320, 540, 680, 380],
};
const STAT_CAP = {};
const STAT_CAP0 = {};   // v192：照總和分出來的原始表。加入時的經營能力照這張算（battle-02 的 REALM.join），剛加入的人不會因為上限拉高就變強
// v165（2026-12-20 作者定的新能力規則，見 docs/新能力規則試算-2026-12-20.md）
//   個人最大值：戰鬥六項單項最多 895、經營五項最多 995，都是 5 的倍數；總和照品級
//   戰鬥能力＝等級那一段＋實戰＋魄（martial.js 的 State.cb）
//     等級：Lv180 是「最大值 − 100」，Lv1 是它的三成，每升一級長一樣多（Caps.lvPart）。2026-12-23 等級上限拉高，跟著從 Lv120 改成 Lv180
//     實戰：打贏戰鬥、支線獎勵，一項最多 +100；魄：一項最多 +100，數值和上限一起加
//   180 級以後（四周目起的 200 級）照同樣的幅度繼續長，200 級的等級那一段會比「最大值 − 100」多百分之八左右
//   每一輪的上限＝那一輪滿級（100／140／180／200）時的等級那一段＋實戰 100＋魄；經營能力的上限是最大值 × biz（跟等級上限拉高以前一樣）
const STAT_RULE = { cmax: 895, bmax: 995, lv0: 0.3, topLv: 180, battle: 100, po: 100, biz: [0.8765, 0.9412, 1] };
const STAT_FIX = { player: { wu: 780, ling: 780 } };   // 作者 12-20：少掌櫃武力、靈力定在 780，多出來的照比例分給其他九項

const Caps = {
  rarityOf(id) { return id === 'player' ? 'epic' : (typeof MATE_RARITY !== 'undefined' && MATE_RARITY[id]) || 'common'; },
  // v156：少掌櫃的總和就是 STAT_RAW.player 加起來（經營、戰鬥都照豪傑），其他人照品級
  budget(id) { return id === 'player' ? STAT_RAW.player.reduce((s, x) => s + x, 0) : STAT_BUDGET[Caps.rarityOf(id)] || STAT_X; },
  // 把比例換算成總和剛好等於品級預算、以 5 為單位；戰鬥單項 ≤ STAT_RULE.cmax、經營 ≤ STAT_RULE.bmax
  // fix：指定某幾項的最大值（STAT_FIX），其他項目照比例分掉剩下的總和
  build(raw, B, fix) {
    fix = fix || {};
    const lim = STAT_KEYS.map((k, i) => fix[k] != null ? fix[k] : i < 6 ? STAT_RULE.cmax : STAT_RULE.bmax), lock = STAT_KEYS.map(k => fix[k] != null);
    let v = raw.map((x, i) => lock[i] ? lim[i] : Math.max(50, x));
    for (let pass = 0; pass < 8; pass++) {
      const fixed = v.map((x, i) => lock[i] || x >= lim[i]);
      const fs = v.reduce((s, x, i) => s + (fixed[i] ? lim[i] : 0), 0), rest = v.reduce((s, x, i) => s + (fixed[i] ? 0 : x), 0);
      const k = (B - fs) / rest;
      v = v.map((x, i) => fixed[i] ? lim[i] : Math.min(lim[i], x * k));
    }
    v = v.map((x, i) => x >= lim[i] ? lim[i] : Math.round(x / 5) * 5);
    let d = B - v.reduce((s, x) => s + x, 0), guard = 0;
    const order = v.map((x, i) => i).sort((a, b) => v[b] - v[a]);
    while (d !== 0 && guard++ < 4000) {
      for (const i of order) {
        if (d === 0) break;
        if (lock[i]) continue;
        const step = Math.sign(d) * Math.min(5, Math.abs(d));
        if (v[i] + step > lim[i] || v[i] + step < 50) continue;
        v[i] += step; d -= step;
      }
    }
    const o = {}; STAT_KEYS.forEach((k, i) => o[k] = v[i]);
    return o;
  },
  table(id) {
    if (STAT_CAP[id]) return STAT_CAP[id];
    const sc = typeof Skills !== 'undefined' && CHAR_SKILLS[id] ? Skills.school(id) : 'biz';
    const t = Caps.build(STAT_RAW[id] || STAT_RAW_SCHOOL[sc] || STAT_RAW_SCHOOL.biz, Caps.budget(id), STAT_FIX[id]);
    STAT_CAP0[id] = { ...t };
    if (BIZ_CAP[id]) BIZ_KEYS.forEach((k, i) => { t[k] = BIZ_CAP[id][i]; });   // v192：經營五項另外寫
    return STAT_CAP[id] = t;
  },
  // v165：等級曲線。Lv1 是三成，Lv180 是全滿，181～200 級照同樣的幅度往上加
  lvK(L) { const n = Math.max(1, Math.min(MAX_LVS[MAX_LVS.length - 1], Number.isFinite(L) ? L : 1)); return STAT_RULE.lv0 + (1 - STAT_RULE.lv0) * (n - 1) / (STAT_RULE.topLv - 1); },
  // v165：戰鬥能力裡「等級那一段」：（最大值 − 100）× 等級曲線，取整數
  lvPart(id, k, L) { const t = Caps.table(id), m = t[k] != null ? t[k] : 0; return Math.round(Math.max(0, m - STAT_RULE.battle) * Caps.lvK(L)); },
  // v165：這一輪的等級上限（State.maxLv）
  lvTop() { return State.maxLv(); },
  of(id, k) { const t = Caps.table(id); return t[k] != null ? t[k] : 999; },          // 999 刻度
  // v149（2026-12-19 使用者要求「魄的突破上限是突破戰鬥能力的上限，不是單純加數值」）：用魄突破上限加上去的部分，存在 G.companions[id].capUp（跟著通關紀錄帶到下一輪，見 martial.js）；
  //   疊在這一輪的境界上限上面（battle-02 v26core 那一層），最多 999
  //   v165：魄也直接加到數值上（martial.js 的 State.cb），一項最多 STAT_RULE.po（100）
  up(id, k) { const c = typeof G !== 'undefined' && G && G.companions ? G.companions[id] : null; return Caps.upOf(c, k); },
  upOf(c, k) { const v = c && c.capUp ? c.capUp[k] : 0; return Number.isFinite(v) && v > 0 ? Math.min(STAT_RULE.po, v) : 0; },
  attrMax(id, k) { return Caps.of(id, k) / 10; },                                     // 經營能力的內部刻度（0～100）
  // v159：經營能力加 n（內部刻度），回傳真正加上去的量。已經到個人上限就回傳 0，呼叫的地方就不跳「廚藝 +20」這類訊息
  gainAttr(id, k, n) {
    const c = G.companions[id]; if (!c || !c.attr || !(n > 0)) return 0;
    const v = Number.isFinite(c.attr[k]) ? c.attr[k] : 0, cap = Math.min(100, Caps.attrMax(id, k));
    const d = Math.max(0, Math.min(cap, v + n) - v);
    if (d > 0) c.attr[k] = v + d;
    return d;
  },
  sum(id, keys) { const t = Caps.table(id); return (keys || STAT_KEYS).reduce((s, k) => s + t[k], 0); },
  disp(v) { return Math.round((v || 0) * 10); },                                      // 經營能力顯示 ×10
  // 經營、戰鬥能力都夾在個人上限內
  clamp(id, g) {
    const c = (g || G).companions[id]; if (!c || !c.attr) return;
    for (const k of BIZ_KEYS) if (c.attr[k] != null) c.attr[k] = Math.min(c.attr[k], Caps.attrMax(id, k));
    // v165：戰鬥能力每次讀都照等級、實戰、魄重算（State.cb），不用在這裡夾
  },
  clampAll(g) { g = g || (typeof G !== 'undefined' ? G : null); if (g && g.companions) for (const id in g.companions) Caps.clamp(id, g); },
  capHTML(id) {
    const t = Object.assign({}, Caps.table(id)), r = typeof RARITY !== 'undefined' && RARITY[Caps.rarityOf(id)], cb6 = STAT_KEYS.slice(0, 6), top = Caps.lvTop();
    if (top > STAT_RULE.topLv) for (const k of cb6) t[k] += Caps.lvPart(id, k, top) - Caps.lvPart(id, k, STAT_RULE.topLv);   // 等級上限超過 180 級時多長的那一段
    const cell = (k) => `<span>${CB[k] || ATTRS[k] || k} <b>${t[k]}</b></span>`;
    return `<div class="cap-box"><b>個人上限${r ? `（${r.name}・戰鬥 ${cb6.reduce((s, k) => s + t[k], 0)}・經營 ${Caps.sum(id, BIZ_KEYS)}）` : ''}</b><div class="cap-row">${STAT_KEYS.slice(0, 6).map(cell).join('')}</div><div class="cap-row">${STAT_KEYS.slice(6).map(cell).join('')}</div><small>不含裝備與被動加成。</small></div>`;
  },
};
for (const id in STAT_RAW) Caps.table(id);

// ---------- v192：經營能力的成長（2026-12-23 作者：到上限太快，要有深度和發展空間） ----------
//  ・越接近這一輪的上限長得越慢：上限的一半以前照原本的量，之後慢慢減到四分之一（BizGrow.k）
//  ・每個工作有主修和旁修，旁修長主修的三成五（BIZ_GROW.SIDE）
//  ・主修練到上限以後繼續做同一個工作（或夜裡修練同一項），每 HEART 天得到一次心得，能力和上限一起 +10；
//    每一輪最多累積到 UP[輪]，單項最多到 STAT_RULE.bmax。記在 c.capUp（跟魄突破同一個欄位，會帶到下一輪），天數記在 c.heart192
const BIZ_GROW = {
  WORK: [0.2, 0.5], SLOW: 0.5, LOW: 0.25, SIDE: 0.35, HEART: 5, STEP: 1, UP: [0, 30, 60, 100],
  SIDE_OF: { cook: 'speed', waiter: 'charm', desk: 'art', cleaner: 'speed', farm: 'cook', perform: 'charm' },
};
const BizGrow = {
  top(id, k) { return Math.min(100, Caps.attrMax(id, k)); },
  // 現在的進步速度（1 → LOW）
  k(id, k) {
    const c = G.companions[id], r = (c.attr[k] || 0) / Math.max(1, BizGrow.top(id, k));
    return r <= BIZ_GROW.SLOW ? 1 : Math.max(BIZ_GROW.LOW, 1 - (1 - BIZ_GROW.LOW) * (r - BIZ_GROW.SLOW) / (1 - BIZ_GROW.SLOW));
  },
  // 照進步速度加 n，回傳實際加上去的量
  add(id, k, n) { const c = G.companions[id]; return c && c.attr && c.attr[k] != null ? Caps.gainAttr(id, k, n * BizGrow.k(id, k)) : 0; },
  full(id, k) { const c = G.companions[id]; return !!(c && c.attr) && (c.attr[k] || 0) >= BizGrow.top(id, k) - 0.05; },
  // 這一輪還能不能靠心得往上
  room(id, k) {
    const n = Math.max(1, Math.min(3, (G && G.cycle) || 1));
    return Caps.up(id, k) + BIZ_GROW.STEP * 10 <= BIZ_GROW.UP[n] && Caps.of(id, k) + BIZ_GROW.STEP * 10 <= STAT_RULE.bmax;
  },
  days(id, k) { const h = G.companions[id].heart192; return (h && Number.isFinite(h[k]) && h[k]) || 0; },
  // 到頂以後做了一天：滿 HEART 天回傳 true（能力和上限已經加好）
  heart(id, k) {
    const c = G.companions[id];
    if (!BizGrow.full(id, k) || !BizGrow.room(id, k)) return false;
    c.heart192 = c.heart192 || {};
    c.heart192[k] = BizGrow.days(id, k) + 1;
    if (c.heart192[k] < BIZ_GROW.HEART) return false;
    c.heart192[k] = 0;
    c.capUp = c.capUp || {};
    c.capUp[k] = Caps.up(id, k) + BIZ_GROW.STEP * 10;
    c.attr[k] = BizGrow.top(id, k);
    return true;
  },
  // 打烊：主修、旁修各長一點，再看有沒有心得（State.applyWork）
  work(id, job) {
    const c = G.companions[id], k = JOBS[job] && JOBS[job].attr;
    if (!k || c.attr[k] == null) return;
    const n = U.rand(BIZ_GROW.WORK[0], BIZ_GROW.WORK[1]), full = BizGrow.full(id, k);
    BizGrow.add(id, k, n);
    if (BIZ_GROW.SIDE_OF[job]) BizGrow.add(id, BIZ_GROW.SIDE_OF[job], n * BIZ_GROW.SIDE);
    if (full && BizGrow.heart(id, k)) BizGrow.news.push({ id, k });
  },
  news: [],
  say(id, k) { return `✦ ${State.name(id)}做出了心得：${ATTRS[k]}和上限 +${BIZ_GROW.STEP * 10}`; },
  flush() {
    const L = BizGrow.news.splice(0);
    if (L.length && typeof Fanfare !== 'undefined' && Fanfare.dom() && typeof UI !== 'undefined' && UI.toast) setTimeout(() => { for (const s of L) UI.toast(BizGrow.say(s.id, s.k), 'good'); }, 700);
  },
  // 修練畫面、能力提示用的一句
  tip(id, k) {
    if (!BizGrow.full(id, k)) return '';
    return BizGrow.room(id, k) ? `心得 ${BizGrow.days(id, k)}/${BIZ_GROW.HEART}` : '這一輪練到頂了';
  },
};
if (typeof window !== 'undefined') window.BizGrow = BizGrow;

// ---------- 成長都不超過個人上限（各處的 Math.min(100, …) 事後再夾一次） ----------
(function () {
  const wrapAfter = (obj, name, fn) => { Layers.wrapAny(obj, name, 'v25stats/after', (f0) => function () { const out = f0.apply(this, arguments); try { fn.apply(this, arguments); } catch (e) { Dbg.err(e); } return out; }); };
  wrapAfter(State, 'addCompanion', (g, id) => Caps.clamp(id, g));
  wrapAfter(State, 'applyWork', () => Caps.clampAll());
  wrapAfter(State, 'gainExp', (id) => Caps.clamp(id));
  wrapAfter(State, 'dayStart', () => Caps.clampAll());
  wrapAfter(State, 'advanceDay', () => Caps.clampAll());
  wrapAfter(State, 'migrate', (g) => Caps.clampAll(g));
  if (typeof Cycle !== 'undefined') wrapAfter(Cycle, 'grow', (g, id) => Caps.clamp(id, g));
  // v149：原本這裡擋住「煉體」（能力到個人上限就不能再煉）；煉體改成突破上限以後不用擋，這一層拿掉了（achieve.js 的 PoShop.body）
})();

// ---------- 真氣 ----------
const Qi = {
  max(id) {
    if (typeof G === 'undefined' || !G || !G.companions[id]) return 0;
    const e = Martial.eff999(id), t = Martial.accOf(id);
    return Math.round(30 + Math.max(0, e.ling) * 0.1 + State.lv(id) * 0.5 + ((t && t.qi) || 0));
  },
  // 一招要耗多少真氣：技能可用 s.qi 指定；否則照原本的體力消耗換算
  cost(s) {
    if (!s) return 0;
    if (typeof s.qi === 'number') return s.qi;   // qi: true 是「劍氣必中」的旗標，不是消耗
    if (s.kind && s.kind !== 'active') return 0;
    return Math.max(8, Math.min(40, Math.round((s.cost != null ? s.cost : 5) * 2.5)));
  },
  regen(id) { const t = Martial.accOf(id); return (t && t.qiRegen) || 0; },           // 飾品：每回合回復的真氣
  potions() { return POTION_ORDER.filter(k => POTIONS[k].qi); },
};
// 回氣藥：用 qi 欄位，不設 heal（既有的自動補血只認 salve／pill／elixir）
Object.assign(POTIONS, {
  qipill:   { name: '回氣丹',   qi: 40,  price: 60,  tier: 1, desc: '一人真氣 +40' },
  qidew:    { name: '凝露',     qi: 100, price: 170, tier: 2, desc: '一人真氣 +100' },
  qielixir: { name: '太清玉液', qi: 999, price: 0,   tier: 4, desc: '全隊真氣全滿（買不到；二周目起打倒頭目偶爾掉落）', all: true },
});
for (const k of ['qipill', 'qidew', 'qielixir']) if (!POTION_ORDER.includes(k)) POTION_ORDER.push(k);

// ---------- 專屬兵器（only：只有這個人能裝；數值是 999 刻度） ----------
//  src：bond＝第幾次羈絆事件演完時本人拿出來（v159：原本是好感到了、隔天早上直接給，改到劇情裡交出來，台詞在 story-09 的 BONDGEAR159）｜shop＝鐵匠鋪（要姜鐵兒在、本人在、過了某個月）｜boss＝頭目第一次倒下｜quest＝專屬支線獎勵（Gear.give）
//  v158（2026-12-20 使用者要求）：鐵匠鋪不再直接賣 shop 的專屬兵器，改賣它的鍛造圖紙（price 的三分之一，Gear.bpPrice），
//    買了記進 G.forge111.known，再到冶煉頁照一般圖紙打造（inn-06 的 Forge.craftable 放行這幾件；祕境不會掉這幾張）
const ONLY_WEAPONS = {
  wuming:    { name: '無名劍',     kind: '劍', tier: 5, wu: 320, spd: 100, per: 60, only: ['yan'],      src: { bond: 3 },  lore: '劍身無銘。他說，名字留在了很遠的地方。' },
  guanhong:  { name: '貫虹戟',     kind: '戟', tier: 5, wu: 360, def: 60,           only: ['lubu'],     src: { bond: 2 },  lore: '一戟刺出，像把天邊的虹扯了下來。' },
  xuanji:    { name: '璇璣星盤',   kind: '珠', tier: 5, ling: 330, per: 60,         only: ['yaoguang'], src: { bond: 3 },  lore: '盤上二十八宿，夜裡會自己慢慢轉。' },
  jiaowei:   { name: '焦尾琵琶',   kind: '琴', tier: 5, ling: 280, spd: 80,         only: ['guqu'],     src: { bond: 2 },  lore: '琴尾有一段燒焦的痕跡，音色卻清得像水。' },
  wanzhong:  { name: '晚鐘槌',     kind: '錘', tier: 5, ling: 300, def: 80,         only: ['zhongwan'], src: { bond: 2 },  lore: '她巡夜時敲小鐘用的木槌，握柄磨得發亮。' },
  qinglan:   { name: '青嵐劍',     kind: '劍', tier: 4, wu: 230, agi: 80, spd: 60,  only: ['qing'],     src: { quest: 1 }, lore: '青嵐一脈的佩劍，出鞘時有山風的聲音。' },
  songfeng:  { name: '松風拂塵',   kind: '扇', tier: 4, ling: 240, spd: 40,         only: ['xuan'],     src: { quest: 1 }, lore: '師父留下的拂塵，塵尾是後山的松針。' },
  jiuwei:    { name: '九尾絨扇',   kind: '扇', tier: 4, ling: 250, agi: 60,         only: ['jiu'],      src: { boss: 'blackfox' }, lore: '扇面是狐尾的絨毛，搧起來有桃花的香氣。' },
  bailian:   { name: '百鍊鎚',     kind: '錘', tier: 4, wu: 260, def: 60,           only: ['tie'],      src: { shop: 6, price: 6000 }, lore: '她替自己打的第一把鎚，打壞了九十九次。' },
  chuanyun:  { name: '穿雲獵弓',   kind: '弓', tier: 4, wu: 200, per: 120,          only: ['moyu'],     src: { shop: 5, price: 5000 }, lore: '弦是山裡老藤搓的，射得穿雲。' },
  zhenlang:  { name: '鎮浪拳套',   kind: '拳', tier: 4, wu: 240, def: 90,           only: ['hailao'],   src: { bond: 2 },  lore: '在浪頭上打出來的拳，拳套上還有鹽。' },
  lianwen:   { name: '蓮紋菜刀',   kind: '刀', tier: 3, wu: 90, per: 90, spd: 40,   only: ['lian'],     src: { bond: 2 },  lore: '家傳的菜刀，刀背刻著一朵蓮花。切菜、防身都用它。' },
  tiechi:    { name: '官府鐵尺',   kind: '棍', tier: 3, wu: 150, def: 60, per: 60,  only: ['shenyan'],  src: { quest: 1 }, lore: '量過無數案子的鐵尺。' },
  zhenyuan:  { name: '鎮遠鏢旗',   kind: '棍', tier: 3, wu: 120, def: 160,          only: ['shan'],     src: { bond: 2 },  lore: '鏢局散了，旗還在。旗桿是實心的鐵。' },
  xuanhu:    { name: '懸壺金針',   kind: '針', tier: 3, ling: 150, per: 90,         only: ['baizhi'],   src: { quest: 1 }, lore: '救人的針，也認得出人身上的死穴。' },
  tiesuan:   { name: '鐵算盤',     kind: '珠', tier: 4, wu: 240, ling: 240, def: 45, agi: 45, per: 95, only: ['player'], src: { shop: 4, price: 4800 }, lore: '叔父留在櫃檯下的算盤，珠子是玄鐵打的，撥起來叮噹作響，敲妖撥帳都是一絕。' },
};
for (const k in ONLY_WEAPONS) { if (!WEAPONS[k]) { WEAPONS[k] = ONLY_WEAPONS[k]; WEAPONS[k].id = k; WEAPONS[k].unique = true; } }

// ---------- 飾品（每人一件；數值是 999 刻度） ----------
//  order：'first' 絕對先手｜'last' 絕對後手；qi：真氣上限；qiRegen：戰鬥中每回合回復的真氣
const TRINKETS = {
  // 凡品：飾品攤
  copperring: { name: '銅指環',   tier: 1, def: 30, price: 160 },
  redcord:    { name: '紅繩結', lore: '娘親給孩子繫的平安結。不值錢，可是每個人小時候都戴過。',   tier: 1, agi: 30, price: 160 },
  windbell:   { name: '風鈴墜', lore: '小小一串銅鈴，跑起來叮叮噹噹的。',   tier: 1, spd: 30, price: 180 },
  inkbead:    { name: '墨玉珠', lore: '黑得發亮的玉珠，握久了手心會涼。',   tier: 1, ling: 30, qi: 10, price: 200 },
  tigerclaw:  { name: '虎爪墜', lore: '山裡獵戶打虎留下的爪子，掛在身上壯膽。',   tier: 1, wu: 30, price: 180 },
  // 良品：飾品攤（三月起）
  jadepei:    { name: '青玉佩', lore: '刻著雲紋的青玉佩，戴著人也跟著穩重起來。',   tier: 2, ling: 40, qi: 30, price: 720 },
  eagleeye:   { name: '鷹眼石', lore: '中間有一道金線的石頭，看起來像一隻睜著的眼睛。',   tier: 2, per: 70, price: 700 },
  lightboots: { name: '輕雲履', lore: '鞋底薄得像紙，走路一點聲音都沒有。',   tier: 2, spd: 70, price: 740 },
  softarmor:  { name: '軟蝟甲片', tier: 2, def: 70, price: 700 },
  swallow:    { name: '燕羽釵', lore: '釵頭是一片燕子的羽毛，插在頭上，人也輕快起來。',   tier: 2, agi: 70, price: 700 },
  // 珍品：夜探、一周目的頭目；先鋒令、殿後鐵牌四月起飾品攤也買得到
  qigourd:    { name: '聚氣葫蘆', lore: '巴掌大的葫蘆，打開蓋子能聞到山裡的霧氣。', tier: 3, qi: 60, qiRegen: 4 },
  wolffang:   { name: '狼牙鍊', lore: '一串狼牙穿成的鍊子，戴上它，眼神都兇了幾分。',   tier: 3, wu: 80, per: 40 },
  heartmirror:{ name: '護心鏡',   tier: 3, def: 110 },
  cloudstep:  { name: '踏雲靴', lore: '靴底繡著雲紋，跳得比別人高一點。',   tier: 3, spd: 100, agi: 40 },
  vanguard:   { name: '先鋒令', lore: '軍中先鋒拿的令牌。拿著它，就得第一個衝出去。',   tier: 3, order: 'first', wu: 60, per: 40, price: 1800, note: '先手' },   // v125：只有開戰第一回合先出手（拿掉之後每回合四成機會先出手，那一段在頭目戰反而拖累隊伍），加上武力 60、洞察 40
  rearguard:  { name: '殿後鐵牌', lore: '撤退時走在最後面的人掛的鐵牌，上面全是刀痕。', tier: 3, order: 'last', def: 80, wu: 40, price: 1800, note: '後手' },
  // 稀世：二周目的隱藏祕境、深層
  icesoul:    { name: '玄冰魄', lore: '一塊永遠不會化的冰，握在手裡也不覺得冷。',   tier: 4, ling: 120, qi: 50 },
  thunderseal:{ name: '驚雷印', lore: '印面刻著雷紋，蓋下去的時候會劈啪響一聲。',   tier: 4, order: 'first', firstP: 0.55, per: 60, note: '先手' },
  tortoise:   { name: '玄龜甲',   tier: 4, order: 'last', def: 160, note: '後手' },
  phoenix:    { name: '鳳羽', lore: '一根火紅的長羽，傳說是鳳凰飛過時掉下來的。',     tier: 4, agi: 120, spd: 80 },
  // 傳說：三周目的頭目
  taixu:      { name: '太虛環', lore: '看不出是什麼做的環。戴上它，四周好像都安靜了下來。',   tier: 5, ling: 150, qi: 120, qiRegen: 8 },   // v125：靈力 100 → 150（原本比 4 品的玄冰魄 120 還低）
  heaveneye:  { name: '天眼通', lore: '嵌在額前的一枚晶石，看什麼都比別人早一步。',   tier: 5, per: 200 },
  noshadow:   { name: '無影步', lore: '一雙黑色的軟靴，穿著它走在月光下，也看不到影子。',   tier: 5, spd: 150, agi: 70 },   // v125：迅捷 200 → 150、矯健 100 → 70（裝備評測比同品高太多）
  warlord:    { name: '霸王扳指', lore: '一枚粗大的玉扳指，聽說是古時一位霸王拉弓用的。', tier: 5, wu: 180, def: 80 },
};
for (const k in TRINKETS) TRINKETS[k].id = k;
const TRINKET_DROP = { normal: 0.012, elite: 0.09, boss: 0.6 };

const Gear = {
  news: [],
  // —— 飾品 ——
  list() { G.trinkets = G.trinkets || []; return G.trinkets; },
  owned(t) { return Gear.list().filter(x => x === t).length; },
  used(t, except) { return State.joined().filter(id => id !== except && G.companions[id].acc === t).length; },
  free(t, except) { return Gear.owned(t) - Gear.used(t, except); },
  equip(id, t) {
    const c = G.companions[id];
    if (!c || !TRINKETS[t] || Gear.free(t, id) <= 0) return false;
    c.acc = t; return true;
  },
  unequip(id) { const c = G.companions[id]; if (c) delete c.acc; },
  icon(t) { return `<span class="wpn-ic acc wt${t.tier}">${t.order === 'first' ? '先' : t.order === 'last' ? '後' : '飾'}</span>`; },
  statText(t) {
    const p = Object.keys(CB).filter(k => t[k]).map(k => `${CB[k]} ${t[k] > 0 ? '+' : ''}${t[k]}`);
    if (t.qi) p.push(`真氣 +${t.qi}`);
    if (t.qiRegen) p.push(`每回合回氣 ${t.qiRegen}`);
    if (t.order) p.push(t.order === 'first' ? '開戰時搶先出手' : '每回合最後出手');
    return p.join('・');
  },
  // 'first' | 'last' | null
  order(id) { const t = typeof G !== 'undefined' && G && G.companions[id] ? Martial.accOf(id) : null; return (t && t.order) || null; },
  // 發獎勵：kind = 'weapon' | 'trinket'。專屬兵器、已有的專屬兵器不重複給。回傳名稱（沒給成回傳 null）
  give(kind, id, quiet) {
    if (kind === 'weapon') {
      const d = WEAPONS[id]; if (!d) return null;
      if (d.only && Armory.owned(id) > 0) return null;
      Armory.give(id);
      if (!quiet) Gear.news.push({ kind: 'gear', icon: '⚔', title: d.only ? '得到專屬兵器' : '得到兵器', name: d.name, sub: `${Tier.name(d.tier)}・${d.kind}${d.only ? `・${d.only.map(x => COMPANIONS[x] ? State.name(x) : x).join('、')}專用` : ''}`, desc: Armory.statText(d) });
      return d.name;
    }
    const d = TRINKETS[id]; if (!d) return null;
    Gear.list().push(id);
    if (typeof Journal !== 'undefined' && Journal.ok && Journal.ok()) Journal.add('◈', `得到飾品「${d.name}」`);
    if (!quiet && d.tier >= 3) Gear.news.push({ kind: 'gear', icon: '◈', title: '得到飾品', name: d.name, sub: Tier.name(d.tier), desc: Gear.statText(d) });
    return d.name;
  },
  flush() {
    if (!Gear.news.length || typeof document === 'undefined') { Gear.news = []; return; }
    const L = Gear.news; Gear.news = [];
    for (const n of L) { if (typeof Fanfare !== 'undefined' && Fanfare.show) Fanfare.show(n); else if (typeof UI !== 'undefined' && UI.toast) UI.toast(`${n.title}「${n.name}」`, 'good'); }
  },
  pick(tier) { const L = Object.values(TRINKETS).filter(t => t.tier === tier); return L.length ? U.pick(L).id : null; },
  // 專屬兵器的來源說明（給列表頁、裝備視窗用）
  srcText(w) {
    const s = (WEAPONS[w] || {}).src || {};
    if (s.bond) return '羈絆事件時本人拿出來';
    if (s.shop) return '鐵匠鋪買圖紙，再冶煉打造（姜鐵兒在客棧時）';
    if (s.boss) return '打倒特定頭目';
    if (s.quest) return '完成專屬支線';
    return '';
  },
  // v159：羈絆事件演完時本人交出來（BondGear159.give）。這裡只補舊存檔：那一次羈絆事件已經演過、兵器卻還沒拿到的（每天早上檢查）
  affCheck() {
    for (const w in ONLY_WEAPONS) {
      const d = ONLY_WEAPONS[w], s = d.src || {};
      if (!s.bond || Armory.owned(w) > 0) continue;
      const id = d.only[0], c = G.companions[id];
      if (c && (c.bonds || 0) >= s.bond) { Gear.give('weapon', w); if (!c.weapon) c.weapon = w; }
    }
  },
  onlyShop() {
    if (!G.companions.tie) return [];
    // v158：賣的是圖紙；已經會這張圖紙、或手上已經有這把（舊存檔直接買過）的就不再擺出來
    return Object.keys(ONLY_WEAPONS).filter(w => { const d = ONLY_WEAPONS[w], s = d.src || {}; return s.shop && State.month() >= s.shop && G.companions[d.only[0]] && Armory.owned(w) < 1 && !Forge.known('w:' + w); });
  },
  bpPrice(w) { const d = ONLY_WEAPONS[w], p = d && d.src && d.src.price; return p ? Math.round(p / 3 / 10) * 10 : 0; },   // 兵器價錢的三分之一，取到十文
  buyOnly(w) {
    const d = ONLY_WEAPONS[w], p = Gear.bpPrice(w);
    if (!d || !p || !Gear.onlyShop().includes(w) || G.money < p) return false;
    G.money -= p; Forge.g(); G.forge111.known['w:' + w] = 1;
    return true;
  },
  // 飾品攤：凡品天天有；良品三月起；先鋒令、殿後鐵牌四月起
  shopList() {
    const m = State.month();
    return Object.keys(TRINKETS).filter(t => { const d = TRINKETS[t]; return d.price && (d.tier === 1 || (d.tier === 2 && m >= 3) || (d.tier === 3 && m >= 4)); });
  },
  buy(t) {
    const d = TRINKETS[t];
    if (!d || !d.price || !Gear.shopList().includes(t) || G.money < d.price) return false;
    G.money -= d.price; Gear.give('trinket', t, true);
    return true;
  },
  // 戰鬥勝利：飾品掉落、頭目的專屬兵器
  drop(b) {
    const r = typeof Explore !== 'undefined' && Explore.run;
    if (!r || r.arena || !b) return [];
    const out = [], first = b.boss && !G.dungeon.bosses[b.id];
    let t = null;
    if (first) { if (Math.random() < TRINKET_DROP.boss) t = Gear.pick(Armory.bossTier(b.id)); }
    else if (Math.random() < (b.elite ? TRINKET_DROP.elite : TRINKET_DROP.normal) * Explore.dropK(b, r)) t = Gear.pick(Armory.tierFor(b.L || 1));
    if (t) { Gear.give('trinket', t, !first); r.gain.trinkets = r.gain.trinkets || []; r.gain.trinkets.push(t); out.push(`飾品「${TRINKETS[t].name}」（${Tier.name(TRINKETS[t].tier)}）`); }
    if (b.boss) for (const w in ONLY_WEAPONS) {
      const d = ONLY_WEAPONS[w];
      if (d.src && d.src.boss === b.id && Armory.owned(w) < 1 && (first || Math.random() < 0.35)) { Gear.give('weapon', w); r.gain.gear = r.gain.gear || []; r.gain.gear.push(w); out.push(`專屬兵器「${d.name}」`); }
    }
    return out;
  },
  // 裝備視窗：兵器、飾品、防具、全隊
  // v136：重新排過，讓人一眼看出能不能裝、誰在用
  //  ・最上面三格是這個人身上的兵器、飾品、防具，點一格就換到那一類（第四格「全隊」看大家裝了什麼）
  //  ・清單分成：正在用／可以裝備／別人在用（可以直接拿過來）／不能用（收起來，寫原因）
  //  ・裝備的說明只放在滑鼠提示（data-tip），清單上不寫
  SLOTS: {
    weapon: { key: 'weapon', name: '兵器', ic: '⚔', on: 'wpnSet', off: 'wpnOff', arg: 'w',
      defs: () => WEAPONS, list: () => G.gear || [], fits: (id, k) => Armory.fits(id, k), icon: (d) => Armory.icon(d), stat: (d) => Armory.statText(d), owned: (k) => Armory.owned(k) },
    trinket: { key: 'acc', name: '飾品', ic: '◈', on: 'accSet', off: 'accOff', arg: 't',
      defs: () => TRINKETS, list: () => Gear.list(), fits: (id, k) => { const d = TRINKETS[k]; return !!d && (!d.only || d.only.includes(id)); }, icon: (d) => Gear.icon(d), stat: (d) => Gear.statText(d), owned: (k) => Gear.owned(k) },
    armor: { key: 'arm', name: '防具', ic: '🛡', on: 'armSet', off: 'armOff', arg: 't',
      defs: () => (typeof ARMORS !== 'undefined' ? ARMORS : {}), list: () => (typeof Armor !== 'undefined' ? Armor.list() : []), fits: (id, k) => typeof ARMORS !== 'undefined' && !!ARMORS[k], icon: (d) => Armor.icon(d), stat: (d) => Armor.statText(d), owned: (k) => Armor.owned(k) },
  },
  holders(slot, k, except) { const S = Gear.SLOTS[slot]; return State.joined().filter(h => h !== except && G.companions[h] && G.companions[h][S.key] === k); },
  tipOf(d) { return Armory.tip(d); },
  // 一列裝備：圖示、名字、品階、能力；右邊是按鈕
  rowHTML(id, slot, k, mode) {
    const S = Gear.SLOTS[slot], d = S.defs()[k], c = G.companions[id];
    const who = Gear.holders(slot, k, id), n = S.owned(k), left = n - who.length - (c[S.key] === k ? 1 : 0);
    const only = d.only ? `<span class="only-tag">${d.only.map(x => COMPANIONS[x] ? State.name(x) : x).join('、')}專用</span>` : '';
    const inh = typeof INHERIT_TIER !== 'undefined' && d.tier >= INHERIT_TIER;
    const count = d.only && slot === 'weapon' ? '' : `持有 ${n}${n > 1 && left > 0 && mode !== 'on' ? `・空著 ${left}` : ''}`;
    const users = who.length ? `<span class="g136-who">${who.map(h => `<i>${U.esc(State.name(h))}</i>`).join('')}${mode === 'on' ? '也在用' : '在用'}</span>` : '';
    let btn = '';
    if (mode === 'on') btn = `<button class="btn sm" data-act="${S.off}" data-id="${id}">卸下</button>`;
    else if (mode === 'free') btn = `<button class="btn sm primary" data-act="${S.on}" data-id="${id}" data-${S.arg}="${k}">裝備</button>`;
    else if (mode === 'taken') btn = who.map(h => `<button class="btn sm" data-act="gearTake" data-id="${id}" data-from="${h}" data-slot="${slot}" data-k="${k}">從${U.esc(State.name(h))}拿來</button>`).join('');
    const why = mode === 'no' ? `<small class="g136-why">${d.only ? `只有${d.only.map(x => COMPANIONS[x] ? State.name(x) : x).join('、')}能用` : '不能用'}</small>` : '';
    return `<div class="wpn-row g136-${mode}">${S.icon(d)}<div class="wr-main"${Gear.tipOf(d)}><b>${d.name}</b>${Tier.badge(d.tier, inh)}${only}${users}<small>${S.stat(d)}${count ? `・${count}` : ''}</small>${why}</div><div class="g136-btns">${btn}</div></div>`;
  },
  // 全隊：每個人身上的三樣
  teamHTML(cur) {
    const cell = (slot, h) => {
      const S = Gear.SLOTS[slot], k = G.companions[h][S.key], d = k && S.defs()[k];
      return d ? `<span class="g136-cell"${Gear.tipOf(d)}>${S.icon(d)}<b>${d.name}</b></span>` : `<span class="g136-cell none"><em>${S.ic}</em>沒有${S.name}</span>`;
    };
    const rows = State.joined().filter(h => G.companions[h]).map(h => `<div class="g136-team ${h === cur ? 'me' : ''}"><button class="btn sm g136-name" data-act="gearTab" data-id="${h}" data-tab="weapon">${U.esc(State.name(h))}</button>${cell('weapon', h)}${cell('trinket', h)}${cell('armor', h)}</div>`).join('');
    return `<p class="hint">點名字可以換那個人的裝備。</p><div class="g136-teams">${rows}</div>`;
  },
  modal(id, tab) {
    const c = G.companions[id]; if (!c) return;
    const T = ['weapon', 'trinket', 'armor', 'team'];
    Gear.tab = T.includes(tab) ? tab : T.includes(Gear.tab) ? Gear.tab : 'weapon';
    const t = Gear.tab;
    // 最上面：身上的三樣＋全隊
    const slotBtn = (slot) => {
      const S = Gear.SLOTS[slot], k = c[S.key], d = k && S.defs()[k];
      return `<button class="g136-slot ${t === slot ? 'on' : ''}" data-act="gearTab" data-id="${id}" data-tab="${slot}"${d ? Gear.tipOf(d) : ''}><small>${S.ic} ${S.name}</small>${d ? `${S.icon(d)}<b>${d.name}</b>` : '<em>空著</em>'}</button>`;
    };
    const slots = `<div class="g136-slots gear-tabs">${slotBtn('weapon')}${slotBtn('trinket')}${slotBtn('armor')}<button class="g136-slot team ${t === 'team' ? 'on' : ''}" data-act="gearTab" data-id="${id}" data-tab="team"><small>👥 全隊</small><b>誰裝了什麼</b></button></div>`;
    let body = '';
    if (t === 'team') body = Gear.teamHTML(id);
    else {
      const S = Gear.SLOTS[t], defs = S.defs();
      const kinds = [...new Set(S.list())].filter(k => defs[k]).sort((a, b) => defs[b].tier - defs[a].tier || S.owned(b) - S.owned(a));
      const on = [], free = [], taken = [], no = [];
      for (const k of kinds) {
        if (c[S.key] === k) on.push(k);
        else if (!S.fits(id, k)) no.push(k);
        else if (S.owned(k) - Gear.holders(t, k, id).length > 0) free.push(k);
        else taken.push(k);
      }
      const sec = (title, list, mode, note) => list.length ? `<div class="g136-sec g136-sec-${mode}"><h4>${title}<small>${list.length} 件${note ? `・${note}` : ''}</small></h4>${list.map(k => Gear.rowHTML(id, t, k, mode)).join('')}</div>` : '';
      body = kinds.length ? sec('正在用', on, 'on') + sec('可以裝備', free, 'free') + sec('別人在用', taken, 'taken', '拿過來，對方身上那件就空了')
        + (no.length ? `<details class="g136-sec g136-sec-no"><summary>不能用的${S.name}<small>${no.length} 件</small></summary>${no.map(k => Gear.rowHTML(id, t, k, 'no')).join('')}</details>` : '')
        : `<p class="hint">還沒有${S.name}</p>`;
      if (kinds.length && !on.length && !free.length && !taken.length) body = `<p class="hint">沒有${State.name(id)}能用的${S.name}。</p>` + body;
    }
    const main = Martial.mainStat(id);
    const head = t === 'armor' ? '防具加防禦，也能減少隊伍受到的傷害。'
      : `主要靠<b>${CB[main]}</b>出手（${main === 'ling' ? '術法' : '武技'}）。裝備加的是戰鬥能力，外出、冒險隊、比武都算，不影響白天顧店。${Martial.mastery(id) > 1 ? `<br>⭐ 兵器專精：兵器的加成 ×${Martial.mastery(id)}。` : ''}`;
    UI.modal(`<h2>⚔ ${U.esc(State.name(id))}的裝備</h2>
      <div class="hint gear-head">${Martial.html(id)}${head}</div>
      ${Caps.capHTML(id)}
      ${slots}
      <div class="wpn-list g136-list">${body}</div>`, [{ text: '關閉' }], { cls: 'wpn-modal' });
  },
};

// ---------- 角色說明（頭像提示用，純文字） ----------
if (typeof Roster !== 'undefined') {
  Roster.tip = function (id) {
    const d = COMPANIONS[id]; if (!d) return '';
    const name = typeof G !== 'undefined' && G && id === 'player' ? G.playerName : d.name;
    const r = Roster.rarity(id) || (id === 'player' ? RARITY.epic : null), sc = typeof Skills !== 'undefined' && CHAR_SKILLS[id] ? SCHOOL_NAME[Skills.school(id)] : '';
    const head = [d.title, r && r.name, sc, MATE_ROLE[id]].filter(Boolean).join('・');
    const bio = d.bio ? (typeof Gender !== 'undefined' && Gender.tx ? Gender.tx(d.bio, 'narr') : d.bio) : '';
    return `${name}｜${head}${bio ? '\n' + bio : ''}`;
  };
}

// ---------- 掉落、每天早上的檢查、周目繼承 ----------
(function () {
  const d0 = Layers.below('Armory.drop', 'v25stats', Armory);
  Layers.add('Armory.drop', 'v25stats', function (b) {
    const extra = Gear.drop(b);                 // 先看（頭目是不是第一次倒下要在 Armory.drop 之前判斷也一樣：bosses 旗標在 win() 後面才設）
    const w = d0.apply(this, arguments);
    return [w, ...extra].filter(Boolean).join('、') || null;
  }, Armory);
  const ds0 = Layers.below('State.dayStart', 'v25stats', State);
  Layers.add('State.dayStart', 'v25stats', function () { const out = ds0.apply(this, arguments); try { Gear.affCheck(); } catch (e) { Dbg.err(e); } return out; }, State);
  // 離開的人把裝備留下
  if (typeof Cycle !== 'undefined') {
    Cycle.onRecord(function (r) {
      if (r && r.carry) {
        r.carry.trinkets = (G.trinkets || []).filter(t => TRINKETS[t] && TRINKETS[t].tier >= INHERIT_TIER);
      }
    }, 'v25stats.js');
    Cycle.onApply(function (g, rec) {
      if (g) g.trinkets = ((rec && rec.carry && rec.carry.trinkets) || []).filter(t => TRINKETS[t] && TRINKETS[t].tier >= INHERIT_TIER);
    }, 'v25stats.js');
  }
  if (typeof INHERIT !== 'undefined') { const it = INHERIT.find(o => o.id === 'items'); if (it && !/飾品/.test(it.desc)) it.desc = it.desc.replace('兵器', '兵器、飾品'); }
  if (typeof Tier !== 'undefined' && Tier.keptHTML) {
    const kh0 = Layers.below('Tier.keptHTML', 'v25stats', Tier);
    Layers.add('Tier.keptHTML', 'v25stats', function () {
      const h = kh0.call(this);
      const n = (G && G.trinkets || []).filter(t => TRINKETS[t] && TRINKETS[t].tier >= INHERIT_TIER).length;
      return n ? h.replace('會帶到下一輪：', `會帶到下一輪：飾品 ${n} 件・`) : h;
    }, Tier);
  }
})();

// ---------- 介面 ----------
if (typeof window !== 'undefined') Boot.onLoad(() => {
  if (typeof UI === 'undefined') return;
  UI.onAct(['gearTab', 'gearTake', 'accSet', 'accOff', 'buyTrinket', 'buyOnly', 'wpnOpen'], function (a, ds, el, next) {
    if (a === 'gearTab') { Gear.modal(ds.id, ds.tab); return; }
    // v136：別人在用的裝備，直接拿過來（對方那一格變空）
    if (a === 'gearTake') {
      const S = Gear.SLOTS[ds.slot], d = S && S.defs()[ds.k], from = G.companions[ds.from], to = G.companions[ds.id];
      if (!d || !from || !to || from[S.key] !== ds.k || !S.fits(ds.id, ds.k)) { Gear.modal(ds.id, ds.slot); return; }
      delete from[S.key]; to[S.key] = ds.k;
      UI.toast(`${State.name(ds.from)}把「${d.name}」交給了${State.name(ds.id)}`, 'good');
      Gear.modal(ds.id, ds.slot);
      if (Game.phase === 'night' && UI.renderNight) UI.renderNight(); else if (UI.renderTabBody) UI.renderTabBody();
      return;
    }
    if (a === 'accSet' || a === 'accOff') {
      if (a === 'accSet') { if (!Gear.equip(ds.id, ds.t)) UI.toast('這件飾品沒有空的了', 'bad'); else UI.toast(`${State.name(ds.id)}戴上了「${TRINKETS[ds.t].name}」`, 'good'); }
      else Gear.unequip(ds.id);
      Gear.modal(ds.id, 'trinket');
      if (Game.phase === 'night' && UI.renderNight) UI.renderNight(); else if (UI.renderTabBody) UI.renderTabBody();
      return;
    }
    if (a === 'buyTrinket') {
      if (Gear.buy(ds.id)) { UI.toast(`買下了「${TRINKETS[ds.id].name}」，到夥計卡上的裝備鈕戴上`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    if (a === 'buyOnly') {
      if (Gear.buyOnly(ds.id)) { UI.toast(`姜鐵兒把「${WEAPONS[ds.id].name}」的圖紙交給你，到「製作」的冶煉頁打造`, 'good'); UI.renderTop(); UI.renderTabBody(); }
      else UI.toast('銀兩不足！', 'bad');
      return;
    }
    if (a === 'wpnOpen') Gear.tab = 'weapon';
    return next();
  }, 'v25stats.js');
  // 市集：飾品攤、姜鐵兒的專屬兵器
  if (UI.tabMarket) {
    const tm0 = Layers.below('UI.tabMarket', 'v25stats', UI);
    Layers.add('UI.tabMarket', 'v25stats', function () {
      let h = tm0.apply(this, arguments);
      const only = Gear.onlyShop().map(w => {
        const d = WEAPONS[w];
        const p = Gear.bpPrice(w);   // v158：賣圖紙
        return `<div class="shop-item">${Armory.icon(d)}<div${Armory.tip(d)}><b>圖紙・${d.name}</b>${Tier.badge(d.tier)}<span class="only-tag">${d.only.map(x => State.name(x)).join('、')}專用</span><small>${Armory.statText(d)}</small></div><button class="btn sm" data-act="buyOnly" data-id="${w}" ${G.money < p ? 'disabled' : ''}>${p} 文</button></div>`;
      }).join('');
      if (only) h += `<h3 title="姜鐵兒替夥伴畫的專屬兵器圖紙，買了到冶煉頁打造，只有本人能用">鐵匠鋪・量身打造</h3><div class="shop-list">${only}</div>`;
      const rows = Gear.shopList().map(t => {
        const d = TRINKETS[t];
        return `<div class="shop-item">${Gear.icon(d)}<div${Armory.tip(d)}><b>飾品・${d.name}</b>${Tier.badge(d.tier)}<small>${Gear.statText(d)}${Gear.owned(t) ? `・持有 ${Gear.owned(t)}` : ''}</small></div><button class="btn sm" data-act="buyTrinket" data-id="${t}" ${G.money < d.price ? 'disabled' : ''}>${d.price} 文</button></div>`;
      }).join('');
      return h + `<h3 title="每人可戴一件：加戰鬥能力、真氣，有的能決定出手先後">飾品攤</h3><div class="shop-list">${rows}</div>`;
    }, UI);
  }
  // 畫面重畫前：能力夾在個人上限內、把新到手的裝備亮出來
  for (const fn of ['renderPrep', 'renderNight', 'tabStaff']) {
    if (typeof UI[fn] !== 'function') continue;
    Layers.wrap(UI, 'UI', fn, 'v25stats/clamp', (f0) => function () { Caps.clampAll(); const out = f0.apply(this, arguments); if (fn !== 'tabStaff') Gear.flush(); return out; });
  }
  for (const fn of ['doTrain', 'checkBond']) {
    if (typeof UI[fn] !== 'function') continue;
    Layers.wrap(UI, 'UI', fn, 'v25stats/clamp', (f0) => function () { const out = f0.apply(this, arguments); Caps.clampAll(); return out; });
  }
});

;
// ===== [v25battle.js] 出手順序、真氣、閃避和戰鬥節奏 =====
// ============================================================
//  v25：戰鬥——出手順序、真氣、節奏與打擊感
//  ・出手順序：每回合把我方每個人、敵方每個單位依「迅捷」排好輪流出手（explore.js 的 round／turnStep）
//    飾品 Gear.order(id) = 'first' 絕對先手、'last' 絕對後手
//  ・矯健 = 閃避（敵人挑中的那個人閃過，這一下不扣綜合體力）；會心看洞察（Explore.critRate，由 stats 模組提供）
//  ・真氣：每人各自一條（r.qi[id]），主動技能耗真氣、不再扣綜合體力；普攻回 4%，每次探索行動回 10%
//    回氣藥（POTIONS[k].qi）：硬仗裡自動吞，沒在打的時候可以手動用
//  ・節奏：每個行動一拍——前搖 → 命中頓點（hit-stop）→ 數字彈跳；會心／重擊白閃加震動、擊倒慢動作
//    快轉（r.fast）與無頭（Explore.headless）時同步跑完，邏輯完全一樣
//  ・Explore.emit(ev, data)：給音效模組的事件（swing cast hit dodge guard heal buff stun break enemyAtk charge ko win lose lvup qiOut potion）
//  stats 模組的 Qi／Gear／Martial.eff().spd 還沒載入時都有備援
// ============================================================

const BATTLE_PACE = {            // 毫秒（節奏 ×2 時減半）
  // 2026-12-22 作者：怪物打太久、打得煩躁。平常的一來一往都縮短，會心、重擊、擊倒的停頓照舊，快慢的差別才明顯
  windupAtk: 150, windupSkill: 320, attack: 350, skill: 530, potion: 380, defend: 240, idle: 280,
  enemy: 440, heavy: 900, add: 320, round: 170, crit: 160, ko: 340,
};
const TEMPO = { windup: 1, attack: 1, enemy: 1, add: 1, round: 1, defend: 1, idle: 1, potion: 1 };   // 跟著戰況變快的動作（招式、重擊不變，特效才放得完）
const DANGER_HP = 0.3;           // 有人的生命低到幾成，畫面四周開始跟著心跳泛紅
const FOE_SPD = { bat: 1.3, bird: 1.3, fox: 1.25, wisp: 1.2, rat: 1.2, dog: 1.15, ghost: 1.1, bug: 1.05, tanuki: 1.05, soldier: 1, lizard: 0.95, skeleton: 0.9, plant: 0.75, zombie: 0.7, golem: 0.65 };
const QI_REGEN = { attack: 0.04, tick: 0.10 };
const DODGE_CAP = 0.4;

Object.assign(Explore, {
  hitStop: 0, slowmo: 0, flashT: 0, flashC: '255,255,255',
  emit(ev, data) { },
  sync(r = Explore.run) { return !!(Explore.headless || (r && r.fast)); },
  // 等一拍再做下一件事（期間換了場、打完了就作罷）
  beat(fn, ms) {
    const r = Explore.run;
    if (Explore.sync(r)) return fn();
    setTimeout(() => { if (Explore.run === r && r && !r.over) fn(); }, ms);
  },
  pace(kind, info, plan) {
    const k = ((typeof G !== 'undefined' && G && G.exSpeed === 2) ? 0.5 : 1) * (TEMPO[kind] ? Explore.tempo() : 1);
    const P = BATTLE_PACE;
    let ms;
    if (kind === 'windup') ms = plan && plan.kind === 'skill' ? P.windupSkill : plan && plan.kind === 'attack' ? P.windupAtk : 80;
    else if (kind === 'skill') {
      const s = plan && plan.skill, life = s ? (VFX_LIFE[s.vfx || VFX_DEFAULT[s.type] || 'slash'] || 0.7) : 0.7;
      ms = Math.max(P.skill, life * 780);
    } else ms = P[kind] != null ? P[kind] : 400;
    if (info && info.crit) ms += P.crit;
    if (info && info.ko) ms += P.ko;
    return Math.round(ms * k);
  },

  // 戰況的快慢：一般戰鬥打久了越打越快，不拖；頭目、比武到了有一方快撐不住的時候加快
  tempo() {
    const r = Explore.run, b = r && r.battle;
    if (!b) return 1;
    if (!b.boss && !r.arena) return b.round >= 7 ? 0.7 : b.round >= 4 ? 0.85 : 1;
    return (b.hp > 0 && b.hp < b.hpMax * 0.25) || Explore.danger(r) > 0 ? 0.82 : 1;
  },
  // 還站著的人裡有沒有人快倒了：0＝沒有，越接近 1 越危險
  danger(r = Explore.run) {
    if (!r || r.over || !r.battle || !r.hp || typeof HP42 === 'undefined') return 0;
    const a = HP42.alive(r); if (!a.length) return 0;
    const x = Math.min(...a.map(id => HP42.ratio(r, id)));
    return x < DANGER_HP ? Math.min(1, 0.4 + (DANGER_HP - x) / DANGER_HP * 0.6) : 0;
  },
  // 心跳：每一下記時間給畫面用，順便響一聲
  heart: { on: 0, t: 9, next: 0 },
  heartTick(dt) {
    const H = Explore.heart, k = Explore.danger();
    H.on += ((k || 0) - H.on) * Math.min(1, dt * 5);
    H.t += dt; H.next -= dt;
    if (!k) { H.next = 0.25; return; }
    if (H.next <= 0) { H.t = 0; H.next = 1.15 - 0.4 * k; if (typeof Sfx !== 'undefined' && Sfx.play) Sfx.play('heart'); }
  },
  // 四周的暗紅色：兩下一組，咚咚，再慢慢退
  heartDraw(g) {
    const H = Explore.heart; if (H.on < 0.03) return;
    const p = Math.max(Math.exp(-H.t * 7), H.t > 0.2 ? 0.7 * Math.exp(-(H.t - 0.2) * 6) : 0), a = H.on * (0.05 + 0.13 * p);
    g.save();
    g.fillStyle = `rgba(150,16,20,${a.toFixed(3)})`;
    for (let i = 0; i < 7; i++) { const w = 3 + i * 4; g.fillRect(0, 0, 320, w); g.fillRect(0, 180 - w, 320, w); g.fillRect(0, w, w, 180 - 2 * w); g.fillRect(320 - w, w, w, 180 - 2 * w); }
    g.restore();
  },

  // ---------- 真氣 ----------
  qiBase(id) {
    if (typeof Qi !== 'undefined' && Qi.max) { const v = Qi.max(id); if (v > 0) return Math.round(v); }
    return 80 + State.lv(id);
  },
  qiState(r = Explore.run) {
    if (!r) return null;
    if (!r.qi) { r.qi = {}; r.qiMax = {}; }
    for (const id of r.party) if (r.qiMax[id] == null) { r.qiMax[id] = Explore.qiBase(id); r.qi[id] = r.qiMax[id]; }
    return r;
  },
  qiMax(id, r = Explore.run) { const q = Explore.qiState(r); return q ? q.qiMax[id] || 0 : Explore.qiBase(id); },
  qiLeft(id, r = Explore.run) { const q = Explore.qiState(r); return q ? q.qi[id] || 0 : Explore.qiBase(id); },
  qiCost(s) {
    if (!s || s.kind === 'passive') return 0;
    if (typeof Qi !== 'undefined' && Qi.cost) { const v = Qi.cost(s); if (v != null && v >= 0) return Math.round(v); }
    return typeof s.qi === 'number' ? s.qi : Math.round(5 + (s.cost || 0) * 1.5);
  },
  // id 為 null＝全隊；回傳實際增減的量（全隊時是總和）
  qiAdd(id, n, r = Explore.run) {
    const q = Explore.qiState(r); if (!q) return 0;
    let tot = 0;
    for (const k of (id ? [id] : r.party)) {
      const b0 = q.qi[k] || 0;
      q.qi[k] = Math.max(0, Math.min(q.qiMax[k], b0 + n));
      tot += q.qi[k] - b0;
    }
    return Math.round(tot);
  },
  qiPotions() { return Object.keys(POTIONS).filter(k => POTIONS[k].qi && (G.potions[k] || 0) > 0); },
  // 沒在戰鬥時手動用回氣藥：給真氣最少的人（全隊型的藥就全隊）
  useQiPotion(k) {
    const r = Explore.run, p = POTIONS[k];
    if (!r || r.over || r.battle || r.encounter || !p || !p.qi || !((G.potions[k] || 0) > 0)) return false;
    const low = [...r.party].sort((a, c) => Explore.qiLeft(a, r) / Explore.qiMax(a, r) - Explore.qiLeft(c, r) / Explore.qiMax(c, r))[0];
    if (!p.all && Explore.qiLeft(low, r) >= Explore.qiMax(low, r)) { if (!Explore.headless && typeof UI !== 'undefined') UI.toast('大家的真氣都是滿的', ''); return false; }
    G.potions[k]--;
    const n = Explore.qiAdd(p.all ? null : low, p.qi, r);
    Explore.emit('potion', { id: low, potion: k });
    Explore.float(low, '+' + n, '#80c0ff');
    Explore.log(`${p.all ? '大家' : State.name(low)}服下「${p.name}」，真氣回復 ${n}。（剩 ${G.potions[k]} 個）`, 'good');
    Explore.render();
    return true;
  },
  qiPotHTML(r) {
    const ks = Explore.qiPotions();
    if (!ks.length || !r || r.arena) return '';
    return `<div class="ex-qipot"><span>回氣</span>${ks.map(k => `<button class="fchip" data-act="ex" data-op="qipot" data-id="${k}" title="${U.esc(POTIONS[k].desc || '')}">${POTIONS[k].name} ×${G.potions[k]}</button>`).join('')}</div>`;
  },

  // ---------- 出手順序 ----------
  spdOf(id) {
    const e = typeof Martial !== 'undefined' ? Martial.eff(id) : null;
    const v = e ? (e.spd != null ? e.spd : e.agi) : (G.companions[id].attr.speed || 0);
    return Math.max(1, v || 0);
  },
  foeSpd(x) {
    const d = x.d || ENEMIES[x.id] || {}, P = lvPow(x.L || d.L || 1);
    const k = d.spd != null ? d.spd : (FOE_SPD[d.spr] || 1) * (d.boss ? 1.1 : 1);
    return (14 + P * 2.8) * k * (x.elite ? 1.1 : 1);
  },
  orderPin(id) { return typeof Gear !== 'undefined' && Gear.order ? Gear.order(id) : null; },
  // [{ id }（我方）｜{ x }（敵方單位）]，快的在前
  buildOrder(b, r = Explore.run) {
    const L = [];
    for (const id of r.party) { const p0 = Explore.orderPin(id), ac = p0 === 'first' && typeof Martial !== 'undefined' ? Martial.accOf(id) : null, pin = p0 === 'first' && b.round > 1 && !(Math.random() < ((ac && ac.firstP) || 0)) ? null : p0; L.push({ id, pin, v: Explore.spdOf(id) * U.rand(0.88, 1.12) }); }
    L.push({ x: b, v: Explore.foeSpd(b) * U.rand(0.88, 1.12) });
    if (b.boss && b.fury) { L[L.length - 1].v *= 1.5; L.push({ x: b, v: Explore.foeSpd(b) * U.rand(0.88, 1.12), fury: true }); }
    else { const tp = Explore.twinP(b); if (tp > 0 && Math.random() < tp) L.push({ x: b, v: Explore.foeSpd(b) * U.rand(0.88, 1.12), twin: true }); }   // v124：蝕歲龍、司歲第二階段以後、異種急了以後，有機會多出手一次（傷害減半，見 Explore.twinP、turnStep）   // v121：頭目發狠（Explore.fury）後出手快、一回合兩次
    for (const a of Explore.liveAdds(b)) L.push({ x: a, v: Explore.foeSpd(a) * U.rand(0.88, 1.12) });
    const rank = (u) => u.pin === 'first' ? 0 : u.pin === 'last' ? 2 : 1;
    L.sort((p, q) => rank(p) - rank(q) || q.v - p.v);
    { const ti = L.findIndex(u => u.twin), bi = L.findIndex(u => u.x === b && !u.twin && !u.fury); if (ti >= 0 && bi > ti) { L[ti].twin = false; L[bi].twin = true; } }   // v124：減半的一定是後面那一次
    return L;
  },
  orderHTML(b) {
    if (!b || !b.order || !b.order.length) return '';
    const cell = (u, i) => {
      const done = i < b.oi, cur = i === b.oi;
      if (u.id) return `<span class="eo me ${done ? 'done' : ''} ${cur ? 'cur' : ''} ${u.pin || ''}" title="${U.esc(State.name(u.id))}${u.pin === 'first' ? '（飾品：先手）' : u.pin === 'last' ? '（飾品：後手）' : ''}"><img class="pt" src="${portraitURL(LOOKS[u.id], 2)}" alt="">${u.pin === 'first' ? '<i>先</i>' : u.pin === 'last' ? '<i>後</i>' : ''}</span>`;
      const dead = u.x !== b && !(u.x.hp > 0 && !u.x.fled);
      return `<span class="eo foe ${done || dead ? 'done' : ''} ${cur ? 'cur' : ''} ${u.x === b && b.boss ? 'boss' : ''}" title="${U.esc(u.x.name)}">${U.esc(u.x.name.replace(/^★/, '').slice(0, 2))}</span>`;
    };
    return `<div class="ex-order" title="這回合的出手順序（看迅捷）"><small>出手</small>${b.order.map(cell).join('<em>›</em>')}</div>`;
  },

  // ---------- 閃避 ----------
  dodgeOf(id) {
    if (typeof Explore.dodgeRate === 'function') return Math.max(0, Math.min(DODGE_CAP, Explore.dodgeRate(id)));
    const e = typeof Martial !== 'undefined' ? Martial.eff(id) : null;
    return Math.max(0, Math.min(DODGE_CAP, (e ? e.agi : G.companions[id].attr.speed) / 400));
  },
  dodged(id, heavy) {
    const r = Explore.run, b = r && r.battle;
    if (b && b.charm && b.charm[id]) return false;
    if (Math.random() >= Explore.dodgeOf(id) * (heavy ? 0.5 : 1)) return false;
    Explore.float(id, '閃', '#a0e0ff');
    Explore.emit('dodge', { id });
    if (!Explore.headless) { Explore.anim.dodge = { id, t: 0.3 }; }
    return true;
  },

  // ---------- 前搖與命中 ----------
  swingKind(id) {
    const w = typeof Martial !== 'undefined' && Martial.gearOf ? Martial.gearOf(id) : null;
    if (w && w.kind) return w.kind;
    return typeof Martial !== 'undefined' && Martial.mainStat && Martial.mainStat(id) === 'ling' ? '符' : '拳';
  },
  windup(id, plan) {
    if (Explore.headless) return;
    const d = Explore.pace('windup', null, plan) / 1000;
    if (plan.kind === 'skill') {
      const s = plan.skill;
      Explore.anim.windup = { id, t: d, d };
      Explore.castSeq = 1;
      if (s.name) Explore.callout(id, s.name + '！');
      Explore._called = true;
      Explore.emit('cast', { id, vfx: s.vfx || VFX_DEFAULT[s.type] || 'slash', type: s.type, kind: Explore.swingKind(id), pre: true });
    } else if (plan.kind === 'attack') {
      Explore.anim.windup = { id, t: d, d };
      Explore.emit('swing', { id, kind: Explore.swingKind(id) });
    }
  },
  // 命中的頓點：o.crit 會心｜o.foe 我方挨打｜o.heavy 重擊｜o.ko 擊倒
  impact(o = {}) {
    Explore.emit('hit', { crit: !!o.crit, heavy: !!o.heavy, foe: !!o.foe, ko: !!o.ko, dmg: o.dmg || 0 });
    if (Explore.headless) return;
    const r = Explore.run;
    if (r && r.fast) return;
    if (o.counter) { Explore.hitStop = Math.max(Explore.hitStop, 0.03); return; }
    if (o.foe) {
      Explore.hitStop = Math.max(Explore.hitStop, o.heavy ? 0.14 : 0.05);
      if (o.heavy) { Explore.flashT = 0.3; Explore.flashC = '255,80,60'; Explore.shake = Math.max(Explore.shake, 0.45); }
      return;
    }
    Explore.hitStop = Math.max(Explore.hitStop, o.crit ? 0.12 : 0.055);
    if (o.crit) { Explore.flashT = 0.22; Explore.flashC = '255,255,240'; Explore.shake = Math.max(Explore.shake, 0.28); }
    else Explore.shake = Math.max(Explore.shake, 0.08);
    if (o.ko) { Explore.slowmo = Math.max(Explore.slowmo, o.big ? 0.7 : 0.35); Explore.shake = Math.max(Explore.shake, 0.3); }
  },
});

// ---------- 掛接 ----------
(function () {
  // 技能喊招已經在前搖時喊過了，出手時不再喊一次
  const c0 = Layers.below('Explore.cast', 'v25battle', Explore);
  Layers.add('Explore.cast', 'v25battle', function (id, s, targets, quiet) {
    const called = Explore._called; Explore._called = false;
    if (!quiet && s && s.name && !called) Explore.emit('cast', { id, vfx: s.vfx || VFX_DEFAULT[s.type] || 'slash', type: s.type });
    return c0.call(this, id, s, targets, quiet || called);
  }, Explore);
  // 每次探索行動（半個時辰）回一點真氣
  const t0 = Layers.below('Explore.tick', 'v25battle', Explore);
  Layers.add('Explore.tick', 'v25battle', function () {
    const out = t0.apply(this, arguments);
    const r = Explore.run;
    if (r && !r.arena) for (const id of r.party) Explore.qiAdd(id, Math.max(1, Math.round(Explore.qiMax(id, r) * QI_REGEN.tick)), r);
    return out;
  }, Explore);
  // 升級音效
  const g0 = Layers.below('Explore.giveExp', 'v25battle', Explore);
  Layers.add('Explore.giveExp', 'v25battle', function (n, ids) {
    const r = Explore.run, cnt = () => r ? r.party.reduce((s, id) => s + ((r.ups[id] || []).length), 0) : 0;
    const c = cnt(), out = g0.apply(this, arguments);
    if (cnt() > c) Explore.emit('lvup', {});
    return out;
  }, Explore);
  // 頓點、慢動作、白閃
  const u0 = Layers.below('Explore.update', 'v25battle', Explore);
  Layers.add('Explore.update', 'v25battle', function (dt) {
    if (Explore.flashT > 0) Explore.flashT = Math.max(0, Explore.flashT - dt);
    Explore.heartTick(dt);
    if (Explore.anim && Explore.anim.dodge) { Explore.anim.dodge.t -= dt; if (Explore.anim.dodge.t <= 0) Explore.anim.dodge = null; }
    if (Explore.hitStop > 0) { Explore.hitStop -= dt; dt *= 0.04; }
    else if (Explore.slowmo > 0) { Explore.slowmo -= dt; dt *= 0.3; }
    return u0.call(this, dt);
  }, Explore);
  const d0 = Layers.below('Explore.draw', 'v25battle', Explore);
  Layers.add('Explore.draw', 'v25battle', function (g) {
    const out = d0.apply(this, arguments);
    const r = Explore.run;
    if (r && Explore.anim && Explore.anim.dodge) {   // 閃避的殘影
      const dg = Explore.anim.dodge, i = r.party.indexOf(dg.id);
      if (i >= 0 && typeof getCharSprite === 'function') {
        const spr = getCharSprite(LOOKS[dg.id]), k = dg.t / 0.3;
        g.save(); g.globalAlpha = 0.45 * k; g.globalCompositeOperation = 'lighter';
        g.drawImage(spr.idle, 0, 0, 12, 18, Explore.px(i) - Math.round((1 - k) * 14), 166 - 36, 24, 36);
        g.restore();
      }
    }
    Explore.heartDraw(g);
    // v172（2026-12-21）：被重擊、會心時原本整個畫面蓋一層五成半的紅（或白），加上定格，畫面有一瞬間只剩一片色塊。
    // 改成中間淡、四邊濃：中間最多兩成，往外一圈一圈加深，打擊感留著，人物和頭目還看得見
    if (Explore.flashT > 0) {
      const fa = Math.min(0.55, Explore.flashT * 2.2);
      g.fillStyle = `rgba(${Explore.flashC},${(fa * 0.4).toFixed(3)})`; g.fillRect(0, 0, 320, 180);
      g.fillStyle = `rgba(${Explore.flashC},${(fa * 0.13).toFixed(3)})`;
      for (let i = 0; i < 9; i++) { const w = 4 + i * 4; g.fillRect(0, 0, 320, w); g.fillRect(0, 180 - w, 320, w); g.fillRect(0, w, w, 180 - 2 * w); g.fillRect(320 - w, w, w, 180 - 2 * w); }
    }
    return out;
  }, Explore);
})();
