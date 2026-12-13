// ============================================================
//  v89：三周目深層新樓層的十張背景（2026-12-13）
//  ・用 v43 同一套像素山水畫法（window.BG43：Bayer 抖動漸層、抖動光暈、山、水、岩石、靈晶……）
//  ・熔脈晶廊：熔岩在紅晶裡流的岩廊，牆縫長著發光的石耳
//  ・忘川河灘：照不到太陽的地下河，河面開滿白蓮
//  ・冰鏡狐湖：雪夜裡結冰的湖，湖邊的雪梨樹結著霜
//  ・百工蜂巢：銅色的蜂巢牆、齒輪，前面一片偃師種的花
//  ・劍竹幽谷：崖壁中間的竹林，竹根邊插著斷劍
//  ・銀漢淺灘：天河的淺灘，水裡映著星星和銀魚
//  ・烽燧糧倉：黃昏的古戰場糧倉，地窖口排著封好的酒罈
//  ・瓊花苑：雲上宮闕的後苑，開滿碗大的瓊花，玉鶴在苑裡
//  ・沉鐵海溝：連光都沉下去的海溝，巨大的鐵錨卡在溝底
//  ・素影林：沒有影子的白樹林，林中石桌擺著兩只茶杯
// ============================================================
(function () {
  const P = typeof window !== 'undefined' ? window.BG43 : null;
  if (!P || typeof FLOOR_ART === 'undefined') return;
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const disc = (g, cx, cy, r, c) => { for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); px(g, cx - w, cy + dy, w * 2 + 1, 1, c); } };
  const ell = (g, cx, cy, rx, ry, c) => { for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry))); px(g, cx - w, cy + dy, w * 2 + 1, 1, c); } };
  const line = (g, x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) px(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); };
  // 固定種子的亂數：同一座山畫兩次（本體和倒影）要長得一樣
  const seeded = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const alpha = (g, a, fn) => { g.save(); try { g.globalAlpha = a; fn(); } finally { g.restore(); } };
  // 崖壁／洞壁：從畫面邊緣往裡長的一大塊岩石，內側有受光的邊
  const wall = (g, R, side, x0, x1, top, bot, c, lit) => {
    const dir = side === 'L' ? 1 : -1;
    for (let y = top; y < bot; y++) {
      const t = (y - top) / Math.max(1, bot - top);
      const edge = Math.round(x0 + (x1 - x0) * Math.pow(t, 0.7) + Math.sin(y * 0.21) * 3 + Math.cos(y * 0.07) * 4);
      if (side === 'L') { px(g, 0, y, edge, 1, c); px(g, edge - 2, y, 2, 1, lit); }
      else { px(g, edge, y, 320 - edge, 1, c); px(g, edge, y, 2, 1, lit); }
    }
    for (let i = 0; i < 26; i++) {
      const y = top + R() * (bot - top), t = (y - top) / Math.max(1, bot - top), e = x0 + (x1 - x0) * Math.pow(t, 0.7);
      const x = side === 'L' ? R() * (e - 6) : e + 6 + R() * (320 - e - 6);
      px(g, x, y, 3 + R() * 8, 1, P.shade(c, -0.3));
    }
    return dir;
  };
  const stal = (g, R, y, n, c, lit, maxLen) => {
    px(g, 0, 0, 320, y, c);
    for (let i = 0; i < n; i++) {
      const x = R() * 320, len = 4 + R() * maxLen, w = 2 + R() * 5;
      for (let k = 0; k < len; k++) { const ww = Math.max(1, Math.round(w * (1 - k / len))); px(g, x - ww / 2, y + k, ww, 1, c); }
      px(g, x - 1, y + 1, 1, Math.max(1, len * 0.5), lit);
    }
  };

  Object.assign(FLOOR_ART, {
    // ---------- 熔脈晶廊 ----------
    q6b(g, R) {
      P.ditherGrad(g, 0, 142, ['#12040a', '#280a0e', '#481410', '#6a2214']);
      P.ditherGlow(g, 160, 96, 80, '#ff6a2a', 0.3);
      stal(g, R, 10, 34, '#160608', '#5a1a10', 16);
      // 遠處的岩廊往裡縮：兩層由暗到亮的拱
      for (const [w, h, c] of [[200, 92, '#2a0c0c'], [150, 76, '#3a120e'], [96, 60, '#561a10']]) {
        for (let y = 0; y < h; y++) { const hw = Math.round((w / 2) * Math.sqrt(1 - Math.pow(1 - y / h, 2))); px(g, 0, 132 - h + y, 160 - hw, 1, c); px(g, 160 + hw, 132 - h + y, 160 - hw, 1, c); px(g, 160 - hw - 1, 132 - h + y, 1, 1, '#a8401c'); px(g, 160 + hw, 132 - h + y, 1, 1, '#a8401c'); }
      }
      P.ditherGlow(g, 160, 112, 30, '#ffb050', 0.42);
      // 牆裡的大紅晶，晶裡有岩漿慢慢流
      const big = [[22, 132, 78, 18], [60, 134, 54, 12], [104, 130, 34, 8], [216, 130, 36, 8], [262, 134, 58, 13], [300, 132, 82, 18]];
      for (const [x, y, h, w] of big) {
        P.crystal(g, x, y, h, w, '#c02a26');
        for (let k = 0; k < h - 6; k += 2) { const ox = Math.round(Math.sin((k + x) * 0.35) * (w * 0.22)); px(g, x + ox, y - k - 2, 1, 2, k % 6 ? '#ff8a30' : '#ffe070'); }
      }
      // 岩縫裡發光的石耳
      const ear = (x, y, s) => { P.ditherGlow(g, x, y, 8 + s * 2, '#ff7030', 0.4); ell(g, x, y, s + 2, s, '#a8301c'); ell(g, x + 1, y - 1, s, Math.max(1, s - 1), '#d84a24'); px(g, x - s, y, s * 2, 1, '#ffb060'); };
      for (const [x, y, s] of [[44, 92, 3], [52, 100, 2], [84, 76, 2], [236, 82, 2], [276, 96, 3], [284, 88, 2], [138, 118, 2], [186, 120, 2]]) ear(x, y, s);
      // 地面、地上的熔岩細流
      P.ground(g, 142, '#2a0e0c', '#4a1a12', R, 150);
      for (const [x0, y0, len] of [[10, 152, 70], [120, 160, 90], [222, 150, 80], [60, 170, 60], [180, 174, 70]]) {
        let x = x0, y = y0;
        for (let i = 0; i < len; i++) { px(g, x, y, 2, 1, '#c8401a'); if (i % 3) px(g, x, y, 1, 1, '#ffb040'); x += 1; if (R() < 0.18) y += R() < 0.5 ? -1 : 1; }
      }
      for (const [x, h] of [[8, 20], [36, 12], [292, 22], [314, 14]]) P.crystal(g, x, 170, h, 6, '#e0402a');
      P.rock(g, 150, 166, 30, 10, '#2a1010');
      return { L: [{ x: 160, y: 112, c: '#ffb050', r: 24 }, { x: 22, y: 96, c: '#ff6a30', r: 16 }, { x: 300, y: 96, c: '#ff6a30', r: 16 }, { x: 44, y: 92, c: '#ff8040', r: 8 }, { x: 276, y: 96, c: '#ff8040', r: 8 }], fx: ['embers', 'sparkles'] };
    },

    // ---------- 忘川河灘 ----------
    g7b(g, R) {
      P.ditherGrad(g, 0, 112, ['#050c10', '#0c1c22', '#163238', '#204a46']);
      stal(g, R, 8, 40, '#04090c', '#183a3a', 22);
      // 遠岸和遠處透過霧的青光
      P.ditherGlow(g, 210, 84, 70, '#58c8b0', 0.34);
      P.ditherGlow(g, 80, 96, 40, '#80d8c8', 0.2);
      P.peaks(g, R, 110, 22, '#0c1c1e', { lit: '#1a3634', dark: '#060e10', mist: '#6ab8a8', mistH: 16, mistA: 0.32, count: 6 });
      P.mistBand(g, 84, 116, '#80c8b8', 0.3, 'bell');
      // 又寬又慢的地下河
      P.water(g, R, 112, 152, '#2a5c5a', '#0e2a2c', 210, '#c8f0e0');
      // 白蓮：荷葉、花瓣、蓮蓬
      const lotus = (x, y, s, open) => {
        ell(g, x, y + 1, s + 3, Math.max(1, Math.round(s * 0.45)), '#1e4a34');
        px(g, x - s - 2, y + 1, s * 2 + 4, 1, '#2e6a48');
        if (!open) { ell(g, x, y - s, Math.max(1, s - 1), s, '#5a8a6a'); for (const [dx, dy] of [[-1, -s - 1], [1, -s], [0, -s + 1]]) px(g, x + dx, y + dy, 1, 1, '#a8d0b0'); return; }
        P.ditherGlow(g, x, y - s, s * 3, '#e8fff4', 0.32);
        for (let i = 0; i < 6; i++) { const a = Math.PI + (i / 5) * Math.PI; const ex = x + Math.cos(a) * (s + 1), ey = y - s * 0.6 + Math.sin(a) * s; line(g, x, y - 1, ex, ey, i % 2 ? '#f4f8f0' : '#dce8e0', 2); }
        px(g, x - 1, y - s, 3, 2, '#f0d870');
      };
      for (const [x, y, s, o] of [[40, 124, 4, 1], [70, 134, 5, 1], [98, 120, 3, 0], [126, 142, 6, 1], [162, 126, 4, 1], [188, 118, 3, 1], [234, 138, 6, 1], [262, 122, 4, 0], [290, 132, 5, 1], [16, 146, 5, 1], [206, 146, 4, 0], [150, 116, 3, 1], [112, 114, 2, 1], [312, 118, 3, 1]]) lotus(x, y, s, o);
      // 河燈
      for (const [x, y] of [[112, 130], [248, 126]]) { P.ditherGlow(g, x, y, 10, '#ffe0a0', 0.5); px(g, x - 2, y - 1, 5, 3, '#e8d8b0'); px(g, x - 1, y - 2, 3, 1, '#ffe8a0'); }
      // 近岸：卵石灘、蘆葦、幾個剝開的蓮蓬
      P.ground(g, 152, '#24302a', '#3e4c44', R, 110);
      for (let i = 0; i < 40; i++) ell(g, R() * 320, 156 + R() * 22, 1 + Math.round(R() * 2), 1, R() < 0.5 ? '#4a5650' : '#2a3430');
      for (const x0 of [0, 278]) for (let x = x0; x < x0 + 42; x += 2 + R() * 3) { const h = 10 + R() * 16; px(g, x, 152 - h, 1, h, '#2a4a3a'); if (R() < 0.3) px(g, x - 1, 152 - h - 2, 2, 3, '#7a8a6a'); }
      for (const [x, y] of [[96, 164], [196, 170]]) { ell(g, x, y, 4, 2, '#3e7a64'); for (const dx of [-2, 0, 2]) px(g, x + dx, y - 1, 1, 1, '#e8f4e8'); }
      return { L: [{ x: 210, y: 92, c: '#70d8c0', r: 26 }, { x: 112, y: 130, c: '#ffe0a0', r: 9 }, { x: 248, y: 126, c: '#ffe0a0', r: 9 }, { x: 126, y: 134, c: '#e8fff4', r: 8 }, { x: 234, y: 130, c: '#e8fff4', r: 8 }], fx: ['wispsBlue', 'fog'] };
    },

    // ---------- 冰鏡狐湖 ----------
    f6b(g, R) {
      P.ditherGrad(g, 0, 104, ['#081226', '#142648', '#24406a', '#3e5e88']);
      P.stars(g, R, 70, 70, '#d8e4ff', '#fff4d8');
      P.moon(g, 236, 30, 10, '#f4f6ff', '#c8d8ff');
      P.peaks(g, seeded(89), 92, 44, '#344a6a', { snow: '#e8f0ff', mist: '#a8c0e0', mistH: 14, mistA: 0.34, count: 5 });
      // 遠處一排雪松
      for (let x = 4; x < 320; x += 9 + R() * 8) { const h = 10 + R() * 10; P.pine(g, x, 104, h, '#1c3048'); px(g, x - 2, 104 - h, 4, 1, '#e8f0ff'); }
      // 結冰的湖：亮得像鏡子
      P.ditherGrad(g, 104, 140, ['#c8dcf4', '#9ab8dc', '#7898c4', '#5a7aa8']);
      // 湖面倒映著雪山
      g.save();
      try { g.beginPath(); g.rect(0, 105, 320, 35); g.clip(); g.globalAlpha = 0.3; g.translate(0, 208); g.scale(1, -1); P.peaks(g, seeded(89), 92, 44, '#5a7aa8', { snow: '#d8e8fc', count: 5 }); }
      finally { g.restore(); }
      px(g, 0, 104, 320, 1, '#f0f6ff');
      for (let py = 106; py < 138; py += 2) { const w = 4 + (py - 104) * 0.4; alpha(g, 0.6, () => px(g, 236 - w / 2 + Math.sin(py) * 2, py, w, 1, '#fffff0')); }
      for (const [x0, y0, x1, y1] of [[30, 112, 80, 126], [80, 126, 96, 134], [150, 118, 196, 110], [196, 110, 214, 124], [260, 128, 300, 120]]) line(g, x0, y0, x1, y1, '#f4faff');
      // 冰上遠遠蹲著的狐狸
      const fox = (x, y) => { px(g, x, y - 3, 4, 3, '#e8eef8'); px(g, x + 3, y - 5, 2, 2, '#e8eef8'); px(g, x + 3, y - 6, 1, 1, '#e8eef8'); px(g, x + 5, y - 4, 1, 1, '#c8d4e8'); line(g, x, y - 1, x - 4, y - 3, '#f4f8ff'); };
      fox(118, 116); fox(130, 118); fox(176, 114);
      // 湖邊的雪梨樹：枝上積雪，梨子結了霜
      const pear = (x, h, flip) => {
        const s0 = flip ? -1 : 1, lean = (k) => Math.round(Math.sin(k * 0.08) * 2 + s0 * k * 0.1);
        for (let k = 0; k < h; k++) { const w = k > h * 0.6 ? 4 : 5; px(g, x - 2 + lean(k), 144 - k, w, 1, '#3a2c30'); px(g, x - 2 + lean(k), 144 - k, 1, 1, '#5a4a48'); }
        for (const [t, d, len] of [[0.5, -1, 24], [0.6, 1, 20], [0.72, -1, 20], [0.8, 1, 24], [0.9, -1, 14], [0.98, 1, 12]]) {
          const bx = x + lean(h * t), by = 144 - Math.round(h * t), ex = bx + d * len, ey = by - Math.round(len * 0.6);
          line(g, bx, by, ex, ey, '#3a2c30', 2);
          line(g, ex, ey, ex + d * 5, ey - 6, '#3a2c30');
          line(g, bx, by - 1, ex, ey - 1, '#f0f6ff');
          for (const u of [0.45, 0.85]) {
            const fx0 = Math.round(bx + (ex - bx) * u), fy0 = Math.round(by + (ey - by) * u) + 4;
            px(g, fx0, fy0 - 3, 1, 2, '#5a4a3a'); ell(g, fx0, fy0 + 1, 2, 3, '#eef2d8'); px(g, fx0 - 1, fy0 - 1, 1, 1, '#ffffff'); px(g, fx0 + 1, fy0 + 2, 1, 1, '#c8d8b0');
          }
        }
        for (let i = 0; i < 7; i++) ell(g, x + lean(h) + (R() - 0.5) * 36, 144 - h + 4 + R() * 16, 2 + Math.round(R() * 3), 1, '#f4f8ff');
        P.ditherGlow(g, x + lean(h), 144 - h + 12, 30, '#e8f0ff', 0.18);
      };
      pear(28, 70, false); pear(294, 64, true);
      P.ground(g, 140, '#d8e4f4', '#b4c6de', R, 110);
      for (let i = 0; i < 12; i++) ell(g, R() * 320, 146 + R() * 30, 4 + R() * 8, 1 + Math.round(R()), '#eef4ff');
      return { L: [{ x: 236, y: 30, c: '#e8f0ff', r: 22 }, { x: 236, y: 124, c: '#f0f6ff', r: 14 }, { x: 28, y: 90, c: '#e8f0ff', r: 12 }], fx: ['sparkles'] };
    },

    // ---------- 百工蜂巢 ----------
    y4b(g, R) {
      P.ditherGrad(g, 0, 142, ['#160c06', '#2e1c0c', '#523214', '#7a4c1c']);
      // 整面六角形的銅蜂巢，有的格子裝滿了發光的蜜
      const hex = (cx, cy, r, fill, edge) => {
        for (let dy = -r; dy <= r; dy++) { const w = Math.round(r - Math.abs(dy) * 0.5) ; px(g, cx - w, cy + dy, w * 2 + 1, 1, edge); }
        for (let dy = -r + 2; dy <= r - 2; dy++) { const w = Math.round(r - 2 - Math.abs(dy) * 0.5); if (w > 0) px(g, cx - w, cy + dy, w * 2 + 1, 1, fill); }
      };
      const HR = 9;
      for (let row = 0; row < 8; row++) for (let col = 0; col < 22; col++) {
        const cx = col * 16 + (row % 2) * 8 - 4, cy = 8 + row * 15;
        if (cy > 118) continue;
        const k = R(), lit = k < 0.2;
        hex(cx, cy, HR, lit ? '#e09a28' : k < 0.6 ? '#2e1c0c' : '#4a3014', '#8a5e24');
        if (lit) { px(g, cx - 3, cy - 3, 3, 1, '#ffe090'); if (R() < 0.4) P.ditherGlow(g, cx, cy, 10, '#ffc048', 0.3); }
      }
      P.mistBand(g, 0, 44, '#120a04', 0.55, false);
      // 齒輪和銅管
      if (P.gear) { P.gear(g, 40, 70, 16, '#9c743c'); P.gear(g, 66, 92, 10, '#b88a48'); P.gear(g, 282, 62, 18, '#9c743c'); P.gear(g, 252, 90, 9, '#b88a48'); }
      for (const [x, y0, y1] of [[100, 0, 124], [220, 0, 124]]) { px(g, x, y0, 4, y1 - y0, '#7a5428'); px(g, x, y0, 1, y1 - y0, '#d8a858'); for (let y = y0 + 12; y < y1; y += 24) px(g, x - 1, y, 6, 3, '#5a3a18'); }
      P.mistBand(g, 100, 132, '#ffc870', 0.26, 'bell');
      // 銅蜂
      for (let i = 0; i < 18; i++) { const x = 10 + R() * 300, y = 30 + R() * 90; px(g, x, y, 2, 1, '#d8a040'); px(g, x - 1, y - 1, 1, 1, '#f4e8c8'); px(g, x + 2, y - 1, 1, 1, '#f4e8c8'); }
      // 偃師種的花
      P.ground(g, 142, '#4a3420', '#6a4a2a', R, 120, 'stone');
      const cols = ['#f4c848', '#f292ae', '#ffffff', '#c8a0f0', '#f08632'];
      for (let i = 0; i < 70; i++) {
        const x = R() * 320, y = 132 + R() * 14, c = cols[Math.floor(R() * cols.length)];
        px(g, x, y, 1, 140 - y + 8, '#3a6a2a'); px(g, x - 1, y - 1, 3, 1, c); px(g, x, y - 2, 1, 3, c); px(g, x, y - 1, 1, 1, '#ffe8a0');
      }
      for (const x of [20, 300]) { px(g, x - 8, 150, 16, 10, '#7a5428'); px(g, x - 9, 148, 18, 3, '#a8742c'); for (let i = 0; i < 6; i++) { const fx = x - 6 + i * 2.4; px(g, fx, 140 - (i % 2) * 3, 1, 9, '#3a6a2a'); px(g, fx - 1, 139 - (i % 2) * 3, 3, 2, cols[i % 5]); } }
      return { L: [{ x: 160, y: 60, c: '#ffc048', r: 30 }, { x: 40, y: 70, c: '#ffb040', r: 12 }, { x: 282, y: 62, c: '#ffb040', r: 12 }], fx: ['dust', 'sparkles'] };
    },

    // ---------- 劍竹幽谷 ----------
    j4b(g, R) {
      P.ditherGrad(g, 0, 140, ['#0a1616', '#122a28', '#1c4038', '#2c5a48']);
      P.moon(g, 160, 18, 7, '#eef6f0', '#a8d8c0');
      // 一道月光從崖頂照進谷底
      alpha(g, 0.12, () => { for (let y = 20; y < 150; y++) { const w = 16 + (y - 20) * 0.5; px(g, 160 - w / 2, y, w, 1, '#e8fff4'); } });
      // 兩側的崖壁
      wall(g, R, 'L', 70, 30, 0, 150, '#0c1a18', '#2e5a48');
      wall(g, R, 'R', 250, 290, 0, 150, '#0c1a18', '#2e5a48');
      // 竹林三層：遠、中、近
      for (let x = 40; x < 290; x += 5 + R() * 5) P.bamboo(g, R, x, 132, 70 + R() * 40, '#1a3a30', 2);
      P.mistBand(g, 70, 130, '#a8d8c0', 0.3, 'bell');
      for (let x = 30; x < 300; x += 12 + R() * 10) P.bamboo(g, R, x, 140, 90 + R() * 40, '#2e5e44', 3);
      // 劍一樣尖的竹葉
      for (let i = 0; i < 60; i++) { const x = 30 + R() * 260, y = 20 + R() * 90, d = R() < 0.5 ? -1 : 1; line(g, x, y, x + d * 6, y + 2, '#4a8a62'); px(g, x + d * 6, y + 2, 1, 1, '#a8e0c0'); }
      // 竹根邊插著斷劍
      P.ground(g, 140, '#1c3028', '#2e4a3a', R, 130);
      for (const [x, h, t] of [[56, 22, -3], [92, 14, 2], [134, 18, -1], [188, 12, 3], [226, 20, -2], [266, 16, 1]]) { P.sword(g, x, 148, h, '#a4b0c0', t); px(g, x + t - 1, 148 - h, 1, 1, '#ffffff'); }
      // 剛冒頭的筍
      for (const [x, s] of [[20, 7], [74, 5], [160, 6], [210, 5], [300, 8], [118, 4]]) {
        for (let k = 0; k < s * 2; k++) { const w = Math.max(1, Math.round(s * (1 - k / (s * 2)))); px(g, x - w / 2, 160 - k, w, 1, k % 4 < 2 ? '#d8ecdc' : '#7aa88e'); }
        px(g, x, 160 - s * 2, 1, 1, '#ffffff');
      }
      return { L: [{ x: 160, y: 18, c: '#e8fff4', r: 16 }, { x: 160, y: 140, c: '#c8f0e0', r: 18 }], fx: ['fog', 'wisps'] };
    },

    // ---------- 銀漢淺灘 ----------
    x4b(g, R) {
      P.ditherGrad(g, 0, 112, ['#040716', '#0a1232', '#162256', '#263876']);
      if (P.milkyWay) P.milkyWay(g, R, 0, 70, 320, 6, 26, '#7888d8', '#e0e4ff');
      P.stars(g, R, 120, 108, '#d8e0ff', '#fff0c8');
      P.peaks(g, R, 112, 16, '#0e1636', { lit: '#1e2a5a', dark: '#080c20', count: 7 });
      // 淹到腳踝的天河：水裡映著星星
      P.water(g, R, 112, 158, '#283a7a', '#0e1840', 230, '#e0e8ff');
      for (let i = 0; i < 70; i++) { const x = R() * 320, y = 114 + R() * 42; px(g, x, y, 1, 1, R() < 0.3 ? '#fff4c8' : '#c8d4ff'); }
      // 一群一群銀色的小魚
      const fish = (x, y, d) => { px(g, x, y, 5, 1, '#d8e4ff'); px(g, x + 1, y - 1, 3, 1, '#a8b8e8'); px(g, d > 0 ? x + 5 : x - 1, y - 1, 1, 3, '#8898d0'); px(g, d > 0 ? x : x + 4, y, 1, 1, '#ffffff'); };
      for (const [cx, cy, n] of [[70, 128, 6], [180, 140, 7], [260, 122, 5], [120, 150, 4]]) for (let i = 0; i < n; i++) fish(cx + (R() - 0.5) * 34, cy + (R() - 0.5) * 10, R() < 0.5 ? 1 : -1);
      // 淺灘上的石頭，有幾顆像星星一樣亮
      for (const [x, y, w] of [[40, 146, 12], [150, 132, 9], [222, 150, 14], [296, 138, 10]]) { P.rock(g, x, y, w, 5, '#3a4a7a'); }
      for (const [x, y] of [[96, 138], [206, 126], [276, 146]]) { P.ditherGlow(g, x, y, 8, '#fff4c8', 0.5); px(g, x - 1, y, 3, 1, '#fffbe0'); px(g, x, y - 1, 1, 3, '#fffbe0'); }
      // 近岸的卵石
      P.ground(g, 158, '#2a3058', '#3e4878', R, 100);
      for (let i = 0; i < 36; i++) ell(g, R() * 320, 162 + R() * 16, 1 + Math.round(R() * 2), 1, R() < 0.5 ? '#5a6498' : '#c8d0f0');
      return { L: [{ x: 230, y: 130, c: '#e0e8ff', r: 18 }, { x: 96, y: 138, c: '#fff4c8', r: 7 }, { x: 206, y: 126, c: '#fff4c8', r: 7 }, { x: 276, y: 146, c: '#fff4c8', r: 7 }], fx: ['sparkles', 'fireflies'] };
    },

    // ---------- 烽燧糧倉 ----------
    h4b(g, R) {
      P.ditherGrad(g, 0, 128, ['#241018', '#4e2420', '#8a4226', '#c87034', '#e8a048']);
      P.ditherGlow(g, 96, 110, 50, '#ffc060', 0.4);
      P.peaks(g, R, 116, 18, '#3a1e1a', { lit: '#5a2e22', dark: '#200e0c', count: 6 });
      // 烽火臺：一縷煙往上飄
      px(g, 30, 64, 22, 64, '#2e1a16'); px(g, 30, 64, 3, 64, '#5a3424'); px(g, 27, 60, 28, 5, '#24120e');
      for (let i = 0; i < 5; i++) px(g, 28 + i * 6, 56, 4, 4, '#24120e');
      alpha(g, 0.4, () => { for (let y = 54; y > 0; y--) { const t = (54 - y) / 54; px(g, 40 + Math.sin(y * 0.12) * 6 + t * 30, y, 3 + t * 8, 1, '#4a3a3a'); } });
      // 塌了一半的圓倉
      const silo = (x, w, h, broken) => {
        for (let y = 0; y < h; y++) px(g, x - w / 2, 128 - y, w, 1, y % 6 ? '#5a3a24' : '#4a2e1c');
        px(g, x + w / 2 - 3, 128 - h, 3, h, '#3a2214');
        for (let k = 0; k < 14; k++) { const ww = Math.round((w / 2 + 3) * (1 - k / 14)); if (broken && k > 6 && k % 2) continue; px(g, x - ww, 128 - h - k, ww * 2, 1, k % 3 ? '#6a4a2a' : '#4a321c'); }
        if (broken) for (let i = 0; i < 4; i++) line(g, x - 4 + i * 3, 128 - h - 4, x - 8 + i * 5, 128 - h - 16, '#3a2214');
      };
      silo(110, 28, 34, false); silo(150, 24, 28, true); silo(270, 30, 36, true);
      // 破旗
      for (const [x, c] of [[190, '#8a2a22'], [228, '#6a2a1e']]) { px(g, x, 84, 2, 46, '#3a2414'); for (let y = 0; y < 18; y++) px(g, x + 2, 86 + y, 12 - (y > 12 ? (y - 12) * 2 : 0) + Math.round(Math.sin(y * 0.6)), 1, c); }
      P.ground(g, 128, '#4a2e1e', '#6a4428', R, 150);
      // 地窖口：裡面排著封好的酒罈
      px(g, 150, 138, 120, 30, '#1e0e0a'); px(g, 146, 134, 128, 5, '#5a3a22'); px(g, 146, 134, 4, 34, '#5a3a22'); px(g, 270, 134, 4, 34, '#5a3a22');
      const jar = (x, y) => { ell(g, x, y, 7, 7, '#7a4a2a'); ell(g, x - 2, y - 2, 3, 3, '#9a6438'); px(g, x - 4, y - 10, 8, 3, '#5a3a22'); ell(g, x, y - 11, 4, 2, '#8a6a4a'); px(g, x - 2, y - 3, 4, 6, '#c03a2a'); px(g, x - 1, y - 1, 2, 1, '#f0c870'); };
      for (let i = 0; i < 7; i++) jar(162 + i * 16, 158);
      P.ditherGlow(g, 210, 152, 30, '#ffb050', 0.28);
      for (const x of [134, 288]) { px(g, x - 6, 140, 12, 4, '#5a4a3a'); px(g, x - 4, 144, 2, 10, '#3a2a1a'); px(g, x + 2, 144, 2, 10, '#3a2a1a'); P.ditherGlow(g, x, 136, 12, '#ff9a30', 0.55); px(g, x - 3, 134, 6, 4, '#ff7a20'); px(g, x - 1, 132, 2, 3, '#ffe060'); }
      for (const [x, y] of [[20, 160], [80, 170], [300, 172]]) P.rock(g, x, y, 14, 6, '#4a3020');
      return { L: [{ x: 96, y: 110, c: '#ffc060', r: 30 }, { x: 134, y: 134, c: '#ff9a30', r: 12 }, { x: 288, y: 134, c: '#ff9a30', r: 12 }, { x: 210, y: 154, c: '#ffb050', r: 14 }], fx: ['embers', 'dust'] };
    },

    // ---------- 瓊花苑 ----------
    w4b(g, R) {
      P.ditherGrad(g, 0, 132, ['#c8d0ec', '#d8dcf0', '#e8e4f0', '#f0eae8']);
      P.ditherGlow(g, 220, 40, 70, '#fff4d0', 0.4);
      P.cloud(g, 20, 30, 90, 16, '#ffffff', '#e8eaf4', '#c8cce0');
      P.cloud(g, 200, 50, 110, 18, '#ffffff', '#e8eaf4', '#c8cce0');
      // 遠處宮闕的飛簷
      if (P.pavilion) { P.pavilion(g, 160, 104, '#f0ecf4', '#6a7aa8'); P.pavilion(g, 60, 100, '#e8e4ee', '#7a8ab0'); }
      P.mistBand(g, 92, 120, '#ffffff', 0.4, 'bell');
      // 白玉欄杆
      px(g, 0, 122, 320, 3, '#f4f2f8'); px(g, 0, 125, 320, 1, '#b8bcd0');
      for (let x = 4; x < 320; x += 18) { px(g, x, 116, 4, 14, '#f8f6fc'); px(g, x + 3, 116, 1, 14, '#c0c4d8'); px(g, x - 1, 114, 6, 2, '#ffffff'); }
      // 瓊花樹：碗大的白花，花蕊淡金
      const tree = (x, h, w) => {
        for (let k = 0; k < h; k++) px(g, x - 2 + Math.round(Math.sin(k * 0.12) * 2), 140 - k, 5, 1, '#5a4a40');
        for (let i = 0; i < 9; i++) disc(g, x + (R() - 0.5) * w, 140 - h + (R() - 0.5) * 22, 8 + Math.round(R() * 5), i % 2 ? '#4a7a5a' : '#5a8a66');
        for (let i = 0; i < 14; i++) {
          const fx = x + (R() - 0.5) * w * 1.1, fy = 140 - h + (R() - 0.5) * 26;
          for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4; px(g, fx + Math.cos(a) * 2.4 - 1, fy + Math.sin(a) * 2.4 - 1, 2, 2, j % 2 ? '#f8f6ee' : '#ffffff'); }
          px(g, fx - 1, fy - 1, 2, 2, '#f0c860');
        }
      };
      tree(30, 74, 64); tree(290, 80, 68); tree(212, 56, 44);
      // 玉鶴
      const crane = (x, y, d) => { line(g, x, y, x, y + 12, '#4a4a4a'); line(g, x + 2, y, x + 2, y + 12, '#4a4a4a'); ell(g, x + 1, y - 3, 6, 4, '#f4f6f0'); px(g, x + (d > 0 ? 4 : -8), y - 6, 6, 2, '#2a2a2a'); line(g, x + d * 3, y - 6, x + d * 4, y - 16, '#f4f6f0', 2); px(g, x + d * 4 - 1, y - 18, 3, 3, '#f4f6f0'); px(g, x + d * 4, y - 19, 2, 1, '#d83a2a'); line(g, x + d * 5, y - 17, x + d * 9, y - 16, '#c8a050'); };
      crane(110, 134, 1); crane(250, 138, -1);
      P.ground(g, 140, '#c8d4cc', '#b0c0b8', R, 90, 'stone');
      // 掉在地上的花瓣
      for (let i = 0; i < 40; i++) px(g, R() * 320, 144 + R() * 34, 2, 1, R() < 0.7 ? '#ffffff' : '#f0e0b0');
      return { L: [{ x: 220, y: 40, c: '#fff4d0', r: 34 }, { x: 30, y: 70, c: '#fffbe8', r: 14 }, { x: 290, y: 64, c: '#fffbe8', r: 14 }], fx: ['petals', 'sparkles'] };
    },

    // ---------- 沉鐵海溝 ----------
    gx4b(g, R) {
      P.ditherGrad(g, 0, 180, ['#0a1e34', '#081628', '#050e1c', '#030812', '#02050a']);
      // 從上面斜斜照下來、越往下越淡的光
      for (const [x0, w] of [[90, 18], [150, 12], [210, 22]]) alpha(g, 0.1, () => { for (let y = 0; y < 120; y++) px(g, x0 + y * 0.3, y, w * (1 - y / 150), 1, '#8ac8e8'); });
      // 海溝兩側的岩壁
      wall(g, R, 'L', 90, 40, 0, 160, '#0e2032', '#3a7a9a');
      wall(g, R, 'R', 236, 280, 0, 160, '#0e2032', '#3a7a9a');
      for (const [x, y, w] of [[18, 60, 20], [40, 104, 16], [300, 76, 22], [276, 120, 14]]) P.rock(g, x, y, w, 7, '#16304a');
      // 從看不見的地方垂下來的錨鏈和大鐵錨
      if (P.chain) P.chain(g, 196, 0, 112, '#5a4a3e');
      const ax = 196, ay = 112;
      px(g, ax - 3, ay, 6, 34, '#4a3a30'); px(g, ax - 3, ay, 2, 34, '#7a5e48');
      px(g, ax - 14, ay + 6, 28, 4, '#4a3a30'); px(g, ax - 14, ay + 6, 28, 1, '#7a5e48');
      for (const d of [-1, 1]) { for (let k = 0; k < 18; k++) px(g, ax + d * (2 + k), ay + 40 - Math.round(Math.sqrt(k) * 4), 3, 3, '#4a3a30'); px(g, ax + d * 20 - (d > 0 ? 2 : 0), ay + 22, 4, 6, '#5a463a'); }
      ell(g, ax, ay - 2, 5, 4, '#4a3a30'); ell(g, ax, ay - 2, 3, 2, '#03070c');
      // 錨爪底下的鐵箱
      px(g, 216, 148, 22, 12, '#3a3428'); px(g, 216, 148, 22, 2, '#6a5a40'); px(g, 225, 152, 4, 4, '#a88a48');
      // 地面和岩上的黑海參
      P.ground(g, 156, '#081420', '#10243a', R, 120);
      for (const [x, y, w] of [[40, 160, 22], [120, 164, 16], [280, 160, 24], [150, 172, 18]]) P.rock(g, x, y, w, 8, '#0e1e30');
      const cuke = (x, y, d) => { line(g, x, y, x + d * 10, y - 3, '#16181e', 4); for (let i = 1; i < 5; i++) px(g, x + d * i * 2.2, y - 1 - i * 0.6, 1, 1, '#7a8494'); px(g, x + d * 2, y + 2, 6, 1, '#4a5260'); };
      for (const [x, y, d] of [[34, 152, 1], [52, 156, -1], [116, 158, 1], [272, 152, 1], [292, 156, -1], [12, 56, 1], [36, 100, 1], [296, 72, -1], [272, 116, -1]]) cuke(x, y, d);
      // 會發光的小東西
      for (let i = 0; i < 30; i++) { const x = R() * 320, y = 20 + R() * 140; px(g, x, y, 1, 1, R() < 0.5 ? '#6ad8ff' : '#a8f0e0'); }
      return { L: [{ x: 150, y: 20, c: '#8ac8e8', r: 30 }, { x: 226, y: 150, c: '#c8a860', r: 8 }], fx: ['wispsBlue'] };
    },

    // ---------- 素影林 ----------
    jy4b(g, R) {
      P.ditherGrad(g, 0, 142, ['#d8dade', '#e4e4e4', '#ecebe6', '#f2f0ea']);
      // 好幾層白樹：越遠越淡，樹下沒有影子
      const tree = (x, base, h, trunk, leaf, fruit) => {
        for (let k = 0; k < h; k++) px(g, x - 2 + Math.round(Math.sin(k * 0.1 + x) * 1.5), base - k, 4, 1, trunk);
        for (let i = 0; i < 4; i++) { const a = 0.5 + i * 0.7; line(g, x, base - h * 0.6 - i * 4, x + Math.cos(a) * h * 0.45 * (i % 2 ? 1 : -1), base - h * 0.75 - i * 5, trunk, 2); }
        for (let i = 0; i < 7; i++) disc(g, x + (R() - 0.5) * h * 0.9, base - h + (R() - 0.5) * h * 0.35, Math.round(h * (0.13 + R() * 0.08)), leaf);
        if (fruit) for (let i = 0; i < 6; i++) { const fx = x + (R() - 0.5) * h * 0.8, fy = base - h + 6 + R() * h * 0.3; px(g, fx, fy - 2, 1, 2, trunk); ell(g, fx, fy + 1, 2, 2, fruit); px(g, fx - 1, fy, 1, 1, '#ffffff'); }
      };
      for (let x = 10; x < 320; x += 26 + R() * 14) tree(x, 116, 50 + R() * 20, '#d4d4d0', '#e0e0dc', null);
      P.mistBand(g, 80, 124, '#ffffff', 0.4, 'bell');
      for (const [x, h] of [[30, 96], [96, 80], [244, 88], [298, 100]]) tree(x, 142, h, '#bcbab2', '#d8d6ce', '#f8f4e2');
      P.ground(g, 142, '#e8e6e0', '#d8d6ce', R, 60);
      // 石桌、茶壺、兩只茶杯（一杯滿、一杯空）
      const tx = 168, ty = 150;
      px(g, tx - 26, ty - 4, 52, 5, '#a8a8a0'); px(g, tx - 26, ty - 4, 52, 1, '#c8c8c0'); px(g, tx - 6, ty + 1, 12, 14, '#909088'); px(g, tx - 12, ty + 14, 24, 3, '#a0a098');
      for (const x of [tx - 40, tx + 40]) { ell(g, x, ty + 10, 7, 3, '#a8a8a0'); px(g, x - 4, ty + 10, 8, 6, '#909088'); }
      ell(g, tx - 10, ty - 9, 6, 5, '#7a8a8a'); px(g, tx - 13, ty - 15, 6, 2, '#6a7a7a'); line(g, tx - 4, ty - 9, tx + 1, ty - 13, '#7a8a8a', 2); px(g, tx - 17, ty - 11, 2, 4, '#6a7a7a');
      for (const [x, full] of [[tx + 8, true], [tx + 18, false]]) { px(g, x - 3, ty - 9, 6, 5, '#f4f2ea'); px(g, x - 3, ty - 9, 6, 1, '#c8c4b8'); if (full) { px(g, x - 2, ty - 9, 4, 1, '#c8b880'); alpha(g, 0.6, () => { px(g, x - 1, ty - 13, 1, 2, '#ffffff'); px(g, x, ty - 15, 1, 2, '#ffffff'); }); } }
      // 掉在地上的白果
      for (const [x, y] of [[60, 162], [92, 170], [230, 166], [270, 158], [140, 174]]) { ell(g, x, y, 2, 2, '#f8f4e2'); px(g, x - 1, y - 1, 1, 1, '#ffffff'); }
      return { L: [{ x: 168, y: 140, c: '#ffffff', r: 20 }], fx: ['sparkles'] };
    },
  });
})();
