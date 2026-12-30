// 畫面第 4 包：原本的 5 支檔案照載入順序合併（2026-12-16，行為沒有變，用 tools/verify.js 比對過）。
// 每一段開頭有「// ===== [原本的檔名] 用途 =====」，可以直接搜尋 [檔名]，或用 node tools/where.js --section 檔名。
// 這一包有：v43bg、v39pose、v39mfx、v43mon、v43char

;
// ===== [v43bg.js] 祕境與客棧窗景背景重製（v89 起畫法工具開放成 `window.BG43`，後來加的背景用同一套 =====
// ============================================================
//  v43：仙俠山水像素背景重製
//  ・以 320×180 精緻像素美術重新打造全遊戲祕境背景與客棧窗景內裝
//  ・維持仙俠山水像素風格（非寫實）：Bayer 4×4 有序抖動漸層、青綠／水墨
//    層巒疊嶂與皴法明暗、流雲雲海、飛簷翹角古建築、層次林木、水面倒影
//  ・柔和像素氛圍光暈取代舊版生硬同心圓與左右直條暗角
//  ・載入順序：接在 v39floors.js 之後（index.html）
// ============================================================

(function () {
  if (typeof BGX === 'undefined') return;

  // ---------- 1. 像素工具庫（Bayer 抖動、色相偏移明暗、山水造型）----------
  const BAYER4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];

  // v58：最深處（jl5）沙漏的位置，蝕歲龍的戰場造型要纏在它上面
  // v179（2026-12-22）：沙漏重畫成蓮花座、青玉柱、腰上一面太極盤，明暗只分三階。每一格的顏色由 HG58.at(x, y) 決定（回傳 COL 的代號，沙漏以外是 null），
  // 背景（jl5）、蝕歲龍繞到後面時要擋掉的地方（art-06 hour57）、圖鑑的全身（hour61）都讀同一份，改這裡三邊會一起變
  window.HG58 = { X: 243, Y0: 24, Y1: 146, YM: 86, P0: 209, P1: 277,
    COL: { hgo: '#341e0c', hg1: '#5c3812', hg2: '#8e5e22', hg3: '#c8923a', hg4: '#f0c860', hg5: '#fff4bc',   // 金框，由暗到亮
      hs1: '#8c4a12', hs2: '#c07420', hs3: '#e69c2c', hs4: '#f8c44c', hs5: '#fff0a0',                       // 砂
      hl0: '#4c6a94', hl1: '#88aed0', hl2: '#b8d8e6', hl3: '#d4ecf0', hl4: '#e8f8f6', hl5: '#ffffff',      // 玻璃
      hb: '#8478a8', hbd: '#645890', hr: '#c83848', hrl: '#ff9aa0', hx: '#ffe9ac',
      hj1: '#1c5458', hj2: '#2e8480', hj3: '#4cb0a0', hj4: '#a0e4cc', hw: '#fbf6e4', hk: '#2a2440' },                         // 玻璃後面的龍身、紅寶石、破洞、青玉、太極
    // 玻璃的半寬：上下兩顆圓肚子，靠近蓋子的地方收回來一點，腰身是平順的弧線
    hw(y) { const d = Math.min(1, Math.abs(y + 0.5 - 86) / 59); return 2 + 24.5 * Math.sin(Math.PI * 0.64 * Math.pow(d, 1.3)); },
    kind(c) { return !c ? null : c[1] === 'l' || c === 'hx' ? 'glass' : 'solid'; },
    at(x, y) {
      const H = HG58, W = 74, x0 = 206, y0 = 16, h = 142;
      if (!H._m) { H._m = new Array(W * h); for (let j = 0; j < h; j++) for (let i = 0; i < W; i++) H._m[j * W + i] = H.cell(x0 + i, y0 + j); }
      x = Math.floor(x) - x0; y = Math.floor(y) - y0;
      return x < 0 || y < 0 || x >= W || y >= h ? null : H._m[y * W + x];
    },
    cell(x, y) {
      const H = HG58, dx = x + 0.5 - H.X, ad = Math.abs(dx), Y = y + 0.5;
      // 明暗只分三階（光從左上來），不用網點，看起來是平的像素圖
      const tone = (n, k, up = 0) => k + Math.max(1, Math.min(5, (n < -0.35 ? 4 : n < 0.55 ? 3 : 2) + up));
      // 一圈蓮瓣：dn 是 1 往下垂、-1 往上開；y0 是瓣根，h 是瓣長，w 是一瓣的寬
      const petal = (R, y0, h, w, dn, off) => {
        if (ad > R) return null;
        const q = (Y - y0) * dn; if (q < 0) return null;
        const i = Math.floor((dx + off) / w + 0.5), n = ((dx + off) - i * w) / (w / 2), tip = h * (1 - Math.pow(Math.abs(n), 2.4)) - Math.abs(dx) / R * 0.6;
        if (q >= tip) return null;
        if (q > tip - 1.4 || Math.abs(n) > 0.9) return n < 0.3 ? 'hg4' : 'hg3';
        return Math.abs(n + 0.35) < 0.2 && q < h * 0.6 ? 'hj4' : n < 0.25 ? 'hj3' : 'hj2';
      };
      let c;
      // —— 上蓋：兩端翹起的金簷、一條青玉回紋、往下垂的蓮瓣 ——
      const lift = ad > 24 ? Math.pow((ad - 24) / 11, 2) * 3.4 : 0;
      if (ad < 35 && Y >= 18.5 - lift && Y < 23 - lift * 0.9) { const r = Y - (18.5 - lift); return r < 1 ? 'hg5' : r < 3 ? tone(dx / 35, 'hg') : 'hg1'; }
            if (ad < 29 && Y >= 23 && Y < 27) return Y < 24 ? 'hj1' : ((x + 1) % 6 < 4 && Y < 26) || (x + 1) % 6 === 0 ? 'hj3' : 'hj1';
      if ((c = petal(29, 27, 9.5, 14.5, 1, 0))) return c;
      if ((c = petal(28, 27, 7.5, 14.5, 1, 7.25))) return c === 'hg4' ? 'hg2' : 'hj1';
      // —— 蓮花座：往上開的蓮瓣、金箍、往下開的蓮瓣、底板 ——
      if ((c = petal(32, 149, 12, 16, -1, 0))) return c;
      if ((c = petal(31, 149, 9.5, 16, -1, 8))) return c === 'hg4' ? 'hg2' : 'hj1';
      if (ad < 28 && Y >= 149 && Y < 151) return Y < 150 ? 'hg5' : 'hg2';
      if ((c = petal(35, 151, 4.6, 14, 1, 7))) return c;
      if (ad < 33 && Y >= 151 && Y < 154) return 'hj1';
      if (ad < 37 && Y >= 154 && Y < 157) return Y < 155 ? 'hg4' : Y < 156 ? 'hg3' : 'hgo';
      // —— 前面兩根青玉柱：金箍，中間往外伸一朵如意雲 ——
      for (const s of [-1, 1]) {
        const d = dx - s * 28, q = Math.abs(Y - 86); if (Y < 27 || Y > 149) break;
        const o = d * s, cu = Math.hypot(o - 3.2, q - 3.4), cu2 = Math.hypot(o - 1.2, q - 8.2);   // 如意雲：上下各一個捲
        if (o > 1.4 && q < 7) { if (cu < 3.4) return cu < 1.1 ? 'hg1' : cu < 2.3 ? 'hg4' : 'hg2'; if (q < 1.6 && o < 7) return 'hg4'; }
        if (o > 0 && cu2 < 2.6) return cu2 < 0.8 ? 'hg1' : cu2 < 1.7 ? 'hg4' : 'hg2';
        const ring = q < 2 || (q > 26 && q < 29) || (q > 46 && q < 48);
        if (Math.abs(d) > (ring ? 3 : 2)) continue;
        return ring ? (d < -1 ? 'hg5' : d < 1 ? 'hg4' : 'hg2') : d < -1 ? 'hj4' : d < 1 ? 'hj3' : 'hj1';
      }
      // —— 腰上的太極盤：金圈、陰陽魚，左右各捲出一朵雲 ——
      const m = Math.hypot(dx, Y - 86);
      if (m < 9) {
        if (m > 7.6) return dx + (Y - 86) < 2 ? 'hg4' : 'hg2'; if (m > 6.8) return 'hgo';
        const t = Y - 86, a = Math.hypot(dx, t + 3.4), b = Math.hypot(dx, t - 3.4);
        if (a < 1.2) return 'hk'; if (b < 1.2) return 'hw'; return a < 3.4 ? 'hw' : b < 3.4 ? 'hk' : dx < 0 ? 'hw' : 'hk';
      }
      for (const [ox, oy, r] of [[12, 87.5, 3.4], [16.4, 85.5, 2.4]]) { const k = Math.hypot(ad - ox, Y - oy); if (k < r) return k < r - 2.3 ? 'hg1' : k < r - 1 ? 'hg4' : 'hg2'; }
      // —— 玻璃：像葫蘆的兩顆圓肚子 ——
      const w = H.hw(y), n = dx / w;
      if (ad <= w + 0.3 && y >= 27 && y <= 146) {
        if (ad > w - 1.1) return n < 0 ? 'hl1' : 'hl0';
        const cr = H.crack(x, y); if (cr) return cr;
        const spec = Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1, sand = (d) => (spec > 0.955 ? 'hs5' : d);
        // 上半剩下的砂：中間陷下去；下半的砂堆：一座沙丘，表面一條一條風吹的紋
        if (y < 86) { const top = 65 - ad * 0.16; if (Y >= top) return Y < top + 1.2 ? 'hs5' : sand(n > 0.5 ? 'hs3' : 'hs4'); }
        else { const cone = 108 + ad * 0.56 + 0.8 * Math.sin(dx * 0.8); if (Y >= cone) return Y < cone + 1.2 ? 'hs5' : sand((Y - cone + Math.sin(dx * 0.22) * 2.2) % 9 < 1 ? 'hs3' : n + (Y - 128) * 0.012 > 0.84 ? 'hs2' : n + (Y - 128) * 0.012 > 0.5 ? 'hs3' : 'hs4'); }
        // 玻璃裡浮著北斗七星
        const st = H.star(x, y); if (st) return st;
        if (n > -0.8 && n < -0.68 && w > 14 && (y < 86 ? y > 38 && y < 56 && y !== 52 : y > 106 && y < 122)) return 'hl5';
        if (n > 0.8 && n < 0.87 && w > 14) return 'hl3';   // 右邊緣一道反光
        return n > 0.58 ? 'hl2' : n < -0.84 ? 'hl2' : n > -0.5 && n < 0.05 && w > 14 ? 'hl4' : 'hl3';
      }
      return null;
    },
    star(x, y) {
      const H = HG58; if (!H._s) { H._s = {}; const S = [[226, 42], [231, 40], [235, 43], [238, 47], [236, 55], [243, 58], [246, 51]];
        for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]) { const m = 12; for (let i = 0; i <= m; i++) H._s[Math.round(S[a][0] + (S[b][0] - S[a][0]) * i / m) + ',' + Math.round(S[a][1] + (S[b][1] - S[a][1]) * i / m)] = 'hl2'; }
        for (const [a, b] of S) { const p = Math.round(a), q = Math.round(b); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) H._s[(p + i) + ',' + (q + j)] = 'hg4'; H._s[p + ',' + q] = 'hg2'; } }
      return H._s[x + ',' + y] || null;
    },
    // 上半右側破了一個洞，裂紋從洞口往外爬
    crack(x, y) {
      const H = HG58, ln = (x0, y0, x1, y1) => { const m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= m; i++) { const a = Math.round(x0 + (x1 - x0) * i / m), b = Math.round(y0 + (y1 - y0) * i / m); H._k[a + ',' + b] = 'hl0'; if (!H._k[(a - 1) + ',' + b]) H._k[(a - 1) + ',' + b] = 'hl5'; } };
      if (!H._k) {
        H._k = {};
        for (const p of [[251, 41, 247, 37], [256, 49, 254, 56], [254, 56, 249, 60], [258, 40, 262, 35], [232, 132, 238, 127], [238, 127, 236, 122], [238, 127, 244, 130]]) ln(...p);
        const T = [[251, 40], [259, 39], [256, 50], [249, 45]], inside = (a, b) => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) if ((T[i][1] > b) !== (T[j][1] > b) && a < (T[j][0] - T[i][0]) * (b - T[i][1]) / (T[j][1] - T[i][1]) + T[i][0]) c = !c; return c; };
        for (let b = 37; b < 53; b++) for (let a = 246; a < 262; a++) if (inside(a + 0.5, b + 0.5)) H._k[a + ',' + b] = inside(a - 0.5, b + 0.5) && inside(a + 1.5, b + 0.5) && inside(a + 0.5, b - 0.5) && inside(a + 0.5, b + 1.5) ? 'hx' : 'hl0';
      }
      return H._k[x + ',' + y] || null;
    } };
  const P = {
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    hex(c) {
      if (!c || c[0] !== '#') return [128, 128, 128];
      const n = parseInt(c.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },
    rgb(r, g, b) {
      return '#' + [r, g, b].map(v => P.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    },
    mix(a, b, t) {
      const A = P.hex(a), B = P.hex(b);
      t = P.clamp(t, 0, 1);
      return P.rgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
    },
    // 像素美術色相偏移：暗部偏冷靛、亮部偏暖象牙（避免死黑死白）
    shade(c, amt) {
      const [r, g, b] = P.hex(c);
      if (amt < 0) {
        const t = -amt;
        return P.rgb(r * (1 - t * 0.85) + 12 * t, g * (1 - t * 0.78) + 14 * t, b * (1 - t * 0.62) + 28 * t);
      }
      const t = amt;
      return P.rgb(r + (252 - r) * t * 0.92, g + (246 - g) * t * 0.88, b + (228 - b) * t * 0.78);
    },
    // 多段色帶 + Bayer 4×4 有序抖動垂直漸層（不出現生硬條紋，保持像素韻味）
    ditherGrad(g, y0, y1, stops) {
      y0 = Math.round(y0); y1 = Math.round(y1);
      const h = Math.max(1, y1 - y0), segs = stops.length - 1;
      for (let y = y0; y < y1; y++) {
        const u = ((y - y0) / h) * segs;
        const i = Math.min(segs - 1, Math.floor(u));
        const f = u - i;
        const c0 = stops[i], c1 = stops[i + 1];
        if (f < 0.06) { g.fillStyle = c0; g.fillRect(0, y, 320, 1); continue; }
        if (f > 0.94) { g.fillStyle = c1; g.fillRect(0, y, 320, 1); continue; }
        const row = BAYER4[y & 3];
        const lv = f * 16;
        g.fillStyle = c0; g.fillRect(0, y, 320, 1);
        g.fillStyle = c1;
        for (let x = 0; x < 320; x++) {
          if (lv > row[x & 3]) g.fillRect(x, y, 1, 1);
        }
      }
    },
    // 柔和山嵐帶（上下雙向羽化，不會在地面或空中留硬邊）
    mistBand(g, y0, y1, color, maxAlpha = 0.42, fromBottom = false) {
      y0 = Math.round(y0); y1 = Math.round(y1);
      const h = Math.max(1, y1 - y0);
      g.save();
      g.fillStyle = color;
      for (let y = y0; y < y1; y++) {
        let t = (y - y0) / h;
        // fromBottom='bell' 做上下雙向漸隱；true 做下濃上淡；false 做上濃下淡
        if (fromBottom === 'bell') t = Math.sin(t * Math.PI);
        else t = fromBottom ? t : (1 - t);
        const density = t * t * maxAlpha * 16;
        if (density < 0.4) continue;
        const row = BAYER4[y & 3];
        g.globalAlpha = Math.min(0.62, 0.22 + t * 0.36);
        for (let x = 0; x < 320; x++) {
          if (density > row[x & 3]) g.fillRect(x, y, 1, 1);
        }
      }
      g.restore();
    },
    // 像素抖動光暈（取代同心圓靶心，保留柔美像素質感）
    ditherGlow(g, cx, cy, rad, color, strength = 0.55) {
      cx = Math.round(cx); cy = Math.round(cy); rad = Math.round(rad);
      if (rad < 2) return;
      g.save();
      g.fillStyle = color;
      const r2 = rad * rad;
      for (let dy = -rad; dy <= rad; dy++) {
        const y = cy + dy;
        if (y < 0 || y >= 180) continue;
        const row = BAYER4[y & 3];
        const dxMax = Math.floor(Math.sqrt(r2 - dy * dy));
        for (let dx = -dxMax; dx <= dxMax; dx++) {
          const x = cx + dx;
          if (x < 0 || x >= 320) continue;
          const d = Math.sqrt(dx * dx + dy * dy) / rad;
          const fall = (1 - d) * (1 - d) * strength;
          if (fall * 16 > row[x & 3]) {
            g.globalAlpha = Math.min(0.45, 0.16 + fall * 0.35);
            g.fillRect(x, y, 1, 1);
          }
        }
      }
      g.restore();
    },
    // ---------- 1c. 2026-12-22 新增：岩壁、枝葉、飛簷屋頂、古劍等精細像素工具 ----------
    hash(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s | 0) + 7, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
    vnoise(x, y, s) {
      const ix = Math.floor(x), iy = Math.floor(y), u = x - ix, v = y - iy, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), H = P.hash;
      return (H(ix, iy, s) * (1 - a) + H(ix + 1, iy, s) * a) * (1 - b) + (H(ix, iy + 1, s) * (1 - a) + H(ix + 1, iy + 1, s) * a) * b;
    },
    // 岩壁：inside(x, y) 是山體的範圍，pal 由暗到亮六色；岩面切成一塊塊斜的石稜，稜邊有裂縫，邊緣受光
    //   tone(x, y) 可以再加減明暗；snow 是頂面積雪（苔）的顏色；lightX 1 是光從右來
    crag(g, o) {
      const { x0 = 0, x1 = 320, y0 = 0, y1 = 180, inside, pal, cw = 13, ch = 19, skew = 0.3, seed = 1, rim = 0.55, tone, snow, snowH = 3, lightX = -1 } = o, H = P.hash;
      const n = pal.length, X0 = Math.max(0, Math.floor(x0)), X1 = Math.min(320, Math.ceil(x1)), Y0 = Math.max(0, Math.floor(y0)), Y1 = Math.min(180, Math.ceil(y1));
      const cap = new Int16Array(320).fill(-1);   // 每一欄目前這一段岩石的頂在哪裡
      for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
        if (!inside(x, y)) { cap[x] = -1; continue; }
        if (cap[x] < 0) cap[x] = y;
        const wx = (P.vnoise(x * 0.11, y * 0.09, seed + 5) - 0.5) * 1.1, u = (x + skew * y) / cw + wx, v = y / ch + wx * 0.6, iu = Math.floor(u), iv = Math.floor(v);
        let f1 = 9, f2 = 9, cu = 0, cv = 0, id = 0;
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
          const pu = iu + a + 0.15 + 0.7 * H(iu + a, iv + b, seed), pv = iv + b + 0.15 + 0.7 * H(iu + a, iv + b, seed + 9), d = Math.abs(u - pu) * 1.15 + Math.abs(v - pv);
          if (d < f1) { f2 = f1; f1 = d; cu = pu; cv = pv; id = H(iu + a, iv + b, seed + 3); } else if (d < f2) f2 = d;
        }
        let t = 0.42 + (id - 0.5) * 0.34 + (u - cu) * lightX * 0.42 - (v - cv) * 0.3;
        if (f2 - f1 < 0.1) t -= 0.3;
        if (H(x, y, seed + 21) > 0.95) t += 0.12;
        const up = y - cap[x];
        if (cap[x] > Y0 || y0 > 0) { if (up === 0) t += rim; else if (up < 3) t += rim * 0.35; }
        const lx = !inside(x + lightX, y) || !inside(x + lightX * 2, y), dx = !inside(x - lightX, y);
        if (lx) t += rim * 0.8; else if (dx) t -= rim * 0.5;
        if (tone) t += tone(x, y);
        t += (BAYER4[y & 3][x & 3] / 16 - 0.47) * 0.16;
        g.fillStyle = pal[Math.max(0, Math.min(n - 1, Math.floor(t * n)))];
        if (snow && cap[x] > 0 && up < snowH + Math.round(P.vnoise(x * 0.4, 1, seed) * 3) - 1) g.fillStyle = up === 0 ? P.shade(snow, 0.4) : up > snowH - 1 ? P.shade(snow, -0.2) : snow;
        g.fillRect(x, y, 1, 1);
      }
    },
    // 一團團的枝葉：blobs [[x, y, 橫半徑, 直半徑]…]（後面的在前面），pal 由暗到亮五色；葉子是小小的鱗片，邊緣不整齊
    foliage(g, blobs, pal, seed = 1) {
      let x0 = 320, x1 = 0, y0 = 180, y1 = 0;
      for (const [x, y, a, b] of blobs) { x0 = Math.min(x0, x - a - 3); x1 = Math.max(x1, x + a + 3); y0 = Math.min(y0, y - b - 3); y1 = Math.max(y1, y + b + 3); }
      const n = pal.length; x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(320, Math.ceil(x1)); y1 = Math.min(180, Math.ceil(y1));
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const e = (P.hash(x >> 1, y >> 1, seed) - 0.5) * 0.42 + (P.vnoise(x * 0.3, y * 0.36, seed) - 0.5) * 0.5;
        let hit = null;
        for (let i = blobs.length - 1; i >= 0; i--) { const q = blobs[i], dx = (x - q[0]) / q[2], dy = (y - q[1]) / q[3], d = dx * dx + dy * dy; if (d + e < 1) { hit = [dx, dy, i]; break; } }
        if (!hit) continue;
        const row = y >> 1, k = (x + (row & 1) * 2) & 3, scale = k === 0 ? -0.2 : (y & 1) ? -0.05 : 0.1;   // 鱗片狀的葉子
        const t = 0.44 - hit[1] * 0.4 - hit[0] * 0.2 + scale + (P.vnoise(x * 0.22, y * 0.28, seed + 4) - 0.5) * 0.44 + (P.hash(x, y, seed) - 0.5) * 0.14;
        g.fillStyle = pal[Math.max(0, Math.min(n - 1, Math.floor(t * n)))]; g.fillRect(x, y, 1, 1);
      }
    },
    // 虯曲的樹幹或樹枝：pts 一串點，粗細從 w0 到 w1，左亮右暗、有樹皮的裂紋
    limb(g, pts, w0, w1, c) {
      const hi = P.shade(c, 0.28), lo = P.shade(c, -0.4), n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], s = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
        for (let k = 0; k <= s; k++) {
          const u = (i + k / s) / n, w = Math.max(1, Math.round(w0 + (w1 - w0) * u)), x = Math.round(ax + (bx - ax) * k / s - w / 2), y = Math.round(ay + (by - ay) * k / s), flat = Math.abs(bx - ax) > Math.abs(by - ay);
          for (let q = 0; q < w; q++) { g.fillStyle = q === 0 ? hi : q >= w - Math.max(1, Math.round(w * 0.3)) && w > 1 ? lo : P.hash(x + q, y >> 1, 4) > 0.8 ? lo : c; if (flat) g.fillRect(x + (w >> 1), y - (w >> 1) + q, 1, 1); else g.fillRect(x + q, y, 1, 1); }
        }
      }
    },
    // 飛簷屋頂：(cx, y) 是屋簷正中、w 是簷寬、h 是高、ridge 是正脊寬；屋面往下凹，兩端翹起來，瓦壟、瓦當、正脊、鴟吻都有
    roof(g, cx, y, w, h, o = {}) {
      const c = o.c || '#3a4458', gold = o.gold || '#d8a848', rw = o.ridge != null ? o.ridge : w * 0.5, lift = o.lift != null ? o.lift : Math.max(3, Math.round(h * 0.42));
      const hi = P.shade(c, 0.3), hi2 = P.shade(c, 0.5), lo = P.shade(c, -0.3), deep = P.shade(c, -0.55), hw = Math.round(w / 2);
      cx = Math.round(cx); y = Math.round(y);
      for (let dx = -hw; dx <= hw; dx++) {
        const a = Math.abs(dx), s = a / hw, up = lift * Math.pow(s, 5), t = Math.max(0, (a - rw / 2) / (hw - rw / 2));
        const top = Math.round(y - 2 - (h - 2) * Math.pow(1 - t, 1.75) - up), bot = Math.round(y - up);
        for (let py = top; py < bot; py++) {
          const v = (py - top) / Math.max(1, bot - top), rib = ((dx + 300) % 3), course = (bot - py) % 3 === 0;
          let k = rib === 0 ? 3 : rib === 1 ? 2 : 1; if (course) k--; if (v < 0.12) k++; if (dx > hw * 0.45) k--; if (dx < -hw * 0.2 && rib === 0) k++;
          g.fillStyle = [deep, lo, c, hi, hi2][Math.max(0, Math.min(4, k))]; g.fillRect(cx + dx, py, 1, 1);
        }
        g.fillStyle = (dx + 300) % 3 === 0 ? gold : deep; g.fillRect(cx + dx, bot, 1, 1);
        g.fillStyle = deep; g.fillRect(cx + dx, bot + 1, 1, 1);
        if (t > 0 && t < 0.97) { g.fillStyle = a % 2 ? gold : P.shade(gold, -0.3); g.fillRect(cx + dx, top - 1, 1, 1); }   // 戧脊
      }
      const r2 = Math.round(rw / 2), ry = y - h;
      if (o.skirt) { /* 腰簷：上面還有一層，不畫正脊 */ } else if (!o.point) {
        g.fillStyle = P.shade(gold, -0.4); g.fillRect(cx - r2 - 1, ry - 1, r2 * 2 + 3, 2); g.fillStyle = gold; g.fillRect(cx - r2 - 1, ry - 2, r2 * 2 + 3, 1);
        for (const s of [-1, 1]) { const q = cx + s * (r2 + 1); g.fillStyle = gold; g.fillRect(q - 1, ry - 5, 3, 5); g.fillStyle = P.shade(gold, 0.45); g.fillRect(q - (s > 0 ? 2 : -1), ry - 6, 2, 2); g.fillStyle = P.shade(gold, -0.45); g.fillRect(q, ry - 3, 1, 2); }
        if (o.pearl !== false) { g.fillStyle = gold; g.fillRect(cx - 1, ry - 4, 3, 2); g.fillStyle = '#fff2b8'; g.fillRect(cx, ry - 6, 1, 3); }
      } else { g.fillStyle = gold; g.fillRect(cx - 2, ry - 2, 5, 2); g.fillRect(cx - 1, ry - 5, 3, 3); g.fillStyle = '#fff2b8'; g.fillRect(cx, ry - 8, 1, 4); }
      for (const s of [-1, 1]) {   // 翼角：再往上勾兩格，底下掛風鈴
        const ex = cx + s * hw, ey = Math.round(y - lift); g.fillStyle = gold; g.fillRect(ex + (s > 0 ? 0 : -1), ey - 3, 2, 2); g.fillRect(ex + s * 2 - (s > 0 ? 0 : 0), ey - 5, 1, 3); g.fillRect(ex, ey + 2, 1, 2); g.fillStyle = P.shade(gold, 0.4); g.fillRect(ex, ey + 4, 1, 1);
      }
    },
    // 簷下的一排斗拱：青綠底、金點
    dougong(g, x0, x1, y, c = '#2e5a5a') {
      const gold = '#d8a848'; g.fillStyle = P.shade(c, -0.5); g.fillRect(x0, y, x1 - x0, 4);
      for (let x = Math.round(x0) + 1; x < x1 - 4; x += 7) { g.fillStyle = c; g.fillRect(x, y, 5, 1); g.fillRect(x + 1, y + 1, 3, 1); g.fillStyle = P.shade(c, 0.3); g.fillRect(x, y, 2, 1); g.fillStyle = gold; g.fillRect(x + 2, y + 2, 1, 2); }
    },
    // 舊城磚牆：每塊磚深淺不一，邊角風化、偶爾缺一塊；inside 可以給不規則的範圍
    bricks(g, x0, y0, x1, y1, c, o = {}) {
      const { bw = 12, bh = 6, seed = 3, inside, moss, tone } = o, pal = [P.shade(c, -0.5), P.shade(c, -0.3), P.shade(c, -0.14), c, P.shade(c, 0.14), P.shade(c, 0.28)];
      for (let y = Math.max(0, y0); y < Math.min(180, y1); y++) for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) {
        if (inside && !inside(x, y)) continue;
        const row = Math.floor((y - y0) / bh), ox = x + (row & 1) * (bw >> 1), col = Math.floor(ox / bw), fx = ox - col * bw, fy = (y - y0) % bh, q = P.hash(col, row, seed);
        let k = 2.6 + (q - 0.5) * 1.5;
        if (fy === 0 || fx === 0) k = 0.6; else if (fy === 1 || fx === 1) k += 1; else if (fy === bh - 1 || fx === bw - 1) k -= 0.8;
        if (q > 0.965) k = 0.4;
        k += (P.vnoise(x * 0.07, y * 0.08, seed + 2) - 0.5) * 1.6; if (P.hash(x, y, seed) > 0.96) k -= 1;
        if (inside && !inside(x, y - 1)) k = 5; if (tone) k += tone(x, y) * 6;
        g.fillStyle = pal[Math.max(0, Math.min(5, Math.floor(k + BAYER4[y & 3][x & 3] / 16 * 0.7)))];
        if (moss && P.vnoise(x * 0.13, y * 0.1, seed + 8) > 0.72 && P.hash(x, y, 5) > 0.35) g.fillStyle = moss;
        g.fillRect(x, y, 1, 1);
      }
    },
    // 圓柱：左亮右暗、上下箍金，柱礎是覆蓮；dragon 給顏色就盤一條龍紋
    column(g, x, y0, y1, w, c, o = {}) {
      const pal = [P.shade(c, -0.5), P.shade(c, -0.26), c, P.shade(c, 0.2), P.shade(c, 0.42)], gold = o.gold || '#d8a848'; x = Math.round(x);
      for (let i = 0; i < w; i++) { const u = (i + 0.5) / w, k = u < 0.12 ? 2 : u < 0.32 ? 4 : u < 0.46 ? 3 : u < 0.68 ? 2 : u < 0.88 ? 1 : 0; g.fillStyle = pal[k]; g.fillRect(x + i, y0, 1, y1 - y0); }
      if (o.dragon) for (let y = y0 + 8; y < y1 - 10; y++) { const p = Math.sin(y * 0.2 + x), q = Math.round(x + w / 2 + p * w * 0.42); if (Math.cos(y * 0.2 + x) > -0.35) { g.fillStyle = o.dragon; g.fillRect(q - 1, y, 2, 1); g.fillStyle = P.shade(o.dragon, 0.4); if (y % 3 === 0) g.fillRect(q - 1, y, 1, 1); } }
      for (const y of [y0 + 3, y1 - 9]) { g.fillStyle = gold; g.fillRect(x, y, w, 2); g.fillStyle = P.shade(gold, 0.4); g.fillRect(x + 1, y, Math.max(1, w >> 1), 1); }
      const s = o.stone || '#8a867e'; g.fillStyle = P.shade(s, -0.4); g.fillRect(x - 3, y1 - 2, w + 6, 2); g.fillStyle = s; g.fillRect(x - 2, y1 - 5, w + 4, 3); g.fillStyle = P.shade(s, 0.3); g.fillRect(x - 2, y1 - 5, w + 4, 1);
      g.fillStyle = P.shade(s, -0.3); for (let i = x - 1; i < x + w + 1; i += 3) g.fillRect(i, y1 - 4, 1, 2);
    },
    // 插在地上的古劍（劍尖朝下）：y0 劍首、y1 沒入地裡的地方、w 劍身寬；雲頭劍格、纏繩劍柄、劍脊銘文、飄起來的劍穗
    jian(g, cx, y0, y1, w, o = {}) {
      const c = o.c || '#a8bcd4', L = y1 - y0, hl = Math.round(L * 0.2), gy = y0 + hl, pal = [P.shade(c, -0.55), P.shade(c, -0.3), c, P.shade(c, 0.35), P.shade(c, 0.7)], gold = '#c89a44', gh = P.shade(gold, 0.45), gl = P.shade(gold, -0.45), tilt = o.tilt || 0;
      const X = (y) => Math.round(cx + tilt * (y1 - y) / L), hw = w / 2;
      for (let y = gy + 4; y < y1; y++) {   // 劍身：中間起脊，左半亮、右半暗，刃口再亮一線
        const m = X(y), a = Math.round(hw);
        for (let i = -a; i < a; i++) { const u = i / a; g.fillStyle = i === -a ? pal[4] : i === a - 1 ? pal[1] : i === -1 ? pal[4] : i === 0 ? pal[0] : u < 0 ? (BAYER4[y & 3][(m + i) & 3] < 5 + (y - gy) / L * 8 ? pal[2] : pal[3]) : (BAYER4[y & 3][(m + i) & 3] < 6 ? pal[2] : pal[1]); g.fillRect(m + i, y, 1, 1); }
        if (o.rune && w >= 8 && y > gy + 12 && y < y1 - 14 && ((y - gy) % 10) < 6) { const q = (y - gy) % 10; g.fillStyle = o.rune; if (q % 2 === 0) g.fillRect(m - 2, y, 4, 1); else g.fillRect(m - (q === 3 ? 2 : 0), y, 1, 1); }
        if (o.chip && P.hash(y >> 2, 3, w) > 0.86) { g.fillStyle = pal[0]; g.fillRect(m + a - 2, y, 2, 1); }
      }
      const m = X(gy), gw = Math.round(hw * 1.75);   // 劍格：如意雲頭，兩端往劍身方向垂
      for (let i = -gw; i <= gw; i++) { const d = Math.round(Math.pow(Math.abs(i) / gw, 2) * 3); g.fillStyle = gl; g.fillRect(m + i, gy + d, 1, 5); g.fillStyle = i < 0 ? gh : gold; g.fillRect(m + i, gy + d, 1, 2); g.fillStyle = gold; g.fillRect(m + i, gy + d + 2, 1, 1); }
      g.fillStyle = '#7ae0e8'; g.fillRect(m - 1, gy + 1, 2, 3);
      const hh = Math.max(1, Math.round(hw * 0.5));
      for (let y = y0 + 4; y < gy; y++) { const q = X(y); g.fillStyle = '#3a2620'; g.fillRect(q - hh, y, hh * 2, 1); g.fillStyle = (y & 3) < 2 ? '#7a4a34' : '#5a3426'; g.fillRect(q - hh, y, Math.max(1, hh * 2 - 1), 1); if ((y & 3) === 0) { g.fillStyle = gold; g.fillRect(q - hh, y, hh * 2, 1); } }
      const t = X(y0); g.fillStyle = gl; g.fillRect(t - hh - 1, y0, hh * 2 + 2, 5); g.fillStyle = gold; g.fillRect(t - hh, y0 - 1, hh * 2, 5); g.fillStyle = gh; g.fillRect(t - hh, y0, hh, 2);
      if (o.tassel) { let px = t + hh + 1, py = y0 + 3; for (let k = 0; k < o.tassel; k++) { const u = k / o.tassel, yy = py + Math.round(Math.sin(k * 0.22) * 3 + u * 6), th = u < 0.3 ? 1 : u < 0.4 ? 3 : Math.round(3 + u * 2); g.fillStyle = u >= 0.3 && u < 0.4 ? gold : '#8e2a2a'; g.fillRect(px + k, yy, 1, th); g.fillStyle = '#d0503e'; if (u >= 0.4) g.fillRect(px + k, yy + (k % 2), 1, 1); else g.fillRect(px + k, yy, 1, 1); } }
    },
    // 火：一層層往上收的火舌（內黃外紅）
    fire(g, x, y, w, h, pal = ['#a02a10', '#e8601a', '#ffa830', '#ffe88a']) {
      pal.forEach((c, i) => { const ww = w * (1 - i * 0.22), hh = h * (1 - i * 0.24); for (let dx = -Math.round(ww / 2); dx <= ww / 2; dx++) { const u = Math.abs(dx) / (ww / 2 + 0.5), t = hh * (1 - u * u) * (0.62 + 0.38 * Math.abs(Math.sin(dx * 1.7 + i + x))); g.fillStyle = c; g.fillRect(Math.round(x + dx), Math.round(y - t), 1, Math.max(1, Math.round(t))); } });
    },
    // 三足銅火盆
    brazier(g, x, y, pal) {
      P.ditherGlow(g, x, y - 16, 20, pal ? pal[2] : '#ff9a38', 0.42); P.fire(g, x, y - 11, 12, 13, pal);
      const c = '#6a5440'; g.fillStyle = P.shade(c, -0.5); g.fillRect(x - 7, y - 11, 15, 4); g.fillStyle = c; g.fillRect(x - 8, y - 12, 17, 2); g.fillStyle = P.shade(c, 0.35); g.fillRect(x - 8, y - 12, 9, 1); g.fillStyle = c; g.fillRect(x - 5, y - 8, 11, 2);
      for (const d of [-6, 0, 5]) { g.fillStyle = P.shade(c, -0.3); g.fillRect(x + d, y - 7, 2, 7); } g.fillStyle = '#d8a848'; g.fillRect(x - 1, y - 10, 3, 1);
    },
    // 軍旗：旗桿上有矛頭、旗面被風吹得一折一折；ch 是旗上的紋樣（'bar' 直條、'moon' 圓徽）
    flag(g, x, y0, y1, w, h, c, dir = 1, torn = false) {
      g.fillStyle = '#3a2418'; g.fillRect(x, y0, 2, y1 - y0); g.fillStyle = '#6a4a30'; g.fillRect(x, y0, 1, y1 - y0); g.fillStyle = '#c8d0d8'; g.fillRect(x, y0 - 4, 2, 4); g.fillRect(x, y0 - 5, 1, 1); g.fillStyle = '#c83a28'; g.fillRect(x - 1, y0, 4, 2);
      const pal = [P.shade(c, -0.45), P.shade(c, -0.2), c, P.shade(c, 0.24)];
      for (let i = 0; i < w; i++) { const wv = Math.sin(i * 0.55 + x) * 1.6 * (i / w), s = Math.cos(i * 0.55 + x), hh = h - (torn ? Math.round(P.hash(i >> 1, x, 2) * h * 0.4 * (i / w)) : 0), px = dir > 0 ? x + 2 + i : x - 1 - i; for (let k = 0; k < hh; k++) { if (torn && P.hash(i >> 1, k >> 1, x) > 0.95) continue; const ed = k === 0 || k === hh - 1; g.fillStyle = ed ? '#b88a3c' : pal[s > 0.5 ? 3 : s > -0.2 ? 2 : s > -0.7 ? 1 : 0]; g.fillRect(px, Math.round(y0 + 3 + k + wv), 1, 1); } }
    },
    // 岩洞：洞頂掛鐘乳石、兩邊往內收的岩壁，中間留空；floor 是地面的高度
    cavern(g, o) {
      const { pal, seed = 1, top = 16, side = 34, stal = 30, floor = 140, sideL = side, sideR = side, gap = 13, cw = 14, ch = 20, skew = 0.35 } = o, ceil = new Float32Array(320);
      for (let x = 0; x < 320; x++) {
        let c = top * (0.6 + 0.8 * P.vnoise(x * 0.05, 1, seed));
        const k = Math.floor(x / gap); for (let i = k - 1; i <= k + 1; i++) { const q = P.hash(i, 5, seed), w = gap * (0.22 + 0.34 * P.hash(i, 6, seed)), d = Math.abs(x - (i + 0.2 + 0.6 * P.hash(i, 7, seed)) * gap) / w; if (d < 1) c = Math.max(c, top * 0.6 + stal * q * q * (0.5 + 0.7 * Math.pow(Math.abs(x - 160) / 160, 0.8)) * Math.pow(1 - d, 1.25) + 5 * (1 - d)); }
        ceil[x] = c;
      }
      const wl = (y, s, sd) => s * (0.62 + 0.38 * Math.cos((y / floor) * 5.2 + sd) * 0.4 + 0.5 * Math.pow(Math.abs(y / floor - 0.5) * 2, 2) * 0.6) + (P.vnoise(y * 0.13, sd, seed) - 0.5) * 13;
      P.crag(g, { y1: floor, pal, seed, cw, ch, skew, rim: o.rim != null ? o.rim : 0.4, inside: (x, y) => y < ceil[x] || (sideL > 0 && x < wl(y, sideL, 1.4)) || (sideR > 0 && 319 - x < wl(y, sideR, 3.1)), tone: o.tone });
    },
    // 往下流的瀑布或熔岩：一絲絲的流紋，邊緣深、中間亮；pal 由暗到亮五色
    falls(g, x, w, y0, y1, pal, seed = 1) {
      for (let y = y0; y < y1; y++) {
        const ox = Math.round((P.vnoise(y * 0.06, 1, seed) - 0.5) * 3), l = Math.round((P.hash(y >> 2, 2, seed) - 0.5) * 1.6), rr = Math.round((P.hash(y >> 2, 3, seed) - 0.5) * 1.6);
        for (let i = l; i < w + rr; i++) {
          const u = (i + 0.5) / w, e = 1 - Math.pow(Math.abs(u * 2 - 1), 2.4), t = 0.16 + e * 0.44 + (P.vnoise(i * 0.75, y * 0.05, seed + 1) - 0.5) * 0.9 + (BAYER4[y & 3][(x + i) & 3] / 16 - 0.47) * 0.16;
          g.fillStyle = pal[Math.max(0, Math.min(4, Math.floor(t * 5)))]; g.fillRect(x + ox + i, y, 1, 1);
        }
      }
    },
    // 三足青銅鼎（煉丹爐）：雙耳、雲雷紋、獸面，lid 有蓋子，glow 是爐口和爐眼的火光
    ding(g, cx, y, w, h, c, o = {}) {
      const pal = [P.shade(c, -0.62), P.shade(c, -0.36), P.shade(c, -0.12), c, P.shade(c, 0.24), P.shade(c, 0.5)], glow = o.glow, hw = w / 2, bh = Math.round(h * 0.6), by = y - Math.round(h * 0.2) - bh;
      for (const s of [-0.62, 0.08, 0.72]) { const lx = Math.round(cx + s * hw); for (let k = 0; k < h * 0.34; k++) { const ww = Math.max(3, Math.round(w * 0.12 * (1.2 - k / (h * 0.34) * 0.5))); g.fillStyle = pal[1]; g.fillRect(lx - (ww >> 1), y - k, ww, 1); g.fillStyle = pal[s > 0.5 ? 2 : 4]; g.fillRect(lx - (ww >> 1), y - k, 1, 1); } g.fillStyle = pal[3]; g.fillRect(lx - Math.round(w * 0.08), y - 2, Math.round(w * 0.16), 2); }
      for (let k = 0; k < bh; k++) {
        const u = k / bh, ww = hw * (k < 3 ? 1.02 : 0.86 + 0.16 * Math.sin(u * 2.7) - 0.34 * Math.pow(u, 5)), yy = by + k;
        for (let i = -Math.round(ww); i < ww; i++) {
          const v = i / ww; let t = 0.56 - Math.pow(Math.abs(v + 0.3), 1.6) * 0.5 - u * 0.16; if (v < -0.9) t += 0.2;
          if (k < 3) t += 0.26; else if (k === 3 || k === Math.round(bh * 0.26) || k === Math.round(bh * 0.72)) t -= 0.34; else if (k > bh * 0.08 && k < bh * 0.24 && ((i + 300) % 5 < 1 || ((i + 300) % 5 < 3 && k % 3 === 0))) t -= 0.24;
          t += (BAYER4[yy & 3][(cx + i) & 3] / 16 - 0.47) * 0.16; g.fillStyle = pal[Math.max(0, Math.min(5, Math.floor(t * 6)))]; g.fillRect(cx + i, yy, 1, 1);
        }
      }
      const m = Math.round(w * 0.16), my = by + Math.round(bh * 0.34);   // 獸面：角、眼、鼻、齒
      for (const s of [-1, 1]) for (let i = 1; i <= m; i++) { const q = Math.round(cx + s * i - (s < 0 ? 0 : 1)); g.fillStyle = pal[5]; g.fillRect(q, my + 2 - Math.round(i * 0.45), 1, 2); if (i > m - 2) g.fillRect(q, my - Math.round(m * 0.45) - 2, 1, 4); if (i > 2 && i < m - 1) { g.fillStyle = glow || pal[5]; g.fillRect(q, my + 5 - Math.round(i * 0.3), 1, 2); } if (i <= 2) { g.fillStyle = pal[4]; g.fillRect(q, my + 3, 1, Math.round(bh * 0.14)); } }
      for (let i = -m; i < m; i++) { g.fillStyle = (i + 60) % 4 < 2 ? pal[5] : pal[0]; g.fillRect(cx + i, my + Math.round(bh * 0.24), 1, (i + 60) % 4 < 2 ? 3 : 4); }
      for (const s of [-1, 1]) { const ex = Math.round(cx + s * hw * 0.8), eh = Math.round(h * 0.17), ew = Math.max(4, Math.round(w * 0.11)); g.fillStyle = pal[s < 0 ? 4 : 2]; g.fillRect(ex - (ew >> 1), by - eh, ew, 2); g.fillRect(ex - (ew >> 1), by - eh, 2, eh); g.fillStyle = pal[1]; g.fillRect(ex + (ew >> 1) - 2, by - eh + 2, 2, eh - 2); }
      if (o.lid) { const lh = Math.round(h * 0.2); for (let k = 0; k < lh; k++) { const ww = Math.round(hw * 0.86 * Math.sqrt(1 - Math.pow(k / lh, 2))); for (let i = -ww; i < ww; i++) { g.fillStyle = pal[Math.max(1, Math.min(4, Math.floor(3.4 - Math.abs(i / Math.max(1, ww) + 0.3) * 2.2 + BAYER4[k & 3][(cx + i) & 3] / 20)))]; if (glow && k > 2 && k < lh * 0.6 && (i + 300) % 9 < 3) g.fillStyle = glow; g.fillRect(cx + i, by - 1 - k, 1, 1); } } g.fillStyle = pal[5]; g.fillRect(cx - 2, by - lh - 4, 4, 4); g.fillRect(cx - 1, by - lh - 6, 2, 2); }
      else if (glow) { g.fillStyle = glow; g.fillRect(Math.round(cx - hw * 0.7), by, Math.round(w * 0.7), 1); }
    },
    // 一叢晶簇：中間一根主晶，旁邊往外斜的幾根，底下是岩座
    crystalCluster(g, cx, by, h, c) {
      P.ditherGlow(g, cx, by - Math.round(h * 0.5), Math.round(h * 0.8), c, 0.34);
      const lo = P.shade(c, -0.2), hi = P.shade(c, 0.14), w = Math.max(6, Math.round(h * 0.27));
      P.crystal(g, cx - w * 0.9, by, Math.round(h * 0.76), w * 0.72, lo, -h * 0.24); P.crystal(g, cx + w * 0.9, by, Math.round(h * 0.66), w * 0.74, lo, h * 0.26);
      P.crystal(g, cx, by, h, w, c, h * 0.04);
      P.crystal(g, cx - w * 1.5, by + 2, Math.round(h * 0.42), w * 0.6, hi, -h * 0.2); P.crystal(g, cx + w * 1.6, by + 2, Math.round(h * 0.36), w * 0.6, hi, h * 0.18); P.crystal(g, cx + w * 0.55, by + 2, Math.round(h * 0.32), w * 0.6, hi, h * 0.04);
      P.rock(g, cx - w, by + 5, w * 2.2, 7, P.mix(c, '#1a102c', 0.82)); P.rock(g, cx + w, by + 5, w * 2, 5, P.mix(c, '#1a102c', 0.76));
    },
    // 城牆：磚面、垛口（每個垛口有箭孔）、頂上一道受光的壓頂石；broken 是崩塌的程度
    fortWall(g, x0, x1, top, bot, c, o = {}) {
      const s = o.seed || 1, br = o.broken || 0, prof = (x) => top + (br ? Math.max(0, P.vnoise(x * 0.06, 2, s) - 0.5) * br * 2 + Math.floor(P.vnoise(x * 0.16, 1, s) * 3) * br * 0.09 : 0);
      if (o.crenel !== false) for (let cx = x0 + 3; cx < x1 - 8; cx += 15) {
        const t = Math.round(prof(cx + 5)); if (br && P.hash(cx, 4, s) < 0.34) continue;
        P.bricks(g, cx, t - 9, cx + 10, t + 1, P.shade(c, 0.06), { bw: 10, bh: 5, seed: s + cx }); g.fillStyle = P.shade(c, 0.42); g.fillRect(cx - 1, t - 10, 12, 1); g.fillStyle = P.shade(c, -0.3); g.fillRect(cx - 1, t - 9, 12, 1); g.fillStyle = P.shade(c, -0.75); g.fillRect(cx + 4, t - 6, 2, 4);
      }
      P.bricks(g, x0, Math.round(top - 2), x1, bot, c, { bw: 13, bh: 6, seed: s, inside: (x, y) => y >= prof(x), moss: o.moss, tone: (x, y) => 0.05 - (y - top) / (bot - top) * 0.16 + (o.tone ? o.tone(x, y) : 0) });
    },
    // 拱門洞：券石一圈，裡面是 fill；gate 給顏色就裝上兩扇有銅釘的門（open 是門開多寬）
    gateArch(g, cx, y, w, h, c, o = {}) {
      const r = w / 2, sy = y - h + r;
      for (let yy = Math.round(sy - r - 5); yy < y; yy++) for (let xx = Math.round(cx - r - 5); xx <= cx + r + 5; xx++) {
        const dy = Math.min(0, yy - sy), d = Math.hypot(xx - cx, dy);
        if (d < r) { const u = Math.abs(xx - cx) / r; g.fillStyle = d > r - 2 ? P.shade(c, -0.8) : o.fill || '#0c0608'; g.fillRect(xx, yy, 1, 1); if (o.gate && u > (o.open || 0)) { const k = Math.abs(xx - cx) - r * (o.open || 0); g.fillStyle = k < 1 ? P.shade(o.gate, 0.3) : Math.floor(k) % 6 === 0 ? P.shade(o.gate, -0.4) : xx < cx ? o.gate : P.shade(o.gate, -0.16); if (Math.floor(k) % 5 === 3 && (y - yy) % 7 === 4) g.fillStyle = '#d8aa4c'; g.fillRect(xx, yy, 1, 1); } }
        else if (d < r + 4.5) { const a = yy < sy ? Math.atan2(dy, xx - cx) * r / 6 : yy / 6; const e = a - Math.floor(a); g.fillStyle = d > r + 3.6 ? P.shade(c, -0.55) : e < 0.18 ? P.shade(c, -0.45) : P.shade(c, (d < r + 1.6 ? 0.36 : 0.2) - (xx > cx ? 0.12 : 0)); g.fillRect(xx, yy, 1, 1); }
      }
    },
    // 匾額：黑底金框，texts 是一排字的點陣（每字一串列，# 是金點）
    plaque(g, cx, y, w, h, glyphs, o = {}) {
      const x = Math.round(cx - w / 2), gold = o.gold || '#e4b850'; g.fillStyle = P.shade(gold, -0.5); g.fillRect(x - 2, y - 2, w + 4, h + 4); g.fillStyle = gold; g.fillRect(x - 1, y - 1, w + 2, h + 2); g.fillStyle = P.shade(gold, 0.4); g.fillRect(x - 1, y - 1, w + 2, 1); g.fillStyle = o.bg || '#20120e'; g.fillRect(x, y, w, h);
      const tw = glyphs.reduce((a, q) => a + q[0].length + 3, -3); let px = Math.round(cx - tw / 2);
      for (const q of glyphs) { q.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') { g.fillStyle = j < 4 ? '#ffe9a8' : '#f0c860'; g.fillRect(px + i, Math.round(y + (h - q.length) / 2) + j, 1, 1); } }); px += q[0].length + 3; }
    },
    // 長戟、長槍：插在地上
    polearm(g, x, y, h, tilt = 0, kind = 0) { const tx = x + tilt, ty = y - h; BGX.line(g, x, y, tx, ty, '#3a2418', 2); BGX.line(g, x, y, tx, ty, '#7a5434', 1); g.fillStyle = '#b8342a'; g.fillRect(Math.round(tx) - 1, ty + 1, 4, 3); g.fillStyle = '#c4ccd6'; g.fillRect(Math.round(tx), ty - 7, 2, 7); g.fillStyle = '#f0f4f8'; g.fillRect(Math.round(tx), ty - 8, 1, 8); if (kind) { g.fillStyle = '#aab4c0'; g.fillRect(Math.round(tx) + 2, ty - 4, 2, 2); g.fillRect(Math.round(tx) + 4, ty - 6, 1, 6); } },
    // 浮在空中的岩島：上面是平台（玉磚），下面是往下收尖的岩石
    isle(g, x0, x1, y, depth, pal, o = {}) {
      const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2, s = o.seed || 1;
      P.crag(g, { x0, x1, y0: y, y1: Math.min(180, y + depth + 6), pal, seed: s, cw: o.cw || 11, ch: o.ch || 15, rim: 0.4, inside: (x, yy) => { const u = Math.abs(x - cx - (o.lean || 0) * (yy - y)) / hw; return u < 1 && yy < y + depth * Math.pow(1 - u, 0.55) * (0.62 + 0.76 * P.vnoise(x * (o.freq || 0.12), 1, s)) + 2; }, tone: (x, yy) => -(yy - y) / depth * 0.24 });
      const c = o.top || '#d8d6ea', th = o.th != null ? o.th : 6; if (!th) return;
      P.bricks(g, x0, y - th + 2, x1, y + 2, c, { bw: 14, bh: th, seed: s }); g.fillStyle = P.shade(c, 0.5); g.fillRect(x0 - 1, y - th, x1 - x0 + 2, 2); g.fillStyle = P.shade(c, -0.35); g.fillRect(x0 - 1, y - th + 2, x1 - x0 + 2, 1); g.fillStyle = P.shade(c, -0.55); g.fillRect(x0, y + 1, x1 - x0, 1);
    },
    // 欄杆：望柱頭是蓮苞，中間鏤空的欄板；y0、y1 不一樣高就是斜的
    railing(g, x0, y0, x1, y1, c, o = {}) {
      const n = Math.max(1, Math.round(Math.abs(x1 - x0) / (o.gap || 16))), h = o.h || 10, hi = P.shade(c, 0.4), lo = P.shade(c, -0.35);
      for (let x = x0; x <= x1; x++) { const y = Math.round(y0 + (y1 - y0) * (x - x0) / Math.max(1, x1 - x0)); g.fillStyle = hi; g.fillRect(x, y - h + 2, 1, 1); g.fillStyle = c; g.fillRect(x, y - h + 3, 1, 1); g.fillRect(x, y - 3, 1, 2); g.fillStyle = lo; g.fillRect(x, y - 1, 1, 1); if ((x - x0) % 4 === 1) { g.fillStyle = c; g.fillRect(x, y - h + 4, 1, h - 7); } }
      for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); g.fillStyle = c; g.fillRect(x - 1, y - h, 3, h); g.fillStyle = hi; g.fillRect(x - 1, y - h, 1, h); g.fillStyle = lo; g.fillRect(x + 1, y - h, 1, h); g.fillStyle = hi; g.fillRect(x - 1, y - h - 2, 3, 2); g.fillRect(x, y - h - 3, 1, 1); }
    },
    // 沉在海底的福船：翹高的船首和船尾、一條條竹篾撐著的破帆、艉樓、船身的破洞
    junkWreck(g, cx, by, w, h, dir, col) {
      const pal = [P.shade(col, -0.62), P.shade(col, -0.36), P.shade(col, -0.12), P.shade(col, 0.12), P.shade(col, 0.32)], X = (u) => Math.round(cx + dir * u * w / 2), sheer = (u) => by - h + 8 - Math.pow(Math.abs(u), 2.4) * (u > 0 ? 17 : 22);
      const mast = (u, mh, sw) => { const mx = X(u), my = sheer(u); P.limb(g, [[mx, my + 4], [mx - dir * 3, my - mh]], 4, 2, col); for (let k = 0; k < mh * 0.72; k++) { const y = Math.round(my - mh + 5 + k), t = k / (mh * 0.72), ww = sw * (0.5 + t * 0.5) * (1 - 0.35 * P.vnoise(k * 0.16, u * 9, 4)); for (let i = -Math.round(ww * 0.34); i < ww * 0.66; i++) { const px = Math.round(mx - dir * 2 + dir * i); if (P.vnoise(px * 0.16, y * 0.16, 9) > 0.66) continue; const rib = k % 8 === 0; g.fillStyle = rib ? pal[4] : (i % 7 === 0) ? '#2c4c4e' : P.vnoise(px * 0.2, y * 0.1, 3) > 0.5 ? '#547672' : '#3c5c5a'; g.fillRect(px, y, 1, 1); } } };
      mast(0.3, 58, w * 0.4); mast(-0.28, 46, w * 0.32);
      for (let i = -Math.round(w / 2); i <= w / 2; i++) {
        const u = i / (w / 2), x = Math.round(cx + dir * i), t = Math.round(sheer(u)), b = Math.round(by - 1 - Math.pow(Math.abs(u), 3) * h * 0.5);
        for (let y = t; y < b; y++) { const d = y - t, plank = Math.round(y - sheer(u) + Math.pow(u, 2) * 5) % 5; let k = 2.6 - (d / (b - t)) * 1.5 + (P.vnoise(x * 0.12, y * 0.4, 5) - 0.5) * 1.6; if (d < 2) k = 4; else if (d === 3) k = 0; else if (plank === 0) k = 0.4; else if (P.hash((x + y * 3) >> 4, y / 5 | 0, 2) > 0.86 && x % 9 === 0) k = 0; g.fillStyle = pal[Math.max(0, Math.min(4, Math.floor(k + BAYER4[y & 3][x & 3] / 20)))]; g.fillRect(x, y, 1, 1); }
      }
      for (const [u, r] of [[-0.08, 9], [0.52, 6]]) { const hx = X(u), hy = Math.round(by - h * 0.42); for (let y = -r; y <= r; y++) for (let x = -r - 3; x <= r + 3; x++) if (Math.hypot(x / 1.4, y) + (P.hash(x >> 1, y >> 1, r) - 0.5) * 4 < r - 1) { g.fillStyle = '#04141c'; g.fillRect(hx + x, hy + y, 1, 1); } for (let x = -r; x <= r; x += 5) { g.fillStyle = pal[3]; g.fillRect(hx + x, hy - r + 2, 2, r * 2 - 4); } }
      const cxs = X(-0.72), cy = Math.round(sheer(-0.62)); g.fillStyle = pal[1]; g.fillRect(cxs - 13, cy - 11, 26, 13); g.fillStyle = pal[3]; for (let x = -13; x < 13; x += 5) g.fillRect(cxs + x, cy - 11, 1, 13); g.fillStyle = '#0a2830'; g.fillRect(cxs - 6, cy - 8, 4, 6); g.fillRect(cxs + 3, cy - 8, 4, 6); P.roof(g, cxs, cy - 11, 36, 9, { c: P.mix(col, '#2c5a5e', 0.6), gold: P.shade(col, 0.1), ridge: 18, lift: 3, pearl: false });
      const ex = X(0.8), ey = Math.round(sheer(0.8) + 9); BGX.disc(g, ex, ey, 3, '#c8d0b8'); BGX.disc(g, ex, ey, 1, '#142024');   // 船眼
      g.fillStyle = '#3c8c78'; for (let i = -w / 2; i < w / 2; i += 4) if (P.hash(i, 3, w) > 0.4) g.fillRect(Math.round(cx + i), Math.round(sheer(dir * i / (w / 2))) - 1, 3, 1 + Math.floor(P.hash(i, 4, w) * 5));   // 掛著的海草
    },
    // 雕花落地鏡：四角雲紋的銀框、如意頂、雲頭腳座；round 是圓的銅鏡
    standMirror(g, x, y, w, h, base, o = {}) {
      const f = o.c || '#7c78a8', pal = [P.shade(f, -0.6), P.shade(f, -0.3), f, P.shade(f, 0.3), P.shade(f, 0.62)], cx = x + (w >> 1), gl = ['#1c1a3c', '#32305e', '#4e5088', '#747ab4', '#a8b0e0', '#eef0ff'];
      g.fillStyle = pal[0]; g.fillRect(cx - (w >> 1) - 5, base - 3, w + 10, 3); g.fillStyle = pal[2]; g.fillRect(cx - (w >> 1) - 5, base - 5, w + 10, 2); g.fillStyle = pal[4]; g.fillRect(cx - (w >> 1) - 5, base - 5, w + 10, 1); for (const s of [-1, 1]) { g.fillStyle = pal[3]; g.fillRect(cx + s * ((w >> 1) + 3) - 1, base - 9, 3, 4); g.fillRect(cx + s * (w >> 1) - 1, y + h, 2, base - y - h - 4); } g.fillStyle = pal[1]; g.fillRect(cx - (w >> 1) + 2, base - 9, w - 4, 1);
      for (let py = y - 3; py < y + h + 3; py++) for (let px = x - 3; px < x + w + 3; px++) {
        let d; if (o.round) { const q = Math.hypot((px - cx + 0.5) / (w / 2 + 3), (py - y - h / 2) / (h / 2 + 3)); if (q > 1) continue; d = (1 - q) * (w / 2 + 3); } else { d = Math.min(px - x + 3, x + w + 2 - px, py - y + 3, y + h + 2 - py); const cq = Math.min(px - x + 3, x + w + 2 - px) + Math.min(py - y + 3, y + h + 2 - py); if (cq < 4) continue; if (cq < 9 && d >= 3) d = 2; }
        if (d < 1) g.fillStyle = pal[0]; else if (d < 2) g.fillStyle = py < y + h / 2 ? pal[4] : pal[3]; else if (d < 3) g.fillStyle = (px * 3 + py * 5) % 7 < 2 ? pal[4] : pal[1];
        else { const u = (px - x) / w, v = (py - y) / h, s = (u * 0.7 + v * 1.4 + (o.seed || 0) * 0.13) % 0.9; let t = 0.62 - v * 0.5 + (s > 0.3 && s < 0.42 ? 0.3 : s > 0.47 && s < 0.5 ? 0.24 : 0) + (BAYER4[py & 3][px & 3] / 16 - 0.47) * 0.2; g.fillStyle = gl[Math.max(0, Math.min(5, Math.floor(t * 6)))]; }
        g.fillRect(px, py, 1, 1);
      }
      g.fillStyle = pal[2]; g.fillRect(cx - 5, y - 6, 11, 3); g.fillRect(cx - 3, y - 8, 7, 2); g.fillStyle = pal[4]; g.fillRect(cx - 5, y - 6, 4, 1); g.fillRect(cx - 2, y - 9, 5, 1); g.fillStyle = '#c8a0f0'; g.fillRect(cx - 1, y - 6, 3, 2);
      if (o.crack) { let px = cx + 2, py = y + h * 0.42; for (let a = 0; a < 5; a++) { let ax = px, ay = py; const an = a * 1.26 + (o.seed || 0); for (let k = 0; k < w * 0.42; k++) { ax += Math.cos(an) + (P.hash(k, a, o.seed || 1) - 0.5); ay += Math.sin(an) * 1.5; if (ax < x + 1 || ax > x + w - 2 || ay < y + 1 || ay > y + h - 2) break; g.fillStyle = '#141030'; g.fillRect(Math.round(ax), Math.round(ay), 1, 1); g.fillStyle = '#f0f0ff'; g.fillRect(Math.round(ax) + 1, Math.round(ay), 1, 1); } } }
    },
    // 藏書架：一格格的直架，放捲軸（看得到軸頭）、平放的線裝書、書匣
    bookRack(g, x0, x1, y0, y1, c, seed) {
      const pal = [P.shade(c, -0.62), P.shade(c, -0.34), c, P.shade(c, 0.22), P.shade(c, 0.46)], cols = ['#7c2e24', '#2e5266', '#84682c', '#3c543e', '#5a325a', '#6c442a', '#2c3c58'], sh = 17, bay = 30;
      g.fillStyle = pal[0]; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      for (let r = 0, y = y0 + 4; y + sh <= y1; y += sh, r++) for (let b = 0, x = x0 + 3; x < x1 - 6; x += bay, b++) {
        const w = Math.min(bay - 3, x1 - 3 - x), q = P.hash(r, b, seed), f = y + sh - 3, dim = P.vnoise(x * 0.03, y * 0.03, seed) * 0.3;
        if (q < 0.42) { for (let k = 0; k < 3; k++) for (let i = 0; i + 4 < w - k * 3; i += 5) { if (P.hash(i, r * 9 + k, b + seed) < 0.12) continue; const sx = x + 1 + i + k * 2, sy = f - 4 - k * 4, cc = P.shade('#d8c8a0', -0.1 - dim); g.fillStyle = P.shade(cc, -0.45); g.fillRect(sx, sy, 4, 4); g.fillStyle = cc; g.fillRect(sx, sy, 4, 3); g.fillStyle = P.shade(cols[Math.floor(P.hash(i, r, k + seed) * 7)], 0.1); g.fillRect(sx + 1, sy + 1, 2, 1); g.fillStyle = '#f4e8c8'; g.fillRect(sx, sy, 2, 1); } }
        else if (q < 0.86) { let i = 0; while (i < w - 8) { const bw = 9 + Math.floor(P.hash(i, r, seed + 4) * 5); if (i + bw > w) break; const n = 2 + Math.floor(P.hash(i, r, seed + 5) * 4); for (let k = 0; k < n; k++) { const cc = P.shade(cols[Math.floor(P.hash(i, r + k, seed + 6) * 7)], -dim), oy = f - 3 - k * 3, ox = x + i + (k % 2); g.fillStyle = cc; g.fillRect(ox, oy, bw - 1, 3); g.fillStyle = '#d8ccae'; g.fillRect(ox + 1, oy + 1, bw - 2, 1); g.fillStyle = P.shade(cc, 0.25); g.fillRect(ox, oy, bw - 1, 1); } i += bw + 1; } }
        else { for (let i = 1; i + 11 < w; i += 13) { const cc = P.shade('#4a5a7a', -dim); g.fillStyle = cc; g.fillRect(x + i, f - 11, 11, 11); g.fillStyle = P.shade(cc, 0.3); g.fillRect(x + i, f - 11, 11, 1); g.fillRect(x + i, f - 11, 1, 11); g.fillStyle = '#e4d8bc'; g.fillRect(x + i + 4, f - 9, 3, 7); g.fillStyle = '#c8a050'; g.fillRect(x + i + 9, f - 6, 1, 2); } }
        g.fillStyle = pal[2]; g.fillRect(x - 3, y - 1, 3, sh + 1); g.fillStyle = pal[4]; g.fillRect(x - 3, y - 1, 1, sh + 1);
        g.fillStyle = pal[3]; g.fillRect(x - 3, f, w + 3, 1); g.fillStyle = pal[1]; g.fillRect(x - 3, f + 1, w + 3, 2);
      }
      for (const x of [x0, x1 - 3]) { g.fillStyle = pal[2]; g.fillRect(x, y0, 3, y1 - y0); g.fillStyle = pal[4]; g.fillRect(x, y0, 1, y1 - y0); }
      g.fillStyle = pal[3]; g.fillRect(x0 - 2, y0, x1 - x0 + 4, 2); g.fillStyle = pal[1]; g.fillRect(x0 - 2, y0 + 2, x1 - x0 + 4, 2); g.fillStyle = pal[1]; g.fillRect(x0 - 1, y1 - 3, x1 - x0 + 2, 3);
    },
    // 仙俠群峰（主峰側翼、山脊斜著走的斧劈皴、五階明暗、往山腳漸漸淡進霧裡，可加覆雪、松叢、遠亭）
    // 土墳：圓丘、長著草、前面立一塊碑；broken 是歪倒的木牌
    mound(g, x, y, w, h, c, o = {}) {
      const pal = [P.shade(c, -0.55), P.shade(c, -0.28), c, P.shade(c, 0.2), P.shade(c, 0.42)], s = x + y;
      for (let i = -w; i <= w; i++) { const u = i / w, t = Math.round(h * Math.pow(Math.max(0, 1 - u * u), 0.7) + (P.vnoise((x + i) * 0.3, 1, s) - 0.5) * 2); for (let k = 0; k < t; k++) { const v = 0.36 + k / h * 0.42 - u * 0.3 + (P.vnoise((x + i) * 0.22, (y - k) * 0.4, s) - 0.5) * 0.5 + (BAYER4[(y - k) & 3][(x + i) & 3] / 16 - 0.47) * 0.2 - (k < 2 ? 0.3 : 0); g.fillStyle = pal[Math.max(0, Math.min(4, Math.floor(v * 5)))]; g.fillRect(x + i, y - k, 1, 1); } if (o.grass && P.hash(x + i, 2, s) > 0.7) { g.fillStyle = P.hash(i, 3, s) > 0.5 ? o.grass : P.shade(o.grass, -0.25); g.fillRect(x + i, y - t - 2, 1, 3); } }
      if (o.board) { P.limb(g, [[x + 1, y - h + 3], [x + 4, y - h - 12]], 2, 2, '#5a3c28'); BGX.line(g, x - 2, y - h - 9, x + 9, y - h - 6, '#7a5438', 3); BGX.line(g, x - 2, y - h - 10, x + 9, y - h - 7, '#a07850', 1); } else if (o.stele) BGX.tomb(g, x + (o.dx || 0), y + 1, o.stele);
    },
    peaks(g, R, baseY, amp, color, opts = {}) {
      const lit = opts.lit || P.shade(color, 0.24), dark = opts.dark || P.shade(color, -0.26);
      const mist = opts.mist || null, mistH = opts.mistH || 14, lightDir = opts.lightDir || 1, sharp = opts.sharp || 1.25, count = opts.count || 5, peaks = [];
      for (let i = 0; i < count; i++) peaks.push({ cx: (i + 0.2 + R() * 0.6) * (320 / count), h: amp * (0.48 + R() * 0.58), w: (320 / count) * (0.55 + R() * 0.55), crag: 0.7 + R() * 0.6 });
      for (let i = 0; i < count; i++) peaks.push({ cx: R() * 320, h: amp * (0.25 + R() * 0.38), w: 22 + R() * 36, crag: 0.8 + R() * 0.5 });   // 小副峰
      const ys = new Int16Array(320), own = new Int16Array(320), phase1 = R() * 10, phase2 = R() * 10, sd = Math.round(phase1 * 97 + amp);
      for (let x = 0; x < 320; x++) {
        let h = 2;
        peaks.forEach((pk, i) => { const d = Math.abs(x - pk.cx) / pk.w; if (d < 1.25) { const v = pk.h * Math.pow(Math.max(0, 1 - d * d * 0.72), sharp); if (v > h) { h = v; own[x] = i; } } });
        h += Math.sin(x * 0.14 + phase1) * 1.4 + Math.sin(x * 0.31 + phase2) * 0.7 + (P.vnoise(x * 0.42, 5, sd) - 0.5) * Math.min(5, amp * 0.07);   // 石稜
        ys[x] = Math.round(baseY - Math.max(2, h));
      }
      const bot = Math.min(180, baseY + (opts.extra || 24)), pal = [P.mix(color, dark, 1), P.mix(color, dark, 0.55), color, P.mix(color, lit, 0.5), lit];
      for (let x = 0; x < 320; x++) {
        const top = ys[x], pk = peaks[own[x]], full = Math.max(8, baseY - (baseY - pk.h)), slope = (ys[Math.min(319, x + 2)] - ys[Math.max(0, x - 2)]) * lightDir;
        const sh = opts.snow ? Math.max(2, Math.round((baseY - top) * 0.3 + (P.vnoise(x * 0.3, 3, sd) - 0.5) * 7)) : 0;
        for (let y = top; y < bot; y++) {
          const d = y - top, dep = y - (baseY - pk.h);   // 離峰頂多深
          const ridge = pk.cx + (P.vnoise(dep * 0.09, own[x], sd) - 0.5) * pk.w * 0.5 + dep * 0.06 * (own[x] & 1 ? 1 : -1);   // 脊線一路彎下來
          const side = (x - ridge) * lightDir, s = Math.max(-1, Math.min(1, side / 5)), fade = Math.max(0, 1 - Math.max(0, y - top) / (full * 0.95));
          const dir = side < 0 ? 1 : -1, st = P.vnoise((x + dir * dep * 0.55) * 0.24, dep * 0.075 + own[x] * 7, sd + 3);   // 順著山勢斜下去的皴
          let t = 0.5 - s * 0.21 * fade + (st - 0.5) * 0.74 * (0.3 + 0.7 * fade);
          if (st > 0.44 && st < 0.5 && side > 0) t -= 0.16 * fade;
          if (d === 0) t += slope <= 0.1 ? 0.42 : 0.08; else if (d === 1 && slope <= 0) t += 0.16;
          t += (BAYER4[y & 3][x & 3] / 16 - 0.47) * 0.2;
          g.fillStyle = pal[Math.max(0, Math.min(4, Math.floor(t * 5)))];
          if (d < sh) { const v = t + (st - 0.5) * 0.3; g.fillStyle = v > 0.44 ? opts.snow : v > 0.26 ? P.mix(opts.snow, color, 0.32) : P.mix(opts.snow, color, 0.6); }
          g.fillRect(x, y, 1, 1);
        }
      }
      // 山脊上的遠處松叢或亭子
      if (opts.trees) {
        const tc = P.shade(color, -0.3), th = P.shade(color, -0.1);
        for (let x = 8; x < 312; x += 6 + Math.floor(R() * 9)) {
          if (ys[x] < baseY - amp * 0.35 && R() < 0.55) {
            const ty = ys[x];
            for (const [ox, k] of [[0, 1], [x % 2 ? 4 : -4, 0]]) { const by = ys[Math.max(0, Math.min(319, x + ox))]; g.fillStyle = tc; g.fillRect(x + ox, by - 3 - k, 1, 4 + k); g.fillRect(x + ox - 1, by - 3, 3, 1); g.fillRect(x + ox - 2, by - 1, 5, 1); g.fillStyle = th; g.fillRect(x + ox - 1, by - 3, 1, 1); g.fillRect(x + ox - 2, by - 1, 1, 1); }
          }
        }
      }
      if (opts.pavilion && peaks.length) {
        const pk = peaks[Math.floor(R() * Math.min(3, peaks.length))], px = P.clamp(Math.round(pk.cx), 24, 296), py = ys[px], pc = P.shade(color, -0.32);
        g.fillStyle = pc; g.fillRect(px - 5, py - 1, 11, 2); for (const d of [-4, -1, 1, 4]) g.fillRect(px + d, py - 5, 1, 4);
        g.fillRect(px - 6, py - 6, 13, 1); g.fillRect(px - 7, py - 7, 1, 1); g.fillRect(px + 7, py - 7, 1, 1); g.fillRect(px - 4, py - 7, 9, 1); g.fillRect(px - 2, py - 8, 5, 1); g.fillRect(px - 4, py - 9, 9, 1); g.fillRect(px - 2, py - 10, 5, 1); g.fillRect(px, py - 12, 1, 2);
        if (opts.pavLight) { g.fillStyle = opts.pavLight; g.fillRect(px, py - 4, 1, 2); }
      }
      if (mist) P.mistBand(g, baseY - mistH, baseY + 3, mist, opts.mistA || 0.42, true);   // 山腳雲嵐
      return ys;
    },
    // 精緻像素仙俠流雲（祥雲：上緣一團團捲起、底下拖著長短不一的雲絲，不再是平底的一條）
    cloud(g, x, y, w, h, cTop, cMid, cBot) {
      if (P.wet && y < 70) return;   // 天上已經全是烏雲，不用再飄一朵一朵的
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      cMid = cMid || P.shade(cTop, -0.14);
      cBot = cBot || P.shade(cMid, -0.24);
      const baseY = y + Math.round(h * 0.42), puffs = [], n = Math.max(5, Math.round(w / 9));
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, env = Math.pow(Math.sin(u * Math.PI), 0.7);
        const r = h * (0.16 + 0.3 * env * (0.6 + 0.6 * P.hash(i, w, x)));
        puffs.push([x + w * (0.05 + 0.9 * u), baseY - r * 0.55 - env * h * 0.28 * P.hash(i, x, 3), Math.max(3, r * 1.75), Math.max(2, r)]);
      }
      for (let py = y - h; py <= baseY; py++) for (let px = x - 4; px <= x + w + 4; px++) {
        let hit = -1, best = 9;
        for (let i = 0; i < n; i++) {
          const q = puffs[i], dx = (px - q[0]) / q[2], dy = (py - q[1]) / q[3], d = dx * dx + dy * dy;
          if (d <= 1 && d < best) { best = d; hit = i; }
        }
        if (hit < 0) continue;
        const q = puffs[hit], v = 0.62 - ((py - q[1]) / q[3]) * 0.42 - ((px - q[0]) / q[2]) * 0.16 - (py - y) / h * 0.35;
        const k = v + (BAYER4[py & 3][px & 3] / 16 - 0.5) * 0.22;
        g.fillStyle = k > 0.72 ? cTop : k > 0.42 ? cMid : cBot; g.fillRect(px, py, 1, 1);
      }
      // 雲底的長尾雲絲：左右各拉出去，越外面越斷續
      for (const [oy, a, b, c] of [[0, -0.16, 0.98, cMid], [1, 0.02, 1.16, cMid], [2, 0.2, 0.86, cBot], [-1, 0.94, 1.2, cTop], [-2, -0.1, 0.06, cTop], [3, 0.34, 0.6, cBot]]) {
        const x0 = Math.round(x + w * a), x1 = Math.round(x + w * b), L = x1 - x0;
        g.fillStyle = c;
        for (let i = 0; i < L; i++) { const e = Math.min(i, L - i); if (e < 5 && (i & 1)) continue; g.fillRect(x0 + i, baseY + oy, 1, 1); }
      }
    },
    // 翻湧雲海（一層蓋一層的雲團，每一團上緣受光、底下轉暗，雲團之間留得出縫）
    cloudSea(g, R, baseY, h, cTop, cMid, cBot) {
      const s = Math.round(R() * 900), lift = Math.round(R() * 10), lay = [], hi = P.shade(cTop, 0.3), low = P.shade(cBot, -0.14), y0 = Math.max(0, Math.round(baseY - h * 0.85)), y1 = Math.min(180, Math.round(baseY + h));
      for (let l = 0; l < 4; l++) {
        const q = [], step = Math.max(8, h * (0.46 + l * 0.12)), b = baseY + (l - 0.6) * h * 0.24 - lift * 0.1;
        for (let i = -1; i * step < 340; i++) { const r = h * (0.2 + 0.26 * P.hash(i, l, s)) * (0.7 + 0.6 * P.vnoise(i * 0.35, l * 3, s + 2)); q.push([i * step + P.hash(i, l, s + 1) * step * 0.8, b - r * 0.5, r * 1.5, r]); }
        lay.push([b, q, step]);
      }
      for (let y = y0; y < y1; y++) for (let x = 0; x < 320; x++) {
        let t = -1;
        for (let l = 3; l >= 0 && t < 0; l--) {
          const [b, q, step] = lay[l], c = Math.floor(x / step) + 1; let best = 9, k = -1;
          for (let i = Math.max(0, c - 3); i < Math.min(q.length, c + 4); i++) { const dx = (x - q[i][0]) / q[i][2], dy = (y - q[i][1]) / q[i][3], d = dx * dx + dy * dy; if (d < 1 && d < best) { best = d; k = i; } }
          if (k >= 0) t = 0.6 - (y - q[k][1]) / q[k][3] * 0.42 - (x - q[k][0]) / q[k][2] * 0.12 - Math.max(0, y - b) / h * 0.3 - (3 - l) * 0.03;
          else if (y > b) t = 0.34 - (y - b) / h * 0.4;
        }
        if (t < 0) continue;
        t += (BAYER4[y & 3][x & 3] / 16 - 0.47) * 0.2;
        g.fillStyle = t > 0.94 ? hi : t > 0.68 ? cTop : t > 0.42 ? P.mix(cTop, cMid, 0.75) : t > 0.24 ? cMid : t > 0.08 ? P.mix(cMid, cBot, 0.6) : t > -0.06 ? cBot : low; g.fillRect(x, y, 1, 1);
      }
    },
    // v235：下雨、下雪的夜空。Explore.bgFor 畫這種天氣的樓層以前把 wet 設成 { snow }，畫完設回 null：
    //   星星不畫，月亮換成一大片垂下來的雲，只有雲比較薄的地方透出一團月光；顏色照這一層原本的天色調（血月的古關是暗紅的雲），下雪的雲比較亮
    wet: null,
    rainSky(g, moon) {
      const W = P.wet, H = 92, mean = (a) => a.map((v) => Math.round(v)), lum = (p) => p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11;
      if (!W.rows) {   // 先記住原本的天色：每一列挑幾個點，取中間亮度的那一個（避開月暈）
        const d = g.getImageData(0, 0, 320, H).data; W.rows = [];
        for (let y = 0; y < H; y++) { const q = [6, 46, 104, 160, 214, 270, 312].map((x) => { const i = (y * 320 + x) * 4; return [d[i], d[i + 1], d[i + 2]]; }).sort((a, b) => lum(a) - lum(b)); W.rows.push(q[3]); }
      }
      if (!P.rainF) {   // 雲的形狀每一層都一樣，只算一次：雲海倒過來就是垂下來的雲底；沒有雲的地方記 -9
        const s = PX.canvas(320, 180), k = s.getContext('2d'), F = P.rainF = new Float32Array(320 * H); let n = 7; P.cloudSea(k, () => (n = (n * 73 + 41) % 997) / 997, 128, 46, '#ffffff', '#909090', '#202020');
        const sea = k.getImageData(0, 0, 320, 180).data;
        for (let y = 0; y < H; y++) for (let x = 0; x < 320; x++) { const j = ((179 - y - 4) * 320 + x) * 4, on = sea[j + 3] > 0; F[y * 320 + x] = !on && y > 24 ? -9 : (on ? sea[j] / 255 : 0.1) * 0.86 + (P.vnoise(x * 0.03, y * 0.09, 61) - 0.5) * 0.3 + (BAYER4[y & 3][x & 3] / 16 - 0.47) * 0.16; }
      }
      const top = W.rows[6], low = W.rows[H - 6], tone = (a, b, t) => mean([0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t)), gray = (p, t) => { const l = lum(p); return tone(p, [l * 0.96, l, l * 1.12], t); };
      const up = (p) => (W.snow ? tone(p, [168, 178, 204], 0.2) : p), dark = up(gray(tone(top, low, 0.12), 0.4)), mid = up(gray(tone(top, low, 0.42), 0.4)), lit = up(gray(tone(top, low, 0.86), 0.34)), glow = moon ? P.hex(moon.c) : null;
      const im = g.getImageData(0, 0, 320, H), d = im.data, g1 = glow && tone(lit, glow, 0.42), g2 = glow && tone(lit, glow, 0.16), m1 = tone(mid, lit, 0.45), m2 = tone(dark, mid, 0.5);
      for (let y = 0; y < H; y++) for (let x = 0; x < 320; x++) {
        let v = P.rainF[y * 320 + x]; if (v < -5) continue;
        if (moon) { const m = 1 - Math.hypot(x - moon.x, (y - moon.y) * 1.15) / (moon.rad * 2.4 + 12); if (m > 0) v += m * m * 0.95 * (0.55 + P.vnoise(x * 0.09, y * 0.2, 17) * 0.8); }
        const c = v > 1.12 && glow ? g1 : v > 0.86 && glow ? g2 : v > 0.6 ? lit : v > 0.4 ? m1 : v > 0.22 ? mid : v > 0.08 ? m2 : dark, i = (y * 320 + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
      }
      g.putImageData(im, 0, 0); W.im = d;
    },
    // 精緻像素明月（含像素光暈、月暈陰影與飄過月面的薄雲絲）
    moon(g, x, y, rad, c = '#f6f2dc', halo = '#f8f0d0', veilColor = null) {
      x = Math.round(x); y = Math.round(y); rad = Math.round(rad);
      if (P.wet) return P.rainSky(g, { x, y, rad, c });
      P.ditherGlow(g, x, y, Math.round(rad * 2.8), halo, 0.52);
      P.ditherGlow(g, x, y, Math.round(rad * 1.55), c, 0.65);
      const hi = P.shade(c, 0.25), cr = P.mix(c, '#8c8674', 0.28), rim = P.mix(c, '#a89e82', 0.2);
      for (let dy = -rad; dy <= rad; dy++) {
        const w = Math.round(Math.sqrt(rad * rad - dy * dy));
        for (let dx = -w; dx <= w; dx++) {
          let col = c;
          if (dx + dy < -rad * 0.45) col = hi;
          else if (dx + dy > rad * 0.65) col = rim;
          // 月海陰影（柔和像素斑紋）
          const d1 = Math.hypot(dx + rad * 0.28, dy + rad * 0.16);
          const d2 = Math.hypot(dx - rad * 0.26, dy - rad * 0.28);
          const d3 = Math.hypot(dx + rad * 0.05, dy - rad * 0.42);
          if (d1 < rad * 0.28 || d2 < rad * 0.2 || d3 < rad * 0.16) col = cr;
          g.fillStyle = col;
          g.fillRect(x + dx, y + dy, 1, 1);
        }
      }
      // 輕拂月緣的極薄雲絲（柔美不切斷明月）
      if (veilColor && rad >= 10) {
        g.save();
        g.fillStyle = P.mix(veilColor, c, 0.35);
        g.globalAlpha = 0.34;
        const vy = y + Math.round(rad * 0.48);
        g.fillRect(x - rad - 10, vy, Math.round(rad * 1.9), 1);
        g.globalAlpha = 0.24;
        g.fillRect(x - rad - 4, vy + 1, Math.round(rad * 2.2), 1);
        g.restore();
      }
    },
    // 多層次繁星（遠星 1px、亮星、十字閃星）
    stars(g, R, n, y1, c = '#c8d0f8', warm = '#ffe8b8') {
      if (P.wet) { P.rainSky(g); g = { fillRect() {}, save() {}, restore() {} }; }   // 下雨看不到星星；亂數照樣取，後面的東西才不會換位置
      for (let i = 0; i < n; i++) {
        const x = Math.floor(R() * 320), y = Math.floor(R() * y1);
        const k = R();
        if (k < 0.08 && y < y1 * 0.78) {
          // 十字星芒
          g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1);
          g.save(); g.globalAlpha = 0.55; g.fillStyle = R() < 0.3 ? warm : c;
          g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1);
          g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
          g.restore();
        } else if (k < 0.28) {
          g.fillStyle = R() < 0.25 ? warm : '#ffffff';
          g.fillRect(x, y, 1, 1);
        } else {
          g.save(); g.globalAlpha = 0.45 + R() * 0.4;
          g.fillStyle = c; g.fillRect(x, y, 1, 1);
          g.restore();
        }
      }
    },
    // 有機抖動銀河帶
    milkyWay(g, R, x0, y0, x1, y1, width, c1 = '#7888d8', c2 = '#d8dcff') {
      const steps = 120;
      g.save();
      for (let i = 0; i < steps; i++) {
        const t = i / steps;
        const cx = x0 + (x1 - x0) * t + Math.sin(t * 5) * 8;
        const cy = y0 + (y1 - y0) * t + Math.cos(t * 4) * 6;
        const w = width * (0.7 + 0.3 * Math.sin(t * Math.PI));
        for (let k = 0; k < 10; k++) {
          const ox = (R() + R() - 1) * w;
          const oy = (R() + R() - 1) * w * 0.65;
          const px = Math.round(cx + ox), py = Math.round(cy + oy);
          if (px < 0 || py < 0 || px >= 320 || py >= 180) continue;
          const dist = Math.hypot(ox / w, oy / (w * 0.65));
          g.globalAlpha = Math.max(0.08, (1 - dist) * 0.35);
          g.fillStyle = dist < 0.35 ? c2 : c1;
          g.fillRect(px, py, dist < 0.2 && R() < 0.3 ? 2 : 1, 1);
        }
      }
      g.restore();
    },
    // 有景深與倒影的水面
    water(g, R, y0, y1, cTop, cBot, reflectX = null, reflectCol = '#f4ecc8') {
      y0 = Math.round(y0); y1 = Math.round(y1);
      cBot = cBot || P.shade(cTop, -0.35);
      P.ditherGrad(g, y0, y1, [P.shade(cTop, 0.14), cTop, P.mix(cTop, cBot, 0.55), cBot]);
      // 岸際微光邊線
      g.fillStyle = P.shade(cTop, 0.32);
      g.fillRect(0, y0, 320, 1);
      // 水平細緻水紋（愈近愈寬長）
      const h = Math.max(1, y1 - y0);
      for (let i = 0; i < 52; i++) {
        const t = R();
        const py = y0 + 2 + Math.floor(t * (h - 3));
        const len = Math.round(3 + t * 14 * R());
        const px = Math.floor(R() * (320 - len));
        g.fillStyle = R() < 0.6 ? P.shade(cTop, 0.2 + t * 0.1) : P.shade(cBot, -0.18);
        g.fillRect(px, py, len, 1);
      }
      // 月光或燈火水面倒影柱
      if (reflectX !== null && !P.wet) {
        for (let py = y0 + 1; py < y1 - 1; py += 2) {
          const t = (py - y0) / h;
          const span = Math.round(5 + t * 14 + Math.sin(py * 0.9) * 3);
          const off = Math.round(Math.sin(py * 0.65) * (2 + t * 4));
          g.save();
          g.globalAlpha = 0.72 - t * 0.32;
          g.fillStyle = reflectCol;
          g.fillRect(Math.round(reflectX + off - span / 2), py, span, 1);
          if (t > 0.25 && (py % 4 === 0)) {
            g.globalAlpha = 0.35;
            g.fillRect(Math.round(reflectX - off - span * 0.7), py + 1, Math.round(span * 0.45), 1);
          }
          g.restore();
        }
      }
    },
    // 有透視層次的地面
    // 鋪石、鋪磚的地面：一點透視。橫縫越遠越密，直縫全部往消失點 (vx, hz) 收
    //   rowH 最近一排磚的高、tileW 最近一塊磚的寬；line 磚縫色、hi 磚面受光邊、moss 零星青苔
    paving(g, y0, c, o = {}) {
      const { hz = y0 - 44, vx = 160, rowH = 12, tileW = 44, y1 = 180, line = P.shade(c, -0.3), hi = P.shade(c, 0.14), seed = 5, moss, inside } = o;
      const near = 180 - hz, K = near * near / rowH, tint = [P.shade(c, -0.1), P.shade(c, -0.05), null, null, P.shade(c, 0.06)];
      for (let y = Math.max(0, Math.round(y0)); y < y1; y++) {
        const s = (y - hz) / near, row = Math.floor(K / (y - hz)), edge = y > y0 && Math.floor(K / (y - 1 - hz)) !== row, under = Math.floor(K / Math.max(0.5, y - 2 - hz)) !== row;
        let run = -1, col = null; const put = (x) => { if (col) { g.fillStyle = col; g.fillRect(run, y, x - run, 1); } };
        for (let x = 0; x <= 320; x++) {
          let q = null;
          if (x < 320 && (!inside || inside(x, y))) {
            const at = (xx) => Math.floor((xx - vx) / s / tileW + (row & 1) * 0.5 + 100), k = at(x), h = P.hash(k, row, seed);
            q = edge || at(x - 1) !== k ? line : under ? hi : tint[Math.floor(h * 5)];
            if (moss && h > 0.8 && !edge && P.hash(x >> 1, y, 3) > 0.9) q = moss;
          }
          if (q !== col || x === 320) { put(x); run = x; col = q; }
        }
      }
    },
    // 橫過整個畫面前方的石台：角色和怪物都站在上面（腳在 y 162～169，y0 不要低過 157）
    terrace(g, y0, c, o = {}) {
      const y1 = o.y1 || 174;
      g.fillStyle = c; g.fillRect(0, y0, 320, 180 - y0);
      P.paving(g, y0, c, Object.assign({ y1, rowH: 14, tileW: 48 }, o));
      g.fillStyle = P.shade(c, 0.34); g.fillRect(0, y0, 320, 1); g.fillStyle = P.shade(c, -0.24); g.fillRect(0, y0 + 1, 320, 1);
      g.fillStyle = P.shade(c, 0.26); g.fillRect(0, y1, 320, 1);
      P.bricks(g, 0, y1 + 1, 320, 180, P.shade(c, -0.3), { bw: 22, bh: 6, seed: 3 });
    },
    // 橫過整個畫面前方的天然地面：起伏的邊、壓扁的斑紋、零星小石。pal 由暗到亮五色，tuft 是草或雪的顏色
    bank(g, y0, pal, o = {}) {
      const { seed = 1, tuft, amp = 4, stones = 16 } = o;
      for (let x = 0; x < 320; x++) {
        const t0 = Math.round(y0 + (P.vnoise(x * 0.06, seed, 9) - 0.5) * amp);
        for (let y = t0; y < 180; y++) {
          const k = (y - t0) / (180 - y0), v = P.vnoise(x * 0.055 / (0.45 + k), y * 0.26, seed) + (BAYER4[y & 3][x & 3] - 7) * 0.014 - k * 0.16;
          g.fillStyle = y === t0 ? (tuft || pal[4]) : y === t0 + 1 ? pal[3] : y < t0 + 4 && v < 0.5 ? pal[1] : v > 0.66 ? (tuft && v > 0.72 ? tuft : pal[3]) : v > 0.36 ? pal[2] : v > 0.18 ? pal[1] : pal[0];
          g.fillRect(x, y, 1, 1);
        }
      }
      for (let i = 0; i < stones; i++) { const x = Math.floor(P.hash(i, seed, 11) * 312), y = Math.round(y0 + 8 + P.hash(i, seed, 12) * (170 - y0)), w = 2 + Math.floor((y - y0) / 7); g.fillStyle = pal[0]; g.fillRect(x, y + 1, w + 1, 1); g.fillStyle = pal[2]; g.fillRect(x, y, w, 1); g.fillStyle = pal[4]; g.fillRect(x, y - 1, Math.max(1, w - 1), 1); }
    },
    ground(g, y, c, c2, R, n = 160, style = 'earth') {
      y = Math.round(y);
      const cFar = P.shade(c, -0.2);
      const cNear = P.shade(c, -0.12);
      P.ditherGrad(g, y, 180, [cFar, c, P.mix(c, c2, 0.25), cNear]);
      // 地平線陰影融合
      g.fillStyle = P.shade(c, -0.35);
      g.fillRect(0, y, 320, 1);
      const h = Math.max(1, 180 - y);
      if (style === 'stone') {
        P.paving(g, y + 1, c, { line: P.shade(c, -0.27), hi: P.shade(c, 0.13) });
      }
      // 碎石／青苔／像素紋理（愈近愈大顆）
      const hi = P.shade(c2, 0.18), lo = P.shade(c, -0.26);
      for (let i = 0; i < n; i++) {
        const t = R();
        const py = y + 2 + Math.floor(t * (h - 3));
        const px = Math.floor(R() * 318);
        const w = t > 0.55 && R() < 0.45 ? 2 + (R() < 0.3 ? 1 : 0) : 1;
        g.fillStyle = R() < 0.55 ? c2 : R() < 0.78 ? lo : hi;
        g.fillRect(px, py, w, 1);
      }
    },
    // 仙俠蒼松（盤根虯幹＋左右不對稱探枝＋國畫雲片松針簇＋外緣碎針點畫）
    pine(g, x, y, h, c = '#1f4038') {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const trunk = '#462b1c', trunkHi = '#6c462e', trunkLo = '#1e110a';
      const hi = P.shade(c, 0.3), hi2 = P.shade(c, 0.46), lo = P.shade(c, -0.34), deep = P.shade(c, -0.5);
      // 柔和接地影與盤曲外露樹根
      g.fillStyle = 'rgba(10,12,16,0.24)'; g.fillRect(x - Math.max(4, Math.round(h * 0.14)), y, Math.max(9, Math.round(h * 0.28)), 2);
      g.fillStyle = trunkLo; g.fillRect(x - 4, y - 1, 9, 2);
      g.fillStyle = trunk; g.fillRect(x - 3, y - 2, 7, 1);
      // 虯曲主幹與樹皮鱗紋
      const lean = ((x * 13) % 5) - 2;
      const trunkH = Math.round(h * 0.8);
      const txAt = (k) => Math.round(x + Math.sin((k / Math.max(1, trunkH)) * 2.5) * lean * 1.4);
      for (let k = 0; k < trunkH; k++) {
        const t = k / Math.max(1, trunkH);
        const cx = txAt(k);
        const w = Math.max(2, Math.round(4.2 - t * 2.2));
        g.fillStyle = trunk; g.fillRect(cx - (w >> 1), y - k, w, 1);
        g.fillStyle = trunkHi; g.fillRect(cx - (w >> 1), y - k, 1, 1);
        g.fillStyle = trunkLo; g.fillRect(cx - (w >> 1) + w - 1, y - k, 1, 1);
        if (k % 5 === 2 && w >= 3) { g.fillStyle = trunkLo; g.fillRect(cx, y - k, 1, 1); }
      }
      // 雲片松針簇畫法（墨底 → 深松 → 翠身 → 陽面亮針＋碎針外緣）
      const pad = (px, py, hw, ph) => {
        px = Math.round(px); py = Math.round(py); hw = Math.max(3, Math.round(hw)); ph = Math.max(3, Math.round(ph));
        for (let dy = 0; dy < ph; dy++) {
          const u = dy / ph;
          const rw = Math.max(1, Math.round(hw * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.72 + 0.24)));
          const col = dy === 0 ? hi : dy >= ph - 1 ? deep : dy === ph - 2 ? lo : c;
          g.fillStyle = col; g.fillRect(px - rw, py + dy, rw * 2 + 1, 1);
        }
        g.fillStyle = hi2; g.fillRect(px - Math.round(hw * 0.65), py, Math.max(2, Math.round(hw * 0.75)), 1);
        g.fillStyle = hi; g.fillRect(px - Math.round(hw * 0.35), py - 1, Math.max(2, Math.round(hw * 0.55)), 1);
        // 外緣碎松針點畫，打破生硬橢圓感
        for (let s = -hw; s <= hw; s += 3) {
          const hsh = Math.abs((px * 7 + s * 13 + py * 5) % 5);
          if (hsh < 2) { g.fillStyle = s < 0 ? hi : c; g.fillRect(px + s, py - 1 - (hsh & 1), 1, 1); }
          if (hsh === 3) { g.fillStyle = deep; g.fillRect(px + s, py + ph, 1, 1); }
        }
      };
      // 不對稱虯枝與分層迎客松雲蓋
      const tiers = Math.max(3, Math.min(6, Math.round(h / 10)));
      for (let i = 0; i < tiers; i++) {
        const t = i / Math.max(1, tiers - 1);
        const ky = Math.round(trunkH * (0.42 + (1 - t) * 0.55));
        const bx = txAt(ky), by = y - ky;
        const reach = Math.round((0.18 + t * 0.28) * h);
        const dir = (i % 2 === 0 ? -1 : 1) * (lean < 0 ? -1 : 1);
        if (i > 0) {
          BGX.line(g, bx, by + 2, bx + dir * reach, by - 1, trunkLo, 1);
          BGX.line(g, bx, by + 1, bx - dir * Math.round(reach * 0.65), by, trunk, 1);
        }
        const ph = Math.max(3, Math.round(h * 0.11));
        pad(bx + dir * Math.round(reach * 0.8), by - 2, Math.round(reach * 0.72) + 2, ph);
        if (i > 0) pad(bx - dir * Math.round(reach * 0.55), by - 1, Math.round(reach * 0.56) + 1, Math.max(3, ph - 1));
      }
      // 頂冠主雲蓋
      const topX = txAt(trunkH), topY = y - h;
      pad(topX, topY + 2, Math.round(h * 0.2), Math.max(4, Math.round(h * 0.12)));
    },
    // 老樹（虯曲樹幹、伸展的主枝、一團團有葉片紋理的樹冠）
    tree(g, R, x, y, h, trunk = '#3a2418', leaf = '#204a36', leaf2 = '#346848') {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const lHi = P.shade(leaf2, 0.28), lDeep = P.shade(leaf, -0.5), tw = Math.max(3, Math.round(h * 0.11)), blobs = [];
      g.fillStyle = 'rgba(10,12,16,0.22)'; g.fillRect(x - Math.max(5, Math.round(h * 0.2)), y, Math.max(10, Math.round(h * 0.4)), 2);
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + R() * 0.38, dist = (i === 0 ? 0.03 : (0.15 + R() * 0.23)) * h;
        blobs.push([Math.round(x + Math.cos(ang) * dist * 1.35), Math.round(y - h * 0.82 + Math.sin(ang) * dist * 0.64), Math.max(4, h * (0.12 + R() * 0.09)) * 1.3, 0]);
      }
      for (const b of blobs) { b[3] = b[2] * 0.62; for (let j = 0; j < 12; j++) R(); }
      blobs.sort((a, b) => a[1] - b[1]);
      P.foliage(g, blobs.slice(0, 5).map(b => [b[0], b[1] + 3, b[2], b[3]]), [lDeep, lDeep, P.shade(leaf, -0.34), P.shade(leaf, -0.34), leaf], x);
      P.limb(g, [[x - tw * 0.8, y + 1], [x, y - h * 0.12], [x + h * 0.05, y - h * 0.34], [x, y - h * 0.55], [x + h * 0.03, y - h * 0.8]], tw + 2, 2, trunk);
      P.limb(g, [[x + tw, y + 1], [x + 1, y - h * 0.1]], tw * 0.7, 1, trunk);
      P.limb(g, [[x, y - h * 0.46], [x - h * 0.14, y - h * 0.58], [x - h * 0.33, y - h * 0.76]], Math.max(2, tw * 0.6), 1, trunk);
      P.limb(g, [[x, y - h * 0.42], [x + h * 0.17, y - h * 0.56], [x + h * 0.35, y - h * 0.72]], Math.max(2, tw * 0.6), 1, trunk);
      P.foliage(g, blobs.slice(3), [lDeep, P.shade(leaf, -0.34), leaf, leaf2, lHi], x + 1);
    },
    // 唯美垂枝細柳（曲斜老幹、伸展柳枝、輕盈四階柳冠、五十餘縷纖細飄逸垂絲）
    willow(g, R, x, y, h = 66) {
      x = Math.round(x); y = Math.round(y);
      const tMid = '#442f20', tLo = '#241710', tHi = '#684b34';
      // 盤根＋向河面微傾的優雅樹幹
      g.fillStyle = tLo; g.fillRect(x - 6, y - 1, 13, 2);
      g.fillStyle = tMid; g.fillRect(x - 4, y - 3, 9, 2);
      for (let k = 0; k < h * 0.78; k++) {
        const t = k / (h * 0.78);
        const cx = Math.round(x + Math.pow(t, 1.35) * 11 + Math.sin(t * 2.4) * 2);
        const w = Math.max(2, Math.round(6.2 - t * 3.6));
        g.fillStyle = tMid; g.fillRect(cx - (w >> 1), y - k, w, 1);
        g.fillStyle = tHi; g.fillRect(cx - (w >> 1), y - k, 1, 1);
        g.fillStyle = tLo; g.fillRect(cx - (w >> 1) + w - 1, y - k, 1, 1);
      }
      const topX = x + 11, topY = y - Math.round(h * 0.8);
      // 伸展的細長主枝（朝河面舒展）
      BGX.line(g, topX - 2, topY + 7, topX - 18, topY - 4, tMid, 2);
      BGX.line(g, topX, topY + 5, topX + 24, topY - 3, tMid, 2);
      BGX.line(g, topX + 6, topY + 2, topX + 34, topY + 2, tLo, 1);
      BGX.line(g, topX - 4, topY + 3, topX + 6, topY - 12, tMid, 1);
      // 柳冠：一團團細葉
      P.foliage(g, [[-20, 0, 12, 7], [31, 0, 12, 6], [-4, -5, 16, 9], [18, -5, 16, 8], [6, -10, 14, 6]].map((b) => [topX + b[0], topY + b[1], b[2], b[3]]), ['#143022', '#204c32', '#34703f', '#54965a', '#84c07c'], x);
      // 纖細飄逸垂柳絲（52 縷長短錯落、隨微風向右輕拂，最長枝梢輕點水面）
      for (let i = 0; i < 52; i++) {
        const u = i / 51;
        const sx = topX - 31 + u * 72 + (R() - 0.5) * 2.5;
        const arch = Math.sin(u * Math.PI);
        const sy = topY - Math.round(arch * 7) + Math.round((R() - 0.3) * 5);
        const isFront = i % 3 === 0;
        const len = Math.round((22 + arch * 26 + R() * 18) * (sx > x + 16 ? 1.08 : 0.88));
        const colMain = isFront ? '#54965a' : (i % 3 === 1 ? '#326a3e' : '#1d442a');
        const colTip = isFront ? '#78bc76' : '#42804c';
        const breeze = 0.0028 + R() * 0.0022;
        const ph = R() * 6;
        for (let k = 0; k < len; k++) {
          const py = sy + k;
          if (py >= y + 2) break;
          const sway = Math.sin(k * 0.13 + ph) * 1.4 + k * k * breeze;
          const px = Math.round(sx + sway);
          // 枝梢輕盈斷續、帶細葉像素點
          if (k > len - 6 && ((k + i) & 1)) continue;
          g.fillStyle = (k % 7 === 0 && isFront) ? colTip : colMain;
          g.fillRect(px, py, 1, 1);
          // 細長柳葉小撇
          if (k > 5 && k < len - 4 && (k % 9 === (i % 9))) {
            g.fillStyle = isFront ? '#6cb26e' : '#2a5a36';
            g.fillRect(px + (i % 2 ? 1 : -1), py, 1, 1);
          }
        }
      }
    },
    // 翠竹（分節竹桿 + 高光邊 + 斜掠竹葉簇）
    bamboo(g, R, x, y, h, c = '#2e5e3c', w = 3) {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const hi = P.shade(c, 0.28), lo = P.shade(c, -0.32), node = P.shade(c, 0.4);
      const tilt = (R() - 0.5) * 0.06;
      for (let k = 0; k < h; k++) {
        const px = Math.round(x + k * tilt);
        const py = y - k;
        if (py < 0 || py >= 180) continue;
        g.fillStyle = c; g.fillRect(px, py, w, 1);
        if (w >= 2) { g.fillStyle = hi; g.fillRect(px, py, 1, 1); }
        if (w >= 3) { g.fillStyle = lo; g.fillRect(px + w - 1, py, 1, 1); }
      }
      // 竹節與竹葉
      for (let k = 10 + Math.floor(R() * 6); k < h - 4; k += 11 + Math.floor(R() * 5)) {
        const px = Math.round(x + k * tilt), py = y - k;
        if (py < 2 || py >= 178) continue;
        g.fillStyle = lo; g.fillRect(px - 1, py, w + 2, 1);
        g.fillStyle = node; g.fillRect(px, py - 1, Math.max(1, w - 1), 1);
        if (R() < 0.72) {
          const dir = R() < 0.5 ? 1 : -1;
          const bx = dir > 0 ? px + w : px;
          // 細枝＋3片斜掠竹葉
          g.fillStyle = lo;
          BGX.line(g, bx, py, bx + dir * 6, py - 3, lo);
          for (let j = 0; j < 3; j++) {
            const lx = bx + dir * (3 + j * 3), ly = py - 2 - j;
            const lc = j === 1 ? hi : c;
            BGX.line(g, lx, ly, lx + dir * (4 + (j & 1)), ly + (j === 2 ? -2 : 2), lc);
          }
        }
      }
    },
    // 仙俠飛簷牌坊（抱鼓石柱礎、朱柱立體明暗、金飾斗拱、匾額、舉折翹角鴟吻琉璃頂）
    // name 是匾上的字（v201，畫法在 art-09 的 Glyph201）；沒有名字的照舊是三點金漆（字早就看不清楚的舊牌坊）
    archway(g, x, y, w, h, c = '#b83228', roof = '#2d3342', name = '', o = {}) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      const hi = P.shade(c, 0.26), lo = P.shade(c, -0.34);
      const rHi = P.shade(roof, 0.28), rLo = P.shade(roof, -0.34);
      const gold = '#e8be58', goldHi = '#fff0a4', stone = '#9c9a92', stoneHi = '#c6c2b8', stoneLo = '#5e5d58';
      const pw = Math.max(4, Math.round(w * 0.08));
      const lx = x - Math.round(w / 2), rx = x + Math.round(w / 2) - pw;
      // 抱鼓石柱礎與立柱（立體受光＋雀替）
      for (const px of [lx, rx]) {
        g.fillStyle = stoneLo; g.fillRect(px - 3, y - 4, pw + 6, 4);
        g.fillStyle = stone; g.fillRect(px - 2, y - 6, pw + 4, 4);
        g.fillStyle = stoneHi; g.fillRect(px - 2, y - 6, pw + 4, 1);
        g.fillStyle = c; g.fillRect(px, y - h, pw, h - 6);
        g.fillStyle = hi; g.fillRect(px, y - h, 1, h - 6);
        g.fillStyle = lo; g.fillRect(px + pw - 1, y - h, 1, h - 6);
      }
      // 橫樑、額枋與兩側雀替
      g.fillStyle = c; g.fillRect(lx - 4, y - h + 6, w + 8, 4);
      g.fillStyle = lo; g.fillRect(lx - 4, y - h + 9, w + 8, 1);
      g.fillStyle = gold; g.fillRect(lx, y - h + 7, w, 1);
      g.fillStyle = gold; g.fillRect(lx + pw, y - h + 10, 3, 2); g.fillRect(rx - 3, y - h + 10, 3, 2);
      g.fillStyle = c; g.fillRect(lx - 6, y - h - 2, w + 12, 5);
      g.fillStyle = lo; g.fillRect(lx - 6, y - h + 2, w + 12, 1);
      // 斗拱細節
      for (let bx = lx + 4; bx < rx; bx += 6) {
        g.fillStyle = gold; g.fillRect(bx, y - h + 3, 3, 2);
        g.fillStyle = lo; g.fillRect(bx + 1, y - h + 5, 1, 1);
      }
      // 中央金字匾額
      const bw = Math.min(26, Math.round(w * 0.36));
      if (name) Glyph201.plaque(g, x, y - h + 1, name, o);   // 屋簷蓋到 y - h，匾從下一列開始，上緣的金框才看得到
      else {
        g.fillStyle = '#24140e'; g.fillRect(x - (bw >> 1), y - h + 1, bw, 8);
        g.fillStyle = gold; g.fillRect(x - (bw >> 1) + 1, y - h + 2, bw - 2, 1);
        g.fillRect(x - (bw >> 1) + 1, y - h + 7, bw - 2, 1);
        for (let i = 0; i < 3; i++) g.fillRect(x - 5 + i * 4, y - h + 4, 2, 2);
      }
      // 飛簷翹角大屋頂：跟亭子、大殿同一套瓦頂
      P.dougong(g, x - (w >> 1) - 2, x + (w >> 1) + 3, y - h - 3, P.shade(roof, -0.1)); P.roof(g, x, y - h - 2, w + 26, 13, { c: roof, gold, ridge: w * 0.7, lift: 6 });
    },
    // 多層仙俠飛簷寶塔（須彌座、欄杆、舉折飛角風鈴、相輪金剎寶頂）
    pagoda(g, x, y, c = '#3a2c38', glow = '#ffd880') {
      x = Math.round(x); y = Math.round(y);
      const hi = P.shade(c, 0.26), lo = P.shade(c, -0.34), gold = '#e0b44e', goldHi = '#fff2b0';
      // 雙層須彌塔基
      g.fillStyle = lo; g.fillRect(x - 20, y - 4, 40, 4);
      g.fillStyle = hi; g.fillRect(x - 18, y - 6, 36, 2);
      g.fillStyle = gold; g.fillRect(x - 16, y - 6, 32, 1);
      for (let i = 0; i < 5; i++) {
        const w = 24 - i * 3;
        const yy = y - 5 - i * 13;
        // 塔身與明暗柱邊
        g.fillStyle = c; g.fillRect(x - (w >> 1), yy - 9, w, 9);
        g.fillStyle = hi; g.fillRect(x - (w >> 1), yy - 9, 2, 9);
        g.fillStyle = lo; g.fillRect(x + (w >> 1) - 2, yy - 9, 2, 9);
        // 平座細欄杆
        g.fillStyle = hi; g.fillRect(x - (w >> 1) - 1, yy - 2, w + 2, 1);
        // 暖光拱門窗
        if (glow) {
          g.fillStyle = lo; g.fillRect(x - 2, yy - 7, 4, 5);
          g.fillStyle = glow === 'off' ? P.shade(c, -0.7) : glow; g.fillRect(x - 1, yy - 6, 2, 4);   // 'off' 是沒有點燈的窗
          if (glow !== 'off') { g.fillStyle = '#ffffff'; g.fillRect(x - 1, yy - 6, 1, 2); }
        }
        P.roof(g, x, yy - 9, w + 17, 6, { c: P.shade(c, 0.08), gold: P.mix(gold, c, 0.4), ridge: w - 2, lift: 3, skirt: true });
      }
      // 相輪塔剎寶頂
      const topY = y - 5 - 5 * 13;
      g.fillStyle = gold;
      g.fillRect(x - 3, topY - 2, 6, 2);
      g.fillRect(x - 1, topY - 13, 2, 11);
      g.fillRect(x - 2, topY - 9, 4, 1); g.fillRect(x - 2, topY - 6, 4, 1);
      g.fillStyle = goldHi; g.fillRect(x - 1, topY - 15, 2, 2);
    },
    // 琉璃瓦重簷仙亭
    pavilion(g, x, y, c = '#e8e2ec', roof = '#5a7098', dark = '') {   // dark：給顏色就是沒有點亮的燈籠
      x = Math.round(x); y = Math.round(y);
      const lo = P.shade(c, -0.25), deep = P.shade(c, -0.5), hi = P.shade(c, 0.18), gold = '#e8c468';
      g.fillStyle = deep; g.fillRect(x - 40, y - 2, 80, 2); g.fillStyle = lo; g.fillRect(x - 38, y - 5, 76, 3); g.fillStyle = hi; g.fillRect(x - 38, y - 6, 76, 1);
      for (let k = 0; k < 3; k++) { g.fillStyle = c; g.fillRect(x - 9 - k, y - 5 + k * 2, 18 + k * 2, 2); g.fillStyle = hi; g.fillRect(x - 9 - k, y - 5 + k * 2, 18 + k * 2, 1); }
      for (const dx of [-24, 20]) { g.fillStyle = deep; g.fillRect(x + dx, y - 31, 4, 24); }   // 後柱
      for (const dx of [-32, -11, 8, 29]) P.column(g, x + dx, y - 32, y - 5, 4, c, { gold, stone: c });
      for (const [a, b] of [[-28, -12], [12, 28]]) { g.fillStyle = hi; g.fillRect(x + a, y - 13, b - a, 1); g.fillStyle = lo; g.fillRect(x + a, y - 9, b - a, 1); for (let q = a + 2; q < b; q += 3) g.fillRect(x + q, y - 12, 1, 5); }   // 欄杆
      P.dougong(g, x - 31, x + 32, y - 33, P.shade(roof, -0.1));
      for (const dx of [-20, 20]) P.lantern(g, x + dx, y - 22, dark || '#e85038', dark ? 'off' : false);
      P.roof(g, x, y - 32, 84, 13, { c: roof, gold, ridge: 34, lift: 5 });
      g.fillStyle = deep; g.fillRect(x - 15, y - 48, 31, 5); P.dougong(g, x - 14, x + 15, y - 48, P.shade(roof, -0.1));
      P.roof(g, x, y - 47, 52, 14, { c: roof, gold, ridge: 4, lift: 5, point: true });
    },
    // 石拱橋（拱洞、石欄望柱、橋底倒影陰影）
    bridge(g, x, y, w, c = '#8a7a68') {
      x = Math.round(x); y = Math.round(y); w = Math.round(w);
      const hi = P.shade(c, 0.25), lo = P.shade(c, -0.35), deep = P.shade(c, -0.58);
      for (let i = 0; i <= w; i++) {
        const t = i / w;
        const arch = Math.sin(t * Math.PI);
        const yy = Math.round(y - arch * 15);
        // 橋拱石塊體
        const thick = Math.round(4 + (1 - arch) * 5);
        g.fillStyle = c; g.fillRect(x + i, yy, 1, thick);
        g.fillStyle = hi; g.fillRect(x + i, yy, 1, 1);
        g.fillStyle = deep; g.fillRect(x + i, yy + thick, 1, 2);
        // 欄杆橫扶手
        g.fillStyle = hi; g.fillRect(x + i, yy - 6, 1, 1);
        g.fillStyle = lo; g.fillRect(x + i, yy - 5, 1, 1);
        g.fillStyle = lo; g.fillRect(x + i, yy - 2, 1, 1);
        // 望柱
        if (i % 10 === 0 || i === w) {
          g.fillStyle = c; g.fillRect(x + i - 1, yy - 8, 2, 8);
          g.fillStyle = hi; g.fillRect(x + i - 1, yy - 9, 2, 1);
        }
      }
    },
    // 像素宮燈（金蓋、發光燈心、流蘇、柔光）
    lantern(g, x, y, c = '#e0422e', halo = true) {
      x = Math.round(x); y = Math.round(y);
      const off = halo === 'off', hi = P.shade(c, off ? 0.16 : 0.42), lo = P.shade(c, -0.35), core = off ? lo : '#fff4c2', gold = off ? '#a08448' : '#e6b84c';   // halo 給 'off' 是沒有點的燈
      if (halo && !off) P.ditherGlow(g, x, y, 11, hi, 0.36);
      g.fillStyle = '#2a1810'; g.fillRect(x, y - 7, 1, 3);
      g.fillStyle = gold; g.fillRect(x - 2, y - 4, 5, 1); g.fillRect(x - 2, y + 3, 5, 1);
      g.fillStyle = lo; g.fillRect(x - 3, y - 2, 7, 4);
      g.fillStyle = c; g.fillRect(x - 2, y - 3, 5, 6); g.fillRect(x - 3, y - 1, 7, 2);
      g.fillStyle = hi; g.fillRect(x - 1, y - 2, 3, 4);
      g.fillStyle = core; g.fillRect(x, y - 1, 1, 2);
      // 流蘇
      g.fillStyle = gold; g.fillRect(x, y + 4, 1, 2);
      g.fillStyle = c; g.fillRect(x, y + 6, 1, 2);
    },
    // 雕花石燈籠
    stoneLantern(g, x, y, c = '#8c8c84') {
      x = Math.round(x); y = Math.round(y);
      const hi = P.shade(c, 0.25), lo = P.shade(c, -0.34);
      P.ditherGlow(g, x, y - 13, 14, '#ffd478', 0.38);
      g.fillStyle = lo; g.fillRect(x - 5, y - 2, 11, 2);
      g.fillStyle = c; g.fillRect(x - 4, y - 3, 9, 1);
      g.fillStyle = c; g.fillRect(x - 1, y - 10, 3, 7);
      g.fillStyle = hi; g.fillRect(x - 1, y - 10, 1, 7);
      g.fillStyle = lo; g.fillRect(x + 1, y - 10, 1, 7);
      // 燈室
      g.fillStyle = lo; g.fillRect(x - 4, y - 11, 9, 1);
      g.fillStyle = c; g.fillRect(x - 3, y - 16, 7, 5);
      g.fillStyle = '#ffe088'; g.fillRect(x - 2, y - 15, 5, 3);
      g.fillStyle = '#fff8dc'; g.fillRect(x - 1, y - 14, 3, 2);
      g.fillStyle = lo; g.fillRect(x, y - 15, 1, 3); // 窗欞
      // 翹角石笠頂
      g.fillStyle = lo; g.fillRect(x - 6, y - 17, 13, 2);
      g.fillStyle = hi; g.fillRect(x - 4, y - 19, 9, 2);
      g.fillStyle = c; g.fillRect(x - 2, y - 20, 5, 1);
      g.fillStyle = hi; g.fillRect(x, y - 22, 1, 2);
    },
    // 多切面岩石（不規則岩塊：左上受光、右下背光，岩面有稜有裂，底下壓一道影子）
    rock(g, x, y, w, h, c = '#78726a') {
      x = Math.round(x); y = Math.round(y); w = Math.max(3, Math.round(w)); h = Math.max(2, Math.round(h));
      const deep = P.shade(c, -0.5), s = (x * 7 + y * 13 + w) | 0;
      g.save(); g.globalAlpha *= 0.55; g.fillStyle = deep; g.fillRect(x - (w >> 1) - 1, y - 1, w + 4, 2); g.restore();
      const top = [];
      for (let i = 0; i <= w; i++) {
        const u = i / w, pk = 0.32 + 0.2 * P.hash(s, 1);
        const e = u < pk ? Math.pow(u / pk, 0.5) : Math.pow((1 - u) / (1 - pk), 0.62);
        top.push(y - Math.max(1, Math.round(h * (0.12 + 0.88 * e) + (P.vnoise(i * 0.32, 2, s) - 0.5) * h * 0.24)));
      }
      const x0 = x - (w >> 1), at = (px) => top[Math.max(0, Math.min(w, px - x0))];
      P.crag(g, { x0, x1: x0 + w + 1, y0: y - h - 3, y1: y, seed: s, cw: Math.max(4, w * 0.3), ch: Math.max(4, h * 0.5), skew: 0.5, rim: 0.4,
        pal: [deep, P.shade(c, -0.34), P.shade(c, -0.12), c, P.shade(c, 0.18), P.shade(c, 0.36)],
        inside: (px, py) => px >= x0 && px <= x0 + w && py >= at(px), tone: (px, py) => 0.14 - (px - x0) / w * 0.42 - (py - (y - h)) / h * 0.18 });
    },
    // 晶瑩多面靈晶：六角晶柱，三個切面（左亮、中、右暗），斜削的晶尖，稜線一道白光
    crystal(g, x, y, h, w, c = '#60d0f0', tilt = 0) {
      x = Math.round(x); y = Math.round(y); h = Math.max(3, Math.round(h)); w = Math.max(2, Math.round(w));
      P.ditherGlow(g, x + tilt * 0.5, y - (h >> 1), Math.round(h * 0.65), c, 0.3);
      const pal = [P.shade(c, -0.56), P.shade(c, -0.34), P.shade(c, -0.1), P.shade(c, 0.14), P.shade(c, 0.42), P.shade(c, 0.74)];
      const tip = Math.max(2, Math.round(Math.min(h * 0.34, w * 1.15)));
      for (let k = 0; k < h; k++) {
        const t = k / h, cx = x + tilt * (1 - t), ry = y - h + k;
        const full = w * (0.86 + 0.14 * Math.sin(Math.min(1, t * 1.6) * Math.PI));
        const l = k < tip ? full * 0.56 * (k + 0.6) / tip : full * 0.5, r = k < tip * 0.72 ? full * 0.5 * (k + 0.4) / (tip * 0.72) : full * 0.5;
        const xl = Math.round(cx - l), xr = Math.max(xl + 1, Math.round(cx + r)), ww = xr - xl;
        const e1 = xl + Math.max(1, Math.round(ww * 0.34)), e2 = xl + Math.round(ww * 0.72);
        for (let px = xl; px < xr; px++) {
          let v = px < e1 ? 3.7 : px < e2 ? 2.7 : 1.3;
          if (k < tip) v += 0.7;
          v -= t * 1.1; if (((px * 2 + k + x) % 11) === 0 && k > tip) v += 0.9;   // 晶體裡的斜紋
          if (h > 16 && k > h - 5) v -= 0.8;
          const i = Math.max(0, Math.min(5, Math.floor(v + BAYER4[ry & 3][px & 3] / 16 * 0.8)));
          g.fillStyle = pal[i]; g.fillRect(px, ry, 1, 1);
        }
        if (ww >= 4 && k > 0) { g.fillStyle = pal[5]; if (k < h * 0.7) g.fillRect(e1, ry, 1, 1); g.fillStyle = pal[0]; g.fillRect(xr - 1, ry, 1, 1); }
      }
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + tilt), y - h, 1, 1); if (h > 14) g.fillRect(Math.round(x + tilt * 0.8) - 1, y - h + tip, 1, 2);
    },
    // 古鎮飛簷屋舍剪影（馬頭山牆、舉折瓦壟屋頂、立柱木窗、簷角小燈）
    houses(g, R, baseY, c = '#221c2c', winCol = '#f2b858') {
      const hi = P.shade(c, 0.2), lo = P.shade(c, -0.28), roofLo = P.shade(c, -0.4);
      let x = -8;
      while (x < 328) {
        const w = Math.round(24 + R() * 28), h = Math.round(14 + R() * 18);
        const gable = R() < 0.5;
        // 牆體＋左右明暗＋屋簷壓影
        g.fillStyle = c; g.fillRect(x, baseY - h, w, h + 10);
        g.fillStyle = hi; g.fillRect(x, baseY - h, 1, h + 10);
        g.fillStyle = lo; g.fillRect(x + w - 3, baseY - h, 3, h + 10);
        g.fillStyle = roofLo; g.fillRect(x, baseY - h, w, 2);
        if (gable) {
          // 階梯式馬頭山牆＋瓦壓頂
          g.fillStyle = c;
          g.fillRect(x - 1, baseY - h - 5, 4, 6); g.fillRect(x + w - 3, baseY - h - 5, 4, 6);
          g.fillRect(x + 1, baseY - h - 8, 3, 3); g.fillRect(x + w - 4, baseY - h - 8, 3, 3);
          g.fillStyle = hi;
          g.fillRect(x - 2, baseY - h - 6, 5, 1); g.fillRect(x + w - 3, baseY - h - 6, 5, 1);
          g.fillRect(x, baseY - h - 9, 5, 1); g.fillRect(x + w - 5, baseY - h - 9, 5, 1);
        }
        // 舉折飛簷斜坡屋頂＋瓦壟高光＋翼角起翹
        for (let k = 0; k < 7; k++) {
          const cw = w + 12 - k * 2;
          const ry = baseY - h - k;
          g.fillStyle = k === 6 ? hi : k < 2 ? roofLo : lo;
          g.fillRect(x - 6 + k, ry, cw, 1);
          if (k >= 2 && k < 6) {
            g.fillStyle = c;
            for (let vx = x - 4 + k; vx < x - 6 + k + cw - 2; vx += 4) g.fillRect(vx, ry, 1, 1);
          }
        }
        // 正脊兩端微翹小脊飾＋飛簷翼角
        g.fillStyle = hi;
        g.fillRect(x - 8, baseY - h - 2, 3, 1); g.fillRect(x + w + 5, baseY - h - 2, 3, 1);
        g.fillRect(x - 9, baseY - h - 3, 2, 1); g.fillRect(x + w + 7, baseY - h - 3, 2, 1);
        g.fillRect(x + 1, baseY - h - 7, 2, 1); g.fillRect(x + w - 3, baseY - h - 7, 2, 1);
        // 窗戶暖光（格窗＋偶爾簷下掛一盞微光小紅燈）
        if (winCol && R() < 0.74) {
          const wy = baseY - h + 5;
          const wn = w > 34 ? 2 : 1;
          for (let j = 0; j < wn; j++) {
            const wx = Math.round(x + (j + 1) * (w / (wn + 1)) - 3);
            g.fillStyle = roofLo; g.fillRect(wx - 1, wy - 1, 7, 6);
            g.fillStyle = winCol; g.fillRect(wx, wy, 5, 4);
            g.fillStyle = '#fff4c8'; g.fillRect(wx + 1, wy + 1, 3, 2);
            g.fillStyle = c; g.fillRect(wx + 2, wy, 1, 4); g.fillRect(wx, wy + 2, 5, 1);
          }
          if (R() < 0.35) {
            g.fillStyle = '#d8422c'; g.fillRect(x + 2, baseY - h + 2, 2, 3);
            g.fillStyle = '#ffe088'; g.fillRect(x + 2, baseY - h + 3, 1, 1);
          }
        }
        x += w + Math.round(3 + R() * 8);
      }
    },
    // 桃樹（虯曲老幹、層層疊疊的粉白花雲、垂著幾顆蟠桃）
    peachTree(g, R, x, y, h) {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const bark = '#5a3428', blobs = [];
      g.fillStyle = 'rgba(24,10,20,0.22)'; g.fillRect(x - Math.max(5, Math.round(h * 0.2)), y, Math.max(10, Math.round(h * 0.4)), 2);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + R() * 0.38, d = (i < 2 ? 0.08 : 0.19 + R() * 0.25) * h;
        blobs.push([Math.round(x + Math.cos(ang) * d * 1.35), Math.round(y - h * 0.86 + Math.sin(ang) * d * 0.58), Math.max(4, h * (0.11 + R() * 0.09)) * 1.35, 0]);
      }
      for (const b of blobs) { b[3] = b[2] * 0.62; for (let j = 0; j < 10; j++) R(); }
      blobs.sort((a, b) => a[1] - b[1]);
      P.foliage(g, blobs.slice(0, 6).map(b => [b[0], b[1] + 3, b[2], b[3]]), ['#6a2848', '#84365a', '#984066', '#b85680', '#d0709a'], x);
      const w = Math.max(4, Math.round(h * 0.11));
      P.limb(g, [[x - w * 0.7, y + 1], [x + 1, y - h * 0.1], [x + h * 0.07, y - h * 0.3], [x - h * 0.02, y - h * 0.5], [x + h * 0.05, y - h * 0.84]], w + 2, 2, bark);
      P.limb(g, [[x + w, y + 1], [x + 2, y - h * 0.09]], w * 0.7, 1, bark);
      P.limb(g, [[x + 1, y - h * 0.44], [x - h * 0.16, y - h * 0.56], [x - h * 0.36, y - h * 0.8]], Math.max(2, w * 0.6), 1, bark);
      P.limb(g, [[x + 2, y - h * 0.38], [x + h * 0.2, y - h * 0.52], [x + h * 0.38, y - h * 0.76]], Math.max(2, w * 0.6), 1, bark);
      P.foliage(g, blobs.slice(3), ['#a04870', '#cc6a92', '#ec94b2', '#fcbcd2', '#fff0f4'], x + 1);
      for (let i = 0; i < 6; i++) {
        const px = Math.round(x + (R() - 0.5) * h * 0.74), py = Math.round(y - h * 0.8 + R() * h * 0.24);
        g.fillStyle = '#d84a62'; g.fillRect(px - 1, py - 1, 4, 3); g.fillRect(px, py + 2, 2, 1); g.fillStyle = '#ff8c94'; g.fillRect(px - 1, py - 1, 2, 2); g.fillStyle = '#ffe0cc'; g.fillRect(px - 1, py - 1, 1, 1);
        g.fillStyle = '#4e9c52'; g.fillRect(px + 1, py - 2, 3, 1); g.fillStyle = '#7cc46a'; g.fillRect(px - 1, py - 2, 1, 1);
      }
    },
    // 前景框景松枝（只畫在畫面最邊緣，一層層的松針雲片，絕不遮擋戰鬥區）
    frameBoughs(g, c = '#0e1e1c', hi = '#203c36', side = 'both') {
      const pal = [P.shade(c, -0.4), P.shade(c, -0.2), c, hi, P.shade(hi, 0.2)], bark = '#241814';
      const one = (sx, dir) => {
        P.limb(g, [[sx, -2], [sx + dir * 2, 16], [sx, 44]], 5, 3, bark); P.limb(g, [[sx, 8], [sx + dir * 14, 12], [sx + dir * 30, 23]], 3, 1, bark); P.limb(g, [[sx, 3], [sx + dir * 18, 4]], 2, 1, bark);
        for (const [ox, oy, rw] of [[8, 3, 12], [4, 13, 10], [18, 14, 13], [29, 21, 11]]) P.foliage(g, [[sx + dir * ox, oy, rw, 4], [sx + dir * (ox + 3), oy - 2, rw * 0.6, 3]], pal, ox * 3 + (dir > 0 ? 1 : 2));
      };
      if (side === 'both' || side === 'left') one(0, 1);
      if (side === 'both' || side === 'right') one(319, -1);
    },
    // 前景邊緣岩塊剪影
    frameRocks(g, c = '#141822', hi = '#283244') {
      for (let i = 0; i < 18; i++) {
        const h = Math.max(2, Math.round(14 - i * 0.72 + Math.sin(i * 0.7) * 2));
        g.fillStyle = c; g.fillRect(i, 180 - h, 1, h);
        g.fillStyle = hi; g.fillRect(i, 180 - h, 1, 1);
      }
      for (let i = 0; i < 18; i++) {
        const h = Math.max(2, Math.round(13 - i * 0.68 + Math.cos(i * 0.8) * 2));
        g.fillStyle = c; g.fillRect(319 - i, 180 - h, 1, h);
        g.fillStyle = hi; g.fillRect(319 - i, 180 - h, 1, 1);
      }
    },
    // 像素劍（劍脊高光、窄窄的雲頭劍格、纏繩劍柄；長一點的劍再繫一縷劍穗）
    sword(g, x, y, h, c = '#a4b0c0', tilt = 0) {
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      const hi = P.shade(c, 0.35), lo = P.shade(c, -0.35), hilt = '#5a3a26', gold = '#d8b058';
      const tx = Math.round(x + tilt), ty = y - h;
      BGX.line(g, x, y, tx, ty, lo, 2);
      BGX.line(g, x, y, tx, ty, hi, 1);
      g.fillStyle = gold; g.fillRect(tx - 1, ty + 2, 4, 1); g.fillRect(tx - 2, ty + 3, 1, 1); g.fillRect(tx + 3, ty + 3, 1, 1);
      g.fillStyle = P.shade(gold, -0.35); g.fillRect(tx - 1, ty + 3, 4, 1);
      g.fillStyle = hilt; g.fillRect(tx, ty - 3, 2, 5); g.fillStyle = P.shade(hilt, 0.3); g.fillRect(tx, ty - 2, 1, 1); g.fillRect(tx, ty, 1, 1);
      g.fillStyle = gold; g.fillRect(tx, ty - 4, 2, 1);
      if (h >= 15) { g.fillStyle = '#a83a34'; g.fillRect(tx + 2, ty - 4, 1, 3); g.fillRect(tx + 3, ty - 2, 1, 4); }
    },
    // ---------- 1b. 偃師機關與地宮精細像素工具 ----------
    // 精密像素齒輪（輪齒明暗、雙層輪緣、凹槽、鉚釘、輻條／鏤空圓孔、軸心螺帽或靈核）
    gear(g, cx, cy, rad, col = '#9c743c', opts = {}) {
      cx = Math.round(cx); cy = Math.round(cy); rad = Math.max(6, Math.round(rad));
      if (opts.fat && P.fatGear) return P.fatGear(g, cx, cy, rad, col, opts);   // 有厚度、有油光的（art-09）
      const teeth = opts.teeth || Math.max(8, Math.min(28, Math.round(rad * 0.72)));
      const toothLen = opts.toothLen || Math.max(2, Math.round(rad * 0.19));
      const spokes = opts.spokes != null ? opts.spokes : (rad >= 24 ? 6 : rad >= 14 ? 5 : 4);
      const holeStyle = opts.holes || (rad >= 22 ? 'spokes' : rad >= 13 ? 'spokes' : 'solid');
      const ang0 = opts.rot || 0;
      const hi = P.shade(col, 0.34), mid = col, lo = P.shade(col, -0.32), deep = P.shade(col, -0.56);
      const spec = P.shade(col, 0.56);
      const rimW = Math.max(2, Math.round(rad * 0.22));
      const innerR = Math.max(3, rad - rimW);
      const hubR = Math.max(2, Math.round(rad * (rad >= 24 ? 0.24 : 0.3)));
      const outerR = rad + toothLen;

      // 投影（讓齒輪浮離牆面，有立體層次）
      if (opts.shadow !== false) {
        g.save();
        g.fillStyle = 'rgba(8,5,4,0.42)';
        const shR = rad + Math.max(1, toothLen - 1);
        for (let dy = -shR; dy <= shR; dy++) {
          const w = Math.round(Math.sqrt(Math.max(0, shR * shR - dy * dy)));
          g.fillRect(cx + 2 - w, cy + 2 + dy, w * 2 + 1, 1);
        }
        g.restore();
      }

      // 預計算每個像素是否屬於齒輪本體（確保乾淨像素邊緣、無抗鋸齒糊邊）
      const toothArc = (Math.PI * 2) / teeth;
      const spokeArc = spokes > 0 ? (Math.PI * 2) / spokes : 99;
      const spokeHalfW = Math.max(1.2, rad * 0.085);
      const pad = outerR + 2;
      for (let dy = -pad; dy <= pad; dy++) {
        const py = cy + dy;
        if (py < 0 || py >= 180) continue;
        for (let dx = -pad; dx <= pad; dx++) {
          const px = cx + dx;
          if (px < 0 || px >= 320) continue;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > outerR + 0.4) continue;
          const ang = Math.atan2(dy, dx) - ang0;
          const normA = ((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          // 頂左受光因子（-1..1）
          const lit = (-dx * 0.68 - dy * 0.73) / Math.max(1, dist);

          // 1. 輪齒區（rad - 0.5 .. outerR）
          if (dist > rad - 0.3) {
            const phase = (normA % toothArc) / toothArc;
            // 梯形齒廓：齒根較寬，齒頂略收窄
            const tFrac = (dist - rad) / Math.max(1, toothLen);
            const halfTooth = 0.26 - tFrac * 0.06;
            if (Math.abs(phase - 0.5) <= halfTooth) {
              if (dist > outerR - 1.1) {
                g.fillStyle = lit > 0.15 ? spec : lit > -0.35 ? hi : lo;
              } else {
                const edgeSide = phase < 0.5 ? -1 : 1;
                const sideLit = lit + edgeSide * 0.2;
                g.fillStyle = sideLit > 0.35 ? hi : sideLit < -0.25 ? deep : mid;
              }
              g.fillRect(px, py, 1, 1);
            }
            continue;
          }

          // 2. 外輪緣（innerR .. rad）
          if (dist >= innerR) {
            if (dist >= rad - 1.15) {
              g.fillStyle = lit > 0.25 ? spec : lit > -0.2 ? hi : deep;
            } else if (dist <= innerR + 1.15) {
              // 內倒角（受光反轉，產生凹陷金屬邊框立體感）
              g.fillStyle = lit > 0.15 ? deep : lit < -0.25 ? hi : lo;
            } else {
              // 輪緣中段（帶雙色金屬質感＋細微暗槽）
              const midRing = Math.abs(dist - (innerR + rad) * 0.5) < 0.7 && rad >= 18;
              if (midRing) g.fillStyle = lo;
              else g.fillStyle = lit > 0.42 ? hi : lit < -0.35 ? lo : mid;
            }
            g.fillRect(px, py, 1, 1);
            continue;
          }

          // 3. 內部次環（大齒輪雙環結構）
          const midRingR = (innerR + hubR) * 0.54;
          const hasMidRing = rad >= 26 && Math.abs(dist - midRingR) <= 1.6;

          // 4. 軸心（<= hubR）
          if (dist <= hubR) {
            if (opts.core && dist <= Math.max(2, hubR * 0.48)) {
              g.fillStyle = dist <= Math.max(1, hubR * 0.24) ? '#e8ffff' : opts.core;
            } else if (dist <= Math.max(1.5, hubR * 0.42)) {
              // 軸孔深暗或六角螺帽
              g.fillStyle = opts.axleCol || deep;
            } else if (dist >= hubR - 1.1) {
              g.fillStyle = lit > 0.2 ? spec : lit < -0.2 ? deep : lo;
            } else {
              g.fillStyle = lit > 0.25 ? hi : lit < -0.3 ? lo : mid;
            }
            g.fillRect(px, py, 1, 1);
            continue;
          }

          // 5. 輻條／實心盤／圓孔
          let drawBody = false;
          let isSpokeEdge = false;
          if (holeStyle === 'solid') {
            drawBody = true;
          } else if (holeStyle === 'holes' && rad >= 16) {
            drawBody = true;
            const hr = rad * 0.16, hDist = (innerR + hubR) * 0.52;
            const nH = spokes || 6;
            for (let i = 0; i < nH; i++) {
              const ha = ang0 + (i / nH) * Math.PI * 2;
              const hx = Math.cos(ha) * hDist, hy = Math.sin(ha) * hDist;
              const hd = Math.sqrt((dx - hx) ** 2 + (dy - hy) ** 2);
              if (hd < hr) { drawBody = false; break; }
              if (hd < hr + 1.2) isSpokeEdge = true;
            }
          } else {
            // 輻條式（露出後方背景）
            if (hasMidRing) {
              drawBody = true;
              if (Math.abs(dist - midRingR) > 0.9) isSpokeEdge = true;
            } else if (spokes > 0) {
              const sPhase = ((normA + spokeArc * 0.5) % spokeArc) - spokeArc * 0.5;
              const perpDist = Math.abs(Math.sin(sPhase)) * dist;
              const halfW = spokeHalfW * (1.15 - 0.25 * (dist / innerR));
              if (perpDist <= halfW) {
                drawBody = true;
                if (perpDist >= halfW - 1.0) isSpokeEdge = true;
              }
            }
          }
          if (drawBody) {
            if (isSpokeEdge) g.fillStyle = lit > 0.1 ? hi : deep;
            else g.fillStyle = holeStyle === 'solid' ? (lit > 0.35 ? mid : lo) : (lit > 0.25 ? hi : lit < -0.25 ? lo : mid);
            g.fillRect(px, py, 1, 1);
          }
        }
      }

      // 輪緣鉚釘與細節高光點
      if (rad >= 14 && opts.rivets !== false) {
        const rivN = Math.max(6, Math.min(16, Math.round(rad * 0.42)));
        const rivR = (rad + innerR) * 0.5;
        for (let i = 0; i < rivN; i++) {
          const a = ang0 + (i / rivN) * Math.PI * 2;
          const rx = Math.round(cx + Math.cos(a) * rivR);
          const ry = Math.round(cy + Math.sin(a) * rivR);
          g.fillStyle = deep; g.fillRect(rx, ry + 1, 1, 1);
          g.fillStyle = spec; g.fillRect(rx, ry, 1, 1);
        }
      }
      // 銅綠斑點（可選）
      if (opts.verdigris && rad >= 14) {
        g.fillStyle = '#3c7a6c';
        for (let i = 0; i < Math.round(rad * 0.4); i++) {
          const a = ang0 + i * 2.1, rr = innerR + (i % 3);
          g.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), 1, 1);
        }
      }
    },

    // 鉚接金屬蒸汽管（圓管立體高光、法蘭接頭、閥門）
    pipe(g, x0, y0, x1, y1, thick = 5, col = '#7c5c34', opts = {}) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const hi = P.shade(col, 0.38), spec = P.shade(col, 0.58), lo = P.shade(col, -0.34), deep = P.shade(col, -0.58);
      const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
      if (horiz) {
        const ax = Math.min(x0, x1), len = Math.abs(x1 - x0);
        const top = y0 - (thick >> 1);
        g.fillStyle = 'rgba(6,4,4,0.4)'; g.fillRect(ax, top + thick, len, 2);
        g.fillStyle = deep; g.fillRect(ax, top, len, thick);
        g.fillStyle = lo; g.fillRect(ax, top + 1, len, Math.max(1, thick - 2));
        g.fillStyle = col; g.fillRect(ax, top + 1, len, Math.max(1, thick - 3));
        g.fillStyle = hi; g.fillRect(ax, top + 1, len, 1);
        if (thick >= 6) { g.fillStyle = spec; g.fillRect(ax, top + 2, len, 1); }
        // 管箍法蘭與鉚釘
        const step = opts.jointStep || 34;
        for (let x = ax + 14; x < ax + len - 8; x += step) {
          g.fillStyle = deep; g.fillRect(x - 2, top - 1, 5, thick + 2);
          g.fillStyle = col; g.fillRect(x - 1, top - 1, 3, thick + 1);
          g.fillStyle = spec; g.fillRect(x - 1, top, 1, 1); g.fillRect(x - 1, top + thick - 2, 1, 1);
        }
      } else {
        const ay = Math.min(y0, y1), len = Math.abs(y1 - y0);
        const left = x0 - (thick >> 1);
        g.fillStyle = 'rgba(6,4,4,0.35)'; g.fillRect(left + thick, ay, 2, len);
        g.fillStyle = deep; g.fillRect(left, ay, thick, len);
        g.fillStyle = lo; g.fillRect(left + 1, ay, Math.max(1, thick - 2), len);
        g.fillStyle = col; g.fillRect(left + 1, ay, Math.max(1, thick - 3), len);
        g.fillStyle = hi; g.fillRect(left + 1, ay, 1, len);
        const step = opts.jointStep || 28;
        for (let y = ay + 12; y < ay + len - 8; y += step) {
          g.fillStyle = deep; g.fillRect(left - 1, y - 2, thick + 2, 5);
          g.fillStyle = col; g.fillRect(left - 1, y - 1, thick + 1, 3);
          g.fillStyle = spec; g.fillRect(left, y - 1, 1, 1);
        }
      }
      if (opts.valveAt != null) {
        const vx = horiz ? opts.valveAt : x0, vy = horiz ? y0 - (thick >> 1) - 4 : opts.valveAt;
        g.fillStyle = deep; g.fillRect(vx - 1, vy + 2, 3, 4);
        BGX.disc(g, vx, vy, 4, '#9c3224');
        BGX.disc(g, vx, vy, 2, '#241410');
        g.fillStyle = '#e86848'; g.fillRect(vx - 2, vy - 3, 3, 1);
        g.fillStyle = '#d8b058'; g.fillRect(vx, vy, 1, 1);
      }
    },

    // 細緻石磚砌牆（交錯灰縫、倒角亮邊、石質雜點與青銅鑲帶）
    masonryWall(g, R, y0, y1, col = '#322418', opts = {}) {
      const hi = P.shade(col, 0.16), lo = P.shade(col, -0.28), mortar = P.shade(col, -0.48);
      const bh = opts.bh || 11, bw = opts.bw || 26;
      P.ditherGrad(g, y0, y1, [P.shade(col, -0.32), P.shade(col, -0.12), col, P.shade(col, -0.18)]);
      for (let y = y0, row = 0; y < y1; y += bh, row++) {
        g.fillStyle = mortar; g.fillRect(0, y, 320, 1);
        const off = (row % 2) * (bw >> 1);
        for (let x = -off; x < 320; x += bw) {
          const w = bw + ((row * 7 + x) % 5) - 2;
          const v = R();
          if (v < 0.25) { g.fillStyle = lo; g.fillRect(x + 1, y + 1, Math.min(w - 1, 320 - x), bh - 1); }
          else if (v > 0.78) { g.fillStyle = P.shade(col, 0.08); g.fillRect(x + 1, y + 1, Math.min(w - 1, 320 - x), bh - 1); }
          g.fillStyle = hi; g.fillRect(x + 1, y + 1, Math.min(w - 2, 320 - x - 1), 1);
          g.fillStyle = mortar; g.fillRect(x, y, 1, bh);
        }
      }
      // 歲月裂紋與潮漬
      for (let i = 0; i < (opts.specks || 85); i++) {
        const sx = Math.floor(R() * 318), sy = Math.floor(y0 + R() * (y1 - y0));
        g.fillStyle = R() < 0.6 ? mortar : hi;
        g.fillRect(sx, sy, 1 + (R() < 0.3 ? 1 : 0), 1);
      }
      if (opts.trimY) {
        for (const ty of opts.trimY) {
          g.fillStyle = '#24180e'; g.fillRect(0, ty - 1, 320, 6);
          g.fillStyle = '#785a32'; g.fillRect(0, ty, 320, 4);
          g.fillStyle = '#b48a4a'; g.fillRect(0, ty, 320, 1);
          g.fillStyle = '#48341c'; g.fillRect(0, ty + 3, 320, 1);
          for (let rx = 6; rx < 320; rx += 12) { g.fillStyle = '#dec078'; g.fillRect(rx, ty + 1, 2, 1); }
        }
      }
    },

    // 垂直鐵鏈（交替環節）
    chain(g, x, y0, y1, col = '#6a5c4c') {
      x = Math.round(x);
      const hi = P.shade(col, 0.35), lo = P.shade(col, -0.4);
      for (let y = Math.round(y0); y < y1; y += 5) {
        // 寬環
        g.fillStyle = lo; g.fillRect(x - 1, y, 3, 3);
        g.fillStyle = hi; g.fillRect(x - 1, y, 1, 2);
        g.fillStyle = '#120c0a'; g.fillRect(x, y + 1, 1, 1);
        // 窄接環
        g.fillStyle = col; g.fillRect(x, y + 3, 1, 2);
        g.fillStyle = hi; g.fillRect(x, y + 3, 1, 1);
      }
    },

    // 青銅機關武俑：鳳翅盔、獸面胸甲、護肩、戰裙，胸口嵌一枚靈核（偃師造的，不是鐵皮人）
    automaton(g, x, y, col = '#9c7844', opts = {}) {
      x = Math.round(x); y = Math.round(y);
      const hi = P.shade(col, 0.34), lo = P.shade(col, -0.3), deep = P.shade(col, -0.56), red = '#8a2e24', core = opts.core || '#4cf0ff';
      const r = (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(x + dx, y + dy, w, h); };
      r(-10, -3, 20, 3, deep); r(-9, -5, 18, 2, lo); r(-9, -5, 18, 1, hi); for (let i = -7; i < 8; i += 4) r(i, -2, 2, 1, col);   // 須彌座
      r(-5, -10, 4, 5, lo); r(1, -10, 4, 5, deep); r(-6, -6, 5, 1, col); r(1, -6, 5, 1, lo);   // 戰靴
      for (let k = 0; k < 9; k++) { const w = 6 + Math.round(k * 0.42); for (let i = -w; i < w; i++) r(i, -18 + k, 1, 1, k === 8 ? deep : k % 3 === 2 ? deep : i < -w + 2 ? hi : i > w - 3 ? lo : (i + k) % 3 ? col : lo); }   // 甲片戰裙
      r(-1, -18, 3, 9, red); r(-1, -18, 1, 9, '#c04a38');   // 蔽膝
      for (let k = 0; k < 10; k++) { const w = k < 3 ? 6 : 5; r(-w, -28 + k, w * 2, 1, col); r(-w, -28 + k, 2, 1, hi); r(w - 2, -28 + k, 2, 1, deep); }
      r(-6, -19, 12, 1, '#d8b058'); r(-3, -26, 2, 1, deep); r(2, -26, 2, 1, deep); r(-2, -22, 4, 1, deep);   // 腰帶、胸口的獸面
      r(-1, -25, 2, 3, core); r(-1, -25, 1, 1, '#ffffff');
      for (const s of [-1, 1]) {
        const a = s < 0 ? -10 : 6; r(a, -29, 4, 2, hi); r(a - (s < 0 ? 1 : 0), -27, 5, 3, s < 0 ? col : lo); r(a, -24, 4, 1, deep);
        r(a + (s < 0 ? 0 : 1), -23, 3, 6, lo); r(a + (s < 0 ? 0 : 1), -23, 1, 6, s < 0 ? hi : col); r(a + (s < 0 ? 0 : 1), -17, 3, 2, hi);
      }
      r(-4, -36, 8, 8, lo); r(-3, -34, 6, 5, col); r(-3, -34, 2, 5, hi); r(-3, -32, 2, 1, core); r(1, -32, 2, 1, core); r(-1, -30, 2, 1, deep);
      r(-5, -37, 10, 2, col); r(-5, -37, 5, 1, hi); r(-3, -39, 6, 2, col); r(-1, -41, 2, 2, '#d8b058');   // 盔
      r(-7, -39, 2, 3, hi); r(-8, -41, 1, 3, hi); r(5, -39, 2, 3, col); r(7, -41, 1, 3, col); r(0, -45, 1, 4, red); r(1, -46, 2, 4, '#c04a38');   // 鳳翅、盔纓
      if (opts.halberd) { r(11, -46, 2, 43, '#4a2f1c'); r(11, -46, 1, 43, '#7a5434'); r(11, -53, 2, 7, '#d8e4ec'); r(11, -54, 1, 1, '#ffffff'); r(13, -49, 3, 5, '#a8b8c4'); r(15, -50, 1, 7, '#e4eef4'); r(10, -45, 4, 2, red); }
    },

    // 偃師掛圖卷軸（含齒輪／傀儡線稿與朱印）
    blueprint(g, x, y, w, h, kind = 0) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
      // 卷軸投影
      g.fillStyle = 'rgba(6,4,4,0.42)'; g.fillRect(x + 2, y + 2, w, h);
      // 上下木軸桿與銅軸頭
      g.fillStyle = '#3a2214'; g.fillRect(x - 2, y - 1, w + 4, 2); g.fillRect(x - 2, y + h - 1, w + 4, 2);
      g.fillStyle = '#d4a84e'; g.fillRect(x - 3, y - 1, 1, 2); g.fillRect(x + w + 2, y - 1, 1, 2);
      g.fillRect(x - 3, y + h - 1, 1, 2); g.fillRect(x + w + 2, y + h - 1, 1, 2);
      // 宣紙／羊皮紙底
      g.fillStyle = '#d8c498'; g.fillRect(x, y + 1, w, h - 2);
      g.fillStyle = '#e8d8b0'; g.fillRect(x + 1, y + 2, w - 3, h - 5);
      g.fillStyle = '#b49c70'; g.fillRect(x + w - 2, y + 1, 2, h - 2); g.fillRect(x, y + h - 3, w, 2);
      // 圖紙線稿（六種不重複機關圖樣）
      const ink = '#5a442a';
      g.fillStyle = ink;
      const cx = x + (w >> 1), cy = y + (h >> 1);
      const k = kind % 6;
      if (k === 0) {
        // 嚙合雙齒輪圖
        for (let a = 0; a < Math.PI * 2; a += 0.35) {
          g.fillRect(Math.round(cx - 4 + Math.cos(a) * 5), Math.round(cy + Math.sin(a) * 5), 1, 1);
          g.fillRect(Math.round(cx + 5 + Math.cos(a) * 3), Math.round(cy - 3 + Math.sin(a) * 3), 1, 1);
        }
        g.fillRect(x + 3, y + 4, w - 8, 1); g.fillRect(x + 3, y + h - 5, w - 10, 1);
      } else if (k === 1) {
        // 機關銅人圖
        g.fillRect(cx - 2, y + 4, 4, 3);
        g.fillRect(cx - 4, y + 8, 8, 6);
        g.fillRect(cx - 3, y + 14, 2, 4); g.fillRect(cx + 1, y + 14, 2, 4);
        g.fillRect(x + 3, y + 6, 4, 1); g.fillRect(x + w - 7, y + 10, 4, 1);
      } else if (k === 2) {
        // 機關木鳶圖
        BGX.line(g, x + 4, cy + 2, cx, y + 5, ink);
        BGX.line(g, cx, y + 5, x + w - 5, cy + 2, ink);
        g.fillRect(x + 4, y + h - 6, w - 8, 1);
        g.fillRect(cx - 1, y + 6, 2, 8);
      } else if (k === 3) {
        // 水車結構圖
        for (let a = 0; a < Math.PI * 2; a += 0.3) g.fillRect(Math.round(cx + Math.cos(a) * 6), Math.round(cy + Math.sin(a) * 6), 1, 1);
        g.fillRect(cx - 6, cy, 13, 1); g.fillRect(cx, cy - 6, 1, 13);
        g.fillRect(x + 3, y + h - 4, w - 7, 1);
      } else if (k === 4) {
        // 天樞核心陣圖
        for (let a = 0; a < Math.PI * 2; a += 0.25) {
          g.fillRect(Math.round(cx + Math.cos(a) * 7), Math.round(cy + Math.sin(a) * 3), 1, 1);
          g.fillRect(Math.round(cx + Math.cos(a) * 3), Math.round(cy + Math.sin(a) * 7), 1, 1);
        }
        g.fillRect(cx - 1, cy - 1, 2, 2);
      } else {
        // 連弩與發條圖
        g.fillRect(x + 4, cy, w - 9, 1);
        BGX.line(g, cx - 2, cy - 5, cx + 4, cy, ink);
        BGX.line(g, cx - 2, cy + 5, cx + 4, cy, ink);
        g.fillRect(x + 4, y + 4, 7, 1); g.fillRect(x + 4, y + h - 5, 10, 1);
      }
      // 朱紅落款印
      g.fillStyle = '#b83226'; g.fillRect(x + w - 5, y + h - 6, 2, 2);
    },

    // 純像素橢圓環（零抗鋸齒糊邊，適合星環、天樞環、渾天儀）
    pxRing(g, cx, cy, rx, ry, rot, col) {
      const cosR = Math.cos(rot), sinR = Math.sin(rot);
      const steps = Math.max(48, Math.round(Math.max(rx, ry) * 7));
      g.fillStyle = col;
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const ex = Math.cos(a) * rx, ey = Math.sin(a) * ry;
        const px = Math.round(cx + ex * cosR - ey * sinR);
        const py = Math.round(cy + ex * sinR + ey * cosR);
        g.fillRect(px, py, 1, 1);
      }
    },

    // 木頭大水車（千機水閘）：前後兩圈木輪夾著十二個水斗，輻條、鐵箍、釘子都照左上的光畫。rot 轉到哪裡，每轉十二分之一圈長得一樣；左邊被瀑布沖到的地方是濕的
    waterwheel(g, cx, cy, rad, rot = 0) {
      cx = Math.round(cx); cy = Math.round(cy); rad = Math.round(rad);
      const WOOD = ['#170e09', '#2c1a10', '#472c18', '#6a4524', '#926436', '#c69a58'], WET = ['#10191b', '#1d3032', '#305250', '#4a7a76', '#7cb6b0', '#d6f8f4'], IRON = ['#121315', '#26282b', '#42454a', '#666a72', '#959aa4', '#dce2e8'], TAU = Math.PI * 2, sa = TAU / 12, D = 6, N = P.vnoise;
      const at = (dx, dy) => { const d = Math.sqrt(dx * dx + dy * dy); if (d > rad + 9 || d < 9) return 0; const a = (((Math.atan2(dy, dx) - rot) % TAU) + TAU) % TAU, s = ((a + sa / 2) % sa) - sa / 2, u = Math.sin(s) * d, v = Math.cos(s) * d; if (d > rad + 1) return Math.abs(u) <= 5.2 && v <= rad + 7 ? 1 : 0; if (d >= rad - 6) return 2; if (d <= rad - 13 && d >= rad - 18) return 3; return Math.abs(u) <= 2.1 ? 4 : 0; };
      const n = rad + 10, px = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
      g.save(); g.globalAlpha = 0.4; for (let y = -n; y <= n + D + 3; y++) for (let x = -n; x <= n + D + 3; x++) if (at(x - D - 3, y - D - 2)) px(cx + x, cy + y, '#070504'); g.restore();
      for (let y = -n; y <= n + D; y++) for (let x = -n; x <= n + D; x++) {
        const X = cx + x, Y = cy + y, p = at(x, y), wetAt = (Math.min(1, Math.max(0, (-x - rad * 0.3) / 16)) + (y > rad * 0.6 ? 0.5 : 0)) * (y > -rad * 0.75 ? 1 : 0);
        if (!p) { for (let k = 1; k <= D; k++) { const q = at(x - k, y - k + (k >> 2)); if (q) { px(X, Y, P.pick(wetAt > 0.6 ? WET : WOOD, k === D ? 0.04 : q === 1 ? 0.3 - k * 0.03 : 0.2 - k * 0.02, X, Y)); break; } } continue; }   // 後面那一圈、水斗的深度
        const d = Math.sqrt(x * x + y * y), an = Math.atan2(y, x), l = (-x * 0.62 - y * 0.78) / d, a = (((an - rot) % TAU) + TAU) % TAU, s = ((a + sa / 2) % sa) - sa / 2, u = Math.sin(s) * d, v = Math.cos(s) * d, sl = Math.sin(an - s) * 0.62 - Math.cos(an - s) * 0.78; let t, pal = N(X * 0.3, Y * 0.3, 5) < wetAt * 0.8 ? WET : WOOD;   // sl：輻條右手那一面朝不朝光
        if (p === 1) { const e = Math.min(5.2 - Math.abs(u), rad + 7 - v); t = 0.5 + (N(u * 0.5 + 9, v * 0.2, 3) - 0.5) * 0.4; if (e < 1.1) t = 0.5 + (rad + 7 - v < 1.1 ? l : (u > 0 ? sl : -sl)) * 0.4; else if (Math.abs(u) < 3.2 && v > rad + 1.8 && v < rad + 5) { t = 0.06; if (wetAt > 0.7 && y < rad * 0.5) { px(X, Y, v > rad + 4 ? '#bff0fa' : '#3f96b8'); continue; } } if (v < rad + 2) { pal = IRON; t = 0.4 + l * 0.2; } }
        else if (p === 2 || p === 3) { const r0 = p === 2 ? rad - 6 : rad - 18, r1 = p === 2 ? rad + 1 : rad - 13, q = (d - r0) / (r1 - r0); t = 0.46 + l * 0.16 + (N(s * 20 + 7, d * 1.1, 4) - 0.5) * 0.5 + (q > 0.84 ? l * 0.34 : q < 0.18 ? -l * 0.3 : 0); if (Math.abs(Math.abs(s) - sa / 2) * d < 0.7) t = 0.06; if (p === 2 && Math.abs(u) < 3.4) { pal = IRON; t = 0.46 + l * 0.24 + (Math.abs(u) > 2.4 ? -0.24 : 0); if (Math.abs(q - 0.3) < 0.12 && Math.abs(u) < 0.8 || Math.abs(q - 0.74) < 0.12 && Math.abs(u) < 0.8) t = 0.95; } }
        else { t = 0.46 + (N(u * 0.9 + 9, v * 0.12, 6) - 0.5) * 0.5 + (Math.abs(u) > 1.1 ? (u > 0 ? sl : -sl) * 0.34 : 0.04) - (d < 18 ? 0.14 : 0); }
        px(X, Y, P.pick(pal, Math.max(0, Math.min(0.99, t)), X, Y));
      }
      P.gear(g, cx, cy, 11, '#9c7840', { teeth: 12, toothLen: 3, spokes: 0, holes: 'solid', core: '#54f0ff', shadow: false, fat: true, calm: true, depth: 3, rot });
    },
  };
  window.BG43 = P;   // v89：後來加的背景（v89bg.js）用同一套畫法

  // ---------- 2. 全面升級 BGX 基礎元件（全 66 層自動受惠）----------
  BGX.glow = function (g, cx, cy, rad, c, a = 0.12) {
    P.ditherGlow(g, cx, cy, rad, c, Math.min(0.65, a * 4.2));
  };
  BGX.stars = function (g, R, n, y1, c = '#c8d0f8') { P.stars(g, R, n, y1, c); };
  BGX.moon = function (g, x, y, rad, c = '#f6f2dc', halo = '#f8f0d0') { P.moon(g, x, y, rad, c, halo, P.mix(c, '#1c2440', 0.65)); };
  BGX.ridge = function (g, R, baseY, amp, c, step = 4, rough = 0.5) {
    P.peaks(g, R, baseY, amp, c, { sharp: 1.15 + rough * 0.4, count: Math.max(4, Math.round(7 - step * 0.4)), mist: P.shade(c, 0.25), mistH: 8, mistA: 0.22 });
  };
  BGX.ground = function (g, y, c, c2, R, n = 160) { P.ground(g, y, c, c2, R, n); };
  BGX.water = function (g, R, y0, y1, c) { P.water(g, R, y0, y1, c); };
  BGX.tree = function (g, R, x, y, h, trunk, leaf, leaf2) { P.tree(g, R, x, y, h, trunk, leaf, leaf2); };
  BGX.pine = function (g, x, y, h, c) { P.pine(g, x, y, h, c); };
  BGX.bamboo = function (g, R, x, y, h, c) { P.bamboo(g, R, x, y, h, c, 3); };
  BGX.willow = function (g, R, x, y) { P.willow(g, R, x, y); };
  BGX.rock = function (g, x, y, w, h, c) { P.rock(g, x, y, w, h, c); };
  BGX.crystal = function (g, x, y, h, w, c) { P.crystal(g, x, y, h, w, c); };
  BGX.lantern = function (g, x, y, c = '#e0422e') { P.lantern(g, x, y, c, true); };
  BGX.stoneLantern = function (g, x, y, c = '#8c8c84') { P.stoneLantern(g, x, y, c); };
  BGX.archway = function (g, x, y, w, h, c, roof, name, o) { P.archway(g, x, y, w, h, c, roof, name, o); };
  BGX.pagoda = function (g, x, y, c) { P.pagoda(g, x, y, c); };
  BGX.bridge = function (g, x, y, w, c) { P.bridge(g, x, y, w, c); };
  BGX.houses = function (g, R, baseY, c) { P.houses(g, R, baseY, c); };
  P.pillar = function (g, x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const hi = P.shade(c, 0.25), lo = P.shade(c, -0.32), deep = P.shade(c, -0.5);
    g.fillStyle = c; g.fillRect(x - (w >> 1), y - h, w, h);
    g.fillStyle = hi; g.fillRect(x - (w >> 1) + 1, y - h, Math.max(1, w >> 2), h);
    g.fillStyle = lo; g.fillRect(x + (w >> 1) - Math.max(2, w >> 2), y - h, Math.max(2, w >> 2), h);
    g.fillStyle = deep; g.fillRect(x - (w >> 1), y - h, 1, h); g.fillRect(x + (w >> 1) - 1, y - h, 1, h);
    // 柱頭柱礎雕花
    g.fillStyle = lo; g.fillRect(x - (w >> 1) - 2, y - 5, w + 4, 5);
    g.fillStyle = hi; g.fillRect(x - (w >> 1) - 2, y - 5, w + 4, 1);
    g.fillStyle = lo; g.fillRect(x - (w >> 1) - 2, y - h, w + 4, 5);
    g.fillStyle = hi; g.fillRect(x - (w >> 1) - 2, y - h + 4, w + 4, 1);
  };
  BGX.pillar = P.pillar;
  BGX.lava = function (g, R, y0, y1) {
    P.ditherGrad(g, y0, y1, ['#ffde66', '#ff8c28', '#d94214', '#9a200c']);
    g.fillStyle = '#fff2a0'; g.fillRect(0, y0, 320, 1);
    for (let i = 0; i < 48; i++) {
      const py = y0 + 2 + Math.floor(R() * Math.max(1, y1 - y0 - 3));
      const len = Math.round(4 + R() * 14);
      g.fillStyle = R() < 0.45 ? '#ffe070' : R() < 0.75 ? '#ff9830' : '#4a120a';
      g.fillRect(Math.floor(R() * 310), py, len, 1);
    }
  };
  BGX.stall = function (g, x, y, roof, cloth) {
    x = Math.round(x); y = Math.round(y);
    const rLo = P.shade(roof, -0.32), rHi = P.shade(roof, 0.22);
    const cLo = P.shade(cloth, -0.22), wHi = '#7a5234', wLo = '#342014';
    // 陰影
    g.fillStyle = 'rgba(10,6,12,0.35)'; g.fillRect(x - 24, y - 1, 48, 3);
    // 支架
    g.fillStyle = wLo; g.fillRect(x - 21, y - 31, 3, 31); g.fillRect(x + 18, y - 31, 3, 31);
    g.fillStyle = wHi; g.fillRect(x - 20, y - 31, 1, 31); g.fillRect(x + 19, y - 31, 1, 31);
    // 條紋飛簷布棚
    for (let i = 0; i < 8; i++) {
      const rw = 52 - i * 2;
      g.fillStyle = rLo; g.fillRect(x - (rw >> 1), y - 30 - i, rw, 1);
      for (let bx = x - (rw >> 1); bx < x + (rw >> 1); bx += 6) {
        g.fillStyle = ((bx - x) % 12 === 0) ? rHi : roof;
        g.fillRect(bx, y - 30 - i, Math.min(3, x + (rw >> 1) - bx), 1);
      }
    }
    // 棚下小燈籠
    P.lantern(g, x, y - 24, '#f0a838', true);
    // 櫃台與桌布
    g.fillStyle = wHi; g.fillRect(x - 23, y - 13, 46, 3);
    g.fillStyle = wLo; g.fillRect(x - 23, y - 10, 46, 1);
    g.fillStyle = cloth; g.fillRect(x - 20, y - 9, 40, 9);
    g.fillStyle = cLo;
    for (let cx = x - 18; cx < x + 18; cx += 6) g.fillRect(cx, y - 9, 2, 9);
    g.fillStyle = roof; g.fillRect(x - 20, y - 9, 40, 2);
    // 攤上貨物（瓷碗、點心、果物）
    const goods = ['#f4c848', '#e65842', '#74c664', '#f8f2e2', '#d88846'];
    for (let i = 0; i < 5; i++) {
      const gx = x - 17 + i * 8;
      g.fillStyle = '#3a2418'; g.fillRect(gx, y - 14, 6, 1);
      g.fillStyle = goods[i]; g.fillRect(gx + 1, y - 17, 4, 3);
      g.fillStyle = '#fff8e0'; g.fillRect(gx + 1, y - 17, 1, 1);
    }
  };

  // ---------- 3. 取代舊版生硬的 ArtBg.polish（改成細緻像素邊緣景深與微光）----------
  if (typeof ArtBg !== 'undefined') {
    ArtBg.polish = function (c, id) {
      if (id === 'jy5') return;   // 無影之地四面八方都是白的，沒有邊
      const g = c.getContext('2d'), W = c.width, H = c.height;
      g.save();
      // 僅在最頂端與最底端用 Bayer 4×4 細緻抖動壓暗一點點，保留明亮天空的通透感
      g.fillStyle = '#080814';
      for (let y = 0; y < 14; y++) {
        const d = (1 - y / 14) * 5.5;
        const row = BAYER4[y & 3];
        g.globalAlpha = 0.22;
        for (let x = 0; x < W; x++) if (d > row[x & 3]) g.fillRect(x, y, 1, 1);
      }
      for (let y = H - 14; y < H; y++) {
        const d = ((y - (H - 14)) / 14) * 6.5;
        const row = BAYER4[y & 3];
        g.globalAlpha = 0.26;
        for (let x = 0; x < W; x++) if (d > row[x & 3]) g.fillRect(x, y, 1, 1);
      }
      // 四角極輕微抖動暗角（不再出現整條垂直黑帶！）
      g.globalAlpha = 0.22;
      for (let y = 0; y < H; y++) {
        const dy = Math.abs(y - H / 2) / (H / 2);
        const row = BAYER4[y & 3];
        for (let x = 0; x < 26; x++) {
          const d = (1 - x / 26) * (0.35 + dy * 0.65) * 6;
          if (d > row[x & 3]) g.fillRect(x, y, 1, 1);
          if (d > row[(W - 1 - x) & 3]) g.fillRect(W - 1 - x, y, 1, 1);
        }
      }
      g.restore();
    };
  }

  // 桃溪河畔的石拱橋：從對岸 (204, 111) 斜斜跨過溪面，到近岸 (254, 154)，左邊看得到橋側的石牆和拱洞
  const riverBridge = (g, sn) => {
    const N = P.vnoise, H = P.hash, mx = (t) => 204 + t * 50, hw = (t) => 5 + t * 12, base = (t) => 111 + t * 43, deck = (t) => base(t) - Math.sin(t * Math.PI) * 11, px = (x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
    const wall = P.rampOf('#5c5852'), top = P.rampOf('#746f6c'), rail = P.rampOf('#86817c'), inv = (y) => { let a = 0, b = 1; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (deck(m) < y) a = m; else b = m; } return a; };
    wall[0] = '#3a322e'; wall[1] = '#4a433e'; top[0] = '#463c38'; top[1] = '#5e5650'; rail[0] = '#564c46'; rail[1] = '#6c625a';   // 暗的石頭偏暖，跟水的顏色分開（LIVE.river 用顏色認水面，橋上才不會出現水光）
    // 橋在水裡的影子
    for (let x = 192; x < 240; x++) { const t = Math.max(0, Math.min(1, (x - 199) / 38)), y0 = base(t) + 2; for (let k = 0; k < 11; k++) { const y = Math.round(y0 + k); if (y > 149 || H(x >> 2, y, 4) < k / 13) continue; g.globalAlpha = 0.5 * (1 - k / 13); px(x + Math.sin(y * 1.3) * 1.2, y, '#0a1426'); } } g.globalAlpha = 1;
    // 橋側：石牆、拱洞
    for (let x = 197; x <= 238; x++) {
      const t = Math.max(0, Math.min(1, (x - 199) / 38)), y0 = Math.round(deck(t)) - 1, y1 = base(t) + 2 + t * 3, u = (t - 0.16) / 0.68, open = u > 0 && u < 1 ? Math.sin(u * Math.PI) * 9 : 0;
      for (let y = y0; y < y1; y++) { const q = y1 - y, row = Math.floor((y - y0) / 3), b = Math.floor((x + (row & 1) * 3) / 6); if (q < open - 1.6) { px(x, y, q < open - 5 ? '#101c30' : '#1a2234'); continue; } let l = 0.5 + (H(b, row, 6) - 0.5) * 0.36 + (N(x * 0.3, y * 0.4, 5) - 0.5) * 0.3 - (y - y0) * 0.02; if (q < open + 1.4) l = 0.78 + (H(Math.floor(u * 9), 3, 6) - 0.5) * 0.3; else if ((y - y0) % 3 === 2 || (x + (row & 1) * 3) % 6 === 0) l = 0.12; if (y > y1 - 2) l -= 0.3; px(x, y, P.pick(wall, l, x, y)); }
    }
    // 橋面：一級一級的石階，越近越寬
    for (let y = 110; y <= 155; y++) {
      const t = inv(y), s = Math.pow(t, 0.86) * 17, n = Math.floor(s), f = s - n, a = Math.round(mx(t) - hw(t)), b = Math.round(mx(t) + hw(t));
      for (let x = a; x <= b; x++) { const v = (x - a) / (b - a), sl = Math.floor(v * 3 + (n & 1) * 0.5); let l = 0.6 + (H(sl, n, 8) - 0.5) * 0.22 + (N(x * 0.24, y * 0.5, 9) - 0.5) * 0.34 - (v - 0.5) * 0.2; if (f < 0.24) l = 0.14; else if (f > 0.74) l += 0.2; if (v < 0.06 || v > 0.94) l -= 0.24; let c = P.pick(top, l, x, y); if (sn && f > 0.3 && N(x * 0.13, y * 0.2 + n, 11) + Math.abs(v - 0.5) * 0.7 > 0.56) c = P.pick(sn, 0.6 + N(x * 0.2, y * 0.4, 3) * 0.4, x, y); px(x, y, c); }
    }
    // 兩邊的石欄：右邊先畫
    for (const s of [1, -1]) {
      const ex = (t) => mx(t) + s * hw(t), rh = (t) => 4.4 + t * 5.6;
      for (let i = 0; i <= 150; i++) { const t = i / 150, x = ex(t), y = deck(t), h = rh(t); for (let k = 1; k < h - 1; k++) { const pan = ((t * 6) % 1); px(x, y - k, k < 2 || k > h - 3 || pan < 0.16 || pan > 0.84 ? rail[1] : pan > 0.4 && pan < 0.6 ? rail[2] : k & 1 ? '#33292c' : rail[0]); } px(x, y - h, rail[4]); px(x, y - h + 1, rail[2]); if (sn) { px(x, y - h - 1, sn[4]); if (t > 0.5) px(x, y - h, sn[3]); } }
      for (let i = 0; i <= 6; i++) { const t = i / 6, x = Math.round(ex(t)), y = Math.round(deck(t)), h = Math.round(rh(t) + 2.4), w = t > 0.6 ? 4 : t > 0.3 ? 3 : 2; for (let k = -1; k < h; k++) for (let q = 0; q < w; q++) px(x - (w >> 1) + q, y - k, rail[Math.max(0, 4 - Math.round(q * 3 / (w - 1 || 1)))]); g.fillStyle = rail[5]; g.fillRect(x - (w >> 1), y - h, w, 1); if (w > 2) { g.fillStyle = rail[3]; g.fillRect(x - (w >> 1) + 1, y - h - 2, w - 2, 2); px(x - (w >> 1) + 1, y - h - 2, rail[5]); } if (sn) { g.fillStyle = sn[4]; g.fillRect(x - (w >> 1), y - h - (w > 2 ? 3 : 1), w, w > 2 ? 2 : 1); } }
    }
    // 橋頭的燈：遠處一對小的、近岸一對大的，光照在石頭和水面上
    P.lantern(g, 198, 105, '#e86a38', true); P.lantern(g, 211, 105, '#e86a38', true); P.lantern(g, 236, 141, '#eb4c2e', true); P.lantern(g, 273, 141, '#eb4c2e', true);
    P.lampLight(g, 204, 109, 24, { c: '#ffa648', k: 0.6 }); P.lampLight(g, 236, 147, 38, { c: '#ffa648', k: 0.6, sq: 1.3 }); P.lampLight(g, 273, 147, 38, { c: '#ffa648', k: 0.6, sq: 1.3 });
    for (const [x, y] of [[199, 115], [230, 150]]) for (let k = 0; k < 6; k++) { g.globalAlpha = 0.6 - k * 0.08; g.fillStyle = '#ffb060'; g.fillRect(x - 1 + Math.round(Math.sin(k * 2)), y + k * 2, 3 - (k & 1), 1); } g.globalAlpha = 1;
  };
  // 冬天的溪面：兩邊往中間結冰，中間還有一道沒凍住的水，冰上積著雪
  const riverIce = (g, sn) => {
    const N = P.vnoise, H = P.hash, ic = ['#3c5878', '#5c7c9c', '#84a4be', '#b0c8da', '#dcebf4', '#ffffff'];
    for (let x = 0; x < 320; x++) {
      const a = Math.min(118.5 + Math.abs(x - 121) * 0.3, 115 + N(x * 0.05, 2, 3) * 6 + N(x * 0.24, 4, 5) * 2 - 8 * Math.exp(-(((x - 181) / 10) ** 2))), b = 144 - N(x * 0.045, 8, 4) * 9 - N(x * 0.2, 6, 5) * 2 + 9 * Math.exp(-(((x - 101) / 10) ** 2));   // x 101、121、181 附近留著水：LIVE.river 要在那裡認水的顏色
      for (let y = 112; y < 152; y++) { if (y > a && y < b) continue; const e = y <= a ? a - y : y - b, cr = Math.abs(N(x * 0.05, y * 0.13, 21) - 0.5); let t = 0.5 + (N(x * 0.06, y * 0.2, 9) - 0.5) * 0.5, c; if (e < 1) c = ic[5]; else { if (cr < 0.012) t = 0.08; c = P.pick(ic, t, x, y); if (N(x * 0.03, y * 0.12, 14) > 0.52) c = P.pick(sn, 0.62 + (N(x * 0.1, y * 0.3, 3) - 0.5) * 0.7, x, y); } g.fillStyle = c; g.fillRect(x, y, 1, 1); if (e < 1 && y >= b) { g.fillStyle = '#0c1a30'; g.fillRect(x, y - 1, 1, 1); } }
    }
    for (let i = 0; i < 9; i++) { const x = 66 + i * 28 + H(i, 1, 5) * 12, y = 123 + H(i, 2, 5) * 11, w = 3 + H(i, 3, 5) * 5; for (let j = 0; j < 2; j++) { g.fillStyle = j ? '#5c7c9c' : '#dcebf4'; g.fillRect(Math.round(x + j), Math.round(y + j), Math.round(w), 1); } }   // 漂在中間的碎冰
  };

  // ---------- 3b. 四個入口（後山石場、熔岩深淵、劍冢山道、林間小徑）用到的小畫法（v235 重畫；石稜、遠山、松樹這些共用的在 art-09 的 v235kit） ----------
  const dot1 = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  // 一格一格照 fn(x, y) 給的亮度（0～1，null 不畫）上色，網點抖動；同一列連著的同色一次畫完
  const tonePaint = (g, x0, y0, x1, y1, pal, fn) => {
    x0 = Math.max(0, Math.round(x0)); y0 = Math.max(0, Math.round(y0)); x1 = Math.min(320, Math.round(x1)); y1 = Math.min(180, Math.round(y1));
    for (let y = y0; y < y1; y++) { let a = x0, p = null; for (let x = x0; x <= x1; x++) { let c = null; if (x < x1) { const v = fn(x, y); c = v == null ? null : typeof v === 'string' ? v : P.pick(pal, v, x, y); } if (c !== p) { if (p) { g.fillStyle = p; g.fillRect(a, y, x - a, 1); } a = x; p = c; } } }
  };

  // 石場：一階一階往下鑿的石壁。頂面照到月光；正面一層一層斜斜的鑿痕，每一層方向相反；上緣一排楔孔、雨水往下流的暗漬；右邊那一側背光。o.moss 頂上長的草、o.snow 積雪的五色
  const cutRock = (g, x0, y0, w, h, pal, o = {}) => {
    const { seed = Math.round(x0 * 3 + y0), bh = 10, lip = 3, side = Math.min(8, Math.round(w * 0.14)), moss = '#4e5a48', dim = 0, hole = true, snow } = o, H = P.hash, N = P.vnoise, cut = Math.round(w * (0.3 + H(1, 1, seed) * 0.4));
    const chip = (i) => Math.floor(N(i * 0.16, 3, seed) * 2.4) + (H(i >> 2, 5, seed) > 0.92 ? 2 : 0);
    tonePaint(g, x0, y0, x0 + w, y0 + h, pal, (x, y) => {
      const i = x - x0, j = y - y0 - chip(i); if (j < 0) return null;
      const far = i >= w - side; let t;
      if (j < lip) t = (j === 0 ? 0.96 : 0.82) - (far ? 0.14 : 0) + (N(x * 0.2, y * 0.5, seed) - 0.5) * 0.26;
      else {
        const k = j - lip + Math.round((N(x * 0.05, 7, seed) - 0.5) * 2), row = Math.floor(k / bh), fy = ((k % bh) + bh) % bh, dir = row & 1 ? 1 : -1, wear = N(x * 0.08, y * 0.11, seed + 5);
        t = 0.52 + (N(x * 0.035, row * 0.9, seed + 3) - 0.5) * 0.34 + (N(x * 0.12, y * 0.14, seed + 4) - 0.5) * 0.2 - k / h * 0.18 + (0.5 - i / w) * 0.12;
        const a = ((far ? y * 2 + x * dir : x + dir * y + (H(row, 1, seed) * 5 | 0)) % 4 + 4) % 4; if (wear > 0.3) { if (a === 0) t -= 0.15; else if (a === 1) t += 0.08; }   // 斜的鑿痕，風化的地方磨平了
        if (fy === 0) t += 0.16; else if (fy === 1) t -= 0.16;   // 每一層中間凸出來一線
        if (snow && fy === 0 && k > 2 && N(x * 0.11, row, seed + 9) > 0.5) return snow[far ? 1 : N(x * 0.4, row, seed) > 0.4 ? 3 : 2];   // 凸出來的那一線也積得住雪
        if (i === cut) t -= 0.2; else if (i === cut + 1) t += 0.14; else if (i > cut) t -= 0.05;   // 上一塊石料鑿下來留的直邊
        if (k < 2) t -= 0.22; const wet = N(x * 0.24, 11, seed); if (wet > 0.66 && k < h * (wet - 0.3) * 1.3) t -= 0.13;   // 雨水漬
        if (hole && k > 2 && k < 7 && i % 8 === 3 && H(i, 2, seed) > 0.3) t -= 0.34; else if (hole && k > 2 && k < 7 && i % 8 === 4 && H(i - 1, 2, seed) > 0.3) t += 0.14;
        if (far) t = t * 0.5 + 0.0; else if (i === w - side - 1) t += 0.16; if (i === 0) t += 0.18;
      }
      return t - dim + (H(x, y, seed + 6) - 0.5) * 0.05;
    });
    if (snow) snowRidge(g, x0, x0 + w, (x) => y0 + chip(x - x0), snow, { seed, th: lip + 1.4, dark: x0 + w - side });
    else if (moss) for (let i = 0; i < w; i++) { const m = N(i * 0.14, 9, seed); if (m < 0.44) continue; const y = y0 + chip(i), n = 1 + Math.round((m - 0.44) * 9 * H(i, 8, seed)); dot1(g, x0 + i, y - 1, P.shade(moss, 0.2)); for (let k = 0; k < n; k++) dot1(g, x0 + i, y + k, P.shade(moss, -0.08 - k * 0.08)); if (H(i, 9, seed) > 0.7) { dot1(g, x0 + i, y - 2, moss); dot1(g, x0 + i + (H(i, 10, seed) > 0.5 ? 1 : -1), y - 3, moss); } }
  };
  // 一塊鑿得方方正正的石料：頂面亮、正面有鑿痕、右側暗；(x, y) 是左上角，snow 給五色頂上就積雪
  const cutBlock = (g, x, y, w, h, pal, seed = 1, snow) => {
    const d = Math.max(2, Math.round(h * 0.28)), sd = Math.max(2, Math.round(w * 0.16));
    g.fillStyle = 'rgba(8,6,16,0.4)'; g.fillRect(x + 2, y + h, w + 3, 1); g.fillRect(x + 4, y + h + 1, w + 2, 1);
    tonePaint(g, x, y, x + w, y + h, pal, (a, b) => {
      const i = a - x, j = b - y, sl = Math.round((d - Math.min(j, d)) * 0.7); if (i < sl || (j < d && i > w - 1 - Math.round((d - j) * 0.1))) return null;
      if (j < d) return 0.86 - (i / w) * 0.12 + (P.vnoise(a * 0.3, b * 0.6, seed) - 0.5) * 0.22;
      let t = 0.52 + (P.vnoise(a * 0.16, b * 0.2, seed) - 0.5) * 0.34 - (j - d) / h * 0.12; const q = ((a + b * 2 + seed) % 5 + 5) % 5; if (q === 0) t -= 0.12;
      if (j === d) t += 0.24; else if (j === h - 1) t -= 0.18; if (i >= w - sd) t = t * 0.44; else if (i === 0) t += 0.12;
      return t;
    });
    if (snow) snowRidge(g, x + 1, x + w, () => y, snow, { seed, up: 1.4, th: d * 0.9, dark: x + w - sd });
  };
  // 木樑、木柱：從一點到另一點，左上亮、右下暗，帶木紋
  const timber = (g, x0, y0, x1, y1, w, c = '#6a4a2c') => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), up = Math.abs(y1 - y0) >= Math.abs(x1 - x0), pal = [P.shade(c, -0.5), P.shade(c, -0.24), c, P.shade(c, 0.2), P.shade(c, 0.42)];
    for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); for (let k = 0; k < w; k++) { const v = w < 2 ? 2 : k === 0 ? 4 : k === w - 1 ? 0 : 2 + (P.hash(i >> 2, k, 7) > 0.6 ? 1 : P.hash(i >> 2, k, 8) > 0.7 ? -1 : 0); dot1(g, up ? x + k : x, up ? y : y + k, pal[v]); } }
  };

  // 幾顆橢圓球疊成的石雕：每一格看最前面那一顆，照左上來的光算明暗；list 是 [cx, cy, rx, ry, 前後, 厚, 加亮]
  const stoneFig = (g, x0, y0, list, pal, seed = 1) => {
    const hit = (x, y) => { let z = -99, v = null; for (const [cx, cy, rx, ry, q, rz, up = 0] of list) { const a = (x - cx) / rx, b = (y - cy) / ry, d = 1 - a * a - b * b; if (d <= 0) continue; const s = Math.sqrt(d), zz = q + rz * s; if (zz > z) { z = zz; const nx = a / rx * 3, ny = b / ry * 3, nz = s / rz * 3, L = Math.hypot(nx, ny, nz) || 1; v = (-nx * 0.52 - ny * 0.62 + nz * 0.58) / L + up; } } return v == null ? null : { v, z }; };
    let bx = 0, by = 0; for (const e of list) { bx = Math.max(bx, e[0] + e[2]); by = Math.max(by, e[1] + e[3]); }
    tonePaint(g, x0 - 2, y0 - 2, x0 + bx + 2, y0 + by + 2, pal, (x, y) => {
      const a = x - x0, b = y - y0, h = hit(a, b); if (!h) return null;
      const r = hit(a + 1, b), d = hit(a, b + 1), l = hit(a - 1, b); let t = 0.34 + h.v * 0.52 + (P.hash(x, y, seed) - 0.5) * 0.08;
      if (!r || !d) t -= 0.24; else if (r.z - h.z > 1.6 || d.z - h.z > 1.6) t -= 0.18; if (!l) t += 0.1; return t;
    });
  };
  // 石場的地面：踩硬的石粉地，一片亮一片暗，兩道車轍從礦坑口拉出來，到處是鑿下來的碎石片；snow 給五色就是冬天積雪的樣子
  const quarryFloor = (g, y0, pal, snow) => {
    const N = P.vnoise, H = P.hash, rut = (x, y) => { const s = (y - y0) / (180 - y0), c = 278 - s * 190 + Math.sin(s * 3) * 14, w = 5 + s * 20; return Math.min(Math.abs(x - c + w), Math.abs(x - c - w)) - (0.7 + s * 1.6); };
    if (snow) { quarrySnow(g, y0, pal, snow, rut); return; }
    tonePaint(g, 0, y0, 320, 180, pal, (x, y) => {
      const s = (y - y0) / (180 - y0), e = Math.round((N(x * 0.09, 1, 5) - 0.5) * 3); if (y < y0 + e + 1) return null;
      let t = 0.44 + (N(x * 0.022, y * 0.09, 3) - 0.5) * 0.42 + (N(x * 0.1, y * 0.34, 4) - 0.5) * 0.2 + (H(x, y, 5) - 0.5) * 0.09 - Math.max(0, 5 - (y - y0)) * 0.05;
      const r = rut(x, y); if (r < 0) t -= 0.17; else if (r < 1.2) t += 0.1;
      if (Math.abs(N(x * 0.05 + y * 0.02, y * 0.13, 9) - 0.5) < 0.012 && s > 0.2) t -= 0.2; return t;
    });
    for (let i = 0; i < 90; i++) { const s = Math.pow(H(i, 1, 3), 0.8), x = Math.round(H(i, 2, 3) * 318), y = Math.round(y0 + 4 + s * 44), w = 1 + Math.round(s * 2.6 * H(i, 3, 3)); g.fillStyle = pal[0]; g.fillRect(x + 1, y + 1, w + 1, 1); g.fillStyle = pal[i % 3 ? 4 : 5]; g.fillRect(x, y, w, 1); if (w > 2) { g.fillStyle = pal[3]; g.fillRect(x + 1, y - 1, w - 1, 1); } }   // 鑿下來的碎石片
    for (let i = 0; i < 26; i++) { const x = Math.round(H(i, 5, 3) * 318), y = Math.round(y0 + 4 + H(i, 6, 3) * 42); P.bladeTuft(g, x, y, 3 + (y - y0) * 0.09, '#5a6450', { n: 4, seed: i }); }
  };
  // 刻在石壁上的「石場」：先鑿平一塊，字往裡刻再填紅漆，漆掉了一些
  const quarrySign = (g, x, y) => {
    const pal = ['#2e2738', '#4e4450', '#6e6262', '#8a7c74', '#a89a8a', '#d2c4b0'];
    tonePaint(g, x, y, x + 26, y + 34, pal, (a, b) => { const i = a - x, j = b - y; if (i === 0 || j === 0) return 0.1; if (i === 25 || j === 33) return 0.9; return 0.6 + (P.vnoise(a * 0.16, b * 0.16, 3) - 0.5) * 0.4 - (i < 3 || j < 3 ? 0.16 : 0) + ((a + b) % 7 === 0 ? -0.08 : 0); });
    Glyph201.text(g, '石場', x + 8, y + 6, '#e0d2bc', { v: 1 }); Glyph201.text(g, '石場', x + 6, y + 4, '#3a2028', { v: 1 }); Glyph201.text(g, '石場', x + 7, y + 5, '#b03c2c', { v: 1 });
  };
  // 礦坑口：木頭撐著的黑洞，裡面還看得到第二座撐架，上緣釘的板子鬆掉一塊；(x, y0) 左上、y1 地面
  const quarryMouth = (g, x, y0, y1) => {
    const w = 36, pal = ['#07060e', '#100c1a', '#1c1628', '#2c2438', '#40344a', '#5a4a5c'];
    tonePaint(g, x - 3, y0 - 5, x + w + 3, y1 + 1, pal, (a, b) => { const e = (P.vnoise(a * 0.3, b * 0.3, 7) - 0.5) * 4, i = a - x - w / 2; if (Math.abs(i) > w / 2 + e || b < y0 + e - 1 + Math.max(0, Math.abs(i) - 12) * 0.4) return null; const d = Math.hypot(i * 1.1, b - y0 - 20); return 0.56 - d * 0.02 * (b < y0 + 8 ? 2 : 1) - (d < 11 ? 0.5 : 0) + (b > y1 - 4 ? 0.2 : 0); });
    timber(g, x + 12, y0 + 9, x + 12, y1 - 3, 2, '#3a2c34'); timber(g, x + 24, y0 + 9, x + 24, y1 - 3, 2, '#3a2c34'); timber(g, x + 10, y0 + 8, x + 27, y0 + 8, 2, '#3a2c34');
    for (const s of [0, 1]) { const X = x + 2 + s * (w - 8); timber(g, X, y0 + 1, X + (s ? 1 : -1), y1, 5, '#6e4e34'); g.fillStyle = '#b89a68'; g.fillRect(X, y0 + 7, 5, 1); g.fillRect(X, y0 + 9, 5, 1); }
    timber(g, x - 5, y0 - 1, x + w + 3, y0 - 2, 5, '#7a5638'); timber(g, x + 6, y0 + 9, x + 13, y0 + 3, 2, '#5a402c'); timber(g, x + w - 8, y0 + 9, x + w - 14, y0 + 3, 2, '#5a402c');
    timber(g, x + 5, y0 + 13, x + w - 6, y0 + 20, 3, '#7a5c40'); dot1(g, x + 5, y0 + 14, '#d8d0c0'); dot1(g, x + w - 8, y0 + 20, '#d8d0c0');   // 一塊釘歪的板子：這裡早就沒人來了
  };
  // 腳手架：三根立柱、三層橫木和踏板，左邊那一層塌下來，靠著一把梯子
  const quarryScaffold = (g) => {
    const y1 = 133;
    for (const [x, t] of [[42, 70], [70, 66], [98, 74]]) timber(g, x, t, x, y1, 3, '#6a4a30');
    for (const [a, b, y, z] of [[36, 106, 80, 79], [36, 106, 97, 98], [36, 106, 114, 113]]) timber(g, a, y, b, z, 2, '#7a5838');
    timber(g, 45, 96, 69, 82, 1, '#5a3e28'); timber(g, 73, 112, 97, 99, 1, '#5a3e28');
    for (let k = 0; k < 6; k++) { const x = 74 + k * 5; if (k !== 3) { g.fillStyle = '#9a7850'; g.fillRect(x, 77, 4, 1); g.fillStyle = '#4a3222'; g.fillRect(x, 78, 4, 1); } }
    timber(g, 40, 95, 62, 104, 2, '#86643e'); timber(g, 44, 113, 68, 111, 2, '#86643e');   // 塌下來的踏板
    g.fillStyle = '#c8aa74'; for (const x of [42, 70, 98]) for (const y of [80, 97, 114]) { g.fillRect(x - 1, y - 1, 5, 1); g.fillRect(x, y + 2, 4, 1); dot1(g, x + 3, y + 3, '#8a7048'); }
    timber(g, 82, 76, 78, y1 + 1, 1, '#a07c4e'); timber(g, 90, 76, 88, y1 + 1, 1, '#a07c4e'); for (let y = 80, k = 0; y < 130; y += 5, k++) if (k !== 5) { const u = (y - 76) / 58, a = Math.round(82 - 4 * u); g.fillStyle = '#b8925c'; g.fillRect(a + 1, y, Math.round(90 - 2 * u) - a - 1, 1); g.fillStyle = '#4a3222'; g.fillRect(a + 1, y + 1, Math.round(90 - 2 * u) - a - 1, 1); }
  };
  // 木絞車：底座、桅杆、斜臂、滑輪、繩子和繞繩的轉軸，吊著一塊用繩網捆好的石料；(cx, cy) 是桅杆腳
  const quarryCrane = (g, cx, cy, pal) => {
    const rope = '#d4c094', dk = '#8a7448';
    BGX.line(g, cx, cy - 78, cx - 42, cy - 2, dk, 1); BGX.line(g, cx + 1, cy - 78, cx + 34, cy - 2, dk, 1);   // 兩邊拉住桅杆的繩子
    timber(g, cx - 16, cy - 4, cx + 20, cy - 4, 5, '#5a3e28'); timber(g, cx - 12, cy - 6, cx - 1, cy - 28, 3, '#5a3e28'); timber(g, cx + 16, cy - 6, cx + 5, cy - 28, 3, '#4e3624');
    timber(g, cx - 1, cy - 82, cx - 1, cy - 4, 6, '#74502f'); timber(g, cx + 4, cy - 46, cx + 34, cy - 74, 3, '#5e4028'); timber(g, cx - 10, cy - 68, cx + 50, cy - 82, 4, '#7c5634');
    g.fillStyle = '#c8aa74'; for (const k of [70, 68, 66, 48, 46, 30, 28]) g.fillRect(cx - 2, cy - k, 8, 1);
    // 繞繩的轉軸：兩頭是十字的把手
    timber(g, cx - 14, cy - 20, cx + 18, cy - 20, 5, '#8a6440'); g.fillStyle = rope; for (let x = cx - 6; x < cx + 11; x += 2) g.fillRect(x, cy - 21, 1, 6);
    for (const x of [cx - 15, cx + 18]) { timber(g, x, cy - 28, x, cy - 8, 2, '#6a4a30'); timber(g, x - 4, cy - 19, x + 5, cy - 19, 2, '#6a4a30'); }
    BGX.line(g, cx + 2, cy - 20, cx + 3, cy - 70, rope, 1); BGX.line(g, cx + 3, cy - 72, cx + 45, cy - 80, rope, 1);
    BGX.disc(g, cx + 46, cy - 78, 3, '#3a2a20'); BGX.disc(g, cx + 46, cy - 78, 2, '#a08050'); dot1(g, cx + 46, cy - 78, '#2a1c18');
    g.fillStyle = rope; g.fillRect(cx + 48, cy - 77, 1, 28); BGX.line(g, cx + 48, cy - 50, cx + 38, cy - 43, rope, 1); BGX.line(g, cx + 48, cy - 50, cx + 58, cy - 43, rope, 1);
    cutBlock(g, cx + 37, cy - 44, 23, 15, pal, 4); g.fillStyle = rope; g.fillRect(cx + 37, cy - 36, 23, 1); g.fillRect(cx + 42, cy - 43, 1, 14); g.fillRect(cx + 53, cy - 43, 1, 14); g.fillStyle = dk; g.fillRect(cx + 37, cy - 35, 23, 1);
  };
  // 還沒刻完的石獅子：頭和前腳出來了，背後還是一整塊方石；旁邊放著鑿子和槌子
  const quarryLion = (g, x, y, snow) => {
    const p2 = ['#2a2338', '#463c4e', '#665a62', '#8c7e7c', '#b6a698', '#e2d4be'];
    cutBlock(g, x - 4, y + 25, 34, 9, p2, 3, snow); cutBlock(g, x + 11, y + 1, 18, 25, p2, 6, snow);
    const curls = []; for (let k = 0; k < 11; k++) { const a = -2.2 + k * 0.4; curls.push([11 + Math.cos(a) * 6.4, 8 + Math.sin(a) * 6.6, 2.1, 2.1, 3, 2.2]); } for (let k = 0; k < 7; k++) { const a = -1.7 + k * 0.5; curls.push([11.5 + Math.cos(a) * 3.6, 8 + Math.sin(a) * 4, 1.9, 1.9, 5, 2]); }
    stoneFig(g, x, y, [[13, 17, 7, 9, 0, 4], [15, 21, 6, 5, 2, 4], [5.4, 19, 2.3, 7, 5, 2.4], [10.4, 19.5, 2.3, 6.6, 4, 2.4], [4.6, 25, 3.2, 1.8, 7, 2], [10, 25, 3.2, 1.8, 6, 2], [16, 25, 4, 1.8, 5, 2], ...curls, [8, 8, 5, 5, 6, 4], [4.4, 9.6, 3, 2.6, 8, 3], [9.4, 3.2, 1.5, 1.9, 9, 1.6]], p2, 5);
    for (const [a, b, c] of [[5, 6, '#1c1626'], [6, 6, '#1c1626'], [5, 5, '#e8dcc8'], [2, 8, '#1c1626'], [2, 11, '#1c1626'], [3, 11, '#1c1626'], [4, 11, '#1c1626'], [5, 11, '#2a2234'], [6, 10, '#2a2234']]) dot1(g, x + a, y + b, c);
    timber(g, x + 32, y + 30, x + 39, y + 28, 1, '#a07c4e'); g.fillStyle = '#8c94a4'; g.fillRect(x + 38, y + 26, 3, 5); g.fillStyle = '#c4ccd8'; g.fillRect(x + 38, y + 26, 1, 4); BGX.line(g, x - 9, y + 34, x - 5, y + 31, '#aab4c4', 1);
    if (snow) { const arc = (cx, cy, rx, ry) => (i) => y + cy - Math.sqrt(Math.max(0, 1 - ((i - x - cx) / rx) ** 2)) * ry; snowRidge(g, x + 5, x + 17, arc(11, 7, 8, 8), snow, { seed: 5, up: 1, th: 3 }); snowRidge(g, x + 1, x + 8, arc(4.4, 9, 4, 2.4), snow, { seed: 8, up: 0, th: 1 }); snowRidge(g, x + 2, x + 15, () => y + 25, snow, { seed: 9, up: 1, th: 1 }); }   // 頭頂、鼻樑、腳背上的雪
  };
  // 熔岩深淵的黑曜石尖刺：像獠牙一樣往上戳，o.dir = -1 是從洞頂往下長。左半面有玻璃一樣冷冷的光，稜線一條亮邊，右半面暗，靠近熔岩那一頭映著紅光
  const FANG_COOL = ['#070509', '#0e0a13', '#17111e', '#261e2e', '#40364c', '#8a7ea4'], FANG_HOT = ['#140607', '#260b0a', '#46150d', '#7c2a10', '#c8561a', '#ffa848'];
  const fang = (g, x, y, h, w, o = {}) => {
    const { lean = 0, seed = Math.round(x * 3 + h), dir = 1, hot = 0.6, far, hz = 0.6 } = o, H = P.hash, bend = (H(seed, 1, 3) - 0.5) * 0.16;
    for (let k = 0; k < h; k++) {
      const u = k / h, hw = Math.max(0.5, w / 2 * Math.pow(1 - u, 0.8) * (1 + 0.14 * Math.sin(u * 6 + seed))), cx = x + lean * h * Math.pow(u, 1.5) + Math.sin(u * 3.1) * bend * h, yy = Math.round(y - dir * k), rg = -0.1 + 0.26 * Math.sin(u * 4 + seed * 1.7), a = Math.round(cx - hw), b = Math.round(cx + hw);
      if (yy < 0 || yy > 179) continue;
      for (let px = Math.max(0, a); px <= Math.min(319, b); px++) {
        const v = (px - cx) / hw, left = v < rg, d = Math.abs(v - rg) * hw, arc = ((k * 0.42 + d * 1.1 + seed) % 7 + 7) % 7;
        let t = left ? 0.42 - (rg - v) * 0.12 : 0.17; if (d < 0.7) t = H(k >> 2, 2, seed) > 0.45 ? 0.8 + u * 0.12 : 0.6; else if (arc < 0.9) t += left ? 0.18 : 0.12; if (px === a && left) t += 0.1;
        const e = (dir < 0 ? 1 - u : u) + (H(px >> 1, yy >> 1, seed) - 0.5) * 0.1, warm = e < hot * (left ? 0.4 : 1);   // 靠熔岩那一頭映著紅光：背面照到得多、正面只有一點
        if (warm) t += 0.08 + (1 - e / hot) * 0.24;
        const c = P.pick(warm ? FANG_HOT : FANG_COOL, t + (H(px, yy, seed) - 0.5) * 0.06, px, yy); dot1(g, px, yy, far ? P.mix(c, far, hz) : c);
      }
    }
  };
  // 柱狀玄武岩：一根一根六角的石柱高高低低排在一起，三個面深淺不同；top(x) 是大概的高度，-1 不畫
  //   o.fire 是旁邊的熔岩 [[x, y 起, y 迄, 照多遠]…]：朝著它的那一面映得發紅；o.base 河面的高度，柱腳越往下越紅
  const basalt = (g, top, y1, pal, o = {}) => {
    const { seed = 1, cw = 9, step = 5, tone, x0 = 0, x1 = 320, fire = [], base = 0, hot = FANG_HOT } = o, H = P.hash, N = P.vnoise, T = new Int16Array(321).fill(-1), mid = {}, C = {};
    const col = (x) => Math.floor((x + (N(x * 0.05, 2, seed) - 0.5) * 9) / cw);
    for (let x = x0; x < x1; x++) { const c = col(x); (mid[c] = mid[c] || []).push(x); }
    for (const c in mid) { const q = mid[c], tp = top(q[q.length >> 1]); C[c] = { a: q[0], w: q.length, t: tp < 0 ? -1 : Math.round((tp + (H(+c, 1, seed) - 0.5) * step * 2.4) / 2) * 2, j: H(+c, 2, seed) * 14, v: (H(+c, 3, seed) - 0.5) * 0.14 }; }
    tonePaint(g, x0, 0, x1, y1, pal, (x, y) => {
      const c = C[col(x)]; if (!c || c.t < 0) return null; const u = (x - c.a + 0.5) / c.w, e = Math.min(u, 1 - u), cap = e > 0.24 ? 2 : e > 0.1 ? 1 : 0; if (y < c.t - cap) return null; if (T[x] < 0) T[x] = y;
      const d = y - c.t, face = u < 0.27 ? 0 : u < 0.68 ? 1 : 2; let t;
      if (d < cap) t = 0.72 + (d === -cap ? 0.14 : 0);   // 柱頂的六角面
      else { t = [0.5, 0.38, 0.2][face]; if (u * c.w < 1) t += 0.14; else if (Math.abs(u - 0.27) * c.w < 0.6) t += 0.12; else if (c.w - u * c.w < 1) t -= 0.18; const jt = (d + c.j) % 17; if (jt < 1) t -= 0.2; else if (jt < 2) t += 0.1; t += c.v + (N(x * 0.3, y * 0.09, seed + 4) - 0.5) * 0.24; }
      let heat = base ? Math.pow(Math.max(0, 1 - (base - y) / 26), 1.6) * (face === 1 ? 0.75 : 0.6) : 0;
      for (const [fx, a, b, r] of fire) { const dd = Math.abs(x - fx), s = fx > x ? 2 : 0; if (y > a - 6 && y < b + 4 && dd < r) heat = Math.max(heat, (1 - dd / r) * (face === s ? 0.82 : face === 1 ? 0.52 : 0.08) * Math.min(1, (y - a + 8) / 12)); }
      if (tone) t += tone(x, y); if (heat > BAYER4[y & 3][x & 3] / 16 * 0.9 + 0.06) return P.pick(hot, t + 0.1 + heat * 0.34, x, y); return t;
    });
    return T;
  };
  // 一塊一塊的多邊形（冷掉的熔岩殼、龜裂的地面）：回傳 [離最近的縫多遠, 這一塊的亂數]，越靠近人越大塊
  const plate = (x, y, seed, hz, sx, sy) => {
    const s = (y - hz) / (180 - hz), u = (x - 160) / (sx * s) + 60, v = sy / s, a0 = Math.floor(u), b0 = Math.floor(v), H = P.hash; let f1 = 9, f2 = 9, id = 0;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const pu = a0 + a + 0.1 + 0.8 * H(a0 + a, b0 + b, seed), pv = b0 + b + 0.1 + 0.8 * H(a0 + a, b0 + b, seed + 1), d = Math.hypot(u - pu, v - pv); if (d < f1) { f2 = f1; f1 = d; id = H(a0 + a, b0 + b, seed + 2); } else if (d < f2) f2 = d; }
    return [f2 - f1, id];
  };
  // 往下流的一道熔岩：照 F（Explore.q5fall）的路線，從裂口往下越來越寬
  const lavaFall = (g, F, lx) => {
    const y0 = F.y0[lx], ym = (y0 + F.y1) >> 1; P.ditherGlow(g, F.x(lx, ym) + 3, ym + 6, 20, '#ff6a20', 0.34);
    for (let y = y0; y < F.y1; y++) {
      const x = F.x(lx, y), w = F.w(lx, y), a = Math.round((P.hash(y >> 1, lx, 3) - 0.5) * 1.8), b = Math.round((P.hash(y >> 1, lx, 4) - 0.5) * 1.8);
      g.fillStyle = '#1c0606'; g.fillRect(x - 2 - Math.max(0, a), y, w + 4 + Math.max(0, a) + Math.max(0, b), 1);
      g.fillStyle = '#7c1a08'; g.fillRect(x - 1, y, w + 2, 1); g.fillStyle = '#d23c0c'; g.fillRect(x, y, w, 1);
      if (w >= 3) { g.fillStyle = '#ff8424'; g.fillRect(x + 1, y, w - 2, 1); }
      const m = x + (w >> 1) + Math.round(Math.sin(y * 0.5 + lx) * 0.6 * (w > 5 ? 1.6 : 0.6)); g.fillStyle = '#ffd658'; g.fillRect(m - (w > 4 ? 1 : 0), y, w > 6 ? 3 : w > 4 ? 2 : 1, 1); if (w > 5 && y % 3) dot1(g, m, y, '#fff4b4');
      if (w >= 4 && (y * 7 + lx) % 13 < 3) { g.fillStyle = '#3c0e07'; g.fillRect(x + ((y + lx) % 2 ? 0 : w - 2), y, 2, 1); }   // 冷掉的黑殼
    }
    const vx = F.x(lx, y0); g.fillStyle = '#120304'; g.fillRect(vx - 3, y0 - 3, 8, 3); g.fillRect(vx - 4, y0 - 1, 1, 4); g.fillRect(vx + 5, y0 - 1, 1, 4); g.fillStyle = '#ff9a34'; g.fillRect(vx - 2, y0 - 1, 6, 1); g.fillStyle = '#fff0a0'; g.fillRect(vx, y0 - 1, 2, 2); P.ditherGlow(g, vx + 1, y0, 7, '#ffb040', 0.45);
  };
  // 熔岩河：河面最上面一條亮線（art-06、art-07 靠它找河面多高），上面浮著一塊一塊冷掉的黑殼，縫裡是亮的
  const lavaRiver = (g, y0, y1, sd) => {
    const N = P.vnoise, pal = ['#4a0f08', '#8a200b', '#cc4210', '#f47a1e', '#ffb03c', '#ffe27c'], crust = ['#170809', '#28100e', '#43180f', '#6e2611', '#b04416'];
    tonePaint(g, 0, y0, 320, y1, pal, (x, y) => {
      if (y === y0) return '#fff2a0'; const v = (y - y0) / (y1 - y0), [e, id] = plate(x, y, sd + 40, y0 - 14, 74, 3.4), fl = N(x * 0.028 + 9, y * 0.12, sd);
      if (id + (fl - 0.5) * 0.9 > 0.62 && y > y0 + 1 && e > 0.09) return e < 0.16 ? '#f8a03a' : P.pick(crust, 0.2 + (e < 0.24 ? 0.4 : 0) + (N(x * 0.2, y * 0.8, sd + 2) - 0.5) * 0.5, x, y);
      return 0.84 - v * 0.5 + (N(x * 0.05, y * 0.7, sd + 1) - 0.5) * 0.56;
    });
  };
  // 熔岩河邊的石灘：岸邊被烤得發亮，地面裂成一塊一塊，有幾條縫還燒著
  const lavaShore = (g, y0, sd) => {
    const N = P.vnoise, H = P.hash, cold = ['#0e090e', '#1a1218', '#291d24', '#3b2b32', '#533e44', '#74595a'], hot = ['#2a0c0a', '#54180c', '#a83c10', '#f0781e', '#ffc458', '#fff0a8'];
    const edge = Array.from({ length: 320 }, (_, x) => y0 + Math.round((N(x * 0.05, 4, sd) - 0.5) * 3 + (N(x * 0.21, 5, sd) - 0.5) * 2)), burn = [[64, 168, 20, 4], [238, 162, 26, 4], [150, 152, 40, 3], [20, 150, 30, 3], [292, 150, 30, 3]];
    tonePaint(g, 0, y0 - 3, 320, 180, cold, (x, y) => {
      const d = y - edge[x]; if (d < 0) return null; if (d === 0) return H(x, 1, sd) > 0.2 ? '#ffb04a' : '#ff7a24'; if (d === 1) return '#8a3214'; if (d < 4) return '#160a0c';
      const [e, id] = plate(x, y, sd + 60, y0 - 34, 46, 5.2); let heat = 0; for (const [bx, by, rx, ry] of burn) heat = Math.max(heat, 1 - Math.hypot((x - bx - 9) / rx, (y - by) / ry / 1.6));
      heat += Math.max(0, 0.5 - d * 0.05) * (N(x * 0.05, 8, sd) > 0.45 ? 1 : 0.3); const w = 0.05 + 0.04 * N(x * 0.1, y * 0.2, sd);
      if (e < w) return heat > 0.02 ? P.pick(hot, 0.3 + heat * 0.9 + (0.05 - e) * 4, x, y) : 0.02; if (e < w + 0.07 && heat > 0.18) return P.pick(hot, 0.14, x, y);
      return 0.42 + (id - 0.5) * 0.36 + (e < w + 0.1 ? 0.18 : 0) + (N(x * 0.12, y * 0.3, sd + 7) - 0.5) * 0.34 + Math.max(0, 9 - d) * 0.02 - (d > 20 ? (d - 20) * 0.007 : 0) + (H(x, y, 3) - 0.5) * 0.08;
    });
  };
  // 劍冢的古劍：劍尖插在雪裡，劍身缺了口、一塊一塊的鏽，劍格和劍首積著雪。(x, y) 插進雪裡的那一點、h 露出來多長、w 劍身多寬、tilt 劍柄往旁邊歪幾格；
  //   o.haze 混進霧色、o.rust 鏽得多厲害；回傳劍首的位置（掛劍穗的地方）
  const oldBlade = (g, x, y, h, w, tilt, o = {}) => {
    const { seed = Math.round(x * 5 + y), rust = 0.5, haze, k: hk = 0, snow = '#eef4fc' } = o, N = P.vnoise, H = P.hash, mixH = (a) => (haze ? a.map((c) => P.mix(c, haze, hk)) : a);
    const steel = mixH(['#1a2234', '#32405a', '#566a88', '#8698b0', '#b8c6d6', '#eaf2fa']), rusty = mixH(['#241a22', '#40282a', '#643c30', '#8a5a42', '#b0826a', '#d8b8a0']), bronze = mixH(['#1e2426', '#3a4238', '#665f3e', '#94834e', '#c2ac6c', '#e8dca0']), wrap = mixH(['#231820', '#48262a', '#742f30']);
    const at = (k) => Math.round(x + tilt * k / h), bl = Math.round(h * 0.69), gh = Math.max(2, Math.round(w * 0.45)), gp = Math.round(h * 0.2), gw = Math.round(w * 2.5) + 2;
    g.save(); g.globalAlpha = 0.34; g.fillStyle = '#1c2a48'; for (let i = 0; i < h * 0.42; i++) g.fillRect(Math.round(x + w * 0.4 + i), Math.round(y + 1 + i * 0.12), Math.max(1, Math.round(w * 0.5)), 1); g.restore();   // 月光拉出來的影子
    for (let k = 0; k < bl; k++) {
      const yy = y - k, cx = at(k), chipL = H(k >> 1, 1, seed) > 0.93 ? 1 : 0, chipR = H(k >> 1, 2, seed) > 0.92 ? 1 : 0, a = cx - (w >> 1) + chipL, b = cx - (w >> 1) + w - chipR;
      for (let px = a; px < b; px++) {
        const u = w > 1 ? (px - cx + (w >> 1)) / (w - 1) : 0.4, r = N(px * 0.34 + seed, k * 0.13, seed) + (N(px * 0.9, k * 0.5, seed + 1) - 0.5) * 0.4; let t = u < 0.12 ? 0.92 : u < 0.46 ? 0.66 : u < 0.6 ? 0.3 : u < 0.9 ? 0.46 : 0.14; if (w < 4) t = u < 0.4 ? 0.8 : u < 0.8 ? 0.5 : 0.18;
        t += (H(px, k, seed) - 0.5) * 0.1 - (k < 3 ? 0.2 : 0); dot1(g, px, yy, P.pick(r > 1.06 - rust * 0.8 ? rusty : steel, t, px, yy));
      }
    }
    for (let k = 0; k < gh; k++) { const cx = at(bl + k), ww = gw - (k === gh - 1 ? 2 : 0); for (let i = 0; i < ww; i++) { const e = Math.min(i, ww - 1 - i); dot1(g, cx - (ww >> 1) + i, y - bl - k + (e < 1 && w > 3 ? 1 : 0), P.pick(bronze, 0.66 - i / ww * 0.4 + (k === gh - 1 ? 0.14 : 0), i, k)); } }
    const hw = Math.max(1, Math.round(w * 0.5));
    for (let k = 0; k < gp; k++) { const cx = at(bl + gh + k); for (let i = 0; i < hw; i++) dot1(g, cx - (hw >> 1) + i, y - bl - gh - k, wrap[(k % 3 === 0 ? 2 : 1) - (i === hw - 1 && hw > 1 ? 1 : 0)]); }
    const px = at(h), py = y - bl - gh - gp, pw = hw + 2; for (let k = 0; k < Math.max(2, hw); k++) for (let i = 0; i < pw; i++) dot1(g, px - (pw >> 1) + i, py - k, P.pick(bronze, 0.72 - i / pw * 0.42, i, k));
    if (snow) {
      const s = haze ? P.mix(snow, haze, hk) : snow, s2 = P.shade(s, -0.16), cx = at(bl + gh); g.fillStyle = s;
      for (let i = 0; i < gw - 2; i++) { if (Math.abs(i - gw / 2 + 1) <= hw * 0.6) continue; if (N(i * 0.4, 6, seed) > 0.24) dot1(g, cx - (gw >> 1) + 1 + i, y - bl - gh, i < gw / 2 ? s : s2); }
      g.fillStyle = s; g.fillRect(px - (pw >> 1), py - Math.max(2, hw), pw, 1); const m = w + 3; for (let k = 0; k < Math.max(2, Math.round(w * 0.6)); k++) { const q = Math.round(m * (1 - k / (w * 0.7 + 1))); g.fillStyle = k ? s : s2; g.fillRect(Math.round(x - q), y - k + 1, q * 2, 1); }   // 劍腳堆起來的雪
    }
    return [px, py];
  };
  // 劍穗：結和短短一段繩，飄的流蘇在 art-08 的 Explore.deco.j1 畫；n 多長
  const tassel = (g, x, y, n, c = '#b83a30') => { dot1(g, x, y, '#d8b45c'); g.fillStyle = c; g.fillRect(x, y + 1, 1, 2); dot1(g, x, y + 3, '#e8c878'); (Explore.j1tas = Explore.j1tas || []).push([x, y + 4, n, c]); };
  // 林間小徑的石燈籠：同一個樣子，照遠近縮放（s 1 是最近的那一盞），火窗亮著
  const pathLamp = (g, x, y, s, pal, seed = 1) => {
    const n = Math.round(28 * s), W = [[0, 6], [3, 5], [4, 4], [5, 2], [8, 3], [10, 2], [13, 3], [14, 5], [16, 4], [22, 8], [23, 7], [24, 5], [25, 3], [26, 1], [28, 0]], T = [[0, 0.3], [1, 0.72], [3, 0.44], [4, 0.8], [5, 0.54], [8, 0.36], [9, 0.8], [10, 0.54], [13, 0.3], [14, 0.5], [15, 0.84], [16, 0.56], [21, 0.24], [22, 0.34], [23, 0.66], [24, 0.8], [25, 0.86], [26, 0.7]], at = (A, v) => { let r = A[0][1]; for (const [k, q] of A) if (v >= k) r = q; return r; };
    g.fillStyle = 'rgba(4,8,16,0.4)'; g.fillRect(Math.round(x - 7 * s), y, Math.round(16 * s), Math.max(1, Math.round(2 * s)));
    P.ditherGlow(g, x, Math.round(y - 18 * s), Math.round(6 + 11 * s), '#ffce70', 0.46);
    for (let k = 0; k < n; k++) {
      const v = k / s, w = Math.round(at(W, v) * s), t = at(T, v);
      for (let i = -w; i <= w; i++) { const win = v >= 16.4 && v < 20.8 && Math.abs(i) <= 2 * s; if (win) { dot1(g, x + i, y - 1 - k, Math.abs(i) < 1.4 * s && v > 17.4 && v < 19.8 ? '#fff6d0' : '#ffcf70'); continue; } dot1(g, x + i, y - 1 - k, P.pick(pal, t - i / (w + 1) * 0.24 + (P.vnoise((x + i) * 0.5, k * 0.4, seed) - 0.5) * 0.28, x + i, y - k)); }
    }
    if (s > 0.7) for (const d of [-1, 1]) { const w = Math.round(8 * s); dot1(g, x + d * w, y - 1 - Math.round(23 * s), pal[4]); dot1(g, x + d * (w + 1), y - 2 - Math.round(23 * s), pal[4]); }
  };
  // 坐在石座上的石狐狸，脖子繫著褪色的紅布；dir -1 面向左、1 面向右
  const gateFox = (g, x, y, dir, pal) => {
    const c = PX.canvas(26, 34), q = c.getContext('2d');
    stoneFig(q, 2, 2, [[13, 17, 4.4, 6.4, 0, 3], [9.6, 14.6, 3.2, 5.4, 2, 2.6], [8, 20, 1.5, 4.6, 4, 1.6], [10.6, 20.4, 1.5, 4.2, 3, 1.6], [7.4, 24, 2, 1, 5, 1.4], [15, 22, 3.6, 2.6, 3, 2.4], [18.4, 16, 2.2, 6.4, -1, 2, 0.05], [17.4, 9.4, 1.6, 2.8, -1, 1.6, 0.1], [7.8, 7.6, 3.8, 3.2, 6, 3], [4.6, 8.8, 2.6, 1.5, 8, 1.8], [7, 3.4, 1.1, 2.8, 7, 1.2], [10.4, 3.6, 1.2, 2.8, 6, 1.2]], pal, 3);
    for (const [a, b, k] of [[6, 7, '#241a26'], [7, 7, '#241a26'], [2, 8, '#2a2030'], [3, 8, '#3a2c3a']]) dot1(q, a + 2, b + 2, k);
    for (let i = 0; i < 8; i++) { dot1(q, 8 + i, 13 + (i > 1 && i < 6 ? 1 : 0), i < 4 ? '#c8443a' : '#8a2a2a'); if (i < 5) dot1(q, 8 + i, 14 + (i > 1 ? 1 : 0), i < 3 ? '#a83430' : '#7a2428'); }
    for (let k = 0; k < 3; k++) { q.fillStyle = k === 0 ? '#c8443a' : '#9a3030'; q.fillRect(9, 15 + k, 3 - k, 1); }
    cutBlock(g, x - 11, y - 9, 22, 9, pal, 5); cutBlock(g, x - 9, y - 13, 18, 6, pal, 8);
    g.save(); try { g.translate(x, 0); g.scale(-dir, 1); g.drawImage(c, -12, y - 39); } finally { g.restore(); }
  };
  // ---------- 3.9 荒山古墓、孤峰劍冢、虎牢古關、狐仙古林共用的畫法 ----------
  // 用途：作者 2026-12-28「把整體品質統一，調整成更諧和」。同一座祕境的石頭、霧、劍都從這裡拿，幾張圖看起來才像同一個地方
  const px1 = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); }, bay = (x, y) => (BAYER4[y & 3][x & 3] + 0.5) / 16;
  // 荒山古墓的石頭：冷的紫灰色；火光照到的地方換成暖色，中間分四階、用網點接起來
  const TOMB = { stone: ['#15141d', '#24222e', '#37343f', '#4d4957', '#686474', '#8a8694'], warm: ['#24140f', '#46281b', '#6e4329', '#9a653a', '#c89152', '#f0c684'], path: ['#1b1a23', '#2c2a35', '#424049', '#5b5864', '#777383', '#989498'] };
  const lit = (g, x, y, t, w, cold, warm) => { const k = P.pick(cold, t, x, y); if (w <= 0) return px1(g, x, y, k); const q = Math.floor(Math.min(1, w) * 5 + bay(x, y)) / 5; px1(g, x, y, q > 0 ? P.mix(k, P.pick(warm, t, x, y), q) : k); };

  // 將軍陵墓的墓道：一點透視的磚券長廊，盡頭是墓門（art-08 的 FAR.g5 把石門畫在 116～204、62～135，這裡先畫一扇一樣大的）
  const tombPassage = (g, lamps) => {
    const A = 86, F = 31, S = -34, B = 44, s = S / B, warm = (x, y) => { let m = 0; for (const [lx, ly, r] of lamps) m = Math.max(m, 1 - Math.hypot(x - lx, (y - ly) * 1.06) / r); return m > 0 ? Math.pow(m, 1.25) : 0; };
    const brick = (u, v, bw, bh, seed) => { const r = Math.floor(v / bh), a = u / bw + (r & 1) * 0.5 + 40, b = Math.floor(a); return { r, b, fu: (a - b) * bw, fv: v - r * bh, q: P.hash(b, r, seed) }; };
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
      const X0 = x + 0.5 - 160, dx = Math.abs(X0), dy = y + 0.5 - 104, tw = dx / A; let k = 0.4, w = warm(x, y), pal = TOMB.stone;
      let T = tw, on = 'wall'; if (dy > 0 && dy / F > tw) { T = dy / F; on = 'floor'; } else if (dy / Math.max(tw, 1e-6) < S) { const p = dx / A, q = dy / B; T = (-2 * q * s + Math.sqrt(4 * q * q * s * s + 4 * (1 - s * s) * (p * p + q * q))) / (2 * (1 - s * s)); on = 'vault'; }
      if (T < 1) {   // 盡頭那面牆：大塊的條石，越靠近門越暗
        const o = brick(X0 + 200, y - 26, 21, 11, 3); k = 0.42 + (o.q - 0.5) * 0.2 + (P.vnoise(x * 0.12, y * 0.12, 4) - 0.5) * 0.24 - (y - 40) * 0.0012; if (o.fv < 1 || o.fu < 1) k = 0.08; else if (o.fv < 2 || o.fu < 2) k += 0.12; else if (o.fv > 9.6) k -= 0.1;
        const e = 1 - Math.min(Math.abs(dx - A), dy < S ? (1 - Math.hypot(dx / A, (dy - S) / B)) * 40 : 99) / 9; if (e > 0) k -= e * 0.22; k -= 0.05;
      } else {
        const d = 1 / T;
        if (on === 'floor') {   // 中間一條神道，兩邊是方磚
          const X = X0 / T, a = Math.abs(X), v = d * 17; let o;
          if (a < 21) { o = brick(X + 100.5, v, 21, 1, 11); k = 0.62 + (o.q - 0.5) * 0.16; pal = TOMB.path; } else if (a < 25) { o = brick(d * 100, 0.5, 15, 1, 12); o.fv = 0.5; k = 0.74; pal = TOMB.path; if (a < 21 + 1 / T || a > 25 - 1 / T) k = 0.16; } else { o = brick(X + 100.5, v, 15, 1, 13); k = 0.5 + (o.q - 0.5) * 0.24; }
          const gy = o.fv / 17 * T * T * F, gx = o.fu * (a >= 21 && a < 25 ? T * 0.4 : T); if (a < 21 || a >= 25) { if (gy < 1) k = 0.1; else if (gy < 2) k += 0.14; if (gx < 1) k = 0.14; else if (gx < 2) k += 0.08; } else if (o.fu < 1.2) k = 0.14;
          k += (P.vnoise(X * 0.16, d * 30, 5) - 0.5) * 0.34 + (P.hash(x, y, 3) - 0.5) * 0.1; const cr = Math.abs(P.vnoise(X * 0.1 + 9, d * 13, 21) - 0.5); if (cr < 0.012 * T) k -= 0.24;
          k -= Math.max(0, a - 60) * 0.012 + (T < 1.16 ? (1.16 - T) * 0.7 : 0);
        } else {
          const th = on === 'vault' ? Math.atan2(-(dy / T - S) / B, dx / T / A) / (Math.PI / 2) : 0, o = on === 'vault' ? brick(d * 100, th * 12, 9, 1, 7) : brick(d * 100, dy / T - S, 13, 8.2, 8);
          const sz = on === 'vault' ? Math.PI / 2 * 58 * T / 12 : T;
          k = 0.44 + (o.q - 0.5) * 0.26; const jy = o.fv * sz, jx = o.fu * T * T * A / 100; if (jy < 1 || jx < 0.8) k = 0.07; else if (jy < 2) k += 0.13; else if (o.fv * sz > (on === 'vault' ? 1 : 8.2) * sz - 1.2) k -= 0.08;
          k += (P.vnoise(d * 46, on === 'vault' ? th * 22 : dy / T * 0.4, 9) - 0.5) * 0.34;
          if (on === 'wall') { const Y = dy / T; if (Y < S + 7) { const c = ((d * 100) % 6) / 6, r = (Y - S) / 7; k = r < 0.16 || r > 0.86 ? 0.72 : (r > 0.3 && r < 0.42 || c < 0.2 || (r > 0.56 && r < 0.7 && c > 0.4) || (c > 0.4 && c < 0.55 && r > 0.42)) ? 0.62 : 0.2; k += (P.vnoise(d * 60, Y, 6) - 0.5) * 0.3; } else if (Y > F - 7) { k -= 0.07; if (Y < F - 6) k += 0.2; } }   // 牆頭一圈回紋、牆腳一道石座
          else for (const rd of [0.93, 0.79, 0.655, 0.53, 0.42]) { const e = d - rd; if (e > -0.022 && e < 0.022) { const v2 = brick(th * 12, 0, 1, 1, 14); k = 0.6 + (v2.q - 0.5) * 0.14 + (P.vnoise(d * 80, th * 30, 15) - 0.5) * 0.2; if (v2.fu * sz < 1) k = 0.16; if (e > 0.018) k = 0.12; else if (e < -0.017) k += 0.14; } else if (e >= 0.022 && e < 0.05) k -= 0.2; }   // 一道一道的石券
          k -= X0 > 0 ? 0 : 0.03;
        }
        k -= Math.max(0, T - 1.75) * 0.2;
      }
      k -= 0.12 * (1 - Math.min(1, w * 1.6)); lit(g, x, y, Math.max(0, Math.min(0.99, k)), w * 0.92, pal, TOMB.warm);
    }
  };
  // 石門：兩扇厚石板、銅鋪首、門框（鎖著的時候外面還有 FAR.g5 畫的鐵鍊和符）
  const tombDoor = (g) => {
    const c = ['#1a1920', '#2c2a34', '#3e3a46', '#524e5c', '#6a6676', '#8e8a9a'];
    for (let y = 70; y < 135; y++) for (let x = 126; x < 194; x++) { const i = x < 160 ? x - 126 : 193 - x, e = Math.min(i, 33 - i, y - 70, 134 - y); let k = 0.5 + (P.vnoise(x * 0.2, y * 0.12, 5) - 0.5) * 0.4 - (y - 70) * 0.002; if (e < 1) k = 0.1; else if (e < 2) k += 0.2; else if (e === 4) k = 0.12; const r = Math.hypot(i - 17, y - 100); if (r < 7) k = r < 5.4 ? 0.86 - (i - 17 + y - 100) * 0.05 : 0.1; px1(g, x, y, r < 5.4 ? P.pick(['#4a3412', '#7a5a22', '#a88034', '#d8ac54'], k - 0.2, x, y) : P.pick(c, k, x, y)); }
    P.bricks(g, 116, 62, 204, 71, '#5a5664', { bw: 22, bh: 9, seed: 4 }); for (const x of [118, 194]) P.bricks(g, x, 71, x + 8, 135, '#565262', { bw: 8, bh: 11, seed: x });
  };
  // ———— 將軍墳堂 ————
  // 兩盞綠火照出來的亮度：lamps 是 [[x, y, 半徑]…]
  const GREENLIT = ['#08181a', '#0f342c', '#1c5a44', '#389068', '#74cc94', '#d0ffdc'], glowOf = (lamps) => (x, y) => { let m = 0; for (const [a, b, r] of lamps) m = Math.max(m, 1 - Math.hypot(x - a, y - b) / r); return m > 0 ? m ** 1.3 : 0; };
  // 朱漆的牆：漆皮一片一片掉了，露出底下的條石；牆腳一圈石座
  const tombHall = (g, lamps) => {
    const RED = ['#160910', '#2a1016', '#40181e', '#5c2427', '#7c3630', '#a05444'], lm = glowOf(lamps);
    for (let y = 0; y < 143; y++) for (let x = 0; x < 320; x++) {
      const w = lm(x, y), side = Math.abs(x - 160) / 160, r = Math.floor(y / 11), a = x / 21 + (r & 1) * 0.5, b = Math.floor(a), fx = (a - b) * 21, fy = y - r * 11, q = P.hash(b, r, 3), n1 = P.vnoise(x * 0.045, y * 0.06, 14) * 0.75 + P.vnoise(x * 0.17, y * 0.17, 15) * 0.25, base = y > 116, bare = base || n1 > 0.63;
      let t, pal = TOMB.stone;
      if (base) { const e = y - 117; t = e < 1 ? 0.1 : e < 4 ? 0.74 - e * 0.06 : e < 6 ? 0.2 : 0.42 + (P.hash(Math.floor(x / 26), 2, 5) - 0.5) * 0.16; if (e >= 6 && x % 26 < 1) t = 0.1; else if (e >= 6 && x % 26 < 2) t += 0.14; if (e > 8 && e < 20) { const m = ((x % 26) - 13) / 9, k = (e - 14) / 5.4, d = Math.hypot(m, k); if (d < 1) t += Math.sin(d * 13 + Math.atan2(k, m) * 2) > 0.3 ? 0.13 : -0.13; } }
      else if (bare) { t = 0.4 + (q - 0.5) * 0.24; if (fy < 1 || fx < 1) t = 0.07; else if (fy < 2 || fx < 2) t += 0.13; if (n1 < 0.65) t = 0.12; }
      else { pal = RED; t = 0.46 + (P.vnoise(x * 0.09, y * 0.03, 16) - 0.5) * 0.36 + (n1 > 0.612 ? 0.24 : 0); const cr = Math.abs(P.vnoise(x * 0.07 + 5, y * 0.08, 18) - 0.5); if (cr < 0.012) t -= 0.26; if (fy < 1 && P.hash(x >> 2, r, 19) > 0.5) t -= 0.1; }
      t += (P.vnoise(x * 0.2, y * 0.2, 17) - 0.5) * 0.24 - side * side * 0.22 - Math.max(0, 40 - y) * 0.007 + 0.03; lit(g, x, y, Math.max(0, Math.min(0.99, t)), w * 0.8, pal, GREENLIT);
    }
  };
  // 頭上的大樑和一排斗拱，彩畫褪了色
  const tombBeam = (g) => {
    const C = ['#0c1218', '#16262c', '#234044', '#38605c', '#5c8a7c', '#94b49c'], G = ['#241708', '#4a3014', '#7a5422', '#a87c38', '#d4ac5c', '#f0d898'], W = ['#12080a', '#221012', '#381a18', '#542a20', '#744030', '#9a6048'];
    for (let y = 0; y < 27; y++) for (let x = 0; x < 320; x++) {
      const m = x % 40, d = Math.abs(m - 20), fade = P.vnoise(x * 0.1, y * 0.2, 31) - 0.5; let t = 0.3, pal = W;
      if (y < 9) { const j = x % 20; t = j < 3 ? 0.1 : 0.34 - (y < 2 ? 0.2 : 0) + (j < 5 ? 0.14 : 0); }
      else if (y < 19) { const u = (y - 14) / 5, k = Math.abs(u) + d / 13; t = 0.52 - u * 0.2; pal = k < 0.9 ? (k > 0.74 ? G : Math.hypot(d / 6, u) < 0.6 ? W : C) : m < 2 || m > 38 ? G : W; if (k < 0.9 && k > 0.74) t = 0.66; if (Math.hypot(d / 6, u) < 0.3) { pal = G; t = 0.74; } if (y === 9) t = 0.78; if (y === 18) t = 0.12; }
      else { const j = ((x + 8) % 16) - 8, a = Math.abs(j), k = y - 19; if (k < 2 ? a < 6.5 : k < 4 ? a < 4 : k < 6 ? a < 2.5 : a < 1.6) { pal = k < 2 ? C : G; t = 0.6 - k * 0.05 + (j < 0 ? 0.12 : -0.12); } else continue; }
      t += fade * 0.5 + (P.hash(x, y, 33) - 0.5) * 0.1 - Math.abs(x - 160) * 0.0006; px1(g, x, y, P.pick(pal, Math.max(0, Math.min(0.99, t)), x, y));
    }
    for (let x = 0; x < 320; x++) for (let y = 27; y < 34; y++) if (bay(x, y) < (34 - y) / 9) { g.globalAlpha = 0.5; px1(g, x, y, '#0a060a'); } g.globalAlpha = 1;
  };
  // 盤龍柱：朱漆圓柱，一條鎏金的龍繞上去，漆皮有裂
  const tombColumn = (g, cx, y0, y1, w, lm, seed) => {
    const RED = ['#1c0a10', '#3c1218', '#641c1e', '#8e2c26', '#b44a38', '#dc7c5c'], G = ['#2c1c0c', '#5c3c18', '#906428', '#c09040', '#e8c06c', '#fff0b4'], hw = w / 2;
    for (let y = y0; y < y1; y++) for (let i = -Math.ceil(hw); i < hw; i++) {
      const x = Math.round(cx) + i, u = (i + 0.5) / hw; if (Math.abs(u) > 1) continue; const L = Math.sqrt(1 - u * u); let t = 0.16 + (0.5 * L - u * 0.34) * 0.92 + (P.vnoise(x * 0.4, y * 0.05, seed) - 0.5) * 0.26, pal = RED; if (u > 0.74) t += 0.1;
      const th = Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI, ph = (y - y0) / 30 - th - seed * 0.13, f = ph - Math.floor(ph), body = Math.abs(f - 0.5) * 30, r = 3.1 + Math.sin(y * 0.09 + seed) * 0.8; if (body < r) { pal = G; t = 0.3 + (1 - body / r) * 0.34 - u * 0.24 + (((y * 0.9 + i * 0.6) % 3 + 3) % 3 < 1.1 ? -0.2 : 0.08); } else if (body < r + 1) t -= 0.24; else if (body < r + 2.4 && (y + i) % 5 === 0) { pal = G; t = 0.6; }   // 龍身、鱗、背鰭
      const e = y - y0, z = y1 - y; if (e < 5 || z < 5) { pal = G; t = (e < 5 ? e === 1 || e === 3 : z === 2 || z === 4) ? 0.2 : 0.66 - u * 0.3; }
      if (P.vnoise(x * 0.3, y * 0.12, seed + 4) > 0.8 && pal === RED) t -= 0.3; lit(g, x, y, Math.max(0, Math.min(0.99, t)), lm(x, y) * 0.7 * (cx < 160 ? (u > 0 ? 1 : 0.4) : (u < 0 ? 1 : 0.4)), pal, GREENLIT);
    }
    P.sculpt(g, cx, y1 + 7, 1, [['b', -hw - 5, -3, hw + 5, 0, 0, 1], ['e', 0, -4.6, hw + 4, 4.4, 1, 4, { tex: (u, v) => (((u % 5) + 5) % 5 < 1 && v > -7 ? -0.2 : 0) }], ['b', -hw - 1, -9, hw + 1, -7, 2, 0.8]], TOMB.stone, { seed });
  };
  // 掛了幾百年的軍旗：褪色、破洞、下擺爛成一條一條
  const oldBanner = (g, cx, y, w, h, seed, lm, hot = GREENLIT) => {
    const C = ['#18080e', '#341016', '#58191c', '#7c2824', '#a04230', '#c86c4a'], G = ['#3a2610', '#6a4a1e', '#9c7434', '#c8a050', '#ecd080']; g.fillStyle = '#1c100c'; g.fillRect(cx - w / 2 - 3, y - 2, w + 6, 2); g.fillStyle = '#7a5a2c'; g.fillRect(cx - w / 2 - 3, y - 2, w + 6, 1);
    for (let i = 0; i < w; i++) { const len = h - Math.pow(P.vnoise(i * 0.34, 1, seed), 2) * 34 - P.hash(i, 2, seed) * 5; for (let j = 0; j < len; j++) { const x = Math.round(cx - w / 2 + i + Math.sin(j * 0.07 + seed) * j * 0.02), Y = y + j, fold = Math.sin(i * 0.72 + Math.sin(j * 0.05) * 1.4 + seed); if (j > 12 && P.vnoise(i * 0.24, j * 0.13, seed + 2) > 0.83) continue; const e = Math.min(i, w - 1 - i); let pal = C, t = 0.46 + fold * 0.24 + (P.vnoise(i * 0.3, j * 0.2, seed + 3) - 0.5) * 0.3 - j / h * 0.12;
      const a = Math.abs(i - w / 2 + 0.5), v = j - h * 0.36, m = Math.hypot(a, v * 0.8); if (e === 1 || (e > 1 && (j === 3 || j === 5))) { pal = G; t += 0.06; } else if ((m < 6.4 && m > 4.6) || (a < 1 && Math.abs(v) < 4) || (Math.abs(v) < 1 && a < 3.6) || (a > 2 && a < 3.4 && v > 0 && v < 4)) { pal = G; t += 0.1; } if (P.hash(i, j >> 1, seed + 5) > 0.9) t -= 0.16; lit(g, x, Y, Math.max(0, Math.min(0.99, t)), lm(x, Y) * 0.6, pal, hot); } }
  };
  // 壁畫：將軍騎白馬領軍出征。顏料一塊一塊剝掉，露出底下的灰泥
  const tombMural = (g, x0, y0, w, h, lm) => {
    const PL = ['#3a2620', '#5c4030', '#806046', '#a08058', '#bc9c6e', '#d4ba8c'], FR = ['#241608', '#54381a', '#8a6430', '#b88e48', '#e0bc70', '#fff0b8'], peel = (x, y) => P.vnoise(x * 0.075, y * 0.09, 41) * 0.72 + P.vnoise(x * 0.24, y * 0.24, 42) * 0.28 - 0.3 * Math.max(0, 1 - Math.hypot((x - x0 - 64) / 36, (y - y0 - 30) / 30)), inn = (x, y) => x >= x0 + 5 && x < x0 + w - 5 && y >= y0 + 5 && y < y0 + h - 5, only = (x, y) => inn(x, y) && peel(x, y) < 0.63;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const e = Math.min(x - x0, x0 + w - 1 - x, y - y0, y0 + h - 1 - y); if (e < 5) { const a = (x + y) % 7; lit(g, x, y, e === 0 || e === 4 ? 0.12 : e === 1 ? 0.7 : a < 3 ? 0.62 : 0.34, lm(x, y) * 0.5, FR, GREENLIT); continue; }
      const q = peel(x, y); let t = 0.56 + (P.vnoise(x * 0.11, y * 0.16, 43) - 0.5) * 0.44 - (y - y0) / h * 0.12, pal = PL; if (q > 0.63) { t = 0.24 + (P.vnoise(x * 0.3, y * 0.3, 44) - 0.5) * 0.4; if (q < 0.645) t = 0.05; pal = TOMB.stone; } else { const m = Math.sin(x * 0.09 + 1) * 5 + Math.sin(x * 0.21) * 3, r = y - (y0 + h * 0.42 + m); if (r > 0 && r < 1.4) t -= 0.26; else if (r > 0 && r < 9) t -= 0.1 * (1 - r / 9); } lit(g, x, y, Math.max(0, Math.min(0.99, t)), lm(x, y) * 0.5, pal, GREENLIT); }
    const HORSE = [['e', 0, -13, 10.4, 5.2, 0, 4], ['e', 7, -13.6, 5.4, 5.6, 0.6, 4], ['e', -8, -13.4, 5.6, 5.4, 0.6, 4], ['c', 9, -16, 3.8, 14.6, -23.4, 2.6, 0.6], ['c', 14.6, -23.6, 2.7, 19.8, -20.4, 1.7, 1], ['p', [[12.6, -25], [13.2, -28.4], [14.8, -25.6]], 1, 1, 1], ['c', 8, -10, 2.2, 15, -6.4, 1.5, 0], ['c', 15, -6.4, 1.4, 19.4, -9, 1.1, 0], ['c', 6, -10, 2, 11, -3.4, 1.4, 1], ['c', 11, -3.4, 1.3, 9, 0.2, 1.2, 1], ['c', -9, -10, 2.4, -14, -4.4, 1.6, 0], ['c', -14, -4.4, 1.4, -20, -3.6, 1.1, 0], ['c', -7, -10, 2.2, -9, -4, 1.5, 1], ['c', -9, -4, 1.3, -14, -0.4, 1.1, 1], ['c', -12.6, -16, 1.8, -18, -17.6, 1.7, 0], ['c', -18, -17.6, 1.7, -23, -13, 0.9, 0]];
    const MAN = [['p', [[-3.6, -27.6], [3.4, -27.6], [4.4, -16.6], [-4.4, -16.6]], 5, 3, 0.7], ['c', 0.4, -18, 2.3, 4, -10.6, 1.7, 5], ['c', -2, -25.4, 1.9, 5.4, -22, 1.5, 6]], HEAD = [['e', 0.8, -30.6, 2.7, 3, 6, 2.2]], HAT = [['p', [[-3, -31], [-1.8, -35.4], [2.6, -35.4], [4, -31]], 7, 2, 0.8], ['c', 0.4, -36, 1, -4.4, -38.6, 1.2, 7]], CAPE = [['p', [[-2.8, -27.4], [-10, -25], [-17, -26.6], [-19, -20.6], [-12, -16.4], [-4, -15.6]], 2, 2, 0.8]];
    const tone = (c) => [-0.62, -0.36, -0.14, 0.04, 0.2, 0.36].map((v) => P.shade(c, v)), rider = (x, y, s, horse, coat, o = {}) => { const q = { only, flip: o.flip || 1, seed: x, light: 0.9, shade: 0.12 }; P.sculpt(g, x, y, s, HORSE, tone(horse), q); if (o.cape) P.sculpt(g, x, y, s, CAPE, tone(o.cape), q); P.sculpt(g, x, y, s, MAN, tone(coat), Object.assign({ lines: [[[-3.6, -19.6], [4, -19.6], 0.4]] }, q)); P.sculpt(g, x, y, s, HEAD, tone('#d8b48c'), q); P.sculpt(g, x, y, s, HAT, tone(o.hat || '#4c5a50'), q); };
    const stick = (x, y, tx, ty, c) => { const n = Math.max(Math.abs(tx - x), Math.abs(ty - y)); for (let i = 0; i <= n; i++) { const X = Math.round(x + (tx - x) * i / n), Y = Math.round(y + (ty - y) * i / n); if (only(X, Y)) px1(g, X, Y, c); } }, pennon = (x, y, a, b, c) => { for (let i = 0; i < a; i++) for (let j = 0; j < b - i * 0.3; j++) { const X = x - i, Y = Math.round(y + j + Math.sin(i * 0.6) * 1.4); if (only(X, Y)) px1(g, X, Y, P.shade(c, Math.sin(i * 0.6) * 0.2 + (j === 0 ? 0.3 : 0))); } };
    // 雲、旗海、騎兵，最大的是中間的將軍
    for (const [a, b, n] of [[14, 11, 7], [60, 9, 9], [84, 14, 6]]) for (let i = 0; i < n * 3; i++) { const X = x0 + a + i, Y = y0 + b + Math.round(Math.abs(Math.sin(i * 0.5)) * -3); if (only(X, Y)) px1(g, X, Y, '#6c8c80'); if (only(X, Y + 1)) px1(g, X, Y + 1, '#94aa94'); }
    const B = y0 + h - 7; for (const [a, t, c] of [[20, 9, '#9c3424'], [31, 6, '#47685c'], [41, 12, '#9c3424'], [93, 12, '#47685c']]) { stick(x0 + a, B - 12, x0 + a, y0 + t, '#3a241a'); pennon(x0 + a - 1, y0 + t, 9, 7, c); }
    rider(x0 + 22, B - 3, 0.72, '#5a3424', '#49685a'); rider(x0 + 39, B, 0.78, '#7a4a30', '#7c5a34'); rider(x0 + w - 17, B - 2, 0.74, '#4a2c22', '#49685a'); rider(x0 + 66, B + 1, 1.14, '#e4d8c0', '#a4382a', { cape: '#b8402c', hat: '#c49a48' }); stick(x0 + 55, B - 14, x0 + 91, B - 38, '#3a241a'); for (const [a, b] of [[0, 0], [1, -1], [2, -2], [3, -3], [0, -2], [-1, -3], [2, 1]]) if (only(x0 + 91 + a, B - 38 + b)) px1(g, x0 + 91 + a, B - 38 + b, '#d8dcd0');
  };
  // 青銅巨棺：棺蓋往外挑、整面回紋，兩個銜環的獸首，金箍四道，中間一張黃符。s 放大幾倍；back 是從背後看，沒有獸首和符
  const bronzeCoffin = (g, cx, y, { s: k = 1, back } = {}) => {
    const BZ = ['#071416', '#10302e', '#1f5048', '#397662', '#66a482', '#b0dcb0'], AU = ['#2c1c08', '#5e4016', '#946c28', '#c49844', '#eccc78', '#fff4c4'], fret = (u, v) => { const a = ((u / 10 % 1) + 1) % 1 * 10, b = v; return ((b < 1 || b > 8) ? 0.14 : (a < 1 || (a > 2 && a < 8 && (b < 3 || (b > 6 && a > 3))) || (a > 7 && a < 8) || (a > 2 && a < 3) || (a > 4 && a < 6 && b > 4 && b < 5)) ? 0.13 : -0.17); };
    P.shadow(g, cx, y, 56 * k, 3, 0.8);
    P.sculpt(g, cx, y, k, [['p', [[-45, -20], [45, -20], [42, 0], [-42, 0]], 0, 1.6, 1, { tex: (u, v) => (v > -14.6 && v < -4 ? fret(u, v + 14) : 0) }], ['b', -43.6, -2.6, 43.6, 0, 1.4, 0.8], ['b', -46, -19.8, 46, -17.4, 1.4, 0.8], ['p', [[-50, -20], [50, -20], [49, -24], [41, -28.6], [-41, -28.6], [-49, -24]], 3, 3.4, 0.9, { tex: (u, v) => (v < -24 && Math.sin(u * 0.62) * Math.cos(v * 1.4) > 0.3 ? 0.1 : -0.04) }], ['b', -36, -31.4, 36, -28, 2.6, 1]], BZ, { seed: 7, lines: [[[-49, -23.4], [49, -23.4], 0.3], [[12, -19], [15, -12], [13, -6], 0.2]] });
    const Q = []; for (const x of [-38, -17, 17, 38]) Q.push(['b', x - 2.4, -28.8, x + 2.4, -20.2, 8, 1], ['b', x - 2.2, -20.2, x + 2.2, 0, 5, 1]); if (!back) for (const x of [-27.6, 27.6]) Q.push(['e', x, -11.6, 5, 4.4, 5, 3.4], ['e', x, -9.4, 2.2, 2, 8, 2], ['c', x - 3.4, -14.6, 1.3, x - 5.4, -17.6, 0.9, 5], ['c', x + 3.4, -14.6, 1.3, x + 5.4, -17.6, 0.9, 5], ['e', x - 2.2, -12.8, 1.2, 1, 9, 1.4], ['e', x + 2.2, -12.8, 1.2, 1, 9, 1.4]); P.sculpt(g, cx, y, k, Q, AU, { seed: 3 }); if (back) return;
    for (const s of [-1, 1]) { const x = cx + s * 27.6; for (let a = 0.1; a < 3.1; a += 0.1) { px1(g, Math.round(x - 0.5 + Math.cos(a) * 3.6), Math.round(y - 8 + Math.sin(a) * 5), a > 1.6 ? AU[4] : AU[2]); } for (const d of [-2, 2]) px1(g, Math.round(x - 0.5 + d), y - 13, '#d8ffd0'); }
    const X = cx - 6, Y = y - 27; g.fillStyle = '#6a4a18'; g.fillRect(X + 1, Y + 1, 12, 24); g.fillStyle = '#e8c458'; g.fillRect(X, Y, 12, 23); g.fillStyle = '#fff0b0'; g.fillRect(X, Y, 1, 23); g.fillRect(X, Y, 12, 1); g.fillStyle = '#c0963c'; g.fillRect(X + 11, Y, 1, 23); g.fillRect(X + 3, Y + 23, 6, 1); g.fillStyle = '#b8301f'; for (const [a, b, c, d] of [[3, 2, 6, 1], [5, 2, 2, 5], [2, 6, 8, 1], [3, 8, 2, 4], [7, 8, 2, 4], [4, 12, 4, 1], [5, 13, 2, 5], [3, 17, 6, 1], [4, 19, 1, 2], [7, 19, 1, 2]]) g.fillRect(X + a, Y + b, c, d);
  };
  // 三足銅火盆：鼓腹、寬口、兩邊有耳，肚子上一圈回紋和獸面
  const bronzeBowl = (g, x, y, k, pal = ['#0a1416', '#1a302c', '#305046', '#4c7462', '#7aa084', '#b8dcb0'], seed = 1) => { P.shadow(g, x, y, 14 * k, 3, 0.85); P.sculpt(g, x, y, k, [['c', -8, -8, 2.6, -10.4, -1, 1.8, 0], ['c', 8, -8, 2.6, 10.4, -1, 1.8, 0], ['c', 0, -6, 2.6, 0, -0.6, 1.9, 6], ['e', 0, -11.6, 12, 7.4, 0, 9, { tex: (u, v) => (v < -12.6 && v > -15.6 ? ((((u % 5) + 5) % 5 < 1 || (v > -13.6 && ((u % 5) + 5) % 5 < 3)) ? 0.12 : -0.16) : 0) }], ['b', -13.4, -18.4, 13.4, -15.8, 8, 1], ['c', -13.6, -17, 1.2, -15.4, -21, 1.2, 4], ['c', 13.6, -17, 1.2, 15.4, -21, 1.2, 4], ['e', 0, -10, 3.6, 3, 9, 2.4], ['c', -2, -12.4, 1, -4.6, -14.6, 0.9, 10], ['c', 2, -12.4, 1, 4.6, -14.6, 0.9, 10], ['e', -9.6, -7.6, 2, 1.8, 3, 2], ['e', 9.6, -7.6, 2, 1.8, 3, 2]], pal, { seed, lines: [[[-1.8, -8.6], [1.8, -8.6], 0.4]] }); for (const d of [-1.6, 1.6]) px1(g, Math.round(x + d * k - 0.5), Math.round(y - 11 * k), '#c8ffd0'); };
  // 石台階：從後面看下去每一階都露出一點踏面；L 是 [[左, 右, 踏面的 y, 這一階多高]…]，由上到下
  const stoneSteps = (g, L, lm, pal = TOMB.stone) => { for (const [a, b, y, h] of L.slice().reverse()) for (let j = -4; j < h; j++) for (let x = a - (j < 0 ? 0 : 1); x < b + (j < 0 ? 0 : 1); x++) { const e = Math.floor((x + y * 5) / 19), q = P.hash(e, y, 5); let t = j < 0 ? 0.7 + j * 0.03 : j < 1 ? 0.88 : j < 2 ? 0.6 : 0.34 - j * 0.02; t += (q - 0.5) * 0.14 + (P.vnoise(x * 0.24, (y + j) * 0.4, 6) - 0.5) * 0.24; if ((x + y * 5) % 19 === 0 && j !== 0) t -= 0.3; if (j === h - 1) t = 0.08; if (P.vnoise(x * 0.2, y, 7) > 0.8 && j === 0) t -= 0.4; lit(g, x, y + j, Math.max(0, Math.min(0.99, t)), lm(x, y + j) * 0.85, pal, GREENLIT); } };
  // 一點透視的石板地，中間一條爛掉的紅毯
  const tombFloor = (g, y0, lm, carpet) => { for (let y = y0; y < 180; y++) for (let x = 0; x < 320; x++) { const T = (y + 0.5 - 104) / 31, X = (x + 0.5 - 160) / T, v = 17 / T * 1.6, r = Math.floor(v), fv = v - r, a = (X + 200) / 23 + (r & 1) * 0.5, b = Math.floor(a), fx = (a - b) * 23 * T, fy = fv / 17 / 1.6 * T * T * 31, q = P.hash(b, r, 9); let t = 0.42 + (q - 0.5) * 0.24 + (P.vnoise(X * 0.17, v * 1.9, 5) - 0.5) * 0.36 + (P.hash(x, y, 3) - 0.5) * 0.1, pal = TOMB.stone; if (fy < 1 || fx < 1) t = 0.1; else if (fy < 2 || fx < 2) t += 0.14;
      t -= Math.abs(x - 160) / 160 * 0.12; if (y < y0 + 3) t -= 0.12; if (carpet) { const e = Math.abs(X) - 13 - (P.vnoise(y * 0.3, X > 0 ? 1 : 2, 8) - 0.5) * 2.4, hole = P.vnoise(X * 0.22, v * 1.6, 12); if (e < 0 && hole < 0.79) { const d = -e; pal = d > 1 && d < 3 ? ['#3a2408', '#6c4a18', '#a47c34', '#d4ac54', '#f0d48c'] : ['#1e0810', '#3e0f16', '#641a1c', '#8c2c26', '#b04a38']; t = 0.56 + (P.vnoise(X * 0.5, v * 5, 13) - 0.5) * 0.5 + (P.hash(x, y, 14) - 0.5) * 0.14 - (hole > 0.75 ? 0.3 : 0); if (d > 5 && Math.abs(((v * 2.4) % 1) - 0.5) * 9 + Math.abs(X) < 4.4) { pal = ['#3a2408', '#6c4a18', '#a47c34', '#d4ac54', '#f0d48c']; t -= 0.1; } } else if (e < 1.2 && e >= 0) t -= 0.2; }
      lit(g, x, y, Math.max(0, Math.min(0.99, t)), lm(x, y) * 0.9, pal, GREENLIT); } };
  // 一堆金子：金錠、銅錢、珠玉
  const goldHeap = (g, x, y, w, h, seed, lm) => { const AU = ['#2e1a08', '#64400f', '#9a6c20', '#cc9c38', '#f0cc60', '#fff6c0']; P.shadow(g, x, y, w * 0.56, 2.4, 0.7); for (let j = 0; j <= h; j++) for (let i = -Math.ceil(w / 2); i <= w / 2; i++) { const u = i / (w / 2), top = h * Math.pow(Math.max(0, 1 - Math.abs(u) ** 1.7), 0.9) * (0.84 + P.vnoise(i * 0.3, 1, seed) * 0.4); if (j > top) continue; const X = Math.round(x + i), Y = Math.round(y - j), c = P.hash((X + (Y & 1)) >> 1, Y, seed); let t = 0.4 + (top - j < 2 ? 0.24 : 0) - u * 0.2 + (c - 0.5) * 0.6; const jw = P.hash(X >> 1, Y >> 1, seed + 1); if (jw > 0.95) { px1(g, X, Y, ['#c83a4c', '#4cc8a0', '#5c9cf0', '#f0f0ff'][Math.floor(P.hash(X >> 1, Y >> 1, seed + 2) * 4)]); continue; } lit(g, X, Y, Math.max(0, Math.min(0.99, t)), lm ? lm(X, Y) * 0.4 : 0, AU, GREENLIT); } };
  // 陪葬的箱子：包銅角、銅鎖；open 就掀開蓋子，金子滿出來
  const tombChest = (g, x, y, s, open, seed, lm) => { const W = ['#170b08', '#321810', '#54291a', '#7a4026', '#a05c36', '#c88454'], AU = ['#2c1c08', '#5e4016', '#946c28', '#c49844', '#eccc78', '#fff4c4']; P.shadow(g, x, y, 12 * s, 2.4, 0.8);
    if (open) { P.sculpt(g, x, y, s, [['p', [[-10, -9], [-9, -18], [9, -18], [10, -9]], 0, 2, 1, { add: -0.12 }], ['b', -7.6, -16, 7.6, -9, -1, 0.6, { add: -0.24 }]], W, { seed }); goldHeap(g, x, y - Math.round(8 * s), 17 * s, 5 * s, seed); } else P.sculpt(g, x, y, s, [['p', [[-10, -9], [-9, -13], [-5, -15.4], [5, -15.4], [9, -13], [10, -9]], 1, 3, 1]], W, { seed, lines: [[[-9, -12], [9, -12], 0.2]] });
    P.sculpt(g, x, y, s, [['b', -10, -9.4, 10, 0, 0, 1]], W, { seed, lines: [[[-9.6, -6], [9.6, -6], 0.26], [[-9.6, -3], [9.6, -3], 0.26]] }); const Q = [['b', -10.6, -9.8, 10.6, -8, 2, 0.6], ['b', -2, -10, 2, -5, 4, 1]]; for (const a of [-1, 1]) Q.push(['b', Math.min(a * 10.4, a * 7.6), -9.4, Math.max(a * 10.4, a * 7.6), 0, 2, 0.6]); if (!open) Q.push(['b', -9.6, -14, -7.6, -9, 5, 0.6], ['b', 7.6, -14, 9.6, -9, 5, 0.6]); P.sculpt(g, x, y, s, Q, AU, { seed: seed + 1 }); };
  // ———— 荒山古墓：墳場 ————
  // 夜裡的草坡、泥地由暗到亮五個顏色；grassy 在 inside 的範圍裡鋪一片，path(x, y) 是踩出來的路（0～1）
  const TOMB_GRASS = ['#11171d', '#1a2428', '#263432', '#37473f', '#516153'];
  // 不規則的石板路：每一塊大小形狀都不一樣，縫裡長草；cover(x, y) 是路面（1 全鋪滿、往兩邊越來越稀）
  const flagstones = (g, y0, y1, cover, o = {}) => {
    const { pal = TOMB.path, seed = 3, hz = 74, size = 14, moss = 0.2, vx = 160, tone, gap: gp = '#15171d', loose = 0.24 } = o;
    for (let y = y0; y < y1; y++) { const k = (y - hz) / (180 - hz), z = 150 / k / size; for (let x = 0; x < 320; x++) { const cv = cover(x, y); if (cv <= 0) continue; const u = (x + 0.5 - vx) / k / size + 50, iu = Math.floor(u), iz = Math.floor(z); let d1 = 9, d2 = 9, cu = 0, cz = 0, id = 0;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const p = iu + a + 0.18 + P.hash(iu + a, iz + b, seed) * 0.64, q = iz + b + 0.18 + P.hash(iu + a, iz + b, seed + 1) * 0.64, d = Math.max(Math.abs(u - p) * 0.92, Math.abs(z - q)) * 0.5 + Math.hypot(u - p, z - q) * 0.6; if (d < d1) { d2 = d1; d1 = d; cu = p; cz = q; id = (iu + a) * 31 + (iz + b) * 7; } else if (d < d2) d2 = d; }
      const q = P.hash(id, 3, seed), e = d2 - d1; if (q > cv * 1.4 - 0.08 * loose || (cv < 1 && q < loose * (1 - cv))) continue;
      if (e < 0.07 / Math.max(0.5, k)) { if (e > 0.025) px1(g, x, y, gp); continue; }
      let t = 0.5 + (q - 0.5) * 0.3 + (P.vnoise(u * 2.6, z * 2.6, seed + 2) - 0.5) * 0.4 + (P.hash(x, y, seed) - 0.5) * 0.08; if (e < 0.2) t += (cz - z) * -0.5 + (cu - u) * 0.34; if (tone) t += tone(x, y);
      if (moss && P.vnoise(u * 1.2, z * 1.2, seed + 4) > 1 - moss * 1.5 && P.hash(x, y, 5) > 0.3) { px1(g, x, y, P.pick(['#1a2422', '#28362e', '#3c4a3a', '#566448'], t, x, y)); continue; }
      px1(g, x, y, P.pick(pal, t, x, y)); } }
  };
  // 柏樹：瘦長一支，像火苗；snow 給五色就一團一團壓著雪
  const cypress = (g, x, y, h, pal, seed = 1, snow) => { for (let j = 0; j < h; j++) { const u = j / h, w = h * 0.13 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.84)), 0.8) + (P.hash(j >> 1, 1, seed) - 0.5) * 2.4, dx = Math.sin(u * 3 + seed) * h * 0.02 * u; if (u < 0.07) { px1(g, x, y - j, pal[0]); px1(g, x + 1, y - j, pal[0]); continue; } for (let i = -Math.ceil(w); i <= w; i++) { const X = Math.round(x + dx + i), Y = y - j; let t = 0.5 - i / (w + 1) * 0.34 + (P.vnoise(X * 0.5, Y * 0.34, seed) - 0.5) * 0.9; if (P.hash(X, Y, seed) > 0.93) t += 0.25; const b = snow ? P.vnoise(X * 0.26 + 5, (Y + Math.abs(i) * 0.7) * 0.4, seed + 7) - i / (w + 1) * 0.13 : 0; px1(g, X, Y, b > 0.55 ? P.pick(snow, 0.42 + (b - 0.55) * 2, X, Y) : P.pick(pal, t, X, Y)); } } };
  // 鬼火：一滴往上拉長的火，外圈淡、裡面白
  const ghostFire = (g, x, y, s, c = ['#1c4c8c', '#3c98dc', '#8cdcff', '#f0ffff']) => { P.ditherGlow(g, x, y - s * 3, s * 7, c[1], 0.4); for (let j = -Math.round(s * 2); j < s * 9; j++) { const u = j < 0 ? 1 - (j / (s * 2)) ** 2 : Math.pow(1 - j / (s * 9), 1.5), w = s * 2.3 * Math.sqrt(Math.max(0, u)), dx = Math.sin(j * 0.5 / s) * j * 0.12; for (let i = -Math.ceil(w); i <= w; i++) { const q = Math.abs(i) / (w + 0.3) + Math.max(0, j) / (s * 9) * 0.7; px1(g, Math.round(x + dx + i), Math.round(y - s * 2 - j), q < 0.42 ? c[3] : q < 0.8 ? c[2] : q < 1.15 ? c[1] : c[0]); } } };
  // 躲在暗處的一雙眼睛：s 1 是遠的兩個小點、2 是近的，眼尾往上吊
  const eyePair = (g, x, y, c, hi, s = 1) => { P.ditherGlow(g, x, y, 4 + s * 3, c, 0.26); for (const d of [-1, 1]) { if (s < 2) { px1(g, x + d * 2 - (d < 0 ? 1 : 0), y, c); px1(g, x + d * 2 + (d < 0 ? 0 : 1) - 1 + (d > 0 ? 1 : 0), y, hi); continue; } for (const [i, j, k] of [[1, 0, 1], [2, 0, 0], [2, -1, 1], [3, -1, 1], [3, 0, 1], [4, -2, 1]]) px1(g, x + d * i + (d < 0 ? 0 : 0), y + j, k ? c : hi); } };
  // 垂下來的枯藤
  const vines = (g, L, pal, seed = 1) => { for (const [x, y, len] of L) for (let k = 0; k < len; k++) { const X = Math.round(x + Math.sin(k * 0.16 + x) * 1.6), Y = y + k; px1(g, X, Y, pal[k % 6 < 2 ? 2 : 1]); if (P.hash(x, k, seed) > 0.66) px1(g, X + (P.hash(x, k, seed + 1) > 0.5 ? 1 : -1), Y, pal[P.hash(x, k, seed + 2) > 0.6 ? 3 : 2]); } };
  // 會發光的菇：一叢兩三朵
  const shrooms = (g, x, y, s, pal, glow, seed = 1) => { P.ditherGlow(g, x, y - s, s * 3.4, glow, 0.3); for (const [ox, k] of [[0, 1], [-s * 0.9, 0.62], [s * 0.8, 0.5]]) { const h = Math.max(2, Math.round(s * k)), w = Math.max(1, Math.round(s * 0.62 * k)), X = Math.round(x + ox); for (let j = 0; j < h; j++) px1(g, X, y - j, j < 1 ? pal[0] : '#9a94b0'); for (let j = 0; j <= w; j++) for (let i = -w; i <= w; i++) { if ((i / (w + 0.3)) ** 2 + (j / (w + 0.3)) ** 2 > 1) continue; px1(g, X + i, y - h - j, P.pick(pal, 0.45 + j / (w + 1) * 0.5 - i / w * 0.2, X + i, y - j)); } } };
  // 停著的烏鴉：[x, 腳底 y, 臉朝哪邊]，near 的多畫一圈月光
  const CROW = ['.....kkk.', '....kkekbb', '...kkkkk..', '..kkhkkk..', '.kkhhkk...', 'kkkkkk....', 'k...l.l...'], crows = (g, L, c = '#0d0a10', hi = '#4a2830', eye = '#ff5040') => { for (const [x, y, d = 1] of L) CROW.forEach((r, j) => [...r].forEach((ch, i) => { const v = { k: c, h: hi, e: eye, b: '#5a4a48', l: '#2a1c20' }[ch]; if (v) px1(g, x + (i - 5) * d, y - 6 + j, v); })); };
  // 半埋在土裡的頭骨、長骨
  const SKULL = ['.aaab..', 'aaabbc.', 'akkbkkc', 'bkkbkkc', '.bbkbc.', '.bcbcb.'], skullAt = (g, x, y, d = 1, c = ['#e4d0b8', '#bca48e', '#7c665c', '#1c1014']) => SKULL.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') px1(g, x + (i - 3) * d, y - 6 + j, c['abck'.indexOf(ch)]); }));
  const bone = (g, x, y, len, a, c = ['#dcc8b0', '#a08a78']) => { const dx = Math.cos(a), dy = Math.sin(a) * 0.5; for (let i = 0; i <= len; i++) { const X = Math.round(x + dx * i), Y = Math.round(y + dy * i), e = i < 2 || i > len - 2; px1(g, X, Y, c[0]); px1(g, X, Y + 1, c[1]); if (e) { px1(g, X, Y - 1, c[0]); px1(g, X, Y + 2, c[1]); } } };
  // 插在墳前的爛木牌、掛著紙條的招魂幡
  const stake = (g, x, y, h, lean, seed, pal = ['#170d0e', '#2c1a18', '#463028', '#684a3a', '#8e6a52', '#b48c6c'], snow) => P.sculpt(g, x, y, h / 20, [['p', [[-3.4, 0], [-3.4, -18.6], [-1.8, -20], [1.8, -20], [3.4, -18.6], [3.4, 0]], 0, 1, 0.6]], pal, { rot: lean, seed, snow, lines: [[[0, -17], [0, -6], 0.16], [[-3, -12], [3, -12.6], 0.1]], cuts: P.hash(seed, 4) > 0.6 ? [[3, -19, 3]] : [] });
  const soulFlag = (g, x, y, h, dir, seed) => { P.limb(g, [[x, y], [x + dir, y - h * 0.5], [x + dir * 3, y - h]], 1, 1, '#3c2a26'); for (let i = 0; i < 4; i++) for (let k = 0; k < h * (0.34 + P.hash(i, 1, seed) * 0.22); k++) { const X = x + dir * (3 + i * 1.6 + k * 0.34) + Math.sin(k * 0.6 + i) * 1, t = P.hash(i, k >> 2, seed); if (t > 0.08) px1(g, Math.round(X), Math.round(y - h + 1 + k), ['#6e5854', '#9a8078', '#c4aca0'][i % 3]); } };
  // 亂石砌的矮牆：top(x) 是牆頭，h 是高；石頭大小不一，牆頭長草、偶爾缺一塊
  const rubbleWall = (g, x0, x1, top, h, o = {}) => {
    const { seed = 5, pal = TOMB.stone, bw = 11, bh = 5, inside, tone = 0, snow } = o;
    for (let x = x0; x < x1; x++) { const y0 = Math.round(top(x)), gap = P.vnoise(x * 0.07, 3, seed) > 0.8 ? 3 : 0; for (let j = gap; j < h; j++) { const y = y0 + j; if (inside && !inside(x, y)) continue; const wv = (P.vnoise(x * 0.1, j * 0.3, seed + 1) - 0.5) * 2.4, r = Math.floor((j + wv) / bh), a = x / bw + P.hash(r, 1, seed) * 3 + (P.vnoise(x * 0.2, r, seed) - 0.5) * 0.4, b = Math.floor(a), fx = (a - b) * bw, fy = j + wv - r * bh; let t = 0.42 + (P.hash(b, r, seed) - 0.5) * 0.36 + (P.vnoise(x * 0.3, j * 0.4, seed + 2) - 0.5) * 0.3 - j / h * 0.14 + tone; if (fy < 1 || fx < 1) t = 0.1; else if (fy < 2) t += 0.2; if (j === gap) t += 0.24; if (j > h - 2) t -= 0.2; px1(g, x, y, P.pick(pal, t, x, y)); } }
    if (snow) snowRidge(g, x0, x1, (x) => Math.round(top(x)) + (P.vnoise(x * 0.07, 3, seed) > 0.8 ? 3 : 0), snow, { seed, th: Math.min(3, h * 0.3), inside });   // 牆頭的雪
  };
  // 荒廢的石牌坊：三間四柱，枋上刻的雲紋磨得只剩輪廓，匾上的字剩幾筆，右邊那一間的頂掉了
  const paifang = (g, cx, y, pal, o = {}) => {
    const scroll = (k, m) => (u, v) => { const a = ((u / k % 1) + 1) % 1 - 0.5, b = (v - m) / k, r = Math.hypot(a, b * 1.5), th = Math.atan2(b, a); return r > 0.47 ? 0 : Math.sin(r * 26 + th) > 0.2 ? 0.1 : -0.16; }, tile = (u) => (((u % 4) + 4) % 4 < 1.4 ? -0.3 : 0.06), A = [];
    for (const [x, w, h] of [[-32, 9, 72], [32, 9, 72], [-73, 8, 50], [73, 8, 50]]) A.push(['b', x - w / 2, -h, x + w / 2, 0, 0, 2.6], ['b', x - w / 2 - 2.6, -10, x + w / 2 + 2.6, 0, 3, 1.6], ['e', x, -16, w * 0.62, 6.4, 3.4, 3], ['e', x, -16, w * 0.3, 3, 6.4, 1.4]);
    A.push(['b', -28, -50, 28, -43.6, -1, 1.6, { tex: scroll(9, -46.8) }], ['b', -28, -61, 28, -50, -3, 0.6], ['b', -16, -61.4, 16, -49.4, 1.4, 1], ['b', -14, -59.6, 14, -51.2, 0.4, 0.6, { add: -0.1 }], ['b', -41, -69, 41, -61, 1, 1.6, { tex: scroll(11, -65) }], ['b', -44, -72, 44, -69, 2.6, 0.8]);
    for (let x = -36; x <= 36; x += 12) A.push(['b', x - 2.4, -76.4, x + 2.4, -72, 1.6, 1], ['b', x - 4.4, -78.6, x + 4.4, -76, 2.6, 0.8]);
    A.push(['p', [[-50, -78], [-55, -84.6], [-47, -82.6], [-35, -89], [35, -89], [47, -82.6], [55, -84.6], [50, -78]], 4, 2, 0.8, { tex: tile }], ['b', -36, -92, 36, -88.4, 6, 1], ['p', [[-37, -88], [-40, -96], [-37, -98], [-33, -94], [-31, -88]], 6, 1.6, 1]);
    for (const s of [-1, 1]) { const B = (a, b, c, d, ...r) => ['b', Math.min(s * a, s * c), b, Math.max(s * a, s * c), d, ...r]; A.push(B(36, -31, 70, -25.4, -1, 1.6, { tex: scroll(8, -28) }), B(36, -38, 70, -31, -3, 0.6, { tex: (u, v) => (Math.abs(((u / 11 % 1) + 1) % 1 - 0.5) * 11 + Math.abs(v + 34.5) * 1.6 < 3.4 ? 0.12 : -0.1) }), B(36, -46, 79, -38.6, 1, 1.6, { tex: scroll(10, -42.4) }), B(36, -48.6, 82, -46, 2.6, 0.8)); if (s < 0) A.push(['p', [[-37, -48], [-37, -57], [-74, -57], [-82, -52.6], [-90, -54.6], [-86, -48]], 4, 2, 0.8, { tex: tile }], ['b', -76, -60, -37, -56.4, 6, 1]); else for (const x of [44, 56]) A.push(['b', x - 2.4, -52, x + 2.4, -48.4, 1.6, 1]); }
    P.sculpt(g, cx, y, 1, A, pal, Object.assign({ seed: 12, moss: 0.34, cuts: [[55, -84, 8], [41, -91, 5], [82, -47, 6], [20, -92.6, 2.6], [-90, -53, 3], [70, -31, 3], [-29, -44, 2.6]],
      lines: [[[-11.6, -58], [-8, -58], 0.4], [[-10, -59], [-10, -53.6], 0.4], [[-11.8, -55.4], [-10, -55.4], 0.3], [[-5, -57.4], [-1.6, -57.4], 0.36], [[-1.6, -57.4], [-1.6, -53], 0.4], [[2, -58.4], [2, -55.4], 0.4], [[2, -55.4], [4.6, -55.4], 0.3], [[8, -54], [11.6, -52.6], 0.4], [[10, -58.4], [10, -56], 0.3],
        [[-34, -70], [-31, -58], [-33.4, -46], [-31, -34], 0.34], [[30, -40], [33, -30], [31, -22], 0.34], [[14, -69], [17, -64], [15, -61], 0.3], [[-74, -40], [-72, -28], 0.34], [[-58, -46], [-55, -39], 0.3]] }, o));
  };
  // 風化的石燈：蓮瓣座、八角柱、燈室、斗笠頂，燈室裡一點鬼氣森森的火。h 是整盞高幾格，燈火大概在腳底往上 0.62h
  const stoneLamp = (g, x, y, h, pal, o = {}) => { const { fire = ['#1c6a48', '#54c88c', '#c8ffdc'], glow = '#58d49c', seed = 1, lean = 0, snow } = o, s = h / 26; P.ditherGlow(g, x, y - h * 0.6, h * 0.8, glow, 0.36);
    P.sculpt(g, x, y, s, [['b', -6.4, -3, 6.4, 0, 0, 1], ['e', 0, -4, 5, 2.4, 0, 2.4], ['b', -2.2, -12, 2.2, -4, 0, 1.6], ['p', [[-5.6, -13.4], [5.6, -13.4], [4, -11], [-4, -11]], 1, 1.4, 1], ['b', -4.4, -19.6, 4.4, -13.4, 0, 0.8], ['p', [[-7.6, -18.6], [-8.4, -20.4], [-3, -23.4], [3, -23.4], [8.4, -20.4], [7.6, -18.6]], 2, 1.6, 1], ['e', 0, -24.4, 1.8, 1.9, 2, 2]], pal, { seed, rot: lean, moss: snow ? 0 : 0.3, snow });
    const fx = Math.round(x + Math.sin(lean) * h * 0.6), fy = Math.round(y - h * 0.63), w = Math.max(1, Math.round(s * 1.8)), t = Math.max(2, Math.round(s * 4)); for (let j = 0; j < t; j++) for (let i = -w; i <= w; i++) { const d = Math.abs(i) / (w + 1) + Math.abs(j - t / 2) / t; px1(g, fx + i, fy - (t >> 1) + j, fire[d < 0.34 ? 2 : d < 0.74 ? 1 : 0]); } };
  // 塌了半邊的石塔：左半邊從第二層起整片崩掉，斷面是參差的磚，右半邊還撐著
  const ruinPagoda = (g, cx, y, o = {}) => {
    const { pal = TOMB.stone, seed = 9, glow = '#7cc8ff', snow } = o, F = [[21, 28], [17.5, 17], [15, 14], [12.6, 12], [10.4, 10]], S = []; let yy = y - 9;
    for (const [w, h] of F) { S.push([w, yy - h, yy]); yy -= h + 5; }
    const brk = (j) => cx - 25 + Math.max(0, (y - 30) - j) * 0.52 + (P.vnoise(j * 0.23, 1, seed) - 0.5) * 13 + (P.hash(j >> 1, 2, seed) - 0.5) * 3;
    const cell = (x, j, w, lay) => { const r = Math.floor(j / 3), a = x / 7 + (r & 1) * 0.5 + 60, b = Math.floor(a), fx = (a - b) * 7, u = (x - cx) / w; let t = 0.6 - u * 0.24 - (u > 0.52 ? 0.16 : 0) + (P.hash(b, r, seed) - 0.5) * 0.2 + (P.vnoise(x * 0.14, j * 0.16, seed + 1) - 0.5) * 0.36; if (j - r * 3 < 1 || fx < 1) t -= 0.17; return t + lay; };
    S.forEach(([w, y0, y1], n) => {
      for (let j = y0 - 5; j < y1; j++) { const ev = j < y0, k = ev ? Math.min(y0 - j, 6 - (y0 - j)) : 0, hw = w + (ev ? [0, 2, 4, 6][Math.min(3, k)] : 0);
        for (let x = Math.ceil(cx - hw); x < cx + hw; x++) { const b = brk(j); if (x < b || (j < y - 92 && x > cx + 14 - (y - 92 - j) * 0.9)) continue; let t = ev ? (y0 - j > 3 ? 0.78 : 0.3) - (x - cx) / hw * 0.2 + (P.hash(x >> 1, j, seed) - 0.5) * 0.24 : cell(x, j, w, 0); if (!ev && j < y0 + 3) t -= 0.2;
          if (x < b + 5 && j < y - 30) t = 0.66 + (P.hash(x, j >> 1, seed + 4) - 0.5) * 0.7 - (x - b) * 0.05; px1(g, x, j, P.pick(pal, t, x, j)); } }
      const dw = n ? 3 : 6, dh = n ? 8 : 17, dx = cx + (n ? 5 : 3); for (let j = 0; j < dh; j++) for (let i = -dw; i <= dw; i++) { const Y = y1 - 1 - j, X = dx + i, r = j > dh - dw - 1 ? Math.hypot(i, (j - (dh - dw - 1))) : Math.abs(i); if (r > dw || X < brk(Y) + 4) continue; px1(g, X, Y, r > dw - 1.2 ? pal[i < 0 ? 5 : 1] : n ? '#0c0d16' : P.pick(['#0c0f1a', '#12283c', '#1e4c68', '#3c88ac'], 0.9 - j / dh * 0.7 - Math.abs(i) * 0.05, X, Y)); }
    });
    P.bricks(g, cx - 29, y - 9, cx + 29, y, pal[3], { bw: 12, bh: 5, seed }); g.fillStyle = pal[5]; g.fillRect(cx - 29, y - 9, 58, 1); g.fillStyle = pal[1]; g.fillRect(cx - 32, y - 1, 64, 2); g.fillStyle = pal[4]; g.fillRect(cx - 32, y - 2, 64, 1);
    if (snow) {   // 每一層塔簷、塔基上積的雪，簷下掛冰柱；門口有鬼火，雪少一點
      S.forEach(([w, y0], n) => { const e = (x) => y0 - 5 + Math.max(0, Math.ceil((Math.abs(x - cx) - w - 2) / 2)), a = Math.max(Math.ceil(cx - w - 6), Math.ceil(brk(y0 - 4))), b = cx + w + 6; if (n === S.length - 1) return; snowRidge(g, a, b, e, snow, { seed: seed + n, up: 1.8, th: 2.6, dark: cx + w * 0.5, inside: (x, Y) => Y >= y - 92 || x <= cx + 14 - (y - 92 - Y) * 0.9 }); iceDrips(g, [[a, b, y0, 6 - n, 0.16]], snow, seed + n); });
      snowRidge(g, cx - 30, cx - 20, () => y - 9, snow, { seed, th: 3 }); snowRidge(g, cx + 20, cx + 30, () => y - 9, snow, { seed: seed + 1, th: 3, dark: cx + 26 }); snowRidge(g, cx + 27, cx + 34, () => y - 2, snow, { seed: seed + 2, th: 2 });
    }
    P.ditherGlow(g, cx + 3, y - 16, 17, glow, 0.3);
    // 崩下來的石頭，和掉在地上的塔剎
    const Q = []; for (let i = 0; i < 26; i++) { const u = P.hash(i, 1, seed + 6), v = P.hash(i, 2, seed + 6); Q.push([cx - 46 + u * 40, y + 7 - Math.pow(v, 1.3) * (4 + u * 17), 3 + P.hash(i, 3, seed) * 6, P.hash(i, 4, seed) * 2 - 1]); } Q.sort((a, b) => a[1] - b[1]);
    for (const [x, qy, r, a] of Q) P.sculpt(g, Math.round(x), Math.round(qy), 1, [['b', -r, -r * 1.1, r, 0, 4, 1.8]], pal, { rot: a * 0.6, seed: Math.round(x), moss: snow ? 0 : 0.3, snow });
    for (let i = 0; i < 7; i++) P.sculpt(g, cx - 52 + i * 3, y + 9 - Math.round(i * 0.7), 1, [['e', 0, -3, 1.7, 4.6 - i * 0.5, 3, 2]], ['#22180f', '#3e2e1a', '#5e482a', '#80663c', '#a68a56', '#ccb27c'], { rot: 1.35 - i * 0.02, seed: i, snow });
  };
  // ———— 後山石場、荒山古墓的冬天 ————
  // 用途：2026-12-29 作者要露天的祕境在冬天（第 90～119 天）也下雪。q1、g1～g4 的畫法多收一個 ss，ss 是 3 才用到這一段，其他三季一格都不動
  //   ・HILLSNOW 是每一層的雪由暗到亮五個顏色，跟著那一層的天色走：石場偏紫、墓園偏冷藍、幽林偏青、亂葬崗映著血月；WITHERED 是雪裡露出來的枯草
  //   ・亂數只用 P.hash、P.vnoise，不碰 R（R 的次數一變，星星和遠山會跟著跑掉）
  const HILLSNOW = { q1: ['#3e3c62', '#575a84', '#7377a1', '#969bc0', '#c0c5df'], g1: ['#2b3a55', '#435878', '#637a9b', '#8ca2be', '#bed0e4'], g2: ['#1a3438', '#2e5150', '#4d7870', '#7ba497', '#b4d6c6'], g3: ['#2a3452', '#424f70', '#636f92', '#8d9ab8', '#c0cde0'], g4: ['#2c1a30', '#523048', '#835060', '#b98080', '#eec4b0'] };
  const WITHERED = { q1: ['#2e2636', '#4a3e48', '#6a5a5a', '#8c7a6c', '#b4a084'], g1: ['#1e222c', '#343640', '#4e4e52', '#6e6a64', '#96907e'], g2: ['#121c1c', '#22302c', '#38483c', '#56664c', '#84906a'], g4: ['#1c0c12', '#34181c', '#542c2a', '#7a4838', '#a87050'] };
  // 秋天墓園裡的草枯成土黃色（「霜降草枯」那句），由暗到亮五色；柏樹是長青的，不變
  const FALLGRASS = { g1: ['#19191f', '#2b292b', '#454039', '#635946', '#8a7c5c'], g3: ['#17171e', '#27262b', '#3f3a39', '#5a5147', '#7e715a'] };
  const farSnow = (sn, c, k) => sn.map((v) => P.mix(v, c, k));   // 遠的雪融進霧裡
  // 雪地：一道一道緩緩的雪坡，迎光亮、背光暗。o.bare(x, y) 0～1 是雪薄到看得見地面的地方（踩出來的路、燈火烤化的一圈），o.soil 是露出來的泥土五色；o.track(x, y) 是壓下去的車轍（1 最深、負的是旁邊翻起來的雪）；lx 光從哪邊來（-1 左、1 右）
  //   回傳 open(x, y)：那一格是不是露出地面（石板接著鋪在上面）
  const snowDrift = (g, y0, y1, sn, o = {}) => {
    const { seed = 3, hz = y0 - 40, inside, bare, track, soil = WITHERED.g1, tone, lx = -1, base = 0.6, amp = 3.4 } = o, N = P.vnoise, H = P.hash, h = y1 - y0, M = new Uint8Array(320 * h), Z = new Float32Array(324 * (h + 1));
    for (let j = 0, u = 0, v = 0; j <= h; j++) { const k = Math.max(0.14, (y0 + j - 1 - hz) / (180 - hz)), d = 1 / (k * k * (180 - hz)); u += Math.min(0.24, 7.4 * d); v += Math.min(0.34, 17 * d); for (let i = 0; i < 324; i++) { const a = (i - 162) / k; Z[j * 324 + i] = N(a * 0.022, u, seed) + N(a * 0.07, v, seed + 1) * 0.36; } }   // 遠的地方一道雪坡最少也有四格高，不然會變成一條一條的橫線
    for (let y = y0; y < y1; y++) for (let x = 0; x < 320; x++) if (!inside || inside(x, y)) { const b = bare ? bare(x, y) : 0; M[(y - y0) * 320 + x] = b > 0 && b + (N(x * 0.1, y * 0.22, seed + 6) - 0.5) * 0.8 + (N(x * 0.33, y * 0.6, seed + 7) - 0.5) * 0.4 > 0.5 ? 2 : 1; }
    const at = (x, y) => (x < 0 || x > 319 || y < y0 || y >= y1 ? 0 : M[(y - y0) * 320 + x]);
    for (let y = y0; y < y1; y++) for (let x = 0; x < 320; x++) {
      const m = at(x, y); if (!m) continue; const q = (y - y0 + 1) * 324 + x + 2, z = Z[q]; let t = tone ? tone(x, y) : 0;
      if (m === 1) {
        t += base + (z - Z[q - 324 + lx * 2]) * amp - (z < 0.45 ? 0.08 : 0) + (N(x * 0.016, y * 0.05, seed + 3) - 0.5) * 0.3 + (N(x * 0.2, y * 0.5, seed + 5) - 0.5) * 0.12;
        const c = track ? track(x, y) : 0; if (c > 0) { t -= 0.34 * c; if (c > 0.5 && N(x * 0.16, y * 0.3, seed + 11) > 0.78 - c * 0.3) { px1(g, x, y, P.pick(soil, 0.42 + (H(x, y, seed + 9) - 0.5) * 0.4, x, y)); continue; } } else if (c < 0) t -= c * 0.3;
        if (at(x, y + 1) === 2) t = 0.16; else if (at(x, y - 1) === 2 || at(x + lx, y) === 2) t += 0.24;   // 雪的斷面是暗的，坑沿迎光的那邊亮
        if (H(x, y, seed + 4) > 0.988) t = 0.99; px1(g, x, y, P.pick(sn, t, x, y));
      } else { t += 0.44 + (N(x * 0.12, y * 0.34, seed + 8) - 0.5) * 0.6 + (H(x, y, seed + 9) - 0.5) * 0.16 - (at(x, y - 1) === 1 ? 0.3 : 0); px1(g, x, y, H(x >> 1, y, seed + 10) > 0.92 ? sn[1] : P.pick(soil, t, x, y)); }
    }
    return (x, y) => at(x, y) === 2;
  };
  // 一步一個坑：沿著 pts（[x, y]…）左右腳輪流踩進深雪，近的大、遠的小；坑裡左上那面背光，右下的坑沿翻起一道亮邊
  const snowSteps = (g, pts, sn, o = {}) => {
    const { hz = 74, gait = 14, seed = 1, big = 1, deep = P.shade(sn[0], -0.34) } = o; let side = 1, acc = 0, n = 0;
    const pit = (x, y, rx, ry) => { for (let j = -Math.ceil(ry) - 1; j <= ry + 2; j++) for (let i = -Math.ceil(rx) - 1; i <= rx + 2; i++) { const d = (i / rx) ** 2 + (j / ry) ** 2, v = i / rx * 0.5 + j / ry * 0.8; if (d <= 1) px1(g, x + i, y + j, v < -0.1 ? deep : v < 0.45 ? sn[0] : sn[1]); else if (d < 2.4 && v > 0.55) px1(g, x + i, y + j, sn[4]); } };
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1], dx = bx - ax, dy = (by - ay) * 2, L = Math.hypot(dx, dy);
      for (; acc < L; n++) { const u = acc / L, y = ay + dy / 2 * u, s = (y - hz) / (180 - hz) * big, q = side * 3.6 * s; pit(Math.round(ax + dx * u - dy / L * q + (P.hash(n, 1, seed) - 0.5) * 1.6 * s), Math.round(y + dx / L * q / 2), Math.max(1, 3 * s), Math.max(0.8, 2 * s)); side = -side; acc += gait * s * (0.86 + P.hash(n, 2, seed) * 0.3); }
      acc -= L;
    }
  };
  // 冰柱：L 每一項 [x0, x1, 簷口的 y（數字或 y(x)）, 最長幾格, 多密 0～1]，一叢長、一叢短
  const iceDrips = (g, L, sn, seed = 1) => { for (const [x0, x1, y, m = 5, q = 0.45] of L) for (let x = x0; x < x1; x++) { const len = Math.round(m * (P.vnoise(x * 0.16, 3, seed) * 0.9 + P.hash(x, 1, seed) * 0.5 - 0.2)), Y = Math.round(typeof y === 'function' ? y(x) : y); if (Number.isNaN(Y) || P.hash(x, 2, seed) > q) continue; for (let k = 0; k < len; k++) px1(g, x, Y + k, len > 1 && k === len - 1 ? P.mix(sn[4], '#ffffff', 0.3) : k < 2 ? sn[2] : sn[3]); } };
  // 一道邊上積的厚雪（牆頭、石階的頂面、屋脊）：top(x) 是那道邊，up 往上堆多高、th 往下蓋多厚，厚薄不一、兩頭收薄；dark 是從哪裡開始背光
  const snowRidge = (g, x0, x1, top, sn, o = {}) => {
    const { up = 1.6, th = 3, seed = 1, inside, dark = 999 } = o, N = P.vnoise;
    for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) { const e = Math.min(1, (x - x0 + 1) / 4, (x1 - x) / 4), y = Math.round(top(x)), a = Math.round(up * (0.3 + N(x * 0.14, 3, seed)) * e), n = a + Math.max(1, Math.round(th * (0.4 + N(x * 0.2, 5, seed) * 0.9) * (0.5 + e * 0.5)));
      for (let k = 0; k < n; k++) { const Y = y - a + k; if (inside && !inside(x, Y)) continue; px1(g, x, Y, P.pick(sn, (k === 0 ? 0.99 : 0.84 - k / n * 0.56) - (x >= dark ? 0.34 : 0) + (N(x * 0.3, Y * 0.5, seed + 1) - 0.5) * 0.3, x, Y)); } }
  };
  // 畫在透明畫紙上的東西，每一層朝上的邊都積雪（P.snowOn 只管最上面那一層）：上面空著 gap 格以上才算，雪往上堆 up 格、往下蓋 d 格；太陡的地方（柱子邊、繩子）掛不住
  const snowCap = (q, sn, o = {}) => {
    const { x0 = 0, x1 = 320, y0 = 0, y1 = 180, gap = 3, up = 1, d = 1, seed = 1, keep = 0.16 } = o, a = q.getImageData(0, 0, 320, 180).data, on = (x, y) => x >= 0 && x < 320 && y >= 0 && y < 180 && a[(y * 320 + x) * 4 + 3] > 130;
    for (let x = x0; x < x1; x++) for (let y = y0, free = 99; y < y1; y++) {
      if (!on(x, y)) { free++; continue; } const f = free; free = 0; if (f < gap || on(x - 1, y - 2) || on(x + 1, y - 2)) continue;
      const n = P.vnoise(x * 0.17, y * 0.06, seed); if (n < keep) continue; const h = up + (up && n > 0.62 ? 1 : 0), m = d + (n > 0.5 ? 1 : 0) - 1;
      for (let k = -h; k < m; k++) px1(q, x, y + k, k === -h ? sn[4] : k < m - 1 ? sn[3] : sn[2]);
    }
  };
  // 東西先畫在畫紙上、積好雪再貼回來；沒有雪就直接畫
  const snowTopped = (g, sn, o, paint) => { if (!sn) { paint(g); return; } const q = P.sheet(paint); snowCap(q, sn, o); P.paste(g, q); };
  // 遠處的小樹：一團一團沾著雪；沒有雪就直接畫
  const snowSpecked = (g, sn, seed, paint) => { if (!sn) { paint(g); return; } const q = P.sheet(paint), a = q.getImageData(0, 0, 320, 180).data; for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { if (a[(y * 320 + x) * 4 + 3] < 130) continue; const n = P.vnoise(x * 0.42, y * 0.5, seed); if (n > 0.5) px1(q, x, y, P.pick(sn, 0.44 + (n - 0.5) * 1.5, x, y)); } P.paste(g, q); };
  // 樹枝上的雪：tree(q) 先把樹畫在透明畫紙上，每一截朝上的邊積一層，粗的枝厚、細的枝薄，斷斷續續；陡的地方掛不住。keep 越大雪越少、fine 越大細枝上的雪越少；wind 是風把雪吹黏在樹幹 side 那一邊有多厚
  const snowyTree = (g, sn, o, tree) => {
    if (!sn) { tree(g); return; }
    const { seed = 1, keep = 0.3, thick = 1, fine = 0, wind = 0, side = -1 } = o, q = P.sheet(tree), a = q.getImageData(0, 0, 320, 180).data, on = (x, y) => x >= 0 && x < 320 && y >= 0 && y < 180 && a[(y * 320 + x) * 4 + 3] > 130;
    const edge = (x, y) => { for (let k = 0; k < 5; k++) { if (on(x, y + k) && !on(x, y + k - 1)) return k; if (on(x, y - k) && !on(x, y - k - 1)) return -k; } return 9; };
    for (let x = 0; x < 320; x++) for (let y = 0; y < 180; y++) {
      if (!on(x, y) || on(x, y - 1)) continue; const l = edge(x - 2, y), r = edge(x + 2, y), st = l > 8 && r > 8 ? 0 : l > 8 || r > 8 ? 2.4 : Math.abs(r - l), n = P.vnoise(x * 0.1 + y * 0.02, y * 0.06, seed); if (st > 5 || n < keep + (st > 3 ? 0.14 : 0)) continue;
      let run = 1; while (run < 16 && on(x, y + run)) run++; if (run < 3 && P.vnoise(x * 0.24, y * 0.2, seed + 3) < fine) continue; const h = Math.max(1, Math.round(Math.min(3.4, 0.5 + run * 0.24) * thick * (0.45 + n) * (st > 3 ? 0.6 : 1))), up = run > 2 && (run < 5 || n > 0.62) ? 1 : 0;
      for (let k = -up; k < h; k++) px1(q, x, y + k, k === -up ? sn[(r < l - 1 && run > 5) || run < 3 ? 3 : 4] : k === h - 1 && h > 2 ? sn[1] : P.pick(sn, 0.72 - k / h * 0.24, x, y + k));
    }
    if (wind) for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { if (!on(x, y) || on(x + side, y)) continue; let run = 1; while (run < 9 && on(x - side * run, y)) run++; if (run < 9) continue; const n = Math.round((P.vnoise(x * 0.03, y * 0.09, seed + 5) - 0.36) * 2.2 * wind + (P.hash(y, 1, seed) - 0.5)); for (let k = 0; k < n; k++) px1(q, x - side * k, y, k === n - 1 && n > 1 ? sn[1] : P.pick(sn, 0.78 - k * 0.1, x - side * k, y)); }
    P.paste(g, q);
  };
  // 樹腳下積起來的雪，把根的尾巴埋住：x、y 是樹根的地方，w 是往兩邊多寬
  const snowSkirt = (g, sn, x, y, w, seed = 1) => { for (const [d, k] of [[0, 1], [3, 0.7]]) snowRidge(g, Math.round(x - w * k), Math.round(x + w * k), (i) => y + d - Math.max(0, P.vnoise(i * 0.09, d, seed) - 0.34) * 9 * Math.min(1, (w * k - Math.abs(i - x)) / 12), sn, { seed: seed + d, up: 1, th: 4 }); };
  // 蓋著雪的墳包：形狀跟 P.barrow 一樣，雪從頂上蓋到半腰（背光那邊薄），底下露出枯草和土；lx 光從哪邊來、cover 蓋掉多少
  const snowMound = (g, x, y, w, h, pal, sn, o = {}) => {
    const { seed = 1, lean = 0.06, bump = 0.3, lx = -1, cover = 0.74 } = o, N = P.vnoise, H = P.hash, top = (i) => { const u = (i / w) - lean, e = 1 - Math.pow(Math.abs(u) * 2, 2.3); return e <= 0 ? 0 : h * Math.pow(e, 0.62) * (0.92 + (N(i * 0.16, 1, seed) - 0.5) * bump); };
    x = Math.round(x); y = Math.round(y);
    for (let i = -Math.ceil(w * 0.6); i <= w * 0.6; i++) { const m = top(i); if (m < 1) continue; const sl = (top(i + 2) - top(i - 2)) * -lx, lim = m * cover * (0.56 + N(i * 0.11, 5, seed) * 0.8) + (sl > 0 ? 1.2 : -0.4);
      for (let j = 0; j < m; j++) { const e = m - j, X = x + i, Y = y - 1 - j; let t;
        if (e < lim) { t = 0.72 + sl * 0.05 - e / Math.max(3, lim) * 0.3 + (N(i * 0.13, j * 0.24, seed + 2) - 0.5) * 0.44; if (e <= 1) t = sl < -3 ? 0.7 : 0.98; else if (lim - e < 1 && lim > 2.4) t = 0.2; px1(g, X, Y, P.pick(sn, t, X, Y)); }
        else { t = 0.36 + sl * 0.05 + (N(i * 0.13, j * 0.2, seed + 2) - 0.5) * 0.42 - (j < 2 ? 0.16 : 0) - (e - lim < 1.4 ? 0.2 : 0); px1(g, X, Y, H(i, j, seed + 6) > 0.94 ? sn[1] : P.pick(pal, t, X, Y)); } }
      if (H(i, 5, seed) > 0.8 && h > 6) { const L = 1 + Math.round(H(i, 6, seed) * 2); for (let k = 0; k < L; k++) px1(g, x + i + (k > 1 ? 1 : 0), Math.round(y - m) - k, pal[k === L - 1 ? 4 : 2]); } }   // 頂上戳出來的枯草
  };
  // 雪裡露出來的枯草尖和石頭：近的大、遠的小；skip(x, y) 不長的地方、rock 石頭佔多少
  const snowTips = (g, n, y0, y1, grass, stone, sn, o = {}) => {
    const { seed = 5, hz = 74, skip, rock = 0.26 } = o, H = P.hash, L = []; for (let i = 0; i < n; i++) { const x = Math.round(H(i, 1, seed) * 320), y = Math.round(y0 + Math.pow(H(i, 2, seed), 0.8) * (y1 - y0)); if (!skip || !skip(x, y)) L.push([x, y, i]); } L.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of L) { const k = (y - hz) / (180 - hz);
      if (H(i, 3, seed) > rock) { P.bladeTuft(g, x, y, 2 + k * 7 * (0.4 + H(i, 5, seed) * 0.6), [grass[0], grass[1], grass[2], grass[3], grass[3], grass[4]], { n: 3 + Math.round(H(i, 6, seed) * 3), seed: i, snow: sn }); continue; }
      const w = 2 + Math.round(H(i, 4, seed) * 5 * k), h = 1 + Math.round(w * 0.36); for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) px1(g, x + a, y - b, stone[a > w * 0.6 ? 1 : b ? 3 : 2]); for (let a = 0; a < w - 1; a++) px1(g, x + a, y - h, sn[a > w * 0.6 ? 3 : 4]); px1(g, x + w, y, sn[0]); px1(g, x + w - 1, y + 1, sn[0]); }
  };
  // 冬天的石場地面：雪蓋住石粉地，車轍壓到看得見底，礦坑口吹出來的暖氣把門前那一片化開了；碎石片只露出大塊的
  const quarrySnow = (g, y0, pal, sn, rut) => {
    const way = [[36, 186], [92, 170], [150, 163], [206, 151], [252, 141], [280, 132]];
    snowDrift(g, y0, 180, sn, { seed: 5, hz: 74, soil: pal.slice(0, 5), bare: (x, y) => 1.5 - Math.hypot((x - 283) / 30, (y - 132) / 9), track: (x, y) => { const r = rut(x, y), q = (y - y0) / 50; return r < 1 + q * 3 ? 1 : r < 3 + q * 6 ? -0.8 : 0; }, tone: (x, y) => (y < y0 + 4 ? -0.12 : 0) });
    snowRidge(g, 0, 112, (x) => y0 + 2 + (P.vnoise(x * 0.06, 4, 8) - 0.5) * 3, sn, { seed: 12, up: 4, th: 3 }); snowRidge(g, 204, 262, (x) => y0 + 3 + (P.vnoise(x * 0.06, 4, 9) - 0.5) * 3, sn, { seed: 14, up: 4, th: 3 });   // 風吹到石壁腳下堆起來的雪
    snowSteps(g, way, sn, { hz: 74, gait: 17, big: 1.2, seed: 4 });   // 有人從這裡走進礦坑
    snowTips(g, 40, y0 + 5, 178, WITHERED.q1, pal, sn, { seed: 3, hz: 78, rock: 0.5, skip: (x, y) => rut(x, y) < 6 });
    P.lampLight(g, 180, 136, 36, { c: '#ffb050', k: 0.5, sq: 2.2 });   // 絞車上那盞燈照下來的一圈
  };
  // 雪裡露出來的石板：open 是 snowDrift 回傳的、way 是路面；石頭帶一點雪光，縫裡填著雪
  const snowPath = (g, y0, open, way, sn, o) => flagstones(g, y0, 180, (x, y) => (open(x, y) && way(x, y) > -0.1 ? 2 : 0), { moss: 0, gap: sn[2], pal: TOMB.path.map((v) => P.mix(v, sn[1], 0.22)), tone: (x, y) => (open(x, y - 1) ? 0.1 : -0.18), ...o });
  // 墓園入口的雪地：石板路讓人踩過，露出一塊一塊；石燈腳下化開一圈；一步一個坑的腳印穿過牌坊往墳堆裡去
  const graveyardSnow = (g, sn, way) => {
    const lamps = [[112, 142], [208, 142]], open = snowDrift(g, 130, 180, sn, { seed: 11, hz: 74, soil: ['#15171f', '#22252e', '#33363e', '#484a50', '#62625e'], inside: (x, y) => y > 131 + (P.vnoise(x * 0.09, 2, 7) - 0.5) * 4, bare: (x, y) => Math.max(way(x, y) > 0.2 ? 0.5 + (P.vnoise(x * 0.036, y * 0.07, 34) - 0.5) * 0.9 - Math.max(0, x - 154) * 0.016 : 0, ...lamps.map(([a, b]) => 1.3 - Math.hypot((x - a) / 13, (y - b) / 4.2))) });
    snowPath(g, 131, open, way, sn, { seed: 5, vx: 160 });
    snowSteps(g, [[212, 190], [202, 172], [189, 158], [177, 147], [169, 137], [165, 130]], sn, { gait: 11, big: 1.2, seed: 6 });
    for (const [x, y] of lamps) P.lampLight(g, x, y - 1, 28, { c: '#48c884', k: 0.34, sq: 2.4 });
  };
  // 壓著雪的石牌坊：屋頂蓋到只剩一排瓦口，枋頭、斗拱上各積一層，簷下掛冰柱
  const snowyPaifang = (g, cx, y, pal, sn) => {
    const q = P.sheet((k) => paifang(k, cx, y, pal, { snow: sn, moss: 0.1 })), a = q.getImageData(0, 0, 320, 180).data, on = (X, Y) => X >= 0 && X < 320 && Y >= 0 && Y < 180 && a[(Y * 320 + X) * 4 + 3] > 130, N = P.vnoise;
    for (const [x0, x1, t0, t1, k] of [[-56, 56, -99, -78, 0.66], [-91, -36, -61, -48, 0.62]]) for (let x = cx + x0; x < cx + x1; x++) { let Y = y + t0; while (Y < y + t1 && !on(x, Y)) Y++; const n = (y + t1 - Y) * (k + (N(x * 0.13, 4, 3) - 0.5) * 0.5); for (let j = 0; j < n; j++) if (on(x, Y + j)) px1(q, x, Y + j, P.pick(sn, j === 0 ? 0.99 : n - j < 1.5 ? 0.24 : 0.8 - j / n * 0.36 + (N(x * 0.2, (Y + j) * 0.4, 6) - 0.5) * 0.4 - (x > cx + 30 ? 0.12 : 0), x, Y + j)); }
    const eave = (t) => (x) => { let Y = y + t, n = 0; while (n < 5 && !on(x, Y)) { Y++; n++; } if (n > 4) return NaN; for (n = 0; n < 6 && on(x, Y); n++) Y++; return n > 5 ? NaN : Y; };   // 從 t 那一列往下找到簷口的底
    iceDrips(q, [[cx - 44, cx + 48, eave(-79), 7, 0.4], [cx - 88, cx - 38, eave(-49), 6, 0.34], [cx - 28, cx + 28, eave(-45), 7, 0.3]], sn, 3); P.paste(g, q);
  };

  // 墓園深處山腳的雪地：石板路露出一半，腳印一路往石階上去
  const tierSnow = (g, sn, foot, way, cx) => {
    const open = snowDrift(g, 128, 180, sn, { seed: 21, hz: 74, inside: (x, y) => y >= foot(x), soil: ['#15171f', '#22252e', '#33363e', '#484a50', '#62625e'], bare: (x, y) => (way(x, y) > 0.1 ? 0.12 + Math.min(1, (way(x, y) - 0.1) / 0.8) * 0.5 + (P.vnoise(x * 0.036, y * 0.07, 33) - 0.5) * 0.8 : 0), tone: (x, y) => (y < foot(x) + 4 ? -0.24 : 0) });
    snowPath(g, 132, open, way, sn, { seed: 8, vx: cx });
    snowSteps(g, [[84, 190], [98, 172], [112, 158], [128, 147], [143, 138], [147, 134]], sn, { gait: 11, big: 1.2, seed: 8 });
    snowTips(g, 44, 138, 180, WITHERED.g1, TOMB.stone, sn, { seed: 6, skip: (x, y) => way(x, y) > 0.2 });
  };
  // 雪被扒開的一個淺窩：上沿背光、下沿亮，窩底露一點土
  const snowHollow = (g, sn, x, y, w, soil) => { for (let j = -4; j <= 4; j++) for (let i = -w - 1; i <= w + 1; i++) { const d = (i / w) ** 2 + (j / 3) ** 2 + (P.vnoise((x + i) * 0.3, (y + j) * 0.5, 7) - 0.5) * 0.7; if (d < 0.9) px1(g, x + i, y + j, P.pick([soil[0], soil[1], sn[0], soil[2], sn[1]], 0.3 + j * 0.09 + (P.hash(x + i, y + j, 5) - 0.5) * 0.3, x + i, y + j)); else if (d < 1.5 && j > 0) px1(g, x + i, y + j, sn[4]); } };
  // 亂葬崗的雪地：從右上照下來的血月把雪坡染成暗紅，雪薄的地方露出土
  const moundSnow = (g, sn, soil) => { snowDrift(g, 98, 180, sn, { hz: 82, seed: 31, lx: 1, soil: soil.slice(0, 5), base: 0.5, amp: 2.6, bare: (x, y) => (y > 138 ? 0.04 + (P.vnoise(x * 0.022, y * 0.06, 35) - 0.5) * 1.1 : 0.06) }); snowSteps(g, [[74, 190], [96, 172], [124, 162], [148, 156], [166, 150]], sn, { hz: 74, gait: 15, big: 1.25, seed: 9 }); };
  // 幽林霧裡的那道雪坡：從左邊的樹縫往右鼓起來，坡頂後面就是林子，有一串腳印翻過坡頂進去了
  const forestBank = (g, sn) => {
    const top = (x) => 132 - 25 * Math.exp(-(((x - 208) / 52) ** 2)) - 7 * Math.exp(-(((x - 60) / 40) ** 2)) + (P.vnoise(x * 0.07, 3, 9) - 0.5) * 2.4;
    tonePaint(g, 0, 100, 320, 142, sn, (x, y) => { const t = top(x), d = y - t; if (d < 0) return null; const sl = top(x + 3) - top(x - 3); return d < 1.6 ? 0.99 : 0.92 - sl * 0.08 - d * 0.024 + (P.vnoise(x * 0.05 + y * 0.12, y * 0.1, 17) - 0.5) * 0.46 + (P.vnoise(x * 0.18, y * 0.4, 18) - 0.5) * 0.14; });
    snowSteps(g, [[164, 136], [172, 128], [186, 119], [204, 107]], sn, { hz: 62, gait: 9, big: 1.1, seed: 5, deep: P.shade(sn[0], -0.2) });
  };
  // 幽林的雪地：小路踩成一道淺溝，一步一個坑；旁邊一串野狗的爪印
  const forestSnow = (g, sn, land, way) => {
    snowDrift(g, 130, 180, sn, { seed: 9, hz: 88, inside: land, base: 0.56, track: (x, y) => Math.max(0, Math.min(1, way(x, y))) * 0.45 * P.vnoise(x * 0.09, y * 0.16, 41), tone: (x, y) => (land(x, y - 3) ? 0 : -0.08) });
    snowSteps(g, [[150, 188], [158, 172], [176, 158], [180, 148], [170, 138], [165, 134]], sn, { hz: 80, gait: 11, big: 1.2, seed: 5 });
    P.pawPrints(g, [[118, 178, 140, 160, 204, 156, 9], [204, 156, 226, 152, 262, 160, 7]], sn[0], sn[4]);
  };

  // ———— 孤峰劍冢 ————
  // 山石、積雪的顏色：每一層都用同一套；blades 把一批劍由遠到近畫好
  const CLIFF = ['#0e1424', '#1b263c', '#2c3b56', '#435673', '#647b9b', '#9ab0cb'], PEAKSNOW = ['#4a5c7e', '#6c82a4', '#93a9c8', '#bfd0e4', '#f0f6fe'], FARSNOW = '#7e96b8', CORDS = [['#2a1a1a', '#5c3a34', '#8a6050'], ['#1a2030', '#34486a', '#5c7898'], ['#22202a', '#4a4654', '#767080']], TASSEL = ['#a83a34', '#8c5648', '#5a7494', '#a89c90'];
  const blades = (g, L) => { L.sort((a, b) => a[1] - b[1]); for (const [x, y, len, o] of L) P.oldSword(g, x, y, len, Object.assign({ snow: PEAKSNOW, cord: CORDS[(o.seed || 1) % 3] }, o)); };
  // 隨便一把舊劍的樣子：k 是近還是遠（0 最遠、1 最近）；遠的護手也鏽黑了，不會一片金光
  const OLDBRASS = ['#1c1814', '#37301f', '#574a30', '#7a6844', '#9c885e', '#c4b288'], anyBlade = (i, seed, k, o = {}) => { const q = (n) => P.hash(i, n, seed), kd = q(1), big = q(2) > 0.84 ? 1.45 : 1, w = (1 + k * 2.6) * (0.8 + q(3) * 0.5) * big; return [Math.round((7 + k * 21) * (0.75 + q(4) * 0.6) * big), Object.assign({ a: (q(5) - 0.5) * (0.4 + q(6) * 0.8), w, kind: kd > 0.88 ? 'tip' : kd > 0.7 ? 'stump' : kd > 0.56 && k > 0.4 ? 'dao' : 'jian', rust: 0.15 + q(7) * 0.65, seed: i * 7 + seed, brass: k < 0.4 || q(10) > 0.5 ? OLDBRASS : undefined, tassel: q(8) > 0.76 ? [TASSEL[Math.floor(q(9) * 4)], Math.round(3 + w * 2), 1] : null }, o)]; };
  // 岩地上蓋著薄雪：cover 蓋掉多少
  const rockSnow = (g, y0, inside, o = {}) => { const { seed = 4, hz = 84, cover = 0.5, pal = CLIFF.slice(1, 6), sn = PEAKSNOW, tone, y1 = 180 } = o;
    for (let y = y0; y < y1; y++) { const k = Math.max(0.16, (y - hz) / (180 - hz)); for (let x = 0; x < 320; x++) { if (inside && !inside(x, y)) continue; const a = (x - 160) / k, b = 90 / k, n = P.vnoise(a * 0.03, b * 0.11, seed) * 0.72 + P.vnoise(a * 0.11, b * 0.34, seed + 1) * 0.28, up = P.vnoise(a * 0.03, (b + 0.5) * 0.11, seed) * 0.72 + P.vnoise(a * 0.11, (b + 0.5) * 0.34, seed + 1) * 0.28, e = n - (1 - cover);
      const fine = (P.vnoise(a * 0.24, b * 0.7, seed + 2) - 0.5) * 0.22 + (P.hash(x, y, seed + 3) - 0.5) * 0.08; if (e > 0) px1(g, x, y, P.pick(sn, 0.56 + fine + Math.max(-0.2, Math.min(0.2, (n - up) * 5)) - (e < 0.035 ? 0.24 : 0) + (tone ? tone(x, y) : 0), x, y)); else px1(g, x, y, P.pick(pal, 0.4 + fine * 1.5 + (P.vnoise(a * 0.08, b * 0.2, seed + 4) - 0.5) * 0.4 - (e > -0.03 ? 0.2 : 0) + (tone ? tone(x, y) : 0), x, y)); } } };
  // 馱碑的石龜和雕雲紋的碑，頂上積雪；腳底中央 (x, y)，字另外畫
  const swordStele = (g, x, y) => { const S = ['#232a3a', '#3a4356', '#566077', '#788399', '#a0abbd', '#d2dae4'];
    P.shadow(g, x + 2, y, 32, 3, 0.6); P.sculpt(g, x, y, 1, [['b', -27, -3.4, 27, 0, 0, 1], ['e', -14, -4, 6, 3, 1, 3], ['e', 15, -4, 6, 3, 1, 3], ['e', 0, -9.4, 21, 8.4, 0, 8, { tex: (u, v) => { const a = ((u / 8 + (Math.floor(v / 5) & 1) * 0.5) % 1 + 1) % 1, b = ((v / 5) % 1 + 1) % 1; return a < 0.14 || b < 0.2 ? -0.24 : 0.06; } }], ['c', -19, -8, 4.2, -26, -13.4, 3.6, 3], ['c', -26, -13.4, 3.6, -31, -12.4, 2.6, 3.6], ['c', 20, -7, 1.6, 26, -5, 1, 2],
      ['b', -12.4, -58, 12.4, -13, 8, 1.6], ['p', [[-16.4, -57], [-17, -66], [-12, -72], [12, -72], [17, -66], [16.4, -57]], 9, 3, 0.9, { tex: (u, v) => { const a = Math.hypot((Math.abs(u) - 8) * 0.8, v + 64.4), th = Math.atan2(v + 64.4, Math.abs(u) - 8); return Math.sin(a * 1.5 + th) > 0.2 ? 0.12 : -0.18; } }]], S, { seed: 4, snow: PEAKSNOW, cuts: [[12.6, -34, 2.4], [-12.8, -20, 2]], lines: [[[-10, -55], [-10, -16], 0.16], [[10, -55], [10, -16], 0.16], [[4, -56], [7, -48], [5, -42], 0.26], [[-29.6, -14], [-28.6, -14], 0.5]] }); };
  // ———— 虎牢古關 ————
  // 荒原的乾土色
  const EARTH = ['#1c0f0c', '#311c14', '#4a2d1e', '#66432c', '#87603f', '#ab8258'];
  // 滾滾的濃煙：puffs [[x, y, 半徑]…] 一團一團連成一片，邊緣扭來扭去；靠火 (fx, fy) 的那一面是紅的，thin(x, y) 給 0～1 就是散掉多少
  const billow = (g, puffs, o = {}) => {
    const { pal = ['#170a0b', '#291413', '#43211d', '#653025', '#96482a', '#d8823e'], seed = 3, fx = 160, fy = 14, reach = 130, thin } = o, W = 330, H = {};
    const top = (x, y) => { const k = (y + 40) * W + x; if (H[k] !== undefined) return H[k]; const a = x + (P.vnoise(x * 0.075, y * 0.1, seed) - 0.5) * 13 + (P.vnoise(x * 0.22, y * 0.27, seed + 1) - 0.5) * 6, b = y + (P.vnoise(x * 0.075 + 40, y * 0.1, seed + 2) - 0.5) * 10 + (P.vnoise(x * 0.22, y * 0.27 + 30, seed + 3) - 0.5) * 5; let s = 0; for (const [px, py, r] of puffs) { const u = (a - px) / r, v = (b - py) / (r * 0.86), d = u * u + v * v; if (d < 1) s += Math.pow(Math.sqrt(1 - d) * r, 5); } return (H[k] = Math.pow(s, 0.2)); };
    const X0 = Math.max(0, Math.floor(Math.min(...puffs.map((q) => q[0] - q[2] - 10)))), Y1 = Math.min(180, Math.ceil(Math.max(...puffs.map((q) => q[1] + q[2] + 8))));
    for (let y = 0; y < Y1; y++) for (let x = X0; x < 320; x++) {
      const h = top(x, y); if (h <= 0.01) continue; const e = Math.min(1, h / 5), t0 = thin ? thin(x, y) : 0; if (e * (1 - t0 * 0.55) + 0.12 < bay(x, y)) continue;
      const nx = top(x - 2, y) - top(x + 2, y), ny = top(x, y - 2) - top(x, y + 2), n = Math.hypot(nx, ny, 3.4), w = Math.max(0, 1 - Math.hypot(x - fx, (y - fy) * 1.6) / reach), dx = fx - x, dy = fy + 8 - y, D = Math.hypot(dx, dy) || 1;
      const face = -(nx * dx + ny * dy) / D / n * -1, sky = -(-nx * 0.4 - ny * 0.8) / n * -1; px1(g, x, y, P.pick(pal, Math.max(0.02, Math.min(0.99, 0.3 + sky * 0.2 * (1 - w) + face * (0.14 + w * 0.4) + w * 0.2 - (1 - e) * 0.08)), x, y));
    }
  };
  // 夯土外面包磚的牆面：磚掉了的地方露出一層一層的夯土。inside 範圍、fire(x, y) 火光 0～1
  const WALLC = ['#1e1212', '#38221d', '#55372c', '#76503d', '#986c50', '#bd9068'], WALLHOT = ['#2c140c', '#58260f', '#924718', '#cc7828', '#f4b04a', '#ffe6a0'], MUDC = ['#2a1610', '#472818', '#6a4024', '#8e5c34', '#ae7a48', '#cc9c66'];
  //   snow 給 0～1 是冬天：磚掉了的缺口下緣、凸出來的磚頂上卡著雪
  const rammed = (g, x0, y0, x1, y1, o = {}) => { const { seed = 4, bw = 13, bh = 6, inside, fire: fr, tone, wear = 0.5, pal = WALLC, hot = WALLHOT, mud = MUDC, snow = 0 } = o, was = snow ? new Uint8Array(320) : null;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (inside && !inside(x, y)) continue; const r = Math.floor((y - y0) / bh), a = (x + (r & 1) * bw / 2) / bw, b = Math.floor(a), fx = (a - b) * bw, fy = (y - y0) - r * bh, q = P.hash(b, r, seed), n = P.vnoise(x * 0.055, y * 0.07, seed + 1) * 0.7 + P.vnoise(x * 0.17, y * 0.17, seed + 2) * 0.3, cell = n + (P.hash(b, r, seed + 7) - 0.5) * 0.1 > 1 - wear * 0.8; let t, p = pal;
      if (cell) { p = mud; const s = (y + P.vnoise(x * 0.06, y * 0.1, seed + 3) * 5) / 4.4, f = s - Math.floor(s); t = 0.4 + (f < 0.24 ? -0.2 : f > 0.8 ? 0.12 : 0) + (P.hash(Math.floor(s), 3, seed) - 0.5) * 0.24; if (n < 1 - wear * 0.8 + 0.03) t -= 0.2; } else { t = 0.46 + (q - 0.5) * 0.26; if (fy < 1 || fx < 1) t = 0.12; else if (fy < 2 || fx < 2) t += 0.14; else if (fy > bh - 1.6) t -= 0.1; if (P.hash(b, r, seed + 5) > 0.95) t -= 0.28; }
      t += (P.vnoise(x * 0.2, y * 0.2, seed + 6) - 0.5) * 0.26 + (tone ? tone(x, y) : 0); const w = fr ? fr(x, y) : 0; lit(g, x, y, Math.max(0, Math.min(0.99, t + w * 0.12)), w, p, hot);
      if (snow) { const up = was[x]; was[x] = cell ? 1 : 0; if (!cell && up && P.vnoise(x * 0.3, r, seed + 9) > 0.3) { lit(g, x, y, 0.62, w, RSNOW, RWARM); lit(g, x, y - 1, 0.84, w, RSNOW, RWARM); } else if (!cell && fy >= 1 && fy < 2 && P.hash(b, r, seed + 11) < snow * 0.7 && P.vnoise(x * 0.34, r * 3, seed + 12) > 0.42) lit(g, x, y, 0.66 + (q - 0.5) * 0.3, w, RSNOW, RWARM); } } };
  // 牆頭的垛口：x0～x1 每 15 格一個，t(x) 是牆頭的高低，skip 缺掉幾成；中間一道箭孔
  const merlons = (g, x0, x1, t, o = {}) => { const { seed = 1, skip = 0, pal = WALLC, fire, tone = 0, snow } = o; for (let x = x0; x < x1 - 9; x += 15) { if (P.hash(x, 4, seed) < skip) continue; const y = Math.round(t(x + 5)); rammed(g, x, y - 9, x + 10, y + 2, { seed: x, bw: 10, bh: 5, wear: 0, pal, fire, snow, tone: (i, j) => tone + (j < y - 8 ? 0.4 : i > x + 8 ? -0.18 : 0) }); g.fillStyle = '#170a0a'; g.fillRect(x + 4, y - 6, 2, 4); } };
  Object.assign(P, { rammed, merlons, skullAt, warBone: bone, lavaShore });   // 中軍帳（art-09 的 h5）、熔脈晶廊（art-07 的 q6b）也用
  // 射進地裡的箭、丟在地上的盾
  const arrowAt = (g, x, y, len, a, c = '#8a6242') => { const dx = Math.sin(a), dy = -Math.cos(a); for (let i = 0; i <= len; i++) { const X = Math.round(x + dx * i), Y = Math.round(y + dy * i); px1(g, X, Y, i > len - 4 ? (i & 1 ? '#e8dcc4' : '#a8785c') : c); if (i > len - 4 && len > 9) px1(g, X + (Math.abs(dx) > 0.7 ? 0 : 1), Y + (Math.abs(dx) > 0.7 ? 1 : 0), '#c8b49a'); } px1(g, Math.round(x), Math.round(y) + 1, '#140a08'); };
  const roundShield = (g, x, y, r, seed, tilt = 0.5) => {
    const R1 = ['#241008', '#5c3418', '#9a6428', '#d09c48', '#f4d488'], R2 = ['#2a0c0a', '#4c1612', '#7a241a', '#a63a26', '#c8583a'], cy = y - r * tilt, hole = P.hash(seed, 1) > 0.5, q = P.hash(seed, 2) * 6.28;
    P.shadow(g, x + 2, y + 1, r * 1.15, 2, 0.75);
    for (let j = -Math.ceil(r * tilt) - 1; j <= Math.ceil(r * tilt) + 2; j++) for (let i = -r - 1; i <= r + 1; i++) {
      const d = Math.hypot(i, j / tilt) / r, d2 = Math.hypot(i, (j - 2) / tilt) / r, X = Math.round(x + i), Y = Math.round(cy + j), L = 0.5 - (i + j / tilt) / r * 0.3;
      if (d > 1) { if (d2 <= 1) px1(g, X, Y, L < 0.45 ? '#160806' : '#3c1a10'); continue; }   // 盾的厚度
      if (hole && Math.hypot(i - Math.cos(q) * r * 0.86, (j / tilt - Math.sin(q) * r * 0.86)) < r * 0.3) { px1(g, X, Y, '#160a08'); continue; }   // 被砍掉的一角
      const t = L + (d > 0.8 ? 0.1 : d > 0.44 && d < 0.6 ? 0 : (P.vnoise(X * 0.5, Y * 0.5, seed) - 0.5) * 0.3);
      px1(g, X, Y, d > 0.8 ? P.pick(R1, t, X, Y) : d > 0.7 ? R2[0] : d < 0.17 ? '#fff0b8' : d < 0.32 ? P.pick(R1, t + 0.12, X, Y) : d < 0.42 ? R2[0] : d > 0.5 && d < 0.6 ? P.pick(R1, t - 0.12, X, Y) : P.pick(R2, t, X, Y));
    }
  };
  // 拒馬：一根橫木架著一排削尖的木樁
  const spikeBar = (g, x, y, n = 3) => {
    const W = ['#1c0f0a', '#4a2c1a', '#7c5230', '#ac7c4c', '#dcb484'], ln = (x0, y0, x1, y1, a, b, c) => { const m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= m; k++) { const X = Math.round(x0 + (x1 - x0) * k / m), Y = Math.round(y0 + (y1 - y0) * k / m), tip = k > m - 4; px1(g, X - 1, Y, tip ? W[4] : a); px1(g, X, Y, tip ? '#f4e0b8' : b); if (!tip || k < m - 2) px1(g, X + 1, Y, c); } };
    P.shadow(g, x + 1, y + 1, n * 6 + 6, 3, 0.7);
    for (let i = 0; i < n; i++) { const c = x + (i - (n - 1) / 2) * 10; ln(c + 7, y, c - 7, y - 19, W[2], W[1], W[0]); }
    for (let i = -n * 5 - 4; i <= n * 5 + 4; i++) { px1(g, x + i, y - 11, W[3]); px1(g, x + i, y - 10, W[2]); px1(g, x + i, y - 9, W[1]); px1(g, x + i, y - 8, W[0]); }
    for (let i = 0; i < n; i++) { const c = x + (i - (n - 1) / 2) * 10; ln(c - 7, y + 1, c + 7, y - 19, W[3], W[2], W[0]); px1(g, c - 1, y - 10, '#c8a878'); px1(g, c + 1, y - 9, '#8a6a48'); }
  };
  // ———— 虎牢古關的冬天（2026-12-29）————
  // 血月底下的雪：暗的地方是紫的，亮的地方帶一點月亮的紅；RWARM 是被火照到的雪，RMOON 是正對著紅月亮的那一片，RICE 是冰柱
  const RSNOW = ['#241b3e', '#3a2f58', '#584a6e', '#7e6882', '#aa8a96', '#e2bcb4'], RWARM = ['#30214a', '#58365a', '#905a62', '#cc8a6c', '#f6c294', '#fff2d8'], RMOON = ['#341a38', '#582c4c', '#84495a', '#b06c68', '#da9a88', '#ffd4ba'], RICE = ['#5a4260', '#a07c8e', '#dcb6b4', '#ffe8dc'];
  // 積在東西上面的雪：q 是一張透明的畫紙，每一個朝上的邊都蓋雪，寬的地方厚、細的地方只有一格，兩頭收圓。d 最厚幾格、gap 露出多少、dry(x, y) 被火烤掉多少
  const capSnow = (q, o = {}) => {
    const { x0 = 0, x1 = 320, y0 = 1, y1 = 180, d = 2, seed = 1, gap = 0.2, pal = RSNOW, hot = RWARM, fire: fr, dry } = o, D = q.d, L = [];
    const solid = (x, y) => x >= 0 && x < 320 && y >= 0 && y < 180 && D[(y * 320 + x) * 4 + 3] > 200, edge = (x, y) => solid(x, y) && !solid(x, y - 1);
    const run = (x, y, s) => { let n = 0; for (let i = 1; i < 6; i++) { const m = [0, -1, 1].find((v) => edge(x + s * i, y + v)); if (m === undefined) break; y += m; n++; } return n; };
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (!edge(x, y)) continue; const n = P.vnoise(x * 0.17, y * 0.13, seed); if (n < gap || (dry && dry(x, y) > P.vnoise(x * 0.36, y * 0.3, seed + 5))) continue;
      const a = run(x, y, -1), b = run(x, y, 1), w = a + b + 1; L.push([x, y, Math.max(1, (w < 3 ? 1 : w < 6 ? Math.min(2, d) : Math.round(d * (0.55 + n * 0.8))) - (Math.min(a, b) === 0 && w > 2 ? 1 : 0))]);
    }
    for (const [x, y, h] of L) { for (let j = 0; j < h; j++) { const Y = y - h + 1 + j; lit(q, x, Y, h === 1 ? 0.76 : j === 0 ? 0.9 : 0.74 - j / h * 0.4, fr ? fr(x, Y) : 0, pal, hot); } if (h > 1 && solid(x, y + 1)) { q.globalAlpha = 0.4; px1(q, x, y + 1, '#0e0716'); q.globalAlpha = 1; } }
  };
  // 會積雪的東西：平常直接畫上去；冬天先畫在透明的畫紙上，蓋好雪再貼（東西的影子換成紫的，在雪上才不會一塊黑）
  const snowed = (g, sn, paint, o) => {
    if (!sn) return paint(g);
    const q = P.sheet(paint), D = q.d; for (let i = 3; i < D.length; i += 4) if (D[i] && D[i] < 200) { D[i - 3] = 30; D[i - 2] = 16; D[i - 1] = 44; D[i] *= 0.85; }
    capSnow(q, o); P.paste(g, q);
  };
  // 屋頂上的雪（跟 P.roof 同一條曲線）：上面厚厚一層，越靠近屋簷越薄，看得到一壟一壟的瓦；cover 蓋到屋面的幾成
  const roofSnow = (g, cx, y, w, h, o = {}) => {
    const { ridge = w * 0.5, lift = 5, seed = 1, cover = 0.74, lx = 1, pal = RSNOW, hot = RWARM, fire: fr } = o, hw = Math.round(w / 2), N = P.vnoise, put = (X, Y, t) => lit(g, X, Y, Math.max(0, Math.min(0.99, t)), fr ? fr(X, Y) : 0, pal, hot);
    for (let dx = -hw; dx <= hw; dx++) {
      const a = Math.abs(dx), up = lift * Math.pow(a / hw, 5), t = Math.max(0, (a - ridge / 2) / (hw - ridge / 2)), top = Math.round(y - 2 - (h - 2) * Math.pow(1 - t, 1.75) - up), bot = Math.round(y - up), X = cx + dx, rib = (dx + 300) % 3, n = N(X * 0.075, 3, seed), lim = cover + (n - 0.5) * 0.7 + (rib === 1 ? 0.05 : rib === 2 ? -0.1 : 0), H = Math.max(1, bot - top);
      for (let py = top - (t > 0 && t < 0.97 && N(X * 0.2, 4, seed) > 0.3 ? 1 : 0); py < bot; py++) {
        const v = (py - top) / H; if (v >= lim) continue;
        put(X, py, v + 1 / H >= lim ? 0.24 : 0.8 - v * 0.4 + [0.09, 0, -0.17][rib] * Math.min(1, v * 4) + (dx * lx > 0 ? 0.05 : -0.07) + (N(X * 0.14, py * 0.3, seed + 2) - 0.5) * 0.22);
      }
      if (N(X * 0.13, 7, seed) > 0.44) { put(X, bot - 1, 0.84); put(X, bot, 0.52); }   // 簷口還掛著一條
    }
    const r2 = Math.round(ridge / 2), ry = y - h; if (!o.skirt) for (let x = cx - r2; x <= cx + r2; x++) { const n = N(x * 0.15, 9, seed); if (n < 0.24) continue; put(x, ry - 3, 0.92); if (n > 0.55) { put(x, ry - 4, 0.92); put(x, ry - 3, 0.66); } if (n > 0.4) put(x, ry - 2, 0.42); }
  };
  // 垂下來的冰柱：x0～x1 之間隔幾格一根、長短不一，at(x) 是從哪個高度往下掛；火光照得到的那幾根是亮的
  const icicles = (g, x0, x1, at, o = {}) => {
    const { seed = 1, gap = 5, len = 6, skip = 0.28, fire: fr } = o;
    for (let i = 0; x0 + i * gap < x1; i++) {
      if (P.hash(i, 1, seed) < skip) continue; const x = Math.round(x0 + i * gap + P.hash(i, 2, seed) * (gap - 1)), y = Math.round(at(x)), n = Math.max(2, Math.round(len * (0.25 + Math.pow(P.hash(i, 3, seed), 1.6) * 0.9))), f = fr ? fr(x, y + n / 2) : 0;
      for (let k = 0; k < n; k++) { const c = RICE[k === 0 ? 1 : k > n - 2 ? 3 : 2]; px1(g, x, y + k, f > 0.12 ? P.mix(c, '#ffd890', Math.min(0.8, f)) : c); if (n > 3 && k < n * 0.45) px1(g, x + 1, y + k, f > 0.12 ? P.mix(RICE[1], '#e08838', Math.min(0.8, f)) : RICE[k ? 0 : 1]); }
    }
  };
  // 券洞上的雪：石券突出來的那一圈積著薄薄一層，洞口裡面垂著冰柱。cx、y、w、h 跟 P.gateArch 一樣
  const archSnow = (g, cx, y, w, h, o = {}) => {
    const { seed = 1, len = 7, fire: fr } = o, r = w / 2, sy = y - h + r;
    for (let x = Math.round(cx - r * 0.86); x <= cx + r * 0.86; x++) { const Y = Math.round(sy - Math.sqrt((r + 4.4) ** 2 - (x - cx) ** 2)), n = P.vnoise(x * 0.24, 2, seed); if (n < 0.26) continue; lit(g, x, Y, 0.56, fr ? fr(x, Y) : 0, RSNOW, RWARM); if (n > 0.4) lit(g, x, Y - 1, 0.88, fr ? fr(x, Y) : 0, RSNOW, RWARM); }
    if (len) icicles(g, cx - r * 0.72, cx + r * 0.72, (x) => sy - Math.sqrt(Math.max(0, (r - 1) ** 2 - (x - cx) ** 2)), { seed, gap: 4, len, fire: fr });
  };
  // 積在地上的雪：蓋在畫好的地面上。top(x) 是雪面最上緣（牆腳堆得高），way(x, y) 是踩掉、烤化了多少（過了 0.5 就露出底下的地），
  //   deep 是雪有多厚（路兩邊看得到雪的切面，近的地方厚），base 是牆腳那條線，lx 是月光從哪一邊來
  const snowLie = (g, y0, o = {}) => {
    const { hz = 76, seed = 3, top, way, deep = 3, base = 128, lx = 1, fire: fr, tone, pal = RSNOW, hot = RWARM, slush = 0.7, wet = 0.24, wave = 1 } = o, N = P.vnoise, W = 320, H = 180 - y0, on = new Uint8Array(W * H), hi = new Float32Array(W * H), K = (y) => Math.max(0.16, (y - hz) / (180 - hz)), tp = Array.from({ length: W }, (_, x) => (top ? top(x) : y0));
    for (let y = y0; y < 180; y++) { const k = K(y), b = 60 / k; for (let x = 0; x < W; x++) {
      const i = (y - y0) * W + x, a = (x - 160) / k, bend = (N(a * 0.012, b * 0.02, seed + 3) - 0.5) * 3, r = N(a * 0.017 + bend * 0.4, b * 0.052 + bend, seed);
      hi[i] = (1 - Math.abs(r * 2 - 1)) * 0.8 + N(a * 0.03, b * 0.08, seed + 1) * 0.6 + N(a * 0.11, b * 0.3, seed + 2) * 0.1;   // 風吹出來的一道道雪稜
      if (y < tp[x]) { on[i] = 2; continue; } const w = way ? way(x, y) : 0; on[i] = w <= 0 || w + (N(a * 0.07, b * 0.24, seed + 5) - 0.5) * 0.4 + (N(a * 0.3, b, seed + 6) - 0.5) * 0.1 < 0.5 ? 1 : 0;
    } }
    const bare = (x, y) => x >= 0 && x < W && y >= y0 && y < 180 && on[(y - y0) * W + x] === 0, h = (x, y) => hi[(Math.max(y0, Math.min(179, y)) - y0) * W + Math.max(0, Math.min(319, x))];
    for (let y = y0; y < 180; y++) { const k = K(y), e = Math.max(1, Math.round(deep * k)), b = 60 / k; for (let x = 0; x < W; x++) {
      const i = (y - y0) * W + x, f = fr ? fr(x, y) : 0; if (on[i] === 2) continue; const a = (x - 160) / k;
      if (on[i] === 0) {   // 露出來的地：又濕又冷，踩實的髒雪一塊一塊黏在上面，靠雪的那一邊有影子
        const sh = !bare(x, y - 1) || !bare(x, y - 2), s = N(a * 0.12, b * 0.5, seed + 8);
        if (s > slush && !sh) { lit(g, x, y, 0.22 + (s - slush) * 1.1 + (N(a * 0.4, b * 1.4, seed + 9) - 0.5) * 0.24, f, pal, hot); continue; }
        g.globalAlpha = sh ? 0.55 : wet; px1(g, x, y, '#120a1e'); g.globalAlpha = 1; continue;
      }
      const side = Math.max(1, Math.round(e * 0.9)); let t = 0, q = 0, s = 0, n = 99; for (let j = 1; j <= e; j++) if (bare(x, y + j)) { q = j; break; }
      for (let j = 1; j <= side; j++) { if (bare(x + j, y)) { s = 1; n = j; break; } if (bare(x - j, y)) { s = -1; n = j; break; } }
      if (q && q < n) t = 0.08 + (q - 1) / e * 0.24;   // 朝著我們的切面，在影子裡
      else {
        if (s) t = (s * lx > 0 ? 0.36 + n / side * 0.26 : 0.03 + n / side * 0.16) + (N(a * 0.1, y * 0.55, seed + 10) - 0.5) * 0.14;   // 路兩旁的切面：對著月亮的亮、背著的暗
        else {
          const dx = (h(x - 3 * lx, y) - h(x + 3 * lx, y)) * Math.pow(k, 0.6), dy = (h(x, y + 2) - h(x, y - 2)) * Math.pow(k, 1.3), sl = (dx * 0.9 + dy * 2.2) * wave;
          t = 0.56 + Math.max(-0.36, Math.min(0.26, sl)) + (N(a * 0.05, b * 0.12, seed + 7) - 0.5) * 0.12; const rim = bare(x, y - 1) || (side > 1 && (bare(x + side + 1, y) || bare(x - side - 1, y))) ? 0.76 : bare(x, y - 2) || (side > 1 && (bare(x + side + 2, y) || bare(x - side - 2, y))) ? 0.64 : 0; if (t < rim) t = rim;   // 雪堆的邊上收一道亮邊
          const u = y - tp[x], z = base - tp[x]; if (y < base + 3 && z > 1) t += u < 1 ? 0.3 : (0.1 - u / (z + 3) * 0.3);   // 堆在牆腳的雪：頂上亮、朝我們的這面暗
        }
      }
      if (tone) t += tone(x, y); if (P.hash(x, y, seed + 4) > 0.993) t = 0.98; lit(g, x, y, Math.max(0, Math.min(0.99, t)), f, pal, hot);
    } }
  };
  // 埋住東西下半截的一小堆雪：中心 x、最寬 w、底 y、高 h
  const mound = (g, x, y, w, h, o = {}) => {
    const { seed = x, lx = 1, fire: fr, pal = RSNOW, hot = RWARM } = o; for (let i = -w; i <= w; i++) { const u = i / w, H = h * Math.sqrt(Math.max(0, 1 - u * u)) * (0.72 + P.vnoise((x + i) * 0.22, 1, seed) * 0.5), T = Math.round(y - H); for (let Y = T; Y <= y; Y++) { const v = (Y - T) / Math.max(1, y - T + 1); if (Math.abs(u) > 0.8 && bay(x + i, Y) < (Math.abs(u) - 0.8) * 4) continue; lit(g, x + i, Y, Y === T ? 0.88 : 0.66 - v * 0.24 + u * lx * 0.16 + (P.vnoise((x + i) * 0.3, Y * 0.5, seed) - 0.5) * 0.16, fr ? fr(x + i, Y) : 0, pal, hot); } }
  };
  // 踩進雪裡的腳印：一個一個深深的洞，洞緣對著月亮的那邊亮。L 是 [x, y, 大小]
  const holes = (g, L, o = {}) => { const { fire: fr, pal = RSNOW, hot = RWARM } = o; for (const [x, y, s] of L) { const a = Math.max(1, Math.round(s * 1.5)), b = Math.max(1, Math.round(s * 0.6)); for (let j = -b; j <= b + 1; j++) for (let i = -a; i <= a; i++) { const d = (i / (a + 0.4)) ** 2 + (j / (b + 0.4)) ** 2; if (j === b + 1) { if (Math.abs(i) < a) lit(g, x + i, y + j, 0.86, fr ? fr(x, y) : 0, pal, hot); } else if (d <= 1) lit(g, x + i, y + j, j < 0 ? 0.06 : 0.2, fr ? fr(x, y) * 0.5 : 0, pal, hot); } } };
  // 遠山的雪：從稜線往下蓋，順著山勢一道一道拖下去，中間露出石頭。ys 是 P.peaks 傳回來的稜線，at 是光在哪個 x
  const peakSnow = (g, ys, baseY, at, pal, seed = 1) => {
    for (let x = 0; x < 320; x++) {
      const top = ys[x], H = baseY - top; if (H < 6) continue; const sl = ys[Math.min(319, x + 3)] - ys[Math.max(0, x - 3)], dir = sl > 0 ? 1 : -1, face = (x < at ? 1 : -1) === dir ? 0.7 : 0.38, D = H * (0.26 + 0.5 * P.vnoise(x * 0.12, 1, seed));
      for (let y = top; y < Math.min(top + D, baseY - 8); y++) { const d = y - top, st = P.vnoise((x - dir * d * 0.6) * 0.19, d * 0.05 + 3, seed + 2); if (d > 1 && st < 0.16 + d / D * 0.46) continue; px1(g, x, y, P.pick(pal, Math.max(0, Math.min(0.99, face - d / D * 0.2 + (st - 0.5) * 0.5 + (d < 1 ? 0.2 : 0))), x, y)); }
    }
  };
  // 雪地上的影子：從 (x, y) 往 (dx, dy) 拖出去，越遠越淡；w 是粗細
  const castShade = (g, L) => { for (const [x, y, dx, dy, w = 1] of L) { const n = Math.round(Math.hypot(dx, dy)); for (let k = 0; k <= n; k++) { g.globalAlpha = 0.42 * (1 - k / (n + 4)); for (let i = 0; i < w; i++) px1(g, Math.round(x + dx * k / n), Math.round(y + dy * k / n) + i, '#170f34'); } g.globalAlpha = 1; } };
  // 從雪裡冒出來的枯草、半埋的碎磚
  const DRYGRASS = ['#24140e', '#43291a', '#664428', '#8a6238', '#b08a56'];
  const snowGrass = (g, L, o) => { for (const [x, y, n, h] of L) { P.tufts(g, [[x, y, n, h]], DRYGRASS, 6); mound(g, x, y + 2, Math.round(n * 0.7) + 1, 2, o); } };
  const snowBricks = (g, L, o = {}) => { for (const [x, y, w, h, r = 0] of L) { snowed(g, true, (q) => P.sculpt(q, x, y, 1, [['b', -w / 2, -h, w / 2, 1, 1.4, 1.2]], WALLC, { seed: x, rot: r }), { d: 2, gap: 0, seed: x, fire: o.fire, hot: o.hot || RWARM }); mound(g, x + 1, y + 2, Math.round(w * 0.7), 3, o); } };
  // 古關殘道的冬天：門樓上的雪和冰柱
  const h1TowerSnow = (g) => {
    roofSnow(g, 160, 53, 124, 19, { ridge: 64, lift: 7, seed: 5, cover: 0.72 }); icicles(g, 100, 206, (x) => 55 - 7 * Math.pow(Math.abs(x - 160) / 62, 5), { seed: 2, len: 7, gap: 5 });
    for (let x = 116; x < 206; x++) { const n = P.vnoise(x * 0.14, 3, 8); if (n > 0.36) { px1(g, x, 77, RSNOW[n > 0.6 ? 5 : 4]); px1(g, x, 78, RSNOW[2]); if (n > 0.62) px1(g, x, 76, RSNOW[4]); } }   // 吹進樓裡、堆在柱腳的雪
  };
  const H1MOON = { hot: RMOON, fire: (x, y) => Math.max(0, 1 - Math.hypot((x - 250) * 0.8, (y - 134) * 1.5) / 74) * 0.62 };   // 月亮正下方的雪最紅
  // 關前的雪：牆腳堆得高高低低，中間踩開一條深溝，兩邊是拒馬、兵器露在外面
  const h1Way = (x, y) => 1.24 - Math.abs(x + 0.5 - 160 - Math.sin(y * 0.07) * 5) / (12 + (y - 126) * 0.52);
  const h1GroundSnow = (g) => {
    const HUMP = [[14, 26, 13], [52, 20, 6], [88, 34, 12], [126, 16, 7], [196, 14, 6], [222, 22, 8], [256, 32, 12], [306, 26, 14]];
    snowLie(g, 108, { hz: 76, seed: 52, base: 128, deep: 10, lx: 1, way: h1Way, ...H1MOON, tone: (x) => (x - 160) / 320 * 0.12, top: (x) => { let z = 1.5; for (const [c, w, h] of HUMP) { const u = Math.abs(x - c) / w; if (u < 1) z = Math.max(z, h * (1 - u * u) ** 1.4); } return Math.abs(x - 160) < 18 ? 126 : 127 - z - P.vnoise(x * 0.2, 4, 6) * 1.6; } });
    holes(g, [[112, 150, 1.4], [103, 154, 1.5], [95, 159, 1.6], [82, 162, 1.7], [73, 168, 1.8], [58, 170, 1.9], [47, 176, 2], [222, 166, 1.8], [231, 172, 1.9], [250, 173, 1.9], [262, 178, 2]], H1MOON);
    castShade(g, [[46, 151, -21, 3], [118, 147, -18, 4], [206, 147, -11, 8], [285, 153, 12, 10], [100, 156, -34, 5, 2], [250, 157, -22, 7, 2]]);
    snowBricks(g, [[30, 143, 9, 5, 0.2], [121, 137, 8, 4, -0.16], [202, 138, 9, 5, 0.12], [294, 147, 10, 5, -0.2], [146, 131, 7, 3, 0.1], [303, 168, 11, 6, 0.24]], H1MOON);
    snowGrass(g, [[16, 152, 6, 7], [70, 146, 5, 6], [131, 142, 5, 5], [226, 146, 5, 6], [272, 146, 5, 5], [312, 160, 7, 8], [6, 174, 7, 8], [203, 176, 6, 7]], H1MOON);
  };
  // 埋在雪裡的拒馬腳、旗桿腳、盾牌和骨頭
  const h1Buried = (g) => {
    for (const [x, y, w, h] of [[70, 135, 14, 5], [98, 136, 17, 6], [234, 136, 15, 6], [262, 137, 20, 6], [47, 152, 9, 5], [119, 148, 7, 4], [207, 148, 7, 4], [285, 154, 10, 5], [92, 158, 25, 9], [246, 159, 25, 9], [173, 160, 6, 3], [141, 166, 6, 3], [214, 163, 13, 6], [184, 173, 8, 3]]) mound(g, x, y, w, h, H1MOON);
  };
  // 烽火台的冬天：火在臺子頂上，地上的雪越靠近越紅
  const h2Fire = (x, y) => Math.max(0, 1 - Math.hypot(x - 160, (y - 140) * 1.7) / 176) ** 1.3 * 0.8;
  const h2TowerSnow = (g) => {
    const warm = (x) => 0.3 + Math.abs(x - 160) / 130; roofSnow(g, 160, 76, 104, 11, { ridge: 76, lift: 5, seed: 3, cover: 0.86, fire: warm }); icicles(g, 109, 212, (x) => 78 - 5 * Math.pow(Math.abs(x - 160) / 52, 5), { seed: 7, gap: 5, len: 8, fire: () => 0.3 });
    for (let x = 120; x < 201; x++) { const n = P.vnoise(x * 0.16, 2, 5); if (n > 0.34 && Math.abs(x - 160) > 6) { lit(g, x, 111, 0.86, 0.2, RSNOW, RWARM); lit(g, x, 112, 0.5, 0.2, RSNOW, RWARM); } }   // 臺身那一圈凸出來的磚
    for (const [x, y] of [[138, 51], [182, 51], [134, 98], [186, 98]]) for (let i = -2; i < 3; i++) { lit(g, x + i, y, 0.6, y < 60 ? 0.6 : 0.16, RSNOW, RWARM); if (Math.abs(i) < 2) lit(g, x + i, y - 1, 0.92, y < 60 ? 0.6 : 0.16, RSNOW, RWARM); }
    archSnow(g, 160, 104, 10, 15, { seed: 5, len: 0 }); archSnow(g, 160, 145, 20, 27, { seed: 6, len: 5, fire: () => 0.24 });
  };
  const h2GroundSnow = (g) => {
    const HUMP = [[12, 30, 10], [66, 34, 14], [104, 18, 8], [134, 14, 5], [190, 14, 5], [214, 18, 7], [252, 32, 13], [306, 24, 11]];
    snowLie(g, 126, { hz: 88, seed: 70, base: 146, deep: 7, lx: 1, wave: 0.85, fire: h2Fire, way: (x, y) => 1.22 - Math.abs(x + 0.5 - 160 - (y - 144) * 0.5) / (11 + (y - 144) * 0.62), top: (x) => { let z = 1; for (const [c, w, h] of HUMP) { const u = Math.abs(x - c) / w; if (u < 1) z = Math.max(z, h * (1 - u * u) ** 1.4); } return Math.abs(x - 160) < 11 ? 144.5 : 145 - z - P.vnoise(x * 0.2, 4, 6) * 1.6; } });
    holes(g, [[136, 156, 1.4], [127, 160, 1.5], [115, 161, 1.6], [104, 166, 1.7], [90, 168, 1.8], [214, 164, 1.6], [226, 168, 1.7], [236, 174, 1.9]], { fire: h2Fire });
    castShade(g, [[100, 147, -22, 4], [219, 147, 22, 4], [306, 161, 13, 4], [50, 153, -16, 3, 2], [288, 153, 16, 3, 2]]);
    snowBricks(g, [[30, 146, 9, 5, 0.2], [122, 150, 8, 4, -0.14], [206, 149, 8, 4, 0.16], [312, 148, 9, 5, -0.2]], { fire: h2Fire });
    snowGrass(g, [[14, 154, 6, 7], [82, 150, 5, 6], [236, 151, 5, 6], [262, 158, 6, 7], [314, 172, 8, 8], [4, 173, 7, 8], [74, 176, 6, 6]], { fire: h2Fire });
  };
  const h2Buried = (g) => { for (const [x, y, w, h] of [[100, 148, 8, 4], [219, 148, 8, 4], [58, 153, 17, 5], [277, 153, 16, 5], [147, 162, 12, 6], [296, 163, 13, 7], [189, 161, 7, 4], [306, 162, 7, 4], [179, 170, 8, 3]]) mound(g, x, y, w, h, { fire: h2Fire }); };
  // 甕城的冬天：兩座火盆 (126, 138)、(194, 138) 旁邊的雪烤化一圈，外面那一圈是橘的
  const h2bRing = (x, y) => Math.hypot(Math.min(Math.abs(x + 0.5 - 126.5), Math.abs(x + 0.5 - 194.5)), (y - 138) * 2.1), h2bFire = (x, y) => Math.max(0, 1 - h2bRing(x, y) / 66) ** 1.3 * 0.95;
  const h2bGateSnow = (g) => {
    roofSnow(g, 160, 31, 78, 13, { ridge: 40, lift: 5, seed: 11, cover: 0.76 }); icicles(g, 122, 199, (x) => 33 - 5 * Math.pow(Math.abs(x - 160) / 39, 5), { seed: 9, gap: 5, len: 6 });
    for (let x = 132; x < 189; x++) { const n = P.vnoise(x * 0.2, 3, 12); if (n > 0.3) { px1(g, x, 47, RSNOW[5]); px1(g, x, 48, RSNOW[3]); if (n > 0.6) px1(g, x, 46, RSNOW[5]); } }
  };
  const h2bTop = (x) => { const d = Math.abs(x - 160); return d < 25 ? 131.5 : 131 - Math.max(0, (d - 34) / 60) ** 1.2 * 5 - P.vnoise(x * 0.13, 4, 6) * 2.4; };
  const h2bGroundSnow = (g) => snowLie(g, 118, { hz: 74, seed: 52, base: 132, deep: 5, lx: -1, fire: h2bFire, wave: 0.9, top: h2bTop,
    way: (x, y) => Math.max(1.2 - Math.abs(x + 0.5 - 160) / (15 + (y - 130) * 0.62), 1.24 - h2bRing(x, y) / 27) });
  // 兩邊高牆的雪：牆頭一條、垛口之間的階、牆腳堆成的斜坡（一直行一直行畫，跟著透視變大）
  const h2bWallSnow = (g, x, sc, z, top, bot, s) => {
    const a = Math.round(top), n = Math.max(1, Math.round((1.1 + P.vnoise(z * 0.07, 2, 17 + s) * 1.7) * sc)); for (let j = -n + 1; j < 2; j++) px1(g, x, a + j, P.pick(RSNOW, j === -n + 1 ? 0.94 : 0.7 - (j + n) / (n + 2) * 0.44, x, a + j));
    const up = Math.round((5 + P.vnoise(z * 0.026, 6, 12 + s) * 5) * sc), b = Math.round(bot + 7 * sc), t0 = Math.round(bot) - up; for (let y = t0; y < b; y++) { if (y >= bot && bay(x, y) < (y - bot) / (b - bot)) continue; h2bDrift(g, x, y, y - t0, up + 5 * sc, z, s); }   // 坡腳一點一點散進地上的雪
  };
  // 牆腳雪坡的明暗：頂上一條亮邊，越往下越暗；d 是離坡頂幾格、n 是坡有多高、z 是沿著牆走了多遠
  const h2bDrift = (g, x, y, d, n, z, s) => lit(g, x, y, d < 1 ? 0.92 : 0.68 - Math.min(1, d / n) * 0.22 + (P.vnoise(z * 0.05, y * 0.16, 21 + s) - 0.5) * 0.3, h2bFire(x, y) * 0.9, RSNOW, RWARM);
  // 牆角：正面牆腳的雪跟兩邊的雪坡接成同一堆，離牆角越遠越散進地上的雪
  const h2bCorner = (g) => { for (const s of [0, 1]) for (let i = 0; i < 26; i++) { const x = s ? 251 - i : 68 + i, t0 = Math.round(h2bTop(x)); for (let y = t0; y < 139; y++) if (bay(x, y) >= Math.max(i / 26, (y - 132) / 7)) h2bDrift(g, x, y, y - t0, 12, 230 + i, s); } };
  const h2bBuried = (g) => { for (const [x, y, w, h] of [[136, 171, 12, 6], [212, 175, 14, 7], [181, 172, 7, 4], [161, 174, 8, 3]]) mound(g, x, y, w, h, { fire: h2bFire }); };
  // 白門樓的冬天：兩座火盆 (118, 148)、(202, 148) 旁邊烤化一圈，簷下的冰柱被樓裡的燈照亮
  const h3Ring = (x, y) => Math.hypot(Math.min(Math.abs(x + 0.5 - 118.5), Math.abs(x + 0.5 - 202.5)), (y - 148) * 2.2), h3Fire = (x, y) => Math.max(0, 1 - h3Ring(x, y) / 64) ** 1.3 * 0.95;
  const h3RoofSnow = (g, up) => {
    if (up) { roofSnow(g, 160, 28, 156, 18, { ridge: 84, lift: 7, seed: 14, cover: 0.74, lx: -1 }); icicles(g, 84, 238, (x) => 30 - 7 * Math.pow(Math.abs(x - 160) / 78, 5), { seed: 5, gap: 5, len: 7, fire: () => 0.2 }); return; }
    roofSnow(g, 160, 52, 226, 15, { ridge: 150, lift: 7, seed: 18, cover: 0.8, lx: -1 }); icicles(g, 50, 272, (x) => 54 - 7 * Math.pow(Math.abs(x - 160) / 113, 5), { seed: 8, gap: 6, len: 9, fire: (x) => (Math.abs(x - 160) < 94 ? 0.6 : 0.1) });
  };
  const h3GroundSnow = (g) => {
    const HUMP = [[10, 28, 8], [56, 30, 11], [96, 14, 5], [226, 16, 5], [262, 30, 10], [308, 26, 9]], BLOWN = [[26, 156, 13, 2.4], [42, 159, 14, 3.4], [30, 163, 10, 2.6], [58, 157, 7, 1.6], [296, 159, 15, 2.8], [282, 163, 13, 3.4], [304, 167, 11, 2.6], [268, 160, 6, 1.4]];   // BLOWN：雪被風吹開，看得到底下的石板
    snowLie(g, 124, { hz: 72, seed: 81, base: 143, deep: 4, lx: -1, fire: h3Fire, wave: 0.85, slush: 0.82, wet: 0.08, way: (x, y) => Math.max(1.24 - Math.abs(x + 0.5 - 160 + (y - 142) * 0.16) / (20 + (y - 142) * 0.9), 1.24 - h3Ring(x, y) / 26, ...BLOWN.map(([a, b, w, h]) => 1.24 - Math.hypot((x - a) / w, (y - b) / h) * 0.74)), top: (x) => { let z = 1; for (const [c, w, h] of HUMP) { const u = Math.abs(x - c) / w; if (u < 1) z = Math.max(z, h * (1 - u * u) ** 1.4); } return Math.abs(x - 160) < 26 ? 142.5 : 142 - z - P.vnoise(x * 0.2, 4, 6) * 1.4; } });
    holes(g, [[127, 157, 1.4], [118, 161, 1.5], [107, 162, 1.6], [97, 167, 1.7], [84, 168, 1.8], [72, 174, 1.9], [207, 160, 1.5], [218, 162, 1.6], [227, 168, 1.7]], { fire: h3Fire });   // 有人從雪裡走向大門
  };
  const h3Buried = (g) => { for (const [x, y, w, h] of [[84, 152, 9, 5], [219, 152, 9, 5]]) mound(g, x, y, w, h, { fire: h3Fire }); };
  // ———— 狐仙古林共用：遠近不同的石燈籠、狐狸石像、小狐冢 ————
  // 蹲著的狐狸石像：d 臉朝哪邊；snow 頭上、尾巴上積著雪
  const STONEFOX = ['............h..h....', '............hb.hb...', '............hbbhbb..', '...........hbbbbbbb.', '...........hbbbkbbbb', '..hhh......hbbbbbbbn', '.hbbbb.....hbbbbbaa.', 'hbbbbb......bbbba...', 'hbbbbba....rrrrrr...', 'hbbbbba...hbbybba...', 'hbbbbba..hbbbbbba...', '.bbbbba.hbbbbabba...', '.abbbbahbbbbbabba...', '..abbbbbbbbbbabba...', '..aabbbbbbaababba...', '...aabbbbbaabbbbb...', '.hhhhhhhhhhhhhhhhhh.', '.abbbabbbbabbbbabbc.', '.accccccccccccccccc.'];
  // 狐冢的小碑：頂上兩個尖，像豎著的耳朵；sn 是雪的顏色（冬天才給）
  const FOXSTELE = ['h.....h.', 'hb...hba', 'hbbbbbba', 'hbbaabba', 'hbabbaba', 'hbbaabba', 'hbabbaba', 'hbbaabba', 'hbbbbbba', 'hbbbbbba', 'bbbbbbbaa'];
  const foxGrave = (g, x, y, s, st, sn) => { P.shadow(g, x + 2, y, 15 * s, 2.4, 0.55); P.crag(g, { x0: Math.max(0, Math.round(x - 17 * s)), x1: Math.min(320, Math.round(x + 17 * s)), y0: Math.round(y - 15 * s), y1: y + 1, seed: x + 7, cw: 8, ch: 5, rim: 0.6, pal: ['#141a2c', '#212a44', '#303c5a', '#445472', '#60728e', '#8a9ab2'], snow: sn ? sn[3] : '#5c7c8c', snowH: sn ? 6 : 1, inside: (a, b) => b >= y - 13 * s * Math.sqrt(Math.max(0, 1 - ((a - x) / (15 * s)) ** 2)) + (P.hash(a >> 1, x, 1) - 0.5) * 1.6 }); const M = { h: st[5], b: st[4], a: st[2] }; capped(g, sn, { x0: x - 5, x1: x + 6, d: 1.4, seed: x }, (c) => FOXSTELE.forEach((row, j) => [...row].forEach((ch, i) => { if (M[ch]) px1(c, x - 4 + i, y - 9 + j, ch === 'b' && P.hash(x + i, j, 3) > 0.8 ? st[3] : M[ch]); }))); };
  const stoneFox = (g, x, y, d = 1, o = {}) => { const { c = '#8a90a8', snow, bib = '#a83830' } = o, [s0, s1] = Array.isArray(snow) ? snow : ['#f0f7ff', '#f8fcff'], M = { h: P.shade(c, 0.34), b: c, a: P.shade(c, -0.26), c: P.shade(c, -0.44), k: '#1c1a28', n: P.shade(c, -0.5), r: bib, y: '#e0b450' }; P.shadow(g, x + 1, y, 11, 2, 0.6); STONEFOX.forEach((row, j) => [...row].forEach((ch, i) => { if (!M[ch]) return; const X = Math.round(x + (i - 9) * d), Y = y - 18 + j, top = snow && (j === 0 || !M[STONEFOX[j - 1][i]]); px1(g, X, Y, top ? s0 : M[ch]); if (top && P.hash(X, Y, 3) > 0.4) px1(g, X, Y - 1, s1); if (!top && ch === 'b' && P.hash(X, Y, 5) > 0.86) px1(g, X, Y, P.shade(c, -0.1)); })); };
  // 青丘祭壇的崖頂：參差的崖邊、缺了幾段的矮石欄，地上一圈一圈的扇形石板，石縫裡刻的陣紋泛著紫光。cx 是圓心，離圓心 gap 以內不放石欄
  const foxTerrace = (g, cx, gap, sn) => {
    const ST = ['#130d20', '#221934', '#35294a', '#4b3e62', '#675882', '#8d7ea6'], back = (x) => 143 + Math.pow(Math.abs(x - 160) / 160, 2) * 5 + (P.vnoise(x * 0.11, 2, 8) - 0.5) * 3;
    P.crag(g, { x0: 0, x1: 320, y0: 134, y1: 156, pal: ST, seed: 23, cw: 10, ch: 7, rim: 0.55, snow: sn && sn[3], snowH: 3, inside: (x, y) => y > back(x) - 3 - Math.max(0, P.vnoise(x * 0.05, 6, 9) - 0.5) * 12 });
    for (let x = 6; x < 316; x += 17) { if (P.hash(x, 2, 4) < 0.24 || Math.abs(x - cx) < gap) continue; const y = Math.round(back(x)) + 2; P.sculpt(g, x, y, 1, [['b', -2, -10, 2, 0, 1, 1], ['e', 0, -11, 2.2, 1.8, 2, 2]], ST, { seed: x }); if (P.hash(x, 3, 4) > 0.3 && P.hash(x + 17, 2, 4) >= 0.24 && Math.abs(x + 17 - cx) >= gap) for (const [d, q] of [[8, 4], [7, 2], [3, 3], [2, 1]]) for (let i = 2; i < 16; i++) px1(g, x + i, Math.round(back(x + i)) + 2 - d, sn && d === 8 ? sn[4] : sn && d === 7 ? sn[3] : ST[q]); if (sn) { for (let i = -2; i < 3; i++) px1(g, x + i, y - 13, sn[4]); for (let i = -1; i < 2; i++) px1(g, x + i, y - 14, sn[4]); } }
    // 圓石壇：一圈一圈的扇形石板，石縫裡刻的陣紋泛著紫光
    for (let y = 142; y < 180; y++) for (let x = 0; x < 320; x++) {
      if (y < back(x) + 2) continue; const dx = x + 0.5 - cx, dy = (y + 0.5 - 158) * 5.4, r = Math.hypot(dx, dy) + (P.vnoise(x * 0.1, y * 0.3, 5) - 0.5) * 2, ri = Math.floor(r / 23), n = 10 + ri * 7, a = (Math.atan2(dy, dx) / 6.2832 + 1 + (ri & 1) * 0.5 / n) * n, ai = Math.floor(a), fa = Math.min(a - ai, 1 - a + ai) / n * 6.2832 * r, fr = r / 23 - ri, sq = 1 + Math.abs(dy) / (r + 1) * 4.4;
      const id = P.hash(ai, ri, 3); let t = 0.42 + (id - 0.5) * 0.3 + (P.vnoise(x * 0.16, y * 0.4, 7) - 0.5) * 0.4 + (P.hash(x, y, 6) - 0.5) * 0.05 - Math.max(0, 148 - y) * 0.012; if (fr * 23 < sq * 0.62 || fa < 0.75) t = 0.05; else if ((1 - fr) * 23 < sq * 1.2) t += 0.12; if (id > 0.85 && Math.abs(P.vnoise(x * 0.2, y * 0.5, 9) - 0.5) < 0.04) t -= 0.28;
      px1(g, x, y, P.pick(ST, Math.max(0, Math.min(0.99, t)), x, y)); const gl = [69, 92, 138].find((q) => Math.abs(r - q) < sq * 0.55); if (gl && bay(x, y) < (gl > 100 ? 0.4 : 0.72)) px1(g, x, y, gl === 92 ? '#c89cf4' : '#8c64c0'); }
    if (sn) terraceSnow(g, cx, back, sn);
    for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832 + 0.11, x = Math.round(cx + Math.cos(a) * 80), y = Math.round(158 + Math.sin(a) * 80 / 5.4), k = i % 4; if (y < 146 || x < 2 || x > 317) continue; for (const [u, v] of [[[-2, 0], [-1, 0], [1, 0], [2, 0]], [[-1, -1], [0, 0], [1, -1], [0, 1]], [[-2, 0], [0, -1], [0, 1], [2, 0]], [[-1, 0], [0, 0], [1, 0], [0, 1]]][k]) px1(g, x + u, y + v, '#b48ce8'); }
  };
  // 柱頂燒著狐火、柱身綁著紅綢的石柱：腳底 (x, y)、高 h
  const foxPillar = (g, x, y, h, sn) => {
    P.shadow(g, x + 2, y, 9, 2, 0.6); P.sculpt(g, x, y, 1, [['b', -6, -4, 6, 0, 0, 1.4], ['b', -5, -6, 5, -4, 0, 1], ['c', 0, -6, 3.4, 0, -h + 4, 2.9, 2], ['b', -5, -h - 1, 5, -h + 3, 2, 1.4, { add: 0.12 }], ['c', -1.6, -h * 0.3, 1.1, 1.8, -h * 0.5, 1.1, 4.4, { add: 0.2 }], ['c', 1.8, -h * 0.5, 1.1, -1.4, -h * 0.72, 1.1, 4.4, { add: 0.2 }]], ['#1c1530', '#31284a', '#4c4268', '#6c6288', '#9086a8', '#bcb4d0'], { seed: x });
    for (let j = 0; j < 3; j++) for (let i = -4; i < 5; i++) px1(g, x + i, y - Math.round(h * 0.84) + j, j === 0 ? '#ec5a4c' : i > 1 ? '#8c2028' : '#c43432'); for (let j = 0; j < 7; j++) { px1(g, x + 3 + (j >> 2), y - Math.round(h * 0.84) + 3 + j, '#c43432'); px1(g, x + 4 + (j >> 2), y - Math.round(h * 0.84) + 3 + j, '#8c2028'); }
    if (sn) { snowLip(g, x - 6, x + 7, y - 6, sn, x, (a) => Math.abs(a - x) < 3); snowLip(g, x - 5, x + 6, y - h - 1, sn, x + 1, (a) => Math.abs(a - x) < 3); snowLip(g, x - 9, x + 10, y, sn, x + 2, (a) => Math.abs(a - x) < 5); foxIcicles(g, x - 5, x + 5, () => y - h + 4, sn, { seed: x, p: 0.4, len: 3 }); }
    P.ditherGlow(g, x, y - h - 4, 10, '#9ce0ff', 0.4); P.fire(g, x, y - h - 1, 5, 7, ['#3c8cf0', '#8cd4ff', '#ffffff']);
  };
  // 長青苔的石頭：P.snowRock 把雪換成青苔
  const mossRock = (g, L, st, moss) => { for (const [x, y, w, k] of L) P.snowRock(g, x, y, w, k, x + 1, st, moss); };
  // 水裡的狐火倒影：被水紋切成一段一段，越往下越淡
  const fireRipple = (g, x, y, s, inside, c = ['#2048a8', '#3c8cf0', '#8cd4ff', '#e8fcff']) => { for (let j = -s; j < s * 2.6; j++) { const u = j < 0 ? 1 - (j / s) ** 2 : Math.pow(1 - j / (s * 2.6), 1.2), w = s * 0.75 * Math.sqrt(Math.max(0, u)), dx = Math.round(Math.sin((y + j) * 1.3) * (0.6 + Math.max(0, j) * 0.12)); if ((Math.round(y + j) & 3) === 3 && j > 0) continue; for (let i = -Math.ceil(w); i <= w; i++) { const X = Math.round(x + dx + i), Y = Math.round(y + j), q = Math.abs(i) / (w + 0.4) + Math.max(0, j) / (s * 2.6) * 0.8; if (!inside(X, Y) || q * 0.9 > 1.1 - bay(X, Y) * 0.3) continue; px1(g, X, Y, q < 0.35 ? c[3] : q < 0.7 ? c[2] : q < 1 ? c[1] : c[0]); } } };
  // ———— 狐仙古林的冬天：雪積在屋頂、燈頂、枝頭、竹葉上，屋簷掛著冰柱，雪地上是狐狸的腳印 ————
  // 作者 2026-12-29。f1～f5 的第三個參數是季節（0 春、1 夏、2 秋、3 冬）。雪的亂數都用 P.hash、P.vnoise，不用 R()，星星、遠山、竹子的位置才會跟平常一樣
  // 每一層的雪色（由暗到亮）：林口偏青、竹林偏綠、溪谷偏藍、狐冢靛藍、祭壇帶紫
  const FOXSNOW = { f1: ['#34506e', '#486884', '#6485a0', '#8aabc0', '#c0d7e2'], f2: ['#648680', '#84a59e', '#a4c3ba', '#c6dcd4', '#e6f2ec'], f3: ['#22385c', '#36547e', '#5478a2', '#80a2c8', '#b8d0ea'], f4: ['#283058', '#39436f', '#505b8b', '#6e7aaa', '#9caad2'], f5: ['#3c3260', '#584c82', '#7a6ca6', '#9e92c6', '#d0c8ea'] };
  // 東西先畫在另一張透明的紙上，每一直排最上面往上堆 d 格左右的雪再貼回來（下面的樣子不會被蓋掉）；不是冬天就直接畫
  const capped = (g, sn, o, paint) => {
    if (!sn) return paint(g);
    const { x0 = 0, x1 = 320, y0 = 1, y1 = 180, d = 2, seed = 1 } = o, s = P.sheet(paint), im = s.getImageData(0, 0, 320, 180).data, T = [];
    for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) for (let y = y0; y < y1; y++) if (im[(y * 320 + x) * 4 + 3] > 130) { T[x] = y; break; }
    for (let x = Math.max(0, x0); x < Math.min(320, x1); x++) { const y = T[x]; if (y == null) continue; const end = T[x - 1] == null || T[x + 1] == null || Math.min(T[x - 1], T[x + 1]) < y - 2, n = Math.max(1, Math.round(d * (0.55 + P.vnoise(x * 0.3, y * 0.1, seed) * 0.9) - (end ? 0.7 : 0))); px1(s, x, y, sn[2]); for (let k = 1; k <= n; k++) px1(s, x, y - k, k === n ? sn[4] : sn[3]); }
    P.paste(g, s);
  };
  // 細細的東西（竹葉、枯枝、紅繩）：上面空著的地方有機會壓一點雪，p 是壓多少
  const dusted = (g, sn, o, paint) => {
    if (!sn) return paint(g);
    const { p = 0.6, seed = 1, y0 = 1, y1 = 180 } = o, s = P.sheet(paint), d = s.getImageData(0, 0, 320, 180).data, on = (x, y) => x >= 0 && x < 320 && d[(y * 320 + x) * 4 + 3] > 130;
    for (let y = y0; y < y1; y++) for (let x = 0; x < 320; x++) { if (!on(x, y) || on(x, y - 1) || !(on(x - 1, y) || on(x + 1, y))) continue; if (P.vnoise(x * 0.12, y * 0.16, seed) * 0.7 + P.hash(x, y, seed) * 0.3 < 1 - p) continue; px1(s, x, y, sn[3]); px1(s, x, y - 1, sn[4]); }
    P.paste(g, s);
  };
  // 冰柱：y(x) 是簷口，長短不一
  const foxIcicles = (g, x0, x1, y, sn, o = {}) => { const { seed = 1, p = 0.32, len = 4, skip } = o; for (let x = Math.round(x0); x <= x1; x++) { if (P.hash(x, 1, seed) > p || (skip && skip(x))) continue; const n = 1 + Math.round(Math.pow(P.hash(x, 2, seed), 1.7) * len), Y = Math.round(y(x)); for (let k = 0; k < n; k++) px1(g, x, Y + k, k === n - 1 ? '#e6f6ff' : sn[3]); } };
  // 屋頂的雪：跟 P.roof 同一條屋面的弧度。屋脊上一道、屋面一整片，靠近簷口露出一截瓦，簷下掛冰柱
  const foxRoofSnow = (g, cx, y, w, h, sn, o = {}) => {
    const { ridge = w * 0.5, lift = Math.max(3, Math.round(h * 0.42)), skirt, seed = 1, eave = 0.24, ice = 0.3, len = 4, skip } = o, hw = Math.round(w / 2), up = (dx) => lift * Math.pow(Math.abs(dx) / hw, 5);
    for (let dx = -hw + 1; dx < hw; dx++) {
      const t = Math.max(0, (Math.abs(dx) - ridge / 2) / (hw - ridge / 2)), top = Math.round(y - 2 - (h - 2) * Math.pow(1 - t, 1.75) - up(dx)), bot = Math.round(y - up(dx)), rib = (dx + 300) % 3, edge = bot - Math.max(1, Math.round((bot - top) * (eave + (P.vnoise(dx * 0.17, 3, seed) - 0.5) * 0.4 + (P.hash(dx, 5, seed) - 0.5) * 0.1)));
      for (let py = top - (t > 0 ? 1 : 0); py < edge; py++) { const v = (py - top) / Math.max(1, bot - top), q = 0.94 - v * 0.5 - (rib === 2 ? 0.17 : 0) - Math.max(0, dx / hw) * 0.18 + (P.vnoise(dx * 0.22, py * 0.4, seed + 1) - 0.5) * 0.34; px1(g, cx + dx, py, py === edge - 1 ? sn[1] : P.pick(sn, Math.max(0, Math.min(0.99, q)), cx + dx, py)); }
    }
    if (!skirt) { const r2 = Math.round(ridge / 2); for (let dx = -r2; dx <= r2; dx++) { const n = P.vnoise(dx * 0.2, 7, seed); if (n < 0.24) continue; px1(g, cx + dx, y - h - 3, sn[4]); if (n > 0.5) px1(g, cx + dx, y - h - 2, sn[3]); } }
    foxIcicles(g, cx - hw + 2, cx + hw - 2, (x) => y - up(x - cx) + 2, sn, { seed, p: ice, len, skip });
  };
  // 雪地：底下先畫好枯草、石板，再把雪蓋上去。bare(x, y) 是雪被踩掉、被火烤化多少（0～1），薄的地方露出底下的東西；雪的上緣亮、下緣有一道厚度
  const snowBed = (g, y0, y1, sn, o = {}) => {
    const { seed = 3, hz = y0 - 40, inside, bare, thin = 0.26, path } = o, M = new Uint8Array(320 * 182), N = P.vnoise;
    for (let y = y0; y < y1; y++) { const k = (y - hz) / (180 - hz), z = 60 / k; for (let x = 0; x < 320; x++) { if (inside && !inside(x, y)) continue; const a = (x - 160) / k; if (N(a * 0.034, z * 0.13, seed + 9) * 0.7 + N(a * 0.13, z * 0.44, seed + 10) * 0.3 - (bare ? bare(x, y) : 0) > thin) M[y * 320 + x] = 1; } }
    P.snowfield(g, y0, y1, sn, { seed, hz, path, inside: (x, y) => M[y * 320 + x] });
    for (let y = y0; y < y1; y++) for (let x = 0; x < 320; x++) { const i = y * 320 + x; if (!M[i]) continue; if (y < 179 && !M[i + 320]) px1(g, x, y, sn[y > 150 ? 0 : 1]); else if (y > y0 && !M[i - 320]) px1(g, x, y, sn[4]); }
    return M;
  };
  // 冬天的老樹：葉子落光，枝子從樹幹兩邊伸出去，上面一道雪。L 是 [[x, y, 多長, 往哪邊（-1.3～1.3）, 多粗], …]
  const bareLimbs = (g, L, c, sn, depth = 3) => { for (const [x, y, h, d, w] of L) P.bough(g, x, y, h, c, { seed: x + y, snow: sn, lean: d, w, depth, spread: 0.85 }); };
  // 樹幹上的雪：一塊一塊黏在迎風（左）那一面的樹皮上，樹根的上緣也積了一層。y 是樹腳
  const barkSnow = (g, sn, y, seed, paint) => {
    if (!sn) return paint(g);
    const s = P.sheet(paint), d = s.getImageData(0, 0, 320, 180).data, on = (a, b) => a >= 0 && a < 320 && b < 180 && d[(b * 320 + a) * 4 + 3] > 130;
    for (let b = 0; b < y - 6; b++) { let a = 0; while (a < 320 && !on(a, b)) a++; if (a < 1 || a > 318) continue; const n = Math.round((P.vnoise(b * 0.06, 1, seed) - 0.36) * 11 + (P.vnoise(b * 0.4, 2, seed) - 0.5) * 2.4); for (let k = 0; k < n; k++) px1(s, a + k, b, k === n - 1 ? sn[1] : k === 0 ? sn[4] : sn[3]); }
    for (let a = 0; a < 320; a++) for (let b = y - 16; b < Math.min(180, y + 4); b++) { if (!on(a, b) || on(a, b - 1)) continue; if (P.vnoise(a * 0.24, 3, seed) < 0.3) break; px1(s, a, b, sn[2]); px1(s, a, b - 1, sn[4]); break; }
    P.paste(g, s);
  };
  // 雪地上的狐狸腳印：一步一個，兩個腳趾印加一個肉墊，像小小的梅花，越近越大。L 是 [[起點 x, y, 彎過哪裡 x, y, 終點 x, y, 幾步], …]；M 是 snowBed 回傳的雪地，雪化掉、露出石頭的地方不會有腳印
  const PAW = [['xx'], ['x.x', '.x.'], ['x.x', '...', 'xxx', '.x.']];
  const foxTracks = (g, L, dark, hi, M) => {
    for (const [x0, y0, cx, cy, x1, y1, n] of L) for (let i = 0; i < n; i++) {
      const t = i / (n - 1), u = 1 - t, dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), l = Math.hypot(dx, dy) || 1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, k = y < 138 ? 0 : y < 153 ? 1 : 2, s = (i & 1 ? 1 : -1) * (0.7 + k * 0.6), m = PAW[k];
      const X = Math.round(u * u * x0 + 2 * u * t * cx + t * t * x1 - dy / l * s), Y = Math.round(y + dx / l * s * 0.7);
      if (M && !(M[Y * 320 + X] && M[(Y + m.length) * 320 + X + 2] && M[(Y + m.length) * 320 + X])) continue;
      m.forEach((row, b) => [...row].forEach((q, a) => { if (q === 'x') px1(g, X + a, Y + b, dark); })); if (k) px1(g, X + 1, Y + m.length, hi); if (k > 1) { px1(g, X, Y + 3, hi); px1(g, X + 2, Y + 3, hi); }
    }
  };
  // 燈火照在雪上：暖暖的一圈
  // 好幾盞一起照：畫布只讀一次、寫一次（一盞一盞讀很慢）。L 是 [[x, y, 半徑, 多亮, 顏色, 壓多扁], …]，y0 以下才有燈
  const warmSnow = (g, y0, L) => { const im = g.getImageData(0, y0, 320, 180 - y0), s = P.sheet((q) => q.putImageData(im, 0, y0)); for (const [x, y, r, k = 0.5, c = '#ffb45c', sq = 2.1] of L) P.lampLight(s, x, y, r, { c, k, sq }); im.data.set(s.getImageData(0, y0, 320, 180 - y0).data); g.putImageData(im, 0, y0); };
  // 被雪壓彎的竹子：下半截是直的，上半截往一邊彎下來，竹身和一串一串垂著的葉子上都是雪。d 往哪一邊彎
  const bentBamboo = (g, x, y, h, d, w, c, sn) => {
    const hi = P.shade(c, 0.28), lo = P.shade(c, -0.32), pts = []; let px = x, py = y, node = 9;
    for (let k = 0; k < h; k++) { const u = k / h, a = -Math.PI / 2 + d * 2.5 * Math.pow(Math.max(0, u - 0.34) / 0.66, 1.35); px += Math.cos(a); py += Math.sin(a); pts.push([px, py, a, Math.max(1, Math.round(w * (1 - Math.max(0, u - 0.5) * 1.3)))]); }
    pts.forEach(([X, Y, a, q], k) => { const flat = Math.abs(Math.cos(a)) > 0.7; for (let i = 0; i < q; i++) px1(g, Math.round(X + (flat ? 0 : i)), Math.round(Y + (flat ? i : 0)), q > 1 && i === 0 ? hi : i === q - 1 && q > 2 ? lo : c); });
    pts.forEach(([X, Y, a, q], k) => {
      const v = Math.abs(Math.cos(a)); if (v > 0.35 && P.vnoise(k * 0.13, x, 5) > 0.3) { px1(g, Math.round(X), Math.round(Y) - 1, sn[3]); if (P.vnoise(k * 0.13, x, 5) > 0.45) px1(g, Math.round(X), Math.round(Y) - 2, sn[4]); }
      if (k !== node) return; node += 11 + Math.floor(P.hash(k, x, 4) * 4); for (let i = -1; i <= q; i++) px1(g, Math.round(X) + i, Math.round(Y), lo);
      if (k < h * 0.4) return;
      for (let j = 0; j < 5; j++) { const s = j & 1 ? 1 : -1, n = 6 + Math.floor(P.hash(k, j, 6) * 5), bx = X + (j - 2) * 2.4, by = Y + 1 + Math.abs(j - 2) * 0.6; for (let i = 0; i < n; i++) { const lx = Math.round(bx + s * i * 0.55 + d * i * 0.2), ly = Math.round(by + i * 0.8); px1(g, lx, ly, i > n - 3 ? hi : c); if (i < n - 2 && P.hash(lx, ly, 8) > 0.3) px1(g, lx, ly - 1, i < 3 ? sn[4] : sn[3]); } }
    });
  };
  // 岩壁上一塊一塊石階的雪：inside(x, y) 是岩壁的範圍，gap 石階隔多高，中間厚兩頭薄，底下壓一道影子，有的掛著冰柱
  const ledgeSnow = (g, inside, sn, o = {}) => {
    const { x0 = 0, x1 = 320, y0 = 20, y1 = 140, gap = 13, seed = 1, slope = 0.12, p = 0.5 } = o, H = P.hash;
    for (let k = Math.floor(y0 / gap); k < y1 / gap; k++) for (let c = 0, a = x0 + H(k, 1, seed) * 14; a < x1; c++) {
      const L = 7 + H(k, c, seed + 1) * 17, by = k * gap + H(k, c, seed + 2) * gap, th = 1.4 + H(k, c, seed + 3) * 2.2, on = H(k, c, seed + 4) < p;
      if (on) for (let i = 0; i < L; i++) {
        const x = Math.round(a + i), y = Math.round(by + i * slope + (P.vnoise(x * 0.2, k * 3, seed) - 0.5) * 3), u = i / L * 2 - 1, n = Math.max(1, Math.round(th * Math.sqrt(1 - u * u) + (P.vnoise(x * 0.5, k, seed) - 0.5)));
        if (y < y0 || y > y1 || !inside(x, y - 2) || !inside(x, y + 3)) continue;
        for (let j = 0; j < n; j++) px1(g, x, y - j, j === n - 1 ? sn[4] : j ? sn[3] : sn[2]); px1(g, x, y + 1, '#0c1626'); if (H(x, k, seed + 5) > 0.88) { const l = 2 + Math.floor(H(x, k, seed + 6) * 4); for (let j = 0; j < l; j++) px1(g, x, y + 1 + j, j === l - 1 ? '#e6f6ff' : sn[3]); }
      }
      a += L + 5 + H(k, c, seed + 7) * 16;
    }
  };
  // 結了冰的瀑布：中間還有一道細水在流，兩邊的冰一根一根黏著山壁往下長，越底下越寬，腳邊堆著冰
  const iceFalls = (g, x, w, y0, y1, seed) => {
    const IC = ['#35608e', '#5a88b4', '#88b2d4', '#bcdaee', '#f0faff'], H = P.hash, D = y1 - y0;
    for (let i = -9; i < w + 9; i++) {
      const e = i < 0 ? -i : i >= w ? i - w + 1 : 0, a = Math.round(y0 + 1 + Math.pow(e / 9, 0.8) * D * 0.74 + (H(i, 1, seed) - 0.5) * 7), t0 = 0.46 + (H(i >> 1, 2, seed) - 0.5) * 0.7 - e * 0.012;
      for (let y = Math.max(y0, a); y < y1; y++) px1(g, x + i, y, y - a < 2 ? IC[4] : P.pick(IC, t0 + (P.vnoise(i * 0.9, y * 0.1, seed) - 0.5) * 0.6, x + i, y));
    }
    P.falls(g, x + 1, w - 3, y0, y1, ['#234a80', '#4474ac', '#7cb0dc', '#c0e0f6', '#f6fcff'], seed);
    for (let i = -12; i < w + 12; i++) { const c = Math.abs(i - w / 2 + 0.5) / (w / 2 + 12), h = Math.round(6 * Math.sqrt(Math.max(0, 1 - c * c)) * (0.7 + H(i >> 1, 5, seed) * 0.5)); if (i > 0 && i < w - 2) continue; for (let k = 0; k < h; k++) px1(g, x + i, y1 - k, P.pick(IC, 0.3 + k / h * 0.7 + (H(i, k, seed) - 0.5) * 0.3, x + i, y1 - k)); }
  };
  // 石台、石階凸出來的那一條邊上的雪：x0～x1、y 是上緣，skip(x) 是被東西擋住的地方
  const snowLip = (g, x0, x1, y, sn, seed = 1, skip) => { for (let x = x0; x < x1; x++) { if (skip && skip(x)) continue; const n = P.vnoise(x * 0.24, y, seed); if (n < 0.2) continue; px1(g, x, y, sn[3]); px1(g, x, y - 1, sn[4]); if (n > 0.6) px1(g, x, y - 2, sn[4]); } };
  // 圓石壇上的雪：跟 foxTerrace 同一個圓心。刻著陣紋的那一圈（離圓心 66～96）和外圈的線把雪烤化了，中間靠近大鼎的地方也是乾的；邊緣一道一道風吹出來的弧
  const terraceSnow = (g, cx, back, sn) => {
    const rad = (x, y) => { const dx = x + 0.5 - cx, dy = (y + 0.5 - 158) * 5.4; return Math.hypot(dx, dy) + (P.vnoise(x * 0.1, y * 0.3, 5) - 0.5) * 2; };
    const M = snowBed(g, 142, 180, sn, { seed: 53, hz: 70, thin: 0.27, inside: (x, y) => y >= back(x) + 2, bare: (x, y) => {
      const r = rad(x, y), sq = 1 + Math.abs((y + 0.5 - 158) * 5.4) / (r + 1) * 4.4, w = (P.vnoise(x * 0.18, y * 0.4, 54) - 0.5) * 0.4; let m = Math.max(0, 0.8 - r / 70); if (r > 62 && r < 98) m = Math.max(m, 0.62 - Math.abs(r - 80) / 60 + w); if (Math.abs(r - 138) < sq * 1.5) m = Math.max(m, 0.5 + w); return m; } });
    foxTracks(g, [[8, 176, 40, 162, 84, 166, 11], [312, 160, 276, 172, 226, 176, 12], [196, 178, 210, 170, 238, 162, 7]], '#2c2450', sn[4], M);
    for (let y = 144; y < 180; y++) for (let x = 0; x < 320; x++) { if (!M[y * 320 + x]) continue; const r = rad(x, y), q = Math.min(Math.abs(r - 69), Math.abs(r - 92), Math.abs(r - 138) + 3); if (q < 9 && bay(x, y) < 0.5 - q * 0.055) px1(g, x, y, '#a880e0'); }   // 陣紋的紫光映在旁邊的雪上
  };
  // 石階上的雪：中間讓人走過，兩邊厚，一塊一塊從石階邊上垂下來，底下掛著冰柱；雪的後面留一道暗的，石階才分得出一層一層。cx 中心、w 寬、y 上緣、h 高
  const stepSnow = (g, cx, w, y, h, sn) => {
    const x0 = cx - (w >> 1) - 1, hi = P.mix(sn[4], '#ffffff', 0.4);
    for (let i = 0; i < w + 2; i++) {
      const x = x0 + i, a = Math.abs(x + 0.5 - cx) / (w / 2), n = P.vnoise(x * 0.17, y, 7), edge = a - 0.42 - (n - 0.5) * 0.3; if (edge < 0) continue;
      const up = edge > 0.12 && i > 1 && i < w ? 2 : 1, dn = Math.max(1, Math.round(1 + (n - 0.3) * 5 * Math.min(1, edge * 6)));
      px1(g, x, y - up - 1, sn[1]); for (let k = -up; k <= dn; k++) px1(g, x, y + k, k < 1 ? hi : k < dn ? sn[4] : sn[3]); px1(g, x, y + dn + 1, '#3e3862');
      if (P.hash(x, y, 8) > 0.86) { const l = 1 + Math.floor(P.hash(x, y, 9) * Math.max(1, h - dn - 2)); for (let k = 1; k <= l; k++) px1(g, x, y + dn + k, k === l ? '#f0e8ff' : sn[3]); }
    }
  };
  // 壓著雪的樹冠：每一團葉子的上半邊是雪，底下還看得到綠葉；不是冬天就照原本的畫
  const leafSnow = (g, blobs, pal, seed, sn) => { P.foliage(g, blobs, pal, seed); if (!sn) return; const top = [sn[2], sn[3], P.mix(sn[3], sn[4], 0.5), sn[4], P.mix(sn[4], '#ffffff', 0.5)]; for (const [x, y, a, b] of blobs) P.foliage(g, [[x - a * 0.44, y - b * 0.42, a * 0.44, b * 0.42], [x + a * 0.3, y - b * 0.5, a * 0.5, b * 0.4], [x - 1, y - b * 0.72, a * 0.56, b * 0.34]], top, seed + 7); };
  // 月下狐冢的雪地：石板路中間踩得露出石頭，燈腳邊化了一圈；一隻狐狸在兩座小冢中間來來回回地走
  const f4Snow = (g, sn, land, lamps) => {
    const mid = (x, y) => 1 - Math.abs(x + 0.5 - 160) / (40 + (y - 140) * 0.9);
    const M = snowBed(g, 124, 180, sn, { seed: 41, hz: 44, thin: 0.23, inside: land, path: (x, y) => (y > 140 ? Math.max(0, mid(x, y)) * 0.6 : 0), bare: (x, y) => { let m = y > 146 ? mid(x, y) * 0.5 + (P.vnoise(x * 0.14, y * 0.34, 42) - 0.5) * 0.4 : 0; for (const [a, b] of lamps) m = Math.max(m, 0.72 - Math.hypot(x - a, (y - b) * 2.2) / 18); return m; } });
    foxTracks(g, [[54, 158, 92, 172, 128, 158, 12], [270, 158, 234, 176, 196, 160, 12], [128, 158, 160, 150, 196, 160, 11], [30, 146, 46, 138, 70, 144, 8], [290, 146, 274, 138, 250, 144, 8], [20, 176, 60, 166, 88, 160, 11], [300, 176, 262, 168, 236, 160, 11]], '#222a50', '#c4cee8', M);
    warmSnow(g, 100, [[160, 146, 46], [42, 141, 22, 0.55], [278, 141, 22, 0.55]].concat(lamps.map(([x, y]) => [x, y, 24, 0.5, '#88d4ff'])));
  };
  // 狐火溪谷的雪地：火堆旁邊的雪烤化了一圈，火光照得雪發藍；狐狸到水邊喝水的腳印
  const f3Snow = (g, sn, land, wet, fires) => {
    const M = snowBed(g, 128, 180, sn, { seed: 31, hz: 48, thin: 0.24, inside: (x, y) => land(x, y) && !wet(x, y), bare: (x, y) => { let m = 0; for (const [a, b] of fires) m = Math.max(m, 0.9 - Math.hypot(x - a, (y - b - 1) * 2.2) / 20); return Math.max(m, 0.86 - Math.hypot(x - 271, (y - 151) * 2.3) / 15); } });
    foxTracks(g, [[60, 176, 84, 168, 116, 164, 10], [306, 158, 272, 162, 206, 168, 16], [246, 178, 262, 164, 302, 172, 10], [10, 160, 40, 150, 70, 156, 10]], sn[0], sn[4], M);
    warmSnow(g, 100, fires.map(([x, y]) => [x, y, 30, 0.5, '#5cb0ff', 1.9]));
    // 右邊石頭縫裡的一眼小溫泉，旁邊的雪都化了（白霧在 art-08 的 LIVE.f3）
    P.shadow(g, 271, 152, 9, 2.4, 0.5, '#0a1220'); for (let y = 150; y < 154; y++) for (let x = 264; x < 279; x++) { const q = Math.hypot((x + 0.5 - 271.5) / 7, (y + 0.5 - 152) / 2); if (q < 1) px1(g, x, y, q > 0.78 && y < 152 ? '#1c3044' : P.vnoise(x * 0.5, y, 3) > 0.55 ? '#a8dcec' : '#4a8cb0'); }
    for (const [x, y, w, h] of [[263, 152, 7, 4], [280, 153, 8, 5], [270, 156, 6, 3]]) P.boulder(g, x, y, w, h, '#46586e', { seed: x });
  };
  // 溪水從兩岸往中間結冰：冰面映著天光，有裂紋，靠岸的地方蓋著雪，冰的邊緣一道亮、旁邊的水一道暗；水裡漂著幾片碎冰。開著的水面記在 Explore.f3open，水上的亮點只畫在那裡
  const f3Ice = (g, sn, cx, half, wet) => {
    const N = P.vnoise, IC = ['#254a78', '#376594', '#5486b4', '#84b0d2', '#dceefa'], edge = (y, s) => 0.5 + (N(y * 0.15, s, 41) - 0.5) * 0.46 - Math.max(0, 138 - y) * 0.012 + (N(y * 0.6, s + 4, 42) - 0.5) * 0.12;
    const u = (x, y) => (x + 0.5 - cx(y)) / half(y), open = (x, y) => wet(x, y) && Math.abs(u(x, y)) < edge(y, u(x, y) < 0 ? 1 : 2);
    for (let y = 129; y < 180; y++) for (let x = 60; x < 240; x++) {
      if (!wet(x, y)) continue; const e = Math.abs(u(x, y)), k = (y - 104) / 76;
      if (open(x, y)) { if (!open(x - 1, y) || !open(x + 1, y) || !open(x, y - 1)) px1(g, x, y, '#0f2442'); continue; }
      if (open(x + 1, y) || open(x - 1, y) || open(x, y + 1)) { px1(g, x, y, IC[4]); continue; }
      const n = N(x * 0.06 / k, y * 0.3, 43), c = Math.abs(N(x * 0.09 / k, y * 0.22, 44) - 0.5); let col = P.pick(IC, 0.36 + (n - 0.5) * 0.7 + (N(x * 0.05 / k, y * 1.1, 45) - 0.5) * 0.4, x, y); if (c < 0.012) col = IC[4]; else if (c < 0.026) col = IC[0];
      if (e > 0.98 + (N(x * 0.1, y * 0.3, 46) - 0.5) * 0.5) col = P.pick(sn, 0.72 + (n - 0.5) * 0.7, x, y); px1(g, x, y, col);
    }
    for (let i = 0; i < 9; i++) { const y = Math.round(140 + P.hash(i, 1, 47) * 38), x = Math.round(cx(y) + (P.hash(i, 2, 47) - 0.5) * half(y) * 0.8), w = Math.round((2 + P.hash(i, 3, 47) * 4) * (y - 110) / 60); if (!open(x - w, y) || !open(x + w, y)) continue; for (let a = -w; a <= w; a++) { px1(g, x + a, y, Math.abs(a) > w - 2 ? IC[2] : IC[4]); if (Math.abs(a) < w - 1) px1(g, x + a, y - 1, IC[3]); px1(g, x + a, y + 1, '#0f2442'); } }
    Explore.f3open = open;
  };
  // 林間小徑的春天：原本的樹中間夾著幾棵開花的桃樹，樹底下落了一地花瓣（畫在牌坊、石狐、石燈籠的後面）
  const f1Peach = (g) => {
    const leaf = ['#4e3f60', '#775678', '#a47592', '#cb9aae', '#ecc6cc'], back = leaf.map((c) => P.mix(c, '#5a8f98', 0.24));
    for (const [x, y, h, s, z, L] of [[268, 128, 32, 6, 4.4, back], [42, 128, 34, 4, 5, back], [104, 129, 36, 3, 5, leaf], [242, 131, 42, 12, 5.4, leaf]]) P.bough(g, x, y, h, '#3a3446', { seed: s, leaf: L, w: 3, size: z, depth: 4 });
  };
  const f1Petals = (g) => { for (let i = 0; i < 150; i++) { const [cx, w] = [[104, 34], [246, 40], [166, 90], [50, 40]][i & 3], x = Math.round(cx + (P.hash(i, 1, 71) + P.hash(i, 2, 71) - 1) * w), y = Math.round(127 + Math.pow(P.hash(i, 3, 71), 1.5) * 46); px1(g, x, y, ['#a47592', '#cb9aae', '#ecc6cc'][i % 3]); if (y > 146 && i % 3) px1(g, x + 1, y, '#a47592'); } };
  // 林間小徑的雪地：小徑、燈腳邊的雪化掉了，露出枯草；兩行狐狸腳印從石狐旁邊繞進林子裡。lamps 是 [路的中間, y, 大小, 離路中間多遠]
  const f1Snow = (g, sn, top, onPath, lamps) => {
    const melt = (x, y) => { let m = 0; for (const [cx, ly, s, d] of lamps) for (const q of [-1, 1]) m = Math.max(m, 0.6 - Math.hypot(x - cx - q * d, (y - ly) * 2.2) / (15 * s)); return m; };
    const M = snowBed(g, 122, 180, sn, { seed: 12, hz: 44, inside: (x, y) => y >= top(x) && !onPath(x, y), bare: melt, thin: 0.25 });
    foxTracks(g, [[24, 158, 64, 170, 106, 148, 13], [300, 156, 262, 172, 222, 148, 14], [42, 138, 66, 128, 92, 136, 12], [284, 139, 262, 128, 240, 137, 11]], '#22405c', sn[4], M);
  };
  // ———— 荒山古墓底下的地下河：黃泉渡口 g7、渡船泊處 g8（忘川河灘 g7b 在 art-07，用同一套石頭和霧） ————
  const RIVROCK = ['#050b0e', '#0a161a', '#12242a', '#1e383d', '#305653', '#4f7f78'], RIVFOG = '#2c6462', ROOTPAL = ['#0b0d0e', '#1a1a18', '#2c2a24', '#443f34', '#665d4a'], PIERWOOD = ['#0f0d0f', '#211a1a', '#372a26', '#523f35', '#725a48', '#9a8068'];
  // 洞的深處：青光、遠遠近近的石柱、對岸的石灘。bank(x) 是對岸石灘的高低，glow 是光從哪裡透出來
  const riverCave = (g, wy, glow, bank, pillars, seed) => {
    P.ditherGrad(g, 0, wy, ['#04090c', '#081519', '#10282c', '#1c4444', '#2f6862']); P.ditherGlow(g, glow[0], glow[1], 96, '#58c8b0', 0.42); P.ditherGlow(g, 74, 100, 40, '#6cc8b8', 0.16);
    for (const [cx, w, k, sd] of pillars.filter((q) => q[2] > 0.5)) P.stonePillar(g, cx, w, 6, wy - 1, RIVROCK, { seed: sd, far: [RIVFOG, k] }); P.mistBand(g, wy - 36, wy, '#7cc4b4', 0.28, 'bell');
    for (const [cx, w, k, sd] of pillars.filter((q) => q[2] <= 0.5)) P.stonePillar(g, cx, w, 0, wy, RIVROCK, { seed: sd, far: [RIVFOG, k] });
    P.crag(g, { x0: 0, x1: 320, y0: wy - 24, y1: wy, seed, cw: 9, ch: 8, rim: 0.5, pal: RIVROCK.map((c) => P.mix(c, RIVFOG, 0.26)), inside: (x, y) => y > bank(x) });
  };
  // 牌坊前面一階一階走到水邊的石階：上窄下寬
  const waterSteps = (g, cx, y0, y1, w) => { for (let y = y0; y < y1; y++) { const k = (y - y0) / (y1 - y0), hw = w * (0.8 + k * 0.5), r = Math.floor((y - y0) / 2), f = (y - y0) % 2; for (let x = Math.round(cx - hw); x < cx + hw; x++) px1(g, x, y, P.pick(['#0c1a1c', '#183034', '#2c4e4e', '#4c7a74', '#80b0a4'], (f ? 0.24 : 0.72) + (P.hash(Math.floor((x + r * 5) / 9), r, 3) - 0.5) * 0.24 + (x < cx ? 0.06 : -0.08), x, y)); } };
  // 木頭棧橋（從旁邊看）：橋面一片一片的木板、底下的樁，樁腳泡在水裡；x1 那一頭有繫船的木樁
  const pier = (g, x0, x1, y, seed = 3) => {
    for (let x = x0 + 9; x < x1; x += 21) for (let j = 0; j < 17; j++) for (let i = 0; i < 4; i++) px1(g, x + i, y + 7 + j, j > 12 && P.hash(x + i, j, 2) > 0.5 ? '#2c5a54' : P.pick(PIERWOOD, 0.5 - i * 0.13 - j * 0.014 + (P.hash(x, j >> 1, seed) - 0.5) * 0.2, x + i, y + j));
    for (let j = 0; j < 7; j++) for (let x = x0; x < x1 + Math.round(j * 0.7); x++) { const u = (x - 160) / (60 + j * 1.2) * 60 / 9 + 40, b = Math.floor(u), f = (u - b) * 9, q = P.hash(b, 1, seed); px1(g, x, y + j, q > 0.94 && j > 2 ? '#0c1416' : P.pick(PIERWOOD, f < 1 ? 0.05 : 0.56 + (q - 0.5) * 0.4 + (f < 2 ? 0.12 : 0) + (P.vnoise(x * 0.5, j * 0.8 + b, seed) - 0.5) * 0.3 - j * 0.02, x, y + j)); }
    for (let x = x0; x < x1 + 4; x++) for (let j = 0; j < 4; j++) px1(g, x, y + 7 + j, P.pick(PIERWOOD, [0.86, 0.4, 0.3, 0.06][j] + (P.vnoise(x * 0.14, j, seed + 2) - 0.5) * 0.3, x, y + j));
    for (const [x, h] of [[x1 - 3, 13], [x0 + 46, 9]]) { for (let j = 0; j < h; j++) for (let i = 0; i < 5; i++) px1(g, x + i, y + 6 - j, P.pick(PIERWOOD, j > h - 2 ? 0.9 : 0.66 - i * 0.12 + (P.hash(i, j, x) - 0.5) * 0.16, x + i, y - j)); }
  };
  // 渡船：倒影、烏篷、船頭彎出來的燈竿；回傳燈的位置
  const ferry = (g, x, y, w, dir, o = {}) => {
    P.onWater(g, y + 1, (q) => P.sampan(q, x, y, w, { c: '#5e4634', mat: '#4e5a4a', dir, seed: 5, pole: false, hull: 0.13 }), { h: 15, a: 0.6, amp: o.still ? 0.4 : 1.4, tint: '#0c2a2e', ta: 0.5, seed: 2 });
    const bx = x + dir * (w / 2 - 6), by = y - 13, lx = bx + dir * 13, ly = y - 18; P.limb(g, [[bx, by + 6], [bx + dir * 1, by - 8], [bx + dir * 6, by - 17], [bx + dir * 13, by - 15]], 2, 1, '#4c3a2c');
    P.limb(g, [[x - dir * (w / 2 - 14), y - 10], [x - dir * (w / 2 + 6), y - 40]], 1, 1, '#7c7454');   // 插在船尾、沒有人撐的竹篙
    if (o.out) return [lx, ly];   // 燈被摘走了
    P.ditherGlow(g, lx, ly, 26, '#48ffc4', 0.46); P.lantern(g, lx, ly, '#38e8b4', true); for (let k = 0; k < 9; k++) { const ww = 6 - (k >> 1) + (P.hash(k, 1, 4) > 0.5 ? 2 : 0); if (P.hash(k, 2, 4) > 0.2) { g.globalAlpha = 0.9 - k * 0.07; for (let i = 0; i < ww; i++) px1(g, Math.round(lx - ww / 2 + i + Math.sin(k * 1.7) * (o.still ? 0.3 : 1.4)), y + 3 + k, k < 4 ? '#7cf4cc' : '#38b894'); g.globalAlpha = 1; } }
    return [lx, ly];
  };
  // 飄在半空、浮在水上的引魂燈
  const soulLamps = (g, list, L) => { for (const [x, y, c, r] of list) { P.ditherGlow(g, x, y, 10, c, 0.34); P.lantern(g, x, y, c, true); if (r) L.push({ x, y, c, r }); } };
  // 鎮脈釘的鏡頭會轉到同一層的另一頭（art-09 的 v212nail）：將軍墳堂、青丘祭壇的東西借給那邊畫，兩邊看起來才是同一個地方
  P.tombSet = { glow: glowOf, hall: tombHall, beam: tombBeam, column: tombColumn, floor: tombFloor, steps: stoneSteps, coffin: bronzeCoffin, bowl: bronzeBowl, chest: tombChest, gold: goldHeap };
  P.foxSet = { terrace: foxTerrace, pillar: foxPillar, snow: FOXSNOW, capped, icicles: foxIcicles, snowLip, leafSnow };   // 給 art-09 的鎮脈釘「青丘」用
  P.fortSet = { wall: rammed, merlons };

  // ---------- 4. 核心場景手工重繪（仙俠山水美學全面升級）----------
  if (typeof FLOOR_ART !== 'undefined') Object.assign(FLOOR_ART, {
    // 桃溪河畔：月夜青綠遠山、連通兩岸的斜向透視石拱橋、唯美垂枝細柳、螢火溪岸
    // 2026-12-28 重畫。ss 0 春 1 夏 2 秋 3 冬：樹、草、蘆葦跟著換，春天水面漂著桃花，冬天積雪、兩邊結冰（中間還留一道水）
    river(g, R, ss = 0) {
      const sn = ss === 3 ? P.snowPal(false) : null, S = { day: false, season: ss, snow: !!sn }, N = P.vnoise, H = P.hash, px = (x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
      P.ditherGrad(g, 0, 106, ['#080f28', '#111e42', '#1d325c', '#2c4c70', '#3e6480']);
      P.stars(g, R, 64, 78, '#c8d8ff', '#fff0c4');
      P.ditherGlow(g, 256, 28, 40, '#ffeec4', 0.24); P.moon(g, 256, 28, 11, '#faf4dc', '#d8e4ff', '#22365c');
      P.cloud(g, 26, 24, 62, 11, '#4c668c', '#30466a', '#1d2d4e');
      P.cloud(g, 144, 34, 54, 10, '#486086', '#2c4266', '#1c2c4a');
      // 遠山和山間的霧
      P.peaks(g, R, 98, 34, '#243a5a', { lit: '#3e5e80', dark: '#182842', mist: '#6c90ac', mistH: 14, mistA: 0.38, count: 5, pavilion: true, pavLight: '#ffe088', snow: sn ? sn[2] : null });
      P.peaks(g, R, 104, 22, '#1a3242', { lit: '#2e5262', dark: '#10202e', mist: '#5a8090', mistH: 10, mistA: 0.32, count: 6, trees: !sn, snow: sn ? sn[1] : null });
      // 對岸：樹林、幾戶亮著燈的人家、橋頭的桃樹
      P.farShore(g, 111, { ...S, snow: sn, seed: 6, houses: [[96, 14, 8], [114, 12, 7], [150, 15, 9], [282, 14, 8]] });
      for (const [x, y] of [[99, 106], [104, 106], [117, 107], [154, 105], [159, 105], [286, 106], [291, 106]]) { g.fillStyle = '#ffcf80'; g.fillRect(x, y, 2, 2); g.fillStyle = '#c87a34'; g.fillRect(x, y + 2, 2, 1); P.ditherGlow(g, x + 1, y + 1, 7, '#ffb050', 0.36); }
      const pk = ss === 2 ? P.leafPal('maple', 2, false) : P.leafPal('peach', ss, false);
      for (const [x, h, s] of [[180, 36, 9], [232, 32, 12], [304, 38, 14]]) P.bough(g, x, 111, h, '#2a2230', { seed: s, leaf: pk, snow: sn, depth: 3, size: h * 0.2, w: 2.6 });
      // 溪水：月光、對岸的倒影
      P.lake(g, R, 112, 153, '#2c527e', '#10243e', { mid: '#1c3a60', lit: { x: 268, c: '#f2ecc8', w: 9 }, seed: 9, n: 1.1 }); P.flip(g, 112, 30, { a: 0.6, tint: '#1a3658', ta: 0.3, seed: 5 });
      if (ss === 0) for (let i = 0; i < 190; i++) { const u = H(i, 1, 8), y = 116 + H(i, 2, 8) * 34, x = 60 + u * 250 + N(u * 6, y * 0.06, 3) * 40 - 20; if (N(x * 0.05, y * 0.16, 6) > 0.42) { px(x, y, i % 3 ? '#b888a8' : '#e8bcd0'); if (i & 1) px(x + 1, y, '#94708e'); } }   // 上游漂下來的桃花瓣
      // 月亮在水面上碎成一片一片：越靠近月亮底下越密（LIVE.river 拿來認水面的那五個點不能蓋到）
      for (let i = 0; i < (P.wet ? 0 : 150); i++) {
        const u = (H(i, 1, 31) + H(i, 2, 31) + H(i, 3, 31)) / 1.5 - 1, y = Math.round(114 + H(i, 4, 31) * 35), k = (y - 112) / 40, x = Math.round(238 + u * (54 + k * 44)), w = 1 + Math.round(H(i, 5, 31) * (1.4 + k * 3.6));
        if ([[120, 120], [150, 135], [100, 142], [290, 125], [180, 116]].some(([a, b]) => Math.abs(y - b) < 2 && x - a < 3 && a - x < w + 3)) continue;
        const n = Math.abs(u) < 0.34 ? 0 : Math.abs(u) < 0.7 ? 1 : 2; g.fillStyle = ['#fff6d8', '#d8d2b8', '#8ea2b4'][n]; g.fillRect(x, y, w, 1); if (!n && w > 2) { g.fillStyle = '#a8a894'; g.fillRect(x + 1, y + 1, w - 1, 1); }
      }
      if (sn) riverIce(g, sn);
      // 近岸的草地
      const top = (x) => 150 + Math.sin(x / 34) * 1.2 + Math.sin(x / 11) * 0.6;
      P.bankGrass(g, top, () => 180, { ...S, seed: 12, hz: 98, soil: false, n: 1.15, bloom: ss === 1 ? 0.6 : 1, pal: ss === 2 ? ['#1a242c', '#2c3838', '#474e46', '#69684e', '#948c64'] : null });
      for (let x = 0; x < 320; x++) { const y = Math.round(top(x)); if (!sn) { px(x, y - 1, N(x * 0.14, 3, 5) > 0.45 ? '#7ea4c4' : '#3a5c80'); px(x, y, '#1c2a2e'); } }
      riverBridge(g, sn);
      // 從橋頭往左走的石板小路
      const fs = P.rampOf(sn ? '#6c7890' : '#6a746e');
      for (let i = 0; i < 7; i++) { const sx = 256 - i * 26 + (i % 2) * 3, sy = 161 + Math.round(Math.sin(i * 0.9) * 4), w = 8 + (i % 3); for (let j = -3; j <= 2; j++) { const ww = Math.round(w * Math.sqrt(1 - Math.pow((j + 0.5) / 3.7, 2))); for (let q = -ww; q <= ww; q++) { let c = P.pick(fs, j > 1 ? 0.06 : 0.78 - j * 0.05 - q / 46 + (N((sx + q) * 0.3, j + i * 9, 4) - 0.5) * 0.5, sx + q, sy + j); if (sn && j < 1 && N((sx + q) * 0.2, i * 5 + j * 0.5, 7) > 0.42) c = sn[3 + (j < -1 ? 1 : 0)]; px(sx + q, sy + j, c); } } }
      // 蘆葦、垂柳、溪邊的石頭
      P.reedBed(g, 112, 186, (x) => top(x) + 3, { ...S, h: 23, n: 32, seed: 5, deep: 4 }); P.reedBed(g, 298, 326, (x) => top(x) + 4, { ...S, h: 26, n: 20, seed: 8, deep: 6 });
      P.riverWillow(g, 22, 156, 86, { ...S, seed: 5, lean: 1, drop: 148, wide: 0.94 });
      for (const [x, y, w, h, c] of [[13, 172, 27, 12, '#4c5a5c'], [33, 175, 13, 6, '#58666a'], [306, 171, 30, 14, '#485658'], [287, 174, 13, 6, '#566468']]) {
        P.reliefShape(g, [[x - w * 0.52, y], [x - w * 0.46, y - h * 0.6], [x - w * 0.14, y - h], [x + w * 0.26, y - h * 0.9], [x + w * 0.5, y - h * 0.4], [x + w * 0.56, y]], P.rampOf(c), { r: 6, tex: (a, b, t) => (!sn && N(a * 0.16, b * 0.2, x) > 0.62 && b < y - h * 0.4 ? (t > 0.5 ? '#4e7450' : '#30503c') : t + (N(a * 0.24, b * 0.3, x) - 0.5) * 0.5) });
        if (sn) for (let i = -0.44; i < 0.42; i += 1 / w) for (let j = 0; j < 3; j++) px(x + i * w, y - h * (1 - Math.pow(Math.abs(i + 0.04) * 2, 2.4) * 0.8) + j - 1, sn[4 - (j > 1 ? 1 : 0)]);
      }
      return {
        L: [
          { x: 198, y: 105, c: '#ffb868', r: 8 },
          { x: 236, y: 141, c: '#ffb868', r: 12 },
          { x: 273, y: 141, c: '#ffb868', r: 12 },
        ],
        fx: sn ? [] : ['fireflies'],
      };
    },

    // 桃溪夜市：畫法和白天的菜市場寫在一起（art-07 的 Village141，market）；ss 是季節
    market(g, R, ss) { return Village141.art.market(g, R, false, Village141.look(ss)); },

    // 客棧前院・比武擂台：晨曦青綠山水、飛簷二層雲來客棧門面、石板武場、彩旗圍觀群眾
    arena(g, R) {
      P.ditherGrad(g, 0, 96, ['#5a92cc', '#7eb4e0', '#b4d6ea', '#e8dfca', '#f6e2bc']);
      P.ditherGlow(g, 270, 26, 26, '#fff4c8', 0.52);
      BGX.disc(g, 270, 26, 9, '#fff9de');
      P.cloud(g, 22, 18, 58, 12, '#ffffff', '#edf4fa', '#c8d8e6');
      P.cloud(g, 186, 22, 50, 10, '#fffdf4', '#f0ece0', '#d0d8e2');
      // 遠處青綠仙山與桃溪鎮屋簷
      P.peaks(g, R, 94, 34, '#7098ae', { lit: '#94bcd0', dark: '#547a92', mist: '#e8e4d4', mistH: 14, mistA: 0.45, count: 5, pavilion: true });
      P.peaks(g, R, 98, 20, '#5a8078', { lit: '#7aa294', dark: '#42645c', mist: '#dce0d0', mistH: 8, mistA: 0.35, count: 6, trees: true });
      P.houses(g, R, 104, '#8a7a6a', null);
      // 雲來客棧氣派二層門樓
      // 二樓閣樓
      g.fillStyle = '#c8a678'; g.fillRect(92, 34, 136, 18);
      g.fillStyle = '#8a5838'; for (let x = 92; x <= 228; x += 22) g.fillRect(x, 34, 2, 18);
      for (const wx of [104, 194]) {
        g.fillStyle = '#4a2c1a'; g.fillRect(wx, 38, 22, 10);
        g.fillStyle = '#f2e4c2'; g.fillRect(wx + 1, 39, 20, 8);
        g.fillStyle = '#6a4228'; g.fillRect(wx + 10, 39, 2, 8); g.fillRect(wx + 1, 43, 20, 1);
      }
      // 二樓飛簷黛瓦頂
      for (let k = 0; k < 10; k++) {
        const cw = 166 - k * 4;
        g.fillStyle = k === 9 ? '#d8aa4a' : k < 2 ? '#2e2426' : '#4a3c3e';
        g.fillRect(160 - (cw >> 1), 35 - k, cw, 1);
        if (k >= 2 && k < 9) {
          g.fillStyle = '#685658';
          for (let vx = 160 - (cw >> 1) + 3; vx < 160 + (cw >> 1) - 2; vx += 5) g.fillRect(vx, 35 - k, 1, 1);
        }
      }
      for (const s of [-1, 1]) {
        g.fillStyle = '#4a3c3e'; g.fillRect(160 + s * 84 - (s > 0 ? 1 : 3), 31, 5, 3);
        g.fillStyle = '#d8aa4a'; g.fillRect(160 + s * 86 - (s > 0 ? 0 : 2), 29, 3, 2);
      }
      // 一樓門面
      g.fillStyle = '#dec092'; g.fillRect(68, 54, 184, 54);
      g.fillStyle = '#b49266'; g.fillRect(68, 54, 184, 3);
      for (let x = 70; x <= 250; x += 22) { g.fillStyle = '#8e2c22'; g.fillRect(x, 54, 3, 54); g.fillStyle = '#be4434'; g.fillRect(x, 54, 1, 54); }
      // 一樓飛簷
      for (let k = 0; k < 7; k++) {
        const cw = 216 - k * 4;
        g.fillStyle = k < 2 ? '#342624' : '#523e3a';
        g.fillRect(160 - (cw >> 1), 54 - k, cw, 1);
      }
      for (const s of [-1, 1]) { g.fillStyle = '#523e3a'; g.fillRect(160 + s * 109 - (s > 0 ? 1 : 3), 50, 5, 3); }
      // 金字匾額「雲來客棧」
      g.fillStyle = '#24140c'; g.fillRect(132, 39, 56, 14);
      g.fillStyle = '#e8be50'; g.fillRect(133, 40, 54, 1); g.fillRect(133, 51, 54, 1); g.fillRect(133, 40, 1, 12); g.fillRect(186, 40, 1, 12);
      for (let i = 0; i < 4; i++) {
        const cx = 139 + i * 11;
        g.fillStyle = '#f8d872'; g.fillRect(cx, 43, 7, 6);
        g.fillStyle = '#24140c'; g.fillRect(cx + 2, 45, 3, 2);
      }
      // 朱漆大門與雕花窗
      g.fillStyle = '#2e1810'; g.fillRect(138, 69, 44, 39);
      g.fillStyle = '#6c241c'; g.fillRect(140, 71, 19, 37); g.fillRect(161, 71, 19, 37);
      g.fillStyle = '#e8be50'; g.fillRect(156, 88, 2, 2); g.fillRect(162, 88, 2, 2);
      for (const wx of [86, 206]) {
        g.fillStyle = '#5a3420'; g.fillRect(wx, 66, 28, 20);
        g.fillStyle = '#f6e8c8'; g.fillRect(wx + 2, 68, 24, 16);
        g.fillStyle = '#6e4228'; g.fillRect(wx + 13, 68, 2, 16); g.fillRect(wx + 2, 75, 24, 2);
      }
      P.lantern(g, 124, 62, '#e23a2a', true);
      P.lantern(g, 196, 62, '#e23a2a', true);
      // 門前石階與石板武場
      g.fillStyle = '#9a8e7c'; g.fillRect(130, 104, 60, 4);
      g.fillStyle = '#c8bca6'; g.fillRect(130, 104, 60, 1);
      P.ground(g, 108, '#b8a890', '#a0907a', R, 110, 'stone');
      // 擂台邊框與旗幟
      BGX.banner(g, 18, 66, 12, 36, '#c83a2a');
      BGX.banner(g, 302, 66, 12, 36, '#386aa4');
      const crowd = ['#5a4a6e', '#7c4838', '#3c624e', '#6e5c3a', '#485072'];
      for (let i = 0; i < 9; i++) {
        const x = i < 5 ? 7 + i * 11 : 262 + (i - 5) * 13, y = 117 + (i % 2) * 4, c = crowd[i % crowd.length];
        g.fillStyle = 'rgba(20,12,8,0.3)'; g.fillRect(x - 3, y, 7, 2);
        g.fillStyle = c; g.fillRect(x - 3, y - 11, 7, 11);
        g.fillStyle = P.shade(c, 0.2); g.fillRect(x - 3, y - 11, 2, 10);
        g.fillStyle = '#ecc49c'; g.fillRect(x - 2, y - 16, 5, 5);
        g.fillStyle = '#282030'; g.fillRect(x - 2, y - 17, 5, 2);
      }
      return { L: [{ x: 124, y: 62, c: '#ffb868', r: 8 }, { x: 196, y: 62, c: '#ffb868', r: 8 }], fx: ['petals'] };
    },

    // 狐仙古林・林口：古木夾著一條長青苔的石板小徑，紅色的牌坊立在路口，兩隻石狐狸守著，石燈籠一對一對往林子深處排過去（Explore.f1lamps）
    //  ss 是季節：春天原本的樹中間夾著幾棵開花的桃樹；冬天葉子落光，枝頭、牌坊、石狐、燈頂都是雪，小徑中間踩得露出石板，燈腳的雪被烤化一圈，雪地上是狐狸的腳印
    f1(g, R, ss = 1) {
      const sn = ss === 3 ? FOXSNOW.f1 : null, snFar = sn && sn.map((c) => P.mix(c, '#5a8f98', 0.4)), snMid = sn && sn.map((c) => P.mix(c, '#2c5466', 0.16));
      const N = P.vnoise, H = P.hash, stone = ['#1a2430', '#2e3c48', '#4a5a64', '#6c7c82', '#94a29e', '#c4ccbc'], far = ['#2c5466', '#325c6e', '#386576', '#40707e', '#4a7c88', '#5a8f98'], mid = ['#12222f', '#182c3a', '#203846', '#2a4654', '#385a66', '#507a84'], near = ['#0a121c', '#111c28', '#1b2a37', '#293c49', '#3d5560', '#5f7f86'];
      const lfFar = ['#24505e', '#2c5c68', '#366a74', '#427a82', '#549094'], lfMid = ['#163440', '#1e424c', '#28525a', '#34666a', '#46807e'], lfNear = ['#081a20', '#0e272c', '#173a3a', '#24524c', '#3e7664'], grass = sn ? ['#141e28', '#22303a', '#364246', '#525a50', '#787a60', '#a49e78'] : ['#0c1e24', '#143032', '#1e4440', '#2c5a50', '#447a64', '#6ca080'], moss = sn ? null : '#3a7058';
      const pc = (y) => 166 + Math.pow(Math.max(0, 146 - y) / 30, 1.6) * 24, hw = (y) => Math.max(2.4, (y - 111) * 0.72), lamps = Explore.f1lamps = [];
      P.ditherGrad(g, 0, 128, ['#070e24', '#0f2044', '#1a385c', '#2c5a72', '#4a828c']);
      P.stars(g, R, 46, 62, '#cce0ff', '#fff0d0');
      P.moon(g, 262, 30, 12, '#faf4dc', '#d8e8ff', '#1c3054');
      P.range(g, 128, 44, { seed: 5, list: [[200, 46, 60], [150, 36, 54], [100, 40, 56], [252, 34, 50]], c: '#28485e', lit: '#4c7488', dark: '#1a3048', mist: '#6ea0a6', trees: true, haze: 0.36, snow: sn && '#a4c0ce' });
      // 林子一層一層往後退：越遠越淡
      for (let i = 0; i < 26; i++) { const x = Math.round((i + 0.2 + H(i, 1, 3) * 0.6) * 12.4); if (x > 172 && x < 204) continue; P.tierPine(g, x, 124, 26 + H(i, 2, 3) * 26, { c: '#3c6c7a', trunk: '#345f70', seed: i, snow: snFar }); }
      P.mistBand(g, 88, 126, '#7eb0b4', 0.46, true);
      if (sn) bareLimbs(g, [[14, 34, 44, 1.1, 3], [34, 52, 34, -1, 2], [47, 30, 40, 1.05, 3], [47, 62, 30, -1.05, 2], [70, 44, 38, -1, 2], [92, 26, 44, 1.05, 3], [92, 58, 30, -1.1, 2], [108, 40, 34, 0.95, 2], [108, 22, 26, -0.9, 2], [286, 78, 34, -1.05, 2], [302, 20, 26, -1, 2]], far[1], snFar);
      for (const [x, w] of [[14, 6], [34, 4], [47, 7], [70, 5], [92, 6], [108, 4], [286, 6], [302, 5]]) P.oldTrunk(g, x, 126, w, 190, far, { seed: x, lean: (H(x, 4, 5) - 0.5) * 0.06, flare: 0.6, snow: snFar });
      if (!sn) P.foliage(g, [[0, 26, 26, 18], [30, 14, 26, 18], [62, 24, 24, 15], [92, 12, 24, 16], [112, 28, 14, 9], [306, 20, 26, 17], [322, 44, 18, 12]], lfFar, 3);
      for (const [x, h, s] of [[126, 44, 4], [232, 52, 7], [256, 46, 9], [282, 56, 2]]) P.bough(g, x, 129, h, mid[2], { seed: s, leaf: sn ? null : lfMid, snow: snMid, w: 3, size: 6.5, depth: 4 });
      if (ss === 0) f1Peach(g);
      P.mistBand(g, 98, 132, '#6a9ea6', 0.42, true);
      for (const [x, w, l] of [[30, 11, 0.02], [60, 9, -0.03], [86, 8, 0.04], [296, 12, -0.03]]) P.oldTrunk(g, x, 132, w, 190, mid, { seed: x, lean: l, moss: sn ? null : '#22504c', snow: snMid });
      // 草地和小徑
      const top = (x) => 124 + Math.sin(x * 0.04) * 1.4 + (N(x * 0.1, 1, 6) - 0.5) * 3, onPath = (x, y) => Math.abs(x - pc(y)) < hw(y) + (N(x * 0.2, y * 0.3, 4) - 0.5) * 5;
      const farLamp = [[116, 0.26], [120, 0.36], [127, 0.5], [135, 0.66]].map(([y, s]) => [y, s, hw(y) + 3 + 5 * s]), nearLamp = [[149, 0.78], [169, 1.06]].map(([y, s]) => [y, s, hw(y) + 8 * s]);
      P.hillGrass(g, top, 180, grass, { seed: 12, len1: 7, tone: (x, y) => -0.16 + Math.max(0, 1 - Math.abs(x - pc(y)) / (hw(y) * 2.6)) * 0.2 });
      if (sn) f1Snow(g, sn, top, onPath, farLamp.concat(nearLamp).map(([y, s, d]) => [pc(y), y, s, d]));
      for (const [a, b, ms] of [[113, 132, null], [132, 180, moss]]) P.stoneFloor(g, a, stone, { y1: b, seed: 7, hz: 104, vx: 166, rowH: 11, tileW: 30, moss: ms, inside: onPath, tone: (x, y) => -0.12 - Math.abs(x - pc(y)) / hw(y) * 0.12, snow: sn, path: (x, y) => 1.02 - Math.abs(x - pc(y) - Math.sin(y * 0.16) * 3) / hw(y) * 1.1 });
      if (sn) warmSnow(g, 90, farLamp.concat(nearLamp).flatMap(([y, s, d]) => [-1, 1].map((q) => [Math.round(pc(y) + q * d), y, 30 * s, 0.6])));
      if (ss === 0) f1Petals(g);
      // 小徑往深處去的石燈籠：遠的先畫，牌坊後面三對、前面兩對
      for (const [y, s, q] of farLamp) for (const d of [-1, 1]) { const x = Math.round(pc(y) + d * q); capped(g, sn, { x0: x - 9, x1: x + 10, d: 1, seed: y }, (c) => pathLamp(c, x, y, s, stone.map((k) => P.mix(k, '#5a8e98', 0.34 - s * 0.3)), y + d)); lamps.push([x, Math.round(y - 18 * s), s]); }
      // 紅色的牌坊
      if (sn) P.shadow(g, 170, 143, 56, 3, 0.4, '#14243c'); else { g.fillStyle = 'rgba(4,8,18,0.42)'; g.fillRect(118, 141, 100, 3); g.fillRect(124, 144, 92, 2); }
      P.archway(g, 166, 142, 88, 66, '#b8342a', '#28303e', '青丘', { gold: ['#ffe08a', '#d8a83c', '#8e6420'] });
      if (sn) { foxRoofSnow(g, 166, 74, 114, 13, sn, { ridge: 61.6, lift: 6, seed: 4, skip: (x) => x > 148 && x < 184 }); for (const x of [120, 201]) for (let i = 0; i < 11; i++) { px1(g, x + i, 135 - (i > 1 && i < 9 ? 1 : 0), sn[4]); px1(g, x + i, 136, H(x + i, 1, 5) > 0.5 ? sn[3] : sn[2]); } }
      for (const [x, d] of [[108, 1], [224, -1]]) capped(g, sn, { x0: x - 15, x1: x + 16, y0: 100, d: 2, seed: x }, (c) => gateFox(c, x, 146, d, sn ? stone.map((k) => P.shade(k, -0.14)) : stone));
      for (const [y, s, q] of nearLamp) for (const d of [-1, 1]) { const x = Math.round(pc(y) + d * q); capped(g, sn, { x0: x - 11, x1: x + 12, d: 2, seed: y }, (c) => pathLamp(c, x, y, s, stone, y + d)); lamps.push([x, Math.round(y - 18 * s), s]); }
      lamps.reverse();
      // 兩旁最近的古木，樹腳有石頭和羊齒，頭頂垂著枝葉
      for (const [x, y, w, h] of [[34, 146, 20, 9], [276, 150, 26, 12], [258, 153, 13, 6]]) { if (sn) P.shadow(g, x + 2, y - 1, w * 0.72, h * 0.5, 0.5, sn[0]); capped(g, sn, { x0: x - 14, x1: x + 15, y0: y - h * 1.4 | 0, d: 2.6, seed: x }, (c) => P.boulder(c, x, y, w, h, stone, { seed: x, moss })); }
      if (sn) bareLimbs(g, [[14, 46, 66, 1.16, 5], [16, 82, 40, 1.05, 4], [306, 78, 56, -1.24, 5], [306, 26, 40, -1.1, 4]], '#141f2c', sn);
      barkSnow(g, sn, 166, 3, (c) => P.oldTrunk(c, 4, 166, 30, 200, near, { seed: 3, moss: sn ? null : '#1c443e', lean: 0.02 }));
      barkSnow(g, sn, 168, 8, (c) => P.oldTrunk(c, 316, 168, 34, 200, near, { seed: 8, moss: sn ? null : '#1c443e', lean: -0.03 }));
      if (!sn) {
        P.limb(g, [[14, 40], [36, 24], [62, 16]], 6, 2, '#141f2c'); P.limb(g, [[306, 52], [288, 42], [276, 46]], 6, 2, '#141f2c');
        P.foliage(g, [[0, 4, 40, 15], [40, 2, 30, 13], [76, 0, 26, 11], [108, -2, 18, 8], [24, 22, 20, 9], [58, 16, 16, 7]], lfNear, 5); P.foliage(g, [[322, 4, 36, 17], [288, 0, 26, 11], [250, -4, 22, 9], [300, 24, 16, 8]], lfNear, 9);
      }
      for (let i = 0; i < 26; i++) { const x = Math.round(20 + H(i, 1, 61) * 282), y = Math.round(134 + H(i, 2, 61) * 42); if (Math.abs(x - pc(y)) < hw(y) + 12 || (sn && i % 5 > 2)) continue; P.bladeTuft(g, x, y, 6 + (y - 130) * 0.13, grass, { n: 6, seed: i, tip: !sn && i % 4 === 0 ? '#9ab8c8' : null, snow: sn }); }
      P.mistBand(g, 126, 150, '#7eb0b4', 0.16, 'bell');
      return { L: lamps.filter((q) => q[2] > 0.6).map(([x, y, s]) => ({ x, y, c: '#ffd478', r: Math.round(12 * s) })), fx: sn ? ['lights'] : ['lights', 'fireflies'] };
    },

    // 狐仙古林・迷霧竹林：竹子一根挨一根，全都長得一樣，白霧一層夾一層
    //  冬天（ss 是 3）竹葉上壓著雪，有幾根被雪壓彎了腰；地上的雪蓋住竹葉，小路踩得露出一點土，狐狸的腳印往霧裡去
    f2(g, R, ss = 1) {
      const sn = ss === 3 ? FOXSNOW.f2 : null, fog = sn ? ['#b2cec8', '#cce0da', '#dcece6'] : ['#a8ccbe', '#c0ded2', '#d4eae0'];
      P.ditherGrad(g, 0, 152, sn ? ['#16302c', '#2c524c', '#58827a', '#a4c4bc'] : ['#132c24', '#264e42', '#4c7c6e', '#94bcae']);
      dusted(g, sn && sn.map((c) => P.mix(c, '#5a8a80', 0.36)), { p: 0.46, seed: 5 }, (c) => { for (let i = 0; i < 34; i++) P.bamboo(c, R, i * 9.6 + R() * 6, 152, 150 + R() * 25, '#4c8070', 2); });
      P.haze(g, 24, 170, fog[0], 0.8, { seed: 3, peak: 0.72 });
      dusted(g, sn && sn.map((c) => P.mix(c, '#4c8070', 0.16)), { p: 0.6, seed: 7 }, (c) => { for (let i = 0; i < 13; i++) P.bamboo(c, R, i * 25 + R() * 14, 153, 170, sn ? '#41735c' : '#3c7658', 3); });
      if (sn) for (const [x, h, d, w] of [[70, 168, 1, 3], [238, 176, -1, 3]]) bentBamboo(g, x, 153, h, d, w, '#41735c', sn);
      // 月光斜斜照下來
      g.save(); try { g.fillStyle = '#e4fff2'; for (const sx of [68, 174, 256]) for (let y = 0; y < 156; y++) { const cx = sx + y * 0.24, row = BAYER4[y & 3]; g.globalAlpha = 0.13 * (1 - y / 180); for (let dx = -12; dx <= 12; dx++) { const px = Math.round(cx + dx); if (px >= 0 && px < 320 && (1 - Math.abs(dx) / 13) * 8 > row[px & 3]) g.fillRect(px, y, 1, 1); } } } finally { g.restore(); }
      P.haze(g, 64, 172, fog[1], 0.8, { seed: 8, peak: 0.74 });
      dusted(g, sn, { p: 0.66, seed: 9 }, (c) => { for (const q of [44, 82, 130, 192, 214, 262]) { const x = q + R() * 10; P.bamboo(c, R, x, 154, 170, sn ? '#457d58' : '#418454', 4); } });
      if (sn) bentBamboo(g, 106, 154, 156, 1, 4, '#457d58', sn);
      // 地上厚厚一層竹葉、青苔石頭、冒頭的竹筍，小路走幾步就看不見
      const GR = sn ? ['#222c28', '#38443c', '#545c4c', '#767860', '#9c987a'] : ['#10201a', '#1a3226', '#274a34', '#3a6844', '#5a8e5a'], px = (y) => 176 + Math.sin(y * 0.1) * 16 - (y - 150) * 0.9, soil = (x, y) => y > 148 + (P.vnoise(x * 0.09, 2, 4) - 0.5) * 5;
      P.grassland(g, 144, 180, soil, { pal: GR, dirt: ['#1c241c', '#2f3828', '#454c34', '#5f6544', '#808458'], seed: 9, hz: 112, path: (x, y) => 1.3 - Math.abs(x + 0.5 - px(y)) / (9 + (y - 148) * 0.8), tone: (x, y) => 0.02 + Math.max(0, 158 - y) * 0.03 });
      if (sn) { const M = snowBed(g, 144, 180, sn, { seed: 21, hz: 70, inside: soil, thin: 0.24, bare: (x, y) => 0.44 - Math.abs(x + 0.5 - px(y)) / (10 + (y - 148) * 0.7) * 0.36 + (P.vnoise(x * 0.16, y * 0.34, 6) - 0.5) * 0.5, path: (x, y) => 1 - Math.abs(x + 0.5 - px(y)) / (13 + (y - 148) * 0.9) }); foxTracks(g, [[262, 172, 226, 170, 196, 155, 11], [24, 162, 84, 178, 152, 158, 18]], '#4e716c', '#fbfffd', M); }
      P.haze(g, 138, 170, fog[1], 1, { seed: 21, peak: 0.36, sx: 0.03 });
      for (let i = 0; i < 190; i++) { const x = P.hash(i, 1, 6) * 320, y = 152 + P.hash(i, 2, 6) * 28, s = P.hash(i, 3, 6), n = 2 + (y > 166 ? 1 : 0); if (sn && i % 4) continue; g.fillStyle = ['#2c4a2c', '#466c3c', '#6e8c4a', '#9aa85c', '#8a7a44'][Math.floor(s * 5)]; for (let k = 0; k < n; k++) g.fillRect(Math.round(x + k), Math.round(y + (s > 0.5 ? k >> 1 : -(k >> 1))), 1, 1); }
      for (const [x, y, w, h] of [[136, 155, 15, 8], [148, 157, 9, 5], [222, 154, 12, 6], [282, 156, 17, 9]]) P.snowRock(g, x, y, w, h, x, ['#14201e', '#22322e', '#34463e', '#4c6054', '#6a7e6c', '#94a48c'], sn || ['#1e3c28', '#2e5636', '#437244', '#628e54', '#86ac6c']);
      if (!sn) for (const [x, y, s] of [[122, 158, 5], [205, 157, 6], [212, 159, 4], [270, 160, 5], [40, 157, 5]]) { const h = s * 2 + 3; P.shadow(g, x, y, s, 1.4, 0.5); for (let k = 0; k < h; k++) { const w = Math.max(1, s * 1.1 * Math.pow(1 - k / h, 0.75)); for (let i = -Math.round(w / 2); i < w / 2; i++) { const z = (k + Math.abs(i + (Math.floor(k / 4) % 2 ? 1 : -1))) % 4; px1(g, x + i, y - k, z === 0 ? '#4a3a24' : i < -w * 0.15 ? '#c0a870' : i < w * 0.2 ? '#98804c' : '#6c5834'); } } px1(g, x, y - h, '#7aa258'); }
      const weed = [[130, 157, 7, 6], [230, 156, 7, 6], [292, 158, 8, 7], [70, 154, 6, 5], [188, 153, 6, 5], [160, 179, 8, 6], [262, 178, 9, 7]];
      if (sn) for (const [x, y, n, h] of weed) P.bladeTuft(g, x, y, h + 2, GR, { n, seed: x, snow: sn }); else P.tufts(g, weed, GR, 7);
      dusted(g, sn, { p: 0.72, seed: 11 }, (c) => { for (const bx of [6, 20, 296, 310]) P.bamboo(c, R, bx, 180, 180, sn ? '#4c8a5e' : '#4c945c', 5); });
      P.haze(g, 118, 172, fog[2], 0.62, { seed: 12, peak: 0.52 });
      return { L: [], fx: sn ? ['fogHeavy'] : ['fogHeavy', 'fireflies'] };
    },

    // 狐仙古林・狐火溪谷：溪谷裡飄著一團團藍色的狐火，水面上也是一團一團的，分不出哪個是影子
    //  冬天（ss 是 3）岩壁的石階、松樹、石頭上都是雪，瀑布凍成冰柱，溪水從兩岸往中間結冰，中間還在流；狐火把石頭邊的雪烤化了，藍花只剩火邊那幾朵
    f3(g, R, ss = 1) {
      const sn = ss === 3 ? FOXSNOW.f3 : null, capC = sn ? '#9cbada' : '#3a6058', stoneFires = [[90, 141], [24, 131], [226, 146], [290, 141]];
      P.ditherGrad(g, 0, 130, ['#08102c', '#122048', '#203664', '#3c608c']);
      P.stars(g, R, 56, 72, '#cce0ff');
      P.moon(g, 160, 28, 12, '#f4f6fc', '#b8dcff', '#1e345c');
      P.peaks(g, R, 130, 46, '#1e3250', { lit: '#3a5a84', dark: '#101c32', mist: '#7ca4cc', mistH: 20, mistA: 0.46, count: 5, trees: true, snow: sn && '#7698c0' });
      if (sn) iceFalls(g, 172, 7, 88, 130, 6); else P.falls(g, 172, 7, 88, 130, ['#28508a', '#4a7cb4', '#7cb0dc', '#b4dcf4', '#f0faff'], 6);
      P.haze(g, 104, 136, '#94c0e0', 0.62, { seed: 7 });
      // 兩側峽谷石壁：上面長著松樹和苔
      const wl = (y) => 74 - (y - 20) * 0.2 + (P.vnoise(y * 0.09, 1, 3) - 0.5) * 24 + (y > 112 ? (y - 112) * 0.5 : 0), wr = (y) => 74 - (y - 20) * 0.2 + (P.vnoise(y * 0.09, 4, 3) - 0.5) * 24 + (y > 112 ? (y - 112) * 0.5 : 0);
      const tl = (x) => 20 + Math.pow(x / 62, 2) * 14 + (P.vnoise(x * 0.12, 1, 9) - 0.5) * 16, tr = (x) => 26 + Math.pow((319 - x) / 62, 2) * 12 + (P.vnoise(x * 0.12, 2, 9) - 0.5) * 16;
      const pal = ['#0a1220', '#142236', '#20344e', '#304a68', '#4a6c90', '#86aed0'];
      P.crag(g, { x0: 0, x1: 110, y1: 144, pal, seed: 8, lightX: 1, snow: capC, snowH: 3, inside: (x, y) => x < wl(y) && y > tl(x), tone: (x, y) => -0.1 + x / wl(y) * 0.12 });
      P.crag(g, { x0: 210, x1: 320, y1: 144, pal, seed: 9, snow: capC, snowH: 3, inside: (x, y) => 319 - x < wr(y) && y > tr(x), tone: (x, y) => -0.1 + (319 - x) / wr(y) * 0.12 });
      if (sn) { ledgeSnow(g, (x, y) => x < wl(y) && y > tl(x) + 5, sn, { x1: 110, y0: 34, y1: 132, seed: 3, slope: 0.12, p: 0.62 }); ledgeSnow(g, (x, y) => 319 - x < wr(y) && y > tr(x) + 5, sn, { x0: 210, y0: 38, y1: 132, seed: 6, slope: -0.14, p: 0.62 }); }
      const GR = sn ? ['#121a2a', '#1e2a3a', '#303e4a', '#4e5a58', '#7a8074'] : ['#0b1622', '#12242f', '#1b3640', '#2a4c52', '#42706c'], land = (x, y) => y > 129 + (P.vnoise(x * 0.1, 2, 6) - 0.5) * 3;
      // 溪水：從瀑布底下彎過來，映著月光和狐火，兩岸是卵石
      const cx = (y) => 176 - (y - 129) / 51 * 38 + Math.sin(y * 0.11) * 20 * (y - 129) / 51, half = (y) => 5 + (y - 129) / 51 * 31, wet = (x, y) => y > 128 && Math.abs(x + 0.5 - cx(y)) < half(y) + (P.vnoise(y * 0.3, x > cx(y) ? 1 : 2, 7) - 0.5) * 5 * (y - 124) / 56;
      P.grassland(g, 128, 180, land, { pal: GR, seed: 12, hz: 88, tone: (x, y) => -0.06 - Math.max(0, 138 - y) * 0.012 });
      if (sn) f3Snow(g, sn, land, wet, stoneFires);
      // 崖腳下滾落的大石頭
      mossRock(g, [[58, 134, 26, 14], [262, 134, 26, 15], [24, 142, 30, 13], [80, 138, 18, 9], [240, 138, 18, 10], [44, 141, 20, 10], [280, 141, 24, 12], [310, 144, 26, 13], [4, 145, 20, 11]], ['#0a1220', '#142236', '#20344e', '#304a68', '#4a6c90', '#86aed0'], sn || ['#22444c', '#325c5a', '#467868', '#649478', '#8ab494']);
      const WT = ['#0e2038', '#16304f', '#21486e', '#326690', '#5490b8', '#94c8e4'];
      for (let y = 129; y < 180; y++) { const k = (y - 104) / 76; for (let x = 60; x < 240; x++) { if (!wet(x, y)) continue; const e = Math.abs(x + 0.5 - cx(y)) / half(y), v = P.vnoise(x * 0.07 / k, y * 0.62 / Math.sqrt(k), 5), w = P.vnoise(x * 0.2 / k, y * 1.1, 8), m = Math.max(0, 1 - Math.abs(x + 0.5 - 160 - Math.sin(y * 1.7) * 2) / (5 + (y - 129) * 0.1)); let t = 0.3 + (v - 0.5) * 0.7 + Math.max(0, 140 - y) * 0.03 - e * 0.1 + m * 0.24; if (w > 0.76) t += 0.26; if (m > 0.3 && w > 0.5) t += 0.3; px1(g, x, y, P.pick(WT, Math.max(0, Math.min(0.99, t)), x, y)); if (!wet(x, y - 1) && y > 130) px1(g, x, y, '#0c1a2c'); if (!wet(x + 1, y) || !wet(x - 1, y)) px1(g, x, y, P.hash(x, y, 4) > 0.3 ? '#8cc4e0' : '#3c6c94'); } }
      if (sn) f3Ice(g, sn, cx, half, wet);
      const fires = [[176, 118, 4, 140], [147, 128, 5, 158], [192, 125, 4, 150], [168, 138, 6, 170]];
      for (const [x, y, s, r] of fires) fireRipple(g, x, r, s, wet);
      // 岸邊的卵石、長青苔的大石頭
      const ST = ['#0e1826', '#1a283a', '#2a3c50', '#3e546a', '#5a748a', '#88a2b4'], MO = sn || ['#1c3a42', '#2a5250', '#3c6c5e', '#58886c', '#7ca684'], B = []; for (let i = 0; i < 62; i++) { const y = 133 + Math.pow(P.hash(i, 1, 31), 0.8) * 46, s = i & 1 ? 1 : -1, r = (1 + P.hash(i, 2, 31) * 1.9) * (y - 100) / 62; B.push([cx(y) + s * (half(y) + r + P.hash(i, 3, 31) * 5), y, r, i]); }
      B.sort((a, b) => a[1] - b[1]); for (const [x, y, r, i] of B) P.sculpt(g, Math.round(x), Math.round(y), 1, [['e', 0, -r * 0.4, r, r * 0.62, 0, r]], ST, { seed: i, snow: sn });
      mossRock(g, [[212, 144, 20, 10], [92, 152, 26, 13], [108, 156, 13, 7], [290, 148, 18, 9], [226, 158, 30, 14], [208, 161, 14, 7], [252, 150, 12, 6]], ST, MO);
      const straw = GR.slice(1).concat(sn ? '#a8a890' : '#5c9484'); P.litter(g, 134, 180, sn ? 36 : 80, { pal: straw, spal: ST, seed: 14, hz: 88, stone: 0.2, skip: wet }); P.tufts(g, [[74, 150, 7, 6], [120, 152, 5, 5], [240, 160, 7, 6], [300, 144, 7, 6], [276, 176, 9, 7], [30, 176, 8, 6], [198, 146, 5, 5]], straw, 5);
      for (let i = 0; i < 34; i++) { const x = P.hash(i, 1, 51) * 320, y = 138 + P.hash(i, 2, 51) * 40; if (wet(x - 3, y) || wet(x + 3, y) || (sn && !stoneFires.some(([a, b]) => Math.hypot(x - a, (y - b) * 1.8) < 26))) continue; const k = y > 160 ? 1 : 0, X = Math.round(x), Y = Math.round(y); px1(g, X, Y - 1, '#2c5c5c'); px1(g, X, Y - 2, '#3c7470'); px1(g, X, Y - 3 - k, '#e8f4ff'); for (const d of [-1, 1]) px1(g, X + d, Y - 3 - k, '#8cb8ff'); px1(g, X, Y - 4 - k, '#b4d4ff'); if (k) { px1(g, X, Y - 3, '#3c7470'); px1(g, X, Y - 2, '#6c98e8'); } }   // 夜裡會亮的小藍花
      dusted(g, sn, { p: 0.8, seed: 4 }, (c) => { P.pine(c, 22, 36, 34, '#1c3a40'); P.pine(c, 58, 44, 22, '#1c3a40'); P.pine(c, 298, 40, 34, '#1c3a40'); P.pine(c, 266, 48, 20, '#1c3a40'); });
      const L = [{ x: 160, y: 152, c: '#70b8ff', r: 18 }], blue = ['#2048a8', '#3c8cf0', '#8cd4ff', '#ffffff'];
      for (const [x, y] of stoneFires) { P.ditherGlow(g, x, y - 5, 15, '#5cb0ff', 0.4); P.fire(g, x, y, 7, 11, blue); L.push({ x, y: y - 5, c: '#70b8ff', r: 9 }); }   // 石上的狐火
      for (const [x, y, s] of fires.concat([[112, 112, 3], [66, 104, 3], [214, 100, 3], [252, 116, 4], [138, 96, 2], [120, 134, 3]])) { P.ditherGlow(g, x, y - 2, s * 3, '#5cb0ff', 0.4); P.fire(g, x, y + s, s + 1, s * 2, blue); }   // 飄在水面上的狐火
      return { L, fx: sn ? ['wispsBlue'] : ['wispsBlue', 'fireflies'] };
    },

    // 狐仙古林・月下狐冢：大得嚇人的月亮底下，狐仙祠前面一座座小狐冢、蹲著的石狐，四周開滿白色的彼岸花
    //  冬天（ss 是 3）祠堂的屋頂、台階、小冢、石狐身上都是雪，白色的彼岸花從雪裡開出來；燈腳邊和祠堂前面的雪化了，狐狸的腳印繞著小冢走
    f4(g, R, ss = 1) {
      const sn = ss === 3 ? FOXSNOW.f4 : null, eaves = sn && sn.map((c, i) => P.mix(c, '#e4ecff', 0.1 + i * 0.1));
      P.ditherGrad(g, 0, 126, ['#0a0e28', '#181e46', '#2c3266', '#48487c']);
      P.stars(g, R, 56, 74, '#dce0ff');
      P.moon(g, 160, 52, 32, '#faf5e4', '#e8e0ff', '#2c3262');
      P.cloud(g, 24, 40, 66, 12, '#626498', '#424678', '#2a2e58');
      P.cloud(g, 224, 50, 68, 13, '#626498', '#424678', '#2a2e58');
      P.peaks(g, R, 124, 30, '#222648', { lit: '#3e4272', dark: '#141630', mist: '#868cb8', mistH: 16, mistA: 0.38, count: 5, trees: true, snow: sn && '#7680b0' });
      P.mistBand(g, 108, 128, '#969cc8', 0.28, 'bell');
      const sky0 = sn && g.getImageData(0, 0, 320, 128).data;
      const GR = sn ? ['#141628', '#20243a', '#33384e', '#4e5262', '#76787c'] : ['#0e1424', '#171f36', '#232e4a', '#34425e', '#506078'], ST = ['#1a1c2e', '#2a2d44', '#3e4260', '#585e80', '#7c84a4', '#aab2cc'], land = (x, y) => y > 126 + (P.vnoise(x * 0.1, 2, 6) - 0.5) * 2;
      const F = [[95, 152, 1], [225, 152, -1], [17, 157, 1], [303, 157, -1]], V = [[78, 139, 0.8], [242, 139, 0.8], [12, 141, 0.8], [308, 141, 0.8], [52, 152, 1.05], [268, 152, 1.05]], lampAt = [[112, 146], [208, 146]];
      P.grassland(g, 124, 180, land, { pal: GR, dirt: ['#181a2c', '#282b42', '#3a3e58', '#525774', '#707694'], seed: 15, hz: 86, path: (x, y) => 1.2 - Math.abs(x + 0.5 - 160) / (30 + (y - 130) * 0.8), tone: (x, y) => 0.02 - Math.max(0, 134 - y) * 0.012 + Math.max(0, 1 - Math.abs(x - 160) / 150) * 0.08 });
      const flags = () => flagstones(g, 150, 180, (x, y) => 1.4 - Math.abs(x + 0.5 - 160) / (38 + (y - 150) * 0.9), { pal: ST, hz: 84, size: 18, moss: 0, seed: 6, gap: '#12142a' });
      if (sn) { flags(); f4Snow(g, sn, land, lampAt); }
      // 左右兩座小石祠：石座、小瓦頂、裡頭一點燈
      for (const x of [42, 278]) { P.bricks(g, x - 15, 134, x + 15, 139, '#8a8ea6', { bw: 8, bh: 5, seed: x }); P.bricks(g, x - 10, 118, x + 10, 134, '#9a9eb4', { bw: 7, bh: 5, seed: x + 1 }); g.fillStyle = '#181426'; g.fillRect(x - 5, 122, 10, 12); P.ditherGlow(g, x, 128, 8, '#ffd278', 0.4); g.fillStyle = '#ffe08c'; g.fillRect(x - 1, 126, 3, 5); P.roof(g, x, 118, 34, 10, { c: '#7a3038', ridge: 14, lift: 4, pearl: false }); if (sn) { foxRoofSnow(g, x, 118, 34, 10, eaves, { ridge: 14, lift: 4, seed: x, len: 3 }); snowLip(g, x - 15, x + 15, 134, sn, x, (a) => Math.abs(a - x) < 9); } }
      // 狐仙主祠：白石高階、四根朱柱、重簷青瓦，神龕裡燒著暖黃的燈
      for (let i = 0; i < 5; i++) { const w = 62 + i * 9, y = 136 + i * 3; g.fillStyle = '#c8cce0'; g.fillRect(160 - (w >> 1), y, w, 3); g.fillStyle = '#f0f2fc'; g.fillRect(160 - (w >> 1), y, w, 1); g.fillStyle = '#6c7288'; g.fillRect(160 - (w >> 1), y + 2, w, 1); if (sn) for (let x = 160 - (w >> 1); x < 160 - (w >> 1) + w; x++) { const q = Math.abs(x + 0.5 - 160) - 10 - P.vnoise(x * 0.3, i, 5) * 9; if (q < 0) { px1(g, x, y, '#b4b8cc'); px1(g, x, y + 1, '#9498b0'); continue; } px1(g, x, y, '#eef2ff'); px1(g, x, y + 1, P.hash(x >> 1, i, 6) > 0.4 ? '#d4dcf4' : eaves[3]); if (P.hash(x, i, 7) > 0.66) px1(g, x, y + 2, eaves[3]); } }
      g.fillStyle = '#241828'; g.fillRect(132, 100, 56, 36); for (const x of [134, 175]) { g.fillStyle = '#ffd080'; g.fillRect(x, 106, 11, 22); g.fillStyle = '#6a2a28'; for (let k = 2; k < 11; k += 3) g.fillRect(x + k, 106, 1, 22); for (let y = 110; y < 128; y += 5) g.fillRect(x, y, 11, 1); }
      P.ditherGlow(g, 160, 120, 20, '#ffd278', 0.55); g.fillStyle = '#7a3a2c'; g.fillRect(150, 126, 20, 10); g.fillStyle = '#e0b04c'; g.fillRect(150, 126, 20, 1);
      { const F = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; F(163, 113, 5, 13, '#c8c4e0'); F(165, 109, 5, 9, '#e8e6f4'); F(166, 107, 3, 3, '#ffffff'); F(155, 118, 9, 8, '#e4e0f0'); F(156, 113, 6, 8, '#f8f6fc'); F(154, 109, 7, 5, '#ffffff'); F(152, 112, 3, 2, '#ffffff'); F(152, 112, 1, 1, '#2c2438'); F(155, 105, 2, 4, '#ffffff'); F(159, 105, 2, 4, '#ffffff'); F(155, 106, 1, 2, '#e08070'); F(159, 106, 1, 2, '#e08070'); F(156, 111, 1, 1, '#c8342c'); F(155, 115, 7, 1, '#d83a34'); F(157, 122, 1, 4, '#c8c4e0'); }   // 白狐的神像
      for (const x of [128, 146, 170, 188]) P.column(g, x - 2, 98, 137, 5, '#b83228', { stone: '#b4b8cc' });
      P.dougong(g, 126, 195, 97, '#2e5a64'); P.roof(g, 160, 98, 92, 13, { c: '#3c4470', ridge: 56, lift: 6, skirt: true }); if (sn) foxRoofSnow(g, 160, 98, 92, 13, eaves, { ridge: 56, lift: 6, skirt: true, seed: 8, ice: 0.36 }); g.fillStyle = '#5a2426'; g.fillRect(138, 82, 44, 5); P.roof(g, 160, 82, 66, 13, { c: '#3c4470', ridge: 30, lift: 5 }); if (sn) foxRoofSnow(g, 160, 82, 66, 13, eaves, { ridge: 30, lift: 5, seed: 5 });
      const L = [{ x: 160, y: 52, c: '#f6f0dc', r: 24 }, { x: 160, y: 122, c: '#ffd480', r: 12 }];
      for (const [lx, ly] of lampAt) {
        capped(g, sn, { x0: lx - 7, x1: lx + 8, y0: ly - 24, d: 2, seed: lx }, (c) => P.stoneLantern(c, lx, ly, '#9ca0b6'));
        P.ditherGlow(g, lx, ly - 14, 12, '#88d4ff', 0.38);
        L.push({ x: lx, y: ly - 14, c: '#98dcff', r: 10 });
      }
      if (!sn) flags();
      // 小狐冢一座挨一座，旁邊蹲著石狐
      for (const [x, y, s] of V) foxGrave(g, x, y, s, ST, sn);
      for (const [x, y, d] of F) stoneFox(g, x, y, d, sn ? { c: '#5e6486', snow: [eaves[3], eaves[4]] } : {});
      // 白色的彼岸花，遠的小、近的大，偶爾夾一朵紅的
      const W4 = sn ? ['#a8b2d8', '#e0e6fa', '#ffffff', '#ffffff'] : ['#7478a4', '#b4b8dc', '#eef0fc', '#ffffff'], DIM4 = ['#364070', '#364070', '#364070', '#364070'], lily = []; for (let i = 0; i < 128; i++) { const x = P.hash(i, 1, 61) * 326 - 3, y = 136 + Math.pow(P.hash(i, 2, 61), 0.85) * 44, n = y < 147 ? 0 : y < 170 ? 1 : 2; if (Math.abs(x - 160) < 42 + (y - 140) * 0.7 || F.some(([a, b]) => Math.abs(x - a) < 14 && y > b - 2 && y < b + 16) || V.some(([a, b]) => Math.abs(x - a) < 7 && y > b - 2 && y < b + 13) || (sn && (F.some(([a, b]) => Math.abs(x - a) < 14 && y > b - 14 && y <= b) || lampAt.some(([a, b]) => Math.abs(x - a) < 10 && Math.abs(y - b + 4) < 9)))) continue; lily.push([Math.round(x), Math.round(y), n, i]); } lily.sort((a, b) => a[1] - b[1]); for (const [x, y, n, i] of lily) { if (sn) for (const [a, b] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) P.spiderLily(g, x + a, y + b, n, { c: DIM4, stem: DIM4[0] }); P.spiderLily(g, x, y, n, i % 13 === 5 ? {} : { c: W4, stem: sn ? '#4c8478' : '#3c6070' }); }   // 雪地太亮，花的外面先描一圈暗的
      // 冬天的雪跟天空一樣亮，分不出哪裡是天，所以記下沒被祠堂、小冢擋住的地方；art-08 的遠景（FAR.f4）只畫在這裡面
      if (sn) { const d = g.getImageData(0, 0, 320, 128).data, M = Explore.f4sky = new Uint8Array(320 * 180); for (let i = 0; i < 320 * 128; i++) M[i] = d[i * 4] === sky0[i * 4] && d[i * 4 + 1] === sky0[i * 4 + 1] && d[i * 4 + 2] === sky0[i * 4 + 2] ? 1 : 0; }
      return { L, fx: sn ? ['wispsBlue'] : ['petals', 'wispsBlue'] };
    },

    // 狐仙古林・青丘祭壇：懸崖頂上的圓石壇，底下是雲海；神木掛滿紅繩和燈籠，星星就在枝頭上
    //  冬天（ss 是 3）石壇上積著雪，刻著陣紋的那一圈把雪烤化了，紫光從雪裡透出來；石柱、石階、燈籠、神木的枝葉都壓著雪，只有大鼎的周圍是乾的
    f5(g, R, ss = 1) {
      const sn = ss === 3 ? FOXSNOW.f5 : null;
      P.ditherGrad(g, 0, 138, ['#0e0620', '#201242', '#38205e', '#523274']);
      P.milkyWay(g, R, 10, 88, 290, 14, 24, '#6a4ca4', '#e8d8ff');
      P.stars(g, R, 118, 116, '#e8d8ff', '#ffe8c0');
      P.peaks(g, R, 134, 28, '#201438', { lit: '#3e2a62', dark: '#120a24', mist: '#8e6eb4', mistH: 14, mistA: 0.36, count: 5, snow: sn && '#7a68a8' });
      P.cloudSea(g, R, 140, 16, '#644888', '#3c285a', '#201438');
      foxTerrace(g, 160, 30, sn);
      const L = [{ x: 160, y: 122, c: '#ffe088', r: 16 }];
      // 祭壇後面半圈石柱，柱頂燒著狐火，柱身綁著紅綢
      for (const [x, y, h, l] of [[92, 152, 34, 1], [117, 147, 27, 0], [203, 147, 27, 0], [228, 152, 34, 1]]) {
        foxPillar(g, x, y, h, sn); if (l) L.push({ x, y: y - h - 4, c: '#9ce0ff', r: 9 });
      }
      for (const [w, y, h] of [[92, 154, 8], [72, 147, 7], [54, 140, 7]]) { P.shadow(g, 162, y + h, w / 2 + 5, 2.4, 0.6); P.bricks(g, 160 - (w >> 1), y, 160 + (w >> 1), y + h, '#6e6688', { bw: 14, bh: 7, seed: w, tone: (x) => 0.12 - Math.pow((x - 160 + w / 2) / w, 2) * 0.34 }); for (let i = -1; i <= w; i++) px1(g, 160 - (w >> 1) + i, y - 1, i < w * 0.6 ? '#cfc6e4' : '#a098bc'); for (let i = 0; i < w; i++) if (i % 9 > 1 && i % 9 < 7 && i > 3 && i < w - 4) px1(g, 160 - (w >> 1) + i, y + 3, i % 9 === 4 ? '#443a5c' : '#564c70'); if (sn) stepSnow(g, 160, w, y - 1, h, sn); }
      // 青銅大鼎：鼎裡燒著香，煙往上飄
      P.ditherGlow(g, 160, 116, 24, '#ffe088', 0.42); { const BZ = ['#14181a', '#24302c', '#3c4c3c', '#64683c', '#a48844', '#ecd084'], band = (u, v) => (Math.abs(v + 17) < 0.8 || Math.abs(v + 9.4) < 0.8 ? 0.2 : v > -16 && v < -10 ? ((Math.floor((u + 20) / 2.4) + (v > -13 ? 1 : 0)) % 2 ? -0.16 : 0.08) : 0);
        P.shadow(g, 161, 139, 15, 2, 0.6); P.sculpt(g, 160, 139, 1, [['c', 0, -8, 2.4, 0, -1, 1.7, -2], ['c', -9, -8, 2.8, -10, 0, 1.9, 3], ['c', 9, -8, 2.8, 10, 0, 1.9, 3], ['e', 0, -13, 14, 8, 2, 8, { tex: band }], ['b', -15, -21.5, 15, -18, 5, 1.4, { add: 0.16 }], ['b', -13.4, -28, -9.6, -21, 3, 1.2], ['b', 9.6, -28, 13.4, -21, 3, 1.2]], BZ, { seed: 4 });
        for (const s of [-1, 1]) for (let j = 0; j < 3; j++) px1(g, 160 + s * 12 - (s > 0 ? 1 : 0), 114 + j, '#1c1a30'); for (let i = -13; i < 14; i++) { px1(g, 160 + i, 117, Math.abs(i) < 11 ? (Math.abs(i) < 6 ? '#fff0b8' : '#ffc860') : '#d89a44'); if (Math.abs(i) < 9 && bay(160 + i, 116) < 0.8 - Math.abs(i) * 0.06) px1(g, 160 + i, 116, '#ffd880'); } for (const [d, k] of [[-5, 7], [0, 10], [4, 8]]) { for (let j = 0; j < k; j++) px1(g, 160 + d, 116 - j, '#8a4a34'); px1(g, 160 + d, 116 - k, '#ff9a50'); for (let j = 0; j < 34; j++) { const q = j / 34, X = 160 + d + Math.sin(j * 0.19 + d) * (1 + j * 0.13); if (bay(Math.round(X), 105 - j) < 0.85 - q * 0.8) px1(g, Math.round(X), 115 - k - j, j < 12 ? '#c8b8e4' : '#8470a8'); } } }
      // 左側遠處古松石燈平衡右側靈樹
      dusted(g, sn, { p: 0.86, seed: 4 }, (c) => P.pine(c, 24, 146, 42, '#1e1634'));
      capped(g, sn, { x0: 41, x1: 56, y0: 132, d: 2, seed: 6 }, (c) => P.stoneLantern(c, 48, 156, '#7a7294'));
      L.push({ x: 48, y: 142, c: '#ffd890', r: 10 });
      // 枝頭上的星星（下雨下雪看不到）
      for (const [x, y, s] of P.wet ? [] : [[226, 44, 2], [246, 28, 1], [262, 22, 2], [284, 18, 1], [306, 30, 2], [214, 60, 1], [272, 10, 1], [236, 14, 1], [312, 14, 1]]) { P.ditherGlow(g, x, y, 4 + s * 2, '#c8b0ff', 0.34); for (let k = -s; k <= s; k++) { px1(g, x + k, y, k ? '#d8c8ff' : '#ffffff'); px1(g, x, y + k, k ? '#d8c8ff' : '#ffffff'); } }
      // 右邊的千年靈樹：盤根、展開的樹冠、掛著紅燈籠和祈願的紅綢
      leafSnow(g, [[236, 62, 22, 11], [300, 52, 26, 13], [264, 40, 28, 13]], ['#101f2c', '#18323a', '#24484a', '#38685c', '#5a8c74'], 3, sn);
      { const TW = ['#1c1220', '#33222e', '#513640', '#75504c', '#a27a64']; P.deadwood(g, 276, 157, 96, TW, { snow: sn, seed: 9, w: 17, lx: -1, first: 0, roots: 6, limbs: [[[[276, 150], [271, 134], [280, 114], [274, 92], [281, 60]], 17, 7], [[[277, 102], [258, 84], [236, 70]], 8, 3], [[[278, 96], [298, 80], [314, 62]], 8, 3], [[[276, 88], [264, 72], [256, 58]], 5, 2]] }); }
      leafSnow(g, [[232, 74, 20, 10], [310, 68, 20, 11], [252, 56, 24, 12], [288, 58, 26, 13], [270, 74, 20, 9]], ['#152a34', '#204244', '#2e5c52', '#4a8068', '#80b08c'], 5, sn);
      for (const [y, a, b] of [[121, 267, 287], [125, 266, 285], [130, 263, 282]]) for (let x = a; x <= b; x++) { const u = (x - a) / (b - a), Y = y + Math.round(Math.sin(u * 3.14) * 2.4); px1(g, x, Y, u < 0.3 ? '#f4705c' : u < 0.75 ? '#cc3834' : '#8c2024'); px1(g, x, Y + 1, u < 0.75 ? '#a42a2c' : '#6c1820'); } for (let j = 0; j < 15; j++) { px1(g, 269 - (j >> 2), 133 + j, '#cc3834'); px1(g, 270 - (j >> 2), 133 + j, '#8c2024'); if (j < 11) { px1(g, 274 + (j >> 3), 133 + j, '#e8584c'); px1(g, 275 + (j >> 3), 133 + j, '#a42a2c'); } }
      // 枝上垂掛的紅繩，綁著一張張白紙
      for (const [x0, y0, x1, y1, d] of [[222, 80, 262, 86, 9], [262, 86, 300, 82, 11], [298, 80, 320, 78, 7], [240, 72, 284, 78, 12]]) for (let k = 0; k <= x1 - x0; k++) { const u = k / (x1 - x0), y = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * d); px1(g, x0 + k, y, k % 3 ? '#c83430' : '#8c2024'); if (k % 3 === 0) px1(g, x0 + k, y - 1, '#ec6450'); if (sn && P.vnoise(k * 0.3, x0, 5) > 0.56) px1(g, x0 + k, y - 1, sn[4]); if (k % 9 === 5) { const n = 3 + (k & 3); for (let j = 1; j <= n; j++) { px1(g, x0 + k, y + j, '#f4ecff'); px1(g, x0 + k + 1, y + j, '#b8a8d0'); } } }
      for (const [x, y] of [[228, 92], [250, 96], [266, 90], [296, 92], [312, 86]]) { g.fillStyle = '#c83430'; g.fillRect(x, y - 13, 1, 8); P.lantern(g, x, y, '#f05a40', true); if (sn) { for (let i = -2; i < 3; i++) px1(g, x + i, y - 5, i ? sn[4] : sn[3]); px1(g, x - 1, y - 6, sn[4]); px1(g, x + 1, y - 6, sn[4]); } L.push({ x, y, c: '#ff8060', r: 9 }); }
      return { L, fx: sn ? ['lights', 'sparkles'] : ['lights', 'sparkles', 'petals'] };
    },

    // 孤峰劍冢・劍冢山道：像一把劍的孤峰、兩邊積雪的山壁和老松、往上爬的石階，山道兩旁一柄一柄生鏽的古劍，劍穗在風裡晃（Explore.j1tas）
    j1(g, R) {
      const N = P.vnoise, H = P.hash, snow = ['#7488ac', '#90a4c2', '#adc0d8', '#ccdaea', '#eaf2fb'], rock = ['#161e32', '#26324c', '#3a4a68', '#546786', '#7c90ac', '#b0c0d4'];
      Explore.j1tas = [];
      P.ditherGrad(g, 0, 128, ['#070c1e', '#0f1a38', '#1c2e52', '#34506f', '#668298']);
      P.stars(g, R, 70, 84, '#d0e2ff', '#fff0d0');
      P.moon(g, 258, 28, 11, '#f4f6fc', '#c8dcff', '#283e60');
      P.cloud(g, 26, 30, 70, 9, '#7088a8', '#455c7e', '#293a58'); P.cloud(g, 268, 46, 60, 7, '#7088a8', '#455c7e', '#2c3e5e');
      // 孤峰：正中央一座又高又陡的雪山，兩邊的山矮一截
      P.range(g, 134, 60, { seed: 4, list: [[60, 58, 62], [112, 44, 56], [284, 56, 60], [232, 50, 52], [10, 44, 50]], c: '#566c8c', lit: '#90a8c4', dark: '#384a68', snow: '#dfe9f5', mist: '#93abc0', haze: 0.4 });
      P.range(g, 136, 100, { seed: 9, list: [[166, 104, 58], [140, 60, 40], [196, 66, 44]], c: '#465a7a', lit: '#7e96b6', dark: '#26344e', snow: '#f0f6fd', mist: '#93abc0', haze: 0, sharp: 1.34 });
      P.mistBand(g, 96, 130, '#b4c8d8', 0.46, true);
      // 孤峰腳下的雪坡，石階從這裡爬上去
      const slope = (x) => 136 - 36 * Math.exp(-Math.pow((x - 168) / 46, 2)) - 8 * Math.exp(-Math.pow((x - 110) / 34, 2)) + (N(x * 0.09, 1, 6) - 0.5) * 6;
      for (const [x, h] of [[116, 24], [126, 17], [214, 22], [226, 27], [204, 15]]) P.tierPine(g, x, Math.round(slope(x)) + 2, h, { c: '#33525c', trunk: '#38384a', snow, seed: x });
      P.snowfield(g, 94, 140, snow.map((c) => P.mix(c, '#7488ac', 0.26)), { seed: 8, hz: 60, inside: (x, y) => y > slope(x) });
      for (const [x, w, h] of [[146, 15, 9], [192, 17, 10], [134, 10, 6], [205, 9, 5]]) P.boulder(g, x, Math.round(slope(x)) + 8, w, h, '#5c7090', { seed: x, snow });
      // 兩邊的山壁
      const L = (y) => 62 + (N(y * 0.07, 1, 5) - 0.5) * 20 + Math.max(0, y - 104) * 0.7 - Math.max(0, 84 - y) * 1.1, Rr = (y) => 262 + (N(y * 0.07, 2, 8) - 0.5) * 20 - Math.max(0, y - 104) * 0.6 + Math.max(0, 88 - y) * 1.0, lt = (x) => 46 + x * 0.3 + (N(x * 0.12, 3, 5) - 0.5) * 12, rt = (x) => 52 + (320 - x) * 0.34 + (N(x * 0.12, 3, 9) - 0.5) * 12;
      P.tierPine(g, 10, lt(10) + 4, 40, { c: '#33525c', trunk: '#38384a', snow, seed: 2 }); P.tierPine(g, 30, lt(30) + 4, 28, { c: '#33525c', trunk: '#38384a', snow, seed: 3 }); P.tierPine(g, 306, rt(306) + 4, 34, { c: '#33525c', trunk: '#38384a', snow, seed: 6 });
      P.bluff(g, { x0: 0, x1: 110, y0: 34, y1: 140, inside: (x, y) => x < L(y) && y > lt(x), pal: rock, bw: 24, lh: 22, cw: 9, ch: 14, seed: 3, snow, snowH: 4, rim: 0.3 });
      P.bluff(g, { x0: 220, x1: 320, y0: 34, y1: 140, inside: (x, y) => x > Rr(y) && y > rt(x), pal: rock, bw: 24, lh: 22, cw: 9, ch: 14, seed: 7, snow, snowH: 4, rim: 0.3, tone: () => -0.05 });
      // 山道：從跟前一路往上，過了兩把大劍就變成石階
      const pc = (y) => 160 + Math.sin((y - 118) * 0.062) * 15 + (y - 150) * 0.12;
      P.stairs(g, (y) => 166 - (y - 100) * 0.12, 102, 136, 9, 26, '#6e8098', { seed: 6, snow, h0: 2, h1: 4 });
      P.snowfield(g, 130, 180, snow, { seed: 5, hz: 96, inside: (x, y) => y > 133 + (N(x * 0.05, 1, 4) - 0.5) * 5, path: (x, y) => { const s = (y - 126) / 54, w = 12 + s * 36, d = Math.abs(x - pc(y)) / w; return d < 1 ? Math.min(1, (1 - d) * 2.2) * 1.1 : 0; } });
      // 山道兩旁的古劍：遠的小、近的大，兩把大劍立在石階口
      const far = { haze: '#93abc0', k: 0.34 }, S = [[152, 104, 12, 2, -1, far], [180, 105, 12, 2, 1, far], [140, 112, 13, 2, -2, far], [193, 112, 14, 2, 2, far], [128, 122, 15, 2, -2, far], [204, 122, 16, 2, 3, far], [84, 126, 15, 2, 2, far], [240, 128, 16, 2, -3, far]];
      S.push([126, 138, 58, 8, -4, { rust: 0.55 }], [198, 138, 62, 8, 5, { rust: 0.6 }]);
      S.push([104, 141, 24, 3, -4], [84, 146, 28, 4, 5], [62, 143, 25, 3, -3], [40, 148, 29, 4, -6], [18, 144, 26, 3, 4], [224, 142, 25, 3, 4], [246, 146, 28, 4, -5], [268, 143, 25, 3, 5], [290, 148, 30, 4, -4], [310, 143, 26, 3, 5]);
      S.push([116, 156, 32, 4, 6], [212, 156, 33, 4, -5], [132, 172, 38, 5, -7], [196, 170, 37, 5, 8], [300, 168, 37, 5, 7], [6, 164, 35, 5, -3]);
      S.sort((a, b) => a[1] - b[1]).forEach(([x, y, h, w, t, o], i) => { const [px, py] = oldBlade(g, x, y, h, w, t, Object.assign({ seed: x + y, rust: 0.3 + H(i, 1, 4) * 0.4 }, o)); if (h > 23 && i % 3 !== 1) tassel(g, px + (t < 0 ? -1 : 1), py, h > 50 ? 12 : Math.round(h * 0.24), ['#b83a30', '#b83a30', '#3f6fa8'][i % 3]); });
      return { L: [], fx: ['fog'] };
    },

    // 孤峰劍冢・萬劍坑：腳下是一個大坑，坑壁上插滿了劍，底下全是白霧；坑中央的石柱上插著一把斷過的巨劍
    j2(g, R) {
      P.ditherGrad(g, 0, 118, ['#080c1c', '#121b32', '#1f2e4c', '#3e5478', '#6a84a8']); P.stars(g, R, 48, 62, '#c8d8f8');
      P.moon(g, 72, 26, 11, '#eef4fc', '#a8c8f0', '#18243e'); P.cloud(g, 216, 22, 76, 13, '#4c6084', '#32445f', '#202c44');
      P.peaks(g, R, 100, 44, '#33476a', { lit: '#5c7aa6', dark: '#18243e', snow: '#c4d4e8', mist: '#9ab0cc', mistH: 18, mistA: 0.5, sharp: 1.5, count: 5 });
      // 坑：對面的坑沿是一道弧，坑壁直直往下，越深越淡，最後都是霧
      const rim = (x) => 128 - 31 * Math.sqrt(Math.max(0, 1 - ((x - 170) / 186) ** 2)) + (P.vnoise(x * 0.09, 2, 4) - 0.5) * 4, near = (x) => 149 + (P.vnoise(x * 0.06, 5, 6) - 0.5) * 7, deep = '#a8c0dc', dimS = (k) => PEAKSNOW.map((c) => P.mix(c, FARSNOW, k));
      rockSnow(g, 88, (x, y) => y >= 91 && y < rim(x) + 1, { hz: 62, cover: 0.8, seed: 3, pal: CLIFF.slice(1).map((c) => P.mix(c, FARSNOW, 0.45)), sn: dimS(0.4) });
      const B0 = []; for (let i = 0; i < 26; i++) { const x = 4 + P.hash(i, 1, 31) * 312, y = 95 + P.hash(i, 2, 31) * (rim(x) - 96), [l, o] = anyBlade(i, 31, 0.06, { dim: [FARSNOW, 0.3], hole: false }); B0.push([x, y, l, o]); } blades(g, B0);
      P.crag(g, { x0: 0, x1: 320, y0: 94, y1: 154, seed: 14, cw: 12, ch: 19, rim: 0.42, pal: CLIFF.map((c) => P.mix(c, deep, 0.06)), inside: (x, y) => y > rim(x) && y < near(x) + 2, tone: (x, y) => { const e = y - rim(x); return (e < 3 ? -0.3 : 0) + (x - 170) / 170 * 0.14 - 0.05; } });
      // 坑沿和坑壁上兩道窄窄的岩階積著雪
      const shelf = [(x) => rim(x), (x) => rim(x) + 12 + (P.vnoise(x * 0.045, 9, 5) - 0.5) * 9, (x) => rim(x) + 23 + (P.vnoise(x * 0.05, 4, 5) - 0.5) * 9]; shelf.forEach((f, n) => { for (let x = 0; x < 320; x++) { if (n && P.vnoise(x * 0.08, n, 13) < 0.36) continue; const y = Math.round(f(x)); for (let j = 0; j < 3 - (n > 0); j++) px1(g, x, y + j, PEAKSNOW[j ? 2 : 4 - n]); if (n) px1(g, x, y + 2, CLIFF[0]); } });
      const B1 = []; for (let i = 0; i < 66; i++) { const n = i % 3, x = 3 + P.hash(i, 1, 37) * 314, y = shelf[n](x) + 1; if (y > 143) continue; const [l, o] = anyBlade(i, 37, 0.17 + (Math.abs(x - 170) / 170) * 0.14, { dim: [deep, [0.04, 0.2, 0.4][n]] }); o.a += (x - 170) / 170 * -0.24; B1.push([x, y, l, o]); } blades(g, B1);
      P.haze(g, 108, 146, '#a8c0dc', 0.5, { seed: 5, sx: 0.012 }); P.mistBand(g, 124, 154, '#dce8f6', 0.9, true);
      // 坑中央的石柱和巨劍
      P.ditherGlow(g, 184, 78, 44, '#98d0ff', 0.36); P.jian(g, 176, 34, 134, 11, { c: '#a8bcd4', tilt: 17, rune: '#7cc8ff', tassel: 26, chip: true });
      const crest = (x) => { const u = Math.abs(x - 178 - (P.vnoise(x * 0.1, 7, 2) - 0.5) * 6); return u < 13 ? 112 + (P.vnoise(x * 0.3, 1, 3) - 0.5) * 5 : 112 + Math.pow((u - 13) / 22, 0.7) * 34 + (P.vnoise(x * 0.24, 1, 3) - 0.5) * 7; };
      P.crag(g, { x0: 134, x1: 222, y0: 104, y1: 158, pal: CLIFF, seed: 12, cw: 10, ch: 21, snow: '#dce8f6', snowH: 3, inside: (x, y) => y >= crest(x) });
      const B2 = []; [[152, 0.4], [161, 0.55], [196, 0.6], [203, 0.4]].forEach(([x, k], i) => { const [l, o] = anyBlade(i, 43, k * 0.7); o.a = (x - 177) * 0.012 + (o.a * 0.3); B2.push([x, crest(x) + 3, l, o]); }); blades(g, B2);
      P.mistBand(g, 132, 156, '#e4eefa', 0.85, true); P.haze(g, 126, 150, '#f0f6fe', 0.5, { seed: 15, sx: 0.014 });
      // 我們站的這一邊：坑沿的岩地，薄薄一層雪
      P.crag(g, { x0: 0, x1: 320, y0: 141, y1: 160, seed: 19, cw: 13, ch: 10, rim: 0.7, pal: CLIFF, inside: (x, y) => y > near(x) }); for (let x = 0; x < 320; x++) { const y = Math.round(near(x)); px1(g, x, y, PEAKSNOW[4]); if (P.hash(x, 1, 7) > 0.3) px1(g, x, y + 1, PEAKSNOW[3]); }
      const lip = (x) => near(x) + 4 + P.vnoise(x * 0.13, 3, 9) * 3; rockSnow(g, 146, (x, y) => y > lip(x), { hz: 74, cover: 0.56, seed: 8 });
      const B3 = []; for (let i = 0; i < 22; i++) { const x = 5 + (i + P.hash(i, 1, 53) * 0.9) * 14.6, y = near(x) + 2 + P.hash(i, 2, 53) * 5, [l, o] = anyBlade(i, 53, 0.34); B3.push([x, y, l, o]); }
      for (const [x, y, k, i] of [[7, 173, 0.8, 3], [134, 159, 0.72, 1], [155, 170, 0.9, 9], [178, 160, 0.66, 5], [202, 172, 0.6, 7], [286, 158, 0.75, 12], [314, 175, 1, 2], [276, 177, 0.62, 6]]) { const [l, o] = anyBlade(i, 59, k); B3.push([x, y, l, o]); }
      B3.push([299, 167, 54, { a: 0.22, w: 6.4, seed: 5, rust: 0.5, tassel: ['#a83a34', 18, 1] }]); blades(g, B3);
      P.litter(g, 156, 180, 40, { pal: CLIFF.slice(1), spal: ['#1b263c', '#2c3b56', '#465a78', '#6c84a4', '#a4b8d2'], seed: 6, hz: 96, stone: 1 });
      return { L: [{ x: 184, y: 80, c: '#a0d4ff', r: 16 }], fx: ['fogHeavy', 'wispsBlue'] };
    },

    // 孤峰劍冢・洗劍池：半山腰一潭水，冷得發藍，邊上結著冰；石龜馱著碑，水裡、雪裡插著洗過的劍，右邊山壁上一道凍住的瀑布
    j2b(g, R) {
      P.ditherGrad(g, 0, 112, ['#091022', '#12203c', '#1e3354', '#30507a']); P.stars(g, R, 58, 72, '#d4e4ff');
      P.moon(g, 236, 26, 11, '#f4f6fc', '#c8e0ff', '#243a5a');
      P.peaks(g, R, 110, 46, '#6a82a4', { lit: '#94aecd', dark: '#465a78', snow: '#eef4fc', mist: '#a8c0da', mistH: 16, mistA: 0.46, sharp: 1.5, count: 5 });
      P.cloudSea(g, R, 104, 18, '#dce8f6', '#a8bcd8', '#7c92b4');
      const SN = ['#4a5d80', '#697fa3', '#8fa5c5', '#b4c6dd', '#dce8f6'], pool = (x, y) => Math.hypot((x - 158) / 139, (y - 142.5) / 14) + (P.vnoise(x * 0.055, y * 0.16, 4) - 0.5) * 0.2, snow = (inside) => P.snowfield(g, 114, 180, SN, { seed: 6, hz: 82, inside, path: (x, y) => Math.max(0, 1 - Math.hypot((x - 158) / 160, (y - 163) / 7)) * 0.5 });
      // 右邊的山壁：掛著冰柱，中間一道凍住的瀑布
      const face = (y) => 270 - Math.pow(Math.max(0, (y - 34) / 90), 1.4) * 14 + (P.vnoise(y * 0.09, 3, 5) - 0.5) * 16;
      P.crag(g, { x0: 240, x1: 320, y0: 18, y1: 132, pal: CLIFF, seed: 15, cw: 13, ch: 21, snow: '#e4eef8', snowH: 4, inside: (x, y) => x > face(y) && y > 40 - (x - 262) * 0.36 + (P.vnoise(x * 0.14, 2, 5) - 0.5) * 9, tone: (x) => (x < 276 ? 0.1 : 0) });
      const ICE = ['#3c6490', '#5e8cb8', '#8cb6dc', '#c0def4', '#f4fcff']; for (let y = 54; y < 131; y++) { const w = 5 + (y - 54) * 0.06 + Math.sin(y * 0.24) * 1.4, cx = 292 - (y - 54) * 0.05; for (let i = -Math.ceil(w); i <= w; i++) { const x = Math.round(cx + i), c = P.vnoise(i * 0.7 + 9, y * 0.05, 8), q = i / w; if (Math.abs(q) > 0.86 && P.hash(i, y >> 2, 9) > 0.5) continue; px1(g, x, y, P.pick(ICE, 0.5 + (c - 0.5) * 1.1 - q * 0.2 + (P.hash(x, y, 7) > 0.94 ? 0.3 : 0), x, y)); } }
      for (let i = 0; i < 22; i++) { const x = 262 + P.hash(i, 1, 81) * 56, y0 = 48 + P.hash(i, 2, 81) * 58, n = 3 + P.hash(i, 3, 81) * 8; if (Math.abs(x - 291) < 9 || x < face(y0) + 3) continue; for (let k = 0; k < n; k++) { px1(g, Math.round(x), Math.round(y0 + k), ICE[4 - Math.min(2, Math.floor(k / n * 3))]); if (k < n * 0.4) px1(g, Math.round(x) + 1, Math.round(y0 + k), ICE[1]); } }
      snow((x, y) => y > 115 + (P.vnoise(x * 0.05, 1, 3) - 0.5) * 6 && y < 132);
      for (const [x, y, h, k] of [[34, 121, 34, 0.34], [52, 120, 26, 0.42], [70, 119, 20, 0.5], [212, 119, 21, 0.5], [228, 120, 28, 0.42], [246, 121, 24, 0.36]]) P.snowPine(g, x, y, h, { seed: x, dim: ['#6c86a8', k] });
      for (const [x, y, w, h] of [[84, 128, 15, 9], [104, 126, 10, 6], [206, 127, 12, 7], [228, 129, 17, 10], [126, 127, 9, 6]]) P.snowRock(g, x, y, w, h, x);
      swordStele(g, 160, 129); { const T = (rows, y0) => rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') { px1(g, 156 + x, y0 + y, '#b43a30'); px1(g, 157 + x, y0 + y + 1, '#4c5468'); } }), U = (rows, y0) => rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') px1(g, 156 + x, y0 + y, '#c04438'); }); for (const Q of [T, U]) { Q(['#..#.#...', '.#.#####.', '#..#.#...', '.#######.', '....#.#..', '.#..#.#..', '#..#..#.#', '#.#...###'], 80); Q(['...#...#.', '..#.#..#.', '.#...#.##', '#.###.#.#', '..#.#.#.#', '.#####.##', '..#.#..#.', '.##.##.#.'], 94); } }
      blades(g, [[118, 126, 19, { a: -0.24, w: 2, seed: 3, rust: 0.2 }], [94, 127, 16, { a: 0.3, w: 1.8, seed: 5, rust: 0.5, kind: 'stump' }], [196, 128, 23, { a: 0.2, w: 2.6, seed: 8, rust: 0.15, tassel: ['#5a7494', 7, 1] }], [216, 126, 15, { a: -0.3, w: 1.7, seed: 11, rust: 0.6 }], [244, 129, 18, { a: 0.16, w: 2, seed: 12, rust: 0.4 }]]);
      // 池水：倒映著雪峰和石碑，月光碎成一條一條
      P.lake(g, R, 128, 159, '#4a86b4', '#0f2e54', { mid: '#255a8a', seed: 7, lit: { x: 233, c: '#eaf4ff', w: 10 } }); P.flip(g, 129, 27, { a: 0.62, amp: 1.5, tint: '#2a6090', ta: 0.4, seed: 4 });
      for (const [x, y, len, o] of [[74, 141, 17, { a: 0.18, w: 2.2, seed: 21, rust: 0.4 }], [104, 146, 23, { a: -0.22, w: 2.8, seed: 23, rust: 0.2, tassel: ['#a83a34', 8, 1] }], [186, 139, 16, { a: -0.14, w: 2, seed: 26, rust: 0.5 }], [206, 147, 25, { a: 0.26, w: 3, seed: 27, rust: 0.3 }], [246, 140, 16, { a: -0.28, w: 2, seed: 29, rust: 0.3, kind: 'stump' }], [58, 146, 13, { a: -0.3, w: 2.4, seed: 31, rust: 0.6, kind: 'tip' }]]) { P.onWater(g, y, (q) => P.oldSword(q, x, y, len, Object.assign({ hole: false }, o)), { h: 13, a: 0.5, amp: 1.2, tint: '#1c4a78', ta: 0.42, seed: x }); for (const [d, w, c] of [[1, 9, '#9cc8ea'], [2, 5, '#5e94c0'], [0, 5, '#d4ecfc']]) { g.fillStyle = c; g.fillRect(x - (w >> 1), y + d, w, 1); } }
      // 池邊一圈薄冰，再外面是雪
      for (let y = 126; y < 160; y++) for (let x = 0; x < 320; x++) { const r = pool(x, y); if (r > 1 || r < 0.8) continue; const n = r + (P.vnoise(x * 0.12, y * 0.3, 11) - 0.5) * 0.16, cr = Math.abs(P.vnoise(x * 0.17 + 4, y * 0.4, 12) - 0.5); if (n < 0.87) continue; px1(g, x, y, n < 0.885 ? '#f0faff' : cr < 0.03 ? '#4c86b4' : P.pick(['#5e96c2', '#86b6da', '#b0d4ec', '#d8eefa'], 0.45 + (n - 0.9) * 3 + (P.hash(x, y, 13) - 0.5) * 0.3, x, y)); }
      snow((x, y) => y > 127 && pool(x, y) >= 1); for (let x = 12; x < 308; x++) for (let y = 126; y < 162; y++) if (pool(x, y) >= 1 && pool(x, y + (y < 142 ? 1 : -1)) < 1) { px1(g, x, y, y < 142 ? '#6c86aa' : '#ffffff'); if (y < 142) px1(g, x, y - 1, '#a2b6d2'); }
      for (const [x, y, w, h] of [[16, 142, 30, 17], [38, 136, 16, 9], [4, 152, 20, 12], [296, 141, 30, 15], [276, 135, 15, 9], [314, 150, 24, 17], [262, 156, 9, 4], [150, 159, 10, 5], [166, 160, 6, 3]]) P.snowRock(g, x, y, w, h, x + 3);
      P.snowPine(g, 14, 134, 64, { seed: 3 }); P.snowPine(g, 308, 142, 40, { seed: 8 });
      blades(g, [[32, 148, 22, { a: 0.2, w: 2.8, seed: 41, rust: 0.3 }], [294, 152, 27, { a: -0.24, w: 3.2, seed: 43, rust: 0.5, tassel: ['#8c5648', 9, -1] }], [280, 148, 16, { a: 0.3, w: 2.2, seed: 45, rust: 0.4 }], [310, 170, 38, { a: 0.18, w: 4.4, seed: 47, rust: 0.3 }], [146, 163, 21, { a: -0.34, w: 3, seed: 49, rust: 0.25 }], [174, 172, 25, { a: 0.3, w: 3.4, seed: 52, rust: 0.6, kind: 'stump' }]]);
      P.haze(g, 118, 136, '#e4eefa', 0.34, { seed: 8 });
      return { L: [{ x: 232, y: 142, c: '#a8d0ff', r: 18 }], fx: ['fog', 'wispsBlue'] };
    },

    // 孤峰劍冢・劍心崖：雲海上面一片積雪的崖頂，插著一柄通天古劍，舊劍一柄一柄圍在旁邊，歪歪地朝著它
    j3(g, R) {
      P.ditherGrad(g, 0, 134, ['#080c1c', '#141e3c', '#24365c', '#4c6892']);
      P.stars(g, R, 76, 98, '#d4e2ff', '#fff0c8');
      P.moon(g, 66, 32, 14, '#f8f6e8', '#c8dcff', '#223256');
      P.cloud(g, 212, 30, 84, 14, '#6c86b0', '#465e86', '#2c4064');
      P.peaks(g, R, 130, 44, '#32486c', { lit: '#5c7ca8', dark: '#1c2c48', snow: '#d0deef', mist: '#b8cae0', mistH: 16, mistA: 0.5, sharp: 1.6, count: 4 });
      P.cloudSea(g, R, 136, 30, '#e4ecf6', '#a4b6d0', '#5a6e92');
      P.cloudSea(g, R, 158, 28, '#ccd8ea', '#8296b8', '#425478');
      // 絕頂：一整片積雪的崖頂，插著通天古劍
      const brk = After201.on('j3');   // 無名劍魄倒下以後，巨劍斷成兩截
      P.ditherGlow(g, 126, brk ? 106 : 76, brk ? 30 : 44, '#a8d4ff', brk ? 0.28 : 0.36);
      if (brk) Lair201.j3stump(g); else P.jian(g, 126, 6, 138, 14, { c: '#b4c8e0', rune: '#60c4ff', tassel: 34 });
      const SN = ['#4a5d80', '#697fa3', '#8fa5c5', '#b4c6dd', '#dce8f6'], edge = (x) => 137 + (P.vnoise(x * 0.05, 3, 21) - 0.5) * 6 + Math.pow(Math.abs(x - 150) / 170, 3) * 5 - 2.4 * Math.max(0, 1 - Math.abs(x - 126) / 16);
      P.snowPine(g, 20, 139, 60, { seed: 5 }); P.snowPine(g, 44, 138, 38, { seed: 12 }); P.snowPine(g, 300, 139, 44, { seed: 8 });
      P.snowfield(g, 130, 180, SN, { seed: 21, hz: 52, inside: (x, y) => y >= edge(x) }); for (let x = 0; x < 320; x++) { const y = Math.ceil(edge(x)); px1(g, x, y, '#f4f9ff'); if (P.hash(x, 1, 4) > 0.4) px1(g, x, y + 1, '#dce8f6'); }
      // 雪薄的地方露出底下的岩石，崖邊幾塊大石頭
      for (const [x0, x1, y0, y1, sd] of [[176, 236, 142, 152, 5], [52, 110, 144, 153, 9], [256, 320, 150, 164, 3], [120, 170, 170, 180, 7]]) P.crag(g, { x0, x1, y0, y1, seed: sd, cw: 9, ch: 6, pal: CLIFF, rim: 0.5, snow: SN[4], snowH: 1, inside: (x, y) => { const u = (x - (x0 + x1) / 2) / ((x1 - x0) / 2), v = (y - (y0 + y1) / 2) / ((y1 - y0) / 2); return u * u + v * v < 0.5 + (P.vnoise(x * 0.14, y * 0.3, sd) - 0.5) * 1.5; } });
      for (const [x, y, w, h] of [[62, 141, 12, 6], [214, 141, 18, 9], [230, 142, 10, 5], [274, 144, 14, 8], [318, 158, 24, 15], [4, 158, 18, 11]]) P.snowRock(g, x, y, w, h, x + 3);
      const brokeAt = (x) => brk && x > 134 && x < 252, B = [[80, 141, 20, { a: 0.24, w: 2, seed: 4, rust: 0.4 }], [98, 139, 15, { a: 0.34, w: 1.6, seed: 9, rust: 0.6 }], [152, 139, 17, { a: -0.3, w: 1.8, seed: 14, rust: 0.5 }], [168, 142, 24, { a: -0.2, w: 2.4, seed: 21, rust: 0.3, tassel: ['#a83a34', 9, 1] }], [184, 140, 16, { a: -0.42, w: 1.8, seed: 25, rust: 0.7 }], [202, 143, 21, { a: -0.26, w: 2.2, seed: 33, rust: 0.45, tassel: ['#5a7494', 8, 1] }], [246, 143, 17, { a: -0.36, w: 1.9, seed: 38, rust: 0.6 }], [262, 146, 24, { a: -0.16, w: 2.5, seed: 41, rust: 0.4 }], [288, 145, 18, { a: -0.3, w: 2, seed: 44, rust: 0.7, tassel: ['#a89c90', 8, 1] }], [306, 170, 40, { a: -0.2, w: 4.4, seed: 47, rust: 0.45, tassel: ['#a83a34', 14, 1] }]]; blades(g, B.filter((q) => !brokeAt(q[0])));
      if (After201.still('j3')) Lair201.j3lie(g);
      return { L: [{ x: 126, y: brk ? 106 : 80, c: '#b8dcff', r: brk ? 16 : 24 }], fx: ['sparkles'] };
    },

    // 流霞仙島・霞光海岸：錦霞夕天、遠處仙島山巒、流雲彩海；浪退下去的濕沙映著霞光，中間躺著一隻會漏光的巨貝
    w1(g, R) {
      P.ditherGrad(g, 0, 102, ['#24143e', '#58285c', '#9c426e', '#d86e82', '#f6a892']);
      P.stars(g, R, 34, 44, '#ffe0f0');
      P.moon(g, 70, 28, 10, '#fff6e8', '#ffd4dc', '#6c3464');
      P.cloud(g, 18, 42, 68, 12, '#ffd8c8', '#f298a8', '#984870');
      P.cloud(g, 168, 34, 78, 13, '#ffe0c4', '#f6a89c', '#a85272');
      P.cloud(g, 246, 58, 56, 10, '#ffd8b8', '#ea9294', '#8e446c');
      // 遠海仙島山巒
      P.peaks(g, R, 102, 26, '#7a3c68', { lit: '#be6a84', dark: '#4a2248', mist: '#f4a89c', mistH: 10, mistA: 0.42, count: 4, pavilion: true, pavLight: '#fff0b0' });
      // 流霞碧海與月光倒影
      P.water(g, R, 102, 131, '#b85c86', '#6c3464', 70, '#ffe8d8');
      const shore = (x) => 129 + Math.sin(x * 0.021 + 0.8) * 1.6 + Math.sin(x * 0.12) * 0.8;
      P.beach(g, shore, '#e4b496', { glow: (x) => Math.exp(-Math.pow((x - 70) / 26, 2)) * 0.5 + Math.exp(-Math.pow((x - 160) / 34, 2)) * 0.24 });
      // 水邊的礁石（腳邊圍著一圈浪花）和巨貝：浪會沖到它們後面，所以另外畫在一張紙上，art-08 的 LIVE.w1 畫完浪再疊回來
      const front = PX.canvas(320, 180), f = front.getContext('2d');
      for (const [x, y, w, h, c] of [[30, 142, 26, 17, '#9c667c'], [50, 143, 15, 9, '#8e5c76'], [288, 146, 34, 20, '#945e78'], [266, 147, 15, 9, '#9c667c'], [308, 149, 14, 8, '#885672']]) { P.boulder(f, x, y, w, h, c, { top: 0.3 }); for (let i = -w * 0.7; i < w * 0.7; i++) if (P.hash(Math.round(i) >> 1, x, 3) > 0.3) { f.fillStyle = '#fff0ea'; f.fillRect(Math.round(x + i), y + Math.round(Math.sin(i * 0.5) * 0.8 + 1), 1, 1); } }
      P.giantShell(f, 160, 158, 24); g.drawImage(front, 0, 0); Explore.w1front = front;
      // 沙上散著的貝殼、海星、海螺，右下角一截漂流木
      const A = { a: '#ffd0a4', b: '#f09468', c: '#c8604c', d: '#ffe8c8', e: '#8c3c3c' }, B = { a: '#fffaf2', b: '#ffdce0', c: '#dca0b4', d: '#b8748c' }, C = { a: '#fff6e4', b: '#f4d4b0', c: '#c8987c', d: '#9c6858', e: '#e88c8c' }, D = { a: '#ffb48c', b: '#e87858', c: '#b04c48', d: '#2c1424' };
      P.seaGift(g, 'star', 196, 163, A); P.seaGift(g, 'fan', 128, 158, B); P.seaGift(g, 'conch', 218, 144, C); P.seaGift(g, 'fan', 238, 168, { a: '#fff0d8', b: '#f8d4a8', c: '#d09c80', d: '#a87460' }); P.seaGift(g, 'star', 4, 166, { a: '#ffc4d4', b: '#e8829c', c: '#b04c78', d: '#ffe4ec' }, true); P.seaGift(g, 'crab', 142, 169, D);
      for (let i = 0; i < 22; i++) { const x = Math.floor(R() * 316), y = 145 + Math.floor(R() * 33); if (Math.abs(x - 160) < 24 && y < 160) continue; g.fillStyle = ['#fff2e4', '#ffd0d8', '#f0b49c', '#b87c7c'][i & 3]; g.fillRect(x, y, i % 3 ? 2 : 3, 1); g.fillStyle = '#a86c6c'; g.fillRect(x + 1, y + 1, 2, 1); }
      P.shadow(g, 292, 176, 34, 3, 0.4, '#5a2c48'); P.driftwood(g, [[262, 175], [278, 172], [295, 173], [310, 169], [324, 168]], 4, '#e8c4ae', { limbs: [[[[288, 172], [296, 165], [306, 161]], 2.2, 0.8], [[[275, 172], [270, 166]], 1.6, 0.8], [[[304, 171], [312, 176]], 1.6, 0.8]] });
      return { L: [{ x: 160, y: 149, c: '#ffb8d4', r: 16 }, { x: 70, y: 28, c: '#7c5c70', r: 18 }], fx: ['sparkles', 'petals'] };
    },

    // 蟠桃仙林（桃花林）：晚霞仙山、遠處花海山丘、落花繽紛的桃花陣與碎石板小徑
    w2(g, R) {
      P.ditherGrad(g, 0, 116, ['#221238', '#4c2254', '#863c6e', '#c86a88', '#ec9ca8']);
      P.stars(g, R, 36, 56, '#ffe8f4');
      P.cloud(g, 34, 24, 62, 10, '#ffe4ec', '#f0a4bc', '#9a4c74');
      P.cloud(g, 206, 20, 68, 11, '#ffe4ec', '#f0a4bc', '#9a4c74');
      // 遠處仙山與霧中桃林山坡
      P.peaks(g, R, 112, 34, '#5e325e', { lit: '#9e587c', dark: '#381c42', mist: '#f6c4d4', mistH: 14, mistA: 0.44, count: 5 });
      P.cloudSea(g, R, 118, 14, '#fce4ec', '#e2aec2', '#9c6886');
      // 遠景粉霧花樹剪影（讓整片林子層層疊疊延伸向深處）
      for (let i = 0; i < 9; i++) {
        const bx = 14 + i * 36 + (R() - 0.5) * 14, by = 122 + (i % 2) * 3;
        P.limb(g, [[bx, by], [bx + 1, by - 9]], 3, 2, '#7a4658'); P.foliage(g, [[bx - 7, by - 9, 10, 6], [bx + 8, by - 10, 10, 6], [bx, by - 15, 12, 7]], ['#9c5078', '#b86a90', '#d088a8', '#e8a8c0', '#f8c8d8'], i + 3);
      }
      // 草地一叢一叢、深淺一片一片；中間一條彎彎的碎石板小徑，石縫裡長著草
      const mid = (y) => 160 + Math.sin((y - 124) / 56 * 3.2) * 20 + Math.pow(1 - (y - 124) / 56, 3) * 18, wide = (y) => 6 + (y - 124) / 56 * 31, off = (x, y) => Math.abs(x + 0.5 - mid(y)) / (wide(y) + (P.vnoise(x * 0.11, y * 0.24, 5) - 0.5) * (3 + (y - 124) * 0.12));
      P.hillGrass(g, (x) => 122 + (P.vnoise(x * 0.07, 1, 4) - 0.5) * 4, 180, '#5a8c50', { seed: 14, len0: 2, len1: 6, cover: 0.36, tone: (x, y) => -0.05 - Math.max(0, 1 - Math.abs(off(x, y) - 1.1) * 3) * 0.12 + Math.max(0, 1 - (y - 122) / 14) * 0.12 });
      P.haze(g, 114, 134, '#f0c0d0', 0.42, { seed: 6, peak: 0.4 });   // 林子長在雲上，遠的那一邊讓雲氣蓋著
      P.crazyPath(g, 125, mid, wide, '#b49ca6', { dark: '#34563c' });
      for (let y = 126; y < 180; y++) for (const s of [-1, 1]) { const x = Math.round(mid(y) + s * wide(y)), h = P.hash(y, s + 2, 7); if (h > 0.8) { g.fillStyle = '#6c5868'; g.fillRect(x + s, y, 2, 1); g.fillStyle = h > 0.9 ? '#d4c0c8' : '#9c8694'; g.fillRect(x + s, y - 1, 2, 1); } }   // 路邊的小石子
      // 落花：樹底下、路兩邊一堆一堆的，別的地方零零落落
      const pCols = ['#fff4f8', '#ffc4dc', '#fa96be', '#ffe2ee', '#e87ca4'], petal = (x, y, k) => { x = Math.round(x); y = Math.round(y); g.fillStyle = pCols[k % 5]; g.fillRect(x, y, k % 3 ? 2 : 3, 1); if (k % 4 === 0) { g.fillStyle = '#c86490'; g.fillRect(x + 1, y + 1, 2, 1); } };
      const drift = (cx, cy, rx, ry, n, sd) => { for (let i = 0; i < n; i++) { const a = P.hash(i, 1, sd) * 6.283, d = Math.pow(P.hash(i, 2, sd), 0.8), y = cy + Math.sin(a) * ry * d; if (y > 123 && y < 179) petal(cx + Math.cos(a) * rx * d, y, i); } };
      for (const [x, y, sd] of [[22, 140, 1], [82, 136, 2], [160, 129, 3], [242, 140, 4], [302, 136, 5]]) { P.shadow(g, x + 3, y, 20, 4, 0.34, '#1c3428'); drift(x, y + 1, 24, 5, 64, sd); }
      for (const [x, y, rx, ry, n] of [[118, 152, 16, 3, 34], [226, 156, 20, 3, 40], [186, 173, 16, 3, 30], [40, 174, 26, 4, 40], [284, 162, 22, 3, 34], [134, 170, 14, 3, 26]]) drift(x, y, rx, ry, n, x);
      for (let i = 0; i < 90; i++) petal(P.hash(i, 3, 9) * 316, 126 + P.hash(i, 4, 9) * 52, i);
      for (const [x, y, h] of [[8, 158, 9], [46, 150, 7], [70, 176, 11], [104, 144, 6], [132, 140, 5], [200, 142, 6], [222, 172, 11], [256, 152, 8], [276, 176, 12], [310, 158, 9], [190, 134, 4], [58, 138, 5], [120, 178, 10], [298, 145, 6]]) P.bladeTuft(g, x, y, h, '#6ea45a', { n: 7, seed: x, tip: x % 3 === 0 ? '#fff0f6' : null });
      for (let i = 0; i < 1018; i++) R();   // 亂數照以前畫地面用掉的次數先跳過，後面五棵桃樹才會跟原來長得一模一樣
      // 中景與前景五株仙桃古樹
      for (const [x, h] of [[22, 70], [82, 58], [242, 62], [302, 74]]) P.peachTree(g, R, x, 134 + (h % 8), h);
      P.peachTree(g, R, 160, 128, 86);
      for (const [x, y, sd] of [[22, 142, 11], [82, 138, 12], [160, 130, 13], [242, 142, 14], [302, 138, 15]]) drift(x, y, 15, 2.6, 26, sd);   // 樹根邊積著的落花
      P.lampStone(g, 114, 160, '#b8a4ac', { lit: true, moss: '#5c8450' }); P.lampStone(g, 208, 160, '#b8a4ac', { lit: true, moss: '#5c8450' });
      // 熟透了掉下來的蟠桃
      for (const [x, y, r] of [[284, 172, 4], [294, 174, 4], [289, 168, 3], [16, 176, 4]]) { P.shadow(g, x + 1, y + r, r + 2, 2, 0.4, '#1c3428'); P.ball(g, x, y, r, '#f08ca0'); g.fillStyle = '#ffd8c0'; g.fillRect(x - 1, y - r, 1, r); g.fillStyle = '#5c8a44'; g.fillRect(x + 1, y - r - 1, 3, 1); g.fillRect(x + 2, y - r, 2, 1); }
      for (let i = 0; i < 200; i++) R();   // 同上，天上飄的花瓣也留在原來的地方
      // —— 漫天飛舞的落花繽紛（隨風翩躚的桃花花瓣雨：細瓣＋立體翻飛雙色花瓣）——
      const drawPetal = (fx, fy, kind) => {
        if (fx < 1 || fx > 317 || fy < 1 || fy > 177) return;
        if (kind === 0) {
          // 翻飛大瓣（清晰辨識的粉白彎瓣）
          g.fillStyle = '#f88cb6'; g.fillRect(fx, fy, 2, 1); g.fillRect(fx + 1, fy + 1, 2, 1);
          g.fillStyle = '#fff4fa'; g.fillRect(fx + 1, fy, 1, 1);
        } else if (kind === 1) {
          // 斜飄小花瓣
          g.fillStyle = '#ffb8d4'; g.fillRect(fx, fy, 2, 1);
          g.fillStyle = '#fff8fc'; g.fillRect(fx, fy - 1, 1, 1);
        } else if (kind === 2) {
          // 柔和玫瑰粉瓣
          g.fillStyle = '#ffc8de'; g.fillRect(fx, fy, 2, 1);
          g.fillStyle = '#e878a4'; g.fillRect(fx + 1, fy + 1, 1, 1);
        } else {
          g.fillStyle = '#ffe8f2'; g.fillRect(fx, fy, 2, 1);
        }
      };
      // 三道隨風斜舞的落英流帶（從樹冠與空中一路飄落至草地）
      for (let s = 0; s < 3; s++) {
        const yOff = 14 + s * 44;
        for (let k = 0; k < 32; k++) {
          const u = k / 31;
          const fx = Math.round(u * 316 + (R() - 0.5) * 18);
          const fy = Math.round(yOff + u * 52 + Math.sin(u * 8 + s * 2.2) * 12 + (R() - 0.5) * 16);
          drawPetal(fx, fy, (k + s) % 4);
        }
      }
      // 額外錯落飄散的落花雨（空中、林間、小徑前）
      for (let i = 0; i < 64; i++) {
        const fx = Math.floor(R() * 316), fy = 6 + Math.floor(R() * 162);
        drawPetal(fx, fy, i % 4);
      }
      return { L: [{ x: 114, y: 142, c: '#ffd480', r: 12 }, { x: 208, y: 142, c: '#ffd480', r: 12 }], fx: ['petals', 'fireflies'] };
    },

    // 飛霞瀑：絕壁層岩、雲頂飛瀉金霞瀑布、霧鎖碧潭、鑿壁仙階、崖上桃松
    w2b(g, R) {
      P.ditherGrad(g, 0, 100, ['#26123c', '#5e285c', '#a84c74', '#ec8e96']);
      P.stars(g, R, 28, 42, '#ffe8f4');
      P.peaks(g, R, 94, 40, '#7c4468', { lit: '#c47c92', dark: '#4a2648', mist: '#f8c4c8', mistH: 16, mistA: 0.46, count: 4 });
      P.cloud(g, 14, 12, 68, 13, '#ffe4dc', '#f4a8b4', '#a85878'); P.cloud(g, 226, 8, 72, 13, '#ffe4dc', '#f4a8b4', '#a85878');
      // 瀑布後面的岩壁、再把霞光染紅的瀑布畫上去
      const pal = ['#241226', '#3e223a', '#5c3650', '#7e4f68', '#a87286', '#e0aeb4'];
      P.crag(g, { x0: 100, x1: 220, y0: 12, y1: 150, pal: pal.map(c => P.shade(c, -0.14)), seed: 3, cw: 12, ch: 20, inside: (x, y) => y > 24 + (P.vnoise(x * 0.12, 1, 2) - 0.5) * 8 });
      P.falls(g, 131, 58, 22, 150, ['#c06a78', '#e8909a', '#f8b8b0', '#ffdcd0', '#fffaf4'], 5);
      for (const [x, y, w] of [[150, 62, 20], [168, 96, 16], [139, 112, 14]]) { P.rock(g, x, y + 8, w, 10, '#7e4f68'); for (let i = -w * 0.6; i < w * 0.6; i++) { const u = i / (w * 0.6), t = y + 8 - Math.sqrt(1 - u * u) * 11; g.fillStyle = P.hash(i + 40, y, 1) > 0.4 ? '#fffaf4' : '#ffdcd0'; g.fillRect(Math.round(x + i), Math.round(t), 1, 2); if (Math.abs(u) > 0.8) g.fillRect(Math.round(x + i), Math.round(t), 1, 12 + Math.floor(P.hash(i + 40, y, 2) * 8)); } }
      // 左右兩座險崖，頂上長著桃樹和青苔
      const e = (y, k) => 126 + (P.vnoise(y * 0.08, k, 4) - 0.5) * 20 + Math.max(0, y - 130) * 0.3, tl = (x) => 44 + (P.vnoise(x * 0.05, 1, 7) - 0.5) * 16 - x * 0.1, tr = (x) => 40 + (P.vnoise(x * 0.05, 2, 7) - 0.5) * 16 - (319 - x) * 0.08;
      P.crag(g, { x0: 0, x1: 150, pal, seed: 31, lightX: 1, cw: 15, ch: 19, snow: '#7c8a52', snowH: 3, inside: (x, y) => y < 150 && x < e(y, 1) && y >= tl(x) });
      P.crag(g, { x0: 170, x1: 320, pal, seed: 32, cw: 15, ch: 19, snow: '#7c8a52', snowH: 3, inside: (x, y) => y < 150 && 319 - x < e(y, 5) && y >= tr(x) });
      // 崖底是一片草地，潭邊踩出來的泥地一直通到石階底下；潭邊一圈讓水沖圓的石頭
      const pool = (x, y) => Math.hypot((x - 160) / 80, (y - 149.5) / 8.5), foot = (x) => 139 + (P.vnoise(x * 0.09, 3, 9) - 0.5) * 7;
      P.hillGrass(g, foot, 180, '#6c8a52', { seed: 17, len0: 2, len1: 6, cover: 0.38, dirt: '#7e5a68', rough: 0.5, path: (x, y) => Math.max(1.5 - pool(x, y) * 0.9, 1.05 - Math.abs(y - 153 - Math.sin(x * 0.03) * 2) / 7 - Math.max(0, 226 - x) * 0.02), tone: (x, y) => -0.08 - Math.max(0, 1 - (y - foot(x)) / 7) * 0.24 + Math.max(0, 1.7 - pool(x, y)) * 0.16 });
      for (let x = 0; x < 320; x++) { const y0 = Math.round(foot(x)); g.fillStyle = '#241226'; g.fillRect(x, y0 - 1, 1, 2); }
      // 潭水和水花
      for (let y = 141; y < 158; y++) { const t = (y - 149.5) / 8.5, w = Math.round(80 * Math.sqrt(Math.max(0, 1 - t * t))); for (let i = -w; i < w; i++) { const v = P.vnoise((160 + i) * 0.08, y * 0.6, 4); g.fillStyle = Math.abs(i) > w - 2 ? '#ffe8e8' : v > 0.72 ? '#ffd8d8' : v > 0.5 ? '#dc8c98' : v > 0.28 ? '#b8687e' : '#96506c'; g.fillRect(160 + i, y, 1, 1); } }
      for (const [x, y, w, h, c] of [[80, 151, 13, 7, '#8a6078'], [92, 156, 10, 5, '#7c5570'], [112, 159, 14, 6, '#8a6078'], [204, 159, 13, 6, '#7c5570'], [221, 156, 9, 5, '#8a6078'], [150, 161, 8, 4, '#7c5570']]) P.boulder(g, x, y, w, h, c, { top: 0.3 });
      P.cloud(g, 114, 138, 92, 12, '#fffaf8', '#ffe0e0', '#e6aeb4');
      // 沿右壁鑿上去的石階，外側有木欄
      for (let k = 0; k < 11; k++) { const x = 232 + k * 9, y = 146 - k * 10; g.fillStyle = '#241226'; g.fillRect(x - 1, y + 3, 17, 5); g.fillStyle = '#b89aa2'; g.fillRect(x, y, 15, 4); g.fillStyle = '#f4e8e2'; g.fillRect(x, y, 15, 1); g.fillStyle = '#7e6070'; g.fillRect(x, y + 3, 15, 1); g.fillStyle = '#5a2e2a'; g.fillRect(x + 1, y - 9, 2, 9); g.fillStyle = '#b05a48'; g.fillRect(x + 1, y - 9, 1, 9); BGX.line(g, x + 2, y - 8, x + 12, y - 19, '#c86a54', 1); }
      P.peachTree(g, R, 38, 52, 46); P.peachTree(g, R, 98, 40, 32); P.pine(g, 288, 44, 36, '#3c5a50');
      return { L: [{ x: 160, y: 148, c: '#ffd4c8', r: 22 }], fx: ['petals', 'sparkles'] };
    },

    // 雲頂瑤池：跟劇情裡的 yao_pool（art-09）是同一個地方，這張站在池子的正前方看過去
    //   白玉亭在池子對岸，池邊長著會發光的仙芝；池水很深、一道波紋都沒有，映著亭子、月亮和只有六顆的北斗。y=155 是池子靠人這一邊的邊，頭目在這條線後面的水裡抬頭
    w3(g, R) {
      const N = P.vnoise, H = P.hash, Y = Village141.art.yao, VY = 108, dot = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
      const J = P.rampOf('#b0a7cf'), E = P.rampOf('#c9c1e2'), F = P.rampOf('#7d76a4'), W = ['#05041a', '#090826', '#100e34', '#191646', '#26215c', '#372f76'];
      const stars = Explore.w3stars = Y.stars.map(([x, y]) => [x - 68, Math.round(210 - y * 1.2), Math.round(139.5 + (y - 131) * 0.36)]);   // 六顆星：天上和水裡的位置，會動的那一層也用
      // 天：銀河、月亮、少了一顆的北斗，山頭都在雲海底下
      P.ditherGrad(g, 0, 124, ['#0c0824', '#18113c', '#291e56', '#433474', '#6a5296']);
      P.galaxy(g, [-20, 104, 176, -14], 24, 118, { seed: 21, pal: ['#1c1442', '#2a1f5a', '#3e3074', '#574690', '#7a68b0', '#a898d2', '#e0d4f4'], a: 0.75, star: 0.8 });
      for (let i = 0; i < 150; i++) { const x = Math.floor(R() * 320), y = Math.floor(R() * 92), k = R(), near = stars.some(([a, b]) => Math.hypot(a - x, b - y) < 9); g.globalAlpha = near ? 0.35 : 0.4 + k * 0.6; g.fillStyle = k > 0.8 ? '#ffeec8' : k > 0.5 ? '#f4eeff' : '#a89cdc'; g.fillRect(x, y, 1, 1); if (k > 0.95 && !near) { g.globalAlpha = 0.4; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } g.globalAlpha = 1;
      P.moon(g, 250, 32, 14, '#fff8ec', '#ffe4f8', '#3c2a6c');
      for (const [x, y] of stars) { P.ditherGlow(g, x, y, 8, '#a8b4ff', 0.34); Y.star(g, x, y, 1, 1); }
      P.peaks(g, R, 120, 24, '#3a2c66', { lit: '#6a58a0', dark: '#20163e', mist: '#c8b8e4', mistH: 11, mistA: 0.5, count: 7 });
      P.cloudSea(g, R, 116, 24, '#cfc3ea', '#9385bd', '#5b4d8c');
      // 白玉平台和池子：e 是池邊那條線、f 是池壁露出來多高；左邊的池邊斜斜往人這裡走，右邊一直到畫面外
      const edge = (x) => (x >= 66 ? 134 : 108 + (160 - x) * 0.2766), lip = (x) => 3 + (edge(x) - 134) * 0.1, wet = (x, y) => y < 155 && y >= edge(x) + lip(x);
      for (let y = 125; y < 180; y++) for (let x = 0; x < 320; x++) {
        if (wet(x, y)) continue; const e = edge(x), f = lip(x), k = (y - VY) / 76, wx = (x - 160) / k, z = 1 / k; let c;
        if (y < 155 && y >= e) { const v = (y - e) / f, j = Math.abs(((x >= 66 ? wx : z * 60) / 17 + 90) % 1 - 0.5) > 0.43; c = v < 0.3 ? E[3] : v > 0.8 ? F[0] : j ? F[1] : P.pick(F, 0.62 - v * 0.3 + (N(x * 0.3, y * 0.6, 4) - 0.5) * 0.3, x, y); }
        else if (y < 155 ? (x >= 66 ? y >= 130 : wx > -292) : y < 160) {   // 池邊的收邊石
          const near = y >= 155, d = near ? (y - 155) / 5 : x >= 66 ? (134 - y) / 4 : (-275 - wx) / 17, w = near || x >= 66 ? wx / 34 : z * 1.9, j = (w + 60) % 1 < (near || x >= 66 ? 0.036 : 0.06);
          c = (near ? y === 155 : y >= e - 1) ? '#f8f4ff' : near && y === 159 ? E[1] : j ? E[1] : d > 0.36 && d < 0.5 ? E[2] : P.pick(E, 0.74 + (N(x * 0.12, y * 0.3, 7) - 0.5) * 0.3 - d * 0.16, x, y);
        } else c = P.pick(J, P.jadeSlab(x, y, VY) - Math.max(0, y - 160) * 0.004, x, y);
        dot(x, y, c);
      }
      P.railing(g, 0, 126, 118, 126, '#e6dff6', { gap: 17, h: 11 }); P.railing(g, 202, 126, 322, 126, '#e6dff6', { gap: 17, h: 11 });
      P.pavilion(g, 160, 128, '#ece8f4', '#6476aa');
      // 對岸石頭上的仙芝
      for (const [x, L] of [[94, [[-4, -3, 5, 6, -1], [2, -4, 9, 9, 1], [7, -2, 4, 5, 1]]], [226, [[-6, -2, 4, 5, -1], [0, -4, 8, 8, -1], [5, -3, 5, 6, 1]]], [284, [[-3, -3, 7, 7, -1], [4, -2, 4, 5, 1]]]]) { P.boulder(g, x + 1, 132, 20, 7, '#8a80b0', { flat: true, top: 0.2 }); P.lingzhi(g, x, 132, L); }
      P.vatPeach(g, 14, 145, 15, 76, { seed: 4 });
      // 池水：靠邊看得到水底的石階，往下沉到黑裡；亭子、欄杆、雲、仙芝都倒映在水上
      const im = g.getImageData(0, 0, 320, 180).data, hex = (i) => '#' + [im[i], im[i + 1], im[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      for (let x = 0; x < 320; x++) for (let y = Math.max(134, Math.ceil(edge(x) + lip(x))); y < 155; y++) {
        const d = y - Math.ceil(edge(x) + lip(x)); let c = P.pick(W, 0.8 - (y - 137) / 18 * 0.5 + (N(x * 0.014, y * 0.1, 4) - 0.5) * 0.3, x, y);
        const side = Math.max(0, Math.min(1, (112 - x) / 34)), s = d / (0.35 + (y - VY) / 76 * 0.65), st = s < 6 ? 0 : s < 12 ? 0.4 : s < 15 ? 0.22 : s < 22 ? 0.2 : 0; if (st && side) c = P.mix(c, s < 7.4 || (s > 15 && s < 16.4) ? '#8c88d4' : '#524e9c', st * side);
        const sy = Math.round(133 - (y - 137) * 2.2), q = 0.6 * Math.pow(Math.max(0, 1 - (y - 137) / 24), 1.1); if (x >= 40 && sy > 0) c = P.mix(c, P.mix(hex((sy * 320 + x) * 4), '#1c1850', 0.4), q * Math.min(1, (x - 40) / 30));
        if (d < 1) c = '#131034'; else if (d < 2) c = P.mix(c, '#6a639a', 0.42); if (y === 154) c = P.mix(c, '#05041a', 0.4);
        dot(x, y, c);
      }
      // 水裡的月亮和星星
      for (let y = 138; y < 155; y++) for (let x = 218; x < 283; x++) { const v = 1 - Math.hypot((x - 250) / 32, (y - 146.5) / 9); if (v > 0 && v * 0.62 > (((x & 3) * 4 + (y & 3) * 7) % 16 + 0.5) / 16) dot(x, y, '#4a4290'); }
      for (let j = -4; j <= 4; j++) { const w = Math.round(13.4 * Math.sqrt(1 - (j * j) / 21)); for (let i = -w; i < w; i++) dot(250 + i, 146 + j, P.pick(['#8c80c8', '#b4a8e2', '#dcd2f6', '#fbf4ff'], 0.94 - Math.pow(Math.abs(i / w), 3) * 0.3 - Math.abs(j + 1) * 0.05 - ((i + 6) ** 2 / 16 + (j + 1) ** 2 / 3 < 1 || (i - 3) ** 2 / 20 + (j - 2) ** 2 / 2 < 1 ? 0.26 : 0), i + 20, j + 8)); }
      for (const [x, , y] of stars) { P.ditherGlow(g, x, y, 5, '#7c8cff', 0.3); Y.star(g, x, y, 0.9); }
      Y.lotus(g, P, 108, 144, 3, 1); Y.lotus(g, P, 118, 147, 2, 0); Y.lotus(g, P, 214, 143, 3, 1); Y.lotus(g, P, 224, 146, 2, 0); Y.lotus(g, P, 304, 145, 4, 1); Y.lotus(g, P, 314, 149, 3, 0); Y.lotus(g, P, 290, 150, 3, 0);
      for (let i = 0; i < 30; i++) { const x = Math.round(H(i, 1, 3) * 96), y = Math.round(127 + H(i, 2, 3) * 50); if (y >= 134 && y < 160 && wet(x, y)) continue; dot(x, y, i % 3 ? '#e0a0c0' : '#f6d0e2'); if (i & 1) dot(x + 1, y, '#a8689a'); }
      // 靠人這一邊的池角：石頭上一大叢仙芝，光照在石板上
      P.ditherGlow(g, 300, 174, 24, '#80ffd0', 0.2); P.boulder(g, 304, 177, 32, 12, '#a49ac8', { flat: true, top: 0.24 }); P.boulder(g, 284, 178, 13, 6, '#a49ac8', { flat: true, top: 0.24 });
      P.lingzhi(g, 302, 176, [[-10, -6, 5, 9, -2], [10, -7, 6, 10, 2], [0, -8, 8, 13, -1], [-17, -3, 4, 7, -2], [6, -2, 5, 9, 1]]);
      return { L: [{ x: 140, y: 106, c: '#e07838', r: 7 }, { x: 180, y: 106, c: '#e07838', r: 7 }, { x: 96, y: 121, c: '#2f7c68', r: 7 }, { x: 225, y: 122, c: '#2f7c68', r: 7 }, { x: 301, y: 167, c: '#2f7c68', r: 11 }], fx: ['sparkles'] };
    },

    // 雲海天闕・登天雲階：一道白玉階梯從雲海裡伸出來，一級一級往右上走，過了「雲階」牌樓還在往上，鑽進後面那一大片雷雲裡
    // 每一級旁邊都放著一盞燈，一盞也沒有點過（作者決定 40）；太陽在左上 (72, 34)，雷閣就在右上那片雲的後面
    yq1(g, R) {
      const H = P.hash, N = P.vnoise, cl = (v) => P.clamp(v, 0, 0.99), rc = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
      const JADE = ['#645e88', '#8c86a8', '#b4aec8', '#d2cede', '#ece8f4', '#ffffff'], px = (x, y, pal, t) => { g.fillStyle = P.pick(pal, cl(t), x, y); g.fillRect(x, y, 1, 1); };
      // 一團一團的雲：後面的先畫，每一團左上亮、右下暗
      const puffs = (L, pal, seed, all, lw = 1) => { for (const [cx, cy, rx, ry] of L) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { if (x < 0 || x > 319 || y < 0 || y > 179) continue; const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy + (N(x * 0.22, y * 0.26, seed) - 0.5) * 0.34; if (d < 1) px(x, y, pal, 0.58 - (dy * 0.44 + dx * 0.24) * lw + (d > 0.78 && dy < 0 ? 0.16 * lw : 0) + (N(x * 0.16, y * 0.22, seed + 3) - 0.5) * 0.34 + (all ? all(x, y) : 0)); } };
      const sky = () => {
        P.ditherGrad(g, 0, 130, ['#2c5cb0', '#5088d0', '#8cb8e8', '#c8d6e8', '#f2dcc4', '#fbe6bc']); P.ditherGlow(g, 72, 34, 44, '#fff0b4', 0.6);
        BGX.disc(g, 72, 34, 13, '#fff8dc'); BGX.disc(g, 70, 32, 9, '#ffffff');
        P.peaks(g, R, 126, 42, '#8ea4c8', { lit: '#d0dcf0', dark: '#6278a4', mist: '#f8f0e8', mistH: 18, mistA: 0.55, lightDir: -1, count: 4, pavilion: true });
        // 右上的雷雨雲：朝著太陽的那一邊還是亮的，裡面已經發黑，偶爾透出一點電光。雷閣舊主倒下以後散成一片白雲（art-09 的 After201），只剩台階旁邊一小團還在閃（story-10 的「雷雲裡的鳥巢」）
        const calm = After201.on('yq1'), D = calm ? ['#8e9cc4', '#aab6d6', '#c8d0e6', '#e4e6f2', '#fbf6f4', '#ffffff'] : ['#2c3460', '#414a78', '#5c6694', '#848eb4', '#b4bad4', '#f0e0dc'], T = [[326, 30, 30, 30], [326, 84, 30, 26]]; for (let i = 0; i < 40; i++) { const v = i / 39, a = H(i, 1, 21), b = H(i, 2, 21), y = 6 + v * 104, w = 36 + Math.sin(v * 9 + 1) * 13 + v * 30; T.push([330 - w * a * 1.9, y + (b - 0.5) * 12, 13 + H(i, 3, 21) * 15, 8 + H(i, 4, 21) * 8]); }
        puffs(T, D, 5, (x, y) => 0.02 - (x - 244) / (calm ? 300 : 130) - (y - 40) / 300 + (N(x * 0.06, y * 0.08, 31) - 0.5) * 0.5, 0.46);
        if (calm) { puffs([[304, 72, 14, 10], [287, 79, 13, 8], [316, 80, 12, 8], [300, 84, 22, 7]], ['#2c3460', '#363f6c', '#434c7c', '#565f8e', '#6e78a4', '#8e98bc'], 12); P.ditherGlow(g, 300, 80, 12, '#dfe4ff', 0.4); for (const [a, b, c, d] of [[302, 78, 298, 84], [298, 84, 302, 87], [302, 87, 299, 94]]) BGX.line(g, a, b, c, d, '#ffffff', 1); }
        else { P.ditherGlow(g, 300, 30, 18, '#dfe4ff', 0.5); for (const [a, b, c, d] of [[301, 12, 296, 20], [296, 20, 301, 26], [301, 26, 297, 36], [297, 36, 299, 44], [301, 26, 307, 32]]) { BGX.line(g, a + 1, b, c + 1, d, '#a8b0f0', 1); BGX.line(g, a, b, c, d, '#ffffff', 1); } }
        P.cloud(g, 14, 50, 62, 11, '#ffffff', '#f2f0f8', '#ccd4e8'); P.cloud(g, 120, 30, 62, 12, '#fffdf8', '#f0ecf4', '#d0d0e4');
        P.cloudSea(g, R, 122, 24, '#fffaf4', '#e8e2f0', '#b4b8d4');
      };
      // 燈：銅座、銅蓋、暗暗的燈罩，裡面的燈芯還是白的；k 是遠近的大小
      const lamp = (x, y, k) => {
        x = Math.round(x); y = Math.round(y); const q = (c, a, b, w, h) => rc(c, x + a, y - b, w, h);
        if (k > 0.62) { q('#4a3820', -4, 1, 9, 1); q('#a07c38', -3, 2, 7, 1); q('#e0bc6c', -3, 3, 4, 1); q('#8e6a2c', -1, 9, 3, 7); q('#e8c878', -1, 9, 1, 7); q('#c8a050', -3, 10, 7, 1); q('#5a4424', -3, 17, 7, 7); q('#3c4668', -2, 17, 5, 7); q('#7c8cb0', -2, 17, 2, 3); q('#c8a050', 0, 17, 1, 7); q('#ffffff', 1, 13, 1, 2); q('#8e6a2c', -5, 18, 11, 1); q('#d8b464', -4, 19, 9, 1); q('#f4dc98', -3, 20, 5, 1); q('#c8a050', 2, 20, 2, 1); q('#e8c878', 0, 22, 1, 2); q('#8e6a2c', -5, 17, 1, 2); q('#8e6a2c', 5, 17, 1, 2); return; }
        const st = k > 0.45 ? 3 : k > 0.35 ? 2 : 1; if (k < 0.3) { q('#8e6a2c', 0, 2, 1, 2); q('#5a6688', 0, 5, 2, 3); q('#d8b464', -1, 6, 4, 1); return; }
        q('#5a4420', -2, 1, 5, 1); q('#b08a40', -1, 2, 3, 1); q('#8e6a2c', 0, 2 + st, 1, st); q('#c8a050', -2, 3 + st, 5, 1); q('#6a5a3c', -2, 7 + st, 5, 4); q('#4c5878', -1, 7 + st, 3, 4); q('#8494b4', -1, 7 + st, 1, 2); q('#ffffff', 0, 5 + st, 1, 2); q('#8e6a2c', -3, 8 + st, 7, 1); q('#d8b464', -2, 9 + st, 5, 1); q('#f4dc98', -2, 9 + st, 2, 1); q('#c8a050', 0, 10 + st, 1, 1);
      };
      // 每一級的位置：越往上越小、越密
      const ST = []; for (let i = 0, x = 72, y = 151; i < 23; i++) { const k = 1 / (1 + 0.12 * i); ST.push([x, y, 94 * k, k]); x += 14.4 * k; y -= 8.4 * k; }
      const post = (x, y, h, k) => { const w = k > 0.5 ? 3 : 2; rc('#8e88ac', x + w - 1, y - h, 1, h); rc('#dedaea', x, y - h, w - 1, h); rc('#ffffff', x, y - h, 1, h); rc('#ffffff', x - (k > 0.5 ? 1 : 0), y - h - 1, w + (k > 0.5 ? 1 : 0), 1); if (k > 0.5) rc('#c4bed4', x, y - h - 3, 2, 2); };
      const stair = (i) => {
        const [x, y, w, k] = ST[i], x0 = Math.round(x - w / 2), x1 = Math.round(x + w / 2), Y = Math.round(y), tr = Math.max(1, Math.round(3.2 * k)), ri = Math.max(2, Math.round(6 * k)), wl = Math.round(20 * k + 3);
        // 階梯底下那一面石牆，越往下越淡，最後藏進雲裡
        for (let yy = Y + tr + ri; yy < Y + tr + ri + wl; yy++) for (let xx = x0 + 2; xx < x1 - 1; xx++) { const u = (yy - Y - tr - ri) / wl; if (u * 17 > 3 + BAYER4[yy & 3][xx & 3] * 0.9 + 0) continue; px(xx, yy, JADE, 0.2 + (N(xx * 0.1, yy * 0.2, 6) - 0.5) * 0.24 + u * 0.3 + ((yy - Y) % Math.max(3, Math.round(6 * k)) === 0 ? -0.18 : 0)); }
        for (let yy = Y; yy < Y + tr + ri; yy++) for (let xx = x0; xx < x1; xx++) {
          const top = yy < Y + tr, u = (xx - x) / w, mid = k > 0.42 && Math.abs(u) < 0.16, vein = Math.abs(N(xx * 0.06 + i * 3, yy * 0.2, 9) - 0.5) < 0.03;
          let t = top ? 0.86 - (yy - Y) * 0.02 : yy === Y + tr ? 0.98 : yy === Y + tr + 1 ? 0.16 : yy === Y + tr + ri - 1 ? 0.04 : 0.42; t += (N(xx * 0.12, yy * 0.3 + i * 5, 4) - 0.5) * 0.16 - (u > 0.3 ? (u - 0.3) * 0.5 : 0) - (vein ? 0.14 : 0);
          if (mid) t += Math.abs(Math.abs(u) - 0.155) < 0.01 ? -0.3 : top ? -0.06 : Math.sin(u * 60 + yy * 1.3 + i) > 0.2 ? 0.14 : -0.16;   // 中間那條御路，雕著雲
          px(xx, yy, JADE, t);
        }
      };
      sky();
      // 牌樓後面還有路：窄窄的一條，繞到雷雲裡面去
      for (let i = 0; i < 17; i++) { const u = i / 16, x = 248 + u * 50 - Math.sin(u * 3) * 5, y = 50 - u * 34, w = 15 - u * 11; if (H(i, 2, 4) < (u - 0.66) * 1.6) continue; rc(P.mix('#ffffff', '#aab0d0', u), x - w / 2, y, w, 1); rc(P.mix('#a49ebc', '#646e9c', u), x - w / 2, y + 1, w, 1); }
      P.cloudSea(g, R, 146, 30, '#fbf8fd', '#dcd8ec', '#a4acca');
      // 牌樓底下的玉台
      for (let y = 55; y < 66; y++) { const q = y > 61 ? (y - 61) * 7 : 0; for (let x = 194 + q; x < 279 - q; x++) px(x, y, JADE, y < 57 ? 0.92 : y === 57 ? 0.98 : y === 58 ? 0.3 : (y < 62 ? 0.5 + ((x % 9) < 1 ? -0.24 : 0) : 0.24) + (N(x * 0.12, y * 0.4, 3) - 0.5) * 0.2 - (x > 250 ? (x - 250) / 120 : 0)); }
      for (let i = ST.length - 1; i >= 0; i--) { stair(i); const [x, y, w, k] = ST[i], h = Math.round(9 * k); if (k > 0.3 || i % 2 === 0) post(Math.round(x + w / 2 - 3), Math.round(y + 1), Math.max(3, h), k); lamp(x - w / 2 + 6 * k, y + 1, k); }
      for (let i = 1; i < ST.length - 1; i++) { const [x, y, w, k] = ST[i], [a, b, c, d] = ST[i + 1], h = Math.max(3, Math.round(9 * k)) - 2, h2 = Math.max(3, Math.round(9 * d)) - 2; BGX.line(g, Math.round(x + w / 2 - 2), Math.round(y - h), Math.round(a + c / 2 - 2), Math.round(b - h2), '#f4f0fa', 1); if (k > 0.4) BGX.line(g, Math.round(x + w / 2 - 2), Math.round(y - h + 1), Math.round(a + c / 2 - 2), Math.round(b - h2 + 1), '#9c96b8', 1); }
      // 雲湧到階梯邊上：右邊底下最厚
      puffs([[206, 104, 26, 12], [182, 118, 30, 13], [236, 112, 34, 14], [158, 136, 28, 12], [198, 134, 34, 14], [246, 132, 40, 16], [294, 126, 40, 16], [138, 149, 22, 8], [174, 150, 34, 11], [226, 150, 38, 12], [280, 150, 44, 14]], ['#8e98bc', '#b0b6d2', '#d0d2e6', '#ebeaf5', '#ffffff', '#ffffff'], 8); puffs([[214, 72, 13, 5], [262, 71, 15, 6], [238, 75, 16, 5]], ['#98a0c0', '#bcc0d8', '#dcdcec', '#f4f2fa', '#ffffff', '#ffffff'], 9); puffs([[-2, 146, 26, 10], [22, 152, 22, 7]], ['#a8b0cc', '#c8cce0', '#e2e2f0', '#f4f2fa', '#ffffff', '#ffffff'], 4);
      // 天階底下的迎客玉台
      P.slabs(g, 153, '#b8b2d0', { hz: 104, vx: 160, rowH: 12, tileW: 46, seed: 2, crack: 0.14, tone: (x, y) => 0.12 - (y - 153) * 0.004 - Math.max(0, x - 160) / 900 }); for (let i = 0; i < 2; i++) rc(i ? '#8e88ac' : '#ffffff', 0, 153 + i, 320, 1);
      { const [x, y, w] = ST[0]; for (let i = 0; i < 2; i++) { const a = w + 10 + i * 10, Y = Math.round(y) + 4 + i * 4; for (let yy = Y; yy < Y + 4; yy++) for (let xx = Math.round(x - a / 2); xx < x + a / 2; xx++) px(xx, yy, JADE, (yy === Y ? 0.98 : yy === Y + 1 ? 0.86 : yy === Y + 2 ? 0.44 : 0.1) + (N(xx * 0.1, yy, 4) - 0.5) * 0.12); } }
      P.ditherGlow(g, 236, 36, 28, '#ffe8a8', 0.34); P.archway(g, 236, 56, 58, 32, '#c83a28', '#e0b048', '雲階', { bg: '#1c3a6a', gold: ['#fff0b0', '#e8be58', '#a87824'] });
      return { L: [{ x: 72, y: 34, c: '#fff0c0', r: 24 }, { x: 236, y: 34, c: '#ffe0a0', r: 16 }], fx: ['sparkles', 'petals'] };
    },

    // 九霄雷閣：懸在雷雲裡的空樓。四根纏著閃電的柱子撐起兩層飛簷，底層四面敞開，裡面只有一張桌子，桌上是沒下完的棋。
    //   仙人都走了，燈沒有點（作者決定 40），亮光只有雷電。打倒雷閣舊主以後雷雲散開，不再打雷（After201）
    yq2(g, R) {
      const calm = After201.on('yq2'), r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      P.ditherGrad(g, 0, 180, calm ? ['#080c22', '#141c40', '#263058', '#404a7a'] : ['#060818', '#121632', '#22244a', '#36345e']);
      if (calm) { P.stars(g, R, 100, 120, '#e0e6ff', '#fff0c8'); P.moon(g, 40, 30, 11, '#faf4dc', '#dce0ff', '#141c40'); P.cloud(g, 62, 44, 70, 11, '#5c6494', '#444c7c', '#2c3460'); P.cloud(g, 268, 28, 76, 12, '#5c6494', '#444c7c', '#2c3460'); } else P.cloudSea(g, R, 34, 24, '#363864', '#222446', '#101228');
      P.peaks(g, R, 146, 38, '#1e203e', { lit: '#3a3e6e', dark: '#101228', mist: '#525484', mistH: 14, mistA: 0.38, count: 4 });
      // 閃電與紫白雷光透雲
      if (!calm) { P.ditherGlow(g, 58, 36, 36, '#fff29c', 0.44); P.ditherGlow(g, 266, 30, 32, '#c8dcff', 0.4); HGX.bolt(g, R, 58, 0, 108, '#fff6b0'); HGX.bolt(g, R, 266, 0, 88, '#dceaff'); }
      P.cloudSea(g, R, 140, 24, '#4a4e82', '#2e3160', '#181a3a');
      P.ditherGlow(g, 160, 112, 46, '#8c94e8', 0.4);
      // 石台和木地板
      r('#2a2c50', 72, 146, 176, 10); r('#4c4e74', 72, 145, 176, 6); r('#9498c4', 72, 145, 176, 1);
      for (let y = 136; y < 146; y++) { const k = (y - 136) / 9, hw = Math.round(62 + k * 18); r(P.mix('#302c54', '#565084', k), 160 - hw, y, hw * 2, 1); for (let i = -6; i <= 6; i++) r('#28244a', Math.round(160 + i * (9.4 + k * 2.8)), y, 1, 1); }
      // 後面兩間是格扇，中間那一間整面敞開，看得到外面的雲
      for (const x0 of [100, 198]) {
        r('#1a1834', x0, 78, 22, 59); r('#3c4274', x0 + 2, 80, 18, 36); for (let x = x0 + 5; x < x0 + 20; x += 4) r('#1a1834', x, 80, 1, 36); for (let y = 85; y < 116; y += 6) r('#1a1834', x0 + 2, y, 18, 1);
        r('#5c66a4', x0 + 2, 80, 2, 4); r('#2a2648', x0 + 2, 119, 18, 15); r('#4a4474', x0 + 2, 119, 18, 1); r('#1a1834', x0 + 10, 121, 1, 12);
      }
      r('#3c3866', 130, 133, 60, 1); r('#26224a', 130, 134, 60, 2);
      for (const x of [122, 190]) P.column(g, x, 76, 139, 8, '#40446f', { dragon: '#90a8f0', gold: '#7a82b8', stone: '#565a86' });
      // 桌椅：兩張凳子都往後挪開了，桌上的棋才下到一半；棋盒、乾了的茶杯、空的點心盤還放在旁邊
      const stool = (x, y) => { r('#1c1a38', x - 1, y, 12, 1); r('#5a3e34', x, y - 7, 10, 7); r('#7c5848', x + 1, y - 7, 3, 7); r('#3c2820', x + 8, y - 7, 2, 7); r('#c0986c', x, y - 8, 10, 1); r('#a07c58', x + 1, y - 9, 8, 1); r('#d8a848', x, y - 5, 10, 1); r('#d8a848', x, y - 2, 10, 1); };
      stool(126, 144); stool(186, 146);
      r('#1c1a38', 143, 145, 35, 1);
      for (const x of [147, 171]) { r('#4c3228', x, 134, 3, 12); r('#7c5644', x, 134, 1, 12); } r('#4c3228', 150, 140, 21, 1);
      r('#caa076', 147, 129, 27, 1); r('#a87c58', 146, 130, 29, 1); r('#a87c58', 145, 131, 31, 1); r('#b88c64', 144, 132, 33, 1); r('#74503c', 144, 133, 33, 2); r('#3c261e', 144, 135, 33, 1);
      r('#6c4a26', 151, 130, 20, 2); r('#9c7440', 151, 129, 20, 1);   // 棋盤
      for (let j = 0; j < 5; j++) { const w = 16 + j, x = 161 - (w >> 1); r(j % 2 ? '#d4ac68' : '#f0cc88', x, 124 + j, w, 1); for (let i = 2; i < w; i += 3) r('#a88044', x + i, 124 + j, 1, 1); }
      for (const [x, y] of [[156, 124], [159, 125], [163, 125], [157, 126], [161, 126], [165, 127], [154, 127], [160, 128], [164, 128]]) r('#101020', x, y, 1, 1);   // 黑子比白子多三顆
      for (const [x, y] of [[161, 124], [157, 125], [165, 125], [159, 127], [163, 127], [156, 128]]) r('#ffffff', x, y, 1, 1);
      for (const [x, y] of [[152, 128], [153, 126], [169, 128], [168, 125]]) r('#6c9a54', x, y, 1, 1);   // 棋盤邊的青苔
      for (const x of [146, 172]) { r('#3c1c20', x, 128, 4, 4); r('#8c3c3c', x, 128, 3, 3); r('#d89870', x, 127, 3, 1); }   // 棋盒
      r('#e8f0ff', 172, 130, 0, 0); r('#f0f4ff', 168, 131, 3, 1); r('#a8b0d0', 168, 132, 3, 1); r('#dce4f8', 149, 132, 6, 1); r('#8088ac', 150, 133, 4, 1);   // 茶杯、盤子
      // 前面兩根龍紋雷柱、橫梁、沒有點的燈籠、匾
      r('#2c1a30', 90, 69, 140, 7); r('#6c4256', 90, 69, 140, 1); r('#a8843c', 90, 75, 140, 1); for (let x = 104; x < 216; x += 14) { r('#34508a', x, 71, 10, 3); r('#c8a050', x + 4, 71, 2, 3); }
      for (const x of [112, 207]) { r('#241c30', x, 76, 1, 4); P.lantern(g, x, 86, '#6a5064', 'off'); }
      for (const x of [90, 218]) P.column(g, x, 66, 149, 12, '#4a4e7c', { dragon: '#a8c0ff', gold: '#8c94c8', stone: '#6a6e98' });
      P.dougong(g, 84, 237, 65, '#34508a'); P.roof(g, 160, 66, 186, 17, { c: '#3c5c8c', gold: '#c09a50', ridge: 106, lift: 8, skirt: true });
      // 二樓
      r('#1c1a34', 114, 32, 92, 19); for (let x = 122; x < 200; x += 20) { r('#343c6c', x, 35, 16, 11); for (let q = x + 3; q < x + 16; q += 4) r('#1c1a34', q, 35, 1, 11); r('#1c1a34', x, 40, 16, 1); r('#5c66a4', x, 35, 2, 2); }
      for (const x of [116, 140, 160, 180, 200]) { r('#5a3448', x, 32, 4, 19); r('#8a5468', x, 32, 1, 19); r('#341c2c', x + 3, 32, 1, 19); }
      P.railing(g, 110, 50, 210, 50, '#7c86b8', { gap: 12, h: 6 });
      P.dougong(g, 112, 209, 29, '#34508a'); P.roof(g, 160, 30, 134, 16, { c: '#3c5c8c', gold: '#c09a50', ridge: 58, lift: 7 });
      Glyph201.plaque(g, 160, 69, '雷閣', { gap: 2, bg: '#1a2450' });
      P.terrace(g, 150, '#4a4e7c', { hz: 98, seed: 6 });   // 雷閣前的石坪
      const L = [{ x: 96, y: 108, c: '#a8c0ff', r: 15 }, { x: 224, y: 108, c: '#a8c0ff', r: 15 }]; if (!calm) L.unshift({ x: 58, y: 40, c: '#fff4a0', r: 24 });
      return { L, fx: ['sparkles', 'fog'] };
    },

    // 望更樓（天闕最高處）：一座沒有點燈的兩層空樓，樓頂搭著掛小鐘的木架，架上是空的。作者決定天闕沒有大鐘，不要再畫回去
    yq3(g, R) {
      const r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      P.ditherGrad(g, 0, 180, ['#050510', '#100e26', '#20183e', '#3c2c60']);
      P.stars(g, R, 104, 124, '#e4dcff', '#ffecb8');
      P.moon(g, 36, 30, 11, '#faf4dc', '#e4dcff', '#20183e');
      P.peaks(g, R, 148, 44, '#261e44', { lit: '#443a70', dark: '#141028', mist: '#625288', mistH: 18, mistA: 0.4, count: 5, trees: true });
      P.cloudSea(g, R, 150, 30, '#7868a0', '#463a6c', '#201836');
      P.ditherGlow(g, 160, 36, 50, '#8a7cc8', 0.34); P.ditherGlow(g, 160, 104, 78, '#6a5ca8', 0.26);   // 月光照在樓後面的雲上
      P.terrace(g, 144, '#9a90be', { hz: 94, seed: 5 });
      P.railing(g, 0, 146, 92, 146, '#b8b0d4', { gap: 16, h: 12 }); P.railing(g, 228, 146, 319, 146, '#b8b0d4', { gap: 16, h: 12 });
      // 石台基和台階
      P.bricks(g, 92, 137, 229, 148, '#8078a4', { bw: 14, bh: 5, seed: 6 }); r('#d4ccec', 90, 135, 141, 2); r('#4c4470', 92, 137, 137, 1);
      for (let i = 0; i < 4; i++) { const w = 46 + i * 7, y = 135 + i * 4; r('#ece6fa', 160 - w / 2, y, w, 1); r('#b0a6d0', 160 - w / 2, y + 1, w, 2); r('#5c5284', 160 - w / 2, y + 3, w, 1); }
      // 一樓：門開著，裡面沒有點燈，只有後窗透進來的月色，和地上被人踩亮的一條路
      r('#1a1226', 100, 98, 120, 37); r('#0c0918', 140, 101, 40, 34);
      r('#3a2c58', 150, 104, 20, 17); r('#5c4c8c', 151, 105, 18, 15); r('#8a7cbc', 151, 114, 18, 6); for (const x of [154, 160, 166]) r('#241a3a', x, 105, 1, 15); r('#241a3a', 151, 112, 18, 1); r('#f0ecff', 156, 108, 1, 1); r('#cfc6f4', 163, 107, 1, 1);
      for (let y = 124; y < 135; y++) { const k = (y - 124) / 11, w = Math.round(6 + k * 7); r(P.mix('#1c1630', '#5a4c80', 0.35 + k * 0.4), 160 - w, y, w * 2, 1); if (y % 3 === 0) r('#a094c8', 160 - Math.round(w * 0.5), y, Math.max(3, w - 2), 1); }
      const lattice = (x0, x1, y0, y1) => { r('#2c2140', x0, y0, x1 - x0, y1 - y0); r('#453a68', x0 + 1, y0 + 1, x1 - x0 - 2, Math.round((y1 - y0) * 0.62)); for (let x = x0 + 3; x < x1 - 1; x += 4) r('#241a34', x, y0 + 1, 1, Math.round((y1 - y0) * 0.62)); for (let y = y0 + 5; y < y0 + (y1 - y0) * 0.62; y += 5) r('#241a34', x0 + 1, y, x1 - x0 - 2, 1); r('#5c5088', x0 + 1, y0 + 1, 2, 3); r('#3a2c50', x0 + 2, y1 - 9, x1 - x0 - 4, 6); r('#5c4c74', x0 + 2, y1 - 9, x1 - x0 - 4, 1); };
      lattice(106, 119, 102, 135); lattice(120, 133, 102, 135); lattice(187, 200, 102, 135); lattice(201, 214, 102, 135);
      for (const x of [98, 134, 180, 216]) P.column(g, x, 97, 137, 6, '#7c3230', { gold: '#a8843c', stone: '#9a90bc' });
      r('#2c1420', 98, 95, 124, 5); r('#a8843c', 98, 99, 124, 1); for (let x = 102; x < 218; x += 12) { r('#2a4a5a', x, 96, 9, 2); r('#c09a4c', x + 3, 96, 3, 1); }
      P.dougong(g, 94, 227, 91, '#28485a'); P.roof(g, 160, 92, 164, 16, { c: '#34406a', gold: '#b89040', ridge: 98, lift: 7, skirt: true });
      // 二樓：四面沒有窗，看得到後面的夜空
      r('#1a1226', 118, 54, 84, 4); r('#2c1c34', 122, 73, 76, 1); r('#2c1c34', 122, 69, 76, 1); for (let x = 125; x < 198; x += 6) r('#2c1c34', x, 69, 1, 8);   // 後面那一排欄杆
      for (const x of [130, 158, 186]) { r('#3a2030', x, 56, 3, 21); r('#5c3444', x, 56, 1, 21); }
      for (const x of [118, 143, 172, 197]) P.column(g, x, 55, 79, 5, '#7c3230', { gold: '#a8843c', stone: '#6c628e' });
      r('#c8bce4', 112, 77, 96, 1); r('#6c628e', 112, 78, 96, 2); P.railing(g, 114, 78, 206, 78, '#8a5a68', { gap: 12, h: 8 });
      P.dougong(g, 114, 207, 51, '#28485a'); P.roof(g, 160, 52, 120, 12, { c: '#34406a', gold: '#b89040', ridge: 60, lift: 6, skirt: true });
      // 樓頂的平台，和那座空著的木架：柱腳撐開、橫木兩頭翹起，中間的銅鉤磨得發亮
      r('#1c1430', 133, 40, 55, 2); r('#a88a6c', 132, 36, 57, 1); r('#74584c', 132, 37, 57, 2); r('#3c2a34', 132, 39, 57, 1); for (let x = 137; x < 188; x += 7) r('#4c3840', x, 37, 1, 2);
      const wd = ['#d8a878', '#a87850', '#6c4634', '#3c2428'];
      for (const [x, s] of [[143, -1], [173, 1]]) {
        r(wd[1], x, 10, 4, 27); r(wd[0], x, 10, 1, 27); r(wd[2], x + 3, 10, 1, 27);
        for (let i = 0; i < 9; i++) { const q = s < 0 ? x - 1 - Math.round(i * 0.55) : x + 4 + Math.round(i * 0.55) - 1; r(i % 4 === 3 ? wd[2] : wd[1], q, 28 + i, 2, 1); }
        r(wd[3], x - 2, 35, 8, 2); r(wd[1], x - 2, 34, 8, 1);
      }
      r(wd[2], 138, 21, 44, 2); r(wd[1], 138, 20, 44, 1);
      r(wd[3], 134, 13, 52, 1); r(wd[2], 134, 11, 52, 2); r(wd[1], 134, 9, 52, 2); r(wd[0], 134, 8, 52, 1);
      for (const [x, s] of [[131, -1], [186, 1]]) { r(wd[1], x, 8, 3, 3); r(wd[0], x, 7, 3, 1); r(wd[2], x, 11, 3, 1); r(wd[0], s < 0 ? x - 1 : x + 3, 5, 1, 4); r(wd[1], s < 0 ? x : x + 2, 6, 1, 2); }
      r('#6a4a1c', 158, 8, 4, 6); r('#c8923a', 158, 8, 4, 1); r('#c8923a', 158, 13, 4, 1); r('#8e6420', 159, 14, 3, 9); r('#e8b850', 159, 14, 2, 9); r('#fff0b0', 159, 14, 1, 9);
      for (const [x, y, c] of [[161, 22, '#c8923a'], [162, 23, '#e8b850'], [163, 24, '#ffe48c'], [164, 25, '#fff8d8'], [164, 26, '#fff8d8'], [164, 27, '#ffe48c'], [163, 28, '#e8b850'], [162, 29, '#c8923a'], [161, 29, '#c8923a'], [160, 29, '#8e6420'], [159, 29, '#8e6420'], [158, 28, '#8e6420'], [157, 27, '#c8923a'], [156, 26, '#e8b850'], [156, 25, '#ffe48c'], [162, 24, '#8e6420'], [163, 25, '#c8923a'], [163, 26, '#c8923a'], [163, 27, '#c8923a'], [162, 28, '#e8b850'], [161, 28, '#e8b850'], [160, 28, '#c8923a'], [159, 28, '#c8923a'], [158, 27, '#c8923a'], [157, 26, '#8e6420']]) r(c, x, y, 1, 1);
      return { L: [{ x: 160, y: 26, c: '#cfc6f4', r: 16 }, { x: 36, y: 30, c: '#f8f4e0', r: 12 }], fx: ['sparkles'] };
    },

    // 觀星古道：雲海裡一道白玉長階往天上去，正中間是雕著龍的御道；兩旁的石燈籠裡關著一點星光
    x1(g, R) {
      P.ditherGrad(g, 0, 142, ['#060618', '#100e34', '#201a52', '#342c72']);
      P.stars(g, R, 120, 126, '#e0dcff', '#fff0c0');
      P.galaxy(g, [-10, 122, 330, 4], 25, 140, { seed: 26, pal: ['#1a1a54', '#26276e', '#353a8a', '#4c52a6', '#6c70c0', '#9a98da', '#d0caf2'], star: 1.3 });
      P.range(g, 140, 44, { seed: 3, c: '#2e2a66', lit: '#6460a8', dark: '#17143c', mist: '#6e6ab4', haze: 0.36, foot: 0.7, list: [[10, 44, 50], [58, 30, 38], [104, 22, 34], [222, 26, 36], [268, 40, 44], [312, 32, 40]] });
      P.cloudSea(g, R, 122, 20, '#a6a4dc', '#6a68ac', '#3a367a');
      P.ditherGlow(g, 160, 74, 34, '#b8ccff', 0.3);
      P.cloudSea(g, R, 146, 18, '#8a88c8', '#54529a', '#2a2866');
      // 階梯兩邊的石坡：一塊一塊往下疊的石頭，外側往雲裡掉下去
      const half = (y) => 38 + (y - 104) * 0.76, bank = (y) => half(y) + 15 + (y - 104) * 0.44 + (P.vnoise(y * 0.24, 2, 6) - 0.5) * 5;
      P.crag(g, { x0: 60, x1: 260, y0: 100, y1: 158, pal: ['#1a1742', '#2a265a', '#403c78', '#5c5896', '#807cb8', '#b4b0dc'], seed: 9, cw: 11, ch: 9, rim: 0.5, inside: (x, y) => { const d = Math.abs(x + 0.5 - 160); return y > 102 && d > half(y) - 2 && d < bank(y); } });
      // 階梯頂端的平台，星門立在上面
      for (let y = 97; y < 105; y++) for (let x = 160 - 47 - (y >> 4); x < 207 + (y >> 4); x++) { const t = y === 97 ? 0.95 : y < 101 ? 0.72 : y === 101 ? 0.2 : 0.46; g.fillStyle = P.pick(P.rampOf('#b4b0d6'), t + (P.vnoise(x * 0.12, y * 0.4, 3) - 0.5) * 0.24 - (y > 101 && (x + 3) % 14 === 0 ? 0.3 : 0), x, y); g.fillRect(x, y, 1, 1); }
      P.archway(g, 160, 101, 62, 44, '#dcd8ee', '#6268a4', '觀星', { bg: '#20204e', gold: ['#f4f2ff', '#b8b4e0', '#7a78b4'], ink: ['#ffffff', '#c8d8ff'] });
      for (const px of [129, 186]) for (let y = 91; y < 102; y++) { const k = y - 91, w = k < 2 ? 2 : k < 8 ? 4 : 5; for (let x = px - w; x < px + 5 + w; x++) { if (k < 6 && x >= px && x < px + 5) continue; const d = Math.hypot(x < px ? x - px + 2.5 : x - px - 6.5, y - 95.5); g.fillStyle = P.pick(P.rampOf('#b9b5da'), k >= 8 ? (k === 8 ? 0.94 : 0.44) - (x - px) * 0.02 : d < 1.3 ? 0.9 : d < 2.4 ? 0.3 : 0.66 - (x - px) * 0.02, x, y); g.fillRect(x, y, 1, 1); } }   // 門柱兩邊的抱鼓石
      P.stairs(g, 160, 104, 156, 76, 158, '#aeaad0', { seed: 5, h0: 2.2, h1: 5.4, moss: '#4e6c74', worn: 0.05 });
      P.haze(g, 98, 128, '#6a68b0', 0.34, { seed: 5, x0: 104, x1: 216, peak: 0.3 });
      P.royalRamp(g, 160, 104, 156, 17, 42, '#b4b0d4');
      for (const s of [-1, 1]) P.slopeRail(g, [160 + s * 40, 105, 8], [160 + s * 82, 157, 15], 6);
      // 廣場：雲海邊的一片石坪，中間一條淺色的石道接到長階
      const way = (x, y) => Math.abs(x + 0.5 - 160) < 26 + (y - 152) * 0.9;
      P.slabs(g, 152, '#6d6aa6', { hz: 98, rowH: 15, tileW: 50, seed: 12, moss: '#46566e', inside: (x, y) => !way(x, y) });
      P.slabs(g, 152, '#a29ec8', { hz: 98, rowH: 11, tileW: 30, seed: 8, inside: way });
      for (let y = 152; y < 180; y++) for (const s of [-1, 1]) { const x = 160 + s * (26 + (y - 152) * 0.9); g.fillStyle = s < 0 ? '#d8d4f0' : '#8a86b4'; g.fillRect(Math.round(x) - 1, y, 2, 1); g.fillStyle = '#3c3870'; g.fillRect(Math.round(x) + (s < 0 ? -2 : 1), y, 1, 1); }
      for (let x = 0; x < 320; x++) if (Math.abs(x - 160) > 80) for (let k = 0; k < 4; k++) { g.fillStyle = P.pick(P.rampOf('#b4b0d6'), [0.96, 0.7, 0.6, 0.12][k] + (P.vnoise(x * 0.1, k, 7) - 0.5) * 0.24 - (x % 31 === 0 ? 0.3 : 0), x, 150 + k); g.fillRect(x, 150 + k, 1, 1); }
      for (const s of [-1, 1]) for (const [x, y] of [[73, 134]]) { const px = 160 + s * x; P.boulder(g, px, y + 5, 20, 8, '#8c88b8', { flat: true, top: 0.5 }); }
      const L = [{ x: 160, y: 74, c: '#c8d8ff', r: 16 }];
      for (const [lx, ly] of [[87, 134], [233, 134], [24, 155], [296, 155]]) { P.lampStar(g, lx, ly, '#9793be', { moss: '#4e6c74' }); L.push({ x: lx, y: ly - 18, c: '#7ca4f4', r: 10 }); }
      return { L, fx: ['sparkles'] };
    },

    // 摘星台・星湖：星穹雪峰鏡面湖泊、水天一色星河倒影、湖岸靈晶
    x2(g, R) {
      P.ditherGrad(g, 0, 98, ['#050516', '#0e0e32', '#1c1c54', '#38387e']);
      P.milkyWay(g, R, 0, 74, 320, 10, 22, '#6268c8', '#e6e4ff');
      P.stars(g, R, 110, 92, '#dce2ff', '#fff0c4');
      // 遠山先畫好，再把同一塊上下翻過來當湖裡的倒影
      const ys = P.peaks(g, R, 98, 36, '#4c5882', { lit: '#8ca0cc', dark: '#283052', snow: '#e8eefc', mist: '#a6b6e4', mistH: 8, mistA: 0.36, count: 5 });
      P.ditherGrad(g, 98, 180, ['#2c3074', '#1c1c54', '#0e0e36', '#06061a']);
      const c0 = P.hex; for (let x = 0; x < 320; x++) { const rh = 98 - ys[x]; for (let d = 1; d < rh; d++) { const y = 98 + d, wob = Math.round(Math.sin(y * 0.9) * d * 0.05), px = x + wob; if (y % 4 === 3 && P.hash(x >> 3, y, 2) > 0.4) continue; const v = P.vnoise((x + d * 0.4) * 0.2, d * 0.1, 7), sn = d > rh * 0.68; g.fillStyle = sn ? (v > 0.5 ? '#8c98cc' : '#6e7ab0') : v > 0.55 ? '#3e4684' : '#2c3268'; g.fillRect(px, y, 1, 1); } }
      P.milkyWay(g, R, 0, 128, 320, 176, 18, '#5862b8', '#d0d8ff');
      g.fillStyle = '#b4c0ee'; g.fillRect(0, 98, 320, 1);
      for (let i = 0; i < 120; i++) { const px = Math.floor(R() * 316), py = 102 + Math.floor(R() * 74); g.fillStyle = i % 3 === 0 ? '#ffffff' : '#8ea0ff'; g.fillRect(px, py, i % 5 === 0 ? 3 : 1, 1); }
      // 湖心一座小岩島，島上有亭；沉在水裡的星石從水面露出尖角
      P.ditherGlow(g, 238, 84, 26, '#ffe4a8', 0.3);
      const pal = ['#10102a', '#1c1c42', '#2c2e5c', '#444a80', '#6470a8', '#a4b4e4'];
      P.crag(g, { x0: 194, x1: 284, y0: 88, y1: 113, pal, seed: 6, cw: 9, ch: 8, snow: '#4a7078', snowH: 2, inside: (x, y) => { const u = Math.abs(x - 238) / 43; return u < 1 && y >= 98 - 4 * (1 - u * u) + (P.vnoise(x * 0.3, 1, 2) - 0.5) * 3 && y < 101 + 10 * Math.pow(1 - u * u, 0.6); } });
      g.save(); try { g.translate(238, 96); g.scale(0.5, 0.5); P.pavilion(g, 0, 0, '#e4e0f0', '#5468a0'); } finally { g.restore(); }
      P.pine(g, 208, 98, 20, '#2c4c5c'); P.pine(g, 268, 98, 16, '#2c4c5c');
      g.fillStyle = '#c8d4ff'; g.fillRect(196, 112, 82, 1); g.fillStyle = '#ffe4a0'; for (const [x, y, w] of [[234, 116, 8], [235, 120, 6], [236, 125, 4]]) g.fillRect(x, y, w, 1);
      for (const [cx, y, h, c] of [[70, 128, 13, '#7a8aff'], [150, 118, 10, '#a0f0ff'], [116, 146, 12, '#c0a0ff']]) { P.crystal(g, cx, y, h, 6, c, 2); P.crystal(g, cx - 5, y, h * 0.6, 4, c, -2); g.fillStyle = '#d8e4ff'; g.fillRect(cx - 9, y, 19, 1); g.fillStyle = P.shade(c, -0.3); g.fillRect(cx - 4, y + 2, 7, 1); g.fillRect(cx - 2, y + 5, 4, 1); }
      // 近岸：湖石、蘆葦
      P.bank(g, 152, ['#14142e', '#20224a', '#30345e', '#4a5284', '#8c98cc'], { seed: 6, amp: 6 });
      for (const x0 of [0, 276]) for (let i = 0; i < 16; i++) { const x = x0 + i * 2.8, h = 12 + R() * 16; BGX.line(g, x, 166, x + (R() - 0.5) * 6, 166 - h, i % 2 ? '#2c4a5c' : '#48708a', 1); if (i % 4 === 0) { g.fillStyle = '#a89cc8'; g.fillRect(Math.round(x), Math.round(163 - h), 2, 4); } }
      P.crystalCluster(g, 24, 172, 18, '#7a8aff'); P.crystalCluster(g, 298, 172, 20, '#a0e4ff');
      return { L: [{ x: 238, y: 84, c: '#ffe4a8', r: 14 }, { x: 150, y: 114, c: '#a0f0ff', r: 12 }], fx: ['sparkles', 'fireflies'] };
    },

    // 天河棧道：壯闊彎曲銀河、深幽崖壁、白玉懸空棧道與星燈
    //  棧道的線（Y）跟從這裡看上去的 x3（art-08 的 FAR.x2b）是對好的，不要搬
    x2b(g, R) {
      P.ditherGrad(g, 0, 180, ['#050416', '#0e0c30', '#1c184c', '#2c2468']);
      P.stars(g, R, 140, 176, '#dcd8ff', '#ffeec0');
      P.milkyWay(g, R, 330, 6, -10, 174, 34, '#6070d4', '#ece8ff'); P.milkyWay(g, R, 320, 18, 20, 180, 18, '#96a6ff', '#ffffff');
      const pal = ['#0a0820', '#141232', '#221e4a', '#363066', '#544e8c', '#9890d0'], far = pal.map(c => P.mix(c, '#2c2468', 0.5));
      // 遠處雲海裡的石柱山
      for (const [cx, w, t, s] of [[250, 17, 58, 1], [292, 24, 34, 2], [206, 11, 92, 3]]) P.crag(g, { x0: cx - 30, x1: cx + 30, y0: t - 6, pal: far, seed: s, cw: 9, ch: 22, snow: '#3c6070', snowH: 3, inside: (x, y) => y >= t + (P.vnoise(x * 0.3, s, 3) - 0.5) * 7 + Math.pow(Math.abs(x - cx) / w, 4) * 4 && Math.abs(x - cx) < w + (P.vnoise(y * 0.12, s, 4) - 0.5) * 9 + (y - t) * 0.03 });
      P.pine(g, 292, 36, 18, '#28465a'); P.pine(g, 250, 60, 14, '#28465a');
      P.cloudSea(g, R, 140, 22, '#7a78c0', '#4a488a', '#24205a'); P.cloudSea(g, R, 160, 24, '#a09cd8', '#605ca4', '#2c2866');
      // 左邊的峭壁，棧道就釘在上面
      const wall = (y) => 56 + (P.vnoise(y * 0.07, 1, 8) - 0.5) * 22 + Math.max(0, y - 100) * 0.42;
      P.crag(g, { x0: 0, x1: 140, pal, seed: 11, lightX: 1, cw: 14, ch: 22, inside: (x, y) => x < wall(y) });
      P.pine(g, 34, 52, 26, '#24425a');
      // 棧道：一級一級的白玉踏步，外側收一道刻回紋的邊，底下一根一根插進崖壁的石樑托著；再往上就懸在天河裡，每一段底下掛著一塊浮石
      const Y = (x) => 158 - (x - 54) * 0.42, J = P.rampOf('#b9b5da'), D = P.rampOf('#6e69a4');
      for (let k = 10; k >= 0; k--) {
        const x = 58 + k * 25, y = Math.round(Y(x)) + 10; if (k > 3) P.isle(g, x - 8, x + 13, y + 2, 14 + (k % 3) * 5, far, { seed: k, th: 0, cw: 6, ch: 8 });
        for (let i = 0; i < 17; i++) { const a = x + 13 - i, b = y - 6 + Math.round(i * i * 0.075); for (let h = 0; h < 5; h++) { g.fillStyle = P.pick(D, h === 0 ? 0.92 : h === 4 ? 0.06 : 0.62 - h * 0.12 - i * 0.012, a, b + h); g.fillRect(a, b + h, 1, 1); } if (i === 7 || i === 14) { g.fillStyle = D[0]; g.fillRect(a, b, 1, 5); } }   // 撐著的石樑（彎的）
        for (let h = 0; h < 4; h++) { g.fillStyle = P.pick(D, h === 0 ? 0.9 : 0.5 - h * 0.12, x + 9, y + h); g.fillRect(x + 8 - (h < 2 ? 1 : 0), y - 1 + h, 7 + (h < 2 ? 2 : 0), 1); }
      }
      P.slabs(g, 153, '#6d6aa6', { hz: 100, rowH: 15, tileW: 50, seed: 4, moss: '#46566e' });   // 棧道起點的石坪，靠著峭壁鑿出來
      for (let x = 0; x < 320; x++) for (let k = 0; k < 4; k++) { g.fillStyle = P.pick(P.rampOf('#b4b0d6'), [0.96, 0.7, 0.6, 0.12][k] + (P.vnoise(x * 0.1, k, 7) - 0.5) * 0.24 - (x % 31 === 0 ? 0.3 : 0), x, 152 + k); g.fillRect(x, 152 + k, 1, 1); }
      const posts = P.slopeRail(g, [324, Y(324) - 4, 10], [48, Y(48) - 4, 15], 10);   // 欄杆在靠裡面那一側，踏步才看得清楚
      for (let x = 40; x < 320; x++) {
        const st = Math.floor((x - 46) / 10), y = Math.round(Y(50 + st * 10)), e = ((x - 46) % 10 + 10) % 10, n = (P.vnoise(x * 0.16, st, 6) - 0.5) * 0.16 + (P.hash(st, 3, 4) - 0.5) * 0.14, end = Math.round(Y(x)) + 9;
        for (let yy = y - 4; yy <= end; yy++) {   // 一級：看得到四格深的踏面、亮的前緣，再來是側面，最底下一道收邊
          const d = yy - y, b = end - yy, t = d < 0 ? 0.72 + d * 0.05 - (e === 0 ? 0.4 : 0) : d === 0 ? 0.98 : e === 0 && d < 4 ? 0.14 : b === 0 ? 0.08 : b === 1 ? 0.4 : b === 2 ? 0.86 : b === 3 ? 0.14 : d === 1 ? 0.16 : 0.33 - (e > 7 ? 0.1 : 0);
          g.fillStyle = P.pick(b < 1 ? D : J, t + n, x, yy); g.fillRect(x, yy, 1, 1);
        }
      }
      // 棧道落地那一段底下的影子
      g.save(); try { g.fillStyle = '#1e1a44'; for (let x = 42; x < 112; x++) for (let k = 0, y0 = Math.round(Y(x)) + 10; k < 9; k++) { const y = y0 + k, u = Math.min(1, (112 - x) / 30); if (y < 156 || y > 179) continue; g.globalAlpha = 0.56 * u * (k < 3 ? 1 : (x + k + y * 2) % 4 < 2 + (k < 6) ? 0.9 - k * 0.07 : 0.2); g.fillRect(x + (k >> 1), y, 1, 1); } } finally { g.restore(); }
      const L = [];
      for (const k of [4, 6, 9]) { const [x, y, h] = posts[k]; P.starCage(g, x, y - h - 15); L.push({ x, y: y - h - 15, c: '#7ca4f4', r: 10 }); }   // 望柱頭上的星燈
      return { L, fx: ['sparkles'] };
    },

    // 摘星絕頂：雲海上的一座圓石台，台面鋪成星圖；正中的白玉圓墩上，兩條銅龍馱著鎏金渾天儀，銀河從頭頂流過
    //  渾天儀會轉的那幾圈由 art-08 的 LIVE.x3 每格重畫（P.armilTurn），位置都從這裡的 P.armilSet 來
    x3(g, R) {
      P.ditherGrad(g, 0, 140, ['#060416', '#0f0c30', '#1c1650', '#2e2468', '#463684']);
      P.stars(g, R, 130, 116, '#dcd4ff', '#fff0b8');
      P.galaxy(g, [-10, 64, 330, 6], 27, 128, { seed: 12, pal: ['#1f1a56', '#2e2672', '#443a92', '#6254b2', '#8c7ccc', '#bfaee4', '#f2e8fc'], star: 1.3 });
      P.range(g, 122, 34, { seed: 9, c: '#3a2f72', lit: '#7264b0', dark: '#1e1848', mist: '#8a80c0', haze: 0.3, foot: 0.7, list: [[22, 30, 40], [66, 18, 34], [112, 24, 30], [214, 26, 32], [262, 40, 44], [304, 24, 40]] });
      P.cloudSea(g, R, 113, 15, '#b6ace0', '#7c74b6', '#4c448a');
      P.cloudSea(g, R, 128, 18, '#7a72b4', '#4c4488', '#282258');   // 近的這一層在高台的影子裡，暗一點，欄杆的縫才透得出來
      // 淡星光柱從銀河垂落至觀星台：上頭慢慢淡進銀河裡，兩側打散
      g.save();
      try { g.globalAlpha = 0.08; g.fillStyle = '#ffe8a8'; for (let y = 4; y < 134; y++) { const w = 14 + (y - 26) * 0.2; for (let i = -Math.ceil(w); i <= w; i++) if (Math.min(1, (1 - Math.abs(i) / w) * 2.4) * Math.min(1, (y - 4) / 56) > Env201.th(160 + i, y)) g.fillRect(160 + i, y, 1, 1); } } finally { g.restore(); }
      Explore.x3stars = P.starTerrace(g, 160);
      P.arcRail(g, 160);
      P.starPlinth(g, 160);
      P.ditherGlow(g, 160, 88, 54, '#ffe4a0', 0.3);
      P.armilSet(g, 'x3', 160, 88, 40, { foot: 146 });
      return { L: [{ x: 160, y: 88, c: '#fff0a0', r: 24 }], fx: ['sparkles'] };
    },

    // 荒山古墓・墳場入口：荒廢的石牌坊後面是一片墳地，霧漫過來，墓碑只露出一個一個尖
    // 冬天：雪掩到碑腰，牌坊、圍牆、枯樹都壓著雪，石板路只露出幾塊，一步一個坑的腳印穿過牌坊；兩盞石燈腳下化開一圈
    g1(g0, R, ss = 0) {
      const sn = ss === 3 ? HILLSNOW.g1 : null, g = sn ? P.sheet() : g0;
      P.ditherGrad(g, 0, 112, ['#0a1020', '#162036', '#27324e', '#414e6a']); P.stars(g, R, 34, 58, '#ccd6ee');
      P.moon(g, 60, 30, 11, '#ece8d4', '#b4c4dc', '#1e2840'); P.cloud(g, 30, 36, 60, 9, '#4a5670', '#2f384e', '#1a2134'); P.cloud(g, 214, 26, 78, 10, '#46526c', '#2c364c', '#1a2132');
      P.peaks(g, R, 108, 36, '#1c253a', { lit: '#36435f', dark: '#141b2c', mist: '#64769a', mistH: 20, mistA: 0.42, count: 5, trees: true, snow: sn && '#5d7092' });
      const STONE = ['#191a25', '#2b2d3a', '#434653', '#61646f', '#858892', '#b2b6bd'], c = '#6c7080', far = '#33405e', NIGHT = ss === 2 ? FALLGRASS.g1 : ['#131a24', '#1d282e', '#2a3a3a', '#3e5049', '#5a6c5a'];
      // 牌坊後面的墳地：一排一排，霧淹到只剩碑尖
      if (sn) snowDrift(g, 104, 140, farSnow(sn, far, 0.34), { hz: 78, seed: 6 }); else P.grassland(g, 104, 140, null, { pal: NIGHT.map((v) => P.mix(v, far, 0.3)), hz: 78, seed: 6 });
      [[111, 13, 9, 0.5], [118, 11, 14, 0.32], [126, 9, 19, 0.16]].forEach(([y, n, h, k], r) => { const fs = sn && farSnow(sn, far, k); for (let i = 0; i < n; i++) { const x = Math.round((i + 0.5 + (P.hash(i, r, 5) - 0.5) * 0.8) * 320 / n), q = P.hash(i, r, 6), hh = h * (0.8 + P.hash(i, r, 7) * 0.6); if (Math.abs(x - 160) < 8 + r * 3) continue; if (q > 0.5) (sn ? (...a) => snowMound(a[0], a[1], a[2], a[3], a[4], a[5], fs, a[6]) : P.barrow)(g, x + 3, y, h * 1.9, h * 0.8, NIGHT.map((v) => P.mix(v, far, k)), { seed: i + r * 9 }); P.grave(g, ['round', 'cap', 'slab', 'round', 'broken'][Math.floor(P.hash(i, r, 8) * 5)], x, y + 1, hh, c, { lean: (P.hash(i, r, 9) - 0.5) * 0.6, dim: [far, k], snow: fs, moss: sn ? 0.06 : 0.3 }); } P.haze(g, y - 6, y + 7, '#8496b4', 0.5, { seed: 3 + r }); });
      if (sn) snowSteps(g, [[164, 134], [161, 124], [153, 113], [148, 108]], farSnow(sn, far, 0.2), { hz: 72, gait: 9, big: 1.3, seed: 7 });   // 腳印穿過牌坊，往墳堆裡去
      for (const [x, h] of [[262, 44], [276, 58], [290, 50], [303, 62]]) cypress(g, x, 128, h, ['#0f1622', '#18232f', '#24323c', '#364a4e', '#506860'], x, sn);
      // 塌得一段一段的石頭圍牆
      const top = (x) => 119 + (P.vnoise(x * 0.05, 2, 3) - 0.5) * 5 + Math.max(0, P.vnoise(x * 0.035, 7, 8) - 0.6) * 46;
      rubbleWall(g, 0, 90, top, 15, { seed: 5, bw: 10, bh: 5, snow: sn }); rubbleWall(g, 230, 320, top, 15, { seed: 9, bw: 10, bh: 5, snow: sn });
      // 前面的荒草地和石板路
      const pw = (y) => 21 + (y - 131) * 0.62, way = (x, y) => 1.5 - Math.abs(x + 0.5 - 160 + (y - 131) * 0.12) / pw(y);
      if (sn) graveyardSnow(g, sn, way); else {
        P.grassland(g, 130, 180, (x, y) => y > 131 + (P.vnoise(x * 0.09, 2, 7) - 0.5) * 4, { pal: NIGHT, hz: 74, seed: 11, path: (x, y) => way(x, y) - 0.2 }); flagstones(g, 131, 180, way, { seed: 5, vx: 160, moss: 0.3, tone: (x, y) => (y < 137 ? -0.1 : -0.03) });
      }
      P.shadow(g, 166, 135, 92, 4, 0.6); if (sn) snowyPaifang(g, 160, 135, STONE, sn); else paifang(g, 160, 135, STONE);
      // 掉下來的簷角和石頭，躺在草裡
      for (const [x, y, r, a] of [[248, 140, 7, 0.4], [258, 143, 4, -0.3], [238, 138, 4, 0.2], [269, 139, 3, 0.7], [230, 141, 3, -0.6]]) { P.shadow(g, x + 2, y, r + 2, 2, 0.6); P.sculpt(g, x, y + 1, 1, [['b', -r, -r * 1.1, r, 0, 3, 1.8]], STONE, { rot: a, seed: x, moss: sn ? 0 : 0.4, snow: sn }); }
      vines(g, [[118, 70, 26], [124, 74, 14], [98, 90, 22], [90, 88, 12], [186, 92, 10], [201, 66, 20], [214, 96, 14]], sn ? WITHERED.g1 : ['#141a18', '#232d24', '#374431', '#566344', '#7c8658'], 5);
      if (sn) snowTips(g, 52, 139, 180, WITHERED.g1, STONE, sn, { seed: 9, skip: (x, y) => way(x, y) > 0.3 }); else P.litter(g, 138, 180, 170, { pal: NIGHT, seed: 9, skip: (x, y) => way(x, y) > 0.5 });
      for (const [x, y, h, k, l] of [[44, 143, 24, 'cap', -0.2], [78, 139, 19, 'round', 0.22], [284, 146, 26, 'round', -0.16], [308, 154, 31, 'slab', 0.24], [262, 150, 13, 'broken', -0.1]]) { if (sn) snowMound(g, x + 6, y, h * 1.8, h * 0.6, WITHERED.g1, sn, { seed: x }); else P.barrow(g, x + 6, y, h * 1.8, h * 0.6, NIGHT, { seed: x }); P.shadow(g, x + 3, y, h * 0.4, 2, 0.7); snowTopped(g, sn, { gap: 8, d: 2, seed: x, keep: 0 }, (q) => P.grave(q, k, x, y + 1, h, c, { lean: l, moss: sn ? 0.06 : 0.4, snow: sn })); }
      for (const x of [112, 208]) { P.shadow(g, x + 2, 141, 8, 2, 0.7); stoneLamp(g, x, 142, 25, STONE, { seed: x, lean: x < 160 ? -0.06 : 0.05, snow: sn }); }
      const TW = ['#0c0f18', '#171c28', '#262c38', '#3c4450', '#5c6670']; snowyTree(g, sn, { seed: 4, wind: 2.4, side: 1 }, (q) => P.deadwood(q, 10, 154, 150, TW, { seed: 14, w: 15, lx: 1, first: 0, roots: 5, limbs: [[[[10, 146], [4, 120], [14, 94], [6, 66], [18, 36], [10, -6]], 15, 9], [[[12, 74], [32, 60], [50, 58], [72, 46], [90, 48]], 6, 2, 2], [[[13, 50], [34, 32], [54, 20], [80, 14]], 6, 2, 2], [[[16, 30], [30, 10], [46, 2]], 4, 1.6, 2]] })); crows(g, [[44, 57, 1], [68, 47, -1]], '#0a0c14', '#2c3448', '#ff9a50');
      if (sn) snowSkirt(g, sn, 10, 155, 32, 4);
      const TF = [[30, 150, 9, 7], [96, 140, 8, 6], [222, 143, 8, 6], [296, 158, 10, 8], [316, 168, 9, 9], [2, 162, 9, 9], [62, 144, 7, 5], [126, 138, 5, 5], [194, 138, 5, 5], [274, 150, 7, 6], [16, 178, 12, 7], [100, 179, 12, 7], [230, 179, 12, 7], [306, 179, 10, 8]]; P.tufts(g, sn ? TF.map(([x, y, n, h]) => [x, y, Math.ceil(n * 0.6), h]) : TF, sn ? WITHERED.g1 : NIGHT);
      P.haze(g, 124, 146, '#8c9ebc', 0.34, { seed: 21, thin: (x) => 0.55 + 0.45 * Math.min(1, Math.abs(x - 160) / 70) }); P.haze(g, 150, 180, '#7486a4', 0.18, { seed: 22 });
      if (sn) P.paste(g0, g);
      return { L: [{ x: 112, y: 127, c: '#78d4a0', r: 10 }, { x: 208, y: 127, c: '#78d4a0', r: 10 }], fx: ['fog', 'wisps'] };
    },

    // 荒山古墓・墓園深處：一層一層的墳台往山上疊，最上面是大塚；右邊石塔崩了半邊，底下幾點鬼火
    // 冬天：三層墳台一層一層蓋著雪，大塚只露出半圈枯草，石塔的簷上掛冰柱；鬼火把旁邊的雪映成藍的
    g3(g0, R, ss = 0) {
      const sn = ss === 3 ? HILLSNOW.g3 : null, g = sn ? P.sheet() : g0;
      P.ditherGrad(g, 0, 100, ['#0a0f1e', '#161e32', '#242c44', '#3a4460']); P.stars(g, R, 42, 56, '#c8d2ec');
      P.moon(g, 82, 28, 12, '#e8ece2', '#a8c0dc', '#1c263e');
      P.cloud(g, 48, 34, 68, 10, '#46526c', '#2c344a', '#181e30'); P.cloud(g, 190, 26, 70, 9, '#3e4860', '#262e42', '#161c2c');
      P.peaks(g, R, 96, 34, '#1a2236', { lit: '#303c58', dark: '#121828', mist: '#5c6c8c', mistH: 18, mistA: 0.4, count: 5, trees: true, snow: sn && '#56668a' });
      const c = '#706c7c', far = '#2a3450', GR = ss === 2 ? FALLGRASS.g3 : undefined;
      // 三層墳台：[台邊中間多高, 兩邊往下彎多少, 牆高, 台面從哪裡開始, 石碑多高, 有幾座]
      const T = [[74, 20, 7, 62, 13, 9], [97, 15, 9, 81, 19, 8], [121, 9, 11, 106, 25, 7]], cx = 148, edge = (q) => (x) => q[0] + Math.pow(Math.abs(x - cx) / 172, 2) * q[1] + (P.vnoise(x * 0.05, q[0], 2) - 0.5) * 2;
      // 最上面的大塚和兩排柏樹
      for (const [x, h] of [[92, 21], [101, 30], [111, 25], [186, 27], [196, 31], [205, 20]]) cypress(g, x, 73, h, ['#0f1520', '#17212c', '#22303a', '#32444a', '#48605e'], x, sn && farSnow(sn, far, 0.2));
      const HB = GR ? GR.map((v) => P.mix(v, far, 0.18)) : ['#171f2a', '#222e38', '#304046', '#445656', '#647a72']; if (sn) snowMound(g, cx, 71, 78, 27, HB, farSnow(sn, far, 0.12), { seed: 6, bump: 0.08, lean: 0, cover: 0.8 }); P.barrow(g, cx, 71, 78, 27, HB, { seed: 6, ring: '#5a5868', bump: 0.08, lean: 0, only: sn ? (x, y) => y > 67 : undefined }); P.grave(g, 'cap', cx, 72, 21, P.mix(c, far, 0.12), { moss: 0.1, snow: sn });
      T.forEach((q, n) => {
        const e = edge(q), dim = [far, [0.34, 0.2, 0.06][n]], w = [5, 8, 12][n], up = n ? edge(T[n - 1]) : null, fs = sn && farSnow(sn, dim[0], dim[1]), on = (x, y) => y >= (up ? up(x) + T[n - 1][2] : q[3] + Math.pow(Math.abs(x - cx) / 172, 2) * 22);
        if (sn) snowDrift(g, q[3], q[0] + q[1] + q[2] + 3, fs, { hz: 30 + n * 22, seed: 5 + n, amp: 1.7, base: 0.62, inside: on, tone: (x, y) => (up && y < up(x) + T[n - 1][2] + 3 ? -0.24 : 0) });
        else P.grassland(g, q[3], 180, on, { pal: GR, hz: 30 + n * 22, seed: 5 + n, path: (x) => 1.1 - Math.abs(x - cx) / w, tone: () => [-0.02, -0.04, -0.06][n] });
        if (sn && n) snowSteps(g, [[cx + 2, e(cx) + 2], [cx - 1, e(cx) - 7], [cx + 1, e(cx) - 16]], fs, { hz: 24 + n * 22, gait: 13, big: 1.15, seed: 11 + n });   // 腳印從一道石階走到下一道
        const G = []; for (let i = 0; i < q[5]; i++) { const x = 8 + (i + 0.5) * (304 / q[5]) + (P.hash(i, n, 3) - 0.5) * 16; if (Math.abs(x - cx) < w + 9) continue; if (x > 214 && n > 0 && x < 300) continue; G.push([x, e(x) - 2 - P.hash(i, n, 4) * ([5, 7, 9][n]), i]); } G.sort((a, b) => a[1] - b[1]);
        for (const [x, y, i] of G) { const h = q[4] * (0.86 + P.hash(i, n, 5) * 0.34), k = ['round', 'cap', 'slab', 'round', 'broken'][Math.floor(P.hash(i, n, 6) * 5)], s = P.hash(i, n, 7) > 0.5 ? 1 : -1, gp = (sn ? WITHERED.g1 : GR || ['#141b22', '#1e2a2e', '#2c3c3a', '#41544a', '#5e7262']).map((v) => P.mix(v, dim[0], dim[1])), m = [Math.round(x + s * h * 0.34), Math.round(y), h * 1.7, h * 0.72]; if (P.hash(i, n, 8) > 0.3) { if (sn) snowMound(g, ...m, gp, fs, { seed: i + n * 9 }); else P.barrow(g, ...m, gp, { seed: i + n * 9 }); } P.shadow(g, x + 2, y, h * 0.4, 1.6, 0.6); P.grave(g, k, Math.round(x), Math.round(y) + 1, k === 'broken' ? h * 0.6 : h, c, { lean: (P.hash(i, n, 9) - 0.5) * 0.34, dim, snow: fs, moss: sn ? 0.06 : 0.3 }); }
        rubbleWall(g, 0, 320, e, q[2], { seed: 7 + n * 3, bw: 8 + n * 2, bh: 4 + n * 0.6, pal: TOMB.stone.map((v) => P.mix(v, dim[0], dim[1])), inside: (x) => Math.abs(x - cx) > w, snow: fs });
        for (let j = -1; j < q[2] + 1; j++) for (let x = cx - w; x <= cx + w; x++) { const f = (j + 1) % 3, s = f === 0 ? 0.86 : f === 1 ? 0.5 : 0.24; px1(g, x, Math.round(e(cx)) + j, fs && f === 0 && P.vnoise(x * 0.3, j, n + 5) > 0.34 ? fs[3 + (x < cx ? 1 : 0)] : P.pick(TOMB.stone.map((v) => P.mix(v, dim[0], dim[1])), s + (P.hash(x >> 2, j, n) - 0.5) * 0.24, x, j)); }   // 往上的石階
        P.haze(g, q[0] - 8, q[0] + 16, '#7488a8', 0.24, { seed: 11 + n });
      });
      // 山腳的平地：石板路一直通到石階
      const foot = (x) => edge(T[2])(x) + 11, pw = (y) => 13 + (y - 131) * 0.6, way = (x, y) => 1.5 - Math.abs(x + 0.5 - cx - (y - 131) * 0.16) / pw(y);
      if (sn) tierSnow(g, sn, foot, way, cx); else {
        P.grassland(g, 128, 180, (x, y) => y >= foot(x), { pal: GR, hz: 74, seed: 21, path: (x, y) => way(x, y) - 0.2 });
        flagstones(g, 132, 180, way, { seed: 8, vx: cx, tone: (x, y) => -0.04 });
        P.litter(g, 136, 180, 150, { pal: GR, seed: 6, skip: (x, y) => way(x, y) > 0.45 });
      }
      if (sn) { const q = P.sheet((k) => ruinPagoda(k, 268, 134, { snow: sn })); P.snowOn(q, sn, { x0: 236, x1: 276, y1: 106, d: 1, seed: 3, keep: 0.24 }); P.paste(g, q); } else ruinPagoda(g, 268, 134);
      for (const [x, y, h, k, l] of [[20, 146, 30, 'round', -0.1], [58, 141, 26, 'broken', 0.1], [306, 158, 33, 'cap', 0.14], [208, 142, 25, 'slab', -0.16]]) { if (sn) snowMound(g, x + 8, y - 1, h * 1.7, h * 0.7, WITHERED.g1, sn, { seed: x }); else P.barrow(g, x + 8, y - 1, h * 1.7, h * 0.7, GR || TOMB_GRASS, { seed: x }); P.shadow(g, x + 3, y, 12, 2, 0.7); snowTopped(g, sn, { gap: 8, d: 2, seed: x, keep: 0 }, (q) => P.grave(q, k, x, y + 1, k === 'broken' ? h * 0.7 : h, c, { lean: l, snow: sn, moss: sn ? 0.06 : 0.3 })); }
      snowyTree(g, sn, { seed: 6, keep: 0.36 }, (q) => P.bough(q, 8, 152, 76, '#1c1c26', { seed: 5, lean: 0.16, depth: 4, w: 6 }));
      const TF = [[36, 150, 9, 7], [78, 147, 8, 6], [190, 148, 9, 7], [292, 162, 10, 8], [316, 166, 9, 9], [6, 160, 9, 9], [118, 142, 6, 5], [180, 176, 12, 7], [60, 178, 12, 7], [312, 179, 10, 8]]; if (sn) P.tufts(g, TF.map(([x, y, n, h]) => [x, y, Math.ceil(n * 0.6), h]), WITHERED.g1); else P.tufts(g, TF, GR);
      const F = [[52, 143], [126, 137], [232, 141]]; for (const [x, y] of F) { if (sn) P.lampLight(g, x, y, 24, { c: '#58b8f8', k: 0.5, sq: 2.2 }); ghostFire(g, x, y, 1.1); }
      P.haze(g, 130, 158, '#7c90ac', 0.24, { seed: 17 });
      if (sn) P.paste(g0, g);
      return { L: [{ x: 271, y: 116, c: '#a0d4ff', r: 14 }, ...F.map(([x, y]) => ({ x, y: y - 3, c: '#74d4ff', r: 9 }))], fx: ['wisps', 'fog'] };
    },

    // 荒山古墓・亂葬崗：血月底下一個土丘挨著一個土丘，爛木牌、招魂幡東倒西歪，枯樹上停滿烏鴉
    // 冬天：土丘的頂上蓋著雪，映著血月是暗紅的，背光的那一面還露著土；棺材板、木牌、枯枝都壓著一層，骨頭和紙錢半埋在雪裡，烏鴉照樣停在枝上
    g4(g0, R, ss = 0) {
      const sn = ss === 3 ? HILLSNOW.g4 : null, g = sn ? P.sheet() : g0;
      P.ditherGrad(g, 0, 112, ['#16060c', '#2c0c12', '#4a1418', '#702420', '#96402c']);
      P.moon(g, 232, 34, 15, '#ff7a50', '#ff9464', '#5c1818'); P.ditherGlow(g, 232, 34, 58, '#ff5a3a', 0.24);
      P.cloud(g, 176, 46, 104, 11, '#a84a34', '#682420', '#401418'); P.cloud(g, 18, 30, 92, 11, '#7c2e26', '#501a1c', '#320f16'); P.cloud(g, 86, 60, 80, 8, '#8c3a2c', '#5c201e', '#3c1418');
      P.peaks(g, R, 104, 24, '#3a141a', { lit: '#7a3028', dark: '#240a12', mist: '#a8503a', mistH: 14, mistA: 0.36, count: 6, snow: sn && '#8a4840' });
      const D = ['#170b10', '#281319', '#3e2023', '#5a3330', '#7d4d42', '#a56e58'], far = '#7a342c', X = (n) => D.map((c) => P.mix(c, far, n));
      // 土丘一排疊一排：越遠越小、越淡，月光照著的那一邊亮
      if (sn) moundSnow(g, sn, D); else P.grassland(g, 98, 180, null, { pal: X(0).slice(0, 5), dirt: D, hz: 82, seed: 31, path: () => 0 });
      const rows = [[101, 16, 11, 0.62], [106, 13, 15, 0.5], [113, 11, 21, 0.36], [122, 9, 30, 0.22], [133, 7, 42, 0.1]];
      rows.forEach(([y, n, w, k], r) => { const pal = X(k).slice(0, 5).map((c) => P.shade(c, 0.04)), fs = sn && farSnow(sn, far, k), wood = ['#170d0e', '#2c1a18', '#463028', '#684a3a', '#8e6a52', '#b48c6c'].map((c) => P.mix(c, far, k)), Q = []; for (let i = 0; i < n; i++) Q.push([(i + 0.5 + (P.hash(i, r, 5) - 0.5) * 0.7) * 340 / n - 10, y + (P.hash(i, r, 6) - 0.5) * (3 + r * 2), i]); Q.sort((a, b) => a[1] - b[1]);
        for (const [x, yy, i] of Q) { const h = w * (0.4 + P.hash(i, r, 7) * 0.2), q = P.hash(i, r, 8), s = Math.round(x), b = Math.round(yy), o = { seed: i + r * 20, lx: x < 236 ? 1 : -1, grass: r > 1, cover: 0.62 }; if (sn) snowMound(g, s, b, w * (0.9 + P.hash(i, r, 9) * 0.5), h, pal, fs, o); else P.barrow(g, s, b, w * (0.9 + P.hash(i, r, 9) * 0.5), h, pal, o); const l = (P.hash(i, r, 10) - 0.5) * 0.7;
          if (q < 0.42) stake(g, s + Math.round(w * 0.1), b - Math.round(h * 0.1), Math.max(5, w * 0.44), l, i + r, wood, fs); else if (q < 0.56 && r > 1) P.grave(g, q < 0.5 ? 'broken' : 'slab', s, b + 1, w * 0.4, P.mix('#74503f', far, k), { lean: l * 0.7, moss: 0, snow: fs }); else if (q < 0.68 && r > 0) soulFlag(g, s, b - Math.round(h * 0.7), Math.max(8, w * 0.72), P.hash(i, r, 11) > 0.5 ? 1 : -1, i); }
        if (r < 4) P.haze(g, y - 6, y + 9, '#a84834', 0.2, { seed: r }); });
      // 半埋在土裡的破棺材：蓋板被人推開，歪到一邊
      { const W = ['#1a0e0e', '#341c18', '#543024', '#784a34', '#9c6a48', '#c49268'], md = (...q) => (sn ? snowMound(g, ...q, D.slice(0, 5), sn, { seed: q[0], lx: 1, cover: 0.8 }) : P.barrow(g, ...q, D.slice(0, 5), { seed: q[0] === 158 ? 3 : 8, lx: 1 })); P.shadow(g, 188, 149, 34, 3, 0.7);
        P.sculpt(g, 186, 149, 1, [['p', [[-26, -10], [20, -15], [28, -18], [-18, -13.6]], 0, 0.6, 0.4, { add: -0.62 }], ['p', [[-27, -10], [20, -15], [21, -1], [-26, 0]], 2, 1.4, 1], ['p', [[20, -15], [28, -18.4], [29, -5], [21, -1]], 1.4, 1.2, 1, { add: -0.12 }], ['p', [[-31, -14.6], [25, -25.6], [31, -21], [-23, -10.6]], 4, 3, 0.8]], W, { seed: 4, snow: sn, lines: [[[-26, -6.8], [20.6, -10.6], 0.3], [[-26, -3.4], [21, -5.8], 0.26], [[-12, -11.4], [-11.6, -0.6], 0.2], [[6, -13.4], [6.6, -0.8], 0.2], [[24, -17], [25, -3], 0.2], [[-22, -13.2], [26, -22.6], 0.18]] });
        if (sn) { snowRidge(g, 157, 214, (x) => 135.6 - (x - 157) * 0.196, sn, { seed: 21, up: 1.4, th: 3.4 }); iceDrips(g, [[166, 206, (x) => 139.6 - (x - 166) * 0.17, 4, 0.24]], sn, 9); }   // 蓋板上的雪
        md(158, 153, 26, 7); md(214, 152, 26, 9); skullAt(g, 206, 150, -1); }
      // 近處：骨頭、撒了一地的紙錢
      if (sn) for (const [x, y, w] of [[146, 168, 8], [155, 169, 8], [139, 172, 7], [304, 172, 8], [292, 175, 8], [230, 175, 7], [18, 178, 7]]) snowHollow(g, sn, x, y, w, D);
      skullAt(g, 146, 168); bone(g, 151, 168, 8, 0.3); bone(g, 136, 172, 7, -0.5); skullAt(g, 304, 172, -1); bone(g, 288, 174, 9, 0.2); bone(g, 226, 175, 8, -0.3); bone(g, 14, 177, 8, 0.2);
      if (sn) snowRidge(g, 201, 212, () => 150, sn, { seed: 206, up: 1.6, th: 2 });   // 棺材旁邊那顆半埋在雪裡
      for (let i = 0; i < 26; i++) { const x = P.hash(i, 1, 61) * 320, y = 142 + P.hash(i, 2, 61) * 36; g.fillStyle = i % 3 ? (sn ? '#f0d8b4' : '#c0a490') : sn ? '#fff0d0' : '#e8d4b8'; g.fillRect(Math.round(x), Math.round(y), 2, 1); if (i % 4 === 0) g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }
      if (sn) snowTips(g, 30, 142, 180, WITHERED.g4, ['#1c1014', '#30201f', '#4a3432', '#6a5048', '#8a6c5e'], sn, { seed: 8, hz: 82, rock: 0.3 }); else P.litter(g, 140, 180, 130, { pal: ['#1a0c10', '#2e161a', '#4a2624', '#6a3c32', '#8e5a46'], spal: ['#1c1014', '#30201f', '#4a3432', '#6a5048', '#8a6c5e'], seed: 8, stone: 0.34 });
      soulFlag(g, 132, 146, 40, 1, 3); soulFlag(g, 268, 141, 30, 1, 5);
      // 兩棵枯樹，烏鴉一隻挨一隻
      const TW = ['#12080c', '#221014', '#38191c', '#5a2c28', '#8c4a38']; snowyTree(g, sn, { seed: 7, wind: 1.6, side: 1 }, (q) => P.deadwood(q, 300, 141, 92, TW, { seed: 7, w: 11, lx: -1, first: 0, roots: 5, limbs: [[[[300, 136], [295, 118], [302, 100], [294, 80], [302, 60]], 11, 4, 3], [[[299, 104], [280, 93], [258, 91], [240, 82]], 6, 2, 2], [[[296, 84], [284, 70], [280, 56]], 4, 1.6, 2], [[[300, 96], [314, 84], [326, 80]], 4, 2, 1]] }));
      snowyTree(g, sn, { seed: 12, wind: 2.6, side: 1 }, (q) => P.deadwood(q, 20, 154, 150, TW, { seed: 12, w: 18, lx: 1, first: 0, roots: 6, limbs: [[[[20, 146], [14, 124], [23, 102], [13, 78], [20, 54], [10, 28], [18, -8]], 18, 9], [[[20, 100], [42, 82], [66, 76], [94, 79], [120, 72], [142, 74]], 9, 2, 2], [[[62, 77], [74, 58], [90, 48]], 5, 2, 2], [[[17, 56], [36, 40], [58, 36], [76, 22]], 6, 2, 2], [[[14, 34], [30, 14], [50, 8]], 5, 2, 2], [[[14, 82], [2, 70], [-8, 68]], 6, 4]] }));
      if (sn) { snowSkirt(g, sn, 20, 155, 34, 3); snowSkirt(g, sn, 300, 142, 22, 6); }
      crows(g, [[52, 76, 1], [82, 75, -1], [101, 76, 1], [128, 70, -1], [84, 50, 1], [50, 36, -1], [306, 133, -1], [176, 126, 1], [262, 88, -1]]);
      P.haze(g, 118, 146, '#b05038', 0.22, { seed: 14 }); P.haze(g, 150, 180, '#8a3028', 0.2, { seed: 15 });
      if (sn) P.paste(g0, g);
      return { L: [{ x: 232, y: 34, c: '#ff5a3a', r: 22 }], fx: ['fogRed'] };
    },

    // 後山礦坑・採石場：月光下一階一階鑿開的石壁、寫著「石場」的石刻、塌了一半的腳手架、吊著石塊的木絞車、還沒刻完的石獅子、往下走的礦坑口
    // 冬天（ss 是 3）：石階、石料、絞車、腳手架都壓著雪，礦坑口吹出來的暖氣把門前的雪化掉一片，一串腳印走進去
    q1(g0, R, ss = 0) {
      const sn = ss === 3 ? HILLSNOW.q1 : null, g = sn ? P.sheet() : g0, fs = sn && farSnow(sn, '#8a6c80', 0.26);   // 冬天先畫在畫紙上，最後一次貼上去
      P.ditherGrad(g, 0, 122, ['#120e28', '#231b40', '#403056', '#6c4c68', '#926a78']);
      P.stars(g, R, 60, 74, '#e8dcf4', '#ffeccc');
      P.moon(g, 62, 27, 11, '#f8efd6', '#d8c4e4', '#2a2046');
      P.cloud(g, 84, 34, 66, 9, '#8c7694', '#5e4c72', '#3c3056');
      P.cloud(g, 214, 18, 82, 10, '#7a6688', '#50406a', '#34294e');
      P.range(g, 134, 58, { seed: 23, list: [[190, 60, 50], [160, 44, 50], [226, 46, 50], [118, 40, 50]], c: '#4a3c5e', lit: '#7c6884', dark: '#33284a', mist: '#9a7480', trees: true, haze: 0.42, snow: sn && fs[2] });
      const far = ['#2c2440', '#40354f', '#564860', '#705f74', '#8f7c8a', '#b8a2a4'], pal = ['#201b30', '#352e44', '#4e4456', '#6c6066', '#92847e', '#ccbca8'];
      // 沒有鑿開的山頭：兩邊最高的地方還是天然的石頭，長著松樹
      const top = (x) => (x < 96 ? 42 + x * 0.2 + (P.vnoise(x * 0.11, 1, 4) - 0.5) * 16 + Math.max(0, x - 70) * 1.6 : x > 226 ? 44 + Math.max(0, 262 - x) * 1.3 + (P.vnoise(x * 0.11, 1, 9) - 0.5) * 16 - (x - 262) * 0.14 : 999);
      snowSpecked(g, fs, 5, (q) => { for (const [x, h, s] of [[8, 19, 1], [20, 15, 2], [34, 13, 6], [300, 19, 3], [286, 15, 4], [312, 16, 5]]) P.tierPine(q, x, Math.round(top(x)) + 3, h, { c: '#3a4454', trunk: '#3a3044', seed: s, snow: fs }); });
      P.bluff(g, { y0: 20, y1: 110, inside: (x, y) => y > top(x), pal: far, seed: 6, bw: 20, cw: 8, ch: 11, lh: 20, cap: '#4e5a50', rim: 0.3, snow: fs });
      // 後面兩階：比較遠，顏色混一點天色
      cutRock(g, -8, 66, 62, 50, far, { seed: 3, snow: fs }); cutRock(g, 52, 78, 40, 40, far, { seed: 5, snow: fs });
      cutRock(g, 228, 72, 52, 40, far, { seed: 8, snow: fs }); cutRock(g, 276, 60, 52, 50, far, { seed: 11, snow: fs });
      cutRock(g, -8, 88, 42, 46, pal, { seed: 13, dim: 0.03, snow: sn }); cutRock(g, 32, 94, 40, 40, pal, { seed: 17, snow: sn }); cutRock(g, 70, 100, 38, 34, pal, { seed: 18, snow: sn });
      cutRock(g, 206, 100, 30, 34, pal, { seed: 19, snow: sn }); cutRock(g, 234, 88, 94, 46, pal, { seed: 23, snow: sn });
      cutRock(g, 106, 84, 46, 50, pal, { seed: 29, hole: false, snow: sn });
      quarryFloor(g, 130, pal, sn);
      quarrySign(g, 116, 91); snowTopped(g, sn, { x0: 256, y1: 104, up: 2, d: 1 }, (q) => quarryMouth(q, 264, 100, 132)); snowTopped(g, sn, { x1: 110, seed: 3 }, quarryScaffold);
      cutBlock(g, 212, 121, 20, 13, pal, 2, sn); cutBlock(g, 233, 122, 18, 12, pal, 5, sn); cutBlock(g, 220, 109, 20, 13, pal, 7, sn);
      cutBlock(g, 300, 126, 22, 14, pal, 9, sn);
      snowTopped(g, sn, { seed: 7 }, (q) => quarryCrane(q, 186, 135, pal));
      quarryLion(g, 143, 123, sn);
      P.lantern(g, 178, 85, '#e8a434', true);
      if (sn) {
        snowRidge(g, 115, 143, () => 91, sn, { seed: 4, up: 1.6, th: 1.4 }); snowRidge(g, 117, 141, () => 124, sn, { seed: 6, up: 1.4, th: 1 });   // 石刻的上緣和下緣
        iceDrips(g, [[260, 302, 103, 6, 0.4], [116, 142, 93, 4, 0.3], [0, 30, 93, 7, 0.24], [36, 70, 99, 6, 0.24], [236, 262, 93, 7, 0.3]], sn, 5);
        P.paste(g0, g);
      }
      return { L: [{ x: 178, y: 85, c: '#ffc060', r: 12 }], fx: sn ? [] : ['dust'] };
    },

    // 後山礦坑・廢棄礦坑：三座撐著坑道的木架掛著礦燈，正中間的坑道一路往裡，鐵軌上停著一輛只裝了一半的礦車
    q2(g, R) {
      const lamps = [44, 150, 256], lit = P.pool(lamps.map((x) => [x, 52, 62, 0.95])), low = P.pool(lamps.map((x) => [x, 150, 62, 0.46]));
      P.ditherGrad(g, 0, 142, ['#100a06', '#1e150e', '#2c2016', '#38281c']);
      // 鑿開的岩壁：一塊塊凹凸的石頭，越靠礦燈越亮；岩縫裡一條一條的礦脈
      P.crag(g, { x0: 0, x1: 320, y0: -2, y1: 142, pal: ['#120b07', '#20150d', '#322114', '#48301e', '#634429', '#8a6440'], seed: 14, cw: 15, ch: 14, rim: 0, inside: () => true, tone: (x, y) => -0.1 + 0.26 * Math.max(0, 1 - Math.min(Math.hypot(x - 44, y - 50), Math.hypot(x - 150, y - 50), Math.hypot(x - 256, y - 50)) / 46) - Math.max(0, 30 - y) * 0.008 });
      for (const [x, y, n, k] of [[18, 64, 6, 0], [56, 80, 5, 1], [26, 106, 5, 2], [92, 88, 5, 0], [196, 72, 6, 0], [238, 84, 5, 2], [268, 66, 5, 0], [304, 96, 4, 1], [234, 122, 4, 0]]) P.oreVein(g, x, y, n, k, { lit });
      // 礦道一路往裡鑿，洞裡還有一座一座的撐架和遠遠一盞燈；地面、鐵軌全部往燈的位置 (150, 96) 收
      for (let y = 34; y < 142; y++) for (let x = 112; x < 189; x++) { const e = (P.vnoise(x * 0.16, y * 0.16, 6) - 0.5) * 9, q = Math.max(Math.abs(x - 150) - 33 - e, 40 - y - e * 0.6); if (q < 0) { const d = Math.hypot(x - 150, y - 96) + (BAYER4[y & 3][x & 3] - 7) * 0.7 + (P.vnoise(x * 0.24, y * 0.24, 7) - 0.5) * 12; g.fillStyle = d < 12 ? '#5a3818' : d < 21 ? '#382110' : d < 32 ? '#20130a' : '#0e0806'; g.fillRect(x, y, 1, 1); } }
      for (let y = 105; y < 141; y++) { const s = (y - 96) / 44; for (let x = Math.ceil(150 - 34 * s); x < 150 + 34 * s; x++) { const u = Math.abs(x - 150) / s, z = 7 / s, sl = Math.floor(z) % 2 === 0 && u < 15; g.fillStyle = P.pick(['#0e0805', '#20140b', '#342012', '#4c301a', '#6c4626'], Math.max(0, (sl ? 0.7 : 0.42) - s * 0.2 + (P.vnoise(x * 0.3, y * 0.4, 4) - 0.5) * 0.4 - (sl && z % 1 > 0.8 ? 0.3 : 0)), x, y); g.fillRect(x, y, 1, 1); } for (const d of [-1, 1]) { const X = Math.round(150 + d * 11 * s); g.fillStyle = P.mix('#d0a060', '#8c929c', s); g.fillRect(X, y, s > 0.6 ? 2 : 1, 1); if (s > 0.6) { g.fillStyle = '#2a2624'; g.fillRect(X + 2, y, 1, 1); } } }
      for (const [s, k] of [[0.2, 0.1], [0.38, 0.3], [0.64, 0.5]]) P.mineFrame(g, 150, 72 * s, 96 - 70 * s, 96 + 44 * s, { seed: 20 + s * 10, r: 3.6 * s + 0.4, over: 5 * s, brace: 0, plain: true, pal: ['#150e0a', '#2a1c12', '#443020', '#634732', '#86654a', '#b8946c'].map((c) => P.mix(c, '#120b07', k)) });
      P.ditherGlow(g, 150, 96, 12, '#ffb448', 0.55); g.fillStyle = '#ffd070'; g.fillRect(148, 94, 4, 5); g.fillStyle = '#fff4c8'; g.fillRect(149, 95, 2, 3);
      // 三座厚實的木架，中間各掛一盞礦燈
      const L = [];
      lamps.forEach((fx, i) => {
        for (const px of [fx - 36, fx + 36]) { g.save(); g.globalAlpha = 0.4; g.fillStyle = '#060404'; g.fillRect(px + 5, 34, 4, 106); g.restore(); }
        P.mineFrame(g, fx, 72, 27, 141, { seed: 3 + i * 4, r: 4, over: 9, warm: P.pool([[fx, 50, 50, 0.95]]) });
        P.chain(g, fx, 31, 46, '#6a5842'); P.ditherGlow(g, fx, 50, 32, '#ffb448', 0.44); P.lantern(g, fx, 50, '#eba434', true); L.push({ x: fx, y: 50, c: '#ffb858', r: 14 });
      });
      // 踩硬的泥地、碎石、鐵軌
      P.dryEarth(g, 140, { seed: 21, hz: 72, pal: ['#140d09', '#251911', '#3a281b', '#533a28', '#705139', '#94704f'], tone: (x, y) => -0.05 - Math.max(0, 146 - y) * 0.02 - Math.max(0, y - 170) * 0.008, fire: low, hot: ['#24120a', '#4a2814', '#744220', '#a26634', '#d09450', '#ffd894'] });
      P.litter(g, 143, 180, 150, { pal: ['#1a110b', '#332216', '#523823', '#735236', '#98724c'], spal: ['#17110d', '#2c221a', '#463829', '#64523e', '#86725a', '#b09a7c'], seed: 6, hz: 72, stone: 0.9 });
      P.mineTrack(g, 159, 166, { seed: 5, warm: P.pool(lamps.map((x) => [x, 160, 48, 0.42])) });
      // 礦車；靠牆的工具、木料、石堆
      P.oreCart(g, 208, 168, { warm: P.pool([[232, 130, 50, 0.4], [180, 140, 44, 0.3]]) });
      P.boulder(g, 96, 146, 22, 12, '#5a4836', { seed: 4 }); P.boulder(g, 84, 147, 10, 6, '#5a4836', { seed: 9 }); P.boulder(g, 5, 150, 22, 15, '#5a4836', { seed: 7 });
      P.pitTool(g, 'pick', 268, 149, 34, 13, { warm: lit }); P.pitTool(g, 'shovel', 256, 150, 27, 7, { warm: lit }); P.crate(g, 297, 150, 19, 14, '#6c4c30'); P.boulder(g, 316, 154, 20, 13, '#5a4836', { seed: 12 }); P.boulder(g, 284, 152, 12, 7, '#66523e', { seed: 14 });
      return { L, fx: ['lights', 'drips'] };
    },

    // 後山礦坑・地底暗河：洞深處一整面被水沖出橫紋的岩壁，黑漆漆的河上橫著一座天然石橋，只有岸邊的靈芝發著藍光
    q3(g, R) {
      const pal = ['#050d12', '#0b1c24', '#133038', '#1d464e', '#306870', '#58a0a0'], far = pal.map((c) => P.mix(c, '#2c6c74', 0.42)), deep = ['#0b222b', '#10303a', '#173f49', '#20525b', '#2e6b72', '#48908f'], N = P.vnoise, H = P.hash, glow = P.pool([[160, 108, 84, 0.62], [28, 112, 44, 1], [84, 112, 50, 1], [178, 116, 40, 0.9], [238, 114, 32, 0.8], [286, 113, 46, 1]]);   // 亮的只有靈芝附近，和石橋後面的水氣
      // 一塊半圓的石頭，跟岩壁同一種石質；wet 是頂上多亮
      const rock = (x, y, w, h, s, wet = 0.3) => P.crag(g, { x0: x - w / 2 - 2, x1: x + w / 2 + 2, y0: y - h - 2, y1: y, pal: pal.map((c, i) => P.mix(c, '#2c6c74', 0.16)), seed: s, cw: 7, ch: 6, rim: wet, inside: (a, b) => { const u = (a + 0.5 - x) / (w / 2) + (N(b * 0.3, s, 3) - 0.5) * 0.24; return Math.abs(u) < 1 && y - b <= h * Math.pow(1 - Math.pow(Math.abs(u), 2.2), 0.6) + (N(a * 0.34, s, 4) - 0.5) * 3; } });
      P.ditherGrad(g, 0, 130, ['#04090e', '#0c2430', '#164450', '#2a6c74']);
      // 最深處的岩壁：一層一層被水沖出來的橫紋，越靠近中間的水光越亮；幾根從洞頂接到水面的石柱
      const bed = (x, y) => (((y + (N(x * 0.03, 2, 7) - 0.5) * 16 + (N(x * 0.16, 3, 7) - 0.5) * 3) % 11) + 11) % 11;   // 水沖出來的橫層：每一層上緣亮、底下一道凹進去的暗縫
      P.crag(g, { x0: 14, x1: 306, y0: 8, y1: 130, pal: deep, seed: 12, cw: 15, ch: 13, skew: 0.12, rim: 0, inside: (x, y) => x > 20 && x < 300 || y > 60, tone: (x, y) => { const b = bed(x, y); return -0.17 + glow(x, y) * 0.32 - Math.max(0, 40 - y) * 0.005 + (b < 1.2 ? 0.17 : b < 3 ? 0.06 : b > 9.4 ? -0.2 : 0); } });
      for (const [x, w, s] of [[122, 8, 2], [207, 7, 5], [228, 5, 9]]) P.crag(g, { x0: x - w * 3, x1: x + w * 3, y0: 4, y1: 130, pal: deep.map((c, i) => P.mix(c, '#4c9c9c', 0.1 + i * 0.02)), seed: s, cw: 5, ch: 20, rim: 0.5, lightX: x < 160 ? 1 : -1, inside: (a, y) => { const u = (y - 4) / 126; return Math.abs(a + 0.5 - x - (N(y * 0.05, s, 3) - 0.5) * 5) < w * (0.34 + Math.pow(Math.abs(u - 0.52) * 2, 2.4) * 1.3) + (y % 9 < 2 ? 0.9 : 0) + (N(y * 0.3, s, 5) - 0.5) * 1.4; }, tone: (a, y) => 0.04 + glow(a, y) * 0.24 });
      // 岩縫裡滲出來的一道細水，落進石橋後面的河裡
      for (let y = 60; y < 131; y++) { const x = Math.round(161 + (N(y * 0.09, 3, 9) - 0.5) * 3), k = H(y >> 1, 2, 9); g.fillStyle = '#12343c'; g.fillRect(x - 1, y, 5, 1); g.fillStyle = k > 0.5 ? '#3c8c92' : '#2a6c76'; g.fillRect(x, y, 3, 1); if (k > 0.3) { g.fillStyle = k > 0.72 ? '#a8e6e0' : '#6cc0c0'; g.fillRect(x + (k > 0.5 ? 1 : 0), y, 1, 1); } }
      for (const [x, y, w, h] of [[152, 64, 13, 8], [172, 64, 12, 7], [162, 60, 20, 8]]) rock(x, y, w, h, x, 0.06);
      P.haze(g, 98, 132, '#4ea4aa', 0.3, { seed: 4 }); P.mistBand(g, 102, 130, '#5cb4b8', 0.22, 'bell');
      // 天然石橋：橋面長了一層苔，橋洞裡透著水光
      const deck = (x) => { const u = (x - 160) / 70; return 90 + u * u * 16 + (N(x * 0.2, 1, 4) - 0.5) * 5; };
      P.crag(g, { x0: 84, x1: 240, y0: 82, y1: 130, pal: pal.map((c, i) => P.mix(c, '#2c6c74', 0.2 - i * 0.01)), seed: 9, cw: 11, ch: 9, rim: 0.6, inside: (x, y) => Math.abs(x - 160) < 74 && y >= deck(x) && (Math.abs(x - 160) > 45 || y < 126 - Math.sqrt(1 - Math.pow((x - 160) / 45, 2)) * 19 + (N(x * 0.24, 7, 4) - 0.5) * 4), tone: (x, y) => (y - deck(x) < 2 ? 0.26 : -0.02 - (y - deck(x)) * 0.004) });
      for (let x = 88; x < 234; x++) { const y = Math.round(deck(x)); if (H(x >> 1, 3, 5) > 0.36) { const n = 1 + Math.round(N(x * 0.2, 5, 6) * 4); for (let j = 0; j < n; j++) { g.fillStyle = ['#7cc89c', '#4a9a7c', '#2c6c60', '#1c4a48', '#14383a'][j]; g.fillRect(x, y + j, 1, 1); } } }
      P.hangRoots(g, [[118, 104, 14, 2], [136, 104, 10, 1], [187, 104, 12, 2], [200, 107, 9, 1]], ['#0c2428', '#16383a', '#245450', '#3a7a6c', '#5ca48c'], 3);
      P.cavern(g, { pal, seed: 5, top: 15, side: 46, stal: 50, floor: 130 });
      for (let i = 0; i < 9; i++) { g.fillStyle = '#98f4f8'; g.fillRect(Math.round(24 + i * 33 + R() * 14), Math.round(34 + R() * 60), 1, 2); }   // 洞頂滴下來的水
      // 黑漆漆的河：中間映著一點細水的光，石頭站在水裡
      P.water(g, R, 128, 152, '#0d3242', '#061722'); for (let x = 0; x < 320; x++) { g.fillStyle = N(x * 0.09, 6, 2) > 0.56 ? '#5cb4b8' : N(x * 0.09, 6, 2) > 0.4 ? '#2c7480' : '#154652'; g.fillRect(x, 128, 1, 1); } for (let y = 129; y < 150; y++) for (let k = 0; k < 5; k++) { const w = 2 + H(k, y, 3) * 9, x = 161 + (H(k, y, 4) - 0.5) * (8 + (y - 128) * 1.8); if (H(k, y, 5) > 0.56 + (y - 128) * 0.02) { g.fillStyle = k % 3 ? '#2f7884' : '#7cc8c8'; g.fillRect(Math.round(x - w / 2), y, Math.round(w), 1); } }
      for (const [x, w, h, s] of [[66, 40, 16, 3], [252, 46, 19, 8], [166, 22, 8, 5], [92, 16, 7, 9], [226, 15, 6, 4]]) { rock(x, 133, w, h, s); for (let j = 0; j < 5; j++) for (let i = -(w >> 1); i < w >> 1; i++) if (H(i >> 1, j, s) > 0.3 + j * 0.12) { g.fillStyle = j ? '#0a2630' : '#7cd0cc'; g.fillRect(x + i, 132 + j, 1, 1); } }
      // 岸邊：溼溼的卵石灘，靠近靈芝的石頭映著藍光
      const shore = (x) => 151 + (N(x * 0.05, 2, 6) - 0.5) * 5 + (N(x * 0.17, 4, 6) - 0.5) * 1.6; P.pebbleShore(g, shore, { sand: ['#071213', '#0e2023', '#183335', '#254a4a', '#386663', '#5a918a'], n: 130, seed: 44, foam: ['#8ce0d8', '#3c8c8c'], stones: [['#081518', '#132a2e', '#22464a', '#376468', '#568c8c', '#8cc4bc'], ['#0c1420', '#1a2a38', '#2e4654', '#486672', '#6a8e96', '#a0c8c8']], big: 4 });
      // 發光靈芝：傘蓋一圈圈，長在石頭邊
      const lingzhi = (x, y, sz, c) => {
        const w = sz === 2 ? 6 : 3, h = sz === 2 ? 8 : 4, pal = [P.shade(c, -0.5), P.shade(c, -0.2), c, P.shade(c, 0.5)];
        P.ditherGlow(g, x, y - h, sz === 2 ? 17 : 10, c, 0.36);
        for (let k = 0; k < h; k++) { g.fillStyle = '#8ec8c0'; g.fillRect(x + (k > h / 2 ? 1 : 0), y - k, sz, 1); }
        for (let dy = -Math.ceil(w * 0.6); dy <= 1; dy++) for (let dx = -w; dx <= w; dx++) { const d = Math.pow(dx / w, 2) + Math.pow(dy / (w * 0.62), 2); if (d > 1) continue; g.fillStyle = dy === 1 ? pal[0] : d > 0.72 ? pal[3] : d > 0.46 ? pal[1] : d > 0.2 ? pal[2] : pal[3]; g.fillRect(x + 1 + dx, y - h + dy, 1, 1); }
      };
      const L = [];
      for (const [mx, my, sz] of [[28, 120, 2], [36, 122, 1], [84, 120, 2], [92, 122, 1], [178, 124, 2], [238, 118, 1], [286, 121, 2], [296, 122, 1]]) {
        lingzhi(mx, my, sz, '#40e8d8');
        if (sz === 2) { g.fillStyle = '#38b8b8'; g.fillRect(mx - 3, 133, 7, 1); g.fillRect(mx - 2, 137, 5, 1); g.fillRect(mx - 1, 141, 3, 1); L.push({ x: mx, y: my - 8, c: '#60f4e8', r: 9 }); }
      }
      for (const [mx, my, sz] of [[18, 170, 2], [28, 173, 1], [134, 168, 2], [143, 171, 1], [238, 166, 2], [248, 170, 1], [300, 170, 2]]) { lingzhi(mx, my, sz, '#4cf0dc'); if (sz === 2) L.push({ x: mx, y: my - 8, c: '#68f8ec', r: 8 }); }
      P.frameRocks(g, '#0a181c', '#1c383e');
      return { L, fx: ['lights', 'drips', 'sparkles'] };
    },

    // 後山礦坑・水晶石窟：石窟盡頭是一整面岩壁，兩邊的岩階一層比一層遠，上面長著一叢一叢的水晶（越遠越小越暗），紫光、青光照在岩壁上；地上是踩舊了的石頭、碎水晶和兩窪映著水晶的水
    //   盡頭正中間那一塊岩壁故意留空（劇情裡黑色的隕鐵就嵌在那裡）。擋在最前面的岩壁和水晶記在 Explore.q4front，art-08 的洞口照它來遮
    q4(g0, R) {
      const rf = { willReadFrequently: true }, all = PX.canvas(320, 180), g = all.getContext('2d', rf);   // 中間要好幾次把整張讀回來加上色光，先畫在這一張上比較快，最後再貼過去
      const N = P.vnoise, H = P.hash, VI = '#9a62ff', CY = '#38c0ec', PK = '#d070ff', rock = ['#0c0720', '#170e30', '#241746', '#34225e', '#4a327a', '#6a4c9e'], back = (k) => rock.map((c, i) => P.mix(c, ['#341f64', '#3a246c', '#402874', '#4a3080', '#5a3e94', '#7456ac'][i], k));
      const row = [['#9c5af4', 28, 146, 38], ['#42cce8', 64, 145, 44], ['#c870f4', 112, 146, 36], ['#52e4f4', 184, 144, 46], ['#a464ff', 234, 146, 40], ['#44d4e4', 288, 144, 38]];   // 前面那一排
      // 岩階上的水晶：[x, 腳, 高, 顏色, 融進暗處幾成]，由遠到近
      const far = [[66, 69, 11, VI, 0.46], [83, 80, 9, CY, 0.48], [253, 68, 12, CY, 0.44], [236, 76, 9, VI, 0.48], [121, 118, 9, VI, 0.5], [198, 117, 9, CY, 0.5], [53, 92, 18, CY, 0.26], [77, 97, 14, PK, 0.28], [97, 113, 12, VI, 0.32], [267, 90, 18, VI, 0.26], [244, 97, 15, CY, 0.28], [220, 112, 12, PK, 0.32], [104, 138, 23, '#7a58dc', 0.16], [141, 139, 16, '#58a4dc', 0.2], [172, 139, 17, '#7a58dc', 0.2], [213, 139, 24, '#9a66e0', 0.14]];
      const line = (pts, s, amp = 5) => { const T = new Float32Array(320); let i = 0; for (let x = 0; x < 320; x++) { while (i < pts.length - 2 && x >= pts[i + 1][0]) i++; const [ax, ay] = pts[i], [bx, by] = pts[i + 1]; T[x] = ay + (by - ay) * (x - ax) / (bx - ax) + (N(x * 0.16, s, 7) - 0.5) * amp + (N(x * 0.5, s, 8) - 0.5) * 2; } return T; };
      const A = line([[0, 50], [44, 60], [60, 69], [74, 71], [80, 79], [90, 82], [100, 100], [112, 114], [136, 122], [182, 122], [204, 116], [220, 96], [228, 78], [242, 75], [248, 68], [264, 66], [280, 56], [320, 50]], 1), B = line([[0, 80], [40, 90], [62, 93], [68, 96], [84, 98], [90, 110], [104, 113], [122, 128], [150, 135], [180, 134], [204, 124], [212, 112], [230, 110], [236, 96], [254, 95], [260, 90], [276, 88], [320, 80]], 2);
      // 盡頭的岩壁：下面被水晶照得亮，上面暗
      P.crag(g, { x0: 15, x1: 299, y0: 4, y1: 126, pal: back(0.5), seed: 31, cw: 12, ch: 15, skew: 0.12, rim: 0, inside: (x, y) => y < A[x] + 1, tone: (x, y) => (N(x * 0.035, y * 0.02, 3) - 0.5) * 0.4 + (y - 96) * 0.0034 });
      P.tintLight(g, [[160, 122, 96, 60, '#8a58e8', 0.72], [70, 66, 34, 30, VI, 0.6], [250, 66, 34, 30, CY, 0.6], [198, 112, 30, 26, CY, 0.6]], { y1: 126 });
      g.save(); try {   // 從洞頂裂縫斜斜照進來的光
        g.fillStyle = '#c8a8ff'; for (const [sx, w] of [[92, 8], [150, 11], [206, 8]]) for (let y = 12; y < 128; y++) { const cx = sx + y * 0.24, a = 0.13 * (1 - y / 150); g.globalAlpha = a; for (let i = -w; i <= w; i++) { const px = Math.round(cx + i); if ((1 - Math.abs(i) / (w + 1)) * 12 > BAYER4[y & 3][px & 3]) g.fillRect(px, y, 1, 1); } }
      } finally { g.restore(); }
      P.haze(g, 82, 126, '#6e48bc', 0.36, { seed: 3 });
      // 兩邊的岩階，近的比較暗、石稜比較清楚
      P.crag(g, { x0: 15, x1: 299, y0: 44, y1: 138, pal: back(0.24), seed: 32, cw: 10, ch: 11, skew: 0.2, rim: 0.44, inside: (x, y) => y >= A[x] && y < B[x] + 1, tone: (x, y) => 0.02 - Math.min(0.26, (y - A[x]) * 0.013) });
      P.haze(g, 100, 138, '#5c3ca4', 0.34, { seed: 5 });
      P.crag(g, { x0: 15, x1: 299, y0: 74, y1: 143, pal: rock, seed: 33, cw: 12, ch: 11, skew: 0.25, rim: 0.5, inside: (x, y) => y >= B[x], tone: (x, y) => 0.04 - Math.min(0.24, (y - B[x]) * 0.012) });
      P.tintLight(g, [...far.map(([x, y, h, c, k]) => [x, y - h * 0.2, h * 2.2 + 6, h * 1.7 + 6, c, 1.1 - k * 0.5]), ...row.map(([c, x, y, h]) => [x, y - h * 0.4, h * 1.5, h * 1.4, c, 0.9])], { y0: 40, y1: 143 });
      for (const [x, y, h, c, k] of far) P.crystalTuft(g, x, y, h, c, { dim: k });
      // 地面
      P.caveFloor(g, 140, ['#0d0820', '#190f30', '#271947', '#382760', '#4e387c', '#6e539e'], { seed: 9 });
      P.tintLight(g, row.map(([c, x, y, h]) => [x, y + 5, h * 1.35, 30, c, 1]), { y0: 140 });
      // 擋在前面的：岩洞的邊、倒掛的晶柱、前排水晶
      const near = PX.canvas(320, 180), q = near.getContext('2d', rf), hang = PX.canvas(320, 180), hg = hang.getContext('2d', rf);
      P.cavern(q, { pal: ['#0a0618', '#160e2a', '#251842', '#37245c', '#523a80', '#8466b4'], seed: 17, top: 14, side: 40, stal: 46, floor: 142 });
      P.tintLight(q, [...row.map(([c, x, y, h]) => [x, y - h * 0.4, h, h * 1.3, c, 0.75]), [76, 24, 26, 22, VI, 0.85], [240, 24, 26, 22, CY, 0.85], [150, 20, 20, 16, PK, 0.75]]);
      const roof = q.getImageData(0, 0, 320, 60).data, top = (x) => { let y = 4; while (y < 40 && roof[(y * 320 + x) * 4 + 3] > 200) y++; return y; };   // 洞頂在這一欄掛到哪裡
      for (const [x, tip, c, a, s] of [[81, 37, '#5ab8e0', -0.12, 2], [72, 43, '#8a5ce0', 0.05, 5], [246, 38, '#8a5ce0', 0.12, 7], [236, 45, '#5ab8e0', -0.04, 4], [150, 36, '#b070f0', 0.05, 3]]) { const y = top(x) - 4; P.crystalTuft(hg, x, y, tip - y, c, { a: Math.PI + a, n: 3, fan: 0.6, seed: s }); }
      q.globalCompositeOperation = 'destination-over'; q.drawImage(hang, 0, 0); q.globalCompositeOperation = 'source-over';
      for (const [c, x, y, h] of row) P.crystalCluster(q, x, y, h, c);
      g.drawImage(near, 0, 0); Explore.q4front = near;
      // 水窪
      const src = g.getImageData(0, 0, 320, 180);
      P.puddle(g, src, 92, 161, 36, 6, ['#0a0820', '#141440', '#2a2c68', '#8a7cc8'], { foot: 149, seed: 4, sq: 2.7, amp: 0.6, a: 0.82 }); P.puddle(g, src, 226, 165, 42, 7, ['#0a0820', '#101c48', '#1e3c74', '#7ab8dc'], { foot: 149, seed: 6, sq: 2.3, amp: 0.6, a: 0.82 });
      // 碎水晶：水晶腳邊最多，越往外越少；腳前還有幾根從石縫冒出來的小水晶
      const chip = (x, y, c, k) => { const w = 1 + Math.round(k * 2); g.fillStyle = '#0c0720'; g.fillRect(x, y + 1, w + 1, 1); g.fillStyle = P.shade(c, -0.2); g.fillRect(x, y, w, 1); g.fillStyle = P.shade(c, 0.5); g.fillRect(x, k > 0.5 ? y - 1 : y, 1, 1); };
      const wet = (x, y) => Math.hypot((x - 92) / 40, (y - 161) / 8) < 1 || Math.hypot((x - 226) / 46, (y - 165) / 9) < 1;
      for (let i = 0; i < 80; i++) { const [c, x] = row[i % 6], a = (H(i, 1, 5) + H(i, 2, 5) - 1) * 46, y = Math.round(152 + Math.pow(H(i, 3, 5), 1.5) * 25), X = Math.round(x + a * (0.6 + (y - 150) * 0.03)); if (!wet(X, y)) chip(X, y, c, H(i, 4, 5) * (0.4 + (y - 150) * 0.03)); }
      for (const [x, y, h, c] of [[141, 177, 9, CY], [151, 179, 6, VI], [190, 179, 8, VI], [280, 176, 9, VI]]) { P.rock(g, x, y + 2, h * 0.9 + 4, 4, '#2c1e50'); P.crystalTuft(g, x, y, h, c, { n: 3, fan: 1.3 }); }
      P.crystalCluster(g, 4, 178, 19, '#9c5af4'); P.crystalCluster(g, 312, 178, 23, '#44d4e4');
      g0.drawImage(all, 0, 0);
      return { L: row.map(([c, x, y, h]) => ({ x, y: y - Math.round(h * 0.55), c, r: 14 })), fx: ['lights', 'sparkles'] };
    },

    // 後山礦坑・熔岩深淵：六角石柱排成的石山、山腰湧出來的兩道熔岩、浮著黑殼的熔岩河、像獠牙一樣往上戳的黑曜石、裂開發紅的石灘
    //   o.far：深淵的另一頭（art-08 drawFar 會左右翻過來再放上地火石柱），兩道熔岩換地方，石柱後面空出來
    q5(g, R, o) {
      const other = !!(o && o.far), sd = 1 + Math.floor(R() * 900), N = P.vnoise, H = P.hash, xs = other ? [168, 268] : [58, 212];
      P.ditherGrad(g, 0, 122, ['#0d0408', '#1c080b', '#380e0e', '#661c10', '#a43a14']);
      P.ditherGlow(g, 150, 122, 120, '#e8641c', 0.34);
      // 最遠的地方：幾根頂到洞頂的大石柱、一排低低的石柱，融在熱氣裡
      const rock = ['#0d090d', '#191117', '#281b22', '#3b292f', '#573f44', '#83645e'], haze = rock.map((c, i) => P.mix(c, ['#5c1c10', '#7a2612'][i >> 2 ? 1 : 0], 0.6));
      const big = other ? [[34, 15], [132, 11], [226, 18]] : [[136, 13], [176, 8], [286, 17]];
      P.crag(g, { y0: 0, y1: 121, pal: haze, seed: sd % 50, cw: 6, ch: 30, skew: 0.06, rim: 0.22, inside: (x, y) => big.some(([c, w], i) => Math.abs(x - c - (N(y * 0.05, i, sd) - 0.5) * 8) < w * (0.62 + 0.9 * Math.pow(Math.abs(y - 66) / 58, 2.2)) + (N(y * 0.24, i + 5, sd) - 0.5) * 3), tone: (x, y) => 0.02 + Math.max(0, y - 80) * 0.006 });
      basalt(g, (x) => { const v = N(x * 0.03, 3, sd); return v < 0.3 ? 116 : 118 - v * 40; }, 121, haze, { seed: sd, cw: 7, step: 5, tone: (x, y) => Math.max(0, y - 90) * 0.008 });
      P.mistBand(g, 86, 121, '#c84c18', 0.32, true);
      // 洞頂：烤紅的岩頂，掛著一叢一叢的黑曜石
      P.cavern(g, { pal: ['#090407', '#12070b', '#1f0c0e', '#331210', '#561d11', '#8e3816'], seed: sd % 90, top: 14, side: 0, stal: 12, floor: 140, cw: 14, ch: 11, rim: 0.16 });
      for (let i = 0; i < 8; i++) { const cx = 14 + i * 42 + (H(i, 1, sd) - 0.5) * 22, big2 = H(i, 2, sd), side = Math.abs(cx - 160) / 160; for (const [dx, k, l] of [[-9, 0.55, -0.12], [8, 0.66, 0.12], [0, 1, 0]]) { if (k < 1 && H(i, dx + 20, sd) < 0.25) continue; const h = (15 + big2 * 18 + side * 16) * k; fang(g, cx + dx, 6 + H(i, 3, sd) * 4, h, 7 + h * 0.24, { dir: -1, lean: l + (big2 - 0.5) * 0.12, hot: 0.62, seed: i * 7 + dx + sd }); } }
      // 兩座石山：熔岩從山腰的裂口湧出來
      const hill = (x) => { let t = 999; xs.forEach((c, i) => { const w = [56, 48][i], d = Math.abs(x + 2 - c - [6, -5][i]) / w; if (d < 1) t = Math.min(t, 66 + i * 7 + Math.pow(d, 1.35) * 58); }); return t > 117 ? -1 : t; };
      const T = basalt(g, hill, 122, rock, { seed: sd + 5, cw: 9, step: 4, base: 122, fire: xs.map((c) => [c + 3, 84, 122, 30]) });
      // 往下流的兩道熔岩（v173c，作者 2026-12-21：「看起來像細線，讓他看起來更逼真並且有在流動的感覺」「這個河位置太高」）：
      //   從山稜往下幾格的裂口湧出來，越往下越寬；由外到內燒黑的石頭、暗紅、橘、金，中間夾幾塊冷掉的黑殼；流進河裡的地方濺開一片亮光。
      //   路線記在 Explore.q5fall，祕境畫面上流動的亮紋照同一條路線畫（art-08 的 lavaFlow，流到 y 121 為止）
      const F = Explore.q5fall = {
        xs, y0: {}, y1: 121,
        x(lx, y) { return lx + Math.round(Math.sin(y * 0.21 + lx) * 2.4 + Math.sin(y * 0.07 + lx * 0.5) * 2); },
        w(lx, y) { const d = y - F.y0[lx]; return d < 3 ? 2 : d < 7 ? 3 : d < 12 ? 4 : d < 18 ? 5 : d < 26 ? 7 : 8; },
      };
      for (const lx of xs) { let r = 0; for (let dx = -3; dx <= 6; dx++) r = Math.max(r, T[Math.max(0, Math.min(319, lx + dx))]); F.y0[lx] = Math.max(70, Math.min(104, r + 9)); }
      for (const lx of xs) lavaFall(g, F, lx);
      lavaRiver(g, 120, 142, sd);
      for (const lx of xs) { const x = F.x(lx, F.y1 - 1); P.ditherGlow(g, x + 4, 122, 14, '#ffc050', 0.5); for (const [a, y, w, c] of [[-5, 121, 18, '#ff8a24'], [-9, 123, 26, '#ff8a24'], [-2, 121, 12, '#ffe070'], [-4, 123, 15, '#ffe070'], [1, 121, 6, '#fff6c0'], [-1, 125, 9, '#ffb040']]) { g.fillStyle = c; g.fillRect(x + a, y, w, 1); } }
      // 河裡和對岸的黑曜石獠牙
      for (const [x, y, h, w, l] of other ? [[18, 127, 40, 12, -0.1], [30, 126, 26, 9, 0.16], [226, 126, 30, 10, 0.12], [214, 125, 20, 8, -0.2], [306, 127, 46, 13, 0.06]] : [[110, 126, 34, 11, 0.12], [120, 125, 20, 8, 0.3], [100, 125, 18, 7, -0.24], [158, 127, 24, 9, -0.12], [276, 126, 40, 12, -0.1], [288, 125, 24, 9, 0.2], [264, 125, 17, 7, -0.3]]) { fang(g, x, y, h, w, { lean: l, seed: sd + x }); g.fillStyle = '#ffe28a'; g.fillRect(Math.round(x - w * 0.9), y + 1, Math.round(w * 1.8), 1); g.fillStyle = '#ff9a34'; g.fillRect(Math.round(x - w * 0.6), y + 2, Math.round(w * 1.3), 1); }
      lavaShore(g, 141, sd);
      for (const [x, y, h, w, l] of [[3, 178, 44, 15, 0.06], [12, 181, 22, 10, 0.22], [317, 179, 50, 16, -0.05], [307, 182, 26, 11, -0.24]]) fang(g, x, y, h, w, { lean: l, seed: sd + x, hot: 0.12 });
      return { L: [{ x: 80, y: 128, c: '#ff8030', r: 18 }, { x: 160, y: 128, c: '#ffa040', r: 22 }, { x: 240, y: 128, c: '#ff8030', r: 18 }], fx: ['lights', 'embers'] };
    },

    // 後山礦坑・地心熔爐：玄武岩柱圍成的大火窟，正中間一座比樓還高的古銅丹爐，爐嘴和爐眼的火還燒著
    q6(g, R) {
      const N = P.vnoise, H = P.hash, rock = ['#0d090d', '#191117', '#281b22', '#3b292f', '#573f44', '#83645e'], haze = (k) => rock.map((c, i) => P.mix(c, i > 3 ? '#a03c12' : '#6c1e0c', k));
      P.ditherGrad(g, 0, 134, ['#160204', '#380806', '#6e1808', '#b43810', '#e8681c']);
      P.ditherGlow(g, 160, 108, 84, '#ff9830', 0.5); P.ditherGlow(g, 160, 116, 44, '#ffe678', 0.42);
      // 爐壁：六角石柱一排一排圍成半圈，越靠中間越矮、越紅
      basalt(g, (x) => { const d = Math.abs(x - 160) / 160; return 92 - Math.pow(d, 0.9) * 96 + (N(x * 0.045, 3, 5) - 0.5) * 30; }, 129, haze(0.66), { seed: 23, cw: 8, step: 7, tone: (x, y) => -0.06 + Math.max(0, y - 70) * 0.006 });
      P.mistBand(g, 78, 129, '#e8641c', 0.34, true);
      basalt(g, (x) => { const d = Math.abs(x - 160) / 160; return d < 0.27 ? -1 : 122 - Math.pow(d - 0.2, 0.8) * 92 + (N(x * 0.06, 8, 5) - 0.5) * 20; }, 129, haze(0.4), { seed: 27, cw: 9, step: 6, base: 129, fire: [[118, 40, 129, 22], [207, 40, 129, 22]] });
      P.mistBand(g, 104, 130, '#f08030', 0.34, true);
      // 洞頂和四根頂到洞頂的大岩柱，裂縫裡透著火
      const pal = ['#0c0303', '#1c0706', '#34100c', '#521a10', '#8a2e14', '#e06a22'];
      P.cavern(g, { pal, seed: 23, top: 14, side: 0, stal: 30, floor: 130, cw: 9, ch: 34, skew: 0.04, rim: 0.3 });
      for (const [px, w, s] of [[12, 34, 1], [72, 22, 2], [250, 22, 3], [308, 36, 4]]) {
        const hw = (y) => w * (0.42 + 0.24 * Math.pow(Math.abs(y - 78) / 78, 1.7)) + (N(y * 0.16, s, 7) - 0.5) * 6;
        P.crag(g, { x0: px - w, x1: px + w, y1: 142, pal, seed: 30 + s, cw: 7, ch: 30, skew: 0.03, lightX: px < 160 ? 1 : -1, rim: 0.5, inside: (x, y) => Math.abs(x - px) < hw(y) });
        for (let c = 0; c < 3; c++) { let fx = px - 3 + Math.floor(R() * 6), fy = 18 + c * 38 + Math.floor(R() * 12); for (let k = 0; k < 9; k++) { g.fillStyle = '#a02c0c'; g.fillRect(fx - 1, fy, 3, 2); g.fillStyle = k % 3 === 1 ? '#ffe088' : '#ff8a28'; g.fillRect(fx, fy, 1, 2); fx += R() < 0.5 ? -1 : 1; fy += 2; } }
      }
      const lava = ['#8a1c08', '#d43a0c', '#ff7a1c', '#ffb838', '#ffec98'];
      for (const lx of [113, 202]) { P.falls(g, lx, 10, 0, 134, lava, lx); P.ditherGlow(g, lx + 5, 132, 22, '#ffc048', 0.46); }
      lavaRiver(g, 128, 151, 23);
      for (const lx of [118, 207]) for (const [a, y, w, c] of [[-12, 131, 24, '#ff8a24'], [-9, 129, 18, '#ffe070'], [-5, 130, 11, '#fff6c0'], [-7, 133, 13, '#ffb040']]) { g.fillStyle = c; g.fillRect(lx + a, y, w, 1); }   // 熔岩落進河裡濺開的亮光
      // 爐座：從熔岩裡長出來的一叢石柱，丹爐就坐在上面
      basalt(g, (x) => (Math.abs(x - 160) < 40 ? 123 + Math.pow(Math.abs(x - 160) / 40, 3) * 8 : -1), 135, rock, { seed: 31, cw: 7, step: 2, x0: 116, x1: 204, base: 137, fire: [[118, 118, 136, 14], [207, 118, 136, 14]] });
      for (let x = 119; x < 202; x++) if (H(x >> 1, 4, 6) > 0.25) { g.fillStyle = '#ffe28a'; g.fillRect(x, 135, 1, 1); }
      P.shadow(g, 160, 127, 36, 4, 0.5); P.earthFurnace(g, 160, 127);
      lavaShore(g, 150, 23);
      for (const [cx, h] of [[34, 26], [92, 17], [228, 19], [288, 27]]) P.crystalCluster(g, cx, 158, h, '#ff6a28');
      return { L: [{ x: 160, y: 124, c: '#ff9038', r: 32 }, { x: 116, y: 132, c: '#ffb848', r: 16 }, { x: 206, y: 132, c: '#ffb848', r: 16 }], fx: ['embers', 'sparkles'] };
    },

    // 荒山古墓・陰森幽林：扭來扭去的老樹把月光切碎，霧裡一層一層都是樹，樹洞、樹縫裡有一雙一雙的眼睛
    // 冬天：菇都沒了，枝椏上壓著雪，霧裡鼓起一道雪坡，一串深深的腳印和野狗的爪印從林子裡繞出來，往坡上去
    g2(g0, R, ss = 0) {
      const sn = ss === 3 ? HILLSNOW.g2 : null, g = sn ? P.sheet() : g0;
      const FOG = '#46766a', T0 = ['#070c0e', '#101a1b', '#1c2b29', '#2f4640', '#527263'], fogged = (k) => T0.map((c) => P.mix(c, FOG, k)), MOSSY = ['#0b1314', '#142120', '#20332d', '#314a3d', '#4a6850'];
      P.ditherGrad(g, 0, 138, ['#060d10', '#0d1b1d', '#19312f', '#2c4f49', '#4a7a6c']);
      P.ditherGlow(g, 164, 28, 88, '#9ad4ba', 0.42); P.moon(g, 164, 26, 10, '#e4f2e2', '#88c4aa', '#16302e');
      // 後面三層樹：越遠越淡，中間都隔著霧
      [[0.72, 119, 12, 5, 96], [0.48, 126, 10, 7, 118], [0.24, 134, 8, 10, 138]].forEach(([k, y, n, w, h], r) => {
        snowyTree(g, sn && r > 0 ? farSnow(sn, FOG, k) : null, { seed: r + 2, keep: 0.44, fine: 0.62, thick: 0.7 }, (q) => { for (let i = 0; i < n; i++) { const x = (i + 0.5 + (P.hash(i, r, 3) - 0.5) * 0.7) * 320 / n; if (Math.abs(x - 164) < 10 + r * 12) continue; P.deadwood(q, Math.round(x), y + Math.round(P.hash(i, r, 4) * 4), h * (0.8 + P.hash(i, r, 5) * 0.4), fogged(k), { seed: i * 3 + r * 17 + 1, lean: (P.hash(i, r, 6) - 0.5) * 0.4, w: w * (0.8 + P.hash(i, r, 7) * 0.5), lx: x < 164 ? 1 : -1, depth: 3, bend: 1.5, roots: 3, first: 0.5, fork: 0.74 }); } });
        P.haze(g, y - 40, y + 8, '#6a9c8e', [0.5, 0.42, sn ? 0.22 : 0.32][r], { seed: r + 3 }); if (sn && r === 1) forestBank(g, farSnow(sn, FOG, 0.14));
      });
      // 林地：踩出來的小路從樹縫裡繞出來
      const mid = (y) => 164 + Math.sin((y - 132) * 0.075) * 16, way = (x, y) => 1.25 - Math.abs(x - mid(y)) / (6 + (y - 130) * 0.62), land = (x, y) => y > 132 + (P.vnoise(x * 0.06, 2, 4) - 0.5) * 7;
      if (sn) forestSnow(g, sn, land, way); else P.grassland(g, 130, 180, land, { pal: MOSSY, dirt: ['#12181a', '#1f2726', '#2f3936', '#43504a', '#5f6e64'], hz: 92, seed: 9, path: way });
      P.haze(g, 126, 146, '#5c8c7e', 0.42, { seed: 12 });
      for (const [x, y, h, k, l] of [[104, 146, 20, 'round', -0.16], [222, 145, 18, 'broken', 0.2], [196, 141, 14, 'slab', 0.12]]) { P.shadow(g, x + 2, y, h * 0.4, 2, 0.7); P.grave(g, k, x, y + 1, h, '#66746c', { lean: l, moss: sn ? 0.1 : 0.6, dim: [FOG, 0.2], snow: sn }); }
      // 中間兩棵、前面兩棵老樹：樹幹自己一節一節扭過去，樹枝在頭上交叉，把月亮遮掉一半
      const m1 = sn ? 0.12 : 0.4, m2 = sn ? 0.2 : 0.62, s1 = sn && farSnow(sn, FOG, 0.1);
      snowyTree(g, s1, { seed: 21, fine: 0.5, wind: 2 }, (q) => P.deadwood(q, 92, 145, 130, fogged(0.1), { seed: 21, w: 13, lx: 1, first: 0, roots: 5, moss: m1, limbs: [[[[92, 140], [98, 122], [88, 102], [100, 82], [92, 62], [104, 40], [98, 18], [106, -6]], 13, 7], [[[98, 78], [118, 66], [130, 48], [152, 42], [168, 46]], 6, 2, 2], [[[93, 58], [76, 46], [70, 28]], 5, 2, 2], [[[101, 26], [124, 16], [146, 20], [166, 12]], 5, 2, 2]] }));
      snowyTree(g, s1, { seed: 33, fine: 0.5, wind: 2 }, (q) => P.deadwood(q, 236, 145, 130, fogged(0.1), { seed: 33, w: 13, lx: -1, first: 0, roots: 5, moss: m1, limbs: [[[[236, 140], [229, 124], [240, 104], [228, 84], [238, 62], [226, 40], [234, 18], [224, -6]], 13, 7], [[[230, 82], [212, 72], [202, 54], [182, 50], [170, 58]], 6, 2, 2], [[[236, 58], [254, 48], [258, 30]], 5, 2, 2], [[[230, 30], [206, 20], [188, 26], [172, 18]], 5, 2, 2]] }));
      snowyTree(g, sn, { seed: 5, fine: 0.5, wind: 3 }, (q) => P.deadwood(q, 32, 153, 160, T0, { seed: 5, w: 27, lx: 1, first: 0, roots: 6, moss: m2, hollow: [57, 6.4, 9, 1], limbs: [[[[32, 144], [25, 126], [34, 104], [27, 78], [40, 52], [33, 26], [46, -8]], 28, 16], [[[38, 54], [60, 40], [84, 38], [106, 24], [128, 26]], 10, 2, 2], [[[28, 86], [10, 66], [-8, 60]], 10, 5], [[[36, 22], [62, 8], [94, 6]], 8, 2, 2], [[[34, 74], [54, 68], [64, 54], [80, 56]], 5, 2, 1]] }));
      snowyTree(g, sn, { seed: 8, fine: 0.5, wind: 3 }, (q) => P.deadwood(q, 290, 153, 160, T0, { seed: 8, w: 26, lx: -1, first: 0, roots: 6, moss: m2, hollow: [65, 6.4, 8.6, 1], limbs: [[[[290, 144], [298, 128], [287, 106], [295, 80], [280, 54], [289, 26], [276, -8]], 27, 15], [[[282, 56], [260, 44], [236, 46], [212, 30], [194, 34]], 10, 2, 2], [[[293, 92], [312, 72], [328, 66]], 9, 5], [[[287, 24], [260, 10], [228, 10]], 8, 2, 2], [[[286, 76], [266, 72], [256, 58], [242, 60]], 5, 2, 1]] }));
      if (sn) for (const [x, y, w, k] of [[92, 147, 26, 0], [236, 147, 26, 0], [32, 154, 40, 1], [290, 154, 42, 1]]) snowSkirt(g, k ? sn : s1, x, y, w, x);
      // 樹幹上不知道是誰刻的幾道刀痕
      for (const [x, y] of [[23, 116], [26, 117], [29, 116], [32, 117]]) for (let k = 0; k < 7; k++) { px1(g, x, y + k, k < 1 ? '#5c7264' : '#a4b698'); px1(g, x + 1, y + k, '#070c0e'); } for (let k = 0; k < 14; k++) { px1(g, 21 + k, 124 - (k >> 1), '#a4b698'); px1(g, 21 + k, 125 - (k >> 1), '#070c0e'); }
      vines(g, [[58, 42, 30], [71, 40, 18], [84, 40, 38], [110, 27, 22], [124, 27, 34], [146, 44, 16], [196, 34, 26], [210, 32, 40], [240, 48, 20], [256, 46, 34], [8, 66, 28], [312, 74, 30], [268, 14, 16], [50, 12, 14]], T0, 3);
      // 眼睛：兩個樹洞裡的最近，其他躲在樹縫裡（一眨一眨的那幾雙在 art-08 的 LIVE.g2）
      eyePair(g, 33, 97, '#e8483c', '#ffd0a0', 2); eyePair(g, 291, 89, '#e8d048', '#fffce0', 2); for (const [x, y, c, h] of [[70, 118, '#e8604c', '#ffb898'], [262, sn ? 104 : 116, '#c8e858', '#f4ffb0'], [204, sn ? 97 : 112, '#e8b048', '#ffe8a0']]) eyePair(g, x, y, c, h);
      const TF = [[74, 149, 9, 7], [116, 146, 8, 6], [182, 143, 7, 5], [214, 150, 9, 6], [252, 153, 9, 7], [312, 162, 10, 9], [4, 163, 9, 9], [316, 178, 9, 9], [150, 177, 12, 7], [44, 178, 12, 7], [200, 179, 10, 7]];
      if (sn) { snowTips(g, 46, 139, 180, WITHERED.g2, ['#12181a', '#222a2a', '#363f3d', '#505b56', '#74807a'], sn, { seed: 11, hz: 92, skip: (x, y) => way(x, y) > 0.2 }); P.tufts(g, TF.map(([x, y, n, h]) => [x, y, Math.ceil(n * 0.6), h]), WITHERED.g2); }
      else {   // 樹根邊的菇、荒草、石頭
        for (const [x, y, s] of [[56, 151, 6], [262, 151, 6], [122, 143, 4], [208, 147, 4], [306, 158, 7], [10, 158, 7]]) shrooms(g, x, y, s, ['#3a1e64', '#6a3aa4', '#a46cdc', '#dcb0ff'], '#9a5ce0', x);
        P.litter(g, 138, 180, 150, { pal: MOSSY, spal: ['#12181a', '#222a2a', '#363f3d', '#505b56', '#74807a'], seed: 11, hz: 92, skip: (x, y) => way(x, y) > 0.7 });
        P.tufts(g, TF, MOSSY);
      }
      P.haze(g, 130, 152, '#8a78b8', 0.14, { seed: 15, thin: (x) => Math.min(1, (150 - Math.abs(x - 164)) / 70) }); P.haze(g, 152, 180, '#6a9c8e', 0.2, { seed: 16 });
      if (sn) P.paste(g0, g);
      return { L: [{ x: 164, y: 26, c: '#8cc0a8', r: 16 }, { x: 33, y: 96, c: '#e8483c', r: 8 }, { x: 291, y: 88, c: '#e8d048', r: 8 }], fx: ['fogPurple', 'wisps'] };
    },

    // 荒山古墓・將軍陵墓：磚券的墓道一路往裡，兩旁石翁仲從近到遠一尊比一尊小，火把照不到盡頭那扇石門
    g5(g, R) {
      const T = [[48, 78], [272, 78]], lamps = T.map(([x, y]) => [x, y, 62]);
      tombPassage(g, lamps); tombDoor(g);
      // 石像：遠的文官、中間的石馬、近的武將；越遠越淡，火把那一側的石面是暖的
      const far = '#1d1b26', warm = (x, y) => Math.max(0, 1 - Math.hypot(x - (x < 160 ? 48 : 272), y - 86) / 58) * 0.85;
      P.haze(g, 124, 150, '#8e92a8', 0.36, { seed: 4 });
      for (const s of [-1, 1]) {
        const at = (a, t) => [Math.round(160 + s * a * t), Math.round(104 + 31 * t)];
        const [ox, oy] = at(64, 1.03), [hx, hy] = at(69, 1.3), [wx, wy] = at(75, 1.7);
        P.shadow(g, ox + 4, oy, 11, 2, 0.8); P.guard(g, 'official', ox, oy, 35, '#625e70', { flip: -s, seed: 5 + s, dim: [far, 0.36], warm: (x, y) => warm(x, y) * 0.8 });
        P.shadow(g, hx + 3, hy, 24, 3, 0.8); P.guard(g, 'horse', hx, hy, 38, '#726e7e', { flip: -s, seed: 7 + s, moss: 0.2, dim: [far, 0.14], warm, cuts: s < 0 ? [] : [[17.6, -45, 3]] });
        P.shadow(g, wx + 3, wy, 18, 3, 0.7); P.guard(g, 'general', wx, wy, 59, '#7e7a8c', { flip: -s, seed: 3 + s, moss: 0.24, warm, cuts: s < 0 ? [[-15.4, -34, 3]] : [[1, -61.6, 3], [15, -3, 3.4]] });
      }
      // 門邊一對長明燈，火苗只剩一點點
      const E = [109, 211].map((x) => P.everLamp(g, x, 139, 20, '#5e5a68', { seed: x }));
      P.haze(g, 136, 160, '#8e92a8', 0.2, { seed: 9 });
      // 火把：銅架子插在牆上
      for (const [x, y] of T) { for (let i = 0; i < 11; i++) { const w = i < 4 ? 2 : 1; g.fillStyle = i < 4 ? '#6c4a22' : '#3a2616'; g.fillRect(x - w + 1, y + 3 + i, w * 2 - 1, 1); } g.fillStyle = '#c89048'; g.fillRect(x - 2, y + 3, 5, 1); g.fillStyle = '#1a1210'; g.fillRect(x - 3, y + 8, 7, 1); P.fire(g, x, y + 3, 7, 9, ['#a83c14', '#f07820', '#ffb848', '#fff0b0']); }
      return { L: [...T.map(([x, y]) => ({ x, y: y - 1, c: '#ffa440', r: 16, flame: true })), ...E.map(([x, y]) => ({ x, y, c: '#ffb860', r: 7 }))], fx: ['lights'] };
    },

    // 荒山古墓・將軍墳堂：朱漆剝落的石室，四根盤龍柱，三級石階上一口青銅巨棺，兩盆綠火，牆邊堆滿陪葬的寶箱
    g6(g, R) {
      const L = [[98, 130, 66], [222, 130, 66]], lm = glowOf(L);
      tombHall(g, L); tombMural(g, 106, 33, 108, 59, lm); tombBeam(g);
      for (const [x, s] of [[54, 3], [266, 8]]) oldBanner(g, x, 28, 24, 62, s, lm);
      tombFloor(g, 143, lm, true);
      // 牆邊：靠牆的兵器、一堆一堆的金子和箱子、銅器
      for (const [x, h, t, k] of [[104, 48, 3, 1], [110, 44, 1, 0], [212, 46, -2, 0], [218, 50, -3, 1]]) P.polearm(g, x, 143, h, t, k);
      for (const [x, s] of [[54, 3], [266, 5]]) P.guard(g, 'general', x, 147, 52, ['#191820', '#2b2b35', '#434652', '#626872', '#879090', '#b4c0b4'], { seed: s, light: 1.25 });
      for (const x of [84, 236]) tombColumn(g, x, 24, 140, 15, lm, x); 
      tombChest(g, 6, 146, 0.9, false, 4, lm); tombChest(g, 312, 145, 0.9, false, 5, lm); goldHeap(g, 38, 149, 22, 7, 5, lm); goldHeap(g, 284, 149, 26, 8, 6, lm); tombChest(g, 74, 150, 0.95, true, 7, lm); tombChest(g, 250, 149, 0.9, true, 8, lm); tombChest(g, 6, 153, 1, true, 9, lm); tombChest(g, 303, 153, 1.05, true, 10, lm);
      for (const x of [24, 296]) tombColumn(g, x, 24, 145, 18, lm, x);
      stoneSteps(g, [[108, 212, 126, 5], [98, 222, 133, 5], [88, 232, 140, 6]], lm); bronzeCoffin(g, 160, 126);
      for (const [x, y] of [[112, 130], [122, 131], [198, 131], [208, 130]]) { P.ditherGlow(g, x, y - 5, 5, '#80ffb0', 0.3); g.fillStyle = '#d8ccb0'; g.fillRect(x - 1, y - 4, 2, 4); g.fillStyle = '#a89c84'; g.fillRect(x, y - 4, 1, 4); px1(g, x - 1, y - 6, '#e4ffe8'); px1(g, x - 1, y - 5, '#6cff9c'); }
      // 兩座銅鼎燒著綠火
      for (const x of [98, 222]) { P.ditherGlow(g, x, 130, 26, '#40e884', 0.4); P.fire(g, x, 141, 17, 20, ['#0c6a3c', '#24c068', '#6cff9c', '#e4ffe8']); bronzeBowl(g, x, 155, 0.95, ['#170d08', '#38240f', '#61421c', '#8f6830', '#c09a50', '#f0d890'], x); }
      P.haze(g, 146, 168, '#4c9c78', 0.16, { seed: 5 });
      return { L: [{ x: 98, y: 132, c: '#40ff88', r: 18, flame: true, fc: '#60ff98' }, { x: 222, y: 132, c: '#40ff88', r: 18, flame: true, fc: '#60ff98' }], fx: ['lights', 'wispsGreen'] };
    },

    // 荒山古墓(深層)・黃泉渡口：墳堂底下的地下河。洞頂垂著樹根，舊棧橋邊停著一艘沒有船夫的渡船，船頭一盞青燈；對岸是黃泉的牌坊，兩岸開著彼岸花
    g7(g, R) {
      const L = [], bank = (x) => 112 - Math.cos(Math.max(-1, Math.min(1, (x - 248) / 62)) * Math.PI / 2) * 8 - P.vnoise(x * 0.07, 2, 5) * 7 * Math.min(1, Math.abs(x - 248) / 60);
      riverCave(g, 116, [248, 92], bank, [[88, 5, 0.66, 3], [172, 4, 0.76, 5], [196, 3, 0.8, 6], [126, 8, 0.36, 7], [300, 8, 0.4, 9]], 12);
      waterSteps(g, 248, 107, 117, 15); P.archway(g, 248, 108, 48, 37, '#28444a', '#142a30', '黃泉', { bg: '#081418', gold: ['#4e8a84', '#2e5a58', '#1c3c3e'], ink: ['#a4f0dc', '#58b8a4'] }); P.ditherGlow(g, 248, 96, 20, '#48e8c8', 0.26);
      for (let i = 0; i < 34; i++) { const x = 184 + P.hash(i, 1, 8) * 128; if (Math.abs(x - 248) > 21) P.spiderLily(g, Math.round(x), Math.round(bank(x) + 1 + P.hash(i, 2, 8) * 4), P.hash(i, 3, 8) > 0.72 ? 1 : 0); }
      P.cavern(g, { pal: RIVROCK, seed: 31, top: 14, side: 26, stal: 38, floor: 118, cw: 13, ch: 20 }); P.hangRoots(g, [[22, 12, 62, 5], [34, 8, 88, 7], [46, 10, 54, 4], [58, 8, 74, 5], [72, 10, 40, 3], [12, 20, 50, 4], [150, 8, 26, 2], [206, 8, 30, 3], [284, 12, 38, 3], [296, 14, 52, 4]], ROOTPAL, 5);
      soulLamps(g, [[42, 66, '#48b8ff', 9], [114, 52, '#50ffd0', 9], [158, 78, '#48b8ff', 9], [216, 60, '#50ffd0', 9], [284, 72, '#48b8ff', 9]], L);
      P.lake(g, R, 116, 164, '#3a7a72', '#0a2428', { mid: '#184246', lit: { x: 248, c: '#a8f0dc', w: 9 }, seed: 8, n: 1.2 }); P.flip(g, 116, 40, { a: 0.62, amp: 1.8, tint: '#164044', ta: 0.4, seed: 3 }); P.haze(g, 104, 130, '#9cd8c8', 0.3, { seed: 6 });
      pier(g, 0, 98, 144); const [lx, ly] = ferry(g, 172, 149, 84, 1); P.limb(g, [[99, 139], [112, 146], [131, 141]], 1, 1, '#8a7a5a');   // 繫船的繩子
      soulLamps(g, [[134, 134, '#60ffd0', 0], [262, 138, '#58c0ff', 0]], L); L.unshift({ x: lx, y: ly, c: '#60ffd0', r: 18 });
      const shore = (x) => 158 + Math.sin(x * 0.024 + 2.2) * 2.4 + (P.vnoise(x * 0.06, 4, 9) - 0.5) * 4; P.pebbleShore(g, shore, { n: 110, seed: 17, big: 3.6 });
      for (const [x, y, n, l] of [[6, 160, 2, 1], [14, 163, 1, -1], [150, 161, 1, 1], [158, 160, 2, 2], [168, 163, 2, -1], [178, 161, 1, 1], [296, 160, 1, -1], [303, 162, 2, 1], [312, 161, 2, 2], [318, 166, 2, -1], [309, 168, 1, 0]]) P.spiderLily(g, x, y, n, { lean: l });
      return { L, fx: ['wispsBlue', 'fog'] };
    },

    // 荒山古墓(底層)・渡船泊處：地下河流到這裡就停了，水面一動也不動，牌坊、青燈都倒映在水裡；空船靠在岸邊
    //   冥河擺渡人把船頭的青燈交出來以後（After201），船頭就沒有燈了，對岸亮起一片光
    g8(g, R) {
      const given = After201.on('g8');
      const L = [], bank = (x) => 113 - Math.cos(Math.max(-1, Math.min(1, (x - 171) / 74)) * Math.PI / 2) * 9 - P.vnoise(x * 0.07, 2, 5) * 8 * Math.min(1, Math.abs(x - 171) / 74);
      riverCave(g, 116, [171, 84], bank, [[62, 5, 0.7, 3], [96, 4, 0.78, 5], [252, 5, 0.72, 6], [40, 9, 0.34, 7], [286, 10, 0.32, 9], [226, 3, 0.8, 4]], 16);
      waterSteps(g, 171, 106, 117, 21); P.archway(g, 171, 107, 66, 50, '#2e4c52', '#16303a', '黃泉', { bg: '#081418', gold: ['#5c9c94', '#2e5a58', '#1c3c3e'], ink: ['#b4ffe8', '#58b8a4'] }); P.ditherGlow(g, 171, 88, 26, '#48e8c8', 0.3);
      if (given) { P.ditherGlow(g, 171, 92, 70, '#ffe8b0', 0.66); P.ditherGlow(g, 171, 92, 42, '#fff4d4', 0.9); P.ditherGlow(g, 171, 95, 24, '#ffffff', 1); }
      for (let i = 0; i < 52; i++) { const x = 66 + P.hash(i, 1, 18) * 210; if (Math.abs(x - 171) > 29) P.spiderLily(g, Math.round(x), Math.round(bank(x) + 1 + P.hash(i, 2, 18) * 4), P.hash(i, 3, 18) > 0.7 ? 1 : 0); }
      P.cavern(g, { pal: RIVROCK, seed: 44, top: 17, side: 30, stal: 44, floor: 118, cw: 14, ch: 21 }); P.hangRoots(g, [[16, 16, 58, 4], [30, 10, 80, 5], [304, 14, 66, 5], [292, 12, 44, 3], [120, 10, 24, 2], [222, 10, 28, 2]], ROOTPAL, 9);
      soulLamps(g, [[78, 70, '#48b8ff', 9], [116, 88, '#50ffd0', 9], [226, 88, '#50ffd0', 9], [262, 68, '#48b8ff', 9]], L);
      // 碎石灘只在左邊（夥伴站的地方），往右慢慢沒進水裡：擺渡人的船就停在右邊這片水上
      const dip = (x) => { const u = Math.max(0, Math.min(1, (x - 126) / 74)); return u * u * (3 - 2 * u); };
      const shore = (x) => 157 + Math.sin(x * 0.02 + 0.4) * 2.6 + (P.vnoise(x * 0.06, 4, 19) - 0.5) * (4 + dip(x) * 8) + dip(x) * 32; P.iceMirror(g, 116, shore, { deep: '#06201f', pale: '#4c8c82', stretch: 1.3, frost: 0, clear: 0.74 }); P.haze(g, 106, 128, '#9cd8c8', 0.34, { seed: 12 });
      for (const [x, y] of [[62, 128], [92, 124], [252, 124], [284, 129]]) { for (let k = 0; k < 13; k++) px1(g, x, y - k, '#3c3a30'); P.ditherGlow(g, x, y - 13, 9, '#50ffd0', 0.34); P.lantern(g, x, y - 13, '#40e0b4', true); for (let k = 1; k < 9; k++) { g.globalAlpha = 0.7 - k * 0.07; px1(g, x, y + k, k > 5 ? '#58e8c0' : '#28524c'); g.globalAlpha = 1; } }   // 立在水裡的青燈
      for (let x = 116; x < 214; x++) { const s = shore(x); for (let y = Math.max(154, Math.floor(s) - 16); y < Math.min(180, s - 1); y++) { const k = 1 - (s - y) / 17, n = P.vnoise(x * 0.34, y * 0.7, 8); if (bay(x, y) < k * 0.8) px1(g, x, y, P.pick(['#0c2826', '#163a37', '#23504a', '#386a60', '#588c7e'], 0.42 + (n - 0.5) * 0.9 + k * 0.12, x, y)); } }   // 淺水底下還看得到的石頭
      const [lx, ly] = ferry(g, 150, 151, 88, 1, { still: true, out: given }); L.unshift(given ? { x: 171, y: 92, c: '#ffe8b8', r: 34 } : { x: lx, y: ly, c: '#60ffd0', r: 18 });
      P.pebbleShore(g, shore, { n: 120, seed: 23, big: 3.8, foam: ['#5c9c8e', '#2c5c54'] });
      for (const [x, y, n, l] of [[4, 160, 2, 1], [12, 162, 1, -1], [22, 160, 1, 1], [128, 172, 1, -1], [135, 171, 2, 1], [142, 174, 1, 1], [150, 178, 2, -1]]) P.spiderLily(g, x, y, n, { lean: l });
      return { L, fx: ['wispsBlue', 'fog'] };
    },

    // 狐仙古林(深層)・千狐雪境：青丘祭壇後面一條雪白的小路，穿過一道道積雪的紅門往雪林裡去，雪地上全是狐狸的腳印
    f6(g, R) {
      P.ditherGrad(g, 0, 128, ['#081028', '#142248', '#243c6c', '#3c5c8e']);
      P.milkyWay(g, R, 10, 88, 310, 14, 24, '#68b4e8', '#e8f8ff');
      P.stars(g, R, 90, 96, '#d8eeff', '#ffffff');
      P.moon(g, 74, 30, 12, '#f4faff', '#a8dcff', '#1c3460');
      P.peaks(g, R, 122, 50, '#3c5a88', { lit: '#7c9cc8', dark: '#22365e', snow: '#e8f2fc', mist: '#a8cce8', mistH: 16, mistA: 0.46, count: 5 });
      const SN = ['#5f79a8', '#7f9ac6', '#a3bbdd', '#c8d9ef', '#f0f6fe'], FOG = '#5f80b2', LIT = ['#7088b8', '#8ca5cf', '#a9c0e1', '#c4d6ee', '#e2ecfa'];
      // 小路：從腳前彎進林子深處，越遠越窄
      const cx = (y) => 170 + Math.sin((y - 104) * 0.062) * (y - 104) * 0.34 - Math.max(0, y - 150) * 0.5, half = (y) => 1.6 + Math.pow((y - 104) / 76, 1.35) * 40;
      for (let i = 0; i < 40; i++) { const x = Math.round(i * 8.3 + P.hash(i, 1, 24) * 5); if (Math.abs(x - 170) > 7) P.snowPine(g, x, 112, 18 + P.hash(i, 2, 24) * 14, { seed: i + 5, dim: [FOG, 0.6], load: 0.5 }); }
      P.haze(g, 84, 116, '#a4c2e8', 0.4, { seed: 6 });
      for (let i = 0; i < 26; i++) { const x = Math.round(i * 12.8 + P.hash(i, 1, 25) * 8), d = Math.abs(x - 170); if (d > 17) P.snowPine(g, x, 117 + Math.round(P.hash(i, 3, 25) * 3), 26 + P.hash(i, 2, 25) * 18 + d * 0.06, { seed: i + 31, dim: [FOG, 0.36], load: 0.56 }); }
      // 雪地：兩旁高、小路低
      const top = (x) => 118 - 12 * Math.exp(-(((x - 170) / 34) ** 2)) + (P.vnoise(x * 0.08, 2, 8) - 0.5) * 5;
      P.snowfield(g, 102, 180, LIT, { seed: 17, hz: 30, inside: (x, y) => y >= top(x), path: (x, y) => { const q = (x + 0.5 - cx(y) - (P.vnoise(y * 0.2, x > cx(y) ? 1 : 2, 4) - 0.5) * 5) / half(y); return q > -1 && q < 1 ? (q < -0.8 ? 1.5 : q < -0.6 ? 1.1 : q > 0.82 ? -0.5 : 0.62) : q >= 1 && q < 1.14 ? -0.9 : q <= -1 && q > -1.12 ? -0.9 : 0; } });
      for (let x = 0; x < 320; x++) { const y = Math.ceil(top(x)); px1(g, x, y, '#f4f9ff'); if (P.hash(x, 1, 5) > 0.4) px1(g, x, y - 1, '#8fabd4'); }
      P.haze(g, 100, 122, '#a4c2e8', 0.4, { seed: 9 });
      // 一道一道的紅牌坊，瓦頂上壓著厚雪，越遠越淡
      const gate = (x, y, s) => { const w = Math.round(25 * s), h = Math.round(40 * s), pw = Math.max(1, Math.round(4.6 * s)), f = s < 0.5 ? 0.4 : s < 0.8 ? 0.2 : 0, m = (c) => P.mix(c, FOG, f), C = ['#6c1c1c', '#a82e28', '#dc5646'].map(m), RF = ['#2c4266', '#3f5c86', '#587aa6', '#7c9cc4'].map(m), GD = m('#d8b45c'), F = (a, b, q, r, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a), Math.round(y + b), Math.max(1, Math.round(q)), Math.max(1, Math.round(r))); };
        for (const d of [-1, 1]) { P.shadow(g, x + d * w + 2, y, 5 * s, 1.6, 0.5, '#3c5288'); const X = Math.round(x + d * w) - (pw >> 1); for (let j = 0; j < h; j++) for (let i = 0; i < pw; i++) px1(g, X + i, Math.round(y) - j, i === 0 ? C[2] : i === pw - 1 && pw > 1 ? C[0] : C[1]); const b = Math.max(2, Math.round(4 * s)); for (let j = 0; j < b; j++) for (let i = -1; i <= pw; i++) px1(g, X + i, Math.round(y) - j, j === b - 1 ? '#f4faff' : m(i < 1 ? '#8c9cbc' : i < pw ? '#66769a' : '#465478')); }
        const bm = Math.round(h * 0.76); for (let i = -w - Math.round(3 * s); i <= w + Math.round(3 * s); i++) { const t = Math.max(2, Math.round(3.4 * s)); for (let j = 0; j < t; j++) px1(g, x + i, Math.round(y) - bm + j, j === 0 ? C[2] : j === t - 1 ? C[0] : s > 0.6 && Math.abs(i) % 8 < 3 ? m('#3c7884') : C[1]); if (Math.abs(i) < w) for (let j = 0; j < Math.max(1, Math.round(2.4 * s)); j++) px1(g, x + i, Math.round(y) - h + 1 + j, j ? C[0] : C[1]); if (P.hash(i + 40, x, 3) > 0.3) px1(g, x + i, Math.round(y) - bm - 1, '#eef5ff'); }
        if (s > 0.6) { F(-7 * s, -h + 2 * s, 14 * s, 7 * s, GD); F(-6 * s, -h + 3 * s, 12 * s, 5 * s, m('#20202e')); for (const d of [-3, 0, 3]) F(d * s - 0.5, -h + 4 * s, 1.4, 3 * s, GD); }
        const rw = w + Math.round(11 * s), rh = Math.max(3, Math.round(11 * s)); for (let i = -rw; i <= rw; i++) { const u = Math.abs(i) / rw, eave = Math.round(y - h - Math.pow(u, 4) * 6 * s), tp = Math.round(y - h - rh * Math.pow(Math.max(0, 1 - Math.max(0, u - 0.42) / 0.58), 1.7) - Math.pow(u, 4) * 5 * s), n = Math.max(1, Math.round((eave - tp) * 0.5 + P.vnoise(i * 0.34, 1, x) * 4 * s)); for (let Y = tp; Y <= eave; Y++) px1(g, x + i, Y, Y === eave ? (s > 0.6 && i % 3 === 0 ? GD : RF[0]) : Y < tp + n ? (Y === tp ? '#ffffff' : i < 0 ? '#eef5fe' : '#d0e0f4') : Y === tp + n ? '#a8c0e0' : RF[s > 0.4 && i % 3 === 0 ? 3 : (i % 3 + 3) % 3 === 1 ? 2 : 1]); px1(g, x + i, tp - 1, '#ffffff'); if (s > 0.8 && i % 6 === 0) for (let j = 0; j < 1 + (Math.abs(i * 3) % 4); j++) px1(g, x + i, eave + 1 + j, '#d8ecff'); }
        if (s > 0.8) for (const d of [-0.52, 0.52]) { const X = Math.round(x + d * w); for (let j = 0; j < 3; j++) px1(g, X, Math.round(y) - bm + 3 + j, '#c83428'); P.lantern(g, X, Math.round(y) - bm + 11, '#f04e38', true); } };
      gate(cx(110), 110, 0.3); gate(cx(116), 116, 0.44); gate(cx(125), 125, 0.66); 
      // 路邊的雪松和蹲著的石狐
      for (const [x, y, h] of [[84, 128, 58], [104, 126, 40], [236, 127, 48], [256, 129, 62], [52, 132, 70], [288, 133, 74]]) { P.shadow(g, x + 4, y, h * 0.2, 2.4, 0.5, '#4a62a0'); P.snowPine(g, x, y, h, { seed: x, dim: [FOG, 0.12], load: 0.62 }); }
      gate(cx(140), 140, 1);
      for (const [x, y, d] of [[112, 146, 1], [226, 146, -1]]) stoneFox(g, x, y, d, { c: '#8ea4c8', snow: true, bib: '#c83428' });
      for (const [x, y, h] of [[8, 142, 104], [314, 144, 112], [30, 138, 66]]) { P.shadow(g, x + 6, y, h * 0.2, 3, 0.5, '#4a62a0'); P.snowPine(g, x, y, h, { seed: x + 3, load: 0.6 }); }
      for (const [x, y, w, h, s] of [[70, 142, 20, 9, 4], [266, 146, 22, 11, 6], [280, 149, 11, 6, 7], [44, 146, 12, 6, 2]]) P.snowRock(g, x, y, w, h, s);
      // 狐狸：路上回頭看的、樹後面探頭的；雪地上到處是牠們的腳印
      P.pawPrints(g, [[150, 180, 176, 160, 178, 128, 17], [178, 180, 196, 164, 188, 132, 15], [60, 180, 110, 168, 158, 152, 17], [300, 180, 240, 172, 206, 154, 18], [20, 152, 60, 162, 96, 150, 13], [312, 156, 276, 166, 236, 152, 14], [224, 180, 208, 166, 202, 150, 10]]);
      P.shadow(g, 176, 131, 7, 1.6, 0.6, '#4a62a0'); P.whiteFox(g, 'sit', 172, 131); P.shadow(g, 141, 128, 8, 1.8, 0.6, '#4a62a0'); P.whiteFox(g, 'walk', 135, 128); P.shadow(g, 251, 152, 9, 2, 0.5, '#4a62a0'); P.whiteFox(g, 'big', 244, 152, { flip: true }); P.whiteFox(g, 'sit', 92, 132);
      const L = []; for (const [x, y, l] of [[42, 104, 1], [98, 92, 0], [118, 110, 1], [214, 112, 1], [246, 92, 0], [290, 112, 1], [66, 122, 0], [132, 80, 0]]) { P.ditherGlow(g, x, y, 11, '#98e0ff', 0.44); P.fire(g, x, y + 3, 5, 8, ['#2c64c8', '#54b0f4', '#a8e8ff', '#ffffff']); if (l) L.push({ x, y, c: '#a8e4ff', r: 10 }); }   // 飄著的狐火
      return { L, fx: ['sparkles', 'fog'] };
    },

    // 狐仙古林(深層)・玄霜雪庭：雪林盡頭的一片空地，積著厚雪的狐仙祠，地上一個腳印也沒有；玄霜木后倒下以後（After201），碎掉的冰樹散在雪地上
    f7(g, R) {
      P.ditherGrad(g, 0, 128, ['#081028', '#142248', '#243c6c', '#3c5c8e']);
      P.milkyWay(g, R, 10, 88, 310, 14, 24, '#68b4e8', '#e8f8ff');
      P.stars(g, R, 90, 96, '#d8eeff', '#ffffff');
      P.moon(g, 74, 30, 12, '#f4faff', '#a8dcff', '#1c3460');
      P.peaks(g, R, 126, 46, '#3c5a88', { lit: '#7c9cc8', dark: '#22365e', snow: '#e8f2fc', mist: '#a8cce8', mistH: 16, mistA: 0.46, count: 5 });
      // 圍著空地的雪林：遠的淡在霧裡，兩邊的近一點
      const SN = ['#5f79a8', '#7f9ac6', '#a3bbdd', '#c8d9ef', '#f0f6fe'], FOG = '#5f80b2';
      for (let i = 0; i < 38; i++) P.snowPine(g, Math.round(i * 8.7 + P.hash(i, 1, 14) * 5), 128, 15 + P.hash(i, 2, 14) * 12, { seed: i + 5, dim: [FOG, 0.54], load: 0.52 });
      P.haze(g, 100, 130, '#a4c2e8', 0.42, { seed: 6 });
      for (const [x, h] of [[-4, 58], [12, 44], [28, 52], [46, 36], [60, 42], [76, 30], [90, 24], [226, 24], [238, 32], [252, 30], [300, 34], [316, 46]]) P.snowPine(g, x, 130, h, { seed: x + 9, dim: [FOG, 0.18], load: 0.62 });
      const edge = (x) => 128 + (P.vnoise(x * 0.07, 2, 8) - 0.5) * 5;
      P.snowfield(g, 124, 180, ['#7088b8', '#8ca5cf', '#a9c0e1', '#c4d6ee', '#e2ecfa'], { seed: 11, hz: 34, inside: (x, y) => y >= edge(x) }); for (let x = 0; x < 320; x++) { const y = Math.ceil(edge(x)); px1(g, x, y, '#f4f9ff'); if (P.hash(x, 1, 5) > 0.4) px1(g, x, y - 1, '#8fabd4'); }
      // 覆雪狐仙祠：三級石階、青瓦積雪的小殿，門裡一團狐火，兩旁蹲著白狐石像
      const stone = '#8296b6';
      for (const [w, y, h] of [[104, 138, 6], [88, 133, 5], [74, 129, 4]]) { P.bricks(g, 160 - w / 2, y, 160 + w / 2, y + h, stone, { bw: 13, bh: 6, seed: w }); g.fillStyle = '#f4faff'; for (let i = 0; i < w; i++) g.fillRect(160 - w / 2 + i, y, 1, 1 + (P.hash(i >> 1, w, 2) > 0.6 ? 1 : 0)); }
      g.fillStyle = '#22304c'; g.fillRect(134, 98, 52, 31); P.ditherGlow(g, 160, 116, 26, '#8cdcff', 0.7);
      for (const x of [131, 145, 171, 185]) P.column(g, x, 96, 130, 4, '#a84034', { stone, gold: '#d8c490' });
      P.dougong(g, 130, 190, 95, '#33607c');
      P.roof(g, 160, 96, 88, 20, { c: '#51759e', gold: '#d8e8f8', ridge: 40, lift: 7 });
      for (let dx = -43; dx <= 43; dx++) { const s = Math.abs(dx) / 44, t = Math.max(0, (Math.abs(dx) - 20) / 24), top = Math.round(94 - 18 * Math.pow(1 - t, 1.75) - 7 * Math.pow(s, 5)), n = 5 + Math.round(P.vnoise(dx * 0.3, 1, 4) * 7 - s * 4); g.fillStyle = '#f4faff'; g.fillRect(160 + dx, top - 1, 1, Math.max(2, n)); g.fillStyle = '#b8d0ea'; g.fillRect(160 + dx, top - 1 + Math.max(2, n), 1, 1); if (dx % 5 === 0) { g.fillStyle = '#d8f0ff'; g.fillRect(160 + dx, Math.round(97 - 7 * Math.pow(s, 5)), 1, 2 + (Math.abs(dx * 7) % 4)); } }   // 屋上的雪、簷下的冰稜
      P.fire(g, 160, 126, 13, 20, ['#2c64c8', '#54b0f4', '#a8e8ff', '#ffffff']);
      stoneFox(g, 107, 149, 1, { c: '#8ea4c8', snow: true, bib: '#c83428' }); stoneFox(g, 213, 149, -1, { c: '#8ea4c8', snow: true, bib: '#c83428' });
      // 右側覆霜古靈樹，枝上掛著暖紅的狐燈
      const tx = 276, ty = 146, bark = '#5c4e58', ice = ['#4a6c96', '#7298c4', '#a4c6e4', '#dcecfa', '#ffffff'];
      P.foliage(g, [[tx - 22, ty - 88, 24, 13], [tx + 12, ty - 96, 28, 14], [tx + 34, ty - 80, 20, 12]], ['#38547e', '#4a6c96', '#5e84b0', '#7298c4', '#94b8da'], 4);
      P.deadwood(g, tx, ty + 6, 96, ['#1c1826', '#342c3c', '#524654', '#74646c', '#9c8a8c'], { seed: 9, w: 15, lx: -1, first: 0, roots: 6, snow: SN, limbs: [[[[tx, ty], [tx - 4, ty - 18], [tx + 5, ty - 38], [tx, ty - 58], [tx + 5, ty - 88]], 15, 6], [[[tx + 1, ty - 46], [tx - 18, ty - 62], [tx - 40, ty - 76]], 7, 3], [[[tx + 3, ty - 50], [tx + 22, ty - 62], [tx + 38, ty - 78]], 7, 3]] });
      P.foliage(g, [[tx - 30, ty - 78, 21, 10], [tx + 4, ty - 86, 24, 11], [tx + 30, ty - 72, 17, 9], [tx - 10, ty - 70, 15, 7]], ice, 5);
      const L = [{ x: 160, y: 112, c: '#a8e4ff', r: 22 }];
      for (const [lx, ly] of [[tx - 38, ty - 58], [tx - 17, ty - 50], [tx + 12, ty - 52], [tx + 33, ty - 52]]) { g.fillStyle = '#c83428'; g.fillRect(lx, ly - 14, 1, 10); P.lantern(g, lx, ly + 2, '#f04e38', true); L.push({ x: lx, y: ly + 2, c: '#ffb868', r: 10 }); }
      for (const [x, y, w, h, s] of [[30, 151, 26, 12, 4], [46, 153, 12, 6, 7], [304, 162, 24, 11, 6], [246, 149, 14, 7, 2]]) P.snowRock(g, x, y, w, h, s);
      if (After201.on('f7')) for (const [x, y, h] of [[196, 160, 9], [300, 153, 8], [248, 167, 12]]) {   // 剩下的樹根和一地碎冰
        for (let i = 0; i < 26; i++) { const a = P.hash(i, x, 71) * Math.PI * 2, d = 5 + Math.sqrt(P.hash(i, x, 72)) * 26, X = Math.round(x + Math.cos(a) * d), Y = Math.round(y + Math.sin(a) * d * 0.3), w = 1 + Math.floor(P.hash(i, x, 73) * 3.4); g.fillStyle = '#4c74ac'; g.fillRect(X, Y + 1, w + 1, 1); g.fillStyle = P.hash(i, x, 74) > 0.4 ? '#a8dcff' : '#d8f4ff'; g.fillRect(X, Y - (w > 2 ? 1 : 0), w, w > 2 ? 2 : 1); if (w > 1) px1(g, X, Y - (w > 2 ? 1 : 0), '#ffffff'); }
        P.crystalCluster(g, x, y, h, '#8cd0ff');
      }
      for (const [fx, fy] of [[42, 92], [86, 78], [118, 70], [208, 70], [228, 104]]) { P.ditherGlow(g, fx, fy, 9, '#98e0ff', 0.4); P.fire(g, fx, fy + 3, 5, 7, ['#3c8cf0', '#8cd4ff', '#ffffff']); }
      return { L, fx: ['sparkles', 'fog'] };
    },

    // 摘星台・天河邊：渾天儀懸在天河上，流星一顆一顆往下掉；白玉岸斷了一截，碎石和半截望柱留在缺口旁邊
    //  台面、欄杆、渾天儀跟 x3 同一套；渾天儀會轉的那幾圈由 art-08 的 LIVE.x4 每格重畫
    x4(g, R) {
      P.ditherGrad(g, 0, 180, ['#050412', '#0d0a2a', '#1b144a', '#2b1f66', '#1a1244']);
      P.stars(g, R, 150, 150, '#dce4ff', '#ffe8a8');
      P.galaxy(g, [-10, 128, 330, 14], 34, 150, { seed: 33, pal: ['#1b1a58', '#28287a', '#383c98', '#5058b4', '#7678ca', '#a4a0e0', '#dcd2f6'], star: 1.3 });
      for (const [mx, my, len] of [[68, 14, 34], [238, 18, 36], [286, 36, 26]]) { for (let k = 0; k < len; k++) { const t = k / len; g.fillStyle = t < 0.15 ? '#ffffff' : t < 0.45 ? '#ffe698' : '#7888d8'; g.fillRect(Math.round(mx - k * 0.72), Math.round(my + k * 0.92), t < 0.2 ? 2 : 1, 1); } g.fillStyle = '#ffffff'; g.fillRect(mx, my, 2, 2); }
      const pal = ['#120e2c', '#201a48', '#343066', '#4e4a88', '#7674b0', '#bcbce8'];
      P.cloudSea(g, R, 138, 20, '#a9a4dc', '#6d68ac', '#363070');
      for (const [a, b, y, d, s] of [[256, 292, 114, 24, 3], [290, 316, 92, 18, 4], [4, 32, 102, 20, 5], [240, 254, 104, 12, 6]]) P.isle(g, a, b, y, d, pal, { seed: s, th: 5, cw: 7, ch: 9 });
      P.tierPine(g, 274, 112, 24, '#345a72');
      P.cloudSea(g, R, 150, 16, '#8a86c6', '#565098', '#2a2462');
      // 岸：外緣一道白玉收邊，裡面鋪青石，石縫裡嵌著星官
      const gap = (x) => x > 205 && x < 258, edge = (x) => 138 + (gap(x) ? Math.max(0, 1 - Math.pow(Math.abs(x - 231.5) / 27, 4)) * 8 + (P.vnoise(x * 0.24, 1, 5) - 0.5) * 9 : 0);
      P.slabs(g, 137, '#605d9a', { hz: 88, y1: 180, rowH: 15, tileW: 54, seed: 7, inside: (x, y) => y >= edge(x) + (gap(x) ? 0 : 6) });
      P.starBank(g, edge, gap);
      P.balus(g, 0, 141, 206, 141, '#bcb7da', { gap: 22, h: 15, seed: 4 }); P.balus(g, 258, 141, 319, 141, '#bcb7da', { gap: 21, h: 15, seed: 9 });
      for (const [x, y, w, h] of [[212, 152, 12, 7], [226, 157, 7, 4], [246, 155, 9, 6], [255, 149, 7, 5]]) P.boulder(g, x, y, w, h, '#b0abd0', { flat: true, top: 0.2 });
      P.lampStar(g, 48, 144, '#c2bde0'); P.lampStar(g, 196, 144, '#c2bde0');
      P.ditherGlow(g, 160, 80, 50, '#a0c0ff', 0.3); P.ditherGlow(g, 160, 80, 26, '#fff2b0', 0.4);
      P.armilSet(g, 'x4', 160, 80, 38);
      return { L: [{ x: 160, y: 80, c: '#e0d8ff', r: 30 }, { x: 48, y: 126, c: '#a0c8ff', r: 10 }, { x: 196, y: 126, c: '#a0c8ff', r: 10 }], fx: ['sparkles', 'lights'] };
    },

    // 虎牢古關・古關殘道：血月關山、精細殘破磚石城堞、破舊旌旗、拒馬長槍與枯骨
    // ss 3 是冬天：關前的積雪深到膝蓋，只有進出城門的那條路踩開了，兩邊看得到雪的切面
    h1(g, R, ss) {
      const sn = ss === 3, wall = sn ? 0.34 : 0;
      P.ditherGrad(g, 0, 124, ['#160508', '#340e12', '#5e1e1a', '#983e28']);
      P.moon(g, 244, 32, 13, '#f67c56', '#ff9468', '#421614');
      P.cloud(g, 34, 26, 84, 16, '#8c3c2c', '#5e221c', '#341010'); P.cloud(g, 254, 52, 60, 11, '#7a3026', '#4c1a16', '#2a0e0e');
      const ys = P.peaks(g, R, 122, 50, '#38181a', { lit: '#6c3028', dark: '#1a090b', mist: '#9a442e', mistH: 16, mistA: 0.4, count: 5 }); if (sn) peakSnow(g, ys, 122, 244, ['#381e30', '#4c2c3c', '#694048', '#8a5c60'], 4);
      const c = '#5a3e34';
      // 關牆：夯土外面包磚，磚掉了好幾片；牆頭塌得高高低低，垛口缺了幾個
      for (const [x0, x1, s] of [[0, 97, 3], [223, 320, 5]]) {
        const top = (x) => 82 + Math.max(0, P.vnoise(x * 0.06, 2, s) - 0.5) * 46 + Math.floor(P.vnoise(x * 0.16, 1, s) * 3) * 2;
        snowed(g, sn, (q) => {
          merlons(q, x0 + 3, x1, top, { seed: s, skip: 0.34, tone: -0.02, snow: wall });
          rammed(q, x0, 80, x1, 127, { seed: s, wear: 0.42, snow: wall, inside: (x, y) => y > top(x), tone: (x, y) => (y - top(x) < 1.6 ? 0.34 : -0.01 - (y - 84) * 0.004) });
        }, { d: 3, seed: s, gap: 0.1 });
      }
      // 中間的關門：門樓塌了半邊，窗扇破的破、歪的歪
      snowed(g, sn, (q) => rammed(q, 96, 77, 224, 127, { seed: 4, wear: 0.3, snow: wall, tone: (x, y) => (y < 79 ? 0.42 : y < 81 ? -0.24 : x < 98 ? 0.2 : x > 221 ? -0.24 : 0.04 - (y - 80) * 0.004) }), { d: 3, gap: 0.05 });
      g.fillStyle = '#1a0b0c'; g.fillRect(114, 54, 92, 24);
      for (const [x, w, k] of [[117, 15, 1], [138, 15, 0], [160, 15, 2], [182, 17, 1]]) for (let y = 55; y < 77; y++) for (let i = 0; i < w; i++) { const m = i % 5, gap = P.vnoise((x + i) * 0.24, y * 0.24, x) > (k === 0 ? 0.5 : 0.68), rail = y === 55 || y === 66 || y > 74, bar = m === 0 || i === w - 1 || (y < 66 && (y - 55) % 4 === 0); if (!gap && (rail || bar)) px1(g, x + i, y, P.pick(['#241010', '#3c1a16', '#5a2a20', '#7a3e2c'], 0.5 + (m === 0 ? 0.14 : 0) - (y - 55) * 0.012, x + i, y)); else if (y > 66 && !gap) px1(g, x + i, y, P.pick(['#1e0e0e', '#321614', '#48201a'], 0.4 + (P.vnoise((x + i) * 0.4, y * 0.3, 7) - 0.5) * 0.6, x + i, y)); }
      for (const x of [112, 132, 154, 176, 200]) P.column(g, x, 52, 79, 5, '#7e2c22', { stone: '#6a5048', gold: '#a87a38' }); P.dougong(g, 110, 210, 51, '#40504c');
      P.roof(g, 160, 53, 124, 19, { c: '#3c3438', gold: '#a87a3c', ridge: 64, lift: 7 }); if (sn) h1TowerSnow(g);
      const sky = ['#160508', '#340e12', '#5e1e1a', '#983e28'];   // 塌掉的那一角：把夜空補回去
      for (let y = 28; y < 60; y++) for (let x = 188; x < 231; x++) if (x > 204 - (y - 34) * 0.3 + (P.hash(x >> 1, y >> 1, 3) - 0.5) * 12) { const t = y / 124 * 3, i = Math.floor(t), W = P.wet && P.wet.im, j = (y * 320 + x) * 4; g.fillStyle = W ? P.rgb(W[j], W[j + 1], W[j + 2]) : (t - i) * 16 > BAYER4[y & 3][x & 3] ? sky[i + 1] : sky[i]; g.fillRect(x, y, 1, 1); }
      for (const [x, y, x1, y1] of [[196, 53, 214, 60], [190, 46, 208, 50], [202, 56, 206, 78]]) { BGX.line(g, x, y, x1, y1, '#3a2018', 2); if (sn && y1 < 70) BGX.line(g, x, y - 1, x1, y1 - 1, RSNOW[4], 1); }
      P.gateArch(g, 160, 126, 34, 38, c, { fill: '#1a0808', gate: '#4a2018', open: 0.55 }); if (sn) archSnow(g, 160, 126, 34, 38, { seed: 14, len: 9 });
      // 城門口的黃土地：車輪和馬蹄踩出來的一條路，兩邊乾得裂開
      P.shadow(g, 160, 127, 70, 3, 0.6); P.dryEarth(g, 124, { seed: 3, hz: 76, inside: (x, y) => y > 125 + (P.vnoise(x * 0.12, 1, 5) - 0.5) * 3, rut: (x, y) => 1.4 - Math.abs(x + 0.5 - 160 - Math.sin(y * 0.07) * 5) / (13 + (y - 124) * 1.1), tone: (x, y) => -0.05 - Math.max(0, 134 - y) * 0.012 });
      P.litter(g, 130, 180, 96, { pal: ['#24140e', '#43291a', '#664428', '#8a6238', '#b08a56'], spal: EARTH, seed: 4, hz: 84, stone: 0.62 }); P.tufts(g, [[28, 136, 6, 5], [104, 135, 6, 5], [222, 136, 7, 5], [302, 138, 7, 6], [312, 160, 9, 8], [190, 178, 8, 6]], ['#24140e', '#43291a', '#664428', '#8a6238', '#b08a56'], 6);
      if (sn) h1GroundSnow(g);
      snowed(g, sn, (q) => {
      P.crag(q, { x0: 60, x1: 116, y0: 112, y1: 132, pal: [0, 1, 2, 3, 4, 5].map(i => P.shade(c, -0.5 + i * 0.16)), seed: 2, cw: 7, ch: 6, inside: (x, y) => y >= 131 - 15 * Math.max(0, 1 - Math.abs(x - 84) / 28) + (P.hash(x >> 1, 1, 1) - 0.5) * 4 });   // 崩下來的磚堆
      P.crag(q, { x0: 220, x1: 280, y0: 112, y1: 133, pal: [0, 1, 2, 3, 4, 5].map(i => P.shade(c, -0.5 + i * 0.16)), seed: 7, cw: 7, ch: 6, inside: (x, y) => y >= 132 - 14 * Math.max(0, 1 - Math.abs(x - 252) / 28) + (P.hash(x >> 1, 2, 1) - 0.5) * 4 });
      }, { d: 4, gap: 0.14, seed: 4 });
      snowed(g, sn, (q) => { P.flag(q, 46, 74, 150, 26, 22, '#a02a1c', 1, true); P.flag(q, 118, 92, 146, 18, 16, '#8e2418', 1, true); P.flag(q, 206, 88, 146, 18, 16, '#8e2418', 1, true); P.flag(q, 284, 72, 152, 28, 22, '#a02a1c', 1, true); }, { d: 2, gap: 0.3 });
      snowed(g, sn, (q) => { spikeBar(q, 92, 154); spikeBar(q, 246, 155); P.polearm(q, 172, 158, 30, 9, 1); P.polearm(q, 142, 164, 24, -8, 0); }, { d: 2, gap: 0.24, seed: 5 });
      for (const [x, y, l, k] of [[198, 154, 12, 0.5], [206, 157, 11, 0.7], [128, 150, 10, -0.4], [262, 168, 13, 0.4], [148, 174, 12, 0.6]]) arrowAt(g, x, y, l, k); snowed(g, sn, (q) => { roundShield(q, 214, 160, 8, 3, 0.7); skullAt(q, 184, 171); bone(q, 190, 173, 8, 0.2); bone(q, 268, 174, 7, -0.3); }, { d: 2, gap: 0.1 });
      if (sn) h1Buried(g);
      return { L: [{ x: 244, y: 32, c: '#ff8050', r: 16 }], fx: sn ? ['fogRed'] : ['dust', 'fogRed'] };
    },

    // 虎牢古關・烽火台：夯土包磚的高臺上，一千年前的烽火還在燒，濃煙往右邊拖過去，荒原、關牆都被照成紅的
    // ss 3 是冬天：荒原和關牆都積了雪，朝著烽火的那一面是橘的；鐵鍋旁邊的雪烤化了，水流到臺子邊上又結成一排長冰柱
    h2(g, R, ss) {
      const sn = ss === 3, wall = sn ? 0.34 : 0;
      P.ditherGrad(g, 0, 128, ['#140507', '#300c0e', '#581a14', '#943a1e', '#c4602c']); P.stars(g, R, 24, 46, '#ffd8c0');
      P.ditherGlow(g, 160, 16, 96, '#c8481c', 0.3); const ys = P.peaks(g, R, 122, 44, '#3a1615', { lit: '#74301f', dark: '#1c0a0a', mist: '#b04c28', mistH: 16, mistA: 0.42, count: 5 }); if (sn) peakSnow(g, ys, 122, 160, ['#3c2030', '#5e3440', '#8c5650', '#c08a70'], 7);
      // 長城順著山脊爬過去，遠處也有一座座小烽臺
      const gw = (x) => Math.round(102 + Math.sin(x * 0.03) * 8 + Math.sin(x * 0.071) * 4), near = (x, y) => Math.max(0, 1 - Math.hypot(x - 160, y - 16) / 190) ** 1.5;
      for (let x = 0; x < 320; x++) { const y = gw(x), L = P.vnoise(x * 0.2, 1, 6) - 0.5; for (let j = x % 5 < 3 ? -2 : 0; j < 8; j++) px1(g, x, y + j, P.pick(['#210d0d', '#3a1814', '#58261b', '#7e3c26', '#a85a34'], (j < 1 ? 0.9 : j > 5 ? 0.12 : 0.48 - j * 0.03) + L * 0.4 + near(x, y) * 0.2, x, y + j)); if (sn && L > -0.34) { const j = x % 5 < 3 ? -2 : 0; lit(g, x, y + j - 1, 0.86, near(x, y) * 0.8, RSNOW, RWARM); lit(g, x, y + j, 0.56, near(x, y) * 0.8, RSNOW, RWARM); } }
      for (const x of [22, 78, 262, 302]) { const y = gw(x); snowed(g, sn, (q) => P.sculpt(q, x, y + 6, 1, [['p', [[-6, 0], [-5, -16], [5, -16], [6, 0]], 0, 1, 1], ['b', -6.6, -19, 6.6, -15.6, 1.4, 0.8], ['b', -6.4, -21, -3, -19, 1.4, 0.6], ['b', -1.6, -21, 1.6, -19, 1.4, 0.6], ['b', 3, -21, 6.4, -19, 1.4, 0.6]], ['#210d0d', '#3a1814', '#58261b', '#7e3c26', '#a85a34', '#d08048'], { seed: x }), { d: 2, gap: 0, fire: near }); if (x !== 78) { P.fire(g, x, y - 14, 5, 7); P.ditherGlow(g, x, y - 17, 10, '#ff8830', 0.42); } }
      billow(g, [[322, 2, 24], [298, -3, 21], [312, 16, 14], [276, 6, 18], [288, 19, 10], [254, -1, 17], [262, 14, 11], [236, 7, 14], [218, 0, 13], [224, 14, 8], [203, 8, 11], [190, 1, 10], [192, 13, 6], [179, 8, 8], [170, 1, 8]], { seed: 5, thin: (x) => Math.max(0, (x - 250) / 220) });
      P.haze(g, 108, 134, '#c86434', 0.4, { seed: 4 });
      // 高臺：越往下越寬，磚掉了的地方露出夯土；中間挑出一圈木樓
      const c = '#6e4a36', hw = (y) => 31 + (y - 34) * 0.17, glow = (x, y) => Math.max(0, 1 - (y - 30) / 26) * 0.85 + Math.max(0, 1 - Math.abs(y - 82) / 10) * 0.16;
      rammed(g, 96, 34, 224, 146, { seed: 9, wear: 0.46, snow: wall, inside: (x, y) => Math.abs(x + 0.5 - 160) < hw(y) + (P.hash(y >> 1, x > 160 ? 1 : 2, 6) > 0.86 ? 1 : 0), fire: glow, tone: (x, y) => { const u = (x + 0.5 - 160) / hw(y); return 0.1 - Math.pow(Math.max(0, u + 0.35), 1.5) * 0.25 + Math.max(0, u - 0.72) * 0.5 - (u < -0.94 ? -0.16 : 0) - (Math.abs(y - 112) < 1 ? 0.3 : Math.abs(y - 114) < 1 ? -0.16 : 0) - (y > 84 && y < 90 ? (90 - y) * 0.05 : 0); } });
      for (const y of [46, 90]) P.gateArch(g, 160, y + 14, 10, 15, c, { fill: y === 46 ? '#e87424' : '#180c0a' }); for (let y = 47; y < 60; y++) for (let x = 156; x < 164; x++) { const k = 1 - Math.hypot((x + 0.5 - 160) / 4.6, (y - 58) / 12); if (k > 0) px1(g, x, y, P.pick(['#c8581c', '#f08a2c', '#ffb850', '#ffe08c'], Math.min(0.99, k * 1.2), x, y)); } g.fillStyle = '#4a2014'; g.fillRect(159, 45, 1, 15); g.fillRect(155, 53, 10, 1); P.gateArch(g, 160, 145, 20, 27, c, { fill: '#140808', gate: '#5a281c', open: 0 });
      for (const [x, y] of [[138, 52], [182, 52], [134, 99], [186, 99]]) { g.fillStyle = '#140808'; g.fillRect(x - 1, y, 3, 7); g.fillStyle = P.shade(c, 0.36); g.fillRect(x - 2, y - 1, 5, 1); g.fillRect(x - 2, y, 1, 7); }
      P.dougong(g, 122, 199, 74, '#40504c'); P.roof(g, 160, 76, 104, 11, { c: '#443638', gold: '#a87a3c', ridge: 76, lift: 5, pearl: false }); if (sn) h2TowerSnow(g);
      g.fillStyle = '#2c1810'; g.fillRect(118, 34, 84, 4); for (let x = 118; x < 202; x++) px1(g, x, 34, x % 9 < 1 ? '#3c2012' : '#c47c3c'); for (let x = 120; x < 200; x += 8) BGX.line(g, x + 2, 37, x + (x < 160 ? 8 : -4), 45, '#4a2a1a', 2);
      snowed(g, sn, (q) => P.fortWall(q, 118, 202, 27, 35, P.shade(c, 0.05), { seed: 2 }), { d: 3, gap: 0, dry: (x) => 1.5 - Math.abs(x - 160) / 26, fire: (x) => 1.1 - Math.abs(x - 160) / 60 }); if (sn) icicles(g, 120, 201, () => 38, { seed: 4, gap: 4, len: 10, skip: 0.12, fire: (x) => 1.05 - Math.abs(x - 160) / 60 }); for (let x = 118; x < 202; x++) { const w = 1 - Math.abs(x - 160) / 44; if (w > 0 && x > 137 && x < 183) { px1(g, x, 27, P.mix('#a87850', '#ffd080', w)); if (w * 1.1 > bay(x, 28)) px1(g, x, 28, '#e09850'); } }
      // 鐵鍋裡的大火
      P.ditherGlow(g, 160, 14, 50, '#ff8830', 0.52); P.ditherGlow(g, 160, 14, 24, '#ffe070', 0.56);
      P.fire(g, 160, 21, 34, 23); for (const [x0, y0, x1, y1] of [[143, 21, 158, 15], [177, 21, 163, 14], [150, 22, 170, 17], [168, 22, 148, 18]]) { BGX.line(g, x0, y0, x1, y1, '#3a150c', 3); BGX.line(g, x0, y0 - 1, x1, y1 - 1, '#c8581c', 1); }
      P.sculpt(g, 160, 28, 1, [['p', [[-20, -7], [20, -7], [14, 0], [-14, 0]], 0, 3, 1], ['b', -22, -8.6, 22, -6, 2, 1, { add: 0.24 }], ['b', -17, -3, -13, 0, 3, 1], ['b', 13, -3, 17, 0, 3, 1]], ['#120a0b', '#221516', '#3a2624', '#5a3a30', '#96603a', '#f0b060'], { seed: 3 });
      // 台下的關牆：缺了幾個口
      P.shadow(g, 176, 147, 62, 4, 0.7); const wt = (s) => (x) => 116 + Math.max(0, P.vnoise(x * 0.05, 3, s) - 0.58) * 46 + (P.vnoise(x * 0.2, 1, s) - 0.5) * 2; for (const [x0, x1, s] of [[0, 116, 11], [204, 320, 12]]) { const top = wt(s); snowed(g, sn, (q) => { for (let x = x0 + 4; x < x1 - 9; x += 15) if (top(x + 5) < 118 && P.hash(x, 1, s) > 0.2) rammed(q, x, Math.round(top(x + 5)) - 9, x + 10, 118, { seed: x, bw: 10, bh: 5, wear: 0.1, snow: wall, tone: (a, b) => (b < top(x + 5) - 8 ? 0.4 : a > x + 8 ? -0.16 : 0) }); rammed(q, x0, 112, x1, 146, { seed: s, wear: 0.42, snow: wall, inside: (x, y) => y > top(x), tone: (x, y) => (y - top(x) < 1.6 ? 0.34 : 0.06 - (y - 116) * 0.006), fire: (x, y) => near(x, y) * 0.24 }); }, { d: 3, gap: 0.08, seed: s, fire: (x, y) => near(x, y) * 1.1 }); }
      for (const [x, w, h, s] of [[70, 34, 10, 4], [252, 30, 9, 8], [102, 16, 6, 5]]) if (!sn) P.crag(g, { x0: x - w, x1: x + w, y0: 130, y1: 149, pal: EARTH.map((v) => P.shade(v, 0.04)), seed: s, cw: 7, ch: 6, rim: 0.7, inside: (a, b) => b >= 147 - h * Math.max(0, 1 - Math.abs(a - x) / w * 1.4) + (P.hash(a >> 1, s, 1) - 0.5) * 3 });
      // 荒原：門口出來一條車轍路，越靠近台子越亮
      P.dryEarth(g, 142, { seed: 6, hz: 92, inside: (x, y) => y > 143 + (P.vnoise(x * 0.12, 1, 5) - 0.5) * 4, rut: (x, y) => 1.4 - Math.abs(x + 0.5 - 160 - (y - 144) * 0.5) / (13 + (y - 144) * 0.9), tone: (x, y) => near(x, y) * 0.24 - 0.04, fire: (x, y) => Math.max(0, 1 - Math.hypot(x - 160, (y - 146) * 2.4) / 190) ** 1.2 * 0.62 });
      P.litter(g, 146, 180, 90, { pal: ['#2a1810', '#4a2e1a', '#6e4a28', '#93683a', '#b88c54'], spal: EARTH, seed: 9, hz: 92, stone: 0.6 }); P.tufts(g, [[34, 150, 8, 6], [90, 151, 7, 6], [214, 150, 7, 5], [288, 152, 9, 7], [314, 164, 9, 8], [4, 168, 9, 8], [188, 178, 9, 7], [140, 179, 8, 6]], ['#2a1810', '#4a2e1a', '#6e4a28', '#93683a', '#c09458'], 4); if (sn) h2GroundSnow(g);
      // 打過仗的樣子：旗、柴堆、破盾、箭
      snowed(g, sn, (q) => { P.flag(q, 100, 80, 146, 22, 18, '#a82c1c', -1, true); P.flag(q, 218, 80, 146, 22, 18, '#a82c1c', 1, true); }, { d: 2, gap: 0.3, fire: near });
      for (const [x, y] of [[54, 150], [64, 150], [59, 145], [272, 151], [282, 151], [277, 146]]) snowed(g, sn, (q) => P.sculpt(q, x, y, 1, [['c', -4, -2.4, 2.6, 4, -2.4, 2.6, 0], ['e', 5.4, -2.6, 1.8, 2.6, 2, 1.4, { add: 0.2 }]], ['#1e0f0a', '#3c2014', '#5e3820', '#855430', '#ae7a48', '#d8aa70'], { seed: x }), { d: 2, gap: 0.1, seed: x, fire: h2Fire });
      snowed(g, sn, (q) => { roundShield(q, 147, 159, 8, 5, 0.72); roundShield(q, 296, 160, 9, 8, 0.8); skullAt(q, 178, 168); bone(q, 184, 170, 8, 0.2); }, { d: 2, gap: 0.1, fire: h2Fire });
      for (const [x, y, l, a] of [[24, 152, 11, 0.4], [31, 154, 12, 0.6], [44, 149, 10, 0.3], [132, 152, 11, -0.4], [196, 154, 12, 0.5], [202, 157, 13, 0.7], [242, 149, 10, 0.4], [262, 150, 11, 0.6], [303, 172, 14, 0.5], [148, 153, 11, 0.6], [290, 154, 11, 0.2]]) arrowAt(g, x, y, l, a); snowed(g, sn, (q) => { P.oldSword(q, 190, 159, 25, { a: 0.32, w: 3, rust: 0.45, seed: 8 }); P.polearm(q, 306, 160, 38, 9, 1); }, { d: 2, gap: 0.2, fire: h2Fire }); if (sn) h2Buried(g);
      return { L: [{ x: 160, y: 16, c: '#ff8a34', r: 34, flame: true, fc: '#ffb848' }], fx: ['embers'] };
    },

    // 虎牢古關・甕城（原 OLD -> 全新精繪）：四面高牆透視包圍、鐵閘拱門、垛口木楯、滿地羽箭殘盾
    // ss 3 是冬天：雪從牆頭吹進來堆在三面牆腳，中間踩出一條通到鐵閘的路，兩座火盆旁邊烤化一圈，箭從雪裡露出來
    h2b(g, R, ss) {
      const sn = ss === 3, wall = sn ? 0.34 : 0;
      P.ditherGrad(g, 0, 60, ['#180508', '#380e10', '#6e241a']);
      P.moon(g, 160, 18, 10, '#f47856', '#ff9068', '#3a1210');
      const c = '#5a4036';
      // 兩座火盆照著正面的牆；磚掉了的地方露出夯土
      const heat = (x, y) => Math.max(0, 1 - Math.hypot(Math.min(Math.abs(x - 126), Math.abs(x - 194)), (y - 122) * 0.9) / 44) ** 1.5 * 0.8;
      snowed(g, sn, (q) => { merlons(q, 59, 262, () => 48, { seed: 6, tone: 0.04, snow: wall }); rammed(q, 56, 46, 264, 132, { seed: 6, wear: 0.33, snow: wall, fire: heat, tone: (x, y) => (y < 48 ? 0.42 : y < 50 ? -0.22 : 0.03 - Math.pow(Math.abs(x - 160) / 104, 3) * 0.2 - (y > 126 ? (y - 126) * 0.02 : 0)) }); }, { d: 3, gap: 0.06, seed: 6 });
      // 小門樓壓在城門上面
      g.fillStyle = '#1c0c0c'; g.fillRect(132, 32, 56, 16); for (const x of [130, 146, 170, 186]) P.column(g, x, 30, 49, 4, '#8a2e22', { stone: '#6a5048' }); P.roof(g, 160, 31, 78, 13, { c: '#443a40', ridge: 40, lift: 5, gold: '#c8963c' }); if (sn) h2bGateSnow(g);
      // 城門：券洞裡落下鐵閘
      P.gateArch(g, 160, 132, 46, 58, c, { fill: '#140808' });
      for (let x = 140; x <= 180; x += 6) { const t = 109 - Math.sqrt(Math.max(0, 21 * 21 - Math.pow(x - 160, 2))) - 12; g.fillStyle = '#3c383c'; g.fillRect(x - 1, Math.round(t), 3, Math.round(122 - t)); g.fillStyle = '#8a868c'; g.fillRect(x - 1, Math.round(t), 1, Math.round(122 - t)); g.fillStyle = '#c4c0c4'; g.fillRect(x, 122, 1, 4); }
      for (const y of [88, 99, 110]) { const w = y < 90 ? 18 : 21; g.fillStyle = '#3c383c'; g.fillRect(160 - w, y, w * 2, 3); g.fillStyle = '#8a868c'; g.fillRect(160 - w, y, w * 2, 1); if (sn) for (let x = 160 - w; x < 160 + w; x++) if (P.vnoise(x * 0.3, y, 6) > 0.34) lit(g, x, y - 1, 0.84, heat(x, y), RSNOW, RWARM); }   // 鐵閘的橫條上積了一線雪
      if (sn) { archSnow(g, 160, 132, 46, 58, { seed: 8, len: 10, fire: heat }); for (let x = 143; x < 178; x++) if (P.vnoise(x * 0.2, 1, 4) > 0.3) { px1(g, x, 56, RSNOW[5]); px1(g, x, 57, RSNOW[3]); } }
      P.plaque(g, 160, 60, 30, 11, [['..#.#..', '..#.#.#', '###.##.', '..#.#..', '..#.#..', '###.#.#', '..#.###'], ['###.###', '#.#.#.#', '###.###', '#.#.#.#', '###.###', '#.....#', '#....##']]);
      // 甕城裡踩硬的土地：中間走得多，顏色淺一點
      P.dryEarth(g, 130, { seed: 7, hz: 74, rut: (x, y) => 1.2 - Math.abs(x + 0.5 - 160) / (20 + (y - 130) * 1.3), tone: (x, y) => -0.06 - Math.max(0, 138 - y) * 0.016 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.1, fire: (x, y) => Math.max(0, 1 - Math.hypot(Math.min(Math.abs(x - 126), Math.abs(x - 194)), (y - 140) * 2.2) / 60) ** 1.4 * 0.6 }); P.litter(g, 136, 180, 70, { pal: ['#24140e', '#43291a', '#664428', '#8a6238', '#b08a56'], spal: EARTH, seed: 7, hz: 84, stone: 0.62 }); if (sn) h2bGroundSnow(g);
      // 左右高牆夾過來：消失點在 (160, 104)，牆頂、磚縫、垛口、牆腳都往那一點收，越靠近看的人越高、牆腳越低
      const HZ = 104, HW = 92;
      for (const s of [0, 1]) for (let i = 0; i < 160 - HW; i++) {
        const x = s ? 319 - i : i, sc = (159.5 - i) / HW, z = 230 / sc, bot = HZ + 28 * sc, up = ((z / 9) & 1) ? 0 : 7;
        const top = HZ - (56 + up) * sc; let was = 0;
        for (let y = Math.max(0, Math.round(top)); y < bot; y++) {
          const v = (y - HZ) / sc / 6 + 20, row = Math.floor(v), u = z / 13 + (row & 1) * 0.5, col = Math.floor(u), fx = u - col, fy = v - row, q = P.hash(col, row, 7 + s);
          const n = P.vnoise(z * 0.055, v * 0.42, 31 + s) * 0.7 + P.vnoise(z * 0.17, v * 1.1, 33 + s) * 0.3, mud = n + (P.hash(col, row, 14 + s) - 0.5) * 0.1 > 0.7;
          let k = 0.37 + (q - 0.5) * 0.24 - (sc - 1) * 0.12, p = WALLC;
          if (mud) { p = MUDC; const f = v * 1.5 + P.vnoise(z * 0.06, v, 5); k = 0.34 + (f % 1 < 0.24 ? -0.2 : f % 1 > 0.8 ? 0.12 : 0) + (P.hash(Math.floor(f), 3, s) - 0.5) * 0.24; if (n < 0.725) k -= 0.2; }
          else if (fy < 0.16 || fx < 0.1) k = 0.12; else if (fy < 0.34) k += 0.14; else if (P.hash(col, row, 21 + s) > 0.95) k -= 0.26;
          if (y - top < 1.5) k = 0.8; else if (y < HZ - 55 * sc && y > HZ - 57 * sc) k = 0.66;
          if (bot - y < 5 * sc) k -= 0.12;
          lit(g, x, y, Math.max(0, Math.min(0.99, k + (P.vnoise(z * 0.2, v * 1.2, 3) - 0.5) * 0.26)), Math.max(0, 1 - Math.hypot((s ? x - 236 : 84 - x) * 0.8, y - 124) / 52) ** 1.6 * 0.4, p, WALLHOT);
          if (sn) { if (!mud && was && P.vnoise(z * 0.1, row, 9) > 0.34) { px1(g, x, y, RSNOW[3]); px1(g, x, y - 1, RSNOW[4]); } else if (!mud && fy > 0.16 && fy < 0.34 && P.hash(col, row, 27 + s) < 0.24 && P.vnoise(z * 0.12, row * 3, 8) > 0.42) px1(g, x, y, RSNOW[4]); was = mud ? 1 : 0; }   // 缺口下緣、磚頂卡著的雪
        }
        if (sn) { h2bWallSnow(g, x, sc, z, top, bot, s); continue; }
        g.save(); g.globalAlpha = 0.4; g.fillStyle = '#120a06'; g.fillRect(x, Math.round(bot), 1, Math.round(4 * sc)); g.restore();   // 牆腳的陰影
      }
      if (sn) h2bCorner(g);
      // 牆上的箭孔：同一排弩，越遠越小、越靠近中間越低
      for (const s of [0, 1]) for (const i of [14, 36, 54]) {
        const sc = (159.5 - i) / HW, x = s ? 319 - i : i, y = Math.round(HZ - 24 * sc), h = Math.round(7 * sc), d = s ? -1 : 1, n = Math.round(6 * sc);
        g.fillStyle = '#0a0404'; g.fillRect(x - 1, y - (h >> 1), 3, h);
        g.fillStyle = '#8a6a5a'; g.fillRect(x - 2, y - (h >> 1) - 1, 5, 1);
        for (let k = 0; k <= n; k++) { const Y = y + Math.round(k * 0.3); g.fillStyle = '#c89a62'; g.fillRect(x + d * k, Y, 1, 1); g.fillStyle = '#5a3820'; g.fillRect(x + d * k, Y + 1, 1, 1); g.fillStyle = '#1a0c0a'; g.fillRect(x + d * k, Y + 2, 1, 1); }
        g.fillStyle = '#c8ccd4'; g.fillRect(x + d * (n + 1) - (s ? 1 : 0), y + Math.round(n * 0.3), 2, 1);
        if (sn) { for (let k = 1; k < n; k++) if (P.hash(k, i, 5) > 0.24) px1(g, x + d * k, y + Math.round(k * 0.3) - 1, RSNOW[k & 1 ? 5 : 4]); for (let k = -2; k < 3; k++) px1(g, x + k, y - (h >> 1) - 2, RSNOW[Math.abs(k) < 2 ? 5 : 3]); }   // 弩臂上、箭孔上緣的雪
      }
      for (const [x, s] of [[112, 4], [208, 9]]) { P.shadow(g, x + 4, 96, 9, 3, 0.4); snowed(g, sn, (q) => oldBanner(q, x, 62, 18, 50, s, heat, WALLHOT), { d: 2, gap: 0.16, y1: 66, seed: s }); }   // 城門兩邊掛了很久的長旗
      P.brazier(g, 126, 138); P.brazier(g, 194, 138);
      // 射進來的箭斜斜插了一地，兩面被射穿的盾、一把沒人收的刀
      for (let i = 0; i < 30; i++) { const x = 58 + P.hash(i, 1, 9) * 204, y = 142 + Math.pow(P.hash(i, 2, 9), 0.9) * 34; if (x > 128 && x < 192 && y < 146) continue; arrowAt(g, x, y, 8 + (y - 138) * 0.16 + P.hash(i, 3, 9) * 3, (x < 160 ? 1 : -1) * (0.3 + P.hash(i, 4, 9) * 0.5)); }
      snowed(g, sn, (q) => { roundShield(q, 136, 168, 8, 3, 0.74); roundShield(q, 212, 172, 9, 6, 0.8); P.oldSword(q, 182, 170, 24, { a: -0.32, w: 2.8, kind: 'dao', rust: 0.45, seed: 5 }); skullAt(q, 160, 172); bone(q, 167, 174, 8, 0.2); }, { d: 2, gap: 0.1, fire: h2bFire }); if (sn) h2bBuried(g);
      return { L: [{ x: 126, y: 120, c: '#ff9040', r: 14, flame: true }, { x: 194, y: 120, c: '#ff9040', r: 14, flame: true }], fx: sn ? ['fogRed'] : ['dust', 'fogRed'] };
    },

    // 虎牢古關・白門樓：赤霞雄關重簷飛角樓、磚石城台與鐵釘大門、鎏金匾額、戰旗烈火
    // ss 3 是冬天：兩層瓦頂壓著厚厚的雪，簷下的冰柱被樓裡的燈照成金的；廣場中間踩出一條路，露出底下的石板
    h3(g, R, ss) {
      const sn = ss === 3, wall = sn ? 0.34 : 0;
      P.ditherGrad(g, 0, 122, ['#10060a', '#280e12', '#4c1c1c', '#8a3a28']);
      P.stars(g, R, 32, 48, '#ffdcc8');
      P.moon(g, 40, 26, 11, '#f4e8ce', '#ffcaa0', '#381416');
      P.cloud(g, 252, 24, 66, 13, '#7a3a30', '#4c2020', '#2a1012');
      const ys = P.peaks(g, R, 118, 46, '#34181c', { lit: '#643030', dark: '#18080c', mist: '#8e4032', mistH: 16, mistA: 0.4, count: 5 }); if (sn) peakSnow(g, ys, 118, 40, ['#32223a', '#4c3649', '#6e525e', '#9c7c80'], 9);
      const c = '#64524c', roof = '#3e4450';
      // 關牆和城台：灰一點的磚，只掉了幾塊；城台略略收分，靠火盆的地方被照暖
      const GR = ['#1c1618', '#332a2b', '#4c4040', '#685856', '#867470', '#aa9690'], heat = (x, y) => Math.max(0, 1 - Math.hypot(Math.min(Math.abs(x - 118), Math.abs(x - 202)), (y - 132) * 0.9) / 40) ** 1.5 * 0.7;
      for (const [x0, x1, s] of [[0, 42, 1], [278, 320, 2]]) snowed(g, sn, (q) => { merlons(q, x0 + 3, x1, () => 98, { seed: s, pal: GR, tone: -0.12, snow: wall }); rammed(q, x0, 96, x1, 142, { seed: s, wear: 0.3, pal: GR, snow: wall, tone: (x, y) => (y < 98 ? 0.26 : y < 100 ? -0.3 : -0.12) }); }, { d: 3, gap: 0.05, seed: s });
      snowed(g, sn, (q) => {
      merlons(q, 41, 282, () => 80, { seed: 3, pal: GR, tone: 0.02, snow: wall });
      rammed(q, 28, 78, 292, 142, { seed: 12, bw: 14, wear: 0.24, pal: GR, snow: wall, fire: heat, inside: (x, y) => Math.abs(x + 0.5 - 160) < 120 + (y - 80) * 0.14, tone: (x, y) => { const e = 120 + (y - 80) * 0.14 - Math.abs(x + 0.5 - 160); return (y < 80 ? 0.42 : y < 82 ? -0.24 : 0.05) + (e < 1.6 ? (x < 160 ? 0.18 : -0.24) : 0) - (y > 136 ? (y - 136) * 0.022 : 0) - Math.max(0, x - 200) * 0.001; } });
      }, { d: 3, gap: 0.05, seed: 7 });
      // 兩層城樓
      const story = (y0, y1, w, n) => { g.fillStyle = '#2a100e'; g.fillRect(160 - w / 2, y0, w, y1 - y0); for (let i = 0; i < n; i++) { const a = 160 - w / 2 + (w - 5) * i / (n - 1), b = 160 - w / 2 + (w - 5) * (i + 1) / (n - 1); if (i < n - 1) { g.fillStyle = '#5c2018'; g.fillRect(a + 5, y0 + 5, b - a - 5, y1 - y0 - 5); g.fillStyle = '#ffb858'; g.fillRect(a + 7, y0 + 7, b - a - 9, y1 - y0 - 13); g.fillStyle = '#7a3020'; for (let x = a + 9; x < b - 3; x += 3) g.fillRect(x, y0 + 7, 1, y1 - y0 - 13); g.fillRect(a + 7, y0 + 7 + ((y1 - y0 - 13) >> 1), b - a - 9, 1); } P.column(g, a, y0, y1, 5, '#a83828', { stone: '#8a7a70' }); } P.dougong(g, 160 - w / 2 - 2, 160 + w / 2 + 2, y0 - 1); };
      P.ditherGlow(g, 160, 60, 70, '#ff9848', 0.22);
      story(52, 81, 190, 8); snowed(g, sn, (q) => P.railing(q, 60, 81, 260, 81, '#a83828', { gap: 25, h: 8 }), { d: 2, gap: 0.12, seed: 9, fire: () => 0.42 });
      P.roof(g, 160, 52, 226, 15, { c: roof, ridge: 150, lift: 7, pearl: false }); if (sn) h3RoofSnow(g, 0);
      story(28, 40, 124, 6);
      P.roof(g, 160, 28, 156, 18, { c: roof, ridge: 84, lift: 7 }); if (sn) h3RoofSnow(g, 1);
      Glyph201.plaque(g, 160, 39, '白門', { gap: 2 });
      P.gateArch(g, 160, 142, 48, 52, c, { fill: '#120808', gate: '#7a2218', open: 0.5 }); if (sn) { archSnow(g, 160, 142, 48, 52, { seed: 12, len: 9, fire: heat }); for (let x = 145; x < 176; x++) if (P.vnoise(x * 0.22, 1, 5) > 0.3) { px1(g, x, 38, RSNOW[5]); px1(g, x, 39, RSNOW[3]); } }
      P.ditherGlow(g, 160, 128, 18, '#ff9848', 0.3);
      // 門前的石板廣場：一塊塊大石板往城門收，火盆照到的地方帶一點紅
      { const SL = ['#15121a', '#252027', '#363036', '#4a4246', '#625858', '#82756e'], hz = 74, near = (x, y) => Math.max(0, 1 - Math.hypot(Math.min(Math.abs(x - 118), Math.abs(x - 202)), (y - 149) * 2.4) / 58) ** 1.6 * 0.85 + Math.max(0, 1 - Math.hypot(x - 160, (y - 142) * 2) / 40) * 0.3;
        for (let y = 140; y < 180; y++) { const k = (y - hz) / (180 - hz), z = 150 / k / 23 + 40, iz = Math.floor(z), fz = z - iz; for (let x = 0; x < 320; x++) {
          const u = (x + 0.5 - 160) / k / 46 + 50 + (iz & 1) * 0.5, iu = Math.floor(u), fu = u - iu, e = Math.min(fu, 1 - fu) * 46 * k, f = Math.min(fz, 1 - fz) * 23 * k * k * 0.7, id = P.hash(iu, iz, 3), q = near(x, y);
          let t = 0.36 + (id - 0.5) * 0.34 + (P.vnoise(u * 3, z * 3, 5) - 0.5) * 0.34 + (P.hash(x, y, 4) - 0.5) * 0.05; if (e < 0.6 || f < 0.5) t = 0.04 + P.hash(iu, y, 2) * 0.1; else if (fz > 0.86 && f < 1.6) t += 0.2; else if (fu < 0.5 && e < 1.7) t += 0.12;
          if (id > 0.86 && Math.abs(P.vnoise(u * 2.4, z * 2.4, 9) - 0.5) < 0.03) t -= 0.26;   // 裂掉的石板
          lit(g, x, y, Math.max(0, Math.min(0.99, t - Math.max(0, 146 - y) * 0.014)), q, SL, ['#2a100a', '#4e2012', '#7c3a1c', '#aa5a28', '#d8883c', '#f8c070']);
          if (sn && (e < 1 || f < 0.9) && P.vnoise(u * 1.9, z * 2.3, 8) > 0.36) lit(g, x, y, 0.4 + P.vnoise(u * 5, z * 5, 9) * 0.36, h3Fire(x, y), RSNOW, RWARM); } }   // 石板縫裡卡著的雪
        P.shadow(g, 160, 143, 136, 2, 0.6); }
      P.litter(g, 144, 180, 40, { pal: ['#17120f', '#2c241a', '#473a26', '#665436', '#8a744c'], spal: ['#15121a', '#252027', '#363036', '#4a4246', '#625858', '#82756e'], seed: 6, hz: 86, stone: 0.7 }); if (sn) h3GroundSnow(g);
      snowed(g, sn, (q) => { for (const x of [84, 218]) { P.flag(q, x, 78, 150, 24, 26, '#a82a1c', x < 160 ? -1 : 1); } }, { d: 2, gap: 0.2, seed: 3 });
      P.brazier(g, 118, 148); P.brazier(g, 202, 148);
      // 門前一對石獅：蹲坐著，鬃毛一圈一圈捲起來；靠火盆的那一側被照亮
      const LION = ['....eeccb......', '..ebcbcbcba....', '.ecbacbabcbbd..', '.cbecccccbcad..', 'ebccccccccbbad.', 'cbckkcckkcbabd.', 'ebcckcckccbbad.', 'cbcccnnccbbabd.', 'ebbckkkkcbbbad.', '.cbbwkkwbbabd..', '.ebabbbbbabbd..', '..cbabaababd...', '..eccbccbcbad..', '.ecccrrrrcbbad.', '.ecccbyybcbbad.', '.eccbcbbccbbbd.', '.eccbaddabcbad.', '.eccbadddbcbad.', '.eccbadddbcbbd.', 'eecbbadddbccbad', 'ecccbadddbcccbd', 'ecbcbadddbcbcbd'];
      const LC = { e: '#eebc88', c: '#a59788', b: '#80736b', a: '#5e5350', d: '#372f31', k: '#181012', n: '#544745', w: '#d4c6b2', r: '#a83428', y: '#e8b850' };
      const lion = (q, x, d) => { P.shadow(q, x, 151, 12, 2, 0.7); LION.forEach((row, j) => [...row].forEach((ch, i) => { if (LC[ch]) px1(q, d > 0 ? x - 7 + i : x + 7 - i, 122 + j, LC[ch]); })); for (let j = 0; j < 7; j++) { const w = j === 0 || j > 4 ? 9 : 8; for (let i = -w; i <= w; i++) { const u = i * d / w; px1(q, x + i, 144 + j, j === 0 ? (u < -0.3 ? '#d8a878' : '#96887c') : j === 5 ? (u < -0.3 ? '#ac8468' : '#786a62') : u < -0.88 ? '#c09a7c' : u > 0.8 ? '#342c2e' : (j === 3 && Math.abs(i) < 6 && (i & 3) !== 0) || (j === 2 && Math.abs(i) < 6 && (i & 3) === 1) ? '#443a3a' : u < 0 ? '#76685f' : '#5a4e4c'); } } };
      snowed(g, sn, (q) => { lion(q, 140, 1); lion(q, 180, -1); }, { d: 3, gap: 0.05, seed: 6, fire: (x) => 0.7 - Math.abs(Math.abs(x - 160) - 32) / 40 }); if (sn) h3Buried(g);
      return { L: [{ x: 118, y: 130, c: '#ff9040', r: 14, flame: true }, { x: 202, y: 130, c: '#ff9040', r: 14, flame: true }], fx: ['embers'] };
    },

    // 虎牢古關(深層)・萬骨古陣：塌了的寨牆和望樓前面，一列一列空鎧甲還按千年前的陣勢排著；陣中央石臺上架一面破鼓，地上兩圈血色陣紋
    h4(g, R) {
      const fire = P.pool([[92, 138, 46, 0.95], [228, 138, 46, 0.95]]), near = (x, y) => fire(x, y) * 0.8;
      P.ditherGrad(g, 0, 128, ['#120306', '#2e080c', '#581414', '#943024']); P.stars(g, R, 18, 50, '#ffc8b0');
      P.redMoon(g, 252, 32, 15); P.cloud(g, 44, 24, 92, 17, '#782622', '#4a1414', '#280a0c'); P.cloud(g, 150, 46, 64, 9, '#5c1c1a', '#3a1010', '#24080a');
      P.peaks(g, R, 126, 48, '#30100f', { lit: '#642824', dark: '#160709', mist: '#963226', mistH: 18, mistA: 0.44, count: 5 });
      // 遠處殘存的營寨：塌了的寨牆、望樓
      const FAR = ['#170b0c', '#2c1613', '#47271f', '#64392c', '#84523c', '#aa7250'], top = (s, h) => (x) => h + Math.max(0, P.vnoise(x * 0.055, 3, s) - 0.56) * 60 + (P.vnoise(x * 0.2, 1, s) - 0.5) * 2;
      for (const [x0, x1, s] of [[0, 80, 8], [244, 320, 21]]) { const t = top(s, 103); merlons(g, x0 + 2, x1, t, { seed: s, skip: 0.3, pal: FAR }); rammed(g, x0, 99, x1, 129, { seed: s, bw: 10, bh: 5, wear: 0.44, pal: FAR, mud: ['#200f0b', '#381c12', '#54301c', '#724628', '#926038', '#b48050'], inside: (x, y) => y > t(x), tone: (x, y) => (y - t(x) < 1.5 ? 0.32 : -0.02 - (y - 104) * 0.005) }); }
      P.watchTower(g, 88, 129, 0.86, { seed: 2, fire: near }); P.watchTower(g, 232, 129, 0.86, { seed: 5, broken: true, fire: near });
      // 燒過、流過血的戰場：土是暗紅的
      P.dryEarth(g, 126, { seed: 12, hz: 78, pal: ['#170a0a', '#281311', '#3c1f19', '#542d22', '#70402e', '#92583e'], tone: (x, y) => -0.02 - Math.max(0, 134 - y) * 0.012 + Math.max(0, 1 - Math.abs(Math.hypot((x - 160) / 114, (y - 152) / 21) - 1) * 9) * 0.16, fire: (x, y) => Math.max(0, 1 - Math.hypot(Math.min(Math.abs(x - 92), Math.abs(x - 228)), (y - 154) * 2.2) / 62) ** 1.4 * 0.62 });
      P.litter(g, 132, 180, 84, { pal: ['#1a0c0a', '#33180f', '#523019', '#734a28', '#9a6c42'], spal: ['#170a0a', '#281311', '#3c1f19', '#542d22', '#70402e', '#92583e'], seed: 13, hz: 78, stone: 0.6 });
      // 列著陣勢的空鎧甲：後排暗一點
      P.emptyArmor(g, [[8, 128, 1], [24, 129, 1], [40, 128, 1], [56, 129, 1], [72, 128, 1], [250, 128, -1], [266, 129, -1], [282, 128, -1], [298, 129, -1], [314, 128, -1]], { dim: 0.52, seed: 3 });
      P.emptyArmor(g, [[16, 136, 1], [38, 137, 1], [58, 136, 1], [262, 136, -1], [282, 137, -1], [304, 136, -1]], { dim: 0.16, seed: 4, fire });
      // 地上的古陣：兩圈血色陣紋、八方卦線
      for (const [rx, ry, q] of [[116, 21, '#8a2418'], [112, 20, '#c84428'], [78, 14, '#8a2418']]) P.pxRing(g, 160, 152, rx, ry, 0, q);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.39, x = 160 + Math.cos(a) * 95, y = 152 + Math.sin(a) * 17; for (let k = -1; k < 2; k++) { g.fillStyle = '#e8683c'; if ((i + k) % 3) g.fillRect(Math.round(x - 6), Math.round(y + k * 2), 12, 1); else { g.fillRect(Math.round(x - 6), Math.round(y + k * 2), 5, 1); g.fillRect(Math.round(x + 1), Math.round(y + k * 2), 5, 1); } } }
      P.flag(g, 28, 72, 140, 26, 24, '#8e2016', 1, true); P.flag(g, 66, 80, 138, 20, 20, '#7a1c14', 1, true); P.flag(g, 254, 80, 138, 20, 20, '#7a1c14', -1, true); P.flag(g, 292, 72, 140, 26, 24, '#8e2016', -1, true);
      for (const [x, k] of [[106, 0], [120, 1], [200, 1], [214, 0]]) P.polearm(g, x, 140, 32, x < 160 ? -5 : 5, k);
      // 石臺上的破鼓
      P.drumBase(g, 160, 127, [[39, 10], [48, 10]], { seed: 3, fire }); P.warDrum(g, 160, 98, 26, { yb: 129, fire });
      for (const [x, y, d] of [[176, 160, 1], [262, 158, -1], [146, 176, 1], [298, 172, -1], [204, 174, -1], [18, 174, 1]]) skullAt(g, x, y, d); for (const [x, y, l, k] of [[182, 162, 9, 0.2], [152, 163, 8, -0.4], [268, 161, 8, 0.4], [214, 176, 9, 0.1], [250, 177, 8, -0.3], [130, 175, 8, 0.4], [304, 174, 8, 0.2], [36, 176, 8, -0.2]]) bone(g, x, y, l, k);   // 滿地的骨頭
      for (const [x, y, l, k] of [[118, 158, 11, 0.5], [206, 166, 12, -0.5], [280, 168, 13, -0.4], [190, 178, 12, 0.4]]) arrowAt(g, x, y, l, k); P.oldSword(g, 284, 164, 24, { a: -0.3, w: 2.8, kind: 'dao', rust: 0.6, seed: 9 }); roundShield(g, 258, 174, 8, 5, 0.78);
      P.brazier(g, 92, 152); P.brazier(g, 228, 152);
      return { L: [{ x: 92, y: 134, c: '#ff8038', r: 18, flame: true }, { x: 228, y: 134, c: '#ff8038', r: 18, flame: true }, { x: 252, y: 32, c: '#ff6848', r: 18 }], fx: ['embers', 'fogRed'] };
    },

    // 歸墟海眼・沉船墳場：被漩渦拖進來的船一艘疊著一艘，船身歪的歪、破的破，桅杆東倒西歪插在沙裡，有兩間船艙還亮著燈
    gx1(g, R) {
      const L = [], cl = (v) => P.clamp(v, 0, 0.99), N = P.vnoise, H = P.hash, SAND = '#35706c';
      const FOG = ['#0a2c38', '#0d3540', '#13444e', '#1a525c', '#226069', '#2c7078'], tint = (c, f) => P.rampOf(c).map((q, i) => P.mix(P.mix(q, '#1a5058', 0.16), FOG[i], f));
      // 斜著擺的東西：在自己的座標裡（X 往船頭、Y 往下）一格一格問顏色，轉多少度邊都是乾淨的
      const local = (cx, cy, a, d, x0, y0, x1, y1, fn) => {
        const cs = Math.cos(a), sn = Math.sin(a), px = [], py = []; for (const X of [x0, x1]) for (const Y of [y0, y1]) { px.push(cx + (X * cs - Y * sn) * d); py.push(cy + X * sn + Y * cs); }
        for (let y = Math.max(0, Math.floor(Math.min(...py))); y <= Math.min(179, Math.max(...py)); y++) for (let x = Math.max(0, Math.floor(Math.min(...px))); x <= Math.min(319, Math.max(...px)); x++) {
          const dx = (x + 0.5 - cx) * d, dy = y + 0.5 - cy, X = dx * cs + dy * sn, Y = -dx * sn + dy * cs; if (X < x0 || X > x1 || Y < y0 || Y > y1) continue;
          const c = fn(X, Y, x, y); if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
        }
      };
      // 一根桅杆，連著一面爛掉的硬帆：帆被一根根竹條撐著，布破了洞、邊邊爛成一絲一絲
      const mast = (x, y, h, a, o = {}) => {
        const { f = 0, w = 0, d = 1, seed = 1, r = 1.6 } = o, wd = tint('#7a5c3c', f), ct = tint('#94a898', f), sy = -h * 0.94, sh = h * 0.6;
        if (w) local(x, y, a, d, -w * 0.34, sy, w * 0.7, sy + sh, (X, Y, px, py) => {
          const q = (Y - sy) / sh, p = q * Math.max(3, Math.round(sh / 8)), fp = p - Math.floor(p), e = (X + w * 0.34) / (w * 1.04), wd2 = 0.72 + q * 0.28; if (e > wd2 - H(Math.floor(p * 3), 1, seed) * 0.08) return null;
          if (fp < 0.15 && H(Math.floor(p), 2, seed) > 0.14) return P.pick(wd, 0.62, px, py);
          const hole = N(X * 0.13 + 5, Y * 0.15, seed) + q * 0.1 - Math.min(e, 1 - e) * 0.24; if (hole > 0.56) return hole < 0.59 ? ct[1] : null;
          return P.pick(ct, cl(0.62 - e * 0.3 + (fp < 0.35 ? -0.16 : 0.06) + (N(X * 0.4, Y * 0.12, seed + 2) - 0.5) * 0.34), px, py);
        });
        local(x, y, a, d, -r, -h, r, 2, (X, Y, px, py) => (Y < -h + 3 && H(Math.floor(X * 2), 3, seed) > 0.5 ? null : P.pick(wd, cl(0.56 - X / r * 0.34 + (N(X, Y * 0.12, seed) - 0.5) * 0.36 - (Math.floor(-Y / 13) !== Math.floor((-Y - 1) / 13) ? 0.24 : 0)), px, py)));
        local(x, y, a, d, -w * 0.3 - 3, sy - 2, Math.max(6, w * 0.62), sy, (X, Y, px, py) => P.pick(wd, Y < sy - 1 ? 0.7 : 0.3, px, py));
      };
      // 一艘船：L 船長、H 船深、a 歪幾度、d 船頭朝哪、f 離多遠（0 近 1 遠）；holes 破洞 [船身位置, 高低, 寬, 高]；lit 船尾的艙裡還有燈
      const ship = (o) => {
        const { x, y, L: len, H: dep, a = 0, d = 1, f = 0, seed = 1, holes = [], lit, c = '#74583c' } = o, hf = len / 2, wd = tint(c, f), tl = tint('#4c5c64', f), al = tint('#2f8a70', f), ch = dep * 0.62;
        const top = (u) => -dep * (u > 0 ? 0.5 * Math.pow(u, 2.4) : 0.66 * Math.pow(-u, 2.4)), bot = (u) => dep * (1 - 0.72 * Math.pow(Math.abs(u), 3.4)), ry = -dep * 0.6 - ch, rh = dep * 0.34 + 2, c0 = -0.98 * hf, c1 = -0.46 * hf;
        local(x, y, a, d, -hf - 5, ry - rh - 3, hf + 1, dep + 1, (X, Y, px, py) => {
          const u = X / hf, w = (N(px * 0.07, py * 0.07, seed) - 0.5) * 0.3;
          // 船尾的艙：瓦頂、木板牆、兩扇格子窗
          const ru = (X - (c0 + c1) / 2) / ((c1 - c0) / 2 + 5), eave = ry + Math.pow(Math.abs(ru), 3) * -3; if (Math.abs(ru) < 1 && Y > eave - rh * (1 - Math.pow(Math.abs(ru), 2) * 0.7) && Y < eave + 1) { const t = Math.floor((X + 200) / 1.4) & 1; return Y > eave - 0.6 ? tl[4] : N(X * 0.2, Y * 0.2, seed + 6) > 0.74 ? wd[0] : P.pick(tl, cl(0.62 + (t ? 0.14 : -0.16) - ru * 0.12 + w), px, py); }
          if (X > c0 && X < c1 && Y > ry && Y < top(u)) {
            const wx = (X - c0) / (c1 - c0) * 3, wi = Math.floor(wx), wf = (wx - wi) * (c1 - c0) / 3, wy = Y - ry - ch * 0.22, ww = (c1 - c0) / 3 - 3, wh = ch * 0.5; if (wi !== 1 && wf > 1.5 && wf < 1.5 + ww && wy > 0 && wy < wh) { const bar = Math.floor(wf - 1.5) % 3 === 2 || Math.floor(wy) % 3 === 2; return lit ? (bar ? '#a8622c' : wy > wh * 0.4 ? '#ffe29a' : '#f8b858') : bar ? wd[2] : wd[0]; }
            return P.pick(wd, cl(0.5 + ((X + 200) % 3.2 < 1 ? -0.3 : 0) + w - (Y - ry < 2.5 ? 0.3 : 0) - (X - c0) / (c1 - c0) * 0.14), px, py);
          }
          if (Math.abs(u) > 1) return null; const t0 = top(u), b0 = bot(u);
          // 甲板上的欄杆，斷了幾根
          if (Y < t0) return X > c1 && Y > t0 - 4.4 && ((Y < t0 - 3.2 && H(Math.floor(X / 9), 1, seed) > 0.3) || ((X + 300) % 6 < 1.2 && H(Math.floor((X + 300) / 6), 2, seed) > 0.25)) ? P.pick(wd, 0.7, px, py) : null;
          if (Y > b0) return null; const v = (Y - t0) / (b0 - t0);
          for (const [hu, hv, hw, hh, warm] of holes) { const q = Math.hypot((u - hu) / hw, (v - hv) / hh) + (N(X * 0.34, Y * 0.34, seed + 4) - 0.5) * 0.7; if (q < 1) { const rib = (X + 300) % 6 < 1.7; return q > 0.86 ? wd[4] : rib ? wd[warm ? 3 : 2] : warm && v > hv ? '#c87830' : warm ? '#7a4422' : FOG[0]; } }
          // 船身：一條一條順著船舷彎的木板，接縫、釘子、青苔
          const st = v * 6.4, si = Math.floor(st), sf = st - si; let q = 0.6 - v * 0.34 - u * 0.05 + (N(X * 0.09, si * 3, seed) - 0.5) * 0.4 + (N(X * 0.4, Y * 1.2, seed + 1) - 0.5) * 0.2 + w;
          if (v < 0.07) q = 0.9; else if (sf < 0.2) q -= 0.36; else if (sf < 0.42) q += 0.1; if (si === 1 && sf > 0.3) q += 0.14; if (H(si, Math.floor((X + 300) / 19 + si * 0.37), seed) > 0.4 && ((X + 300) / 19 + si * 0.37) % 1 < 0.055) q -= 0.34;
          const eye = Math.hypot((X - hf * 0.77) / 1, Y - (t0 + (b0 - t0) * 0.36)); if (eye < dep * 0.13) return eye < dep * 0.055 ? wd[0] : tint('#d8d0b8', f)[4];   // 船頭畫的眼睛
          if (N(X * 0.07, Y * 0.12, seed + 7) + v * 0.16 + (H(px, py, seed) - 0.5) * 0.14 > 0.72) return P.pick(al, cl(q * 0.9), px, py);
          return P.pick(wd, cl(q), px, py);
        });
        // 船底和船舷垂下來的海藻
        for (let i = 0; i < (f > 0.5 ? 2 : 5); i++) { const u = -0.8 + H(i, seed, 51) * 1.6, X = u * hf, Y = top(u) + (H(i, seed, 52) > 0.5 ? (bot(u) - top(u)) * 0.55 : 1), wx = x + (X * Math.cos(a) - Y * Math.sin(a)) * d, wy = y + X * Math.sin(a) + Y * Math.cos(a); P.seaHang(g, wx, wy, 6 + H(i, seed, 53) * 8, 6 + H(i, seed, 54) * 9, { c: P.mix('#2f8a72', '#1c5860', f), tip: P.mix('#7ce0b8', '#2c7078', f), seed: seed + i, sway: 1.2 }); }
        if (lit) { const X = (c0 + c1) / 2, Y = ry + ch * 0.5, lx = Math.round(x + (X * Math.cos(a) - Y * Math.sin(a)) * d), ly = Math.round(y + X * Math.sin(a) + Y * Math.cos(a)); P.ditherGlow(g, lx, ly, 24, '#ffb050', 0.34); L.push({ x: lx, y: ly, c: '#ffc060', r: 14 }); }
      };
      // 半埋在沙裡的大鐵錨，比人還高，鏽得發紅，只剩幾塊還看得到鐵；鐵鍊拖在旁邊
      const anchor = (x, y) => {
        const ir = P.rampOf('#5c7074'), rust = P.rampOf('#96543a'), col = (t, u, v, px, py) => P.pick(N(px * 0.2, py * 0.2, 9) > 0.36 ? rust : ir, cl(t + (N(px * 0.3, py * 0.3, 5) - 0.5) * 0.4), px, py);
        P.tube(g, [[x - 19, y - 2], [x - 10, y - 3], [x, y - 8]], () => 2.2, col); P.tube(g, [[x, y - 8], [x + 13, y - 11], [x + 18, y - 19]], (u) => 2.4 - u * 0.6, col);
        P.tube(g, [[x - 17, y - 42], [x, y - 7]], () => 2.2, col); P.tube(g, [[x - 25, y - 32], [x - 4, y - 40]], () => 1.7, (t, u, v, px, py) => P.pick(P.rampOf('#74583c'), cl(t), px, py));
        for (const [tx, ty, s] of [[x + 18, y - 21, 1], [x - 20, y - 4, -1]]) for (let j = 0; j < 7; j++) { g.fillStyle = rust[j < 2 ? 5 : j < 5 ? 3 : 1]; g.fillRect(Math.round(tx - (s > 0 ? 4 : 1) + j * 0.5), ty + j, Math.max(1, 6 - j), 1); }
        P.pxRing(g, x - 19, y - 46, 4, 4, 0, rust[4]); P.pxRing(g, x - 19, y - 46, 3, 3, 0, rust[1]);
        for (let i = 0; i < 11; i++) { const cx = x + 22 + i * 3, cy = Math.round(y - 1 + Math.sin(i * 0.8) * 2.4); const k = i % 4 < 2 ? rust : ir; g.fillStyle = k[1]; g.fillRect(cx, cy + 1, 3, 2); if (i % 2) { g.fillStyle = k[4]; g.fillRect(cx, cy, 3, 1); } else { g.fillStyle = k[5]; g.fillRect(cx, cy - 1, 3, 1); g.fillStyle = k[3]; g.fillRect(cx, cy, 1, 2); g.fillRect(cx + 2, cy, 1, 2); } }
      };
      P.ditherGrad(g, 0, 150, ['#1a6468', '#0f4a54', '#0a3844', '#0d3e4a', '#17565e']);
      P.peaks(g, R, 140, 44, '#0f4350', { lit: '#1d626a', dark: '#0a303c', mist: '#287680', mistH: 20, mistA: 0.4, count: 4 });
      P.seaRays(g, [[18, 16, 0.4, 150], [92, 11, 0.36, 142], [168, 14, 0.3, 146], [232, 9, 0.28, 138], [286, 12, 0.22, 146]], '#9cf0e4', 0.2);
      // 遠處：疊成一座小山的船影
      mast(150, 122, 74, 0.34, { f: 0.72, w: 26, seed: 21 }); mast(206, 124, 62, -0.42, { f: 0.72, w: 20, seed: 22, d: -1 });
      ship({ x: 176, y: 118, L: 118, H: 20, a: -0.1, d: -1, f: 0.7, seed: 11, holes: [[0.1, 0.5, 0.2, 0.4]] }); ship({ x: 142, y: 98, L: 84, H: 16, a: 0.3, d: 1, f: 0.76, seed: 12, holes: [[-0.1, 0.6, 0.22, 0.4]] });
      P.mistBand(g, 104, 140, '#287680', 0.34, 'bell');
      P.seaBed(g, 140, SAND, { hz: 116, seed: 8, net: 0.8, fog: '#1d6068', tone: (x, y) => -(y - 140) / 300 });
      // 右邊：一艘壓在另一艘上面
      mast(286, 128, 104, 0.2, { f: 0.24, w: 34, seed: 31, r: 2 }); mast(226, 132, 88, -0.36, { f: 0.28, w: 26, seed: 32, d: -1, r: 1.8 });
      ship({ x: 258, y: 126, L: 150, H: 27, a: 0.07, d: -1, f: 0.2, seed: 13, holes: [[0.42, 0.52, 0.17, 0.44], [-0.24, 0.6, 0.12, 0.34]], c: '#6e5238' });
      ship({ x: 270, y: 91, L: 104, H: 21, a: -0.24, d: 1, f: 0.3, seed: 14, holes: [[0.2, 0.55, 0.16, 0.42]], lit: true, c: '#7a5c40' });
      // 左邊：船頭栽進沙裡、船尾翹起來
      mast(70, 124, 92, -0.3, { f: 0.14, w: 34, seed: 33, r: 2.1 }); mast(18, 120, 84, 0.16, { f: 0.2, w: 24, seed: 34, d: -1, r: 1.8 });
      ship({ x: 52, y: 122, L: 158, H: 31, a: 0.2, d: 1, f: 0.08, seed: 15, holes: [[0.18, 0.5, 0.16, 0.44], [-0.34, 0.66, 0.1, 0.28, 1]], lit: true, c: '#785a3e' });
      // 沙子蓋住船底：一堆一堆的沙
      for (const [mx, my, w, h, s] of [[128, 146, 34, 9, 1], [62, 149, 74, 5, 2], [8, 150, 30, 8, 3], [204, 147, 30, 6, 4], [262, 149, 70, 5, 5], [316, 150, 24, 9, 6]]) { const sp = P.rampOf(SAND); for (let x = Math.max(0, mx - w); x < Math.min(320, mx + w); x++) { const e = Math.pow(1 - Math.pow((x - mx) / w, 2), 0.7) * h * (0.8 + N(x * 0.12, s, 9) * 0.4); for (let y = Math.round(my - e); y < my + 3; y++) { g.fillStyle = P.pick(sp, cl(0.8 - (y - my + e) / (h + 3) * 0.44 - (x - mx) / w * 0.12 + (N(x * 0.1, y * 0.3, s) - 0.5) * 0.3), x, y); g.fillRect(x, y, 1, 1); } } }
      // 珊瑚和海帶長在船腳邊；兩旁的海帶高，中間和站人的地方只有矮的
      P.seaKelp(g, 5, 152, 62, { c: '#2a7c68', leaf: 9, step: 5, seed: 1, amp: 5 }); P.seaKelp(g, 12, 154, 40, { c: '#338a70', leaf: 8, step: 5, seed: 4, amp: 4 }); P.seaKelp(g, 314, 153, 70, { c: '#2a7c68', leaf: 9, step: 5, seed: 2, amp: 5 }); P.seaKelp(g, 306, 155, 44, { c: '#338a70', leaf: 8, step: 5, seed: 7, amp: 4 });
      P.seaKelp(g, 143, 146, 30, { c: '#246c62', leaf: 7, step: 4, seed: 3, amp: 3 }); P.seaKelp(g, 196, 146, 36, { c: '#246c62', leaf: 7, step: 4, seed: 5, amp: 3 });
      P.seaCoral(g, 'fan', 22, 153, 13, '#c0607c', 3); P.seaCoral(g, 'brain', 34, 154, 8, '#4a9c8a', 2); P.seaCoral(g, 'horn', 108, 150, 12, '#d8808a', 5); P.seaCoral(g, 'tube', 121, 151, 10, '#b88a5c', 4);
      P.seaCoral(g, 'horn', 212, 150, 11, '#c8745c', 8); P.seaCoral(g, 'brain', 226, 152, 7, '#a07494', 6); P.seaCoral(g, 'fan', 298, 154, 14, '#b85a78', 9); P.seaCoral(g, 'tube', 284, 153, 9, '#5aa89a', 7);
      anchor(168, 160);
      // 從船裡散出來的青瓷罈、木箱、碎骨
      P.crate(g, 129, 160, 13, 8, '#6e5a40', { rope: 1, d: 4 }); P.jar(g, 147, 172, 5, '#5c9490', { red: false }); P.jar(g, 156, 176, 4, '#4c8088', { red: false });
      for (const [x, y] of [[130, 177], [186, 174]]) BGX.bones(g, R, x, y);
      for (let i = 0; i < 40; i++) { g.fillStyle = i % 4 ? '#4caca4' : '#d0fff0'; g.fillRect(Math.floor(R() * 320), Math.floor(R() * 140), 1, 1); }
      return { L, fx: ['drips', 'wispsBlue'] };
    },

    // 歸墟海眼・逆流水宮：整座水宮倒掛在頭頂，窗裡亮著；兩道水從地上的水窪往上沖到宮殿的屋簷，柱腳長滿珊瑚，珊瑚托著珠子當燈
    gx2(g, R) {
      const L = [{ x: 160, y: 80, c: '#80f0ff', r: 22 }], cl = (v) => P.clamp(v, 0, 0.99), N = P.vnoise, H = P.hash, STONE = '#2b646c', SAND = '#35706c';
      P.ditherGrad(g, 0, 152, ['#0c3e4a', '#08303e', '#0a3642', '#114c58', '#1c6670']);
      P.peaks(g, R, 150, 40, '#0c3c4a', { lit: '#1a5866', dark: '#07262f', mist: '#2c808a', mistH: 18, mistA: 0.4, count: 4 });
      // 遠處：一排斷掉的宮柱和半截宮牆，隔著水只看得到影子
      const ruin = P.rampOf('#256872'); for (const [x, y0, w] of [[118, 112, 5], [131, 120, 5], [146, 108, 6], [178, 116, 6], [192, 104, 5], [240, 118, 5], [70, 116, 5], [44, 124, 5]]) {
        for (let y = y0; y < 150; y++) for (let i = 0; i < w; i++) { if (y < y0 + 4 && H(i, y, x) > (y - y0 + 1) / 4) continue; g.fillStyle = P.pick(ruin, cl(0.56 - i / w * 0.44 + (N(i, y * 0.2, x) - 0.5) * 0.3 - (y - y0 < 1 ? -0.3 : 0)), x + i, y); g.fillRect(x + i, y, 1, 1); }
        g.fillStyle = ruin[4]; g.fillRect(x - 1, 148, w + 2, 1); g.fillStyle = ruin[1]; g.fillRect(x - 1, 149, w + 2, 2);
      }
      P.mistBand(g, 122, 152, '#2c808a', 0.3, 'bell');
      P.seaRays(g, [[40, 12, 0.3, 150, 34], [118, 9, 0.26, 146, 40], [196, 10, 0.22, 146, 40], [258, 12, 0.18, 150, 34]], '#80e8ec', 0.16);
      // 往上流的水：底下一圈水窪，水一絲一絲往上拉，衝到屋簷散成水花
      const rise = (cx, w, y0, y1, seed) => {
        const wp = ['#14606c', '#1f8694', '#3cb4c0', '#7ce4ea', '#d4fcff'];
        for (let y = y0; y < y1; y++) { const q = (y - y0) / (y1 - y0), hw = w * (0.62 + 0.38 * Math.pow(Math.abs(q * 2 - 1), 2.4)); for (let x = Math.floor(cx - hw); x < cx + hw; x++) { const e = 1 - Math.abs(x + 0.5 - cx) / hw, s = N(x * 0.62 + Math.sin(y * 0.05) * 0.8, y * 0.045 + 9, seed), s2 = N(x * 1.4, y * 0.16, seed + 1); if (e * 2.6 + s - 0.5 < BAYER4[y & 3][x & 3] / 16) continue; if (s2 > 0.78 && e < 0.7) continue; g.fillStyle = P.pick(wp, cl(0.08 + s * 0.72 + (s2 > 0.7 ? 0.2 : 0) + (q < 0.1 ? 0.24 : 0)), x, y); g.fillRect(x, y, 1, 1); } }
        for (let i = 0; i < 26; i++) { const a = H(i, seed, 3) * Math.PI, r = w * (0.7 + H(i, seed, 4) * 1.1); g.fillStyle = i % 3 ? '#a8f0f4' : '#ffffff'; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(y0 + 3 + Math.sin(a) * r * 0.36), 1 + (i % 2), 1); }
      };
      rise(58, 9, 33, 152, 3); rise(262, 9, 33, 152, 8);
      // 倒掛在頭頂的水宮：整座上下顛倒，屋脊朝下，窗裡亮著
      g.save(); try {
        g.scale(1, -1); const jade = { c: '#24747c', gold: '#8ee0d0' };
        for (const [x, w, yb] of [[62, 66, -4], [258, 66, -4], [160, 108, -4]]) {
          const big = x === 160, h = big ? 22 : 15, y1 = yb, y0 = yb - h; g.fillStyle = '#0c3a48'; g.fillRect(x - w / 2 + 8, y0, w - 16, h);
          for (let i = 0; i < (big ? 6 : 4); i++) { const a = x - w / 2 + 8 + (w - 20) * i / (big ? 5 : 3); P.column(g, a, y0 - 1, y1 + 1, 4, '#2c8a90', { gold: '#8ee0d0', stone: '#3a7c84' }); if (i) { g.fillStyle = '#ffc890'; g.fillRect(a - 9, y0 + 5, 6, h - 10); g.fillStyle = '#ffe8bc'; g.fillRect(a - 8, y0 + 6, 2, h - 13); g.fillStyle = '#7a5a48'; g.fillRect(a - 7, y0 + 5, 1, h - 10); g.fillRect(a - 9, y0 + 5 + ((h - 10) >> 1), 6, 1); } }
          P.dougong(g, x - w / 2 + 6, x + w / 2 - 6, y0 - 1, '#3a9a98'); P.roof(g, x, y0, w, big ? 15 : 12, { ...jade, ridge: w * 0.52, lift: 6, pearl: big });
        }
      } finally { g.restore(); }
      g.fillStyle = '#0a2c3a'; g.fillRect(0, 0, 320, 4); g.fillStyle = '#4ca0a8'; g.fillRect(0, 4, 320, 1);
      for (const [x, w, y] of [[34, 10, 28], [84, 8, 30], [128, 9, 36], [196, 9, 36], [236, 8, 30], [288, 10, 28]]) P.seaHang(g, x, y, w, 12, { c: '#2c8c80', tip: '#7ce4c0', seed: x, sway: 1.4 });
      // 地面：宮前的石板，沙子積在縫裡和角落
      P.slabs(g, 149, STONE, { hz: 104, rowH: 13, tileW: 46, seed: 6, moss: '#2c7c6c', crack: 0.34 });
      P.seaBed(g, 149, SAND, { hz: 124, seed: 12, net: 0.7, inside: (x, y) => N(x * 0.022, y * 0.09, 14) + Math.abs(x - 160) / 900 + (H(x, y, 2) - 0.5) * 0.12 > 0.74 });
      for (const cx of [58, 262]) for (const [r, c] of [[17, '#14606c'], [14, '#3cb4c0'], [9, '#7ce4ea']]) P.pxRing(g, cx, 153, r, Math.round(r * 0.24), 0, c);
      // 雕花的玉柱，柱腳長了藤壺和苔
      for (const px of [22, 93, 213, 284]) { P.column(g, px, px === 22 || px === 284 ? 0 : 36, 153, 14, '#2e727e', { dragon: '#7cdcd0', gold: '#5cc0b8', stone: '#4a8c90' }); for (let k = 0; k < 26; k++) { const x = px + Math.floor(H(k, px, 1) * 13), y = 150 - Math.floor(Math.pow(H(k, px, 2), 1.7) * 44); g.fillStyle = k % 3 ? '#2c8c78' : '#b4dccc'; g.fillRect(x, y, k % 3 ? 2 : 1, k % 3 ? 1 : 2); if (k % 3 === 0) { g.fillStyle = '#12444c'; g.fillRect(x + 1, y + 1, 1, 1); } } P.seaHang(g, px + 7, 84 + H(px, 1, 2) * 20, 12, 12, { c: '#2c8c78', tip: '#8cecc8', seed: px, sway: 1 }); }
      // 中間的水珠
      P.ditherGlow(g, 160, 82, 42, '#60ecff', 0.42); for (const [r, c] of [[20, '#3cb4cc'], [18, '#78e8f8'], [11, '#3cb4cc']]) P.pxRing(g, 160, 80, r, r, 0, c); BGX.disc(g, 160, 80, 7, '#58d8ec'); BGX.disc(g, 159, 79, 5, '#b8fcff'); BGX.disc(g, 158, 78, 2, '#ffffff');
      // 柱腳的珊瑚叢；珊瑚燈是一株紅珊瑚托著一顆亮珠
      const lamp = (x, y, seed) => { P.seaCoral(g, 'horn', x, y, 17, '#c85a5c', seed); P.ditherGlow(g, x, y - 19, 22, '#ffb878', 0.36); BGX.disc(g, x, y - 18, 3, '#ff9c58'); BGX.disc(g, x, y - 18, 2, '#ffd8a0'); g.fillStyle = '#fffbe8'; g.fillRect(x - 1, y - 19, 1, 1); L.push({ x, y: y - 18, c: '#ffb878', r: 11 }); };
      for (const [k, x, y, s, c, sd] of [['fan', 16, 153, 15, '#b8607c', 3], ['brain', 40, 155, 7, '#4a9c8a', 2], ['tube', 108, 153, 11, '#d09a58', 4], ['brain', 88, 154, 8, '#a07494', 6], ['tube', 212, 153, 10, '#58b0a0', 7], ['brain', 230, 155, 7, '#c08a5c', 5], ['fan', 304, 153, 15, '#c0607c', 9], ['brain', 281, 155, 8, '#4a9c8a', 8]]) P.seaCoral(g, k, x, y, s, c, sd);
      lamp(76, 153, 5); lamp(120, 151, 11); lamp(200, 151, 12); lamp(244, 153, 7);
      P.seaKelp(g, 4, 156, 46, { c: '#2a7c68', leaf: 8, step: 5, seed: 1, amp: 4 }); P.seaKelp(g, 315, 156, 50, { c: '#2a7c68', leaf: 8, step: 5, seed: 2, amp: 4 });
      for (let i = 0; i < 42; i++) { g.fillStyle = i % 3 === 0 ? '#b8fbff' : '#3a98ac'; g.fillRect(Math.floor(R() * 318), 40 + Math.floor(R() * 104), 1, 2 + Math.floor(R() * 4)); }
      return { L, fx: ['wispsBlue', 'sparkles'] };
    },

    // 歸墟海眼・鯨骨迴廊：人走在巨鯨的肚子裡，肋骨一對一對往遠處排，脊椎在頭頂上一節一節接過去，海面的光從骨縫照下來
    // 最遠那一對肋骨圍出來的口（中心 160,150，半寬 67、高 55）就是往燈塔的路，art-08 的遠景照這個口畫，要改兩邊一起改
    gx2b(g, R) {
      const HZ = 140, L = [], cl = (v) => P.clamp(v, 0, 0.99), size = (k) => Math.pow(1.21, k), fog = (k) => Math.max(0, 0.72 - k * 0.12);
      const BONE = ['#0e242c', '#2a4246', '#5a685c', '#93917a', '#c9bc9a', '#f0e7ca'], WEED = ['#0c3a38', '#17574e', '#23806c', '#3cae8c', '#7ce4b8', '#c4ffe4'], SAND = '#2f6462';
      const wet = (pal, k) => pal.map((c, i) => P.mix(c, i < 2 ? '#0a2c38' : i < 4 ? '#1c525c' : '#3a8088', fog(k)));
      // 骨頭外面的海：上面亮、中間暗，遠處有礁石；出口那頭透過來一點燈塔的光
      const sea = () => {
        P.ditherGrad(g, 0, 152, ['#12505a', '#0a3844', '#062632', '#082c38', '#114650']);
        P.peaks(g, R, 151, 46, '#0a2e3a', { lit: '#15505a', dark: '#051c26', mist: '#1c6068', mistH: 20, mistA: 0.4, count: 5 });
        P.seaRays(g, [[6, 13, 0.42, 150], [66, 9, 0.36, 142], [112, 7, 0.3, 120], [188, 8, 0.26, 128], [236, 12, 0.24, 148], [292, 9, 0.2, 140]], '#8ae8dc', 0.28);
        P.ditherGlow(g, 160, 124, 62, '#2c8c90', 0.5); P.ditherGlow(g, 160, 122, 26, '#ffe898', 0.42); P.ditherGlow(g, 160, 122, 11, '#fff8d4', 0.55);
      };
      // 一根肋骨：k 第幾對（0 最遠）、sd 左右。從脊椎旁邊先往上拱、再往外彎下來插進沙裡；中段粗、兩頭細，順著骨頭有一條條紋路，夾著小孔和裂縫。cut 是斷掉的那一截
      const rib = (k, sd, cut) => {
        const s = size(k), pal = wet(BONE, k), wd = wet(WEED, k), seed = k * 7 + (sd > 0 ? 3 : 0), pts = [], N = P.vnoise, H = P.hash, jx = k ? 1 + (H(k, sd + 2, 3) - 0.5) * 0.07 : 1, jy = k ? 1 + (H(k, sd + 2, 4) - 0.5) * 0.07 : 1;
        for (let i = 0; i <= 64; i++) { const u = i / 64, a = (1 - u) * Math.PI / 2, q = s * (1 - (k ? 0.11 : 0) * u); pts.push([160 + sd * 70 * Math.cos(a) * (1 + (k ? 0.05 : 0.02) * Math.sin(a * 2)) * jx * q, HZ + (10 - 58 * Math.sin(a) * jy + (k ? 9 : 5) * Math.exp(-u * u * 90)) * q]); }
        const at = (u) => pts[Math.round(u * 64)], fat = 0.86 + k * 0.045;
        P.tube(g, pts, (u) => s * fat * (1.55 + 1.05 * Math.sin(Math.min(1, u * 1.04) * Math.PI)) * (u < 0.05 ? 1.35 : 1), (t, u, v, x, y, l) => {
          if (cut && u > cut[0] + N(v * 2 + 3, 1, seed) * 0.05 && u < cut[1] - N(v * 2 + 3, 2, seed) * 0.05) return null;
          const m = l / s; let q = t + (N(v * 2.8 + 5, m * 0.05, seed) - 0.5) * 0.4 + (N(x * 0.09, y * 0.09, seed) - 0.5) * 0.2;
          const cx = Math.floor(m / 2.2), cy = Math.floor((v + 1) * 1.8); if (H(cx, cy, seed) > 0.89) q -= 0.28;   // 骨頭上的小孔
          const cr = m / 10, ci = Math.floor(cr); if (H(ci, 4, seed) > 0.6 && Math.abs(cr - ci - 0.5 - (N(v * 3 + 7, ci, seed) - 0.5) * 0.3) < 0.045 && v < 0.5 + N(cr, 1, 2)) q -= 0.4;   // 橫的裂縫
          const wn = N(m * 0.085, v * 1.1 + 6, seed + 9) + (H(x, y, seed) - 0.5) * 0.16; if (t > 0.42 && wn > 0.68) return P.pick(wd, cl(q * 0.74 + (wn > 0.76 ? 0.06 : -0.1)), x, y);   // 背上長的藻
          return P.pick(pal, cl(t < 0.17 ? 0.02 : q), x, y);
        });
        // 骨縫裡垂下來的海藻，末端會亮
        for (let i = 0; i < (k < 2 ? 2 : 3); i++) {
          const u = 0.13 + (i + H(i, seed, 21) * 0.8) * 0.17, [x, y] = at(u); if (cut && u > cut[0] - 0.04 && u < cut[1]) continue; if (y < -14 || x < -4 || x > 324) continue;
          const w = 4 + s * 2.6, h = (6 + H(i, seed, 22) * 11) * Math.min(2.3, s), yy = y + s * fat * 1.6;
          P.seaHang(g, x, yy, w, h, { c: P.mix('#2f9a80', '#1c525c', fog(k)), tip: P.mix('#c8ffe8', '#2c8088', fog(k)), sway: 1 + s * 0.4, seed: seed + i });
          if (k > 1 && i !== 1) { P.ditherGlow(g, x, yy + h * 0.7, 6 + s * 2.8, '#58f8d0', 0.26); if (i === 0 && k < 6) L.push({ x: Math.round(x), y: Math.round(yy + h * 0.7), c: '#60f0d0', r: 7 }); }
        }
        // 靠近沙地的地方一叢一叢的藤壺
        if (k > 1) for (let i = 0; i < 2 + k * 2; i++) { const u = 0.74 + H(i >> 2, seed, 30) * 0.14 + H(i, seed, 31) * 0.1; if (cut && u < cut[1] + 0.02) continue; const [x, y] = at(u), a = Math.round(x + (H(i, seed, 32) - 0.5) * s * 3.4), b = Math.round(y + (H(i, seed, 33) - 0.5) * 3); if (y > 178) continue; g.fillStyle = pal[1]; g.fillRect(a - 1, b + 1, 3, 1); g.fillStyle = pal[3]; g.fillRect(a - 1, b, 3, 1); g.fillStyle = pal[4]; g.fillRect(a - 1, b - 1, 2, 1); g.fillStyle = pal[0]; g.fillRect(a, b, 1, 1); }
        // 插在沙裡的那一頭：沙子堆起來一點
        const [fx, fy] = pts[64], sp = P.rampOf(P.mix(SAND, '#114650', fog(k) * 0.6)), w = 7 * s; for (let x = Math.round(fx - w); x <= fx + w; x++) { const h = 1.7 * s * Math.sqrt(Math.max(0, 1 - Math.pow((x - fx) / w, 2))); for (let y = Math.round(fy - h); y < fy + 2; y++) if (y < 180) { g.fillStyle = P.pick(sp, cl(0.74 - (y - fy + h) / (h + 2) * 0.4 - (x - fx) / w * 0.16), x, y); g.fillRect(x, y, 1, 1); } }
      };
      // 頭頂上的脊椎，從下面往上看：一節一節像線軸，兩邊伸出扁扁的橫骨接住肋骨，節跟節中間是一條黑縫
      const spine = (j) => {
        const a = Math.pow(1.1, j), b = a * 1.1, y0 = HZ - 43 * b, y1 = HZ - 43 * a, pal = wet(BONE, j / 2 - 0.5); if (y1 < 0) return;
        for (let y = Math.max(0, Math.round(y0)); y < y1; y++) {
          const q = (y + 0.5 - y0) / (y1 - y0), s = (HZ - y) / 43, hb = 6.4 * s * (0.8 + 0.2 * Math.pow(Math.abs(q * 2 - 1), 1.7)), wing = q > 0.16 && q < 0.8 ? (15 - Math.abs(q - 0.48) * 13) * s : 0;
          for (let x = Math.ceil(160 - Math.max(hb, wing)); x < 160 + Math.max(hb, wing); x++) {
            const d = (x + 0.5 - 160) / hb, w = Math.abs(x + 0.5 - 160) / Math.max(1, wing), body = Math.abs(d) < 1; let t = 0.46 - d * 0.2 + (P.vnoise(x * 0.24, y * 0.3, j) - 0.5) * 0.34;
            if (body) t += q < 0.2 ? 0.26 : q > 0.8 ? -0.24 : Math.abs(d + 0.1) < 0.18 ? 0.16 : 0; else t = 0.44 - Math.sign(d) * 0.08 + (q < 0.34 ? 0.2 : q > 0.62 ? -0.2 : 0) - (Math.abs(d) < 1.14 ? 0.26 : 0) + (P.vnoise(x * 0.3, y * 0.4, j + 3) - 0.5) * 0.3 - (w > 0.92 ? 0.16 : 0);
            if (body && Math.abs(d) > 0.86) t = d < 0 ? 0.7 : 0.05; if (q < 0.08 || q > 0.94) t = 0.02; g.fillStyle = P.pick(pal, cl(t), x, y); g.fillRect(x, y, 1, 1);
          }
        }
        if (j % 2 && j > 1) for (const s of [-1, 1]) P.seaHang(g, 160 + s * 8 * a, y1 - 1, 3 + a * 2, 3 + a * 5 * P.hash(j, s + 2, 5), { c: P.mix('#2f9a80', '#1c525c', fog(j / 2)), tip: P.mix('#c8ffe8', '#2c8088', fog(j / 2)), sway: 1, seed: j + s });
      };
      // 掉在沙裡的碎骨：一小節脊椎、斷掉的那截肋骨
      const scraps = () => {
        P.tube(g, [[322, 151], [300, 153], [284, 159], [277, 164]], (u) => 5.4 - u * 1.6, (t, u, v, x, y) => (u > 0.95 - P.vnoise(v * 2, 3, 4) * 0.08 ? null : P.pick(BONE, cl(t < 0.17 ? 0.02 : t + (P.vnoise(v * 3 + 4, u * 6, 8) - 0.5) * 0.36), x, y)));
        for (const [x, y, r] of [[138, 172, 5], [186, 157, 3]]) { P.tube(g, [[x - r, y], [x + r, y - 1]], (u) => r * (0.62 + 0.3 * Math.abs(u * 2 - 1)), (t, u, v, a, b) => (v > 0.62 && b > y + 1 ? null : P.pick(BONE, cl(t * 0.94 - (u > 0.86 ? 0.22 : 0)), a, b))); g.fillStyle = '#143c40'; g.fillRect(x - r, y + r - 1, r * 2 + 2, 1); }
      };
      sea();
      P.seaBed(g, 150, SAND, { hz: 126, seed: 5, net: 0.7, fog: '#1a5a60', tone: (x, y) => -Math.abs(x - 160) / 700 - (y - 150) / 240 });
      for (let k = 0; k < 8; k++) { rib(k, -1); rib(k, 1, k === 4 ? [0.5, 0.86] : null); spine(k * 2); spine(k * 2 + 1); if (k === 2) P.seaRays(g, [[30, 9, 0.4, 150], [92, 7, 0.34, 138], [214, 8, 0.24, 146]], '#a8f4e4', 0.13); }
      scraps();
      for (let i = 0; i < 46; i++) { g.fillStyle = i % 4 ? '#3c9c98' : '#c4fff0'; g.fillRect(Math.floor(R() * 320), Math.floor(R() * 150), 1, 1); }
      return { L, fx: ['wispsBlue', 'drips'] };
    },

    // 歸墟海眼(深層)・海眼之底（原 OLD -> 全新獨立深海海眼旋渦絕淵）
    gx4(g, R) {
      P.ditherGrad(g, 0, 156, ['#01030a', '#030c1a', '#061a2e', '#0e3650']);
      P.ditherGlow(g, 160, 80, 100, '#1c84ac', 0.42);
      // 海眼：一圈圈往裡收的旋渦，越靠中心越亮，正中是黑的
      const pal = ['#04101e', '#082440', '#0e4468', '#1c7ca0', '#48c8e4', '#c4fcff'];
      for (let y = 26; y < 136; y++) for (let x = 70; x < 250; x++) {
        const dx = (x - 160) / 1.55, dy = y - 80, r = Math.hypot(dx, dy); if (r > 54) continue;
        const a = Math.atan2(dy, dx), s = Math.sin(a * 4 - Math.log(r + 3) * 7.5) * 0.5 + 0.5, s2 = Math.sin(a * 9 - Math.log(r + 3) * 11 + 1) * 0.5 + 0.5;
        let t = r < 8 ? 0 : 0.14 + 0.5 * s * (1 - r / 74) + 0.2 * s2 + (r < 17 ? 0.32 * (1 - Math.abs(r - 12) / 6) : 0) - Math.pow(r / 54, 3) * 0.34 + (BAYER4[y & 3][x & 3] / 16 - 0.47) * 0.18;
        if (r > 40 && t * 16 < 3 + BAYER4[y & 3][x & 3] * 0.3) continue;
        g.fillStyle = r < 6 ? '#010308' : pal[Math.max(0, Math.min(5, Math.floor(t * 6)))]; g.fillRect(x, y, 1, 1);
      }
      const rk = ['#020509', '#060f1a', '#0c1e2e', '#143246', '#225468', '#4c98ac'];
      const e = (y, k) => 50 + (P.vnoise(y * 0.06, k, 5) - 0.5) * 30 + Math.max(0, y - 94) * 0.5 + Math.max(0, 40 - y) * 0.4;
      P.crag(g, { x0: 0, x1: 120, y1: 156, pal: rk, seed: 51, lightX: 1, cw: 15, ch: 24, rim: 0.22, inside: (x, y) => x < e(y, 1), tone: (x, y) => -0.16 + x / 260 });
      P.crag(g, { x0: 200, x1: 320, y1: 156, pal: rk, seed: 52, cw: 15, ch: 24, rim: 0.22, inside: (x, y) => 319 - x < e(y, 6), tone: (x, y) => -0.16 + (319 - x) / 260 });
      for (let i = 0; i < 48; i++) { g.fillStyle = i % 3 === 0 ? '#a8f8ff' : '#3a90b0'; g.fillRect(Math.floor(R() * 320), Math.floor(R() * 148), 1, 1); }
      // 海底：古早鋪過的石板，裂了、斜了；兩旁靠岩壁的地方堆著淤沙，石板縫裡透出海眼的光
      const silt = P.rampOf('#1c4656'), pile = (x) => 157 + Math.pow(Math.max(0, 1 - Math.min(x, 319 - x) / 74), 1.2) * 15 + (P.vnoise(x * 0.06, 2, 14) - 0.5) * 7;
      P.slabs(g, 152, '#1f4c5c', { hz: 112, rowH: 14, tileW: 40, seed: 21, crack: 0.45, rough: 0.7, tone: (x, y) => -0.06 - Math.abs(x - 160) / 1000 });
      for (let y = 152; y < 180; y++) for (let x = 0; x < 320; x++) { const d = pile(x) - y; if (Math.min(x, 319 - x) > 74 || d < 0) continue; g.fillStyle = P.pick(silt, P.clamp((d < 1.6 ? 0.62 : 0.34) + (P.vnoise(x * 0.05, y * 0.3 + x * 0.02, 15) - 0.5) * 0.4, 0, 0.99), x, y); g.fillRect(x, y, 1, 1); }
      P.ditherGlow(g, 160, 153, 78, '#2a9cc0', 0.3);
      // 沉在海底的龍柱：立著的、斷掉的、倒在地上的
      const col = { dragon: '#5cc0c8', gold: '#3c8c98', stone: '#2c6474' }; P.column(g, 66, 104, 160, 12, '#1e4c5c', col); P.column(g, 244, 116, 162, 12, '#1e4c5c', col);
      for (const x of [66, 244]) { g.fillStyle = '#071a26'; const t = x === 66 ? 104 : 116; for (let i = 0; i < 12; i++) g.fillRect(x + i, t - 1, 1, 1 + Math.floor(P.hash(i >> 1, x, 3) * 8)); }
      const lie = P.rampOf('#2e7484'); g.fillStyle = 'rgba(2,8,12,0.5)'; g.fillRect(262, 176, 54, 3);
      P.tube(g, [[264, 170], [312, 172]], () => 6, (t, u, v, x, y, l) => (l < 4 && P.hash(y, 3, 7) * 5 > l ? null : P.pick(lie, P.clamp(t * 0.92 + (l > 42 && l < 46 ? 0.3 : l > 46 ? -0.1 : 0) - ([-0.55, -0.05, 0.45].some((k) => Math.abs(v - k) < 0.09) && l < 42 ? 0.3 : 0), 0, 0.99), x, y)));   // 倒在地上的那根，斷口朝左
      const rift = (pts) => { for (const [w, c] of [[3, '#0a3040'], [1, '#2cb8d8']]) for (let i = 0; i + 1 < pts.length; i++) BGX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, w); pts.forEach(([x, y], i) => { if (i % 2) { g.fillStyle = '#c8fbff'; g.fillRect(x - 1, y, 3, 1); } }); const m = pts[pts.length >> 1]; P.ditherGlow(g, m[0], m[1], 13, '#38d8f0', 0.24); };
      rift([[86, 158], [97, 162], [105, 160], [118, 166], [131, 164], [140, 168]]); rift([[148, 176], [158, 171], [171, 169], [178, 172], [192, 168]]); rift([[97, 162], [92, 168], [80, 171]]); rift([[204, 177], [214, 172], [227, 173], [236, 170]]);
      return { L: [{ x: 145, y: 71, c: '#50c8e8', r: 13 }, { x: 175, y: 71, c: '#50c8e8', r: 11 }, { x: 177, y: 89, c: '#50c8e8', r: 13 }, { x: 148, y: 91, c: '#50c8e8', r: 11 }], fx: ['wispsBlue', 'drips'] };   // 光在旋渦的四條臂上，正中間的洞要是黑的
    },

    // 流霞仙島(深層)・九霄瑤闕：雲海上的仙宮大門，一直停在黃昏；鸞鳥倒下以後黃昏過去了，變成有星星的夜晚
    w4(g, R) {
      const dark = After201.on('w4'), D = (a, b) => (dark ? b : a);
      P.ditherGrad(g, 0, 126, D(['#221848', '#4e3068', '#8e4e7a', '#d8827a', '#f6c28e'], ['#0a1030', '#141e4a', '#24346a', '#3a5088', '#6480b0']));
      P.stars(g, R, D(34, 96), D(48, 84), D('#fff0e4', '#f0f4ff'));
      P.moon(g, 272, 26, 12, '#fff8e4', D('#ffd8a8', '#dce4ff'), D('#68406c', '#2c3c74'));
      P.cloud(g, 14, 20, 74, 14, ...D(['#ffe4d0', '#f4a8a0', '#a65c78'], ['#b4c4e8', '#6c80b8', '#384880'])); P.cloud(g, 236, 48, 70, 12, ...D(['#ffebd8', '#f6b4a4', '#b46a80'], ['#b4c4e8', '#6c80b8', '#384880']));
      P.peaks(g, R, 122, 42, D('#7c5076', '#34487c'), { lit: D('#d08a8e', '#7c94c8'), dark: D('#4a2c54', '#1c2a54'), mist: D('#f8ccbe', '#a8bce4'), mistH: 16, mistA: 0.46, count: 5, pavilion: true, pavLight: '#fff0a0' });
      P.cloudSea(g, R, 124, 30, ...D(['#fff4ec', '#e8c4d0', '#9c789c'], ['#dce6fc', '#94a8d4', '#546698']));
      P.ditherGlow(g, 160, 80, 72, D('#ffe498', '#ffd890'), D(0.46, 0.34));
      const gold = { c: '#c8902c', gold: '#ffe08c' };
      // 兩側的偏殿
      for (const x of [62, 258]) { g.fillStyle = '#6c2a28'; g.fillRect(x - 24, 98, 48, 32); for (const d of [-26, -9, 6, 23]) P.column(g, x + d, 96, 131, 4, '#c03a2c', { stone: '#d8d0e0' }); g.fillStyle = '#ffd88c'; for (const d of [-20, -3, 12]) { g.fillRect(x + d, 104, 8, 18); } g.fillStyle = '#8a3428'; for (const d of [-20, -3, 12]) { g.fillRect(x + d + 2, 104, 1, 18); g.fillRect(x + d + 5, 104, 1, 18); g.fillRect(x + d, 112, 8, 1); } P.dougong(g, x - 26, x + 27, 95); P.roof(g, x, 96, 68, 15, { ...gold, ridge: 34, lift: 5, pearl: false }); }
      // 正殿：白玉高台、朱柱、兩重金瓦，門裡透出仙光
      g.fillStyle = '#5c201e'; g.fillRect(112, 76, 96, 54); for (let y = 82; y < 130; y++) { g.fillStyle = P.mix('#fff8dc', '#f6c28a', (y - 82) / 48); g.fillRect(140, y, 40, 1); }
      for (const [a, b] of [[118, 136], [184, 202]]) { g.fillStyle = '#ffd88c'; g.fillRect(a, 84, b - a, 32); g.fillStyle = '#8a3428'; for (let x = a; x <= b; x += 3) g.fillRect(x, 84, 1, 32); for (let y = 84; y <= 116; y += 5) g.fillRect(a, y, b - a, 1); g.fillStyle = '#7a2a24'; g.fillRect(a, 117, b - a, 13); g.fillStyle = '#e0b04c'; g.fillRect(a + 2, 120, b - a - 4, 1); g.fillRect(a + 2, 126, b - a - 4, 1); }
      P.ditherGlow(g, 160, 104, 30, '#fff4b8', 0.5);
      for (const x of [108, 136, 178, 206]) P.column(g, x, 74, 132, 6, '#c83a2a', { dragon: '#ffd070', stone: '#e0d8e8' });
      P.dougong(g, 106, 215, 73, '#2e6a6a'); P.roof(g, 160, 74, 142, 18, { ...gold, ridge: 84, lift: 8, pearl: false });
      g.fillStyle = '#7a2a24'; g.fillRect(124, 48, 72, 11); for (const x of [122, 140, 176, 194]) P.column(g, x, 46, 60, 4, '#c83a2a', { stone: '#c8902c' }); P.dougong(g, 120, 201, 45, '#2e6a6a');
      P.roof(g, 160, 46, 108, 22, { ...gold, ridge: 46, lift: 8 });
      Glyph201.plaque(g, 160, 47, '瑤闕', { gap: 2, bg: '#1c2c4c' });
      // 白玉台階：每一級有踏面、立面和石縫，兩邊是斜斜的垂帶，中間一道浮雕的御道
      const N = P.vnoise, J = P.rampOf(D('#d0c0d6', '#a8b4d8')), dot = (a, b, c) => { g.fillStyle = c; g.fillRect(a, b, 1, 1); }, warm = (a, b) => Math.max(0, 1 - Math.hypot((a - 160) / 74, (b - 146) / 30));   // warm：門裡的光照得到多少
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const y = 132 + i * 4 + j, w = 48 + (y - 132) * 1.38; for (let a = -Math.round(w); a < w; a++) dot(160 + a, y, P.mix(P.pick(J, (j < 1 ? 0.96 : j < 2 ? 0.76 : j < 3 ? 0.5 : 0.24) - a / w * 0.07 + (N((160 + a) * 0.14, i * 3 + j * 0.2, 5) - 0.5) * 0.2 - (j > 1 && (160 + a + (i & 1) * 11) % 22 === 0 ? 0.2 : 0), 160 + a, y), '#ffdca0', warm(160 + a, y) * (j < 2 ? 0.4 : 0.24))); }
      P.royalRamp(g, 160, 132, 156, 22, 38, D('#d8cadc', '#b4c0e0'));
      for (const s of [-1, 1]) for (let y = 129; y < 157; y++) { const x0 = 160 + s * (48 + (y - 132) * 1.38); for (let k = 0; k < 6; k++) dot(Math.round(x0 + s * k), y, k < 1 ? '#ffffff' : P.pick(J, (s < 0 ? 0.86 : 0.66) - k * 0.06, k, y)); }
      // 廣場：磨平的白玉石板，映著門裡的光和朱紅的柱子
      for (let y = 152; y < 180; y++) for (let x = 0; x < 320; x++) {
        if (y < 156 && Math.abs(x + 0.5 - 160) < 53.3 + (y - 132) * 1.38) continue;
        const d = Math.abs(x + 0.5 - 160), red = Math.abs(Math.abs(d - 35) - 14) < 5, q = (y < 157 ? 0 : 0.34 - (y - 157) * 0.014) * (0.3 + N(x * 0.5, y * 0.16, 6) * 1.3) * (1 - Math.abs(Math.abs(d - 35) - 14) / 6);
        let c = P.mix(P.pick(J, y < 153 ? 0.98 : P.jadeSlab(x, y, 112) + 0.05 - Math.max(0, y - 164) * 0.004, x, y), '#ffd8a0', warm(x, y - 12) * 0.34); if (red && q > 0) c = P.mix(c, '#c8544c', q); dot(x, y, c);
      }
      P.railing(g, 0, 153, 92, 153, D('#dcd4e8', '#bcc8e4'), { gap: 18, h: 13 }); P.railing(g, 228, 153, 319, 153, D('#dcd4e8', '#bcc8e4'), { gap: 18, h: 13 });
      for (const lx of [88, 232]) P.lampStone(g, lx, 161, D('#cfc2d8', '#a8b4d4'), { lit: true });
      return { L: [{ x: 160, y: 98, c: '#ffe8a4', r: 30 }, { x: 272, y: 26, c: D('#7c5c44', '#5c6c9c'), r: 16 }], fx: ['petals', 'sparkles'] };
    },

    // 鏡淵・碎鏡長廊（原 OLD -> 全新精繪）：幽紫拱廊、雕花銀框高鏡、裂紋鏡面幻影與鏡地倒影
    jy1(g, R) {
      P.ditherGrad(g, 0, 140, ['#0c071a', '#181030', '#261a48', '#44327a']);
      // 長廊：遠處一格格的冰裂紋窗，窗外有月光和竹影；近處銀柱和斗拱橫樑
      P.bricks(g, 0, 20, 320, 140, '#2c2250', { bw: 18, bh: 9, seed: 7 });
      for (let i = 0; i < 5; i++) { const x = 12 + i * 62, w = 48; g.fillStyle = '#6a5c9c'; g.fillRect(x - 2, 28, w + 4, 74); for (let y = 30; y < 100; y++) for (let k = 0; k < w; k++) { const v = (y - 30) / 70; g.fillStyle = (1 - v) * 12 > BAYER4[y & 3][(x + k) & 3] ? '#5c68ac' : '#3a3c7c'; g.fillRect(x + k, y, 1, 1); } for (let b = 0; b < 3; b++) { const bx = x + 8 + b * 15; g.fillStyle = '#262650'; g.fillRect(bx, 30, 2, 70); for (let q = 0; q < 8; q++) BGX.line(g, bx, 36 + q * 9, bx + (q % 2 ? 7 : -7), 39 + q * 9, '#262650', 1); } for (let q = 0; q < 26; q++) { const a = x + P.hash(q, i, 1) * w, b = 30 + P.hash(q, i, 2) * 70, ang = P.hash(q, i, 3) * 3.1, l = 7; BGX.line(g, Math.max(x, Math.min(x + w - 1, a)), b, Math.max(x, Math.min(x + w - 1, a + Math.cos(ang) * l)), Math.max(30, Math.min(99, b + Math.sin(ang) * l)), '#7c70b0', 1); } }
      g.fillStyle = '#160e2a'; g.fillRect(0, 0, 320, 16); for (let x = 2; x < 320; x += 24) { g.fillStyle = '#3c2e64'; g.fillRect(x, 3, 20, 8); g.fillStyle = '#8878bc'; g.fillRect(x, 3, 20, 1); g.fillStyle = '#b8a8e0'; g.fillRect(x + 6, 6, 8, 2); } P.dougong(g, 0, 320, 16, '#4c4488');
      for (const x of [0, 62, 125, 187, 249, 311]) P.column(g, x - 1, 19, 142, 8, '#4a3a78', { gold: '#b8b4e4', stone: '#5c5488' });
      P.ditherGrad(g, 140, 180, ['#2a2050', '#1c143a', '#100c22']); g.fillStyle = '#9098d4'; g.fillRect(0, 140, 320, 1);
      for (const y of [148, 158, 170]) { g.fillStyle = '#140e2a'; g.fillRect(0, y, 320, 1); g.fillStyle = '#3c3068'; g.fillRect(0, y + 1, 320, 1); }
      const ms = [[18, 40, 28, 88, 144, 0], [56, 52, 30, 62, 142, 1], [96, 30, 30, 98, 146, 0], [142, 46, 36, 66, 142, 1], [192, 30, 30, 98, 146, 0], [234, 52, 30, 62, 142, 1], [274, 40, 28, 88, 144, 0]];
      ms.forEach(([x, y, w, h, b, round], i) => { P.standMirror(g, x, y, w, h, b, { round: !!round, seed: i + 1, crack: i % 2 === 0, c: round ? '#9c8468' : '#7c78a8' }); g.save(); try { g.globalAlpha = 0.2; for (let k = 0; k < 22; k++) { g.fillStyle = k % 3 ? '#8890cc' : '#c4c8f4'; g.fillRect(x + 2 + (k % 2), b + 2 + k, w - 4, 1); } } finally { g.restore(); } });
      for (let i = 0; i < 26; i++) { const x = Math.floor(R() * 314), y = 148 + Math.floor(R() * 28); g.fillStyle = '#0c081c'; g.fillRect(x, y + 1, 4, 1); g.fillStyle = i % 2 ? '#e4e8ff' : '#96a0dc'; g.fillRect(x, y, 3, 1); g.fillRect(x + 1, y - 1, 1 + (i % 2), 1); }
      P.lantern(g, 82, 34, '#a898f4', true); P.lantern(g, 238, 34, '#a898f4', true);
      return { L: [{ x: 82, y: 34, c: '#c0c8ff', r: 16 }, { x: 238, y: 34, c: '#c0c8ff', r: 16 }], fx: ['sparkles', 'dust'] };
    },

    // 鏡淵・倒影城：桃溪鎮整座倒掛在頭上，屋頂朝下、街道朝天；中間是一間一模一樣的雲來客棧
    // 正著的一座先畫在另一張紙上，再照著中間那條水線（y 89.5）翻上去，所以上下每一片瓦都對得起來；只有燈不一樣，上面的家家戶戶都亮著，下面的只剩客棧
    jy2(g, R) {
      const B = 148, WALL = '#9a8cc0', TILE = '#40386c', WOOD = '#6a4468', LEAF = ['#5c2c5c', '#8c4478', '#c06c9c', '#e49cc0', '#ffd0e4'], st = Array.from({ length: 40 }, () => R());
      const town = (q, on) => {
        const rc = (c, x, y, w, h) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
        const win = (x, y, w, h, k) => P.lattice(q, x, y, w, h, { c: WOOD, paper: '#4c4478', lit: on, k });
        const door = (x, w, h) => P.doors(q, x, B - h, w, h, '#74445c', { lit: on, open: on ? 0.4 : 0, step: 0, gods: false, seed: x });
        // 天：靠水線最亮，往外越來越暗；遠處淡淡的一排屋頂和一座塔
        P.ditherGrad(q, 90, 149, ['#cbb2e8', '#9a80c8', '#6c549c', '#4a3878', '#362858']);
        const far = (x, w, h, c) => { for (let y = B - h; y < B; y++) { const u = y - B + h, r = u < 7 ? Math.round(w / 2 + 2 - (7 - u) * 0.9) : Math.round(w / 2) - 2; for (let i = -r; i < r; i++) { q.fillStyle = P.pick(P.rampOf(c), P.clamp(u === 0 ? 0.9 : u < 7 ? 0.5 + ((x + i) % 3 === 0 ? -0.16 : 0.06) : u < 9 ? 0.1 : 0.62 - i / w * 0.3 + u * 0.006, 0, 0.99), x + i, y); q.fillRect(x + i, y, 1, 1); } } if (on && w > 24) for (const d of [-7, 5]) { rc('#ffb8c4', x + d, B - h + 12, 3, 4); rc('#a05c88', x + d + 1, B - h + 12, 1, 4); } };
        for (const [x, w, h] of [[14, 40, 47], [58, 32, 42], [108, 38, 45], [214, 42, 47], [258, 30, 41], [300, 44, 48]]) far(x, w, h, '#7c68b0');
        for (let k = 0; k < 5; k++) { const y = B - 24 - k * 7; far(84, 16 - k * 2, y > 0 ? B - y + 7 : 0, '#8a76bc'); } rc('#a898d4', 83, 90, 2, 4);
        P.mistBand(q, 104, 128, '#c8b4ec', 0.42, 'bell');
        // 街上的房子：白牆、黑瓦、木格窗；牆面光得像鏡子，斜斜反著幾道光
        const wall = (x0, x1, y0, y1, s) => { P.plaster(q, x0, y0, x1, y1, WALL, { seed: s, eave: 5, damp: 7, dampC: '#6a6296', brick: '#84608c' }); const m = (y0 + y1) / 2; for (let k = 0; k < (x1 - x0) / 26; k++) { const c = x0 + 9 + k * 27 + P.hash(k, s, 7) * 8; for (let y = y0 + 3; y < y1 - 4; y++) for (const [d, w, a] of [[0, 4, 0.26], [6, 1, 0.34]]) { const x = Math.round(c + d - (y - m) * 0.7); for (let i = 0; i < w; i++) if (x + i > x0 && x + i < x1 - 1) rc(`rgba(238,230,255,${a})`, x + i, y, 1, 1); } } };
        const house = (x, w, h, o) => {
          const top = B - h, e = top + 11; wall(x + 2, x + w - 2, e, B, x + 9); rc('#5c5286', x + 1, B - 3, w - 2, 3); rc('#8478b0', x + 1, B - 3, w - 2, 1);
          for (const [d, dw] of o.doors || []) door(x + d, dw, 20); for (const [d, y, ww, hh, k] of o.wins || []) win(x + d, B - y, ww, hh, k);
          if (o.mid) { P.tiles(q, x - 3, x + w + 3, B - o.mid - 6, B - o.mid, TILE, { inset: 2, curl: 1, seed: x + 3, ridge: false, pitch: 4 }); rc('#241c44', x + 1, B - o.mid + 1, w - 2, 1); }
          P.tiles(q, x - 3, x + w + 3, top, e, TILE, { inset: 5, curl: 2, seed: x, pitch: 4 });
          if (o.horse) for (const s of [x - 1, x + w - 5]) { for (const [a, b, c] of [[0, 0, 6], [1, -4, 4]]) { rc('#b4a8d8', s + a, top + 3 + b, c, 12); rc(TILE, s + a - 1, top + 2 + b, c + 2, 2); rc('#6c60a0', s + a - 1, top + 1 + b, c + 2, 1); } }
        };
        house(-8, 44, 43, { doors: [[27, 11]], wins: [[11, 22, 11, 10]], horse: true }); house(35, 34, 35, { doors: [[7, 12]], wins: [[23, 20, 7, 8, 'bar']] });
        house(246, 32, 34, { doors: [[15, 11]], wins: [[5, 20, 7, 8, 'bar']] }); house(279, 50, 52, { doors: [[22, 13]], wins: [[7, 21, 11, 10], [9, 38, 9, 7], [27, 38, 9, 7]], mid: 25 });
        // 房子和客棧中間隔著矮矮的院牆，牆頭壓瓦，開一扇小漏窗；牆裡牆外各一棵桃花
        for (const [x0, x1] of [[68, 122], [198, 247]]) { wall(x0, x1, 131, B, x0); P.tiles(q, x0 - 1, x1 + 1, 126, 131, TILE, { inset: 0, curl: 0, seed: x0, pitch: 4 }); rc('#5c5286', x0, B - 3, x1 - x0, 3); rc('#8478b0', x0, B - 3, x1 - x0, 1); }
        for (const x of [74, 211]) { rc('#5c5286', x - 1, 133, 13, 8); rc('#c4b8e4', x - 1, 133, 13, 1); win(x, 134, 11, 6, 'ice'); }
        P.bough(q, 92, B, 34, '#3c2648', { seed: 5, leaf: LEAF, spread: 1.1, depth: 4 }); P.bough(q, 229, B, 40, '#3c2648', { seed: 9, leaf: LEAF, spread: 1.05, depth: 4, lean: -0.1 });
        // 雲來客棧：兩層黑瓦、紅柱、金字招牌、一排紅燈籠
        const RED = '#a83c44', inn = () => {
          wall(130, 190, 98, 112, 40); wall(122, 198, 120, B, 41); rc('#4a2438', 122, 121, 76, 2);
          for (const x of [134, 175]) win(x, 102, 11, 8); for (const x of [127, 181]) win(x, 128, 12, 11, 'ice'); P.lattice(q, 134, 102, 11, 8, { c: WOOD, lit: true }); P.lattice(q, 175, 102, 11, 8, { c: WOOD, lit: true }); P.lattice(q, 127, 128, 12, 11, { c: WOOD, lit: true, k: 'ice' }); P.lattice(q, 181, 128, 12, 11, { c: WOOD, lit: true, k: 'ice' });
          rc('#5c5286', 121, B - 4, 78, 4); rc('#9084bc', 121, B - 4, 78, 1); P.doors(q, 149, B - 24, 22, 23, '#a83438', { lit: true, open: on ? 0.62 : 0.3, ring: '#ffd070' });
          for (const x of [120, 142, 174, 196]) P.column(q, x, 118, B, 4, RED, { gold: '#d8a848', stone: '#8c80a8' }); for (const x of [129, 189]) P.column(q, x, 98, 114, 3, RED, { gold: '#d8a848', stone: '#8c80a8' });
          P.dougong(q, 118, 203, 118, '#465694'); P.roof(q, 160, 119, 100, 9, { c: '#3e3a6c', gold: '#d8ac54', ridge: 70, lift: 5 }); P.dougong(q, 127, 194, 98, '#465694'); P.roof(q, 160, 99, 82, 8, { c: '#3e3a6c', gold: '#d8ac54', ridge: 44, lift: 5 });
          Glyph201.plaque(q, 160, 104, '雲來客棧', { bg: '#2a1026' });
          for (const x of [126, 137, 183, 194]) { P.ditherGlow(q, x, 126, 9, '#ff7c88', 0.4); P.lantern(q, x, 126, '#f0485c', true); }
          for (const [a, b, w] of [[0, B, 34], [2, B + 2, 40]]) { rc('#b4a8d8', 160 - w / 2, b, w, 1); rc('#7468a0', 160 - w / 2, b + 1, w, 1); }
        };
        // 酒旗
        rc('#4a3050', 111, 106, 2, 42); rc('#8a6488', 111, 106, 1, 42); rc('#4a3050', 100, 109, 13, 1); rc('#b43c4c', 99, 110, 11, 16); rc('#e06874', 99, 110, 1, 16); rc('#ffd070', 99, 125, 11, 1); Glyph201.text(q, '酒', 99, 112, '#ffe6b0');
        // 街：石板路，遠的窄、近的寬
        P.slabs(q, B, on ? '#6e60a0' : '#5a4e8a', { hz: 104, vx: 160, rowH: 11, tileW: 40, seed: 6, crack: 0.24, tone: (x, y) => 0.06 - Math.abs(x - 160) / 700 - (y - B) * 0.004 });
        inn(); P.ditherGlow(q, 160, B + 8, 34, '#ff9c98', on ? 0.4 : 0.32); if (on) for (const x of [24, 47, 268, 307]) P.ditherGlow(q, x, B + 4, 16, '#ffb088', 0.4);
        for (let i = 0; i < 34; i++) rc(LEAF[2 + (i % 3)], (i % 2 ? 92 : 229) + (st[i] - 0.5) * 74, B + 1 + P.hash(i, 3, 5) * 27, 2, 1);
      };
      const dn = PX.canvas(320, 180), up = PX.canvas(320, 180); town(dn.getContext('2d'), false); town(up.getContext('2d'), true);
      const q = dn.getContext('2d'); q.save(); try { q.globalCompositeOperation = 'multiply'; q.globalAlpha = 0.42; q.fillStyle = '#5a4c98'; q.fillRect(0, 90, 320, 58); } finally { q.restore(); }
      g.drawImage(dn, 0, 90, 320, 90, 0, 90, 320, 90); g.save(); try { g.translate(0, 180); g.scale(1, -1); g.drawImage(up, 0, 90, 320, 90, 0, 90, 320, 90); } finally { g.restore(); }
      // 中間的水線：銀白一條，兩邊的水氣上下對稱
      for (let y = 78; y < 102; y++) for (let x = 0; x < 320; x++) { const d = Math.abs(y - 89.5), n = P.vnoise(x * 0.035, d * 0.2, 9) * 0.8 + 0.1 - d / 15 - (Math.abs(x - 160) < 48 ? 0.16 : 0); if (n * 15 > BAYER4[(y > 89 ? y : 179 - y) & 3][x & 3]) { g.fillStyle = d < 3 ? '#f4eaff' : '#d4c0f0'; g.fillRect(x, y, 1, 1); } }
      g.fillStyle = '#ffffff'; g.fillRect(0, 89, 320, 2); for (let x = 0; x < 320; x++) if (P.vnoise(x * 0.09, 3, 4) > 0.56) { g.fillStyle = '#c4aef0'; g.fillRect(x, 89, 1, 2); }
      return { L: [{ x: 132, y: 126, c: '#ff8c98', r: 14 }, { x: 188, y: 126, c: '#ff8c98', r: 14 }, { x: 160, y: 40, c: '#ffc8a0', r: 18 }], fx: ['fogPurple', 'sparkles'] };
    },

    // 鏡淵・回影戲台（原 OLD -> 全新精繪）：雕樑古戲台、褶皺紅絲幕、裂紋圓月鏡與水袖幽影伶人
    jy2b(g, R) {
      P.ditherGrad(g, 0, 152, ['#0a0514', '#180d28', '#2a183e']);
      P.stars(g, R, 34, 30, '#c8b8ec');
      // 台後的守舊（繡花大幕）和正中的裂鏡
      P.bricks(g, 34, 26, 286, 122, '#3a2040', { bw: 16, bh: 8, seed: 4 });
      for (let x = 58; x < 262; x++) { const f = Math.sin(x * 0.42) + Math.sin(x * 0.13); g.fillStyle = f > 0.8 ? '#5a2c5c' : f > -0.4 ? '#45204a' : '#301436'; g.fillRect(x, 30, 1, 90); }
      for (const [x, y] of [[84, 54], [84, 90], [236, 54], [236, 90]]) { P.pxRing(g, x, y, 10, 10, 0, '#b8923c'); P.pxRing(g, x, y, 5, 5, 0, '#e0b850'); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.fillStyle = '#d05a78'; g.fillRect(Math.round(x + Math.cos(a) * 7) - 1, Math.round(y + Math.sin(a) * 7) - 1, 2, 2); } g.fillStyle = '#ffe8a8'; g.fillRect(x - 1, y - 1, 3, 3); }
      P.ditherGlow(g, 160, 68, 52, '#c8b4ff', 0.4); P.standMirror(g, 126, 34, 68, 68, 120, { round: true, c: '#a88850', crack: true, seed: 3 }); 
      // 「出將」「入相」兩個上下場門，掛著門簾
      for (const [x, tx] of [[104, 0], [216, 1]]) { g.fillStyle = '#1c0a14'; g.fillRect(x - 12, 74, 24, 47); for (let i = -11; i < 11; i++) { const f = Math.sin(i * 0.9); g.fillStyle = f > 0.3 ? '#c84a5c' : f > -0.4 ? '#942c40' : '#64182c'; g.fillRect(x + i, 76, 1, 38 + (i & 1)); } g.fillStyle = '#e0b850'; g.fillRect(x - 11, 112, 22, 1); g.fillStyle = '#c89440'; g.fillRect(x - 14, 73, 28, 2); g.fillRect(x - 14, 73, 2, 48); g.fillRect(x + 12, 73, 2, 48); P.plaque(g, x, 60, 24, 9, tx ? [['.##....', '...#...', '...#...', '..#.#..', '..#.#..', '.#...#.', '#.....#'], ['.#..###', '###.#.#', '.#..###', '##..#.#', '.##.###', '.#..#.#', '.#..###']] : [['...#...', '#..#..#', '#######', '...#...', '#..#..#', '#..#..#', '#######'], ['#.#.##.', '###..##', '..#.##.', '###...#', '..#.###', '..#..#.', '..#.##.']], { bg: '#3a1420' }); }
      // 台上三個唱戲的影子：盔頭、翎子、水袖、靠旗，只看得到一圈紫光
      for (const [ax, ah, k] of [[126, 34, 0], [160, 42, 1], [194, 34, 0]]) {
        const top = 121 - ah, d = '#120818', rim = '#8c6cc0'; const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(ax + x, top + y, w, h); };
        if (k) for (const [a, b] of [[-13, -7], [-7, -11], [7, -11], [13, -7]]) { BGX.line(g, ax, top + 14, ax + a, top + b, rim, 1); g.fillStyle = '#4a2a5c'; g.fillRect(ax + a - (a < 0 ? 5 : 0), top + b, 6, 7); g.fillStyle = rim; g.fillRect(ax + a - (a < 0 ? 5 : 0), top + b, 6, 1); }
        for (let y = 10; y < ah; y++) { const hw = Math.round(4 + (y - 10) * 0.22); r(-hw - 1, y, 1, 1, rim); r(-hw, y, hw * 2, 1, d); r(hw, y, 1, 1, '#4c3870'); }
        for (const s of [-1, 1]) { const ex = s * (k ? 15 : 13), ey = s < 0 ? 16 : 22; BGX.line(g, ax + s * 4, top + 12, ax + ex, top + ey, d, 3); BGX.line(g, ax + s * 4, top + 11, ax + ex, top + ey - 1, rim, 1); for (let i = 0; i < 13; i++) { g.fillStyle = i % 3 ? '#3a2850' : rim; g.fillRect(ax + ex + Math.round(Math.sin(i * 0.5) * 2) - 1, top + ey + i, 3, 1); } }
        BGX.disc(g, ax, top + 6, 4, rim); BGX.disc(g, ax, top + 6, 3, d); r(-4, 0, 9, 3, k ? '#c89848' : '#5c4680'); r(-2, -2, 5, 2, k ? '#ffe0a0' : rim); if (k) for (const s of [-1, 1]) { let x = s * 2, y = -2; for (let i = 0; i < 18; i++) { g.fillStyle = i % 3 ? '#b85a78' : '#ffd0c0'; g.fillRect(Math.round(ax + x), Math.round(top + y), 1, 1); x += s * (0.4 + i * 0.05); y -= 1.1 - i * 0.07; } }
      }
      // 戲台：兩根朱紅龍柱、掛落、翹角的歇山頂，兩側布幔收在柱邊
      for (const s of [0, 1]) for (let i = 0; i < 40; i++) { const x = s ? 285 - i : 34 + i, bot = 118 - Math.pow(i / 40, 1.7) * 76 + Math.sin(i * 0.5) * 2, f = Math.sin(i * 0.62); for (let y = 28; y < bot; y++) { g.fillStyle = y > bot - 2 ? '#e4bc58' : f > 0.35 ? '#c43448' : f < -0.35 ? '#5c1020' : '#8e1e30'; g.fillRect(x, y, 1, 1); } }
      P.column(g, 22, 26, 124, 11, '#94241e', { dragon: '#e8b850', stone: '#7a6a70' }); P.column(g, 287, 26, 124, 11, '#94241e', { dragon: '#e8b850', stone: '#7a6a70' });
      g.fillStyle = '#4a1814'; g.fillRect(18, 22, 284, 7); g.fillStyle = '#e0b650'; g.fillRect(18, 28, 284, 1); for (let x = 36; x < 284; x += 9) { g.fillStyle = '#2e6a68'; g.fillRect(x, 23, 7, 4); g.fillStyle = '#d4a442'; g.fillRect(x + 2, 24, 3, 2); g.fillStyle = '#8a2c22'; g.fillRect(x, 29, 1, 5); g.fillRect(x, 33, 5, 1); g.fillRect(x + 4, 29, 1, 5); }
      P.dougong(g, 14, 306, 18, '#2e6a68'); P.roof(g, 160, 19, 312, 17, { c: '#3c2c50', gold: '#d8a848', ridge: 214, lift: 9 });
      // 台面和台基的雕花板
      g.fillStyle = '#a86e48'; g.fillRect(12, 120, 296, 1); g.fillStyle = '#7e4e34'; g.fillRect(12, 121, 296, 3); g.fillStyle = '#2c140e'; g.fillRect(12, 124, 296, 1); g.fillStyle = '#48281c'; g.fillRect(16, 125, 288, 27);
      for (let x = 22; x < 296; x += 28) { g.fillStyle = '#2c140e'; g.fillRect(x, 128, 24, 20); g.fillStyle = '#7a4a30'; g.fillRect(x + 1, 129, 22, 18); g.fillStyle = '#54301e'; g.fillRect(x + 2, 130, 20, 16); g.fillStyle = '#c08a4c'; g.fillRect(x + 10, 132, 4, 12); g.fillRect(x + 6, 136, 12, 4); g.fillRect(x + 8, 134, 8, 8); g.fillStyle = '#54301e'; g.fillRect(x + 10, 136, 4, 4); g.fillStyle = '#ffd890'; g.fillRect(x + 11, 137, 2, 2); }
      P.lantern(g, 78, 44, '#e03c6c', true); P.lantern(g, 242, 44, '#e03c6c', true);
      // 台前是跟碎鏡長廊一樣的黑鏡地：整座戲台倒映在裡面，散著幾片碎鏡
      P.ditherGrad(g, 152, 180, ['#34224e', '#20143a', '#120b24']); P.flip(g, 152, 28, { a: 0.62, amp: 1, tint: '#1c1036', ta: 0.24, step: 2.4, seed: 5 }); g.fillStyle = '#9a86cc'; g.fillRect(0, 152, 320, 1);
      for (const y of [159, 168, 178]) { g.fillStyle = '#120a24'; g.fillRect(0, y, 320, 1); g.fillStyle = '#4a3a74'; g.fillRect(0, y + 1, 320, 1); } for (let i = -4; i <= 4; i++) BGX.line(g, 160 + i * 38, 153, 160 + i * 62, 180, '#1a1030', 1);
      for (let i = 0; i < 22; i++) { const x = Math.floor(R() * 314), y = 156 + Math.floor(R() * 21); g.fillStyle = '#0c0818'; g.fillRect(x, y + 1, 4, 1); g.fillStyle = i % 2 ? '#e4dcff' : '#a894dc'; g.fillRect(x, y, 3, 1); g.fillRect(x + 1, y - 1, 1 + (i % 2), 1); }
      return { L: [{ x: 78, y: 44, c: '#ff80a0', r: 14 }, { x: 242, y: 44, c: '#ff80a0', r: 14 }, { x: 160, y: 68, c: '#d0c0ff', r: 28 }], fx: ['fogPurple', 'dust'] };
    },

    // 鏡淵・千悔之間：什麼都沒有的紫黑夜裡，幾條鐵鍊吊著一面裂開的大銅鏡，鏡心在 (160, 83)
    // 每一塊碎片裡是同一個「如果那時候」：有人站在門口、有人撐傘在等、有人背對著背；掉下來的碎片飄在四周，腳下是黑的鏡面
    jy3(g, R) {
      const CX = 160, CY = 83, IX = 169, IY = 73, H = P.hash, N = P.vnoise, cl = (v) => P.clamp(v, 0, 0.99), rc = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      const px = (x, y, pal, t) => { g.fillStyle = P.pick(pal, cl(t), x, y); g.fillRect(x, y, 1, 1); }, GOLD = P.rampOf('#a88c50'), IRON = P.rampOf('#7c6c98');
      const TONE = [['#231c4c', '#44397c', '#6e62b0', '#a096dc', '#d2caf6', '#ffffff'], ['#3a1c44', '#6c3668', '#a45c90', '#d08cb4', '#f2c4d8', '#fff4fa'], ['#1a2a54', '#30508a', '#5480b8', '#8cb4dc', '#c8e0f4', '#ffffff'], ['#3c2440', '#6e4654', '#a87868', '#d8ac88', '#f6dcb4', '#fffaf0']];
      // 四面空空的：只有繞著鏡子慢慢轉的紫霧和一點一點的塵
      const dark = () => {
        P.ditherGrad(g, 0, 152, ['#070318', '#110828', '#1e103e', '#2c1a54']);
        for (let y = 0; y < 150; y++) for (let x = 0; x < 320; x++) { const d = Math.hypot(x - CX, (y - CY) * 1.15), a = Math.atan2(y - CY, x - CX) + d * 0.022, n = N(Math.cos(a) * d * 0.045 + 30, Math.sin(a) * d * 0.045 + 30, 7) * 0.7 + N(Math.cos(a) * d * 0.12 + 60, Math.sin(a) * d * 0.12 + 60, 8) * 0.3, v = (n - 0.44) * 3 - Math.abs(d - 92) / 150 + (N(x * 0.09, y * 0.16, 14) - 0.5) * 0.5; if (v > 0 && v * 16 > BAYER4[y & 3][x & 3]) rc(v > 0.62 ? '#54378c' : v > 0.34 ? '#3e2670' : '#2c1a56', x, y, 1, 1); }
        P.stars(g, R, 44, 140, '#9c84cc', '#e8dcff'); P.ditherGlow(g, CX, CY, 88, '#9a70e0', 0.36);
      };
      // 斜著拉的鐵鍊，一節正一節側，越遠越暗；sag 是中間垂多少
      const chain = (x0, y0, x1, y1, sag) => {
        const L = Math.hypot(x1 - x0, y1 - y0), at = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag];
        for (let s = 0; s < L; s++) { const u = s / L, [x, y] = at(u), [a, b] = at(Math.min(1, u + 0.02)), q = Math.hypot(a - x, b - y) || 1, nx = -(b - y) / q, ny = (a - x) / q, k = s % 9, li = u * 0.5; if (k < 5) { for (const d of k === 0 || k === 4 ? [-1, 0, 1] : [-2, 2]) px(Math.round(x + nx * d), Math.round(y + ny * d), IRON, (d < 0 ? 0.82 : d ? 0.36 : 0.56) - li); } else { px(Math.round(x), Math.round(y), IRON, 0.9 - li); px(Math.round(x + nx), Math.round(y + ny), IRON, 0.3 - li * 0.4); } }
      };
      // 掉下來的碎片：四、五個角，左上一道亮邊、右下看得到厚度
      const shard = (cx, cy, r, s) => {
        const n = 4 + (s % 2), V = Array.from({ length: n }, (_, i) => { const a = (i + H(i, s, 1) * 0.6) / n * Math.PI * 2 + s, q = r * (0.62 + H(i, s, 2) * 0.5); return [cx + Math.cos(a) * q * 0.8, cy + Math.sin(a) * q]; });
        const inn = (x, y) => { let k = false; for (let i = 0, j = n - 1; i < n; j = i++) { const [xi, yi] = V[i], [xj, yj] = V[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) k = !k; } return k; }, pal = TONE[s % 4];
        for (let y = Math.floor(cy - r) - 2; y <= cy + r + 3; y++) for (let x = Math.floor(cx - r) - 2; x <= cx + r + 3; x++) { if (inn(x, y)) { const e = !inn(x - 1, y) || !inn(x, y - 1), w = ((x - cx) * 0.8 + (y - cy) * 0.9 + s * 3) / r; rc(e ? pal[5] : P.pick(pal, cl(0.4 + (Math.abs(((w + 9) % 1.5) - 0.7) < 0.2 ? 0.34 : ((w + 9) % 1.5) < 0.16 ? 0.24 : 0) - (y - cy) / r * 0.2), x, y), x, y, 1, 1); } else if (inn(x - 1, y - 1) || (r > 7 && inn(x - 2, y - 2))) rc(inn(x - 1, y - 1) ? pal[1] : pal[0], x, y, 1, 1); }
      };
      // 鏡面：從 (169, 73) 那一下裂開，八道往外的裂縫、兩圈橫的；每一塊的亮度、顏色、反光都錯開
      const cut = [0.15, 0.95, 1.7, 2.42, 3.2, 4.0, 4.65, 5.5], cell = (x, y) => { if (Math.hypot(x - CX, y - CY) >= 43) return -1; const r = Math.hypot(x - IX, y - IY), a = (Math.atan2(y - IY, x - IX) + Math.PI * 2) % (Math.PI * 2); let k = 7; for (let i = 0; i < 8; i++) { if (a < cut[i] + (N(r * 0.11, i * 9, 3) - 0.5) * 0.55) { k = i; break; } } const r1 = 10 + H(k, 1, 6) * 5 + Math.sin(a * 5) * 1.5, r2 = 27 + H(k, 2, 6) * 7 + Math.sin(a * 3 + k) * 2; return (k % 8) * 3 + (r < r1 ? 0 : r < r2 ? 1 : 2); };
      const GONE = [2, 13], hue = (c) => [0, 2, 1, 0, 3, 2, 0, 1][(c * 5 + (c >> 2)) % 8];
      const glass = () => {
        const box = {}; for (let y = 40; y < 127; y++) for (let x = 117; x < 204; x++) { const c = cell(x, y); if (c < 0) continue; const b = box[c] || (box[c] = { n: 0, x: 0, y: 0, p: [] }); b.n++; b.x += x; b.y += y; b.p.push([x, y]); }
        // 碎片裡的人影：十二乘十八格的小人壓成一個影子，左邊勾一線光
        const memo = PX.canvas(320, 180), m = memo.getContext('2d', { willReadFrequently: true }), who = ['lian', 'mo', 'yan', 'xuan', 'qing', 'shan', 'moyu', 'jiu'];
        const man = (x, y, i, c, hi, h) => { const sp = getCharSprite(LOOKS[who[i % 8]]).idle, t = PX.canvas(12, 18), q = t.getContext('2d'); for (const [d, col] of [[-1, hi], [0, c]]) { q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 12, 18); q.drawImage(sp, 0, 0, 12, 18, 0, 0, 12, 18); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, 12, 18); m.drawImage(t, 0, 0, 12, h || 18, Math.round(x) - 6 + d, Math.round(y) - (h || 18), 12, h || 18); } };
        const mr = (c, x, y, w, h) => { m.fillStyle = c; m.fillRect(Math.round(x), Math.round(y), w, h); };
        const SC = [
          (x, y, p) => { mr(p[4], x - 3, y - 13, 11, 21); mr(p[5], x - 1, y - 11, 7, 19); mr(p[1], x + 2, y - 13, 1, 21); man(x - 6, y + 9, 0, p[0], p[4]); },   // 站在門口，沒有進去
          (x, y, p) => { for (let i = -9; i <= 9; i++) mr(p[1], x + i, y - 11 - Math.round(Math.sqrt(90 - i * i) * 0.7), 1, 2 + Math.round(Math.sqrt(90 - i * i) * 0.4)); mr(p[1], x + 3, y - 14, 1, 16); man(x - 1, y + 10, 1, p[0], p[4]); for (let i = 0; i < 16; i++) mr(p[4], x - 16 + H(i, 1, 4) * 32, y - 16 + H(i, 2, 4) * 26, 1, 3); },   // 撐著傘等
          (x, y, p) => { man(x - 8, y + 9, 2, p[0], p[4]); man(x + 8, y + 9, 3, p[0], p[4]); mr(p[5], x, y - 8, 1, 17); },   // 背對著背
          (x, y, p) => { mr(p[1], x + 1, y + 1, 13, 2); mr(p[1], x + 3, y + 3, 1, 6); mr(p[1], x + 11, y + 3, 1, 6); mr(p[5], x + 7, y - 4, 2, 4); P.ditherGlow(m, x + 8, y - 3, 9, p[5], 0.7); man(x - 6, y + 9, 4, p[0], p[4]); },   // 一盞燈、一個人
          (x, y, p) => { P.bough(m, x + 7, y + 10, 25, p[0], { seed: 4, depth: 3 }); man(x - 7, y + 10, 5, p[0], p[4]); }];   // 枯掉的樹下
        let k = 0; for (const id of Object.keys(box).map(Number).sort((a, b) => box[b].n - box[a].n)) {
          const b = box[id], pal = TONE[hue(id)], o = H(id, 3, 5), cx = b.x / b.n, cy = b.y / b.n, gone = GONE.includes(id); let q = null;
          if (!gone && b.n > 150 && k < 7) { m.clearRect(0, 0, 320, 180); mr(pal[1], cx - 22, cy + 8, 44, 20); mr(pal[3], cx - 22, cy + 8, 44, 1); SC[k % 5](cx, cy, pal); k++; q = m.getImageData(0, 0, 320, 180).data; }
          for (const [x, y] of b.p) { const w = (x + y * 0.62 + o * 60) % 34, i = (y * 320 + x) * 4; if (gone) { rc(P.pick(['#05020e', '#0e0624', '#1c0f3c'], cl(0.3 + (y - cy) / 26 + (x - cx) / 40), x, y), x, y, 1, 1); continue; } if (q && q[i + 3] > 128) { rc(`rgb(${q[i]},${q[i + 1]},${q[i + 2]})`, x, y, 1, 1); continue; } px(x, y, pal, 0.4 + o * 0.26 + (w < 5 ? 0.3 : w > 8 && w < 10 ? 0.24 : 0) - (y - CY) / 260 - (Math.hypot(x - CX, y - CY) > 40 ? 0.24 : 0)); }
        }
        for (let y = 40; y < 127; y++) for (let x = 117; x < 204; x++) { const c = cell(x, y); if (c < 0) continue; const a = cell(x + 1, y), b = cell(x, y + 1); if ((a >= 0 && a !== c) || (b >= 0 && b !== c)) { rc('#150b30', x, y, 1, 1); if (cell(x - 1, y) === c && !GONE.includes(c)) rc('#ffffff', x - 1, y, 1, 1); } }
        for (const [a, l] of [[0, 7], [0.8, 5], [1.6, 7], [2.4, 4], [3.1, 8], [3.9, 5], [4.7, 7], [5.5, 5]]) for (let i = 0; i < l; i++) rc(i < 3 ? '#ffffff' : '#e4d8ff', IX + Math.cos(a) * i, IY + Math.sin(a) * i, 1, 1);
      };
      // 鏡框：八瓣的菱花銅框，一圈捲草紋，八顆珠子；左上受光，右下在暗處
      const frame = () => {
        for (let y = 20; y < 147; y++) for (let x = 96; x < 225; x++) {
          const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy); if (d < 42.5 || d > 60) continue; const a = Math.atan2(dy, dx), ro = 51.4 + 5 * Math.pow(Math.abs(Math.cos(a * 4)), 0.62), k = d - 42.5, o = ro - d; if (o < 0) { if (o > -1.3) rc('#0a0520', x, y, 1, 1); continue; }
          if (Math.abs(a + 0.62 + (N(d * 0.3, 1, 2) - 0.5) * 0.12) < 0.03 || Math.abs(a - 2.1 + (N(d * 0.3, 5, 2) - 0.5) * 0.1) < 0.02) { rc('#0c0620', x, y, 1, 1); continue; }
          // 由外到內：外緣一道圓稜、暗溝、一格一格的回紋、暗溝、內緣一道稜
          const li = -(dx * 0.62 + dy * 0.78) / d, w = (a + Math.PI) / (Math.PI * 2) * 64, q = w - Math.floor(w), r = d - 45.5, old = N(x * 0.11, y * 0.11, 12) > 0.62;
          let t = o < 1.3 ? 0.62 + li * 0.44 : o < 2.6 ? 0.5 + li * 0.3 : o < 3.4 || (k > 2 && k < 3) ? 0.02 : k <= 2 ? 0.52 - li * 0.46 : null; if (t === null) t = (q < 0.16 ? 0.12 : r < 1 ? 0.72 : Math.floor(w) % 2 ? (q > 0.5 && r > 2 && r < 3.4 ? 0.14 : 0.6) : (q < 0.62 && r > 2 && r < 3.4 ? 0.14 : 0.5)) + li * 0.32;
          px(x, y, old && t > 0.1 ? P.rampOf('#5c7c88') : GOLD, t + (N(x * 0.35, y * 0.35, 5) - 0.5) * 0.14);
        }
        for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2, x = Math.round(CX + Math.cos(a) * 49), y = Math.round(CY + Math.sin(a) * 49); BGX.disc(g, x, y, 3, GOLD[1]); BGX.disc(g, x, y, 3, GOLD[4]); BGX.disc(g, x, y, 2, '#1c0c3c'); BGX.disc(g, x, y, 1, '#8c6cd8'); rc('#f0e4ff', x - 1, y - 1, 1, 1); rc('#c4a8ff', x, y - 1, 1, 1); }
        // 頂上的雲頭和吊環
        for (const [x, y, r] of [[-9, -55, 4], [9, -55, 4], [0, -59, 6]]) { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); for (let i = -w; i <= w; i++) px(CX + x + i, CY + y + j, GOLD, 0.6 - (i + j * 1.3) / r * 0.24 - (i * i + j * j > (r - 1) * (r - 1) ? 0.3 : 0)); } rc(GOLD[0], CX + x - 1, CY + y - 1, 2, 2); rc(GOLD[5], CX + x - 2, CY + y - 2, 1, 1); }
      };

      dark(); chain(158, -2, 160, 20, 0); chain(162, -2, 160, 20, 0);
      for (const [a, x, y, s] of [[-2.55, -6, 6, 9], [-0.6, 326, 14, 9], [2.75, -6, 112, 15], [0.38, 326, 118, 15]]) chain(CX + Math.cos(a) * 54, CY + Math.sin(a) * 54, x, y, s);
      frame(); glass();
      for (const [x, y, r, s] of [[34, 46, 12, 1], [70, 102, 9, 6], [92, 26, 8, 3], [18, 88, 6, 4], [58, 18, 4, 2], [106, 132, 5, 5], [230, 30, 9, 8], [272, 88, 13, 9], [292, 40, 8, 6], [304, 126, 6, 3], [246, 62, 4, 4], [214, 122, 7, 7], [226, 138, 4, 2], [206, 141, 3, 5], [252, 134, 3, 1], [84, 62, 3, 7], [126, 144, 3, 4]]) shard(x, y, r, s);
      // 腳下是一整片黑的鏡面：照得出上面的大鏡子，踩過的地方一圈一圈的光
      P.ditherGrad(g, 150, 180, ['#24154a', '#160c30', '#0c0620']); P.flip(g, 150, 30, { a: 0.86, amp: 1.5, tint: '#1a0e3c', ta: 0.24, seed: 3, step: 2.3 });
      for (let x = 0; x < 320; x++) { const t = 0.9 - Math.abs(x - CX) / 170 + (N(x * 0.06, 1, 3) - 0.5) * 0.4; if (t * 16 > BAYER4[2][x & 3]) rc(t > 0.7 ? '#d8c4ff' : '#7a5cb0', x, 150, 1, 1); }
      for (const [rx, ry, c] of [[54, 5, '#8468c0'], [92, 9, '#5c449a'], [134, 14, '#43307c']]) for (let i = 0; i < 260; i++) { const a = i / 260 * Math.PI * 2, x = Math.round(CX + Math.cos(a) * rx), y = Math.round(161 + Math.sin(a) * ry); if (y > 151 && y < 180 && N(a * 5, rx, 2) > 0.4) rc(c, x, y, 1, 1); }
      for (let i = 0; i < 20; i++) { const x = 8 + H(i, 1, 12) * 304, y = 156 + H(i, 2, 12) * 22, w = 1 + Math.floor(H(i, 3, 12) * 3); rc('#0a0520', x, y + 1, w + 1, 1); rc(TONE[i % 4][3], x, y, w, 1); rc('#ffffff', x, y - 1, 1, 1); }
      return { L: [{ x: CX, y: CY, c: '#e0c8ff', r: 34 }], fx: ['fogPurple', 'wisps'] };
    },

    // 鏡淵(深層)・無鏡之境（原 OLD -> 全新獨立空靈白霧鏡湖之境）
    jy4(g, R) {
      P.ditherGrad(g, 0, 128, ['#8088b0', '#a4acce', '#c8cee6', '#e4e8f4', '#f4f6fc']);
      P.ditherGlow(g, 160, 78, 84, '#ffffff', 0.5);
      // 一層淡過一層的水墨遠山，山裡有小亭
      P.peaks(g, R, 126, 60, '#c4cae0', { lit: '#dfe4f2', dark: '#adb4d0', mist: '#f4f6fc', mistH: 34, mistA: 0.6, sharp: 1.8, count: 4 });
      P.peaks(g, R, 127, 34, '#a8b0cc', { lit: '#c8cee2', dark: '#8c94b6', mist: '#f4f6fc', mistH: 20, mistA: 0.6, count: 5, trees: true, pavilion: true });
      // 白日：沒有鏡子，只有一圈淡淡的光暈
      for (const [r, c] of [[42, '#d8dcf0'], [41, '#ffffff'], [30, '#e8eaf8']]) P.pxRing(g, 160, 78, r, r, 0, c);
      BGX.disc(g, 160, 78, 19, '#eef0fa'); BGX.disc(g, 160, 78, 18, '#ffffff');
      for (const [x, y, w] of [[96, 74, 66], [150, 88, 60], [20, 40, 74], [226, 32, 80]]) P.cloud(g, x, y, w, 12, '#ffffff', '#eceff8', '#ccd2e6');
      // 浮在空中的小石島
      const pal = ['#7078a0', '#8890b4', '#a4acca', '#bcc4dc', '#d8deee', '#ffffff'];
      for (const [a, b, y, d, s] of [[36, 70, 74, 18, 2], [256, 284, 62, 16, 3], [286, 308, 96, 11, 4], [78, 94, 104, 9, 5]]) { P.isle(g, a, b, y, d, pal, { seed: s, th: 0, cw: 7, ch: 8 }); P.pine(g, (a + b) / 2, y + 2, d + 2, '#7c8cac'); }
      g.fillStyle = '#ffffff'; g.fillRect(0, 127, 320, 2);
      P.ditherGrad(g, 129, 180, ['#dce0f0', '#c4cadf', '#aeb6d2', '#9aa4c6']);
      g.save(); try { g.globalAlpha = 0.5; for (let y = 130; y < 152; y++) for (let x = 0; x < 320; x++) { const v = P.vnoise(x * 0.05, 1, 3) * 20 + 2; if (y - 129 < v && (y & 1)) { g.fillStyle = '#a8b0cc'; g.fillRect(x, y, 1, 1); } } } finally { g.restore(); }
      for (const [y, w] of [[134, 30], [138, 24], [142, 34], [147, 20], [153, 28], [160, 18]]) { g.fillStyle = '#ffffff'; g.fillRect(160 - w / 2 + (y % 3), y, w, 1); }
      for (const [x, y, w] of [[76, 164, 34], [248, 158, 40], [40, 140, 22], [290, 146, 24], [180, 172, 30]]) { P.pxRing(g, x, y, w / 2, 3, 0, '#ffffff'); P.pxRing(g, x, y + 1, w / 2 - 3, 2, 0, '#9aa2c4'); }
      // 白蓮：荷葉貼著水面，花開在中間
      const lotus = (x, y, s) => { for (const [dx, w] of [[-s * 1.7, s * 1.3], [s * 1.6, s * 1.4], [0, s * 1.8]]) for (let dy = -Math.ceil(s * 0.4); dy <= s * 0.4; dy++) { const hw = Math.round(w * Math.sqrt(Math.max(0, 1 - Math.pow(dy / (s * 0.45), 2)))); g.fillStyle = dy < 0 ? '#8ca8b0' : '#7490a4'; g.fillRect(Math.round(x + dx - hw), Math.round(y + 2 + dy), hw * 2, 1); } for (const [a, l, c] of [[-0.95, 1.25, '#d4d8ee'], [0.95, 1.25, '#d4d8ee'], [-0.5, 1.4, '#f0f0fa'], [0.5, 1.4, '#f0f0fa'], [0, 1.5, '#ffffff']]) for (let k = 0; k < s * l; k++) { const u = k / (s * l), ww = Math.max(1, Math.round(Math.sin(u * Math.PI * 0.9 + 0.3) * s * 0.42)); g.fillStyle = u > 0.8 ? '#e8b8d4' : c; g.fillRect(Math.round(x + Math.sin(a) * k - ww / 2), Math.round(y - Math.cos(a) * k), ww, 1); } g.fillStyle = '#f0d890'; g.fillRect(Math.round(x) - 1, Math.round(y - s * 0.4), 2, 2); };
      lotus(28, 146, 6); lotus(62, 141, 4); lotus(268, 147, 6); lotus(300, 142, 5); lotus(120, 146, 4); lotus(210, 142, 4); lotus(236, 148, 5);
      P.terrace(g, 154, '#b4bad2', { hz: 106, seed: 8 });   // 鏡湖邊的白石岸
      return { L: [{ x: 160, y: 78, c: '#ffffff', r: 34 }], fx: ['sparkles', 'fog'] };
    },

    // 終局迴廊・朱門長廊：一排朱漆門，每一扇都開了一條縫，縫裡全是同一個早晨（同一張小圖貼五次）；第四扇燒過，裡面只剩餘燼
    // 牆後面的星空裡還有一排一排更小的門，望不到頭。門的位置 x = 16 + 52i、燈籠的位置跟 art-08 的 LIVE.jl1 對著
    jl1(g, R) {
      const H = P.hash, N = P.vnoise, cl = (v) => P.clamp(v, 0, 0.99), rc = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
      const px = (x, y, pal, t) => { g.fillStyle = P.pick(pal, cl(t), x, y); g.fillRect(x, y, 1, 1); }, RED = P.rampOf('#98302f'), CHAR = P.rampOf('#3a2a26'), GOLD = P.rampOf('#c89440'), STONE = P.rampOf('#6c5e88');
      P.ditherGrad(g, 0, 142, ['#080616', '#150e2e', '#261a48', '#3c2a62']);
      for (let y = 0; y < 100; y++) for (let x = 0; x < 320; x++) { const u = y - 58 + (x - 160) * 0.16, v = N(x * 0.03, y * 0.05, 5) * 0.7 + N(x * 0.1, y * 0.14, 6) * 0.3 - 0.36 - Math.abs(u) / 90; if (v * 34 > BAYER4[y & 3][x & 3]) rc(v > 0.3 ? '#5c3e8c' : '#3c2a68', x, y, 1, 1); }
      P.stars(g, R, 62, 70, '#d8c8ff', '#ffe8b8');
      // 遠處的門：一排比一排小、一排比一排淡，縫裡也都是早晨
      for (let i = 0; i < 21; i++) P.farDoor(g, Math.round(-6 + i * 16 + (i % 2)), Math.round(40 - Math.abs(i - 10) * 0.8), 12, '#3e2e68', '#b88c80'); for (let i = 0; i < 15; i++) P.farDoor(g, Math.round(-4 + i * 22.6), Math.round(60 - Math.abs(i - 7) * 1.1), 18, '#5a3c74', '#f0bc80'); for (let i = 0; i < 9; i++) P.farDoor(g, Math.round(-10 + i * 40), Math.round(90 - Math.abs(i - 4) * 1.6), 29, '#743c62', '#ffcc88');
      P.mistBand(g, 62, 96, '#5c4488', 0.34, 'bell');
      // 門跟門中間的牆：暗紫的灰牆、牆頭壓瓦、牆腳石
      P.plaster(g, 0, 90, 320, 140, '#5a4a78', { seed: 12, eave: 7, damp: 9, dampC: '#3c3660', brick: '#6c4a68' }); P.tiles(g, -4, 324, 82, 90, '#443a68', { inset: 0, curl: 0, seed: 3, pitch: 5 }); rc('#1a1230', 0, 91, 320, 1); for (let y = 133; y < 141; y++) for (let x = 0; x < 320; x++) px(x, y, STONE, y === 133 ? 0.8 : (x + (y > 136 ? 6 : 0)) % 13 === 0 || y === 137 ? 0.1 : 0.4 + (H((x + (y > 136 ? 6 : 0)) / 13 | 0, y > 136 ? 1 : 0, 4) - 0.5) * 0.3);
      // 那個早晨：天剛亮，太陽在山坳上，客棧的屋頂、村口的路
      const dawn = PX.canvas(16, 74), q = dawn.getContext('2d'); for (let y = 0; y < 74; y++) for (let x = 0; x < 16; x++) { const m1 = 34 + Math.abs(x - 9) * 0.9 + N(x * 0.5, 1, 3) * 3, m2 = 46 + N(x * 0.4, 7, 3) * 5, rd = 3 + (y - 52) * 0.24; q.fillStyle = y > 52 ? (Math.abs(x - 8 + Math.sin(y * 0.14) * 2) < rd ? P.pick(['#c89c68', '#f0d098', '#fff0c8'], cl(0.7 - (y - 52) / 50), x, y) : P.pick(['#4c7a4a', '#7ca858', '#b8d078'], cl(0.8 - (y - 52) / 34 + (H(x, y, 2) - 0.5) * 0.4), x, y)) : y > m2 ? P.pick(['#6c9a68', '#98bc78'], cl(0.7 - (y - m2) * 0.08), x, y) : y > m1 ? P.pick(['#8c9cb8', '#c0b8bc'], cl(0.8 - (y - m1) * 0.06), x, y) : P.pick(['#88b8e4', '#b8d4e8', '#f8e0b8', '#ffeeba'], cl(y / 38), x, y); q.fillRect(x, y, 1, 1); }
      for (let j = -5; j <= 5; j++) for (let k = -5; k <= 5; k++) { const d = Math.hypot(j, k); if (d < 3.5 || (d < 5.3 && (j + k) % 2 === 0)) { q.fillStyle = d < 3.5 ? '#ffffff' : '#fffbe0'; q.fillRect(9 + k, 27 + j, 1, 1); } } for (const [c, x, y, w, h] of [['#5c3c44', 1, 45, 7, 2], ['#7c5058', 2, 44, 5, 1], ['#f0dcc0', 2, 47, 5, 5], ['#c04838', 4, 48, 1, 4]]) { q.fillStyle = c; q.fillRect(x, y, w, h); }
      const gate = (i) => {
        const x = 16 + i * 52, h = 76 + (i % 2) * 8, top = 140 - h, burnt = i === 3, W = burnt ? CHAR : RED, y0 = top + 6;
        rc('#0c0614', x - 4, top - 2, 40, h + 2); rc('#08040c', x + 1, y0, 30, 134 - top);
        // 門柱、門楣、門簪
        for (let y = top - 2; y < 139; y++) for (const [a, w] of [[-3, 5], [30, 5]]) for (let k = 0; k < w; k++) px(x + a + k, y, W, 0.84 - k * 0.17 + (N(k * 0.6, y * 0.12, i + a) - 0.5) * 0.24); for (let y = top - 2; y < y0; y++) for (let k = -3; k < 35; k++) px(x + k, y, W, (y === top - 2 ? 0.92 : y === y0 - 1 ? 0.12 : 0.56) + (N(k * 0.16, y, i) - 0.5) * 0.2);
        for (const k of [6, 13, 19, 26]) { rc(burnt ? '#1c1210' : GOLD[1], x + k - 1, top, 3, 3); rc(burnt ? '#54403a' : GOLD[4], x + k - 1, top, 2, 2); } for (const a of [-5, 29]) { rc(STONE[1], x + a, 133, 9, 7); rc(STONE[3], x + a, 133, 8, 5); rc(STONE[5], x + a, 133, 8, 1); }
        if (!burnt) {
          g.drawImage(dawn, 1, 0, 14, 74 - (i % 2 ? 0 : 8), x + 9, y0, 14, 74 - (i % 2 ? 0 : 8));
          // 兩片門往裡推開：靠裡面那一頭短一點，門板上五排門釘、一個門環，縫邊被晨光照亮
          for (const s of [0, 1]) for (let k = 0; k < 8; k++) { const xx = s ? x + 30 - k : x + 1 + k, a = Math.round(k * 0.5), b = Math.round(k * 0.3); for (let y = y0 + a; y < 137 - b; y++) { const v = (y - y0) % 13; px(xx, y, RED, (s ? 0.3 : 0.6) - k * 0.03 + (k === 3 ? -0.2 : 0) + (N(k * 0.9, y * 0.08, i * 3 + s) - 0.5) * 0.3 + (v === 0 ? 0.2 : v === 1 ? -0.2 : 0)); if ((k === 1 || k === 5) && v === 6) rc(GOLD[k === 1 ? 4 : 3], xx, y, 1, 2); } if (k === 7) rc('#ffe6a4', xx, y0 + a, 1, 137 - b - y0 - a); }
          for (const xx of [x + 6, x + 24]) { rc(GOLD[1], xx - 1, 98, 4, 5); rc(GOLD[4], xx - 1, 98, 3, 4); rc('#7a2424', xx, 100, 1, 2); }
        } else {
          // 燒掉的那一扇：門板炭化、破了一個大洞，洞裡還有火光
          for (let y = y0; y < 137; y++) for (let k = 1; k < 31; k++) { const d = Math.hypot((k - 17) / 11, (y - 98) / 25) + (N(k * 0.4, y * 0.2, 9) - 0.5) * 0.7, pl = k === 15 || k === 16 || k % 5 === 0; if (d < 0.62) { px(x + k, y, ['#12040a', '#3a0c10', '#7c1e14', '#c8481c'], (y - 78) / 62 + (N(k * 0.3, y * 0.2, 2) - 0.5) * 0.5); continue; } const ember = d < 0.76; if (ember) { px(x + k, y, ['#a02c10', '#f0701c', '#ffc858'], N(k * 0.8, y * 0.7, 4)); continue; } px(x + k, y, CHAR, (pl ? 0.06 : 0.42) + (N(k * 0.7, y * 0.16, 7) - 0.5) * 0.5); if (H(k, y, 5) > 0.985) rc('#ff9038', x + k, y, 1, 1); }
          P.ditherGlow(g, x + 16, 104, 22, '#ff5c20', 0.36);
        }
        for (let y = 136; y < 140; y++) for (let k = 1; k < 31; k++) px(x + k, y, W, (y === 136 ? 0.95 : 0.3) + (N(k * 0.2, y, 5) - 0.5) * 0.2); rc('#0c0614', x - 4, 140, 40, 1);
        P.roof(g, x + 16, top - 1, 48, 10, { c: burnt ? '#2e2422' : '#5c3444', gold: burnt ? '#54402e' : '#e0b04c', ridge: 26, lift: 4, pearl: false });
      };
      P.slabs(g, 140, '#453868', { hz: 88, vx: 160, rowH: 13, tileW: 44, seed: 4, crack: 0.3 });
      for (let i = 0; i < 6; i++) gate(i);
      // 門縫裡的晨光落在石板上，一條一條；燒過的那扇只有一點紅
      for (let i = 0; i < 6; i++) { const cx = 32 + i * 52; for (let y = 141; y < 172; y++) { const u = (y - 141) / 31, w = 7 + u * 9; for (let x = Math.round(cx - w - u * 5); x < cx + w - u * 5; x++) if ((1 - u) * (1 - Math.abs(x - cx + u * 5) / w * 0.5) * 15 > BAYER4[y & 3][x & 3]) rc(i === 3 ? (u < 0.4 ? '#8c3428' : '#5c2c4c') : u < 0.22 ? '#ffe0a0' : u < 0.5 ? '#d0a070' : '#84648c', x, y, 1, 1); } }
      for (let i = 0; i < 26; i++) { const x = 172 + H(i, 1, 8) * 36, y = 142 + H(i, 2, 8) * 12; rc(i % 5 ? '#1a1018' : '#ff8030', x, y, 1 + (i % 3), 1); }   // 門前的炭屑
      for (let i = 0; i < 6; i++) { if (i === 3) continue; const x = 16 + i * 52, y = 140 - 76 - (i % 2) * 8 + 14; for (const lx of [x - 6, x + 38]) if (lx > 4 && lx < 314 && (i !== 2 || lx < x) && (i !== 4 || lx > x)) P.lantern(g, lx, y, '#f0a838', true); }
      return { L: [{ x: 54, y: 78, c: '#ffb040', r: 12 }, { x: 188, y: 100, c: '#ff5824', r: 16 }, { x: 270, y: 70, c: '#ffb040', r: 12 }], fx: ['sparkles', 'dust'] };
    },

    // 終局迴廊・長桌：走廊中間一張望不到頭的長桌，一直鋪進盡頭的光裡，每一輪來過的客人半透明地坐在兩邊，菜一道接一道
    // 右邊最近的那個位子每一輪都空著：桌上擺好一副碗筷，椅面積了一層細砂（story-04 的「空著的位子」）
    // 整張圖照同一個消失點 (160, 60) 往裡縮：柱子、燈籠、格扇、桌子、人都用 z（1 是最近的那一排，越大越遠）算位置和大小
    jl2(g, R) {
      const VX = 160, HZ = 60, FL = 94, TOP = 78, CE = 104, H = P.hash, N = P.vnoise, cl = (v) => P.clamp(v, 0, 0.99), rc = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
      const RED = P.rampOf('#8e3436'), WOOD = P.rampOf('#5c342c'), GOLD = P.rampOf('#c08c40'), CLOTH = P.rampOf('#a42c38'), BLUE = P.rampOf('#2c5058'), FOG = ['#6c4038', '#a86c4c', '#e0ac74', '#ffe4b0', '#fff8e4'];
      // 越遠越被盡頭的光蓋過去
      const px = (x, y, pal, t, z) => { const f = (z - 2) / 7; g.fillStyle = f > 0 && f * 16 > BAYER4[y & 3][x & 3] ? P.pick(FOG, cl((f - 0.1) * 1.05 + (t - 0.5) * 0.3), x, y) : P.pick(pal, cl(t), x, y); g.fillRect(x, y, 1, 1); };
      // 天花、地板、兩邊的格扇牆：一格一格算它在走廊裡的哪個地方
      const hall = () => {
        for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
          const dx = Math.abs(x + 0.5 - VX), dy = y + 0.5 - HZ, zw = 156 / Math.max(0.5, dx), zc = dy < 0 ? CE / -dy : 99, zf = dy > 0 ? FL / dy : 99, z = Math.min(zw, zc, zf, 60);
          if (z === zw) {   // 格扇：上半格子、中間一條雕花、下半裙板
            const v = (dy * z + CE) / (CE + FL), q = (z * 3.2) % 1, w = 1 / (3.2 * z * z / 156 + 0.0001), e = Math.min(q, 1 - q) * w; let t = 0.42, pal = WOOD;
            if (e < 1.2) t = 0.12; else if (e < 2.4) t = 0.66; else if (v < 0.16) { pal = BLUE; t = 0.4 + (v > 0.13 ? 0.4 : 0); } else if (v < 0.64) { const a = (q * 7) % 1, b = (v * 26) % 1; t = a < 0.2 || b < 0.2 ? 0.52 : 0.08; if (t < 0.1 && N(z * 3, v * 9, 4) > 0.56) { pal = GOLD; t = 0.24; } } else if (v < 0.7) { pal = GOLD; t = 0.3 + ((q * 12) % 1 < 0.5 ? 0.2 : 0); } else t = q > 0.16 && q < 0.84 && v > 0.74 && v < 0.93 ? 0.28 + (v < 0.755 ? -0.2 : 0) : 0.5;
            px(x, y, pal, t + (N(z * 6, v * 20, 6) - 0.5) * 0.18 - (x > VX ? 0.08 : 0), z);
          } else if (z === zc) {   // 天花：一格一格的藻井，格子裡畫一朵花
            const X = dx * z, a = (X / 30) % 1, b = (z * 2.6) % 1, k = Math.min(a, 1 - a) * 30 / z, l = Math.min(b, 1 - b) * CE / (2.6 * z * z); const edge = k < 1.2 || l < 1.2, d = Math.hypot(a - 0.5, b - 0.5);
            px(x, y, edge ? GOLD : d < 0.16 ? RED : BLUE, edge ? 0.34 : d < 0.16 ? 0.5 : d < 0.26 ? 0.44 : 0.14, z);
          } else {   // 地板：往消失點收的長木板，中間鋪一條紅毯
            const X = (x + 0.5 - VX) * z, rug = Math.abs(X) < 74, a = ((X + 800) / 17) % 1, k = Math.min(a, 1 - a) * 17 / z, id = Math.floor((X + 800) / 17), b = (z * 1.7 + H(id, 1, 5)) % 1, l = b * FL / (1.7 * z * z);
            if (rug) { const e = 74 - Math.abs(X), pat = ((X + 900) % 20 + 20) % 20, c = Math.abs(pat - 10) / 10 + Math.abs(((z * 5.4) % 1) - 0.5) * 2; px(x, y, e < 7 && e > 4 ? GOLD : CLOTH, (e < 4 ? 0.12 : e < 7 ? 0.42 : c < 0.42 ? 0.5 : 0.28) + (N(x * 0.3, y * 0.5, 3) - 0.5) * 0.2, z); }
            else px(x, y, WOOD, (k < 0.7 || l < 0.8 ? 0.1 : 0.42 + (H(id, Math.floor(z * 1.7 + H(id, 1, 5)), 6) - 0.5) * 0.24) + (N(X * 0.6, z * 14, 7) - 0.5) * 0.3, z);
          }
        }
      };
      // 朱漆柱：上下箍金，柱腳一塊石頭
      const post = (s, z) => { const w = 15 / z, x0 = Math.round(VX + s * 118 / z - w / 2), y1 = Math.round(HZ + FL / z), y0 = Math.max(0, Math.round(HZ - CE / z)); for (let y = y0; y < y1; y++) for (let i = 0; i < Math.round(w); i++) { const u = (i + 0.5) / w, v = (y - HZ) * z, band = (v > -84 && v < -78) || (v > 78 && v < 83); px(x0 + i, y, band ? GOLD : RED, (u < 0.14 ? 0.5 : u < 0.38 ? 0.84 : u < 0.62 ? 0.5 : u < 0.86 ? 0.28 : 0.1) + (N(i * 0.5, y * 0.09, z * 9) - 0.5) * 0.16, z); } const h = Math.max(1, Math.round(5 / z)); for (let j = 0; j < h; j++) for (let i = -Math.round(2 / z); i < w + 2 / z; i++) px(Math.round(x0 + i), y1 - h + j, P.rampOf('#8c7c78'), j ? 0.36 : 0.76, z); };
      // 一對大紅燈籠
      const lamp = (s, z) => { const x = VX + s * 64 / z, y = HZ - 46 / z, r = 9 / z, top = Math.max(0, HZ - CE / z); rc('#2a1618', x, top, 1, y - r - top); if (z < 4) P.ditherGlow(g, Math.round(x), Math.round(y), Math.round(26 / z), '#ff8c50', 0.42); for (let j = -Math.round(r); j <= Math.round(r); j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / (r + 0.6)) ** 2)) * r * 1.16); for (let i = -w; i <= w; i++) { const d = Math.hypot(i / (r * 1.2), j / r), rib = r > 4 && Math.abs(i) % 3 === 2; g.fillStyle = d < 0.4 ? (rib ? '#ffc870' : '#fff0b0') : d < 0.72 ? (rib ? '#e05838' : '#ff8c4c') : rib ? '#a02428' : '#d03c34'; g.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1); } } if (r > 1.6) { rc('#e8b850', x - r * 0.5, y - r - 1, r + 1, r > 4 ? 2 : 1); rc('#b07c34', x - r * 0.5, y + r + 1, r + 1, r > 4 ? 2 : 1); rc('#e0503c', x, y + r + 2, 1, 7 / z); } };
      // 客人：挑一種客人的樣子，蓋上一層淡淡的藍，越遠越透明；坐在凳子上，靠桌子那一邊被桌子遮住
      const KS = ['scholar', 'farmer', 'lady', 'wanderer', 'taoist', 'merchant', 'traveler', 'official', 'kid', 'immortal'].filter((k) => GUEST_LOOK101[k]);
      const guest = (i) => { const T = GUEST_LOOK101[KS[i % KS.length]], A = T[Math.floor(H(i, 1, 7) * T.length)], one = (v, s, d) => (Array.isArray(v) ? v[Math.floor(H(i, s, 7) * v.length)] : v != null ? v : d), k = { skin: one(A.skin, 6, SKIN_TONES[0]), hair: one(A.hair, 2, '#2b2230'), style: one(A.style, 3, ['short']), cloth: one(A.cloth, 4, '#7a8aa0'), acc: one(A.acc, 5, '#c8a050'), accent: '#c8a050', pants: '#3a2a30', g: A.g }; if (A.fig) k.fig = A.fig; const c = PX.canvas(12, 18), q = c.getContext('2d'); q.drawImage(getCharSprite(k).idle, 0, 0, 12, 18, 0, 0, 12, 18); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.3; q.fillStyle = '#a8c0f8'; q.fillRect(0, 0, 12, 18); return c; };
      // 空著的那張凳子：看得到椅面，上面一層細砂，從邊上漏下幾粒
      const spare = (x, y, w) => {
        const SAND = P.rampOf('#d8a24c'); P.ditherGlow(g, x, y - 2, 13, '#f0c070', 0.3);
        for (let j = -5; j < 0; j++) { const h = (w >> 1) - 1.4 + (j + 5) * 0.42; for (let k = -Math.round(h); k < h; k++) { const e = h - Math.abs(k + 0.5), sand = e > 0.7 + N((x + k) * 0.5, j, 4) * 1.5 - (j === -1 ? 0.7 : 0); px(x + k, y + j, sand ? SAND : WOOD, sand ? 0.86 - Math.max(0, k) * 0.045 + (N((x + k) * 0.6, j * 0.9, 8) - 0.5) * 0.5 : 0.62, 1); } }
        for (const [a, b, c] of [[-5, 0, 3], [-4, 0, 1], [3, 0, 2], [-5, 5, 1]]) rc('#f0cc78', x + a, y + b, 1, c); for (const [a, b] of [[-7, 9], [-4, 10], [-1, 9], [4, 10], [8, 9]]) rc('#e8bc5c', x + a, y + b, 1, 1);
      };
      const seat = (s, z, i) => {
        const x = Math.round(VX + s * 46 / z) + (i < 0 ? 4 : 0), y1 = Math.round(HZ + FL / z), st = Math.round(9 / z), w = Math.round(24 / z), h = Math.round(28 / z), sw = Math.round(17 / z);
        for (let j = 0; j < st; j++) for (let k = 0; k < sw; k++) if (j < 2 || k < 2 / z || k >= sw - 2 / z) px(x - (sw >> 1) + k, y1 - st + j, WOOD, j === 0 ? 0.9 : j === 1 ? 0.3 : 0.5, z);
        if (i < 0) return spare(x, y1 - st, sw);
        g.save(); try { g.imageSmoothingEnabled = false; g.globalAlpha = z < 1.6 ? 0.86 : z < 3 ? 0.76 : z < 5 ? 0.6 : 0.4; g.drawImage(guest(i), 0, 0, 12, 14, x - (w >> 1), y1 - st - h + 1, w, h); } finally { g.restore(); }
      };
      // 桌子：紅錦緞鋪到地，中間一條繡金的長巾
      const table = () => {
        const z0 = 0.95, y0 = Math.round(HZ + TOP / z0), y1 = Math.round(HZ + FL / z0), w0 = 38 / z0;
        for (let y = HZ + 3; y < y0; y++) { const z = TOP / (y + 0.5 - HZ), w = 38 / z; for (let x = Math.round(VX - w); x < VX + w; x++) { const X = (x + 0.5 - VX) * z, a = Math.abs(X); px(x, y, a > 34 || (a > 10 && a < 12) ? GOLD : a < 10 ? P.rampOf('#d8a45c') : CLOTH, a > 34 ? 0.72 : a < 10 ? (Math.hypot(a / 7, (((z * 4.6) % 1) - 0.5) * 2.4) < 0.9 ? 0.3 : 0.6) : 0.56 + (N(x * 0.12, y * 0.3, 8) - 0.5) * 0.24 - a / 400, z); } }
        rc('rgba(12,4,10,0.45)', VX - w0 - 3, y1 - 1, w0 * 2 + 6, 3); for (let y = y0; y < y1; y++) for (let x = Math.round(VX - w0); x < VX + w0; x++) { const f = Math.sin((x - VX) * 0.62) * 0.18, k = y - y0, a = Math.abs(x - VX), r = Math.hypot(a, (k - 10) * 1.3); px(x, y, k === 0 || k === 1 || k === y1 - y0 - 3 || (r > 5 && r < 6.6) || (a > 19 && a < 21 && k > 4) ? GOLD : CLOTH, k === 0 ? 0.96 : k === 1 ? 0.4 : (r < 5 ? 0.62 : 0.4) + f - k * 0.008, 1); } for (let x = Math.round(VX - w0); x < VX + w0; x += 2) rc(GOLD[3 - (x >> 1) % 2], x, y1 - 1, 1, 2);
      };
      // 桌上的菜：越近越清楚；d 是哪一種
      const bowl = (X, z, d) => {
        const x = VX + X / z, y = HZ + TOP / z, r = (d === 1 ? 9 : d === 4 ? 2.4 : 6.4) / z, e = Math.max(1, r * 0.4), hh = (d === 1 ? 6 : d === 4 ? 0 : 3.4) / z, FD = [['#5c1c14', '#a83c24', '#e07840', '#ffc48c'], ['#6c4420', '#b8803c', '#f0c060', '#fff0b0'], ['#2c5424', '#548c3c', '#90c860', '#d8f0a0'], ['#8a3c30', '#d07458', '#f4b094', '#ffe8d8']][Math.floor(H(X + 50, z * 40, 3) * 4)];
        if (d === 4) { rc('#a8702c', x - 1.6 / z, y - 2 / z, 4 / z, 2 / z); rc('#e8bc5c', x - 0.5 / z, y - 9 / z, 1.6 / z, 7 / z); rc('#fff4dc', x - 0.5 / z, y - 14 / z, 1.6 / z, 5 / z); if (z < 3) P.ditherGlow(g, Math.round(x), Math.round(y - 16 / z), Math.round(11 / z), '#ffd070', 0.5); rc('#ffe070', x - 0.5 / z, y - 17 / z, 1.5 / z, 3 / z); rc('#ffffff', x, y - 16 / z, 1, 1.4 / z); return; }
        for (let j = 0; j <= Math.round(hh + e); j++) { const k = j - hh, w = j < e ? r : r * Math.sqrt(Math.max(0.12, 1 - ((j - e * 0.4) / (hh + e * 0.8)) ** 2)); for (let i = -Math.round(w); i <= Math.round(w); i++) px(Math.round(x) + i, Math.round(y - hh + j), d === 1 ? P.rampOf('#6a4838') : ['#5c6c94', '#94a4c4', '#d0d8ec', '#f4f8ff'], 0.8 - i / r * 0.3 - j / (hh + e) * 0.5 - (d === 1 ? 0.2 : 0), z); if (k > 99) break; }
        for (let j = -Math.round(e * (d === 1 ? 1.2 : 1.9)); j <= Math.round(e * 0.8); j++) { const u = j < 0 ? j / (e * (d === 1 ? 1.2 : 1.9) + 0.5) : j / (e * 0.8 + 0.5), w = Math.sqrt(Math.max(0, 1 - u * u)) * r * 0.82; for (let i = -Math.round(w); i <= Math.round(w); i++) px(Math.round(x) + i, Math.round(y - hh + j), FD, 0.62 - i / r * 0.28 - u * 0.3 + (H(Math.round(x) + i, j, 9) - 0.5) * 0.5, z); }
      };
      // 空位前面的碗筷：一只空碗、一雙筷子
      const setting = (x, y) => {
        const C = ['#4c5a84', '#8c9cc0', '#c8d0e8', '#ecf0fc', '#ffffff']; rc('rgba(40,6,14,0.5)', x + 1, y + 8, 10, 1);
        ['..23333..', '.2100012.', '311000113', '432111233', '.4443322.', '.3443321.', '..33211..', '...110...'].forEach((r, j) => { for (let k = 0; k < 9; k++) if (r[k] !== '.') rc(C[+r[k]], x + k, y + j, 1, 1); });
        for (const d of [0, 2]) { BGX.line(g, x + 13 + d, y + 9, x + 9 + d, y - 1, '#6c2c1c', 1); BGX.line(g, x + 12 + d, y + 9, x + 8 + d, y - 1, '#f0d09c', 1); }
      };

      hall(); P.ditherGlow(g, VX, HZ, 64, '#ffc890', 0.5); P.ditherGlow(g, VX, HZ, 34, '#fff0d0', 0.85); BGX.disc(g, VX, HZ, 9, '#fffaf0');
      const PZ = [1.06, 1.5, 2.12, 3, 4.24, 6, 8.5], SZ = [1.08, 1.36, 1.74, 2.25, 2.95, 3.9, 5.2, 7]; for (let i = 6; i >= 0; i--) { for (const s of [-1, 1]) { post(s, PZ[i]); lamp(s, PZ[i] * 1.18); } }
      for (let i = 7; i >= 0; i--) for (const s of [-1, 1]) seat(s, SZ[i], !i && s > 0 ? -1 : i * 2 + (s > 0 ? 1 : 0) + 3); table();
      for (let i = 17; i >= 0; i--) { const z = 0.99 * Math.pow(1.125, i); for (const s of [-1, 1]) if (i % 2 === 0 && (i || s < 0)) bowl(s * 26, z, 2); if (i % 2) bowl(0, z, i % 4 === 1 ? 1 : 4); else { bowl(-11, z, 3); bowl(12, z * 1.03, 3); } }
      setting(180, 132);
      return { L: [{ x: 108, y: 23, c: '#ff9c58', r: 14 }, { x: 212, y: 23, c: '#ff9c58', r: 14 }, { x: 160, y: 60, c: '#ffe4b8', r: 26 }], fx: ['lights', 'dust'] };
    },

    // 終局迴廊・歲月帳房（原 OLD -> 全新精繪）：頂天立地千輪線裝書架、木梯、書庫盡頭微光窗與書堆
    jl3(g, R) {
      P.ditherGrad(g, 0, 144, ['#080604', '#16100a', '#2c2014']);
      P.bricks(g, 0, 0, 320, 144, '#3c2e22', { bw: 14, bh: 7, seed: 2, tone: (x) => -Math.abs(x - 160) * 0.0022 });
      // 月洞門：書庫的盡頭，一排排書架往裡縮，最裡面是沒有顏色的光
      for (let y = 28; y < 144; y++) for (let x = 118; x < 203; x++) { const dx = x - 160, dy = y - 80, r = Math.hypot(dx, dy), arch = r < 38 || (dy > 0 && Math.abs(dx) < 24 && y < 144); if (!arch) { if (r < 42) { g.fillStyle = r > 41 ? '#120c08' : r > 39.4 ? '#a8906c' : '#6a5438'; g.fillRect(x, y, 1, 1); } continue; } const k = Math.hypot(dx * 0.9, (y - 84) * 0.72); let t = 1 - k / 42 + (BAYER4[y & 3][x & 3] / 16 - 0.47) * 0.16; g.fillStyle = t > 0.78 ? '#f0f0ee' : t > 0.62 ? '#c4c4c4' : t > 0.46 ? '#909092' : t > 0.3 ? '#5e5c60' : t > 0.15 ? '#38343a' : '#1e1a1e'; if (Math.abs(dx) > 9) { const d = Math.abs(dx) - 9, sl = Math.floor((y - 84) / (0.2 + Math.abs(dx) / 38) / 8 + 40), e = ((y - 84) / (0.2 + Math.abs(dx) / 38) / 8 + 40) % 1; if (Math.floor(Math.sqrt(d) * 3) % 4 === 0 || e < 0.16) g.fillStyle = '#17131a'; else if (P.hash(Math.floor(Math.sqrt(d) * 5), sl, 3) > 0.5) g.fillStyle = t > 0.5 ? '#828084' : t > 0.25 ? '#48444c' : '#241f28'; } g.fillRect(x, y, 1, 1); }
      P.ditherGlow(g, 160, 84, 46, '#e8e8f0', 0.3);
      P.bookRack(g, 0, 56, -15, 146, '#5c3c22', 1); P.bookRack(g, 60, 116, -7, 144, '#553820', 2); P.bookRack(g, 204, 260, -7, 144, '#553820', 3); P.bookRack(g, 264, 320, -15, 146, '#5c3c22', 4);
      for (const s of [-1, 1]) { BGX.line(g, 238 + s * 7, 148, 247 + s * 5, -6, '#3c2614', 3); BGX.line(g, 238 + s * 7, 148, 247 + s * 5, -6, '#96683c', 1); } for (let y = 4; y < 146; y += 10) { const x = Math.round(246 - (y - 14) * 8 / 134); g.fillStyle = '#a8784a'; g.fillRect(x - 5, y, 12, 1); g.fillStyle = '#4c301a'; g.fillRect(x - 5, y + 1, 12, 1); }   // 木梯
      P.deck(g, 144, '#64452c', { hz: 86, vx: 160, bw: 19, seed: 8, lip: false, tone: (x, y) => -0.1 - Math.abs(x - 160) / 1000 }); g.fillStyle = 'rgba(8,4,2,0.45)'; g.fillRect(0, 144, 320, 2);   // 木地板，板縫往月洞門收
      for (let y = 144; y < 180; y++) { const w = 23 + (y - 144) * 0.9; for (let i = -Math.round(w); i < w; i++) { const k = (1 - Math.pow(Math.abs(i) / w, 2)) * (1 - (y - 144) / 46) * 4 + (BAYER4[y & 3][(160 + i) & 3] / 16 - 0.5), n = Math.floor(k); if (n < 1) continue; g.fillStyle = `rgba(232,230,226,${0.1 + n * 0.1})`; g.fillRect(160 + i, y, 1, 1); } }   // 門裡沒有顏色的光落在地板上
      for (const [bx, by, n] of [[30, 168, 5], [92, 160, 3], [214, 162, 4], [284, 170, 5]]) { g.fillStyle = '#0a0604'; g.fillRect(bx - 1, by + 3, 19, 2); for (let k = 0; k < n; k++) { const c = ['#6e5226', '#782e24', '#2e5266'][k % 3], ox = (k % 2) * 2; g.fillStyle = c; g.fillRect(bx + ox, by - k * 4, 16, 4); g.fillStyle = '#e4d8bc'; g.fillRect(bx + ox + 1, by - k * 4 + 1, 15, 2); g.fillStyle = P.shade(c, 0.3); g.fillRect(bx + ox, by - k * 4, 16, 1); } }
      for (const [x, y] of [[124, 170], [252, 174]]) { g.fillStyle = '#e4d8bc'; g.fillRect(x, y, 22, 5); g.fillStyle = '#f8f0d8'; g.fillRect(x, y, 22, 1); g.fillStyle = '#7c2e24'; g.fillRect(x - 2, y - 1, 2, 7); g.fillRect(x + 22, y - 1, 2, 7); }   // 攤開的卷軸，上面沒有字
      // 往上越來越暗，最上面一格書架只剩一點影子
      { const q = g.getImageData(0, 0, 320, 56), d = q.data; for (let y = 0; y < 56; y++) for (let x = 0; x < 320; x++) { const v = P.clamp(Math.floor(Math.pow(1 - y / 56, 1.25) * 6.4 + BAYER4[y & 3][x & 3] / 16 - 0.1), 0, 6), k = [0, 0.2, 0.4, 0.58, 0.74, 0.88, 0.97][v], i = (y * 320 + x) * 4; if (v) { d[i] += (8 - d[i]) * k; d[i + 1] += (5 - d[i + 1]) * k; d[i + 2] += (9 - d[i + 2]) * k; } } g.putImageData(q, 0, 0); }
      g.fillStyle = '#4a3220'; g.fillRect(160, 0, 1, 54); P.ditherGlow(g, 160, 60, 42, '#ffd478', 0.42); P.lantern(g, 160, 60, '#f4bc48', true);
      return { L: [{ x: 160, y: 60, c: '#ffd478', r: 26 }], fx: ['dust'] };
    },

    // 終局迴廊・沒有人的客棧：就是自己家的大堂（左邊樓梯、中間桌椅、右邊櫃台和廚房），顏色褪了、到處是灰，只有桌面擦得發亮
    // 兩扇窗外面一扇是早晨、一扇是半夜，兩道光照的方向不一樣；樑縫裡漏下一線流砂，落在桌上堆成一小堆
    jl4(g, R) {
      const cl = (v) => P.clamp(v, 0, 0.99), N = P.vnoise, H = P.hash, rc = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      const WALL = '#76604f', WOOD = P.rampOf('#7c5c42'), DARK = P.rampOf('#56402f'), RED = P.rampOf('#94483a'), DUST = '#a89c90', px = (x, y, pal, t) => { g.fillStyle = P.pick(pal, cl(t), x, y); g.fillRect(x, y, 1, 1); };
      // 後牆：直的木板牆、下半截的護牆板、頂上的大樑和樑頭
      const wall = () => {
        P.planks(g, 0, 12, 320, 112, WALL, { bw: 9, seed: 4, eave: 6, tone: (x, y) => -0.06 - (y < 34 ? (34 - y) * 0.008 : 0) - Math.max(0, x - 200) / 700 });
        rc(DARK[4], 68, 86, 190, 1); rc(DARK[2], 68, 87, 190, 2); rc(DARK[0], 68, 89, 190, 1); for (let x = 72; x < 256; x += 23) { rc(DARK[1], x, 92, 19, 15); rc(DARK[3], x + 1, 93, 17, 13); P.planks(g, x + 2, 94, x + 17, 105, '#6c5444', { bw: 5, seed: x, eave: 1 }); }
        for (let x = 0; x < 320; x++) { const n = (N(x * 0.05, 1, 6) - 0.5) * 0.4; for (let y = 0; y < 13; y++) px(x, y, y < 4 ? DARK : WOOD, (y < 4 ? 0.2 : y === 4 ? 0.86 : y > 10 ? 0.1 : 0.5) + n * (y < 4 ? 0.4 : 1) + (N(x * 0.03, y * 0.9, 8) - 0.5) * 0.5); if (N(x * 0.14, 3, 2) > 0.42) rc(DUST, x, 4, 1, 1); }
        for (let x = 10; x < 320; x += 31) { rc(DARK[0], x - 1, 0, 9, 5); rc(DARK[3], x, 0, 7, 4); rc(DARK[5], x, 0, 1, 4); }
        rc('#1e1620', 0, 13, 320, 1); rc(DARK[0], 0, 108, 320, 1); rc(DARK[3], 0, 109, 320, 1); rc(DARK[0], 0, 110, 320, 2);
      };
      // 柱子：朱漆剝了一塊一塊，露出木頭
      const post = (x, w, y1) => { for (let y = 12; y < y1; y++) for (let i = 0; i < w; i++) { const u = i / (w - 1), t = 0.66 - u * 0.5 + (N(i * 0.7, y * 0.1, x) - 0.5) * 0.24; px(x + i, y, N(i * 0.3 + x, y * 0.075, 5) > 0.6 ? WOOD : RED, t); } rc('#2a2028', x - 2, y1 - 1, w + 4, 2); rc('#857c78', x - 1, y1 - 5, w + 2, 4); rc('#b0a69e', x - 1, y1 - 5, w + 2, 1); };
      // 樓梯：跟客棧裡一樣靠左邊往上走，樓梯口是黑的；踏板中間磨得亮，兩邊積灰
      const stairs = () => {
        rc('#0e0a14', 8, 15, 44, 28); for (let y = 15; y < 30; y++) for (let x = 8; x < 52; x++) if (BAYER4[y & 3][x & 3] < (30 - y) * 0.5) rc('#1e1826', x, y, 1, 1);
        let y = 36; for (let i = 0; i < 11; i++) { const h = 5.6 + i * 0.46, a = Math.round(9 - i * 0.6), b = Math.round(51 + i * 1.15), y0 = Math.round(y), y1 = Math.round(y + h); for (let yy = y0; yy < y1; yy++) for (let x = a; x < b; x++) { const e = Math.abs(x - (a + b) / 2) / ((b - a) / 2), tr = yy - y0 < 2, t = (tr ? 0.98 - e * 0.2 : 0.36 - (yy === y0 + 2 ? 0.3 : 0)) + (N(x * 0.16, yy * 0.8 + i * 7, 3) - 0.5) * (tr ? 0.16 : 0.36) - (10 - i) * 0.03; px(x, yy, WOOD, t); if (tr && e > 0.72 + H(x, i, 4) * 0.2 && yy === y0) rc(DUST, x, yy, 1, 1); } y += h; }
        for (const [x, w] of [[3, 5], [52, 5]]) for (let q = 12; q < 40; q++) for (let i = 0; i < w; i++) px(x + i, q, RED, 0.62 - i / w * 0.44 + (N(i, q * 0.1, x) - 0.5) * 0.3); rc(RED[4], 3, 13, 54, 1); rc(RED[2], 3, 14, 54, 2);
        const e0 = [54, 40], e1 = [66, 128]; P.limb(g, [e0, e1], 4, 5, '#6a4e38'); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = Math.round(e0[0] + (e1[0] - e0[0]) * u), y0 = Math.round(e0[1] + (e1[1] - e0[1]) * u); rc(DARK[0], x, y0 - 17, 3, 17); rc(WOOD[4], x, y0 - 17, 1, 17); rc(WOOD[2], x + 1, y0 - 17, 1, 17); }
        P.limb(g, [[54, 22], [66, 109]], 3, 4, '#8a6448'); rc(WOOD[1], 64, 104, 6, 27); rc(WOOD[3], 64, 104, 4, 27); rc(WOOD[5], 64, 104, 1, 27); rc(WOOD[4], 63, 101, 8, 3); rc(WOOD[5], 63, 101, 8, 1); rc(DARK[0], 63, 130, 9, 1);
      };
      // 窗：左邊外頭是早晨、右邊外頭是半夜
      const window2 = (x, y, w, h, night) => {
        const sky = night ? ['#0e1434', '#182250', '#2a3670'] : ['#8cb4d0', '#bcd4d8', '#f0deb8'], hill = night ? ['#0c1230', '#141c40'] : ['#7c9c98', '#94b09c'];
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = h * 0.62 - N((x + i) * 0.1, 2, night ? 4 : 7) * 9, b = h * 0.86 - N((x + i) * 0.17, 5, 3) * 6; px(x + i, y + j, j > b ? [hill[0]] : j > a ? [hill[1]] : sky, j > a ? 0 : j / (h * 0.7)); }
        if (night) { BGX.disc(g, x + w - 9, y + 8, 4, '#e8e6d4'); BGX.disc(g, x + w - 11, y + 7, 2, '#ffffff'); for (const [a, b] of [[4, 5], [11, 9], [6, 14]]) rc('#c8d0f0', x + a, y + b, 1, 1); } else { BGX.disc(g, x + 9, y + 14, 4, '#fff4d0'); P.ditherGlow(g, x + 9, y + 14, 12, '#fff0c0', 0.4); }
        rc(DARK[0], x - 3, y - 3, w + 6, 3); rc(WOOD[4], x - 3, y - 3, w + 6, 1); rc(WOOD[2], x - 3, y - 2, 3, h + 3); rc(WOOD[4], x - 3, y - 2, 1, h + 3); rc(DARK[2], x + w, y - 2, 3, h + 3);
        rc(DARK[2], x + (w >> 1) - 1, y, 2, h); rc(WOOD[3], x + (w >> 1) - 1, y, 1, h); rc(DARK[2], x, y + (h >> 1), w, 2); rc(WOOD[3], x, y + (h >> 1), w, 1); rc(WOOD[5], x - 5, y + h, w + 10, 1); rc(WOOD[3], x - 5, y + h + 1, w + 10, 2); rc(DARK[0], x - 4, y + h + 3, w + 9, 1); for (let i = -4; i < w + 4; i++) if (H(x + i, 2, 6) > 0.45) rc(DUST, x + i, y + h, 1, 1);
      };
      // 櫃台後面的酒架，和櫃台：算盤、攤開的帳本、筆筒都還在
      const counter = () => {
        const x0 = 198, x1 = 250; rc(DARK[0], x0 - 2, 30, x1 - x0 + 4, 54); rc('#2c2028', x0, 32, x1 - x0, 50); for (const y of [47, 64, 81]) { rc(WOOD[4], x0 - 2, y, x1 - x0 + 4, 1); rc(WOOD[2], x0 - 2, y + 1, x1 - x0 + 4, 2); for (let x = x0; x < x1; x++) if (H(x, y, 3) > 0.6) rc(DUST, x, y, 1, 1); } rc(WOOD[4], x0 - 4, 28, x1 - x0 + 8, 1); rc(WOOD[2], x0 - 4, 29, x1 - x0 + 8, 2);
        const POT = ['#8a5a44', '#6c7c78', '#a49878', '#5c6480', '#845048']; [[202, 47, 4], [213, 47, 3], [221, 47, 4], [241, 47, 4], [203, 64, 3], [211, 64, 4], [231, 64, 3], [240, 64, 4], [205, 81, 5], [229, 81, 4], [241, 81, 5]].forEach(([x, y, r], i) => P.jar(g, x, y, r, POT[i % 5], { h: r * 2 + 2, red: i % 3 === 0 }));
        P.planks(g, 194, 110, 254, 142, '#6e4c36', { bw: 12, seed: 9, eave: 4 }); for (let x = 197; x < 250; x += 19) { rc(DARK[1], x, 116, 16, 21); P.planks(g, x + 1, 117, x + 15, 136, '#7c583e', { bw: 7, seed: x, eave: 2 }); rc('#b08c4c', x + 6, 126, 4, 1); } rc(DARK[0], 194, 141, 60, 2);
        for (let j = 0; j < 7; j++) for (let x = 193 - (j >> 1); x < 255 + (j >> 1); x++) px(x, 103 + j, WOOD, (j === 6 ? 0.2 : j === 5 ? 0.95 : 0.76) + (N(x * 0.09, j, 12) - 0.5) * 0.3); for (let x = 192; x < 256; x++) if (N(x * 0.2, 7, 3) > 0.6) rc(DUST, x, 103, 1, 1);
        rc(DARK[0], 200, 99, 17, 6); rc('#a87c50', 200, 99, 17, 1); rc('#a87c50', 200, 104, 17, 1); for (let i = 0; i < 5; i++) for (const y of [100, 102, 103]) rc(H(i, y, 2) > 0.4 ? '#c89868' : '#5a3c2c', 202 + i * 3, y, 2, 1);
        rc('#d8ccb0', 222, 101, 14, 5); rc('#ece2c8', 222, 101, 6, 4); rc('#8a7c68', 228, 101, 1, 5); for (const y of [102, 104]) { rc('#6c6058', 223, y, 4, 1); rc('#6c6058', 230, y, 4, 1); } rc('#5c6480', 242, 97, 5, 8); rc('#7c86a0', 242, 97, 1, 8); for (const [x, h] of [[243, 6], [245, 8]]) { rc('#a07c54', x, 97 - h, 1, h); rc('#3a3034', x, 95 - h, 1, 3); }
      };
      // 廚房門口：半截布簾，裡面看得到冷掉的灶，灶口黑的、鍋倒扣著
      const kitchen = () => {
        P.plaster(g, 262, 30, 320, 112, '#645a5c', { seed: 6, eave: 26, brick: '#6a5048' });
        rc(DARK[2], 296, 62, 24, 2); rc(DARK[4], 296, 62, 24, 1); for (const [x, c] of [[298, '#8c8c94'], [305, '#a49c8c'], [312, '#7c8488']]) { rc(c, x, 58, 6, 3); rc(P.shade(c, 0.3), x, 58, 6, 1); rc(P.shade(c, -0.3), x + 1, 61, 4, 1); }
        P.bricks(g, 274, 92, 320, 126, '#7c6458', { bw: 9, bh: 5, seed: 5 }); rc('#a08c7c', 272, 88, 48, 1); rc('#8a7668', 272, 89, 48, 3); rc('#3c3030', 272, 92, 48, 1); rc('#0c080e', 285, 104, 18, 18); for (let i = 0; i < 18; i++) rc('#0c080e', 285 + i, 104 - Math.round(Math.sqrt(1 - Math.pow((i - 8.5) / 9, 2)) * 5), 1, 6); for (let i = 0; i < 26; i++) rc(i % 3 ? '#4a4448' : '#6e666a', 286 + H(i, 1, 7) * 15, 119 + H(i, 2, 7) * 6, 2, 1);
        for (let j = 0; j < 8; j++) { const w = Math.round(13 * Math.sqrt(1 - Math.pow(1 - (j + 1) / 9, 2))); for (let i = -w; i <= w; i++) px(294 + i, 80 + j, P.rampOf('#4c5058'), 0.66 - i / w * 0.3 - j * 0.04); } rc('#8a8e98', 288, 82, 6, 1); rc(DARK[2], 293, 77, 3, 4);
        for (const [x, w] of [[256, 6]]) for (let y = 24; y < 142; y++) for (let i = 0; i < w; i++) px(x + i, y, RED, 0.6 - i / w * 0.42 + (N(i, y * 0.1, 7) - 0.5) * 0.3); rc(RED[4], 256, 26, 64, 1); rc(RED[2], 256, 27, 64, 4); rc(RED[0], 256, 31, 64, 1);
        const cp = P.rampOf('#4c5878'); for (let k = 0; k < 3; k++) { const x0 = 263 + k * 19, w = 18, h = 27 - (k === 1 ? 2 : 0); for (let i = 0; i < w; i++) { const f = Math.sin(i * 0.8 + k * 2) * 0.16; for (let j = 0; j < h + Math.round(Math.sin(i * 0.5 + k)); j++) { const e = Math.hypot(i - 9, j - 14); px(x0 + i, 32 + j, cp, 0.56 + f - j * 0.008 + (i === 0 ? 0.2 : i === w - 1 ? -0.3 : 0) + (N(i * 0.3, j * 0.2, k) - 0.5) * 0.24 + (Math.abs(e - 5) < 0.8 ? 0.34 : 0)); } } }
      };
      // 桌子：桌面擦得發亮，映著兩扇窗的光；凳子推得整整齊齊
      const table = (cx, y, w, d, h) => {
        const hw = w >> 1; for (let j = 0; j < 4; j++) for (let x = cx - hw - 3 + j; x < cx + hw + 5 - j; x++) if (BAYER4[(y + d + h + j) & 3][x & 3] < 11 - j * 2) rc('#241a22', x, y + d + h - 1 + j, 1, 1);
        for (const [a, b] of [[-hw + 6, -3], [hw - 8, -3]]) rc(DARK[0], cx + a, y + d, 2, h + b); rc(DARK[1], cx - hw + 2, y + d, w - 4, 5); rc(DARK[3], cx - hw + 2, y + d + 1, w - 4, 1); for (const a of [-hw + 1, hw - 4]) { rc(DARK[1], cx + a, y + d, 3, h); rc(WOOD[3], cx + a, y + d, 1, h); rc(DARK[0], cx + a, y + d + h - 1, 3, 1); }
        for (let j = 0; j < d; j++) { const e = Math.round((d - 1 - j) * 0.7); for (let x = cx - hw + e; x < cx + hw - e; x++) { const u = (x - cx) / hw, s = (x - cx) * 0.5 + (j - d / 2) * 2.2, a = Math.abs(s + w * 0.13), b = Math.abs(s - w * 0.15); g.fillStyle = a < 2.6 ? (a < 1.5 ? '#fff2cc' : '#dcb888') : b < 2 ? (b < 1.1 ? '#d4e0f4' : '#a8a4b0') : P.pick(P.rampOf('#a4744c'), cl(0.62 - u * 0.12 + (N(x * 0.08, j, cx) - 0.5) * 0.24 + (j === 0 ? 0.2 : 0)), x, y + j); g.fillRect(x, y + j, 1, 1); } }
        rc('#d8ac78', cx - hw, y + d - 1, w, 1); rc('#7a5236', cx - hw, y + d, w, 2); rc(DARK[0], cx - hw + 1, y + d + 2, w - 2, 1);
      };
      const stool = (cx, y, r) => { for (const a of [-r + 1, r - 2]) { rc(DARK[1], cx + a, y + 2, 2, r + 4); rc(WOOD[2], cx + a, y + 2, 1, r + 4); } rc(DARK[1], cx - r + 2, y + r, r * 2 - 4, 1); for (let j = -2; j <= 2; j++) { const w = Math.round(r * Math.sqrt(1 - j * j / 7)); for (let i = -w; i <= w; i++) px(cx + i, y + j, WOOD, j > 1 ? 0.2 : 0.74 - i / r * 0.12 + (N(cx + i, j, 5) - 0.5) * 0.2); } for (let i = -r; i <= r; i++) if (BAYER4[(y + r + 5) & 3][(cx + i) & 3] < 9) rc('#241a22', cx + i, y + r + 5, 1, 1); };
      const tea = (x, y) => { rc('#5c7c84', x, y - 6, 9, 6); rc('#88a8ac', x, y - 6, 3, 5); rc('#b8d0cc', x + 1, y - 5, 1, 2); rc('#3c545c', x + 6, y - 5, 3, 5); rc('#88a8ac', x + 2, y - 8, 5, 2); rc('#5c7c84', x + 4, y - 9, 1, 1); rc('#5c7c84', x - 3, y - 5, 3, 1); rc('#5c7c84', x - 4, y - 6, 1, 1); rc('#3c545c', x + 9, y - 5, 2, 1); rc('#3c545c', x + 10, y - 4, 1, 2); };
      // 一道光從窗子斜斜照到地上，地上留一塊窗格的影子
      const beam = (x, w, y0, y1, sl, c, a) => { g.save(); try { g.fillStyle = c; for (let y = y0; y < y1; y++) { const q = (y - y0) / (y1 - y0), s = x + (y - y0) * sl, ww = w * (1 + q * 0.5); g.globalAlpha = a * (1 - q * 0.35); for (let i = 0; i < ww; i++) { const xx = Math.round(s + i - ww * q * 0.16), f = i / ww; if (Math.abs(f - 0.5) < 0.035) continue; if (BAYER4[y & 3][xx & 3] < 9) g.fillRect(xx, y, 1, 1); } } for (let j = 0; j < 13; j++) { if (j === 6) continue; const s = x + (y1 - y0) * sl - w * 0.24 + j * sl * 1.4; g.globalAlpha = a * 1.7; for (let i = 0; i < w * 1.5; i++) { const xx = Math.round(s + i), f = i / (w * 1.5); if (Math.abs(f - 0.5) < 0.035) continue; if (BAYER4[(y1 + j) & 3][xx & 3] < 12) g.fillRect(xx, y1 + j, 1, 1); } } } finally { g.restore(); } };
      const web = (x, y, d) => { g.fillStyle = '#b4acb4'; for (const [a, b] of [[17, 2], [13, 9], [4, 15]]) BGX.line(g, x, y, x + a * d, y + b, 'rgba(190,184,196,0.7)'); for (const k of [0.35, 0.62, 0.88]) { BGX.line(g, x + 17 * k * d, y + 2 * k, x + 13 * k * d, y + 9 * k, 'rgba(190,184,196,0.55)'); BGX.line(g, x + 13 * k * d, y + 9 * k, x + 4 * k * d, y + 15 * k, 'rgba(190,184,196,0.55)'); } };

      const tone = (x, y) => -0.06 - Math.abs(x - 150) / 1000 + (y < 118 ? (y - 118) * 0.05 : 0);
      wall(); window2(80, 40, 30, 28, false); window2(148, 40, 30, 28, true); post(72, 6, 112); post(186, 6, 112);
      Glyph201.plaque(g, 129, 16, '雲來客棧', { bg: '#2c1c1c', gold: ['#c0a070', '#9c7c50', '#66503a'], ink: ['#dcc490', '#b89c68'] });
      // 地：大堂是木板、廚房那邊是方磚；灰塵薄薄蓋一層，牆角厚一點
      P.deck(g, 112, '#84684f', { hz: 58, vx: 150, bw: 20, seed: 7, lip: false, tone });
      P.slabs(g, 112, '#6e686c', { hz: 58, vx: 150, rowH: 15, tileW: 34, seed: 9, crack: 0.3, inside: (x, y) => x > 262 + (y - 112) * 0.62, tone });
      for (let y = 112; y < 180; y++) { rc(DARK[1], 260 + (y - 112) * 0.62, y, 3, 1); rc(WOOD[4], 260 + (y - 112) * 0.62, y, 1, 1); }
      g.save(); try { for (let y = 112; y < 180; y++) for (let x = 0; x < 320; x++) { const d = N(x * 0.03, y * 0.09, 21) * 0.7 + N(x * 0.11, y * 0.3, 22) * 0.3 + (y < 120 ? (120 - y) * 0.03 : 0) - 0.5; if (d * 40 > BAYER4[y & 3][x & 3]) { g.globalAlpha = 0.16 + Math.min(0.12, d * 0.4); g.fillStyle = '#cfc4cc'; g.fillRect(x, y, 1, 1); } } } finally { g.restore(); }
      kitchen(); counter(); stairs(); post(256, 6, 142);
      // 整間屋子褪了色
      g.save(); try { g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.34; g.fillStyle = '#808080'; g.fillRect(0, 0, 320, 38); g.fillRect(0, 71, 320, 109); g.fillRect(0, 38, 76, 33); g.fillRect(114, 38, 30, 33); g.fillRect(182, 38, 138, 33); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.26; g.fillStyle = '#6a68a0'; g.fillRect(0, 0, 320, 180); } finally { g.restore(); }
      for (const [cx, y, w] of [[100, 115, 38], [152, 115, 38]]) { stool(cx - w / 2 - 7, y + 9, 5); stool(cx + w / 2 + 7, y + 9, 5); table(cx, y, w, 7, 15); }
      beam(80, 30, 71, 148, 0.62, '#ffe2a8', 0.2); beam(148, 30, 71, 148, -0.66, '#9cb4f8', 0.2);
      // 前面這一張桌子：流砂落在這裡
      stool(133, 154, 6); stool(193, 154, 6); table(163, 139, 48, 9, 20); tea(147, 145);
      for (let x = 158; x < 181; x++) { const u = (x - 169) / 11, h = Math.round(6 * Math.pow(Math.max(0, 1 - Math.abs(u)), 0.8)); for (let y = 146 - h; y <= 146 + (Math.abs(u) < 0.6 ? 1 : 0); y++) px(x, y, ['#8a5a1c', '#b8802c', '#e0ac48', '#ffd878'], 0.86 - (y - 146 + h) / 9 - u * 0.24); }
      for (let i = 0; i < 26; i++) rc(i % 3 ? '#c89038' : '#ffe08c', 156 + H(i, 1, 9) * 30, 148 + Math.pow(H(i, 2, 9), 0.6) * 26, 1, 1);
      for (let y = 13; y < 141; y++) { rc(y % 5 < 3 ? '#ffd878' : '#e0ac48', 169, y, 1, 1); if (H(y, 5, 2) > 0.7) rc('#fff0b8', 169 + (H(y, 6, 2) > 0.5 ? 1 : -1), y, 1, 1); } P.ditherGlow(g, 169, 142, 16, '#ffd070', 0.34);
      P.lantern(g, 129, 46, '#8a4440', 'off'); rc('#2a2028', 129, 31, 1, 8); web(58, 15, 1); web(254, 15, -1); web(319, 33, -1);
      return { L: [{ x: 169, y: 142, c: '#ffd070', r: 12 }, { x: 95, y: 54, c: '#ffe8b8', r: 16 }], fx: ['dust'] };
    },

    // 漏刻長廊：架在雷雲上的一條長廊，樑上掛滿漏壺，大半乾了、壺底結著一層層水垢
    // 左邊是最大的那一座銅壺滴漏：四把壺一階一階往下接水，最後一把浮著刻箭，小銅人指著刻度；右邊的齒輪跟著它走
    // 中間那一格（x 167～221）空著看雲，望更樓就在那裡露出來（art-08 的 FAR.yq2b）；地上的木桶和濕腳印是每天晚上來添水的那個人留下的
    yq2b(g, R) {
      const cl = (v) => P.clamp(v, 0, 0.99), N = P.vnoise, H = P.hash, rc = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
      const px = (x, y, pal, t) => { g.fillStyle = P.pick(pal, cl(t), x, y); g.fillRect(x, y, 1, 1); };
      const BRONZE = P.rampOf('#96703c'), GREEN = P.rampOf('#4c8078'), CRUST = P.rampOf('#a8b0b0'), WOOD = P.rampOf('#6a4038'), GOLD = P.rampOf('#b88c40'), WATER = ['#5a8ad0', '#9cd0f8', '#eefaff'];
      // 閃電：白色的心、紫色的邊，往旁邊岔出兩道細的
      const bolt = (x, y0, y1, w) => { const go = (x, y0, y1, w, d) => { let q = x; for (let y = y0; y < y1; ) { const n = 4 + Math.floor(R() * 5), nx = q + (R() - 0.5 + d) * n * 1.5; for (let j = 0; j < n && y + j < y1; j++) { const X = Math.round(q + (nx - q) * j / n); rc('#8c84e0', X - 1, y + j, w + 2, 1); rc('#fbf8ff', X, y + j, w, 1); } q = nx; y += n; if (w > 1 && R() > 0.72) go(q, y, y + 12 + R() * 14, 1, R() > 0.5 ? 0.7 : -0.7); } }; for (let y = y0; y < y1; y += 16) P.ditherGlow(g, x, y, 18, '#a8a0f8', 0.3); go(x, y0, y1, w, 0); };
      // 天和雷雲：一層一層的烏雲，中間那一格的雲從裡面亮起來。雷閣舊主倒下以後雲散了，不再打雷（跟雷閣一樣，art-09 的 After201）
      const calm = After201.on('yq2b'), sky = () => {
        if (calm) {
          P.ditherGrad(g, 0, 144, ['#080c22', '#141c40', '#263058', '#46508a', '#6c70ac']); P.stars(g, R, 90, 104, '#e0e6ff', '#fff0c8'); for (const [x, y, w] of [[92, 62, 54], [18, 84, 48], [250, 96, 60]]) P.cloud(g, x, y, w, 10, '#6c74a8', '#4c5488', '#30386a');
          P.peaks(g, R, 128, 34, '#2c325e', { lit: '#525a92', dark: '#1a1e40', mist: '#7c84b8', mistH: 16, mistA: 0.4, count: 5 }); return P.cloudSea(g, R, 132, 24, '#9aa0d4', '#646ca4', '#363c6c');
        }
        P.ditherGrad(g, 0, 144, ['#0a0a22', '#16163a', '#28265a', '#443a7c', '#5c4c90']);
        P.cloudSea(g, R, 52, 30, '#3a3870', '#26264e', '#14142e'); P.ditherGlow(g, 196, 58, 54, '#a49cf4', 0.5); P.ditherGlow(g, 284, 40, 34, '#7c80d8', 0.36);
        P.peaks(g, R, 128, 34, '#2a2654', { lit: '#4a4484', dark: '#18163a', mist: '#6c64ac', mistH: 16, mistA: 0.4, count: 5 });
        P.cloudSea(g, R, 92, 26, '#5c58a0', '#3a3674', '#201e48'); P.ditherGlow(g, 194, 84, 34, '#d8d0ff', 0.44);
        bolt(200, 12, 116, 2); bolt(290, 14, 70, 1);
        P.cloudSea(g, R, 132, 30, '#8c84c4', '#5a5290', '#322c5c');
      };
      // 銅壺：圓肚、口沿外翻、肚子上一圈回紋；dry 是乾了很久的，出水口底下拖著一條條水垢
      const pot = (cx, y0, w, h, o = {}) => {
        const hw = w / 2, dry = o.dry || 0; for (let j = 0; j < h; j++) { const u = j / (h - 1), r = u < 0.1 ? hw + 1 : u < 0.2 ? hw - 2 : u > 0.92 ? hw * 0.74 : hw * (0.86 + 0.16 * Math.sin((u - 0.1) * 3.1)); for (let i = -Math.round(r); i < Math.round(r); i++) { const q = i / r, band = u > 0.36 && u < 0.58, key = band && ((i + 40) % 5 < 3) && (Math.round(j - h * 0.36) % 3 !== 1 || (i + 40) % 5 === 0); let t = 0.74 - (q + 0.35) * (q + 0.35) * 0.5 - (u > 0.86 ? 0.18 : 0) + (u < 0.1 ? 0.14 : 0) + (N(cx + i * 0.4, y0 + j * 0.4, 3) - 0.5) * 0.24 + (band ? (key ? 0.16 : -0.24) : 0); const gr = N((cx + i) * 0.17, (y0 + j) * 0.13, 11) + (u > 0.8 ? 0.1 : 0) + dry * 0.12; px(cx + i, y0 + j, dry && u > 0.62 && H(cx + i, 3, 5) * 0.5 + N((cx + i) * 0.4, 2, 7) * 0.7 > 1.04 - (u - 0.62) * 1.3 ? CRUST : gr > 0.66 ? GREEN : BRONZE, t); } if (cx < 194 && u > 0.12 && u < 0.9 && j % 5) rc('#b0a8e8', cx + Math.round(r) - 1, y0 + j, 1, 1); }
        rc('#120e1c', cx - hw + 1, y0, w - 2, 1); if (o.wet) { rc(WATER[1], cx - hw + 2, y0, w - 4, 1); rc(WATER[2], cx - hw + 3, y0, Math.round(w * 0.3), 1); }
        const s = o.s || 1, sx = Math.round(cx + s * hw * 0.9), sy = Math.round(y0 + h * 0.72); rc(BRONZE[1], s > 0 ? sx : sx - 5, sy, 6, 3); rc(BRONZE[4], s > 0 ? sx : sx - 5, sy, 6, 1); rc(GOLD[4], s > 0 ? sx + 4 : sx - 6, sy - 1, 3, 3); rc(GOLD[1], s > 0 ? sx + 4 : sx - 6, sy + 2, 3, 1); rc('#a02c30', s > 0 ? sx + 5 : sx - 5, sy, 1, 1);
        if (dry) { for (let i = -Math.round(hw * 0.7); i < hw * 0.7; i += 2) { const l = Math.round(H(cx + i, y0, 8) * (3 + dry * 5)); for (let j = 0; j < l; j++) px(cx + i, y0 + h + j, CRUST, 0.7 - j / 9); } const l = 3 + Math.round(dry * 4); for (let j = 0; j < l; j++) px(s > 0 ? sx + 5 : sx - 5, sy + 3 + j, CRUST, 0.86 - j / 10); }
      };
      const hang = (cx, y0, w, h, o) => { for (const d of [-1, 1]) BGX.line(g, cx, y0 - 9, cx + d * (w / 2 - 1), y0, BRONZE[2], 1); P.chain(g, cx, 22, y0 - 9, '#7a6448'); rc(GOLD[3], cx - 1, y0 - 10, 3, 2); pot(cx, y0, w, h, o); };
      // 廊頂：近的一根大樑、底下一排往裡縮的椽子、後面畫著雲紋的額枋
      const roof = () => {
        for (let y = 0; y < 14; y++) for (let x = 0; x < 320; x++) { const e = (x - 160) * (1 + (13 - y) * 0.03) + 800, k = e % 18; px(x, y, WOOD, 0.24 + y * 0.012 + (k < 9 ? 0.2 : -0.14) + (k < 1 ? 0.2 : 0) + (N(x * 0.2, y * 0.2, 4) - 0.5) * 0.16); }
        rc('#140c18', 0, 13, 320, 1); rc(GOLD[3], 0, 14, 320, 1); rc('#241a34', 0, 15, 320, 9); for (let x = -8; x < 320; x += 34) { rc('#2c4a70', x + 2, 16, 30, 7); rc('#44689c', x + 2, 16, 30, 1); for (const [a, b, w] of [[7, 18, 5], [6, 20, 9], [18, 19, 7], [17, 21, 10]]) rc(GOLD[3], x + a, b, w, 1); rc(GOLD[5], x + 9, 17, 2, 1); rc(GOLD[5], x + 20, 18, 2, 1); } rc(GOLD[2], 0, 23, 320, 1); rc('#100c1c', 0, 24, 320, 1);
      };
      // 滴漏的石座：一階一階的白玉須彌座，上面一圈蓮瓣，正面雕海浪和雲
      const STONE = P.rampOf('#7e76a6'), step = (x0, x1, y) => {
        const w = x1 - x0, m = (x0 + x1) / 2; rc('#1a1634', x0 - 2, y, w + 4, 141 - y); for (let yy = y; yy < 141; yy++) for (let x = x0; x < x1; x++) px(x, yy, STONE, 0.6 - (x - x0) / w * 0.22 - (yy - y) / 320 + (N(x * 0.12, yy * 0.12, 5) - 0.5) * 0.4);
        for (const [a, b, c] of [[0, 1, 5], [1, 2, 4], [3, 1, 1]]) rc(STONE[c], x0 - 3, y + a, w + 6, b); for (let x = x0 - 1; x < x1; x += 5) { rc(STONE[4], x, y + 5, 4, 1); rc(STONE[3], x, y + 6, 4, 1); rc(STONE[4], x + 1, y + 7, 2, 1); rc(STONE[0], x + 4, y + 5, 1, 3); } rc(STONE[0], x0, y + 8, w, 1);
        for (const [a, b, c] of [[134, 1, 4], [135, 3, 3], [138, 1, 0], [139, 2, 2]]) rc(STONE[c], x0 - (a > 138 ? 3 : 1), a, w + (a > 138 ? 6 : 2), b);
        const a = y + 11, h = 131 - a; if (h < 8) return; rc(STONE[1], x0 + 3, a, w - 6, h); rc(STONE[0], x0 + 3, a, w - 6, 1); rc(STONE[4], x0 + 3, a + h, w - 6, 1);
        for (let x = x0 + 4; x < x1 - 4; x++) for (let r = 0; r < 3; r++) { const c = x0 + 4 + (r % 2) * 4 + Math.round((x - x0 - 4 - (r % 2) * 4) / 8) * 8, d = Math.abs(x - c), t = a + h - 3 - r * 4 - Math.round(Math.sqrt(Math.max(0, 17 - d * d))) + 3; if (t > a + 1) { rc(STONE[4], x, t, 1, 1); rc(STONE[2], x, t + 1, 1, 2); } }
        if (h > 24) for (const [dx, dy, l] of [[-6, 0, 9], [-3, -2, 8], [1, 2, 9], [-9, 3, 7]]) { rc(STONE[4], m + dx, a + h / 2 - 7 + dy, l, 1); rc(STONE[3], m + dx + 1, a + h / 2 - 6 + dy, l - 2, 1); }
      };
      // 受水壺：直筒的銅桶，三隻獸腳；刻箭從蓋子中間浮上來，小銅人站在蓋上指著刻度
      const receiver = (cx, y0, y1) => {
        for (let y = y0; y < y1 - 3; y++) for (let i = -13; i < 13; i++) { const q = i / 13, r = y - y0, ring = r === 4 || r === 5 || r === y1 - y0 - 8, key = r > 9 && r < 20 && ((i + 39) % 6 < 4) && ((r % 4) !== 1 || (i + 39) % 6 === 0); px(cx + i, y, !ring && N((cx + i) * 0.15, y * 0.12, 9) > 0.68 ? GREEN : ring ? GOLD : BRONZE, 0.76 - (q + 0.35) * (q + 0.35) * 0.52 + (ring ? 0.1 : 0) + (r > 9 && r < 20 ? (key ? 0.12 : -0.22) : 0) + (N(cx + i * 0.5, y * 0.4, 2) - 0.5) * 0.2); }
        for (const [d, w] of [[-15, 30], [-13, 26]]) rc(d === -15 ? GOLD[4] : GOLD[2], cx + d, y0 + (d === -15 ? 0 : 1), w, 1); for (const x of [-12, -2, 8]) { rc(BRONZE[1], cx + x, y1 - 4, 5, 4); rc(BRONZE[4], cx + x, y1 - 4, 2, 3); rc(BRONZE[0], cx + x, y1, 6, 1); }
        for (let y = y0 - 58; y < y0; y++) { rc('#e8dcb4', cx + 1, y, 3, 1); rc('#fff8dc', cx + 1, y, 1, 1); rc('#a89468', cx + 3, y, 1, 1); if (y % 4 === 0) rc(y % 16 === 0 ? '#b03c34' : '#5c4838', cx + 1, y, y % 16 === 0 ? 3 : 2, 1); } for (const [x, y, w] of [[2, -63, 1], [1, -62, 3], [0, -61, 5], [1, -60, 3], [1, -59, 3]]) rc(GOLD[4], cx + x, y0 + y, w, 1); rc(GOLD[5], cx + 1, y0 - 61, 1, 2);
        const m = cx - 7, b = y0 - 1; rc(BRONZE[1], m - 4, b - 1, 9, 2); rc(BRONZE[2], m - 3, b - 9, 7, 8); rc(BRONZE[4], m - 3, b - 9, 2, 8); rc(BRONZE[1], m + 2, b - 8, 2, 7); rc(GOLD[3], m - 3, b - 5, 7, 1); rc(BRONZE[3], m - 2, b - 15, 6, 6); rc(BRONZE[5], m - 2, b - 15, 2, 4); rc(BRONZE[1], m + 3, b - 14, 1, 4); rc(GOLD[2], m - 1, b - 18, 4, 3); rc(GOLD[4], m - 1, b - 18, 1, 3); rc('#120c18', m, b - 12, 1, 1); rc('#120c18', m + 2, b - 12, 1, 1); rc(BRONZE[4], m + 3, b - 8, 5, 2); rc(BRONZE[5], m + 7, b - 9, 1, 2);
      };
      // 齒輪架：跟著刻箭走的齒輪，兩根木柱夾著（會轉，位置在 art-08 的 GEARS.yq2b，要搬就一起搬）
      const works = () => {
        for (let y = 84; y < 89; y++) for (let x = 238; x < 309; x++) px(x, y, WOOD, 0.7 - (y - 84) * 0.12 + (N(x * 0.1, y, 6) - 0.5) * 0.3); rc(WOOD[2], 250, 48, 4, 36); rc(WOOD[4], 250, 48, 1, 36);
        for (const [x, w] of [[238, 5], [304, 5]]) for (let y = 44; y < 140; y++) for (let i = 0; i < w; i++) px(x + i, y, WOOD, 0.76 - i / w * 0.5 + (N(i, y * 0.12, x) - 0.5) * 0.24);
        for (const y of [44, 118]) { rc(WOOD[4], 232, y, 84, 1); rc(WOOD[2], 232, y + 1, 84, 3); rc(WOOD[0], 232, y + 4, 84, 1); for (const x of [239, 305]) { rc(GOLD[2], x, y, 3, 4); rc(GOLD[5], x, y, 1, 1); } } BGX.line(g, 243, 138, 304, 122, WOOD[1], 2);
        rc('#120c1a', 234, 139, 80, 2); P.gear(g, 276, 86, 22, '#9a7440', { teeth: 18, spokes: 6, rot: 0.1, verdigris: true }); P.gear(g, 252, 61, 10, '#b88c48', { teeth: 9, spokes: 4, rot: 0.3 });
      };
      const bucket = (x, y) => { rc('#1c1838', x - 2, y, 17, 2); for (let j = 0; j < 11; j++) for (let i = 0; i < 13 - (j >> 2); i++) px(x + (j >> 3) + i, y - 10 + j, P.rampOf('#8a6448'), (i % 4 === 3 ? 0.24 : 0.78 - i * 0.045) + (j === 3 || j === 8 ? -0.3 : 0)); rc('#241c30', x + 1, y - 10, 11, 1); rc(WATER[0], x + 1, y - 9, 11, 1); rc(WATER[2], x + 3, y - 9, 4, 1); for (let i = 0; i < 13; i++) rc('#c09870', x + i, y - 11 - Math.round(Math.sin(i / 12 * Math.PI) * 6), 1, 1); P.limb(g, [[x + 9, y - 10], [x + 17, y - 19]], 1.4, 1.4, '#a88058'); };

      sky(); P.railing(g, 0, 138, 158, 138, '#a49cc8', { gap: 15, h: 14 }); P.railing(g, 230, 138, 319, 138, '#a49cc8', { gap: 15, h: 14 });
      // 石地：雨打進來過，濕的地方映著天上的雷光
      P.slabs(g, 138, '#746c9c', { hz: 92, vx: 194, rowH: 13, tileW: 44, seed: 7, crack: 0.3, tone: (x, y) => 0.05 - Math.abs(x - 194) / 900 });
      for (const [x, y, w, h] of [[146, 146, 20, 3], [200, 152, 19, 3], [181, 172, 15, 2]]) for (let j = -h; j <= h; j++) for (let i = -w; i <= w; i++) { const d = (i / w) ** 2 + (j / h) ** 2 + (N((x + i) * 0.13, (y + j) * 0.5, 6) - 0.5) * 0.7; if (d < 0.9) rc(d > 0.7 ? '#4c467c' : P.pick(['#2c2a5c', '#4a478c', '#7c78c4', '#c8c4f4'], cl(0.5 - Math.abs(x + i - 194) / 220 + (N((x + i) * 0.1, (y + j) * 0.9, 8) - 0.5) * 0.9), x + i, y + j), x + i, y + j, 1, 1); }
      for (let y = 134; y < 141; y++) rc(['#e4def8', '#c0b8e0', '#9088b8', '#5c5488', '#d4ccf0', '#a8a0cc', '#6c6498'][y - 134], 166 - (y > 137 ? 3 : 0), y, 57 + (y > 137 ? 6 : 0), 1);
      works(); roof(); for (const x of [2, 80, 156, 224, 311]) P.column(g, x, 24, 141, 10, '#8a3a38', { gold: '#b88c40', stone: '#8c84b0' });
      for (const [x, y, w, h, o] of [[22, 32, 15, 12, { dry: 1, s: -1 }], [66, 38, 18, 15, { dry: 0.8 }], [102, 31, 13, 11, { dry: 0.4 }], [116, 48, 15, 13, { dry: 1, s: -1 }], [150, 34, 13, 11, { dry: 0.7, s: -1 }], [242, 33, 12, 10, { dry: 0.5, s: -1 }], [298, 34, 17, 14, { dry: 1 }]]) hang(x, y, w, h, o);
      step(18, 56, 74); step(56, 90, 96); step(90, 120, 115); pot(37, 45, 30, 28, { wet: 1 }); pot(73, 70, 27, 25, { wet: 1 }); pot(105, 94, 22, 20, { wet: 1 }); receiver(134, 110, 141);
      for (const [x, y0, y1] of [[56, 68, 71], [90, 90, 94], [120, 111, 112]]) for (let y = y0; y < y1; y += 2) rc(WATER[2], x, y, 1, 1);
      bucket(150, 151); for (let i = 0; i < 7; i++) { const u = i / 6, x = 192 - u * 26 + (i % 2 ? 3 : 0), y = 143 + u * 7; rc('#4c467c', x, y, 4, 1); rc('#7c78c4', x, y, 1, 1); }
      return { L: [...(calm ? [] : [{ x: 194, y: 62, c: '#b8b0ff', r: 24 }]), { x: 37, y: 46, c: '#9cd0f8', r: 9 }, { x: 137, y: 104, c: '#ffe0a0', r: 9 }], fx: ['sparkles', 'drips'] };
    },

    // 深層・斷劍深淵：裂谷岩層斷崖、斷裂鐵鏈、寒氣漩渦與分層懸浮靈劍陣
    j4(g, R) {
      P.ditherGrad(g, 0, 180, ['#040610', '#0c1228', '#1c2a4c', '#345078']);
      P.stars(g, R, 72, 96, '#c8dcff');
      P.moon(g, 64, 30, 12, '#eef2fc', '#9cc4ff', '#16223e');
      P.peaks(g, R, 134, 52, '#263858', { lit: '#48648e', dark: '#121c32', snow: '#b0c2dc', mist: '#7c94bc', mistH: 18, mistA: 0.46, count: 5 });
      P.cloudSea(g, R, 146, 30, '#8ca2c8', '#465a80', '#1a2644');
      P.ditherGlow(g, 160, 106, 56, '#78ccff', 0.42); P.ditherGlow(g, 160, 118, 28, '#c8f0ff', 0.36);
      for (let i = 0; i < 12; i++) P.sword(g, 112 + R() * 96, 62 + R() * 88, 8 + R() * 6, '#6480a8', Math.round((R() - 0.5) * 4));
      // 兩側裂谷斷崖
      const pal = ['#080c18', '#10182a', '#1c2840', '#2c3e5e', '#48648c', '#90b4dc'];
      const w = (y, k) => 90 - (y - 74) * 0.24 + (P.vnoise(y * 0.08, k, 5) - 0.5) * 30, top = (x, k) => 76 + (P.vnoise(x * 0.09, k, 6) - 0.5) * 9;
      P.crag(g, { x0: 0, x1: 116, y0: 66, pal, seed: 41, lightX: 1, cw: 15, ch: 24, snow: '#d0dff0', snowH: 3, inside: (x, y) => y >= top(x, 1) && x < w(y, 1), tone: (x, y) => -0.16 + x / 300 - Math.max(0, y - 120) * 0.002 });
      P.crag(g, { x0: 204, x1: 320, y0: 66, pal, seed: 42, cw: 15, ch: 24, snow: '#d0dff0', snowH: 3, inside: (x, y) => y >= top(x, 4) && 319 - x < w(y, 4), tone: (x, y) => -0.16 + (319 - x) / 300 - Math.max(0, y - 120) * 0.002 });
      P.jian(g, 34, 30, 80, 6, { c: '#9ab0cc', tilt: -5, chip: true, tassel: 12 }); P.sword(g, 56, 78, 16, '#8a9cb8', 3); P.jian(g, 284, 34, 80, 6, { c: '#9ab0cc', tilt: 6, chip: true, tassel: 12 }); P.sword(g, 262, 78, 14, '#8a9cb8', -2);
      P.snowPine(g, 12, 80, 34, { seed: 4 }); P.snowPine(g, 306, 80, 36, { seed: 7 }); P.snowPine(g, 74, 78, 18, { seed: 9 });
      // 從崖壁垂下、斷在半空的鎖妖鐵鏈
      for (const [cx, a, b] of [[76, 84, 150], [246, 82, 142]]) for (let y = a; y < b; y += 6) { const x = Math.round(cx + Math.sin(y * 0.06) * 4), o = ((y - a) / 6) & 1; g.fillStyle = '#7488a8'; if (o) g.fillRect(x, y, 2, 6); else { g.fillRect(x - 1, y, 4, 1); g.fillRect(x - 1, y + 5, 4, 1); g.fillRect(x - 1, y, 1, 6); g.fillRect(x + 2, y, 1, 6); } g.fillStyle = '#c4d4ea'; g.fillRect(x - (o ? 0 : 1), y, 1, 3); }
      // 懸在裂谷中央的靈劍陣，正中一把最大
      for (const [sx, sy, sh, tilt] of [[116, 58, 17, -2], [138, 40, 20, 1], [184, 44, 18, -1], [204, 60, 20, 2], [128, 114, 19, 2], [194, 118, 18, -2], [144, 146, 16, -1], [180, 148, 15, 1]]) { P.ditherGlow(g, sx, sy - (sh >> 1), 9, '#98dcff', 0.28); P.sword(g, sx, sy, sh, '#d8f0ff', tilt); }
      P.pxRing(g, 160, 124, 30, 7, 0, '#6cc8f4'); P.pxRing(g, 160, 124, 22, 5, 0, '#b8ecff'); P.jian(g, 160, 50, 126, 9, { c: '#cce4fa', rune: '#50c0ff', tassel: 18 });
      // 我們站的這一道岩架：薄雪、碎石，插著斷掉的舊劍
      const ledge = (x) => 157 + 1.8 * Math.sin(x * 0.07) + (P.vnoise(x * 0.12, 3, 8) - 0.5) * 5; rockSnow(g, 150, (x, y) => y >= ledge(x), { seed: 14, hz: 96, cover: 0.4, pal: CLIFF.slice(0, 5), sn: ['#33456a', '#4a5f88', '#6880aa', '#8ea6cc', '#c0d4ee'], tone: (x, y) => -0.06 - (y - 157) * 0.004 }); for (let x = 0; x < 320; x++) { const y = Math.ceil(ledge(x)); px1(g, x, y, P.hash(x >> 1, 1, 6) > 0.3 ? '#c4d8f2' : '#6c84ac'); }
      for (const [x, y, w, h] of [[150, 160, 12, 6], [196, 161, 9, 5], [288, 162, 16, 9], [4, 164, 16, 9]]) P.snowRock(g, x, y, w, h, x + 1, CLIFF.map((c) => P.shade(c, -0.12)));
      blades(g, [[10, 162, 26, { a: -0.3, w: 2.6, seed: 3, rust: 0.4 }], [140, 161, 20, { a: 0.24, w: 2.2, seed: 8, rust: 0.5 }], [170, 163, 15, { a: 0.4, w: 2.6, kind: 'stump', seed: 11, rust: 0.5 }], [206, 162, 22, { a: -0.18, w: 2.3, seed: 16, rust: 0.4 }], [282, 163, 26, { a: 0.26, w: 2.8, seed: 19, rust: 0.35, tassel: ['#a83a34', 10, 1] }], [300, 166, 18, { a: -0.2, w: 2.8, kind: 'tip', seed: 23, rust: 0.4 }], [314, 170, 30, { a: -0.24, w: 3.4, seed: 27, rust: 0.5 }]]);
      return { L: [{ x: 160, y: 106, c: '#a0e0ff', r: 26 }], fx: ['wisps', 'sparkles'] };
    },

    // 斷劍之底、中軍帳、斷岸盡頭：深層頭目的地盤，畫法在 js/art-09.js 的 Lair201
    j5(g, R) { return Lair201.j5(g, R); },
    q7(g, R) { return Lair235.q7(g, R, { lavaShore }); },
    w5(g) { return Lair235.w5(g); }, gx5(g) { return Lair235.gx5(g); }, jy5(g) { return Lair235.jy5(g); },
    h5(g, R) { return Lair201.h5(g, R); },
    x5(g, R) { return Lair201.x5(g, R); },

    // 沙漏之心：星穹雲霧、古韻雕門、璀璨輪迴沙漏與星砂
    jl5(g, R) {
      P.ditherGrad(g, 0, 152, ['#04030c', '#0e0a20', '#1c1438', '#2a1e4c']);
      for (let y = 0; y < 140; y++) for (let x = 0; x < 320; x++) { const u = y - 92 + x * 0.3, v = P.vnoise(x * 0.024, y * 0.045, 5) * 0.7 + P.vnoise(x * 0.08, y * 0.13, 6) * 0.3 - 0.34 - Math.abs(u) / 110; if (v * 36 > BAYER4[y & 3][x & 3]) { g.fillStyle = v > 0.27 ? '#5a3f8c' : v > 0.14 ? '#43306e' : '#2c1f50'; g.fillRect(x, y, 1, 1); } }   // 星雲順著星河鋪過去
      P.milkyWay(g, R, 10, 146, 310, 18, 24, '#5a4898', '#f0e4ff');
      P.stars(g, R, 120, 148, '#e8e0ff', '#ffe8a8');
      P.peaks(g, R, 148, 22, '#181030', { lit: '#302258', dark: '#0c081a', mist: '#6e5ca4', mistH: 10, mistA: 0.3, count: 5 });
      // 走過來的那一條長廊散了：一扇一扇的門浮在星空裡，越遠越小，縫裡還有一點早晨的光
      for (const [x, y, h, c, k] of [[8, 30, 9, '#34265a', '#8c6c78'], [44, 18, 8, '#34265a', '#8c6c78'], [92, 26, 9, '#34265a', '#8c6c78'], [134, 14, 8, '#34265a', '#8c6c78'], [66, 48, 13, '#46305f', '#c09478'], [118, 50, 12, '#46305f', '#c09478'], [14, 72, 21, '#6a385a', '#f0bc80'], [96, 90, 25, '#7c3a54', '#ffcc88'], [150, 74, 14, '#46305f', '#c09478'], [44, 116, 33, '#8c3c4c', '#ffcc88'], [134, 124, 20, '#6a385a', '#f0bc80']]) P.farDoor(g, x, y, h, c, k);
      // v58：門框和沙漏移到右邊
      const H = HG58;
      P.ditherGlow(g, H.X, 84, 92, '#ffd884', 0.44);
      P.ditherGlow(g, H.X, 84, 56, '#fff0c0', 0.46);
      // 飛簷古門框：圓柱、翹起來的屋角
      g.fillStyle = '#2c1a10'; g.fillRect(H.X - 54, 12, 108, 139);
      for (const x0 of [H.X - 54, H.X + 46]) ['#4a2c1a', '#7a5032', '#a87848', '#8c5e38', '#6a4428', '#4e301c', '#38220f', '#241408'].forEach((c, i) => { g.fillStyle = c; g.fillRect(x0 + i, 14, 1, 137); });
      for (const x0 of [H.X - 56, H.X + 44]) { g.fillStyle = '#5c5468'; g.fillRect(x0, 145, 12, 6); g.fillStyle = '#8c84a0'; g.fillRect(x0, 145, 12, 1); g.fillStyle = '#c89038'; g.fillRect(x0 + 2, 22, 8, 2); g.fillRect(x0 + 2, 140, 8, 1); }
      for (let i = -68; i < 68; i++) { const u = Math.abs(i + 0.5) / 68, y = Math.round(10 - Math.pow(u, 5) * 7), h = u > 0.93 ? 2 : 6; g.fillStyle = '#26160e'; g.fillRect(H.X + i, y, 1, h); g.fillStyle = (i & 3) === 0 ? '#5a3c28' : '#3e281a'; g.fillRect(H.X + i, y - 1, 1, Math.max(1, h - 2)); g.fillStyle = '#e8be58'; g.fillRect(H.X + i, y - 2, 1, 1); }
      // 門裡的光：從沙漏的腰身往外一圈圈變暗，用網點接起來
      const inn = ['#fffbe8', '#fff0c4', '#ffe09a', '#f4c670', '#d89c50', '#a8703c'], B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      for (let y = 17; y < 150; y++) for (let x = H.X - 46; x < H.X + 46; x++) { const v = Math.hypot((x - H.X) / 46, (y - 84) / 76) * 3.9 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.9; g.fillStyle = inn[Math.max(0, Math.min(5, Math.floor(v)))]; g.fillRect(x, y, 1, 1); }
      g.fillStyle = 'rgba(60,28,20,0.45)'; g.fillRect(H.X - 46, 17, 92, 3); g.fillRect(H.X + 43, 17, 3, 133);
      P.slabs(g, 150, '#3a2d58', { hz: 98, vx: 160, rowH: 12, tileW: 46, seed: 6, crack: 0.34, tone: (x, y) => -0.1 - (y - 150) / 260 });
      for (let i = 0; i < 90; i++) { const u = P.hash(i, 1, 9), x = Math.round(196 - u * u * 190), y = 153 + Math.round(P.hash(i, 2, 9) * 24); g.fillStyle = i % 4 ? '#8a6438' : '#e8b858'; g.fillRect(x, y, 1 + (i % 3 === 0 ? 1 : 0), 1); }   // 漏出來的砂被風帶開，往左邊越來越少
      // 門裡的光照在地上，底座壓出一塊影子
      for (let y = 151; y < 172; y++) for (let x = H.X - 74; x < H.X + 74; x++) { const u = (y - 151) / 21, a = Math.abs(x + 0.5 - H.X); if (a > 46 + u * 26) continue; if (B4[(y & 3) * 4 + (x & 3)] / 16 < (1 - u) * 0.62) { g.fillStyle = a < 30 ? '#8a5c34' : '#5c3c30'; g.fillRect(x, y, 1, 1); } }
      for (let y = 148; y < 158; y++) for (let x = H.X - 42; x < H.X + 44; x++) if (Math.hypot((x - H.X - 1) / 42, (y - 151) / 6) < 1) { g.fillStyle = '#0c0712'; g.fillRect(x, y, 1, 1); }
      // 輪迴沙漏本體（每一格的顏色在檔案最前面的 HG58）
      for (let y = 16; y < 158; y++) for (let x = 206; x < 280; x++) { const c = H.at(x, y); if (c) { g.fillStyle = H.COL[c]; g.fillRect(x, y, 1, 1); } }
      // 底座旁邊漏出來的砂
      for (const [cx, rx, h] of [[208, 13, 4], [282, 11, 3], [222, 9, 2]]) for (let i = -rx; i < rx; i++) { const hh = Math.round(h * (1 - (i / rx) * (i / rx))); if (hh > 0) { g.fillStyle = i < -rx * 0.2 ? '#f8c44c' : i < rx * 0.4 ? '#e69c2c' : '#a8641c'; g.fillRect(cx + i, 157 - hh, 1, hh); g.fillStyle = '#fff0a0'; if (i < 0) g.fillRect(cx + i, 157 - hh, 1, 1); } }
      for (let i = 0; i < 52; i++) {
        g.fillStyle = i % 2 ? '#ffe078' : '#d89c38';
        g.fillRect(Math.round(H.X - 56 + R() * 112), Math.round(150 + R() * 26), 2, 1);
      }
      return { L: [{ x: H.X, y: 84, c: '#fff0a8', r: 30 }], fx: ['sparkles', 'dust'] };
    },

    // ============================================================
    //  偃師地宮 全五層精密機關像素重繪（y1, y2, y2b, y3, y4）
    // ============================================================

    // 偃師地宮・機關迴廊：一塊一塊鉚釘銅板的牆上嵌滿大大小小的齒輪，兩座拱龕裡看得到牆後面的機關；腳下的石板有幾塊已經陷下去，縫裡透出青光
    y1(g, R) {
      const fat = true, cool = P.pool([[118, 74, 44, 0.95], [202, 74, 44, 0.95]]), dim = (x, y) => -0.07 - Math.max(0, 30 - y) * 0.006 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.1;
      P.bronzeWall(g, 0, 0, 320, 134, { seed: 21, tone: dim, cool, verd: 0.46 });
      P.bronzeBand(g, 0, 320, 0, { seed: 9, tone: (x, y) => dim(x, y) - 0.08 }); P.bronzeBand(g, 0, 320, 122, { seed: 10, tone: dim, cool });
      // 銅管：上面一條橫的、中間一條直的把兩條接起來
      P.brassPipe(g, 0, 22, 320, 22, 6, { step: 44, off: 30, seed: 3, valve: 134, cool });
      P.brassPipe(g, 152, 24, 152, 108, 5, { step: 30, off: 8, seed: 4, cool });
      // 牆上嵌齒輪的圓槽
      P.gearWell(g, [[36, 52, 28], [18, 92, 16]], { seed: 5, tone: dim }); P.gearWell(g, [[272, 48, 31], [298, 86, 19]], { seed: 6, tone: dim }); P.gearWell(g, [[162, 24, 22], [162, 50, 14]], { seed: 7, tone: dim, cool }); P.gearWell(g, [[134, 92, 12]], { seed: 8, tone: dim, cool }); P.gearWell(g, [[188, 46, 11]], { seed: 9, tone: dim, cool });
      // 兩座拱龕：一圈一圈的銅拱券，裡面是牆後面的機關，掛著鐵鍊
      for (const ax of [88, 232]) {
        P.mechNiche(g, ax, 36, 22, 126, { seed: ax, cool });
        P.chain(g, ax - 12, 18, 122, '#5a4a38'); P.chain(g, ax + 12, 18, 122, '#4e4032');
      }
      P.gear(g, 98, 36, 11, '#3a2c1e', { teeth: 10, spokes: 4, shadow: false, rot: 0.35, fat }); P.gear(g, 222, 30, 10, '#3a2c1e', { teeth: 10, spokes: 4, shadow: false, rot: 0.1, fat });
      P.gear(g, 88, 72, 20, '#4c3a28', { teeth: 14, spokes: 5, shadow: false, rot: 0.2, fat });
      P.gear(g, 232, 66, 22, '#483828', { teeth: 16, spokes: 6, shadow: false, rot: 0.4, fat });
      P.gear(g, 162, 24, 17, '#5a442a', { teeth: 12, spokes: 4, rot: 0.15, fat });
      // 左邊三個、右邊三個咬在一起的齒輪，中間一個小的
      P.gear(g, 36, 52, 21, '#9e763c', { teeth: 14, spokes: 6, verdigris: true, rot: 0.1, fat });
      P.gear(g, 67, 79, 13, '#b88c48', { teeth: 10, spokes: 4, rot: 0.45, core: '#4ce8f8', fat });
      P.gear(g, 18, 92, 12, '#785a34', { teeth: 10, holes: 'holes', rot: 0.22, fat });
      P.gear(g, 272, 48, 24, '#a67c40', { teeth: 16, spokes: 6, verdigris: true, rot: 0.25, fat });
      P.gear(g, 298, 86, 14, '#c0944c', { teeth: 11, spokes: 5, rot: 0.08, fat });
      P.gear(g, 242, 84, 11, '#7c5c34', { teeth: 9, spokes: 4, core: '#4ce8f8', rot: 0.3, fat });
      P.gear(g, 162, 50, 10, '#b48844', { teeth: 9, spokes: 4, rot: 0.5, fat });
      P.gear(g, 134, 92, 8, '#96703a', { teeth: 9, spokes: 4, holes: 'spokes', rot: 0.2, fat }); P.gear(g, 188, 46, 7, '#a87e42', { teeth: 8, spokes: 4, holes: 'spokes', rot: 0.6, fat });
      // 牆上的青色靈燈
      for (const lx of [118, 202]) P.mechLamp(g, lx, 72);
      // 會下陷的石板
      const down = { '1,0': 7, '2,-1': 6, '2,2': 6, '3,1': 5, '0,-3': 7, '3,-4': 5 };
      P.sinkFloor(g, 133, { hz: 56, tw: 46, th: 0.13, seed: 5, sunk: (r, b) => down[r + ',' + b] || 0, inlay: (r, b) => (r === 1 && b === -1 ? 2 : r === 2 && b === 1 ? 1 : 0), rail: (r) => r === 2 || r === 0, cool: P.pool([[118, 134, 60, 0.4], [202, 134, 60, 0.4]]), tone: (x, y) => 0.02 - Math.max(0, 140 - y) * 0.02 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.08 });
      // 前面的東西（會轉的齒輪畫完以後再蓋一次）：兩邊的銅柱、壓在齒輪前面的銅管、右邊角落掉下來的齒輪
      P.gearFront(g, 'y1', (q) => {
        P.brassPipe(q, 0, 109, 320, 109, 7, { step: 39, off: 9, seed: 8, valve: 184, cool });
        for (const x of [0, 311]) P.mechPost(q, x, 0, 138, 9, { seed: x + 1, tone: () => -0.04 });
        P.leanGear(q, 303, 177, 13, '#96703a', { rot: 0.5 });
      });
      for (const [x, y] of [[276, 174], [271, 177], [132, 172], [139, 175], [204, 173], [285, 166]]) { P.shadow(g, x + 1, y + 1, 2, 1, 0.6); g.fillStyle = P.BRZ[3]; g.fillRect(x, y, 2, 2); g.fillStyle = P.BRZ[5]; g.fillRect(x, y, 1, 1); }
      return { L: [{ x: 118, y: 72, c: '#60e8f8', r: 14 }, { x: 202, y: 72, c: '#60e8f8', r: 14 }], fx: ['dust'] };
    },

    // 偃師地宮・齒輪大殿：大齒輪從天花板垂下來咬在一起，兩排青銅人俑一左一右往裡站，地上嵌著一個大銅齒輪
    y2(g, R) {
      const fat = true, warm = P.pool([[136, 140, 74, 0.8], [184, 140, 74, 0.8]]), cool = P.pool([[160, 26, 74, 0.5]]), dim = (x, y) => -0.14 - Math.max(0, 60 - y) * 0.002 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.08;
      P.hewnWall(g, 0, 0, 320, 140, { seed: 33, bw: 40, bh: 20, tone: dim, warm, cool });
      for (const x of [65, 111, 203, 249]) P.mechPost(g, x, 0, 132, 7, { seed: x, ring: 47, tone: (a, b) => dim(a, b) - 0.02, warm, cool });
      P.brassPipe(g, 20, 96, 300, 96, 6, { step: 46, off: 26, seed: 5, warm, tone: () => -0.08 });
      // 掛下來的鐵鍊和銅錘
      for (const x of [44, 110, 210, 276]) { P.chain(g, x, 0, 104, '#6a5842'); P.plumb(g, x, 104); }
      // 後面暗處的兩個大齒輪
      P.gear(g, 114, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.3, fat });
      P.gear(g, 206, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.1, fat });
      // 天花板垂下來的主齒輪、左右兩個副輪、下面兩個小的
      P.ditherGlow(g, 160, 28, 58, '#f0b858', 0.2);
      P.gear(g, 160, 26, 46, '#9c7238', { teeth: 24, toothLen: 5, spokes: 8, core: '#4ef0ff', verdigris: true, rot: 0.12, fat });
      P.gear(g, 82, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.38, fat });
      P.gear(g, 238, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.2, fat });
      P.gear(g, 52, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.15, fat });
      P.gear(g, 268, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.5, fat });
      P.bronzeBand(g, 0, 320, 128, { seed: 12, tone: (x, y) => dim(x, y) + 0.06, warm });
      // 石板地，中間嵌著一個大銅齒輪
      P.sinkFloor(g, 139, { hz: 50, tw: 52, th: 0.14, seed: 9, sunk: (r, b) => (r === 0 && b === 2 ? 6 : r === 3 && b === -3 ? 4 : 0), inlay: (r, b) => (Math.abs(b) === 3 && r === 1 ? 1 : 0), warm: P.pool([[136, 158, 70, 0.62], [184, 158, 70, 0.62]]), tone: (x, y) => -0.02 - Math.max(0, 146 - y) * 0.022 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.1 });
      P.flatGear(g, 160, 165, 33, '#7c5a2e', { teeth: 18, spokes: 6, rot: 0.1, sq: 0.35, inlaid: true, seed: 3 });
      // 前面的東西畫在另一張上：會轉的齒輪畫完以後，這一張要再蓋上去一次（art-08 的 gearFront）
      P.gearFront(g, 'y2', (q) => {
        for (const x of [9, 293]) P.mechPost(q, x, 0, 146, 18, { seed: x, ring: 38, eyes: '#50e8f8', base: 9, warm });
        const L = [[107, 144, 56], [74, 147, 66], [36, 151, 77]];
        L.forEach(([x, y, h], i) => { for (const s of [1, -1]) P.bronzeMan(q, s > 0 ? x : 320 - x, y, h, { halberd: i < 2, seed: 11 + i * 3 + (s < 0 ? 1 : 0), flip: -s, verd: 0.3, warm: P.pool([[s > 0 ? 136 : 184, 138, 66, 0.75]]), dim: i === 0 ? ['#2a1a10', 0.12] : null }); });
        P.mechBrazier(q, 136, 156, { seed: 1 }); P.mechBrazier(q, 184, 156, { seed: 2 });
      });
      return { L: [{ x: 136, y: 138, c: '#ffb050', r: 16, flame: true }, { x: 184, y: 138, c: '#ffb050', r: 16, flame: true }, { x: 160, y: 26, c: '#60e8ff', r: 16 }], fx: ['embers', 'dust'] };
    },

    // 偃師地宮・千機水閘：上面的石渠把暗河引進來，翻過銅嘴沖在大水車上，水車帶著右邊一排齒輪；長青苔的條石牆、石岸、前面一道暗渠
    y2b(g, R) {
      const fat = true, cool = P.pool([[36, 68, 46, 0.9], [98, 68, 46, 0.9], [200, 92, 40, 0.3]]), WET = P.pool([[146, 100, 46, 1], [146, 140, 60, 1], [70, 60, 90, 0.5]]), dim = (x, y) => -0.1 - Math.max(0, 34 - y) * 0.004 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.08;
      P.hewnWall(g, 0, 0, 320, 142, { seed: 52, bw: 36, bh: 18, tone: dim, cool, moss: 0.52, damp: WET });
      P.bronzeBand(g, 0, 320, 9, { seed: 6, tone: dim, verd: 0.6 });
      // 水車後面的拱槽
      P.mechNiche(g, 200, 92, 51, 142, { seed: 4, n: 19, rim: 8, stone: true, cool, moss: 0.5 });
      P.aqueduct(g, 0, 150, 33, { seed: 7, cool });
      P.sluice(g, 108, 17, 42);
      // 傳動的銅管和齒輪
      P.brassPipe(g, 0, 121, 128, 121, 6, { step: 36, off: 12, seed: 3, valve: 84, verd: 0.5 }); P.brassPipe(g, 259, 119, 320, 119, 6, { step: 32, off: 10, seed: 4, verd: 0.5 });
      P.gearWell(g, [[58, 92, 21], [28, 106, 14]], { seed: 5, tone: () => -0.06, cool }); P.gearWell(g, [[276, 44, 27], [299, 80, 18]], { seed: 6, tone: () => -0.06 });
      P.gear(g, 58, 92, 16, '#8e6a38', { teeth: 12, spokes: 5, verdigris: true, rot: 0.2, fat });
      P.gear(g, 28, 106, 10, '#725630', { teeth: 9, spokes: 4, rot: 0.5, fat });
      P.gear(g, 276, 44, 21, '#a47c40', { teeth: 15, spokes: 6, verdigris: true, rot: 0.14, fat });
      P.gear(g, 299, 80, 13, '#bc924c', { teeth: 10, spokes: 4, rot: 0.42, fat });
      P.gear(g, 262, 88, 11, '#7a5c32', { teeth: 9, spokes: 4, rot: 0.1, fat });
      P.waterwheel(g, 200, 92, 44);
      P.ditherGlow(g, 200, 92, 20, '#48f0ff', 0.4);
      for (const x of [36, 98]) P.mechLamp(g, x, 68, { r: 24 });
      // 暗渠、瀑布在水車前面（art-08 轉完水車以後照形狀再蓋一次）：從銅嘴翻下來的水沖在左邊的水斗上，落進暗渠濺成白沫
      P.gearFront(g, 'y2b', (q) => {
        P.kerbStone(q, 134, 7, { seed: 8, moss: 0.5, wet: 1, cool: P.pool([[148, 138, 50, 0.7]]), inside: (x) => x < 150 || x > 250 });
        P.water(q, R, 140, 151, '#1e526e', '#0e2c3e', 90, '#b8f0ff');
        P.falls(q, 142, 12, 39, 144, ['#1d5a78', '#3488ac', '#6cc0de', '#b0e8f6', '#f2fdff'], 6);
        for (const [x, y] of [[155, 78], [157, 86], [154, 97], [158, 107], [155, 117], [157, 126], [139, 104], [138, 128]]) { q.fillStyle = '#e4faff'; q.fillRect(x, y, 2, 1); q.fillStyle = '#8ad8f4'; q.fillRect(x + 2, y + 1, 1, 2); }
        for (let i = 0; i < 70; i++) { const w = i < 44 ? [148, 62] : [196, 74], x = Math.round(w[0] + (R() - 0.5) * w[1] * (i < 44 ? R() : 1)), y = Math.round(139 + R() * (i < 44 ? 10 : 4)); q.fillStyle = i % 2 ? '#eefcff' : '#8cdcf8'; q.fillRect(x, y, 1 + (i % 3), 1); }   // 瀑布底下、水車入水的地方
      });
      P.ditherGlow(g, 148, 138, 24, '#c0f4ff', 0.4);
      // 渠邊的石板走道：濕的，一塊鑄了銅格柵的看得到底下的水
      P.sinkFloor(g, 151, { hz: 52, tw: 50, th: 0.14, seed: 14, wet: 0.5, moss: 0.5, inlay: (r, b) => (r === 1 && b === 0 ? 3 : 0), cool: P.pool([[148, 150, 70, 0.4]]), tone: (x, y) => 0.02 - Math.pow(Math.abs(x - 160) / 160, 2) * 0.1 });
      P.kerbStone(g, 150, 4, { seed: 9, moss: 0.3, near: true });
      return { L: [{ x: 36, y: 68, c: '#60e8f8', r: 12 }, { x: 98, y: 68, c: '#60e8f8', r: 12 }, { x: 200, y: 92, c: '#48f0ff', r: 16 }], fx: ['drips', 'dust'] };
    },

    // 偃師地宮・偃師工坊：左邊工作台上躺著做到一半的機關人，一隻手還用鐵鍊吊著；牆上釘滿圖紙、層板上堆著零件，中間浮著一顆靈核，右邊獸嘴爐的火還燒著
    y3(g, R) {
      const fat = true, warm = P.pool([[252, 112, 112, 0.86], [126, 118, 46, 0.7]]), cool = P.pool([[160, 96, 54, 0.62]]), dim = (x, y) => -0.1 - Math.max(0, 40 - y) * 0.003 - Math.max(0, 60 - x) * 0.0012;
      P.hewnWall(g, 0, 16, 320, 141, { seed: 71, bw: 32, bh: 16, tone: dim, warm, cool, inside: (x, y) => x < 224 || x > 280 || y < 94 });
      // 頂上的木樑、兩根柱子
      P.mechBeam(g, 6, 12, { seed: 3, warm }); for (const x of [8, 301]) P.mechTimber(g, x, 18, 144, 11, { rings: [30, 98], warm });
      P.brassPipe(g, 200, 21, 301, 21, 5, { step: 36, off: 14, seed: 2, warm });
      // 牆上的齒輪鐘
      P.gearWell(g, [[160, 44, 19], [180, 56, 12]], { seed: 5, tone: () => -0.05 });
      P.gear(g, 160, 44, 14, '#7a5a30', { teeth: 12, spokes: 4, rot: 0.2, fat });
      P.gear(g, 180, 56, 8, '#9a723a', { teeth: 8, spokes: 4, rot: 0.5, fat });
      // 釘滿牆的圖紙
      [[28, 28, 28, 25, 0], [64, 24, 30, 27, 1], [102, 30, 26, 23, 2], [192, 28, 28, 25, 3], [228, 26, 30, 27, 4], [266, 30, 26, 24, 5]].forEach(([x, y, w, h, k]) => P.planSheet(g, x, y, w, h, k, { warm, cool }));
      // 層板上的零件、掛著的工具
      P.wallShelf(g, 22, 54, 78, { seed: 1 }); P.mechPart(g, 'jar', 31, 78); P.mechPart(g, 'coil', 41, 78); P.mechPart(g, 'jar', 48, 78, 0.7);
      P.wallShelf(g, 76, 136, 78, { seed: 2, cool }); P.mechPart(g, 'head', 87, 78, 0.84); P.mechPart(g, 'rolls', 104, 78); P.mechPart(g, 'box', 120, 78, 0.9); P.mechPart(g, 'coil', 131, 78, 0.8);
      P.toolRack(g, 184, 72, ['hammer', 'tongs', 'square'], { warm });
      // 靈核：銅座往上照，三圈環
      P.coreStand(g, 160, 144, 100); P.ditherGlow(g, 160, 96, 34, '#44f0ff', 0.48);
      P.pxRing(g, 160, 97, 20, 7, 0.25, '#4c3418'); P.pxRing(g, 160, 96, 20, 7, 0.25, '#d2a452'); P.pxRing(g, 160, 97, 16, 16, 0, '#3c2814'); P.pxRing(g, 160, 96, 16, 16, 0, '#a87c3e'); P.pxRing(g, 160, 96, 7, 19, -0.2, '#f4d284');
      BGX.disc(g, 160, 96, 6, '#28b8d8'); BGX.disc(g, 160, 96, 4, '#6cf4ff'); BGX.disc(g, 159, 95, 2, '#ecffff');
      // 石板地：靠爐子那邊映著火光
      P.sinkFloor(g, 141, { hz: 52, tw: 48, th: 0.14, seed: 23, inlay: (r, b) => (r === 1 && b === 0 ? 1 : 0), warm: P.pool([[252, 146, 90, 0.7], [126, 150, 50, 0.3]]), cool: P.pool([[160, 150, 46, 0.5]]), tone: (x, y) => 0.02 - Math.max(0, 147 - y) * 0.02 });
      P.beastForge(g, 252, 146); P.windBox(g, 293, 144, 22, 25, { warm }); P.anvil(g, 203, 149);
      // 工作台、躺在上面的機關人、檯面上的東西
      P.workBench(g, 26, 136, 126, 160, { seed: 4, warm: P.pool([[128, 118, 50, 0.8]]), cool: P.pool([[62, 114, 22, 0.6]]) });
      P.chain(g, 53, 18, 79, '#7a6850'); P.halfMan(g, 75, 127, { s: 1.1, warm: P.pool([[128, 112, 50, 0.6]]) }); P.mechLantern(g, 128, 126);
      // 地上：刨下來的木屑、掉落的齒輪、裝零件的木箱
      P.shavings(g, [[146, 164, 20, 7], [40, 172, 26, 5], [196, 160, 20, 5], [100, 175, 30, 4]], 9);
      P.leanGear(g, 5, 178, 12, '#8a6636', { rot: 0.7 }); P.leanGear(g, 184, 160, 6, '#b08444', { teeth: 9 }); P.partsBox(g, 288, 178, 27, 16, { warm: P.pool([[262, 150, 60, 0.7]]) });
      return { L: [{ x: 252, y: 126, c: '#ff8a34', r: 22, flame: true }, { x: 160, y: 96, c: '#48f0ff', r: 24 }, { x: 128, y: 117, c: '#ffc060', r: 10 }], fx: ['embers', 'sparkles'] };
    },

    // 偃師地宮(深層)・天樞機巢：暗處一層一層的大齒輪，兩邊的靈導管一節一節亮著，正中間是萬機天樞的巨核
    y4(g, R) {
      const fat = true, cool = P.pool([[160, 74, 128, 0.9]]);
      P.hiveBack(g, 'y4', { cool });
      // 左右咬在一起的齒輪
      P.gear(g, 52, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.18, fat });
      P.gear(g, 84, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.4, fat });
      P.gear(g, 34, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.1, fat });
      P.gear(g, 268, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.32, fat });
      P.gear(g, 236, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.08, fat });
      P.gear(g, 286, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.42, fat });
      // 正中間的巨核：兩層齒輪
      P.ditherGlow(g, 160, 74, 58, '#38d8ff', 0.44); P.ditherGlow(g, 160, 74, 30, '#a8faff', 0.52);
      P.gear(g, 160, 74, 42, '#7c5c2e', { teeth: 24, toothLen: 5, spokes: 8, rot: 0.06, verdigris: true, fat });
      P.gear(g, 160, 74, 24, '#cca04e', { teeth: 16, toothLen: 3, spokes: 6, core: '#5cf4ff', rot: 0.25, shadow: false, fat });
      // 站在齒輪前面的：兩圈星環、發亮的核、祭台地板（地上嵌一個大銅環，正對著核）
      P.gearFront(g, 'y4', (q) => {
        P.pxRing(q, 160, 75, 34, 11, 0.22, '#123c46'); P.pxRing(q, 160, 74, 34, 11, 0.22, '#68f4ff'); P.pxRing(q, 160, 75, 34, 11, -0.22, '#4a3216'); P.pxRing(q, 160, 74, 34, 11, -0.22, '#f2d078');
        BGX.disc(q, 160, 74, 7, '#2ad4f0'); BGX.disc(q, 160, 74, 5, '#7cf4ff'); BGX.disc(q, 159, 73, 3, '#e4ffff'); q.fillStyle = '#ffffff'; q.fillRect(158, 72, 2, 2);
        P.hiveFloor(q, { cool: P.pool([[160, 150, 130, 0.85]]) });
        P.flatGear(q, 160, 165, 34, '#8a6532', { teeth: 20, spokes: 8, rot: 0.1, sq: 0.32, inlaid: true, seed: 6 });
      });
      return { L: [{ x: 160, y: 74, c: '#60f0ff', r: 30 }, { x: 84, y: 44, c: '#60e8ff', r: 12 }, { x: 236, y: 44, c: '#60e8ff', r: 12 }], fx: ['dust', 'sparkles'] };
    },

    // 偃師地宮・天樞中樞：跟機巢同一個地方，巨核不見了，只剩拆空的核心座和斷掉的導管，右邊那一組齒輪停著；前面一座空著的圓台（萬機天樞站在上面）
    y5(g, R) {
      const fat = true, cool = P.pool([[248, 146, 86, 0.9], [84, 44, 50, 0.6], [18, 70, 46, 0.4]]);
      P.hiveBack(g, 'y5', { cool, dead: true });
      P.gear(g, 52, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.18, fat });
      P.gear(g, 84, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.4, fat });
      P.gear(g, 34, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.1, fat });
      P.gear(g, 268, 74, 24, '#4a3820', { teeth: 16, spokes: 6, rot: 0.32, fat }); P.gear(g, 236, 44, 13, '#56422a', { teeth: 10, spokes: 4, rot: 0.08, fat }); P.gear(g, 286, 118, 16, '#3e2e1c', { teeth: 12, holes: 'holes', rot: 0.42, fat });
      P.emptySeat(g, 132, 70, 34);
      P.hiveFloor(g, { cool: P.pool([[248, 152, 96, 0.8], [60, 150, 50, 0.3]]), dead: true });
      // 圓台
      P.ditherGlow(g, 248, 148, 48, '#38d8ff', 0.24); P.roundDais(g, 248, 150, 54, 8, 7, { seed: 3, cool: P.pool([[248, 150, 60, 0.3]]) });
      return { L: [{ x: 248, y: 150, c: '#60f0ff', r: 26 }, { x: 84, y: 44, c: '#60e8ff', r: 12 }], fx: ['dust', 'sparkles'] };
    },
  });

  // ---------- 5. 客棧窗外山水、山水字畫、暖燈光暈精修（低耗能每幀安全）----------
  function drawMiniLandscapeWindow(g, wx, wy, ww, wh, opts) {
    const { min = 600, season = 0, weather, xian } = opts;
    const night = min > 18 * 60 || min < 6 * 60;
    const dusk = !night && (min > 16 * 60 + 30 || min < 7 * 60);
    // 天色漸層（像素分層）
    const skyCols = weather === 'rain' ? ['#5a6c82', '#7a8ea4']
      : weather === 'snow' ? ['#96a4bc', '#c4d0e0']
        : night ? ['#101836', '#24345c']
          : dusk ? ['#3e3a68', '#d87e68']
            : ['#5894cc', '#a8d4ec'];
    const midY = wy + (wh >> 1);
    g.fillStyle = skyCols[0]; g.fillRect(wx, wy, ww, wh >> 1);
    g.fillStyle = skyCols[1]; g.fillRect(wx, midY, ww, wh - (wh >> 1));
    // 像素抖動交界 2px
    g.fillStyle = skyCols[0];
    for (let x = wx; x < wx + ww; x += 2) g.fillRect(x, midY, 1, 1);
    // 日月星辰
    if (weather === 'rain') {
      g.fillStyle = '#c8d8e8';
      const t = typeof ANIM !== 'undefined' ? ANIM.t : 0;
      for (let i = 0; i < 6; i++) g.fillRect(wx + ((i * 5 + Math.floor(t * 10)) % ww), wy + ((i * 7 + Math.floor(t * 16)) % Math.max(2, wh - 2)), 1, 2);
    } else if (weather === 'snow') {
      g.fillStyle = '#ffffff';
      const t = typeof ANIM !== 'undefined' ? ANIM.t : 0;
      for (let i = 0; i < 7; i++) g.fillRect(wx + ((i * 4 + Math.floor(t * 2)) % ww), wy + ((i * 6 + Math.floor(t * 4)) % Math.max(2, wh - 1)), 1, 1);
    } else if (night) {
      // v102：一排窗戶看出去是同一片天，月亮只在其中一扇（opts.body），星星每扇位置不同
      if (opts.body !== false) { g.fillStyle = '#faf4d0'; g.fillRect(wx + ww - 8, wy + 2, 3, 3); }
      const sx = (wx * 7) % 9;
      g.fillStyle = '#d4e2ff'; g.fillRect(wx + 3 + sx, wy + 3, 1, 1); g.fillRect(wx + 12 + (sx >> 1), wy + 2 + (sx & 1), 1, 1);
    } else if (dusk && opts.body !== false) {
      // v102：太陽只有一個：傍晚落在西邊（最右邊那扇），清早在東邊（最左邊那扇），貼近山頭
      const sunX = min >= 12 * 60 ? wx + ww - 9 : wx + 5;
      g.fillStyle = '#ffd890'; g.fillRect(sunX - 1, wy + wh - Math.round(wh * 0.5) - 1, 5, 4);
      g.fillStyle = '#ffe8a8'; g.fillRect(sunX, wy + wh - Math.round(wh * 0.5) - 2, 3, 6);
    }
    // 窗外青綠遠山剪影（兩層仙俠小峰）
    const mFar = night ? '#1c2c4c' : dusk ? '#6a4a6e' : season === 3 ? '#b0c0d4' : '#6c98a8';
    const mNear = night ? '#142632' : dusk ? '#423048' : season === 0 ? '#5c946e' : season === 2 ? '#8e6c44' : season === 3 ? '#8c9eb4' : '#3c7450';
    for (let dx = 0; dx < ww; dx++) {
      const X = wx + dx;   // v102：用畫面上的位置算山形，幾扇窗看出去是同一排山
      const h1 = Math.max(2, Math.round(wh * 0.28 + Math.sin(X * 0.28 + 1) * (wh * 0.16)));
      const h2 = Math.max(1, Math.round(wh * 0.18 + Math.cos(X * 0.36 + 2) * (wh * 0.1)));
      g.fillStyle = mFar; g.fillRect(wx + dx, wy + wh - h1, 1, h1);
      g.fillStyle = mNear; g.fillRect(wx + dx, wy + wh - h2, 1, h2);
    }
    // 飄浮雲嵐
    const t = typeof ANIM !== 'undefined' ? ANIM.t : 0;
    const dx = Math.floor(t * 1.5) % ww;
    g.fillStyle = night ? 'rgba(180,200,236,0.38)' : 'rgba(255,250,242,0.72)';
    const cy = wy + wh - Math.max(3, Math.round(wh * 0.28));
    for (let i = 0; i < (xian ? 3 : 2); i++) {
      const cx = wx + ((i * 13 + dx) % ww);
      g.fillRect(cx, cy + (i & 1), Math.min(8, wx + ww - cx), 1);
    }
    // 窗欞重繪（木框十字格＋玻璃反光）
    g.fillStyle = '#3a2418';
    g.fillRect(wx + (ww >> 1) - 1, wy, 2, wh);
    g.fillRect(wx, wy + (wh >> 1), ww, 2);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fillRect(wx, wy, (ww >> 1) - 1, 1); g.fillRect(wx + (ww >> 1) + 1, wy, ww - (ww >> 1) - 1, 1);
  }

  function drawMiniScroll(g, x, y, w, h) {
    // 精緻水墨山水掛軸（軸頭、宣紙底、遠山松樹、朱印）
    g.fillStyle = '#3a2214'; g.fillRect(x - 1, y, w + 2, 2); g.fillRect(x - 1, y + h - 2, w + 2, 2);
    g.fillStyle = '#c8a050'; g.fillRect(x - 2, y, 1, 2); g.fillRect(x + w + 1, y, 1, 2);
    g.fillRect(x - 2, y + h - 2, 1, 2); g.fillRect(x + w + 1, y + h - 2, 1, 2);
    g.fillStyle = '#f2e8d0'; g.fillRect(x + 1, y + 2, w - 2, h - 4);
    // 畫中山水遠峰與雲霧
    const bot = y + h - 3;
    for (let dx = 1; dx < w - 1; dx++) {
      const mh = Math.max(2, Math.round((h - 6) * 0.42 + Math.sin(dx * 0.55) * 3));
      const nh = Math.max(1, Math.round((h - 6) * 0.22 + Math.cos(dx * 0.7) * 2));
      g.fillStyle = '#8aa49c'; g.fillRect(x + dx, bot - mh, 1, mh);
      g.fillStyle = '#48685e'; g.fillRect(x + dx, bot - nh, 1, nh);
    }
    // 落款紅印
    g.fillStyle = '#c83428'; g.fillRect(x + w - 4, y + 4, 2, 2);
  }

  // v102：太陽、月亮只畫在其中一扇窗：月亮在最左邊那扇；太陽傍晚在最右邊、清早在最左邊
  const winOne = (min) => { const night = min > 18 * 60 || min < 6 * 60; return (L, i) => { const last = L.length - 1; return night ? i === 0 : min >= 12 * 60 ? i === last : i === 0; }; };
  // v201：四級起一樓看得到的二樓迴廊，窗戶和字畫由 drawInnBackground 在畫客人之前叫（原本等客人畫完才補，頭會被窗戶蓋掉）
  globalThis.InnWin43 = function (g, opts) {
    const one = winOne(opts.min || 600);
    [94, 158].forEach((wx, i, L) => drawMiniLandscapeWindow(g, wx, 2, 28, 12, Object.assign({}, opts, { body: one(L, i) })));
    if (opts.decor && opts.decor.painting) drawMiniScroll(g, 134, 1, 18, 14);
  };
  function polishInnFloor(g, opts, isUpstairs) {
    const lv = opts.level || 1, min = opts.min || 600, decor = opts.decor || {};
    const twoF = lv >= 4, night = min > 18 * 60 || min < 6 * 60, dusk = min > 16 * 60 + 30 || min < 7 * 60;
    // 1. 升級窗景為仙俠山水小窗
    const one = winOne(min);
    if (isUpstairs) {
      [92, 168, 241].forEach((wx, i, L) => drawMiniLandscapeWindow(g, wx, 8, 32, 22, Object.assign({}, opts, { xian: lv >= 6, body: one(L, i) })));
      if (decor.painting) drawMiniScroll(g, 132, 6, 22, 28);
    } else if (!twoF) {
      [96, 160].forEach((wx, i, L) => drawMiniLandscapeWindow(g, wx, 8, 28, 20, Object.assign({}, opts, { body: one(L, i) })));
      if (decor.painting) drawMiniScroll(g, 60, 6, 18, 26);
    }
    // 2. 牆根環境光遮蔽陰影（讓空間更有立體層次）
    g.fillStyle = 'rgba(26,12,4,0.18)'; g.fillRect(0, 40, 320, 3);
    g.fillStyle = 'rgba(26,12,4,0.09)'; g.fillRect(0, 43, 320, 3);
    // 3. 黃昏／入夜的溫暖燭火燈暈（像素暖光感）
    if (night || dusk) {
      // v201：燈籠的光改由 Lamp201 照燈籠真正的位置畫；這裡只剩廚房的灶火
      if (!isUpstairs && opts.stoveFire && typeof SCENE !== 'undefined' && SCENE.stoves) {
        for (let i = 0; i < 3; i++) {
          if (!opts.stoveFire[i] || !SCENE.stoves[i]) continue;
          const s = SCENE.stoves[i];
          Lamp201.draw(g, s.x + 1, s.y + 12, 15, 7, '255,140,40', 0.24);
        }
      }
    }
    if (!isUpstairs) Inn201.decor(g, lv, decor);   // v201：說書台、雅座門簾、書架、神龕（要在牆根的陰影之後畫）
  }

  if (typeof drawInnBackground === 'function') {
    const baseInn = drawInnBackground;
    drawInnBackground = function (g, opts) {
      const out = baseInn.apply(this, arguments);
      try { polishInnFloor(g, opts || {}, false); } catch (e) { Dbg.err(e); }
      return out;
    };
  }
  if (typeof drawInnUpstairs === 'function') {
    const baseUp = drawInnUpstairs;
    drawInnUpstairs = function (g, opts) {
      const out = baseUp.apply(this, arguments);
      try { polishInnFloor(g, opts || {}, true); } catch (e) { Dbg.err(e); }
      return out;
    };
  }

  // 清空先前快取（若有）讓新版背景生效
  if (typeof Explore !== 'undefined' && Explore.bg) Explore.bg = {};
  globalThis.PXBG43 = P;
})();

;
// ===== [v39pose.js] 夥伴出招時的手臂與兵器姿勢 =====
// ============================================================
//  v39 戰鬥動作
//  ・夜探、比武的戰鬥畫面裡，每個人出手時手臂和兵器會動：前搖 → 出手（招式特效飛行時維持姿勢）
//  ・普攻看手上兵器的種類（劍、刀、棍、錘、戟、扇、符、珠、針、弓、鏢、拳、鈴、琴）；
//    沒拿兵器時看這個人的老本行（廚子拿菜刀、漁夫拿漁叉……）
//  ・招式：每一招各配一個動作（劍無歸的萬劍歸宗、無名一劍：單手劍指，像在操控飛劍）；
//    沒配到的看招式類型（回復：捧碗、術法：雙掌推出、護體：雙臂交叉、助陣：舉手）
//  ・作法：畫身體時換成「沒有手」的貼圖，手臂、兵器另外一格一格畫上去（跟貼圖同樣 2 倍大小）
//    只動畫面，戰鬥的結果不變；無頭模擬不會跑到這裡
//  （載入順序：… → v39orb → v39dish → v39pose）
// ============================================================
const POSE39 = {
  // 普攻：兵器種類 → 動作
  atk: { '劍': 'sword', '刀': 'blade', '棍': 'staff', '錘': 'hammer', '戟': 'halberd', '扇': 'fan', '符': 'talisman', '珠': 'orb', '針': 'needle', '弓': 'bow', '鏢': 'dart', '拳': 'fist', '鈴': 'bell', '琴': 'qin',
    // v211：新的兵器種類
    '槍': 'spear', '弩': 'crossbow', '鞭': 'whip', '筆': 'brush', '杖': 'cane', '拂塵': 'whisk', '燈': 'lantern', '鏡': 'mirror', '尺': 'ruler', '算盤': 'abacus' },
  // 沒拿兵器時的普攻
  bare: {
    player: 'fist', lian: 'cleaver', qing: 'sword', mo: 'brush', miao: 'palm', shan: 'fist', jiu: 'fan', tie: 'hammer', xuan: 'talisman',
    jinling: 'cleaver', shenyan: 'ruler', ruyan: 'fan', aishan: 'scimitar', yan: 'sword', xiefu: 'fist', lubu: 'halberd', yaoguang: 'orb',
    baizhi: 'needle', moyu: 'bow', aniu: 'fist', sunpo: 'palm', haire: 'palm', mohui: 'mirror', tiangu: 'ladle', hailao: 'fist',
    zhongwan: 'hammer', guqu: 'qin', hongxiao: 'ribbon', xiaoqi: 'dart', qiushui: 'fork', laohuai: 'staff', huiming: 'palm',
    xueshou: 'cleaver', shiguang: 'palm',
  },
  // 招式（依招式特效）→ 動作
  skill: {
    wanjian: 'swordfinger', wuming: 'swordpoint', qinglan: 'swordDance', liuyun: 'swordDance',
    fumo: 'brush', tengman: 'groundPalm', jinzhong: 'brace', bengshan: 'bigPunch', foxflame: 'fanCast', liaoyuan: 'fanCast',
    pojia: 'hammer', kaitian: 'bigHammer', wulei: 'talismanUp', tiangang: 'talismanUp', kuaidao: 'chop', suona: 'ruler',
    jingtang: 'gavel', xuanwu: 'scimitarSpin', zhengqi: 'steamPush', fangtian: 'halberdSweep', yuanmen: 'bow',
    qixing: 'orbUp', xinghe: 'orbUp', yinzhen: 'needleHeal', chuanyun: 'bow', lianzhu: 'bowRapid', tiejian: 'braceShoulder',
    guojian: 'grabThrow', jiangcha: 'cup', chaosheng: 'waveArms', zhaoying: 'mirror', tangshui: 'bowlSweet', zuoyou: 'punchRapid',
    fanjiang: 'waveArms', chenzhong: 'bellRing', huisu: 'prayer', pozhen: 'qin', jianqi: 'dance', feidao: 'throwMany',
    yucha: 'fork', ganlu: 'prayer', xueyin: 'redPalm', pomo: 'splash', herbsoup: 'bowl', campfire: 'bowl', wokfire: 'wok',
    potion: 'drink', snack: 'eat',
  },
  // 沒配到的招式：依類型
  type: { heal: 'offer', mag: 'palm', guard: 'brace', buff: 'rally' },
  C: { steel: '#dfe6ee', steelD: '#9aa6b4', white: '#ffffff', wood: '#8a5a30', woodD: '#5a3420', iron: '#5c626c', ironL: '#8a909a',
    gold: '#e8c050', paper: '#f2dc80', red: '#d03030', ink: '#1a1418', jade: '#9ae0c0', bowl: '#a86a3a', rim: '#f4ecd8', steam: '#e8f0f8' },
};

const Pose39 = {
  cur: {}, hold: {},
  now() { return typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000; },
  // ---------- 選動作 ----------
  weaponKind(id) {
    const w = typeof Martial !== 'undefined' && Martial.gearOf ? Martial.gearOf(id) : null;
    return w && w.kind ? w.kind : null;
  },
  atkMotion(id) {
    const k = Pose39.weaponKind(id);
    if (k && POSE39.atk[k]) return POSE39.atk[k];
    if (POSE39.bare[id]) return POSE39.bare[id];
    return typeof Martial !== 'undefined' && Martial.mainStat && Martial.mainStat(id) === 'ling' ? 'palm' : 'fist';
  },
  skillMotion(id, vfx, type) {
    if (vfx && POSE39.skill[vfx]) return /^bow/.test(POSE39.skill[vfx]) && Pose39.weaponKind(id) === '弩' ? 'crossbow' : POSE39.skill[vfx];   // v211：拿弩的人射箭類招式也是端著弩
    if (type && POSE39.type[type]) return POSE39.type[type];
    return Pose39.atkMotion(id);
  },
  start(id, ev, data) {
    const skill = ev === 'cast';
    Pose39.cur[id] = { m: skill ? Pose39.skillMotion(id, data.vfx, data.type) : Pose39.atkMotion(id), skill, at: Pose39.now() };
    delete Pose39.hold[id];
  },
  // ---------- 現在是哪個階段 ----------
  state(id) {
    const A = Explore.anim || {}, c = Pose39.cur[id], now = Pose39.now(), h = Pose39.hold[id];
    if (h) {
      const e = h.e;
      if (Explore.sfx && Explore.sfx.includes(e) && e.t < e.d + e.life) {
        if (c) c.acted = true;
        return { m: h.m, ph: 'act', k: Math.max(0, Math.min(1, (e.t - (e.d || 0)) / Math.max(0.05, e.life * 0.9))) };
      }
      delete Pose39.hold[id];
      if (c && c.h === h) c.done = true;
    }
    const lu = !!(A.lunge && A.lunge.id === id);
    if (c && c.done) { if (lu) return { m: c.m, ph: 'act', k: 1 }; delete Pose39.cur[id]; return null; }   // 招式打中後的那一下前衝：停在收招
    if (A.windup && A.windup.id === id && c && !c.acted) {
      c.wound = true; c.windEnd = now;
      return { m: c.m, ph: 'wind', k: Math.max(0, Math.min(1, 1 - A.windup.t / (A.windup.d || 0.3))) };
    }
    if (lu) {
      const m = c && now - c.at < 4 ? c.m : Pose39.atkMotion(id);
      if (c) c.acted = true;
      return { m, ph: 'act', k: Math.max(0, Math.min(1, 1 - A.lunge.t / 0.25)) };
    }
    if (c && c.acted) { delete Pose39.cur[id]; return null; }
    if (c && c.wound && now - c.windEnd < 0.7) return { m: c.m, ph: 'wind', k: 1 };   // 前搖結束、還沒出手：停在蓄勢的最後一格
    if (c && now - c.at > 6) delete Pose39.cur[id];
    return null;
  },
  // ---------- 沒有手的身體 ----------
  body(look) {
    const key = 'p39:' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    const rows = buildCharGrid(look, false).map(r => r.split(''));
    const fix = (c, o) => {
      if (rows[12][c] !== 's') return;
      rows[12][c] = 'k'; if (rows[12][o] === 'd') rows[12][o] = '.'; if (rows[11][c] === 'd') rows[11][c] = 'k';
    };
    fix(2, 1); fix(9, 10);
    const c = PX.fromRows(rows.map(r => r.join('')), charPalette(look));
    PX.cache.set(key, c);
    return c;
  },
  // ---------- 畫法：記下一格一格的像素，分成身體後面（b）和前面（f） ----------
  ops(id, look, st) {
    const ops = [], C = POSE39.C, R = Math.round;
    const cloth = look.cloth || '#6a6a6a', hair = look.hair || '#2b2230';
    let layer = 'f', alpha = 1, add = false;
    const d = {
      id, look, k: st.k, ph: st.ph,
      skin: look.skin || '#f6d3b3', sleeve: look.clothS || PX.shade(cloth, -0.25), cloth, outline: PX.shade(look.clothS || PX.shade(cloth, -0.25), -0.5),
      acc: look.acc || PX.shade(hair, 0.3), accent: look.accent || '#c8a050', C,
      px(c, x, y, w = 1, h = 1) { ops.push({ l: layer, c, x: R(x), y: R(y), w, h, a: alpha, add }); },
      line(c, x0, y0, x1, y1) {
        x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
        const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
        let err = dx + dy, n = 0;
        for (;;) { d.px(c, x0, y0); if ((x0 === x1 && y0 === y1) || n++ > 80) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
      },
      // 從 (x,y) 往 deg 方向畫 l0～l1 那一段
      ray(c, x, y, deg, l0, l1) { const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r); d.line(c, x + cs * l0, y + sn * l0, x + cs * l1, y + sn * l1); },
      at(x, y, deg, l) { const r = deg * Math.PI / 180; return { x: x + Math.cos(r) * l, y: y + Math.sin(r) * l }; },
      back(fn) { const l0 = layer; layer = 'b'; try { fn(); } finally { layer = l0; } },
      glow(fn, a = 0.6) { const a0 = alpha, g0 = add; alpha = a; add = true; try { fn(); } finally { alpha = a0; add = g0; } },
      fade(fn, a) { const a0 = alpha; alpha = a; try { fn(); } finally { alpha = a0; } },
      // 手臂：從肩膀畫到手（限制最大長度 4.2 格，維持Ｑ版比例）；hide 表示手藏在身後
      armTo(side, x, y, hide, hand) {
        const sx = side === 'L' ? 3 : 8, sy = 11, MAX = 4.2;
        let dx0 = x - sx, dy0 = y - sy;
        const L0 = Math.hypot(dx0, dy0);
        if (L0 > MAX) { x = sx + dx0 / L0 * MAX; y = sy + dy0 / L0 * MAX; }
        x = R(x); y = R(y);
        const dx = x - sx, dy = y - sy, n = Math.max(1, Math.abs(dx), Math.abs(dy)), pts = [];
        for (let i = 0; i < n; i++) pts.push([R(sx + dx * i / n), R(sy + dy * i / n)]);
        const ol = d.outline;
        for (const [a, b] of pts) { d.px(ol, a, b + 1); d.px(ol, a + (dx >= 0 ? 1 : -1), b); }   // 深色描邊，手臂疊在衣服上也看得出來
        if (!hide) d.px(ol, x, y + 1);
        for (const [a, b] of pts) d.px(d.sleeve, a, b);
        if (!hide) d.px(hand || d.skin, x, y);
        return { x, y };
      },
      arm(side, deg, reach, hide, hand) { const sx = side === 'L' ? 3 : 8, p = d.at(sx, 11, deg, reach); return d.armTo(side, p.x, p.y, hide, hand); },
      rest(side) { return side === 'L' ? d.armTo('L', 2, 12) : d.armTo('R', 9, 12); },
      // 揮砍的殘影弧線（以肩膀為圓心）
      trail(r, deg0, deg1, c = '#ffffff', a = 0.45) {
        if (Math.abs(deg1 - deg0) < 4) return;
        d.glow(() => { const n = Math.ceil(Math.abs(deg1 - deg0) / 9); for (let i = 0; i <= n; i++) { const p = d.at(8, 11, deg0 + (deg1 - deg0) * i / n, r); d.px(c, p.x, p.y); } }, a);
      },
    };
    const M = POSE39_MOTIONS[st.m] || POSE39_MOTIONS.fist;
    try { M(d, st.k, st.ph); } catch (err) { Pose39.lastErr = st.m + ": " + err.message; }
    return ops;
  },
  paint(g, ops, l, dx, dy, s) {
    const a0 = g.globalAlpha, co = g.globalCompositeOperation;
    for (const o of ops) {
      if (o.l !== l) continue;
      g.globalAlpha = a0 * o.a; g.globalCompositeOperation = o.add ? 'lighter' : co;
      g.fillStyle = o.c; g.fillRect(dx + o.x * s, dy + o.y * s, o.w * s, o.h * s);
    }
    g.globalAlpha = a0; g.globalCompositeOperation = co;
  },
};

// ---------- 小工具 ----------
const P39 = {
  clamp: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, k) => a + (b - a) * k,
  ease: (k) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)),
  out: (k) => 1 - (1 - k) * (1 - k),
  seg: (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a))),
  // 關鍵格：[[k, v], …] 之間以 smoothstep 平滑緩動內插
  kf(k, keys) {
    for (let i = 1; i < keys.length; i++) if (k <= keys[i][0]) {
      const [k0, v0] = keys[i - 1], [k1, v1] = keys[i];
      const u = k1 > k0 ? P39.clamp((k - k0) / (k1 - k0)) : 1;
      return P39.lerp(v0, v1, u * u * (3 - 2 * u));
    }
    return keys[keys.length - 1][1];
  },
  // 手的位置關鍵格：[[k, x, y], …]
  kp(k, keys) { return { x: P39.kf(k, keys.map(a => [a[0], a[1]])), y: P39.kf(k, keys.map(a => [a[0], a[2]])) }; },
};

// ---------- 兵器、道具 ----------
const P39I = {
  blade(d, h, deg, len, broad, col) {
    const C = d.C;
    d.ray(C.woodD, h.x, h.y, deg + 180, 1, 1);                    // 劍柄
    d.ray(d.accent, h.x, h.y, deg, 1, 1);                          // 護手
    d.ray(broad ? C.steelD : '#4a5870', h.x + Math.cos((deg + 90) * Math.PI / 180), h.y + Math.sin((deg + 90) * Math.PI / 180), deg, 2, len - 1);   // 刀背；細劍也有一道暗邊，亮的背景上才看得清楚
    d.ray(col || C.steel, h.x, h.y, deg, 2, len);
    const t = d.at(h.x, h.y, deg, len); d.px(C.white, t.x, t.y);
    return t;
  },
  shaft(d, h, deg, back, front, col) { d.ray(col || d.C.wood, h.x, h.y, deg + 180, 0, back); d.ray(col || d.C.wood, h.x, h.y, deg, 0, front); return d.at(h.x, h.y, deg, front); },
  hammerHead(d, t, deg) { const C = d.C; d.px(C.iron, t.x - 1, t.y - 1, 3, 3); d.px(C.ironL, t.x - 1, t.y - 1, 3, 1); },
  halberdHead(d, t, deg) {
    const C = d.C; d.ray(C.steel, t.x, t.y, deg, 0, 2); const p = d.at(t.x, t.y, deg + 90, 1), q = d.at(t.x, t.y, deg - 90, 2);
    d.px(C.steel, p.x, p.y); d.px(C.steel, q.x, q.y); const q2 = d.at(q.x, q.y, deg, 1); d.px(C.steelD, q2.x, q2.y);
    d.px(C.red, t.x, t.y + 1);                                       // 紅纓
  },
  forkHead(d, t, deg) { const C = d.C; for (const o of [-1, 0, 1]) { const b = d.at(t.x, t.y, deg + 90, o); d.ray(C.steel, b.x, b.y, deg, 0, o ? 1 : 2); } },
  fan(d, h, deg, open, col) {
    if (!open) { d.ray(d.C.woodD, h.x, h.y, deg, 1, 3); return; }
    for (let a = -50; a <= 50; a += 20) d.ray(a === -50 || a === 50 ? d.C.woodD : col || d.accent, h.x, h.y, deg + a, 1, 3);
    for (let a = -40; a <= 40; a += 20) { const p = d.at(h.x, h.y, deg + a, 3); d.px(d.C.white, p.x, p.y); }
  },
  paper(d, x, y, glow) { d.px(d.C.paper, x, y - 1, 2, 3); d.px(d.C.red, x, y, 1, 1); if (glow) d.glow(() => d.px('#fff4b0', x - 1, y - 2, 4, 5), 0.25 * glow); },
  orb(d, x, y, r, col) { d.glow(() => d.px(col || '#a8d8ff', x - r, y - r, r * 2 + 1, r * 2 + 1), 0.35); d.px(col || '#c8e8ff', x, y, 1, 1); d.px('#ffffff', x, y, 1, 1); },
  bow(d, h, pull) {
    const C = d.C;
    for (let dy = -4; dy <= 4; dy++) d.px(C.wood, h.x + Math.round((16 - dy * dy) / 8) - 1, h.y + dy);
    const top = { x: h.x - 1, y: h.y - 4 }, bot = { x: h.x - 1, y: h.y + 4 };
    if (pull) { d.line('#e8e0d0', top.x, top.y, pull.x, pull.y); d.line('#e8e0d0', pull.x, pull.y, bot.x, bot.y); }
    else d.line('#e8e0d0', top.x, top.y, bot.x, bot.y);
  },
  bowl(d, x, y, col, k) {
    const C = d.C; d.px(C.bowl, x - 1, y, 4, 1); d.px(C.bowl, x, y + 1, 2, 1); d.px(col || C.rim, x - 1, y - 1, 4, 1);
    const s = (k || 0) * 6; d.glow(() => { d.px(C.steam, x + Math.round(Math.sin(s) * 1), y - 2 - Math.floor(s % 2)); d.px(C.steam, x + 2 + Math.round(Math.cos(s)), y - 3 - Math.floor((s + 1) % 2)); }, 0.5);
  },
  sparks(d, x, y, k, col, n = 3, spread = 6) { d.glow(() => { for (let i = 0; i < n; i++) { const a = i * 2.4 + k * 5, r = 1 + ((k * 3 + i * 0.37) % 1) * spread; d.px(col, x + Math.cos(a) * r, y + Math.sin(a) * r); } }, 0.7); },
  // v211：槍頭、弩、鞭子、手杖、拂塵、提燈、算盤
  spearHead(d, t, deg) { const C = d.C; d.ray(C.steelD, t.x, t.y, deg, 0, 1); d.ray(C.steel, t.x, t.y, deg, 1, 3); const p = d.at(t.x, t.y, deg, 3); d.px(C.white, p.x, p.y); d.px(C.red, t.x, t.y + 1); d.px(C.red, t.x - 1, t.y + 1); },
  crossbow(d, h, loaded) {
    const C = d.C; d.line(C.woodD, h.x - 2, h.y, h.x + 4, h.y); d.px(C.wood, h.x - 2, h.y + 1);
    for (let y = -2; y <= 2; y++) d.px(C.iron, h.x + (Math.abs(y) > 1 ? 3 : 4), h.y + y);
    const sx = h.x + (loaded ? 1 : 3); d.line('#e8e0d0', h.x + 3, h.y - 2, sx, h.y); d.line('#e8e0d0', h.x + 3, h.y + 2, sx, h.y);
    if (loaded) d.px(C.steel, h.x + 5, h.y);
  },
  whip(d, h, len, amp, ph) { const C = d.C; d.px(C.woodD, h.x, h.y, 2, 1); let e = h; for (let i = 2; i <= len; i++) { e = { x: h.x + i, y: h.y + Math.round(Math.sin(ph - i * 0.7) * amp * (1 - i / (len + 5))) }; d.px(i % 3 ? '#8a5228' : '#c08850', e.x, e.y); } return e; },
  cane(d, h, deg, glow) { const C = d.C, t = P39I.shaft(d, h, deg, 5, 4, C.wood); d.px(C.woodD, t.x - 1, t.y - 1, 3, 2); d.px(C.jade, t.x, t.y - 1); if (glow) d.glow(() => d.px(C.jade, t.x - 1, t.y - 2, 3, 3), 0.5 * glow); return t; },
  whisk(d, h, deg, lag = 0) { const C = d.C; d.ray(C.woodD, h.x, h.y, deg + 180, 1, 1); const t = P39I.shaft(d, h, deg, 0, 2, C.wood); d.px(C.gold, t.x, t.y); for (const o of [-16, 0, 16]) d.ray(o ? '#d8dce8' : C.white, t.x, t.y, deg + o + lag, 1, 4); return d.at(t.x, t.y, deg + lag, 4); },
  lantern(d, h, glow) { const C = d.C; d.px(C.woodD, h.x, h.y + 1); d.px('#f0a040', h.x - 1, h.y + 2, 3, 3); d.px('#fff4b8', h.x, h.y + 3); d.px(C.red, h.x, h.y + 5); d.glow(() => d.px('#ffd070', h.x - 2, h.y + 1, 5, 5), 0.25 + 0.4 * (glow || 0)); },
  abacus(d, x, y) { const C = d.C; d.px(C.woodD, x, y, 6, 4); d.px(C.gold, x + 1, y + 1); d.px(C.red, x + 3, y + 1); d.px(C.gold, x + 4, y + 2); d.px(C.red, x + 1, y + 2); },
  qin(d, x, y) { const C = d.C; d.px(C.wood, x - 1, y, 3, 3); d.px(C.woodD, x, y + 1); d.line(C.woodD, x + 1, y, x + 4, y - 4); },
};

// ---------- 動作 ----------
// 每個動作 (d, k, ph)：ph = 'wind' 前搖（k 0→1）、'act' 出手／招式（k 0→1）
// 所有手臂目標皆維持在肩膀 L(3,11) / R(8,11) 半徑 ≤4.2 格的Ｑ版自然比例內
const POSE39_MOTIONS = {
  // —— 揮砍類：舉到肩右上方 → 往前劈 → 收到右下 ——
  _swing(d, k, ph, o) {
    const W = [[0, 9, 12], [1, 10, 7]], WA = [[0, 90], [1, -85]];
    const A = o.keys || [[0, 10, 7], [0.3, 12, 10], [0.55, 11, 13], [1, 11, 12]], AA = o.ang || [[0, -85], [0.3, -5], [0.55, 40], [1, 30]];
    const at = (q) => (ph === 'wind' ? { h: P39.kp(q, W), a: P39.kf(q, WA) } : { h: P39.kp(q, A), a: P39.kf(q, AA) });
    const kk = ph === 'wind' ? P39.ease(k) : k, cur = at(kk);
    d.armTo('L', ph === 'wind' ? 2 : 1, 12);
    const h = d.armTo('R', cur.h.x, cur.h.y);
    o.draw(h, cur.a);
    if (ph === 'act' && k > 0.03 && k < 0.75) {   // 殘影：前一小段時間的刀尖位置
      const tips = [];
      for (let q = Math.max(0, k - 0.3); q < k; q += 0.025) { const p = at(q); tips.push(d.at(p.h.x, p.h.y, p.a, o.len)); }
      d.glow(() => tips.forEach((t, i) => { if (i) d.fade(() => d.line(o.trail || '#ffffff', tips[i - 1].x, tips[i - 1].y, t.x, t.y), 0.4 * i / tips.length * (1 - k)); }), 0.4);
    }
  },
  sword(d, k, ph) { POSE39_MOTIONS._swing(d, k, ph, { len: 7, draw: (h, a) => P39I.blade(d, h, a, 7) }); },
  blade(d, k, ph) { POSE39_MOTIONS._swing(d, k, ph, { len: 6, draw: (h, a) => P39I.blade(d, h, a, 6, true) }); },
  scimitar(d, k, ph) { POSE39_MOTIONS._swing(d, k, ph, { len: 5, draw: (h, a) => { const t = P39I.blade(d, h, a, 5, true); d.px(d.C.steel, t.x, t.y + 1); } }); },
  staff(d, k, ph) { POSE39_MOTIONS._swing(d, k, ph, { len: 8, draw: (h, a) => P39I.shaft(d, h, a, 2, 8, d.C.wood) }); },
  hammer(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 6, keys: [[0, 10, 7], [0.35, 12, 10], [0.6, 12, 13], [1, 12, 12]], ang: [[0, -80], [0.35, 0], [0.6, 60], [1, 55]],
      draw: (h, a) => { const t = P39I.shaft(d, h, a, 0, 5, d.C.wood); P39I.hammerHead(d, t, a); } });
    if (ph === 'act' && k > 0.55 && k < 0.85) d.glow(() => { d.px('#e0d0b0', 14, 16); d.px('#e0d0b0', 17, 15); d.px('#e0d0b0', 19, 16); }, 0.8);
  },
  bigHammer(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 7, keys: [[0, 10, 7], [0.35, 10, 7], [0.6, 12, 13], [1, 12, 12]], ang: [[0, -80], [0.35, -92], [0.6, 60], [1, 55]],
      draw: (h, a) => { const t = P39I.shaft(d, h, a, 0, 6, d.C.wood); P39I.hammerHead(d, t, a); if (ph === 'act' && k < 0.4) P39I.sparks(d, t.x, t.y, k, '#ffb040', 4, 3); } });
    if (ph === 'act' && k > 0.58) d.glow(() => { for (let i = 0; i < 5; i++) d.px('#ffd070', 12 + i * 2, 17 - (i % 2)); }, 0.9 * (1 - k));
  },
  cleaver(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 3, keys: [[0, 10, 8], [0.3, 12, 11], [0.5, 10, 8], [0.75, 12, 11], [1, 11, 11]], ang: [[0, -70], [0.3, 20], [0.5, -60], [0.75, 20], [1, 10]],
      draw: (h, a) => { d.ray(d.C.woodD, h.x, h.y, a + 180, 1, 1); const p = d.at(h.x, h.y, a, 1), q = d.at(h.x, h.y, a, 3); d.line(d.C.steel, p.x, p.y, q.x, q.y); d.line(d.C.steelD, p.x, p.y + 1, q.x, q.y + 1); } });
  },
  chop(d, k, ph) { return POSE39_MOTIONS.cleaver(d, ph === 'wind' ? k : (k * 2) % 1, ph); },
  ladle(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 4, draw: (h, a) => { const t = d.at(h.x, h.y, a, 3); d.line(d.C.wood, h.x, h.y, t.x, t.y); d.px(d.C.ironL, t.x, t.y, 2, 2); } });
  },
  ruler(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('L', P39.lerp(2, 1, q), 12);
    const h = ph === 'wind'
      ? d.armTo('R', P39.lerp(9, 8.5, q), P39.lerp(12, 11, q))
      : d.armTo('R', P39.kf(k, [[0, 8.5], [0.28, 12], [0.7, 11.5], [1, 11]]), P39.kf(k, [[0, 11], [0.28, 10], [1, 10.5]]));
    const t = P39I.shaft(d, h, 0, 1, ph === 'wind' ? 3 : 5, d.C.iron); d.px(d.C.ironL, t.x, t.y);
    if (ph === 'act' && k > 0.25) d.glow(() => d.line('#c0c8d0', t.x + 1, t.y, t.x + 1 + Math.round(6 * P39.seg(k, 0.25, 0.8)), t.y + 1), 0.6);
  },
  // —— 戟：雙手自然握桿，往後收 → 往前刺 ——
  halberd(d, k, ph) {
    const hx = ph === 'wind' ? P39.lerp(10, 9, k) : P39.kf(k, [[0, 9], [0.3, 12], [1, 11]]), hy = ph === 'wind' ? 12 : P39.kf(k, [[0, 12], [0.3, 11], [1, 11]]);
    const lx = ph === 'wind' ? P39.lerp(6, 5, k) : P39.kf(k, [[0, 5], [0.3, 7], [1, 6]]);
    const h = d.armTo('R', hx, hy); d.armTo('L', lx, hy);
    const t = P39I.shaft(d, h, 0, 6, ph === 'wind' ? 7 : 9, d.C.woodD); P39I.halberdHead(d, t, 0);
    if (ph === 'act' && k < 0.5) d.glow(() => d.line('#ffffff', t.x - 9, t.y - 1, t.x - 3, t.y - 1), 0.45);
  },
  // —— v211：槍（跟戟同一個刺法，收得比較快）——
  spear(d, k, ph) {
    const hx = ph === 'wind' ? P39.lerp(10, 8.5, k) : P39.kf(k, [[0, 8.5], [0.2, 12], [0.6, 11], [1, 10.5]]), hy = ph === 'wind' ? P39.lerp(12, 11, k) : 11;
    const lx = ph === 'wind' ? P39.lerp(6, 4.5, k) : P39.kf(k, [[0, 4.5], [0.2, 7], [1, 6]]);
    const h = d.armTo('R', hx, hy); d.armTo('L', lx, hy);
    const t = P39I.shaft(d, h, 0, 6, ph === 'wind' ? 6 : 8, d.C.wood); P39I.spearHead(d, t, 0);
    if (ph === 'act' && k < 0.5) d.glow(() => { d.line('#ffffff', t.x - 8, t.y - 1, t.x - 1, t.y - 1); d.line('#ffffff', t.x - 5, t.y + 1, t.x, t.y + 1); }, 0.5);
  },
  // —— 弩：端平，扣一下，往後頓 ——
  crossbow(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1, kick = ph === 'act' && k < 0.25 ? 1 : 0;
    const h = d.armTo('R', P39.lerp(9, 11.5, q) - kick, P39.lerp(12, 10, q)); d.armTo('L', P39.lerp(2, 7, q) - kick, P39.lerp(12, 11, q));
    P39I.crossbow(d, h, ph === 'wind');
    if (ph === 'act' && k < 0.45) d.glow(() => { const x = h.x + 6 + Math.round(k * 26); d.line('#fff0a0', x, h.y, x + 4, h.y); }, 0.9 - k * 1.6);
  },
  // —— 鞭：手往後帶，甩出去，尾巴啪的一聲 ——
  whip(d, k, ph) {
    d.armTo('L', 1, 12);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 7, P39.ease(k))); d.px(d.C.woodD, h.x, h.y - 1); for (let i = 1; i <= 6; i++) d.px(i % 3 ? '#8a5228' : '#c08850', h.x - i, h.y - 2 + Math.round(Math.sin(k * 5 + i * 0.8) * 1.4)); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 11]]), P39.kf(k, [[0, 7], [0.3, 10], [1, 11]]));
    const e = P39I.whip(d, h, Math.round(P39.kf(k, [[0, 3], [0.35, 13], [0.6, 12], [1, 5]])), P39.kf(k, [[0, 3.5], [0.35, 1], [1, 2.4]]), k * 12);
    if (k > 0.28 && k < 0.6) d.glow(() => { for (const [x, y] of [[1, 0], [2, -1], [2, 1], [0, -2], [0, 2]]) d.px('#fff4c0', e.x + x, e.y + y); }, 0.9);
  },
  // —— 杖：舉起來，往前一點 ——
  cane(d, k, ph) {
    d.armTo('L', 1, 12);
    const q = ph === 'wind' ? P39.ease(k) : 1;
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, q), P39.lerp(12, 8.5, q)) : d.armTo('R', P39.kf(k, [[0, 10], [0.25, 12], [1, 11]]), P39.kf(k, [[0, 8.5], [0.25, 10], [1, 10.5]]));
    const t = P39I.cane(d, h, ph === 'wind' ? -90 : P39.kf(k, [[0, -90], [0.25, -38], [1, -60]]), q);
    if (ph === 'act') P39I.sparks(d, t.x + 1, t.y, k, '#c0ffd8', 5, 5);
  },
  // —— 拂塵：往前一甩，長毛慢半拍跟上 ——
  whisk(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 6, trail: '#e8f0ff', draw: (h, a) => P39I.whisk(d, h, a, ph === 'wind' ? 24 * k : P39.kf(k, [[0, 24], [0.3, -46], [0.6, -14], [1, 20]])) });
  },
  // —— 燈：提高，燈光往外推 ——
  lantern(d, k, ph) {
    d.armTo('L', 1, 12);
    const q = ph === 'wind' ? P39.ease(k) : 1;
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10.5, q), P39.lerp(12, 7.5, q)) : d.armTo('R', P39.kf(k, [[0, 10.5], [0.3, 12], [1, 11.5]]), P39.kf(k, [[0, 7.5], [0.3, 8], [1, 8.5]]));
    P39I.lantern(d, h, q);
    if (ph === 'act') POSE39_MOTIONS._rings(d, h.x + 1, h.y + 3, k, '#ffe0a0');
  },
  // —— 算盤：一手托著，一手把珠子彈出去 ——
  abacus(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('L', P39.lerp(2, 5, q), P39.lerp(12, 11.5, q)); P39I.abacus(d, 5, 10);
    d.armTo('R', ph === 'wind' ? P39.lerp(9, 8.5, q) : P39.kf(k, [[0, 8.5], [0.2, 12], [1, 11]]), ph === 'wind' ? P39.lerp(12, 10, q) : 10);
    if (ph === 'act') for (let i = 0; i < 3; i++) { const s = P39.seg(k, i * 0.12, 0.6 + i * 0.12); if (s > 0 && s < 1) d.px(i % 2 ? d.C.red : d.C.gold, 12 + s * 12, 9 + i - s * 2); }
  },
  halberdSweep(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 11, trail: '#ffe0a0', keys: [[0, 10, 7], [0.35, 12, 10], [0.6, 11, 13], [1, 11, 12]], ang: [[0, -95], [0.35, 0], [0.6, 50], [1, 40]],
      draw: (h, a) => { const t = P39I.shaft(d, h, a, 3, 10, d.C.woodD); P39I.halberdHead(d, t, a); } });
  },
  fork(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)) : d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 11]]), P39.kf(k, [[0, 8], [0.3, 10], [1, 10]]));
    const a = ph === 'wind' ? P39.lerp(0, -30, k) : P39.kf(k, [[0, -30], [0.3, 0]]);
    const t = P39I.shaft(d, h, a, 3, 8, d.C.wood); P39I.forkHead(d, t, a);
    if (ph === 'act' && k > 0.2 && k < 0.7) d.glow(() => { d.px('#a8e0ff', t.x + 2, t.y - 1); d.px('#a8e0ff', t.x + 1, t.y + 2); }, 0.8);
  },
  // —— 扇 ——
  fan(d, k, ph) {
    d.armTo('L', ph === 'wind' ? 2 : 1, 12);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)); P39I.fan(d, h, -80, false); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.45, 12], [1, 11]]), P39.kf(k, [[0, 8], [0.45, 10], [1, 11]]));
    P39I.fan(d, h, P39.kf(k, [[0, -80], [0.45, 0], [1, 10]]), true);
    if (k > 0.3 && k < 0.85) d.glow(() => { for (let i = 0; i < 3; i++) d.px('#e8f4ff', h.x + 4 + i * 2 + Math.round(k * 6), h.y - 1 + i); }, 0.6);
  },
  fanCast(d, k, ph) {
    // 胡九娘：一手平滑舉扇至身側偏上，一手蓄力再往前優雅推出狐火
    const q = ph === 'wind' ? P39.ease(k) : 1;
    const L = d.armTo('L', P39.lerp(2, 1, q), P39.lerp(12, 8, q)); P39I.fan(d, L, P39.lerp(-70, -120, q), q > 0.35);
    const f = Math.floor(k * 20) % 2 ? '#ffb050' : '#ff7030';
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 9.5, q), P39.lerp(12, 11, q)); d.glow(() => d.px(f, h.x + 1, h.y - 1), 0.4 + 0.5 * q); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 9.5], [0.3, 12], [0.75, 11.8], [1, 11]]), P39.kf(k, [[0, 11], [0.3, 10], [1, 10.5]]));
    d.glow(() => { d.px(f, h.x + 1, h.y - 1, 2, 2); d.px('#ffe0a0', h.x + 1, h.y - 1); }, 0.9 * (1 - P39.seg(k, 0.7, 1) * 0.5));
  },
  // —— 符 ——
  talisman(d, k, ph) {
    d.armTo('L', 6, 11); d.px(d.skin, 6, 10);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 9, k)); P39I.paper(d, h.x + 1, h.y - 1, k); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 12]]), P39.kf(k, [[0, 9], [0.3, 10], [1, 10]]));
    if (k < 0.45) P39I.paper(d, h.x + 1, h.y - 1, 1);
    else { const s = P39.seg(k, 0.45, 1); d.fade(() => P39I.paper(d, h.x + 2 + s * 10, h.y - 1 - s * 2, 1), 1 - s); }
  },
  talismanUp(d, k, ph) {
    d.armTo('L', 6, 11); d.px(d.skin, 6, 10);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 7, P39.ease(k))); P39I.paper(d, h.x, h.y - 2, k); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.25, 12], [1, 11]]), P39.kf(k, [[0, 7], [0.25, 8], [1, 8]]));
    P39I.paper(d, h.x + 1, h.y - 2, 1);
    if (Math.floor(k * 14) % 2 === 0) d.glow(() => { d.line('#fff8a0', h.x + 2, h.y - 4, h.x + 4, h.y - 7); d.line('#fff8a0', h.x + 4, h.y - 7, h.x + 3, h.y - 9); d.px('#ffffff', h.x + 3, h.y - 3); }, 0.95);
  },
  // —— 珠 ——
  orb(d, k, ph) {
    if (ph === 'wind') { const q = P39.ease(k); d.armTo('R', P39.lerp(9, 8, q), P39.lerp(12, 11.5, q)); d.armTo('L', P39.lerp(2, 4, q), P39.lerp(12, 11.5, q)); P39I.orb(d, 6, 11, q > 0.5 ? 1 : 0, '#c8e0ff'); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 8], [0.28, 12], [0.8, 11.8], [1, 11]]), P39.kf(k, [[0, 11.5], [0.28, 10], [1, 10.5]]));
    d.armTo('L', P39.kf(k, [[0, 4], [0.3, 1], [1, 1]]), 12);
    P39I.orb(d, h.x + 1, h.y - 1, k < 0.6 ? 2 : 1, '#c8e0ff');
  },
  orbUp(d, k, ph) {
    // 瑤光：雙手往兩邊輕揚（自然短臂比例），星珠升到頭頂上
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('R', P39.lerp(9, 11, q), P39.lerp(12, 8, q)); d.armTo('L', P39.lerp(2, 0, q), P39.lerp(12, 8, q));
    const oy = P39.lerp(11, -1, q);
    P39I.orb(d, 5, oy, ph === 'wind' ? 1 : 2, '#d8d0ff');
    if (ph === 'act') P39I.sparks(d, 5, oy, k, '#fff0a0', 5, 6);
  },
  // —— 針 ——
  needle(d, k, ph) {
    d.armTo('L', ph === 'wind' ? 2 : 1, 12);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)); d.px(d.C.steel, h.x, h.y - 1); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 12]]), P39.kf(k, [[0, 8], [0.3, 10], [1, 10]]));
    if (k > 0.2) { const s = P39.seg(k, 0.2, 1); d.glow(() => { for (const o of [-1, 0, 1]) d.ray('#e8f0ff', h.x + 2 + s * 12, h.y + o * 2, 0, 0, 1); }, 1 - s * 0.6); }
  },
  needleHeal(d, k, ph) {
    d.armTo('L', 2, 12);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)); d.px(d.C.steel, h.x, h.y - 1); return; }
    const h = d.armTo('R', 10, P39.kf(k, [[0, 8], [0.3, 7], [1, 7]]));
    const s = P39.seg(k, 0.2, 1);
    d.glow(() => { for (const o of [0, 1, 2]) d.px(o === 1 ? '#a8ffc8' : '#e8f0ff', h.x - s * 10 - o * 2, h.y - 3 - s * 3 + o); }, 0.9 * (1 - s * 0.5));
  },
  // —— 弓：前手持弓，後手拉弦 ——
  bow(d, k, ph) {
    const h = d.armTo('R', 12, 11);
    const drawn = ph === 'wind' || k < 0.08;
    const pull = ph === 'wind' ? d.armTo('L', P39.lerp(7, 4, P39.ease(k)), 11) : drawn ? d.armTo('L', 4, 11) : d.armTo('L', 1, 10);
    P39I.bow(d, h, drawn ? pull : null);
    if (drawn) { d.line(d.C.wood, pull.x + 1, pull.y, h.x + 3, h.y); d.px(d.C.steel, h.x + 4, h.y); }
  },
  bowRapid(d, k, ph) {
    if (ph === 'wind') return POSE39_MOTIONS.bow(d, k, ph);
    const c = (k * 4) % 1;
    return POSE39_MOTIONS.bow(d, c < 0.55 ? c / 0.55 : 0.5, c < 0.55 ? 'wind' : 'act');
  },
  // —— 飛鏢、飛刀 ——
  dart(d, k, ph) { POSE39_MOTIONS._throw(d, k, ph, 1); },
  throwMany(d, k, ph) { POSE39_MOTIONS._throw(d, k, ph, 3); },
  _throw(d, k, ph, n) {
    d.armTo('L', 1, 12);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 7, P39.ease(k))); d.px(d.C.steel, h.x + 1, h.y - 1); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.3, 12], [1, 11]]), P39.kf(k, [[0, 7], [0.3, 10], [1, 11]]));
    if (k > 0.25 && k < 0.9) { const s = P39.seg(k, 0.25, 0.9); for (let i = 0; i < n; i++) d.ray(d.C.steel, h.x + 2 + s * 12, h.y - (n > 1 ? (i - 1) * 2 : 0), 0, 0, 1); }
  },
  // —— 拳 ——
  fist(d, k, ph) {
    if (ph === 'wind') { d.armTo('R', 9, 12); d.armTo('L', 6, 11); return; }
    const q = P39.kf(k, [[0, 0], [0.3, 1], [1, 0.75]]), h = d.armTo('R', P39.lerp(9, 12, q), P39.lerp(12, 11, q));
    d.px(d.skin, h.x + 1, h.y); d.armTo('L', 5, 11);
    if (k > 0.15 && k < 0.6) d.glow(() => { d.px('#ffffff', h.x - 2, h.y - 1); d.px('#ffffff', h.x - 3, h.y + 1); }, 0.5);
  },
  punchRapid(d, k, ph) {
    // 海老大：左右開弓，兩手自然比例輪流打出
    if (ph === 'wind') return POSE39_MOTIONS.fist(d, k, ph);
    const i = Math.floor(k * 4), e = Math.sin(((k * 4) % 1) * Math.PI), right = i % 2 === 0;
    const a = d.armTo('R', right ? P39.lerp(9, 12, e) : 9, right ? 11 : 12), b = d.armTo('L', right ? 5 : P39.lerp(5, 7, e), right ? 11 : 12);
    const f = right ? a : b; d.px(d.skin, f.x + 1, f.y);
    d.glow(() => d.px('#ffffff', f.x - 2, f.y), 0.6 * e);
  },
  bigPunch(d, k, ph) {
    if (ph === 'wind') { d.armTo('R', P39.lerp(9, 7, k), 12); d.armTo('L', P39.lerp(2, 7, k), P39.lerp(12, 11, k)); return; }
    const q = P39.out(P39.seg(k, 0, 0.3)), h = d.armTo('R', P39.lerp(7, 12, q), P39.lerp(12, 11, q));
    d.px(d.skin, h.x + 1, h.y, 1, 2); d.px(d.skin, h.x, h.y + 1); d.armTo('L', 2, 11);
    if (k > 0.25) { const s = P39.seg(k, 0.25, 1); d.glow(() => { const r = 1 + s * 5; for (let a = -60; a <= 60; a += 30) { const p = d.at(h.x + 2, h.y, a, r); d.px('#ffe0a0', p.x, p.y); } }, 0.8 * (1 - s)); }
  },
  grabThrow(d, k, ph) {
    const rx = ph === 'wind' ? P39.lerp(9, 12, k) : P39.kf(k, [[0, 12], [0.4, 10], [1, 10]]);
    const ry = ph === 'wind' ? P39.lerp(12, 10, k) : P39.kf(k, [[0, 10], [0.4, 7], [1, 7]]);
    const lx = ph === 'wind' ? P39.lerp(5, 7, k) : P39.kf(k, [[0, 7], [0.4, 5], [1, 5]]);
    const ly = ph === 'wind' ? P39.lerp(12, 10, k) : P39.kf(k, [[0, 10], [0.4, 8], [1, 8]]);
    d.armTo('R', rx, ry); d.armTo('L', lx, ly);
    if (ph === 'act' && k > 0.35) { const s = P39.seg(k, 0.35, 0.9); d.glow(() => { for (let i = 0; i <= 8; i++) { const a = -40 - i * 18; if (i / 8 > s) break; const p = d.at(5.5, 6, a, 8); d.px('#ffe8c0', p.x, p.y); } }, 0.6); }
    if (ph === 'act' && k > 0.8) d.glow(() => { d.px('#e0d0b0', -1, 17); d.px('#e0d0b0', -3, 16); d.px('#e0d0b0', 1, 16); }, 0.8);
  },
  // —— 鈴、琴、鏡 ——
  bell(d, k, ph) {
    d.armTo('L', 1, 12);
    const sw = ph === 'act' ? Math.sin(k * Math.PI * 6) * (1 - k * 0.35) : 0;
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 8, P39.ease(k))) : d.armTo('R', 10.8 + sw * 0.7, 8 + Math.abs(sw) * 0.4);
    const sx = Math.round(sw * 1.1);
    d.px(d.C.gold, h.x + sx, h.y + 1, 2, 2); d.px('#a07020', h.x + sx, h.y + 3, 2, 1);
    if (ph === 'act') POSE39_MOTIONS._rings(d, h.x + 1, h.y + 2, k, '#ffe8a0');
  },
  bellRing(d, k, ph) {
    d.armTo('L', 1, 12);
    const sw = ph === 'act' ? Math.sin(k * Math.PI * 5) * (1 - k * 0.3) : 0;
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 7, P39.ease(k))) : d.armTo('R', 10 + sw * 0.8, 7);
    const sx = Math.round(sw * 1.2);
    d.px(d.C.gold, h.x + sx, h.y - 4, 3, 3); d.px('#a07020', h.x + sx, h.y - 1, 3, 1); d.px(d.C.gold, h.x + 1 + sx, h.y - 5);
    if (ph === 'act') POSE39_MOTIONS._rings(d, h.x + 1, h.y - 3, k, '#ffe8a0');
  },
  _rings(d, x, y, k, col) { d.glow(() => { for (let i = 0; i < 2; i++) { const r = 2 + ((k * 2 + i * 0.5) % 1) * 8; for (let a = -75; a <= 75; a += 25) { const p = d.at(x, y, a, r); d.px(col, p.x, p.y); } } }, 0.65); },
  qin(d, k, ph) {
    P39I.qin(d, 7, 12);
    const q = ph === 'wind' ? P39.ease(k) : 1;
    const fret = ph === 'act' ? Math.sin(k * Math.PI * 3) * 0.8 : 0;
    d.armTo('L', P39.lerp(3, 6, q), P39.lerp(12, 9.2 + fret, q));
    const st = ph === 'act' ? Math.sin(k * Math.PI * 8) * 1.2 : 0, sx = ph === 'act' ? Math.cos(k * Math.PI * 8) * 0.7 : 0;
    d.armTo('R', P39.lerp(9, 8.2 + sx, q), P39.lerp(12, 11.8 + st, q));
    if (ph === 'act') d.glow(() => { for (let i = 0; i < 3; i++) { const s = (k * 2 + i / 3) % 1; d.px('#ffe8a0', 11 + s * 10, 9 - s * 4 + i); } }, 0.85);
  },
  mirror(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind'
      ? d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 8.5, P39.ease(k)))
      : d.armTo('R', P39.kf(k, [[0, 10], [0.25, 12], [0.8, 12], [1, 11]]), P39.kf(k, [[0, 8.5], [0.25, 9], [1, 9.5]]));
    d.px('#8a6a3a', h.x, h.y - 2, 3, 3); d.px('#e0ecf8', h.x + 1, h.y - 1);
    if (ph === 'act') d.glow(() => { const l = Math.round(4 + k * 10); d.line('#e0f0ff', h.x + 3, h.y - 1, h.x + 3 + l, h.y - 1 - Math.round(l / 6)); d.line('#e0f0ff', h.x + 3, h.y, h.x + 3 + l, h.y + Math.round(l / 5)); }, 0.55);
  },
  // —— 劍指：劍無歸（另一手負在身後） ——
  swordfinger(d, k, ph) { POSE39_MOTIONS._finger(d, k, ph, [[0, 10, 8], [0.15, 11, 8], [0.5, 12, 10], [0.75, 11, 8], [1, 12, 9]]); },
  swordpoint(d, k, ph) { POSE39_MOTIONS._finger(d, k, ph, [[0, 10, 8], [0.15, 12, 9], [0.72, 12, 9], [0.85, 12, 10], [1, 12, 10]]); },
  _finger(d, k, ph, keys) {
    let h, dir;
    if (ph === 'wind') { const q = P39.ease(k); h = d.armTo('R', P39.lerp(9, 10, q), P39.lerp(12, 8, q)); dir = -90; }
    else {
      const p = P39.kp(k, keys), tr = k > 0.15 && k < 0.7 ? Math.round(Math.sin(k * 36) * 0.6) : 0;
      h = d.armTo('R', p.x, p.y + tr);
      dir = Math.atan2(h.y - 11, Math.max(1, h.x - 8)) * 180 / Math.PI;
    }
    const f1 = d.at(h.x, h.y, dir, 1), tip = d.at(h.x, h.y, dir, 2), dk = PX.shade(d.skin, -0.45);
    const side = d.at(0, 0, dir + 90, 1);
    d.px(dk, f1.x + side.x, f1.y + side.y); d.px(dk, tip.x + side.x, tip.y + side.y);
    d.px(d.skin, f1.x, f1.y); d.px(d.skin, tip.x, tip.y);
    const pulse = 0.5 + 0.5 * Math.sin((ph === 'wind' ? k : k * 3) * Math.PI * 2);
    d.glow(() => { const e = d.at(tip.x, tip.y, dir, 1); d.px('#dff4ff', e.x, e.y); d.px('#9fd8ff', e.x - 1, e.y); d.px('#9fd8ff', e.x + 1, e.y); d.px('#9fd8ff', e.x, e.y - 1); d.px('#9fd8ff', e.x, e.y + 1); }, ph === 'wind' ? 0.25 + 0.6 * k : 0.55 + 0.45 * pulse);
    if (ph === 'act' && k > 0.08 && k < 0.95) d.glow(() => d.ray('#9fd8ff', tip.x, tip.y, dir, 2, 10), 0.25 + 0.15 * pulse);
  },
  // —— 蘇嵐：劍招連轉 ——
  swordDance(d, k, ph) {
    d.armTo('L', 6, 11); d.px(d.skin, 6, 10);
    if (ph === 'wind') { const h = d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 8, P39.ease(k))); P39I.blade(d, h, -90, 7); return; }
    POSE39_MOTIONS._swing(d, k, ph, { len: 7, trail: '#c8f0e0', keys: [[0, 10, 7], [0.2, 12, 10], [0.4, 10, 8], [0.6, 12, 12], [0.8, 11, 8], [1, 12, 10]], ang: [[0, -90], [0.2, 0], [0.4, -70], [0.6, 30], [0.8, -50], [1, 0]],
      draw: (h, a) => P39I.blade(d, h, a, 7) });
  },
  dance(d, k, ph) {
    const s = ph === 'wind' ? P39.ease(k) * 0.25 : k * 2, a = (Math.sin(s * Math.PI * 2) + 1) / 2;
    const R = d.armTo('R', P39.lerp(12, 10, a), P39.lerp(11, 8, a)), L = d.armTo('L', P39.lerp(1, -1, 1 - a), P39.lerp(8, 11, a));
    d.glow(() => { for (let i = 1; i <= 5; i++) { d.px(d.accent, R.x + i, R.y + Math.round(Math.sin(s * 9 + i) * 1.5)); d.px(d.acc, L.x - i, L.y + Math.round(Math.cos(s * 9 + i) * 1.5)); } }, 0.9);
  },
  ribbon(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k)) : d.armTo('R', P39.kf(k, [[0, 10], [0.45, 12], [1, 11]]), P39.kf(k, [[0, 8], [0.45, 10], [1, 11]]));
    d.glow(() => { for (let i = 1; i <= 7; i++) d.px(d.accent, h.x + i, h.y + Math.round(Math.sin(k * 12 + i * 0.9) * 2)); }, 0.9);
  },
  scimitarSpin(d, k, ph) {
    if (ph === 'wind') return POSE39_MOTIONS.scimitar(d, k, ph);
    const R = d.armTo('R', 12, 10), L = d.armTo('L', -1, 10);
    P39I.blade(d, R, 0, 4, true); P39I.blade(d, L, 180, 4, true);
    d.glow(() => { for (let a = 0; a < 360; a += 30) { const p = d.at(5.5, 11, a + k * 720, 10); d.px('#ffffff', p.x, p.y * 0.4 + 6.6); } }, 0.35);
  },
  gavel(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = ph === 'wind' ? d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 7, P39.ease(k))) : d.armTo('R', P39.kf(k, [[0, 10], [0.2, 11], [1, 11]]), P39.kf(k, [[0, 7], [0.2, 13], [1, 13]]));
    d.px(d.C.woodD, h.x - 1, h.y - 1, 3, 2);
    if (ph === 'act' && k > 0.18) { const s = P39.seg(k, 0.18, 1); d.glow(() => { const r = 2 + s * 4; for (const a of [-160, -120, -60, -20]) { const p = d.at(h.x, h.y, a, r); d.px('#fff0c0', p.x, p.y); } }, 0.9 * (1 - s)); }
  },
  brush(d, k, ph) {
    d.armTo('L', 1, 12);
    const pen = (h) => { d.line(d.C.wood, h.x, h.y, h.x + 1, h.y - 2); d.px(d.C.ink, h.x + 1, h.y - 3); };
    if (ph === 'wind') { pen(d.armTo('R', P39.lerp(9, 10, k), P39.lerp(12, 8, k))); return; }
    const P = (q) => P39.kp(q, [[0, 10, 8], [0.25, 12, 9], [0.5, 10, 11], [0.75, 12, 12], [1, 11, 13]]);
    const p = P(k); pen(d.armTo('R', p.x, p.y));
    for (let q = 0; q < k; q += 0.06) { const o = P(q); d.px(d.C.ink, o.x + 2, o.y - 3); }
  },
  groundPalm(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1;
    const rx = ph === 'wind' ? P39.lerp(9, 10, q) : P39.kf(k, [[0, 10], [0.25, 11.5], [1, 11]]);
    const ry = ph === 'wind' ? P39.lerp(12, 9.5, q) : P39.kf(k, [[0, 9.5], [0.25, 13.5], [0.85, 13.5], [1, 12.5]]);
    const lx = ph === 'wind' ? P39.lerp(3, 5, q) : P39.kf(k, [[0, 5], [0.25, 6.5], [1, 6]]);
    d.armTo('R', rx, ry); d.armTo('L', lx, ry);
    if (ph === 'act') for (let i = 0; i < 3; i++) { const hgt = Math.round(P39.seg(k, i * 0.15, 0.6 + i * 0.1) * 3); for (let j = 0; j < hgt; j++) d.px(j === hgt - 1 ? '#a0e070' : '#4a9a3a', 14 + i * 3, 17 - j); }
  },
  palm(d, k, ph) {
    if (ph === 'wind') { const q = P39.ease(k); d.armTo('R', P39.lerp(9, 7.8, q), P39.lerp(12, 11.5, q)); d.armTo('L', P39.lerp(2, 4.2, q), P39.lerp(12, 11.5, q)); P39I.orb(d, 6, 11, q > 0.5 ? 1 : 0, '#c8e0ff'); return; }
    const q = P39.kf(k, [[0, 0], [0.28, 1], [0.78, 0.96], [1, 0.78]]);
    const h = d.armTo('R', P39.lerp(7.8, 12, q), P39.lerp(11.5, 10, q));
    d.armTo('L', P39.lerp(4.2, 7, q), P39.lerp(11.5, 11.8, q));
    d.glow(() => d.px('#c8e0ff', h.x + 1, h.y, 1, 3), 0.75 * (1 - P39.seg(k, 0.6, 1)));
  },
  redPalm(d, k, ph) {
    if (ph === 'wind') { const q = P39.ease(k); d.armTo('R', P39.lerp(9, 8, q), P39.lerp(12, 11.5, q)); d.armTo('L', P39.lerp(2, 1.5, q), 11); d.glow(() => d.px('#ff4040', 8.5, 11.5, 2, 2), 0.5 * q); return; }
    const q = P39.kf(k, [[0, 0], [0.28, 1], [0.8, 0.95], [1, 0.78]]);
    const h = d.armTo('R', P39.lerp(8, 12, q), P39.lerp(11.5, 10.8, q));
    d.armTo('L', 1, 11);
    d.px('#c02020', h.x, h.y - 1, 2, 3); d.glow(() => d.px('#ff5050', h.x - 1, h.y - 2, 4, 5), 0.55 * (1 - P39.seg(k, 0.5, 1)));
  },
  splash(d, k, ph) {
    d.armTo('L', 1, 12);
    if (ph === 'wind') { d.armTo('R', P39.lerp(9, 10, P39.ease(k)), P39.lerp(12, 13, P39.ease(k))); return; }
    const h = d.armTo('R', P39.kf(k, [[0, 10], [0.4, 12], [1, 11]]), P39.kf(k, [[0, 13], [0.4, 8], [1, 9]]));
    if (k > 0.25) { const s = P39.seg(k, 0.25, 1); for (let i = 0; i < 4; i++) d.px(i % 2 ? '#c02030' : '#e04050', h.x + 2 + s * (6 + i * 3), h.y - 3 + i * 2 + s * s * 4); }
  },
  steamPush(d, k, ph) {
    if (ph === 'wind') { const q = P39.ease(k); d.armTo('R', P39.lerp(9, 7.8, q), P39.lerp(12, 11.5, q)); d.armTo('L', P39.lerp(2, 4.2, q), P39.lerp(12, 11.5, q)); d.glow(() => d.px('#d0d8e0', 6, 10 - Math.round(q * 3)), 0.5); return; }
    const q = P39.kf(k, [[0, 0], [0.28, 1], [0.8, 0.95], [1, 0.8]]);
    const h = d.armTo('R', P39.lerp(7.8, 12, q), P39.lerp(11.5, 10, q)); d.armTo('L', P39.lerp(4.2, 7, q), 12);
    d.glow(() => { for (let i = 0; i < 4; i++) { const s = (k * 1.5 + i * 0.25) % 1; d.px('#d8e0e8', h.x + 2 + s * 10, h.y - 1 + i - s * 3, 2, 2); } }, 0.5);
  },
  wok(d, k, ph) {
    const dip = ph === 'wind' ? P39.ease(k) : 0;
    const toss = ph === 'act' ? Math.sin(k * Math.PI * 2) : 0;
    const h = d.armTo('R', ph === 'wind' ? P39.lerp(10, 10.5, dip) : 11 + toss * 0.6, ph === 'wind' ? P39.lerp(12, 13, dip) : 11.8 - Math.abs(toss) * 2.2);
    d.armTo('L', 1, 12);
    d.px('#3a3a42', h.x, h.y - 1, 4, 1); d.px('#3a3a42', h.x + 1, h.y, 2, 1);
    if (ph === 'act') d.glow(() => { d.px(Math.floor(k * 20) % 2 ? '#ffb040' : '#ff6020', h.x + 1, h.y - 2 - Math.round(Math.abs(toss) * 2), 2, 1); d.px('#ffe080', h.x + 2, h.y - 3 - Math.round(Math.abs(toss) * 3)); }, 0.9);
  },
  // —— 護體、助陣 ——
  brace(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('R', P39.lerp(9, 5, q), P39.lerp(12, 12, q)); d.armTo('L', P39.lerp(2, 6, q), P39.lerp(12, 12, q));
    if (ph === 'act') { const a = 0.55 + 0.35 * Math.sin(k * 20); d.glow(() => { d.px('#ffe070', -1, 3, 1, 14); d.px('#ffe070', 12, 3, 1, 14); d.px('#ffe070', 0, 1, 12, 1); }, a); }
  },
  braceShoulder(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('R', P39.lerp(9, 10, q), P39.lerp(12, 10, q)); d.armTo('L', P39.lerp(2, 6, q), P39.lerp(12, 11, q));
    if (ph === 'act') d.glow(() => { d.px('#d8c8a0', 11, 8, 1, 5); d.px('#d8c8a0', 12, 9, 1, 3); }, 0.6);
  },
  rally(d, k, ph) {
    d.armTo('L', 1, 12);
    const h = d.armTo('R', ph === 'wind' ? P39.lerp(9, 10, P39.ease(k)) : 10, ph === 'wind' ? P39.lerp(12, 7, P39.ease(k)) : 7);
    if (ph === 'act') P39I.sparks(d, h.x, h.y - 2, k, '#fff0a0', 3, 3);
  },
  waveArms(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) * 0.5 : 0.5 + 0.5 * Math.abs(Math.sin(k * Math.PI * 1.5));
    const R = d.armTo('R', P39.lerp(10, 12, q), P39.lerp(12, 9, q)), L = d.armTo('L', P39.lerp(1, -1, q), P39.lerp(12, 9, q));
    if (ph === 'act') d.glow(() => { d.px('#a8dcff', R.x + 1, R.y - 1); d.px('#a8dcff', L.x - 1, L.y - 1); }, 0.8);
    if (ph === 'act') d.glow(() => { for (let i = 0; i < 7; i++) { const x = -3 + i * 3 + Math.round(k * 6) % 3; d.px('#80c8ff', x, 16 - Math.round(Math.abs(Math.sin(k * 8 + i)) * 2)); } }, 0.75);
  },
  prayer(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1;
    d.armTo('R', P39.lerp(9, 6, q), P39.lerp(12, 11, q)); d.armTo('L', P39.lerp(2, 5, q), P39.lerp(12, 11, q));
    d.px(d.skin, 5, 10, 2, 1);
    if (ph === 'act') d.glow(() => { for (let a = 0; a < 360; a += 30) { const r = a * Math.PI / 180; d.px('#fff4c0', 5.5 + Math.cos(r + k * 3) * 4, 0 + Math.sin(r + k * 3) * 1); } }, 0.6);
  },
  offer(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1, x = P39.lerp(8, 10, q), y = P39.lerp(12, 10, q);
    d.armTo('R', x + 2, y); d.armTo('L', x - 3, y + 1);
    P39I.orb(d, x, y - 1, 1, '#a8f0b0');
    if (ph === 'act') P39I.sparks(d, x, y - 2, k, '#d0ffd8', 3, 4);
  },
  bowl(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1, x = P39.lerp(8, 10, q), y = P39.lerp(12, 10, q);
    d.armTo('R', x + 2, y); d.armTo('L', x - 3, y + 1);
    P39I.bowl(d, x, y - 1, null, ph === 'act' ? k : 0);
  },
  bowlSweet(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1, x = P39.lerp(8, 10, q), y = P39.lerp(12, 10, q);
    d.armTo('R', x + 2, y); d.armTo('L', x - 3, y + 1);
    P39I.bowl(d, x, y - 1, '#f8c8d8', ph === 'act' ? k : 0);
  },
  cup(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : 1, h = d.armTo('R', P39.lerp(9, 11, q), P39.lerp(12, 10, q));
    d.armTo('L', P39.lerp(2, 6, q), 12);
    d.px('#e8e0d0', h.x, h.y - 2, 2, 2); d.px('#c88a40', h.x, h.y - 2, 2, 1);
    if (ph === 'act') d.glow(() => { const s = k * 6; d.px(d.C.steam, h.x + Math.round(Math.sin(s)), h.y - 3 - Math.floor(s % 2)); }, 0.5);
  },
  drink(d, k, ph) {
    // 拿葫蘆平滑舉到嘴邊啜飲
    const q = ph === 'wind' ? P39.ease(k) : P39.kf(k, [[0, 0], [0.28, 1], [0.78, 1], [1, 0]]);
    const h = d.armTo('R', P39.lerp(9, 8, q), P39.lerp(12, 9, q)); d.armTo('L', 2, 12);
    d.px('#c87a30', h.x - 1, h.y - 2, 2, 2); d.px('#e8a050', h.x - 1 - (q > 0.7 ? 1 : 0), h.y - 3);
  },
  eat(d, k, ph) {
    const q = ph === 'wind' ? P39.ease(k) : P39.kf(k, [[0, 0], [0.28, 1], [0.55, 0.5], [0.78, 1], [1, 0]]);
    const h = d.armTo('R', P39.lerp(9, 8, q), P39.lerp(12, 9, q)); d.armTo('L', 2, 12);
    d.px('#f0e0b0', h.x - 1, h.y - 1, 2, 1);
  },
};

// ============================================================
//  掛上去
// ============================================================
(function () {
  if (typeof Explore === 'undefined') return;
  // 前搖：記下這一下要做哪個動作
  const em0 = Explore.emit;
  Explore.emit = function (ev, data) {
    try {
      if (!Explore.headless && data && data.id && Explore.run && Explore.run.party && Explore.run.party.includes(data.id) && (ev === 'swing' || (ev === 'cast' && data.pre))) Pose39.start(data.id, ev, data);
    } catch (e) { Dbg.err(e); }
    return em0 ? em0.apply(this, arguments) : undefined;
  };
  // 招式特效：特效飛行的這段時間維持出招的姿勢
  const c0 = Layers.below('Explore.cast', 'v39pose', Explore);
  Layers.add('Explore.cast', 'v39pose', function (id, s) {
    const last = Explore.sfx ? Explore.sfx[Explore.sfx.length - 1] : null;
    const out = c0.apply(this, arguments);
    try {
      const r = Explore.run;
      if (!Explore.headless && r && r.party && r.party.includes(id) && Explore.sfx) {
        const e = Explore.sfx[Explore.sfx.length - 1], v = s && s.vfx, c = Pose39.cur[id];
        if (e && e !== last) {
          let m = null;
          if (v === 'potion' || v === 'snack') m = POSE39.skill[v];
          else if (c && c.skill && !c.h) m = c.m;
          if (m) { const h = { e, m }; Pose39.hold[id] = h; if (c && c.skill && c.m === m) { c.h = h; c.acted = true; } }
        }
      }
    } catch (err) { Dbg.err(err); }
    return out;
  }, Explore);
  // 畫身體時換成沒有手的貼圖，畫完身體馬上補上手臂與兵器
  const d0 = Layers.below('Explore.draw', 'v39pose', Explore);
  if (!d0) return;
  Layers.add('Explore.draw', 'v39pose', function (g) {
    const r = Explore.run;
    if (!r || Explore.headless || !g || !r.party || typeof getCharSprite !== 'function' || typeof LOOKS === 'undefined' || typeof buildCharGrid !== 'function') return d0.apply(this, arguments);
    const P = new Map();
    for (const id of r.party) { let st = null; try { st = Pose39.state(id); } catch (e) { Dbg.err(e); } if (st && LOOKS[id]) P.set(LOOKS[id], { id, st }); }
    if (!P.size) return d0.apply(this, arguments);
    const gc0 = getCharSprite, used = new Set(), own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
    let pend = null;
    const gcs = function (look) {
      const p = P.get(look);
      if (p && !used.has(look)) { used.add(look); try { const c = Pose39.body(look); pend = { c, p, look }; return { idle: c, walk: c }; } catch (e) { Dbg.err(e); } }
      return gc0.apply(this, arguments);
    };
    g.drawImage = function (img) {
      if (pend && img === pend.c && arguments.length >= 9) {
        const q = pend; pend = null;
        const dx = arguments[5], dy = arguments[6], s = arguments[7] / 12;
        let ops = [];
        try { ops = Pose39.ops(q.p.id, q.look, q.p.st); } catch (e) { Dbg.err(e); }
        const plain = g.globalCompositeOperation === 'source-over', mv = Move191.cur, of = mv && mv.p ? Move191.armOff(mv.p, s) : [0, 0];   // v191：身體傾、蹲、離地時手臂跟著走
        if (plain) Pose39.paint(g, ops, 'b', dx + of[0], dy + of[1], s);
        const out = di0.apply(this, arguments);
        if (plain) Pose39.paint(g, ops, 'f', dx + of[0], dy + of[1], s);
        return out;
      }
      return di0.apply(this, arguments);
    };
    getCharSprite = gcs;   // eslint-disable-line no-global-assign
    try { return d0.apply(this, arguments); }
    finally {
      getCharSprite = gc0;   // eslint-disable-line no-global-assign
      if (own) g.drawImage = di0; else delete g.drawImage;
    }
  }, Explore);
})();

;
// ===== [v39mfx.js] 妖物前搖出手與頭目機制特效 =====
// ============================================================
//  v39 妖物、頭目出手的動作與招式特效
//  ・普攻：前搖（身子往後縮、爪尖閃光、嘴邊聚氣……）→ 出手（往前一撲、身體拉長）→ 打在隊伍身上的特效
//    招式看怪物的造型（MonArt.formOf）：爪、咬、撞地、螫、吐、術法、斬、橫掃、啄、衝撞、甩尾、藤蔓、波、吐息、飛劍、光束；
//    沒列到的造型看屬性（火→吐、靈→術法、屍→爪、石→撞地、木→藤蔓、獸→爪），所以新加的妖物也會自動套上
//  ・頭目：蓄力時身體發抖、發紅，四周的氣往身上收；放出重擊時整個畫面閃白、震動，招式放大（撞地、波、橫掃、甩尾、吐息會掃過全隊）
//    頭目特性發作時看戰鬥裡實際的變化挑特效：回合結束的全隊傷害（噴發、浪潮、光柱、鐘聲、落石、流星、沙暴、屍氣）、
//    回復、甲殼重新凝固／被敲碎、漲潮退潮、分身、齒輪、凝聚劍意、狂怒、魅惑、反震、召喚小兵、被定住、蓄力被打散
//  ・妖物讓隊員中毒、虛弱、封氣時，那個人身上冒出對應的小特效（中毒發作也有）
//  ・小兵一樣有前搖與出手（頭目的小兵比較小，特效也小一號）
//  ・只動畫面：不改傷害、不改出手順序與節奏——前搖放在上一個人出手後本來就有的空檔裡；無頭模擬、快轉不會跑到這裡
//  （載入順序：… → v39pose → v39mfx）
// ============================================================
const MFX39 = {
  // 造型 → 普攻招式
  form: {
    rat: 'bite', rabbit: 'rush', bat: 'bite', bug: 'sting', scorpion: 'sting', crab: 'claw', lizard: 'bite', dragon: 'tail', armill: 'slam', clam: 'beam',
    whale: 'wave', angler: 'bite', golem: 'slam', turtle: 'slam', wisp: 'spell', jelly: 'sting', shard: 'spell', swordwisp: 'sword',
    cloud: 'spell', dog: 'bite', horse: 'rush', plant: 'vine', bird: 'peck', crane: 'peck', phoenix: 'breath', zombie: 'claw',
    king: 'claw', skeleton: 'slash', ghost: 'spell', ferry: 'spell', mirror: 'beam', bell: 'wave', soldier: 'slash',
    swordsman: 'slash', general: 'sweep', fox: 'claw', ninetail: 'claw', tanuki: 'claw', emberwyrm: 'breath', snowqueen: 'spell',
    astrolabe: 'beam', bladewheel: 'sword', tiangou: 'bite', headless: 'sweep', voidmirror: 'beam', heartdemon: 'slash',
    fin_past: 'spell', fin_now: 'beam', fin_next: 'sword', fin_keeper: 'sweep',
    // v148：補齊全身頭目與新增妖物造型對應
    leige: 'thunder', boss_lavagolem: 'slam', boss_colossus: 'slam', boss_skywolf: 'claw', snakefull57: 'tail', shisuilong: 'breath', fin_dragon: 'breath',
    soul58: 'sword', blade57: 'sword', orrery57: 'beam', lava57: 'slam', wyrm57: 'breath', turtle57: 'wave', whale57: 'wave', snake57: 'wave', ferry57: 'spell', hour57: 'breath', frostQueen: 'spell',
    drum: 'wave', eel: 'bite', moth: 'spell', crow: 'peck', spider: 'sting', wood_soldier: 'slam', wood_golem: 'slam', clockturtle: 'slam', carp: 'wave', mask: 'spell',
  },
  // 沒列到的造型：依屬性（依序比對）
  tagOrder: ['fire', 'plant', 'undead', 'stone', 'spirit', 'beast'],
  tag: { fire: 'spit', plant: 'vine', undead: 'claw', stone: 'slam', spirit: 'spell', beast: 'claw' },
  // 每種招式的特效長度（秒，跟著戰鬥節奏 ×2 一起變快）
  life: {
    claw: 0.45, bite: 0.5, slam: 0.55, sting: 0.5, spit: 0.55, spell: 0.55, slash: 0.45, sweep: 0.5, peck: 0.5, rush: 0.45, tail: 0.55, vine: 0.6, wave: 0.6, breath: 0.65, sword: 0.6, beam: 0.62, thunder: 0.62,
    meteor: 0.72, frost: 0.68, flurry: 0.64, flame: 0.64, poison: 0.66, web: 0.62, sound: 0.66, sand: 0.64, water: 0.66, spear: 0.54, rock: 0.62,
  },
  // 前搖會往上提一下的招式、嘴邊聚氣的招式、頭目重擊時會掃過全隊的招式
  lift: { slam: 1, peck: 1, tail: 1 },
  ranged: { spit: 1, spell: 1, breath: 1, beam: 1, wave: 1, thunder: 1 },
  wide: { slam: 1, wave: 1, sweep: 1, tail: 1, thunder: 1 },
  // 頭目特性：顏色、回合結束時全隊傷害的樣子
  mech: {
    armor: ['#ff8030', 'fire'], magma: ['#ff6020', 'fire'], nirvana: ['#ff9040', 'fire'], meteor: ['#ffd060', 'meteor'],
    regen: ['#90ff60', 'miasma'], soulferry: ['#40ffc0', 'spirit'], regret: ['#ff5080', 'spirit'], voidmirror: ['#c8c8e8', 'spirit'],
    rewind: ['#d0c0ff', 'spirit'], stasis: ['#a0e8ff', 'spirit'], flip: ['#ffffff', 'spirit'], evade: ['#c060ff', 'spirit'],
    illusion: ['#c8ecff', 'spirit'], plate: ['#e0a050', 'stone'], gearcore: ['#f0c060', 'stone'], abyss: ['#40d0c0', 'water'],
    tide: ['#60a0ff', 'water'], pressure: ['#3a90d0', 'water'], reflect: ['#c0e0ff', 'shock'], swordwill: ['#e0f4ff', 'shock'],
    double: ['#a8c8ff', 'shock'], enrage: ['#ff3020', 'shock'], warcry: ['#ff4020', 'sound'], bell: ['#ffb040', 'sound'],
    thunder: ['#ffec68', 'thunder'], devour: ['#ff5030', 'eclipse'],
    dune: ['#e0c080', 'sand'],
  },
  mlife: {
    aoe: 1.25, absorb: 0.95, reshell: 0.85, shatter: 0.75, tideHi: 1.1, tideLo: 1.05, clones: 0.95, gear: 0.85, focus: 0.9, charm: 0.95,
    rage: 0.85, pulse: 0.8, summon: 0.95, charge: 0.9, fizzle: 0.65, stun: 0.9, fheal: 0.85, fbuff: 0.75, reflect: 0.5, status: 0.8,
  },
  // 普怪與異種技能名稱 → 專屬特效風格 [st, sub, 自訂配色(可省)]，讓每一招都符合招式名稱
  skillSpec(name) {
    if (!name) return null;
    const M = {
      '隕石砸地': ['meteor', 'rock', ['#fff0a0', '#ff8830', '#602818']], '墜星咒': ['meteor', 'star', ['#ffffff', '#a8b8ff', '#4838a8']], '星圖封脈': ['meteor', 'star', ['#fff4b0', '#90b0ff', '#382888']],
      '凝霜鱗粉': ['frost', 'snow', ['#ffffff', '#a8ecff', '#3878c8']], '冰瓣飛旋': ['frost', 'petal', ['#ffffff', '#b8f0ff', '#3888d8']], '寒冰重拳': ['frost', 'pillar', ['#ffffff', '#90e0ff', '#2860b0']], '凝冰為甲': ['frost', 'pillar', ['#ffffff', '#a0e8ff', '#2868b8']],
      '竹葉飛刃': ['flurry', 'leaf', ['#e8ffb8', '#68d050', '#206828']], '瓊花亂墜': ['flurry', 'petal', ['#fff4fa', '#ffa8d8', '#c05090']], '木羽連射': ['flurry', 'feather', ['#fff0c0', '#d8a858', '#684820']],
      '金翎飛刃': ['flurry', 'feather', ['#ffffff', '#ffd858', '#986010']], '寒羽如刀': ['flurry', 'feather', ['#ffffff', '#a8e4ff', '#3868a8']], '寒鐵羽雨': ['flurry', 'feather', ['#ffffff', '#90d8ff', '#285090']],
      '碎鏡飛散': ['flurry', 'mirror', ['#ffffff', '#d0e4ff', '#5868a8']], '裂鏡千刃': ['flurry', 'mirror', ['#ffffff', '#c8dcff', '#485098']], '千鏡照形': ['flurry', 'mirror', ['#ffffff', '#e0d0ff', '#6848b8']],
      '血翼亂舞': ['flurry', 'wing', ['#ffd0d8', '#e83850', '#681020']], '殘劍亂舞': ['flurry', 'blade', ['#ffffff', '#a8d4ff', '#385898']], '萬刃齊落': ['flurry', 'blade', ['#ffffff', '#c0e4ff', '#3860a0']],
      '九劍穿雲': ['flurry', 'blade', ['#ffffff', '#ffe488', '#886020']], '劍氣穿心': ['sword', 'pierce', ['#ffffff', '#98d8ff', '#385898']], '陰骨劍氣': ['flurry', 'blade', ['#e8ffd8', '#80e888', '#285838']],
      '爆燃': ['flame', 'burst', ['#fff8b0', '#ff7020', '#981808']], '噴吐火焰': ['flame', 'stream', ['#fff4a8', '#ff7820', '#a01808']], '鬼火四散': ['flame', 'wisp', ['#e8ffc8', '#68f090', '#206840']],
      '引魂燈火': ['flame', 'wisp', ['#e0fff8', '#50f0c8', '#186058']], '狐火焚身': ['flame', 'fox', ['#ffe0ff', '#c860ff', '#581888']], '赤焰狐尾': ['flame', 'fox', ['#fff0c0', '#ff6038', '#981818']],
      '紅蓮焚脈': ['flame', 'lotus', ['#fff0a8', '#ff4828', '#901018']], '冥火奔踏': ['flame', 'wisp', ['#d8fff0', '#50e8a8', '#185048']], '冥火拉魂': ['flame', 'wisp', ['#d8fff4', '#48f0c0', '#184848']],
      '狼煙焚野': ['flame', 'burst', ['#ffe8a0', '#ff6020', '#701810']], '狼煙招兵': ['flame', 'burst', ['#ffe098', '#ff5828', '#681810']], '霞火吐息': ['flame', 'stream', ['#fff0f8', '#ff78a8', '#a02850']], '烈火奔蹄': ['flame', 'burst', ['#fff4a0', '#ff6818', '#981808']],
      '迷魂孢子': ['poison', 'spore', ['#f4d0ff', '#c060e8', '#481870']], '迷霧侵蝕': ['poison', 'mist', ['#d8f0f0', '#78a8b8', '#2c4858']], '毒鉤穿刺': ['poison', 'venom', ['#e8ffb8', '#90e040', '#386818']],
      '七色晶毒': ['poison', 'prism', ['#ffe0ff', '#c860ff', '#38b860']], '紫霧吸元': ['poison', 'mist', ['#f0c8ff', '#a850e8', '#481878']], '鐵藤絞刺': ['poison', 'venom', ['#d8ffb8', '#78c848', '#285018']],
      '屍潮湧上': ['poison', 'undead', ['#d8ffc0', '#68c858', '#204828']], '屍牆': ['poison', 'undead', ['#d8ffc0', '#58b850', '#1c4024']], '執念噬心': ['poison', 'mist', ['#ffd0e8', '#d04890', '#481038']], '噬影': ['poison', 'mist', ['#d8c8ff', '#7040b8', '#180830']],
      '璇璣絲網': ['web', 'silk', ['#ffffff', '#d8e8f8', '#607898']], '忘川鎖魂': ['web', 'chain', ['#d8fff4', '#58c8b8', '#1c4848']], '藤蔓纏身': ['vine', '', ['#e8ffb0', '#70c840', '#2a6020']],
      '齒藤纏絞': ['web', 'vine', ['#e8ffb0', '#88c848', '#385820']], '盤根吸髓': ['web', 'vine', ['#ffd0d8', '#c84868', '#501828']],
      '攝魂鼓聲': ['sound', 'drum', ['#ffe0c0', '#d06040', '#581818']], '戰鼓震天': ['sound', 'drum', ['#ffe8a0', '#ff6830', '#802010']], '鐘聲震盪': ['sound', 'bell', ['#fff8c0', '#ffd050', '#886018']],
      '鮫歌惑心': ['sound', 'song', ['#e0ffff', '#70d0ff', '#285898']], '黑珠悲歌': ['sound', 'song', ['#e8d0ff', '#9860e0', '#281058']], '怨念哀號': ['sound', 'wail', ['#d8ffe8', '#60d8a8', '#205048']],
      '回音震波': ['sound', 'bell', ['#e8f0ff', '#98b8ff', '#384898']], '悔恨低語': ['sound', 'wail', ['#f0d8ff', '#b070e8', '#402070']],
      '星砂飛揚': ['sand', 'star', ['#fff8c8', '#ffe070', '#886020']], '星砂迷眼': ['sand', 'star', ['#ffffff', '#ffd868', '#785020']], '漏壺倒流': ['sand', 'time', ['#fff8d0', '#f0c050', '#784818']],
      '星河倒灌': ['water', 'star', ['#e8f8ff', '#68b8ff', '#204898']], '鯉躍龍門': ['water', 'gold', ['#fff4b0', '#ffb840', '#3888d0']], '躍瀑衝撞': ['water', 'wave', ['#e8fcff', '#58b8ff', '#185090']],
      '明珠映光': ['beam', 'pearl', ['#ffffff', '#ffd8f0', '#5888d8']], '霞光灼燒': ['beam', 'xia', ['#fff4fc', '#ff90c0', '#983868']],
      '雷雲壓頂': ['thunder', '', ['#ffffff', '#ffec68', '#4060e8']], '雷爪': ['thunder', '', ['#ffffff', '#ffec68', '#4868e8']], '觸鬚電擊': ['thunder', '', ['#ffffff', '#88e8ff', '#2868c8']], '九天雷擊': ['thunder', '', ['#ffffff', '#ffec68', '#4060e8']],
      '亡兵長槍': ['spear', 'ghost', ['#e8e8ff', '#a8b8d8', '#404868']], '天戟突刺': ['spear', 'gold', ['#fff8c8', '#ffd050', '#884818']], '珊瑚棘刺': ['spear', 'coral', ['#ffe0e8', '#e85878', '#781830']],
      '血枝吸髓': ['spear', 'coral', ['#ffd0d8', '#e03050', '#601020']], '千足穿刺': ['spear', 'mech', ['#fff0c0', '#d8a848', '#684818']], '帥旗召兵': ['spear', 'flag', ['#ffe8b0', '#ff5038', '#801818']],
      '鬼甲斬': ['slash', '', ['#d8ffd8', '#70d880', '#204830']], '劍痴一劍': ['spear', 'sword', ['#ffffff', '#98dcff', '#2858a8']], '天淵一劍': ['spear', 'sword', ['#ffffff', '#a0c8ff', '#283888']],
      '晶石崩落': ['rock', 'crystal', ['#e8f8ff', '#80d0ff', '#385898']], '熔晶崩擊': ['rock', 'magma', ['#fff0a0', '#ff7828', '#782010']], '熔礦重擊': ['rock', 'magma', ['#ffe898', '#ff6820', '#681810']],
      '玉拳崩山': ['rock', 'jade', ['#e8fff0', '#68d898', '#206848']], '鏽錨猛砸': ['rock', 'iron', ['#e8e0d8', '#988878', '#403830']], '鐵蹄踐踏': ['rock', 'iron', ['#ffe8c0', '#d88848', '#583018']],
      '碎礁巨鉗': ['rock', 'stone', ['#e8f0f0', '#78a0a8', '#2c4850']], '金牙碎鐵': ['rock', 'gold', ['#fff4b8', '#ffd050', '#785018']], '礦石護體': ['rock', 'stone', ['#f0e8d8', '#b8a080', '#504030']],
      '石斧橫劈': ['sweep', '', ['#f0e8d8', '#b8a890', '#4a3a2a']], '星環橫掃': ['sweep', '', ['#fff4c0', '#ffd060', '#5068b8']], '霞尾橫掃': ['sweep', '', ['#fff0fa', '#ff98c8', '#783888']], '戰旗橫掃': ['sweep', '', ['#ffe0b8', '#e85038', '#681818']],
      '千面舞': ['flurry', 'mirror', ['#f0d8ff', '#c080ff', '#482080']], '照影換面': ['spell', '', ['#e8e0ff', '#a890f0', '#403080']], '幻影分身': ['spell', '', ['#f0d8ff', '#c070ff', '#502088']],
      '三目攝魂': ['beam', 'soul', ['#ffe0ff', '#c850ff', '#481078']], '冷光侵體': ['beam', 'cold', ['#e8ffff', '#70e8ff', '#205888']], '群狐聽令': ['flame', 'fox', ['#ffe0ff', '#d060ff', '#601890']],
      '守壇不退': ['slam', '', ['#fff0c0', '#e0a040', '#684018']], '玄鐵披身': ['slam', '', ['#e8eef8', '#90a8c8', '#384860']], '吐出小蛛': ['web', 'silk', ['#f0f8ff', '#c0d8e8', '#486078']],
      '搗藥回春': ['sand', 'heal', ['#e8ffe8', '#80f090', '#287840']], '千年吐納': ['water', 'heal', ['#e8fff8', '#70f0c8', '#207868']], '冥燈引魚': ['flame', 'wisp', ['#d8fff8', '#50f0d0', '#185858']],
      '呼喚蜥群': ['rock', 'stone', ['#ffe0b0', '#e07830', '#682810']], '斷尾重生': ['flame', 'stream', ['#fff0d8', '#ff8858', '#882820']], '淵鱗絞殺': ['water', 'wave', ['#d8f4ff', '#4898e0', '#143868']],
      '鶴唳長空': ['sound', 'song', ['#fff8f0', '#ffd0d8', '#985070']], '玉兔搗藥': ['slam', '', ['#fff8e8', '#f0d8a0', '#786040']], '月杵搗擊': ['slam', '', ['#fff8e0', '#e8d088', '#685830']],
      '星光爪': ['claw', '', ['#ffffff', '#a8d0ff', '#3858a8']], '妖爪突襲': ['claw', '', ['#ffe0ff', '#d070ff', '#582088']], '屍爪撕扯': ['claw', '', ['#d8ffc8', '#70d060', '#284828']],
      '撲影撕咬': ['bite', '', ['#e8d8ff', '#9060d8', '#301858']], '吞舟一咬': ['bite', '', ['#d8f4ff', '#4898d8', '#143860']], '深淵巨口': ['bite', '', ['#d8f0ff', '#4088c8', '#102850']], '巨螯夾擊': ['bite', '', ['#ffe0d0', '#e86848', '#702018']],
    };
    if (M[name]) return M[name];
    if (/雷|電/.test(name)) return ['thunder', '', ['#ffffff', '#ffec68', '#4060e8']];
    if (/冰|霜|雪|寒/.test(name)) return ['frost', 'snow', ['#ffffff', '#a8ecff', '#2868b8']];
    if (/火|焰|焚|燃|熾|燈/.test(name)) return ['flame', 'burst', ['#fff0a0', '#ff7020', '#981808']];
    if (/毒|霧|孢|屍|瘴/.test(name)) return ['poison', 'mist', ['#e0ffb8', '#80d850', '#285820']];
    if (/網|鎖|纏|藤/.test(name)) return ['web', 'silk', ['#ffffff', '#c8e0f0', '#486888']];
    if (/鼓|鐘|歌|號|鳴|音|嚎/.test(name)) return ['sound', 'bell', ['#fff4c8', '#ffd060', '#785020']];
    if (/隕|星|月/.test(name)) return ['meteor', 'star', ['#ffffff', '#b0c8ff', '#384898']];
    if (/水|浪|潮|瀑|河|淵/.test(name)) return ['water', 'wave', ['#e8fcff', '#58b8ff', '#184888']];
    if (/劍|刃|飛|羽|瓣|鏡/.test(name)) return ['flurry', 'blade', ['#ffffff', '#b8e0ff', '#3860a0']];
    if (/槍|戟|刺|棘/.test(name)) return ['spear', '', ['#fff0c0', '#e87848', '#702018']];
    if (/石|岩|崩|砸|錘|拳|蹄/.test(name)) return ['rock', 'stone', ['#f0e8d8', '#b8a080', '#4a3828']];
    return null;
  },
};

// ============================================================
//  狀態與共用小工具
// ============================================================
const Mfx39 = {
  wind: new Map(),       // 前搖：出手的人 → { t0, d, kind, st, b }（以真實時間計，跟節奏的空檔對齊）
  strk: new Map(),       // 出手那一下身體拉長
  alive: new Map(),      // 小兵上一格還在不在（看有沒有新召喚出來的）
  bat: null, cur: null, cap: null, raw: false, n: 0, brewDrop: 0,
  silC: typeof WeakMap !== 'undefined' ? new WeakMap() : null,
  now() { return typeof performance !== 'undefined' ? performance.now() : Date.now(); },
  spd() { return typeof G !== 'undefined' && G && G.exSpeed === 2 ? 2 : 1; },
  live(r = Explore.run) { return !!(r && !Explore.headless && typeof document !== 'undefined' && !r.fast); },
  hex(c) { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; },
  lum(c) { const v = Mfx39.hex(c); return v ? (0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]) / 255 : 0; },
  dim(c, k) { const v = Mfx39.hex(c); return v ? '#' + v.map(x => Math.max(0, Math.min(255, Math.round(x * k))).toString(16).padStart(2, '0')).join('') : c; },
  seed() { Mfx39.n = (Mfx39.n + 1) % 997; return Mfx39.n * 7.31; },
  // 招式：怪物資料可以用 atk39 指定；沒有就看造型，再沒有看屬性
  style(x) {
    const d = (x && ENEMIES[x.id]) || {};
    if (d.look) return 'slash';
    if (d.atk39 && MFX39.life[d.atk39]) return d.atk39;
    const f = typeof MonArt !== 'undefined' && MonArt.formOf ? MonArt.formOf(x.id) : d.spr;
    if (MFX39.form[f]) return MFX39.form[f];
    const tg = d.tags || x.tags || [];
    for (const t of MFX39.tagOrder) if (tg.includes(t)) return MFX39.tag[t];
    return 'claw';
  },
  // 特效顏色 [亮, 主, 暗]
  cols(x, st) {
    const d = (x && ENEMIES[x.id]) || {}, tg = d.tags || (x && x.tags) || [];
    if (d.look) return ['#ffffff', '#c8dcf0', '#5a6678'];
    if (x && x.id === 'frostfox') return ['#ffffff', '#a8ecff', '#2868b8'];
    if (x && x.id === 'xiadragon') return ['#fff4fc', '#ff98c8', '#3878c8'];
    if (x && x.id === 'luanbird') return ['#fff8d0', '#ffb030', '#d02810'];
    if (st === 'thunder' || (x && x.id === 'bellsoul')) return ['#ffffff', '#ffec68', '#5070ff'];
    if (x && x.id === 'shisuilong') return ['#ffe0a0', '#ff5030', '#481030'];
    const e = d.pal && d.pal.e, ok = e && Mfx39.lum(e) > 0.45 ? e : null;
    if (tg.includes('fire')) return ['#fff0a0', '#ff8a20', '#c02810'];
    if (st === 'sting') return ['#f0d0ff', '#b060e0', '#502070'];
    if (tg.includes('undead')) return ['#e8ffc0', ok || '#90e060', '#4a2c5a'];
    if (tg.includes('plant')) return ['#e8ffb0', '#70c840', '#2a6020'];
    if (tg.includes('spirit') || tg.includes('ghost') || tg.includes('sprite')) { const c = ok || '#90e0ff'; return ['#ffffff', c, Mfx39.dim(c, 0.45)]; }
    if (tg.includes('stone') || tg.includes('machine')) return ['#f4ecdc', '#b8a890', '#5a4a3a'];
    return ['#ffffff', '#ffd0b8', '#c83030'];
  },
  mc(b) { const m = b && MFX39.mech[b.mech]; return m ? m[0] : Mfx39.cols(b)[1]; },
  aoeKind(b) {
    const m = MFX39.mech[b.mech]; if (m) return m[1];
    const tg = (ENEMIES[b.id] && ENEMIES[b.id].tags) || b.tags || [];
    return tg.includes('fire') ? 'fire' : (tg.includes('stone') || tg.includes('machine')) ? 'stone' : tg.includes('undead') ? 'miasma' : (tg.includes('spirit') || tg.includes('ghost') || tg.includes('sprite')) ? 'spirit' : 'shock';
  },
  // 位置：中心、高度、嘴（朝左）、頭頂、腳底
  pos(x) {
    const r = Explore.run, b = r && (r.battle || Explore.lastFoes), d = ENEMIES[x.id] || {};
    const L57 = x === b && d.boss && !d.look && typeof BOSS57 !== 'undefined' ? BOSS57.get(x.id) : null;   // v57：頭目各自的大小
    const p = Explore.foePos(x), fly = ['bat', 'wisp', 'ghost', 'bird'].includes(d.spr) && !(L57 && L57.ground);
    const h = p.h, y = p.y - (fly ? 10 : 0);
    const o = { x: p.x, y, h, S: Math.max(0.6, Math.min(1.8, h / 48)), fx: p.x - h * 0.34, fy: y - h * 0.08, top: y - h / 2, feet: x === b ? 166 : Explore.addFoot ? Explore.addFoot(b && b.boss) : 162 };
    if (L57 && L57.mouth) { o.fx = L57.mouth[0]; o.fy = L57.mouth[1]; }
    if (L57) o.top = L57.top;
    return o;
  },
  charmed(b) { return Object.keys(b.charm || {}).filter(k => b.charm[k]); },
  push(e) {
    if (!Explore.sfx) return;
    Explore.sfx.push(e);
    if (Explore.sfx.length > 24) Explore.sfx.shift();
  },
  pop(e, t, n) { FX.once(e, 'pop', () => { if (!e.miss) Explore.burst(t.x, t.y, Math.max(3, Math.round(n * e.S)), [e.C[0], '#ffffff', e.C[1]], 45 * e.S, 0.35); }); },
  // 只剩外框的同色剪影（發紅、閃白、分身用）
  sil(img, col) {
    if (!Mfx39.silC || !img || !img.width || typeof document === 'undefined') return null;
    let m = Mfx39.silC.get(img); if (!m) { m = {}; Mfx39.silC.set(img, m); }
    if (m[col]) return m[col];
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    return (m[col] = c);
  },

  // ---------- 前搖：上一個人出手後的空檔裡，看下一個要出手的是不是妖物 ----------
  predict(ms) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !b.order || r.over) return;
    let i = b.oi + 1;
    while (i < b.order.length && b.order[i].x && b.order[i].x !== b && !(b.order[i].x.hp > 0 && !b.order[i].x.fled)) i++;
    const u = b.order[i]; if (!u || u.id || !u.x) return;
    const x = u.x; if (x.stun) return;
    let kind = 'atk';
    if (x === b) { if (b.charging) kind = 'heavy'; else if (b.boss && b.round % 3 === 0) kind = 'charge'; }
    const W = Math.min(kind === 'atk' ? 230 : 320, Math.round(ms * 0.6));
    if (W < 60) return;
    Mfx39.wind.set(x, { t0: Mfx39.now() + ms - W, d: W, kind, st: Mfx39.style(x), b });
  },
  // 身體的位移、伸縮、染色
  tf(x, now) {
    const r = Explore.run, b = r && r.battle;
    let ox = 0, oy = 0, sx = 1, sy = 1, tint = null, ta = 0, on = false;
    const w = Mfx39.wind.get(x);
    if (w) {
      if (w.b !== b || now > w.t0 + w.d + 150) Mfx39.wind.delete(x);
      else if (now >= w.t0) {
        const k = Math.min(1, (now - w.t0) / w.d), e = 1 - (1 - k) * (1 - k), big = w.kind !== 'atk', S = Mfx39.pos(x).S;
        ox += Math.round(e * (big ? 6 : 4) * S);
        if (MFX39.lift[w.st]) oy -= Math.round(e * 3 * S);
        sx *= 1 - 0.07 * e; sy *= 1 + (w.kind === 'charge' ? 0.1 : 0.06) * e;
        if (w.kind === 'heavy') { tint = '#ff3020'; ta = 0.15 + 0.3 * e; ox += Math.round(Math.sin(now * 0.09)); }
        on = true;
      }
    }
    const s = Mfx39.strk.get(x);
    if (s) {
      const k = (now - s.t0) / s.d;
      if (k >= 1) Mfx39.strk.delete(x);
      else { const q = Math.sin(Math.max(0, k) * Math.PI); sx *= 1 + 0.1 * q; sy *= 1 - 0.07 * q; if (s.heavy) { tint = '#ffffff'; ta = Math.max(ta, 0.45 * (1 - k)); } on = true; }
    }
    if (b && x === b && b.charging) {
      const t = Explore.t || 0, pl = 0.5 + 0.5 * Math.sin(t * 9);
      ox += Math.round(Math.sin(t * 53)); sy *= 1 + 0.025 * pl;
      if (!tint) { tint = '#ff2a10'; ta = 0.14 + 0.12 * pl; }
      on = true;
    }
    // 頭目：站在地上的不騰空；泡在水裡、插在地上的（BOSS57.ROOT）底部不動，只有上半身傾過去
    const boss = on && b && x === b && b.boss && typeof BOSS57 !== 'undefined';
    if (boss && !BOSS57.AIR[b.id]) oy = 0;
    return on ? { ox, oy, sx, sy, tint, ta, root: !!(boss && BOSS57.ROOT[b.id]) } : null;
  },

  // ---------- 出手：打在隊伍身上 ----------
  strike(x, id, heavy, miss, i) {
    const r = Explore.run, b = r && r.battle;
    if (!b || !Explore.sfx || !r.party.includes(id)) return;
    Mfx39.wind.delete(x);
    const big = !!(heavy && x === b), boss = !!(x === b && b.boss);
    const isElite = !boss && !!(x.el86 || x.elite || (typeof Elite100 !== 'undefined' && Elite100.owns && Elite100.owns(x)));
    Mfx39.strk.set(x, { t0: Mfx39.now() + (i || 0) * 140 / Mfx39.spd(), d: 190 / Mfx39.spd(), heavy: big || isElite });
    const P = Mfx39.pos(x), m = Explore.memPos(id);
    // 頭目使出具名招式（或正在播放 bossult148 / kill74 專屬大招）時，一律只走新版專屬像素特效，
    // 群體招第 2、3 名隊員與連段後續命中也直接略過，絕不再混入舊的 m39 激光／普攻動畫！
    const sk = x.sk42 || (x === b && b.sk42) || null;
    if (boss && typeof PXFX148 !== 'undefined') {
      if (sk && sk._px148) return;
      // 召喚特效（spec 'summon'，頭目同一回合叫完小兵還會出手）不算：不然叫完那一下的出手動畫會被略過
      if (Explore.sfx.some(fx => fx && ((fx.k === 'bossult148' && !(fx.spec && fx.spec[0] === 'summon')) || fx.k === 'kill74') && (fx.t || 0) < 0.45)) {
        if (sk) sk._px148 = true;
        return;
      }
      if (sk && sk.name && PXFX148.fireSkill && PXFX148.fireSkill(b, sk, m)) {
        sk._px148 = true;
        if (big) Explore.shake = Math.max(Explore.shake || 0, 0.55);
        return;
      }
    }
    // 普怪與異種：依技能名稱選擇對應特效與配色！
    let st = Mfx39.style(x), sub = '', C = Mfx39.cols(x, st);
    const sp = !boss && sk && sk.name ? MFX39.skillSpec(sk.name) : null;
    if (sp) { st = sp[0]; sub = sp[1] || ''; if (sp[2]) C = sp[2]; }
    const S = Math.min(2.2, P.S * (big ? 1.4 : isElite ? 1.36 : sk ? 1.16 : 1));
    const tp = miss ? { x: Math.max(20, m.x - 12), y: m.y - 5 } : { x: m.x, y: m.y - 2 };
    const from = st === 'sting' ? { x: P.x - P.h * 0.12, y: Math.max(18, P.top + 3) } : st === 'sword' ? { x: P.x - P.h * 0.1, y: Math.max(20, P.top - 2) } : { x: P.fx, y: P.fy };
    const isFirst = !sk || !sk._e100fx;
    if (sk && isFirst) sk._e100fx = true;
    const wet = st === 'wave' && /^(turtle57|whale57|snake57|carp|whale)$/.test(typeof MonArt !== 'undefined' && MonArt.formOf ? MonArt.formOf(x.id) : '');   // 水裡的妖物，普通攻擊是真的浪；鐘和鼓是聲波
    Mfx39.push({ k: 'm39', ty: 'hit', st, sub, wet, t: 0, d: (i || 0) * (isElite ? 0.1 : 0.14), life: (MFX39.life[st] || 0.52) * (big ? 1.55 : isElite ? 1.28 : 1.12), from, to: [tp], tp,
      party: r.party.map(p => Explore.memPos(p)), S, C, heavy: big, boss, elite: isElite, ekind: (isElite && sk && sk.kind100) || '', eFirst: isFirst, P, miss: !!miss, seed: Mfx39.seed(), fired: {} });
    if (big) Explore.shake = Math.max(Explore.shake || 0, boss ? 0.6 : 0.45);
    else if (isElite && isFirst) Explore.shake = Math.max(Explore.shake || 0, 0.28);
  },
  // ---------- 頭目特性、召喚、定身……（at：在誰身上；to：落在哪個隊員身上） ----------
  mechFx(b, kind, o = {}) {
    const r = Explore.run;
    if (!Mfx39.live(r) || !Explore.sfx || !b) return;
    const x = o.at || b, P = Mfx39.pos(x);
    Mfx39.push({ k: 'm39', ty: 'mech', kind, sub: o.sub, t: 0, d: o.d || 0, life: MFX39.mlife[kind] || 0.8, from: { x: P.x, y: P.y }, to: [], P,
      party: r.party.map(p => Explore.memPos(p)), mem: o.to != null && r.party.includes(o.to) ? Explore.memPos(o.to) : null,
      c: o.c || Mfx39.mc(b), id: x.id, seed: Mfx39.seed(), fired: {} });
    if (kind === 'aoe') Explore.shake = Math.max(Explore.shake || 0, 0.4);
  },
  snap(r, b) {
    return { hp: b.hp, pool: r.pool, broken: !!b.broken, tide: b.mech === 'tide' && Explore.tideHigh ? Explore.tideHigh(b) : null,
      clones: b.clones == null ? 3 : b.clones, gears: b.gears == null ? 4 : b.gears, focus: !!b.focus, rage: b.rage || 0, charm: Mfx39.charmed(b) };
  },
  // 回合結束：看頭目身上實際起了什麼變化
  diff(r, b, s0, logs) {
    if (!r || r.battle !== b) return;
    const L = [];
    if (r.pool < s0.pool - Mfx39.brewDrop) L.push(['aoe', { sub: Mfx39.aoeKind(b) }]);   // 中毒發作扣的不算
    if (b.hp > s0.hp) L.push(['absorb']);
    if (s0.broken && !b.broken) L.push(['reshell']);
    if (s0.tide != null && Explore.tideHigh(b) !== s0.tide) L.push([Explore.tideHigh(b) ? 'tideHi' : 'tideLo']);
    if ((b.clones == null ? 3 : b.clones) > s0.clones) L.push(['clones']);
    if ((b.gears == null ? 4 : b.gears) > s0.gears) L.push(['gear']);
    if (!s0.focus && b.focus) L.push(['focus']);
    if ((b.rage || 0) > s0.rage && (b.rage || 0) % 3 === 0) L.push(['rage']);
    Mfx39.charmed(b).filter(k => !s0.charm.includes(k)).forEach(k => L.push(['charm', { to: k }]));
    if (!L.length && logs.some(l => l[1] === 'boss')) L.push(['pulse']);
    if (!L.length && b.boss && logs.some(l => l[1] === 'good')) L.push(['fizzle']);
    L.forEach(([k, o], j) => Mfx39.mechFx(b, k, Object.assign({ d: j * 0.22 }, o || {})));
  },
  // 新召喚出來（或站起來）的小兵
  track(b) {
    if (Mfx39.bat !== b) {
      Mfx39.bat = b; Mfx39.wind.clear(); Mfx39.strk.clear(); Mfx39.alive = new Map();
      for (const a of b.adds || []) Mfx39.alive.set(a, a.hp > 0 && !a.fled);
      return;
    }
    for (const a of b.adds || []) {
      const al = a.hp > 0 && !a.fled, pv = Mfx39.alive.get(a);
      if (al && pv !== true) Mfx39.mechFx(b, 'summon', { at: a });
      Mfx39.alive.set(a, al);
    }
  },
  // 畫身體時：哪一張圖是哪一隻（看大小和位置）
  which(b, id, dx, dw) {
    const d = ENEMIES[id]; if (!d || d.look) return null;
    const cx = dx + dw / 2 - Math.round((Explore.anim.enemyIn || 0) * 80);
    let best = null, bd = 40;
    const L57 = d.boss && typeof BOSS57 !== 'undefined' ? BOSS57.get(id) : null;   // v57：頭目的大小、位置各不相同
    if (b.id === id && dw === (L57 ? L57.w : d.boss ? 80 : Explore.foeW(id, b.elite))) { const k = Math.abs(cx - (L57 ? L57.x : 240)); if (k < bd) { bd = k; best = b; } }
    if (dw === Explore.addW(id, b.boss)) for (const a of b.adds || []) if (a.id === id && a.hp > 0) { const k = Math.abs(cx - Explore.addX(a)); if (k < bd) { bd = k; best = a; } }
    return best;
  },
  paint(g, di0, args, tf) {
    if (tf.root && tf.ox) {
      const foot = args[6] + args[8]; g.save();
      try { BOSS57.lean(g, tf.ox, foot, args[8]); return Mfx39.paint(g, di0, args, Object.assign({}, tf, { ox: 0 })); } finally { g.restore(); }
    }
    const a = Array.prototype.slice.call(args);
    const dx = a[5], dy = a[6], dw = a[7], dh = a[8];
    const nw = Math.max(1, Math.round(dw * tf.sx)), nh = Math.max(1, Math.round(dh * tf.sy));
    const nx = Math.round(dx + dw / 2 - nw / 2 + tf.ox), ny = Math.round(dy + dh - nh + tf.oy);
    a[5] = nx; a[6] = ny; a[7] = nw; a[8] = nh;
    const out = di0.apply(g, a);
    if (tf.tint && tf.ta > 0 && g.globalCompositeOperation === 'source-over') {
      const s = Mfx39.sil(a[0], tf.tint);
      if (s) { const ga = g.globalAlpha; g.globalAlpha = ga * Math.min(1, tf.ta); di0.call(g, s, 0, 0, s.width, s.height, nx, ny, nw, nh); g.globalAlpha = ga; }
    }
    return out;
  },

  // ---------- 前搖時的預兆、蓄力中的氣（座標收在 320×180 畫面內不剪裁） ----------
  tele(g, x, w, k, tf) {
    if (w.kind === 'charge') return;
    const P = Mfx39.pos(x), st = w.st, C = Mfx39.cols(x, st), big = w.kind === 'heavy', S = Math.min(2.0, P.S * (big ? 1.3 : 1));
    const ox = tf ? tf.ox : 0, oy = tf ? tf.oy : 0;
    const fx = Math.max(12, Math.min(308, P.fx + ox)), fy = Math.max(18, Math.min(168, P.fy + oy));
    if (big) FX.glow(g, P.x + ox, P.y, Math.min(54, P.h * 0.5), '#ff2a10', 0.38 * k);
    if (MFX39.ranged[st]) {
      const rr = (1 + 3 * k) * S, q = Math.max(1, Math.round(rr * 0.7));
      FX.glow(g, fx, fy, rr * 2.5, C[1], 0.65 * k);
      g.globalAlpha = k; g.fillStyle = '#ffffff'; g.fillRect(Math.round(fx - q / 2), Math.round(fy - q / 2), q, q);
      for (let j = 0; j < 5; j++) { const an = j * 1.2566 + k * 3, R = (1 - k) * 13 * S + 2; g.globalAlpha = k * 0.85; g.fillStyle = C[1]; g.fillRect(Math.round(fx + Math.cos(an) * R), Math.round(fy + Math.sin(an) * R), 1, 1); }
      if (st === 'spell' || st === 'beam') FX.ring(g, Math.min(286, P.x + ox), Math.min(168, P.feet + 1), Math.min(44, P.h * 0.42) * (0.6 + 0.4 * k), 1.2, C[1], 0.65 * k, 0.28);
    } else if (st === 'slam' || st === 'tail' || st === 'rush') {
      for (let j = 0; j < 6; j++) { const q = (k * 1.6 + j * 0.17) % 1; g.globalAlpha = (1 - q) * k; g.fillStyle = j % 2 ? '#d8ccb8' : C[1]; g.fillRect(Math.max(6, Math.min(312, Math.round(P.x + ox - P.h * 0.35 + j * P.h * 0.14))), Math.round(Math.min(172, P.feet) - q * 8 * S), 2, 2); }
      FX.star(g, st === 'rush' ? fx + 2 : Math.max(14, P.x + ox - P.h * 0.24), Math.max(18, st === 'rush' ? fy - 2 : P.top + P.h * 0.3 + oy), (1.5 + 3 * k) * S, '#ffffff', k, 4);
    } else if (st === 'sting') FX.star(g, Math.max(14, P.x - P.h * 0.12 + ox), Math.max(18, P.top + 3 + oy), (1.5 + 2.5 * k) * S, C[0], k, 4);
    else if (st === 'sword') {
      const baseY = Math.max(24, P.top - 2);
      for (let j = 0; j < 3; j++) { const x0 = Math.max(18, Math.min(308, P.x + ox + (j - 1) * 8 * S)), y0 = Math.max(16, baseY - j * 3 * S - k * 2); FX.line(g, x0, y0, x0 - 4 * S, y0 + 5 * S, 1.4, '#ffffff', k); FX.line(g, x0 + 1.5 * S, y0 - 2 * S, x0, y0, 1, C[1], k); }
    }
    else if (st === 'vine') FX.glow(g, P.x + ox, Math.min(168, P.feet), Math.min(36, P.h * 0.38), C[1], 0.45 * k);
    else FX.star(g, fx + 2, Math.max(18, P.top + P.h * 0.2 + oy), (1.5 + 3 * k) * S, '#ffffff', k, 4);
  },
  chargeAura(g, b) {
    const P = Mfx39.pos(b), t = Explore.t || 0, c = '#ff3a20';
    const maxR = Math.min(P.h * 0.72, P.y - 16, 174 - P.y, 312 - P.x + 28, 62);
    FX.glow(g, P.x, Math.min(166, P.feet - 3), Math.min(48, P.h * 0.46), c, 0.26 + 0.09 * Math.sin(t * 8));
    for (let j = 0; j < 16; j++) {
      const u = t * 0.9 + j / 16, ph = u - Math.floor(u), an = j * 2.39996 + Math.floor(u) * 1.7, R = Math.max(8, maxR) * (1.0 - 0.82 * ph);
      const px = Math.round(P.x + Math.cos(an) * R), py = Math.round(P.y + Math.sin(an) * R * 0.78);
      if (px < 4 || px > 316 || py < 12 || py > 176) continue;
      g.globalAlpha = Math.sin(ph * Math.PI) * 0.9; g.fillStyle = j % 4 ? '#ff7050' : '#ffffff';
      g.fillRect(px, py, 2, 2);
    }
    const ph = (t * 1.3) % 1;
    FX.ring(g, P.x, P.y, Math.max(8, maxR * 0.85) * (1 - ph) + 3, 1.5, c, 0.58 * ph, 0.82);
  },
  layer(g) {
    const r = Explore.run, b = r && r.battle;
    if (!b) return;
    const now = Mfx39.now();
    g.save();
    try {
      for (const [x, w] of Mfx39.wind) {
        if (w.b !== b || now < w.t0 || (x !== b && !(x.hp > 0))) continue;
        Mfx39.tele(g, x, w, Math.min(1, (now - w.t0) / w.d), Mfx39.tf(x, now));
      }
      if (b.charging) Mfx39.chargeAura(g, b);
    } finally { g.restore(); }
  },
  // 特效佇列的畫法（VFX.m39）
  fx(g, e, p) {
    if (e.ty === 'mech') { const f = MK39[e.kind]; return (f && f(g, e, p)) || {}; }
    const f = MD39[e.st] || MD39.claw;
    const T = e.heavy && MFX39.wide[e.st] ? (e.subs || (e.subs = e.party.map(m => Object.assign({}, e, { tp: { x: m.x, y: m.y - 2 }, to: [m], fired: {}, subs: null })))) : [e];
    for (const s of T) { g.save(); try { f(g, s, p); } finally { g.restore(); } }
    if (e.heavy) return Mfx39.heavyX(g, e, p);
    if (e.elite) return MD39._eliteX(g, e, p);
    return {};
  },
  // 頭目重擊：出手處爆光、地面反光震波、全畫面閃白（嚴格收在畫面內絕不切底／切左）
  heavyX(g, e, p) {
    const t = e.tp, S = Math.min(2.0, e.S), C = e.C, q = FX.seg(p, 0.05, 0.72), a = 1 - q, o = FX.seg(p, 0, 0.4);
    if (o < 1) FX.glow(g, Math.max(12, Math.min(308, e.from.x)), Math.max(18, Math.min(168, e.from.y)), Math.min(26, 9 * S) * (1 - o * 0.5), C[1], 0.65 * (1 - o));
    const rxMax = Math.min(t.x - 4, 316 - t.x, 54 * S), rx = 8 + q * Math.max(18, rxMax - 8);
    const sy = Math.min(0.24, 12 / Math.max(1, rx));
    FX.glow(g, t.x, 165, Math.min(28, 12 + q * 16), C[1], 0.34 * a);
    FX.ring(g, t.x, 165, rx, 2.8 * a + 0.5, C[1], a, sy);
    FX.ring(g, t.x, t.y, 6 + q * Math.min(34, 18 * S), 2 * a + 0.5, '#ffffff', a * 0.82);
    FX.once(e, 'hv', () => {
      if (!e.miss) Explore.burst(t.x, t.y, 22, ['#ffffff', C[0], C[1], C[2]], 85, 0.6);
      Explore.burst(t.x, 164, 10, ['#d8ccb8', C[2]], 48, 0.6, 80, 2);
    });
    return { flash: p < 0.08 ? 0.32 * (1 - p / 0.08) : 0, dark: p < 0.3 ? 0.18 * (1 - p / 0.3) : 0 };
  },
};

// ============================================================
//  普攻招式的畫法（e.tp 打中的位置、e.from 出手處、e.S 大小、e.C 顏色）
// ============================================================
const MD39 = {
  // 異種出手的高威壓強化層：妖氣爆發環、地面雙層震波、微閃白暗幕，以及異種專屬附加效果演出（吸血／守勢／回復／狂暴／召喚／毒弱封）
  _eliteX(g, e, p) {
    const t = e.tp, f = e.from, P = e.P || { x: f.x + 12, y: f.y + 4, h: 48 }, C = e.C, S = Math.min(1.8, e.S || 1.2);
    const q = FX.seg(p, 0.08, 0.78), a = 1 - q;
    g.save();
    try {
      g.globalCompositeOperation = 'lighter';
      if (e.eFirst && p < 0.55) {
        const u = FX.seg(p, 0, 0.55), ua = 1 - u;
        FX.ring(g, P.x, P.y, 6 + u * 34 * S, 2.2 * ua + 0.5, '#d080ff', 0.85 * ua);
        FX.ring(g, P.x, P.y, 4 + u * 24 * S, 1.4 * ua + 0.4, C[1], 0.9 * ua);
        for (let k = 0; k < 8; k++) {
          const an = k * Math.PI / 4 + u * 1.4, r0 = 6 + u * 12, r1 = r0 + 10 * ua;
          FX.line(g, P.x + Math.cos(an) * r0, P.y + Math.sin(an) * r0, P.x + Math.cos(an) * r1, P.y + Math.sin(an) * r1, 1.5, k % 2 ? '#ffd080' : '#d080ff', 0.85 * ua);
        }
      }
      if (q > 0 && a > 0) {
        FX.ring(g, t.x, 165, 6 + q * 32 * S, 2.2 * a + 0.4, C[1], 0.85 * a, 0.24);
        FX.ring(g, t.x, 165, 4 + q * 20 * S, 1.2, '#ffffff', 0.75 * a, 0.24);
        if (q < 0.26) FX.star(g, t.x, t.y, 12 * (1 - q / 0.26) + 3, '#ffffff', 1 - q / 0.26, 4);
      }
      FX.once(e, 'elPop', () => { if (!e.miss) Explore.burst(t.x, t.y, 14, ['#ffffff', '#ffd880', C[1], '#b868ff'], 72, 0.52); });
      const ek = e.ekind;
      if (ek === 'drain' && !e.miss) {
        for (let k = 0; k < 5; k++) {
          const u = FX.seg(p, 0.22 + k * 0.08, 0.72 + k * 0.05); if (u <= 0 || u >= 1) continue;
          const x = FX.lerp(t.x, P.x, u), y = FX.lerp(t.y, P.y, u) - Math.sin(u * Math.PI) * (14 + k * 3);
          FX.disc(g, x, y, 3.2, 3.2, '#d068ff', 0.85); FX.disc(g, x, y, 1.6, 1.6, '#ffffff', 1);
        }
      } else if (ek === 'shell' && e.eFirst) {
        const u = FX.seg(p, 0.15, 0.92), sa = Math.sin(u * Math.PI), R = (P.h || 48) * 0.55;
        for (let i = 0; i < 6; i++) {
          const a0 = i * Math.PI / 3 - Math.PI / 6, a1 = a0 + Math.PI / 3;
          FX.line(g, P.x + Math.cos(a0) * R, P.y + Math.sin(a0) * R, P.x + Math.cos(a1) * R, P.y + Math.sin(a1) * R, 2.2, '#a8ecff', 0.9 * sa);
        }
        FX.ring(g, P.x, P.y, R * 0.86, 1.2, '#ffffff', 0.75 * sa);
      } else if (ek === 'mend' && e.eFirst) {
        const u = FX.seg(p, 0.2, 0.95), sa = Math.sin(u * Math.PI);
        FX.ring(g, P.x, 165, 10 + u * 26, 2, '#70ff98', 0.85 * sa, 0.25);
        for (let k = 0; k < 8; k++) {
          const x = P.x + (k - 3.5) * 7, y = 162 - u * 48 - (k % 3) * 8;
          g.globalAlpha = sa; g.fillStyle = k % 2 ? '#80ff98' : '#fff4a8'; g.fillRect(Math.round(x), Math.round(y), 2, 3);
        }
      } else if (ek === 'rage' && e.eFirst) {
        const u = FX.seg(p, 0.15, 0.92), sa = Math.sin(u * Math.PI);
        for (let k = 0; k < 8; k++) {
          const x = P.x + (k - 3.5) * 6, y = 164 - u * 54;
          FX.line(g, x, y, x, y + 12, 2.2, k % 2 ? '#ff5028' : '#ffd860', 0.85 * sa);
        }
      } else if (ek === 'call' && e.eFirst) {
        const u = FX.seg(p, 0.1, 0.9), sa = 1 - u;
        FX.ring(g, P.x, 165, 12 + u * 52, 2.5 * sa + 0.5, '#ffd060', sa, 0.22);
        FX.ring(g, P.x, 165, 6 + u * 36, 1.5 * sa + 0.4, '#d080ff', sa, 0.22);
      } else if (ek === 'seal' && !e.miss) {
        const u = FX.seg(p, 0.25, 0.95), sa = Math.sin(u * Math.PI);
        FX.ring(g, t.x, t.y, 12, 1.8, '#d070ff', 0.9 * sa);
        FX.line(g, t.x - 9, t.y - 9, t.x + 9, t.y + 9, 1.8, '#ffe080', sa);
        FX.line(g, t.x + 9, t.y - 9, t.x - 9, t.y + 9, 1.8, '#ffe080', sa);
      } else if (ek === 'weak' && !e.miss) {
        const u = FX.seg(p, 0.25, 0.95), sa = 1 - u;
        for (let k = -1; k <= 1; k++) FX.line(g, t.x + k * 6, t.y - 8 + u * 16, t.x + k * 6, t.y - 2 + u * 16, 2, '#ff6050', sa);
      }
    } finally { g.restore(); }
    return e.eFirst ? { flash: p < 0.09 ? 0.22 * (1 - p / 0.09) : 0, dark: p < 0.35 ? 0.14 * (1 - p / 0.35) : 0 } : {};
  },
  claw(g, e, p) {
    const t = e.tp, S = Math.min(1.9, e.S), C = e.C, L = Math.min(20, 11 * S);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const q = FX.seg(p, k * 0.05, k * 0.05 + 0.28), a = 1 - FX.seg(p, 0.35, 0.95);
      if (q <= 0 || a <= 0) continue;
      const ox = (k - 1) * 4.2 * S, x1 = t.x + ox + L * 0.55, y1 = Math.max(14, t.y - L), x2 = t.x + ox - L * 0.55, y2 = Math.min(174, t.y + L * 0.85);
      const xe = FX.lerp(x1, x2, q), ye = FX.lerp(y1, y2, q);
      FX.line(g, x1, y1, xe, ye, 3.0 * S * a + 0.8, C[1], 0.55 * a);
      FX.line(g, x1, y1, xe, ye, 1.2 * S * a + 0.4, '#ffffff', a);
    }
    if (p > 0.12 && p < 0.45) FX.glow(g, t.x, t.y, 12 * S * (1 - p), C[1], 0.38);
    g.restore();
    if (p > 0.12) Mfx39.pop(e, t, 6);
  },
  bite(g, e, p) {
    const t = e.tp, S = Math.min(1.8, e.S), C = e.C, w = Math.min(16, 9 * S), close = FX.seg(p, 0, 0.26), a = 1 - FX.seg(p, 0.5, 1);
    if (a <= 0) return;
    const maxGap = Math.min(11 * S, 174 - t.y - 3.5 * S);
    const gap = (1 - close * close) * Math.max(5, maxGap) + 1.5 * S;
    g.globalAlpha = a * 0.72; g.fillStyle = C[2];
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(t.x, Math.min(176, t.y + s * (gap + 2.2 * S)), w + 1.4 * S, 2.4 * S, 0, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = a; g.fillStyle = '#ffffff';
    for (const s of [-1, 1]) for (let j = 0; j < 4; j++) {
      const x0 = t.x - w + j * (w / 2), y0 = Math.min(174, t.y + s * gap);
      g.beginPath(); g.moveTo(x0, y0 + s * 1.4 * S); g.lineTo(x0 + w / 2, y0 + s * 1.4 * S); g.lineTo(x0 + w / 4, y0 - s * 2.8 * S); g.closePath(); g.fill();
    }
    if (close >= 1) { FX.glow(g, t.x, t.y, 10 * S * a, C[1], 0.4 * a); Mfx39.pop(e, t, 7); }
  },
  slam(g, e, p) {
    const t = e.tp, S = Math.min(1.9, e.S), C = e.C, fy = 165, q = FX.seg(p, 0, 0.62), a = 1 - q;
    const rx = Math.min(t.x - 4, 4 + q * 22 * S), sy = Math.min(0.28, 12 / Math.max(1, rx));
    FX.glow(g, t.x, fy, Math.min(26, 8 + q * 14 * S), C[1], 0.32 * a);
    FX.ring(g, t.x, fy, rx, 2.5 * a + 0.5, C[1], a, sy);
    FX.ring(g, t.x, fy, rx * 0.6, 1.2, '#ffffff', a * 0.85, sy);
    const s = FX.seg(p, 0, 0.14), sa = 1 - FX.seg(p, 0.12, 0.38);
    if (sa > 0) FX.star(g, t.x, t.y, Math.min(16, (5 + 7 * s) * S), '#ffffff', sa, 4);
    FX.once(e, 'dust', () => Explore.burst(t.x, fy - 1, Math.round(8 * S), [C[1], C[2], '#d8ccb8'], 38 * S, 0.5, 70, 2));
    if (p > 0.04) Mfx39.pop(e, t, 4);
  },
  sting(g, e, p) {
    const f = e.from, t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.16), a = 1 - FX.seg(p, 0.22, 0.6);
    const x = FX.lerp(f.x, t.x, q), y = FX.lerp(f.y, t.y, q), q0 = Math.max(0, q - 0.12);
    if (a > 0) {
      FX.line(g, f.x, f.y, x, y, 1.2 * S * a + 0.3, C[1], 0.6 * a);
      FX.line(g, FX.lerp(f.x, t.x, q0), FX.lerp(f.y, t.y, q0), x, y, 1.6 * S, '#ffffff', a);
    }
    if (q < 1) return;
    if (!e.miss) for (let j = 0; j < 4; j++) {
      const d = FX.seg(p, 0.18 + j * 0.07, 0.75 + j * 0.05); if (d <= 0 || d >= 1) continue;
      g.globalAlpha = 1 - d; g.fillStyle = j % 2 ? C[1] : C[2];
      g.fillRect(Math.round(t.x - 6 + j * 4), Math.round(t.y + d * 14), 2, 2 + Math.round(S));
    }
    Mfx39.pop(e, t, 5);
  },
  spit(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.24);
    if (q < 1) {
      for (let j = 3; j >= 0; j--) {
        const o = FX.fly(e, t, Math.max(0, q - j * 0.07)), rr = Math.max(1, Math.round((3 - j * 0.6) * S));
        g.globalAlpha = j ? 0.5 - j * 0.12 : 1; g.fillStyle = j ? C[1] : C[0];
        g.fillRect(Math.round(o.x - rr / 2), Math.round(o.y - rr / 2), rr, rr);
      }
      const o = FX.fly(e, t, q); FX.glow(g, o.x, o.y, 5 * S, C[1], 0.5);
      return;
    }
    const s = FX.seg(p, 0.24, 0.8), a = 1 - s;
    if (a > 0) FX.ring(g, t.x, t.y, 3 + s * 12 * S, 2 * a + 0.4, C[1], a, 0.8);
    FX.once(e, 'spl', () => { if (!e.miss) Explore.burst(t.x, t.y, Math.round(9 * S), [C[0], C[1], C[2]], 50 * S, 0.5, 90, 2); });
  },
  spell(g, e, p) {
    const f = e.from, t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.22);
    if (q < 1) {
      const x = FX.lerp(f.x, t.x, q), y = FX.lerp(f.y, t.y, q), q0 = Math.max(0, q - 0.25), rr = Math.max(2, Math.round(2.4 * S));
      FX.line(g, FX.lerp(f.x, t.x, q0), FX.lerp(f.y, t.y, q0), x, y, 2.2 * S, C[1], 0.45);
      FX.glow(g, x, y, 7 * S, C[1], 0.7);
      g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x - rr / 2), Math.round(y - rr / 2), rr, rr);
      return;
    }
    const s = FX.seg(p, 0.22, 0.85), a = 1 - s;
    if (a <= 0) return;
    FX.glow(g, t.x, t.y, (6 + 8 * a) * S, C[1], 0.6 * a);
    FX.ring(g, t.x, t.y, 3 + s * 15 * S, 1.6 * a + 0.4, C[1], a);
    for (let j = 0; j < 6; j++) {
      const an = j * Math.PI / 3 + e.seed, r0 = 3 + s * 8 * S, r1 = r0 + 5 * S * a;
      FX.line(g, t.x + Math.cos(an) * r0, t.y + Math.sin(an) * r0, t.x + Math.cos(an) * r1, t.y + Math.sin(an) * r1, 1, '#ffffff', a);
    }
    Mfx39.pop(e, t, 6);
  },
  slash(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, R = 12 * S, q = FX.seg(p, 0, 0.22), a = 1 - FX.seg(p, 0.3, 0.85);
    if (a <= 0) return;
    const a0 = -1.0, a1 = FX.lerp(a0, 2.4, q), n = 10;
    for (let i = 0; i < n; i++) {
      const k0 = a0 + (a1 - a0) * (i / n), k1 = a0 + (a1 - a0) * ((i + 1) / n);
      FX.line(g, t.x + Math.cos(k0) * R, t.y + Math.sin(k0) * R, t.x + Math.cos(k1) * R, t.y + Math.sin(k1) * R, 4 * S * a + 1, C[1], 0.55 * a);
      FX.line(g, t.x + Math.cos(k0) * R, t.y + Math.sin(k0) * R, t.x + Math.cos(k1) * R, t.y + Math.sin(k1) * R, 1.4 * S * a + 0.4, '#ffffff', a);
    }
    if (q > 0.6) Mfx39.pop(e, t, 6);
  },
  sweep(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, R = 18 * S, q = FX.seg(p, 0, 0.26), a = 1 - FX.seg(p, 0.32, 0.9);
    if (a <= 0) return;
    const a0 = -0.6, a1 = FX.lerp(a0, 3.6, q), cy = t.y + 3 * S, n = 12;
    for (let i = 0; i < n; i++) {
      const k0 = a0 + (a1 - a0) * (i / n), k1 = a0 + (a1 - a0) * ((i + 1) / n);
      FX.line(g, t.x + Math.cos(k0) * R, cy + Math.sin(k0) * R * 0.42, t.x + Math.cos(k1) * R, cy + Math.sin(k1) * R * 0.42, 5 * S * a + 1, C[1], 0.55 * a);
      FX.line(g, t.x + Math.cos(k0) * R, cy + Math.sin(k0) * R * 0.42, t.x + Math.cos(k1) * R, cy + Math.sin(k1) * R * 0.42, 1.6 * S * a + 0.5, '#ffffff', a);
    }
    if (q > 0.5) Mfx39.pop(e, t, 7);
  },
  peck(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, sx = t.x + 16 * S, sy = t.y - 24 * S, q = FX.seg(p, 0, 0.18), a = 1 - FX.seg(p, 0.2, 0.6);
    const x = FX.lerp(sx, t.x, q), y = FX.lerp(sy, t.y, q), q0 = Math.max(0, q - 0.3);
    if (a > 0) {
      FX.line(g, sx, sy, x, y, 2.2 * S * a + 0.4, C[1], 0.5 * a);
      FX.line(g, FX.lerp(sx, t.x, q0), FX.lerp(sy, t.y, q0), x, y, S + 0.4, '#ffffff', a);
    }
    if (q < 1) return;
    const s = FX.seg(p, 0.18, 0.4); if (s < 1) FX.star(g, t.x, t.y, (4 + 5 * s) * S, '#ffffff', 1 - s, 4);
    for (let j = 0; j < 3; j++) {
      const d = FX.seg(p, 0.2 + j * 0.06, 1); if (d <= 0 || d >= 1) continue;
      g.globalAlpha = 1 - d; g.fillStyle = j % 2 ? C[1] : '#ffffff';
      g.fillRect(Math.round(t.x - 6 + j * 6 + Math.sin(d * 9 + j) * 3), Math.round(t.y - 4 + d * 16), 3, 1);
    }
    Mfx39.pop(e, t, 5);
  },
  rush(g, e, p) {
    const f = e.from, t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.2), a = 1 - FX.seg(p, 0.2, 0.6), x = FX.lerp(f.x, t.x + 6, q);
    if (a > 0) for (let j = 0; j < 4; j++) {
      const y = t.y - 7 * S + j * 4.5 * S, x0 = Math.min(f.x + 10, x + (14 + j * 7) * S);
      FX.line(g, x0, y, x, y, 1, j % 2 ? C[1] : '#ffffff', a * 0.8);
    }
    if (q < 1) return;
    const s = FX.seg(p, 0.2, 0.45); if (s < 1) FX.star(g, t.x, t.y, (5 + 6 * s) * S, '#ffffff', 1 - s, 4);
    Mfx39.pop(e, t, 6);
  },
  tail(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, R = 15 * S, q = FX.seg(p, 0, 0.3), a = 1 - FX.seg(p, 0.35, 0.9), cx = t.x + 6 * S, cy = t.y - 2 * S;
    if (a <= 0) return;
    const a0 = -2.6, a1 = FX.lerp(a0, 1.2, q);
    g.lineCap = 'round';
    g.globalAlpha = 0.6 * a; g.strokeStyle = C[2]; g.lineWidth = 6 * S * a + 1; g.beginPath(); g.ellipse(cx, cy, R, R * 0.7, 0, a0, a1); g.stroke();
    g.globalAlpha = a; g.strokeStyle = C[1]; g.lineWidth = 2 * S * a + 0.5; g.beginPath(); g.ellipse(cx, cy, R, R * 0.7, 0, a0, a1); g.stroke();
    if (q > 0.7) { Mfx39.pop(e, t, 6); FX.once(e, 'dust', () => Explore.burst(t.x, 164, Math.round(6 * S), ['#d8ccb8', C[1]], 30 * S, 0.45, 60, 2)); }
  },
  vine(g, e, p) {
    const t = e.tp, S = e.S, C = e.C, q = FX.seg(p, 0, 0.3), a = 1 - FX.seg(p, 0.5, 1);
    if (a <= 0 || q <= 0) return;
    for (let j = 0; j < 3; j++) {
      const bx = t.x + (j - 1) * 7 * S, top = 166 - q * (24 + (j % 2) * 6) * S;
      g.globalAlpha = a; g.strokeStyle = j === 1 ? C[1] : C[2]; g.lineWidth = 2 * S; g.beginPath();
      for (let y = 166, k = 0; y >= top; y -= 3, k++) { const x = bx + Math.sin(k * 0.9 + j * 2) * 2.5 * S; if (k) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke();
      g.fillStyle = C[0];
      for (let y = 163, k = 0; y > top + 2; y -= 6, k++) g.fillRect(Math.round(bx + (k % 2 ? 2 : -3) * S), Math.round(y), 1 + Math.round(S * 0.6), 1);
    }
    if (q >= 1) Mfx39.pop(e, t, 6);
  },
  wave(g, e, p) {
    const f = e.from, t = e.tp, S = e.S, C = e.C;
    if (e.wet) {   // 水裡的妖物：貼地一道浪捲過去，拍在身上
      const q = FX.seg(p, 0, 0.8), D = f.x < t.x ? 1 : -1, z = Math.min(1, q * 2.6);
      if (q > 0 && q < 1) FX.surf(g, { q: 0.1 + q * 0.88, x: FX.lerp(f.x, t.x - D * 8, z) + D * Math.max(0, q - 0.385) * 34, H: 24 * Math.min(1.7, S), dir: D, L: 30 * S, c: [C[2], C[1], C[0]], a: 0.95, t: p * (e.life || 0.7) * 1.6, s: e.seed || 0, brk: [0.1, 0.4, 0.6] });
      if (p > 0.3) Mfx39.pop(e, t, 5);
      return;
    }
    g.lineCap = 'round';
    for (let j = 0; j < 3; j++) {
      const q = FX.seg(p, j * 0.08, j * 0.08 + 0.32); if (q <= 0 || q >= 1) continue;
      const x = FX.lerp(f.x, t.x, q), y = FX.lerp(f.y, t.y, q), rr = (3 + 7 * q) * S;
      g.globalAlpha = 1 - q * 0.4; g.strokeStyle = j ? C[1] : '#ffffff'; g.lineWidth = 1.6 * S;
      g.beginPath(); g.arc(x + rr * 0.3, y, rr, Math.PI * 0.65, Math.PI * 1.35); g.stroke();
    }
    const s = FX.seg(p, 0.3, 0.8);
    if (s > 0 && s < 1) FX.ring(g, t.x, t.y, 4 + s * 14 * S, 1.6 * (1 - s) + 0.4, C[1], 1 - s, 0.9);
    if (p > 0.3) Mfx39.pop(e, t, 5);
  },
  breath(g, e, p) {
    const f = e.from, S = Math.min(1.9, e.S), C = e.C, T = e.heavy ? e.party.map(m => ({ x: m.x, y: m.y - 2 })) : [e.tp];
    g.globalCompositeOperation = 'lighter';
    FX.glow(g, f.x, f.y, 10 * S * (1 - p * 0.5), C[1], 0.55 * (1 - p * 0.6));
    for (const t of T) for (let j = 0; j < 18; j++) {
      const q = FX.seg(p, j * 0.016, j * 0.016 + 0.36); if (q <= 0 || q >= 1) continue;
      const sp = Math.sin(j * 12.9898 + e.seed), x = FX.lerp(f.x, t.x, q), y = Math.max(14, Math.min(174, FX.lerp(f.y, t.y, q) + sp * q * 7 * S)), rr = Math.max(1, Math.round((1.6 + q * 2.4) * S));
      g.globalAlpha = 0.88 * (1 - q * 0.55); g.fillStyle = C[j % 3];
      g.fillRect(Math.round(x - rr / 2), Math.round(y - rr / 2), rr, rr);
      if (j % 3 === 0) { g.globalAlpha = 0.45 * (1 - q); g.fillStyle = C[0]; g.fillRect(Math.round(x - rr), Math.round(y - rr), rr * 2, rr * 2); }
    }
    if (p > 0.3) T.forEach((t, j) => { FX.glow(g, t.x, 165, 14 * (1 - p), C[1], 0.25); FX.once(e, 'b' + j, () => { if (!e.miss) Explore.burst(t.x, t.y, Math.round(7 * S), [C[0], C[1], C[2]], 45 * S, 0.45); }); });
  },
  sword(g, e, p) {
    const f = e.from, t = e.tp, S = Math.min(1.8, e.S), C = e.C;
    for (let j = 0; j < 3; j++) {
      const q = FX.seg(p, j * 0.07, j * 0.07 + 0.24); if (q <= 0) continue;
      const sx = Math.max(16, Math.min(308, f.x + (j - 1) * 8 * S)), sy = Math.max(16, f.y - j * 3 * S), tx = t.x + (j - 1) * 4, ty = t.y + (j - 1) * 3;
      if (q < 1) {
        const x = FX.lerp(sx, tx, q), y = FX.lerp(sy, ty, q), an = Math.atan2(ty - sy, tx - sx), L = 7 * S, c = Math.cos(an), s = Math.sin(an);
        FX.line(g, x - c * L * 2.2, y - s * L * 2.2, x - c * L, y - s * L, 1.3 * S, C[1], 0.42);
        FX.line(g, x - c * L, y - s * L, x, y, 1.6 * S, '#ffffff', 1);
        FX.line(g, x - c * L - s * 2 * S, y - s * L + c * 2 * S, x - c * L + s * 2 * S, y - s * L - c * 2 * S, 1, C[1], 1);
      } else FX.once(e, 'w' + j, () => { if (!e.miss) Explore.burst(tx, ty, 5, ['#ffffff', C[1]], 42 * S, 0.35); });
    }
  },
  beam(g, e, p) {
    const f = e.from, t = e.tp, S = Math.min(2.1, e.S), C = e.C;
    const aim = FX.seg(p, 0, 0.14), on = FX.seg(p, 0.12, 0.18), a = 1 - FX.seg(p, 0.46, 0.78);
    // 蓄能瞄準線（頭目重擊特別明顯）
    if (p < 0.15) {
      g.save();
      try {
        g.globalCompositeOperation = 'lighter';
        FX.glow(g, f.x, f.y, (6 + 10 * aim) * S, C[1], 0.75 * aim);
        FX.ring(g, f.x, f.y, Math.max(2, (1 - aim) * 18 * S), 1.5, C[0], 0.85 * aim);
        FX.line(g, f.x, f.y, t.x, t.y, 1, C[0], 0.55 * aim);
      } finally { g.restore(); }
    }
    if (on > 0 && a > 0) {
      const fl = 0.85 + 0.15 * Math.sin(p * 110), big = !!(e.heavy && e.boss);
      const dx0 = t.x - f.x, dy0 = t.y - f.y, scExt = big && dx0 < -10 ? Math.min(1.6, (f.x - 4) / -dx0) : on;
      const ex = big ? f.x + dx0 * scExt : FX.lerp(f.x, t.x, on);
      const ey = big ? Math.min(170, Math.max(10, f.y + dy0 * scExt)) : FX.lerp(f.y, t.y, on);
      const W = (big ? 16 : 5.5) * S * a * fl;
      g.save();
      try {
        g.globalCompositeOperation = 'lighter';
        FX.glow(g, f.x, f.y, (big ? 16 : 9) * S * fl, C[1], 0.8 * a);
        FX.star(g, f.x, f.y, (big ? 12 : 6) * S * fl, '#ffffff', a, 4);
        FX.line(g, f.x, f.y, ex, ey, W + 3, C[2], 0.45 * a);
        FX.line(g, f.x, f.y, ex, ey, W, C[1], 0.82 * a);
        FX.line(g, f.x, f.y, ex, ey, Math.max(2, W * 0.42), '#ffffff', a);
        if (big) {
          for (let j = 0; j < 5; j++) {
            const u = ((p * 3.5 + j * 0.2) % 1);
            FX.ring(g, FX.lerp(f.x, ex, u), FX.lerp(f.y, ey, u), 4 + (1 - u) * 11 * S, 2, C[0], 0.85 * a, 1.8);
          }
          FX.glow(g, t.x, 165, 22 * a, C[1], 0.65 * a);
        }
        if (on >= 1) FX.star(g, t.x, t.y, (big ? 14 : 7) * S * fl, '#ffffff', a, 4);
      } finally { g.restore(); }
    }
    if (on < 1) return;
    const s = FX.seg(p, 0.16, 0.78); if (s < 1) FX.ring(g, t.x, t.y, 4 + s * 18 * S, 2 * (1 - s) + 0.5, C[1], 1 - s);
    Mfx39.pop(e, t, e.heavy ? 12 : 7);
  },
  // v148：雷電攻擊（雷閣舊主等）
  thunder(g, e, p) {
    const t = e.tp, S = Math.min(2.0, e.S), C = e.C, a = 1 - FX.seg(p, 0.35, 0.85);
    const sd = Math.floor((e.seed || 1) + p * 18);
    if (a > 0) {
      g.save();
      try {
        g.globalCompositeOperation = 'lighter';
        const pts = [[t.x + 4, 0]];
        for (let i = 1; i < 7; i++) {
          const u = i / 7;
          pts.push([t.x + Math.sin(sd * 19 + i * 7.3) * 8 * S, FX.lerp(0, 166, u)]);
        }
        pts.push([t.x, 166]);
        for (let i = 0; i < pts.length - 1; i++) {
          FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], (e.heavy ? 7 : 4) * S * a + 1, C[2], 0.55 * a);
          FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], (e.heavy ? 4 : 2.5) * S * a + 0.5, C[1], 0.85 * a);
          FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.5, '#ffffff', a);
        }
        FX.glow(g, t.x, t.y, 14 * S * a, C[1], 0.75 * a);
        FX.ring(g, t.x, 165, 5 + (1 - a) * 20 * S, 2, C[1], a, 0.26);
      } finally { g.restore(); }
    }
    if (p > 0.08) Mfx39.pop(e, t, 8);
  },
  // ---------- 普怪與異種技能專屬特效（對應招式名稱）----------
  // 1. 隕石／墜星（隕石砸地、墜星咒、星圖封脈）
  meteor(g, e, p) {
    const t = e.tp, S = Math.min(1.9, e.S), C = e.C, imp = 0.38;
    const sx = t.x + 68, sy = -14;
    if (p < imp) {
      const q = FX.seg(p, 0, imp), u = q * q, x = FX.lerp(sx, t.x, u), y = FX.lerp(sy, t.y, u), R = (5 + u * 4) * S;
      g.save(); g.globalCompositeOperation = 'lighter';
      FX.line(g, sx, sy, x, y, 7 * S, C[1], 0.55);
      FX.line(g, sx, sy, x, y, 2.5 * S, C[0], 0.95);
      FX.disc(g, x, y, R + 3, R + 3, C[1], 0.8);
      g.restore();
      FX.disc(g, x, y, R, R, e.sub === 'star' ? C[0] : '#4a2a20', 1);
      FX.disc(g, x - 1, y - 1, R * 0.5, R * 0.5, C[0], 0.95);
      return;
    }
    const q = FX.seg(p, imp, 0.95), a = 1 - q;
    g.save(); g.globalCompositeOperation = 'lighter';
    FX.disc(g, t.x, t.y, (8 + q * 22) * S, (7 + q * 18) * S, C[1], 0.72 * a);
    FX.ring(g, t.x, 165, 6 + q * 34 * S, 2.5 * a + 0.5, C[0], a, 0.25);
    g.restore();
    for (let k = 0; k < 6; k++) {
      const side = k % 2 ? 1 : -1, px = t.x + side * (6 + k * 4) * q * S, py = t.y - 12 * Math.sin(q * Math.PI) + q * q * 24;
      g.globalAlpha = a; g.fillStyle = k % 2 ? C[1] : C[2]; g.fillRect(Math.round(px), Math.round(py), 3, 3);
    }
    Mfx39.pop(e, t, 10);
  },
  // 2. 冰霜／雪蓮／凝霜（凝霜鱗粉、冰瓣飛旋、寒冰重拳、凝冰為甲）
  frost(g, e, p) {
    const t = e.tp, S = Math.min(1.9, e.S), C = e.C, imp = 0.28;
    const env = Math.sin(Math.min(1, p / 0.95) * Math.PI);
    g.save(); g.globalCompositeOperation = 'lighter';
    // 旋轉六角冰晶雪花
    const R = (10 + p * 14) * S, rot = p * 2.5;
    for (let i = 0; i < 6; i++) {
      const an = rot + i * Math.PI / 3, x1 = t.x + Math.cos(an) * R, y1 = t.y + Math.sin(an) * R * 0.85;
      FX.line(g, t.x, t.y, x1, y1, 2.2, C[1], 0.8 * env);
      FX.line(g, t.x, t.y, x1, y1, 1, '#ffffff', env);
    }
    // 破地冰柱（重拳／冰甲）或漫天雪花冰瓣
    if (e.sub === 'pillar') {
      const q = FX.seg(p, imp, 0.95), h = Math.round(Math.sin(q * Math.PI) * 34 * S);
      for (let k = -1; k <= 1; k++) {
        const ix = t.x + k * 7 * S, hh = k === 0 ? h : Math.round(h * 0.65);
        for (let dy = 0; dy < hh; dy += 2) {
          const hw = Math.max(1, Math.round((1 - dy / Math.max(1, hh)) * 4 * S));
          g.globalAlpha = 0.78 * (1 - q * 0.4); g.fillStyle = dy > hh - 6 ? '#ffffff' : C[1];
          g.fillRect(Math.round(ix - hw), Math.round(166 - dy), hw * 2, 2);
        }
      }
    } else {
      for (let j = 0; j < 12; j++) {
        const an = j * Math.PI / 6 + p * 4, r = (4 + p * 22) * S;
        const px = t.x + Math.cos(an) * r, py = t.y + Math.sin(an) * r * 0.75 - p * 8;
        g.globalAlpha = env * 0.9; g.fillStyle = j % 2 ? '#ffffff' : C[1];
        g.fillRect(Math.round(px), Math.round(py), 2, 2);
      }
    }
    FX.ring(g, t.x, 165, 5 + p * 24 * S, 1.8 * env + 0.4, C[1], env, 0.25);
    g.restore();
    if (p > imp) Mfx39.pop(e, t, 8);
  },
  // 3. 飛刃／花瓣／飛羽／竹葉／碎鏡／劍雨亂舞
  flurry(g, e, p) {
    const f = e.from, t = e.tp, S = Math.min(1.85, e.S), C = e.C, N = e.elite ? 10 : 7;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let j = 0; j < N; j++) {
      const st = j * 0.055, q = FX.seg(p, st, st + 0.34); if (q <= 0 || q >= 1) continue;
      const syOff = ((j % 5) - 2) * 8 * S;
      const sx = f.x + (j % 3 - 1) * 6, sy = Math.max(18, f.y + syOff);
      const tx = t.x + ((j % 3) - 1) * 8, ty = t.y + (((j + 1) % 3) - 1) * 6;
      const x = FX.lerp(sx, tx, q), y = FX.lerp(sy, ty, q) + Math.sin(q * Math.PI * 2 + j) * (e.sub === 'petal' || e.sub === 'leaf' ? 5 : 1.5);
      const x0 = FX.lerp(sx, tx, Math.max(0, q - 0.24)), y0 = FX.lerp(sy, ty, Math.max(0, q - 0.24));
      if (e.sub === 'mirror') {
        g.globalAlpha = 0.95; g.fillStyle = j % 2 ? '#ffffff' : C[1];
        g.beginPath(); g.moveTo(x - 4 * S, y); g.lineTo(x, y - 2.5 * S); g.lineTo(x + 4 * S, y); g.lineTo(x, y + 2.5 * S); g.closePath(); g.fill();
      } else if (e.sub === 'petal' || e.sub === 'leaf') {
        FX.line(g, x0, y0, x, y, 2.2 * S, C[1], 0.75);
        g.globalAlpha = 0.95; g.fillStyle = j % 2 ? C[0] : C[1]; g.fillRect(Math.round(x - 2), Math.round(y - 1), 4, 2);
      } else {
        FX.line(g, x0, y0, x, y, 3.2 * S, C[1], 0.65);
        FX.line(g, x0, y0, x, y, 1.3 * S, '#ffffff', 1);
        if (e.sub === 'blade') FX.star(g, x, y, 3.5 * S, '#ffffff', 0.9, 4);
      }
      if (q > 0.85) FX.once(e, 'fl' + j, () => { if (!e.miss && j % 2 === 0) Explore.burst(tx, ty, 4, ['#ffffff', C[1]], 45 * S, 0.32); });
    }
    g.restore();
    if (p > 0.34) Mfx39.pop(e, t, 7);
  },
  // 4. 烈火／鬼火／狐火／紅蓮／狼煙爆發
  flame(g, e, p) {
    const f = e.from, t = e.tp, S = Math.min(1.9, e.S), C = e.C, imp = 0.26;
    g.save(); g.globalCompositeOperation = 'lighter';
    if (p < imp) {
      const q = FX.seg(p, 0, imp);
      for (let j = 0; j < 3; j++) {
        const u = Math.max(0, q - j * 0.1), x = FX.lerp(f.x, t.x, u), y = FX.lerp(f.y, t.y, u) - Math.sin(u * Math.PI) * (e.sub === 'wisp' || e.sub === 'fox' ? 14 : 6);
        FX.disc(g, x, y, (4.5 - j) * S, (4.5 - j) * S, j === 0 ? C[0] : C[1], 0.85);
      }
    } else {
      const q = FX.seg(p, imp, 0.95), a = 1 - q, env = Math.sin(q * Math.PI);
      const hh = Math.round(env * (e.sub === 'lotus' || e.sub === 'burst' ? 56 : 42) * S), ww = Math.round((6 + env * 7) * S);
      g.globalAlpha = 0.55 * env; g.fillStyle = C[2]; g.fillRect(Math.round(t.x - ww - 2), Math.round(166 - hh), (ww + 2) * 2, hh);
      g.globalAlpha = 0.82 * env; g.fillStyle = C[1]; g.fillRect(Math.round(t.x - ww), Math.round(166 - hh), ww * 2, hh);
      g.globalAlpha = 0.95 * env; g.fillStyle = C[0]; g.fillRect(Math.round(t.x - Math.max(2, ww * 0.4)), Math.round(166 - hh), Math.max(4, Math.round(ww * 0.8)), hh);
      FX.ring(g, t.x, 165, 6 + q * 28 * S, 2 * a + 0.4, C[1], a, 0.25);
      for (let k = 0; k < 8; k++) {
        const an = k * Math.PI / 4 + q * 2.5, r = (6 + q * 22) * S;
        FX.disc(g, t.x + Math.cos(an) * r, t.y - q * 16 + Math.sin(an) * r * 0.6, 2.2, 2.2, k % 2 ? C[0] : C[1], a);
      }
      Mfx39.pop(e, t, 9);
    }
    g.restore();
  },
  // 5. 毒霧／孢子／迷霧／屍氣／怨念
  poison(g, e, p) {
    const t = e.tp, S = Math.min(1.9, e.S), C = e.C, env = Math.sin(Math.min(1, p / 0.95) * Math.PI);
    const cols = e.sub === 'prism' ? ['#ff70c0', '#70ff80', '#80c8ff', '#ffd860'] : [C[1], C[2], C[0]];
    for (let k = 0; k < 9; k++) {
      const an = k * Math.PI * 2 / 9 + p * 1.4, r = (5 + p * 18) * S;
      const cx = t.x + Math.cos(an) * r, cy = t.y + Math.sin(an) * r * 0.62 - p * 8;
      FX.disc(g, cx, cy, (5 + (k % 3) * 2) * S * env, (4 + (k % 2) * 2) * S * env, cols[k % cols.length], 0.48 * env);
    }
    for (let j = 0; j < 7; j++) {
      const q = (p * 1.6 + j * 0.14) % 1, bx = t.x + Math.sin(j * 5 + e.seed) * 14 * S, by = 164 - q * 32 * S;
      FX.ring(g, bx, by, 1.5 + q * 3 * S, 1, cols[j % cols.length], (1 - q) * env);
    }
    if (p > 0.2) Mfx39.pop(e, t, 6);
  },
  // 6. 絲網／鎖魂／齒藤纏絞
  web(g, e, p) {
    const t = e.tp, S = Math.min(1.8, e.S), C = e.C, q = FX.seg(p, 0, 0.34), a = 1 - FX.seg(p, 0.55, 1);
    if (a <= 0) return;
    const R = 16 * S * (1.25 - 0.25 * q);
    for (let i = 0; i < 6; i++) {
      const an = i * Math.PI / 3 + 0.2;
      FX.line(g, t.x - Math.cos(an) * R * q, t.y - Math.sin(an) * R * q, t.x + Math.cos(an) * R * q, t.y + Math.sin(an) * R * q, 1.3 * S, i % 2 ? C[0] : C[1], 0.85 * a);
    }
    FX.ring(g, t.x, t.y, R * 0.72, 1.4, C[1], 0.85 * a);
    FX.ring(g, t.x, t.y, R * 0.42, 1.1, C[0], 0.9 * a);
    if (q >= 1) Mfx39.pop(e, t, 6);
  },
  // 7. 聲波／鼓聲／鐘聲／鮫歌／哀號
  sound(g, e, p) {
    const f = e.from, t = e.tp, S = Math.min(1.9, e.S), C = e.C;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const q = FX.seg(p, k * 0.12, k * 0.12 + 0.62); if (q <= 0 || q >= 1) continue;
      const x = FX.lerp(f.x, t.x, q), y = FX.lerp(f.y, t.y, q), R = (6 + q * 22) * S, a = 1 - q;
      FX.ring(g, x, y, R, 2.2 * a + 0.5, k === 0 ? C[0] : C[1], 0.9 * a, 0.72);
    }
    const s = FX.seg(p, 0.28, 0.9);
    if (s > 0 && s < 1) FX.ring(g, t.x, t.y, 5 + s * 22 * S, 2 * (1 - s) + 0.4, C[1], 1 - s);
    g.restore();
    if (p > 0.3) Mfx39.pop(e, t, 6);
  },
  // 8. 星砂／時光／藥粉
  sand(g, e, p) {
    const f = e.from, t = e.tp, S = Math.min(1.9, e.S), C = e.C, env = Math.sin(Math.min(1, p / 0.95) * Math.PI);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const q = FX.seg(p, (i % 6) * 0.05, (i % 6) * 0.05 + 0.52); if (q <= 0 || q >= 1) continue;
      const x = FX.lerp(f.x, t.x - 10, q) + Math.sin(i * 7 + p * 8) * 10 * S;
      const y = FX.lerp(f.y, t.y, q) + Math.cos(i * 5 + p * 6) * 12 * S;
      g.globalAlpha = (1 - q * 0.5) * env; g.fillStyle = i % 3 ? C[1] : C[0];
      g.fillRect(Math.round(x), Math.round(y), i % 4 ? 2 : 3, 2);
    }
    FX.star(g, t.x, t.y, 10 * env * S, C[0], env, 4);
    g.restore();
    if (p > 0.28) Mfx39.pop(e, t, 7);
  },
  // 9. 水潮／星河倒灌／鯉躍龍門
  water(g, e, p) {
    const t = e.tp, S = Math.min(1.9, e.S), C = e.C, q = FX.seg(p, 0, 0.88), env = Math.sin(q * Math.PI);
    if (env <= 0.01) return;
    // 一道浪從出手的那一邊捲過來，拍在身上
    const D = e.from && e.from.x < t.x ? 1 : -1, z = 1 - Math.pow(1 - q, 3);
    FX.surf(g, { q: 0.08 + q * 0.9, x: t.x - D * FX.lerp(42, -26, z) * S, H: 38 * S, dir: D, L: 34 * S, c: [C[2], C[1], C[0]], a: 0.95, t: p * (e.life || 0.8) * 1.4, s: e.seed || 0, brk: [0.08, 0.34, 0.6] });
    FX.ring(g, t.x, 165, 6 + q * 28 * S, 2 * (1 - q) + 0.5, C[0], 1 - q, 0.24);
    if (p > 0.22) Mfx39.pop(e, t, 8);
  },
  // 10. 長槍／棘刺／凌厲一劍穿刺
  spear(g, e, p) {
    const f = e.from, t = e.tp, S = Math.min(1.9, e.S), C = e.C, q = FX.seg(p, 0, 0.24), a = 1 - FX.seg(p, 0.34, 0.88);
    if (a <= 0) return;
    const x = FX.lerp(f.x, t.x - 14 * S, q), y = FX.lerp(f.y, t.y, q);
    g.save(); g.globalCompositeOperation = 'lighter';
    FX.line(g, f.x, f.y, x, y, 5 * S * a + 1, C[2], 0.55 * a);
    FX.line(g, f.x, f.y, x, y, 2.5 * S * a + 0.5, C[1], 0.92 * a);
    FX.line(g, f.x, f.y, x, y, 1.2, '#ffffff', a);
    if (q >= 0.85) { FX.star(g, t.x, t.y, 12 * S * a, '#ffffff', a, 4); FX.ring(g, t.x, t.y, 4 + (1 - a) * 18 * S, 1.8 * a, C[1], a); }
    g.restore();
    if (q >= 0.8) Mfx39.pop(e, t, 8);
  },
  // 11. 岩崩／晶石崩落／巨石重擊／鐵蹄踐踏
  rock(g, e, p) {
    const t = e.tp, S = Math.min(1.9, e.S), C = e.C, imp = 0.28;
    if (p < imp) {
      const u = FX.seg(p, 0, imp), y = FX.lerp(t.y - 54 * S, t.y, u * u);
      for (let k = -1; k <= 1; k++) {
        const rx = t.x + k * 7 * S, ry = y - Math.abs(k) * 8;
        g.globalAlpha = 0.95; g.fillStyle = C[2]; g.fillRect(Math.round(rx - 4 * S), Math.round(ry - 4 * S), Math.round(8 * S), Math.round(8 * S));
        g.fillStyle = C[1]; g.fillRect(Math.round(rx - 3 * S), Math.round(ry - 3 * S), Math.round(5 * S), Math.round(5 * S));
      }
      return;
    }
    const q = FX.seg(p, imp, 0.92), a = 1 - q;
    FX.ring(g, t.x, 165, 6 + q * 30 * S, 2.5 * a + 0.5, C[1], a, 0.25);
    FX.ring(g, t.x, 165, 4 + q * 18 * S, 1.2, C[0], a, 0.25);
    for (let k = 0; k < 6; k++) {
      const side = k % 2 ? 1 : -1, px = t.x + side * (5 + k * 4) * q * S, py = 162 - Math.sin(q * Math.PI) * (14 + (k % 3) * 7) * S;
      g.globalAlpha = a; g.fillStyle = k % 2 ? C[1] : C[2]; g.fillRect(Math.round(px), Math.round(py), 3, 3);
    }
    Mfx39.pop(e, t, 9);
  },
};

// ============================================================
//  頭目特性與其他動靜的畫法（e.P 頭目／小兵的位置、e.c 顏色、e.party 隊員位置、e.mem 落在哪個隊員身上）
// ============================================================
const MK39 = {
  aoe(g, e, p) {
    const c = e.c, T = e.party, P = e.P;
    switch (e.sub) {
      case 'fire':      // v148：地裂紅光 → 衝頂岩漿大噴發 → 熔岩雨
        T.forEach((m, j) => {
          const pre = FX.seg(p, j * 0.04, j * 0.04 + 0.14);
          if (pre > 0 && pre < 1) {
            FX.disc(g, m.x, 166, 8 + pre * 10, 3, '#ff4010', 0.8 * pre);
            FX.disc(g, m.x, 166, 4 + pre * 5, 1.5, '#fff0a0', pre);
          }
          const q = FX.seg(p, 0.1 + j * 0.06, 0.1 + j * 0.06 + 0.62); if (q <= 0 || q >= 1) return;
          const env = Math.sin(q * Math.PI), h = Math.round(env * 135), w = Math.round(6 + env * 8);
          g.globalAlpha = 0.88; g.fillStyle = '#901808'; g.fillRect(m.x - w - 2, 166 - h, (w + 2) * 2, h);
          g.fillStyle = c; g.fillRect(m.x - w, 166 - h, w * 2, h);
          g.fillStyle = '#fff0a0'; g.fillRect(m.x - Math.max(2, Math.round(w * 0.4)), 166 - h, Math.max(4, Math.round(w * 0.8)), h);
          FX.disc(g, m.x, 166 - h, w * 1.4, Math.max(4, w * 0.7), c, 0.85 * env);
          FX.disc(g, m.x, 166 - h, w * 0.7, Math.max(2, w * 0.35), '#fff8c8', env);
          FX.ring(g, m.x, 166, 6 + q * 24, 2, '#ffb040', 1 - q, 0.25);
          FX.once(e, 'f' + j, () => { Explore.shake = Math.max(Explore.shake || 0, 0.55); Explore.burst(m.x, 156, 18, ['#ffffff', '#fff0a0', '#ff8a20', '#c02810'], 85, 0.7, 90, 2); });
        });
        break;
      case 'water': {   // v148：高過半個畫面的巨浪拍過全隊＋白沫
        const q = FX.seg(p, 0, 0.78), x = FX.lerp(335, -70, q), a = 0.78 * (1 - FX.seg(p, 0.65, 1));
        const tt = p * (e.life || 1.2) * 1.2;
        FX.surf(g, { q: q * 0.5, x: x + 92, H: 54, L: 70, c: ['#184880', '#184880', c], a: 0.6 * a, t: tt, s: 3, brk: [0.8, 1, 1.2] });
        FX.surf(g, { q, x: x + 34, H: 84, L: 92, c: ['#184880', c, '#e8fcff'], a: 1.15 * a, t: tt, brk: [0.14, 0.48, 0.72] });
        T.forEach((m, j) => { if (x + 24 < m.x) FX.once(e, 'w' + j, () => { Explore.shake = Math.max(Explore.shake || 0, 0.48); Explore.burst(m.x, m.y, 14, ['#ffffff', '#c8f0ff', c], 75, 0.6, 100, 2); }); });
        break;
      }
      case 'spirit':    // 天上落下光柱
        T.forEach((m, j) => {
          const q = FX.seg(p, j * 0.08, j * 0.08 + 0.45); if (q <= 0 || q >= 1) return;
          const a = 1 - q, w = Math.round(2 + 6 * a);
          g.globalAlpha = 0.5 * a; g.fillStyle = c; g.fillRect(Math.round(m.x - w / 2), 0, w, m.y + 16);
          g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(Math.round(m.x), 0, 1, m.y + 16);
          FX.ring(g, m.x, 165, 4 + q * 12, 1.2, c, a, 0.3);
          if (q > 0.2) FX.once(e, 's' + j, () => Explore.burst(m.x, m.y, 8, ['#ffffff', c], 50, 0.45));
        });
        break;
      case 'sound':     // 一圈圈聲浪從頭目身上擴散
        for (let k = 0; k < 3; k++) {
          const q = FX.seg(p, k * 0.12, k * 0.12 + 0.6); if (q <= 0 || q >= 1) continue;
          const R = 8 + q * 240;
          FX.ring(g, P.x, P.y, R, 2 * (1 - q) + 0.5, k ? c : '#ffffff', 0.8 * (1 - q), 0.55);
          if (!k) T.forEach((m, j) => { if (R > P.x - m.x) FX.once(e, 'r' + j, () => Explore.burst(m.x, m.y, 6, ['#ffffff', c], 40, 0.4)); });
        }
        break;
      case 'sand': {    // 沙暴橫掃
        const a = 1 - FX.seg(p, 0.7, 1);
        for (let k = 0; k < 36; k++) {
          const u = p * 1.4 + (k * 0.137) % 1, x = 330 - (u % 1.2) * 380, y = 126 + (k * 37) % 40;
          g.globalAlpha = a * 0.8; g.fillStyle = k % 2 ? '#e0c080' : '#a08040'; g.fillRect(Math.round(x), y, 6, 1);
        }
        break;
      }
      case 'stone':     // 頭頂落石
        T.forEach((m, j) => {
          for (let k = 0; k < 2; k++) {
            const q = FX.seg(p, j * 0.06 + k * 0.12, j * 0.06 + k * 0.12 + 0.3); if (q <= 0) continue;
            if (q >= 1) { FX.once(e, 'st' + j + k, () => Explore.burst(m.x - 4 + k * 8, m.y + 6, 6, ['#d8ccb8', '#8a7a6a'], 40, 0.45, 70, 2)); continue; }
            const x = Math.round(m.x - 6 + k * 8), y = Math.round(FX.lerp(-8, m.y + 4, q * q));
            g.globalAlpha = 1; g.fillStyle = '#6a5a4a'; g.fillRect(x, y, 6, 5); g.fillStyle = '#b8a898'; g.fillRect(x + 1, y, 3, 2);
          }
        });
        break;
      case 'meteor':    // v148：巨型流星砸落＋多層像素爆炸球體
        T.forEach((m, j) => {
          const q = FX.seg(p, j * 0.08, j * 0.08 + 0.28); if (q <= 0) return;
          if (q >= 1) {
            FX.once(e, 'm' + j, () => { Explore.shake = Math.max(Explore.shake || 0, 0.6); Explore.burst(m.x, m.y, 20, ['#ffffff', '#ffd060', '#ff6020', '#602010'], 85, 0.65, 90, 2); });
            const s = FX.seg(p, j * 0.08 + 0.28, j * 0.08 + 0.72);
            if (s < 1) {
              const a = 1 - s, r = 6 + Math.sin(Math.min(1, s * 1.4) * Math.PI * 0.5) * 22;
              FX.disc(g, m.x, m.y - 4, r, r * 0.85, '#5a1a10', 0.75 * a);
              FX.disc(g, m.x, m.y - 5, r * 0.78, r * 0.66, '#ff6020', 0.88 * a);
              FX.disc(g, m.x, m.y - 6, r * 0.5, r * 0.42, '#ffe070', a);
              if (s < 0.35) FX.disc(g, m.x, m.y - 6, r * 0.3, r * 0.25, '#ffffff', 1 - s / 0.35);
              FX.ring(g, m.x, 165, 8 + s * 28, 2.5 * a + 0.5, c, a, 0.26);
            }
            return;
          }
          const sx = m.x + 70, sy = -14, x = FX.lerp(sx, m.x, q), y = FX.lerp(sy, m.y, q);
          FX.line(g, FX.lerp(sx, m.x, Math.max(0, q - 0.45)), FX.lerp(sy, m.y, Math.max(0, q - 0.45)), x, y, 6, '#ff6020', 0.65);
          FX.line(g, FX.lerp(sx, m.x, Math.max(0, q - 0.35)), FX.lerp(sy, m.y, Math.max(0, q - 0.35)), x, y, 3, '#ffe080', 0.9);
          FX.disc(g, x, y, 5, 5, '#ff8020', 0.95);
          FX.disc(g, x, y, 2.5, 2.5, '#ffffff', 1);
        });
        break;
      case 'thunder':   // v148：雷閣舊主等全場粗像素落雷陣
        T.forEach((m, j) => {
          const q = FX.seg(p, j * 0.08, j * 0.08 + 0.45); if (q <= 0 || q >= 1) return;
          const a = 1 - q, sd = Math.floor(e.seed + j * 13 + p * 20);
          const pts = [[m.x + 6, 0]];
          for (let i = 1; i < 8; i++) pts.push([m.x + Math.sin(sd * 17 + i * 6.7) * 9, FX.lerp(0, 166, i / 8)]);
          pts.push([m.x, 166]);
          g.save();
          try {
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < pts.length - 1; i++) {
              FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 7 * a + 2, '#5070ff', 0.6 * a);
              FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 4 * a + 1, c, 0.9 * a);
              FX.line(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 1.5, '#ffffff', a);
            }
            FX.ring(g, m.x, 165, 6 + q * 24, 2, c, a, 0.25);
          } finally { g.restore(); }
          FX.once(e, 'th' + j, () => { Explore.shake = Math.max(Explore.shake || 0, 0.55); Explore.burst(m.x, m.y, 14, ['#ffffff', c, '#6090ff'], 70, 0.5); });
        });
        break;
      case 'eclipse': { // v148：蝕歲龍黑日吞噬爆裂
        const q = FX.seg(p, 0, 0.85), a = 1 - FX.seg(p, 0.55, 1), cx = T.length ? T.reduce((s, m) => s + m.x, 0) / T.length : 70, cy = 110;
        const R = 10 + Math.sin(Math.min(1, q * 1.4) * Math.PI * 0.5) * 32;
        FX.disc(g, cx, cy, R + 4, R + 4, '#ff5030', 0.65 * a);
        FX.disc(g, cx, cy, R, R, '#120410', 0.95 * a);
        FX.ring(g, cx, cy, R + 2, 2, '#ffd080', a);
        FX.ring(g, cx, 165, 10 + q * 90, 3 * a + 0.5, '#ff5030', a, 0.22);
        T.forEach((m, j) => { if (q > 0.25) FX.once(e, 'ec' + j, () => { Explore.shake = Math.max(Explore.shake || 0, 0.65); Explore.burst(m.x, m.y, 16, ['#ff5030', '#ffd080', '#200818', '#ffffff'], 85, 0.6); }); });
        break;
      }
      case 'miasma':    // 屍氣團團冒起
        T.forEach((m, j) => {
          for (let k = 0; k < 4; k++) {
            const q = FX.seg(p, j * 0.05 + k * 0.08, j * 0.05 + k * 0.08 + 0.7); if (q <= 0 || q >= 1) continue;
            g.globalAlpha = 0.4 * Math.sin(q * Math.PI); g.fillStyle = k % 2 ? c : '#503060';
            g.beginPath(); g.arc(m.x + (k - 1.5) * 6, m.y + 4 - q * 12, 3 + q * 8, 0, Math.PI * 2); g.fill();
          }
        });
        break;
      default: {        // 震波從頭目腳下推過來
        const q = FX.seg(p, 0, 0.6), R = 10 + q * 220;
        if (q < 1) { FX.ring(g, P.x, 165, R, 3 * (1 - q) + 0.5, c, 1 - q, 0.18); FX.ring(g, P.x, 165, R * 0.8, 1, '#ffffff', 0.7 * (1 - q), 0.18); }
        T.forEach((m, j) => { if (R > P.x - m.x) FX.once(e, 'd' + j, () => Explore.burst(m.x, 163, 6, ['#d8ccb8', c], 40, 0.45, 70, 2)); });
      }
    }
    return { flash: p < 0.12 ? 0.2 * (1 - p / 0.12) : 0 };
  },
  // 回復：四周的光點往身上收
  absorb(g, e, p) {
    const P = e.P, c = e.c;
    for (let j = 0; j < 18; j++) {
      const q = FX.seg(p, (j % 6) * 0.05, (j % 6) * 0.05 + 0.6); if (q <= 0 || q >= 1) continue;
      const an = j * 2.39996 + e.seed, R = (1 - q * q) * (30 + (j % 3) * 14) * P.S;
      g.globalAlpha = Math.sin(q * Math.PI); g.fillStyle = j % 3 ? c : '#ffffff';
      g.fillRect(Math.round(P.x + Math.cos(an) * R), Math.round(P.y + Math.sin(an) * R * 0.8), 2, 2);
    }
    const s = FX.seg(p, 0.55, 1); if (s > 0 && s < 1) FX.glow(g, P.x, P.y, P.h * 0.5 * (0.6 + 0.4 * Math.sin(s * Math.PI)), c, 0.45 * (1 - s));
  },
  // 甲殼重新凝固：碎片從四周飛回身上
  reshell(g, e, p) {
    const P = e.P, c = e.c, dk = Mfx39.dim(c, 0.55);
    for (let j = 0; j < 10; j++) {
      const q = FX.seg(p, j * 0.025, j * 0.025 + 0.45); if (q <= 0) continue;
      const an = j * Math.PI / 5 + e.seed, k = 1 - (1 - q) * (1 - q), R = FX.lerp(P.h * 0.9, P.h * 0.32, k);
      const a = q >= 1 ? 1 - FX.seg(p, 0.55, 0.8) : 1; if (a <= 0) continue;
      const x = Math.round(P.x + Math.cos(an) * R), y = Math.round(P.y + Math.sin(an) * R * 0.9);
      g.globalAlpha = a; g.fillStyle = dk; g.fillRect(x - 3, y - 2, 6, 4); g.fillStyle = c; g.fillRect(x - 2, y - 2, 4, 2);
    }
    const s = FX.seg(p, 0.45, 0.9); if (s > 0 && s < 1) FX.ring(g, P.x, P.y, P.h * (0.35 + 0.25 * s), 2 * (1 - s) + 0.5, c, 1 - s, 0.9);
    if (p > 0.45) FX.once(e, 'clk', () => Explore.burst(P.x, P.y, 12, ['#ffffff', c], 50, 0.4));
  },
  // 甲殼、防禦被敲碎：碎片往外噴
  shatter(g, e, p) {
    const P = e.P, c = e.c, q = FX.seg(p, 0, 0.8);
    for (let j = 0; j < 12; j++) {
      const an = j * 0.5236 + e.seed, v = (30 + (j % 3) * 12) * P.S, x = Math.round(P.x + Math.cos(an) * v * q), y = Math.round(P.y + Math.sin(an) * v * q + 40 * q * q);
      g.globalAlpha = 1 - q; g.fillStyle = j % 3 ? c : '#ffffff';
      g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 3, y + 1); g.lineTo(x - 1, y + 2); g.closePath(); g.fill();
    }
    FX.once(e, 'b', () => Explore.burst(P.x, P.y, 10, ['#ffffff', c], 60, 0.4));
    return { flash: p < 0.1 ? 0.15 * (1 - p / 0.1) : 0 };
  },
  // 漲潮：身前升起水幕
  tideHi(g, e, p) {
    const P = e.P, q = FX.seg(p, 0, 0.35), a = 1 - FX.seg(p, 0.6, 1), x0 = Math.round(P.x - P.h * 0.75), w = Math.round(P.h * 0.35);
    for (let x = x0; x < x0 + w; x += 2) {
      const hgt = Math.round(q * (P.h + 14) * (0.88 + 0.12 * FX.sea(x * 3, p * 4)));
      g.globalAlpha = 0.35 * a; g.fillStyle = '#4a90e0'; g.fillRect(x, 166 - hgt, 2, hgt);
      g.globalAlpha = 0.8 * a; g.fillStyle = '#e0f4ff'; g.fillRect(x, 166 - hgt, 2, 1);
    }
    if (p > 0.3) FX.once(e, 'sp', () => Explore.burst(x0 + w / 2, 166 - P.h, 10, ['#ffffff', '#80c0ff'], 40, 0.6, 80, 1));
  },
  // 退潮：周身冒出霞霧
  tideLo(g, e, p) {
    const P = e.P;
    for (let j = 0; j < 10; j++) {
      const q = FX.seg(p, j * 0.04, j * 0.04 + 0.7); if (q <= 0 || q >= 1) continue;
      const an = j * 0.628 + e.seed, R = P.h * (0.3 + 0.4 * q);
      g.globalAlpha = 0.3 * Math.sin(q * Math.PI); g.fillStyle = j % 2 ? '#f0b0d8' : '#ffd8e8';
      g.beginPath(); g.arc(P.x + Math.cos(an) * R, P.y + Math.sin(an) * R * 0.6, 3 + 6 * q, 0, Math.PI * 2); g.fill();
    }
  },
  // 分身：身邊冒出三個殘影
  clones(g, e, p) {
    const P = e.P, sz = Math.round(P.h * 0.6);   // 殘影小一點、淡一點，不要蓋滿戰場
    let spr = null; try { spr = Explore.enemySprite(e.id, Math.round(P.h / 2)); } catch (x) { Dbg.err(x); }
    if (!spr) return;
    const sil = Mfx39.sil(spr, '#a8d8ff');
    [[-P.h * 0.72, 3], [P.h * 0.62, -2], [P.h * 0.08, -P.h * 0.42]].forEach(([ox, oy], j) => {
      const q = FX.seg(p, j * 0.1, j * 0.1 + 0.35), a = Math.min(q, 1 - FX.seg(p, 0.7, 1)); if (a <= 0) return;
      const x = Math.round(P.x - sz / 2 + ox * 0.8), y = Math.round(P.y + P.h / 2 - sz + oy * 0.6);
      const qr = MonArt.padRect ? MonArt.padRect(spr, x, y, sz, sz) : [x, y, sz, sz];
      g.globalAlpha = 0.28 * a; g.drawImage(spr, 0, 0, spr.width, spr.height, qr[0], qr[1], qr[2], qr[3]);
      if (sil) { g.globalAlpha = 0.14 * a; g.drawImage(sil, 0, 0, sil.width, sil.height, qr[0], qr[1], qr[2], qr[3]); }
      if (q < 1) FX.ring(g, x + sz / 2, y + sz / 2, 4 + q * sz * 0.5, 1, '#e0f4ff', 1 - q);
    });
  },
  // 齒輪：從畫面外轉進身體
  gear(g, e, p) {
    const P = e.P, c = e.c, q = FX.seg(p, 0, 0.5), k = 1 - (1 - q) * (1 - q), a = 1 - FX.seg(p, 0.6, 0.85);
    if (a <= 0) return;
    const x = FX.lerp(330, P.x + P.h * 0.15, k), y = FX.lerp(P.y - P.h * 0.8, P.y - P.h * 0.1, k), R = 5 * P.S, rot = p * 14;
    g.globalAlpha = a; g.fillStyle = c;
    for (let j = 0; j < 8; j++) { const an = rot + j * Math.PI / 4; g.fillRect(Math.round(x + Math.cos(an) * R) - 1, Math.round(y + Math.sin(an) * R) - 1, 3, 3); }
    g.beginPath(); g.arc(x, y, R * 0.8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, y, R * 0.3, 0, Math.PI * 2); g.fill();
    if (q >= 1) FX.once(e, 'clk', () => Explore.burst(x, y, 12, ['#ffffff', '#ffe080', c], 55, 0.4));
  },
  // 凝聚劍意：小劍從四面往頭頂收攏（嚴格收在 HUD 下方，不飛出畫面上緣）
  focus(g, e, p) {
    const P = e.P, c = e.c, cx = Math.min(284, P.x), cy = Math.max(38, P.top - 2), a = 1 - FX.seg(p, 0.7, 1);
    const maxR = Math.min(34 * P.S, cy - 16, 312 - cx + 10);
    if (a > 0) for (let j = 0; j < 6; j++) {
      const q = FX.seg(p, j * 0.04, j * 0.04 + 0.5); if (q <= 0) continue;
      const an = j * Math.PI / 3 + e.seed, k = 1 - (1 - q) * (1 - q), R = FX.lerp(Math.max(16, maxR), 6, k), x = cx + Math.cos(an) * R, y = cy + Math.sin(an) * R * 0.48, c1 = Math.cos(an), s1 = Math.sin(an);
      FX.line(g, x, y, x + c1 * 6, y + s1 * 3.2, 1.5, '#ffffff', a);
      FX.line(g, x + c1 * 6, y + s1 * 3.2, x + c1 * 10, y + s1 * 5.4, 1.2, c, a * 0.75);
    }
    const s = FX.seg(p, 0.5, 0.9); if (s > 0 && s < 1) FX.star(g, cx, cy, 3 + s * 6, '#ffffff', 1 - s, 4);
  },
  // 魅惑、渡魂：隊員身上繞著紫光
  charm(g, e, p) {
    const m = e.mem; if (!m) return;
    const a = 1 - FX.seg(p, 0.75, 1);
    for (let j = 0; j < 10; j++) {
      const an = p * 9 + j * 0.628, R = (14 - p * 8) * (0.6 + 0.4 * (j % 2));
      g.globalAlpha = a * 0.9; g.fillStyle = j % 2 ? '#ff80c0' : (e.c || '#c060ff');
      g.fillRect(Math.round(m.x + Math.cos(an) * R), Math.round(m.y - 4 + Math.sin(an) * R * 0.5), 2, 2);
    }
    const h = FX.seg(p, 0.25, 1);
    if (h > 0 && h < 1) {
      const x = Math.round(m.x) - 2, y = Math.round(m.y - 20 - h * 10);
      g.globalAlpha = 1 - h; g.fillStyle = '#ff60a0';
      g.fillRect(x, y, 2, 1); g.fillRect(x + 3, y, 2, 1); g.fillRect(x - 1, y + 1, 7, 2); g.fillRect(x, y + 3, 5, 1); g.fillRect(x + 1, y + 4, 3, 1); g.fillRect(x + 2, y + 5, 1, 1);
    }
  },
  // 狂怒：腳下竄起火舌
  rage(g, e, p) {
    const P = e.P, c = e.c;
    for (let j = 0; j < 12; j++) {
      const q = FX.seg(p, (j % 4) * 0.08, (j % 4) * 0.08 + 0.5); if (q <= 0 || q >= 1) continue;
      const x = P.x - P.h * 0.45 + (j / 11) * P.h * 0.9, y = P.feet - q * P.h * 1.1;
      g.globalAlpha = 1 - q; g.fillStyle = j % 3 ? c : '#ffd060'; g.fillRect(Math.round(x), Math.round(y), 2, 4 + Math.round((1 - q) * 4));
    }
    const s = FX.seg(p, 0, 0.5); if (s < 1) FX.ring(g, P.x, P.y, P.h * (0.3 + 0.5 * s), 2 * (1 - s) + 0.5, c, 1 - s, 0.85);
  },
  // 其他特性發作：從身上盪開兩圈
  pulse(g, e, p) {
    const P = e.P, c = e.c;
    for (let k = 0; k < 2; k++) {
      const q = FX.seg(p, k * 0.15, k * 0.15 + 0.6); if (q <= 0 || q >= 1) continue;
      FX.ring(g, P.x, P.y, 6 + q * P.h * 1.1, 2.2 * (1 - q) + 0.4, k ? '#ffffff' : c, 1 - q, 0.8);
    }
    FX.once(e, 'b', () => Explore.burst(P.x, P.y, 10, ['#ffffff', c], 50, 0.5));
  },
  // 召喚：腳下的法陣＋光柱
  summon(g, e, p) {
    const P = e.P, c = e.c, fy = P.feet + 1, rx = P.h * 0.55, a = 1 - FX.seg(p, 0.65, 1), q = FX.seg(p, 0, 0.3);
    if (a <= 0) return;
    FX.ring(g, P.x, fy, rx * q, 1.5, c, a, 0.32);
    FX.ring(g, P.x, fy, rx * q * 0.65, 1, '#ffffff', a * 0.7, 0.32);
    for (let j = 0; j < 8; j++) {
      const an = p * 3 + j * Math.PI / 4;
      g.globalAlpha = a; g.fillStyle = j % 2 ? c : '#ffffff';
      g.fillRect(Math.round(P.x + Math.cos(an) * rx * q) - 1, Math.round(fy + Math.sin(an) * rx * q * 0.32) - 1, 2, 2);
    }
    const s = FX.seg(p, 0.15, 0.6);
    if (s > 0 && s < 1) { const w = Math.round(rx * 1.2 * (1 - s * 0.5)); g.globalAlpha = 0.45 * (1 - s); g.fillStyle = c; g.fillRect(Math.round(P.x - w / 2), Math.round(fy - P.h * 1.3), w, Math.round(P.h * 1.3)); }
    if (p > 0.3) FX.once(e, 'b', () => Explore.burst(P.x, P.y, 12, ['#ffffff', c], 45, 0.5));
  },
  // 開始蓄力：一圈紅光往身上收，再吼一聲盪開（半徑收在畫面內不剪裁）
  charge(g, e, p) {
    const P = e.P, c = '#ff3a20', q = FX.seg(p, 0, 0.55);
    const maxR = Math.min(P.h * 0.85, P.y - 14, 174 - P.y, 76);
    if (q < 1) FX.ring(g, P.x, P.y, FX.lerp(Math.max(24, maxR), Math.min(18, P.h * 0.25), q * q), 2.5 * q + 0.5, c, 0.9 * Math.sin(q * Math.PI) + 0.1, 0.78);
    const s = FX.seg(p, 0.5, 1);
    if (s > 0 && s < 1) { FX.ring(g, P.x, P.y, Math.min(24, P.h * 0.3) + s * Math.max(24, maxR * 0.95), 3 * (1 - s) + 0.5, '#ffffff', 1 - s, 0.7); FX.glow(g, P.x, P.y, Math.min(54, P.h * 0.55), c, 0.55 * (1 - s)); }
    if (p > 0.5) FX.once(e, 'roar', () => { Explore.shake = Math.max(Explore.shake || 0, 0.32); Explore.burst(P.x, P.y, 16, ['#ffffff', '#ff8060', c], 66, 0.5); });
    return { dark: 0.16 * Math.sin(Math.min(1, p / 0.6) * Math.PI) };
  },
  // 蓄起的力量、特性被打散
  fizzle(g, e, p) {
    const P = e.P, q = FX.seg(p, 0, 0.9);
    for (let j = 0; j < 14; j++) {
      const an = j * 0.4488 + e.seed, R = (6 + q * 28) * Math.min(1.5, P.S);
      const px = Math.round(P.x + Math.cos(an) * R), py = Math.round(P.y + Math.sin(an) * R * 0.75 - q * 5);
      if (px < 4 || px > 316 || py < 12 || py > 176) continue;
      g.globalAlpha = (1 - q) * 0.8; g.fillStyle = j % 2 ? '#a0a0a8' : '#e0d8d0';
      g.fillRect(px, py, 2, 2);
    }
  },
  // 被定住：頭上轉圈的星星（不蓋到頂端 HUD）
  stun(g, e, p) {
    const P = e.P, a = 1 - FX.seg(p, 0.75, 1), sy = Math.max(20, P.top - 10);
    for (let j = 0; j < 3; j++) { const an = p * 9 + j * 2.094; FX.star(g, P.x + Math.cos(an) * Math.min(18, 10 * P.S), sy + Math.sin(an) * 3, 3.4, '#ffe060', a * (0.65 + 0.35 * Math.sin(an)), 4); }
  },
  // 比武：對面的人回復、助陣
  fheal(g, e, p) {
    const P = e.P, a = 1 - FX.seg(p, 0.6, 1);
    FX.glow(g, P.x, P.y, P.h * 0.45, '#70ff90', 0.4 * a);
    for (let j = 0; j < 8; j++) {
      const q = FX.seg(p, j * 0.06, j * 0.06 + 0.6); if (q <= 0 || q >= 1) continue;
      g.globalAlpha = 1 - q; g.fillStyle = j % 2 ? '#b0ffc0' : '#ffffff';
      g.fillRect(Math.round(P.x - P.h * 0.3 + (j * 0.137 % 1) * P.h * 0.6), Math.round(P.y + P.h * 0.3 - q * P.h * 0.9), 2, 2);
    }
  },
  fbuff(g, e, p) {
    const P = e.P, q = FX.seg(p, 0, 0.6);
    if (q < 1) FX.ring(g, P.x, P.feet, P.h * (0.2 + 0.5 * q), 2 * (1 - q) + 0.5, '#ff6040', 1 - q, 0.35);
    for (let j = 0; j < 3; j++) {
      const s = FX.seg(p, j * 0.1, j * 0.1 + 0.6); if (s <= 0 || s >= 1) continue;
      const x = Math.round(P.x - 8 + j * 8), y = Math.round(P.y + 4 - s * 18);
      g.globalAlpha = 1 - s; g.fillStyle = '#ffb060'; g.fillRect(x, y, 1, 5); g.fillRect(x - 1, y + 1, 3, 1); g.fillRect(x - 2, y + 2, 5, 1);
    }
  },
  // 隊員身上的異狀：中毒冒紫泡、虛弱灰氣往下沉、封氣一圈藍色封印
  status(g, e, p) {
    const m = e.mem; if (!m) return;
    const a = 1 - FX.seg(p, 0.7, 1);
    if (e.sub === 'seal') {
      const q = FX.seg(p, 0, 0.35);
      FX.ring(g, m.x, m.y - 2, 4 + q * 7, 1.4, '#70c8ff', a, 0.9);
      FX.line(g, m.x - 5 * q, m.y - 7 * q - 2, m.x + 5 * q, m.y + 7 * q - 2, 1, '#d8f0ff', a);
      FX.line(g, m.x + 5 * q, m.y - 7 * q - 2, m.x - 5 * q, m.y + 7 * q - 2, 1, '#d8f0ff', a);
      return;
    }
    const weak = e.sub === 'weak';
    for (let j = 0; j < 7; j++) {
      const q = FX.seg(p, j * 0.07, j * 0.07 + 0.55); if (q <= 0 || q >= 1) continue;
      const x = Math.round(m.x - 8 + (j * 0.37 % 1) * 16), y = Math.round(weak ? m.y - 12 + q * 16 : m.y + 6 - q * 20), s = weak ? 2 : 1 + (j % 3);
      g.globalAlpha = a * (1 - q * 0.5); g.fillStyle = weak ? (j % 2 ? '#8090a0' : '#c0c8d0') : (j % 2 ? '#a060e0' : '#d8a8ff');
      g.fillRect(x, y, s, s);
    }
  },
  // 反震：一道光從頭目身上彈回出手的人
  reflect(g, e, p) {
    const P = e.P, m = e.mem; if (!m) return;
    const q = FX.seg(p, 0, 0.45), x = FX.lerp(P.x - P.h * 0.3, m.x, q), y = FX.lerp(P.y, m.y - 2, q);
    if (q < 1) { FX.line(g, FX.lerp(P.x - P.h * 0.3, m.x, Math.max(0, q - 0.3)), FX.lerp(P.y, m.y - 2, Math.max(0, q - 0.3)), x, y, 2, e.c, 0.6); FX.star(g, x, y, 3, '#ffffff', 1, 4); }
    else FX.once(e, 'b', () => Explore.burst(m.x, m.y - 2, 6, ['#ffffff', e.c], 40, 0.35));
  },
};

// ============================================================
//  掛上去
// ============================================================
(function () {
  if (typeof Explore === 'undefined') return;
  if (typeof VFX !== 'undefined') VFX.m39 = function (g, e, p) { Mfx39.raw = true; try { return Mfx39.fx(g, e, p); } catch (err) { return {}; } finally { Mfx39.raw = false; } };

  // 前搖：上一個人出手後要等一拍，下一個是妖物的話，在這一拍的最後一段做前搖（不改等待的長短）
  const bt0 = Layers.below('Explore.beat', 'v39mfx', Explore);
  if (bt0) Layers.add('Explore.beat', 'v39mfx', function (fn, ms) {
    try { if (typeof fn === 'function' && ms > 0 && Mfx39.live() && String(fn).indexOf('turnStep') >= 0) Mfx39.predict(ms); } catch (e) { Dbg.err(e); }
    return bt0.apply(this, arguments);
  }, Explore);
  // 誰在出手
  const eh0 = Layers.below('Explore.enemyHit', 'v39mfx', Explore);
  if (eh0) Layers.add('Explore.enemyHit', 'v39mfx', function (heavy, mul, i) {
    const r = Explore.run;
    if (!Mfx39.live(r) || !r.battle) return eh0.apply(this, arguments);
    const prev = Mfx39.cur; Mfx39.cur = { x: r.battle, heavy: !!heavy, i: i || 0 };
    try { return eh0.apply(this, arguments); } finally { Mfx39.cur = prev; }
  }, Explore);
  const aa0 = Layers.below('Explore.addAttack', 'v39mfx', Explore);
  if (aa0) Layers.add('Explore.addAttack', 'v39mfx', function (a) {
    const r = Explore.run;
    if (!Mfx39.live(r) || !r.battle || !a) return aa0.apply(this, arguments);
    const st = !!a.stun, prev = Mfx39.cur; Mfx39.cur = { x: a };
    try { return aa0.apply(this, arguments); }
    finally { Mfx39.cur = prev; try { Mfx39.wind.delete(a); if (st && r.battle) Mfx39.mechFx(r.battle, 'stun', { at: a }); } catch (e) { Dbg.err(e); } }
  }, Explore);
  // 挑中目標（閃不閃得過）就是出手的那一刻
  const dg0 = Layers.below('Explore.dodged', 'v39mfx', Explore);
  if (dg0) Layers.add('Explore.dodged', 'v39mfx', function (id, heavy) {
    const out = dg0.apply(this, arguments);
    try { const c = Mfx39.cur; if (c && !c.done && Mfx39.live()) { c.done = true; Mfx39.strike(c.x, id, !!(heavy || c.heavy), !!out, c.i || 0); } } catch (e) { Dbg.err(e); }
    return out;
  }, Explore);
  // 主將這一下：被定住、開始蓄力、蓄力被打散、重擊後的魅惑
  const em1 = Layers.below('Explore.enemyMain', 'v39mfx', Explore);
  if (em1) Layers.add('Explore.enemyMain', 'v39mfx', function () {
    const r = Explore.run, b = r && r.battle;
    if (!Mfx39.live(r) || !b) return em1.apply(this, arguments);
    const st = !!b.stun, ch = !!b.charging, cm = Mfx39.charmed(b);
    const out = em1.apply(this, arguments);
    try {
      Mfx39.wind.delete(b);
      if (r.battle === b) {
        if (st) { Mfx39.mechFx(b, 'stun', { c: '#ffe060' }); if (ch) Mfx39.mechFx(b, 'fizzle', { d: 0.1 }); }
        Mfx39.charmed(b).filter(k => !cm.includes(k)).forEach((k, j) => Mfx39.mechFx(b, 'charm', { to: k, d: 0.12 + j * 0.1 }));
      }
    } catch (e) { Dbg.err(e); }
    return out;
  }, Explore);
  // 回合結束：頭目特性發作
  const lg0 = Layers.below('Explore.log', 'v39mfx', Explore);
  if (lg0) Layers.add('Explore.log', 'v39mfx', function (text, cls) { if (Mfx39.cap) Mfx39.cap.push([text, cls]); return lg0.apply(this, arguments); }, Explore);
  const re0 = Layers.below('Explore.roundEnd', 'v39mfx', Explore);
  if (re0) Layers.add('Explore.roundEnd', 'v39mfx', function () {
    const r = Explore.run, b = r && r.battle;
    if (!Mfx39.live(r) || !b || r.over) return re0.apply(this, arguments);
    let s0 = null; try { s0 = Mfx39.snap(r, b); } catch (e) { Dbg.err(e); }
    Mfx39.cap = []; Mfx39.brewDrop = 0;
    try { return re0.apply(this, arguments); }
    finally { const logs = Mfx39.cap || []; Mfx39.cap = null; try { if (s0) Mfx39.diff(r, b, s0, logs); } catch (e) { Dbg.err(e); } }
  }, Explore);
  // 反震：打頭目的人被彈回一道光
  const he0 = Layers.below('Explore.hitEnemy', 'v39mfx', Explore);
  if (he0) Layers.add('Explore.hitEnemy', 'v39mfx', function (raw, crit, id) {
    const out = he0.apply(this, arguments);
    try { const r = Explore.run, b = r && r.battle; if (b && b.lastReflect > 0 && Mfx39.live(r) && r.party.includes(id)) Mfx39.mechFx(b, 'reflect', { to: id }); } catch (e) { Dbg.err(e); }
    return out;
  }, Explore);
  // 妖物讓隊員中毒、虛弱、封氣；回合結束毒性發作
  if (typeof Brew !== 'undefined' && Brew.inflict && Brew.tick) {
    const bi0 = Layers.below('Brew.inflict', 'v39mfx', Brew);
    Layers.add('Brew.inflict', 'v39mfx', function (src, elite, r, b) {
      const st = typeof ENEMY_STATUS !== 'undefined' ? ENEMY_STATUS[src] : null, t = Explore.anim && Explore.anim.hurt && Explore.anim.hurt.id;
      const was = st && t && b && b.mst && b.mst[t] ? b.mst[t][st] || 0 : 0;
      const out = bi0.apply(this, arguments);
      try { if (st && t && b && Mfx39.live(r) && b.mst && b.mst[t] && (b.mst[t][st] || 0) > was) Mfx39.mechFx(b, 'status', { to: t, sub: st, d: 0.12 }); } catch (e) { Dbg.err(e); }
      return out;
    }, Brew);
    const bk0 = Layers.below('Brew.tick', 'v39mfx', Brew);
    Layers.add('Brew.tick', 'v39mfx', function (r, b) {
      const p0 = r ? r.pool : 0, ps = b && b.mst ? Object.keys(b.mst).filter(id => b.mst[id].poison > 0) : [];
      const out = bk0.apply(this, arguments);
      try { if (Mfx39.live(r) && b) { Mfx39.brewDrop += Math.max(0, p0 - r.pool); ps.forEach((id, j) => Mfx39.mechFx(b, 'status', { to: id, sub: 'poison', d: j * 0.08 })); } } catch (e) { Dbg.err(e); }
      return out;
    }, Brew);
  }
  // 蓄力、破甲、比武對手的回復與助陣
  const ev0 = Explore.emit;
  Explore.emit = function (ev, data) {
    const out = ev0 ? ev0.apply(this, arguments) : undefined;
    try {
      const r = Explore.run, b = r && r.battle, d = data || {};
      if (b && Mfx39.live(r)) {
        if (ev === 'charge') Mfx39.mechFx(b, 'charge');
        else if (ev === 'break') Mfx39.mechFx(b, 'shatter');
        else if (d.foe && (ev === 'heal' || ev === 'buff')) { const u = b.order && b.order[b.oi], x = u && u.x ? u.x : b; Mfx39.mechFx(b, ev === 'heal' ? 'fheal' : 'fbuff', { at: x }); }
      }
    } catch (e) { Dbg.err(e); }
    return out;
  };
  // 預兆與蓄力的氣：畫在招式特效那一層的上面
  const df0 = Layers.below('Explore.drawFx', 'v39mfx', Explore);
  Layers.add('Explore.drawFx', 'v39mfx', function (g) {
    const out = df0 ? df0.apply(this, arguments) : undefined;
    if (Mfx39.live()) { Mfx39.raw = true; try { Mfx39.layer(g); } catch (e) { Dbg.err(e); } finally { Mfx39.raw = false; } }
    return out;
  }, Explore);
  // 畫身體：前搖往後縮、出手拉長、蓄力發抖發紅（只改這一張貼圖畫在哪、畫多大）
  const d0 = Layers.below('Explore.draw', 'v39mfx', Explore);
  if (!d0) return;
  Layers.add('Explore.draw', 'v39mfx', function (g) {
    const r = Explore.run, b = r && r.battle;
    if (!g || !b || !Mfx39.live(r)) return d0.apply(this, arguments);
    try { Mfx39.track(b); } catch (e) { Dbg.err(e); }
    const now = Mfx39.now(), T = new Map();
    try { for (const x of [b, ...(b.adds || [])]) { if (x !== b && !(x.hp > 0)) continue; const t = Mfx39.tf(x, now); if (t) T.set(x, t); } } catch (e) { Dbg.err(e); }
    if (!T.size || !Explore.enemySprite) return d0.apply(this, arguments);
    const es0 = Explore.enemySprite, tag = new Map(), own = Object.prototype.hasOwnProperty.call(g, 'drawImage'), di0 = g.drawImage;
    Explore.enemySprite = function (id) { const c = es0.apply(this, arguments); if (c) tag.set(c, id); return c; };
    g.drawImage = function (img) {
      if (!Mfx39.raw && arguments.length >= 9) {
        const id = tag.get(img);
        if (id !== undefined) {
          let tf = null;
          try { const u = MonArt.innerX ? MonArt.innerX(img, arguments[5], arguments[7]) : [arguments[5], arguments[7]]; const x = Mfx39.which(b, id, u[0], u[1]); tf = x && T.get(x); } catch (e) { Dbg.err(e); }
          if (tf) return Mfx39.paint(g, di0, arguments, tf);
        }
      }
      return di0.apply(this, arguments);
    };
    try { return d0.apply(this, arguments); }
    finally {
      Explore.enemySprite = es0;
      if (own) g.drawImage = di0; else delete g.drawImage;
    }
  }, Explore);
})();

;
// ===== [v43mon.js] 妖物細節材質與四態動作圖 =====
// ============================================================
//  v43：經典遊戲像素風・怪物精緻雕琢與四態動作點陣圖系統
//  ・完整維持遊戲原本的像素顆粒感（一般 24×24、精英 32×32、頭目 40×40，畫面精準 2 倍放大，
//    與夥伴角色像素完全一致，絕不走平滑寫實或柔霧噴槍風）
//  ・在經典像素網格內細膩雕琢材質紋理與仙俠韻味：
//    1. 石像（lavagolem / golem）：鑿石塊面、裂紋與光脈紋理
//    2. 殭屍王（zombieking）：保留原本圓潤可愛的古皇輪廓，細雕冕冠珠簾、龍袍刺繡與陰森鬼氣
//    3. 狐狸與走獸（blackfox / fox / skywolf / dog / rat / rabbit / tanuki / horse）：蓬鬆毛髮簇與鋸齒毛邊
//    4. 機關木像（colossus / puppet）：清晰木紋板塊、銅釘與球形關節縫隙（頭、肩、肘、腰、膝）
//    5. 劍靈（swordsoul / swordwisp / swordghost）：蒼白虛幻、下擺如煙消散的蒼虛靈韻
//    6. 鱗甲與水棲（xiadragon / emberwyrm / guiao / lizard / carp / eel）：交錯鱗片與古甲紋理
//    7. 羽翼與飛禽（luanbird / bird / crane / crow / bat / moth）：弧形柔軟層疊羽片與柔美長翎
//  ・完整四態經典遊戲像素動作點陣圖（idle / wind 蓄勢 / atk 出手 / hurt 受創）
//  （載入順序：index.html 中接在 v39mfx.js 之後）
// ============================================================

(function () {
  if (typeof MonPix === 'undefined' || typeof MonArt === 'undefined' || typeof MON_DRAW === 'undefined') return;

  // ---------- 1. 經典像素色階工具（離散階梯，不用平滑噴槍）----------
  const C43 = {
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    hex(c) {
      if (!c || c[0] !== '#') return [140, 140, 152];
      const n = parseInt(c.slice(1), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },
    rgb(r, g, b) {
      return '#' + [r, g, b].map(v => C43.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    },
    mix(a, b, t) {
      const A = C43.hex(a), B = C43.hex(b);
      t = C43.clamp(t, 0, 1);
      return C43.rgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
    },
    // 經典遊戲像素 4 階色相偏移（暗轉冷靛、亮轉暖玉）
    shade(c, amt) {
      const [r, g, b] = C43.hex(c);
      if (amt < 0) {
        const t = -amt;
        return C43.rgb(r * (1 - t * 0.85) + 10 * t, g * (1 - t * 0.80) + 12 * t, b * (1 - t * 0.60) + 28 * t);
      }
      const t = amt;
      return C43.rgb(r + (252 - r) * t * 0.88, g + (244 - g) * t * 0.84, b + (220 - b) * t * 0.72);
    },
    hash(s) {
      let h = 2166136261; s = String(s);
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    },
  };

  // ---------- 2. MonPix 姿態形變與材質紋理像素渲染器 ----------
  const proto = MonPix.prototype;

  proto.setPose = function (pose, frame) {
    this._pose = pose || 'idle';
    this._frame = frame || 0;
    return this;
  };

  // 柔和曲線段輔助（畫柔美弧形翅膀、捲尾、飄帶）
  proto.curve = function (x0, y0, cx, cy, x1, y1, thick, L, ns, steps = 10) {
    let px = x0, py = y0;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      const nx = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const ny = u * u * y0 + 2 * u * t * cy + t * t * y1;
      this.l(px, py, nx, ny, L, thick * (1 - t * 0.25), ns);
      px = nx; py = ny;
    }
    return this;
  };

  // 柔軟層疊羽翼輔助（弧形上拱→柔順下垂羽尾＋多層圓潤重疊羽片，不再僵硬水平！）
  proto.softWing = function (x0, y0, dir, span, drop, cMain, cEdge, cTip, arch = 0.45) {
    // 1. 優雅上拱並微垂羽尖的翅緣弧線
    const mx = x0 + dir * span * 0.48, my = y0 - span * arch + drop * 0.7;
    const tipX = x0 + dir * span, tipY = y0 + span * 0.08 + drop;
    this.curve(x0, y0, mx, my, tipX, tipY, 2.0, cMain, false, 9);
    // 2. 柔順重疊的長短飛羽（沿弧自然向下微彎展開）
    const feathers = 5;
    for (let i = 0; i < feathers; i++) {
      const u = 0.2 + (i / (feathers - 1)) * 0.78;
      const bx = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * tipX;
      const by = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * tipY;
      const flen = (2.4 + Math.sin(u * Math.PI * 0.85) * 3.1) * (span / 9.5);
      const ang = (dir < 0 ? 2.15 : 0.99) + (u - 0.45) * (dir < 0 ? -0.55 : 0.55);
      const ex = bx + Math.cos(ang) * flen, ey = by + Math.sin(ang) * flen;
      this.l(bx, by, ex, ey, i % 2 ? cMain : cEdge, 1.5);
      if (cTip && i >= 2) this.e(ex, ey, 0.85, 0.85, cTip, true);
    }
    // 3. 內層柔軟覆羽
    this.e(x0 + dir * span * 0.34, y0 - span * arch * 0.2 + drop * 0.4, span * 0.25, 2.1, cMain);
    this.e(x0 + dir * span * 0.56, y0 + 0.3 + drop * 0.55, span * 0.22, 1.8, cEdge);
    return this;
  };

  function warpCoord(self, x, y) {
    const p = self._pose;
    if (!p || p === 'idle') return [x, y];
    const cx = 12, cy = 19, dy = y - cy;
    if (p === 'wind') return [cx + (x - cx) * 0.91 + 1.55 - dy * 0.11, cy + dy * 0.92 + 0.75];
    if (p === 'atk')  return [cx + (x - cx) * 1.08 - 2.1 + dy * 0.16, cy + dy * 0.94 + 0.35];
    if (p === 'hurt') return [cx + (x - cx) * 0.93 + 1.8 - dy * 0.15, cy + dy * 0.97 - 0.35];
    return [x, y];
  }

  const origE = proto.e, origR = proto.r, origL = proto.l, origT = proto.t, origD = proto.d;
  proto.e = function (cx, cy, rx, ry, L, ns) {
    if (!this._pose || this._pose === 'idle') return origE.call(this, cx, cy, rx, ry, L, ns);
    const [nx, ny] = warpCoord(this, cx, cy);
    return origE.call(this, nx, ny, rx * (this._pose === 'atk' ? 1.06 : 0.94), ry, L, ns);
  };
  proto.r = function (x, y, w, h, L, ns) {
    if (!this._pose || this._pose === 'idle') return origR.call(this, x, y, w, h, L, ns);
    const [nx, ny] = warpCoord(this, x + w / 2, y + h / 2);
    return origR.call(this, nx - w / 2, ny - h / 2, w, h, L, ns);
  };
  proto.l = function (x1, y1, x2, y2, L, t = 1, ns) {
    if (!this._pose || this._pose === 'idle') return origL.call(this, x1, y1, x2, y2, L, t, ns);
    const [a1, b1] = warpCoord(this, x1, y1), [a2, b2] = warpCoord(this, x2, y2);
    return origL.call(this, a1, b1, a2, b2, L, t, ns);
  };
  proto.t = function (x1, y1, x2, y2, x3, y3, L, ns) {
    if (!this._pose || this._pose === 'idle') return origT.call(this, x1, y1, x2, y2, x3, y3, L, ns);
    const [a1, b1] = warpCoord(this, x1, y1), [a2, b2] = warpCoord(this, x2, y2), [a3, b3] = warpCoord(this, x3, y3);
    return origT.call(this, a1, b1, a2, b2, a3, b3, L, ns);
  };
  proto.d = function (x, y, L, w = 1, h = 1) {
    if (!this._pose || this._pose === 'idle') return origD.call(this, x, y, L, w, h);
    const [nx, ny] = warpCoord(this, x + w / 2, y + h / 2);
    return origD.call(this, nx - w / 2, ny - h / 2, L, w, h);
  };

  // 材質分類（在經典像素網格內自動注入對應的像素材質刻紋！）
  const MAT = {
    wood:     { boss_colossus: 1, wood_soldier: 1, wood_golem: 1, astrolabe: 1, clockturtle: 1, drum: 1 },
    stone:    { boss_lavagolem: 1, golem: 1, turtle: 1 },
    fur:      { ninetail: 1, fox: 1, boss_skywolf: 1, dog: 1, tiangou: 1, rat: 1, rabbit: 1, tanuki: 1, horse: 1, snowqueen: 1 },
    feather:  { phoenix: 1, bird: 1, crane: 1, crow: 1, moth: 1, bat: 1 },
    scale:    { dragon: 1, emberwyrm: 1, lizard: 1, carp: 1, eel: 1, whale: 1, bug: 1, scorpion: 1, crab: 1, angler: 1 },
    ethereal: { swordsman: 1, swordwisp: 1, ghost: 1, wisp: 1, cloud: 1, shard: 1, jelly: 1, ferry: 1, mirror: 1, voidmirror: 1, fin_past: 1, fin_now: 1, fin_next: 1 },
    ruin:     { fin_keeper: 1 },
  };
  MonArt.MAT43 = MAT;   // v57：新造型要加材質時用
  function materialOf(id, form, tags) {
    if (MAT.ruin[form]) return 'ruin';
    if (id === 'puppet' || id === 'chimepuppet' || id === 'echopuppet' || id === 'gearspider' || MAT.wood[form]) return 'wood';
    if (MAT.ethereal[form]) return 'ethereal';
    if (MAT.fur[form]) return 'fur';
    if (MAT.feather[form]) return 'feather';
    if (MAT.scale[form]) return 'scale';
    if (MAT.stone[form] || tags.includes('stone')) return 'stone';
    return 'cloth';
  }

  // 一道褶線：深色的溝，右邊緊跟著一條受光的稜（衣褶、毛流、皮膚的褶皺都用這個）
  proto.fold = function (x0, y0, cx, cy, x1, y1, L, w = 0.3) {
    this.curve(x0 + 0.34, y0, cx + 0.34, cy, x1 + 0.34, y1, w, L + '+', true, 14);
    this.curve(x0, y0, cx, cy, x1, y1, w, L + '-', true, 14);
    return this;
  };

  // v178：頭目待機、蓄力時的循環動作。一輪 IDLE 格（格號 100 起），畫的時候 MonArt.LP 是這一格在一輪裡的位置（0～1），
  // 不是循環格（圖鑑、出手、受傷）就是 null。wv(o, k)：一輪起伏 k 次的波，o 錯開多少；不是循環格一律 0，圖鑑的樣子不變
  MonArt.IDLE = 20; MonArt.LOOP = 2.4; MonArt.LP = null;
  MonArt.wv = (o = 0, k = 1) => (MonArt.LP == null ? 0 : Math.sin(Math.PI * 2 * (k * MonArt.LP + o)));

  // v177：把一隻的格子當成浮雕，回傳每一格受光多少（0～1），給頭目上明暗用
  MonArt.relief = function (P) {
    const S = P.S, N = S * S, g = P.g, D1 = new Float32Array(N), D2 = new Float32Array(N), H = new Float32Array(N), out = new Float32Array(N);
    const pass = (D, ok) => {
      const at = (i, x, y, w) => (x < 0 || y < 0 || x >= S || y >= S ? w : ok(i, y * S + x) ? D[y * S + x] + w : w * 0.6);
      for (let i = 0; i < N; i++) D[i] = g[i] ? 99 : 0;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x; if (g[i]) D[i] = Math.min(D[i], at(i, x - 1, y, 1), at(i, x, y - 1, 1), at(i, x - 1, y - 1, 1.4), at(i, x + 1, y - 1, 1.4)); }
      for (let y = S - 1; y >= 0; y--) for (let x = S - 1; x >= 0; x--) { const i = y * S + x; if (g[i]) D[i] = Math.min(D[i], at(i, x + 1, y, 1), at(i, x, y + 1, 1), at(i, x + 1, y + 1, 1.4), at(i, x - 1, y + 1, 1.4)); }
    };
    pass(D1, (a, b) => !!g[b] && (g[b].L === g[a].L || g[b].ns || g[a].ns));   // 同一塊顏色
    pass(D2, (a, b) => !!g[b]);                                                // 整個身體
    const dome = (d, R) => { const q = 1 - Math.min(d, R) / R; return Math.sqrt(1 - q * q) * R; }, R2 = Math.max(8, S * 0.16);
    for (let i = 0; i < N; i++) if (g[i]) H[i] = dome(D1[i], 5) * 0.55 + dome(D2[i], R2) * 0.38;   // 只鼓一點點：2D 像素圖要平，亮暗集中在邊緣
    for (let n = 0; n < 2; n++) {   // 抹平一點，分界線才是順的弧
      const T = H.slice();
      for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (g[i]) H[i] = (T[i] * 4 + (T[i - 1] + T[i + 1] + T[i - S] + T[i + S]) * 2 + T[i - S - 1] + T[i - S + 1] + T[i + S - 1] + T[i + S + 1]) / 16; }
    }
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x; if (!g[i]) continue;
      const nx = (H[i - 1] - H[i + 1]) / 2, ny = (H[i - S] - H[i + S]) / 2;
      out[i] = (-0.46 * nx - 0.68 * ny + 0.57) / Math.sqrt(nx * nx + ny * ny + 1);
    }
    return out;
  };

  // 經典遊戲像素渲染：清晰 4 階明暗＋針對石頭／木頭／毛髮／羽毛／鱗片／蒼虛靈體／破碎毀滅的細緻像素紋理！
  proto.render = function (pal, opts = {}) {
    const S = this.S, c = PX.canvas(S, S), g = c.getContext('2d');
    const base = (L) => pal[L] || MonArt.derive(pal, L);
    const cool = (h) => { const [r, , b] = C43.hex(h); return r > b + 24 ? '#4a1030' : '#1a1248'; };   // 陰影往哪邊偏：暖色偏酒紅，冷色偏靛藍，黃、橘才不會變灰
    // 「a-」「a+」是 a 的暗一階、亮一階，畫衣褶和毛流用
    const col = (L) => (L.length < 2 ? base(L) : L[1] === '-' ? C43.mix(C43.shade(base(L[0]), -0.34), cool(base(L[0])), 0.2) : C43.mix(base(L[0]), C43.hex(base(L[0]))[0] > C43.hex(base(L[0]))[2] + 24 ? '#ffb890' : '#a8b8ff', 0.26));
    const filled = (x, y) => !!this.at(x, y);
    const boss = !!opts.boss;
    const form = opts.form || '';
    const mat = opts.mat || 'cloth';
    const auraHex = opts.auraHex || '#a8c8ff';
    const isTimeWraith = (form === 'fin_past' || form === 'fin_now' || form === 'fin_next');
    const isSwordSpirit = (form === 'swordsman' || form === 'swordwisp' || form === 'ghost' || isTimeWraith);
    const isFerry = (form === 'ferry');
    const isRuin = (mat === 'ruin');

    const lumOf = (h) => { const [r, gr, b] = C43.hex(h); return (0.299 * r + 0.587 * gr + 0.114 * b) / 255; };
    // v177：妖物圖（有 form 的）一律改用同一套畫法：光從左上來，每一塊顏色照自己的厚薄分出亮、中、暗；
    // 一般妖物（格子少）不再鋪整片的毛、磚、木紋格子，只留幾道淡淡的紋路，不然整隻看起來一片雜點
    const mon = !!form, small = mon && this.k < 1.95;
    const same = (x, y, L) => { const q = this.at(x, y); return !!q && q.L === L; };
    const toneAt = (x, y, L) => {
      let u = 0, v = 0;
      while (u < 14 && same(Math.round(x - 0.55 * (u + 1)), y - u - 1, L)) u++;
      while (v < 14 && same(Math.round(x + 0.55 * (v + 1)), y + v + 1, L)) v++;
      const n = u + v + 1, t = (u + 0.5) / n;
      if (n === 1) return !filled(x, y - 1) ? 1 : !filled(x, y + 1) ? -1 : 0;
      if (n === 2) return u ? -1 : 1;
      if (n === 3) return 1 - u;
      if (n >= 7 && u === 0) return 2;
      return t < 0.3 ? 1 : t < 0.64 ? 0 : t < 0.88 || n < 6 ? -1 : -2;
    };

    let x0 = S, x1 = 0, y0 = S, y1 = 0;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (this.at(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    const bw = Math.max(1, x1 - x0), bh = Math.max(1, y1 - y0);
    // v177：頭目格子多，照形狀鼓起來的方向打光：先算每一格離自己那一塊邊緣、離整個身體邊緣多遠，
    // 當成厚度，再看斜面朝不朝左上的光，亮暗的分界就會順著身體的弧線走
    const lit = mon && !small ? MonArt.relief(this) : null;
    // 石頭的稜面：一塊一塊大小不一的不規則石塊，不是一排一排的磚
    const facet = (x, y) => {
      let a = 99, b = 99, id = 0; const gx = Math.floor(x / 8), gy = Math.floor(y / 7);
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = gx + i, cy = gy + j, h = ((cx * 73 + cy * 151 + cx * cy * 31) % 97 + 97) % 97;
        const q = Math.hypot(x - (cx * 8 + 1 + h % 7), y - (cy * 7 + 1 + (h * 5) % 6));
        if (q < a) { b = a; a = q; id = h; } else if (q < b) b = q;
      }
      return { edge: b - a, id };
    };

    // 1. 畫主體像素（純淨離散像素階梯＋細緻材質像素雕琢）
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const p = this.at(x, y); if (!p) continue;
      let hex = col(p.L);
      const relY = (y - y0) / bh, relX = (x - x0) / bw;

      // 劍靈／時空三砂衛／幽靈／擺渡人下擺「蒼虛感」：僅於最底端極微幅抖動（不破壞輪廓清晰度）
      if ((isSwordSpirit || isFerry) && relY > (isTimeWraith ? 0.84 : 0.88)) {
        const start = isTimeWraith ? 0.84 : 0.88;
        const fade = (relY - start) / (1 - start);
        const onEdge = !filled(x - 1, y) || !filled(x + 1, y) || !filled(x, y - 1) || !filled(x, y + 1);
        if (!onEdge && fade > 0.65 && ((x + y) % 2 === 0)) continue;
      }

      if (!p.ns && hex) {
        const up = !filled(x, y - 1), lt = !filled(x - 1, y), dn = !filled(x, y + 1), rt = !filled(x + 1, y);
        const dn2 = !filled(x, y + 2), rt2 = !filled(x + 2, y);
        const pUp = this.at(x, y - 1), pDn = this.at(x, y + 1), pRt = this.at(x + 1, y);
        const seamTop = pUp && pUp.L !== p.L && !pUp.ns;
        const seamRt = pRt && pRt.L !== p.L && !pRt.ns;

        let step = 0; // -2 深暗, -1 暗, 0 原色, +1 亮, +2 高光
        if ((up || lt) && !(dn && rt)) step = (up && lt) ? 2 : 1;
        else if (dn || rt) step = (dn && rt) ? -2 : -1;
        else if (dn2 || rt2) step = -1;
        else if (seamTop || seamRt) step = -1;
        if (small) {
          step = toneAt(x, y, p.L);
          if (rt && !lt && step > -1) step--;              // 右緣背光
          if (lt && !rt && !dn && step < 1) step++;        // 左緣受光
          if (seamTop && step > -1) step = -1;             // 上面那一塊落下來的影子
        }

        if (lit) {
          let v = lit[y * S + x] - 0.10 * (relY - 0.5);
          if (mat === 'fur') v += (((x * 2 + y) % 5) / 4 - 0.5) * 0.13;             // 毛：亮暗交界處帶一點毛尖，中間乾淨
          else if (mat === 'feather') v += (((x + y * 2) % 4) / 3 - 0.5) * 0.04;
          step = v > 0.95 ? 2 : v > 0.78 ? 1 : v > 0.34 ? 0 : v > 0.02 ? -1 : -2;
          if (seamTop && step > -1) step--;                                          // 上面那一塊壓下來的影子
          else if (up && lt && step < 2) step++;
          if (mat === 'stone') { const q = facet(x, y); if (q.edge < 0.8) step = Math.max(-2, step - 1); else if (q.id % 5 === 0 && step < 1) step++; else if (q.id % 7 === 1 && step > -1) step--; }
          else if (mat === 'ruin') { if ((x * 3 + y * 2) % 29 === 0) step = -2; else if ((x * 3 + y * 2) % 29 === 3 && step >= 0) step = 2; }
          else if (mat === 'wood') { if ((y + (Math.sin(x * 0.35) * 1.6 | 0)) % 7 === 0 && step > -2) step--; }
          else if (mat === 'scale') { const w = (x + ((y >> 2) & 1) * 3) % 6 - 2.5, e = 3 - Math.round(w * w / 2.6); if ((y & 3) === Math.max(0, e) && step > -2) step--; }
          else if (mat === 'ethereal' && relY > 0.6) hex = C43.mix(hex, auraHex, (relY - 0.6) * (isFerry ? 0.35 : 0.6));
        }
        // —— 依材質雕琢經典遊戲像素紋理（1px 精準刻畫，乾淨俐落絕不雜亂！）——
        if (lit) { /* 上面已經上好 */ } else if (small) {
          if (mat === 'stone' || mat === 'ruin') { if ((x * 2 + y * 3) % 23 === 0 && step > -2) step -= 1; }
          else if (mat === 'wood') { if ((y + ((x / 7) | 0) * 2) % 5 === 0 && x % 7 !== 0 && step === 0) step = -1; }
          else if (mat === 'fur') { if (step === 0 && (x + y * 2) % 7 === 0 && (y % 2)) step = -1; }
          else if (mat === 'scale') { if (step === 0 && (x + (y & 1) * 2) % 4 === 0) step = 1; }
          else if (mat === 'ethereal') { if (relY > 0.62) hex = C43.mix(hex, auraHex, (relY - 0.62) * 0.7); }
        } else if (mat === 'stone') {
          const hSeam = (y % 5 === 1) && ((x + (y / 5 | 0) * 3) % 6 < 4);
          const vSeam = (x % 6 === ((y / 5 | 0) % 2 ? 2 : 5)) && (y % 5 > 1);
          const crack = ((x * 2 + y * 3) % 17 === 0) || ((x * 3 - y * 2 + 64) % 21 === 0);
          const bevel = ((x * 2 + (y - 1) * 3) % 17 === 0) || ((y % 5 === 2) && ((x + (y / 5 | 0) * 3) % 6 < 3));
          if (crack) step = -2;
          else if (hSeam || vSeam) step = Math.max(-2, step - 1);
          else if (bevel && step >= 0) step = Math.min(2, step + 1);
        } else if (mat === 'ruin') {
          // 沙漏之靈「破碎、毀滅感」：銳利斷裂裂縫＋金白崩解亮稜！
          const diag1 = ((x * 3 + y * 2) % 13 === 0);
          const diag2 = ((x * 2 - y * 3 + 70) % 17 === 0);
          if (diag1 || diag2) { step = -2; hex = C43.mix(hex, '#100818', 0.55); }
          else if (((x * 3 + (y - 1) * 2) % 13 === 0) && relY > 0.18 && relY < 0.85) { hex = C43.mix(hex, '#ffe898', 0.48); step = 2; }
        } else if (mat === 'wood') {
          const plank = (y % 6 === 0) && (relY > 0.14 && relY < 0.88);
          const grainDark = (x % 4 === 0) && ((y + (x >> 2)) % 5 !== 0);
          const grainLight = (x % 4 === 2) && ((y + (x >> 1)) % 4 === 1);
          if (plank) step = Math.max(-2, step - 1);
          else if (grainDark && step === 0) step = -1;
          else if (grainLight && step >= 0) step = Math.min(2, step + 1);
        } else if (mat === 'fur') {
          const isPale = p.L === 'w' || p.L === 'c';
          if (!isPale) {
            const band = ((x + Math.floor(y * 0.6)) % 5);
            const furHigh = (band === 0 || band === 1) && (y % 3 === 0) && relY < 0.58 && !dn;
            const furFold = (band === 3) && (y % 3 === 2) && relY > 0.36 && relY < 0.84;
            if (furHigh && step >= 0) step = Math.min(2, step + 1);
            else if (furFold && step === 0) step = -1;
          } else {
            if ((up || lt) && step < 2) step = 2;
            else if (dn && step === 0) step = -1;
          }
        } else if (mat === 'feather') {
          const row = y % 3;
          const colShift = (x + ((y / 3) | 0) * 2) % 4;
          if (row === 0 && (colShift === 0 || colShift === 1) && step >= 0) step = Math.min(2, step + 1);
          else if (row === 2 && colShift === 2 && step <= 0) step = Math.max(-2, step - 1);
        } else if (mat === 'scale') {
          const sx = (x + (y & 1) * 2) % 4, sy = y % 2;
          if (sy === 0 && sx === 0 && step >= 0) step = Math.min(2, step + 1);
          else if (sy === 1 && sx === 2) step = Math.max(-2, step - 1);
        } else if (mat === 'ethereal') {
          const startFade = isFerry ? 0.62 : (isTimeWraith ? 0.48 : 0.54);
          if (relY > startFade && ((x + y) % 2 === 0)) hex = C43.mix(hex, auraHex, isFerry ? 0.18 : (isTimeWraith ? 0.24 : 0.20));
          if (!isFerry && (up || lt) && !(dn && rt)) step = Math.min(2, step + 1);
          else if (dn && relY > 0.72 && step < -1) step = -1;
        }

        if (mon) {   // 亮的往暖、暗的往靛紫偏，不是單純加白加黑
          if (step > 0 && lit && lumOf(hex) < 0.24) hex = C43.mix(C43.shade(hex, step * 0.05), auraHex, step * 0.11);   // 很黑的皮毛：亮面帶自己的靈光色，不要變成灰的
          else if (lit) hex = step === 2 ? C43.mix(C43.shade(hex, 0.2), '#fff0c8', 0.09) : step === 1 ? C43.mix(C43.shade(hex, 0.1), '#fff0c8', 0.04) : step === -1 ? C43.mix(C43.shade(hex, -0.14), cool(hex), 0.1) : step === -2 ? C43.mix(C43.shade(hex, -0.25), cool(hex), 0.16) : hex;   // 頭目：明暗差小一點，不要像立體模型
          else if (step === 2) hex = C43.mix(C43.shade(hex, 0.28), '#fff0c8', 0.12);
          else if (step === 1) hex = C43.mix(C43.shade(hex, 0.13), '#fff0c8', 0.05);
          else if (step === -1) hex = C43.mix(C43.shade(hex, -0.18), cool(hex), 0.12);
          else if (step === -2) hex = C43.mix(C43.shade(hex, -0.34), cool(hex), 0.2);
        } else if (step === 2) hex = C43.shade(hex, 0.34);
        else if (step === 1) hex = C43.shade(hex, 0.17);
        else if (step === -1) hex = C43.shade(hex, -0.22);
        else if (step === -2) hex = C43.shade(hex, -0.40);
      }

      g.fillStyle = hex || '#ff00ff';
      g.fillRect(x, y, 1, 1);
    }

    // 2. 經典遊戲像素 1px 輪廓描邊（維持高對比深色墨線，絕不把魂系／火焰／鬼魅描邊洗成淺灰！）
    let outBase = pal.o || '#14101a';
    if (lumOf(outBase) > 0.18) outBase = C43.shade(outBase, -0.58);
    const isGlowType = (form === 'wisp' || form === 'swordwisp' || form === 'cloud' || isSwordSpirit || mat === 'ethereal');
    const outCol = isGlowType ? C43.mix(outBase, C43.shade(auraHex, -0.55), 0.24) : outBase;
    g.fillStyle = outCol;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (this.at(x, y)) continue;
      if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) {
        if (isRuin && ((x * 5 + y * 7) % 29 === 0)) continue; // 沙漏之靈外框微帶崩缺感
        if (mon) {   // v177：描邊帶一點旁邊那塊的顏色（跟人物同一種描法），受光的左上淡一點、右下深一點
          const q = this.at(x, y + 1) || this.at(x + 1, y) || this.at(x - 1, y) || this.at(x, y - 1);
          const lit = !!(this.at(x, y + 1) || this.at(x + 1, y)) && !this.at(x, y - 1) && !this.at(x - 1, y);
          const h0 = q && col(q.L);
          g.fillStyle = h0 ? C43.mix(outCol, C43.shade(h0, -0.72), lit ? 0.62 : 0.38) : outCol;
        }
        g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  };

  // ---------- 3. 針對 7 項重點細修的經典遊戲像素造型 ----------
  Object.assign(MON_DRAW, {
    // 1. 熔岩石魔／礦石王（維持原厚實巨像大輪廓＋新增黑曜尖刺護甲、臂刺與深裂熔岩紋！）
    boss_lavagolem(P, f) {
      const b = f ? 0.5 : 0;
      P.r(6.2, 16.8, 4.2, 6.4, 'b').r(13.6, 16.8, 4.2, 6.4, 'b');
      P.l(8.2, 17.6, 7.6, 22, 'w', 0.65, true).l(15.8, 17.6, 16.4, 22, 'w', 0.65, true);
      P.e(12, 13.2 + b, 6.6, 5.2, 'a').r(6.2, 11.4 + b, 11.6, 6.2, 'a');
      // 胸腹鑿石斷裂紋＋深裂火縫
      P.l(7.2, 10.2 + b, 9.6, 11.4 + b, 'o', 0.75).l(16.8, 10.2 + b, 14.4, 11.4 + b, 'o', 0.75);
      P.l(7, 15.8 + b, 10.2, 14.8 + b, 'o', 0.75).l(17, 15.8 + b, 13.8, 14.8 + b, 'o', 0.75);
      // 圓厚石肩＋雙排黑曜刺甲＆熾熱岩刺！
      P.e(4.8, 10.6 + b, 3, 2.8, 'a').e(19.2, 10.6 + b, 3, 2.8, 'a');
      P.t(3.2, 8.6 + b, 4.6, 4.8 - (f ? 0.6 : 0), 6.2, 8.6 + b, 'w');
      P.t(17.8, 8.6 + b, 19.4, 4.8 - (f ? 0 : 0.6), 20.8, 8.6 + b, 'w');
      P.t(2.6, 9.6 + b, 0.8, 7.6 + b, 3.8, 11.2 + b, 'b').t(21.4, 9.6 + b, 23.2, 7.6 + b, 20.2, 11.2 + b, 'b'); // 肩側尖刺甲
      P.t(6.4, 8.8 + b, 7.4, 6.2 + b, 8.6, 8.8 + b, 'b').t(17.6, 8.8 + b, 16.6, 6.2 + b, 15.4, 8.8 + b, 'b');   // 領口岩刺
      P.r(2.2, 11.6 + b, 3.6, 7.4, 'a').e(3.8, 19 + b, 2.3, 2, 'b');
      P.r(18.2, 11.6 + b, 3.6, 7.4, 'a').e(20.2, 19 + b, 2.3, 2, 'b');
      // 雙臂外側岩刺護臂＋手臂裂痕
      P.t(2.4, 13.8 + b, 0.8, 13.2 + b, 2.4, 15.6 + b, 'w').t(21.6, 13.8 + b, 23.2, 13.2 + b, 21.6, 15.6 + b, 'w');
      P.l(2.6, 16 + b, 5.4, 15 + b, 'w', 0.55, true).l(18.6, 15 + b, 21.4, 16 + b, 'w', 0.55, true);
      P.e(12, 13.4 + b, 2.3, 2.2, 'w').e(12, 13.4 + b, 1.2, 1.2, 'e', true);
      P.l(9.8, 12 + b, 6.8, 10.6 + b, 'w', 0.65, true).l(14.2, 12 + b, 17.2, 10.6 + b, 'w', 0.65, true);
      P.l(10.6, 15 + b, 8.8, 16.8 + b, 'w', 0.55, true).l(13.4, 15 + b, 15.2, 16.8 + b, 'w', 0.55, true);
      P.l(12, 15.6 + b, 12, 17.4 + b, 'w', 0.6, true);
      P.e(12, 6.6 + b, 3.4, 2.9, 'a').t(8.8, 5.4 + b, 7.8, 2.6 + b, 10.2, 4.6 + b, 'b').t(15.2, 5.4 + b, 16.2, 2.6 + b, 13.8, 4.6 + b, 'b');
      P.l(11.6, 4.2 + b, 12.2, 5.8 + b, 'w', 0.55, true); // 額間裂痕
      P.d(9.8, 6 + b, 'e', 1.5, 1.1).d(12.7, 6 + b, 'e', 1.5, 1.1);
    },

    // 2. 殭屍王（維持圓潤可愛 Q 版古皇輪廓＋補上經典眉心垂掛鎮屍黃符、飄浮雙符咒與龍帶玉扣！）
    king(P, f) {
      const s = f ? 0.6 : 0;
      P.t(5.2, 23.2, 12, 10, 18.8, 23.2, 'r').r(6, 21.8, 12, 1.6, 'R');
      P.r(11.3, 11, 1.4, 12.2, 'h').r(7.2, 16.8, 9.6, 1.2, 'h');
      P.e(12, 17.4, 1.4, 1.2, 't').d(11.6, 17, 'h', 0.8, 0.8); // 龍袍玉帶扣
      P.d(8.4, 21.4, 'h', 0.9, 0.9).d(14.7, 21.4, 'h', 0.9, 0.9); // 袍腳金繡紋
      P.e(7.4, 12.6, 2.5, 2.1, 'h').e(16.6, 12.6, 2.5, 2.1, 'h');
      P.l(6.6, 13.4, 2.4, 16.6 + s, 'r', 2.4).l(17.4, 13.4, 21.6, 16.6 - s, 'r', 2.4);
      P.d(3, 15.8 + s, 'h', 1.1, 1.8).d(19.9, 15.8 - s, 'h', 1.1, 1.8);
      P.d(1.2, 16.6 + s, 's', 1.8, 1.5).d(21, 16.6 - s, 's', 1.8, 1.5);
      P.e(12, 8.2, 3.6, 3.3, 's');
      P.d(9.4, 8, 'e', 1.4, 1.2).d(13.2, 8, 'e', 1.4, 1.2);
      P.d(8.8, 9.6, 't', 0.9, 0.8).d(14.3, 9.6, 't', 0.9, 0.8);
      // 圓潤古皇平天冠＋帽簷垂珠＋標誌性「眉心垂掛鎮屍黃符」（細長不遮雙眼，紅硃砂符文清晰！）
      P.r(7, 3.6, 10, 1.8, 'h').e(12, 2.8, 3.2, 1.6, 'h').r(11.2, 1.2, 1.6, 3.2, 't');
      P.r(11.1, 5.0, 1.8, 4.4, 'h').l(12, 5.6, 12, 8.6, 't', 0.65, true).d(11.4, 6.5, 't', 1.2, 0.5);
      for (const bx of [7.8, 9.3, 14.7, 16.2]) P.l(bx, 5.4, bx, 7.6, 't', 0.55, true);
      // 兩張飄浮護身黃紙符咒（隨呼吸微浮，強化殭屍王道術氛圍！）
      P.r(2.2, 7.2 + s, 1.8, 3.4, 'h').l(3.1, 7.8 + s, 3.1, 10 + s, 't', 0.55, true);
      P.r(20, 7.6 - s, 1.8, 3.4, 'h').l(20.9, 8.2 - s, 20.9, 10.4 - s, 't', 0.55, true);
    },

    // 3. 玄尾妖狐（蓬鬆飽滿九條弧形毛尾＋毛茸茸厚實毛領與頰毛＋靈火尾尖！）
    ninetail(P, f) {
      const s = f ? 0.6 : 0;
      // 七至九條飽滿彎曲蓬鬆大狐尾（粗軟弧尾＋毛絨末梢＋靈火亮點，立體蓬鬆不細瘦！）
      for (let i = 0; i < 7; i++) {
        const u = i / 6;
        const a = (-156 + u * 144) * Math.PI / 180;
        const len = 8.8 + (i % 2 ? 1.8 : 0.4) + (i === 3 ? 1.2 : 0);
        const bx = 13.4, by = 14.8;
        const cx = bx + Math.cos(a - 0.16) * len * 0.56, cy = by + Math.sin(a - 0.16) * len * 0.56;
        const tx = bx + Math.cos(a) * len, ty = by + Math.sin(a) * len - (i % 2 ? s : 0);
        P.curve(bx, by, cx, cy, tx, ty, 2.5, i % 2 ? 'a' : 'b', false, 6);
        P.e(tx, ty, 1.35, 1.35, i % 2 ? 'b' : 'c');
        P.d(tx - 0.5, ty - 0.5, 'w', 1.0, 1.0);
      }
      // 豐滿毛茸茸狐身＋多層蓬鬆胸毛領
      P.e(11.8, 16.4, 5.4, 3.6, 'a').e(8.6, 15.2, 3.8, 3.3, 'a');
      P.e(8.8, 16.8, 2.6, 2.3, 'b').t(6.2, 15.8, 9.8, 15.8, 7.8, 19.6, 'b').t(8.4, 16.2, 11.4, 16.2, 9.8, 19.2, 'c');
      P.l(8.4, 18.6, 7, 23, 'a', 1.7).l(10.8, 18.8, 10.4, 23, 'b', 1.6);
      P.l(14.4, 18.4, 14, 23, 'b', 1.7).l(16, 18.2, 17.2, 23, 'a', 1.7);
      // 狐首＋蓬鬆雙側頰毛簇＋高豎大狐耳
      P.e(6.8, 11.4, 3.5, 3.1, 'a').t(1.6, 12.6, 5.2, 10.4, 5.8, 13.6, 'a');
      P.t(8.6, 11.2, 11.2, 10.8, 9.6, 13.8, 'a').t(4.2, 12.8, 6.8, 13.4, 5.2, 15, 'b');
      P.t(4.8, 9.2, 4.4, 4.2, 7.4, 8.2, 'a').t(7.8, 8.8, 9.8, 4.2, 10.2, 9.4, 'a');
      P.d(5.4, 6.8, 'c', 0.9, 1.5).d(8.6, 6.6, 'c', 0.9, 1.5);
      P.d(4.6, 11.2, 'e', 1.6, 1.2).d(4.3, 11, 'w', 0.6, 0.6);
    },

    // 4. 偃甲巨像（強化木質感板塊＋明確球形木銅關節感：頸、肩、肘、腕、腰、膝全都分節！）
    boss_colossus(P, f) {
      const b = f ? 0.5 : 0;
      P.e(12, 10.6 + b, 7.8, 7.8, 'b').e(12, 10.6 + b, 6.4, 6.4, '.');
      P.r(6.6, 16.4, 3.4, 2.8, 'a').e(8.3, 19.5, 1.5, 1.4, 'b').r(6.4, 20.6, 3.8, 2.8, 'a');
      P.r(14, 16.4, 3.4, 2.8, 'a').e(15.7, 19.5, 1.5, 1.4, 'b').r(13.8, 20.6, 3.8, 2.8, 'a');
      P.r(8.6, 14.8 + b, 6.8, 1.8, 'b').d(11.2, 15.1 + b, 'c', 1.6, 1.2);
      P.r(6.8, 7.8 + b, 10.4, 7.2, 'a').r(8.2, 9 + b, 7.6, 4.8, 'b');
      P.e(12, 11.4 + b, 2.2, 2.2, 'c').e(12, 11.4 + b, 1.2, 1.2, 'e', true);
      for (const [rx, ry] of [[7.4, 8.4], [15.8, 8.4], [7.4, 14], [15.8, 14]]) P.d(rx, ry + b, 'c', 0.8, 0.8);
      P.e(5.4, 9.4 + b, 1.8, 1.8, 'b').d(5, 9 + b, 'c', 0.9, 0.9);
      P.e(18.6, 9.4 + b, 1.8, 1.8, 'b').d(18.2, 9 + b, 'c', 0.9, 0.9);
      P.r(2.8, 10.4 + b, 2.8, 3.4, 'a').e(4.2, 14.4 + b, 1.4, 1.3, 'b').r(2.4, 15.6 + b, 3.4, 3.6, 'a');
      P.r(18.4, 10.4 + b, 2.8, 3.4, 'a').e(19.8, 14.4 + b, 1.4, 1.3, 'b').r(18.2, 15.6 + b, 3.4, 3.6, 'a');
      P.r(10.6, 6.4 + b, 2.8, 1.5, 'b');
      P.r(8.8, 2.4 + b, 6.4, 4.4, 'a').r(9.8, 1.4 + b, 4.4, 1.2, 'b');
      P.d(9.8, 4.2 + b, 'e', 1.4, 1.1).d(12.8, 4.2 + b, 'e', 1.4, 1.1);
    },

    // 6. 天狼星獸（蓬鬆狼毛領、鋸齒星毛背鬃、毛茸茸掃尾，告別僵硬長方狗）
    boss_skywolf(P, f) {
      const s = f ? 0.7 : 0;
      P.curve(17.8, 14.2, 22.4, 11.2, 21.4, 4.4 - s, 2.8, 'a');
      P.t(19.6, 7 - s, 22.6, 7.2 - s, 21.6, 3.2 - s, 'w');
      P.e(12.6, 14.6, 6.2, 3.6, 'a').e(9.2, 13, 4.2, 3.4, 'a');
      // 蓬鬆胸鬃與背脊毛簇
      P.t(6.6, 13.8, 10.6, 14, 8.2, 18.2, 'w');
      for (let i = 0; i < 5; i++) P.t(9.4 + i * 2, 11.6, 11.6 + i * 2, 11.6, 11 + i * 2, 7.6 - (i % 2 ? s : 0), i % 2 ? 'w' : 'c');
      P.l(8.4, 16.4, 6, 22.8, 'a', 1.9).l(10.8, 16.8, 9.8, 23, 'b', 1.7);
      P.l(16.4, 16.4, 15.6, 22.8, 'b', 1.9).l(18.2, 16.2, 20.6, 22.6, 'a', 1.9);
      // 狼首、蓬鬆頰毛、尖耳與額間新月
      P.e(6.6, 10.6, 3.4, 3.1, 'a').t(1.6, 11.6, 5.4, 9.4, 5.8, 13, 'a');
      P.t(8.4, 10.8, 10.8, 10.2, 9.4, 13.2, 'a');
      P.t(5.4, 8.2, 4.8, 3.8, 7.8, 7.2, 'a').t(8, 7.8, 9.8, 4.2, 10, 8.2, 'a');
      P.d(6.8, 8.6, 'w', 1.1, 1.1).d(4.4, 10.2, 'e', 1.5, 1.1);
    },

    // 7. 九霄鸞鳥（超柔軟弧形層疊羽翼＋柔美S形流火尾翎！徹底擺脫硬紙飛機感）
    phoenix(P, f) {
      const drop = f ? 1.4 : 0;
      // 柔美弧形流火尾翎（五道優雅彎曲長尾羽＋尾端鳳眼）
      for (let i = 0; i < 5; i++) {
        const u = i / 4;
        const tx = 14.5 + u * 8.2, ty = 22.8 - u * 5.4 + (i % 2 ? drop * 0.4 : 0);
        const cx = 13.6 + u * 5.8, cy = 18.6 + u * 1.4;
        P.curve(12.2, 15.6, cx, cy, tx, ty, 1.2, i % 2 ? 'c' : 'a', false, 8);
        P.e(tx, ty, 1.1, 1.1, 'w', true);
      }
      // 柔軟弧形層疊雙翼（使用 softWing！）
      P.softWing(10.6, 11.4, -1, 9.6, drop, 'a', 'b', 'c');
      P.softWing(13.2, 11.4, 1, 9.6, drop, 'a', 'b', 'c');
      // 圓潤柔美鳳身、修長鳳頸、柔捲三冠羽
      P.e(11.6, 13.4, 3.4, 4.2, 'a').e(11.2, 14.2, 2.2, 2.8, 'A');
      P.curve(11, 10.2, 9.6, 8, 8.2, 6.2, 2.4, 'a', false, 6);
      P.e(7.8, 6.2, 2.5, 2.3, 'a').t(4, 6.4, 6.6, 5.4, 6.8, 7.4, 'c');
      P.curve(8.4, 4.4, 10.6, 2.4, 13, 1.8, 0.9, 'c', false, 6);
      P.curve(9.2, 4.8, 12, 3.6, 14.4, 3.6, 0.8, 'w', false, 6);
      P.d(6.6, 5.6, 'e', 1.3, 1.1);
    },

    // 畫戟戰魂（厚重威武古將比例＋肩部尖刺獸甲、招魂戰幡、胸甲戰痕與雙月畫戟）
    general(P, f) {
      const s = f ? 0.6 : 0;
      P.t(12, 12, 23, 21.6 - s, 14.4, 22.8, 'c');
      P.curve(11, 3.2, 7.2, 0.8 + s, 2.8, 2.8 + s, 0.9, 'c', false, 6);
      P.curve(13, 3.2, 16.8, 0.8 - s, 21.2, 2.8 - s, 0.9, 'c', false, 6);
      P.r(8.4, 17.8, 3.2, 5.4, 'b').r(12.6, 17.8, 3.2, 5.4, 'b');
      P.r(7.2, 10.6, 9.6, 7.6, 'a').r(8.4, 16.6, 7.2, 1.3, 'c');
      P.l(8.2, 12.2, 15.8, 12.2, 'b', 0.7).l(8.2, 15.2, 15.8, 15.2, 'b', 0.7);
      P.l(8.6, 11.4, 11.4, 16.2, 'o', 0.55); // 胸甲斜裂戰痕
      P.e(12, 13.8, 1.8, 1.7, 'c').e(12, 13.8, 1.1, 1.1, 'e', true);
      P.e(6.4, 11.4, 2.8, 2.3, 'a').e(17.6, 11.4, 2.8, 2.3, 'a');
      // 雙肩尖刺甲＋黃金吞肩紋
      P.t(4.6, 9.6, 3.4, 7.2, 6.8, 9.4, 'c').t(19.4, 9.6, 20.6, 7.2, 17.2, 9.4, 'c');
      P.e(12, 7.4, 3.1, 3, 'a').t(9.2, 6, 12, 2.2, 14.8, 6, 'b').d(11.4, 4.4, 'c', 1.2, 1.1);
      P.d(10.2, 7.2, 'e', 1.4, 1.1).d(12.6, 7.2, 'e', 1.4, 1.1);
      P.l(6.4, 12.6, 4, 15.4, 'a', 2).l(17.6, 12.6, 19.6, 15.8, 'a', 1.8);
      P.l(4, 23, 3.6, 1.6, 'c', 1).t(2.6, 2.6, 4.6, 2.6, 3.6, 0.2, 'y');
      P.t(1, 4.4, 3.6, 3.4, 1.2, 8.2, 'y').t(6.2, 4.4, 3.6, 3.4, 6, 8, 'y');
      // 戟下垂飄紅纓戰幡
      P.curve(3.6, 7.8, 1.6, 10.6 + s, 1, 13.6 + s, 0.8, 'e', false, 5);
    },

    // 流霞蛟王（優雅盤旋雲霞神龍＋飽滿龍鱗、背脊金棘與明珠光環）
    dragon(P, f) {
      const s = f ? 0.6 : 0;
      P.e(6.6, 20.4, 4.8, 1.8, 'w').e(17.4, 19.6, 5, 1.8, 'w');
      const pts = [
        [21, 19.8, 1.4], [18.8, 21.2, 1.8], [14.8, 21, 2.1], [11.4, 19.2, 2.3],
        [10.4, 16.2, 2.4], [13.4, 13.8, 2.5], [17.4, 13.4, 2.5], [19.4, 10.6, 2.4],
        [17, 7.6, 2.3], [13, 6.8, 2.4], [9.4, 7.4, 2.5],
      ];
      for (let i = 0; i < pts.length; i++) {
        const [x, y, r] = pts[i], yy = y + (i % 2 ? s * 0.5 : -s * 0.3);
        P.e(x, yy, r, r, 'a');
        if (i > 1 && i < pts.length - 1 && i % 2 === 0) P.t(x - 1, yy - r, x + 1, yy - r, x + 0.4, yy - r - 2.3, 'c');
      }
      P.e(7.2, 7.6, 3.5, 2.8, 'a').t(1.8, 8.4, 5.8, 6.4, 6.2, 10, 'a');
      P.l(8.4, 5.2, 11.8, 1.8, 'c', 1).l(10.2, 5.6, 14, 3, 'c', 0.9);
      P.curve(3.6, 9.6, 1.6, 11, 0.8, 12.8 + s, 0.7, 'w', true, 5);
      P.d(5.2, 6.8, 'e', 1.5, 1.2).e(4.4, 15.8 - s * 0.4, 2.2, 2.2, 'c').e(4.4, 15.8 - s * 0.4, 1.1, 1.1, 'w', true);
      P.d(2, 14.2 - s * 0.4, 'w', 0.8, 0.8).d(6.8, 17 - s * 0.4, 'w', 0.8, 0.8);
    },

    // 玄溟巨鰲（厚重圓拱玄石仙峰巨殼＋殼緣岩刺、峰頂小龕燈火、古符裂紋！）
    turtle(P, f) {
      const s = f ? 0.5 : 0;
      P.t(8.4, 10.6, 10.6, 4.6 - s * 0.3, 13.2, 10.6, 'b').t(12, 10.2, 15, 2.4 - s * 0.3, 18.2, 10.2, 'a').t(16.4, 11, 18.8, 5.4, 20.6, 11, 'b');
      P.t(14.2, 5.4, 15, 2.2, 15.8, 5.4, 'w', true).t(9.9, 7, 10.6, 4.6, 11.3, 7, 'c', true);
      P.d(14.5, 1.6 - s * 0.3, 'e', 1.0, 1.0); // 峰頂微光仙燈
      P.e(14.2, 14.2, 8.2, 5.6, 'a').r(6.6, 16, 15.2, 2.8, 'b');
      P.t(21.2, 14.4, 23.4, 13.4, 21.8, 16.4, 'b').t(6.8, 12.2, 5.2, 10.8, 8, 11.4, 'b'); // 殼緣尖岩刺
      P.l(8.2, 14.6, 20.4, 14.6, 'c', 0.7, true).l(11, 11.8, 12.6, 16, 'c', 0.65, true).l(16.8, 11.8, 15.6, 16, 'c', 0.65, true);
      P.r(7.6, 18.6, 3.8, 4.6, 'a').r(16.6, 18.6, 3.8, 4.6, 'a');
      P.r(7.6, 20.4, 3.8, 0.9, 'c').r(16.6, 20.4, 3.8, 0.9, 'c'); // 銅玉腿環
      P.l(7.6, 15.4, 4.4, 12.8 + s, 'a', 3.4).e(3.8, 12.4 + s, 3.2, 2.6, 'a');
      P.d(2.6, 11.6 + s, 'e', 1.5, 1.2).l(2.4, 14 + s, 0.8, 16.4 + s, 'c', 0.7, true);
    },

    // 冥河擺渡人（深墨斗笠輪廓鮮明＋帽簷垂掛招魂符＋蒼虛漸散鬼袍＋幽青魂燈）
    ferry(P, f) {
      const s = f ? 0.6 : 0;
      P.t(5.8, 23, 12.6, 8.4, 19.6, 23, 'a').t(8.8, 23, 12.6, 11.8, 16.6, 23, 'b');
      P.t(9.6, 11, 4.8, 13.6 + s * 0.4, 8.2, 18 + s * 0.4, 'a');
      P.t(15.6, 11, 20.4, 15.4 - s * 0.4, 16.6, 19 - s * 0.4, 'a');
      P.e(12.6, 8, 2.6, 2.2, 'o');
      P.t(3.2, 6.8, 22, 6.8, 12.6, 1.4, 'b').t(5.2, 6.6, 20, 6.6, 12.6, 2.4, 'o');
      P.l(2.8, 7, 22.4, 7, 'b', 0.95);
      // 斗笠兩側垂掛招魂小符（不擋眼睛！）
      P.r(18.6, 7.2 + s * 0.4, 1.4, 3.2, 'w').d(19, 8.2 + s * 0.4, 'e', 0.6, 1.4);
      P.d(10.8, 8, 'e', 1.4, 1.1).d(13.4, 8, 'e', 1.4, 1.1);
      P.l(5.4, 22.8, 4.2, 3.6, 'b', 1).l(4.2, 3.6, 2, 4.8, 'b', 0.9);
      P.e(2.2, 9.2 + s * 0.5, 2.2, 2.5, 'w', true).e(2.2, 9.2 + s * 0.5, 1.1, 1.3, 'e', true);
    },

    // =========================================================================
    //  時空系列四王・全新意境重繪（前三者強調「蒼虛感」，沙漏之靈強調「破碎、毀滅感」）
    // =========================================================================

    // 時空一：逝去的昨日（shazuo / fin_past）
    // 意境：褪色消散的古記憶殘影——背後殘缺半弧古日晷、垂首蒼虛紗袍、胸口逆轉朱針日晷，下擺與雙袖化作金白回憶砂塵向上飄逝！
    fin_past(P, f) {
      const s = 0.8 * f + MonArt.wv(0.2) * 0.4;
      // 背後殘破淡化的古日晷半弧（左側已風化缺口，象徵無法挽回的昨日）
      for (let i = 0; i < 11; i++) {
        const a = (-150 + i * 24) * Math.PI / 180;
        if (i === 2 || i === 7) continue; // 刻意風化斷裂缺口
        const rx = 12 + Math.cos(a) * 8.6, ry = 10.4 + Math.sin(a) * 8.2;
        P.e(rx, ry, 0.95, 0.95, i % 3 === 0 ? 'y' : 'b');
      }
      // 蒼虛消散的細長紗袍（下擺分裂成多縷隨風向上飄逝的淡金砂煙！）
      P.t(7.4, 19.6, 12, 8.2, 16.6, 19.6, 'a').t(9.6, 19.8, 12, 11.4, 14.4, 19.8, 'w');
      P.curve(8.2, 19, 6.2, 21.4, 4.4, 23.2 - s, 1.3, 'a', false, 6);
      P.curve(10.8, 19.4, 10.6, 21.8, 9.8, 23.6, 1.2, 'w', false, 6);
      P.curve(13.8, 19.4, 15.2, 21.6, 17.2, 23.2 + s * 0.5, 1.2, 'a', false, 6);
      P.curve(16, 18.8, 18.6, 20.2, 20.6, 18.8 - s, 1.0, 'y', false, 6);
      // 纖細蒼虛雙袖微微回首伸出，指尖化散成向上逆流的記憶砂粒
      P.curve(9.2, 11.6, 5.8, 13.4, 3.2, 12.2 - s, 1.5, 'a', false, 6);
      P.curve(14.8, 11.6, 18.2, 13.4, 20.8, 12.2 + s, 1.5, 'a', false, 6);
      P.curve(5.6, 13.6, 4.2, 16.2, 2.8, 17.8, 1.0, 'w', false, 5);
      P.curve(18.4, 13.6, 19.8, 16.2, 21.2, 17.8, 1.0, 'w', false, 5);
      // 披紗垂首的蒼白剪影頭顱（空靈神情＋微光褪色薄紗）
      P.e(12, 6.2, 3.1, 3.3, 'w').t(8.4, 6.6, 12, 1.8, 15.6, 6.6, 'a');
      P.e(12, 6.4, 2.1, 2.3, 'h', true);
      P.d(10.4, 6.2, 'e', 1.1, 1.1).d(12.6, 6.2, 'e', 1.1, 1.1);
      // 胸前逆轉古日晷（微光玉盤＋逆時針朱紅長針）
      P.e(12, 13.8, 3.2, 3.2, 'b').e(12, 13.8, 2.3, 2.3, 'h', true);
      if (MonArt.LP == null) {
        P.l(12, 13.8, (10.4 - 0.3 * f), (13.6 - 1.2 * f), 'r', 0.7, true);
        P.l(12, 13.8, (12.6 - 1.2 * f), 11.8, 'e', 0.55, true);
      } else { const h1 = Math.PI - Math.PI * 2 * MonArt.LP, h2 = -1.8 + MonArt.wv() * 0.3; P.l(12, 13.8, 12 + Math.cos(h1) * 2.0, 13.8 + Math.sin(h1) * 2.0, 'r', 0.7, true).l(12, 13.8, 12 + Math.cos(h2) * 1.7, 13.8 + Math.sin(h2) * 1.7, 'e', 0.55, true); }   // 長針一直倒著走
      // 向上逆流飄逝的回憶金砂點
      for (const [dx, dy] of [[3.2, 8.6], [20.4, 7.2], [5.8, 4.2], [18.2, 3.8], [2.4, 15.2], [21.4, 14.8]]) {
        P.d(dx, dy - (1 * f), 'y', 0.9, 0.9);
      }
    },

    // 時空二：守不住的現在（shaci / fin_now）
    // 意境：半透明蒼藍霧影，俯首以纖細雙手死命捧住胸前裂開滲漏的金光鐘擺與時刻環，卻仍眼睜睜看流光與停滯雨絲從指縫漏走！
    fin_now(P, f) {
      const s = 0.7 * f + MonArt.wv(0.2) * 0.5;
      // 蒼藍飄渺的漸隱長袍＋多縷虛幻霧擺
      P.t(7.6, 19.6, 12, 8.2, 16.4, 19.6, 'a').t(9.8, 20, 12, 11.6, 14.2, 20, 'b');
      P.curve(8.4, 19.2, 6.4, 21.6, 4.8, 23.4, 1.3, 'a', false, 6);
      P.curve(11.6, 19.6, 11.6, 22, 11, 23.6, 1.2, 'w', false, 6);
      P.curve(15.4, 19.2, 17.6, 21.4, 19.4, 23.2, 1.3, 'a', false, 6);
      // 垂散如煙的蒼青長袖飄帶
      P.curve(8.8, 10.8, 4.6, 12.8, 2.8, 17.4 + s, 1.1, 'w', false, 6);
      P.curve(15.2, 10.8, 19.4, 12.8, 21.2, 17.4 - s, 1.1, 'w', false, 6);
      // 俯首垂紗的憂傷霧首（眉眼緊閉，深怕下一刻到來）
      P.e(12, 6.2, 3.0, 3.2, 'a').t(8.4, 6.2, 12, 2.0, 15.6, 6.2, 'b');
      P.e(12, 6.5, 2.0, 2.2, 'w', true);
      P.l(10.1, 6.8, 11.4, 7.1, 'e', 0.55, true).l(12.6, 7.1, 13.9, 6.8, 'e', 0.55, true);
      // 纖細雙手由兩側彎折捧向胸前（竭力想留住卻握不住的姿態！）
      P.curve(8.8, 11.4, 7.2, 14.2, 9.8, 15.6, 1.5, 'a', false, 6);
      P.curve(15.2, 11.4, 16.8, 14.2, 14.2, 15.6, 1.5, 'a', false, 6);
      P.d(9.6, 15.2, 'w', 1.2, 1.1).d(13.2, 15.2, 'w', 1.2, 1.1);
      // 雙手間懸浮的「裂開滲漏金光時刻環＋微顫鐘擺」
      P.e(12, 14.4, 2.9, 2.9, 'y').e(12, 14.4, 2.0, 2.0, '.');
      P.l(12, 12.2, 12 + ((-0.3 + 0.8 * f + MonArt.wv() * 1.1)), 17.4, 'y', 0.7, true);
      P.e(12 + ((-0.3 + 0.8 * f + MonArt.wv() * 1.1)), 17.8, 1.5, 1.5, 'y').d(11.6 + ((-0.3 + 0.8 * f + MonArt.wv() * 1.1)), 17.4, 'w', 0.8, 0.8);
      // 從指縫漏落的金砂與凝滯在半空的蒼白雨絲
      P.d(10.6, 18.6 + s, 'y', 0.8, 0.8).d(13.2, 19.6 - s * 0.5, 'y', 0.8, 0.8).d(12, 21.2 + s * 0.5, 'w', 0.8, 0.8);
      for (const [rx, ry] of [[3.2, 4.4], [5.4, 9.8], [19.8, 5.2], [21.2, 12.6], [17.8, 2.4], [2.4, 14.6]]) {
        P.l(rx, ry, rx, ry + 1.8, 'w', 0.65, true);
      }
    },

    // 時空三：不會到來的明日（shalai / fin_next）
    // 意境：空洞無面的蒼虛蜃樓幻影——自翻湧的金白虛砂漩渦升起，高舉消散雙臂徒勞伸向天頂那顆永遠落不下來的明日孤星，下身盡化虛無砂煙！
    fin_next(P, f) {
      const s = 0.8 * f + MonArt.wv(0.2) * 0.4;
      // 最高處「遙不可及的明日孤星與中斷光絲」（永遠差一點點才觸及指尖！）
      P.e(12, 2.2 - s * 0.3, 1.6, 1.6, 'w', true).d(11.5, 1.7 - s * 0.3, 'y', 1, 1);
      P.l(12, 3.8, 12, 5.4 - s * 0.4, 'y', 0.55, true);
      P.d(11.6, 6.4, 'w', 0.8, 0.8); // 斷落懸空的一粒光砂
      // 底部翻湧的蒼虛金砂漩渦（取代呆板砂堆，呈流轉虛無的層層砂環！）
      const g1 = MonArt.wv(), g2 = MonArt.wv(0.33), g3 = MonArt.wv(0.66);
      P.curve(3.6 + g1 * 0.7, 21.2, 12 + g1 * 2.4, 24, 20.4 + g1 * 0.7, 21.2, 1.6, 'b', false, 8);
      P.curve(5.6 - g2 * 0.7, 18.8, 12 - g2 * 2.4, 21, 18.4 - g2 * 0.7, 18.8, 1.5, 'a', false, 8);
      P.curve(8 + g3 * 0.6, 16.6, 12 + g3 * 2, 18.2, 16 + g3 * 0.6, 16.6, 1.4, 'w', false, 6);
      // 從虛砂漩渦中升起的纖細蒼虛無面幻影軀幹
      P.t(8.4, 18.6, 12, 9.2, 15.6, 18.6, 'a').t(10.2, 18.6, 12, 11.4, 13.8, 18.6, 'w');
      // 兩條細長消散的手臂高舉向天，徒勞企盼「不會到來的明日」
      P.curve(9.8, 12.2, 6.6, 9.2, 7.6, 5.2 - s * 0.4, 1.4, 'a', false, 7);
      P.curve(14.2, 12.2, 17.4, 9.2, 16.4, 5.2 + s * 0.3, 1.4, 'a', false, 7);
      P.d(7.2, 4.4 - s * 0.4, 'w', 1.1, 1.1).d(15.8, 4.4 + s * 0.3, 'w', 1.1, 1.1);
      // 空洞無面的兜帽頭影（純白空虛無面＋微暗幽邃帽蔭，充滿「未來是空白」的蒼虛感！）
      P.e(12, 9.2, 2.8, 3.0, 'b').t(8.8, 9.4, 12, 5.6, 15.2, 9.4, 'a');
      P.e(12, 9.5, 1.7, 2.0, 'o').e(12, 9.3, 1.1, 1.3, 'w', true); // 深邃空洞帽蔭中一抹蒼白虛光
      // 四散飄浮的虛無蜃樓砂塵
      for (const [dx, dy] of [[4.2, 13.6], [19.4, 12.4], [5.8, 7.8], [18.2, 8.6], [3.2, 18.2], [20.6, 17.4]]) {
        P.d(dx, dy + ((0.4 - 1 * f)), 'y', 0.85, 0.85);
      }
    },

    // 時空終王：沙漏之靈・司歲（sisui / fin_keeper）
    // 意境：破碎、毀滅感！——崩裂炸開的巨型輪迴沙漏本體化作神軀，上下古銅漏框歪斜斷裂、琉璃漏身爆碎四飛，
    //      中央撕開耀眼金白時空裂隙，上方浮現半碎蒼白古面具與撕裂暗紫長袍，毀天滅地之勢！
    fin_keeper(P, f) {
      const s = 0.7 * f + MonArt.wv(0.2) * 0.5;
      // 1. 撕裂破碎的暗紫玄黑斗篷殘翼（邊緣呈鋸齒撕裂狀，展現崩壞毀滅張力！）
      P.t(12, 8.6, 1.6 - MonArt.wv(0.1) * 0.7, 15.8 + s, 5.8, 22.8, 'h').t(12, 8.6, 22.4 + MonArt.wv(0.1) * 0.7, 15.8 - s, 18.2, 22.8, 'h');
      P.t(4.2, 20.4, 1.6, 23.4, 6.8, 21.8, 'b').t(19.8, 20.4, 22.4, 23.4, 17.2, 21.8, 'b');
      // 2. 巨型「崩裂沙漏神軀」（上下青銅金框刻意斷裂錯位！）
      P.l(5.4, 7.6, 11.2, 8.2, 'r', 1.6).l(13.2, 7.0, 19.2, 7.8, 'r', 1.6);     // 上漏框中央斷裂錯位！
      P.l(5.2, 22.2, 10.8, 21.4, 'r', 1.7).l(12.8, 22.4, 18.8, 21.6, 'r', 1.7); // 下漏框同樣震碎裂開！
      // 斷裂傾斜的左右銅柱（左柱折斷、右柱龜裂）
      P.l(6.4, 8.4, 5.4, 14.2, 'b', 1.3).l(6.6, 16.4, 6.2, 21.6, 'b', 1.3);
      P.l(17.6, 8.2, 18.6, 13.8, 'b', 1.3).l(17.4, 16.2, 17.8, 21.6, 'b', 1.3);
      // 爆裂開的琉璃漏壁（上下雙漏斗，側面破口露黑洞）
      P.t(7.4, 8.6, 16.6, 8.6, 12, 14.8, 'c').t(7.6, 21.2, 16.4, 21.2, 12, 15.0, 'c');
      P.t(9.2, 9.6, 14.8, 9.6, 12, 13.4, 'a').t(8.8, 20.6, 15.2, 20.6, 12, 16.6, 'a');
      // 撕開沙漏腰心的「時空毀滅裂隙」（刺目金白裂光＋暗黑虛空核！）
      P.e(12, 14.8, 2.8, 2.5, 'o').e(12, 14.8, 1.9 + MonArt.wv(0, 2) * 0.35, 1.6 + MonArt.wv(0, 2) * 0.3, 'y', true).d(11.5, 14.3, 'w', 1.0, 1.0);
      P.l(12, 14.8, 7.4, 11.4 - s, 'y', 0.7, true).l(12, 14.8, 16.8, 11.6 + s, 'y', 0.7, true);
      P.l(12, 14.8, 8.0, 18.8 + s, 'y', 0.7, true).l(12, 14.8, 16.4, 18.4 - s, 'y', 0.7, true);
      // 3. 上方矗立的「半碎古面具毀滅靈首」（暗紫碎冕＋斜裂蒼白假面＋灼目裂金雙眼！）
      P.e(12, 4.4, 3.4, 3.2, 'h').t(8.4, 3.2, 7.2, 0.4, 10.2, 2.2, 'b').t(15.6, 3.2, 16.8, 0.4, 13.8, 2.2, 'b');
      P.t(10.8, 2.2, 12, 0.2, 13.2, 2.2, 'y'); // 碎裂中央王冠尖
      P.e(11.6, 4.8, 2.5, 2.4, 'w');           // 蒼白假面
      P.l(12.6, 2.6, 11.2, 6.8, 'o', 0.85);    // 貫穿面具的深黑裂縫（半張臉崩碎！）
      P.t(13.2, 3.2, 15.2, 3.6, 14.2, 6.4, 'o');
      P.d(9.8, 4.4, 'y', 1.3, 1.0).d(12.8, 4.4, 'y', 1.4, 1.1); // 灼熱金白毀滅靈目
      // 4. 飛濺爆散的琉璃碎片與撕碎時光殘頁（強化「破碎、毀滅」動態感！）
      P.t(2.0, 7.4 + s, 4.2, 6.2 + s, 3.4, 9.2 + s, 'c').t(21.8, 8.2 - s, 19.6, 7.2 - s, 20.6, 10.2 - s, 'c');
      P.t(2.6, 13.2 - s, 4.4, 12.6 - s, 3.2, 15.0 - s, 'w').t(21.4, 14.0 + s, 19.4, 13.4 + s, 20.8, 15.8 + s, 'w');
      P.d(1.6, 10.4, 'y', 1.0, 1.0).d(21.6, 11.2, 'y', 1.0, 1.0).d(4.4, 3.6 + s, 'c', 1.1, 1.1).d(19.2, 3.8 - s, 'c', 1.1, 1.1);
    },
  });

  // ---------- 3.5 全角色細節變化層（完全保留原大輪廓，為每一隻頭目與一般怪點綴專屬特色細節！）----------
  const DETAIL_OVERLAY = {
    // 頭目特色細節點綴（保留原本大輪廓，增添裂紋、刺甲、符咒、星輝、古紋）
    ninetail(P, f) {
      const s = f ? 0.5 : 0;
      P.d(6.4, 9.6, 'w', 0.9, 0.9); // 額間妖狐靈印
      P.d(8.4, 15.2, 'w', 0.8, 0.8).d(10.0, 15.4, 'c', 0.8, 0.8); // 項圈靈珠
      P.d(2.4, 6.2 + s, 'c', 1.0, 1.0).d(21.2, 6.8 - s, 'w', 1.0, 1.0); // 環尾妖火
    },
    boss_colossus(P, f) {
      const b = f ? 0.5 : 0;
      // 胸口木雕八卦銅邊＋關節木銷釘
      P.l(9.2, 9.2 + b, 14.8, 9.2 + b, 'c', 0.55, true).l(9.2, 13.6 + b, 14.8, 13.6 + b, 'c', 0.55, true);
      P.d(3.8, 14.0 + b, 'c', 0.8, 0.8).d(19.4, 14.0 + b, 'c', 0.8, 0.8);
      P.d(7.9, 19.1, 'c', 0.8, 0.8).d(15.3, 19.1, 'c', 0.8, 0.8);
    },
    swordsman(P, f) {
      const s = f ? 0.6 : 0;
      // 額前劍紋微印＋漂浮碎劍尖＋劍柄青穗
      P.d(11.8, 4.6, 'w', 0.8, 0.8);
      P.l(5.4, 16.4, 3.8, 19.2 + s, 'c', 0.65, true);
      P.d(19.6, 11.4 - s, 'w', 0.9, 0.9).d(2.4, 9.6 + s, 'c', 0.9, 0.9);
    },
    boss_skywolf(P, f) {
      const s = f ? 0.5 : 0;
      // 銀星刺項圈＋星點微光
      P.l(7.6, 13.4, 10.2, 12.2, 'w', 0.7, true).d(8.6, 13.2, 'c', 0.9, 0.9);
      P.d(3.2, 6.8 + s, 'w', 0.8, 0.8).d(18.8, 5.2 - s, 'w', 0.8, 0.8);
    },
    phoenix(P, f) {
      const s = f ? 0.8 : 0;
      // 雙翼鳳眼金紋＋冠羽金珠
      P.d(4.4, 10.6 + s * 0.4, 'w', 1.1, 1.0).d(18.8, 10.6 + s * 0.4, 'w', 1.1, 1.0);
      P.d(10.8, 2.6, 'w', 0.9, 0.9);
    },
    emberwyrm(P, f) {
      const s = f ? 0.5 : 0;
      // 岩漿背刺甲＋胸鱗熔裂紋
      P.t(18.2, 10.4, 21.4, 8.6 - s, 19.6, 12.4, 'w').t(4.8, 11.2, 2.2, 9.8 + s, 5.4, 13.2, 'b');
      P.l(10.6, 6.8, 13.2, 7.6, 'w', 0.55, true);
    },
    snowqueen(P, f) {
      const s = f ? 0.5 : 0;
      // 冰狐雪毛披肩＋冰冠星芒
      P.e(9.4, 11.2, 1.6, 1.2, 'w').e(14.6, 11.2, 1.6, 1.2, 'w');
      P.d(11.6, 0.4 + s * 0.3, 'w', 0.9, 0.9);
    },
    astrolabe(P, f) {
      // 古銅星針＋外環木紋鉚釘
      P.d(11.6, 1.8, 'e', 0.9, 0.9).d(11.6, 18.8, 'e', 0.9, 0.9);
      P.d(3.2, 10.2, 'e', 0.9, 0.9).d(20.0, 10.2, 'e', 0.9, 0.9);
    },
    bladewheel(P, f) {
      const s = f ? 0.5 : 0;
      // 巨劍刃口裂紋＋飄浮斷劍尖
      P.l(9.8, 10.8, 11.6, 12.0, 'o', 0.6).l(14.2, 15.2, 12.4, 16.4, 'o', 0.6);
      P.d(4.4, 14.4 + s, 'w', 0.9, 0.9).d(19.0, 13.2 - s, 'w', 0.9, 0.9);
    },
    tiangou(P, f) {
      // 星犬尖刺銀項圈＋額眼星芒
      P.l(8.4, 12.2, 10.8, 10.8, 'w', 0.7, true).d(9.4, 11.8, 'e', 0.9, 0.9);
      P.d(7.4, 7.2, 'w', 0.8, 0.8);
    },
    headless(P, f) {
      const y = f ? 0.5 : 0;
      // 胸甲斜裂戰痕＋雙肩青銅刺甲＋戰旗符帶
      P.l(8.2, 12.0 + y, 11.2, 16.2 + y, 'o', 0.65);
      P.t(4.0, 11.4 + y, 2.2, 9.8 + y, 4.8, 12.8 + y, 'y').t(20.0, 11.4 + y, 21.8, 9.8 + y, 19.2, 12.8 + y, 'y');
      P.d(11.6, 13.6 + y, 'e', 0.9, 0.9);
    },
    whale(P, f) {
      // 鯨背星宿斑點＋古藤壺微光
      P.d(9.2, 10.8, 'w', 0.8, 0.8).d(13.6, 10.4, 'w', 0.9, 0.9).d(17.2, 12.0, 'w', 0.8, 0.8);
    },
    voidmirror(P, f) {
      // 鏡緣微細裂紋（不遮無面人影，只裂在右上鏡面角與左下角！）
      P.l(16.8, 4.6, 14.8, 6.8, 'b', 0.45).l(14.8, 6.8, 16.0, 8.2, 'b', 0.4);
      P.d(6.2, 16.2, 'w', 0.9, 0.9).d(17.6, 5.4, 'w', 0.8, 0.8);
    },
    mirror(P, f) {
      // 古鏡微裂紋＋飄浮花瓣光點
      P.l(10.8, 7.8, 13.4, 10.2, 'w', 0.5, true);
      P.d(5.2, 11.8 + (f ? 0.5 : 0), 'e', 0.8, 0.8).d(18.2, 12.2 - (f ? 0.5 : 0), 'e', 0.8, 0.8);
    },
    heartdemon(P, f) {
      const s = f ? 0.5 : 0;
      // 魔影額間血印＋裂焰火星
      P.d(12.6, 4.2, 'e', 1.0, 1.1);
      P.d(4.4, 8.6 + s, 'c', 0.9, 0.9).d(20.8, 8.2 - s, 'c', 0.9, 0.9);
    },
    bell(P, f) {
      // 古鐘饕餮紋帶＋鐘身靈光裂縫＋鐘乳銅釘
      P.l(7.6, 11.6, 16.4, 11.6, 'b', 0.65).l(13.6, 8.8, 12.4, 14.8, 'o', 0.6).l(13.4, 9.2, 12.6, 14.4, 'w', 0.45, true);
      P.d(8.4, 14.4, 'b', 0.8, 0.8).d(15.2, 14.4, 'b', 0.8, 0.8);
    },

    // 一般怪物特色細節點綴（每類都有精緻小變化，保持原本可愛／威武輪廓！）
    zombie(P, f) {
      // 官帽紅頂珠＋帽簷迷你鎮屍符（不擋雙眼！）
      P.r(11.3, 4.2, 1.4, 2.5, 'c').d(11.7, 4.8, 'e', 0.6, 1.3);
      P.d(11.6, 2.2, 'e', 1.0, 0.9);
    },
    skeleton(P, f) {
      // 頭骨裂痕＋刀刃寒光缺口
      P.l(12.8, 4.4, 13.6, 6.2, 'o', 0.55);
      P.d(5.4, 8.6, 'w', 0.9, 0.9);
    },
    soldier(P, f) {
      const s = f ? 0.6 : 0;
      // 槍頭紅纓飄帶＋肩甲小刺
      P.l(18.6, 5.2, 20.6, 7.6 + s, 'e', 0.75, true);
      P.t(5.6, 10.6, 4.2, 9.0, 6.8, 10.4, 'c');
    },
    wood_soldier(P, f) {
      // 關節銅銷釘＋胸口小木符
      P.d(4.6, 14.2, 'c', 0.8, 0.8).d(18.6, 14.2, 'c', 0.8, 0.8).d(11.6, 11.4, 'e', 0.8, 0.8);
    },
    wood_golem(P, f) {
      // 肩膝銅鉚釘＋胸門刻縫
      P.d(5.2, 9.4, 'c', 0.8, 0.8).d(18.0, 9.4, 'c', 0.8, 0.8).d(8.2, 19.2, 'c', 0.8, 0.8).d(15.2, 19.2, 'c', 0.8, 0.8);
    },
    fox(P, f) {
      // 額間靈印小點＋尾尖微光
      P.d(6.8, 10.6, 'w', 0.8, 0.8).d(21.4, 6.2 - (f ? 0.7 : 0), 'e', 0.8, 0.8);
    },
    dog(P, f, id) {
      // 惡犬頸毛／食屍犬破舊殘符
      if (id === 'ghoul') P.r(10.8, 11.8, 1.5, 2.8, 'c').d(11.3, 12.6, 'e', 0.5, 1.2);
      else P.d(6.4, 11.4, 'w', 0.8, 0.8).t(9.6, 11.4, 11.2, 9.4, 12.2, 11.6, 'b');
    },
    rat(P, f, id) {
      // 灰鼠鬍鬚／齒輪鼠背上銅齒輪
      P.l(4.2, 16.4, 2.0, 15.8, 'w', 0.5, true);
      if (id === 'cograt') P.e(13.6, 13.6, 1.6, 1.6, 'c').d(13.2, 13.2, 'o', 0.8, 0.8);
    },
    rabbit(P, f) {
      // 玉兔額間小新月玉光＋蓬鬆尾亮點
      P.d(8.4, 10.4, 'e', 0.9, 0.9).d(19.2, 15.6, 'w', 1.0, 1.0);
    },
    tanuki(P, f) {
      // 狸貓斗笠頂小綠葉！
      P.t(11.4, 3.6, 14.4, 2.2, 13.2, 4.4, 'e');
    },
    horse(P, f) {
      // 戰馬額間鐵面尖甲＋鞍側金扣
      P.t(5.2, 8.2, 3.2, 6.8, 6.4, 7.6, 'c').d(12.2, 12.4, 'c', 1.1, 1.1);
    },
    bird(P, f) {
      // 雙翼羽尖亮紋＋頭頂羽冠亮點
      P.d(4.4, 12.8 + (f ? 1.0 : 0), 'w', 0.9, 0.9).d(18.8, 12.8 + (f ? 1.0 : 0), 'w', 0.9, 0.9);
    },
    crane(P, f) {
      // 仙鶴尾羽墨韻＋丹頂亮光
      P.d(18.4, 15.2, 'o', 1.0, 0.9).d(7.0, 3.4, 'w', 0.7, 0.7);
    },
    bat(P, f) {
      // 蝙蝠翼肘小鉤爪
      const drop = f ? 1.8 : 0;
      P.d(4.8, 6.8 + drop, 'w', 0.8, 0.8).d(18.4, 6.8 + drop, 'w', 0.8, 0.8);
    },
    plant(P, f, id) {
      const s = f ? 0.6 : 0;
      // 傘蓋露珠／桃花飄瓣／竹節微光
      P.d(5.4, 13.2 + s, 'w', 0.8, 1.0).d(18.2, 12.6 - s, 'w', 0.8, 1.0);
    },
    lizard(P, f) {
      // 背棘尖刺亮紋（緊貼背脊！）
      P.d(10.4, 12.8, 'w', 0.8, 0.8).d(14.2, 12.8, 'w', 0.8, 0.8);
    },
    bug(P, f) {
      // 甲殼尖角反光
      P.d(10.6, 8.2, 'w', 0.8, 0.9).d(14.6, 8.2, 'w', 0.8, 0.9);
    },
    scorpion(P, f) {
      // 毒尾針尖寒光
      P.d(15.2, 5.4, 'w', 0.9, 0.9);
    },
    crab(P, f) {
      // 蟹殼背紋＋螯尖反光
      P.l(9.6, 13.6, 14.4, 13.6, 'b', 0.6).d(4.4, 7.6, 'w', 0.8, 0.8).d(18.8, 7.6, 'w', 0.8, 0.8);
    },
    carp(P, f) {
      // 錦鯉額間金印＋尾鰭閃光
      P.d(7.4, 11.4, 'w', 0.9, 0.9).d(20.4, 10.2, 'w', 0.8, 0.8);
    },
    eel(P, f) {
      // 深淵電鰻發光側線點
      P.d(11.4, 10.8, 'w', 0.8, 0.8).d(15.2, 14.4, 'w', 0.8, 0.8);
    },
    angler(P, f) {
      // 燈籠魚亮齒＋誘餌星輝
      P.d(5.2, 13.8, 'w', 0.7, 0.9).d(3.4, 6.2, 'w', 0.9, 0.9);
    },
    jelly(P, f) {
      // 水母傘緣發光星點
      P.d(8.4, 11.6, 'w', 0.8, 0.8).d(15.0, 11.6, 'w', 0.8, 0.8);
    },
    moth(P, f) {
      // 星蛾翅緣月牙亮斑
      P.d(4.4, 14.8, 'w', 0.9, 0.9).d(18.8, 14.8, 'w', 0.9, 0.9);
    },
    ghost(P, f) {
      // 幽靈飄散尾焰靈點
      P.d(6.8, 19.6 + (f ? 0.5 : 0), 'w', 0.8, 0.8).d(16.6, 19.2 - (f ? 0.5 : 0), 'w', 0.8, 0.8);
    },
    wisp(P, f) {
      // 靈火核心亮點
      P.d(11.6, 10.2 - (f ? 0.5 : 0), 'w', 0.9, 0.9);
    },
    swordwisp(P, f) {
      // 劍靈護手寒光
      P.d(11.6, 7.4, 'w', 0.9, 0.9);
    },
    mask(P, f) {
      // 戲面眉心裂痕
      P.l(12, 6.2, 13.2, 9.0, 'o', 0.55);
    },
    drum(P, f) {
      // 戰鼓面裂紋＋銅環亮點
      P.l(10.6, 10.2, 13.6, 13.8, 'o', 0.55).d(11.6, 6.2, 'w', 0.8, 0.8);
    },
    spider(P, f) {
      // 機關蜘蛛齒輪眼點與銅釘
      P.d(13.6, 12.2, 'w', 0.8, 0.8).d(17.2, 12.6, 'c', 0.8, 0.8);
    },
    clockturtle(P, f) {
      // 漏刻龜頂銅鐘星點＋殼縫銅釘
      P.d(14.4, 5.4, 'w', 0.9, 0.9).d(10.2, 14.2, 'y', 0.8, 0.8);
    },
  };

  Object.assign(MON_FORM, {
    lavagolem: 'boss_lavagolem',
    colossus: 'boss_colossus',
    skywolf: 'boss_skywolf',
    puppet: 'wood_soldier',
    chimepuppet: 'wood_golem',
    echopuppet: 'wood_golem',
  });

  // ---------- 4. 經典遊戲像素氛圍後製（維持純淨 1–2px 像素靈光、原汁原味像素光輪與動作招式弧）----------
  const BOSS_IDS_EXTRA = { shazuo: 1, shaci: 1, shalai: 1, sisui: 1 };
  const PAD43 = 13;   // 留白（以 24 格為準）：長兵器、蓄勢舉矛、巨龍撲擊完整不剪裁（畫面大小不變，見 MonArt.padRect）
  // 依怪物屬性與主色挑出真正的靈氣色（不再誤拿牙齒／反光的純白 pal.w！）
  const AURA_BY_ID = {
    emberling: '#ff8a30', lavalizard: '#ff7028', lavagolem: '#ff7a28', emberwyrm: '#ff8030', meteorgolem: '#ff9040',
    foxfire: '#64a0ff', ghostfire: '#58ccff', wisp: '#6cf0c0', xiawisp: '#ff90d0',
    wraith: '#c088ff', mist: '#80c8e8', phantom: '#d480ff', swordghost: '#78b8ff', jiaoghost: '#58e8ff', regretwisp: '#f078b8',
    swordwisp: '#78d0ff', swordsoul: '#88d4ff', shadowblade: '#90b4ff', maskshade: '#d4a8ff',
    blackfox: '#b470ff', yandemon: '#ff4868', wargeneral: '#ff5030', zombieking: '#78e890',
    ferrylord: '#48ffc8', qianhui: '#f070b4', wuxiang: '#b8d4ff', bellsoul: '#70dcff',
    meteorhound: '#c078ff', deepwhale: '#58c8ff', skywolf: '#88b8ff', luanbird: '#ffa050',
    frostfox: '#80dcff', skyblade: '#a0e0ff', shisuilong: '#ffd068', sisui: '#ffe088',
  };
  const isNearWhite = (h) => { if (!h) return true; const [r, g, b] = C43.hex(h); return r > 235 && g > 235 && b > 235; };
  const SELF_ATK_FORM = {
    king58: 1, soul58: 1, halb58: 1, heart58: 1, regret58: 1, headless58: 1, void58: 1, thunder58: 1,
    swordsman: 1, golem: 1, drum: 1, cloud: 1, shard: 1, plant: 1, wood_golem: 1, armill: 1, clam: 1,
    lava57: 1, wyrm57: 1, luan57: 1, frost57: 1, frost57w: 1, black57: 1, wolf57: 1, hound57: 1, snake57: 1,
    turtle57: 1, whale57: 1, ferry57: 1, blade57: 1, orrery57: 1, colossus57: 1, hour57: 1,
  };

  const MonFx43 = {
    isBoss(id, d) { return !!(d && (d.boss || BOSS_IDS_EXTRA[id])); },
    auraHex(id, d) {
      if (AURA_BY_ID[id]) return AURA_BY_ID[id];
      const p = (d && d.pal) || {}, t = (d && d.tags) || [];
      if (t.includes('fire')) return '#ff8a30';
      if (t.includes('undead')) return '#7cc8a0';   // v177：屍、骨一律淡淡的青綠陰氣，不再跟著眼睛變成大紅色
      if (t.includes('spirit') || t.includes('ghost') || t.includes('sprite')) return (!isNearWhite(p.e) && p.e && C43.hex(p.e)[0] + C43.hex(p.e)[1] + C43.hex(p.e)[2] > 180 ? p.e : null) || (!isNearWhite(p.w) && p.w) || '#88ccff';
      if (t.includes('stone')) return (!isNearWhite(p.e) && p.e) || '#7ce8ff';
      if (t.includes('plant')) return '#b8f078';
      return p.a ? C43.mix(p.a, '#f4ead0', 0.42) : '#d8c8a0';   // v177：野獸用自己毛色的亮調
    },
    rgba(rgb, a) { return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${C43.clamp(a, 0, 1).toFixed(3)})`; },

    // 經典遊戲像素頭目法相光輪（離散像素圓環＋八道靈芒；沙漏之靈為「崩碎斷裂時空環」！）
    drawBossHalo(g, S, cx, cy, x0, x1, y0, y1, rgb, pose, frame, form) {
      const R = Math.min((MonFx43._s0 || S) * 0.47, Math.max(x1 - x0, y1 - y0) * 0.56) * (pose === 'wind' ? 1.05 : 1);
      const hx = cx, hy = Math.max(R * 0.9, cy - (y1 - y0) * 0.12);
      const rot = (frame ? 0.06 : 0) + (pose === 'wind' ? 0.18 : pose === 'atk' ? -0.14 : 0);
      const isRuin = (form === 'fin_keeper');
      const isTimeWraith = (form === 'fin_past' || form === 'fin_now' || form === 'fin_next');
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const dd = Math.hypot(x + 0.5 - hx, y + 0.5 - hy);
        const an = Math.atan2(y + 0.5 - hy, x + 0.5 - hx) + rot;
        const normA = ((an / (Math.PI * 2)) + 4) % 1;
        // 沙漏之靈：刻意斷裂錯位的破碎時空光輪＋尖銳崩裂閃電芒！
        if (isRuin) {
          const brokenGap = (normA > 0.11 && normA < 0.21) || (normA > 0.43 && normA < 0.54) || (normA > 0.74 && normA < 0.84);
          if (brokenGap) continue;
          const shift = (normA > 0.54 && normA < 0.74) ? 1.4 : (normA > 0.21 && normA < 0.43) ? -1.1 : 0;
          const ring = Math.abs(dd - (R + shift)) < 0.85;
          const shardRay = dd > R * 0.58 && dd < R * 1.18 && Math.abs(((an / (Math.PI / 5) + 20) % 1) - 0.5) < 0.06;
          if (ring) { g.fillStyle = MonFx43.rgba([255, 214, 110], pose === 'wind' ? 0.92 : 0.78); g.fillRect(x, y, 1, 1); }
          else if (shardRay) { g.fillStyle = MonFx43.rgba([195, 226, 245], 0.68); g.fillRect(x, y, 1, 1); }
          else if (dd < R * 0.92 && ((x * 3 + y * 5) % 17 === 0)) { g.fillStyle = MonFx43.rgba([255, 210, 100], 0.22); g.fillRect(x, y, 1, 1); }
          continue;
        }
        // 時空三砂衛：蒼虛飄渺、半消散的微弱古時輪
        if (isTimeWraith && ((x + y) & 1) && y > hy + 4) continue;
        const ring = Math.abs(dd - R) < 0.8;
        const ring2 = Math.abs(dd - R * 0.72) < 0.55;
        const ray = dd > R * 0.74 && dd < R * 1.14 && Math.abs(((an / (Math.PI / 4) + 16.5) % 1) - 0.5) < 0.075;
        const aScale = isTimeWraith ? 0.72 : 1.0;
        if (ring) { g.fillStyle = MonFx43.rgba(rgb, (pose === 'wind' ? 0.88 : 0.74) * aScale); g.fillRect(x, y, 1, 1); }
        else if (ray) { g.fillStyle = MonFx43.rgba(rgb, (pose === 'wind' ? 0.78 : 0.62) * aScale); g.fillRect(x, y, 1, 1); }
        else if (ring2) { g.fillStyle = MonFx43.rgba(rgb, 0.34 * aScale); g.fillRect(x, y, 1, 1); }
        else if (dd < R) { g.fillStyle = MonFx43.rgba(rgb, (pose === 'wind' ? 0.15 : 0.09) * aScale); g.fillRect(x, y, 1, 1); }
      }
    },

    // 經典遊戲像素動作殘影（所有像素嚴格收在留白內，絕不碰到畫布邊緣造成直線剪裁！）
    drawPoseOverlay(g, id, d, S, cx, cy, x0, x1, y0, y1, rgb, pose, frame) {
      if (!pose || pose === 'idle') return;
      const boss = MonFx43.isBoss(id, d);
      const form = MonArt.formOf(id);
      const st = typeof Mfx39 !== 'undefined' && Mfx39.style ? Mfx39.style({ id }) : 'claw';
      const hot = boss ? [255, 118, 60] : rgb;
      const inBox = (px, py) => px >= 2 && py >= 2 && px < S - 2 && py < S - 2;

      const lite = C43.hex(C43.mix(C43.rgb(...rgb), '#ffffff', 0.6));
      const dot = (px, py, c, a) => { px = Math.round(px); py = Math.round(py); if (inBox(px, py)) { g.fillStyle = MonFx43.rgba(c, a); g.fillRect(px, py, 1, 1); } };
      // v177：蓄勢的靈氣改成在身體前面打轉往內收，不再蓋在臉上
      if (pose === 'wind') {
        const R = C43.clamp((MonFx43._s0 || S) * 0.13, 3, 7), qx = x0 - 1, qy = y0 + (y1 - y0) * 0.46;
        for (let i = 0; i < 3; i++) for (let k = 0; k < 5; k++) {
          const u = k / 4, a = i * Math.PI * 2 / 3 + u * 1.9 + (frame ? 0.7 : 0), r = R * (1 - u * 0.72);
          dot(qx + Math.cos(a) * r, qy + Math.sin(a) * r, k > 2 ? lite : hot, 0.35 + 0.15 * k);
        }
        dot(qx, qy, [255, 255, 255], 0.95);
        return;
      }

      if (pose === 'atk') {
        // v57／v58 重繪怪物已各自手繪專屬攻擊光弧／雷電／劍影，不再疊第二層會被切邊的通用錐光，只補一個俐落亮點
        if (SELF_ATK_FORM[form]) {
          return;   // v177：連那個亮點也拿掉，它剛好落在臉上
        }
        // v177：都改成身體前面的一道彎月，兩頭收尖、往前凸；以前是畫在臉上的一條直線
        const h0 = y1 - y0, ay = y0 + h0 * 0.52, rad = Math.max(5, Math.min(h0 * 0.42, (MonFx43._s0 || S) * 0.3));
        const moon = (ox, oy, r, w) => {
          const n = Math.ceil(r * 3.2);
          for (let t = 0; t <= n; t++) {
            const u = t / n, ang = -1.15 + u * 2.3, th = Math.round(Math.sin(u * Math.PI) * w);
            const px = ox - Math.cos(ang) * r * 0.62, py = oy + Math.sin(ang) * r;
            for (let k = 0; k <= th; k++) dot(px + k, py, k === 0 ? rgb : k === 1 ? [255, 255, 255] : lite, k === 0 ? 0.85 : 0.95 - k * 0.15);
          }
        };
        const bx = x0 + rad * 0.34;
        if (st === 'claw' || st === 'bite') for (const [ox, oy, r] of [[0, -2.5, 0.72], [-1.5, 0.5, 0.86], [0, 3.5, 0.72]]) moon(bx + ox, ay + oy, rad * r, 1);
        else if (st === 'breath' || st === 'spit' || st === 'beam' || st === 'spell' || st === 'wave') {
          // 術法：掌前一團靈光，外面繞半圈細光
          const r = C43.clamp(rad * 0.3, 2, 4), qx = x0 - r + 1;
          for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const q = Math.hypot(x, y) / r; if (q < 0.5) dot(qx + x, ay + y, [255, 255, 255], 0.95); else if (q < 0.85) dot(qx + x, ay + y, lite, 0.85); else if (q < 1.15) dot(qx + x, ay + y, rgb, 0.6); }
          for (let i = 0; i < 6; i++) { const a = Math.PI * 0.6 + i * 0.32; dot(qx + Math.cos(a) * r * 1.9, ay + Math.sin(a) * r * 1.9, rgb, 0.75); }
        } else moon(bx, ay, rad, boss ? 3 : 2);
        return;
      }

      if (pose === 'hurt') {
        // v177：受創的星芒小一點、擺在被打的那一側邊上
        const ix = Math.round(x0 + (x1 - x0) * 0.16), iy = Math.round(y0 + (y1 - y0) * 0.5);
        dot(ix, iy, [255, 255, 255], 1);
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) dot(ix + dx, iy + dy, [255, 244, 200], 0.95);
        for (const [dx, dy] of [[-3, -2], [-3, 2], [-1, -4], [-1, 4]]) dot(ix + dx, iy + dy, [255, 214, 120], 0.8);
      }
    },

    enhance(id, src, frame, pose = 'idle', mv = null) {
      const d = ENEMIES[id]; if (!d || typeof document === 'undefined') return src;
      const S = src.width, c = PX.canvas(S, S), g = c.getContext('2d');
      const P0 = src.pad43 || 0, S0 = S - 2 * P0;   // 留白、身體本來的大小
      c.pad43 = P0; MonFx43._s0 = S0;
      const im = src.getContext('2d').getImageData(0, 0, S, S), px = im.data;
      const A = (x, y) => (x < 0 || y < 0 || x >= S || y >= S ? 0 : px[(y * S + x) * 4 + 3]);
      const form = MonArt.formOf(id);
      const auraHex = MonFx43.auraHex(id, d), rgb = C43.hex(auraHex);
      const boss = MonFx43.isBoss(id, d), tags = d.tags || [], h = C43.hash(id);

      let x0 = S, x1 = 0, y0 = S, y1 = 0, sx = 0, sy = 0, n = 0, lumSum = 0;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const i = (y * S + x) * 4;
        if (px[i + 3]) {
          if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          sx += x; sy += y; n++;
          lumSum += (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
        }
      }
      if (!n) return src;
      const cx = sx / n, cy = sy / n, avgLum = lumSum / n;
      const isSpiritFireGhost = tags.includes('spirit') || tags.includes('ghost') || tags.includes('sprite') || tags.includes('fire') || tags.includes('undead') || form === 'wisp' || form === 'ghost' || form === 'swordwisp';
      const isDarkBody = avgLum < 0.32;

      // 1. 頭目經典遊戲像素法相光輪（保留原版神祕氛圍；沙漏之靈為崩碎時空環！）
      if (boss && !(MonFx43.noHalo && MonFx43.noHalo[form])) MonFx43.drawBossHalo(g, S, cx, cy, x0, x1, y0, y1, rgb, pose, frame, form);   // v57：只露出一部分的巨獸不畫光輪

      // 2. 經典 1–2px 靈氣輪廓分離光（暗體、魂系、火焰、鬼魅加強 1px 輪廓勾光，在暗背景一樣一眼看清！）
      // v177：一般妖物只留貼身一圈淡淡的分離光；頭目多一圈更淡的。以前兩圈都很亮，遠看像貼紙
      const rimA1 = boss ? (pose === 'wind' ? 0.66 : isDarkBody ? 0.52 : 0.42) : isDarkBody ? 0.44 : isSpiritFireGhost ? 0.36 : 0.26;
      const rimA2 = boss ? (pose === 'wind' ? 0.24 : 0.14) : 0;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (A(x, y)) continue;
        let near = 9;
        for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (A(x + i, y + j)) near = Math.min(near, Math.max(Math.abs(i), Math.abs(j)));
        if (near === 1) {
          g.fillStyle = MonFx43.rgba(rgb, rimA1);
          g.fillRect(x, y, 1, 1);
        } else if (near === 2 && rimA2) {
          g.fillStyle = MonFx43.rgba(rgb, rimA2);
          g.fillRect(x, y, 1, 1);
        }
      }

      // 3. 貼上精緻雕琢紋理的經典像素主體
      g.drawImage(src, 0, 0);

      // 4. 銳利像素發光眼眸（經典 1px 十字微光＋白點核心；深色眼影或時空砂衛不誤發白光）
      const isDarkEyeTime = (form === 'fin_past' || form === 'fin_now' || form === 'fin_next' || form === 'fin_keeper');
      const eye = isDarkEyeTime ? (form === 'fin_keeper' ? C43.hex('#ffd860') : null) : (d.pal && d.pal.e ? C43.hex(d.pal.e) : null);
      if (eye) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (form === 'fin_keeper' && y > y0 + (y1 - y0) * 0.32) continue; // 沙漏之靈只點亮面具雙眼與頂冠！
        const i = (y * S + x) * 4;
        if (px[i + 3] && Math.abs(px[i] - eye[0]) + Math.abs(px[i + 1] - eye[1]) + Math.abs(px[i + 2] - eye[2]) < 14) {
          if (!boss) continue;   // v177：一般妖物的臉只有幾格大，眼光往外暈會把整張臉蓋掉
          g.fillStyle = `rgba(${eye[0]},${eye[1]},${eye[2]},0.55)`;
          g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
          if (boss && (pose === 'wind' || pose === 'atk')) { g.fillRect(x - 2, y, 5, 1); }
          g.fillStyle = 'rgba(255,255,245,0.6)'; g.fillRect(x, y, 1, 1);
        }
      }

      // 5. 精緻仙俠像素點綴（魂火、火星、蒼虛飄絲、時空碎晶、靈花孢子）
      const k = S0 / 24;
      if (tags.includes('spirit') || tags.includes('ghost') || tags.includes('sprite') || tags.includes('undead')) {
        for (const [sgn, i] of [[-1, 0], [1, 1]]) {
          const fx = C43.clamp(Math.round(sgn < 0 ? x0 - 2 * k : x1 + 1.5 * k), 1, S - 2);
          const fy = C43.clamp(Math.round(y0 + (y1 - y0) * (0.25 + 0.32 * i)) + ((frame + i) % 2), 1, S - 3);
          if (!boss && i === frame) continue;   // v177：左右輪流飄一朵，中間不再有刺眼的白點
          g.fillStyle = MonFx43.rgba(rgb, 0.75); g.fillRect(fx, fy, 1, 2);
          g.fillStyle = MonFx43.rgba(C43.hex(C43.mix(auraHex, '#ffffff', 0.55)), 0.8); g.fillRect(fx, fy + 1, 1, 1);
          g.fillStyle = MonFx43.rgba(rgb, 0.35); g.fillRect(fx, fy - 1, 1, 1);
        }
      }
      if (form === 'swordsman' || form === 'swordwisp' || form === 'fin_past' || form === 'fin_now' || form === 'fin_next') {
        // 劍靈與時空三砂衛：蒼虛飄散靈砂與漸隱微點
        for (let i = 0; i < 8; i++) {
          const fx = C43.clamp(Math.round(x0 + ((h >>> (i * 3)) % Math.max(2, x1 - x0))), 1, S - 2);
          const fy = C43.clamp(Math.round(y1 - 3 + ((i + frame) % 4)), 1, S - 2);
          if (!A(fx, fy)) { g.fillStyle = MonFx43.rgba(rgb, 0.72); g.fillRect(fx, fy, 1, 1); }
        }
      }
      if (form === 'fin_keeper') {
        // 沙漏之靈：四濺的尖銳琉璃碎片與金色崩滅裂光！
        for (const [sx, sy, colHex] of [
          [4, 8, '#bfe0f0'], [35, 9, '#bfe0f0'], [2, 22, '#ffd860'], [37, 23, '#ffd860'],
          [7, 33, '#f4ecd8'], [32, 34, '#f4ecd8'], [6, 15, '#ffd860'], [33, 16, '#bfe0f0'],
        ]) {
          const px0 = C43.clamp(sx + P0, 1, S - 2), py0 = C43.clamp(sy + P0 + (frame ? -1 : 0), 1, S - 2);
          if (!A(px0, py0)) {
            g.fillStyle = colHex; g.fillRect(px0, py0, 1, 1);
            g.fillStyle = 'rgba(255,255,255,0.65)'; g.fillRect(px0 + (sx < S0 / 2 ? 1 : -1), py0 - 1, 1, 1);
          }
        }
      }
      if (tags.includes('fire')) {
        for (let i = 0; i < (boss ? 6 : 3); i++) {
          const fx = Math.round(x0 + ((h >>> (i * 4)) % Math.max(1, x1 - x0)));
          const fy = Math.max(0, y0 - 1 - ((i + frame) % 3));
          g.fillStyle = i % 2 ? '#ffd860' : '#ff7a30'; g.fillRect(fx, fy, 1, 1);
        }
      }
      if (tags.includes('plant')) {
        for (let i = 0; i < 4; i++) {
          const fx = P0 + (h >>> (i * 3)) % S0, fy = Math.max(0, y0 - 1 + ((h >>> (i * 5)) % Math.max(3, (y1 - y0) >> 1)) - frame);
          if (!A(fx, fy)) { g.fillStyle = 'rgba(220,255,170,0.9)'; g.fillRect(fx, fy, 1, 1); }
        }
      }

      // 6. 經典像素動作招式殘影
      if (!mv) MonFx43.drawPoseOverlay(g, id, d, S, cx, cy, x0, x1, y0, y1, rgb, pose, frame);
      else if (mv.ov > 0) { g.globalAlpha = mv.ov; MonFx43.drawPoseOverlay(g, id, d, S, cx, cy, x0, x1, y0, y1, rgb, pose, frame); g.globalAlpha = 1; }   // v191：光弧跟著動作亮起來再淡掉
      return c;
    },
  };

  // ---------- 5. 維持原版 24/32/40 經典遊戲像素網格（精準 2× 整數放大，像素感 100% 保留！）----------
  MonArt.DETAIL43 = DETAIL_OVERLAY;   // v58：重繪過的造型要關掉細節疊圖
  MonArt.poseSprite = function (id, size = 24, pose = 'idle', frame = 0) {
    const form = MonArt.formOf(id), key = 'en43c:' + id + ':' + form + ':' + size + ':' + pose + ':' + frame;   // v57：同一隻在戰場與圖鑑可能是不同造型
    if (PX.cache.has(key)) return PX.cache.get(key);
    const d = ENEMIES[id], fn = MON_DRAW[form];
    let c;
    if (!d || !fn) {
      c = MonArt.old(id);
    } else {
      const P = new MonPix(size);
      // 四邊留白：姿勢傾斜、伸展時身體不會被切掉（畫面上大小不變，見 MonArt.padRect）
      const m = Math.max(8, Math.round(PAD43 * size / 24));
      if (m) {
        P.S = size + 2 * m; P.g = new Array(P.S * P.S).fill(null);
        const put0 = MonPix.prototype.put;
        P.put = function (x, y, L, ns) { return put0.call(this, x + m, y + m, L, ns); };
      }
      const mv = frame >= 200 ? Move191.plan(form, pose, frame - 200) : null;   // v191：細動作的一格（art-08 的 v191motion）
      if (mv) { pose = mv.pose; frame = mv.f; }
      const loop = frame >= 100, lp = loop ? (frame - 100) / MonArt.IDLE : null, fv = loop ? 0.5 - 0.5 * Math.cos(Math.PI * 2 * lp) : frame;
      if (loop) frame = lp < 0.5 ? 0 : 1;
      P.setPose(pose, frame);
      MonArt.LP = lp;
      try {
        fn(P, fv, d);
        if (DETAIL_OVERLAY[form]) DETAIL_OVERLAY[form](P, loop ? fv : frame, id, d);
      } finally { MonArt.LP = null; }
      if (mv) Move191.warp(P, m, mv);
      const tags = d.tags || [];
      const mat = materialOf(id, form, tags);
      c = P.render(d.pal || {}, { boss: MonFx43.isBoss(id, d), tags, form, mat, auraHex: MonFx43.auraHex(id, d) });
      c.pad43 = m;
      try { c = MonFx43.enhance(id, c, frame, pose, mv); } catch (e) { Dbg.err(e); }
    }
    PX.cache.set(key, c);
    return c;
  };

  // 頭目循環動作現在該是哪一格。每一格第一次出現才畫；慢的裝置兩次之間留空檔，還沒畫到的先用上一格，不會卡住
  const loopSt = {};
  MonArt.loopSprite = function (id, size, pose) {
    const fr = 100 + Math.floor((Explore.t || 0) / MonArt.LOOP * MonArt.IDLE) % MonArt.IDLE, form = MonArt.formOf(id), k = id + ':' + form + ':' + size + ':' + pose;
    const st = loopSt[k] || (loopSt[k] = { got: {}, last: null, next: 0 });
    if (!st.got[fr]) {
      const t0 = performance.now();
      if (st.last && t0 < st.next) return st.last;
      st.got[fr] = MonArt.poseSprite(id, size, pose, fr);
      const now = performance.now(); st.next = now + (now - t0) * 6;
    }
    return (st.last = st.got[fr]);
  };

  Layers.add('MonArt.sprite', 'v43mon', function (id, size = 24, frame = 0) {
    return MonArt.poseSprite(id, size, 'idle', frame);
  }, MonArt);
  // 有留白的圖：把「原本要畫成 w×h 的位置」往外擴，讓身體還是一樣大
  MonArt.padRect = function (spr, x, y, w, h) {
    const p = (spr && spr.pad43) || 0; if (!p) return [x, y, w, h];
    const n = spr.width - 2 * p, sx = w / n, sy = h / n;
    return [Math.round(x - p * sx), Math.round(y - p * sy), Math.round(w + 2 * p * sx), Math.round(h + 2 * p * sy)];
  };
  // 反過來：從擴大後的位置算回身體本來的位置（v39mfx 用寬度認是哪一隻）
  MonArt.innerX = function (spr, dx, dw) {
    const p = (spr && spr.pad43) || 0; if (!p) return [dx, dw];
    const s = dw / spr.width;
    return [dx + p * s, Math.round(dw - 2 * p * s)];
  };

  // 實戰自動依狀態切換經典遊戲像素四態動作點陣圖
  if (typeof Explore !== 'undefined') {
    Layers.add('Explore.enemySprite', 'v43mon', function (id, size) {
      try { const c = Move191.sprite(id, size || 24); if (c) return c; } catch (e) { Dbg.err(e, 'Move191'); }   // v191：細動作；下面是沒有造型資料時的舊畫法
      let fr = MonArt.frame(), pose = 'idle';
      try {
        const r = Explore.run, b = r && (r.battle || Explore.lastFoes);
        if (b && b.id === id) {
          const now = typeof Mfx39 !== 'undefined' && Mfx39.now ? Mfx39.now() : Date.now();
          const st = typeof Mfx39 !== 'undefined' && Mfx39.strk && Mfx39.strk.get(b);
          const wd = typeof Mfx39 !== 'undefined' && Mfx39.wind && Mfx39.wind.get(b);
          if (Explore.anim && Explore.anim.enemyHit > 0.08) pose = 'hurt';
          else if ((Explore.anim && Explore.anim.enemyLunge > 0.04) || (st && now >= st.t0 && now < st.t0 + st.d)) pose = 'atk';
          else if (b.charging || (wd && now >= wd.t0 && now <= wd.t0 + wd.d + 120)) pose = 'wind';
        } else if (b && b.adds) {
          const now = typeof Mfx39 !== 'undefined' && Mfx39.now ? Mfx39.now() : Date.now();
          const a = b.adds.find(u => u && u.id === id && u.hp > 0);
          if (a) {
            const st = typeof Mfx39 !== 'undefined' && Mfx39.strk && Mfx39.strk.get(a);
            const wd = typeof Mfx39 !== 'undefined' && Mfx39.wind && Mfx39.wind.get(a);
            if (a.hit > 0.08) pose = 'hurt';
            else if (a.lunge > 0.04 || (st && now >= st.t0 && now < st.t0 + st.d)) pose = 'atk';
            else if (wd && now >= wd.t0 && now <= wd.t0 + wd.d + 120) pose = 'wind';
          }
        }
      } catch (e) { Dbg.err(e); }
      if ((pose === 'idle' || pose === 'wind') && ENEMIES[id] && ENEMIES[id].boss && typeof BOSS57 !== 'undefined' && BOSS57.T[id]) return MonArt.loopSprite(id, size || 24, pose);
      return MonArt.poseSprite(id, size || 24, pose, fr);
    }, Explore);
  }

  if (typeof Bestiary !== 'undefined') Bestiary.urls = {};
  globalThis.MonFx43 = MonFx43;
})();

;
// ===== [v43char.js] 角色像素圖與日常戰鬥動作（v101：外觀帶 `fig` 就照它畫衣服、瀏海、眼睛、配飾 =====
// ============================================================
//  v43：經典遊戲像素風・全角色點陣圖、日常動作與戰鬥動作精緻雕琢
//  ・維持原版 12×18 經典遊戲像素網格（畫面 1× / 2× 整數放大，像素顆粒感 100% 保留！）
//  ・在經典像素格內細緻雕琢：
//    1. 多階色相偏移質感：髮絲高光與陰影、膚色立體微影、衣袍褶皺與布紋質感
//    2. 38 位角色各自專屬的服飾剪裁、瀏海神韻、眼神色澤與招牌配飾
//       （狐尾、背劍、雉雞翎、道符、佛珠、護目鏡、偃甲靈核、陰陽雙色袍、星環、沙漏紋……）
//    3. 動作圖全面升級：行走雙臂擺動＋衣擺髮尾晃動＋33 種夜晚招牌動作同步換上細緻新角色與立體袖臂
//    4. 戰鬥動作強化：前搖蓄勢後傾聚氣／出手前衝跨步／多階質感兵器／角色專屬色系劍氣與招式光軌
//  （載入順序：index.html 中接在 v43mon.js 之後）
// ============================================================

(function () {
  if (typeof PX === 'undefined' || typeof buildCharGrid !== 'function' || typeof charPalette !== 'function') return;

  // ---------- 1. 經典像素色階工具（離散階梯，保持清脆像素感）----------
  const CH43 = {
    clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
    hex(c) {
      if (!c || c[0] !== '#') return [120, 120, 130];
      let s = c.slice(1);
      if (s.length === 3) s = s.split('').map(x => x + x).join('');
      const n = parseInt(s, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    },
    rgb(r, g, b) {
      return '#' + [r, g, b].map(v => CH43.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    },
    mix(a, b, t) {
      const A = CH43.hex(a), B = CH43.hex(b);
      t = CH43.clamp(t, 0, 1);
      return CH43.rgb(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
    },
    // 經典遊戲像素色相偏移：亮偏暖玉、暗偏冷靛
    tone(c, amt) {
      const [r, g, b] = CH43.hex(c);
      if (amt < 0) {
        const t = -amt;
        return CH43.rgb(r * (1 - t * 0.86) + 12 * t, g * (1 - t * 0.80) + 10 * t, b * (1 - t * 0.62) + 26 * t);
      }
      const t = amt;
      return CH43.rgb(r + (254 - r) * t * 0.86, g + (246 - g) * t * 0.82, b + (226 - b) * t * 0.70);
    },
  };

  // ---------- 2. 38 位角色專屬外觀設定（服裝剪裁、瀏海、眼神色、個人特徵、戰鬥光效色）----------
  // outfit: innkeeper | chef | wuxia | scholar | armor | daoist | fox | dancer | smith | mech |
  //         nature | herb | monk | elder | official | pirate | desert | constable | mirror | sea | time | kid
  // bangs:  neat | sideL | sideR | part | spiky | soft | swept | bald | fringe
  // eye:    bright | sharp | gentle | smile | mystic | cool
  // 2026-12-27 起，外觀帶 spec 的人（夥伴、主角、幾位劇情人物）整張照概念圖畫在下面的 CHAR_ROWS，
  // 這裡的 outfit、trait 只剩路人和摘下帽子的時候會用到；eye、eyeCol、fx 照樣有用。
  const CHAR_SPEC = {
    player:   { outfit: 'innkeeper', bangs: 'sideR',  eye: 'bright', eyeCol: '#243048', fx: '#ffe078', trait: 'coin' },
    player_f: { outfit: 'innkeeper', bangs: 'soft',   eye: 'bright', eyeCol: '#382438', fx: '#ffb8c8', trait: 'ribbon' },
    lian:     { outfit: 'chef',      bangs: 'soft',   eye: 'bright', eyeCol: '#4a2818', fx: '#ffb050', trait: 'scarf' },
    qing:     { outfit: 'wuxia',     bangs: 'sideR',  eye: 'sharp',  eyeCol: '#14483a', fx: '#78f0c8', trait: 'swordhilt' },
    mo:       { outfit: 'scholar',   bangs: 'part',   eye: 'gentle', eyeCol: '#24405a', fx: '#80d0b8', trait: 'pendant' },
    miao:     { outfit: 'nature',    bangs: 'fringe', eye: 'smile',  eyeCol: '#206020', fx: '#a8f078', trait: 'leaf' },
    shan:     { outfit: 'armor',     bangs: 'spiky',  eye: 'sharp',  eyeCol: '#3a2010', fx: '#f0b050', trait: 'pauldron' },
    jiu:      { outfit: 'fox',       bangs: 'sideL',  eye: 'mystic', eyeCol: '#c02848', fx: '#ff8090', trait: 'foxtail' },
    tie:      { outfit: 'smith',     bangs: 'spiky',  eye: 'bright', eyeCol: '#6a2810', fx: '#ff9838', trait: 'rivets' },
    xuan:     { outfit: 'daoist',    bangs: 'spiky',  eye: 'mystic', eyeCol: '#3878e0', fx: '#ffe860', trait: 'taiji' },
    uncle:    { outfit: 'elder',     bangs: 'part',   eye: 'smile',  eyeCol: '#3a2a1e', fx: '#e0c080', trait: 'scarf' },
    judge:    { outfit: 'official',  bangs: 'neat',   eye: 'sharp',  eyeCol: '#2a1814', fx: '#ffd860', trait: 'badge' },
    jinling:  { outfit: 'chef',      bangs: 'fringe', eye: 'bright', eyeCol: '#5a2210', fx: '#ffd850', trait: 'bells' },
    shenyan:  { outfit: 'constable', bangs: 'sideR',  eye: 'sharp',  eyeCol: '#182038', fx: '#e05050', trait: 'badge' },
    ruyan:    { outfit: 'scholar',   bangs: 'sideL',  eye: 'mystic', eyeCol: '#482468', fx: '#d8a8ff', trait: 'shawl' },
    aishan:   { outfit: 'desert',    bangs: 'neat',   eye: 'bright', eyeCol: '#3a2212', fx: '#f8b848', trait: 'gem' },
    yan:      { outfit: 'swordmaster', bangs: 'swept', eye: 'cool',  eyeCol: '#3860a8', fx: '#b8e8ff', trait: 'backsword' },
    xiefu:    { outfit: 'mech',      bangs: 'neat',   eye: 'mystic', eyeCol: '#18b8d0', fx: '#60f0ff', trait: 'mechcore' },
    lubu:     { outfit: 'armor',     bangs: 'spiky',  eye: 'sharp',  eyeCol: '#8a1414', fx: '#ff6840', trait: 'general' },
    yaoguang: { outfit: 'daoist',    bangs: 'soft',   eye: 'mystic', eyeCol: '#5844b8', fx: '#d8c4ff', trait: 'starbrooch' },
    baizhi:   { outfit: 'herb',      bangs: 'soft',   eye: 'gentle', eyeCol: '#1e5a44', fx: '#98f0c0', trait: 'medbox' },
    moyu:     { outfit: 'wuxia',     bangs: 'sideR',  eye: 'sharp',  eyeCol: '#2a3a1c', fx: '#b8e080', trait: 'quiver' },
    aniu:     { outfit: 'wuxia',     bangs: 'spiky',  eye: 'bright', eyeCol: '#2a1a10', fx: '#e8b870', trait: 'towel' },
    sunpo:    { outfit: 'elder',     bangs: 'part',   eye: 'smile',  eyeCol: '#3a2230', fx: '#f0d098', trait: 'shawl' },
    haire:    { outfit: 'sea',       bangs: 'soft',   eye: 'mystic', eyeCol: '#186878', fx: '#78f0e8', trait: 'pearl' },
    mohui:    { outfit: 'mirror',    bangs: 'swept',  eye: 'cool',   eyeCol: '#4a5898', fx: '#c8d8ff', trait: 'splitcloth' },
    mohui_f:  { outfit: 'mirrorF',   bangs: 'none',   eye: 'cool',   eyeCol: '#5a68a8', fx: '#c8d8ff', trait: 'splitcloth', skirt: 'mirrorF' },
    tiangu:   { outfit: 'chef',      bangs: 'soft',   eye: 'smile',  eyeCol: '#5a2838', fx: '#ffb8d0', trait: 'bow' },
    hailao:   { outfit: 'pirate',    bangs: 'spiky',  eye: 'sharp',  eyeCol: '#1c3050', fx: '#70c4ff', trait: 'earring' },
    zhongwan: { outfit: 'daoist',    bangs: 'fringe', eye: 'gentle', eyeCol: '#6a4414', fx: '#ffe088', trait: 'bellchest' },
    guqu:     { outfit: 'scholar',   bangs: 'swept',  eye: 'gentle', eyeCol: '#203a7a', fx: '#98dcff', trait: 'piparibbon' },
    hongxiao: { outfit: 'dancer',    bangs: 'fringe', eye: 'bright', eyeCol: '#8a1830', fx: '#ff7090', trait: 'shawl' },
    xiaoqi:   { outfit: 'wuxia',     bangs: 'spiky',  eye: 'bright', eyeCol: '#3a2214', fx: '#ffd060', trait: 'scarf' },
    qiushui:  { outfit: 'sea',       bangs: 'sideL',  eye: 'bright', eyeCol: '#184a68', fx: '#80dcff', trait: 'rope' },
    laohuai:  { outfit: 'elder',     bangs: 'part',   eye: 'smile',  eyeCol: '#382a1a', fx: '#b8e078', trait: 'scarf' },
    curiokid: { outfit: 'kid',       bangs: 'fringe', eye: 'bright', eyeCol: '#3a2414', fx: '#ffe080', trait: 'pouch' },
    huiming:  { outfit: 'monk',      bangs: 'bald',   eye: 'smile',  eyeCol: '#3a2818', fx: '#ffe890', trait: 'beads' },
    xueshou:  { outfit: 'demonchef', bangs: 'swept',  eye: 'sharp',  eyeCol: '#a01824', fx: '#ff4858', trait: 'bloodcollar' },
    shiguang: { outfit: 'time',      bangs: 'soft',   eye: 'mystic', eyeCol: '#a07018', fx: '#ffe490', trait: 'hourglass' },
    shiguang_f: { outfit: 'timeF',   bangs: 'soft',   eye: 'mystic', eyeCol: '#a07018', fx: '#ffe490', trait: null, skirt: 'timeF' },
  };

  // 性別另一版：帽子、頭髮、衣服另外畫在 CHAR_ROWS，眼神、光效跟原本那一列一樣
  for (const k of ['qing_m', 'mo_f', 'xuan_f', 'shenyan_f']) CHAR_SPEC[k] = { ...CHAR_SPEC[k.slice(0, -2)] };
  // 為既有的 LOOKS / PLAYER_LOOKS / FLIP 標記角色代號，並提供指紋反查
  const FP_MAP = new Map();
  function fpKey(lk) {
    if (!lk) return '';
    return [lk.cloth || '', lk.hair || '', lk.acc || '', lk.accent || '', (lk.style || []).join(',')].join('|');
  }
  function tagLooks() {
    if (typeof LOOKS !== 'undefined') {
      for (const id of Object.getOwnPropertyNames(LOOKS)) {
        const lk = LOOKS[id];
        if (!lk || typeof lk !== 'object') continue;
        if (!lk._cid) {
          try { Object.defineProperty(lk, '_cid', { value: id, configurable: true, writable: true, enumerable: false }); } catch (e) { Dbg.err(e); }
        }
        FP_MAP.set(fpKey(lk), id);
      }
    }
    if (typeof PLAYER_LOOKS !== 'undefined') {
      if (PLAYER_LOOKS.m) {
        try { Object.defineProperty(PLAYER_LOOKS.m, '_cid', { value: 'player', configurable: true, writable: true, enumerable: false }); } catch (e) { Dbg.err(e); }
        FP_MAP.set(fpKey(PLAYER_LOOKS.m), 'player');
      }
      if (PLAYER_LOOKS.f) {
        try { Object.defineProperty(PLAYER_LOOKS.f, '_cid', { value: 'player_f', configurable: true, writable: true, enumerable: false }); } catch (e) { Dbg.err(e); }
        FP_MAP.set(fpKey(PLAYER_LOOKS.f), 'player_f');
      }
    }
    if (typeof FLIP !== 'undefined') {
      for (const id in FLIP) {
        for (const g of ['m', 'f']) {
          const lk = FLIP[id] && FLIP[id][g] && FLIP[id][g].look;
          if (lk) {
            try { Object.defineProperty(lk, '_cid', { value: id, configurable: true, writable: true, enumerable: false }); } catch (e) { Dbg.err(e); }
            FP_MAP.set(fpKey(lk), id);
          }
        }
      }
    }
  }
  tagLooks();

  function charIdOf(look) {
    if (!look) return null;
    if (look._cid) return look._cid;
    const fp = fpKey(look);
    if (FP_MAP.has(fp)) return FP_MAP.get(fp);
    // 性別切換後的少掌櫃偵測
    if (typeof PLAYER_LOOKS !== 'undefined' && PLAYER_LOOKS.f && look.cloth === PLAYER_LOOKS.f.cloth && look.hair === PLAYER_LOOKS.f.hair) return 'player_f';
    if (typeof LOOKS !== 'undefined') {
      for (const id of Object.getOwnPropertyNames(LOOKS)) {
        if (LOOKS[id] === look) return id;
      }
    }
    return null;
  }
  function specOf(look, explicitId) {
    // v101：外觀上自己帶了 fig（評審、各種客人），就照它畫
    if (look && look.fig) return Object.assign({ id: 'guest', outfit: 'innkeeper', bangs: 'neat', eye: 'bright', eyeCol: '#241c20', fx: '#ffe088', trait: null }, look.fig);
    const id = explicitId || charIdOf(look);
    if (look && look.spec && CHAR_SPEC[look.spec]) return { ...CHAR_SPEC[look.spec], id: id || look.spec };   // 莫回、拾光的女版：衣服頭髮照另一列，其他仍算同一個人
    if (id && CHAR_SPEC[id]) return { id, ...CHAR_SPEC[id] };
    // 路人／客人：依髮型與布色自動挑出合適的經典剪裁與眼神，一樣細緻有質感！
    const st = (look && look.style) || [];
    const outfit = st.includes('scholarcap') ? 'scholar'
      : st.includes('bald') ? 'monk'
      : st.includes('beard') ? 'elder'
      : st.includes('hat') ? 'wuxia'
      : st.includes('flower') || st.includes('bun') ? 'innkeeper'
      : 'innkeeper';
    return { id: id || 'guest', outfit, bangs: st.includes('bald') ? 'bald' : 'neat', eye: 'bright', eyeCol: '#241c20', fx: '#ffe088', trait: null };
  }

  // ---------- 3. 擴充版經典像素調色盤（4 階布紋、3 階髮絲、眼神色、白襯領、金飾高光）----------
  const origCharPalette = charPalette;
  charPalette = function (look, explicitId) {
    const sp = specOf(look, explicitId);
    const base = origCharPalette(look);
    const hair = look.hair || '#2b2230';
    const cloth = look.cloth || '#6a6a6a';
    const clothS = look.clothS || CH43.tone(cloth, -0.26);
    const accent = look.accent || '#c8a050';
    const acc = look.acc || CH43.tone(hair, 0.30);
    const skin = look.skin || '#f6d3b3';
    const pants = look.pants || '#3a2a20';
    // 描邊用的深色：白髮、白衣的人照比例調暗會變成淺灰，在亮的背景上輪廓會散掉，所以再往深色壓到固定的亮度以下
    const edge = (c) => { let h = c; for (let i = 0; i < 6; i++) { const n = parseInt(h.slice(1), 16), l = ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11); if (l <= 92) break; h = CH43.mix(h, '#2a2038', 0.22); } return h; };
    return Object.assign(base, look.hand ? { hand: look.hand } : null, {
      // 髮絲 3 階（H 暖亮光、h 本色、Z 深髮絲影）
      H: CH43.tone(hair, 0.34),
      Z: CH43.tone(hair, -0.26),
      // 皮膚 2 階＋腮紅微調
      S: CH43.tone(skin, -0.14),
      m: CH43.mix(skin, '#ea7878', 0.42),
      // 眼神（e 深瞳、E 角色專屬虹膜亮色、y 眼神小反光點）
      e: CH43.tone(sp.eyeCol || '#1a1010', -0.28),
      E: sp.eyeCol || '#2a2230',
      y: CH43.mix('#ffffff', sp.eyeCol || '#e8f0ff', 0.20),
      // 衣料 4 階（L 亮摺、c 主色、C 中暗、K 深褶）
      L: CH43.tone(cloth, 0.24),
      C: clothS,
      K: CH43.tone(clothS, -0.26),
      // 內襯白領／圍裙／絲紗（w 溫白、W 陰影白）
      w: '#f6f0e4',
      W: '#d4cab8',
      // 裝飾金邊／腰帶／玉飾（b 本色、B 高光、D 深金影）
      b: accent,
      B: CH43.tone(accent, 0.36),
      D: CH43.tone(accent, -0.28),
      // 配件高光（a 本色、A 暗、g 亮點）
      g: CH43.tone(acc, 0.38),
      // 褲與靴（p 本色、P 暗影、f 鞋底、F 鞋亮點）
      P: CH43.tone(pants, -0.25),
      F: CH43.tone(pants, 0.18),
      // 靈氣／金屬銀（v 精鋼亮銀、V 精鋼暗銀、r 緋紅點綴）
      v: '#e8eff6',
      V: '#8e9cac',
      r: '#d83a36',
      // 精準柔化描邊（隨鄰色深調，清晰不糊）
      q: edge(CH43.tone(hair, -0.52)),
      k: edge(CH43.tone(clothS, -0.48)),
      d: edge(CH43.tone(skin, -0.48)),
      j: edge(CH43.tone(acc, -0.54)),
      u: '#2a1a14',
      // v101：配飾用的固定色（G 金、Y 暗金、n 葉綠、N 深綠、t 木頭、T 深木頭）
      G: '#f2c84a', Y: '#b8862a', n: '#6ab04a', N: '#3e7a30', t: '#9a6a3a', T: '#5e3c1e',
    });
  };

  // ---------- 4. 12×18 精雕角色點陣生成（服飾紋理＋專屬瀏海眼神＋個人招牌配飾＋動態走路！）----------
  const OUTFIT_BODY = {
    // 每套為 row 10..15（共 6 行 × 12 欄，嚴格對齊原版 12×18 身體座標與手的位置！）
    innkeeper: [
      '...owbBwo...',
      '..oLcwccCo..',
      '.osLcbccCso.',
      '..obBbbBbo..',
      '..oLcwccCo..',
      '.ocLcwccCko.',
    ],
    chef: [
      '...owbbwo...',
      '..oLcwccCo..',
      '.osLcbccCso.',
      '..obBwwBbo..',
      '..oCwwWwCo..',
      '.ocCwwWwCko.',
    ],
    demonchef: [
      '...orrcco...',
      '..oLcrKcCo..',
      '.osLcrKcCso.',
      '..oDrBBrDo..',
      '..oLCrKCCo..',
      '.ocCKrrKCko.',
    ],
    wuxia: [
      '...obccbo...',
      '..oLbcccCo..',
      '.osLcbccCso.',
      '..obBbbBbo..',
      '..oLcKccCo..',
      '.ocLbKbCCko.',
    ],
    scholar: [
      '...owwcwo...',
      '..oLcwwcCo..',
      '.osLcwBcCso.',
      '..oCbbbbCo..',
      '..oLcwBcCo..',
      '.ocLcwccCko.',
    ],
    armor: [
      '..oBLccLBo..',
      '..oLBccBLo..',
      '.osCcbccCso.',
      '..oDBbbBDo..',
      '..oLCccCLo..',
      '.ocCKbbKCko.',
    ],
    daoist: [
      '...owwcwo...',
      '..oLcwBcCo..',
      '.osLcwwcCso.',
      '..oDbBbbDo..',
      '..oLcwccCo..',
      '.oCLcwccCKo.',
    ],
    swordmaster: [
      '...oDbbDo...',
      '..oLbwwbCo..',
      '.osLcwbcCso.',
      '..oDbBBbDo..',
      '..oLcwccCo..',
      '.oCLcKccCKo.',
    ],
    fox: [
      '...owwwwo...',
      '..oLcwccCo..',
      '.osLcbBcCso.',
      '..obBbbBbo..',
      '..oLcwccCo..',
      '.ocLcBccCko.',
    ],
    dancer: [
      '...obwwbo...',
      '..oLcBccCo..',
      '.osLcbBcCso.',
      '..oBbBBbBo..',
      '..oLcbccCo..',
      '.oBLcbccBKo.',
    ],
    smith: [
      '...oDbbDo...',
      '..oLDDDDCo..',
      '.osLDBDDMso.'.replace('M', 'C'),
      '..obBbbBbo..',
      '..oCDDDDCo..',
      '.ocCDDDDCko.',
    ],
    mech: [
      '...obbbbo...',
      '..oLcaaCCo..',
      '.osLcaagCso.',
      '..oDbaabDo..',
      '..oLCccCCo..',
      '.ocDbccbDko.',
    ],
    nature: [
      '...obwwbo...',
      '..oLcbccCo..',
      '.osLcbBcCso.',
      '..oBbwwbBo..',
      '..oLcwccCo..',
      '.ocLcKccCko.',
    ],
    herb: [
      '...owwcwo...',
      '..oLcwccCo..',
      '.osLcwcbCso.',
      '..oCbbBbCo..',
      '..oLcwccCo..',
      '.ocLcwccCko.',
    ],
    monk: [
      '...osbbso...',
      '..oLbBBbCo..',
      '.osLbccCCso.',
      '..oCbbbbCo..',
      '..oLccCCCo..',
      '.ocLccCCCko.',
    ],
    elder: [
      '...owwwwo...',
      '..oLCwwCCo..',
      '.osLCwBcCso.',
      '..oCbbbbCo..',
      '..oLCccCCo..',
      '.ocLCccCCko.',
    ],
    official: [
      '...owbbwo...',
      '..oLcBBcCo..',
      '.osLcBBcCso.',
      '..oDBBBbDo..',
      '..oLcbccCo..',
      '.ocLcbccCko.',
    ],
    pirate: [
      '...oswwso...',
      '..oLcwwcCo..',
      '.osLBwwBso..'.slice(0, 12).replace('..', '.'),
      '..obBbbBbo..',
      '..oLcwccCo..',
      '.ocLcKccCko.',
    ],
    desert: [
      '...obwwbo...',
      '..oLBccBCo..',
      '.osLcbBcCso.',
      '..oBbBBbBo..',
      '..oLcbccCo..',
      '.ocLBccBCko.',
    ],
    constable: [
      '...obccbo...',
      '..oLbccBCo..',
      '.osLcbccCso.',
      '..obBbbBbo..',
      '..oLcbccCo..',
      '.ocLbccBCko.',
    ],
    mirror: [
      '...owbbco...',
      '..owWbbCCo..',
      '.oswWbBCKso.',
      '..obBbbBbo..',
      '..owWbcCCo..',
      '.owwWbcCCko.',
    ],
    sea: [
      '...oabbbo...',
      '..oLcaacCo..',
      '.osLcaBcCso.',
      '..oCbbbbCo..',
      '..oLcaacCo..',
      '.ocLcaacCko.',
    ],
    time: [
      '...owBBwo...',
      '..oLcBBcCo..',
      '.osLcwBcCso.',
      '..oBbBBbBo..',
      '..oLcwccCo..',
      '.oWLcwccWKo.',
    ],
    // 莫回女版：深紫藍長裙，領口、胸前、裙襬有銀色的鏡裂紋，腰上一條銀白寬帶
    mirrorF: [
      '...okwwko...',
      '..oLcwKbCo..',
      '.osLcCbcCso.',
      '..oDbbbbDo..',
      '..oLccbKCo..',
      '.oLbcCKcbKo.',
    ],
    // 拾光女版：米白長裙滾淡金邊，金色腰帶上一條水藍細帶
    timeF: [
      '...obwwbo...',
      '..oLcbwbCo..',
      '.osLccbbCso.',
      '..oDbaabDo..',
      '..oLccaCCo..',
      '.oLccbaccCo.',
    ],
    kid: [
      '...owbbwo...',
      '..oLcbccCo..',
      '.osLcbBcCso.',
      '..obBbbBbo..',
      '..oLcwccCo..',
      '.ocLcbccCko.',
    ],
  };
  // 長裙的下襬：第 16、17 列（站著、左腳在前、右腳在前、跨開腿出招）。中間留一格開衩，腿跨開時才不會裂出一條縫
  const SKIRT = {
    mirrorF: {
      idle: ['.obcbKkccbo.', '...ofo.ofo..'], walk: ['obcbcKkccbo.', '..ofo...oo..'], walk2: ['.obcbKkcccbo', '..oo...ofo..'],
      wide: ['.oLbcbcKkcbccbo.', '..oFfo...oFfo...'],
    },
    timeF: {
      idle: ['.bLbcKkcLbL.', 'G..KwK.KwK.b'], walk: ['bLcbcKkcbLb.', '.GKwK...KK.G'], walk2: ['.bLbcKkcbcLb', 'G.KK...KwKG.'],
      wide: ['.bLbLcbKkcbLcbL.', 'G.KwwK.b.KwwK.G.'],
    },
  };
  // 照概念圖整張畫好的人（2026-12-27）：18 列 × 12 字，帽子、頭髮、衣服、鞋都在裡面。外觀帶 spec 才會用到，代號跟 CHAR_SPEC 同一列。
  // 走路、出招、坐下的時候，手腳和裙襬由 rowsGrid、rowsSkirt 自己變，這裡只寫站著的樣子。
  // w1、w2：左腳、右腳在前的時候要換掉的格子 [欄, 列, 字母]（馬尾、飄帶、翎子擺動）
  const CHAR_ROWS = {
/*ROWS*/
    player: { rows: [   // 雲生（男主角）
      '.....oo.....', '....oHho....', '...obbbbo...', '..ohhhhhbo..', '.ohHHhhHhbo.', '.ohHHhhhZZo.',
      '.ohhshsshZo.', '.ossessesso.', '.osmEssEmso.', '..oSssssSo..', '...oLwwCo...', '..oLcwccCo..',
      '.osLccccCso.', '..oBbbbbDo..', '..oLcccwCo..', '.oLLcccWCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    player_f: { rows: [   // 雲裳（女主角）
      '...oooo.....', '..oHhhHo....', '.ogaBbooo...', 'ohhHhhhhho..', 'ohhHHhhHhho.', 'ohhHHhhhZZo.',
      'ohhhshsshho.', 'ohssessesso.', 'ohsmEssEmso.', 'ohoSssssSo..', '.o.oLwwCo...', '..oLcwccCo..',
      '.osLccccCso.', '..oBbbbbDo..', '..oLccbwCo..', '.oLLccDWCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    lian: { rows: [   // 阿蓮
      '............', '............', '...oooooo...', '..owwwwwWo..', '.owhHHhhHWo.', 'gahHHhhhZZo.',
      'aghhshsshho.', 'ohssessesso.', 'ohsmEssEmso.', '.ooSssssSo..', '...oBssbo...', '..oLcbbcCo..',
      '.osLbcccCso.', '..oCcccCCo..', '..oFLccCPo..', '.oFpLccCpPo.', '.oFFppppPPo.', '..ofo..ofo..',
    ], back: { 13: '...wwwwWW...' } },
    qing: { rows: [   // 蘇嵐（女）
      '...oooo.....', '..oHhhHo....', '.ooobbooo...', 'ohhHhhhhho..', 'ohhHHhhHhho.', 'bbBbbbbbbbo.',
      'ohhhshsshho.', 'ohssessesso.', 'ohssEssEsso.', 'ohoSssssSo..', '.o.oBssbo...', '..oLcbbcCo..',
      '.osLbcccCso.', '..oFppppPo..', '..oLbcccCo..', '.oLLbcccCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    qing_m: { rows: [   // 蘇嵐（男）
      '....oooo....', '....oHho....', '...oohhoo...', '..ohHhhHho..', '.ohHHhhHhho.', '.oBbbbbbbbo.',
      '.ohhshsshZbb', '.ossessesso.', '.ossEssEsso.', '..oSssssSo..', '...oBssbo...', '..oLcbbcCo..',
      '.osLbcccCso.', '..oFppppPo..', '..oLbcccCo..', '.oLLbpPcCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    mo: { rows: [   // 白墨（男）
      '..oooooooo..', '..oaaggaao..', '.oaaaaaaaao.', '.oAAbbbbAAo.', '.ohHHhhHhho.', '.ohHHHZhZZo.',
      '.ohhsssshho.', '.ossEssEsso.', '.osmessemso.', '..oSssssSo..', '...obwwbo...', '..oLcbbCCo..',
      '.osLLbcCCso.', '..oBbbbbDo..', '..oLLbcCCo..', '.oLLcbccCCo.', '.oLLccccCCo.', '..oFo..oFo..',
    ] },
    mo_f: { rows: [   // 白墨（女）
      '..oooooooo..', '..oaaggaao..', '.oaaaaaaaao.', '.oAAbbbbAAo.', '.ohHHhhHhab.', '.ohHHHZhZZao',
      'ohhhsssshhAo', 'ohssEssEssho', 'oHsmessemsZo', 'ohoSssssSoho', 'oh.obwwbo.ho', 'oZoLcbbCCoZo',
      '.osLLbcCCso.', '..oBbbbbDo..', '..oLLbcCCo..', '.oLLcbccCCo.', '.oLLccccCCo.', '..oFo..oFo..',
    ] },
    miao: { rows: [   // 青苗
      '....a..a....', '.oo..aa..oo.', 'obhoooooohbo', 'ohohhhhhhoho', '.ohHHhhHhho.', '.ohHHhhhZZo.',
      '.ohhHsshhho.', '.osssssssso.', '.osmessemso.', '..oSssssSo..', '...oLwwCo...', '..oLLcccCo..',
      '.osLLcccCso.', '..oBbbbbDo..', '..oLLccbCo..', '.oCCCaaaAAo.', '..osso.osso.', '..otTo.otTo.',
    ] },
    shan: { rows: [   // 鐵山
      '....oooo....', '....oHho....', '...oohhoo...', '..ohhhhhho..', '.ohHHhhHhho.', '.oBbbbbbbbo.',
      'Bbhhshsshho.', '.ossessesso.', '.ossEssEsso.', '..ohhhhhho..', '...oLwwCo...', '..owWLccCo..',
      '.oswWLccCso.', '..ogaaaaAo..', '..oLaLccCo..', '.oLLacccCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    jiu: { rows: [   // 胡九娘
      '..o......o..', '.omo....omo.', '.oaaooooaao.', '..ohhhhhho..', '.ohHHhhHhGo.', '.ohHHhhhZGY.',
      'ohZssshhhhho', 'ohssEssEssho', 'oHsmessemsZo', 'ohoSssssSoho', 'gaooLwwCooag', '.goLccccCog.',
      'aosLccccCsoa', 'gaoBbbbbDoag', '.goLccbCCog.', 'aoLLccBccCoa', '.oLLccccCCo.', '..oFo..oFo..',
    ], back: { 13: '...BogaoD...', 14: '...ogaaAo...', 15: '..LogaaAoC..', 16: '..LLogAoCK..' } },
    tie: { rows: [   // 姜鐵兒
      '.....oooo...', '....oHHhho..', '...oohhhhho.', '..ohHHhhhho.', '.oTgaTTgaTho', '.ohaAhhaAhho',
      '.ohhshsshhho', '.ossessessho', '.osmEssEmsho', '..oSssssSoho', '...oLwwco.o.', '..oLLccCCo..',
      '.osLLccCCso.', '..ottttTTo..', '..oBbbbDDo..', '.oBBbbbbDDo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    xuan: { rows: [   // 玄塵（男）
      '.....BB.....', '...obBBbo...', '...ohhhho...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHsssshZo.',
      '.ohssssssho.', '.ossEssEsso.', '.osmessemso.', '..oSssssSo..', '...owwwwo...', '..owacwAwo..',
      '.oswaawAAso.', '..oaBbbbAo..', '..owaaaAWo..', '.owWaaaAWWo.', '..owWo.owWo.', '..oPpo.oPpo.',
    ], back: { 10: '....wwWW....', 11: '...wgaaAW...', 12: '...wgaaAW...', 14: '...wgaaAW...', 15: '..wwgaaAWW..' } },
    xuan_f: { rows: [   // 玄塵（女）
      '.....BB.....', '...obBBbo...', '...ohhhho...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHhsshhZo.',
      '.ohhssssshoo', '.ossEssEssho', '.osmessemsHo', '..oSssssSoho', '...owwwwohho', '..owacwAwoZo',
      '.oswaawAAsb.', '..oaBbbbAo..', '..owaaaAWo..', '.owWaaaAWWo.', '..owWo.owWo.', '..oPpo.oPpo.',
    ], back: { 10: '....wwWW....', 11: '...wgaaAW...', 12: '...wgaaAW...', 14: '...wgaaAW...', 15: '..wwgaaAWW..' } },
    jinling: { rows: [   // 金鈴
      '............', '............', '.o.oooooo.o.', 'obohhhhhhobo', 'oghHHhhHhhgo', 'ohhHHhhhZZho',
      'ohhhHsshhhho', 'ohssessessho', 'ohsmEssEmsho', 'ohoSssssSoho', '.o.obwwbo.o.', '..oLLbcCCo..',
      '.osLLcbCCso.', '..owwwwWWo..', '..oBwwwWDo..', '.oBBwwwWDDo.', '.oBBbbbbDDo.', '..oFo..oFo..',
    ] },
    shenyan: { rows: [   // 沈硯（男）
      '...oooooo...', '...ogaaao...', '..obgaaabo..', '..ogaaaaAo..', '.oagaaaaAAo.', '.oAAAAAAAAo.',
      '.ohssssssZo.', '.ossessesso.', '.ossEssEsso.', '..oSssssSo..', '...oBbbDo...', '..oLcwwCCo..',
      '.osLLccCCso.', '..oaaGYAAo..', '..oLLcKCCo..', '.oLLccKCCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    shenyan_f: { rows: [   // 沈硯（女）
      '...oooooo...', '...ogaaao...', '.oBgaaaaAbo.', '..ogaaaaAo..', '.oagaaaaAAo.', 'ooAAAAAAAAo.',
      'ohhhssssZZo.', 'ohssessesso.', 'ohssEssEsso.', 'ohoSssssSo..', '.o.oBbbDo...', '..oLcwwCCo..',
      '.osLLccCCso.', '..oaaGYAAo..', '..oLLcKCCo..', '.oLLccKCCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    ruyan: { rows: [   // 柳如煙
      '....oooo....', '..aohHHhoa..', '...ohhhho...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHhhhZZo.',
      'ohZssshhhhho', 'ohssEssEssho', 'oHsmessemsZo', 'ohoSssssSoho', '.o.oLwwCo.o.', '..oLLcCCCo..',
      '.osBLccCbso.', '..oBbbbbDo..', '..oBLccCDo..', '.oBLLccCCDo.', '.oLLccccCCo.', '..oFo..oFo..',
    ] },
    aishan: { rows: [   // 艾山
      '.......oggo.', '...ooooggo..', '..oggaagao..', '.ogaaAaraAo.', '.oaaAaaAAao.', '.oAaaaaaaAo.',
      '.ohhssssZho.', '.ossessesso.', '.osmEssEmso.', '..ohhhhhho..', '...oLwwCo...', '..oLcwwcCo..',
      '.osLcwwcCso.', '..oBBbbDDo..', '..oLcwWcCo..', '.oLLcPPcCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    baizhi: { rows: [   // 白芷
      '............', '............', '...oooooo...', '..ohhhhhho..', '.obbbbbbbbo.', '.ohHHhhhZZbb',
      '.ohhshsshhob', '.ossEssEsso.', '.osmessemso.', '..oSssssSho.', '...obwwbohtT', '..oLcbbcHotT',
      '.osLccbcZsoT', '..obBbbbDotT', '..oLccbcCo..', '.oLLccbcCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    moyu: { rows: [   // 墨羽
      '............', '............', '...oooooo...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHhhhZZo.',
      '.ohhhhsssZho', '.ossessessho', '.ossEssEssZo', '..oSssssSoo.', '...ogaaAo...', '..oLcccbDo..',
      '.osLccbcCso.', '..oBBbbDDo..', '..oLLccCCo..', '.oLLccKCCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    aniu: { rows: [   // 阿牛
      '............', '............', '...oooooo...', '..ohhhhhho..', '.ohHHhhHhho.', '.obbbbbbbbo.',
      '.ohhshsshhbb', '.ossessesso.', '.osmEssEmso.', '..oSssssSo..', '...ogssao...', '..oLgccaCo..',
      '.osLLccCCso.', '..oBbbbbDo..', '..oLLccCCo..', '.oLLccKCCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    sunpo: { rows: [   // 孫婆婆
      '....oooo....', '...ohHHhoaa.', '...ohhhho...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHHZhZZo.',
      '.ohhsssshho.', '.osssssssso.', '.osmessemso.', '..oSssssSo..', '...oLwbCo...', '..oLLbcCCo..',
      '.osLbccCCso.', '..oLLccCCo..', '..oFFppPPo..', '.oFFppPpPPo.', '.oFppPPpPPo.', '..offo.offo.',
    ] },
    hongxiao: { rows: [   // 紅綃
      '............', '.oo......oo.', 'ohhoooooohho', 'ohohhhhhhaao', '.ohHHhhHhao.', '.ohHHhhhZZo.',
      '.ohhHsshhho.', '.ossessesso.', '.osmEssEmso.', '..oSssssSo..', '...obwwbo...', '..oLcbbCCo..',
      '.osLcbccCso.', '..oBbbbbDo..', '..oLccccCo..', '.oLLccccCKo.', '.oLccKccCKo.', '..oFfo.oFfo.',
    ] },
    xiaoqi: { rows: [   // 陸小七
      '....oooo....', '....oHho....', '...oohhoo...', '..ohhhhhho..', '.ohHHhhHhho.', '.obbbbbbbbo.',
      '.ohhshsshhbb', '.ossessesso.', '.osmEssEmso.', '..oSssssSo..', '...obwwbo...', '..oLcbTcCo..',
      '.osLcTccCso.', '..obBbbbDo..', '..oLccbcCo..', '.oLLccbcCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    qiushui: { rows: [   // 秋水
      '............', '.....oo.....', '...ooaaoo...', '..oaggaaao..', 'oaagaaaaaaao', '.oAaAAAAAAo.',
      '.ohHssshhZo.', '.ossessesso.', 'ohsmEssEmso.', 'ohoSssssSo..', '.o.obssbo...', '..oLcbbCCo..',
      '.osLcbccCso.', '..ogaaaaAo..', '..oLccccCo..', '.oLLccccCKo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    laohuai: { rows: [   // 槐伯
      '............', '............', '...oooooo...', '..oaggaaao..', '.oaaaaaaaao.', '.ohHHhhhZZao',
      '.ohhsssshhAo', '.osssssssso.', '.osmessemso.', '..ohhhhhho..', '...oLssCo...', '..oLccKCCo..',
      '.osLcKccCso.', '..oBbbbbDo..', '..oLccccCo..', '.oLLccccCKo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    tiangu: { rows: [   // 甜姑
      '............', '............', '...oooooo...', '..oaggaaao..', '.oaaaaaaaao.', '.ohHHhhhZZo.',
      'ohhhshsshho.', 'ohsssssssso.', 'ohsmessemso.', 'ohoSssssSo..', 'oH.obwwbo...', 'ohoLcbbCCo..',
      '.osLcbccCso.', '..owwwwwWo..', '..oLwwwWCo..', '.oLLwwwWCKo.', '.oLcccccCKo.', '..oFfo.oFfo.',
    ] },
    hailao: { rows: [   // 海老大
      '............', '............', '...oooooo...', '..oaggaaao..', '.oaaaaaaaao.', '.oAAAAAAAoo.',
      '.ohhshssohaa', '.ossesooosoa', '.ossEssEsso.', '..ohhhhhho..', '...ohhhho...', '..oLcBwcCo..',
      '.osLBwwBCso.', '..obBbbBbo..', '..oLcwccCo..', '..oLcwccCo..', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    yan: { rows: [   // 劍無歸
      '.....oo.....', '....oVvo....', '...ooVVoo...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHhhhZZo.',
      'ohhhHssshZho', 'ohssessessho', 'oHsSEssESsZo', 'ohoSssssSoho', 'oh.obwwbo.ho', 'oZoLbwbcCoZo',
      'ohhLcbccChho', '.ooDbBBbDoo.', '..oLcbccCo..', '.oLLcbccCKo.', '.oLccbccCKo.', '..oPpo.oPpo.',
    ] },
    yaoguang: { rows: [   // 瑤光
      '....aaaa....', '...a....a...', '...oooooo...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHhhhZZo.',
      'ohhhshsshhho', 'ohssEssEssho', 'oHsmessemsZo', 'ohoSssssSoho', 'oh.owwcwo.ho', 'oZoLcwwcCoZo',
      'ohhLcwgcChho', '.ooDbBbbDoo.', '..oLcppcCo..', '.oLcpppPCKo.', '.opppppPPPo.', '..oFfo.oFfo.',
    ] },
    xiefu: { rows: [   // 謝夫
      '............', '.....oo.....', '...ooaaoo...', '..oaggaaao..', 'oaagaaaaaaao', '.oLccccccCo.',
      '.ohhssssZho.', '.ossEssEsso.', '.ossessesso.', '..oSssssSo..', '...oLccCo...', '..oLcBbcCo..',
      '.osLcbbCCso.', '..owwwwWWo..', '..owwwwWWo..', '.oppwwwWPPo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ], back: { 14: '...FFppPP...' } },
    lubu: { rows: [   // 呂布
      '.aa..oo..aa.', 'a..aoBBoa..a', 'A..ohhhho..A', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHHhHZZo.',
      '.ohhshsshho.', '.ossessesso.', '.ossEssEsso.', '..oSssssSo..', '...oBccBo...', '..oBBbbbDo..',
      '.osLbbbDCso.', '..owwwwWWo..', '..oLwwwWCo..', '.oLLwwwWCKo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    haire: { rows: [   // 海若
      '....oooo....', '....ohHw....', '...oohhoo...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHhhhZZo.',
      'ohhhshsshhho', 'ohssEssEssho', 'oHsmessemsZo', 'ohoSssssSoho', 'oh.oawwao.ho', 'oZoLcaacCoZo',
      'ohsLcacCCsho', '.ooLBbbbCoo.', '..oLcppcCo..', '.oLLcppcCCo.', '.oLaappaaKo.', '...ofo.ofo..',
    ], back: { 16: '...aaaaaa...' } },
    mohui: { rows: [   // 莫回（男）
      '............', '............', '...oooooo...', '..oaaahhho..', '.oaaaahHhho.', '.oaAAahhZZo.',
      'oaaasssshZho', 'oassessessho', 'oasSEssESsho', 'oaoSssssSoho', 'oa.oLwwCo.ho', 'oaoLcbccCoho',
      'oasLccDcCsho', '.ooCDbDDCoo.', '..oLccKCCo..', '.oLLccKCCKo.', '.oLLccKCCKo.', '...ofo.ofo..',
    ] },
    zhongwan: { rows: [   // 鍾晚
      '............', '.oo......oo.', 'ohho....ohho', 'oaaohhhhoaao', 'aohHHhhHhhoa', '.ohHHhhhZZo.',
      'ohhhHsshhhho', 'ohssEssEssho', 'oHsmessemsZo', 'ohoSssssSoho', 'oh.obwwbo.ho', 'oZoLcwbcCoZo',
      'ohsLcbccCsho', '.ooDbBbbDoo.', '..oLbcccCo..', '.oLLbccccKo.', '.oBbbbccCKo.', '...opo.opo..',
    ], back: { 16: '..BBbbbbDD..' } },
    guqu: { rows: [   // 顧曲
      '....oooo....', '....oHho....', '...oobboo...', '..ohhhhhho..', '.ohHHhhHhho.', '.obbbBBbbbo.',
      'bbhhHssshZho', 'ohssEssEssho', 'oHsmessemsZo', 'ohoSssssSoho', 'oh.oawwao.ho', 'oZoLcaacCoZo',
      'ohsLcaacCsho', '.ooLBbbbCoo.', '..oLcBbcCo..', '.oLLcBbcCCo.', '.oLcwwwWCCo.', '...ofo.ofo..',
    ] },
    huiming: { rows: [   // 慧明禪師
      '............', '............', '...oooooo...', '..osssssso..', '.osssssssso.', '.osssssssso.',
      '.osssssssso.', '.osssssssso.', '.osmessemso.', '..oSssssSo..', '...oLwbDo...', '..oLcBbaDo..',
      '.osLBbbDDso.', '..oBBbbDDo..', '..oLLccbDo..', '.oLLcccbDDo.', '.oLcccCbDDo.', '..oFfo.oFfo.',
    ], back: { 10: '....BbcC....', 11: '...BbbcCC...', 12: '...BbbbcC...', 13: '...BbbbDD...', 14: '...BbbbcC...', 15: '..BBbbbcCC..', 16: '..BBbbbbCC..' } },
    xueshou: { rows: [   // 血手廚魔
      '..oooooooo..', '.oaggaaaaAo.', '.oagaaaaAAo.', '..oAAAAAAo..', '.oHhhhhhZZo.', '.ohHhhhZZZoo',
      '.ohhHsssZZho', '.ossessessho', '.ossEssEssho', '..oSssssSoho', '...oBwbDo.o.', '..oLcBbCCo..',
      '.osLBbCCCso.', '..owwwwWWo..', '..oLwwwWCo..', '.oLcwwwWCCo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ] },
    shiguang: { rows: [   // 拾光（男）
      '............', '............', '...oooooo...', '..ohhhhhho..', '.ohHHhhHhwo.', '.ohHHhhhZvo.',
      '.ohhshsshho.', '.ossEssEsso.', '.osmessemso.', '..oSssssSo..', '...obwbco...', '..oLcbccCo..',
      '.osLbcccCso.', '..oBbBBbDo..', '..oLcwbbCo..', '.oLLcwwbCCo.', '.oBbLwwcbDo.', '..oFo..oFo..',
    ] },
    shiguang_f: { rows: [   // 拾光（女）
      '............', '............', '...oooooo...', '..ohhhhhho..', '.ohHHhhHhwo.', '.ohHHhhhZvo.',
      'ohhhshsshhho', 'ohssEssEssho', 'ohsmessemsZo', '.ohSssssSZo.', '..oobwbcoo..', '..oLcbccCo..',
      '.osLbcccCso.', '..oBbaabDo..', '..oLccacCo..', '.oLLccacCbo.', '.oBbLcccbDo.', '..owo..owo..',
    ] },
    uncle: { rows: [   // 叔父雲伯
      '....oooo....', '...tThhot...', '...oooooo...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHHZhZZo.',
      '.ohhsssshho.', '.osssssssso.', '.osmessemso.', '.oohhhhhho..', 'oWWogaAAo...', 'oWoLccaACo..',
      '.osLcccaCso.', '..oBbbbbDo..', '..oLLcbCCo..', '.oLLccbCCKo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ], back: { 9: '..........__', 10: '..owwwwWWo__', 11: '..owTwwTWo__', 12: '...wwwwWW.__', 13: '...bbbbDDo__' } },
    wei: { rows: [   // 衛清商
      '....oooo....', '...vowwov...', '...oooooo...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHhhhZZo.',
      'ohhhHssshZho', 'ohssessessho', 'oHsSEssESsZo', 'ohoSssssSoho', 'oh.oawaco.ho', 'oZoLcaccCoZo',
      '.osLacccCso.', '..oBbBBbDo..', '..oLccbcCo..', '.oLaLccCaKo.', '.oLaLccCaKo.', '..owo..owo..',
    ] },
    yin: { rows: [   // 殷照夜
      '............', '............', '...oooooo...', '..ohhhhhao..', '.ohHHhhHbao.', '.ohHHhhhZZo.',
      'ohZssshhhhho', 'ohssessessho', 'oHssEssEssZo', 'ohoSssssSoho', 'oh.obwbco.ho', 'oZoLcbccCoZo',
      '.osLbcccCso.', '..oPbBBbPo..', '..oLcbccCo..', '.opLcbccCpo.', '.opLLccCKpo.', '..opo..opo..',
    ] },
    heshi: { rows: [   // 鶴使
      '....oooo....', '..aohHHhoa..', '...ohhhho...', '..ohhhhhho..', '.ohHHhhHhho.', '.ohHHhhhZZo.',
      '.ohhssssZho.', '.ossEssEsso.', '.osmessemso.', '..oSssssSo..', '...oLccCo...', '..oLLccCCo..',
      '.ospLccCPso.', '..opBbbDPo..', '..opLcbCPo..', '.oLLccbCCKo.', '.oLLcccCCKo.', '..oFo..oFo..',
    ], back: { 12: '...pLccCP...', 14: '...pLccCP...' } },
    zongguan: { rows: [   // 御膳房總管
      '...oooooo...', '..ogaaaaAo..', '..ogaaaaAo..', 'aaogaaaaAoaa', '..oBbbbbDo..', '.ohHhhhhZZo.',
      '.ohhssssZho.', '.ossessesso.', '.ossEssEsso.', '..oShhhZSo..', '...oBwbDo...', '..oLBbcCCo..',
      '.osbLccCDso.', '..oBbvvbDo..', '..obLccCDo..', '.oLLcccCCKo.', '.oCLcccCCKo.', '..oFo..oFo..',
    ], back: { 12: '...BLccCD...', 14: '...BLccCD...' } },
    buqian: { rows: [   // 步千山
      '............', '.....oo.....', '...ooaaoo...', '..oaggaaao..', 'oaagaaaaaaao', '.oAaAAAAaAo.',
      '.ohhshsshho.', '.ossessesso.', '.ossEssEsso.', '..ohhhhhho..', '.owoBbbDo...', '.otLLcbCCo..',
      '.osLLcbCCso.', '..otttTTTo..', '..oLLccaCo..', '.oLLccKCCKo.', '..oPpo.oPpo.', '..oFfo.oFfo.',
    ], back: { 9: '..owhwwhwo..', 10: '..otttTTTo__', 11: '..ottttTTo__', 12: '...tttTTT.__' } },
    /*ROWS-END*/
  };
  // 長裙：第 16 列中間沒有空隙就是裙襬。走路往前腳那一側多一格，出招時兩側都多一格
  function rowsSkirt(look) {
    const R = look && look.spec && CHAR_ROWS[look.spec], S = R && R.rows[16];
    if (!S || S[6] === '.') return null;
    return {
      idle: [S, R.rows[17]], walk: ['o' + S[2] + S.slice(2, 11) + '.', '..oFo...oo..'], walk2: ['.' + S.slice(1, 10) + S[9] + 'o', '..oo...oFo..'],
      wide: ['.o' + S[2] + S[2] + S.slice(2, 10) + S[9] + S[9] + 'o.', '..oFfo...oFfo...'],
    };
  }
  // 確保每行正好 12 字元
  OUTFIT_BODY.pirate[2] = '.osLBwwBCso.';
  // v101：讓後來的檔案加新的衣服剪裁（OUTFIT，每套 6 行 × 12 字）和配飾（TRAIT[名稱] = function (g, walk, put)）
  globalThis.Char43 = { OUTFIT: OUTFIT_BODY, TRAIT: {} };

  // 輔助寫入字元陣列
  function put(g, x, y, ch) {
    if (y >= 0 && y < g.length && x >= 0 && x < 12 && ch !== '.') g[y][x] = ch;
  }

  // 角色專屬瀏海雕琢（row 3..6）
  function applyBangs(g, bangs) {
    if (bangs === 'bald' || bangs === 'none') return;   // none：沒有瀏海，頭髮全寫在髮型裡
    // 先給頭頂與髮側增加 3 階立體層次（H 暖亮光、Z 暗髮縷）
    put(g, 3, 4, 'H'); put(g, 4, 4, 'H'); put(g, 7, 4, 'H');
    put(g, 8, 5, 'Z'); put(g, 9, 5, 'Z');
    switch (bangs) {
      case 'sideR':
        put(g, 3, 6, 'h'); put(g, 4, 6, 'h'); put(g, 5, 6, 'h'); put(g, 8, 6, 's'); put(g, 9, 6, 'Z');
        break;
      case 'sideL':
        put(g, 2, 6, 'Z'); put(g, 3, 6, 's'); put(g, 6, 6, 'h'); put(g, 7, 6, 'h'); put(g, 8, 6, 'h');
        break;
      case 'part':
        put(g, 3, 6, 'h'); put(g, 4, 6, 's'); put(g, 7, 6, 's'); put(g, 8, 6, 'h');
        put(g, 5, 5, 'H'); put(g, 6, 5, 'Z');
        break;
      case 'spiky':
        put(g, 3, 5, 'H'); put(g, 5, 5, 'H'); put(g, 7, 5, 'H');
        put(g, 3, 6, 'h'); put(g, 5, 6, 'h'); put(g, 7, 6, 's'); put(g, 8, 6, 'h');
        break;
      case 'swept':
        put(g, 2, 6, 'h'); put(g, 3, 6, 'h'); put(g, 4, 6, 'H'); put(g, 7, 6, 's'); put(g, 8, 6, 'h'); put(g, 9, 6, 'Z');
        break;
      case 'soft':
        put(g, 3, 6, 'h'); put(g, 4, 6, 's'); put(g, 5, 6, 'h'); put(g, 7, 6, 's'); put(g, 8, 6, 'h');
        break;
      case 'fringe':
        put(g, 3, 6, 'h'); put(g, 4, 6, 'H'); put(g, 5, 6, 's'); put(g, 6, 6, 's'); put(g, 7, 6, 'h'); put(g, 8, 6, 'h');
        break;
      default: // neat
        put(g, 3, 6, 'h'); put(g, 8, 6, 'Z');
        break;
    }
  }

  // 角色專屬臉龐與眼神神韻（row 7..9）
  function applyFace(g, eyeStyle) {
    // 臉頰微立體膚色陰影（下巴兩側 S，溫潤有立體感）
    put(g, 3, 9, 'S'); put(g, 8, 9, 'S');
    switch (eyeStyle) {
      case 'sharp':
        // 銳利英氣眼（上深瞳 e、下虹膜 E，不加濃腮紅）
        put(g, 4, 7, 'e'); put(g, 4, 8, 'E');
        put(g, 7, 7, 'e'); put(g, 7, 8, 'E');
        put(g, 3, 8, 's'); put(g, 8, 8, 's');
        break;
      case 'cool':
        // 清冷孤高眼（冰藍／銀灰虹膜）
        put(g, 4, 7, 'e'); put(g, 4, 8, 'E');
        put(g, 7, 7, 'e'); put(g, 7, 8, 'E');
        put(g, 3, 8, 'S'); put(g, 8, 8, 'S');
        break;
      case 'smile':
        // 和藹彎彎笑眼（溫潤親切）
        put(g, 4, 7, 's'); put(g, 4, 8, 'e');
        put(g, 7, 7, 's'); put(g, 7, 8, 'e');
        put(g, 3, 8, 'm'); put(g, 8, 8, 'm');
        break;
      case 'gentle':
        // 溫柔清秀眼
        put(g, 4, 7, 'E'); put(g, 4, 8, 'e');
        put(g, 7, 7, 'E'); put(g, 7, 8, 'e');
        put(g, 3, 8, 'm'); put(g, 8, 8, 'm');
        break;
      case 'mystic':
        // 靈動異彩眼（狐仙／星仙／道士／守燈人／拾光）
        put(g, 4, 7, 'E'); put(g, 4, 8, 'e');
        put(g, 7, 7, 'E'); put(g, 7, 8, 'e');
        put(g, 3, 8, 'm'); put(g, 8, 8, 'm');
        break;
      default: // bright
        put(g, 4, 7, 'e'); put(g, 4, 8, 'E');
        put(g, 7, 7, 'e'); put(g, 7, 8, 'E');
        put(g, 3, 8, 'm'); put(g, 8, 8, 'm');
        break;
    }
  }

  // 角色專屬招牌小配飾（在 12×18 像素內點出靈魂，大輪廓清晰不雜亂！）
  function applyTrait(g, trait, walk) {
    // 區分左步 (walk===1) 與右步 (walk===2)，讓尾巴、飄帶、翎羽隨步伐交替擺動
    const sw = walk === 1 ? 1 : 0;
    const sw2 = walk === 2 ? 1 : 0;
    switch (trait) {
      case 'foxtail':
        // 胡九娘：右側探出一撮蓬鬆雪白大狐尾！（隨左右步伐自然起伏）
        put(g, 10, 14 - sw, 'a'); put(g, 11, 13 - sw, 'w'); put(g, 11, 14 - sw, 'a'); put(g, 10, 15 - sw, 'g');
        put(g, 2, 1, 'g'); put(g, 9, 1, 'g'); // 狐耳內側粉白毛
        break;
      case 'backsword':
        // 劍無歸：左肩後高探的銀白古劍柄＋金護手＋隨步飄揚的冰藍長劍穗！
        put(g, 10, 6, 'v'); put(g, 11, 5, 'v'); put(g, 10, 7, 'B'); put(g, 11, 7, 'b');
        put(g, 10, 8, 'v'); put(g, 11, 8 + sw, 'a'); put(g, 11, 9 + sw - sw2, 'w');
        break;
      case 'swordhilt':
        // 蘇嵐：腰側佩著青嵐劍柄
        put(g, 1, 13, 'B'); put(g, 1, 14, 'v');
        break;
      case 'general':
        // 呂布：頭頂雙道霸氣飛揚紅金雉雞翎＋胸甲金扣！
        put(g, 2, 0 + sw, 'a'); put(g, 3, 1, 'a'); put(g, 9, 0 + sw2, 'a'); put(g, 8, 1, 'a');
        put(g, 5, 1, 'B'); put(g, 6, 1, 'B');
        break;
      case 'taiji':
        // 玄塵：胸口金白太極道紋＋腰側飄揚的亮黃朱砂道符
        put(g, 5, 11, 'G'); put(g, 6, 11, 'w'); put(g, 5, 12, 'w'); put(g, 6, 12, 'G');
        put(g, 9, 13, 'G'); put(g, 9, 14 + sw, 'G'); put(g, 9, 15 + sw - sw2, 'r');
        break;
      case 'beads':
        // 慧明禪師：胸前成串大木佛珠＋光頭戒疤
        put(g, 4, 10, 'B'); put(g, 5, 11, 'b'); put(g, 6, 11, 'B'); put(g, 7, 10, 'b');
        put(g, 5, 4, 'S'); put(g, 6, 4, 'S');
        break;
      case 'mechcore':
        // 謝夫：胸口發亮青色偃甲靈核＋銅鉚釘
        put(g, 5, 11, 'g'); put(g, 6, 11, 'a'); put(g, 5, 12, 'a'); put(g, 6, 12, 'g');
        break;
      case 'starbrooch':
        // 瑤光：星環流光＋胸口星辰胸針
        put(g, 5, 11, 'B'); put(g, 6, 12, 'g'); put(g, 2, 14 + sw, 'g');
        break;
      case 'hourglass':
        // 拾光：頭頂時砂光點＋胸前發亮沙漏印記
        put(g, 5, 11, 'B'); put(g, 6, 11, 'w'); put(g, 5, 12, 'w'); put(g, 6, 12, 'B');
        break;
      case 'splitcloth':
        // 莫回：腰際半碎銀鏡扣
        put(g, 5, 13, 'v'); put(g, 6, 13, 'V');
        break;
      case 'shawl':
        // 柳如煙／紅綃／孫婆婆：肩側飄逸絲巾披帛
        put(g, 1, 13 + sw, 'b'); put(g, 10, 13 + sw2, 'b');
        break;
      case 'bells':
        // 金鈴：雙馬尾金鈴亮光＋廚袍紅結
        put(g, 1, 4, 'g'); put(g, 10, 4, 'g'); put(g, 5, 13, 'b'); put(g, 6, 13, 'B');
        break;
      case 'bloodcollar':
        // 血手廚魔：暗紅魔教高領＋胸前血紋
        put(g, 4, 10, 'r'); put(g, 7, 10, 'r'); put(g, 5, 11, 'r');
        break;
      case 'quiver':
        // 墨羽：背上探出的白羽箭囊
        put(g, 10, 8, 'w'); put(g, 11, 7, 'w'); put(g, 10, 9, 'b');
        break;
      case 'pearl':
        // 海若：胸口發光深海明珠
        put(g, 5, 11, 'g'); put(g, 6, 11, 'a');
        break;
      case 'earring':
        // 海老大：金耳環＋船長扣
        put(g, 1, 8, 'B'); put(g, 5, 11, 'B');
        break;
      case 'coin':
        // 少掌櫃：領口暖白小巾＋腰際醒目金銅錢流蘇（隨步輕晃）
        put(g, 4, 10, 'w'); put(g, 7, 10, 'w');
        put(g, 5, 13, 'G'); put(g, 6, 13, 'G'); put(g, 5, 14 + sw, 'Y');
        break;
      case 'ribbon':
        // 女少掌櫃：髮側小花結＋腰際絲帶
        put(g, 9, 4, 'B'); put(g, 9, 5, 'b');
        break;
      case 'pendant':
        // 白墨：腰間垂掛翠綠青玉佩＋右側墨竹摺扇（隨步微擺）
        put(g, 8, 14, 'G'); put(g, 8, 15, 'n');
        put(g, 10, 11 + sw, 'w'); put(g, 10, 12 + sw - sw2, 't');
        break;
      case 'bellchest':
        // 鍾晚：胸口金鐘墜飾
        put(g, 5, 11, 'B'); put(g, 6, 11, 'B'); put(g, 5, 12, 'b');
        break;
      case 'piparibbon':
        // 顧曲：額際抹額金光＋肩側流雲飄帶
        put(g, 5, 5, 'B'); put(g, 6, 5, 'B'); put(g, 10, 13 + sw, 'a');
        break;
      case 'towel':
        // 阿牛：肩上搭著擦汗白毛巾
        put(g, 8, 10, 'w'); put(g, 9, 11, 'w'); put(g, 9, 12, 'W');
        break;
      case 'pouch':
        // 白芷／奇珍童：腰間藥囊／百寶袋
        put(g, 8, 14, 'B'); put(g, 9, 14, 'b');
        break;
      case 'rivets':
        // 姜鐵兒：護目鏡反光＋腰間鐵匠鐵環
        put(g, 3, 5, 'g'); put(g, 7, 5, 'g'); put(g, 8, 13, 'v');
        break;
      case 'badge':
        // 沈硯／評審：胸口銀金官章
        put(g, 5, 11, 'B'); put(g, 6, 11, 'v');
        break;
      case 'scarf':
        // 阿蓮／陸小七／長輩：頸間溫馨布巾
        put(g, 4, 10, 'b'); put(g, 5, 10, 'B'); put(g, 6, 10, 'b'); put(g, 7, 10, 'b');
        break;
      case 'bow':
        // 甜姑：圍裙粉紅蝴蝶結
        put(g, 5, 13, 'B'); put(g, 6, 13, 'b');
        break;
      case 'leaf':
        // 青苗：雙髻小花點綴
        put(g, 1, 2, 'b'); put(g, 10, 2, 'b');
        break;
      case 'pauldron':
        // 鐵山：厚實肩帶銅扣
        put(g, 3, 10, 'B'); put(g, 8, 10, 'B');
        break;
      case 'gem':
        // 艾山：纏頭巾寶石高光
        put(g, 5, 4, 'B'); put(g, 6, 4, 'r');
        break;
      case 'rope':
        // 秋水：漁家麻繩腰結
        put(g, 4, 13, 'B'); put(g, 7, 13, 'B');
        break;
      default: {
        // v101：後來的檔案用 Char43.TRAIT 登記的配飾
        const f = Char43.TRAIT[trait];
        if (f) f(g, walk, put);
      }
    }
  }

  // 覆寫 buildCharGrid：保留 12×18 原生尺寸與外輪廓規則，但全面升級為多階質感＋專屬細節＋活潑走路動態！
  const origBuildCharGrid = buildCharGrid;
  buildCharGrid = function (look, walk, explicitId) {
    const sp = specOf(look, explicitId);
    if (look && look.spec && CHAR_ROWS[look.spec] && !look.fromStyle) return softEdge(rowsGrid(look, walk, explicitId), true);
    const g = CHAR_BASE.map(r => r.split(''));

    // 1. 套用專屬服飾剪裁與多階布褶紋理（row 10..15）
    const bodyRows = OUTFIT_BODY[sp.outfit] || OUTFIT_BODY.innkeeper;
    for (let i = 0; i < 6; i++) g[10 + i] = bodyRows[i].split('');

    // 2. 套用立體褲腳與靴子（待機 vs 左右交替動態跨步行走！）
    if (walk === 2) {
      // 跨步第二拍：右腳邁前、左腳抬起，右手前擺、左手微後收
      g[16] = '..oFo..oPpo.'.split('');   // 抬起的腳整隻離地、踩地的腳往外跨一格，走路才看得出在邁步
      g[17] = '.......oFFfo'.split('');
      g[12][10] = '.'; put(g, 10, 11, 'o'); put(g, 9, 11, 's'); put(g, 9, 12, 'C');
      g[12][1] = '.'; put(g, 1, 13, 'o'); put(g, 2, 12, 'C'); put(g, 2, 13, 's');
      g[15][10] = '.'; put(g, 1, 15, 'o');
    } else if (walk) {
      // 跨步第一拍：左腳邁前、右腳抬起，左手前擺、右手微後收
      g[16] = '.oPpo..oFo..'.split('');
      g[17] = 'ofFFo.......'.split('');
      g[12][1] = '.'; put(g, 1, 11, 'o'); put(g, 2, 11, 's'); put(g, 2, 12, 'C');
      g[12][10] = '.'; put(g, 10, 13, 'o'); put(g, 9, 12, 'C'); put(g, 9, 13, 's');
      g[15][1] = '.'; put(g, 10, 15, 'o');
    } else {
      g[16] = '..oPpo.oPpo.'.split('');
      g[17] = '..oFfo.oFfo.'.split('');
    }

    if (sp.skirt) {   // 長裙蓋住腿，只露出鞋尖
      const S = SKIRT[sp.skirt], r = walk === 2 ? S.walk2 : walk ? S.walk : S.idle;
      g[16] = r[0].split(''); g[17] = r[1].split('');
    }

    // 3. 套用角色專屬瀏海與臉龐眼神
    applyBangs(g, sp.bangs);
    applyFace(g, sp.eye);

    // 4. 套用原版所有 HAIR_STYLES 髮型／帽飾（完整相容全部 27 種髮型與配件！）
    const styles = (look && look.style) || ['short'];
    for (const s of styles) {
      const patches = HAIR_STYLES[s] || [];
      for (const [row, col, str] of patches) {
        for (let i = 0; i < str.length; i++) {
          const ch = str[i], x = col + i;
          if (x < 0 || x > 11 || ch === '.') continue;
          g[row][x] = ch === 'x' ? '.' : ch;
        }
      }
    }

    // 4b. 為長髮／馬尾／斗笠／官帽補上細緻 1px 高光紋理（保留原造型但更有立體感！）
    if (styles.includes('hat')) { put(g, 4, 3, 'g'); put(g, 5, 3, 'g'); put(g, 3, 4, 'g'); put(g, 3, 5, 'b'); put(g, 8, 5, 'b'); }
    if (styles.includes('scholarcap')) { put(g, 4, 1, 'g'); put(g, 5, 1, 'g'); }
    if (styles.includes('toque')) { put(g, 4, 1, 'g'); put(g, 5, 2, 'g'); }
    if (styles.includes('bandana') || styles.includes('kerchief')) { put(g, 4, 3, 'g'); put(g, 5, 3, 'g'); }
    if (styles.includes('ponytail') && walk === 1) { put(g, 11, 7, 'h'); put(g, 11, 8, 'o'); }
    else if (styles.includes('ponytail') && walk === 2) { put(g, 11, 6, 'h'); put(g, 11, 7, 'o'); }
    if (styles.includes('innknot') && walk) { put(g, 10, 5 + (walk === 1 ? 1 : 0), 'B'); }
    if (styles.includes('scholarribbon') && walk) { put(g, 10, 6 + (walk === 1 ? 1 : 0), 'a'); }
    if (styles.includes('swordhair') && walk) { put(g, 0, 7 + (walk === 1 ? 1 : 0), 'B'); }
    if (styles.includes('xiangguan') && walk) { put(g, 10, 5 + (walk === 1 ? 1 : 0), 'g'); }
    if (styles.includes('turbanfeather')) { put(g, 5 + (walk === 1 ? 1 : 0), 0, 'w'); }
    if (styles.includes('long') && !styles.includes('split') && !styles.includes('splitF')) {
      put(g, 1, 8, 'H'); put(g, 10, 8, 'Z'); put(g, 1, 11, 'Z'); put(g, 10, 11, 'Z');
    }
    if (styles.includes('eyepatch')) { put(g, 6, 7, 'o'); put(g, 7, 7, 'o'); put(g, 8, 7, 'o'); }

    // 5. 套用每位角色專屬招牌配飾（狐尾、背劍、雉雞翎、道符、佛珠、偃甲核心……）
    applyTrait(g, sp.trait, walk);

    // 6. 依鄰近色柔化描邊（精準延伸至新增的 L/K/Z/B/D/w/W/g/v/V/r/E/P/F 色票！）
    return softEdge(g);
  };
  function softEdge(g, own) {   // own：照概念圖畫的人，金飾、木頭、葉子旁邊的描邊也跟著換色
    const H = g.length, W = g[0].length, at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? '.' : g[y][x]);
    const out = g.map(r => r.slice());
    for (let y = 0; y < (own ? H : H - 2); y++) for (let x = 0; x < W; x++) {
      if (g[y][x] !== 'o') continue;
      const nb = [at(x, y + 1), at(x - 1, y), at(x + 1, y), at(x, y - 1)].filter(c => c !== 'o' && c !== '.');
      if (own && !nb.length) for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const c = at(x + dx, y + dy); if (c !== 'o' && c !== '.') nb.push(c); }   // 帽角、髮髻角：上下左右都沒有料子，看斜的那一格，才不會留下一顆深棕色的方角
      if (!nb.length) continue;
      const c = nb[0];
      out[y][x] = 'hHZ'.includes(c) ? 'q'
        : 'cCLKbBDwWr'.includes(c) ? 'k'
        : 'sSmeEy'.includes(c) ? 'd'
        : 'aAgvV'.includes(c) ? 'j'
        : own && 'GYtT'.includes(c) ? 'T'
        : own && 'nN'.includes(c) ? 'N'
        : 'o';
    }
    return out.map(r => r.join(''));
  }
  // 照概念圖畫好的整張格子（CHAR_ROWS）加上走路的手腳
  function rowsGrid(look, walk, id) {
    const R = CHAR_ROWS[look.spec], g = R.rows.map(r => r.split(''));
    if (look.bare) {   // 在房裡摘下帽子：頭上照原本的髮型畫，臉和衣服不變
      const b = buildCharGrid(Object.assign({}, look, { fromStyle: true }), 0, id);
      for (let y = 0; y < 7; y++) g[y] = b[y].split('');
    }
    if (!walk) return g;
    const [a, b] = [R.rows[16], R.rows[17]], sk = rowsSkirt(look), one = walk !== 2;   // one：左腳在前
    if (sk) { const r = one ? sk.walk : sk.walk2; g[16] = r[0].split(''); g[17] = r[1].split(''); }
    else if (one) { g[16] = ('.' + a.slice(2, 6) + '..o' + b[8] + 'o..').split(''); g[17] = ('o' + b[4] + b[3] + b[3] + 'o.......').split(''); }
    else { g[16] = ('..o' + b[3] + 'o..' + a.slice(7, 11) + '.').split(''); g[17] = ('.......o' + b[8] + b[8] + b[9] + 'o').split(''); }
    // 手前後擺：前面那隻高一格，後面那隻低一格；被頭髮、披風蓋住的地方不動
    const free = (x, y) => g[y][x] === '.' || g[y][x] === 'o', edge = (x, y, ch) => { if (free(x, y)) g[y][x] = ch; };
    const arm = (x, o, up) => { if (g[12][x] !== 's') return; const y = up ? 11 : 13; if (g[12][o < 6 ? o - 1 : o + 1] === '.') edge(o, 12, '.'); edge(o, y, 'o'); g[y][x] = 's'; g[12][x] = 'C'; };
    arm(2, 1, one); arm(9, 10, !one);
    edge(one ? 1 : 10, 15, '.'); edge(one ? 10 : 1, 15, 'o');
    // 馬尾、垂在兩側的頭髮：左右輪流往下垂一格
    const x = one ? 0 : 11, hair = (y) => 'hHZ'.includes(g[y][x]);
    for (let y = 13; y > 6; y--) if (g[y][x] === '.' && g[y - 1][x] !== '.') { if (hair(y - 1) || (g[y - 1][x] === 'o' && hair(y - 2))) { g[y][x] = g[y - 1][x]; g[y - 1][x] = g[y - 2][x]; } break; }
    for (const [x1, y1, ch] of (one ? R.w1 : R.w2) || []) g[y1][x1] = ch;
    return g;
  }

  // 重新掛上 getCharSprite（清快取＋以帶角色 ID 的快取鍵渲染 12×18 經典像素圖）
  const origGetCharSprite = getCharSprite;
  getCharSprite = function (look, explicitId) {
    if (!look) return origGetCharSprite(look);
    const cid = explicitId || charIdOf(look) || '';
    const key = 'ch43:' + cid + ':' + JSON.stringify(look);
    if (PX.cache.has(key)) return PX.cache.get(key);
    const pal = charPalette(look, cid || undefined);
    const spr = {
      idle: PX.fromRows(buildCharGrid(look, false, cid || undefined), pal),
      walk: PX.fromRows(buildCharGrid(look, 1, cid || undefined), pal),
      walk2: PX.fromRows(buildCharGrid(look, 2, cid || undefined), pal),
    };
    PX.cache.set(key, spr);
    return spr;
  };

  // ---------- 5. 強化夜晚日常動作（v32anim.js / Life32：無縫承接新服飾與立體袖臂！）----------
  if (typeof Life32 !== 'undefined') {
    // 升級 Life32.spr：保留全部新角色服飾與細節，支援乾淨閉眼與移除垂手讓動作手臂自然接上！
    Life32.spr = function (look, hide, shut, explicitId) {
      const cid = explicitId || charIdOf(look) || '';
      const key = 'l32_43:' + cid + ':' + (hide || '') + ':' + (shut ? '1' : '0') + ':' + JSON.stringify(look);
      if (PX.cache.has(key)) return PX.cache.get(key);
      const rows = buildCharGrid(look, false, cid || undefined).map(r => r.split(''));
      const drop = (c, o) => {
        if (rows[12][c] === 's' || rows[12][c] === 'S') {
          rows[12][c] = 'k';
          if (rows[12][o] === 'd' || rows[12][o] === 'o') {
            const out = o === 1 ? 0 : 11;
            rows[12][o] = rows[12][out] === '.' ? '.' : (rows[11][o] !== '.' ? rows[11][o] : rows[12][out]);
          }
          if (rows[11][c] === 'd' || rows[11][c] === 'o') rows[11][c] = 'k';
        }
      };
      if (hide && hide.includes('L')) drop(2, 1);
      if (hide && hide.includes('R')) drop(9, 10);
      if (shut) {
        const isEye = ch => ch === 'e' || ch === 'E' || ch === 'y', cells = [];
        for (const r of [7, 8]) for (const c of [4, 7]) if (isEye(rows[r][c])) cells.push([r, c]);
        if (cells.some(x => x[1] === 4) && cells.some(x => x[1] === 7)) {
          for (const [r, c] of cells) rows[r][c] = 's';
          rows[8][4] = 'd'; rows[8][7] = 'd';
          if (rows[8][3] === 's' || rows[8][3] === 'S') rows[8][3] = 'd';
          if (rows[8][8] === 's' || rows[8][8] === 'S') rows[8][8] = 'd';
        }
      }
      const c = PX.fromRows(rows.map(r => r.join('')), charPalette(look, cid || undefined));
      PX.cache.set(key, c);
      return c;
    };

    // 升級 Life32.drawAct：嚴格整數對齊＋防頭身分離＋精準腕口立體袖臂！
    const origDrawAct = Life32.drawAct;
    if (origDrawAct) {
      Life32.drawAct = function (g, e, t) {
        const A = e && e.act && Life32.ACTS[e.act];
        if (!A) return false;
        const R = Math.round;
        const k = (((t || 0) % A.P) + A.P) % A.P / A.P;
        const p = Object.assign({ x: 0, y: 0, lx: 0, ly: 0, hx: 0, hy: 0, st: 0, flip: false, shut: false, hide: '' }, A.body ? A.body.call(A, k, t) : null);
        if (e.flipA) p.flip = !p.flip;   // v191：坐在桌子右邊的客人面向左邊吃
        // 必須先取整並防呆，避免浮點數造成像素模糊或頭身分離
        for (const f of ['x', 'y', 'lx', 'ly', 'hx', 'hy', 'st']) p[f] = R(p[f]) || 0;
        if (p.hx < -1) p.hx = -1; else if (p.hx > 1) p.hx = 1;
        if (p.hy < 0) p.hy = 0; else if (p.hy > 1) p.hy = 1;
        if (p.ly < 0) p.ly = 0;
        const seat = Seat214.cur;   // v214：坐著做（art-09）：整個人不移動、不轉身，影子和腿由 Seat214.draw 畫
        if (seat) { p.x = p.y = p.st = 0; p.flip = false; if (p.ly > 1) p.ly = 1; }
        const ex = R(e.x), ey = R(e.y), cx = ex + p.x, fy = ey + p.y, ux = cx + p.lx, uy = fy + p.ly, hx = ux + p.hx, hy = uy + p.hy;
        const look = e.look, cloth = look.cloth || '#6a6a6a';
        const sleeveBase = look.clothS || CH43.tone(cloth, -0.26);
        const sleeveOut = CH43.tone(sleeveBase, -0.48);
        const cuffCol = look.accent || CH43.tone(cloth, 0.24);
        const putP = (ox, oy) => (c, a, b, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(ox + R(a), oy + R(b), w, h); };
        const d = {
          g, e, t, k, p, look, cx, fy,
          skin: look.hand || look.skin || '#f6d3b3', cloth, sleeve: sleeveBase, hair: look.hair || '#2b2230',
          f: putP(cx, fy), u: putP(ux, uy), h: putP(hx, hy),
          al(v) { g.globalAlpha = Math.max(0, Math.min(1, v)); },
          ln(c, a0, b0, a1, b1, base) {
            const P = base === 'f' ? d.f : d.u;
            a0 = R(a0); b0 = R(b0); a1 = R(a1); b1 = R(b1);
            const dx = Math.abs(a1 - a0), sx = a0 < a1 ? 1 : -1, dy = -Math.abs(b1 - b0), sy = b0 < b1 ? 1 : -1;
            let err = dx + dy, n = 0;
            for (;;) { P(c, a0, b0); if ((a0 === a1 && b0 === b1) || n++ > 64) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; a0 += sx; } if (e2 <= dx) { err += dx; b0 += sy; } }
          },
          ray(c, a, b, deg, l0, l1, base) {
            const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
            d.ln(c, a + cs * l0, b + sn * l0, a + cs * l1, b + sn * l1, base);
          },
          // 升級立體袖臂：深色描邊＋主袖色＋精準落在倒數第二格的腕口飾（不偏出斜線）
          arm(side, a, b, hand) {
            if (typeof armReach === 'function') [a, b] = armReach(side, a, b);
            a = R(a); b = R(b);
            const sx = side === 'L' ? -4 : 3, sy = -7;
            d.ln(sleeveOut, sx, sy + 1, a, b + 1);
            d.ln(cloth, sx, sy, a, b);
            const dist = Math.max(Math.abs(a - sx), Math.abs(b - sy));
            if (dist >= 2) {
              const wx = R(sx + (a - sx) * (dist - 1) / dist), wy = R(sy + (b - sy) * (dist - 1) / dist);
              d.u(cuffCol, wx, wy);
            }
            d.u(hand || d.skin, a, b);
            return [a, b];
          },
        };
        d.spr0 = getCharSprite(look, e.id).idle;
        if (!seat && !look.noshade) { g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(cx - 4, ey - 1, 8, 2); }
        g.save();
        if (p.flip) { g.translate(cx * 2, 0); g.scale(-1, 1); }
        try {
          if (A.back) A.back(d);
          // v191：做動作時也會眨眼，衣襬、髮尾偶爾飄一下
          const sd = e._s55 != null || e.phase != null ? Idle55.seed(e) : 0.37;   // 臨時拼出來的人沒有自己的節奏，用固定的，免得每一格亂跳
          if (!p.shut && Idle55.blink(t || 0, sd, 3.8)) p.shut = true;
          const spr = Life32.spr(look, p.hide, p.shut, e.id), sx = cx - 6, sy = fy - 18;
          if (p.st) { g.drawImage(spr, 0, 16, 6, 2, sx - p.st, sy + 16, 6, 2); g.drawImage(spr, 6, 16, 6, 2, sx + 6 + p.st, sy + 16, 6, 2); }
          else if (!seat) g.drawImage(spr, 0, 16, 12, 2, sx, sy + 16, 12, 2);
          const gs = Move191.gust(t || 0, sd);
          Move191.upper(g, spr, sx + p.lx, sy + p.ly, p.hx, p.hy, gs);
          if (A.front) A.front.call(A, d);
          // 招牌動作柔和靈光點綴（只保留與動作節拍同步的微光，不再亂疊錯位火花）
          const actName = e.act, fx = (specOf(look, e.id).fx) || '#ffe088';
          if (actName === 'ribbon' || actName === 'foxfire' || actName === 'fu') {
            d.al(0.7);
            d.u('#ffffff', Math.round(Math.cos(k * Math.PI * 2) * 8), -12 + Math.round(Math.sin(k * Math.PI * 2) * 3));
            d.u(fx, Math.round(Math.cos(k * Math.PI * 2 + 1.8) * 9), -9 + Math.round(Math.sin(k * Math.PI * 2 + 1.8) * 3));
            d.al(1);
          }
        } catch (err) { Dbg.err(err); }
        g.restore();
        if (A.top) { try { A.top.call(A, d); } catch (err) { Dbg.err(err); } g.globalAlpha = 1; }
        return true;
      };
    }

    // 強化戰鬥靈氣與飛射特效（經典像素顆粒＋角色專屬光色！）
    Life32.battleFx = function (g, o, x, y, id) {
      if (!o) return;
      const fx = (id && CHAR_SPEC[id] && CHAR_SPEC[id].fx) || '#b8d8ff';
      if (o.glow) {
        g.save(); g.globalAlpha = 0.65 * o.glow; g.fillStyle = fx;
        g.fillRect(x + 2, y + 8, 20, 2); g.fillRect(x, y + 18, 24, 2); g.fillRect(x + 2, y + 28, 20, 2);
        g.fillStyle = '#ffffff';
        g.fillRect(x + 4, y - 2 - Math.round(o.glow * 5), 2, 2);
        g.fillRect(x + 18, y - 4 - Math.round(o.glow * 4), 2, 2);
        g.fillRect(x + 11, y - 6 - Math.round(o.glow * 3), 2, 2);
        g.restore();
      }
      if (o.shot != null && o.shot > 0.2) {
        const p = (o.shot - 0.2) / 0.8, sx = x + 22 + Math.round(p * 150), sy = y + 16;
        g.fillStyle = o.many ? '#ffffff' : fx;
        if (o.many) {
          g.fillRect(sx, sy - 4, 4, 2); g.fillRect(sx - 6, sy, 4, 2); g.fillRect(sx - 2, sy + 4, 4, 2);
          g.fillStyle = fx; g.fillRect(sx - 3, sy - 4, 2, 2); g.fillRect(sx - 9, sy, 2, 2);
        } else {
          g.fillRect(sx - 10, sy, 11, 2); g.fillStyle = '#ffffff'; g.fillRect(sx, sy - 1, 2, 4);
        }
      }
      if (o.shake && typeof Explore !== 'undefined') Explore.shake = Math.max(Explore.shake || 0, 0.2);
    };
  }

  // ---------- 6. 強化戰鬥動作系統（v39pose.js / Pose39：前搖蓄勢＋跨步出手＋立體兵器＋角色專屬招式光軌！）----------
  if (typeof Pose39 !== 'undefined' && typeof P39I !== 'undefined') {
    // 升級 Pose39.body：支持三種戰鬥體態（idle / wind 蓄勢微伏 / act 跨步前衝），並完整承接細緻新服裝！
    Pose39.body = function (look, ph, explicitId) {
      const cid = explicitId || charIdOf(look) || '';
      const mode = ph || 'act';
      const key = 'p39_43:' + cid + ':' + mode + ':' + JSON.stringify(look);
      if (PX.cache.has(key)) return PX.cache.get(key);
      const baseRows = buildCharGrid(look, false, cid || undefined).map(r => r.split(''));
      // 隱藏靜態垂手（改由 Pose39 動態手臂繪製；外側仍有長髮／藥簍時保留邊緣不挖洞）
      const fix = (c, o) => {
        if (baseRows[12][c] === 's' || baseRows[12][c] === 'S') {
          baseRows[12][c] = 'k';
          if (baseRows[12][o] === 'd' || baseRows[12][o] === 'o') {
            const out = o === 1 ? 0 : 11;
            baseRows[12][o] = baseRows[12][out] === '.' ? '.' : (baseRows[11][o] !== '.' ? baseRows[11][o] : baseRows[12][out]);
          }
          if (baseRows[11][c] === 'd' || baseRows[11][c] === 'o') baseRows[11][c] = 'k';
        }
      };
      fix(2, 1); fix(9, 10);

      // 依戰鬥階段做出真實的身體動態張力（不破壞像素顆粒！）
      // 左右各多 2 欄（2026-12-26）：以前往後收的時候，最左邊那一格描邊會被擠掉，長頭髮的人一出手邊線就不見
      const own = !!(look.spec && CHAR_ROWS[look.spec]);
      const skirt = rowsSkirt(look) || (own ? null : SKIRT[specOf(look, cid || undefined).skirt]);
      const spreadShoes = (r17, dxL, dxR) => {
        const out = Array(16).fill('.');
        for (let x = 0; x < 6; x++) if (r17[x] !== '.') out[x + 2 + dxL] = r17[x];
        for (let x = 6; x < 12; x++) if (r17[x] !== '.') out[x + 2 + dxR] = r17[x];
        return out;
      };
      const feet = (a, b) => {
        if (own && mode !== 'hurt') {
          const L = [2, 7], F = [2, 7], r16 = baseRows[16].join(''), r17 = baseRows[17].join('');
          a = a.replace(/oPpo/g, () => { const i = L.shift(); return r16.slice(i, i + 4); });
          b = b.replace(/oFfo/g, () => { const i = F.shift(); return r17.slice(i, i + 4); });
        }
        rows[16] = `..${a}..`.split(''); rows[17] = `..${b}..`.split('');
        if (skirt && mode !== 'hurt') {
          const s16 = baseRows[16];
          let l0 = 0, r0 = 11;
          while (l0 < 12 && s16[l0] === '.') l0++;
          while (r0 > l0 && s16[r0] === '.') r0--;
          const w16 = Array(16).fill('.');
          if (mode === 'wind') {
            w16[l0 + 1] = s16[l0]; w16[l0 + 2] = s16[l0 + 1];
            for (let x = l0 + 1; x <= r0; x++) w16[x + 2] = s16[x];
            rows[16] = w16; rows[17] = spreadShoes(baseRows[17], -1, 0);
          } else {
            for (let x = l0; x < r0; x++) w16[x + 2] = s16[x];
            w16[r0 + 2] = s16[r0 - 1]; w16[r0 + 3] = s16[r0];
            rows[16] = w16; rows[17] = spreadShoes(baseRows[17], 0, 1);
          }
        }
      };
      let rows = baseRows.map(r => ['.', '.', ...r, '.', '.']);
      const move = (n, dy, dx) => {   // 前 n 排往下 dy 格、往旁邊 dx(第幾排) 格
        rows = Array.from({ length: 18 }, () => Array(16).fill('.'));
        for (let y = 0; y < n; y++) for (let x = 0; x < 12; x++) if (baseRows[y][x] !== '.') rows[y + dy][x + 2 + dx(y)] = baseRows[y][x];
      };
      if (mode === 'wind') {
        // 蓄勢：頭與上身（含腰帶）微伏後收（左移 1px 並下壓 1px），雙腳穩紮馬步！
        move(15, 1, (y) => (y < 14 ? -1 : 0)); feet('.oPpo..oPpo.', '.oFfo..oFfo.');
      } else if (mode === 'act') {
        // 出手：上身前傾壓進（右移 1px），前腳踏出、後腳蹬直的帥氣弓步！
        move(16, 0, (y) => (y < 14 ? 1 : 0)); feet('.oPpo...oPpo', '.oFfo...oFfo');
      } else if (mode === 'hurt') {
        // 受創：上身後仰 1px（含腰帶與背飾一起後移，避免腰側斷裂）
        move(16, 0, (y) => (y < 14 ? -1 : 0)); feet(baseRows[16].join(''), baseRows[17].join(''));
      }

      const finalRows = (mode === 'wind' || mode === 'act') ? softEdge(rows, own || !!skirt) : rows.map(r => r.join(''));
      const c = PX.fromWide(finalRows, charPalette(look, cid || undefined));
      PX.cache.set(key, c);
      return c;
    };

    // 升級 P39I 兵器細節（更多層次、金銀高光、紅纓、符火、星芒！）
    const origBlade = P39I.blade;
    P39I.blade = function (d, h, deg, len, broad, col) {
      const C = d.C;
      d.ray(C.woodD, h.x, h.y, deg + 180, 1, 2);          // 劍柄＋劍首
      const pom = d.at(h.x, h.y, deg + 180, 2); d.px(d.accent, pom.x, pom.y);
      d.ray(d.accent, h.x, h.y, deg, 1, 1);               // 護手金飾
      const g1 = d.at(h.x, h.y, deg + 90, 1), g2 = d.at(h.x, h.y, deg - 90, 1);
      d.px(d.accent, g1.x, g1.y); d.px(d.accent, g2.x, g2.y);
      if (broad) d.ray(C.steelD, h.x + Math.cos((deg + 90) * Math.PI / 180), h.y + Math.sin((deg + 90) * Math.PI / 180), deg, 2, len);
      d.ray(col || C.steel, h.x, h.y, deg, 2, len);
      // 刃面中脊亮光＋劍尖雪芒
      const mid = d.at(h.x, h.y, deg, Math.max(3, Math.round(len * 0.6))); d.px(C.white, mid.x, mid.y);
      const t = d.at(h.x, h.y, deg, len); d.px(C.white, t.x, t.y);
      return t;
    };

    P39I.hammerHead = function (d, t, deg) {
      const C = d.C, r = (deg || 0) * Math.PI / 180;
      if (Math.abs(Math.cos(r)) > Math.abs(Math.sin(r))) {
        d.px('#22242c', t.x - 1, t.y - 2, 3, 5);
        d.px(C.iron, t.x - 1, t.y - 1, 3, 3);
        d.px(C.ironL, t.x - 1, t.y - 1, 1, 3);
        d.px(d.accent, t.x, t.y, 1, 1);
      } else {
        d.px('#22242c', t.x - 2, t.y - 1, 5, 3);
        d.px(C.iron, t.x - 1, t.y - 1, 3, 3);
        d.px(C.ironL, t.x - 1, t.y - 1, 3, 1);
        d.px(d.accent, t.x, t.y, 1, 1); // 錘心金釘
      }
    };

    P39I.halberdHead = function (d, t, deg) {
      const C = d.C;
      d.ray(C.steel, t.x, t.y, deg, 0, 3);
      const tip = d.at(t.x, t.y, deg, 3); d.px(C.white, tip.x, tip.y);
      const p = d.at(t.x, t.y, deg + 90, 1), q = d.at(t.x, t.y, deg - 90, 2);
      d.px(C.steel, p.x, p.y); d.px(C.white, q.x, q.y);
      const q2 = d.at(q.x, q.y, deg, 1); d.px(C.steelD, q2.x, q2.y);
      d.px(C.red, t.x, t.y + 1); d.px('#ff6040', t.x - 1, t.y + 2); // 飄揚雙紅纓
    };

    P39I.paper = function (d, x, y, glow) {
      d.px('#3a2410', x - 1, y - 1, 1, 3);
      d.px(d.C.paper, x, y - 1, 2, 3);
      d.px(d.C.red, x, y, 1, 2);
      if (glow) d.glow(() => { d.px('#fff4b0', x - 1, y - 2, 4, 5); d.px('#ffffff', x, y - 2); }, 0.35 * glow);
    };

    P39I.orb = function (d, x, y, r, col) {
      const cc = col || d.fxCol || '#a8d8ff';
      d.glow(() => d.px(cc, x - r - 1, y - r - 1, r * 2 + 3, r * 2 + 3), 0.25);
      d.glow(() => d.px(cc, x - r, y - r, r * 2 + 1, r * 2 + 1), 0.50);
      d.px(cc, x, y, 1, 1);
      d.px('#ffffff', x, y, 1, 1);
    };

    // 升級 Pose39.ops：為雙臂加上 2 階布袖與護腕＋前搖聚氣靈點＋角色專屬色系劍氣光軌！
    const origOps = Pose39.ops;
    Pose39.ops = function (id, look, st) {
      const ops = [], C = POSE39.C, R = Math.round;
      const sp = specOf(look, id);
      const cloth = look.cloth || '#6a6a6a', hair = look.hair || '#2b2230';
      const sleeve = look.clothS || CH43.tone(cloth, -0.24);
      const sleeveL = CH43.tone(cloth, 0.18);
      const outline = CH43.tone(sleeve, -0.52);
      const cuff = look.accent || CH43.tone(cloth, 0.30);
      const fxCol = sp.fx || '#ffe080';
      const bxOff = st.rest ? 0 : st.ph === 'wind' ? -1 : st.ph === 'act' ? 1 : 0;
      const byOff = st.rest ? 0 : st.ph === 'wind' ? 1 : 0;
      let layer = 'f', alpha = 1, add = false;

      const d = {
        id, look, k: st.k, ph: st.ph, fxCol,
        skin: look.hand || look.skin || '#f6d3b3', sleeve, cloth, outline,
        acc: look.acc || CH43.tone(hair, 0.3), accent: look.accent || '#c8a050', C,
        px(c, x, y, w = 1, h = 1) { ops.push({ l: layer, c, x: R(x + bxOff), y: R(y + byOff), w, h, a: alpha, add }); },
        line(c, x0, y0, x1, y1) {
          x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
          const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
          let err = dx + dy, n = 0;
          for (;;) { d.px(c, x0, y0); if ((x0 === x1 && y0 === y1) || n++ > 80) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
        },
        ray(c, x, y, deg, l0, l1) { const r = deg * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r); d.line(c, x + cs * l0, y + sn * l0, x + cs * l1, y + sn * l1); },
        at(x, y, deg, l) { const r = deg * Math.PI / 180; return { x: x + Math.cos(r) * l, y: y + Math.sin(r) * l }; },
        back(fn) { const l0 = layer; layer = 'b'; try { fn(); } finally { layer = l0; } },
        glow(fn, a = 0.6) { const a0 = alpha, g0 = add; alpha = a; add = true; try { fn(); } finally { alpha = a0; add = g0; } },
        fade(fn, a) { const a0 = alpha; alpha = a; try { fn(); } finally { alpha = a0; } },
        // 立體 2 階袖臂＋腕飾＋深描邊（限制最大臂長 4.2 格，維持Ｑ版自然比例）
        armTo(side, x, y, hide, hand) {
          const sx = side === 'L' ? 3 : 8, sy = 11, MAX = 4.2;
          let dx0 = x - sx, dy0 = y - sy;
          const L0 = Math.hypot(dx0, dy0);
          if (L0 > MAX) { x = sx + dx0 / L0 * MAX; y = sy + dy0 / L0 * MAX; }
          x = R(x); y = R(y);
          const dx = x - sx, dy = y - sy, n = Math.max(1, Math.abs(dx), Math.abs(dy)), pts = [];
          for (let i = 0; i < n; i++) pts.push([R(sx + dx * i / n), R(sy + dy * i / n)]);
          const ox = dx > 0 ? 1 : dx < 0 ? -1 : (side === 'L' ? -1 : 1);
          for (const [a, b] of pts) { d.px(outline, a, b + 1); d.px(outline, a + ox, b); }
          if (!hide) d.px(outline, x, y + 1);
          for (let i = 0; i < pts.length; i++) {
            const [a, b] = pts[i];
            d.px(i === pts.length - 1 ? cuff : (i === 0 ? sleeveL : sleeve), a, b);
          }
          if (!hide) d.px(hand || d.skin, x, y);
          return { x, y };
        },
        arm(side, deg, reach, hide, hand) { const sx = side === 'L' ? 3 : 8, p = d.at(sx, 11, deg, reach); return d.armTo(side, p.x, p.y, hide, hand); },
        rest(side) { return side === 'L' ? d.armTo('L', 2, 12) : d.armTo('R', 9, 12); },
        trail(r, deg0, deg1, c, a = 0.58) {
          if (Math.abs(deg1 - deg0) < 4) return;
          const tc = c || fxCol;
          d.glow(() => {
            const n = Math.ceil(Math.abs(deg1 - deg0) / 8);
            for (let i = 0; i <= n; i++) {
              const p = d.at(8, 11, deg0 + (deg1 - deg0) * i / n, r);
              d.px(i > n * 0.65 ? '#ffffff' : tc, p.x, p.y);
            }
          }, a);
        },
      };

      // 蓄勢前搖（wind）：角色腳底微光與周身匯聚專屬色系經典像素靈氣點！
      if (st.ph === 'wind' && !st.rest) {   // rest：比武的對手只是站著（Move191.foe）
        d.back(() => {
          d.glow(() => {
            const q = st.k || 0.5;
            const spread = 6 - Math.round(q * 2);
            d.px(fxCol, 6 - spread, 12 - Math.round(q * 3));
            d.px(fxCol, 6 + spread, 10 + Math.round(q * 2));
            d.px('#ffffff', 6 - Math.round(spread * 0.7), 6 + Math.round(q * 2));
            d.px(fxCol, 2, 17, 8, 1); // 腳底聚氣微光
          }, 0.45 + 0.25 * (st.k || 0.5));
        });
      }

      const M = POSE39_MOTIONS[st.m] || POSE39_MOTIONS.fist;
      try { M(d, st.k, st.ph); } catch (err) { Pose39.lastErr = st.m + ': ' + err.message; }

      // 刀光劍影與武學招式光弧（依兵器與動作自動補上俐落經典遊戲像素刀光、槍芒、拳勁、靈波！）
      const SLASH_M = { whip: 1, whisk: 1, sword: 1, blade: 1, scimitar: 1, cleaver: 1, chop: 1, halberdSweep: 1, swordDance: 1, scimitarSpin: 1, staff: 1, hammer: 1, bigHammer: 1, ladle: 1 };
      const THRUST_M = { spear: 1, crossbow: 1, abacus: 1, halberd: 1, fork: 1, ruler: 1, swordfinger: 1, swordpoint: 1, needle: 1, bow: 1, bowRapid: 1, dart: 1, throwMany: 1 };
      const IMPACT_M = { fist: 1, punchRapid: 1, bigPunch: 1, grabThrow: 1, palm: 1, redPalm: 1, groundPalm: 1, steamPush: 1, wok: 1 };
      const ARC_M = { cane: 1, lantern: 1, fan: 1, fanCast: 1, ribbon: 1, dance: 1, brush: 1, splash: 1, qin: 1, bell: 1, bellRing: 1, mirror: 1, orb: 1, orbUp: 1, talisman: 1, talismanUp: 1, waveArms: 1 };

      if (st.ph === 'wind' && (st.k || 0) > 0.55 && (SLASH_M[st.m] || THRUST_M[st.m])) {
        // 蓄勢收刀／舉劍時的「十字寒芒星光」！
        d.glow(() => {
          const gx = 13, gy = 4;
          d.px('#ffffff', gx, gy); d.px(fxCol, gx - 1, gy); d.px(fxCol, gx + 1, gy); d.px(fxCol, gx, gy - 1); d.px(fxCol, gx, gy + 1);
        }, 0.85);
      }

      if (st.ph === 'act' && st.k > 0.05 && st.k < 0.85) {
        // 1. 身後動態衝刺速度線
        d.back(() => {
          d.glow(() => {
            d.px(fxCol, -2, 8, 2, 1);
            d.px('#ffffff', -3, 12, 3, 1);
            d.px(fxCol, -1, 15, 2, 1);
          }, 0.65 * (1 - st.k * 0.6));
        });
        // 2. 前方經典像素「刀光劍影」月牙斬弧／突刺破風／拳氣靈波（隨 st.k 漸進掃過，更流暢！）
        const sweepHead = Math.min(1, st.k / 0.45);
        const sweepTail = Math.max(0, (st.k - 0.35) / 0.5);
        const fade = Math.max(0.2, 1 - st.k * 0.8);
        // 一整片的彎月（跟妖物出手的彎月同一種畫法）：外緣白、內側角色的光色，兩頭收尖
        const crescent = (cx, cy, rad, a0, a1, w) => {
          for (let y = Math.floor(cy - rad); y <= cy + rad; y++) for (let x = Math.floor(cx); x <= cx + rad; x++) {
            const q = Math.hypot(x - cx, y - cy), u = (Math.atan2(y - cy, x - cx) * 180 / Math.PI - a0) / (a1 - a0);
            if (u < sweepTail || u > sweepHead || u < 0 || u > 1) continue;
            const v = (u - sweepTail) / Math.max(0.01, sweepHead - sweepTail), th = w * Math.sin(Math.PI * Math.min(1, 0.12 + v * 0.8));
            if (q <= rad && q > rad - th) d.px(q > rad - Math.max(1, th * 0.45) ? '#ffffff' : fxCol, x, y);
          }
        };
        if (SLASH_M[st.m]) {
          d.glow(() => {
            const rad = (st.m === 'halberdSweep' || st.m === 'bigHammer' || st.m === 'swordDance') ? 10.5 : 9;
            crescent(10, 10, rad, -92, 72, rad > 10 ? 3.6 : 3);
          }, 0.85 * fade);
        } else if (THRUST_M[st.m]) {
          const reach = Math.round(6 * sweepHead);
          d.glow(() => {
            d.line('#ffffff', 13, 10, 14 + reach, 10);
            d.line(fxCol, 12, 8, 13 + Math.max(1, reach - 1), 8);
            d.line(fxCol, 12, 12, 13 + Math.max(1, reach - 1), 12);
          }, 0.82 * fade);
        } else if (IMPACT_M[st.m]) {
          const push = Math.round(st.k * 3);
          d.glow(() => {
            for (let i = -3; i <= 3; i++) {
              const ox = 15 + push - Math.round(Math.abs(i) * 0.45);
              d.px(Math.abs(i) <= 1 ? '#ffffff' : fxCol, ox, 10 + i);
              d.px(fxCol, ox - 1, 10 + i);
            }
          }, 0.80 * fade);
        } else if (ARC_M[st.m]) {
          d.glow(() => {
            crescent(10, 10, 7.6, -58, 58, 2);
          }, 0.75 * fade);
        }
      }
      return ops;
    };

    // 讓 _swing 的兵器殘影也帶上角色專屬光色（而非全員統一純白）
    const origSwing = Layers.below('POSE39_MOTIONS._swing', 'v43char', POSE39_MOTIONS);
    if (origSwing) {
      Layers.add('POSE39_MOTIONS._swing', 'v43char', function (d, k, ph, o) {
        const opt = Object.assign({}, o);
        if (!opt.trail && d && d.fxCol) opt.trail = d.fxCol;
        return origSwing.call(this, d, k, ph, opt);
      }, POSE39_MOTIONS);
    }

    // 升級 Explore.draw 掛載：在戰鬥繪製時把 st.ph（wind / act）傳給 Pose39.body(look, st.ph, id)！
    if (typeof Explore !== 'undefined' && Explore.draw) {
      const dPrev = Layers.below('Explore.draw', 'v43char', Explore);
      Layers.add('Explore.draw', 'v43char', function (g) {
        const r = Explore.run;
        if (!r || Explore.headless || !g || !r.party) return dPrev.apply(this, arguments);
        // 讓 Pose39.body 知道當前每位夥伴的 st.ph（蓄勢後伏／出手弓步）與 id
        const stMap = new Map();
        for (const id of r.party) {
          let st = null;
          try { st = Pose39.state(id); } catch (e) { Dbg.err(e); }
          if (st && LOOKS[id]) stMap.set(LOOKS[id], { id, ph: st.ph });
        }
        const origBody = Pose39.body;
        Pose39.body = function (look, ph, eid) {
          const m = stMap.get(look);
          return origBody.call(this, look, ph || (m && m.ph) || 'act', eid || (m && m.id));
        };
        try { return dPrev.apply(this, arguments); }
        finally { Pose39.body = origBody; }
      }, Explore);
    }
  }

  // 清空先前緩存的頭像與角色圖，確保全遊戲立即套用全新精雕角色像素！
  PX.cache.clear();
  PX.urlCache.clear();
  Object.assign(globalThis.Char43, { CHAR_SPEC, CHAR_ROWS, specOf, charIdOf, tagLooks });   // v101：上面已經建好 Char43（OUTFIT、TRAIT），這裡補上，不要整個換掉
})();
