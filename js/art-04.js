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
    // 精緻像素明月（含像素光暈、月暈陰影與飄過月面的薄雲絲）
    moon(g, x, y, rad, c = '#f6f2dc', halo = '#f8f0d0', veilColor = null) {
      x = Math.round(x); y = Math.round(y); rad = Math.round(rad);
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
      if (reflectX !== null) {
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

    // 精繪木銅雙層水車（用於千機水閘）
    waterwheel(g, cx, cy, rad) {
      cx = Math.round(cx); cy = Math.round(cy); rad = Math.round(rad);
      const wHi = '#a87842', wMid = '#78522a', wLo = '#462e18', iron = '#5c5854', ironHi = '#9a9690';
      // 陰影
      g.save(); g.fillStyle = 'rgba(6,4,4,0.35)';
      for (let a = 0; a < Math.PI * 2; a += 0.03) {
        g.fillRect(Math.round(cx + 2 + Math.cos(a) * rad), Math.round(cy + 2 + Math.sin(a) * rad), 3, 3);
      }
      g.restore();
      // 輻條（12根，雙層交叉）
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + 0.12;
        const x1 = cx + Math.cos(a) * (rad - 1), y1 = cy + Math.sin(a) * (rad - 1);
        BGX.line(g, cx, cy, x1, y1, wLo, 3);
        BGX.line(g, cx - 1, cy - 1, x1 - 1, y1 - 1, k < 6 ? wMid : wHi, 1);
      }
      // 內外雙木環＋鐵箍
      for (const rr of [rad - 12, rad]) {
        for (let a = 0; a < Math.PI * 2; a += 0.018) {
          const px = Math.round(cx + Math.cos(a) * rr), py = Math.round(cy + Math.sin(a) * rr);
          const lit = -Math.cos(a) * 0.6 - Math.sin(a) * 0.8;
          g.fillStyle = wLo; g.fillRect(px - 2, py - 2, 5, 5);
          g.fillStyle = lit > 0.2 ? wHi : wMid; g.fillRect(px - 1, py - 1, 3, 3);
        }
      }
      // 外緣12個斜斗木葉（迎水側帶水光高光）
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + 0.12;
        const bx = Math.round(cx + Math.cos(a) * (rad + 4)), by = Math.round(cy + Math.sin(a) * (rad + 4));
        const wet = Math.cos(a) < 0.1 && Math.sin(a) > -0.6;
        g.fillStyle = wLo; g.fillRect(bx - 4, by - 3, 9, 7);
        g.fillStyle = wet ? '#5c6e68' : wMid; g.fillRect(bx - 3, by - 2, 7, 5);
        g.fillStyle = wet ? '#a0e4f8' : wHi; g.fillRect(bx - 3, by - 2, 6, 1);
        g.fillStyle = iron; g.fillRect(bx - 3, by, 7, 1);
      }
      // 中心鐵銅齒輪軸心與靈核
      P.gear(g, cx, cy, 12, '#9c7840', { teeth: 10, toothLen: 2, spokes: 4, core: '#54f0ff', shadow: false });
      g.fillStyle = ironHi; g.fillRect(cx - 5, cy - 5, 1, 1); g.fillRect(cx + 4, cy - 5, 1, 1);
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

  // ---------- 4. 核心場景手工重繪（仙俠山水美學全面升級）----------
  if (typeof FLOOR_ART !== 'undefined') Object.assign(FLOOR_ART, {
    // 桃溪河畔：月夜青綠遠山、連通兩岸的斜向透視石拱橋、唯美垂枝細柳、螢火溪岸
    river(g, R) {
      P.ditherGrad(g, 0, 106, ['#080f28', '#111e42', '#1d325c', '#2c4c70', '#3e6480']);
      P.stars(g, R, 64, 78, '#c8d8ff', '#fff0c4');
      P.moon(g, 256, 28, 11, '#faf4dc', '#d8e4ff', '#22365c');
      P.cloud(g, 26, 24, 62, 11, '#4c668c', '#30466a', '#1d2d4e');
      P.cloud(g, 144, 34, 54, 10, '#486086', '#2c4266', '#1c2c4a');
      // 三層青綠遠山＋山間霧帶
      P.peaks(g, R, 98, 34, '#243a5a', { lit: '#3e5e80', dark: '#182842', mist: '#6c90ac', mistH: 14, mistA: 0.38, count: 5, pavilion: true, pavLight: '#ffe088' });
      P.peaks(g, R, 104, 22, '#1a3242', { lit: '#2e5262', dark: '#10202e', mist: '#5a8090', mistH: 10, mistA: 0.32, count: 6, trees: true });
      // 對岸樹林與石階小路（與石橋彼端相連！）
      g.fillStyle = '#132824'; g.fillRect(0, 102, 320, 12);
      for (let x = 0; x < 320; x += 5) {
        if (x > 192 && x < 216) continue; // 留出對岸橋頭小徑缺口
        const th = 4 + Math.floor(R() * 7);
        g.fillStyle = x % 10 === 0 ? '#1e3e34' : '#142e28';
        g.fillRect(x, 104 - th, 5, th);
      }
      // 對岸岸緣與連往遠方的石徑
      g.fillStyle = '#244032'; g.fillRect(0, 109, 320, 4);
      g.fillStyle = '#6c685e'; g.fillRect(196, 106, 16, 7);
      g.fillStyle = '#8c8678'; g.fillRect(198, 107, 12, 5);
      // 月光溪水與倒影（月影映在橋洞左側水面）
      P.water(g, R, 112, 152, '#22486c', '#10243c', 152, '#f2ecc8');
      // 河岸草坡（先畫近岸地面，再把透視石橋穩穩落在兩岸之間）
      P.ground(g, 150, '#22422c', '#325a38', R, 110);
      // 岸邊淺水交界波紋
      g.fillStyle = '#1a362a'; g.fillRect(0, 150, 320, 2);
      for (let x = 8; x < 210; x += 14) { g.fillStyle = '#5c8cb0'; g.fillRect(x, 149, 6, 1); }

      // —— 斜向透視石拱橋（從對岸 x=204,y=111 跨過河面連通至近岸 x=254,y=154）——
      const steps = 64;
      const bX = (t) => 204 + t * 50;                     // 中心線由遠到近向右前延伸
      const bW = (t) => 10 + t * 24;                      // 橋面寬度透視：遠 10px → 近 34px
      const bBaseY = (t) => 111 + t * 43;                 // 水面投影線：對岸 111 → 近岸 154
      const bDeckY = (t) => bBaseY(t) - Math.sin(t * Math.PI) * 11; // 優雅微拱弧度
      // 1. 橋身水面倒影（幽暗弧影＋微光）
      g.save(); g.globalAlpha = 0.28; g.fillStyle = '#081220';
      for (let i = 4; i < steps - 4; i++) {
        const t = i / steps, cx = bX(t), hw = bW(t) * 0.52, by = bBaseY(t);
        if (by < 149) g.fillRect(Math.round(cx - hw - 4), Math.round(by + 1), Math.round(hw * 2 + 6), 3);
      }
      g.restore();
      // 2. 橋側石牆與拱洞（從左側可見石橋立面與拱洞透水）
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = bX(t), hw = bW(t) / 2, dy = bDeckY(t), by = bBaseY(t);
        const lx = Math.round(cx - hw), rx = Math.round(cx + hw);
        const archOpen = Math.sin(t * Math.PI);
        const sideH = Math.max(2, Math.round((by - dy) * (1 - archOpen * 0.55) + 3 + t * 3));
        // 拱腹側壁（左側面較暗，展現石拱厚度）
        if (t > 0.08 && t < 0.92) {
          g.fillStyle = '#4a4642';
          g.fillRect(lx - 2, Math.round(dy), Math.round(hw * 0.55) + 2, sideH);
          g.fillStyle = '#2e2c2a';
          g.fillRect(lx - 2, Math.round(dy + sideH - 1), Math.round(hw * 0.55) + 2, 2);
        }
        // 遠岸與近岸石墩橋台
        if (t <= 0.14 || t >= 0.86) {
          g.fillStyle = '#5c5650';
          g.fillRect(lx - 2, Math.round(dy), Math.round(hw * 2 + 4), Math.max(3, Math.round(by - dy + 3)));
          g.fillStyle = '#3c3834';
          g.fillRect(lx - 2, Math.round(by + 1), Math.round(hw * 2 + 4), 2);
        }
      }
      // 3. 橋面青石階梯（從遠到近逐階鋪設，連接對岸與近岸小路）
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = bX(t), hw = bW(t) / 2, dy = Math.round(bDeckY(t));
        const lx = Math.round(cx - hw), w = Math.round(hw * 2);
        const isStep = (i % Math.max(2, Math.round(2 + t * 3))) === 0;
        const deckCol = P.mix('#827c72', '#a89f90', t);
        g.fillStyle = isStep ? P.shade(deckCol, -0.22) : deckCol;
        g.fillRect(lx, dy, w, 2);
        if (!isStep && (i % 2 === 0)) {
          g.fillStyle = P.shade(deckCol, 0.14);
          g.fillRect(lx + 2, dy, Math.max(2, w - 4), 1);
        }
        // 兩側石欄扶手（隨透視升高加粗）
        const rh = Math.round(4 + t * 5);
        g.fillStyle = P.mix('#68625a', '#968c7e', t);
        g.fillRect(lx - 1, dy - rh, 2, 2);
        g.fillRect(lx + w - 1, dy - rh, 2, 2);
        g.fillStyle = P.mix('#9e9688', '#ccc2b2', t);
        g.fillRect(lx - 1, dy - rh, 2, 1);
        g.fillRect(lx + w - 1, dy - rh, 2, 1);
        // 欄杆望柱
        if (i === 0 || i === 18 || i === 36 || i === 52 || i === steps) {
          const pw = t > 0.65 ? 3 : 2;
          const postC = P.mix('#787268', '#b8ae9e', t);
          g.fillStyle = '#3c3834';
          g.fillRect(lx - 1, dy - rh - 1, pw + 1, rh + 2);
          g.fillRect(lx + w - pw + 1, dy - rh - 1, pw + 1, rh + 2);
          g.fillStyle = postC;
          g.fillRect(lx - 1, dy - rh - 2, pw, rh + 2);
          g.fillRect(lx + w - pw + 1, dy - rh - 2, pw, rh + 2);
          g.fillStyle = '#e0d8c8';
          g.fillRect(lx - 1, dy - rh - 2, pw, 1);
          g.fillRect(lx + w - pw + 1, dy - rh - 2, pw, 1);
        }
      }
      // 4. 橋頭暖燈（對岸遠處一對小燈、近岸橋頭一對明亮宮燈＋水面暖倒影）
      P.lantern(g, 198, 105, '#e86a38', true);
      P.lantern(g, 211, 105, '#e86a38', true);
      P.lantern(g, 236, 141, '#eb4c2e', true);
      P.lantern(g, 273, 141, '#eb4c2e', true);
      // 燈火微光映在水面
      P.ditherGlow(g, 204, 118, 10, '#ffb458', 0.25);
      P.ditherGlow(g, 224, 142, 12, '#ffa850', 0.22);
      // 5. 近岸接橋青石步道（自然向左延伸進戰鬥區草地）
      for (let i = 0; i < 7; i++) {
        const sx = 248 - i * 26 + (i % 2) * 3, sy = 158 + Math.round(Math.sin(i * 0.9) * 4);
        g.fillStyle = '#4e5850'; g.fillRect(sx - 1, sy, 15, 4);
        g.fillStyle = '#7c867c'; g.fillRect(sx, sy, 13, 3);
        g.fillStyle = '#a4aea2'; g.fillRect(sx + 1, sy, 9, 1);
      }
      // 草叢、蘆葦、溪畔巨石與唯美垂枝細柳
      BGX.grass(g, R, 152, 178, '#3f7644', 90);
      BGX.reeds(g, R, 72, 176, 153, '#426e40');
      BGX.reeds(g, R, 286, 318, 154, '#365a36');
      P.willow(g, R, 24, 154, 72);
      // 柳梢輕拂水面的漣漪
      g.fillStyle = '#8cc0d8'; g.fillRect(46, 144, 7, 1); g.fillRect(58, 146, 5, 1);
      P.rock(g, 14, 166, 22, 10, '#3a4a44');
      P.rock(g, 304, 166, 26, 12, '#364642');
      return {
        L: [
          { x: 198, y: 105, c: '#ffb868', r: 8 },
          { x: 236, y: 141, c: '#ffb868', r: 12 },
          { x: 273, y: 141, c: '#ffb868', r: 12 },
        ],
        fx: ['fireflies'],
      };
    },

    // 桃溪夜市：遠山黛影、古鎮飛簷燈火、暖紅燈籠長街、繁華小吃雜貨市攤、招幌酒罈與青石板暖光
    market(g, R) {
      P.ditherGrad(g, 0, 106, ['#0a0d24', '#181438', '#2c1e48', '#4a2c4c']);
      P.stars(g, R, 42, 56, '#d8d0ff', '#ffe4a8');
      P.moon(g, 278, 22, 9, '#faf2d8', '#ffd8a8', '#2a2042');
      P.peaks(g, R, 98, 26, '#1a1632', { lit: '#2c2648', dark: '#100e22', mist: '#5a3e5e', mistH: 10, mistA: 0.28, count: 4 });
      P.houses(g, R, 108, '#1a1428', '#e8a448');
      P.houses(g, R, 118, '#281c2e', '#ffc868');
      // 街邊古店掛出的招幌（酒、茶、麵、布）
      for (const [x, c] of [[18, '#b8382c'], [108, '#366090'], [212, '#c04830'], [300, '#3e7848']]) {
        g.fillStyle = '#2a1c14'; g.fillRect(x - 1, 90, 1, 3);
        g.fillStyle = c; g.fillRect(x - 3, 93, 7, 13);
        g.fillStyle = BGX.light(c, 0.28); g.fillRect(x - 3, 93, 7, 1);
        for (let yy = 96; yy < 104; yy += 3) { g.fillStyle = '#f4e4bc'; g.fillRect(x - 1, yy, 3, 1); }
        for (let xx = x - 3; xx < x + 4; xx += 2) { g.fillStyle = BGX.dark(c, 0.25); g.fillRect(xx, 106, 1, 2); }
      }
      P.ground(g, 120, '#443632', '#584840', R, 130, 'stone');
      // 燈火映在青石板上的大片暖光與水漬微反光
      P.ditherGlow(g, 50, 144, 34, '#ff9848', 0.26);
      P.ditherGlow(g, 160, 142, 36, '#ffa850', 0.28);
      P.ditherGlow(g, 270, 144, 34, '#ff9848', 0.26);
      for (const [rx, ry, rw] of [[84, 158, 18], [134, 166, 22], [202, 162, 16], [244, 170, 20]]) {
        g.fillStyle = '#7a523c'; g.fillRect(rx, ry, rw, 1);
        g.fillStyle = '#c88854'; g.fillRect(rx + 4, ry, Math.max(4, rw - 10), 1);
      }
      const L = [
        ...BGX.lanternString(g, -6, 326, 24, 15, ['#e8422e', '#f4a836']),
        ...BGX.lanternString(g, 18, 302, 46, 11, ['#f4a836', '#e8422e']),
      ];
      // 三座各有特色的夜市攤位
      BGX.stall(g, 50, 136, '#bc3a2a', '#ecdcb6');
      BGX.stall(g, 160, 132, '#3a6a9e', '#e4cca0');
      BGX.stall(g, 272, 136, '#46864c', '#ecdcb6');
      // 左攤：熱騰騰竹蒸籠＋上升白氣＋攤邊酒罈
      g.fillStyle = '#b48a4a'; g.fillRect(36, 120, 10, 6); g.fillStyle = '#d8b06a'; g.fillRect(36, 120, 10, 1); g.fillRect(36, 123, 10, 1);
      g.save(); g.globalAlpha = 0.45;
      for (let i = 0; i < 4; i++) { g.fillStyle = '#fff4e4'; g.fillRect(39 + (i % 2) * 2, 116 - i * 3, 2, 2); }
      g.restore();
      for (const jx of [22, 29]) { g.fillStyle = '#5a3a28'; g.fillRect(jx, 132, 6, 7); g.fillStyle = '#7a523a'; g.fillRect(jx + 1, 131, 4, 1); g.fillStyle = '#c83a2a'; g.fillRect(jx + 2, 130, 2, 1); }
      // 中攤：糖葫蘆架＋紅紙燈籠＋熱爐微火
      g.fillStyle = '#7a5228'; g.fillRect(144, 112, 2, 10);
      for (let i = 0; i < 4; i++) { g.fillStyle = '#d8382c'; g.fillRect(142 + (i % 2) * 4, 110 + i * 2, 2, 2); }
      P.ditherGlow(g, 160, 122, 14, '#ffb858', 0.34);
      // 右攤：瓷碗堆＋竹簍乾貨＋木箱
      g.fillStyle = '#e8e4dc'; g.fillRect(256, 122, 6, 3); g.fillRect(263, 123, 5, 2);
      g.fillStyle = '#8a6238'; g.fillRect(294, 132, 10, 8); g.fillStyle = '#a87c4a'; g.fillRect(294, 132, 10, 1);
      // 街邊矮木凳與路燈柱
      for (const [bx, by] of [[96, 146], [218, 146]]) {
        g.fillStyle = '#5a3a24'; g.fillRect(bx, by, 14, 2); g.fillRect(bx + 2, by + 2, 2, 4); g.fillRect(bx + 10, by + 2, 2, 4);
      }
      for (const px of [106, 214]) {
        g.fillStyle = '#2a1c14'; g.fillRect(px, 108, 2, 32); g.fillRect(px - 3, 108, 8, 2);
        P.ditherGlow(g, px + 1, 114, 14, '#ffb058', 0.32);
        P.lantern(g, px + 1, 112, '#f06838', true);
        L.push({ x: px + 1, y: 114, c: '#ffb868', r: 10 });
      }
      return { L, fx: ['lights'] };
    },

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

    // 狐仙古林・林口：月映遠山、古林松柏、朱漆山門牌坊、石燈籠青苔古道
    f1(g, R) {
      P.ditherGrad(g, 0, 126, ['#08112c', '#122248', '#1d365c', '#2a4a68']);
      P.stars(g, R, 56, 74, '#cce0ff');
      P.moon(g, 266, 28, 12, '#faf4dc', '#d8e8ff', '#1c3054');
      P.peaks(g, R, 116, 36, '#1a2e48', { lit: '#2e4a6a', dark: '#101e34', mist: '#688ea8', mistH: 14, mistA: 0.35, count: 5 });
      for (let i = 0; i < 6; i++) P.pine(g, 18 + i * 56 + (R() - 0.5) * 20, 122, 34 + R() * 18, '#143028');
      for (const [x, h] of [[38, 52], [96, 46], [228, 48], [286, 54]]) P.tree(g, R, x, 126, h, '#2c1e16', '#163628', '#24523a');
      P.mistBand(g, 108, 128, '#90b8c0', 0.34, true);
      P.ground(g, 126, '#1c3228', '#284434', R, 130);
      // 透視青石古道
      for (let y = 126; y < 180; y++) {
        const t = (y - 126) / 54;
        const w = 18 + t * 92;
        g.fillStyle = P.mix('#364844', '#506458', t);
        g.fillRect(Math.round(160 - w / 2), y, Math.round(w), 1);
        if (y % Math.max(4, Math.round(4 + t * 5)) === 0) {
          g.fillStyle = '#24322e';
          g.fillRect(Math.round(160 - w / 2), y, Math.round(w), 1);
        }
      }
      P.archway(g, 160, 130, 66, 50, '#be342a', '#262432', '青丘');
      const L = [];
      for (const [x, y] of [[96, 140], [224, 140], [66, 162], [254, 162]]) {
        P.stoneLantern(g, x, y, '#8c948c');
        L.push({ x, y: y - 14, c: '#ffd478', r: 11 });
      }
      BGX.grass(g, R, 130, 178, '#2e583e', 75);
      P.frameBoughs(g, '#0c1c18', '#1c3830');
      return { L, fx: ['lights', 'fireflies'] };
    },

    // 翠竹迷林：三層竹海景深＋月光斜灑林間＋柔和山嵐（徹底移除生硬灰色矩形）
    f2(g, R) {
      P.ditherGrad(g, 0, 152, ['#0a1c18', '#143028', '#224c3e', '#3a6e58']);
      // 遠山竹霧
      P.peaks(g, R, 132, 34, '#1b3e34', { lit: '#2d5c4c', dark: '#102822', mist: '#8cc2b0', mistH: 18, mistA: 0.34, count: 4 });
      // 遠景細竹（朦朧青灰）
      for (let i = 0; i < 24; i++) P.bamboo(g, R, R() * 320, 148, 135 + R() * 25, '#244c3c', 2);
      // 斜灑月光光柱（抖動透光）
      g.save(); g.fillStyle = '#d4f6e4';
      for (const sx of [68, 174, 256]) {
        for (let y = 0; y < 156; y++) {
          const cx = sx + y * 0.24, row = BAYER4[y & 3];
          g.globalAlpha = 0.12 * (1 - y / 180);
          for (let dx = -12; dx <= 12; dx++) {
            const d = (1 - Math.abs(dx) / 13) * 8;
            const px = Math.round(cx + dx);
            if (px >= 0 && px < 320 && d > row[px & 3]) g.fillRect(px, y, 1, 1);
          }
        }
      }
      g.restore();
      P.mistBand(g, 92, 152, '#b6e0d0', 0.32, true);
      // 中景翠竹
      for (let i = 0; i < 16; i++) P.bamboo(g, R, R() * 320, 156, 156, '#36744c', 3);
      P.ground(g, 148, '#1a3024', '#2a4c36', R, 120);
      // 地面飄落竹葉
      for (let i = 0; i < 36; i++) {
        g.fillStyle = i % 2 ? '#508c5c' : '#3a6a44';
        g.fillRect(Math.floor(R() * 316), 150 + Math.floor(R() * 26), 3, 1);
      }
      // 前景左右兩側粗竹框景（不擋中央戰鬥區）
      for (const bx of [8, 22, 294, 308]) P.bamboo(g, R, bx, 180, 180, '#4c945c', 4);
      P.mistBand(g, 118, 158, '#c0e8d4', 0.22, 'bell');
      P.frameBoughs(g, '#143222', '#2a5a3a');
      return { L: [], fx: ['fogHeavy', 'fireflies'] };
    },

    // 幽泉溪谷：月照峽谷峰巒、幽藍流泉倒影、發光靈花與青苔山岩
    f3(g, R) {
      P.ditherGrad(g, 0, 130, ['#08102c', '#122048', '#203664', '#3c608c']);
      P.stars(g, R, 56, 72, '#cce0ff');
      P.moon(g, 160, 28, 12, '#f4f6fc', '#b8dcff', '#1e345c');
      P.peaks(g, R, 130, 46, '#1e3250', { lit: '#3a5a84', dark: '#101c32', mist: '#7ca4cc', mistH: 20, mistA: 0.46, count: 5, trees: true });
      P.falls(g, 172, 7, 88, 130, ['#28508a', '#4a7cb4', '#7cb0dc', '#b4dcf4', '#f0faff'], 6); P.mistBand(g, 112, 132, '#a8d0ec', 0.4, 'bell');
      // 兩側峽谷石壁：上面長著松樹和苔
      const wl = (y) => 74 - (y - 20) * 0.2 + (P.vnoise(y * 0.09, 1, 3) - 0.5) * 24 + (y > 112 ? (y - 112) * 0.5 : 0), wr = (y) => 74 - (y - 20) * 0.2 + (P.vnoise(y * 0.09, 4, 3) - 0.5) * 24 + (y > 112 ? (y - 112) * 0.5 : 0);
      const tl = (x) => 20 + Math.pow(x / 62, 2) * 14 + (P.vnoise(x * 0.12, 1, 9) - 0.5) * 16, tr = (x) => 26 + Math.pow((319 - x) / 62, 2) * 12 + (P.vnoise(x * 0.12, 2, 9) - 0.5) * 16;
      const pal = ['#0a1220', '#142236', '#20344e', '#304a68', '#4a6c90', '#86aed0'];
      P.crag(g, { x0: 0, x1: 110, y1: 144, pal, seed: 8, lightX: 1, snow: '#3a6058', snowH: 3, inside: (x, y) => x < wl(y) && y > tl(x), tone: (x, y) => -0.1 + x / wl(y) * 0.12 });
      P.crag(g, { x0: 210, x1: 320, y1: 144, pal, seed: 9, snow: '#3a6058', snowH: 3, inside: (x, y) => 319 - x < wr(y) && y > tr(x), tone: (x, y) => -0.1 + (319 - x) / wr(y) * 0.12 });
      P.ground(g, 130, '#182838', '#24384c', R, 110);
      P.crag(g, { x0: 0, x1: 104, y0: 126, y1: 146, pal, seed: 18, lightX: 1, inside: (x, y) => x < 96 - (y - 126) * 1.6 + (P.vnoise(x * 0.2, y * 0.2, 2) - 0.5) * 20 && y < 142 - x * 0.06 });
      P.crag(g, { x0: 216, x1: 320, y0: 126, y1: 146, pal, seed: 19, inside: (x, y) => 319 - x < 96 - (y - 126) * 1.6 + (P.vnoise(x * 0.2, y * 0.2, 6) - 0.5) * 20 && y < 142 - (319 - x) * 0.06 });
      // 蜿蜒靈泉溪流，岸邊一圈石頭
      for (let y = 129; y < 180; y++) {
        const t = (y - 129) / 51, cx = 176 - t * 38 + Math.sin(y * 0.11) * 20 * t, w = 10 + t * 62;
        for (let i = -Math.round(w / 2); i < w / 2; i++) { const px = Math.round(cx + i), v = P.vnoise(px * 0.09, y * 0.7, 5), e = Math.abs(i) / (w / 2); g.fillStyle = e > 0.94 ? '#a8d4f0' : v > 0.74 ? '#a4dcff' : v > 0.6 ? '#4c88bc' : v > 0.35 ? '#28547e' : '#1a3c62'; g.fillRect(px, y, 1, 1); }
      }
      P.rock(g, 92, 160, 26, 13, '#44566e'); P.rock(g, 108, 163, 14, 7, '#384a60'); P.rock(g, 226, 168, 30, 15, '#44566e'); P.rock(g, 208, 171, 14, 7, '#384a60'); P.rock(g, 212, 141, 20, 9, '#384a60');
      BGX.flowers(g, R, 0, 320, 140, 178, '#9ec4ff', 42);
      P.pine(g, 22, 36, 34, '#1c3a40'); P.pine(g, 58, 44, 22, '#1c3a40'); P.pine(g, 298, 40, 34, '#1c3a40'); P.pine(g, 266, 48, 20, '#1c3a40');
      const L = [{ x: 160, y: 152, c: '#70b8ff', r: 18 }], blue = ['#2048a8', '#3c8cf0', '#8cd4ff', '#ffffff'];
      for (const [x, y] of [[88, 147], [30, 138], [224, 153], [290, 137]]) { P.ditherGlow(g, x, y - 5, 15, '#5cb0ff', 0.4); P.fire(g, x, y, 7, 11, blue); L.push({ x, y: y - 5, c: '#70b8ff', r: 9 }); }   // 石上的狐火
      return { L, fx: ['wispsBlue', 'fireflies'] };
    },

    // 月下狐祠：大圓明月薄雲掩映、層巒遠山、飛簷狐仙主祠、朱紅鳥居與滿坡彼岸花海
    f4(g, R) {
      P.ditherGrad(g, 0, 126, ['#0a0e28', '#181e46', '#2c3266', '#48487c']);
      P.stars(g, R, 56, 74, '#dce0ff');
      P.moon(g, 160, 52, 32, '#faf5e4', '#e8e0ff', '#2c3262');
      P.cloud(g, 24, 40, 66, 12, '#626498', '#424678', '#2a2e58');
      P.cloud(g, 224, 50, 68, 13, '#626498', '#424678', '#2a2e58');
      P.peaks(g, R, 124, 30, '#222648', { lit: '#3e4272', dark: '#141630', mist: '#868cb8', mistH: 16, mistA: 0.38, count: 5, trees: true });
      P.mistBand(g, 108, 128, '#969cc8', 0.28, 'bell');
      P.ground(g, 126, '#1a2438', '#283650', R, 120);
      // 左右兩座小石祠：石座、小瓦頂、裡頭一點燈
      for (const x of [42, 278]) { P.bricks(g, x - 15, 134, x + 15, 139, '#8a8ea6', { bw: 8, bh: 5, seed: x }); P.bricks(g, x - 10, 118, x + 10, 134, '#9a9eb4', { bw: 7, bh: 5, seed: x + 1 }); g.fillStyle = '#181426'; g.fillRect(x - 5, 122, 10, 12); P.ditherGlow(g, x, 128, 8, '#ffd278', 0.4); g.fillStyle = '#ffe08c'; g.fillRect(x - 1, 126, 3, 5); P.roof(g, x, 118, 34, 10, { c: '#7a3038', ridge: 14, lift: 4, pearl: false }); }
      // 狐仙主祠：白石高階、四根朱柱、重簷青瓦，神龕裡燒著暖黃的燈
      for (let i = 0; i < 5; i++) { const w = 62 + i * 9, y = 136 + i * 3; g.fillStyle = '#c8cce0'; g.fillRect(160 - (w >> 1), y, w, 3); g.fillStyle = '#f0f2fc'; g.fillRect(160 - (w >> 1), y, w, 1); g.fillStyle = '#6c7288'; g.fillRect(160 - (w >> 1), y + 2, w, 1); }
      g.fillStyle = '#241828'; g.fillRect(132, 100, 56, 36); for (const x of [134, 175]) { g.fillStyle = '#ffd080'; g.fillRect(x, 106, 11, 22); g.fillStyle = '#6a2a28'; for (let k = 2; k < 11; k += 3) g.fillRect(x + k, 106, 1, 22); for (let y = 110; y < 128; y += 5) g.fillRect(x, y, 11, 1); }
      P.ditherGlow(g, 160, 120, 20, '#ffd278', 0.55); g.fillStyle = '#7a3a2c'; g.fillRect(150, 126, 20, 10); g.fillStyle = '#e0b04c'; g.fillRect(150, 126, 20, 1);
      { const F = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; F(163, 113, 5, 13, '#c8c4e0'); F(165, 109, 5, 9, '#e8e6f4'); F(166, 107, 3, 3, '#ffffff'); F(155, 118, 9, 8, '#e4e0f0'); F(156, 113, 6, 8, '#f8f6fc'); F(154, 109, 7, 5, '#ffffff'); F(152, 112, 3, 2, '#ffffff'); F(152, 112, 1, 1, '#2c2438'); F(155, 105, 2, 4, '#ffffff'); F(159, 105, 2, 4, '#ffffff'); F(155, 106, 1, 2, '#e08070'); F(159, 106, 1, 2, '#e08070'); F(156, 111, 1, 1, '#c8342c'); F(155, 115, 7, 1, '#d83a34'); F(157, 122, 1, 4, '#c8c4e0'); }   // 白狐的神像
      for (const x of [128, 146, 170, 188]) P.column(g, x - 2, 98, 137, 5, '#b83228', { stone: '#b4b8cc' });
      P.dougong(g, 126, 195, 97, '#2e5a64'); P.roof(g, 160, 98, 92, 13, { c: '#3c4470', ridge: 56, lift: 6, skirt: true }); g.fillStyle = '#5a2426'; g.fillRect(138, 82, 44, 5); P.roof(g, 160, 82, 66, 13, { c: '#3c4470', ridge: 30, lift: 5 });
      const L = [{ x: 160, y: 52, c: '#f6f0dc', r: 24 }, { x: 160, y: 122, c: '#ffd480', r: 12 }];
      for (const [lx, ly] of [[112, 146], [208, 146]]) {
        P.stoneLantern(g, lx, ly, '#9ca0b6');
        P.ditherGlow(g, lx, ly - 14, 12, '#88d4ff', 0.38);
        L.push({ x: lx, y: ly - 14, c: '#98dcff', r: 10 });
      }
      // 滿坡彼岸花海（紅白錯落）
      for (let i = 0; i < 58; i++) BGX.lily(g, R() * 320, 146 + R() * 32, R() < 0.65 ? '#f4f4fc' : '#e44248');
      P.frameRocks(g, '#101424', '#2a3250');
      return { L, fx: ['petals', 'wispsBlue'] };
    },

    // 青丘祭壇：紫霄星河、遠峰浮雲、星月法陣石壇、狐火石柱與盤根紅綢靈樹
    f5(g, R) {
      P.ditherGrad(g, 0, 138, ['#0e0620', '#201242', '#38205e', '#523274']);
      P.milkyWay(g, R, 10, 88, 290, 14, 24, '#6a4ca4', '#e8d8ff');
      P.stars(g, R, 118, 116, '#e8d8ff', '#ffe8c0');
      P.peaks(g, R, 134, 28, '#201438', { lit: '#3e2a62', dark: '#120a24', mist: '#8e6eb4', mistH: 14, mistA: 0.36, count: 5 });
      P.cloudSea(g, R, 140, 16, '#644888', '#3c285a', '#201438');
      // 透視圓石祭壇廣場＋微光法陣紋路
      P.ground(g, 140, '#261e38', '#382e4e', R, 90, 'stone');
      g.save(); g.globalAlpha = 0.36;
      for (let a = 0; a < 6.28; a += 0.06) {
        g.fillStyle = '#d4a8ff';
        g.fillRect(Math.round(160 + Math.cos(a) * 86), Math.round(158 + Math.sin(a) * 14), 2, 1);
        g.fillRect(Math.round(160 + Math.cos(a) * 56), Math.round(158 + Math.sin(a) * 9), 1, 1);
      }
      g.restore();
      const L = [{ x: 160, y: 126, c: '#ffe088', r: 16 }];
      // 環繞祭壇的高低錯落古石柱＋柱頂狐火＋紅綢
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * Math.PI * 2;
        const px = Math.round(160 + Math.cos(a) * 76), py = Math.round(148 + Math.sin(a) * 9);
        const ph = 20 + (i % 2) * 8;
        P.column(g, px - 3, py - ph, py, 7, '#6e6884', { dragon: '#a49cc4', stone: '#8c84a8' });
        // 紅綢纏柱
        g.fillStyle = '#c83430'; g.fillRect(px - 3, py - ph + 5, 6, 2);
        // 柱頂微光狐火
        P.ditherGlow(g, px, py - ph - 3, 9, '#9ce0ff', 0.36);
        g.fillStyle = '#d8f4ff'; g.fillRect(px - 1, py - ph - 4, 2, 3);
        if (i % 2 === 0) L.push({ x: px, y: py - ph - 3, c: '#9ce0ff', r: 9 });
      }
      for (const [w, y, h] of [[84, 154, 7], [66, 147, 7], [48, 140, 7]]) { P.bricks(g, 160 - (w >> 1), y, 160 + (w >> 1), y + h, '#7c7696', { bw: 12, bh: 7, seed: w }); g.fillStyle = '#c4bedc'; g.fillRect(160 - (w >> 1) - 1, y - 1, w + 2, 1); g.fillStyle = '#3a3450'; g.fillRect(160 - (w >> 1), y + h - 1, w, 1); }
      P.ditherGlow(g, 160, 122, 18, '#ffe088', 0.4); P.ding(g, 160, 140, 26, 24, '#8a6838', { glow: '#ffcf70' });
      // 左側遠處古松石燈平衡右側靈樹
      P.pine(g, 24, 146, 42, '#1e1634');
      P.stoneLantern(g, 48, 156, '#7a7294');
      L.push({ x: 48, y: 142, c: '#ffd890', r: 10 });
      // 右邊的千年靈樹：盤根、展開的樹冠、掛著紅燈籠和祈願的紅綢
      P.foliage(g, [[236, 62, 22, 11], [300, 52, 26, 13], [264, 40, 28, 13]], ['#101f2c', '#18323a', '#24484a', '#38685c', '#5a8c74'], 3);
      P.limb(g, [[268, 153], [273, 130], [282, 108], [276, 84], [280, 56]], 15, 4, '#5a3a34'); for (const [a, b] of [[252, 154], [262, 157], [292, 155]]) P.limb(g, [[a, b], [272, 138]], 5, 3, '#4c302c'); P.limb(g, [[279, 100], [258, 84], [236, 70]], 7, 2, '#5a3a34'); P.limb(g, [[280, 94], [298, 78], [312, 62]], 7, 2, '#5a3a34');
      P.foliage(g, [[232, 74, 20, 10], [310, 68, 20, 11], [252, 56, 24, 12], [288, 58, 26, 13], [270, 74, 20, 9]], ['#152a34', '#204244', '#2e5c52', '#4a8068', '#80b08c'], 5);
      g.fillStyle = '#d83a34'; g.fillRect(268, 122, 17, 3); g.fillStyle = '#ff7a64'; g.fillRect(268, 122, 17, 1); BGX.line(g, 270, 125, 266, 136, '#c03030', 2);
      for (const [x, y] of [[228, 92], [250, 96], [266, 90], [296, 92], [312, 86]]) { g.fillStyle = '#c83430'; g.fillRect(x, y - 13, 1, 8); P.lantern(g, x, y, '#f05a40', true); L.push({ x, y, c: '#ff8060', r: 9 }); }
      return { L, fx: ['lights', 'sparkles', 'petals'] };
    },

    // 孤峰劍冢・雪坡：險峻雪峰層巒（取代長條柱狀圖）、流雲、蒼松、雪地殘劍陣
    j1(g, R) {
      P.ditherGrad(g, 0, 122, ['#0a1024', '#162442', '#263c5e', '#405a7a']);
      P.stars(g, R, 55, 70, '#d0e2ff');
      P.moon(g, 258, 28, 11, '#f4f6fc', '#c8dcff', '#283e60');
      P.cloud(g, 34, 34, 62, 12, '#8098b8', '#526a8a', '#324868');
      // 兩層巍峨雪山仙峰（尖峭岩峰＋覆雪山脊＋山間雲霧）
      P.peaks(g, R, 116, 52, '#5c7290', { lit: '#8ca4c2', dark: '#364864', snow: '#eef4fc', mist: '#a6bcd4', mistH: 16, mistA: 0.44, sharp: 1.55, count: 5 });
      P.peaks(g, R, 122, 28, '#28364e', { lit: '#465c7c', dark: '#162032', snow: '#d0dced', mist: '#8aa0bc', mistH: 10, mistA: 0.32, sharp: 1.35, count: 6, trees: true });
      P.ground(g, 124, '#cad4e2', '#aebcd0', R, 150);
      // 雪坡起伏陰影
      for (let i = 0; i < 5; i++) {
        const sx = 24 + i * 68, sy = 138 + (i % 2) * 14;
        g.fillStyle = '#9aaac0'; g.fillRect(sx, sy, 32, 2);
        g.fillStyle = '#e8f0fa'; g.fillRect(sx + 4, sy - 1, 24, 1);
      }
      // 錯落有致的古劍殘鋒
      for (let i = 0; i < 15; i++) {
        const sx = 14 + i * 21 + Math.round(R() * 6), sy = 140 + Math.round(R() * 34);
        P.sword(g, sx, sy, 13 + Math.round(R() * 12), i % 2 ? '#8c98aa' : '#78685c', Math.round((R() - 0.5) * 6));
      }
      P.pine(g, 26, 142, 46, '#1a3234');
      P.pine(g, 298, 138, 50, '#1a3234');
      P.frameRocks(g, '#202c3e', '#6c7e98');
      return { L: [], fx: ['fog'] };
    },

    // 孤峰劍冢・萬劍林：銀霧劍峽、遠山寒煙、巨岩斷劍主景與層次萬柄殘劍
    j2(g, R) {
      P.ditherGrad(g, 0, 124, ['#080c1c', '#121b32', '#1e2c48', '#3c5072']);
      P.stars(g, R, 48, 62, '#c8d8f8');
      P.moon(g, 72, 26, 11, '#eef4fc', '#a8c8f0', '#18243e');
      P.cloud(g, 216, 22, 76, 13, '#4c6084', '#32445f', '#202c44');
      P.peaks(g, R, 116, 48, '#2a3a56', { lit: '#54709a', dark: '#141e34', snow: '#b8c8dc', mist: '#9ab0cc', mistH: 18, mistA: 0.5, sharp: 1.5, count: 5 });
      P.ground(g, 114, '#1e2738', '#2c3a52', R, 120);
      for (let i = 0; i < 40; i++) P.sword(g, 6 + R() * 308, 116 + R() * 22, 9 + R() * 5, '#566680', Math.round((R() - 0.5) * 4));   // 薄霧裡的遠劍
      P.mistBand(g, 92, 134, '#b8cce4', 0.36, 'bell');
      // 劍塚：雪岩上斜插一把斷了半截的古劍，纏著褪色的紅布
      P.ditherGlow(g, 184, 78, 40, '#98d0ff', 0.34);
      P.jian(g, 176, 34, 134, 11, { c: '#a8bcd4', tilt: 17, rune: '#7cc8ff', tassel: 26, chip: true });
      const pal = ['#10182a', '#1e2a40', '#304058', '#465a78', '#64809e', '#9cb4d0'];
      P.crag(g, { x0: 126, x1: 232, y0: 108, y1: 146, pal, seed: 12, cw: 12, ch: 12, snow: '#d4e2f2', snowH: 3, inside: (x, y) => y >= 146 - 30 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x - 178) / 52, 1.5)), 0.8) + (P.vnoise(x * 0.24, 1, 3) - 0.5) * 9 });
      // 中景與近景古劍，越近越大
      const sw = []; for (let i = 0; i < 40; i++) sw.push([8 + R() * 304, 130 + R() * 46, R(), R(), R()]);
      sw.sort((a, b) => a[1] - b[1]).forEach(([sx, y, a, b, c], i) => { if (sx > 122 && sx < 236 && y < 152) return; const h = Math.round(13 + (y - 130) * 0.3 + a * 7); g.fillStyle = '#0c1220'; g.fillRect(sx - 3, y, 9, 1); P.sword(g, sx, y, h, c < 0.3 ? '#c4d0e0' : '#8c98ac', Math.round((b - 0.5) * 9)); g.fillStyle = '#8ea2bc'; g.fillRect(sx - 2, y, 2, 1); });
      for (const [x, y, t] of [[60, 164, -5], [262, 160, 6]]) { P.jian(g, x, y - 46, y, 6, { c: '#9cacc4', tilt: t, tassel: 12, chip: true }); P.rock(g, x, y + 3, 20, 7, '#3c4a62'); }
      for (let i = 0; i < 9; i++) { const x = 12 + i * 34, y = 152 + (i * 7) % 24; g.fillStyle = '#8ea2bc'; g.fillRect(x, y, 22, 1); g.fillRect(x + 5, y - 1, 12, 1); g.fillStyle = '#c4d4e8'; g.fillRect(x + 7, y - 1, 6, 1); }
      P.frameRocks(g, '#101622', '#3a4860');
      return { L: [{ x: 184, y: 80, c: '#a0d4ff', r: 16 }], fx: ['fogHeavy', 'wispsBlue'] };
    },

    // 洗劍池：雪峰倒映寒潭、洗劍石碑、雪松巨岩、水中斷劍與月影
    j2b(g, R) {
      P.ditherGrad(g, 0, 118, ['#091022', '#14223e', '#243a5a', '#3e5878']);
      P.stars(g, R, 58, 72, '#d4e4ff');
      P.moon(g, 236, 26, 11, '#f4f6fc', '#c8e0ff', '#243a5a');
      P.peaks(g, R, 112, 48, '#5a708e', { lit: '#8aa4c4', dark: '#344662', snow: '#eef4fc', mist: '#9eb6d0', mistH: 14, mistA: 0.42, sharp: 1.5, count: 5 });
      P.peaks(g, R, 116, 24, '#24344c', { lit: '#405676', dark: '#141e30', snow: '#ccd8ea', mist: '#8298b6', mistH: 8, mistA: 0.3, count: 6, trees: true });
      P.ground(g, 116, '#c2ccdc', '#a4b2c6', R, 120);
      // 寒潭橢圓水面＋月光波紋
      for (let y = 128; y < 156; y++) {
        const t = (y - 142) / 14;
        const w = Math.round(134 * Math.sqrt(Math.max(0, 1 - t * t)));
        const col = P.mix('#26527a', '#102642', (y - 128) / 28);
        g.fillStyle = col; g.fillRect(160 - w, y, w * 2, 1);
        g.fillStyle = '#7894b2'; g.fillRect(160 - w, y, 2, 1); g.fillRect(160 + w - 2, y, 2, 1);
        for (let q = -w + 3; q < w - 3; q++) { const v = P.vnoise((160 + q) * 0.06, y * 0.55, 6); if (v > 0.74 || v < 0.2) { g.fillStyle = v > 0.74 ? '#5a90b8' : '#0e2440'; g.fillRect(160 + q, y, 1, 1); } }
      }
      // 月影倒映在池面
      for (let k = 0; k < 8; k++) {
        const rw = Math.max(4, 16 - k * 1.4);
        g.fillStyle = '#dceaff';
        g.fillRect(Math.round(226 - rw / 2 + Math.sin(k * 1.4) * 3), 133 + k * 4, Math.round(rw), 1);
      }
      // 潭邊的洗劍碑：馱碑的石龜、雕雲紋的碑額、積雪
      { const S = ['#2c323e', '#4c5464', '#6e7688', '#949cae', '#c4ccda'], F = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
        for (let y = -13; y <= 0; y++) for (let x = -22; x <= 22; x++) { const q = Math.hypot(x / 22, y / 13); if (q > 1) continue; const cell = (Math.abs(((x + 60) % 9) - 4) + Math.abs(((y + 40) % 7) - 3)) > 5; F(160 + x, 127 + y, 1, 1, S[Math.max(0, Math.min(4, Math.floor(2.6 - y * 0.1 - x * 0.05 - (cell ? 1.4 : 0) - q)))]); }
        F(136, 121, 6, 6, S[2]); F(132, 118, 7, 6, S[3]); F(132, 118, 7, 1, S[4]); F(134, 120, 1, 1, S[0]); F(143, 126, 7, 3, S[1]); F(170, 126, 7, 3, S[1]); F(182, 124, 4, 2, S[1]);
        for (let y = 72; y < 116; y++) for (let x = -12; x < 12; x++) F(160 + x, y, 1, 1, S[Math.max(1, Math.min(4, Math.floor(3 - (x + 12) * 0.05 + (P.vnoise(x * 0.2, y * 0.14, 3) - 0.5) * 1.6)))]);
        for (let y = 60; y < 73; y++) { const w = 15 - Math.max(0, 64 - y) * 2; for (let x = -w; x < w; x++) F(160 + x, y, 1, 1, Math.sin(x * 0.8 + y) + Math.sin(y * 1.1 - x * 0.5) > 0.5 ? S[4] : Math.sin(x * 0.8 + y) < -0.6 ? S[1] : S[2]); } F(150, 57, 20, 4, '#eef4fc'); F(146, 60, 7, 3, '#eef4fc'); F(168, 60, 6, 2, '#eef4fc');
        const T = (rows, y0) => rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') { F(155 + x, y0 + y, 1, 1, '#a83028'); } });
        T(['#..#.#...', '.#.#####.', '#..#.#...', '.#######.', '....#.#..', '.#..#.#..', '#..#..#.#', '#.#...###'], 77); T(['...#...#.', '..#.#..#.', '.#...#.##', '#.###.#.#', '..#.#.#.#', '.#####.##', '..#.#..#.', '.##.##.#.'], 92); }
      // 水中斷劍
      for (let i = 0; i < 12; i++) P.sword(g, 64 + Math.round(R() * 190), 144 + Math.round(R() * 20), 6 + Math.round(R() * 9), i % 2 ? '#98a6b8' : '#707c8e', Math.round((R() - 0.5) * 4));
      P.rock(g, 32, 152, 42, 22, '#68748a');
      P.rock(g, 290, 148, 44, 24, '#5a667c');
      P.pine(g, 18, 130, 48, '#183032');
      P.pine(g, 304, 126, 52, '#183032');
      return { L: [{ x: 226, y: 148, c: '#a8d0ff', r: 18 }], fx: ['fog', 'wispsBlue'] };
    },

    // 孤峰絕頂：星月雲海、雲中遠峰、峭壁絕頂、巍峨通天巨劍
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
      const pal = ['#141a28', '#222a3c', '#364056', '#4e5c76', '#6c7e9a', '#a4b8d2'];
      P.bank(g, 137, ['#5c6c88', '#8496b4', '#aabcd4', '#c8d6e8', '#f0f6fe'], { seed: 21, amp: 6, stones: 22 });
      P.crag(g, { x0: 0, x1: 320, y0: 172, y1: 180, pal, seed: 21, cw: 13, ch: 10, snow: '#dce8f4', snowH: 1, inside: (x, y) => y >= 176 + (P.vnoise(x * 0.12, 1, 2) - 0.5) * 5 });
      P.pine(g, 20, 134, 40, '#24424a'); P.pine(g, 44, 133, 24, '#24424a');
      P.sword(g, 80, 138, 17, '#9cacc4', -3); P.sword(g, 168, 140, 20, '#b8c8dc', 4); P.sword(g, 182, 138, 14, '#8c9cb4', 2);
      if (After201.still('j3')) Lair201.j3lie(g);
      return { L: [{ x: 126, y: brk ? 106 : 80, c: '#b8dcff', r: brk ? 16 : 24 }], fx: ['sparkles'] };
    },

    // 流霞仙島・霞光海岸：錦霞夕天、遠處仙島山巒、流雲彩海、珠貝沙灘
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
      P.water(g, R, 102, 130, '#b85c86', '#6c3464', 70, '#ffe8d8');
      // 浪花岸緣
      for (let x = 0; x < 320; x += 3) {
        const wy = 128 + Math.round(Math.sin(x * 0.12) * 1.5);
        g.fillStyle = '#fff0ea'; g.fillRect(x, wy, 3, 1);
      }
      P.ground(g, 130, '#ecc2a2', '#d8a084', R, 120);
      for (let i = 0; i < 6; i++) XGX.shell(g, 24 + R() * 272, 152 + R() * 24, 8 + R() * 6, i % 2 ? '#ffd8e4' : '#f8ead0');
      P.rock(g, 38, 142, 32, 18, '#9a687e');
      P.rock(g, 284, 146, 38, 22, '#8a5a74');
      XGX.shell(g, 160, 150, 28, '#ffc4d4');
      return { L: [{ x: 160, y: 140, c: '#ffb8d4', r: 16 }, { x: 70, y: 28, c: '#ffe8f0', r: 18 }], fx: ['sparkles', 'petals'] };
    },

    // 蟠桃仙林（桃花林）：晚霞仙山、遠處花海山丘、落花繽紛的桃花陣與花瓣林間小徑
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
      P.ground(g, 122, '#4a7a42', '#689c58', R, 120);
      // 蜿蜒落花小徑（鋪滿粉色花瓣的幽徑）
      for (let y = 124; y < 180; y++) {
        const t = (y - 124) / 56;
        const cx = 160 + Math.sin(t * 3.2) * 20, w = 14 + t * 58;
        g.fillStyle = P.mix('#8e7a6c', '#b89e8c', t);
        g.fillRect(Math.round(cx - w / 2), y, Math.round(w), 1);
        // 小徑邊緣堆積的厚厚落櫻花瓣
        if (y % 2 === 0) {
          g.fillStyle = '#ffc8dc';
          g.fillRect(Math.round(cx - w / 2 - 4), y, 5, 1);
          g.fillRect(Math.round(cx + w / 2 - 1), y, 5, 1);
        }
      }
      BGX.grass(g, R, 124, 178, '#7eb064', 75);
      // 地面大片飄落花瓣毯（樹根與草地間落英繽紛，層層粉白花瓣堆）
      const pCols = ['#fff4f8', '#ffc4dc', '#fa96be', '#ffe2ee', '#ffaece'];
      for (let i = 0; i < 190; i++) {
        const px = Math.floor(R() * 316), py = 125 + Math.floor(R() * 53);
        const col = pCols[i % pCols.length];
        g.fillStyle = col;
        if (i % 5 === 0) { g.fillRect(px, py, 3, 1); g.fillStyle = '#fff8fc'; g.fillRect(px + 1, py, 1, 1); }
        else g.fillRect(px, py, i % 2 ? 2 : 1, 1);
      }
      // 中景與前景五株仙桃古樹
      for (const [x, h] of [[22, 70], [82, 58], [242, 62], [302, 74]]) P.peachTree(g, R, x, 134 + (h % 8), h);
      P.peachTree(g, R, 160, 128, 86);
      // 樹根與石燈周圍積聚的粉白落花堆
      for (const rx of [22, 82, 160, 242, 302]) {
        for (let k = 0; k < 20; k++) {
          const px = Math.round(rx + (R() - 0.5) * 28), py = Math.round(132 + R() * 8);
          g.fillStyle = pCols[k % pCols.length];
          g.fillRect(px, py, k % 2 ? 3 : 2, 1);
        }
      }
      P.stoneLantern(g, 114, 160, '#dcd4cc');
      P.stoneLantern(g, 208, 160, '#dcd4cc');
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
      return { L: [{ x: 114, y: 146, c: '#ffd480', r: 12 }, { x: 208, y: 146, c: '#ffd480', r: 12 }], fx: ['petals', 'fireflies'] };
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
      // 崖底是一片平地：崖腳高高低低，再往前是長苔的岩地
      for (let x = 0; x < 320; x++) { const y0 = Math.round(139 + (P.vnoise(x * 0.09, 3, 9) - 0.5) * 7); for (let y = y0; y < 180; y++) { const t = (y - y0) / 40, v = P.vnoise(x * 0.05 / (0.5 + t), y * 0.22, 6) + (BAYER4[y & 3][x & 3] - 7) * 0.012; g.fillStyle = y - y0 < 3 ? '#241226' : v > 0.66 ? P.mix('#5c6a44', '#74824e', t) : v > 0.42 ? P.mix('#4e3046', '#6a465c', t) : P.mix('#3e223a', '#54344c', t); g.fillRect(x, y, 1, 1); } }
      // 潭水和水花
      for (let y = 141; y < 158; y++) { const t = (y - 149.5) / 8.5, w = Math.round(80 * Math.sqrt(Math.max(0, 1 - t * t))); for (let i = -w; i < w; i++) { const v = P.vnoise((160 + i) * 0.08, y * 0.6, 4); g.fillStyle = Math.abs(i) > w - 2 ? '#ffe8e8' : v > 0.72 ? '#ffd8d8' : v > 0.5 ? '#dc8c98' : v > 0.28 ? '#b8687e' : '#96506c'; g.fillRect(160 + i, y, 1, 1); } }
      P.cloud(g, 114, 138, 92, 12, '#fffaf8', '#ffe0e0', '#e6aeb4');
      // 沿右壁鑿上去的石階，外側有木欄
      for (let k = 0; k < 11; k++) { const x = 232 + k * 9, y = 146 - k * 10; g.fillStyle = '#241226'; g.fillRect(x - 1, y + 3, 17, 5); g.fillStyle = '#b89aa2'; g.fillRect(x, y, 15, 4); g.fillStyle = '#f4e8e2'; g.fillRect(x, y, 15, 1); g.fillStyle = '#7e6070'; g.fillRect(x, y + 3, 15, 1); g.fillStyle = '#5a2e2a'; g.fillRect(x + 1, y - 9, 2, 9); g.fillStyle = '#b05a48'; g.fillRect(x + 1, y - 9, 1, 9); BGX.line(g, x + 2, y - 8, x + 12, y - 19, '#c86a54', 1); }
      P.peachTree(g, R, 38, 52, 46); P.peachTree(g, R, 98, 40, 32); P.pine(g, 288, 44, 36, '#3c5a50');
      return { L: [{ x: 160, y: 148, c: '#ffd4c8', r: 22 }], fx: ['petals', 'sparkles'] };
    },

    // 雲頂瑤池：星月仙山、雲海環抱、白玉瑤池重簷水榭、螢蓮碧波
    w3(g, R) {
      P.ditherGrad(g, 0, 128, ['#100a28', '#22184c', '#3c2a6c', '#62448a']);
      P.stars(g, R, 110, 102, '#f0e8ff', '#ffeec8');
      P.moon(g, 250, 32, 14, '#fffaf0', '#ffe4f8', '#3c2a6c');
      P.peaks(g, R, 124, 32, '#34245a', { lit: '#5e448a', dark: '#20143c', mist: '#d8c4ec', mistH: 14, mistA: 0.45, count: 5 });
      P.cloudSea(g, R, 128, 20, '#f4ecf8', '#d0c0e4', '#8e7ab0');
      // 白玉廣場
      P.ground(g, 132, '#dcd6e6', '#c2bad0', R, 80, 'stone');
      // 瑤池碧潭與亭影
      for (let y = 140; y < 176; y++) {
        const w = Math.max(20, 262 - Math.abs(y - 158) * 5), cx = 176;   // v58：池子往右延伸，蛟王從水裡起身
        g.fillStyle = P.mix('#8ac0ec', '#4a7ab4', (y - 140) / 36);
        g.fillRect(cx - (w >> 1), y, w, 1);
        g.fillStyle = '#f2eef8'; g.fillRect(cx - (w >> 1) - 2, y, 2, 1); g.fillRect(cx + (w >> 1), y, 2, 1);
        if (y % 4 === 0) { g.fillStyle = '#d4eeff'; g.fillRect(cx - Math.round(w * 0.25), y, Math.round(w * 0.5), 1); }
      }
      P.pavilion(g, 160, 134, '#ece8f4', '#6476aa');
      // 靈蓮
      for (const lx of [104, 236, 264, 300]) {
        g.fillStyle = '#2e6a5a'; g.fillRect(lx - 4, 148, 9, 2);
        P.ditherGlow(g, lx, 145, 8, '#80ffd8', 0.42);
        BGX.disc(g, lx, 145, 3, '#6adcc0'); BGX.disc(g, lx, 144, 1, '#f0fff8');
      }
      return { L: [{ x: 160, y: 144, c: '#a4d8ff', r: 22 }, { x: 104, y: 145, c: '#80ffd0', r: 8 }, { x: 300, y: 145, c: '#80ffd0', r: 8 }], fx: ['sparkles'] };
    },

    // 雲海天闕・登天雲階：金霞晴空、懸浮仙山、層疊雲海、白玉登天梯、朱紅南天門
    yq1(g, R) {
      P.ditherGrad(g, 0, 128, ['#3c72c8', '#689ce0', '#a4c8ee', '#e6d8c8', '#fae2b8']);
      P.ditherGlow(g, 72, 34, 38, '#fff2b8', 0.6);
      BGX.disc(g, 72, 34, 13, '#fffbe4');
      // 浮空仙峰剪影
      P.peaks(g, R, 126, 42, '#8ea4c8', { lit: '#d0dcf0', dark: '#6278a4', mist: '#f8f0e8', mistH: 18, mistA: 0.55, lightDir: -1, count: 4, pavilion: true });
      P.cloud(g, 16, 46, 66, 12, '#ffffff', '#f2f0f8', '#ccd4e8');
      P.cloud(g, 124, 34, 58, 11, '#fffdf8', '#f0ecf4', '#d0d0e4');
      // 層疊雲海（無任何黑色斷層！）
      P.cloudSea(g, R, 126, 28, '#ffffff', '#eae6f4', '#b8bed8');
      P.cloudSea(g, R, 148, 34, '#f8f6fc', '#dcd8ec', '#a2acc8');
      // 雲中白玉登天階（帶漢白玉欄杆）
      // 眼睛的高度在雲海那條線 (y=120)：低的石階看得到踏面，高的看得到底面，越往上越小
      const slab = (cx, sy, w, th) => {
        const top = sy > 120 ? Math.max(1, Math.round((sy - 112) * 0.1)) : 1, under = sy < 120 ? Math.round((124 - sy) * 0.055) : 0, x = Math.round(cx - w / 2);
        for (let q = 0; q < top; q++) { const d = Math.round((top - 1 - q) * 1.4); g.fillStyle = q ? '#f8f6fc' : '#ffffff'; g.fillRect(x + d, sy - top + 1 + q, w - d * 2, 1); }
        g.fillStyle = '#b4acc8'; g.fillRect(x, sy + 1, w, th); g.fillStyle = '#cfc8de'; g.fillRect(x, sy + 1, w, 1); g.fillStyle = '#847c9e'; g.fillRect(x, sy + th, w, 1);
        for (let q = 0; q < under; q++) { const d = Math.round((q + 1) * 1.4); g.fillStyle = '#8a86a4'; g.fillRect(x + d, sy + th + 1 + q, w - d * 2, 1); }
        return x;
      };
      // 每一級旁邊都放著一盞燈，一盞也沒有點過：銅座、銅蓋、暗暗的燈罩，裡面的燈芯還是白的（作者決定 40）
      const lamp = (x, y, stem) => {
        const q = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y - b, w, h); };
        q('#5a4420', 0, 1, 5, 1); q('#b08a40', 1, 2, 3, 1); q('#8e6a2c', 2, 2 + stem, 1, stem); q('#e8c878', 2, 2 + stem, 1, 1); q('#c8a050', 0, 3 + stem, 5, 1);
        q('#6a5a3c', 0, 7 + stem, 5, 4); q('#4c5878', 1, 7 + stem, 3, 4); q('#8494b4', 1, 7 + stem, 1, 2); q('#ffffff', 2, 5 + stem, 1, 2);
        q('#8e6a2c', -1, 8 + stem, 7, 1); q('#d8b464', 0, 9 + stem, 5, 1); q('#f4dc98', 0, 9 + stem, 2, 1); q('#c8a050', 2, 10 + stem, 1, 1);
      };
      for (let k = 12; k >= 0; k--) {
        const w = Math.round(62 - k * 2.2), sy = 171 - k * 9, x = slab(47 + k * 13.6, sy, w, Math.round(5 - k * 0.12)), h = Math.round(9 - k * 0.25);
        if (k % 2 === 0) for (const px of [x + 1, x + w - 3]) { g.fillStyle = '#d4d0e0'; g.fillRect(px, sy - h, 2, h); g.fillStyle = '#ffffff'; g.fillRect(px, sy - h - 1, 2, 1); }
        lamp(x + 5, sy, k < 5 ? 3 : k < 9 ? 2 : 1);
      }
      P.terrace(g, 153, '#c8c2da', { hz: 104, seed: 2 });   // 天階底下的迎客玉台
      slab(236, 55, 76, 5);   // 牌樓底下的平台
      P.ditherGlow(g, 236, 36, 26, '#ffe8a8', 0.34);
      P.archway(g, 236, 56, 58, 32, '#c83a28', '#e0b048', '雲階', { bg: '#1c3a6a', gold: ['#fff0b0', '#e8be58', '#a87824'] });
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

    // 摘星台・登星白玉階：星海銀河、雲海環繞、白玉欄階、石台星燈與盡頭星門
    x1(g, R) {
      P.ditherGrad(g, 0, 142, ['#060618', '#100e34', '#201a52', '#342c72']);
      P.milkyWay(g, R, 10, 110, 310, 14, 24, '#6268c8', '#e4e0ff');
      P.stars(g, R, 134, 130, '#e0dcff', '#fff0c0');
      P.peaks(g, R, 142, 32, '#1e1a44', { lit: '#3c3674', dark: '#100e2a', mist: '#8684c4', mistH: 14, mistA: 0.4, count: 5 });
      P.cloudSea(g, R, 148, 34, '#9296cc', '#505288', '#1e1e44');
      // 階梯盡頭的白玉星門（引導視線往星海延伸）
      P.ditherGlow(g, 160, 74, 28, '#b8ccff', 0.34);
      for (let y = 99; y < 104; y++) { const w = 88 + (y - 99); g.fillStyle = y === 99 ? '#f4f2ff' : y % 2 ? '#a8a6cc' : '#b4b2d6'; g.fillRect(160 - (w >> 1), y, w, 1); }   // 階梯頂端的平台，星門立在上面
      P.archway(g, 160, 102, 62, 44, '#dcd8ee', '#6268a4', '觀星', { bg: '#20204e', gold: ['#f4f2ff', '#b8b4e0', '#7a78b4'], ink: ['#ffffff', '#c8d8ff'] });
      // 九層白玉階＋兩側漢白玉扶手護欄
      for (let i = 0; i < 9; i++) {
        const y = 176 - i * 9, w = 236 - i * 18, x0 = 160 - (w >> 1);
        // 每一層再分三小級，正中是雕著雲龍的御路石
        for (let q = 0; q < 3; q++) { const yy = y + q * 3, ww = w - 6 + q * 2, c = P.mix('#dcdaec', '#8e8cb6', i / 9); g.fillStyle = P.shade(c, 0.4); g.fillRect(160 - (ww >> 1), yy, ww, 1); g.fillStyle = c; g.fillRect(160 - (ww >> 1), yy + 1, ww, 1); g.fillStyle = P.shade(c, -0.32); g.fillRect(160 - (ww >> 1), yy + 2, ww, 1); }
        { const rw = 30 - i * 1.6, c = P.mix('#c4c2de', '#7c7aa8', i / 9); for (let yy = y; yy < y + 9; yy++) for (let q = -Math.round(rw / 2); q < rw / 2; q++) { const v = Math.sin(q * 0.5 + yy * 0.45) + Math.sin(yy * 0.7 - q * 0.3), e = Math.abs(q) > rw / 2 - 2; g.fillStyle = e ? P.shade(c, 0.45) : v > 0.9 ? P.shade(c, 0.3) : v < -0.9 ? P.shade(c, -0.3) : c; g.fillRect(160 + q, yy, 1, 1); } }
        // 兩側白玉欄柱
        g.fillStyle = '#d4d2e8'; g.fillRect(x0 - 4, y - 6, 4, 15); g.fillRect(x0 + w, y - 6, 4, 15);
        g.fillStyle = '#ffffff'; g.fillRect(x0 - 4, y - 7, 4, 1); g.fillRect(x0 + w, y - 7, 4, 1);
      }
      P.terrace(g, 150, '#a6a4ca', { hz: 96, seed: 3 });   // 階梯底下的白玉廣場
      // 石燈籠穩穩立在欄柱石台上（不再飄在雲裡）
      const L = [{ x: 160, y: 74, c: '#c8d8ff', r: 16 }];
      for (const [lx, ly] of [[24, 151], [86, 134], [234, 134], [296, 151]]) {
        g.fillStyle = '#9a98be'; g.fillRect(lx - 5, ly, 10, 6);
        P.stoneLantern(g, lx, ly, '#d4d0e4');
        P.ditherGlow(g, lx, ly - 14, 12, '#a4c4ff', 0.34);
        L.push({ x: lx, y: ly - 14, c: '#a4c4ff', r: 10 });
      }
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
    x2b(g, R) {
      P.ditherGrad(g, 0, 180, ['#050416', '#0e0c30', '#1c184c', '#2c2468']);
      P.stars(g, R, 140, 176, '#dcd8ff', '#ffeec0');
      P.milkyWay(g, R, 330, 6, -10, 174, 34, '#6070d4', '#ece8ff'); P.milkyWay(g, R, 320, 18, 20, 180, 18, '#96a6ff', '#ffffff');
      const pal = ['#0a0820', '#141232', '#221e4a', '#363066', '#544e8c', '#9890d0'], far = pal.map(c => P.mix(c, '#2c2468', 0.5));
      // 遠處雲海裡的石柱山
      for (const [cx, w, t, s] of [[250, 17, 58, 1], [292, 24, 34, 2], [206, 11, 92, 3]]) P.crag(g, { x0: cx - 30, x1: cx + 30, y0: t - 6, pal: far, seed: s, cw: 9, ch: 22, snow: '#3c6070', snowH: 3, inside: (x, y) => y >= t + (P.vnoise(x * 0.3, s, 3) - 0.5) * 7 + Math.pow(Math.abs(x - cx) / w, 4) * 4 && Math.abs(x - cx) < w + (P.vnoise(y * 0.12, s, 4) - 0.5) * 9 + (y - t) * 0.03 });
      P.pine(g, 292, 36, 18, '#28465a'); P.pine(g, 250, 60, 14, '#28465a');
      P.cloudSea(g, R, 162, 30, '#8c8cd0', '#4c4a8c', '#221e52');
      // 左邊的峭壁，棧道就釘在上面
      const wall = (y) => 56 + (P.vnoise(y * 0.07, 1, 8) - 0.5) * 22 + Math.max(0, y - 100) * 0.42;
      P.crag(g, { x0: 0, x1: 140, pal, seed: 11, lightX: 1, cw: 14, ch: 22, inside: (x, y) => x < wall(y) });
      P.pine(g, 34, 52, 26, '#24425a');
      P.terrace(g, 153, '#a09ec6', { hz: 100, seed: 4 });   // 棧道起點的石坪，靠著峭壁鑿出來
      // 白玉棧道一路往上，走到天河裡；下面每一段有斜撐，外側有欄杆
      const Y = (x) => 158 - (x - 54) * 0.42;
      for (let k = 0; k < 11; k++) { const x = 58 + k * 25, y = Math.round(Y(x)) + 6; BGX.line(g, x + 12, y, x - 6, y + 22, '#4c477a', 2); BGX.line(g, x + 12, y, x - 6, y + 22, '#7c76ac', 1); if (k > 3) P.isle(g, x - 7, x + 12, y + 3, 14 + (k % 3) * 5, far, { seed: k, th: 0, cw: 6, ch: 8 }); }
      for (let x = 46; x < 320; x++) { const st = Math.floor((x - 46) / 5), y = Math.round(Y(46 + st * 5)), e = (x - 46) % 5; g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); g.fillStyle = e === 0 ? '#8c88b4' : '#dcdaf0'; g.fillRect(x, y + 1, 1, 3); g.fillStyle = '#8480b0'; g.fillRect(x, y + 4, 1, 2); g.fillStyle = '#4c4878'; g.fillRect(x, y + 6, 1, 1); }
      P.railing(g, 52, Y(52), 319, Y(319), '#b8b6d8', { gap: 25, h: 10 });
      const L = [];
      for (const x of [91, 191, 266]) { const y = Math.round(Y(x)); P.lantern(g, x, y - 14, '#7ca4f0', true); L.push({ x, y: y - 14, c: '#a4c4ff', r: 10 }); }
      return { L, fx: ['sparkles'] };
    },

    // 摘星絕頂：無垠星海、翻騰雲海、階梯漢白玉觀星台、雕花玉欄與鎏金渾天儀底座
    x3(g, R) {
      P.ditherGrad(g, 0, 146, ['#050314', '#120e36', '#261c58', '#3e2e78']);
      P.milkyWay(g, R, 0, 48, 320, 22, 26, '#7068c8', '#efeaff');
      P.stars(g, R, 156, 128, '#e8e0ff', '#fff0b8');
      P.peaks(g, R, 142, 26, '#241c4c', { lit: '#44387c', dark: '#141030', mist: '#a6a0d8', mistH: 14, mistA: 0.45, count: 5 });
      P.cloudSea(g, R, 146, 36, '#dad6ee', '#9894c2', '#4a467a');
      // 淡星光柱從銀河垂落至觀星台：上頭慢慢淡進銀河裡，兩側打散（v201：原本頂端切得平平的）
      g.save();
      try {
        g.globalAlpha = 0.09; g.fillStyle = '#ffe8a8';
        for (let y = 4; y < 140; y++) {
          const w = 11 + (y - 26) * 0.125;
          for (let i = -Math.ceil(w); i <= w; i++) if (Math.min(1, (1 - Math.abs(i) / w) * 2.4) * Math.min(1, (y - 4) / 56) > Env201.th(160 + i, y)) g.fillRect(160 + i, y, 1, 1);
        }
      } finally { g.restore(); }
      // 浮在雲上的白玉觀星台：整片石台、後側一排雕欄
      P.railing(g, 0, 138, 319, 138, '#dcd8ee', { gap: 20, h: 12 });
      // 台面（從略高的地方看下去的一片石板）、台子的正面兩層
      P.terrace(g, 138, '#b6b0d0', { hz: 88, y1: 173, rowH: 16, tileW: 60 });
      g.save(); try { g.globalAlpha = 0.7; g.fillStyle = '#c89a3c'; for (let a = 0; a < 6.28; a += 0.05) g.fillRect(Math.round(160 + Math.cos(a) * 84), Math.round(154 + Math.sin(a) * 11), 2, 1); } finally { g.restore(); }   // 台面的金色星盤
      // 渾天儀青銅支撐底座
      for (const s of [-1, 1]) { P.limb(g, [[160 + s * 26, 138], [160 + s * 22, 128], [160 + s * 28, 118], [160 + s * 24, 110]], 5, 3, '#a8803c'); g.fillStyle = '#f0cc70'; g.fillRect(160 + s * 25 - 2, 107, 5, 3); g.fillRect(160 + s * 28 - 1, 105, 1, 3); }   // 兩條銅龍托著環
      g.fillStyle = '#5c4422'; g.fillRect(138, 134, 44, 5); g.fillStyle = '#d8b458'; g.fillRect(138, 134, 44, 1); g.fillStyle = '#8a6a34'; g.fillRect(148, 129, 24, 5); g.fillStyle = '#e8c870'; g.fillRect(148, 129, 24, 1);
      P.ditherGlow(g, 160, 94, 44, '#ffe898', 0.38);
      LGX.armillary(g, 160, 94, 34, '#ecc86c');
      return { L: [{ x: 160, y: 94, c: '#fff0a0', r: 24 }], fx: ['sparkles'] };
    },

    // 荒山古墓・墳場入口：陰月殘雲、冷峻墨山、殘藤石牌坊、幽綠石燈、枯枝古柏與青苔墓碑
    g1(g, R) {
      P.ditherGrad(g, 0, 122, ['#0b101c', '#182032', '#283246', '#3c4658']);
      P.stars(g, R, 26, 52, '#c8d0e0');
      P.moon(g, 60, 30, 11, '#ece8d4', '#c0ccd8', '#222c40');
      P.cloud(g, 128, 28, 82, 12, '#4e586c', '#343e50', '#202838');
      P.cloud(g, 36, 36, 52, 8, '#424c60', '#2a3242', '#1a202c');
      P.peaks(g, R, 118, 32, '#181e2c', { lit: '#2c3648', dark: '#0e121c', mist: '#687488', mistH: 18, mistA: 0.42, count: 5, trees: true });
      P.mistBand(g, 108, 130, '#788894', 0.3, 'bell');
      P.ground(g, 122, '#222a22', '#303a2c', R, 150);
      // 荒草石板小徑穿過牌坊
      for (let y = 126; y < 180; y++) {
        const t = (y - 126) / 54, hw = Math.round(18 + t * 42);
        g.fillStyle = P.mix('#363c36', '#282e28', t);
        g.fillRect(160 - hw, y, hw * 2, 1);
      }
      BGX.fence(g, 0, 112, 128, '#323438');
      BGX.fence(g, 208, 320, 128, '#323438');
      P.archway(g, 160, 132, 76, 54, '#767670', '#2e3038');
      // 牌坊上垂掛的枯藤與殘布條
      for (const [vx, vh] of [[132, 14], [148, 9], [176, 12], [188, 16]]) {
        g.fillStyle = '#283628'; g.fillRect(vx, 84, 1, vh);
      }
      // 牌坊旁一對幽綠石燈籠
      const L = [];
      for (const [lx, ly] of [[112, 138], [208, 138]]) {
        P.stoneLantern(g, lx, ly, '#6e7270');
        P.ditherGlow(g, lx, ly - 14, 11, '#78d4a0', 0.34);
        L.push({ x: lx, y: ly - 14, c: '#78d4a0', r: 10 });
      }
      BGX.deadTree(g, R, 28, 142, 78, '#141212');
      BGX.crow(g, 38, 86);
      P.pine(g, 294, 134, 48, '#16221e');
      P.pine(g, 272, 130, 34, '#1c2a24');
      for (const [x, y] of [[84, 146], [108, 156], [228, 148], [258, 158], [290, 146], [64, 168], [206, 170]]) BGX.tomb(g, x, y, R() < 0.5 ? '#888892' : '#70707a');
      BGX.grass(g, R, 130, 178, '#34442e', 75);
      P.mistBand(g, 144, 176, '#6e8286', 0.22, 'bell');
      P.frameBoughs(g, '#0e1214', '#202826');
      return { L, fx: ['fog', 'wisps'] };
    },

    // 荒山古墓・古塔墳坡：殘雲冷月、層巒遠山、幽火古塔、殘碑墳塋、枯木寒鴉與低霧鬼火
    g3(g, R) {
      P.ditherGrad(g, 0, 120, ['#0a0f1e', '#161e32', '#242c44', '#363e56']);
      P.stars(g, R, 42, 68, '#c8d2ec');
      // 補上原本漏畫的冷月與薄雲
      P.moon(g, 82, 28, 12, '#e8ece2', '#a8c0dc', '#1c263e');
      P.cloud(g, 48, 34, 68, 10, '#46526c', '#2c344a', '#181e30');
      P.cloud(g, 184, 40, 56, 9, '#3e4860', '#262e42', '#161c2c');
      P.peaks(g, R, 118, 30, '#161c2e', { lit: '#2c364e', dark: '#0e121e', mist: '#62728e', mistH: 14, mistA: 0.38, count: 5, trees: true });
      P.ditherGlow(g, 268, 84, 24, '#88ccff', 0.3);
      P.pagoda(g, 268, 120, '#242838', '#a8dcff');
      P.mistBand(g, 106, 126, '#6c809a', 0.32, 'bell');
      P.ground(g, 120, '#1e2420', '#2a3228', R, 150);
      // 遠處枯木與寒鴉打破單調天際線
      BGX.deadTree(g, R, 22, 134, 68, '#121418');
      BGX.deadTree(g, R, 194, 124, 44, '#181c22');
      BGX.crow(g, 28, 82); BGX.crow(g, 198, 92);
      for (const [x, y, w] of [[42, 132, 22], [110, 128, 18], [206, 130, 20], [302, 136, 22]]) P.mound(g, x, y + 4, w, 11, '#38402e', { grass: '#4c5a3a', stele: '#7e7e88' });
      for (const [x, y, w] of [[72, 160, 28], [248, 164, 30]]) P.mound(g, x, y + 4, w, 15, '#424a34', { grass: '#5c6c44', stele: '#9494a0' });
      BGX.statue(g, 156, 150, '#72726a');
      // 墳間幽藍鬼火
      const L = [{ x: 268, y: 84, c: '#a0d4ff', r: 16 }];
      for (const [wx, wy] of [[52, 144], [126, 138], [228, 146]]) {
        P.ditherGlow(g, wx, wy, 10, '#74d4ff', 0.36);
        g.fillStyle = '#c8f4ff'; g.fillRect(wx, wy, 2, 2);
        L.push({ x: wx, y: wy, c: '#74d4ff', r: 9 });
      }
      BGX.grass(g, R, 124, 178, '#323e2e', 62);
      P.mistBand(g, 146, 176, '#687e92', 0.24, 'bell');
      return { L, fx: ['wisps', 'fog'] };
    },

    // 血月亂葬崗：血月妖雲、層疊墨紅險峰、傾斜殘碑、枯木寒鴉、開啟舊棺與赤霧白骨
    g4(g, R) {
      P.ditherGrad(g, 0, 122, ['#140406', '#2c0a0c', '#4c1416', '#6c201e']);
      P.moon(g, 232, 34, 15, '#e85640', '#ff6c48', '#3c0e10');
      P.cloud(g, 118, 34, 78, 12, '#822a26', '#541818', '#2e0c0e');
      P.cloud(g, 22, 46, 54, 9, '#6e2220', '#441414', '#260a0c');
      P.peaks(g, R, 118, 34, '#280e10', { lit: '#541e1e', dark: '#160608', mist: '#8e322a', mistH: 16, mistA: 0.4, count: 5 });
      P.ground(g, 120, '#2a1c16', '#3e2a20', R, 160);
      // 層次起伏土墳丘（帶受光面、暗根陰影與殘破木牌／歪斜墓碑）
      const mounds = [[30, 134, 24, 9], [82, 132, 20, 8], [134, 136, 26, 10], [202, 133, 22, 9], [264, 135, 28, 11], [108, 152, 22, 8], [248, 156, 24, 9]];
      for (const [mx, my, mw, mh] of mounds) {
        P.mound(g, mx, my, mw, mh + 4, '#4e3022', { grass: '#5a3626', ...(R() < 0.65 ? { stele: '#8c7670' } : { board: true }) });
      }
      // 荒野枯木與棲鴉
      BGX.deadTree(g, R, 34, 136, 84, '#140808');
      BGX.deadTree(g, R, 288, 138, 76, '#140808');
      BGX.deadTree(g, R, 156, 126, 42, '#220e0e');
      BGX.crow(g, 48, 66); BGX.crow(g, 24, 82); BGX.crow(g, 284, 78); BGX.crow(g, 162, 92);
      // 霧氣低垂
      P.mistBand(g, 114, 138, '#963428', 0.34, 'bell');
      // 被掀開的朱漆棺材：棺蓋斜搭在一邊，棺頭寫著「奠」，裡頭空的
      { const F = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; F(158, 160, 48, 3, '#160906'); for (let x = 0; x < 42; x++) for (let y = 0; y < 15; y++) { const e = Math.round(y * 0.16); if (x < e || x > 41 - e) continue; F(162 + x, 145 + y, 1, 1, y === 5 || y === 10 ? '#30100c' : P.vnoise(x * 0.12, y * 0.8, 3) > 0.56 ? '#8a3424' : '#6c241a'); } F(161, 143, 44, 3, '#a4482e'); F(161, 143, 44, 1, '#d87a4c'); F(165, 144, 36, 3, '#120604'); for (const x of [168, 194]) { F(x, 145, 3, 14, '#4a3020'); F(x, 145, 1, 14, '#b88a4c'); }
        for (let k = 0; k < 40; k++) { const y = 157 - Math.round(k * 0.42), x = 192 + k; F(x, y - 5, 1, 5, k % 13 === 0 ? '#b88a4c' : '#74281c'); F(x, y - 6, 1, 1, '#c86844'); F(x, y, 1, 1, '#2c0e0a'); } }
      // 插在地上的殘槍、斷戟和破旗
      P.polearm(g, 64, 154, 40, 6, 0); P.polearm(g, 146, 156, 34, -5, 1); P.polearm(g, 226, 153, 38, 5, 0); P.flag(g, 118, 112, 158, 18, 16, '#7a2420', 1, true);
      for (let i = 0; i < 9; i++) BGX.bones(g, R, 18 + R() * 284, 144 + R() * 30);
      for (let i = 0; i < 6; i++) BGX.skull(g, 24 + R() * 272, 144 + R() * 30);
      return { L: [{ x: 232, y: 34, c: '#ff5a3a', r: 22 }], fx: ['fogRed'] };
    },

    // 後山礦坑・採石場：暮色山峰、階梯狀開鑿岩壁、木造腳手架、精細木絞車吊臂與石料堆
    q1(g, R) {
      P.ditherGrad(g, 0, 102, ['#1c142e', '#382644', '#5c3c52', '#86585e']);
      P.stars(g, R, 30, 48, '#e8d8f0');
      P.cloud(g, 42, 24, 58, 11, '#986c74', '#6c485c', '#442c44');
      P.cloud(g, 216, 14, 74, 12, '#8a6070', '#604058', '#3e2840');
      P.peaks(g, R, 98, 36, '#36283a', { lit: '#584256', dark: '#221828', mist: '#9a787e', mistH: 12, mistA: 0.34, count: 5, trees: true });
      // 一階一階往下鑿的採石崖壁：石塊方正、有鑿痕，崖頂留著沒鑿掉的青苔和草
      const ledges = [[0, 40, 90], [40, 104, 74], [104, 150, 84], [150, 214, 98], [214, 262, 78], [262, 320, 92]];   // [左, 右, 頂]
      const topAt = (x) => { for (const [a, b, t] of ledges) if (x < b + (P.vnoise(x * 0.3, 2, 6) - 0.5) * 5) return t + (P.vnoise(x * 0.17, 1, 8) - 0.5) * 7; return 92; };
      const tops = Array.from({ length: 320 }, (_, x) => topAt(x));
      P.crag(g, { y0: 60, y1: 128, inside: (x, y) => y >= tops[x], pal: ['#2e2628', '#4a4040', '#665a54', '#7e7268', '#988a7c', '#b8aa98'], seed: 14, cw: 21, ch: 11, skew: 0.12, rim: 0.42, snow: '#5e6e4a', snowH: 2,
        tone: (x, y) => { const b = Math.floor((y - tops[x]) / 12); return (b % 2 ? -0.05 : 0.05) + ((y - tops[x]) % 12 < 1 && y - tops[x] > 6 ? -0.24 : 0) - Math.max(0, y - 116) * 0.014; } });
      for (let i = 0; i < 46; i++) { const x = Math.floor(R() * 316), y = Math.round(tops[x] + 8 + R() * 30); g.fillStyle = '#3a302e'; g.fillRect(x, y, 1, 3); g.fillStyle = '#aa9c8c'; g.fillRect(x + 1, y, 1, 3); }   // 楔孔
      // 崖面上的摩崖石刻「石場」
      g.fillStyle = '#8c7e72'; g.fillRect(118, 92, 24, 30); g.fillStyle = '#b8aa98'; g.fillRect(118, 92, 24, 1); g.fillRect(118, 92, 1, 30); g.fillStyle = '#4a403c'; g.fillRect(141, 93, 1, 29); g.fillRect(119, 121, 23, 1);
      Glyph201.text(g, '石場', 125, 97, '#6a5c52', { v: 1 }); Glyph201.text(g, '石場', 124, 96, '#a83828', { v: 1 });
      // 竹木腳手架與梯子
      const pole = (x, y, w, h) => { g.fillStyle = '#3a2414'; g.fillRect(x, y, w, h); g.fillStyle = '#8a6238'; if (h > w) g.fillRect(x, y, 1, h); else g.fillRect(x, y, w, 1); };
      for (const sx of [48, 72, 100]) pole(sx, 70, 3, 58);
      for (const sy of [80, 96, 112]) { pole(42, sy, 66, 3); g.fillStyle = '#c8aa74'; for (const sx of [48, 72, 100]) g.fillRect(sx - 1, sy, 5, 1); }
      BGX.line(g, 50, 112, 72, 97, '#5c3c22', 1); BGX.line(g, 100, 96, 74, 81, '#5c3c22', 1);
      g.fillStyle = '#6a4828'; g.fillRect(84, 78, 1, 50); g.fillRect(91, 78, 1, 50); for (let ty = 82; ty < 127; ty += 5) { g.fillStyle = '#a07a48'; g.fillRect(85, ty, 6, 1); }
      P.ground(g, 128, '#584e46', '#6e6258', R, 190);
      for (let x = 0; x < 320; x++) { const y = 147 + Math.round(Math.sin(x * 0.03) * 2); if (P.hash(x >> 2, 1, 3) > 0.25) { g.fillStyle = '#443c36'; g.fillRect(x, y, 1, 1); g.fillRect(x, y + 6, 1, 1); g.fillStyle = '#75695e'; g.fillRect(x, y + 1, 1, 1); } }   // 車轍
      const block = (x, y, w, h) => { P.crag(g, { x0: x, x1: x + w, y0: y, y1: y + h, inside: (a, b) => a >= x && a < x + w && b >= y && b < y + h, pal: ['#4a4240', '#6a605a', '#82766c', '#9a8c80', '#b4a696', '#cabcaa'], seed: x, cw: w * 0.9, ch: h, rim: 0.3 }); g.fillStyle = '#d0c4b2'; g.fillRect(x, y, w, 1); g.fillStyle = '#3e3634'; g.fillRect(x + w - 1, y, 1, h); g.fillRect(x, y + h, w, 1); };
      block(246, 119, 21, 12); block(268, 119, 20, 12); block(290, 121, 16, 10); block(256, 107, 21, 12);
      P.rock(g, 108, 157, 30, 15, '#90867e'); P.rock(g, 130, 161, 17, 8, '#80766e'); P.rock(g, 284, 159, 34, 17, '#90867e'); P.rock(g, 304, 164, 16, 9, '#746a62');
      // 木絞車吊架：起吊一塊用繩網捆好的方石
      const cx = 178, cy = 132;
      g.fillStyle = '#342012'; g.fillRect(cx - 12, cy - 4, 26, 4); g.fillStyle = '#7a5230'; g.fillRect(cx - 12, cy - 5, 26, 1);
      P.limb(g, [[cx, cy - 4], [cx, cy - 74]], 6, 5, '#6a4628'); P.limb(g, [[cx - 6, cy - 66], [cx + 50, cy - 78]], 5, 3, '#6a4628'); P.limb(g, [[cx + 1, cy - 42], [cx + 27, cy - 70]], 3, 3, '#56381f'); P.limb(g, [[cx - 11, cy - 4], [cx - 1, cy - 26]], 2, 2, '#56381f');
      g.fillStyle = '#c8aa74'; for (const k of [cy - 60, cy - 58, cy - 44, cy - 28]) g.fillRect(cx - 4, k, 8, 1);
      P.gear(g, cx - 2, cy - 22, 6, '#7a5c38', { teeth: 8, spokes: 4, shadow: false });
      g.fillStyle = '#d4c094'; g.fillRect(cx + 45, cy - 76, 1, 30); BGX.line(g, cx + 45, cy - 46, cx + 38, cy - 42, '#d4c094', 1); BGX.line(g, cx + 45, cy - 46, cx + 53, cy - 42, '#d4c094', 1);
      block(cx + 37, cy - 42, 17, 12); g.fillStyle = '#d8ba84'; g.fillRect(cx + 37, cy - 37, 17, 1); g.fillRect(cx + 41, cy - 42, 1, 12); g.fillRect(cx + 49, cy - 42, 1, 12);
      P.lantern(g, 170, 84, '#e8a434', true);
      return { L: [{ x: 170, y: 84, c: '#ffc060', r: 12 }], fx: ['dust'] };
    },

    // 後山礦坑・廢棄礦坑（原 OLD -> 全新精繪）：粗木礦道支架、岩脈礦石壁、暖光礦燈、鐵軌礦車
    q2(g, R) {
      // 1. 粗糙鑿岩礦壁＋閃爍銅鐵礦脈
      P.ditherGrad(g, 0, 142, ['#100a06', '#1e150e', '#2c2016', '#38281c']);
      // 鑿開的岩壁：一塊塊凹凸的石頭，越靠礦燈越亮
      P.crag(g, { x0: 0, x1: 320, y0: -2, y1: 142, pal: ['#120b07', '#20150d', '#322114', '#48301e', '#634429', '#8a6440'], seed: 14, cw: 15, ch: 14, rim: 0, inside: () => true, tone: (x, y) => -0.1 + 0.26 * Math.max(0, 1 - Math.min(Math.hypot(x - 44, y - 50), Math.hypot(x - 150, y - 50), Math.hypot(x - 256, y - 50)) / 46) - Math.max(0, 30 - y) * 0.008 });
      // 岩縫裡偶見的金屬礦脈反光
      for (let i = 0; i < 22; i++) {
        const ox = 8 + Math.floor(R() * 304), oy = 18 + Math.floor(R() * 108);
        g.fillStyle = i % 3 === 0 ? '#d8a454' : '#7894a8';
        g.fillRect(ox, oy, 2, 1); g.fillRect(ox + 1, oy + 1, 1, 1);
      }
      // 2. 深邃次層橫向木樑與遠處暗礦洞口
      // 礦道一路往裡鑿，洞裡還有一座一座的撐架和遠遠一盞燈
      for (let y = 34; y < 142; y++) for (let x = 112; x < 189; x++) { const e = (P.vnoise(x * 0.16, y * 0.16, 6) - 0.5) * 9, q = Math.max(Math.abs(x - 150) - 33 - e, 40 - y - e * 0.6); if (q < 0) { const d = Math.hypot(x - 150, y - 96) + (BAYER4[y & 3][x & 3] - 7) * 0.7; g.fillStyle = d < 12 ? '#4a2e16' : d < 21 ? '#2e1c0f' : d < 30 ? '#1c110a' : '#0c0806'; g.fillRect(x, y, 1, 1); } }
      // 坑道的地面、鐵軌、撐架全部往燈的位置 (150, 96) 收
      for (let y = 105; y < 141; y++) { const s = (y - 96) / 44; for (let x = Math.ceil(150 - 34 * s); x < 150 + 34 * s; x++) { const sl = Math.floor(7 / s) % 2 === 0 && Math.abs(x - 150) < 15 * s; g.fillStyle = sl ? P.mix('#4a2e18', '#2c1a0e', s) : P.mix('#3a2412', '#1c120a', s); g.fillRect(x, y, 1, 1); } for (const d of [-1, 1]) { g.fillStyle = P.mix('#a08058', '#6c6e76', s); g.fillRect(Math.round(150 + d * 11 * s), y, 1, 1); } }
      for (const [s, c] of [[0.2, '#4e3218'], [0.38, '#3a2412'], [0.64, '#2a1a0e']]) { const w = Math.round(39 * s), t = Math.round(96 - 66 * s), b = Math.round(96 + 44 * s), q = Math.max(2, Math.round(6 * s)); g.fillStyle = c; g.fillRect(150 - w, t, q, b - t); g.fillRect(150 + w - q, t, q, b - t); g.fillRect(150 - w - 2, t - q, w * 2 + 4, q); g.fillStyle = P.shade(c, 0.3); g.fillRect(150 - w - 2, t - q, w * 2 + 4, 1); g.fillRect(150 - w, t, 1, b - t); } P.ditherGlow(g, 150, 96, 9, '#ffb448', 0.5); g.fillStyle = '#ffe090'; g.fillRect(149, 95, 2, 3);
      // 3. 三座厚實木造礦道撐架（帶斜撐、鐵箍與暖光吊燈）
      const L = [];
      for (const fx of [44, 150, 256]) {
        const w = 78, h = 112, top = 140 - h;
        // 立柱投影
        g.fillStyle = 'rgba(6,4,4,0.45)';
        g.fillRect(fx - (w >> 1) + 5, top + 6, 4, h - 6);
        g.fillRect(fx + (w >> 1) - 1, top + 6, 4, h - 6);
        // 左右粗木柱
        for (const px of [fx - (w >> 1), fx + (w >> 1) - 7]) {
          g.fillStyle = '#362214'; g.fillRect(px, top, 7, h);
          g.fillStyle = '#5c3c22'; g.fillRect(px + 1, top, 4, h);
          g.fillStyle = '#7e5432'; g.fillRect(px + 1, top, 1, h);
          // 鐵箍
          for (const iy of [top + 16, top + 64, 132]) { g.fillStyle = '#323034'; g.fillRect(px - 1, iy, 9, 2); }
        }
        // 頂部橫樑與斜角撐木
        g.fillStyle = '#342012'; g.fillRect(fx - (w >> 1) - 5, top - 6, w + 10, 9);
        g.fillStyle = '#684426'; g.fillRect(fx - (w >> 1) - 5, top - 6, w + 10, 6);
        g.fillStyle = '#8e6038'; g.fillRect(fx - (w >> 1) - 5, top - 6, w + 10, 1);
        BGX.line(g, fx - (w >> 1) + 6, top + 16, fx - (w >> 1) + 20, top + 2, '#5a3a20', 3);
        BGX.line(g, fx + (w >> 1) - 6, top + 16, fx + (w >> 1) - 20, top + 2, '#5a3a20', 3);
        // 吊鏈與暖黃礦燈
        g.fillStyle = '#2a2420'; g.fillRect(fx, top + 3, 1, 14);
        P.ditherGlow(g, fx, top + 22, 30, '#ffb448', 0.44);
        P.lantern(g, fx, top + 22, '#eba434', true);
        L.push({ x: fx, y: top + 22, c: '#ffb858', r: 14 });
      }
      // 4. 碎石礦道地面與枕木鐵軌
      P.ground(g, 140, '#34261c', '#483628', R, 150);
      // 枕木與雙鐵軌
      for (let x = 2; x < 320; x += 10) {
        g.fillStyle = '#28180e'; g.fillRect(x, 158, 4, 10);
        g.fillStyle = '#523622'; g.fillRect(x, 158, 3, 8);
      }
      g.fillStyle = '#48484e'; g.fillRect(0, 159, 320, 2); g.fillRect(0, 165, 320, 2);
      g.fillStyle = '#9aa0a8'; g.fillRect(0, 159, 320, 1); g.fillRect(0, 165, 320, 1);
      // 5. 滿載礦石的木鐵礦車（帶輪輻與礦堆）
      const mx = 206, my = 160;
      g.fillStyle = 'rgba(8,5,4,0.45)'; g.fillRect(mx - 17, my - 1, 34, 4);
      // 礦石堆
      P.rock(g, mx - 5, my - 11, 14, 8, '#6c707a');
      P.rock(g, mx + 6, my - 11, 13, 7, '#7c766e');
      g.fillStyle = '#e0b050'; g.fillRect(mx - 3, my - 15, 2, 2); g.fillRect(mx + 5, my - 14, 2, 1);
      // 梯形鐵木車斗
      g.fillStyle = '#362418'; g.fillRect(mx - 15, my - 12, 30, 10);
      g.fillStyle = '#5c4230'; g.fillRect(mx - 14, my - 12, 28, 8);
      g.fillStyle = '#7e5c42'; g.fillRect(mx - 16, my - 13, 32, 2);
      for (const bx of [mx - 12, mx - 2, mx + 9]) { g.fillStyle = '#3c3e44'; g.fillRect(bx, my - 12, 2, 10); }
      for (const wx of [mx - 9, mx + 9]) {
        BGX.disc(g, wx, my - 1, 3, '#2c2e34');
        BGX.disc(g, wx, my - 1, 2, '#646872');
        g.fillStyle = '#aeb4be'; g.fillRect(wx, my - 1, 1, 1);
      }
      // 散落岩堆與倚靠木柱的十字鎬
      P.rock(g, 96, 144, 20, 10, '#5a4a3c');
      P.rock(g, 298, 146, 24, 12, '#5a4a3c');
      BGX.line(g, 16, 144, 24, 128, '#6e4a2a', 1);
      BGX.line(g, 20, 126, 29, 131, '#8c94a0', 2);
      return { L, fx: ['lights', 'drips'] };
    },

    // 後山礦坑・地底暗河（原 OLD -> 全新精繪）：鐘乳岩窟、微光藍綠螢菇叢、幽深倒影地下河
    q3(g, R) {
      P.ditherGrad(g, 0, 130, ['#04090e', '#0c2430', '#164450', '#2a6c74']);
      P.ditherGlow(g, 160, 96, 78, '#4cc8c8', 0.3);
      // 遠、中兩層岩壁，中間的洞口透著水光
      const pal = ['#050d12', '#0b1c24', '#133038', '#1d464e', '#306870', '#58a0a0'], far = pal.map(c => P.mix(c, '#2c6c74', 0.42));
      P.cavern(g, { pal: far, seed: 31, top: 26, side: 92, stal: 44, floor: 130, cw: 18, ch: 24, rim: 0.3 });
      P.mistBand(g, 92, 130, '#5cb8bc', 0.34, 'bell');
      // 遠處一座天然石橋
      P.crag(g, { x0: 88, x1: 236, y0: 84, y1: 130, pal: far.map(c => P.shade(c, -0.1)), seed: 9, cw: 10, ch: 9, inside: (x, y) => { const u = (x - 160) / 70, t = 90 + u * u * 16 + (P.vnoise(x * 0.2, 1, 4) - 0.5) * 5; return Math.abs(u) < 1.05 && y >= t && (Math.abs(x - 160) > 46 || y < 126 - Math.sqrt(1 - Math.pow((x - 160) / 46, 2)) * 18); } });
      P.cavern(g, { pal, seed: 5, top: 15, side: 46, stal: 50, floor: 130 });
      // 洞頂滴下來的水
      for (let i = 0; i < 9; i++) { g.fillStyle = '#98f4f8'; g.fillRect(Math.round(24 + i * 33 + R() * 14), Math.round(34 + R() * 60), 1, 2); }
      P.water(g, R, 128, 152, '#103c4e', '#081e2c');
      for (const [x, w, h] of [[66, 40, 15], [252, 46, 18], [166, 22, 8]]) { P.rock(g, x, 131, w, h, '#2a5056'); g.fillStyle = '#6ec4c4'; g.fillRect(x - (w >> 1) - 2, 131, w + 4, 1); }
      P.ground(g, 152, '#182b28', '#243c38', R, 130);
      g.fillStyle = '#5cb0a8'; for (let x = 0; x < 320; x++) if (P.hash(x >> 1, 2, 8) > 0.3) g.fillRect(x, 151 + Math.round(P.vnoise(x * 0.1, 1, 2) * 2), 1, 1);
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

    // 後山礦坑・水晶石窟：強化多角度晶簇、岩層洞壁、晶光倒影水窪與透射靈束
    q4(g, R) {
      P.ditherGrad(g, 0, 144, ['#0a0618', '#1e1240', '#3a2468', '#5c3c8c']);
      P.ditherGlow(g, 160, 100, 84, '#9c70e8', 0.32);
      const pal = ['#0a0618', '#160e2a', '#251842', '#37245c', '#523a80', '#8466b4'];
      P.cavern(g, { pal: pal.map(c => P.mix(c, '#5c4490', 0.4)), seed: 44, top: 24, side: 84, stal: 40, floor: 142, cw: 18, ch: 24, rim: 0.28 });
      for (const [x, h, c] of [[104, 24, '#6a4cc0'], [140, 18, '#4c90c0'], [176, 22, '#6a4cc0'], [214, 26, '#8a58c8']]) { P.crystal(g, x, 136, h, 6, c, -2); P.crystal(g, x + 7, 137, h * 0.6, 5, c, 4); }
      P.mistBand(g, 104, 142, '#8468c0', 0.36, 'bell');
      g.save(); try {   // 從洞頂裂縫斜斜照進來的靈光
        g.fillStyle = '#d8c0ff';
        for (const sx of [92, 146, 208]) for (let y = 0; y < 142; y++) { g.globalAlpha = 0.17 * (1 - y / 168); const cx = sx + y * 0.24; for (let dx = -11; dx <= 11; dx++) { const px = Math.round(cx + dx); if ((1 - Math.abs(dx) / 12) * 9 > BAYER4[y & 3][px & 3]) g.fillRect(px, y, 1, 1); } }
      } finally { g.restore(); }
      P.cavern(g, { pal, seed: 17, top: 14, side: 40, stal: 46, floor: 142 });
      for (const [x, l, c] of [[72, 16, '#8a5ce0'], [80, 10, '#5ab8e0'], [236, 18, '#5ab8e0'], [246, 11, '#8a5ce0'], [150, 9, '#b070f0']]) { g.save(); try { g.translate(0, 30); g.scale(1, -1); P.crystal(g, x, 14, l + 10, 5, c); } finally { g.restore(); } }   // 倒掛的晶柱
      P.ground(g, 140, '#201434', '#32204c', R, 130);
      for (const [px, py, rx, ry, c] of [[92, 160, 36, 6, '#7c58d8'], [226, 164, 42, 7, '#4cc8e0']]) for (let dy = -ry; dy <= ry; dy++) {   // 映著晶光的水窪
        const hw = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry)));
        for (let i = -hw; i < hw; i++) { const v = P.vnoise((px + i) * 0.12, dy * 0.9, 3); g.fillStyle = dy === -ry || i === -hw ? '#6a58a0' : v > 0.7 ? c : v > 0.5 ? '#304080' : '#1a2450'; g.fillRect(px + i, py + dy, 1, 1); }
      }
      const L = [];
      for (const [c, x, h] of [['#9c5af4', 28, 38], ['#42cce8', 64, 44], ['#c870f4', 112, 36], ['#52e4f4', 184, 46], ['#a464ff', 234, 40], ['#44d4e4', 288, 38]]) {
        const by = 142 + Math.round(R() * 5);
        P.crystalCluster(g, x, by, h, c); L.push({ x, y: by - Math.round(h * 0.55), c, r: 14 });
      }
      for (let i = 0; i < 9; i++) { const x = 12 + R() * 296, y = 168 + R() * 9, c = i % 2 ? '#a464ff' : '#4ce0f0'; P.crystal(g, x, y, 7 + R() * 6, 4, c, -2); P.crystal(g, x + 4, y, 4 + R() * 4, 3, c, 2); }
      return { L, fx: ['lights', 'sparkles'] };
    },

    // 後山礦坑・熔岩深淵：火光洞頂石筍、火山岩脈裂峰、翻湧熔岩河與熾裂黑曜岸
    q5(g, R) {
      P.ditherGrad(g, 0, 124, ['#120304', '#2c0806', '#58160a', '#923012']);
      // 洞頂火光照亮的玄武岩鐘乳石
      P.cavern(g, { pal: ['#0c0303', '#1c0806', '#320f0a', '#501a0f', '#7e2c14', '#d8601e'], seed: 21, top: 14, side: -30, stal: 26, floor: 140, cw: 14, ch: 12 });
      // 遠近兩層火山岩峰＋山壁發光岩漿細脈
      const sky0 = g.getImageData(0, 0, 320, 124).data;   // 畫山以前的天空，下面用來找山稜在哪裡
      P.peaks(g, R, 120, 50, '#2a0c08', { lit: '#742812', dark: '#140404', mist: '#e45e20', mistH: 16, mistA: 0.38, sharp: 1.65, count: 6 });
      // 山腰往下流的兩道熔岩（v173c，2026-12-21 作者：「看起來像細線，讓他看起來更逼真並且有在流動的感覺」）：
      //   山腰一個裂口湧出來，越往下越寬；兩岸是燒黑的石頭，由外到內暗紅、橘、金三層，中間夾幾塊冷掉的黑殼；流進熔岩河的地方濺開一片亮光。
      //   路線記在 Explore.q5fall，祕境畫面上流動的亮紋照同一條路線畫（art-08 的 Explore.deco.q5）
      //   起點貼著山：每一道從山稜往下 5 格的地方湧出來（作者 12-21：「這個河位置太高」，原本固定從 y 84 開始，會高過山頭）
      const F = Explore.q5fall = {
        xs: [58, 212], y0: {}, y1: 121,
        x(lx, y) { return lx + Math.round(Math.sin(y * 0.21 + lx) * 2.4 + Math.sin(y * 0.07 + lx * 0.5) * 2); },
        w(lx, y) { const d = y - F.y0[lx]; return d < 4 ? 2 : d < 9 ? 3 : d < 15 ? 4 : d < 22 ? 5 : 6; },
      };
      {
        const now = g.getImageData(0, 0, 320, 124).data;
        const ridge = (x) => { for (let y = 0; y < 124; y++) { const i = (y * 320 + x) * 4; if (now[i] !== sky0[i] || now[i + 1] !== sky0[i + 1] || now[i + 2] !== sky0[i + 2]) return y; } return 100; };
        for (const lx of F.xs) { let r = 0; for (let dx = -3; dx <= 6; dx++) r = Math.max(r, ridge(lx + dx)); F.y0[lx] = Math.max(70, Math.min(110, r + 5)); }
      }
      for (const lx of F.xs) {
        const y0 = F.y0[lx], ym = (y0 + F.y1) >> 1;
        P.ditherGlow(g, F.x(lx, ym) + 2, ym, 13, '#ff6a20', 0.3);
        for (let y = y0; y < F.y1; y++) {
          const x = F.x(lx, y), w = F.w(lx, y);
          g.fillStyle = '#240603'; g.fillRect(x - 1, y, w + 2, 1);
          if ((y + lx) % 5 === 0) { g.fillStyle = '#3a0e06'; g.fillRect(x - 2, y, 1, 1); g.fillRect(x + w + 1, y + 1, 1, 1); }
          g.fillStyle = '#c8340a'; g.fillRect(x, y, w, 1);
          if (w >= 3) { g.fillStyle = '#ff7e20'; g.fillRect(x + 1, y, w - 2, 1); }
          g.fillStyle = '#ffd24c'; g.fillRect(x + (w >> 1) - (w > 4 ? 1 : 0), y, w > 4 ? 2 : 1, 1);
          if (w >= 4 && (y * 7 + lx) % 11 < 2) { g.fillStyle = '#4a1206'; g.fillRect(x + ((y + lx) % 2 ? 1 : w - 2), y, 1, 1); }   // 冷掉的黑殼
        }
        // 山腰的裂口
        const vx = F.x(lx, y0);
        g.fillStyle = '#160403'; g.fillRect(vx - 2, y0 - 2, 6, 2); g.fillRect(vx - 3, y0, 1, 2); g.fillRect(vx + 4, y0, 1, 2);
        g.fillStyle = '#fff0a0'; g.fillRect(vx, y0 - 1, 2, 1);
        P.ditherGlow(g, vx + 1, y0, 6, '#ffb040', 0.45);
      }
      // 翻湧熔岩長河（加入暗色冷卻玄武岩浮殼與亮金岩漿縫）
      BGX.lava(g, R, 120, 140);
      // 兩道熔岩流進河裡濺開的地方
      for (const lx of F.xs) {
        const x = F.x(lx, F.y1 - 1);
        P.ditherGlow(g, x + 3, 122, 12, '#ffc050', 0.5);
        g.fillStyle = '#ff8a24'; g.fillRect(x - 4, 121, 14, 2); g.fillRect(x - 7, 123, 20, 1);
        g.fillStyle = '#ffe070'; g.fillRect(x - 1, 121, 8, 2); g.fillRect(x - 3, 123, 12, 1);
        g.fillStyle = '#fff6c0'; g.fillRect(x + 1, 121, 4, 1);
      }
      for (const [ix, iy, iw] of [[42, 126, 20], [116, 132, 26], [204, 125, 22], [274, 131, 24]]) {
        g.fillStyle = '#280e0a'; g.fillRect(ix, iy, iw, 3);
        g.fillStyle = '#5a1e12'; g.fillRect(ix + 1, iy, iw - 2, 1);
      }
      P.ditherGlow(g, 80, 128, 32, '#ff8a34', 0.36);
      P.ditherGlow(g, 160, 128, 36, '#ffa844', 0.42);
      P.ditherGlow(g, 240, 128, 32, '#ff8a34', 0.36);
      // 前景黑曜岩岸＋分叉熾熱地裂
      P.ground(g, 140, '#24100c', '#381a12', R, 150);
      for (const [fx, fy, len] of [[32, 148, 22], [108, 158, 26], [176, 146, 20], [238, 162, 24], [64, 168, 18]]) {
        g.fillStyle = '#120604'; g.fillRect(fx - 1, fy - 1, len + 2, 3);
        g.fillStyle = '#e84c14'; g.fillRect(fx, fy, len, 1);
        g.fillStyle = '#ffd050'; g.fillRect(fx + 3, fy, Math.max(4, len - 8), 1);
      }
      P.rock(g, 148, 154, 34, 14, '#5a2a1c');
      P.rock(g, 298, 164, 38, 16, '#5a2a1c');
      P.rock(g, 16, 156, 26, 12, '#5a2a1c');
      return { L: [{ x: 80, y: 128, c: '#ff8030', r: 18 }, { x: 160, y: 128, c: '#ffa040', r: 22 }, { x: 240, y: 128, c: '#ff8030', r: 18 }], fx: ['lights', 'embers'] };
    },

    // 後山礦坑(深層)・地心熔爐（原 OLD -> 全新獨立深淵地火場景，同時用於 q7）
    q6(g, R) {
      P.ditherGrad(g, 0, 134, ['#160204', '#380806', '#6e1808', '#b43810', '#e8681c']);
      P.ditherGlow(g, 160, 112, 78, '#ff9830', 0.5); P.ditherGlow(g, 160, 118, 40, '#ffe678', 0.5);
      // 洞底深處立著一座比樓還高的古丹爐，爐眼還亮著
      P.ding(g, 160, 129, 62, 76, '#4a1c14', { lid: true, glow: '#ffb040' });
      P.mistBand(g, 98, 130, '#f08030', 0.42, true);
      const pal = ['#0c0303', '#1c0706', '#34100c', '#521a10', '#8a2e14', '#e06a22'];   // 柱狀玄武岩：岩柱直直的，縫裡透著火
      P.cavern(g, { pal, seed: 23, top: 14, side: 0, stal: 30, floor: 130, cw: 9, ch: 34, skew: 0.04, rim: 0.3 });
      for (const [px, w, s] of [[12, 34, 1], [72, 22, 2], [250, 22, 3], [308, 36, 4]]) {
        const hw = (y) => w * (0.42 + 0.24 * Math.pow(Math.abs(y - 78) / 78, 1.7)) + (P.vnoise(y * 0.16, s, 7) - 0.5) * 6;
        P.crag(g, { x0: px - w, x1: px + w, y1: 142, pal, seed: 30 + s, cw: 7, ch: 30, skew: 0.03, lightX: px < 160 ? 1 : -1, rim: 0.5, inside: (x, y) => Math.abs(x - px) < hw(y) });
        for (let c = 0; c < 3; c++) { let fx = px - 3 + Math.floor(R() * 6), fy = 18 + c * 38 + Math.floor(R() * 12); for (let k = 0; k < 9; k++) { g.fillStyle = '#a02c0c'; g.fillRect(fx - 1, fy, 3, 2); g.fillStyle = k % 3 === 1 ? '#ffe088' : '#ff8a28'; g.fillRect(fx, fy, 1, 2); fx += R() < 0.5 ? -1 : 1; fy += 2; } }
      }
      const lava = ['#8a1c08', '#d43a0c', '#ff7a1c', '#ffb838', '#ffec98'];
      for (const lx of [113, 202]) { P.falls(g, lx, 10, 0, 134, lava, lx); P.ditherGlow(g, lx + 5, 132, 22, '#ffc048', 0.46); }
      BGX.lava(g, R, 128, 152);
      P.ground(g, 150, '#200a08', '#34120c', R, 120);
      for (let x = 0; x < 320; x++) { const y = 150 + Math.round((P.vnoise(x * 0.12, 1, 4) - 0.5) * 3); g.fillStyle = '#ff9030'; g.fillRect(x, y - 1, 1, 1); g.fillStyle = '#8a260c'; g.fillRect(x, y, 1, 2); }
      for (let i = 0; i < 9; i++) { let x = R() * 320, y = 158 + R() * 18; for (let k = 0; k < 12; k++) { g.fillStyle = k % 4 ? '#b83c10' : '#ff9a38'; g.fillRect(Math.round(x), Math.round(y), 2, 1); x += 2; y += (R() - 0.5) * 2.4; } }   // 地面火裂紋
      for (const [cx, h] of [[34, 26], [92, 17], [228, 19], [288, 27]]) P.crystalCluster(g, cx, 158, h, '#ff6a28');
      return { L: [{ x: 160, y: 124, c: '#ff9038', r: 32 }, { x: 116, y: 132, c: '#ffb848', r: 16 }, { x: 206, y: 132, c: '#ffb848', r: 16 }], fx: ['embers', 'sparkles'] };
    },

    // 荒山古墓・陰森幽林：幽暗遮月枯林、交錯壓頂枯枝垂藤、樹洞與暗影深處的窺視妖瞳、盤根青霧與紫光毒菇
    g2(g, R) {
      // 1. 壓暗冷青墨黑夜空，只讓微弱月色從枯枝隙縫滲出
      P.ditherGrad(g, 0, 144, ['#04080c', '#091214', '#101d1c', '#182a26']);
      P.moon(g, 164, 26, 10, '#c8dcd0', '#5c9480', '#0c1816');
      P.cloud(g, 106, 30, 74, 10, '#223834', '#142220', '#0a1212');
      // 遠林暗影山脊與冷青迷霧
      P.peaks(g, R, 126, 26, '#0a1412', { lit: '#142420', dark: '#050a08', mist: '#3a6256', mistH: 18, mistA: 0.34, count: 5 });
      // 2. 遠層密林枯樹剪影
      for (const [tx, h] of [[18, 96], [62, 82], [108, 94], [148, 86], [192, 92], [234, 84], [282, 96], [308, 88]]) {
        BGX.deadTree(g, R, tx, 136, h, '#0b1412');
      }
      // 從樹隙斜灑下來的兩道微弱冷月光柱
      g.save();
      try {
        g.fillStyle = '#a8d8c4';
        for (const sx of [128, 178]) {
          for (let y = 18; y < 144; y++) {
            const cx = sx + (y - 18) * 0.16, row = BAYER4[y & 3];
            g.globalAlpha = 0.08 * (1 - y / 160);
            for (let dx = -10; dx <= 10; dx++) {
              const d = (1 - Math.abs(dx) / 11) * 7, px = Math.round(cx + dx);
              if (px >= 0 && px < 320 && d > row[px & 3]) g.fillRect(px, y, 1, 1);
            }
          }
        }
      } finally { g.restore(); }
      P.mistBand(g, 92, 138, '#467064', 0.34, 'bell');
      // 3. 中景扭曲黑影老樹與濃密枯灌木叢（妖瞳藏在這裡面，不再浮空！）
      for (const [bx, bw, bh] of [[78, 34, 24], [142, 28, 18], [218, 36, 22], [262, 26, 18]]) {
        for (let dy = 0; dy < bh; dy++) {
          const ww = Math.round(bw * Math.sqrt(1 - (dy / bh) ** 2) + Math.sin(dy * 0.7 + bx) * 3);
          g.fillStyle = '#050a08'; g.fillRect(bx - (ww >> 1), 142 - dy, ww, 1);
          if (dy > bh - 5) { g.fillStyle = '#12221c'; g.fillRect(bx - (ww >> 1) + 2, 142 - dy, Math.max(2, ww - 4), 1); }
        }
      }
      // 中景歪斜老樹（中間偏左、偏右各一棵，把月光切碎）
      for (const [tx, w, h, lean] of [[108, 9, 124, 0.14], [212, 9, 120, -0.12]]) {
        for (let k = 0; k < h; k++) {
          const t = k / h, tw = Math.max(3, Math.round(w - t * 4 + (k < 14 ? (14 - k) * 0.4 : 0)));
          const cx = Math.round(tx + Math.sin(t * 3.5 + tx) * 3 + k * lean);
          g.fillStyle = '#070e0c'; g.fillRect(cx - (tw >> 1), 142 - k, tw, 1);
          g.fillStyle = '#162822'; g.fillRect(cx - (tw >> 1), 142 - k, 1, 1);
        }
        BGX.branch(g, R, Math.round(tx + 70 * lean), 72, Math.PI * (lean > 0 ? 0.25 : 0.75), 34, 2, '#070e0c', 3);
        BGX.branch(g, R, Math.round(tx + 96 * lean), 46, Math.PI * (lean > 0 ? 0.15 : 0.85), 38, 2, '#070e0c', 3);
      }
      // 4. 前景兩側粗壯盤根老樹（帶幽暗樹洞、斜伸交錯枯枝與垂掛長枯藤）
      for (const [tx, w, h, holeY] of [[38, 13, 134, 96], [282, 13, 130, 88]]) {
        for (let k = 0; k < h; k++) {
          const t = k / h, tw = Math.max(5, Math.round(w - t * 4 + (k < 20 ? (20 - k) * 0.55 : 0)));
          const cx = Math.round(tx + Math.sin(t * 3 + tx) * 2.5);
          g.fillStyle = '#060a08'; g.fillRect(cx - (tw >> 1), 146 - k, tw, 1);
          g.fillStyle = '#182c24'; g.fillRect(cx - (tw >> 1), 146 - k, 2, 1);
          // 外露盤根
          if (k < 10) { g.fillStyle = '#0a120e'; g.fillRect(cx - (tw >> 1) - (10 - k), 146 - k, tw + (10 - k) * 2, 1); }
        }
        // 圓弧樹洞黑影
        BGX.disc(g, tx, holeY, 5, '#020404');
        g.fillStyle = '#020404'; g.fillRect(tx - 4, holeY - 3, 8, 7);
        g.fillStyle = '#14241e'; g.fillRect(tx - 5, holeY - 2, 1, 5); g.fillRect(tx + 4, holeY - 2, 1, 5);
        BGX.branch(g, R, tx, 56, Math.PI * (tx < 160 ? 0.22 : 0.78), 54, 3, '#060a08', 3);
        BGX.branch(g, R, tx, 38, Math.PI * (tx < 160 ? 0.12 : 0.88), 64, 3, '#060a08', 3);
      }
      // 上方壓頂的漆黑枯枝樹冠與垂掛長枯藤（遮蔽月光，營造幽閉感）
      P.frameBoughs(g, '#040808', '#12201c');
      for (let vx = 18; vx < 306; vx += 26) {
        const vl = 18 + Math.floor(R() * 28);
        for (let vy = 0; vy < vl; vy++) {
          g.fillStyle = vy % 5 === 0 ? '#162820' : '#060c0a';
          g.fillRect(vx + Math.round(Math.sin(vy * 0.22 + vx) * 1.5), vy, 1, 1);
        }
      }
      // 5. 藏在樹洞與灌木黑影裡的窺視妖瞳（帶微弱幽光與斜眼形，不再浮空！）
      const eyesPos = [
        [35, 96, '#e8483c', '#ff9878'],   // 左老樹樹洞裡
        [279, 88, '#e8d048', '#fff8a0'],  // 右老樹樹洞裡
        [75, 130, '#d83a32', '#ff8868'],  // 左中灌木暗處
        [215, 132, '#88e858', '#d4ff9c'], // 右中灌木暗處
      ];
      for (const [ex, ey, ec, hi] of eyesPos) {
        P.ditherGlow(g, ex + 3, ey, 7, ec, 0.24);
        g.fillStyle = ec; g.fillRect(ex, ey, 2, 1); g.fillRect(ex + 4, ey, 2, 1);
        g.fillStyle = hi; g.fillRect(ex + 1, ey, 1, 1); g.fillRect(ex + 4, ey, 1, 1);
      }
      // 6. 苔蘚林地、青紫低霧、歪斜殘碑與發光紫菇
      P.ground(g, 140, '#0d1610', '#16241b', R, 150);
      P.mistBand(g, 134, 156, '#564a84', 0.26, 'bell');
      P.mistBand(g, 150, 178, '#385852', 0.2, 'bell');
      for (const [mx, my] of [[24, 156], [74, 164], [118, 152], [192, 164], [242, 156], [292, 166]]) {
        P.ditherGlow(g, mx, my - 4, 10, '#9a5ce0', 0.34);
        g.fillStyle = '#c8c4d8'; g.fillRect(mx, my - 4, 1, 4);
        g.fillStyle = '#8444c8'; g.fillRect(mx - 3, my - 6, 7, 2);
        g.fillStyle = '#bc84f8'; g.fillRect(mx - 2, my - 7, 5, 1);
      }
      BGX.tomb(g, 106, 146, '#4c5650');
      BGX.tomb(g, 224, 148, '#46504a');
      return { L: [{ x: 164, y: 26, c: '#8cc0a8', r: 16 }, { x: 38, y: 96, c: '#e8483c', r: 8 }, { x: 282, y: 88, c: '#e8d048', r: 8 }], fx: ['fogPurple', 'wisps'] };
    },

    // 荒山古墓・將軍陵墓（原 OLD -> 全新精繪）：宏偉條石墓道、雲雷紋石雕帶、兵馬石俑與長明火炬
    g5(g, R) {
      // 1. 巨石砌築墓道石壁
      P.masonryWall(g, R, 0, 134, '#3a3632', { bh: 12, bw: 28, specks: 90 });
      // 頂部石拱樑陰影
      P.ditherGrad(g, 0, 18, ['#0e0c0a', '#1c1816', '#2e2a26']);
      // 中段浮雕回紋／雲雷紋石雕裝飾帶
      g.fillStyle = '#201c18'; g.fillRect(0, 44, 320, 26);
      g.fillStyle = '#5a544c'; g.fillRect(0, 44, 320, 2); g.fillRect(0, 68, 320, 2);
      for (let x = 6; x < 320; x += 24) {
        g.fillStyle = '#48423a'; g.fillRect(x, 48, 18, 18);
        g.fillStyle = '#625c52'; g.fillRect(x, 48, 18, 1); g.fillRect(x, 48, 1, 18);
        g.fillStyle = '#282420'; g.fillRect(x + 4, 52, 10, 10);
        g.fillStyle = '#524c44'; g.fillRect(x + 7, 55, 4, 4);
      }
      // 2. 透視青石板墓道地面
      P.ditherGrad(g, 134, 180, ['#2e2a24', '#24201c', '#1a1614']);
      for (const fy of [136, 144, 154, 166]) {
        g.fillStyle = '#141210'; g.fillRect(0, fy, 320, 1);
        g.fillStyle = '#423c36'; g.fillRect(0, fy + 1, 320, 1);
      }
      for (let i = -4; i <= 4; i++) BGX.line(g, 160 + i * 24, 134, 160 + i * 52, 180, '#161412');
      // 3. 四尊精雕石甲兵馬俑／翁仲守衛
      const drawWarrior = (wx, wy, col, big) => {
        const hi = P.shade(col, 0.24), lo = P.shade(col, -0.32), deep = P.shade(col, -0.52);
        const sc = big ? 1 : 0.85;
        const h = Math.round(36 * sc);
        g.fillStyle = deep; g.fillRect(wx - 9, wy - 3, 18, 3);
        g.fillStyle = lo; g.fillRect(wx - 7, wy - 5, 14, 2);
        // 鎧甲身軀與札甲紋
        g.fillStyle = col; g.fillRect(wx - 6, wy - h + 8, 12, h - 13);
        g.fillStyle = hi; g.fillRect(wx - 6, wy - h + 8, 4, h - 13);
        g.fillStyle = lo; g.fillRect(wx + 3, wy - h + 8, 3, h - 13);
        for (let ay = wy - h + 13; ay < wy - 7; ay += 4) { g.fillStyle = deep; g.fillRect(wx - 5, ay, 10, 1); }
        // 頭盔與長劍／長矛
        g.fillStyle = col; g.fillRect(wx - 4, wy - h, 8, 8);
        g.fillStyle = hi; g.fillRect(wx - 4, wy - h, 3, 7);
        g.fillStyle = deep; g.fillRect(wx - 5, wy - h - 2, 10, 2);
        g.fillStyle = deep; g.fillRect(wx - 2, wy - h + 3, 2, 1); g.fillRect(wx + 1, wy - h + 3, 2, 1);
        // 持戈
        g.fillStyle = '#4c3e32'; g.fillRect(wx + 8, wy - h - 8, 1, h + 4);
        g.fillStyle = '#9aa0a4'; g.fillRect(wx + 8, wy - h - 11, 2, 5);
      };
      drawWarrior(96, 138, '#6c6a62', false);
      drawWarrior(224, 138, '#6c6a62', false);
      drawWarrior(34, 152, '#7e7c74', true);
      drawWarrior(286, 152, '#7e7c74', true);
      // 4. 三座青銅壁燭火炬與暖光暈
      const L = [];
      for (const tx of [64, 160, 256]) {
        P.ditherGlow(g, tx, 82, 28, '#ffa440', 0.42);
        g.fillStyle = '#282018'; g.fillRect(tx - 3, 86, 7, 3); g.fillRect(tx - 1, 89, 3, 10);
        g.fillStyle = '#8e7444'; g.fillRect(tx - 3, 86, 7, 1);
        g.fillStyle = '#e86820'; g.fillRect(tx - 2, 82, 5, 4);
        g.fillStyle = '#ffe078'; g.fillRect(tx - 1, 80, 3, 4);
        L.push({ x: tx, y: 81, c: '#ffa440', r: 16, flame: true });
      }
      return { L, fx: ['lights'] };
    },

    // 荒山古墓・將軍墳堂（原 OLD -> 全新精繪）：朱漆金紋殿柱、階梯玉棺祭台、青銅鬼火鼎與隨葬珍寶
    g6(g, R) {
      // 1. 莊嚴幽深朱紅墓室主殿
      P.ditherGrad(g, 0, 140, ['#0c0406', '#1c0a0c', '#2e1214', '#381618']);
      // 暗處浮雕斗拱橫樑
      g.fillStyle = '#240c0c'; g.fillRect(0, 0, 320, 14);
      g.fillStyle = '#b48a3e'; g.fillRect(0, 12, 320, 2);
      for (let x = 8; x < 320; x += 20) { g.fillStyle = '#5c2018'; g.fillRect(x, 4, 12, 8); }
      P.bricks(g, 0, 14, 320, 140, '#4a2220', { bw: 24, bh: 12, seed: 6, tone: (x, y) => -Math.abs(x - 160) * 0.0009 - (y - 60) * 0.0008 }); P.dougong(g, 0, 320, 14, '#2c4440');
      // 正面墓壁的壁畫：將軍騎馬出征，顏料已經剝落
      g.fillStyle = '#1c0c0a'; g.fillRect(108, 28, 104, 62); g.fillStyle = '#b8903c'; g.fillRect(108, 28, 104, 1); g.fillRect(108, 89, 104, 1); g.fillRect(108, 28, 1, 62); g.fillRect(211, 28, 1, 62);
      for (let y = 31; y < 87; y++) for (let x = 111; x < 209; x++) { const v = P.vnoise(x * 0.09, y * 0.09, 3) + P.hash(x, y, 2) * 0.12; g.fillStyle = v > 0.82 ? '#3a201a' : v > 0.5 ? '#8a6a48' : '#74563a'; g.fillRect(x, y, 1, 1); }
      { const m = (x, y, w, h, c) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) if (P.vnoise((x + a) * 0.2, (y + b) * 0.2, 8) < 0.74) { g.fillStyle = c; g.fillRect(x + a, y + b, 1, 1); } };
        for (const [x, s] of [[122, 0], [190, 0], [156, 1]]) { const k = s ? 1.3 : 1, y = s ? 78 : 80, q = (a, b, w, h, c) => m(Math.round(x + a * k), Math.round(y + b * k), Math.ceil(w * k), Math.ceil(h * k), c); q(-9, -15, 17, 6, s ? '#e0d0b0' : '#4a2a20'); q(-9, -10, 2, 10, '#3a201a'); q(-5, -10, 2, 9, '#3a201a'); q(3, -10, 2, 9, '#3a201a'); q(6, -10, 3, 7, '#3a201a'); q(7, -21, 4, 8, s ? '#e0d0b0' : '#4a2a20'); q(10, -21, 4, 3, s ? '#e0d0b0' : '#4a2a20'); q(-3, -25, 6, 11, '#a83428'); q(-2, -30, 4, 5, '#d8b080'); q(-3, -32, 6, 3, '#3a5a54'); q(4, -36, 1, 24, '#3a201a'); if (s) { q(5, -36, 9, 7, '#a83428'); q(-8, -22, 6, 8, '#a83428'); } } }
      // 2. 四根盤龍朱漆殿柱
      for (const px of [24, 84, 236, 296]) P.column(g, px - 8, 18, 142, 16, '#8e2a22', { dragon: '#d8a040', stone: '#7a6e62' });
      // 3. 兩面破損古軍戰旗（帶流蘇與金繡紋）
      for (const bx of [54, 266]) {
        g.fillStyle = '#3c2414'; g.fillRect(bx - 10, 14, 20, 2);
        g.fillStyle = '#6c1814'; g.fillRect(bx - 8, 16, 16, 56);
        g.fillStyle = '#92241c'; g.fillRect(bx - 7, 16, 10, 54);
        g.fillStyle = '#dcb24c'; g.fillRect(bx - 3, 24, 6, 36);
        g.fillStyle = '#7a1c16'; g.fillRect(bx - 1, 28, 2, 28);
        for (let fx = bx - 8; fx < bx + 8; fx += 4) { g.fillStyle = '#48100c'; g.fillRect(fx, 72, 2, 5); }
      }
      // 4. 墓室石地
      P.ditherGrad(g, 140, 180, ['#201814', '#181210', '#100c0a']);
      for (const fy of [144, 156, 168]) { g.fillStyle = '#0c0806'; g.fillRect(0, fy, 320, 1); g.fillStyle = '#2e221c'; g.fillRect(0, fy + 1, 320, 1); }
      P.automaton(g, 54, 142, '#6e7264', { core: '#50f090', halberd: true }); P.automaton(g, 266, 142, '#6e7264', { core: '#50f090', halberd: true });   // 守陵的石將
      // 5. 三級石祭臺＋青玉將軍石棺（銅角箍、獸面、黃符）
      P.bricks(g, 90, 134, 230, 142, '#5a4c40', { bw: 14, bh: 8, seed: 2 }); g.fillStyle = '#9a8670'; g.fillRect(88, 133, 144, 1); P.bricks(g, 104, 126, 216, 133, '#6a5a4c', { bw: 14, bh: 7, seed: 3 }); g.fillStyle = '#b09a82'; g.fillRect(102, 125, 116, 1);
      const jade = ['#142a24', '#22443a', '#356456', '#4c8672', '#74b096', '#b8e4cc'];
      for (let y = 97; y < 125; y++) for (let x = 114; x < 206; x++) { const lid = y < 105, hw = lid ? 46 - (y < 99 ? 3 : 0) : 42 - (y - 105) * 0.1; if (Math.abs(x - 159.5) > hw) continue; let k = lid ? 3.4 - (y - 97) * 0.22 : 2.7 - (y - 105) * 0.05; k += (P.vnoise(x * 0.1, y * 0.24, 5) - 0.5) * 2.2; if (y === 97) k = 5; if (y === 104 || y === 105) k = 0.4; if (y > 108 && y < 121 && (y === 109 || y === 120)) k = 1; g.fillStyle = jade[Math.max(0, Math.min(5, Math.floor(k + P.hash(x, y, 2) * 0.5)))]; g.fillRect(x, y, 1, 1); }
      for (const cx of [119, 139, 177, 197]) { g.fillStyle = '#6a4c1e'; g.fillRect(cx, 97, 5, 28); g.fillStyle = '#c89c48'; g.fillRect(cx, 97, 4, 28); g.fillStyle = '#f4d488'; g.fillRect(cx, 97, 1, 28); g.fillStyle = '#6a4c1e'; for (let y = 100; y < 124; y += 6) g.fillRect(cx + 1, y, 2, 2); }
      g.fillStyle = '#b88e42'; g.fillRect(151, 107, 18, 2); g.fillRect(150, 105, 3, 3); g.fillRect(167, 105, 3, 3); g.fillStyle = '#f0cc5c'; g.fillRect(155, 101, 10, 21); g.fillStyle = '#fff0a8'; g.fillRect(155, 101, 1, 21); g.fillStyle = '#c83424'; for (const [a, b, w, h] of [[157, 103, 6, 1], [159, 103, 2, 6], [157, 106, 6, 1], [157, 109, 2, 5], [161, 109, 2, 5], [158, 112, 4, 1], [159, 115, 2, 5]]) g.fillRect(a, b, w, h);
      for (const x of [146, 160, 174]) { g.fillStyle = '#e8dcc0'; g.fillRect(x - 1, 121, 2, 4); g.fillStyle = '#80ffb0'; g.fillRect(x - 1, 119, 1, 2); }
      // 6. 三足銅鼎裡燒著綠色鬼火
      for (const bx of [98, 222]) P.brazier(g, bx, 152, ['#0c6a3c', '#24c068', '#6cff9c', '#e4ffe8']);
      // 7. 陪葬鎏金寶箱
      BGX.chest(g, 16, 172, '#8a5824'); BGX.chest(g, 36, 176, '#74481e');
      BGX.chest(g, 286, 176, '#8a5824'); BGX.chest(g, 306, 170, '#9c682a');
      return { L: [{ x: 98, y: 132, c: '#40ff88', r: 18, flame: true, fc: '#60ff98' }, { x: 222, y: 132, c: '#40ff88', r: 18, flame: true, fc: '#60ff98' }], fx: ['lights', 'wispsGreen'] };
    },

    // 荒山古墓(深層)・黃泉渡口（原 OLD -> 全新獨立冥河渡口場景，同時用於 g8）
    g7(g, R) {
      // 1. 幽冥寒碧霧空
      P.ditherGrad(g, 0, 116, ['#040c10', '#0a1c22', '#122e36', '#1e424a']);
      P.stars(g, R, 30, 56, '#a4d8d8');
      P.moon(g, 66, 30, 11, '#c8f0e4', '#68d4b8', '#122c30');
      P.peaks(g, R, 114, 28, '#0c2026', { lit: '#1c3e46', dark: '#061216', mist: '#589c94', mistH: 16, mistA: 0.42, count: 5 });
      // 2. 霧中彼岸剪影：鬼門牌坊與彼岸枯柳
      P.archway(g, 248, 114, 48, 36, '#1e3438', '#101e22', '黃泉', { bg: '#081418', gold: ['#4e8a84', '#2e5a58', '#1c3c3e'], ink: ['#a4f0dc', '#58b8a4'] });
      P.ditherGlow(g, 248, 96, 22, '#48e8c8', 0.3);
      P.willow(g, R, 28, 120);
      // 3. 黃泉冥河水面（含冷月與幽藍魂燈倒影）
      P.water(g, R, 116, 170, '#0c2e38', '#05141c', 66, '#a0e0d4');
      P.mistBand(g, 108, 132, '#5ca89c', 0.36, 'bell');
      // 4. 左側朽木渡口棧橋
      for (let x = 0; x < 92; x += 14) { g.fillStyle = '#241a14'; g.fillRect(x + 4, 146, 3, 22); }
      g.fillStyle = '#3c2c20'; g.fillRect(0, 144, 96, 5);
      g.fillStyle = '#5c4432'; g.fillRect(0, 144, 96, 2);
      for (let x = 6; x < 92; x += 10) { g.fillStyle = '#221810'; g.fillRect(x, 144, 1, 5); }
      // 5. 冥河渡船（彎翹烏篷小舟＋船頭翠綠魂燈）
      const bx = 176, by = 148;
      // 船身倒影
      g.fillStyle = '#06161c'; g.fillRect(bx - 36, by + 4, 72, 4);
      // 弧形船體
      for (let k = 0; k < 10; k++) {
        const w = 78 - k * 4;
        g.fillStyle = k < 2 ? '#543e2c' : '#2e2018';
        g.fillRect(bx - (w >> 1), by - 5 + k, w, 1);
      }
      // 船首船尾微翹
      g.fillStyle = '#483424'; g.fillRect(bx - 42, by - 9, 6, 5); g.fillRect(bx + 36, by - 9, 6, 5);
      // 竹篷船艙
      for (let k = 0; k < 13; k++) {   // 竹篾編的半圓篷：一道一道的篾圈，上緣迎著月光
        const hw = Math.round(19 * Math.sqrt(1 - Math.pow(k / 13, 2))), yy = by - 6 - k;
        for (let x = -hw; x < hw; x++) {
          const rim = k > 10 || x < -hw + 2, rib = (x + 40) % 6 === 0, weave = (x + k * 2) % 4 < 2;
          g.fillStyle = rim ? '#7c8c78' : rib ? '#52604e' : weave ? '#34413a' : '#28342f';
          g.fillRect(bx - 1 + x, yy, 1, 1);
        }
      }
      for (let k = 0; k < 8; k++) { const hw = Math.round(6 * Math.sqrt(1 - Math.pow(k / 8, 2))); g.fillStyle = '#0c1412'; g.fillRect(bx + 9 - hw, by - 6 - k, hw * 2, 1); }
      g.fillStyle = '#5a4430'; g.fillRect(bx - 21, by - 6, 40, 1);
      // 船頭燈竿與幽翠引魂燈
      g.fillStyle = '#3a2a1c'; g.fillRect(bx + 38, by - 26, 2, 18); g.fillRect(bx + 38, by - 26, 8, 1);
      P.ditherGlow(g, bx + 45, by - 18, 26, '#48ffc4', 0.48);
      P.lantern(g, bx + 45, by - 18, '#38e8b4', true);
      // 燈影映水
      g.fillStyle = '#48e8b8'; g.fillRect(bx + 42, by + 6, 7, 1); g.fillRect(bx + 43, by + 10, 5, 1); g.fillRect(bx + 44, by + 14, 3, 1);
      // 6. 漂浮空中的引魂天燈／水燈
      const L = [{ x: bx + 45, y: by - 18, c: '#60ffd0', r: 18 }];
      for (const [lx, ly, col] of [[42, 66, '#48b8ff'], [114, 52, '#50ffd0'], [158, 78, '#48b8ff'], [216, 60, '#50ffd0'], [284, 72, '#48b8ff'], [134, 134, '#60ffd0'], [258, 138, '#58c0ff']]) {
        P.ditherGlow(g, lx, ly, 10, col, 0.34);
        P.lantern(g, lx, ly, col, true);
        if (ly < 80) L.push({ x: lx, y: ly, c: col, r: 9 });
      }
      P.bank(g, 156, ['#081214', '#0e1e20', '#162c2c', '#20403c', '#3c6a5c'], { seed: 4, tuft: '#2c5a4c' });   // 渡口的泥岸
      return { L, fx: ['wispsBlue', 'fog'] };
    },

    // 狐仙古林(深層)・千狐雪境（原 OLD -> 全新獨立月夜霜雪青丘，同時用於 f7）
    f6(g, R) {
      P.ditherGrad(g, 0, 128, ['#081028', '#142248', '#243c6c', '#3c5c8e']);
      P.milkyWay(g, R, 10, 88, 310, 14, 24, '#68b4e8', '#e8f8ff');
      P.stars(g, R, 90, 96, '#d8eeff', '#ffffff');
      P.moon(g, 74, 30, 12, '#f4faff', '#a8dcff', '#1c3460');
      P.peaks(g, R, 126, 46, '#3c5a88', { lit: '#7c9cc8', dark: '#22365e', snow: '#e8f2fc', mist: '#a8cce8', mistH: 16, mistA: 0.46, count: 5 });
      for (let i = 0; i < 15; i++) { const x = 4 + i * 22 + R() * 10, h = 14 + R() * 12; P.pine(g, x, 128, h, '#34567c'); }   // 遠處一排雪松
      P.mistBand(g, 108, 130, '#c8e0f4', 0.42, 'bell');
      P.ditherGrad(g, 126, 180, ['#c8d8ec', '#b4c8e2', '#9cb4d6', '#8099c0']);
      for (let y = 127; y < 180; y++) for (let x = 0; x < 320; x++) { const v = P.vnoise(x * 0.035, y * 0.16, 7) + (BAYER4[y & 3][x & 3] / 16 - 0.5) * 0.12; if (v > 0.68) { g.fillStyle = '#e4eefa'; g.fillRect(x, y, 1, 1); } else if (v < 0.27) { g.fillStyle = '#7c96be'; g.fillRect(x, y, 1, 1); } }   // 起伏的積雪
      // 覆雪狐仙祠：三級石階、青瓦積雪的小殿，門裡一團狐火，兩旁蹲著白狐石像
      const stone = '#8296b6';
      for (const [w, y, h] of [[104, 138, 6], [88, 133, 5], [74, 129, 4]]) { P.bricks(g, 160 - w / 2, y, 160 + w / 2, y + h, stone, { bw: 13, bh: 6, seed: w }); g.fillStyle = '#f4faff'; for (let i = 0; i < w; i++) g.fillRect(160 - w / 2 + i, y, 1, 1 + (P.hash(i >> 1, w, 2) > 0.6 ? 1 : 0)); }
      g.fillStyle = '#22304c'; g.fillRect(134, 98, 52, 31); P.ditherGlow(g, 160, 116, 26, '#8cdcff', 0.7);
      for (const x of [131, 145, 171, 185]) P.column(g, x, 96, 130, 4, '#a84034', { stone, gold: '#d8c490' });
      P.dougong(g, 130, 190, 95, '#33607c');
      P.roof(g, 160, 96, 88, 20, { c: '#51759e', gold: '#d8e8f8', ridge: 40, lift: 7 });
      for (let dx = -43; dx <= 43; dx++) { const s = Math.abs(dx) / 44, t = Math.max(0, (Math.abs(dx) - 20) / 24), top = Math.round(94 - 18 * Math.pow(1 - t, 1.75) - 7 * Math.pow(s, 5)), n = 5 + Math.round(P.vnoise(dx * 0.3, 1, 4) * 7 - s * 4); g.fillStyle = '#f4faff'; g.fillRect(160 + dx, top - 1, 1, Math.max(2, n)); g.fillStyle = '#b8d0ea'; g.fillRect(160 + dx, top - 1 + Math.max(2, n), 1, 1); if (dx % 5 === 0) { g.fillStyle = '#d8f0ff'; g.fillRect(160 + dx, Math.round(97 - 7 * Math.pow(s, 5)), 1, 2 + (Math.abs(dx * 7) % 4)); } }   // 屋上的雪、簷下的冰稜
      P.fire(g, 160, 126, 13, 20, ['#2c64c8', '#54b0f4', '#a8e8ff', '#ffffff']);
      const fox = (x, y, d) => { const r = (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(d > 0 ? x + dx : x - dx - w + 1, y + dy, w, h); }; r(-6, -4, 13, 4, '#6c80a2'); r(-6, -4, 13, 1, '#f4faff'); r(-3, -12, 6, 8, '#90a8cc'); r(-4, -8, 3, 4, '#7a92b8'); r(-3, -12, 1, 8, '#5c749c'); r(2, -12, 1, 8, '#d4e2f4'); r(2, -7, 2, 3, '#f8fcff'); r(-1, -18, 8, 7, '#48608a'); r(0, -17, 6, 5, '#c4d6ec'); r(0, -20, 2, 3, '#a4bada'); r(4, -20, 1, 3, '#a4bada'); r(6, -14, 2, 1, '#f8fcff'); r(4, -16, 1, 1, '#c83428'); r(-8, -15, 5, 10, '#48608a'); r(-7, -14, 3, 8, '#a4bada'); r(-8, -18, 3, 6, '#dce8f8'); r(0, -12, 5, 1, '#c83428'); };
      fox(108, 146, 1); fox(212, 146, -1);
      // 右側覆霜古靈樹，枝上掛著暖紅的狐燈
      const tx = 276, ty = 146, bark = '#5c4e58', ice = ['#4a6c96', '#7298c4', '#a4c6e4', '#dcecfa', '#ffffff'];
      P.foliage(g, [[tx - 22, ty - 88, 24, 13], [tx + 12, ty - 96, 28, 14], [tx + 34, ty - 80, 20, 12]], ['#38547e', '#4a6c96', '#5e84b0', '#7298c4', '#94b8da'], 4);
      P.limb(g, [[tx - 7, ty + 1], [tx - 1, ty - 14], [tx + 5, ty - 34], [tx - 2, ty - 56], [tx + 4, ty - 88]], 13, 3, bark); P.limb(g, [[tx + 9, ty + 1], [tx + 3, ty - 10]], 7, 2, bark);
      P.limb(g, [[tx, ty - 46], [tx - 20, ty - 60], [tx - 40, ty - 74]], 6, 1, bark); P.limb(g, [[tx + 3, ty - 40], [tx + 22, ty - 56], [tx + 36, ty - 76]], 6, 1, bark);
      P.foliage(g, [[tx - 30, ty - 78, 21, 10], [tx + 4, ty - 86, 24, 11], [tx + 30, ty - 72, 17, 9], [tx - 10, ty - 70, 15, 7]], ice, 5);
      const L = [{ x: 160, y: 112, c: '#a8e4ff', r: 22 }];
      for (const [lx, ly] of [[tx - 38, ty - 58], [tx - 17, ty - 50], [tx + 12, ty - 52], [tx + 33, ty - 52]]) { g.fillStyle = '#c83428'; g.fillRect(lx, ly - 14, 1, 10); P.lantern(g, lx, ly + 2, '#f04e38', true); L.push({ x: lx, y: ly + 2, c: '#ffb868', r: 10 }); }
      P.rock(g, 30, 152, 34, 14, '#8296b4'); g.fillStyle = '#f4faff'; g.fillRect(18, 139, 20, 2); g.fillRect(24, 138, 10, 1); P.rock(g, 300, 160, 26, 11, '#8296b4');
      for (const [fx, fy] of [[42, 92], [86, 78], [118, 70], [208, 70], [228, 104]]) { P.ditherGlow(g, fx, fy, 9, '#98e0ff', 0.4); P.fire(g, fx, fy + 3, 5, 7, ['#3c8cf0', '#8cd4ff', '#ffffff']); }
      return { L, fx: ['sparkles', 'fog'] };
    },

    // 摘星台(深層)・天河斷岸（原 OLD -> 全新獨立宇宙斷崖與碎裂渾天星台，同時用於 x5）
    x4(g, R) {
      P.ditherGrad(g, 0, 180, ['#040310', '#0c0826', '#1a1246', '#2a1c64', '#160e38']);
      P.milkyWay(g, R, -10, 152, 330, 10, 38, '#5a68d4', '#f0e8ff');
      P.stars(g, R, 160, 174, '#dce4ff', '#ffe8a8');
      for (const [mx, my, len] of [[68, 14, 34], [148, 8, 42], [238, 18, 36], [286, 36, 26]]) { for (let k = 0; k < len; k++) { const t = k / len; g.fillStyle = t < 0.15 ? '#ffffff' : t < 0.45 ? '#ffe698' : '#7888d8'; g.fillRect(Math.round(mx - k * 0.72), Math.round(my + k * 0.92), t < 0.2 ? 2 : 1, 1); } g.fillStyle = '#ffffff'; g.fillRect(mx, my, 2, 2); }
      // 懸在天河上的渾天儀：雙線銅環、刻度、龍爪座
      P.ditherGlow(g, 160, 80, 50, '#a0c0ff', 0.36); P.ditherGlow(g, 160, 80, 26, '#fff2b0', 0.5);
      const ring = (rx, ry, rot, c, tick) => { P.pxRing(g, 160, 80, rx, ry, rot, P.shade(c, -0.45)); P.pxRing(g, 160, 79, rx, ry, rot, c); P.pxRing(g, 160, 79, rx - 2, Math.max(2, ry - 2), rot, P.shade(c, 0.3)); if (tick) for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; g.fillStyle = i % 7 ? '#8a6428' : '#fff4c0'; g.fillRect(Math.round(160 + Math.cos(a) * (rx - 1)) - (i % 7 ? 0 : 1), Math.round(79 + Math.sin(a) * (ry - 1)), i % 7 ? 1 : 2, i % 7 ? 1 : 2); } };
      ring(38, 38, 0, '#d8b25c', true); ring(36, 12, 0.24, '#e8c874'); ring(13, 36, -0.2, '#b48c40'); ring(26, 26, 0, '#8ca8e8');
      P.pxRing(g, 160, 79, 8, 8, 0, '#ffe8a0'); BGX.disc(g, 160, 79, 5, '#ffe9a0'); BGX.disc(g, 159, 78, 3, '#fffdf0');
      g.fillStyle = '#b48c40'; g.fillRect(158, 36, 5, 5); g.fillStyle = '#ffe8a0'; g.fillRect(159, 33, 2, 4);
      P.cloudSea(g, R, 158, 28, '#a4acde', '#5c609c', '#262450');
      // 白玉天河岸：整片玉磚石台，後側的欄杆斷了一段
      const pal = ['#120e2c', '#201a48', '#343066', '#4e4a88', '#7674b0', '#bcbce8'];
      for (const [a, b, y, d, s] of [[256, 292, 120, 24, 3], [286, 314, 98, 18, 4], [4, 32, 108, 20, 5], [238, 252, 112, 12, 6]]) P.isle(g, a, b, y, d, pal, { seed: s, th: 5, cw: 7, ch: 9 });
      P.terrace(g, 138, '#8c8abc', { hz: 88, y1: 172, rowH: 16, tileW: 56, seed: 7 });
      for (const [x, y, w] of [[218, 141, 12], [231, 144, 8], [226, 139, 6], [242, 142, 7]]) P.rock(g, x, y, w, 6, '#8c8abc');   // 缺了一段欄杆，碎石留在旁邊
      P.railing(g, 0, 138, 206, 138, '#d8d6ec', { gap: 22, h: 10 }); P.railing(g, 256, 138, 319, 138, '#d8d6ec', { gap: 21, h: 10 });
      P.pine(g, 274, 117, 20, '#345a72'); P.stoneLantern(g, 48, 139, '#d4d2e4'); P.stoneLantern(g, 204, 139, '#d4d2e4');
      return { L: [{ x: 160, y: 80, c: '#e0d8ff', r: 30 }, { x: 48, y: 126, c: '#a0c8ff', r: 10 }, { x: 204, y: 126, c: '#a0c8ff', r: 10 }], fx: ['sparkles', 'lights'] };
    },

    // 虎牢古關・古關殘道：血月關山、精細殘破磚石城堞、破舊旌旗、拒馬長槍與枯骨
    h1(g, R) {
      P.ditherGrad(g, 0, 124, ['#160508', '#340e12', '#5e1e1a', '#983e28']);
      P.moon(g, 244, 32, 13, '#f67c56', '#ff9468', '#421614');
      P.cloud(g, 34, 26, 84, 16, '#8c3c2c', '#5e221c', '#341010'); P.cloud(g, 254, 52, 60, 11, '#7a3026', '#4c1a16', '#2a0e0e');
      P.peaks(g, R, 122, 50, '#38181a', { lit: '#6c3028', dark: '#1a090b', mist: '#9a442e', mistH: 16, mistA: 0.4, count: 5 });
      const c = '#5a3e34';
      P.fortWall(g, 0, 96, 82, 126, c, { broken: 22, seed: 3 }); P.fortWall(g, 224, 320, 84, 126, c, { broken: 24, seed: 5 });
      // 中間的關門：門樓塌了半邊，屋簷和匾還在
      P.fortWall(g, 96, 224, 78, 126, P.shade(c, 0.05), { broken: 0, seed: 4, crenel: false });
      g.fillStyle = '#1c0c0c'; g.fillRect(114, 54, 92, 22); for (const x of [112, 132, 154, 176, 200]) P.column(g, x, 52, 79, 5, '#7e2c22', { stone: '#6a5048', gold: '#a87a38' }); P.dougong(g, 110, 210, 51, '#40504c');
      P.roof(g, 160, 53, 124, 19, { c: '#3c3438', gold: '#a87a3c', ridge: 64, lift: 7 });
      const sky = ['#160508', '#340e12', '#5e1e1a', '#983e28'];   // 塌掉的那一角：把夜空補回去
      for (let y = 28; y < 60; y++) for (let x = 188; x < 231; x++) if (x > 204 - (y - 34) * 0.3 + (P.hash(x >> 1, y >> 1, 3) - 0.5) * 12) { const t = y / 124 * 3, i = Math.floor(t); g.fillStyle = (t - i) * 16 > BAYER4[y & 3][x & 3] ? sky[i + 1] : sky[i]; g.fillRect(x, y, 1, 1); }
      for (const [x, y, x1, y1] of [[196, 53, 214, 60], [190, 46, 208, 50], [202, 56, 206, 78]]) BGX.line(g, x, y, x1, y1, '#3a2018', 2);
      P.gateArch(g, 160, 126, 34, 38, c, { fill: '#1a0808', gate: '#4a2018', open: 0.55 });
      P.ground(g, 124, '#3c2a1c', '#503a26', R, 170);
      for (let y = 124; y < 180; y++) { const w = 16 + (y - 124) * 1.5; for (let i = -w; i < w; i++) if (P.vnoise((160 + i) * 0.09, y * 0.34, 4) > 0.56) { g.fillStyle = '#5c4630'; g.fillRect(Math.round(160 + i), y, 1, 1); } }
      P.crag(g, { x0: 60, x1: 116, y0: 112, y1: 132, pal: [0, 1, 2, 3, 4, 5].map(i => P.shade(c, -0.5 + i * 0.16)), seed: 2, cw: 7, ch: 6, inside: (x, y) => y >= 131 - 15 * Math.max(0, 1 - Math.abs(x - 84) / 28) + (P.hash(x >> 1, 1, 1) - 0.5) * 4 });   // 崩下來的磚堆
      P.crag(g, { x0: 220, x1: 280, y0: 112, y1: 133, pal: [0, 1, 2, 3, 4, 5].map(i => P.shade(c, -0.5 + i * 0.16)), seed: 7, cw: 7, ch: 6, inside: (x, y) => y >= 132 - 14 * Math.max(0, 1 - Math.abs(x - 252) / 28) + (P.hash(x >> 1, 2, 1) - 0.5) * 4 });
      P.flag(g, 46, 74, 150, 26, 22, '#a02a1c', 1, true); P.flag(g, 118, 92, 146, 18, 16, '#8e2418', 1, true); P.flag(g, 206, 88, 146, 18, 16, '#8e2418', 1, true); P.flag(g, 284, 72, 152, 28, 22, '#a02a1c', 1, true);
      for (const rx of [92, 238]) { BGX.line(g, rx - 14, 150, rx + 14, 150, '#6a4428', 2); for (let i = -1; i < 2; i++) { BGX.line(g, rx + i * 9 - 7, 156, rx + i * 9 + 6, 138, '#7a5030', 2); BGX.line(g, rx + i * 9 + 7, 156, rx + i * 9 - 6, 138, '#4c2e1c', 2); g.fillStyle = '#d8c4a0'; g.fillRect(rx + i * 9 + 6, 137, 1, 2); g.fillRect(rx + i * 9 - 6, 137, 1, 2); } }   // 拒馬
      P.polearm(g, 172, 158, 30, 9, 1); P.polearm(g, 142, 164, 24, -8, 0);
      BGX.bones(g, R, 90, 166); BGX.bones(g, R, 250, 170); BGX.skull(g, 184, 168);
      P.frameRocks(g, '#1c100c', '#4c2e22');
      return { L: [{ x: 244, y: 32, c: '#ff8050', r: 16 }], fx: ['dust', 'fogRed'] };
    },

    // 虎牢古關・烽火台（原 OLD -> 全新精繪）：關山夜幕、石砌雉堞長城、高聳烽燧敵樓與沖天狼煙大火
    h2(g, R) {
      P.ditherGrad(g, 0, 136, ['#160506', '#360e0e', '#621e14', '#a4421e']);
      P.stars(g, R, 24, 46, '#ffd8c0');
      P.peaks(g, R, 128, 50, '#341414', { lit: '#6a2c1e', dark: '#180708', mist: '#a84424', mistH: 16, mistA: 0.4, count: 5 });
      // 長城順著山脊爬過去，遠處也有一座座小烽臺
      const gw = (x) => Math.round(102 + Math.sin(x * 0.03) * 8 + Math.sin(x * 0.071) * 4);
      for (let x = 0; x < 320; x++) { const y = gw(x); g.fillStyle = '#7a3c28'; g.fillRect(x, y, 1, 1); g.fillStyle = '#4a221a'; g.fillRect(x, y + 1, 1, 6); g.fillStyle = '#2a1110'; g.fillRect(x, y + 6, 1, 2); if (x % 5 < 3) { g.fillStyle = '#5c2c20'; g.fillRect(x, y - 2, 1, 2); } }
      for (const x of [22, 78, 262, 302]) { const y = gw(x); g.fillStyle = '#3e1c16'; g.fillRect(x - 5, y - 10, 11, 16); g.fillStyle = '#7a3c28'; g.fillRect(x - 6, y - 12, 13, 2); g.fillRect(x - 5, y - 10, 1, 16); for (const d of [-6, -2, 2]) g.fillRect(x + d, y - 14, 3, 2); if (x !== 78) { P.fire(g, x, y - 13, 5, 6); P.ditherGlow(g, x, y - 16, 9, '#ff8830', 0.4); } }
      P.cloud(g, 168, 14, 70, 16, '#4c2622', '#301818', '#1c0c0e'); P.cloud(g, 206, 6, 84, 18, '#40201e', '#281414', '#180a0c'); P.cloud(g, 258, 0, 90, 20, '#341a1a', '#201012', '#12080a');   // 狼煙
      // 夯土包磚的高烽臺：越往下越寬，中間有挑出來的木樓
      const c = '#6e4a36', hw = (y) => 31 + (y - 34) * 0.15;
      P.bricks(g, 100, 34, 220, 144, c, { bw: 13, bh: 6, seed: 9, inside: (x, y) => Math.abs(x + 0.5 - 160) < hw(y), tone: (x, y) => { const u = (x - 160) / hw(y); return 0.12 - Math.pow(Math.max(0, u + 0.4), 1.6) * 0.3 + (Math.abs(y - 78) < 1 || Math.abs(y - 112) < 1 ? -0.3 : 0); } });
      for (const y of [46, 90]) P.gateArch(g, 160, y + 14, 10, 15, c, { fill: y === 46 ? '#ff9838' : '#180c0a' });
      P.gateArch(g, 160, 144, 20, 26, c, { fill: '#140808', gate: '#5a281c', open: 0 });
      for (const [x, y] of [[138, 52], [182, 52], [136, 100], [184, 100]]) { g.fillStyle = '#1c0c0a'; g.fillRect(x - 1, y, 3, 7); g.fillStyle = P.shade(c, 0.3); g.fillRect(x - 2, y - 1, 5, 1); }
      P.dougong(g, 122, 199, 74, '#40504c'); P.roof(g, 160, 76, 104, 11, { c: '#443638', gold: '#a87a3c', ridge: 76, lift: 5, pearl: false });
      g.fillStyle = '#2c1810'; g.fillRect(118, 34, 84, 4); for (let x = 120; x < 200; x += 8) BGX.line(g, x + 2, 37, x + (x < 160 ? 8 : -4), 45, '#4a2a1a', 2);
      P.fortWall(g, 118, 202, 27, 35, P.shade(c, 0.05), { seed: 2 });
      P.ditherGlow(g, 160, 14, 46, '#ff8830', 0.52); P.ditherGlow(g, 160, 14, 22, '#ffe070', 0.56);
      g.fillStyle = '#1c100c'; g.fillRect(142, 22, 36, 5); g.fillStyle = '#7a5434'; g.fillRect(140, 20, 40, 2); g.fillStyle = '#b08450'; g.fillRect(140, 20, 20, 1); P.fire(g, 160, 21, 32, 22);
      // 台下的關牆
      P.fortWall(g, 0, 122, 116, 146, '#58392c', { seed: 11 }); P.fortWall(g, 198, 320, 116, 146, '#58392c', { seed: 12 });
      P.ground(g, 142, '#3a2618', '#4e3422', R, 120);
      P.flag(g, 104, 82, 144, 22, 18, '#a82c1c', -1, true); P.flag(g, 214, 82, 144, 22, 18, '#a82c1c', 1, true);
      for (const [x, y] of [[62, 150], [70, 150], [66, 144], [252, 151], [260, 151]]) { g.fillStyle = '#2a160e'; g.fillRect(x - 5, y - 4, 11, 6); g.fillStyle = '#7a5434'; g.fillRect(x - 5, y - 4, 11, 4); g.fillStyle = '#a87a4c'; g.fillRect(x - 5, y - 4, 11, 1); g.fillRect(x - 3, y - 2, 2, 2); g.fillRect(x + 2, y - 2, 2, 2); }   // 柴堆
      return { L: [{ x: 160, y: 16, c: '#ff8a34', r: 34, flame: true, fc: '#ffb848' }], fx: ['embers'] };
    },

    // 虎牢古關・甕城（原 OLD -> 全新精繪）：四面高牆透視包圍、鐵閘拱門、垛口木楯、滿地羽箭殘盾
    h2b(g, R) {
      P.ditherGrad(g, 0, 60, ['#180508', '#380e10', '#6e241a']);
      P.moon(g, 160, 18, 10, '#f47856', '#ff9068', '#3a1210');
      const c = '#5a4036';
      P.fortWall(g, 56, 264, 48, 132, c, { seed: 6, tone: (x) => -Math.pow(Math.abs(x - 160) / 104, 3) * 0.16 });
      // 小門樓壓在城門上面
      g.fillStyle = '#1c0c0c'; g.fillRect(132, 32, 56, 16); for (const x of [130, 146, 170, 186]) P.column(g, x, 30, 49, 4, '#8a2e22', { stone: '#6a5048' }); P.roof(g, 160, 31, 78, 13, { c: '#443a40', ridge: 40, lift: 5, gold: '#c8963c' });
      // 城門：券洞裡落下鐵閘
      P.gateArch(g, 160, 132, 46, 58, c, { fill: '#140808' });
      for (let x = 140; x <= 180; x += 6) { const t = 109 - Math.sqrt(Math.max(0, 21 * 21 - Math.pow(x - 160, 2))) - 12; g.fillStyle = '#3c383c'; g.fillRect(x - 1, Math.round(t), 3, Math.round(122 - t)); g.fillStyle = '#8a868c'; g.fillRect(x - 1, Math.round(t), 1, Math.round(122 - t)); g.fillStyle = '#c4c0c4'; g.fillRect(x, 122, 1, 4); }
      for (const y of [88, 99, 110]) { const w = y < 90 ? 18 : 21; g.fillStyle = '#3c383c'; g.fillRect(160 - w, y, w * 2, 3); g.fillStyle = '#8a868c'; g.fillRect(160 - w, y, w * 2, 1); }
      P.plaque(g, 160, 60, 30, 11, [['..#.#..', '..#.#.#', '###.##.', '..#.#..', '..#.#..', '###.#.#', '..#.###'], ['###.###', '#.#.#.#', '###.###', '#.#.#.#', '###.###', '#.....#', '#....##']]);
      P.ground(g, 130, '#3a2a1c', '#4e3824', R, 150);
      // 左右高牆夾過來：消失點在 (160, 104)，牆頂、磚縫、垛口、牆腳都往那一點收，越靠近看的人越高、牆腳越低
      const HZ = 104, HW = 92;
      for (const s of [0, 1]) for (let i = 0; i < 160 - HW; i++) {
        const x = s ? 319 - i : i, sc = (159.5 - i) / HW, z = 230 / sc, bot = HZ + 28 * sc, up = ((z / 9) & 1) ? 0 : 7;
        const top = HZ - (56 + up) * sc;
        for (let y = Math.max(0, Math.round(top)); y < bot; y++) {
          const v = (y - HZ) / sc / 6 + 20, row = Math.floor(v), u = z / 13 + (row & 1) * 0.5, col = Math.floor(u), fx = u - col, fy = v - row, q = P.hash(col, row, 7 + s);
          let k = 0.1 + q * 0.2 - (sc - 1) * 0.1;
          if (fy < 0.16 || fx < 0.1) k = -0.16; else if (fy < 0.32) k += 0.12;
          if (y - top < 1.5) k = 0.62; else if (y < HZ - 55 * sc && y > HZ - 57 * sc) k = 0.4;
          if (bot - y < 5 * sc) k -= 0.12;
          k += (P.vnoise(z * 0.12, v * 0.5, 3) - 0.5) * 0.2 + BAYER4[y & 3][x & 3] / 110;
          g.fillStyle = P.shade(c, Math.round((k - 0.5) * 10) / 10); g.fillRect(x, y, 1, 1);
        }
        g.save(); g.globalAlpha = 0.4; g.fillStyle = '#120a06'; g.fillRect(x, Math.round(bot), 1, Math.round(4 * sc)); g.restore();   // 牆腳的陰影
      }
      // 牆上的箭孔：同一排弩，越遠越小、越靠近中間越低
      for (const s of [0, 1]) for (const i of [14, 36, 54]) {
        const sc = (159.5 - i) / HW, x = s ? 319 - i : i, y = Math.round(HZ - 24 * sc), h = Math.round(7 * sc), d = s ? -1 : 1, n = Math.round(6 * sc);
        g.fillStyle = '#0a0404'; g.fillRect(x - 1, y - (h >> 1), 3, h);
        g.fillStyle = '#8a6a5a'; g.fillRect(x - 2, y - (h >> 1) - 1, 5, 1);
        for (let k = 0; k <= n; k++) { g.fillStyle = '#7a5434'; g.fillRect(x + d * k, y + Math.round(k * 0.3), 1, 2); }
        g.fillStyle = '#c8ccd4'; g.fillRect(x + d * (n + 1) - (s ? 1 : 0), y + Math.round(n * 0.3), 2, 1);
      }
      BGX.banner(g, 112, 62, 13, 42, '#9a2418'); BGX.banner(g, 196, 62, 13, 42, '#9a2418');
      P.brazier(g, 126, 138); P.brazier(g, 194, 138);
      for (let i = 0; i < 34; i++) { const x = 60 + R() * 200, y = 144 + R() * 32, t = i % 2 ? -5 : 4; BGX.line(g, x, y, x + t, y - 11, '#8a6238', 1); g.fillStyle = '#f0e4d0'; g.fillRect(Math.round(x + t - 1), Math.round(y - 13), 1, 3); g.fillRect(Math.round(x + t + 1), Math.round(y - 13), 1, 3); g.fillStyle = '#1c100a'; g.fillRect(Math.round(x - 1), Math.round(y), 3, 1); }
      for (const [x, y] of [[92, 160], [236, 166]]) { g.fillStyle = '#1c100a'; g.fillRect(x - 8, y + 6, 17, 2); BGX.disc(g, x, y, 8, '#3a2014'); BGX.disc(g, x, y, 7, '#8c2c1e'); P.pxRing(g, x, y, 5, 5, 0, '#d4a044'); BGX.disc(g, x, y, 2, '#e4bc5c'); }   // 圓盾
      BGX.bones(g, R, 116, 166); BGX.skull(g, 206, 170);
      return { L: [{ x: 126, y: 120, c: '#ff9040', r: 14, flame: true }, { x: 194, y: 120, c: '#ff9040', r: 14, flame: true }], fx: ['dust', 'fogRed'] };
    },

    // 虎牢古關・白門樓：赤霞雄關重簷飛角樓、磚石城台與鐵釘大門、鎏金匾額、戰旗烈火
    h3(g, R) {
      P.ditherGrad(g, 0, 122, ['#10060a', '#280e12', '#4c1c1c', '#8a3a28']);
      P.stars(g, R, 32, 48, '#ffdcc8');
      P.moon(g, 40, 26, 11, '#f4e8ce', '#ffcaa0', '#381416');
      P.cloud(g, 252, 24, 66, 13, '#7a3a30', '#4c2020', '#2a1012');
      P.peaks(g, R, 118, 46, '#34181c', { lit: '#643030', dark: '#18080c', mist: '#8e4032', mistH: 16, mistA: 0.4, count: 5 });
      const c = '#64524c', roof = '#3e4450';
      P.fortWall(g, 0, 40, 98, 142, P.shade(c, -0.12), { seed: 1 }); P.fortWall(g, 280, 320, 98, 142, P.shade(c, -0.12), { seed: 2 });
      // 城台：略略收分
      P.bricks(g, 28, 80, 292, 142, c, { bw: 14, bh: 6, seed: 5, inside: (x, y) => Math.abs(x + 0.5 - 160) < 120 + (y - 80) * 0.14, tone: (x, y) => 0.08 - (y - 80) * 0.003 - Math.max(0, x - 200) * 0.0008 });
      P.fortWall(g, 38, 282, 80, 84, P.shade(c, 0.05), { seed: 3 });
      // 兩層城樓
      const story = (y0, y1, w, n) => { g.fillStyle = '#2a100e'; g.fillRect(160 - w / 2, y0, w, y1 - y0); for (let i = 0; i < n; i++) { const a = 160 - w / 2 + (w - 5) * i / (n - 1), b = 160 - w / 2 + (w - 5) * (i + 1) / (n - 1); if (i < n - 1) { g.fillStyle = '#5c2018'; g.fillRect(a + 5, y0 + 5, b - a - 5, y1 - y0 - 5); g.fillStyle = '#ffb858'; g.fillRect(a + 7, y0 + 7, b - a - 9, y1 - y0 - 13); g.fillStyle = '#7a3020'; for (let x = a + 9; x < b - 3; x += 3) g.fillRect(x, y0 + 7, 1, y1 - y0 - 13); g.fillRect(a + 7, y0 + 7 + ((y1 - y0 - 13) >> 1), b - a - 9, 1); } P.column(g, a, y0, y1, 5, '#a83828', { stone: '#8a7a70' }); } P.dougong(g, 160 - w / 2 - 2, 160 + w / 2 + 2, y0 - 1); };
      P.ditherGlow(g, 160, 60, 70, '#ff9848', 0.22);
      story(52, 81, 190, 8); P.railing(g, 60, 81, 260, 81, '#a83828', { gap: 25, h: 8 });
      P.roof(g, 160, 52, 226, 15, { c: roof, ridge: 150, lift: 7, pearl: false });
      story(28, 40, 124, 6);
      P.roof(g, 160, 28, 156, 18, { c: roof, ridge: 84, lift: 7 });
      Glyph201.plaque(g, 160, 39, '白門', { gap: 2 });
      P.gateArch(g, 160, 142, 48, 52, c, { fill: '#120808', gate: '#7a2218', open: 0.5 });
      P.ditherGlow(g, 160, 128, 18, '#ff9848', 0.3);
      P.ground(g, 140, '#2a2020', '#3e302e', R, 130, 'stone');
      for (const x of [84, 218]) { P.flag(g, x, 78, 150, 24, 26, '#a82a1c', x < 160 ? -1 : 1); }
      P.brazier(g, 118, 148); P.brazier(g, 202, 148);
      // 門前一對石獅
      const lion = (x, d) => { const r = (dx, dy, w, h, q) => { g.fillStyle = q; g.fillRect(d > 0 ? x + dx : x - dx - w + 1, 150 + dy, w, h); }, a = '#8a807a', b = '#b4aaa2', k = '#4a4240'; r(-7, -5, 15, 5, k); r(-7, -6, 15, 2, b); r(-5, -14, 7, 8, a); r(-5, -14, 2, 8, b); r(2, -12, 3, 6, a); r(-1, -21, 8, 8, a); r(-2, -21, 3, 8, k); r(-1, -22, 7, 2, b); r(5, -18, 3, 4, b); r(4, -18, 1, 1, k); r(5, -15, 3, 1, k); r(-7, -16, 2, 5, a); };
      lion(142, -1); lion(178, 1);
      return { L: [{ x: 118, y: 130, c: '#ff9040', r: 14, flame: true }, { x: 202, y: 130, c: '#ff9040', r: 14, flame: true }], fx: ['embers'] };
    },

    // 虎牢古關(深層)・萬骨古陣（原 OLD -> 全新獨立血月古戰場戰鼓陣，同時用於 h5）
    h4(g, R) {
      P.ditherGrad(g, 0, 128, ['#120306', '#2e080c', '#581414', '#943024']);
      P.moon(g, 252, 32, 15, '#f06848', '#ff7850', '#3c0e10');
      P.cloud(g, 44, 24, 92, 17, '#782622', '#4a1414', '#280a0c');
      P.peaks(g, R, 126, 48, '#30100f', { lit: '#642824', dark: '#160709', mist: '#963226', mistH: 18, mistA: 0.44, count: 5 });
      // 遠處殘存的營寨：塌了的寨牆、望樓、破帳
      P.fortWall(g, 0, 74, 104, 128, '#3a1c18', { broken: 20, seed: 8 }); P.fortWall(g, 250, 320, 102, 128, '#3a1c18', { broken: 22, seed: 9 });
      for (const [x, y] of [[88, 128], [232, 128]]) { for (const d of [-8, 7]) BGX.line(g, x + d, y, x + d * 0.6, y - 34, '#2c1412', 2); BGX.line(g, x - 8, y - 6, x + 6, y - 22, '#2c1412', 1); BGX.line(g, x + 8, y - 6, x - 6, y - 22, '#2c1412', 1); g.fillStyle = '#3e1e18'; g.fillRect(x - 9, y - 36, 18, 5); P.roof(g, x, y - 42, 28, 9, { c: '#40221e', gold: '#7a4a2c', ridge: 10, lift: 3, pearl: false }); g.fillStyle = '#1c0b0b'; g.fillRect(x - 6, y - 41, 2, 5); g.fillRect(x + 5, y - 41, 2, 5); }
      P.ground(g, 126, '#281814', '#3c241c', R, 160);
      // 地上的古陣：兩圈血色陣紋、八方卦線
      for (const [rx, ry, q] of [[116, 21, '#8a2418'], [112, 20, '#c84428'], [78, 14, '#8a2418']]) P.pxRing(g, 160, 152, rx, ry, 0, q);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.39, x = 160 + Math.cos(a) * 95, y = 152 + Math.sin(a) * 17; for (let k = -1; k < 2; k++) { g.fillStyle = '#e8683c'; if ((i + k) % 3) g.fillRect(Math.round(x - 6), Math.round(y + k * 2), 12, 1); else { g.fillRect(Math.round(x - 6), Math.round(y + k * 2), 5, 1); g.fillRect(Math.round(x + 1), Math.round(y + k * 2), 5, 1); } } }
      P.flag(g, 28, 72, 140, 26, 24, '#8e2016', 1, true); P.flag(g, 66, 80, 138, 20, 20, '#7a1c14', 1, true); P.flag(g, 254, 80, 138, 20, 20, '#7a1c14', -1, true); P.flag(g, 292, 72, 140, 26, 24, '#8e2016', -1, true);
      for (const [x, k] of [[46, 1], [106, 0], [122, 1], [198, 1], [214, 0], [274, 1]]) P.polearm(g, x, 140, 32, x < 160 ? -5 : 5, k);
      // 高台上的夔牛古戰鼓：紅漆鼓身、銅釘、鼓面一圈太極
      const gx = 160, gy = 100;
      P.bricks(g, 124, 128, 196, 138, '#5a3c34', { bw: 12, bh: 5, seed: 3 }); g.fillStyle = '#8e685a'; g.fillRect(122, 127, 76, 2); P.bricks(g, 116, 138, 204, 145, '#4a302a', { bw: 12, bh: 7, seed: 4 }); g.fillStyle = '#7a564a'; g.fillRect(114, 137, 92, 2);
      for (const s of [-1, 1]) { P.limb(g, [[gx + s * 30, 127], [gx + s * 26, 108], [gx + s * 31, 84], [gx + s * 27, 72]], 6, 4, '#5e2c1c'); g.fillStyle = '#d8a848'; g.fillRect(gx + s * 27 - 3, 68, 6, 4); g.fillRect(gx + s * 27 + (s > 0 ? 2 : -5), 65, 3, 4); g.fillStyle = '#ffe8a8'; g.fillRect(gx + s * 27 - 1, 69, 1, 1); }
      P.limb(g, [[gx - 28, 76], [gx + 28, 76]], 4, 4, '#6e3420'); g.fillStyle = '#d8a848'; for (const d of [-16, 0, 16]) g.fillRect(gx + d - 1, 75, 3, 2);
      P.ditherGlow(g, gx, gy, 38, '#ff6a3a', 0.24);
      for (let y = -26; y <= 26; y++) for (let x = -26; x <= 26; x++) {
        const d = Math.hypot(x, y); if (d > 25.5) continue; let q;
        if (d > 20) { q = P.shade('#9c2c20', (x + y < -8 ? 0.18 : x + y > 14 ? -0.42 : -0.08)); const a = Math.atan2(y, x); if (d > 21 && d < 23.5 && Math.abs(((a / (Math.PI / 12)) % 1 + 1) % 1 - 0.5) < 0.22) q = '#e8bc58'; if (d < 21) q = '#3a1410'; }
        else { const n = P.vnoise((x + 40) * 0.18, (y + 40) * 0.18, 3) - 0.5, r = 10.5; q = P.shade('#d8bc88', -0.02 - (x + y) * 0.006 + n * 0.3); if (d < r) { const up = Math.hypot(x, y + r / 2) < r / 2, dn = Math.hypot(x, y - r / 2) < r / 2; const dark = dn ? true : up ? false : x > 0; q = dark ? '#4a1812' : '#b03424'; if (Math.hypot(x, y + r / 2) < 1.8) q = '#4a1812'; if (Math.hypot(x, y - r / 2) < 1.8) q = '#b03424'; } else if (d < r + 1.4) q = '#7a2418'; }
        g.fillStyle = q; g.fillRect(gx + x, gy + y, 1, 1);
      }
      for (let i = 0; i < 9; i++) BGX.bones(g, R, 24 + R() * 272, 150 + R() * 24);
      for (let i = 0; i < 7; i++) BGX.skull(g, 32 + R() * 256, 150 + R() * 24);
      P.brazier(g, 92, 152); P.brazier(g, 228, 152);
      return { L: [{ x: 92, y: 134, c: '#ff8038', r: 18, flame: true }, { x: 228, y: 134, c: '#ff8038', r: 18, flame: true }, { x: 252, y: 32, c: '#ff6848', r: 18 }], fx: ['embers', 'fogRed'] };
    },

    // 歸墟海眼・沉船墓場：深海天光水柱、遠處礁峰、弧形龍骨破沉船（含船肋、破帆、錨鏈）、珊瑚幽燈
    gx1(g, R) {
      P.ditherGrad(g, 0, 134, ['#02101a', '#062432', '#0c3e4c', '#1a6068']);
      g.save(); try { g.fillStyle = '#68d8e0'; for (const sx of [54, 156, 258]) for (let y = 0; y < 134; y++) { const cx = sx + y * 0.16; g.globalAlpha = 0.14 * (1 - y / 150); for (let dx = -12; dx <= 12; dx++) { const px = Math.round(cx + dx); if ((1 - Math.abs(dx) / 13) * 8 > BAYER4[y & 3][px & 3]) g.fillRect(px, y, 1, 1); } } } finally { g.restore(); }
      P.peaks(g, R, 132, 44, '#0c3440', { lit: '#1e5a68', dark: '#051a24', mist: '#287680', mistH: 18, mistA: 0.4, count: 4 });
      g.save(); try { g.globalAlpha = 0.42; P.junkWreck(g, 160, 126, 58, 18, -1, '#1c4a50'); } finally { g.restore(); }   // 遠處還有一艘
      P.junkWreck(g, 62, 142, 112, 32, 1, '#5c4430'); P.junkWreck(g, 256, 145, 120, 36, -1, '#64482e');
      P.ground(g, 132, '#143438', '#224a4c', R, 150);
      for (const [x, w, h] of [[14, 26, 9], [58, 34, 8], [104, 24, 10], [206, 26, 10], [252, 36, 8], [304, 28, 11]]) P.rock(g, x, 146, w, h, '#2a5450');
      // 半埋在沙裡的四爪鐵錨
      BGX.line(g, 158, 154, 146, 128, '#1c262a', 4); BGX.line(g, 157, 154, 145, 128, '#7c8c90', 1); g.fillStyle = '#8a9a9e'; P.pxRing(g, 145, 125, 3, 3, 0, '#8a9a9e'); for (const [a, b] of [[172, 144], [146, 160], [166, 158]]) { BGX.line(g, 158, 154, (158 + a) / 2 + 2, 158, '#4a585c', 3); BGX.line(g, (158 + a) / 2 + 2, 158, a, b - 4, '#66767a', 2); }
      for (let i = 0; i < 9; i++) { const kx = 10 + i * 36 + Math.floor(R() * 16), kh = 14 + Math.floor(R() * 18); for (let q = 0; q < 3; q++) for (let k = 0; k < kh - q * 4; k++) { g.fillStyle = k % 5 === 0 ? '#3ca888' : i % 2 ? '#247a6c' : '#1e6664'; g.fillRect(kx + q * 4 + Math.round(Math.sin(k * 0.36 + q) * 2), 164 - k, k % 5 < 2 ? 3 : 2, 1); } }
      for (let i = 0; i < 6; i++) AGX.coral(g, R, 18 + R() * 284, 156 + R() * 18, 8 + R() * 10, i % 2 ? '#38a496' : '#d86e7e');
      for (const [x, y] of [[112, 164], [204, 168], [218, 165]]) { g.fillStyle = '#0c2024'; g.fillRect(x - 6, y, 13, 2); BGX.disc(g, x, y - 5, 5, '#4a7c84'); g.fillStyle = '#7cb4b8'; g.fillRect(x - 4, y - 8, 2, 5); g.fillStyle = '#2c545c'; g.fillRect(x - 3, y - 11, 7, 2); g.fillStyle = '#d0e4e0'; g.fillRect(x - 3, y - 5, 7, 1); }   // 沉船散出來的青瓷罈
      for (let i = 0; i < 4; i++) BGX.bones(g, R, 30 + R() * 260, 158 + R() * 14);
      P.lantern(g, 96, 98, '#40e0c0', true); P.lantern(g, 224, 94, '#40e0c0', true);
      return { L: [{ x: 96, y: 98, c: '#60f0d0', r: 14 }, { x: 224, y: 94, c: '#60f0d0', r: 14 }], fx: ['drips', 'wispsBlue'] };
    },

    // 歸墟海眼・逆流水宮（原 OLD -> 全新精繪）：倒掛翡翠龍宮飛簷、逆流而上的星光水簾、雕花玉柱與海扇珊瑚
    gx2(g, R) {
      P.ditherGrad(g, 0, 152, ['#041422', '#082c3e', '#0e4456', '#1c6c7a']);
      P.peaks(g, R, 150, 40, '#0c3a4a', { lit: '#1c5c6c', dark: '#06222e', mist: '#3a94a0', mistH: 18, mistA: 0.4, count: 4 });
      g.save(); try { g.fillStyle = '#70e8f4'; for (const sx of [68, 160, 252]) for (let y = 0; y < 150; y++) { g.globalAlpha = 0.13 * (y / 150); for (let dx = -14; dx <= 14; dx++) if ((1 - Math.abs(dx) / 15) * 8 > BAYER4[y & 3][(sx + dx) & 3]) g.fillRect(sx + dx, y, 1, 1); } } finally { g.restore(); }
      // 倒掛在穹頂的水宮：整座宮殿上下顛倒，屋脊朝下，窗裡還亮著
      g.save(); try {
        g.scale(1, -1); const jade = { c: '#24747c', gold: '#8ee0d0' };
        for (const [x, w, yb] of [[62, 66, -4], [258, 66, -4], [160, 108, -4]]) {
          const big = x === 160, h = big ? 22 : 15, y1 = yb, y0 = yb - h; g.fillStyle = '#0c3a48'; g.fillRect(x - w / 2 + 8, y0, w - 16, h);
          for (let i = 0; i < (big ? 6 : 4); i++) { const a = x - w / 2 + 8 + (w - 20) * i / (big ? 5 : 3); P.column(g, a, y0 - 1, y1 + 1, 4, '#2c8a90', { gold: '#8ee0d0', stone: '#3a7c84' }); if (i) { g.fillStyle = '#ffc890'; g.fillRect(a - 9, y0 + 5, 6, h - 10); g.fillStyle = '#7a5a48'; g.fillRect(a - 7, y0 + 5, 1, h - 10); } }
          P.dougong(g, x - w / 2 + 6, x + w / 2 - 6, y0 - 1, '#3a9a98'); P.roof(g, x, y0, w, big ? 15 : 12, { ...jade, ridge: w * 0.52, lift: 6, pearl: big });
        }
      } finally { g.restore(); }
      g.fillStyle = '#0a2c3a'; g.fillRect(0, 0, 320, 4); g.fillStyle = '#4ca0a8'; g.fillRect(0, 4, 320, 1);
      for (let i = 0; i < 42; i++) { const bx = Math.floor(R() * 318), by = 40 + Math.floor(R() * 104); g.fillStyle = i % 3 === 0 ? '#b8fbff' : '#3a98ac'; g.fillRect(bx, by, 1, 4 + Math.floor(R() * 8)); }
      for (const px of [22, 93, 213, 284]) { P.column(g, px, px === 22 || px === 284 ? 0 : 36, 152, 14, '#2e727e', { dragon: '#7cdcd0', gold: '#5cc0b8', stone: '#4a8c90' }); for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? '#8cd8c8' : '#1c5a5c'; g.fillRect(px + Math.floor(P.hash(k, px, 1) * 13), 116 + Math.floor(P.hash(k, px, 2) * 26), 2, 2); } }
      P.ditherGlow(g, 160, 82, 42, '#60ecff', 0.42); for (const [r, c] of [[20, '#3cb4cc'], [18, '#78e8f8'], [11, '#3cb4cc']]) P.pxRing(g, 160, 80, r, r, 0, c); BGX.disc(g, 160, 80, 7, '#58d8ec'); BGX.disc(g, 159, 79, 5, '#b8fcff'); BGX.disc(g, 158, 78, 2, '#ffffff');
      P.ground(g, 150, '#144048', '#225860', R, 110, 'stone');
      for (let i = 0; i < 12; i++) AGX.coral(g, R, 12 + i * 26 + R() * 10, 156 + R() * 16, 10 + R() * 14, i % 3 === 0 ? '#ea6c8c' : i % 3 === 1 ? '#f4a448' : '#4ce0c4');
      for (const [x, y] of [[65, 62], [255, 62]]) P.lantern(g, x, y, '#f09448', true);
      return { L: [{ x: 160, y: 80, c: '#80f0ff', r: 22 }, { x: 65, y: 62, c: '#ffb080', r: 10 }, { x: 255, y: 62, c: '#ffb080', r: 10 }], fx: ['wispsBlue', 'sparkles'] };
    },

    // 歸墟海眼・鯨骨迴廊（原 OLD -> 全新精繪）：立體巨鯨肋骨透視拱廊、脊骨穹頂、幽光海藻與盡頭暖光
    gx2b(g, R) {
      P.ditherGrad(g, 0, 152, ['#020a12', '#041a24', '#082c36', '#0c3c44']);
      // 遠方深海盡頭的暖金幽光（指引迴廊深處）
      P.ditherGlow(g, 160, 122, 34, '#ffe898', 0.42);
      P.ditherGlow(g, 160, 122, 14, '#fff8d4', 0.5);
      // 透視巨鯨肋骨拱門（從遠到近6道，帶骨厚、頂部受光、內側暗影與骨縫）
      const drawRib = (rx, ry, thick, col) => {
        const hi = P.shade(col, 0.28), lo = P.shade(col, -0.38);
        const steps = Math.max(90, Math.round(rx * 2.2));
        for (let i = 0; i <= steps; i++) {
          const a = Math.PI + (i / steps) * Math.PI;
          const x = Math.round(160 + Math.cos(a) * rx);
          const y = Math.round(150 + Math.sin(a) * ry);
          if (x < -thick || x > 320 + thick || y < -thick || y > 160) continue;
          const t = Math.round(thick * (0.75 + 0.35 * Math.abs(Math.cos(a))));
          g.fillStyle = lo; g.fillRect(x - (t >> 1), y - (t >> 1), t, t);
          g.fillStyle = col; g.fillRect(x - (t >> 1), y - (t >> 1), Math.max(1, t - 1), Math.max(1, t - 1));
          if (Math.sin(a) < -0.2) { g.fillStyle = hi; g.fillRect(x - (t >> 1), y - (t >> 1), Math.max(1, t - 1), 1); }
        }
      };
      for (let k = 0; k < 6; k++) {
        const s = 0.26 + k * 0.16;
        const col = P.mix('#1c3c42', '#d6ccb4', Math.pow(k / 5, 0.85));
        drawRib(174 * s, 134 * s, 2 + Math.round(k * 1.1), col);
      }
      // 頂部巨鯨脊椎骨列（立體分節、棘突與陰影）
      for (let x = 4; x < 320; x += 14) {
        g.fillStyle = '#7c7868'; g.fillRect(x - 5, 6, 11, 10);
        g.fillStyle = '#c8bfa6'; g.fillRect(x - 4, 7, 9, 7);
        g.fillStyle = '#e8e0cc'; g.fillRect(x - 4, 7, 9, 2);
        g.fillStyle = '#9c9480'; g.fillRect(x - 1, 0, 3, 7); // 棘突
      }
      // 垂掛於肋骨縫間的發光翡翠海藻絲
      const L = [{ x: 160, y: 122, c: '#fff0a0', r: 16 }];
      for (let i = 0; i < 36; i++) {
        const sx = 12 + Math.floor(R() * 296), sy = 24 + Math.floor(R() * 106);
        const len = 6 + Math.floor(R() * 16);
        for (let k = 0; k < len; k++) {
          g.fillStyle = k % 3 === 0 ? '#98ffdf' : '#40d8b0';
          g.fillRect(sx + Math.round(Math.sin(k * 0.5) * 1.2), sy + k, 1, 1);
        }
        if (i % 9 === 0) { P.ditherGlow(g, sx, sy + (len >> 1), 10, '#58f8d0', 0.36); L.push({ x: sx, y: sy + 4, c: '#60f0d0', r: 8 }); }
      }
      P.ground(g, 150, '#0e282c', '#1a3c40', R, 110);
      return { L, fx: ['wispsBlue', 'drips'] };
    },

    // 歸墟海眼(深層)・海眼之底（原 OLD -> 全新獨立深海海眼旋渦絕淵，同時用於 gx5）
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
      P.crag(g, { x0: 0, x1: 120, y1: 156, pal: rk, seed: 51, lightX: 1, cw: 15, ch: 24, inside: (x, y) => x < e(y, 1), tone: (x, y) => -0.16 + x / 260 });
      P.crag(g, { x0: 200, x1: 320, y1: 156, pal: rk, seed: 52, cw: 15, ch: 24, inside: (x, y) => 319 - x < e(y, 6), tone: (x, y) => -0.16 + (319 - x) / 260 });
      for (let i = 0; i < 48; i++) { g.fillStyle = i % 3 === 0 ? '#a8f8ff' : '#3a90b0'; g.fillRect(Math.floor(R() * 320), Math.floor(R() * 148), 1, 1); }
      P.ground(g, 152, '#071a26', '#102c3e', R, 100);
      // 沉在海底的龍柱：立著的、斷掉的、倒在地上的
      const col = { dragon: '#5cc0c8', gold: '#3c8c98', stone: '#2c6474' }; P.column(g, 66, 104, 160, 12, '#1e4c5c', col); P.column(g, 244, 116, 162, 12, '#1e4c5c', col);
      for (const x of [66, 244]) { g.fillStyle = '#071a26'; const t = x === 66 ? 104 : 116; for (let i = 0; i < 12; i++) g.fillRect(x + i, t - 1, 1, 1 + Math.floor(P.hash(i >> 1, x, 3) * 8)); }
      for (let i = 0; i < 38; i++) { const y = 164 + i * 0.12, x = 262 + i; g.fillStyle = '#4c98a4'; g.fillRect(x, y, 1, 1); g.fillStyle = '#2c6474'; g.fillRect(x, y + 1, 1, 3); g.fillStyle = '#143a48'; g.fillRect(x, y + 4, 1, 4); if (i % 9 === 0) { g.fillStyle = '#7cd4d8'; g.fillRect(x, y, 1, 8); } }
      for (const [fx, fy, w] of [[92, 164, 26], [146, 170, 32], [204, 172, 22]]) { let y = fy; for (let i = 0; i < w; i++) { if (i % 4 === 0) y += P.hash(i, fx, 1) > 0.5 ? 1 : -1; g.fillStyle = '#1c84a0'; g.fillRect(fx + i, y - 1, 1, 3); g.fillStyle = i > 4 && i < w - 5 ? '#b4fbff' : '#38d8f0'; g.fillRect(fx + i, y, 1, 1); } P.ditherGlow(g, fx + w / 2, fy, 14, '#38d8f0', 0.3); }
      return { L: [{ x: 160, y: 80, c: '#80f0ff', r: 28 }], fx: ['wispsBlue', 'drips'] };
    },

    // 流霞仙島(深層)・九霄瑤闕（原 OLD -> 全新獨立雲海丹霞仙宮大門，同時用於 w5）
    w4(g, R) {
      P.ditherGrad(g, 0, 126, ['#221848', '#4e3068', '#8e4e7a', '#d8827a', '#f6c28e']);
      P.stars(g, R, 34, 48, '#fff0e4');
      P.moon(g, 272, 26, 12, '#fff8e4', '#ffd8a8', '#68406c');
      P.cloud(g, 14, 20, 74, 14, '#ffe4d0', '#f4a8a0', '#a65c78'); P.cloud(g, 236, 48, 70, 12, '#ffebd8', '#f6b4a4', '#b46a80');
      P.peaks(g, R, 122, 42, '#7c5076', { lit: '#d08a8e', dark: '#4a2c54', mist: '#f8ccbe', mistH: 16, mistA: 0.46, count: 5, pavilion: true, pavLight: '#fff0a0' });
      P.cloudSea(g, R, 124, 30, '#fff4ec', '#e8c4d0', '#9c789c');
      P.ditherGlow(g, 160, 80, 72, '#ffe498', 0.46);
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
      for (let i = 0; i < 6; i++) { const y = 132 + i * 4, w = 96 + i * 11; g.fillStyle = '#ffffff'; g.fillRect(160 - w / 2, y, w, 1); g.fillStyle = '#e8e2f0'; g.fillRect(160 - w / 2, y + 1, w, 2); g.fillStyle = '#a89cba'; g.fillRect(160 - w / 2, y + 3, w, 1); g.fillStyle = '#d4b8c8'; g.fillRect(148 - i * 2, y + 1, 24 + i * 4, 2); }
      P.ground(g, 152, '#dcd4e4', '#ece8f4', R, 90, 'stone');
      P.railing(g, 0, 153, 92, 153, '#dcd4e8', { gap: 18, h: 13 }); P.railing(g, 228, 153, 319, 153, '#dcd4e8', { gap: 18, h: 13 });
      P.stoneLantern(g, 96, 158, '#e0d8e8'); P.stoneLantern(g, 224, 158, '#e0d8e8');
      return { L: [{ x: 160, y: 98, c: '#ffe8a4', r: 30 }, { x: 272, y: 26, c: '#ffe4b4', r: 16 }], fx: ['petals', 'sparkles'] };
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

    // 鏡淵・倒影城：上下完全鏡像的精緻仙俠飛簷鎮＋發光流銀水際＋雕樑雲來客棧剪影
    jy2(g, R) {
      P.ditherGrad(g, 0, 90, ['#140c28', '#2a1c4c', '#4c3672', '#6e5494']);
      P.stars(g, R, 40, 56, '#e2d4ff');
      // 繪製一排精緻古鎮飛簷樓閣的函式（供上下鏡像複用）
      const drawTownRow = (baseY, col, winCol, flip) => {
        g.save();
        if (flip) { g.translate(0, 180); g.scale(1, -1); }
        P.peaks(g, R, baseY - 6, 22, P.shade(col, -0.18), { lit: P.shade(col, 0.22), dark: P.shade(col, -0.35), count: 4 });
        P.houses(g, R, baseY, col, winCol);
        g.restore();
      };
      // 上半倒懸之城
      drawTownRow(150, '#362656', '#ff98bc', true);
      // 流銀鏡面交界線＋薄霧微光
      P.mistBand(g, 80, 90, '#e0d0ff', 0.4, true);
      g.fillStyle = '#f8f0ff'; g.fillRect(0, 89, 320, 2);
      // 下半正影之城
      P.ditherGrad(g, 91, 180, ['#5e4684', '#382658', '#201438', '#100820']);
      drawTownRow(150, '#2a1e44', '#ff98bc', false);
      P.terrace(g, 151, '#3e2e62', { hz: 100, seed: 11 });   // 街口的石板廣場
      // 中央精緻二層飛簷客棧小樓（與倒影互映）
      const ix = 160;
      g.fillStyle = '#4a2a24'; g.fillRect(ix - 28, 116, 56, 34); g.fillStyle = '#ffc070'; g.fillRect(ix - 9, 126, 18, 24); P.ditherGlow(g, ix, 138, 18, '#ffe0a0', 0.4); g.fillStyle = '#5a2c1c'; g.fillRect(ix - 1, 126, 2, 24);
      for (const x of [ix - 24, ix + 13]) { g.fillStyle = '#ffb868'; g.fillRect(x, 124, 11, 14); g.fillStyle = '#5a2c1c'; for (let k = 2; k < 11; k += 3) g.fillRect(x + k, 124, 1, 14); g.fillRect(x, 130, 11, 1); }
      for (const x of [ix - 29, ix - 13, ix + 10, ix + 26]) P.column(g, x, 114, 151, 4, '#a03a34', { stone: '#8c80a8' });
      P.dougong(g, ix - 30, ix + 31, 113, '#46508a'); P.roof(g, ix, 114, 78, 11, { c: '#46386a', ridge: 48, lift: 5, skirt: true });
      g.fillStyle = '#4a2a24'; g.fillRect(ix - 20, 94, 40, 10); g.fillStyle = '#ffb868'; for (const x of [ix - 17, ix + 10]) g.fillRect(x, 96, 7, 6); g.fillStyle = '#24140e'; g.fillRect(ix - 8, 95, 16, 8); g.fillStyle = '#e8c474'; for (let k = 0; k < 3; k++) g.fillRect(ix - 6 + k * 5, 97, 3, 4); P.roof(g, ix, 95, 56, 12, { c: '#46386a', ridge: 26, lift: 5 });
      P.ditherGlow(g, ix - 28, 120, 16, '#ff80a8', 0.42);
      P.ditherGlow(g, ix + 28, 120, 16, '#ff80a8', 0.42);
      P.lantern(g, ix - 28, 120, '#e44274', true);
      P.lantern(g, ix + 28, 120, '#e44274', true);
      return { L: [{ x: ix - 28, y: 120, c: '#ff80a8', r: 14 }, { x: ix + 28, y: 120, c: '#ff80a8', r: 14 }], fx: ['fogPurple', 'sparkles'] };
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
      P.ground(g, 150, '#180e26', '#261838', R, 80);
      P.lantern(g, 78, 44, '#e03c6c', true); P.lantern(g, 242, 44, '#e03c6c', true);
      return { L: [{ x: 78, y: 44, c: '#ff80a0', r: 14 }, { x: 242, y: 44, c: '#ff80a0', r: 14 }, { x: 160, y: 68, c: '#d0c0ff', r: 28 }], fx: ['fogPurple', 'dust'] };
    },

    // 鏡淵・千悔之間（原 OLD -> 全新精繪）：星紫記憶虛空、雕花巨型碎月鏡、懸浮稜晶鏡片與漣漪鏡淵
    jy3(g, R) {
      P.ditherGrad(g, 0, 180, ['#05020c', '#0e061c', '#1a0c32', '#261446', '#100820']);
      P.stars(g, R, 70, 156, '#9c80c4', '#e8d8ff');
      // 虛空記憶同心漣漪環（純像素細環）
      P.pxRing(g, 160, 82, 86, 86, 0, '#2c184c');
      P.pxRing(g, 160, 82, 68, 68, 0, '#442670');
      P.ditherGlow(g, 160, 82, 74, '#b880ff', 0.42);
      P.ditherGlow(g, 160, 82, 42, '#eadcff', 0.46);
      // 雕花古銅銀框巨鏡
      BGX.disc(g, 160, 82, 54, '#362448');
      BGX.disc(g, 160, 82, 51, '#786c9c');
      BGX.disc(g, 160, 82, 48, '#b4b0dc');
      BGX.disc(g, 160, 82, 44, '#e0dcf8');
      BGX.disc(g, 152, 74, 30, '#f4f0ff');
      // 鏡框八方花飾點
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        BGX.disc(g, Math.round(160 + Math.cos(a) * 52), Math.round(82 + Math.sin(a) * 52), 2, '#dcd4f4');
      }
      // 細密蛛網裂紋（從中心向外放射）
      AGX.crack(g, R, 160, 82, 9, 44, '#3a2452');
      P.pxRing(g, 160, 82, 18, 18, 0, '#6c5a90');
      // 懸浮菱形／多邊形碎鏡片（帶反光亮邊）
      for (const [sx, sy, sw, sh] of [[34, 44, 12, 16], [62, 108, 10, 14], [92, 26, 8, 10], [234, 30, 10, 12], [264, 96, 14, 18], [286, 48, 9, 12], [44, 134, 8, 8], [248, 138, 10, 9]]) {
        g.fillStyle = '#5a4e84'; g.fillRect(sx, sy, sw, sh);
        g.fillStyle = '#c4c0ec'; g.fillRect(sx + 1, sy + 1, sw - 2, sh - 2);
        g.fillStyle = '#ffffff'; g.fillRect(sx + 1, sy + 1, sw - 2, 1); g.fillRect(sx + 1, sy + 1, 1, sh - 3);
        BGX.line(g, sx + 2, sy + 3, sx + sw - 3, sy + sh - 3, '#e8e6ff');
      }
      // 下方鏡淵暗面與鏡光倒影
      P.ditherGrad(g, 156, 180, ['#160c28', '#0a0414']);
      g.fillStyle = '#6c5694'; g.fillRect(0, 156, 320, 1);
      P.ditherGlow(g, 160, 164, 42, '#c8a8ff', 0.3);
      return { L: [{ x: 160, y: 82, c: '#e0c8ff', r: 34 }], fx: ['fogPurple', 'wisps'] };
    },

    // 鏡淵(深層)・無鏡之境（原 OLD -> 全新獨立空靈白霧鏡湖之境，同時用於 jy5）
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

    // 終局迴廊・朱門長廊：星穹紫廊、六扇雕花飛簷朱漆宮門、銅環門釘與第四扇餘燼焦門
    jl1(g, R) {
      P.ditherGrad(g, 0, 142, ['#080616', '#16102e', '#281c46', '#3e2c60']);
      P.stars(g, R, 52, 56, '#d8c8ff', '#ffe8b8');
      P.peaks(g, R, 138, 22, '#18122e', { lit: '#322656', dark: '#0e0a1e', mist: '#6a5290', mistH: 10, mistA: 0.3, count: 4 });
      for (let i = 0; i < 6; i++) {
        const x = 16 + i * 52, h = 76 + (i % 2) * 8, top = 140 - h, burnt = i === 3;
        // 門框陰影與外框
        g.fillStyle = burnt ? '#120a08' : '#3a1014'; g.fillRect(x - 3, top - 2, 38, h + 2);
        // 雙扇雕花門板
        g.fillStyle = burnt ? '#221610' : '#782226'; g.fillRect(x + 1, top + 2, 30, h - 2);
        g.fillStyle = burnt ? '#2e1e16' : '#963034'; g.fillRect(x + 2, top + 3, 13, h - 4);
        // 門板上下浮雕方框與門縫
        g.fillStyle = burnt ? '#160e0a' : '#58181c';
        g.fillRect(x + 4, top + 8, 9, 22); g.fillRect(x + 19, top + 8, 9, 22);
        g.fillRect(x + 4, top + 40, 9, 26); g.fillRect(x + 19, top + 40, 9, 26);
        g.fillStyle = burnt ? '#0a0604' : '#2c0a0c'; g.fillRect(x + 15, top + 2, 2, h - 2);
        // 門頂翹角琉璃小飛簷
        P.roof(g, x + 16, top - 1, 48, 10, { c: burnt ? '#2a201c' : '#54303c', gold: burnt ? '#4a3a2c' : '#e0b04c', ridge: 26, lift: 4, pearl: false });
        if (burnt) {
          // 燒焦裂口、悶燒餘燼與微煙
          P.ditherGlow(g, x + 16, top + (h >> 1), 20, '#ff5c20', 0.42);
          g.fillStyle = '#0c0604'; g.fillRect(x + 8, top + 20, 14, 24);
          for (let k = 0; k < 22; k++) {
            const ex = Math.round(x + 3 + R() * 26), ey = Math.round(top + 6 + R() * (h - 10));
            g.fillStyle = k % 3 === 0 ? '#ff9830' : k % 3 === 1 ? '#e84414' : '#4a2010';
            g.fillRect(ex, ey, 2, 1);
          }
        } else {
          // 鎏金門釘與雙環獸首門環
          for (const dy of [top + 12, top + 24, top + 56]) {
            g.fillStyle = '#e8c058';
            g.fillRect(x + 6, dy, 1, 1); g.fillRect(x + 10, dy, 1, 1);
            g.fillRect(x + 21, dy, 1, 1); g.fillRect(x + 25, dy, 1, 1);
          }
          g.fillStyle = '#f0cc64'; g.fillRect(x + 10, top + (h >> 1), 3, 3); g.fillRect(x + 19, top + (h >> 1), 3, 3);
          g.fillStyle = '#5c1a1c'; g.fillRect(x + 11, top + (h >> 1) + 1, 1, 1); g.fillRect(x + 20, top + (h >> 1) + 1, 1, 1);
          for (const lx of [x - 6, x + 38]) if (lx > 4 && lx < 314 && (i !== 2 || lx < x) && (i !== 4 || lx > x)) P.lantern(g, lx, top + 14, '#f0a838', true);
        }
      }
      P.ground(g, 140, '#1a142a', '#2c2242', R, 110, 'stone');
      return { L: [{ x: 54, y: 78, c: '#ffb040', r: 12 }, { x: 188, y: 100, c: '#ff5824', r: 16 }, { x: 270, y: 70, c: '#ffb040', r: 12 }], fx: ['sparkles', 'dust'] };
    },

    // 終局迴廊・長桌宴席（原 OLD -> 全新精繪）：朱漆華堂、燈火長串、無盡錦緞盛宴滿桌佳餚
    jl2(g, R) {
      P.ditherGrad(g, 0, 142, ['#100812', '#221020', '#381a2c', '#4a2234']);
      // 後牆雕花木屏風隔扇紋理
      for (let x = 8; x < 320; x += 28) {
        g.fillStyle = '#28121e'; g.fillRect(x, 14, 22, 102);
        g.fillStyle = '#482030'; g.fillRect(x + 2, 18, 18, 94);
        g.fillStyle = '#301422'; g.fillRect(x + 5, 24, 12, 40); g.fillRect(x + 5, 70, 12, 36);
      }
      // 四根朱紅金紋大柱
      for (const px of [30, 110, 210, 290]) {
        P.pillar(g, px, 146, 12, 146, '#642428');
        g.fillStyle = '#d4a64a'; g.fillRect(px - 6, 22, 12, 2);
      }
      // 懸掛華堂的暖紅燈籠串
      const L = [{ x: 160, y: 108, c: '#ffa050', r: 32 }];
      for (let x = 22; x < 312; x += 38) {
        const ly = 36 + ((x * 7) % 12);
        g.fillStyle = '#281410'; g.fillRect(x, 0, 1, ly - 5);
        P.ditherGlow(g, x, ly, 16, '#ff9048', 0.38);
        P.lantern(g, x, ly, x % 76 === 22 ? '#f05438' : '#f4a838', true);
        if (x === 60 || x === 250) L.push({ x, y: ly, c: '#ff8848', r: 14 });
      }
      // 華麗無盡宴席長桌（紅金錦緞桌巾＋精繪熱騰騰佳餚碗盤＋酒壺燭台）
      P.ditherGlow(g, 160, 108, 66, '#ffa44c', 0.36);
      g.fillStyle = '#5c301c'; g.fillRect(0, 116, 320, 6);
      g.fillStyle = '#8a5030'; g.fillRect(0, 116, 320, 2);
      // 垂掛刺繡桌布
      g.fillStyle = '#6e1c24'; g.fillRect(0, 122, 320, 18);
      g.fillStyle = '#e0b44e'; g.fillRect(0, 122, 320, 2); g.fillRect(0, 138, 320, 2);
      for (let x = 10; x < 320; x += 24) { g.fillStyle = '#8c2832'; g.fillRect(x, 125, 14, 12); g.fillStyle = '#cfa244'; g.fillRect(x + 5, 128, 4, 6); }
      // 滿桌佳餚（青瓷大碗、紅燒肉、蒸魚、熱湯砂鍋、金燭台、酒壺）
      for (let i = 0; i < 16; i++) {
        const dx = 10 + i * 20;
        if (i % 4 === 2) {
          // 鎏金燭台
          g.fillStyle = '#c89c40'; g.fillRect(dx + 2, 108, 4, 8); g.fillRect(dx, 115, 8, 1);
          g.fillStyle = '#f8f0dc'; g.fillRect(dx + 3, 103, 2, 5);
          g.fillStyle = '#ffe870'; g.fillRect(dx + 3, 100, 2, 3);
        } else if (i % 4 === 0) {
          // 熱氣騰騰砂鍋湯
          g.fillStyle = '#6c3c24'; g.fillRect(dx, 109, 12, 7);
          g.fillStyle = '#f4d484'; g.fillRect(dx + 2, 108, 8, 2);
          g.fillStyle = 'rgba(255,248,236,0.45)'; g.fillRect(dx + 4, 103, 1, 4); g.fillRect(dx + 7, 101, 1, 5);
        } else {
          // 瓷盤菜餚
          g.fillStyle = '#e8eef4'; g.fillRect(dx, 113, 11, 3);
          g.fillStyle = i % 3 === 0 ? '#d84a34' : i % 3 === 1 ? '#64b054' : '#e8a840';
          g.fillRect(dx + 1, 110, 9, 3);
          g.fillStyle = '#fff6dc'; g.fillRect(dx + 3, 109, 4, 1);
        }
      }
      P.ground(g, 140, '#1a0e16', '#2a1824', R, 110, 'stone');
      return { L, fx: ['lights', 'dust'] };
    },

    // 終局迴廊・歲月帳房（原 OLD -> 全新精繪）：頂天立地千輪線裝書架、木梯、書庫盡頭微光窗與書堆
    jl3(g, R) {
      P.ditherGrad(g, 0, 144, ['#080604', '#16100a', '#2c2014']);
      P.bricks(g, 100, 0, 220, 144, '#3c2e22', { bw: 14, bh: 7, seed: 2, tone: (x) => -Math.abs(x - 160) * 0.002 });
      // 月洞門：書庫的盡頭，一排排書架往裡縮，最裡面是沒有顏色的光
      for (let y = 28; y < 144; y++) for (let x = 118; x < 203; x++) { const dx = x - 160, dy = y - 80, r = Math.hypot(dx, dy), arch = r < 38 || (dy > 0 && Math.abs(dx) < 24 && y < 144); if (!arch) { if (r < 42) { g.fillStyle = r > 41 ? '#120c08' : r > 39.4 ? '#a8906c' : '#6a5438'; g.fillRect(x, y, 1, 1); } continue; } const k = Math.hypot(dx * 0.9, (y - 84) * 0.72); let t = 1 - k / 42 + (BAYER4[y & 3][x & 3] / 16 - 0.47) * 0.16; g.fillStyle = t > 0.78 ? '#f0f0ee' : t > 0.62 ? '#c4c4c4' : t > 0.46 ? '#909092' : t > 0.3 ? '#5e5c60' : t > 0.15 ? '#38343a' : '#1e1a1e'; if (Math.abs(dx) > 9) { const d = Math.abs(dx) - 9, sl = Math.floor((y - 84) / (0.2 + Math.abs(dx) / 38) / 8 + 40), e = ((y - 84) / (0.2 + Math.abs(dx) / 38) / 8 + 40) % 1; if (Math.floor(Math.sqrt(d) * 3) % 4 === 0 || e < 0.16) g.fillStyle = '#17131a'; else if (P.hash(Math.floor(Math.sqrt(d) * 5), sl, 3) > 0.5) g.fillStyle = t > 0.5 ? '#828084' : t > 0.25 ? '#48444c' : '#241f28'; } g.fillRect(x, y, 1, 1); }
      P.ditherGlow(g, 160, 84, 46, '#e8e8f0', 0.3);
      P.bookRack(g, 0, 56, 2, 146, '#5c3c22', 1); P.bookRack(g, 60, 116, 10, 144, '#553820', 2); P.bookRack(g, 204, 260, 10, 144, '#553820', 3); P.bookRack(g, 264, 320, 2, 146, '#5c3c22', 4);
      for (const s of [-1, 1]) { BGX.line(g, 238 + s * 7, 148, 246 + s * 5, 14, '#3c2614', 3); BGX.line(g, 238 + s * 7, 148, 246 + s * 5, 14, '#96683c', 1); } for (let y = 24; y < 146; y += 10) { const x = Math.round(246 - (y - 14) * 8 / 134); g.fillStyle = '#a8784a'; g.fillRect(x - 5, y, 12, 1); g.fillStyle = '#4c301a'; g.fillRect(x - 5, y + 1, 12, 1); }   // 木梯
      P.ditherGrad(g, 144, 180, ['#382616', '#24180e', '#120c08']);
      P.paving(g, 145, '#2a1c12', { line: '#0c0806', hi: '#4a3420', rowH: 11, tileW: 70, seed: 8 });   // 木地板，板縫往月洞門收
      for (let y = 144; y < 180; y++) { const w = 22 + (y - 144) * 0.9; for (let i = -w; i < w; i++) if ((1 - Math.abs(i) / w) * (1 - (y - 144) / 44) * 9 > BAYER4[y & 3][Math.round(160 + i) & 3]) { g.fillStyle = '#8a8680'; g.fillRect(Math.round(160 + i), y, 1, 1); } }   // 門裡的光落在地上
      for (const [bx, by, n] of [[30, 168, 5], [92, 160, 3], [214, 162, 4], [284, 170, 5]]) { g.fillStyle = '#0a0604'; g.fillRect(bx - 1, by + 3, 19, 2); for (let k = 0; k < n; k++) { const c = ['#6e5226', '#782e24', '#2e5266'][k % 3], ox = (k % 2) * 2; g.fillStyle = c; g.fillRect(bx + ox, by - k * 4, 16, 4); g.fillStyle = '#e4d8bc'; g.fillRect(bx + ox + 1, by - k * 4 + 1, 15, 2); g.fillStyle = P.shade(c, 0.3); g.fillRect(bx + ox, by - k * 4, 16, 1); } }
      for (const [x, y] of [[124, 170], [252, 174]]) { g.fillStyle = '#e4d8bc'; g.fillRect(x, y, 22, 5); g.fillStyle = '#f8f0d8'; g.fillRect(x, y, 22, 1); g.fillStyle = '#7c2e24'; g.fillRect(x - 2, y - 1, 2, 7); g.fillRect(x + 22, y - 1, 2, 7); }   // 攤開的卷軸，上面沒有字
      g.fillStyle = '#2a1a10'; g.fillRect(160, 0, 1, 54); P.ditherGlow(g, 160, 60, 42, '#ffd478', 0.42); P.lantern(g, 160, 60, '#f4bc48', true);
      return { L: [{ x: 160, y: 60, c: '#ffd478', r: 26 }], fx: ['dust'] };
    },

    // 終局迴廊・無人之棧（原 OLD -> 全新精繪）：月光斜照的靜謐空蕩雲來客棧、窗欞銀暉、更漏櫃檯與空茶桌
    jl4(g, R) {
      P.ditherGrad(g, 0, 144, ['#121620', '#1c2230', '#262c3c']);
      // 牆面木鑲板與橫樑
      g.fillStyle = '#261e18'; g.fillRect(0, 26, 320, 7);
      g.fillStyle = '#3c3024'; g.fillRect(0, 26, 320, 2);
      g.fillStyle = '#1c1816'; g.fillRect(0, 108, 320, 36);
      g.fillStyle = '#362c22'; g.fillRect(0, 106, 320, 2);
      for (const px of [12, 134, 246, 308]) P.pillar(g, px, 146, 9, 120, '#3a2c22');
      // 兩扇古色雕花木格子窗（窗外冷月清輝與遠山剪影）
      for (const wx of [48, 164]) {
        g.fillStyle = '#281e16'; g.fillRect(wx - 2, 44, 52, 42);
        P.ditherGrad(g, 46, 84, ['#0c1428', '#1a2846', '#283c60']);
        // 只保留窗洞範圍（用牆色切邊）
        g.fillStyle = '#1e2432'; g.fillRect(0, 46, wx, 38); g.fillRect(wx + 48, 46, 320 - (wx + 48), 38);
      }
      // 重繪兩扇窗內月景與窗欞（左窗見明月，右窗見星雲遠山）
      for (const wx of [48, 164]) {
        for (let y = 46; y < 84; y++) {
          g.fillStyle = P.mix('#0c1428', '#2a3e64', (y - 46) / 38);
          g.fillRect(wx, y, 48, 1);
        }
        if (wx === 48) {
          BGX.disc(g, wx + 34, 56, 5, '#eaf0fc');
        } else {
          for (const [sx, sy] of [[8, 52], [18, 49], [31, 54], [40, 50], [26, 60]]) {
            g.fillStyle = '#dce6ff'; g.fillRect(wx + sx, sy, 1, 1);
          }
          g.fillStyle = '#384e78'; g.fillRect(wx + 10, 62, 22, 3); g.fillRect(wx + 14, 60, 14, 2);
        }
        // 窗外遠山微影
        for (let dx = 0; dx < 48; dx++) {
          const mh = Math.round(8 + Math.sin(dx * 0.22 + wx) * 4);
          g.fillStyle = '#16243c'; g.fillRect(wx + dx, 84 - mh, 1, mh);
        }
        // 傳統十字木窗欞
        g.fillStyle = '#382a20';
        g.fillRect(wx - 2, 44, 52, 2); g.fillRect(wx - 2, 84, 52, 2);
        g.fillRect(wx - 2, 44, 2, 42); g.fillRect(wx + 48, 44, 2, 42);
        g.fillRect(wx + 23, 46, 2, 38); g.fillRect(wx, 64, 48, 2);
        g.fillRect(wx + 11, 46, 1, 38); g.fillRect(wx + 36, 46, 1, 38);
        // 窗外斜灑入大堂的冷白月光束（像素抖動）
        g.save(); g.fillStyle = '#b4c8f0';
        for (let y = 48; y < 164; y++) {
          const shift = (y - 48) * 0.28, row = BAYER4[y & 3];
          g.globalAlpha = 0.08 * (1 - (y - 48) / 140);
          for (let dx = 0; dx < 46; dx++) {
            const px = Math.round(wx + dx + shift);
            if (px < 320 && 6 > row[px & 3]) g.fillRect(px, y, 1, 1);
          }
        }
        g.restore();
      }
      // 重繪壓在光束前的柱子與櫃檯
      for (const px of [12, 134, 246, 308]) P.pillar(g, px, 146, 9, 120, '#3a2c22');
      // 寂靜空木地板
      P.ditherGrad(g, 144, 180, ['#221e20', '#1a1618', '#121012']);
      for (let y = 148; y < 180; y += 7) { g.fillStyle = '#100e10'; g.fillRect(0, y, 320, 1); }
      // 右側空蕩櫃檯與台上一只孤零零的青銅更漏＋帳簿
      g.fillStyle = '#36261a'; g.fillRect(250, 98, 60, 48);
      g.fillStyle = '#5a422e'; g.fillRect(248, 96, 64, 4);
      g.fillStyle = '#785a40'; g.fillRect(248, 96, 64, 1);
      g.fillStyle = '#241810'; g.fillRect(256, 104, 48, 34);
      // 櫃檯上的更漏與未翻開的帳簿
      g.fillStyle = '#9e7e44'; g.fillRect(264, 86, 8, 10); g.fillStyle = '#d4b468'; g.fillRect(265, 86, 6, 2);
      g.fillStyle = '#8890a4'; g.fillRect(280, 93, 12, 3);
      // 三張空蕩木桌、長凳與孤單的白瓷茶碗
      for (const tx of [36, 106, 176]) {
        g.fillStyle = '#5c4430'; g.fillRect(tx, 120, 38, 4);
        g.fillStyle = '#7a5c42'; g.fillRect(tx, 120, 38, 1);
        g.fillStyle = '#342418'; g.fillRect(tx + 3, 124, 3, 22); g.fillRect(tx + 32, 124, 3, 22);
        g.fillStyle = '#3c2a1c'; g.fillRect(tx - 10, 132, 8, 12); g.fillRect(tx + 40, 132, 8, 12);
        g.fillStyle = '#543c2a'; g.fillRect(tx - 11, 131, 10, 2); g.fillRect(tx + 39, 131, 10, 2);
        // 桌上冷掉的白瓷茶碗與茶壺
        g.fillStyle = '#ccd4e2'; g.fillRect(tx + 14, 117, 6, 3); g.fillRect(tx + 22, 118, 3, 2);
      }
      // 三盞未點亮的暗灰紙燈籠
      for (const lx of [34, 148, 274]) {
        g.fillStyle = '#261e1a'; g.fillRect(lx, 33, 1, 10);
        g.fillStyle = '#3e404c'; g.fillRect(lx - 3, 43, 7, 8);
        g.fillStyle = '#545868'; g.fillRect(lx - 2, 44, 4, 6);
      }
      return { L: [{ x: 82, y: 58, c: '#a8bce0', r: 18 }, { x: 198, y: 58, c: '#a8bce0', r: 18 }], fx: ['dust'] };
    },

    // 漏刻長廊：暮紫雲海仙山、雕欄白玉長廊、木架多級滴水銅漏壺與飛簷廊頂
    yq2b(g, R) {
      P.ditherGrad(g, 0, 140, ['#12102e', '#2e2654', '#584476', '#8a688c']);
      P.stars(g, R, 42, 68, '#ece4ff');
      P.peaks(g, R, 136, 36, '#362c58', { lit: '#625088', dark: '#20183c', mist: '#d8c8e8', mistH: 14, mistA: 0.42, count: 5 });
      P.ditherGlow(g, 160, 96, 56, '#ffe0a0', 0.32);
      P.cloudSea(g, R, 148, 34, '#ece4f4', '#c4bad8', '#7a709c');
      // 長廊白玉石地（加磚縫透視）與後側雕花玉欄
      for (let rx = 8; rx < 320; rx += 14) { g.fillStyle = '#dcd4c4'; g.fillRect(rx, 118, 2, 14); }
      g.fillStyle = '#ece4d4'; g.fillRect(0, 118, 320, 2);
      P.terrace(g, 132, '#c4b8a8', { hz: 84, y1: 173, rowH: 16, tileW: 60 });   // 長廊的石地一路鋪到畫面前面
      for (const px of [20, 90, 160, 230, 300]) {
        P.pillar(g, px, 134, 10, 112, '#be3a2a');
        g.fillStyle = '#e8ba50'; g.fillRect(px - 7, 25, 14, 3);
      }
      // 長廊重簷與金邊雕樑
      g.fillStyle = '#2a1c16'; g.fillRect(0, 6, 320, 6);
      g.fillStyle = '#3a2a20'; g.fillRect(0, 12, 320, 10);
      g.fillStyle = '#e8ba50'; g.fillRect(0, 22, 320, 3); g.fillRect(0, 12, 320, 1);
      const L = [];
      // 四座立在長廊上的落地多級銅漏壺（有木架支撐，不再憑空漂浮！）
      for (const x of [55, 125, 195, 265]) {
        // 木架底座與階梯立柱
        BGX.r(g, x - 14, 128, 28, 4, '#5a3a24');
        BGX.r(g, x - 11, 52, 2, 76, '#6e482c');
        BGX.r(g, x + 9, 76, 2, 52, '#6e482c');
        BGX.r(g, x - 11, 66, 20, 2, '#6e482c');
        BGX.r(g, x - 11, 94, 22, 2, '#6e482c');
        // 上層日天壺
        BGX.r(g, x - 12, 52, 16, 12, '#be8c3e'); BGX.r(g, x - 13, 52, 18, 2, '#ecc468'); BGX.r(g, x + 4, 58, 5, 1, '#be8c3e');
        // 中層夜天壺（接住上層水滴）
        BGX.r(g, x - 4, 78, 14, 12, '#ae7c34'); BGX.r(g, x - 5, 78, 16, 2, '#e2b258'); BGX.r(g, x - 8, 84, 4, 1, '#ae7c34');
        // 下層受水壺與刻箭（穩穩放在木座上）
        BGX.r(g, x - 10, 104, 18, 24, '#9e7434'); BGX.r(g, x - 11, 104, 20, 2, '#d0a250');
        BGX.r(g, x - 2, 92, 2, 14, '#f0e2b8'); // 浮箭
        // 滴落水線（精準對準下一層壺口）
        for (const y of [61, 67, 73]) BGX.r(g, x + 7, y, 1, 3, '#a4dcff');
        for (const y of [87, 93, 99]) BGX.r(g, x - 7, y, 1, 3, '#a4dcff');
        L.push({ x, y: 100, c: '#ffe0a0', r: 9 });
      }
      return { L, fx: ['sparkles', 'drips'] };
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
      P.pine(g, 12, 78, 26, '#24424c'); P.pine(g, 306, 78, 28, '#24424c');
      // 從崖壁垂下、斷在半空的鎖妖鐵鏈
      for (const [cx, a, b] of [[76, 84, 150], [246, 82, 142]]) for (let y = a; y < b; y += 6) { const x = Math.round(cx + Math.sin(y * 0.06) * 4), o = ((y - a) / 6) & 1; g.fillStyle = '#7488a8'; if (o) g.fillRect(x, y, 2, 6); else { g.fillRect(x - 1, y, 4, 1); g.fillRect(x - 1, y + 5, 4, 1); g.fillRect(x - 1, y, 1, 6); g.fillRect(x + 2, y, 1, 6); } g.fillStyle = '#c4d4ea'; g.fillRect(x - (o ? 0 : 1), y, 1, 3); }
      // 懸在裂谷中央的靈劍陣，正中一把最大
      for (const [sx, sy, sh, tilt] of [[116, 58, 17, -2], [138, 40, 20, 1], [184, 44, 18, -1], [204, 60, 20, 2], [128, 114, 19, 2], [194, 118, 18, -2], [144, 146, 16, -1], [180, 148, 15, 1]]) { P.ditherGlow(g, sx, sy - (sh >> 1), 9, '#98dcff', 0.28); P.sword(g, sx, sy, sh, '#d8f0ff', tilt); }
      P.pxRing(g, 160, 124, 30, 7, 0, '#6cc8f4'); P.pxRing(g, 160, 124, 22, 5, 0, '#b8ecff'); P.jian(g, 160, 50, 126, 9, { c: '#cce4fa', rune: '#50c0ff', tassel: 18 });
      return { L: [{ x: 160, y: 106, c: '#a0e0ff', r: 26 }], fx: ['wisps', 'sparkles'] };
    },

    // 斷劍之底、中軍帳、斷岸盡頭：深層頭目的地盤，畫法在 js/art-09.js 的 Lair201
    j5(g, R) { return Lair201.j5(g, R); },
    h5(g, R) { return Lair201.h5(g, R); },
    x5(g, R) { return Lair201.x5(g, R); },

    // 沙漏之心：星穹雲霧、古韻雕門、璀璨輪迴沙漏與星砂
    jl5(g, R) {
      P.ditherGrad(g, 0, 152, ['#04030c', '#0e0a20', '#1c1438', '#2a1e4c']);
      P.milkyWay(g, R, 10, 146, 310, 18, 24, '#5a4898', '#f0e4ff');
      P.stars(g, R, 120, 148, '#e8e0ff', '#ffe8a8');
      P.peaks(g, R, 148, 22, '#181030', { lit: '#302258', dark: '#0c081a', mist: '#6e5ca4', mistH: 10, mistA: 0.3, count: 5 });
      // v58：門框和沙漏移到右邊，守護靈、蝕歲龍都站在沙漏前（位置見 HG58）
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
      P.ground(g, 150, '#120c1c', '#221832', R, 70);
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

    // 偃師地宮・機關迴廊：青銅石砌拱廊、多層嚙合齒輪組、鉚接蒸汽銅管、幽青靈燈、機關石板道
    y1(g, R) {
      // 1. 深邃石磚底牆與青銅飾帶
      P.masonryWall(g, R, 0, 134, '#36271a', { bh: 11, bw: 26, specks: 95, trimY: [10, 126] });
      // 2. 兩座深凹拱門壁龕（露出內部幽暗齒輪機械腔）
      for (const ax of [88, 232]) {
        g.fillStyle = '#18100a'; g.fillRect(ax - 24, 34, 48, 92);
        BGX.disc(g, ax, 36, 24, '#18100a');
        // 拱券石框邊
        for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) {
          const rx = Math.round(ax + Math.cos(a) * 25), ry = Math.round(36 + Math.sin(a) * 25);
          g.fillStyle = '#5c4428'; g.fillRect(rx - 1, ry - 1, 3, 3);
          g.fillStyle = '#927042'; g.fillRect(rx - 1, ry - 1, 1, 1);
        }
        g.fillStyle = '#4e3822'; g.fillRect(ax - 26, 36, 3, 90); g.fillRect(ax + 23, 36, 3, 90);
        g.fillStyle = '#7e5e36'; g.fillRect(ax - 25, 36, 1, 90); g.fillRect(ax + 24, 36, 1, 90);
        // 壁龕內鐵鏈與深處暗齒輪
        P.chain(g, ax - 12, 16, 122, '#5a4a38');
        P.chain(g, ax + 12, 16, 122, '#4e4032');
      }
      // 3. 背景深層暗鐵大齒輪（露出半截營造機械深度）
      P.gear(g, 88, 72, 20, '#4c3a28', { teeth: 14, spokes: 5, shadow: false, rot: 0.2 });
      P.gear(g, 232, 66, 22, '#483828', { teeth: 16, spokes: 6, shadow: false, rot: 0.4 });
      P.gear(g, 162, 24, 17, '#5a442a', { teeth: 12, spokes: 4, rot: 0.15 });
      // 4. 鉚接銅管與紅色閥門（橫向＋縱向連通）
      P.pipe(g, 0, 22, 320, 22, 5, '#6c502e', { jointStep: 42, valveAt: 132 });
      P.pipe(g, 0, 108, 320, 108, 6, '#7c5c34', { jointStep: 38, valveAt: 184 });
      P.pipe(g, 152, 22, 152, 108, 4, '#644a2c', { jointStep: 26 });
      // 5. 前景精密嚙合齒輪組（左側三連齒輪、右側三連齒輪）
      // 左側嚙合組
      P.gear(g, 36, 52, 21, '#9e763c', { teeth: 14, spokes: 6, verdigris: true, rot: 0.1 });
      P.gear(g, 67, 79, 13, '#b88c48', { teeth: 10, spokes: 4, rot: 0.45, core: '#4ce8f8' });
      P.gear(g, 18, 92, 12, '#785a34', { teeth: 10, holes: 'holes', rot: 0.22 });
      // 右側嚙合組
      P.gear(g, 272, 48, 24, '#a67c40', { teeth: 16, spokes: 6, verdigris: true, rot: 0.25 });
      P.gear(g, 298, 86, 14, '#c0944c', { teeth: 11, spokes: 5, rot: 0.08 });
      P.gear(g, 242, 84, 11, '#7c5c34', { teeth: 9, spokes: 4, core: '#4ce8f8', rot: 0.3 });
      // 中央小擒縱齒輪
      P.gear(g, 162, 50, 10, '#b48844', { teeth: 9, spokes: 4, rot: 0.5 });
      // 6. 青銅壁燈架與幽青靈燈
      for (const lx of [118, 202]) {
        g.fillStyle = '#3a2818'; g.fillRect(lx - 4, 62, 9, 3); g.fillRect(lx - 1, 65, 3, 5);
        g.fillStyle = '#b48844'; g.fillRect(lx - 3, 62, 7, 1);
        P.ditherGlow(g, lx, 72, 26, '#48e8f8', 0.42);
        P.lantern(g, lx, 72, '#34d0e4', true);
      }
      // 7. 迴廊石板地與青銅機關軌道、踩踏石板縫
      P.ditherGrad(g, 132, 180, ['#2c2016', '#241a12', '#1c140e', '#160f0a']);
      // 透視地磚橫線與縱線
      for (const fy of [134, 141, 150, 161, 173]) {
        g.fillStyle = '#120c08'; g.fillRect(0, fy, 320, 1);
        g.fillStyle = '#483422'; g.fillRect(0, fy + 1, 320, 1);
      }
      for (let i = -4; i <= 4; i++) {
        const x0 = 160 + i * 24, x1 = 160 + i * 48;
        BGX.line(g, x0, 134, x1, 180, '#160e0a');
      }
      // 青銅嵌軌與鉚釘
      g.fillStyle = '#6c502c'; g.fillRect(0, 146, 320, 2); g.fillRect(0, 165, 320, 2);
      g.fillStyle = '#b88e4a'; g.fillRect(0, 146, 320, 1); g.fillRect(0, 165, 320, 1);
      for (let x = 8; x < 320; x += 20) {
        g.fillStyle = '#48e0f0'; g.fillRect(x, 147, 2, 1);
        g.fillStyle = '#e0bc68'; g.fillRect(x + 10, 165, 2, 1);
      }
      // 8. 邊緣前景石柱微框（不擋人物）
      P.pillar(g, 5, 136, 10, 136, '#5c4226');
      P.pillar(g, 315, 136, 10, 136, '#5c4226');
      return { L: [{ x: 118, y: 72, c: '#60e8f8', r: 14 }, { x: 202, y: 72, c: '#60e8f8', r: 14 }], fx: ['dust'] };
    },

    // 偃師地宮・齒輪大殿：穹頂巨輪天機陣、青銅柱廊、四尊機關銅人、暖焰銅鼎火盆
    y2(g, R) {
      // 1. 宏偉幽深大殿穹壁與青銅立肋
      P.ditherGrad(g, 0, 140, ['#100a06', '#1c120a', '#2c1d10', '#3a2614']);
      // 遠壁：大塊石磚和青銅立肋
      P.bricks(g, 0, 0, 320, 140, '#2e2014', { bw: 26, bh: 13, seed: 5, tone: (x, y) => (y - 60) * 0.0006 });
      for (const rx of [68, 114, 206, 252]) {
        g.fillStyle = '#24180e'; g.fillRect(rx - 3, 0, 6, 140);
        g.fillStyle = '#48321c'; g.fillRect(rx - 2, 0, 1, 140);
      }
      // 2. 垂掛鐵鏈與配重銅錘
      for (const cx of [44, 110, 210, 276]) {
        P.chain(g, cx, 0, 110, '#6a5842');
        g.fillStyle = '#463420'; g.fillRect(cx - 3, 106, 7, 10);
        g.fillStyle = '#9e7840'; g.fillRect(cx - 2, 107, 5, 8);
        g.fillStyle = '#d4aa5a'; g.fillRect(cx - 2, 107, 2, 7);
      }
      // 3. 深層巨型背景暗齒輪
      P.gear(g, 114, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.3 });
      P.gear(g, 206, 72, 24, '#4e3820', { teeth: 16, spokes: 6, shadow: false, rot: 0.1 });
      // 4. 穹頂主齒輪天機組（中央52px雙環主輪＋左右嚙合副輪＋次級小輪）
      P.ditherGlow(g, 160, 28, 52, '#f0b858', 0.22);
      P.gear(g, 160, 26, 46, '#9c7238', { teeth: 24, toothLen: 5, spokes: 8, core: '#4ef0ff', verdigris: true, rot: 0.12 });
      // 左右嚙合大副輪
      P.gear(g, 82, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.38 });
      P.gear(g, 238, 42, 25, '#b68a44', { teeth: 16, toothLen: 4, spokes: 6, rot: 0.2 });
      // 下方傳動小齒輪
      P.gear(g, 52, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.15 });
      P.gear(g, 268, 76, 13, '#7e5e32', { teeth: 10, spokes: 4, rot: 0.5 });
      // 橫樑銅管
      P.pipe(g, 20, 96, 300, 96, 5, '#6c4e2c', { jointStep: 46 });
      // 5. 左右兩根雕花青銅巨柱
      for (const px of [18, 302]) {
        P.pillar(g, px, 142, 18, 142, '#6c4e2a');
        // 柱身青銅箍環與靈紋
        for (const by of [30, 68, 106]) {
          g.fillStyle = '#322010'; g.fillRect(px - 10, by, 20, 5);
          g.fillStyle = '#c89c4e'; g.fillRect(px - 10, by + 1, 20, 2);
          g.fillStyle = '#50e8f8'; g.fillRect(px - 4, by + 2, 8, 1);
        }
      }
      // 6. 大殿石板地面（帶中軸青銅儀軌與暖光倒影）
      P.ditherGrad(g, 138, 180, ['#342416', '#281c10', '#1e140c', '#160e08']);
      for (const fy of [140, 148, 158, 170]) {
        g.fillStyle = '#120c08'; g.fillRect(0, fy, 320, 1);
        g.fillStyle = '#4e3824'; g.fillRect(0, fy + 1, 320, 1);
      }
      for (let i = -4; i <= 4; i++) BGX.line(g, 160 + i * 26, 138, 160 + i * 52, 180, '#18100a');
      // 中央青銅圓陣嵌紋
      g.fillStyle = '#6c502c'; g.fillRect(118, 144, 84, 2); g.fillRect(108, 162, 104, 2);
      g.fillStyle = '#b48844'; g.fillRect(122, 144, 76, 1);
      // 7. 四尊精繪青銅機關銅人守衛
      P.automaton(g, 58, 146, '#9e7a44', { halberd: true });
      P.automaton(g, 98, 142, '#8c6a3a', { halberd: false });
      P.automaton(g, 222, 142, '#8c6a3a', { halberd: false });
      P.automaton(g, 262, 146, '#9e7a44', { halberd: true });
      // 8. 雙座三足銅火盆
      P.brazier(g, 136, 156); P.brazier(g, 184, 156);
      return { L: [{ x: 136, y: 138, c: '#ffb050', r: 16, flame: true }, { x: 184, y: 138, c: '#ffb050', r: 16, flame: true }, { x: 160, y: 26, c: '#60e8ff', r: 16 }], fx: ['embers', 'dust'] };
    },

    // 偃師地宮・千機水閘：石砌暗河引水渠、飛瀑水霧、雙層木銅大水車、傳動齒輪組與石岸暗渠
    y2b(g, R) {
      // 1. 潮濕青苔石磚地宮牆
      P.masonryWall(g, R, 0, 142, '#2c2218', { bh: 11, bw: 26, specks: 100, trimY: [14] });
      // 牆面水漬與青苔
      for (let i = 0; i < 24; i++) {
        const mx = Math.floor(R() * 316), my = 18 + Math.floor(R() * 116);
        g.fillStyle = R() < 0.5 ? '#26443a' : '#1c322c';
        g.fillRect(mx, my, 2 + Math.floor(R() * 4), 2 + Math.floor(R() * 5));
      }
      // 2. 深處水車拱槽（把水車襯托得更有立體景深）
      BGX.disc(g, 200, 92, 50, '#16110c');
      g.fillStyle = '#16110c'; g.fillRect(150, 92, 100, 56);
      // 拱槽石砌邊框
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.03) {
        const rx = Math.round(200 + Math.cos(a) * 51), ry = Math.round(92 + Math.sin(a) * 51);
        g.fillStyle = '#58442c'; g.fillRect(rx - 1, ry - 1, 3, 3);
      }
      // 3. 左上方暗河引水石渠＋青銅閘門與吊鏈
      g.fillStyle = '#1e1610'; g.fillRect(0, 32, 152, 18);
      g.fillStyle = '#5a442a'; g.fillRect(0, 34, 152, 13);
      g.fillStyle = '#8e6e42'; g.fillRect(0, 34, 152, 2);
      g.fillStyle = '#3a2a1a'; g.fillRect(0, 45, 152, 2);
      // 渠內流動暗河水
      g.fillStyle = '#246684'; g.fillRect(0, 38, 148, 6);
      g.fillStyle = '#54a8c8'; g.fillRect(0, 38, 148, 2);
      for (let x = 6; x < 144; x += 14) { g.fillStyle = '#b4ecff'; g.fillRect(x, 39, 6, 1); }
      // 閘門鐵柵與吊鏈
      P.chain(g, 132, 0, 34, '#7a6850');
      g.fillStyle = '#3c3024'; g.fillRect(126, 26, 12, 16);
      for (let gx = 128; gx <= 136; gx += 3) { g.fillStyle = '#8e744c'; g.fillRect(gx, 27, 1, 14); }
      // 4. 傳動齒輪組（與大水車連動並輸送動力到右側）
      P.pipe(g, 0, 120, 128, 120, 5, '#684e2e', { jointStep: 36, valveAt: 84 });
      P.pipe(g, 254, 118, 320, 118, 5, '#684e2e', { jointStep: 32 });
      P.gear(g, 58, 92, 16, '#8e6a38', { teeth: 12, spokes: 5, verdigris: true, rot: 0.2 });
      P.gear(g, 28, 106, 10, '#725630', { teeth: 9, spokes: 4, rot: 0.5 });
      P.gear(g, 276, 44, 21, '#a47c40', { teeth: 15, spokes: 6, verdigris: true, rot: 0.14 });
      P.gear(g, 299, 80, 13, '#bc924c', { teeth: 10, spokes: 4, rot: 0.42 });
      P.gear(g, 262, 88, 11, '#7a5c32', { teeth: 9, spokes: 4, rot: 0.1 });
      // 5. 雙層木銅大水車
      P.waterwheel(g, 200, 92, 44);
      P.ditherGlow(g, 200, 92, 20, '#48f0ff', 0.4);
      // 6. 傾瀉而下的白練瀑布（沖刷水車左側葉片＋水花霧氣）
      for (let y = 40; y < 144; y++) {
        const w = 11 + Math.round(Math.sin(y * 0.25) * 1.2);
        const lx = 142;
        g.fillStyle = '#287294'; g.fillRect(lx, y, w, 1);
        g.fillStyle = '#4ea6c8'; g.fillRect(lx + 1, y, w - 2, 1);
        if ((y + 1) % 3 !== 0) { g.fillStyle = '#8ad8f4'; g.fillRect(lx + 2, y, 3, 1); g.fillRect(lx + 7, y, 2, 1); }
        if (y % 4 === 0) { g.fillStyle = '#e0faff'; g.fillRect(lx + 3, y, 2, 2); }
      }
      // 瀑布底端水霧與飛沫（含撞擊水車葉片的飛濺水花）
      P.ditherGlow(g, 148, 142, 20, '#c0f4ff', 0.42);
      for (const [sx, sy] of [[154, 78], [156, 86], [153, 98], [158, 108], [152, 118], [156, 126]]) {
        g.fillStyle = '#d8f8ff'; g.fillRect(sx, sy, 2, 1);
        g.fillStyle = '#8ad8f4'; g.fillRect(sx + 2, sy + 1, 2, 1);
      }
      // 7. 幽青靈燈
      for (const lx of [36, 98]) {
        g.fillStyle = '#3a2818'; g.fillRect(lx - 3, 60, 7, 2);
        P.ditherGlow(g, lx, 68, 24, '#44e6f8', 0.4);
        P.lantern(g, lx, 68, '#38d2e6', true);
      }
      // 8. 石岸走道與前景流動暗渠（含水波倒影）
      g.fillStyle = '#785a36'; g.fillRect(0, 138, 320, 2); g.fillStyle = '#b48a4c'; g.fillRect(0, 138, 320, 1);
      P.water(g, R, 140, 151, '#1e526e', '#0e2c3e', 90, '#b8f0ff');
      // 飛濺白沫
      for (let i = 0; i < 24; i++) {
        g.fillStyle = i % 2 ? '#e6fbff' : '#8cdcf8';
        g.fillRect(Math.round(126 + R() * 48), Math.round(139 + R() * 9), 2, 1);
      }
      g.fillStyle = '#4c3620'; g.fillRect(0, 151, 320, 29); P.paving(g, 151, '#4c3620', { hz: 102, rowH: 13, tileW: 58, line: '#241810', hi: '#6a4e2e', moss: '#34523e' });   // 渠邊的石板走道
      g.fillStyle = '#8a683c'; g.fillRect(0, 151, 320, 1); g.fillStyle = '#2a1c12'; g.fillRect(0, 152, 320, 1);
      return { L: [{ x: 36, y: 68, c: '#60e8f8', r: 12 }, { x: 98, y: 68, c: '#60e8f8', r: 12 }, { x: 200, y: 92, c: '#48f0ff', r: 16 }], fx: ['drips', 'dust'] };
    },

    // 偃師地宮・偃師工坊：掛滿機關圖紙的匠師秘室、半成品銅人工作台、熾火鍛爐與懸浮天機靈核
    y3(g, R) {
      // 1. 磚木工坊牆與頂部橫樑
      P.bricks(g, 0, 0, 320, 140, '#3c2a1c', { bw: 22, bh: 10, seed: 8, tone: (x, y) => -Math.abs(x - 170) * 0.0005 }); g.fillStyle = '#20140c'; g.fillRect(0, 14, 320, 5); g.fillStyle = '#7a5434'; g.fillRect(0, 13, 320, 2);
      // 兩根木樑支撐柱
      P.pillar(g, 14, 142, 10, 142, '#5a3a22');
      P.pillar(g, 306, 142, 10, 142, '#5a3a22');
      // 牆上內嵌小型壁掛齒輪鐘組
      P.gear(g, 160, 44, 14, '#7a5a30', { teeth: 12, spokes: 4, rot: 0.2 });
      P.gear(g, 180, 56, 8, '#9a723a', { teeth: 8, spokes: 4, rot: 0.5 });
      P.pipe(g, 200, 18, 310, 18, 4, '#664a2a', { jointStep: 36 });
      // 2. 掛滿機關圖紙的牆面（6張細緻卷軸，含齒輪／傀儡／木鳶線稿）
      const bpPos = [[28, 28, 28, 24], [64, 24, 30, 26], [102, 30, 26, 22], [192, 28, 28, 24], [228, 24, 30, 26], [266, 30, 26, 22]];
      bpPos.forEach(([bx, by, bw, bh], i) => P.blueprint(g, bx, by, bw, bh, i));
      // 3. 右側的煉器爐：半人高的三足大銅爐坐在石座上，爐口的火往上竄，左邊接風箱
      P.bricks(g, 212, 136, 292, 146, '#5a463a', { bw: 13, bh: 5, seed: 3 }); g.fillStyle = '#9a7c64'; g.fillRect(210, 135, 84, 1);
      P.ditherGlow(g, 252, 112, 46, '#ff7a28', 0.5); P.fire(g, 252, 86, 40, 34);
      P.ding(g, 252, 136, 62, 66, '#7a5630', { glow: '#ffb040' });
      g.fillStyle = '#140806'; g.fillRect(236, 117, 31, 20); g.fillStyle = '#c89a4c'; g.fillRect(235, 116, 33, 1); g.fillRect(235, 116, 1, 21); g.fillRect(267, 116, 1, 21); P.fire(g, 252, 137, 28, 18);
      g.fillStyle = '#4a2e1c'; g.fillRect(292, 118, 22, 24); g.fillStyle = '#8a5c36'; g.fillRect(292, 118, 22, 2); for (let y = 123; y < 141; y += 5) { g.fillStyle = '#2c1a10'; g.fillRect(292, y, 22, 1); } g.fillStyle = '#c8a050'; g.fillRect(300, 126, 6, 6); g.fillStyle = '#3a2416'; g.fillRect(302, 128, 2, 2); g.fillStyle = '#6a4a2c'; g.fillRect(282, 128, 11, 4);   // 風箱
      // 爐旁的鐵砧和鎚子
      g.fillStyle = '#5a3a22'; g.fillRect(198, 138, 14, 8); g.fillStyle = '#3a3a42'; g.fillRect(195, 131, 19, 4); g.fillRect(200, 135, 9, 4); g.fillStyle = '#8c8e98'; g.fillRect(195, 131, 19, 1); g.fillStyle = '#a87844'; g.fillRect(200, 129, 12, 1); g.fillStyle = '#c4c8d0'; g.fillRect(198, 127, 4, 4);
      // 4. 中央懸浮天機靈核（純像素雙層青銅渾天環＋發光靈晶）
      P.ditherGlow(g, 160, 96, 34, '#44f0ff', 0.48);
      P.pxRing(g, 160, 96, 20, 7, 0.25, '#c89a4a');
      P.pxRing(g, 160, 96, 16, 16, 0, '#9e7438');
      P.pxRing(g, 160, 96, 7, 19, -0.2, '#f0cc78');
      BGX.disc(g, 160, 96, 6, '#28b8d8');
      BGX.disc(g, 160, 96, 4, '#6cf4ff');
      BGX.disc(g, 159, 95, 2, '#ecffff');
      // 底座靈台
      g.fillStyle = '#483420'; g.fillRect(146, 132, 28, 8);
      g.fillStyle = '#8c6838'; g.fillRect(148, 132, 24, 2);
      g.fillStyle = '#48e8f8'; g.fillRect(156, 135, 8, 2);
      // 5. 工坊石磚地板
      P.ditherGrad(g, 140, 180, ['#281d14', '#20160f', '#18100a']);
      for (const fy of [142, 152, 164]) { g.fillStyle = '#120c08'; g.fillRect(0, fy, 320, 1); g.fillStyle = '#3e2c1e'; g.fillRect(0, fy + 1, 320, 1); }
      // 6. 左側厚重匠師工作台＋半成品銅人＋工具零件
      g.fillStyle = '#362214'; g.fillRect(36, 132, 92, 7); // 桌面側厚
      g.fillStyle = '#6c4628'; g.fillRect(34, 128, 96, 5); // 桌面
      g.fillStyle = '#96663e'; g.fillRect(34, 128, 96, 1); // 桌面高光
      g.fillStyle = '#3c2616'; g.fillRect(40, 138, 6, 24); g.fillRect(118, 138, 6, 24);
      g.fillStyle = '#5a3a22'; g.fillRect(40, 138, 2, 24); g.fillRect(118, 138, 2, 24);
      g.fillStyle = '#321e10'; g.fillRect(46, 150, 72, 3); // 桌下橫檔
      // 台上半成品機關銅人
      P.automaton(g, 76, 128, '#a48048', { core: '#4ef0ff' });
      // 桌上零散小齒輪、捲軸、工具與小油燈
      P.gear(g, 48, 124, 6, '#b88e48', { teeth: 8, spokes: 4, shadow: false });
      g.fillStyle = '#d8c494'; g.fillRect(96, 124, 14, 4); // 攤開圖紙
      g.fillStyle = '#a89064'; g.fillRect(98, 125, 10, 1);
      g.fillStyle = '#8c94a0'; g.fillRect(58, 126, 8, 2); // 扳手工具
      P.lantern(g, 118, 122, '#f0a434', true);
      return { L: [{ x: 252, y: 126, c: '#ff8a34', r: 22, flame: true }, { x: 160, y: 96, c: '#48f0ff', r: 24 }, { x: 118, y: 122, c: '#ffc060', r: 10 }], fx: ['embers', 'sparkles'] };
    },

    // 偃師地宮(深層)・天樞機巢（同時用於 y5 深層王）：萬機天樞巨型核心、深淵齒輪壁、靈能導管
    y4(g, R) {
      // 1. 深邃幽暗的青銅深淵背景
      P.ditherGrad(g, 0, 148, ['#07070c', '#100e14', '#1a1410', '#261b12']);
      // 深處背景極巨暗鐵齒輪剪影（製造層層疊疊的機巢深淵感）
      P.gear(g, 28, 28, 38, '#2c241c', { teeth: 20, spokes: 6, shadow: false, rivets: false, rot: 0.1 });
      P.gear(g, 292, 32, 42, '#2c241c', { teeth: 22, spokes: 6, shadow: false, rivets: false, rot: 0.35 });
      P.gear(g, 100, 118, 32, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.2 });
      P.gear(g, 224, 118, 34, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.45 });
      // 垂直懸吊鎖鏈與深淵立柱
      for (const cx of [74, 114, 206, 246]) P.chain(g, cx, 0, 146, '#4c4034');
      // 2. 兩側靈能銅導管（管壁滲出幽藍能量線）
      P.pipe(g, 18, 0, 18, 148, 7, '#5a442c', { jointStep: 26 });
      P.pipe(g, 302, 0, 302, 148, 7, '#5a442c', { jointStep: 26 });
      for (let y = 10; y < 142; y += 14) {
        g.fillStyle = '#48f0ff'; g.fillRect(17, y, 2, 6); g.fillRect(301, y, 2, 6);
      }
      // 橫向天橋與齒輪架
      P.pipe(g, 0, 56, 108, 56, 5, '#6c502e', { jointStep: 30 });
      P.pipe(g, 212, 56, 320, 56, 5, '#6c502e', { jointStep: 30 });
      // 3. 左右中景精密嚙合齒輪群
      P.gear(g, 52, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.18 });
      P.gear(g, 84, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.4 });
      P.gear(g, 34, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.1 });
      P.gear(g, 268, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.32 });
      P.gear(g, 236, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.08 });
      P.gear(g, 286, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.42 });
      // 4. 中央「萬機天樞」巨型核心（雙重齒輪＋渾天靈環＋耀眼青藍天樞核）
      P.ditherGlow(g, 160, 74, 58, '#38d8ff', 0.44);
      P.ditherGlow(g, 160, 74, 30, '#a8faff', 0.52);
      P.gear(g, 160, 74, 42, '#7c5c2e', { teeth: 24, toothLen: 5, spokes: 8, rot: 0.06, verdigris: true });
      P.gear(g, 160, 74, 24, '#cca04e', { teeth: 16, toothLen: 3, spokes: 6, core: '#5cf4ff', rot: 0.25, shadow: false });
      // 天樞星環（純像素銳利雙交環）
      P.pxRing(g, 160, 74, 34, 11, 0.22, '#68f4ff');
      P.pxRing(g, 160, 74, 34, 11, -0.22, '#f2d078');
      BGX.disc(g, 160, 74, 7, '#2ad4f0');
      BGX.disc(g, 160, 74, 4, '#b8ffff');
      g.fillStyle = '#ffffff'; g.fillRect(159, 73, 2, 2);
      // 5. 黑曜石與青銅鑲嵌天樞祭台地板
      P.ditherGrad(g, 144, 180, ['#201a16', '#161212', '#0e0c10']);
      g.fillStyle = '#9e783c'; g.fillRect(0, 144, 320, 2);
      g.fillStyle = '#48341c'; g.fillRect(0, 146, 320, 2);
      // 地面發光靈能導軌
      for (const fy of [154, 168]) {
        g.fillStyle = '#2c2218'; g.fillRect(0, fy, 320, 2);
        for (let x = 14; x < 306; x += 28) { g.fillStyle = '#48e8f8'; g.fillRect(x, fy, 10, 1); }
      }
      for (let i = -3; i <= 3; i++) BGX.line(g, 160 + i * 28, 146, 160 + i * 56, 180, '#2c221a');
      return { L: [{ x: 160, y: 74, c: '#60f0ff', r: 30 }, { x: 84, y: 44, c: '#60e8ff', r: 12 }, { x: 236, y: 44, c: '#60e8ff', r: 12 }], fx: ['dust', 'sparkles'] };
    },

    // v58：天樞中樞（y5）——四周的齒輪都朝這裡轉，正中央的巨核不見了，只剩一座空著的圓台（萬機天樞站在上面）
    y5(g, R) {
      // 1. 深邃幽暗的青銅深淵背景
      P.ditherGrad(g, 0, 148, ['#07070c', '#100e14', '#1a1410', '#261b12']);
      // 深處背景極巨暗鐵齒輪剪影（製造層層疊疊的機巢深淵感）
      P.gear(g, 28, 28, 38, '#2c241c', { teeth: 20, spokes: 6, shadow: false, rivets: false, rot: 0.1 });
      P.gear(g, 292, 32, 42, '#2c241c', { teeth: 22, spokes: 6, shadow: false, rivets: false, rot: 0.35 });
      P.gear(g, 100, 118, 32, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.2 });
      P.gear(g, 224, 118, 34, '#282018', { teeth: 18, spokes: 6, shadow: false, rivets: false, rot: 0.45 });
      // 垂直懸吊鎖鏈與深淵立柱
      for (const cx of [74, 114, 206, 246]) P.chain(g, cx, 0, 146, '#4c4034');
      // 2. 兩側靈能銅導管（管壁滲出幽藍能量線）
      P.pipe(g, 18, 0, 18, 148, 7, '#5a442c', { jointStep: 26 });
      P.pipe(g, 302, 0, 302, 148, 7, '#5a442c', { jointStep: 26 });
      for (let y = 10; y < 142; y += 14) {
        g.fillStyle = '#48f0ff'; g.fillRect(17, y, 2, 6); g.fillRect(301, y, 2, 6);
      }
      // 橫向天橋與齒輪架
      P.pipe(g, 0, 56, 108, 56, 5, '#6c502e', { jointStep: 30 });
      P.pipe(g, 212, 56, 320, 56, 5, '#6c502e', { jointStep: 30 });
      // 3. 左右中景精密嚙合齒輪群
      P.gear(g, 52, 74, 24, '#8c6632', { teeth: 16, spokes: 6, verdigris: true, rot: 0.18 });
      P.gear(g, 84, 44, 13, '#b88e46', { teeth: 10, spokes: 4, core: '#4cf0ff', rot: 0.4 });
      P.gear(g, 34, 118, 16, '#74562e', { teeth: 12, holes: 'holes', rot: 0.1 });
      P.gear(g, 268, 74, 24, '#4a3820', { teeth: 16, spokes: 6, rot: 0.32, shadow: false });
      P.gear(g, 236, 44, 13, '#56422a', { teeth: 10, spokes: 4, rot: 0.08, shadow: false });
      P.gear(g, 286, 118, 16, '#3e2e1c', { teeth: 12, holes: 'holes', rot: 0.42, shadow: false });
      // 4. 中央：拆空的核心座，只剩一圈銅框和斷掉的導管
      P.gear(g, 132, 70, 34, '#3a2c1c', { teeth: 20, toothLen: 4, spokes: 0, rot: 0.06, shadow: false, rivets: false });
      BGX.disc(g, 132, 70, 24, '#120e10');
      P.pxRing(g, 132, 70, 26, 9, 0.18, '#4a3c24');
      // 5. 黑曜石與青銅鑲嵌天樞祭台地板
      P.ditherGrad(g, 144, 180, ['#201a16', '#161212', '#0e0c10']);
      g.fillStyle = '#9e783c'; g.fillRect(0, 144, 320, 2);
      g.fillStyle = '#48341c'; g.fillRect(0, 146, 320, 2);
      // 地面發光靈能導軌
      for (const fy of [154, 168]) {
        g.fillStyle = '#2c2218'; g.fillRect(0, fy, 320, 2);
        for (let x = 14; x < 306; x += 28) { g.fillStyle = '#48e8f8'; g.fillRect(x, fy, 10, 1); }
      }
      for (let i = -3; i <= 3; i++) BGX.line(g, 160 + i * 28, 146, 160 + i * 56, 180, '#2c221a');
      // 空著的圓台：銅邊、石面，邊上一圈靈紋
      P.ditherGlow(g, 248, 150, 50, '#38d8ff', 0.32);
      for (let y = 145; y <= 162; y++) {
        const top = y <= 155, t = top ? (y - 150) / 5 : 1, hw = Math.round(52 * Math.sqrt(Math.max(0, 1 - Math.min(1, t * t))));
        const hw2 = top ? hw : Math.round(52 - (y - 155) * 0.6);
        if (hw2 <= 0) continue;
        g.fillStyle = top ? (y < 150 ? '#6a5236' : '#584430') : '#241a12'; g.fillRect(248 - hw2, y, hw2 * 2, 1);
        g.fillStyle = top ? '#d8b060' : '#3a2a1a'; g.fillRect(248 - hw2, y, 2, 1); g.fillRect(248 + hw2 - 2, y, 2, 1);
      }
      g.fillStyle = '#e8c070'; g.fillRect(200, 155, 96, 1);
      g.fillStyle = '#9e783c'; g.fillRect(202, 158, 92, 1);
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = Math.round(248 + Math.cos(a) * 38), y = Math.round(150 + Math.sin(a) * 3.4); g.fillStyle = '#7af4ff'; g.fillRect(x - 1, y, 3, 1); }
      g.fillStyle = '#48e8f8'; for (let x = 206; x < 292; x += 6) g.fillRect(x, 160, 2, 1);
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
      draw: (h, a) => { const t = P39I.shaft(d, h, a, 0, 5, d.C.woodD); P39I.hammerHead(d, t, a); } });
    if (ph === 'act' && k > 0.55 && k < 0.85) d.glow(() => { d.px('#e0d0b0', 14, 16); d.px('#e0d0b0', 17, 15); d.px('#e0d0b0', 19, 16); }, 0.8);
  },
  bigHammer(d, k, ph) {
    POSE39_MOTIONS._swing(d, k, ph, { len: 7, keys: [[0, 10, 7], [0.35, 10, 7], [0.6, 12, 13], [1, 12, 12]], ang: [[0, -80], [0.35, -92], [0.6, 60], [1, 55]],
      draw: (h, a) => { const t = P39I.shaft(d, h, a, 0, 6, d.C.woodD); P39I.hammerHead(d, t, a); if (ph === 'act' && k < 0.4) P39I.sparks(d, t.x, t.y, k, '#ffb040', 4, 3); } });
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
          if (rows[12][o] === 'd' || rows[12][o] === 'o') rows[12][o] = '.';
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
      // 隱藏靜態垂手（改由 Pose39 動態手臂繪製）
      const fix = (c, o) => {
        if (baseRows[12][c] === 's' || baseRows[12][c] === 'S') {
          baseRows[12][c] = 'k';
          if (baseRows[12][o] === 'd' || baseRows[12][o] === 'o') baseRows[12][o] = '.';
          if (baseRows[11][c] === 'd' || baseRows[11][c] === 'o') baseRows[11][c] = 'k';
        }
      };
      fix(2, 1); fix(9, 10);

      // 依戰鬥階段做出真實的身體動態張力（不破壞像素顆粒！）
      // 左右各多 2 欄（2026-12-26）：以前往後收的時候，最左邊那一格描邊會被擠掉，長頭髮的人一出手邊線就不見
      const skirt = rowsSkirt(look) || (look.spec && CHAR_ROWS[look.spec] ? null : SKIRT[specOf(look, cid || undefined).skirt]);
      const own = look.spec && CHAR_ROWS[look.spec] && CHAR_ROWS[look.spec].rows;   // 照概念圖畫的人：出招時的褲子和鞋用自己的
      const feet = (a, b) => { if (own && mode !== 'hurt') { const L = [2, 7], F = [2, 7]; a = a.replace(/oPpo/g, () => { const i = L.shift(); return own[16].slice(i, i + 4); }); b = b.replace(/oFfo/g, () => { const i = F.shift(); return own[17].slice(i, i + 4); }); } rows[16] = `..${a}..`.split(''); rows[17] = `..${b}..`.split(''); if (skirt && mode !== 'hurt') { rows[16] = skirt.wide[0].split(''); rows[17] = skirt.wide[1].split(''); } };
      let rows = baseRows.map(r => ['.', '.', ...r, '.', '.']);
      const move = (n, dy, dx) => {   // 前 n 排往下 dy 格、往旁邊 dx(第幾排) 格
        rows = Array.from({ length: 18 }, () => Array(16).fill('.'));
        for (let y = 0; y < n; y++) for (let x = 0; x < 12; x++) if (baseRows[y][x] !== '.') rows[y + dy][x + 2 + dx(y)] = baseRows[y][x];
      };
      if (mode === 'wind') {
        // 蓄勢：頭與上身微伏後收（左移 1px 並下壓 1px），雙腳穩紮馬步！
        move(15, 1, (y) => (y < 13 ? -1 : 0)); feet('.oPpo..oPpo.', '.oFfo..oFfo.');
      } else if (mode === 'act') {
        // 出手：上身前傾壓進（右移 1px），前腳踏出、後腳蹬直的帥氣弓步！
        move(16, 0, (y) => (y < 14 ? 1 : 0)); feet('.oPpo...oPpo', '.oFfo...oFfo');
      } else if (mode === 'hurt') {
        // 受創：上身後仰 1px
        move(16, 0, (y) => (y < 12 ? -1 : 0)); feet(baseRows[16].join(''), baseRows[17].join(''));
      }

      const c = PX.fromWide(rows.map(r => r.join('')), charPalette(look, cid || undefined));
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
      const C = d.C;
      d.px('#22242c', t.x - 2, t.y - 1, 5, 3);
      d.px(C.iron, t.x - 1, t.y - 1, 3, 3);
      d.px(C.ironL, t.x - 1, t.y - 1, 3, 1);
      d.px(d.accent, t.x, t.y, 1, 1); // 錘心金釘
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
      const bxOff = st.ph === 'wind' ? -1 : st.ph === 'act' ? 1 : 0;
      const byOff = st.ph === 'wind' ? 1 : 0;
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
          for (const [a, b] of pts) { d.px(outline, a, b + 1); d.px(outline, a + (dx >= 0 ? 1 : -1), b); }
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
