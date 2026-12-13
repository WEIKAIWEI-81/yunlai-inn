// ============================================================
//  v57b：更多頭目的戰場造型（只在戰鬥裡用，圖鑑照舊畫全身）
//  ・九霄鸞鳥：張開兩扇火羽，從霞雲裡升上來
//  ・霜尾狐后：伏在雪丘後面，九條尾巴在身後開成一面扇
//  ・玄尾妖狐：壓低身子從黑霧裡探出來，尾巴像煙一樣往上竄，身邊飄著狐火
//  ・流霞蛟王：巨蛇，長身在霞海裡拱出兩道彎，頸上一圈圈紫金環紋，身邊繞著半透明的仙霧
//  ・天狼星獸：踏在雲海上的巨狼，身上有星點和星線，額頭一顆天狼星
//  ・隕星天狗：從星空的裂口裡撲出來，裂口後面是被咬了一口的月亮
//  （載入順序：放在 v57boss.js 後面；用 BOSS57.kit 的畫法）
// ============================================================
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof BOSS57 === 'undefined' || !BOSS57.kit) return;
  const { qb, posed, tube, cutBelow, onQ, wyrmBelly } = BOSS57.kit;
  const D2R = Math.PI / 180;
  const poseOf = (pose, f) => { const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt'; return { W, A, H, br: !W && !A && !H && f ? 0.3 : 0, wf: f ? 1 : 0 }; };

  // 雲、雪、霧的邊：在 v 這條線上排一圈圓團，再把線下面清掉（身體沉進背景，不會擋到前面的小兵）
  function rim(P, v, x0, x1, L, step = 2.6, ry = 1.1, seed = 0) {
    cutBelow(P, v);
    for (let x = x0, i = 0; x <= x1; x += step, i++) { const r = step * (0.6 + ((i * 7 + seed) % 3) * 0.12); P.e(x, v + 0.2, r, ry + ((i + seed) % 2) * 0.35, L); }
    cutBelow(P, v + 0.55);
  }
  // 蓬鬆的尾巴：沿曲線排橢圓，根部細、中段最粗、尾端收尖；尾尖換顏色
  function fluff(P, x0, y0, cx, cy, x1, y1, rm, L, tipL, tipFrom = 0.74, n = 20) {
    for (let i = 0; i <= n; i++) {
      const t = i / n, r = rm * (t < 0.4 ? 0.45 + 0.55 * t / 0.4 : Math.max(0.14, 1 - Math.pow((t - 0.4) / 0.6, 1.5)));
      P.e(qb(x0, cx, x1, t), qb(y0, cy, y1, t), r, r * 0.9, t >= tipFrom ? tipL : L);
    }
  }
  // 犬科的頭（朝左）：ox,oy＝下顎軸心，s＝縮放，tl＝抬頭／低頭，jaw＝張嘴 0～1
  function canineHead(P, ox, oy, s, tl, jaw, o = {}) {
    const c = Math.cos(tl), sn = Math.sin(tl);
    const T = (x, y) => [ox + (x * c - y * sn) * s, oy + (x * sn + y * c) * s];
    const ja = -jaw * 0.55, jc = Math.cos(ja), js = Math.sin(ja), hx0 = 0.6, hy0 = 0.4;
    const J = (x, y) => { const dx = x - hx0, dy = y - hy0; return T(hx0 + dx * jc - dy * js, hy0 + dx * js + dy * jc); };
    const tri = (M, a, b, d, L, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]), C = M(d[0], d[1]); P.t(A[0], A[1], B[0], B[1], C[0], C[1], L, ns); };
    const ln = (M, a, b, L, w, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]); P.l(A[0], A[1], B[0], B[1], L, w * s, ns); };
    const el = (M, a, rx, ry, L, ns) => { const A = M(a[0], a[1]); P.e(A[0], A[1], rx * s, ry * s, L, ns); };
    const F = o.fur || 'a', Lt = o.lite || 'w', D = o.dark || 'b', In = o.inner || 'p', E = o.eye || 'e', M = o.mouth || 'r', Fg = o.fang || 't', N = o.nose || 'o';
    const SN = o.sn || 3.8, SW = o.sw || 1, EH = o.ear || 1;
    // 遠側的耳朵
    tri(T, [0.9, -1.5], [2.5, -1.0], [2.2 + 0.4 * EH, -1.2 - 3.6 * EH], D);
    // 嘴裡
    if (jaw > 0.05) {
      const a = T(-SN + 0.3, 0.35), b = T(0.4, 0.3), l0 = J(-SN + 0.6, 0.75), l1 = J(0.4, 0.7);
      P.t(a[0], a[1], b[0], b[1], l0[0], l0[1], M).t(b[0], b[1], l0[0], l0[1], l1[0], l1[1], M);
      if (o.glow) { const g = J(-SN * 0.5, 0.6); P.e(g[0], g[1], 0.9 * s, 0.5 * s, o.glow, true); }
    }
    // 下顎
    tri(J, [0.6, 0.2], [-SN + 0.5, 0.6], [0.0, 1.7], o.jawL || Lt); el(J, [-SN * 0.45, 0.95], SN * 0.42, 0.55 * SW, o.jawL || Lt);
    if (jaw > 0.3) tri(J, [-SN + 1.0, 0.55], [-SN + 1.45, 0.55], [-SN + 1.2, -0.25], Fg, true);
    // 頭骨、吻部
    el(T, [0.5, -0.5], 2.5, 2.1, F);
    tri(T, [-0.4, -1.7], [-0.6, 0.5], [-SN, 0.1], F); tri(T, [-0.6, 0.5], [-SN, 0.1], [-SN + 0.2, 0.5], F);
    el(T, [-SN * 0.5, -0.35], SN * 0.42, 0.95 * SW, F);
    el(T, [-SN * 0.55, 0.25], SN * 0.36, 0.38 * SW, Lt);                // 上唇
    el(T, [-SN + 0.1, -0.15], 0.48, 0.4, N, true);                     // 鼻頭
    tri(T, [-SN + 0.9, 0.35], [-SN + 1.35, 0.35], [-SN + 1.1, 1.2], Fg, true);   // 上排的犬齒
    // 腮邊的毛
    tri(T, [0.4, 0.2], [2.9, 0.6], [1.0, 2.7], o.ruff || Lt); tri(T, [1.6, 0.4], [3.3, 1.7], [1.6, 2.3], o.ruff || Lt);
    // 眼睛
    if (o.shut) ln(T, [-2.0, -0.75], [-0.7, -1.1], 'o', 0.35);
    else { ln(T, [-2.05, -0.7], [-0.75, -1.15], E, 0.6, true); const p = T(-1.25, -0.95); P.d(p[0] - 0.15 * s, p[1] - 0.25 * s, 'o', 0.3 * s, 0.5 * s); }
    ln(T, [-2.4, -1.35], [-0.4, -1.85], D, 0.45);                       // 眉
    if (o.mark) { ln(T, [-0.6, -1.2], [1.2, -2.0], o.mark, 0.35, true); ln(T, [-1.0, -1.7], [-0.6, -2.6], o.mark, 0.3, true); }
    // 近側的耳朵
    tri(T, [-0.7, -1.6], [1.3, -1.9], [0.1 + 0.3 * EH, -1.6 - 3.8 * EH], F);
    tri(T, [-0.2, -1.9], [0.9, -2.0], [0.25 + 0.25 * EH, -1.9 - 2.6 * EH], In, true);
    if (o.extra) o.extra(T, tri, ln, el);
  }
  // 整個造型以 ax,ay 為準放大 Z 倍（頭變大、身體往畫面外延伸）；切線、雲邊仍用原本的 P 畫
  function zoomed(P, ax, ay, Z) {
    const X = (x) => ax + (x - ax) * Z, Y = (y) => ay + (y - ay) * Z, Q = Object.create(P);
    Q.e = (cx, cy, rx, ry, L, ns) => { P.e(X(cx), Y(cy), rx * Z, ry * Z, L, ns); return Q; };
    Q.r = (x, y, w, h, L, ns) => { P.r(X(x), Y(y), w * Z, h * Z, L, ns); return Q; };
    Q.l = (x1, y1, x2, y2, L, t = 1, ns) => { P.l(X(x1), Y(y1), X(x2), Y(y2), L, t * Z, ns); return Q; };
    Q.t = (x1, y1, x2, y2, x3, y3, L, ns) => { P.t(X(x1), Y(y1), X(x2), Y(y2), X(x3), Y(y3), L, ns); return Q; };
    Q.d = (x, y, L, w = 1, h = 1) => { P.d(X(x), Y(y), L, w * Z, h * Z); return Q; };
    return Q;
  }
  // 一扇羽毛：從肩膀 sx,sy 往 a0→a1 的方向排開（角度：-90 朝上，-180 朝左）
  function fan(P, sx, sy, a0, a1, lens, L, L2, tipL, wd, rot, shaft) {
    const n = lens.length;
    for (let i = 0; i < n; i++) {
      const a = (a0 + (a1 - a0) * i / (n - 1) + rot) * D2R, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, len = lens[i];
      const bx = sx + dx * 2, by = sy + dy * 2, mx = sx + dx * len * 0.72, my = sy + dy * len * 0.72, tx = sx + dx * len, ty = sy + dy * len, Li = i % 2 ? L2 : L;
      P.t(bx - px * wd * 0.6, by - py * wd * 0.6, bx + px * wd * 0.6, by + py * wd * 0.6, mx + px * wd, my + py * wd, Li)
        .t(bx - px * wd * 0.6, by - py * wd * 0.6, mx + px * wd, my + py * wd, mx - px * wd, my - py * wd, Li)
        .t(mx - px * wd, my - py * wd, mx + px * wd, my + py * wd, tx, ty, Li);
      const qx = sx + dx * len * 0.8, qy = sy + dy * len * 0.8;
      P.t(qx - px * wd * 0.72, qy - py * wd * 0.72, qx + px * wd * 0.72, qy + py * wd * 0.72, tx, ty, tipL);
      if (shaft) P.l(bx, by, sx + dx * len * 0.88, sy + dy * len * 0.88, shaft, 0.22, true);
    }
  }

  // 一扇往上張開的翅膀：翼骨從肩膀 S 經 C 彎到腕 Wr，羽毛掛在翼骨後緣（越靠近腕越長），腕上再開幾根主羽
  // rot：整扇翅膀繞肩膀轉幾度（負的往上抬）
  function wing(P, S, C, Wr, a0, a1, l0, l1, prim, L, L2, tipL, cov, cov2, rot, wd = 1.0) {
    const r = rot * D2R, cr = Math.cos(r), sr = Math.sin(r);
    const R = (q) => [S[0] + (q[0] - S[0]) * cr - (q[1] - S[1]) * sr, S[1] + (q[0] - S[0]) * sr + (q[1] - S[1]) * cr];
    const c = R(C), w = R(Wr), Q = [S[0], S[1], c[0], c[1], w[0], w[1]];
    const one = (bx, by, a, len, Li) => {
      const dx = Math.cos(a), dy = Math.sin(a), px = -dy * wd, py = dx * wd, mx = bx + dx * len * 0.7, my = by + dy * len * 0.7, tx = bx + dx * len, ty = by + dy * len;
      P.t(bx - px * 0.7, by - py * 0.7, bx + px * 0.7, by + py * 0.7, mx + px, my + py, Li).t(bx - px * 0.7, by - py * 0.7, mx + px, my + py, mx - px, my - py, Li).t(mx - px, my - py, mx + px, my + py, tx, ty, Li);
      const qx = bx + dx * len * 0.78, qy = by + dy * len * 0.78;
      P.t(qx - px * 0.8, qy - py * 0.8, qx + px * 0.8, qy + py * 0.8, tx, ty, tipL);
    };
    // 腕上的主羽（最外面、最長）
    prim.forEach(([a, len], i) => one(w[0], w[1], (a + rot) * D2R, len, i % 2 ? L2 : L));
    // 翼骨後緣的飛羽：從腕往肩膀畫，靠肩膀的蓋在上面
    const n = 9;
    for (let i = n; i >= 1; i--) { const t = i / n, p = onQ(...Q, t); one(p.x, p.y, (a0 + (a1 - a0) * t + rot) * D2R, l0 + (l1 - l0) * t, i % 2 ? L2 : L); }
    // 覆羽：沿翼骨排兩層圓圓的小羽
    for (const [off, sz, Lc] of [[2.6, 1.25, cov2], [1.2, 1.35, cov]]) for (let i = 0; i <= 8; i++) {
      const t = 0.06 + i * 0.115, p = onQ(...Q, t), a = (a0 + (a1 - a0) * t + rot) * D2R;
      P.e(p.x + Math.cos(a) * off, p.y + Math.sin(a) * off, sz, sz * 0.82, Lc);
    }
    tube(P, ...Q, 1.25, 0.8, cov, 14);                                   // 翼骨（前緣）
    return Q;
  }

  // ====================================================================
  //  九霄鸞鳥：仙光環繞、鳳目銳利、羽帶飄逸的九霄神鸞
  // ====================================================================
  MON_DRAW.luan57 = posed(function (P, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f);
    const rot = (W ? -10 : A ? 12 : H ? 16 : 0) + (f && !W && !A && !H ? -4 : 0);
    // 九霄仙光圓輪（身後淡雅金青仙環，大幅提升仙氣！）
    const hcx = 11.4, hcy = 8.4 + br, hR = 9.2;
    for (let k = 0; k < 28; k++) {
      if (k % 7 === 3) continue;
      const a0 = (-165 + k * 7.5) * D2R, a1 = (-165 + (k + 1) * 7.5) * D2R;
      P.l(hcx + Math.cos(a0) * hR, hcy + Math.sin(a0) * hR * 0.92, hcx + Math.cos(a1) * hR, hcy + Math.sin(a1) * hR * 0.92, k % 2 ? 'q' : 'v', 0.28, true);
    }
    // 飄逸霓裳尾羽＋翠金翎眼（修長柔美，仙氣十足）
    for (const [cx, cy, x1, y1, w, col] of [
      [25.0, 11.2, 32.0, 15.2, 0.85, 'b'],
      [24.4, 15.4, 32.2, 20.6, 0.72, 'p'],
      [26.2, 7.6, 33.0, 8.8, 0.65, 'v'],
    ]) {
      P.curve(18.6, 15.0, cx, cy + wf * 0.5, x1, y1 + wf * 0.6, w, col, false, 12);
      P.e(x1 - 1.2, y1 - 0.4 + wf * 0.6, 1.0, 0.75, 'c').e(x1 - 1.2, y1 - 0.4 + wf * 0.6, 0.55, 0.45, 'v', true).d(x1 - 1.3, y1 - 0.5 + wf * 0.6, 'q', 0.35, 0.35);
    }
    // 遠側高揚仙翼
    wing(P, [16.6, 10.0], [16.4, 2.2], [21.8, -3.8], 18, -48, 5, 10.8, [[-58, 11.4], [-72, 11.8], [-88, 10.2]], 'n', 'b', 'y', 'b', 'n', rot * 0.8);
    // 纖挺高貴的鳳軀與金翠胸羽（收斂腰腹，體態更修長）
    P.e(16.2, 16.2, 5.6, 4.1, 'a').e(14.4, 12.6, 3.2, 2.9, 'a');
    P.e(12.6, 15.2, 2.3, 3.1, 'y');
    for (const [x, y] of [[11.8, 13.8], [13.2, 14.6], [12.0, 16.0], [13.6, 16.8]]) P.l(x - 0.65, y, x, y + 0.55, 'q', 0.28, true).l(x, y + 0.55, x + 0.65, y, 'q', 0.28, true);
    // 近側主翼：赤金漸層＋微青仙光羽尖
    wing(P, [14.2, 10.8], [11.4, 4.0], [14.0, -2.8], 24, -52, 5.2, 11.8, [[-62, 12.2], [-78, 12.8], [-94, 11.4], [-110, 9.2]], 'b', 'p', 'c', 'a', 'y', rot);
    // 修長優雅 S 形天鵝鳳頸
    const hx = W ? 6.4 : A ? 3.4 : H ? 7.4 : 5.4, hy = (W ? 4.0 : A ? 8.4 : H ? 4.8 : 5.4) + br;
    const NECK = [12.8, 13.2, 9.2, 12.0 + (A ? -1.0 : 0), hx + 1.2, hy + 0.9];
    tube(P, ...NECK, 2.05, 1.18, 'a', 18);
    tube(P, 12.2, 14.0, 8.6, 12.8, hx + 0.7, hy + 1.4, 1.15, 0.65, 'y', 14);
    for (let i = 0; i < 6; i++) {
      const t = 0.14 + i * 0.13, p = onQ(...NECK, t), r = 2.0 - t * 0.85;
      const bx = p.x + p.nx * r * 0.6, by = p.y + p.ny * r * 0.6;
      P.t(bx - p.tx * 0.65, by - p.ty * 0.65, bx + p.tx * 0.65, by + p.ty * 0.65, bx + p.nx * 1.6 - p.tx * 1.5, by + p.ny * 1.6 - p.ty * 1.5, i % 2 ? 'c' : 'p');
    }
    // 頭頂後掠三道流雲仙翎（向後彎掠，尊貴優雅不呆板）
    const cr = W ? -10 : H ? 10 : 0;
    for (const [dx, dy, len, a] of [[0.9, -1.3, 9.4, -38], [1.2, -0.9, 8.0, -20], [0.5, -1.5, 7.2, -58]]) {
      const aa = (a + cr) * D2R, x0 = hx + dx, y0 = hy + dy, x1 = x0 + Math.cos(aa) * len, y1 = y0 + Math.sin(aa) * len + wf * 0.3;
      P.curve(x0, y0, (x0 + x1) / 2 + 1.0, (y0 + y1) / 2 - 1.4, x1, y1, 0.45, 'q', true, 10);
      P.e(x1, y1, 1.05, 0.85, 'c').e(x1, y1, 0.68, 0.55, 'v', true).d(x1 - 0.15, y1 - 0.15, 'q', 0.35, 0.35);
    }
    // 凌厲銳利神凰首（去除雞冠垂肉，改銳角猛禽額骨＋鉤金長喙＋斜飛青金鳳目！）
    P.t(hx - 1.8, hy - 0.6, hx + 1.6, hy - 1.7, hx + 1.8, hy + 0.9, 'a');
    P.e(hx + 0.1, hy, 2.0, 1.55, 'a');
    // 後掠銳利耳羽與頰翎（勾勒出帥氣鳳顏）
    P.t(hx + 0.6, hy - 1.5, hx + 2.4, hy - 0.5, hx + 4.4, hy - 2.6, 'b');
    P.t(hx + 1.0, hy - 1.2, hx + 2.2, hy - 0.6, hx + 3.8, hy - 2.2, 'c', true);
    P.t(hx + 0.8, hy + 0.2, hx + 2.2, hy + 1.2, hx + 4.0, hy + 0.2, 'p');
    P.l(hx + 0.8, hy + 0.7, hx + 3.4, hy + 0.3, 'q', 0.28, true);
    // 銳利鷹鉤金玉長喙
    const op = W ? 0.9 : A ? 1.0 : H ? 0.2 : 0.12;
    if (op > 0.3) P.t(hx - 1.4, hy + 0.6, hx - 4.9, hy + 0.5, hx - 4.3, hy + 0.85 + op * 1.7, 'r');
    P.t(hx - 1.3, hy + 0.6, hx - 4.5, hy + 0.8 + op * 1.7, hx - 1.5, hy + 1.45 + op * 0.5, 'k');
    P.t(hx - 1.4, hy - 0.65, hx - 1.3, hy + 0.65, hx - 5.4, hy + 0.5, 'q');
    P.t(hx - 5.4, hy + 0.5, hx - 4.3, hy + 0.2, hx - 4.9, hy + 1.35, 'c');
    P.l(hx - 1.6, hy - 0.45, hx - 4.8, hy + 0.35, 'w', 0.25, true);
    // 凌厲斜挑鳳目（深紅眼線框＋熾金青瞳＋後飄仙光眼尾！）
    P.l(hx - 1.8, hy - 0.75, hx + 0.6, hy - 1.25, 'r', 0.48, true);
    if (H) P.l(hx - 1.4, hy - 0.45, hx + 0.1, hy - 0.75, 'o', 0.35);
    else {
      P.t(hx - 1.6, hy - 0.35, hx + 0.35, hy - 0.95, hx - 0.1, hy - 0.15, 'q', true);
      P.d(hx - 0.95, hy - 0.62, 'v', 0.48, 0.48);
      P.d(hx - 1.0, hy - 0.65, 'w', 0.26, 0.26);
      P.l(hx + 0.25, hy - 0.85, hx + 2.8, hy - 1.55, 'v', 0.32, true);
      P.l(hx + 0.4, hy - 0.75, hx + 2.2, hy - 1.3, 'q', 0.22, true);
    }
    if (W) P.e(12.4, 14.4, 1.8, 1.8, 'q', true).e(12.4, 14.4, 0.9, 0.9, 'w', true);
    // 繞身飄舞的仙靈光帶（如敦煌仙帛般環繞頸胸，仙氣拉滿！）
    P.curve(3.4, 13.6 + wf * 0.4, 9.6, 17.8, 17.2, 13.8 - wf * 0.4, 0.45, 'v', true, 12);
    P.curve(4.0, 13.4 + wf * 0.4, 9.8, 17.4, 16.6, 13.7 - wf * 0.4, 0.22, 'q', true, 10);
    // 出手時仙爪破雲
    if (A) { P.l(14.2, 19.6, 9.4, 17.6, 'k', 1.0); for (const [dx, dy] of [[-2.0, -0.8], [-2.2, 0.4], [-1.4, 1.4]]) P.l(9.4, 17.6, 9.4 + dx, 17.6 + dy, 'k', 0.6).t(9.4 + dx - 0.3, 17.6 + dy - 0.3, 9.4 + dx + 0.3, 17.6 + dy + 0.3, 9.4 + dx * 1.35, 17.6 + dy * 1.35 + 0.5, 'o'); }
    // 浮空仙火星點
    for (const [x, y, Lc] of [[24.0, 1.0, 'q'], [9.6, -2.0, 'v'], [20.0, -4.6, 'q'], [2.4, 11.6, 'v'], [21.8, 7.6, 'q'], [6.4, 16.0, 'q']]) P.d(x, y - wf * 0.5, Lc, 0.55, 0.55);
    // 層次感仙霞流雲（柔和青金暈邊）
    rim(P, 20.5, -1, 27, 'm', 3.0, 1.35, wf);
    for (const [x, r] of [[3.0, 2.2], [9.4, 2.8], [16.8, 2.6], [23.0, 2.0]]) P.e(x, 20.0 + wf * 0.2, r, 0.6, 'q', true);
  });

  // ====================================================================
  //  霜尾狐后：伏在雪丘後面，九條尾巴在身後開成扇，額上一頂冰冠
  // ====================================================================
  MON_DRAW.frost57 = posed(function (P0, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f), P = zoomed(P0, 3, 21, 1.3);
    const sp = W ? 1.12 : H ? 0.9 : 1, rt = (H ? 8 : 0) + (f ? 2 : 0), R = [20.5, 15.5];
    // 九條尾巴：外側的先畫
    for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const a = (-70 + (i - 4) * 13.5 * sp + rt) * D2R, dx = Math.cos(a), dy = Math.sin(a), len = 14.5 + (i % 2) * 1.2, sg = i < 4 ? -1 : i > 4 ? 1 : 0;
      const x1 = R[0] + dx * len, y1 = R[1] + dy * len, cx = R[0] + dx * len * 0.55 - dy * len * 0.16 * sg, cy = R[1] + dy * len * 0.55 + dx * len * 0.16 * sg;
      fluff(P, R[0], R[1], cx, cy, x1, y1, 2.3, i % 2 ? 'h' : 'a', 'k', 0.72);
    }
    // 身體（大半在雪丘後面）
    P.e(16.5, 17.6, 7.6, 4.4, 'a');
    // 遠側的前腳
    P.l(11.0, 16.6, 8.4, 20.2, 'h', 1.5).e(7.8, 20.4, 1.5, 0.85, 'h');
    // 胸前的毛
    P.e(9.8, 15.0, 3.6, 4.4, 'w');
    for (const [x, y] of [[7.6, 18.2], [9.4, 19.0], [11.4, 18.6], [6.6, 16.0]]) P.t(x - 0.8, y - 1.2, x + 0.8, y - 1.2, x - 0.2, y + 0.8, 'w');
    // 脖子、頭
    const hx = W ? 8.2 : A ? 5.6 : H ? 9.0 : 7.8, hy = (W ? 7.4 : A ? 11.4 : H ? 8.4 : 9.0) + br;
    const tl = W ? -0.35 : A ? 0.28 : H ? -0.2 : 0, jaw = W ? 0.9 : A ? 0.8 : H ? 0.05 : 0.05;
    tube(P, 10.6, 14.6, 10.4, 12.0, hx + 0.8, hy + 0.6, 2.8, 2.1, 'a', 12);
    P.t(10.8, 10.8, 13.6, 12.4, 11.2, 14.0, 'w').t(11.6, 12.8, 13.8, 14.8, 11.0, 15.2, 'w');
    canineHead(P, hx, hy, 1.15, tl, jaw, {
      fur: 'a', lite: 'w', dark: 'h', inner: 'p', eye: 'e', mouth: 'r', fang: 'w', nose: 'n', mark: 'n', sn: 3.9, ear: 1.05, shut: H, glow: W ? 'q' : null,
      extra: (T, tri, ln, el) => {
        tri(T, [-0.9, -1.9], [-0.3, -1.95], [-0.6, -3.6], 'k'); tri(T, [-0.2, -2.0], [0.6, -2.05], [0.2, -4.4], 'k'); tri(T, [0.5, -2.0], [1.1, -1.95], [0.85, -3.4], 'k');
        el(T, [0.2, -2.3], 0.35, 0.35, 'q', true);
      },
    });
    // 近側的前腳：搭在雪丘上；出手時舉起來往前揮
    if (A) { P.l(9.2, 16.2, 4.6, 14.6, 'a', 1.6).e(3.9, 14.4, 1.4, 1.1, 'w'); for (const [dx, dy] of [[-1.4, -0.9], [-1.6, 0.1], [-1.2, 1.0]]) P.t(3.6 + dx * 0.6, 14.4 + dy * 0.6 - 0.25, 3.6 + dx * 0.6, 14.4 + dy * 0.6 + 0.25, 3.6 + dx * 1.3, 14.4 + dy * 1.3 + 0.3, 'k'); }
    else { P.l(9.2, 16.6, 5.6, 20.0, 'a', 1.6).e(5.0, 20.2, 1.6, 0.9, 'w'); P.l(4.4, 19.9, 4.3, 20.7, 'h', 0.25, true).l(5.3, 19.8, 5.2, 20.7, 'h', 0.25, true); }
    // 冰晶
    for (const [x, y] of [[3.0, 4.0], [14.6, 1.6], [24.0, 9.0], [1.6, 14.0], [19.0, 4.6]]) { const yy = y - wf * 0.5; P.l(x - 0.6, yy, x + 0.6, yy, 'q', 0.25, true).l(x, yy - 0.6, x, yy + 0.6, 'q', 0.25, true); }
    if (W) for (const [x, y] of [[2.4, 9.6], [1.4, 8.4], [3.0, 11.0], [0.6, 10.4]]) P.d(x, y, 'q', 0.6, 0.6);
    // 雪丘
    rim(P0, 20.9, -1, 26, 'm', 2.6, 1.0, wf);
  });

  // ====================================================================
  //  玄尾妖狐：壓低身子從黑霧裡探出來，尾巴像煙一樣竄起，身邊飄著狐火
  // ====================================================================
  MON_DRAW.black57 = posed(function (P0, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f), P = zoomed(P0, 3, 21, 1.3);
    // 狐火
    const fires = [[2.4, 6.0, 1.6], [22.6, 4.0, 1.8], [15.0, 2.4, 1.4]];
    if (W) fires.push([1.2, 11.0, 1.9], [3.6, 9.4, 1.4]);
    for (const [x, y, s] of fires) P.flame(x, y + s - wf * 0.4, s, s * 1.8, 'k', 'q', f);
    // 五條尾巴：像煙一樣彎彎曲曲往上竄
    const R = [19.6, 15.0];
    for (let i = 0; i < 5; i++) {
      const a = (-112 + i * 20 + (W ? (i - 2) * 4 : 0) + (H ? 8 : 0)) * D2R, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, len = 11 + (i % 2) * 1.6;
      const ph = i * 1.3 + (f ? 0.6 : 0), n = 22;
      for (let k = 0; k <= n; k++) {
        const t = k / n, w = Math.sin(t * Math.PI * 1.6 + ph) * 1.1 * t, r = 1.6 * (t < 0.3 ? 0.6 + 0.4 * t / 0.3 : Math.max(0.15, 1 - Math.pow((t - 0.3) / 0.7, 1.4)));
        P.e(R[0] + dx * len * t + px * w, R[1] + dy * len * t + py * w, r, r * 0.9, t > 0.7 ? 'w' : i % 2 ? 'h' : 'a');
      }
      const tx = R[0] + dx * len + px * Math.sin(Math.PI * 1.6 + ph) * 1.1, ty = R[1] + dy * len + py * Math.sin(Math.PI * 1.6 + ph) * 1.1;
      P.e(tx, ty, 0.5, 0.5, 'q', true);
    }
    // 身體：肩膀高高拱起
    P.e(16.0, 16.2, 6.0, 4.4, 'a').e(12.6, 13.4, 3.4, 3.2, 'a');
    for (let i = 0; i < 6; i++) { const x = 11.0 + i * 1.7, y = 10.4 + Math.abs(i - 1.2) * 0.45; P.t(x - 0.8, y + 0.8, x + 0.8, y + 0.8, x + 0.9, y - 1.1 - (i % 2) * 0.5, 'h'); }   // 背上豎起的毛
    // 遠側的前腳
    P.l(13.0, 15.2, 9.6, 20.4, 'h', 1.4).e(9.0, 20.5, 1.4, 0.75, 'h');
    // 脖子、頭：低低地往前探
    const hx = W ? 6.8 : A ? 3.8 : H ? 7.6 : 6.2, hy = (W ? 9.4 : A ? 12.6 : H ? 10.2 : 11.2) + br;
    const tl = W ? -0.25 : A ? 0.25 : H ? -0.25 : 0.12, jaw = W ? 0.95 : A ? 0.85 : H ? 0.1 : 0.3;
    tube(P, 12.0, 13.2, 9.8, 11.6, hx + 0.8, hy + 0.5, 2.6, 2.0, 'a', 12);
    canineHead(P, hx, hy, 1.1, tl, jaw, { fur: 'a', lite: 'm', dark: 'h', inner: 'p', eye: 'e', mouth: 'r', fang: 't', nose: 'o', mark: 'n', ruff: 'h', sn: 3.6, ear: 1.15, shut: H, glow: W ? 'q' : null });
    // 近側的前腳：爪子按在霧上；出手時抬起來往前抓
    const claws = (x, y, s2) => { for (const [dx, dy] of [[-1.3, -0.5], [-1.5, 0.3], [-1.1, 1.0]]) P.t(x + dx * 0.6, y + dy * 0.6 - 0.22, x + dx * 0.6, y + dy * 0.6 + 0.22, x + dx * s2, y + dy * s2 + 0.25, 't'); };
    if (A) { P.l(10.6, 14.6, 4.2, 15.4, 'a', 1.6).e(3.6, 15.4, 1.3, 1.0, 'a'); claws(3.0, 15.4, 1.8); }
    else { P.l(10.6, 14.6, 5.6, 20.0, 'a', 1.6).e(5.0, 20.2, 1.5, 0.8, 'a'); claws(4.0, 20.2, 1.4); }
    // 黑霧
    rim(P0, 21.0, -1, 26, 'm', 2.4, 1.0, wf);
    for (const [x, y] of [[3.0, 19.6], [12.0, 19.4], [20.4, 19.6]]) P0.e(x + wf * 0.4, y - wf * 0.3, 0.8, 0.5, 'm');
  });

  // ====================================================================
  //  流霞蛟王：一條巨蛇，長身在霞海裡拱出兩道彎，昂起頭來吐著蛇信
  // ====================================================================
  // 蛇背上的菱形花紋
  function diamonds(P, Q, n, r, from, to) {
    for (let i = 0; i < n; i++) {
      const t = from + (to - from) * i / Math.max(1, n - 1), p = onQ(...Q, t), cx = p.x - p.nx * r * 0.42, cy = p.y - p.ny * r * 0.42;
      P.t(cx - p.tx * 0.85, cy - p.ty * 0.85, cx + p.tx * 0.85, cy + p.ty * 0.85, cx - p.nx * 0.7, cy - p.ny * 0.7, 'b').t(cx - p.tx * 0.85, cy - p.ty * 0.85, cx + p.tx * 0.85, cy + p.ty * 0.85, cx + p.nx * 0.7, cy + p.ny * 0.7, 'b');
      P.d(cx - 0.25, cy - 0.25, 'w', 0.5, 0.5);
    }
  }
  // 脖子上的花紋：一圈圈紫色的環帶，兩邊鑲淡金色的細邊，環帶之間點一顆金點
  function neckBands(P, Q, n, r0, r1, from, to) {
    for (let i = 0; i < n; i++) {
      const t = from + (to - from) * i / Math.max(1, n - 1), p = onQ(...Q, t), r = r0 + (r1 - r0) * t;
      const a = [p.x - p.nx * r * 0.95, p.y - p.ny * r * 0.95], b = [p.x + p.nx * r * 0.25, p.y + p.ny * r * 0.25];
      P.l(a[0], a[1], b[0], b[1], 'f', 0.75);
      for (const sg of [-1, 1]) P.l(a[0] + p.tx * 0.55 * sg, a[1] + p.ty * 0.55 * sg, b[0] + p.tx * 0.55 * sg, b[1] + p.ty * 0.55 * sg, 'k', 0.2, true);
      if (i < n - 1) { const q = onQ(...Q, t + (to - from) / Math.max(1, n - 1) / 2), rr = r0 + (r1 - r0) * t; P.d(q.x - q.nx * rr * 0.45 - 0.25, q.y - q.ny * rr * 0.45 - 0.25, 'k', 0.5, 0.5); }
    }
  }
  // 蛇頭（朝左）：扁平的楔形頭、豎瞳、長毒牙、分岔的蛇信
  function snakeHead(P, ox, oy, s, tl, jaw, o = {}) {
    const c = Math.cos(tl), sn = Math.sin(tl);
    const T = (x, y) => [ox + (x * c - y * sn) * s, oy + (x * sn + y * c) * s];
    const ja = -jaw * 0.95, jc = Math.cos(ja), js = Math.sin(ja), hx0 = 0.8, hy0 = 0.5;
    const J = (x, y) => { const dx = x - hx0, dy = y - hy0; return T(hx0 + dx * jc - dy * js, hy0 + dx * js + dy * jc); };
    const tri = (M, a, b, d, L, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]), C = M(d[0], d[1]); P.t(A[0], A[1], B[0], B[1], C[0], C[1], L, ns); };
    const ln = (M, a, b, L, w, ns) => { const A = M(a[0], a[1]), B = M(b[0], b[1]); P.l(A[0], A[1], B[0], B[1], L, w * s, ns); };
    const el = (M, a, rx, ry, L, ns) => { const A = M(a[0], a[1]); P.e(A[0], A[1], rx * s, ry * s, L, ns); };
    const crv = (a, b, d, w, L, n = 10) => { let p = T(a[0], a[1]); for (let i = 1; i <= n; i++) { const t = i / n, q = T(qb(a[0], b[0], d[0], t), qb(a[1], b[1], d[1], t)); P.l(p[0], p[1], q[0], q[1], L, Math.max(0.3, w * (1 - t * 0.7)) * s); p = q; } };
    // 獨角：從額頭往後上方彎，一節一節的
    crv([-1.1, -1.8], [0.0, -4.6], [2.9, -5.9], 1.05, 'k');
    for (const t of [0.25, 0.48, 0.7]) { const x = qb(-1.1, 0.0, 2.9, t), y = qb(-1.8, -4.6, -5.9, t); const a = T(x - 0.45, y + 0.1), b = T(x + 0.35, y - 0.25); P.l(a[0], a[1], b[0], b[1], 'b', 0.2 * s, true); }
    // 嘴裡
    if (jaw > 0.05) { const a = T(-5.2, 0.45), b = T(0.8, 0.6), c2 = J(-4.8, 0.8), d = J(0.6, 0.9); P.t(a[0], a[1], b[0], b[1], c2[0], c2[1], 'r').t(b[0], b[1], c2[0], c2[1], d[0], d[1], 'r'); }
    // 下顎（淺色的下巴鱗）
    tri(J, [0.9, 0.6], [-4.9, 0.75], [-4.4, 1.5], 'h'); tri(J, [0.9, 0.6], [-4.4, 1.5], [0.6, 1.7], 'h');
    if (jaw > 0.3) for (const x of [-3.6, -2.4]) tri(J, [x - 0.2, 0.75], [x + 0.2, 0.75], [x, 0.2], 't', true);
    // 蛇信
    if (o.tongue) { const a = J(-4.6, 1.0), b = T(-7.4 - jaw * 0.6, 1.2 + jaw * 1.4); P.l(a[0], a[1], b[0], b[1], 'g', 0.3 * s, true); const u = T(-8.3 - jaw * 0.6, 0.7 + jaw * 1.4), d = T(-8.2 - jaw * 0.6, 1.8 + jaw * 1.4); P.l(b[0], b[1], u[0], u[1], 'g', 0.26 * s, true).l(b[0], b[1], d[0], d[1], 'g', 0.26 * s, true); }
    // 上顎、頭頂
    el(T, [0.2, -0.5], 2.0, 1.45, 'a');
    tri(T, [1.4, -1.7], [-1.6, -2.0], [-1.0, 0.6], 'a'); tri(T, [-1.6, -2.0], [-4.6, -1.3], [-1.0, 0.6], 'a');
    tri(T, [-4.6, -1.3], [-5.7, -0.3], [-1.0, 0.6], 'a'); tri(T, [-5.7, -0.3], [-5.4, 0.5], [-1.0, 0.6], 'a'); tri(T, [-1.0, 0.6], [1.6, 0.2], [1.4, -1.7], 'a');
    ln(T, [-5.4, 0.42], [0.7, 0.62], 'b', 0.3);                          // 嘴縫
    // 毒牙
    const fg = jaw > 0.3 ? 1.35 : 1;
    tri(T, [-4.7, 0.35], [-4.15, 0.35], [-4.45, 0.35 + 1.5 * fg], 't', true); tri(T, [-3.5, 0.45], [-3.1, 0.45], [-3.3, 0.45 + 0.8 * fg], 't', true);
    // 頭頂的鱗片
    for (const [x, y] of [[-3.8, -1.1], [-0.2, -1.3], [0.9, -0.8]]) el(T, [x, y], 0.5, 0.36, 'b');
    { const n = T(-5.1, -0.55); P.d(n[0] - 0.2 * s, n[1] - 0.2 * s, 'o', 0.4 * s, 0.4 * s); }
    // 眼睛：細長上挑、發著金光的豎瞳，眼尾拖一道光
    if (o.shut) ln(T, [-3.1, -0.8], [-1.3, -1.3], 'o', 0.4);
    else {
      tri(T, [-3.4, -0.7], [-1.1, -1.6], [-1.5, -0.55], 'e', true); tri(T, [-3.4, -0.7], [-1.5, -0.55], [-2.7, -0.4], 'e', true);
      ln(T, [-2.1, -1.3], [-2.2, -0.5], 'o', 0.32, true);
      el(T, [-2.75, -0.85], 0.17, 0.17, 'n', true);
      ln(T, [-1.1, -1.6], [0.7, -1.95], 'f', 0.3, true);
    }
    // 壓低的眉骨：讓眼神看起來兇
    tri(T, [-3.7, -1.05], [-1.0, -2.3], [-0.5, -1.65], 'b');
  }

  MON_DRAW.snake57 = posed(function (P, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f);
    const hx = W ? 6.8 : A ? 4.0 : H ? 7.8 : 6.0, hy = (W ? 4.4 : A ? 8.8 : H ? 5.2 : 6.0) + br;
    const tl = W ? -0.18 : A ? 0.2 : H ? -0.32 : 0.04, jaw = W ? 1.0 : A ? 0.95 : H ? 0.1 : 0.12;
    // 遠的那道彎（尾巴那段）
    const AB = [25.8, 21.8, 28.8, 7.4 + wf * 0.3, 32.0, 21.8];
    tube(P, ...AB, 1.9, 1.6, 'a', 18); wyrmBelly(P, AB, 6, 1.9, 1.6, 0.05, 0.95, true); diamonds(P, AB, 4, 1.8, 0.15, 0.6);
    // 近的那道彎
    const AA = [14.6, 21.8, 19.2, -0.6 + wf * 0.3, 24.0, 21.8];
    tube(P, ...AA, 2.3, 2.2, 'a', 24); wyrmBelly(P, AA, 8, 2.3, 2.2, 0.05, 0.95, true); diamonds(P, AA, 6, 2.3, 0.12, 0.88);
    // 脖子：從水裡昂起來
    const NECK = [hx + 1.4, hy + 1.0, hx + 7.6, hy + 6.4, 11.4, 22.4];
    tube(P, ...NECK, 2.0, 2.9, 'a', 26); wyrmBelly(P, NECK, 10, 2.0, 2.9, 0.18, 0.95, true); neckBands(P, NECK, 6, 2.0, 2.9, 0.14, 0.86);
    // 頭
    snakeHead(P, hx, hy, 1.15, tl, jaw, { shut: H, tongue: W || (!A && !H && f) });
    // 蓄力時嘴前聚起一團水
    if (W) P.e(hx - 7.0, hy + 2.6, 1.4, 1.4, 'q', true).e(hx - 7.0, hy + 2.6, 0.7, 0.7, 'n', true);
    // 霞海：身體在這條線以下沉進背景的海裡，只留浪花
    cutBelow(P, 21.4);
    for (const [x, w] of [[11.4, 3.4], [14.6, 2.6], [24.0, 2.6], [25.8, 2.2]]) P.e(x, 21.4, w + wf * 0.3, 0.45, 'n', true);
    P.l(16.2, 21.4, 22.4, 21.4, 'q', 0.3, true).l(4.0, 21.4, 9.0, 21.4, 'q', 0.3, true);
    for (const [x, y] of [[9.2, 20.4], [16.6, 20.2], [22.0, 20.4], [27.4, 20.0]]) P.d(x, y - wf * 0.5, 'n', 0.55, 0.55);
  });

  // —— 圖鑑用的全身：盤成兩圈的巨蛇，頸上環紋、獨角 ——
  function coil(P, cx, cy, rx, ry, r, half) {
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const a = (half ? 0 : Math.PI) + Math.PI * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      P.e(x, y, r, r * 0.9, 'a');
      if (half) P.e(x, y + r * 0.45, r * 0.55, r * 0.4, 'h');
    }
    if (half) for (let i = 0; i < n; i++) {                               // 每一圈下緣一道暗線，盤起來的兩圈才分得開
      const a = Math.PI * i / n, a2 = Math.PI * (i + 1) / n;
      P.l(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry + r * 0.78, cx + Math.cos(a2) * rx, cy + Math.sin(a2) * ry + r * 0.78, 'b', 0.4, true);
    }
    if (half) for (let i = 1; i < 6; i += 2) { const a = Math.PI * i / 6, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry - r * 0.35; P.t(x - 0.6, y, x + 0.6, y, x, y - 0.6, 'b').t(x - 0.6, y, x + 0.6, y, x, y + 0.5, 'b'); }
  }
  MON_DRAW.snakefull57 = function (P, f) {
    const b = f ? 0.3 : 0, hx = 7.0, hy = 5.4 + b;
    coil(P, 12.6, 18.6, 7.2, 2.4, 1.8, false); coil(P, 12.6, 18.6, 7.2, 2.4, 1.8, true);
    tube(P, 19.4, 19.4, 21.6, 19.8, 22.8, 17.0, 1.2, 0.35, 'a', 10);                      // 尾巴
    coil(P, 13.6, 15.6, 5.4, 1.9, 1.6, false); coil(P, 13.6, 15.6, 5.4, 1.9, 1.6, true);
    const NECK = [hx + 1.2, hy + 0.9, 17.4, 6.6, 16.6, 15.0];
    tube(P, ...NECK, 1.3, 1.7, 'a', 18); wyrmBelly(P, NECK, 6, 1.3, 1.7, 0.2, 0.9, false); neckBands(P, NECK, 4, 1.3, 1.7, 0.18, 0.8);
    snakeHead(P, hx, hy, 0.75, 0.05, f ? 0.3 : 0.1, { tongue: !!f });
  };
  // 仙霧：戰場上繞著蛇身慢慢轉的半透明霧帶（身後一層、身前一層）
  const MIST57 = [
    // 中心 u,v、半徑、傾斜、轉速、幾段、每段多長、粗細
    [9.6, 12.6, 7.8, 2.0, -0.18, 0.55, 2, 2.4, 4],
    [19.6, 15.6, 9.8, 2.4, 0.08, -0.4, 2, 2.2, 4],
    [7.2, 4.8, 5.6, 1.4, -0.25, 0.8, 1, 2.4, 3],
  ];
  let mistC = null;
  BOSS57.fx = BOSS57.fx || {};
  BOSS57.fx.xiadragon = function (g, x, y, w, t, layer) {
    if (typeof document === 'undefined') return;
    if (!mistC) { mistC = document.createElement('canvas'); mistC.width = 320; mistC.height = 180; }
    const m = mistC.getContext('2d'), k = w / 24;
    m.clearRect(0, 0, 320, 180);
    for (const [cx, cy, rx, ry, tilt, sp, arcs, span, th] of MIST57) {
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (let a = 0; a < arcs; a++) {
        const a0 = t * sp + a * Math.PI * 2 / arcs + cx, n = 30;
        for (let i = 0; i <= n; i++) {
          const s2 = i / n, ang = a0 + span * s2;
          if ((layer === 'front') !== (Math.sin(ang) > 0)) continue;
          const ex = Math.cos(ang) * rx, ey = Math.sin(ang) * ry, u = cx + ex * ct - ey * st, v = cy + ex * st + ey * ct;
          const prof = Math.pow(Math.sin(Math.PI * s2), 0.8), hh = Math.max(1, Math.round(th * prof));
          const px = Math.round((x + u * k) / 2) * 2, py = Math.round((y + v * k) / 2) * 2;
          m.fillStyle = '#efe0ff'; m.fillRect(px - 2, py - hh * 2 + 2, 4, hh * 4 - 2);
          if (hh > 1) { m.fillStyle = '#ffffff'; m.fillRect(px - 2, py - hh + 2, 4, hh * 2 - 2); }
        }
      }
    }
    g.save(); g.globalAlpha = layer === 'front' ? 0.55 : 0.6; g.drawImage(mistC, 0, 0); g.restore();
  };

  // ====================================================================
  //  天狼星獸：踏在雲海上的巨狼，身上有星點、星線，額頭一顆天狼星
  // ====================================================================
  MON_DRAW.wolf57 = posed(function (P0, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f), P = zoomed(P0, 3, 21, 1.35);
    const hx = W ? 7.8 : A ? 4.6 : H ? 8.6 : 7.0, hy = (W ? 7.6 : A ? 11.2 : H ? 8.4 : 9.0) + br;
    const tl = W ? -0.62 : A ? 0.25 : H ? -0.25 : 0, jaw = W ? 0.85 : A ? 0.9 : H ? 0.1 : 0.15;
    // 尾巴：在右後方捲起來
    fluff(P, 22.4, 14.0, 27.8, 10.0, 24.8, 1.4 - wf * 0.4, 2.3, 'a', 'k', 0.8);
    // 身體、後腿
    P.e(17.6, 15.4, 7.0, 4.8, 'a').e(23.0, 15.0, 4.0, 3.8, 'a');
    // 遠側的前腳
    P.l(12.6, 16.0, 9.6, 20.4, 'b', 1.7).e(9.0, 20.5, 1.7, 0.85, 'b');
    // 頸背的鬃毛：一圈豎起來的尖毛
    P.e(11.4, 12.2, 3.9, 4.3, 'a');
    for (let i = 0; i < 7; i++) { const a = (-150 + i * 22) * D2R, x = 12.2 + Math.cos(a) * 3.4, y = 12.0 + Math.sin(a) * 3.8; P.t(x - Math.sin(a) * 0.9, y + Math.cos(a) * 0.9, x + Math.sin(a) * 0.9, y - Math.cos(a) * 0.9, x + Math.cos(a) * 2.2 + 0.8, y + Math.sin(a) * 2.2 - 0.3, i % 2 ? 'b' : 'a'); }
    // 胸前的白毛
    P.e(9.6, 15.4, 2.6, 3.4, 'k');
    for (const [x, y] of [[8.4, 18.4], [10.2, 18.8], [7.6, 16.8]]) P.t(x - 0.7, y - 1.0, x + 0.7, y - 1.0, x - 0.1, y + 0.8, 'k');
    // 脖子、頭
    tube(P, 11.0, 12.6, 9.6, 9.8, hx + 0.8, hy + 0.6, 3.0, 2.2, 'a', 12);
    canineHead(P, hx, hy, 1.2, tl, jaw, {
      fur: 'a', lite: 'k', dark: 'b', inner: 'p', eye: 'e', mouth: 'r', fang: 't', nose: 'o', sn: 3.5, sw: 1.15, ear: 0.85, shut: H, glow: W ? 'q' : null,
      extra: (T, tri, ln, el) => {                                      // 額頭的天狼星
        const c = T(-0.9, -2.0), s2 = W ? 1.5 : 1.1;
        P.l(c[0] - s2, c[1], c[0] + s2, c[1], 'q', 0.35, true).l(c[0], c[1] - s2, c[0], c[1] + s2, 'q', 0.35, true).e(c[0], c[1], 0.45, 0.45, 'q', true);
      },
    });
    // 近側的前腳
    if (A) { P.l(9.8, 16.0, 4.6, 15.0, 'a', 1.8).e(4.0, 15.0, 1.5, 1.2, 'a'); for (const [dx, dy] of [[-1.3, -0.7], [-1.5, 0.2], [-1.1, 1.0]]) P.t(3.6 + dx * 0.6, 15.0 + dy * 0.6 - 0.22, 3.6 + dx * 0.6, 15.0 + dy * 0.6 + 0.22, 3.6 + dx * 1.4, 15.0 + dy * 1.4 + 0.3, 'k'); }
    else { P.l(9.8, 16.0, 5.6, 20.2, 'a', 1.8).e(5.0, 20.3, 1.8, 0.9, 'a'); for (const x of [3.6, 4.6, 5.6]) P.t(x - 0.25, 20.6, x + 0.25, 20.6, x - 0.4, 21.4, 'k'); }
    // 身上的星座
    const S = [[14.6, 12.6], [17.4, 13.8], [20.2, 12.2], [21.8, 14.8], [18.6, 16.4], [24.4, 13.0]];
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [1, 4], [3, 5]]) P.l(S[a][0], S[a][1], S[b][0], S[b][1], 'v', 0.22, true);
    for (const [x, y] of S) P.d(x - 0.3, y - 0.3, 'q', 0.6, 0.6);
    for (const [x, y] of [[12.6, 10.6], [16.0, 17.6], [26.0, 6.0], [25.0, 2.8]]) P.d(x, y, 'k', 0.4, 0.4);
    // 雲海
    rim(P0, 20.9, -1, 26, 'm', 2.8, 1.1, wf);
  });

  // ====================================================================
  //  隕星天狗：撕裂星穹裂口、吞噬金月、身披隕岩星炎的兇悍噬月凶獸！
  // ====================================================================
  MON_DRAW.hound57 = posed(function (P0, f, pose) {
    const { W, A, H, br, wf } = poseOf(pose, f), P = zoomed(P0, 2, 19, 1.28);
    const hx = W ? 7.0 : A ? 3.4 : H ? 8.0 : 6.0, hy = (W ? 6.0 : A ? 10.2 : H ? 7.0 : 8.0) + br;
    const tl = W ? -0.45 : A ? 0.24 : H ? -0.28 : 0.06, jaw = W ? 0.95 : A ? 1.0 : H ? 0.1 : 0.4;
    const out = A ? -1.8 : H ? 0.6 : 0;
    if (!BOSS57.rift93) {   // v93：打開 BOSS57.rift93 時，這道裂隙和裡面的月亮改由 v93entry2.js 在身後另外畫（會動）
    // 破空撕裂的狹長星空裂隙（上下收尖、破碎裂雷，不再像圓太陽齒輪！）
    const rx = 18.6, ry = 9.6, RX = 7.2 + (W ? 0.6 : 0), RY = 11.4 + (W ? 0.7 : 0);
    // 外圍不規則星紫裂光（尖銳裂縫感）
    P.t(rx - RX - 1.2, ry, rx + RX + 1.0, ry, rx + 0.6, ry - RY - 2.6, 'v', true);
    P.t(rx - RX - 1.2, ry, rx + RX + 1.0, ry, rx - 0.6, ry + RY + 2.4, 'v', true);
    P.e(rx, ry, RX + 1.0, RY * 0.88, 'v', true);
    // 幾道斜裂的次元閃電裂紋
    for (const [x0, y0, x1, y1, Lc] of [
      [rx - RX, ry - 4.0, rx - RX - 3.6, ry - 6.8, 'v'], [rx - RX + 0.6, ry + 5.2, rx - RX - 3.2, ry + 8.4, 'q'],
      [rx + 1.0, ry - RY, rx + 3.4, ry - RY - 3.0, 'q'], [rx - 0.8, ry + RY, rx - 3.6, ry + RY + 2.6, 'v'],
      [rx + RX, ry - 3.0, rx + RX + 3.0, ry - 5.2, 'v'], [rx + RX, ry + 4.0, rx + RX + 2.8, ry + 6.4, 'v'],
    ]) P.l(x0, y0, x1, y1, Lc, 0.55, true);
    // 內部深邃星淵（上下尖梭形）
    P.t(rx - RX, ry, rx + RX, ry, rx + 0.4, ry - RY - 1.4, 'p').t(rx - RX, ry, rx + RX, ry, rx - 0.4, ry + RY + 1.2, 'p');
    P.e(rx, ry, RX, RY * 0.82, 'p');
    // 裂口裡的星海與被咬碎的金色蝕月
    for (const [x, y] of [[14.0, 2.8], [19.6, 1.6], [23.6, 8.6], [21.8, 15.6], [15.8, 17.0], [12.4, 9.2], [24.2, 12.6]]) P.d(x, y, 'k', 0.45, 0.45);
    P.e(20.8, 4.8, 2.9, 2.9, 'q', true).e(20.8, 4.8, 2.4, 2.4, 'm');
    P.e(20.2, 5.5, 1.0, 0.8, 'n').e(21.6, 3.9, 0.55, 0.45, 'n');
    P.e(23.0, 3.6, 1.45, 1.45, 'p').e(23.6, 5.5, 1.1, 1.1, 'p').e(22.4, 2.2, 0.85, 0.85, 'p');
    for (const [x, y] of [[23.6, 2.4], [24.2, 4.6], [22.4, 6.8]]) P.d(x, y - wf * 0.4, 'q', 0.55, 0.55);
    }
    // 裂口中衝出的暗黑星獸軀幹＋背脊黑曜星刺
    P.e(17.2 + out * 0.3, 12.6, 5.8, 3.6, 'b');
    for (let i = 0; i < 4; i++) {
      const x = 14.0 + i * 2.1 + out * 0.3, y = 9.6 + i * 0.3;
      P.t(x - 0.9, y + 1.0, x + 0.9, y + 0.8, x + 1.6, y - 2.2 - (i % 2) * 0.9, 'a');
      P.l(x, y + 0.6, x + 1.2, y - 1.5 - (i % 2) * 0.7, 'v', 0.35, true);
    }
    for (const [x, y] of [[15.0, 11.4], [18.4, 12.0], [20.6, 13.6], [16.6, 14.2]]) P.d(x + out * 0.3, y, 'k', 0.45, 0.45);
    // 遠側前肢＋星焰利爪
    P.l(12.6 + out, 13.8, 7.6 + out * 1.2, 18.4, 'b', 1.6).e(7.0 + out * 1.2, 18.6, 1.4, 0.9, 'b');
    for (const dy of [-0.5, 0.3, 0.9]) P.t(6.4 + out * 1.2, 18.4 + dy, 6.4 + out * 1.2, 18.8 + dy, 4.8 + out * 1.2, 18.8 + dy * 1.3, 'q', true);
    // 雄健肩甲：黑曜暗紫鎧毛＋燃燒裂紋
    P.e(11.8 + out * 0.6, 11.8, 3.5, 3.5, 'a');
    P.t(10.0 + out * 0.6, 9.2, 14.4 + out * 0.6, 9.8, 16.0 + out * 0.6, 6.6, 'h');
    P.l(11.0 + out * 0.6, 10.6, 14.8 + out * 0.6, 8.0, 'q', 0.4, true);
    // 狂野雙層彗尾星焰鬃毛（紫焰外層＋熾金白亮芯向後飛濺！）
    for (let i = 0; i < 7; i++) {
      const x = 11.4 + out * 0.6 - i * 0.7, y = 8.4 + i * 0.65, L2 = 4.6 + (i % 2) * 1.8 + wf * 0.5;
      P.t(x - 0.6, y - 0.9, x + 0.6, y + 0.9, x + L2, y - 1.8 - (i % 2) * 0.9, i % 2 ? 'v' : 'q', true);
      P.t(x - 0.25, y - 0.35, x + 0.25, y + 0.35, x + L2 * 0.65, y - 1.0, 'k', true);
    }
    // 粗壯脖頸＋兇悍黑曜天狗首（銳利修長狼吻、立體眉骨與凌厲金瞳星焰眼尾！）
    tube(P, 11.6 + out * 0.6, 11.4, 9.8, 8.6, hx + 0.9, hy + 0.5, 2.7, 1.9, 'a', 12);
    canineHead(P, hx, hy, 1.26, tl, jaw, {
      fur: 'a', lite: 'h', dark: 'b', inner: 'v', eye: 'e', mouth: 'r', fang: 't', nose: 'o', ruff: 'h', jawL: 'h', sn: 4.1, sw: 0.88, ear: 1.2, shut: H, glow: W || A ? 'q' : null,
      extra: (T, tri, ln, el) => {
        // 鼻樑星紫高光棱線，讓狼吻與面部輪廓立刻立體銳利
        ln(T, [-3.6, -0.5], [-1.3, -1.2], 'w', 0.25, true);
        // 銳利壓低眉骨＋深邃眼眶（凸顯凌厲眼神形狀）
        tri(T, [-2.7, -1.3], [-0.2, -2.2], [0.5, -1.4], 'b');
        ln(T, [-2.6, -1.45], [-0.1, -2.15], 'w', 0.24, true);
        if (!H) {
          tri(T, [-2.4, -0.75], [-0.5, -1.55], [-0.9, -0.55], 'o', true);
          tri(T, [-2.2, -0.82], [-0.65, -1.42], [-1.05, -0.68], 'e', true);
          ln(T, [-1.45, -1.3], [-1.5, -0.72], 'o', 0.22, true);
          el(T, [-1.8, -0.95], 0.22, 0.22, 'k', true);
          // 銳利後曳星焰眼尾光＋細額紋
          ln(T, [-0.55, -1.35], [1.9, -2.2], 'q', 0.34, true);
          ln(T, [-0.4, -1.25], [1.3, -1.9], 'k', 0.18, true);
        }
        // 俐落銳角頰棘（帶亮紫邊，線條分明）
        tri(T, [0.4, 0.3], [2.2, 0.1], [3.6, 1.4], 'h');
        ln(T, [0.8, 0.3], [3.2, 1.2], 'w', 0.22, true);
        // 頭側後掠黑曜隕石角棘
        tri(T, [0.5, -1.7], [2.0, -1.2], [4.1, -3.9], 'h');
        ln(T, [1.2, -1.6], [3.6, -3.4], 'v', 0.3, true);
      },
    });
    // 近側前爪：暗黑隕岩護臂＋裂空星炎巨爪！
    const lx = A ? -2.8 : 0, ly = A ? -2.4 : W ? -0.6 : 0;
    P.l(10.8 + out * 0.6, 13.2, 4.4 + lx, 17.2 + ly, 'a', 1.85).e(3.8 + lx, 17.4 + ly, 1.6, 1.1, 'a');
    P.l(8.6 + out * 0.4, 14.6, 5.4 + lx, 16.4 + ly, 'q', 0.38, true);
    for (const [dx, dy] of [[-1.4, -0.7], [-1.7, 0.2], [-1.3, 1.0]]) {
      P.t(3.2 + lx + dx * 0.6, 17.4 + ly + dy * 0.6 - 0.25, 3.2 + lx + dx * 0.6, 17.4 + ly + dy * 0.6 + 0.25, 3.2 + lx + dx * 1.9, 17.4 + ly + dy * 1.9 + 0.3, 'q', true);
      P.l(3.2 + lx + dx * 0.7, 17.4 + ly + dy * 0.7, 3.2 + lx + dx * 1.7, 17.4 + ly + dy * 1.7 + 0.2, 't', 0.25, true);
    }
    // 襲來的星火流屑（出手時三道抓痕星弧）
    if (A) for (const dy of [-2.4, 0, 2.4]) P.curve(1.2, 13.6 + dy, -1.4, 15.8 + dy, 0.8, 19.2 + dy, 0.45, 'q', true, 8);
    for (const [x, y] of [[2.2, 3.8], [26.2, 18.2], [8.6, 1.4], [3.6, 12.2]]) {
      P.l(x, y - wf * 0.4, x + 1.8, y - 1.2 - wf * 0.4, 'q', 0.35, true).d(x - 0.2, y - 0.2 - wf * 0.4, 'k', 0.55, 0.55);
    }
  });

  BOSS57.kit2 = { canineHead, fluff, zoomed, wing, snakeHead, rim, diamonds };   // v58：一般妖物重繪也用這幾個畫法

  // ---------- 顏色、材質、戰場上的大小 ----------
  const pal = (id, o) => { if (ENEMIES[id] && ENEMIES[id].pal) Object.assign(ENEMIES[id].pal, o); };
  pal('luanbird', { n: '#8a2420', p: '#e8603a', v: '#30b8a8', g: '#6a2a8a', m: '#ffe6d4', q: '#fffbe0', r: '#3a0818', k: '#f4c860' });
  pal('frostfox', { h: '#b8cce8', k: '#9ad8ff', p: '#b8c8f0', q: '#e0faff', m: '#f4faff', n: '#3a78c0', r: '#2a2040' });
  pal('blackfox', { h: '#1a1426', m: '#4a3a68', q: '#c890ff', k: '#f4e0ff', p: '#5a2a5a', r: '#40000c', t: '#e8dcf0', n: '#c0204a' });
  pal('xiadragon', { h: '#ffd0b8', f: '#b070d0', g: '#e83a5a', k: '#fff4d8', m: '#f4e6ff', r: '#4a0a2a', t: '#fffaf0', q: '#c8f0ff', n: '#ffffff' });
  pal('skywolf', { q: '#fff8d0', k: '#d8e4ff', m: '#8a98c8', r: '#140a2a', t: '#f4f4ff', p: '#6a5aa8', v: '#cfe0ff' });
  pal('meteorhound', { a: '#241446', b: '#120828', e: '#ffe868', w: '#d8a8ff', q: '#ffd858', k: '#fffaf0', r: '#1a0010', t: '#ffffff', m: '#f8ecc0', n: '#c8b078', p: '#080a20', v: '#d858ff', h: '#5a329e' });
  if (MonArt.MAT43) {
    MonArt.MAT43.feather.luan57 = 1;
    Object.assign(MonArt.MAT43.fur, { frost57: 1, black57: 1, wolf57: 1, hound57: 1 });
    MonArt.MAT43.scale.snake57 = 1; MonArt.MAT43.scale.snakefull57 = 1;
  }
  if (typeof MonFx43 !== 'undefined') Object.assign(MonFx43.noHalo = MonFx43.noHalo || {}, { luan57: 1, frost57: 1, black57: 1, snake57: 1, wolf57: 1, hound57: 1 });
  Object.assign(BOSS57.T, {
    blackfox: { s: 60, form: 'black57', x: 246, foot: 180, hit: [252, 118, 90], top: 52, mouth: [196, 106], lunge: 0.4, noShadow: true, glow: 96, bar: 72 },
    xiadragon: { s: 66, form: 'snake57', x: 250, foot: 180, hit: [242, 112, 100], top: 56, mouth: [182, 84], lunge: 0.35, noShadow: true, glow: 104, bar: 80 },
    skywolf: { s: 70, form: 'wolf57', x: 250, foot: 180, hit: [254, 100, 110], top: 22, mouth: [196, 84], lunge: 0.35, noShadow: true, glow: 116, bar: 86 },
    frostfox: { s: 70, form: 'frost57', x: 250, foot: 180, hit: [258, 100, 110], top: 22, mouth: [200, 78], lunge: 0.35, noShadow: true, glow: 116, bar: 86 },
    luanbird: { s: 72, form: 'luan57', x: 250, foot: 180, ground: true, hit: [250, 100, 110], top: 26, mouth: [183, 76], lunge: 0.35, noShadow: true, glow: 120, bar: 90 },
    meteorhound: { s: 68, form: 'hound57', x: 250, foot: 180, ground: true, hit: [248, 96, 104], top: 30, mouth: [198, 78], lunge: 0.4, noShadow: true, glow: 110, bar: 84 },
  });
  BOSS57._c = {};
  if (typeof MON_FORM !== 'undefined') MON_FORM.xiadragon = 'snakefull57';   // 蛟王：圖鑑也改成巨蛇的全身
})();
