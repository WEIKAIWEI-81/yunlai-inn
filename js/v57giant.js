// ============================================================
//  v57c：再六隻頭目的戰場巨像造型（只在戰鬥裡用，圖鑑照舊畫全身）
//  ・偃甲巨像：站著的木甲巨人（v58 起畫全身，看得到腳）
//  ・熔岩石魔：從岩漿裡撐起上半身，身上的裂縫流著岩漿
//  ・天劍遺鋒：一把插進地裡的巨劍，劍柄高出畫面，護手上一隻劍眼，身邊浮著一圈小劍
//  ・萬機天樞：站在圓台上的機關星盤，兩道星環繞著中間的機關眼
//  ・冥河擺渡人：撐著長篙站在船上、從河霧裡出來的巨大身影，船頭掛一盞魂燈
//  ・蝕歲龍：暗紫黑的龍纏在背景那座大沙漏上，角是兩根時針，鬃毛是金砂，尾巴散成砂
//  （載入順序：放在 v57beast.js 後面）
// ============================================================
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof BOSS57 === 'undefined' || !BOSS57.kit) return;
  const { qb, posed, tube, cutBelow, onQ } = BOSS57.kit;
  const D2R = Math.PI / 180;
  const poseOf = (pose, f) => { const W = pose === 'wind', A = pose === 'atk', H = pose === 'hurt'; return { W, A, H, br: !W && !A && !H && f ? 0.3 : 0, wf: f ? 1 : 0 }; };
  const quad = (P, a, b, c, d, L, ns) => { P.t(a[0], a[1], b[0], b[1], c[0], c[1], L, ns); P.t(a[0], a[1], c[0], c[1], d[0], d[1], L, ns); };
  // 斜橢圓上的一點
  const ringPt = (cx, cy, rx, ry, tl, a) => { const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry; return [cx + ex * Math.cos(tl) - ey * Math.sin(tl), cy + ex * Math.sin(tl) + ey * Math.cos(tl)]; };
  // 斜橢圓的一段弧；half：'back' 只畫上半圈（在身後）、'front' 只畫下半圈
  function arc(P, cx, cy, rx, ry, tl, a0, a1, th, L, half, ns) {
    const n = Math.max(10, Math.round(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.6));
    let px = null, py = null;
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, [x, y] = ringPt(cx, cy, rx, ry, tl, a);
      const ok = !half || (half === 'front') === (Math.sin(a) > 0);
      if (ok) { if (px !== null) P.l(px, py, x, y, L, th, ns); px = x; py = y; } else px = null;
    }
  }
  // 齒輪：外圈一排梯形的齒，裡面凹下去，幾根輻條
  function gear(P, cx, cy, r, n, L, Ld, ph) {
    for (let i = 0; i < n; i++) {
      const a = ph + i * Math.PI * 2 / n, w = Math.PI / n * 0.55;
      quad(P, [cx + Math.cos(a - w) * r * 0.92, cy + Math.sin(a - w) * r * 0.92], [cx + Math.cos(a - w * 0.6) * (r + 1.0), cy + Math.sin(a - w * 0.6) * (r + 1.0)], [cx + Math.cos(a + w * 0.6) * (r + 1.0), cy + Math.sin(a + w * 0.6) * (r + 1.0)], [cx + Math.cos(a + w) * r * 0.92, cy + Math.sin(a + w) * r * 0.92], L);
    }
    P.e(cx, cy, r, r, L).e(cx, cy, r * 0.64, r * 0.64, Ld);
    for (let i = 0; i < 5; i++) { const a = ph + i * Math.PI * 2 / 5; P.l(cx, cy, cx + Math.cos(a) * r * 0.66, cy + Math.sin(a) * r * 0.66, L, Math.max(0.5, r * 0.14)); }
    P.e(cx, cy, r * 0.24, r * 0.24, L);
  }
  // 半透明的霧帶（畫在戰場上，不畫進貼圖）：沿幾個斜橢圓慢慢轉，下半圈在身前、上半圈在身後
  let mistC = null;
  function mistFx(orbits, col, core, aBack, aFront) {
    return function (g, x, y, w, t, layer) {
      if (typeof document === 'undefined') return;
      if (!mistC) { mistC = document.createElement('canvas'); mistC.width = 320; mistC.height = 180; }
      const m = mistC.getContext('2d'), k = w / 24;
      m.clearRect(0, 0, 320, 180);
      for (const [cx, cy, rx, ry, tilt, sp, arcs, span, th] of orbits) {
        const ct = Math.cos(tilt), st = Math.sin(tilt);
        for (let a = 0; a < arcs; a++) {
          const a0 = t * sp + a * Math.PI * 2 / arcs + cx, n = 30;
          for (let i = 0; i <= n; i++) {
            const s2 = i / n, ang = a0 + span * s2;
            if ((layer === 'front') !== (Math.sin(ang) > 0)) continue;
            const ex = Math.cos(ang) * rx, ey = Math.sin(ang) * ry, u = cx + ex * ct - ey * st, v = cy + ex * st + ey * ct;
            const hh = Math.max(1, Math.round(th * Math.pow(Math.sin(Math.PI * s2), 0.8)));
            const px = Math.round((x + u * k) / 2) * 2, py = Math.round((y + v * k) / 2) * 2;
            m.fillStyle = col; m.fillRect(px - 2, py - hh * 2 + 2, 4, hh * 4 - 2);
            if (hh > 1) { m.fillStyle = core; m.fillRect(px - 2, py - hh + 2, 4, hh * 2 - 2); }
          }
        }
      }
      g.save(); g.globalAlpha = layer === 'front' ? aFront : aBack; g.drawImage(mistC, 0, 0); g.restore();
    };
  }

  // ====================================================================
  //  偃甲巨像：木甲巨人蹲在工坊裡，只露出上半身，兩個大拳頭撐在地上
  // ====================================================================
  function fist(P, cx, cy, w, h, L, Lk) {
    P.e(cx, cy, w / 2, h / 2, L).r(cx - w / 2, cy - h / 2 + 0.6, w, h - 1.2, L);
    for (let i = 1; i < 4; i++) P.l(cx - w / 2 + 0.4, cy - h / 2 + i * h / 4, cx - w * 0.02, cy - h / 2 + i * h / 4, 'r', 0.25, true);   // 握起來的指縫
    P.r(cx - w / 2 - 0.2, cy - h / 2 + 0.5, 1.1, h - 1.0, Lk);                                                                          // 指節上的銅護板
    P.e(cx + w * 0.14, cy - h / 2 + 0.5, w * 0.3, 0.7, 'h');                                                                            // 拇指
    P.d(cx + w * 0.24, cy + 0.1, 'c', 0.7, 0.7);                                                                                        // 手背的符文
  }
  // v58：改成站著的全身，看得到腿和腳，個子比原本小一號
  MON_DRAW.colossus57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const lx = A ? -0.7 : H ? 0.7 : 0;               // 上半身前傾、後仰
    const X = (x) => x + lx;
    // 背後兩根排氣管，蓄力時冒出白煙
    P.r(X(15.6), 1.6 + b, 1.2, 5.0, 'j').r(X(17.4), 2.6 + b, 1.0, 4.2, 'j');
    P.r(X(15.4), 1.2 + b, 1.6, 0.7, 'k').r(X(17.2), 2.2 + b, 1.4, 0.7, 'k');
    if (W) for (const [x, y, r] of [[16.4, -0.6, 1.0], [17.6, -2.0, 1.3], [18.8, 0.4, 0.9]]) P.e(X(x), y, r, r * 0.8, 'm', true);
    // 遠側的腿
    P.l(14.8, 15.6, 16.0, 18.6, 'b', 2.5).l(16.0, 18.6, 16.4, 21.8, 'b', 2.3);
    P.e(16.0, 18.6, 1.3, 1.2, 'j');
    P.r(14.4, 21.4, 4.2, 1.8, 'b'); P.e(14.6, 22.3, 1.0, 0.9, 'b'); P.r(14.2, 21.4, 1.0, 1.8, 'j');
    // 遠側的手臂：垂在身側
    const fs = [X(18.6), 7.4 + b], fe = [X(20.4), 11.4 + b * 0.5], ff = [X(20.2), 15.0];
    P.l(fs[0], fs[1], fe[0], fe[1], 'b', 2.3).l(fe[0], fe[1], ff[0], ff[1] - 0.8, 'b', 2.1);
    P.e(fe[0], fe[1], 1.3, 1.3, 'j');
    fist(P, ff[0], ff[1], 3.6, 3.0, 'b', 'j');
    // 腰胯與近側的腿
    quad(P, [8.8, 14.0], [16.6, 14.0], [16.0, 16.8], [9.4, 16.8], 'a');
    P.r(8.6, 13.8, 8.2, 1.0, 'k'); for (let x = 9.4; x < 16.6; x += 1.6) P.d(x, 14.1, 't', 0.4, 0.4);
    P.l(10.4, 15.8, 9.4, 18.8, 'a', 2.8).l(9.4, 18.8, 8.8, 21.8, 'a', 2.6);
    P.l(10.6, 16.6, 10.2, 18.0, 'b', 0.25, true);
    P.e(9.4, 18.8, 1.5, 1.3, 'k').d(9.0, 18.5, 't', 0.5, 0.5);
    P.r(6.2, 21.6, 4.8, 1.8, 'a'); P.e(6.4, 22.5, 1.1, 0.9, 'a'); P.r(6.0, 21.6, 1.2, 1.8, 'k');
    P.l(6.4, 23.3, 11.0, 23.3, 'r', 0.3, true);
    if (H) P.l(8.4, 19.6, 9.6, 21.0, 'r', 0.3, true);
    // 胸膛：寬肩窄腰的木甲
    quad(P, [X(5.8), 6.6 + b], [X(19.2), 6.2 + b], [16.8, 14.4], [8.6, 14.4], 'a');
    P.e(X(12.4), 7.4 + b, 6.8, 2.4, 'a');
    for (const x of [10.0, 12.4, 14.8]) P.l(X(x), 8.6 + b, x + (x - 12.4) * 0.12, 13.8, 'b', 0.25, true);
    if (H) P.l(X(14.6), 9.6 + b, X(16.0), 12.0 + b, 'r', 0.35, true).l(X(16.0), 12.0 + b, X(15.2), 13.8, 'r', 0.3, true);
    for (const [y, x0, x1] of [[8.8, 6.4, 18.6], [12.4, 7.8, 17.2]]) { P.r(X(x0), y + b, x1 - x0, 0.9, 'k'); for (let x = x0 + 0.8; x < x1; x += 1.6) P.d(X(x), y + 0.25 + b, 't', 0.4, 0.4); }
    // 胸口的機關核心
    const cx = X(12.2), cy = 10.6 + b;
    gear(P, cx, cy, 1.9, 10, 'k', 'j', f ? 0.3 : 0);
    P.e(cx, cy, 1.3, 1.3, 'c', true).e(cx, cy, W ? 0.9 : 0.6, W ? 0.9 : 0.6, 'q', true);
    P.l(cx, cy + 2.2, cx, 13.8, 'c', 0.3, true).l(cx - 2.2, cy, X(8.0), cy + 0.4, 'c', 0.3, true).l(cx + 2.2, cy, X(16.6), cy - 0.3, 'c', 0.3, true);
    // 遠側的肩甲、頸窩
    P.e(X(18.8), 6.8 + b, 2.8, 2.2, 'k'); P.l(X(16.6), 5.9 + b, X(20.8), 6.4 + b, 'j', 0.3, true);
    const hx = X(H ? 11.8 : A ? 10.0 : 11.0), hy = (H ? 3.0 : A ? 4.2 : 3.6) + b;
    P.e(hx + 1.0, 6.6 + b, 2.8, 1.2, 'r');
    // 頭：方正的木甲頭盔，一道橫的眼縫發著光，頭頂的銅冠往後翹
    P.t(hx - 1.3, hy - 1.9, hx + 1.7, hy - 2.2, hx + 3.2, hy - 4.4, 'k');
    P.e(hx, hy, 2.5, 2.3, 'a').r(hx - 2.5, hy - 0.2, 5.0, 2.6, 'a');
    P.r(hx - 2.5, hy - 0.7, 3.2, 3.0, 'h');
    P.l(hx - 0.6, hy - 2.1, hx + 2.6, hy - 3.8, 'j', 0.3, true);
    P.l(hx - 2.4, hy - 0.2, hx + 0.4, hy - 0.4, 'r', 0.85, true);
    if (H) P.l(hx - 2.0, hy - 0.2, hx - 1.3, hy - 0.2, 'c', 0.4, true);
    else { P.l(hx - 2.2, hy - 0.2, hx + 0.2, hy - 0.4, 'c', 0.42, true); const es = W || A ? 0.95 : 0.65; P.d(hx - 1.9, hy - 0.6, 'e', es, 0.55).d(hx - 0.6, hy - 0.65, 'e', es, 0.55); }
    for (let i = 0; i < 3; i++) P.l(hx - 2.0 + i * 0.85, hy + 1.1, hx - 2.0 + i * 0.85, hy + 2.1, 'b', 0.25, true);
    P.e(hx + 1.6, hy + 0.4, 0.85, 0.85, 'k').d(hx + 1.4, hy + 0.2, 'c', 0.45, 0.45);
    // 近側的手臂：蓄力時舉過頭，出手時一拳往前打出去
    const ns0 = [X(6.4), 7.8 + b];
    let ne, nf, fw = 4.4, fh = 3.6;
    if (W) { ne = [3.2, 3.4]; nf = [5.0, -1.2]; }
    else if (A) { ne = [1.6, 9.6]; nf = [-3.0, 11.6]; fw = 5.2; fh = 4.2; }
    else if (H) { ne = [5.2, 11.8]; nf = [5.6, 15.2]; }
    else { ne = [4.2, 11.6 + b * 0.5]; nf = [3.8, 15.2]; }
    P.l(ns0[0], ns0[1], ne[0], ne[1], 'a', 2.5).l(ne[0], ne[1], nf[0], nf[1], 'a', 2.3);
    const band = (t) => { const x = ne[0] + (nf[0] - ne[0]) * t, y = ne[1] + (nf[1] - ne[1]) * t, dx = nf[0] - ne[0], dy = nf[1] - ne[1], m = Math.hypot(dx, dy) || 1; P.l(x + dy / m * 1.3, y - dx / m * 1.3, x - dy / m * 1.3, y + dx / m * 1.3, 'k', 0.6); };
    band(0.35); band(0.72);
    if (W) P.l(ne[0], ne[1], nf[0], nf[1], 'c', 0.3, true);
    P.e(ne[0], ne[1], 1.4, 1.4, 'k').d(ne[0] - 0.4, ne[1] - 0.4, 't', 0.45, 0.45);
    P.e(ns0[0], ns0[1], 3.0, 2.4, 'k'); P.l(X(4.0), 7.2 + b, X(8.8), 6.5 + b, 'j', 0.3, true); P.d(X(5.2), 8.3 + b, 't', 0.4, 0.4).d(X(7.8), 8.0 + b, 't', 0.4, 0.4);
    fist(P, nf[0], nf[1], fw, fh, 'a', 'k');
    if (A) for (const [y, l] of [[10.4, 3.4], [11.8, 4.4], [13.2, 3.0]]) P.l(nf[0] + 3.4, y, nf[0] + 3.4 + l, y, 'm', 0.3, true);
    // 腳邊的灰塵
    for (const [x, y] of [[5.4, 23.0], [18.8, 22.8]]) P.e(x, y, 1.0, 0.4, 'm', true);
  });

  // ====================================================================
  //  熔岩石魔：從岩漿裡撐起上半身，背上一排黑曜石尖刺，裂縫裡流著岩漿
  // ====================================================================
  MON_DRAW.lava57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const hx = H ? 12.4 : A ? 9.8 : 11.0, hy = (W ? 4.8 : A ? 7.4 : H ? 5.6 : 6.2) + b;
    // 遠側的手臂：撐在岩漿裡
    P.l(18.8, 9.6 + b, 22.0, 14.6, 'a', 3.0).l(22.0, 14.6, 22.4, 21.0, 'a', 2.8);
    P.e(22.0, 14.6, 1.9, 1.8, 'k');
    // 背上、肩上的黑曜石尖刺
    for (const [x, y, h, a] of [[7.4, 7.6, 2.6, -0.6], [15.0, 6.8, 3.4, -0.1], [17.6, 7.2, 4.2, 0.2], [20.0, 8.6, 3.2, 0.5]]) { const dx = Math.sin(a) * h, dy = -Math.cos(a) * h; P.t(x - 1.1, y + 0.8 + b, x + 1.1, y + 0.6 + b, x + dx, y + dy + b, 'b'); P.l(x, y + 0.4 + b, x + dx * 0.7, y + dy * 0.7 + b, 'n', 0.25, true); }
    // 身體：直起來的岩石胸膛，兩肩聳起
    P.e(14.0, 14.8 + b, 7.6, 7.4, 'a');
    P.e(8.6, 9.4 + b, 3.6, 2.8, 'k').e(18.6, 9.0 + b, 3.4, 2.7, 'k');
    for (const [x, y, rx, ry] of [[11.6, 12.2, 2.2, 1.3], [17.4, 14.2, 2.0, 1.6], [9.8, 17.6, 1.8, 1.1], [15.2, 18.8, 2.4, 1.0], [19.6, 18.0, 1.3, 1.0]]) P.e(x, y + b, rx, ry, 'k');
    P.e(7.8, 8.6 + b, 1.6, 0.8, 'h').e(18.0, 8.2 + b, 1.4, 0.7, 'h');
    // 胸口的熔核
    const gl = W ? 2.0 : 1.4;
    P.e(13.2, 14.4 + b, gl + 0.8, gl + 0.6, 'r', true).e(13.2, 14.4 + b, gl, gl * 0.85, 'c', true).e(13.2, 14.4 + b, gl * 0.5, gl * 0.45, 'q', true);
    // 岩漿裂縫：從熔核往外爬
    for (const [x0, y0, x1, y1, x2, y2] of [[13.2, 14.4, 15.8, 11.8, 18.4, 12.0], [13.2, 14.4, 14.6, 17.4, 17.6, 19.4], [13.2, 14.4, 10.6, 16.4, 8.6, 19.6], [15.8, 11.8, 16.2, 9.6, 15.6, 8.2], [18.4, 12.0, 20.2, 14.4, 20.6, 17.6], [10.6, 16.4, 8.4, 13.6, 8.0, 11.4]]) {
      P.l(x0, y0 + b, x1, y1 + b, 'c', 0.45, true).l(x1, y1 + b, x2, y2 + b, 'c', 0.35, true); P.d(x1 - 0.25, y1 - 0.25 + b, 'q', 0.5, 0.5);
    }
    if (H) for (const [x, y, r] of [[5.0, 3.4, 0.8], [8.6, 1.6, 0.6], [18.0, 2.0, 0.7]]) P.e(x, y, r, r * 0.8, 'k').d(x + r, y + 0.6, 'm', 0.4, 0.4);
    // 頭：低低地壓在兩肩之間，厚重的眉骨、兩道發亮的眼縫，嘴裡透出岩漿
    P.e(hx, hy, 3.0, 2.6, 'k');
    P.e(hx - 1.4, hy + 1.2, 2.0, 1.4, 'k');
    P.t(hx - 3.4, hy - 1.0, hx + 2.0, hy - 2.6, hx + 1.8, hy - 0.5, 'a');
    P.t(hx + 0.4, hy - 2.0, hx + 2.4, hy - 1.6, hx + 2.8, hy - 4.0, 'b');
    if (H) P.l(hx - 2.4, hy - 0.3, hx - 0.6, hy - 0.1, 'r', 0.45, true);
    else { P.t(hx - 2.8, hy - 0.6, hx - 0.6, hy - 1.0, hx - 0.9, hy + 0.1, 'e', true); P.d(hx - 1.8, hy - 0.7, 'q', 0.55, 0.45); }
    const mo = W ? 1.3 : A ? 1.0 : 0.45;
    P.e(hx - 1.8, hy + 1.6, 1.5, mo, 'r', true).e(hx - 1.8, hy + 1.6, 1.1, Math.max(0.22, mo - 0.32), 'c', true);
    if (W || A) P.t(hx - 2.9, hy + 1.6 - mo, hx - 2.3, hy + 1.6 - mo, hx - 2.6, hy + 1.9, 'h').t(hx - 1.4, hy + 1.6 - mo, hx - 0.8, hy + 1.6 - mo, hx - 1.1, hy + 1.9, 'h');
    P.l(hx - 1.5, hy + 1.8 + mo, hx - 1.6, hy + 3.3 + mo, 'l', 0.35, true);
    // 近側的手臂：一串岩塊；蓄力時舉起拳頭，出手時往前砸進岩漿
    let ne, nf, fr = 2.5;
    if (W) { ne = [3.4, 5.6]; nf = [4.6, 0.6]; }
    else if (A) { ne = [2.4, 11.8]; nf = [-2.4, 16.6]; fr = 3.0; }
    else if (H) { ne = [4.8, 13.6]; nf = [3.8, 19.0]; }
    else { ne = [4.0, 13.4 + b * 0.5]; nf = [2.6, 19.0]; }
    const ns0 = [8.4, 10.0 + b];
    for (let i = 0; i <= 3; i++) { const t = i / 3; P.e(ns0[0] + (ne[0] - ns0[0]) * t, ns0[1] + (ne[1] - ns0[1]) * t, 2.0 - t * 0.2, 1.8 - t * 0.2, i % 2 ? 'k' : 'a'); }
    for (let i = 0; i <= 3; i++) { const t = i / 3; P.e(ne[0] + (nf[0] - ne[0]) * t, ne[1] + (nf[1] - ne[1]) * t, 1.8 + t * 0.3, 1.6 + t * 0.3, i % 2 ? 'a' : 'k'); }
    for (const [A0, A1] of [[ns0, ne], [ne, nf]]) for (const t of [1 / 6, 0.5, 5 / 6]) P.d(A0[0] + (A1[0] - A0[0]) * t - 0.3, A0[1] + (A1[1] - A0[1]) * t - 0.3, 'c', 0.6, 0.6);   // 岩塊之間的岩漿縫
    P.e(nf[0], nf[1], fr, fr * 0.9, 'a').e(nf[0] - fr * 0.5, nf[1] - fr * 0.3, fr * 0.6, fr * 0.55, 'k').e(nf[0] + fr * 0.4, nf[1] + fr * 0.35, fr * 0.55, fr * 0.5, 'k');
    P.l(nf[0] - fr * 0.2, nf[1] - fr * 0.6, nf[0] + fr * 0.1, nf[1] + fr * 0.5, 'c', 0.3, true);
    if (W) P.l(nf[0] + 0.6, nf[1] + fr * 0.8, nf[0] + 0.7, nf[1] + fr * 0.8 + 2.4, 'l', 0.35, true).l(nf[0] - 1.0, nf[1] + fr * 0.7, nf[0] - 1.0, nf[1] + fr * 0.7 + 1.4, 'l', 0.3, true);
    if (A) for (const [dx, dy, s2] of [[-2.6, 0.6, 1], [-1.2, 2.4, 1], [2.2, 1.8, -1], [-3.4, 2.2, 1]]) P.t(nf[0] + dx, nf[1] + dy, nf[0] + dx + 0.5 * s2, nf[1] + dy + 0.4, nf[0] + dx - 0.8 * s2, nf[1] + dy - 1.6, 'l', true).d(nf[0] + dx - 0.8 * s2, nf[1] + dy - 1.9, 'q', 0.4, 0.4);
    // 岩漿面：身體在這條線以下沉進背景的岩漿裡
    const lw = f ? 0.4 : 0;
    cutBelow(P, 20.6);
    P.e(14.0, 20.6, 6.6 + lw, 0.5, 'm', true).e(22.2, 20.6, 1.8, 0.45, 'm', true).e(2.8, 20.6, 2.0, 0.4, 'm', true);
    P.l(9.6, 20.6, 18.4, 20.6, 'q', 0.3, true);
    for (const [x, y] of [[5.0, 19.8], [20.6, 19.6], [24.0, 20.0], [10.6, 20.0]]) P.d(x + lw * 0.5, y - lw, 'm', 0.5, 0.5);
  });

  // ====================================================================
  //  天劍遺鋒：一把插進地裡的巨劍，劍柄伸出畫面，護手正中一隻劍眼，身邊浮著一圈小劍
  // ====================================================================
  function mini(P, cx, cy, a, len) {
    const dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, h = len / 2, wd = 0.45;
    const tip = [cx + dx * h, cy + dy * h], g0 = [cx - dx * (h - 1.6), cy - dy * (h - 1.6)], t1 = [tip[0] - dx * 1.0, tip[1] - dy * 1.0];
    quad(P, [g0[0] + px * wd, g0[1] + py * wd], [t1[0] + px * wd, t1[1] + py * wd], [t1[0] - px * wd, t1[1] - py * wd], [g0[0] - px * wd, g0[1] - py * wd], 'a');
    P.t(t1[0] + px * wd, t1[1] + py * wd, t1[0] - px * wd, t1[1] - py * wd, tip[0], tip[1], 'a');
    P.l(g0[0], g0[1], t1[0], t1[1], 'w', 0.2, true);
    P.l(g0[0] + px * 1.2, g0[1] + py * 1.2, g0[0] - px * 1.2, g0[1] - py * 1.2, 'k', 0.55);
    P.l(g0[0], g0[1], cx - dx * h, cy - dy * h, 'r', 0.5);
    P.d(cx - dx * h - 0.25, cy - dy * h - 0.25, 'k', 0.5, 0.5);
  }
  MON_DRAW.blade57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const ang = A ? -0.17 : H ? 0.12 : W ? 0 : 0.05;
    const B = [14.6, 23.0], ca = Math.cos(ang), sa = Math.sin(ang);
    const S = (d, h) => [B[0] + d * ca + h * sa, B[1] + d * sa - h * ca];
    // 浮在身邊的小劍：平時劍尖朝下，蓄力時朝上，出手時一起指向前面
    const sw = W ? [[3.6, 3.0], [1.8, 9.6], [4.4, 16.2], [24.0, 2.6], [25.0, 9.2], [23.4, 15.8]]
      : A ? [[2.0, 5.0], [-0.6, 11.2], [2.6, 17.0], [21.6, 4.2], [23.0, 10.6], [21.0, 16.6]]
      : H ? [[4.2, 5.6], [1.6, 12.6], [5.4, 18.0], [23.6, 6.4], [24.6, 13.2], [21.6, 18.4]]
      : [[4.0, 4.6 + b], [2.0, 11.2 - b], [4.8, 17.6 + b], [23.4, 4.0 - b], [24.4, 10.6 + b], [22.2, 17.0 - b]];
    const sAng = (i) => (W ? -90 : A ? 180 + (i % 3 - 1) * 8 : H ? 70 + i * 23 : 90) * D2R;
    sw.forEach(([x, y], i) => { if (i >= 3) mini(P, x, y, sAng(i), 5.6); });
    // 劍柄：往上伸出畫面，纏著暗色的布條
    quad(P, S(-1.1, 23.4), S(1.1, 23.4), S(1.1, 33), S(-1.1, 33), 'r');
    for (let h = 24.2; h < 33; h += 1.3) { const a1 = S(-1.1, h), a2 = S(1.1, h + 0.9); P.l(a1[0], a1[1], a2[0], a2[1], 'b', 0.3, true); }
    // 劍身：左半亮、右半暗，中間一道劍脊
    const BW = 2.4;
    quad(P, S(-BW, -1), S(0, -1), S(0, 21.2), S(-BW, 21.2), 'a');
    quad(P, S(0, -1), S(BW, -1), S(BW, 21.2), S(0, 21.2), 'y');
    { const r0 = S(0, 0), r1 = S(0, 21); P.l(r0[0], r0[1], r1[0], r1[1], 'w', 0.3, true); }
    { const g0 = S(-1.0, 2.4), g1 = S(-1.0, 19.6); P.l(g0[0], g0[1], g1[0], g1[1], 'b', 0.5, true); }
    for (let h = 3.4; h < 19.6; h += 2.2) { const p = S(-1.0, h); P.d(p[0] - 0.25, p[1] - 0.3, W ? 'q' : 'c', 0.5, 0.6); }
    // 刃口的缺口
    for (const [d, h, s] of [[-BW, 7.6, 1], [BW, 12.4, -1], [-BW, 15.8, 1]]) { const a = S(d - s * 0.1, h - 0.7), c = S(d - s * 0.1, h + 0.7), m = S(d + s * 0.8, h); P.t(a[0], a[1], c[0], c[1], m[0], m[1], '.'); }
    if (H) for (const [d0, h0, d1, h1] of [[-2.0, 9.2, 0.4, 10.6], [0.4, 10.6, -0.6, 12.0], [-0.6, 12.0, 1.8, 13.4]]) { const a = S(d0, h0), c = S(d1, h1); P.l(a[0], a[1], c[0], c[1], 'r', 0.35, true); }
    // 劍氣：蓄力時沿著劍身往上竄
    if (W) for (const sg of [-1, 1]) for (const [h0, h1] of [[1.0, 5.0], [7.0, 12.0], [14.0, 19.0]]) { const a = S(sg * 3.4, h0), c = S(sg * 3.0, h1); P.l(a[0], a[1], c[0], c[1], 'v', 0.3, true); }
    // 護手：兩邊像雲一樣往下垂
    quad(P, S(-3.2, 21.0), S(3.2, 21.0), S(3.0, 23.6), S(-3.0, 23.6), 'k');
    for (const sg of [-1, 1]) {
      P.t(...S(sg * 3.2, 21.0), ...S(sg * 3.0, 23.4), ...S(sg * 7.0, 19.6), 'k');
      const tp = S(sg * 6.6, 20.2); P.e(tp[0], tp[1], 0.8, 0.8, 'k');
      const a = S(sg * 3.2, 22.6), c = S(sg * 6.2, 20.4); P.l(a[0], a[1], c[0], c[1], 'j', 0.25, true);
    }
    // 劍眼
    const E = S(0, 22.3);
    P.e(E[0], E[1], 1.8, 1.4, 'j');
    if (H) P.l(E[0] - 1.2, E[1], E[0] + 1.2, E[1] + 0.1, 'r', 0.4, true);
    else { P.e(E[0], E[1], 1.4, W || A ? 1.0 : 0.8, 'c', true); P.l(E[0], E[1] - 0.8, E[0], E[1] + 0.8, 'r', 0.4, true); P.d(E[0] - 0.7, E[1] - 0.5, 'e', 0.5, 0.4); }
    // 從護手兩端垂下來的劍穗
    for (const sg of [-1, 1]) {
      const p = S(sg * 6.8, 19.8), s2 = (f ? 0.8 : 0) + (W ? -1.2 : 0) + (A ? 1.6 : 0);
      tube(P, p[0], p[1], p[0] + 1.6 + s2, p[1] + 3.6, p[0] + 0.6 + s2 * 1.4, p[1] + 7.6, 0.35, 0.3, 't', 12);
      P.e(p[0] + 0.6 + s2 * 1.4, p[1] + 7.9, 0.45, 0.7, 'p');
    }
    sw.forEach(([x, y], i) => { if (i < 3) mini(P, x, y, sAng(i), 5.6); });
    // 地面：劍插進去的地方翻起一圈碎石
    cutBelow(P, 22.6);
    for (const [x, rx, L] of [[9.4, 1.4, 'n'], [11.6, 1.1, 'm'], [13.2, 1.6, 'm'], [16.4, 1.4, 'n'], [18.2, 1.2, 'm'], [20.2, 0.9, 'n']]) P.e(x, 22.4, rx, 0.75, L);
    cutBelow(P, 23.2);
  });

  // ====================================================================
  //  萬機天樞：巨大的機關星盤。三道星環繞著中間的機關眼，後面兩個大齒輪，底下一根中樞柱
  // ====================================================================
  // v58：拿掉身後的齒輪（背景已經滿是齒輪），只留兩道星環；站在地上的圓台上
  MON_DRAW.orrery57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const C = [12.4, 9.4 + b];
    const R = W ? [[10.2, 2.4, -0.04], [7.6, 1.7, 1.42]]
      : A ? [[10.2, 2.8, -0.4], [7.6, 1.9, 1.02]]
      : H ? [[9.8, 2.4, -0.1], [7.4, 1.8, 1.5]]
      : [[10.2, 2.6, -0.22], [7.6, 1.8, 1.24]];
    const RL = ['k', 'm'], off = (i) => (H && i === 0 ? [0.8, 0.8] : [0, 0]);
    const ticks = (i, half) => {
      const [rx, ry, tl] = R[i], o = off(i);
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 8;
        if ((half === 'front') !== (Math.sin(a) > 0)) continue;
        const [x, y] = ringPt(C[0] + o[0], C[1] + o[1], rx, ry, tl, a);
        if (k % 4) P.d(x - 0.2, y - 0.2, 'h', 0.4, 0.4); else P.e(x, y, 0.5, 0.5, 'h');
      }
      // 環上跑著一顆星
      const a = (f ? 0.5 : 0) + (i ? 2.2 : 0.4) + (W ? 1.2 : 0);
      if ((half === 'front') === (Math.sin(a) > 0)) { const [x, y] = ringPt(C[0] + o[0], C[1] + o[1], rx, ry, tl, a); P.e(x, y, 0.95, 0.95, 'c', true).e(x, y, 0.45, 0.45, 'q', true); }
    };
    R.forEach(([rx, ry, tl], i) => { const o = off(i); arc(P, C[0] + o[0], C[1] + o[1], rx, ry, tl, 0, Math.PI * 2, 0.85, RL[i], 'back'); ticks(i, 'back'); });
    // 底座與中樞柱
    quad(P, [8.0, 21.0], [16.8, 21.0], [18.2, 23.4], [6.6, 23.4], 'b');
    P.r(6.6, 22.6, 11.6, 0.8, 'k').r(8.0, 20.6, 8.8, 0.7, 'k');
    for (const x of [9.0, 12.4, 15.8]) P.d(x - 0.3, 21.8, 'c', 0.6, 0.5);
    P.r(10.9, 13.8 + b, 3.0, 7.0 - b, 'b').r(11.7, 13.8 + b, 0.8, 7.0 - b, 'm');
    for (const y of [16.0, 18.6]) P.r(10.5, y + b * 0.5, 3.8, 0.7, 'k');
    P.l(12.4, 15.0 + b, 12.4, 20.4, 'c', 0.3, true);
    // 三根托住星球的弧形支架
    for (const [x0, cx0, x1] of [[10.6, 7.4, 8.6], [14.2, 17.4, 16.2]]) { const y0 = 15.0 + b; for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1) / 6; P.l(qb(x0, cx0, x1, t0), qb(y0, y0 - 1.6, C[1] + 2.6, t0), qb(x0, cx0, x1, t1), qb(y0, y0 - 1.6, C[1] + 2.6, t1), 'k', 0.6); } }
    // 頂上的尖塔與星
    P.t(11.7, 5.4 + b, 13.1, 5.4 + b, 12.4, 1.8 + b, 'k');
    const st = W ? 1.5 : 1.0;
    P.t(12.4 - st, 1.2 + b, 12.4 + st, 1.2 + b, 12.4, 1.2 + b - st * 0.35, 'q', true).t(12.4 - st * 0.35, 1.2 + b, 12.4 + st * 0.35, 1.2 + b, 12.4, 1.2 + b - st * 1.4, 'q', true).t(12.4 - st * 0.35, 1.2 + b, 12.4 + st * 0.35, 1.2 + b, 12.4, 1.2 + b + st, 'q', true);
    // 核心的球
    P.e(C[0], C[1], 4.6, 4.6, 'a');
    arc(P, C[0], C[1], 4.4, 1.4, 0, 0, Math.PI, 0.3, 'h', null, true);
    arc(P, C[0], C[1] - 2.3, 3.8, 1.0, 0, 0, Math.PI, 0.3, 'h', null, true);
    arc(P, C[0], C[1] + 2.5, 3.7, 0.9, 0, 0, Math.PI, 0.3, 'h', null, true);
    P.e(C[0] - 2.0, C[1] - 2.5, 1.1, 0.7, 'k');
    if (H) P.l(C[0] + 1.4, C[1] - 3.2, C[0] + 2.7, C[1] - 0.7, 'r', 0.35, true).l(C[0] + 2.7, C[1] - 0.7, C[0] + 1.8, C[1] + 1.4, 'r', 0.3, true);
    // 機關眼：銅框、六片光圈葉片，中間透出青光
    const ex = C[0] - 1.2, ey = C[1] + 0.2, ap = H ? 0.25 : A ? 1.8 : W ? 1.6 : 1.05;
    P.e(ex, ey, 2.6, 2.6, 'k');
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; P.d(ex + Math.cos(a) * 2.25 - 0.2, ey + Math.sin(a) * 2.25 - 0.2, 'h', 0.4, 0.4); }
    P.e(ex, ey, 2.0, 2.0, 'r', true);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + (f ? 0.12 : 0), a2 = a + Math.PI / 3; P.t(ex + Math.cos(a) * 2.0, ey + Math.sin(a) * 2.0, ex + Math.cos(a2) * 2.0, ey + Math.sin(a2) * 2.0, ex + Math.cos(a + 0.6) * (ap + 0.05), ey + Math.sin(a + 0.6) * (ap + 0.05), 'g', true); }
    if (ap > 0.3) { P.e(ex, ey, ap, ap, 'c', true).e(ex, ey, ap * 0.5, ap * 0.5, 'q', true); P.d(ex - ap * 0.45, ey - ap * 0.55, 'e', 0.5, 0.5); }
    if (A) for (const a of [-0.3, -0.1, 0.1, 0.3]) P.l(ex - 2.8, ey + a * 2, ex - 2.8 - Math.cos(a) * 3.6, ey + Math.sin(a) * 3.6, 'q', 0.35, true);
    R.forEach(([rx, ry, tl], i) => { const o = off(i); arc(P, C[0] + o[0], C[1] + o[1], rx, ry, tl, 0, Math.PI * 2, 0.85, RL[i], 'front'); ticks(i, 'front'); });
  });

  // ====================================================================
  //  冥河擺渡人：撐著長篙站在船上，從河霧裡出來的巨大身影。船頭掛一盞魂燈
  // ====================================================================
  MON_DRAW.ferry57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    const lean = A ? -1.0 : H ? 0.8 : 0;
    const hx = 12.0 + lean, hy = (H ? 1.4 : A ? 2.8 : 2.0) + b;
    const hand = A ? [7.6, 9.4] : W ? [9.8, 10.2] : [9.4 + lean, 9.8 + b];
    const pa = (A ? 150 : 114) * D2R, pdx = Math.cos(pa), pdy = Math.sin(pa);
    const top = [hand[0] - pdx * 22, hand[1] - pdy * 22], bot = [hand[0] + pdx * (A ? 13 : 16), hand[1] + pdy * (A ? 13 : 16)];
    // 斗篷：上窄下寬，下襬被船舷擋住；後面幾條破布被風吹起來
    for (let i = 0; i < 4; i++) { const y = 8.6 + i * 2.6, s2 = (f + i) % 2 ? 0.8 : 0; P.t(16.6 + i * 0.7, y, 17.4 + i * 0.7, y + 1.8, 21.6 + i * 0.4 + s2, y + 1.4 - s2 * 0.6, 'h'); }
    quad(P, [9.2 + lean, 4.6 + b], [16.6 + lean * 0.5, 4.2 + b], [20.0, 19.0], [6.4, 19.0], 'h');
    for (const [x0, x1] of [[11.0, 9.4], [13.4, 13.0], [15.6, 17.4]]) P.l(x0 + lean * 0.5, 6.4 + b, x1, 18.6, 'v', 0.35, true);
    P.l(16.6 + lean * 0.5, 4.4 + b, 20.0, 18.8, 'v', 0.3, true);
    P.e(13.0 + lean * 0.6, 5.4 + b, 4.6, 1.9, 'h'); P.l(8.6 + lean * 0.6, 6.2 + b, 17.4 + lean * 0.6, 6.0 + b, 'v', 0.3, true);
    // 蓄力時另一隻手舉起一團魂火
    if (W) { tube(P, 16.0 + lean, 5.6, 18.4, 4.0, 18.8, 1.6, 1.3, 1.7, 'h', 12); P.e(18.8, 1.4, 0.8, 0.7, 'g'); P.flame(18.8, 0.8, 3.0, 5.2, 'q', 'e', f); }
    // 兜帽：帽尖往後垂，裡面一片漆黑，只有兩點綠光
    P.t(hx - 0.6, hy - 2.4, hx + 2.4, hy - 2.0, hx + 3.8, hy - 5.2, 'h');
    P.e(hx + 0.4, hy + 0.4, 3.1, 3.3, 'h');
    P.e(hx - 0.6, hy + 0.9, 2.0, 2.4, 't');
    P.l(hx - 2.4, hy - 1.0, hx - 2.2, hy + 3.0, 'v', 0.35, true);
    if (H) P.l(hx - 1.8, hy + 0.6, hx - 1.0, hy + 0.8, 'b', 0.3, true).l(hx - 0.4, hy + 0.6, hx + 0.4, hy + 0.8, 'b', 0.3, true);
    else { const es = W || A ? 0.75 : 0.55; P.d(hx - 1.7, hy + 0.3, 'e', es, es).d(hx - 0.2, hy + 0.3, 'e', es, es); }
    // 長篙：一頭伸出畫面上方，一頭插進河裡；出手時從水裡掃出來，篙尖是一把骨鉤
    P.l(top[0], top[1], bot[0], bot[1], 'p', 0.75);
    if (A) { tube(P, bot[0], bot[1], bot[0] - 2.4, bot[1] + 0.6, bot[0] - 2.0, bot[1] - 1.6, 0.5, 0.2, 'g', 10); for (const [x, y] of [[bot[0] - 0.6, bot[1] + 1.6], [bot[0] + 1.4, bot[1] + 2.4]]) P.d(x, y, 'w', 0.4, 0.5); }
    // 袖子和白骨的手
    tube(P, 10.0 + lean, 5.8 + b, 8.4 + lean * 0.5, 7.4, hand[0] + 0.4, hand[1] - 0.6, 1.3, 1.9, 'h', 14);
    P.e(hand[0] + 0.6, hand[1] - 0.7, 1.7, 0.9, 'v');
    P.e(hand[0], hand[1], 0.85, 0.75, 'g');
    for (const i of [-1, 0, 1]) { const c = [hand[0] + pdx * i * 0.45, hand[1] + pdy * i * 0.45]; P.l(c[0] + pdy * 0.6, c[1] - pdx * 0.6, c[0] - pdy * 0.6, c[1] + pdx * 0.6, 'g', 0.3); }
    // 船：船頭往上翹，掛著一盞魂燈
    quad(P, [3.0, 18.2], [26.0, 17.6], [26.0, 23.0], [4.4, 23.0], 'k');
    P.l(3.0, 18.2, 26.0, 17.6, 'n', 0.8);
    for (const y of [19.8, 21.2]) P.l(4.0, y, 26.0, y - 0.4, 'n', 0.25, true);
    tube(P, 4.4, 19.6, 1.2, 18.2, 0.8, 14.2, 1.2, 0.6, 'k', 14);
    P.e(0.8, 13.8, 0.7, 0.7, 'n');
    const ls = (f ? 0.5 : -0.3) + (A ? -0.6 : 0);
    P.l(0.6, 13.6, -0.8, 12.8, 'n', 0.4).l(-0.8, 12.8, -1.0 + ls, 15.0, 'm', 0.2, true);
    P.r(-1.9 + ls, 15.0, 1.8, 2.4, 'm');
    P.e(-1.0 + ls, 16.2, 0.6, 0.85, W ? 'q' : 'e', true);
    P.r(-2.1 + ls, 14.8, 2.2, 0.4, 'n').r(-2.1 + ls, 17.3, 2.2, 0.4, 'n');
    // 河面
    cutBelow(P, 21.8);
    for (let x = -1, i = 0; x <= 26; x += 2.4, i++) P.e(x, 21.8, 1.5 + (i % 3) * 0.3, 0.7 + (i % 2) * 0.3, 'w');
    cutBelow(P, 22.4);
  });

  // ====================================================================
  //  蝕歲龍：一條龍纏著碎裂的巨大沙漏。角是兩根時針，鬃毛是一頁頁日曆，嘴裡流出舊日的砂
  // ====================================================================
  // v58：重畫。暗紫黑的龍身、金色的砂鬃與背鰭，纏在背景那座大沙漏上（沙漏在背景裡，位置見 HG58）
  //       角是兩根時針，尾巴尖正一點一點散成砂
  function erodeHead(P, ox, oy, s, tl, jaw, o = {}) {
    const c = Math.cos(tl), sn = Math.sin(tl);
    const T = (x, y) => [ox + (x * c - y * sn) * s, oy + (x * sn + y * c) * s];
    const ja = -jaw * 0.7, jc = Math.cos(ja), js = Math.sin(ja), hjx = 0.3, hjy = 0.5;
    const J = (x, y) => { const dx = x - hjx, dy = y - hjy; return T(hjx + dx * jc - dy * js, hjy + dx * js + dy * jc); };
    const tri = (M, a, b2, d, L, ns) => { const A = M(...a), B = M(...b2), C = M(...d); P.t(A[0], A[1], B[0], B[1], C[0], C[1], L, ns); };
    const ln = (M, a, b2, L, w, ns) => { const A = M(...a), B = M(...b2); P.l(A[0], A[1], B[0], B[1], L, w * s, ns); };
    const el = (M, a, rx, ry, L, ns) => { const A = M(...a); P.e(A[0], A[1], rx * s, ry * s, L, ns); };
    const crv = (M, a, b2, d, w, L, ns, n = 9) => {
      let p0 = M(...a);
      for (let i = 1; i <= n; i++) { const t = i / n, q = M(qb(a[0], b2[0], d[0], t), qb(a[1], b2[1], d[1], t)); P.l(p0[0], p0[1], q[0], q[1], L, Math.max(0.25, w * (1 - t * 0.5)) * s, ns); p0 = q; }
    };
    const wv = o.f ? 1 : 0;
    // 時針一樣的角：轉軸在後腦，長針往後、短針往上
    // 雕花古金時針龍角（帶星盤橫飾與閃耀尖端，更有帝王神龍感！）
    const hand = (pv, deg, len, w, L, hi) => {
      const a = deg * D2R, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, m = len * 0.68;
      quad(P, T(pv[0] + vx * w * 0.55, pv[1] + vy * w * 0.55), T(pv[0] + ux * m + vx * w * 0.3, pv[1] + uy * m + vy * w * 0.3), T(pv[0] + ux * m - vx * w * 0.3, pv[1] + uy * m - vy * w * 0.3), T(pv[0] - vx * w * 0.55, pv[1] - vy * w * 0.55), L);
      tri(T, [pv[0] + ux * (m - 0.4) + vx * w * 1.45, pv[1] + uy * (m - 0.4) + vy * w * 1.45], [pv[0] + ux * (m - 0.4) - vx * w * 1.45, pv[1] + uy * (m - 0.4) - vy * w * 1.45], [pv[0] + ux * len, pv[1] + uy * len], L);
      // 刻度橫翼飾
      const c1 = len * 0.36;
      ln(T, [pv[0] + ux * c1 + vx * w * 1.3, pv[1] + uy * c1 + vy * w * 1.3], [pv[0] + ux * c1 - vx * w * 1.3, pv[1] + uy * c1 - vy * w * 1.3], hi || 'q', 0.35, true);
      if (hi) ln(T, [pv[0] + ux * 0.5, pv[1] + uy * 0.5], [pv[0] + ux * len * 0.9, pv[1] + uy * len * 0.9], hi, 0.25, true);
      el(T, [pv[0] - ux * 0.8, pv[1] - uy * 0.8], w * 0.95, w * 0.95, L);
    };
    hand([1.4, -2.2], (o.mA != null ? o.mA : -44) - 10, 6.8, 0.55, 'j');
    // 狂放飛舞的流金砂焰龍鬃（雙層金白輝光＋星砂拖尾）
    for (let i = 0; i < 7; i++) {
      const a = (-24 + i * 16 + (o.flap ? (i % 2 ? 9 : -9) : 0)) * D2R, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
      const r0 = 1.3, len = 4.4 + (i % 2) * 1.6 + wv * 0.35, base = [1.0 + ux * r0, -0.2 + uy * r0];
      tri(T, [base[0] + vx * 0.95, base[1] + vy * 0.95], [base[0] - vx * 0.95, base[1] - vy * 0.95], [base[0] + ux * len, base[1] + uy * len], 'm');
      tri(T, [base[0] + vx * 0.38, base[1] + vy * 0.38], [base[0] - vx * 0.38, base[1] - vy * 0.38], [base[0] + ux * len * 0.68, base[1] + uy * len * 0.68], 'q', true);
      el(T, [base[0] + ux * (len + 0.9), base[1] + uy * (len + 0.9)], 0.35, 0.35, 'k', true);
    }
    // 嘴裡（張嘴時看得到裡面發亮的砂）
    if (jaw > 0.05) {
      const a0 = T(-6.8, 0.5), b0 = T(0.2, 0.4), l0 = J(-6.2, 0.8), l1 = J(0.2, 0.7);
      P.t(a0[0], a0[1], b0[0], b0[1], l0[0], l0[1], 'r').t(b0[0], b0[1], l0[0], l0[1], l1[0], l1[1], 'r');
      if (o.glow) { const g0 = T(-1.2, 0.8), g1 = J(-2.4, 1.0); P.e((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, 1.5 * s, 0.8 * s, 'q', true).e((g0[0] + g1[0]) / 2 - 1.4 * s, (g0[1] + g1[1]) / 2, 0.9 * s, 0.5 * s, 'w', true); }
    }
    // 下顎與下排的牙
    tri(J, [0.8, 0.3], [-6.4, 0.8], [-0.4, 2.2], 'a'); el(J, [-2.8, 1.3], 2.5, 0.7, 'a'); el(J, [-5.8, 1.0], 0.9, 0.5, 'a');
    for (const x of [-5.2, -4.0, -2.8, -1.6]) tri(J, [x - 0.28, 0.85], [x + 0.28, 0.85], [x, 0.1], 't', true);
    tri(J, [-1.4, 2.0], [0.0, 1.9], [-0.9, 3.4], 'b'); tri(J, [-3.0, 1.9], [-2.0, 1.9], [-2.7, 3.0], 'b');
    // 頭骨、長而尖的吻，吻尖往下勾
    el(T, [0.3, -0.5], 2.5, 2.0, 'a');
    tri(T, [-0.3, -2.1], [-7.0, -0.9], [-0.3, 0.6], 'a'); tri(T, [-7.0, -0.9], [-7.6, 0.5], [-0.3, 0.6], 'a');
    tri(T, [-6.9, -0.9], [-8.0, 0.9], [-6.6, 0.5], 'a');
    ln(T, [-7.4, 0.4], [-0.6, 0.55], 'b', 0.28, true);
    for (const x of [-5.6, -4.4, -3.2, -2.0]) tri(T, [x - 0.26, 0.5], [x + 0.26, 0.5], [x, 1.15], 't', true);
    tri(T, [-6.9, 0.45], [-6.2, 0.45], [-6.5, 1.9], 't', true);
    { const n = T(-7.1, -0.5); P.d(n[0] - 0.25 * s, n[1] - 0.2 * s, 'b', 0.6 * s, 0.4 * s); }
    // 鼻樑上一排金色的刻度
    for (const [x, y] of [[-2.0, -1.75], [-3.3, -1.5], [-4.6, -1.25], [-5.8, -1.0]]) el(T, [x, y], 0.26, 0.26, 'k', true);
    // 飛揚金鱗龍眉（霸氣威儀的帝王龍骨輪廓！）
    ln(T, [-4.5, -1.6], [-0.4, -2.7], 'b', 1.0);
    ln(T, [-4.3, -1.75], [-0.2, -2.75], 'k', 0.42, true);
    tri(T, [-1.5, -2.5], [0.5, -2.8], [1.4, -4.6], 'a');
    ln(T, [-0.6, -2.65], [1.1, -4.2], 'q', 0.28, true);
    // 威懾神龍之眼：深眼窩框＋熾烈金炎龍瞳＋銳利豎瞳＋飛揚金焰眼尾！
    if (o.shut) ln(T, [-3.3, -1.15], [-1.5, -1.5], 'o', 0.35, true);
    else {
      tri(T, [-4.1, -0.95], [-1.0, -1.95], [-1.6, -0.5], 'o', true);
      tri(T, [-3.85, -1.0], [-1.25, -1.78], [-1.75, -0.68], 'e', true);
      tri(T, [-3.4, -1.05], [-1.75, -1.55], [-2.1, -0.82], 'q', true);
      // 銳利神龍豎瞳＋亮白星眸高光
      ln(T, [-2.45, -1.62], [-2.55, -0.78], 'o', 0.32, true);
      el(T, [-2.95, -1.22], 0.28, 0.26, 'w', true);
      // 向後飛揚的金色龍氣眼神光焰
      ln(T, [-1.3, -1.68], [1.6, -2.65], 'q', 0.38, true);
      ln(T, [-1.1, -1.55], [0.9, -2.2], 'w', 0.22, true);
    }
    // 腮邊重甲鰭與金色時輪錶盤
    tri(T, [0.4, 0.2], [3.8, -0.5], [2.2, 2.0], 'b');
    ln(T, [1.0, 0.3], [3.4, -0.3], 'k', 0.26, true);
    el(T, [0.5, -0.3], 1.15, 1.15, 'k'); el(T, [0.5, -0.3], 0.76, 0.76, 'n', true);
    for (const [dx, dy] of [[0, -0.58], [0.58, 0], [0, 0.58], [-0.58, 0]]) el(T, [0.5 + dx, -0.3 + dy], 0.14, 0.14, 'q', true);
    ln(T, [0.5, -0.3], [0.5, -0.82], 'q', 0.14, true); ln(T, [0.5, -0.3], [0.88, -0.2], 'q', 0.14, true);
    // 近側雕花時針王角
    hand([1.0, -2.0], o.mA != null ? o.mA : -44, 8.2, 0.65, 'k', 'w');
    hand([0.6, -2.2], o.hA != null ? o.hA : -86, 5.2, 0.8, 'k', 'q');
    // 飛舞的金色龍鬚（修長飄逸，像東方古神龍！）
    const wa = o.f ? 0.6 : 0;
    crv(T, [-6.6, 0.3], [-8.2, 2.6], [-4.8, 5.6 + wa], 0.42, 'q', true, 10);
    for (const [x, y] of [[-5.6, 4.8], [-4.4, 5.8], [-3.4, 6.4]]) el(T, [x, y + wa], 0.22, 0.22, 'k', true);
    return { mouth: J(-6.6, 0.7), T };
  }
  // 身體：沿二次曲線排圓，背上一排金鰭、肚子一排鱗板，身上幾道發亮的裂紋
  function body58(P, Q, r0, r1, n, o = {}) {
    tube(P, ...Q, r0, r1, 'a', n);
    for (let i = 1; i < 8; i++) {
      const t = i / 8, p = onQ(...Q, t), r = r0 + (r1 - r0) * t, sd = o.flip ? -1 : 1;
      P.e(p.x + p.nx * r * 0.5 * sd, p.y + p.ny * r * 0.5 * sd, r * 0.55, r * 0.45, 'h');
      P.l(p.x + p.nx * r * 0.15 * sd, p.y + p.ny * r * 0.15 * sd, p.x + p.nx * r * 0.95 * sd, p.y + p.ny * r * 0.95 * sd, 'b', 0.25, true);
    }
    if (o.fins !== false) for (let i = 1; i < 7; i++) {
      const t = 0.08 + 0.84 * i / 7, p = onQ(...Q, t), r = r0 + (r1 - r0) * t, sd = o.flip ? 1 : -1, big = i % 2 ? 1 : 0.7;
      const bx = p.x + p.nx * r * 0.8 * sd, by = p.y + p.ny * r * 0.8 * sd;
      const tip = [bx + p.nx * (1.6 * big + r * 0.2) * sd + p.tx * 1.1, by + p.ny * (1.6 * big + r * 0.2) * sd + p.ty * 1.1];
      P.t(bx - p.tx * 0.7, by - p.ty * 0.7, bx + p.tx * 0.7, by + p.ty * 0.7, tip[0], tip[1], 'm');
      if (big === 1) P.t(bx - p.tx * 0.25, by - p.ty * 0.25, bx + p.tx * 0.35, by + p.ty * 0.35, (bx + tip[0]) / 2, (by + tip[1]) / 2, 'q', true);
    }
    if (o.crack) { const p = onQ(...Q, o.crack), r = r0 + (r1 - r0) * o.crack; P.l(p.x - p.tx * 0.8 - p.nx * r * 0.3, p.y - p.ty * 0.8 - p.ny * r * 0.3, p.x + p.tx * 0.2, p.y + p.ty * 0.2, 'g', 0.28, true).l(p.x + p.tx * 0.2, p.y + p.ty * 0.2, p.x + p.tx * 0.9 + p.nx * r * 0.3, p.y + p.ty * 0.9 + p.ny * r * 0.3, 'g', 0.25, true); }
  }
  // 背景沙漏在設計格上的位置（隨頭目站的地方換算）
  function hourglassAt() {
    const L = BOSS57.T.shisuilong || {}, s2 = (L.s || 80) * 2, x0 = (L.x || 246) - s2 / 2, y0 = (L.foot || 180) - s2, k = s2 / 24;
    const H = typeof HG58 !== 'undefined' ? HG58 : null;
    if (!H) return null;
    return (u, v) => {
      const x = x0 + u * k, y = y0 + v * k;
      if (y >= H.Y0 && y < H.Y1) { if (Math.abs(x - H.X) <= H.hw(Math.floor(y)) + 0.5) return true; for (const px of H.posts) if (x >= px - 0.5 && x < px + 3.5) return true; }
      return (y >= H.Y0 - 6 && y < H.Y0) || (y >= H.Y1 && y < H.Y1 + 6) ? x >= H.P0 && x < H.P1 : false;
    };
  }
  const clearIf = (P, fn) => { const m = Math.round((P.S - P.k * 24) / 2); for (let y = 0; y < P.S; y++) for (let x = 0; x < P.S; x++) if (fn((x + 0.5 - m) / P.k, (y + 0.5 - m) / P.k)) P.g[y * P.S + x] = null; };
  MON_DRAW.hour57 = posed(function (P, f, pose) {
    const { W, A, H, br } = poseOf(pose, f), b = br;
    // 身體各段（身體不跟著姿勢動，才對得準背景的沙漏）
    const B1 = [6.6, 17.2, 11.6, 12.4, 17.2, 13.6];        // 從左下繞到沙漏後面，再從右邊出來
    const F1 = [19.0, 20.6, 12.8, 21.2, 6.6, 17.2];        // 下圈：橫過沙漏底座前面
    const F2 = [17.2, 13.6, 12.8, 10.2, 7.0, 8.4];         // 上圈：斜斜橫過沙漏腰身
    const TL = [24.0, 21.8, 22.4, 20.0, 19.0, 20.6];       // 尾巴：拖在地上
    // —— 在沙漏後面的那段 ——
    body58(P, B1, 1.6, 1.6, 22, { flip: true });
    const hg = hourglassAt();
    if (hg) clearIf(P, hg);
    // —— 尾巴：尾尖散成砂 ——
    tube(P, ...TL, 0.5, 1.4, 'a', 18);
    for (let i = 1; i < 5; i++) { const p = onQ(...TL, 0.2 + i * 0.16); P.t(p.x - p.tx * 0.5 - p.nx * 0.5, p.y - p.ty * 0.5 - p.ny * 0.5, p.x + p.tx * 0.5 - p.nx * 0.5, p.y + p.ty * 0.5 - p.ny * 0.5, p.x - p.nx * 1.7 + p.tx * 0.6, p.y - p.ny * 1.7 + p.ty * 0.6, 'm'); }
    const sd = f ? 0.4 : 0;
    for (const [x, y, r] of [[24.8, 21.2, 0.42], [25.6, 20.4 - sd, 0.38], [25.2, 19.2 - sd, 0.3], [26.3, 18.8 - sd * 2, 0.28], [26.8, 20.0 - sd, 0.24], [26.0, 17.6 - sd * 2, 0.22]]) P.e(x, y, r, r, 'y', true);
    // 後腳：踩在地上
    P.l(15.2, 20.6, 15.8, 22.0, 'a', 1.2).e(16.0, 22.4, 1.1, 0.6, 'a');
    for (const dx of [-0.9, 0.0, 0.9]) P.t(15.6 + dx, 22.6, 16.2 + dx, 22.6, 15.2 + dx, 23.5, 'k');
    // —— 下圈、上圈 ——
    body58(P, F1, 1.4, 1.7, 24, { crack: 0.42 });
    body58(P, F2, 1.7, 1.6, 24, { flip: true, crack: 0.55 });
    // 脖子：從上圈的左端往左上拱，接到沙漏左邊的頭
    const hd = W ? { x: 4.6, y: 5.6, tl: -0.1, jaw: 0.9 } : A ? { x: 3.2, y: 8.4, tl: 0.4, jaw: 1.0 } : H ? { x: 5.4, y: 5.4, tl: -0.28, jaw: 0.15 } : { x: 4.4, y: 6.6 + b, tl: 0.2, jaw: 0.3 };
    const NK = [7.0, 8.4, 7.4, 4.6, hd.x + 1.4, hd.y - 0.3];
    body58(P, NK, 1.6, 1.3, 20, { flip: true });
    // 前爪：抓著沙漏左邊的柱子；蓄力時舉起來聚砂，出手時往前抓
    const wr = W ? [2.6, 11.0] : A ? [0.6, 13.6] : H ? [7.2, 13.4] : [6.8, 13.0];
    const ARM = [9.6, 9.8, 9.0, 12.0, wr[0] + 0.6, wr[1]];
    tube(P, ...ARM, 1.2, 0.95, 'a', 14);
    P.t(9.8, 11.0, 11.0, 12.2, 9.4, 12.2, 'b');
    P.e(wr[0], wr[1], 1.15, 0.95, 'a');
    const sp = A ? 1.25 : 1;
    for (const a0 of [200, 168, 136]) {
      const a = (168 + (a0 - 168) * sp) * D2R, a2 = a - 0.7, kx = wr[0] + Math.cos(a) * 1.3, ky = wr[1] + Math.sin(a) * 1.3, tx = kx + Math.cos(a2) * 1.0, ty = ky + Math.sin(a2) * 1.0;
      P.l(wr[0], wr[1], kx, ky, 'a', 0.75).l(kx, ky, tx, ty, 'a', 0.6);
      const px = -Math.sin(a2) * 0.42, py = Math.cos(a2) * 0.42;
      P.t(tx - px, ty - py, tx + px, ty + py, tx + Math.cos(a2 - 0.6) * 1.4, ty + Math.sin(a2 - 0.6) * 1.4, 'k');
    }
    if (W) { P.e(wr[0] - 0.4, wr[1] - 2.2, 1.6, 1.6, 'y', true).e(wr[0] - 0.4, wr[1] - 2.2, 1.0, 1.0, 'q', true).e(wr[0] - 0.4, wr[1] - 2.2, 0.45, 0.45, 'w', true); for (const [dx, dy] of [[-2.4, -1.0], [1.6, -3.4], [-1.2, -4.4], [1.8, -0.8]]) P.d(wr[0] + dx, wr[1] + dy, 'y', 0.45, 0.45); }
    if (A) for (const [y, l] of [[8.0, 2.6], [9.6, 3.4], [11.2, 2.4]]) P.l(wr[0] + 2.0, y, wr[0] + 2.0 + l, y + 0.6, 'm', 0.28, true);
    // 頭後懸浮的斷裂金色時輪殘環（帝王古龍光環）
    const rcx = hd.x + 1.8, rcy = hd.y - 0.6, rR = 5.4;
    for (let k = 0; k < 24; k++) {
      if ((k >= 5 && k <= 8) || (k >= 17 && k <= 19)) continue;
      const a0 = k * Math.PI / 12 + (f ? 0.12 : 0), a1 = (k + 0.85) * Math.PI / 12 + (f ? 0.12 : 0);
      P.l(rcx + Math.cos(a0) * rR, rcy + Math.sin(a0) * rR * 0.85, rcx + Math.cos(a1) * rR, rcy + Math.sin(a1) * rR * 0.85, k % 3 ? 'k' : 'q', 0.38, true);
    }
    // 頭
    const hr = erodeHead(P, hd.x, hd.y, 1.16, hd.tl, hd.jaw, { flap: W, shut: H, f, glow: W || A, mA: W ? -60 : A ? -34 : -44, hA: W ? -104 : A ? -74 : -86 });
    const [mx, my] = hr.mouth;
    // 出手：從嘴裡噴出一道砂息
    if (A) {
      for (let i = 0; i < 13; i++) { const d = 0.6 + i * 0.48, spr = 0.2 + i * 0.11, y = my + d * 0.45 + Math.sin(i * 2.3) * spr; P.d(mx - d, y, i % 3 ? 'y' : i % 2 ? 'q' : 'w', 0.7, 0.7); }
      P.l(mx, my + 0.2, mx - 5.0, my + 2.3, 'q', 0.5, true);
    }
    // 身邊飄著的砂
    for (const [x, y] of (f ? [[20.6, 6.0], [2.2, 16.8], [21.4, 15.2], [18.4, 1.0]] : [[20.2, 6.8], [2.6, 17.6], [21.0, 16.0], [18.0, 1.8]])) P.d(x, y, 'y', 0.5, 0.5);
  });

  // ---------- 顏色、材質、戰場上的大小 ----------
  const pal = (id, o) => { for (const T of [typeof ENEMIES !== 'undefined' ? ENEMIES : null, typeof FINAL_ENEMIES !== 'undefined' ? FINAL_ENEMIES : null]) if (T && T[id] && T[id].pal) Object.assign(T[id].pal, o); };
  pal('colossus', { k: '#c8963c', t: '#f4cc70', j: '#6a4818', h: '#b08850', r: '#1c1008', q: '#d8ffff', m: '#d0c0a0', n: '#5a4a38' });
  pal('lavagolem', { k: '#5e443a', h: '#8a6a58', n: '#140806', l: '#ff5a10', q: '#ffe890', m: '#ffb030', r: '#8a1a04', t: '#fff0c0' });
  pal('skyblade', { k: '#d8b048', j: '#7a5420', r: '#1a1830', m: '#7a7a90', n: '#4a4a60', t: '#c8303a', p: '#f0c050', q: '#e8faff', v: '#9ac8ff', w: '#f2f6ff' });
  pal('tianshu', { k: '#f0d070', h: '#5a4418', g: '#4a4a58', q: '#d0ffff', r: '#0c1a24', m: '#a88030', t: '#2a8a9a' });
  pal('ferrylord', { k: '#7a5e40', n: '#1e1610', m: '#7a7a5a', q: '#c8ffe8', g: '#e0d8c0', p: '#5a4632', t: '#020606', v: '#3e5a58' });
  pal('shisuilong', { a: '#342854', b: '#16102c', h: '#e6b858', k: '#fff0a4', j: '#b88630', m: '#e8a038', q: '#fff4b8', y: '#f0c050', e: '#ffb828', w: '#ffffff', t: '#fff8e0', r: '#2a0814', n: '#140e26', g: '#ffe078' });
  if (MonArt.MAT43) { MonArt.MAT43.wood.colossus57 = 1; MonArt.MAT43.stone.lava57 = 1; MonArt.MAT43.scale.hour57 = 1; }
  if (typeof MonFx43 !== 'undefined') Object.assign(MonFx43.noHalo = MonFx43.noHalo || {}, { colossus57: 1, lava57: 1, blade57: 1, orrery57: 1, ferry57: 1, hour57: 1 });
  Object.assign(BOSS57.T, {
    // v58：熔岩石魔從背景的岩漿河裡起身（岩漿面 y≈138），隊伍站在前面的岸上
    lavagolem: { s: 62, form: 'lava57', x: 246, foot: 156, hit: [254, 100, 92], top: 44, mouth: [232, 76], lunge: 0.35, noShadow: true, glow: 96, bar: 72 },
    colossus: { s: 56, form: 'colossus57', x: 250, foot: 172, hit: [250, 112, 96], top: 58, mouth: [246, 77], lunge: 0.6, noShadow: true, glow: 96, bar: 78 },
    skyblade: { s: 76, form: 'blade57', x: 246, foot: 180, hit: [262, 100, 120], top: 30, mouth: [268, 33], lunge: 0.2, noShadow: true, glow: 116, bar: 88 },
    tianshu: { s: 62, form: 'orrery57', x: 248, foot: 156, ground: true, hit: [246, 80, 100], top: 29, mouth: [244, 81], lunge: 0.25, noShadow: true, glow: 100, bar: 80 },
    ferrylord: { s: 74, form: 'ferry57', x: 250, foot: 180, ground: true, hit: [256, 96, 110], top: 22, mouth: [244, 50], lunge: 0.3, noShadow: true, glow: 116, bar: 86 },
    shisuilong: { s: 80, form: 'hour57', x: 246, foot: 180, ground: true, hit: [232, 100, 120], top: 30, mouth: [146, 64], lunge: 0.1, noShadow: true, glow: 120, bar: 92 },
    // v58：燼心地龍從背景的岩漿池裡探出來（岩漿面 y≈150）
    emberwyrm: Object.assign({}, BOSS57.T.emberwyrm, { foot: 167, hit: [216, 81, 104], top: 27, mouth: [180, 81] }),
    // v58：蛟王往左站一點，整段身子落在瑤池裡
    xiadragon: Object.assign({}, BOSS57.T.xiadragon, { x: 238, hit: [230, 112, 100], mouth: [170, 84] }),
  });
  BOSS57._c = {};
  BOSS57.fx = BOSS57.fx || {};
  // 偃甲巨像：腳下的影子
  BOSS57.fx.colossus = function (g, x, y, w, t, layer) {
    if (layer !== 'back') return;
    const k = w / 24, cx = Math.round(x + 12.2 * k), fy = Math.round(y + 23.3 * k);
    g.fillStyle = 'rgba(0,0,0,0.32)'; g.fillRect(cx - 34, fy - 1, 68, 3); g.fillRect(cx - 26, fy - 2, 52, 5);
  };
  // 擺渡人：河面上慢慢飄的冥霧
  BOSS57.fx.ferrylord = mistFx([
    [8.0, 20.8, 9.0, 1.1, 0.0, 0.25, 2, 2.4, 3],
    [18.0, 21.4, 10.0, 1.0, 0.02, -0.18, 2, 2.2, 3],
    [12.4, 13.0, 7.4, 1.4, -0.1, 0.4, 1, 2.0, 2],
  ], '#cfeee4', '#f4fffa', 0.45, 0.4);
})();
