// ============================================================
//  v95：歸墟海眼「海眼燈塔」（gx3）的背景重畫成仙俠風的燈樓（2026-12-13）
//  ・原本是紅白條紋的西式燈塔立在石頭上，換成立在漩渦正中央礁石上的白玉燈樓
//  ・樓身四層、八角形，朱紅柱子、青琉璃瓦的飛簷翹角，簷角掛著風鈴；頂層是供著長明燈的燈亭，
//    兩層攢尖頂上立著金色塔剎和寶珠，塔剎上綁著兩條被海風吹著的長幡
//  ・燈光改成柔和的光暈和一圈放射的靈光，海面上漂著蓮花燈，水裡有燈樓和月亮的倒影
//  ・右上一輪很大的月亮（海若說海眼邊上的月亮大得像要掉下來），遠處是海上的山和霧
//  ・燈樓放在畫面左邊、隊伍和妖物中間（x 98）：頭目戰時巨鰲占住中間到右邊，燈樓不會被擋住；
//    樓身在隊伍頭頂上面，只有底下的礁石在隊伍後面
//  ・畫面左下加一段濕的石棧道給隊伍站，盡頭立一座石燈籠；右邊留給海裡的妖物
//  ・用 window.BG43 的畫法（v43bg.js）。海眼之底（gx4）有自己的背景，不受影響
// ============================================================
(function () {
  const P = typeof window !== 'undefined' ? window.BG43 : null;
  if (!P || typeof FLOOR_ART === 'undefined') return;
  const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ell = (g, cx, cy, rx, ry, c) => { for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry))); px(g, cx - w, cy + dy, w * 2 + 1, 1, c); } };
  const alpha = (g, a, fn) => { g.save(); try { g.globalAlpha = a; fn(); } finally { g.restore(); } };
  const dith = (x, y, k) => k * 16 > BAYER4[y & 3][x & 3];

  // 燈樓的位置
  const TX = 98, LAMP_Y = 39;
  // 顏色
  const C = {
    stoneL: '#eef0f0', stone: '#d8d4ca', stoneR: '#9c9cae', stoneEdge: '#b8b2a6',
    redL: '#c8483a', red: '#a8342a', redR: '#6a2420',
    tileL: '#4f9a98', tile: '#2f6b70', tileR: '#1e4652', tileHi: '#86d0c4', fascia: '#16303a',
    gold: '#f0c860', goldD: '#a87a30', beam: '#2c6a6a',
    win: '#ffe39a', winHot: '#fff6d4', winDim: '#d8964a',
  };

  // ---------- 飛簷：底邊在 yb，寬 w、高 h，兩端往上翹 lift ----------
  function eave(g, cx, yb, w, h, lift) {
    const hw = Math.floor(w / 2);
    for (let dx = -hw; dx <= hw; dx++) {
      const t = Math.abs(dx) / hw;
      const up = Math.round(lift * Math.pow(t, 3));
      const bot = yb - up;
      const top = yb - h + 1 + Math.round((h - 1) * 0.55 * Math.pow(t, 1.6)) - up;
      const side = dx < -hw * 0.25 ? 'L' : dx > hw * 0.25 ? 'R' : 'M';
      const base = side === 'L' ? C.tileR : side === 'R' ? C.tileL : C.tile;
      const groove = P.shade(base, -0.25);
      for (let y = top; y <= bot; y++) {
        let c = base;
        if (y === bot) c = C.fascia;
        else if (y === top) c = side === 'L' ? C.tile : C.tileHi;
        else if ((dx + 99) % 3 === 0) c = groove;
        px(g, cx + dx, y, 1, 1, c);
      }
    }
    // 翹角、金色角尖、風鈴
    for (const s of [-1, 1]) {
      const ex = cx + s * hw;
      px(g, ex + s, yb - lift - 1, 1, 2, s < 0 ? C.tileR : C.tileL);
      px(g, ex + s * 2, yb - lift - 2, 1, 1, s < 0 ? C.tileR : C.tileL);
      px(g, ex + s * 2, yb - lift - 3, 1, 1, C.gold);
      px(g, ex + s * 3, yb - lift - 4, 1, 1, C.gold);
      px(g, ex + s, yb - lift + 1, 1, 2, '#6a6050');
      px(g, ex + s, yb - lift + 3, 1, 2, C.gold);
    }
    // 簷下的斗拱
    for (let dx = -hw + 4; dx <= hw - 4; dx += 3) px(g, cx + dx, yb + 1, 1, 1, dx > 0 ? C.gold : C.goldD);
  }

  // ---------- 八角樓身：右面受月光、正面、左面背光，轉角是朱紅柱子 ----------
  // 樓身越往下離燈越遠、越暗；越往上越暖
  const dim = (c, y) => { const k = Math.max(0, Math.min(1, (y - 46) / 66)); return P.mix(P.mix(c, '#ffe8b8', Math.max(0, 0.22 - k * 0.5)), '#6e7a9c', k * 0.32); };
  function body(g, cx, y0, y1, hw, opt = {}) {
    const f = Math.round(hw * 0.45);
    for (let y = y0; y <= y1; y++) {
      px(g, cx - hw, y, hw - f, 1, dim(C.stoneR, y));
      px(g, cx - f, y, f * 2, 1, dim(C.stone, y));
      px(g, cx + f, y, hw - f, 1, dim(C.stoneL, y));
    }
    // 轉角柱
    for (const [x, c] of [[cx - hw, C.redR], [cx - f - 1, C.red], [cx + f, C.red], [cx + hw - 1, C.redL]]) px(g, x, y0, 1, y1 - y0 + 1, c);
    // 柱頭上的彩繪樑枋
    px(g, cx - hw, y0, hw * 2, 2, C.beam);
    for (let x = cx - hw + 1; x < cx + hw; x += 3) px(g, x, y0, 1, 1, C.gold);
    px(g, cx - hw, y0 + 2, hw * 2, 1, P.shade(C.stone, -0.3));
    // 平座欄杆（樓層底下）
    if (opt.rail) {
      px(g, cx - hw - 2, y1, hw * 2 + 4, 1, '#ecebe4');
      px(g, cx - hw - 2, y1 - 2, hw * 2 + 4, 1, '#f4f2ea');
      for (let x = cx - hw - 2; x <= cx + hw + 1; x += 2) px(g, x, y1 - 1, 1, 1, x < cx - f ? '#8c8c9c' : '#cfcac0');
    }
    // 正面的窗：紅框、暖光、格子窗櫺
    if (opt.win) {
      const ww = opt.win, wh = Math.max(3, y1 - y0 - (opt.rail ? 7 : 5)), wx = cx - Math.floor(ww / 2), wy = y0 + 4;
      px(g, wx - 1, wy - 1, ww + 2, wh + 2, C.red);
      for (let y = 0; y < wh; y++) px(g, wx, wy + y, ww, 1, y < wh * 0.4 ? C.winHot : C.win);
      for (let x = wx + 1; x < wx + ww; x += 2) px(g, x, wy, 1, wh, '#b0602c');
      px(g, wx, wy + Math.floor(wh / 2), ww, 1, '#b0602c');
    }
    // 側面的細窗
    if (opt.slit) {
      const sy = y0 + 4, sh = Math.max(2, y1 - y0 - (opt.rail ? 8 : 6));
      px(g, cx - hw + Math.floor((hw - f) / 2), sy, 1, sh, '#7a5030');
      px(g, cx + f + Math.floor((hw - f) / 2), sy, 1, sh, C.winDim);
    }
  }

  // ---------- 放射的靈光：從燈亭往外的一道道細光 ----------
  function rays(g, cx, cy, list) {
    g.save();
    try {
      g.fillStyle = '#fff0b8';
      for (const [deg, len, w] of list) {
        const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
        for (let r = 12; r < len; r++) {
          const k = 1 - r / len;
          for (let o = -w; o <= w; o++) {
            const x = Math.round(cx + ca * r - sa * o), y = Math.round(cy + sa * r + ca * o);
            if (x < 0 || y < 0 || x >= 320 || y >= 180) continue;
            if (dith(x, y, k * k * (1 - Math.abs(o) / (w + 1)) * 0.9)) { g.globalAlpha = 0.14 + k * 0.22; g.fillRect(x, y, 1, 1); }
          }
        }
      }
    } finally { g.restore(); }
  }

  // ---------- 水裡的倒影柱 ----------
  function reflect(g, x, y0, y1, col, a0, wide) {
    g.save();
    try {
      g.fillStyle = col;
      for (let y = y0; y < y1; y += 2) {
        const t = (y - y0) / Math.max(1, y1 - y0);
        const span = Math.round(wide * (0.5 + t) + Math.sin(y * 0.9) * 2);
        const off = Math.round(Math.sin(y * 0.65) * (1 + t * 4));
        g.globalAlpha = a0 * (1 - t * 0.6);
        g.fillRect(Math.round(x + off - span / 2), y, span, 1);
      }
    } finally { g.restore(); }
  }

  // ---------- 海眼漩渦：越往中間越深，四條帶白沫的旋臂 ----------
  function vortex(g, cx, cy, rx, ry) {
    for (const [k, c] of [[1, '#0b2640'], [0.72, '#081d34'], [0.48, '#061528'], [0.28, '#040d1c']]) {
      const RX = Math.round(rx * k), RY = Math.max(2, Math.round(ry * k));
      for (let dy = -RY; dy <= RY; dy++) {
        const w = Math.round(RX * Math.sqrt(1 - (dy * dy) / (RY * RY)));
        for (let dx = -w; dx <= w; dx++) {
          const x = cx + dx, y = cy + dy;
          if (x < 0 || x >= 320 || y < 0 || y >= 180) continue;
          const edge = Math.abs(dx) / Math.max(1, w);
          if (edge < 0.8 || dith(x, y, (1 - edge) * 5)) px(g, x, y, 1, 1, c);
        }
      }
    }
    g.save();
    try {
      for (let arm = 0; arm < 4; arm++) {
        const a0 = arm * Math.PI / 2;
        for (let t = 0; t < 1; t += 0.0025) {
          const ang = a0 + t * Math.PI * 3.4, rr = 0.08 + t * 0.92;
          const x = Math.round(cx + Math.cos(ang) * rr * rx), y = Math.round(cy + Math.sin(ang) * rr * ry);
          if (x < 0 || x >= 320 || y < 0 || y >= 180) continue;
          g.globalAlpha = 0.85 - t * 0.55;
          g.fillStyle = t < 0.3 ? '#c8f6ff' : t < 0.62 ? '#5cc4dc' : '#21607e';
          g.fillRect(x, y, t < 0.5 ? 2 : 1, 1);
          if (t < 0.7 && ((x * 7 + y * 3) % 11 === 0)) { g.fillStyle = '#eafcff'; g.fillRect(x, y - 1, 1, 1); }
        }
      }
    } finally { g.restore(); }
  }

  // ---------- 蓮花燈 ----------
  function lotus(g, x, y, s) {
    alpha(g, 0.35, () => { px(g, x - 1, y + 2, 3, 1, '#ffd070'); px(g, x, y + 4, 1, 1, '#ffd070'); });
    if (s) {
      px(g, x - 3, y, 7, 1, '#d4889a'); px(g, x - 2, y - 1, 5, 1, '#f4c4cc');
      px(g, x - 3, y - 2, 1, 1, '#f4c4cc'); px(g, x + 3, y - 2, 1, 1, '#f4c4cc'); px(g, x - 1, y - 2, 3, 1, '#fbe2e4');
      px(g, x, y - 4, 1, 2, '#ffe890'); px(g, x, y - 5, 1, 1, '#fffbe0');
    } else {
      px(g, x - 2, y, 5, 1, '#c87c90'); px(g, x - 1, y - 1, 3, 1, '#f0bcc6');
      px(g, x, y - 2, 1, 1, '#fff0b0');
    }
  }

  FLOOR_ART.gx3 = function (g, R) {
    // 1. 夜空、星、銀河
    P.ditherGrad(g, 0, 110, ['#03061a', '#0a1636', '#142a52', '#21486c']);
    P.milkyWay(g, R, 190, 0, 20, 66, 14, '#34488a', '#a4b6e6');
    P.stars(g, R, 96, 98, '#cfe6ff', '#ffe8b8');
    // 2. 很大的月亮和飄過的雲絲
    P.moon(g, 240, 40, 22, '#f2eed8', '#9ab4dc', '#6a82aa');
    P.cloud(g, 196, 66, 70, 8, '#5a6e98', '#3a4c74', '#222f4e');
    P.cloud(g, 140, 26, 44, 6, '#3c5080', '#2a3a64', '#1a2646');
    P.cloud(g, 6, 82, 44, 5, '#33507a', '#243c62', '#18284a');
    // 3. 遠方海上的山、海霧
    P.peaks(g, R, 108, 26, '#14284a', { lit: '#2a4672', dark: '#0a1630', mist: '#5a7aa4', mistH: 10, mistA: 0.34, count: 6, lightDir: 1 });
    P.mistBand(g, 94, 112, '#6a8cb4', 0.3, 'bell');
    // 4. 海面、月亮的倒影
    P.water(g, R, 108, 180, '#0e2c48', '#040e1e', 240, '#dce8ff');
    // 5. 海眼漩渦（燈樓在正中央）
    vortex(g, TX, 134, 128, 24);
    // 6. 燈光照到的海面、往外放的靈光（畫在燈樓後面）
    P.ditherGlow(g, TX + 24, 128, 46, '#ffd88a', 0.22);
    rays(g, TX, LAMP_Y, [[180, 120, 1], [196, 104, 1], [212, 70, 0], [164, 96, 0], [148, 64, 0], [130, 50, 0], [228, 56, 0], [246, 46, 0], [270, 40, 0], [292, 46, 0], [310, 54, 0], [330, 50, 0], [0, 50, 0], [16, 44, 0], [34, 40, 0]]);
    // 7. 蓮花燈
    for (const [x, y, s] of [[14, 118, 0], [40, 124, 1], [150, 120, 0], [158, 146, 1], [176, 132, 0], [200, 118, 0], [218, 140, 1], [246, 126, 0], [270, 146, 1], [294, 120, 0], [312, 134, 1]]) lotus(g, x, y, s);
    // 8. 燈樓底下的礁石
    for (let y = 114; y <= 140; y++) {
      const t = (y - 114) / 26;
      const hw = Math.round(18 + t * 16 + Math.sin(y * 0.9) * 1.5 + (y > 132 ? (y - 132) * 1.2 : 0));
      const lw = Math.round(hw * (0.55 - t * 0.2));
      px(g, TX - hw, y, hw * 2, 1, '#28324a');
      px(g, TX + hw - lw, y, lw, 1, '#47567a');
      px(g, TX - hw, y, hw - Math.round(hw * 0.45), 1, '#151b2c');
      px(g, TX + hw - 1, y, 1, 1, '#6a7ca0');
    }
    for (const [x, y, w] of [[TX - 22, 124, 6], [TX + 8, 128, 7], [TX - 12, 133, 5], [TX + 18, 120, 4]]) px(g, x, y, w, 1, '#10141f');
    // 石階從燈樓前面繞下礁石
    for (let k = 0; k < 9; k++) { px(g, TX - 4 - k * 2, 118 + k * 2, 7, 1, '#d0cabe'); px(g, TX - 4 - k * 2, 119 + k * 2, 7, 1, '#6c7084'); }
    // 礁石邊的兩座小石燈
    for (const x of [TX - 26, TX + 24]) { px(g, x - 1, 126, 3, 5, '#8a8a90'); px(g, x - 2, 125, 5, 1, '#5a5a66'); px(g, x, 127, 1, 2, '#ffd27a'); }
    // 礁石底的白沫
    alpha(g, 0.8, () => { for (let dx = -46; dx <= 46; dx += 2) { const y = 140 + Math.round(Math.sin(dx * 0.4) * 1.2); px(g, TX + dx, y, (dx % 6 === 0) ? 2 : 1, 1, dx % 4 === 0 ? '#e4faff' : '#8ad8ec'); } });
    // 燈樓的倒影
    reflect(g, TX, 142, 178, '#ffe39a', 0.32, 10);
    // 9. 燈樓：須彌座和欄杆
    for (const [y, c, cr] of [[113, '#eceae4', '#a8a8b8'], [114, '#bcbab2', '#7c7c8c'], [115, '#d8d6ce', '#9a9aaa'], [116, '#c4c2ba', '#86869a'], [117, '#7e7c8a', '#4e4e60']]) {
      px(g, TX - 23, y, 46, 1, c); px(g, TX - 23, y, 13, 1, cr);
    }
    for (let x = TX - 21; x < TX + 22; x += 3) px(g, x, 115, 1, 1, '#9a968c');
    px(g, TX - 22, 109, 44, 1, '#f4f2ea');
    for (let x = TX - 22; x <= TX + 21; x += 4) px(g, x, 109, 1, 4, x < TX - 8 ? '#9a9aaa' : '#e2ded4');
    px(g, TX - 22, 111, 44, 1, '#d0ccc2');
    // 一樓：拱門、門上的匾
    body(g, TX, 92, 108, 14, { slit: true });
    px(g, TX - 5, 98, 10, 11, C.red);
    for (let y = 0; y < 10; y++) { const w = y < 2 ? 4 + y * 2 : 8; px(g, TX - w / 2, 99 + y, w, 1, y < 4 ? C.winHot : C.win); }
    px(g, TX, 101, 1, 8, '#b0602c');
    px(g, TX - 4, 95, 8, 3, '#2a1a12'); px(g, TX - 3, 96, 1, 1, C.gold); px(g, TX, 96, 1, 1, C.gold); px(g, TX + 2, 96, 1, 1, C.gold);
    eave(g, TX, 91, 46, 4, 4);
    // 二到四樓
    body(g, TX, 76, 87, 12, { rail: true, win: 5, slit: true });
    eave(g, TX, 75, 40, 4, 4);
    body(g, TX, 62, 71, 11, { rail: true, win: 5, slit: true });
    eave(g, TX, 61, 36, 4, 3);
    body(g, TX, 50, 57, 10, { rail: true, win: 3 });
    eave(g, TX, 49, 34, 4, 3);
    // 燈亭：四根朱柱，中間供著長明燈
    for (let y = 36; y <= 45; y++) px(g, TX - 9, y, 18, 1, y < 39 ? '#c08040' : '#9a6230');
    for (const [x, c] of [[TX - 10, C.redR], [TX - 4, C.red], [TX + 3, C.red], [TX + 9, C.redL]]) px(g, x, 35, 1, 10, c);
    px(g, TX - 3, 42, 6, 2, '#8a5a28'); px(g, TX - 1, 41, 2, 1, '#c89048');
    px(g, TX - 2, 37, 4, 4, '#ffb040'); px(g, TX - 1, 36, 2, 5, '#ffe68a'); px(g, TX - 1, 37, 2, 3, '#fffbe8'); px(g, TX - 1, 34, 1, 2, '#fff4c0');
    px(g, TX - 11, 44, 22, 1, '#f4f2ea');
    for (let x = TX - 11; x <= TX + 10; x += 2) px(g, x, 45, 1, 1, x < TX - 4 ? '#8c8c9c' : '#d8d4ca');
    // 兩層攢尖頂
    eave(g, TX, 34, 32, 5, 4);
    eave(g, TX, 28, 20, 4, 2);
    for (let k = 0; k < 4; k++) px(g, TX - 4 + k, 24 - k, 8 - k * 2, 1, k % 2 ? C.tile : C.tileL);
    // 塔剎：覆缽、相輪、寶珠
    px(g, TX - 2, 20, 5, 2, C.goldD); px(g, TX + 1, 20, 2, 1, C.gold);
    px(g, TX, 11, 1, 9, C.gold);
    for (const y of [18, 16, 14]) { px(g, TX - 2, y, 5, 1, C.gold); px(g, TX - 2, y, 2, 1, C.goldD); }
    px(g, TX - 1, 8, 3, 3, '#fff4c0'); px(g, TX, 7, 1, 1, '#fffbe8');
    // 塔剎上的兩條長幡，被風吹向右邊
    for (const [y0, c, amp, len] of [[13, '#c83a30', 2, 26], [15, '#e8c060', 1.5, 20]]) {
      for (let i = 0; i < len; i++) {
        const x = TX + 2 + i, y = Math.round(y0 + i * 0.28 + Math.sin(i * 0.45) * amp);
        if ((i < len * 0.7) || dith(x, y, 1 - (i - len * 0.7) / (len * 0.3))) px(g, x, y, 1, i < 4 ? 2 : 1, c);
      }
    }
    // 10. 燈亭的光暈
    P.ditherGlow(g, TX, LAMP_Y, 58, '#ffe49a', 0.42);
    P.ditherGlow(g, TX, LAMP_Y, 20, '#fff8dc', 0.62);
    P.ditherGlow(g, TX, 8, 8, '#fff6c8', 0.6);
    // 11. 左下的濕石棧道和盡頭的石燈籠
    const edge = (y) => Math.round(160 - (y - 154) * 1.6 + Math.sin(y * 1.3) * 1.5);
    for (let y = 154; y < 180; y++) {
      const e = edge(y);
      for (let x = 0; x < e; x++) {
        const t = (y - 154) / 26;
        let c = t < 0.15 ? '#3c4a66' : t < 0.55 ? '#28324a' : '#1c2436';
        if (y === 154) c = '#6a7ca0';
        else if (y === 155) c = '#4a5a7c';
        px(g, x, y, 1, 1, c);
      }
      px(g, e, y, 1, 1, '#0c1220');
    }
    // 石板縫
    for (const [y, x0] of [[161, 0], [169, 0]]) px(g, x0, y, edge(y), 1, '#141a2a');
    for (const [x, y0, y1] of [[34, 156, 161], [92, 156, 161], [62, 162, 169], [120, 162, 169], [18, 170, 180], [78, 170, 180], [128, 170, 177]]) px(g, x, y0, 1, y1 - y0, '#141a2a');
    // 石板上的水光：月光偏冷，燈光偏暖
    alpha(g, 0.5, () => {
      for (const [x, y, w, c] of [[40, 158, 10, '#8aa0c8'], [12, 164, 6, '#8aa0c8'], [100, 165, 12, '#ffd890'], [70, 174, 9, '#8aa0c8'], [128, 158, 8, '#ffd890'], [140, 168, 5, '#ffd890']]) px(g, x, y, w, 1, c);
    });
    // 棧道斷口外的白浪
    alpha(g, 0.7, () => { for (let y = 156; y < 180; y += 3) { const e = edge(y); px(g, e + 1, y, 3, 1, '#9ad8ec'); px(g, e + 3, y + 1, 2, 1, '#4a98b8'); } });
    // 石燈籠
    const SX = 9;
    px(g, SX - 4, 152, 9, 2, '#5a5e6c'); px(g, SX - 2, 140, 5, 12, '#7c8090'); px(g, SX - 2, 140, 2, 12, '#9ca0ae');
    px(g, SX - 4, 138, 9, 2, '#5a5e6c'); px(g, SX - 3, 131, 7, 7, '#6e7282'); px(g, SX - 1, 133, 3, 3, '#ffcf70'); px(g, SX, 134, 1, 1, '#fff2c0');
    px(g, SX - 5, 129, 11, 2, '#4a4e5c'); px(g, SX - 6, 128, 2, 1, '#4a4e5c'); px(g, SX + 5, 128, 2, 1, '#4a4e5c'); px(g, SX - 1, 126, 3, 3, '#5a5e6c');
    return {
      L: [
        { x: TX, y: LAMP_Y, c: '#fff0a0', r: 24 },
        { x: TX, y: 103, c: '#ffd080', r: 9 },
        { x: TX, y: 134, c: '#60e0f0', r: 16 },
        { x: SX, y: 134, c: '#ffc060', r: 9 },
        { x: 40, y: 122, c: '#ffd070', r: 5 },
        { x: 218, y: 138, c: '#ffd070', r: 5 },
      ],
      fx: ['fog', 'sparkles'],
    };
  };
})();
