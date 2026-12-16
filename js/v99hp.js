// ============================================================
//  v99：一般妖物、異種的生命不再比那一帶的頭目高（2026-12-14）
//  ・以前一般妖物的生命有好幾層加成（v56mob 照等級、v84mob、異種 ×1.8×1.3），頭目的生命卻被 LV97.TUNE 壓低，
//    二三周目幾乎每座祕境都有異種比頭目耐打，一般妖物也常有頭目的六、七成
//  ・現在的規矩：一群妖物的生命加起來不超過那一帶的頭目一隻
//      帶頭的一般妖物最多是頭目的 RN（一半；同夥本來就只有一般妖物的一半，最多兩隻）
//      異種、精英最多是頭目的 RE（四分之三；帶的同夥最多一隻）
//  ・「一帶」是同一座祕境裡，到下一個頭目那一層為止的樓層（三周目深層算在深層頭目那一帶）
//  ・做法：每一帶照最耐打的那一隻算出一個縮放（Z 表的 kn、ke），那一帶的妖物生命都乘上它，
//    原本誰比較耐打還是誰比較耐打；另外再設一道上限（劇情裡的精英戰只照這道上限，不跟著縮）
//  ・生命被縮的妖物，攻擊乘上（縮放）的 -ATK 次方，戰鬥不會因為變短而差太多
//  ・越級懲罰照舊疊上去（上限跟著懲罰放大）
//  ・頭目、頭目的小兵、比武都不動
//  ・Z 表由 docs/怪物生命-工具/measure.js --table 產生。改了妖物或頭目的等級、倍率，要重跑一次換掉這張表
//  ・在 passiveAuras 最外面、其他層都算完之後套上（load 後再包）
// ============================================================
const HP99 = {
  RN: 0.5, RE: 0.75,
  ATK: 0.3,   // 試過 0、0.3、0.5、1；0.3 的掉血、倒下次數跟改之前最接近
  off: false,   // 量測工具關掉縮放用
  // [樓層, 那一帶頭目的生命（三人隊）, 一般妖物的縮放, 異種的縮放]
  Z: {
    1: [
      ['q1 q2 q3 q4 q5', 820, 0.96, 0.64],   // 後山礦坑・熔岩石魔（v117：一周目礦坑的妖物照舊，這一列不換）
      ['g1 g2 g3 g4 g5 g6', 2279, 1, 1],   // 荒山古墓・殭屍王
      ['f1 f2 f3 f4 f5', 1763, 1, 0.56],   // 狐仙古林・玄尾妖狐
      ['j1 j2 j2b j3', 2105, 1, 0.65],   // 孤峰劍冢・無名劍魄
      ['x1 x2 x2b x3', 2706, 1, 0.88],   // 摘星台・天狼星獸
      ['w1 w2 w2b w3', 3648, 1, 0.79],   // 流霞仙島・流霞蛟王
    ],
    2: [
      // 二周目以後：頭目生命照「含變身的總生命」算（兩階段 ×1.47、司歲三階段 ×1.745，measure.js 預設）
      ['q1 q2 q3 q4 q5', 4194, 1, 0.85],   // 後山礦坑・熔岩石魔
      ['g1 g2 g3 g4 g5 g6', 4919, 1, 1],   // 荒山古墓・殭屍王
      ['f1 f2 f3 f4 f5', 3197, 0.98, 0.62],   // 狐仙古林・玄尾妖狐
      ['y1 y2 y2b y3', 5485, 1, 1],   // 偃師地宮・偃甲巨像
      ['j1 j2 j2b j3', 3303, 0.98, 0.62],   // 孤峰劍冢・無名劍魄
      ['x1 x2 x2b x3', 4294, 1, 0.84],   // 摘星台・天狼星獸
      ['h1 h2 h2b h3', 4043, 1, 0.7],   // 虎牢古關・畫戟戰魂
      ['w1 w2 w2b w3', 4511, 1, 0.83],   // 流霞仙島・流霞蛟王
      ['gx1 gx2 gx2b gx3', 5195, 1, 0.72],   // 歸墟海眼・玄溟巨鰲
      ['jy1 jy2 jy2b jy3', 5482, 1, 0.69],   // 鏡淵・千悔魘
    ],
    3: [
      ['q1 q2 q3 q4 q5', 4251, 1, 0.84],   // 後山礦坑・熔岩石魔
      ['q6 q6b q7', 5758, 0.85, 0.55],   // 後山礦坑・燼心地龍
      ['g1 g2 g3 g4 g5 g6', 4698, 1, 0.96],   // 荒山古墓・殭屍王
      ['g7 g7b g8', 7244, 1, 0.69],   // 荒山古墓・冥河擺渡人
      ['f1 f2 f3 f4 f5', 3434, 1, 0.67],   // 狐仙古林・玄尾妖狐
      ['f6 f6b f7', 6880, 0.97, 0.77],   // 狐仙古林・霜尾狐后
      ['y1 y2 y2b y3', 5282, 1, 1],   // 偃師地宮・偃甲巨像
      ['y4 y4b y5', 6693, 1, 0.68],   // 偃師地宮・萬機天樞
      ['j1 j2 j2b j3', 3393, 1, 0.63],   // 孤峰劍冢・無名劍魄
      ['j4 j4b j5', 7537, 1, 0.79],   // 孤峰劍冢・天劍遺鋒
      ['x1 x2 x2b x3', 4850, 1, 0.93],   // 摘星台・天狼星獸
      ['x4 x4b x5', 8692, 1, 0.87],   // 摘星台・隕星天狗
      ['h1 h2 h2b h3', 3738, 0.89, 0.63],   // 虎牢古關・畫戟戰魂
      ['h4 h4b h5', 8804, 1, 0.87],   // 虎牢古關・破陣鬼將
      ['w1 w2 w2b w3', 4830, 1, 0.89],   // 流霞仙島・流霞蛟王
      ['w4 w4b w5', 7932, 1, 0.77],   // 流霞仙島・九霄鸞鳥
      ['gx1 gx2 gx2b gx3', 6565, 1, 0.94],   // 歸墟海眼・玄溟巨鰲
      ['gx4 gx4b gx5', 8183, 1, 0.74],   // 歸墟海眼・沉淵古鯨
      ['jy1 jy2 jy2b jy3', 6549, 1, 0.88],   // 鏡淵・千悔魘
      ['jy4 jy4b jy5', 6299, 0.95, 0.62],   // 鏡淵・無相鏡主
      ['yq1 yq2 yq2b yq3', 7751, 1, 0.7],   // 雲海天闕・雷閣舊主
    ],
    fin: [
      ['jl1 jl2 jl3 jl4 jl5', 6519, 0.81, 1],   // 碎裂迴廊・司歲
    ],
  },
  _ix: null,
  // 樓層 id → [頭目生命, kn, ke]，照周目分（四周目以後用三周目的）
  ix() {
    if (HP99._ix) return HP99._ix;
    const ix = {};
    for (const c in HP99.Z) { ix[c] = {}; for (const [fl, B, kn, ke] of HP99.Z[c]) for (const id of fl.split(' ')) ix[c][id] = [B, kn, ke]; }
    return (HP99._ix = ix);
  },
  zone(r) {
    if (!r || r.arena || !r.area || r.area.town) return null;
    const f = r.area.floors && r.area.floors[r.fi]; if (!f) return null;
    const ix = HP99.ix();
    if (r.areaId === 'jie') return ix.fin[f.id] || null;
    const c = Math.min(3, (typeof G !== 'undefined' && G && G.cycle) || 1);
    return ix[c][f.id] || null;
  },
  // 越級懲罰放大了多少（v31levels 的 Balance.tune 寫在 x.over）
  over(x) { const g = typeof BAL !== 'undefined' && BAL.gap ? BAL.gap.hp : 0; return 1 + (x && x.over > 0 ? g * x.over : 0); },
  fit(x, k, cap) {
    if (!x || x._hp99 || !(x.hpMax > 0)) return;
    x._hp99 = true;
    const m = Math.min(k, (cap * HP99.over(x)) / x.hpMax);
    if (!(m < 0.999)) return;
    x.hpMax = Math.max(1, Math.round(x.hpMax * m));
    x.hp = Math.min(x.hpMax, Math.max(1, Math.round(x.hp * m)));
    x.atk *= Math.pow(m, -HP99.ATK);
    x.hp99 = Math.round(m * 100) / 100;
  },
  apply(b, r) {
    if (HP99.off || !b || b.boss || (b.d && b.d.arena)) return;
    const z = HP99.zone(r); if (!z) return;
    const B = z[0] * (r.party && r.party.length > 2 ? 1 : 1 / 1.4);
    // 劇情裡的精英戰（救姜鐵兒、玄塵那種，b.after）只照上限，不跟著那一帶縮，原本調好的難度不變
    HP99.fit(b, b.after ? 1 : b.elite ? z[2] : z[1], B * (b.elite ? HP99.RE : HP99.RN));
    for (const a of b.adds || []) HP99.fit(a, z[1], B * HP99.RN * 0.5);
  },
};

(function () {
  if (typeof Explore === 'undefined' || typeof window === 'undefined') return;
  const hook = () => {
    if (Explore._hp99) return;
    Explore._hp99 = true;
    const pa0 = Explore.passiveAuras;
    Explore.passiveAuras = function (b) {
      const out = pa0.apply(this, arguments);
      try { HP99.apply(b, Explore.run); } catch (e) { if (typeof console !== 'undefined') console.warn('v99hp', e); }
      return out;
    };
  };
  // 其他檔案有的在 load 之後才包 passiveAuras：等它們都包完再包，才會排在最外面
  window.addEventListener('load', () => setTimeout(hook, 700));
})();
