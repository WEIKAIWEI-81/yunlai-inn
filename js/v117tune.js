// ============================================================
//  v117：2026-12-16 大批修改之後的頭目強度重調（K 組，戰鬥平衡）
//  ・頭目變身（v113，二周目起第二階段、司歲和蝕歲龍三階段）、異種等級（v112）、冶煉裝備（v111）、
//    種族加成（v112race）合併之後，用無頭戰鬥重新量每隻頭目在祕境建議等級的勝率，
//    調到強隊（那個時點拿得到的夥伴、技能、裝備含冶煉、藥）在建議等級大約四成到七成
//  ・BOSS117.K：{ 頭目: { 輪: 倍率 } }，輪是 LV97.cyc()（1、2、3；3 也管四周目以後和最終主線）
//    倍率乘在開打時的生命、攻擊、防禦上（每場只乘一次），疊在 LV97.TUNE、BOSS101、BOSS102 之後；
//    也可以寫成 { hp, atk, def } 分開給
//  ・變身每一階段 +10%（PH113.UP）照使用者的決定不動
//  ・比武、重播以外的頭目戰都算；比武不受影響
//  ・量測方法、改前改後的勝率在 docs/分工-2026-12-16/片段-K平衡.md
//  （載入順序：放在 v113phase、v114bal 之後，包 Explore.passiveAuras，排在最外面）
// ============================================================
const BOSS117 = {
  // 頭目 × 輪的倍率（2026-12-16 量測：強隊在建議等級打 60 場，內插到勝率約五成五，見片段檔）
  // 第二版：v113 變身改成生命三成時變身、回到新上限七成之後，二周目以後全部重量重調
  K: {
    bellsoul: { 3: 0.63 },
    blackfox: { 1: 0.87, 2: 0.73, 3: 0.59 },   // 鎮脈釘的王：各周目放偏容易的那一邊
    colossus: { 2: 1.1, 3: 0.79 },
    deepwhale: { 3: 0.63 },
    emberwyrm: { 3: 0.59 },
    ferrylord: { 3: 0.48 },
    frostfox: { 3: 0.52 },
    guiao: { 2: 0.75, 3: 0.71 },
    halberdsoul: { 2: 0.74, 3: 0.87 },
    lavagolem: { 1: 1.3, 2: 0.96, 3: 0.86 },   // 一周目使用者覺得還可以，只加到 1.3；鎮脈釘的王：二周目以後放偏容易的那一邊
    luanbird: { 3: 0.6 },
    meteorhound: { 3: 0.71 },
    qianhui: { 2: 0.75, 3: 0.72 },
    shaci: { 3: 0.81 },
    shalai: { 3: 0.72 },
    shazuo: { 3: 0.62 },
    shisuilong: { 3: 0.58 },
    sisui: { 3: 0.46 },
    skyblade: { 3: 0.7 },
    skywolf: { 1: 1.01, 2: 0.89, 3: 0.95 },   // 鎮脈釘的王
    swordsoul: { 1: 1.04, 2: 0.96, 3: 0.8 },   // 鎮脈釘的王
    tianshu: { 3: 0.68 },
    wargeneral: { 3: 0.55 },
    wuxiang: { 3: 0.59 },
    xiadragon: { 1: 0.99, 2: 1.11, 3: 0.92 },
    yandemon: { 2: 0.8 },
    zombieking: { 1: 1.41, 2: 1.27, 3: 0.9 },
  },




  // 這隻頭目在這一輪、這一項（hp／atk／def）的倍率
  mul(id, c, key) {
    const e = (BOSS117.K[id] || {})[c];
    if (Number.isFinite(e)) return e;
    if (e && Number.isFinite(e[key])) return e[key];
    return 1;
  },
  cyc() { return typeof LV97 !== 'undefined' && LV97.cyc ? LV97.cyc() : Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1); },
};

// ---------- 異種、劇情精英戰 ----------
//  ・STORY：劇情精英戰（v112 會拉到這一層一般妖物的最高等級）最高只拉到這個等級（{ 妖物: { 輪: 等級 } }），
//    救玄塵的百屍陣在一周目回到差不多該救的時候打得贏
//  ・K：帶鑰匙的異種在某一輪的生命、攻擊倍率（{ 妖物: { 輪: 倍率 } }），不讓鑰匙卡住進度
const ELITE117 = {
  STORY: { horde: { 1: 28 } },   // 百屍陣：一周目最高 Lv28（v112 會拉到 43）
  K: { scorpion: { 1: 0.75 }, xiacarp: { 1: 0.92 }, icegolem: { 3: 0.8 } },
  cap(id, c) { const v = (ELITE117.STORY[id] || {})[c]; return Number.isFinite(v) ? v : null; },
  mul(id, c) { const v = (ELITE117.K[id] || {})[c]; return Number.isFinite(v) ? v : 1; },
};
(function () {
  if (typeof Elite100 === 'undefined' || !Elite100.setup) return;
  const st0 = Elite100.setup;
  Elite100.setup = function (b, r) {
    try {
      if (b && r && !r.arena && !b._e100 && Elite100.story(b) && !Elite100.wild(b)) {
        const cap = ELITE117.cap(b.id, BOSS117.cyc());
        if (cap != null) {
          b._e100 = true;
          const f = Explore.floorDef ? Explore.floorDef() : null;
          const L = Math.min(Elite100.floorMax(f), cap);
          if (L > (b.L || 0)) Elite100.relv(b, L);
          return;
        }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v117tune story', e); }
    return st0.apply(this, arguments);
  };
})();

(function () {
  if (typeof Explore === 'undefined' || !Explore.passiveAuras) return;
  const pa0 = Explore.passiveAuras;
  Explore.passiveAuras = function (b) {
    try {
      const r = Explore.run;
      if (b && b.boss && !b._k117 && r && !r.arena && !(b.d && b.d.arena)) {
        b._k117 = true;
        const c = BOSS117.cyc();
        const kh = BOSS117.mul(b.id, c, 'hp'), ka = BOSS117.mul(b.id, c, 'atk'), kd = BOSS117.mul(b.id, c, 'def');
        if (kh !== 1) { b.hp = Math.round(b.hp * kh); b.hpMax = Math.round(b.hpMax * kh); }
        if (ka !== 1 && Number.isFinite(b.atk)) b.atk *= ka;
        if (kd !== 1 && Number.isFinite(b.def)) b.def *= kd;
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v117tune', e); }
    const out = pa0.apply(this, arguments);
    // 帶鑰匙的異種：裡面幾層（v86 標上異種、v100 換等級）做完以後再乘
    try {
      const r = Explore.run;
      if (b && b.el86 && !b.boss && !b._e117 && r && !r.arena) {
        b._e117 = true;
        const k = ELITE117.mul(b.id, BOSS117.cyc());
        if (k !== 1) { b.hpMax = Math.max(1, Math.round(b.hpMax * k)); b.hp = Math.max(1, Math.round(b.hp * k)); b.atk *= k; }
      }
    } catch (e) { if (typeof console !== 'undefined') console.warn('v117tune elite', e); }
    return out;
  };
})();
