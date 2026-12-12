// ============================================================
//  v57：頭目在戰場上的大小與造型
//  ・每隻頭目照牠的樣子定戰場上的大小：越後面的頭目越大，前期的頭目也稍微放大
//  ・巨獸類只露出一部分：燼心地龍從岩漿裡探出頭和爪子（身體藏在岩漿裡）
//  ・圖鑑、擊倒卡、劇情頭像照舊畫全身（MonArt.sprite 走原本的造型）
//  ・像素顆粒和夥伴一樣：貼圖邊長 s 像素，畫面上放大 2 倍
//  （載入順序：放在 v56 那幾個檔案後面；explore.js、v39mfx.js、v43mon.js 有讀 BOSS57 的地方）
// ============================================================
const BOSS57 = {
  // s：貼圖邊長（原本一律 40）
  // form：戰場專用造型（MON_DRAW 的名字）；x：貼圖中心；foot：貼圖底邊；hit：[中心 x, 中心 y, 高]（招式打在哪裡）
  // top：頭頂（血條、台詞泡泡）；mouth：嘴（吐息從這裡出來）；lunge：撲上來、閃開時移動的比例；ground：飛行造型但貼著地
  T: {
    // —— 一周目 ——
    lavagolem: { s: 50 },
    zombieking: { s: 46 },
    blackfox: { s: 50 },
    // —— 傳說頭目 ——
    colossus: { s: 60 },
    swordsoul: { s: 50 },
    skywolf: { s: 54 },
    yandemon: { s: 56 },
    halberdsoul: { s: 56 },
    xiadragon: { s: 60 },
    // —— 二周目 ——
    guiao: { s: 76, form: 'turtle57', x: 250, foot: 180, hit: [206, 104, 110], top: 32, mouth: [178, 112], lunge: 0.3, noShadow: true, glow: 120, bar: 90 },
    qianhui: { s: 60 },
    // —— 三周目深層 ——
    tianshu: { s: 64 },
    emberwyrm: { s: 72, form: 'wyrm57', x: 256, foot: 180, hit: [216, 94, 104], top: 40, mouth: [180, 94], lunge: 0.35, noShadow: true, glow: 110, bar: 84 },
    skyblade: { s: 66 },
    deepwhale: { s: 80, form: 'whale57', x: 246, foot: 182, hit: [230, 98, 120], top: 30, mouth: [180, 106], lunge: 0.3, noShadow: true, glow: 130, bar: 96 },
    frostfox: { s: 60 },
    luanbird: { s: 66 },
    meteorhound: { s: 62 },
    ferrylord: { s: 62 },
    wargeneral: { s: 66 },
    wuxiang: { s: 64 },
    bellsoul: { s: 66, ground: true },
    // —— 最終祕境 ——
    shazuo: { s: 62 }, shaci: { s: 62 }, shalai: { s: 62 },
    sisui: { s: 68 },
    shisuilong: { s: 74, ground: true },
  },
  _c: {},
  get(id) {
    if (BOSS57._c[id]) return BOSS57._c[id];
    const T = BOSS57.T[id] || {}, s = T.s || 40, w = s * 2;
    const x = T.x != null ? T.x : Math.round(Math.min(240 + Math.max(0, w - 80) * 0.15, 326 - w / 2));
    const foot = T.foot != null ? T.foot : 166;
    const o = {
      s, w, x, foot, form: T.form || null, ground: !!T.ground, lunge: T.lunge != null ? T.lunge : 1, noShadow: !!T.noShadow,
      cx: T.hit ? T.hit[0] : x, cy: T.hit ? T.hit[1] : foot - w / 2, h: T.hit ? T.hit[2] : w,
      top: T.top != null ? T.top : foot - w, mouth: T.mouth || null,
      bar: T.bar || Math.min(104, Math.max(36, Math.round(w * 0.8))), glow: T.glow || Math.min(w, 116),
    };
    return (BOSS57._c[id] = o);
  },
};

(function () {
  if (typeof MON_DRAW === 'undefined' || typeof MonPix === 'undefined') return;
  const qb = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
  // 姿勢自己畫：先關掉 v43 的整體變形
  const posed = (fn) => function (P, f, d) {
    const pose = P._pose || 'idle';
    P._pose = 'idle';
    try { fn(P, f, pose, d); } finally { P._pose = pose; }
  };
  // 沿二次曲線排橢圓，畫成粗細漸變的身體；side：往法線方向偏移（正＝曲線前進方向的右手邊）
  const tube = (P, x0, y0, cx, cy, x1, y1, r0, r1, L, n = 20, side = 0, ry = 0.92) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = r0 + (r1 - r0) * t;
      let x = qb(x0, cx, x1, t), y = qb(y0, cy, y1, t);
      if (side) { const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy), m = Math.hypot(dx, dy) || 1; x += -dy / m * side * r; y += dx / m * side * r; }
      P.e(x, y, r, r * ry, L);
    }
  };
  // 把某條線（設計座標 v）以下的格子清掉：巨獸的身體沉進背景的岩漿、海水裡
  const cutBelow = (P, v) => {
    const m = Math.round((P.S - P.k * 24) / 2), y0 = Math.max(0, Math.round(m + v * P.k));
    for (let y = y0; y < P.S; y++) for (let x = 0; x < P.S; x++) P.g[y * P.S + x] = null;
  };
  // 曲線上的點、切線、法線（法線＝前進方向的右手邊）
  const onQ = (x0, y0, cx, cy, x1, y1, t) => {
    const x = qb(x0, cx, x1, t), y = qb(y0, cy, y1, t);
    const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy), m = Math.hypot(dx, dy) || 1;
    return { x, y, tx: dx / m, ty: dy / m, nx: -dy / m, ny: dx / m };
  };

  // ====================================================================
  //  燼心地龍：東方龍。鹿角、長鬚、火焰鬃毛，爪中握著一顆燃燒的「燼心」
  // ====================================================================
  // 龍頭（朝左）：ox,oy＝後腦與下顎的軸心，s＝縮放，tl＝低頭角度，jaw＝張嘴 0～1
  function wyrmHead(P, ox, oy, s, tl, jaw, o = {}) {
    const c = Math.cos(tl), sn = Math.sin(tl);
    const T = (x, y) => [ox + (x * c - y * sn) * s, oy + (x * sn + y * c) * s];
    const ja = -jaw * 0.62, jc = Math.cos(ja), jsn = Math.sin(ja), hjx = 0.4, hjy = 0.5;
    const J = (x, y) => { const dx = x - hjx, dy = y - hjy; return T(hjx + dx * jc - dy * jsn, hjy + dx * jsn + dy * jc); };
    const tri = (M, a, b, d, L, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]), C = M(d[0], d[1]); P.t(A[0], A[1], B[0], B[1], C[0], C[1], L, ns); };
    const ln = (M, a, b, L, w, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]); P.l(A[0], A[1], B[0], B[1], L, w * s, ns); };
    const el = (M, a, rx, ry, L, ns) => { const A = M(a[0], a[1]); P.e(A[0], A[1], rx * s, ry * s, L, ns); };
    const crv = (M, a, b, d, w, L, ns, n = 9) => {
      let p = M(a[0], a[1]);
      for (let i = 1; i <= n; i++) { const t = i / n, q = M(qb(a[0], b[0], d[0], t), qb(a[1], b[1], d[1], t)); P.l(p[0], p[1], q[0], q[1], L, Math.max(0.35, w * (1 - t * 0.55)) * s, ns); p = q; }
    };
    const wf = o.wf || 0, FL = o.water ? ['n', 'q'] : ['E', 'W'];
    if (o.fin) {
      // 蛟：沒有鹿角，後腦長著扇形的鰭
      tri(T, [0.8, -1.8], [2.4, -1.0], [4.4, -4.2], 'f');
      tri(T, [0.0, -2.0], [2.2, -0.4], [5.6, -3.0 - wf * 0.3], 'f'); tri(T, [1.2, -0.4], [2.0, 1.4], [5.8, 0.8 + wf * 0.3], 'f');
      ln(T, [0.8, -1.4], [5.0, -2.8], 'b', 0.25, true); ln(T, [1.4, -0.4], [5.2, -0.9], 'b', 0.25, true); ln(T, [1.5, 0.5], [5.2, 0.8], 'b', 0.25, true);
    } else {
      // 遠側的角（暗一點）
      crv(T, [1.2, -1.9], [3.8, -3.3], [6.6, -5.0], 0.85, 'j');
      if (!o.small) { ln(T, [3.2, -3.0], [3.6, -5.4], 'j', 0.55); ln(T, [5.3, -4.3], [6.1, -6.5], 'j', 0.5); }
      // 後腦的火焰鬃毛
      tri(T, [-0.4, -2.1], [1.6, -1.2], [4.0, -4.6], 'm'); tri(T, [0.8, -1.4], [2.2, 0.0], [5.4, -2.2 + wf * 0.3], 'm');
      tri(T, [1.6, -0.2], [2.2, 1.4], [5.2, 0.8 - wf * 0.3], 'm'); tri(T, [1.2, 0.8], [1.4, 2.2], [3.8, 2.8], 'm');
      tri(T, [0.6, -1.6], [1.8, -0.6], [3.2, -3.4], 'w', true); tri(T, [1.4, -0.6], [2.0, 0.6], [4.0, -0.8], 'w', true);
    }
    // 嘴裡（張嘴時才看得到）
    if (jaw > 0.05) {
      const u0 = T(-6.6, 0.55), u1 = T(0.6, 0.35), l0 = J(-6.3, 0.8), l1 = J(0.6, 0.6);
      P.t(u0[0], u0[1], u1[0], u1[1], l0[0], l0[1], 'r').t(u1[0], u1[1], l0[0], l0[1], l1[0], l1[1], 'r');
      if (o.fire) { const g0 = T(-0.8, 0.9), g1 = J(-2.6, 1.0); P.e((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, 1.5 * s, 0.9 * s, FL[0], true).e((g0[0] + g1[0]) / 2 - 1.6 * s, (g0[1] + g1[1]) / 2, 1.0 * s, 0.6 * s, FL[1], true); }
    }
    // 下顎與下排牙
    tri(J, [0.9, 0.3], [-6.4, 0.85], [-0.4, 2.3], 'h'); el(J, [-2.6, 1.35], 2.5, 0.8, 'h'); el(J, [-5.6, 1.1], 1.0, 0.55, 'h');
    if (!o.small) for (const x of [-5.0, -3.8, -2.6]) tri(J, [x - 0.3, 0.9], [x + 0.3, 0.9], [x, 0.15], 't', true);
    tri(J, [-6.2, 0.95], [-5.6, 0.95], [-5.9, -0.2], 't', true);
    // 頭骨、上顎、鼻頭
    el(T, [-0.8, -0.7], 3.0, 2.2, 'a');
    tri(T, [-1.0, -2.4], [-6.9, -1.45], [-1.0, 0.8], 'a'); tri(T, [-6.9, -1.45], [-7.5, 0.4], [-1.0, 0.8], 'a');
    el(T, [-6.7, -0.75], 1.25, 1.0, 'a');
    ln(T, [-7.3, 0.35], [-1.2, 0.65], 'b', 0.35);                     // 上唇的線
    if (!o.small) for (const x of [-5.6, -4.5, -3.4, -2.3]) tri(T, [x - 0.28, 0.5], [x + 0.28, 0.5], [x, 1.15], 't', true);
    tri(T, [-6.7, 0.4], [-6.0, 0.4], [-6.3, 1.9], 't', true);          // 獠牙
    { const n = T(-7.15, -1.15); P.d(n[0] - 0.3 * s, n[1] - 0.25 * s, 'b', 0.7 * s, 0.5 * s); }   // 鼻孔
    // 眉骨、額上的棘
    ln(T, [-4.6, -2.05], [-0.4, -3.0], 'b', 1.0);
    tri(T, [-2.4, -2.7], [-0.8, -3.0], [-0.4, -4.5], 'a'); if (!o.small) tri(T, [-4.2, -2.3], [-3.2, -2.5], [-3.4, -3.5], 'a');
    // 眼睛
    if (o.shut) ln(T, [-3.4, -1.45], [-1.7, -1.75], 'o', 0.45);
    else { el(T, [-2.55, -1.6], 0.95, 0.55, 'e', true); const p = T(-2.75, -2.0); P.d(p[0], p[1], 'o', Math.max(0.35, 0.35 * s), Math.max(0.6, 0.85 * s)); }
    // 腮邊的鰭
    if (!o.small) tri(T, [0.4, 0.3], [3.0, -0.3], [1.6, 1.5], 'b');
    if (o.fin) {
      // 蛟：額上一支往後彎的獨角
      crv(T, [-0.9, -2.6], [1.0, -4.5], [3.6, -5.1], 0.85, 'k');
    } else {
      // 近側的角：鹿角形，分兩個叉
      crv(T, [0.7, -2.3], [3.2, -3.9], [7.2, -6.2], 1.0, 'k');
      ln(T, [2.7, -3.4], [2.5, -6.4], 'k', 0.7); ln(T, [5.0, -4.9], [5.5, -7.6], 'k', 0.6); ln(T, [7.2, -6.2], [8.3, -5.5], 'k', 0.5);
    }
    // 龍鬚
    const WH = o.wh || 'm';
    crv(T, [-6.7, -0.1], [-10.4, 1.4], [-8.8 + wf * 0.4, 5.9 + wf * 0.5], 0.5, WH, true, 12);
    if (!o.small) crv(T, [-5.9, 0.35], [-8.1, 3.0], [-5.6 + wf * 0.3, 5.5 + wf * 0.4], 0.42, WH, true, 10);
    // 下巴的火鬚（蛟是小鰭）
    if (o.fin) { tri(J, [-1.6, 1.9], [-0.2, 1.9], [-1.0, 3.6], 'f'); tri(J, [-0.4, 1.7], [0.9, 1.3], [0.6, 3.2], 'f'); }
    else { tri(J, [-1.9, 2.0], [-0.4, 2.0], [-1.4 - wf * 0.2, 4.6], 'm'); tri(J, [-0.6, 1.8], [0.8, 1.4], [0.3, 4.0], 'm'); }
    // 吐火（蛟吐水）
    if (o.breath) {
      const m0 = T(-7.0, 0.9);
      P.t(m0[0], m0[1] - 0.8 * s, m0[0], m0[1] + 0.9 * s, m0[0] - 5.4 * s, m0[1] - 1.4 * s, FL[1], true);
      P.t(m0[0], m0[1] - 0.8 * s, m0[0], m0[1] + 0.9 * s, m0[0] - 5.0 * s, m0[1] + 2.4 * s, FL[1], true);
      P.e(m0[0] - 2.6 * s, m0[1] + 0.2 * s, 2.4 * s, 1.5 * s, FL[1], true).e(m0[0] - 2.0 * s, m0[1] + 0.2 * s, 1.5 * s, 0.9 * s, FL[0], true);
    }
  }
  // 鬃毛一路長到脖子：沿曲線背上排火焰棘
  function wyrmMane(P, Q, n, r0, r1, wf, from = 0.08, to = 0.86) {
    for (let i = 0; i < n; i++) {
      const t = from + (to - from) * i / Math.max(1, n - 1), p = onQ(...Q, t), r = r0 + (r1 - r0) * t, big = i % 2 === 0 ? 1 : 0.7;
      const bx = p.x - p.nx * r * 0.75, by = p.y - p.ny * r * 0.75;   // 背側（前進方向的左手邊）
      const tip = [bx - p.nx * (1.8 * big + r * 0.25) + p.tx * (1.0 + wf * 0.3), by - p.ny * (1.8 * big + r * 0.25) + p.ty * (1.0 + wf * 0.3)];
      P.t(bx - p.tx * 0.75, by - p.ty * 0.75, bx + p.tx * 0.75, by + p.ty * 0.75, tip[0], tip[1], 'm');
      if (big === 1) P.t(bx - p.tx * 0.3, by - p.ty * 0.3, bx + p.tx * 0.4, by + p.ty * 0.4, (bx + tip[0]) / 2, (by + tip[1]) / 2, 'w', true);
    }
  }
  // 肚子：沿曲線腹側排淺色的鱗板
  function wyrmBelly(P, Q, n, r0, r1, from = 0.05, to = 0.95, plates = true) {
    for (let i = 0; i <= n; i++) {
      const t = from + (to - from) * i / n, p = onQ(...Q, t), r = r0 + (r1 - r0) * t;
      P.e(p.x + p.nx * r * 0.5, p.y + p.ny * r * 0.5, r * 0.55, r * 0.5, 'h');
    }
    if (plates) for (let i = 1; i < n; i += 2) {
      const t = from + (to - from) * i / n, p = onQ(...Q, t), r = r0 + (r1 - r0) * t;
      P.l(p.x + p.nx * r * 0.15, p.y + p.ny * r * 0.15, p.x + p.nx * r * 0.95, p.y + p.ny * r * 0.95, 'b', 0.3);
    }
  }

  // —— 圖鑑用的全身：S 形的長身、四條腿，尾巴尖是一團火，前爪托著燼心 ——
  MON_DRAW.emberwyrm = function (P, f) {
    const wf = f ? 1 : 0, b = f ? 0.25 : 0;
    const S1 = [8.2, 8.4, 8.6, 16.6, 11.8, 14.2], S2 = [11.8, 14.2, 14.6, 4.0 - b, 17.2, 10.0], S3 = [17.2, 10.0, 19.0, 17.6, 21.4, 14.4], S4 = [21.4, 14.4, 24.4, 10.6, 22.2, 7.0];
    // 遠側的腿
    P.l(12.6, 15.0, 13.8, 18.6, 'b', 0.85).e(14.0, 19.0, 0.9, 0.55, 'b');
    P.l(21.6, 15.4, 22.4, 18.8, 'b', 0.85).e(22.6, 19.2, 0.9, 0.55, 'b');
    // 身體：細長、上下起伏，起伏之間要留出空隙
    tube(P, ...S1, 1.3, 1.4, 'a', 14); tube(P, ...S2, 1.4, 1.2, 'a', 14); tube(P, ...S3, 1.2, 0.85, 'a', 12); tube(P, ...S4, 0.85, 0.4, 'a', 10);
    wyrmBelly(P, S1, 4, 1.3, 1.4, 0.3, 0.95, false); wyrmBelly(P, S2, 4, 1.4, 1.2, 0.05, 0.95, false); wyrmBelly(P, S3, 3, 1.2, 0.85, 0.05, 0.9, false);
    wyrmMane(P, S2, 3, 1.4, 1.2, wf, 0.2, 0.8); wyrmMane(P, S3, 1, 1.2, 0.85, wf, 0.5, 0.5);
    // 尾尖的火
    P.flame(22.0, 8.0, 2.4, 4.4 + wf * 0.6, 'q', 'm', f);
    // 近側的後腿
    P.l(19.8, 15.6, 19.2, 19.0, 'a', 1.0).e(18.9, 19.4, 1.05, 0.6, 'a');
    P.t(17.9, 19.3, 18.4, 19.1, 17.7, 20.4, 'k').t(18.7, 19.7, 19.2, 19.7, 18.9, 20.8, 'k');
    // 近側的前腿：往前伸，托著燼心
    P.l(10.4, 14.6, 6.6, 16.0, 'a', 1.0).e(5.8, 16.0, 0.95, 0.75, 'a');
    P.e(4.2, 15.0, 1.45, 1.45, 'l').e(4.2, 15.0, 0.95, 0.95, 'W', true).e(4.2, 15.0, 0.5 + wf * 0.1, 0.5 + wf * 0.1, 'q', true);
    P.t(3.6, 13.8, 4.8, 13.8, 4.2 + (f ? 0.4 : -0.3), 12.0, 'W', true);
    P.t(5.0, 15.4, 5.4, 16.3, 4.1, 16.4, 'k').t(5.8, 14.8, 6.4, 15.0, 5.6, 13.8, 'k');
    P.l(11.0, 15.0, 10.4, 18.8, 'a', 1.0).e(10.1, 19.2, 1.05, 0.6, 'a');
    P.t(9.0, 19.1, 9.5, 18.9, 8.8, 20.2, 'k').t(9.8, 19.5, 10.3, 19.5, 10.0, 20.6, 'k');
    // 頭
    wyrmHead(P, 7.6, 7.0 + b * 0.6, 0.8, 0.08, 0.2, { wf, small: true });
    // 火星
    for (const [x, y] of [[13.8, 2.0], [23.4, 3.4], [15.6, 19.8], [1.6, 12.0]]) P.d(x, y - wf * 0.5, 'W', 0.7, 0.7);
  };

  // —— 戰場用：從熔爐的岩漿裡探出頭和兩隻爪子，身體全泡在岩漿裡 ——
  MON_DRAW.wyrm57 = posed(function (P, f, pose) {
    const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt';
    const br = !W && !A && !H && f ? 0.3 : 0, wf = f ? 1 : 0;
    const hx = W ? 8.2 : A ? 5.2 : H ? 8.8 : 7.0, hy = (W ? 6.4 : A ? 10.0 : H ? 6.6 : 8.4) + br;
    const tl = W ? -0.2 : A ? 0.2 : H ? -0.32 : 0.02, jaw = W ? 1.0 : A ? 0.85 : H ? 0.15 : 0.22;
    const NECK = [hx + 1.4, hy + 0.6, hx + 10.4, hy + 0.2, 19.0, 22.6];
    // 脖子：粗的那頭泡在岩漿裡
    tube(P, ...NECK, 2.4, 3.4, 'a', 26);
    wyrmBelly(P, NECK, 9, 2.4, 3.4, 0.1, 0.92);
    wyrmMane(P, NECK, 6, 2.4, 3.4, wf, 0.12, 0.8);
    // 另一隻爪：從岩漿裡伸上來，在胸前握著燼心
    const fx = H ? 0.7 : W ? 0.3 : A ? -0.5 : 0, fy = W ? 0.5 : A ? -0.4 : br;
    tube(P, 15.4, 22.8, 15.6 + fx, 19.4, 13.6 + fx, 17.4 + fy, 1.8, 1.3, 'a', 14);
    P.t(16.2 + fx, 19.8, 17.6 + fx, 19.0, 16.4 + fx, 21.0, 'b');                         // 手肘的棘
    P.e(12.8 + fx, 16.8 + fy, 1.5, 1.1, 'a');
    const orb = W ? 2.25 : A ? 2.0 : 1.85, ox = 11.3 + fx, oy = 15.4 + fy;
    P.e(ox, oy, orb, orb, 'l').e(ox, oy, orb * 0.72, orb * 0.72, 'W', true).e(ox, oy, orb * 0.42 + wf * 0.1, orb * 0.42 + wf * 0.1, 'q', true).d(ox - orb * 0.5, oy - orb * 0.55, 't', 0.6, 0.6);
    P.t(ox - 0.9, oy - orb + 0.5, ox + 0.9, oy - orb + 0.5, ox + (f ? 0.5 : -0.4), oy - orb - 1.9 - (W ? 0.9 : 0), 'W', true);
    P.l(12.2 + fx, 16.2 + fy, 10.2 + fx, 16.8 + fy, 'a', 0.75).t(10.5 + fx, 16.3 + fy, 10.3 + fx, 17.2 + fy, 9.4 + fx, 16.5 + fy, 'k');
    P.l(12.4 + fx, 17.1 + fy, 10.6 + fx, 17.9 + fy, 'a', 0.75).t(10.9 + fx, 17.5 + fy, 10.7 + fx, 18.4 + fy, 9.8 + fx, 17.8 + fy, 'k');
    P.l(13.1 + fx, 16.2 + fy, 12.6 + fx, 14.2 + fy, 'a', 0.7).t(12.3 + fx, 14.5 + fy, 13.0 + fx, 14.3 + fy, 12.2 + fx, 13.1 + fy, 'k');
    // 頭
    wyrmHead(P, hx, hy, 1, tl, jaw, { wf, shut: H, fire: W, breath: A });
    // 近側的爪：前臂從岩漿裡伸出來，手掌三根趾頭往下彎成鉤，出手時舉高往前抓
    const ax = A ? -2.2 : H ? 0.8 : W ? 0.4 : 0, ay = A ? -2.6 : W ? -0.5 : br;
    const wx = 5.8 + ax, wy = 17.4 + ay;
    const ARM = [9.6, 22.6, 9.2, 19.4, wx + 0.7, wy + 0.2];
    tube(P, ...ARM, 1.8, 1.3, 'a', 14);
    for (const t of [0.3, 0.55, 0.8]) { const p = onQ(...ARM, t); P.e(p.x - p.nx * 0.9, p.y - p.ny * 0.9, 0.85, 0.5, 'h'); }   // 前臂內側的鱗
    P.t(10.3, 20.3, 11.8, 19.2, 10.5, 21.1, 'b');                                                   // 手肘的棘
    P.e(wx, wy, 1.5, 1.25, 'a');
    const spread = A ? 1.2 : 1;
    for (const a0 of [200, 172, 145]) {
      const a = (172 + (a0 - 172) * spread) * Math.PI / 180, a2 = a - 0.62, a3 = a - 1.22;
      const kx = wx + Math.cos(a) * 1.6, ky = wy + Math.sin(a) * 1.6, tx = kx + Math.cos(a2) * 1.2, ty = ky + Math.sin(a2) * 1.2;
      P.l(wx, wy, kx, ky, 'a', 0.95).l(kx, ky, tx, ty, 'a', 0.8);
      const px = -Math.sin(a2) * 0.55, py = Math.cos(a2) * 0.55;
      P.t(tx - px, ty - py, tx + px, ty + py, tx + Math.cos(a3) * 1.7, ty + Math.sin(a3) * 1.7, 'k');
      P.d(kx - 0.3, ky - 0.3, 'h', 0.6, 0.6);
    }
    P.l(wx + 0.5, wy - 0.7, wx + 0.1, wy - 1.9, 'a', 0.7).t(wx - 0.3, wy - 1.8, wx + 0.5, wy - 2.0, wx - 0.6, wy - 3.0, 'k');   // 後趾
    // 岩漿面：身體在這條線以下沉進背景的岩漿裡，不另外畫一整池（才不會擋到站在前面的小兵）
    const lw = f ? 0.4 : 0;
    cutBelow(P, 21.2);
    P.e(18.8, 21.2, 4.1 + lw, 0.45, 'W', true).e(7.0, 21.2, 2.1, 0.4, 'W', true).e(15.4, 21.2, 2.0 - lw * 0.5, 0.4, 'W', true);
    P.l(17.0, 21.2, 20.4, 21.2, 'q', 0.3, true).l(6.2, 21.2, 7.6, 21.2, 'q', 0.3, true);
    for (const [x, y] of [[21.6, 20.4], [16.2, 20.0], [5.2, 20.4], [13.4, 20.6]]) P.d(x + lw * 0.5, y - lw, 'W', 0.55, 0.55);
    // 岩漿從脖子、爪子滴下來
    P.l(17.4, 18.6, 17.2, 20.6 + lw * 0.5, 'W', 0.35, true).l(8.0, 19.8, 7.9, 20.9, 'W', 0.3, true);
  });
  // ====================================================================
  //  玄溟巨鰲：從漩渦裡浮上來的一座小山。殼上長滿珊瑚、峰頂有一盞燈，只露出頭、脖子和一隻前鰭
  // ====================================================================
  MON_DRAW.turtle57 = posed(function (P, f, pose) {
    const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt';
    const br = !W && !A && !H && f ? 0.3 : 0, wf = f ? 1 : 0;
    const sy = W ? -0.5 : H ? -0.3 : 0;                      // 蓄力時整座殼往上拱
    const hx = W ? 2.4 : A ? -0.8 : H ? 3.2 : 1.2, hy = (W ? 10.8 : A ? 12.8 : H ? 10.4 : 11.8) + br;
    const jaw = W ? 0.9 : A ? 0.75 : H ? 0 : 0.12;
    // 殼上的山峰（在殼後面）
    P.t(11.4, 12.6 + sy, 13.2, 4.2 + sy, 15.6, 10.6 + sy, 'k').t(14.6, 10.4 + sy, 17.8, 0.2 + sy, 21.4, 10.2 + sy, 'k');
    P.t(20.4, 10.8 + sy, 23.6, 4.4 + sy, 26.6, 12.4 + sy, 'k').t(25.2, 12.6 + sy, 29.0, 7.0 + sy, 32.0, 15.0 + sy, 'k');
    P.t(13.2, 4.2 + sy, 14.4, 6.6 + sy, 12.6, 7.4 + sy, 'g').t(17.8, 0.2 + sy, 19.4, 3.6 + sy, 16.8, 4.2 + sy, 'g').t(23.6, 4.4 + sy, 24.8, 6.8 + sy, 22.8, 7.2 + sy, 'g');
    // 峰頂的小龕和燈
    P.r(17.1, 0.6 + sy, 1.4, 1.2, 'b').t(16.6, 0.8 + sy, 19.0, 0.8 + sy, 17.8, -0.6 + sy, 'b').d(17.5, 1.0 + sy, 'y', 0.8, 0.8);
    P.e(17.8, 1.2 + sy, 1.6 + wf * 0.3, 1.4 + wf * 0.3, 'y', true).e(17.8, 1.2 + sy, 0.7, 0.6, 't', true);
    // 殼
    P.e(19.0, 18.6 + sy, 11.6, 8.6, 'a');
    // 殼上的發光符紋（甲片的縫）
    for (const [x0, y0, x1, y1] of [[9.6, 15.6, 28.4, 15.6], [12.6, 12.6, 14.0, 15.6], [19.2, 11.0, 19.2, 15.6], [25.6, 12.8, 24.4, 15.6], [10.6, 18.6, 12.8, 15.6], [16.0, 15.6, 15.2, 18.6], [22.4, 15.6, 23.2, 18.6], [27.8, 15.6, 29.2, 18.4]]) P.l(x0, y0 + sy, x1, y1 + sy, 'c', 0.45, true);
    // 珊瑚
    for (const [x, y, h, m] of [[11.6, 13.4, 3.0, 1], [15.0, 11.0, 2.4, -1], [21.8, 11.2, 2.8, 1], [26.6, 13.0, 2.6, -1]]) {
      P.l(x, y + sy, x + m * 0.4, y - h + sy, 'p', 0.6).l(x + m * 0.2, y - h * 0.5 + sy, x + m * 1.3, y - h * 0.8 + sy, 'p', 0.45).l(x + m * 0.1, y - h * 0.3 + sy, x - m * 0.8, y - h * 0.65 + sy, 'p', 0.4);
    }
    // 從峰頂流下來的水
    P.l(17.0, 3.0 + sy, 16.2, 10.6 + sy, 't', 0.3, true).l(23.0, 6.4 + sy, 22.6, 11.6 + sy, 't', 0.3, true).l(13.6, 6.6 + sy, 13.2, 12.4 + sy, 't', 0.3, true);
    // 殼緣
    for (let i = 0; i < 9; i++) { const x = 8.8 + i * 2.6; P.e(x, 20.0 + sy + Math.abs(i - 4) * 0.12, 1.45, 1.15, 'b'); if (i) P.l(x - 1.3, 19.2 + sy, x - 1.3, 20.8 + sy, 'c', 0.3, true); }
    // 脖子：從殼底下伸出來
    tube(P, 9.6, 19.0, 6.0, 18.6, hx + 2.2, hy + 0.7, 2.7, 2.1, 'h', 16);
    for (const t of [0.25, 0.5, 0.72]) { const p = onQ(9.6, 19.0, 6.0, 18.6, hx + 2.2, hy + 0.7, t); P.l(p.x - p.nx * 1.8, p.y - p.ny * 1.8, p.x + p.nx * 1.4, p.y + p.ny * 1.4, 'b', 0.3); }
    // 頭
    const ja = -jaw * 0.5, jc = Math.cos(ja), js = Math.sin(ja), hjx = hx - 0.4, hjy = hy + 0.8;
    const J = (x, y) => { const dx = x - hjx, dy = y - hjy; return [hjx + dx * jc - dy * js, hjy + dx * js + dy * jc]; };
    if (jaw > 0.05) { const a = J(hx - 4.2, hy + 1.0); P.t(hx - 0.2, hy + 0.7, hx - 4.6, hy + 0.7, a[0], a[1], 'r'); }
    { const a = J(hx - 0.4, hy + 0.8), b = J(hx - 4.4, hy + 1.1), c = J(hx - 0.8, hy + 2.7); P.t(a[0], a[1], b[0], b[1], c[0], c[1], 'h'); const d = J(hx - 2.4, hy + 1.6); P.e(d[0], d[1], 1.8, 0.8, 'h'); const e2 = J(hx - 4.3, hy + 1.0); P.t(e2[0] + 0.6, e2[1] - 0.2, e2[0] - 0.2, e2[1] - 0.4, e2[0], e2[1] + 0.6, 'k'); }
    P.e(hx, hy, 3.2, 2.4, 'h').e(hx + 0.3, hy - 1.0, 2.8, 1.4, 'a');
    P.t(hx - 2.6, hy - 1.1, hx - 5.0, hy + 0.3, hx - 2.2, hy + 0.9, 'k').t(hx - 5.0, hy + 0.3, hx - 4.6, hy + 1.3, hx - 3.6, hy + 0.6, 'k');   // 鉤狀的喙
    P.l(hx - 3.4, hy - 1.6, hx - 0.2, hy - 2.2, 'b', 0.8);                                                                                    // 眉骨
    if (H) P.l(hx - 1.8, hy - 0.9, hx - 0.2, hy - 1.1, 'o', 0.4);
    else { P.e(hx - 1.0, hy - 0.9, 0.85, 0.62, 'e', true); P.d(hx - 1.2, hy - 1.2, 'o', 0.4, 0.75); }
    P.l(hx + 0.6, hy - 2.0, hx + 1.8, hy - 0.4, 'c', 0.35, true).l(hx + 1.8, hy - 0.4, hx + 1.0, hy + 0.6, 'c', 0.35, true);          // 額上的符紋
    for (const [x, y] of [[hx + 1.6, hy - 1.6], [hx + 2.2, hy - 0.2], [hx - 0.4, hy + 1.6]]) P.d(x, y, 'g', 0.7, 0.6);                     // 藤壺
    // 近側的前鰭：拍在水面上，出手時高高舉起
    const fl = A ? -4.6 : W ? 0.4 : H ? -0.6 : 0;
    P.t(11.4, 18.2, 12.2, 21.2, 4.4 - (A ? 0.6 : 0), 21.4 + fl, 'h').e(8.2, 20.4 + fl * 0.5, 2.6, 1.1, 'h');
    P.l(10.6, 19.4, 5.6, 21.0 + fl * 0.9, 'b', 0.3);
    for (const [x, y] of [[4.6, 21.0], [5.8, 21.6], [7.0, 21.9]]) P.t(x - 0.4, y + fl * (1 - (x - 4.6) / 6), x + 0.4, y + fl * (1 - (x - 4.6) / 6), x - 0.6, y + 0.9 + fl * (1 - (x - 4.6) / 6), 'k');
    // 海面：身體在這條線以下沉進背景的海裡，只留浪花和幾圈漩渦
    cutBelow(P, 20.9);
    P.e(19.2, 20.9, 10.8 + wf * 0.4, 0.45, 't', true).e(7.6, 20.9 + (A ? -0.2 : 0), 3.0, 0.4, 't', true);
    for (let i = 0; i < 2; i++) { const r = 6 + i * 6 + (f ? 1.2 : 0); for (let j = 0; j < 5; j++) { const a = 0.35 + i * 0.5 + j * 0.5; P.l(14 + Math.cos(a) * r, 21.6 + Math.sin(a) * r * 0.12, 14 + Math.cos(a + 0.25) * r, 21.6 + Math.sin(a + 0.25) * r * 0.12, j % 2 ? 'c' : 't', 0.28, true); } }
    for (const [x, y] of [[4.0, 20.2], [12.6, 20.1], [27.0, 20.2]]) P.d(x, y - wf * 0.5, 't', 0.55, 0.55);
    if (A) for (const [x, y] of [[3.4, 15.8], [6.2, 15.2], [4.6, 13.6], [8.0, 14.6]]) P.d(x, y, 't', 0.7, 0.7);    // 被鰭帶起的水花
  });

  // ====================================================================
  //  沉淵古鯨：深淵古鯤・骨甲巍峨、星紋流光、巨口旋渦海眼的太古巨鯨
  // ====================================================================
  MON_DRAW.whale57 = posed(function (P, f, pose) {
    const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt';
    const br = !W && !A && !H && f ? 0.3 : 0, wf = f ? 1 : 0;
    const dx = W ? 0.9 : A ? -1.8 : H ? 1.1 : 0, dy = (W ? -0.9 : A ? 0.5 : H ? -0.9 : 0) + br;
    const jaw = W ? 1.0 : A ? 0.32 : H ? 0.12 : 0.52;
    // 背後巨鰭與星光背脊（破海巍峨，延伸出右界）
    P.e(27.2 + dx * 0.3, 10.6 + dy * 0.5, 9.6, 8.2, 'a');
    P.t(23.4 + dx * 0.3, 4.6 + dy * 0.5, 30.8 + dx * 0.3, 3.2 + dy * 0.5, 32.0 + dx * 0.3, -1.6 + dy * 0.5 - wf * 0.4, 'b');
    P.t(25.0 + dx * 0.3, 4.4 + dy * 0.5, 29.8 + dx * 0.3, 3.4 + dy * 0.5, 31.2 + dx * 0.3, -0.6 + dy * 0.5 - wf * 0.4, 'a');
    P.l(25.2 + dx * 0.3, 3.8 + dy * 0.5, 30.6 + dx * 0.3, -0.4 + dy * 0.5 - wf * 0.4, 'q', 0.4, true);
    // 遠側高揚的翼狀胸鰭剪影（古鯤氣勢）
    P.t(19.6 + dx * 0.4, 14.0 + dy * 0.4, 24.4 + dx * 0.4, 15.8 + dy * 0.4, 28.4 + dx * 0.4, 6.2 + dy * 0.4, 'b');
    // 下顎軸心與海眼巨口
    const hjx = 18.8 + dx, hjy = 13.0 + dy, ja = jaw * 0.45, jc = Math.cos(ja), js = Math.sin(ja);
    const J = (x, y) => { const ux = x + dx - hjx, uy = y + dy - hjy; return [hjx + ux * jc - uy * js, hjy + ux * js + uy * jc]; };
    const jl = (a, b, L, w, ns) => { const p = J(...a), q = J(...b); P.l(p[0], p[1], q[0], q[1], L, w, ns); };
    // 嘴裡：深淵海眼漩渦（層層發光星環）
    { const u0 = [0.6 + dx, 11.4 + dy], u1 = [hjx, hjy - 0.6], l0 = J(1.6, 13.4), l1 = J(18.8, 13.6);
      P.t(u0[0], u0[1], u1[0], u1[1], l0[0], l0[1], 'r').t(u1[0], u1[1], l0[0], l0[1], l1[0], l1[1], 'r');
      const mx = (u0[0] + l0[0] + u1[0]) / 3 + 1.8, my = (u0[1] + l0[1] + u1[1]) / 3 + 0.8;
      if (jaw > 0.2) {
        P.e(mx, my, 2.8 + (W ? 0.8 : 0), 1.3 + (W ? 0.5 : 0), 'v', true);
        P.e(mx, my, 1.5 + (W ? 0.5 : 0), 0.75 + (W ? 0.3 : 0), 'q', true);
        P.d(mx - 0.4, my - 0.2, 't', 0.8, 0.55);
        for (let i = 0; i < 12; i++) {
          const a = i * 0.56 + (f ? 0.4 : 0) + (W ? 0.7 : 0), r = 1.0 + i * 0.34;
          P.d(mx + Math.cos(a) * r * 1.5, my + Math.sin(a) * r * 0.55, i % 3 ? 'q' : 't', 0.55, 0.45);
        }
      }
    }
    // 下顎骨甲＋利齒
    { const a = J(19.4, 12.6), b = J(1.0, 12.6), c = J(3.4, 16.0), d = J(16.8, 21.4), e2 = J(22.2, 19.8);
      P.t(a[0], a[1], b[0], b[1], c[0], c[1], 'h').t(a[0], a[1], c[0], c[1], d[0], d[1], 'h').t(a[0], a[1], d[0], d[1], e2[0], e2[1], 'h');
      const g = J(8.8, 15.2); P.e(g[0], g[1], 6.4, 2.4, 'h');
      // 下顎尖牙與骨刺
      for (let i = 0; i < 6; i++) {
        const bx = 2.6 + i * 2.2, p0 = J(bx - 0.5, 12.8 + i * 0.08), p1 = J(bx + 0.5, 12.8 + i * 0.08), pt = J(bx - 0.1, 11.4 + i * 0.06);
        P.t(p0[0], p0[1], p1[0], p1[1], pt[0], pt[1], 't', true);
      }
      const sp = J(14.0, 17.6), sp2 = J(18.6, 16.4), spt = J(19.6, 19.2);
      P.t(sp[0], sp[1], sp2[0], sp2[1], spt[0], spt[1], 'b');
    }
    for (let i = 0; i < 6; i++) jl([4.8 + i * 2.3, 14.6 + i * 0.55], [9.2 + i * 2.1, 17.4 + i * 0.55], 'b', 0.35);
    // 頭骨：流線凌厲的深淵鯤首（不再圓胖）
    P.t(0.2 + dx, 11.4 + dy, 4.6 + dx, 6.4 + dy, 18.6 + dx, 4.0 + dy, 'a');
    P.t(0.2 + dx, 11.4 + dy, 18.6 + dx, 4.0 + dy, 22.4 + dx, 12.6 + dy, 'a');
    P.e(13.8 + dx, 7.6 + dy, 9.4, 4.8, 'a').e(20.6 + dx, 9.2 + dy, 5.4, 4.8, 'a');
    // 頭頂與鼻梁的重層深淵骨甲脊板
    P.t(2.6 + dx, 8.6 + dy, 8.4 + dx, 4.4 + dy, 12.0 + dx, 5.6 + dy, 'k');
    P.t(8.4 + dx, 4.4 + dy, 16.0 + dx, 2.2 + dy, 19.6 + dx, 4.8 + dy, 'k');
    P.t(15.2 + dx, 2.8 + dy, 22.8 + dx, 1.4 + dy, 24.4 + dx, 4.6 + dy, 'k');
    // 後掠的龍鯤骨角（從額頂與太陽穴向後飛揚！）
    P.t(11.4 + dx, 3.8 + dy, 14.6 + dx, 4.2 + dy, 20.6 + dx, -1.6 + dy - wf * 0.3, 'h');
    P.t(12.2 + dx, 4.0 + dy, 14.2 + dx, 4.4 + dy, 19.2 + dx, -0.4 + dy - wf * 0.3, 'q', true);
    P.t(16.6 + dx, 6.2 + dy, 19.8 + dx, 7.4 + dy, 25.4 + dx, 2.8 + dy, 'h');
    P.l(17.2 + dx, 6.6 + dy, 24.2 + dx, 3.4 + dy, 'q', 0.3, true);
    // 上顎尖銳玄冰鯨牙＋下顎暗線
    for (let i = 0; i < 7; i++) {
      const x = 1.8 + i * 2.2 + dx, y = 11.4 + dy + i * 0.08;
      P.t(x - 0.55, y, x + 0.55, y, x - 0.1, y + 1.5 + (i % 2 ? 0.3 : 0), 't', true);
    }
    P.l(0.4 + dx, 11.4 + dy, 18.8 + dx, 12.4 + dy, 'b', 0.45);
    // 空靈幽邃的深淵海眼（剔除生硬白塊，改為清透幽藍星瞳＋淡青靈霧曳尾！）
    const ex = 14.6 + dx, ey = 9.0 + dy;
    P.t(ex - 2.8, ey - 1.0, ex + 2.0, ey - 1.9, ex + 2.4, ey - 0.8, 'b');
    P.l(ex - 2.4, ey - 0.95, ex + 1.8, ey - 1.65, 'v', 0.28, true);
    P.e(ex - 0.2, ey - 0.2, 2.0, 0.95, 'r', true);
    if (H) P.l(ex - 1.6, ey - 0.1, ex + 1.2, ey - 0.55, 'o', 0.4);
    else {
      // 清透水藍空靈虹膜＋微光星塵瞳心＋向後飄散的幽靈星霧
      P.e(ex - 0.25, ey - 0.25, 1.45, 0.62, 'v', true);
      P.e(ex - 0.45, ey - 0.3, 0.88, 0.4, 'q', true);
      P.e(ex - 0.35, ey - 0.25, 0.32, 0.36, 'b', true);
      P.d(ex - 0.85, ey - 0.48, 't', 0.42, 0.36);
      P.curve(ex + 1.0, ey - 0.55, ex + 2.8, ey - 1.2, ex + 4.8, ey - 1.0 - wf * 0.3, 0.28, 'q', true, 8);
      P.d(ex + 3.4, ey - 1.15 - wf * 0.2, 't', 0.35, 0.35);
      if (W || A) P.l(ex + 1.0, ey - 0.6, ex + 5.2, ey - 1.8, 't', 0.36, true);
    }
    // 頭側流光星脈紋（連線星圖，像活著的古海星陣！）
    const RUNE = [[4.2, 8.8], [7.8, 6.8], [11.6, 5.6], [16.2, 5.6], [20.2, 7.6], [23.8, 6.8], [10.4, 9.0], [18.8, 10.6]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 6], [3, 7]]) {
      P.l(RUNE[i][0] + dx, RUNE[i][1] + dy, RUNE[j][0] + dx, RUNE[j][1] + dy, 'q', 0.32, true);
    }
    for (const [x, y] of RUNE) P.d(x + dx - 0.3, y + dy - 0.3, 't', 0.65, 0.65);
    // 頭頂漂浮的發光海靈光絲（優雅如仙帶，不再像兩根呆呆的天線）
    P.curve(8.4 + dx, 4.4 + dy, 12.6 + dx, 0.8 + dy, 17.8 + dx, 1.4 + dy + wf * 0.4, 0.38, 'q', true, 10);
    P.e(17.8 + dx, 1.4 + dy + wf * 0.4, 0.65, 0.65, 't', true);
    // 近側巨型古鯤胸鰭（帶發光鰭條，出手時猛拍掀浪）
    const fy = A ? -2.2 : W ? -1.0 : 0;
    P.t(22.2, 21.6, 26.8, 20.6, 18.4 + dx * 0.5, 13.8 + fy, 'b');
    P.t(23.2, 21.2, 26.8, 20.4, 20.4 + dx * 0.5, 14.8 + fy, 'a');
    P.l(23.8, 20.4, 19.6 + dx * 0.5, 15.2 + fy, 'q', 0.38, true);
    P.l(25.2, 20.2, 21.8 + dx * 0.5, 16.4 + fy, 'q', 0.3, true);
    // 海面與激盪浪花
    cutBelow(P, 21.0);
    P.e(11.4, 21.0, 11.2 + wf * 0.5, 0.55, 't', true).e(24.4, 21.0, 4.2, 0.5, 't', true);
    for (const [x, y] of [[1.0, 19.6], [19.8, 19.4], [8.2, 20.0], [26.8, 19.8]]) P.d(x, y - wf * 0.6, 't', 0.6, 0.6);
    if (A || W) for (const [x, y] of [[0.4, 16.6], [3.2, 18.0], [16.8, 14.4]]) P.d(x, y, 'q', 0.65, 0.65);
  });

  Object.assign(ENEMIES.guiao ? ENEMIES.guiao.pal : {}, { h: '#3e6a60', k: '#56646a', g: '#4c8a62', p: '#e06a78', y: '#ffe08a', t: '#dcfaff', r: '#06121a', v: '#123a52' });
  Object.assign(ENEMIES.deepwhale ? ENEMIES.deepwhale.pal : {}, { a: '#1a365c', b: '#0c1c36', h: '#7ea8c8', k: '#2d4664', g: '#4e7088', q: '#68eeff', e: '#a8ffff', t: '#ecffff', r: '#02060e', v: '#103860' });
  Object.assign(ENEMIES.emberwyrm ? ENEMIES.emberwyrm.pal : {}, { h: '#f09a3a', m: '#ffcc3c', k: '#f2dcaa', j: '#9a6a3c', t: '#fff4e0', r: '#3e0a04', l: '#ff7418', q: '#ffe24a' });
  if (MonArt.MAT43) { MonArt.MAT43.scale.wyrm57 = 1; MonArt.MAT43.scale.whale57 = 1; MonArt.MAT43.stone.turtle57 = 1; }
  if (typeof MonFx43 !== 'undefined') MonFx43.noHalo = Object.assign(MonFx43.noHalo || {}, { wyrm57: 1, turtle57: 1, whale57: 1 });
  BOSS57.kit = { qb, posed, tube, cutBelow, onQ, wyrmHead, wyrmMane, wyrmBelly };   // v57b：其他巨獸造型共用
})();

// ---------- 掛上去 ----------
(function () {
  if (typeof Explore === 'undefined') return;
  // 戰場上的頭目：有戰場造型的，畫貼圖時暫時換成那個造型（圖鑑照舊）
  const es0 = Explore.enemySprite;
  if (es0) Explore.enemySprite = function (id) {
    const T = BOSS57.T[id], d = ENEMIES[id];
    if (!T || !T.form || !d || !d.boss || typeof MON_FORM === 'undefined' || !MON_DRAW[T.form]) return es0.apply(this, arguments);
    const had = Object.prototype.hasOwnProperty.call(MON_FORM, id), f0 = MON_FORM[id];
    MON_FORM[id] = T.form;
    try { return es0.apply(this, arguments); } finally { if (had) MON_FORM[id] = f0; else delete MON_FORM[id]; }
  };
  // 打在頭目身上的數字：跟著頭目的位置
  const fe0 = Explore.floatEnemy;
  Explore.floatEnemy = function (text, color, big) {
    const r = Explore.run, b = r && r.battle, d = b && ENEMIES[b.id];
    if (Explore.headless || !b || !b.boss || !d || d.look) return fe0.apply(this, arguments);
    const L = BOSS57.get(b.id);
    Explore.floaters.push({ x: Math.round(L.cx - 4) + U.rand(-8, 8), y: Math.round(L.cy - L.h * 0.32), text, color, t: 0, big });
  };
})();
