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
