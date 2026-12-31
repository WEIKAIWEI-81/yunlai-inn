// ===== [v235lair] 深層頭目的地盤：熔爐之心、瑤闕正殿、眼底深淵、無影之地 =====
// 這四層原本借用上一層的圖（battle-06.js），跟說明對不起來，前後兩層看起來一樣。art-04.js 的背景表叫這裡畫，art-08.js 的 LIVE 叫 Lair235.live 畫會動的東西：
//   q7 熔爐之心：站在大丹爐裡面，四周是弧形的銅爐壁，正中一塊燒紅的黑岩浮在岩漿上，一明一暗像心跳
//   w5 瑤闕正殿：殿裡面。兩排盤龍朱柱、藻井中間開了一個圓口，霞光照在白玉地上，盡頭是一張空的寶座
//   gx5 眼底深淵：抬頭才看得到海眼，光落在不動的黑水上，兩排沉在水裡的龍柱排到看不見的地方，很遠的地方有東西在呼吸
//   jy5 無影之地：一張沒畫完的畫。只有淡淡的線，沒有顏色也沒有影子，中間一圈墨，裡面是空的
// 頭目倒下以後，背景跟著對話變（art-09.js 的 After201）：岩漿退下去露出紅色的晶石、瑤闕的黃昏過去了看得到星星、燈塔的光照到海底、鏡子碎了一地
const Lair235 = (() => {
  const P = window.BG43, H = P.hash, N = P.vnoise, cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), R0 = Math.round, TAU = Math.PI * 2, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)] / 16;
  const pick = (pal, t, x, y) => pal[cl(Math.floor(t * pal.length + (bay(x, y) - 0.47) * 0.8), 0, pal.length - 1)];
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), R0(w), R0(h)); };
  const HEX = new Map(), hex = (c) => { let v = HEX.get(c); if (!v) { v = P.hex(c); HEX.set(c, v); } return v; };
  // 一格一格算的圖：fn(x, y) 回傳顏色、null 是不畫、[顏色, 幾成] 是蓋一層上去
  const paint = (g, x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(320, Math.ceil(x1)); y1 = Math.min(180, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return;
    const w = x1 - x0, im = g.getImageData(x0, y0, w, y1 - y0), d = im.data;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y); if (!c) continue; const i = ((y - y0) * w + x - x0) * 4;
      if (typeof c === 'string') { const q = hex(c); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; } else { const q = hex(c[0]), k = c[1]; for (let j = 0; j < 3; j++) d[i + j] += (q[j] - d[i + j]) * k; }
    }
    g.putImageData(im, x0, y0);
  };
  // 照上去的光：分六階用網點接起來，原本越亮的地方加得越少；f(x, y) 回傳 0～1
  const shine = (g, x0, y0, x1, y1, c, f, step = 6) => paint(g, x0, y0, x1, y1, (x, y) => { const v = f(x, y); if (v <= 0) return null; const q = Math.floor(cl(v) * step + bay(x, y)) / step; return q > 0 ? [c, q * 0.8] : null; });
  const alpha = (g, a, fn) => { const a0 = g.globalAlpha; g.globalAlpha = a0 * cl(a); try { fn(); } finally { g.globalAlpha = a0; } };
  const alive = (b) => !(typeof G !== 'undefined' && G && G.dungeon && (G.dungeon.bosses || {})[b]) || (typeof Orb39 !== 'undefined' && Orb39.on(b));

  // 頭目倒下以後變了樣子：變的那幾秒把原本的圖蓋在上面慢慢淡掉。回傳變了幾成（0 還沒變、1 變好了）
  const OLD = {}, turn = (g, f, t) => { const q = After201.k(f, t), b = Explore.bg[f]; if (!After201.on(f)) { if (b) OLD[f] = b.c; } else if (q < 1 && OLD[f]) alpha(g, 1 - q, () => g.drawImage(OLD[f], 0, 0)); return q; };

  // ---------- 熔爐之心 ----------
  // 人站在圓筒形的大爐裡面往前看：爐壁在兩側離人近、正前方離人遠，所以橫的飾帶在視平線以上往兩邊翹、以下往兩邊垂
  const Q7 = { hz: 116, f: 150, z0: 0.8 };
  const wallAt = (x) => { const s = (x + 0.5 - 160) / Q7.f, a = Math.atan(s), b = Math.asin(cl(Q7.z0 * Math.sin(a), -1, 1)) + a; return [b, Q7.f / (Math.cos(b) + Q7.z0)]; };   // [那一欄看到爐壁的哪個角度, 一個單位有幾格高]
  const lavaEdge = (x, lv = 0.13) => Q7.hz + lv * wallAt(x)[1], LOW = 0.2;   // 爐壁跟岩漿交界的那條線；LOW 是地龍沉下去以後，岩漿退到的高度
  const q7 = (g, R, T) => {
    const BRZ = ['#0d0505', '#190a08', '#2a100c', '#3f1911', '#5a2817', '#844524', '#c8863e'], HOT = ['#5a1208', '#96260c', '#d24a12', '#f8842a', '#ffc050', '#fff0a4'], W = Array.from({ length: 320 }, (_, x) => wallAt(x)), low = After201.on('q7'), LV = low ? LOW : 0.13;
    // 爐口外面：很高的洞頂，映著一點火光
    P.ditherGrad(g, 0, 60, ['#0c0304', '#1c0706', '#3a0f08', '#6a200c']);
    P.cavern(g, { pal: ['#080203', '#130505', '#220907', '#36100b', '#56200f', '#8a3a18'], seed: 71, top: 7, side: 0, stal: 14, floor: 60, cw: 10, ch: 15, rim: 0.3 });
    P.mistBand(g, 8, 60, '#d4541c', 0.3, true);
    // 爐壁
    const NP = 26, pan = (b) => (b / Math.PI + 0.5) * NP;   // 一圈切成幾格
    paint(g, 0, 0, 320, 160, (x, y) => {
      const [b, k] = W[x], h = (Q7.hz - y) / k, e = lavaEdge(x, LV); if (y >= e || h > 1.1) return null; const u = pan(b), c = Math.floor(u), q = u - c, w = k * Math.PI / NP * Math.cos(b * 0.5), lx = Math.sin(b), d = 1 / k; let t = 0.36 - lx * 0.12 + (N(b * 9, h * 7, 3) - 0.5) * 0.3 + (N(b * 40, h * 30, 4) - 0.5) * 0.12, pal = BRZ;
      const heat = Math.pow(cl(1 - (h + LV) / (low ? 0.26 : 0.36)), 1.5), px = q * w;   // 越靠岩漿燒得越紅
      if (h < -0.135) { t = h < -0.18 ? 0.16 : 0.26 + (N(b * 26, h * 60, 8) - 0.5) * 0.5; if (h > -0.143) t = 0.6; }   // 岩漿退下去以後露出來的那一截，結了一層黑殼
      else if (h > 0.99) { const v = (h - 0.99) / 0.11; t = v > 0.86 ? 0.92 : v > 0.7 ? 0.62 : v < 0.16 ? 0.12 : 0.44 + lx * -0.1; if (v > 0.24 && v < 0.62 && ((px + 0.5) % 6 < 3)) t -= 0.2; }                    // 爐口：厚厚的一圈銅沿
      else if (h > 0.87) { const v = (h - 0.87) / 0.12, m = (((u * 3) % 1) + 1) % 1; t = v > 0.88 || v < 0.1 ? 0.7 : v > 0.8 || v < 0.2 ? 0.16 : (m < 0.14 || (m < 0.86 && v > 0.68) || (m > 0.72 && v > 0.34) || (m > 0.36 && v < 0.42 && m < 0.86 && v > 0.32) || (m > 0.36 && m < 0.48 && v > 0.32 && v < 0.6)) ? 0.72 : 0.24; }   // 雷紋
      else if (h > 0.56) {   // 一圈雲頭形的火孔
        const dx = (q - 0.5) * 2, v = (h - 0.56) / 0.31, r = Math.min(Math.hypot(dx * 1.18, (v - 0.44) * 2.3), Math.hypot((Math.abs(dx) - 0.4) * 1.7, (v - 0.36) * 2.6), Math.hypot(dx * 1.9, (v - 0.72) * 2.6));
        if (r < 0.4) { t = 0.74 - r * 1.3 + (0.5 - v) * 0.4 + (N(x * 0.3, y * 0.24, 9) - 0.5) * 0.36; pal = HOT; } else if (r < 0.55) t = dx + (v - 0.44) * -1.4 > 0 ? 0.8 : 0.14; else { t += 0.02; if (Math.abs(q - 0.5) > 0.47) t -= 0.24; if (v < 0.07 || v > 0.95) t = 0.7; else if (v < 0.13) t = 0.14; }
      } else if (h > 0.2) {   // 中間一大片：一格一格的鑄紋，凸起的夔龍盤成一團
        const dx = (q - 0.5) * 2, v = (h - 0.38) / 0.17, r = Math.hypot(dx * 1.04, v), a = Math.atan2(v, dx * ((c & 1) ? 1 : -1)), s = ((r * 2.6 - a / TAU) % 1 + 1) % 1; const rib = Math.abs(q - 0.5) > 0.455;
        if (rib) t = (q > 0.5) === (lx < 0.2) ? 0.74 : 0.2; else if (r < 0.98) t = r < 0.17 ? 0.8 : s < 0.5 ? 0.46 + (0.25 - Math.abs(s - 0.2)) * 0.9 - (dx * 0.1 + v * -0.12) : 0.2; else t = 0.34 + (N(b * 30, h * 24, 6) - 0.5) * 0.3; if (h > 0.55 || h < 0.21) t = 0.12;
      } else {   // 爐腳一圈仰蓮瓣，泡在岩漿裡的那一半燒得發亮
        const m = (((u * 1.5) % 1) + 1) % 1, dx = (m - 0.5) * 2, v = (h + 0.13) / 0.33, edge = 1 - Math.pow(Math.abs(dx), 2.4) * 0.5 - v; t = edge < 0 ? 0.14 : edge < 0.12 ? 0.86 : 0.36 + (dx < 0 ? 0.16 : -0.02) - Math.abs(dx) * 0.16; if (Math.abs(dx) < 0.07 && v < 0.7) t += 0.16;
      }
      if (heat > 0.05 && pal === BRZ) { const z = cl(heat * 1.15 + (t - 0.4) * 0.3); if (z > 0.24 + bay(x, y) * 0.5) { pal = HOT; t = heat * 0.5 + (t - 0.4) * 0.5; } }
      return pick(pal, cl(t, 0, 0.99), x, y);
    });
    // 火孔照在旁邊銅壁上的光、從下面往上烘的光
    shine(g, 0, 0, 320, 160, '#ff7a22', (x, y) => { const [b, k] = W[x], h = (Q7.hz - y) / k; if (y >= lavaEdge(x, LV) || h > 1.1) return 0; const q = pan(b) % 1, d = Math.hypot((q - 0.5) * 1.2, (h - 0.7) * 2.6); return Math.max(0, 0.26 - d * 0.5) + Math.max(0, (low ? 0.08 : 0.14) - (h + LV) * 0.4); });
    // 兩個獸首嘴裡流下來的岩漿
    for (const [cx, y] of Q7.spout) beast(g, cx, y);
    const LAVA = ['#8a1c08', '#d43a0c', '#ff7a1c', '#ffb838', '#ffec98'];
    // 岩漿湖：遠的那一邊是弧形的，靠爐壁一條亮線；上面浮著冷掉的黑殼
    const lp = low ? ['#48100a', '#7c1c0a', '#b43a0e', '#e06a1a', '#fa9c34', '#ffd070'] : ['#5a1208', '#96240b', '#d04a12', '#f6801f', '#ffb640', '#ffe684'], cr = low ? 0.5 : 0.62, crust = ['#170809', '#28100e', '#43180f', '#6e2611', '#b04416'];
    paint(g, 0, 118, 320, 156, (x, y) => {
      const e = lavaEdge(x, LV); if (y < e) return null; if (y < e + 1) return low ? '#ffd078' : '#fff4ac'; if (y < e + 2) return low ? '#f89838' : '#ffd860'; const v = (y - 126) / 28, s = (y - 104) / 50, u = (x - 160) / s, fl = N(u * 0.02 + 7, y * 0.16, 41), id = N(u * 0.034, y * 0.42, 43), ed = Math.abs(id - cr);
      if (id > cr && y > e + 3) return ed < 0.025 ? '#f8a03a' : pick(crust, 0.18 + ed * 1.6 + (H(x >> 1, y, 5) - 0.5) * 0.2, x, y);
      return pick(lp, cl(0.86 - v * 0.4 + (fl - 0.5) * 0.7, 0, 0.99), x, y);
    });
    for (const [cx, y] of Q7.spout) { if (low) { P.falls(g, cx - 2, 3, y + 8, R0(lavaEdge(cx, LV)) + 2, LAVA, cx); rr(g, cx - 6, lavaEdge(cx, LV) + 1, 12, 1, '#ffc058'); continue; } P.falls(g, cx - 4, 8, y + 8, R0(lavaEdge(cx)) + 3, LAVA, cx); P.ditherGlow(g, cx, lavaEdge(cx) + 2, 20, '#ffc048', 0.5); for (const [a, dy, w, c] of [[-11, 2, 22, '#ff8a24'], [-8, 1, 16, '#ffe070'], [-4, 1, 9, '#fff6c0'], [-7, 4, 14, '#ffb040']]) rr(g, cx + a, lavaEdge(cx) + dy, w, 1, c); }
    heart(g);
    if (low) gem(g);
    T.lavaShore(g, 151, 61);
    for (const [cx, h] of [[14, 24], [52, 13], [276, 15], [306, 27]]) P.crystalCluster(g, cx, 160, h, '#ff6a28');
    if (low) return { L: [{ x: HEART.x, y: 112, c: '#c85a24', r: 26 }, { x: GEM[0], y: GEM[1] - 14, c: '#ff5a48', r: 22 }], fx: ['embers'] };
    return { L: [{ x: HEART.x, y: 112, c: '#ff8a34', r: 34 }, { x: Q7.spout[0][0], y: 130, c: '#ffb848', r: 15 }, { x: Q7.spout[1][0], y: 130, c: '#ffb848', r: 15 }], fx: ['embers', 'sparkles'] };
  };
  Q7.spout = [[58, 66], [262, 66]];
  // 爐壁上的獸首：張著嘴，岩漿從裡面流出來。畫右半邊，左半邊翻過去再亮一階（1～6 由暗到亮、e 眼睛、m 嘴裡的火）
  const BEAST = ['........35....', '54.......35...', '643......245..', '5432....2345..', '54332..23445..', '5443333444431.', '43445555543254', '42234444543443', '53112222344432', '541eeee124421.', '5421ee1234431.', '65322222344321', '6543334444321.', '5554444433321.', '3245555443321.', '11111112443321', 'mmmmmm6134431.', 'mmmmmm613443..', 'mmmmmm613321..', 'mmmmmmm13321..', '.mmmmm.1221...'];
  const beast = (g, cx, y) => {
    const pal = ['#1c0a06', '#48200f', '#7c3f1a', '#b8702c', '#eaac4c', '#ffe6a0'], on = (i, j) => (BEAST[j] || '')[i < 0 ? -1 - i : i], full = (i, j) => { const q = on(i, j); return q && q !== '.'; };
    for (let j = -1; j <= BEAST.length; j++) for (let i = -15; i < 15; i++) if (!full(i, j) && (full(i - 1, j) || full(i + 1, j) || full(i, j - 1) || full(i, j + 1))) rr(g, cx + i, y - 12 + j, 1, 1, '#0c0403');   // 外面一圈暗邊
    BEAST.forEach((row, j) => { for (const s of [-1, 1]) for (let i = 0; i < row.length; i++) { const q = row[i]; if (q === '.') continue; const c = q === 'e' ? (i < 5 ? '#fff4b8' : '#ffb03c') : q === 'm' ? (j < 17 ? '#8a240c' : i < 4 ? '#ffd860' : '#ff8a28') : pal[cl(+q - 1 + (s < 0 && +q > 2 ? 0 : +q > 1 ? -1 : 0), 0, 5)]; rr(g, cx + (s > 0 ? i : -1 - i), y - 12 + j, 1, 1, c); } });
  };
  // 正中那塊黑岩。k 是亮多少（心跳用）：靜態背景畫一次，會動的那一層只加光
  const HEART = { x: 150, y: 138 };
  const heartIn = (x, y) => { const u = (x + 0.5 - HEART.x) / 34, v = (HEART.y - y) / 62; if (v < 0 || v > 1.02) return false; const w = v < 0.5 ? 0.66 + v * 0.72 : 1.02 - Math.pow((v - 0.5) / 0.52, 2.2) * 0.92; return Math.abs(u + (N(v * 5, 2, 8) - 0.5) * 0.18 - (v - 0.5) * 0.16) < w + (N(v * 9, u > 0 ? 3 : 7, 8) - 0.5) * 0.2; };
  const facet = (x, y) => { const u = (x - HEART.x) / 13 + (N(x * 0.09, y * 0.08, 33) - 0.5) * 0.9 + 40, v = (y - 60) / 14 + (N(x * 0.08, y * 0.1, 34) - 0.5) * 0.9 + 40, a0 = Math.floor(u), b0 = Math.floor(v); let f1 = 9, f2 = 9, id = 0, cu = 0, cv = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const pu = a0 + a + 0.12 + 0.76 * H(a0 + a, b0 + b, 35), pv = b0 + b + 0.12 + 0.76 * H(a0 + a, b0 + b, 36), d = Math.hypot(u - pu, v - pv); if (d < f1) { f2 = f1; f1 = d; id = H(a0 + a, b0 + b, 37); cu = u - pu; cv = v - pv; } else if (d < f2) f2 = d; } return [f2 - f1, id, cu, cv]; };
  const heart = (g) => {
    const ROCK = ['#120708', '#200c0c', '#361412', '#561e16', '#86301a', '#c4521e'], HOT = ['#8a200b', '#cc4210', '#f47a1e', '#ffb03c', '#ffe27c', '#fffad0'];
    P.ditherGlow(g, HEART.x, 108, 74, '#ff7a24', 0.5); P.ditherGlow(g, HEART.x, 112, 48, '#ffc858', 0.4);
    // 底下的石柱座
    for (let i = -5; i < 6; i++) { const x = HEART.x + i * 7.4 - 3, h = 9 - Math.abs(i) * 1.1 + H(i, 1, 5) * 5; for (let k = 0; k < 7; k++) { rr(g, x + k, 139 - h, 1, h + 3, k < 2 ? '#7a2c18' : k < 5 ? '#3c1410' : '#1c0a0a'); if (k < 6) rr(g, x + k, 139 - h - 1, 1, 1, k < 3 ? '#e87a2c' : '#a8461c'); } rr(g, x, 141, 7, 1, '#ffd060'); }
    paint(g, 100, 70, 200, 142, (x, y) => {
      if (!heartIn(x, y)) return null; const [e, id, cu, cv] = facet(x, y), v = (HEART.y - y) / 62, u = (x - HEART.x) / 34, core = cl(1 - Math.hypot(u * 0.9, (v - 0.36) * 1.5)), up = !heartIn(x, y - 1), lf = !heartIn(x - 1, y), rt = !heartIn(x + 1, y);
      const w = 0.05 + core * 0.11; if (e < w) return pick(HOT, 0.3 + core * 0.72 + (w - e) * 2.4, x, y);   // 裂縫：越中間越寬、越亮
      if (e < w + 0.07) return pick(HOT, core * 0.36, x, y);
      let t = 0.34 + (id - 0.5) * 0.3 - (cu * 0.36 + cv * 0.42) + core * 0.36 + (H(x, y, 9) - 0.5) * 0.08; if (up || lf) t += 0.3; if (rt) t -= 0.16; if (v < 0.16) t += (0.16 - v) * 3;
      return pick(core > 0.42 && t > 0.62 ? HOT : ROCK, cl(core > 0.42 && t > 0.62 ? (t - 0.62) * 1.3 : t, 0, 0.99), x, y);
    });
  };

  // 地龍倒下、岩漿退下去以後，爐底露出來的紅色晶石
  const GEM = [212, 146], gem = (g) => { P.ditherGlow(g, GEM[0], GEM[1] - 12, 40, '#ff3a34', 0.5); P.crystalCluster(g, GEM[0], GEM[1], 32, '#e42012'); rr(g, GEM[0] - 15, GEM[1] + 1, 30, 1, '#ffb060'); };

  // ---------- 會重複用到的：盤龍柱 ----------
  // 圓柱上盤著一條龍：把柱面攤平，龍身是一圈一圈往上繞的帶子。u 是柱面左右（-1～1）、d 是離柱腳幾格、w 柱子多寬；回傳 [明暗, 是不是龍身, 從底下繞上來多遠]
  const coil = (u, d, w, seed, dir = 1) => {
    const th = Math.asin(cl(u, -0.999, 0.999)), pitch = w * 1.9, v = d / pitch - dir * th / TAU + H(seed, 3, 7), s = v - Math.floor(v), al = Math.floor(v) * TAU + dir * th, c = (s - 0.2) / 0.13, side = 0.52 - u * 0.36 - Math.pow(Math.abs(u), 3) * 0.26 + (Math.abs(u + 0.42) < 0.09 ? 0.14 : 0);   // side：柱子自己的明暗，左邊一條反光
    if (c > -1 && c < 1) { const sc = w > 9 && c < 0.45 ? (((th * w * 0.55 + (Math.floor(c * w * 0.2) & 1) * 1.5) % 3 + 3) % 3 < 1 ? -0.16 : 0.04) : w > 9 && c > 0.62 ? 0.14 : 0; return [side + Math.sqrt(1 - c * c) * 0.3 + c * 0.16 - 0.1 + sc, 1, al]; }
    if (w > 9 && c <= -1 && c > -1.32 && ((th * w * 0.5 + 60) % 3) < 1.6) return [side + 0.16, 1, al];   // 背鰭
    if (w > 9 && c >= 1 && c < 1.16) return [side - 0.3, 0];                                          // 龍身落在柱子上的影子
    return [side + (Math.abs(N(th * w * 0.1 + seed, d * 0.09, seed + 5) - 0.52) < 0.022 ? -0.13 : 0), 0];   // 柱身上淺淺刻著的雲紋
  };

  // ---------- 瑤闕正殿 ----------
  // 站在殿裡往裡面看：消失點、鏡頭、後牆多遠、天花板多高、半個殿多寬、圓口在多遠、多大
  const W5 = { vx: 160, vy: 92, f: 230, zb: 9, hc: 2.6, hw: 3.4, oz: 7.62, or: 1.16 }, SPOT = { x: 138, y: 149, rx: 40, ry: 9.5 };   // SPOT 霞光落在地上的那一圈
  const beamAt = (y) => { const k = (y - 13) / (SPOT.y - 13); return [160 + (SPOT.x - 160) * k, 34 + (SPOT.rx - 34) * k]; };   // 那道光在這個高度的中線、半寬
  const w5 = (g) => {
    const { vx, vy, f, zb, hc, hw, oz, or } = W5, TEAL = ['#0c1f2c', '#14333f', '#1e4c56', '#2e6a6e', '#4a9088'], GOLD = ['#5a3414', '#8c5a20', '#c08a34', '#e8bc58', '#fff0b0'], WINE = ['#120b1c', '#1f152c', '#30213e', '#463154', '#644870', '#8c6890'], JADE = ['#4a3e62', '#66587e', '#85779c', '#a99cbc', '#cfc4d8', '#f4ecf2'], dark = After201.on('w5'), SKY = dark ? ['#101840', '#182454', '#223268', '#30447e', '#465c98', '#6c84bc'] : ['#b868a0', '#e08ca4', '#f8b49c', '#ffd8a8', '#fff2d0', '#ffffff'], RAY = dark ? '#c8dcff' : '#ffe0b0', RED = ['#2c0c1a', '#4a1422', '#701e2a', '#983032', '#c44c3e'], LAT = dark ? ['#121026', '#20203e', '#363a62', '#525a88', '#7c88b4'] : ['#1c1228', '#36223e', '#6a4460', '#a87080', '#dca498'];
    paint(g, 0, 0, 320, 180, (x, y) => {
      const dx = x + 0.5 - vx, dy = y + 0.5 - vy, zw = hw * f / Math.abs(dx), zc = dy < 0 ? hc * f / -dy : 1e9, zf = dy > 0 ? f / dy : 1e9, z = Math.min(zw, zc, zf, zb), X = dx * z / f, h = -dy * z / f;
      if (z === zc) {   // 天花板：方格的天花，中間是一圈一圈往上收的藻井，最裡面開著圓口
        const r = Math.hypot(X, z - oz), a = Math.atan2(z - oz, X), near = cl(1.5 - r / or * 0.55);
        if (r < or && dark && H(x, y, 14) > 0.965) return H(x, y, 15) > 0.5 ? '#ffffff' : '#c0d0ff';
        if (r < or) return pick(SKY, 0.5 + (N(x * 0.06, y * 0.2, 3) - 0.5) * 0.9 + (1 - r / or) * 0.34, x, y);
        if (r < or + 0.1) return GOLD[4]; if (r < or + 0.5) { const q = ((a / TAU * 44) % 1 + 1) % 1, v = (r - or - 0.1) / 0.4; return q < 0.4 ? pick(GOLD, 0.62 - v * 0.4, x, y) : pick(TEAL, 0.5 - v * 0.4, x, y); }
        if (r < or + 0.6) return GOLD[2]; if (r < or + 1) { const q = Math.abs(((a / TAU * 20) % 1 + 1) % 1 - 0.5) * 2, v = (r - or - 0.6) / 0.4; return v < 1 - q * q * 0.8 ? pick(TEAL, 0.9 - v * 0.5 - q * 0.2, x, y) : pick(WINE, 0.4, x, y); }
        if (r < or + 1.1) return GOLD[2];
        const u = ((X / 0.5 + 40.5) % 1 + 1) % 1, v = ((z / 0.5) % 1 + 1) % 1, e = Math.min(u, 1 - u, v, 1 - v); return e < 0.12 ? pick(GOLD, 0.24 + near * 0.3, x, y) : Math.hypot(u - 0.5, v - 0.5) < 0.2 ? pick(GOLD, 0.34 + near * 0.3, x, y) : pick(TEAL, 0.24 + near * 0.3, x, y);
      }
      if (z === zf) {   // 白玉地面，中間一條織金的紅毯通到寶座前面
        const ax = Math.abs(X), px = z / f, pz = z * z / f, lit = cl(1 - Math.hypot(dx + 22, (y - SPOT.y) * 2.6) / 150);
        if (ax < 0.66) { if (ax > 0.6) return pick(GOLD, 0.7 + lit * 0.2, x, y); if (ax > 0.52 && ax < 0.55) return pick(GOLD, 0.5, x, y); const cz = (((z - 2.5) / 1.02 + 0.5) % 1 + 1) % 1 - 0.5, rq = Math.hypot(X, cz * 1.02), aq = Math.atan2(cz, X), leaf = rq < 0.16 + 0.09 * Math.cos(aq * 6), rim = rq > 0.34 && rq < 0.4, cor = Math.hypot(ax - 0.42, (0.5 - Math.abs(cz)) * 1.02) < 0.13; return leaf || rim || cor ? pick(GOLD, (rim ? 0.42 : 0.54) + lit * 0.26, x, y) : pick(RED, 0.34 + lit * 0.4 + (rq < 0.34 ? 0.12 : 0) + (N(X * 20, z * 3, 5) - 0.5) * 0.16, x, y); }
        const u = X / 0.66 + 40, v = z / 0.62, fu = (u % 1 + 1) % 1, fv = (v % 1 + 1) % 1, id = H(Math.floor(u), Math.floor(v), 5), jt = fu * 0.66 < px || fv * 0.62 < pz; let t = 0.4 + (id - 0.5) * 0.2 + lit * 0.42 + (N(X * 3, z * 5, 8) - 0.5) * 0.26 - cl((ax - 1.6) / 2.4) * 0.3;
        if (jt) t -= 0.26; else if ((1 - fv) * 0.62 < pz * 1.2) t += 0.14; return pick(JADE, cl(t, 0, 0.99), x, y);
      }
      // 牆：上面是彩畫的樑，中間是透著霞光的格扇，底下是雕花的裙板
      const bk = z === zb, u = bk ? X / 1.02 + 20.5 : z / 1.02, fu = (u % 1 + 1) % 1, px = (bk ? z / f : z * z / (hw * f)) / 1.02, py = z / f, dim = bk ? 0 : 0.12 + (5 - Math.min(5, z)) * 0.05;
      if (h > 2.28) return h > 2.5 || h < 2.32 ? pick(GOLD, 0.5 - dim, x, y) : pick(TEAL, 0.5 + (Math.abs(((u * 3) % 1) - 0.5) < 0.2 ? 0.26 : 0) - dim, x, y);
      if (h > 1.86) { const q = Math.abs(fu - 0.5) * 2; return h > 2.24 || h < 1.9 ? pick(GOLD, 0.56 - dim, x, y) : q < 0.34 ? pick(GOLD, 0.34 + (N(u * 12, h * 14, 6) - 0.5) * 0.8 - dim, x, y) : q < 0.42 ? pick(GOLD, 0.5, x, y) : pick(TEAL, 0.3 + (((u * 14) & 1) ? 0.22 : 0) - dim, x, y); }
      if (fu < 0.13 || fu > 0.87) { const q = fu > 0.5 ? fu - 1 : fu; return pick(JADE, 0.36 - q * 2.2 - dim, x, y); }
      const v = (fu - 0.13) / 0.74, leaf = (v * 2) % 1; if (Math.abs(v - 0.5) * 0.74 * 1.02 < px * 0.9 || leaf < 0.06 || leaf > 0.95) return pick(WINE, 0.3, x, y);
      if (h > -0.34) { const cell = Math.max(0.105, py * 3.2), a = (leaf * 0.38 / cell) % 1, b = ((h + 2) / cell) % 1, bar = a < py / cell || b < py / cell; return bar ? pick(LAT, 0.08, x, y) : pick(LAT, 0.42 + (h * 0.06) + (N(x * 0.05, y * 0.05, 4) - 0.5) * 0.3 - dim * 1.4, x, y); }
      if (h > -0.42) return pick(GOLD, 0.42 - dim, x, y); return pick(WINE, 0.46 + (Math.hypot((leaf - 0.5) * 0.6, h + 0.7) < 0.16 ? 0.22 : 0) - dim, x, y);
    });
    shine(g, 60, 26, 260, 118, dark ? '#7c90cc' : '#ffb890', (x, y) => cl(0.14 - Math.hypot((x - 160) / 150, (y - 70) / 90) * 0.24));   // 格扇外面透進來的霞光
    throne(g, 160, 118);
    P.mistBand(g, 108, 128, dark ? '#aebbe4' : '#ffdce0', dark ? 0.26 : 0.34, 'bell');
    // 兩邊各兩排盤龍朱柱，由遠到近；柱子跟柱子中間掛著樑和紗幔
    const RC = ['#2a2040', '#43345a', '#665680', '#9486aa', '#c6b8d2', '#f4ecf6'], hzc = dark ? '#5c608e' : '#8c789e';
    for (const [Xp, z] of [[3.05, 7.5], [2, 7.5], [3.05, 5.8], [2, 5.8], [2, 4.35], [2, 3.15]]) for (const s of [-1, 1]) {
      const cx = vx + s * Xp * f / z, w = R0(0.4 * f / z), by = R0(vy + f / z), x0 = R0(cx - w / 2), k = cl((z - 3) / 9), dk = z < 3.6 ? -0.4 : z < 5 ? -0.14 : 0, RP = RC.map((c) => P.mix(P.shade(c, dk), hzc, k)), GP = ['#40240e', '#6e4418', '#a06c28', '#cc9a42', '#f4d488'].map((c) => P.mix(P.shade(c, dk * 0.8), hzc, k)), JP = JADE.map((c) => P.mix(P.shade(c, dk), hzc, k * 0.8));   // 最前面那一對背著光，比較暗
      const lh = R0(w * 0.3), bw = w * 0.68;   // 白玉柱礎：一圈仰蓮、一圈覆蓮
      paint(g, cx - bw - 1, by - lh * 1.2, cx + bw + 1, by + 3, (x, y) => { const v = (by + 2 - y) / (lh * 1.2 + 2), u = (x + 0.5 - cx) / bw, e = v < 0.5 ? 1 - Math.pow(v * 2 - 0.4, 2) * 0.16 : 0.9 - (v - 0.5) * 0.3; if (Math.abs(u) > e) return null; const m = Math.abs(((Math.asin(cl(u / e, -1, 1)) / Math.PI * 9 + 20) % 1) - 0.5) * 2; return pick(JP, 0.66 - u * 0.3 - (v > 0.46 && v < 0.56 ? 0.4 : 0) - m * m * 0.3 + (v > 0.92 ? 0.2 : 0), x, y); });
      const cb = by - R0(lh * 1.1), sd = R0(z * 10) + (s > 0 ? 50 : 0), hu = -s * 0.62, hn = Math.round((cb - 44) / (w * 1.9)), hal = hn * TAU - s * Math.asin(hu), head = z === 4.35 ? cb + 6 - w * 1.9 * (hn + 0.2 - H(sd, 3, 7) + -s * Math.asin(hu) / TAU) : -99;   // head：龍頭在多高（剛好接在龍身繞上來的地方）
      paint(g, x0, 0, x0 + w, cb, (x, y) => { const u = (x + 0.5 - x0) / w * 2 - 1, d = cb - y, band = d < w * 0.22 || (d > w * 0.3 && d < w * 0.36), c0 = coil(u, d + 6, w, sd, -s), q = c0[1] && head > 0 && c0[2] > hal ? [0.52 - u * 0.36 - Math.pow(Math.abs(u), 3) * 0.26, 0] : c0; if (band) return pick(GP, 0.72 - u * 0.36 - (d < 2 ? 0.2 : 0) - (((Math.asin(cl(u, -1, 1)) * 5) % 1 + 1) % 1 < 0.2 ? 0.16 : 0), x, y); return pick(q[1] ? GP : RP, cl(q[0] + (q[1] ? 0.06 : 0), 0, 0.99), x, y); });
      shine(g, x0, 0, x0 + w, cb, dark ? '#b8ccf8' : '#ffc890', (x, y) => { const u = (x + 0.5 - x0) / w * 2 - 1; return cl(-s * u - 0.1) * 0.62 * cl(1 - Math.abs(y - 96) / 130) * cl(1 - (z - 3) / 9); });   // 朝著中間那道光的那一面比較亮
      if (head > 0) LOONG.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = [null, GP[0], GP[1], GP[2], GP[4], '#fff6dc', '#6e1c28'][+row[i] || 0]; if (c) rr(g, R0(cx + hu * w / 2 - s * (i - 4)) - (s > 0 ? 1 : 0), R0(head) - 7 + j, 1, 1, c); } });
      const rl = R0(w * 1.3); shine(g, x0, by + 3, x0 + w, by + 3 + rl, RP[1], (x, y) => { const u = Math.abs((x + 0.5 - x0) / w * 2 - 1); return 0.46 * Math.pow(1 - (y - by - 3) / rl, 1.2) * (1 - u * u * 0.6); }, 5);   // 磨得發亮的地面映著柱子
    }
    // 柱子中間的樑和紗幔（同一排柱子的那一面牆）
    for (const s of [-1, 1]) for (const [za, zb2] of [[5.8, 7.5], [4.35, 5.8], [3.15, 4.35]]) {
      const xa = vx + s * 2 * f / za, xb = vx + s * 2 * f / zb2, pw = 0.2 * f, lo = Math.min(xa, xb) + (s < 0 ? pw / za : pw / zb2), hi = Math.max(xa, xb) - (s < 0 ? pw / zb2 : pw / za);
      paint(g, lo, 0, hi, 120, (x, y) => { const z = 2 * f / Math.abs(x + 0.5 - vx), h = (vy - y) * z / f, u = (z - za) / (zb2 - za); if (h > 2.5 || h < 0.1) return null; if (h > 2.06) return h > 2.44 || h < 2.12 ? pick(GOLD, 0.5, x, y) : pick(TEAL, 0.36 + (Math.abs(((u * 4) % 1) - 0.5) < 0.22 ? 0.3 : 0), x, y);
        const sag = 1.72 - Math.pow(Math.abs(u - 0.5) * 2, 3) * 1.5; if (h < sag) return null; const fold = Math.sin(u * 40 + h * 3) * 0.5 + 0.5, ed = h - sag < z / f * 1.6; return ed ? [dark ? '#dce4ff' : '#fff0dc', 0.7] : [fold > 0.6 ? (dark ? '#d8def8' : '#fff0ec') : fold > 0.3 ? (dark ? '#9ca4d0' : '#f4b8c0') : dark ? '#5c6094' : '#b86c88', 0.42]; });
    }
    // 圓口照下來的霞光，落在地上一圈
    shine(g, 92, 10, 208, 160, RAY, (x, y) => { if (y > SPOT.y) { const d = Math.hypot((x + 0.5 - SPOT.x) / SPOT.rx, (y + 0.5 - SPOT.y) / SPOT.ry); return d < 1 ? 0.95 - d * 0.4 : 0; } const [c, w] = beamAt(y), d = Math.abs(x + 0.5 - c) / w; if (d >= 1) return Math.hypot((x + 0.5 - SPOT.x) / SPOT.rx, (y + 0.5 - SPOT.y) / SPOT.ry) < 1 ? 0.6 : 0; return (0.56 + 0.1 * (y / 150)) * Math.pow(1 - d, 0.5) * (0.72 + N((x - c) * 0.16, 1, 12) * 0.56) + (Math.hypot((x + 0.5 - SPOT.x) / SPOT.rx, (y + 0.5 - SPOT.y) / SPOT.ry) < 1 ? 0.34 : 0); });
    P.mistBand(g, 120, 146, dark ? '#dce6ff' : '#fff0ec', 0.14, 'bell');
    return { L: [{ x: 160, y: 13, c: dark ? '#a8c0f0' : '#ffd8a8', r: 30 }, { x: SPOT.x, y: SPOT.y - 3, c: dark ? '#a8c0f0' : '#ffd8a8', r: 24 }], fx: ['petals', 'sparkles'] };
  };
  // 柱子上探出來的龍頭（朝右；1～4 由暗到亮、5 眼睛和牙、6 嘴裡）
  const LOONG = ['..4...4..........', '..34..34.........', '...34..33........', '.4..333333.......', '.3433443513344...', '4.33433333333344.', '.334322333223144.', '433322156565333..', '.23321666666116..', '3223325656562....', '..22333333322....', '.3.22.24.2..3....', '4......44....3...', '........4.....3..'];
  // 屏風上的鳳凰（左邊那一扇朝右，右邊那一扇左右翻過來）
  const PHX = ['.......h......', '......hgh.....', '.....h.ggg....', '.......gdgh...', '.......gg.....', '......gg......', '......gg...h..', '.....ggg..hg..', '....gggg.hgg..', '...gghgghggh..', '..gghghgggg...', '..ghghghgg....', '..gghghggd....', '...ggggg.g....', '....ggg..g....', '...gg.gg.gg...', '..gg..gg..g...', '..g..gg.g.gg..', '.gg..g..gg.g..', '.g..gg...g.g..', '.g..gh..gg.gg.', '.gg.g...gh..g.', '..g.gg...g..g.', '..gh.g...gg.h.', '...g.gg...g...', '...gg.h...gg..', '....gg.....g..', '.....h.....h..'];
  // 三層玉階、鳳凰屏風、空著的寶座
  const throne = (g, cx, by) => {
    const G5 = ['#4a2810', '#7c4e1c', '#b47e2c', '#e0b04c', '#ffe08c', '#fff8d0'], J = ['#7a6a8c', '#a898b4', '#cfc2d2', '#f4ecf0'];
    for (let k = 0; k < 3; k++) { const w = 54 - k * 6, y = by + 5 - k * 4; rr(g, cx - w, y - 4, w * 2, 1, J[3]); rr(g, cx - w, y - 3, w * 2, 1, J[2]); rr(g, cx - w, y - 2, w * 2, 2, J[1]); rr(g, cx - w, y, w * 2, 1, J[0]); for (let i = -w + 3; i < w - 2; i += 7) rr(g, cx + i, y - 2, 3, 1, J[2]); rr(g, cx - 15 + k * 2, y - 4, 30 - k * 4, 4, '#a03234'); rr(g, cx - 15 + k * 2, y - 4, 30 - k * 4, 1, '#d8604c'); for (const s of [-15 + k * 2, 14 - k * 2]) rr(g, cx + s, y - 4, 1, 4, G5[3]); }
    const y0 = by - 8;
    // 屏風：中間高兩邊低，深青底上一對金鳳
    for (const [x0, x1, top] of [[-42, -22, 40], [22, 42, 40], [-21, 21, 50]]) paint(g, cx + x0, y0 - top - 7, cx + x1, y0, (x, y) => { const u = (x + 0.5 - cx - x0) / (x1 - x0) * 2 - 1, h = y0 - y, crown = top + (top > 45 ? 6 : 4) * Math.pow(Math.cos(u * 1.5), 0.7) * (0.72 + 0.28 * Math.cos(u * 11)); if (h > crown) return null; const e = Math.min(x - cx - x0, cx + x1 - 1 - x, crown - h); if (h > top - 1) return pick(G5, 0.62 + (H(x, y, 3) - 0.5) * 0.4 - (e < 1 ? -0.3 : 0), x, y); if (e < 1 || h < 2) return G5[4]; if (e < 2 || Math.abs(h - top + 1) < 1) return G5[1]; if (e < 3) return G5[3]; return pick(['#0a1c2a', '#10303c', '#184650', '#246264'], 0.34 + h / top * 0.4 + (N(x * 0.2, y * 0.2, 6) - 0.5) * 0.4, x, y); });
    for (const s of [-1, 1]) PHX.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = { g: G5[3], h: G5[5], d: G5[1] }[row[i]]; if (c) rr(g, cx + s * (-39 + i) - (s > 0 ? 1 : 0), y0 - 37 + j, 1, 1, c); } });
    P.ditherGlow(g, cx, y0 - 42, 16, '#ffd070', 0.5); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P.limb(g, [[cx + Math.cos(a) * 6, y0 - 42 + Math.sin(a) * 6], [cx + Math.cos(a) * 8.6, y0 - 42 + Math.sin(a) * 8.6]], 1, 1, G5[3]); } BGX.disc(g, cx, y0 - 42, 4, G5[4]); BGX.disc(g, cx - 1, y0 - 43, 2, G5[5]);
    // 寶座：高高的椅背、鳳頭扶手、紅墊子。上面沒有人
    paint(g, cx - 15, y0 - 37, cx + 15, y0, (x, y) => {
      const dx = x + 0.5 - cx, a = Math.abs(dx), h = y0 - y, hw = h < 27 ? 11 : h < 29 ? 10 : h < 31 ? 8 : h < 33 ? 5 : h < 36 ? 2 : 0, L = dx < 0 ? 1 : 0;
      if (h > 26 && h < 32 && a > 9 && a < 13 && h - 26 > (a - 9) * 0.8) return G5[a < 11 ? 4 : 3];   // 椅背兩角翹起來的龍頭
      if (a < hw && h > 12) { if (h > 32) return G5[5]; const e = Math.min(hw - a, (h < 27 ? 33 : 34) - h); return e < 1 ? G5[3 + L] : e < 2 ? G5[1] : e < 3 ? G5[2 + L] : Math.hypot(dx, h - 21) < 3.2 ? (Math.hypot(dx, h - 21) < 1.6 ? G5[5] : G5[3]) : pick(['#4c1020', '#7a1c28', '#a83032'], 0.62 - dx * 0.03 + ((Math.floor(dx + 40) + h) % 4 === 0 ? 0.2 : 0), x, y); }
      if (a < 14 && a > 9.5 && h <= 18 && h > 3) return h > 15 ? G5[4 + (h > 17 ? 1 : 0)] : a > 12.5 ? G5[1] : pick(G5, 0.56 - dx * 0.02 + (h % 3 === 0 ? -0.2 : 0), x, y);
      if (a < 10 && h <= 13 && h > 9) return h > 12 ? '#ff9068' : h > 10 ? '#d04a3a' : '#8c2428'; if (a < 11.5 && h <= 9 && h > 2) return h > 8 ? G5[4] : pick(G5, 0.36 + (((x >> 1) + h) % 3 === 0 ? 0.24 : 0) - dx * 0.01, x, y); if (a < 13 && h <= 2) return a > 9 ? G5[2] : G5[0]; return null;
    });
  };

  // ---------- 眼底深淵 ----------
  const GX = { vx: 134, hz: 108, f: 230, he: 0.45 }, EYE = { x: 108, y: 23, rx: 66, ry: 17 }, LAND = { x: 108, y: 123 };   // LAND 光落在水面上的地方
  const NIGHT = '#04121c';
  const gx5 = (g) => {
    const DEEP = ['#010509', '#030b12', '#05141e', '#08212e', '#0c3142', '#12485a'];
    paint(g, 0, 0, 320, 180, (x, y) => { const d = Math.hypot((x - EYE.x) / 150, (y - EYE.y) / 78); return pick(DEEP, cl(0.86 - d * 0.66 + (N(x * 0.03, y * 0.05, 5) - 0.5) * 0.18, 0.04, 0.99), x, y); });
    // 抬頭看到的海眼：一圈圈往中間收的水，正中是外面照進來的光
    const lit = After201.on('gx5'), EP = lit ? ['#0c3446', '#14586c', '#2c8c9c', '#8cd0b8', '#ffe8a8', '#fffbe8'] : ['#0c3446', '#14586c', '#2088a0', '#4cc4d8', '#a4f0f4', '#ffffff'];
    paint(g, EYE.x - EYE.rx, 0, EYE.x + EYE.rx, EYE.y + EYE.ry + 1, (x, y) => { const u = (x + 0.5 - EYE.x) / EYE.rx, v = (y + 0.5 - EYE.y) / EYE.ry, r = Math.hypot(u, v); if (r >= 1) return null; const a = Math.atan2(v, u), s = Math.sin(a * 3 + Math.log(r + 0.06) * 7), t = Math.pow(1 - r, 1.15) * 1.25 + s * 0.16 * (1 - r * 0.5) + 0.04; if (t < 0.1 + bay(x, y) * 0.1) return null; return pick(EP, cl(t, 0, 0.99), x, y); });
    // 很遠的地方，兩排柱子盡頭一座塌了一半的牌樓
    water(g);
    const cols = [[18, 1.7, 1.2], [12.6, 1.5, 2], [8.9, 1.9, 1.35], [6.3, 1.15, 1.95], [4.5, 1.8, 0.85], [3.2, 1.2, 1.7], [2.3, 1.75, 1.1]];
    gate(g);
    for (const [z, a, b] of cols) {
      if (z < 7 && !gx5.lit) { gx5.lit = 1; shaft(g, lit); }
      pillar(g, -1, z, a, R0(z * 10)); pillar(g, 1, z, b, R0(z * 10) + 5);
    }
    gx5.lit = 0;
    if (lit) shine(g, 0, 40, 320, 156, '#ffd890', (x, y) => cl(0.3 - Math.hypot((x - LAND.x) / 210, (y - LAND.y) / 90) * 0.4));   // 柱子也照到了一點
    // 倒下來的一根柱子，半截泡在水裡
    fallen(g);
    quay(g);
    const c = lit ? '#ffd890' : '#58d0f0'; return { L: [{ x: EYE.x, y: EYE.y, c, r: 34 }, { x: LAND.x, y: LAND.y, c, r: lit ? 26 : 18 }], fx: [] };
  };
  const water = (g) => {
    const WP = ['#010408', '#02080e', '#041019', '#071c28', '#0b2c3c', '#144c60'];
    paint(g, 0, GX.hz, 320, 158, (x, y) => { const v = (y - GX.hz) / 48, d = Math.hypot((x - LAND.x) / (70 + v * 60), (y - LAND.y) / 26); return pick(WP, cl(0.62 - d * 0.5 + (N(x * 0.02, y * 0.4, 4) - 0.5) * 0.12, 0.05, 0.9), x, y); });
  };
  const shaft = (g, lit) => {   // lit：古鯨游走以後，燈塔的光從海眼照了下來
    const [c0, c1, c2] = lit ? ['#ffdc94', '#fff0c4', '#d8a858'] : ['#7ce4f4', '#a4f0f8', '#4cb4cc'];
    shine(g, 50, 20, 170, 124, c0, (x, y) => { const k = (y - 23) / 100, c = EYE.x + Math.sin(y * 0.05) * 0.6, w = 26 + k * 10, d = Math.abs(x + 0.5 - c) / w; if (d >= 1 || y < 23) return 0; const st = N(x * 0.34, y * 0.012, 7); return Math.pow(1 - d, 0.7) * (lit ? 0.62 - k * 0.12 : 0.44 - k * 0.2) * (0.6 + st * 0.7); });
    for (const [rx, ry, a] of [[44, 7, 0.24], [30, 4.6, 0.4], [16, 2.4, 0.7]]) shine(g, LAND.x - rx, LAND.y - ry, LAND.x + rx, LAND.y + ry, c1, (x, y) => { const d = Math.hypot((x + 0.5 - LAND.x) / rx, (y + 0.5 - LAND.y) / ry); return d < 1 ? a * (1.1 - d) : 0; });
    shine(g, 60, LAND.y, 156, 156, c2, (x, y) => { const k = (y - LAND.y) / 33, d = Math.abs(x + 0.5 - LAND.x) / (26 - k * 4); return d < 1 ? (1 - d) * 0.24 * (1 - k * 0.6) : 0; });   // 光柱在水裡的倒影
  };
  // 泡在水裡的斷龍柱：side 左右、z 多遠、h 還剩多高。朝著光的那一面是亮的；水完全不動，底下是一模一樣的倒影
  const STONE = ['#020a10', '#061822', '#0c2a38', '#164454', '#286c7c', '#58b4bc'];
  const pillar = (g, side, z, h, seed) => {
    const { vx, hz, f, he } = GX, cx = vx + side * 1.32 * f / z, by = R0(hz + he * f / z), w = 0.35 * f / z, x0 = cx - w / 2, k = cl((z - 2) / 17), pal = STONE.map((c) => P.mix(c, '#0a2c3c', k * 0.8)), H0 = h * f / z, dir = Math.sign(EYE.x - cx);
    const at = (x, d) => { const u = (x + 0.5 - x0) / w * 2 - 1; if (Math.abs(u) > 1) return null; const top = H0 - (N(x * 0.5 / Math.max(1, w / 14), 2, seed) - 0.2) * w * 0.7 + u * w * 0.16; if (d > top) return null; const q = coil(u, d, Math.max(w, 5), seed, side), lit = cl(0.5 + dir * u * 0.62) * (1 - k * 0.3); let t = 0.08 + (q[0] - 0.2) * 0.36 + lit * 0.42 - (d > top - 1.6 ? -0.2 : 0) + (N(x * 0.3, d * 0.2, seed + 2) - 0.5) * 0.22; if (dir * u > 0.82) t += 0.16; if (d < 5 && w > 8) t -= 0.1; const gap = d % (w * 2.1); if (gap < 1 && w > 8) t -= 0.24; return t; };
    const y0 = by - R0(H0) - 2, x1 = Math.ceil(x0 + w);
    paint(g, x0, y0, x1, by, (x, y) => { const t = at(x, by - y); return t == null ? null : pick(pal, cl(t, 0, 0.99), x, y); });
    paint(g, x0, by, x1, Math.min(156, by + R0(H0)), (x, y) => { const t = at(x, y - by + 1); return t == null ? null : P.mix(pick(pal, cl(t, 0, 0.99), x, y), NIGHT, 0.5); });
    rr(g, x0 - 1, by, w + 2, 1, P.mix('#5cb8c8', NIGHT, 0.2 + k * 0.5));
  };
  const gate = (g) => {
    const cx = GX.vx, by = 113, c = '#0e3444', d = '#071e2a', e = '#1c5a6c'; const px = (x, y, w, h, q) => { rr(g, cx + x, by - y - h, w, h, q); g.save(); g.globalAlpha = 0.5; rr(g, cx + x, by + y, w, h, q); g.restore(); };
    for (const x of [-11, -5, 4, 10]) px(x, 0, 2, Math.abs(x) > 8 ? 9 : 13, c); px(-13, 9, 8, 2, d); px(-6, 12, 14, 2, c); px(-8, 14, 18, 1, e); px(-6, 15, 13, 2, d); px(-9, 15, 2, 1, e); px(9, 15, 2, 1, e); px(-14, 11, 8, 1, e); px(9, 7, 3, 2, d);
  };
  const fallen = (g) => {   // 一節一節的柱身斷成兩截，斜斜地靠在水裡
    const pal = ['#030c14', '#081c28', '#103240', '#1c5060', '#347c8a', '#64bcc4'], drum = (pts, r, s) => P.tube(g, pts, () => r, (t, k, v, x, y, m) => { if (y > 153) return null; const jt = m % 11 < 1, cap = k > 0.985; return pick(pal, cap ? 0.62 - Math.abs(v) * 0.3 : t * 0.78 - 0.06 - (jt ? 0.24 : 0) + (Math.abs(((m / 15 + v * 0.42 + s) % 1) - 0.5) < 0.16 ? 0.13 : 0) + (N(x * 0.3, y * 0.3, 4) - 0.5) * 0.24, x, y); });
    drum([[206, 156], [246, 143]], 7.5, 0.2); drum([[262, 156], [276, 149]], 7, 0.6); shine(g, 196, 153, 290, 156, '#5cb8c8', () => 0.3);
  };
  // 腳下的石堤（頭目從後面的水裡冒出來）
  const quay = (g) => {
    P.slabs(g, 157, '#2c5868', { hz: 116, vx: 134, rowH: 11, tileW: 46, seed: 6, moss: '#2a6e66', crack: 0.34, tone: (x, y) => cl(0.24 - Math.abs(x - 108) * 0.0016) - 0.12 });
    rr(g, 0, 155, 320, 1, '#020a10'); for (let x = 0; x < 320; x++) { const k = H(x >> 2, 1, 8); rr(g, x, 156, 1, 1, k > 0.86 ? '#2c6474' : Math.abs(x - 108) < 60 ? '#74c0cc' : '#4c8c9c'); if (k > 0.93) rr(g, x, 157, 1, 1, '#12303e'); }
  };

  // ---------- 無影之地 ----------
  // 毛筆：沿著 pts 走，w0 起筆多粗、w1 中間、w2 收筆；dry 越大飛白越多；fade(x, y) 淡掉多少
  const INK = ['#2e3346', '#5a6078', '#8a90a8', '#b2b8cc', '#d2d7e4'];
  const curve = (pts, step = 0.5) => { const o = [], n = pts.length; let l = 0; for (let i = 0; i + 1 < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)], m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step)); for (let j = 0; j < m; j++) { const u = j / m, u2 = u * u, u3 = u2 * u, q = [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u3)); if (o.length) l += Math.hypot(q[0] - o[o.length - 1][0], q[1] - o[o.length - 1][1]); o.push([q[0], q[1], l]); } } return o; };
  const brush = (g, pts, o = {}) => {
    const { w0 = 1, w1 = 2, w2 = 0.6, dry = 0.2, ink = 0.3, seed = 1, fade } = o, S = curve(pts), L = S[S.length - 1][2] || 1;
    for (let i = 0; i < S.length; i++) {
      const [x, y, l] = S[i], k = l / L, w = k < 0.3 ? w0 + (w1 - w0) * k / 0.3 : w1 + (w2 - w1) * (k - 0.3) / 0.7, q = S[Math.min(S.length - 1, i + 1)], p = S[Math.max(0, i - 1)], tx = q[0] - p[0], ty = q[1] - p[1], n = Math.hypot(tx, ty) || 1, f = fade ? fade(x, y) : 0; if (f >= 1) continue;
      for (let j = -w / 2; j <= w / 2; j += 0.5) { const X = R0(x - ty / n * j), Y = R0(y + tx / n * j); if (X < 0 || Y < 0 || X > 319 || Y > 179) continue; if (N(l * 0.12, j * 1.7 + 9, seed) < dry * (0.4 + k) || H(X, Y, seed) < f) continue; rr(g, X, Y, 1, 1, INK[cl(R0(ink * 4 + f * 2 + Math.abs(j) / w * 0.8 + (N(l * 0.06, 3, seed) - 0.5) * 1.4), 0, 4)]); }
    }
  };
  const RING = { x: 124, y: 70, r: 38 }, ringAt = (a) => [RING.x + Math.cos(a) * RING.r * (1 + 0.02 * Math.sin(a * 2 + 1)), RING.y + Math.sin(a) * RING.r * 0.97];
  const ridge = (x, s, base, amp) => base - amp * (Math.pow(N(x * 0.022, 1, s), 1.6) * 1.4 + N(x * 0.09, 2, s) * 0.22 + N(x * 0.3, 3, s) * 0.06);
  const jy5 = (g) => {
    const VOID = ['#ccd1e2', '#d8dcea', '#e4e7f1', '#eef0f6', '#f7f8fb', '#ffffff'];
    paint(g, 0, 0, 320, 180, (x, y) => { const d = Math.hypot((x - 140) / 210, (y - 88) / 118), r = Math.hypot(x + 0.5 - RING.x, (y + 0.5 - RING.y) / 0.97) / RING.r; if (r < 1) return pick(VOID, 0.93 + (N(x * 0.05, y * 0.05, 3) - 0.5) * 0.1, x, y); return pick(VOID, cl(1.02 - Math.pow(d, 1.5) * 0.94 + (N(x * 0.02, y * 0.05, 2) - 0.5) * 0.14, 0.02, 0.86), x, y); });
    for (let i = 0; i < 90; i++) { const x = H(i, 1, 9) * 320, y = H(i, 2, 9) * 180, l = 2 + H(i, 3, 9) * 4; if (Math.hypot(x - RING.x, y - RING.y) < RING.r + 3) continue; for (let k = 0; k < l; k++) rr(g, x + k, y + Math.sin(k + i) * 0.6, 1, 1, '#dde1ec'); }   // 紙的纖維
    scenery(g, 0);
    // 一筆畫的圓，沒有接起來；裡面什麼都沒有
    const arc = []; for (let i = 0; i <= 40; i++) arc.push(ringAt(-1.95 + i / 40 * 5.75)); brush(g, arc, { w0: 3.4, w1: 5, w2: 1.4, dry: 0.34, ink: 0.06, seed: 4 });
    for (const [x, y, r] of [[93, 31, 1], [89, 28, 1], [97, 26, 0], [84, 34, 0], [101, 112, 1], [104, 118, 0]]) { rr(g, x - r / 2, y, r + 1, r + 1, INK[1]); }
    // 地面只有圓的倒影，人站上去沒有
    for (const [rx, ry, c] of [[40, 5.4, '#b8bed0'], [37, 4.4, '#ccd1e0'], [58, 8, '#dce0eb']]) for (let i = 0; i < 260; i++) { const a = i / 260 * TAU; if (N(a * 2.2 + rx, 1, 6) < 0.36) continue; rr(g, RING.x + Math.cos(a) * rx, 142 + Math.sin(a) * ry, 1, 1, c); }
    for (const [x0, x1, y, k] of [[8, 74, 131, 1], [176, 262, 128, 2], [150, 214, 135, 3], [30, 58, 137, 4], [252, 314, 137, 5]]) brush(g, [[x0, y], [(x0 + x1) / 2, y - 0.6], [x1, y + 0.4]], { w0: 0.5, w1: 1, w2: 0.5, dry: 0.44, ink: 0.86, seed: k });
    if (After201.on('jy5')) SHARD.forEach((q) => shard(g, q));
    return { L: [], fx: [] };
  };
  // 無相鏡主倒下以後碎了一地的鏡片：越近越大，斜斜一道亮，外面一圈墨線。[x, y, 多大, 轉多少]
  const SHARD = Array.from({ length: 34 }, (_, i) => { const a = H(i, 1, 91) * TAU, d = Math.sqrt(H(i, 2, 91)), y = 146 + Math.sin(a) * d * 20 + H(i, 3, 91) * 6; return [150 + Math.cos(a) * d * 128, y, (3.4 + H(i, 4, 91) * 4.6) * (0.52 + (y - 124) / 40), H(i, 5, 91) * TAU]; }).sort((a, b) => a[1] - b[1]);
  const shard = (g, [cx, cy, r, a]) => {
    const p = [0, 1, 2, 3].map((k) => { const b = a + k * 1.57 + (H(k, R0(cx), 92) - 0.5) * 1.1, l = r * (0.6 + H(k, R0(cy), 93) * 0.7); return [cx + Math.cos(b) * l, cy + Math.sin(b) * l * 0.44]; });
    const inside = (x, y) => { let q = false; for (let i = 0, j = 3; i < 4; j = i++) { const [x1, y1] = p[i], [x2, y2] = p[j]; if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) q = !q; } return q; };
    paint(g, cx - r * 1.4 - 1, cy - r * 0.8 - 1, cx + r * 1.4 + 2, cy + r * 0.8 + 2, (x, y) => { const X = x + 0.5, Y = y + 0.5; if (!inside(X, Y)) return null; const e = !inside(X - 1, Y) || !inside(X + 1, Y) || !inside(X, Y - 1) || !inside(X, Y + 1), v = ((X - cx) * 0.8 + (Y - cy) * 1.7) / r; return e ? (inside(X, Y + 1) ? '#8a92ac' : '#4c546c') : Math.abs(v - 0.1) < 0.28 ? '#ffffff' : v < 0 ? '#b8c6e0' : '#94a4c8'; });
  };
  // 還沒畫完的山水：只有輪廓和幾筆皴線，畫到一半就沒有了。k 0 是原本就在紙上的，1 是慢慢浮出來又不見的那一層
  const scenery = (g, k) => {
    const line = (s, base, amp, x0, x1, ink, fade) => { const p = []; for (let x = x0; x <= x1; x += 4) p.push([x, ridge(x, s, base, amp)]); brush(g, p, { w0: 0.6, w1: 1.8, w2: 0.6, dry: 0.26, ink, seed: s, fade }); for (let i = 0; i < (x1 - x0) / 7; i++) { const x = x0 + H(i, s, 3) * (x1 - x0), y = ridge(x, s, base, amp), l = 6 + H(i, s, 4) * 16, d = ridge(x + 5, s, base, amp) > y ? 1 : -1; brush(g, [[x, y + 3], [x + d * l * 0.34, y + 3 + l * 0.5], [x + d * l * 0.5, y + 3 + l]], { w0: 0.5, w1: 1, w2: 0.4, dry: 0.4, ink: ink + 0.22, seed: s + i, fade }); } };
    const off = (x, y) => (Math.hypot(x - RING.x, y - RING.y) < RING.r + 5 ? 1 : 0);
    if (k) { line(23, 92, 40, 150, 316, 0.6, (x, y) => Math.max(off(x, y), cl((170 - x) / 26), cl((y - 88) / 26))); for (let i = 0; i < 3; i++) { const x = 206 + i * 34, y = 34 + i * 7; brush(g, [[x, y], [x + 9, y - 3], [x + 19, y - 1], [x + 30, y - 4], [x + 38, y]], { w0: 0.5, w1: 1.2, w2: 0.5, dry: 0.3, ink: 0.7, seed: i + 60 }); } return; }
    line(11, 112, 74, 0, 96, 0.34, (x, y) => Math.max(off(x, y), cl((x - 58) / 36), cl((y - 96) / 26)));
    line(17, 122, 40, 0, 118, 0.62, (x, y) => Math.max(off(x, y), cl((x - 84) / 30), cl((y - 112) / 16)));
    line(31, 118, 52, 232, 319, 0.56, (x, y) => Math.max(cl((262 - x) / 28), cl((y - 104) / 22)));
    // 松樹：畫到第三枝就停了
    brush(g, [[318, 118], [306, 96], [310, 74], [298, 54], [286, 44]], { w0: 4, w1: 3, w2: 1, dry: 0.3, ink: 0.3, seed: 41 }); brush(g, [[308, 80], [292, 76], [278, 80]], { w0: 2, w1: 1.4, w2: 0.6, dry: 0.3, ink: 0.4, seed: 42 }); brush(g, [[302, 60], [314, 50], [320, 48]], { w0: 2, w1: 1.4, w2: 0.8, dry: 0.3, ink: 0.4, seed: 43 });
    for (const [x, y, w] of [[284, 42, 15], [276, 76, 14], [296, 50, 11], [313, 45, 11]]) for (let i = 0; i < w * 1.6; i++) { const a = Math.PI + (i / (w * 1.6)) * Math.PI, l = w * (0.55 + H(i, w, 5) * 0.45); if (H(i, x, 6) < 0.2) continue; brush(g, [[x + Math.cos(a) * 2, y + Math.sin(a)], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.42]], { w0: 0.5, w1: 0.9, w2: 0.4, dry: 0.12, ink: 0.4, seed: i }); }
    // 亭子：只有屋頂和兩根柱子
    const T = (p, o) => brush(g, p.map(([x, y]) => [36 + x, 88 + y]), Object.assign({ w0: 0.8, w1: 1.4, w2: 0.6, dry: 0.16, ink: 0.24, seed: 51 }, o)); T([[-13, 0], [-6, -4], [0, -10], [6, -4], [13, 0]]); T([[-13, 0], [-15, -2]]); T([[13, 0], [15, -2]]); T([[-13, 0], [0, 1], [13, 0]]); T([[0, -10], [0, -13]]); T([[-8, 1], [-8, 14]]); T([[-1, 1], [-1, 9]], { dry: 0.5 });
  };

  // ---------- 會動的東西（art-08.js 的 LIVE 叫；t 是秒） ----------
  const SAVE = {}, once = (k, fn) => SAVE[k] || (SAVE[k] = P.sheet(fn).canvas());   // 算一次存起來重複貼
  // 站在圓口邊上的人影：站著、鞠躬（# 身體、h 頭髮上的光、p 琵琶、l 被天光照到的邊）
  const BARD = [['...h#...', '..h##...', '..h##...', '...#...p', '.l###.pp', 'l#####p.', 'l####pp.', 'l##pppp#', '.l#ppp#.', '.l#pp#..', '.l####..', '.l####..', '.l####..', '.l#####.'], ['........', '........', '........', '........', '..lll...', '.l####..', 'l#####h.', 'l##p###h', 'l#ppp.##', 'l##pp...', '.l####..', '.l####..', '.l####..', '.l#####.']];
  const bump = (p, c, w) => Math.exp(-Math.pow((p - c) / w, 2)), foeBoss = () => { const r = Explore.run, b = r && (r.battle || Explore.lastFoes); return !!((b && b.boss) || (r && r.encounter && r.encounter.spec && (ENEMIES[r.encounter.spec.id] || {}).boss)); };
  const live = {
    // 岩漿一漲一落、黑岩像心跳一樣一明一暗、獸首吐著岩漿、火孔裡的火苗往上竄
    q7(g, t) {
      const z0 = turn(g, 'q7', t), low = After201.on('q7'), lv = low ? LOW : 0.13, at = (x) => lavaEdge(x, lv), SK = low ? 'shoreLow' : 'shore';
      const S = Q7[SK] || (Q7[SK] = Array.from({ length: 160 }, (_, i) => [i * 2, R0(at(i * 2 + 0.5))]).filter(([x, e]) => ![0, 1, 2, 3].some((k) => heartIn(x, e - k) || heartIn(x + 1, e - k)) && Math.abs(x - HEART.x) > 32 && !(low && Math.abs(x - GEM[0]) < 19)));
      const V = Q7.vents || (Q7.vents = (() => { const o = []; let was = -1; for (let x = 0; x < 320; x++) { const [b, k] = wallAt(x), u = (b / Math.PI + 0.5) * 26, q = Math.floor(u - 0.5); if (q !== was && was >= 0) o.push([x, Q7.hz - 0.66 * k, k * 0.1]); was = q; } return o; })());
      const up = low ? 0.4 + Math.sin(t * 0.8) * 0.8 + (1 - z0) * 5 * Math.abs(Math.sin(t * 1.7)) : 1.4 + Math.sin(t * 0.8) * 1.6;   // 地龍沉下去的時候漲上來又退下去，一次比一次淺
      for (const [x, e] of S) { const h = R0(up + Math.sin(x * 0.06 + t * 1.5) * 0.8); if (h < 1) continue; rr(g, x, e - h, 2, h + 1, '#ffd050'); rr(g, x, e - h, 2, 1, '#fff6b8'); }
      for (let i = 0; i < 16; i++) { const u = ((t * (7 + i % 4) + H(i, 1, 51) * 340) % 340) - 10, y = 134 + H(i, 2, 51) * 15; if (Math.abs(u - HEART.x) < 34 && y < 143) continue; alpha(g, 0.5 * Math.sin((u + 10) / 340 * Math.PI), () => rr(g, u, y, 5 + i % 5, 1, '#fff0a0')); }
      for (const [cx, y] of Q7.spout) for (let k = y + 9, e = at(cx), w = low ? 1 : 3; k < e; k++) { const v = Math.sin(k * 0.4 - t * 7 + cx) + 0.5 * Math.sin(k * 0.17 - t * 3.6); if (v > 0.5) alpha(g, (v - 0.5) * 1.1, () => rr(g, cx - w, k, w * 2, 1, '#fff4b8')); else if (v < -0.8) alpha(g, 0.35, () => rr(g, cx - w - 1, k, w * 2 + 2, 1, '#a02c08')); }
      V.forEach(([x, y, s], i) => { const n = Math.floor(t * 8 + i * 0.7), q = H(i, n, 52), z = (t * 1.6 + H(i, 3, 52)) % 1; alpha(g, 0.35 + q * 0.5, () => rr(g, x + (q - 0.5) * s * 0.6, y - s * 0.4 - q * s * 0.9, 1 + (s > 6 ? 1 : 0), 1 + s * 0.35, '#ffd870')); alpha(g, (1 - z) * 0.7, () => rr(g, x + Math.sin(z * 7 + i) * 1.4, y - s * (1 + z * 1.6), 1, 1, '#ff9a34')); });
      for (let i = 0; i < 4; i++) { const u = t / (2.6 + i * 0.5) + i * 0.3, n = Math.floor(u), z = u - n, x = [28, 92, 214, 296][i] + (H(n, i, 53) - 0.5) * 30, y = 140 + H(n, i, 54) * 8, r = Math.min(3, z * 5); if (z < 0.7) { rr(g, x - r, y - r * 0.6, r * 2 + 1, r + 1, '#ff9a2c'); rr(g, x - r * 0.5, y - r * 0.8, r, 1, '#fff2b0'); } else alpha(g, (1 - z) * 3, () => { for (let k = 0; k < 6; k++) { const a = -Math.PI * k / 5, d = 3 + (z - 0.7) * 18; rr(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 1, 1, '#ffd860'); } }); }
      const p = (t % 2.6) / 2.6, b = Math.max(bump(p, 0.12, 0.055), 0.72 * bump(p, 0.3, 0.07));   // 一下重一下輕，然後停一會兒
      const crack = once('heart', (s) => { for (let y = 70; y < 141; y++) for (let x = 100; x < 200; x++) { if (!heartIn(x, y)) continue; const [e] = facet(x, y), v = (HEART.y - y) / 62, u = (x - HEART.x) / 34, core = cl(1 - Math.hypot(u * 0.9, (v - 0.36) * 1.5)), w = 0.05 + core * 0.11; if (e < w + 0.05) rr(s, x, y, 1, 1, e < w * 0.7 ? '#fffbe0' : '#ffe07c'); else if (bay(x, y) < core * 1.1) rr(s, x, y, 1, 1, '#ff8a30'); } });
      const halo = once('halo', (s) => { for (let y = 40; y < 156; y++) for (let x = 60; x < 240; x++) { const d = Math.hypot((x - HEART.x) / 78, (y - 112) / 60); if (d < 1 && !heartIn(x, y) && bay(x, y) < (1 - d) * 0.8) rr(s, x, y, 1, 1, d < 0.5 ? '#ffc058' : '#ff7c24'); } });
      if (low) { const q = 0.5 + 0.5 * Math.sin(t * 1.1); alpha(g, z0 * (0.16 + q * 0.34), () => P.ditherGlow(g, GEM[0], GEM[1] - 12, 34, '#ff5a50', 0.6)); const s = (t % 3.4) / 0.7; if (s < 1) alpha(g, Math.sin(s * Math.PI), () => { rr(g, GEM[0] - 3, GEM[1] - 24, 7, 1, '#fff0e8'); rr(g, GEM[0], GEM[1] - 27, 1, 7, '#fff0e8'); }); return; }   // 黑岩不再跳了，換成晶石慢慢一亮一暗
      alpha(g, 0.08 + b * 0.8, () => g.drawImage(crack, 0, 0)); alpha(g, b * 0.4, () => g.drawImage(halo, 0, 0));
    },
    // 雲從圓口上面飄過去、光柱裡的浮塵慢慢往下落、光紋緩緩移動
    w5(g, t) {
      const z0 = turn(g, 'w5', t), dark = After201.on('w5'), CL = dark ? ['#7c90c4', '#44588c'] : ['#fffaf0', '#ffd8c8'], DUST = dark ? '#e4ecff' : '#fffbe4';
      const { vx, vy, f, hc, oz, or } = W5, R = W5.rows || (W5.rows = Array.from({ length: 28 }, (_, y) => { const z = hc * f / (vy - y - 0.5), q = or * or - (z - oz) * (z - oz); return q > 0 ? [y, Math.sqrt(q) * f / z] : null; }).filter(Boolean));
      for (let k = 0; k < 3; k++) { const cx = vx - 62 + ((t * (3 + k) + k * 47) % 124), cy = 8 + k * 6; for (const [y, hw] of R) { const q = 1 - Math.pow((y - cy) / 4.4, 2); if (q <= 0) continue; const w = (13 + k * 4) * Math.sqrt(q), a = Math.max(vx - hw, cx - w), b = Math.min(vx + hw, cx + w); if (b > a) alpha(g, dark ? 0.45 : 0.6, () => rr(g, a, y, b - a, 1, y < cy ? CL[0] : CL[1])); } }
      for (let k = 0; k < 3; k++) { const q = ((t * 0.035 + k / 3) % 1) * 2 - 1; alpha(g, 0.16 * (1 - Math.abs(q)), () => { for (let y = 27; y < SPOT.y; y += 2) { const [c, w] = beamAt(y); rr(g, c + q * w * 0.85, y, 5 + k, 2, dark ? '#d8e4ff' : '#fff2c8'); } }); }
      for (let i = 0; i < 26; i++) { const u = (t * (0.03 + H(i, 1, 61) * 0.03) + H(i, 2, 61)) % 1, y = 20 + u * 126, [c, w] = beamAt(y); alpha(g, Math.sin(u * Math.PI) * (0.5 + 0.4 * Math.sin(t * 2.2 + i * 1.7)), () => rr(g, c + (H(i, 3, 61) * 2 - 1) * w * 0.8 + Math.sin(t * 0.7 + i) * 3, y, i % 5 ? 1 : 2, 1, DUST)); }
      const z = (t + 1.5) % 6; if (z < 0.5) { const a = Math.sin(z / 0.5 * Math.PI); alpha(g, a, () => { rr(g, 158, 77, 5, 1, '#fffbe0'); rr(g, 160, 75, 1, 5, '#fffbe0'); }); }   // 椅背上的珠子閃了一下
      const s = After201.since('w5', t); if (z0 < 1 && s < 1.4) alpha(g, Math.sin(s / 1.4 * Math.PI) * 0.55, () => g.drawImage(once('flare', (v) => { for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { const [c, w] = beamAt(Math.max(14, Math.min(SPOT.y, y))), d = Math.min(Math.hypot((x - 160) / 150, (y - 12) / 130), Math.abs(x - c) / (w * 1.6)); if (bay(x, y) < 1.15 - d) rr(v, x, y, 1, 1, d < 0.4 ? '#fffbe8' : '#ffdca8'); } }), 0, 0));   // 整座島的霞光亮了一下
      const m = After201.since('w5g', t); if (m < 60) { const F = m > 1.2 && m < 3.4 ? 1 : 0; alpha(g, m * 2, () => BARD[F].forEach((row, j) => { for (let i = 0; i < row.length; i++) { const c = { '#': '#1c1430', h: '#584a78', p: '#8a5a34', l: '#e8f0ff' }[row[i]]; if (c) rr(g, 169 + i, 9 + j, 1, 1, c); } })); }   // 圓口邊上抱著琵琶的人，鞠了一個躬
    },
    // 海眼慢慢轉、光裡的細沙往下沉。黑暗盡頭有東西在呼吸，光跟著一亮一暗（牠被打倒以後就沒有了，牠自己游出來的時候也沒有）
    gx5(g, t) {
      const z0 = turn(g, 'gx5', t), lit = After201.on('gx5'), SP = lit ? ['#ffd890', '#fff4d0'] : ['#7cd4e4', '#d8fbff'];
      for (let k = 0; k < 5; k++) { const r = 0.2 + k * 0.17; for (let i = 0; i < 8 + k * 2; i++) { const a = t * (0.62 - k * 0.09) + i / (8 + k * 2) * TAU + k * 0.8; alpha(g, 0.2 + 0.5 * ((i * 3 + k) % 4) / 4, () => rr(g, EYE.x + Math.cos(a) * r * EYE.rx, EYE.y + Math.sin(a) * r * EYE.ry, k > 1 ? 3 : 2, 1, k < 2 ? '#ffffff' : '#b4f4fc')); } }
      for (let i = 0; i < 30; i++) { const u = (t * (0.022 + H(i, 1, 71) * 0.02) + H(i, 2, 71)) % 1; alpha(g, Math.sin(u * Math.PI) * 0.75, () => rr(g, EYE.x + (H(i, 3, 71) * 2 - 1) * (22 + u * 10) + Math.sin(t * 0.5 + i) * 2, 34 + u * 88, 1, 1, i % 4 ? SP[0] : SP[1])); }
      if (lit) {   // 燈塔的光一圈一圈地轉，掃過來的時候比較亮；壓著的水鬆開了，氣泡一直往上冒
        const beam = once('beam', (s) => { for (let y = 24; y < 156; y++) for (let x = 40; x < 180; x++) { const k = cl((y - 23) / 100), d = Math.abs(x + 0.5 - EYE.x) / (24 + k * 12); if (d < 1 && bay(x, y) < (1 - d) * (y > LAND.y ? 0.5 : 0.95)) rr(s, x, y, 1, 1, d < 0.4 ? '#fffbe4' : '#ffe0a0'); } });
        alpha(g, z0 * 0.5 * Math.pow(0.5 + 0.5 * Math.cos(t * TAU / 6.5), 3), () => g.drawImage(beam, 0, 0));
        for (let i = 0; i < 16; i++) { const u = (t * (0.07 + H(i, 1, 75) * 0.06) + H(i, 2, 75)) % 1, x = 30 + H(i, 3, 75) * 260 + Math.sin(t * 1.6 + i) * 2.5, y = 150 - u * 130, r = i % 3 ? 1 : 2; alpha(g, z0 * Math.sin(u * Math.PI) * 0.8, () => { rr(g, x, y, r, r, '#9ce0e8'); rr(g, x, y, 1, 1, '#ffffff'); }); }
      }
      if (!alive('deepwhale') || foeBoss()) return;
      const p = (t % 8.4) / 8.4, b = p < 0.38 ? Math.pow(Math.sin(p / 0.38 * Math.PI / 2), 2) : Math.pow(Math.cos((p - 0.38) / 0.62 * Math.PI / 2), 1.6);   // 吸得快、吐得慢
      const glow = once('breath', (s) => { const d = Explore.bgFor('gx5').c.getContext('2d').getImageData(0, 0, 320, 180).data; for (let y = 70; y < 146; y++) for (let x = 84; x < 188; x++) { const i = (y * 320 + x) * 4, q = Math.hypot((x - GX.vx) / 46, (y - GX.hz) / (y < GX.hz ? 34 : 26)); if (q < 1 && d[i] + d[i + 1] + d[i + 2] < 96 && bay(x, y) < Math.pow(1 - q, 1.2) * (y < GX.hz ? 1.25 : 0.7)) rr(s, x, y, 1, 1, q < 0.34 ? '#5cc8d4' : q < 0.6 ? '#2a90a4' : '#17566a'); } });
      alpha(g, b * 0.85, () => g.drawImage(glow, 0, 0));
    },
    // 有的山慢慢浮出來又不見、墨滴在地上暈開、那一圈墨有一段正在重新描過、偶爾一隻只有線的鶴飛過去
    jy5(g, t) {
      const z0 = turn(g, 'jy5', t);
      if (z0) for (let i = 0; i < 5; i++) { const u = t / 1.7 + i / 5, n = Math.floor(u), q = SHARD[Math.floor(H(n, i, 95) * SHARD.length)], a = Math.sin((u - n) * Math.PI); alpha(g, a * a * z0, () => { rr(g, q[0] - 2, q[1], 5, 1, '#ffffff'); rr(g, q[0], q[1] - 2, 1, 5, '#ffffff'); rr(g, q[0], q[1], 1, 1, '#dfe8ff'); }); }   // 鏡片一片一片地反光
      const far = once('faint', (s) => scenery(s, 1)); alpha(g, 0.5 - 0.5 * Math.cos(t * TAU / 17), () => g.drawImage(far, 0, 0));
      const a0 = (t % 13) / 13; if (a0 < 0.86) for (let k = 0; k < 26; k++) { const q = a0 / 0.8 - k * 0.006; if (q < 0 || q > 1) continue; const [x, y] = ringAt(-1.95 + q * 5.75), w = (q < 0.3 ? 3.4 + q * 5 : 5 - (q - 0.3) * 5) * (1 - k / 34); alpha(g, 1 - k / 26, () => rr(g, x - w / 2, y - w / 2, w, w, INK[0])); }
      for (let i = 0; i < 2; i++) { const T = 6.4 + i * 1.7, n = Math.floor(t / T), u = (t / T) - n, x = 20 + H(n, i, 81) * 280, y = 134 + H(n, i, 82) * 30; if (u < 0.05) { rr(g, x, y - (0.05 - u) * 900, 1, 3, INK[0]); continue; }
        const r = 1.5 + 9 * (1 - Math.exp(-(u - 0.05) * 5)); alpha(g, (1 - u) * 0.75, () => { rr(g, x - 1, y, 3, 1, INK[1]); for (let k = 0; k < 30; k++) { const a = k / 30 * TAU, q = r * (0.86 + 0.24 * H(k, n, 83)); rr(g, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.36, 1, 1, INK[2 + (k & 1)]); } }); }
      const c = (t + 6) % 21; if (c < 9) { const x = -14 + c * 40, y = 34 - Math.sin(c / 9 * Math.PI) * 14 + Math.sin(t * 1.2) * 1.5, w = Math.sin(t * 5), L = (pts, q) => { for (let i = 0; i + 1 < pts.length; i++) BGX.line(g, R0(x + pts[i][0]), R0(y + pts[i][1]), R0(x + pts[i + 1][0]), R0(y + pts[i + 1][1]), q); }; L([[-7, 2], [0, 0], [5, -1], [10, -3], [12, -3]], INK[1]); L([[-7, 2], [-13, 3]], INK[2]); L([[0, 0], [-3, -5 * w], [-9, -8 * w]], INK[1]); L([[1, 0], [1, -5 * w - 1], [-3, -9 * w]], INK[2]); }
    },
  };
  return { q7, w5, gx5, jy5, live, turn };
})();

// ===== [v236cgfx] 戀人出遊 22 段、七夕夜 23 段的 CG 特效，加上蘇嵐和海老大四季的專屬事件 =====
// 用途：作者 2026-12-29「全部一起裝」。引擎和零件在 art-09.js 的 CGFX（CGFX.parts），這裡只寫每張圖上哪些東西會動；圖在 img/cg/，換圖的句子在 ui-08.js（出遊、七夕）和 ui-07.js（專屬事件）的 Cg233.T
//  ・out_夥伴 是戀人結局最後一起出遊的那一幕，qx_夥伴 是第一年的七夕夜，男女主角各一張；位置不一樣的地方看 S.f（女主角）
//  ・每一段照自己的地方挑東西動：水、霧、火、燈、雪、河上的水燈；台詞說到那一句才有的變化寫在 on('記號')
{
  const { CG, W, H, parts } = CGFX, { N, bay, cl, ease, hs, mod, wob, mix, add, dot, glow, flame, lum, walk, inP, maskOf, lampG, wick, ripple, leaves, petals, motes, fog, wave, tears, twinkle, onC, tint, holeFill, starsOf, since, winter, iceOf } = parts;
  const cp = (o, i, P, j) => { i *= 4; j *= 4; o[i] = P[j]; o[i + 1] = P[j + 1]; o[i + 2] = P[j + 2]; };
  const dith = (v, x, y, n = 4) => Math.floor(v * n + bay(x, y)) / n;
  // 把 m 那一塊切下來（後面用 bg 補），照 f(x, y) 說的位置拿顏色貼回去：尾巴、火、燈籠、白幡都用這個動
  const lay = (o, P, bg, m, [x0, y0, x1, y1], f, keep) => { for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) { const i = y * W + x; if (keep && keep[i]) continue; if (m[i]) cp(o, i, bg, i); const [a, b] = f(x, y), X = Math.round(a), Y = Math.round(b); if (X >= 0 && Y >= 0 && X < W && Y < H && m[Y * W + X]) cp(o, i, P, Y * W + X); } };
  const flood = (P, seeds, ok) => { const a = maskOf(P, ok), m = new Uint8Array(N), Q = seeds.map(([x, y]) => y * W + x); while (Q.length) { const i = Q.pop(); if (i < 0 || i >= N || m[i] || !a[i]) continue; m[i] = 1; const x = i % W; if (x) Q.push(i - 1); if (x < W - 1) Q.push(i + 1); Q.push(i - W, i + W); } return m; };
  const grow = (m) => { const o = m.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!m[i] && (m[i - 1] || m[i + 1] || m[i - W] || m[i + W])) o[i] = 1; } return o; };
  // 圖上原本畫好的火：從 yb 往上，越高晃得越多、也越會伸縮；s 是大小
  const fire = (o, P, bg, m, [x0, y0, x1, y1], yb, t, s, k) => lay(o, P, bg, m, [x0, y0, x1, y1], (x, y) => { const h = cl((yb - y) / (yb - y0 - 6)); return [x + (Math.sin(t * 8.6 + y * 0.27 + k) * 1.7 + Math.sin(t * 13 - y * 0.5) * 0.8) * h, y > yb ? y : yb - (yb - y) / (s * (1 + 0.1 * Math.sin(t * 7.9 + x * 0.24 + k) + 0.07 * Math.sin(t * 12.7 + x * 0.6)))]; });
  // 火星：從 (x, y) 往上飄，越高越紅越暗
  const spark = (o, t, x, y, w, h, n, k, r = 0.32) => { for (let i = 0; i < n; i++) { const u = t * r * (0.7 + hs(i, k) * 0.7) + hs(i, k + 1), v = mod(u, 1), z = i + Math.floor(u) * 31, X = x + (hs(z, k + 2) - 0.5) * w + Math.sin(v * 7 + z) * (2 + v * 5) + v * 4, Y = y - v * h * (0.6 + hs(z, k + 3) * 0.4), a = 1 - v * v; dot(o, X, Y, v < 0.3 ? [255, 232, 150] : v < 0.65 ? [255, 166, 66] : [214, 84, 40], a); if (hs(z, k + 4) > 0.7 && v < 0.5) dot(o, X, Y - 1, [255, 190, 90], a * 0.7); } };
  const star = (o, x, y, r, a, c = [255, 255, 255]) => { r = Math.round(r); if (a <= 0 || r < 0) return; dot(o, x, y, c, a); for (let k = 1; k <= r; k++) for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k]]) dot(o, x + dx, y + dy, c, a * (1 - k / (r + 1))); };
  // 水面上短短的亮線，一下出現一下不見
  const glint = (o, t, ok, [x0, y0, x1, y1], n, c, k, len = 3, sp = 0.6) => { for (let i = 0; i < n; i++) { const u = t * sp * (0.7 + hs(i, k) * 0.6) + hs(i, k + 1), z = i + Math.floor(u) * 53, X = Math.floor(x0 + hs(z, k + 2) * (x1 - x0)), Y = Math.floor(y0 + hs(z, k + 3) * (y1 - y0)), a = Math.sin(mod(u, 1) * Math.PI), L = 1 + Math.round(hs(z, k + 4) * len * (0.5 + (Y - y0) / (y1 - y0))); for (let d = 0; d < L; d++) if (X + d < W && ok[Y * W + X + d]) dot(o, X + d, Y, c, a * 0.9); } };
  // 水面盪開的圈，q 是壓扁多少
  const ring = (o, ok, x, y, R, q, c, a) => { if (R < 1 || a <= 0) return; for (let k = 0, n = Math.ceil(R * 6.4), p = new Set(); k < n; k++) { const X = Math.round(x + Math.cos(k / n * 6.283) * R), Y = Math.round(y + Math.sin(k / n * 6.283) * R * q), i = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && ok[i] && !p.has(i)) { p.add(i); add(o, i, c, Math.min(1, a)); } } };
  // 熱氣：一團一團往上飄，中間實、邊上是網點，越高越淡
  const mist = (o, t, x, y, h, w, n, k, a, c, big = 1) => { for (let i = 0; i < n; i++) { const u = t * (0.16 + hs(i, k + 1) * 0.07) + hs(i, k), v = mod(u, 1), z = i + Math.floor(u) * 17, X = Math.round(x + (hs(z, k + 2) - 0.5) * w * 0.35 + Math.sin(v * 5 + z + t * 0.5) * w * 0.32 * v), Y = Math.round(y - v * h), r = (1.4 + v * 3.4) * big, q = a * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.12)); if (q <= 0.02) continue; for (let j = -Math.ceil(r); j <= r; j++) for (let e = -Math.ceil(r); e <= r; e++) { const d = Math.hypot(e, j * 1.15) / r; if (d < 0.62 || (d < 1 && (X + e + Y + j) & 1)) dot(o, X + e, Y + j, c, q * (d < 0.62 ? 0.42 : 0.34)); } } };
  // 臉紅：只染皮膚
  const blush = (o, P, x, y, rx, ry, a) => { for (let j = -ry; j <= ry; j++) for (let k = -rx; k <= rx; k++) { const i = (y + j) * W + x + k, d = 1 - Math.hypot(k / (rx + 0.5), j / (ry + 0.5)); if (d > 0 && P[i * 4] > 190 && P[i * 4 + 1] > 120 && P[i * 4] - P[i * 4 + 2] > 24 && dith(cl(a * (0.35 + d)), x + k, y + j) > 0) mix(o, i, [236, 112, 104], 0.5 * a); } };
  const mul = (o, i, a, b, c) => { i *= 4; o[i] *= a; o[i + 1] *= b; o[i + 2] *= c; };
  // 圖的顏色不多，從一塊乾淨的天空或水面把用到的顏色記下來，同樣顏色的才算天空、水面，人不會被算進去
  const pal = (P, boxes) => { const s = new Set(); for (const [a, b, c, d] of boxes) for (let y = b; y < d; y++) for (let x = a; x < c; x++) { const i = (y * W + x) * 4; s.add(P[i] << 16 | P[i + 1] << 8 | P[i + 2]); } return (r, g, b) => s.has(r << 16 | g << 8 | b); };
  const rect = (x, y, L) => L.some(([a, b, c, d]) => x >= a && y >= b && x < c && y < d);
  const starry = (S, ok) => starsOf(S.base, ok);

  // 只留框裡面的那一塊（兩面旗各動各的）
  const maskBox = (S, n, [x0, y0, x1, y1]) => (S.mb ||= {})[n] || (S.mb[n] = S.fl.map((v, i) => v && i % W >= x0 && i % W < x1 && i >= y0 * W && i < y1 * W ? 1 : 0));
  // 流星：每 per 秒一顆，從右上往左下劃過去，只畫在 ok（天空）上
  const meteor = (o, t, ok, per, [x0, x1], [y0, y1], k, c = [226, 234, 255]) => { const u = t / per + 0.35, z = Math.floor(u), v = mod(u, 1) * per / 0.9; if (v > 1.25) return; const X = x0 + hs(z, k) * (x1 - x0), Y = y0 + hs(z, k + 1) * (y1 - y0); for (let j = 0; j < 26; j++) { const q = v * 58 - j, a = (1 - j / 26) * cl((1.25 - v) * 4); if (q < 0) continue; const x = Math.round(X - q), y = Math.round(Y + q * 0.42), i = y * W + x; if (x >= 0 && x < W && y >= 0 && y < H && ok[i]) dot(o, x, y, c, a * a); } };
  // 一塊一塊的雲氣（銀河用）
  const vn = (x, y, k) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), h = (i, j) => hs(i * 7.13 + j * 3.71, k); return (h(a, b) * (1 - p) + h(a + 1, b) * p) * (1 - q) + (h(a, b + 1) * (1 - p) + h(a + 1, b + 1) * p) * q; };

  // 虎牢古關，天快黑：牆頭兩面破旗被風掀起來、草跟著擺、天邊的薄雲慢慢走；他數「一個，兩個」時兩個人先後亮一下，說到「走不動為止」吹過來一陣大一點的風
  CG.out_shan = {
    sex: 1,
    FL: [[[74, 64, 116, 104], 79], [[218, 80, 249, 116], 223]],
    prep(S) { const P = S.base, red = (x, y, r, g, b) => g < r * 0.6 && b < r * 0.66 && r > 56; S.fl = maskOf(P, (x, y, r, g, b) => red(x, y, r, g, b) && this.FL.some(([[a, c, d, e]]) => x >= a && x < d && y >= c && y < e) && !(x < 118 && y > 98 && x > 100)); const m = flood(P, [[90, 78], [88, 92], [98, 84], [230, 96], [234, 102], [228, 92]], (x, y, r, g, b) => S.fl[y * W + x]); S.fl = m; S.bg = holeFill(P, grow(m));
      S.sky = maskOf(P, (x, y, r, g, b, l) => y < 108 && x > 172 && g < r * 0.68 && r > b + 18 && !m[y * W + x] && !(x < 214 && y > 24 + (x - 172) * 0.05 && y > 52)); S.gr = maskOf(P, (x, y, r, g, b, l) => y > 126 && g > r - 6 && g > b + 14); S.gnd = maskOf(P, (x, y, r, g, b, l) => y > 118); S.gb = holeFill(P, grow(S.gr)); },
    draw(S, t, o) { const P = S.base; o.set(P); const c = onC(S, t)('count'), w = onC(S, t)('wind'), G = 1 + (w >= 0 ? 1.5 * ease(w / 0.8) * Math.exp(-Math.max(0, w - 2.2) * 0.45) : 0), T = t + (w >= 0 ? 2.4 * (1 - Math.exp(-w * 0.5)) : 0);   // 風大的時候走快一點，用加的才不會跳
      fog(o, t, 30, 100, 1.1, -3.2, 4, S.sky, [150, 62, 48]); fog(o, t, 6, 60, 0.8, -2.1, 9, S.sky, [96, 34, 40]); glow(o, 278, 44, 44, [54, 24, 10], 0.32 + 0.1 * Math.sin(t * 0.7), S.sky);
      // 旗子：離旗桿越遠掀得越高
      this.FL.forEach(([B, px], n) => lay(o, P, S.bg, maskBox(S, n, B), [B[0], B[1] - 5, B[2] + 5, B[3] + 5], (x, y) => { const d = Math.max(0, x - px), k = Math.min(1, d / 26), q = Math.sin(T * 4.2 - d * 0.24 + n * 2) * 1.5 + Math.sin(T * 6.7 - d * 0.41 + y * 0.05) * 0.7; return [x - Math.round(Math.sin(T * 2.9 + y * 0.12 + n) * 0.9 * k), y - Math.round(q * k * Math.min(1.7, G))]; }));
      // 草尖擺動
      for (let y = 128; y < H; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, z = Math.sin(t * 1.5 + x * 0.11 + Math.floor(x / 9)) * 0.9 * G, j = i - Math.round(z); if (z > 0.5 || z < -0.5) { if (S.gr[j] && !S.gr[i] && ((x + y) & 1)) cp(o, i, P, j); } }
      // 貼著地面吹過去的沙
      for (let k = 0; k < 16; k++) { const v = mod(hs(k, 21) + T * (0.06 + hs(k, 22) * 0.05), 1), x = Math.round(330 - v * 345), y = Math.round(122 + hs(k, 23) * 54 + Math.sin(v * 9 + k) * 2), a = 0.34 * Math.sin(v * Math.PI) * Math.min(1.8, G); for (let d = 0; d < 4; d++) if (x + d >= 0 && x + d < W && y < H && S.gnd[y * W + x + d] && !(x + d > 134 && x + d < 204 && y < 162)) dot(o, x + d, y, [212, 172, 126], a * (1 - d / 5)); }
      if (c >= 0) [[S.f ? 151 : 150, 116, 151, 83], [184, 112, 181, 75]].forEach(([x, y, hx, hy], k) => { const v = (c - 0.25 - k * 0.95) / 1.5; if (v <= 0 || v >= 1) return; const q = Math.sin(v * Math.PI); glow(o, x, y, 36, [92, 58, 24], 0.75 * q); star(o, hx, hy, 2 + q * 3, q, [255, 232, 170]); }); } };

  // 收攤以後的夜市：近的燈籠一晃一晃，對面攤子的燈和糖人閃著；喊謝謝時對面亮一下，「我怕一放手」地上的白圈從兩個人腳邊往兩側亮起來
  CG.out_xiaoqi = {
    sex: 1,
    prep(S) { const P = S.base; S.warm = maskOf(P, (x, y, r, g, b, l) => r > b + 6 && l > 22); S.flr = maskOf(P, (x, y, r, g, b, l) => y > 96 && !(x > 118 && x < 206 && y < 163)); S.far = maskOf(P, (x, y, r, g, b, l) => x < 78 && y < 66 && l > 22); S.sky = maskOf(P, (x, y, r, g, b, l) => y < 30 && x > 215 && b > r + 14 && l < 74); S.st = starry(S, (x, y) => S.sky[y * W + x + 2] && S.sky[y * W + x - 2]);
      S.ring = []; for (let y = 116; y < 178; y++) for (let x = 84; x < 234; x++) { const i = y * W + x, r = P[i * 4], b = P[i * 4 + 2], d = Math.hypot((x - 159) / 71, (y - 148) / 29); if ((lum(P, i) > 134 || (lum(P, i) > 96 && Math.abs(r - b) < 28)) && d > 0.84 && d < 1.13) S.ring.push([i, Math.abs(Math.atan2(x - 159, (y - 148) * 2.4)) / Math.PI]); } },
    draw(S, t, o) { const P = S.base; o.set(P); const c = onC(S, t)('ring'), w = onC(S, t)('wave'), f = wob(t * 0.7, 1), W1 = w >= 0 ? Math.exp(-Math.max(0, w - 1.2) * 0.9) * ease(w / 0.35) : 0;
      lampG(o, t, 245, 69, 58, 1, 0.95, [66, 40, 12], S.warm); glow(o, 245, 69, 13, [72, 50, 14], 0.22 + 0.5 * f); glow(o, 226, 150, 92, [34, 20, 6], 0.1 + 0.32 * f, S.flr);
      const q = wob(t * 0.6, 7); glow(o, 9, 18, 20, [70, 44, 14], 0.25 + 0.4 * q + 0.7 * W1, S.far); glow(o, 36, 40, 34, [44, 26, 8], 0.12 + 0.3 * q + 0.8 * W1, S.far);
      [[29, 31], [32, 30], [35, 32], [38, 32], [41, 33]].forEach(([x, y], k) => { const v = mod(t * 0.42 + k * 0.37, 2.1); if (v < 0.5) star(o, x, y, 1, Math.sin(v * 2 * Math.PI) * 0.9, [255, 240, 200]); });
      if (W1 > 0.05) for (let k = 0; k < 5; k++) { const v = cl((w - k * 0.12) / 1.5); if (v > 0 && v < 1) dot(o, 43 + Math.sin(k * 2.4) * (5 + v * 7), 27 - v * 13 - (k % 3) * 2, [255, 226, 150], Math.sin(v * Math.PI)); }
      twinkle(o, t, S.st, S.sky); glow(o, 267, 7, 16, [16, 20, 36], 0.4 + 0.12 * Math.sin(t * 0.8), S.sky);
      for (let k = 0; k < 3; k++) { const a = t * (2 + k * 0.7) + k * 2.6; dot(o, 245 + Math.cos(a) * (9 + Math.sin(t * 1.7 + k) * 4), 68 + Math.sin(a * 1.3) * 8, [255, 226, 160], 0.85); }
      const T = c >= 0 ? ease(c / 2.8) * 1.12 : 0, br = c >= 0 ? 0.62 + 0.14 * Math.sin(t * 2.2) : 0; if (T > 0) for (const [i, u] of S.ring) { const v = cl((T - u) * 9); if (v > 0) mix(o, i, u > T - 0.13 ? [255, 250, 226] : [255, 236, 186], v * br); }
      if (T > 0.3) for (let k = 0; k < 14; k++) { const v = mod(hs(k, 61) + t * 0.16, 1), a = hs(k + Math.floor(hs(k, 61) + t * 0.16) * 17, 62) * 6.283, x = 159 + Math.cos(a) * 71, y = 148 + Math.sin(a) * 29 - v * 16; if (Math.abs(Math.atan2(Math.cos(a), Math.sin(a))) / Math.PI < T) dot(o, x + Math.sin(v * 6 + k) * 2, y, [255, 238, 190], 0.75 * Math.sin(v * Math.PI)); } } };

  // 桃溪碼頭，天快亮：河上的霧慢慢往旁邊散；水裡的倒影一開始是糊的，說到倒影那一句才清楚
  CG.out_lian = {
    sex: 1,
    prep(S) { S.wat = maskOf(S.base, (x, y) => y > 128); S.fog = maskOf(S.base, (x, y, r, g, b, l) => y > 40 && y < 97 && x > 92 && l > 98 && r < b + 15 && b < r + 42 && !(x > 122 && x < 158) && !(!S.f && x > 180 && x < 198 && y > 56 && y < 78) && !(S.f && x > 176 && x < 201 && y > 74)); S.warm = maskOf(S.base, (x, y, r, g, b, l) => y < 128 && r > b + 14 && l > 50); },
    draw(S, t, o) { const P = S.base; o.set(P); const c = onC(S, t)('clear'), a = c >= 0 ? ease(c / 2.6) : 0, T = since(S, t), h = (1 - 0.5 * ease(T / 24)) * (1 - 0.6 * a), A = 0.5 + 2.6 * (1 - a) + 1.5 * a * Math.pow(Math.max(0, Math.sin(t * 0.62)), 10);
      for (let y = 129; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = Math.round(A * Math.sin(y * 0.62 - t * 2 + Math.sin(x * 0.045 + t * 0.3)) * cl((y - 127) / 8)), j = y * W + cl(x + d, 0, W - 1); cp(o, i, P, j); if (a < 1 && x > 90 && x < 235) { const e = y * W + cl(x + d + ((x + y) & 1 ? 4 : -4), 0, W - 1); mix(o, i, [P[e * 4], P[e * 4 + 1], P[e * 4 + 2]], 0.5 * (1 - a)); mix(o, i, [100, 126, 134], 0.42 * (1 - a)); } }
      wave(o, t, S.wat, 129, 180, [12, 14, 12], 0.03, 0.55, 1.2, 0.72); glint(o, t, S.wat, [0, 131, 320, 178], 14, [200, 210, 200], 11, 5, 0.4);
      fog(o, t, 38, 98, 1.7 * h, -4.2, 1, S.fog, [222, 224, 214]); fog(o, t, 60, 98, 1.1 * h, -6.5, 5, S.fog, [206, 214, 210]); fog(o, t, 124, 156, 1.2 * (1 - a), -3.4, 3, S.wat, [168, 180, 180]);
      lampG(o, t, 111, 35, 24, 0, 0.5); glow(o, 111, 36, 8, [70, 48, 16], 0.3 + 0.3 * wob(t, 2)); glow(o, 111, 147, 13, [70, 44, 14], 0.25 + 0.3 * wob(t * 0.8, 0), S.wat);
      const r = mod(t, 6.4); for (let k = 0; k < 3; k++) { const v = r - k * 0.45; if (v > 0 && v < 3) ring(o, S.wat, 250, 162, v * 13, 0.26, [44, 48, 44], 1 - v / 3); } } };

  // 劍冢山道的雪夜：她一口一口的白氣、細雪；「讓滿山的劍都看清楚」時雪地上的舊劍由近到遠亮一下
  CG.out_qing = {
    sex: 1,
    SW: [[252, 125, 1], [57, 124, 0], [232, 105, 2], [38, 94, 0], [48, 77, 0], [28, 80, 0], [180, 101, 0], [289, 130, 0]],
    prep(S) { const f = S.f, B = f ? [143, 36, 168, 60] : [138, 41, 163, 62]; S.br = maskOf(S.base, (x, y, r, g, b, l) => x >= B[0] && x < B[2] && y >= B[1] && y < B[3] && l > 34 && b > r + 12 && l < 190); S.cl = S.base.slice(); for (let i = 0; i < N; i++) if (S.br[i]) cp(S.cl, i, S.base, i + (f ? 25 : 24) - (((i / W) | 0) & 1) * 2);
      S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 84 && x > 96 && b > r + 18 && l < 74); S.st = starry(S, (x, y) => S.sky[y * W + x + 2] && S.sky[y * W + x - 2] && y < 66); { const C = pal(S.base, [[100, 0, 130, 30], [260, 0, 320, 12], [110, 40, 122, 60]]); S.sf = flood(S.base, [[110, 5], [300, 4], [180, 10]], (x, y, r, g, b, l) => y < 50 && x > 70 && !inP(S.f ? [[100, 60], [100, 26], [120, 12], [140, 22], [148, 60]] : [[96, 60], [106, 34], [122, 24], [144, 36], [146, 60]], x, y) && !inP(S.f ? [[190, 60], [190, 40], [200, 28], [216, 34], [228, 60]] : [[194, 60], [193, 32], [206, 20], [222, 28], [230, 60]], x, y) && (C(r, g, b) && b > r + 14 || Math.hypot(x - 258, y - 28) < 24)); } S.snow = maskOf(S.base, (x, y, r, g, b, l) => l > 168 && b > r + 6 && y > 70 && !(x > 84 && x < 240)); },
    draw(S, t, o) { o.set(S.cl); const s = onC(S, t)('swords'), [bx, by] = S.f ? [142, 47] : [137, 53]; glow(o, 258, 28, 46, [18, 28, 48], 0.4 + 0.12 * Math.sin(t * 0.8), S.sky); twinkle(o, t, S.st, S.sky); wave(o, t, S.snow, 70, 180, [-16, -11, -4], 0.05, 0.04, 0.5, 0.7);
      // 幾把飛劍偶爾排成一隊飛過天上（場景 j1 本來就有）
      for (let n = 0; n < 3; n++) { const u = mod(t + 5.5, 11) - n * 0.28; if (u < 0 || u > 4.4) continue; const X = Math.round(332 - u * 78), Y = Math.round(20 + n * 7 + u * 3 + n * n); for (let d = -5; d < 17; d++) { const x = X + d, i = Y * W + x; if (x < 0 || x >= W || !S.sf[i]) continue; dot(o, x, Y, d < 4 ? [232, 242, 255] : d < 6 ? [214, 170, 80] : [116, 168, 224], d < 6 ? 0.95 : 0.7 * (1 - (d - 6) / 11)); if (d === 4 || d === 5) for (const e of [-1, 1]) if (S.sf[i + e * W]) dot(o, x, Y + e, [190, 146, 66], d === 4 ? 0.9 : 0); } }
      const u = mod(t + 0.6, 2.7); for (let n = 0; n < 10; n++) { const v = u - n * 0.1; if (v < 0 || v > 2) continue; const a = Math.sin(Math.PI * cl(0.12 + v / 2.2)) * 1.05, r = 2 + v * 2.7, x = bx + 3 + v * 12 + hs(n, 41) * 3, y = by - v * 4.4 + (hs(n, 42) - 0.5) * 6 * v; for (let j = -7; j <= 7; j++) for (let k = -7; k <= 7; k++) { const d = Math.hypot(k, j * 1.2) / r; if (d < 1 && a * (1.25 - d) > bay(Math.round(x) + k, Math.round(y) + j)) dot(o, x + k, y + j, [174, 196, 222], 0.34); } }
      for (let k = 0; k < 34; k++) { const z = k % 3, v = mod(hs(k, 51) + t * (0.03 + z * 0.018), 1), x = mod(hs(k, 52) * W - t * (5 + z * 4) + Math.sin(t * 0.7 + k) * 4, W); dot(o, x, v * H, [240, 246, 255], 0.4 + z * 0.2); }
      if (s >= 0) this.SW.forEach(([x, y, big], k) => { if (big === 2 && !S.f) return; if (k === 7 && S.f) { x = 303; y = 131; } const v = (s - 1.7 - k * 0.32) / 1.1; if (v < 0) return; if (v < 1) { const q = Math.sin(v * Math.PI); for (let j = -9; j <= 9; j++) { const e = 1 - Math.abs(j / 9 - (v * 2.4 - 1.2)) * 2; if (e > 0) dot(o, x, y + j, [255, 255, 255], e); } star(o, x, y - 5, 3 + q * (big === 1 ? 7 : 5), q, [236, 246, 255]); glow(o, x, y, 13, [60, 84, 120], q); } else if (Math.sin(t * (1.1 + hs(k, 8)) + k * 2) > 0.9) star(o, x, y - 5, 2, 0.8, [220, 236, 255]); }); } };

  // 收攤的夜市：近的兩盞燈籠火苗晃，地上的影子跟著擺；「再走回來」最遠的那盞先熄
  CG.out_mo = {
    sex: 1,
    FAR: [[159, 40], [122, 35], [86, 24]],
    prep(S) { S.warm = maskOf(S.base, (x, y, r, g, b, l) => r > b + 8 && l > 24); S.flr = maskOf(S.base, (x, y, r, g, b, l) => y > 118 && x > 60 && x < 300 && r > b && l > 20 && !(S.f ? x > 114 && x < 206 && y < 168 : x > 170 && x < 241 && y < 168) && !(x > 232 && y < 168)); S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 60 && b > r + 14 && l < 60); S.lt = this.FAR.map(([cx, cy]) => maskOf(S.base, (x, y, r, g, b, l) => Math.hypot((x - cx) / 7.5, (y - cy) / 8) < 1 && l > 46 && Math.abs(r - b) < 60)); },
    draw(S, t, o) { o.set(S.base); const d = onC(S, t)('dim'), f = wob(t * 0.7, 1), f2 = wob(t * 0.7, 4); [[195, 43, 1], [236, 42, 4]].forEach(([x, y, k]) => { lampG(o, t, x, y, 44, k, 0.9, [70, 38, 10], S.warm); glow(o, x, y, 12, [70, 46, 12], 0.2 + 0.5 * wob(t * 0.7, k)); });
      glow(o, S.f ? 175 : 210, 164, 92, [34, 18, 4], 0.1 + 0.32 * (f + f2) / 2, S.flr); glow(o, 190, 14, 22, [14, 16, 30], 0.4, S.sky);
      // 腳邊的影子：兩盞燈各拉一條，燈晃影子就晃
      for (const [fx, w] of S.f ? [[137, 14], [181, 15]] : [[188, 12], [222, 14]]) for (let y = 163; y < H; y++) for (const [q, k] of [[f, -0.75], [f2, 0.42]]) { const X = fx + (y - 160) * (k + (q - 0.5) * 0.9); for (let x = Math.round(X - w / 2); x < X + w / 2; x++) { const i = y * W + x; if (S.flr[i] && 0.62 * (1 - Math.abs(x - X) / w) > bay(x, y) * 0.7) mul(o, i, 0.72, 0.72, 0.8); } }
      this.FAR.forEach(([x, y], k) => { const off = k === 2 ? 0.3 : k === 1 ? 2.4 : 99, v = d >= 0 ? d - off : -1, a = v < 0 ? 1 : v < 0.7 ? (Math.sin(v * 38) > 0 ? 0.9 : 0.25) : 0, br = (0.62 - k * 0.1) * (0.82 + 0.18 * wob(t * 0.6, 9 + k)) * a; if (a <= 0) { if (v < 3) for (let n = 0; n < 5; n++) { const u = (v - 0.7) * 0.5 - n * 0.09; if (u > 0 && u < 1) dot(o, x + Math.sin(u * 7 + n) * 2, y - 8 - u * 14, [150, 146, 156], (1 - u) * 0.6); } return; } for (let i = 0; i < N; i++) if (S.lt[k][i]) { const l = lum(S.base, i); mix(o, i, [Math.min(255, l * 1.5 + 40), l * 1.1 + 18, l * 0.4], br); } glow(o, x, y, 24, [54, 28, 8], 0.8 * br); });
      for (let k = 0; k < 2; k++) { const a = t * (2.1 + k) + k * 3; dot(o, (k ? 236 : 195) + Math.cos(a) * (9 + Math.sin(t * 1.7) * 3), 42 + Math.sin(a * 1.3) * 7, [255, 226, 160], 0.85); } } };

  // 月下狐冢：狐火慢慢飄、尾巴輕輕擺，地上尾巴的影子跟著擺（作者 12-29：影子伸過去圈住主角的那一段拿掉）；牽著手那一句尾巴搖得大一點，月光亮一點
  CG.out_jiu = {
    sex: 1,
    FL: [[22, 145], [50, 161], [269, 160], [298, 146]],
    prep(S) { const P = S.base, white = (r, g, b, l) => l > 104 && r < b + 22;
      const T = [[119, 36], [128, 38], [134, 48], [134, 70], [138, 84], [130, 98], [128, 110.5], [99, 110.5], [99.5, 107], [104, 101], [112, 97], [92, 88], [90, 70], [98, 48], [108, 44]];
      const m = flood(P, [[121, 43], [130, 46], [116, 54], [106, 56], [110, 70], [100, 74], [106, 88], [118, 90], [112, 103], [125, 75]], (x, y, r, g, b, l) => inP(T, x, y) && white(r, g, b, l)), g = grow(m); for (let i = 0; i < N; i++) if (g[i] && !m[i] && !(i % W < 134 && ((i / W) | 0) < 98 && lum(P, i) < 80)) g[i] = 0; S.tail = g; S.bg = holeFill(P, grow(g)); S.red = maskOf(P, (x, y, r, g, b) => r > g + 34 && r > b + 14);
      S.sh = flood(P, [[120, 145], [100, 145], [100, 160], [112, 165], [130, 160], [95, 131]], (x, y, r, g, b, l) => y > 126 && x > 58 && x < 146 && b > g + 20 && b > r + 26 && l < 92 && !(x > 116 && x < 123 && y > 160)); S.she = grow(S.sh); S.lt = holeFill(P, maskOf(P, (x, y, r, g, b, l) => S.she[y * W + x] || (l < 118 && y > 126 && y < 176 && x > 62 && x < 134))); for (let i = 0; i < N; i++) if (S.she[i] && !S.sh[i] && lum(P, i) > 128) cp(S.lt, i, P, i); S.sky = maskOf(P, (x, y, r, g, b, l) => y < 78 && b > r + 6 && l < 92 && !(x < 94 && y > 26) && !rect(x, y, [[138, 28, 196, 78]])); S.gnd = maskOf(P, (x, y, r, g, b, l) => y > 88 && y < 118 && l < 128 && !(x > 88 && x < 200)); S.lit = maskOf(P, (x, y, r, g, b, l) => l > 40 && !rect(x, y, [[110, 28, 196, 130]]));
      S.st = starsOf(P, (x, y) => y < 60 && S.sky[y * W + x] || (y < 60 && x > 200)); S.fl = maskOf(P, (x, y, r, g, b, l) => l > 176 && this.FL.some(([a, c]) => Math.abs(x - a) < 17 && y > c - 13 && y < c + 9)); S.fb = holeFill(P, grow(S.fl)); },
    draw(S, t, o) { const P = S.base; o.set(P); const c = onC(S, t)('sway'), big = 1 + (c >= 0 ? 0.5 * ease(c / 1.6) : 0);
      // 尾巴上離根部 (X, Y) 的那一點這時候被帶開多少
      const sw = (X, Y) => { const r = Math.hypot(X, Y), d = 2.4 * big * Math.pow(r / 52, 1.7) * Math.sin(t * 1.5 - r * 0.035 + Math.atan2(X, -Y) * 1.6); return [-Y / (r + 0.1) * d, X / (r + 0.1) * d]; };
      lay(o, P, S.bg, S.tail, [84, 28, 142, 114], (x, y) => { const [a, b] = sw(x - 142, y - 92); return [x + a, y + b]; }, S.red);
      // 影子是同一條尾巴上下翻過來、壓到四成八：用一樣的公式算，擺的方向和快慢就會一樣。影子移開的地方補回石板，蓋到的地方把石板壓暗
      for (let y = 128; y < 178; y++) for (let x = 60; x < 134; x++) { const i = y * W + x; if (S.red[i]) continue; const [a, b] = sw(x - 130, (y - 148) / -0.48), q = cl((132 - x) / 14), X = Math.round(x + a * q), Y = Math.round(y - b * 0.7 * q), v = Y >= 127 && Y < H && X > 58 && S.sh[Y * W + X]; if (v && S.sh[i]) continue; if (S.she[i]) cp(o, i, S.lt, i); if (v) mul(o, i, 0.35, 0.39, 0.54); }
      lay(o, P, S.fb, S.fl, [4, 128, 68, 172], (x, y) => [x - Math.round(Math.sin(t * 1.1 + (x > 36 ? 1.4 : 0)) * 1.4 * cl((174 - y) / 34)), y]); lay(o, P, S.fb, S.fl, [250, 128, 316, 172], (x, y) => [x - Math.round(Math.sin(t * 1.1 + (x > 283 ? 3 : 2)) * 1.4 * cl((174 - y) / 34)), y]);
      glow(o, 160, 36, 60, [26, 30, 40], 0.3 + 0.12 * Math.sin(t * 0.7), S.sky); twinkle(o, t, S.st); fog(o, t, 88, 118, 0.5, 2, 2, S.gnd, [120, 134, 156]); glow(o, 224, 85, 13, [52, 30, 8], 0.45 + 0.3 * wob(t * 0.8, 1), S.lit); glow(o, 306, 85, 13, [52, 30, 8], 0.45 + 0.3 * wob(t * 0.8, 4), S.lit); glow(o, 54, 72, 24, [44, 22, 6], 0.3 + 0.2 * wob(t * 0.7, 2), S.lit);
      [[84, 24, 10, 6, 0], [240, 62, 9, 7, 2], [282, 112, 8, 5, 4], [34, 128, 9, 5, 5.5], [214, 104, 6, 4, 7], [290, 46, 9, 6, 9]].forEach(([x, y, a, b, s], k) => { const X = x + Math.sin(t * 0.5 + s) * a, Y = y + Math.sin(t * 0.8 + s * 1.3) * b, q = 0.75 + 0.25 * Math.sin(t * 0.9 + s); glow(o, X, Y - 2, 18, [22, 48, 98], 0.8 * q); flame(o, X, Y, t, k < 3, q, k); });
      if (c >= 0) glow(o, 160, 36, 60, [16, 18, 24], 0.5 * ease(c / 1.6), S.sky); } };

  // 水晶石窟：火把一照，水晶從近到遠一片一片亮；她再舉高一點，整個石窟又亮一層
  CG.out_tie = {
    sex: 1,
    prep(S) { const P = S.base; S.cry = maskOf(P, (x, y, r, g, b, l) => { const M = Math.max(r, g, b), n = Math.min(r, g, b); return b > 88 && b >= r - 12 && M - n > 26 && l > 62 && !rect(x, y, [[103, 40, 160, 176], [158, 26, 206, 172]]); }); S.fl = flood(P, [[158, 26], [157, 20], [160, 30]], (x, y, r, g, b) => x > 142 && x < 172 && y > 6 && y < 37 && r > 186 && r > b + 70); S.bg = holeFill(P, grow(grow(S.fl))); S.rock = maskOf(P, (x, y, r, g, b, l) => !S.cry[y * W + x] && l > 16);
      S.pt = []; for (let k = 0; k < 5000 && S.pt.length < 64; k++) { const x = 3 + Math.floor(hs(k, 61) * 314), y = 3 + Math.floor(hs(k, 62) * 174), i = y * W + x; if (S.cry[i] && lum(P, i) > 150 && S.pt.every(([a, b]) => Math.hypot(a - x, b - y) > 9)) S.pt.push([x, y, Math.hypot(x - 157, y - 24)]); } },
    draw(S, t, o) { const P = S.base; o.set(P); const on = onC(S, t), l = on('light'), h = on('high'), R = l >= 0 ? l * 92 : 0, H2 = h >= 0 ? ease((h - 1.6) / 1.2) : 0, R2 = h >= 0 ? (h - 1.6) * 130 : -1, f = wob(t * 1.1, 2);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = Math.hypot(x - 157, y - 24), v = dith(cl((R - d) / 30), x, y, 3); if (S.cry[i]) { if (v < 1) mul(o, i, 0.42 + 0.58 * v, 0.42 + 0.58 * v, 0.55 + 0.45 * v); const e = 1 - Math.abs(R - d - 6) / 16; if (e > 0 && l < 4 && e > bay(x, y)) add(o, i, [54, 52, 50], 1); if (R2 > d) add(o, i, [22, 20, 20], dith(0.9 * cl((R2 - d) / 40), x, y)); const e2 = 1 - Math.abs(R2 - d - 6) / 18; if (R2 > 0 && e2 > bay(x, y)) add(o, i, [40, 36, 30], 1); if (Math.sin(x * 0.11 + y * 0.17 - t * 1.6) > 0.86) add(o, i, [24, 24, 26], v); } else if (v < 1) { const e = 1 - 0.28 * (1 - v) * cl((d - 30) / 70); mul(o, i, e, e, e); } }
      glow(o, 157, 22, 92 + 40 * H2, [60, 28, 6], 0.18 + 0.36 * f + 0.22 * H2, S.rock); glow(o, 157, 20, 24, [70, 36, 8], 0.25 + 0.4 * f); fire(o, P, S.bg, S.fl, [140, -2, 176, 37], 36, t, 1.02 + 0.3 * H2, 1); spark(o, t, 157, 14, 10, 34, 7, 71, 0.45);
      S.pt.forEach(([x, y, d], k) => { if (d > R) return; const v = Math.sin(t * (1.5 + hs(k, 63) * 1.6) + k * 2.3) * 0.7 + (f - 0.5) * 1.1, z = v - (H2 ? 0.34 : 0.62); if (z > 0) star(o, x, y, z > 0.2 ? (H2 ? 4 : 3) : 1, Math.min(1, 0.5 + z * 2), k & 1 ? [255, 246, 255] : [255, 240, 208]); }); } };

  // 霞光沙洲：浪花推上來又退回去，水面的紅光一直閃；「第一口只准你吃」霞光再亮，她的臉跟著紅
  CG.out_jinling = {
    sex: 1,
    prep(S) { const P = S.base, f = S.f; const sk = pal(P, [[0, 0, 60, 100], [276, 0, 320, 100], [84, 0, 120, 100]]), wt = pal(P, [[272, 104, 320, 134], [272, 150, 320, 180], [200, 104, 212, 112]]), leg = (x, y) => f ? rect(x, y, [[148, 138, 182, 166], [212, 138, 246, 166]]) : rect(x, y, [[148, 136, 182, 168], [212, 138, 246, 168]]); S.ppl = maskOf(P, (x, y, r, g, b) => (f ? rect(x, y, [[126, 14, 192, 142], [148, 140, 180, 164], [196, 26, 264, 146], [212, 144, 246, 164]]) : rect(x, y, [[128, 14, 200, 142], [148, 140, 180, 166], [203, 34, 264, 144], [212, 142, 246, 166]])) && !(y < 102 ? sk(r, g, b) : wt(r, g, b) && !(leg(x, y) && r > 236 && g > 170)));
      S.sea = maskOf(P, (x, y, r, g, b, l) => y > 102 && !S.ppl[y * W + x] && inP([[96, 102], [320, 102], [320, 180], [128, 180], [118, 156], [150, 144], [120, 136], [84, 126], [34, 116], [40, 112], [92, 112]], x, y)); S.foam = maskOf(P, (x, y, r, g, b, l) => l > 196 && r - b < 84 && y > 107 && !S.ppl[y * W + x] && !rect(x, y, [[62, 108, 78, 122], [140, 150, 260, 172]])); S.bg = holeFill(P, grow(S.foam)); S.sky = maskOf(P, (x, y, r, g, b, l) => y < 102 && !S.ppl[y * W + x] && Math.hypot(x - 70, y - 26) > 7); S.st = []; },
    draw(S, t, o) { const P = S.base; o.set(P); const s = onC(S, t)('sun'), a = s >= 0 ? ease((s - 1) / 2.6) : 0;
      wave(o, t, S.sea, 103, 180, [20, 8, 4], 0.05, 0.4, 1.2, 0.6); lay(o, P, S.bg, S.foam, [28, 104, 320, 180], (x, y) => { const d = Math.sin(t * 0.85 + x * 0.008) * 2.6 * cl((y - 104) / 26, 0.3); return [x - d * 1.6, y - d]; }, S.ppl);
      // 跟在浪花後面的一層薄水
      const d0 = Math.sin(t * 0.85) * 0.5 + 0.5; for (let x = 30; x < 150; x++) { const y0 = x < 90 ? 117 + (x - 34) * 0.2 : 128 + (x - 90) * 0.24; for (let k = 0; k < 2 + d0 * 5; k++) { const y = Math.round(y0 + 3 + k), i = y * W + x; if (!S.foam[i] && !S.ppl[i] && (1 - k / 8) * d0 > bay(x, y) * 0.9) mix(o, i, [236, 150, 116], 0.4); } }
      glint(o, t, S.sea, [90, 104, 320, 178], 60, [255, 232, 186], 21, 5, 0.8); glint(o, t, S.sea, [60, 108, 84, 122], 8, [255, 250, 226], 31, 5, 1);
      if (a) { for (let y = 4; y < 103; y++) for (let x = 0; x < W; x++) { const i = y * W + x, q = S.sky[i] ? dith(a * cl((y - 4) / 46) * (0.8 + 0.08 * Math.sin(t)), x, y) : 0; if (q > 0) add(o, i, [30, 18, 0], q); } tint(o, S.sea, [26, 18, 2], a * 0.8); glint(o, t, S.sea, [100, 104, 320, 178], Math.round(50 * a), [255, 246, 200], 41, 6, 0.9); const [A, B] = S.f ? [[230, 43], [238, 45]] : [[227, 53], [237, 53]]; blush(o, P, A[0], A[1], 3, 2, a); blush(o, P, B[0], B[1], 3, 2, a); }
      glow(o, 70, 26, 18, [30, 20, 16], 0.4 + 0.1 * Math.sin(t * 0.9), S.sky); } };

  // 墓園入口：石燈籠照著碗邊，地上薄霧慢慢飄；白幡輕輕動，「風停了」就完全不動
  CG.out_shenyan = {
    sex: 1,
    prep(S) { const P = S.base; S.ban = maskOf(P, (x, y, r, g, b, l) => l > 112 && ((x > 184 && x < 201 && y > 48 && y < 99 && !(y > 78 && x < 188 - (y - 78) * 0.25)) || (x > 263 && x < 281 && y > 46 && y < 101)) && Math.abs(r - b) < 42); const b2 = flood(P, [[193, 60], [192, 75], [190, 90], [272, 60], [271, 75], [270, 90]], (x, y) => S.ban[y * W + x]); S.ban = b2; S.bg = holeFill(P, grow(grow(b2))); S.bowl = maskOf(P, (x, y, r, g, b, l) => x > 124 && x < 226 && y > 138 && y < 172 && l > 120); S.warm = maskOf(P, (x, y, r, g, b, l) => r > b - 4 && l > 30 && y > 60); S.ppl = maskOf(P, (x, y) => inP(S.f ? [[60, 164], [76, 40], [112, 30], [122, 60], [142, 46], [162, 70], [172, 146], [120, 164]] : [[56, 164], [76, 60], [96, 42], [120, 60], [140, 38], [166, 66], [176, 150], [120, 164]], x, y)); S.gnd = maskOf(P, (x, y, r, g, b, l) => y > 104 && !S.ppl[y * W + x] && !S.bowl[y * W + x] && !rect(x, y, [[166, 90, 192, 128]])); S.sky = maskOf(P, (x, y, r, g, b, l) => y < 62 && b > r + 10 && l < 130); },
    draw(S, t, o) { const P = S.base; o.set(P); const s = onC(S, t)('still'), a = s >= 0 ? 1 - ease((s - 0.2) / 1.4) : 1;
      if (a > 0.02) lay(o, P, S.bg, S.ban, [178, 48, 288, 102], (x, y) => [x - a * (Math.sin(t * 1.9 + y * 0.09 + (x > 230 ? 1.4 : 0)) * 2.2 + Math.sin(t * 3.3 - y * 0.2) * 0.8) * Math.pow(cl((y - 48) / 48), 1.3), y]);
      fog(o, t, 104, 152, 0.75, 2.2, 1, S.gnd, [130, 146, 168]); fog(o, t, 140, 180, 0.7, -1.7, 4, S.gnd, [126, 142, 164]);
      lampG(o, t, 180, 112, 62, 3, 1, [66, 36, 10], S.warm); glow(o, 180, 112, 10, [80, 54, 18], 0.3 + 0.4 * wob(t * 0.8, 3)); for (let i = 0; i < N; i++) if (S.bowl[i]) { const x = i % W, y = (i / W) | 0; if (dith(0.7 * wob(t * 0.8, 3) * cl(1.3 - Math.hypot(x - 180, y - 112) / 70), x, y, 3) > 0) add(o, i, [34, 18, 2], 1); }
      const cx = mod(t * 2.4 + 60, 300) - 40; for (let y = 10; y < 34; y++) for (let x = 0; x < 190; x++) { const i = y * W + x, m = 1 - Math.hypot((x - cx) / 40, (y - 22 - Math.sin(x * 0.12) * 1.5) / 6); if (m > 0 && m > bay(x, y) * 0.8 && (S.sky[i] || Math.hypot(x - 101, y - 20) < 9)) mix(o, i, [74, 94, 122], 0.5); } glow(o, 101, 20, 30, [20, 28, 42], 0.36 + 0.08 * Math.sin(t * 0.8), S.sky); } };

  // 烽火台的黃昏：火盆一直燒，兩個人的臉忽明忽暗；「你准不准」火苗小一下，「准」又旺起來
  CG.out_ruyan = {
    sex: 1,
    prep(S) { const P = S.base; S.fl = maskOf(P, (x, y, r, g, b) => x < 47 && y > 54 && y < 103 && r > 188 && r > b + 96); S.bg = holeFill(P, grow(S.fl)); S.coal = maskOf(P, (x, y, r, g, b) => x < 44 && y > 106 && y < 138 && r > 170 && r > b + 80); const sk = pal(P, [[50, 0, 60, 98], [276, 0, 320, 98], [62, 0, 90, 14]]); S.lit = maskOf(P, (x, y, r, g, b, l) => l > 26 && !(y < 100 && sk(r, g, b)) && (inP([[66, 180], [70, 100], [90, 60], [92, 10], [150, 16], [152, 60], [160, 180]], x, y) || inP([[150, 116], [164, 60], [180, 28], [222, 28], [250, 110], [264, 180], [168, 180]], x, y))); S.wall = maskOf(P, (x, y, r, g, b, l) => y > 98 && l > 40 && !S.lit[y * W + x]); S.sash = maskOf(P, (x, y, r, g, b, l) => y > 116 && x > 164 && x < 266 && r > 190 && g > 156 && b < 176 && r > b + 34); S.bs = holeFill(P, grow(S.sash)); },
    draw(S, t, o) { const P = S.base; o.set(P); const on = onC(S, t), f = on('fire'), s = on('smile'), dip = f >= 0 ? ease((f - 0.6) / 1.2) * (s >= 0 ? 1 - ease((s - 0.3) / 0.5) : 1) : 0, up = s >= 0 ? ease((s - 0.3) / 0.6) * (0.35 + 0.65 * Math.exp(-Math.max(0, s - 1) * 0.5)) : 0, z = 1 - 0.36 * dip + 0.34 * up, k = wob(t * 1.1, 2);
      lay(o, P, S.bs, S.sash, [160, 116, 268, 180], (x, y) => { const r = Math.hypot(x - 200, y - 108) / 70; return [x - Math.sin(t * 1.6 - r * 4) * 0.8 * r, y - Math.sin(t * 2.1 - r * 5) * 2 * r]; });
      glow(o, 20, 88, 216, [58, 26, 4], (0.12 + 0.4 * k) * z, S.lit); glow(o, 20, 92, 130, [52, 24, 4], (0.14 + 0.42 * k) * z, S.wall); glow(o, 20, 78, 60, [60, 24, 4], 0.4 * z);
      for (let i = 0; i < N; i++) if (S.coal[i]) add(o, i, [56, 30, 6], (wob(t * 1.2, Math.floor((i % W) / 5) * 1.3) - 0.5) * 1.2); fire(o, P, S.bg, S.fl, [0, 30, 58, 103], 102, t, z, 3); spark(o, t, 20, 74, 26, 66 + 26 * up, Math.round(12 - 5 * dip + 18 * up), 81, 0.36); } };

  // 桃溪村口的營火：「它指著你」天上那顆星亮一下；唱歌的時候火星跟著往上飄
  CG.out_aishan = {
    sex: 1,
    prep(S) { const P = S.base; S.fl = maskOf(P, (x, y, r, g, b) => x > 163 && x < 206 && y > 108 && y < 148 && r > 200 && r > b + 118); S.bg = holeFill(P, grow(grow(S.fl))); S.lit = maskOf(P, (x, y, r, g, b, l) => y > 40 && l > 22 && r > b - 30 && !S.fl[y * W + x]); S.sky = maskOf(P, (x, y, r, g, b, l) => y < 84 && b > r + 16 && l < 74); S.st = starry(S, (x, y) => S.sky[y * W + x + 2] && S.sky[y * W + x - 2] && Math.hypot(x - 169, y - 21) > 9); },
    draw(S, t, o) { const P = S.base; o.set(P); const on = onC(S, t), p = on('star'), s = on('sing'), a = s >= 0 ? ease(s / 2) : 0, k = wob(t * 1.1, 5);
      glow(o, 185, 138, 132, [54, 26, 6], 0.1 + 0.42 * k, S.lit); glow(o, 185, 136, 34, [58, 28, 6], 0.24 + 0.3 * k); fire(o, P, S.bg, S.fl, [156, 92, 214, 148], 147, t, 1 + 0.12 * a, 4); spark(o, t, 185, 122, 22, 74 + 34 * a, Math.round(9 + 22 * a), 91, 0.3 - 0.06 * a);
      twinkle(o, t, S.st); const b = p >= 0 ? Math.exp(-Math.max(0, p - 0.8) * 0.7) * ease(p / 0.5) : 0, r = 3 + 1.2 * Math.sin(t * 1.4) + 11 * b + (p >= 0 ? 1.5 : 0); star(o, 169, 21, r, 1, [236, 246, 255]); glow(o, 169, 21, 11 + 20 * b, [44, 60, 96], 0.45 + 0.5 * b, S.sky); if (b > 0.2) for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let q = 1; q < 5 * b; q++) dot(o, 169 + x * q, 21 + y * q, [206, 226, 255], b * (1 - q / 6)); } };

  // 摘星台：雲海慢慢流；雲破一個洞，洞裡那盞米粒大的燈亮起來；渾天儀上有很淡的光轉過去
  CG.out_yaoguang = {
    sex: 1,
    prep(S) { const P = S.base, C = [[0, 62], [106, 62], [104, 80], [90, 92], [106, 101], [114, 112], [92, 116], [90, 108], [72, 106], [68, 122], [0, 144]]; S.cloud = maskOf(P, (x, y, r, g, b, l) => l > 96 && b > r + 6 && (inP(C, x, y) || (y > 68 && y < 88 && ((x > 184 && x < 196) || (x > 204 && x < 226) || x > 314)))); S.hole = maskOf(P, (x, y, r, g, b, l) => x > 16 && x < 100 && y > 86 && y < 120 && l < 70); S.gold = maskOf(P, (x, y, r, g, b, l) => x > 224 && x < 317 && y > 22 && y < 122 && r > b + 34 && l > 60); S.halo = maskOf(P, (x, y, r, g, b, l) => { const d = Math.hypot(x - 121, y - 60); return d > 14 && d < 20 && r > b + 12 && l > 50 && x < 138; }); S.st = starry(S, (x, y) => y < 60 && !(x > 98 && x < 176 && y > 28) && !(x > 226 && x < 316 && y > 20));
      // 銀河：場景（yq3）的天上本來就有一大條，從左下斜到右上；渾天儀的圈圈中間也看得到
      { const C = pal(P, [[0, 0, 96, 66], [186, 0, 222, 66]]), m = maskOf(P, (x, y, r, g, b, l) => y < 73 && b > r + 12 && l < 66 && C(r, g, b)), q = new Uint8Array(N); let L = [5, 95 * 1, 200, 300, 60 * W + 5, 60 * W + 200]; while (L.length) { const i = L.pop(); if (i < 0 || i >= N || q[i] || !m[i]) continue; q[i] = 1; const x = i % W; if (x) L.push(i - 1); if (x < W - 1) L.push(i + 1); L.push(i - W, i + W); }
        for (let y = 24; y < 73; y++) for (let x = 226; x < 316; x++) if (m[y * W + x] && Math.hypot(x - 270, y - 66) < 42) q[y * W + x] = 1; S.sk = q; }
      S.mw = []; S.ms = []; for (let y = 0; y < 73; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!S.sk[i]) continue; const e = (y - (57 - x * 0.155 + 5 * Math.sin(x * 0.021))) / 25, n = vn(x / 26, y / 11, 91) * 0.6 + vn(x / 9, y / 5, 92) * 0.4, v = (1 - Math.abs(e)) * 1.25 * (0.35 + n * 1.25) - 0.16 - (Math.abs(e + 0.08) < 0.2 && n > 0.52 ? 0.3 : 0), q = Math.floor(cl(v) * 4 + bay(x, y)) / 4; if (q > 0) S.mw.push([i, q, x]); if (hs(i, 93) > 0.984 - cl(v) * 0.055) S.ms.push([i, hs(i, 94), cl(v)]); } },
    draw(S, t, o) { const P = S.base; o.set(P); const c = onC(S, t)('lamp'), a = c >= 0 ? ease(c / 1.8) : 0;
      for (const [i, q, x] of S.mw) add(o, i, [84, 62, 132], q * (0.86 + 0.14 * Math.sin(t * 0.5 + x * 0.05))); for (const [i, g, v] of S.ms) { const b = (0.3 + 0.7 * g * g) * (0.7 + 0.3 * Math.sin(t * (0.9 + g * 1.7) + i)); mix(o, i, g > 0.6 ? [246, 246, 255] : [176, 176, 232], b); if (g > 0.975) for (const d of [1, -1, W, -W]) if (S.sk[i + d]) mix(o, i + d, [214, 218, 255], b * 0.55); }
      meteor(o, t, S.sk, 7, [90, 300], [2, 24], 71);
      for (let y = 101; y < 113; y++) for (let x = 56; x < 71; x++) { const i = y * W + x; if (P[i * 4] > P[i * 4 + 2] - 6) mix(o, i, [26, 30, 58], 1); }
      fog(o, t, 60, 146, 1, 4.6, 1, S.cloud, [240, 242, 255]); wave(o, t, S.cloud, 60, 146, [-24, -22, -14], 0.045, 0.13, 0.55, 0.62); fog(o, t, 86, 120, 1.7 * (1 - a) + 0.25, 5.5, 3, S.hole, [150, 158, 200]);
      const l = c >= 0 ? cl((c - 0.7) / 0.5) : 0; if (l) { const q = l * (0.72 + 0.28 * wob(t * 0.55, 4)), b = Math.exp(-Math.max(0, c - 1.2) * 0.8); glow(o, 62, 107, 9 + 8 * b, [96, 62, 18], q, S.hole); for (const [x, y] of [[62, 106], [63, 106], [62, 107], [63, 107]]) dot(o, x, y, [255, 224, 140], q); star(o, 62, 107, 1.6 + 5 * b + (Math.sin(t * 1.3) > 0.6 ? 1 : 0), q, [255, 236, 170]); }
      const A = t * 0.7; for (let i = 0; i < N; i++) if (S.gold[i] || S.halo[i]) { const x = i % W, y = (i / W) | 0, th = S.gold[i] ? Math.atan2(y - 66, x - 270) : Math.atan2(y - 60, x - 121), d = Math.abs(mod(th - (S.gold[i] ? A : -A * 1.3) + Math.PI, 6.283) - Math.PI), v = 1 - d / 0.62; if (v > 0) add(o, i, [74, 66, 34], dith(v, x, y)); }
      twinkle(o, t, S.st); } };

  // 青丘林間：小徑旁兩盞石燈籠的光輕輕晃，剛冒頭的藥草偶爾抖一下；把脈那一句，她臉上的紅慢慢變深
  CG.out_baizhi = {
    sex: 1,
    prep(S) { const P = S.base, f = S.f; S.spr = maskOf(P, (x, y, r, g, b, l) => x > 130 && x < 194 && y > 142 && y < 172 && g > r + 14 && g > b + 26 && l > 48); S.bg = holeFill(P, grow(S.spr)); S.red = maskOf(P, (x, y, r, g, b) => x > 192 && x < 226 && y > 56 && y < 68 && r > 214 && r - g > 62 && r - g < 124 && b > 90); S.path = maskOf(P, (x, y, r, g, b, l) => l > 20 && y > 40 && y < 112 && !rect(x, y, f ? [[60, 30, 128, 112], [186, 34, 254, 112], [126, 92, 190, 112]] : [[60, 14, 138, 112], [186, 34, 254, 112], [130, 92, 190, 112]])); S.mist = maskOf(P, (x, y, r, g, b, l) => S.path[y * W + x] && b > r + 4); S.sky = maskOf(P, (x, y, r, g, b, l) => y < 50 && b > r + 10 && l < 130); },
    draw(S, t, o) { const P = S.base; o.set(P); const p = onC(S, t)('pulse'), a = p >= 0 ? ease((p - 0.8) / 3.4) : 0;
      fog(o, t, 52, 114, 0.7, 2, 2, S.mist, [96, 136, 148]); glow(o, 235, 19, 34, [16, 26, 30], 0.4 + 0.1 * Math.sin(t * 0.8), S.sky); [[138, 72, 1], [187, 72, 5]].forEach(([x, y, k]) => { lampG(o, t, x, y, 25, k, 0.95, [76, 34, 10], S.path); glow(o, x, y - 1, 6, [90, 60, 20], 0.3 + 0.4 * wob(t * 0.8, k), S.path); });
      lay(o, P, S.bg, S.spr, [126, 138, 198, 174], (x, y) => { const k = Math.floor((x - 130) / 11), u = mod(t + hs(k, 7) * 5, 3.4 + hs(k, 8) * 2), d = 2.2 * Math.sin(u * 13) * Math.exp(-u * 2.4) + 0.7 * Math.sin(t * 1.1 + k); return [x - d * cl((168 - y) / 18), y]; });
      // 臉上的紅：先淡一點，數到一半才慢慢變成圖上那樣，再深一點
      for (let i = 0; i < N; i++) if (S.red[i]) { const x = i % W, y = (i / W) | 0; if ((1 - a) * 0.8 > bay(x, y) * 0.6) mix(o, i, [246, 206, 180], 0.62 * (1 - a)); } if (a > 0.5) { const q = (a - 0.5) * (1.2 + 0.4 * Math.sin(t * 5.4)); blush(o, P, 203, 63, 5, 3, q); blush(o, P, 212, 62, 4, 2, q); }
      petals(o, t, { n: 8, sec: 10, x: 30, y: -8, w: 300, h: 36, drift: -34, fall: 170, c: [[238, 158, 196], [206, 122, 172]] }, 63);
      for (let k = 0; k < 9; k++) { const x = mod(hs(k, 21) * W + Math.sin(t * 0.3 + k * 2) * 18, W), y = 60 + hs(k, 22) * 70 + Math.sin(t * 0.5 + k) * 9, v = Math.sin(t * (0.9 + hs(k, 23) * 0.7) + k * 2.3); if (v > 0.1 && !rect(x, y, [[56, 10, 150, 112], [186, 30, 256, 172]])) { glow(o, x, y, 5, [40, 60, 16], v); dot(o, x, y, [226, 250, 150], v); } }
      leaves(o, t, { x: 10, y: 4, w: 300, h: 30, fall: 150, n: 4, sec: 9, drift: 12, c: [[110, 84, 48], [78, 100, 62], [134, 92, 50]] }, 6); } };

  // 陰森幽林的老樹：樹幹上兩道新的刀痕先後刻出來、亮一下；霧很慢，紫色的小蘑菇忽明忽暗
  CG.out_moyu = {
    sex: 1,
    prep(S) { const P = S.base; S.fog = maskOf(P, (x, y, r, g, b, l) => y > 84 && y < 172 && l > 12 && l < 100 && b >= r - 3 && b < r + 34 && !rect(x, y, [[112, 30, 186, 172]])); S.mus = maskOf(P, (x, y, r, g, b, l) => y > 116 && b > g + 26 && r > g + 8 && l > 50 && (x < 100 || x > 262)); S.sky = maskOf(P, (x, y, r, g, b, l) => y < 60 && b > r + 4 && l < 90 && x > 190); S.mk = S.f ? [[104, 122, 34], [103, 120, 45]] : [[103, 122, 34], [103, 120, 39]]; S.cut = S.mk.map(([a, b, y]) => maskOf(P, (X, Y, r, g, bb, l) => X >= a && X < b && Y >= y - 1 && Y <= y + 2 && (l > 128 && r > bb + 40))); S.bg = holeFill(P, grow(S.cut[0].map((v, i) => v | S.cut[1][i]))); },
    draw(S, t, o) { const P = S.base; o.set(P); const c = onC(S, t)('mark'); fog(o, t, 86, 150, 0.75, 1.5, 1, S.fog, [84, 108, 112]); fog(o, t, 124, 174, 0.8, -1.1, 4, S.fog, [92, 114, 116]); glow(o, 241, 24, 40, [20, 26, 28], 0.36 + 0.1 * Math.sin(t * 0.7), S.sky);
      for (let i = 0; i < N; i++) if (S.mus[i]) { const x = i % W, v = 0.5 + 0.5 * Math.sin(t * 1.1 + Math.floor(x / 24) * 1.9); add(o, i, [62, 36, 78], v - 0.25); } [[33, 137], [77, 164], [273, 139]].forEach(([x, y]) => glow(o, x, y, 16, [34, 14, 50], 0.7 * (0.5 + 0.5 * Math.sin(t * 1.1 + Math.floor(x / 24) * 1.9)), S.fog));
      S.mk.forEach(([a, b, y], k) => { const u = c >= 0 ? (c - 1 - k * 1.6) / 0.45 : 1, X = b - (b - a) * cl(u); for (let yy = y - 2; yy < y + 4; yy++) for (let x = a - 1; x < b + 1; x++) { const i = yy * W + x; if (S.cut[k][i] && x < X) cp(o, i, S.bg, i); } if (u > 0 && u < 6) { const q = Math.exp(-Math.max(0, u - 1) * 0.7); for (let x = Math.round(X); x < b - 1; x++) dot(o, x, y, [255, 252, 226], q); if (u < 1) { star(o, X, y, 4, 1, [255, 255, 240]); for (let n = 0; n < 6; n++) dot(o, X + 2 + hs(n, 31) * 5, y + 1 + hs(n, 32) * 4 + u * 5, [176, 136, 84], 0.9); } else { glow(o, (a + b) / 2, y, 14, [70, 54, 24], q); star(o, a + 3 + mod((u - 1) * 7, b - a - 4), y, 3 * q, q, [255, 255, 240]); } } }); 
      // 樹精的眼睛：暗處的樹幹上偶爾睜開一下（場景的樹本來就長著眼睛）
      [[284, 52, 0, 0], [29, 47, 1, 3.1], [206, 70, 0, 5.4]].forEach(([x, y, k, p], n) => { const u = mod(t + p, 8.5 + n), a = Math.min(cl(u / 0.35), cl((4.6 - u) / 0.3)); if (a <= 0 || (u > 2.3 && u < 2.45)) return; const C = k ? [232, 74, 50] : [240, 196, 70], w = n === 2 ? 1 : 2; for (const s of [-1, 1]) for (let d = 0; d <= w; d++) { dot(o, x + s * (w + d), y - (d > 0 && a > 0.6 ? 1 : 0), C, a * 0.95); if (d && a > 0.6) dot(o, x + s * (w + d), y, C, a * 0.7); } glow(o, x, y, 7 + w, k ? [54, 12, 6] : [46, 34, 6], a * 0.7); }); } };

  // 海眼燈塔的夜裡：月光在海面碎成一條，燈光隔一陣子掃過去；「歡迎回來」左邊那盞大燈的火苗亮一點
  CG.out_haire = {
    sex: 1,
    prep(S) { const P = S.base, se = pal(P, [[266, 84, 320, 128], [236, 84, 247, 110]]); S.fl = flood(P, [[14, 86], [14, 78], [14, 72]], (x, y, r, g, b, l) => x > 6 && x < 22 && y > 64 && y < 92 && l > 192 && r > 214); S.bg = holeFill(P, grow(S.fl)); S.warm = maskOf(P, (x, y, r, g, b, l) => x < 150 && r > b + 6 && l > 20); S.sea = maskOf(P, (x, y, r, g, b, l) => y > 81 && se(r, g, b) && (inP([[218, 81], [320, 81], [320, 156], [262, 138], [240, 134], [232, 112]], x, y) || inP([[140, 81], [182, 81], [180, 98], [164, 112], [146, 110]], x, y))); S.gold = maskOf(P, (x, y, r, g, b, l) => y > 86 && y < 112 && x > 160 && x < 250 && r > b + 8 && l > 90 && !(x > 168 && x < 226)); S.sky = maskOf(P, (x, y, r, g, b, l) => y < 82 && b > r + 24 && l < 80 && x > 150); S.st = starry(S, (x, y) => S.sky[y * W + x + 2] && S.sky[y * W + x - 2] && y < 70); },
    draw(S, t, o) { const P = S.base; o.set(P); const on = onC(S, t), l = on('lamp'), b = on('beam'), a = l >= 0 ? ease((l - 1.6) / 1.2) : 0, k = wob(t * 0.7, 3);
      ripple(o, P, 267, 84, 300, 119, (y) => Math.sin(y * 1.25 + t * 2.3) * 1.7); wave(o, t, S.sea, 82, 156, [10, 16, 22], 0.05, 0.6, 1.1, 0.68); glint(o, t, S.sea, [264, 86, 296, 134], 26, [236, 238, 214], 51, 6, 1); glint(o, t, S.sea, [222, 86, 320, 150], 16, [120, 150, 176], 61, 5, 0.6);
      const sw = (q) => { if (q < 0 || q > 1) return; const X = 330 - q * 210, s = Math.sin(q * Math.PI) * 1.5; for (let y = 82; y < 156; y++) for (let x = 140; x < W; x++) { const i = y * W + x; if (!S.sea[i]) continue; const d = Math.hypot((x - X - (y - 108) * 0.9) / 50, (y - 108) / 40); if (d < 1 && dith(s * (1 - d), x, y) > 0) add(o, i, [92, 74, 36], dith(s * (1 - d), x, y) * (Math.sin(y * 1.7 + x * 0.08 + t * 3) > -0.1 ? 1 : 0.4)); } }; if (b >= 0) sw((b - 0.4) / 3.2); else sw(mod(t + 5, 9) / 3.2);
      for (let i = 0; i < N; i++) if (S.gold[i]) add(o, i, [44, 30, 6], wob(t * 1.2, i % 13) - 0.45);
      glow(o, 279, 32, 36, [18, 26, 38], 0.4 + 0.1 * Math.sin(t * 0.7), S.sky); twinkle(o, t, S.st); [[250, 112], [290, 122], [303, 115]].forEach(([x, y], n) => glow(o, x, y, 5, [70, 44, 12], 0.5 + 0.5 * Math.sin(t * 1.3 + n * 2), S.sea));
      glow(o, 14, 82, 74 + 50 * a, [58, 36, 10], 0.14 + 0.3 * k + 0.34 * a, S.warm); glow(o, 14, 82, 15, [60, 44, 16], 0.2 + 0.3 * k + 0.4 * a); fire(o, P, S.bg, S.fl, [4, 56, 26, 92], 91, t * 0.6, 1 + 0.22 * a, 2); if (l >= 1.6 && l < 4) star(o, 14, 74, 12 * Math.sin(cl((l - 1.6) / 2.4) * Math.PI), 0.9 * Math.sin(cl((l - 1.6) / 2.4) * Math.PI), [255, 246, 206]); } };

  // 倒影城：反光很慢地滑過每一面鏡子；「同時亮了一下」從最近的往遠處亮過去，最後亮在兩個人的倒影上
  CG.out_mohui = {
    sex: 1,
    prep(S) { const P = S.base; S.ctr = maskOf(P, (x, y) => S.f ? inP([[118, 176], [122, 96], [134, 58], [156, 56], [166, 66], [184, 66], [196, 140], [186, 176]], x, y) : inP([[120, 176], [126, 100], [136, 66], [154, 66], [160, 62], [170, 56], [182, 62], [192, 110], [190, 176]], x, y)); S.gl = maskOf(P, (x, y, r, g, b, l) => y < 168 && b > r + 8 && !S.ctr[y * W + x] && (x < 74 || x > 244 || inP([[82, 12], [140, 72], [140, 106], [82, 164]], x, y) || inP([[238, 12], [180, 72], [180, 106], [238, 164]], x, y))); S.ref = maskOf(P, (x, y, r, g, b, l) => y > 58 && y < 172 && (S.f ? (x > 2 && x < 72) || (x > 250 && x < 319) : (x > 2 && x < 68) || (x > 250 && x < 319))); S.win = maskOf(P, (x, y, r, g, b, l) => y < 46 && x > 116 && x < 186 && r > 150 && r > b + 30); },
    draw(S, t, o) { const P = S.base; o.set(P); const c = onC(S, t)('flash'), z = c >= 0 ? ease((c - 3) / 1.2) : 0; [[0, 74, 1], [82, 140, 0.6], [180, 238, -0.6], [245, 320, -1]].forEach(([a, b, k], n) => { const w = b - a + 90, p = a - 45 + mod(t * 7 * Math.abs(k) + n * 41, w); for (let y = 0; y < 168; y++) for (let x = a; x < b; x++) { const i = y * W + x; if (!S.gl[i]) continue; const d = x - p + (y - 84) * 0.42 * k; if ((d > -5 && d < 3) || (d > 6 && d < 8)) { if (0.75 > bay(x, y)) add(o, i, [24, 24, 34], 1); } } });
      for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (S.ref[i] && z < 1) { if ((1 - z) > bay(x, y)) mix(o, i, [104, 96, 146], 0.3); } if (S.win[i]) add(o, i, [50, 34, 10], wob(t * 0.4, x >> 3) - 0.5); }
      if (c >= 0) { [[86, 160], [64, 78], [50, 64], [38, 50], [24, 38]].forEach(([d0, d1], k) => { const u = c - 0.5 - k * 0.42; if (u < 0 || u > 2.4) return; const e = Math.min(1, u / 0.1) * Math.exp(-u * 1.7); for (let y = 0; y < 172; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = Math.abs(x - 160); if (d < d0 || d >= d1 || !(S.gl[i] || (k === 0 && S.ref[i]))) continue; const v = dith(e * (0.62 + 0.38 * Math.sin((x + y) * 0.045)), x, y, 3), g = Math.abs(d - d0 - (d1 - d0) * u * 2.4 + (y - 84) * 0.12 * (k ? 0.5 : 1)) < (k ? 1.5 : 4); add(o, i, g ? [120, 116, 130] : [74, 70, 92], g ? 1 : v); } }); if (z > 0) { const q = z * (0.55 + 0.45 * Math.exp(-Math.max(0, c - 4) * 0.6)) * (0.85 + 0.15 * Math.sin(t * 1.6)); for (const [x, y] of [[36, 116], [286, 116]]) for (let yy = 50; yy < 176; yy++) for (let xx = Math.max(0, x - 40); xx < Math.min(W, x + 40); xx++) { const d = Math.hypot((xx - x) / 40, (yy - y) / 66), i = yy * W + xx; if (d < 1 && !S.ctr[i]) { const v = dith((1 - d) * 1.5 * q, xx, yy); if (v > 0) add(o, i, [40, 38, 50], Math.min(1.2, v)); } } } } 
      petals(o, t, { n: 13, sec: 9, x: 40, y: -12, w: 300, h: 30, drift: -46, fall: 178, c: [[240, 170, 206], [214, 134, 186], [252, 206, 226]] }, 61); petals(o, t, { n: 5, sec: 11, x: 96, y: 176, w: 150, h: 12, drift: 30, fall: -150, c: [[178, 126, 178], [150, 104, 166]] }, 67); } };

  // 熔岩深淵：岩漿慢慢流，牆上兩個人的影子跟著火光晃；甕口一直冒熱氣，「字面上的意思」冒特別大一團
  CG.out_xueshou = {
    sex: 1,
    prep(S) { const P = S.base; S.lava = maskOf(P, (x, y, r, g, b) => x > 214 && y > 80 && y < 146 && r > 170 && r > b + 104); S.crk = maskOf(P, (x, y, r, g, b) => y > 138 && r > 120 && r > b + 84 && g < 120 && !rect(x, y, [[118, 100, 232, 164]])); const wl = pal(P, [[128, 4, 200, 34], [24, 60, 46, 100]]); S.sh = maskOf(P, (x, y, r, g, b, l) => l < 17 && inP([[46, 150], [46, 92], [68, 36], [106, 28], [126, 48], [122, 60], [116, 92], [108, 110], [100, 150]], x, y)); S.bg = holeFill(P, grow(S.sh)); S.keep = maskOf(P, (x, y, r, g, b, l) => !S.sh[y * W + x] && (!wl(r, g, b) || (x > 104 && y > 72))); S.warm = maskOf(P, (x, y, r, g, b, l) => r > b + 14 && l > 14 && !S.lava[y * W + x]); },
    draw(S, t, o) { const P = S.base; o.set(P); const on = onC(S, t), y1 = on('you'), s = on('steam'), k = wob(t * 0.9, 4), hot = y1 >= 0 ? ease((y1 - 0.4) / 1.6) : 0;
      lay(o, P, S.bg, S.sh, [40, 26, 130, 150], (x, y) => [x - (Math.sin(t * 1.2) * 1.4 + (k - 0.5) * 3.4) * cl((150 - y) / 96), y - (k - 0.5) * 2 * cl((150 - y) / 100)], S.keep);
      for (let y = 80; y < 146; y++) for (let x = 214; x < W; x++) { const i = y * W + x; if (!S.lava[i]) continue; const d = Math.round(Math.sin(t * 0.9 + y * 0.32 + x * 0.05) * 2.4), j = y * W + cl(x - d, 214, 319); if (S.lava[j]) cp(o, i, P, j); const v = Math.sin(x * 0.09 + y * 0.3 - t * 1.4 + Math.sin(x * 0.04) * 2); if (v > 0.5 + bay(x, y) * 0.4) add(o, i, [16, 44, 22], 1); else if (v < -0.62) mul(o, i, 0.86, 0.72, 0.7); }
      for (let i = 0; i < N; i++) if (S.crk[i]) add(o, i, [54, 26, 6], wob(t * 0.8, 3) * 0.6 + 0.4 * Math.sin(t * 1.1 + (i % W) * 0.05) - 0.3); [[262, 112], [292, 121], [240, 101]].forEach(([x, y], n) => { const u = mod(t * 0.5 + n * 0.37, 1); if (u < 0.5) { const r = u * 8; for (let a = 0; a < 14; a++) dot(o, x + Math.cos(a * 0.45) * r * 1.6, y + Math.sin(a * 0.45) * r * 0.6, [255, 240, 160], 1 - u * 2); } });
      glow(o, 280, 116, 150, [46, 16, 2], 0.08 + 0.34 * k, S.warm); spark(o, t, 272, 108, 90, 70, 8, 101, 0.22);
      if (hot) { blush(o, P, 133, 66, 4, 3, hot); blush(o, P, 143, 66, 4, 3, hot); }
      mist(o, t, 160, 126, 50, 18, 8, 7, 0.62, [226, 204, 196]); if (s >= 0) { const e = Math.sin(cl((s - 0.5) / 4.2) * Math.PI); if (e > 0) { mist(o, t * 1.5, 160, 122, 84, 46, 14, 27, e, [236, 220, 212], 1.9); mist(o, t * 1.3, 160, 124, 56, 30, 10, 47, e, [246, 234, 226], 1.4); } } } };

  // 雲階千級的日出：雲先紅了一道邊，太陽慢慢升起來，雲階上的燈從下往上一盞一盞照成金色
  CG.out_zhongwan = {
    sex: 1,
    LAMP: [[300, 125, 11], [115, 115, 9], [153, 92, 9], [315, 90, 9], [187, 55, 7], [213, 42, 7], [232, 28, 7], [252, 10, 7]],
    prep(S) { const P = S.base, sk = pal(P, [[0, 0, 150, 100], [150, 0, 176, 44]]), cd = pal(P, [[0, 104, 88, 142]]); S.sky = maskOf(P, (x, y, r, g, b) => y < 108 && x < 250 && sk(r, g, b) && !rect(x, y, [[176, 48, 320, 108], [220, 14, 320, 108]])); S.cloud = maskOf(P, (x, y, r, g, b, l) => cd(r, g, b) && !(y < 104 && S.sky[y * W + x] && P[(y * W + x) * 4 + 2] < 190) && inP([[0, 101], [40, 101], [70, 102], [114, 97], [104, 108], [100, 118], [94, 130], [90, 142], [0, 163]], x, y)); S.sun = flood(P, [[52, 99]], (x, y, r, g, b, l) => x > 38 && x < 66 && y > 88 && y < 106 && r > 250 && g > 244 && b > 200); S.bg = holeFill(P, grow(S.sun)); S.gold = maskOf(P, (x, y, r, g, b, l) => r > b + 26 && l > 50 && !sk(r, g, b) && this.LAMP.some(([a, c, w]) => Math.abs(x - a) < w && Math.abs(y - c) < w * 1.6) && !rect(x, y, S.f ? [[176, 48, 208, 120]] : [[182, 46, 210, 120]])); S.step = maskOf(P, (x, y, r, g, b, l) => l > 130 && !S.sky[y * W + x] && !S.cloud[y * W + x] && !(y < 108 && x < 216 && sk(r, g, b) && r > g + 12)); },
    draw(S, t, o) { const P = S.base; o.set(P); const on = onC(S, t), d = on('dawn'), s = on('sun'), a = d >= 0 ? ease(d / 9) : 0, z = s >= 0 ? ease((s - 0.3) / 3) : 0, cy = 110 - 9 * a - 9 * z;
      for (let y = 86; y < 107; y++) for (let x = 34; x < 70; x++) { const i = y * W + x; if (S.sun[i]) cp(o, i, S.bg, i); } for (let y = Math.floor(cy - 9); y < 104; y++) for (let x = 42; x < 63; x++) { const q = Math.hypot(x - 52, y - cy); if (q < 9) dot(o, x, y, q < 7.6 ? [255, 252, 236] : [255, 244, 190]); }
      // 天亮以前整張冷一點、暗一點，雲邊先紅
      if (a < 1) for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0, q = Math.min(1, dith((1 - a) * 0.95, x, y, 5)); if (q > 0) mul(o, i, 1 - 0.32 * q, 1 - 0.3 * q, 1 - 0.14 * q); if (S.cloud[i] && P[i * 4] > 226 && P[i * 4] > P[i * 4 + 2] + 10) add(o, i, [70, -6, -14], (1 - a) * cl(1.3 - Math.abs(x - 52) / 90) * cl(d >= 0 ? d / 1.2 : 0)); }
      fog(o, t, 96, 152, 0.8, 3.2, 1, S.cloud, [255, 240, 214]); wave(o, t, S.cloud, 96, 152, [-16, -16, -8], 0.05, 0.14, 0.5, 0.66);
      glow(o, 52, cy, 60 + 30 * z, [44, 28, 4], 0.3 + 0.4 * a + 0.4 * z, S.sky); if (a + z > 0) glow(o, 52, 104, 118, [30, 16, 0], 0.35 * a + 0.5 * z, S.cloud); if (z) { tint(o, S.step, [16, 10, -4], z * 0.9); for (let y = 0; y < 104; y++) for (let x = 0; x < 180; x++) { const i = y * W + x; if (!S.sky[i]) continue; const X = x - 52, Y = y - cy, r = Math.hypot(X, Y); if (r < 13 || r > 120) continue; const v = Math.sin(Math.atan2(X, -Y) * 11 + t * 0.12) - 0.35; if (v > 0 && dith(z * cl(v * 1.6) * (1 - r / 122) * 0.95, x, y) > 0) add(o, i, [34, 26, 8], 1); } }
      this.LAMP.forEach(([x, y, w], k) => { const u = d >= 0 ? d - 2.4 - k * 0.55 : -1; if (u < 0) return; const e = ease(u / 0.5), f = Math.exp(-Math.max(0, u - 0.4) * 1.1); for (let yy = Math.round(y - w * 1.6); yy < y + w * 1.6; yy++) for (let xx = x - w; xx < x + w; xx++) { const i = yy * W + xx; if (xx < W && yy >= 0 && S.gold[i]) add(o, i, [62, 40, 0], e * (0.8 + 0.12 * Math.sin(t * 1.4 + k) + 0.5 * f)); } glow(o, x, y - 2, w + 6, [70, 46, 8], e * (0.3 + 0.7 * f), null); star(o, x, y - 4, 6 * f, f, [255, 248, 206]); }); } };

  // 星墜湖的黃昏：第一個音落下去，湖心盪開一圈，晚霞跟著鋪過去；最後天色暗下來，星星一顆一顆出來
  CG.out_guqu = {
    sex: 1,
    prep(S) { const P = S.base, sk = pal(P, [[146, 0, 214, 58], [270, 0, 320, 56], [0, 0, 40, 60]]), wt = pal(P, [[146, 100, 192, 120], [276, 100, 320, 126], [210, 142, 236, 168]]); S.sky = maskOf(P, (x, y, r, g, b) => ((y < 62 && sk(r, g, b)) || (y > 50 && y < 84 && r > 170 && r > b + 44 && r > g + 26 && !(x > 24 && x < 122))) && !(x > 24 && x < 122 && y > 44 && b > r + 30)); { const e = pal(P, [[124, 54, 200, 72], [0, 54, 24, 72]]), m = flood(P, [[123, 60], [88, 50], [23, 60], [30, 50], [88, 64], [90, 66], [89, 70], [88, 74], [42, 64], [42, 67], [40, 69], [70, 64], [70, 68]], (x, y, r, g, b) => S.sky[y * W + x] || (x > 20 && x < 126 && y > 48 && y < 80 && e(r, g, b) && r > b + 20)); for (let i = 0; i < N; i++) if (m[i]) S.sky[i] = 1; } S.wat = maskOf(P, (x, y, r, g, b, l) => y > 98 && wt(r, g, b) && inP([[143, 98], [320, 98], [320, 180], [200, 180], [172, 172], [160, 152], [156, 130], [136, 122], [143, 110]], x, y) && !inP([[160, 155], [162, 140], [168, 130], [176, 121], [183, 130], [184, 138], [191, 133], [192, 146], [186, 156]], x, y) && !inP([[262, 162], [276, 148], [282, 138], [290, 129], [297, 138], [302, 146], [307, 142], [313, 150], [302, 168], [278, 172]], x, y)); S.win = maskOf(P, (x, y, r, g, b) => x > 220 && x < 258 && y > 70 && y < 92 && r > 176 && r > b + 50 && !sk(r, g, b)); S.cry = maskOf(P, (x, y, r, g, b, l) => ((x > 156 && x < 194 && y > 120 && y < 156) || (x > 262 && x < 314 && y > 128 && y < 172) || (x > 138 && x < 152 && y > 150 && y < 168)) && l > 120 && b > r - 8);
      S.st = []; for (let k = 0; k < 900 && S.st.length < 54; k++) { const x = 4 + Math.floor(hs(k, 131) * 312), y = 3 + Math.floor(Math.pow(hs(k, 132), 1.3) * 66), i = y * W + x; if ([0, 1, -1, 2, -2, W, -W].every((d) => S.sky[i + d]) && S.st.every(([a, b]) => Math.hypot(a - x, b - y) > 8)) S.st.push([x, y]); } },
    draw(S, t, o) { const P = S.base; o.set(P); const on = onC(S, t), n = on('note'), z = on('night'), a = z >= 0 ? ease((z - 1.4) / 8) : 0, R = n >= 0 ? (n - 0.5) * 44 : -1;
      for (let y = 99; y < H; y++) for (let x = 120; x < W; x++) { const i = y * W + x; if (!S.wat[i]) continue; const d = Math.hypot(x - 205, (y - 117) * 3.2), v = dith(cl((R - d) / 26), x, y), D = Math.round(Math.sin(y * 0.8 + t * 1.5) * 0.9), j = y * W + cl(x + D, 0, W - 1); if (S.wat[j]) cp(o, i, P, j); if (v < 1) mul(o, i, 0.7 + 0.3 * v, 0.72 + 0.28 * v, 0.86 + 0.14 * v); else if (P[i * 4] > P[i * 4 + 2] - 24) add(o, i, [24, 10, 0], 0.8 * (1 - a)); }
      wave(o, t, S.wat, 99, 180, [14, 10, 14], 0.05, 0.6, 1, 0.68);
      if (n >= 0) for (let k = 0; k < 2; k++) { const m = Math.floor(n / 4.6) - k, u = n - m * 4.6 - 0.5; if (m < 0 || u < 0) continue; for (let q = 0; q < 3; q++) { const r = (u - q * 0.4) * 19; if (r > 1) ring(o, S.wat, 205, 117, r, 0.29, [92, 78, 82], (1 - r / 128) * (1 - q * 0.22)); } if (u < 0.8) { walk([[86, 46], [76, 70], [64, 94]], (x, y, v) => { const e = 1 - Math.abs((v || 0) - u / 0.8) * 4; if (e > 0) dot(o, x, y, [255, 250, 220], e); }); star(o, 205, 117, 5 * Math.sin(u / 0.8 * Math.PI), Math.sin(u / 0.8 * Math.PI), [255, 244, 236]); } }
      if (a > 0) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, l = lum(o, i), q = Math.min(1, dith(a * (S.sky[i] ? 1.05 : 0.86), x, y, 8)); if (q <= 0) continue; if (S.sky[i]) { const e = Math.floor(cl((y - 46) / 26) * 5 + bay(x, y)) / 5; mix(o, i, [14 + y * 0.32 + e * 58, 20 + y * 0.42 + e * 26, 52 + y * 0.72 + e * 4], q * 0.93); } else if (S.win[i]) continue; else mix(o, i, [l * 0.44 + 2, l * 0.54 + 6, l * 0.84 + 14], q * 0.8); }
      for (let i = 0; i < N; i++) { if (S.win[i]) add(o, i, [60, 40, 6], a * (0.7 + 0.3 * wob(t * 0.4, i % 7))); else if (S.cry[i]) add(o, i, [16, 26, 40], 0.4 * (0.5 + 0.5 * Math.sin(t * 1.2 + (i % W) * 0.06)) + a * 0.7); } if (a) { glow(o, 238, 78, 24, [70, 44, 12], 0.7 * a, null); glint(o, t, S.wat, [214, 100, 262, 122], Math.round(16 * a), [250, 206, 130], 141, 5, 0.8); glint(o, t, S.wat, [130, 100, 320, 170], Math.round(26 * a), [196, 214, 246], 151, 2, 0.6); }
      S.st.forEach(([x, y], k) => { const u = z >= 0 ? z - 2.6 - k * 0.17 : -1; if (u < 0) return; const v = Math.sin(t * (1 + hs(k, 133)) + k * 2.1), f = Math.exp(-u * 1.8); dot(o, x, y, v > -0.3 ? [240, 246, 255] : [150, 172, 214], cl(u * 3)); if (k % 6 === 0 || f > 0.15) star(o, x, y, Math.max(k % 6 === 0 && v > 0 ? 2 : 0, 4 * f), 0.9, [226, 236, 255]); }); } };

  // 夜市的戲台：兩盞紅燈籠輕輕晃，光跟著在木板上動，她的飄帶也在動；「洗兩個月」燈籠晃得大一點
  CG.out_hongxiao = {
    sex: 1,
    prep(S) { const P = S.base; const el = (x, y, cx, cy, rx, ry) => Math.hypot((x - cx) / rx, (y - cy) / ry) < 1; S.big = maskOf(P, (x, y, r, g, b, l) => (el(x, y, 275.5, 22.5, 14.5, 13.5) || (x > 269 && x < 281 && y > 32 && y < 43)) && r > 84 && r > b + 30 || (x > 272 && x < 278 && y > 40 && y < 58 && r > 70 && r > b + 24)); S.sm = maskOf(P, (x, y, r, g, b, l) => (el(x, y, 147.5, 43.5, 9.5, 9.5) || (x > 142 && x < 152 && y > 50 && y < 58)) && r > 90 && r > b + 24 || (x > 145 && x < 150 && y > 56 && y < 66 && r > 80 && r > b + 20)); S.b1 = holeFill(P, grow(S.big)); S.b2 = holeFill(P, grow(S.sm));
      S.rib = maskOf(P, (x, y, r, g, b) => r > 120 && r > g * 1.7 && r > b * 1.5 && ((x > 191 && y > 40 && y < 78 && x < 216) || (x > 208 && x < 236 && y > 78 && y < 120)) || (x > 164 && x < 178 && y > 92 && y < 112 && r > 150 && r > g * 1.9)); S.b3 = holeFill(P, grow(S.rib)); S.wood = maskOf(P, (x, y, r, g, b, l) => x > 138 && y > 108 && y < 152 && r > b + 12 && l > 26 && !(r > g * 2.1)); S.warm = maskOf(P, (x, y, r, g, b, l) => r > b + 8 && l > 22); S.st = starry(S, (x, y) => y < 40 && x < 116 && Math.hypot(x - 51, y - 21) > 12); },
    draw(S, t, o) { const P = S.base; o.set(P); const c = onC(S, t)('lantern'), A = 1.3 + (c >= 0 ? 3.6 * ease(c / 0.6) * Math.exp(-Math.max(0, c - 1) * 0.22) : 0), w = Math.sin(t * 1.7) * A, w2 = Math.sin(t * 2.1 + 1.2) * A * 0.8;
      lay(o, P, S.b3, S.rib, [160, 38, 240, 122], (x, y) => { const u = x < 180 ? cl((y - 90) / 20) : cl((x - 194) / 34); return [x - Math.sin(t * 1.9 - u * 3) * 1.2 * u, y - Math.sin(t * 2.4 - u * 4 + 1) * 2.8 * u]; });
      lay(o, P, S.b1, S.big, [252, 6, 298, 62], (x, y) => [x - w * cl((y + 4) / 30), y]); lay(o, P, S.b2, S.sm, [132, 30, 164, 70], (x, y) => [x - w2 * cl((y - 26) / 20), y]);
      const k1 = wob(t * 0.6, 2), k2 = wob(t * 0.6, 6); glow(o, 275 + w * 1.4, 24, 56, [62, 18, 6], 0.16 + 0.32 * k1, S.warm); glow(o, 275 + w, 23, 14, [70, 32, 12], 0.2 + 0.3 * k1); glow(o, 147 + w2 * 1.2, 44, 34, [58, 18, 6], 0.16 + 0.32 * k2); glow(o, 147 + w2, 44, 9, [70, 34, 12], 0.2 + 0.3 * k2);
      for (const [cx, m, k] of [[252, w, k1], [168, w2, k2]]) for (let y = 108; y < 152; y++) for (let x = 138; x < W; x++) { const i = y * W + x; if (!S.wood[i]) continue; const d = Math.hypot((x - cx - m * 7) / 48, (y - 126) / 24); if (d < 1) { const v = dith((1 - d) * (0.5 + 0.5 * k), x, y); if (v > 0) add(o, i, [56, 26, 6], v); } } twinkle(o, t, S.st); } };

  // 地底暗河：漁燈的光在水面上一晃一晃，洞裡的蘑菇慢慢一亮一暗；每隔幾秒洞頂滴一滴水，盪開一圈
  CG.out_qiushui = {
    sex: 1,
    DR: [[88, 44, 112, 0], [306, 40, 150, 2.4]],
    prep(S) { const P = S.base; S.mus = maskOf(P, (x, y, r, g, b, l) => y > 70 && y < 118 && g > 130 && b > 120 && r < 150 && g > r + 50 && !rect(x, y, [[126, 40, 246, 140]])); S.wat = maskOf(P, (x, y, r, g, b, l) => l < 60 && b >= r && ((y > 104 && y < 122 && x > 64 && x < 140) || (y > 118 && x < 44 + Math.max(0, y - 120) * 0.7) || (y > 164) || (x > 296 && y > 118))); S.ref = maskOf(P, (x, y, r, g, b, l) => x < 62 && y > 154); S.ppl = maskOf(P, (x, y, r, g, b, l) => r > b + 4 && l > 30 && x > 40 && x < 300 && y > 40 && y < 162); },
    draw(S, t, o) { const P = S.base; o.set(P); const g = onC(S, t)('glow'), a = g >= 0 ? ease((g - 0.6) / 2) : 0, k = wob(t * 0.5, 2);
      ripple(o, P, 0, 157, 60, 180, (y) => Math.sin(y * 0.9 + t * 2) * (1.2 + (y - 156) * 0.06)); ripple(o, P, 80, 164, 316, 180, (y) => Math.sin(y * 0.7 + t * 1.6) * 1.1); wave(o, t, S.wat, 104, 180, [6, 16, 16], 0.05, 0.6, 1, 0.68);
      glow(o, 29, 133, 46, [56, 36, 8], 0.14 + 0.34 * k); glow(o, 29, 133, 14, [60, 44, 14], 0.2 + 0.3 * k); glow(o, 29, 167, 26, [60, 38, 8], 0.2 + 0.4 * k, S.ref); glow(o, 60, 140, 120, [30, 18, 4], 0.1 + 0.3 * k, S.ppl); glint(o, t, S.ref, [10, 156, 52, 178], 9, [255, 224, 140], 161, 6, 0.9);
      for (let i = 0; i < N; i++) if (S.mus[i]) { const x = i % W, v = 0.5 + 0.5 * Math.sin(t * 0.9 + Math.floor(x / 34) * 1.7); add(o, i, [34, 56, 50], v - 0.42 + a * 0.8); } [[50, 90], [10, 97], [118, 81], [270, 82], [250, 88], [304, 97]].forEach(([x, y]) => { const v = 0.5 + 0.5 * Math.sin(t * 0.9 + Math.floor(x / 34) * 1.7); glow(o, x, y, 22, [6, 40, 40], 0.24 + 0.4 * v + 0.4 * a, null); });
      if (a) for (let n = 0; n < 20; n++) { const L = [[50, 88], [118, 80], [270, 80], [304, 95], [10, 95]][n % 5], v = mod(hs(n, 171) + t * 0.12, 1), x = L[0] + (hs(n, 172) - 0.5) * 26 + Math.sin(t * 0.8 + n) * 4, y = L[1] - v * 40; dot(o, x, y, [150, 250, 232], a * Math.sin(v * Math.PI)); }
      this.DR.forEach(([x, y0, y1, ph]) => { const u = mod(t + ph, 4.8), h = y1 - y0, T = Math.sqrt(h / 150); if (u < 1) { dot(o, x, y0, [190, 240, 236], u); if (u > 0.6) dot(o, x, y0 + 1, [220, 250, 246], u); } else if (u < 1 + T) { const y = y0 + 150 * (u - 1) * (u - 1); for (let q = 0; q < 3; q++) dot(o, x, y - q, [210, 246, 242], 1 - q * 0.3); } else { const v = u - 1 - T; if (v < 0.25) for (const d of [-1, 1]) dot(o, x + d * (1 + v * 9), y1 - 2 - Math.sin(v * 12) * 3, [220, 250, 246], 1); for (let q = 0; q < 3; q++) { const r = (v - q * 0.35) * 11; if (r > 1 && r < 30) ring(o, S.wat, x, y1, r, 0.36, [60, 96, 92], 1 - r / 30); } } }); } };

  // 劍心崖的雪：雪慢慢落，茶的熱氣往上飄；「天天喝」桌上那杯的熱氣飄過來，跟手上那一杯混在一起
  CG.out_yan = {
    sex: 1,
    PATH: [[174, 130], [175, 121], [171, 112], [166, 104], [161, 96], [161, 86], [158, 74], [161, 62]],
    prep(S) { const P = S.base; S.sky = maskOf(P, (x, y, r, g, b, l) => y < 84 && b > r + 14 && l < 128 && !rect(x, y, [[84, 34, 142, 100], [188, 40, 232, 90], [234, 8, 320, 90]])); S.cl = maskOf(P, (x, y, r, g, b, l) => y > 86 && y < 132 && b > r + 4 && l > 100 && ((x > 34 && x < 82) || (x > 144 && x < 184 && y < 98) || (x > 246 && x < 286) || x > 306)); S.ice = iceOf(S, 26, 134).filter(([x, y]) => !rect(x, y, [[46, 134, 124, 180], [180, 120, 290, 180], [120, 120, 200, 180]])); S.pt = []; walk(this.PATH, (x, y) => S.pt.push([x, y])); S.st = starry(S, (x, y) => S.sky[y * W + x + 2] && S.sky[y * W + x - 2] && y < 60); },
    draw(S, t, o) { o.set(S.base); const s = onC(S, t)('steam'), u = s >= 0 ? cl((s - 0.8) / 2.6) : 0; glow(o, 66, 32, 42, [20, 28, 42], 0.42 + 0.1 * Math.sin(t * 0.7), S.sky); fog(o, t, 86, 132, 0.8, 2.4, 1, S.cl, [240, 246, 252]); twinkle(o, t, S.st);
      S.ice.forEach(([x, y], k) => { const v = Math.sin(t * (0.8 + hs(k, 96)) + k * 2.6); if (v > 0.8) star(o, x, y, v > 0.95 ? 2 : 0, 0.9); }); const g = mod(t * 0.35, 2.4); for (let y = 62; y < 108; y++) { const e = 1 - Math.abs((y - 62) / 46 - g) * 7; if (e > 0) for (let x = 27; x < 36; x++) if (lum(S.base, y * W + x) > 130) add(o, y * W + x, [44, 44, 40], e); }
      mist(o, t, 139, 130, 26, 10, 4, 11, 0.8, [252, 252, 250], 0.8); mist(o, t, 174, 130, 22, 9, 5, 23, 0.85 * (1 - 0.7 * u), [252, 252, 250], 0.8); mist(o, t, 159, 97, 32 + 12 * u, 11 + 6 * u, 6 + Math.round(4 * u), 31, 0.72, [236, 242, 248], 0.9 + 0.35 * u);
      if (u) for (let k = 0; k < 26; k++) { const v = mod(hs(k, 24) + t * 0.12, 1); if (v > u) continue; const [x, y] = S.pt[Math.min(S.pt.length - 1, Math.floor(v * S.pt.length))], X = Math.round(x + Math.sin(v * 9 - t * 1.2) * 2.4 * Math.sin(v * 3.14)), Y = Math.round(y + (hs(k, 26) - 0.5) * 3), r = 1.6 + v * 2.2, a = cl((u - v) * 9) * cl(v * 9 + 0.3) * cl((1 - v) * 4); for (let b = -4; b <= 4; b++) for (let c = -4; c <= 4; c++) { const d = Math.hypot(c, b) / r; if (d < 0.62 || (d < 1 && (X + c + Y + b) & 1)) dot(o, X + c, Y + b, [246, 249, 252], 0.36 * a); } }
      // 枝上的雪偶爾鬆下一小撮
      [[272, 52, 58], [250, 60, 60], [304, 34, 40]].forEach(([x, y, fall], k) => { const e = 9, q = mod(t / e + k / 3, 1) * e, id = k + Math.floor(t / e + k / 3) * 17; if (q < 3) for (let n = 0; n < 16; n++) { const v = q - hs(n + id * 9, 92) * 0.5, d = 8 * v + 13 * v * v; if (v > 0 && d < fall * (0.75 + hs(n, 93) * 0.25)) dot(o, x + (hs(n + id * 9, 94) - 0.5) * (5 + v * 5), y + d, n % 3 ? [250, 252, 255] : [206, 220, 238], 0.95); } });
      for (let k = 0; k < 92; k++) { const z = k % 3, v = mod(hs(k, 51) + t * (0.045 + z * 0.02), 1), x = mod(hs(k, 52) * W + Math.sin(t * 0.6 + k) * 5 - t * (1.5 + z * 1.6), W), y = v * H; dot(o, x, y, [250, 252, 255], 0.5 + z * 0.22); if (z === 2) dot(o, x + 1, y, [228, 236, 246], 0.6); } } };

  // ===================== 七夕夜 23 段 =====================
  const GOLD = [[222, 158, 66], [206, 128, 48], [186, 104, 40]], RED = [[176, 66, 52], [150, 50, 46], [196, 92, 60]], LAN = [84, 44, 14], RLAN = [90, 26, 12], ORG = [92, 40, 8];
  const litOf = (P, m = 24) => maskOf(P, (x, y, r, g, b, l) => l > m), skyOf = (P, boxes, lim) => { const k = pal(P, boxes); return maskOf(P, (x, y, r, g, b) => lim(x, y) && k(r, g, b)); };
  const starIn = (S, lim) => starsOf(S.base, (x, y) => lim(x, y) && y > 4 && [2, -2, 4, -4].every((d) => S.sky[y * W + x + d]) && [2, -2, 3, -3].every((d) => S.sky[(y + d) * W + x]));   // 上下左右都是天空才算星星，瓦片上的亮點不算
  const lampL = (o, t, L, ok, s = 1) => L.forEach(([x, y, r, c = LAN, a = 0.5], k) => lampG(o, t, x, y, r, k * 1.7 + x * 0.1, a * s, c, ok));
  const cute = (S, t) => { const c = onC(S, t); return (k, d = 1) => { const v = c(k); return v < 0 ? 0 : ease(cl(v / d)); }; };   // 說到那一句以後，花 d 秒從 0 到 1
  // 沿著一條折線走：u 0～1
  const along = (L, u) => { const D = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])), T = D.reduce((a, b) => a + b, 0); let d = cl(u) * T; for (let i = 0; i < D.length; i++) { if (d <= D[i] || i === D.length - 1) { const v = D[i] ? d / D[i] : 0; return [L[i][0] + (L[i + 1][0] - L[i][0]) * v, L[i][1] + (L[i + 1][1] - L[i][1]) * v]; } d -= D[i]; } return L[0]; };
  const trail = (o, L, u, c, n = 9, gap = 0.03) => { for (let k = n; k >= 0; k--) { const v = u - k * gap; if (v < 0 || v > 1) continue; const [x, y] = along(L, v); dot(o, x, y, c, 1 - k / (n + 1)); } };
  // 樹枝、柳條跟著風擺：m 那一塊從 y0 往下（或往上）越遠擺得越多
  const swayY = (o, P, bg, m, B, y0, len, t, a, sp, k, dir = 1, keep) => lay(o, P, bg, m, B, (x, y) => [x + Math.round(Math.sin(t * sp + y * 0.05 + x * 0.02 + k) * a * cl((y - y0) * dir / len)), y], keep);

  // 水燈：紙折的蓮花燈，跟著水慢慢漂（場景 lamp_bank、bridge_under 本來就有，圖上也要看得到）。s 是大小 0～3，ok 是畫得到的地方（人和柳樹擋住的不畫），wat 是倒影落得到的水面
  const LOTUS = [['W'], ['.W.', 'pwp', 'rqr'], ['...W...', '..wWw..', 'p.wWw.p', 'qpwwwpq', '.rqqqr.'], ['.....W.....', '....wWw....', '..p.wWw.p..', 'p.qpwWwpq.p', 'qpqqwwwqqpq', '.rqpqqqpqr.', '...rrrrr...']];
  const LCOL = [{ r: [142, 44, 40], q: [226, 92, 78], p: [255, 156, 132], w: [255, 214, 152], W: [255, 250, 220] }, { r: [138, 74, 30], q: [232, 142, 58], p: [255, 196, 112], w: [255, 226, 160], W: [255, 252, 226] }, { r: [128, 48, 84], q: [220, 106, 142], p: [255, 176, 190], w: [255, 222, 176], W: [255, 250, 228] }];
  const lotus = (o, t, x, y, s, k, ok, wat, a = 1) => {
    const f = 0.72 + 0.28 * wob(t * 0.9, k), C = LCOL[k % 3], R = LOTUS[s], h = R.length, w = R[0].length >> 1; x = Math.round(x); y = Math.round(y + Math.sin(t * 1.3 + k * 1.9) * (s > 1 ? 0.8 : 0.4));
    glow(o, x, y - (h >> 1), 6 + s * 5, [92, 46, 24], (0.45 + 0.1 * s) * f * a, ok); glow(o, x, y + 2 + s, 5 + s * 3, [64, 30, 14], 0.5 * f * a, wat);
    for (let j = 0; j < 2 + s * 3; j++) { const v = 1 - j / (3 + s * 3), X = x + Math.round(Math.sin(t * 2.6 + j * 1.3 + k) * (0.4 + j * 0.22)), L = Math.max(0, Math.round((s > 1 ? s : 0.6) * v)), Y = y + 1 + j + (s > 1 ? j >> 2 : 0); for (let d = -L; d <= L; d++) { const i = Y * W + X + d; if (Y < H && X + d >= 0 && X + d < W && wat[i] && ((j + d) & 1 || j < 2)) dot(o, X + d, Y, j < 2 ? C.w : C.p, 0.7 * v * f * a); } }
    for (let j = 0; j < h; j++) for (let d = 0; d < R[j].length; d++) { const c = R[j][d], X = x - w + d, Y = y - h + 1 + j; if (c !== '.' && X >= 0 && X < W && Y >= 0 && Y < H && ok[Y * W + X]) dot(o, X, Y, C[c], c === 'W' || c === 'w' ? a : a * (0.8 + 0.2 * f)); } };
  // 一整條河的水燈：越遠越小越慢，從右往左漂；q 是起風的時候多推的距離
  const river = (o, t, { n, y, x, v = 3, k = 0, big = 3, ok, wat, q = 0, a = 1 }) => { const D = x[1] - x[0]; for (let i = 0; i < n; i++) { const d = n > 1 ? i / (n - 1) : 1, s = Math.min(big, d < 0.22 ? 0 : d < 0.5 ? 1 : d < 0.78 ? 2 : 3); lotus(o, t, x[0] + mod(mod(i * 0.618 + k * 0.37, 1) * D - (t * v + q) * (0.45 + d * 0.75), D), y[0] + Math.pow(d, 1.25) * (y[1] - y[0]) + (hs(i, k + 5) - 0.5) * 3, s, i + k, ok, wat, a); } };
  // 銀河：一條斜斜的光帶，細細的星塵一閃一閃；L 是中間那條線的兩頭，w 是半寬
  const milky = (o, t, ok, [x0, y0, x1, y1], w, n, k, a = 1) => { const q = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / q, ny = (x1 - x0) / q; for (let i = 0; i < n; i++) { const u = hs(i, k), e = (hs(i, k + 1) + hs(i, k + 2) + hs(i, k + 3)) / 1.5 - 1, X = Math.round(x0 + (x1 - x0) * u + nx * e * w), Y = Math.round(y0 + (y1 - y0) * u + ny * e * w); if (X < 0 || Y < 0 || X >= W || Y >= H || !ok[Y * W + X]) continue; const g = hs(i, k + 4), b = (0.16 + 0.5 * g * g) * (1 - Math.abs(e) * 0.6) * (0.75 + 0.25 * Math.sin(t * (0.8 + g * 1.6) + i)); dot(o, X, Y, g > 0.7 ? [236, 240, 255] : [150, 166, 214], b * a); } };

  // 灶房捏巧果：灶火一明一暗、鍋裡冒熱氣、油燈的火苗；補翅膀那一句揚起一小撮麵粉
  CG.qx_lian = {
    sex: 1,
    prep(S) { S.lit = litOf(S.base, 30); S.fire = maskOf(S.base, (x, y, r, g, b) => x > 238 && x < 268 && y > 126 && y < 146 && r > 190 && r > b + 90); },
    draw(S, t, o) { const P = S.base, c = onC(S, t)('wing'); o.set(P); lampL(o, t, [[148, 22, 24, RLAN, 0.6], [43, 146, 26, LAN, 0.7]], S.lit); glow(o, 252, 140, 30, ORG, 0.35 + 0.5 * wob(t * 1.3, 2), S.lit); wave(o, t, S.fire, 124, 148, [50, 40, 10], 0.4, 0.9, 6, 0.5); wick(o, 43, 147, t, 1);
      mist(o, t, 278, 84, 46, 34, 8, 11, 0.6, [232, 226, 212], 1.2); spark(o, t, 252, 138, 14, 16, 3, 14, 0.4);
      if (c >= 0) for (let k = 0; k < 30; k++) { const v = c - hs(k, 3) * 0.7, u = v / (1.2 + hs(k, 4)); if (u <= 0 || u >= 1) continue; const a = -Math.PI * (0.1 + hs(k, 5) * 0.8), d = 26 * (0.4 + hs(k, 6)) * (1 - (1 - u) * (1 - u)); dot(o, 184 + Math.cos(a) * d * 1.2, 157 + Math.sin(a) * d * 0.8 + u * u * 9, [252, 246, 232], (1 - u) * 0.95); if (hs(k, 7) > 0.6) dot(o, 185 + Math.cos(a) * d * 1.2, 157 + Math.sin(a) * d * 0.8 + u * u * 9, [240, 230, 210], (1 - u) * 0.6); } } };

  // 後院穿針：線穿過去針尖亮一下，光順著紅線走回她手上；樹上掉幾片葉子，石燈輕輕晃
  CG.qx_qing = {
    sex: 1,
    prep(S) { S.lit = litOf(S.base); S.sky = skyOf(S.base, [[180, 4, 270, 40], [292, 6, 318, 40], [4, 4, 60, 40]], (x, y) => y < 72); S.st = starIn(S, (x, y) => Math.hypot(x - 280, y - 20) > 14); S.ln = S.f ? [[220, 48], [219, 61], [196, 92], [178, 112], [152, 112]] : [[222, 45], [220, 61], [196, 92], [178, 112], [152, 112]]; },
    draw(S, t, o) { const P = S.base, on = onC(S, t), c = on('tip'), d = on('line'); o.set(P); twinkle(o, t, S.st); lampL(o, t, [[58, 106, 30, LAN, 0.7]], S.lit); leaves(o, t, { n: 6, sec: 7, x: 90, y: 34, w: 140, h: 12, drift: -12, fall: 132, c: GOLD }, 3);
      if (c >= 0) { const v = c - 0.4, [x, y] = S.ln[0]; if (v > 0 && v < 1.6) star(o, x, y, 5 * Math.sin(Math.PI * cl(v / 1.6)), 1 - v / 1.8, [255, 250, 220]); if (v > 0.5 && v < 3) trail(o, S.ln, (v - 0.5) / 2.2, [255, 206, 170]); else if (v >= 3) { const q = mod(v, 7); if (q < 2.2) trail(o, S.ln, q / 2, [255, 170, 140], 6); } const g = mod(t, 4.4); if (v > 2 && g < 0.5) star(o, x, y, 2 * Math.sin(g * 6.28), 0.8); }
      if (d >= 0) for (const [x, y] of [[133, 59], [142, 60]]) blush(o, P, x, y, 4, 2, ease(cl(d / 1.4))); } };

  // 拜織女：兩支蠟燭的火苗帶著紙一明一暗；她說忘詞了，火苗往旁邊倒一下又站直
  CG.qx_mo = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P); S.pap = maskOf(P, (x, y, r, g, b, l) => inP([[226, 78], [252, 73], [256, 114], [230, 118]], x, y) && l > 110); S.sky = skyOf(P, [[118, 4, 240, 34], [70, 20, 92, 40]], (x, y) => y < 66); S.st = starIn(S, (x, y) => Math.hypot(x - 100, y - 18) > 14); },
    draw(S, t, o) { const P = S.base, n = onC(S, t)('near'), q = n >= 0 && n < 1.7 ? Math.sin(Math.PI * n / 1.7) : 0, w = 0.5 + 0.5 * Math.sin(t * 3.1) * Math.sin(t * 1.7); o.set(P); twinkle(o, t, S.st);
      lampL(o, t, [[57, 104, 28, LAN, 0.6]], S.lit); for (const [x, y, k] of [[215, 100, 0], [263, 94, 3]]) { glow(o, x, y, 24, LAN, (0.42 + 0.3 * wob(t, k)) * (1 - q * 0.75), S.lit); if (q > 0.25) for (let j = 0; j < 5; j++) dot(o, x - 2 + j * (q > 0.6 ? 1.3 : 1), y - 2 - (q > 0.6 ? 0 : j * 0.5), j < 2 ? [255, 240, 170] : [255, 170, 70], 1 - j * 0.16); else wick(o, x, y, t, k); }
      glow(o, 240, 96, 20, [44, 32, 10], (0.25 + 0.4 * w) * (1 - q * 0.8), S.pap); leaves(o, t, { n: 5, sec: 7.5, x: 6, y: 34, w: 100, h: 20, drift: 14, fall: 124, c: GOLD }, 7); if (n >= 0) blush(o, P, 163, 60, 7, 3, ease(cl(n / 1.6))); } };

  // 燈街的紅線：一整條街的燈籠輪流亮；打結那一句，光順著線從手腕走到她的手指
  CG.qx_jiu = {
    sex: 1,
    prep(S) { S.lit = litOf(S.base, 30); S.ln = S.f ? [[150, 123], [160, 116], [165, 104], [168, 90]] : [[152, 124], [163, 118], [169, 106], [172, 92]]; },
    draw(S, t, o) { const P = S.base, c = onC(S, t)('knot'); o.set(P); lampL(o, t, [[86, 24, 20, RLAN, 0.7], [124, 34, 20, LAN, 0.7], [159, 40, 18, LAN, 0.7], [195, 43, 18, LAN, 0.7], [238, 43, 20, LAN, 0.7], [22, 92, 22, LAN, 0.55], [42, 95, 18, LAN, 0.5]], S.lit); motes(o, t, 60, 30, 280, 92, 12, [255, 196, 110], 5);
      if (c >= 0) { const v = c - 0.5, [x, y] = S.ln[3]; if (v > 0 && v < 1.9) trail(o, S.ln, v / 1.7, [255, 214, 180], 10); if (v > 1.6 && v < 3.4) star(o, x, y, 5 * Math.sin(Math.PI * (v - 1.6) / 1.8), 0.95, [255, 226, 190]); if (v > 1.6) { const a = 0.3 + 0.3 * Math.sin(t * 2.2); for (let k = 0; k <= 26; k++) { const [X, Y] = along(S.ln, k / 26); dot(o, X, Y, [255, 90, 74], a); } } } } };

  // 爐子邊的大針：爐火忽大忽小、噴火星；水桶的白煙先濃後淡，針剛夾出來還是紅的
  CG.qx_tie = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P); S.fire = maskOf(P, (x, y, r, g, b) => x > 240 && x < 280 && y > 66 && y < 102 && r > 200 && r > b + 90); S.nd = maskOf(P, (x, y, r, g, b, l) => l > 92 && inP([[163, 66], [172, 66], [176, 84], [196, 158], [186, 160], [170, 100]], x, y) && Math.abs(r - b) < 44); S.sky = skyOf(P, [[90, 4, 130, 40], [4, 6, 24, 40]], (x, y) => y < 60 && x < 156); S.st = starIn(S, (x, y) => x < 150 && Math.hypot(x - 74, y - 16) > 14); },
    draw(S, t, o) { const P = S.base, on = onC(S, t), h = on('hot'), T = h >= 0 ? h : since(S, t), l = on('laugh'), r = 1 - ease(cl((T - 0.6) / 5)); o.set(P); twinkle(o, t, S.st);
      glow(o, 260, 86, 40, ORG, 0.35 + 0.55 * wob(t * 1.2, 4), S.lit); wave(o, t, S.fire, 64, 104, [50, 40, 10], 0.35, 0.8, 7, 0.5); spark(o, t, 260, 78, 22, 40, 9, 21, 0.36);
      for (let y = 66; y < 160; y++) for (let x = 160; x < 200; x++) { const i = y * W + x; if (S.nd[i]) { const q = r * cl((y - 62) / 80 + 0.25); if (dith(q, x, y) > 0) mix(o, i, y > 118 ? [255, 176, 84] : [236, 96, 48], 0.75 * r); } }
      mist(o, t, 164, 136, 62, 40, 13, 31, 0.32 + 0.5 * r, [226, 232, 234], 1.35); if (l >= 0) { const v = mod(l, 5); if (v < 1.2) star(o, 168, 74, 5 * Math.sin(Math.PI * v / 1.2), 1); } } };

  // 糖鵲橋：咬下去飛出糖屑，燈火照得糖橋一點一點閃；說到明年，整座橋亮過去一次
  CG.qx_jinling = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P, 30); S.sug = maskOf(P, (x, y, r, g, b, l) => x > 132 && x < 186 && y > 90 && y < 126 && r > 176 && g > 116 && b < 140 && r > b + 60); S.pt = []; for (let i = 0; i < N; i++) if (S.sug[i] && lum(P, i) > 170) S.pt.push(i); },
    draw(S, t, o) { const P = S.base, on = onC(S, t), c = on('crack'), s = on('shine'); o.set(P); lampL(o, t, [[167, 24, 24, RLAN, 0.6], [142, 94, 26, LAN, 0.6]], S.lit); glow(o, 265, 137, 28, ORG, 0.35 + 0.5 * wob(t * 1.3, 3), S.lit);
      for (let k = 0; k < 9 && S.pt.length; k++) { const u = t * 0.7 * (0.7 + hs(k, 5) * 0.6) + hs(k, 6), z = k + Math.floor(u) * 37, i = S.pt[Math.floor(hs(z, 7) * S.pt.length)], a = Math.sin(mod(u, 1) * Math.PI); star(o, i % W, Math.floor(i / W), a > 0.6 && z % 3 === 0 ? 2 : 1, a * 0.9, [255, 250, 216]); }
      if (c >= 0) { const [bx, by] = S.f ? [172, 58] : [172, 60]; for (let k = 0; k < 16; k++) { const v = c - 0.25 - hs(k, 11) * 0.25; if (v < 0 || v > 1.1) continue; const a = -Math.PI * hs(k, 12), d = (10 + hs(k, 13) * 16) * v, X = bx + Math.cos(a) * d, Y = by + Math.sin(a) * d + 46 * v * v; dot(o, X, Y, k % 3 ? [255, 206, 92] : [255, 244, 190], 1 - v * 0.6); } }
      if (s >= 0 && s < 2.4) { const X = 126 + s * 30; for (let y = 90; y < 126; y++) for (let x = 130; x < 188; x++) { const i = y * W + x, d = Math.abs(x + (y - 108) * 0.5 - X); if (S.sug[i] && d < 7) add(o, i, [70, 66, 50], 1 - d / 7); } if (s > 0.5) blush(o, P, 203, 57, 9, 3, ease(cl((s - 0.5) / 1.4))); } else if (s >= 2.4) blush(o, P, 203, 57, 9, 3, 1); } };

  // 巡街的單子：兩排燈籠輪流亮；看到自己名字的時候，紙背透出一小行暖光和一個圈
  CG.qx_shenyan = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P, 30); S.pap = maskOf(P, (x, y, r, g, b, l) => x > 132 && x < 162 && y > 82 && y < 116 && l > 170 && r - b < 70); S.L = S.f ? [[86, 25], [159, 40], [197, 42], [236, 42]] : [[86, 25], [159, 40], [236, 42], [120, 33], [146, 60]]; },
    draw(S, t, o) { const P = S.base, c = onC(S, t)('name'); o.set(P); lampL(o, t, [...S.L.map(([x, y]) => [x, y, 19, LAN, 0.7]), [87, 61, 10, LAN, 0.6], [106, 62, 10, LAN, 0.6], [166, 72, 9, LAN, 0.6], [226, 78, 11, RLAN, 0.8], [41, 104, 26, LAN, 0.7]], S.lit); motes(o, t, 20, 30, 300, 110, 10, [255, 196, 110], 9);
      if (c >= 0) { const a = ease(cl((c - 0.5) / 1.4)), w = 0.75 + 0.25 * Math.sin(t * 2); glow(o, 153, 105, 13, [22, 6, -30], a * w, S.pap); const G = [[155, 102], [157, 102], [156, 103], [155, 104], [157, 104], [155, 106], [156, 106], [157, 106], [156, 107], [155, 108], [157, 108]]; G.forEach(([x, y], k) => { if (c > 0.6 + k * 0.07 && S.pap[y * W + x]) dot(o, x, y, [196, 104, 48], a * 0.85); });
        const n = Math.floor(cl((c - 1.6) / 0.9) * 20); for (let k = 0; k < n; k++) { const X = Math.round(151 + Math.cos(-1.6 + k / 20 * 6.283) * 2.4), Y = Math.round(105 + Math.sin(-1.6 + k / 20 * 6.283) * 2.4); if (S.pap[Y * W + X]) dot(o, X, Y, [212, 62, 44], 0.95); } if (c > 2.4) for (const [x, y] of S.f ? [[118, 46], [130, 46]] : [[118, 61], [130, 61]]) blush(o, P, x, y, 4, 2, ease(cl((c - 2.4) / 1.4))); } } };

  // 扇子敲額頭：冒出幾顆小星星；竹葉慢慢擺，黃葉飄下來
  CG.qx_ruyan = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P); S.sky = skyOf(P, [[96, 4, 180, 40], [60, 34, 74, 50]], (x, y) => y < 84); S.st = starIn(S, (x, y) => Math.hypot(x - 80, y - 17) > 14); S.bam = maskOf(P, (x, y, r, g, b, l) => x < 62 && y < 128 && g > b + 8 && g > r - 4 && l > 24); S.bg = holeFill(P, grow(S.bam)); },
    draw(S, t, o) { const P = S.base, c = onC(S, t)('tap'); o.set(P); swayY(o, P, S.bg, S.bam, [0, 0, 64, 128], 128, 110, t, 2, 0.9, 0, -1); twinkle(o, t, S.st); lampL(o, t, [[269, 117, 28, LAN, 0.7]], S.lit); leaves(o, t, { n: 6, sec: 7, x: 196, y: 30, w: 118, h: 26, drift: -14, fall: 128, c: GOLD }, 5);
      if (c >= 0) { const x = S.f ? 136 : 138, y = 42; if (c < 0.45) star(o, x, y, 6 * Math.sin(Math.PI * c / 0.45), 1, [255, 252, 226]); for (let k = 0; k < 5; k++) { const v = c / 2.6; if (v >= 1) break; const a = t * 2.4 + k * 1.257, X = x - 4 + Math.cos(a) * 15 * Math.min(1, v * 5), Y = y - 15 + Math.sin(a) * 4 * Math.min(1, v * 5); star(o, X, Y, Math.sin(a) > 0 ? 2 : 1, (1 - v) * (Math.sin(a) > -0.2 ? 1 : 0.5), [255, 224, 96]); } } } };

  // 天上的駝道：銀河的星星慢慢閃；騎駱駝衝過去是一顆亮點往前跑，迷路就在半路打轉，自己走就一步一步走到對岸
  CG.qx_aishan = {
    sex: 1,
    WAY: [[14, 114], [40, 101], [70, 86], [96, 78], [120, 64], [145, 48], [168, 28], [188, 6]],
    prep(S) { const P = S.base; S.lit = litOf(P); S.sky = skyOf(P, [[4, 4, 90, 90], [96, 4, 180, 60], [20, 86, 100, 112], [120, 20, 172, 72]], (x, y) => y < 122 && x < 200); S.st = starry(S, (x, y) => x < 196 && y < 118 && !(x > 134 && y > 62)); S.vil = maskOf(P, (x, y, r, g, b, l) => x < 128 && y > 124 && y < 166 && r > b + 60 && r > 130); },
    draw(S, t, o) { const P = S.base, on = onC(S, t), r = on('road'), l = on('lost'), w = on('walk'), Y = CG.qx_aishan.WAY; o.set(P); twinkle(o, t, S.st);
      for (let k = 0; k < 26; k++) { const u = t * 0.45 * (0.6 + hs(k, 3) * 0.8) + hs(k, 4), z = k + Math.floor(u) * 41, [x, y] = along(Y, hs(z, 5)), X = x + (hs(z, 6) - 0.5) * 26, V = y + (hs(z, 7) - 0.5) * 24, i = Math.round(V) * W + Math.round(X); if (S.sky[i]) star(o, X, V, z % 5 === 0 ? 1 : 0, Math.sin(mod(u, 1) * Math.PI) * 0.9, [226, 220, 255]); }
      for (let i = 0; i < N; i++) if (S.vil[i]) { const q = Math.sin(t * 1.3 + (i % W) * 0.7 + Math.floor(i / W / 4)); if (q > 0.6) add(o, i, [40, 26, 8], 1); else if (q < -0.7) mul(o, i, 0.8, 0.76, 0.76); }
      const mid = 0.5; if (r >= 0) { let x, y, a = 1, big = 3; if (w >= 0) { const v = cl((w - 0.6) / 6), st = Math.floor(v * 12) / 12 + Math.min(1 / 12, ease(mod(v * 12, 1) * 1.6) / 12); [x, y] = along(Y, mid + (1 - mid) * (v >= 1 ? 1 : st)); y -= v < 1 ? Math.abs(Math.sin(v * 12 * Math.PI)) * 1.6 : 0; if (v >= 1) { big = 3 + Math.round(1.5 + 1.5 * Math.sin(t * 2.4)); x = 184; y = 10; } } else if (l >= 0) { const [mx, my] = along(Y, mid), v = l * 2.6; x = mx + Math.sin(v) * 12; y = my + Math.sin(v * 2) * 5; } else { const v = ease(cl((r - 0.9) / 3.4)); [x, y] = along(Y, v * mid); if (v > 0 && v < 1) trail(o, Y, v * mid, [255, 230, 170], 12, 0.012); y -= Math.abs(Math.sin(r * 9)) * (v < 1 ? 2 : 0); a = r > 0.9 ? 1 : 0; } if (a) { glow(o, x, y, 9, [60, 48, 20], 0.8, S.sky); star(o, x, y, big, 1, [255, 240, 190]); dot(o, x + 1, y + 1, [255, 226, 150], 0.7); dot(o, x - 1, y - 1, [255, 226, 150], 0.7); } }
      mist(o, t, 184, 121, 24, 12, 4, 41, 0.5, [226, 222, 230], 0.8); mist(o, t, 217, 118, 24, 12, 4, 47, 0.5, [226, 222, 230], 0.8); mist(o, t, 113, 142, 20, 10, 3, 53, 0.4, [220, 216, 226], 0.7); leaves(o, t, { n: 4, sec: 8, x: 226, y: 40, w: 90, h: 24, drift: -16, fall: 116, c: RED }, 9); } };

  // 包指甲：石燈輕輕晃，草叢裡幾點螢火；你說不用找理由，她的臉慢慢紅起來
  CG.qx_baizhi = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P); S.sky = skyOf(P, [[84, 6, 170, 34], [4, 4, 50, 18]], (x, y) => y < 52 && x < 180); S.st = starIn(S, (x, y) => Math.hypot(x - 68, y - 18) > 14); S.dk = maskOf(P, (x, y, r, g, b, l) => y > 76 && x < 84 && l < 96); },
    draw(S, t, o) { const P = S.base, c = onC(S, t)('shy'); o.set(P); twinkle(o, t, S.st); lampL(o, t, [[269, 97, 34, LAN, 0.75]], S.lit); leaves(o, t, { n: 6, sec: 7.5, x: 184, y: 22, w: 104, h: 20, drift: -16, fall: 138, c: GOLD }, 11);
      for (let k = 0; k < 7; k++) { const x = 34 + Math.sin(t * 0.31 + k * 2.1) * 26 + hs(k, 2) * 14, y = 118 + Math.sin(t * 0.43 + k * 1.3) * 18 + hs(k, 3) * 12, a = Math.max(0, Math.sin(t * 1.3 + k * 1.9)); if (a > 0.08) { glow(o, x, y, 6, [30, 44, 10], a * 0.8, S.dk); dot(o, x, y, [226, 250, 140], a); } }
      if (c >= 0) { const a = ease(cl((c - 0.6) / 2.2)); blush(o, P, 200, 63, 9, 3, a); if (c > 1 && c < 3.4) star(o, 176, 117, 3 * Math.sin(Math.PI * (c - 1) / 2.4), 0.6, [250, 244, 226]); } } };

  // 滿地的螢火：一明一暗慢慢飄；燈籠剛吹熄的煙越來越淡；有聲音回了牠，霧裡慢慢又走出一頭鹿
  CG.qx_moyu = {
    sex: 1,
    DOE: ['..o..o..........', '..oo.o..........', '...oo...........', '..###...........', 'o####...........', '######..........', '..###...........', '..####..........', '...#ooooooooo...', '...###########..', '...############o', '....##########.o', '....###...####..', '....#.#....#.#..', '....#.#....#.#..', '....#.#....#.#..', '....#.#....#.#..'],
    prep(S) { const P = S.base; S.dk = maskOf(P, (x, y, r, g, b, l) => l < 120); S.fog = flood(P, [[62, 98], [50, 100], [78, 104], [240, 104], [232, 108], [250, 96], [308, 100], [118, 104], [214, 112], [8, 98], [152, 104]], (x, y, r, g, b, l) => y > 76 && y < 118 && b >= r - 6 && b < r + 48 && b > g - 8 && l > 30 && l < 124 && !inP(S.f ? [[165, 92], [180, 72], [199, 74], [200, 92], [208, 101], [215, 110], [217, 119], [160, 119]] : [[165, 90], [178, 76], [200, 72], [203, 84], [210, 89], [216, 98], [221, 107], [221, 119], [160, 119]], x, y)); S.st = starry(S, (x, y) => y < 26 && x > 126 && x < 180); },
    draw(S, t, o) { const P = S.base, T = since(S, t), c = onC(S, t)('deer'); o.set(P); twinkle(o, t, S.st); fog(o, t, 78, 118, 1.2, 3.2, 2, S.fog, [104, 128, 128]); fog(o, t, 88, 118, 0.8, -2.1, 5, S.fog, [84, 112, 118]);
      if (c >= 0) { const v = cl((c - 0.5) / 4.6), a = 0.74 * ease(cl((c - 0.5) / 3)), X0 = 251 + Math.round((1 - v) * 15), go = v < 1, B = CG.qx_moyu.DOE, st = go && Math.floor(c * 3) % 2; for (let y = 0; y < B.length; y++) for (let x = 0; x < B[y].length; x++) { const h = B[y][x]; if (h === '.') continue; const X = X0 + x + (y > 12 && st ? (x < 9 ? 1 : -1) : 0), Y = 91 + y, i = Y * W + X; if (dith(a * 1.25, X, Y) > 0) mix(o, i, h === 'o' ? [150, 164, 160] : [112, 126, 124], a * (y > 12 ? 0.75 : 1)); } }
      mist(o, t, 59, 124, 46, 16, 5, 61, 0.55 * (1 - 0.8 * ease(cl(T / 16))), [176, 190, 196], 0.7);
      for (let k = 0; k < 46; k++) { const x = mod(hs(k, 2) * 320 + Math.sin(t * (0.22 + hs(k, 3) * 0.2) + k) * 16 + t * (hs(k, 4) - 0.5) * 3, 320), y = 78 + hs(k, 5) * 96 + Math.sin(t * 0.5 + k * 1.7) * 7, a = Math.max(0, Math.sin(t * (0.8 + hs(k, 6) * 0.8) + k * 2.3)); if (a < 0.06) continue; const big = k % 4 === 0; glow(o, x, y, big ? 8 : 5, [34, 46, 10], a * 0.85, S.dk); dot(o, x, y, [236, 252, 158], a); if (big) dot(o, x + 1, y, [206, 236, 120], a * 0.7); } } };

  // 河邊跳舞：月光在水面碎成一片一片，柳條擺；披帛和裙襬輕輕飄，起風那一句飄得更高
  const HXW = [[0, 100], [300, 100], [300, 118], [262, 128], [232, 139], [214, 146], [118, 148], [92, 147], [64, 152], [46, 152], [0, 152]];
  CG.qx_hongxiao = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P); S.ppl = maskOf(P, (x, y, r, g, b, l) => x > 116 && x < 222 && y > 14 && y < 174 && (r > g + 30 || inP([[120, 34], [136, 16], [156, 18], [160, 60], [156, 120], [162, 172], [120, 172], [112, 130], [112, 60]], x, y)));
      S.wat = maskOf(P, (x, y, r, g, b, l) => y > 96 && y < 152 && b > r + 8 && !S.ppl[y * W + x] && x < 262); S.wil = maskOf(P, (x, y, r, g, b, l) => x > 204 && y < 122 && g > b + 6 && l > 26 && !(x > 286 && y > 34) && !(r > g + 26)); S.bw = holeFill(P, grow(S.wil));
      S.rib = maskOf(P, (x, y, r, g, b) => r > 140 && r > g + 60 && ((x > 184 && x < 210 && y > 56 && y < 78) || (x > 188 && x < 230 && y > 86 && y < 122) || (x > 92 && x < 122 && y > 86 && y < 124))); S.br = holeFill(P, grow(S.rib)); S.st = starry(S, (x, y) => y < 60 && x < 196 && !(x > 116) && Math.hypot(x - 76, y - 28) > 14);
      // 水燈漂得到的地方：兩邊的水面，人、披帛、柳條、岸邊的草擋住的不算
      const wl = grow(S.wil); S.wz = maskOf(P, (x, y, r, g, b) => !S.ppl[y * W + x] && !wl[y * W + x] && !(r > g + 26) && inP(HXW, x, y) && !(x < 64 && y > 120 && b < r + 16) && !inP(S.f ? [[120, 100], [112, 116], [108, 128], [106, 138], [112, 150], [124, 150]] : [[120, 104], [113, 118], [106, 136], [106, 143], [117, 144], [124, 120]], x, y)); S.air = maskOf(P, (x, y, r, g, b, l) => y < 74 && x < 200 && !S.ppl[y * W + x] && !wl[y * W + x] && b > r + 14 && l < 74); },
    draw(S, t, o) { const P = S.base, on = onC(S, t), w = on('wind'), s = on('step'), A = w >= 0 ? 1 + 1.6 * ease(cl(w / 0.8)) * (1 - 0.6 * ease(cl((w - 3) / 3))) : 1; o.set(P); S.shake = s >= 0 && s < 0.36 ? (Math.floor(s * 12) % 2 ? 1 : -1) : 0; twinkle(o, t, S.st);
      swayY(o, P, S.bw, S.wil, [198, 0, 320, 126], 12, 90, t, 2.2 * (0.7 + A * 0.3), 1, 1); wave(o, t, S.wat, 97, 152, [10, 15, 22], 0.09, 0.9, 1.1, 0.8); glint(o, t, S.wat, [60, 100, 86, 152], 24, [230, 238, 250], 3, 7, 1.1); glint(o, t, S.wat, [4, 100, 256, 150], 14, [130, 156, 190], 13, 5, 0.6);
      milky(o, t, S.air, [2, 6, 190, 62], 17, 300, 41, 0.9); river(o, t, { n: 23, y: [102, 144], x: [-10, 300], v: 3.4, k: 2, ok: S.wz, wat: S.wz, q: w >= 0 ? 16 * ease(cl(w / 4)) : 0 });
      lampL(o, t, [[15, 90, 10, LAN, 0.6], [52, 93, 9, LAN, 0.6], [63, 93, 9, LAN, 0.6], [261, 118, 12, LAN, 0.8], [281, 109, 10, LAN, 0.7], [237, 107, 10, LAN, 0.7]], S.lit);
      const ax = (x) => x < 150 ? cl((122 - x) / 30) : cl((x - 186) / 40); for (const B of [[88, 82, 124, 128], [182, 50, 234, 126]]) lay(o, P, S.br, S.rib, B, (x, y) => [x, y + Math.round(Math.sin(t * 2.1 + x * 0.13) * 1.5 * A * ax(x) + (A - 1) * 2 * ax(x))]);
      if (w >= 0) { blush(o, P, 171, 48, 5, 2, ease(cl(w / 1.4)) * 0.8); blush(o, P, S.f ? 147 : 148, S.f ? 51 : 42, 5, 2, ease(cl(w / 1.4)) * 0.8); } if (w >= 0 && w < 5) petals(o, t, { n: 7, sec: 3.4, x: 20, y: 40, w: 200, h: 70, drift: 90, fall: 40, c: [[214, 190, 96], [190, 170, 80]] }, 17); } };

  // 夜裡釣魚：草鞋吊在線上晃，水滴盪開一圈一圈；船燈和水裡的倒影一起動
  CG.qx_qiushui = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P); S.sky = skyOf(P, [[84, 4, 200, 30], [100, 60, 118, 72]], (x, y) => y < 92); S.st = starry(S, (x, y) => y < 78 && x > 78 && x < 262 && !rect(x, y, [[94, 56, 206, 90]])); S.sh = maskOf(P, (x, y, r, g, b, l) => (x > 256 && x < 274 && y > 124 && y < 154 && l > 58 && r > b + 10) || (x > 262 && x < 267 && y > 44 && y < 128 && l > 70 && Math.abs(x - 264) < 2 && lum(P, y * W + x) > lum(P, y * W + x + 3) + 14)); S.bg = holeFill(P, grow(S.sh));
      S.wat = maskOf(P, (x, y, r, g, b, l) => y > 100 && l < 96 && (y > 150 || x < 58 || x > 246 || y > 158 - Math.abs(x - 150) * 0.1) && !(r > b + 34)); },
    draw(S, t, o) { const P = S.base, on = onC(S, t), c = on('shoe'), A = c >= 0 ? 1 + 2 * Math.max(0, 1 - c / 5) : 1, sw = Math.sin(t * 1.5) * A; o.set(P); twinkle(o, t, S.st); ripple(o, P, 0, 160, W, 180, (y) => Math.sin(y * 0.9 - t * 1.8) * 1.4); ripple(o, P, 0, 118, 56, 160, (y) => Math.sin(y * 0.8 - t * 1.6) * 1.1); wave(o, t, S.wat, 104, 180, [9, 12, 18], 0.08, 0.8, 1.1, 0.8);
      lampL(o, t, [[232, 117, 32, LAN, 0.8], [112, 116, 9, LAN, 0.6]], S.lit); glow(o, 231, 174, 14, LAN, 0.3 + 0.4 * wob(t * 0.8, 0), S.wat); lay(o, P, S.bg, S.sh, [250, 44, 280, 156], (x, y) => [x + Math.round(sw * 3 * cl((y - 50) / 90)), y]);
      const X = 265 - sw * 3, q = mod(t, 1.5); if (q < 0.42) dot(o, X, 150 + q * q * 74, [210, 226, 240], 1); for (let k = 0; k < 3; k++) { const v = mod(t - 0.42 - k * 0.5, 1.5) / 1.5; ring(o, S.wat, 265, 165, 2 + v * 13, 0.3, [60, 74, 92], (1 - v) * 0.8); }
      if (c >= 0 && c < 1.4) for (let k = 0; k < 18; k++) { const v = c - hs(k, 5) * 0.2, a = -Math.PI * (0.15 + 0.7 * hs(k, 6)), d = 24 * (0.5 + hs(k, 7)); if (v > 0 && v < 1) dot(o, 265 + Math.cos(a) * d * v, 163 + Math.sin(a) * d * v * 1.7 + 52 * v * v, [214, 230, 242], 1 - v * 0.5); } } };

  // 黑漆漆的屋頂：艾草的煙和一點紅光、剛捻熄的燈冒細煙，銀河慢慢地閃；啪一聲，替你揉的地方有一圈淡淡的光
  CG.qx_haire = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P); S.sky = skyOf(P, [[4, 4, 90, 70], [220, 4, 316, 74], [100, 4, 170, 24]], (x, y) => y < 90 && !rect(x, y, [[96, 24, 160, 90], [176, 16, 232, 90]])); S.st = starIn(S, () => true); S.til = maskOf(P, (x, y, r, g, b, l) => y > 116 && b > r + 10 && l > 84 && !rect(x, y, [[92, 100, 156, 170], [160, 90, 232, 172]])); },
    draw(S, t, o) { const P = S.base, T = since(S, t), on = onC(S, t), s = on('slap'), r = on('rub'), e = 0.5 + 0.5 * Math.sin(t * 1.9) * Math.sin(t * 0.7 + 1); o.set(P); twinkle(o, t, S.st);
      for (let k = 0; k < 22; k++) { const u = t * 0.4 * (0.6 + hs(k, 3) * 0.8) + hs(k, 4), z = k + Math.floor(u) * 41, v = hs(z, 5), X = 60 + v * 230 + (hs(z, 6) - 0.5) * 26, Y = v * 88 + (hs(z, 7) - 0.5) * 22, i = Math.round(Y) * W + Math.round(X); if (Y > 1 && S.sky[i]) star(o, X, Y, z % 6 === 0 ? 1 : 0, Math.sin(mod(u, 1) * Math.PI) * 0.85, [206, 220, 250]); }
      glint(o, t, S.til, [4, 118, 316, 178], 12, [150, 178, 204], 21, 3, 0.4); glow(o, 79, 100, 9, [70, 22, 6], 0.3 + 0.6 * e, S.lit); dot(o, 79, 100, [255, 120 + e * 90, 60], 0.6 + 0.4 * e); mist(o, t, 78, 97, 52, 22, 7, 71, 0.5, [170, 188, 200], 0.8); mist(o, t, 260, 84, 40, 14, 5, 79, 0.5 * (1 - 0.85 * ease(cl(T / 14))), [156, 168, 180], 0.65);
      if (s >= 0 && s < 0.7) for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.05 + k * 0.15), d = 6 + s * 16; for (let j = 0; j < 3; j++) dot(o, 170 + Math.cos(a) * (d + j), 84 + Math.sin(a) * (d + j), [255, 240, 200], 1 - s / 0.7); }
      if (r >= 0) { const a = ease(cl((r - 0.4) / 1.4)) * (0.7 + 0.3 * Math.sin(t * 2)); glow(o, 158, 92, 16, [26, 34, 30], a, S.lit); } } };

  // 窗台上的木盒：屋裡兩盞燈慢慢晃；盒蓋的小孔偶爾亮一點，說到明年，一根細絲從孔裡長出來
  CG.qx_mohui = {
    sex: 1,
    HOLE: [[142, 135], [149, 132], [153, 137], [160, 133]],
    prep(S) { S.lit = litOf(S.base, 22); },
    draw(S, t, o) { const P = S.base, y = onC(S, t)('year'); o.set(P); lampL(o, t, [[88, 60, 26, LAN, 0.7], [159, 70, 34, LAN, 0.75]], S.lit); wick(o, 88, 62, t, 1); wick(o, 159, 72, t, 4);
      CG.qx_mohui.HOLE.forEach(([X, Y], k) => { const v = mod(t * 0.45 + k * 0.29, 1); if (v < 0.3) { const a = Math.sin(v / 0.3 * Math.PI); dot(o, X, Y, [220, 236, 244], a); dot(o, X + 1, Y, [160, 190, 204], a * 0.6); } });
      if (y >= 0) { const u = ease(cl((y - 0.8) / 4)), L = []; for (let k = 0; k <= 60; k++) { const v = k / 60; L.push([153 + Math.sin(v * 5.2) * 7 * v + v * 9, 137 - v * 33]); } const n = Math.floor(u * 60); for (let k = 0; k <= n; k++) { const q = Math.sin(k * 0.3 - t * 2.4), sw = Math.sin(t * 1.1 + k * 0.05) * k / 60 * 1.6; dot(o, L[k][0] + sw, L[k][1], q > 0.5 ? [250, 252, 255] : [176, 198, 214], 0.62 + 0.38 * Math.max(0, q)); } const [X, Y] = L[n], sw = Math.sin(t * 1.1 + n * 0.05) * n / 60 * 1.6; star(o, X + sw, Y, u < 1 ? 2 : 1 + Math.round(1 + Math.sin(t * 2)), 0.95, [240, 248, 255]); } } };

  // 兔子燈：一開始暗暗的，她說它又亮了才慢慢亮起來，照在兩個人的衣服上；說明天見的時候再暖一點
  CG.qx_zhongwan = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P, 26); S.rab = maskOf(P, (x, y, r, g, b, l) => Math.hypot(x - 144, y - 118) < 14 && l > 150 && r > b + 12); S.kid = [[7, 120], [20, 116], [31, 122]]; },
    draw(S, t, o) { const P = S.base, on = cute(S, t), a = 0.35 + 0.65 * on('lit', 2), b = on('near', 2.2), w = 0.8 + 0.2 * wob(t * 0.7, 2); o.set(P); lampL(o, t, [[253, 26, 26, RLAN, 0.7], [111, 52, 18, RLAN, 0.7], [44, 64, 15, RLAN, 0.6], [71, 59, 15, LAN, 0.6]], S.lit);
      if (a < 1) for (let y = 78; y < 180; y++) for (let x = 90; x < 210; x++) { const i = y * W + x, d = Math.hypot((x - 144) / 60, (y - 126) / 54); if (d < 1 && dith((1 - a) * (1 - d) * 1.3, x, y) > 0) mul(o, i, 0.84, 0.82, 0.86); if (S.rab[i]) mul(o, i, 1 - (1 - a) * 0.34, 1 - (1 - a) * 0.42, 1 - (1 - a) * 0.5); }
      glow(o, 144, 119, 40 + b * 10, [80, 50, 16], (0.5 + b * 0.35) * (a - 0.3) * w, S.lit); glow(o, 142, 164, 30, [60, 38, 12], (0.4 + b * 0.3) * (a - 0.3) * w, S.lit); for (const [x, y] of S.kid) lampG(o, t, x, y + Math.sin(t * 2 + x), 9, x, 0.6, LAN, S.lit);
      if (b > 0) motes(o, t, 104, 84, 188, 150, 12, [255, 214, 130], 23); } };

  // 傍晚的三孔橋：晚霞慢慢變深，水面的霞光閃；琴弦邊跳出音符，彈錯的三個歪歪的；孩子一上一下跳
  CG.qx_guqu = {
    sex: 1,
    KID: [[[260, 115], [270, 115], [274, 117], [274, 124], [271, 127], [272, 137], [271, 143], [270, 152], [271, 156], [267, 160], [265, 157], [263, 150], [262, 156], [257, 157], [258, 152], [256, 148], [257, 143], [259, 138], [255, 136], [256, 127], [260, 126]], [[279, 122], [284, 121], [288, 125], [288, 133], [286, 137], [287, 150], [288, 162], [289, 167], [285, 166], [281, 165], [280, 168], [274, 168], [275, 150], [276, 144], [272, 142], [271, 137], [275, 135], [274, 130], [276, 128], [275, 124]], [[293, 118], [303, 118], [305, 122], [305, 130], [302, 132], [305, 137], [304, 150], [306, 156], [307, 160], [301, 160], [299, 152], [297, 158], [296, 162], [291, 162], [293, 148], [293, 141], [290, 137], [289, 131], [292, 129], [291, 121]]],
    prep(S) { const P = S.base; S.sky = flood(P, [[4, 4], [160, 4], [316, 4], [270, 50], [230, 60]], (x, y, r, g, b, l) => y < 82 && (y < 30 ? b > r - 10 && l > 40 : l > 78 && b > 80 && (Math.abs(r - g) > 16 || b > g + 22))); S.st = []; for (let k = 0; k < 400 && S.st.length < 16; k++) { const x = 6 + Math.floor(hs(k, 31) * 308), y = 3 + Math.floor(hs(k, 32) * 26); if (S.sky[y * W + x] && S.st.every(([a, b]) => Math.hypot(a - x, b - y) > 18)) S.st.push([x, y]); } S.wat = maskOf(P, (x, y, r, g, b, l) => x > 218 && y > 96 && y < 128 && l > 70 && !rect(x, y, [[256, 112, 320, 180]])); S.lit = litOf(P, 40);
      S.kid = CG.qx_guqu.KID.map((K) => maskOf(P, (x, y) => inP(K, x, y))); const all = new Uint8Array(N); for (const m of S.kid) for (let i = 0; i < N; i++) if (m[i]) all[i] = 1; S.bg = holeFill(P, grow(all)); },
    draw(S, t, o) { const P = S.base, T = since(S, t), w = onC(S, t)('wrong'), a = ease(cl(T / 26)); o.set(P); tint(o, S.sky, [-26, -20, 2], a); S.st.forEach(([x, y], k) => { const v = cl((T - 3 - k * 1.3) / 3); if (v > 0) dot(o, x, y, [230, 230, 250], v * (0.55 + 0.45 * Math.sin(t * 1.4 + k * 2))); }); glint(o, t, S.wat, [220, 98, 318, 126], 12, [255, 214, 160], 7, 5, 0.8);
      lampL(o, t, [[37, 62, 16, LAN, 0.5], [178, 76, 16, LAN, 0.5], [212, 76, 16, LAN, 0.5]], S.lit, 0.6 + a * 0.6);
      S.kid.forEach((m, k) => { const [x0, x1] = [[253, 276], [270, 291], [287, 309]][k], u = Math.abs(Math.sin(t * 4.4 + k * 1.3)), d = Math.round(u * 2.4); if (d) lay(o, P, S.bg, m, [x0, 108, x1, 170], (x, y) => [x, y + d]); });
      const NT = [[[2, 0], [2, 1], [2, 2], [2, 3], [3, 0], [4, 1], [0, 4], [1, 4], [2, 4], [0, 5], [1, 5]], [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [1, 1], [5, 1], [1, 2], [5, 2], [1, 3], [5, 3], [0, 4], [1, 4], [4, 4], [5, 4]]], note = (x, y, k, c, al, f) => NT[k].forEach(([p, q]) => dot(o, x + p, f ? y + 5 - q : y + q, c, al));
      for (let k = 0; k < 5; k++) { const u = t * 0.42 + k / 5, v = mod(u, 1), z = k + Math.floor(u) * 7; note(102 + v * 34 + Math.sin(v * 9 + z) * 5, 88 - v * 62, z % 2, z % 3 ? [255, 236, 170] : [200, 226, 255], Math.sin(v * Math.PI) * 0.95); }
      if (w >= 0) for (let k = 0; k < 3; k++) { const v = (w - 0.4 - k * 0.75) / 2.2; if (v > 0 && v < 1) note(112 + k * 20 + Math.sin(v * 22) * 3, 76 - k * 7 - v * 18 + v * v * 46, k % 2, [255, 122, 96], 1 - v * v, true); } } };

  // 屋頂比銀河：北斗七顆輪流眨眼；比銀河的時候兩岸那兩顆亮起來，說到一步跨過去，中間連起一道細細的光
  CG.qx_yaoguang = {
    sex: 1,
    SEVEN: [[44, 38], [60, 28], [74, 32], [87, 33], [94, 43], [112, 22], [114, 36]], TWO: [[59, 81], [253, 71]], HALO: [[107, 79], [107, 70], [108, 66], [109, 63], [112, 59], [114, 57], [117, 54], [121, 53], [123, 57]],
    prep(S) { const P = S.base; S.sky = skyOf(P, [[4, 4, 100, 60], [200, 4, 316, 60], [230, 80, 316, 126], [4, 70, 50, 110]], (x, y) => y < 132 && !inP([[100, 78], [106, 58], [122, 56], [150, 70], [166, 58], [172, 40], [190, 36], [206, 50], [208, 80], [232, 100], [236, 136], [90, 136]], x, y)); S.st = starIn(S, (x, y) => y < 126 && CG.qx_yaoguang.SEVEN.concat(CG.qx_yaoguang.TWO).every(([a, b]) => Math.hypot(a - x, b - y) > 6)); },
    draw(S, t, o) { const P = S.base, D = CG.qx_yaoguang, on = onC(S, t), g = on('gap'), s = on('step'), A = g >= 0 ? ease(cl(g / 1.4)) : 0; o.set(P); twinkle(o, t, S.st);
      for (let k = 0; k < 20; k++) { const u = t * 0.4 * (0.6 + hs(k, 3) * 0.8) + hs(k, 4), z = k + Math.floor(u) * 41, v = hs(z, 5), X = 40 + v * 270, Y = 110 - v * 100 + (hs(z, 6) - 0.5) * 34, i = Math.round(Y) * W + Math.round(X); if (Y > 1 && S.sky[i]) dot(o, X, Y, [212, 206, 250], Math.sin(mod(u, 1) * Math.PI) * 0.8); }
      D.SEVEN.forEach(([x, y], k) => { const v = mod(t * 0.55 - k / 7, 1); star(o, x, y, v < 0.22 ? 3 * Math.sin(v / 0.22 * Math.PI) : 0, 0.95, [250, 246, 255]); }); D.TWO.forEach(([x, y], k) => star(o, x, y, 2 + A * (3 + Math.sin(t * 2 + k * 2)), 0.8 + 0.2 * A, k ? [255, 232, 190] : [214, 230, 255]));
      trail(o, D.HALO, mod(t * 0.35, 1.5), [255, 244, 214], 5, 0.05);
      if (s >= 0) { const u = ease(cl((s - 0.5) / 1.6)), f = 1 - ease(cl((s - 5) / 2.6)), [a, b] = D.TWO, n = Math.floor(u * 194); for (let k = 0; k <= n; k++) { const x = a[0] + k, y = a[1] + (b[1] - a[1]) * k / 194 - Math.sin(Math.PI * k / 194) * 34, i = Math.round(y) * W + x; if (S.sky[i]) { dot(o, x, y, k % 3 ? [226, 222, 255] : [255, 250, 230], f * (0.6 + 0.4 * Math.sin(k * 0.4 - t * 5))); } } } } };

  // 石桌喝茶：兩杯茶冒熱氣，葉子一片一片落；說到嫌少，有一片正好落在兩個人中間的桌上
  CG.qx_yan = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P); S.sky = skyOf(P, [[192, 6, 252, 44], [284, 8, 316, 44]], (x, y) => y < 60 && x > 128); S.st = starIn(S, (x, y) => Math.hypot(x - 268, y - 21) > 14); },
    draw(S, t, o) { const P = S.base, c = onC(S, t)('leaf'); o.set(P); twinkle(o, t, S.st); lampL(o, t, [[296, 114, 32, LAN, 0.8]], S.lit); leaves(o, t, { n: 7, sec: 7, x: 4, y: 30, w: 190, h: 24, drift: 12, fall: 124, c: GOLD }, 13); mist(o, t, 124, 136, 30, 14, 5, 83, 0.55, [232, 236, 238], 0.85); mist(o, t, S.f ? 207 : 204, 98, 28, 12, 5, 89, 0.55, [232, 236, 238], 0.8); mist(o, t, 133, 150, 20, 9, 3, 97, 0.35, [226, 230, 232], 0.6);
      if (c >= 0) { const u = cl((c - 0.3) / 3.4), v = ease(u) * 0.4 + u * 0.6, X = 150 + Math.sin(u * 11) * 14 * (1 - u), Y = 40 + v * 113, C = GOLD[0], D = GOLD[1]; const F = u < 1 && Math.floor(c * 4) % 2 ? [[0, 0], [1, 0], [2, -1], [1, 1], [3, -2]] : [[0, 0], [1, 0], [2, 0], [3, 0], [1, -1], [2, -1], [-1, 1], [4, 0]]; F.forEach(([p, q], k) => dot(o, X + p, Y + q, k % 3 === 1 ? D : C)); if (u >= 1) dot(o, X + 1, Y + 1, [70, 66, 70], 0.4); const a = ease(cl((c - 1.6) / 2)); blush(o, P, 218, S.f ? 72 : 65, 9, 3, a); } } };

  // 紅麴巧果：燭火輕輕晃，巧果上一點一點的油光；說到「今年本座記得」，燭光變暖、變大一圈
  CG.qx_xueshou = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P, 26); S.warm = maskOf(P, (x, y, r, g, b, l) => l > 26 && r > b + 6); S.bun = []; for (let y = 108; y < 126; y++) for (let x = 172; x < 226; x++) { const i = y * W + x; if (P[i * 4] > 190 && P[i * 4] > P[i * 4 + 1] + 70) S.bun.push(i); } },
    draw(S, t, o) { const P = S.base, a = cute(S, t)('warm', 3); o.set(P); lampL(o, t, [[9, 26, 26, RLAN, 0.7], [61, 36, 22, RLAN, 0.7]], S.lit); glow(o, 160, 86, 22 + a * 44, [84, 46, 16], 0.35 + 0.3 * wob(t, 1) + a * 0.3, S.warm); wick(o, 160, 87, t, 2); glow(o, 168, 52, 13, [26, 30, 40], 0.5 + 0.2 * Math.sin(t * 1.1));
      for (let k = 0; k < 8 && S.bun.length; k++) { const u = t * 0.6 * (0.7 + hs(k, 5) * 0.6) + hs(k, 6), z = k + Math.floor(u) * 37, i = S.bun[Math.floor(hs(z, 7) * S.bun.length)], v = Math.sin(mod(u, 1) * Math.PI); star(o, i % W, Math.floor(i / W), v > 0.7 && z % 3 === 0 ? 2 : 0, v, [255, 226, 206]); }
      blush(o, P, S.f ? 113 : 118, S.f ? 64 : 57, 6, 3, 0.4 + a * 0.6); if (a > 0) motes(o, t, 96, 30, 260, 110, Math.round(a * 14), [255, 190, 110], 29); } };

  // 門口的台階：小黃狗跑過的地方揚起一點灰，燈籠輕輕晃；咬下第一口以前顏色淡淡的，之後才一點一點濃起來
  CG.qx_shiguang = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P, 28); S.sky = skyOf(P, [[4, 6, 38, 60], [60, 4, 120, 26]], (x, y) => y < 96 && x < 170); S.st = starIn(S, (x, y) => Math.hypot(x - 50, y - 22) > 14); S.fl = maskOf(P, (x, y, r, g, b) => x > 74 && x < 83 && y > 34 && y < 64 && r > 90 && r > b + 24); S.bf = holeFill(P, grow(S.fl)); },
    draw(S, t, o) { const P = S.base, on = onC(S, t), r = on('run'), a = cute(S, t)('eat', 3.4), q = 0.42 * (1 - a); o.set(P); twinkle(o, t, S.st); lay(o, P, S.bf, S.fl, [72, 32, 88, 66], (x, y) => [x + Math.round(Math.sin(t * 2.2 + y * 0.16) * 1.4 * cl((x - 74) / 7)), y]);
      lampL(o, t, [[112, 60, 14, RLAN, 0.6], [134, 55, 14, LAN, 0.6], [169, 46, 16, RLAN, 0.6], [249, 44, 16, RLAN, 0.6], [287, 10, 26, RLAN, 0.7]], S.lit); if (r >= 0) for (let k = 0; k < 16; k++) { const u = t * 1.1 + hs(k, 3), v = mod(u, 1), z = k + Math.floor(u) * 19, X = 78 - v * 26 + hs(z, 4) * 14, Y = 158 - v * (4 + hs(z, 5) * 10), R = 1 + v * 2.4; for (let j = -2; j <= 2; j++) for (let e = -3; e <= 3; e++) if (Math.hypot(e, j) < R && (X + e + Y + j | 0) & 1) dot(o, X + e, Y + j, [206, 188, 156], (1 - v) * 0.5); }
      if (q > 0.01) for (let i = 0; i < N; i++) { const j = i * 4, l = o[j] * 0.3 + o[j + 1] * 0.59 + o[j + 2] * 0.11; o[j] += (l * 0.96 - o[j]) * q; o[j + 1] += (l * 0.97 - o[j + 1]) * q; o[j + 2] += (l * 1.02 - o[j + 2]) * q; }
      if (a > 0) { glow(o, 194, 98, 44, [34, 26, 8], a * (0.5 + 0.15 * Math.sin(t * 1.4)), S.lit); motes(o, t, 160, 60, 236, 136, Math.round(a * 14), [255, 226, 140], 33); } } };

  // 放水燈：他手上那盞火苗一直抖，溪上一盞一盞慢慢漂；你喊放的時候，火苗反而穩下來
  CG.qx_shan = {
    sex: 1,
    LP: [[299, 159], [264, 148], [283, 141], [251, 134], [227, 122], [300, 124], [268, 128], [243, 118], [214, 114], [258, 112]],
    prep(S) { const P = S.base; S.lit = litOf(P, 26); S.wat = maskOf(P, (x, y, r, g, b, l) => y > 102 && x > 184 && b > r && l < 92 && !(x < 226 && y > 126 && y < 150)); S.sky = skyOf(P, [[60, 4, 180, 24], [190, 6, 250, 44]], (x, y) => y < 74); S.st = starIn(S, (x, y) => y < 60 && Math.hypot(x - 42, y - 21) > 14);
      // 圖上畫好的十盞水燈一盞一盞切下來，後面補成水面，跟著水往左漂，漂出去再從右邊回來
      S.wz = maskOf(P, (x, y, r, g, b) => inP([[198, 104], [262, 104], [270, 117], [320, 121], [320, 180], [182, 180], [200, 153], [224, 147], [226, 126], [210, 118]], x, y)); S.cut = CG.qx_shan.LP.map(([X, Y]) => { const q = 4 + (Y - 108) * 0.085, L = []; for (let y = Math.floor(Y - q * 1.1); y <= Y + q * 1.9; y++) for (let x = Math.floor(X - q * 1.45); x <= X + q * 1.45; x++) { const i = y * W + x; if (x < W && y < H && P[i * 4] > P[i * 4 + 2] + 8 && lum(P, i) > 58 && S.wz[i]) L.push([x - X, y - Y, P[i * 4], P[i * 4 + 1], P[i * 4 + 2]]); } return L; });
      const lm = new Uint8Array(N); S.cut.forEach((L, k) => { const [X, Y] = CG.qx_shan.LP[k]; for (const [a, b] of L) lm[(Y + b) * W + X + a] = 1; }); S.b2 = holeFill(P, grow(lm));
      // 燈底下原本畫了一圈暖色的光，燈漂走就不該留著：同一排找最長的一段藍色水面，來回接著貼
      for (let y = 107; y < H; y++) { let best = [0, 0], a = -1; const ok = (x) => { const i = y * W + x; return S.wz[i] && !lm[i] && P[i * 4 + 2] > P[i * 4] + 16 && P[i * 4 + 2] > P[i * 4 + 1] + 8; }; for (let x = 180; x <= W; x++) { if (x < W && ok(x)) { if (a < 0) a = x; } else { if (a >= 0 && x - a > best[1] - best[0]) best = [a, x]; a = -1; } }
        const L = best[1] - best[0]; if (L < 5) continue; for (let x = 198; x < W; x++) { const i = y * W + x; if (!S.wz[i] || ok(x) || (y < 122 && !inP([[205, 104], [320, 122], [320, 126], [205, 126]], x, y))) continue; const m = mod(x + (y * 7) % L, L * 2); cp(S.b2, i, P, y * W + best[0] + (m < L ? m : L * 2 - 1 - m)); } } },
    draw(S, t, o) { const P = S.b2, on = onC(S, t), s = on('shake'), c = on('calm'), a = c >= 0 ? 1 - ease(cl(c / 1.2)) : s >= 0 ? 1 : 0.6, f = 0.5 + 0.5 * Math.sin(t * 23) * Math.sin(t * 17 + 1); o.set(P); twinkle(o, t, S.st); ripple(o, P, 230, 150, W, 180, (y) => Math.sin(y * 0.8 - t * 1.5) * 0.9); wave(o, t, S.wat, 103, 180, [16, 22, 34], 0.05, 0.6, 1, 0.74); glint(o, t, S.wat, [204, 104, 318, 178], 16, [255, 178, 116], 15, 4, 0.6);
      milky(o, t, S.sky, [70, 6, 262, 58], 15, 260, 51, 0.8);
      [8, 108, 4, 104, 9, 109, 7, 107, 5, 105, 6, 106, 3, 103, 2, 102, 1, 101, 0].forEach((z) => { const k = z % 100, [X0, Y1] = CG.qx_shan.LP[k], Y0 = Y1 + (z > 99 ? (k % 2 ? 2 : -2) : 0), d = (Y0 - 108) / 52, x = Math.round(186 + mod(X0 - 186 + (z > 99 ? 66 + hs(k, 8) * 14 : 0) - t * (1.4 + d * 2.6), 146)), y = Y0 + Math.round(Math.sin(t * 1.2 + k * 1.9) * (d > 0.4 ? 0.8 : 0.45)), v = 0.55 + 0.45 * wob(t * 0.9, k);
        glow(o, x, y, 11 + d * 7, [86, 44, 22], v * 0.62, S.wz); glow(o, x, y + 8, 6, [50, 24, 10], v * 0.6, S.wz); for (const [a, b, r, g, h] of S.cut[k]) { const X = x + a + (b > 5 + d * 3 ? Math.round(Math.sin(t * 2.6 + b) * 0.9) : 0), Y = y + b, i = Y * W + X; if (X >= 0 && X < W && Y < H && S.wz[i]) dot(o, X, Y, [r, g, h], b > 4 + d * 3 ? 0.8 : 1); } }); lampL(o, t, [[28, 62, 14, LAN, 0.5], [200, 88, 18, LAN, 0.5]], S.lit);
      glow(o, 211, 138, 34, [92, 50, 20], (0.75 - 0.42 * a * f) * (1 + (1 - a) * 0.12), S.lit); const X = 211 + (a > 0.3 ? Math.round(Math.sin(t * 29) * 1.2 * a) : 0); wick(o, X, 135, t * (1 + a), 3); if (c >= 0 && c < 2.6) star(o, 211, 132, 4 * Math.sin(Math.PI * c / 2.6), 0.8, [255, 240, 200]); leaves(o, t, { n: 3, sec: 8, x: 252, y: 40, w: 60, h: 20, drift: -10, fall: 90, c: [[206, 176, 74], [180, 146, 58]] }, 19); } };

  // 橋洞裡看月亮：水面的月光一閃一閃；說到刻痕，牆上的線一組一組亮過去，說到今晚不刻了又暗回去
  CG.qx_xiaoqi = {
    sex: 1,
    prep(S) { const P = S.base; S.lit = litOf(P, 20); S.wat = flood(P, [[66, 116], [60, 128], [150, 112], [168, 110], [250, 112], [262, 126]], (x, y, r, g, b, l) => y > 102 && y < 134 && x > 48 && x < 274 && (b > r + 44 && r < 46 || l > 120 && b > 90 && x > 144 && x < 172)); S.col = maskOf(P, (x, y, r, g, b, l) => x > 146 && x < 170 && y > 104 && y < 136 && b > r - 20); S.tal = maskOf(P, (x, y, r, g, b, l) => x > 6 && x < 44 && y > 108 && y < 138 && l > 118); S.sky = skyOf(P, [[90, 50, 116, 60], [176, 40, 200, 54]], (x, y) => y < 80 && y > 20); S.st = starIn(S, (x, y) => Math.hypot(x - 162, y - 52) > 14); S.wz = grow(flood(P, [[66, 116], [60, 128], [150, 112], [250, 112], [262, 126], [250, 130], [70, 131]], (x, y, r, g, b, l) => y > 102 && y < 133 && x > 48 && x < 274 && (b > r + 44 && r < 46 || b > r + 24 && r < 26 || l > 120 && b > 90 && x > 144 && x < 172)));
      S.rim = maskOf(P, (x, y, r, g, b, l) => { const q = Math.hypot((x - 160) / 114, (y - 128) / 101); return y < 100 && q > 1.01 && q < 1.42 && l > 18; }); },
    draw(S, t, o) { const P = S.base, on = onC(S, t), m = on('marks'), f = on('fade'), mo = on('moon'); o.set(P); twinkle(o, t, S.st); milky(o, t, S.sky, [92, 34, 262, 70], 11, 220, 23, 0.8);
      for (let i = 0; i < 30; i++) { const a = Math.PI * (0.1 + 0.8 * hs(i, 61)) + Math.sin(t * 0.5 + i) * 0.03, q = 1.04 + hs(i, 62) * 0.34, b = Math.max(0, Math.sin(t * 1.3 + i * 2.3)); if (b < 0.1) continue; const X = Math.round(160 + Math.cos(a) * 114 * q), Y = Math.round(128 - Math.sin(a) * 101 * q + Math.sin(t + i)), L = 2 + Math.floor(hs(i, 63) * 5); for (let d = -L; d <= L; d++) { const j = Y * W + X + d; if (Y > 0 && X + d > 0 && X + d < W && S.rim[j] && ((X + d + Y) & 1 || Math.abs(d) < L - 1)) add(o, j, [38, 52, 84], b * 0.55); } } wave(o, t, S.wat, 103, 134, [10, 14, 30], 0.11, 0.9, 1, 0.8); glint(o, t, S.wat, [54, 104, 270, 132], 12, [150, 174, 224], 5, 6, 0.7); glint(o, t, S.col, [150, 106, 167, 134], 16, [255, 252, 232], 9, 6, 1.2);
      river(o, t, { n: 9, y: [105, 129], x: [40, 280], v: 2.6, k: 6, big: 2, ok: S.wz, wat: S.wz });
      lampL(o, t, [[88, 98, 8, LAN, 0.6], [133, 98, 8, LAN, 0.6], [154, 97, 8, LAN, 0.6], [229, 100, 8, LAN, 0.6]], S.lit); glow(o, 161, 145, 46, [74, 42, 12], 0.4 + 0.35 * wob(t * 0.8, 1), S.lit); if (mo >= 0 && mo < 2.6) star(o, 162, 52, 8 * Math.sin(Math.PI * mo / 2.6), 0.55, [255, 250, 224]); if (mo >= 0) blush(o, P, 118, 90, 9, 3, ease(cl((mo - 0.6) / 2)));
      const d = f >= 0 ? 0.55 * ease(cl(f / 2.4)) : 0; for (let y = 109; y < 138; y++) for (let x = 7; x < 44; x++) { const i = y * W + x; if (!S.tal[i]) continue; const g = Math.floor((y - 110) / 9) * 3 + Math.floor((x - 8) / 11.5), v = m >= 0 ? m - 0.5 - g * 0.3 : -1, a = v > 0 ? Math.max(0.4, 1 - Math.abs(v - 0.4)) * (1 - ease(cl(f / 2.4))) : 0; if (a > 0) mix(o, i, [255, 224, 150], cl(a)); if (d) mul(o, i, 1 - d, 1 - d, 1 - d * 0.9); } } };

  // ===================== 蘇嵐的山門、海老大的木牌（專屬事件）：12-29 換過背景，春夏秋冬各一張圖 =====================

  // 兩張都是 sea: 1，春夏秋冬各一張圖。S.sea：0 春、1 夏、2 秋、3 冬；冬天多做 cold.prep，落葉換成枝上掉下來的雪、嘴邊的白氣和雪面的反光

  // 山門石階：兩棵楓樹一直落葉，髮帶和草被風吹著，遠山的霧慢慢飄；早課的吆喝聲一響，幾隻鳥從右邊的樹上飛起來
  CG.qing = {
    sex: 1, sea: 1,
    prep(S) { const P = S.base, f = !S.f, M = [[62, 40], [84, 28], [108, 30], [107, 58], [112, 72], [115, 100], [118, 112], [118, 122], [66, 122], [68, 76], [67, 64], [62, 62]], man = (x, y) => inP(M, x, y);   // 人的輪廓
      S.mist = maskOf(P, (x, y, r, g, b, l) => y > 52 && y < 94 && !man(x, y) && !rect(x, y, [[166, 18, 262, 96]]) && l > 96 && b > r + 2 && !(r > g + 10));
      S.grass = maskOf(P, (x, y, r, g, b, l) => y > 90 && y < 152 && !(man(x, y) && x > 100) && !rect(x, y, [[172, 128, 222, 156]]) && (S.sea < 2 ? g > r && g > b + 34 && l > 74 : S.sea === 2 && r > b + 40 && g > b + 24 && r < g + 52 && l > 84));
      S.gold = maskOf(P, (x, y, r, g, b, l) => rect(x, y, [[202, 49, 227, 62]]) && r > 190 && r > b + 40);
      // 髮帶：白色的那幾條，從髮髻往左飄（f 是女的蘇嵐，跟主角相反）
      S.rib = maskOf(P, (x, y, r, g, b, l) => inP(f ? [[59, 48], [72, 46], [80, 48], [80, 54], [70, 55], [59, 57]] : [[61, 50], [70, 44], [82, 42], [85, 46], [80, 56], [72, 64], [66, 64], [72, 55], [61, 56]], x + 0.5, y + 0.5) && l > 116 && r > b - 12); S.bg = holeFill(P, grow(S.rib)); },
    draw(S, t, o) { const P = S.base; o.set(P); const b = onC(S, t)('bird');
      fog(o, t, 52, 94, 0.7, 2.6, 1, S.mist, [226, 240, 240]); wave(o, t, S.grass, 90, 152, S.sea < 2 ? [18, 24, 6] : [26, 20, 4], 0.09, 0.16, 1.1, 0.64);
      lay(o, P, S.bg, S.rib, [56, 38, 92, 68], (x, y) => [x, y - Math.sin(t * 3.1 + x * 0.24) * 1.7 * cl((86 - x) / 16)]);
      const s = mod(t, 9) * 26 - 12; for (let y = 48; y < 63; y++) for (let x = 200; x < 230; x++) { const i = y * W + x, d = Math.abs(x - 200 + (y - 48) * 0.7 - s); if (S.gold[i] && d < 5) add(o, i, [44, 44, 80], 1 - d / 5); }
      // 落葉：秋天多；春夏只有幾片綠的；冬天換成雪
      if (S.cold) winter(o, t, S); else { const c = [[[158, 204, 104], [122, 176, 78], [186, 218, 132]], [[104, 158, 70], [78, 132, 58], [132, 178, 92]], [[232, 118, 62], [206, 92, 44], [240, 150, 84]]][S.sea], n = S.sea === 2 ? [6, 7, 3] : [2, 2, 1];
        leaves(o, t, { x: 26, y: 92, w: 46, h: 26, fall: 72, n: n[0], sec: 7, drift: 20, c }); leaves(o, t, { x: 256, y: 94, w: 48, h: 40, fall: 66, n: n[1], sec: 7, drift: -24, c }, 30); leaves(o, t, { x: 150, y: -12, w: 120, h: 10, fall: 176, n: n[2], sec: 13, drift: -70, c }, 60); }
      if (b >= 0 && b < 8) for (let k = 0; k < 7; k++) { const u = b - 0.25 - k * 0.2; if (u < 0) continue; const x = 288 + hs(k, 7) * 14 - u * (30 + hs(k, 8) * 10), y = 52 + hs(k, 6) * 6 - Math.sin(Math.min(1, u / 1.7) * 1.57) * (36 + hs(k, 9) * 9) - u * 0.8, fl = Math.floor(t * 8 + k) % 2, C = [46, 56, 70]; if (x < -3) continue; (fl ? [[-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1]] : [[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]]).forEach(([a, e]) => dot(o, x + a, y + e, C)); } } };

  CG.qing.cold = { prep(S) { CG.qing.prep(S); S.cold = { sec: 11, sift: [[31, 66, 60], [272, 64, 62], [308, 78, 44], [176, 44, 44], [58, 72, 56]], br: [104, 53, 1, 2.5] }; S.ice = iceOf(S, 28, 92, [[[58, 180], [58, 28], [118, 28], [118, 180]]]); } };

  // 碼頭：水鳥拍著翅膀往上飛，對岸的樹叢裡也飛起一群小的；柳條晃、河面有光，眼淚掉在旁邊
  CG.hailao = {
    sea: 1,
    // 每隻鳥：左、上、右、下、身體在第幾列、往右往上飛多快、慢幾秒、翅膀朝上 1 朝下 -1、身體多厚
    BIRD: [[206, 9, 245, 52, 37, 26, 20, 0.15, 1, 5], [160, 19, 204, 49, 37, 24, 22, 0.4, 1, 4], [244, 37, 272, 59, 42, 23, 15, 0, -1, 3], [249, 20, 266, 32, 27, 13, 9, 0.7, 1, 1], [269, 10, 285, 26, 21, 15, 10, 0.3, 1, 1]],
    prep(S) { const P = S.base, sky = S.sea === 3 ? (i) => P[i * 4 + 2] > P[i * 4] + 15 && lum(P, i) > 178 && lum(P, i) < 224 : (i) => P[i * 4 + 2] > P[i * 4] + 46 && P[i * 4 + 2] > 196, all = new Uint8Array(N);
      S.bird = this.BIRD.map(([x0, y0, x1, y1]) => { const w = x1 - x0, h = y1 - y0, m = new Uint8Array(w * h).fill(1), q = [], px = new Uint8Array(w * h * 3); const go = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h || !m[y * w + x] || !sky((y0 + y) * W + x0 + x)) return; m[y * w + x] = 0; q.push([x, y]); };
        for (let x = 0; x < w; x++) { go(x, 0); go(x, h - 1); } for (let y = 0; y < h; y++) { go(0, y); go(w - 1, y); } while (q.length) { const [x, y] = q.pop(); go(x + 1, y); go(x - 1, y); go(x, y + 1); go(x, y - 1); }
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y0 + y) * W + x0 + x; for (let k = 0; k < 3; k++) px[(y * w + x) * 3 + k] = P[i * 4 + k]; if (m[y * w + x]) all[i] = 1; } return { m, px, w, h }; });
      S.will = maskOf(P, (x, y, r, g, b, l) => x > 281 && y < 53 && (S.sea < 2 ? g > b + 10 : S.sea === 2 ? r > b + 8 : l < 150 || r > b - 8 && l < 200));
      // 鳥和柳條後面的天空：照同一列最近的天空補，隔四格四格找，網點才接得起來
      const a = grow(all), w = grow(S.will), C = S.cl = P.slice(); for (let i = 0; i < N; i++) if (a[i] || w[i]) { const x = i % W, u = w[i] ? [1, -1, 2, -2, 3, -3].map((d) => i + d).find((k) => !w[k] && !a[k] && Math.floor(k / W) === Math.floor(i / W) && lum(P, k) > 205) : undefined; if (u !== undefined) { cp(C, i, P, u); continue; } for (let d = 4; d < 160; d += 4) { const j = [x - d >= 126 ? i - d : -1, x + d < W ? i + d : -1].find((k) => k >= 0 && !a[k] && !w[k] && sky(k)); if (j !== undefined) { cp(C, i, P, j); break; } } }
      S.wat = maskOf(P, (x, y, r, g, b) => x > 122 && y > 90 && y < 139 && b > r + (S.sea === 3 ? 16 : 26) && b > 90 && !(S.sea === 3 && r > 176)); S.lamp = maskOf(P, (x, y, r, g, b, l) => rect(x, y, [[190, 106, 212, 122]]) && r > 150 && r > b + 40); },
    draw(S, t, o) { const P = S.base, C = S.cl, c = onC(S, t)('birds'), go = c >= 0; o.set(C);
      for (let y = 0; y < 56; y++) for (let x = 278; x < W; x++) { const d = Math.round(Math.sin(t * 1.3 + y * 0.06 + Math.floor(x / 5) * 0.5) * 2.4 * Math.pow(y / 50, 1.2)), X = x - d; if (X < W && S.will[y * W + X]) cp(o, y * W + x, P, y * W + X); }
      wave(o, t, S.wat, 90, 139, [24, 26, 18], 0.08, 0.5, 1.4, 0.62); glint(o, t, S.wat, [138, 92, 320, 138], 34, [236, 250, 255], 21, 4, 0.7); glow(o, 196, 113, 9, [40, 16, 6], 0.3 + 0.25 * wob(t * 0.8, 1), S.lamp); glow(o, 206, 113, 9, [40, 26, 6], 0.3 + 0.25 * wob(t * 0.8, 3), S.lamp);
      tears(o, t, [[111, 60, 26, 2.1, 0], [105, 62, 26, 2.6, 1.1]]);
      if (go) for (let k = 0; k < 12; k++) { const u = c - 0.35 - hs(k, 71) * 1.5; if (u < 0) continue; const x = 146 + hs(k, 72) * 130 + u * (8 + hs(k, 73) * 12), y = 84 - u * u / (u + 0.8) * (13 + hs(k, 74) * 9), f = Math.floor(t * 7 + k * 1.3) % 2, q = [250, 252, 255]; if (y < -3 || x > W + 3) continue; dot(o, x, y, q); dot(o, x - 1, y - f, q); dot(o, x + 1, y - f, q); if (k % 2) { dot(o, x - 2, y + (f ? -1 : 1), [206, 218, 230]); dot(o, x + 2, y + (f ? -1 : 1), [206, 218, 230]); } }
      this.BIRD.forEach((b, n) => { const s = S.bird[n], [x0, y0, , , by, vx, vy, dl, up, half] = b, u = go ? Math.max(0, c - dl) : 0, k = u * u / (u + 1.1), dx = Math.round(k * vx), dy = Math.round(-k * vy + Math.sin(t * 2 + n) * 0.8), ph = Math.sin(t * (n > 2 ? 6 : n ? 9 : 7) + n * 1.9), z = go && u > 0 ? (ph > 0.3 ? 1 : ph > -0.3 ? 0.5 : -0.45) : (ph > -0.2 ? 1 : 0.6), bd = by - y0; if (x0 + dx > W || y0 + s.h + dy + 8 < 0) return;
        const at = (x, q) => { const Y = Math.round(bd + q * -up); return Y >= 0 && Y < s.h && s.m[Y * s.w + x] ? Y * s.w + x : -1; };
        for (let y = -20; y < s.h + 24; y++) for (let x = 0; x < s.w; x++) { const q = (y - bd) * -up; let j; if (q > half) j = at(x, half + (q - half) / (z > 0 ? z : 0.16)); else { j = at(x, q); if (z < 0 && q < -half) { const w = at(x, half + (-q - half) / -z); if (w >= 0) j = w; } } if (j >= 0) dot(o, x0 + x + dx, y0 + y + dy, [s.px[j * 3], s.px[j * 3 + 1], s.px[j * 3 + 2]]); } });
      if (S.cold) winter(o, t, S); } };
  CG.hailao.cold = { prep(S) { CG.hailao.prep(S); S.cold = { sec: 11, sift: [[20, 56, 24], [168, 104, 14], [236, 100, 12], [292, 106, 12]], br: [113, 73, 1, 2.2] }; S.ice = iceOf(S, 26, 96, [[[40, 170], [40, 30], [140, 30], [140, 170]]]); } };

  // ===================== [v237cgfx] 初次相遇、主線、支線、拾光、結局 42 段的 CG 特效 =====================
  // 用途：作者 2026-12-29「裝那 42 段」。跟上面同一組零件，圖在 img/cg/，換圖的句子在 ui-08.js 的 Cg233.T
  //  ・meet_ 初次相遇、ml_ 主線、sd_ 支線、shiguang 拾光的專屬事件、end_ 主要的結局、rank1～rank5 客棧評價、sp_ 特殊的結局、out_shiguang1 和 2 拾光的兩條出遊（v238）
  const { steam } = parts;
  // 掛著的燈籠：L 是 [中間 x, 上, 下, 半寬, 流蘇到哪]；照鐘擺晃，amp 是最下面晃幾格
  const lanterns = (S, L) => { S.lan = L; S.lm = new Uint8Array(N); for (const [x, a, b, r, e] of L) for (let y = Math.max(0, a); y <= Math.min(H - 1, e); y++) for (let X = Math.max(0, x - r); X <= Math.min(W - 1, x + r); X++) if (y <= b ? Math.hypot((X - x) / (r + 0.4), (y - (a + b) / 2) / ((b - a) / 2 + 0.4)) <= 1 : Math.abs(X - x) < 2) S.lm[y * W + X] = 1; S.lb = holeFill(S.base, grow(S.lm)); };
  const swing = (S, o, t, amp = 1.6, g = 1, sp = 1.1, c) => S.lan.forEach(([x, a, b, r, e], k) => { const s = Math.sin(t * sp + k * 1.3 + x * 0.05) * amp, y0 = Math.max(0, a); const R = r + 3; for (let y = y0; y <= Math.min(H - 1, e); y++) { const d = Math.round(s * (y - a + 5) / (e - a + 5)); for (let X = Math.max(0, x - R); X <= Math.min(W - 1, x + R); X++) { const i = y * W + X, j = X - d; if (S.lm[i]) cp(o, i, S.lb, i); if (j >= 0 && j < W && S.lm[y * W + j]) cp(o, i, S.base, y * W + j); } } lampG(o, t, x, (a + b) / 2, r * 2.7, k * 2.3, 0.62 * g, c); });
  // 圖上畫死的雪點、星點先擦掉（一點一點的，跟四周差很多的那種），再畫會動的
  const wipe = (S, ok, P = S.base) => { const b = P.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!ok(x, y)) continue; const l = lum(P, i), n = [-3, 3, -3 * W, 3 * W].filter((d) => i + d >= 0 && i + d < N && Math.abs((i + d) % W - x) < 4); if (n.filter((d) => l > lum(P, i + d) + 20).length >= n.length - 0 && n.length > 2) cp(b, i, P, i + (x > 3 ? -3 : 3)); } return b; };
  // 雪：遠的小、慢、暗；近的大、快、亮。ok 是哪裡看得到雪
  const snow = (o, t, n, k, ok, a = 1, wind = -5, up = 1) => { for (let i = 0; i < n; i++) { const z = hs(i, k), d = z < 0.5 ? 0 : z < 0.84 ? 1 : 2, v = [9, 14, 21][d] * (0.85 + hs(i, k + 1) * 0.3), y = mod(hs(i, k + 2) * 190 + t * v * up, 190) - 5, x = mod(hs(i, k + 3) * 340 + t * wind * (0.6 + d * 0.35) + Math.sin(t * (0.7 + hs(i, k + 4)) + i) * (2 + d * 1.5), 340) - 10, X = Math.round(x), Y = Math.round(y), q = (e, f, b) => { const I = (Y + f) * W + X + e; if (X + e >= 0 && X + e < W && Y + f >= 0 && Y + f < H && (!ok || ok[I])) mix(o, I, [238, 244, 252], b * a); }; q(0, 0, [0.55, 0.8, 0.95][d]); if (d) q(1, 0, d > 1 ? 0.9 : 0.3); if (d > 1) { q(0, 1, 0.8); q(1, 1, 0.45); } } };
  // 往下滴的水：L 是 [x, 從, 到, 幾秒一滴, 錯開, 落在水裡盪多大的圈]
  const drips = (o, t, L, ok, c = [206, 230, 244]) => L.forEach(([x, y0, y1, per, ph, R = 0, q = 0.35]) => { const u = mod(t + ph, per), T = Math.sqrt((y1 - y0) / 260); if (u < 0.5) dot(o, x, y0 + (u > 0.25 ? 1 : 0), c, u * 1.6); else if (u < 0.5 + T) { const y = y0 + (u - 0.5) * (u - 0.5) * 260; dot(o, x, y, c); dot(o, x, y - 2, c, 0.6); dot(o, x, y - 4, c, 0.3); } else { const v = u - 0.5 - T; if (v < 0.3) for (const e of [-1, 1]) dot(o, x + e * (1 + v * 9), y1 - Math.sin(v / 0.3 * Math.PI) * 3, c, 0.8); if (R && v < 1.3) for (const e of [0, 0.35]) if (v > e) ring(o, ok, x, y1, (v - e) * R, q, [56, 66, 74], (1.3 - v) * 0.8); } });
  // 雪從枝頭、屋簷上掉一小撮下來：[x, 從, 到, 幾秒一次, 錯開]
  const clump = (o, t, L, ok) => L.forEach(([x, y0, y1, per, ph]) => { const u = mod(t + ph, per), z = Math.floor((t + ph) / per); if (u > 2.6) return; for (let i = 0; i < 26; i++) { const v = u - hs(i, 31) * 0.4; if (v < 0) continue; const y = y0 + v * (16 + hs(i, 32) * 10) + v * v * (26 + hs(i, 33) * 16), X = Math.round(x + (hs(i + z * 17, 34) - 0.5) * (4 + v * 4)), Y = Math.round(y); if (Y < y1 && X >= 0 && X < W && Y >= 0 && (!ok || ok[Y * W + X])) dot(o, X, Y, [240, 246, 252], 0.9 * (1 - (y - y0) / (y1 - y0) * 0.6)); } });
  // 嘴邊的白氣：dx 是往左還是往右
  const breath = (o, t, x, y, dx, per, ph, s = 1) => { const u = mod(t + ph, per) / 1.7; if (u < 1) for (let i = 0; i < (s > 1 ? 22 : 9); i++) { const v = cl(u * 1.3 - hs(i, 4) * 0.3), X = x + dx * v * (7 + hs(i, 5) * 9), Y = y - v * (1 + hs(i, 6) * 5) + (hs(i, 7) - 0.5) * 3 * v, a = (1 - v) * 0.6 * s * Math.min(1, u * 6); dot(o, X, Y, [236, 242, 246], a); if (s > 1) dot(o, X + 1, Y, [236, 242, 246], a * 0.6); } };   // s：濃淡，比 1 大的是呼得很用力的那一口
  // 整張調暗、調亮：f(x, y) 給倍數，一階一階地變
  const shade = (o, f) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = f(x, y); if (v !== 1) { const q = Math.floor(v * 16 + bay(x, y)) / 16; mul(o, y * W + x, q, q, q); } } };
  // 遮罩裡的顏色換成另一種（天亮、窗子變白）：a 從 0 到 1
  const turn = (o, m, a, c, b = 0.8) => { if (a <= 0.01) return; for (let i = 0; i < N; i++) if (m[i]) { const v = dith(a, i % W, (i / W) | 0, 5); if (v > 0) mix(o, i, typeof c === 'function' ? c(i % W, (i / W) | 0) : c, v * b); } };
  const flash = (o, m, c, a) => { if (a > 0.01) for (let i = 0; i < N; i++) if (m[i]) add(o, i, c, dith(a, i % W, (i / W) | 0, 5)); };
  // 圖上的火苗：框裡面亮的那幾格切下來晃
  const wickOf = (S, n, [x0, y0, x1, y1], th = 150) => { (S.wk ||= {})[n] = maskOf(S.base, (x, y, r, g, b, l) => x >= x0 && y >= y0 && x < x1 && y < y1 && l > th && r > b + 20); (S.wb ||= {})[n] = [x0 - 2, y0 - 5, x1 + 2, y1]; S.fill = holeFill(S.fill || S.base, grow(S.wk[n])); };
  const burn = (S, o, t, n, s = 1, k = 0) => fire(o, S.base, S.fill, S.wk[n], S.wb[n], S.wb[n][3] - 1, t, s, k);
  const win = (S, L, f = (r, g, b, l) => b > r + 16) => maskOf(S.base, (x, y, r, g, b, l) => rect(x, y, L) && f(r, g, b, l));
  const hump = (u, w) => u < 0 || u > w ? 0 : Math.sin(u / w * Math.PI);

  // ---------- 初次相遇 ----------
  // 開場：櫃檯上的燭火；報出「三十文錢」的時候掌心的銅錢閃一下；碎瓷片偶爾反光
  CG.meet_qing = { sex: 1,
    prep(S) { wickOf(S, 'a', [118, 64, 127, 77], 170); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('coin'); burn(S, o, t, 'a', 1, 1); lampG(o, t, 122, 72, 74, 1, 0.5); motes(o, t, 60, 20, 210, 120, 12, [255, 226, 170], 3);
      [[141, 84], [152, 92], [166, 88], [172, 97], [158, 80]].forEach(([x, y], k) => star(o, x, y, 2, hump(mod(t + k * 1.7, 8.5), 0.7) * 0.8, [236, 246, 255]));
      const y = S.pf ? 94 : 94; [[209, 0], [213, 1], [206, 2], [211, 3]].forEach(([x, k]) => { const u = c >= 0 ? c - k * 0.17 : -1; star(o, x, y - (k & 1), 4, hump(u, 0.7), [255, 236, 150]); star(o, x, y - (k & 1), 2, c > 1.4 ? hump(mod(c + k * 1.3, 5.2), 0.5) * 0.7 : 0, [255, 226, 140]); }); if (c >= 0) glow(o, 210, 93, 16, [60, 44, 12], hump(c, 1.3) * 0.9); } };

  // 青苗：屋簷和樹枝滴水，水窪一圈一圈；報名字的時候頭上兩片葉子抖一下
  CG.meet_miao = {
    prep(S) { S.wat = maskOf(S.base, (x, y, r, g, b, l) => y > 128 && b > r - 4 && l > 96); S.leaf = maskOf(S.base, (x, y, r, g, b) => x > 104 && x < 141 && y > 24 && y < 46 && g > r + 8 && g > b + 14); S.lf = holeFill(S.base, grow(S.leaf)); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('name'), a = 0.7 + (c >= 0 && c < 1.4 ? 3.4 * (1 - c / 1.4) : 0), w = c >= 0 && c < 1.4 ? 19 : 1.5;
      lay(o, S.base, S.lf, S.leaf, [100, 20, 146, 47], (x, y) => { const q = cl((44 - y) / 14), d = Math.sin(t * w + (x < 124 ? 0 : 2.2)) * a * q; return [x - d * 0.6, y - d * cl(Math.abs(x - 124) / 11)]; });
      if (c >= 0) drips(o, Math.min(c, 1.2) + 0.5, [[110, 40, 60, 9, 0], [134, 38, 62, 9, -0.12]]);
      drips(o, t, [[66, 9, 137, 2.9, 0, 11], [84, 29, 139, 3.7, 1.1, 9], [281, 51, 163, 3.3, 2, 13], [208, 29, 158, 4.1, 0.6, 10], [246, 29, 165, 2.6, 1.7, 14], [304, 28, 170, 3.9, 0.2, 10], [170, 27, 126, 4.7, 2.3], [268, 29, 133, 5.3, 3.4, 6]], S.wat); glint(o, t, S.wat, [0, 130, 320, 174], 16, [240, 250, 255], 7, 4, 0.5); } };

  // 雨夜對峙：雨、燭火矮下去、那一道閃電
  CG.meet_yujian = {
    prep(S) { const P = S.base; S.outw = flood(P, [[90, 30], [230, 40], [110, 20], [164, 20], [165, 120], [80, 110], [246, 80]], (x, y, r, g, b, l) => x > 64 && x < 257 && y > 8 && y < 168 && b >= r - 4 && l < 120 && !(r > g + 12));
      S.bolt = maskOf(P, (x, y, r, g, b, l) => x > 146 && x < 190 && y > 8 && y < 104 && b > 150 && l > 140 && b >= r && !(y > 38 && (x < 158 || x > 178))); const B = S.bg = holeFill(P, grow(S.bolt));
      // 閃電旁邊那一圈亮的雲也壓回跟兩邊差不多暗，沒有打雷的時候才不會留一條白影
      for (let y = 10; y < 112; y++) { let a = 0, n = 0; for (let x = 206; x < 250; x++) if (S.outw[y * W + x]) { a += lum(P, y * W + x); n++; } a = n ? a / n : 24; for (let x = 138; x < 196; x++) { const i = y * W + x, l = lum(B, i); if ((S.outw[i] || S.bolt[i]) && l > a + 9 && B[i * 4 + 2] > B[i * 4] + 6) mul(B, i, (a + 5 + hs(x, y) * 5) / l, (a + 5 + hs(x, y) * 5) / l, (a + 7 + hs(x, y) * 5) / l); } }
      // 圖上的火苗是被劍氣吹成青白色的，跟燭身分開找；第三支前面是白袍，看不出火苗，不動
      S.wk = {}; S.wb = {}; S.fill = B; [17, 74, 189, 246, 303].forEach((x, k) => { S.wk[k] = maskOf(P, (X, y, r, g, b, l) => X > x - 10 && X < x + 11 && y > 158 && y < 172 && b >= r - 6 && l > (k === 0 || k === 4 ? 92 : 104)); S.wb[k] = [x - 12, 154, x + 13, 173]; S.fill = holeFill(S.fill, grow(S.wk[k])); }); },
    draw(S, t, o) { o.set(S.bg); const s = since(S, t), c = onC(S, t)('bolt'), low = 1 - 0.45 * ease((s - 0.3) / 0.9), far = mod(t, 11) > 10.2 && c < 0 ? hump(mod(t, 11) - 10.2, 0.6) * 0.16 : 0, fl = c < 0 ? 0 : c < 0.1 ? 1 : c < 0.2 ? 0.25 : c < 0.42 ? 0.95 : c < 1.1 ? 0.95 * (1 - (c - 0.42) / 0.68) : 0;
      shade(o, (x, y) => 1 - (1 - low) * 0.42 * cl(0.5 + Math.abs(x - 160) / 260));
      for (let k = 0; k < 90; k++) { const v = 190 + hs(k, 2) * 90, L = 5 + Math.round(hs(k, 3) * 5), y = mod(hs(k, 4) * 180 + t * v, 180) - 6, x = 62 + mod(hs(k, 5) * 200 - t * 22, 200); for (let j = 0; j < L; j++) { const X = Math.round(x - j * 0.14), Y = Math.round(y + j), i = Y * W + X; if (Y >= 0 && Y < H && S.outw[i]) mix(o, i, [150, 176, 210], 0.34 + 0.4 * fl); } }
      for (let k = 0; k < 6; k++) { if (k < 5) burn(S, o, t, k, low + 0.06, k * 1.9); lampG(o, t, 17 + k * 57.2, 173, 26, k * 1.7, 0.4 * low + 0.06); }
      if (fl > 0) { for (let i = 0; i < N; i++) if (S.bolt[i]) cp(o, i, S.base, i); const m = fl * 0.85; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = Math.hypot(x - 165, (y - 60) * 1.1) / 170, q = dith(cl(m * (1.15 - d)), x, y, 5); if (q > 0) add(o, i, [74, 84, 104], q); } } else if (far) flash(o, S.outw, [60, 70, 96], far * 3); } };

  // 鶴使（作者 2026-12-30 重畫，拉近、垂著眼、手上一根白羽）：四周的羽毛浮在半空中不落地，鬢邊的長髮自己飄，月光跟著雲一明一暗；指屋樑那一句，上面慢慢飄下幾根羽毛
  CG.meet_heshi = {
    FE: [[62, 84, 76, 99], [56, 123, 77, 143], [203, 117, 223, 137]], HAIR: [94, 40, 119, 68],
    prep(S) {
      S.fe = this.FE.map(([x0, y0, x1, y1]) => maskOf(S.base, (x, y, r, g, b, l) => x >= x0 && x < x1 && y >= y0 && y < y1 && l > 84 && Math.max(r, g, b) - Math.min(r, g, b) < 44));
      const m = new Uint8Array(N); for (const q of S.fe) for (let i = 0; i < N; i++) if (q[i]) m[i] = 1;
      const [a, b, c, d] = this.HAIR; S.hair = maskOf(S.base, (x, y, r, g, u, l) => x >= a && x < c && y >= b && y < d && l > 92 && Math.abs(r - u) < 50);
      const h = m.slice(); for (let i = 0; i < N; i++) if (S.hair[i]) h[i] = 1; S.clean = holeFill(S.base, grow(h)); S.fh = grow(m);
      S.moon = win(S, [[83, 55, 93, 88], [286, 0, 320, 124]]); S.wall = maskOf(S.base, (x, y, r, g, u, l) => x > 34 && x < 70 && y > 52 && y < 122 && u > r + 4 && l > 34);
    },
    // 一根羽毛：k 是形狀（借圖上那三根），掉下來的時候左右擺
    plume(S, o, k, X, Y, a) { const [x0, y0, x1, y1] = this.FE[k]; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const j = y * W + x; if (!S.fe[k][j]) continue; const p = Math.round(X + x - x0), q = Math.round(Y + y - y0); if (p < 0 || q < 0 || p >= W || q >= H) continue; mix(o, q * W + p, [S.base[j * 4], S.base[j * 4 + 1], S.base[j * 4 + 2]], a); } },
    draw(S, t, o) {
      o.set(S.base); const c = onC(S, t)('dust'), mo = 0.5 + 0.5 * Math.sin(t * 0.42);
      for (let i = 0; i < N; i++) if (S.fh[i]) cp(o, i, S.clean, i);
      const [a, b, u, d] = this.HAIR; lay(o, S.base, S.clean, S.hair, [a - 3, b, u, d + 2], (x, y) => { const q = cl((117 - x) / 20); return [x, y - Math.sin(t * 1.5 + x * 0.16) * 2.4 * q]; });
      flash(o, S.moon, [10, 20, 40], 0.15 + 0.5 * mo); flash(o, S.wall, [12, 16, 28], 0.1 + 0.5 * mo);
      this.FE.forEach(([x, y], k) => this.plume(S, o, k, x + Math.sin(t * 0.5 + k * 2.2) * 3.2, y + Math.sin(t * 0.8 + k * 1.7) * 3.4, 1));
      if (c >= 0) for (let k = 0; k < 7; k++) { const v = c - k * 0.55; if (v < 0) continue; const y = -16 + v * (15 + hs(k, 2) * 8); if (y > 176) continue; const x = [24, 236, 66, 268, 192, 40, 226][k] + Math.sin(v * 1.5 + k * 1.9) * 9; this.plume(S, o, k % 3, x, y, 0.92 * cl((170 - y) / 30)); }
    } };

  // 白衣客：一盞很小的燈；說到碎片的時候燈邊飄過幾粒細光
  CG.meet_mohui = { sex: 1,
    prep(S) { wickOf(S, 'a', [153, 90, 164, 104], 168); S.night = win(S, [[245, 0, 320, 55]]); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('shard'), j = mod(t, 6.3) < 0.35 ? 1.35 : 0.92; burn(S, o, t, 'a', j, 2); lampG(o, t, 158, 98, 62, 2, 0.5 * j); flash(o, S.night, [6, 10, 20], 0.4 + 0.3 * Math.sin(t * 0.4));
      if (c >= 0) for (let k = 0; k < 15; k++) { const u = c - k * 0.32; if (u < 0) continue; const v = mod(u / (6 + hs(k, 1) * 3), 1), x = 108 + v * 108 + Math.sin(u * 0.9 + k * 2) * 5, y = 96 - Math.sin(v * Math.PI) * (12 + hs(k, 2) * 26) + (hs(k, 3) - 0.5) * 20, a = Math.sin(v * Math.PI) * (0.6 + 0.4 * Math.sin(t * 5 + k)); star(o, Math.round(x), Math.round(y), k % 3 ? 0 : 1, a, k % 2 ? [255, 238, 178] : [206, 236, 255]); } } };

  // 海若：霧從左到右，手上那盞燈一亮一暗
  CG.meet_haire = {
    prep(S) { S.her = maskOf(S.base, (x, y, r, g, b, l) => inP([[176, 90], [194, 88], [204, 104], [206, 166], [170, 168], [172, 134], [160, 134], [160, 104], [172, 104]], x, y) && !(Math.abs(r - g) < 14 && l > 104 && y > 104)); S.air = S.her.map((v) => 1 - v); S.warm = maskOf(S.base, (x, y, r, g, b, l) => r > b + 14 && l > 70); },
    draw(S, t, o) { o.set(S.base); const b = 0.5 + 0.5 * Math.sin(t * 0.95); fog(o, t, 6, 130, 0.62, 6, 1, S.air, [206, 216, 220]); fog(o, t, 92, 180, 0.8, 10, 4, S.air, [214, 222, 224]);
      glow(o, 168, 120, 30 + b * 16, [92, 56, 16], 0.5 + 0.55 * b); glow(o, 168, 158, 40, [50, 30, 8], 0.2 + 0.4 * b, S.warm); [[56, 25], [213, 52], [248, 60], [275, 66]].forEach(([x, y], k) => lampG(o, t * 0.5, x, y, 14, k * 2, 0.4)); } };

  // 拾光走到客棧：早上的太陽、燈籠和它的影子一起晃；「沙漏還是翻了過去」風停一下
  CG.meet_shiguang = { sex: 1,
    prep(S) { lanterns(S, [[218, 14, 40, 13, 50], [190, 59, 71, 6, 76]]); S.tree = maskOf(S.base, (x, y, r, g, b) => x < 84 && y < 84 && g > r - 6 && g > b + 8); S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 60 && x < 210 && l > 170); S.lit = maskOf(S.base, (x, y, r, g, b, l) => y > 118 && l > 150); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('flip'), a = c < 0 ? 1 : c < 1 ? 1 - ease(c) : c < 6 ? 0 : ease((c - 6) / 2), T = c < 0 ? t : t - c + (c < 1 ? c - c * c / 2 : 0.5 + Math.max(0, c - 6));
      swing(S, o, t, 2.2 * a, 0.35, 1.3); wave(o, T, S.tree, 0, 84, [12, 16, 4], 0.13, 0.2, 1.8, 0.62); wave(o, T, S.lit, 118, 180, [9, 7, 2], 0.05, 0.12, 0.8, 0.66); motes(o, T, 60, 30, 300, 160, 14, [255, 244, 208], 5); leaves(o, T, { x: 10, y: 30, w: 80, h: 30, fall: 126, n: 3, sec: 8, drift: 60, c: [[186, 158, 88], [158, 170, 92], [206, 178, 104]] }); } };

  // ---------- 主線、支線 ----------
  // 七月初六：湯還在地上流，碎瓷片反光；大家看過來的時候只剩門口是亮的
  CG.ml_brawl = { sex: 1,
    prep(S) { lanterns(S, [[85, 22, 45, 9, 53], [250, 0, 22, 13, 33]]); S.soup = maskOf(S.base, (x, y, r, g, b, l) => y > 148 && y < 178 && r > 150 && g > 100 && r > b + 50 && x > 60 && x < 215); S.shard = maskOf(S.base, (x, y, r, g, b, l) => y > 146 && l > 176); S.floor = maskOf(S.base, (x, y, r, g, b) => y > 134 && r > g + 60 && r < 190); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('look'), s = since(S, t), a = c >= 0 ? ease(c / 1.4) : 0;
      [[82, 171, 70, 168, 1], [128, 164, 112, 158, 2], [196, 158, 218, 160, 3]].forEach(([x, y, , , k]) => { const L = 5 + 14 * ease(s / 16); for (let j = 0; j < L; j++) { const X = x + j * (k === 3 ? 1 : 0.9), Y = y + Math.round(Math.sin(j * 0.45 + k) * 1.3 + j * 0.16); for (let e = 0; e < 2; e++) { const i = (Y + e) * W + Math.round(X); if (S.floor[i]) mix(o, i, mod(j * 0.22 - t * 0.9 + k, 1) < 0.2 ? [250, 216, 160] : [214, 146, 84], 0.62); } } });
      wave(o, t, S.soup, 148, 178, [34, 26, 12], 0.25, 0.4, 2, 0.6); steam(o, t, 80, 166, 24, 14, 4, 5, 0.34); steam(o, t, 130, 158, 24, 14, 4, 15, 0.34); [[66, 157], [120, 154], [146, 153], [190, 158], [238, 162], [176, 167], [112, 172]].forEach(([x, y], k) => star(o, x, y, 2, hump(mod(t + k * 1.9, 7.3), 0.6), [255, 255, 250]));
      swing(S, o, t, 1.2, 0.8); if (a) { shade(o, (x, y) => 1 - a * 0.5 * cl((Math.abs(x - 160) - 34) / 70)); glow(o, 160, 96, 64, [44, 40, 26], a * 0.55); } } };

  // 匾額顯靈：四個字一明一暗；門板上的人影慢慢浮出來，最後從腳邊開始淡掉
  CG.ml_ward = { sex: 1,
    prep(S) { const P = S.base; S.word = maskOf(P, (x, y, r, g, b, l) => inP([[122, 46], [181, 60], [179, 74], [120, 62]], x, y) && l > 120 && r > b + 40); S.warm = maskOf(P, (x, y, r, g, b) => x > 88 && x < 200 && y > 30 && r > b + 26);
      const M = [[166, 95], [175, 95], [180, 106], [184, 116], [189, 146], [186, 181], [155, 181], [151, 148], [157, 112], [161, 104]], man = maskOf(P, (x, y) => inP(M, x + 0.5, y + 0.5)); S.man = grow(man);
      // 沒有人影的門板：每一列從旁邊露出來的門板量深淺，再照木板的寬度畫縫，最後把門釘補回去
      const B = S.bg = P.slice(), G = []; for (let y = 88; y < H; y++) { const q = [0, 0, 0, 0]; for (let Y = Math.max(76, y - 4); Y <= Math.min(H - 1, y + 4); Y++) for (let x = 150; x < 193; x++) { const i = Y * W + x; if (S.man[i] || lum(P, i) > 70 || lum(P, i) < 14) continue; q[3]++; for (let k = 0; k < 3; k++) q[k] += P[i * 4 + k]; } G[y] = q[3] ? q.slice(0, 3).map((v) => v / q[3]) : G[y - 1]; }
      for (let y = 88; y < H; y++) for (let x = 146; x < 196; x++) { const i = y * W + x; if (!S.man[i]) continue; const c = G[y], d = (x - 152) % 10, k = d === 0 ? 0.66 : d === 1 ? 1.16 : 0.96 + (Math.floor(hs(x, 3) * 3 + bay(x, y >> 2) * 0.6) - 1) * 0.07; dot(B, x, y, c.map((v) => v * k)); }
      for (const [x, y] of [[160, 104], [182, 106], [160, 140], [182, 142], [171, 105], [171, 141], [160, 166], [182, 168], [171, 167]]) for (const [e, f, c] of [[0, 0, [214, 156, 88]], [1, 0, [170, 112, 60]], [0, 1, [150, 92, 50]], [1, 1, [96, 48, 30]]]) if (S.man[(y + f) * W + x + e]) dot(B, x + e, y + f, c, cl(1.5 - y / 150) * 0.8); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), m = on('man'), g = on('gone'), b = 0.5 + 0.5 * Math.sin(t * 1.15), br = 0.6 + 0.4 * b;
      for (let y = 90; y < H; y++) for (let x = 146; x < 196; x++) { const i = y * W + x; if (!S.man[i]) continue; let a = m < 0 ? 0 : cl(ease(m / 3.4) * 1.25 - (y - 94) / 400); if (g >= 0) a *= cl(1.15 - (g / 4.6) * 2.1 + (180 - y) / 88 * 1.02); a = cl(a) * (0.86 + 0.14 * b); if (a < bay(x, y)) cp(o, i, S.bg, i); }
      flash(o, S.word, [70, 58, 26], b * 0.9); glow(o, 150, 56, 58 + b * 10, [70, 40, 8], 0.2 + 0.42 * b, S.warm); if (m >= 0 && (g < 0 || g < 4)) glow(o, 170, 124, 34, [30, 18, 4], 0.4 * br * cl(m / 3) * (g < 0 ? 1 : 1 - g / 4)); motes(o, t, 118, 60, 194, 150, 10, [255, 214, 128], 7); } };

  // 蘇嵐練劍：葉子繞著她轉，慢慢落下來；劍身的反光從劍柄滑到劍尖
  CG.sd_brother = { sex: 1,
    prep(S) { const P = S.base, C = S.cl = P.slice(); const fly = maskOf(P, (x, y, r, g, b, l) => y > 92 && y < 172 && x > 60 && x < 246 && ((g > b + 74 && l > 104 && g > r - 12) || (r > 190 && r > b + 90)) && !rect(x, y, [[84, 78, 104, 145], [118, 74, 182, 166], [104, 96, 150, 124]]));
      // 地上那兩道劍氣畫的白弧：比裡外兩邊都亮的才算，拿掉的時候照旁邊的地補
      const at = (x, y) => y >= 0 && y < H && x >= 0 && x < W ? lum(P, Math.round(y) * W + Math.round(x)) : 0, dir = (x, y) => { const a = (x - 150) / 7056, b = (y - 100) / 2916, n = Math.hypot(a, b) || 1; return [a / n, b / n]; };
      S.arc = maskOf(P, (x, y, r, g, b, l) => { if (rect(x, y, [[118, 74, 166, 150], [228, 60, 252, 100], [84, 78, 104, 147]])) return false; if (x < 112) return x > 64 && y > 138 && y < 163 && l > at(x, y - 5) + 9 && l > at(x, y + 5) + 9; if (x < 150 || x > 240 || y < 96 || y > 160 || Math.abs(Math.hypot((x - 150) / 84, (y - 100) / 54) - 1) > 0.24) return false; const [u, v] = dir(x, y); return l > (at(x + u * 9, y + v * 9) + at(x - u * 9, y - v * 9)) / 2 + 8; });
      const G = grow(S.arc), Z = grow(fly), man = (x, y) => rect(x, y, [[116, 74, 182, 162], [82, 76, 106, 147]]) || (x > 228 && y < 126), bad = (j) => G[j] || Z[j];
      for (let y = 92; y < 172; y++) for (let x = 60; x < 250; x++) { const i = y * W + x; if (!bad(i) || (x > 163 && x < 182 && y < 160)) continue; const L = x > 229 && y < 124 ? [[0, -7], [0, 8], [1, -11], [-1, 12]] : y < 113 ? [[-16, 0], [-22, 0], [-28, 1]] : x < 116 ? [[0, 11], [-9, 9], [9, 12], [0, 16]] : [[13, 9], [16, 4], [20, 12], [-14, -9], [24, 6], [8, 16]]; for (const [u, v] of L) { const j = i + v * W + u; if (y + v < H && !bad(j) && !bad(j + 1) && !bad(j - 1) && (!man(x + u, y + v) || (x > 229 && y < 124))) { cp(C, i, P, j); break; } } }
      S.tree = maskOf(P, (x, y, r, g, b) => x > 186 && y < 66 && g > r + 8 && g > b); S.win = win(S, [[0, 58, 54, 90]], (r, g, b) => r > 180 && r > b + 50); },
    draw(S, t, o) { o.set(S.cl); const s = since(S, t), sea = Number.isFinite(S.sea) ? S.sea : 1, C = [[[250, 190, 208], [255, 218, 228], [236, 158, 184]], [[142, 186, 82], [186, 200, 92], [108, 156, 70]], [[232, 138, 56], [214, 104, 46], [226, 182, 76]], [[236, 244, 252], [214, 228, 244], [250, 252, 255]]][sea];
      glow(o, 293, 59, 40, [22, 30, 46], 0.3 + 0.1 * Math.sin(t * 0.8)); wave(o, t, S.tree, 0, 66, [10, 18, 6], 0.12, 0.17, 1.5, 0.64); flash(o, S.win, [22, 14, 4], 0.3 + 0.3 * wob(t * 0.5, 2));
      const a = cl(1 - (s - 0.4) / 1.5); if (a > 0) for (let y = 92; y < 164; y++) for (let x = 60; x < 246; x++) { const i = y * W + x; if (S.arc[i] && a > bay(x, y)) cp(o, i, S.base, i); }
      for (let k = 0; k < 46; k++) { const R = 0.62 + hs(k, 1) * 0.62, th = hs(k, 2) * 6.283 + Math.min(s, 1.6) * 2.1 + (1 - Math.exp(-Math.max(0, s - 1.6) * 0.34)) * 3.4, life = s - 3 - hs(k, 3) * 9, G = 112 + hs(k, 4) * 52, lift = (1 - ease(life / 5)), X = 156 + Math.cos(th) * 82 * R + Math.sin(t * 1.3 + k) * 2 * lift, Y0 = 122 + Math.sin(th) * 34 * R, up = (10 + hs(k, 5) * 48) * ease(s / 1.2), y = life < 0 ? Y0 - up + Math.sin(t * 2 + k) * 1.5 : (Y0 - up) * lift + Math.max(G, 134) * (1 - lift), c = C[k % 3], f = Math.floor(t * (life > 5 ? 0 : 5) + k) % 3; if (X > 116 && X < 178 && y > 84 && y < 158 && Math.sin(th) < 0.2) continue; dot(o, X, y, c); dot(o, X + (f === 1 ? 0 : 1), y + (f ? 1 : 0), c.map((v) => v * 0.8)); if (f === 2) dot(o, X - 1, y, c.map((v) => v * 0.9)); }
      const u = s < 1.2 ? s / 1.2 : mod(s - 1.2, 4.6) / 0.8; if (u < 1) { const x = 193 + u * 45, y = 95.5 - u * 9; for (let j = -3; j <= 3; j++) dot(o, x + j, y - j * 0.2, [255, 255, 255], 1 - Math.abs(j) / 4); if (u > 0.85) star(o, 238, 86, 4, (1 - u) * 6); } } };

  // 擂台舊約：灰塵慢慢落下來；空袖管晃兩下，「風停了」就不動
  CG.sd_bout = {
    prep(S) { lanterns(S, [[38, 54, 65, 5, 70], [66, 50, 62, 5, 64], [105, 43, 56, 6, 60], [257, 17, 37, 9, 45], [183, 69, 76, 3, 78]]); S.gr = maskOf(S.base, (x, y, r, g, b, l) => y > 112 && Math.abs(r - b) < 40);
      S.slv = maskOf(S.base, (x, y, r, g, b, l) => rect(x, y, this.SLV) && r > b + 18); S.sb = holeFill(S.base, grow(S.slv)); },
    SLV: [[118, 118, 128, 134]],
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('still'), s = since(S, t), a = c < 0 ? 1 : 1 - ease(c / 1.3), d0 = Math.sin(t * 2.6) * 2.6 * a, [x0, y0, x1, y1] = this.SLV[0]; lay(o, S.base, S.sb, S.slv, [x0 - 4, y0, x1 + 4, y1 + 1], (x, y) => [x - d0 * cl((y - y0) / (y1 - y0)), y]); swing(S, o, t, 1.7 * a, 0.3, 1.4);
      // 空的那隻袖管：從肩膀垂下來，有風的時候往後飄，風停了就貼著身體
      const dr = (c >= 0 && c < 2.4 ? Math.sin(c * 5.2) * 2.2 * (1 - c / 2.4) : 0); for (let y = 95; y < 121; y++) { const q = (y - 95) / 26, X = 133.5 + q * 1.5 + Math.pow(q, 1.4) * a * (7.5 + Math.sin(t * 4.6 - q * 2.4) * 3.4) + dr * q, w = 2.2 + q * 1.1; for (let x = Math.floor(X - w); x <= Math.ceil(X + w); x++) { const e = (x - X) / w, E = Math.abs(e) > 0.74 || (y > 119); dot(o, x, y - Math.round(q * q * a * 3), E ? [70, 64, 76] : e > 0.2 ? [98, 92, 94] : e < -0.35 ? [142, 140, 134] : [120, 117, 114]); } }
      const q = cl(1 - s / 11); if (q > 0) { mist(o, s * 0.8 + 3, 92, 164, 26, 60, 9, 2, 0.75 * q, [206, 194, 172], 1.5); mist(o, s * 0.8 + 5, 134, 168, 24, 60, 9, 8, 0.75 * q, [206, 194, 172], 1.5); } for (let k = 0; k < 26; k++) { const v = mod(hs(k, 1) + s * 0.07 * (0.6 + hs(k, 2)), 1), x = 52 + hs(k, 3) * 130 + Math.sin(s + k) * 2 + (a * s * 2) % 20, y = 98 + v * 74; dot(o, x, y, [226, 214, 190], 0.6 * Math.sin(v * Math.PI) * cl(1.3 - s / 16)); } } };

  // 同一張桌子：很穩的燭火，心口的星光；「現在不冷了」燭光往他那邊暖過去
  CG.sd_table = {
    prep(S) { wickOf(S, 'a', [174, 88, 182, 98], 170); S.him = maskOf(S.base, (x, y) => inP([[146, 52], [162, 52], [168, 80], [176, 102], [174, 128], [130, 128], [132, 100], [142, 78]], x, y)); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('warm'), a = c >= 0 ? ease(c / 2.6) : 0; burn(S, o, t, 'a', 1 + a * 0.35, 1); glow(o, 178, 92, 52, [80, 42, 10], 0.42 + 0.05 * Math.sin(t * 1.3)); if (a) { glow(o, 160, 88, 48, [70, 36, 8], a * 0.66); glow(o, 154, 84, 40, [44, 22, 6], a * 0.8, S.him); }
      const b = 0.5 + 0.5 * Math.sin(t * 1.5); star(o, 201, 88, 2 + b * 1.6, 0.6 + 0.4 * b, [255, 240, 170]); glow(o, 201, 88, 13, [44, 40, 20], 0.4 + 0.3 * b); for (let k = 0; k < 5; k++) { const v = mod(t * 0.2 + k * 0.2, 1); dot(o, 201 + Math.sin(v * 6 + k * 2) * 5, 86 - v * 20, [255, 238, 170], Math.sin(v * Math.PI) * 0.75); } steam(o, t, 201, 99, 20, 9, 4, 6, 0.4); } };

  // 地宮的大門：門縫的燈光一閃一閃；謝夫每說一句就濺出幾點火星；最後裡面的燈一盞一盞亮起來
  CG.sd_gate = {
    prep(S) { S.gap = maskOf(S.base, (x, y, r, g, b, l) => x > 156 && x < 182 && y > 40 && y < 134 && r > 170 && g > 116 && r > b + 50 && !(x > 176 && y > 60)); S.floor = maskOf(S.base, (x, y, r, g, b, l) => y > 132 && l > 44); S.cy = maskOf(S.base, (x, y, r, g, b) => b > r + 30 && g > r + 30); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), l = on('light'), a = l >= 0 ? ease(l / 0.5) * 0.34 + ease((l - 0.9) / 0.5) * 0.33 + ease((l - 1.8) / 0.5) * 0.33 : 0, f = 0.4 + 0.6 * wob(t * 1.1, 3); flash(o, S.gap, [58, 40, 14], (0.25 + 0.55 * f) + a * 0.7);
      for (let y = 132; y < 180; y++) for (let x = 120; x < 200; x++) { const i = y * W + x, d = Math.abs(x - 160 + (y - 132) * 0.5) / (8 + (y - 132) * 0.7); if (S.floor[i] && d < 1) add(o, i, [46, 28, 8], dith((1 - d) * (0.3 + 0.35 * f + a * 0.7) * cl(1.2 - (y - 132) / 50), x, y)); } if (a) glow(o, 164, 88, 60, [66, 40, 10], a * 0.5);
      lampG(o, t, 41, 60, 38, 4, 0.6); glow(o, 88, 120, 20, [8, 48, 54], 0.4 + 0.25 * Math.sin(t * 1.6)); glow(o, 232, 120, 20, [8, 48, 54], 0.4 + 0.25 * Math.sin(t * 1.6 + 1)); glow(o, 194, 122, 9, [10, 56, 62], 0.4 + 0.3 * Math.sin(t * 2.2), S.cy);
      for (const n of ['h1', 'h2', 'h3']) { const c = on(n); if (c < 0 || c > 1.6) continue; star(o, 213, 112, 5, 1 - c * 5, [255, 246, 200]); glow(o, 213, 112, 18, [90, 60, 16], cl(1 - c * 3)); for (let k = 0; k < 9; k++) { const u = c - hs(k, 5) * 0.04, v = 34 + hs(k, 1) * 46, an = -2.9 + hs(k, 2) * 2.7, x = 213 + Math.cos(an) * v * u, y = 112 + Math.sin(an) * v * u + 95 * u * u; if (y > 162) continue; dot(o, x, y, u < 0.25 ? [255, 244, 180] : u < 0.55 ? [255, 184, 78] : [226, 98, 44], cl(1.3 - u)); } if (c < 0.12) S.shake = 1; } } };

  // 無字的書庫：紙上的光照在臉上，砂金色的光點往上飄；「明年的事」空白那一頁更亮
  CG.shiguang = { sex: 1,
    prep(S) { S.page = maskOf(S.base, (x, y, r, g, b, l) => x > 62 && x < 152 && y > 128 && y < 170 && l > 196 && !(x > 118 && y < 153 && r > b + 60)); S.face = maskOf(S.base, (x, y, r, g, b, l) => x > 100 && x < 176 && y > 30 && y < 152 && l > 120); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('next'), a = c >= 0 ? ease(c / 1.8) : 0, b = 0.5 + 0.5 * Math.sin(t * 1.1); glow(o, 108, 146, 74, [40, 28, 8], 0.3 + 0.12 * b + a * 0.5, S.face); flash(o, S.page, [16, 14, 10], 0.3 * b); if (a) { flash(o, S.page, [30, 30, 40], a); glow(o, 100, 148, 34 + a * 14, [70, 54, 22], a * (0.6 + 0.15 * b)); }
      glow(o, 228, 62, 26, [16, 24, 30], 0.35 + 0.15 * Math.sin(t * 0.7)); for (let k = 0; k < 30; k++) { const v = mod(hs(k, 1) + t * (0.06 + hs(k, 2) * 0.05) * (1 + a * 0.4), 1), x = 68 + hs(k, 3) * 78 + Math.sin(v * 7 + k) * 7, y = 150 - v * (70 + hs(k, 4) * 60); if (k > 18 + a * 12) continue; dot(o, x, y, k % 3 ? [255, 214, 120] : [255, 240, 190], Math.sin(v * Math.PI) * (0.65 + 0.35 * Math.sin(t * 4 + k))); if (k % 6 === 0) dot(o, x, y - 1, [255, 226, 150], Math.sin(v * Math.PI) * 0.4); } } };

  // ---------- 主要的結局 ----------
  // 客似雲來：下雪，擦一個字亮一個字；叫「大哥」的時候四個字一起亮
  CG.end_true = { sex: 1,
    prep(S) { const P = S.base; lanterns(S, [[22, 72, 83, 5, 87], [42, 68, 80, 5, 84], [65, 64, 77, 6, 81], [94, 57, 71, 6, 77], [232, 28, 51, 9, 61]]); S.word = maskOf(P, (x, y, r, g, b, l) => inP([[150, 62], [181, 56], [182, 69], [150, 72]], x, y) && l > 50 && r > b + 24); S.clo = maskOf(P, (x, y, r, g, b, l) => rect(x, y, [[158, 68, 170, 86]]) && l > 150); S.cb = holeFill(P, grow(S.clo)); S.win = maskOf(P, (x, y, r, g, b, l) => r > 210 && g > 160 && r > b + 60 && y < 110); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), w = on('wipe'), b = on('bro'), rub = Math.sin(t * 5) * (b >= 0 ? 0 : 1); lay(o, S.base, S.cb, S.clo, [154, 66, 174, 88], (x, y) => [x - Math.round(rub * 1.4), y]);
      for (let y = 54; y < 76; y++) for (let x = 148; x < 184; x++) { const i = y * W + x; if (!S.word[i]) continue; const n = cl(Math.floor((x - 150) / 8), 0, 3), a = (w >= 0 ? ease((w - n * 0.9) / 0.6) * 0.55 : 0), z = b >= 0 ? (b < 3 ? ease(b / 0.5) : 1 - ease((b - 3) / 1.4) * 0.6) : 0; mix(o, i, [255, 214, 112], Math.max(a, z)); }
      if (b >= 0) glow(o, 166, 64, 34, [84, 54, 14], (b < 3 ? ease(b / 0.5) : 1 - ease((b - 3) / 1.4) * 0.65) * 0.8); swing(S, o, t, 1.6); flash(o, S.win, [18, 12, 2], 0.3 * wob(t * 0.4, 1)); snow(o, t, 90, 3, null, 0.9); } };

  // 守井一生：井水的青光跟人的呼吸一樣慢
  CG.end_three = { sex: 1,
    prep(S) { S.wat = maskOf(S.base, (x, y, r, g, b, l) => x > 78 && x < 156 && y > 96 && y < 116 && b > r + 50 && l > 90); S.cool = maskOf(S.base, (x, y, r, g, b, l) => x < 226 && b >= r - 8); },
    draw(S, t, o) { o.set(S.base); const b = 0.5 - 0.5 * Math.cos(t * 6.283 / 6.4), e = ease(b); glow(o, 112, 104, 58 + e * 26, [6, 50, 56], 0.12 + 0.62 * e, S.cool); shade(o, (x, y) => S.cool[y * W + x] && x < 220 ? 0.86 + 0.14 * e : 1); wave(o, t, S.wat, 96, 116, [36, 46, 44], 0.16, 0.6, 1.3, 0.58); glint(o, t, S.wat, [82, 98, 152, 114], 9, [236, 255, 252], 4, 4, 0.5); for (let k = 0; k < 14; k++) { const v = mod(hs(k, 1) + t * 0.05 * (1 + hs(k, 2)), 1); dot(o, 88 + hs(k, 3) * 58 + Math.sin(v * 6 + k) * 5, 104 - v * 76, [150, 240, 232], Math.sin(v * Math.PI) * (0.2 + 0.7 * e)); } motes(o, t, 214, 20, 284, 130, 10, [255, 214, 140], 9); } };

  // 未竟之事：窗外雪越下越大；燈一晃，兩個人的影子跟著晃
  CG.end_partial = { sex: 1,
    prep(S) { const P = S.base; wickOf(S, 'a', [0, 84, 10, 103], 168); S.win = win(S, [[196, 0, 260, 60], [280, 0, 320, 56]], (r, g, b, l) => b > r + 14); S.cl = wipe(S, (x, y) => S.win[y * W + x]); S.wall = maskOf(P, (x, y, r, g, b, l) => y > 8 && y < 104 && x > 20 && x < 196 && !inP([[96, 34], [118, 40], [122, 62], [140, 76], [152, 62], [166, 42], [184, 44], [190, 66], [204, 98], [146, 98], [134, 108], [80, 106], [76, 92], [84, 66]], x, y)); },
    draw(S, t, o) { o.set(S.cl); const s = since(S, t), d = Math.sin(t * 1.7) * 2.4 + Math.sin(t * 4.3) * 1.2 + (mod(t, 7) < 0.6 ? Math.sin(t * 22) * 2 : 0);
      for (let y = 26; y < 104; y++) for (let x = 24; x < 212; x++) { const i = y * W + x; if (!S.wall[i]) continue; const a = Math.hypot((x - 128 - d * 1.6) / 27, (y - 62) / 36), b = Math.hypot((x - 204 - d * 2) / 24, (y - 66) / 34), q = Math.max(cl(1.5 - a * 1.4), cl(1.4 - b * 1.4)) * 0.44; if (q > 0 && x > 100) { const v = 1 - dith(q, x, y, 6); mul(o, i, v, v, v); } }
      burn(S, o, t, 'a', 1, 1); lampG(o, t, 5, 94, 130, 1, 0.42); glow(o, 5, 94, 44, [66, 34, 8], 0.4 + 0.2 * wob(t, 2)); snow(o, t, 60 + Math.round(150 * ease(s / 22)), 5, S.win, 1, -10, 1.25); } };

  // 太清封脈：窗外細雪；茶的白煙在「水變了」斷一下
  CG.end_xian = {
    prep(S) { const P = S.base; lanterns(S, [[43, 13, 36, 10, 45], [302, 24, 43, 9, 52]]); S.outw = win(S, [[141, 41, 176, 91]], (r, g, b, l) => b >= r - 2 && l > 70); S.pane = win(S, [[24, 32, 116, 80], [200, 42, 246, 82]], (r, g, b) => b > r + 26); S.cl = wipe(S, (x, y) => S.outw[y * W + x] || S.pane[y * W + x]); S.sm = maskOf(P, (x, y, r, g, b, l) => rect(x, y, [[236, 104, 248, 121]]) && Math.abs(r - b) < 70 && l > 84); const F = holeFill(S.cl, grow(S.sm)); for (let i = 0; i < N; i++) if (S.sm[i]) cp(S.cl, i, F, i); },
    draw(S, t, o) { o.set(S.cl); const c = onC(S, t)('water'), T0 = t - c; swing(S, o, t, 1.1, 0.9); snow(o, t, 120, 4, S.outw, 0.95, -4, 0.7); snow(o, t, 90, 9, S.pane, 0.28, -4, 0.7);
      for (let i = 0; i < 12; i++) { const per = 4.6, u = t / per + i / 12, v = mod(u, 1), born = t - v * per; if (c >= 0 && born > T0 && born < T0 + 2) continue; const X = Math.round(243 + Math.sin(v * 6 + i + t * 0.4) * (1 + v * 4)), Y = Math.round(121 - v * 34), r = 0.8 + v * 2.4, q = Math.sin(Math.min(1, v * 1.3 + 0.1) * Math.PI) * 0.75; for (let j = -3; j <= 3; j++) for (let e = -3; e <= 3; e++) if (Math.hypot(e, j) < r && (v < 0.45 || (X + e + Y + j) & 1)) dot(o, X + e, Y + j, [244, 240, 232], q * 0.62); } } };

  // 玄冥開脈：門外的雪和兩盞紅燈籠；摸到布老虎，牠的眼睛亮一下
  CG.end_mo = {
    prep(S) { lanterns(S, [[34, 42, 56, 6, 61], [143, 33, 51, 6, 58], [75, 83, 91, 3, 93], [90, 83, 91, 3, 93]]); S.outw = win(S, [[72, 56, 102, 116]], (r, g, b, l) => !(r > b + 34)); S.cl = S.base; S.snowy = win(S, [[72, 98, 102, 116]], (r, g, b, l) => l > 120); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('tiger'); swing(S, o, t, 1.2, 0.9, 1.2); glow(o, 82, 104, 18, [54, 16, 6], 0.3 + 0.2 * wob(t * 0.7, 2), S.snowy); snow(o, t, 170, 6, S.outw, 0.95, -5, 0.8); glow(o, 156, 158, 26, [30, 16, 4], 0.2 + 0.1 * Math.sin(t)); if (c >= 0) { const a = Math.max(hump(c, 1.3), c > 3 ? hump(mod(c - 3, 5.5), 0.8) * 0.75 : 0); for (const [x, y] of [[149, 163], [157, 161]]) star(o, x, y, 3, a, [255, 246, 196]); glow(o, 153, 162, 14, [70, 46, 12], a * 0.8); } steam(o, t, 247, 165, 14, 7, 3, 5, 0.25); } };

  // 雲來續約：兩碗麵的熱氣；誰說話，誰那一頭亮一點
  CG.end_ren = { sex: 1,
    prep(S) { lanterns(S, [[106, 57, 67, 4, 70], [183, 57, 67, 4, 70], [121, 0, 11, 13, 22]]); S.pane = win(S, [[36, 0, 306, 24], [50, 62, 306, 88]], (r, g, b) => b > r + 26); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), L = [['wei', 288, 1], ['yin', 38, 1], ['mid', 150, 0]].map(([n, x]) => [on(n), x]).filter(([c]) => c >= 0).sort((a, b) => a[0] - b[0]); snow(o, t, 60, 8, S.pane, 0.2, -4, 0.7); swing(S, o, t, 1.1, 0.8); if (L.length) { const a = ease(L[0][0] / 0.7), b = L[1] ? 1 - a : 0, f = (x) => cl(1.25 - Math.abs(x - L[0][1]) / 130) * a + (L[1] ? cl(1.25 - Math.abs(x - L[1][1]) / 130) * b : 0); shade(o, (x) => 0.84 + 0.16 * f(x)); glow(o, L[0][1], 100, 70, [62, 34, 10], a * 0.55); if (b) glow(o, L[1][1], 100, 70, [62, 34, 10], b * 0.55); }
      steam(o, t, 143, 103, 26, 10, 6, 3, 0.55); steam(o, t, 154, 103, 26, 10, 6, 13, 0.55); steam(o, t, 154, 142, 18, 7, 3, 23, 0.3); } };

  // 輪迴終結？：沙漏整座翻過來，砂往回流，花瓣和雪往天上飄
  //  作者 2026-12-30：翻過來的時候，看得到蝕歲龍模糊的影子纏在沙漏上（img/cg/end_fake-long.png，畫的是翻完以後的位置）。
  //   沙漏開始晃才慢慢浮出來，跟著沙漏一起轉過去，頭從底下轉到上面，朝著拾光；之後一濃一淡，眼睛偶爾亮一下。拾光沒有看到牠，台詞不提
  CG.end_fake = { sex: 1, C: [231, 85], over: 'long', rest: 9, EYE: [147, 50],
    ghost(S, s, t, a, o) {
      const v = ease((s - 0.7) / 1.6) * (s < 6 ? 1 : 0.72 + 0.28 * Math.cos((s - 6) * 0.8)) * 0.62; if (v <= 0.02) return;
      const [cx, cy] = this.C, A = Math.cos(a), B = Math.sin(a), m = S.soft, d = S.over, w = Math.sin(t * 0.9) * 0.8;
      for (let y = 0; y < H; y++) { const j = Math.round(Math.sin(y * 0.11 + t * 1.3) * 1.3 + w); for (let x = 112; x < W; x++) {
        const p = x - cx + j, q = y - cy, X = Math.round(cx + p * A + q * B), Y = Math.round(cy - p * B + q * A); if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const i = Y * W + X, k = m[i]; if (k < 0.05) continue; const I = y * W + x, on = lum(o, I) > 78, n = Math.floor(cl(k * 1.25) * v * (on ? 11.5 : 8) + bay(x, y)) / 8; if (n > 0) { const l = d[i] * (on ? 0.7 : 1); mix(o, I, [62 + l * 92, 46 + l * 84, 104 + l * 104], Math.min(0.88, n)); }   // 壓在沙漏上的那幾圈濃一點，才看得出是纏著
      } }
      if (s < 4.6) return; const e = mod(s, 5.2), u = Math.min(cl((s - 4.6) / 0.8), e < 0.28 ? 0 : 1) * (0.55 + 0.45 * v / 0.62), X = this.EYE[0] - Math.round(Math.sin(this.EYE[1] * 0.11 + t * 1.3) * 1.3 + w), Y = this.EYE[1];
      if (u > 0) { mix(o, Y * W + X, [255, 196, 84], u); mix(o, Y * W + X + 1, [255, 226, 140], u); mix(o, (Y - 1) * W + X + 2, [220, 140, 50], u * 0.8); glow(o, X + 1, Y, 7, [70, 40, 8], u * 0.7); }
    },
    prep(S) { { const M = S.over, T = new Float32Array(N), Q = S.soft = new Float32Array(N), k = [0.12, 0.23, 0.3, 0.23, 0.12]; for (let i = 0; i < N; i++) { let v = 0; for (let j = -2; j <= 2; j++) if ((i % W) + j >= 0 && (i % W) + j < W) v += M[i + j] * k[j + 2]; T[i] = v; } for (let i = 0; i < N; i++) { let v = 0; for (let j = -2; j <= 2; j++) { const n = i + j * W; if (n >= 0 && n < N) v += T[n] * k[j + 2]; } Q[i] = v; } }
      const P = S.base; S.hg = flood(P, [[235, 60], [240, 130], [200, 30], [231, 87], [262, 80], [205, 105], [250, 140], [208, 40], [222, 148], [236, 24]], (x, y, r, g, b, l) => x > 170 && x < 294 && y > 8 && y < 161 && (l > 62 || r > b + 18 || g > r + 22)); const M = [[172, 38], [238, 10], [242, 20], [252, 42], [257, 62], [266, 76], [268, 88], [290, 130], [292, 136], [222, 160], [218, 156], [222, 140], [204, 112], [196, 96], [190, 62], [182, 48]]; for (let i = 0; i < N; i++) if (!inP(M, i % W, (i / W) | 0)) S.hg[i] = 0; S.hg = grow(grow(S.hg)); for (let y = 9; y < 161; y++) for (let x = 172; x < 292; x++) if (inP([[192, 52], [244, 34], [248, 58], [236, 78], [226, 84], [206, 72]], x, y) || inP([[230, 92], [240, 94], [272, 118], [284, 128], [224, 146], [222, 126]], x, y)) S.hg[y * W + x] = 1;
      // 沙漏後面的夜空：照同一列左邊的天空補
      const B = S.bg = P.slice(); for (let y = 0; y < H; y++) for (let x = 168; x < 296; x++) { const i = y * W + x; if (S.hg[i] || S.hg[i + 1] || S.hg[i - 1]) { let X = 296 + ((x * 7) % 22); if (y > 112) for (const d of [74, 66, 86, 96]) if (!S.hg[y * W + x - d] && !S.hg[y * W + x - d + 1] && x - d > 128) { X = x - d; break; } cp(B, i, P, y * W + X); }; }
      S.pet = maskOf(B, (x, y, r, g, b, l) => x > 90 && x < 150 && y > 76 && y < 126 && r > 150 && r > g + 26); const F = holeFill(B, grow(S.pet)); for (let i = 0; i < N; i++) if (grow === 0 || S.pet[i]) cp(B, i, F, i); S.st = starsOf(P, (x, y) => y < 120 && x < 170); },
    draw(S, t, o) { o.set(S.bg); const s = since(S, t), P = S.base, [cx, cy] = this.C, k = s < 1.6 ? Math.sin(s * 9) * 0.05 * Math.min(1, s * 2) : 0, a = Math.PI * ease((s - 1.6) / 2.6) + k, A = Math.cos(a), B = Math.sin(a), d = s > 4.2; twinkle(o, t, S.st);
      for (let y = 0; y < 176; y++) for (let x = 140; x < W; x++) { const X = Math.round(cx + (x - cx) * A + (y - cy) * B), Y = Math.round(cy - (x - cx) * B + (y - cy) * A); if (X >= 0 && Y >= 0 && X < W && Y < H && S.hg[Y * W + X]) cp(o, y * W + x, P, Y * W + X); }
      this.ghost(S, s, t, a - Math.PI, o);
      if (d) { const u = s - 4.2; for (let y = 0; y < 46; y++) { const Y = cy + 6 + y, X = cx + (y + 6) * 0.36; if (y / 46 > u * 1.6) break; if (mod(y * 0.23 - t * 5, 1) < 0.75) dot(o, X, Y, [255, 214, 104]); if (mod(y * 0.31 - t * 6, 1) < 0.3) dot(o, X + 1, Y, [255, 236, 170], 0.8); } }
      glow(o, cx, cy, 80, [30, 22, 8], 0.18 + 0.08 * Math.sin(t * 1.2)); const q = ease((s - 3.4) / 2); for (let j = 0; j < 22; j++) { const v = mod(hs(j, 1) + t * (0.045 + hs(j, 2) * 0.03), 1), x = 6 + hs(j, 3) * 300 + Math.sin(v * 9 + j) * 8, y = 176 - v * 190; if (hs(j, 4) > q) continue; if (j % 2) { const c = j % 4 === 1 ? [250, 178, 200] : [240, 146, 178], f = Math.floor(t * 3 + j) % 3; dot(o, x, y, c); dot(o, x + 1, y + (f === 0 ? 1 : 0), c.map((z) => z * 0.84)); if (f === 2) dot(o, x + 2, y - 1, c); } } snow(o, t, Math.round(70 * q), 31, null, 0.85, 4, -0.9); } };

  // 真結局：一桌熱氣、灶火、燈籠；誰說話誰的位子亮一點
  CG.end_fin = { sex: 1,
    // 底圖只有一定在的人；其他人和前面那一桌切成小塊排在 end_fin-m-who、-f-who（docs/CG-2026-12-27/工具/裝圖7.js 排的），有這位夥伴才疊上去
    //   [誰, 小塊的 x, y, 寬, 高, 疊在圖上的 x, y, 1 是坐前面那一桌]，照畫的先後；最後那一個沒有名字的是前面那一桌，有人坐才擺
    who: { m: [['xiaoqi', 0, 141, 21, 24, 96, 32], ['aishan', 21, 141, 19, 24, 113, 30], ['moyu', 40, 141, 15, 23, 145, 29], ['tie', 72, 141, 15, 22, 172, 29], ['ruyan', 55, 141, 17, 23, 206, 25], ['hongxiao', 87, 141, 17, 22, 234, 24], ['lubu', 30, 0, 28, 68, 48, 55], ['xueshou', 250, 0, 17, 44, 138, 59], ['huiming', 230, 0, 20, 46, 227, 61], ['hailao', 0, 0, 30, 69, 23, 60], ['yaoguang', 155, 0, 31, 57, 241, 63], ['xiefu', 58, 0, 23, 67, 3, 64], ['guqu', 102, 0, 34, 59, 261, 58], ['qiushui', 81, 0, 21, 60, 284, 71], ['zhongwan', 136, 0, 19, 58, 301, 75], ['aniu', 267, 0, 47, 43, 6, 113, 1], ['tiangu', 0, 69, 39, 40, 61, 116, 1], ['sunpo', 112, 69, 35, 37, 112, 118, 1], ['mohui', 39, 69, 36, 40, 173, 115, 1], ['baizhi', 75, 69, 37, 38, 222, 117, 1], ['yan', 186, 0, 44, 47, 267, 108, 1], ['', 0, 109, 320, 32, 0, 148]],
      f: [['xiaoqi', 0, 141, 21, 24, 96, 32], ['aishan', 21, 141, 19, 24, 113, 30], ['moyu', 40, 141, 15, 23, 145, 29], ['tie', 72, 141, 15, 22, 172, 29], ['ruyan', 55, 141, 17, 23, 206, 25], ['hongxiao', 87, 141, 17, 22, 234, 24], ['lubu', 30, 0, 28, 68, 48, 55], ['xueshou', 250, 0, 17, 44, 138, 59], ['huiming', 230, 0, 20, 46, 227, 61], ['hailao', 0, 0, 30, 69, 23, 60], ['yaoguang', 155, 0, 31, 57, 241, 63], ['xiefu', 58, 0, 23, 67, 3, 64], ['guqu', 102, 0, 34, 59, 261, 58], ['qiushui', 81, 0, 21, 60, 284, 71], ['zhongwan', 136, 0, 19, 58, 301, 75], ['aniu', 267, 0, 47, 43, 6, 113, 1], ['tiangu', 0, 69, 39, 40, 61, 116, 1], ['sunpo', 113, 69, 35, 37, 112, 118, 1], ['mohui', 39, 69, 37, 40, 172, 115, 1], ['baizhi', 76, 69, 37, 38, 222, 117, 1], ['yan', 186, 0, 44, 47, 267, 108, 1], ['', 0, 109, 320, 32, 0, 148]] },
    AT: { shiguang: [160, 92], uncle: [184, 92], lubu: [62, 82], yan: [285, 135], mo: [280, 88], aniu: [33, 134], mohui: [188, 134], player: [176, 76] },
    prep(S) { lanterns(S, [[264, 55, 64, 5, 68], [181, 57, 66, 4, 68]]); S.hot = maskOf(S.base, (x, y, r, g, b) => r > b + 10); S.coal = maskOf(S.base, (x, y, r, g, b, l) => rect(x, y, [[46, 148, 74, 176]]) && r > 150 && r > b + 60); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), L = Object.entries(this.AT).map(([n, p]) => [on(n), p]).filter(([c]) => c >= 0).sort((a, b) => a[0] - b[0]); lampG(o, t, 122, 105, 26, 3, 0.7); if (S.front) { lampG(o, t, 58, 158, 22, 5, 0.5, WARM6, S.hot); flash(o, S.coal, [40, 20, 0], wob(t, 4) * 0.6); } swing(S, o, t, 0.9, 0.9);
      [[60, 148, 30, 26, 8], [169, 108, 18, 16, 6], [224, 110, 18, 16, 6], [148, 112, 14, 16, 4], [97, 107, 12, 12, 3], [110, 160, 14, 16, 3], [132, 164, 18, 26, 5]].forEach(([x, y, h, w, n], k) => { if (S.front || (k > 0 && k < 5)) steam(o, t, x, y, h, w, n, 11 + k * 7, 0.5); }); if (L.length) { const a = ease(L[0][0] / 0.6), g = (p, q) => glow(o, p[0], p[1], 34, [54, 40, 22], q * 0.8); g(L[0][1], a); if (L[1] && a < 1) g(L[1][1], 1 - a); shade(o, (x, y) => 0.9 + 0.1 * cl(1.7 - Math.hypot(x - L[0][1][0], y - L[0][1][1]) / 44)); } } };
  const WARM6 = [96, 50, 14];

  // ---------- 五種評價（都是下雪的街上）----------
  // 每一張：燈籠、窗子的光、雪；SKY 是天空範圍，先把畫死的雪點擦掉
  const street = (S, L, sky) => { S.cl0 = S.base; const C = wipe(S, (x, y) => y < sky); S.base = C; lanterns(S, L); S.win = maskOf(C, (x, y, r, g, b, l) => r > 200 && g > 140 && r > b + 60 && y > 40 && y < 130); S.lit = maskOf(C, (x, y, r, g, b, l) => y > 128 && r > b + 10 && l > 120); };
  const night = (S, o, t, n, a = 1.3, g = 0.8) => { o.set(S.base); flash(o, S.win, [20, 13, 2], 0.45 * wob(t * 0.35, 1)); for (let y = 128; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (S.lit[i]) add(o, i, [16, 9, 0], dith(0.6 * wob(t * 0.4, 2), x, y)); } swing(S, o, t, a, g); };
  // 煙火：往上竄、炸開、往下掉
  const boom = (o, u, x, y, c, k, ok) => { if (u < 0 || u > 3.4) return; if (u < 0.8) { const Y = 60 - (60 - y) * (1 - (1 - u / 0.8) ** 2); for (let j = 0; j < 5; j++) dot(o, x, Y + j * 2, [255, 232, 180], 1 - j / 5); return; } const v = u - 0.8, R = 25 * (1 - Math.exp(-v * 3.2)), n = 34; if (v < 0.15) glow(o, x, y, 40, c.map((z) => z * 0.4), 1 - v * 5, ok); for (let j = 0; j < n; j++) { const an = j / n * 6.283 + hs(j, k), r = R * (j % 2 ? 1 : 0.62), X = x + Math.cos(an) * r, Y = y + Math.sin(an) * r * 0.9 + v * v * 4.5, a = cl(1.25 - v / 2.1) * (v > 1.2 ? 0.5 + 0.5 * Math.sin(v * 22 + j) : 1), i = Math.round(Y) * W + Math.round(X); if (!ok[i]) continue; dot(o, X, Y, v < 0.4 ? [255, 250, 226] : c, a); const X2 = x + Math.cos(an) * r * 0.9, Y2 = y + Math.sin(an) * r * 0.81 + v * v * 4.5 - 0.6; if (ok[Math.round(Y2) * W + Math.round(X2)]) dot(o, X2, Y2, c, a * 0.45); } };
  CG.rank5 = {
    prep(S) { street(S, [[66, 50, 60, 3, 63], [254, 50, 60, 3, 63], [53, 86, 95, 3, 97], [267, 86, 95, 3, 97], [128, 88, 98, 4, 100], [192, 88, 98, 4, 100], [71, 87, 95, 3, 96], [86, 87, 95, 3, 96], [214, 87, 95, 3, 96], [231, 87, 95, 3, 96], [246, 87, 95, 3, 96]], 60); S.sky = flood(S.base, [[20, 10], [300, 10]], (x, y, r, g, b) => y < 100 && b > r + 26); },
    draw(S, t, o) { night(S, o, t, 0, 1.1, 0.75); const c = onC(S, t)('boss'); if (c >= 0) { for (let n = 0; n < 2; n++) { boom(o, c - 0.2, 104, 20, [255, 190, 96], 3, S.sky); boom(o, c - 1.3, 214, 17, [255, 128, 132], 7, S.sky); if (n === 0 && c > 6) { const u = mod(c, 7); boom(o, u, 150, 18, [150, 220, 255], 5, S.sky); } break; } const f = Math.max(hump(c - 0.9, 0.9), hump(c - 2, 0.9)); if (f > 0) for (let y = 130; y < H; y++) for (let x = 0; x < W; x++) add(o, y * W + x, [26, 18, 10], dith(f * 0.6, x, y)); } snow(o, t, 110, 3, null, 0.9); } };
  CG.rank4 = {
    prep(S) { street(S, [[77, 54, 63, 3, 66], [244, 54, 63, 3, 66], [62, 90, 98, 3, 100], [259, 90, 98, 3, 100], [129, 90, 100, 4, 102], [193, 90, 100, 4, 102], [149, 55, 63, 3, 65], [193, 55, 63, 3, 65], [104, 56, 64, 3, 65], [216, 56, 64, 3, 65], [81, 90, 97, 3, 98], [113, 90, 97, 3, 98], [209, 90, 97, 3, 98], [241, 90, 97, 3, 98]], 58); S.door = maskOf(S.base, (x, y, r, g, b, l) => rect(x, y, [[153, 106, 169, 132]]) && r > 190); S.path = maskOf(S.base, (x, y, r, g, b, l) => y > 134 && l > 96); },
    draw(S, t, o) { night(S, o, t, 0, 1.2, 0.75); const f = wob(t * 0.6, 3); flash(o, S.door, [26, 18, 6], f * 0.7); for (let y = 134; y < H; y++) for (let x = 90; x < 232; x++) { const i = y * W + x, d = Math.abs(x - 161) / (10 + (y - 134) * 0.9); if (S.path[i] && d < 1) add(o, i, [40, 24, 4], dith((1 - d) * (0.3 + 0.5 * f) * cl(1.2 - (y - 134) / 46), x, y)); } breath(o, t, 113, 153, -1, 4.2, 0); breath(o, t, 127, 147, -1, 5.1, 2); snow(o, t, 120, 5, null, 0.9); } };
  CG.rank3 = {
    prep(S) { street(S, [[88, 89, 97, 3, 98], [104, 89, 98, 3, 99], [128, 90, 99, 3, 101], [192, 90, 99, 3, 101], [216, 89, 97, 3, 98], [232, 89, 97, 3, 98]], 64); },
    draw(S, t, o) { night(S, o, t, 0, 1.1, 0.8); breath(o, t, 254, 133, -1, 2.9, 0); breath(o, t, 254, 134, -1.3, 2.9, 0.25);
      [[172, 126, 7.1, 0], [204, 136, 9.3, 3], [231, 138, 8.3, 5.5], [184, 130, 10.7, 7]].forEach(([x, y, per, ph], k) => { const u = mod(t + ph, per); if (u < 0.9) for (let e = 0; e < 4; e++) dot(o, x + e, y, [240, 246, 252], u); else if (u < 1.6) { const v = u - 0.9, Y = y + v * 5 + v * v * 54; if (Y < y + 33) { for (let e = 0; e < 4; e++) dot(o, x + e + v * 5, Y, [240, 246, 252]); dot(o, x + 1 + v * 5, Y - 1, [220, 232, 244]); } } else if (u < 2.2) for (let e = 0; e < 5; e++) dot(o, x + 4 + (e - 2) * (u - 1.6) * 8, y + 33 - hump(u - 1.6, 0.6) * 3, [240, 246, 252], (2.2 - u) * 1.4); }); snow(o, t, 130, 7, null, 0.95); } };
  CG.rank2 = {
    prep(S) { street(S, [[127, 78, 88, 4, 91], [193, 78, 88, 4, 91]], 48); },
    draw(S, t, o) { night(S, o, t, 0, 1.7, 1); const u = mod(t + 5, 11), x = 28, y0 = 62; if (u < 2.6) { for (let k = 0; k < 9; k++) { const v = u - hs(k, 1) * 0.12, Y = y0 + v * v * 90, X = x + (hs(k, 2) - 0.5) * 6 + v * (hs(k, 3) - 0.5) * 5; if (Y < 143) { dot(o, X, Y, [238, 244, 252]); dot(o, X + 1, Y, [214, 226, 240]); } } const v = u - 0.95; if (v > 0 && v < 1.4) mist(o, v * 3 + 1, 28, 144, 12, 24, 6, 3, 0.6 * (1 - v / 1.4), [232, 240, 250], 1); } snow(o, t, 110, 11, null, 0.9); } };
  CG.rank1 = {
    prep(S) { street(S, [[196, 74, 85, 5, 88]], 38); },
    draw(S, t, o) { night(S, o, t, 0, 1.5, 1.5); const b = wob(t * 0.8, 1); glow(o, 196, 80, 54, [78, 42, 8], 0.2 + 0.4 * b); glow(o, 196, 142, 40, [44, 26, 6], 0.15 + 0.35 * b, S.lit); mist(o, t * 0.7, 215, 30, 32, 34, 8, 5, 0.5, [190, 200, 214], 1.2); snow(o, t, 110, 13, null, 0.9); } };

  // ---------- 特殊的結局 ----------
  // 十方歸寂：灶火、鍋裡的熱氣，窗子慢慢變白
  CG.sp_deep = {
    prep(S) { const P = S.base; lanterns(S, [[115, 0, 13, 12, 25]]); S.glass = win(S, [[186, 26, 226, 64], [148, 42, 162, 68], [288, 0, 320, 62]], (r, g, b) => b > r + 14); wickOf(S, 'a', [164, 118, 176, 132], 110); wickOf(S, 'b', [125, 102, 134, 113], 110); wickOf(S, 'c', [264, 150, 294, 180], 96); S.under = win(S, [[166, 98, 204, 108]], (r, g, b, l) => r > 150 && r > b + 70); S.st = maskOf(P, (x, y, r, g, b, l) => rect(x, y, [[176, 58, 200, 96]]) && l > 168 && r - b < 70 && !(x > 184 && x < 194 && y > 74 && r > b + 50)); },
    draw(S, t, o) { o.set(S.base); const s = since(S, t), d = ease(s / 26); turn(o, S.glass, d, (x, y) => y < 40 ? [170, 194, 216] : [226, 216, 196], 0.86); burn(S, o, t, 'a', 1.05, 1); burn(S, o, t, 'b', 1, 3); burn(S, o, t, 'c', 1.05, 5); flash(o, S.under, [50, 26, 4], wob(t * 1.4, 2) * 0.8); lampG(o, t, 170, 126, 46, 1, 0.6); lampG(o, t, 279, 166, 60, 5, 0.7); lampG(o, t, 214, 90, 40, 3, 0.5); swing(S, o, t, 1, 0.8); mist(o, t, 186, 92, 62, 34, 13, 3, 0.62, [244, 242, 234], 1.5); mist(o, t, 196, 90, 50, 26, 8, 12, 0.5, [244, 242, 234], 1.2); spark(o, t, 279, 158, 18, 40, 5, 4); } };

  // 往前走：鏡子裡的冰從中間化開，水滴到桌上，一滴一圈光
  CG.sp_mirror = { sex: 1,
    prep(S) { const P = S.base; wickOf(S, 'a', [4, 92, 17, 113], 168); const [cx, cy] = [115, 72]; S.disc = maskOf(P, (x, y) => Math.hypot(x - cx, y - cy) < 28.5); S.ice = maskOf(P, (x, y, r, g, b, l) => Math.hypot(x - cx, y - cy) < 28.5 && l > 172); S.win = win(S, [[232, 0, 296, 74]], (r, g, b) => b > r + 24); S.cl = wipe(S, (x, y) => S.win[y * W + x]); S.fall = win(S, [[108, 98, 124, 119]], (r, g, b, l) => b > r + 8 && l > 110); S.desk = maskOf(P, (x, y, r, g, b) => y > 111 && y < 140); },
    draw(S, t, o) { o.set(S.cl); const s = since(S, t), [cx, cy] = [115, 72], g = ease(s / 24);
      for (let y = 42; y < 102; y++) for (let x = 85; x < 145; x++) { const i = y * W + x; if (!S.disc[i]) continue; const an = Math.atan2(y - cy, x - cx), d = Math.hypot(x - cx, y - cy) / 28.5, e = 0.36 + g * 0.82 + 0.13 * Math.sin(an * 5 + 1) + 0.08 * Math.sin(an * 9 + 3) - d; if (e > 0) { const w = Math.sin(d * 26 - t * 2.2) * 0.5 + 0.5, c = w > 0.72 ? [196, 244, 238] : w > 0.4 ? [142, 212, 208] : [112, 186, 188]; mix(o, i, c, S.ice[i] ? (e > 0.05 ? 0.85 : 0.5) : 0.4); if (e < 0.045) mix(o, i, [246, 255, 255], 0.8); } }
      glow(o, cx, cy, 54, [10, 40, 42], 0.24 + 0.2 * g + 0.08 * Math.sin(t * 1.4)); wave(o, t, S.fall, 98, 119, [40, 40, 36], 0.4, -0.6, -7, 0.5); drips(o, t, [[111, 101, 119, 1.3, 0, 13, 0.3], [118, 101, 120, 1.7, 0.6, 15, 0.3], [123, 99, 121, 2.3, 1.1, 11, 0.3]], S.desk, [214, 250, 248]); star(o, 104, 58, 2, hump(mod(t, 5), 0.8), [255, 255, 255]); star(o, 128, 84, 2, hump(mod(t + 2.4, 6), 0.8), [255, 255, 255]);
      burn(S, o, t, 'a', 1, 2); lampG(o, t, 10, 104, 58, 2, 0.6); snow(o, t, 90, 8, S.win, 0.8, -4, 0.7); } };

  // 前緣再續：燈越來越小，最後熄掉；天上那個很淡的沙漏翻過來，雪又下起來
  CG.sp_rekindle = { sex: 1,
    prep(S) { const P = S.base, C = S.bg = wipe(S, (x, y) => y < 64 && !(x > 134 && x < 186)); const sky = []; for (let y = 0; y < 70; y++) { const L = []; for (let x = 60; x < 134; x++) if (y < 44) L.push(y * W + x); for (let x = 190; x < 262; x++) L.push(y * W + x); L.sort((a, b) => lum(P, a) - lum(P, b)); sky.push(L[L.length >> 1]); }
      S.hg = new Float32Array(N * 3); for (let y = 6; y < 66; y++) for (let x = 134; x < 188; x++) { const i = y * W + x, j = sky[y]; if ((y > 56 && lum(P, i) < lum(P, j) - 2) || y > (x < 142 ? 47.5 + (x - 134) * 0.25 : 49.5 + (x - 142) * 0.84)) continue; for (let k = 0; k < 3; k++) S.hg[i * 3 + k] = P[i * 4 + k] - P[j * 4 + k]; cp(C, i, P, y * W + (x < 160 && y < 40 ? 92 + ((x * 5) % 34) : 200 + ((x * 5) % 40))); if (y > 56) cp(C, i, P, i); }
      S.warm = maskOf(P, (x, y, r, g, b, l) => y > 108 && x > 120 && x < 196 && r > b + 14 && !(x > 166 && x < 190 && y > 112 && y < 122)); wickOf(S, 'a', [155, 118, 167, 131], 150); },
    draw(S, t, o) { o.set(S.bg); const s = since(S, t), c = onC(S, t)('out'), P = S.base, f = c >= 0 ? cl(1 - c / 0.35) * (0.6 + 0.4 * Math.sin(t * 40)) : cl(1 - s / 34, 0.34) * (0.9 + 0.1 * wob(t, 2)), a = Math.PI * (c >= 0 ? ease((c - 0.8) / 5.5) : 0), A = Math.cos(a), B = Math.sin(a), z = c >= 0 ? 1 + 0.9 * hump(c - 0.6, 7) : 1;
      for (let y = 2; y < 72; y++) for (let x = 126; x < 196; x++) { const X = Math.round(160 + (x - 160) * A + (y - 35) * B), Y = Math.round(35 - (x - 160) * B + (y - 35) * A), i = y * W + x, j = Y * W + X; if (Y < 6 || Y > 65 || X < 134 || X > 187) continue; if ((y > 57 && S.bg[i * 4] + S.bg[i * 4 + 1] > 150) || y > (x < 142 ? 47 + (x - 134) * 0.25 : 49 + (x - 142) * 0.84)) continue; for (let k = 0; k < 3; k++) o[i * 4 + k] += S.hg[j * 3 + k] * z; }
      for (let i = 100 * W; i < N; i++) if (S.warm[i] && f < 1) { const l = lum(P, i), q = dith(1 - f, i % W, (i / W) | 0, 6); mix(o, i, l > 140 ? [l * 0.86, l * 0.93, l * 0.98] : [l * 0.62, l * 0.76, l], q * 0.92); }
      const w = ((i) => i)(0); burn(S, o, t, 'a', Math.max(0.18, f), 1); if (c > 0.3) { for (let i = 0; i < N; i++) if (S.wk.a[i]) mix(o, i, [64, 74, 96], 1); if (c < 6) mist(o, c * 1.4 + 1, 161, 120, 26, 10, 5, 3, 0.55 * cl(1.4 - c / 4.5), [198, 206, 216], 0.6); } else { glow(o, 161, 126, 14 + f * 34, [92, 50, 14], 0.75 * f); star(o, 161, 122, 1, f, [255, 240, 190]); }
      if (c >= 0) { const q = ease(c / 1.2); shade(o, () => 1 - 0.1 * q); snow(o, t, Math.round(150 * ease((c - 0.6) / 4)), 7, null, 0.9); } else snow(o, t, 10, 7, null, 0.6); } };

  // 滿堂紅：到處是熱氣；喊「開動」滿屋子的杯子一起亮
  CG.sp_grand = { sex: 1,
    prep(S) { lanterns(S, [[48, 0, 14, 8, 23], [82, 11, 26, 5, 31], [149, 44, 52, 3, 56], [188, 42, 52, 4, 55], [236, 40, 51, 5, 54]]); S.top = maskOf(S.base, (x, y) => !inP([[146, 180], [138, 150], [150, 118], [170, 104], [184, 118], [178, 180]], x, y)); },
    CUP: [[192, 103], [78, 98], [36, 127], [42, 126], [98, 127], [148, 124], [181, 122], [262, 125], [276, 96], [286, 130], [242, 113], [205, 158], [225, 159], [160, 83], [150, 92], [172, 92], [216, 82], [96, 82], [120, 78], [131, 98], [57, 104], [302, 125]],
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('go'); swing(S, o, t, 1.3, 0.85); [[62, 118, 26, 22, 8], [259, 116, 26, 22, 8], [159, 106, 18, 16, 5], [160, 88, 16, 26, 6], [160, 76, 14, 30, 6], [52, 130, 16, 14, 3], [272, 130, 16, 14, 3], [105, 88, 14, 20, 4], [220, 88, 14, 24, 4]].forEach(([x, y, h, w, n], k) => { const f = S.top; steam(o, t, x, y, h, w, n, 7 + k * 9, 0.5); });
      if (c >= 0) { const a = hump(c, 1.6); shade(o, () => 1 + 0.12 * a); this.CUP.forEach(([x, y], k) => { star(o, x, y, k ? 3 : 5, hump(c - k * 0.012, 1.1), [255, 250, 214]); star(o, x, y, 2, c > 2 ? hump(mod(c + k * 0.83, 6.2), 0.6) * 0.8 : 0, [255, 246, 206]); }); if (c < 3.5) for (let k = 0; k < 26; k++) { const u = c - hs(k, 1) * 0.5; if (u < 0) continue; const x = 20 + hs(k, 2) * 290, y = 96 - u * (26 + hs(k, 3) * 20) + u * u * 9; dot(o, x + Math.sin(u * 4 + k) * 3, y, [255, 222, 130], cl(1 - u / 3)); } } } };

  // 御賜金匾：紅綢滑下去，四個字從第一個亮到最後一個
  CG.sp_emperor = {
    Q: [[97, 101], [191, 91], [197, 120], [122, 133], [104, 124]],
    prep(S) { const P = S.base; lanterns(S, [[86, 80, 88, 4, 90], [97, 78, 85, 3, 88], [111, 74, 84, 4, 87], [128, 72, 81, 4, 83], [201, 57, 69, 5, 74], [248, 47, 62, 7, 67]]); S.board = maskOf(P, (x, y) => inP(this.Q, x, y)); S.word = maskOf(P, (x, y, r, g, b, l) => inP([[108, 104], [188, 94], [192, 118], [112, 128]], x, y) && r > 150 && r > b + 50); S.silk = maskOf(P, (x, y, r, g, b) => rect(x, y, [[92, 118, 148, 160]]) && r > 120 && r > g + 60 && r > b + 60); S.sb = holeFill(P, grow(S.silk)); S.sn = maskOf(P, (x, y, r, g, b, l) => y > 124 && l > 110 && b > r - 10); S.sky = maskOf(P, (x, y, r, g, b) => x < 150 && y < 90 && b > r + 26); S.cl = wipe(S, (x, y) => S.sky[y * W + x]); S.win = maskOf(P, (x, y, r, g, b, l) => r > 210 && g > 160 && r > b + 60 && y < 104 && x > 100); },
    draw(S, t, o) { o.set(S.cl); const s = since(S, t), u = ease((s - 0.5) / 1.7); flash(o, S.win, [18, 12, 2], 0.35 * wob(t * 0.4, 1)); lay(o, S.cl, S.sb, S.silk, [88, 116, 154, 164], (x, y) => [x - Math.sin(t * 1.9 - y * 0.16) * 1.4 * cl((y - 122) / 26), y]);
      const g = s - 2.1; for (let y = 88; y < 134; y++) for (let x = 94; x < 200; x++) { const i = y * W + x; if (!S.board[i]) continue; if (S.word[i]) { const n = (x - 108) / 82 * 4, q = ease((g - n * 0.62) / 0.7), h = hump(g - n * 0.62, 1), v = 0.36 + 0.64 * q; mul(o, i, v, v, v); if (h > 0) add(o, i, [70, 62, 34], h); }
        const e = (x - 97) / 100 * 0.8 + (124 - y) / 40 * 0.35; if (u < 1 && e < 1.25 - u * 1.5 + 0.04 * Math.sin(y * 0.4 + t * 5)) { const w = Math.sin(x * 0.4 + 1.3 * Math.sin(x * 0.1 + 1) + (y - 110) * (x - 92) * 0.0011 + u * 6) + 0.25 * Math.sin(x * 0.93 + y * 0.05) - (y < 104 - (x - 97) * 0.106 ? 0.5 : 0), k = w > 0.72 ? [222, 70, 50] : w > -0.1 ? [194, 44, 38] : w > -0.8 ? [166, 32, 34] : [128, 22, 28]; const j = i * 4; o[j] = k[0]; o[j + 1] = k[1]; o[j + 2] = k[2]; } }
      const a = ease((g - 1) / 2.4) * (0.8 + 0.2 * Math.sin(t * 1.6)); if (a > 0) { glow(o, 148, 112, 46, [54, 38, 8], a * 0.4); for (let y = 128; y < 176; y++) for (let x = 80; x < 230; x++) { const i = y * W + x, d = Math.hypot((x - 150) / 70, (y - 138) / 34); if (S.sn[i] && d < 1) add(o, i, [40, 26, 0], dith((1 - d) * a, x, y)); } const w = mod(g - 4, 6) / 1.2; if (g > 4 && w < 1) for (let y = 92; y < 130; y++) for (let x = 104; x < 194; x++) { const i = y * W + x, d = Math.abs((x - 104) / 90 - w + (y - 92) * 0.003); if (S.word[i] && d < 0.07) add(o, i, [80, 76, 60], 1 - d / 0.07); } }
      swing(S, o, t, 1.4, 0.8); snow(o, t, 60, 9, null, 0.85); } };

  // 群仙赴宴：月光、海若的燈、爐子的煙；瑤光那一串偶爾閃一下
  CG.sp_legends = { sex: 1,
    prep(S) { S.sky = maskOf(S.base, (x, y, r, g, b) => y < 76 && b > r + 18); S.sn = maskOf(S.base, (x, y, r, g, b, l) => l > 150 && b >= r - 4 && (y < 82 || y > 112) && !rect(x, y, [[60, 60, 120, 180], [115, 78, 160, 180], [270, 70, 300, 120]])); S.warm = maskOf(S.base, (x, y, r, g, b) => y > 120 && r > b + 12); },
    draw(S, t, o) { o.set(S.base); const b = 0.5 + 0.5 * Math.sin(t * 0.9); glow(o, 206, 25, 52, [24, 32, 46], 0.34 + 0.12 * Math.sin(t * 0.7), S.sky); for (let k = 0; k < 20; k++) { const u = mod(t * 0.4 + hs(k, 1) * 7, 7), x = Math.floor(hs(k, 2) * 320), y = Math.floor(hs(k, 3) * 180), i = y * W + x; if (S.sn[i]) dot(o, x, y, [255, 255, 255], hump(u, 0.7)); } glow(o, 66, 150, 40 + b * 8, [80, 48, 12], 0.4 + 0.3 * b); glow(o, 66, 160, 90, [34, 20, 4], 0.3 + 0.2 * b, S.warm); mist(o, t, 157, 138, 46, 24, 9, 4, 0.55, [226, 228, 232], 1.2); steam(o, t, 94, 150, 16, 12, 3, 9, 0.35); steam(o, t, 231, 150, 16, 12, 3, 19, 0.35); steam(o, t, 180, 132, 14, 12, 3, 29, 0.35);
      star(o, 160, 84, 3, hump(mod(t, 4.4), 0.9), [255, 240, 180]); star(o, 159, 94, 2, hump(mod(t - 0.35, 4.4), 0.8), [255, 240, 180]); glow(o, 187, 104, 13, [16, 56, 66], 0.35 + 0.3 * Math.sin(t * 2)); for (let k = 0; k < 3; k++) { const v = mod(t * 0.13 + k / 3, 1); star(o, Math.round(130 + Math.sin(v * 6 + k * 2) * 12), Math.round(82 - v * 26), 1, Math.sin(v * Math.PI) * 0.8, [255, 246, 190]); } } };

  // 不打不相識：烤焦的魚冒黑煙，飄到甜姑那邊；圍裙輕輕晃
  CG.sp_rivals = {
    prep(S) { lanterns(S, [[82, 72, 80, 4, 84], [139, 70, 80, 4, 84], [303, 63, 75, 6, 81]]); S.ap = maskOf(S.base, (x, y, r, g, b, l) => rect(x, y, [[173, 110, 200, 146]]) && l > 168 && Math.abs(r - b) < 60); S.ab = holeFill(S.base, grow(S.ap)); },
    draw(S, t, o) { o.set(S.base); lay(o, S.base, S.ab, S.ap, [168, 110, 206, 149], (x, y) => [x - Math.sin(t * 1.8 - y * 0.1) * 1.5 * cl((y - 112) / 26), y]); swing(S, o, t, 1, 0.8);
      for (let i = 0; i < 16; i++) { const u = t * (0.17 + hs(i, 1) * 0.06) + hs(i, 2), v = mod(u, 1), z = i + Math.floor(u) * 13, X = Math.round(137 + v * v * 44 + (hs(z, 3) - 0.5) * 8 * v + Math.sin(v * 7 + z) * 2), Y = Math.round(88 - Math.sin(v * 2.1) * 24 + (hs(z, 4) - 0.5) * 5), r = 1.2 + v * 3.6, q = Math.sin(Math.min(1, v * 1.05 + 0.12) * Math.PI) * 0.75; for (let j = -4; j <= 4; j++) for (let e = -4; e <= 4; e++) { const d = Math.hypot(e, j) / r; if (d < 0.6 || (d < 1 && (X + e + Y + j) & 1)) dot(o, X + e, Y + j, [38, 34, 38], q * 0.5); } } spark(o, t, 136, 94, 6, 16, 3, 7, 0.5); steam(o, t, 138, 124, 16, 14, 3, 6, 0.3); steam(o, t, 180, 104, 12, 8, 3, 16, 0.35); } };

  // 雲上仙樓：雲從屋簷下飄過去，窗戶一扇一扇亮；最後琉璃燈全亮
  CG.sp_skyinn = {
    LAMP: [[67, 105, 0], [86, 104, 1], [106, 103, 0], [128, 101, 0], [163, 115, 0], [201, 96, 2], [234, 93, 1], [274, 89, 0], [319, 86, 1]],
    prep(S) { const P = S.base; S.win = maskOf(P, (x, y, r, g, b, l) => r > 200 && g > 140 && r > b + 60 && y < 126 && x > 60 && !rect(x, y, [[136, 88, 186, 106], [150, 104, 186, 144]]) && !this.LAMP.some(([a, c]) => Math.hypot(x - a, y - c) < 6)); S.cld = maskOf(P, (x, y, r, g, b, l) => l > 150 && b > r + 4 && (rect(x, y, [[70, 48, 130, 62], [54, 76, 106, 88]]) || (rect(x, y, [[254, 8, 320, 30]]) && l > 140))); S.cb = holeFill(P, grow(S.cld)); S.sky = maskOf(P, (x, y, r, g, b) => x < 120 && y < 110 && b > r + 26); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('glaze'), s = since(S, t); for (let i = 0; i < N; i++) if (S.win[i]) { const x = i % W, y = (i / W) | 0, f = y < 62 - (x - 100) * 0.17 ? 2 : y < 96 - (x - 60) * 0.13 ? 1 : 0, n = Math.floor((x + f * 13) / 29) * 3 + (2 - f), on = ease((s - 0.6 - ((n * 7) % 23) * 0.36) / 0.5); if (on < 1) { const v = 0.34 + 0.66 * on; mul(o, i, v * 0.92, v, Math.min(1.1, v * 1.25)); } else add(o, i, [18, 12, 2], 0.4 * wob(t * 0.4, n)); }
      lay(o, S.base, S.cb, S.cld, [46, 0, 320, 92], (x, y) => [x - Math.sin(t * 0.22 + (y > 70 ? 2 : y < 34 ? 4 : 0)) * 7, y]); fog(o, t, 44, 70, 0.5, 5, 2, null, [210, 222, 238]); fog(o, t, 72, 98, 0.46, 7, 5, null, [210, 222, 238]); this.LAMP.forEach(([x, y, k], n) => { const a = c >= 0 ? ease((c - n * 0.12) / 0.6) : 0, C = [[20, 84, 70], [92, 66, 12], [96, 40, 20]][k]; glow(o, x, y, 13 + a * 13, C, 0.22 + 0.12 * wob(t * 0.6, n) + a * 0.8); if (a) star(o, x, y, 3, a * (0.5 + 0.3 * Math.sin(t * 2 + n)), [255, 255, 236]); }); snow(o, t, 40, 6, null, 0.7); } };

  // 千錘百鍊：劍光、拳風、符火輪流來，一個收了另一個才起
  CG.sp_master = {
    prep(S) { const P = S.base; S.arc = maskOf(P, (x, y, r, g, b, l) => x > 124 && x < 159 && y > 76 && y < 134 && l > 150 && b > r - 12 && !(y < 104 && x < 153 && Math.abs(y - (101 - (x - 125) * 0.93)) < 2.4)); S.ring = maskOf(P, (x, y, r, g, b, l) => x > 214 && Math.abs(Math.hypot((x - 222.5) / 6, (y - 112.5) / 14.5) - 1) < 0.42); S.fl = maskOf(P, (x, y, r, g, b, l) => x > 253 && x < 270 && y > 74 && y < 105 && r > 190 && (r > b + 70 || l > 220) && Math.abs(x - 261.5) < 5.5); const B = S.bg = P.slice(), dark = (i) => lum(P, i) < 70; for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (grow1(S.arc, i) && !(dark(i) && !S.arc[i])) cp(B, i, P, y * W + 157 + ((x * 3 + y) % 8)); if (grow1(S.ring, i) && !dark(i)) cp(B, i, P, i + 16); }
      // 符火後面是窗子：從窗子另一格拿顏色
      for (let y = 72; y < 106; y++) for (let x = 254; x < 270; x++) if (grow1(S.fl, y * W + x)) cp(B, y * W + x, P, y * W + (y < 88 ? x + 24 : x - 14)); S.sn = maskOf(P, (x, y, r, g, b, l) => y > 128 && l > 140); S.win = maskOf(P, (x, y, r, g, b, l) => r > 210 && g > 160 && r > b + 60 && !(x > 252 && x < 270 && y > 72)); lanterns(S, [[111, 77, 90, 5, 94]]); },
    draw(S, t, o) { o.set(S.bg); const s = since(S, t), T = 10.5, u = mod(s, T); flash(o, S.win, [18, 12, 2], 0.35 * wob(t * 0.4, 1)); lampG(o, t, 111, 84, 40, 2, 0.6);
      // 劍光：從上往下劃，再從頭淡掉
      if (u < 3) { const h = u / 0.45, f = (u - 0.9) / 1.4; for (let y = 76; y < 134; y++) for (let x = 124; x < 160; x++) { const i = y * W + x, q = (y - 78) / 52; if (S.arc[i] && q < h && (u < 0.9 || q > f - 0.25 + bay(x, y) * 0.5)) { cp(o, i, S.base, i); if (h - q < 0.3) mix(o, i, [255, 255, 255], 0.8); } } if (u < 0.5) star(o, 151, 78, 6, 1 - u * 2); if (u > 0.35 && u < 1.8) for (let k = 0; k < 16; k++) { const v = u - 0.35 - hs(k, 1) * 0.2, x = 130 + hs(k, 2) * 12 + v * (hs(k, 3) - 0.2) * 34, y = 136 - v * 34 * hs(k, 4) + v * v * 40; if (v > 0 && y < 150) dot(o, x, y, [246, 250, 255], 1 - v * 0.6); } }
      // 拳風：一圈往前推，雪往兩邊散
      const p = u - 3.4; if (p > 0 && p < 3) { for (let n = 0; n < 2; n++) { const v = p - n * 0.24; if (v < 0 || v > 1.7) continue; const X = 208 + v * 34, R = 5 + v * 15, a = cl(1.4 - v); for (let k = 0; k < 90; k++) { const an = k / 90 * 6.283; if (hs(k, 9) < (v - 0.6) * 0.8) continue; dot(o, X + Math.cos(an) * R * 0.42, 112 + Math.sin(an) * R, [240, 246, 252], a); dot(o, X + 1 + Math.cos(an) * R * 0.42, 112 + Math.sin(an) * R, [206, 222, 240], a * 0.7); } } for (let k = 0; k < 40; k++) { const v = p - 0.1 - hs(k, 1) * 0.35; if (v < 0) continue; const x = 206 + hs(k, 2) * 14 + v * (20 + hs(k, 3) * 44), y = 152 + (hs(k, 4) - 0.5) * 20 - Math.sin(Math.min(1, v / 1.1) * Math.PI) * (6 + hs(k, 5) * 20); if (v < 1.2) dot(o, x, y, [250, 252, 255], 1.2 - v); } if (p < 0.12) S.shake = 1; }
      // 符火：平常一小撮，輪到的時候往上竄過牆頭
      const f = u - 6.9, z = f > 0 && f < 3.2 ? Math.min(ease(f / 0.4), 1 - ease((f - 1.9) / 1.2)) : 0; fire(o, S.base, S.bg, S.fl, [254, 60, 270, 106], 105, t, 0.4 + z * 1.0, 2); if (z > 0) { for (let k = 0; k < 60; k++) { const v = mod(hs(k, 1) + t * (0.9 + hs(k, 2) * 0.6), 1), x = 262 + (hs(k, 3) - 0.5) * 9 * (1 - v) + Math.sin(v * 9 + k + t * 4) * 2.4, y = 96 - v * 66 * z; dot(o, x, y, v < 0.25 ? [255, 250, 210] : v < 0.55 ? [255, 196, 84] : [232, 96, 42], (1 - v) * 1.2); dot(o, x + 1, y, v < 0.4 ? [255, 214, 110] : [214, 78, 36], (1 - v) * 0.8); } spark(o, t, 262, 84, 12, 70, 14, 5, 0.6); glow(o, 262, 86, 62, [96, 46, 10], z * (0.65 + 0.2 * wob(t * 2, 3))); for (let y = 128; y < 172; y++) for (let x = 210; x < 312; x++) { const i = y * W + x, d = Math.hypot((x - 262) / 50, (y - 140) / 30); if (S.sn[i] && d < 1) add(o, i, [44, 20, 0], dith((1 - d) * z, x, y)); } } else glow(o, 262, 92, 18, [60, 30, 6], 0.3 + 0.2 * wob(t, 2)); mist(o, t, 88, 88, 30, 16, 4, 6, 0.3, [240, 236, 226], 1); } };

  // 富甲一方：明天早上的粥鍋；天慢慢亮，圖的四邊淡淡的，是心裡想的畫面
  CG.sp_rich = {
    prep(S) { lanterns(S, [[66, 57, 76, 6, 86], [90, 53, 72, 6, 75], [113, 47, 68, 7, 74], [288, 12, 41, 10, 55]]); S.sky = maskOf(S.base, (x, y, r, g, b, l) => x < 86 && y < 84 && l > 148 && !(x > 76 && y > 60)); wickOf(S, 'a', [170, 154, 190, 177], 120); S.under = win(S, [[172, 143, 208, 154]], (r, g, b) => r > 170 && r > b + 60); S.win = maskOf(S.base, (x, y, r, g, b, l) => r > 210 && g > 150 && r > b + 60 && !rect(x, y, [[160, 140, 214, 180]])); },
    draw(S, t, o) { o.set(S.base); const s = since(S, t), d = ease(s / 22); shade(o, () => 0.86 + 0.14 * d); turn(o, S.sky, d, (x, y) => y > 34 ? [255, 236, 190] : [198, 216, 226], 0.7); if (d < 1) flash(o, S.sky, [-40, -34, -14], 1 - d); flash(o, S.win, [16, 10, 0], 0.4 * wob(t * 0.4, 2)); burn(S, o, t, 'a', 1.08, 1); flash(o, S.under, [40, 20, 2], wob(t * 1.3, 4)); lampG(o, t, 184, 160, 40, 1, 0.6); swing(S, o, t, 1.5, 0.6); mist(o, t, 188, 130, 74, 40, 15, 3, 0.62, [250, 246, 238], 1.7); mist(o, t, 198, 128, 50, 30, 8, 13, 0.5, [250, 246, 238], 1.3); [[78, 118], [100, 119], [125, 116], [147, 118], [41, 121]].forEach(([x, y], k) => breath(o, t, x, y, 1, 4.3 + k * 0.5, k * 1.3));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, W - 1 - x, (y) * 1.25, (H - 1 - y) * 1.25) + Math.sin(x * 0.05 + t * 0.4) * 2.5 + Math.sin(y * 0.08 - t * 0.3) * 2.5; if (e < 34) { const q = dith(cl((34 - e) / 38), x, y, 6); if (q > 0) mix(o, y * W + x, [244, 234, 214], q * 0.86); } } } };

  // 一盞孤燈：火很小；「人就會來的」火苗往上長一點
  CG.sp_lonely = {
    prep(S) { wickOf(S, 'a', [241, 118, 251, 128], 140); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('come'), a = c >= 0 ? ease(c / 2.2) : 0; shade(o, (x, y) => { const d = Math.hypot(x - 246, (y - 124) * 1.25) / (92 + a * 90); return 0.74 + 0.1 * a + cl(1.1 - d) * 0.3; }); burn(S, o, t, 'a', 0.95 + a * 0.75, 1); lampG(o, t, 246, 121, 40 + a * 46, 1, 0.55 + 0.35 * a); if (a) glow(o, 246, 121, 130, [34, 18, 5], a * 0.55); motes(o, t, 200, 60, 300, 120, 7, [255, 206, 130], 3); } };

  // 明年再來：天慢慢亮，冰柱滴水，兩個人說話吐白氣
  CG.sp_again = { sex: 1,
    prep(S) { S.sky = maskOf(S.base, (x, y, r, g, b, l) => x < 56 && y < 74 && !(x > 26 && y > 10 && y < 36 && r > b + 14) && (b > r + 10 || (r > 170 && y > 50)) && !(l > 170 && y < 16)); S.in = maskOf(S.base, (x, y, r, g, b, l) => rect(x, y, [[146, 44, 204, 152]]) && r > 150 && g > 70 && r > b + 60 && !(y < 110 && x > 176 && l > 150)); S.gr = maskOf(S.base, (x, y, r, g, b, l) => l > 150 && y > 90); },
    draw(S, t, o) { o.set(S.base); const s = since(S, t), d = ease(s / 24); shade(o, (x) => 0.86 + 0.14 * d); turn(o, S.sky, d, (x, y) => y < 22 ? [122, 154, 190] : y < 44 ? [188, 196, 196] : [252, 226, 160], 0.88); if (d < 1) flash(o, S.sky, [-26, -20, -6], 1 - d); if (d > 0.3) for (let y = 92; y < 180; y++) for (let x = 0; x < 300; x++) { const i = y * W + x; if (S.gr[i]) add(o, i, [22, 14, -4], dith((d - 0.3) * cl(1.1 - x / 320), x, y)); }
      glow(o, 170, 120, 60, [50, 24, 6], 0.25 + 0.25 * wob(t * 0.7, 2), S.in); flash(o, S.in, [26, 12, 0], 0.4 * wob(t * 0.8, 1)); drips(o, t, [[38, 34, 150, 3.7, 0], [75, 32, 153, 3.1, 1.4], [84, 31, 154, 4.3, 0.3], [241, 28, 150, 3.5, 2.2], [296, 30, 156, 2.9, 1], [47, 34, 158, 5.1, 3]], S.gr); breath(o, t, 143, 82, 1, 4.4, 0); breath(o, t, 175, 77, -1, 4.4, 2.2); star(o, 75, 27, 2, hump(mod(t, 5), 0.6) * d); star(o, 241, 24, 2, hump(mod(t + 2, 6), 0.6) * d); } };

  // 萬象歸一：蠟燭越燒越短，換一根又燒；窗外慢慢變淺；每翻一頁桌上亮一下
  CG.sp_collect2 = {
    prep(S) { const P = S.base; S.can = maskOf(P, (x, y, r, g, b, l) => x > 101 && x < 111 && y > 82 && y < 102 && l > 128 && r > b + 6); S.cb = holeFill(P, grow(S.can)); S.win = win(S, [[256, 0, 320, 52]], (r, g, b, l) => b > r + 10); S.cl = wipe(S, (x, y) => S.win[y * W + x]); S.book = maskOf(P, (x, y, r, g, b, l) => inP([[134, 106], [160, 102], [193, 106], [192, 118], [126, 118]], x, y) && l > 120); S.warm = maskOf(P, (x, y, r, g, b) => r > b + 20 && x < 250); },
    draw(S, t, o) { o.set(S.cl); const on = onC(S, t), s = since(S, t), d = ease(s / 28), n = on('new'), q = n >= 0 ? cl(n / 16) * 5 : cl(s / 15) * 7, k = Math.round(q), dead = n >= 0 && n < 0.45;
      for (let y = 80; y < 103; y++) for (let x = 100; x < 112; x++) { const i = y * W + x; if (S.can[i]) cp(o, i, S.cb, i); } for (let y = 80; y < 102; y++) for (let x = 100; x < 112; x++) { const fl = y - k < 92, w = fl ? Math.round(Math.sin(t * 8 + y * 0.6) * 0.8 * cl((92 + k - y) / 7)) : 0, Y = y - k, j = Y * W + x - w; if (Y >= 80 && S.can[j] && !(dead && fl)) cp(o, y * W + x, S.base, j); }
      lampG(o, t, 106, 88 + k, 62, 1, dead ? 0 : 0.55, WARM6, S.warm); turn(o, S.win, d, (x, y) => y < 24 ? [150, 178, 208] : [206, 212, 214], 0.8); snow(o, t, 70, 8, S.win, 0.7, -4, 0.7); if (d > 0.4) glow(o, 262, 60, 70, [22, 26, 32], (d - 0.4) * 0.8);
      const P = ['p1', 'p2', 'p3', 'p4'].map(on).filter((c) => c >= 0), c = P.length ? Math.min(...P) : -1, tp = c >= 0 && c < 2.6 ? c : mod(s, 5.2) < 1 && c > 2.6 ? mod(s, 5.2) : -1; if (tp >= 0) { const v = cl(tp / 0.7); if (v < 1) { const x = 160 + Math.cos(v * Math.PI) * 28, h = Math.sin(v * Math.PI) * 11; for (let j = 0; j <= 12; j++) for (let e = 0; e < 13; e += 1) { const u = j / 12, X = 160 + (x - 160) * u, Y = 104 + e * 0.95 - h * u + Math.abs(X - 160) * 0.04; dot(o, X, Y, e % 3 === 1 && j > 2 ? [206, 190, 158] : [244, 232, 204]); } } const a = hump(tp - 0.3, 1.8); if (a > 0) { flash(o, S.book, [24, 22, 14], a); glow(o, 160, 112, 56, [58, 38, 12], a * 0.7); } } } };

  // 群魔盡伏：殼上的雪滑下來，鏡子閃一下，羽毛輕輕晃；問「不會再動吧」殼真的響一聲
  CG.sp_hidden = {
    prep(S) { const P = S.base; S.fe = maskOf(P, (x, y, r, g, b, l) => x > 252 && x < 313 && y > 100 && y < 162 && !(y < 126 && r > 150 && g > 135) && !(l > 128 && b > r + 4 && y > 122) && !(y > 118 && y < 139 && Math.abs(r - g) < 12 && Math.abs(g - b) < 26 && l < 96 && l > 58 && !(g > r + 10))); S.fb = holeFill(P, grow(S.fe)); S.cap = maskOf(P, (x, y, r, g, b, l) => inP([[150, 108], [170, 111], [188, 122], [188, 134], [150, 134]], x, y) && l > 118 && b > r); S.kb = holeFill(P, grow(S.cap)); S.win = maskOf(P, (x, y, r, g, b, l) => r > 210 && g > 160 && r > b + 60); lanterns(S, [[111, 77, 90, 5, 94]]); S.shell = maskOf(P, (x, y, r, g, b, l) => inP([[106, 142], [128, 118], [150, 109], [170, 111], [200, 142], [180, 164], [130, 164]], x, y)); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('crack'), s = since(S, t), P = S.base; flash(o, S.win, [18, 12, 2], 0.35 * wob(t * 0.4, 1)); swing(S, o, t, 1.3, 0.9);
      lay(o, P, S.fb, S.fe, [246, 98, 318, 160], (x, y) => [x - Math.sin(t * 1.5 + x * 0.05) * 2.2 * Math.pow(cl((160 - y) / 58), 1.4), y]);
      // 右半邊那塊雪：先慢慢往下溜，掉到地上散開
      const u = s - 2.6, dy = u < 0 ? 0 : u < 1.1 ? u * u * 5 : 6 + (u - 1.1) * (u - 1.1) * 90; if (u > 0) { for (let y = 104; y < 140; y++) for (let x = 146; x < 192; x++) { const i = y * W + x; if (S.cap[i]) cp(o, i, S.kb, i); } if (dy < 46) for (let y = 104; y < 178; y++) for (let x = 146; x < 214; x++) { const Y = Math.round(y - dy), X = Math.round(x - dy * 0.42); if (Y >= 104 && X >= 146 && X < 192 && S.cap[Y * W + X]) cp(o, y * W + x, P, Y * W + X); } const v = u - 1.85; if (v > 0 && v < 2.4) mist(o, v * 2.4 + 1, 190, 166, 18, 60, 10, 4, 0.75 * (1 - v / 2.4), [238, 244, 252], 1.4); if (v > 0) for (let k = 0; k < 34; k++) { const x = 172 + hs(k, 1) * 34, y = 163 + hs(k, 2) * 5; dot(o, x, y, k % 3 ? [232, 240, 250] : [206, 220, 238]); } }
      if (c >= 0 && c < 1.5) { const j = c < 0.55 ? Math.round(Math.sin(c * 60) * 1.4) : 0; if (j) for (let y = 108; y < 166; y++) for (let x = 104; x < 204; x++) { const i = y * W + x; if (S.shell[i] && !(u > 0 && S.cap[i])) { const J = i - j; if (S.shell[J] && !S.cap[J]) cp(o, i, P, J); } } if (c < 0.1) S.shake = 2; for (let k = 0; k < 22; k++) { const v = c - hs(k, 6) * 0.25, x = 114 + hs(k, 7) * 80 + v * (hs(k, 8) - 0.5) * 20, y = 120 + hs(k, 9) * 20 + v * v * 46 - v * 14; if (v > 0 && y < 170) dot(o, x, y, [236, 244, 252], 1.2 - v); } }
      star(o, 222, 120, 4, hump(mod(t, 5.3), 0.9), [255, 255, 255]); star(o, 214, 132, 2, hump(mod(t - 0.4, 5.3), 0.8), [226, 244, 255]); for (let k = 0; k < 5; k++) star(o, 226 + k * 6, 148 + (k % 3) * 4, 1, hump(mod(t + k * 1.1, 6), 0.6), [255, 240, 180]); } };

  // 雷息之後：雲散開，月光先照到招牌，再照到天上那座城；最後雲慢慢合起來
  CG.sp_bell = {
    prep(S) { const P = S.base; S.sky = flood(P, [[20, 20], [70, 40], [20, 90], [120, 10], [60, 80], [180, 4], [10, 110], [70, 18], [70, 60], [50, 50], [100, 56]], (x, y, r, g, b, l) => y < 122 && !(r > b + 14 && l < 150) && x < 236); lanterns(S, [[103, 101, 109, 3, 112], [117, 98, 106, 3, 109], [133, 94, 103, 4, 106], [153, 89, 99, 4, 103], [250, 66, 82, 7, 87]]);
      // 雲還沒散的天：洞裡面用左下那一片雲補
      const B = S.shut = P.slice(); for (let y = 8; y < 92; y++) for (let x = 14; x < 128; x++) { const i = y * W + x; if (!S.sky[i]) continue; const q = (y - 48) * 0.16 + (vn(x / 13, y / 9, 3) - 0.5) * 5 + Math.sin(x * 0.045 + 1) * 1.4, n = 0.5 + 0.5 * Math.sin(q) * 0.7 + (vn(x / 6, y / 4, 8) - 0.5) * 0.5, c = [[36, 50, 74], [46, 63, 88], [58, 78, 104], [74, 98, 124]][cl(Math.floor(n * 4 + (bay(x, y) - 0.5) * 0.7), 0, 3)]; if (Math.hypot((x - 71) / 52, (y - 49) / 38) < 1 + (vn(x / 8, y / 6, 6) - 0.5) * 0.36) dot(B, x, y, c); }
      S.sign = maskOf(P, (x, y, r, g, b, l) => inP([[159, 80], [221, 64], [223, 84], [160, 96]], x, y)); S.city = maskOf(P, (x, y, r, g, b, l) => S.sky[y * W + x] && rect(x, y, [[36, 44, 96, 84]]) && l > 88); S.sn = maskOf(P, (x, y, r, g, b, l) => y > 126 && l > 128 && b >= r - 10); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('close'), s = since(S, t), z = c < 0 ? ease((s - 0.4) / 5) : 1 - ease(c / 6), lit = c < 0 ? ease((s - 1.4) / 2.2) : 1 - ease((c - 1) / 4), far = c < 0 ? ease((s - 4) / 2.6) : 1 - ease(c / 3);
      for (let y = 8; y < 92; y++) for (let x = 14; x < 128; x++) { const i = y * W + x, d = Math.hypot((x - 72 - Math.sin(t * 0.3) * 2) / 62, (y - 48) / 44) + (vn(x / 11 + t * 0.12, y / 7, 5) - 0.5) * 0.5; if (S.sky[i] && d > z * 1.45 - 0.2 + (bay(x, y) - 0.5) * 0.16) cp(o, i, S.shut, i); }
      fog(o, t, 60, 122, 0.4, 4, 3, S.sky, [150, 168, 194]); if (lit > 0) { const g = lit * (0.85 + 0.15 * Math.sin(t)); glow(o, 72, 41, 52, [26, 34, 46], g * 0.6, S.sky); flash(o, S.sign, [34, 38, 40], g * 0.8); for (let y = 126; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (S.sn[i]) add(o, i, [14, 20, 28], dith(g * 0.7 * cl(1.2 - x / 300), x, y)); } } if (far > 0) { flash(o, S.city, [40, 46, 52], far * (0.6 + 0.2 * Math.sin(t * 1.2))); star(o, 88, 48, 2, far * hump(mod(t, 4.5), 1), [220, 240, 255]); star(o, 56, 55, 2, far * hump(mod(t + 2, 5.5), 1), [220, 240, 255]); } if (lit < 1) shade(o, (x, y) => S.sky[y * W + x] || y < 60 ? 1 : 0.9 + 0.1 * lit); swing(S, o, t, 1.3, 0.8); } };
  // ---------- 拾光的兩條出遊（v238；走位在 ui-08.js 的 [v237play] 最後面） ----------
  // 雪夜的山腰：雪一直下；縫裡的金光一亮一暗，照在腳邊的雪地上，金色的細光往外飄；燈籠跟著閃；說到聽得到呼吸，兩個人嘴邊吐出白氣
  CG.out_shiguang1 = { sex: 1,
    prep(S) { const face = S.f ? [[144, 54, 168, 78], [172, 54, 192, 80]] : [[142, 42, 166, 68], [174, 60, 196, 80]];
      S.gold = flood(S.base, [[227, 60], [232, 80], [234, 95], [228, 115], [226, 135], [231, 88]], (x, y, r, g, b, l) => x > 212 && x < 252 && y > 28 && y < 150 && l > 186 && r > b + 60);
      S.edge = maskOf(S.base, (x, y, r, g, b, l) => x > 208 && x < 256 && y > 22 && y < 152 && !S.gold[y * W + x] && r > b + 34);
      S.gnd = maskOf(S.base, (x, y, r, g, b, l) => y > 138 && l > 120); S.sky = maskOf(S.base, (x, y, r, g, b, l) => y < 100 && x < 196 && b > r + 14 && l < 92); S.nf = maskOf(S.base, (x, y) => !rect(x, y, face));
      S.town = maskOf(S.base, (x, y, r, g, b, l) => x < 124 && y > 96 && y < 140 && r > b + 20 && l > 90); },
    draw(S, t, o) { o.set(S.base); const c = onC(S, t)('breath'), p = 0.5 + 0.5 * Math.sin(t * 1.15), q = 0.5 + 0.5 * Math.sin(t * 2.7 + 1);
      fog(o, t, 34, 60, 1.2, 2.2, 5, S.sky, [44, 56, 84]);
      for (let i = 0; i < N; i++) { if (S.gold[i]) { const x = i % W, y = (i / W) | 0, v = 0.5 + 0.5 * Math.sin(y * 0.12 - t * 2.1 + x * 0.05); add(o, i, [16, 28, 74], dith(v * (0.35 + 0.5 * p), x, y, 5)); } else if (S.edge[i]) add(o, i, [46, 34, 12], dith(0.2 + 0.7 * p, i % W, (i / W) | 0, 5)); }
      glow(o, 230, 88, 62, [40, 28, 8], 0.25 + 0.45 * p); glow(o, 222, 152, 48, [44, 26, 0], 0.15 + 0.5 * p, S.gnd); lampG(o, t, S.f ? 211 : 210, 132, 34, 1, 0.6);
      for (let i = 0; i < N; i++) if (S.town[i]) add(o, i, [50, 34, 10], 0.5 * wob(t * 0.5 + (i % W) * 0.4, 3));
      // 從縫裡往外飄的細光
      for (let k = 0; k < 16; k++) { const u = t * (0.1 + hs(k, 41) * 0.07) + hs(k, 42), v = mod(u, 1), z = k + Math.floor(u) * 19, y0 = 52 + hs(z, 43) * 88; dot(o, 230 + (hs(z, 44) - 0.6) * 46 * v + Math.sin(t * 0.9 + k) * 2, y0 - v * 26, v < 0.5 ? [255, 244, 190] : [255, 214, 120], Math.sin(v * Math.PI) * 0.9); }
      snow(o, t, 110, 3, S.nf, 0.9, -5, 0.8); clump(o, t, [[276, 30, 98, 9.5, 2.5], [300, 44, 104, 13, 7]]);
      const a = c >= 0 ? 1.25 : 0.5, P = S.f ? [[154, 71, 1], [180, 75, -1]] : [[157, 63, 1], [181, 76, -1]]; P.forEach(([x, y, d], k) => breath(o, c >= 0 ? c : t, x, y, d, c >= 0 ? 3.4 : 5.6, k * -1.7 + (c >= 0 ? 0 : 1), a)); if (c >= 0) glow(o, 168, 92, 40, [30, 18, 6], 0.5 * ease(c / 1.5)); } };

  // 雪停以後的店門口：門裡的紅燈籠輕輕晃，窗紙一明一暗；敲門的那兩下；說「我回來了」的時候門裡的光亮起來，照到雪地上
  CG.out_shiguang2 = { sex: 1,
    prep(S) { lanterns(S, [[187, 31, 42, 6, 46]]); S.win = maskOf(S.base, (x, y, r, g, b, l) => (x < 84 || x > 296) && y < 64 && r > b + 30 && l > 130); S.gnd = maskOf(S.base, (x, y, r, g, b, l) => y > 142 && l > 70 && !(y < 157 && x > 98 + Math.max(0, y - 149) && x < 133 - Math.max(0, y - 148) * 0.8)); S.hall = maskOf(S.base, (x, y) => x > 150 && x < 238 && y > 24 && y < 152); S.yard = maskOf(S.base, (x, y, r, g, b, l) => x < 90 || x > 238); },
    draw(S, t, o) { o.set(S.base); const on = onC(S, t), k = on('knock'), h = on('home'), l = on('laugh'), a = h >= 0 ? ease(h / 1.6) : 0, f = wob(t * 0.6, 2);
      for (let i = 0; i < N; i++) if (S.win[i]) add(o, i, [34, 26, 8], dith(0.15 + 0.6 * wob(t * 0.4 + (i % W > 160 ? 3 : 0), 1), i % W, (i / W) | 0, 5));
      swing(S, o, t, 1.3, 1, 1.2); glow(o, 190, 70, 70, [40, 24, 8], 0.12 + 0.2 * f + 0.55 * a, S.hall); glow(o, 160, 166, 92, [44, 28, 4], 0.08 + 0.22 * f + 0.7 * a, S.gnd);
      motes(o, t, 156, 30, 78, 100, 10, [255, 226, 170], 3); clump(o, t, [[92, 0, 128, 11, 4], [262, 0, 150, 15, 9.5], [22, 62, 118, 13, 0.5]], S.yard);
      // 敲在門板上的兩下
      if (k >= 0) for (const d of [0.1, 0.52]) { const v = (k - d) / 0.42; if (v <= 0 || v >= 1) continue; const r = 3 + v * 6, a = Math.min(1, (1 - v) * 1.8); for (const g of [-1.75, -1.05, -0.35, 0.35, 1.05]) for (let j = 0; j < 4; j++) dot(o, 140 + Math.cos(g) * (r + j), 72 + Math.sin(g) * (r + j), [255, 246, 214], a); glow(o, 140, 73, 12, [90, 50, 30], (1 - v) * 0.8); }
      breath(o, t, 126, 65, 1, 5.2, 1.4, 0.55); breath(o, h, 126, 65, 1, 90, 0, h >= 0 ? 1.1 : 0);
      if (l >= 0) for (let j = 0; j < 9; j++) { const v = cl((l - j * 0.13) / 1.9); if (v > 0 && v < 1) dot(o, 112 + (hs(j, 51) - 0.5) * 46 + Math.sin(v * 5 + j) * 3, 60 + hs(j, 52) * 26 - v * 22, [255, 232, 160], Math.sin(v * Math.PI)); } } };
  function grow1(m, i) { return m[i] || m[i - 1] || m[i + 1] || m[i - W] || m[i + W]; }
}

// ===== [v236outbg] 戀人結局最後一起出遊的 22 個地方：小人演的背景和會動的東西 =====
// 用途：作者 2026-12-29「全部一起裝」。走位在 ui-08.js 的 [v236out]，CG 的特效在上面的 [v236cgfx]，台詞在 story-03.js 的 LOVE_PLACE
//  ・place(代號, 地名, 畫背景, { deco 借哪一層會動的東西, back(g, 秒) 畫在人後面, front(g, 秒) 畫在人前面 })：大多拿祕境那一層或桃溪村內的圖來改（白天夜裡、多一條石階、多一座台子）
//  ・出遊是「那個雪夜之後」的事，圖上也沒有下雪，所以這 22 個地方固定畫成春天的晴天，不看年底那天的季節和天氣（劍心崖的雪是自己畫的）
//  ・on('記號')：走位設了這個記號（Stage140.mark）以後過了幾秒，沒有就是 -1，背景和道具照著變
(() => {
  const on = (k) => Stage140.since(k), B = () => window.BG43, sin = Math.sin, R0 = Math.round, PI = Math.PI, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ease = (u) => { u = cl(u); return u * u * (3 - 2 * u); }, mod = (a, b) => ((a % b) + b) % b;
  const hs = (i, k) => { const v = sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), w, h); };
  const al = (g, a, f) => { if (a <= 0.01) return; const a0 = g.globalAlpha; g.globalAlpha = a0 * Math.min(1, a); try { f(); } finally { g.globalAlpha = a0; } };
  const glow = (g, x, y, r, c, a) => B().ditherGlow(g, x, y, r, c, a);
  const line = (g, x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) rr(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, 1, c); };
  const ent = (id) => Stage140.S.ents.find((e) => e.id === id && !e.gone);
  const at = (id) => { const e = ent(id); return e ? { e, x: R0(e.x + (e.dx || 0)), y: R0(e.y + (e.dy || 0)), f: e.face === -1 ? -1 : 1, low: e.pose === 'kneel' ? 3 : e.pose === 'floor' ? 6 : e.pose === 'sit' ? 2 : 0 } : null; };
  // 走過的地方留下腳印
  const prints = (g, C, ids) => { if (on('prints') < 0) return; const STEP = Stage140.S.marks.steps ||= []; for (const id of ids) { const e = ent(id); if (!e || !e.moving) continue; const L = STEP.filter((s) => s.id === id), q = L[L.length - 1]; if (!q || Math.hypot(q.x - e.x, q.y - e.y) >= 6) STEP.push({ id, x: e.x, y: e.y, k: L.length % 2 }); } for (const s of STEP) { const c = C[s.id] || C.all; rr(g, s.x - 1, s.y - (s.k ? 1 : 0), 2, 1, c[0]); rr(g, s.x - 1, s.y - (s.k ? 1 : 0) + 1, 2, 1, c[1]); } };
  // ---------- 背景 ----------
  const px = (g, f) => { const im = g.getImageData(0, 0, 320, 180), d = im.data; for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { const i = (y * 320 + x) * 4, r = f(x, y, d[i], d[i + 1], d[i + 2]); if (r) { d[i] = r[0]; d[i + 1] = r[1]; d[i + 2] = r[2]; d[i + 3] = 255; } } g.putImageData(im, 0, 0); };
  const band = (y0, y1, C) => { const L = C.map(hex), n = L.length - 1; return (x, y) => L[cl(Math.floor((y - y0) / (y1 - y0) * n + bay(x, y)), 0, n)]; };   // 一階一階的天色
  const floorOf = (g, id) => g.drawImage(Explore.bgFor(id).c, 0, 0);
  const tone = (k, a, gray = 0) => (r, g, b) => { const l = r * 0.3 + g * 0.59 + b * 0.11; return [(r + (l - r) * gray) * k[0] + a[0], (g + (l - g) * gray) * k[1] + a[1], (b + (l - b) * gray) * k[2] + a[2]]; };
  const cv = (w = 320, h = 180) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return g; };
  const LAY = {}, layer = (k, f) => { if (!LAY[k]) { const g = cv(); f(g); LAY[k] = g.canvas; } return LAY[k]; };   // 另外畫好的一張（點亮以後、天亮以後）
  // 橫著飄的霧：先畫好一條可以接起來的，再左右移
  const FOG = {}, fog = (g, t, y0, y1, c, a, sp, k = 0) => { const key = [y0, y1, c, k].join(); let F = FOG[key]; if (!F) { const q = cv(320, y1 - y0), im = q.createImageData(320, y1 - y0), C = hex(c), w = PI * 2 / 320; for (let y = 0; y < y1 - y0; y++) for (let x = 0; x < 320; x++) { const e = sin(PI * (y + 0.5) / (y1 - y0)), n = 0.5 + 0.22 * sin(x * w * (2 + k % 2) + y * 0.34 + k) + 0.2 * sin(x * w * 4 - y * 0.27 + k * 2.3) + 0.14 * sin(y * 0.7 + x * w * 3 + k), i = (y * 320 + x) * 4; im.data.set([...C, n * e * 1.15 > bay(x, y) ? 255 : 0], i); } q.putImageData(im, 0, 0); F = FOG[key] = q.canvas; } const X = mod(Math.round(t * sp), 320); al(g, a, () => { g.drawImage(F, X, y0); g.drawImage(F, X - 320, y0); }); };
  const smoke = (g, x, y, t, n, h, w, c = '#e8ecec', a = 0.5) => { for (let i = 0; i < n; i++) { const v = mod(hs(i, 3) + t * (0.28 + hs(i, 4) * 0.14), 1), X = x + sin(v * 6 + i * 2) * w * (0.3 + v), s = v < 0.4 ? 1 : 2; al(g, a * sin(PI * Math.min(1, v * 1.2 + 0.05)), () => rr(g, X, y - v * h, s, s, c)); } };
  const place = (id, name, paint, live = {}) => {   // live.map：天色、站在橋面上這類設定；live.spot：這個地方的站位（v238）
    Village141.paint(id, name, paint); Stage140.MAP[id] = Object.assign({ sky: { season: 0, wx: 'sunny' } }, live.map); if (live.spot) Stage140.SPOT[id] = live.spot;
    Village141.live[id] = { back(g, t) { if (live.deco && Explore.deco[live.deco]) { const F = Far180.FAR, f = F[live.deco]; g.save(); try { delete F[live.deco]; Explore.deco[live.deco](g, t); } catch (e) { Dbg.err(e, 'v236outbg'); } finally { if (f) F[live.deco] = f; g.restore(); } } if (live.back) live.back(g, t); }, front(g, t) { if (live.front) live.front(g, t); } };
  };
  // ---------- 小道具 ----------
  const FLM = [['..1..', '.121.', '.121.', '12321', '12321', '.232.'], ['.1...', '.12..', '.121.', '12321', '12321', '.232.'], ['...1.', '..21.', '.121.', '12321', '12321', '.232.']], FLC = { 1: '#e8601a', 2: '#ffb040', 3: '#fff0a0' };
  const flame = (g, x, y, t, s = 0) => { const F = FLM[Math.floor(t * 7 + s) % 3]; F.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] !== '.') rr(g, x - 2 + i, y - 5 + j, 1, 1, FLC[r[i]]); }); };
  const torch = (g, id, t, up) => { const p = at(id); if (!p) return; const x = p.x + p.f * 6, y = p.y - (up ? 13 : 8) + p.low; rr(g, x, y - 3, 1, 8, '#5a3a20'); rr(g, x - 1, y - 5, 3, 2, '#3a2414'); flame(g, x, y - 6, t); if (up) { rr(g, p.x + p.f * 5, y + 3, 2, 2, '#e8b890'); } };
  const lampH = (g, id, t) => { const p = at(id); if (!p) return; const x = p.x + p.f * 7, y = p.y - 5 + p.low; glow(g, x, y, 16, '#ffc060', 0.42 + 0.06 * sin(t * 6)); rr(g, x - 1, y - 5, 3, 1, '#6a4a28'); rr(g, x - 2, y - 4, 5, 6, '#8a6230'); rr(g, x - 1, y - 3, 3, 4, '#ffd880'); rr(g, x, y - 2, 1, 2, '#fffbe0'); rr(g, x - 2, y + 2, 5, 1, '#5a3a1c'); };
  const basket = (g, x, y, full = true) => { rr(g, x - 5, y, 11, 1, 'rgba(0,0,0,.28)'); if (full) { for (const [a, b, c] of [[-4, -8, '#4a9a48'], [-2, -9, '#6cbc58'], [0, -8, '#3e8a40'], [2, -9, '#5aae50'], [3, -8, '#78c464']]) rr(g, x + a, y + b, 2, 3, c); } for (let k = 0; k < 6; k++) rr(g, x - 5 + (k > 3 ? 1 : 0), y - 6 + k, 11 - (k > 3 ? 2 : 0), 1, k % 2 ? '#a87840' : '#c89858'); rr(g, x - 5, y - 6, 11, 1, '#e0b878'); };
  const handle = (g, x, y) => { for (let i = -5; i <= 5; i++) rr(g, x + i, y - 6 - Math.sqrt(Math.max(0, 26 - i * i)) * 0.95, 1, 1, '#b08048'); };
  const cloudy = (g, x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = -w; i <= w; i++) if (Math.hypot(i / w, (j - h / 2) / (h / 2)) < 0.72 + bay(x + i, y + j) * 0.3) rr(g, x + i, y + j, 1, 1, c); };

  // ---------- 1. 阿蓮：天還沒亮的碼頭 ----------
  place('out_lian', '桃溪碼頭', (g) => {
    g.drawImage(Village141.bg('mk_dock@day'), 0, 0); const S = band(0, 76, ['#7f9bab', '#96aeb6', '#b4c2bd', '#d3d0b6', '#ecd5a4']), T = tone([0.62, 0.69, 0.74], [12, 14, 16], 0.5), W = tone([0.66, 0.74, 0.74], [26, 28, 26], 0.55);
    px(g, (x, y, r, gg, b) => { const hot = r > 200 && r - b > 70, house = x < 47; if (y < 54) return S(x, y); if (y < 80 && !house && r * 0.3 + gg * 0.59 + b * 0.11 > 178 && !hot) return S(x, y); if (hot && y > 74 && y < 124) return null; return y > 90 && y < 138 && !house && b > r ? W(r, gg, b) : T(r, gg, b); });
    for (const [x, y] of [[62, 114], [196, 113], [206, 113], [252, 112], [36, 84]]) glow(g, x, y, 15, '#ffb060', 0.34);
    // 下到水邊的石階
    for (let k = 0; k < 3; k++) { rr(g, 132 + k * 2, 139 - k * 4, 34 - k * 4, 4, ['#7c8482', '#6c7674', '#5a6666'][k]); rr(g, 132 + k * 2, 139 - k * 4, 34 - k * 4, 1, ['#a4aaa2', '#8e9894', '#788684'][k]); }
  }, {
    back(g, t) { const c = on('clear'), a = c >= 0 ? 0.5 - 0.3 * ease(c / 3) : 0.5; fog(g, t, 78, 128, '#dfe6e2', a, 3.4, 1); fog(g, t, 96, 142, '#cfdcdc', a * 0.8, -2.2, 2);
      for (let k = 0; k < 6; k++) { const v = mod(t * 0.35 + k / 6, 1); al(g, 0.5 * (1 - v), () => rr(g, 74 + k * 41 - v * 3, 132 + (k % 3), 5 + v * 5, 1, '#e8f0ea')); }
      const w = on('wash'); if (w >= 0) { const u = mod(w, 1.5) / 1.5; for (let k = 0; k < 2; k++) { const v = mod(u + k * 0.5, 1); al(g, 0.8 * (1 - v), () => { rr(g, 150 - 4 - v * 10, 131, 4, 1, '#eef6f4'); rr(g, 150 + v * 10, 131, 4, 1, '#eef6f4'); }); } if (u > 0.45) for (let k = 0; k < 6; k++) { const v = (u - 0.45) / 0.55; al(g, 1 - v, () => rr(g, 153 + (hs(k, 2) - 0.5) * 16 * v, 137 - sin(PI * v) * (6 + hs(k, 3) * 5), 1, 1, '#f4fbff')); } }
      if (on('both') < 0) basket(g, 138, 151); },
    front(g, t) { const b = on('both'); if (b < 0) return; const p = at('lian'), q = at('player'); if (!p || !q) return; const x = R0((p.x + q.x) / 2), y = Math.max(p.y, q.y) - 2; basket(g, x, y); handle(g, x, y); },
  });

  // ---------- 2. 蘇嵐：劍冢山道的石階 ----------
  const sword = (g, x, y, h, lit) => { rr(g, x, y - h, 2, h, '#7e8ca6'); rr(g, x, y - h, 1, h, '#c4d0e2'); rr(g, x - 2, y - h - 1, 6, 2, '#b08a48'); rr(g, x, y - h - 6, 2, 5, '#6a3a28'); rr(g, x, y - h - 7, 2, 1, '#c89c50'); rr(g, x - 2, y, 6, 1, '#aebcd4'); if (lit > 0) al(g, lit, () => { rr(g, x, y - h, 2, h, '#f4faff'); rr(g, x - 1, y - h + 2, 4, 1, '#ffffff'); }); };
  const SWD = [[22, 118, 15], [52, 132, 14], [28, 150, 16], [82, 160, 15], [118, 172, 13], [236, 152, 15], [262, 168, 16], [292, 148, 14], [214, 137, 11], [274, 136, 11]];
  place('out_qing', '劍冢山道', (g) => { floorOf(g, 'j1');
    const top = (x) => x < 60 ? 101 + sin(x * 0.09) * 1.6 : 101 + (x - 60) * 0.5 + sin(x * 0.11) * 1.6;
    px(g, (x, y) => { if (x > 210) return null; const t = top(x), d = y - t; if (d < 0) return null; if (d < 1.5) return hex('#f6faff'); const v = 0.36 + 0.3 * sin(x * 0.05 + y * 0.11) + 0.2 * sin(x * 0.13 - y * 0.07) + (d < 7 ? 0.4 : 0); const e = x > 176 ? (x - 176) / 34 : 0; if (e > bay(x, y) && y > 164) return null; return hex(v > bay(x, y) + 0.35 ? '#e6edf8' : v > bay(x, y) - 0.1 ? '#cfd9ea' : '#b2c0da'); });
    for (let k = 11; k >= 0; k--) { const x = 196 - k * 12.6, y = 168 - k * 5.04, w = 34 - k * 0.7; rr(g, x - w / 2, y - 1, w, 5, '#3e4e70'); rr(g, x - w / 2, y - 1, w, 2, '#8496b8'); rr(g, x - w / 2, y - 1, w, 1, '#b8c6de'); for (let i = 0; i < 4; i++) { const q = hs(k, i + 3) * w; rr(g, x - w / 2 + q, y - 1, 4, 1 + (i % 2), '#eef4fc'); } rr(g, x - w / 2 - 2, y - 2, 3, 5, '#e6edf8'); rr(g, x + w / 2 - 1, y - 2, 3, 5, '#dbe4f2'); }
  }, { deco: 'j1', back(g, t) { const r = on('ring'); SWD.forEach(([x, y, h], k) => { const u = r >= 0 ? mod(r - k * 0.17, 2.4) : 9; sword(g, x + (r >= 0 && u < 0.5 ? R0(sin(t * 40)) * 0.6 : 0), y, h, u < 0.5 ? 1 - u * 2 : 0); }); },
    front(g, t) { for (const id of ['qing', 'player']) { const p = at(id); if (!p) continue; const v = mod(t + (id === 'player' ? 1.3 : 0), 2.6) / 1.3; if (v < 1) al(g, 0.7 * (1 - v), () => rr(g, p.x + p.f * (7 + v * 6), p.y - 10 - v * 4, 2, v < 0.5 ? 1 : 2, '#e8f0f8')); } } });

  // ---------- 3. 白墨：收攤前的舊書攤 ----------
  const LAN = [[36, 50], [77, 55], [119, 57], [160, 58], [202, 57], [242, 55], [285, 50], [54, 70], [89, 73], [125, 75], [160, 76], [196, 75], [231, 73], [267, 70], [48, 112], [106, 112], [160, 108], [214, 112], [272, 112]];
  place('out_mo', '桃溪夜市', (g) => { floorOf(g, 'market');
    // 中間那一攤改成書攤：後面一格一格的書架，台面上一疊一疊的舊書
    rr(g, 140, 100, 42, 13, '#2a1a18'); for (let j = 0; j < 2; j++) { rr(g, 140, 105 + j * 7, 42, 1, '#6a4a30'); for (let x = 141; x < 181; x += 2) if (hs(x, j) > 0.14) rr(g, x, 101 + j * 7 + (hs(x, 5 + j) > 0.6 ? 1 : 0), 2, 4 - (hs(x, 5 + j) > 0.6 ? 1 : 0), ['#8a4a3a', '#3e5e80', '#b89858', '#5a6e4a', '#7a3e58', '#a87a50'][Math.floor(hs(x, 9 + j) * 6)]); }
    for (let i = 0; i < 6; i++) { const x = 139 + i * 7.4, n = 2 + Math.floor(hs(i, 7) * 3); for (let k = 0; k < n; k++) { const c = ['#c8b078', '#5a7a9a', '#a85a48', '#7a8a5a', '#d8c898'][Math.floor(hs(i * 5 + k, 8) * 5)]; rr(g, x + (k % 2), 117 - k * 2, 6, 2, c); rr(g, x + (k % 2), 118 - k * 2, 6, 1, '#efe4c4'); } }
    glow(g, 160, 108, 16, '#ffb850', 0.3); B().lantern(g, 160, 100, '#f0a030');
  }, { back(g, t) { const o = on('out'); if (o >= 0) { const D = layer('mo_dim', (q) => { q.drawImage(Village141.bg('out_mo@night'), 0, 0); px(q, (x, y, r, gg, b) => { const w = r > 120 && r - b > 40; const k = w ? 0.3 : 0.62; return [r * k * 0.8, gg * k * 0.86, b * k * 1.1 + 5]; }); });
      for (let x = 0; x < 320; x += 4) al(g, ease((o - 0.4 - x * 0.024) / 1.6), () => g.drawImage(D, x, 0, 4, 180, x, 0, 4, 180));
      for (const [x, y] of LAN) { const u = o - 0.4 - x * 0.024; if (u > -0.5 && u < 0.3 && Math.floor(t * 14) % 3 === 0) g.drawImage(D, x - 6, y - 8, 12, 16, x - 6, y - 8, 12, 16); }   // 熄掉以前閃兩下
      for (const id of ['mo', 'player']) { const p = at(id); if (p) for (let k = 2; k < 46; k++) for (let j = 0; j < 4; j++) if (1 - k / 52 > bay(p.x - k, p.y + j)) rr(g, p.x - k + (j >> 1), p.y - 1 + j, 1, 1, 'rgba(6,4,14,.55)'); } } } });

  // ---------- 4. 胡九娘：月下狐冢 ----------
  // 尾巴一條接一條展開（n 是展開了幾條，可以是小數）。作者 12-29「小人時太長」：縮到原本的六成，粗一點、毛茸茸的；「影子的尾巴也要跟著」：同一條尾巴的每一點都投到地上，尾巴擺影子就擺
  const tailPts = (t, n, f) => { for (let i = 0; i < 9; i++) { const q0 = cl(n - i); if (q0 <= 0) continue; const o = [4, 3, 5, 2, 6, 1, 7, 0, 8][i], a = -PI * 0.99 + o / 8 * PI * 0.98, sw = sin(t * 1.4 + o * 0.7) * 0.13, L = (13 + (o % 2) * 2) * ease(q0); for (let k = 3; k <= L; k++) { const q = a + sw * (k / L) + (a < -PI / 2 ? 1 : -1) * 0.02 * k; f(Math.cos(q) * k * 1.12, sin(q) * k * 0.95, k < 5 ? 2 : k < L - 3 ? 3 : k < L - 0.8 ? 2 : 1, k, L, o); } } };
  const tails = (g, x, y, t, n) => { for (const pass of [0, 1]) tailPts(t, n, (dx, dy, w, k, L, o) => { const X = x + dx - w / 2, Y = y - 6 + dy - w / 2; if (!pass) rr(g, X - 1, Y - 1, w + 2, w + 2, '#4a4a7c'); else rr(g, X, Y, w, w, k > L - 3 ? '#f4c0d0' : (k * 3 + o) % 11 < 2 ? '#cfd0ec' : '#f8f6ff'); }); };
  // 月亮在背後，影子往前倒在石板上：人影是小人的外形上下翻過來壓扁，再加上尾巴
  const SHAPE = {}, shape = (id) => { const L = LOOKS[id], k = id + (L && L.cloth) + G.gender; if (!SHAPE[k]) { const s = getCharSprite(L).idle, d = s.getContext('2d').getImageData(0, 0, s.width, s.height).data, P = []; for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) if (d[(y * s.width + x) * 4 + 3] > 128) P.push([x - (s.width >> 1), s.height - 1 - y]); SHAPE[k] = P; } return SHAPE[k]; };
  const moonShade = (g, id, a, t, n) => { const p = at(id); if (!p || a <= 0) return; const S = new Set(), put = (x, h) => { const Y = R0(p.y + h * 0.6), X = R0(x); if (Y > p.y - 1 && Y < 180) S.add(Y * 320 + X); }; for (const [x, h] of shape(id)) put(p.x + x * p.f, h); if (n > 0) tailPts(t, n, (dx, dy, w) => { for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) put(p.x - p.f * 2 + dx - w / 2 + i, 6 - dy + w / 2 - j); }); al(g, a, () => { for (const i of S) rr(g, i % 320, i / 320 | 0, 1, 1, '#0c1030'); }); };
  place('out_jiu', '月下狐冢', (g) => floorOf(g, 'f4'), { deco: 'f4', back(g, t) { const n = on('tails'), p = at('jiu'); if (p && at('player')) { g.save(); g.beginPath(); g.rect(90, 163, 150, 17); g.clip(); glow(g, 160, 172, 74, '#b8c8f4', 0.42); g.restore(); moonShade(g, 'player', 0.72, t, 0); moonShade(g, 'jiu', 0.72, t, n < 0 ? 0 : n / 0.22); } if (n < 0 || !p) return; glow(g, p.x, p.y - 8, 22, '#c8d4ff', 0.24 + 0.04 * sin(t * 2)); tails(g, p.x - p.f * 2, p.y, t, n / 0.22);
    for (let k = 0; k < 3; k++) { const x = p.x + sin(t * 0.7 + k * 2.1) * (24 + k * 5), y = p.y - 16 + sin(t * 1.1 + k * 1.7) * 8, a = cl(n - 1.8 - k * 0.2); al(g, a, () => { glow(g, x, y, 8, '#6aa8ff', 0.5); const F = Math.floor(t * 7 + k) % 3; rr(g, x, y - 3, 1, 1, '#4a76dc'); rr(g, x - 1 + (F === 1 ? 1 : 0), y - 2, 2, 1, '#8ec8ff'); rr(g, x - 1, y - 1, 3, 2, '#8ec8ff'); rr(g, x, y - 1, 1, 2, '#f6fcff'); }); } } });

  // ---------- 5. 姜鐵兒：從很矮的石道鑽進水晶石窟 ----------
  const caveR = (g) => { const C = cv(), s = C; s.drawImage(Explore.bgFor('q4').c, 0, 0); const d = s.getImageData(0, 0, 320, 180).data; px(g, (x, y) => { const e = 246 + sin(y * 0.16) * 3 + sin(y * 0.41) * 2, b = 133 + sin(x * 0.3) * 1.6; if (x < e || y > b) return x > e + 4 && y > b && y < 146 ? [12, 8, 22] : null; const i = ((26 + (y * 7 + 13) % 74) * 320 + (x * 5) % 34 + 2) * 4, j = ((24 + y % 78) * 320 + Math.abs(mod(x - 246, 80) - 40)) * 4, q = x < e + 2 || y > b - 2 ? 0.45 : 1; return [d[j] * q, d[j + 1] * q, d[j + 2] * q]; }); };
  place('out_tie', '水晶石窟', (g) => { floorOf(g, 'q4'); caveR(g); px(g, (x, y, r, gg, b) => { const k = Math.max(r, gg, b) > 90 ? 0.34 : 0.5; return [r * k, gg * k, b * k * 1.12]; }); }, {
    back(g, t) { const l = on('lit'), A = layer('tie_lit', (q) => { floorOf(q, 'q4'); caveR(q); }), p = at('tie'); if (l >= 0) al(g, cl(l / 0.35), () => g.drawImage(A, 0, 0));
      else if (p) { const r = 40 + sin(t * 9) * 1.5, X = p.x + p.f * 6, Y = p.y - 14; for (let y = -40; y <= 26; y += 1) for (let x = -44; x <= 44; x += 1) { if (1 - Math.hypot(x, y) / r > bay(X + x, Y + y) * 0.8 && X + x >= 0 && X + x < 320 && Y + y < 180) g.drawImage(A, X + x, Y + y, 1, 1, X + x, Y + y, 1, 1); } }
      if (p) glow(g, p.x + p.f * 6, p.y - 16, 26, '#ff9a3c', 0.34 + 0.06 * sin(t * 8)); if (l >= 0) for (let k = 0; k < 16; k++) { const v = sin(t * (1.6 + hs(k, 3)) + k * 2.3); if (v > 0.5) { const [x, y] = [[24, 132], [31, 118], [64, 116], [66, 104], [82, 124], [112, 118], [106, 132], [140, 134], [172, 122], [186, 106], [182, 118], [204, 130], [236, 120], [232, 134], [284, 116], [292, 130]][k]; rr(g, x, y, 1, 1, '#ffffff'); if (v > 0.85) { rr(g, x - 1, y, 3, 1, '#f4ecff'); rr(g, x, y - 1, 1, 3, '#f4ecff'); } } } },
    front(g, t) { torch(g, 'tie', t, on('high') >= 0); } });

  // ---------- 6. 金鈴：霞光沙洲的淺水 ----------
  const wade = (g, t, ids) => { for (const id of ids) { const p = at(id); if (!p || p.y > 131) continue; const d = cl((132 - p.y) / 3, 0, 3); rr(g, p.x - 5, p.y - d, 11, d + 1, '#b8607e'); rr(g, p.x - 5, p.y - d, 11, 1, '#ffd8c0'); const u = mod(t * 0.7 + p.x * 0.03, 1); al(g, 1 - u, () => { rr(g, p.x - 6 - u * 7, p.y - d + 1, 4, 1, '#ffe0c8'); rr(g, p.x + 3 + u * 7, p.y - d + 1, 4, 1, '#ffe0c8'); }); } };
  place('out_jinling', '霞光沙洲', (g) => floorOf(g, 'w1'), { deco: 'w1', back(g, t) { prints(g, { jinling: ['#cc9c7c', '#f4d4b0'], player: ['#a06c54', '#e8bc94'] }, ['jinling', 'player']); const s = on('salt'); if (s >= 0) { rr(g, 211, 155, 14, 1, '#c8987a'); for (const [x, w, y] of [[213, 10, 154], [214, 8, 153], [216, 5, 152]]) rr(g, x, y, w, 1, '#fff6ee'); for (let k = 0; k < 4; k++) if (sin(t * 3 + k * 2) > 0.4) rr(g, 213 + k * 3, 152 + (k % 2), 1, 1, '#ffffff'); } },
    front(g, t) { wade(g, t, ['jinling', 'player']); const p = at('player'); if (p && on('shoes') >= 0) { const x = p.x - p.f * 7, y = p.y - 5 + p.low; rr(g, x - 2, y, 2, 3, '#2a2026'); rr(g, x - 2, y + 3, 3, 1, '#4a3a40'); rr(g, x + 1, y, 2, 3, '#c83a3a'); rr(g, x + 1, y + 3, 3, 1, '#f08070'); } } });

  // ---------- 7. 沈硯：墓園門口的三副碗筷 ----------
  const bowl = (g, x, y) => { rr(g, x - 3, y, 8, 1, 'rgba(0,0,0,.35)'); rr(g, x - 3, y - 3, 7, 1, '#f4f2ea'); rr(g, x - 3, y - 2, 7, 1, '#d8d6cc'); rr(g, x - 2, y - 1, 5, 1, '#a8a8a0'); rr(g, x - 2, y - 3, 5, 1, '#fffdf4'); line(g, x - 3, y - 5, x + 4, y - 3, '#8a5a38'); };
  const cup = (g, x, y, full) => { rr(g, x - 1, y - 2, 4, 2, '#dcdad0'); rr(g, x - 1, y - 2, 4, 1, full ? '#a8c0c8' : '#f8f6ee'); };
  place('out_shenyan', '墓園入口', (g) => floorOf(g, 'g1'), { deco: 'g1', back(g, t) {
      const s = on('still'), k = s >= 0 ? 1 - ease(s / 1.6) : 1; for (const [x, y] of [[123, 90], [193, 90]]) for (let j = 0; j < 26; j++) { const d = R0(sin(t * 2.2 - j * 0.24 + x) * j * 0.13 * k); rr(g, x + d, y + j, 6, 1, j % 9 === 8 ? '#b8bcc4' : '#e4e6ea'); rr(g, x + d, y + j, 1, 1, '#a8acb8'); }   // 白幡
      const b = on('bowls'); if (b >= 0 && on('pack') < 0) { [[162, 163], [175, 166], [188, 163]].forEach(([x, y], i) => { if (b > 0.3 + i * 0.6) bowl(g, x, y); }); [[164, 170], [177, 172], [190, 170]].forEach(([x, y], i) => { if (b > 2 + i * 0.4) cup(g, x, y, i < 2); }); rr(g, 199, 159, 5, 7, '#8a6248'); rr(g, 200, 157, 3, 2, '#a87a58'); rr(g, 199, 159, 1, 7, '#b08868'); const p = on('pour'); if (p >= 0) al(g, 0.8, () => { for (let i = 0; i < Math.min(16, p * 22); i++) rr(g, 194 + i * 0.8, 172 + (i % 3 ? 0 : 1), 2, 1, '#6a6458'); }); }
      if (on('blade') >= 0) { rr(g, 98, 169, 16, 1, '#1a1a22'); rr(g, 98, 168, 16, 1, '#5a5a6a'); rr(g, 94, 167, 2, 3, '#c8a050'); rr(g, 88, 168, 6, 1, '#8a3a2e'); rr(g, 87, 169, 2, 2, '#c83a3a'); } },
    front(g, t) { fog(g, t, 146, 180, '#8a98a8', 0.24, 3, 3); if (on('pack') >= 0) { const p = at('shenyan'); if (p && p.e.pose !== 'kneel') { const x = p.x + p.f * 5, y = p.y - 6; for (let i = 0; i < 3; i++) { rr(g, x - 3, y - i * 2, 6, 1, '#f4f2ea'); rr(g, x - 2, y + 1 - i * 2, 4, 1, '#b8b6ac'); } } } } });

  // ---------- 8. 柳如煙：烽火台頂 ----------
  place('out_ruyan', '烽火台', (g, R) => { const S = band(0, 98, ['#2a0c18', '#4a1420', '#742026', '#a03828', '#c85a2c', '#e88a3e', '#f4b060']); px(g, (x, y) => S(x, y));
    for (const [x, y, w] of [[60, 26, 44], [210, 40, 52], [288, 18, 34]]) { cloudy(g, x, y, w, 7, '#5a1c26'); cloudy(g, x + 6, y + 3, w - 12, 4, '#8a3428'); }
    B().peaks(g, R, 98, 24, '#6e3a34', { lit: '#96543e', dark: '#4e2630' }); B().peaks(g, R, 106, 12, '#54302a', { lit: '#744636', dark: '#3c2024' });
    px(g, (x, y) => y >= 102 && y < 134 ? hex(sin(x * 0.07 + y * 0.5) * 0.5 + 0.5 > bay(x, y) + 0.2 ? '#8a5232' : (y + x * 3) % 17 < 2 ? '#4a2a20' : '#6a3c28') : null);
    for (const [x, y] of [[84, 112], [116, 108], [214, 110], [250, 115], [292, 109], [150, 114]]) { rr(g, x, y - 9, 1, 10, '#2e1814'); rr(g, x + 1, y - 9, 5, 4, '#7a2a22'); rr(g, x + 1, y - 5, 3, 1, '#7a2a22'); }   // 古戰場上的破旗
    for (let i = 0; i < 9; i++) line(g, 70 + i * 27, 117 + (i % 3) * 2, 74 + i * 27, 113 + (i % 3) * 2, '#b8a898');
    // 石垛和地面
    B().bricks(g, 0, 128, 320, 143, '#8a6c50', { bw: 14, bh: 5, seed: 4 }); rr(g, 0, 127, 320, 1, '#b89670'); for (let k = 0; k < 9; k++) { const x = 4 + k * 37; B().bricks(g, x, 115, x + 23, 128, '#94765a', { bw: 12, bh: 5, seed: 7 + k }); rr(g, x, 114, 23, 1, '#c8a67c'); rr(g, x + 22, 115, 1, 13, '#5a4434'); }
    rr(g, 0, 143, 320, 37, '#6c5846'); B().paving(g, 143, '#75604c', { rowH: 9, tileW: 40, seed: 6 }); rr(g, 0, 143, 320, 2, '#4a382c'); glow(g, 52, 160, 44, '#ff9a48', 0.26);
  }, { back(g, t) { const x = 46, y = 160; glow(g, x, y - 34, 40, '#ff8030', 0.36 + 0.06 * sin(t * 7)); rr(g, x - 12, y, 26, 2, 'rgba(0,0,0,.4)'); B().fire(g, x, y - 21, 22 + sin(t * 9) * 1.5, 26 + sin(t * 7) * 3 + sin(t * 13) * 2); for (let i = 0; i < 5; i++) flame(g, x - 8 + i * 4, y - 26 - (i % 2) * 5 - (i === 2 ? 9 : 0) - (Math.floor(t * 6 + i) % 3), t * 1.1, i * 1.3); for (let i = 0; i < 4; i++) flame(g, x - 6 + i * 4, y - 21, t, i * 2 + 1);
      for (let k = 0; k < 12; k++) rr(g, x - 10 + (k >> 2), y - 22 + k, 21 - (k >> 2) * 2, 1, k % 4 === 0 ? '#5a4838' : k % 2 ? '#2e2420' : '#ff9a3c'); rr(g, x - 11, y - 23, 23, 2, '#6a5644'); for (const d of [-7, 0, 7]) rr(g, x + d, y - 11, 2, 11, '#3a2e28'); for (let k = 0; k < 9; k++) { const v = mod(t * 0.4 + hs(k, 2), 1); al(g, 1 - v, () => rr(g, x - 6 + hs(k, 3) * 12 + sin(v * 7 + k) * 5, y - 30 - v * 46, 1, 1, '#ffc060')); } } });

  // ---------- 9. 艾山：村口的營火 ----------
  const camp = (g, x, y, t, k = 1) => { glow(g, x, y - 4, R0(34 * k), '#ff9040', 0.4 + 0.06 * sin(t * 8)); rr(g, x - 9, y + 1, 19, 1, 'rgba(0,0,0,.4)'); for (const [a, b, c, d] of [[-8, 0, 5, -3], [8, 0, -5, -3], [-6, 1, 7, -1]]) line(g, x + a, y + b, x + c, y + d, '#5a3820', 2); for (const d of [-9, -6, 7, 9]) rr(g, x + d, y, 2, 2, '#6e6a64'); if (k > 0.3) { flame(g, x - 3, y - 2, t, 1); flame(g, x + 3, y - 2, t * 1.1, 2); flame(g, x, y - 5, t, 0); } for (let i = 0; i < 7; i++) { const v = mod(t * 0.45 + hs(i, 2), 1); al(g, (1 - v) * k, () => rr(g, x + (hs(i, 3) - 0.5) * 8 + sin(v * 6 + i) * 4, y - 10 - v * 32, 1, 1, '#ffc868')); } };
  place('out_aishan', '桃溪村口', (g) => floorOf(g, 'mk_gate'), { deco: 'mk_gate', back(g, t) { const f = on('fire'); if (f >= 0) camp(g, 160, 160, t, ease(f / 0.8)); else { for (const [a, b, c, d] of [[-8, 0, 5, -3], [8, 0, -5, -3]]) line(g, 160 + a, 160 + b, 160 + c, 160 + d, '#5a3820', 2); }
      const s = on('star'), v = 0.5 + 0.5 * sin(t * 1.7); rr(g, 168, 16, 1, 1, '#ffffff'); const r = s >= 0 ? 3 : v > 0.6 ? 2 : 1; al(g, 0.85, () => { rr(g, 168 - r, 16, r * 2 + 1, 1, '#dfeaff'); rr(g, 168, 16 - r, 1, r * 2 + 1, '#dfeaff'); }); rr(g, 168, 16, 1, 1, '#ffffff');
      if (on('bag') >= 0) { rr(g, 175, 170, 11, 1, 'rgba(0,0,0,.35)'); rr(g, 176, 164, 9, 6, '#b88a50'); rr(g, 177, 162, 7, 2, '#d8b070'); rr(g, 178, 163, 5, 1, '#8a3a24'); rr(g, 176, 164, 2, 6, '#d0a464'); } } });

  // ---------- 10. 瑤光：摘星台的欄杆邊 ----------
  const DIP = [[40, 26], [52, 34], [66, 35], [80, 41], [82, 54], [101, 56]], SEVEN = [108, 41];
  place('out_yaoguang', '摘星台', (g) => floorOf(g, 'x3'), { deco: 'x3', back(g, t) { DIP.forEach(([x, y], k) => { const v = sin(t * (1 + hs(k, 3)) + k * 2); rr(g, x, y, 2, 2, '#f4f8ff'); al(g, 0.4 + 0.3 * v, () => { rr(g, x - 1, y, 4, 2, '#b8c8ff'); rr(g, x, y - 1, 2, 4, '#b8c8ff'); }); rr(g, x, y, 2, 2, '#ffffff'); }); const Q = [...DIP.slice(0, 6)]; for (let k = 0; k < 5; k++) { const [a, b] = Q[k], [c, d] = Q[k + 1]; for (let u = 0.15; u < 0.9; u += 0.12) rr(g, a + (c - a) * u, b + (d - b) * u, 1, 1, '#4a548c'); }
      for (let k = 0; k < 10; k += 1) if ((k + Math.floor(t * 2)) % 2) rr(g, SEVEN[0] + Math.cos(k * 0.628) * 3, SEVEN[1] + sin(k * 0.628) * 3, 1, 1, '#6a78b8');
      fog(g, t, 112, 130, '#e8e4fa', 0.3, 3, 1); const l = on('lamp'); if (l >= 0) { cloudy(g, 66, 116, 11, 7, '#1c1c48'); al(g, cl(l), () => { glow(g, 66, 119, 7, '#ffb050', 0.4 + 0.1 * sin(t * 3)); rr(g, 66, 119, 1, 1, '#fff0c0'); rr(g, 65, 119, 1, 1, '#ffb850'); }); } } });

  // ---------- 11. 白芷：小徑邊的藥草 ----------
  const SPR = [[152, 168], [157, 171], [162, 167], [167, 170], [172, 168], [160, 173], [170, 173]];
  const chest = (g, x, y, open) => { rr(g, x - 7, y, 16, 1, 'rgba(0,0,0,.4)'); rr(g, x - 7, y - 11, 15, 11, '#8a2e24'); rr(g, x - 7, y - 11, 15, 1, '#c85a44'); rr(g, x + 7, y - 11, 1, 11, '#5a1c18'); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { rr(g, x - 6 + i * 5, y - 9 + j * 3, 4, 2, '#a83c2e'); rr(g, x - 4 + i * 5, y - 8 + j * 3, 1, 1, '#e0b050'); } rr(g, x - 3, y - 14, 7, 1, '#6a2018'); rr(g, x - 3, y - 14, 1, 3, '#6a2018'); rr(g, x + 3, y - 14, 1, 3, '#6a2018'); if (open) { rr(g, x - 1, y - 11, 3, 2, '#f0c860'); rr(g, x + 2, y - 10, 1, 3, '#f0c860'); } };
  place('out_baizhi', '林間小徑', (g) => { floorOf(g, 'f1'); for (let y = 162; y < 176; y++) for (let x = 144; x < 182; x++) if (Math.hypot((x - 163) / 19, (y - 169) / 7) < 0.72 + bay(x, y) * 0.3) rr(g, x, y, 1, 1, hs(x, y) > 0.5 ? '#4a3424' : '#3a281c'); }, { deco: 'f1', back(g, t) { const s = on('sprout');
      for (let k = 0; k < 16; k++) { const v = s >= 0 ? ease((s - hs(k, 5) * 0.5) / 0.7) : 0, x = 148 + hs(k, 2) * 30, y = 165 + hs(k, 3) * 8, d = hs(k, 4) > 0.5 ? 1 : -1; rr(g, x + d * v * (12 + hs(k, 6) * 9), y - sin(PI * v) * 5, 3, 1, ['#a8703a', '#8a5a30', '#c08a48'][k % 3]); }
      if (s >= 0) SPR.forEach(([x, y], k) => { if (s < 0.3 + k * 0.08) return; const w = sin(t * 2 + k * 1.7) > 0.9 ? 1 : 0; rr(g, x, y - 3, 1, 3, '#4a8a3a'); rr(g, x - 2 + w, y - 4, 2, 1, '#8ad060'); rr(g, x + 1 + w, y - 5, 2, 1, '#a8e878'); }); if (on('box') >= 0) chest(g, 214, 168, on('open') >= 0); },
    front(g) { if (on('box') < 0) { const p = at('baizhi'); if (p) { const x = p.x - p.f * 6 - 3, y = p.y - 13; rr(g, x, y, 7, 8, '#8a2e24'); rr(g, x, y, 7, 1, '#c85a44'); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { rr(g, x + 1 + i * 3, y + 2 + j * 3, 2, 2, '#a83c2e'); rr(g, x + 1 + i * 3, y + 3 + j * 3, 1, 1, '#e0b050'); } } } } });

  // ---------- 12. 墨羽：刻著身高的老樹 ----------
  const cut = (g, x, y, w, c = '#6e5a44') => { rr(g, x, y, w, 1, c); rr(g, x, y + 1, w, 1, '#120e0c'); };
  const trunk = (x, y) => { const m = 100 + sin(y * 0.03) * 2, w = 19 + (y > 128 ? Math.pow((y - 128) / 28, 2) * 15 : 0) + (y < 34 ? Math.pow((34 - y) / 34, 2) * 12 : 0) + (hs(y >> 3, x > m ? 2 : 3) - 0.5) * 1.6, d = (x - m) / w; return y > 153 + sin(x * 0.7) * 2 + (1 - Math.abs(d)) * 5 || Math.abs(d) > 1 ? null : [m, d]; };
  place('out_moyu', '陰森幽林', (g) => { floorOf(g, 'g2'); px(g, (x, y) => { const T = trunk(x, y); if (!T) return null; const [m, d] = T; if (Math.abs(d) > 0.94) return [8, 8, 10]; const co = Math.floor((x - m + 60 + sin(y * 0.045 + (x >> 3)) * 1.6) / 3), n = hs(co, Math.floor((y + co * 11) / 19)) * 0.7 + (((x - m + 60 + sin(y * 0.045 + (x >> 3)) * 1.6) % 3 + 3) % 3 < 1 ? -0.5 : 0.25), l = 0.62 - Math.abs(d - 0.35) * 0.55 + (n > 0.72 ? 0.24 : n < 0.16 ? -0.24 : 0); return hex(l > bay(x, y) * 0.7 + 0.42 ? '#5e5140' : l > bay(x, y) * 0.6 + 0.12 ? '#40382e' : '#28241f'); });
    for (const [y, w] of [[152, 6], [149, 6], [146, 7], [144, 6]]) cut(g, 107, y, w); for (let k = 0; k < 3; k++) line(g, 98 + k * 2, 151, 96 + k * 2, 155, '#7a6850');   // 小時候的刻痕；底下斜斜的爪痕是白狼的
  }, { deco: 'g2', back(g, t) { g.drawImage(layer('moyu_tree', (q) => { q.drawImage(Village141.bg('out_moyu@night'), 0, 0); const im = q.getImageData(0, 0, 320, 180); for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) if (!trunk(x, y)) im.data[(y * 320 + x) * 4 + 3] = 0; q.putImageData(im, 0, 0); }), 0, 0); const m = on('mark'), d = G.gender === 'f' ? 145 : 142; if (m >= 0) { cut(g, 107, 140, 8, '#f0d090'); if (m > 0.4) cut(g, 107, d, 8, '#f0d090'); } const h = on('howl'); if (h > 0.4) for (const x of [270, 275]) if (mod(t, 3.4) > 0.16) al(g, cl(h - 0.4), () => { rr(g, x, 140, 2, 1, '#e8f0ff'); }); }, front(g, t) { fog(g, t, 138, 180, '#4a6660', 0.3, 3.2, 2); } });

  // ---------- 13. 海若：燈塔最頂層的迴廊 ----------
  place('out_haire', '海眼燈塔', (g) => { floorOf(g, 'gx3'); const im = g.getImageData(0, 0, 320, 180).data, src = (x, y) => { const i = (y * 320 + x) * 4; return [im[i], im[i + 1], im[i + 2]]; };
    const S = band(0, 104, ['#0c1430', '#101c40', '#152650', '#1b3260', '#24406e']), sky = (y, x) => S(x, y); px(g, (x, y) => { if (y >= 144) return null; if (y < 108) { if (x < 196) { return y < 78 ? sky(y, x) : src(R0(200 + (x % 118)), y); } return y < 78 ? sky(y, x) : null; } const u = (y - 108) / 36; return hex(u * 3 + bay(x, y) < 1 ? '#1c3a5e' : u * 3 + bay(x, y) < 2.4 ? '#16304e' : '#102440'); });
    B().moon(g, 240, 44, 21, '#f6f2dc', '#d8e0f0'); const rnd = (k) => hs(k, 31); for (let k = 0; k < 30; k++) { const x = rnd(k) * 320, y = hs(k, 32) * 70; if (Math.hypot(x - 240, y - 44) > 30) rr(g, x, y, 1, 1, k % 3 ? '#8a98c8' : '#e8ecff'); }
    // 屋簷、柱子、欄杆、木地板
    B().railing(g, 0, 148, 320, 148, '#a83a30', { h: 17, gap: 40 }); for (let y = 148; y < 180; y++) for (let x = 0; x < 320; x++) { const j = Math.floor((y - 148) / 6), e = (y - 148) % 6; rr(g, x, y, 1, 1, e === 5 ? '#2e1c1a' : (x + j * 37) % 74 === 0 ? '#38221e' : hs(x >> 3, j) > 0.5 ? '#6a4236' : '#5e3a30'); } rr(g, 0, 148, 320, 1, '#8a5a48');
    for (const x of [6, 128, 312]) { rr(g, x - 3, 18, 7, 132, '#8a2c26'); rr(g, x - 3, 18, 2, 132, '#c04a3c'); rr(g, x + 3, 18, 1, 132, '#5a1a1a'); rr(g, x - 4, 146, 9, 4, '#5a4a48'); }
    for (let y = 0; y < 19; y++) for (let x = 0; x < 320; x++) rr(g, x, y, 1, 1, y > 16 ? '#d8a848' : y > 13 ? '#8a2c26' : (x + (y >> 1)) % 7 < 2 ? '#1c4a4a' : y % 4 === 0 ? '#3a8a80' : '#2a6a66'); for (let x = 4; x < 320; x += 12) rr(g, x, 17, 2, 3, '#e8c070');
    // 往下的樓梯口
    for (let k = 0; k < 5; k++) { rr(g, 262 + k * 3, 154 + k * 4, 40 - k * 3, 4, ['#4a2e28', '#3c2420', '#2e1a18', '#221412', '#180e0e'][k]); rr(g, 262 + k * 3, 154 + k * 4, 40 - k * 3, 1, '#7a5040'); } rr(g, 260, 152, 44, 2, '#8a5a48'); rr(g, 260, 152, 2, 28, '#8a5a48');
  }, { back(g, t) { for (let k = 0; k < 17; k++) { const y = 109 + k * 1.3, w = 2 + k * 0.32, v = sin(t * 2 + k * 1.3); al(g, 0.75, () => rr(g, 240 - w / 2 + v * 2, y, R0(w + v * 2) + 1, 1, k % 2 ? '#e8e4c8' : '#a8b8d0')); }
      const b = mod(t, 7) / 3; if (b < 1) { const X = 40 + b * 260, k0 = sin(PI * b); for (let y = 109; y < 130; y++) for (let x = Math.max(0, R0(X - 46)); x < Math.min(320, X + 46); x++) { const d = Math.hypot((x - X - (y - 118) * 1.2) / 44, (y - 118) / 11); if (d < 1 && (1 - d) * k0 * (sin(y * 1.9 + x * 0.06 + t * 2) > -0.2 ? 0.95 : 0.4) > bay(x, y)) rr(g, x, y, 1, 1, d < 0.45 ? '#f4dca0' : '#8a9a98'); } }   // 燈光掃過海面
      const s = on('ship'); if (s >= 0) { const x = 338 - s * 15, y = 116 + sin(t * 1.4) * 0.8; if (x > -30) { rr(g, x - 9, y, 19, 2, '#3a2820'); rr(g, x - 7, y + 2, 15, 1, '#241814'); rr(g, x, y - 13, 1, 13, '#4a3428'); for (let k = 0; k < 10; k++) rr(g, x + 1, y - 12 + k, 2 + k * 0.6, 1, k % 3 ? '#c8bca0' : '#a89c84'); rr(g, x - 8, y - 2, 2, 2, '#ffc860'); al(g, 0.4, () => rr(g, x - 9, y + 4, 12, 1, '#ffd890')); } }
      g.drawImage(Village141.bg('out_haire@night'), 124, 20, 9, 128, 124, 20, 9, 128);   // 柱子在船和燈光前面
      // 大燈
      const L = 0.5 + 0.06 * sin(t * 5); if (true) { glow(g, 34, 118, 46, '#ffc060', L); rr(g, 20, 146, 30, 4, '#5a4630'); rr(g, 24, 142, 22, 4, '#8a6c44'); rr(g, 20, 100, 2, 42, '#c8a058'); rr(g, 48, 100, 2, 42, '#a07c40'); rr(g, 22, 102, 26, 40, '#ffcf70'); rr(g, 26, 106, 18, 34, '#ffe6a0'); for (const x of [30, 39]) rr(g, x, 102, 1, 40, '#b08a48'); rr(g, 22, 120, 26, 1, '#b08a48'); flame(g, 35, 132, t); rr(g, 16, 97, 38, 3, '#c8a058'); rr(g, 20, 93, 30, 4, '#8a6c44'); rr(g, 28, 89, 14, 4, '#c8a058'); rr(g, 33, 85, 4, 4, '#e8c878'); } },
    front(g, t) { if (on('hand') >= 0) lampH(g, 'haire', t); } });

  // ---------- 14. 莫回：兩邊都是鏡子的街 ----------
  const MIR = [[10, 48], [64, 42], [214, 42], [262, 48]], MY = [92, 154];
  place('out_mohui', '倒影城', (g) => { floorOf(g, 'jy2'); for (const [x, w] of MIR) { rr(g, x - 3, MY[0] - 4, w + 6, MY[1] - MY[0] + 7, '#2a1626'); rr(g, x - 2, MY[0] - 3, w + 4, MY[1] - MY[0] + 5, '#5e2e3a'); rr(g, x - 2, MY[0] - 3, w + 4, 1, '#8a4a50'); for (let y = MY[0]; y < MY[1]; y++) for (let i = 0; i < w; i++) rr(g, x + i, y, 1, 1, y > MY[1] - 9 ? ((i + y) % 9 === 0 ? '#7a72a0' : '#5c5484') : ((y - MY[0]) / 54 + bay(x + i, y) * 0.5 > 0.7 ? '#8c86b4' : '#6e669a')); } }, {
    back(g, t) { const L = ['mohui', 'player'].map(at).filter(Boolean); if (!L.length) return; const f = on('flash'); MIR.forEach(([x, w], n) => { g.save(); try { g.beginPath(); g.rect(x, MY[0], w, MY[1] - MY[0]); g.clip(); const side = x < 160 ? -1 : 1, mid = x + w / 2;
        for (const q of L.slice().sort((a, b) => a.y - b.y)) { const e = Object.assign({}, q.e), c = L.length > 1 && Math.abs(L[0].x - L[1].x) < 60 ? (L[0].x + L[1].x) / 2 : L[0].x; e.x = R0(mid + (q.x - c) * 0.9 + (cl(c, 20, 300) - 160) * 0.05 * -side); e.y = MY[1] - 3; e.dx = 0; e.path = q.e.path; g.globalAlpha = 0.62; Sim.drawEntity(g, e, 1300); }
        g.globalAlpha = 0.18; rr(g, x, MY[0], w, MY[1] - MY[0], '#a090d8'); g.globalAlpha = 0.4; const s = mod(t * 7 + n * 23, w + 70) - 40; for (let y = 0; y < MY[1] - MY[0]; y++) { rr(g, x + s + (54 - y) * 0.5, MY[0] + y, 3, 1, '#d8d4f4'); rr(g, x + s + 7 + (54 - y) * 0.5, MY[0] + y, 1, 1, '#d8d4f4'); }
        if (f >= 0) { const u = (f - Math.abs(n - 1.5) * 0.3) / 1.2; if (u > 0 && u < 1) { g.globalAlpha = sin(PI * u) * 0.7; rr(g, x, MY[0], w, MY[1] - MY[0], '#f4f0ff'); } } } finally { g.restore(); } }); } });

  // ---------- 15. 血手廚魔：地火邊的陶甕 ----------
  place('out_xueshou', '熔岩深淵', (g) => { floorOf(g, 'q5'); for (let y = 156; y < 172; y++) for (let x = 136; x < 184; x++) { const d = Math.hypot((x - 160) / 24, (y - 164) / 8); if (d < 1) rr(g, x, y, 1, 1, d > 0.86 ? '#2a1210' : (x * 3 + y * 5) % 19 < 2 ? '#ff8a30' : 1 - d + bay(x, y) * 0.5 > 0.7 ? '#a83a1c' : '#6a2416'); } }, { deco: 'q5', back(g, t) { glow(g, 160, 164, 34, '#ff6a28', 0.26 + 0.06 * sin(t * 3)); const x = 160, y = 166; rr(g, x - 7, y, 16, 1, 'rgba(0,0,0,.4)'); for (let k = 0; k < 12; k++) { const w = 4 + sin((k + 1) / 13 * PI) * 4; rr(g, x - w, y - 12 + k, w * 2 + 1, 1, k % 5 === 2 ? '#7a4030' : '#96523a'); rr(g, x - w, y - 12 + k, 2, 1, '#c87850'); } rr(g, x - 5, y - 13, 11, 1, '#c07048');
      if (on('open') >= 0) { rr(g, x - 4, y - 13, 9, 1, '#c0202a'); smoke(g, x, y - 14, t, 9, 26, 6, '#f0d8c8', 0.6); rr(g, x + 13, y - 1, 11, 2, '#7a4030'); rr(g, x + 16, y - 2, 5, 1, '#a86248'); } else { rr(g, x - 5, y - 15, 11, 2, '#7a4030'); rr(g, x - 5, y - 15, 11, 1, '#a86248'); rr(g, x - 1, y - 17, 3, 2, '#a86248'); } } });

  // ---------- 16. 鍾晚：雲階第一級，天還沒亮 ----------
  const yq = (g, C, T, sun) => { floorOf(g, 'yq1'); const S = band(0, 112, C); px(g, (x, y, r, gg, b) => { const l = r * 0.3 + gg * 0.59 + b * 0.11; if (y < 106 && (Math.hypot(x - 72, y - 34) < 16 || (gg >= r + 2 && b >= gg && !(y > 90 && l < 176)) || (y > 56 && l > 186 && r - b > 4 && gg > r * 0.84 && !(x > 196 && y < 66)))) return S(x, y); return T(r, gg, b); }); if (sun) { glow(g, 40, 104, 60, '#fff0b0', 0.5); for (let y = 92; y < 110; y++) for (let x = 24; x < 57; x++) if (Math.hypot(x - 40, y - 107) < 14) rr(g, x, y, 1, 1, '#fffbe0'); } };
  place('out_zhongwan', '雲階千級', (g) => yq(g, ['#101a3c', '#1c2850', '#2e3a66', '#4a4e7a', '#6e6288', '#8e7490'], tone([0.42, 0.46, 0.62], [6, 8, 22], 0.4)), { back(g, t) { const d = on('dawn'); if (d >= 0) { al(g, cl(d / 0.5), () => g.drawImage(layer('zw_day', (q) => yq(q, ['#3e6aa8', '#7a92b8', '#c0a8b0', '#ecb898', '#fccb8a', '#ffe2a0'], tone([1, 0.93, 0.84], [6, 0, -6], 0.1), true)), 0, 0)); fog(g, t, 104, 152, '#fff2d8', 0.34, 3, 1); } else fog(g, t, 104, 152, '#6a7298', 0.4, 3, 1); } , front(g, t) { const p = at('zhongwan'); if (!p) return; const r = on('ding'), s = r >= 0 && r < 1.6 ? R0(sin(r * 18)) : 0, x = p.x + p.f * 4 + s, y = p.y - 4; rr(g, x, y - 3, 1, 1, '#8a6430'); rr(g, x - 1, y - 2, 3, 2, '#f0c050'); rr(g, x - 2, y, 5, 1, '#d8a038'); rr(g, x, y + 1, 1, 1, '#8a5a20'); } });

  // ---------- 17. 顧曲：湖邊的大石頭 ----------
  const lakeRock = (g) => { B().rock(g, 96, 164, 78, 15, '#5a5c74'); rr(g, 62, 151, 68, 2, '#8a8ea8'); };
  place('out_guqu', '星墜湖', (g) => { floorOf(g, 'x2'); const S = band(0, 96, ['#33386e', '#4e4680', '#7e5684', '#b46c78', '#e08c68', '#f6b070']), T = tone([1.12, 0.92, 0.86], [26, 14, 8], 0.12); px(g, (x, y, r, gg, b) => { if (y < 80 && r < 58 && gg < 52 && b > r + 10) return S(x, y); if (y >= 100 && y < 150 && b > r + 14 && b < 130) return hex(sin(y * 0.9 + sin(x * 0.05) * 2) * 0.5 + 0.5 > bay(x, y) * 0.8 + 0.1 ? (y < 118 ? '#d08878' : '#8a6488') : (y < 118 ? '#a86a80' : '#5c4c7a')); return T(r, gg, b); }); lakeRock(g); }, {
    back(g, t) { const n = on('night'); if (n >= 0) { al(g, cl(n / 0.4), () => g.drawImage(layer('gq_night', (q) => { floorOf(q, 'x2'); lakeRock(q); }), 0, 0)); for (let k = 0; k < 26; k++) { const v = sin(t * (0.8 + hs(k, 3)) + k * 2); if (v > 0) rr(g, hs(k, 1) * 318, hs(k, 2) * 66, v > 0.8 ? 2 : 1, 1, '#eef2ff'); } } for (let k = 0; k < 9; k++) { const v = mod(t * 0.3 + hs(k, 5), 1); al(g, sin(PI * v) * 0.6, () => rr(g, 140 + hs(k, 6) * 150 - v * 4, 108 + hs(k, 7) * 38, 5 + v * 5, 1, n >= 0 ? '#a8b0e0' : '#ffd0a8')); } } });

  // ---------- 18. 紅綃：收攤以後的戲台 ----------
  const RL = [[196, 86], [302, 86]];
  place('out_hongxiao', '桃溪夜市', (g) => { g.drawImage(Village141.bg('market@night'), 0, 0); px(g, (x, y, r, gg, b) => { const w = r > 120 && r - b > 40; return y < 124 && w ? [r * 0.34, gg * 0.34, b * 0.5 + 6] : [r * 0.7, gg * 0.7, b * 0.82]; });
    const x0 = 188, x1 = 312; for (let y = 72; y < 134; y++) for (let x = x0 + 8; x < x1 - 6; x++) rr(g, x, y, 1, 1, (x - x0) % 14 < 2 ? '#1e1218' : (x - x0) % 14 > 11 ? '#3a2430' : '#2c1a24');   // 後面的布幕
    for (let y = 134; y < 146; y++) for (let x = x0; x < x1; x++) rr(g, x, y, 1, 1, (y - 134) % 4 === 3 ? '#5a3620' : hs(x >> 4, y >> 2) > 0.5 ? '#a8703e' : '#986236'); rr(g, x0, 146, x1 - x0, 2, '#6a4026'); B().bricks(g, x0, 148, x1, 158, '#6e6a68', { bw: 11, bh: 5, seed: 9 }); rr(g, x0, 158, x1 - x0, 2, 'rgba(0,0,0,.45)');
    for (const x of [x0 + 5, x1 - 6]) { rr(g, x - 3, 66, 7, 80, '#8a2620'); rr(g, x - 3, 66, 2, 80, '#c4483a'); rr(g, x + 3, 66, 1, 80, '#541614'); rr(g, x - 4, 142, 9, 4, '#7a7470'); } rr(g, x0, 64, x1 - x0, 5, '#7a221e'); rr(g, x0, 64, x1 - x0, 1, '#c88a40'); B().roof(g, (x0 + x1) / 2, 63, 148, 20, { c: '#343a50' });
  }, { back(g, t) { const d = on('dance'), w = on('wind'), A = d >= 0 && d < 6 ? 5 : w >= 0 ? 5 * Math.exp(-w * 0.4) + 0.8 : 0.8; RL.forEach(([x, y], k) => { const s = sin(t * (A > 2 ? 3.4 : 1.4) + k) * A; line(g, x, 69, x + s, y - 6, '#2a1810'); glow(g, x + s, y, 24, '#ff7a3a', 0.4 + 0.05 * sin(t * 6 + k)); B().lantern(g, R0(x + s), y, '#e0382a', false); }); glow(g, 250, 140, 40, '#ff9a50', 0.14); if (on('shoes') >= 0) for (const [x, y] of [[264, 140], [271, 142]]) { rr(g, x, y, 5, 2, '#c8302a'); rr(g, x, y - 1, 2, 1, '#f07060'); } } });

  // ---------- 19. 秋水：暗河上的小船 ----------
  // 船連人一起挪：in 是划進來，drift 是收了槳以後自己漂
  const BX = () => { const i = on('in'), d = on('drift'); return R0((i >= 0 ? 190 * (1 - ease(i / 4.2)) : 190) - (d >= 0 ? Math.min(70, d * 3) : 0)); }, BY = (t) => R0(sin(t * 1.5) * 0.9);
  const hull = (g, x, y, front) => { for (let i = -56; i <= 56; i++) { const e = Math.pow(Math.abs(i) / 56, 3) * 9, top = y - 9 - e, bot = y + 5 - Math.pow(Math.abs(i) / 56, 2) * 9; if (!front) { rr(g, x + i, top - 1, 1, Math.max(1, 5), '#4a2e1c'); rr(g, x + i, top - 1, 1, 1, '#a07448'); if (Math.abs(i) < 50) rr(g, x + i, top + 1, 1, 5, i % 17 === 0 ? '#5a3a24' : '#33200f'); } else { const t0 = top + 4; if (bot > t0) { rr(g, x + i, t0, 1, R0(bot - t0), (i + 60) % 23 === 0 ? '#4e3018' : '#7a5030'); rr(g, x + i, t0, 1, 1, '#c89860'); rr(g, x + i, t0 + 1, 1, 1, '#94643c'); rr(g, x + i, t0 + 5, 1, 1, '#5a3820'); rr(g, x + i, bot - 1, 1, 1, '#33200f'); } } } };
  place('out_qiushui', '地底暗河', (g) => floorOf(g, 'q3'), { deco: 'q3', back(g, t) { const X = BX(), Y = BY(t); for (const id of ['player', 'qiushui']) { const e = ent(id); if (e) { e.dx = X; e.dy = Y - (id === 'player' || e.pose === 'floor' ? 8 : 10); } } const x = 160 + X; for (let k = 0; k < 7; k++) { const v = sin(t * 1.8 + k * 1.4); al(g, 0.45, () => rr(g, x - 54 + k * 16 + v * 3, 150 + (k % 2), 10, 1, '#4a9a94')); }
      glow(g, x - 58, 126 + Y, 28, '#ffc870', 0.42 + 0.06 * sin(t * 5)); hull(g, x, 144 + Y, false); },
    front(g, t) { const X = BX(), Y = BY(t), x = 160 + X, y = 144 + Y; hull(g, x, y, true); line(g, x - 54, y - 17, x - 60, y - 23, '#7a5030', 1); rr(g, x - 61, y - 22, 5, 1, '#8a5a30'); rr(g, x - 61, y - 21, 6, 6, '#e8a840'); rr(g, x - 60, y - 20, 4, 4, '#ffe490'); rr(g, x - 59, y - 19, 2, 2, '#fffbe0'); rr(g, x - 60, y - 15, 4, 1, '#8a5a30'); for (let k = 0; k < 4; k++) al(g, 0.6 - k * 0.1, () => rr(g, x - 62 + sin(t * 2.4 + k) * 2, 141 + k * 3, 6 - (k % 2) * 2, 1, k % 2 ? '#ffb850' : '#ffe098'));
      const q = at('qiushui'); if (q && on('stow') < 0) { const u = sin(t * 1.9), hx = q.x + 5 * q.f, hy = q.y - 8; const bx = q.x + 13 + u * 5; line(g, q.x - 5 + u, q.y - 19, bx, 151, '#b08448', 1); line(g, q.x - 4 + u, q.y - 19, bx + 1, 151, '#7a5428', 1); al(g, 0.4 + 0.3 * u, () => rr(g, bx - 5, 151, 11, 1, '#bfe8e4')); } if (on('stow') >= 0) { line(g, x + 14, y - 6, x + 52, y - 13, '#b08448', 1); }
      const d = on('drip'); if (d >= 0 && d < 1.2) { const p = at('player'); if (p) { const u = d / 0.55; if (u < 1) rr(g, p.x, 30 + (p.y - 18 - 30) * u * u, 1, 3, '#c8f4f0'); else for (let k = 0; k < 5; k++) { const v = (d - 0.55) / 0.5; if (v < 1) rr(g, p.x + (k - 2) * 3 * v, p.y - 17 - sin(PI * v) * 5, 1, 1, '#d8fcf8'); } } } } });

  // ---------- 20. 劍無歸：劍心崖的茶几 ----------
  place('out_yan', '劍心崖', (g) => floorOf(g, 'j3'), { deco: 'j3', back(g, t) { const x = 120, y = 169; rr(g, x - 13, y, 28, 1, 'rgba(40,50,80,.4)'); rr(g, x - 13, y - 8, 27, 3, '#6a4428'); rr(g, x - 13, y - 8, 27, 1, '#a87a4c'); rr(g, x - 11, y - 5, 2, 5, '#4a2e1c'); rr(g, x + 10, y - 5, 2, 5, '#4a2e1c'); rr(g, x - 3, y - 13, 6, 5, '#8a4a2c'); rr(g, x - 3, y - 13, 6, 1, '#b86a40'); rr(g, x + 3, y - 12, 2, 1, '#8a4a2c'); rr(g, x - 1, y - 14, 2, 1, '#5a2c1a'); for (const d of [-10, 8]) { rr(g, x + d, y - 10, 4, 2, '#f4f2ea'); rr(g, x + d, y - 10, 4, 1, '#b8a070'); smoke(g, x + d + 2, y - 11, t + d, 4, 11, 2, '#eef4f8', 0.6); } smoke(g, x + 5, y - 14, t, 4, 13, 2, '#eef4f8', 0.5); },
    front(g, t) { const p = at('player'); if (p && on('cloak') >= 0) { const y = p.y + (p.low ? 0 : 0), top = y - (p.e.pose === 'floor' ? 5 : 10), n = p.e.pose === 'floor' ? 5 : 9; for (let k = 0; k < n; k++) { const w = 1 + Math.min(4, k * 0.8); rr(g, p.x - p.f * 3 - (p.f > 0 ? w : 0), top + k, R0(w) + 1, 1, k % 4 === 3 ? '#c4d0e4' : '#f4f8ff'); rr(g, p.x + p.f * 4 - (p.f > 0 ? 0 : 1), top + k, 2, 1, '#e4ecf8'); } rr(g, p.x - 4, top - 1, 9, 2, '#ffffff'); rr(g, p.x, top, 1, 1, '#8aa0c8'); }
      for (let k = 0; k < 34; k++) { const v = mod(hs(k, 2) + t * (0.05 + hs(k, 3) * 0.04), 1); rr(g, mod(hs(k, 4) * 340 + sin(v * 9 + k) * 7 - v * 24, 330) - 5, v * 184 - 3, k % 5 ? 1 : 2, 1, '#eef4ff'); } } });

  // ---------- 21. 鐵山：古關的城門 ----------
  // 換圖的時候城門就在眼前，換回小人時已經往回走，所以背景不用換
  place('out_shan', '虎牢古關', (g) => floorOf(g, 'h1'), { deco: 'h1' });

  // ---------- 22. 陸小七：收攤以後的老位子 ----------
  const CX = 104, CY = 160;   // 白圈的中心
  // 翻跟斗：沿著一道弧線，邊飛邊轉一圈。走位的 ['spin'] 把原本那個人先藏起來，翻完再放回去
  const somersault = (g, e) => { const { u, h } = e.spin236, spr = getCharSprite(e.look, e.id), im = spr && spr.idle; if (!im) return; const x = R0(e.x), y = R0(e.y), up = sin(PI * u) * h, f = e.face === -1 ? -1 : 1; al(g, 1 - 0.5 * sin(PI * u), () => rr(g, x - 4, y - 1, 8, 2, 'rgba(0,0,0,.25)')); g.save(); try { g.translate(x, y - 9 - R0(up)); g.rotate(f * R0(u * 12) / 12 * PI * 2); if (f < 0) g.scale(-1, 1); g.drawImage(im, -6, -9); } finally { g.restore(); } };
  place('out_xiaoqi', '桃溪夜市', (g) => { g.drawImage(Village141.bg('market@night'), 0, 0); px(g, (x, y, r, gg, b) => { const w = r > 120 && r - b > 40; return y < 124 && w ? [r * 0.36, gg * 0.36, b * 0.5 + 6] : [r * 0.72, gg * 0.72, b * 0.84]; });
    // 中間那一攤是捏糖人的：台面後面沒有人（姑娘走出來收東西了），剩下幾支糖人
    rr(g, 140, 99, 42, 18, '#17111c'); for (let x = 141; x < 181; x += 7) rr(g, x, 99, 1, 18, '#221826'); for (const [x, c] of [[146, '#e8a040'], [153, '#f0c060'], [166, '#e88a38']]) { rr(g, x, 112, 1, 5, '#d8c8a0'); rr(g, x - 1, 108, 4, 4, c); rr(g, x, 108, 2, 1, '#ffe8b0'); }
    // 地上一圈白白的印子，磨久了有缺口
    for (let y = CY - 12; y <= CY + 12; y++) for (let x = CX - 40; x <= CX + 40; x++) { const d = Math.hypot((x - CX) / 36, (y - CY) / 9.5), a = Math.atan2(y - CY, x - CX); if (Math.abs(d - 1) < 0.075 && 0.5 + 0.3 * sin(a * 3 + 1) + 0.24 * sin(a * 7) > bay(x, y) * 0.95) rr(g, x, y, 1, 1, hs(x, y) > 0.4 ? '#aaa49c' : '#8a868a'); }
  }, { back(g, t) { const w = on('bye'), A = 0.8; for (const [x, y, k] of [[195, 105, 0], [215, 106, 3]]) { const s = k ? 0 : R0(sin(t * 1.3 + k) * A); glow(g, x + s, y, 26, '#ffb050', 0.42 + 0.05 * sin(t * 6 + k)); if (!k) B().lantern(g, x + s, y - 3, '#f0a030', false); else { rr(g, 211, 105, 8, 7, '#4a3420'); rr(g, 212, 106, 6, 5, '#ffd880'); rr(g, 214, 106, 1, 5, '#8a6230'); } } glow(g, 200, 140, 40, '#ff9a50', 0.12); if (w >= 0) glow(g, CX, CY, 34, '#ffe8b8', 0.12 * cl(w)); },
    front(g) { for (const e of Stage140.S.ents) if (e.spin236 && !e.gone) somersault(g, e); } });

  // ---------- 七夕夜多畫的兩樣東西（走位在 ui-07 的 v198qixistage）：胡九娘和主角手上牽著的紅線、墨羽重新點亮的燈籠 ----------
  const front = (id, f) => { const L = Village141.live[id] || (Village141.live[id] = {}), f0 = L.front; L.front = function (g, t) { if (f0) f0.apply(this, arguments); f(g, t); }; };
  front('market', (g) => { const p = on('thread') >= 0 && at('player'), q = p && at('jiu'); if (!q) return; const x0 = p.x + (q.x > p.x ? 3 : -3), x1 = q.x + (q.x > p.x ? -3 : 3), y0 = p.y - 8, y1 = q.y - 8, n = Math.max(1, Math.abs(x1 - x0)); for (let i = 0; i <= n; i++) { const u = i / n; rr(g, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sin(PI * u) * 3, 1, 1, i % 4 === 1 ? '#ff7a68' : '#d82c24'); } });
  front('glade', (g, t) => { if (on('relit') >= 0) lampH(g, 'moyu', t); });

  // ===================== [v238sgbg] 拾光的兩條出遊、灶房和除夕的小道具 =====================
  // 用途：作者 2026-12-29「六段照試播裝進遊戲」。台詞在 story-04.js 的 HEART_ENDINGS.shiguang，走位在 ui-08.js 的 [v237play] 最後面和 ui-06.js 的 SG238、EVE238
  //  ・sg_path 雪夜上山的路、sg_rift 山腰的裂縫（拿 rift_slope 換成陰天，縫開著）、sg_gate 雪停的鎮口、sg_bridge 雪停的石橋（拿 arch_bridge 加一排貓腳印）。這四個固定是冬天
  //  ・記號：prints 留腳印、held 牽著手、hand 燈籠交給主角、dim 縫裡的光暗下去；灶房的 move 蔥拿走了、plant 種好了、tag 插了木牌、water 正在澆水、cool 水涼了
  //  ・小道具：p:sgwin 灶房的窗台和瓶子裡的蔥、p:sgpot 缺角的盆子、p:sgtub 洗手的木盆、p:sgdoor 除夕開著的店門
  {
    const B = window.BG43;
    const BASE = { edgeL: { x: -16, y: 160 }, edgeR: { x: 336, y: 160 }, door: { x: -16, y: 160 }, mid: { x: 160, y: 158 }, midL: { x: 144, y: 160 }, midR: { x: 176, y: 160 }, near: { x: 160, y: 168 }, front: { x: 160, y: 168 }, L1: { x: 118, y: 158 }, L2: { x: 100, y: 152 }, R1: { x: 202, y: 158 }, R2: { x: 220, y: 152 } };
    // 走過的地方留下腳印（比上面那 22 個地方的寬一格，雪地上才看得出來）
    const tracks = (g, c0, c1) => { if (on('prints') < 0) return; const STEP = Stage140.S.marks.steps ||= []; for (const id of ['player', 'shiguang']) { const e = ent(id); if (!e || !e.moving) continue; const L = STEP.filter((s) => s.id === id), q = L[L.length - 1]; if (!q || Math.hypot(q.x - e.x, q.y - e.y) >= 6) STEP.push({ id, x: e.x, y: e.y, k: L.length % 2 }); } for (const s of STEP) foot(g, s.x, s.y - (s.k ? 1 : 0), c0, c1); };
    const foot = (g, x, y, c0, c1) => { rr(g, x - 1, y, 3, 1, c0); rr(g, x - 1, y + 1, 3, 1, c1); };
    // 雪：遠的小、慢、暗，近的大、快、亮
    const snow = (g, t, n, k, wind = -7) => { for (let i = 0; i < n; i++) { const z = hs(i, k), d = z < 0.5 ? 0 : z < 0.84 ? 1 : 2, v = [10, 15, 22][d] * (0.85 + hs(i, k + 1) * 0.3), y = mod(hs(i, k + 2) * 190 + t * v, 190) - 5, x = mod(hs(i, k + 3) * 340 + t * wind * (0.6 + d * 0.35) + sin(t * (0.7 + hs(i, k + 4)) + i) * (2 + d * 1.5), 340) - 10; al(g, [0.5, 0.75, 0.95][d], () => { rr(g, x, y, d ? 2 : 1, d > 1 ? 2 : 1, d ? '#eef4fc' : '#b8c8e0'); }); } };
    // 提燈：掛在手上的紙燈籠，跟圖上那一盞一樣是白的
    const lamp = (g, id, t) => { const e = ent(id); if (!e || !(e.alpha > 0.3)) return; const f = id === 'shiguang' && on('held') >= 0 ? 1 : e.face === -1 ? -1 : 1, w = e.moving ? R0(sin(t * 5) * 1.2) : 0, x = R0(e.x + (e.dx || 0)) + f * 8 + w, y = R0(e.y + (e.dy || 0)) - 6; glow(g, x, y, 20, '#ffd890', 0.4 + 0.05 * sin(t * 6.3) + 0.03 * sin(t * 11)); al(g, e.alpha, () => { rr(g, x - w - f, y - 7, 3, 1, '#4a3020'); rr(g, x, y - 6, 1, 2, '#6a4a30'); rr(g, x - 2, y - 4, 5, 1, '#3a2418'); rr(g, x - 2, y - 3, 5, 5, '#f0d8a0'); rr(g, x - 1, y - 3, 3, 5, '#fff2c8'); rr(g, x, y - 2, 1, 3, '#fffdf0'); rr(g, x - 2, y + 2, 5, 1, '#3a2418'); }); };
    // 牽著手：兩個人靠得夠近才畫，中間一小段手臂和握在一起的手
    const hands = (g) => { if (on('held') < 0) return; const a = ent('player'), b = ent('shiguang'); if (!a || !b || !(b.alpha > 0.5)) return; const x0 = a.x + (a.dx || 0), x1 = b.x + (b.dx || 0), d = Math.abs(x1 - x0); if (d < 8 || d > 21 || Math.abs(a.y - b.y) > 7) return; const l = Math.min(x0, x1) + 5, w = Math.max(1, d - 9), ya = (x0 < x1 ? a : b).y - 7, yb = (x0 < x1 ? b : a).y - 7; for (let i = 0; i <= w; i++) { const u = i / w, y = ya + (yb - ya) * u + sin(u * Math.PI) * 1.4; rr(g, l + i, y, 1, 2, Math.abs(u - 0.5) < 1.6 / w ? '#f6d2ae' : (u < 0.5) === (x0 < x1) ? '#3a5a94' : '#f2ead6'); } };
    const lampOf = (g, t) => lamp(g, on('hand') >= 0 ? 'player' : 'shiguang', t);
    const NIGHT = ['#101a30', '#18243e', '#22314e', '#30425f', '#3e5170'], CLOUD = [[-30, 14, 150, 17], [96, 5, 120, 12], [196, 26, 110, 14], [40, 40, 104, 12], [150, 52, 90, 9], [-20, 62, 74, 8]];
    const nightSky = (g, y1) => { B.ditherGrad(g, 0, y1, NIGHT); for (const [x, y, w, h] of CLOUD) B.cloud(g, x, y, w, h, '#4a5c7a', '#364862', '#26364e'); };

    // ---------- 1. 雪夜上山的路：左下往右上斜，左邊往下看得到山腳的桃溪鎮 ----------
    const py = (x) => 165 - (x - 14) * 0.125 + sin(x * 0.028) * 1.6;   // 人走的那條線
    place('sg_path', '後山的山路', (g) => {
      const N = B.vnoise, H = B.hash, sn = B.snowPal(false), pine = B.tone6('#3f6e50', false, 0.68), far = pine.map((c) => B.mix(c, '#2c3e62', 0.45));
      nightSky(g, 116);
      B.range(g, 112, 54, { seed: 11, n: 6, c: '#26365a', lit: '#3a4d78', dark: '#18243f', mist: '#465a7c', snow: '#8398bc' });
      B.range(g, 124, 26, { seed: 5, n: 8, c: '#1c2a48', lit: '#2c3e64', dark: '#121c34', mist: '#3c5074', snow: '#647a9e', trees: 1, haze: 0.2 });
      // 山腳：雪原、樹林、鎮上的燈，都比腳下的路低很多
      for (let y = 116; y < 176; y++) for (let x = 0; x < 210; x++) rr(g, x, y, 1, 1, B.pick(sn, 0.2 + (N(x * 0.05, y * 0.22, 4) - 0.5) * 0.44 + (y - 116) * 0.006, x, y));
      for (let i = 0; i < 46; i++) { const x = H(i, 1, 31) * 200, y = 119 + H(i, 2, 31) * 24, h = 4 + (y - 116) * 0.22; if (x > 14 && x < 118 && y > 123 && y < 138) continue; B.tierPine(g, R0(x), R0(y), R0(h + 2), { seed: i, c: far, snow: sn, trunk: '#141c30' }); }
      [[22, 126, 7, 3], [36, 125, 8, 3], [51, 126, 7, 3], [66, 125, 8, 4], [82, 126, 7, 3], [97, 125, 7, 3], [16, 132, 9, 4], [33, 133, 9, 4], [50, 132, 9, 4], [68, 133, 11, 6], [88, 132, 9, 4], [105, 132, 8, 4]].forEach(([x, y, w, h], i) => B.hut(g, x, y, w, h, { day: false, snow: sn, lit: i === 9 || H(i, 1, 9) > 0.45, seed: i }));
      B.ditherGlow(g, 74, 129, 15, '#ffb050', 0.34); B.mistBand(g, 110, 126, '#4e628a', 0.3, 'bell'); B.mistBand(g, 134, 152, '#4a5e84', 0.34, 'bell');
      // 路外面那一側：從底下長上來的松樹，只看得到樹梢
      for (const [x, d, h] of [[4, 14, 40], [122, 12, 36], [140, 16, 52], [157, 12, 40], [172, 14, 58]]) B.tierPine(g, x, R0(py(x) + d), h, { seed: x, c: pine, snow: sn, trunk: '#1a1c2c' });
      // 右邊往上的山坡
      const top = (x) => py(x) - 13 - Math.pow(cl((x - 168) / 152), 1.25) * 62 + (N(x * 0.09, 3, 8) - 0.5) * 5, edge = (x) => py(x) - 9 + (N(x * 0.12, 1, 4) - 0.5) * 3;
      const hill = (x, y) => { const yy = y + (x - 160) * 0.125, k = (yy - 78) / 100, wx = (x - 160) / k, z = 60 / k; return N(wx * 0.03, z * 0.13, 21) + N(wx * 0.08, z * 0.3, 22) * 0.4; };
      for (let x = 0; x < 320; x++) for (let y = R0(top(x)); y < 180; y++) {
        const a = hill(x, y), sl = (a - hill(x - 2, y - 1)) * 3.1, up = y - top(x), m = py(x) + 1, d = (y - m) / 7.5 + (N(x * 0.16, 2, 17) - 0.5) * 0.3, wall = x > 150 && y < edge(x); let q = 0.66 + sl - (a < 0.45 ? 0.1 : 0) + (wall ? -0.2 + (N(x * 0.11, y * 0.06 + x * 0.02, 5) - 0.5) * 0.5 : 0);
        if (up < 2) q = 0.95; else if (up < 4) q += 0.14;
        if (Math.abs(d) < 1) { const e = 1 - d * d; q = 0.4 + (q - 0.6) * 0.5 - 0.1 * Math.min(1, e * 1.7) + (N(x * 0.3, y * 0.6, 14) - 0.5) * 0.4 - (H(x >> 1, y >> 1, 3) > 0.76 ? 0.16 * e : 0); } else if (d > 1 && d < 1.4) q = 0.96; else if (d < -1 && d > -1.3) q = 0.86;
        if (H(x, y, 9) > 0.988) q = 0.99; rr(g, x, y, 1, 1, B.pick(sn, cl(q, 0.02, 0.99), x, y));
      }
      // 坡上的石頭和松樹（從後面的先畫）
      const st = B.tone6('#7e8494', false, 0.7);
      for (const [k, x, y, w, h] of [['r', 212, 132, 34, 22], ['p', 192, 128, 44], ['p', 232, 118, 60], ['r', 262, 122, 46, 30], ['p', 300, 100, 74], ['p', 254, 108, 50], ['p', 278, 104, 58], ['r', 300, 121, 38, 26], ['p', 314, 112, 48]].sort((a, b) => a[2] - b[2])) if (k === 'p') B.tierPine(g, x, y, w, { seed: x, c: pine, snow: sn, trunk: '#1a1c2c' }); else B.boulder(g, x, y, w, h, st, { seed: x, snow: sn });
      // 近的：路邊露出來的草、石頭，左上角壓低的松枝
      for (const [x, y, w, h] of [[34, 176, 26, 10], [118, 178, 18, 7], [226, 170, 24, 10], [302, 164, 32, 14]]) B.boulder(g, x, y, w, h, st, { seed: x, snow: sn });
      for (const [x, y, h] of [[62, 174, 6], [92, 177, 8], [160, 172, 6], [196, 166, 5], [252, 166, 7], [276, 158, 5], [10, 178, 8]]) B.bladeTuft(g, x, y, h, '#434860', { n: 5, seed: x, snow: sn });
    }, { map: { sky: { season: 3, wx: 'snow' } }, spot: { ...BASE, edgeL: { x: -16, y: 168 }, edgeR: { x: 336, y: 126 }, door: { x: -16, y: 168 }, mid: { x: 160, y: R0(py(160)) } },
      back(g, t) { tracks(g, '#34425f', '#a6bad4'); if (mod(t, 3.4) < 2.6) rr(g, 70, 129, 1, 1, '#fff0c0'); lampOf(g, t); }, front(g, t) { hands(g); snow(g, t, 90, 5); } });

    // ---------- 2. 山腰的裂縫：遊戲的 rift_slope 換成跟圖一樣的陰天，縫開到兩個人高 ----------
    const CX = 262, FY = 157, CH = 62, KNOT = [[0, -3], [0.14, -5], [0.3, -1], [0.44, -3], [0.6, 2], [0.76, 1], [0.88, 5], [1, 4], [1.16, 8], [1.34, 6]];
    const jag = (v) => { for (let i = 1; i < KNOT.length; i++) if (v <= KNOT[i][0]) { const [a, p] = KNOT[i - 1], [b, q] = KNOT[i]; return p + (q - p) * (v - a) / (b - a); } return 6; };   // 縫是一段一段折上去的
    const wide = (v) => (v > 1 ? 0 : 3.9 * Math.pow(sin(Math.PI * cl(v * 0.9 + 0.08)), 0.7) * (0.86 + 0.14 * sin(v * 26)));
    place('sg_rift', '後山・山腰的裂縫', (g, R) => {
      const st = B.stars, mo = B.moon, gr = B.ditherGrad; try { B.stars = B.moon = () => {}; B.ditherGrad = (q, a, b, c) => { gr(q, a, b, NIGHT); for (const [x, y, w, h] of CLOUD) B.cloud(q, x, y, w, h, '#4a5c7a', '#364862', '#26364e'); }; Village141.own('rift_slope')(g, R, false, {}); } finally { B.stars = st; B.moon = mo; B.ditherGrad = gr; }
      for (let i = 0; i < 40; i++) { const u = i / 39, x = 4 + u * 196; for (const [dy, o] of [[0, 0], [7, 3]]) foot(g, R0(x + o), R0(171 - u * 13 + dy * (1 - u * 0.3) + (i & 1)), '#34425f', '#a6bad4'); }   // 走上來的兩排腳印，並排著
    }, { map: { sky: { season: 3, wx: 'snow' } }, spot: { ...BASE },
      back(g, t) {
        const d = on('dim'), u = d < 0 ? 1 : 1 - ease(d / 5.5), p = u * (0.88 + 0.12 * sin(t * 1.3));
        if (u > 0.02) {
          glow(g, CX - 2, FY - 28, 46, '#ffce78', 0.42 * p); al(g, 0.5 * p, () => { for (let y = 146; y < 176; y++) for (let x = 196; x < 312; x++) { const q = 1 - Math.hypot((x - CX + 8) / 56, (y - 160) / 15); if (q > bay(x, y)) rr(g, x, y, 1, 1, '#ffe2a0'); } });
          for (let k = 0; k < CH * 1.32; k++) { const v = k / CH, w = wide(v) * (0.25 + 0.75 * u), c = CX + jag(v), y = FY - k; if (w < 0.5) { rr(g, c, y, 1, 1, '#0c1020'); if (k & 1) rr(g, c + 1, y, 1, 1, '#4a5678'); continue; } al(g, u, () => { rr(g, c - w - 3, y, 3, 1, (k + (k >> 2)) & 3 ? '#94753f' : '#7a5c34'); rr(g, c - w - 5, y, 2, 1, (k * 3) & 3 ? '#5f5648' : '#4c4a4c'); }); rr(g, c - w - 1, y, 1, 1, '#4a3420'); rr(g, c + w, y, 1, 1, '#2a1e18'); al(g, 0.25 + 0.75 * u, () => { rr(g, c - w, y, Math.ceil(w * 2), 1, '#f0c050'); if (w > 1.3) rr(g, c - w + 1, y, Math.ceil(w * 2 - 2), 1, '#ffe488'); if (w > 2.6) rr(g, c - w + 2.4, y, Math.ceil(w * 2 - 4.6), 1, '#fff6cc'); }); }
          for (let i = 0; i < 14; i++) { const z = hs(i, 5) + t * (0.12 + hs(i, 6) * 0.08), v = mod(z, 1), n = i + Math.floor(z) * 17, x = CX + (hs(n, 7) - 0.5) * 22 + sin(v * 6 + n) * 4 - v * 6, y = FY - 4 - hs(n, 8) * 50 - v * 18; al(g, sin(v * Math.PI) * 0.9 * u, () => rr(g, x, y, 1, 1, '#ffe8a0')); }   // 飄出來的光點
        } else for (let k = 0; k < CH * 1.32; k++) rr(g, CX + jag(k / CH), FY - k, 1, 1, '#141620');
        tracks(g, '#34425f', '#a6bad4'); lampOf(g, t);
      }, front(g, t) { hands(g); snow(g, t, 90, 5); } });

    // ---------- 3. 雪停的鎮口：傍晚，路從鎮上彎出來，路邊一塊石頭；天邊還亮，鎮上最亮的是客棧 ----------
    const ROAD = [[336, 160, 13], [250, 157, 12], [176, 152, 10], [122, 145, 7.6], [92, 135, 5], [84, 126, 3.2], [92, 118, 2.2], [99, 112, 1.6]];
    const road = (x, y) => { let b = 9; for (let i = 0; i < ROAD.length - 1; i++) { const [x0, y0, w0] = ROAD[i], [x1, y1, w1] = ROAD[i + 1], dx = x1 - x0, dy = y1 - y0, u = cl(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)), d = Math.hypot((x - x0 - dx * u) * 0.5, y - y0 - dy * u) / (w0 + (w1 - w0) * u); if (d < b) b = d; } return b; };
    place('sg_gate', '桃溪鎮口', (g) => {
      const N = B.vnoise, H = B.hash, sn = ['#7a80a8', '#a29dbd', '#c8b6c8', '#e6d2d2', '#fbeee4'], wall = '#a48c86', roofS = ['#8088ac', '#a8a6c2', '#d0c2d0', '#ece0e0', '#fdf4ec'];
      B.ditherGrad(g, 0, 104, ['#46578a', '#7079a6', '#a992b0', '#e0b4ac', '#f8dcc0']); rr(g, 0, 104, 320, 12, '#e8bcae'); B.ditherGlow(g, 46, 96, 62, '#ffe0a0', 0.5);
      for (const [x, y, w, h] of [[150, 18, 116, 10], [18, 34, 84, 8], [232, 44, 92, 9], [-24, 60, 70, 6], [120, 58, 58, 5]]) B.cloud(g, x, y, w, h, '#f4d8cc', '#d0a8b0', '#94809c'); for (const [x, y] of [[286, 12], [214, 8], [304, 30]]) rr(g, x, y, 1, 1, '#f4f0ff');
      B.range(g, 108, 42, { seed: 23, n: 6, c: '#8a88a8', lit: '#c4aebc', dark: '#6a6c94', mist: '#f0c8b4', snow: '#f4e0da' }); B.range(g, 112, 18, { seed: 9, n: 9, c: '#6e6e94', lit: '#a294ac', dark: '#565a84', mist: '#e8bcae', snow: '#dccad2', trees: 1, haze: 0.24 });
      // 雪地
      B.snowfield(g, 106, 180, sn, { seed: 31, inside: (x, y) => y >= 108 + sin(x * 0.03) * 1.5, hz: 70 });
      // 鎮上的房子：左邊一整片，屋頂都蓋著雪
      const lf = ['#5c5c78', '#807a96', '#a89cb2', '#d0c0ca', '#f2e6e4'];
      [[6, 108, 13, 5], [26, 107, 12, 5], [46, 108, 12, 5], [64, 107, 12, 5], [118, 108, 13, 5], [168, 107, 12, 5], [184, 108, 12, 5], [202, 109, 10, 4], [0, 114, 15, 7], [21, 115, 16, 7], [44, 114, 15, 7], [66, 115, 15, 7], [116, 115, 14, 7], [172, 115, 15, 7], [194, 114, 13, 6]].forEach(([x, y, w, h], i) => { if (i % 3 === 0) B.foliage(g, [[x + w + 3, y - 3, 4, 3.4]], lf, i); B.hut(g, x, y, w, h, { day: true, snow: roofS, lit: [2, 6, 9, 12, 14].includes(i), seed: i, wall }); });
      // 客棧：兩層樓，窗子最亮，門口兩盞紅燈籠
      B.ditherGlow(g, 148, 104, 34, '#ffb860', 0.4);
      B.hut(g, 134, 116, 30, 9, { day: true, snow: roofS, lit: true, seed: 3, wall: '#a05a44' }); B.hut(g, 139, 102, 20, 8, { day: true, snow: roofS, lit: true, seed: 5, wall: '#a05a44' });
      for (const x of [137, 141, 145, 151, 155, 159]) { rr(g, x, 109, 3, 4, '#ffd070'); rr(g, x, 109, 3, 1, '#fff0b0'); } for (const x of [142, 146, 150, 154]) { rr(g, x, 96, 2, 3, '#ffd070'); } rr(g, 148, 109, 3, 7, '#ffe8a0');
      for (const x of [133, 164]) { rr(g, x, 107, 2, 3, '#e03a20'); rr(g, x, 108, 1, 1, '#ffc060'); B.ditherGlow(g, x + 1, 108, 7, '#ff8040', 0.4); }
      // 鎮口的牌樓
      for (const x of [90, 107]) { rr(g, x, 98, 2, 16, '#a83428'); rr(g, x, 98, 1, 16, '#cc5038'); rr(g, x - 1, 113, 4, 2, '#8a8494'); } rr(g, 88, 99, 23, 2, '#b83c2c'); rr(g, 88, 99, 23, 1, '#d86048'); rr(g, 94, 102, 11, 3, '#2a1a18'); for (let i = 0; i < 3; i++) rr(g, 96 + i * 3, 103, 2, 1, '#f0c860'); for (let j = 0; j < 4; j++) rr(g, 85 + j, 98 - j, 29 - j * 2, 1, j ? roofS[4 - (j & 1)] : '#4a4c6a'); rr(g, 84, 96, 2, 1, roofS[4]); rr(g, 113, 96, 2, 1, roofS[4]);
      // 路：踩實了的雪，中間露一點泥
      const mud = ['#6c607c', '#867892', '#a090a4', '#b8a6b2', '#d0c0c4'];
      for (let y = 111; y < 180; y++) for (let x = 0; x < 320; x++) { const d = road(x, y) + (N(x * 0.13, y * 0.3, 6) - 0.5) * 0.34; if (d >= 1.22) continue; const e = 1 - d * d; if (d > 1) { if (y > 124) rr(g, x, y, 1, 1, B.pick(sn, 0.9, x, y)); continue; } const rut = y > 140 && (Math.abs(d - 0.45) < 0.09), q = 0.52 + (N(x * 0.09, y * 0.34, 12) - 0.5) * 0.8 - (rut ? 0.34 : 0) + (H(x >> 1, y, 5) > 0.8 ? -0.16 : 0); rr(g, x, y, 1, 1, e > 0.1 ? B.pick(mud, cl(q), x, y) : sn[2]); }
      // 田埂的籬笆、露出來的稻梗
      for (let i = 0; i < 8; i++) { const x = 186 + i * 17, y = R0(125 + i * 0.6); rr(g, x, y - 8, 2, 10, '#6a5054'); rr(g, x, y - 8, 1, 10, '#8e6e68'); rr(g, x - 1, y - 10, 4, 2, sn[4]); if (i < 7) { for (let k = 0; k < 17; k++) { rr(g, x + k, y - 5 + R0(k * 0.035), 1, 1, '#7a5e5c'); rr(g, x + k, y - 6 + R0(k * 0.035), 1, 1, sn[4]); rr(g, x + k, y - 1, 1, 1, '#6a5054'); } } }
      for (let i = 0; i < 34; i++) { const x = R0(206 + H(i, 1, 3) * 112), y = R0(118 + (i % 3) * 2); if (y > 121) continue; rr(g, x, y - 2, 1, 2, '#9a8478'); }
      // 路邊的石頭：他醒過來的地方；旁邊一棵還沒發芽的桃樹
      B.bough(g, 292, 146, 84, '#6a4c4c', { seed: 9, snow: sn, lean: -0.16, w: 6, size: 6, depth: 4 });
      const st = B.tone6('#8e8a96', true, 0.7); B.boulder(g, 252, 146, 40, 21, st, { seed: 4, snow: sn, flat: 1.4 }); B.boulder(g, 276, 149, 17, 9, st, { seed: 8, snow: sn }); B.boulder(g, 229, 148, 11, 5, st, { seed: 6, snow: sn });
      for (const [x, y, h] of [[234, 150, 6], [270, 152, 7], [304, 150, 8], [34, 150, 6], [58, 164, 7], [18, 172, 9], [144, 174, 8], [206, 178, 8], [312, 178, 10], [96, 176, 7]]) B.bladeTuft(g, x, y, h, '#a48a78', { n: 5, seed: x, snow: sn });
      for (const [x, y, w, h] of [[6, 180, 34, 13], [120, 181, 20, 7]]) B.boulder(g, x, y, w, h, st, { seed: x, snow: sn });
    }, { map: { sky: { season: 3, wx: 'sunny' } }, spot: { ...BASE, edgeL: { x: -16, y: 154 }, door: { x: -16, y: 154 } },
      back(g, t) {
        tracks(g, '#7a80a8', '#fbeee4');
        for (const [x, y, k] of [[32, 100, 0], [148, 90, 3], [72, 100, 6]]) for (let i = 0; i < 9; i++) { const v = mod(hs(i, k + 1) + t * (0.1 + hs(i, k + 2) * 0.04), 1); al(g, 0.5 * sin(Math.PI * Math.min(1, v * 1.1 + 0.05)), () => rr(g, x + v * 11 + sin(v * 7 + i) * 1.6, y - v * 26, v < 0.4 ? 1 : 2, 1, '#f0dcdc')); }   // 炊煙
        const f = 0.5 + 0.5 * sin(t * 2.1) * sin(t * 1.3); glow(g, 149, 111, 22, '#ffb860', 0.1 + 0.08 * f);
      },
      front(g, t) { hands(g); for (let i = 0; i < 3; i++) { const v = mod(t * 0.22 + i * 0.37, 1), k = Math.floor(t * 0.22 + i * 0.37) * 3 + i; if (v < 0.5) al(g, 1 - v * 2, () => rr(g, 262 + hs(k, 3) * 54 + sin(v * 9) * 2, 74 + hs(k, 4) * 20 + v * 120, 1, 1, '#ffffff')); } } });   // 樹上偶爾掉一點雪

    // ---------- 4. 雪停的石橋：橋面的雪上有一排貓腳印，走到一半少了一個 ----------
    const PAWS = []; for (let i = 0; i < 17; i++) if (i !== 9) PAWS.push([84 + i * 9 + (i > 9 ? 3 : 0), 122 + (i & 1) * 2]);
    place('sg_bridge', '桃溪的石橋', (g, R) => { Village141.own('arch_bridge')(g, R, true, { season: 3, snow: 1 }); for (let x = 0; x < 320; x++) { const h = B.vnoise(x * 0.09, 1, 5); for (let y = 120; y < 127; y++) if (y < 125 + (h > 0.5 ? 1 : 0)) rr(g, x, y, 1, 1, B.pick(['#b8b4cc', '#d2cad8', '#e8e0e4', '#f8f2f0'], 0.72 + (B.vnoise(x * 0.12, y * 0.5, 7) - 0.5) * 0.7 - (y > 124 ? 0.3 : 0), x, y)); } for (const [x, y] of PAWS) { rr(g, x, y, 2, 1, '#5c6894'); rr(g, x, y - 1, 1, 1, '#8088ae'); rr(g, x + 2, y - 1, 1, 1, '#8088ae'); rr(g, x, y + 1, 2, 1, '#fffaf4'); } },
      { map: { sky: { season: 3, wx: 'sunny' }, deck: true }, spot: Stage140.SPOT.arch_bridge, front: hands });

    // ---------- 小道具：灶房那根三百文的蔥、洗手的木盆、除夕打開的店門 ----------
    const leafs = (g, x, y, h, t) => { const w = sin(t * 1.1) * 0.8; for (const [dx, k, l] of [[-2, 0.7, -3], [0, 1, 0], [2, 0.82, 3]]) for (let i = 0; i < h * k; i++) { const u = i / (h * k), X = x + dx * 0.5 + l * u * u + w * u; rr(g, X, y - i, u > 0.8 ? 1 : 2, 1, u < 0.25 ? '#e4f0c8' : u < 0.5 ? '#9ccc68' : dx ? '#4e9a48' : '#66b454'); } };
    const pot = (g, x, y) => { rr(g, x - 6, y, 13, 1, 'rgba(0,0,0,0.35)'); for (let k = 0; k < 8; k++) { const w = 6 - k * 0.32; rr(g, x - w, y - 8 + k, w * 2 + 1, 1, '#a8603c'); rr(g, x - w, y - 8 + k, 2, 1, '#d08a5c'); rr(g, x + w - 1, y - 8 + k, 2, 1, '#74402a'); } rr(g, x - 7, y - 10, 15, 2, '#b86c44'); rr(g, x - 7, y - 10, 15, 1, '#dc9a6a'); rr(g, x + 3, y - 10, 3, 2, '#5a3424'); rr(g, x - 5, y - 10, 8, 1, '#4a3226'); };   // 右邊缺了一角
    // 敞開的大門：照遊戲營業時的畫法（art-05 的 frontHall），裡面一道屏風、兩張桌子，兩扇門板往兩邊靠
    const HALL = {}, hall = () => { const c = document.createElement('canvas'), dw = 35, dh = 27; c.width = dw; c.height = dh; const g = c.getContext('2d'), wall = B.rampOf('#9a5e2c'), wood = B.rampOf('#b83c2a'), fl = dh - 10;
      for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) { const u = Math.abs(x - 17) / 17.5; if (y < fl) rr(g, x, y, 1, 1, B.pick(wall, 0.82 - u * u * 0.4 - cl((6 - y) / 7) * 0.36 + (B.vnoise(x * 0.5, y * 0.2, 3) - 0.5) * 0.2, x, y)); else rr(g, x, y, 1, 1, B.pick(wood, 0.5 + (y - fl) * 0.02 - u * 0.2, x, y)); }
      rr(g, 10, 6, 15, 12, '#2c160e'); rr(g, 11, 7, 13, 9, '#ffe2a0'); rr(g, 11, 7, 13, 1, '#f0bc68'); for (let i = 0; i < 13; i++) { const h = R0(2 + Math.abs(sin(i * 0.62 + 0.6)) * 3); rr(g, 11 + i, 16 - h, 1, h, '#a8783c'); } rr(g, 17, 7, 1, 9, '#4a2c1a');
      for (const x of [6, 24]) { rr(g, x, dh - 9, 5, 1, '#e0a455'); rr(g, x, dh - 8, 5, 1, '#3a2012'); rr(g, x + 2, dh - 7, 1, 3, '#3a2012'); rr(g, x + 1, dh - 10, 2, 1, '#f4e8cc'); } rr(g, 17, 0, 1, 2, '#2c160e'); rr(g, 16, 2, 3, 3, '#e8482c'); rr(g, 17, 3, 1, 1, '#ffe8b0');
      for (const [x, s] of [[0, 1], [dw - 5, -1]]) { rr(g, x, 0, 5, dh - 1, '#8a281e'); rr(g, x + (s > 0 ? 4 : 0), 0, 1, dh - 1, '#4a140e'); rr(g, x + (s > 0 ? 0 : 4), 0, 1, dh - 1, '#b43c2c'); for (const y of [4, 11, 18]) rr(g, x + 2, y, 1, 1, '#f0c860'); } rr(g, 0, 0, dw, 1, 'rgba(16,8,6,0.5)'); rr(g, 0, dh - 2, dw, 2, '#5c381e'); rr(g, 0, dh - 2, dw, 1, '#8c5c34'); rr(g, 17, 0, 1, dh, 'rgba(0,0,0,0.42)'); return c; };   // 最後一條：遊戲的燈光在關著的門縫上比較亮，先壓暗一點
    const PR = {
      sgwin(g, x, y, t) { rr(g, x - 9, y - 21, 19, 18, '#4a2a20'); rr(g, x - 8, y - 20, 17, 16, '#8a5a38'); rr(g, x - 7, y - 19, 15, 14, '#26365a'); for (let i = 0; i < 9; i++) rr(g, x - 7 + mod(hs(i, 3) * 15 + sin(t + i) * 1.4, 15), y - 19 + mod(hs(i, 4) * 14 + t * (3 + hs(i, 5) * 2), 14), 1, 1, '#e8f0fc'); rr(g, x, y - 19, 1, 14, '#6a4230'); rr(g, x - 7, y - 12, 15, 1, '#6a4230'); rr(g, x - 7, y - 6, 15, 1, '#dfe8f6'); rr(g, x - 10, y - 4, 21, 2, '#a87248'); rr(g, x - 10, y - 2, 21, 1, '#4a2a20');
        if (on('move') < 0) { leafs(g, x + 1, y - 9, 12, t); rr(g, x - 1, y - 10, 5, 6, 'rgba(190,220,228,0.55)'); rr(g, x - 1, y - 7, 5, 3, 'rgba(120,180,200,0.7)'); rr(g, x, y - 11, 3, 1, '#e4f2f4'); rr(g, x - 1, y - 10, 1, 5, '#f4fcff'); } },
      sgpot(g, x, y, t) { pot(g, x, y); if (on('plant') >= 0) leafs(g, x, y - 10, 15, t); const w = on('water'); if (w >= 0) for (let k = 0; k < 4; k++) { const v = mod(t * 1.1 + k * 0.25, 1); rr(g, x - 4 + k * 3, y - 24 + v * 14, 1, 2, '#a8d8f0'); } if (on('tag') >= 0) { rr(g, x - 4, y - 7, 8, 5, '#5a3424'); rr(g, x - 4, y - 7, 7, 4, '#e8d0a0'); rr(g, x - 4, y - 7, 7, 1, '#fff0cc'); for (const d of [-3, -1, 1]) rr(g, x + d, y - 6, 1, 2, '#4a3020'); } },
      sgtub(g, x, y, t) { rr(g, x - 8, y, 17, 2, 'rgba(0,0,0,0.3)'); for (let k = 0; k < 7; k++) { const w = R0(8.4 - k * 0.3); rr(g, x - w, y - 7 + k, w * 2 + 1, 1, k === 2 || k === 5 ? '#6a4a30' : '#b07c48'); rr(g, x - w, y - 7 + k, 2, 1, '#d8a468'); rr(g, x + w - 1, y - 7 + k, 2, 1, '#7a5030'); if (k !== 2 && k !== 5) for (let i = -5; i < 7; i += 3) rr(g, x + i, y - 7 + k, 1, 1, '#8a5c34'); } for (let j = -3; j < 3; j++) { const w = R0(8.6 * Math.sqrt(1 - j * j / 11)); rr(g, x - w, y - 8 + j, w * 2 + 1, 1, '#d8a468'); if (j > -3 && j < 2) rr(g, x - w + 1, y - 8 + j, w * 2 - 1, 1, j < -1 ? '#6a4a30' : '#8ab8c8'); } rr(g, x - 4, y - 9, 3, 1, '#d8f0f4'); rr(g, x + 1 + R0(sin(t) * 2), y - 8, 3, 1, '#c0e4ec');
        const c = on('cool'), a = c < 0 ? 0.5 : 0.5 * (1 - ease(c / 5)); for (let i = 0; i < 9; i++) { const v = mod(hs(i, 3) + t * (0.24 + hs(i, 4) * 0.12), 1); al(g, a * sin(Math.PI * Math.min(1, v * 1.2 + 0.05)), () => rr(g, x - 6 + hs(i, 6) * 12 + sin(v * 6 + i) * 2, y - 10 - v * 20, v < 0.4 ? 1 : 2, v < 0.4 ? 1 : 2, '#f0f4f4')); } },
      // 客棧大門：開著的門，裡面是亮的，光照到門前的雪地上
      sgdoor(g, x, y, t) { g.drawImage(HALL.cv ||= hall(), x - 17, y - 27); const f = 0.5 + 0.5 * sin(t * 2.3) * sin(t * 1.7); glow(g, x, y - 21, 13, '#ffd890', 0.3 + 0.08 * f); al(g, 0.34 + 0.05 * f, () => { for (let j = 1; j < 24; j++) for (let i = -16 - j * 0.8; i < 17 + j * 0.8; i++) { const q = (1 - j / 25) * (1.25 - Math.abs(i) / (17 + j * 0.8)) * 1.3; if (q > bay(R0(x + i), y + j)) rr(g, x + i, y + j, 1, 1, '#ffd890'); } }); },
    };
    Object.assign(Village141.PROP197, PR);
    for (const k in PR) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
    Village141.live.sg_path.py = (x) => R0(py(x));   // 上山那條路的高度，走位照這條線（ui-08.js）
  }

  // ===================== [v242sedan] 黃衣貴客的明黃大轎 =====================
  // 用途：作者 2026-12-31「黃衣貴客來時，要有對應的轎子、然後從轎子走下來。對應該氣場」。台詞在 duel.js 的 EMPEROR.pre，走位在 ui-06.js 的 [v242sedan]
  //  ・p:jiao242 八個人抬的明黃大轎：抬著走的時候離地，記號 down242 放下來（轎夫蹲下）、open242 掀起轎簾、step242 貴客從轎子裡走下來（場上有了「o:黃衣貴客」就不再畫）
  //  ・p:qi242 舉龍旗的侍衛、p:san242 撐黃羅傘的侍衛、p:luo242 敲鑼開道的侍衛（記號 luo242 敲一下）。這幾樣的人和手上的東西畫在一起，走路才不會散開
  {
    const Y = ['#7a4a10', '#a8701c', '#d09a28', '#eec040', '#ffe078', '#fff6c4'], R = ['#4a100e', '#7c1a16', '#aa2c22', '#d04a34', '#f08060'], SEA = ['#1c4a6a', '#2f7a94', '#7cc4c8', '#f2fbf4'];
    const bit = (g, x, y, rows, C, flip) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = C[r[flip ? r.length - 1 - i : i]]; if (c) rr(g, x + i, y + j, 1, 1, c); } });
    const GUARD = (cloth, clothS, skin) => ({ skin, hair: '#241c1c', style: ['scholarcap'], acc: '#241c1c', cloth, clothS, accent: '#f0c040', pants: '#2a2028' });
    const MEN = ['#e8bc94', '#d8a478', '#e4b48a', '#cf9a70'].map((s) => GUARD('#b8342a', '#86201a', s)), ESC = ['#e8bc94', '#dcac80'].map((s) => GUARD('#2f4a72', '#203454', s));
    // 一個侍衛：mv 走路（大家踩同一拍）、low 蹲著
    const man = (g, look, x, y, t, mv, low, id) => {
      const s = getCharSprite(look, id), ph = mv ? Math.floor(t * 4.6) % 4 : 0, im = ph === 1 ? s.walk : ph === 3 ? s.walk2 || s.walk : s.idle, b = ph & 1; x = R0(x); y = R0(y);
      rr(g, x - 4, y - 1, 8, 2, 'rgba(0,0,0,.25)');
      if (low) { g.drawImage(im, 0, 0, 12, 14, x - 6, y - 15, 12, 14); g.drawImage(im, 0, 16, 12, 2, x - 6, y - 1, 12, 2); } else g.drawImage(im, x - 6, y - 18 - b);
      return b;
    };
    const DRAGON = ['...g.....g....', '..gGg...gWg...', '..gGGggGGWkg..', '.gGGWWGGGGGGrr', '.gG.gGGGGgg.r.', '.gG..gGGg.....', 'gGGg..gGGg.pp.', 'gGWGg.gGGGgPp.', '.gGWGGGGGgg...', '..ggGGGgg.g...', '..g.gg.gg.....'];
    const ROUND = ['.....gg......', '...gGGGg..r..', '..gGkGGGgr...', '.rrGGGWg.....', '...ggGWGg....', '.g...gGWg.g..', 'gGg..gGWGgGg.', '.gg.gGWGg.g..', '...gGWGg.....', '..gGWg...gg..', '..gGWg..gGg..', '...gGWggGGg..', '.r..gGGGGg...', '..r..gggg....'];
    const DC = { g: Y[1], G: Y[3], W: Y[5], k: '#1a1010', r: '#e8482c', p: '#e8f4ff', P: '#ffffff' }, RC = { g: '#a8401c', G: '#c8641e', W: '#fff2b0', k: '#1a1010', r: '#2f7a94' };

    // ---------- 轎身：先畫好不動的部分 ----------
    // 畫布 56×58，中間 x 28；最底下一排是轎底。轎簾、流蘇、裡面的人另外畫
    const CW = 56, CH = 58, CX0 = 28, DW = 8, DT = 27, DB = 52;   // 門：左右各 DW 格，從 DT 到 DB
    let BODY = null; const body = () => {
      if (BODY) return BODY; const c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d'), N = B().vnoise, pk = B().pick;
      // 轎頂：四條脊往上收，瓦楞跟著往中間靠；越靠左上越亮
      for (let k = 0; k < 11; k++) { const u = k / 10, w = R0(3 + Math.pow(u, 1.45) * 19), y = 11 + k; for (let x = -w; x <= w; x++) { const v = x / w, rib = Math.abs(mod(v * 5 + 0.5, 1) - 0.5); let q = 0.74 - v * 0.24 - u * 0.12 + (rib < 0.12 ? -0.3 : rib > 0.4 ? 0.12 : 0) + (N(x * 0.4, k * 0.6, 3) - 0.5) * 0.14; if (Math.abs(x) === w) q -= 0.22; rr(g, CX0 + x, y, 1, 1, pk(Y, cl(q, 0.02, 0.99), x + 40, y)); } }
      // 屋簷：一道紅、一道金，兩個角往上翹
      rr(g, CX0 - 23, 22, 47, 1, Y[4]); rr(g, CX0 - 23, 23, 47, 2, R[2]); rr(g, CX0 - 23, 23, 47, 1, R[3]); rr(g, CX0 - 22, 25, 45, 1, Y[1]); for (let x = -21; x <= 21; x += 3) rr(g, CX0 + x, 24, 1, 1, Y[4]);
      for (const s of [-1, 1]) { rr(g, CX0 + s * 24, 21, 1, 3, Y[3]); rr(g, CX0 + s * 25, 19, 1, 3, Y[4]); rr(g, CX0 + s * 26, 18, 1, 2, Y[5]); rr(g, CX0 + s * 24, 24, 1, 1, R[1]); }
      // 頂座和金龍
      rr(g, CX0 - 4, 10, 9, 2, R[2]); rr(g, CX0 - 4, 10, 9, 1, Y[4]); bit(g, CX0 - 7, 0, DRAGON, DC);
      // 轎身：四根紅柱，兩邊是繡雲的黃緞子
      for (let y = 26; y < 54; y++) for (let x = -16; x <= 16; x++) { const a = Math.abs(x); if (a <= DW) continue; let C = Y, q = 0.62 - x * 0.012 - (y - 26) * 0.006 + (N(x * 0.5, y * 0.3, 9) - 0.5) * 0.16; if (a >= 15 || a === 9 || a === 10) { C = R; q = (a === 16 || (x < 0 ? a === 10 : a === 9)) ? 0.7 : 0.42; } rr(g, CX0 + x, y, 1, 1, pk(C, cl(q, 0.02, 0.99), x + 40, y)); }
      for (const s of [-1, 1]) { const x = CX0 + s * 12.5 - 0.5; for (const y of [30, 39, 47]) bit(g, R0(x) - 1, y, ['.oo.', 'o..o', '.o.o', '..o.'], { o: y === 39 ? R[3] : Y[1] }, s > 0); rr(g, R0(x) - 1, 36, 4, 1, Y[1]); rr(g, R0(x) - 1, 45, 4, 1, Y[1]); }
      rr(g, CX0 - 16, 26, 33, 1, 'rgba(60,16,10,.55)');
      // 門楣
      rr(g, CX0 - DW - 2, 26, DW * 2 + 5, 2, R[1]); rr(g, CX0 - DW - 1, 26, DW * 2 + 3, 1, Y[3]); rr(g, CX0 - 2, 26, 5, 2, Y[4]); rr(g, CX0, 26, 1, 2, R[3]);
      // 轎底：紅漆、描金的蓮瓣
      rr(g, CX0 - 18, 53, 37, 4, R[1]); rr(g, CX0 - 18, 53, 37, 1, Y[4]); rr(g, CX0 - 18, 54, 37, 1, R[3]); for (let x = -17; x <= 16; x += 4) { rr(g, CX0 + x, 55, 3, 1, Y[3]); rr(g, CX0 + x + 1, 56, 1, 1, Y[2]); } rr(g, CX0 - 17, 57, 4, 1, R[0]); rr(g, CX0 + 14, 57, 4, 1, R[0]);
      return (BODY = c);
    };
    // 轎簾：黃緞子上繡一條團龍，最底下是海水江崖。u 掀起多少（右邊先起來，因為總管站在旁邊掀）
    let VEIL = null; const veil = () => {
      if (VEIL) return VEIL; const c = document.createElement('canvas'), w = DW * 2 + 1, h = DB - DT + 1; c.width = w; c.height = h; const g = c.getContext('2d'), pk = B().pick;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) rr(g, x, y, 1, 1, pk(Y, cl(0.66 + sin(x * 1.15 + 0.6) * 0.13 - (y < 2 ? 0.24 : 0), 0.02, 0.99), x, y));
      bit(g, 2, 4, ROUND, RC); for (let x = 0; x < w; x++) { const a = R0(sin(x * 1.5) * 0.9); rr(g, x, h - 6 + a, 1, 6 - a, SEA[1]); rr(g, x, h - 6 + a, 1, 1, SEA[3]); rr(g, x, h - 3, 1, 1, SEA[2]); rr(g, x, h - 2, 1, 1, SEA[0]); } rr(g, 0, h - 1, w, 1, R[2]);
      return (VEIL = c);
    };
    const tassel = (g, x, y, n, sw) => { for (let k = 0; k < n; k++) rr(g, x + sw * (k / n) * 1.4, y + k, 1, 1, k === 0 ? Y[4] : k === 1 ? Y[2] : k & 1 ? R[3] : R[2]); };
    const pole = (g, x, y) => { rr(g, x - 50, y, 101, 2, R[1]); rr(g, x - 50, y, 101, 1, R[3]); for (const s of [-1, 1]) { rr(g, x + (s < 0 ? -53 : 50), y - 1, 4, 3, Y[3]); rr(g, x + (s < 0 ? -53 : 50), y - 1, 4, 1, Y[5]); rr(g, x + s * 52, y, 1, 1, '#1a1010'); } };
    const PR = {
      jiao242(g, x, y, t, e) {
        const d = on('down242'), op = on('open242'), st = on('step242'), mv = !!e.moving, k = d < 0 ? 0 : ease(d / 0.7), sit = k >= 1, b = mv ? (Math.floor(t * 4.6) & 1) : 0, by = y - R0(7 * (1 - k)) - b, guest = ent('o:黃衣貴客'), u = op < 0 ? 0 : ease(op / 0.9);
        rr(g, x - 24, y - 1, 49, 4, 'rgba(0,0,0,.24)'); rr(g, x - 18, y + 3, 37, 1, 'rgba(0,0,0,.14)');
        // 遠的那一邊
        for (const [i, dx] of [-41, -28, 28, 41].entries()) man(g, MEN[i], x + dx, y - 5, t, mv, sit); pole(g, x, by - 8);
        const L = x - CX0, T = by - CH + 1; g.drawImage(body(), L, T);
        // 門裡面：暗紅的底、黃靠墊，坐在裡面的人
        const dx0 = x - DW, dy0 = T + DT, dh = DB - DT + 1, dw = DW * 2 + 1;
        if (u > 0) {
          for (let j = 0; j < dh; j++) rr(g, dx0, dy0 + j, dw, 1, j < 4 ? '#2a0e0c' : j < 12 ? '#4a1812' : '#5e2016'); rr(g, dx0 + 2, dy0 + 6, dw - 4, 14, Y[2]); rr(g, dx0 + 2, dy0 + 6, dw - 4, 1, Y[4]); for (let i = 0; i < 4; i++) rr(g, dx0 + 4 + i * 3, dy0 + 9 + (i & 1) * 4, 1, 1, Y[4]); rr(g, dx0 + 1, dy0 + 20, dw - 2, dh - 20, R[2]); rr(g, dx0 + 1, dy0 + 20, dw - 2, 1, R[3]);
          if (!guest && st < 0) { const s = getCharSprite(EMPEROR.judge.look).idle; g.drawImage(s, 0, 0, 12, 14, x - 6, dy0 + 9, 12, 14); }
        }
        const V = veil(); if (u < 0.99 || u > 0) for (let i = 0; i < dw; i++) { const h = R0(dh * (1 - u * (0.6 + 0.26 * i / dw))); g.drawImage(V, i, dh - h, 1, h, dx0 + i, dy0, 1, h); }
        // 簷角和簷下的流蘇
        const sw = sin(t * (mv ? 6 : 1.6)) * (mv ? 1.2 : 0.6); for (let i = -20; i <= 20; i += 4) tassel(g, x + i, T + 26, 3, sw * 0.5); tassel(g, x - 25, T + 24, 9, sw); tassel(g, x + 25, T + 24, 9, sw);
        const gl = mod(t * 0.4, 1); if (gl < 0.4) { const X = x - 5 + gl * 24, a = sin(gl / 0.4 * PI); al(g, a, () => { rr(g, X, T + 3, 1, 3, '#fffdf0'); rr(g, X - 1, T + 4, 3, 1, '#fffdf0'); }); }
        // 近的那一邊。走下來的人在轎槓前面
        if (u > 0.3) { al(g, ease((u - 0.3) / 0.4), () => { rr(g, x - 7, y + 4, 15, 1, 'rgba(0,0,0,.3)'); rr(g, x - 7, y + 1, 15, 3, R[2]); rr(g, x - 7, y + 1, 15, 1, Y[3]); rr(g, x - 6, y + 3, 2, 1, R[0]); rr(g, x + 5, y + 3, 2, 1, R[0]); }); }
        if (u <= 0.3) pole(g, x, by - 3); else for (const s of [-1, 1]) { rr(g, s < 0 ? x - 50 : x + 11, by - 3, 40, 2, R[1]); rr(g, s < 0 ? x - 50 : x + 11, by - 3, 40, 1, R[3]); rr(g, x + (s < 0 ? -53 : 50), by - 4, 4, 3, Y[3]); }   // 掀簾以前，門前那一段轎槓先抽掉
        if (u > 0) { const a = u * (st >= 0 ? 1 : 0.7); glow(g, x, y - 14, 30, '#ffd860', 0.34 * a); for (let i = 0; i < 16; i++) { const v = mod(hs(i, 3) + t * (0.16 + hs(i, 4) * 0.12), 1); al(g, a * sin(v * PI), () => rr(g, x + (hs(i, 5) - 0.5) * 44 + sin(v * 6 + i) * 2, y + 6 - v * 42, 1, i % 4 ? 1 : 2, i % 3 ? '#ffe890' : '#fffbe0')); } }
        if (st >= 0 && !guest) { const v = ease(st / 1.1), s = getCharSprite(EMPEROR.judge.look), im = st < 1.1 && Math.floor(st * 5) & 1 ? s.walk : s.idle; rr(g, x - 4, y - 2 + v * 9, 8, 2, 'rgba(0,0,0,.25)'); g.drawImage(im, x - 6, R0(y - 22 + v * 11)); }
        for (const [i, dx] of [-41, -28, 28, 41].entries()) man(g, MEN[3 - i], x + dx, y + 5, t, mv, sit);
      },
      // 龍旗：明黃的底，火焰邊，旗面一格一格跟著風起伏
      qi242(g, x, y, t, e) {
        const f = e.id === 'p:qi242b' ? -1 : 1, b = man(g, ESC[f > 0 ? 0 : 1], x, y, t, e.moving), X = x + 6 * f, T = y - 50 - b; rr(g, X, T, 1, 47, '#6a4424'); rr(g, X, T, 1, 47, R[2]); rr(g, X - 1, T - 3, 3, 3, Y[4]); rr(g, X, T - 5, 1, 2, Y[5]);
        for (let i = 0; i < 20; i++) { const w = sin(t * 3.1 - i * 0.42 + f) * (0.4 + i * 0.09), h = 17 - Math.abs(i - 9) * 0.1, xx = X + f * (i + 1), q = 0.62 + sin(t * 3.1 - i * 0.42 + f + 1) * 0.2; for (let j = 0; j < h; j++) { const edge = j < 2 || j > h - 3 || i > 17; rr(g, xx, T + 1 + j + w, 1, 1, edge ? (hs(i >> 1, j >> 1) > 0.4 ? R[3] : '#f09a3c') : B().pick(Y, cl(q, 0.02, 0.99), i, j)); } }
        for (let j = 0; j < ROUND.length; j++) for (let i = 0; i < 13; i++) { const c = ({ g: '#1f5a8c', G: '#2f7ab0', W: '#e8f6ff', k: '#101018', r: '#d8402c' })[ROUND[j][i]]; if (c) { const n = f > 0 ? i + 3 : 15 - i, w = sin(t * 3.1 - n * 0.42 + f) * (0.4 + n * 0.09); rr(g, X + f * (n + 1), T + 3 + j + w, 1, 1, c); } }
      },
      // 黃羅傘：三層垂下來的黃綢
      san242(g, x, y, t, e) {
        const b = man(g, ESC[1], x, y, t, e.moving), X = x - 5, T = y - 58 - b; rr(g, X, T + 6, 1, 50, R[2]); rr(g, X + 1, T + 6, 1, 50, R[0]);
        for (let k = 0; k < 7; k++) { const w = R0(Math.sqrt(1 - Math.pow(1 - (k + 1) / 7, 2)) * 15); for (let i = -w; i <= w; i++) rr(g, X + i, T + k, 1, 1, B().pick(Y, cl(0.78 - i * 0.018 - (Math.abs(mod(i / Math.max(3, w) * 3 + 0.5, 1) - 0.5) < 0.1 ? 0.28 : 0), 0.02, 0.99), i + 20, k)); }
        rr(g, X - 1, T - 4, 3, 4, Y[3]); rr(g, X, T - 5, 1, 1, Y[5]); const sw = sin(t * (e.moving ? 5 : 1.4)) * (e.moving ? 1.2 : 0.6);
        for (let L = 0; L < 3; L++) for (let i = -15; i <= 15; i++) { const y0 = T + 7 + L * 6, s = sw * (L + 1) * 0.3, q = 0.6 + sin(i * 0.9 + L + t * 0.6) * 0.15 - L * 0.04; for (let j = 0; j < 5; j++) rr(g, X + i + s, y0 + j, 1, 1, B().pick(Y, cl(q - j * 0.03, 0.02, 0.99), i + 20, j + L)); rr(g, X + i + s, y0 + 5, 1, 1, i % 2 ? R[2] : R[3]); if (i % 5 === 0) rr(g, X + i + s, y0 + 2, 1, 1, R[3]); }
        for (const s of [-1, 1]) tassel(g, X + s * 15, T + 25, 6, sw);
      },
      // 開道的大鑼
      luo242(g, x, y, t, e) {
        const b = man(g, ESC[0], x, y, t, e.moving), h = on('luo242'), v = h >= 0 && h < 1.4 ? h : -1, X = x - 9 + (v >= 0 ? sin(v * 26) * 1.3 * (1 - v / 1.4) : 0), Q = y - 9 - b; line(g, x - 4, y - 12 - b, X, Q - 5, '#8a6a3a', 1);
        for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const r = Math.hypot(i, j); if (r > 5.3) continue; rr(g, X + i, Q + j, 1, 1, r > 4.3 ? Y[1] : r < 1.8 ? Y[4] : B().pick(Y, cl(0.62 - (i + j) * 0.05, 0.02, 0.99), i + 9, j + 9)); }
        const m = v >= 0 && v < 0.25 ? 1 - v * 4 : 0; line(g, x + 3, y - 8 - b, X + 7 - m * 4, Q - 3 + m * 3, '#6a4424', 1); rr(g, X + 5 - m * 4, Q - 5 + m * 3, 3, 3, R[3]);
        if (v >= 0) for (let k = 0; k < 2; k++) { const r = 7 + (v + k * 0.22) * 16; al(g, 0.7 * (1 - v / 1.4), () => { for (let a = 0; a < 24; a++) rr(g, X + Math.cos(a / 24 * PI * 2) * r, Q + sin(a / 24 * PI * 2) * r * 0.8, 1, 1, '#fff0b0'); }); }
      },
    };
    Object.assign(Village141.PROP197, PR);
    for (const k in PR) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
    Stage140.look('p:qi242b', { prop197: 'qi242', skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
  }
})();
