// ============================================================
//  v45view：準備和營業的時候，可以切換看客棧的五個地方
//     門前｜一樓｜二樓｜後院｜田地
//   ・門前：門面跟著客棧等級換樣子，街上有路人。快上門的客人會先在街上走過來，
//           走進門的那一刻就是他出現在大堂門口的那一刻；吃完的客人從門口走出去。
//   ・後院：排「休息」的人各做各的事（LIFE 的招牌動作，每個人不一樣）。
//   ・田地：每塊田照作物和生長進度畫；排「農活」的人在田裡翻土、澆水、拔草、看作物。
//   ・一樓、二樓還是原本的畫面（UI.floor2）。
//   只換畫面，不改經營的結果。背景畫在離屏畫布上，天色或等級變了才重畫。
//   像素美術風格對齊 v43bg（仙俠山水像素：Bayer 4×4 抖動漸層、色相偏移明暗、
//   層巒山嵐、飛簷翹角古建、雕花石燈、錦鯉蓮池、精繪農作與竹籬）。
// ============================================================
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const R = Math.round, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
  const r = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R(x), R(y), R(w), R(h)); };
  const rgb = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const hex = (a) => '#' + a.map(v => clamp(R(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); t = clamp(t, 0, 1); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  // 色相偏移明暗（對齊 v43bg：暗部偏冷靛、亮部偏暖象牙，避免死黑死白）
  const shade = (c, amt) => {
    const [cr, cg, cb] = rgb(c);
    if (amt < 0) {
      const t = -amt;
      return hex([cr * (1 - t * 0.85) + 12 * t, cg * (1 - t * 0.78) + 14 * t, cb * (1 - t * 0.62) + 28 * t]);
    }
    const t = amt;
    return hex([cr + (252 - cr) * t * 0.92, cg + (246 - cg) * t * 0.88, cb + (228 - cb) * t * 0.78]);
  };
  const dk = (c, t = 0.22) => shade(c, -t), lt = (c, t = 0.22) => shade(c, t);
  const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  const disc = (g, cx, cy, rad, c) => { rad = Math.max(1, R(rad)); cx = R(cx); cy = R(cy); g.fillStyle = c; for (let dy = -rad; dy <= rad; dy++) { const w = R(Math.sqrt(rad * rad - dy * dy)); g.fillRect(cx - w, cy + dy, w * 2 + 1, 1); } };
  const oval = (g, cx, cy, rx, ry, c) => { cx = R(cx); cy = R(cy); rx = Math.max(1, R(rx)); ry = Math.max(1, R(ry)); g.fillStyle = c; for (let dy = -ry; dy <= ry; dy++) { const w = R(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry)))); g.fillRect(cx - w, cy + dy, w * 2 + 1, 1); } };
  const T = () => (typeof ANIM !== 'undefined' ? ANIM.t : performance.now() / 1000);

  // ---------- Bayer 4×4 抖動與 v43bg 像素工具 ----------
  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  const ditherGrad = (g, y0, y1, stops, x0 = 0, w = 320) => {
    y0 = R(y0); y1 = R(y1); x0 = R(x0); w = R(w);
    const h = Math.max(1, y1 - y0), segs = stops.length - 1;
    for (let y = y0; y < y1; y++) {
      const u = ((y - y0) / h) * segs;
      const i = Math.min(segs - 1, Math.floor(u));
      const f = u - i, c0 = stops[i], c1 = stops[i + 1];
      if (f < 0.06) { g.fillStyle = c0; g.fillRect(x0, y, w, 1); continue; }
      if (f > 0.94) { g.fillStyle = c1; g.fillRect(x0, y, w, 1); continue; }
      const row = BAYER4[y & 3], lv = f * 16;
      g.fillStyle = c0; g.fillRect(x0, y, w, 1);
      g.fillStyle = c1;
      for (let x = x0; x < x0 + w; x++) if (lv > row[x & 3]) g.fillRect(x, y, 1, 1);
    }
  };
  const mistBand = (g, y0, y1, color, maxAlpha = 0.36, mode = true) => {
    if (typeof PXBG43 !== 'undefined' && PXBG43.mistBand) { PXBG43.mistBand(g, y0, y1, color, maxAlpha, mode); return; }
    y0 = R(y0); y1 = R(y1); const h = Math.max(1, y1 - y0);
    g.save(); g.fillStyle = color;
    for (let y = y0; y < y1; y++) {
      let t = (y - y0) / h;
      t = mode === 'bell' ? Math.sin(t * PI) : mode ? t : (1 - t);
      const d = t * t * maxAlpha * 16; if (d < 0.4) continue;
      const row = BAYER4[y & 3]; g.globalAlpha = Math.min(0.6, 0.2 + t * 0.35);
      for (let x = 0; x < 320; x++) if (d > row[x & 3]) g.fillRect(x, y, 1, 1);
    }
    g.restore();
  };
  const ditherGlow = (g, cx, cy, rad, color, strength = 0.48) => {
    if (typeof PXBG43 !== 'undefined' && PXBG43.ditherGlow) { PXBG43.ditherGlow(g, cx, cy, rad, color, strength); return; }
    cx = R(cx); cy = R(cy); rad = R(rad); if (rad < 2) return;
    g.save(); g.fillStyle = color; const r2 = rad * rad;
    for (let dy = -rad; dy <= rad; dy++) {
      const y = cy + dy; if (y < 0 || y >= 180) continue;
      const row = BAYER4[y & 3], dxMax = Math.floor(Math.sqrt(r2 - dy * dy));
      for (let dx = -dxMax; dx <= dxMax; dx++) {
        const x = cx + dx; if (x < 0 || x >= 320) continue;
        const d = Math.sqrt(dx * dx + dy * dy) / rad, fall = (1 - d) * (1 - d) * strength;
        if (fall * 16 > row[x & 3]) { g.globalAlpha = Math.min(0.45, 0.16 + fall * 0.35); g.fillRect(x, y, 1, 1); }
      }
    }
    g.restore();
  };
  // 每幀用的 Bayer 抖動暖光快取（60fps 不卡、不出現生硬同心圓）
  const glowSprites = {};
  const glow = (g, x, y, rad, c, a) => {
    rad = Math.max(4, R(rad));
    const key = rad + '|' + c;
    let sp = glowSprites[key];
    if (!sp) {
      const sz = rad * 2 + 2;
      sp = glowSprites[key] = document.createElement('canvas');
      sp.width = sz; sp.height = sz;
      const sg = sp.getContext('2d'), r2 = rad * rad;
      sg.fillStyle = c;
      for (let dy = -rad; dy <= rad; dy++) {
        const py = rad + 1 + dy, row = BAYER4[py & 3], dxMax = Math.floor(Math.sqrt(r2 - dy * dy));
        for (let dx = -dxMax; dx <= dxMax; dx++) {
          const px = rad + 1 + dx, d = Math.sqrt(dx * dx + dy * dy) / rad;
          const fall = (1 - d) * (1 - d) * 0.85;
          if (fall * 16 > row[px & 3]) {
            sg.globalAlpha = Math.min(0.85, 0.25 + fall * 0.7);
            sg.fillRect(px, py, 1, 1);
          }
        }
      }
    }
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = clamp(a * 4.2, 0, 0.85);
    g.drawImage(sp, R(x) - rad - 1, R(y) - rad - 1);
    g.restore();
  };

  const pxLine = (g, x0, y0, x1, y1, c, thick = 1) => {
    x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy; g.fillStyle = c;
    while (true) {
      g.fillRect(x0, y0, thick, thick);
      if (x0 === x1 && y0 === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  };
  const speckle = (g, Rn, x0, y0, w, h, c, n) => { g.fillStyle = c; for (let i = 0; i < n; i++) g.fillRect(R(x0 + Rn() * w), R(y0 + Rn() * h), 1 + (Rn() < 0.35 ? 1 : 0), 1); };

  // ---------- 季節、天色 ----------
  const SEAS = [
    // 春：青翠嫩草、粉櫻桃花、青綠遠山
    { grass: '#6ea252', grass2: '#8ec268', grassD: '#4c7a3c', leafD: '#306636', leaf: '#4c9048', leaf2: '#7cc064', accent: '#f6b4c8', accent2: '#ffe4ee', hill: '#6e96a2', hill2: '#4e7c6c', road: '#b89e78', flower: ['#f8c4d4', '#fff4c0', '#ffffff'] },
    // 夏：濃蔭深綠、青碧遠山、暖土街面
    { grass: '#4f8c42', grass2: '#6eb056', grassD: '#326630', leafD: '#1e502a', leaf: '#347a3a', leaf2: '#5ea84e', accent: '#7ed068', accent2: '#a8e482', hill: '#548486', hill2: '#3a6a58', road: '#b2986e', flower: ['#fff2a0', '#a8d8f0', '#f4a8b8'] },
    // 秋：金黃楓紅、暖褐遠山、落葉遍地
    { grass: '#9e8e4c', grass2: '#bea65a', grassD: '#766434', leafD: '#84341a', leaf: '#c45e24', leaf2: '#e89c32', accent: '#f6c84c', accent2: '#d84228', hill: '#8e7c64', hill2: '#745e46', road: '#ad9068', flower: ['#e89a30', '#d05428', '#f2cf5c'] },
    // 冬：銀裝素裹、青灰寒山、霜雪街面
    { grass: '#cfd9e2', grass2: '#edf3f8', grassD: '#9aa8b8', leafD: '#667484', leaf: '#9eabba', leaf2: '#dde6ee', accent: '#ffffff', accent2: '#eaf2fa', hill: '#9aaab8', hill2: '#7a8c9c', road: '#bebfb8', flower: ['#ffffff', '#dce8f2', '#eef4fa'] },
  ];
  const SOIL = '#6e4c32';
  const isNight = (min) => min >= 19 * 60 || min < 6 * 60;
  const isDusk = (min) => min >= 17 * 60 || min < 6 * 60;
  const isDawn = (min) => min >= 6 * 60 && min < 8 * 60;
  const darkA = (min) => { const h = min / 60; return h >= 17 ? Math.min(0.42, (h - 17) * 0.15) : h < 6 ? 0.42 : h < 7.5 ? Math.max(0, 0.42 - (h - 6) * 0.28) : 0; };

  // 多段色帶 Bayer 抖動天空（對齊 v43bg 仙俠天色）
  const skyStops = (e) => {
    const h = e.min / 60;
    let stops;
    if (h >= 19 || h < 6) stops = ['#0b1330', '#16244c', '#243a68', '#344e7a'];
    else if (h >= 17) stops = ['#2c3460', '#6a4c74', '#c46e66', '#f2a868', '#fae0a8'];
    else if (h < 8) stops = ['#4a7cb8', '#7aaad6', '#c2d8e4', '#f2d0a2', '#fce8be'];
    else stops = ['#4f8bc6', '#72aedc', '#a2d0ec', '#d8e8ec', '#f2ead4'];
    if (e.season === 2 && h >= 8 && h < 17) stops = ['#588ab8', '#82b0d2', '#b8d2dc', '#e4dec6', '#f2e0be'];
    if (e.season === 3 && h >= 8 && h < 17) stops = ['#688ca8', '#8eadc4', '#b8ccd8', '#dce4ea', '#eef2f4'];
    if (e.weather === 'cloudy') stops = stops.map((c, i) => mix(c, i < 2 ? '#788492' : '#bcc4cc', 0.52));
    if (e.weather === 'rain') stops = stops.map((c, i) => mix(c, i < 2 ? '#3e4c60' : '#748296', 0.7));
    if (e.weather === 'snow') stops = stops.map((c, i) => mix(c, i < 2 ? '#8c98a8' : '#d2dae2', 0.68));
    return stops;
  };
  const pxCloud = (g, x, y, w, h, cTop, cMid, cBot) => {
    if (typeof PXBG43 !== 'undefined' && PXBG43.cloud) { PXBG43.cloud(g, x, y, w, h, cTop, cMid, cBot); return; }
    r(g, x, y, w, 3, cMid); r(g, x + 3, y - 2, w - 8, 2, cTop); r(g, x + 2, y + 3, w - 5, 1, cBot);
  };
  const paintSky = (g, e, y1, Rn) => {
    const stops = skyStops(e), night = isNight(e.min), dusk = isDusk(e.min) && !night, wet = e.weather === 'rain' || e.weather === 'snow';
    ditherGrad(g, 0, y1, stops);
    if (night && !wet) {
      if (typeof PXBG43 !== 'undefined' && PXBG43.stars) PXBG43.stars(g, Rn, 46, y1 * 0.82, '#c8d6ff', '#ffe8b4');
      else for (let i = 0; i < 32; i++) r(g, Rn() * 320, Rn() * y1 * 0.8, 1, 1, Rn() < 0.3 ? '#ffffff' : '#c8d6ff');
      if (typeof PXBG43 !== 'undefined' && PXBG43.moon) PXBG43.moon(g, 282, 16, 7, '#faf4dc', '#d4e2ff', stops[1]);
      else { ditherGlow(g, 282, 16, 18, '#d4e2ff', 0.42); disc(g, 282, 16, 6, '#faf4dc'); }
    } else if (!night && e.weather === 'sunny') {
      const sy = dusk ? Math.min(y1 - 14, 34) : isDawn(e.min) ? 24 : 16;
      const sx = dusk ? 276 : 284;
      const sunCore = dusk ? '#ffe4a8' : '#fffbe0', sunHalo = dusk ? '#ffaa64' : '#fff2c2';
      ditherGlow(g, sx, sy, 22, sunHalo, 0.48);
      ditherGlow(g, sx, sy, 12, sunCore, 0.58);
      disc(g, sx, sy, 6, sunCore);
      disc(g, sx - 1, sy - 1, 3, '#ffffff');
    }
    const n = e.weather === 'sunny' ? 2 : 4;
    const cTop = night ? mix(stops[1], '#7e94bc', 0.45) : dusk ? '#ffdfc0' : wet ? mix(stops[2], '#dce4ec', 0.45) : '#ffffff';
    const cMid = night ? mix(stops[1], '#4c6288', 0.45) : dusk ? '#e49c88' : wet ? mix(stops[1], '#b8c4d0', 0.4) : '#e8f0f6';
    const cBot = night ? stops[0] : dusk ? '#9e6274' : wet ? mix(stops[0], '#8a98a8', 0.45) : '#c2d2e2';
    for (let i = 0; i < n; i++) {
      const cx = (i === 0 ? 18 : i === 1 ? 192 : R(Rn() * 250)) + R((Rn() - 0.5) * 32);
      const cy = 12 + R(Rn() * Math.max(8, y1 * 0.34));
      pxCloud(g, cx, cy, 42 + R(Rn() * 28), 8 + R(Rn() * 4), cTop, cMid, cBot);
    }
  };

  // 仙俠層巒疊嶂（使用 PXBG43.peaks 帶受光／背光皴法＋山腳薄霧＋遠山亭松）
  const paintPeaks = (g, Rn, baseY, amp, col, e, opts = {}) => {
    const night = isNight(e.min), dusk = isDusk(e.min) && !night;
    let c = col;
    if (night) c = mix(c, '#16223e', 0.62);
    else if (dusk) c = mix(c, '#6a4864', 0.42);
    else if (e.weather === 'rain') c = mix(c, '#4c5c6c', 0.42);
    const mistCol = night ? '#4a6484' : dusk ? '#e4a688' : e.season === 3 ? '#e4ecf2' : '#e4e8dc';
    if (typeof PXBG43 !== 'undefined' && PXBG43.peaks) {
      PXBG43.peaks(g, Rn, baseY, amp, c, Object.assign({
        lit: shade(c, 0.22), dark: shade(c, -0.24),
        mist: mistCol, mistH: Math.max(8, R(amp * 0.42)), mistA: opts.mistA || 0.36,
        count: opts.count || 5, sharp: opts.sharp || 1.25, extra: opts.extra || 34,
        snow: e.season === 3 ? '#edf4fa' : null,
        pavLight: night || dusk ? '#ffe088' : null,
      }, opts));
    } else {
      let h = amp * 0.6;
      for (let x = 0; x < 320; x += 2) { h = clamp(h + (Rn() - 0.5) * 3.2, amp * 0.25, amp); r(g, x, baseY - h, 2, 140 - (baseY - h), c); }
    }
  };

  // 仙俠層次季節古樹（根部地影、曲幹紋理、分岔樹枝、四階葉團＋花簇／楓紅／積雪）
  const tree = (g, Rn, x, y, h, s, season = 0) => {
    x = R(x); y = R(y); h = R(h);
    const trunk = '#4c3222', tHi = '#6e4c36', tLo = '#2a1a12';
    // 樹底柔和接地影
    g.fillStyle = 'rgba(20,16,12,0.22)';
    oval(g, x, y + 1, Math.max(5, R(h * 0.26)), Math.max(2, R(h * 0.06)), 'rgba(20,16,12,0.22)');
    // 盤根與微曲漸細樹幹
    const trunkH = R(h * 0.64), baseW = Math.max(3, R(h * 0.1));
    r(g, x - (baseW >> 1) - 1, y - 1, baseW + 3, 2, tLo);
    for (let k = 0; k < trunkH; k++) {
      const u = k / Math.max(1, trunkH);
      const w = Math.max(2, R(baseW * (1.2 - u * 0.55)));
      const cx = R(x + Math.sin(u * 2.3 + x * 0.1) * 1.4);
      r(g, cx - (w >> 1), y - k, w, 1, trunk);
      r(g, cx - (w >> 1), y - k, 1, 1, tHi);
      r(g, cx - (w >> 1) + w - 1, y - k, 1, 1, tLo);
    }
    pxLine(g, x, y - h * 0.48, x - h * 0.24, y - h * 0.72, trunk, 2);
    pxLine(g, x, y - h * 0.45, x + h * 0.25, y - h * 0.7, trunk, 2);
    pxLine(g, x, y - h * 0.56, x + h * 0.04, y - h * 0.82, tLo, 1);

    // 多團層次葉叢（底影 → 深葉 → 主葉 → 受光頂葉 → 季節亮點）
    const blobs = [];
    const cnt = h >= 50 ? 11 : 8;
    for (let i = 0; i < cnt; i++) {
      const ang = (i / cnt) * PI * 2 + Rn() * 0.42;
      const dist = (i === 0 ? 0.04 : (0.15 + Rn() * 0.22)) * h;
      blobs.push({
        cx: R(x + Math.cos(ang) * dist * 1.18),
        cy: R(y - h * 0.76 + Math.sin(ang) * dist * 0.62),
        r: Math.max(3, R(h * (0.14 + Rn() * 0.08))),
      });
    }
    const deep = dk(s.leafD, 0.28);
    for (const b of blobs) disc(g, b.cx, b.cy + 2, b.r, deep);
    for (const b of blobs) disc(g, b.cx, b.cy + 1, b.r, s.leafD);
    for (const b of blobs) disc(g, b.cx - 1, b.cy - 1, Math.max(2, R(b.r * 0.85)), s.leaf);
    for (const b of blobs) {
      if (b.cy < y - h * 0.68) disc(g, b.cx - 1, b.cy - Math.max(1, R(b.r * 0.34)), Math.max(1, R(b.r * 0.56)), s.leaf2);
    }
    // 季節點綴：春桃花簇、秋金紅楓點、冬枝頭積雪
    if (season === 0) {
      for (let i = 0; i < R(h * 0.36); i++) {
        const b = blobs[i % blobs.length];
        const px = b.cx + R((Rn() - 0.5) * b.r * 1.4), py = b.cy + R((Rn() - 0.65) * b.r * 1.2);
        r(g, px, py, 2, 1, Rn() < 0.35 ? s.accent2 : s.accent);
        if (Rn() < 0.35) r(g, px, py - 1, 1, 1, s.accent2);
      }
    } else if (season === 2) {
      for (let i = 0; i < R(h * 0.34); i++) {
        const b = blobs[i % blobs.length];
        const px = b.cx + R((Rn() - 0.5) * b.r * 1.4), py = b.cy + R((Rn() - 0.6) * b.r * 1.2);
        r(g, px, py, 2, 1, Rn() < 0.45 ? s.accent : s.accent2);
      }
    } else if (season === 3) {
      for (const b of blobs) {
        if (b.cy < y - h * 0.7) {
          oval(g, b.cx - 1, b.cy - Math.max(1, R(b.r * 0.45)), Math.max(2, R(b.r * 0.7)), Math.max(1, R(b.r * 0.32)), '#f4f8fc');
        }
      }
    } else {
      for (let i = 0; i < R(h * 0.2); i++) {
        const b = blobs[i % blobs.length];
        r(g, b.cx + R((Rn() - 0.5) * b.r), b.cy - R(Rn() * b.r * 0.6), 1, 1, s.accent);
      }
    }
  };

  // 精緻像素宮燈（對齊 v43bg.P.lantern：金蓋、弧形燈身、亮芯、流蘇）
  const lantern = (g, x, y, big, c, lit = true) => {
    x = R(x); y = R(y);
    const hi = lt(c, 0.38), lo = dk(c, 0.32), core = lit ? '#fff8d4' : lt(c, 0.2), gold = '#e8be50', rope = '#2c1a10';
    r(g, x, y - 3, 1, 3, rope);
    if (big) {
      r(g, x - 2, y - 1, 5, 1, gold);
      r(g, x - 3, y, 7, 7, lo);
      r(g, x - 2, y, 5, 7, c);
      r(g, x - 3, y + 1, 7, 5, c);
      r(g, x - 1, y + 1, 3, 5, hi);
      r(g, x, y + 2, 1, 3, core);
      r(g, x - 3, y + 3, 7, 1, 'rgba(40,14,10,0.22)');
      r(g, x - 2, y + 7, 5, 1, gold);
      r(g, x, y + 8, 1, 2, gold);
      r(g, x, y + 10, 1, 2, c);
    } else {
      r(g, x - 1, y - 1, 3, 1, gold);
      r(g, x - 2, y, 5, 5, lo);
      r(g, x - 1, y, 3, 5, c);
      r(g, x - 2, y + 1, 5, 3, c);
      r(g, x - 1, y + 1, 3, 3, hi);
      r(g, x, y + 2, 1, 1, core);
      r(g, x - 1, y + 5, 3, 1, gold);
      r(g, x, y + 6, 1, 2, c);
    }
  };

  // 雕花石燈籠（對齊 v43bg.P.stoneLantern）
  const stoneLantern = (g, x, y, lit) => {
    x = R(x); y = R(y);
    const c = '#96948c', hi = lt(c, 0.26), lo = dk(c, 0.32), deep = dk(c, 0.48);
    oval(g, x, y + 1, 7, 2, 'rgba(20,16,12,0.24)');
    r(g, x - 5, y - 2, 11, 2, lo);
    r(g, x - 4, y - 3, 9, 1, c);
    r(g, x - 3, y - 4, 7, 1, hi);
    // 雕柱
    r(g, x - 1, y - 11, 3, 7, c);
    r(g, x - 1, y - 11, 1, 7, hi);
    r(g, x + 1, y - 11, 1, 7, lo);
    // 燈室底台
    r(g, x - 4, y - 12, 9, 1, lo);
    r(g, x - 4, y - 13, 9, 1, hi);
    // 燈室與窗欞
    r(g, x - 3, y - 18, 7, 5, c);
    r(g, x - 2, y - 17, 5, 3, lit ? '#ffde84' : '#58564e');
    if (lit) { r(g, x - 1, y - 16, 3, 2, '#fff8dc'); r(g, x, y - 16, 1, 1, '#ffffff'); }
    r(g, x, y - 17, 1, 3, deep);
    // 翹角石笠頂與寶珠
    r(g, x - 6, y - 19, 13, 1, deep);
    r(g, x - 6, y - 20, 13, 1, lo);
    r(g, x - 4, y - 22, 9, 2, c);
    r(g, x - 4, y - 22, 5, 1, hi);
    r(g, x - 2, y - 23, 5, 1, hi);
    r(g, x, y - 25, 1, 2, hi);
  };

  // 多切面景觀石
  const pxRock = (g, x, y, w, h, c = '#7c7870') => {
    if (typeof PXBG43 !== 'undefined' && PXBG43.rock) { PXBG43.rock(g, x, y, w, h, c); return; }
    oval(g, x, y - h / 2, w / 2, h / 2, c);
  };

  const weatherFx = (g, e) => {
    const t = T();
    if (e.weather === 'rain') {
      g.fillStyle = 'rgba(204,224,242,0.52)';
      for (let i = 0; i < 48; i++) {
        const x = ((i * 37 + Math.floor(t * 32) * 3 + (i * i) % 23) % 330) - 5;
        const y = ((i * 53 + Math.floor(t * 32) * 11) % 190) - 5;
        g.fillRect(x, y, 1, 3);
      }
    } else if (e.weather === 'snow') {
      g.fillStyle = 'rgba(255,255,255,0.88)';
      for (let i = 0; i < 38; i++) {
        const x = (i * 41 + R(Math.sin(t * 0.8 + i) * 4) + 320) % 320;
        const y = (i * 29 + Math.floor(t * 9 + i * 3)) % 180;
        g.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
      }
    }
  };
  const lightFx = (g, e) => {
    const a = darkA(e.min);
    if (a > 0) { g.fillStyle = `rgba(18,18,52,${a})`; g.fillRect(0, 0, 320, 180); }
  };

  // ---------- 背景快取 ----------
  const cache = {};
  const bg = (name, key, paint) => {
    let c = cache[name];
    if (!c) { c = cache[name] = { cv: document.createElement('canvas'), key: null, meta: {} }; c.cv.width = 320; c.cv.height = 180; }
    if (c.key !== key) { const g = c.cv.getContext('2d'); g.clearRect(0, 0, 320, 180); c.meta = paint(g) || {}; c.key = key; c.out = null; }
    return c;
  };
  const envKey = (e) => [e.lv, e.season, e.weather, sceneSkyColor(e.min), isDusk(e.min) ? 1 : 0, isNight(e.min) ? 1 : 0].join('|');
  const env = (opts) => {
    const live = !opts.idleWorkers && !!(Sim.active || Sim.finished);
    return { live, min: opts.min != null ? opts.min : Sim.t, lv: clamp(G.innLevel || 1, 1, 6), season: State.season(), weather: G.weather || 'sunny' };
  };
  // 現實時間的倍率：營業中跟著倍速走，暫停就停
  const pace = (e) => (e.live && Sim.active && !Sim.finished ? (Sim.paused ? 0 : (Sim.speed || 1)) : 1);

  // ---------- 門面規格（門前、後院的牆共用） ----------
  const GY = 134, DX = 160;
  const FAC = [null,
    { w: 112, h1: 42, n1: 13, roof: 'thatch', wall: '#b89464', beam: '#644226', door: 20, dh: 24 },
    { w: 138, h1: 44, n1: 11, roof: 'tile',   wall: '#d8c6a4', beam: '#784828', door: 22, dh: 26 },
    { w: 168, h1: 46, n1: 11, roof: 'tile',   wall: '#e0cfa8', beam: '#8e3024', door: 26, dh: 28 },
    { w: 184, h1: 46, n1: 12, h2: 24, n2: 11, roof: 'tile',   wall: '#e6d5b2', beam: '#922c22', door: 28, dh: 28 },
    { w: 204, h1: 48, n1: 12, h2: 26, n2: 12, roof: 'tile', gold: true, wall: '#ecdbb6', beam: '#a62c20', door: 30, dh: 30 },
    { w: 212, h1: 48, n1: 12, h2: 24, n2: 10, h3: 14, n3: 11, roof: 'jade', gold: true, wall: '#f4ecd8', beam: '#b23828', door: 30, dh: 30 },
  ];
  const ROOF = {
    thatch: ['#685028', '#9c7e42', '#c4a45a', '#dfc074'],
    tile:   ['#242028', '#3e3640', '#584e58', '#786c74'],
    jade:   ['#16444a', '#246e72', '#3aa09a', '#74d6c4'],
  };

  // 精緻古建屋頂（茅草蓬鬆垂鬚／青黛舉折瓦楞＋滴水＋飛簷翹角＋吻獸／琉璃金脊）
  const roof = (g, cx, y, w, n, kind, gold, ornate = false) => {
    cx = R(cx); y = R(y); w = R(w); n = R(n);
    const pal = ROOF[kind];
    if (kind === 'thatch') {
      // 茅草頂：分層乾草束、鋸齒垂簷與壓脊木桿
      for (let k = 0; k < n; k++) {
        const cw = R(w - k * 5.2);
        const lx = cx - (cw >> 1), py = y - k;
        r(g, lx, py, cw, 1, k === 0 ? pal[0] : k < 3 ? pal[1] : k < n - 2 ? pal[2] : pal[1]);
        for (let vx = lx + 1; vx < lx + cw - 1; vx++) {
          const h = ((vx * 17 + k * 31) & 7);
          if (h === 0 || (k > 1 && h === 3)) r(g, vx, py, 1, 1, pal[3]);
          else if (h === 5) r(g, vx, py, 1, 1, pal[0]);
        }
      }
      // 茅草蓬鬆下垂邊緣
      const lx0 = cx - (w >> 1);
      for (let vx = lx0; vx < lx0 + w; vx += 2) {
        const drop = ((vx * 13) % 3) === 0 ? 2 : 1;
        r(g, vx, y + 1, 1, drop, (vx & 2) ? pal[1] : pal[0]);
      }
      // 屋脊橫木與捆草繩結
      const tw = R(w - (n - 1) * 5.2);
      r(g, cx - (tw >> 1) - 1, y - n, tw + 2, 2, '#5c4224');
      r(g, cx - (tw >> 1), y - n, tw, 1, '#846238');
      for (let vx = cx - (tw >> 1) + 4; vx < cx + (tw >> 1) - 3; vx += 8) r(g, vx, y - n - 1, 2, 3, '#c8a660');
      r(g, cx - (w >> 1) + 4, y + 2, w - 8, 2, 'rgba(24,14,8,0.28)');
      return;
    }

    // 瓦頂（舉折微弧收坡＋筒瓦高光＋瓦溝暗紋＋瓦當滴水）
    for (let k = 0; k < n; k++) {
      const t = k / Math.max(1, n - 1);
      // 微微舉折的收窄曲線
      const inset = R(Math.pow(t, 0.88) * (n - 1) * 2.15);
      const cw = Math.max(12, w - inset * 2);
      const lx = cx - (cw >> 1), py = y - k;
      const baseCol = k === 0 ? pal[0] : k === 1 ? mix(pal[0], pal[1], 0.5) : k > n - 3 ? pal[2] : pal[1];
      r(g, lx, py, cw, 1, baseCol);
      // 瓦楞（縱向瓦壟：高光脊 + 暗瓦溝）
      if (k >= 1 && k < n - 1) {
        for (let vx = lx + 2; vx < lx + cw - 2; vx += 4) {
          r(g, vx, py, 1, 1, k > n - 4 ? pal[3] : pal[2]);
          if (vx + 2 < lx + cw - 1) r(g, vx + 2, py, 1, 1, pal[0]);
        }
      }
      // 滴水瓦當（最底緣一排小圓瓦頭）
      if (k === 0) {
        for (let vx = lx + 2; vx < lx + cw - 2; vx += 4) {
          r(g, vx, py, 2, 1, gold ? '#d8b050' : pal[3]);
          r(g, vx, py + 1, 1, 1, pal[0]);
        }
      }
    }
    // 正脊與脊飾（金脊／吻獸）
    const topInset = R((n - 1) * 2.15), tw = Math.max(12, w - topInset * 2);
    const tx = cx - (tw >> 1);
    r(g, tx - 1, y - n, tw + 2, 2, gold ? '#b88630' : pal[0]);
    r(g, tx, y - n, tw, 1, gold ? '#f4d268' : pal[3]);
    if (ornate) {
      // 兩端正脊鴟吻（翹起的瑞獸脊角）
      for (const s of [-1, 1]) {
        const kx = s < 0 ? tx - 1 : tx + tw - 1;
        r(g, kx, y - n - 2, 2, 3, gold ? '#f4d268' : pal[3]);
        r(g, kx + s, y - n - 3, 2, 2, gold ? '#fff0a4' : pal[2]);
      }
      // 中央寶珠
      if (gold) { r(g, cx - 1, y - n - 2, 3, 2, '#f4d268'); r(g, cx, y - n - 3, 1, 2, '#fff4b8'); }
    }
    // 兩端飛簷翹角
    for (const s of [-1, 1]) {
      const ex = cx + s * (w >> 1);
      r(g, ex + (s > 0 ? -1 : -3), y - 2, 4, 2, pal[1]);
      r(g, ex + (s > 0 ? 1 : -4), y - 4, 3, 2, pal[2]);
      r(g, ex + (s > 0 ? 2 : -4), y - 5, 2, 2, gold ? '#f4d268' : pal[3]);
      if (ornate) r(g, ex + (s > 0 ? 3 : -5), y - 6, 1, 1, gold ? '#fff4b8' : pal[3]);
    }
    // 簷下柔和雙層陰影
    r(g, cx - (w >> 1) + 4, y + 1, w - 8, 2, 'rgba(24,14,10,0.34)');
    r(g, cx - (w >> 1) + 6, y + 3, w - 12, 1, 'rgba(24,14,10,0.16)');
  };

  // 雕花木格窗（深外框＋暖宣紙＋細窗欞＋窗台＋簷影）
  const lattice = (g, x, y, w, h, lit, fancy = false) => {
    x = R(x); y = R(y); w = R(w); h = R(h);
    // 外框與底影
    r(g, x - 1, y - 1, w + 2, h + 2, '#3c2214');
    r(g, x - 2, y + h + 1, w + 4, 1, '#5c3822'); // 窗台
    r(g, x - 1, y + h + 2, w + 2, 1, 'rgba(24,14,10,0.22)');
    // 窗紙底色（黃昏／夜間點燈時帶由內往外的暖色層次）
    const paper = lit ? '#ffdc86' : '#efe2c2';
    const paperTop = lit ? '#f2b858' : '#d8c8a6';
    const paperCore = lit ? '#fff2b8' : '#f8f0d8';
    r(g, x, y, w, h, paper);
    r(g, x, y, w, 2, paperTop);
    if (w >= 8 && h >= 6) r(g, x + 2, y + 2, w - 4, h - 4, paperCore);
    // 窗欞
    const mull = '#784c2e';
    for (let vx = x + 3; vx < x + w - 1; vx += 4) r(g, vx, y, 1, h, mull);
    const midY = y + (h >> 1);
    r(g, x, midY, w, 1, mull);
    if (fancy && h >= 10) {
      r(g, x, y + 2, w, 1, mull);
      r(g, x, y + h - 3, w, 1, mull);
      // 菱形／回紋窗心點綴
      const cx = x + (w >> 1);
      r(g, cx - 1, midY - 1, 3, 3, '#5c341e');
      r(g, cx, midY, 1, 1, lit ? '#fff4b8' : '#e6d4ae');
    }
  };

  // ---------- 飄在場景裡的東西（花瓣、落葉、雪、蝴蝶、鳥、霧）：粒子的畫法在 js/v45amb.js ----------
  const Amb = {
    parts: [], view: null,
    step(dt, e, view) {
      if (typeof Amb45 === 'undefined') return;
      if (this.view !== view) { this.parts = []; this.view = view; }
      const P = this.parts, S = Amb45.S, d = pace(e) > 0 ? dt : 0;
      const add = (o) => { if (P.length < 70) P.push(Object.assign({ t: 0, vx: 0, vy: 0 }, o)); };
      const ch = (rate) => Math.random() < rate * d;
      const h = e.min / 60, day = h >= 6.5 && h < 17.5, wet = e.weather === 'rain' || e.weather === 'snow';
      const from = () => (view === 'rest' && Math.random() < 0.6 ? { x: 262 + Math.random() * 44, y: 44 + Math.random() * 30 } : null);
      const dense = view === 'rest' ? 1.4 : 1;
      if (e.season === 0 && ch(1.1 * dense)) S.leaf(add, Amb45.PETAL, from());
      if (e.season === 1 && ch(0.3)) S.leaf(add, Amb45.LEAF[1], from());
      if (e.season === 2 && ch(1.9 * dense)) S.leaf(add, Amb45.LEAF[2], from());
      if (e.season === 3 && e.weather !== 'snow' && ch(0.9)) S.snow(add, { slow: true });
      if (!wet && day && view !== 'rest' && ch(0.1)) S.bird(add);
      if (!wet && day && e.season <= 1 && view !== 'front' && ch(view === 'farm' ? 0.5 : 0.25)) S.bfly(add, view === 'farm' ? 76 : 92, 86);
      if (e.season === 1 && h >= 17.5 && !wet && ch(1.2)) S.fly(add, '#e0ff70', { y0: 70, h: 100 });
      if (h < 9 && !wet && ch(0.3)) S.mist(add, '#eef4f8', 0.07, view === 'rest' ? 112 : 104, 172);
      if (h >= 19 && !wet && ch(0.2)) S.mist(add, '#c8d0e0', 0.05, 122, 172);
      for (const q of P) { q.t += d; q.x += q.vx * d; q.y += q.vy * d; }
      this.parts = P.filter(q => q.t < q.life && q.y < 190 && q.x > -220 && q.x < 345);
    },
    draw(g) { if (typeof Amb45 === 'undefined') return; for (const q of this.parts) Amb45.drawPart(g, q, q.t / q.life); g.globalAlpha = 1; },
  };
  // 樹梢被風吹動：樹冠上幾個亮點換位置
  const rustle = (g, cx, cy, rad, s, e) => {
    const t = T(), wind = e.weather === 'sunny' ? 1.3 : 2.4;
    for (let i = 0; i < 8; i++) {
      const k = Math.floor(t * wind + i * 0.37), a = ((hash('r' + i + ':' + k) % 628) / 100), d = ((hash('d' + i + ':' + k) % 100) / 100) * rad * 0.85;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.72;
      r(g, x, y, 1 + (i % 2), 1, i % 3 ? s.leaf2 : s.accent);
    }
  };

  // ============================================================
  //  一、門前（一級～六級門面＋街景＋踢館擂台）
  // ============================================================
  const LANE = GY + 20;   // 街上走的那一條線

  // 繪製一層樓的牆體、木柱、柱礎、斗拱、窗與欄杆
  const storey = (g, x0, y0, w, h, F, o) => {
    x0 = R(x0); y0 = R(y0); w = R(w); h = R(h);
    // 牆面基底＋微妙粉牆紋理
    r(g, x0, y0, w, h, F.wall);
    // 頂部額枋與簷影
    r(g, x0, y0, w, 2, dk(F.wall, 0.24));
    r(g, x0, y0 + 2, w, 1, dk(F.wall, 0.1));
    // 石砌牆腳（青磚勒腳）
    const plinthH = o.upper ? 2 : 5;
    const plinthCol = o.lv >= 4 ? '#9e9a8e' : dk(F.wall, 0.24);
    r(g, x0, y0 + h - plinthH, w, plinthH, plinthCol);
    r(g, x0, y0 + h - plinthH, w, 1, lt(plinthCol, 0.18));
    if (!o.upper) {
      for (let bx = x0 + 6; bx < x0 + w - 2; bx += 10) r(g, bx, y0 + h - plinthH + 1, 1, plinthH - 1, dk(plinthCol, 0.22));
    }

    // 一級簡陋木板牆（木紋、接縫、橫撐木）
    if (o.plank) {
      for (let x = x0 + 5; x < x0 + w - 1; x += 6) {
        r(g, x, y0 + 1, 1, h - plinthH - 1, dk(F.wall, 0.18));
        r(g, x + 1, y0 + 2, 1, h - plinthH - 2, lt(F.wall, 0.08));
      }
      // 木板斑駁節理與腰枋
      r(g, x0 + 2, y0 + R(h * 0.58), w - 4, 2, dk(F.beam, 0.05));
      r(g, x0 + 2, y0 + R(h * 0.58), w - 4, 1, lt(F.beam, 0.18));
      // 兩端木角柱
      for (const px of [x0, x0 + w - 4]) {
        r(g, px, y0, 4, h, F.beam);
        r(g, px, y0, 1, h, lt(F.beam, 0.24));
        r(g, px + 3, y0, 1, h, dk(F.beam, 0.3));
      }
      return;
    }

    // 牆面灰泥微點紋理
    for (let vy = y0 + 5; vy < y0 + h - plinthH - 2; vy += 4) {
      for (let vx = x0 + 5 + ((vy * 7) % 11); vx < x0 + w - 4; vx += 17) {
        r(g, vx, vy, 2, 1, ((vx + vy) & 1) ? dk(F.wall, 0.06) : lt(F.wall, 0.06));
      }
    }

    // 橫向額枋（樑木）
    r(g, x0, y0 + 1, w, 2, F.beam);
    r(g, x0, y0 + 3, w, 1, dk(F.beam, 0.32));
    if (o.lv >= 5) r(g, x0 + 2, y0 + 2, w - 4, 1, '#e8be50');

    let bays = Math.max(3, R(w / 28)); if (bays % 2 === 0) bays++;
    const bw = w / bays, mid = (bays - 1) / 2;

    // 窗戶先畫，柱子壓在兩側
    for (let i = 0; i < bays; i++) {
      if (o.door && i === mid) continue;
      const wx = R(x0 + i * bw + 5), ww = Math.max(8, R(bw - 9));
      const wh = o.rail ? Math.min(12, h - 11) : o.upper ? Math.min(10, Math.max(6, h - 7)) : Math.min(14, h - 14);
      const wy = y0 + (o.rail ? 4 : o.upper ? 4 : 8);
      lattice(g, wx, wy, ww, wh, o.lit, o.lv >= 4 && wh >= 10);
      // 窗下木裙板（三級以上）
      if (!o.rail && o.lv >= 3 && h >= 36) {
        const sy = wy + wh + 3, sh = y0 + h - plinthH - sy - 1;
        if (sh >= 5) {
          r(g, wx - 1, sy, ww + 2, sh, dk(F.wall, 0.1));
          r(g, wx, sy + 1, ww, sh - 2, dk(F.wall, 0.05));
        }
      }
    }

    // 立柱（受光高光＋本體＋背光暗邊＋石柱礎＋斗拱雀替）
    for (let i = 0; i <= bays; i++) {
      const px = i === bays ? x0 + w - 4 : R(x0 + i * bw);
      const pw = i === 0 || i === bays ? 4 : 3;
      r(g, px, y0, pw, h, F.beam);
      r(g, px, y0, 1, h, lt(F.beam, 0.28));
      r(g, px + pw - 1, y0, 1, h, dk(F.beam, 0.32));
      // 柱礎（一樓）
      if (!o.upper) {
        r(g, px - 1, y0 + h - 4, pw + 2, 4, '#88847c');
        r(g, px - 1, y0 + h - 4, pw + 2, 1, '#c4c0b4');
      }
      // 斗拱／雀替（三級起）
      if (o.lv >= 3) {
        const dc = o.lv >= 5 ? '#e8be50' : lt(F.beam, 0.18);
        if (i > 0) { r(g, px - 2, y0 + 3, 2, 2, dc); r(g, px - 1, y0 + 5, 1, 1, dk(F.beam, 0.25)); }
        if (i < bays) { r(g, px + pw, y0 + 3, 2, 2, dc); r(g, px + pw, y0 + 5, 1, 1, dk(F.beam, 0.25)); }
      }
    }

    // 二樓美人靠／雕花欄杆
    if (o.rail) {
      const ry = y0 + h - 7;
      r(g, x0, ry, w, 1, lt(F.beam, 0.25));
      r(g, x0, ry + 1, w, 1, F.beam);
      r(g, x0, ry + 4, w, 1, dk(F.beam, 0.2));
      for (let x = x0 + 3; x < x0 + w - 2; x += 4) {
        r(g, x, ry + 1, 1, 4, F.beam);
        if (o.lv >= 5 && (x % 8 === 3)) r(g, x + 1, ry + 2, 2, 1, '#e8be50');
      }
    }
    return { bays, bw, mid };
  };

  // 匾額（書法像素筆劃「雲來客棧」風格＋雲紋框角＋漆木質地）
  const PLAQUE_GLYPHS = [
    ['.####', '..#..', '#####', '#.#.#', '.###.'], // 雲
    ['..#..', '#####', '.###.', '..#..', '#.#.#'], // 來
    ['..#..', '#####', '#.#.#', '.###.', '.#.#.'], // 客
    ['.#.##', '#####', '.#.#.', '#.###', '.#..#'], // 棧
  ];
  const plaque = (g, cx, y, w, h, lv) => {
    cx = R(cx); y = R(y); w = R(w); h = R(h);
    const lx = cx - (w >> 1);
    const wood = lv === 1;
    // 背後投影
    r(g, lx + 1, y + 1, w, h, 'rgba(20,10,6,0.38)');
    // 匾身
    r(g, lx, y, w, h, wood ? '#6e4628' : '#1e100a');
    if (wood) {
      r(g, lx, y, w, 1, '#8c5e3a');
      r(g, lx, y + h - 1, w, 1, '#442814');
      r(g, lx, y, 1, h, '#8c5e3a');
      r(g, lx + w - 1, y, 1, h, '#442814');
    } else {
      const gold = lv >= 4 ? '#f2cc5c' : '#d8aa4a';
      const goldD = '#9c7224';
      r(g, lx, y, w, 1, gold); r(g, lx, y + h - 1, w, 1, goldD);
      r(g, lx, y, 1, h, gold); r(g, lx + w - 1, y, 1, h, goldD);
      if (lv >= 4) {
        // 內層金線與雲頭角飾
        r(g, lx + 1, y + 1, 2, 1, gold); r(g, lx + w - 3, y + 1, 2, 1, gold);
        r(g, lx + 1, y + h - 2, 2, 1, gold); r(g, lx + w - 3, y + h - 2, 2, 1, gold);
        // 懸掛金耳
        r(g, lx + 5, y - 1, 2, 1, gold); r(g, lx + w - 7, y - 1, 2, 1, gold);
      }
      if (lv >= 5) {
        // 兩側紅綢彩帶結
        r(g, lx - 1, y + 1, 1, 4, '#c82c22'); r(g, lx + w, y + 1, 1, 4, '#c82c22');
      }
    }
    // 四字像素筆劃
    const n = 4, gw = 5, gap = Math.max(2, Math.floor((w - 6 - n * gw) / (n - 1)));
    const totalW = n * gw + (n - 1) * gap;
    const sx = R(cx - totalW / 2), sy = y + R((h - 5) / 2);
    const ink = wood ? '#24140a' : lv >= 5 ? '#ffe074' : '#f0c858';
    for (let k = 0; k < n; k++) {
      const gl = PLAQUE_GLYPHS[k];
      for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
        if (gl[a][b] === '#') r(g, sx + k * (gw + gap) + b, sy + a, 1, 1, ink);
      }
    }
  };

  // 雕花石獅（須彌座台基＋蹲踞獅身＋捲毛鬃＋雙爪按繡球）
  const lion = (g, x, y, facing = 1) => {
    x = R(x); y = R(y);
    const sHi = '#d4d0c4', sMid = '#aea99e', sLo = '#7e7a70', sDeep = '#58544c';
    // 接地影與須彌石座
    r(g, x - 6, y, 13, 1, 'rgba(20,14,10,0.3)');
    r(g, x - 5, y - 3, 11, 3, sLo);
    r(g, x - 5, y - 3, 11, 1, sHi);
    r(g, x - 4, y - 5, 9, 2, sMid);
    r(g, x - 4, y - 5, 9, 1, sHi);
    // 蹲坐獅身與前胸
    r(g, x - 3, y - 11, 7, 6, sMid);
    r(g, x - 3, y - 11, 2, 5, sHi);
    r(g, x + 2, y - 11, 2, 6, sLo);
    // 前爪與小繡球
    r(g, x + (facing > 0 ? 1 : -3), y - 7, 3, 2, sHi);
    r(g, x + (facing > 0 ? 2 : -2), y - 6, 1, 1, sDeep);
    // 獅頭與捲鬃
    r(g, x - 4, y - 15, 9, 4, sLo);
    r(g, x - 3, y - 16, 7, 5, sMid);
    r(g, x - 2, y - 16, 5, 2, sHi);
    // 鬃毛紋與眉目口鼻
    r(g, x - 4, y - 14, 1, 2, sHi); r(g, x + 4, y - 14, 1, 2, sDeep);
    r(g, x - 2, y - 14, 1, 1, sDeep); r(g, x + 2, y - 14, 1, 1, sDeep);
    r(g, x - 1, y - 13, 3, 1, sHi);
    r(g, x - 1, y - 12, 3, 1, sDeep);
  };

  // 兩旁古鎮街坊民居（粉牆黛瓦、馬頭山牆、木格窗、暖燈、青磚牆腳）
  const sideHouse = (g, Rn, x, w, h, s, lit, season) => {
    x = R(x); w = R(w); h = R(h);
    const wall = mix('#d6cab4', s.hill, 0.16);
    const wallLo = dk(wall, 0.2), wallHi = lt(wall, 0.12);
    // 主牆體＋右側背光陰影＋青磚牆腳
    r(g, x, GY - h, w, h, wall);
    r(g, x, GY - h, 2, h, wallHi);
    r(g, x + w - 3, GY - h, 3, h, wallLo);
    r(g, x, GY - 5, w, 5, '#8a867e');
    r(g, x, GY - 5, w, 1, '#ada99e');
    // 屋側馬頭牆（約一半機率）
    if (Rn() < 0.55) {
      r(g, x - 1, GY - h - 5, 4, 6, wall);
      r(g, x - 2, GY - h - 6, 5, 2, '#3a343c');
      r(g, x + w - 3, GY - h - 5, 4, 6, wallLo);
      r(g, x + w - 3, GY - h - 6, 5, 2, '#3a343c');
    }
    // 黛瓦斜坡頂
    roof(g, x + w / 2, GY - h, w + 10, 7, 'tile', false, false);
    if (season === 3) { // 屋簷積雪
      r(g, x - 3, GY - h - 6, w + 6, 1, '#edf4fa');
      r(g, x - 4, GY - h - 1, w + 8, 1, '#dfe8f0');
    }
    // 木格窗
    const ww = Math.min(12, w - 12);
    if (ww >= 6) lattice(g, x + 5, GY - h + 8, ww, 8, lit && Rn() < 0.72, false);
    // 木門與門檻
    if (w > 28) {
      const dx = x + w - 15;
      r(g, dx - 1, GY - 17, 11, 17, '#462a18');
      r(g, dx, GY - 16, 9, 16, '#2a1810');
      r(g, dx + 1, GY - 15, 7, 14, '#5a3822');
      r(g, dx + 4, GY - 15, 1, 14, '#361e12');
      r(g, dx - 1, GY - 1, 11, 1, '#9a968c');
    }
  };

  // 繪製飄揚的酒旗（動態與靜態共用，供 arenaBg 也能顯示完整酒旗！）
  const drawWineFlag = (g, flag, t) => {
    const fx = flag.x + 2, fy = flag.y + 3;
    const cHi = lt(flag.c, 0.2), cLo = dk(flag.c, 0.25);
    // 旗桿金頂與綁繩
    r(g, flag.x, flag.y - 2, 2, 2, '#e8be50');
    for (let k = 0; k < 17; k++) {
      const sw = R(Math.sin(t * 2.2 + k * 0.42) * (k / 7.5));
      const col = (k === 0 || k === 16) ? '#e8be50' : (sw > 0 ? cHi : sw < 0 ? cLo : flag.c);
      r(g, fx + sw, fy + k, 11, 1, col);
      r(g, fx + sw, fy + k, 1, 1, '#e8be50');
      r(g, fx + sw + 10, fy + k, 1, 1, '#c89c38');
      // 旗面白色圓框「酒」字紋
      if (k >= 5 && k <= 11) {
        r(g, fx + sw + 3, fy + k, 5, 1, (k === 5 || k === 11) ? '#f6ecd2' : (k === 8 ? '#f6ecd2' : col));
        if (k > 5 && k < 11) {
          r(g, fx + sw + 3, fy + k, 1, 1, '#f6ecd2');
          r(g, fx + sw + 7, fy + k, 1, 1, '#f6ecd2');
          if (k === 7 || k === 9) r(g, fx + sw + 5, fy + k, 1, 1, '#f6ecd2');
        }
      }
    }
  };

  const paintFront = (g, e) => {
    const s = SEAS[e.season], F = FAC[e.lv], Rn = rng(4500 + e.lv), open = e.live;
    const lit = isDusk(e.min) && open, meta = { lamps: [], F };
    paintSky(g, e, 96, Rn);
    // 遠近兩重仙俠青山＋山嵐（延伸至地平線下，絕不留白縫）
    paintPeaks(g, Rn, 96, 28, s.hill, e, { count: 5, pavilion: true, mistA: 0.4, extra: 44 });
    paintPeaks(g, Rn, 105, 16, s.hill2, e, { count: 6, trees: true, mistA: 0.28, extra: 36 });
    // 遠巷院牆與低矮綠籬（填補街坊屋舍之間的巷弄景深）
    const alleyWall = isNight(e.min) ? '#3a3a4a' : mix('#b4aa98', s.hill2, 0.35);
    r(g, 0, GY - 14, 320, 14, alleyWall);
    r(g, 0, GY - 15, 320, 2, dk(alleyWall, 0.32));
    r(g, 0, GY - 5, 320, 5, dk(alleyWall, 0.18));

    // 兩旁的街坊民居和古樹
    const x0 = R(DX - F.w / 2);
    let hx = -10;
    while (hx < x0 - 28) {
      const w = 28 + R(Rn() * 14), h = 25 + R(Rn() * 11);
      sideHouse(g, Rn, hx, w, h, s, lit, e.season);
      hx += w + 3 + R(Rn() * 5);
    }
    hx = x0 + F.w + 24;
    while (hx < 332) {
      const w = 28 + R(Rn() * 14), h = 25 + R(Rn() * 11);
      sideHouse(g, Rn, hx, w, h, s, lit, e.season);
      hx += w + 3 + R(Rn() * 5);
    }
    // 客棧兩側古樹
    tree(g, Rn, x0 - 15, GY, 46, s, e.season);
    tree(g, Rn, x0 + F.w + 15, GY, 43, s, e.season);
    meta.trees = [[x0 - 15, GY - 34, 15], [x0 + F.w + 15, GY - 31, 14]];

    // 透視街面（一二級鄉間土路＋石子草叢；三級起青石板大街）
    const roadBase = e.weather === 'rain' ? dk(s.road, 0.16) : s.road;
    if (e.lv >= 3) {
      const stone = e.season === 3 ? mix('#b2b0a6', '#e4ecf2', 0.35) : e.weather === 'rain' ? '#8c867a' : '#a89e8c';
      ditherGrad(g, GY, 180, [dk(stone, 0.18), stone, mix(stone, dk(stone, 0.12), 0.5), dk(stone, 0.16)]);
      const h = 180 - GY;
      for (let row = 0, py = GY + 4; py < 180; row++) {
        const step = Math.max(5, R(5 + ((py - GY) / h) * 7));
        r(g, 0, py, 320, 1, dk(stone, 0.24));
        r(g, 0, py + 1, 320, 1, lt(stone, 0.12));
        const tw = R(18 + ((py - GY) / h) * 18), off = (row % 2) * (tw >> 1);
        for (let sx = off; sx < 320; sx += tw) {
          r(g, sx, py, 1, step, dk(stone, 0.22));
          if (((sx + row * 13) % 7) === 0) r(g, sx + 2, py + 2, Math.min(8, tw - 4), Math.max(1, step - 3), 'rgba(30,24,18,0.06)');
        }
        py += step;
      }
      speckle(g, Rn, 0, GY + 3, 320, 42, dk(stone, 0.24), 90);
      speckle(g, Rn, 0, GY + 3, 320, 42, lt(stone, 0.16), 60);
    } else {
      ditherGrad(g, GY, 180, [dk(roadBase, 0.16), roadBase, mix(roadBase, lt(roadBase, 0.08), 0.4), dk(roadBase, 0.14)]);
      // 車轍淺痕與路邊碎石草芽
      r(g, 0, GY + 13, 320, 2, 'rgba(60,40,20,0.09)');
      r(g, 0, GY + 29, 320, 2, 'rgba(60,40,20,0.08)');
      speckle(g, Rn, 0, GY + 2, 320, 44, dk(roadBase, 0.2), 140);
      speckle(g, Rn, 0, GY + 2, 320, 44, lt(roadBase, 0.2), 85);
      // 路緣小草簇
      for (let gx = 4; gx < 316; gx += 18 + R(Rn() * 20)) {
        if (gx > x0 - 4 && gx < x0 + F.w + 4) continue;
        r(g, gx, GY, 2, 2, s.grassD); r(g, gx + 1, GY - 1, 1, 2, s.grass);
      }
    }
    if (e.season === 3) speckle(g, Rn, 0, GY + 1, 320, 45, '#f4f8fc', 110);
    // 牆根環境光遮蔽陰影
    r(g, 0, GY, 320, 2, 'rgba(26,16,10,0.3)');
    r(g, 0, GY + 2, 320, 1, 'rgba(26,16,10,0.12)');

    // 門口石板月台（三級起；六級改漢白玉）
    if (e.lv >= 3) {
      const aw = F.w - 4, ac = e.lv === 6 ? '#dcdad0' : e.lv >= 5 ? '#beb8aa' : '#aaa496';
      const ax = R(DX - aw / 2);
      r(g, ax - 1, GY + 9, aw + 2, 2, 'rgba(22,14,10,0.28)');
      r(g, ax, GY, aw, 9, ac);
      r(g, ax, GY, aw, 1, lt(ac, 0.22));
      r(g, ax, GY + 8, aw, 1, dk(ac, 0.28));
      r(g, ax, GY + 4, aw, 1, dk(ac, 0.14));
      for (let sx = ax + 12; sx < ax + aw - 4; sx += 14) r(g, sx, GY + 1, 1, 7, dk(ac, 0.18));
    }

    // ---------- 客棧本體（先畫高層再畫底層，正確遮擋） ----------
    const top = GY - F.h1;
    let chimneyX = x0 + F.w - 22, chimneyY = top - F.n1 + 2;

    if (F.h2) {
      const w2 = F.w - 28, y2 = top - F.n1 - F.h2 + 1;
      if (F.h3) {
        const w3 = w2 - 30, y3 = y2 - F.n2 - F.h3 + 1;
        // 煙囪藏於二樓右側屋頂後方（絕不擋欄杆）
        chimneyX = R(DX + w2 / 2 - 12); chimneyY = y2 - F.n2 + 3;
        r(g, chimneyX - 3, chimneyY - 6, 6, 8, '#8a8278'); r(g, chimneyX - 4, chimneyY - 7, 8, 2, '#5e5850');
        storey(g, DX - w3 / 2, y3, w3, F.h3 + 2, F, { lit, rail: false, upper: true, lv: e.lv });
        roof(g, DX, y3, w3 + 18, F.n3, F.roof, F.gold, true);
        meta.top = y3 - F.n3;
      } else {
        // 四、五級煙囪立於二樓右屋脊後方
        chimneyX = R(DX + w2 / 2 - 22); chimneyY = y2 - F.n2 + 2;
        r(g, chimneyX - 3, chimneyY - 6, 7, 8, '#8e8276');
        r(g, chimneyX - 3, chimneyY - 6, 2, 8, '#afa496');
        r(g, chimneyX - 4, chimneyY - 7, 9, 2, '#5c524a');
        meta.top = y2 - F.n2;
      }
      const s2 = storey(g, DX - w2 / 2, y2, w2, F.h2 + 2, F, { lit, rail: true, upper: true, lv: e.lv });
      // 五、六級二樓兩側垂掛朱金長幡（掛在最外側柱旁，不遮擋中間窗戶）
      if (e.lv >= 5 && s2) {
        for (const sx of [-1, 1]) {
          const bx = R(DX + sx * (w2 / 2 - 3));
          const bc = e.lv === 6 ? '#1f7a78' : '#b8281c';
          r(g, bx - 3, y2 + 3, 7, F.h2 + 2, dk(bc, 0.2));
          r(g, bx - 2, y2 + 3, 5, F.h2 + 2, bc);
          r(g, bx - 3, y2 + 3, 1, F.h2 + 2, '#e8be50');
          r(g, bx + 3, y2 + 3, 1, F.h2 + 2, '#c89838');
          r(g, bx - 3, y2 + F.h2 + 4, 7, 1, '#e8be50');
          r(g, bx - 1, y2 + 7, 3, 2, '#f6d670');
          r(g, bx - 1, y2 + 12, 3, 2, '#f6d670');
          r(g, bx - 1, y2 + 17, 3, 2, '#f6d670');
        }
      }
      roof(g, DX, y2, w2 + 20, F.n2, F.roof, F.gold, e.lv >= 4);
    } else {
      // 一～三級煙囪立於一樓右側屋坡後方
      r(g, chimneyX - 3, chimneyY - 6, 7, 8, e.lv === 1 ? '#827462' : '#948678');
      r(g, chimneyX - 3, chimneyY - 6, 2, 8, e.lv === 1 ? '#a2927c' : '#b4a696');
      r(g, chimneyX - 4, chimneyY - 7, 9, 2, '#5a4e44');
      meta.top = top - F.n1;
    }
    meta.smoke = { x: chimneyX, y: chimneyY };

    // 一樓主體
    storey(g, x0, top, F.w, F.h1, F, { lit, door: true, plank: e.lv === 1, lv: e.lv });
    if (e.lv === 1) {
      lattice(g, x0 + 13, top + 12, 18, 11, lit, false);
      lattice(g, x0 + F.w - 31, top + 12, 14, 10, lit, false);
    }
    roof(g, DX, top, F.w + 22, F.n1, F.roof, F.gold, e.lv >= 4);

    // 屋頂冬雪覆蓋（冬季點綴）
    if (e.season === 3) {
      r(g, x0 - 4, top - F.n1 + 2, F.w + 8, 1, '#eef4fa');
      r(g, x0 - 8, top - 1, F.w + 16, 1, '#dce6f0');
    }

    // ---------- 大門 ----------
    const dw = F.door, dh = F.dh, dx = R(DX - dw / 2);
    // 門框＋門楣
    r(g, dx - 3, GY - dh - 3, dw + 6, dh + 3, dk(F.beam, 0.3));
    r(g, dx - 2, GY - dh - 2, dw + 4, dh + 2, F.beam);
    r(g, dx - 2, GY - dh - 2, dw + 4, 1, lt(F.beam, 0.22));
    if (open) {
      // 營業中：敞開大門，露出深邃溫暖的大堂內景
      r(g, dx, GY - dh, dw, dh, '#22120c');
      // 室內暖光與木地板、櫃檯微影
      r(g, dx + 2, GY - dh + 3, dw - 4, dh - 9, lit ? '#4c2c16' : '#2e1a10');
      r(g, dx + 4, GY - dh + 5, dw - 8, dh - 13, lit ? '#7c4820' : '#3a2216');
      r(g, dx, GY - 8, dw, 8, lit ? '#9a642c' : '#523420');
      r(g, dx + 2, GY - 4, dw - 4, 4, lit ? '#cfa04c' : '#6a462c');
      // 門檻
      r(g, dx - 1, GY - 2, dw + 2, 2, '#5c381e');
      r(g, dx, GY - 2, dw, 1, '#8c5c34');
      if (e.lv <= 2) {
        // 一、二級分開式布門簾（帶褶皺與底邊）
        const cc = e.lv === 1 ? '#446686' : '#a43828';
        const cw = (dw >> 1) - 1;
        for (const cx of [dx, dx + dw - cw]) {
          r(g, cx, GY - dh, cw, 9, cc);
          r(g, cx + 1, GY - dh + 1, 1, 7, lt(cc, 0.2));
          r(g, cx + cw - 2, GY - dh + 1, 1, 7, dk(cc, 0.2));
          r(g, cx, GY - dh + 8, cw, 1, dk(cc, 0.3));
          if (e.lv === 2) r(g, cx, GY - dh + 7, cw, 1, '#e8be50');
        }
      } else {
        // 三級起：兩側敞開的折疊屏門板（深紅木框＋金釘）
        const leafCol = e.lv >= 4 ? '#78221a' : '#643820';
        for (const lx of [dx, dx + dw - 3]) {
          r(g, lx, GY - dh + 1, 3, dh - 3, leafCol);
          r(g, lx + 1, GY - dh + 2, 1, dh - 5, lt(leafCol, 0.22));
        }
      }
    } else {
      // 準備中／打烊：雙扇厚實木門＋銅門釘＋鋪首門環
      const dCol = e.lv >= 4 ? '#7a241c' : '#684024';
      r(g, dx, GY - dh, dw, dh, dCol);
      r(g, dx + 1, GY - dh + 1, (dw >> 1) - 2, dh - 2, lt(dCol, 0.08));
      r(g, dx + (dw >> 1) + 1, GY - dh + 1, (dw >> 1) - 2, dh - 2, lt(dCol, 0.06));
      r(g, dx + (dw >> 1) - 1, GY - dh, 2, dh, '#2c160c');
      for (let yy = GY - dh + 4; yy < GY - 3; yy += 5) {
        r(g, dx + 2, yy, 1, 1, '#e0b858');
        r(g, dx + dw - 3, yy, 1, 1, '#e0b858');
      }
      // 銅門環
      r(g, dx + (dw >> 1) - 4, GY - (dh >> 1) - 1, 2, 3, '#e8be50');
      r(g, dx + (dw >> 1) + 2, GY - (dh >> 1) - 1, 2, 3, '#e8be50');
      r(g, dx - 1, GY - 2, dw + 2, 2, '#4a2e1a');
    }
    meta.door = { x: dx, w: dw, h: dh };

    // ---------- 匾額（與燈籠完全錯開，不再重疊！） ----------
    const pw = e.lv === 1 ? 32 : e.lv >= 4 ? 44 : 38;
    const ph = e.lv === 1 ? 7 : e.lv >= 4 ? 10 : 9;
    const py = GY - dh - ph - 3;
    plaque(g, DX, py, pw, ph, e.lv);

    // ---------- 台階、石獅、盆栽、長凳、水缸 ----------
    if (e.lv >= 4) {
      const stCol = e.lv === 6 ? '#e4e0d4' : '#c6c0b2';
      r(g, dx - 6, GY, dw + 12, 2, stCol);
      r(g, dx - 6, GY, dw + 12, 1, lt(stCol, 0.2));
      r(g, dx - 10, GY + 2, dw + 20, 3, dk(stCol, 0.1));
      r(g, dx - 10, GY + 2, dw + 20, 1, stCol);
      r(g, dx - 10, GY + 5, dw + 20, 1, dk(stCol, 0.32));
    }
    if (e.lv >= 5) {
      lion(g, dx - 16, GY + 4, 1);
      lion(g, dx + dw + 16, GY + 4, -1);
    }
    if (e.lv >= 3) {
      // 門前雕紋大花盆與造型盆景
      for (const px of [x0 + 10, x0 + F.w - 11]) {
        const potC = e.lv === 6 ? '#3a7a78' : '#8a5234';
        r(g, px - 4, GY - 1, 9, 2, 'rgba(20,12,8,0.25)');
        r(g, px - 3, GY - 6, 7, 6, potC);
        r(g, px - 3, GY - 6, 2, 6, lt(potC, 0.22));
        r(g, px - 4, GY - 7, 9, 2, lt(potC, 0.14));
        r(g, px - 4, GY - 5, 9, 1, dk(potC, 0.28));
        disc(g, px, GY - 10, 4, s.leafD);
        disc(g, px - 1, GY - 11, 3, s.leaf);
        r(g, px - 2, GY - 13, 2, 1, s.leaf2);
        r(g, px + 1, GY - 11, 1, 1, s.accent);
      }
    }
    if (e.lv === 2 || e.lv === 3) {
      // 門外歇腳木長凳（帶木紋與地影）
      const bx = R(x0 + F.w * 0.22);
      r(g, bx - 9, GY - 1, 19, 2, 'rgba(20,12,8,0.22)');
      r(g, bx - 9, GY - 6, 19, 2, '#92683e');
      r(g, bx - 9, GY - 6, 19, 1, '#b68a58');
      r(g, bx - 8, GY - 4, 2, 4, '#5e3e24');
      r(g, bx + 7, GY - 4, 2, 4, '#5e3e24');
      r(g, bx - 6, GY - 3, 13, 1, '#6e4c2e');
    }
    if (e.lv === 1) {
      // 一級牆邊陶水缸、木桶與竹掃帚
      const vx = x0 + F.w - 20;
      r(g, vx - 5, GY - 1, 18, 2, 'rgba(20,12,8,0.22)');
      r(g, vx - 4, GY - 8, 9, 8, '#6e5846');
      r(g, vx - 3, GY - 8, 3, 8, '#8a725c');
      r(g, vx - 5, GY - 9, 11, 2, '#9c826a');
      r(g, vx - 3, GY - 9, 7, 1, '#66a4c6');
      // 木桶
      r(g, vx + 6, GY - 6, 6, 6, '#7a5232');
      r(g, vx + 6, GY - 5, 6, 1, '#4a301e');
      r(g, vx + 6, GY - 2, 6, 1, '#4a301e');
      // 靠牆竹掃帚
      pxLine(g, x0 + 6, GY - 13, x0 + 9, GY - 2, '#8a683a', 1);
      r(g, x0 + 8, GY - 4, 4, 4, '#b89450');
    }

    // ---------- 燈籠（精準排布於匾額兩側，絕不遮字） ----------
    const lc = e.lv === 6 ? '#2eb8aa' : '#dc3428', ly = top + 3, big = e.lv >= 4;
    const lampGlowCol = e.lv === 6 ? '#78fff0' : '#ffb058';
    const mainSpan = Math.max(dw / 2 + 9, pw / 2 + 7);
    if (e.lv === 1) {
      const lx = R(DX + pw / 2 + 5);
      lantern(g, lx, ly + 2, false, '#eadab2', lit);
      meta.lamps.push({ x: lx, y: ly + 4, c: '#ffd888', rad: 12 });
    } else {
      for (const sx of [-1, 1]) {
        const lx = R(DX + sx * mainSpan);
        lantern(g, lx, ly + 1, big, lc, lit);
        meta.lamps.push({ x: lx, y: ly + 4, c: lampGlowCol, rad: big ? 17 : 13 });
      }
    }
    if (e.lv >= 3) {
      for (let lx = x0 + 12, k = 0; lx < x0 + F.w - 8; lx += 16, k++) {
        if (Math.abs(lx - DX) < mainSpan + 11) continue;
        const c = e.lv === 6 ? (k % 2 ? '#2eb8aa' : '#ecc858') : (k % 2 ? '#ec9c30' : '#dc3428');
        lantern(g, lx, top + 3, false, c, lit);
        meta.lamps.push({ x: lx, y: top + 5, c: lampGlowCol, rad: 8 });
      }
    }

    // 酒旗旗桿（二級起）
    meta.flag = e.lv >= 2 ? { x: x0 - 8, y: GY - (e.lv >= 4 ? 72 : 58), c: e.lv === 2 ? '#345888' : e.lv === 6 ? '#1c7674' : '#b8281c' } : null;
    if (meta.flag) {
      r(g, meta.flag.x - 1, GY - 3, 4, 3, '#7a746c'); // 石桿座
      r(g, meta.flag.x, meta.flag.y, 2, GY - meta.flag.y - 2, '#5c3e26');
      r(g, meta.flag.x, meta.flag.y, 1, GY - meta.flag.y - 2, '#865e3a');
      r(g, meta.flag.x - 1, meta.flag.y + 2, 14, 1, '#5c3e26');
    }
    return meta;
  };

  const Front = {
    walkers: [], pend: [], leave: [], spawnT: 0.5,
    look() {
      try {
        const ks = Object.keys(GUEST_TYPES).filter(k => !GUEST_TYPES[k].critic && GUEST_TYPES[k].look && (GUEST_TYPES[k].minRep || 0) <= (G.rep || 0));
        return Sim.makeGuestLook(GUEST_TYPES[U.pick(ks)]);
      } catch (err) { return LOOKS.player; }
    },
    want(e) {
      const h = e.min / 60;
      let n = (h >= 11 && h < 13.5) || (h >= 17 && h < 19) ? 5 : h >= 19.5 || h < 7 ? 2 : 3;
      if (e.weather === 'rain' || e.weather === 'snow') n = Math.max(1, n - 2);
      return n;
    },
    add(x) {
      const dir = Math.random() < 0.5 ? 1 : -1, q = Math.random();
      this.walkers.push({
        look: this.look(), x: x != null ? x : (dir > 0 ? -10 : 330), y: LANE + 4 + R(Math.random() * 20), v: dir * (30 + Math.random() * 22),
        kind: q < 0.14 ? 'pole' : q < 0.26 ? 'basket' : 'walk', moving: true, phase0: Math.random() * 10, um: U.pick(['#c8442e', '#d8a83a', '#4a7a9a', '#8a5a9a', '#e8dcc0']), lamp: Math.random() < 0.35,
      });
    },
    preroll() {
      if (!Sim.active || Sim.finished || !Sim.arrivals) return;
      const LEAD = 16;
      for (const a of Sim.arrivals) {
        if (a.t - Sim.t > LEAD) break;
        if (a.v45 || a.t >= CLOSE_MIN) continue;
        try {
          const intent = a.intent || 'dine';
          a.type = a.type || (intent === 'lodge' ? Sim.pickLodgeType() : Sim.pickType());
          const TT = GUEST_TYPES[a.type];
          let size = a.size || U.weighted([[1, 0.5], [2, 0.35], [3, 0.15]]);
          if (TT.maxParty) size = Math.min(size, TT.maxParty);
          if (!Sim.has4) size = Math.min(size, 2);
          a.size = size;
          const looks = []; for (let i = 0; i < size; i++) looks.push(Sim.makeGuestLook(TT));
          a.v45 = 1;
          this.pend.push({ a, type: a.type, size, intent, looks, dir: Math.random() < 0.5 ? 1 : -1, born: T(), in: false, ph: Math.random() * 10 });
        } catch (err) { a.v45 = 1; }
      }
    },
    at(s, dir, j) {
      const UP = LANE - GY - 1;
      if (s <= UP) return { x: DX + (j % 2 ? 3 : -2) * (j ? 1 : 0), y: GY + 1 + s };
      return { x: DX + dir * (s - UP), y: LANE + (j % 2 ? 2 : 0) };
    },
    step(dt, e) {
      const f = pace(e);
      this.spawnT -= dt * f;
      if (this.walkers.length < this.want(e) && this.spawnT <= 0) { this.add(); this.spawnT = 0.5 + Math.random() * 2.2; }
      for (const w of this.walkers) w.x += w.v * dt * f;
      this.walkers = this.walkers.filter(w => w.x > -14 && w.x < 334);
      this.preroll();
      const live = Sim.active && !Sim.finished;
      this.pend = this.pend.filter(p => live && !p.gone && (p.in || Sim.arrivals.includes(p.a)) && (p.a.t - Sim.t) * 12 + (p.size - 1) * 9 > -2);
      for (const p of this.leave) p.s += 72 * dt * f;
      this.leave = this.leave.filter(p => p.s < 210 + p.looks.length * 9);
    },
    reset() { this.pend = []; this.leave = []; },
  };

  const umbrella = (g, x, y, c) => {
    r(g, x + 4, y - 22, 1, 12, '#5a3e28');
    r(g, x - 3, y - 24, 14, 2, c);
    r(g, x - 1, y - 26, 10, 2, lt(c, 0.14));
    r(g, x + 2, y - 27, 4, 1, dk(c, 0.2));
    r(g, x - 3, y - 22, 14, 1, dk(c, 0.28));
  };
  const drawWalker = (g, w, e, lamps) => {
    Sim.drawEntity(g, w, e.min);
    if (w.alpha != null && w.alpha < 0.5) return;
    const x = R(w.x), y = R(w.y);
    if (w.kind === 'pole') {
      r(g, x - 10, y - 13, 21, 1, '#8a6238'); r(g, x - 9, y - 12, 1, 4, '#6a4a2a'); r(g, x + 9, y - 12, 1, 4, '#6a4a2a');
      r(g, x - 12, y - 8, 6, 5, '#c8a868'); r(g, x - 12, y - 8, 6, 1, '#a88848'); r(g, x + 7, y - 8, 6, 5, '#c8a868'); r(g, x + 7, y - 8, 6, 1, '#a88848');
    } else if (w.kind === 'basket') {
      r(g, x + 5, y - 9, 5, 4, '#b89058'); r(g, x + 5, y - 9, 5, 1, '#8a6a3a'); r(g, x + 6, y - 11, 3, 1, '#8a6a3a');
      r(g, x + 6, y - 10, 1, 1, '#7ab050'); r(g, x + 8, y - 10, 1, 1, '#e06040');
    }
    if (e.weather === 'rain' || e.weather === 'snow') umbrella(g, x, y, w.um || '#c8442e');
    else if (isNight(e.min) && w.lamp && w.kind === 'walk') {
      r(g, x + 6, y - 12, 1, 3, '#5a3e28'); r(g, x + 5, y - 9, 3, 4, '#f4c860');
      lamps.push({ x: x + 6, y: y - 7, c: '#ffc870', rad: 10 });
    }
  };

  // 六級仙樓：繞閣祥雲絲帶與展翅丹頂仙鶴
  const drawXianSkyFx = (g, M, t) => {
    // 輕盈薄透的祥雲飄帶（不遮死窗戶）
    g.save();
    g.globalAlpha = 0.55;
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (3.2 + i * 1.4) + i * 124) % 410) - 55;
      const cy = Math.max(8, M.top - 4 + i * 11);
      pxCloud(g, R(cx), cy, 34 + i * 8, 6, '#ffffff', '#e6f6f8', '#b8dce4');
    }
    g.restore();
    // 天際翩躚白鶴（高飛於屋頂上方晴空）
    for (let i = 0; i < 2; i++) {
      const bx = 334 - ((t * 8.5 + i * 165) % 380);
      const by = 6 + i * 6 + R(Math.sin(t * 0.8 + i * 2) * 1.8);
      const fl = Math.floor(t * 3.4 + i) % 2;
      // 鶴身、長頸、紅冠、黑翼尖
      r(g, bx, by, 5, 1, '#ffffff');
      r(g, bx - 2, by, 2, 1, '#f4f8fc');
      r(g, bx - 3, by, 1, 1, '#d83828'); // 丹頂
      r(g, bx + 5, by, 2, 1, '#2a2e38'); // 尾羽黑尖
      r(g, bx + 1, by + (fl ? -2 : 1), 3, 1, '#ffffff');
      r(g, bx + 2, by + (fl ? -3 : 2), 2, 1, '#d8e6f0');
    }
  };

  const drawFront = (g, e, dt) => {
    const c = bg('front', envKey(e) + '|' + (e.live ? 1 : 0), (b) => paintFront(b, e));
    const M = c.meta, t = T(), lamps = M.lamps.slice(), f = pace(e);
    if (Front.walkers.length === 0 && Front.spawnT > 0.4) for (let i = 0; i < Front.want(e); i++) Front.add(20 + Math.random() * 280);
    Front.step(dt, e);
    g.drawImage(c.cv, 0, 0);
    if (e.lv === 6) drawXianSkyFx(g, M, t);
    if (M.flag) drawWineFlag(g, M.flag, t);
    // 灶上有菜在做，煙囪就冒嫋嫋炊煙
    const cooking = e.live && Sim.active && (Sim.cooks || []).some(w => w.task && w.task.type === 'cook');
    if (cooking) {
      for (let i = 0; i < 6; i++) {
        const q = ((t * 0.32) + i / 6) % 1;
        g.globalAlpha = 0.5 * (1 - q);
        const sx = M.smoke.x - 1 + R(Math.sin(q * 5 + i) * 2.5 + q * 9), sy = M.smoke.y - 8 - R(q * 24);
        const sw = 2 + R(q * 4), sh = 2 + R(q * 2);
        r(g, sx, sy, sw, sh, '#f2f0ec');
        r(g, sx + 1, sy - 1, Math.max(1, sw - 2), 1, '#ffffff');
      }
      g.globalAlpha = 1;
    }
    const items = [];
    for (const w of Front.walkers) items.push(w);
    for (const p of Front.pend) {
      const base = (p.a.t - Sim.t) * 12, fade = clamp((t - p.born) / 0.4, 0, 1);
      for (let j = 0; j < p.size; j++) {
        const s = base + j * 9; if (s <= 0) continue;
        const q = Front.at(s, p.dir, j);
        items.push({ look: p.looks[j], x: q.x, y: q.y, moving: f > 0, phase0: p.ph + j * 1.3, alpha: Math.min(fade, s < 7 ? s / 7 : 1), kind: 'walk', um: '#c8442e' });
      }
    }
    for (const p of Front.leave) for (let j = 0; j < p.looks.length; j++) {
      const s = p.s - j * 9; if (s <= 0) continue;
      const q = Front.at(s, p.dir, j);
      items.push({ look: p.looks[j], x: q.x, y: q.y, moving: f > 0, phase0: p.ph + j * 1.3, alpha: s < 7 ? s / 7 : 1, kind: 'walk', um: '#4a7a9a' });
    }
    for (const tr of M.trees || []) rustle(g, tr[0], tr[1], tr[2], SEAS[e.season], e);
    items.sort((a, b) => a.y - b.y);
    for (const w of items) drawWalker(g, w, e, lamps);
    Amb.step(dt, e, 'front'); Amb.draw(g);
    weatherFx(g, e); lightFx(g, e);
    if (isDusk(e.min)) {
      const a = Math.min(1, darkA(e.min) / 0.3);
      for (const L of lamps) glow(g, L.x, L.y, L.rad, L.c, 0.14 * a);
      if (e.live) {
        glow(g, DX, GY - M.door.h / 2 + 4, M.door.w * 0.85, '#ffb860', 0.16 * a);
        g.save(); g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.1 * a; r(g, M.door.x - 4, GY, M.door.w + 8, 10, '#ffb860');
        g.restore();
      }
    }
    return [];
  };

  // 踢館比武的場地：客棧門前（含完整飄揚酒旗＋兩旁觀戰街坊）
  const arenaBg = () => {
    const e = { live: true, min: 9.5 * 60, lv: clamp(G.innLevel || 1, 1, 6), season: State.season(), weather: G.weather || 'sunny' };
    const c = bg('arena', envKey(e), (b) => {
      const m = paintFront(b, e);
      if (m.flag) drawWineFlag(b, m.flag, 1.2);
      if (e.lv === 6) drawXianSkyFx(b, m, 1.2);
      for (let x = 9; x < 316; x += 13 + (hash('g' + x) % 5)) {
        if (Math.abs(x - DX) < m.door.w / 2 + 16) continue;
        const y = GY + 5 + (hash('c' + x) % 6);
        try { const spr = getCharSprite(Front.look()); b.fillStyle = 'rgba(0,0,0,0.22)'; b.fillRect(x - 4, y - 1, 8, 2); b.drawImage(spr.idle, x - 6, y - 18); } catch (err) { }
      }
      return m;
    });
    return c.out || (c.out = { c: c.cv, L: [], fx: [] });
  };

  // ============================================================
  //  二、後院（休息的人）
  // ============================================================
  const REST_SPOTS = (() => {
    const out = [];
    [96, 121, 146, 171].forEach((y, row) => { for (let c = 0; c < 7; c++) out.push({ x: 24 + c * 33 + (row % 2 ? 16 : 0), y }); });
    out.push({ x: 268, y: 112 }, { x: 300, y: 112 });
    return out;
  })();

  // 繪製圓潤陶水缸（帶高光弧面、缸沿、水面反光、木勺與地影）
  const drawWaterVat = (g, vx, y, hasLadle) => {
    vx = R(vx); y = R(y);
    oval(g, vx, y + 1, 7, 2, 'rgba(20,12,8,0.26)');
    // 缸身（上寬下收的圓腹）
    const c = '#5c4e44', hi = '#887666', lo = '#3a302a';
    r(g, vx - 4, y - 1, 9, 2, lo);
    r(g, vx - 5, y - 9, 11, 8, c);
    r(g, vx - 6, y - 8, 13, 5, c);
    // 左側受光弧光＋右側背光
    r(g, vx - 5, y - 8, 3, 6, hi);
    r(g, vx - 4, y - 7, 1, 4, lt(hi, 0.22));
    r(g, vx + 4, y - 8, 2, 6, lo);
    // 捲邊缸口與清澈水面
    r(g, vx - 6, y - 11, 13, 2, hi);
    r(g, vx - 6, y - 9, 13, 1, lo);
    r(g, vx - 4, y - 11, 9, 1, '#5898be');
    r(g, vx - 3, y - 11, 3, 1, '#98d2ee');
    if (hasLadle) {
      pxLine(g, vx - 2, y - 11, vx + 6, y - 15, '#9e7442', 1);
      r(g, vx - 3, y - 12, 3, 2, '#c89e64');
    }
  };

  // 繪製柴棚與劈柴堆（帶自然圓木斷面、劈柴木樁與斧頭）
  const drawFirewood = (g, x0, y) => {
    x0 = R(x0); y = R(y);
    // 接地陰影
    r(g, x0 - 2, y + 1, 48, 2, 'rgba(20,12,8,0.24)');
    // 背後暗影底層，讓柴堆密實不透牆
    r(g, x0 + 2, y - 12, 32, 12, '#342012');
    // 兩側撐木樁
    r(g, x0 - 2, y - 15, 2, 16, '#5a3c22'); r(g, x0 - 2, y - 15, 1, 16, '#7e5834');
    r(g, x0 + 36, y - 15, 2, 16, '#5a3c22'); r(g, x0 + 36, y - 15, 1, 16, '#7e5834');
    // 密實堆疊圓木（樹皮外圈＋淺色木心）
    for (let row = 0; row < 4; row++) {
      const n = 9 - row;
      for (let i = 0; i < n; i++) {
        const lx = x0 + i * 4 + row * 2, ly = y - 4 - row * 3;
        r(g, lx, ly, 4, 4, '#5a3c22');
        r(g, lx, ly, 4, 1, '#7a5634');
        r(g, lx + 1, ly + 1, 2, 2, (i + row) % 3 === 0 ? '#ddb87c' : '#c89e64');
        r(g, lx + 1, ly + 1, 1, 1, '#ecd09a');
      }
    }
    // 旁側劈柴墩＋小斧
    const cx = x0 + 44;
    oval(g, cx, y + 1, 5, 2, 'rgba(20,12,8,0.24)');
    r(g, cx - 3, y - 6, 7, 7, '#6c4828');
    r(g, cx - 3, y - 6, 2, 7, '#8e643c');
    r(g, cx - 3, y - 7, 7, 2, '#d4ae72');
    // 砍在木墩上的小柴斧
    pxLine(g, cx + 1, y - 7, cx + 6, y - 13, '#8a6238', 1);
    r(g, cx - 1, y - 9, 3, 3, '#a4acb4');
    r(g, cx - 1, y - 9, 2, 1, '#dce2e8');
  };

  // 繪製後院池塘（自然景石池岸、深淺水紋、荷葉荷花、冬冰）
  const drawPond = (g, Rn, cx, cy, season) => {
    cx = R(cx); cy = R(cy);
    const frozen = season === 3;
    // 池外微濕土岸與陰影
    oval(g, cx, cy + 1, 30, 14, 'rgba(28,22,14,0.24)');
    oval(g, cx, cy, 28, 13, '#6e6a62');
    // 池水深淺漸層（外緣池壁暗影 → 中層清池 → 中央映天亮水）
    oval(g, cx, cy, 26, 11, frozen ? '#7a9eb4' : '#265c7e');
    oval(g, cx, cy + 1, 24, 9, frozen ? '#98bdd0' : '#3a7ca2');
    oval(g, cx - 2, cy - 1, 18, 6, frozen ? '#b8d6e6' : '#5298bc');
    oval(g, cx - 4, cy - 2, 10, 3, frozen ? '#d8ecf6' : '#74b6d4');
    // 池壁上方倒影暗緣
    for (let dx = -22; dx <= 22; dx++) {
      const py = cy - R(10 * Math.sqrt(Math.max(0, 1 - (dx * dx) / (25 * 25))));
      r(g, cx + dx, py, 1, 2, frozen ? '#64849a' : '#1b425c');
    }
    if (frozen) {
      // 冰面斜向晶瑩反光
      pxLine(g, cx - 14, cy + 3, cx - 4, cy - 5, '#eef8ff', 1);
      pxLine(g, cx + 2, cy + 5, cx + 12, cy - 3, '#eef8ff', 1);
      pxLine(g, cx - 10, cy + 4, cx - 3, cy - 2, '#cce4f2', 1);
    } else {
      // 水面細波紋
      for (let i = 0; i < 9; i++) {
        const rx = cx - 16 + R(Rn() * 30), ry = cy - 5 + R(Rn() * 10);
        r(g, rx, ry, 3 + R(Rn() * 4), 1, i % 2 ? '#8ac8e0' : '#2c668a');
      }
      // 缺口荷葉（兩大一小）＋夏季粉紅荷花
      const pads = [[cx - 12, cy + 2, 5, 3], [cx + 10, cy - 3, 4, 2], [cx - 5, cy - 4, 3, 2]];
      for (const [px, py, rx, ry] of pads) {
        oval(g, px, py + 1, rx, ry, '#1a4236');
        oval(g, px, py, rx, ry, '#3c8644');
        r(g, px - rx + 2, py - 1, rx, 1, '#68b25a');
        r(g, px + rx - 1, py, 2, 1, '#3a7ca2'); // 荷葉小缺口
      }
      if (season === 1) {
        // 盛開粉蓮
        const fx = cx - 11, fy = cy + 1;
        r(g, fx - 2, fy - 1, 5, 2, '#f082a4');
        r(g, fx - 1, fy - 2, 3, 2, '#fcb8cc');
        r(g, fx, fy - 1, 1, 1, '#ffe468');
      }
    }
    // 池畔錯落青苔景石
    const rocks = [
      [cx - 26, cy + 2, 9, 6], [cx - 18, cy - 9, 10, 5], [cx + 4, cy - 11, 11, 5],
      [cx + 22, cy - 6, 9, 6], [cx + 25, cy + 5, 10, 6], [cx + 12, cy + 12, 9, 4], [cx - 16, cy + 11, 8, 4],
    ];
    for (const [rx, ry, rw, rh] of rocks) {
      pxRock(g, rx, ry, rw, rh, frozen ? '#8c949c' : '#767a72');
      if (frozen) r(g, rx - (rw >> 2), ry - rh, Math.max(2, rw >> 1), 1, '#f0f6fa');
      else if (Rn() < 0.5) r(g, rx - (rw >> 2), ry - 2, 3, 1, '#4e7e44'); // 苔痕
    }
  };

  const paintRest = (g, e) => {
    const s = SEAS[e.season], F = FAC[e.lv], Rn = rng(4600 + e.lv), lit = isDusk(e.min), meta = { lamps: [] };
    // ---------- 1. 客棧後牆與飛簷 ----------
    r(g, 0, 0, 320, 52, F.wall);
    if (e.lv === 1) {
      for (let x = 5; x < 320; x += 6) { r(g, x, 6, 1, 46, dk(F.wall, 0.18)); r(g, x + 1, 6, 1, 46, lt(F.wall, 0.08)); }
      r(g, 0, 30, 320, 2, F.beam);
    } else {
      // 粉牆質感＋青磚勒腳＋立體木柱＋石柱礎＋斗拱
      for (let vy = 12; vy < 44; vy += 5) for (let vx = (vy * 7) % 19; vx < 318; vx += 23) r(g, vx, vy, 2, 1, dk(F.wall, 0.06));
      r(g, 0, 8, 320, 2, F.beam);
      if (e.lv >= 5) r(g, 0, 9, 320, 1, '#e8be50');
      for (let x = 0; x < 320; x += 52) {
        r(g, x, 7, 4, 45, F.beam);
        r(g, x, 7, 1, 45, lt(F.beam, 0.26));
        r(g, x + 3, 7, 1, 45, dk(F.beam, 0.3));
        r(g, x - 1, 47, 6, 5, '#8a867e'); r(g, x - 1, 47, 6, 1, '#c4c0b4');
        if (e.lv >= 3) {
          const dc = e.lv >= 5 ? '#e8be50' : lt(F.beam, 0.2);
          r(g, x - 2, 10, 2, 2, dc); r(g, x + 4, 10, 2, 2, dc);
        }
      }
    }
    // 牆腳石砌
    const plinth = e.lv >= 4 ? '#9e9a8e' : dk(F.wall, 0.28);
    r(g, 0, 46, 320, 6, plinth);
    r(g, 0, 46, 320, 1, lt(plinth, 0.18));
    for (let bx = 8; bx < 320; bx += 12) r(g, bx, 47, 1, 5, dk(plinth, 0.22));

    // 後牆簷口屋頂（茅草／青黛筒瓦／琉璃青玉瓦）
    const rp = ROOF[F.roof];
    if (F.roof === 'thatch') {
      for (let k = 0; k < 7; k++) {
        r(g, 0, k, 320, 1, k === 6 ? rp[0] : k < 3 ? rp[2] : rp[1]);
        for (let x = (k % 3); x < 320; x += 3) r(g, x, k, 1, 1, ((x + k) & 1) ? rp[3] : rp[0]);
      }
      for (let x = 0; x < 320; x += 2) r(g, x, 7, 1, ((x * 7) % 3) === 0 ? 2 : 1, rp[1]);
    } else {
      for (let k = 0; k < 7; k++) {
        r(g, 0, k, 320, 1, k === 6 ? rp[0] : k === 5 ? mix(rp[0], rp[1], 0.5) : rp[1]);
        if (k < 6) {
          for (let x = 1; x < 320; x += 4) {
            r(g, x, k, 1, 1, k < 3 ? rp[3] : rp[2]);
            r(g, x + 2, k, 1, 1, rp[0]);
          }
        } else {
          for (let x = 1; x < 320; x += 4) r(g, x, 6, 2, 1, F.gold ? '#e4be54' : rp[3]);
        }
      }
    }
    r(g, 0, 7, 320, 2, 'rgba(24,14,10,0.36)');
    r(g, 0, 9, 320, 1, 'rgba(24,14,10,0.16)');

    // 後門、雕花窗、門簷小燈、水缸、柴堆
    r(g, 21, 13, 24, 39, dk(F.beam, 0.3));
    r(g, 22, 14, 22, 38, F.beam);
    r(g, 24, 16, 18, 36, '#22120c');
    r(g, 26, 19, 14, 25, lit ? '#543218' : '#2e1a10');
    r(g, 24, 44, 18, 8, lit ? '#9a642c' : '#4e301c');
    // 後門門簾
    r(g, 24, 16, 18, 7, e.lv >= 4 ? '#9e382a' : '#4e6c7e');
    for (let cx = 27; cx < 41; cx += 4) r(g, cx, 17, 1, 6, 'rgba(20,10,8,0.28)');
    // 石門階
    r(g, 19, 52, 28, 3, '#a6a296');
    r(g, 19, 52, 28, 1, '#d0ccc0');
    r(g, 19, 55, 28, 1, 'rgba(20,12,8,0.28)');
    // 後門旁壁掛小燈
    if (e.lv >= 2) {
      lantern(g, 49, 20, false, e.lv === 6 ? '#2eb8aa' : '#dc3428', lit);
      meta.lamps.push({ x: 49, y: 22, c: e.lv === 6 ? '#78fff0' : '#ffb860', rad: 12 });
    }
    lattice(g, 70, 18, 22, 14, lit, e.lv >= 4);
    lattice(g, 118, 18, 22, 14, lit, e.lv >= 4);

    // ---------- 2. 後院地面（景深漸層＋牆根影＋草緣＋青石步石＋竹叢） ----------
    const earth = e.season === 3 ? mix('#b8a078', '#e6eef4', 0.52) : e.weather === 'rain' ? '#967e5c' : '#b89e76';
    ditherGrad(g, 52, 180, [dk(earth, 0.16), earth, mix(earth, lt(earth, 0.08), 0.35), dk(earth, 0.12)]);
    // 牆根環境光遮蔽陰影
    r(g, 0, 52, 320, 3, 'rgba(24,14,8,0.24)');
    r(g, 0, 55, 320, 2, 'rgba(24,14,8,0.1)');
    // 泥地自然碎石與踩出的淺徑紋理
    speckle(g, Rn, 0, 56, 320, 122, dk(earth, 0.18), 200);
    speckle(g, Rn, 0, 56, 320, 122, lt(earth, 0.2), 110);
    // 幾處天然苔石與牆角小草
    for (let i = 0; i < 8; i++) {
      const gx = 10 + R(Rn() * 240), gy = 54 + R(Rn() * 4);
      r(g, gx, gy, 2, 2, s.grassD); r(g, gx + 1, gy - 1, 1, 2, s.grass);
    }

    // 三級起：自然曲緣草帶、青石步石小徑、角落翠竹與落花
    if (e.lv >= 3) {
      // 左緣與底緣自然起伏草地（柔邊簇葉，告別條紋感）
      for (let y = 55; y < 180; y++) {
        const w = 6 + R(Math.sin(y * 0.11) * 2.5 + Math.cos(y * 0.27) * 1.2);
        r(g, 0, y, w, 1, s.grass);
        r(g, 0, y, Math.max(2, w - 3), 1, s.grassD);
        if (Rn() < 0.55) r(g, w, y, 1, 1, s.grass2);
      }
      for (let x = 0; x < 320; x++) {
        const h = 6 + R(Math.sin(x * 0.08 + 1) * 2.2 + Math.cos(x * 0.23) * 1.1);
        r(g, x, 180 - h, 1, h, s.grass);
        r(g, x, 180 - Math.max(2, h - 3), 1, Math.max(2, h - 3), s.grassD);
        if (Rn() < 0.65) r(g, x, 179 - h, 1, 1, s.grass2);
      }
      // 隨機草葉簇＋季節小花／落瓣
      for (let i = 0; i < 48; i++) {
        const bx = R(Rn() * 318), by = 174 + R(Rn() * 5);
        r(g, bx, by, 1, 2, s.grass2); r(g, bx + 1, by + 1, 1, 1, s.grassD);
      }
      for (let i = 0; i < 18; i++) {
        const fx = 6 + R(Rn() * 308), fy = 174 + R(Rn() * 5);
        r(g, fx, fy, 2, 1, s.flower[i % s.flower.length]);
      }
      // 通往後門的蜿蜒青石步石（帶高光、厚邊、地影與石縫小草）
      const stones = [[25, 57, 15, 5], [29, 64, 14, 5], [32, 72, 16, 5], [36, 80, 15, 5], [40, 88, 14, 5]];
      for (const [sx, sy, sw, sh] of stones) {
        r(g, sx, sy + sh, sw, 1, 'rgba(20,14,10,0.26)');
        r(g, sx, sy, sw, sh, '#a4a096');
        r(g, sx + 1, sy, sw - 2, 1, '#ccc8bc');
        r(g, sx, sy + sh - 1, sw, 1, '#7a766e');
        r(g, sx - 1, sy + 2, 1, 2, s.grassD);
      }
    }

    // 水缸與柴堆（壓在牆根地面上，有接地影且與大樹留出間距）
    drawWaterVat(g, 155, 52, true);
    drawWaterVat(g, 172, 52, false);
    drawFirewood(g, 190, 52);

    // 曬衣竹竿（帶竹節、叉架與地影）
    for (const px of [58, 140]) {
      r(g, px + 1, 85, 5, 2, 'rgba(20,12,8,0.22)');
      r(g, px, 57, 2, 29, '#7a6c3e');
      r(g, px, 57, 1, 29, '#a69658');
      for (let ky = 64; ky < 84; ky += 7) r(g, px, ky, 2, 1, '#584c2c');
      r(g, px - 1, 56, 4, 2, '#6c5e36'); // 頂端竹叉
    }
    r(g, 58, 59, 84, 1, '#5c4e32');
    r(g, 59, 60, 82, 1, '#8c7a52');

    // ---------- 3. 右側庭院大樹、石桌石凳（或樹樁）、錦鯉池、石燈籠 ----------
    tree(g, Rn, 284, 96, 68, s, e.season);

    if (e.lv >= 2) {
      // 雕花圓石桌＋壺杯茶具＋兩張石凳
      oval(g, 284, 114, 10, 3, 'rgba(20,14,10,0.24)');
      r(g, 281, 107, 7, 7, '#9e9a90');
      r(g, 281, 107, 2, 7, '#c0bcb0');
      r(g, 286, 107, 2, 7, '#76726a');
      oval(g, 284, 106, 10, 3, '#848078');
      oval(g, 284, 105, 10, 3, '#c8c4b8');
      oval(g, 283, 104, 8, 2, '#dcd8cc');
      // 桌上紫砂茶壺與兩只小茶杯
      r(g, 283, 102, 3, 2, '#7a3c28'); r(g, 284, 101, 1, 1, '#a85a3e');
      r(g, 279, 103, 2, 1, '#e8e4d8'); r(g, 288, 103, 2, 1, '#e8e4d8');
      // 兩側圓石凳（對應 REST_SPOTS 268,112 與 300,112）
      for (const sx of [268, 300]) {
        oval(g, sx, 118, 5, 2, 'rgba(20,14,10,0.22)');
        r(g, sx - 3, 113, 7, 5, '#9e9a90');
        r(g, sx - 3, 113, 2, 5, '#bcb8ac');
        r(g, sx + 2, 113, 2, 5, '#76726a');
        oval(g, sx, 113, 4, 2, '#d2cec2');
      }
    } else {
      // 一級老樹樁（盤根＋年輪＋樹皮紋）
      oval(g, 284, 112, 8, 3, 'rgba(20,12,8,0.24)');
      r(g, 278, 104, 13, 8, '#6a4a2c');
      r(g, 278, 104, 3, 8, '#8a643e');
      r(g, 288, 104, 3, 8, '#4a321e');
      r(g, 282, 106, 1, 5, '#4e3420'); r(g, 286, 107, 1, 4, '#4e3420');
      oval(g, 284, 104, 6, 2, '#d2aa6e');
      oval(g, 284, 104, 3, 1, '#b4884c');
    }

    if (e.lv >= 4) {
      drawPond(g, Rn, 284, 158, e.season);
      meta.pond = { x: 284, y: 158 };
    }
    if (e.lv >= 5) {
      stoneLantern(g, 246, 168, lit);
      meta.lamps.push({ x: 246, y: 151, c: '#ffd074', rad: 16 });
    }
    if (e.lv >= 3 && typeof BGX !== 'undefined' && BGX.bamboo) {
      const bCol = e.season === 3 ? '#7c9c88' : '#3a7842';
      for (const [bx, bh] of [[5, 58], [11, 46], [16, 52], [22, 34]]) {
        try { BGX.bamboo(g, Rn, bx, 180, bh + R(Rn() * 10), bCol); } catch (err) { }
      }
    }
    return meta;
  };

  const Rest = {
    list() {
      const ids = State.joined().filter(id => State.available(id) && LOOKS[id] && (!G.companions[id].job || G.companions[id].job === 'rest'));
      const used = {}, out = [], N = REST_SPOTS.length;
      for (const id of ids.slice(0, N)) {
        let h = hash(id) % N; while (used[h]) h = (h + 1) % N; used[h] = 1;
        const L = typeof LIFE !== 'undefined' ? LIFE[id] : null;
        out.push({ id, look: LOOKS[id], x: REST_SPOTS[h].x, y: REST_SPOTS[h].y, act: (L && L.act) || 'abacus', phase: (hash(id) % 97) / 9, moving: false, text: (L && L.doing) || '撥著算盤算帳' });
      }
      return out;
    },
  };
  // 有形狀的晾曬衣物（對襟衫、圍裙、長裙、手巾、外袍）
  const CLOTH = [
    { c: '#ebe2d0', w: 9, h: 12, shape: 'robe', trim: '#b8a88e' },
    { c: '#5c7fa8', w: 8, h: 10, shape: 'tunic', trim: '#c8d6e6' },
    { c: '#c45242', w: 10, h: 13, shape: 'robe', trim: '#e8c474' },
    { c: '#e6cf8e', w: 7, h: 9,  shape: 'towel', trim: '#c4a65e' },
    { c: '#6fa074', w: 9, h: 11, shape: 'tunic', trim: '#d8ecd8' },
    { c: '#f2f0ea', w: 11, h: 8, shape: 'towel', trim: '#c8c2b4' },
  ];
  const drawCloth = (g, cl, x, t, i, wind) => {
    const sw = Math.sin(t * 1.6 + i * 1.1) * wind;
    const hi = lt(cl.c, 0.14), lo = dk(cl.c, 0.2);
    for (let k = 0; k < cl.h; k++) {
      const ox = R(sw * k / cl.h);
      let lx = x + ox, ww = cl.w;
      if (cl.shape === 'robe' && k >= 1 && k <= 4) { lx -= 1; ww += 2; } // 展開的衣袖
      if (cl.shape === 'tunic' && k >= 1 && k <= 3) { lx -= 1; ww += 2; }
      r(g, lx, 60 + k, ww, 1, k === 0 ? lo : cl.c);
      r(g, lx, 60 + k, 1, 1, hi);
      r(g, lx + ww - 1, 60 + k, 1, 1, lo);
      if (k === cl.h - 1) r(g, lx, 60 + k, ww, 1, cl.trim);
      if (cl.shape === 'robe' && k > 0 && k < cl.h - 1) r(g, lx + (ww >> 1), 60 + k, 1, 1, lo); // 交領衣襟線
    }
    // 夾衣小竹夾
    r(g, x + 2, 59, 1, 2, '#6a4e2e');
    r(g, x + cl.w - 3, 59, 1, 2, '#6a4e2e');
  };

  const drawRest = (g, e, dt) => {
    const c = bg('rest', envKey(e), (b) => paintRest(b, e));
    const t = T();
    g.drawImage(c.cv, 0, 0);
    const wind = e.weather === 'sunny' ? 1 : 2;
    if (e.weather !== 'rain' && e.weather !== 'snow') {
      CLOTH.forEach((cl, i) => drawCloth(g, cl, 63 + i * 13, t, i, wind));
    }
    if (c.meta.pond && e.season !== 3) {
      // 池中兩尾悠游錦鯉（紅白＋金橘，帶游動擺尾與水紋微光）
      const px = c.meta.pond.x, py = c.meta.pond.y;
      for (let k = 0; k < 2; k++) {
        const a = t * (k ? -0.38 : 0.48) + k * 2.4;
        const fx = px + R(Math.cos(a) * (k ? 10 : 14)), fy = py + R(Math.sin(a) * (k ? 4 : 5));
        const dir = (k ? Math.sin(a) < 0 : Math.sin(a) > 0) ? -1 : 1;
        r(g, fx, fy + 1, 3, 1, 'rgba(10,30,46,0.35)'); // 水下魚影
        r(g, fx, fy, 3, 1, k ? '#f2b838' : '#ee5a28');
        r(g, fx + (dir > 0 ? 1 : 1), fy, 1, 1, k ? '#fff2b0' : '#fff6ee'); // 錦鯉白斑
        const tailY = fy + (Math.floor(t * 6 + k) % 2 ? 0 : -1);
        r(g, fx + (dir > 0 ? -1 : 3), tailY, 1, 1, k ? '#f6d878' : '#f8a878');
      }
    }
    const ents = Rest.list();
    ents.sort((a, b) => a.y - b.y);
    rustle(g, 284, 48, 22, SEAS[e.season], e);
    for (const p of ents) Sim.drawEntity(g, p, e.min);
    Amb.step(dt || 0, e, 'rest'); Amb.draw(g);
    weatherFx(g, e); lightFx(g, e);
    if (isDusk(e.min)) {
      const a = Math.min(1, darkA(e.min) / 0.3);
      for (const L of c.meta.lamps) glow(g, L.x, L.y, L.rad, L.c, 0.16 * a);
      glow(g, 81, 25, 16, '#ffb860', 0.12 * a);
      glow(g, 129, 25, 16, '#ffb860', 0.12 * a);
      glow(g, 33, 38, 18, '#ffb860', 0.13 * a);
    }
    return ents.map(p => ({ x: p.x, y: p.y, text: `<b>${State.name(p.id)}</b>　${p.text}` }));
  };

  // ============================================================
  //  三、田地（精繪田壟、十種仙凡作物、竹籬、石井、稻草人、農筐）
  // ============================================================
  const CROP = {
    veg:        { kind: 'leaf',       a: '#387e30', b: '#62b248', c: '#a4e078', stem: '#edf4dc' },
    chili:      { kind: 'chili',      a: '#2e7232', b: '#529c46', f: '#e63828', f2: '#ff8a60' },
    mushroom:   { kind: 'shroom',     a: '#68442a', b: '#9c6e44', c: '#c89a68', f: '#f0e2c6' },
    tea:        { kind: 'tea',        a: '#225830', b: '#367e40', f: '#a8e868', f2: '#d8f898' },
    peach:      { kind: 'tree',       a: '#387e3c', b: '#60aa50', f: '#f6869c', f2: '#ffd4c8' },
    lingzhi:    { kind: 'lingzhi',    a: '#6e1e18', b: '#b83624', c: '#e45c38', f: '#f8dc84', glow: true },
    osmanthus:  { kind: 'osmanthus',  a: '#2d6634', b: '#4c8e48', f: '#f6cc38', f2: '#fff290' },
    firepepper: { kind: 'firepepper', a: '#3a6828', b: '#5c9038', f: '#ff6418', f2: '#ffe058', glow: true },
    lotus:      { kind: 'lotus',      a: '#3c7886', b: '#68aeb8', c: '#eef8ff', f: '#f8d658', glow: true },
    huiguang:   { kind: 'huiguang',   a: '#387062', b: '#5ca088', f: '#ffe87c', f2: '#ffffff', glow: true },
  };
  const PW = 56, PH = 38;
  const drawPlant = (g, C, st, x, y, i, t) => {   // st：0 剛發芽、1 長到一半、2 熟了
    x = R(x); y = R(y);
    // 柔和土丘底影
    r(g, x - 2, y, 5, 1, 'rgba(26,16,8,0.28)');
    if (st === 0) {
      // 嫩芽（小土包＋雙子葉＋露珠高光）
      r(g, x - 2, y - 1, 5, 1, '#583b24');
      r(g, x, y - 3, 1, 3, '#4e8c38');
      r(g, x - 2, y - 4, 2, 1, '#78c454');
      r(g, x + 1, y - 4, 2, 1, '#98dc6c');
      r(g, x - 1, y - 3, 1, 1, '#5ea442');
      return;
    }
    const ripe = st === 2;
    const pulse = C.glow && ripe && Math.floor(t * 2.4 + i) % 2;
    const f = pulse ? (C.f2 || lt(C.f, 0.35)) : C.f;

    switch (C.kind) {
      case 'leaf': // 青菜（白梗蓮座捲葉）
        if (!ripe) {
          r(g, x - 2, y - 3, 5, 3, C.a);
          r(g, x - 3, y - 2, 1, 2, C.a); r(g, x + 3, y - 2, 1, 2, C.a);
          r(g, x - 2, y - 4, 5, 1, C.b);
          r(g, x, y - 2, 1, 2, C.stem);
        } else {
          r(g, x - 3, y - 4, 7, 4, C.a);
          r(g, x - 4, y - 3, 1, 2, C.a); r(g, x + 4, y - 3, 1, 2, C.a);
          r(g, x - 3, y - 6, 7, 2, C.b);
          r(g, x - 2, y - 7, 5, 1, C.c);
          r(g, x - 1, y - 4, 1, 3, C.stem); r(g, x + 1, y - 4, 1, 3, C.stem);
          r(g, x, y - 5, 1, 2, C.c);
        }
        break;
      case 'chili': // 辣椒叢（多層枝葉＋垂掛彎曲紅椒）
        if (!ripe) {
          r(g, x - 2, y - 5, 5, 5, C.a);
          r(g, x - 3, y - 4, 7, 3, C.a);
          r(g, x - 2, y - 6, 5, 2, C.b);
        } else {
          r(g, x - 3, y - 7, 7, 7, C.a);
          r(g, x - 4, y - 6, 9, 4, C.a);
          r(g, x - 3, y - 8, 7, 2, C.b);
          r(g, x - 2, y - 9, 5, 1, lt(C.b, 0.2));
          // 鮮紅辣椒＋高光
          r(g, x - 3, y - 5, 1, 3, C.f); r(g, x - 2, y - 3, 1, 1, C.f);
          r(g, x + 1, y - 6, 1, 3, C.f); r(g, x + 2, y - 4, 1, 1, C.f2);
          r(g, x - 1, y - 8, 1, 2, C.f);
        }
        break;
      case 'tea': // 茶樹（修剪圓整墨綠茶叢＋頂端嫩黃茶芽）
        if (!ripe) {
          oval(g, x, y - 3, 3, 3, C.a);
          r(g, x - 2, y - 5, 4, 2, C.b);
        } else {
          oval(g, x, y - 4, 4, 3, C.a);
          oval(g, x, y - 5, 3, 2, C.b);
          r(g, x - 3, y - 6, 2, 1, C.f); r(g, x, y - 7, 2, 1, C.f2);
          r(g, x + 2, y - 6, 2, 1, C.f); r(g, x - 1, y - 5, 2, 1, C.f);
        }
        break;
      case 'firepepper': // 火鳳椒（翠綠簇葉＋熾焰靈椒）
        if (!ripe) {
          r(g, x - 2, y - 5, 5, 5, C.a);
          r(g, x - 2, y - 6, 5, 2, C.b);
        } else {
          r(g, x - 3, y - 7, 7, 7, C.a);
          r(g, x - 4, y - 5, 9, 3, C.a);
          r(g, x - 2, y - 8, 5, 2, C.b);
          // 火焰鳳椒
          r(g, x - 2, y - 6, 2, 3, f); r(g, x - 2, y - 6, 1, 1, C.f2);
          r(g, x + 1, y - 5, 2, 3, f); r(g, x + 2, y - 5, 1, 1, C.f2);
          r(g, x, y - 8, 1, 2, C.f2);
        }
        break;
      case 'shroom': // 段木香菇（青苔培養段木＋雙菇傘菌褶）
        r(g, x - 4, y - 2, 9, 2, '#4a3222');
        r(g, x - 4, y - 2, 9, 1, '#6e4e34');
        r(g, x - 3, y - 2, 2, 1, '#4c7e3c'); // 段木青苔
        if (!ripe) {
          r(g, x - 1, y - 4, 3, 2, C.b); r(g, x, y - 5, 1, 1, C.c);
        } else {
          // 左大菇＋右小菇
          r(g, x - 2, y - 4, 2, 2, C.f);
          r(g, x - 4, y - 6, 5, 2, C.b); r(g, x - 3, y - 7, 3, 1, C.c); r(g, x - 3, y - 6, 1, 1, C.f);
          r(g, x + 2, y - 4, 1, 2, C.f);
          r(g, x + 1, y - 5, 3, 1, C.b); r(g, x + 1, y - 6, 3, 1, C.a); r(g, x + 2, y - 6, 1, 1, C.c);
        }
        break;
      case 'lingzhi': // 靈芝（靈木＋雙層紅漆雲紋金邊傘蓋）
        r(g, x - 4, y - 2, 9, 2, '#3c241c');
        r(g, x - 4, y - 2, 9, 1, '#5c382c');
        if (!ripe) {
          r(g, x - 2, y - 4, 4, 2, C.b); r(g, x - 1, y - 5, 2, 1, C.f);
        } else {
          r(g, x - 2, y - 4, 2, 2, C.a); r(g, x + 1, y - 4, 2, 2, C.a);
          r(g, x - 4, y - 6, 5, 2, C.b); r(g, x - 3, y - 7, 3, 1, f);
          r(g, x, y - 5, 4, 2, C.c); r(g, x + 1, y - 6, 3, 1, f);
          if (pulse) r(g, x - 1, y - 8, 1, 1, '#fff6c0');
        }
        break;
      case 'lotus': // 雪蓮（霜藍蓮葉座＋多瓣晶瑩白蓮＋金蕊）
        r(g, x - 3, y - 2, 7, 2, C.a);
        r(g, x - 4, y - 2, 2, 1, C.b); r(g, x + 3, y - 2, 2, 1, C.b);
        r(g, x, y - 4, 1, 2, '#4a8878');
        if (!ripe) {
          r(g, x - 1, y - 6, 3, 2, C.b); r(g, x, y - 7, 1, 1, C.c);
        } else {
          r(g, x - 3, y - 6, 7, 2, C.c);
          r(g, x - 2, y - 8, 5, 3, '#ffffff');
          r(g, x - 1, y - 9, 3, 1, C.c);
          r(g, x - 1, y - 6, 3, 1, f);
          r(g, x, y - 7, 1, 1, '#fff4a8');
        }
        break;
      default: { // 樹類作物：桃樹、月桂、迴光果
        const h = ripe ? 9 : 6, rad = ripe ? 5 : 3;
        r(g, x - 1, y - h, 2, h, '#5a3a22');
        r(g, x - 1, y - h, 1, h, '#7c5434');
        disc(g, x, y - h - rad + 2, rad, dk(C.a, 0.2));
        disc(g, x, y - h - rad + 1, rad, C.a);
        disc(g, x - 1, y - h - rad, Math.max(2, rad - 2), C.b);
        if (ripe) {
          const pts = [[-3, -2], [2, -4], [0, -1], [-1, -6], [3, -1]];
          for (let k = 0; k < pts.length; k++) {
            const [ox, oy] = pts[k];
            r(g, x + ox, y - h + oy, k < 2 && C.kind === 'tree' ? 2 : 1, 1, k % 2 ? (C.f2 || f) : f);
          }
        }
        break;
      }
    }
    // 成熟十字星芒閃爍
    if (ripe && (Math.floor(t * 3) + i * 7) % 13 === 0) {
      r(g, x + 2, y - 11, 1, 3, '#fffce0');
      r(g, x + 1, y - 10, 3, 1, '#fffce0');
      r(g, x + 2, y - 10, 1, 1, '#ffffff');
    }
  };

  const Farm = {
    st: {},
    plots(n) {
      const cols = n <= 2 ? Math.max(1, n) : Math.ceil(n / 2), rows = n <= 2 ? 1 : 2;
      const tw = cols * PW + (cols - 1) * 10, x0 = 166 - tw / 2, y0 = rows === 1 ? 100 : 80;
      const out = [];
      for (let i = 0; i < n; i++) { const row = rows === 1 ? 0 : Math.floor(i / cols), col = rows === 1 ? i : i % cols; out.push({ x: R(x0 + col * (PW + 10)), y: y0 + row * (PH + 12), row, col }); }
      out.x0 = x0; out.tw = tw; out.cols = cols; out.rows = rows; out.y0 = y0;
      return out;
    },
    stage(p) { const C = p && p.crop && CROPS[p.crop]; if (!C) return -1; const k = p.progress / C.days; return k >= 1 ? 2 : k < 0.34 ? 0 : 1; },
    plants(P, crop) {
      const tr = CROP[crop] && (CROP[crop].kind === 'tree' || CROP[crop].kind === 'osmanthus' || CROP[crop].kind === 'huiguang'), out = [];
      if (tr) for (let row = 0; row < 2; row++) for (let c = 0; c < 3; c++) out.push({ x: P.x + 10 + c * 18, y: P.y + 17 + row * 17, row });
      else for (let row = 0; row < 3; row++) for (let c = 0; c < 6; c++) out.push({ x: P.x + 6 + c * 9, y: P.y + 12 + row * 11, row });
      return out;
    },
    spot(P) { return { x: P.x + 10 + Math.floor(Math.random() * 5) * 9 + 1, y: P.y + 13 + Math.floor(Math.random() * 3) * 11 }; },
    actFor(i, e) {
      const st = this.stage(G.farm[i]), wet = e.weather === 'rain' || e.weather === 'snow';
      if (st < 0) return 'f_hoe';
      if (st === 2) return 'f_look';
      const a = st === 0 ? (wet ? 'f_weed' : 'f_water') : U.pick(['f_weed', 'f_hoe', 'f_water']);
      return a === 'f_water' && wet ? 'f_weed' : a;
    },
    pick(s, P, place, taken) {
      const list = [];
      for (let i = 0; i < P.length; i++) { const st = this.stage(G.farm[i]); list.push([i, (i === s.plot ? 0.2 : 1) * (taken[i] ? 0.2 : 1) * (st === 0 || st === 1 ? 3 : 1)]); }
      const i = U.weighted(list), to = P[i], q = this.spot(to);
      const aisle = (p) => p.y + PH + 6;
      if (place || s.plot < 0 || !P[s.plot]) { s.x = q.x; s.y = q.y; s.path = []; }
      else {
        const from = P[s.plot], path = [{ x: s.x, y: aisle(from) }];
        if (from.row !== to.row) {
          const gaps = [P.x0 - 7, P.x0 + P.tw + 7]; for (let c = 0; c < P.cols - 1; c++) gaps.push(P.x0 + c * (PW + 10) + PW + 5);
          const gx = gaps.reduce((b, v) => Math.abs(v - s.x) + Math.abs(v - q.x) < Math.abs(b - s.x) + Math.abs(b - q.x) ? v : b, gaps[0]);
          path.push({ x: gx, y: aisle(from) }, { x: gx, y: aisle(to) });
        }
        path.push({ x: q.x, y: aisle(to) }, { x: q.x, y: q.y });
        s.path = path;
      }
      s.plot = i; s.act = null;
    },
    step(dt, e, P) {
      const ids = State.joined().filter(id => State.available(id) && LOOKS[id] && G.companions[id].job === 'farm');
      for (const id in this.st) if (!ids.includes(id) || this.st[id].n !== P.length) delete this.st[id];
      const f = pace(e), taken = {};
      for (const id in this.st) taken[this.st[id].plot] = 1;
      ids.forEach((id, n) => {
        let s = this.st[id];
        if (!s) { s = this.st[id] = { id, look: LOOKS[id], phase: n * 1.7, phase0: n * 3.1, path: [], wait: 0, plot: -1, n: P.length }; this.pick(s, P, true, taken); taken[s.plot] = 1; }
        if (s.path.length) {
          let budget = 30 * dt * f; s.moving = budget > 0; s.act = null;
          while (budget > 0 && s.path.length) {
            const tg = s.path[0], dx = tg.x - s.x, dy = tg.y - s.y, d = Math.hypot(dx, dy);
            if (d <= budget) { s.x = tg.x; s.y = tg.y; s.path.shift(); budget -= d; } else { s.x += dx / d * budget; s.y += dy / d * budget; budget = 0; }
          }
        } else {
          s.moving = false;
          if (!s.act) { s.act = this.actFor(s.plot, e); s.wait = 4.5 + Math.random() * 4; }
          s.wait -= dt * f;
          if (s.wait <= 0 && P.length > 1) this.pick(s, P, false, taken);
          else if (s.wait <= 0) { s.act = null; const q = this.spot(P[0]); s.path = [{ x: s.x, y: P[0].y + PH + 6 }, { x: q.x, y: P[0].y + PH + 6 }, q]; }
        }
      });
      return ids.map(id => this.st[id]);
    },
  };
  const ACT_TEXT = { f_hoe: '正在翻土', f_water: '正在澆水', f_weed: '正在拔草', f_look: '在看作物長得怎麼樣' };

  // 繪製古韻石井（砌石井欄＋青苔＋木架瓦頂小亭＋轆轤木桶）
  const drawWell = (g, wx, wy, season) => {
    wx = R(wx); wy = R(wy);
    oval(g, wx, wy + 3, 12, 3, 'rgba(20,16,10,0.24)');
    // 砌石圓井欄
    r(g, wx - 9, wy - 6, 19, 8, '#8a867e');
    r(g, wx - 9, wy - 6, 5, 8, '#aba69c');
    r(g, wx + 5, wy - 6, 5, 8, '#66625a');
    r(g, wx - 9, wy - 3, 19, 1, '#58544c');
    for (let sx = wx - 5; sx <= wx + 5; sx += 5) r(g, sx, wy - 5, 1, 6, '#58544c');
    // 井口石緣與深邃井水
    r(g, wx - 10, wy - 7, 21, 2, '#c8c4b8');
    r(g, wx - 10, wy - 5, 21, 1, '#6c6860');
    r(g, wx - 7, wy - 6, 15, 2, '#1e3446');
    r(g, wx - 4, wy - 6, 5, 1, '#4c86a8');
    // 雙木支架＋轆轤橫軸＋吊繩與木桶
    r(g, wx - 9, wy - 22, 2, 16, '#5e3e24'); r(g, wx - 9, wy - 22, 1, 16, '#845a36');
    r(g, wx + 8, wy - 22, 2, 16, '#5e3e24'); r(g, wx + 8, wy - 22, 1, 16, '#845a36');
    r(g, wx - 7, wy - 18, 15, 2, '#9a7244'); // 轆轤軸
    r(g, wx + 10, wy - 18, 2, 3, '#6e4c2c'); // 搖柄
    r(g, wx, wy - 17, 1, 8, '#d4bc88');
    r(g, wx - 2, wy - 10, 5, 4, '#7a5230'); r(g, wx - 2, wy - 9, 5, 1, '#482e1a');
    // 井頂雙坡瓦檐
    const rc = ['#2e2830', '#4a424c', '#6c626c'];
    for (let k = 0; k < 5; k++) {
      const cw = 25 - k * 3;
      r(g, wx - (cw >> 1), wy - 21 - k, cw, 1, k === 0 ? rc[0] : k === 4 ? '#9c8664' : rc[1]);
      if (k > 0 && k < 4) for (let vx = wx - (cw >> 1) + 2; vx < wx + (cw >> 1) - 1; vx += 3) r(g, vx, wy - 21 - k, 1, 1, rc[2]);
    }
    if (season === 3) r(g, wx - 10, wy - 25, 21, 1, '#f0f6fa');
    else { r(g, wx - 8, wy + 1, 3, 1, '#4c8240'); r(g, wx + 7, wy + 2, 2, 1, '#58904a'); } // 井腳青苔
  };

  // 繪製稻草人（斗笠＋麻布面＋補丁衣衫＋袖口稻草鬚）
  const drawScarecrow = (g, sx, sy) => {
    sx = R(sx); sy = R(sy);
    oval(g, sx, sy + 1, 5, 2, 'rgba(20,16,10,0.22)');
    // 竹木十字架
    r(g, sx, sy - 23, 2, 23, '#664828');
    r(g, sx, sy - 23, 1, 23, '#88643a');
    r(g, sx - 8, sy - 16, 17, 2, '#664828');
    // 袖口探出的金黃稻草束
    r(g, sx - 9, sy - 16, 2, 3, '#dcb45c'); r(g, sx - 10, sy - 15, 1, 2, '#f0ce78');
    r(g, sx + 8, sy - 16, 2, 3, '#dcb45c'); r(g, sx + 10, sy - 15, 1, 2, '#f0ce78');
    // 藍布舊衫＋補丁＋腰繩＋衣擺草鬚
    r(g, sx - 4, sy - 16, 9, 9, '#4c6684');
    r(g, sx - 4, sy - 16, 3, 9, '#6482a2');
    r(g, sx - 7, sy - 15, 3, 4, '#4c6684');
    r(g, sx + 5, sy - 15, 3, 4, '#3c526c');
    r(g, sx + 1, sy - 11, 3, 3, '#b88248'); // 縫補布塊
    r(g, sx - 4, sy - 10, 9, 1, '#c8a050'); // 草繩腰帶
    for (let dx = -3; dx <= 3; dx += 2) r(g, sx + dx, sy - 7, 1, 2, '#dcb45c');
    // 麻布袋臉＋縫線眉目
    r(g, sx - 2, sy - 21, 5, 5, '#e8d4a0');
    r(g, sx + 2, sy - 21, 1, 5, '#c8b07a');
    r(g, sx - 1, sy - 19, 1, 1, '#2c1c12'); r(g, sx + 1, sy - 19, 1, 1, '#2c1c12');
    r(g, sx - 1, sy - 17, 3, 1, '#7a5436');
    // 圓錐竹編斗笠
    r(g, sx - 6, sy - 22, 13, 1, '#a07834');
    r(g, sx - 5, sy - 23, 11, 1, '#cca04e');
    r(g, sx - 3, sy - 24, 7, 1, '#e0ba66');
    r(g, sx - 1, sy - 25, 3, 1, '#f0cf80');
  };

  // 繪製盛滿蔬果的編織竹籮
  const drawBasket = (g, bx, by) => {
    bx = R(bx); by = R(by);
    oval(g, bx + 5, by + 6, 7, 2, 'rgba(20,16,10,0.22)');
    r(g, bx, by, 11, 6, '#b48a50');
    r(g, bx, by, 3, 6, '#cfa464');
    r(g, bx + 8, by, 3, 6, '#8a6434');
    for (let vy = by + 1; vy < by + 6; vy += 2) for (let vx = bx + ((vy & 2) ? 1 : 2); vx < bx + 10; vx += 3) r(g, vx, vy, 1, 1, '#7a562a');
    r(g, bx - 1, by, 13, 1, '#7a562a');
    // 籃內青菜與紅果
    r(g, bx + 1, by - 2, 4, 2, '#5ea844'); r(g, bx + 2, by - 3, 2, 1, '#8ed464');
    r(g, bx + 6, by - 2, 3, 2, '#df4834'); r(g, bx + 7, by - 2, 1, 1, '#ff9878');
  };

  const paintFarm = (g, e, P) => {
    const s = SEAS[e.season], Rn = rng(4700 + P.length);
    // ---------- 1. 天空與層巒遠山 ----------
    paintSky(g, e, 54, Rn);
    paintPeaks(g, Rn, 54, 22, s.hill, e, { count: 5, pavilion: true, mistA: 0.36 });
    paintPeaks(g, Rn, 60, 12, s.hill2, e, { count: 7, trees: true, mistA: 0.24 });

    // ---------- 2. 廣闊草坡（Bayer 景深漸層＋遠樹林帶） ----------
    ditherGrad(g, 58, 180, [s.grassD, s.grass, mix(s.grass, s.grass2, 0.35), s.grass]);
    // 籬笆後方遠景低矮圓潤灌木樹叢（避免生硬方塊感）
    const hedgeD = mix(s.grassD, s.leafD, 0.55), hedgeL = mix(s.grass, s.leaf, 0.5);
    for (let x = 2; x < 318; x += 9 + R(Rn() * 5)) {
      if (x >= 2 && x <= 29) continue;
      const rad = 3 + R(Rn() * 3);
      oval(g, x, 61, rad + 2, rad, hedgeD);
      oval(g, x - 1, 60, rad, Math.max(2, rad - 1), hedgeL);
    }
    // 錯落有致的園外林木（混合高度與樹種，不排隊複製貼上）
    const treeSpots = [42, 74, 108, 146, 182, 218, 256, 294];
    for (let i = 0; i < treeSpots.length; i++) {
      const tx = treeSpots[i] + R((Rn() - 0.5) * 12);
      const th = 22 + R(Rn() * 14);
      if (i % 3 === 1 && typeof PXBG43 !== 'undefined' && PXBG43.pine) {
        PXBG43.pine(g, tx, 64, th + 6, e.season === 3 ? '#5e7682' : e.season === 2 ? '#445e3e' : '#26563c');
      } else {
        tree(g, Rn, tx, 64, th, s, e.season);
      }
    }

    // ---------- 3. 田園竹籬與柴扉 ----------
    // 籬笆底影
    r(g, 30, 68, 290, 2, 'rgba(20,18,10,0.22)');
    r(g, 30, 60, 290, 2, '#62482c'); r(g, 30, 60, 290, 1, '#84643e');
    r(g, 30, 65, 290, 2, '#62482c'); r(g, 30, 65, 290, 1, '#84643e');
    for (let x = 31; x < 320; x += 7) {
      const topOff = ((x * 13) % 3) === 0 ? 1 : 0;
      r(g, x, 57 + topOff, 3, 12 - topOff, '#886840');
      r(g, x, 57 + topOff, 1, 12 - topOff, '#b08e5a');
      r(g, x + 2, 57 + topOff, 1, 12 - topOff, '#5e4428');
      // 交叉處麻繩綁結
      r(g, x, 60, 3, 1, '#c8aa70'); r(g, x, 65, 3, 1, '#c8aa70');
    }
    // 左側通後院的木門柱（柴扉門框）
    r(g, 0, 57, 3, 12, '#886840');
    for (const gx of [3, 26]) {
      r(g, gx, 53, 4, 17, '#5c4026');
      r(g, gx, 53, 1, 17, '#88623c');
      r(g, gx - 1, 52, 6, 2, '#785634');
      r(g, gx, 69, 5, 2, 'rgba(20,16,10,0.25)');
    }

    // ---------- 4. 柔和邊緣的田間踩踏土路＋草叢野花 ----------
    const dirt = mix(s.grass, '#a6885c', e.season === 3 ? 0.34 : 0.66);
    const dirtD = dk(dirt, 0.16), dirtL = lt(dirt, 0.14);
    const padRect = (x0, y0, w, h) => {
      x0 = R(x0); y0 = R(y0); w = R(w); h = R(h);
      r(g, x0, y0, w, h, dirt);
      // 柔和不規則土路邊緣（ Bayer 交界柔化，告別生硬直角框）
      for (let x = x0; x < x0 + w; x++) {
        if ((x + y0) & 1) r(g, x, y0 - 1, 1, 1, dirt);
        if ((x + y0 + h) & 1) r(g, x, y0 + h, 1, 1, dirt);
      }
      for (let y = y0; y < y0 + h; y++) {
        if ((x0 + y) & 1) r(g, x0 - 1, y, 1, 1, dirt);
        if ((x0 + w + y) & 1) r(g, x0 + w, y, 1, 1, dirt);
      }
      speckle(g, Rn, x0 + 1, y0 + 1, w - 2, h - 2, dirtD, Math.max(12, R((w * h) / 140)));
      speckle(g, Rn, x0 + 1, y0 + 1, w - 2, h - 2, dirtL, Math.max(8, R((w * h) / 220)));
    };
    padRect(8, 63, 16, 117);
    padRect(P.x0 - 10, P.y0 - 7, P.tw + 20, P.rows * (PH + 12) + 4);
    padRect(16, P.y0 - 7, Math.max(8, P.x0 - 22), 11);
    // 小路入口步石
    for (let sy = 67; sy < 86; sy += 7) {
      r(g, 11 + (sy & 2), sy, 9, 3, '#a6a094');
      r(g, 12 + (sy & 2), sy, 6, 1, '#ccc6b8');
    }

    // 草地細節（草芽小簇＋季節花點）
    speckle(g, Rn, 0, 69, 320, 108, s.grass2, 160);
    for (let i = 0; i < 42; i++) {
      const gx = 2 + R(Rn() * 314), gy = 72 + R(Rn() * 102);
      if (gx >= P.x0 - 11 && gx <= P.x0 + P.tw + 11 && gy >= P.y0 - 8 && gy <= P.y0 + P.rows * (PH + 12)) continue;
      if (gx >= 6 && gx <= 26) continue;
      r(g, gx, gy, 1, 2, s.grassD);
      r(g, gx + 1, gy - 1, 1, 3, s.grass2);
      r(g, gx + 2, gy, 1, 2, s.grassD);
      if (Rn() < 0.28) r(g, gx + 1, gy - 2, 1, 1, s.flower[i % s.flower.length]);
    }

    // ---------- 5. 精繪木框田圃與翻耕壟溝 ----------
    const soil = e.weather === 'rain' ? dk(SOIL, 0.2) : SOIL;
    const soilHi = lt(soil, 0.14), soilLo = dk(soil, 0.24), furrow = dk(soil, 0.34);
    const frameC = '#5c3c22', frameHi = '#845a36', frameLo = '#362012';
    for (const p of P) {
      // 外部投影與木圍框
      r(g, p.x - 2, p.y + PH + 2, PW + 5, 2, 'rgba(20,14,8,0.26)');
      r(g, p.x + PW + 2, p.y, 1, PH + 3, 'rgba(20,14,8,0.2)');
      r(g, p.x - 2, p.y - 2, PW + 4, PH + 4, frameC);
      r(g, p.x - 2, p.y - 2, PW + 4, 1, frameHi);
      r(g, p.x - 2, p.y - 2, 1, PH + 4, frameHi);
      r(g, p.x - 2, p.y + PH + 1, PW + 4, 1, frameLo);
      r(g, p.x + PW + 1, p.y - 2, 1, PH + 4, frameLo);
      // 四角木樁釘頭
      for (const [cx, cy] of [[p.x - 2, p.y - 2], [p.x + PW, p.y - 2], [p.x - 2, p.y + PH], [p.x + PW, p.y + PH]]) {
        r(g, cx, cy, 2, 2, '#9a7044'); r(g, cx + 1, cy + 1, 1, 1, frameLo);
      }
      // 肥沃田土與立體三條翻耕壟溝
      r(g, p.x, p.y, PW, PH, soil);
      r(g, p.x, p.y, PW, 1, furrow); // 框內上緣陰影
      for (let row = 0; row < 3; row++) {
        const ry = p.y + 4 + row * 11;
        r(g, p.x + 1, ry, PW - 2, 1, soilHi);       // 壟頂受光
        r(g, p.x + 1, ry + 1, PW - 2, 6, soil);      // 壟坡
        r(g, p.x + 1, ry + 7, PW - 2, 2, soilLo);    // 壟溝暗影
        r(g, p.x + 1, ry + 9, PW - 2, 1, furrow);    // 溝底深影
      }
      speckle(g, Rn, p.x + 1, p.y + 1, PW - 2, PH - 2, furrow, 16);
      speckle(g, Rn, p.x + 1, p.y + 1, PW - 2, PH - 2, soilHi, 10);
      if (e.season === 3) {
        // 冬季壟頂薄霜雪
        for (let row = 0; row < 3; row++) r(g, p.x + 2, p.y + 4 + row * 11, PW - 4, 1, 'rgba(240,248,255,0.65)');
        speckle(g, Rn, p.x, p.y, PW, PH, '#eef4fa', 12);
      }
    }

    // ---------- 6. 水井、稻草人、收穫竹籮 ----------
    const wx = 300, wy = 78;
    if (P.x0 + P.tw < 280 || P.y0 > 86) drawWell(g, wx, wy, e.season);
    const sx = P.x0 + P.tw + 16 < 310 ? P.x0 + P.tw + 16 : 307, sy = P.y0 + (P.rows === 1 ? 30 : 64);
    drawScarecrow(g, sx, sy);
    drawBasket(g, 10, 169);
    return {};
  };

  const drawFarm = (g, e, dt) => {
    const P = Farm.plots(G.farm.length), t = T();
    const c = bg('farm', envKey(e) + '|' + P.length, (b) => paintFarm(b, e, P));
    g.drawImage(c.cv, 0, 0);
    const items = [];
    G.farm.forEach((p, i) => {
      if (!P[i]) return;
      const st = Farm.stage(p);
      if (st < 0) return;
      const C = CROP[p.crop] || CROP.veg, pl = Farm.plants(P[i], p.crop), rows = {};
      pl.forEach((q, k) => { (rows[q.y] = rows[q.y] || []).push([q, k]); });
      for (const y in rows) items.push({ y: +y, draw: () => rows[y].forEach(([q, k]) => drawPlant(g, C, st, q.x, q.y, i * 20 + k, t)) });
      // 田邊精緻小木牌（收進列距內，不再遮擋上排作物）
      items.push({ y: P[i].y - 3, draw: () => {
        const ic = typeof iconCanvas === 'function' && CROPS[p.crop] ? iconCanvas(CROPS[p.crop].item) : null;
        const bx = P[i].x + PW - 13, by = P[i].y - 13;
        r(g, bx + 6, by + 11, 2, 4, '#5a3e24');
        r(g, bx + 6, by + 11, 1, 4, '#845e38');
        if (ic) {
          r(g, bx + 1, by + 1, 13, 11, 'rgba(20,12,8,0.24)');
          r(g, bx, by, 13, 11, '#785634');
          r(g, bx, by, 13, 1, '#a47c4e');
          r(g, bx + 1, by + 1, 11, 9, '#f0e2c0');
          r(g, bx + 1, by + 1, 11, 1, '#faf2dc');
          const sz = Math.min(9, ic.width, ic.height);
          g.drawImage(ic, 0, 0, ic.width, ic.height, bx + R((13 - sz) / 2), by + R((11 - sz) / 2), sz, sz);
        }
      } });
    });
    const men = P.length ? Farm.step(dt, e, P) : [];
    for (const s of men) items.push({ y: s.y + 0.5, draw: () => Sim.drawEntity(g, s, e.min) });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
    Amb.step(dt, e, 'farm'); Amb.draw(g);
    weatherFx(g, e); lightFx(g, e);
    return men.map(s => ({ x: s.x, y: s.y, text: `<b>${State.name(s.id)}</b>　${s.moving ? '正走去另一塊田' : ACT_TEXT[s.act] || '在田裡忙'}` }));
  };

  // 田裡的四個動作（畫法同 v32anim 的 ACT32：座標以腳底為原點，平滑緩動＋Ｑ版自然手比例）
  const FARM_ACTS = {
    f_hoe: {
      P: 1.4,
      body(k) { const dn = k > 0.48; return { hide: 'LR', lx: dn && k < 0.78 ? 1 : 0, ly: dn && k < 0.74 ? 1 : 0 }; },
      front(d) {
        const lx = d.p.lx;
        if (d.k < 0.48) {
          const raw = d.k / 0.48, q = raw * raw * (3 - 2 * raw);
          const hx = R(5 - q * 1.5), hy = R(-12 - q * 5);
          const [la, lb] = d.arm('L', -1, R(-7 - q * 1.5));
          const [ra, rb] = d.arm('R', R(3 + q * 1), R(-8 - q * 2));
          d.ln('#8a6238', la, lb, hx, hy, 'u'); d.u('#9aa0a8', hx - 1, hy - 1, 4, 2);
          d.u(d.skin, la, lb); d.u(d.skin, ra, rb);
        } else {
          const hit = seg(d.k, 0.48, 0.62);
          const [la, lb] = d.arm('L', -1, -7);
          const [ra, rb] = d.arm('R', 5, -5);
          d.ln('#8a6238', la, lb, 8 - lx, R(-12 + hit * 10), 'u');
          d.u('#9aa0a8', 7 - lx, R(-12 + hit * 10), 2, 3);
          d.u(d.skin, la, lb); d.u(d.skin, ra, rb);
          if (d.k > 0.54 && d.k < 0.72) { d.u('#6a4a2e', 10 - lx, -3); d.u('#6a4a2e', 6 - lx, -4); d.u('#8a6a46', 11 - lx, -1); }
        }
      },
    },
    f_water: {
      P: 2.4,
      body(k) { return { hide: 'R', lx: k < 0.3 ? 1 : 0, ly: k < 0.3 ? 1 : 0 }; },
      front(d) {
        d.f('#7a5230', 6, -5, 5, 5); d.f('#5a3a20', 6, -4, 5, 1); d.f('#5a3a20', 6, -1, 5, 1); d.f('#6ab0d8', 7, -5, 3, 1);
        const u = d.k < 0.25 ? 0 : d.k < 0.45 ? (function (x) { return x * x * (3 - 2 * x); })(seg(d.k, 0.25, 0.45)) : d.k < 0.88 ? 1 : 1 - seg(d.k, 0.88, 1);
        const [hx, hy] = d.arm('R', 6, R(-6 - u * 3));
        d.u('#c8a868', hx + 1, hy - (u > 0.5 ? 1 : 0), 3, 2);
        if (d.k > 0.45 && d.k < 0.90) {
          for (let i = 0; i < 3; i++) {
            const w = ((d.t * 2.2) + i / 3) % 1;
            d.al(0.9 - w * 0.5);
            d.u('#8ad0f0', hx + 4 + (i % 2), hy + 1 + R(w * (-hy - 2)));
          }
          d.al(1);
        }
      },
    },
    f_weed: {
      P: 1.8,
      body(k) { return { hide: 'LR', lx: 1, ly: 1, hy: k < 0.55 ? 1 : 0 }; },
      front(d) {
        const pull = d.k > 0.52, u = pull ? Math.min(1, seg(d.k, 0.52, 0.72)) : 0;
        const hy = R(-4 - u * 2);
        d.arm('L', -2, hy); d.arm('R', 5, hy);
        if (!pull) { d.f('#5a9a3c', 7, -3, 1, 3); d.f('#7ac050', 8, -2, 1, 2); d.f('#5a9a3c', 6, -2, 1, 2); }
        else { d.u('#5a9a3c', 5, hy - 2, 1, 2); d.u('#7ac050', 6, hy - 3, 1, 3); d.u('#6a4a2e', 5, hy, 2, 1); }
      },
    },
    f_look: {
      P: 4,
      body(k) { return { hide: 'R', hy: k > 0.82 ? 1 : 0 }; },
      front(d) {
        const u = d.k < 0.14 ? seg(d.k, 0, 0.14) : d.k < 0.86 ? 1 : 1 - seg(d.k, 0.86, 1);
        const [hx, hy] = d.arm('R', R(3 - u), R(-6 - u * 4));
        if (u > 0.7) d.u(d.skin, hx - 2, hy, 2, 1);
      },
    },
  };

  // ============================================================
  //  切換
  // ============================================================
  const NAMES = [['front', '門前'], ['f1', '一樓'], ['f2', '二樓'], ['rest', '後院'], ['farm', '田地']];
  const View45 = {
    v: 'f1', hit: [], last: 0,
    ok() {
      const ph = typeof Game !== 'undefined' ? Game.phase : '';
      return !!(typeof G !== 'undefined' && G && (ph === 'prep' || ph === 'business'));
    },
    cur() {
      if (!this.ok()) return 'f1';
      if (this.v === 'f2' && !State.has2F()) return 'f1';
      return this.v;
    },
    out() { const v = this.cur(); return v === 'front' || v === 'rest' || v === 'farm'; },
    set(v) { this.v = v; this.hit = []; this.sync(); },
    sync() {
      const wrap = document.getElementById('stage-wrap'); if (!wrap || typeof UI === 'undefined') return;
      let bar = document.getElementById('view45');
      if (!this.ok()) {
        if (this.v !== 'f1') { this.v = 'f1'; Front.reset(); }
        UI.floor2 = false;
        if (bar && bar.style.display !== 'none') bar.style.display = 'none';
        if (wrap.classList.contains('v45out')) wrap.classList.remove('v45out');
        return;
      }
      if (!bar) {
        bar = document.createElement('div'); bar.id = 'view45';
        bar.innerHTML = NAMES.map(([k, n]) => `<button type="button" data-v45="${k}">${n}<i></i></button>`).join('');
        bar.addEventListener('click', (ev) => { const b = ev.target.closest('[data-v45]'); if (b) { ev.stopPropagation(); View45.set(b.dataset.v45); } });
        wrap.appendChild(bar);
      }
      if (bar.style.display === 'none') bar.style.display = '';
      const cur = this.cur(), has2 = State.has2F();
      UI.floor2 = cur === 'f2';
      const ripe = (G.farm || []).filter(p => Farm.stage(p) === 2).length;
      const up = typeof Floor2 !== 'undefined' && has2 ? Floor2.guests() : 0;
      for (const b of bar.children) {
        const k = b.dataset.v45, on = k === cur;
        if (b.classList.contains('on') !== on) b.classList.toggle('on', on);
        if (k === 'f2') { const d = has2 ? '' : 'none'; if (b.style.display !== d) b.style.display = d; }
        const badge = k === 'f2' && up ? String(up) : k === 'farm' && ripe ? '熟' : '';
        if (b.lastChild.textContent !== badge) b.lastChild.textContent = badge;
      }
      const out = this.out();
      if (wrap.classList.contains('v45out') !== out) wrap.classList.toggle('v45out', out);
    },
    draw(g, opts) {
      const v = this.cur(), e = env(opts || {}), now = T();
      const dt = clamp(now - (this.last || now), 0, 0.1); this.last = now;
      g.imageSmoothingEnabled = false;
      this.hit = (v === 'front' ? drawFront : v === 'rest' ? drawRest : drawFarm)(g, e, dt) || [];
    },
    tap(ev) {
      if (!this.out() || !this.hit.length) return;
      const cv = ev.currentTarget, b = cv.getBoundingClientRect();
      const x = (ev.clientX - b.left) / b.width * 320, y = (ev.clientY - b.top) / b.height * 180;
      let best = null, bd = 1e9;
      for (const h of this.hit) { const dx = Math.abs(h.x - x), dy = y - (h.y - 9); if (dx <= 9 && Math.abs(dy) <= 13 && dx + Math.abs(dy) < bd) { bd = dx + Math.abs(dy); best = h; } }
      if (best && UI.toast) UI.toast(best.text);
    },
    Front, Farm, Rest, Amb, arenaBg,
  };
  window.View45 = View45;

  const install = () => {
    if (typeof Sim === 'undefined' || typeof UI === 'undefined' || !Sim.draw) return;
    if (typeof Life32 !== 'undefined' && Life32.ACTS) for (const k in FARM_ACTS) if (!Life32.ACTS[k]) Life32.ACTS[k] = FARM_ACTS[k];
    const d0 = Sim.draw;
    let warned = false;
    Sim.draw = function (g, opts) {
      if (View45.out()) {
        try { View45.draw(g, opts); return; } catch (err) { if (!warned) { warned = true; console.error(err); } View45.v = 'f1'; }
      }
      return d0.apply(this, arguments);
    };
    UI.syncFloor = function () { View45.sync(); };
    const old = document.getElementById('floorBtn'); if (old) old.remove();
    const sp0 = Sim.spawnParty, ml0 = Sim.makeGuestLook;
    Sim.makeGuestLook = function (TT) { if (this._looks45 && this._looks45.length) return this._looks45.shift(); return ml0.apply(this, arguments); };
    Sim.spawnParty = function (type, size, opts) {
      let rec = null;
      if (Front.pend.length && !(opts && (opts.lodger || opts.from === 'stairs' || opts.state))) {
        const intent = (opts && opts.intent) || 'dine';
        rec = Front.pend.find(p => !p.in && p.type === type && p.size === size && p.intent === intent && !this.arrivals.includes(p.a)) || null;
      }
      if (rec) { rec.in = true; this._looks45 = rec.looks.slice(); }
      try { return sp0.apply(this, arguments); } finally { this._looks45 = null; }
    };
    const rm0 = Sim.remove;
    Sim.remove = function (p) {
      try {
        if (View45.cur() === 'front' && p && p.state === 'leaving' && p.members && p.members.length && p.members[0].x < SCENE.F2 && p.members[0].y > 165) {
          Front.leave.push({ looks: p.members.map(m => m.look), s: 0, dir: Math.random() < 0.5 ? 1 : -1, ph: Math.random() * 10 });
        }
      } catch (err) { }
      return rm0.apply(this, arguments);
    };
    const cv = document.getElementById('scene');
    if (cv) cv.addEventListener('click', (ev) => View45.tap(ev));
  };
  window.addEventListener('load', () => setTimeout(install, 60));
})();
