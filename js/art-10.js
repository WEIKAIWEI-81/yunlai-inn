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
    const LAVA = P.LAVA;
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
      for (const [cx, y] of Q7.spout) P.fallsLive(g, t, low ? cx - 2 : cx - 4, low ? 3 : 8, y + 8, R0(at(cx)) + (low ? 2 : 1), P.LAVA, cx, { sp: low ? 14 : 30, drops: low ? 1 : 3 });   // 跟背景那兩道是同一條，整條往下流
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

  // 山門石階：兩棵楓樹一直落葉，髮帶和草被風吹著，遠山的霧慢慢飄；晚課的吆喝聲一響，幾隻鳥從右邊的樹上飛起來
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
      if (b >= 0 && b < 8) for (let k = 0; k < 7; k++) { const u = b - 0.25 - k * 0.2; if (u < 0) continue; const x = 288 + hs(k, 7) * 14 - u * (30 + hs(k, 8) * 10), y = 52 + hs(k, 6) * 6 - Math.sin(Math.min(1, u / 1.7) * 1.57) * (36 + hs(k, 9) * 9) - u * 0.8, fl = Math.floor(t * 8 + k) % 2, C = [46, 56, 70]; if (x < -3) continue; (fl ? [[-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1]] : [[-2, 1], [-1, 0], [0, 0], [1, 0], [2, 1]]).forEach(([a, e]) => dot(o, x + a, y + e, C)); }
      // v245（作者 2027-01-01）：打烊以後才上山，聽到的是晚課。白天的圖壓成夜色，石燈籠點起來
      for (let i = 0; i < o.length; i += 4) { o[i] = o[i] * 0.4 + 6; o[i + 1] = o[i + 1] * 0.48 + 10; o[i + 2] = o[i + 2] * 0.62 + 28; }
      lampG(o, t, 241, 138, 30, 0, 1); glow(o, 241, 138, 7, [120, 86, 30], 0.7 + 0.2 * wob(t, 3), null); } };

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
  // 劇情地點借夜探那一層會動的東西（王關的遠景、封鎖不要）；前面的樹、屋簷用劇情這一張的顏色再蓋一次
  const decoAt = Village141.deco = (g, t, id) => {
    if (!Explore.deco[id]) return; const F = Far180.FAR, f = F[id]; g.save();
    try { delete F[id]; Explore.nearSrc = Village141.now; Explore.deco[id](g, t); } catch (e) { Dbg.err(e, 'v236outbg'); } finally { Explore.nearSrc = null; if (f) F[id] = f; g.restore(); }
  };
  const place = (id, name, paint, live = {}) => {   // live.map：天色、站在橋面上這類設定；live.spot：這個地方的站位（v238）
    Village141.paint(id, name, paint); Stage140.MAP[id] = Object.assign({ sky: { season: 0, wx: 'sunny' } }, live.map); if (live.spot) Stage140.SPOT[id] = live.spot;
    Village141.live[id] = { back(g, t) { if (live.deco) decoAt(g, t, live.deco); if (live.back) live.back(g, t); }, front(g, t) { if (live.front) live.front(g, t); } };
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

// ===== [v245floor] 孤峰劍冢「鐵索寒橋」、摘星台「司星廢殿」的背景，鐵角岩羊、掌燈星偶 =====
// 用途：作者 2027-01-01「劍心崖跟摘星台的前面再穿插一張圖」。樓層登記在 battle-05.js 的 FLOORS245，名稱和等級也在那裡
//  ・Kit245 是 v245 的背景共用的小工具（隱藏祕境的圖也用它），live(id, fn) 登記每一格重畫的東西（跟 art-08 的 LIVE 一樣用 save／restore 包著）
//  ・j1b：人站在橋面上，後面那條鐵索掛滿了打壞的劍，遠處是雲海和雪山；前排幾把會跟著風擺
//  ・x1b：屋頂塌了一半的大殿，後牆整面都是小抽屜，星光從破洞照到地上；紙條會從抽屜裡慢慢飄下來
const Kit245 = (() => {
  const P = typeof window !== 'undefined' ? window.BG43 : null; if (!P) return null;
  const H = P.hash, N = P.vnoise, cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), R0 = Math.round, TAU = Math.PI * 2, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bay = (x, y) => BAY[(y & 3) * 4 + (x & 3)] / 16;
  const pick = (pal, t, x, y) => pal[cl(Math.floor(t * pal.length + (bay(x, y) - 0.47) * 0.8), 0, pal.length - 1)];
  const rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), R0(w), R0(h)); };
  const HEX = new Map(), hex = (c) => { let v = HEX.get(c); if (!v) { v = P.hex(c); HEX.set(c, v); } return v; };
  const paint = (g, x0, y0, x1, y1, fn) => {   // 一格一格算：回傳顏色、null 不畫、[顏色, 幾成] 蓋一層
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(320, Math.ceil(x1)); y1 = Math.min(180, Math.ceil(y1)); if (x1 <= x0 || y1 <= y0) return;
    const w = x1 - x0, im = g.getImageData(x0, y0, w, y1 - y0), d = im.data;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const c = fn(x, y); if (!c) continue; const i = ((y - y0) * w + x - x0) * 4;
      if (typeof c === 'string') { const q = hex(c); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255; } else { const q = hex(c[0]), k = c[1]; for (let j = 0; j < 3; j++) d[i + j] += (q[j] - d[i + j]) * k; d[i + 3] = 255; }
    }
    g.putImageData(im, x0, y0);
  };
  const shine = (g, x0, y0, x1, y1, c, f, step = 6, k = 0.8) => paint(g, x0, y0, x1, y1, (x, y) => { const v = f(x, y); if (v <= 0) return null; const q = Math.floor(cl(v) * step + bay(x, y)) / step; return q > 0 ? [c, q * k] : null; });   // 照上去的光：分階、用網點接
  const alpha = (g, a, fn) => { const a0 = g.globalAlpha; g.globalAlpha = a0 * cl(a); try { fn(); } finally { g.globalAlpha = a0; } };
  const live = (id, fn) => { const prev = Explore.deco[id]; Explore.deco[id] = (g, t, force) => { if (prev) prev(g, t, force); if (typeof Amb180 !== 'undefined') Amb180.at = force ? null : id; g.save(); try { fn(g, t); } finally { g.restore(); } }; };
  // 一把掛著的斷劍：(x, y) 掛的地方、n 幾格鏈子、len 劍身多長、a 歪多少
  const hung = (g, x, y, n, len, a, seed, dim) => {
    const q = (k) => H(seed, k, 245), f = (c) => (dim ? P.mix(c, dim[0], dim[1]) : c), at = (d) => [x + Math.sin(a) * d, y + Math.cos(a) * d], dt = (d, s, w, c) => { const [X, Y] = at(d); rr(g, X + s, Y, w, 1, f(c)); };
    for (let i = 0; i < n; i++) dt(i, 0, 1, i % 2 ? '#8a93a4' : '#4a5262');
    dt(n, 0, 2, '#9a7c4a'); for (let i = 1; i < 5; i++) dt(n + i, 0, 2, i % 2 ? '#3a2a26' : '#6a4a40'); dt(n + 5, -2, 6, '#b8965a'); dt(n + 6, -2, 6, '#5e4828');
    const rust = q(1) > 0.5; for (let i = 0; i < len; i++) { if (i > len - 3 && q(20 + i) > 0.5) { dt(n + 7 + i, q(3) > 0.5 ? 1 : 0, 1, '#7c8798'); continue; } const r = rust && N(i * 0.5, seed, 5) > 0.56; dt(n + 7 + i, 0, 1, r ? '#8a5c44' : '#dfe8f2'); dt(n + 7 + i, 1, 1, r ? '#5a3c34' : '#8290a6'); if (len > 11) dt(n + 7 + i, 2, 1, r ? '#42302e' : '#4e5b72'); }
  };
  return { P, H, N, cl, R0, TAU, bay, pick, rr, paint, shine, alpha, live, hung, sh: P.shade, mix: P.mix };
})();

(function () {
  if (!Kit245 || typeof FLOOR_ART === 'undefined') return;
  const { P, H, N, cl, R0, pick, rr, paint, shine, alpha, live, hung, sh, mix } = Kit245;

  // ---------- 鐵索寒橋 ----------
  const sag = (x) => 62 + 44 * (1 - ((x - 160) / 176) ** 2), low = (x) => 100 + 26 * (1 - ((x - 160) / 176) ** 2);   // 後面那兩條鐵索（上面一條、腰間一條）往中間垂
  const SW = Array.from({ length: 25 }, (_, i) => { const x = 22 + i * 11.6 + (H(i, 1, 9) - 0.5) * 6; return { x, n: 3 + R0(H(i, 2, 9) * 7), len: 7 + R0(H(i, 3, 9) * 9), s: i * 3 + 1 }; });
  const iron = (g, y, w) => { for (let x = 12; x < 308; x++) { const Y = R0(y(x)), k = x % 5; rr(g, x, Y, 1, w, k < 3 ? '#4c5568' : '#232a38'); if (k === 1) rr(g, x, Y, 1, 1, '#b4c0d2'); if (w > 2 && k === 4) rr(g, x, Y + 1, 1, 1, '#8a96aa'); } };
  FLOOR_ART.j1b = (g, R) => {
    P.ditherGrad(g, 0, 128, ['#1c2b4e', '#2b4470', '#466a98', '#7296bc', '#a6c0d8', '#d2dfe8']);
    if (P.wet) P.rainSky(g, { x: 236, y: 26, rad: 11, c: '#f4f6fc' }); else for (let i = 0; i < 26; i++) rr(g, H(i, 1, 3) * 320, H(i, 2, 3) * 34, 1, 1, i % 4 ? '#8ea6cc' : '#eaf2ff');   // 下雪的晚上跟劍冢其他幾層一樣滿天的雲
    P.range(g, 120, 78, { seed: 21, n: 7, c: '#7e9abc', lit: '#b4cadf', dark: '#5a779e', mist: '#c6d6e4', snow: '#eef5fb', haze: 0.4, sharp: 1.25 });
    P.range(g, 130, 58, { seed: 34, n: 5, c: '#5c7a9e', lit: '#98b2cc', dark: '#3e5a80', mist: '#b8cadc', snow: '#f4f9fd', haze: 0.26, sharp: 1.3 });
    P.cloudSea(g, R, 124, 26, '#f2f7fb', '#bccddd', '#8ca4c0'); P.cloudSea(g, R, 146, 24, '#dbe6f0', '#9fb4cb', '#7089a8');
    // 兩頭的山壁：鐵索釘在石頭裡
    const CL = ['#0e1424', '#1b263c', '#2c3b56', '#435673', '#647b9b', '#9ab0cb'], SN = '#eef5fb';
    P.bluff(g, { x0: 0, x1: 44, y0: 0, y1: 150, inside: (x, y) => x < 27 - y * 0.05 + (N(y * 0.07, 1, 4) - 0.5) * 18, pal: CL, bw: 18, lh: 20, cw: 8, ch: 12, seed: 5, snow: SN, snowH: 4, rim: 0.4 });
    P.bluff(g, { x0: 274, x1: 320, y0: 0, y1: 150, inside: (x, y) => x > 294 + y * 0.03 + (N(y * 0.07, 2, 8) - 0.5) * 18, pal: CL, bw: 18, lh: 20, cw: 8, ch: 12, seed: 8, snow: SN, snowH: 4, rim: 0.4 });
    iron(g, low, 2); iron(g, sag, 3);
    for (const x of [64, 112, 160, 208, 256]) { const a = R0(sag(x)), b = 140; for (let y = a; y < b; y++) rr(g, x, y, 1, 1, (y & 3) < 2 ? '#5a6478' : '#2a3242'); rr(g, x - 1, a, 3, 3, '#7e8a9e'); }   // 上下拉住橋面的鐵鍊
    for (const s of SW) hung(g, s.x, sag(s.x) + 3, s.n, s.len, (H(s.s, 7, 2) - 0.5) * 0.2, s.s, ['#9ab0c8', 0.12]);
    // 橋面：一條一條橫鋪的木板，縫裡看得到底下的雲，靠後面那一邊結著霜
    P.deck(g, 139, '#6e5c4c', { hz: 62, vx: 160, bw: 17, seed: 11, lip: false, tone: (x, y) => 0.02 - Math.abs(x - 160) / 900 });
    paint(g, 0, 139, 320, 180, (x, y) => { const k = (y - 62) / 118, bx = (x - 160) / k, seam = ((bx / 17) % 1 + 1) % 1, fr = N(bx * 0.06, y * 0.1, 31) * 0.8 + N(bx * 0.4, y * 0.5, 7) * 0.34 - (y - 139) / 90; if (seam < 0.07) return y < 150 ? '#5c7390' : '#2a3242'; if (fr > 0.66) return pick(['#9aaabc', '#c6d4e2', '#eaf2f9'], (fr - 0.66) * 3.4, x, y); return null; });
    for (let x = 0; x < 320; x++) { const s = N(x * 0.1, 1, 41); rr(g, x, 138, 1, 2, s > 0.4 ? '#eef5fb' : '#8a7662'); rr(g, x, 140, 1, 1, '#3a3028'); rr(g, x, 176, 1, 4, x % 5 < 3 ? '#3c4456' : '#161b28'); if (x % 5 === 1) rr(g, x, 176, 1, 1, '#a4b0c4'); }   // 靠外面那條鐵索貼著畫面下緣
    return { L: [], fx: ['fog', 'sparkles'] };
  };
  const SWAY = [[40, 1], [93, 4], [142, 7], [186, 2], [231, 5], [279, 8]];
  live('j1b', (g, t) => {
    const gust = 0.5 + 0.5 * Math.sin(t * 0.5) * Math.sin(t * 0.23 + 1);
    for (const [x, s] of SWAY) hung(g, x, sag(x) + 3, 5 + (s % 4) * 2, 12 + (s % 3) * 2, Math.sin(t * (1.5 + s * 0.06) + s * 1.7) * (0.06 + gust * 0.14), s * 5 + 2);
    for (let i = 0; i < 16; i++) { const p = (t * (0.1 + H(i, 1, 6) * 0.1) + H(i, 2, 6)) % 1, y = 20 + H(i, 3, 6) * 130 + Math.sin(t + i) * 3; alpha(g, Math.sin(p * Math.PI) * 0.75, () => rr(g, p * 360 - 20, y + p * 18, i % 3 ? 1 : 2, 1, '#ffffff')); }   // 風捲起來的雪粉
    const k = (t * 0.7) % 9; if (k < 1) { const s = SW[(Math.floor(t * 0.7 / 9) * 7 + 3) % SW.length]; alpha(g, Math.sin(k * Math.PI), () => { const y = sag(s.x) + s.n + 13; rr(g, s.x - 2, y, 6, 1, '#ffffff'); rr(g, s.x, y - 2, 1, 5, '#ffffff'); }); }   // 劍碰到劍，亮一下
  });

  // ---------- 司星廢殿 ----------
  // 屋頂的破洞：一圈參差不齊的邊
  const hole = (x, y) => 1 - Math.hypot((x - 176) / 92, (y - 6) / 42) + (N(x * 0.09, y * 0.12, 61) - 0.5) * 0.42;
  const beam = (x, y) => { const a = 176 + (y - 40) * 0.5, w = 26 + (y - 40) * 0.56; return y > 40 && x > a - w && x < a + w; };   // 星光照下來的那一束
  const SLIP = [[74, 74], [128, 92], [214, 70], [262, 88], [44, 96]];
  FLOOR_ART.x1b = (g, R) => {
    const W5 = ['#0d0b20', '#1a1638', '#2a2352', '#3d346c', '#5a4e8c', '#8678b4'], WD = ['#140e1e', '#241a30', '#3a2b44', '#57415a', '#7c6070', '#a88c8c'];
    P.ditherGrad(g, 0, 70, ['#070a24', '#101a44', '#1e2f68', '#36508c']); P.galaxy(g, [96, -6, 270, 62], 22, 64, { seed: 8 });
    for (let i = 0; i < 60; i++) { const x = 84 + H(i, 1, 5) * 186, y = H(i, 2, 5) * 50; rr(g, x, y, 1, 1, i % 5 ? '#9ab0e0' : '#ffffff'); if (i % 11 === 0) { rr(g, x - 1, y, 3, 1, '#dce8ff'); rr(g, x, y - 1, 1, 3, '#dce8ff'); } }
    // 後牆和屋頂：一格一格的小抽屜；破洞外面就是星空
    paint(g, 0, 0, 320, 136, (x, y) => {
      const h = y < 52 ? hole(x, y) : -1; if (h > 0) return null; if (h > -0.055) return pick(WD, 0.72 + h * 4, x, y);
      if (y < 34) { const s = Math.abs(((x - 160) * (1 + (34 - y) * 0.012)) % 19), b = y % 12; return pick(WD, (s < 2 ? 0.52 : 0.2) + (b < 2 ? 0.16 : 0) + (N(x * 0.2, y * 0.4, 7) - 0.5) * 0.2, x, y); }   // 椽子
      if (y < 42) { const q = y - 34; return pick(['#1c1430', '#4a2a40', '#7c4450', '#b87a50', '#e8c070'], [0.95, 0.5, 0.3, 0.55, 0.62, 0.4, 0.16, 0.05][q] + ((x % 16) < 8 && q > 2 && q < 6 ? 0.2 : 0), x, y); }   // 橫樑上的彩畫
      const cw = 13, ch = 11, i = Math.floor(x / cw), j = Math.floor((y - 42) / ch), fx = x - i * cw, fy = y - 42 - j * ch, gone = H(i, j, 3) > 0.93, out = H(i, j, 4) > 0.9;
      let t = 0.34 + (H(i, j, 1) - 0.5) * 0.14 + (N(x * 0.1, y * 0.9, 5) - 0.5) * 0.14 + (beam(x, y) ? 0.2 : 0) - Math.abs(x - 176) / 900;
      if (fx === 0 || fy === 0) return pick(WD, 0.05, x, y); if (gone) return pick(WD, fy < 4 ? 0.02 : 0.12, x, y); if (fx === 1 || fy === 1) t += 0.2; if (fx === cw - 1 || fy === ch - 1) t -= 0.2;
      if (out && fy > ch - 4) t += 0.28; if (fx > 3 && fx < 10 && fy > 2 && fy < 5) return pick(['#6a5c50', '#a89878', '#d8cba6'], H(x, y, 9) > 0.66 ? 0.05 : 0.55 + (beam(x, y) ? 0.4 : 0), x, y);   // 寫著星星名字的紙籤
      if (fx > 5 && fx < 8 && fy > 6 && fy < 9) return fy === 7 ? '#e8c070' : '#8a6238'; return pick(WD, t, x, y);
    });
    // 四根柱子，最右邊那一根斷了
    for (const [x, y0] of [[18, 30], [96, 32], [238, 32], [298, 84]]) { P.column(g, x, y0, 140, 13, '#5c3450', { gold: '#c89a50' }); }
    for (let i = 0; i < 7; i++) rr(g, 292 + i * 2, 82 - H(i, 3, 2) * 5, 2, 6, WD[2 + (i & 1)]);
    // 斷掉的樑斜斜靠在牆上、靠牆的長梯
    paint(g, 224, 26, 300, 140, (x, y) => { const u = (x - 228) * 0.49 + (y - 28) * 0.872, v = (x - 228) * 0.872 - (y - 28) * 0.49; if (u < 0 || u > 122 || v < -4 || v > 5) return null; return pick(['#1c1226', '#3a2634', '#5e4248', '#8a6658', '#b89274'], v < -3 ? 0.95 : v > 3.4 ? 0.06 : 0.62 - v * 0.07 + (N(v * 0.9, u * 0.08, 3) - 0.5) * 0.5, x, y); });
    for (let y = 46; y < 138; y++) { const x = 54 + (138 - y) * 0.2; rr(g, x, y, 2, 1, '#8a6a50'); rr(g, x + 1, y, 1, 1, '#4a3440'); rr(g, x + 13, y, 2, 1, '#7a5a48'); rr(g, x + 14, y, 1, 1, '#3a2834'); if (y % 9 === 0) { rr(g, x + 2, y, 11, 1, '#a88664'); rr(g, x + 2, y + 1, 11, 1, '#3a2834'); } }
    P.stoneFloor(g, 134, '#4a4470', { hz: 88, rowH: 13, tileW: 42, seed: 14, tone: (x, y) => -0.06 - Math.abs(x - 190) / 700 });
    shine(g, 60, 42, 320, 180, '#a8c0ff', (x, y) => { if (y < 134) return beam(x, y) ? 0.1 : 0; const d = Math.hypot((x - 212) / 88, (y - 156) / 19); return d < 1 ? (1 - d) * 0.95 : 0; }, 6, 0.6);
    // 地上一個銅星盤，碎瓦、掉下來的抽屜和紙條
    for (let a = 0; a < 90; a++) { const q = a / 90 * Math.PI * 2, x = 212 + Math.cos(q) * 40, y = 156 + Math.sin(q) * 10; rr(g, x, y, 1, 1, a % 3 ? '#9a7a48' : '#f0d088'); if (a % 9 === 0) rr(g, 212 + Math.cos(q) * 34, 156 + Math.sin(q) * 8, 2, 1, '#e8d8ff'); }
    for (let i = 0; i < 30; i++) { const x = 130 + H(i, 1, 8) * 186, y = 140 + H(i, 2, 8) * 36, w = 2 + R0(H(i, 3, 8) * 5); rr(g, x, y, w, 2, WD[2 + (i % 3)]); rr(g, x, y, w, 1, WD[4]); rr(g, x, y + 2, w, 1, '#120e24'); }
    for (const [x, y] of [[34, 148], [108, 168], [146, 146], [276, 170]]) { P.crate(g, x, y, 12, 6, '#7a5a5c', { d: 4, seed: x }); rr(g, x + 3, y - 7, 5, 2, '#e8dcc0'); rr(g, x + 14, y - 1, 6, 2, '#d8cba6'); }
    return { L: [{ x: 18, y: 104, c: '#ffcf80', r: 30 }], fx: ['sparkles', 'fog'] };
  };
  live('x1b', (g, t) => {
    for (let i = 0; i < 14; i++) { const p = (t * (0.03 + H(i, 1, 2) * 0.03) + H(i, 2, 2)) % 1, y = 42 + p * 112, x = 176 + (y - 40) * 0.5 + (H(i, 3, 2) - 0.5) * (52 + (y - 40) * 1.0) + Math.sin(t * 0.8 + i) * 3; alpha(g, Math.sin(p * Math.PI) * 0.8, () => rr(g, x, y, 1, 1, i % 3 ? '#c8d8ff' : '#fff0c0')); }   // 光裡的灰塵
    SLIP.forEach(([x, y], i) => { const p = (t * 0.07 + i * 0.21) % 1; if (p > 0.8) return; const k = p / 0.8, X = x + Math.sin(t * 1.4 + i * 2) * 7 * k + k * 12, Y = y + k * (156 - y), f = Math.sin(t * 3 + i); alpha(g, k < 0.06 ? k / 0.06 : k > 0.94 ? (1 - k) / 0.06 : 1, () => { rr(g, X, Y, Math.abs(f) > 0.4 ? 4 : 2, 2, '#f0e6c8'); rr(g, X, Y + 1, 2, 1, '#a89878'); }); });
    for (const [x, y, s] of [[150, 12, 0], [206, 20, 1.7], [122, 24, 3.1], [236, 9, 4.4]]) { const a = Math.max(0, Math.sin(t * 1.1 + s)); alpha(g, a, () => { rr(g, x - 2, y, 5, 1, '#dce8ff'); rr(g, x, y - 2, 1, 5, '#dce8ff'); rr(g, x, y, 1, 1, '#ffffff'); }); }
    const m = (t % 11) / 0.9; if (m < 1) alpha(g, Math.sin(m * Math.PI), () => { for (let i = 0; i < 12; i++) rr(g, 120 + m * 90 - i * 2, 4 + m * 30 - i * 0.7, 2, 1, i < 3 ? '#ffffff' : '#a8c0ff'); });
  });
})();

(function () {
  if (typeof MON_DRAW === 'undefined' || typeof SIZE58 === 'undefined' || !SIZE58.kit) return;
  const { posed, tube } = BOSS57.kit, { tf, quad, leg, poseOf } = SIZE58.kit;
  // 鐵角岩羊：矮壯的身體、一坨一坨捲捲的厚毛，兩支鐵角在耳朵旁邊捲一整圈，低下頭用角撞人
  MON_DRAW.goat245 = posed(function (P0, f, pose) {
    const { W, A, H, br: b } = poseOf(pose, f), P = A ? tf(P0, 18, 23, 1, -1.6, 0, -0.07) : H ? tf(P0, 18, 23, 1, 1.0, 0, 0.1) : W ? tf(P0, 18, 23, 1, 1.4, 0, 0.07) : P0;
    const foot = (x0, x1, L, y = 22.4) => leg(P, [x0, 17.4], [(x0 + x1) / 2 + 0.4, 19.6], [x1, y], 1.6, 1.2, L, 1.05, 'o');
    P.t(21.6, 11.4 + b, 24.2, 9.8 + b, 22.6, 14.0 + b, 'a');
    foot(18.0, A ? 19.4 : 17.2, 'c'); foot(11.0, A ? 6.6 : 9.4, 'c', A ? 21.0 : 22.2);
    // 身體：一坨一坨的毛，先墊一圈暗的再疊亮的，每一坨分得開
    for (let i = 0; i < 5; i++) { const x = 11.0 + i * 2.5; P.t(x - 1.6, 16.6 + b, x + 1.6, 16.6 + b, x + 0.5, 20.2 + b * 0.6, i % 2 ? 'b' : 'a'); }
    for (const [x, y, r] of [[20.6, 16.2, 2.5], [16.8, 16.8, 2.6], [13.0, 16.4, 2.7], [21.2, 12.8, 2.5], [17.6, 13.4, 3.0], [13.4, 13.0, 3.0], [19.0, 10.4, 2.3], [15.2, 9.8, 2.5], [11.4, 11.6, 2.5]]) { P.e(x + 0.5, y + 0.6 + b, r, r * 0.94, 'b'); P.e(x, y + b, r, r * 0.92, 'a'); }
    foot(19.6, A ? 22.0 : 19.8, 'b'); foot(12.4, A ? 8.8 : 11.8, 'b', A ? 21.6 : 22.6);
    // 頭：臉是深一點的灰，嘴邊白，鬍子垂到胸口
    const hx = A ? 4.8 : W ? 6.4 : 5.4, hy = (A ? 13.2 : W ? 12.4 : 11.0) + b, Q = tf(P, hx, hy, 1, 0, 0, A ? -0.3 : W ? -0.32 : H ? 0.2 : 0), cx = hx + 5.0, cy = hy - 1.5;
    const at = (t) => { const a = -2.55 + t * 5.0; return [Math.cos(a), Math.sin(a), 4.0 - t * 0.9, 1.9 - t * t * 1.35]; };
    const horn = (dx, dy, t1, L, g = 0) => { for (let i = 30; i >= 0; i--) { const [c, s, r, w] = at(i / 30 * t1); Q.e(cx + dx + c * r, cy + dy + s * r, w + g, w + g, L, !!g); } };
    horn(-2.4, -1.2, 0.34, 'c');
    Q.t(hx - 1.2, hy + 2.4, hx + 1.8, hy + 2.6, hx - 0.2, hy + 6.8, 'w');
    Q.e(hx + 0.6, hy - 0.2, 3.3, 3.1, 'c').e(hx - 2.0, hy + 1.3, 2.4, 1.8, 'w');
    Q.d(hx - 4.3, hy + 0.3, 'o', 0.9, 0.9); Q.l(hx - 3.6, hy + 2.3, hx - 1.2, hy + 2.4, 'o', 0.4, true);
    horn(0, 0, 1, 'o', 0.5); horn(0, 0, 1, 'k'); Q.e(cx, cy + 0.1, 1.4, 1.4, 'b');
    for (const t of [0.3, 0.52, 0.72]) { const [c, s, r, w] = at(t); Q.l(cx + c * (r - w), cy + s * (r - w), cx + c * (r + w), cy + s * (r + w), 'c-', 0.35, true); }   // 角上一節一節的紋
    for (const t of [0.14, 0.24]) { const [c, s, r] = at(t); Q.d(cx - 0.4 + c * (r + 0.4), cy - 0.4 + s * (r + 0.4), 'w', 1.0, 0.8); }
    if (H) Q.l(hx - 1.8, hy - 0.7, hx + 0.2, hy - 0.2, 'o', 0.5, true); else { Q.r(hx - 1.9, hy - 1.2, 2.2, 1.5, 'e', true); Q.r(hx - 1.3, hy - 0.5, 0.9, 0.8, 'o', true); Q.l(hx - 2.2, hy - 1.9, hx + 0.5, hy - 1.5, 'o', 0.5, true); }
    if (A) for (const [x, y, n] of [[0.2, 7.4, 2.0], [-2.0, 11.2, 2.4], [-2.2, 16.0, 2.0]]) P.l(x, y, x - n * 0.9, y + (y - 11.4) * 0.45, 'w', 0.5, true);
  });
  // 掌燈星偶：穿星官長袍的木偶，大頭圓臉、嘴邊兩條能開合的縫，烏紗帽兩邊伸出長翅，手裡的桿子吊著一盞星星燈
  MON_DRAW.lampdoll245 = posed(function (P0, f, pose) {
    const { W, A, H, br: b } = poseOf(pose, f), P = A ? tf(P0, 12, 23, 1, -1.2, 0, -0.08) : H ? tf(P0, 12, 23, 1, 1.0, 0, 0.12) : W ? tf(P0, 12, 23, 1, 0.8, 0, 0.06) : P0, s = f ? 0.5 : 0;
    P.e(11.0, 22.2, 1.9, 0.8, 'k').e(15.8, 22.2, 1.9, 0.8, 'k');
    // 後面那隻手：袖子、木頭關節
    P.l(17.0, 13.4 + b, 19.4, 16.6 + b, 'b', 2.6); P.e(19.8, 18.0 + b, 1.1, 1.0, 'h').e(20.0, 19.8 + b, 1.0, 1.2, 'h'); P.d(19.6, 18.8 + b, 'c', 0.8, 0.4);
    // 長袍：下襬一道金邊，袍子上三顆星
    quad(P, [10.2, 12.4 + b], [17.0, 12.4 + b], [19.2 + s, 21.4], [8.0, 21.4], 'a'); quad(P, [15.0, 12.8 + b], [17.0, 12.4 + b], [19.2 + s, 21.4], [16.4, 21.4], 'b');
    P.l(8.0, 20.9, 19.2 + s, 20.9, 'y', 0.9); P.l(10.4, 12.8 + b, 13.0, 15.2 + b, 'y', 0.7, true).l(16.2, 12.8 + b, 13.4, 15.2 + b, 'y', 0.7, true); P.r(9.2, 15.4 + b * 0.5, 8.6, 1.3, 'y'); P.r(12.6, 15.3 + b * 0.5, 1.5, 1.5, 'e', true);
    for (const [x, y] of [[10.8, 18.6], [16.8, 18.4]]) { P.d(x - 0.8, y - 0.1, 'e', 1.9, 0.7); P.d(x - 0.2, y - 0.8, 'e', 0.7, 2.0); } P.l(13.6, 17.0, 13.6, 20.2, 'b', 0.5, true);
    // 頭：木頭圓臉、兩顆漆黑的眼睛、腮紅，嘴角往下兩條縫
    const hx = 13.0, hy = 8.2 + b; P.r(hx - 0.8, hy + 3.2, 1.9, 1.6, 'c');
    P.e(hx, hy, 4.3, 3.9, 'h'); P.curve(hx + 2.6, hy - 2.6, hx + 1.8, hy - 0.6, hx + 3.0, hy + 1.2, 0.35, 'c', true, 8);
    const jaw = A || W ? 0.8 : 0; for (const x of [hx - 1.9, hx + 0.8]) P.l(x, hy + 1.9, x, hy + 3.6, 'c', 0.5, true); P.r(hx - 1.6, hy + 1.8, 2.3, 0.7 + jaw, 'o', true);
    if (H) { P.l(hx - 3.0, hy - 0.4, hx - 1.4, hy + 0.3, 'o', 0.5, true).l(hx + 0.6, hy + 0.3, hx + 2.2, hy - 0.4, 'o', 0.5, true); } else for (const x of [hx - 2.9, hx + 0.6]) { P.r(x, hy - 0.9, 1.5, 2.1, 'o', true); P.r(x + 0.1, hy - 0.8, 0.7, 0.7, 'w', true); }
    P.e(hx - 3.2, hy + 1.7, 0.8, 0.6, 'r', true).e(hx + 2.4, hy + 1.7, 0.8, 0.6, 'r', true);
    // 烏紗帽：前低後高，兩邊長長的帽翅
    P.l(hx - 4.0, hy - 3.1, hx - 8.0, hy - 3.9 + s * 0.4, 'k', 0.8).e(hx - 8.0, hy - 3.9 + s * 0.4, 1.5, 0.9, 'a'); P.l(hx + 4.0, hy - 3.1, hx + 7.8, hy - 3.9 + s * 0.4, 'k', 0.8).e(hx + 7.8, hy - 3.9 + s * 0.4, 1.5, 0.9, 'b');
    P.e(hx + 1.3, hy - 4.9, 3.0, 2.6, 'a').e(hx - 0.2, hy - 3.6, 4.2, 2.0, 'a'); P.r(hx - 4.2, hy - 3.0, 8.5, 1.1, 'y'); for (const [dx, dy, w, h] of [[-1.5, -4.5, 2.2, 0.7], [-0.8, -5.2, 0.7, 2.1]]) P.r(hx + dx, hy + dy, w, h, 'e', true);
    // 前面這隻手舉著桿子，星星燈吊在桿頭；出手的時候整盞燈送到臉前面，光往前照
    const nh = W ? [7.4, 11.6] : A ? [5.4, 14.6] : [7.4, 16.4 + b], tip = W ? [5.0, 4.4] : A ? [0.8, 9.0] : [2.4, 9.4 + b], lx = tip[0], ly = tip[1] + 3.6 + s * 0.3, R = A ? 2.9 : 2.5;
    P.l(nh[0] + 2.2, nh[1] + 3.4, tip[0], tip[1], 'c', 0.7); P.l(tip[0], tip[1], lx, ly - R, 'y', 0.35, true);
    P.l(11.2, 13.8 + b, nh[0] + 1.6, nh[1] - 0.6, 'a', 2.6); P.e(nh[0] + 1.3, nh[1] - 0.4, 1.0, 1.4, 'y', true); P.e(nh[0], nh[1], 1.2, 1.1, 'h');
    for (let i = 0; i < 5; i++) { const q = -Math.PI / 2 + i * Math.PI * 2 / 5, u = q + 0.63, v = q - 0.63; P.t(lx + Math.cos(q) * R * 1.3, ly + Math.sin(q) * R * 1.3, lx + Math.cos(u) * R * 0.62, ly + Math.sin(u) * R * 0.62, lx + Math.cos(v) * R * 0.62, ly + Math.sin(v) * R * 0.62, 'e', true); } P.e(lx, ly, R * 0.66, R * 0.66, 'e', true).e(lx - 0.2, ly - 0.2, R * 0.38, R * 0.38, 'w', true);
    P.l(lx, ly + R * 0.9, lx, ly + R + 1.9, 'r', 0.5, true);
    if (A) { for (const [dx, dy, r] of [[-3.0, -7.4, 1.9], [-3.6, 6.6, 1.6], [3.4, -9.6, 1.2]]) { P.l(lx + dx - r, ly + dy, lx + dx + r, ly + dy, 'e', 0.5, true); P.l(lx + dx, ly + dy - r, lx + dx, ly + dy + r, 'e', 0.5, true); P.d(lx + dx - 0.4, ly + dy - 0.4, 'w', 0.8, 0.8); } for (const q of [2.75, 3.53]) P.l(lx + Math.cos(q) * 4.2, ly + Math.sin(q) * 4.2, lx + Math.cos(q) * 5.6, ly + Math.sin(q) * 5.6, 'w', 0.5, true); }   // 照出去的星光
  });
  Object.assign(SIZE58, { goat245: 68, lampdoll245: 62 });
  if (MonArt.MAT43) { MonArt.MAT43.fur.goat245 = 1; MonArt.MAT43.wood.lampdoll245 = 1; }
})();

// ===== [v245hideart] 隱藏祕境的畫面：春夏四座的背景，加上八座小妖物的樣子 =====
// 用途：作者 2027-01-01「地圖的風格希望是跟依附的祕境有關連但截然不同風格」。每座三層（最後一層是首領），規則和劇情在 battle-12.js、story-12.js 的 v245hide
//  ・每一座一段，靜的用 FLOOR_ART 畫一次，會動的用 Kit245.live 每格畫；座標是 320×180，地面從 y=134 上下開始
//  ・這裡是藏鋒茶谷、紙鳶雲原、水榭戲園、蜃樓綠洲。中元鬼市、桂月蟾宮、冬眠谷、歲除鹽村的背景在 art-11.js 的 [v246hideart]
(function () {
  if (!Kit245 || typeof FLOOR_ART === 'undefined') return;
  const { P, H, N, cl, R0, TAU, pick, rr, paint, shine, alpha, live, sh, mix } = Kit245;
  // ====================== 這四座（藏鋒茶谷、紙鳶雲原、水榭戲園、蜃樓綠洲）共用的新畫筆，名字都用 a_ 開頭 ======================
  Object.assign(Glyph201.F, { 滿: '0424ff24207e4082ff0892ed2ab4d948b', 戲: '0f50853f429f3f42853fd5125f20a53f9', 周: '3ff2212212f92212fd2012f92894f9403', 谷: '0881042020700881042025fd1041041fc', 先: '1201201fe2204207ff09009009011160f', 封: '10278213f1027c211210a7c21021027c6', 劍: '3e14157e500577555555577522155148b' });
  const a_dot = (g, x, y, c) => { g.fillStyle = c; g.fillRect(R0(x), R0(y), 1, 1); };
  const A_BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], a_bay = (x, y) => (A_BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;   // 網點：回傳 0～1，拿來決定這一格要不要畫
  const a_layer = (fn) => { const c = PX.canvas(320, 180), q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingEnabled = false; fn(q); return c; };
  // 會動的東西平常也畫在圖裡（縮圖、劇情借這張圖的時候才看得到）：畫它之前先叫 a_plate 記住後面的樣子，動的時候用 a_wipe 貼回去再畫一次
  const a_back = {}, a_mask = {}, a_lid = {};
  const a_plate = (id, g) => { a_back[id] = { c: a_layer((q) => q.drawImage(g.canvas, 0, 0)), ok: false }; };
  const a_clean = (id) => { const q = a_back[id]; if (q && !q.ok) { q.ok = true; ArtBg.polish(q.c, id); } return q && q.c; };
  // 前面的東西還沒畫上去的樣子：要一排一排左右晃的時候拿這一張來晃，柱子、船、草的旁邊才不會多出一格影子
  const a_far = (g, id) => { const c = a_layer((q) => q.drawImage(g.canvas, 0, 0)); ArtBg.polish(c, id); return c; };
  const a_wipe = (g, id, x, y, w, h) => { const c = a_clean(id); if (!c) return; const X = Math.max(0, Math.floor(x)), Y = Math.max(0, Math.floor(y)), W = Math.min(320, Math.ceil(x + w)) - X, V = Math.min(180, Math.ceil(y + h)) - Y; if (W > 0 && V > 0) g.drawImage(c, X, Y, W, V, X, Y, W, V); };
  // 會動的東西要從前面的東西後面經過：畫圖的時候先 a_hold(g) 記住現在的樣子，前面的東西畫完叫 a_front，記下哪些格子是後來蓋上去的；
  // 每一格畫完會動的，再用 a_cover 把那些格子照背景圖蓋回來（背景重畫過就重新裁一次）
  const a_hold = (g) => g.getImageData(0, 0, 320, 180).data;
  const a_front = (id, old, g) => { const d = a_hold(g), m = new Uint8Array(57600); for (let i = 0; i < 57600; i++) { const k = i * 4; if (d[k] !== old[k] || d[k + 1] !== old[k + 1] || d[k + 2] !== old[k + 2]) m[i] = 1; } a_mask[id] = m; delete a_lid[id]; };
  const a_cover = (g, id, x = 0, y = 0, w = 320, h = 180, from = id) => {   // from：這張遮罩是另外一張圖的
    const b = Explore.bg[from], m = a_mask[id]; if (!b || !m) return; const src = (from === id && a_clean(id)) || b.c; let L = a_lid[id];
    if (!L || L.b !== src) { const c = a_layer((q) => { const im = src.getContext('2d').getImageData(0, 0, 320, 180), d = im.data; for (let i = 0; i < 57600; i++) if (!m[i]) d[i * 4 + 3] = 0; q.putImageData(im, 0, 0); }); L = a_lid[id] = { b: src, c }; }
    g.drawImage(L.c, x, y, w, h, x, y, w, h);
  };
  // 第一次畫的時候：會動的東西畫上去以後，把擋在它前面的東西照 back 的樣子補回來（hold 是前面的東西還沒畫的時候）
  const a_over = (g, back, hold) => { const d = a_hold(back.getContext('2d')), im = g.getImageData(0, 0, 320, 180), e = im.data; for (let i = 0; i < 230400; i += 4) if (d[i] !== hold[i] || d[i + 1] !== hold[i + 1] || d[i + 2] !== hold[i + 2]) { e[i] = d[i]; e[i + 1] = d[i + 1]; e[i + 2] = d[i + 2]; } g.putImageData(im, 0, 0); };
  // 一條垂下來的線，粗細剛好一格、不會斷也不會有直角；sag 往下垂多少（或 [往旁邊彎, 往下垂]），c 可以是 (t, x, y) => 顏色
  const a_cord = (g, x0, y0, x1, y1, sag, c) => {
    const [sx, sy] = Array.isArray(sag) ? sag : [0, sag], n = Math.ceil((Math.hypot(x1 - x0, y1 - y0) + Math.abs(sx) * 2 + Math.abs(sy) * 2) * 1.5) + 2, L = [];
    for (let i = 0; i <= n; i++) { const t = i / n, b = Math.sin(t * Math.PI), x = R0(x0 + (x1 - x0) * t + b * sx), y = R0(y0 + (y1 - y0) * t + b * sy), p = L[L.length - 1]; if (!p || p[0] !== x || p[1] !== y) L.push([x, y, t]); }
    for (let i = L.length - 2; i > 0; i--) if (Math.abs(L[i + 1][0] - L[i - 1][0]) === 1 && Math.abs(L[i + 1][1] - L[i - 1][1]) === 1) L.splice(i, 1);
    let s = null, k = 0; const put = () => { if (s) { g.fillStyle = s[4]; g.fillRect(Math.min(s[0], s[2]), Math.min(s[1], s[3]), Math.abs(s[2] - s[0]) + 1, Math.abs(s[3] - s[1]) + 1); } };   // 同一排、同一個顏色的接成一段再畫，快很多
    for (const [x, y, t] of L) { const q = typeof c === 'function' ? c(t, x, y) : c, d = s ? (y === s[3] && x !== s[2] ? (x - s[2]) * 2 : x === s[2] && y !== s[3] ? y - s[3] : 0) : 0; if (s && q === s[4] && d && (!k || d === k)) { s[2] = x; s[3] = y; k = d; } else { put(); s = q ? [x, y, x, y, q] : null; k = 0; } } put();
  };

  const a_smooth = (L) => { const o = []; for (let i = 0; i + 1 < L.length; i++) { const a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(L.length - 1, i + 2)]; for (let j = 0; j < 8; j++) { const u = j / 8, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); o.push([f(0), f(1)]); } } o.push(L[L.length - 1]); return o; };
  // 一串點連成一條圓滑的起伏線：回傳 x => y
  const a_curve = (L) => (x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const u = (x - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * u * u * (3 - 2 * u); } return L[L.length - 1][1]; };

  // ====================== 春：藏鋒茶谷（桃溪河畔） ======================
  const TEA = ['#16321e', '#214a28', '#347034', '#56963e', '#86bc50', '#c4e07c'];
  const TLEAF = ['#1b3a26', '#28562f', '#40793a', '#6fa448', '#b4d46c'];
  const dawn = (g) => { P.ditherGrad(g, 0, 110, ['#8ec4c8', '#b6dccc', '#e2ead0', '#f8ecc8', '#fce2b4']); P.range(g, 96, 62, { seed: 12, n: 7, c: '#7fb0a0', lit: '#acd0b4', dark: '#5c8c84', mist: '#eef0d8', trees: true, haze: 0.42, sharp: 1.5 }); P.range(g, 104, 40, { seed: 27, n: 5, c: '#568e70', lit: '#86b888', dark: '#3a6c58', mist: '#dfe8cc', trees: true, haze: 0.24, sharp: 1.35 }); };
  // 一支掛著的劍鞘：(x, y) 掛的地方、n 繩子幾格、l 鞘多長、w 多寬（2 是遠的）、c 漆色、k 花樣（0 素面、1 纏布、2 鯊皮、3 兩道箍）、a 歪多少、tag 名牌掛哪一邊（0 沒有）、dim [顏色, 幾成] 離得遠就淡一點
  const a_sheath = (g, x, y, o = {}) => {
    const { n = 5, l = 20, w = 3, c = '#4a5a7a', k = 0, a = 0, tag = 1, dim, seed = 1 } = o, f = (q) => (dim ? mix(q, dim[0], dim[1]) : q), far = w < 3;
    const C = [-0.52, -0.24, 0, 0.26, 0.52].map((q) => f(sh(c, q))), BR = ['#5e3e1e', '#a07a34', '#dcb454', '#fbe79c'].map(f), RD = ['#7c221e', '#c63c2c', '#f07850'].map(f), sa = Math.sin(a), ca = Math.cos(a), mid = w >> 1;
    const row = (d, e, m, fn) => { const X = R0(x + sa * d) + e, Y = R0(y + ca * d); for (let i = 0; i < m; i++) a_dot(g, X + i, Y, fn(i)); };
    for (let d = 0; d < n; d++) row(d, mid, 1, () => RD[d & 1 ? 1 : 0]);
    if (far) { row(n, 0, w, (i) => BR[i ? 1 : 3]); for (let d = n + 1; d < n + l; d++) row(d, 0, w, (i) => (d === n + R0(l * 0.34) || d > n + l - 3 ? BR[i ? 1 : 2] : C[i ? 1 : 3])); return; }
    row(n - 2, mid - 1, 3, (i) => RD[i === 0 ? 2 : i === 1 ? 1 : 0]); row(n - 1, mid - 1, 2, (i) => RD[i ? 1 : 0]);   // 繞三圈再塞一截的結，紅繩頭垂在旁邊
    const t = n, e = t + l, s = tag < 0 ? 1 : -1; for (let d = 0; d < 5; d++) row(t - 1 + d, s > 0 ? w + 1 : -2, 1, () => RD[d === 4 ? 0 : 1]);
    row(t, -1, w + 2, (i) => BR[i === 0 ? 2 : i === 1 ? 3 : i > w - 1 ? 0 : 1]); row(t + 1, 0, w, (i) => BR[i === 0 ? 2 : i === w - 1 ? 0 : 1]);
    for (let d = t + 2; d < e - 3; d++) { const j = d - t - 2, u = j / (l - 5); row(d, 0, w, (i) => {
      let q = i === 0 ? 3 : i === w - 1 ? 0 : w > 3 && i === 2 ? 1 : 2; if (i === 0 && H(d >> 1, seed, 5) > 0.66) q = 4;
      if (k === 1 && ((d + i) % 4 === 0)) return C[Math.max(0, q - 2)]; if (k === 2 && ((d * 3 + i * 2) % 5 === 0)) return C[Math.min(4, q + 1)];
      if (k === 3 && (j === R0(l * 0.16) || j === R0(l * 0.5))) return BR[i === 0 ? 3 : i === w - 1 ? 0 : 1]; if (k !== 3 && j === R0(l * 0.28)) return BR[i === 0 ? 2 : i === w - 1 ? 0 : 1]; return C[u > 0.9 ? Math.max(0, q - 1) : q]; }); }
    row(e - 3, 0, w, (i) => BR[i === 0 ? 3 : i === w - 1 ? 0 : 1]); row(e - 2, 0, w, (i) => BR[i === 0 ? 2 : i === w - 1 ? 0 : 1]); row(e - 1, w > 3 ? 1 : 0, w > 3 ? w - 2 : w - 1, () => BR[0]);
    if (tag) { const q = tag > 0 ? 1 : -1, X = R0(x + sa * (t + 2)) + (q > 0 ? w + 2 : -5), Y = R0(y + ca * t); a_dot(g, X + (q > 0 ? -1 : 3), Y - 1, RD[0]); a_dot(g, X + 1, Y, RD[1]); for (let j = 0; j < 7; j++) for (let i = 0; i < 3; i++) { if (j === 0 && i !== 1) continue; a_dot(g, X + i, Y + 1 + j, f(i === 2 || j === 6 ? '#b8965c' : i === 1 && j > 1 && j < 6 && j !== 4 ? '#6a4630' : '#f2e2b4')); } }   // 名牌
  };
  const SHC = ['#465a86', '#8a3e36', '#3c6a54', '#6c4a74', '#54463c', '#2e6a78', '#9a6a34'];
  // 一排茶樹：y(x) 是腳、h 多高、bw 一叢多寬；一叢一叢圓圓的，上緣是嫩芽，底下是影子；skip(x, y) 是真的那一叢就不種
  const a_hedge = (g, y, h, bw, pal, seed, o = {}) => {
    const off = H(seed, 1, 9) * bw, { skip, tone, x0 = 0, x1 = 320 } = o, B = {}, bush = (k) => B[k] || (B[k] = ((c) => ({ c, r: bw * 0.64, h: h * (0.84 + H(k, 2, seed) * 0.36), no: skip && skip(c, y(cl(c, 0, 319))) }))(off + (k + 0.5 + (H(k, 1, seed) - 0.5) * 0.4) * bw));
    paint(g, x0, 40, x1, 180, (x, yy) => {
      const b = y(x); if (yy > b + 2 || yy < b - h * 1.4) return null;
      const k0 = Math.floor((x - off) / bw); let z = 0, U = 0, V = 0, K = 0, near = 9;
      for (let k = k0 - 1; k <= k0 + 1; k++) { const q = bush(k); if (q.no) continue; const u = (x + 0.5 - q.c) / q.r, v = (b - yy) / q.h, d = 1 - u * u - v * v + (H(x, yy, seed + 7) - 0.5) * 0.16; near = Math.min(near, Math.abs(u - 0.16)); if (d > z && v >= 0) { z = d; U = u; V = v; K = k; } }
      if (z <= 0) return yy > b - 1 && near < 1.1 ? ['#1a1c14', 0.5 * (1.2 - near)] : null;   // 腳邊的影子
      const leaf = H((x + (yy & 1)) >> 1, yy, seed + 3), lo = V < 0.2 ? (0.2 - V) * 1.3 : 0;
      return pick(pal, 0.2 + V * 0.56 - U * 0.19 + (leaf - 0.5) * 0.32 - lo + (H(K, 5, seed) - 0.5) * 0.1 + (V > 0.62 && leaf > 0.6 ? 0.14 : 0) + (tone ? tone(x, yy) : 0), x, yy); });
  };
  // 一棵茶樹：(x, y) 樹腳、h 多高、w 樹冠半寬；回傳每一直排最低的枝葉在哪裡，劍鞘就掛在那裡
  const a_teaTree = (g, x, y, h, w, o = {}) => {
    const { seed = 1, lean = 0, pal = TLEAF, bark = ['#241a16', '#42302a', '#64493c', '#8a6a54', '#b4947a'], bloom = 6, dim } = o, big = h > 60, f = (L) => (dim ? L.map((c) => mix(c, dim[0], dim[1])) : L), low = new Int16Array(320).fill(-1);
    const c = a_layer((q) => {
      const cx = x + lean * h, cy = y - h * 0.8, ry = Math.max(3, h * 0.15), L = [], back = [];
      for (let r = 0, n = big ? 3 : 2; r < (big ? 4 : 2); r++, n += big ? (r < 3 ? 1 : 0) : 2) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, k = big ? [0.5, 0.74, 0.86, 0.92][r] : [0.3, 0.74][r]; L.push([cx + u * w * k + (H(i, r, seed) - 0.5) * w * 0.14, cy + (big ? (r - 1.5) * ry * 0.62 : (r - 0.62) * ry * 0.9) + u * u * ry * 0.7, w * (big ? 0.27 : 0.4) * (0.9 + H(i, r + 4, seed) * 0.3), ry * (big ? 0.56 : 0.86) * (0.9 + H(i, r + 8, seed) * 0.3)]); }
      for (const [a, b, p, r] of L) back.push([a + 2, b + ry * (big ? 0.36 : 0.5), p, r * 0.94]);
      P.leafClumps(q, back, f([sh(pal[0], -0.3), pal[0], pal[0], pal[1], pal[1]]), seed + 40);
      const r0 = Math.max(1, h * 0.046), B = f(bark), fk = [x + lean * h * 0.36, y - h * 0.42];
      if (big) {   // 大棵的：一根主幹，上面分成好幾枝，枝梢被劍鞘壓得往下彎
        for (const [u, k, d] of [[-0.9, 0.44, 0.16], [0.92, 0.5, 0.2], [-0.42, 0.52, -0.06], [0.44, 0.5, -0.04], [0.05, 0.56, -0.2]]) P.barkLimb(q, [[fk[0], fk[1] + 3], [cx + u * w * 0.3, y - h * 0.56], [cx + u * w * 0.66, y - h * 0.66 + d * h * 0.1], [cx + u * w, y - h * 0.68 + d * h * 0.3]], r0 * k, 0.7, B, seed + R0(u * 9));
        P.barkLimb(q, [[x - r0 * 2.2, y + 2], [x - r0 * 0.4, y - 5], [x, y - h * 0.16]], r0 * 0.5, r0 * 0.6, B, seed + 3); P.barkLimb(q, [[x + r0 * 2.3, y + 2], [x + r0 * 0.5, y - 5], [x, y - h * 0.14]], r0 * 0.5, r0 * 0.6, B, seed + 5); P.barkLimb(q, [[x, y + 1], [x + lean * h * 0.1, y - h * 0.18], fk, [fk[0] + lean * h * 0.1, fk[1] - 5]], r0 * 1.15, r0 * 0.72, B, seed);
      } else for (const [s, k] of [[-0.62, 0.9], [0.6, 0.84], [0.06, 1]]) P.barkLimb(q, [[x + s * r0 * 1.4, y + 1], [x + s * r0 + lean * h * 0.3, y - h * 0.3], [cx + s * w * 0.42, y - h * 0.56], [cx + s * w * 0.9, cy + ry * 0.2]], r0 * k, Math.max(0.6, r0 * 0.34), B, seed + R0(s * 9));
      P.leafClumps(q, L, f(pal), seed);
      const d = q.getImageData(0, 0, 320, 180).data; for (let X = 0; X < 320; X++) for (let Y = R0(cy + ry * 2.4); Y > 0; Y--) if (d[(Y * 320 + X) * 4 + 3] > 0) { low[X] = Y; break; }
      for (let i = 0; i < bloom; i++) { const X = R0(cx + (H(i, 6, seed) - 0.5) * w * 1.7), Y = R0(cy - ry * 0.5 + (H(i, 7, seed) - 0.5) * ry * 1.9); if (X < 1 || X > 318 || Y < 1 || !d[(Y * 320 + X) * 4 + 3]) continue; const wh = f(['#ffffff', '#dfe8d0', '#f0c040']); if (h > 40) { rr(q, X - 1, Y, 3, 1, wh[0]); rr(q, X, Y - 1, 1, 3, wh[0]); a_dot(q, X + 1, Y + 1, wh[1]); a_dot(q, X, Y, wh[2]); } else { a_dot(q, X, Y, wh[0]); a_dot(q, X + 1, Y, wh[1]); } }
    });
    g.drawImage(c, 0, 0); return low;
  };
  // —— 掛鞘茶坡：兩座山坡夾著一條石階，茶樹一排一排往上長，樹上都掛著空劍鞘；右邊的山崖有一道瀑布流到坡後面 ——
  const FALL1 = ['#6aa0a8', '#98c8cc', '#c8e6e4', '#eefaf6', '#ffffff'], HA1 = {};
  FLOOR_ART.ha1 = (g, R) => {
    dawn(g); P.cloud(g, 92, 30, 84, 12, '#fffcee', '#eaf2de', '#c0dccc'); P.cloud(g, 190, 18, 60, 8, '#fffcee', '#e2eeda', '#b8d8ca'); P.haze(g, 74, 100, '#f8f2da', 0.5, { seed: 5 });
    // 山崖：中間一道缺口，水從那裡掉下來
    const ct = a_curve([[186, 100], [202, 88], [212, 70], [222, 54], [233, 42], [243, 38], [248, 47], [259, 47], [264, 37], [276, 31], [290, 36], [300, 48], [320, 52]]), top = (x) => ct(x) + (N(x * 0.24, 1, 3) - 0.5) * 7 * (x > 246 && x < 261 ? 0.1 : 1);
    P.crag(g, { x0: 186, x1: 320, y0: 26, y1: 106, inside: (x, y) => y > top(x), pal: ['#3c6258', '#4e786a', '#66907c', '#86ac8e', '#aecaa0', '#d6e2b8'], cw: 12, ch: 17, seed: 6, rim: 0.22, tone: (x, y) => (x > 244 && x < 262 ? -0.2 : 0) + (x < 248 ? 0.04 : -0.06) - (y - 40) / 420 });
    P.leafClumps(g, [[214, 69, 8, 4], [224, 53, 9, 4.6], [234, 42, 9, 4.6], [241, 39, 5, 3], [266, 37, 7, 4], [277, 31, 10, 5], [291, 36, 9, 5], [302, 47, 9, 5], [314, 50, 9, 5]], ['#3c6a50', '#4e7f58', '#6a9a64', '#90b874', '#bcd48c'], 31);
    for (const [x, y, h] of [[228, 50, 15], [236, 42, 19], [271, 34, 20], [281, 32, 15], [295, 40, 17], [310, 49, 14]]) P.tierPine(g, x, y, h, { c: '#4c7c60', trunk: '#5c5a48', seed: x });
    const FL = [250, 8, 47, 96, FALL1, 3]; P.falls(g, ...FL); P.haze(g, 76, 104, '#f4f6e4', 0.62, { seed: 11, x0: 196, x1: 320 });
    HA1.plate = a_hold(g);
    // 山坡：先鋪土，再一排一排種上去（由遠到近）
    const ROW = [[95, 15, 60, 20, 56, 4.4, 6.6], [102.5, 15, 62, 19, 58, 5.6, 8.2], [111, 14, 66, 17, 60, 6.8, 10], [120.5, 11.5, 70, 14, 64, 8.2, 12], [131, 7.5, 76, 9, 70, 9.8, 14.5], [142, 2.5, 84, 3, 80, 11.4, 17]];
    const ry = (i) => { const [b, a1, s1, a2, s2] = ROW[i]; return (x) => b - a1 * Math.exp(-(((x - 56) / s1) ** 2)) - a2 * Math.exp(-(((x - 302) / s2) ** 2)) + Math.sin(x * 0.045 + i * 1.7) * 1.1; }, Y = ROW.map((_, i) => ry(i));
    const path = (y) => a_curve([[92, 176], [104, 169], [118, 176], [130, 171], [144, 166]])(y), half = (y) => 1.6 + Math.pow(cl((y - 92) / 50), 1.25) * 15, onP = (x, y) => Math.abs(x - path(y)) < half(y) + (N(x * 0.3, y * 0.5, 2) - 0.5) * 2;
    const MST = '#dbe8bc', GR = ['#4a3a26', '#5f4c30', '#7a643c', '#96804c', '#b49c62'], ST = ['#4c463c', '#6c6656', '#8e8872', '#b0aa8c', '#d2ccaa'];
    P.earth(g, 134, '#a08258', { hz: 92, seed: 6, road: (x, y) => 1 - Math.abs(x - 166) / (30 + (y - 140) * 2.4), roadC: '#b89a6c', lawn: (x, y) => cl((Math.abs(x - 166) - 44 - (y - 140) * 1) / 46), grass: P.grassPal(0), drop: ['#f8c0cc', '#fbe0e4', '#ffffff'], dropN: 46, tufts: 110 });
    // 每一階：上半是疊石頭的駁坎，下半是踩實的土
    paint(g, 0, 60, 320, 146, (x, y) => {
      if (y < Y[0](x) - 1 || y > Y[5](x) + 1) return null; let i = 5; while (i > 0 && y <= Y[i - 1](x)) i--; const a = i ? Y[i - 1](x) : Y[0](x) - 4, d = y - a, m = Math.max(0, 0.34 - i * 0.1), wall = i * 0.9;
      if (i > 1 && d < wall + 1) { const w = 3.4 + i * 0.9, r = d > wall * 0.52 ? 1 : 0, q = (x + r * w * 0.5 + (N(x * 0.1, i, 4) - 0.5) * 6) / w, s = Math.floor(q), e = q - s; return mix(e < 0.18 || (r && d - wall * 0.52 < 0.8) ? ST[0] : pick(ST, 0.66 - (d / wall) * 0.3 + (H(s, r + i * 3, 5) - 0.5) * 0.5 - e * 0.16, x, y), MST, m); }
      return mix(pick(GR, 0.24 + cl(d / Math.max(1, Y[i](x) - a)) * 0.5 + (N(x * 0.2, y * 0.6, 6) - 0.5) * 0.4, x, y), MST, m); });
    // 石階：一級一級，越近越寬，兩邊鑲著石頭
    for (let y = 93, k = 0; y < 147; k++) { const st = 1.6 + Math.pow((y - 92) / 52, 1.1) * 4.6, a = R0(y), b = R0(y + st), w = half(y), c = path(y); paint(g, c - w, a, c + w, b, (x, yy) => { const u = (x - c) / w, lip = yy === a, last = yy === b - 1 && b - a > 2; if (Math.abs(u) > 1 - H(k, x >> 2, 8) * 0.14) return null; const s = Math.floor(u * 1.6 + H(k, 1, 4) * 3); return pick(['#5c5a50', '#7c786a', '#a09a86', '#c2baa0', '#e2dabc'], (lip ? 0.9 : last ? 0.12 : 0.56) - u * 0.14 + (H(s, k, 3) - 0.5) * 0.2 + (N(x * 0.3, yy * 0.6, 7) - 0.5) * 0.3, x, yy); }); for (const q of [-1, 1]) if (H(k, q, 31) > 0.34) { const z = 1 + R0(w * 0.16 + H(k, q, 32) * 1.6), X = R0(c + q * (w + z * 0.4)); P.boulder(g, X, b, z + 1, Math.max(2, z), '#8e8872', { seed: k + q * 7, flat: true, moss: w > 8 ? '#6a9448' : null }); } y += st; }
    { const X = 150, Y0 = 96, TH = ['#6c6444', '#908460', '#b4a67c', '#d8ca9c'].map((c) => mix(c, MST, 0.3)); P.shadow(g, X + 9, Y0, 11, 2, 0.4, '#3a4a34'); paint(g, X, Y0 - 7, X + 17, Y0, (x, y) => mix((x - X > 4 && x - X < 8 && y > Y0 - 5) || (x - X > 10 && x - X < 14 && y > Y0 - 5 && y < Y0 - 1) ? '#4a3a30' : (x - X) % 3 === 0 ? '#846c50' : '#a48a68', MST, 0.24)); paint(g, X - 4, Y0 - 15, X + 21, Y0 - 5, (x, y) => { const e = y - Y0 + 15, w = 5 + e * 0.86; return Math.abs(x - X - 8) > w ? null : e < 1 ? TH[3] : pick(TH, 0.72 - e * 0.05 + (H(x, y >> 1, 4) - 0.5) * 0.5, x, y); }); }   // 遠處坡頂上的炒茶草寮
    const SK = (x, y) => Math.abs(x - path(y)) < half(y) + 5;
    const T = [[92, Y[1](92) + 1, 27, 15, 0.02, 11, 2, 10, 2], [206, Y[2](206) + 1, 30, 16, -0.03, 12, 2, 11, 2], [298, Y[1](298) + 1, 34, 18, 0.02, 13, 3, 12, 2], [124, Y[3](124) + 1, 36, 19, 0.02, 14, 3, 15, 3], [228, Y[4](228) + 1, 46, 25, 0.03, 15, 3, 18, 3]];
    for (let i = 0; i < 6; i++) {
      const [, , , , , h, bw] = ROW[i], m = Math.max(0, 0.36 - i * 0.1);
      for (const [x, y, th, tw, ln, sd, n, l, w] of T) if (y > (i ? Y[i - 1](x) : 0) + 2 && y <= Y[i](x) + 2) { const low = a_teaTree(g, x, y, th, tw, { seed: sd, lean: ln, dim: [MST, m * 0.8], bloom: 7 }); for (let j = 0; j < n; j++) { const X = R0(x + ((j + 0.5) / n * 2 - 1) * tw * 0.72 + (H(j, sd, 3) - 0.5) * 3); if (low[X] > 0) a_sheath(g, X - 1, low[X] - 2, { n: (w > 2 ? 5 : 3) + R0(H(j, sd, 4) * 3), l: l + R0(H(j, sd, 5) * 4), w, c: SHC[(j + sd) % 7], k: (j + sd) % 4, a: (H(j, sd, 6) - 0.5) * 0.1, tag: w > 2 ? (j & 1 ? -1 : 1) : 0, dim: m ? [MST, m * 0.7] : null, seed: sd + j }); } }
      a_hedge(g, Y[i], h, bw, TEA.map((c) => mix(c, MST, m)), 20 + i, { skip: SK, tone: (x, y) => (N(x * 0.018, i, 9) - 0.5) * 0.24 });
    }
    a_front('ha1', HA1.plate, g); delete HA1.plate;
    // 近處：左邊一棵老茶樹，樹枝讓劍鞘壓得彎彎的；腳邊一叢一叢的草、採茶的竹簍
    for (let i = 0; i < 60; i++) { const x = H(i, 1, 41) * 320; if (Math.abs(x - 166) > 24) P.tufts(g, [[x, Y[5](x) + 2 + H(i, 2, 41) * 2, 3, 3 + H(i, 3, 41) * 2]], P.grassPal(0), i); }
    P.shadow(g, 20, 153, 26, 4, 0.5, '#2a3018'); const low = a_teaTree(g, 9, 152, 112, 50, { seed: 5, lean: 0.14, bloom: 12 });
    for (const [x, y, r, s] of [[262, 149, 6, 3], [276, 151, 5, 5]]) { P.shadow(g, x + 2, y + 1, r * 1.5, 2, 0.5, '#2a2416'); P.basket(g, x, y, r, '#c09a54', { fill: (q, a, b, c) => P.leafClumps(q, [[a, b - 1, c * 0.9, c * 0.5]], TLEAF, s) }); }
    HA1.sway = [[2, 6, 25, 1, 0, 1], [18, 9, 28, 0, 3, 1], [35, 7, 24, 2, 1, 1], [50, 10, 27, 3, 2, 1], [64, 6, 22, 6, 0, -1]].map(([x, n, l, c, k, tag]) => ({ x, y: low[x + 2] - 3, n, l, w: 4, c: SHC[c], k, tag, seed: x }));
    a_plate('ha1', g); for (const s of HA1.sway) a_sheath(g, s.x, s.y, s);
    return { L: [], fx: ['petals', 'fog'] };
  };
  live('ha1', (g, t) => {
    P.fallsLive(g, t, 250, 8, 47, 96, FALL1, 3, { sp: 46 }); a_cover(g, 'ha1', 238, 44, 34, 60);
    for (const s of HA1.sway || []) a_wipe(g, 'ha1', s.x - 9, s.y, 24, s.n + s.l + 3);
    for (const s of HA1.sway || []) a_sheath(g, s.x, s.y, { ...s, a: Math.sin(t * 1.05 + s.x * 0.07) * 0.075 });   // 風一吹，鞘碰著鞘
    for (let i = 0; i < 5; i++) { const p = (t * 0.09 + i / 5) % 1; alpha(g, (1 - p) * 0.5, () => rr(g, 160 + Math.sin(p * 5 + i) * 2 + p * 9, 79 - p * 22, 2 + p * 3, 1, '#f4f2e2')); }   // 草寮的炊煙
    for (let i = 0; i < 3; i++) { const x = (t * (9 + i * 3) + i * 120) % 360 - 20, y = 24 + i * 11 + Math.sin(t * 2 + i) * 2, w = Math.sin(t * 9 + i) > 0 ? 1 : -1; rr(g, x, y, 2, 1, '#3a4a50'); rr(g, x - 2, y - w, 2, 1, '#3a4a50'); rr(g, x + 2, y - w, 2, 1, '#3a4a50'); }
  });
  // —— 炒茶草寮：一間敞開的茅草屋，兩口灶上炒著茶，架子上是茶罐，中間的牆釘著掛劍簿；蒸氣只在門口裡面，從屋簷底下散掉 ——
  const HA2 = { box: [[66, 92, 148, 138], [172, 92, 256, 138]], pan: [111, 205] };
  // 竹篩：(x, y) 中心、r 半徑、ry 扁的那一邊；邊是編起來的竹條，裡面攤著茶葉，有耙過的痕跡
  const a_sieve = (g, x, y, r, ry, seed = 1, o = {}) => {
    const BM = ['#54391c', '#8a6432', '#b88e4c', '#dcb870', '#f4e0a4'], LF = ['#1e3420', '#2f5230', '#4a7438', '#6c9a44', '#9cbf5c'];
    P.shadow(g, x + 2, y + ry * 0.5, r * 1.04, ry, 0.55, '#2a2416');
    paint(g, x - r - 1, y - ry - 2, x + r + 2, y + ry + 4, (X, Y) => { const u = (X + 0.5 - x) / r, v = (Y + 0.5 - y) / ry, d = Math.hypot(u, v), d2 = Math.hypot(u, (Y - 2 - y) / ry), a = Math.atan2(v, u) * r * 0.5;
      if (d > 1) return d2 < 1 ? pick(BM, 0.3 + (((X + Y) >> 1) & 1 ? 0.14 : 0) - u * 0.1, X, Y) : null; if (d > 0.9) return pick(BM, 0.84 - v * 0.14 - u * 0.1 + ((Math.floor(a) & 1) ? 0.1 : -0.1), X, Y); if (d > 0.84) return BM[0];
      if (!o.bare && d < 0.8 + (N(X * 0.3, Y * 0.5, seed) - 0.5) * 0.3) { const w = Math.sin(d * (o.rake || 15) + N(u * 3 + 9, v * 3 + 9, seed) * 3) * 0.13; return pick(LF, 0.48 + w - v * 0.1 + (H((X + (Y & 1)) >> 1, Y, seed) - 0.5) * 0.62, X, Y); }
      return pick(BM, 0.56 + (((X >> 1) + (Y >> 1)) & 1 ? 0.14 : -0.14) - d * 0.1, X, Y); });
  };
  // 灶：泥巴糊的，剝落的地方露出磚；鍋子嵌在上面，灶口燒著柴
  const a_stove = (g, x, y, seed) => {
    const CL = ['#3a2c24', '#5c483a', '#7e6650', '#9e866a', '#bca88a'], BK = ['#38221a', '#5c3a2c', '#80523e', '#a07056'], IR = ['#12141a', '#23272f', '#3c424c', '#646c78', '#a4aebc'];
    P.shadow(g, x + 2, y, 26, 2.6, 0.6);
    paint(g, x - 24, y - 21, x + 25, y, (X, Y) => { const v = (Y - y + 21) / 21, hw = 20.5 + v * 2.4, u = (X + 0.5 - x) / hw, q = Math.abs(u); if (q > 1 || (v < 0.1 && q > 0.95)) return null; const mx = (X + 0.5 - x) / 7, my = (y - Y) / 11; if (Math.abs(mx) < 1 && my < 1 - mx * mx * 0.5) return pick(['#1c0e0a', '#3c160c', '#7a2c12', '#c8561c'], 0.9 - my * 0.8 - Math.abs(mx) * 0.3, X, Y);
      const rim = Math.abs(mx) < 1.26 && my < 1.24 - mx * mx * 0.46, soot = Math.max(0, 0.34 - Math.hypot(mx * 0.5, my - 1.2) * 0.3), w = N(X * 0.12, Y * 0.16, seed); if (v < 0.12) return pick(CL, 0.9 - u * 0.12, X, Y); if (rim) return pick(BK, 0.66 - u - (((X + Y * 2) % 5) === 0 ? 0.4 : 0), X, Y);
      if (w > 0.6 && v > 0.2) { const r = (Y - y + 60) >> 2, bx = (X + (r & 1) * 4) & 7; return ((Y - y + 60) & 3) === 0 || bx === 0 ? BK[0] : pick(BK, 0.66 - u * 0.2, X, Y); } return pick(CL, 0.68 - u * 0.22 - v * 0.2 - soot + (w - 0.5) * 0.4 + (w > 0.57 && v > 0.2 ? -0.24 : 0), X, Y); });
    P.fire(g, x, y - 1, 9, 8); for (const [a, b, c] of [[-5, 1, 7], [-1, 2, 8]]) { rr(g, x + a, y - b, c, 1, '#4a2a1a'); a_dot(g, x + a + c - 1, y - b, '#ffb060'); }   // 塞在灶口的柴
    paint(g, x - 18, y - 26, x + 19, y - 17, (X, Y) => { const u = (X + 0.5 - x) / 16.5, v = (Y + 0.5 - (y - 22)) / 3.4, d = Math.hypot(u, v); if (d > 1) return Math.abs(u) < 0.94 && Y > y - 22 && Y < y - 18 + (1 - u * u) * 1.6 ? pick(IR, 0.3 - u * 0.2, X, Y) : null; if (d > 0.86) return pick(IR, v < 0 ? 0.56 : 0.94 - u * 0.16, X, Y); if (d < 0.74 + (N(X * 0.4, Y, seed) - 0.5) * 0.2 && v > -0.5) return pick(['#1e3420', '#34592f', '#54833c', '#82b04c', '#b8d474'], 0.58 - v * 0.1 - u * 0.12 + (H((X + (Y & 1)) >> 1, Y, seed) - 0.5) * 0.6, X, Y); return pick(IR, 0.24 + v * 0.1, X, Y); });
    for (const s of [-1, 1]) { rr(g, x + s * 17 - 1, y - 24, 3, 1, IR[4]); a_dot(g, x + s * 18, y - 23, IR[2]); }
  };
  const a_shelf = (g, x0, x1, y, L) => { for (const [x, kind, c, r, h] of L) { if (kind === 'jar') P.jar(g, x, y, r, c, { h }); else if (kind === 'red') P.jar(g, x, y, r, c, { h, red: true }); else if (kind === 'box') { P.planks(g, x - r, y - h, x + r, y, c, { bw: 3, horiz: 1, eave: 1, seed: x }); rr(g, x - r, y - h, r * 2, 1, sh(c, 0.34)); rr(g, x - 1, y - h + 2, 3, 3, '#ecdcb0'); } else for (let i = 0; i < h; i++) { rr(g, x - r + (i & 1), y - 1 - i * 2, r * 2, 2, sh(c, -0.3)); rr(g, x - r + (i & 1), y - 1 - i * 2, r * 2, 1, sh(c, 0.16)); } } rr(g, x0, y, x1 - x0, 1, '#a87c4e'); rr(g, x0, y + 1, x1 - x0, 1, '#5c3e28'); rr(g, x0, y + 2, x1 - x0, 1, '#20140e'); for (const x of [x0 + 2, x1 - 4]) { rr(g, x, y + 2, 2, 3, '#5c3e28'); a_dot(g, x, y + 2, '#8a6444'); } };
  FLOOR_ART.ha2 = (g, R) => {
    dawn(g); P.cloud(g, 20, 26, 78, 11, '#fffcee', '#eaf2de', '#c0dccc'); P.cloud(g, 214, 20, 88, 12, '#fffcee', '#eaf2de', '#c0dccc'); P.haze(g, 78, 104, '#f8f2da', 0.5, { seed: 8 });
    const MST = '#dbe8bc', GR = ['#4a3a26', '#5f4c30', '#7a643c', '#96804c', '#b49c62'], ROW = [[92, 4.6, 7], [101, 6.2, 9.4], [112, 8, 12], [125, 10, 15], [140, 12, 18]], Y = ROW.map(([b], i) => (x) => b + (9 - i * 1.6) * Math.sin(x * 0.02 + 2) + Math.sin(x * 0.05 + i * 2) * 1.2 - (x > 250 ? (x - 250) * 0.1 : 0));
    // 後面山坡上還有兩間小的
    const small = (x, y, w, m) => { const h = R0(w * 0.42), f = (c) => mix(c, MST, m); P.shadow(g, x + 2, y, w * 0.62, 2, 0.4, '#3a4a34'); P.planks(g, x - (w >> 1), y - h, x + (w >> 1), y, f('#8a6a48'), { bw: 4, eave: 3, seed: x }); rr(g, x - 4, y - h + 3, 7, h - 3, f('#2e221c')); rr(g, x - 4, y - h + 3, 1, h - 3, f('#b08a5c')); P.thatchRoof(g, x - (w >> 1) - 5, x + (w >> 1) + 5, y - h - R0(w * 0.42), y - h + 1, f('#b49a64'), { inset: R0(w * 0.24), seed: x, courses: 3, ridge: f('#6a5434') }); };
    ROW.forEach(([, h, bw], i) => { const m = Math.max(0, 0.32 - i * 0.1); paint(g, 0, 70, 320, 146, (x, y) => (y < (i ? Y[i - 1](x) : Y[0](x) - 1) || (i < ROW.length - 1 && y > Y[i](x)) ? null : mix(pick(GR, 0.3 + (N(x * 0.2, y * 0.6, 6) - 0.5) * 0.5 + (y - (i ? Y[i - 1](x) : Y[0](x))) * 0.05, x, y), MST, m))); if (i === 1) { small(26, 100, 34, 0.3); small(300, 92, 30, 0.34); } a_hedge(g, Y[i], h, bw, TEA.map((c) => mix(c, MST, m)), 50 + i, { skip: (x) => x > 62 && x < 252, tone: (x) => (N(x * 0.02, i, 9) - 0.5) * 0.24 }); });
    P.leafClumps(g, [[74, 58, 17, 9], [124, 60, 16, 8], [88, 49, 17, 9], [110, 50, 17, 9], [99, 41, 15, 8]], TLEAF.map((c) => mix(c, MST, 0.16)), 77);   // 屋後的樹
    P.earth(g, 137, '#b09468', { hz: 94, seed: 9, stones: 9, grass: P.grassPal(0), tufts: 60, lawn: (x, y) => cl((Math.abs(x - 158) - 116 + (150 - y) * 0.5) / 36) });
    // 屋子裡面：後牆、架子、掛著的東西，灶火把裡頭照亮
    P.planks(g, 58, 86, 262, 138, '#8a6a48', { bw: 8, seed: 3, eave: 5 });
    for (const [x0, y0, x1, y1] of HA2.box) { P.planks(g, x0, y0, x1, 132, '#4c372a', { bw: 7, seed: x0, eave: 0, tone: (x, y) => (y - 108) / 130 - (y < 97 ? (97 - y) * 0.05 : 0) }); paint(g, x0, 131, x1, y1, (x, y) => pick(['#2a1e18', '#45342a', '#5c4636', '#745a44'], 0.3 + (y - 131) * 0.09 + (N(x * 0.1, y * 0.4, 5) - 0.5) * 0.4, x, y)); rr(g, x0, y0, x1 - x0, 2, '#1a120e'); rr(g, x0, 130, x1 - x0, 1, '#1e1410'); }
    a_shelf(g, 68, 96, 107, [[74, 'red', '#6c4a3a', 3, 9], [82, 'jar', '#4c6c6c', 3, 8], [91, 'box', '#8c6a40', 4, 7]]); a_shelf(g, 126, 147, 110, [[131, 'bowl', '#b0b8a8', 3, 3], [140, 'red', '#54606c', 3, 9]]);
    a_shelf(g, 174, 192, 109, [[179, 'red', '#7a4436', 3, 9], [187, 'bowl', '#c4b090', 3, 4]]); a_shelf(g, 222, 254, 106, [[228, 'box', '#7a5a3c', 4, 8], [237, 'jar', '#5c7454', 3, 9], [247, 'red', '#6a5470', 4, 10]]);
    for (const [x, r] of [[106, 6], [212, 6]]) paint(g, x - r, 104 - r, x + r + 1, 105 + r, (X, Y) => { const d = Math.hypot(X - x, Y - 104) / r; return d > 1 ? null : d > 0.76 ? pick(['#54391c', '#a07a40', '#d8b46c'], 0.7 - (X - x + Y - 104) * 0.05, X, Y) : ((X + Y) & 1 ? '#8a6636' : '#6a4a28'); });   // 掛在牆上的篩子
    for (const [x, l, c] of [[121, 9, '#5c7a3c'], [198, 10, '#6c7a3c'], [217, 8, '#54703a']]) { rr(g, x, 94, 1, 4, '#8a7250'); for (let j = 0; j < l; j++) { const w = 1 + R0(Math.sin((j + 1) / l * 2.4) * 2.4); for (let i = -w; i <= w; i++) a_dot(g, x + i, 98 + j, H(x + i, j, 4) > 0.5 ? c : sh(c, H(i, j, 5) > 0.5 ? 0.26 : -0.32)); } }   // 一把一把吊著陰乾的茶枝
    for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - r; i++) { const x = 70 + i * 5 + r * 2.5, y = 137 - r * 4; rr(g, x, y - 3, 4, 4, '#4a2e1e'); rr(g, x, y - 3, 3, 3, '#a87a50'); a_dot(g, x + 1, y - 2, '#d8ac78'); }   // 柴堆
    P.jar(g, 140, 137, 6, '#5c4636', { h: 15, red: false }); rr(g, 136, 121, 9, 1, '#7ca0a4');   // 水缸
    for (const [x, y, r, f] of [[238, 137, 6, 1], [249, 137, 6, 0], [243, 129, 6, 1]]) P.basket(g, x, y, r, '#b08a4c', { h: 8, fill: f ? (q, a, b, c) => P.leafClumps(q, [[a, b - 1, c, c * 0.5]], TLEAF, x) : null });
    for (const x of HA2.pan) a_stove(g, x, 139, x);
    HA2.box.forEach(([x0, y0, x1, y1], i) => P.lampLight(g, HA2.pan[i], 134, 56, { c: '#ffa050', k: 0.55, sq: 1.1, inside: (x, y) => x >= x0 && x < x1 && y >= y0 && y < 142 }));
    // 中間的牆：釘子上掛著一本翻爛的簿子，底下一張長凳、三只茶碗
    { const X = 153, Y0 = 101; rr(g, X + 6, Y0 - 4, 2, 2, '#2a2a30'); a_cord(g, X + 2, Y0, X + 12, Y0, -3, '#d8c9a0'); rr(g, X + 1, Y0 + 1, 15, 18, '#3a2a1e'); for (let j = 0; j < 17; j++) for (let i = 0; i < 13; i++) { const cur = j > 12 && i > 20 - j; a_dot(g, X + i, Y0 + j, cur ? (i + j > 27 ? '#8a7048' : '#f0e2b8') : i === 0 ? '#1e2c44' : j === 0 ? '#5c78a4' : pick(['#22344e', '#2f4868', '#40608a'], 0.66 - i * 0.03 - j * 0.014 + (N(i * 0.5, j * 0.5, 3) - 0.5) * 0.3, X + i, Y0 + j)); } for (let j = 2; j < 16; j += 2) rr(g, X + 13, Y0 + j, 1, 1, '#f4e8c4'), rr(g, X + 13, Y0 + j + 1, 1, 1, '#b49a68'); rr(g, X + 4, Y0 + 2, 5, 11, '#f0e2b8'); for (const [a, b, c] of [[5, 3, 3], [5, 4, 1], [7, 5, 1], [5, 6, 3], [6, 8, 1], [5, 9, 3], [5, 11, 2]]) rr(g, X + a, Y0 + b, c, 1, '#4a3024'); for (let j = 1; j < 16; j += 3) a_dot(g, X + 2, Y0 + j, '#e8dcb4'); }
    for (const x of [58, 148, 166, 256]) { P.post(g, x, 78, 142, 6, '#6a4a30', { seed: x }); rr(g, x - 1, 140, 8, 3, '#8a8474'); rr(g, x - 1, 140, 8, 1, '#b8b29c'); rr(g, x + 5, 141, 2, 2, '#565044'); }
    P.bench(g, 150, 132, 21, 7, '#8a6444', { d: 2, leg: 2 });
    // 屋頂
    P.thatchRoof(g, 42, 276, 50, 88, '#b89a5c', { inset: 24, seed: 4, courses: 5 }); paint(g, 44, 50, 274, 94, (x, y) => { const m = N(x * 0.06, y * 0.1, 21) + (x > 180 ? 0.08 : -0.04); const e = (m - 0.66) * 5 + (H(x, y >> 1, 3) - 0.5) * 0.9; return e > 0.3 && y > 53 && y < 86 && Math.abs(x - 159) < 88 + (y - 50) * 0.6 ? [H(x, y, 3) > 0.6 ? '#7c9a4c' : '#4e6c38', cl(e * 0.5, 0.2, 0.5)] : null; });   // 草頂上長的青苔
    for (const [x0, y0, x1, y1] of HA2.box) shine(g, x0, 88, x1, 100, '#120c0a', (x, y) => (y > 90 ? 0.7 - (y - 90) * 0.08 : 0));
    // 屋簷上掛著的木板：「入谷先封劍」（劇情裡猴子指的就是這五個字）
    { const x = 126, y = 77, w = 67; for (const a of [x + 9, x + w - 10]) { rr(g, a, y - 7, 1, 8, '#3c2a1c'); rr(g, a + 1, y - 7, 1, 8, '#b4986a'); } paint(g, x, y + 15, x + w + 1, y + 17, () => ['#1c120c', 0.5]); P.planks(g, x, y, x + w, y + 15, '#64442c', { bw: 5, horiz: 1, seed: 5, eave: 0 }); rr(g, x, y, w, 1, '#a87c50'); rr(g, x, y, 1, 15, '#8c6440'); rr(g, x, y + 14, w, 1, '#2c1c12'); rr(g, x + w - 1, y, 1, 15, '#2c1c12'); Glyph201.text(g, '入谷先封劍', x + 5, y + 3, '#24160e'); Glyph201.text(g, '入谷先封劍', x + 4, y + 2, ['#fff2cc', '#ecd6a0']); }
    // 兩邊的竹竿：空劍鞘一支一支掛著晾
    for (const [x0, x1, y] of [[0, 58, 95], [262, 320, 95]]) { rr(g, x0, y, x1 - x0, 2, '#9a8848'); rr(g, x0, y, x1 - x0, 1, '#d4c47c'); for (let x = x0 + 9; x < x1; x += 14) rr(g, x, y, 1, 2, '#5e5028'); }
    for (const x of [2, 313]) { P.post(g, x, 92, 146, 4, '#a49450', { seed: x }); for (let y = 100; y < 144; y += 13) rr(g, x, y, 4, 1, '#5e5028'); }
    // 院子：曬茶的竹篩、平石頭上三只茶碗
    for (const [x, y, r, ry, s] of [[17, 150, 17, 5, 1], [50, 147, 14, 4, 2], [288, 149, 18, 5, 3], [14, 176, 26, 9, 4], [306, 175, 27, 9, 5]]) a_sieve(g, x, y, r, ry, s);
    P.boulder(g, 180, 153, 30, 9, '#8e8c7e', { seed: 5, flat: 2, top: 3, moss: '#6a8a48' }); for (const [x, c] of [[172, '#e8e4d0'], [180, '#dfe6e0'], [188, '#e8e4d0']]) { rr(g, x - 2, 143, 5, 1, sh(c, 0.1)); rr(g, x - 2, 144, 5, 1, c); rr(g, x - 1, 145, 3, 1, sh(c, -0.3)); rr(g, x - 1, 143, 3, 1, '#7a9a4c'); }
    HA2.hang = [[10, 2, 20, 0, 1], [24, 3, 25, 1, 0], [39, 2, 21, 2, 3], [51, 3, 17, 5, 2], [268, 2, 22, 3, 0], [281, 3, 26, 0, 3], [295, 2, 20, 1, 1], [305, 3, 24, 6, 2]].map(([x, n, l, c, k], i) => ({ x, y: 96, n: n + 3, l, w: 3, c: SHC[c], k, tag: i & 1 ? 1 : -1, seed: i }));
    a_plate('ha2', g); for (const s of HA2.hang) a_sheath(g, s.x, s.y, s);
    return { L: [{ x: 111, y: 130, c: '#ff9a40', r: 40 }, { x: 205, y: 130, c: '#ff9a40', r: 40 }], fx: ['fog', 'petals'] };
  };
  live('ha2', (g, t) => {
    for (const s of HA2.hang || []) a_wipe(g, 'ha2', s.x - 8, s.y, 20, s.n + s.l + 3);
    for (const s of HA2.hang || []) a_sheath(g, s.x, s.y, { ...s, a: Math.sin(t * 1.05 + s.x * 0.06) * 0.07 });
    HA2.pan.forEach((x, k) => {
      for (let i = 0; i < 9; i++) { const p = (t * 0.22 + i / 9 + k * 0.37) % 1, y = 114 - p * 20, w = 2 + p * 5, X = x - 9 + H(i, x, 1) * 18 + Math.sin(t * 1.1 + i * 2 + p * 3) * 2.4; if (y < 94) continue; alpha(g, Math.sin(Math.min(1, p * 1.16) * Math.PI) * 0.5, () => { rr(g, X - w / 2, y, w, 1, '#f6f4e4'); rr(g, X - w / 2 + 1, y - 1, w - 2, 1, '#fffdf2'); }); }   // 蒸氣：到門楣底下就散掉
      for (let i = 0; i < 4; i++) { const q = Math.sin(t * 9 + i * 2 + x); rr(g, x - 4 + i * 2, 137 - Math.abs(q) * 4, 2, 2, q > 0 ? '#ffd870' : '#ff8a30'); }
    });
  });
  // —— 千鞘老茶樹：要好幾個人才抱得住的一棵老樹，樹枝讓劍鞘壓得往下彎；樹根旁邊有一座沒有名字的小墳、一只煮茶的小爐子 ——
  const HA3 = { hang: [] };
  FLOOR_ART.ha3 = (g, R) => {
    dawn(g); P.cloud(g, 6, 22, 70, 10, '#fffcee', '#eaf2de', '#c0dccc'); P.haze(g, 78, 108, '#f8f2da', 0.5, { seed: 15 });
    const MST = '#dbe8bc', GR = ['#4a3a26', '#5f4c30', '#7a643c', '#96804c', '#b49c62'], ROW = [[97, 4.4, 7], [104.5, 5.8, 9], [113.5, 7.4, 11.5], [124, 9, 14]], Y = ROW.map(([b], i) => (x) => b + (7 - i * 1.5) * Math.sin(x * 0.025 + 0.4) + Math.sin(x * 0.055 + i * 2) * 1);
    ROW.forEach(([, h, bw], i) => { const m = Math.max(0.06, 0.4 - i * 0.11); paint(g, 0, 80, 320, 136, (x, y) => (y < (i ? Y[i - 1](x) : Y[0](x) - 1) || (i < 3 && y > Y[i](x)) ? null : mix(pick(GR, 0.3 + (N(x * 0.2, y * 0.6, 6) - 0.5) * 0.5 + (y - (i ? Y[i - 1](x) : Y[0](x))) * 0.05, x, y), MST, m))); a_hedge(g, Y[i], h, bw, TEA.map((c) => mix(c, MST, m)), 70 + i, { tone: (x) => (N(x * 0.02, i, 9) - 0.5) * 0.24 }); });
    P.haze(g, 96, 130, '#f2f2d4', 0.42, { seed: 21 });
    P.hillGrass(g, (x) => 128 + (N(x * 0.05, 1, 4) - 0.5) * 4, 180, '#6f9c4e', { seed: 12, len0: 1.6, len1: 6, cover: 0.34, dirt: '#9c865a', path: (x, y) => cl(0.9 - Math.abs(x - 168) / (20 + (y - 130) * 1.5)) * cl((y - 140) / 8), tone: (x, y) => 0.05 - Math.max(0, 1 - Math.hypot((x - 176) / 128, (y - 146) / 13)) * 0.26 });
    // 樹：先畫後面暗的那一層葉子，再畫樹枝、樹幹，劍鞘從葉子底下垂出來，最後蓋上前面的葉子
    const BK = ['#1e1612', '#382a20', '#5a4634', '#7e664c', '#a68c6c', '#d0b890'], TC = [[16, 70, 17, 8], [38, 62, 19, 9], [62, 66, 18, 8.4], [30, 76, 15, 7], [84, 58, 19, 9], [104, 66, 17, 8], [60, 52, 18, 8.6], [86, 42, 20, 9.4], [112, 48, 19, 9], [128, 60, 17, 8], [110, 32, 19, 9], [138, 40, 20, 9.6], [136, 24, 19, 9], [160, 30, 20, 9.6], [164, 18, 19, 8.6], [156, 50, 17, 8], [186, 26, 19, 9], [184, 42, 19, 9], [208, 34, 20, 9.4], [204, 54, 17, 8], [226, 48, 20, 9.4], [236, 62, 18, 8.4], [252, 44, 18, 8.6], [256, 60, 19, 9], [278, 56, 18, 8.6], [274, 70, 17, 8], [296, 68, 18, 8.4], [310, 78, 14, 6.6], [6, 80, 13, 6], [141, 61, 11, 5.4], [166, 58, 10, 5], [198, 61, 12, 5.6]];
    P.leafClumps(g, TC.map(([a, b, p, q]) => [a + 2, b + 6, p, q]), ['#12281c', '#183824', '#1c4028', '#26552f', '#2f6436'], 61, 1.3);
    const LIMB = [   // 大枝：靠近樹幹的那一截很粗，往外伸出去以後讓劍鞘壓得往下彎
      [[[170, 96], [166, 74], [168, 52], [172, 32]], 8, 1.6], [[[160, 104], [148, 78], [130, 58], [104, 46], [80, 48]], 9, 1.2], [[[176, 104], [186, 78], [204, 58], [230, 46], [254, 50]], 9, 1.2],
      [[[154, 116], [138, 90], [108, 72], [66, 66], [24, 88]], 11, 1.2], [[[182, 116], [196, 92], [226, 74], [266, 68], [306, 90]], 11, 1.2],
      [[[118, 78], [106, 84], [94, 92]], 2, 0.8], [[[220, 78], [230, 84], [242, 92]], 2, 0.8], [[[80, 68], [68, 78], [56, 86]], 1.8, 0.8], [[[254, 70], [268, 80], [284, 90]], 1.8, 0.8], [[[138, 92], [128, 92], [116, 98]], 2.2, 0.8], [[[196, 92], [208, 94], [218, 100]], 2.2, 0.8]];
    const near = a_layer((q) => P.leafClumps(q, TC, TLEAF, 5)), low = new Int16Array(320).fill(70); { const d = near.getContext('2d').getImageData(0, 0, 320, 180).data; for (let x = 0; x < 320; x++) for (let y = 110; y > 0; y--) if (d[(y * 320 + x) * 4 + 3]) { low[x] = y; break; } }
    const L = Array.from({ length: 40 }, (_, i) => { const x = R0(5 + i * 7.9 + (H(i, 1, 3) - 0.5) * 5), far = i % 5 === 1 || i % 5 === 3; return { x, far, y: low[cl(x + 1, 0, 319)] - (far ? 6 : 5), n: (far ? 7 : 8) + R0(H(i, 2, 3) * (far ? 6 : 9)), l: (far ? 13 : 19) + R0(H(i, 3, 3) * 6), w: far ? 2 : 3, c: SHC[Math.floor(H(i, 4, 3) * 7)], k: i % 4, a: (H(i, 5, 3) - 0.5) * 0.08, tag: far ? 0 : i & 1 ? 1 : -1, seed: i, i }; }).filter((s) => Math.abs(s.x - 166) > 30 || s.far && Math.abs(s.x - 166) > 24);
    for (const s of L) if (s.far) a_sheath(g, s.x, s.y, { ...s, dim: ['#b4c89a', 0.3] });
    P.shadow(g, 176, 146, 60, 7, 0.6, '#1e2a14'); P.oldTrunk(g, 167, 143, 48, 46, '#6e5742', { seed: 3, moss: '#6c8e48', flare: 0.86 });
    for (const [p, a, b] of LIMB) P.tube(g, a_smooth(p), (u) => b + (a - b) * Math.pow(1 - u, 1.7), (t, u, v, x, y, l) => { const q = N(v * 2.3 + 7, l * 0.07, p[0][0]), k = N(v * 4.4 + 3, l * 0.24, 5); return u < 0.12 && (l < 3 || H(x, y, 3) > u * 9) ? null : pick(BK, t * 0.84 + 0.04 + (q - 0.5) * 0.5 + (k - 0.5) * 0.26 - (Math.abs(q - 0.5) < 0.05 ? 0.26 : 0), x, y); });
    for (const [p, a, b] of [[[[150, 138], [136, 144], [118, 147]], 4.4, 1.2], [[[182, 139], [202, 144], [224, 146]], 4.6, 1.2], [[[164, 141], [158, 149], [146, 154]], 4, 1.2], [[[176, 142], [184, 150], [198, 154]], 3.6, 1]]) P.barkLimb(g, p, a, b, BK, R0(p[2][0]));
    paint(g, 146, 100, 166, 124, (x, y) => { const d = Math.hypot((x - 155.5) / 6, (y - 112) / 9) + (N(x * 0.4, y * 0.4, 6) - 0.5) * 0.2; return d < 0.78 ? (y > 114 && x > 151 && x < 159 && y - 114 > (x - 151) * 0.3 ? (y > 117 + (x & 1) ? '#c8b48a' : '#f2e6c0') : d < 0.56 ? '#120c0a' : '#241812') : d < 1 ? BK[x < 156 ? 4 : 1] : d < 1.16 ? BK[3] : null; });   // 樹洞，裡面塞著一封信
    const fix = L.filter((s) => !s.far && s.i % 3), sway = L.filter((s) => !s.far && s.i % 3 === 0); for (const s of fix) a_sheath(g, s.x, s.y, s);
    g.drawImage(near, 0, 0);
    const d = near.getContext('2d').getImageData(0, 0, 320, 180).data; for (let i = 0, n = 0; i < 400 && n < 46; i++) { const x = R0(4 + H(i, 1, 9) * 312), y = R0(12 + H(i, 2, 9) * 72); if (!d[(y * 320 + x) * 4 + 3] || !d[((y + 2) * 320 + x) * 4 + 3] || !d[(Math.max(0, y - 2) * 320 + x) * 4 + 3]) continue; n++; rr(g, x - 1, y, 3, 1, '#ffffff'); rr(g, x, y - 1, 1, 3, '#ffffff'); a_dot(g, x + 1, y + 1, '#c8d8b0'); a_dot(g, x, y, '#f0c040'); }   // 茶花，只開在葉子上
    for (let i = 0; i < 90; i++) { const a = H(i, 3, 9) * TAU, r = Math.sqrt(H(i, 4, 9)), x = 170 + Math.cos(a) * r * 140, y = 152 + Math.sin(a) * r * 20; if (y > 134) { a_dot(g, x, y, i % 4 ? '#f6f4e4' : '#d8c878'); if (i % 3) a_dot(g, x + 1, y, '#cfd8b8'); } }
    // 樹根旁邊：一座沒有名字的小墳，插著生鏽的劍，繫了一截新的紅繩；另一邊是煮茶的小爐子和兩只碗
    P.shadow(g, 213, 149, 14, 3, 0.5, '#1e2a14'); paint(g, 198, 136, 226, 150, (x, y) => { const u = (x - 211.5) / 13, v = (149 - y) / 9; if (v < 0 || v > Math.sqrt(Math.max(0, 1 - u * u)) * (0.9 + (N(x * 0.3, 1, 4) - 0.5) * 0.2)) return null; return v > 0.5 + (N(x * 0.3, y * 0.5, 5) - 0.5) * 0.9 ? pick(['#2c4a28', '#426a34', '#5f8c42', '#86b056'], 0.6 - u * 0.2, x, y) : pick(['#4a3826', '#6a5236', '#8a6e4a', '#a88c62'], 0.56 - u * 0.24 + v * 0.1, x, y); });
    P.oldSword(g, 214, 141, 15, { a: 0.1, w: 2, rust: 0.8, seed: 4 }); rr(g, 214, 129, 4, 2, '#c63c2c'); rr(g, 218, 130, 1, 5, '#e0583c'); rr(g, 216, 131, 1, 4, '#9c2a22');
    { const x = 133, y = 152; P.shadow(g, x + 1, y, 12, 2, 0.5, '#1e2a14'); paint(g, x - 6, y - 9, x + 7, y, (X, Y) => { const u = (X + 0.5 - x) / (4.4 + Math.sin((y - Y) / 9 * 2.6) * 1.3); return Math.abs(u) > 1 ? null : Math.abs(X - x) < 2 && Y > y - 5 ? (Y > y - 3 ? '#ffc050' : '#8a3414') : Y < y - 7 ? pick(['#8a5038', '#c88460', '#eab08c'], 0.8 - u * 0.3, X, Y) : pick(['#5a3424', '#8a5038', '#b4704c', '#dca078'], 0.6 - u * 0.34 + (N(X * 0.4, Y * 0.4, 3) - 0.5) * 0.3, X, Y); });   // 紅泥小火爐
      paint(g, x - 6, y - 18, x + 9, y - 8, (X, Y) => { const u = (X + 0.5 - x) / 4.6, v = (Y + 0.5 - (y - 12)) / 3.6; if (X > x + 3 && X < x + 8 && Math.abs(Y - (y - 12) + (X - x - 3) * 0.8) < 1) return '#6c6058'; if (u * u + v * v < 1) return pick(['#2c2624', '#4c4440', '#70665e', '#a09488'], 0.62 - u * 0.3 - v * 0.24, X, Y); return Y === y - 16 && Math.abs(X - x) < 3 ? '#8a7e72' : Math.abs(Math.hypot(u * 0.9, (Y - (y - 14)) / 4) - 1) < 0.13 && Y < y - 14 ? '#3a322e' : null; });
      for (const [a, f] of [[-16, 1], [-10, 0]]) { rr(g, x + a, y - 3, 5, 1, '#f8f4e4'); rr(g, x + a + 1, y - 3, 3, 1, f ? '#8aa84c' : '#c8c0a8'); rr(g, x + a, y - 2, 5, 1, '#dcd4ba'); rr(g, x + a + 1, y - 1, 3, 1, '#a89c80'); } }
    HA3.sway = sway; a_plate('ha3', g); for (const s of sway) a_sheath(g, s.x, s.y + 3, { ...s, n: s.n - 3 });
    return { L: [], fx: ['petals', 'fog', 'sparkles'] };
  };
  live('ha3', (g, t) => {
    for (const s of HA3.sway || []) a_wipe(g, 'ha3', s.x - 9, s.y + 2, 21, s.n + s.l + 8);
    for (const s of HA3.sway || []) a_sheath(g, s.x, s.y + 3, { ...s, n: s.n - 3, a: Math.sin(t * 1.1 + s.i) * 0.11 });
    alpha(g, 0.5, () => { for (let i = 0; i < 4; i++) { const p = (t * 0.3 + i / 4) % 1; rr(g, 133 + Math.sin(t * 1.4 + i * 2) * 1.6, 133 - p * 12, 2, 1, p > 0.7 ? '#d8e0c0' : '#f8f8ec'); } });   // 小茶爐的熱氣
    for (let i = 0; i < 12; i++) { const p = (t * 0.07 + H(i, 1, 8)) % 1, x = H(i, 2, 8) * 300 + Math.sin(t * 1.3 + i) * 8 + p * 14, y = 40 + p * 110; alpha(g, Math.sin(p * Math.PI), () => { rr(g, x, y, 2, 1, '#ffffff'); rr(g, x, y + 1, 1, 1, '#f4ecd0'); }); }
  });

  // ====================== 春：紙鳶雲原（荒山古墓） ======================
  const SKYB = ['#3f86d0', '#64a6e4', '#92c6f0', '#c0e0f6', '#e8f4f8'];
  const PAPER = ['#a88a58', '#cdb27c', '#e8d6a4', '#f8ecc8', '#fffae6'], PAPW = ['#9eaec0', '#c4d0da', '#e2e8ea', '#f6f8f4', '#ffffff'], INK = '#33302e';
  // 紙上的字：ZI 是直著寫的小字（三格見方），BIG 是菱形中間的一個大字（求、米）
  const A_ZI = ['010111010', '111010111', '010111101', '101111011', '110011110', '010110011', '111101111', '101010111'];
  const A_BIG = { 9: [['....#.#..', '#########', '....#....', '.#..#..#.', '..#.#.#..', '...###...', '..#.#.#..', '.#..#..#.', '#..##...#'], ['....#....', '.#..#..#.', '..#.#.#..', '#########', '...###...', '..#.#.#..', '.#..#..#.', '#...#...#', '....#....']], 7: [['...#.#.', '#######', '...#...', '.#.#.#.', '..###..', '.#.#.#.', '#.##..#'], ['...#...', '#..#..#', '.#.#.#.', '#######', '..###..', '.#.#.#.', '#..#..#']], 5: [['..#.#', '#####', '.###.', '#.#.#', '.##..'], ['#.#.#', '.###.', '#####', '.###.', '#.#.#']] };
  // 一隻紙鳶，畫好存成一小張圖：kind 0 菱形、1 沙燕、3 蝴蝶、4 瓦片（一張寫滿字的狀子）、5 八角；s 大小、c 主色、c2 配色、a 轉多少、worn 破多少。
  // 竹骨架在紙的後面透出來，紙上畫花樣、寫字，邊邊有磨損和破洞；回傳 { c, r }，貼的時候中心在 (r, r)
  const a_kite = (kind, s, o = {}) => {
    const { c = '#d8432f', c2 = '#f4d27a', a = 0, seed = 1, worn = 0.2, white } = o, r = Math.ceil(s * 1.75) + 2, W = r * 2 + 1, cv = PX.canvas(W, W), q = cv.getContext('2d'), ca = Math.cos(a), sa = Math.sin(a);
    const C = [-0.44, -0.22, 0, 0.2, 0.42].map((k) => sh(c, k)), D = [-0.36, -0.16, 0, 0.2, 0.4].map((k) => sh(c2, k)), PP = white ? PAPW : PAPER, lum = (u, v) => 0.66 - u / s * 0.16 - v / s * 0.2 + (N(u * 0.22 + 20, v * 0.22 + 20, seed) - 0.5) * 0.3, hole = (u, v) => { const k = worn > 0 ? N(u * 0.21 + 40, v * 0.21 + 40, seed + 3) - 0.9 + worn * 0.5 - cl(0.66 - Math.hypot(u, v) / s, 0, 1) * 0.6 : -1; return k > 0 ? 0 : k > -0.045 ? PP[0] : null; };
    const big = kind === 0 && s >= 7 ? A_BIG[s >= 14 ? 9 : s >= 10 ? 7 : 5][seed & 1] : null, TW = s * 0.74, nc = Math.max(1, Math.floor((TW * 2 - 2) / 5)), nr = Math.max(1, Math.floor((s * 2 - 5) / 4)), IK = white ? '#465064' : '#4e3e36';
    const wet = (u, v) => { if (big) { const n = big.length, i = Math.floor(u + n / 2), j = Math.floor(v + s * 0.08 + n / 2); return i >= 0 && j >= 0 && i < n && j < n && big[j][i] === '#'; } if (kind !== 4) return false; const x = (nc * 5 - 2) / 2 - u, y = v + s - 3.5, k = Math.floor(x / 5), j = Math.floor(y / 4), i = Math.floor(x - k * 5), e = Math.floor(y - j * 4); return k >= 0 && k < nc && j >= 0 && j < nr - (k && k === nc - 1 ? 1 : 0) - (H(k, 9, seed) > 0.7 ? 1 : 0) && i < 3 && e < 3 && A_ZI[Math.floor(H(k, j, seed) * 8)][e * 3 + 2 - i] === '1'; };
    const ink = (u, v, base) => { let n = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (wet(u + (i * ca + j * sa) / 3, v + (j * ca - i * sa) / 3)) n++; return n > 4 ? IK : n > 1 ? mix(base, IK, n > 2 ? 0.5 : 0.24) : base; };
    const at = (u, v) => {
      const p = Math.abs(u), U = p / s, V = v / s, h = hole(u, v);
      if (kind === 0) {   // 菱形：外圈一道花邊，中間一塊白紙寫著字
        const d = (1 - U * 0.98 - Math.abs(V + 0.08) * (V < -0.08 ? 1.06 : 0.84)) * s * 0.7; if (d < 0 || (d < 1.4 && H(Math.floor(u + v + 90), 2, seed) < worn)) return null; if (h !== null) return h;
        const rib = p < 0.6 || Math.abs(v + s * 0.08 - u * u / s * 0.1) < 0.6; if (d < 0.9) return C[0]; if (d < 2.3) return pick(D, lum(u, v) + 0.1, u + 99 | 0, v + 99 | 0); if (d < 3.1) return C[1];
        const inn = d > s * 0.27; if (inn) return ink(u, v, rib && !big ? PP[1] : pick(PP, lum(u, v) + 0.2, u + 99 | 0, v + 99 | 0)); if (d > s * 0.27 - 0.9) return C[0]; return rib ? '#6e4c2c' : pick(C, lum(u, v) + (Math.floor((Math.atan2(v, u) + 7) * 5) & 1 ? 0.14 : -0.06), u + 99 | 0, v + 99 | 0);
      }
      if (kind === 1) {   // 沙燕：翅膀邊上一道一道的白羽、兩朵花，剪刀尾
        const yu = -0.5 - 0.17 * Math.sin(Math.min(1, U / 1.36) * Math.PI), tip = Math.sqrt(Math.max(0, 1 - Math.pow(U / 1.42, 5))), yl = -0.1 + 0.05 * U, mid = (yu + yl) / 2, hh = (yl - yu) / 2 * tip, wing = U < 1.42 && Math.abs(V - mid) < hh, head = Math.hypot(u / s / 0.21, (V + 0.74) / 0.2) < 1, body = U < 0.2 - (V + 0.5) * 0.07 && V > -0.66 && V < 0.46, tx = 0.07 + (V - 0.3) * 0.6, tail = V > 0.26 && V < 1.18 - Math.max(0, U - tx) * 0.5 && Math.abs(U - tx) < 0.15 - Math.max(0, V - 0.9) * 0.16;
        if (!wing && !head && !body && !tail) return null; if ((wing || tail) && !head && !body && h !== null) return h;
        if (head) { if (Math.hypot((p - s * 0.1) / (s * 0.07), (v + s * 0.78) / (s * 0.07)) < 1) return '#ffffff'; if (V > -0.7 && U < 0.07) return '#f0a030'; return pick(C, 0.56 - V * 0.1, u + 99 | 0, v + 99 | 0); }
        if (body) { if (U < 0.1 && V > -0.46 && V < 0.3) return ((v + 90 | 0) % 3 === 0) ? C[2] : PP[3]; return pick(C, lum(u, v), u + 99 | 0, v + 99 | 0); }
        if (wing) { const e = (yl - V) * s, k = (mid + hh - V) * s, f = Math.hypot((U - 0.66) / 0.2, (V - mid) / 0.14); if (f < 0.5) return '#f8dc7c'; if (f < 1) return '#d8432f'; if ((V - mid + hh) * s < 1) return '#6e4c2c'; if (k < s * 0.16) return (Math.floor((p + 1) / 2) & 1) ? PP[4] : C[1]; if (k < s * 0.16 + 1) return PP[3]; return pick(C, lum(u, v), u + 99 | 0, v + 99 | 0); }
        return (Math.floor((v + 90) / 2.4) & 1) ? pick(C, 0.56, u + 99 | 0, v + 99 | 0) : PP[3 - (U > tx ? 1 : 0)];
      }
      if (kind === 3) {   // 蝴蝶：四片翅膀，翅脈就是竹骨，畫著圓眼
        const up = Math.hypot((U - 0.6) / 0.64, (V + 0.34 + (U - 0.6) * 0.24) / 0.44), lo = Math.hypot((U - 0.44) / 0.42, (V - 0.4 - (U - 0.44) * 0.2) / 0.42), bd = U < 0.07 && V > -0.5 && V < 0.56, ant = V < -0.48 && V > -1 && Math.abs(U - (V + 0.48) * -0.44 - 0.03) < 0.6 / s; if (bd) return (v + 90 | 0) % 2 ? '#4a3222' : '#8a6440'; if (ant) return '#4a3222'; const k = Math.min(up, lo); if (k > 1) return null; if (h !== null) return h;
        const ou = k === up, cx = ou ? 0.72 : 0.5, cy = ou ? -0.34 : 0.44, e = Math.hypot(U - cx, V - cy) * s, R0e = ou ? s * 0.24 : s * 0.17, an = Math.atan2(V + 0.02, U) * 4.6; if (k > 1 - 1.5 / (s * 0.5)) return C[0]; if (k > 1 - 3 / (s * 0.5)) return pick(D, lum(u, v) + 0.1, u + 99 | 0, v + 99 | 0); if (e < R0e * 0.4) return INK; if (e < R0e * 0.72) return '#f8f0d8'; if (e < R0e) return ou ? '#3a5ca8' : '#d8432f'; return Math.abs(an - R0(an)) < 0.1 ? C[1] : pick(C, lum(u, v), u + 99 | 0, v + 99 | 0);
      }
      if (kind === 5) {   // 八角
        const d = (1 - Math.max(U, Math.abs(V), (U + Math.abs(V)) * 0.72)) * s; if (d < 0) return null; if (h !== null) return h; const rib = p < 0.6 || Math.abs(v) < 0.6 || Math.abs(p - Math.abs(v)) < 0.6, e = Math.hypot(u, v); if (d < 1) return C[0]; if (d < 2.4) return pick(D, lum(u, v) + 0.1, u + 99 | 0, v + 99 | 0); if (d < 3.2) return C[1]; if (e < s * 0.34) { const y2 = Math.hypot(u, v + s * 0.17) < s * 0.17 || (u > 0 && Math.hypot(u, v - s * 0.17) > s * 0.17); return y2 ? '#f8f4e4' : '#2e3440'; } if (e < s * 0.34 + 1) return C[0]; return rib ? '#6e4c2c' : pick(PP, lum(u, v) + 0.1, u + 99 | 0, v + 99 | 0);
      }
      // 瓦片：一張長方形的狀子，上面直直地寫滿了字，右下角蓋一個紅印
      const w = TW, d = Math.min(w - p, s - Math.abs(v)); if (d < 0 || (d < 1.4 && H(Math.floor((w - p < s - Math.abs(v) ? v : u) * 0.4 + 60), p > w - 2 ? (u > 0 ? 1 : 2) : 3, seed) < worn * 0.8)) return null; if (h !== null) return h;
      const rib = p < 0.6 || Math.abs(p * (s / w) - Math.abs(v)) < 0.9 || v < -s + 1.4; if (v < -s + 1.4) return '#7a5632'; if (d < 1) return PP[1]; if (u < -w + s * 0.4 && u > -w + s * 0.14 && v > s * 0.52 && v < s * 0.78) return c; return ink(u, v, rib ? PP[1] : pick(PP, lum(u, v) + 0.1, u + 99 | 0, v + 99 | 0));
    };
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const dx = x - r, dy = y - r, k = at(dx * ca + dy * sa, -dx * sa + dy * ca); if (k) a_dot(q, x, y, k); }
    return { c: cv, r };
  };
  // 紙鳶的尾巴：一條紙帶跟著風翻，隔一段打一個結；(x, y) 接在紙鳶底下、n 多長、w 往右偏多少
  const a_tail = (g, x, y, n, c, t, s, o = {}) => {
    const C = [sh(c, -0.3), c, sh(c, 0.34)], { lean = 0.3, bow = 6, c2 = C[2] } = o; let px = x, py = y;
    for (let i = 0; i < n; i++) { const u = i / n, X = x + lean * i + Math.sin(i * 0.42 - t * 3.2 + s) * (0.6 + u * 3.2), Y = y + i * (1 - Math.abs(lean) * 0.2), k = Math.cos(i * 0.42 - t * 3.2 + s); const w = u < 0.7 ? 2 : 1; rr(g, X, Y, w, 1, C[k > 0.4 ? 2 : k > -0.5 ? 1 : 0]); if (Math.abs(X - px) > 1.5) rr(g, (X + px) / 2, Y, 1, 1, C[1]); px = X; py = Y; if (bow && i % bow === bow - 2 && i < n - 2) { rr(g, X - 2, Y, 2, 1, c2); rr(g, X + w, Y, 2, 1, c2); a_dot(g, X - 2, Y - 1, c2); a_dot(g, X + w + 1, Y - 1, c2); } }
  };
  // 線輪：一圈一圈的線繞在六根木條上，底下一支柄插在土裡。(x, y) 插進地面的地方，r 半徑，c 線的顏色
  const a_reel = (g, x, y, r, o = {}) => {
    const { c = '#efe6cc', lean = 0, seed = 1, h = r * 2.1, turn = 0.2, empty } = o, cx = x + lean * h, cy = y - h, WD = ['#3a2416', '#64422a', '#94683e', '#c49458', '#e8c48a'], TH = [sh(c, -0.5), sh(c, -0.3), sh(c, -0.12), c, sh(c, 0.3)];
    if (r > 4) P.shadow(g, x + 2, y, r * 1.1, Math.max(1, r * 0.22), 0.34, '#1c3a24');
    for (let i = 0; i < h; i++) { const k = i / h, w = r > 7 ? 3 : r > 4 ? 2 : 1, X = R0(x + lean * i - w / 2); for (let q = 0; q < w; q++) a_dot(g, X + q, y - i, WD[w > 1 ? 3 - q : 2]); }
    if (r < 5) { const q = R0(r); paint(g, cx - q - 1, cy - q - 1, cx + q + 2, cy + q + 2, (X, Y) => { const dx = X - R0(cx), dy = Y - R0(cy), d = Math.hypot(dx, dy); return d < 0.8 ? WD[1] : d < q - 1.4 ? WD[3] : d < q + 0.4 ? TH[dy < 0 || dx < -1 ? 4 : dx > 0 && dy > 0 ? 1 : 3] : (dx === 0 || dy === 0) && d < q + 1.3 ? WD[1] : null; }); return [cx, cy]; }
    const ex = (a) => [cx + Math.cos(a) * r * 1.24, cy + Math.sin(a) * r * 1.24];
    for (let i = 0; i < 3; i++) { const a = turn + i * Math.PI / 3, [x0, y0] = ex(a), [x1, y1] = ex(a + Math.PI); P.limb(g, [[x0, y0], [x1, y1]], r > 7 ? 2.2 : 1.1, r > 7 ? 2.2 : 1.1, WD[2]); }
    if (!empty) paint(g, cx - r, cy - r, cx + r + 1, cy + r + 1, (X, Y) => { const dx = X + 0.5 - cx, dy = Y + 0.5 - cy, a = Math.atan2(dy, dx) - turn, k = ((a % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6, d = Math.hypot(dx, dy) * Math.cos(k) / (r * 0.87); if (d > 1.02 || d < 0.52) return null; return pick(TH, 0.6 - dx / r * 0.16 - dy / r * 0.24 + (Math.floor(d * r * 1.1) & 1 ? 0.1 : -0.12) + (d > 0.94 || d < 0.58 ? -0.2 : 0) + (H(Math.floor(a * r), R0(d * r), seed) - 0.5) * 0.14, X, Y); });
    for (let i = 0; i < 6; i++) { const a = turn + i * Math.PI / 3, [x0, y0] = ex(a), q = r > 7 ? 2 : 1; rr(g, x0 - q / 2, y0 - q / 2, q, q, WD[i % 6 > 2 ? 4 : 3]); rr(g, cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9, 1, 1, WD[3]); }
    rr(g, cx - 1, cy - 1, r > 7 ? 3 : 2, r > 7 ? 3 : 2, WD[1]); a_dot(g, cx - 1, cy - 1, WD[4]); return [cx, cy];
  };
  // 掉在地上的舊紙鳶：躺平了看，k 是 a_kite 畫好的，sy 壓多扁
  const a_lay = (g, k, x, y, sy, c = '#1c3a24') => { P.shadow(g, x + 1, y + 2, k.r * 0.62, k.r * 0.24, 0.36, c); g.drawImage(k.c, x - k.r, R0(y - k.r * sy), k.r * 2 + 1, R0((k.r * 2 + 1) * sy)); };
  // 長到膝蓋的草：從遠到近一叢一叢疊上去，全都順著風歪；top 是草坡的邊（x => y）
  const a_meadow = (g, top, y1, pal, o = {}) => {
    const { seed = 1, wind = 0.5, h0 = 3, h1 = 9, x0 = -4, x1 = 324, skip, tone, calm } = o; let ym = 999; for (let x = 0; x < 320; x += 8) ym = Math.min(ym, top(x)); ym = Math.floor(ym);
    paint(g, Math.max(0, x0), ym, Math.min(320, x1), y1, (x, y) => (y < top(x) || (skip && skip(x, y)) ? null : pick(pal, 0.3 + (N(x * 0.03, y * 0.1, seed) - 0.5) * 0.6, x, y)));
    for (let y = ym; y < y1 + 6; y += 1.5 + (y - ym) * 0.016) { const d = cl((y - ym) / (y1 - ym), 0, 1); for (let x = x0; x < x1; x += 1.7 + H(R0(x), R0(y), seed + 1) * 1.6) {
      const X = x + H(R0(x), R0(y), seed) * 2, Y = y + (H(R0(x), R0(y), seed + 2) - 0.5) * 2; if (Y < top(cl(X, 0, 319)) || (skip && skip(X, Y))) continue;
      const big = N(X * 0.026 + 5, Y * 0.07, seed + 3), L = (h0 + (h1 - h0) * d) * (0.5 + H(R0(x), R0(y), seed + 4) * 0.75), w = wind * (0.6 + big * 0.9), c = calm ? calm(X, Y) : 1, t = 0.46 + (big - 0.5) * 0.9 * c + (H(R0(x), R0(y), seed + 5) - 0.5) * 0.42 * c + (tone ? tone(X, Y) : 0);
      for (let k = 0; k < L; k++) { const u = k / L; a_dot(g, X + w * k * (0.25 + u * 0.9), Y - k * (1 - u * u * 0.18), pal[cl(Math.floor((t - 0.3 * c + u * 0.52 * c) * 5), 0, 4)]); } } }
  };
  // 一朵一朵疊起來的雲，踩得住的那一種：由遠到近好幾排圓圓的雲頭，亮面在左上，底下是淡藍的影子
  const a_puffs = (g, top, y1, pal, o = {}) => {
    const { seed = 1, r0 = 7, r1 = 20, flat = 0.6, soft = 0, gap = 1.05, x0 = 0, x1 = 320, skip, lo = 0.4, vary = 0 } = o; let ym = 999; for (let x = 0; x < 320; x += 6) ym = Math.min(ym, top(x)); const rows = []; let y = ym + r0 * flat, j = 0;
    while (y < y1 + r1 * flat) { const d = cl((y - ym) / Math.max(1, y1 - ym), 0, 1), r = r0 + (r1 - r0) * d, q = [], off = (x) => (top(cl(x, 0, 319)) - ym) * (1 - d * 0.8);
      for (let x = -r + H(j, 1, seed) * r * 1.6; x < 320 + r * 2; x += r * (1 + H(R0(x), j, seed + 1) * 0.9)) { const k = r * (0.7 + H(R0(x), j, seed + 2) * 0.6), Y = y + off(x) + (H(R0(x), j, seed + 3) - 0.5) * r * 0.36; q.push([x, Y, k, k * flat]); for (let s = 0; s < 4; s++) { const a = -3 + s * 0.95 + H(R0(x), s, seed + 4) * 0.5, m = k * (0.34 + H(s, R0(x), seed + 5) * 0.24); q.push([x + Math.cos(a) * k * 0.86, Y + Math.sin(a) * k * flat * 0.62, m, m * (flat + 0.16)]); } }
      rows.push([y, q, r, off]); y += r * flat * gap; j++; }
    for (const [yr, q, r, off] of rows) { const Y0 = Math.max(0, Math.floor(yr - r * 1.7)), Y1 = Math.min(y1, Math.ceil(yr + r * 1.5 + 12)), H0 = Y1 - Y0; if (H0 <= 0) continue; const T = new Float32Array(320 * H0).fill(-9), D = new Float32Array(320 * H0).fill(9);
      for (const [X, Y, a, b] of q) for (let py = Math.max(Y0, Math.floor(Y - b)); py < Math.min(Y1, Y + b + 1); py++) for (let px = Math.max(0, Math.floor(X - a)); px < Math.min(320, X + a + 1); px++) { const dx = (px - X) / a, dy = (py - Y) / b, d = dx * dx + dy * dy, i = (py - Y0) * 320 + px; if (d > 1 || d >= D[i]) continue; D[i] = d; T[i] = 0.58 - dy * 0.52 - dx * 0.26 + (d > 0.82 && dy < 0.1 ? 0.14 : 0); }
      for (let px = x0; px < x1; px++) { const yb = yr + off(px); for (let py = Y0; py < Y1; py++) { let t = T[(py - Y0) * 320 + px]; if (skip && skip(px, py)) continue; if (t < -8) { if (py < yb + 1) continue; t = lo; } const low = (py - yb + r * flat * 0.3) / (r * flat); if (low > 0) t = t * (1 - Math.min(1, low * 0.8)) + (lo - 0.12 * Math.min(1, low)) * Math.min(1, low * 0.8); a_dot(g, px, py, pick(pal, t + (N(px * 0.11, py * 0.2, seed + 7) - 0.5) * 0.2 + soft + (vary ? (N(px * 0.018 + 3, py * 0.045, seed + 8) - 0.5) * vary : 0), px, py)); } } }
  };
  // 東西插在草裡，腳邊再蓋一排草
  const a_bladeRow = (g, x0, y, x1, seed, h = 4, pal = ['#4a8a4e', '#62a054', '#7fb762', '#9dcb72', '#c2e090'], yAt) => { for (let x = x0; x <= x1; x += 1) { const L = 1 + H(R0(x), 1, seed + 50) * h, y0 = yAt ? yAt(x) : y; for (let k = 0; k < L; k++) a_dot(g, x + k * 0.4, y0 - k, pal[cl(Math.floor(1 + H(R0(x), 2, seed + 50) * 1.6 + k / L * 2), 0, 4)]); } };
  // 枯樹：L 的第一段是樹幹、後面是大枝 [[點…], 半徑, 末端半徑]；細枝自己長，往上翹。回傳細枝的末端，紙鳶和斷線就掛在那裡
  const a_bare = (g, L, pal, o = {}) => {
    const { seed = 1, len = 16, dens = 1, flat } = o, tips = []; let n = seed * 53; const rnd = () => H(++n, seed, 61);
    const twig = (x, y, a, l, d) => { let cx = x, cy = y, q = a; const k = Math.max(2, R0(l / 3.4)); for (let i = 0; i < k; i++) { q += (rnd() - 0.5) * 0.7 + (Math.cos(q) > 0 ? -0.07 : 0.07); const X = cx + Math.cos(q) * 3.4, Y = cy + Math.sin(q) * 3.4; a_cord(g, cx, cy, X, Y, 0, pal[d > 1 ? 1 : i > k / 2 ? 2 : 1]); if (d > 1 && i < k - 1) a_dot(g, X, Y + 1, pal[1]); cx = X; cy = Y; if (d && i === k >> 1) twig(cx, cy, q + (rnd() > 0.5 ? 1 : -1) * (0.6 + rnd() * 0.5), l * 0.55, d - 1); } tips.push([R0(cx), R0(cy), d]); if (d) { twig(cx, cy, q + 0.5 + rnd() * 0.3, l * 0.5, d - 1); twig(cx, cy, q - 0.5 - rnd() * 0.3, l * 0.44, d - 1); } };
    const S = L.map(([p, a, b]) => [a_smooth(p), a, b]);
    S.forEach(([p], j) => { if (!j) return; const m = p.length - 1; for (const u of [0.3, 0.52, 0.72, 0.88]) { if (rnd() > dens) continue; const i = Math.floor(u * m), [x0, y0] = p[i], [x1, y1] = p[Math.min(m, i + 2)], s = rnd() > 0.5 ? 1 : -1; twig(x0, y0, Math.atan2(y1 - y0, x1 - x0) + s * (0.5 + rnd() * 0.5), len * (1.1 - u * 0.5), 1); } const [ex, ey] = p[m], [qx, qy] = p[m - 3]; twig(ex, ey, Math.atan2(ey - qy, ex - qx), len * 0.6, 1); });
    for (let j = S.length - 1; j >= 0; j--) { const [p, a, b] = S[j]; P.tube(g, p, (u) => a + (b - a) * u, (t, u, v, x, y, l) => (flat ? pal[t > 0.55 ? 3 : t > 0.3 ? 2 : 1] : pick(pal, t * 0.86 + 0.02 + (N(v * 2.2 + 7, l * 0.1, seed + j) - 0.5) * 0.5 - (Math.abs(N(v * 2.2 + 7, l * 0.1, seed + j) - 0.5) < 0.05 ? 0.2 : 0), x, y))); }
    return tips;
  };
  const CLOUDP = ['#7f9cc8', '#a6c0e0', '#cadcf0', '#e8f2fa', '#ffffff'], MEAD = ['#4a8a4e', '#62a054', '#7fb762', '#9dcb72', '#c2e090'], HB1 = {};
  // 遠遠的一大群舊紙鳶，全往同一邊歪；keep(x, y, s) 是要讓開的地方，near 是比較近、看得出花樣的有幾隻
  const FARK = { d5: ['...a..', '..aba.', '.abbb.', 'bbkbc.', '.bbc..', '..c...'], s5: ['.kkkkk', '.aabab', 'aabakb', 'abakbb', 'akbbb.', 'bbbcc.'], d3: ['..a.', '.abc', '.bc.', '.c..'], s3: ['.kkk', '.aab', 'aabb', 'bbc.'] };
  const a_flock = (g, n, near, x0, y0, x1, y1, o = {}) => {
    const { seed = 1, far = '#a8ccec', keep } = o, put = [], COL = ['#fffdf2', '#f4e8c4', '#ecd8a0', '#fffdf2', '#f0cf78', '#ec8468', '#86a4e4', '#7cc09a'];
    for (let i = 0, k = 0; i < (n + near) * 9 && k < n + near; i++) {
      const x = R0(x0 + H(i, 1, seed) * (x1 - x0)), y = R0(y0 + H(i, 2, seed) * (y1 - y0)), nr = k >= n, s = nr ? 4 + R0(H(i, 3, seed) * 2) : H(i, 3, seed) < 0.45 ? 2 : 3; if ((keep && keep(x, y, s)) || put.some(([a, b, r]) => Math.abs(a - x) < r + s + 2 && Math.abs(b - y) < r * 1.6 + s * 1.6 + 2)) continue; k++; put.push([x, y, s]);
      const c = COL[Math.floor(H(i, 4, seed) * 8)], f = nr ? 0.14 : s === 3 ? 0.3 : 0.52, t1 = mix(c, far, f), t2 = mix(sh(c, -0.26), far, f); let tx = x, ty = y;
      if (nr) { const q = a_kite([4, 0, 4, 1, 5, 3][Math.floor(H(i, 5, seed) * 6)], s, { c: ['#d8432f', '#3a62b8', '#3a8a64', '#c8722a'][Math.floor(H(i, 6, seed) * 4)], a: 0.3, seed: i, worn: H(i, 7, seed) * 0.16 }); alpha(g, 0.88, () => g.drawImage(q.c, x - q.r, y - q.r)); tx = x - R0(s * 0.3); ty = y + s; }
      else { const M = FARK[(H(i, 5, seed) < 0.55 ? 's' : 'd') + (s === 3 ? 5 : 3)], K = { a: mix(sh(c, 0.3), far, f), b: t1, c: t2, k: mix('#6a5236', far, f) }; M.forEach((row, v) => { for (let u = 0; u < row.length; u++) if (K[row[u]]) a_dot(g, x - s + u, y - s + v, K[row[u]]); }); tx = x - 1; ty = y + M.length - s; }
      for (let q = 0; q < s * 1.7; q++) { if (q % 3 === 2) tx++; a_dot(g, tx, ty + q, q % 3 ? t1 : t2); }   // 短短的尾巴
    }
  };
  FLOOR_ART.hb1 = (g, R) => {
    P.ditherGrad(g, 0, 116, SKYB);
    P.cloud(g, 90, 52, 64, 13, '#ffffff', '#dceaf8', '#b4cee8'); P.cloud(g, 224, 66, 86, 15, '#ffffff', '#dceaf8', '#b4cee8'); P.cloud(g, -20, 78, 70, 13, '#ffffff', '#dceaf8', '#b4cee8');
    const KT = HB1.kites = [[0, 52, 36, 14, '#d8432f', '#f4d27a', 0.16, 18, 146, 24, 0.24], [3, 126, 24, 13, '#ec8a2c', '#fbe08c', -0.1, 70, 130, 20, 0.16], [1, 206, 42, 15, '#2f4c9a', '#f8ecc8', 0.14, 174, 148, 0, 0.12], [4, 281, 28, 12, '#c8322a', '#f4d27a', 0.18, 240, 138, 26, 0.3], [3, 160, 66, 8, '#c84c8c', '#fbe08c', 0.1, 146, 128, 14, 0.1]].map(([k, x, y, s, c, c2, a, rx, ry, n, worn], i) => ({ x, y, s, c, n, i, a, rx, ry, f: [-0.09, 0, 0.09].map((d) => a_kite(k, s, { c, c2, a: a + d, seed: [6, 1, 4, 5, 6][i], worn })), by: y + (k === 1 ? s * 0.9 : k === 3 ? s * 0.5 : s * 0.9) }));
    const away = (x, y, s) => KT.some((q) => Math.abs(x - q.x) < q.s * 1.5 + s + 2 && Math.abs(y - q.y) < q.s * 1.4 + s + 3) || (x < 92 && y < 12);
    a_flock(g, 62, 13, 4, 12, 316, 84, { seed: 11, keep: away });
    a_puffs(g, (x) => 92 + 5 * Math.sin(x * 0.021 + 0.6) + 3 * Math.sin(x * 0.06), 150, CLOUDP, { seed: 3, r0: 11, r1: 24, flat: 0.62, gap: 0.9 }); P.haze(g, 84, 108, '#e4f0fa', 0.5, { seed: 4 });
    const TOP = a_curve([[0, 111], [60, 115], [130, 124], [200, 131], [262, 131], [320, 125]]);
    a_meadow(g, (x) => TOP(x) + (N(x * 0.09, 2, 3) - 0.5) * 4, 180, MEAD, { seed: 2, h0: 3, h1: 9, wind: 0.5, calm: (x, y) => (y > 138 ? 0.62 : 0.86), tone: (x, y) => 0.1 - cl((y - 150) / 30, 0, 1) * 0.16 });
    P.haze(g, 118, 142, '#ffffff', 0.9, { seed: 8, x0: 168, x1: 320, sx: 0.045, sy: 0.16, thin: (x, y) => cl(1 - (y - TOP(x) - 1) / 8, 0, 1) * Math.sin(cl((x - 168) / 152, 0, 1) * Math.PI) }); a_bladeRow(g, 170, 137, 318, 41, 4, MEAD, (x) => TOP(x) + 7 + N(x * 0.1, 3, 5) * 5);   // 坡下面的雲湧上來，漫到草邊
    for (let i = 0; i < 54; i++) { const x = H(i, 1, 4) * 320, y = 122 + H(i, 2, 4) * 56; if (y < TOP(x) + 4) continue; const c = ['#ffffff', '#fbe48c', '#f6b8cc'][i % 3]; a_dot(g, x, y, c); if (y > 150) { a_dot(g, x - 1, y, sh(c, -0.12)); a_dot(g, x + 1, y, c); a_dot(g, x, y - 1, c); a_dot(g, x, y, '#e8a83c'); } }
    // 一支一支插在草裡的線輪，線還牽著天上的紙鳶，旁邊沒有人
    const line = (x0, y0, x1, y1, b) => a_cord(g, x0, y0, x1, y1, [b, 0], (t) => (t < 0.5 ? '#ffffff' : '#eef4fa'));
    for (const [x, y, r, c, tx, ty] of [[104, 121, 2.6, '#efe6cc', 142, -6], [222, 135, 3, '#e8a890', 264, -6], [300, 131, 3.4, '#efe6cc', 330, 40], [36, 118, 3, '#efe6cc', 76, -6]]) { const [cx, cy] = a_reel(g, x, y, r, { c, h: r * 2, seed: x }); line(cx, cy, tx, ty, 6); }
    for (const q of KT) { const r = q.i === 2 ? 10 : q.i === 0 ? 8 : q.i === 3 ? 6.4 : q.i === 1 ? 5 : 3.4; [q.hx, q.hy] = a_reel(g, q.rx, q.ry, r, { c: ['#f0e8d0', '#e88a6a', '#f4ecd6', '#f0e8d0', '#e8a890'][q.i], lean: 0.08, seed: q.i, turn: 0.2 + q.i * 0.3 }); a_bladeRow(g, q.rx - r, q.ry + 1, q.rx + r, q.i); }
    // 放風箏的孩子留下來的東西：一頂小草帽、一雙小草鞋，還有掉在草裡的舊紙鳶
    P.shadow(g, 190, 155, 9, 2, 0.4, '#1c3a24'); paint(g, 181, 147, 199, 156, (x, y) => { const u = (x - 189.5) / 8.4, v = (y - 152.5) / 2.7, c = Math.hypot((x - 189.5) / 4.6, (y - 151.5) / 4.4); return c < 1 && y < 152 ? (y > 149.6 ? '#b8402e' : pick(['#a87c3c', '#cfa456', '#ecc97c', '#fbe6a8'], 0.66 - u * 0.5 + ((x + y) & 1 ? 0.1 : -0.06), x, y)) : u * u + v * v < 1 ? pick(['#a87c3c', '#cfa456', '#ecc97c', '#fbe6a8'], 0.56 - u * 0.26 - v * 0.2 + ((x * 2 + y) % 3 ? 0.06 : -0.2), x, y) : null; });
    for (const [x, y] of [[205, 153], [210, 155]]) { rr(g, x, y, 4, 2, '#c89a4c'); rr(g, x, y, 4, 1, '#ecc97c'); rr(g, x + 1, y, 2, 1, '#6a4a24'); }
    a_lay(g, a_kite(4, 12, { a: 0.36, seed: 21, worn: 0.16 }), 298, 163, 0.6); a_lay(g, a_kite(0, 12, { c: '#3a8a64', c2: '#f8ecc8', a: -0.5, seed: 24, worn: 0.2 }), 14, 166, 0.6);
    a_bladeRow(g, 284, 173, 314, 31, 6); a_bladeRow(g, 0, 176, 30, 32, 6);
    a_plate('hb1', g); HB1.fly(g, 0);
    return { L: [], fx: ['petals', 'sparkles'] };
  };
  // 五隻大的紙鳶：線從線輪牽上去，紙鳶晃、尾巴翻
  HB1.fly = (g, t) => {
    for (const q of HB1.kites) { const X = q.x + (t ? Math.sin(t * 0.63 + q.i * 2.1) * 2.6 : 0), Y = q.y + (t ? Math.sin(t * 0.87 + q.i * 1.3) * 2.2 : 0), w = t ? Math.sin(t * 0.63 + q.i * 2.1 + 0.9) : 0, f = q.f[w > 0.45 ? 2 : w < -0.45 ? 0 : 1];
      a_cord(g, q.hx, q.hy, X, Y, [10 - (q.x - q.rx) * 0.06 + w * 1.5, 0], (k) => (k < 0.4 ? '#ffffff' : '#f4f8fc'));
      if (q.n) for (const d of q.i === 3 ? [-4, 4] : [0]) a_tail(g, X + d - Math.sin(q.a) * q.s * 0.8, Y + (q.by - q.y), q.n, d ? '#d8432f' : q.i === 1 ? '#fbe08c' : q.i === 4 ? '#f4a8c8' : '#f4d27a', t, q.i + d, { lean: 0.42, bow: q.i === 3 ? 0 : 6 });
      g.drawImage(f.c, R0(X) - f.r, R0(Y) - f.r); }
  };
  live('hb1', (g, t) => {
    if (!HB1.kites) return; a_wipe(g, 'hb1', 0, 0, 320, 150); HB1.fly(g, t || 0.01);
    for (let i = 0; i < 90; i++) { const x = H(i, 1, 7) * 320, y = 126 + H(i, 2, 7) * 52, w = Math.sin(x * 0.035 + y * 0.03 - t * 1.9); if (w > 0.5 && y > 112 + x * 0.06 + 6) { const k = w > 0.8 ? 2 : 1; rr(g, x + k, y - 1, 1, 1, '#e0f2ac'); rr(g, x, y, 1, 2, '#c2e090'); } }   // 風吹過去，草一道一道地亮起來
    for (let i = 0; i < 5; i++) { const p = (t * (0.1 + H(i, 1, 9) * 0.05) + H(i, 2, 9)) % 1, x = p * 400 - 50, y = 34 + H(i, 3, 9) * 84; alpha(g, Math.sin(p * Math.PI) * 0.6, () => { for (let k = 0; k < 26; k++) if (k > 2 && k < 23 || k & 1) rr(g, x + k, y + Math.sin((x + k) * 0.05 + i) * 3, 1, 1, '#ffffff'); }); }
  });
  const HB2 = {}, CLOUDV = ['#8d86b4', '#aea6cc', '#d0c8e0', '#eee4ec', '#fffaf6'];
  FLOOR_ART.hb2 = (g, R) => {
    P.ditherGrad(g, 0, 112, ['#5a8ecc', '#86b2e2', '#b4d2ec', '#e6dce4', '#fbdcc0']);
    P.cloud(g, 40, 40, 70, 12, '#fffaf4', '#e8e0ec', '#bcc0dc'); P.cloud(g, 236, 30, 70, 11, '#fffaf4', '#e8e0ec', '#bcc0dc');
    // 遠處的山口：兩邊是霧裡的山，中間一團繞著圈子的黑風，紙鳶一隻一隻被捲過去
    const PASS = (x) => 104 - 34 * Math.exp(-(((x - 146) / 26) ** 2)) - 44 * Math.exp(-(((x - 240) / 30) ** 2)) - 16 * Math.exp(-(((x - 116) / 30) ** 2)) - 20 * Math.exp(-(((x - 280) / 34) ** 2)) + (N(x * 0.16, 1, 5) - 0.5) * 9 + (N(x * 0.5, 2, 6) - 0.5) * 3;
    HB2.ball = [a_gale(0)]; g.drawImage(HB2.ball[0], 166, 50); const hold = a_hold(g);
    paint(g, 84, 40, 316, 118, (x, y) => { const t = PASS(x); if (y < t) return null; const d = (PASS(x + 3) - PASS(x - 3)) * 0.05; return pick(['#7f8cbc', '#98a4cc', '#b2bbda', '#d0d0e4', '#efe2e6'], 0.24 - d * 0.6 + (N(x * 0.14, y * 0.07, 7) - 0.5) * 0.5 + cl((y - t) / 50, 0, 1) * 0.55, x, y); });
    a_puffs(g, (x) => 96 + 4 * Math.sin(x * 0.024 + 2) + 2 * Math.sin(x * 0.07), 150, CLOUDV, { seed: 13, r0: 10, r1: 22, flat: 0.62, gap: 0.9 }); P.haze(g, 86, 114, '#f6e6e6', 0.6, { seed: 4 });
    // 後面淡的那一排枯樹
    const PALE = ['#8a86ac', '#a09abc', '#b8b0ce', '#d0c6da', '#e4dae4']; for (const [sd, ...L] of [
      [11, [[[62, 122], [60, 104], [64, 90]], 1.8, 1.2], [[[63, 92], [54, 78], [56, 62]], 1.2, 0.6], [[[64, 92], [74, 80], [70, 64]], 1.2, 0.6]],
      [12, [[[121, 122], [124, 106], [120, 94]], 1.8, 1.2], [[[121, 96], [112, 86], [110, 72]], 1.2, 0.6], [[[120, 96], [130, 84], [126, 70]], 1.2, 0.6]],
      [14, [[[187, 124], [184, 112], [188, 102]], 1.6, 1], [[[187, 104], [180, 94], [182, 84]], 1, 0.5], [[[188, 104], [198, 96], [200, 86]], 1, 0.5]],
      [15, [[[262, 122], [265, 106], [260, 92]], 1.8, 1.2], [[[261, 94], [252, 84], [256, 70]], 1.2, 0.6], [[[260, 94], [272, 82], [268, 66]], 1.2, 0.6]]]) a_bare(g, L, PALE, { seed: sd, len: 9, flat: 1 });
    a_puffs(g, (x) => 118 + 3 * Math.sin(x * 0.03 + 1), 142, CLOUDV, { seed: 21, r0: 9, r1: 16, flat: 0.55, gap: 1 });
    // 近的五棵，從雲裡長出來：第一段是樹幹，後面是大枝
    const BK = ['#2a202c', '#4a3a46', '#705a62', '#98807e', '#c4aca2'], T = [
      [3, [[[150, 138], [153, 118], [147, 96]], 3.6, 2.6], [[[148, 100], [136, 84], [128, 62], [132, 44]], 2.4, 0.8], [[[148, 98], [152, 76], [146, 54], [150, 32]], 2.4, 0.8], [[[150, 104], [162, 88], [172, 76], [170, 58]], 2, 0.7]],
      [4, [[[92, 142], [88, 120], [93, 98], [89, 84]], 4.8, 3.2], [[[92, 104], [78, 88], [64, 82], [54, 64]], 3, 0.8], [[[90, 88], [98, 66], [90, 44], [96, 22]], 2.8, 0.8], [[[92, 96], [106, 82], [116, 62], [112, 40]], 2.4, 0.8], [[[68, 83], [60, 90], [48, 88]], 1.4, 0.6]],
      [5, [[[226, 143], [230, 118], [224, 96], [227, 82]], 5, 3.2], [[[226, 100], [212, 86], [206, 62], [212, 40]], 3, 0.8], [[[227, 86], [238, 64], [232, 42], [240, 20]], 2.8, 0.8], [[[227, 106], [244, 96], [256, 78], [254, 58]], 2.6, 0.8], [[[214, 88], [204, 92], [196, 88]], 1.4, 0.6]],
      [2, [[[28, 155], [24, 128], [31, 102], [26, 78]], 7, 4.2], [[[29, 106], [12, 92], [4, 70], [-4, 62]], 3.6, 1.4], [[[27, 82], [14, 62], [18, 40], [8, 20]], 3.2, 0.8], [[[27, 84], [38, 58], [32, 36], [40, 14]], 3.4, 0.8], [[[30, 98], [46, 84], [60, 70], [74, 72]], 2.8, 0.8]],
      [7, [[[297, 156], [302, 128], [293, 102], [298, 78]], 7, 4.2], [[[295, 104], [280, 90], [268, 72], [252, 74]], 3.2, 0.8], [[[297, 84], [286, 60], [292, 38], [280, 18]], 3.4, 0.8], [[[298, 82], [310, 62], [304, 40], [314, 18]], 3.2, 0.8], [[[299, 114], [312, 104], [324, 98]], 3, 1.4]]];
    const tips = T.map(([sd, ...L], i) => a_bare(g, L, BK, { seed: sd, len: i < 3 ? 15 : 19 })); HB2.tips = tips;
    // 斷掉的線，一棵纏到一棵；有的斷在半空中，垂下來打著捲
    for (const [x0, y0, x1, y1, s, c] of [[40, 22, 92, 44, 13], [33, 40, 97, 62, 20, 1], [14, 62, 62, 72, 15], [113, 44, 131, 48, 9], [115, 62, 147, 56, 16, 1], [151, 36, 211, 42, 15], [172, 74, 207, 66, 12, 1], [212, 84, 262, 76, 12], [239, 24, 291, 38, 12, 1], [255, 62, 287, 60, 14], [292, 44, 312, 58, 9], [150, 104, 224, 102, 14], [92, 104, 149, 106, 11, 1]]) a_cord(g, x0, y0, x1, y1, s, c ? (t) => (t < 0.3 || t > 0.8 ? '#a8443a' : '#d0604e') : (t) => (t < 0.2 || t > 0.9 ? '#cdb890' : '#f6e6c4'));
    tips.forEach((L, k) => L.forEach(([x, y], i) => { if (H(i, k, 9) > 0.34 || y > 96 || x < 3 || x > 316) return; const n = 5 + R0(H(i, k, 10) * 13), c = ['#f6e6c4', '#d0604e', '#f0cf7c', '#d0604e', '#6f8ccc'][Math.floor(H(i, k, 11) * 5)], f = H(i, k, 12) * 6; let X = x; for (let q = 0; q < n; q++) { X = x + Math.sin(q * 0.5 + f) * (0.4 + q * 0.13); a_dot(g, X, y + q, q === 0 ? sh(c, -0.4) : q % 6 === 5 ? sh(c, -0.16) : c); } const s = Math.cos(n * 0.5 + f) > 0 ? 1 : -1; a_dot(g, X + s, y + n, c); a_dot(g, X + s * 2, y + n, c); a_dot(g, X + s * 3, y + n - 1, c); a_dot(g, X + s * 2, y + n - 2, c); }));
    P.haze(g, 112, 156, '#fdf4f2', 0.78, { seed: 9, sx: 0.03 }); a_puffs(g, (x) => 140 + 4 * Math.sin(x * 0.026 + 2.2) + 2.4 * Math.sin(x * 0.07) - [28, 92, 150, 226, 297].reduce((n, q) => n + 7 * Math.exp(-(((x - q) / 13) ** 2)), 0), 180, CLOUDV, { seed: 34, r0: 17, r1: 30, flat: 0.6, gap: 1.2, lo: 0.34, vary: 0.3 });
    for (const [x, y, k] of [[24, 134, 1], [89, 127, 0.84], [152, 135, 0.72], [228, 138, 0.82], [302, 135, 1]]) for (const [dx, dy, r] of [[-13, 4, 7], [13, 5, 8], [-6, 3, 6], [7, 2, 6.5], [0, 6, 6]]) { const X0 = x + dx * k, Y0 = y + dy * k, a = r * k * (1 + H(x, dx, 3) * 0.3), b = a * 0.8; paint(g, X0 - a, Y0 - b, X0 + a + 1, Y0 + b + 1, (X, Y) => { const u = (X + 0.5 - X0) / a, v = (Y + 0.5 - Y0) / b, d = u * u + v * v; return d > 1 || (v > 0.2 && a_bay(X, Y) < (v - 0.2) * 1.6) ? null : pick(CLOUDV, 0.56 - v * 0.5 - u * 0.28 + (d > 0.72 && v < 0.1 ? 0.2 : 0) + (N(X * 0.11, Y * 0.2, 7) - 0.5) * 0.2, X, Y); }); }   // 樹腳堆著幾朵雲
    // 燕子的窩：用撕下來的紙鳶做的，裡面有四顆蛋
    { const x = 246, y = 94; paint(g, x - 8, y - 4, x + 9, y + 5, (X, Y) => { const u = (X + 0.5 - x) / 8, v = (Y - y + 3) / 7; if (v < 0 || u * u + v * v > 1) return null; const k = Math.floor(H(R0((X + Y * 0.7) / 3), R0((Y - X * 0.3) / 2), 5) * 4); return v < 0.2 ? '#6a5040' : (X + Y * 2) % 5 === 0 ? '#8a7858' : k === 3 ? '#d8604e' : H(X, Y, 8) > 0.84 ? INK : pick(PAPER, 0.74 - u * 0.24 - v * 0.34, X, Y); }); for (const [a, b] of [[-5, -5], [-2, -5], [1, -5], [4, -5]]) { rr(g, x + a, y + b, 2, 3, '#f8f4ec'); a_dot(g, x + a + 1, y + b + 2, '#c8bcc4'); } }
    { const x = 259, y = 80; rr(g, x, y - 4, 3, 3, '#26304e'); rr(g, x - 1, y - 2, 5, 3, '#2f3c62'); a_dot(g, x + 1, y, '#f4f0ea'); a_dot(g, x + 2, y, '#f4f0ea'); a_dot(g, x - 1, y - 3, '#d8923c'); a_dot(g, x, y - 2, '#c84a34'); rr(g, x + 4, y - 1, 3, 1, '#26304e'); a_dot(g, x + 6, y, '#26304e'); a_dot(g, x + 1, y - 3, '#ffffff'); }
    // 掛在樹上的舊紙鳶，每一隻上面都有字
    const KT = [[4, 60, 42, 12, '#c8322a', 0, 0.36, 0.34], [0, 99, 40, 12, '#d8432f', '#f4d27a', -0.44, 0.36], [5, 16, 52, 10, '#3a8a64', '#f4d27a', 0.2, 0.3], [4, 148, 48, 10, '#c8322a', 1, -0.26, 0.4], [0, 211, 62, 10, '#a8488c', '#f4d27a', 0.3, 0.4], [4, 240, 34, 11, '#c8322a', 0, 0.5, 0.34], [0, 287, 46, 11, '#3a62b8', '#f8ecc8', -0.56, 0.3], [1, 128, 84, 10, '#2f4c9a', 0, 0.9, 0.34], [5, 306, 74, 9, '#d8782c', '#f8ecc8', -0.2, 0.3]];
    for (const [k, x, y, s, c, c2, a, worn] of KT) { const q = a_kite(k, s, { c, c2: c2 || '#f4d27a', white: k === 4 && c2 === 1, a, seed: x, worn }); g.drawImage(q.c, x - q.r, y - q.r); }
    for (const [x, y, s, a, w, sd] of [[36, 24, 5, 0.4, 1, 3], [112, 62, 5, -0.4, 0, 4], [202, 40, 5, 0.3, 1, 5], [272, 74, 6, -0.3, 0, 6], [276, 22, 5, 0.3, 1, 7], [70, 74, 5, 0.5, 1, 8]]) { const q = a_kite(4, s, { a, seed: sd, white: !!w, worn: 0.1 }); g.drawImage(q.c, x - q.r, y - q.r); }
    // 掛在線上、會跟著風擺的幾隻；最後一隻是小小的方塊，紙黃了，字還很正
    HB2.hang = [[3, 76, 82, 15, 11, '#ec8a2c', '#fbe08c', -0.3, 0.3], [4, 258, 82, 10, 9, '#c8322a', 0, 0.12, 0.2], [0, 32, 82, 12, 9, '#c84c8c', '#fbe08c', 0.2, 0.3], [4, 166, 86, 9, 6.6, '#c8322a', 0, 0.06, 0]].map(([k, x, y, l, s, c, c2, a, worn], i) => ({ x, y, l, s, i, c, f: [-0.16, -0.08, 0, 0.08, 0.16].map((d) => a_kite(k, s, { c, c2: c2 || '#f4d27a', a: a + d, seed: x, worn })) }));
    a_front('hb2', hold, g); a_plate('hb2', g); HB2.swing(g, 0); HB2.tails(g, 0);
    return { L: [], fx: ['fog', 'petals'] };
  };
  // 那一團黑黑的風：兩條風臂繞著圈子，邊邊用網點散開；p 轉到哪裡（0～1 剛好接得起來）
  const a_gale = (p) => { const c = PX.canvas(56, 54), q = c.getContext('2d'); paint(q, 0, 0, 56, 54, (x, y) => { const dx = (x - 28) / 1.2, dy = y - 28, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx) - p * Math.PI, s = Math.sin(a * 2 + r * 0.34) * 0.5 + 0.5, k = 1.16 - r / 23 - (1 - s) * (0.2 + r / 60); if (k * 2.2 < a_bay(x, y)) return null; return pick(['#171a2e', '#2a3150', '#434d76', '#66709c', '#99a0c4', '#c6c8de'], (r < 3 ? 0 : 0.06) + s * 0.5 + r / 23 * 0.3, x, y); }); return c; };
  HB2.swing = (g, t) => { for (const q of HB2.hang) { const w = t ? Math.sin(t * 1.3 + q.i * 1.7) * 0.7 + Math.sin(t * 2.1 + q.i) * 0.3 : 0, f = q.f[cl(2 - R0(w * 2), 0, 4)], X = q.x + Math.sin(w * 0.2) * (q.l + q.s), Y = q.y + q.l + q.s; a_cord(g, q.x, q.y, X, Y - q.s * 0.7, 0, '#fffaf0'); g.drawImage(f.c, R0(X) - f.r, R0(Y) - f.r); } };
  HB2.tails = (g, t) => { for (const [x, y, n, c, s, l] of [[54, 54, 16, '#d8604e', 1, 0.5], [104, 52, 18, '#f4d27a', 2, 0.46], [206, 72, 14, '#f4d27a', 3, 0.5], [234, 45, 15, '#d8604e', 4, 0.5], [293, 56, 16, '#f8ecc8', 5, 0.42], [17, 62, 14, '#f4d27a', 6, 0.4]]) a_tail(g, x, y, n, c, t, s, { lean: l }); };
  live('hb2', (g, t) => {
    if (!HB2.hang) return; t = t || 0.01;
    for (const q of HB2.hang) a_wipe(g, 'hb2', q.x - q.s * 1.7 - 5, q.y - 1, q.s * 3.4 + 10, q.l + q.s * 2.6 + 4); for (const [x, y] of [[54, 54], [104, 52], [206, 72], [234, 45], [293, 56], [17, 62]]) a_wipe(g, 'hb2', x - 6, y - 1, 26, 22);
    a_wipe(g, 'hb2', 166, 50, 56, 54); { const i = Math.floor(t * 9) % 10; g.drawImage(HB2.ball[i] || (HB2.ball[i] = a_gale(i / 10)), 166, 50); }
    for (let i = 0; i < 9; i++) { const p = (t * (0.07 + H(i, 1, 6) * 0.04) + H(i, 2, 6)) % 1, a = H(i, 3, 6) * TAU + p * 3.4, r = (1 - p) * (1 - p), x = 194 + Math.cos(a) * r * 150, y = 80 + Math.sin(a) * r * 46, c = ['#fffaf0', '#f0d898', '#e07a5c'][i % 3], k = r > 0.3 ? 3 : r > 0.1 ? 2 : 1; if (y > 112) continue; rr(g, x, y, k, k, c); if (k > 1) rr(g, x + (i & 1), y + k - 1, k - 1, 1, sh(c, -0.3)); }   // 紙片被風捲進山口
    a_cover(g, 'hb2'); HB2.swing(g, t); HB2.tails(g, t);
  });
  const HB3 = {}, WOODB = ['#22160f', '#40291a', '#634128', '#8a5e3a', '#b48652', '#dcb47c'];
  // 比房子還大的線輪：兩個大木輪夾著一捆線，捲得中間鼓、兩邊低；p 轉到哪裡（0～1 是六分之一圈，接得起來）
  const a_giant = (p) => {
    const c = PX.canvas(132, 116), q = c.getContext('2d'), CY = 56, wood = (x, y, t, n) => pick(WOODB, t + (n - 0.5) * 0.4 - (Math.abs(n - 0.5) < 0.035 ? 0.2 : 0), x, y);
    for (const [cx, s] of [[32, -1], [100, 1]]) {   // s：輪子的厚度往外面那一邊
      const e = (X, Y, rx, ry) => Math.hypot(X / rx, Y / ry);
      paint(q, cx - 26, 0, cx + 26, 116, (x, y) => { const X = x + 0.5 - cx, Y = y + 0.5 - CY, a = Math.atan2(Y / 50, X / 16), n = N(a * 9 + 40, e(X, Y, 16, 50) * 9, 3), sg = Math.abs(((a / (TAU / 9) + p * 1.5) % 1 + 1) % 1 - 0.5) > 0.47;   // 輪框是一段一段拼起來的
        if (e(X, Y, 16, 51) < 1 && e(X, Y, 12, 43) > 1) return sg ? WOODB[0] : wood(x, y, 0.66 - Y / 51 * 0.28 + (e(X, Y, 16, 51) > 0.95 ? 0.16 : e(X, Y, 12, 43) < 1.06 ? -0.2 : 0), n);
        if (e(X - s * 5, Y, 16, 51) < 1 && e(X, Y, 16, 51) >= 1) return wood(x, y, 0.32 - Y / 51 * 0.26, n); if (e(X, Y, 12, 43) < 1 && e(X - s * 5, Y, 12, 43) > 1) return wood(x, y, 0.16 + Y / 51 * 0.2, n); return null; });
      for (let i = 0; i < 6; i++) { const a = (i + p) * Math.PI / 3, x1 = cx + Math.cos(a) * 13, y1 = CY + Math.sin(a) * 45; P.tube(q, [[cx, CY], [x1, y1]], () => 1.9, (t, u, v, x, y, l) => wood(x, y, t * 0.7 + 0.2 - Math.sin(a) * 0.1, N(v * 2, l * 0.1, i))); }
      for (let i = 0; i < 18; i++) { const a = (i / 3 + p) * Math.PI / 3; rr(q, cx + Math.cos(a) * 14, CY + Math.sin(a) * 47, 1, 1, i % 3 ? '#5a4a40' : '#e4dccc'); }
    }
    const SET = [['#77665c', '#a59280', '#d2c0a2', '#f0e5c8', '#fffbf0'], ['#64201e', '#96332c', '#c24e3e', '#e07a62', '#f8b8a0'], ['#2c3c66', '#425c92', '#6684ba', '#94aed6', '#c8d8ec'], ['#7c5a24', '#ab8034', '#d8a84c', '#f2cc78', '#fdeab4']];
    const at = (x, y) => { const w0 = Math.sqrt(Math.max(0, 1 - ((y + 0.5 - CY) / 31) ** 2)), xc = (x + 66 / 34 * 9.6 * w0) / (1 + 9.6 / 34 * w0), u = (xc - 66) / 34, R1 = 27 + 4.4 * (1 - u * u) + (N(xc * 0.5, 1, 2) - 0.5) * 1.6; return [xc, u, (y + 0.5 - CY) / R1, R1]; };
    paint(q, 20, 20, 112, 94, (x, y) => { const [xc, u, v] = at(x, y); if (Math.abs(u) > 1 || Math.abs(v) > 1) return null; const b = Math.floor((xc + N(xc * 0.2, 3, 1) * 3) / 5), h = H(b, 1, 9), k = h < 0.2 ? 1 : h < 0.32 ? 2 : h < 0.42 ? 3 : 0;
      return pick(SET[k], 0.86 - Math.abs(v + 0.36) * 0.66 + ((R0(xc) & 1) ? 0.1 : -0.14) + (N(xc * 0.5, y * 0.07, 4) - 0.5) * 0.2 - (Math.abs(u) > 0.95 ? 0.24 : 0) - (Math.abs(v) > 0.93 ? 0.16 : 0), x, y); });
    for (const [u, h, k] of [[-0.72, 0.1, 1], [-0.34, 0.5, 2], [0.06, 0.24, 1], [0.38, 0.8, 3], [0.74, 0.4, 2]]) for (let i = -3; i < 4; i++) { const th = (i + h + p) * Math.PI / 3; if (Math.abs(th) > 1.34) continue; const R1 = 27 + 4.4 * (1 - u * u), y = CY + Math.sin(th) * R1, w0 = Math.cos(th), x = 66 + u * 34 + u * 9.6 * w0, c1 = SET[k][3], c2 = SET[k][1]; rr(q, x - 3, y - 1, 2, 2, c1); rr(q, x + 2, y - 1, 2, 2, c1); rr(q, x - 1, y, 3, 1, c2); rr(q, x - 3, y + 1, 2, 1, c2); rr(q, x + 2, y + 1, 2, 1, c2); }   // 捲進去的尾巴，還打著結
    return c;
  };
  FLOOR_ART.hb3 = (g, R) => {
    // 風眼：雲和風繞成一圈高高的牆，越靠中間越亮
    const S2 = ['#222c52', '#33427a', '#4c5e96', '#7183b4', '#9fafd0', '#ccd6e6', '#f4f4ee'], ring = (u, v, k, s) => N(u * k, v, s) * (1 - u) + N((u - 1) * k, v, s) * u;
    paint(g, 0, 0, 320, 142, (x, y) => { const dx = (x - 160) / 1.7, dy = y - 52, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), l = Math.log(r + 7), u = (((a / TAU + 0.5 + l * 0.62) % 1) + 1) % 1, arm = Math.sin(a * 3 + l * 7.2) * 0.5 + 0.5, big = ring(u, l * 2.6, 9, 5), st = ring(u, r * 0.3, 13, 6);
      return pick(S2, 0.93 - Math.min(0.62, r / 128) - arm * 0.2 + (big - 0.5) * 0.62 + (st - 0.5) * 0.3 + Math.max(0, 1 - r / 30) * 0.24 - cl((y - 96) / 60, 0, 1) * 0.1, x, y); });
    // 捲在風牆裡的舊紙鳶：越靠中間越小
    for (let i = 0; i < 84; i++) { const r = 34 + H(i, 1, 4) * 88, a = H(i, 2, 4) * TAU, x = 160 + Math.cos(a) * r * 1.7, y = 52 + Math.sin(a) * r; if (x < 4 || x > 314 || y < 5 || y > 122 || (Math.abs(x - 160) < 54 && y > 22)) continue; const s = r > 84 ? 3 : r > 54 ? 2 : 1, c = mix(['#fffaf0', '#f0dca8', '#e27a62', '#8ba6dc', '#f0dca8'][i % 5], '#8c9cc4', s === 3 ? 0.14 : s === 2 ? 0.3 : 0.5); if (i % 7 === 0 && s === 3) { const q = a_kite([4, 0, 4, 4][(i / 7 | 0) % 4], 6, { c: ['#c8322a', '#3a62b8'][i & 1], a: a + 1.6, seed: i, worn: 0.2 }); alpha(g, 0.86, () => g.drawImage(q.c, R0(x) - q.r, R0(y) - q.r)); } else { rr(g, x, y, s + 1, s, c); rr(g, x + (i & 1), y + s - 1, s, 1, sh(c, -0.3)); if (s > 1) { const tx = -Math.sin(a), ty = Math.cos(a); for (let q = 1; q < 5; q++) a_dot(g, x - tx * q * 1.4, y - ty * q, sh(c, -0.14)); } } }
    const hold = a_hold(g), FL = ['#5b6994', '#8290b6', '#acb8d4', '#d4dcea', '#f6f7f6'];
    a_puffs(g, (x) => 122 - 8 * Math.exp(-(((x - 160) / 62) ** 2)) + 4 * Math.sin(x * 0.05), 150, FL, { seed: 17, r0: 9, r1: 16, flat: 0.62, gap: 1, lo: 0.3, vary: 0.3 });
    // 架子的腳：兩邊各一個人字架
    P.shadow(g, 166, 139, 72, 7, 0.5, '#5f6d98'); a_leg(g, [[102, 82], [113, 133]], 2.6, 1, -0.2); a_leg(g, [[218, 82], [207, 133]], 2.6, 2, -0.2); a_front('hb3', hold, g); a_plate('hb3', g);
    HB3.reel = [a_giant(0)]; HB3.stand = a_layer(HB3.near); HB3.draw(g, 0, 0); const top = a_hold(g);
    a_puffs(g, (x) => 138 + 3 * Math.sin(x * 0.03 + 1) - 3 * Math.exp(-(((x - 112) / 12) ** 2)) - 3 * Math.exp(-(((x - 212) / 12) ** 2)), 180, FL, { seed: 27, r0: 15, r1: 28, flat: 0.58, gap: 1.15, lo: 0.34, vary: 0.34 }); a_front('hb3t', top, g);
    for (const [x, y, s, a, w, k] of [[24, 163, 8, 0.5, 1, 4], [150, 170, 8, -0.4, 0, 4], [92, 173, 6, 0.9, 0, 4], [176, 152, 6, 0.3, 1, 4], [292, 171, 8, -0.7, 0, 4], [250, 150, 6, 1.1, 1, 4], [8, 146, 6, -0.3, 0, 0]]) a_lay(g, a_kite(k, s, { a, seed: x, white: !!w, worn: 0.16 }), x, y, 0.5, '#5b6994');   // 散在雲上的狀子
    return { L: [], fx: ['fogHeavy'] };
  };
  const a_leg = (g, pts, w, sd, k = 0) => P.tube(g, pts, () => w, (t, u, v, x, y, l) => pick(WOODB, t * 0.78 + 0.1 + k + (N(v * 1.8 + 5, l * 0.08, sd) - 0.5) * 0.46, x, y));
  HB3.near = (g) => {
    for (const s of [-1, 1]) { const X = (d) => 160 + s * d; a_leg(g, [[X(48), 80], [X(60), 80]], 2.2, 7); a_leg(g, [[X(57), 76], [X(68), 140]], 3.2, 3 + s); a_leg(g, [[X(64), 118], [X(48), 118]], 1.8, 5 + s); const x = X(57) - 4; rr(g, x, 74, 8, 11, '#3c3a42'); rr(g, x, 74, 8, 1, '#a4a2ac'); rr(g, x, 79, 8, 1, '#6c6a74'); a_dot(g, x + 1, 76, '#d4d2da'); a_dot(g, x + 6, 82, '#d4d2da'); }
    a_leg(g, [[221, 80], [227, 82], [229, 98]], 1.8, 9); a_leg(g, [[228, 97], [238, 98]], 2, 10);
  };
  // 線輪和所有往它收過來的線；f 是第幾格，t 是時間（線會被風扯得抖）
  HB3.draw = (g, f, t) => {
    g.drawImage(HB3.reel[f] || (HB3.reel[f] = a_giant(f / 6)), 94, 24); g.drawImage(HB3.stand, 0, 0);
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + 0.11, X = 160 + Math.cos(a) * 250, Y = 52 + Math.sin(a) * 150; if (Y > 146) continue; const up = Y < 78, u = H(i, 1, 1) * 1.5 - 0.75, ex = 160 + u * 34, ey = up ? 80 - 27 - 4 * (1 - u * u) : 80 + 26 + 4 * (1 - u * u), w = t ? Math.sin(t * 7 + i * 1.9) * 1.2 : 0, c = [['#fffaf0', '#dfe4ee'], ['#e07a62', '#b8503f'], ['#fffaf0', '#dfe4ee'], ['#a4bade', '#7f98c6'], ['#f4d48a', '#cda95c']][i % 5]; a_cord(g, ex, ey, X, Y, (H(i, 3, 1) - 0.3) * 14 + w, (k) => c[k > 0.6 ? 1 : 0]); }
  };
  live('hb3', (g, t) => {
    if (!HB3.reel) return; t = t || 0.01; a_wipe(g, 'hb3', 0, 0, 320, 142);
    for (let i = 0; i < 34; i++) { const r = 26 + H(i, 1, 3) * 92, a = H(i, 2, 3) * TAU + t * (26 / r), n = 3 + R0(r / 16), far = r < 50; for (const [k0, k1, A] of [[0, n >> 1, far ? 0.5 : 0.8], [n >> 1, n, far ? 0.25 : 0.4]]) alpha(g, A, () => { for (let k = k0; k < k1; k++) { const b = a - k * 1.5 / r, x = 160 + Math.cos(b) * r * 1.7, y = 52 + Math.sin(b) * r; if (y < 136 && y > 0) rr(g, x, y, 2, 1, '#ffffff'); } }); if (i % 3 === 0) { const x = 160 + Math.cos(a) * r * 1.7, y = 52 + Math.sin(a) * r, c = ['#fffaf0', '#f0dca8', '#e27a62', '#8ba6dc'][(i / 3 | 0) % 4], s = far ? 2 : 3; if (y < 134) { rr(g, x, y, s, s, c); rr(g, x + 1, y + s - 1, s - 1, 1, sh(c, -0.3)); } } }
    a_cover(g, 'hb3'); HB3.draw(g, Math.floor(t * 4) % 6, t); a_cover(g, 'hb3t', 0, 110, 320, 70, 'hb3');
  });
  // ====================== 夏：水榭戲園（桃溪河畔） ======================
  const LEAF = ['#10343a', '#1a5048', '#2a7054', '#4f9a62', '#8cc67e', '#d8dc9c'];
  // 荷葉：up 是梗多長（0 是浮在水面的），邊邊捲起來一點、從中間散出去的葉脈；t 是往前傾多少
  const a_leaf = (g, x, y, r, o = {}) => {
    const { up = 0, seed = 1, flat = up ? 0.46 : 0.34, cut = H(seed, 9, 3) * TAU } = o, ry = r * flat;
    if (up) for (let i = 0; i < up; i++) { const X = R0(x + Math.sin(i * 0.09 + seed) * 1.6); a_dot(g, X, y + i, '#3a7a58'); a_dot(g, X + 1, y + i, '#1a4c44'); }
    paint(g, x - r - 1, y - ry - 1, x + r + 2, y + ry + 3, (X, Y) => { const u = (X + 0.5 - x) / r, v = (Y + 0.5 - y) / ry, a = Math.atan2(v, u), w = 1 + Math.sin(a * 5 + seed) * 0.05 + (N(a * 2 + 9, 1, seed) - 0.5) * 0.14, d = Math.hypot(u, v) / w; if (d > 1) return up && v > 0 && Math.hypot(u, (Y - 1 - y) / ry) / w < 1 ? LEAF[0] : null;
      const q = Math.abs(((a - cut + Math.PI * 3) % TAU) - Math.PI); if (!up && q < 0.16 && d > 0.16) return null; const k = a * 11 / TAU, vein = Math.abs(k - Math.round(k)) * d * r < 0.5 && d > 0.18;
      return pick(LEAF, 0.52 - v * 0.2 - u * 0.08 + (d < 0.2 ? -0.16 : 0) + (vein ? 0.2 : 0) + (d > 0.86 ? (v < 0 ? 0.28 : 0.1) : d > 0.74 ? -0.1 : 0) + (N(X * 0.3, Y * 0.5, seed) - 0.5) * 0.22, X, Y); });
  };
  // 荷花：open 0 是花苞、1 全開；花瓣一片一片，尖端深、根部淡
  const a_lotus = (g, x, y, s, o = {}) => {
    const { open = 1, stem = 10, c = ['#8c2c62', '#c84c84', '#ec86a8', '#fcc0cc', '#fff0ec'], seed = 1 } = o; for (let i = 0; i < stem; i++) a_dot(g, x + Math.sin(i * 0.16 + seed), y + i, i & 1 ? '#3a7a58' : '#2a6450');
    const petal = (a, l, w, k) => { const X1 = x + Math.sin(a) * l, Y1 = y - Math.cos(a) * l; for (let i = 0; i <= l * 1.4; i++) { const u = i / (l * 1.4), W = Math.sin(Math.pow(u, 0.8) * Math.PI) * w, cx = x + (X1 - x) * u, cy = y + (Y1 - y) * u - Math.sin(u * Math.PI) * Math.abs(Math.sin(a)) * l * 0.16; for (let q = -W; q <= W; q += 0.7) a_dot(g, cx + q * Math.cos(a), cy + q * Math.sin(a), c[cl(R0(k + (u < 0.3 ? 1 : u > 0.82 ? -1.4 : 0) + (q < 0 ? 0.4 : -0.5)), 0, 4)]); } };
    if (open < 0.5) { petal(0.1, s * 1.5, s * 0.36, 2); petal(-0.24, s * 1.2, s * 0.26, 3); petal(0.34, s * 1.1, s * 0.24, 1); return; }
    for (const [a, l, w, k] of [[-0.5, 1.25, 0.36, 1], [0.5, 1.25, 0.36, 1], [0, 1.4, 0.4, 2], [-1.35, 1.25, 0.3, 2], [1.35, 1.25, 0.3, 2], [-0.96, 1.25, 0.36, 3], [0.96, 1.25, 0.36, 2]]) petal(a, s * l, s * w, k); rr(g, x - 1, y - s * 0.5, 3, 2, '#f8d860'); a_dot(g, x, y - s * 0.5 - 1, '#fff0a0'); petal(-0.42, s * 0.8, s * 0.3, 4); petal(0.42, s * 0.8, s * 0.3, 3);
  };
  // 有字的長燈籠：上下有木蓋，竹圈一節一節，字直直地寫；(x, y) 是燈籠頂
  const a_paperLamp = (g, x, y, w, str, o = {}) => {
    const { k = 1, ink = '#7a1c18' } = o, n = str.length, h = n * 11 + 9, cx = x; rr(g, cx - 1, y - 5, 1, 4, '#3a2024'); rr(g, cx - 4, y - 1, 9, 3, '#5a2c20'); rr(g, cx - 4, y - 1, 9, 1, '#c8884c');
    paint(g, cx - w / 2 - 1, y + 2, cx + w / 2 + 2, y + 2 + h, (X, Y) => { const u = (X - cx) / (w / 2), v = (Y - y - 2 + 0.5) / h, e = 1 - Math.pow(Math.abs(v * 2 - 1), 5) * 0.42; if (Math.abs(u) > e) return null; const q = Math.abs(u) / e; return pick(['#a83820', '#dc6c30', '#f6a848', '#fcd078', '#fff0b4'], 0.96 * k - q * q * 0.5 - Math.abs(v - 0.5) * 0.34 - ((Y - y) % 4 === 0 ? 0.1 : 0), X, Y); });
    Glyph201.text(g, str, cx - 5, y + 6, ink, { v: true, gap: 0 }); rr(g, cx - 4, y + 2 + h, 9, 2, '#5a2c20'); rr(g, cx - 4, y + 2 + h, 9, 1, '#c8884c'); for (const d of [-2, 0, 2]) for (let i = 0; i < 6 - Math.abs(d); i++) a_dot(g, cx + d, y + 4 + h + i, i < 1 ? '#f0c060' : i & 1 ? '#b8322c' : '#e0583c');
  };
  // 同一盞燈籠畫成小圖，左右各歪兩格，才能晃；折線剛好落在字跟字的中間，字不會斷開。傳回 [最左, 左, 正, 右, 最右]，(14, 5) 是燈籠頂
  const a_lampSet = (w, str) => { const m = PX.canvas(28, 48); a_paperLamp(m.getContext('2d'), 14, 5, w, str); return [-2, -1, 0, 1, 2].map((f) => { const c = PX.canvas(28, 48), q = c.getContext('2d'); for (let j = 0; j < 48; j++) q.drawImage(m, 0, j, 28, 1, Math.sign(f) * R0(Math.abs(f) * j / 44), j, 28, 1); return c; }); };
  const RED = ['#4a1a20', '#7c2a28', '#a83e34', '#cc5a44', '#ec8a64', '#fcc090'];
  // 水上的戲台：(cx, y) 台面中間
  const a_stage = (g, cx, y) => {
    const L = cx - 30, W = 60, T = y - 37; for (let i = 0; i < 6; i++) { rr(g, L + i * 11.6, y + 4, 3, 7, '#3a2030'); rr(g, L + i * 11.6, y + 4, 1, 7, '#7a4438'); }
    paint(g, L + 3, T, L + W - 3, y, (x, Y) => { const u = Math.abs(x - cx) / 27, v = (Y - T) / 37, f = Math.sin(x * 1.1) * 0.12; if (u > 0.58 - v * 0.1 + (v < 0.2 ? -0.3 : 0)) return pick(['#4c1018', '#84202a', '#b83438', '#e06048'], 0.66 - (u - 0.5) * 0.5 + f - v * 0.14 + (v < 0.2 && Y % 3 === 0 ? 0.2 : 0), x, Y); return pick(['#7a3420', '#b85c28', '#e8963c', '#fcc868', '#fff0b0'], 0.9 - u * 0.5 - Math.abs(v - 0.6) * 0.7, x, Y); });   // 半開的布幔，裡面亮著燈
    for (const [x, c, d] of [[cx - 5, '#6a4aa0', 1], [cx + 3, '#c84858', -1]]) { const C = [sh(c, -0.34), c, sh(c, 0.3)], HR = '#241820'; for (let i = 0; i < 7; i++) rr(g, x - 1 - (i >> 1) * 0.5, y - 7 + i, 3 + (i >> 1), 1, C[i < 2 ? 2 : i > 5 ? 0 : 1]); rr(g, x - 1, y - 13, 3, 1, HR); rr(g, x - 2, y - 12, 5, 2, HR); rr(g, x - 1, y - 10, 3, 3, '#f6d0b0'); rr(g, x - d * 2, y - 11, 1, 4, HR); a_dot(g, x + d, y - 9, '#3a2024'); a_dot(g, x, y - 8, '#e88c7c'); a_dot(g, x + d * 2, y - 12, '#f0c050'); a_dot(g, x, y - 14, '#f0c050'); a_dot(g, x - d, y - 14, d > 0 ? '#5cc8c0' : '#f08ca8'); for (let i = 0; i < 2; i++) a_dot(g, x + d * (2 + i), y - 5 + i, '#fff8f0'); rr(g, x + d * 3, y - 3, 1, 3, '#f4e4dc'); }   // 台上有兩個人在唱，水袖垂下來
    for (let i = 0; i < 4; i++) P.column(g, L + 1 + i * 18, T, y, 4, '#b83a30'); rr(g, L - 4, y, W + 8, 5, RED[1]); rr(g, L - 4, y, W + 8, 1, '#f8c080'); rr(g, L - 4, y + 1, W + 8, 1, RED[3]); for (let i = 0; i < 9; i++) rr(g, L - 1 + i * 7.4, y + 3, 4, 1, '#e0a050');
    P.roof(g, cx, T, W + 24, 17, { c: '#2c6a6a', lift: 9 }); P.roof(g, cx, T - 15, W * 0.64, 13, { c: '#2c6a6a', lift: 7, pearl: true }); Glyph201.plaque(g, cx, T - 8, '戲', { gap: 1, pad: 2 });
    for (const d of [-36, -24, 24, 36]) { const X = cx + d, Y = T + 3; a_dot(g, X, Y, '#2a1418'); rr(g, X - 1, Y + 1, 3, 1, '#7a2420'); rr(g, X - 2, Y + 2, 5, 3, '#f0602c'); rr(g, X - 1, Y + 2, 2, 3, '#ffd070'); rr(g, X - 1, Y + 5, 3, 1, '#c03828'); a_dot(g, X, Y + 6, '#f0a040'); }
  };
  // 九曲橋的一節：橫著走的一段，前後兩排紅欄杆；k 是遠近
  const a_span = (g, x0, x1, y, k) => {
    const d = R0(2.6 * k), hh = R0(6 * k), gap = 9 * k, n = Math.max(2, R0((x1 - x0) / gap)), px = (i) => R0(x0 + (x1 - x0) * i / n);
    for (let i = 0; i <= n; i += 2) { rr(g, px(i) - 1, y + d + 1, 2, 4 + 4 * k, '#4a2a34'); rr(g, px(i) - 1, y + d + 1, 1, 4 + 4 * k, '#7a4a44'); }
    paint(g, x0 - 1, y, x1 + 1, y + d, (x, Y) => ((x + (Y - y)) % 5 === 0 ? '#8a5444' : pick(['#a86c50', '#cc8c64', '#ecb484'], 0.6 - (Y - y) / d * 0.3 + (H(Math.floor(x / 5), 1, 3) - 0.5) * 0.4, x, Y))); rr(g, x0 - 1, y + d, x1 - x0 + 2, 1, '#5a2c30');
    const b = y + d; for (let i = 0; i <= n; i++) { const X = px(i); rr(g, X - 1, b - hh - 1, k > 0.8 ? 2 : 1, hh + 1, RED[3]); a_dot(g, X - 1, b - hh - 2, '#f8c080'); } rr(g, x0, b - hh, x1 - x0, 1, RED[5]); rr(g, x0, b - hh + 1, x1 - x0, 1, RED[2]); rr(g, x0, b - R0(hh * 0.45), x1 - x0, 1, RED[3]);
  };
  // 往裡面走的一小段
  const a_bend = (g, x, y0, w0, y1, w1, k) => { const hh = 7 * k; paint(g, x - w0 / 2 - 1, y1, x + w0 / 2 + 1, y0, (X, Y) => { const u = (Y - y1) / (y0 - y1), w = w1 + (w0 - w1) * u; return Math.abs(X + 0.5 - x) > w / 2 ? null : Math.floor(u * (y0 - y1) * 0.5) & 1 ? pick(['#b87a58', '#d89c70'], 0.5, X, Y) : pick(['#cc8c64', '#ecb484'], 0.5, X, Y); }); for (const s of [-1, 1]) { const A = x + s * w0 / 2, B = x + s * w1 / 2; a_cord(g, A, y0 - hh, B, y1 - hh * 0.8, 0, RED[4]); a_cord(g, A, y0 - hh * 0.5, B, y1 - hh * 0.4, 0, RED[2]); rr(g, A - 1, y0 - hh - 2, 2, hh + 2, RED[3]); } };
  const a_redLamp = (g, x, y) => { rr(g, x - 1, y, 3, 1, '#6a2420'); rr(g, x - 2, y + 1, 5, 4, '#ee5a2c'); rr(g, x - 1, y + 1, 2, 4, '#ffce6c'); rr(g, x - 1, y + 5, 3, 1, '#b83428'); a_dot(g, x, y + 6, '#f0a040'); a_dot(g, x, y + 7, '#f0a040'); };
  const HC1 = { at: [[27, 94], [282, 94]] };
  FLOOR_ART.hc1 = (g, R) => {
    P.ditherGrad(g, 0, 104, ['#2a2c5c', '#54427c', '#94588a', '#d87a7c', '#f8b478', '#fddc9c']);
    P.cloud(g, 18, 44, 92, 13, '#f8b090', '#c87890', '#845488'); P.cloud(g, 128, 27, 60, 9, '#d88c98', '#9c6090', '#66487e'); P.cloud(g, 250, 58, 78, 12, '#fcc898', '#dc8c88', '#a06088');
    P.range(g, 96, 26, { seed: 31, n: 6, c: '#6a4c78', lit: '#94648a', dark: '#4a3a66', mist: '#e8a080', haze: 0.4 });
    P.leafClumps(g, Array.from({ length: 34 }, (_, i) => { const x = i * 10 - 4 + H(i, 1, 6) * 6, k = 0.3 + N(x * 0.03, 1, 8) * 1.3; return [x, 97 - k * 3.4, 6 + k * 4, 2 + k * 3]; }), ['#3a2e58', '#4c3a66', '#644a72', '#84587c', '#b47884'], 5); for (const [x, h] of [[38, 13], [47, 9], [150, 11], [159, 15], [300, 14]]) P.tierPine(g, x, 98, h, { c: '#4c3a66', trunk: '#3a2e58', seed: x }); rr(g, 0, 98, 320, 1, '#43325c'); P.haze(g, 88, 104, '#f0a880', 0.45, { seed: 4 });
    P.lake(g, R, 99, 180, '#f0a884', '#2c3c64', { mid: '#8a648c', lit: { x: 214, w: 12, c: '#ffd890' } });
    P.onWater(g, 111, (q) => a_stage(q, 214, 105), { h: 44, a: 0.55, tint: '#5a4a78' }); const hold = a_hold(g);
    // 九曲橋：從腳下的平台往左、折回來往右、再折上去，彎彎繞繞地走到戲台
    P.onWater(g, 115, (q) => { a_span(q, 126, 190, 110, 0.62); a_redLamp(q, 128, 98); }, { h: 9, a: 0.55, tint: '#6a4a70' }); a_bend(g, 129, 121, 9, 112, 7, 0.66);
    P.onWater(g, 124, (q) => { a_span(q, 58, 134, 118, 0.8); a_redLamp(q, 133, 104); a_redLamp(q, 60, 104); }, { h: 10, a: 0.55, tint: '#54446c' }); a_bend(g, 64, 132, 13, 121, 10, 0.92);
    P.onWater(g, 136, (q) => { a_span(q, 58, 182, 130, 1); a_redLamp(q, 59, 114); a_redLamp(q, 181, 114); }, { h: 8, a: 0.5, tint: '#4a4068' }); a_bend(g, 165, 143, 28, 133, 19, 1.24);
    // 荷塘：遠的小、近的大，中間留著水
    const PADS = []; for (let i = 0; i < 74; i++) { const y = 104 + Math.pow(H(i, 2, 4), 0.8) * 36, k = (y - 100) / 40, side = H(i, 3, 4) < 0.42, x = side ? H(i, 1, 4) * 56 - 4 : 240 + H(i, 1, 4) * 88; PADS.push([x, y, 4 + k * 9, 0, i]); } for (const [x, y, r] of [[76, 109, 5], [92, 112, 5], [108, 108, 4], [90, 139, 10], [122, 140, 9], [196, 140, 10], [214, 137, 9], [150, 120, 6], [168, 123, 6], [200, 124, 7]]) PADS.push([x, y, r, 0, x]); for (const [x, y, r, u, s] of [[40, 120, 11, 18, 3], [48, 130, 11, 12, 5], [12, 130, 14, 16, 8], [286, 120, 13, 18, 11], [254, 128, 11, 14, 14], [308, 130, 14, 14, 17], [24, 113, 8, 12, 21], [300, 110, 8, 12, 24], [262, 112, 7, 10, 27]]) PADS.push([x, y, r, u, s]);
    PADS.sort((a, b) => a[1] + a[3] - b[1] - b[3]); for (const [x, y, r, u, s] of PADS) a_leaf(g, x, y, r, { up: u, seed: s });
    for (const [x, y, s, o] of [[34, 106, 6, 1], [50, 119, 7, 1], [92, 134, 5, 1], [6, 115, 6, 0], [272, 112, 7, 1], [298, 105, 5, 1], [244, 121, 6, 1], [316, 118, 6, 0], [48, 103, 4, 0], [282, 102, 3.6, 0], [124, 135, 5, 0], [216, 131, 5, 1], [202, 120, 4, 0]]) a_lotus(g, x, y, s, { open: o, stem: 14, seed: x });
    // 腳下的平台和欄杆，正中間開了一個口接到橋上
    P.deck(g, 142, '#9a6c48', { seed: 4, bw: 15 }); P.balus(g, 0, 143, 150, 143, '#b8503c', { gap: 30, h: 15, w: 4, seed: 2 }); P.balus(g, 180, 143, 320, 143, '#b8503c', { gap: 30, h: 15, w: 4, seed: 2 });
    for (const x of [16, 290]) { P.post(g, x, 84, 144, 4, '#7a3a30', { seed: x }); rr(g, x - 2, 82, 8, 2, '#c8884c'); const s = x < 99 ? 1 : -1; rr(g, x + (s > 0 ? 4 : -9), 87, 9, 2, '#7a3a30'); rr(g, x + (s > 0 ? 4 : -9), 87, 9, 1, '#c8884c'); }
    for (const x of [26, 282]) P.lampLight(g, x, 142, 34, { c: '#ffb060', k: 0.5 }); a_front('hc1', hold, g); a_plate('hc1', g);
    HC1.lamp = a_lampSet(17, '客滿'); for (const [x, y] of HC1.at) g.drawImage(HC1.lamp[2], x - 14, y - 5);   // 兩盞「客滿」，風來會晃
    return { L: [{ x: 214, y: 92, c: '#d88838', r: 44 }, { x: 27, y: 124, c: '#d86428', r: 30 }, { x: 282, y: 124, c: '#d86428', r: 30 }], fx: ['fireflies', 'petals'] };
  };
  live('hc1', (g, t) => {
    if (HC1.lamp) for (const [x, y] of HC1.at) a_wipe(g, 'hc1', x - 14, y - 5, 28, 48);
    for (let i = 0; i < 34; i++) { const y = 101 + H(i, 2, 2) * 40, near = Math.abs(214 - H(i, 1, 2) * 320) < 40, x = H(i, 1, 2) * 320, k = Math.sin(t * 1.5 + i * 1.9); if (k > 0.15) rr(g, x - k * (y - 92) * 0.06, y, 2 + k * (y - 92) * 0.14, 1, near ? '#ffdc98' : k > 0.7 ? '#f8c0a0' : '#c890a0'); }   // 水面的光，只在看得到水的地方
    for (let i = 0; i < 5; i++) { const p = (t * 0.022 + i / 5) % 1, x = -10 + p * 340, y = [139, 129, 139, 120, 130][i] + Math.sin(t * 1.3 + i) * 0.5, s = y > 135 ? 1 : 0; alpha(g, 0.34, () => { rr(g, x - 1, y + 3, 7 + s, 1, '#ffc070'); rr(g, x, y + 5, 5 + s, 1, '#ffc070'); }); rr(g, x - 1, y + 1, 7 + s, 2, '#d8607c'); rr(g, x - 1, y + 1, 7 + s, 1, '#f8a8b8'); rr(g, x + 1, y - 2 - s, 3 + s, 3 + s, '#ffb848'); rr(g, x + 2, y - 2 - s, 1 + s, 2 + s, '#fff4c0'); }   // 漂著的水燈
    a_cover(g, 'hc1', 0, 84, 320, 62);
    if (HC1.lamp) HC1.at.forEach(([x, y], i) => g.drawImage(HC1.lamp[2 + R0(cl(Math.sin(t * 1.15 + i * 1.9) * 1.5 + Math.sin(t * 0.47 + i) * 0.9, -2, 2))], x - 14, y - 5));
  });
  // 臉譜：只畫左半邊（最右邊那一欄是鼻樑），右半邊照著翻過去。b 臉的底色、c 第二個顏色、k 黑、w 白、r 紅、g 金、p 胭脂、h 頭髮、e 眼洞、o 邊
  const FACE = {
    red: ['......oooo', '....oobbbb', '...obbbbbk', '..obbbbbkk', '..obkbbbbk', '.obkkkbbbb', '.obbkkkkbb', '.obbbbkkkb', '.obbbbbbkb', '.obwwwkbbb', '.okeewwkbb', '.obkkkkbbb', '.obbbbbbbb', '.obbbbbkbb', '.obbbbbkbb', '.obbbbbbkk', '..obbbbbbb', '..obkkbrrr', '..obbkkkkk', '...obbbkbk', '....obkbkb', '.....ooooo'],
    tile: ['......oooo', '....oobbbb', '...obbbbbc', '..obbbbbcc', '..obbbbbcc', '.owwbbbbbc', '.owwwwbbbb', '.okkkwwbbw', '.okkkkkwbw', '.owkkkkkww', '.owkeewkkw', '.owwkkkkww', '.obwwkkkww', '.obbbwwkww', '.obbbbbwww', '.obbbbbwkk', '..obbbbbww', '..obbbwwww', '..obbwkrrr', '...obbwkkk', '....obbwww', '.....ooooo'],
    swirl: ['......oooo', '....ookbbc', '...okkbbcc', '..okbbkbcr', '..okbkkbcr', '.okbbkbbbc', '.obwwwbkbb', '.owkkwwbkw', '.owkkkkwkw', '.obwkkkkww', '.okwkeewkw', '.okbwkkkkw', '.obkbwwwww', '.obkkbbbkw', '.obbkkbkkw', '.okbbkbbkk', '..okbbkbww', '..obkkbkww', '..obbkkrrr', '...obbbkkk', '....oobbcc', '.....ooooo'],
    sly: ['......oooo', '....oobbbb', '...obbbbbb', '..obbbbbkb', '..obbbbkbb', '.obkkkbbbk', '.obbkkkkbb', '.obbbbbkkb', '.obbbbbbbb', '.obkkkkbbb', '.obbkeekbb', '.obkbkkbbb', '.obbkbbbbb', '.obbbbbkbb', '.obbbbkbbb', '.obbbbkbkk', '..obbbbbbb', '..obbbbbbb', '..obbbkrrr', '...obbbbbb', '....oobbbk', '.....ooooo'],
    lady: ['...ghhhhgg', '..hhhghhhg', '.hhhhhhhrr', '.hhhhhhhhr', '.hhhbhhhbb', 'hhhbbbbhhb', 'hhbpppbbbb', 'hhbppkkpbb', 'hhpkkkppbb', 'hhppwwkpbb', 'hhpkeekppb', 'hhppkkppbb', 'hhpppppbbb', 'hhbpppbbbb', 'hhbbpbbbbp', 'hhbbbbbbpp', '.hhbbbbbbb', '.hhobbbbrr', '..hobbbbrr', '..hhobbbbb', '...h.oobbb', '...g....oo'],
    clown: ['......kkkk', '....kkkkkk', '...kkbbbbk', '..okbbbbbb', '..obbbbbbb', '.obbbkkbbb', '.obbkbbkbb', '.obbbbbwww', '.obbbwwwww', '.obbbwkkww', '.obbwwekww', '.obbbwwwww', '.oprbbwwww', '.orrrbbwwr', '.oprbbbwrr', '.obbbbbbrr', '..obbbkbbb', '..obbkkkbk', '..obbbbrrr', '...obbbbbb', '....oobbkk', '.....ooo.k'],
    ape: ['......gggg', '....gggrgg', '...gggrrrg', '..gggrrrrg', '.ggwrrrrrr', '.gwrrrrrrr', '.gwrrwwwrr', '.gwrwkkkwr', '.gwrwkeekw', '.gwrrwkkwr', '.ggwrrwwrr', '.ggwrrrrrw', '.gggwrrrww', '.gggwrrrkk', '..gggwrrrw', '..gggwwrww', '..ggggwwww', '..gggwkkkk', '...ggwwrrr', '...gggwwww', '....gggggg', '.....ggggg'],
  };
  const a_face = (g, x, y, kind, b, c) => {
    const M = FACE[kind], K = { b, c, k: '#241820', w: '#f4ece0', r: '#c83038', g: '#e0a43c', p: '#ec8a8e', h: '#2a2030', e: '#0c0810', o: sh(b, -0.5) };
    for (let v = 0; v < 22; v++) for (let u = 0; u < 19; u++) { const q = M[v][u < 10 ? u : 18 - u]; if (q === '.') continue; a_dot(g, x - 7 + u, y - 8 + v, 'rgba(18,8,12,.42)'); }   // 牆上的影子
    a_dot(g, x, y - 13, '#e8d8a8'); a_dot(g, x - 1, y - 12, '#8a6a4a'); a_dot(g, x + 1, y - 12, '#8a6a4a');
    for (let v = 0; v < 22; v++) for (let u = 0; u < 19; u++) { const q = M[v][u < 10 ? u : 18 - u]; if (q === '.') continue; const du = (u - 9) / 9, dv = (v - 11) / 11, t = 0.1 - du * 0.16 - dv * 0.1 - Math.max(0, du * du + dv * dv - 0.5) * 0.36 + (a_bay(u, v) - 0.5) * 0.1, k = q === 'e' || q === 'k' ? 0 : R0(t * 8) / 8; a_dot(g, x - 9 + u, y - 11 + v, k ? sh(K[q], k) : K[q]); }
  };
  // 戲服：掛在竿子上，袖子垂下來接著白水袖；kind 0 帔（直領對開）、1 蟒（圓領、團花、海水紋）、2 褶子（斜領）
  const a_robe = (g, x, y, h, o = {}) => {
    const { c = '#b02c3c', c2 = '#f0c050', kind = 1, seed = 1, lin = '#f4ecdc' } = o, C = [-0.56, -0.34, -0.14, 0.04, 0.22, 0.42].map((k) => sh(c, k)), G = [-0.4, -0.16, 0.06, 0.3].map((k) => sh(c2, k)), L = [-0.34, -0.16, -0.02, 0.14].map((k) => sh(lin, k));
    a_dot(g, x, y - 4, '#8a8894'); a_dot(g, x + 1, y - 3, '#8a8894'); rr(g, x - 7, y - 1, 15, 1, '#a87848');
    paint(g, x - 24, y, x + 25, y + h + 2, (X, Y) => {
      const v = (Y - y) / h, dx = X + 0.5 - x, q = Math.abs(dx), s = dx < 0 ? -1 : 1, hem = 1 + Math.sin(dx * 0.8 + seed) * 0.012;
      // 袖子在前面
      const sx = 9.5 + Math.sin(Math.min(1, v * 2.2) * 1.57) * 4.6 + v * 1.4, sw = 3.4 + v * 3.2, top = (q - 3) * 0.022, sl = v > top && q > sx - sw && q < sx + sw && v < 0.84;
      if (sl) { const u = (dx * s - sx) / sw, f = Math.sin(u * 4.4 + v * 7 + seed + s) * 0.2; if (v > 0.6) return pick(L, 0.62 - u * s * 0.16 + f - (v > 0.8 ? 0.14 : 0) - (v < 0.62 ? 0.3 : 0), X, Y); if (v > 0.53) { const k = Math.floor((X + Y) / 2) & 1; return pick(G, 0.56 + f + (k ? 0.16 : -0.14), X, Y); } if (Math.abs(u) > 0.9) return C[u * s > 0 ? 0 : 1]; { const e = Math.hypot(u * 1.1, (v - 0.37) * 9); if (e < 0.62) return e < 0.2 ? '#d8404c' : e < 0.36 ? pick(C, 0.4, X, Y) : pick(G, 0.72 - u * s * 0.2, X, Y); } return pick(C, 0.56 - u * s * 0.2 + f - v * 0.16 + (s < 0 ? 0.06 : -0.06), X, Y); }
      const bw = 8.6 + v * 7.2; if (q > bw || v > hem || v < top) return null; if (v < 0.05 && q < 3.4) return kind === 1 ? G[q < 2.4 ? 0 : 2] : lin;
      const f = Math.sin(dx * (0.84 - v * 0.2) + seed * 2 + Math.sin(v * 5 + seed) * 0.7) * (0.08 + v * 0.2), sdw = q > sx - sw - 2 ? -0.24 : 0, lt = 0.54 + f + sdw - dx * 0.008 - v * 0.06 + (N(X * 0.5, Y * 0.14, seed) - 0.5) * 0.12;
      if (v > 0.955) return pick(G, 0.6 + f, X, Y);
      if (kind === 1) {   // 下襬的海水紋：斜斜的彩條，上面一排浪頭
        if (v > 0.8) { const e = (v - 0.8) / 0.155, wv = Math.abs(((dx + 60) % 8) - 4) / 4; if (e < 0.3) return wv * 0.5 + e * 2 > 0.72 ? pick(L, 0.6 + f, X, Y) : pick(C, lt, X, Y); return pick([['#2c5a8c', '#4a86b4', '#88b8d4'], ['#8c2c38', '#c04c50', '#e88a80'], ['#a87828', '#e0b048', '#f8dc90'], ['#2c6a58', '#4c9a7c', '#90cca8']][((Math.floor((dx + v * 24 + 80) / 2.4)) % 4 + 4) % 4], 0.5 + f * 1.4, X, Y); }
        const r = Math.hypot(dx, (v - 0.4) * h), a = Math.atan2((v - 0.4) * h, dx); if (r < 7.4) { if (r > 6.3) return pick(G, 0.7 + f, X, Y); const sp = Math.sin(a * 2 - r * 1.1 + seed); return r < 1.6 ? '#d8404c' : sp > 0.1 ? pick(G, 0.56 + f + (r < 4 ? 0.2 : 0), X, Y) : pick(C, lt - 0.2, X, Y); }
        if (Math.abs(dx) < 0.6 && v < 0.3) return C[0]; if (q < 2 && v > 0.07 && v < 0.26 && R0(v * h) % 5 < 2) return G[3];
      } else if (kind === 0) {   // 對開的領子一直到底，繡著花；身上散著小花
        if (q < 0.6) return C[0]; if (q < 3.8 && v < 0.94) { const k = R0(v * h) % 7; return k === 3 && q > 1.4 && q < 2.8 ? '#d8404c' : Math.abs(k - 3) + Math.abs(q - 2.1) < 1.9 ? G[3] : pick([sh(lin, -0.3), sh(lin, -0.1), lin], 0.6 + f, X, Y); } const gx = Math.floor((dx + 48) / 8), gy = Math.floor((v * h + (gx & 1) * 5) / 10), fx = (dx + 48) - gx * 8 - 4, fy = v * h + (gx & 1) * 5 - gy * 10 - 5, r = Math.hypot(fx, fy); if (r < 0.8) return '#fff4d0'; if (r < 2.3) return pick(G, 0.66 + f, X, Y);
        if (q > 3.8 && q < 6 && Math.abs(v - 0.3) < 0.012 * 1.4) return G[3];
      } else {   // 斜領：一道寬邊從脖子斜到腋下，繡一枝花
        const d1 = dx - (3.4 - v * 34); if (v < 0.34 && Math.abs(d1) < 2.2) return Math.abs(d1) < 1.2 ? pick([sh(lin, -0.24), lin], 0.6 + f, X, Y) : G[1]; if (v < 0.16 && Math.abs(dx - (-3.4 + v * 22)) < 1.6) return sh(lin, -0.16); if (Math.abs(dx - bw * 0.56) < 0.6 && v > 0.34) return C[0];
        const bx = dx + 3 - Math.sin(v * 7) * 3; if (v > 0.44 && v < 0.9 && Math.abs(bx) < 0.7) return G[0]; const k = (v - 0.44) * h / 7, fy = (k - Math.floor(k) - 0.5) * 7, fx = bx - (Math.floor(k) & 1 ? 2.6 : -2.6), r = Math.hypot(fx, fy); if (v > 0.44 && v < 0.9 && r < 2.5) return r < 0.9 ? '#fff4d0' : pick(G, 0.6 + f - fy * 0.06, X, Y);
      }
      if (q > bw - 1.1) return dx < 0 ? C[1] : C[0]; return pick(C, lt, X, Y); });
  };
  // 掛好的一件戲服（畫成小圖，才能晃）：f 是往左、不動、往右三格，sh 是落在後面的影子
  const a_hung = (h, o) => { const m = PX.canvas(60, h + 12); a_robe(m.getContext('2d'), 30, 7, h, o); const mk = (w) => { const c = PX.canvas(60, h + 12), q = c.getContext('2d'); for (let y = 0; y < h + 12; y++) { const v = Math.max(0, y - 7) / h; q.drawImage(m, 0, y, 60, 1, R0(w * v * v * 4), y, 60, 1); } return c; }, f = [mk(-1), m, mk(1)], s = PX.canvas(60, h + 12), q = s.getContext('2d'); q.drawImage(f[1], 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#1a0a12'; q.fillRect(0, 0, 60, h + 12); return { f, s, h }; };
  const a_hang = (g, k, x, y, i = 1) => { alpha(g, 0.42, () => g.drawImage(k.s, x - 27, y - 5)); g.drawImage(k.f[i], x - 30, y - 7); };
  // 衣箱：漆面、銅包角、皮帶、鎖頭，左邊角上畫著一朵雲；(x, y) 左下角
  const a_trunk = (g, x, y, w, h, c, o = {}) => {
    const { d = 5, seed = 1, dust } = o, C = [-0.6, -0.4, -0.2, 0, 0.18, 0.36].map((k) => sh(c, k)), B = ['#5c3a18', '#94662a', '#cf9a40', '#f4d07c'], sk = R0(d * 0.8);
    for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { const X = x + i + R0((j + 1) * 0.8), Y = y - h - 1 - j; a_dot(g, X, Y, dust && N(X * 0.16, Y * 0.5, seed) > 0.42 ? pick(['#a08c80', '#c4b4a4'], 0.5, X, Y) : pick(C, 0.84 - j * 0.05 + (N(X * 0.2, j, seed) - 0.5) * 0.3, X, Y)); }
    for (let i = 0; i < sk; i++) for (let k = 0; k < h; k++) a_dot(g, x + w + i, y - h + k - R0((i + 1) * d / sk), pick(C, 0.18 + (N(i, k * 0.3, seed) - 0.5) * 0.2, x + w + i, k));
    paint(g, x, y - h, x + w, y, (X, Y) => { const i = X - x, k = Y - y + h, lid = R0(h * 0.3); if (k === lid) return C[0]; if (k === lid + 1) return C[4]; const e = Math.min(i, w - 1 - i, k, h - 1 - k); if (e === 0) return C[k === 0 || i === 0 ? 4 : 0]; const cr = Math.min(i, w - 1 - i) + Math.min(k, h - 1 - k); if (cr < 5) return pick(B, 0.7 - k / h * 0.3 - (cr === 4 ? 0.3 : 0), X, Y); for (const b of [0.27, 0.73]) { const q = Math.abs(i - w * b); if (q < 1.6) return q < 0.7 && k % 4 === 1 ? B[3] : pick(['#3a2018', '#6a3c26', '#94603c'], 0.5 - (q - 0.8) * 0.2, X, Y); } return pick(C, 0.54 - k / h * 0.16 - i / w * 0.14 + (N(X * 0.5, Y * 0.16, seed) - 0.5) * 0.4 - (N(X * 0.2, Y * 0.3, seed + 4) > 0.74 ? 0.2 : 0), X, Y); });
    const m = x + (w >> 1), ly = y - h + R0(h * 0.3); rr(g, m - 3, ly - 2, 6, 6, B[1]); rr(g, m - 3, ly - 2, 6, 1, B[3]); rr(g, m - 3, ly - 2, 1, 6, B[2]); rr(g, m - 1, ly + 1, 2, 2, B[0]);
    const cx = x + 5, cy = y - R0(h * 0.3); for (const [a, b, n] of [[1, -3, 3], [0, -2, 5], [-1, -1, 8]]) rr(g, cx + a, cy + b, n, 1, '#f2ece0'); rr(g, cx, cy, 6, 1, '#b8b4c4'); rr(g, x + 1, y, w + sk, 1, 'rgba(8,4,10,.4)');
  };
  const HC2 = {};
  FLOOR_ART.hc2 = (g, R) => {
    P.planks(g, 0, 0, 320, 141, '#6e453a', { bw: 15, seed: 8, eave: 0, tone: (x, y) => -Math.max(0, 1 - y / 46) * 0.22 - cl((y - 104) / 60, 0, 1) * 0.12 + Math.max(0, 1 - Math.hypot(x - 75, (y - 30) * 1.1) / 56) * 0.26 + Math.max(0, 1 - Math.hypot(x - 245, (y - 30) * 1.1) / 56) * 0.26 + Math.max(0, 1 - Math.hypot(x - 161, (y - 100) * 1.1) / 58) * 0.2 });
    // 樑：捲起來的舊佈景、繩子和滑輪
    P.planks(g, 0, 7, 320, 17, '#4e2c28', { bw: 5, horiz: 1, seed: 5, eave: 0 }); rr(g, 0, 7, 320, 1, '#9a6450'); rr(g, 0, 17, 320, 1, '#1c0e12'); for (const x of [40, 126, 196, 282]) { rr(g, x, 17, 6, 4, '#3a2020'); rr(g, x, 17, 6, 1, '#7c4c40'); }
    for (const [x0, x1, c, e] of [[0, 62, '#c8b48c', '#4a7c98'], [214, 318, '#bca888', '#a84a3c']]) { paint(g, x0, 0, x1, 7, (x, y) => pick([sh(c, -0.5), sh(c, -0.26), c, sh(c, 0.2)], 0.8 - y / 8 + (N(x * 0.3, y, 3) - 0.5) * 0.3, x, y)); for (let x = x0 + 9; x < x1; x += 21) { rr(g, x, 0, 2, 7, '#5c3c2a'); a_dot(g, x + 1, 1, '#b08c60'); } rr(g, x1 - 4, 1, 4, 5, e); rr(g, x1 - 3, 2, 2, 3, sh(e, 0.4)); }
    [['red', '#c8323a', 0], ['sly', '#efe8dc', 0], ['red', '#3a3440', 0], ['tile', '#3c64b4', '#f0d070'], ['ape', '#e0a43c', 0], ['swirl', '#3c8a5a', '#f0d070'], ['tile', '#c83a34', '#2a2030'], ['lady', '#f8dccc', 0], ['clown', '#e8b48c', 0]].forEach(([k, b, c], i) => a_face(g, 24 + i * 34, 31 + (i % 2) * 4, k, b, c || b));
    for (const x of [75, 245]) { rr(g, x, 18, 1, 5, '#2a1810'); P.lantern(g, x, 30, '#e0422e', false); }
    // 兩排衣架
    const WD = ['#2c1812', '#54301e', '#845234', '#b47c50', '#e0b078']; for (const [x0, x1] of [[16, 130], [190, 302]]) { for (const x of [x0, x1 - 4]) { paint(g, x, 52, x + 4, 141, (X, Y) => pick(WD, 0.72 - (X - x) * 0.18 + (N(X, Y * 0.1, x) - 0.5) * 0.3, X, Y)); rr(g, x - 1, 50, 6, 2, WD[4]); rr(g, x, 48, 4, 2, WD[3]); rr(g, x - 4, 138, 12, 3, WD[1]); rr(g, x - 4, 138, 12, 1, WD[3]); } paint(g, x0 - 4, 55, x1 + 4, 58, (X, Y) => pick(WD, 0.95 - (Y - 55) * 0.3 + (N(X * 0.12, Y, 2) - 0.5) * 0.3, X, Y)); }
    const ROBE = [[30, 62, '#b02c3c', '#f0c050', 1], [59, 69, '#2c5aa0', '#e8d8a0', 0], [87, 65, '#e0d0b8', '#c83a4c', 2], [115, 70, '#2c7a5c', '#f0c050', 1], [205, 66, '#6a3a8c', '#f0c8d8', 0], [233, 70, '#d0842c', '#8a2a34', 2], [261, 64, '#2c3858', '#e0b850', 1], [289, 68, '#c85a80', '#f4e0c0', 0]].map(([x, h, c, c2, kind], i) => ({ x, i, ...a_hung(h, { c, c2, kind, seed: i + 1 }) }));
    HC2.robe = ROBE;
    // 鏡子：雕花的框，裡面照得到你們，也照得到別人
    paint(g, 138, 46, 186, 116, (x, y) => { const dx = x + 0.5 - 161.5, dy = y + 0.5 - 82, d = Math.hypot(dx / 20, dy / 32), a = Math.atan2(dy / 32, dx / 20); if (d > 1 || d < 0.8) return null; const k = Math.abs(((a * 18 / TAU) % 1 + 1) % 1 - 0.5); return d > 0.96 || d < 0.83 ? pick(['#6a4018', '#b07a30', '#f0cc78'], 0.66 - dx / 60 - dy / 90, x, y) : k < 0.14 ? '#fbe6a4' : pick(['#3e2010', '#744420', '#a8703a', '#d8a45c'], 0.6 - dx / 50 - dy / 80 + k * 0.5, x, y); });
    for (const [a, b, w] of [[-9, 50, 19], [-6, 47, 13], [-3, 45, 7]]) { rr(g, 161 + a, b, w, 3, '#a8703a'); rr(g, 161 + a, b, w, 1, '#f0cc78'); } rr(g, 159, 47, 5, 4, '#c83a44'); rr(g, 160, 47, 2, 1, '#ffb0a0'); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) rr(g, 161 + s * (10 + i) - 1, 50 + i * i * 0.3, 2, 2, i & 1 ? '#d8a45c' : '#8a5428');
    const inGlass = (x, y) => Math.hypot((x + 0.5 - 161.5) / 16, (y + 0.5 - 82) / 25.8) < 1;
    paint(g, 144, 56, 180, 109, (x, y) => { if (!inGlass(x, y)) return null; const e = Math.hypot((x + 0.5 - 161.5) / 16, (y + 0.5 - 82) / 25.8), s = ((x * 0.7 + y * 0.9) % 46 + 46) % 46; return pick(['#262c48', '#3c4a6c', '#5c7090', '#86a0b4', '#b8d0d4', '#eef6f0'], 0.5 - (y - 82) / 110 - (e > 0.9 ? 0.2 : 0) + (s > 8 && s < 14 ? 0.24 : s > 16 && s < 18 ? 0.16 : 0) + (N(x * 0.16, y * 0.1, 3) - 0.5) * 0.2 - ((x - 145) % 8 === 0 ? 0.07 : 0), x, y); });
    // 鏡子裡面：桌上的燭光、站在前面的你們
    const inG = (x, y, c, a = 1) => { if (inGlass(x, y)) { g.globalAlpha = a; a_dot(g, x, y, c); g.globalAlpha = 1; } }, tiny = (x, y, hair, cloth, f) => { for (let v = 0; v < 20; v++) for (let u = -5; u < 6; u++) { const hd = v < 10 && Math.hypot(u / 5.2, (v - 5) / 5.4) < 1, bd = v >= 9 && Math.abs(u) < 2.6 + (v - 9) * 0.32; if (!hd && !bd) continue; if (hd && bd && v > 8 && Math.hypot(u / 5.2, (v - 5) / 5.4) > 0.9) continue; const k = hd ? (v < 4 || Math.abs(u) > 3.4 || (v === 4 && u < 0) ? hair : (v > 5 && v < 8 && Math.abs(u) === 2) ? '#1c1828' : '#f0c8a8') : Math.abs(u) < 1 && v < 13 ? '#f0e8dc' : cloth; inG(x + u, y + v, mix(k, '#5a6c94', 0.26 + (u > 1 ? 0.08 : 0))); } if (f) for (let u = -1; u < 2; u++) inG(x + u, y - 1, mix(hair, '#4a5c80', 0.4)); };
    for (const [x, y, h, c, f] of [[151, 85, '#241f38', '#3f68a8', 1], [172, 86, '#3c2a28', '#a8764a', 0], [161, 89, '#201c2c', '#5c8a58', 1]]) tiny(x, y, h, c, f);
    for (let y = 56; y < 109; y++) for (let x = 144; x < 180; x++) if (inGlass(x, y)) { const q = ((x * 0.7 + y * 0.9) % 46 + 46) % 46; if (q > 9 && q < 12 && a_bay(x, y) > 0.3) inG(x, y, '#d4e6e6', 0.5); const k = Math.hypot(x - 150, (y - 108) * 0.8); if (k < 9 && a_bay(x, y) < 0.5 - k / 16) inG(x, y, '#f0b870', 0.5); }
    // 妝台：抽屜、銅拉環，檯面上胭脂盒還開著
    P.shadow(g, 163, 141, 32, 4, 0.5, '#1a0a10'); P.planks(g, 136, 117, 188, 140, '#7c4a34', { bw: 8, horiz: 1, seed: 3, eave: 2 }); paint(g, 132, 111, 192, 117, (x, y) => pick(['#4a2418', '#8a5034', '#b87448', '#e0a468'], 0.9 - (y - 111) * 0.12 - (y > 115 ? 0.4 : 0) + (N(x * 0.14, y, 5) - 0.5) * 0.3, x, y)); rr(g, 132, 116, 60, 1, '#3a1c14');
    for (const [x, y, w] of [[139, 120, 14], [155, 120, 14], [171, 120, 14], [139, 129, 14], [171, 129, 14]]) { rr(g, x, y, w, 7, '#3c1e18'); paint(g, x + 1, y + 1, x + w - 1, y + 6, (X, Y) => pick(['#6a3c2a', '#94583a', '#b87850'], 0.56 - (Y - y) * 0.06 + (N(X * 0.3, Y, x) - 0.5) * 0.4, X, Y)); rr(g, x + (w >> 1) - 2, y + 3, 4, 1, '#f0c868'); rr(g, x + (w >> 1) - 1, y + 4, 2, 1, '#a87830'); } paint(g, 155, 129, 169, 140, (x, y) => '#1c0e10'); rr(g, 155, 128, 14, 1, '#b87448'); for (const x of [136, 184]) { rr(g, x, 117, 3, 24, '#5a3020'); rr(g, x, 117, 1, 24, '#a86c48'); }
    const box = (x, y, c, lid) => { rr(g, x, y - 2, 7, 3, '#8a2430'); rr(g, x, y - 2, 7, 1, '#e8b860'); rr(g, x + 1, y - 3, 5, 1, sh(c, 0.2)); rr(g, x + 1, y - 2, 5, 1, c); a_dot(g, x + 3, y - 3, sh(c, 0.5)); for (let i = 0; i < 6; i++) { rr(g, x + lid + R0(i * 0.4), y - i, 2, 1, i & 1 ? '#a82c38' : '#d84c50'); a_dot(g, x + lid + R0(i * 0.4) + 2, y - i, '#e8b860'); } }; box(139, 113, '#e04858', -3); box(150, 114, '#f0a8a8', 8); box(177, 114, '#e8607c', 8);
    for (let i = 0; i < 4; i++) { rr(g, 145 + i, 106 - (i % 2) * 2, 1, 5 + (i % 2) * 2, '#c89058'); a_dot(g, 145 + i, 105 - (i % 2) * 2, ['#2a1a20', '#c83a44', '#2a1a20', '#f4ece0'][i]); } rr(g, 144, 110, 6, 3, '#5a7c98'); rr(g, 144, 110, 6, 1, '#a8c8dc');
    { const x = 184, y = 112; for (let i = 0; i < 46; i++) { const a = -Math.PI * (0.06 + H(i, 1, 2) * 0.88), d = 2 + H(i, 2, 2) * 6; rr(g, x + Math.cos(a) * d * 1.1, y - 1 + Math.sin(a) * d, 2, 2, ['#4a8cc8', '#f0c860', '#7ac0e0', '#d84850', '#f8f0e0'][i % 5]); } rr(g, x - 7, y - 1, 15, 2, '#c89038'); rr(g, x - 7, y - 1, 15, 1, '#fbe090'); for (const d of [-8, 8]) for (let i = 0; i < 6; i++) a_dot(g, x + d, y + i, i & 1 ? '#f8f0e0' : '#d84850'); }   // 鳳冠
    for (const x of [156, 170]) { rr(g, x - 2, 113, 5, 1, '#d8a848'); rr(g, x - 1, 107, 2, 6, '#f4ece0'); a_dot(g, x, 108, '#c8b8a8'); a_dot(g, x - 1, 110, '#ffffff'); }
    HC2.glass = inGlass;
    // 地板、衣箱
    P.deck(g, 139, '#845240', { seed: 8, bw: 18, lip: false }); rr(g, 0, 139, 320, 2, '#2c1618'); for (const x of [75, 245]) P.lampLight(g, x, 146, 56, { c: '#ffa850', k: 0.36, inside: (X, Y) => Y > 140 }); P.shadow(g, 73, 142, 62, 4, 0.4, '#1a0a10'); P.shadow(g, 246, 142, 60, 4, 0.4, '#1a0a10');
    // 前面的東西（衣箱、椅子、靴子、刀槍）先畫一次記住乾淨的樣子，再把戲服夾到中間去
    const back = a_layer((q) => q.drawImage(g.canvas, 0, 0)), hold = a_hold(g), front = a_layer((g) => {
      // 刀槍把子：插在牆角的長槍和大刀
      for (const [x, y, k] of [[311, 40, 0], [316, 50, 1], [305, 52, 2]]) { for (let i = 0; i < 92; i++) a_dot(g, x + R0(i * 0.03), y + 12 + i, i & 4 ? '#a87850' : '#c89868'); if (k === 1) { paint(g, x - 2, y - 6, x + 6, y + 12, (X, Y) => { const v = (Y - y + 6) / 18, w = 1.6 + Math.sin(v * 3.1) * 3.4; return X < x || X > x + w ? null : X > x + w - 1.2 ? '#f4f6fa' : '#9aa4b4'; }); } else paint(g, x - 2, y, x + 4, y + 12, (X, Y) => { const v = (Y - y) / 12; return Math.abs(X - x - 0.5) > Math.sin(v * 2.9) * 2.4 ? null : X <= x ? '#eef2f8' : '#8c96a8'; }); for (let i = 0; i < 7; i++) rr(g, x - 1 - (i > 3 ? 1 : 0), y + 12 + i, 4 + (i > 3 ? 1 : 0), 1, i & 1 ? '#a82a2c' : '#dc4a40'); }
      P.shadow(g, 311, 152, 11, 3, 0.5, '#1a0a10'); P.basket(g, 311, 151, 8, '#8a6038', { h: 17, taper: 0.9 });
      for (const [x, y, w, h, c, o] of [[78, 150, 32, 14, '#8a6a3c', { d: 5 }], [28, 154, 44, 18, '#9c4036', { d: 6 }], [33, 130, 34, 14, '#3c6a5c', { d: 5, dust: 1 }], [250, 156, 46, 20, '#38567c', { d: 6 }], [257, 130, 36, 15, '#8c4a30', { d: 5, dust: 1 }], [262, 110, 26, 11, '#6a3a5c', { d: 4, dust: 1 }]]) { if (y > 145) P.shadow(g, x + w / 2 + 2, y + 1, w * 0.58, 3, 0.55, '#1a0a10'); a_trunk(g, x, y, w, h, c, { seed: x, ...o }); }
      // 箱子上的烏紗帽，地上一雙厚底靴
      P.rows(g, 80, 122, ['..........kkkkk..........', '.........kmmllkk.........', '.........kmllmkk.........', '........kkmmmmkkk........', '.kkkk..kkmlllmmkkk..kkkk.', 'kmllmkkkmmmlmmmmkkkkmllmk', '.kkkk.kkkkkjjjkkkk..kkkk.', '......kgggggggggggk......', '......kkkkkkkkkkkkk......'], { k: '#14101c', m: '#332c42', l: '#6c6482', j: '#68c8a0', g: '#8a6a34' });
      P.shadow(g, 200, 153, 11, 2, 0.5, '#1a0a10'); for (const x of [191, 201]) { rr(g, x, 139, 6, 9, '#241c2c'); rr(g, x, 139, 2, 9, '#4c4460'); rr(g, x, 145, 9, 4, '#241c2c'); rr(g, x, 145, 8, 1, '#4c4460'); rr(g, x, 149, 9, 4, '#f0ece4'); rr(g, x, 152, 9, 1, '#a8a0a0'); rr(g, x, 139, 6, 1, '#c8a050'); }
      // 角落那一張椅子擦得乾乾淨淨，椅背上刻著「周」，上面擺著一副大鬍子
      { const x = 3, y = 154, W = ['#3c2014', '#6c4026', '#9c643c', '#cc9058', '#f0c088']; P.shadow(g, x + 12, y, 14, 3, 0.55, '#1a0a10'); const bar = (a, b, w, h) => paint(g, a, b, a + w, b + h, (X, Y) => pick(W, 0.8 - (X - a) / w * 0.3 - (Y - b) / h * 0.16 + (N(X * 0.4, Y * 0.2, 7) - 0.5) * 0.24, X, Y)); bar(x, y - 46, 3, 30); bar(x + 18, y - 46, 3, 30); bar(x - 2, y - 48, 25, 4); bar(x + 3, y - 43, 15, 15); paint(g, x - 1, y - 20, x + 24, y - 14, (X, Y) => pick(W, 0.98 - (Y - y + 20) * 0.09, X, Y)); rr(g, x - 1, y - 14, 25, 2, W[0]); for (const a of [x, x + 19]) bar(a, y - 12, 3, 12); bar(x + 3, y - 6, 16, 2); Glyph201.text(g, '周', x + 5, y - 41, '#4a2010', {}); Glyph201.text(g, '周', x + 4, y - 42, '#2c120c', {});
        paint(g, x, y - 23, x + 23, y - 3, (X, Y) => { const u = (X - x - 11.5) / 10.5, v = (Y - y + 23) / 19, w = 1 - Math.pow(v, 2.4) * 0.7; if (Math.abs(u) > w || v < Math.abs(u) * 0.06 || (v > 0.55 && H(X, 3, 2) < (v - 0.55) * 1.7)) return null; return pick(['#0e0c14', '#221e2c', '#3c3648', '#6a6478'], 0.5 + Math.sin(u * 15 + v * 3) * 0.26 - v * 0.1 - u * 0.1, X, Y); }); rr(g, x + 1, y - 24, 21, 1, '#a88848'); }
    });
    g.drawImage(front, 0, 0); a_front('hc2', hold, g); a_plate('hc2', g);
    g.drawImage(back, 0, 0); HC2.ghost(g, 0.9); for (const q of ROBE) a_hang(g, q, q.x, 62); g.drawImage(front, 0, 0);
    return { L: [{ x: 161, y: 104, c: '#ffc070', r: 46 }, { x: 75, y: 34, c: '#ff9040', r: 44 }, { x: 245, y: 34, c: '#ff9040', r: 44 }], fx: ['dust'] };
  };
  // 鏡子裡站在你們後面的那一個：臉擦得雪白、戴著滿頭的花，回頭看卻沒有人
  HC2.ghost = (g, a) => {
    if (a <= 0.02) return; const x = 163, y = 63, put = (X, Y, c) => { if (HC2.glass(X, Y)) a_dot(g, X, Y, c); }; g.save(); try { g.globalAlpha = a;
      for (let v = 0; v < 27; v++) for (let u = -9; u < 10; u++) { const q = Math.abs(u), face = Math.hypot(u / 4.6, (v - 8) / 5.2) < 1, hair = Math.hypot(u / 6.2, (v - 7) / 6.6) < 1 || (q > 4 && q < 6.6 && v > 6 && v < 17), crown = v < 5 && Math.hypot(u / 8, (v - 5) / 5.6) < 1, body = v > 12 && q < 2.6 + (v - 12) * 0.46;
        let c = null; if (v > 19 && a_bay(x + u, y + v) > (27 - v) / 7) continue; if (face && !(v < 5)) c = q > 1 && q < 4 && v > 5 && v < 11 ? (v === 8 && q < 4 ? '#2c2440' : v === 7 && q > 2 ? '#2c2440' : '#eca8b4') : v === 11 && q < 2 ? '#c83048' : '#f2eef2'; else if (crown) c = ['#e8c870', '#6ab0d8', '#e06878', '#f4f0f0'][Math.floor(H(u, v, 3) * 4)]; else if (hair) c = '#1e1a30'; else if (body) c = q < 1 ? '#c85068' : (u + v) % 5 === 0 ? '#b8c4dc' : u > 0 ? '#c8d0e4' : '#e4e8f2'; if (c) put(x + u, y + v, mix(c, '#7c94b4', 0.18)); }
    } finally { g.restore(); }
  };
  live('hc2', (g, t) => {
    if (!HC2.robe) return; const a = cl(Math.sin(t * 0.42 - 0.6) * 1.9 + 0.5, 0, 0.94); a_wipe(g, 'hc2', 143, 55, 38, 50); HC2.ghost(g, a);
    for (const q of HC2.robe) a_wipe(g, 'hc2', q.x - 30, 55, 63, q.h + 14); const S = HC2.robe.map((q) => { const w = Math.sin(t * 0.8 + q.i * 1.4); return w > 0.55 ? 2 : w < -0.55 ? 0 : 1; });
    for (const q of HC2.robe) a_hang(g, q, q.x, 62, S[q.i]); a_cover(g, 'hc2', 0, 55, 320, 101);
    for (const [x, y] of [[156, 107], [170, 107]]) { const k = Math.sin(t * 9 + x) > 0.2 ? 1 : 0, l = Math.sin(t * 5 + x * 2) > 0.5 ? 1 : 0; rr(g, x - 1, y - 4 + k, 2, 4 - k, '#ffb838'); rr(g, x - 1 + l, y - 5 + k, 1, 2, '#ff8a30'); rr(g, x - 1, y - 2, 1, 2, '#fff4c0'); }
    const e = (t * 0.25) % 1; if (e < 0.14) { const i = (Math.floor(t * 0.25) * 4) % 9, x = 24 + i * 34, y = 29 + (i % 2) * 4; rr(g, x - 5, y, 2, 1, '#ffe870'); rr(g, x + 4, y, 2, 1, '#ffe870'); }   // 牆上的臉譜偶爾眨一下眼
  });
  const HC3 = {};
  // 一排木板鋸出來的海浪：板子上畫著一圈一圈的水紋，浪頭捲起來；left 多畫一截，才能左右推
  const a_surf = (w, h, pal, P0, seed) => {
    const c = PX.canvas(w, h), q = c.getContext('2d'), top = (x) => { const u = ((x / P0 + seed * 0.37) % 1 + 1) % 1; return 7 - 5 * Math.pow(Math.sin(Math.min(1, u * 1.25) * Math.PI), 0.8) + (u > 0.8 ? 1.5 : 0); };
    paint(q, 0, 0, w, h, (x, y) => { const t = top(x); if (y < t) return null; if (y >= h - 3) return y === h - 3 ? '#c89a64' : pick(['#5a3a24', '#8a603c'], 0.5 + (N(x * 0.1, y, seed) - 0.5) * 0.6, x, y); if (y < t + 1) return '#f4e6c8'; const k = Math.floor(x / P0 + seed * 0.37), cx = (k + 0.44 - seed * 0.37) * P0, row = Math.floor((y + 2) / 8), ox = row & 1 ? P0 / 2 : 0, cx2 = (Math.floor((x - ox) / P0 + 0.06) + 0.44) * P0 + ox, d = y < 11 ? Math.hypot((x - cx) * 0.8, y - 12) : Math.hypot((x - cx2) * 0.8, y - row * 8 - 8), r = d / 2.2, f = r - Math.floor(r);
      if (N(x * 0.2, y * 0.3, seed + 5) > 0.8) return pick(['#a88a60', '#d0b488'], 0.5, x, y); return f < 0.26 ? (r > 1 && r < 2.3 && y < 11 ? pal[4] : pal[3]) : pick(pal.slice(0, 4), 0.34 + (Math.floor(r) & 1 ? 0.26 : 0) + (N(x * 0.12, y * 0.7, seed) - 0.5) * 0.4 - y / h * 0.1, x, y); });
    for (let k = -1; k * P0 < w + P0; k++) { const x = R0((k + 0.4 - seed * 0.37) * P0); for (const [a, b, c2] of [[-4, 4, 4], [-3, 2, 4], [-1, 1, 4], [1, 1, 4], [3, 2, 4], [4, 4, 4], [3, 6, 4], [1, 7, 3], [0, 5, 4], [1, 4, 4], [2, 5, 3]]) a_dot(q, x + a, b, pal[c2]); }
    const o = PX.canvas(w, h + 3), z = o.getContext('2d'); z.drawImage(c, 2, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = 'rgba(8,16,32,.5)'; z.fillRect(0, 0, w, h + 3); z.globalCompositeOperation = 'source-over'; z.drawImage(c, 0, 3); return o;   // 上緣留一道影子，才看得出前後隔著一段
  };
  // 佈景上的船：木板鋸的，後面釘著木棍
  const a_prop = () => { const c = PX.canvas(64, 50), q = c.getContext('2d'); for (const x of [22, 42]) { rr(q, x, 38, 2, 12, '#8a603c'); rr(q, x, 38, 1, 12, '#c89a64'); }
    P.sampan(q, 32, 38, 52, { c: '#9a5c34', mat: '#c8a258', dir: 1, seed: 3, pole: false, hull: 0.12 }); for (const [x, k, h] of [[46, '#c84c50', 0], [52, '#3c64a0', 1], [13, '#58884c', 0]]) { rr(q, x - 2, 24 + h, 5, 7, k); rr(q, x - 2, 24 + h, 1, 7, sh(k, 0.3)); rr(q, x - 2, 18 + h, 5, 5, '#f0c8a0'); rr(q, x - 2, 17 + h, 5, 2, '#2a2028'); a_dot(q, x - 1, 21 + h, '#2a2028'); a_dot(q, x + 1, 21 + h, '#2a2028'); } a_cord(q, 11, 4, 4, 46, 0, '#c8b060'); rr(q, 15, 25, 3, 1, '#58884c');
    const im = q.getImageData(0, 0, 64, 50), d = im.data, on = (x, y) => x >= 0 && x < 64 && y >= 0 && y < 50 && d[(y * 64 + x) * 4 + 3] > 0, E = []; for (let y = 0; y < 38; y++) for (let x = 0; x < 64; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) E.push([x, y]); for (const [x, y] of E) a_dot(q, x, y, '#f0e2c0'); return c; };
  FLOOR_ART.hc3 = (g, R) => {
    P.ditherGrad(g, 0, 98, ['#2a2c5c', '#54427c', '#94588a', '#d87a7c', '#f8b478', '#fddc9c']); P.range(g, 96, 20, { seed: 31, n: 6, c: '#6a4c78', lit: '#94648a', dark: '#4a3a66', mist: '#e8a080', haze: 0.4 }); P.lake(g, R, 97, 142, '#e8a488', '#3c3c68', { mid: '#8a648c' });
    // 板壁：兩邊是上場門、下場門，門上掛著戲袍
    P.planks(g, 40, 14, 280, 141, '#7c3a34', { bw: 9, seed: 6, eave: 8 }); for (const y of [30, 58]) { rr(g, 40, y, 240, 3, '#4a1c20'); rr(g, 40, y, 240, 1, '#e0a840'); rr(g, 40, y + 2, 240, 1, '#8a5a28'); }
    for (const [s, x] of [[0, 42], [1, 246]]) {
      paint(g, x - 1, 60, x + 34, 141, (X, Y) => { const e = Math.min(X - x + 1, x + 33 - X); return e < 3 || Y < 63 ? pick(['#5a2a1c', '#a86c38', '#e8b860'], 0.7 - e * 0.16, X, Y) : pick(['#140a14', '#241024', '#3a1a30'], 0.3 + (Y - 60) / 220, X, Y); });
      for (const d of [0, 1]) paint(g, x + 2 + d * 20, 63, x + 11 + d * 20, 140, (X, Y) => { const v = (Y - 63) / 77, u = (X - x - 2 - d * 20) / 9, edge = d ? 0.3 + Math.sin(v * 3.1) * 0.24 - v * 0.3 : 0.7 - Math.sin(v * 3.1) * 0.24 + v * 0.3; if (d ? u < edge : u > edge) return null; const f = Math.sin(u * 9 + v * 2) * 0.24; return Math.abs(u - edge) < 0.14 || v > 0.94 ? pick(['#a87828', '#e8c060', '#fbe6a0'], 0.6 + f, X, Y) : pick(s ? ['#123c40', '#1e5c5c', '#348078', '#5cac98'] : ['#4c1018', '#7e1e28', '#b03438', '#d85c4c'], 0.52 + f - v * 0.1, X, Y); });
      const k = a_hung(70, { c: s ? '#2c7a6c' : '#c48a2c', c2: s ? '#f0d48c' : '#a8323c', kind: 1, seed: 3 + s }); a_hang(g, k, x + 16, 68); Glyph201.plaque(g, x + 16, 44, s ? '入相' : '出將', { gap: 2, bg: '#8a2a24' });
    }
    // 正中間的大佈景：一塊一塊縫起來的布，畫著太陽、雲和江邊的山，顏料有的剝落了
    const X0 = 82, X1 = 238, seam = (x, y) => Math.abs(((x - X0 + Math.sin(y * 0.05) * 1.2) % 39) - 38.4) < 0.7;
    P.shadow(g, 160, 141, 82, 3, 0.5, '#1a0a14'); g.fillStyle = 'rgba(20,6,14,.4)'; g.fillRect(X0 + 3, 20, X1 - X0 + 2, 121);
    paint(g, X0, 17, X1, 139, (x, y) => {
      const wob = Math.sin(y * 0.11) * 1.1 + Math.sin(y * 0.31) * 0.5; if (x < X0 + 1 + wob || x > X1 - 2 + wob * 0.6) return null; const fold = Math.sin(x * 0.16 + y * 0.012) * 0.07 + Math.sin(x * 0.043) * 0.06 + (seam(x, y) ? -0.3 : seam(x - 1, y) ? 0.14 : 0), st = (N(x * 0.05, y * 0.62, 11) - 0.5) * 0.44 + (N(x * 0.16, y * 1.3, 12) - 0.5) * 0.2, peel = N(x * 0.09, y * 0.11, 21) * 0.7 + N(x * 0.3, y * 0.34, 22) * 0.3;
      if (peel > 0.748) return peel < 0.762 ? '#6a4a3a' : pick(['#a88c68', '#c8ae84', '#e2cca4'], 0.5 + fold + ((x + y) & 1 ? 0.06 : -0.06), x, y);
      const dx = x - 160, dy = y - 66, d = Math.hypot(dx, dy) + (N(x * 0.3, y * 0.3, 7) - 0.5) * 1.6, a = Math.atan2(dy, dx);
      if (d < 29) { const ar = N(a * 3 + 9, d * 0.5, 8) - 0.5; return pick(['#b85420', '#dc7c28', '#f0a83c', '#fbd064', '#fff0a8'], 0.74 - dx / 120 - dy / 90 + ar * 0.5 + fold - (d > 25 ? 0.18 : 0), x, y); } if (d < 31) return '#7a2418'; if (d < 33.4) return pick(['#e0a040', '#fbe090'], 0.6 + st, x, y);
      const n = a * 16 / TAU, k = Math.round(n), L = k & 1 ? 46 : 55, wv = Math.sin(d * 0.34 + k) * 0.1, q = Math.abs(n - k + wv), wd = 0.3 * Math.pow(Math.max(0, 1 - (d - 33) / (L - 32)), 0.7); if (d < L && q < wd + 0.07) return q < wd ? pick(['#c06a24', '#eca43c', '#fcd470'], 0.72 - (d - 33) / 50 + st, x, y) : '#7a2418';
      const h1 = 96 - 9 * Math.exp(-(((x - 104) / 17) ** 2)) - 15 * Math.exp(-(((x - 218) / 15) ** 2)) - 7 * Math.exp(-(((x - 196) / 12) ** 2)) - 6 * Math.exp(-(((x - 128) / 12) ** 2)); if (y > h1) { if (y < h1 + 1) return '#1c3a44'; if (y > 104) return pick(['#1c5068', '#2c7488', '#58a0a4', '#a8d0c0'], 0.4 + st * 1.3 + fold, x, y); const v = (y - h1) / 14; return pick(['#1e5a64', '#2e8478', '#58a884', '#a8c890', '#e8d8a0'], 0.28 + v * 0.6 + st * 0.7 + fold, x, y); }
      return pick(['#6c1824', '#98262c', '#c04434', '#de6c44', '#f29c5c', '#fac88c'], 0.1 + (y - 17) / 92 + st + fold, x, y); });
    for (const [cx, cy, s] of [[100, 36, 1], [216, 34, -1], [112, 76, 1], [214, 72, -1]]) for (const [a, b, r] of [[0, 0, 5], [7, 1, 4], [-7, 2, 3.4]]) { for (let t = 0; t < 26; t++) { const an = t * 0.34 * s + 1, rr2 = r * (1 - t / 30); a_dot(g, cx + a * s + Math.cos(an) * rr2, cy + b + Math.sin(an) * rr2 * 0.8, t % 3 ? '#f4d890' : '#fff4cc'); } for (let i = 0; i < 9; i++) a_dot(g, cx + (i - 4) * 2.4, cy + 6 + Math.sin(i) * 0.6, '#e8c070'); }   // 祥雲
    rr(g, X0 - 3, 15, X1 - X0 + 6, 3, '#6a4428'); rr(g, X0 - 3, 15, X1 - X0 + 6, 1, '#c89058'); for (let x = X0 + 4; x < X1; x += 12) { rr(g, x, 17, 2, 2, '#e8dcc0'); a_dot(g, x, 18, '#8a7458'); } for (const x of [X0 - 2, X1 + 1]) { rr(g, x, 18, 1, 121, '#4a2c20'); rr(g, x - 1, 18, 1, 121, '#b07c4c'); }
    for (const x of [X0 + 2, X1 - 6]) { P.tube(g, [[x, 139], [x + (x < 160 ? 7 : -3), 110]], () => 1.3, (t) => ['#4a2c1c', '#8a5c38', '#c8945c'][cl(Math.floor(t * 3), 0, 2)]); }   // 撐著佈景的木架
    // 三排會推來推去的浪板，中間夾著一條紙紮的船；後面有木軌
    const SEA = ['#123a54', '#1f6080', '#3a8ca0', '#7cc0bc', '#f4f0dc']; HC3.sea = [a_surf(190, 30, ['#1a4a60', '#2c7488', '#56a0a4', '#98ccc0', '#f0ecd8'], 26, 0), a_surf(190, 27, SEA, 30, 1), a_surf(190, 23, ['#0e2e48', '#185070', '#2e7c98', '#6cb4bc', '#fbf6e4'], 34, 2)]; HC3.boat = a_prop();
    rr(g, X0 - 2, 139, X1 - X0 + 4, 2, '#3a2018'); const hold = a_hold(g);
    // 台口：柱子、瓦簷、掛著流蘇的紅幔，兩邊的大布幔拉開了一半
    for (const x of [24, 74, 240, 290]) P.column(g, x, 16, 142, 7, '#b8342c', { dragon: '#e8b850' });
    for (const s of [-1, 1]) { const X = (d) => (s < 0 ? d : 319 - d); paint(g, s < 0 ? 0 : 290, 16, s < 0 ? 30 : 320, 143, (x, y) => { const d = s < 0 ? x : 319 - x, v = (y - 16) / 126, tie = 0.6, w = v < tie ? 27 - Math.pow(v / tie, 1.5) * 15 : 12 + Math.pow((v - tie) / (1 - tie), 0.7) * 9; if (d > w) return null; const u = d / w, f = Math.sin(u * 13 + (v < tie ? -v * 3 : v * 5)) * 0.26 + Math.sin(u * 5 + 1) * 0.1; if (w - d < 2) return pick(['#8a6020', '#d8a848', '#fbe09a'], 0.6 + f, x, y); if (Math.abs(v - tie) < 0.022) return pick(['#a87828', '#f0c860', '#fff0b4'], 0.7 + f, x, y); const gx = Math.floor((d + v * 20) / 9), gy = Math.floor(y / 12 + (gx & 1) * 0.5), q = Math.hypot((d + v * 20) - gx * 9 - 4.5, y - (gy - (gx & 1) * 0.5) * 12 - 6); return q < 1.7 ? pick(['#a88030', '#e0b858'], 0.5 + f, x, y) : pick(['#131c38', '#1e3054', '#2e4a78', '#4a6c9c', '#7c9cc0'], 0.48 + f - Math.abs(v - 0.3) * 0.16 - u * 0.1, x, y); }); const tx = X(12); rr(g, tx - 1, 93, 3, 3, '#f0c860'); for (let i = 0; i < 11; i++) { rr(g, tx - 1 - (i > 7 ? 1 : 0), 96 + i, 3 + (i > 7 ? 2 : 0), 1, i < 2 ? '#a82c30' : i & 1 ? '#d8a848' : '#f8dc90'); } }
    paint(g, 0, 12, 320, 34, (x, y) => { const p = ((x + 20) % 40) / 40, hb = 21 + Math.sin(p * Math.PI) * 9, k = Math.abs(p - 0.5) * 2; if (y > hb) return null; if (y > hb - 1.6) return (x & 1) ? '#f4d080' : '#c08c34'; const sw = Math.sin((y - 12) * 0.9 - Math.sin(p * Math.PI) * 5.4 + 0.6) * 0.2; return pick(['#4c0e18', '#7c1c26', '#ac3034', '#d2504a', '#f08870'], 0.56 + sw - k * 0.26 - (y - 12) / 60, x, y); });
    for (let x = 0; x <= 320; x += 40) { rr(g, x - 3, 13, 6, 6, '#8a2028'); rr(g, x - 2, 14, 3, 3, '#e07860'); for (let i = 0; i < 9; i++) rr(g, x - 1 - (i > 5 ? 1 : 0), 19 + i, 2 + (i > 5 ? 2 : 0), 1, i < 1 ? '#a82c30' : i & 1 ? '#d8a848' : '#f8dc90'); }
    rr(g, 0, 0, 320, 9, '#1c4448'); paint(g, 0, 0, 320, 8, (x, y) => { const b = Math.floor(x / 20), u = x - b * 20; if (u < 1 || y < 1 || y > 6) return '#d8a848'; if (u < 4 || u > 17) return pick(['#14383c', '#245c5c', '#3c847c'], 0.6 - y * 0.06, x, y); const q = Math.hypot((u - 10.5) / 5, (y - 3.5) / 2.6); return b & 1 ? (q < 0.4 ? '#fbe6a4' : q < 1 ? '#c84038' : '#7a2424') : (q < 0.4 ? '#c84038' : q < 1 ? '#e8b850' : '#2c6a6a'); }); P.dougong(g, 0, 320, 8, '#2c6a6a');
    { const Y = (x) => 29 + 9 * Math.sin((x % 160) / 160 * Math.PI); for (const s of [0, 160]) a_cord(g, s, 29, s + 160, 29, 9, '#3a1c20'); [30, 92, 126, 194, 228, 290].forEach((x, i) => P.lantern(g, x, Y(x) + 2, i & 1 ? '#f0a030' : '#e0422e', 'off')); }   // 燈籠避開「出將」「入相」兩塊匾
    // 台板、地毯：中間一朵大團花，邊上回字紋，踩得有點舊了
    P.deck(g, 141, '#8c5a3c', { seed: 9, bw: 18 });
    paint(g, 0, 143, 320, 180, (x, y) => { const k = (y - 100) / 80, u = (x - 160) / (126 * k + 62), q = Math.abs(u), v = (y - 143) / 37; if (q > 1) return null; if (q > 0.985) return '#6a1820'; if (q > 0.965 || y < 144) return '#f0cc70'; const wear = (N(x * 0.06, y * 0.14, 5) - 0.5) * 0.3 + (N(x * 0.5, y * 0.9, 4) - 0.5) * 0.2, a = u * 24, b = v * 6.4; if (q > 0.87) { const m = Math.floor(a * 2.4 + 90) % 5, n = Math.floor(b * 2.6) % 5; return q > 0.95 || q < 0.885 ? '#c89040' : (m === 0 || n === 0 || (m === 2 && n > 1) || (n === 2 && m > 2)) ? pick(['#a87830', '#dca850'], 0.5 + wear, x, y) : pick(['#1e3a4c', '#2c5468'], 0.5 + wear, x, y); }
      const e = Math.hypot(u * 2.5, (v - 0.44) * 2.1), an = Math.atan2((v - 0.44) * 2.1, u * 2.5); if (e < 1) { const pt = Math.cos(an * 8) * 0.12; const p1 = 0.56 + 0.2 * Math.sqrt(Math.abs(Math.cos(an * 4))), p2 = 0.3 + 0.16 * Math.sqrt(Math.abs(Math.sin(an * 4))); if (e < 0.16) return pick(['#c88838', '#f4d078'], 0.6 + wear, x, y); if (e < p2) return e > p2 - 0.05 ? '#8a3a2c' : pick(['#c47a48', '#e0a868', '#f0c88c'], 0.5 + wear, x, y); if (e < p1) return e > p1 - 0.05 ? '#d8a450' : pick(['#8a3a30', '#a85440', '#c07050'], 0.5 + wear, x, y); if (e > 0.93) return pick(['#a87830', '#d8a450'], 0.5 + wear, x, y); return pick(['#5c1620', '#7c2028', '#982c32'], 0.5 + wear, x, y); }
      const c = Math.abs(a * 0.5 - Math.round(a * 0.5)) + Math.abs(b * 0.5 - Math.round(b * 0.5)); return c < 0.17 ? pick(['#a8603c', '#cc8850'], 0.5 + wear, x, y) : pick(['#701a24', '#8c242c', '#a83438', '#bc4844'], 0.5 + wear * 1.5, x, y); });
    // 鼓、鑼、胡琴和一根撐船的竹篙
    P.shadow(g, 104, 142, 10, 2, 0.5, '#1a0a14'); for (const x of [97, 110]) P.tube(g, [[x, 142], [x + (x < 104 ? 5 : -5), 128]], () => 1.2, (t) => ['#4a1c18', '#a83a30', '#e07860'][cl(Math.floor(t * 3), 0, 2)]); paint(g, 94, 117, 115, 132, (x, y) => { const u = (x + 0.5 - 104.5) / 9.5, v = (y + 0.5 - 119.5) / 2.6, b = Math.abs(u) < 1 - Math.pow(Math.abs((y - 125) / 7), 2) * 0.12; if (Math.hypot(u, v) < 1) return Math.hypot(u, v) > 0.84 ? '#8a6a40' : pick(['#c8b088', '#e8d8b4', '#fbf4dc'], 0.7 - u * 0.2, x, y); return y > 119 && b && y < 131 ? (y === 121 || y === 129 ? (x & 1 ? '#f4d080' : '#8a5a20') : pick(['#5c1418', '#96282a', '#cc4a3c', '#f08060'], 0.66 - u * 0.4, x, y)) : null; });
    { const x = 222, y = 120; for (const d of [-9, 9]) { rr(g, x + d, y - 12, 2, 34, '#7a3a28'); rr(g, x + d, y - 12, 1, 34, '#b86a48'); } rr(g, x - 11, y - 13, 24, 2, '#7a3a28'); rr(g, x - 11, y - 13, 24, 1, '#c87c54'); for (const d of [-4, 4]) for (let i = 0; i < 4; i++) a_dot(g, x + d + 1, y - 11 + i, '#d8c090'); paint(g, x - 7, y - 8, x + 9, y + 9, (X, Y) => { const d = Math.hypot(X + 0.5 - x - 1, Y + 0.5 - y) / 7.6; return d > 1 ? null : d > 0.86 ? '#7a5018' : pick(['#a8701c', '#d89c30', '#f4cc60', '#fff0a8'], 0.62 - (X - x) / 30 - (Y - y) / 24 + (Math.floor(d * 7) & 1 ? 0.1 : -0.06) + (d < 0.26 ? 0.2 : 0), X, Y); }); }
    for (let i = 0; i < 104; i++) { const x = 233 + i * 0.05, y = 142 - i; rr(g, x, y, 2, 1, i % 17 === 0 ? '#6a5a28' : i % 17 === 1 ? '#f0dc98' : '#b89c50'); a_dot(g, x, y, i % 17 === 0 ? '#8a7838' : '#dcc47c'); }
    for (let x = 0; x < 320; x++) { rr(g, x, 171, 1, 1, '#e0a850'); rr(g, x, 172, 1, 8, (x % 23) < 1 ? '#1e1018' : '#3a1c24'); a_dot(g, x, 172, '#6a3428'); }
    a_front('hc3', hold, g); a_plate('hc3', g); { const back = a_layer((q) => q.drawImage(g.canvas, 0, 0)); HC3.sail(g, 0); a_over(g, back, hold); } HC3.crowd(g, 0);
    return { L: [30, 109, 211, 290].map((x) => ({ x, y: 42, c: '#d87038', r: x === 30 || x === 290 ? 26 : 36 })), fx: ['petals'] };
  };
  // 台下一排一排的長凳坐滿了影子，只看得到後腦勺和肩膀，全都朝著台上
  const a_head = (i) => {
    const c = PX.canvas(26, 20), q = c.getContext('2d'), hat = [0, 3, 1, 2, 3, 0, 4, 1, 3, 2][i % 10], lit = ['#4a2c44', '#8a5054'], ink = ['#120c1c', '#20182e'];
    paint(q, 0, 0, 26, 20, (X, Y) => {
      const u = X + 0.5 - 13, v = Y + 0.5 - 9, hd = Math.hypot(u / 5.6, v / 5), sd = v > 4 && Math.abs(u) < 6.4 + Math.min(4.4, (v - 4) * 1.5); let e = 9;
      if (hat === 0) e = Math.hypot(u / 2.7, (v + 6) / 2.3); else if (hat === 1) e = Math.hypot((Math.abs(u) - 4.6) / 2.3, (v + 3.6) / 2.3); else if (hat === 2) e = v > -7 && v < -2 && Math.abs(u) < (v > -3.4 ? 9 : 4.4) ? 0.5 : 9; else if (hat === 4) e = Math.abs(u) < 5.4 && v > -7 && v < -1 ? 0.5 : 9;
      if (hd > 1 && e > 1 && !sd) return null; if (sd && hd > 1 && v < 5.6) return pick(lit, 0.34 + u * 0.04, X, Y); const top = Math.min(hd, e); return top > 0.72 && top <= 1 && v < 1 && u > -5 ? pick(lit, 0.62 - Math.abs(u) * 0.05 - v * 0.02, X, Y) : pick(ink, 0.5, X, Y);
    });
    return c;
  };
  // 戲唱完了（柳如煙的故事演過），台下就沒有人了；go 是散場散了幾秒（art-11 的 v246afterwin）：一排一排站起來，往左邊的橋上走
  HC3.crowd = (g, t) => { const ban = Act159.air.find((a) => a.k === 'ban' && a.end), go = ban ? ban.t : 0, clap = Act159.air.find((a) => a.k === 'clap'), up = clap ? Math.min(1, Math.max(0, clap.t - 0.7) * 3) : 0; if (!ban && !Act159.seat && G && G.dungeon && G.dungeon.bosses && G.dungeon.bosses.facemaster && Hide245.story('hc')) return; const A = HC3.heads || (HC3.heads = Array.from({ length: 10 }, (_, i) => a_head(i))); for (let i = 0; i < 15; i++) { const k = H(i, 2, 5), u = go ? go - (i % 3) * 1.3 : 0, b = u > 0 ? -R0(Math.min(5, u * 14)) + (u > 0.5 ? R0(Math.abs(Math.sin(u * 8 + i)) * 2) : 0) : (t ? R0(Math.sin(t * (0.7 + k * 0.5) + i * 2.1) * 0.7) : 0) - R0(up * (3 + Math.abs(Math.sin((t || 0) * 9 + i * 1.3)) * 3)); g.drawImage(A[(i * 7 + 2) % 10], R0(-6 + i * 22.4 + (H(i, 1, 5) - 0.5) * 5 - Math.max(0, u - 0.5) * (62 + k * 24)), 163 + R0(k * 3) + b); } };
  // 推浪板、晃船
  HC3.sail = (g, t) => { g.save(); try { g.beginPath(); g.rect(84, 60, 152, 80); g.clip(); const S = HC3.sea, o = (k, a) => R0(Math.sin(t * 0.9 + k) * a); g.drawImage(S[0], 64 + o(0, 6), 102); const by = R0(Math.sin(t * 1.5) * 1.6), bx = R0(Math.sin(t * 0.45) * 9); g.drawImage(HC3.boat, 128 + bx, 84 + by); g.drawImage(S[1], 62 + o(2.2, 7), 110); g.drawImage(S[2], 60 + o(4.1, 8), 119); } finally { g.restore(); } };
  live('hc3', (g, t) => {
    if (!HC3.sea) return; a_wipe(g, 'hc3', 82, 58, 156, 83); HC3.sail(g, t); a_cover(g, 'hc3', 80, 58, 160, 84); a_wipe(g, 'hc3', 0, 162, 320, 18); HC3.crowd(g, t);
    for (let i = 0; i < 9; i++) { const k = Math.sin(t * 1.7 + i * 2.3); if (k > 0.72) { const a = H(i, 1, 4) * TAU, d = H(i, 2, 4) * 26, x = 160 + Math.cos(a) * d, y = 64 + Math.sin(a) * d * 0.9; rr(g, x - 1, y, 3, 1, '#fff6c8'); rr(g, x, y - 1, 1, 3, '#fff6c8'); } }   // 燈照在畫上去的太陽，金粉一閃一閃
  });
  // ====================== 夏：蜃樓綠洲（後山礦坑的熔岩深淵） ======================
  const SD = ['#8a4a34', '#b46a3c', '#d89450', '#f0bc6c', '#fbdc94', '#fff2c0'], SDW = ['#6c3c3c', '#8c4c3a', '#ac6642', '#c88450', '#e0a464', '#f4c480'], STN = ['#4a3644', '#76564e', '#a48068', '#ccac88', '#ead2a8', '#fdf0d0'];
  // 沙丘：p 是山頭，a、b 是左右兩邊的坡有多長，h 有多高；ridge 是從山頭往前彎下來的稜線。迎光的那一面有風吹出來的細紋，背光的那一面是滑下來的沙，越往下越亮
  const a_dune = (g, o) => {
    const { p: [px, py], a, b, h, ridge = [[px, py], [px + 14, py + 30]], pal = SD, pal2 = SDW, seed = 1, y1 = 180, x0 = 0, x1 = 320, rip = 1, hz = 70 } = o, RL = a_smooth(ridge), rx = new Float32Array(181); let k = 0;
    for (let y = 0; y <= 180; y++) { while (k < RL.length - 1 && RL[k + 1][1] < y) k++; const A = RL[k], B = RL[Math.min(RL.length - 1, k + 1)], u = B[1] > A[1] ? cl((y - A[1]) / (B[1] - A[1])) : 0; rx[y] = A[0] + (B[0] - A[0]) * u; }
    const sky = (x) => { const d = x + 0.5 - px, u = d < 0 ? cl(-d / a) : cl(d / b); return py + h * (d < 0 ? (1 - Math.cos(u * Math.PI)) / 2 : 1 - Math.pow(1 - u, 1.7)) + (N(x * 0.035, 2, seed) - 0.5) * 3 * Math.min(1, u * 5); };
    paint(g, x0, Math.max(0, Math.floor(py) - 3), x1, y1, (x, y) => {
      const top = sky(x); if (y < top) return null;
      const e = y - top, s = x + 0.5 - rx[y] - (N(x * 0.05, y * 0.07, seed + 2) - 0.5) * 2;
      if (s > 0) { const f = Math.min(1, s / (b * 0.62)), tg = N((x - y * 0.8) * 0.1, y * 0.035, seed + 4); return pick(pal2, 0.16 + f * 0.34 + Math.min(0.18, e * 0.0022) + Math.max(0, tg - 0.56) * 0.7 + (N(x * 0.05, y * 0.12, seed) - 0.5) * 0.18 + (e < 1.2 ? 0.2 : 0), x, y); }
      if (s > -1.3) return pal[5]; const n = Math.max(0, y - hz), ph = Math.log(3 + 0.025 * n) * 40 + s * 0.018 + N(x * 0.022, y * 0.05, seed + 1) * 2.2 + N(x * 0.09, y * 0.1, seed + 6) * 0.5, q = ph - Math.floor(ph), m = cl((N(x * 0.03, y * 0.07, seed + 3) - 0.3) * 2.6) * rip;
      return pick(pal, 0.7 - Math.min(0.2, e * 0.002) + Math.max(0, 1 + s / 26) * 0.14 + (q < 0.3 ? -0.2 : q < 0.52 ? 0.13 : 0) * m + (N(x * 0.028, y * 0.06, seed + 5) - 0.5) * 0.34, x, y);
    }); return sky;
  };
  // 一道一道往下流的沙：一束一束亮亮的細線，跟水一樣順著坡彎下去。bed 是底下那一條淡淡的痕跡，run 是 t 這個時候流到哪裡
  const a_flow = (L, n, w0, w1, pal, seed) => {
    const S = a_smooth(L), Q = []; for (let i = 0; i + 1 < S.length; i++) { const [ax, ay] = S[i], [bx, by] = S[i + 1], d = Math.hypot(bx - ax, by - ay) || 1e-6, m = Math.max(1, Math.round(d)); for (let k = 0; k < m; k++) Q.push([ax + (bx - ax) * k / m, ay + (by - ay) * k / m, -(by - ay) / d, (bx - ax) / d]); } const T = Q.length;
    const put = (g, l, v, c) => { const q = Q[Math.floor(l)], w = w0 + (w1 - w0) * l / T; a_dot(g, q[0] + q[2] * v * w, q[1] + q[3] * v * w, c); };
    return { bed: (g) => { for (let l = 0; l < T; l += 0.5) { const w = w0 + (w1 - w0) * l / T, e = Math.min(1, l / 8, (T - l) / 10); for (let v = -w; v <= w; v += 0.5) { const X = R0(Q[Math.floor(l)][0] + Q[Math.floor(l)][2] * v), Y = R0(Q[Math.floor(l)][1] + Q[Math.floor(l)][3] * v); if (a_bay(X, Y) < e * (1 - Math.abs(v) / (w + 0.5)) * 1.1) a_dot(g, X, Y, pal[N(v * 0.9, l * 0.05, seed) > 0.5 ? 1 : 0]); } } },
      run: (g, t) => { for (let i = 0; i < n; i++) { const v = H(i, 1, seed) + H(i, 2, seed) - 1, len = 5 + H(i, 3, seed) * 10, l0 = (H(i, 4, seed) * (T + len) + t * (9 + H(i, 5, seed) * 7)) % (T + len) - len; for (let k = 0; k < len; k++) { const l = l0 + k; if (l < 0 || l >= T) continue; const X = Q[Math.floor(l)]; if (a_bay(R0(X[0]), R0(X[1])) > Math.min(1, l / 8, (T - l) / 10) * 1.2) continue; put(g, l, v, pal[k > len - 3 ? 3 : 2]); } } } };
  };
  // 埋在沙裡的石柱：一節一節疊起來、有溝、有裂縫、缺了角，底下堆著沙
  const a_pillar = (g, x, y, h, o = {}) => {
    const { r = 7, lean = 0, seed = 1, band = 0, cap = 0 } = o, J = [0]; while (J[J.length - 1] < h) J.push(J[J.length - 1] + 9 + Math.floor(H(J.length, 1, seed) * 7)); const off = J.map((_, i) => (H(i, 2, seed) - 0.5) * 1.8);
    g.save(); try { g.globalAlpha = 0.34; for (let i = 0; i < h * 0.62; i++) { const sx = x + i * 1.25, sy = y - 1 + i * 0.3, w = r * 0.9; g.fillStyle = '#4a2440'; g.fillRect(R0(sx - 1), R0(sy - w * 0.3), 2, R0(w * 0.62)); } } finally { g.restore(); }
    paint(g, x - r - 5 + Math.min(0, lean * h), y - h - 6, x + r + 6 + Math.max(0, lean * h), y + 1, (X, Y) => {
      const k = y - Y; let j = 0; while (j + 1 < J.length && J[j + 1] <= k) j++; const cx = x + lean * k + off[j], cp = cap && k > h - 7 ? 2.4 + (k > h - 3 ? 1 : 0) : 0, R = r + cp - k * 0.012, u = (X + 0.5 - cx) / R; if (Math.abs(u) > 1) return null; const th = Math.asin(u), brk = h - Math.abs(N(X * 0.34, 3, seed) - 0.3) * 8 - (cap ? 0 : (u + 1) * 2.4); if (k > brk) return null;
      if (Math.abs(u) > 0.8 && N(X * 0.5, Y * 0.34, seed + 7) > 0.66 && !cp) return null; const fl = Math.sin(th * 8.4 + 0.5), jn = k - J[j], cr = Math.abs(N(X * 0.16, Y * 0.1, seed + 9) - 0.5) < 0.022, bd = band && k > band && k < band + 8; let q = 0.66 - u * 0.36 - (u > 0.5 ? 0.06 : 0) + (N(X * 0.3, Y * 0.3, seed) - 0.5) * 0.24;
      if (cp) q += (k > h - 2 ? 0.22 : k < h - 5.4 ? -0.24 : 0); else if (bd) { const c = Math.floor((th + 2) * 3.4), m = ((th + 2) * 3.4) % 1, z = k - band; q += z < 1 || z > 7 ? -0.26 : Math.abs(m - 0.5) * 7 + Math.abs(z - 4) * 0.9 < 2.6 ? (c & 1 ? 0.2 : -0.28) : 0.02; } else q += fl > 0.5 ? 0.1 : fl < -0.55 ? -0.2 : 0;
      if (jn < 1 && j) q -= 0.34; else if (jn < 2 && j) q += 0.14; if (cr) q -= 0.36; if (k > brk - 1.6) q += 0.26; if (k < 7) q -= (7 - k) * 0.02; return pick(STN, q, X, Y); });
    paint(g, x - r - 12, y - 7, x + r + 14, y + 4, (X, Y) => { const u = (X - x - 1) / (r + 11), t = y - 6 * Math.pow(Math.max(0, 1 - Math.abs(u) ** 1.4), 1.2) + 1 + (N(X * 0.3, 1, seed) - 0.5) * 1.6; if (Y < t || Math.abs(u) > 1 || (Y > y && a_bay(X, Y) < (Y - y) / 4)) return null; return pick(u > 0.16 ? SDW : SD, u > 0.16 ? 0.6 + u * 0.3 : 0.76 - (Y < t + 1 ? -0.2 : 0) + (N(X * 0.3, Y * 0.5, seed) - 0.5) * 0.2, X, Y); });
  };
  // 駱駝刺：一蓬灰綠的細枝，帶一點點粉紅色的小花
  const a_thorn = (g, x, y, w, h, seed = 1) => { P.shadow(g, x + w * 0.24, y, w * 0.56, 2, 0.26, '#5a2c34'); for (let i = 0; i < w * 1.5; i++) { const a = (H(i, 1, seed) - 0.5) * 2, l = h * (0.55 + H(i, 2, seed) * 0.5) * (1 - Math.abs(a) * 0.3), x1 = x + a * w * 0.56, c = H(i, 3, seed); a_cord(g, x + a * w * 0.26, y - Math.abs(a) * 1.4, x1, y - l, [a * 3, -l * 0.1], (t) => (t < 0.24 ? '#6a4c3c' : c > 0.66 ? '#c0b070' : c > 0.33 ? '#8a8a50' : '#5c5e44')); for (let j = 0; j < 4; j++) { const u = 0.4 + j * 0.17, X = x + a * w * (0.12 + 0.44 * u), Y = y - l * u; a_dot(g, X + (H(i, j, seed) > 0.5 ? 1 : -1), Y - 1, H(j, i, seed) > 0.84 ? '#f08a94' : c > 0.5 ? '#a8a860' : '#6c7448'); } } };
  // 沙丘上被風吹歪的草
  const a_reed = (g, x, y, n, h, seed = 1) => { for (let i = 0; i < n * 2; i++) { const X = x + (H(i, 1, seed) - 0.5) * n, l = h * (0.6 + H(i, 2, seed) * 0.6), b = 4 + H(i, 3, seed) * 8, c = H(i, 4, seed); a_cord(g, X, y + H(i, 5, seed) * 2, X + b, y - l, [-b * 0.34, -l * 0.12], (t) => (t > 0.78 ? '#fff0bc' : t < 0.2 ? '#a07838' : c > 0.6 ? '#e4c878' : c > 0.3 ? '#c8a450' : '#a88844')); } };
  // 遠遠走在沙丘上的駱駝隊（兩個駝峰，背著貨）：f 是腳步
  const CAMEL = [['.kk...........', 'kmmk..k..k....', '.kmk.kmkkmk...', '..kmkmLLLLmk..', '..kmmmLLLLmmk.', '...kmmmmmmmmk.', '....kkmkkmkk..', '....k.k..k.k..', '...k...k.k..k.'], ['.kk...........', 'kmmk..k..k....', '.kmk.kmkkmk...', '..kmkmLLLLmk..', '..kmmmLLLLmmk.', '...kmmmmmmmmk.', '....kkmkkmkk..', '....kk....kk..', '....kk....kk..']];
  const camelImg = []; const a_caravan = (g, x, y, f, a = 1) => {
    if (!camelImg.length) for (let i = 0; i < 8; i++) { const c = PX.canvas(14, 9); P.rows(c.getContext('2d'), 0, 0, CAMEL[i & 1], { k: '#6c4038', m: '#b07a4c', L: ['#c84a40', '#3a7a98', '#d8a038', '#6a5a98'][i >> 1] }); camelImg.push(c); }
    g.save(); try { g.globalAlpha = a; for (let i = 0; i < 4; i++) { const X = R0(x + 9 + i * 16); g.drawImage(camelImg[i * 2 + ((f + i) & 1)], X, R0(y(X + 7)) - 7); if (i) a_dot(g, X - 1, R0(y(X)) - 5, '#6c4038'); } const X = R0(x), Y = R0(y(x + 2)) - 6; rr(g, X, Y, 4, 2, '#fff4d8'); rr(g, X + 3, Y + 2, 1, 2, '#fff4d8'); rr(g, X, Y + 2, 3, 1, '#b8785c'); rr(g, X, Y + 3, 4, 3, '#a8485c'); rr(g, X, Y + 3, 1, 3, '#d87078'); rr(g, X + (f & 1 ? 0 : 1), Y + 6, 1, 1, '#6c4038'); rr(g, X + (f & 1 ? 3 : 2), Y + 6, 1, 1, '#6c4038'); rr(g, X + 4, Y + 3, 4, 1, '#8a5a40'); } finally { g.restore(); }
  };
  Kit245.caravan = a_caravan;   // 老蜃打倒以後走遠的駝隊（art-11 的 v246afterwin）
  // ---- 月牙泉市要用的東西：織毯、哈密瓜、葡萄、銅壺、香料堆、羊腿、躺著的駱駝、椰棗樹、毛氈棚 ----
  const WOOD5 = ['#3c2418', '#6a4028', '#96623a', '#c08c54', '#e8bc80'];
  // 織毯：外框、回字邊、中間一格一格的菱花；沒有 flat 就是直直掛著的，下面有流蘇
  const a_rug = (g, x, y, w, h, c, o = {}) => {
    const { c2 = '#1f4a63', gold = '#e8b850', ink = '#f6e6c4', seed = 1, inside, map, fr = true } = o, P5 = (k) => [sh(k, -0.42), sh(k, -0.2), k, sh(k, 0.2), sh(k, 0.4)], A = P5(c), B = P5(c2), G = P5(gold), W = P5(ink);
    const tex = (u, v, X, Y) => { const q = 0.52 + ((Math.floor(u) + Math.floor(v)) & 1 ? 0.06 : -0.04) + (N(X * 0.16, Y * 0.3, seed) - 0.5) * 0.34, e = Math.min(u, v, w - 1 - u, h - 1 - v); if (e < 1) return pick(A, 0.2, X, Y); if (e < 2) return pick(G, q, X, Y); if (e < 5 && w > 16) return (Math.floor(u) + Math.floor(v)) % 4 < 2 ? pick(W, q - 0.08, X, Y) : pick(B, q, X, Y); if (e < (w > 16 ? 6 : 3)) return pick(G, q - 0.16, X, Y);
      const k = (w > 16 ? 5 : 3), cu = u - (w - 1) / 2, n = Math.max(1, Math.round((h - 12) / 13)), s = (h - 12) / n, cv = ((v - 6) % s) - (s - 1) / 2, d = Math.abs(cu) / (w / 2 - k - 0.5) + Math.abs(cv) / (s / 2); return d < 0.22 ? pick(G, q + 0.1, X, Y) : d < 0.46 ? pick(B, q, X, Y) : d < 0.62 ? pick(W, q - 0.06, X, Y) : d < 0.98 ? pick(A, q + 0.16, X, Y) : d < 1.12 ? pick(G, q - 0.1, X, Y) : (Math.abs(cu) + Math.abs(Math.abs(cv) - s / 2)) % 4 < 1 ? pick(W, q - 0.2, X, Y) : pick(A, q - 0.1, X, Y); };
    if (map) { paint(g, map.x0, map.y0, map.x1, map.y1, (X, Y) => { const q = map.at(X, Y); return q && q[0] >= 0 && q[0] < w && q[1] >= 0 && q[1] < h ? tex(q[0], q[1], X, Y) : null; }); return; }
    paint(g, x, y, x + w, y + h, (X, Y) => (inside && !inside(X, Y) ? null : tex(X - x, Y - y, X, Y))); if (fr) for (let i = 0; i < w; i += 2) { rr(g, x + i, y + h, 1, 2 + (H(i, 1, seed) > 0.5 ? 1 : 0), i % 4 ? '#e8d8b0' : '#b89c70'); }
  };
  // 哈密瓜：長長的、皮上有網紋；cut 是切開的，看得到橘紅色的肉和籽
  const a_melon = (g, x, y, r = 5, o = {}) => { const { c = '#c8b048', cut, seed = 1 } = o, C = [sh(c, -0.5), sh(c, -0.26), c, sh(c, 0.24), sh(c, 0.5)], ry = r * 0.72; P.shadow(g, x, y + 1, r, 1, 0.3, '#4a2030'); paint(g, x - r - 1, y - ry * 2 - 1, x + r + 2, y + 1, (X, Y) => { const u = (X + 0.5 - x) / r, v = (Y + 0.5 - y + ry) / ry, d = Math.hypot(u, v); if (d > 1) return null; if (cut) return d > 0.84 ? pick(C, 0.5 - v * 0.2, X, Y) : d > 0.66 ? '#f8e8a8' : d < 0.34 ? (((X * 2 + Y) & 3) === 0 ? '#fff4cc' : '#d8703c') : pick(['#e07838', '#f49c50', '#fcc07c'], 0.6 - v * 0.3, X, Y); const net = Math.abs(Math.sin(u * 5 + v * 3.4 + seed)) < 0.22 || Math.abs(Math.sin(u * 5 - v * 3.8 + seed * 2)) < 0.2; return pick(C, 0.68 - u * 0.3 - v * 0.32 + (net ? 0.2 : -0.02), X, Y); }); if (!cut) { rr(g, x - r, y - ry - 1, 1, 2, '#6a7a34'); a_dot(g, x - r - 1, y - ry - 2, '#4a5a2c'); } };
  // 一串一串的葡萄，從籃子邊邊垂下來
  const a_grape = (g, x, y, n, c, seed = 1) => { const C = [sh(c, -0.5), sh(c, -0.2), c, sh(c, 0.5)]; for (let j = 0; j < n; j++) { const w = Math.max(1, Math.round((n - j) * 0.72)); for (let i = 0; i < w; i++) { const X = R0(x + (i - (w - 1) / 2) * 2), Y = R0(y + j * 1.7); rr(g, X, Y, 2, 2, C[H(i, j, seed) > 0.5 ? 2 : 1]); a_dot(g, X, Y, C[3]); a_dot(g, X + 1, Y + 1, C[0]); } } rr(g, x, y - 2, 1, 2, '#6a5230'); rr(g, x + 1, y - 1, 3, 1, '#5c8a3c'); a_dot(g, x + 2, y - 2, '#8cb85c'); };
  // 銅壺：細長的壺嘴和把手，肚子圓圓的，敲出來的花紋
  const a_ewer = (g, x, y, h = 14, c = '#c8743c') => { const C = [sh(c, -0.52), sh(c, -0.26), c, sh(c, 0.3), sh(c, 0.62)], b = h * 0.3; P.shadow(g, x, y, b + 1, 1, 0.3, '#3a1a24'); paint(g, x - b - 1, y - h, x + b + 2, y, (X, Y) => { const k = (y - Y - 0.5) / h, w = k < 0.1 ? b * 0.7 : k < 0.56 ? b * Math.sqrt(Math.max(0, 1 - ((k - 0.3) / 0.27) ** 2)) + 0.4 : k < 0.8 ? b * 0.32 + 0.3 : k < 0.86 ? b * 0.55 : k < 0.95 ? b * 0.34 : 0.5, u = (X + 0.5 - x) / w; if (Math.abs(u) > 1) return null; return pick(C, 0.7 - Math.abs(u + 0.34) * 0.5 - (k < 0.1 ? 0.16 : 0) + (Math.abs(k - 0.3) < 0.05 ? (X & 1 ? 0.2 : -0.24) : 0), X, Y); }); a_cord(g, x - b + 0.5, y - h * 0.34, x - b - 3, y - h * 0.74, [-1.4, 0], C[2]); a_dot(g, x - b - 4, y - h * 0.76, C[4]); a_cord(g, x + b * 0.4, y - h * 0.78, x + b, y - h * 0.3, [b * 0.9, 0], C[1]); };
  // 香料：一座一座的小尖山，裝在陶盆裡
  const a_spice = (g, x, y, r, c) => { const C = [sh(c, -0.34), sh(c, -0.1), c, sh(c, 0.26)]; paint(g, x - r, y - r - 3, x + r + 1, y - 2, (X, Y) => { const k = (Y + 0.5 - y + r + 3) / (r + 1), u = (X + 0.5 - x) / (r * 0.9 * k); return Math.abs(u) > 1 ? null : pick(C, 0.66 - u * 0.3 + (H(X, Y, r) - 0.5) * 0.3, X, Y); }); rr(g, x - r, y - 3, r * 2 + 1, 1, '#e0a878'); rr(g, x - r, y - 2, r * 2 + 1, 1, '#a8603c'); rr(g, x - r + 1, y - 1, r * 2 - 1, 1, '#7c402c'); };
  // 掛著的羊腿、羊排
  const a_lamb = (g, x, y, k = 0) => P.rows(g, x, y, k ? ['..h..', '..h..', '.wwr.', 'wrwrr', 'wrrwr', 'rwrrd', 'wrwrd', 'rrwrd', 'wrrwd', '.rwrd', '.rrd.', '..d..'] : ['..h..', '..h..', '..b..', '..b..', '..rd.', '.wrrd', '.rrrd', 'wrrrd', 'wrwrd', 'rrwrd', 'rwrdd', '.rrd.'], { h: '#5a4a44', b: '#f6ecd4', w: '#f4d8bc', r: '#c85c48', d: '#8c3434' });
  // 鋪著鞍毯、跪著休息的駱駝；k 是大小，jaw 是嚼東西的時候下巴歪到哪裡
  const a_rest = (g, x, y, o = {}) => {
    const { flip, c = '#c08a54', rug = '#a8343c', jaw = 0, k: z = 1 } = o, C = [sh(c, -0.5), sh(c, -0.3), sh(c, -0.08), sh(c, 0.16), sh(c, 0.38)], W = Math.ceil(48 * z), V = Math.ceil(36 * z), L = PX.canvas(W, V), q = L.getContext('2d'), E = (cx, cy, a, b, k = 0) => (X, Y) => { const d = Math.hypot((X - cx) / a, (Y - cy) / b); return d < 1 ? [d, cy, b, k] : null; }, big = z > 0.8;
    const S = [E(27, 25, 15, 7), E(22, 17, 4.6, 7), E(33, 17, 4.8, 7.4), E(38, 29, 6, 4.4), E(17, 30, 7.4, 2.6), E(42, 32, 4, 2)];
    for (const [nx, ny] of a_smooth([[15, 25], [10, 25], [8, 19], [9, 12], [8, 8]])) S.push(E(nx, ny, 3.2 - (25 - ny) * 0.05, 3.2, 1)); S.push(E(6, 6.4, 4, 2.9, 2), E(2.4 + jaw * 0.4, 8, 2.6, 2, 2), E(9.4, 3.4, 1, 1.6, 2));
    paint(q, 0, 0, W, V, (X, Y) => { const x1 = (X + 0.5) / z, y1 = (Y + 0.5) / z; let b = null; for (const f of S) { const e = f(x1, y1); if (e && (!b || e[3] > b[3] || (e[3] === b[3] && e[0] < b[0]))) b = e; } if (!b) return null; let t = 0.56 - (y1 - b[1]) / b[2] * 0.26 + (N(X * 0.4, Y * 0.4, 3) - 0.5) * 0.36 - (b[0] > 0.84 && y1 > b[1] ? 0.2 : 0); if (y1 < 13 && x1 > 16) t -= 0.2; if (x1 > 6 && x1 < 14 && y1 > 14 && y1 < 26 && ((X + Y) & 1)) t -= 0.14; return pick(C, t, X, Y); });
    const R1 = (X, Y, w, h, k) => rr(q, R0(X * z), R0(Y * z), Math.max(1, R0(w * z)), Math.max(1, R0(h * z)), k); R1(4, 6, 2, 1, '#2a1a20'); R1(0, 7, 1, 1, '#4a2c28'); R1(12, 31.4, 12, 1, C[0]); R1(34, 33, 12, 1, C[0]); if (big) { R1(1, 9, 3, 1, C[0]); R1(16, 29, 2, 1, C[0]); }
    a_rug(q, R0(21 * z), R0(15 * z), R0(14 * z), R0(14 * z), rug, { seed: 4, fr: big, inside: (X, Y) => { const x1 = X / z, y1 = Y / z; return Math.abs(x1 - 27.5) < 6.8 && (y1 > 18 || (x1 > 25 && x1 < 30)); } }); R1(25, 14, 6, 3, '#6a3c28'); R1(25, 14, 6, 1, '#b87c48'); R1(3, 4, 1, 6, '#b83840'); R1(8, 8, 1, 3, '#b83840'); a_cord(q, 4 * z, 9 * z, 14 * z, 24 * z, [2 * z, 3 * z], '#b83840'); if (big) { rr(q, 9, 20, 3, 3, '#e8b850'); a_dot(q, 10, 23, '#8a5a20'); }
    P.shadow(g, x, y, 21 * z, 3 * z, 0.4, '#4a2030'); g.save(); try { if (flip) { g.translate(R0(x) * 2, 0); g.scale(-1, 1); } g.drawImage(L, R0(x - W / 2), R0(y) - V + 2); } finally { g.restore(); }
  };
  // 椰棗樹：樹幹上一圈一圈的老葉痕，葉子一片一片往下垂，底下掛著橘色的果子；sway 是葉子往旁邊擺
  const a_palmTop = (r, seed = 1, pal = ['#12383a', '#1c5440', '#34783f', '#68a84c', '#b8d468']) => [-1, 0, 1].map((sway) => {
    const M = Math.ceil(r * 1.5), c = PX.canvas(M * 2, Math.ceil(r * 2.1)), g = c.getContext('2d'), x = M, y = R0(r * 0.86), L = []; for (let i = 0; i < 15; i++) { const a = -Math.PI * (0.5 + (i - 7) / 7 * 0.68) + (H(i, 1, seed) - 0.5) * 0.2; L.push([a, r * (0.84 + H(i, 2, seed) * 0.3) * (i === 7 ? 0.7 : 1), i]); } L.sort((p, q) => Math.sin(p[0]) - Math.sin(q[0]) || p[2] - q[2]);
    for (const [a, l, i] of L) { const dx = Math.cos(a) + (i === 7 ? 0.2 : 0), up = -Math.sin(a), n = Math.ceil(l); for (let k = 0; k <= n; k++) { const u = k / n, X = x + dx * l * u + sway * u * u * 2.2, Y = y - up * l * 0.66 * u + u * u * l * (0.42 + 0.4 * Math.abs(dx)), s = Math.sign(dx) || 1, lf = Math.sin(Math.min(1, u * 1.1 + 0.1) * Math.PI) * r * 0.25 + 1; for (const d of [-1, 1]) for (let j = 0; j < lf; j++) { if (((k + (d > 0 ? 1 : 0)) & 1) && j > 0) continue; a_dot(g, X + s * j * 0.5, Y + (d > 0 ? j * 0.95 : -j * 0.3 + j * j * 0.06), pal[d < 0 ? (j < 1 ? 4 : 3) : j > lf - 1.6 ? 1 : (i % 3 === 0 ? 1 : 2)]); } a_dot(g, X, Y, u < 0.9 ? pal[4] : pal[3]); } }
    for (const [dx, n] of [[-3, 5], [3, 4], [0, 6]]) for (let j = 0; j < n; j++) for (let i = 0; i < 3; i++) { const q = H(i + dx, j, seed); rr(g, x + dx + i - 1, y + 2 + j, 1, 1, q > 0.7 ? '#fcc05c' : q > 0.3 ? '#d87c34' : '#8c3c28'); } return { c, x: M, y };
  });
  const a_palm = (g, x, y, h, lean, seed = 1) => { const at = (k) => x + lean * h * Math.pow(k / h, 1.7); P.shadow(g, x + 8, y, 11, 2, 0.3, '#4a2030'); for (let k = -2; k < h; k++) { const c = at(Math.max(0, k)), w = k < 3 ? 3 - k * 0.2 : 2.3 - k / h * 0.7; for (let X = Math.floor(c - w); X <= c + w; X++) { const u = (X + 0.5 - c) / w; if (Math.abs(u) > 1) continue; const z = (k + Math.abs(u) * 2.4) % 4, q = 0.68 - u * 0.44 + (z < 1 ? -0.34 : z < 2 ? 0.16 : 0) + (H(X, k, seed) - 0.5) * 0.2; a_dot(g, X, y - k, pick(['#3c2424', '#6a4030', '#9a6840', '#c8985c', '#ecc88c'], q, X, y - k)); } } return [R0(at(h)), y - h]; };
  // 毛氈棚：幾根木桿撐著一大塊織花的氈，中間垂下去，邊邊一排流蘇
  const a_shade = (g, x0, x1, y, o) => {
    const { c = '#b03c38', c2 = '#f0dcb0', c3 = '#24506c', h = 44, d = 16, n = 2, seed = 1, sag = 4 } = o, W = x1 - x0, P5 = (k) => [sh(k, -0.46), sh(k, -0.24), k, sh(k, 0.18), sh(k, 0.36)], A = P5(c), B = P5(c2), D = P5(c3), yt = y - h, dip = (u) => { const q = u * n - Math.floor(u * n); return Math.sin(q * Math.PI) * sag; };
    for (let i = 0; i <= n; i++) { const X = x0 + 3 + (W - 7) * i / n; rr(g, X, yt + 4, 2, h - 4, WOOD5[1]); rr(g, X, yt + 4, 1, h - 4, WOOD5[3]); for (let k = 0; k < 3; k++) rr(g, X, yt + 16 + k * 2, 2, 1, c2); }
    paint(g, x0 - 2, yt - 3, x1 + 2, yt + d + sag + 6, (X, Y) => { const u = cl((X + 0.5 - x0) / W), e = Math.min(X - x0 + 2, x1 + 1 - X), t0 = yt + dip(u) * 0.7 - 1 + Math.max(0, 3 - e) * 0.6, t1 = yt + d + dip(u), ph = ((X - x0) % 6) / 6, sc = t1 + 2.4 * Math.sin(ph * Math.PI); if (Y < t0 || Y > sc) return null; const v = (Y - t0) / (t1 - t0), f = Math.sin((u * n % 1) * Math.PI * 2 + 0.8) * 0.12 + Math.sin(X * 0.55 + seed) * 0.05, q = 0.72 - v * 0.34 + f + (N(X * 0.2, Y * 0.3, seed) - 0.5) * 0.24; if (Y < t0 + 1) return pick(B, 0.96, X, Y); if (v > 1) return pick(ph < 0.5 ? A : B, q - 0.02, X, Y); if (v > 0.92) return pick(D, 0.3, X, Y);
      const m = (Y - t0) / (t1 - t0) * 14, r = Math.floor(m); if (r === 2 || r === 11) return pick(B, q, X, Y); if (r === 3 || r === 10) return pick(D, q, X, Y); if (r > 3 && r < 10) { const dd = Math.abs(((X - x0 + 2) % 10) - 4.5) + Math.abs(m - 7) * 1.3; return dd < 1.5 ? pick(['#a87020', '#e8b040', '#ffdf80'], q, X, Y) : dd < 2.9 ? pick(D, q, X, Y) : dd < 4 ? pick(B, q, X, Y) : pick(A, q, X, Y); } return pick(A, q, X, Y); });
    for (let X = x0 + 2; X < x1; X += 6) { const u = (X - x0) / W, Y = yt + d + dip(u) + 2; rr(g, X + 1, Y, 1, 3, '#f0c860'); a_dot(g, X + 1, Y + 3, '#c83a34'); }
  };
  // 氈房：一圈木架撐著厚厚的白氈，頂上開一個洞，繞著兩道織花的帶子
  const a_yurt = (g, x, y, r, h) => { const F = ['#7c6a6c', '#a89890', '#ccbeac', '#e8dcc4', '#fbf4e0']; P.shadow(g, x + 3, y, r + 3, 3, 0.4, '#4a2030'); paint(g, x - r - 2, y - h - 2, x + r + 3, y + 1, (X, Y) => { const k = (y - Y - 0.5) / h, w = k < 0.5 ? r : r * Math.pow(Math.max(0, 1 - ((k - 0.5) / 0.5) ** 1.5), 0.62) + 1.6, u = (X + 0.5 - x) / w; if (Math.abs(u) > 1 || k > 1) return null; if (Math.abs(X + 0.5 - x) < 5 && k < 0.44) return Math.abs(X + 0.5 - x) > 4 || k > 0.4 ? '#8a3430' : ((X + Y) % 4 < 1 ? '#e8b850' : (X - x) & 1 ? '#24506c' : '#b84438'); if (k > 0.93) return '#4a3a3c'; const b1 = Math.abs(k - 0.5) < 0.06, b2 = Math.abs(k - 0.2) < 0.022; if (b1) return ((X + 40) >> 1) % 3 === 0 ? '#e8b850' : Math.abs(k - 0.5) > 0.045 ? '#8a3430' : '#b84438'; if (b2) return '#8a6a4c'; const rope = k > 0.56 && Math.abs(Math.sin(u * 7)) < 0.14; return pick(F, 0.72 - u * 0.36 - (k < 0.06 ? 0.2 : 0) - (rope ? 0.3 : 0) + (N(X * 0.24, Y * 0.3, 7) - 0.5) * 0.24 + (k > 0.5 && k < 0.6 ? -0.12 : 0), X, Y); }); };
  const HD1 = {};
  // 沙漠的盡頭有一座城，塔尖一閃一閃的；走過去又退得遠遠的
  const a_farCity = (g, cx, y, o = {}) => {
    const { pal = ['#a07c90', '#c49c94', '#e0bc9c', '#f6dcb0', '#fff2d0'] } = o, tips = [];
    for (const [dx, w, h, k] of [[-31, 10, 5, 0], [31, 9, 6, 0], [-23, 12, 8, 0], [22, 12, 9, 1], [-14, 5, 15, 2], [14, 5, 17, 2], [-7, 11, 11, 0], [8, 10, 10, 0], [0, 12, 13, 1], [-27, 4, 10, 2], [27, 4, 12, 2]]) {
      const x = cx + dx; paint(g, x - w / 2, y - h, x + w / 2, y, (X, Y) => { const u = (X + 0.5 - x) / (w / 2), e = Y - y + h; if (!k && e < 1 && (X & 1)) return null; if (k < 2 && Math.abs(((X - x + 40) % 4) - 1.5) < 1 && e > 3 && e < 6) return pal[1]; if (!dx && Math.abs(u) < 0.34 && Y > y - 6) return Y === y - 6 && Math.abs(u) > 0.2 ? pal[3] : pal[0]; return pick(pal, 0.66 - u * 0.3 + (e < 1 ? 0.2 : 0), X, Y); });
      if (k) { const r = w / 2 + (k === 2 ? 0.6 : -1), H1 = k === 2 ? 4 : 5; paint(g, x - r, y - h - H1, x + r, y - h, (X, Y) => { const u = (X + 0.5 - x) / r, v = (y - h - Y - 0.5) / H1; return Math.hypot(u, v) > 1 ? null : pick(k === 2 ? ['#b87850', '#e8a860', '#ffdc90'] : ['#5a98a0', '#8cc4b8', '#d0ecd0'], 0.74 - u * 0.4, X, Y); }); a_dot(g, x, y - h - H1 - 1, '#fff2c0'); a_dot(g, x, y - h - H1 - 2, '#ffe09a'); tips.push([x, y - h - H1 - 2]); }
    }
    for (let Y = y - 5; Y < y + 2; Y++) for (let X = cx - 42; X < cx + 42; X++) if (a_bay(X, Y) < (Y - y + 5) / 6) a_dot(g, X, Y, '#fadca0'); return tips;
  };
  FLOOR_ART.hd1 = (g, R) => {
    P.ditherGrad(g, 0, 100, ['#3a86a8', '#58a2b4', '#82c0b8', '#b6d6b4', '#e8dea4', '#fcd088']); for (let r = 4; r > 0; r--) P.ditherGlow(g, 84, 34, 17 + r * 7, '#fff4c8', 0.1); paint(g, 68, 18, 101, 51, (x, y) => { const d = Math.hypot(x + 0.5 - 84, y + 0.5 - 34); return d < 11.6 ? '#fffce4' : d < 13.4 ? '#fff0a8' : d < 14.6 ? pick(['#fbd888', '#fff0a8'], 0.5, x, y) : null; });
    for (const [x, y, w, s] of [[214, 30, 92, 1], [262, 44, 84, 2], [176, 52, 60, 3], [24, 62, 70, 4], [300, 20, 50, 5]]) paint(g, x - w / 2, y - 4, x + w / 2, y + 4, (X, Y) => { const u = (X - x) / (w / 2), v = (Y - y + Math.sin(X * 0.05 + s) * 1.4) / 3.2, d = Math.abs(u) ** 2 + v * v + (N(X * 0.07, Y * 0.8, s) - 0.5) * 1.5; return d > 0.8 || a_bay(X, Y) > (0.9 - d) * 1.5 ? null : v < 0 ? '#fdf2d0' : '#dce4c0'; });   // 被風吹散的薄雲
    P.range(g, 93, 9, { seed: 12, n: 9, c: '#d8a88c', lit: '#ecc49c', dark: '#b88a88', mist: '#fcd89c', haze: 0.7 }); { const A = a_hold(g); HD1.tips = a_farCity(g, 168, 92); const B = a_hold(g), m = a_mask.hd1s = new Uint8Array(57600); delete a_lid.hd1s; for (let i = 0; i < 30080; i++) m[i] = [i - 1, i, i + 1].some((j) => A[j * 4] !== B[j * 4] || A[j * 4 + 2] !== B[j * 4 + 2]) ? 0 : 1; } P.mistBand(g, 84, 96, '#fce0a4', 0.5, true); paint(g, 0, 94, 320, 128, (x, y) => pick(['#d8a078', '#ecc08c', '#f8d8a0', '#fdeabc'], 0.62 - (y - 94) * 0.012 + (N(x * 0.02, y * 0.5, 9) - 0.5) * 0.9 + (y < 95 ? 0.3 : 0), x, y));
    const FAR = ['#a86c50', '#c48858', '#dca870', '#f0c88c', '#fae0ac', '#fff4d4'], FARW = ['#8c5c58', '#a86e5a', '#c08862', '#d4a06e', '#e6ba80', '#f4d098'];
    a_dune(g, { p: [70, 87], a: 130, b: 120, h: 34, ridge: [[70, 87], [79, 96], [76, 108], [88, 124], [90, 142]], pal: FAR, pal2: FARW, seed: 3, y1: 152, rip: 0.8 });
    a_dune(g, { p: [252, 82], a: 130, b: 130, h: 40, ridge: [[252, 82], [262, 92], [256, 106], [266, 122], [270, 142]], pal: FAR, pal2: FARW, seed: 4, y1: 152, rip: 0.8 });
    HD1.crest = a_dune(g, { p: [158, 102], a: 120, b: 130, h: 30, ridge: [[158, 102], [170, 111], [167, 123], [180, 136], [184, 150]], pal: ['#9c5c40', '#bc7a48', '#d89c5c', '#f0c078', '#fbdc9c', '#fff2c8'], pal2: ['#7c4a48', '#98584a', '#b4704e', '#cc8c5a', '#e2a86c', '#f4c688'], seed: 5, y1: 152, rip: 0.9 });
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; a_dot(g, 126 + Math.cos(a) * 25 + (i & 1), 123 + Math.sin(a) * 5.4 + Math.cos(a) * -3.4, '#ac683a'); }   // 一排腳印，繞了一圈又回到原來的地方
    const hold = a_hold(g); HD1.far = a_far(g, 'hd1'); a_pillar(g, 46, 138, 58, { r: 7, seed: 2, band: 34 }); a_pillar(g, 84, 137, 30, { r: 7, lean: 0.1, seed: 5 }); a_pillar(g, 268, 138, 66, { r: 7, lean: -0.05, seed: 8, band: 40, cap: 1 }); a_pillar(g, 300, 142, 36, { r: 7, lean: 0.14, seed: 11 });
    // 蹲在斷掉的石柱上的小狐狸，耳朵比臉還大
    P.rows(g, 82, 95, ['o.........o', 'oo.......od', 'opo.....opd', 'oppo...oppd', '.dpooooopd.', '.ooooooood.', '.ookoookod.', '.owwwnwwwd.', '..dwwwwwd..', '...ddddd...', '..dowwwod..', '..dowwwod.t', '..dowwwodtt', '..ddwdwddtb'], { o: '#fbce88', d: '#a86840', p: '#e88c80', k: '#2c1a28', w: '#fff8e4', n: '#5a3038', t: '#d89450', b: '#6c4038' });
    a_dune(g, { p: [22, 133], a: 90, b: 150, h: 16, ridge: [[22, 133], [34, 138], [36, 146], [46, 158]], seed: 6 }); a_dune(g, { p: [300, 133], a: 150, b: 70, h: 16, ridge: [[300, 133], [306, 139], [304, 147], [312, 160]], seed: 7 });
    a_dune(g, { p: [150, 138], a: 170, b: 180, h: 8, ridge: [[150, 138], [166, 143], [170, 150], [164, 159], [170, 169], [188, 182]], seed: 8 });
    // 駱駝的骨頭，脖子上的鈴還在
    { const B = ['#7c5a54', '#b89c84', '#e4d2b0', '#fff8e0'], x = 182, y = 168; P.shadow(g, x + 12, y + 1, 24, 3, 0.45, '#3c1c28'); for (let i = 0; i < 6; i++) { const X = x + 10 + i * 5, h = 9 + Math.sin((i + 1) / 7 * Math.PI) * 5; a_cord(g, X + 2, y - h + 2, X + 1, y, [3, 0], B[0]); a_cord(g, X, y - h, X - 2, y + 1, [-3.4, 0], (t) => (t < 0.5 ? B[3] : t < 0.8 ? B[2] : B[1])); } for (let i = 0; i < 9; i++) { const X = x + 4 + i * 4, Y = y - 6 - Math.sin((i + 1) / 10 * Math.PI) * 9; rr(g, X, Y, 3, 2, B[2]); rr(g, X, Y, 2, 1, B[3]); a_dot(g, X + 1, Y - 1, B[3]); a_dot(g, X + 3, Y + 1, B[0]); }
      P.rows(g, x - 14, y - 9, ['.........aaaa...', '......aaabbbba..', '..aaaabbbkkbbba.', '.abbbbbbbkkbbcc.', 'abbcbbbbbbbbbcc.', 'akbbbccccccbbc..', '.cdcdcdc..cccc..', '..aabbbaaaccc...'], { a: B[3], b: B[2], c: B[1], d: B[0], k: '#4a2a34' }); a_cord(g, x - 1, y - 3, x + 3, y + 3, [1, 1], '#b83840'); P.rows(g, x + 1, y + 1, ['..aa..', '.abbc.', '.abbc.', 'abbbbc', 'dddddd'], { a: '#fff0a8', b: '#e0a840', c: '#a86c28', d: '#6c4420' }); }
    HD1.flow = [a_flow([[230, 91], [216, 102], [214, 112], [200, 124]], 9, 1, 3.4, ['#f6d8a0', '#fae4b8', '#e0ac74', '#fffaea'], 1), a_flow([[170, 145], [194, 149], [214, 158], [236, 170], [256, 182]], 26, 1.6, 8, ['#b8703f', '#c8844a', '#e8ac60', '#ffe09a'], 3), a_flow([[146, 140], [122, 146], [104, 156], [84, 170], [58, 182]], 24, 1.6, 8, ['#f6d08c', '#fbdc98', '#dc9c54', '#fffbe0'], 4), a_flow([[284, 137], [262, 142], [246, 149], [232, 158]], 9, 1, 3.4, ['#c07a48', '#cc8a50', '#e8ac60', '#ffe09a'], 5)]; for (const f of HD1.flow) f.bed(g);
    a_thorn(g, 12, 174, 26, 17, 3); a_reed(g, 30, 176, 9, 11, 4); a_thorn(g, 302, 176, 30, 18, 6); a_reed(g, 280, 178, 9, 11, 7); a_reed(g, 62, 138, 7, 8, 9); a_reed(g, 286, 139, 8, 9, 10);
    a_front('hd1', hold, g); a_plate('hd1', g); { const back = a_layer((q) => q.drawImage(g.canvas, 0, 0)); a_caravan(g, 101, HD1.crest, 0); a_over(g, back, hold); } for (const f of HD1.flow) f.run(g, 0); HD1.steps(g, 3.4);
    return { L: [], fx: ['dust'] };
  };
  // 沙上自己冒出來的腳印，一步一步往沙丘上面走，走沒幾步，前面的就被沙子填平了
  HD1.steps = (g, t) => { const u = (t * 1.3) % 20; for (let i = 0; i < 11; i++) { const age = u - i; if (age < 0 || age > 7) continue; const k = i / 10, x = 138 + Math.sin(k * 2.2) * 13 + (i & 1 ? 2.4 : -1) * (1 - k * 0.5), y = 177 - k * 33, w = k < 0.5 ? 3 : 2; alpha(g, Math.min(1, (7 - age) / 5) * 0.85, () => { rr(g, x, y, w, k < 0.4 ? 2 : 1, '#b87440'); rr(g, x, y + (k < 0.4 ? 2 : 1), w, 1, '#fff6d0'); }); } };
  live('hd1', (g, t) => {
    const c = HD1.far; if (!c || !HD1.crest) return;
    a_wipe(g, 'hd1', 50, 94, 130, 39); for (let y = 74; y < 101; y++) { const k = Math.sin(t * 1.7 + y * 0.62) + Math.sin(t * 1.15 - y * 0.31) * 0.6, d = k > 0.9 ? 1 : k < -0.9 ? -1 : 0; if (d) g.drawImage(c, 0, y, 320, 1, d, y, 320, 1); } a_cover(g, 'hd1s', 0, 74, 320, 20, 'hd1');   // 地平線上的熱氣，遠遠的那座城晃來晃去，天空不動
    for (const [x, y] of HD1.tips || []) { const k = Math.sin(t * 1.9 + x * 1.3); if (k > 0.82) { rr(g, x, y - 1, 1, 3, '#ffffff'); rr(g, x - 1, y, 3, 1, '#ffffff'); } }
    const p = (t / 54 + 0.28) % 1; a_caravan(g, 128 - p * 72, HD1.crest, Math.floor(t * 2.4) & 1, cl(Math.min(p, 1 - p) * 9)); a_cover(g, 'hd1', 0, 70, 320, 70);
    a_wipe(g, 'hd1', 40, 134, 280, 46); a_wipe(g, 'hd1', 194, 94, 44, 36); a_wipe(g, 'hd1', 210, 86, 28, 8); a_cover(g, 'hd1', 194, 86, 44, 44); for (const f of HD1.flow) f.run(g, t); HD1.steps(g, t);
    for (let i = 0; i < 8; i++) { const q = (t * 1.6 + i / 8) % 1; rr(g, 53 + (i & 1), 103 + q * 31, 1, 2, i % 3 ? '#fbdc94' : '#fff8d8'); }   // 石柱的裂縫裡漏下來的沙
    for (const [x, y, n] of [[70, 86, 5], [252, 81, 5], [158, 101, 4], [150, 137, 6], [300, 132, 4]]) for (let i = 0; i < n; i++) { const q = (t * 0.5 + i / n + x * 0.01) % 1; alpha(g, (1 - q) * 0.8, () => rr(g, x + q * 26, y - 1 - Math.sin(q * 2.2) * 4 + H(i, 1, x) * 3, 2, 1, '#fff8dc')); }   // 稜線上被風帶走的沙
    for (let i = 0; i < 9; i++) { const q = (t * (0.16 + H(i, 3, 1) * 0.12) + H(i, 1, 1)) % 1; alpha(g, Math.sin(q * Math.PI) * 0.5, () => rr(g, q * 360 - 20, 140 + H(i, 2, 1) * 36 + Math.sin(q * 9 + i) * 2, 6 + H(i, 4, 1) * 8, 1, '#fff2c8')); }   // 貼著地面吹過去的沙
    if (Math.sin(t * 0.9) > 0.86) { rr(g, 85, 101, 1, 1, '#a86840'); rr(g, 89, 101, 1, 1, '#a86840'); }   // 小狐狸眨眼睛
  });
  const HD2 = {};
  FLOOR_ART.hd2 = (g, R) => {
    P.ditherGrad(g, 0, 104, ['#1c5484', '#2f78a0', '#58a4b4', '#98c8b8', '#d8dcb0', '#f8d08c']);
    for (const [x, y, w, s] of [[120, 24, 110, 1], [206, 38, 80, 2], [70, 44, 60, 3], [284, 20, 60, 4]]) paint(g, x - w / 2, y - 4, x + w / 2, y + 4, (X, Y) => { const u = (X - x) / (w / 2), v = (Y - y + Math.sin(X * 0.05 + s) * 1.4) / 3, d = u * u + v * v + (N(X * 0.07, Y * 0.8, s) - 0.5) * 1.5; return d > 0.8 || a_bay(X, Y) > (0.9 - d) * 1.3 ? null : v < 0 ? '#dcecd8' : '#a8d0c8'; });
    const FAR = ['#a8684c', '#c4885c', '#dca874', '#eec48c', '#f8dcac', '#fff0cc'], FARW = ['#8c5854', '#a86e58', '#c08862', '#d4a06e', '#e6ba80', '#f4d098'];
    paint(g, 0, 90, 320, 112, (x, y) => pick(FAR, 0.66 + (N(x * 0.03, y * 0.4, 3) - 0.5) * 0.5, x, y)); a_dune(g, { p: [60, 58], a: 120, b: 150, h: 48, ridge: [[60, 58], [74, 70], [70, 86], [92, 108]], pal: FAR, pal2: FARW, seed: 3, y1: 114, rip: 0.8, hz: 40 }); a_dune(g, { p: [262, 52], a: 150, b: 110, h: 54, ridge: [[262, 52], [276, 66], [270, 84], [292, 108]], pal: FAR, pal2: FARW, seed: 4, y1: 114, rip: 0.8, hz: 40 });
    // 月牙形的泉水：bank 是靠市集那一邊的岸、shore 是靠我們這一邊
    const bank = (x) => { const a = Math.abs(x + 0.5 - 165), b = a < 104 ? 108 + 13 * Math.sqrt(1 - (a / 104) ** 2) : 108; return Math.max(b, 118 - 18 * Math.sqrt(Math.max(0, 1 - (a / 130) ** 2))); }, shore = (x) => { const a = Math.abs(x + 0.5 - 165) / 130; return a > 1 ? -1 : 118 + 18 * Math.sqrt(1 - a * a); }, wob = (x, k) => (N(x * 0.13, k, 5) - 0.5) * 2.4, water = (x, y) => y >= bank(x) + wob(x, 1) && y < shore(x) + wob(x, 2);
    const near = (x, y) => { const s = shore(x), b = bank(x); return s < 0 ? cl(1 - (Math.abs(x - 165) - 130) / 26) * cl(1 - Math.abs(y - 117) / 12) : y < b ? cl(1 - (b - y) / 13) : cl(1 - (y - s) / 9); };
    P.earth(g, 104, '#d8a868', { hz: 62, seed: 3, grass: ['#2c5a3c', '#47803f', '#6a9a4c', '#96b858', '#c8d474'], tufts: 60, y1: 180, stones: 10, stoneC: '#b89878', lawn: (x, y) => near(x, y) * 0.95, tone: (x, y) => (y > 142 ? -0.02 : 0.05) + (N(x * 0.02, y * 0.05, 8) - 0.5) * 0.2 });
    const P1 = [[28, 128, 62, 0.16, 21, 1], [45, 122, 44, -0.18, 18, 2], [290, 124, 62, -0.16, 21, 3], [306, 130, 48, 0.12, 18, 4], [151, 104, 42, 0.12, 15, 5]], tops = P1.map(([x, y, h, l, r, s]) => [...a_palm(g, x, y, h, l, s), a_palmTop(r, s)]); HD2.tops = tops;
    const top = (q) => { for (const [x, y, F] of q || tops) g.drawImage(F[1].c, x - F[1].x, y - F[1].y); };
    // ---- 對岸的市集：賣毯子的、彈琴的、烤肉的、賣瓜的、賣銅器和香料的。人都沒有影子 ----
    const F = { outfit: 'desert', bangs: 'neat', eye: 'smile' }, man = (x, y, look, cut = 17) => P.folk(g, x, y, { fig: F, ...look }, { cut });
    a_yurt(g, 130, 108, 15, 25);
    a_rug(g, 65, 84, 15, 22, '#b8343c', { c2: '#1f4a63', seed: 1 }); a_rug(g, 83, 84, 12, 18, '#2c6a8c', { c2: '#8c2c3c', seed: 2 }); a_rug(g, 98, 84, 12, 21, '#c88434', { c2: '#5a2c4c', seed: 3 }); a_shade(g, 60, 114, 112, { c: '#b03c38', c3: '#24506c', h: 47, n: 2, seed: 1, sag: 3 });
    man(90, 113, { skin: '#d8a078', hair: '#3a2320', style: ['kerchief', 'sidebraid'], acc: '#c84a50', cloth: '#7a3a6a', clothS: '#542648', accent: '#f0c860', pants: '#4a2840' });
    for (const [x, y, w, c, k] of [[62, 113, 17, '#a8343c', '#e8b850'], [64, 109, 14, '#2c6a8c', '#f0dcb0'], [98, 113, 18, '#4a7a50', '#e8b850'], [101, 109, 13, '#c88434', '#8c2c3c']]) { const C = [sh(c, -0.45), sh(c, -0.2), c, sh(c, 0.25)]; paint(g, x, y - 4, x + w, y, (X, Y) => (X > x + w - 4 ? (Math.hypot(X - x - w + 2.5, Y - y + 2.5) < 1 ? '#3a2428' : pick([sh(k, -0.3), k, sh(k, 0.3)], 0.6, X, Y)) : (X - x) % 5 === 2 ? k : pick(C, 0.8 - (Y - y + 4) * 0.2, X, Y))); }   // 捲起來的毯子
    // 彈琴的坐在小毯子上
    a_rug(g, 0, 0, 30, 14, '#3a7a6a', { c2: '#8c2c3c', seed: 5, map: { x0: 120, y0: 112, x1: 160, y1: 120, at: (X, Y) => { const v = (Y - 112) * 2, u = X - 124 - (7 - (Y - 112)) * 0.5; return [u, v]; } } });
    man(140, 119, { skin: '#c88a5a', hair: '#241a20', style: ['turban', 'mustache'], acc: '#3a78a8', cloth: '#d8a040', clothS: '#a8702c', accent: '#b83840', pants: '#5a3a2a' }, 13); paint(g, 133, 113, 148, 118, (X, Y) => { const d = Math.hypot((X + 0.5 - 140.5) / 7, (Y + 0.5 - 115.5) / 2.4); return d > 1 ? null : pick(['#3c2620', '#5a3a2a', '#7c5438'], 0.7 - d * 0.3, X, Y); });
    a_cord(g, 139, 113, 149, 104, 0, '#7a4420'); rr(g, 148, 103, 3, 2, '#4a2818'); paint(g, 133, 109, 141, 117, (X, Y) => { const d = Math.hypot((X + 0.5 - 137) / 3.6, (Y + 0.5 - 113) / 3.3); return d > 1 ? null : d < 0.3 ? '#4a2418' : pick(['#8a4a24', '#c47c3c', '#f0b468'], 0.72 - (X - 137) * 0.06 - (Y - 113) * 0.08, X, Y); }); HD2.lute = [141, 112];
    // 烤肉攤：架子上掛著羊腿，鐵槽裡是炭火，肉串排成一排
    rr(g, 153, 86, 2, 27, '#5a3422'); rr(g, 153, 86, 1, 27, '#9a6840'); rr(g, 175, 86, 2, 27, '#5a3422'); rr(g, 175, 86, 1, 27, '#9a6840'); rr(g, 151, 85, 28, 2, '#6a4028'); rr(g, 151, 85, 28, 1, '#c08c54'); a_lamb(g, 156, 86, 0); a_lamb(g, 162, 86, 1); a_lamb(g, 168, 86, 0);
    P.shadow(g, 166, 114, 16, 2, 0.4, '#4a2030'); for (const x of [153, 159, 172, 178]) rr(g, x, 106, 1, 8, '#2c2430'); paint(g, 151, 102, 181, 108, (X, Y) => pick(['#241c26', '#3c323c', '#5c505a', '#8a7c80'], 0.5 - (Y - 102) * 0.1 + (Y === 102 ? 0.4 : 0), X, Y)); for (let i = 0; i < 26; i++) rr(g, 153 + i, 103, 1, 1, H(i, 2, 4) > 0.5 ? '#ff8a30' : '#c8402c'); for (let i = 0; i < 9; i++) { const x = 153 + i * 3; rr(g, x, 98, 2, 4, i & 1 ? '#a85430' : '#8c4028'); a_dot(g, x, 98, '#e89858'); a_dot(g, x + 1, 100, '#f4d0a0'); a_dot(g, x, 102, '#d8d4cc'); a_dot(g, x, 104, '#e8e4dc'); }
    // 賣瓜的：蘆葦編的棚子，棚邊掛滿葡萄，檯子上堆著哈密瓜
    for (const x of [183, 217]) { rr(g, x, 74, 2, 39, WOOD5[1]); rr(g, x, 74, 1, 39, WOOD5[3]); } man(204, 107, { skin: '#c88a5a', hair: '#2b2230', style: ['turban', 'beard'], acc: '#f0e6cc', cloth: '#3f7a5c', clothS: '#2a5844', accent: '#e0b040', pants: '#4a3a2a' });
    paint(g, 180, 70, 222, 82, (X, Y) => { const e = 79 + (N(X * 0.9, 2, 3) - 0.3) * 5, t = 72 + Math.sin((X - 180) / 42 * Math.PI) * -1.5 + (X & 1); return Y < t || Y > e ? null : pick(['#6a5028', '#9c7c3c', '#c8a450', '#e8cc78', '#fbecb0'], 0.72 - (Y - t) * 0.05 + ((X * 3 + (Y >> 1)) % 4 < 1 ? -0.24 : 0) + (H(X, Y, 6) - 0.5) * 0.3 - (Math.abs(Y - 76) < 1 ? 0.24 : 0), X, Y); });
    for (const [x, n, c] of [[186, 5, '#7a4a9c'], [193, 4, '#98c050'], [212, 5, '#7a4a9c'], [219, 4, '#98c050']]) a_grape(g, x, 82, n, c, x);
    const table = (x0, x1, y, c) => { P.shadow(g, (x0 + x1) / 2, y + 1, (x1 - x0) / 2 + 2, 2, 0.4, '#4a2030'); a_rug(g, x0, y - 9, x1 - x0, 9, c, { c2: '#24506c', seed: x0, fr: false }); rr(g, x0 - 1, y - 10, x1 - x0 + 2, 1, WOOD5[4]); rr(g, x0 - 1, y - 9, x1 - x0 + 2, 1, WOOD5[1]); };
    table(184, 217, 113, '#a8484c'); for (const [x, y, r, o] of [[187, 103, 4, { c: '#c8b048' }], [194, 103, 4, { c: '#a8b850', seed: 3 }], [190, 98, 4, { c: '#d8b850', seed: 2 }], [212, 103, 4, { cut: 1 }], [200, 103, 3, { c: '#98b048', seed: 5 }]]) a_melon(g, x, y, r, o);
    // 賣銅器和香料的：後面掛著一個個銅盤，檯子上一座一座的香料
    rr(g, 230, 86, 44, 1, WOOD5[2]); for (const [x, r] of [[235, 3], [243, 4], [260, 4], [268, 3]]) { rr(g, x, 86, 1, 2, '#e8d8b0'); paint(g, x - r, 88, x + r + 1, 89 + r * 2, (X, Y) => { const d = Math.hypot(X - x, Y - 88 - r) / (r + 0.3); return d > 1 ? null : d > 0.8 ? '#fbd088' : Math.abs(d - 0.48) < 0.14 ? '#8a4828' : pick(['#9c5428', '#cc803c', '#f0b868', '#fff0c0'], 0.66 - (X - x) * 0.07 - (Y - 88 - r) * 0.07, X, Y); }); }
    a_shade(g, 226, 278, 113, { c: '#2c6a9c', c3: '#8c2c3c', h: 48, n: 2, seed: 2, sag: 3 }); table(231, 273, 113, '#2c6a8c'); for (const [x, c] of [[237, '#d84a28'], [246, '#f0b028'], [255, '#8a5a34'], [264, '#7a9a3c']]) a_spice(g, x, 104, 4, c); a_ewer(g, 224, 114, 13); a_ewer(g, 276, 114, 11, '#d8a840');
    // ---- 泉水：照得到岸上的東西 ----
    { const WP = ['#0f4a66', '#176c84', '#2a949c', '#58c0b4', '#a8ecd4'], im = g.getImageData(0, 0, 320, 180), d = im.data, s = new Uint8ClampedArray(d), hex = (c) => { const q = P.hex(c); return Array.isArray(q) ? q : [q.r, q.g, q.b]; }, W3 = WP.map(hex); HD2.wet = new Uint8Array(57600).fill(1);
      for (let y = 98; y < 140; y++) for (let x = 20; x < 310; x++) { if (!water(x, y)) continue; const b = bank(x) + wob(x, 1), k = y - b, i = (y * 320 + x) * 4, sy = Math.max(30, R0(b - 1 - k * 2.3)), sx = cl(x + R0(Math.sin(y * 1.4 + x * 0.02) * (0.4 + k * 0.07)), 0, 319), j = (sy * 320 + sx) * 4, n = N(x * 0.05, y * 0.55, 6), lum = (s[j] * 0.3 + s[j + 1] * 0.55 + s[j + 2] * 0.15) / 255, t = cl(lum * 0.66 - 0.02 + (n - 0.5) * 0.66 + (a_bay(x, y) - 0.5) * 0.24) * 4.99, w = W3[Math.floor(t)], f = n > 0.68 ? 0.08 : 0.3 - k * 0.006; for (let m = 0; m < 3; m++) d[i + m] = w[m] * (1 - f) + s[j + m] * f; HD2.wet[y * 320 + x] = 0; } g.putImageData(im, 0, 0);
      const wet = (x, y) => x >= 0 && x < 320 && !HD2.wet[y * 320 + x]; for (let y = 98; y < 142; y++) for (let x = 18; x < 312; x++) { if (wet(x, y)) { if (!wet(x, y - 1)) a_dot(g, x, y, '#14586c'); continue; } if (wet(x, y - 1)) a_dot(g, x, y, '#f4ecc4'); else if (wet(x, y - 2)) a_dot(g, x, y, (x + y) & 1 ? '#c89c60' : '#a87c4c'); else if (wet(x, y - 3) && a_bay(x, y) < 0.5) a_dot(g, x, y, '#b4884e'); } }
    const wet0 = a_hold(g); HD2.far = a_far(g, 'hd2');
    // ---- 我們這一邊：花毯上擺著一大碗水和切開的瓜，旁邊臥著一隻駱駝 ----
    P.tufts(g, [[62, 132, 5, 7], [88, 137, 6, 6], [120, 140, 5, 6], [196, 140, 6, 7], [226, 138, 7, 8], [262, 131, 6, 8], [44, 124, 5, 8], [268, 130, 6, 8]], ['#2c5a3c', '#47803f', '#6a9a4c', '#a8c464', '#e0dc88'], 7);
    P.shadow(g, 172, 161, 32, 2, 0.3, '#4a2030'); a_rug(g, 0, 0, 52, 45, '#a84c48', { c2: '#3c6078', gold: '#d8a858', ink: '#ecd8b4', seed: 8, map: { x0: 136, y0: 146, x1: 210, y1: 161, at: (X, Y) => { const q = (Y - 146) / 15; return [(X - 146 + q * 6) / (1 + q * 0.16), q * 45]; } } });
    P.shadow(g, 168, 153, 6, 2, 0.4, '#3a1828'); P.rows(g, 161, 145, ['...aaaaaaa...', '.aawwlwwwwaa.', 'abwwwwwwlwwba', 'aabbwwwwwbbac', 'baaabbbbbaacc', '.bbaaaaaaacc.', '..bbaaaaacc..', '...cbbbbcc...', '....ccccc....'], { a: '#c87c50', b: '#8c4a34', c: '#5a2c28', w: '#58b8c4', l: '#e8fff8' }); a_melon(g, 184, 154, 6, { cut: 1 }); a_melon(g, 155, 157, 5, { c: '#c8b048' });
    a_rest(g, 292, 150, { rug: '#a8343c', c: '#a06840' });
    P.basket(g, 7, 176, 12, '#a87844', { h: 15 }); for (const [x, y, n, c] of [[-1, 158, 6, '#7a4a9c'], [16, 160, 6, '#98c050'], [8, 156, 7, '#8a4a90']]) a_grape(g, x, y, n, c, x + 4); a_ewer(g, 19, 179, 15); a_melon(g, 306, 176, 9, { c: '#c8b048', seed: 2 }); a_melon(g, 290, 178, 7, { cut: 1 });
    { const d = a_hold(g); for (let i = 0; i < 57600; i++) if (!HD2.wet[i] && (d[i * 4] !== wet0[i * 4] || d[i * 4 + 1] !== wet0[i * 4 + 1] || d[i * 4 + 2] !== wet0[i * 4 + 2])) HD2.wet[i] = 1; }   // 擋在水前面的草和駱駝不要跟著水晃
    a_plate('hd2', g); top(); return { L: [], fx: ['dust'] };
  };
  live('hd2', (g, t) => {
    const b = Explore.bg.hd2, T = HD2.tops; if (!b || !T || !HD2.wet) return;
    // 水：一排一排輕輕晃，只在水裡面發亮
    for (let y = 101; y < 138; y++) { const k = Math.sin(t * 1.7 + y * 0.8) + Math.sin(t * 1.1 - y * 0.37) * 0.7; if (Math.abs(k) > 0.8) g.drawImage(HD2.far, 24, y, 280, 1, 24 + Math.sign(k), y, 280, 1); } a_mask.hd2w = HD2.wet; a_cover(g, 'hd2w', 20, 98, 290, 42, 'hd2');
    for (let i = 0; i < 34; i++) { const x = 38 + H(i, 1, 9) * 254, y = 103 + H(i, 2, 9) * 32, k = Math.sin(t * 2.1 + i * 1.9); if (k > 0.5) for (let j = 0; j < 4; j++) { const X = R0(x) + j, Y = R0(y); if (!HD2.wet[Y * 320 + X]) a_dot(g, X, Y, k > 0.84 ? '#ffffff' : '#c8fff0'); } }
    // 炭火、煙、琴聲
    for (let i = 0; i < 26; i++) rr(g, 153 + i, 103, 1, 1, Math.sin(t * 4 + i * 2.3) > 0.1 ? '#ffb04a' : Math.sin(t * 3 + i) > 0 ? '#f0702c' : '#b83828');
    for (let i = 0; i < 11; i++) { const p = (t * 0.17 + i / 11) % 1, x = 163 + Math.sin(p * 7 + i * 2) * 3 + p * 15 + (i % 3) * 3, y = 97 - p * 46, w = 2 + p * 6; alpha(g, (1 - p) * Math.min(1, p * 8) * 0.34, () => { rr(g, x - w / 2, y, w, 2, '#f4ece4'); rr(g, x - w / 2 + 1, y - 1, w - 2, 1, '#ffffff'); rr(g, x - w / 2 + 1, y + 2, w - 2, 1, '#d8ccd0'); }); }
    for (let i = 0; i < 3; i++) { const p = (t * 0.2 + i / 3) % 1, x = 148 - Math.sin(p * 5 + i) * 4 - p * 12, y = 101 - p * 26; alpha(g, Math.sin(p * Math.PI), () => { rr(g, x, y, 2, 2, '#6a2c4c'); rr(g, x + 1, y - 4, 1, 5, '#6a2c4c'); rr(g, x + 2, y - 4, 2, 1, '#6a2c4c'); }); } { const k = Math.sin(t * 6) > 0 ? 1 : 0; rr(g, 138 + k, 112, 2, 1, '#c88a5a'); }
    if (Math.sin(t * 5.2) * Math.sin(t * 0.5) > 0.2) { rr(g, 269, 126, 3, 1, '#5a3426'); rr(g, 270, 127, 2, 1, '#8a5836'); }   // 駱駝慢慢地嚼
    // 椰棗樹的葉子跟著風擺
    for (const [x, y, F] of T) a_wipe(g, 'hd2', x - F[1].x, y - F[1].y, F[1].c.width, Math.min(F[1].c.height, 100 - y + F[1].y)); for (const [x, y, F] of T) { const w = Math.sin(t * 0.9 + x * 0.04), q = F[w > 0.4 ? 2 : w < -0.4 ? 0 : 1]; g.drawImage(q.c, x - q.x, y - q.y); }
  });
  const HD3 = {}, MC = ['#4e3a78', '#7a5596', '#a878a8', '#d4a0b0', '#f4ccbc', '#fff0d8'], MT = ['#2c4a80', '#3c78a0', '#64acbc', '#a4dccc', '#ecfff0'], MG = ['#a05040', '#d88c4c', '#fccc78', '#fff4cc'], ML = ['#343078', '#4c50a0', '#7480c8'];
  // 蜃氣吐出來的西域城：平頂的土樓一層疊一層，圓拱門、花窗、貼著彩陶的高塔和圓頂；越往下越淡，最後化在霧裡
  const a_mirage = (q, ghost) => {
    const fade = (X, Y, yb, k = 12) => Y > yb - k && a_bay(X, Y) < (Y - yb + k) / k, tint = ghost ? (c) => mix(c, '#cc94a8', 0.5) : (c) => c, pk = (pal, t, X, Y) => tint(pick(pal, t, X, Y));
    // 一棟平頂的土樓：正面、右邊背光的側面、屋簷、一層一層的土磚
    const blk = (x0, x1, yt, yb, o = {}) => { const { side = 0.24, step = 1, seed = x0, tile = 0 } = o, xs = x1 - Math.max(2, Math.round((x1 - x0) * side)); paint(q, x0 - 1, yt - 3, x1 + 1, yb, (X, Y) => { if (fade(X, Y, yb)) return null; const e = Y - yt, sd = X >= xs; if (e < 0) { if (X < x0 || X >= x1) return null; return step && (X - x0) % 5 < 3 && e > -3 ? (e < -2 + ((X - x0) % 5 === 1 ? -1 : 0) ? null : pk(MC, sd ? 0.5 : 0.94, X, Y)) : null; } if (X < x0 || X >= x1) return e < 2 ? pk(MC, 0.8, X, Y) : null; if (e < 2) return pk(MC, sd ? 0.58 : 0.98, X, Y); if (e < 3) return pk(MC, sd ? 0.1 : 0.3, X, Y); if (tile && e > 3 && e < 8) { const m = (X - x0) % 4, k = e - 4; return pk(e === 4 || e === 7 ? ML : (m + k) % 4 < 2 ? MT : MG, sd ? 0.24 : 0.7, X, Y); }
      const br = e % 4 === 0 ? -0.1 : ((X + Math.floor(e / 4) * 3) % 7 === 0 ? -0.07 : 0), pl = N(X * 0.13, Y * 0.17, seed) > 0.68 ? 0.12 : 0; return pk(MC, (sd ? 0.26 : 0.72 - (X - x0) / (x1 - x0) * 0.1) + br + pl + (N(X * 0.22, Y * 0.22, seed + 3) - 0.5) * 0.16, X, Y); }); };
    // 圓拱的窗和門：kind 1 是花窗（一格一格的木條），lit 是裡面點著燈
    const arch = (x, y, w, h, o = {}) => { const { kind = 0, lit, yb = 200, c = ['#33265c', '#4c3a80'] } = o; paint(q, x - 1, y - 1, x + w + 1, y + h + 1, (X, Y) => { if (fade(X, Y, yb)) return null; const u = (X + 0.5 - x) / w * 2 - 1, v = Y - y, r = w * 0.62, cut = v < r ? Math.pow(1 - v / r, 1.5) : 0, inn = Math.abs(u) < 1 - cut && v >= 0 && v < h && X >= x && X < x + w; if (!inn) { const a2 = Math.abs(u) * w / (w + 2), c2 = v + 1 < r ? Math.pow(Math.max(0, 1 - (v + 1) / r), 1.5) : 0; return a2 < 1 - c2 && v < h ? pk(u < 0 ? [MC[4], MC[5]] : [MC[2], MC[3]], 0.6, X, Y) : v === h ? pk(MC, 0.95, X, Y) : null; } if (kind === 1 && ((X - x) % 2 === 0) !== (v % 2 === 0)) return pk(MC, 0.4, X, Y); return lit ? pk(['#e08850', '#ffc060', '#fff0b0'], 0.3 + v / h * 0.6, X, Y) : pk(c, 0.3 + v / h * 0.5, X, Y); }); };
    // 圓頂：一瓣一瓣的，貼著彩陶，頂上一顆金珠
    const dome = (x, yb, r, h, pal = MT, rib = 6) => { paint(q, x - r - 1, yb - h - 1, x + r + 2, yb, (X, Y) => { const v = (yb - Y - 0.5) / h, w = r * (v < 0.3 ? 1 + 0.05 * Math.sin(v / 0.3 * Math.PI) : Math.pow(Math.max(0, 1 - Math.pow((v - 0.3) / 0.7, 2.1)), 0.62)), u = (X + 0.5 - x) / w; if (Math.abs(u) > 1) return null; const th = Math.asin(u), rb = Math.sin(th * rib); if (v > 0.08 && v < 0.2) { const m = (Math.floor((th + 2) * 4) + Math.floor(v * h)) % 3; return pk(m === 0 ? MG : m === 1 ? ML : pal, 0.72 - u * 0.4, X, Y); } return pk(pal, 0.66 - u * 0.4 + (rb > 0.7 ? 0.14 : rb < -0.6 ? -0.2 : 0) - (v < 0.08 ? 0.3 : 0) + (Math.hypot(u + 0.42, (v - 0.55) * 1.4) < 0.18 ? 0.26 : 0), X, Y); }); rr(q, x, yb - h - 5, 1, 5, tint(MG[1])); rr(q, x - 1, yb - h - 3, 3, 2, tint(MG[2])); a_dot(q, x - 1, yb - h - 3, tint(MG[3])); };
    // 圓塔：下面粗上面細，一圈一圈的彩陶，頂上有一圈看台和小圓頂
    const tower = (x, yb, w, h, o = {}) => { const { pal = MT, seed = x } = o; paint(q, x - w, yb - h, x + w + 1, yb, (X, Y) => { if (fade(X, Y, yb)) return null; const k = (yb - Y) / h, r = w / 2 * (1.1 - k * 0.3), gal = k > 0.86 && k < 0.93, R1 = gal ? r + 2 : r, u = (X + 0.5 - x) / R1; if (Math.abs(u) > 1) return null; const th = Math.asin(u); if (gal) return pk(MC, 0.9 - u * 0.4 - (k < 0.88 ? 0.4 : 0), X, Y); if (k > 0.93) return Math.sin(th * 5) > 0.3 ? pk(['#33265c', '#4c3a80'], 0.5, X, Y) : pk(MC, 0.8 - u * 0.4, X, Y); const e = Y - yb + h, bd = Math.floor(e) % 15; if (bd > 9) { const m = (Math.floor((th + 2) * 3.4) + bd) % 3; return pk(bd === 10 || bd === 14 ? MG : m ? pal : ML, 0.7 - u * 0.44, X, Y); } return pk(MC, 0.72 - u * 0.44 + ((Math.floor((th + 2) * 4) + Math.floor(e / 2)) % 2 ? 0.06 : -0.05), X, Y); }); dome(x, yb - h + 1, w * 0.42, w * 0.9, pal, 5); };
    const yb = 92;
    if (ghost) { for (const [x, w, h] of [[92, 7, 62], [118, 6, 72], [204, 6, 70], [232, 7, 60]]) tower(x, yb, w, h); blk(62, 88, 58, yb); blk(120, 142, 40, yb); blk(180, 200, 44, yb); blk(236, 262, 56, yb); blk(44, 62, 70, yb); blk(260, 280, 68, yb); dome(190, 44, 9, 12, MG); dome(76, 58, 8, 10); dome(248, 56, 9, 11, MG); return; }
    dome(160, 34, 17, 22, MT, 7); blk(141, 179, 32, yb, { step: 0, side: 0.12, tile: 1 });
    blk(100, 126, 50, yb, { tile: 1 }); blk(106, 120, 38, 50, { step: 0 }); blk(194, 220, 48, yb); dome(207, 46, 9, 12, MG, 5); blk(80, 104, 62, yb); blk(216, 242, 60, yb, { tile: 1 }); blk(224, 236, 48, 60, { step: 0 }); blk(60, 84, 72, yb); blk(238, 260, 70, yb); blk(46, 64, 80, yb, { step: 0 }); blk(256, 274, 80, yb, { step: 0 });
    for (const [x, y, w, h, o] of [[110, 42, 3, 6, {}], [115, 42, 3, 6, { lit: 1 }], [103, 60, 4, 7, { kind: 1 }], [109, 60, 4, 7, { kind: 1 }], [115, 60, 4, 7, { lit: 1 }], [105, 73, 6, 12, { yb }], [84, 69, 4, 6, { lit: 1 }], [91, 69, 4, 6, { kind: 1 }], [88, 79, 6, 10, { yb }], [64, 77, 3, 5, {}], [70, 77, 3, 5, { lit: 1 }], [197, 55, 4, 7, { kind: 1 }], [203, 55, 4, 7, { lit: 1 }], [209, 55, 4, 7, { kind: 1 }], [200, 70, 7, 14, { yb }], [227, 52, 3, 5, { lit: 1 }], [219, 70, 4, 6, {}], [226, 70, 4, 6, { kind: 1 }], [232, 70, 4, 6, { lit: 1 }], [242, 75, 3, 5, { kind: 1 }], [249, 75, 3, 5, {}]]) arch(x, y, w, h, o);
    // 正中間的大城門：一圈彩陶框著圓拱，門縫裡透出光
    paint(q, 145, 40, 175, yb, (X, Y) => { const u = X + 0.5 - 160, v = Y - 40, e = Math.min(X - 145, 174 - X, v); if (fade(X, Y, yb, 9)) return null; if (e < 1) return pk(MG, 0.8 - u / 60, X, Y); if (e < 4) return pk((X + Y) % 4 < 2 ? MT : ML, 0.72 - u / 50, X, Y); if (e < 5) return pk(MG, 0.5 - u / 60, X, Y); const t = 9.6 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, 62 - Y) / 14, 2.2))); if (Y > 48 && Math.abs(u) < t) { if (Math.abs(u) > t - 1.4) return pk(u < 0 ? MG : MC, 0.7, X, Y); const d = Math.abs(u); return Y > 58 && d < 1 + (Y - 58) * 0.03 ? '#fff4c8' : d < 2.4 && Y > 56 ? '#ffc878' : Y > 54 && (Y % 9 < 1 || Math.abs(d - 5) < 0.6) ? '#6a4a88' : Y > 54 && Y % 9 === 4 && Math.round(d) === 3 ? '#fccc78' : pk(['#3a2a66', '#503c84'], 0.5 - d * 0.05, X, Y); } return pk((Math.floor((X + Y) / 3) + Math.floor((X - Y + 300) / 3)) % 3 === 0 ? MT : [ML[1], ML[2], MT[1]], 0.6 - u / 50, X, Y); });
    tower(136, yb, 9, 66); tower(184, yb, 9, 66);
    // 晾在屋頂上的毯子、遮太陽的布棚、陽台上的花
    for (const [x, y, w, h, c] of [[121, 52, 4, 10, '#c85070'], [82, 64, 4, 7, '#4c70b0'], [239, 62, 4, 8, '#c86058'], [212, 50, 4, 8, '#5c8cb0']]) { rr(q, x, y, w, h, c); rr(q, x, y, 1, h, sh(c, 0.3)); rr(q, x, y + 2, w, 1, '#fccc78'); rr(q, x, y + h - 2, w, 1, '#fccc78'); } for (const [x, y, w, c] of [[104, 70, 9, '#d86070'], [199, 67, 10, '#5090b0'], [87, 76, 8, '#e09850']]) for (let i = 0; i < w; i++) { const k = (i >> 1) & 1; rr(q, x + i, y + 1, 1, 3, k ? '#fff0d8' : c); rr(q, x + i, y + 4, 1, 1, k ? '#d4a0b0' : sh(c, -0.3)); }
    for (const [x, y] of [[92, 62], [97, 61], [222, 60], [66, 72], [252, 70]]) for (let i = 0; i < 7; i++) a_dot(q, x + (H(i, x, 1) - 0.5) * 6, y - H(i, x, 2) * 3, i & 1 ? '#5c9c88' : i % 3 ? '#8cc8a0' : '#f08c9c');
  };
  // 埋在沙裡的大殼：只露出兩片殼的邊邊，一波一波的，中間一條縫透出光。part 0 是後面那一片和縫、1 是前面那一片
  const a_clam = (g, x, y, w, h, part) => {
    const C = ['#4a3660', '#765880', '#a8849c', '#d4b0ac', '#f4dccc', '#fffaf0'], rim = (u, k, p) => k * Math.pow(Math.max(0, 1 - Math.abs(u) ** 2.4), 0.6) * (0.78 + 0.22 * Math.sqrt(Math.abs(Math.cos(u * 7.2 + p))));
    if (!part) paint(g, x - w, y - h - 2, x + w, y, (X, Y) => { const u = (X + 0.5 - x) / w, t = y - rim(u, h, 0.5), v = Y - t; if (v < 0) return null; const rb = Math.cos(u * 14.4 + 1); return v < 1.4 ? pick(C, 0.96 - u * 0.1, X, Y) : v < 5 ? pick(['#8c6c98', '#c4a0b4', '#f0d0c8', '#fff4e4'], 0.66 - u * 0.2 + rb * 0.14 - v * 0.05, X, Y) : pick(['#2c2050', '#3c4c80', '#54a0b0', '#b4f0e0'], 0.9 - (v - 5) * 0.08 - Math.abs(u) * 0.4, X, Y); });
    else paint(g, x - w, y - h, x + w, y + 3, (X, Y) => { const u = (X + 0.5 - x - 2) / (w - 2), t = y - rim(u, h * 0.56, 0), v = Y - t; if (v < 0 || Math.abs(u) > 1) return null; const a = Math.atan2(X + 0.5 - x, y + 16 - Y), rb = Math.cos(a * 11), gr = Math.hypot((X - x) * 0.55, y + 16 - Y); if (Y > y - 2 + Math.sin(X * 0.5) && a_bay(X, Y) < (Y - y + 3) / 5) return null; return v < 1.4 ? pick(C, 1, X, Y) : pick(C, 0.58 - u * 0.2 + (rb > 0.35 ? 0.24 : rb < -0.45 ? -0.28 : 0) + (gr % 4 < 1 ? -0.2 : gr % 4 < 2 ? 0.08 : 0) - v * 0.02 + (N(X * 0.3, Y * 0.3, 8) - 0.5) * 0.16, X, Y); });
  };
  // 沙漠裡的一條破船：上面的船板掉光了，露出一根一根的船骨，船頭還翹得高高的
  const a_wreck = (g, x, y) => {
    const W = ['#3a2640', '#5e3f50', '#8c6460', '#c09078', '#f0cca4'], top = (X) => { const u = (X - x) / 31; return y - 9 - (u < 0 ? 11 * Math.pow(-u, 2.4) : 6 * Math.pow(u, 2.6)); }; P.shadow(g, x + 4, y + 1, 34, 3, 0.42, '#3a2048');
    paint(g, x - 31, y - 24, x + 32, y + 3, (X, Y) => { const t = top(X) - 1, e = Math.abs(X + 0.5 - x) / 31, bot = y + 2 - 5 * Math.pow(e, 5); if (Y < t || Y > bot) return null; const v = (Y - t) / (y + 2 - t), k = Math.min(3, Math.floor(v * 4)), q = (N(X * 0.16, Y * 0.9, 3) - 0.5) * 0.4; if (e > 0.93) return pick(W, (X < x ? 0.8 : 0.4) + q, X, Y); if (N(X * 0.11 + k * 7, k * 3.7, 5) > [0.34, 0.6, 0.8, 1][k]) { const rb = (X - x + 64) % 8; return rb < 2 ? pick(W, (rb < 1 ? 0.86 : 0.5) + q, X, Y) : (X - x + 64) % 8 === 5 && Y > t + 2 ? '#4a3048' : Y < t + 1.6 && N(X * 0.14, 9, 2) > 0.5 ? pick(W, 0.9, X, Y) : null; }
      const l = (v * 4) % 1; return pick(W, 0.72 - v * 0.2 - e * 0.12 + q - (l < 0.24 ? 0.34 : l < 0.5 ? -0.14 : 0), X, Y); });
    P.tube(g, a_smooth([[x - 29, y - 17], [x - 32, y - 23], [x - 31, y - 29], [x - 27, y - 31]]), (u) => 2 - u * 0.7, (t, u, v, X, Y) => pick(W, 0.66 - v * 0.34, X, Y)); rr(g, x - 27, y - 33, 3, 3, W[3]); a_dot(g, x - 27, y - 33, W[4]); P.tube(g, [[x + 3, y - 2], [x + 8, y - 21]], () => 1.3, (t, u, v, X, Y) => pick(W, 0.6 - v * 0.4, X, Y)); a_cord(g, x + 7, y - 19, x - 24, y - 20, 4, '#6a4c60');
    paint(g, x - 36, y - 6, x + 40, y + 5, (X, Y) => { const u = (X + 0.5 - x - 2) / 37, t = y + 1 - (1 - u * u) * (2.4 + 2.2 * Math.sin(u * 7 + 0.6)) - N(X * 0.2, 1, 4) * 1.5, b = y + 5 - u * u * 5; return Math.abs(u) > 1 || Y < t || Y > b || (Y > b - 3 && a_bay(X, Y) < (Y - b + 3) / 3) ? null : pick(['#5e3c64', '#7c4e70', '#9c6878', '#bc8884', '#ecc4a4'], 0.5 + (Y < t + 1 ? 0.45 : Y < t + 2 ? 0.2 : 0) - u * 0.2 + (N(X * 0.2, Y * 0.5, 6) - 0.5) * 0.24, X, Y); });
  };
  // 城外的兩根石柱：貼著彩陶，頂上一顆青色的琉璃珠，柱腳埋在沙裡
  const a_gatepost = (g, x, y0, y1) => { const S = ['#4c3458', '#785470', '#a88084', '#d4ac98', '#f6dcb8', '#fff6e0'], A = ['#24406c', '#347494', '#58a8b0', '#9cdccc']; P.shadow(g, x + 8, y1 + 2, 16, 3, 0.4, '#3a2048'); paint(g, x - 11, y0, x + 12, y1 + 2, (X, Y) => { const e = Y - y0, f = y1 - Y, w = e < 2 ? 10 : e < 5 ? 8.4 - (e - 2) * 0.5 : f < 4 ? 9.4 : f < 6 ? 8 : 6, u = (X + 0.5 - x) / w; if (Math.abs(u) > 1) return null; const th = Math.asin(u), tl = (e > 8 && e < 17) || (f > 9 && f < 18), m = (e > 8 && e < 17) ? e - 9 : 17 - f; let q = 0.72 - u * 0.42 + (N(X * 0.3, Y * 0.3, x) - 0.5) * 0.2; if (e < 1 || (f < 4 && f > 2.9)) q += 0.2; else if (e === 2 || e === 5 || f === 6) q -= 0.34; if (tl) { if (m === 0 || m === 7) return pick(['#a05a34', '#e0a04c', '#ffe08c'], q, X, Y); const d = Math.abs(((th * 5 + 20) % 2) - 1) * 3 + Math.abs(m - 3.5) * 0.9; return d < 1.6 ? pick(['#a05a34', '#e0a04c', '#ffe08c'], q, X, Y) : d < 3.2 ? pick(A, q, X, Y) : pick(ML, q + 0.1, X, Y); } const cr = e > 17 && f > 18 && Math.abs(N(X * 0.16, Y * 0.09, x + 3) - 0.5) < 0.018; return pick(S, q + (e > 5 && f > 6 ? (Math.sin(th * 7 + 0.6) > 0.55 ? 0.08 : Math.sin(th * 7 + 0.6) < -0.6 ? -0.18 : 0) : 0) - (cr ? 0.4 : 0), X, Y); });
    paint(g, x - 7, y0 - 13, x + 8, y0, (X, Y) => { const u = (X + 0.5 - x) / 6.4, v = (Y + 0.5 - y0 + 6.5) / 6.4, d = Math.hypot(u, v); return d > 1 ? (Y > y0 - 2 && Math.abs(u) < 0.7 ? '#e0a04c' : null) : Math.hypot(u + 0.36, v + 0.4) < 0.22 ? '#f4fff8' : pick(['#1c3c68', '#2c6c90', '#4ca4ac', '#8cdccc', '#d8fff0'], 0.72 - u * 0.3 - v * 0.34 - (d > 0.84 ? 0.16 : 0) + (v > 0.5 ? 0.16 : 0), X, Y); }); };
  HD3.thin = () => !!(G && G.dungeon && G.dungeon.bosses && G.dungeon.bosses.oldclam);   // 打倒老蜃以後，城就薄了
  FLOOR_ART.hd3 = (g, R) => {
    P.ditherGrad(g, 0, 144, ['#2a2450', '#443668', '#6c4c84', '#9c6c9c', '#cc8ca0', '#eeb0a0', '#f8cca8', '#fcd8b0']);
    for (let i = 0; i < 44; i++) { const x = H(i, 1, 5) * 320, y = H(i, 2, 5) ** 1.6 * 62, k = H(i, 3, 5); a_dot(g, x, y, k > 0.7 ? '#f4e0f0' : '#8a70a8'); if (k > 0.94) { a_dot(g, x + 1, y, '#b898c8'); a_dot(g, x - 1, y, '#b898c8'); a_dot(g, x, y + 1, '#b898c8'); a_dot(g, x, y - 1, '#b898c8'); } }
    const back = a_layer((q) => a_mirage(q, 1)), city = a_layer((q) => a_mirage(q, 0)), thin = HD3.thin(); alpha(g, thin ? 0.3 : 1, () => g.drawImage(back, 0, 0)); P.haze(g, 50, 92, '#e0a0b0', 0.34, { seed: 9 }); alpha(g, thin ? 0.44 : 1, () => g.drawImage(city, 0, 0));
    if (thin) for (let i = 0; i < 40; i++) { const x = 46 + H(i, 1, 8) * 228, y = 14 + H(i, 2, 8) * 72, k = H(i, 3, 8); a_dot(g, x, y, k > 0.5 ? '#fff8ec' : '#e0c8f0'); if (k > 0.82) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) a_dot(g, x + a, y + b, '#c8a4dc'); }   // 城變得跟紙一樣薄，看得到後面的星星
    { const A = a_hold(back.getContext('2d')), B = a_hold(city.getContext('2d')), m = a_mask.hd3s = new Uint8Array(57600); delete a_lid.hd3s; for (let i = 0; i < 29440; i++) m[i] = [i - 1, i, i + 1].some((j) => A[j * 4 + 3] || B[j * 4 + 3]) ? 0 : 1; }   // 天空不跟著晃，只有城和倒影晃
    P.flip(g, 95, 34, { a: 0.62, tint: '#d8a0b4', amp: 2, ta: 0.3 }); P.haze(g, 78, 106, '#b08cc4', 0.62, { seed: 3 }); P.haze(g, 84, 100, '#f4d4dc', 0.5, { seed: 12 });
    HD3.far = a_far(g, 'hd3'); const hold = a_hold(g), DL = ['#6c4460', '#945c68', '#c08474', '#e0ac88', '#f6d4a8', '#fff0d0'], DD = ['#4a3058', '#5e3c64', '#7c4e70', '#9c6878', '#bc8884', '#dcac98'];
    a_dune(g, { p: [44, 120], a: 110, b: 150, h: 18, ridge: [[44, 120], [56, 126], [52, 134], [70, 146]], pal: DL, pal2: DD, seed: 3, hz: 96, y1: 160 }); a_dune(g, { p: [282, 118], a: 150, b: 80, h: 20, ridge: [[282, 118], [294, 125], [290, 134], [304, 146]], pal: DL, pal2: DD, seed: 4, hz: 96, y1: 160 });
    a_wreck(g, 90, 130); a_gatepost(g, 32, 58, 140); a_gatepost(g, 288, 58, 140);
    a_dune(g, { p: [158, 136], a: 180, b: 180, h: 7, ridge: [[158, 136], [176, 142], [178, 150], [170, 160], [180, 170], [200, 182]], pal: DL, pal2: DD, seed: 5, hz: 90 });
    // 半埋著的彩陶大罐、海螺和貝殼：這裡從前是海
    { const x = 8, y = 184, J = ['#5e3444', '#96583e', '#cc8450', '#eeb478', '#fde0a8']; P.shadow(g, x + 10, y - 5, 18, 3, 0.4, '#3a2048'); paint(g, x - 16, y - 36, x + 20, y, (X, Y) => { const k = (y - Y - 0.5) / 34, w = k > 0.92 ? 7.6 - (k > 0.97 ? 0.8 : 0) : k > 0.8 ? 5 + Math.pow((0.92 - k) / 0.12, 2) * 3 : 14.5 * Math.pow(Math.max(0, 1 - Math.abs((k - 0.42) / 0.5) ** 2.3), 0.55) + (k > 0.7 ? 1 : 0), u = (X + 0.5 - x - (k - 0.3) * 4) / w; if (Math.abs(u) > 1) return null; if (k > 0.965) return Math.abs(u) < 0.7 ? '#3c1e34' : J[4]; if (Math.abs(u) > 0.93 && u > 0) return J[0]; const th = Math.asin(u), q = 0.74 - u * 0.42 + (N(X * 0.3, Y * 0.3, 4) - 0.5) * 0.16; if (k > 0.92) return pick(J, q + 0.16, X, Y); if (k > 0.8) return Math.floor(k * 34) % 3 === 0 ? '#6a3040' : pick(J, q - 0.1, X, Y); const a = th * 3.2, b = (k - 0.47) * 10, m = ((a + 9) % 3.2) - 1.6, d = Math.hypot(m, b), sw = Math.sin(Math.atan2(b, m) + d * 4.4); if (Math.abs(k - 0.66) < 0.018 || Math.abs(k - 0.26) < 0.018 || Math.abs(k - 0.2) < 0.014) return '#4a2438'; if (k > 0.26 && k < 0.66 && d < 1.6 && sw > 0.3) return pick(['#3c1e34', '#6a3040'], 0.4 - u * 0.2, X, Y); if (k > 0.68 && k < 0.77 && Math.floor((th + 2) * 5) % 2) return '#7a3a44'; return pick(J, q, X, Y); }); }
    for (const [x, y, k] of [[150, 158, 0], [188, 166, 1], [134, 174, 1], [206, 158, 0], [166, 174, 0]]) { P.shadow(g, x + 3, y + 4, 4, 1, 0.3, '#3a2048'); P.rows(g, x, y, k ? ['..aa...', '.abba..', 'abcabb.', 'acbacbd', '.ddcdd.'] : ['.a.a.a.', 'abacaba', 'abacabc', '.bacac.', '..ccc..'], { a: '#fff0dc', b: '#e8b8b0', c: '#b07c90', d: '#8a5c78' }); }
    { const x = 300, y = 177, K = ['#5c3c5c', '#9c6878', '#d49c90', '#f6d0b0', '#fff4e0']; P.shadow(g, x + 2, y + 1, 17, 3, 0.45, '#2c1838'); paint(g, x - 18, y - 16, x + 17, y + 1, (X, Y) => { const u = (X + 0.5 - x + 16) / 32, w = u < 0.62 ? 1.6 + Math.pow(u / 0.62, 1.5) * 7.4 : 9 * Math.sqrt(Math.max(0, 1 - ((u - 0.62) / 0.4) ** 2)), cy = y - 6.5 - Math.max(0, 0.5 - u) * 3, v = (Y + 0.5 - cy) / w; if (Math.abs(v) > 1 || u < 0 || u > 1) return null; if (u > 0.56 && v > -0.1 && Math.hypot((u - 0.76) * 3.4, (v - 0.36) * 1.5) < 0.62) return pick(['#7c4468', '#d4808c', '#fcc0a8'], 0.3 + (u - 0.56) * 1.4, X, Y); const wh = Math.sin(u * 30 + v * 1.4); return pick(K, 0.64 - v * 0.34 + (wh > 0.5 ? 0.16 : wh < -0.6 ? -0.26 : 0), X, Y); }); }
    a_clam(g, 258, 146, 44, 24, 0); const hold2 = a_hold(g); a_clam(g, 258, 146, 44, 24, 1);
    a_front('hd3', hold, g); a_front('hd3t', hold2, g);
    return { L: [{ x: 160, y: 78, c: '#c07040', r: 20 }], fx: ['dust'] };
  };
  // 飄在城腳下的一層霧，做成一條長長的，慢慢往旁邊移
  HD3.fog = () => { const c = PX.canvas(480, 26), q = c.getContext('2d'); for (let y = 0; y < 26; y++) for (let x = 0; x < 480; x++) { const f = Math.min(1, x / 90, (480 - x) / 90), n = N(x * 0.022, y * 0.1, 5) * 0.7 + N(x * 0.07, y * 0.26, 6) * 0.3, a = Math.min(0.7, (n - 0.36) * 2.2 * Math.sin((y + 0.5) / 26 * Math.PI) * f), k = Math.floor(a * 7 + a_bay(x, y)); if (k > 0) { q.globalAlpha = k / 7; a_dot(q, x, y, n > 0.6 ? '#f8e4ec' : '#d4b4dc'); } } return c; };
  HD3.slit = () => { const c = PX.canvas(84, 20), q = c.getContext('2d'); for (let y = 0; y < 20; y++) for (let x = (y & 1); x < 84; x += 2) { const u = (x + 0.5 - 42) / 40, w = 1 - u * u; if (w > 0 && y > 14 - 9 * w && y < 18 - 6 * w) a_dot(q, x, y, '#d8fff4'); } return c; };
  live('hd3', (g, t) => {
    const c = HD3.far; if (!c) return; const F = HD3.strip || (HD3.strip = HD3.fog()), Z = HD3.gl || (HD3.gl = HD3.slit());
    for (let y = 8; y < 122; y++) { const k = Math.sin(t * 1.5 + y * 0.34) + Math.sin(t * 1.03 - y * 0.19) * 0.7, m = y > 92 ? 0.5 : 1, d = k > m ? 1 : k < -m ? -1 : 0; if (d) g.drawImage(c, 0, y, 320, 1, d, y, 320, 1); } a_cover(g, 'hd3s', 0, 0, 320, 92, 'hd3');   // 整座城跟著熱氣晃
    for (const [x, y, w, h] of [[115, 44, 3, 3], [115, 62, 4, 4], [84, 71, 4, 3], [70, 79, 3, 2], [203, 57, 4, 4], [227, 54, 3, 2], [232, 72, 4, 3]]) if (!HD3.thin() && Math.sin(t * 0.55 + x * 0.7) < -0.35) { rr(g, x, y, w, h, '#4c3a80'); }   // 窗子裡的燈，亮一下又暗下去
    for (const [v, y, a, o] of [[5, 76, 0.75, 0], [8, 84, 0.65, 300], [-6, 92, 0.5, 120]]) { const x = ((t * v + o) % 800 + 800) % 800 - 480; alpha(g, a, () => g.drawImage(F, R0(x), y)); }
    a_cover(g, 'hd3', 0, 0, 320, 180);
    // 殼縫裡吐出來的氣，一縷一縷往城那邊飄，偶爾有泡泡
    for (let i = 0; i < 26; i++) { const p = (t * 0.075 + i / 26) % 1, x = 256 - Math.pow(p, 1.25) * 84 + Math.sin(p * 8 + i * 1.7) * (3 + p * 6) + (H(i, 1, 4) - 0.5) * 40 * (1 - p), y = 133 - p * 46, w = 4 + p * 13; alpha(g, Math.sin(Math.min(1, p * 1.15) * Math.PI) * 0.42, () => { rr(g, x - w / 2, y, w, 2, '#f4dcec'); rr(g, x - w / 2 + 2, y - 1, w - 3, 1, '#fff4f4'); rr(g, x - w / 2 + 1, y + 2, w - 3, 1, '#c8a4d4'); }); }
    for (let i = 0; i < 6; i++) { const p = (t * 0.13 + i / 6) % 1, x = 232 + H(i, 3, 2) * 52 + Math.sin(p * 9 + i) * 3, y = 130 - p * 62, b = i % 3 ? 3 : 4; alpha(g, Math.min(1, p * 8, (1 - p) * 5) * 0.9, () => { rr(g, x + 1, y, b - 2, 1, '#f4ffff'); rr(g, x + 1, y + b - 1, b - 2, 1, '#a8d8e0'); rr(g, x, y + 1, 1, b - 2, '#e0f8f8'); rr(g, x + b - 1, y + 1, 1, b - 2, '#a8d8e0'); }); }
    alpha(g, 0.1 + 0.26 * (0.5 + 0.5 * Math.sin(t * 1.3)), () => g.drawImage(Z, 216, 122)); a_cover(g, 'hd3t', 210, 120, 96, 32, 'hd3');
  });
})();

(function () {
  if (typeof MON_DRAW === 'undefined' || typeof SIZE58 === 'undefined' || !SIZE58.kit) return;
  const { posed, tube } = BOSS57.kit, { tf, quad, leg, poseOf } = SIZE58.kit;
  // 站著的小妖物共用的姿勢：出手往前傾、挨打往後仰、前搖收一下
  const stand = (P0, o, k = 1) => (o.A ? tf(P0, 12, 23, 1, -2.0 * k, 0, -0.14 * k) : o.H ? tf(P0, 12, 23, 1, 1.2, 0, 0.14) : o.W ? tf(P0, 12, 23, 1, 0.8, 0, 0.08) : P0);
  const eyes = (P, x0, x1, y, shut, L = 'e', r = 0.8) => { for (const x of [x0, x1]) { if (shut) P.l(x - 0.8, y, x + 0.7, y + 0.1, 'o', 0.45, true); else { P.e(x, y, r, r * 1.05, L, true); P.d(x - 0.4, y - 0.4, 'o', 0.75, 0.9); P.d(x - 0.5, y - 0.6, 'w', 0.35, 0.35); } } };

  // 採茶猴：背著茶簍、戴著斗笠，尾巴捲成一圈；出手是把整把茶籽丟過來
  MON_DRAW.teamonkey245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o), s = f ? 0.4 : 0;
    P.curve(16.0, 18.6, 23.4, 20.6, 21.6, 14.6, 1.2, 'a', false, 14); P.curve(21.6, 14.6, 20.2, 11.6, 18.8 + s, 13.8, 1.0, 'a', false, 9);
    quad(P, [14.0, 9.8 + b], [21.4, 9.0 + b], [20.0, 17.8 + b], [14.6, 17.8 + b], 'k'); for (let i = 0; i < 4; i++) P.l(14.6, 11.4 + i * 1.8 + b, 20.8 - i * 0.3, 10.9 + i * 1.8 + b, 'y', 0.35, true); for (let i = 0; i < 4; i++) P.l(15.6 + i * 1.5, 9.8 + b, 15.9 + i * 1.2, 17.6 + b, 'K', 0.3, true);
    for (const [x, y] of [[14.8, 8.8], [16.6, 7.9], [18.6, 8.0], [20.4, 8.4], [17.6, 9.0]]) { P.e(x, y + b, 1.3, 0.9, 'g'); P.d(x - 0.4, y - 0.4 + b, 'G', 0.7, 0.4); }
    leg(P, [13.6, 17.6], [15.6, 19.8], [14.6, 22.4], 1.7, 1.1, 'b', 1.3, 'h'); leg(P, [10.2, 17.6], [8.2, 19.8], [8.8, 22.5], 1.7, 1.1, 'a', 1.3, 'h');
    P.e(12.0, 15.0 + b, 3.6, 4.2, 'a').e(11.2, 15.6 + b, 2.3, 3.1, 'h');
    const hx = 10.6, hy = 8.4 + b; P.e(hx + 3.4, hy + 0.3, 1.2, 1.4, 'h').e(hx, hy, 3.6, 3.3, 'a').e(hx - 0.8, hy + 0.8, 2.9, 2.5, 'h').e(hx - 1.6, hy + 1.7, 1.9, 1.3, 'h');
    eyes(P, hx - 2.2, hx + 0.5, hy + 0.1, H); P.d(hx - 2.6, hy + 1.2, 'K', 0.4, 0.3).d(hx - 1.4, hy + 1.2, 'K', 0.4, 0.3); if (A || W) P.e(hx - 1.7, hy + 2.4, 1.1, 0.6, 'r', true); else P.l(hx - 2.8, hy + 2.2, hx - 0.6, hy + 2.3, 'K', 0.35, true);
    P.t(hx - 6.0, hy - 1.4, hx + 6.0, hy - 1.4, hx + 0.3, hy - 6.2, 'y'); P.l(hx - 6.0, hy - 1.3, hx + 6.0, hy - 1.3, 'k', 0.8); for (const d of [-3.4, -1.2, 1.2, 3.4]) P.l(hx + 0.3, hy - 5.8, hx + d * 1.4, hy - 1.7, 'k', 0.3, true);
    const nh = W ? [15.4, 3.0] : A ? [4.0, 11.4] : [6.2, 16.0 + b], ex = W ? 13.4 : A ? 6.8 : (9.6 + nh[0]) / 2 + 0.6, ey = W ? 7.6 : A ? 13.4 : (12.8 + nh[1]) / 2 + 1;
    P.l(9.8, 12.8 + b, ex, ey, 'a', 1.7).l(ex, ey, nh[0], nh[1], 'a', 1.5); P.e(nh[0], nh[1], 1.2, 1.1, 'h');
    if (A) { for (const [x, y, r] of [[1.0, 9.4, 0.95], [-1.2, 7.2, 0.85], [-1.4, 11.6, 1.0], [0.4, 13.6, 0.9], [-2.9, 9.4, 0.85], [-2.6, 14.4, 0.9]]) { P.e(x, y, r, r, 'K'); P.d(x - 0.5, y - 0.6, 'y', 0.7, 0.6); } P.e(2.4, 16.2, 1.2, 0.7, 'G'); }   // 一整把茶籽散出去
    else if (W) P.e(nh[0] - 0.2, nh[1] - 1.4, 1.5, 1.0, 'K').d(nh[0] - 0.9, nh[1] - 2.1, 'y', 0.7, 0.6).d(nh[0] + 0.4, nh[1] - 1.9, 'y', 0.7, 0.6);
    else { P.l(nh[0], nh[1], nh[0] - 0.8, nh[1] - 3.0, 'g', 0.5, true); P.e(nh[0] - 1.6, nh[1] - 3.2, 1.3, 0.7, 'G').e(nh[0] + 0.3, nh[1] - 3.4, 1.2, 0.7, 'g'); }
  });
  // 鞘精：一把空劍鞘自己站起來，鞘口是嘴，兩條短腿，劍穗當辮子
  MON_DRAW.sheathling245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o, 1.3), s = f ? 0.5 : 0;
    P.l(9.8, 19.0, 9.0, 21.6, 'K', 1.0).l(14.0, 19.0, 14.8, 21.6, 'K', 1.0); P.e(8.4, 22.2, 1.6, 0.8, 'k').e(15.0, 22.2, 1.6, 0.8, 'k');
    quad(P, [8.4, 4.4 + b], [15.6, 4.4 + b], [14.2, 20.4], [9.8, 20.4], 'a'); quad(P, [13.4, 4.6 + b], [15.6, 4.4 + b], [14.2, 20.4], [13.0, 20.4], 'b'); P.l(9.6, 5.4 + b, 10.6, 19.4, 'A', 0.5, true);
    P.r(7.6, 3.4 + b, 8.8, 1.9, 'y'); P.r(8.2, 8.0 + b, 7.6, 0.9, 'y').r(8.9, 15.6 + b * 0.5, 6.2, 0.9, 'y'); quad(P, [9.4, 18.8], [14.6, 18.8], [13.0, 21.4], [11.0, 21.4], 'y'); P.d(11.3, 3.9 + b, 'r', 1.4, 0.9);
    P.e(11.9, 3.2 + b, 3.0, 0.9, 'o', true); if (A || W) { quad(P, [10.9, 3.0 + b], [13.1, 3.0 + b], [12.9, W ? -0.6 : -3.0], [11.5, W ? -0.6 : -3.0], 'e', true); P.l(11.9, 3.0 + b, 12.1, W ? -0.8 : -3.4, 'w', 0.6, true); }
    eyes(P, 10.6, 13.4, 11.2 + b, H, 'e', 1.0); P.l(9.2, 9.7 + b, 11.4, 10.1 + b, 'o', 0.45, true).l(12.6, 10.1 + b, 14.6, 9.7 + b, 'o', 0.45, true); if (A) P.e(11.8, 13.6 + b, 1.2, 0.9, 'o', true); else P.l(11.0, 13.6 + b, 12.8, 13.4 + b, 'o', 0.4, true);
    P.curve(15.4, 8.6 + b, 19.8, 8.0 + b, 18.8 + s, 13.0, 0.6, 'r', false, 10); P.e(18.8 + s, 13.4, 1.1, 1.0, 'y'); for (let i = -2; i <= 2; i++) P.l(18.8 + s, 14.0, 18.8 + s + i * 0.7, 18.0 + (i % 2) * 0.5, 'r', 0.55);
    if (A) P.curve(3.4, 3.0, -1.6, 10.0, 3.0, 17.6, 0.7, 'e', true, 14).curve(4.2, 4.6, 0.6, 10.2, 3.8, 16.0, 0.4, 'w', true, 12);
    const ah = W ? [5.6, 8.6] : A ? [4.4, 13.2] : [5.6, 14.6 + s * 0.4]; P.l(8.8, 12.0 + b, ah[0], ah[1], 'K', 0.9); P.e(ah[0], ah[1], 0.9, 0.9, 'k');
  });

  // 紙燕：斷了線的沙燕風箏，圓頭大眼，兩片尖翅膀張得很開，尾巴剪成兩叉，紙底下看得到竹骨
  MON_DRAW.papswallow245 = posed(function (P0, f, pose) {
    const { W, A, H } = poseOf(pose, f), v = MonArt.LP == null ? (f ? 1 : -1) : MonArt.wv(0), dx = A ? -2.4 : 0, dy = A ? 1.0 : v * 0.5, P = tf(P0, 12, 11, 1, dx, dy, A ? -1.0 : H ? 0.3 : W ? -0.05 : -0.44 + v * 0.05);
    const up = W ? -4.4 : A ? 3.4 : v * 1.0;
    // 斷掉的線，從肚子垂下來，不跟著身體轉
    P0.curve(13.0 + dx, 13 + dy, 17.0 + dx + v * 0.4, 17.0, 14.6 + dx + v, 21.0, 0.35, 'w', true, 12); P0.curve(14.6 + dx + v, 21.0, 13.4 + dx + v, 23.0, 15.6 + dx + v * 1.4, 24.2, 0.35, 'w', true, 7);
    // 尾巴：兩片長長的尖叉
    for (const s of [1, -1]) { const L = s < 0 ? 'a' : 'b', tx = 12 + s * (A ? 4.4 : 7.4), ty = 20.6 + v * 0.5 * s; P.t(12 - s * 0.6, 12.0, 12 + s * 3.6, 10.6, tx, ty, L); P.t(12 + s * 0.2, 13.4, 12 + s * (A ? 1.8 : 2.8), 17.4, tx, ty, L); P.l(12 + s * 2.0, 13.0, 12 + s * (A ? 3.6 : 5.8), 18.0 + v * 0.4 * s, 'k', 0.4, true); P.d(tx - s * 0.9 - 0.4, ty - 1.8, 'h', 0.9, 0.8); }
    // 翅膀：前緣一根竹骨彎成弓，紙上畫一隻眼睛一樣的圓花，翅尖往後掠
    for (const s of [1, -1]) {
      const L = s < 0 ? 'a' : 'b', q = (x, y) => [12 + s * x, y + up * (x - 2) / 9], a0 = q(1.4, 6.4), a1 = q(7.6, 5.0), a2 = q(13.4, 8.4), c1 = q(7.4, 11.8), c0 = q(1.6, 12.6);
      quad(P, a0, a1, c1, c0, L); P.t(...a1, ...a2, ...c1, L); P.l(...a0, ...a1, 'k', 0.6, true).l(...a1, ...a2, 'k', 0.6, true); P.l(...q(2.4, 11.0), ...q(10.6, 8.8), 'k', 0.4, true);
      const e = q(6.4, 8.4); P.e(e[0], e[1], 2.0, 1.8, 'y', true).e(e[0], e[1], 1.1, 1.0, 'r', true); P.d(e[0] - 0.7, e[1] - 0.8, 'w', 0.8, 0.8);
    }
    // 身體和頭
    P.e(12, 11.0, 3.0, 3.8, 'a').e(12, 11.8, 2.0, 2.8, 'h'); P.e(12, 12.4, 0.9, 0.9, 'r', true);
    P.e(12, 5.8, 4.2, 3.7, 'a').e(12, 6.8, 3.3, 2.6, 'h'); P.t(11.2, 1.2, 12.9, 1.2, 12, 3.8, 'r', true);
    if (H) { P.l(9.3, 5.8, 11.0, 6.4, 'o', 0.5, true).l(13.0, 6.4, 14.7, 5.8, 'o', 0.5, true); } else for (const s of [-1, 1]) { P.e(12 + s * 2.0, 6.1, 1.35, 1.35, 'w', true); P.r(12 + s * 2.0 - 0.8, 5.5, 1.3, 1.5, 'o', true); P.d(12 + s * 2.0 - 0.8, 5.5, 'w', 0.6, 0.6); }
    for (const s of [-1, 1]) P.d(12 + s * 3.0 - 0.4, 7.9, 'r', 0.8, 0.7); P.t(11.0, 7.7, 13.0, 7.7, 12, 9.8, 'y');
    if (A) { for (const [x, y, n] of [[18.0, 1.0, 4.4], [21.0, 6.4, 5.0], [19.6, 20.6, 4.2]]) P0.curve(x, y, x + n * 0.5, y - 1.4, x + n, y - 0.4, 0.35, 'w', true, 8); P0.curve(3.0, -1.0, -4.4, 1.0, -4.0, 9.0, 0.45, 'w', true, 12); }   // 帶起來的一陣風
  });
  // 蜈蚣鳶：一顆畫得很神氣的龍頭，後面拖著一片一片的圓紙，每片橫穿一根竹籤，兩頭綁著羽毛，飛起來像浪一樣
  MON_DRAW.centikite245 = posed(function (P0, f, pose) {
    const { W, A, H } = poseOf(pose, f), v = (k) => (MonArt.LP == null ? Math.sin(k * 6.28 + (f ? 1.4 : 0)) : MonArt.wv(k)), P = tf(P0, 12, 13, 1, A ? -0.6 : W ? 1.0 : 0, 0, H ? 0.12 : 0), n = 6;
    // 出手：整條翻過頭頂；蓄力：弓起來；平常：一高一低往後飄
    const ROLL = [[9.0, 15.0], [13.4, 17.0], [18.0, 15.2], [20.0, 10.6], [17.6, 6.0], [12.8, 3.6], [7.4, 3.4]];
    const at = (i) => (A ? ROLL[i] : [9.4 + i * (W ? 2.5 : 3.2), (W ? 13.0 - Math.sin(i * 0.55) * 6.0 : 11.4 - Math.sin(i * 1.05 + 0.5) * 2.6) + v(0.1 - i * 0.14) * (0.5 + i * 0.16)]);
    const dir = (i) => { const p = at(Math.max(0, i - 1)), q = at(Math.min(n, i + 1)), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
    // 尾巴尖：兩條長布條
    { const [x, y] = at(n), [tx, ty] = dir(n); for (const [s, L] of [[1, 'g'], [-1, 'r']]) P.curve(x, y, x + tx * 3 - ty * s * 1.6, y + ty * 3 + tx * s * 1.6, x + tx * 6.2 - ty * s * 2.6, y + ty * 6.2 + tx * s * 2.6 + v(0.5) * 0.5, 0.8, L, false, 10); }
    for (let i = n; i >= 0; i--) {
      const [x, y] = at(i), [tx, ty] = dir(i), r = 3.3 - i * 0.2, nx = -ty * 0.94 + tx * 0.34, ny = tx * 0.94 + ty * 0.34;   // 竹籤斜著穿過去，兩頭都看得到
      if (i) for (const s of [-1, 1]) { P.l(x, y, x + nx * s * (r + 2.4), y + ny * s * (r + 2.4), 'k', 0.45, true); P.e(x + nx * s * (r + 2.9), y + ny * s * (r + 2.9), 1.05, 0.95, s < 0 ? 'y' : 'g'); }
      P.e(x, y, r * (0.62 + Math.abs(ty) * 0.38), r * (0.62 + Math.abs(tx) * 0.38), i % 2 ? 'b' : 'a'); P.e(x + tx * 0.5, y + ty * 0.5, r * 0.5, r * 0.58, 'h', true); P.e(x + tx * 0.9, y + ty * 0.9, 0.7, 0.8, i % 2 ? 'g' : 'r', true);
    }
    if (A) { P.curve(3.6, 0.4, 12.0, -3.2, 19.6, 1.2, 0.4, 'w', true, 16); P.curve(22.4, 3.4, 25.4, 8.0, 24.6, 13.0, 0.4, 'w', true, 9); }   // 翻過來帶起的風
    // 龍頭：翹鼻子、張著嘴、圓滾滾的大眼睛，兩支金角往後揚，下巴一把綠鬍子
    const hx = A ? 5.4 : W ? 7.6 : 6.4, hy = (A ? 13.6 : W ? 13.4 : 11.0) + v(0.1) * 0.3, Q = tf(P, hx, hy, 1, 0, 0, A ? -0.28 : W ? 0.16 : 0), open = A || W ? 1.5 : 0.5;
    for (const [dx, dy, ex, ey] of [[2.6, -1.6, 6.2, -4.6], [3.2, 0.4, 7.4, -0.6], [2.6, 2.2, 6.0, 4.4]]) Q.t(hx + dx - 1.0, hy + dy - 1.2, hx + dx - 0.4, hy + dy + 1.4, hx + ex, hy + ey, 'g');
    Q.l(hx + 1.6, hy - 2.4, hx + 3.6, hy - 6.2, 'y', 1.1).l(hx + 2.8, hy - 4.6, hx + 5.2, hy - 5.0, 'y', 0.7); Q.l(hx - 0.4, hy - 3.0, hx + 0.4, hy - 6.4, 'y', 0.9);
    quad(Q, [hx - 0.4, hy + 1.2], [hx + 2.0, hy + 2.2], [hx - 1.6, hy + 3.0 + open], [hx - 4.0, hy + 1.8 + open], 'b'); Q.t(hx - 3.4, hy + 2.6 + open, hx - 0.4, hy + 3.0 + open, hx - 2.6, hy + 6.0 + open, 'g');
    quad(Q, [hx - 4.4, hy + 0.4], [hx + 0.8, hy + 0.8], [hx - 0.2, hy + 2.0 + open * 0.8], [hx - 3.8, hy + 1.4 + open], 'o', true); Q.l(hx - 3.0, hy + 1.7 + open, hx - 0.8, hy + 1.9 + open, 'r', 0.7, true);
    Q.e(hx + 0.6, hy - 0.6, 3.5, 3.1, 'a'); quad(Q, [hx - 5.0, hy - 1.4], [hx - 0.4, hy - 2.4], [hx + 0.6, hy + 1.2], [hx - 4.8, hy + 1.0], 'a'); Q.e(hx - 4.6, hy - 1.2, 1.3, 1.2, 'r'); Q.d(hx - 5.2, hy - 1.2, 'o', 0.7, 0.7); Q.l(hx - 4.8, hy + 0.9, hx + 1.4, hy + 1.1, 'y', 0.5, true);
    for (const d of [-4.4, -2.8, -1.2]) Q.t(hx + d - 0.5, hy + 1.1, hx + d + 0.5, hy + 1.1, hx + d, hy + 2.3, 'w', true);
    if (H) Q.l(hx - 1.6, hy - 1.8, hx + 1.2, hy - 1.2, 'o', 0.55, true); else { Q.e(hx - 0.2, hy - 1.7, 1.7, 1.6, 'w', true); Q.r(hx - 1.3, hy - 2.1, 1.4, 1.5, 'o', true); Q.d(hx - 1.2, hy - 2.1, 'e', 0.7, 0.7); Q.l(hx - 1.9, hy - 3.5, hx + 1.4, hy - 3.0, 'y', 0.6, true); }
    Q.curve(hx - 4.6, hy + 0.2, hx - 7.4, hy + 0.6, hx - 6.6, hy + 4.2 + v(0.3) * 0.4, 0.45, 'y', true, 10);
  });
  // 皮影武生：一張剪出來的影子，關節用線釘著，三根竹棍操著，背後插四面靠旗
  MON_DRAW.shadowwu245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o, 1.2), s = f ? 0.5 : 0;
    for (const [x, y, x1, y1] of [[14.6, 12.0, 22.6, 23.4], [6.0, 15.0, 20.6, 23.6]]) P.l(x, y + b, x1, y1, 'k', 0.35, true);   // 竹棍
    for (const [a, l] of [[-1.05, 8.2], [-0.72, 8.8], [-0.4, 8.6], [-0.08, 7.6]]) { const x = 13.4 + Math.cos(a) * l, y = 11.6 + b + Math.sin(a) * l; P.l(13.4, 11.6 + b, x, y, 'k', 0.4); P.t(x, y, x - Math.cos(a) * 3.6, y - Math.sin(a) * 3.6, x + 2.2 + s, y + 2.4, 'r'); P.d(x - 0.6, y + 0.2, 'y', 0.5, 0.5); }
    leg(P, [13.2, 16.6 + b], [16.0, 19.0], [15.4, 22.2], 1.5, 1.0, 'b', 1.3, 'K'); leg(P, [10.6, 16.6 + b], A ? [6.4, 18.0] : [8.6, 19.2], A ? [4.8, 21.6] : [8.2, 22.3], 1.6, 1.0, 'a', 1.3, 'K');
    quad(P, [8.8, 11.0 + b], [15.0, 11.0 + b], [15.8, 17.8 + b], [8.0, 17.8 + b], 'a'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) P.d(9.2 + i * 1.5 + (j % 2) * 0.6, 12.2 + j * 1.7 + b, 'y', 0.7, 0.5); P.r(8.4, 15.4 + b, 7.2, 0.9, 'g'); P.t(9.0, 17.0 + b, 12.0, 17.0 + b, 9.4, 20.4, 'g').t(12.0, 17.0 + b, 15.4, 17.0 + b, 14.4, 20.2, 'r');
    const hx = 11.2, hy = 7.6 + b; quad(P, [hx - 2.6, hy - 2.0], [hx + 2.8, hy - 2.2], [hx + 2.4, hy + 2.8], [hx - 1.6, hy + 3.0], 'h'); P.t(hx - 2.5, hy - 0.4, hx - 2.3, hy + 1.1, hx - 3.9, hy + 0.9, 'h'); P.t(hx - 2.2, hy + 2.0, hx + 1.4, hy + 2.6, hx - 1.4, hy + 7.0, 'K'); P.l(hx - 2.2, hy - 0.9, hx + 0.4, hy - 1.7, 'o', 0.7, true); if (H) P.l(hx - 1.8, hy + 0.2, hx - 0.2, hy + 0.3, 'o', 0.4, true); else { P.e(hx - 1.0, hy + 0.2, 1.1, 0.6, 'w', true); P.d(hx - 1.6, hy - 0.1, 'o', 0.7, 0.7); }
    quad(P, [hx - 3.4, hy - 2.0], [hx + 3.6, hy - 2.2], [hx + 2.6, hy - 4.8], [hx - 2.2, hy - 4.8], 'a'); P.r(hx - 3.6, hy - 2.6, 7.4, 0.8, 'y'); P.t(hx - 0.6, hy - 4.6, hx + 1.2, hy - 4.6, hx + 0.3, hy - 7.0, 'y'); P.e(hx - 2.8, hy - 4.6, 0.9, 0.9, 'r').e(hx + 3.0, hy - 4.6, 0.9, 0.9, 'r'); P.curve(hx + 1.8, hy - 4.6, hx + 5.6, hy - 10.2, hx + 9.0 + s, hy - 6.2, 0.4, 'y', true, 12);
    const nh = W ? [7.4, 7.4] : A ? [4.5, 12.6] : [5.8, 13.6 + b]; P.l(9.6, 12.0 + b, (9.4 + nh[0]) / 2, (13.6 + nh[1]) / 2, 'b', 1.5).l((9.4 + nh[0]) / 2, (13.6 + nh[1]) / 2, nh[0], nh[1], 'a', 1.3); P.e(nh[0], nh[1], 0.9, 0.9, 'h'); const d = W ? [0.3, -1] : A ? [-1, 0.06] : [-0.5, -0.86]; P.l(nh[0] - d[0] * 7, nh[1] - d[1] * 7, nh[0] + d[0] * 6, nh[1] + d[1] * 6, 'k', 0.6); P.t(nh[0] + d[0] * 5.6 - d[1], nh[1] + d[1] * 5.6 + d[0], nh[0] + d[0] * 5.6 + d[1], nh[1] + d[1] * 5.6 - d[0], nh[0] + d[0] * 9.4, nh[1] + d[1] * 9.4, 'w'); P.e(nh[0] + d[0] * 5.4, nh[1] + d[1] * 5.4, 0.9, 0.9, 'r');
    for (const [x, y] of [[9.4, 12.2], [14.6, 12.2], [10.8, 16.8], [13.4, 16.8]]) P.d(x, y + b, 'w', 0.5, 0.5);   // 關節的線頭
  });

  // 水袖衣：沒有人穿的戲服，鳳冠浮在領口上面，兩條水袖甩得比身體還長
  MON_DRAW.sleeverobe245 = posed(function (P0, f, pose) {
    const { W, A, H, br: b } = poseOf(pose, f), v = (k) => (MonArt.LP == null ? (f ? 0.8 : -0.8) * Math.cos(k * 6) : MonArt.wv(k)), P = A ? tf(P0, 12, 20, 1, -1.6, 0, -0.14) : H ? tf(P0, 12, 20, 1, 1.2, 0, 0.16) : P0, fy = v(0) * 0.35;
    tube(P, 15.6, 11.0 + fy, 20.6, 8.6 + fy, 20.2, 15.0 + v(0.2), 1.9, 1.7, 'b', 14); tube(P, 20.2, 15.0 + v(0.2), 19.8, 20.4, 23.4 + v(0.4) * 0.6, 21.6, 1.5, 0.8, 'w', 14);
    quad(P, [8.8, 9.2 + fy], [15.8, 9.2 + fy], [18.6 + v(0.3) * 0.6, 21.2], [6.2 + v(0.3) * 0.6, 21.2], 'a'); quad(P, [12.8, 9.6 + fy], [15.8, 9.2 + fy], [18.6 + v(0.3) * 0.6, 21.2], [14.6, 21.2], 'b'); for (let i = 0; i < 6; i++) { const x = 6.8 + i * 2.2 + v(0.3) * 0.6; P.t(x - 1.0, 21.0, x + 1.2, 21.0, x + 0.1, 23.0 + v(i * 0.15) * 0.4, i % 2 ? 'y' : 'a'); } P.l(6.4 + v(0.3) * 0.6, 20.6, 18.4 + v(0.3) * 0.6, 20.6, 'y', 0.7);
    P.e(11.4, 15.0 + fy, 2.0, 1.9, 'y').e(11.4, 15.0 + fy, 1.3, 1.2, 'r', true).e(11.4, 15.0 + fy, 0.6, 0.6, 'w', true); for (const [x, y] of [[9.4, 18.4], [14.4, 17.8], [15.0, 13.0]]) { P.e(x, y, 0.8, 0.7, 'w', true); P.d(x - 0.2, y - 0.2, 'r', 0.4, 0.4); }
    P.e(12.2, 9.2 + fy, 3.0, 1.1, 'K', true); for (let i = -3; i <= 3; i++) P.e(12.2 + i * 1.25, 10.2 + fy + Math.abs(i) * -0.25, 0.95, 1.1, i % 2 ? 'r' : 'y');
    const hx = 12.0, hy = 4.8 + fy * 1.6; if (!H) { P.e(hx - 1.2, hy + 2.6, 0.55, 0.55, 'e', true).e(hx + 1.0, hy + 2.6, 0.55, 0.55, 'e', true); } else P.l(hx - 1.8, hy + 2.6, hx + 1.6, hy + 2.6, 'e', 0.35, true);
    P.curve(hx - 3.8, hy + 0.8, hx, hy - 3.0, hx + 3.8, hy + 0.8, 1.3, 'y', false, 12); for (const [dx, dy, r] of [[0, -2.2, 1.3], [-2.3, -1.3, 1.0], [2.3, -1.3, 1.0], [-3.8, 0.4, 0.8], [3.8, 0.4, 0.8]]) { P.e(hx + dx, hy + dy, r, r, 'g'); P.e(hx + dx, hy + dy, r * 0.5, r * 0.5, 'r', true); P.d(hx + dx - 0.4, hy + dy - 0.5, 'w', 0.4, 0.4); } for (const s of [-1, 1]) for (let i = 0; i < 4; i++) P.d(hx + s * 4.0 - 0.2, hy + 1.6 + i * 1.1, 'w', 0.55, 0.7);
    if (A) { tube(P, 9.0, 11.0 + fy, 4.0, 7.0, 1.0, 11.6, 1.9, 1.6, 'a', 14); tube(P, 1.0, 11.6, -1.8, 15.0, -4.0, 11.6, 1.6, 0.8, 'w', 14); } else if (W) { tube(P, 9.0, 11.0 + fy, 5.2, 7.0, 7.0, 2.6, 1.9, 1.6, 'a', 14); tube(P, 7.0, 2.6, 9.4, -2.0, 15.8, -1.0, 1.5, 0.8, 'w', 16); } else { tube(P, 9.0, 11.0 + fy, 3.6, 10.0 + fy, 3.4, 15.6 + v(0.15), 1.9, 1.7, 'a', 14); tube(P, 3.4, 15.6 + v(0.15), 3.2, 20.6, 0.2 + v(0.35) * 0.6, 21.4, 1.5, 0.8, 'w', 14); }
  });

  // 流沙狐：身子是沙堆成的，耳朵比臉還大，腳邊總有一小堆沙；出手是用尾巴把沙往前掃
  MON_DRAW.sandfennec245 = posed(function (P0, f, pose) {
    const { W, A, H, br: b } = poseOf(pose, f), P = A ? tf(P0, 16, 23, 1, -2.2, -0.3, -0.1) : H ? tf(P0, 16, 23, 1, 1.0, 0, 0.1) : W ? tf(P0, 16, 23, 1, 1.0, 0.2, 0.08) : P0, v = MonArt.LP == null ? (f ? 0.7 : -0.7) : MonArt.wv(0.1);
    // 尾巴：又粗又蓬，尖端散成一粒一粒的沙；出手甩到頭頂往前掃
    if (A) { tube(P, 17.6, 16.6 + b, 24.6, 9.0, 16.0, 4.4, 1.5, 2.8, 'a', 18); P.e(13.2, 3.9, 2.7, 2.2, 'h').e(11.2, 4.1, 1.7, 1.4, 'w'); for (const [x, y] of [[8.4, 3.0], [6.2, 5.2], [9.0, 6.2], [3.6, 3.6]]) P.d(x, y, 'y', 0.9, 0.8); }
    else { tube(P, 17.6, 17.0 + b, 23.6, 17.6, 21.6 + v * 0.4, 10.6, 1.5, 2.9, 'a', 16); P.e(21.2 + v * 0.5, 8.6, 2.2, 2.4, 'h').e(20.8 + v * 0.6, 7.0, 1.3, 1.4, 'w'); for (const [x, y] of [[23.8, 7.0], [22.4, 4.4], [19.4, 4.6]]) P.d(x + v * 0.5, y, 'y', 0.8, 0.8); }
    leg(P, [16.8, 18.4], [17.8, 20.4], [17.4, 22.3], 1.2, 0.8, 'b', 0.9, 'k'); leg(P, [10.0, 18.4], [A ? 7.6 : 9.4, 20.4], [A ? 5.8 : 9.0, 22.2], 1.2, 0.8, 'b', 0.9, 'k');
    P.e(13.8, 16.4 + b, 5.0, 3.0, 'a').e(13.0, 18.0 + b, 3.6, 1.5, 'h'); for (const [x, y] of [[12, 14.6], [15.4, 15.2]]) P.l(x, y + b, x + 1.8, y + 0.3 + b, 'y', 0.3, true);
    leg(P, [17.8, 18.0], [19.0, 20.2], [18.8, 22.4], 1.4, 0.9, 'a', 1.0, 'k'); leg(P, [11.0, 18.6], [A ? 8.4 : 10.8, 20.6], [A ? 6.8 : 10.6, 22.4], 1.3, 0.9, 'a', 1.0, 'k');
    // 腳邊的沙，一邊一小堆
    P.e(A ? 7.4 : 10.0, 23.0, 2.5, 0.9, 'y').e(18.4, 23.0, 2.8, 1.0, 'y'); P.d(A ? 5.2 : 7.6, 21.8, 'y', 0.8, 0.8); P.d(21.6, 21.6, 'y', 0.8, 0.8);
    const hx = A ? 6.4 : 7.8, hy = (A ? 13.6 : W ? 13.0 : 11.8) + b;
    P.t(hx + 1.0, hy - 1.6, hx + 4.2, hy + 0.2, hx + 6.8, hy - 8.4 + v * 0.3, 'b'); P.t(hx + 2.0, hy - 1.8, hx + 3.8, hy - 0.6, hx + 6.0, hy - 6.6 + v * 0.3, 'r', true); P.t(hx - 2.6, hy - 1.4, hx + 1.4, hy - 2.2, hx - 1.6, hy - 9.8 + v * 0.3, 'a'); P.t(hx - 1.8, hy - 2.0, hx + 0.6, hy - 2.4, hx - 1.4, hy - 7.8 + v * 0.3, 'r', true);
    P.e(hx, hy, 3.5, 2.9, 'a').e(hx - 1.4, hy + 1.1, 2.4, 1.6, 'h'); P.t(hx - 2.6, hy - 0.2, hx - 2.2, hy + 2.0, hx - 5.2, hy + 1.3, 'h'); P.e(hx - 4.9, hy + 1.0, 0.7, 0.6, 'o', true); if (A) { P.t(hx - 3.6, hy + 1.8, hx - 1.2, hy + 1.6, hx - 3.4, hy + 3.4, 'r', true); P.t(hx - 3.8, hy + 1.7, hx - 3.1, hy + 1.7, hx - 3.5, hy + 2.6, 'w', true); }
    eyes(P, hx - 1.9, hx + 0.9, hy - 0.3, H, 'e', 0.95);
    if (A) { for (const [x, y, r] of [[-0.6, 20.6, 1.5], [0.8, 17.2, 1.3], [-2.2, 15.8, 1.7], [-2.8, 19.0, 1.2], [-0.6, 12.6, 1.3], [-3.2, 12.2, 1.1]]) P.e(x, y, r, r * 0.8, 'y'); for (const [x, y] of [[-4.2, 14.2], [-2.0, 10.4], [1.8, 20.0], [-4.2, 17.6]]) P.d(x, y, 'w', 0.8, 0.8); }   // 一陣沙往前撲
  });
  // 琉璃蠍：沙子被地底的熱燒成的琉璃，一節一節透著光，肚子裡包著一顆星星的影子，尾針上一滴還沒涼
  MON_DRAW.glassscorp245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H } = o, b = o.br, P = A ? tf(P0, 15, 23, 1, -1.2, 0, -0.04) : H ? tf(P0, 15, 23, 1, 1.0, 0, 0.08) : P0, s = f ? 0.4 : 0;
    const lg = (x, kx, fx, L) => { P.l(x, 19.0 + b, kx, 17.2 + s, L, 1.0).l(kx, 17.2 + s, fx, 22.4, L, 0.8); };   // 腳：膝蓋拱起來，再往外落地
    lg(13.0, 14.0, 13.8, 'b-'); lg(15.6, 17.2, 17.6, 'b-'); lg(17.8, 20.4, 21.2, 'b-');
    // 尾巴：一顆一顆的琉璃珠拱過背上，尾尖是一滴燒紅的
    const tip = A ? [5.2, 7.4] : W ? [16.4, 3.4] : [13.2, 5.0 - s * 0.6], TL = [20.0, 17.0 + b, A ? 26.6 : 26.8, A ? 2.6 : 6.0, tip[0], tip[1]], Q2 = (t) => { const u = 1 - t; return [u * u * TL[0] + 2 * u * t * TL[2] + t * t * TL[4], u * u * TL[1] + 2 * u * t * TL[3] + t * t * TL[5]]; }, n = A ? 8 : 5;
    for (let i = 0; i <= n; i++) { const [x, y] = Q2(i / (n + 0.6)), r = 2.1 - i * (0.75 / n); P.e(x, y, r, r, i % 2 ? 'b' : 'a'); P.d(x - 0.9, y - 1.0, 'w', 0.9, 0.8); }
    const a = A ? 2.5 : W ? 2.9 : 2.1, c = Math.cos(a), d = Math.sin(a); P.e(tip[0], tip[1], 1.8, 1.7, 'r'); P.t(tip[0] - d * 1.2, tip[1] + c * 1.2, tip[0] + d * 1.2, tip[1] - c * 1.2, tip[0] + c * 4.6, tip[1] + d * 4.6, 'e'); P.d(tip[0] - 0.8, tip[1] - 0.8, 'w', 0.9, 0.8);
    if (A) for (const q of [1.5, 2.3, 3.1]) P.l(1.4 + Math.cos(q) * 1.6, 11.2 + Math.sin(q) * 1.6, 1.4 + Math.cos(q) * 3.4, 11.2 + Math.sin(q) * 3.4, q === 2.3 ? 'w' : 'r', 0.5, true);   // 扎下去濺出來的火星
    if (!A && !W) P.e(tip[0] + c * 5.4, tip[1] + d * 5.4 + 1.2 + s, 0.75, 0.9, 'r', true);
    // 鉗子：細細的手臂伸到前面，掌上兩根尖尖的指頭
    const claw = (sx, sy, cx, cy, L, g) => { const mx = (sx + cx) / 2 + 0.2, my = (sy + cy) / 2 + 1.2; P.l(sx, sy, mx, my, L, 1.0).l(mx, my, cx + 1.2, cy + 0.2, L, 1.0); P.e(cx, cy, 2.1, 1.9, L); P.t(cx - 0.8, cy - 1.7, cx + 0.9, cy - 0.8, cx - 4.2, cy - 1.7 - g, L); P.t(cx - 1.0, cy + 0.2, cx + 0.5, cy + 1.6, cx - 3.8, cy + 0.8 + g, L); P.l(cx - 1.0, cy - 0.3, cx - 4.2, cy - 0.5, 'o', 0.6, true); P.d(cx - 0.9, cy - 1.4, 'w', 1.4, 0.8); };
    const g = W ? 1.0 : A ? 0.1 : 0.5 + s * 0.5; claw(10.4, 17.0 + b, W ? 6.6 : A ? 4.2 : 5.6, (W ? 9.4 : A ? 15.0 : 12.0) + b, 'b', g);
    // 身體：四節背甲，由後到前越來越大
    for (const [x, y, rx, ry, L] of [[19.6, 17.8, 2.0, 1.9, 'a'], [17.4, 17.7, 2.5, 2.2, 'a'], [14.6, 17.6, 2.9, 2.6, 'a'], [11.2, 18.0, 2.9, 2.4, 'a']]) { P.e(x + 0.5, y + 0.1 + b, rx + 0.1, ry + 0.1, 'b-'); P.e(x, y + b, rx, ry, L); if (x > 12) P.d(x - rx * 0.4, y - ry * 0.66 + b, 'w', 1.4, 0.8); }
    const k = P.k, dot = (x, y, L, w = 1, h = 1) => P.d((Math.round(x * k) + 0.01) / k, (Math.round(y * k) + 0.01) / k, L, w / k, h / k);
    { const x = 15.0, y = 17.4 + b; dot(x - 1 / k, y, 'e', 3); dot(x, y - 1 / k, 'e', 1, 3); dot(x, y, 'w'); }   // 肚子裡的星星
    if (H) P.l(8.8, 17.6 + b, 11.0, 18.2 + b, 'o', 0.5, true); else { dot(8.9, 16.9 + b, 'e', 1, 2); dot(10.5, 16.5 + b, 'e', 3, 3); dot(10.5, 16.5 + b, 'w', 1, 1); dot(11.2, 16.9 + b, 'o', 1, 2); }
    lg(12.0, 10.6, 9.4, 'a'); lg(14.4, 14.2, 13.0, 'a'); lg(16.8, 18.4, 18.6, 'a');
    claw(9.6, 19.4 + b, W ? 4.2 : A ? 2.0 : 3.6, (W ? 16.8 : A ? 19.4 : 19.8) + b, 'a', g);
  });
  Object.assign(SIZE58, { teamonkey245: 58, sheathling245: 58, papswallow245: 62, centikite245: 72, shadowwu245: 66, sleeverobe245: 68, sandfennec245: 60, glassscorp245: 64 });
  if (MonArt.MAT43) { Object.assign(MonArt.MAT43.fur || {}, { teamonkey245: 1, sandfennec245: 1 }); }
})();

(function () {
  if (typeof MON_DRAW === 'undefined' || typeof SIZE58 === 'undefined' || !SIZE58.kit) return;
  const { posed, tube } = BOSS57.kit, { tf, quad, leg, poseOf } = SIZE58.kit;
  const stand = (P0, o, k = 1) => (o.A ? tf(P0, 12, 23, 1, -2.0 * k, 0, -0.14 * k) : o.H ? tf(P0, 12, 23, 1, 1.2, 0, 0.14) : o.W ? tf(P0, 12, 23, 1, 0.8, 0, 0.08) : P0);
  const eyes = (P, x0, x1, y, shut, L = 'e', r = 0.8) => { for (const x of [x0, x1]) { if (shut) P.l(x - 0.8, y, x + 0.7, y + 0.1, 'o', 0.45, true); else { P.e(x, y, r, r * 1.05, L, true); P.d(x - 0.4, y - 0.4, 'o', 0.75, 0.9); P.d(x - 0.5, y - 0.6, 'w', 0.35, 0.35); } } };
  const lid = (P, x, y, w = 1.0) => P.curve(x - w, y, x, y + 0.9, x + w, y, 0.4, 'o', true, 7);   // 閉著的眼睛，往下彎

  // 提燈紙人：紙糊的小廝，白白的紙臉上兩團沒點正的紅暈，手裡一盞青白的燈籠
  MON_DRAW.paperlad245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o), s = f ? 0.5 : 0;
    P.l(10.4, 18.8, 10.0, 21.6, 'a', 1.5).l(14.6, 18.8, 15.0, 21.6, 'a', 1.5); P.e(9.6, 22.3, 1.7, 0.8, 'K').e(15.2, 22.3, 1.7, 0.8, 'K');
    P.l(15.6, 13.2 + b, 18.0, 16.2 + b, 'k', 2.0); P.e(18.2, 17.0 + b, 1.0, 1.0, 'h');
    quad(P, [9.6, 12.2 + b], [15.8, 12.2 + b], [17.6 + s, 19.8], [7.8, 19.8], 'k'); P.t(11.0, 12.2 + b, 13.8, 12.2 + b, 12.2, 14.8 + b, 'a'); P.l(12.6, 14.6 + b, 12.2, 19.4, 'y', 0.5, true); P.r(8.8, 15.8 + b * 0.5, 7.9, 1.0, 'r'); P.l(7.8, 19.5, 17.6 + s, 19.5, 'y', 0.5, true); P.d(14.6, 17.6, 'b', 1.6, 0.6).d(9.6, 18.0, 'b', 0.9, 0.6);   // 紙的摺痕
    // 頭：一張白紙糊的圓臉，兩點小眼睛，紅暈一邊高一邊低
    const hx = 12.2, hy = 7.6 + b; P.l(hx + 3.6, hy - 1.4, hx + 5.8, hy + 2.6 + s, 'K', 0.9); P.d(hx + 5.4, hy + 2.4 + s, 'r', 0.9, 0.9);
    quad(P, [hx - 4.3, hy - 2.6], [hx + 4.0, hy - 2.8], [hx + 3.3, hy + 3.6], [hx - 3.4, hy + 3.8], 'h'); P.e(hx - 0.1, hy + 0.6, 4.2, 3.4, 'h');
    if (H) { P.l(hx - 3.2, hy - 0.5, hx - 1.6, hy + 0.2, 'o', 0.45, true).l(hx + 0.8, hy + 0.2, hx + 2.4, hy - 0.5, 'o', 0.45, true); } else { P.r(hx - 2.8, hy - 0.9, 0.9, 1.7, 'o', true).r(hx + 1.4, hy - 0.9, 0.9, 1.7, 'o', true); }
    P.d(hx - 3.5, hy + 1.5, 'r', 1.6, 1.4).d(hx + 1.8, hy + 0.9, 'r', 1.6, 1.4); if (A || W) P.e(hx - 0.4, hy + 2.5, 0.9, 0.7, 'r', true); else P.d(hx - 0.9, hy + 2.2, 'r', 1.2, 0.7);
    P.e(hx, hy - 3.0, 4.4, 1.3, 'K').e(hx, hy - 4.2, 3.3, 2.2, 'K'); P.l(hx - 4.0, hy - 2.5, hx + 3.9, hy - 2.6, 'k', 0.5, true); P.e(hx, hy - 6.3, 0.9, 0.8, 'r');
    // 燈籠：一根竹竿挑著，骨架一條一條，裡面是青白色的光
    const nh = W ? [6.8, 7.0] : A ? [4.4, 11.8] : [6.6, 15.0 + b]; P.l(9.8, 13.4 + b, (9.8 + nh[0]) / 2, (13.8 + nh[1]) / 2 + 0.4, 'k', 2.0).l((9.8 + nh[0]) / 2, (13.8 + nh[1]) / 2 + 0.4, nh[0], nh[1], 'k', 1.7); const lx = nh[0] - 3.6, ly = nh[1] - 2.6, R = A ? 3.1 : 2.7; P.l(nh[0] + 1.0, nh[1] + 0.8, lx, ly, 'y', 0.5, true); P.e(nh[0], nh[1], 1.1, 1.0, 'h');
    const cy = ly + 1.6 + R; P.l(lx, ly, lx, cy - R, 'o', 0.35, true); P.e(lx, cy, R, R * 1.08, 'e'); P.e(lx - 0.2, cy, R * 0.42, R * 0.62, 'w', true); for (const q of [-1, 1]) P.curve(lx + q * 0.9, cy - R * 0.9, lx + q * R * 0.95, cy, lx + q * 0.9, cy + R * 0.9, 0.3, 'g', true, 8);
    P.r(lx - 1.3, cy - R * 1.08 - 0.7, 2.6, 0.9, 'K').r(lx - 1.3, cy + R * 1.02, 2.6, 0.9, 'K'); P.l(lx, cy + R * 1.1 + 0.9, lx + s * 0.4, cy + R * 1.1 + 3.0, 'r', 0.7);
    if (A) for (const [dx, dy, r] of [[-2.4, -6.2, 1.3], [-2.8, 5.8, 1.3]]) { P.l(lx + dx - r, cy + dy, lx + dx + r, cy + dy, 'e', 0.5, true); P.l(lx + dx, cy + dy - r, lx + dx, cy + dy + r, 'e', 0.5, true); P.d(lx + dx - 0.4, cy + dy - 0.4, 'w', 0.8, 0.8); }   // 燈光一點一點飄過去
  });
  // 餓鬼食客：肚子像鼓、脖子像針，兩隻手捧著一碗尖尖的飯，嘴開得比頭還大
  MON_DRAW.hungryghost245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o), s = f ? 0.4 : 0;
    P.l(9.8, 20.0, 9.0, 22.0, 'b', 1.0).l(15.4, 20.0, 16.2, 22.0, 'b', 1.0); P.e(8.4, 22.4, 1.6, 0.7, 'a').e(16.6, 22.4, 1.6, 0.7, 'a');
    P.e(13.0, 16.8 + b * 0.6, 6.2 + s * 0.3, 4.9 + s * 0.2, 'a').e(11.4, 16.6 + b * 0.6, 3.9, 3.4, 'h'); P.d(10.8, 18.0, 'o', 0.7, 0.7); for (const y of [13.9, 14.9]) P.curve(9.6, y + b, 12.6, y + 1.2 + b, 15.8, y - 0.1 + b, 0.3, 'b', true, 8); P.t(8.0, 19.2, 18.0, 19.0, 13.0, 22.6, 'k'); P.l(7.6, 19.0, 18.4, 18.8, 'k', 1.0);
    P.l(12.6, 12.8 + b, 11.8, 9.0 + b, 'a', 1.2);
    // 頭：皮包骨的大頭，眼窩深陷，眼睛盯著碗
    const hx = 11.0, hy = 6.0 + b, B = P; { const P = A ? tf(B, 12.4, 11, 1, 0, -0.6, 0.24) : B; for (const [dx, x1, h] of [[-1.6, -0.6, 3.0], [0.4, 2.2, 3.6], [2.0, 4.4, 2.6]]) P.l(hx + dx, hy - 2.6, hx + x1, hy - 2.8 - h, 'g', 0.9); P.t(hx + 3.2, hy - 1.4, hx + 3.6, hy + 1.0, hx + 6.6, hy - 1.8, 'a');
    P.e(hx + 0.4, hy, 4.1, 3.5, 'a').e(hx - 0.6, hy + 0.5, 3.2, 2.6, 'h');
    if (H) { P.l(hx - 3.0, hy - 1.2, hx - 1.2, hy - 0.5, 'o', 0.5, true).l(hx + 0.6, hy - 0.5, hx + 2.4, hy - 1.2, 'o', 0.5, true); } else for (const x of [hx - 3.2, hx + 0.5]) { P.r(x - 0.2, hy - 1.9, 2.6, 2.6, 'g', true); P.r(x, hy - 1.6, 2.2, 2.0, 'e', true); P.d(x + 0.15, hy - 0.9, 'o', 0.8, 1.4); }
    const mw = A ? 2.9 : W ? 1.9 : 1.2, mh = A ? 2.5 : W ? 1.4 : 0.7, my = hy + (A ? 2.9 : 2.0); P.e(hx - 0.8, my, mw, mh, 'r', true); P.e(hx - 0.8, my + 0.2, mw * 0.72, mh * 0.68, 'o', true); if (A || W) for (const d of [-1.5, 0.5]) P.t(hx + d - 0.5, my - mh * 0.9, hx + d + 0.5, my - mh * 0.9, hx + d, my - mh * 0.9 + 1.2, 'w', true); }
    // 碗：飯堆得尖尖的，筷子直直插著
    const bx = A ? 2.6 : W ? 6.6 : 5.8, by = (A ? 10.4 : W ? 11.0 : 13.6) + b; P.l(15.8, 13.4 + b, 11.0, 15.6 + b, 'b', 1.0).l(11.0, 15.6 + b, bx + 2.2, by + 0.8, 'b', 0.9).l(9.4, 13.0 + b, 6.8, 15.4 + b, 'a', 1.0).l(6.8, 15.4 + b, bx - 0.6, by + 1.4, 'a', 0.9);
    P.l(bx - 0.3, by - 1.8, bx - 1.4, by - 5.8, 'k', 0.4, true).l(bx + 1.0, by - 1.8, bx + 1.4, by - 5.6, 'k', 0.4, true);
    for (let i = -3; i <= 3; i += 0.5) P.l(bx + i, by, bx + i * 0.55, by + 2.3, 'y', 0.6); P.e(bx, by - 0.5, 2.8, 1.9, 'w'); P.l(bx - 3.0, by + 0.5, bx + 3.0, by + 0.5, 'y', 0.7); P.l(bx - 2.3, by + 1.3, bx + 2.3, by + 1.3, 'r', 0.35, true);
    if (A) for (const [x, y, x1, y1] of [[-1.0, 1.6, 3.2, 3.6], [-2.2, 5.2, 0.2, 6.0]]) P.l(x, y, x1, y1, 'w', 0.4, true);   // 往嘴裡吸的風
  });
  // 搗藥兔：站著比人矮一點，杵比自己高，肩上搭著一條藥巾
  MON_DRAW.herbrabbit245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o), s = f ? 0.5 : 0;
    P.e(17.4, 18.0 + b, 1.9, 1.8, 'h'); P.e(15.0, 21.6, 2.9, 1.5, 'b').e(9.8, 21.8, 3.2, 1.4, 'a');
    P.e(12.8, 16.8 + b, 4.3, 4.4, 'a').e(11.4, 17.6 + b, 2.7, 3.0, 'h'); quad(P, [8.8, 12.6 + b], [16.4, 13.0 + b], [16.2, 15.0 + b], [8.8, 14.6 + b], 'g'); quad(P, [13.6, 14.2 + b], [16.2, 14.4 + b], [17.2 + s * 0.4, 19.0], [14.8, 19.2], 'g'); P.l(15.0, 18.4, 17.0 + s * 0.4, 18.2, 'y', 0.5, true);
    const g0 = W ? [5.8, 6.0] : A ? [5.0, 13.4] : [5.6, 14.4 + b], ang = W ? -1.2 : A ? 2.5 : 1.5, c = Math.cos(ang), sn = Math.sin(ang), L0 = A ? 5.4 : 6.6, L1 = 6.6;
    const pestle = () => { P.l(g0[0] - c * L0, g0[1] - sn * L0, g0[0] + c * L1, g0[1] + sn * L1, 'k', 1.3); for (const [q, r] of [[L1, 2.1], [-L0, 1.7]]) { P.l(g0[0] + c * (q * 0.66), g0[1] + sn * (q * 0.66), g0[0] + c * q, g0[1] + sn * q, 'k', r * 1.5); P.e(g0[0] + c * q, g0[1] + sn * q, r, r, 'y'); P.d(g0[0] + c * q - 0.8, g0[1] + sn * q - 0.9, 'w', 0.8, 0.8); } };
    if (A) pestle();   // 出手的時候杵柄在臉後面
    // 頭：臉圓圓的，紅眼睛，三瓣嘴露出兩顆門牙
    const hx = 11.0, hy = 8.8 + b; P.l(hx + 1.8, hy - 2.0, hx + 4.4 + s * 0.3, H ? hy + 1.4 : hy - 7.6, 'b', 2.2); P.l(hx + 2.1, hy - 2.8, hx + 4.0 + s * 0.3, H ? hy + 0.6 : hy - 6.6, 'r', 0.8, true); P.l(hx - 0.8, hy - 2.2, hx - 0.4 + s * 0.3, hy - 8.4, 'a', 2.3); P.l(hx - 0.7, hy - 3.2, hx - 0.4 + s * 0.3, hy - 7.4, 'r', 0.9, true);
    P.e(hx, hy, 4.1, 3.5, 'a').e(hx - 1.6, hy + 1.3, 2.5, 2.0, 'h');
    if (H) { P.l(hx - 3.2, hy - 0.8, hx - 1.6, hy - 0.2, 'o', 0.5, true).l(hx + 0.6, hy - 0.2, hx + 2.2, hy - 0.8, 'o', 0.5, true); } else for (const x of [hx - 3.1, hx + 0.8]) { P.r(x, hy - 0.9, 1.5, 1.6, 'e', true); P.d(x + 0.05, hy - 0.85, 'w', 0.8, 0.8); P.r(x, hy - 1.7, 1.5, 0.8, 'o', true); }
    P.d(hx - 2.3, hy + 1.2, 'r', 1.4, 0.7); P.d(hx - 2.0, hy + 2.0, 'o', 0.8, 0.7); if (!A) P.d(hx - 2.2, hy + 2.7, 'w', 1.5, 0.9); P.d(hx + 2.2, hy + 1.6, 'r', 1.4, 0.8);
    if (!A) pestle();
    P.l(15.2, 14.2 + b, g0[0] + 1.6, g0[1] + 1.2, 'b', 1.6).l(9.6, 14.0 + b, g0[0], g0[1] - 0.6, 'a', 1.9); P.e(g0[0], g0[1] - 0.6, 1.2, 1.1, 'h').e(g0[0] + 1.2, g0[1] + 1.2, 1.0, 0.9, 'h'); if (A) { for (const [x, y, d] of [[-3.0, 21.0, -1], [0.6, 22.2, -0.4], [4.2, 21.8, 0.5]]) P.t(x - 1.0, y + 0.9, x + 1.0, y + 0.9, x + d, y - 1.6, 'b', true); for (const [x, y] of [[-3.4, 14.6], [-2.0, 12.2]]) P.l(x, y, x - 1.4, y - 1.2, 'y', 0.5, true); }   // 石屑和震開的氣
  });
  // 桂花精：一團金色小花長出手腳，臉圓圓的，頭上頂著一截桂枝
  MON_DRAW.osmansprite245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o), s = f ? 0.5 : 0, R2 = (i, k) => { const q = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); };
    // 一朵桂花：四片圓花瓣、中間一點亮的
    const flo = (x, y, r = 1.15) => { P.e(x, y, r, r * 0.95, 'a'); P.d(x - 0.4, y - 0.4, 'y', 0.8, 0.8); };
    P.l(10.6, 19.0, 10.0, 21.8, 'k', 1.0).l(14.2, 19.0, 14.8, 21.8, 'k', 1.0); P.e(9.4, 22.3, 1.6, 0.8, 'g').e(15.2, 22.3, 1.6, 0.8, 'g');
    for (const [x, y, L] of [[8.0, 20.4, 'g'], [11.0, 21.2, 'G'], [14.0, 21.2, 'g'], [17.0, 20.4, 'G']]) P.t(x - 1.7, 17.4, x + 1.7, 17.4, x + (x - 12.4) * 0.24, y + s * 0.3, L);
    P.e(12.4, 16.2 + b, 4.6, 3.2, 'b'); for (let i = 0; i < 13; i++) { const a = R2(i, 1) * 6.283, r = Math.sqrt(R2(i, 2)); flo(12.4 + Math.cos(a) * r * 4.0, 16.2 + b + Math.sin(a) * r * 2.6); }
    // 頭髮：一圈花，臉露在中間
    P.e(12.4, 9.4 + b, 5.8, 5.0, 'b'); for (let i = 0; i < 17; i++) { const a = -3.5 + i * 0.4; flo(12.4 + Math.cos(a) * (i % 2 ? 4.8 : 5.5), 9.2 + b + Math.sin(a) * (i % 2 ? 4.0 : 4.7)); }
    const hx = 11.4, hy = 10.2 + b; P.e(hx, hy, 4.1, 3.2, 'h'); for (const [x, y] of [[-3.0, -2.6], [-1.0, -3.2], [1.2, -3.0], [3.2, -2.2]]) flo(hx + x, hy + y, 1.2);
    if (H) { P.l(hx - 2.8, hy - 0.5, hx - 1.2, hy + 0.1, 'e', 0.5, true).l(hx + 0.8, hy + 0.1, hx + 2.4, hy - 0.5, 'e', 0.5, true); } else for (const x of [hx - 2.6, hx + 1.0]) { P.r(x, hy - 0.9, 1.5, 2.2, 'e', true); P.d(x + 0.05, hy - 0.85, 'w', 0.8, 0.8); }
    P.d(hx - 3.6, hy + 1.1, 'r', 1.4, 0.7).d(hx + 2.4, hy + 1.1, 'r', 1.4, 0.7); if (A || W) P.e(hx - 0.1, hy + 1.9, 0.9, 0.7, 'r', true); else P.d(hx - 0.8, hy + 1.8, 'e', 1.5, 0.6);
    // 頭上的桂枝：一截木頭、三片葉子、兩小撮花
    P.curve(13.4, 5.4 + b, 13.2, 3.4, 15.4 + s * 0.6, 2.4, 1.0, 'k', false, 10); P.l(13.4, 4.2 + b, 11.2, 3.0, 'k', 0.8); const leaf = (x0, y0, x1, y1, L) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1; P.t(x0, y0, mx - dy / d * 1.5, my + dx / d * 1.5, x1, y1, L); P.t(x0, y0, mx + dy / d * 1.3, my - dx / d * 1.3, x1, y1, L); };
    leaf(11.6, 3.2, 7.2, 1.8 + s * 0.4, 'g'); leaf(15.2 + s * 0.6, 2.6, 19.8 + s * 0.6, 3.2 + s * 0.4, 'G'); leaf(14.6 + s * 0.5, 2.8, 15.8 + s * 0.6, -1.0, 'g'); flo(12.6, 2.2, 1.1); flo(17.0 + s * 0.5, 1.0, 1.0);
    const nh = W ? [5.4, 8.0] : A ? [3.2, 13.0] : [6.0, 17.2 + b]; P.l(8.4, 15.2 + b, nh[0], nh[1], 'k', 1.1).l(16.6, 15.2 + b, 19.0, W ? 9.0 : 17.4 + b, 'k', 1.1); P.e(nh[0], nh[1], 1.1, 1.0, 'h').e(19.1, W ? 8.6 : 17.7 + b, 1.1, 1.0, 'h');
    if (A) for (const [x, y] of [[1.8, 9.6], [-0.4, 12.6], [1.6, 16.2], [-2.0, 9.0], [-2.2, 15.8], [3.4, 6.2], [0.2, 5.8]]) flo(x, y, 1.05);
  });
  // 夢遊獾：戴著睡帽，白臉上兩道黑紋，眼睛閉著往前走，鼻子上一個泡泡
  MON_DRAW.sleepbadger245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o, 1.2), s = f ? 0.6 : 0;
    P.t(17.0, 18.4, 16.6, 20.6, 21.0, 20.6, 'a'); P.e(15.6, 21.6, 2.3, 1.3, 'k').e(9.8, 21.8, 2.5, 1.2, 'k');
    P.e(13.0, 16.2 + b, 5.0, 5.0, 'a').e(11.4, 17.2 + b, 3.2, 3.4, 'h'); P.l(15.8, 12.8 + b, 18.0, 16.6 + b, 'b', 1.9); P.e(18.0, 17.2 + b, 1.1, 1.0, 'k');
    // 臉：鼻子長長的，黑紋從鼻子兩邊往耳朵走，閉著的眼睛在黑紋上
    const hx = 10.6, hy = 9.2 + b; P.e(hx + 4.0, hy - 1.4, 1.5, 1.4, 'k'); P.e(hx + 0.6, hy, 4.3, 3.5, 'h'); quad(P, [hx - 2.6, hy - 1.6], [hx - 1.4, hy + 3.0], [hx - 5.0, hy + 2.6], [hx - 5.0, hy + 0.6], 'h');
    P.l(hx - 2.8, hy + 1.0, hx + 1.0, hy - 0.3, 'k', 2.0).l(hx + 1.0, hy - 0.3, hx + 4.2, hy - 1.4, 'k', 2.9); P.l(hx - 4.2, hy + 0.6, hx - 2.6, hy - 1.6, 'k', 0.9);
    P.e(hx - 5.0, hy + 1.0, 1.1, 1.0, 'o', true); P.d(hx - 5.4, hy + 0.5, 'h', 0.7, 0.6); P.curve(hx - 0.9, hy - 0.2, hx + 0.9, hy + 1.0, hx + 2.6, hy - 0.8, 0.4, 'w', true, 9);
    if (A) P.e(hx - 2.2, hy + 2.8, 1.4, 1.0, 'r', true); else P.l(hx - 3.8, hy + 2.5, hx - 1.8, hy + 2.6, 'o', 0.35, true);
    // 睡帽
    quad(P, [hx - 2.4, hy - 2.2], [hx + 3.8, hy - 3.2], [hx + 3.8, hy - 5.0], [hx - 1.4, hy - 4.2], 'w'); P.t(hx - 1.6, hy - 3.8, hx + 3.6, hy - 4.6, hx + 3.6, hy - 8.8, 'g'); tube(P, hx + 3.0, hy - 7.8, hx + 7.2, hy - 8.8, hx + 8.2 + s, hy - 4.0, 1.1, 0.7, 'g', 12); P.e(hx + 8.2 + s, hy - 3.2, 1.4, 1.3, 'y'); for (const [x, y] of [[0.6, -5.2], [3.0, -6.0]]) P.d(hx + x, hy + y, 'G', 0.9, 0.8);
    if (!A && !H) {   // 泡泡：外面一圈亮，中間透一點，左上角一塊反光，右下角映著地上的光
      const r = 1.3 + s * 1.0 + (W ? 1.3 : 0), X = hx - 5.5 - r * 0.62, Y = hy + 2.7 + r * 0.5; P.e(X, Y, r, r, 'e', true);
      if (r > 1.6) { P.e(X + 0.2, Y + 0.15, r - 0.75, r - 0.75, 'e-', true); P.curve(X - r * 0.1, Y + r * 0.62, X + r * 0.62, Y + r * 0.56, X + r * 0.6, Y - r * 0.05, 0.4, 'e', true, 6); } P.d(X - r * 0.62, Y - r * 0.62, 'w', r > 1.6 ? 1.2 : 0.8, 0.8); if (r > 2.2) P.d(X - r * 0.68, Y - r * 0.24, 'w', 0.5, 0.7);
    }
    const nh = W ? [8.8, 15.6] : A ? [1.6, 15.0] : [4.8, 16.6 + b + s * 0.4]; P.l(9.4, 14.6 + b, nh[0], nh[1], 'a', A ? 2.8 : 2.2); P.e(nh[0], nh[1], A ? 2.7 : 1.5, A ? 2.5 : 1.3, 'k'); for (const d of [-0.9, 0.9]) P.l(nh[0] - 1.2, nh[1] + d, nh[0] - 2.5, nh[1] + d * 1.3, 'h', 0.35, true);
    if (A) { P.l(-1.0, 10.6, -2.4, 9.0, 'y', 0.5, true).l(-2.6, 13.8, -4.2, 13.4, 'y', 0.5, true).l(-1.6, 18.0, -3.0, 19.4, 'y', 0.5, true); }
  });
  // 瞌睡菇：傘壓得低低的，臉上兩條線，打呵欠就噴粉
  MON_DRAW.dozeshroom245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o, 1.1), q = W ? 1.2 : A ? -0.8 : 0, s = f ? 0.4 : 0;
    P.e(9.6, 22.0, 2.1, 0.9, 'k').e(14.8, 22.0, 2.1, 0.9, 'k'); quad(P, [9.0, 12.4 + b + q], [15.4, 12.4 + b + q], [16.8, 21.4], [7.6, 21.4], 'h'); P.e(12.2, 20.0, 4.8, 2.0, 'h'); P.l(14.8, 13.8 + b, 15.8, 20.6, 'k', 0.9); for (const [x, y] of [[9.0, 20.8], [14.0, 20.4]]) P.l(x, y, x + 1.8, y + 0.2, 'k', 0.3, true);
    P.e(12.2, 12.8 + b + q, 6.0, 1.7, 'k'); for (let i = -5; i <= 5; i++) P.l(12.2 + i * 1.0, 12.4 + b + q, 12.2 + i * 0.7, 14.0 + b + q, 'b', 0.25, true);
    for (let i = 0; i <= 12; i++) { const u = i / 12, y = 4.4 + b + q + u * 8.0, w = Math.sqrt(1 - (1 - u) * (1 - u)) * 9.2; P.l(12.4 - w, y, 12.4 + w, y, i > 10 ? 'b' : 'a', 0.9); } P.e(12.4, 7.0 + b + q, 7.0, 3.6, 'a').e(12.4, 10.4 + b + q, 9.0, 2.2, 'a');
    for (const [x, y, r] of [[8.0, 7.6, 1.5], [13.4, 5.8, 1.3], [17.4, 9.0, 1.5], [11.8, 9.8, 1.1], [5.6, 10.8, 1.0], [15.0, 11.2, 0.8]]) { P.e(x, y + b + q, r, r * 0.8, 'y'); P.d(x - 0.5, y - 0.5 + b + q, 'w', 0.7, 0.4); }
    if (H) { P.l(9.2, 15.6 + b, 10.8, 16.4 + b, 'o', 0.45, true).l(10.8, 15.6 + b, 9.2, 16.4 + b, 'o', 0.45, true).l(12.8, 15.6 + b, 14.4, 16.4 + b, 'o', 0.45, true).l(14.4, 15.6 + b, 12.8, 16.4 + b, 'o', 0.45, true); } else { lid(P, 9.9, 15.6 + b); lid(P, 13.5, 15.6 + b); } P.e(8.6, 17.2 + b, 0.9, 0.55, 'r', true).e(14.9, 17.2 + b, 0.9, 0.55, 'r', true); const m = A ? 1.7 : W ? 1.3 : 0.5 + s * 0.6; P.e(11.7, 18.0 + b, m, m * 0.95, 'o', true); if (m > 1) P.e(11.7, 18.6 + b, m * 0.6, m * 0.4, 'r', true);
    P.l(8.2, 17.6 + b, 5.8, W ? 15.0 : 19.0 + b, 'h', 1.0).l(16.2, 17.6 + b, 18.4, W ? 15.0 : 19.0 + b, 'k', 1.0); if (A) for (const [x, y, r] of [[5.0, 16.8, 1.1], [1.6, 14.4, 1.5], [1.8, 20.0, 1.3], [-1.8, 17.2, 1.4], [-2.0, 12.4, 1.0], [2.2, 10.6, 0.8]]) { P.e(x, y, r, r * 0.9, 'y', true); P.d(x - 0.5, y - 0.6, 'w', 0.8, 0.5); } else for (const [x, y] of [[3.4, 9.0], [20.8, 14.2], [2.8, 14.4]]) P.d(x, y + s * 2, 'y', 0.5, 0.5);
  });
  // 爆竹童子：身體是一節大爆竹，頭上引線當辮子，手腳是小爆竹
  MON_DRAW.crackerling245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o, 1.3), s = f ? 0.6 : 0, j = W ? 1.0 : A ? -1.2 : 0;
    const cr = (x0, y0, x1, y1, w) => { const q = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]; P.l(x0, y0, x1, y1, 'a', w); P.l(...q(0.0), ...q(0.16), 'y', w); P.l(...q(0.84), x1, y1, 'y', w); };
    cr(10.4, 18.4 + j, 9.8, 21.4, 1.9); cr(14.4, 18.4 + j, 15.0, 21.4, 1.9); P.e(9.3, 22.4, 1.9, 0.8, 'k').e(15.3, 22.4, 1.9, 0.8, 'k');
    quad(P, [8.2, 5.2 + b + j], [16.2, 5.2 + b + j], [16.2, 18.6 + j], [8.2, 18.6 + j], 'a'); quad(P, [14.0, 5.4 + b + j], [16.2, 5.2 + b + j], [16.2, 18.6 + j], [14.0, 18.6 + j], 'b'); P.r(8.0, 4.8 + b + j, 8.4, 1.5, 'y').r(8.0, 17.6 + j, 8.4, 1.5, 'y'); P.e(12.2, 4.8 + b + j, 3.9, 1.1, 'k');
    P.e(12.0, 15.6 + b + j, 1.9, 1.8, 'y', true); P.r(11.3, 14.9 + b + j, 1.5, 1.5, 'r', true);   // 肚子上一張方孔錢紋的紅紙
    // 臉：貼著一塊圓圓的臉，眉毛翹得高高的
    const hx = 11.8, hy = 10.0 + b + j; P.e(hx, hy, 3.6, 3.2, 'h');
    if (H) { P.l(hx - 2.6, hy - 0.8, hx - 1.0, hy - 0.2, 'o', 0.5, true).l(hx + 0.8, hy - 0.2, hx + 2.4, hy - 0.8, 'o', 0.5, true); } else for (const x of [hx - 2.6, hx + 0.9]) { P.r(x, hy - 1.0, 1.5, 2.1, 'o', true); P.d(x + 0.05, hy - 0.95, 'e', 0.8, 0.8); }
    P.l(hx - 3.0, hy - 2.4, hx - 1.2, hy - 1.9, 'b', 0.5, true).l(hx + 0.8, hy - 1.9, hx + 2.6, hy - 2.4, 'b', 0.5, true); P.d(hx - 3.2, hy + 1.1, 'r', 1.4, 0.8).d(hx + 2.0, hy + 1.1, 'r', 1.4, 0.8); if (A || W) P.e(hx - 0.1, hy + 1.8, 1.3, 1.0, 'b', true); else P.d(hx - 0.9, hy + 1.6, 'b', 1.7, 0.8);
    // 引線：燒到一半，尖端一團火花
    P.curve(12.2, 4.8 + b + j, 12.4, 1.6 + b, 17.0 + s, 2.6 + b, 0.9, 'k', false, 12); const sx = 18.4 + s, sy = 2.4 + b, sp = (x, y, r, q) => { for (let i = 0; i < 8; i++) { const a = i * 0.785 + q; P.l(x, y, x + Math.cos(a) * r * (i % 2 ? 0.62 : 1), y + Math.sin(a) * r * (i % 2 ? 0.62 : 1), i % 2 ? 'r' : 'y', 0.5, true); } P.e(x, y, r * 0.38, r * 0.38, 'w', true); }; sp(sx, sy, 2.7 + (W ? 1.0 : 0), 0);
    const nh = W ? [4.6, 6.8] : A ? [3.0, 12.0] : [5.2, 15.6 + b]; cr(8.4, 12.6 + b + j, nh[0], nh[1], 1.7); cr(16.2, 12.6 + b + j, 19.6, W ? 7.0 : 15.4 + b, 1.7);
    if (A) { sp(0.6, 8.2, 3.0, 0); sp(-0.6, 15.0, 2.5, 0.4); sp(4.0, 4.0, 1.8, 0.4); sp(3.2, 18.6, 1.8, 0); }   // 一聲接一聲
  });
  // 紙門神：從門板上撕下來的年畫，紙邊破破的、一個角捲了起來，大臉長鬚，手裡一支戟
  MON_DRAW.doorgod245 = posed(function (P0, f, pose) {
    const o = poseOf(pose, f), { W, A, H, br: b } = o, P = stand(P0, o), s = f ? 0.4 : 0;
    // 後面那張紙：紅框，左右兩邊撕得不齊，右上角往前捲
    quad(P, [5.0, 3.0], [20.4, 3.0], [20.6, 21.8], [4.8, 21.8], 'w'); for (const [x, y, d] of [[5.0, 6.0, -1], [4.8, 13.0, -1], [4.8, 19.0, -1], [20.5, 9.0, 1], [20.5, 15.6, 1]]) P.t(x, y - 1.8, x, y + 1.6, x + d * 1.3, y - 0.2, 'w');
    P.l(6.0, 3.9, 17.2, 3.9, 'r', 0.5, true).l(6.0, 3.9, 6.0, 20.8, 'r', 0.5, true).l(19.4, 6.4, 19.4, 20.8, 'r', 0.5, true); P.t(17.6, 2.6, 21.0, 2.6, 21.0, 6.2, '.'); P.t(17.4, 2.9, 20.7, 6.2, 17.2, 6.0, 'k');
    // 背後兩面靠旗
    for (const q of [-1, 1]) { P.l(12.4 + q * 2, 12.0 + b, 12.4 + q * 8.0, 5.4, 'k', 0.6); P.t(12.4 + q * 8.4, 4.4, 12.4 + q * 5.2, 8.4, 12.4 + q * 9.6 + s * 0.4, 9.4, q > 0 ? 'r' : 'g'); }
    P.e(9.4, 22.2, 2.3, 1.1, 'K').e(15.4, 22.2, 2.3, 1.1, 'K');
    // 袍甲：金護肩、腰帶、綠絛
    quad(P, [8.4, 12.2 + b], [16.4, 12.2 + b], [18.2, 21.2], [6.8, 21.2], 'a'); quad(P, [13.8, 12.4 + b], [16.4, 12.2 + b], [18.2, 21.2], [15.2, 21.2], 'b'); P.l(6.9, 20.6, 18.1, 20.6, 'y', 0.9); P.r(7.6, 16.6 + b * 0.5, 9.8, 1.4, 'y'); quad(P, [11.0, 17.8], [13.8, 17.8], [13.4, 21.4], [11.4, 21.4], 'g'); P.e(12.4, 17.3 + b * 0.5, 1.6, 1.4, 'r');
    P.l(16.4, 13.4 + b, 18.8, 15.8 + b, 'a', 2.2).l(18.8, 15.8 + b, 16.6, 17.2 + b, 'a', 1.9); P.e(16.4, 17.3 + b, 1.0, 1.0, 'h'); for (const q of [8.4, 16.6]) { P.e(q, 13.0 + b, 2.5, 2.0, 'y'); P.curve(q - 1.6, 13.4 + b, q, 14.8 + b, q + 1.6, 13.2 + b, 0.35, 'k', true, 7); }
    // 臉：瞪著眼，兩道劍眉，五綹長鬚垂到腰帶
    const hx = 12.3, hy = 8.6 + b; P.e(hx, hy, 4.1, 3.5, 'h'); P.t(hx - 3.0, hy + 1.6, hx + 2.9, hy + 1.6, hx - 0.1, hy + 8.2, 'K'); P.t(hx - 4.0, hy + 0.4, hx - 2.0, hy + 2.0, hx - 3.5, hy + 5.6, 'K').t(hx + 3.9, hy + 0.4, hx + 1.9, hy + 2.0, hx + 3.4, hy + 5.6, 'K'); P.l(hx - 0.1, hy + 3.2, hx - 0.1, hy + 6.4, 'k', 0.35, true); if (A || W) P.e(hx - 0.1, hy + 2.2, 1.3, 0.8, 'r', true); else P.l(hx - 1.0, hy + 2.1, hx + 0.8, hy + 2.1, 'r', 0.5, true); P.d(hx - 0.5, hy + 0.5, 'k', 0.9, 0.6);
    if (H) { P.l(hx - 2.9, hy - 0.6, hx - 1.0, hy, 'o', 0.5, true).l(hx + 0.8, hy, hx + 2.7, hy - 0.6, 'o', 0.5, true); } else for (const x of [hx - 3.0, hx + 0.8]) { P.r(x, hy - 1.0, 2.1, 1.6, 'e', true); P.r(x + 0.4, hy - 0.9, 0.8, 1.4, 'o', true); }
    P.l(hx - 3.4, hy - 2.1, hx - 0.8, hy - 1.3, 'K', 0.8, true).l(hx + 0.6, hy - 1.3, hx + 3.2, hy - 2.1, 'K', 0.8, true);
    // 盔：綠的盔頂、金額子，兩邊翹起金翅，頂上一顆紅纓
    quad(P, [hx - 4.2, hy - 2.2], [hx + 4.2, hy - 2.2], [hx + 2.6, hy - 5.4], [hx - 2.6, hy - 5.4], 'g'); P.r(hx - 4.4, hy - 3.0, 8.8, 1.2, 'y'); P.e(hx, hy - 3.4, 1.1, 1.1, 'r'); P.r(hx - 0.6, hy - 6.6, 1.2, 1.6, 'y'); P.e(hx, hy - 7.2, 1.3, 1.1, 'r'); for (const q of [-1, 1]) P.t(hx + q * 3.4, hy - 3.2, hx + q * 4.4, hy - 1.8, hx + q * 6.6, hy - 5.8, 'y');
    // 戟
    const nh = W ? [5.0, 7.4] : A ? [2.6, 14.0] : [5.2, 15.0 + b], d = W ? [0.3, -0.95] : A ? [-0.99, 0.12] : [-0.08, -1], t0 = A ? 5.6 : 8.4, t1 = A ? 1.6 : 7.6, tx = nh[0] + d[0] * t1, ty = nh[1] + d[1] * t1; P.l(8.0, 13.6 + b, nh[0], nh[1], 'a', 2.2); P.l(nh[0] - d[0] * t0, nh[1] - d[1] * t0, tx, ty, 'k', 0.9);
    P.t(tx - d[1] * 1.0, ty + d[0] * 1.0, tx + d[1] * 1.0, ty - d[0] * 1.0, tx + d[0] * 4.6, ty + d[1] * 4.6, 'e'); P.curve(tx + d[1] * 1.0 - d[0] * 2.0, ty - d[0] * 1.0 - d[1] * 2.0, tx + d[1] * 4.4 + d[0] * 0.4, ty - d[0] * 4.4 + d[1] * 0.4, tx + d[1] * 1.2 + d[0] * 2.8, ty - d[0] * 1.2 + d[1] * 2.8, 0.9, 'e', false, 10); P.e(tx - d[0] * 1.0, ty - d[1] * 1.0, 1.2, 1.1, 'r'); P.e(nh[0], nh[1], 1.2, 1.1, 'h');
    if (A) P.curve(0.6, 5.4, -4.4, 9.0, -3.6, 12.2, 0.45, 'e', true, 10);   // 戟掃過來的弧
  });
  Object.assign(SIZE58, { paperlad245: 58, hungryghost245: 62, herbrabbit245: 62, osmansprite245: 58, sleepbadger245: 64, dozeshroom245: 62, crackerling245: 58, doorgod245: 70 });
  SIZE58.walk = { sheathling245: 1, shadowwu245: 1, paperlad245: 1, osmansprite245: 1, dozeshroom245: 1, crackerling245: 1, doorgod245: 1, clam: 1 };   // v246：這幾種站在地上，不要飄起來（Explore.hover）
  if (MonArt.MAT43) { Object.assign(MonArt.MAT43.fur || {}, { herbrabbit245: 1, sleepbadger245: 1 }); }
})();

// ===== [v245hideboss] 八張隱藏祕境的首領：白眉老猿、萬言紙鳶、千面班主、望海老蜃、稱骨掌櫃、吞月金蟾、眠山老熊、年獸 =====
// 用途：戰場上的造型（BOSS57.T 的 form 用這裡的名字），四個姿勢都自己畫；動作的幅度、站的位置在最後面的表，身邊的特效在 art-08 的 v178bossfx
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof SIZE58 === 'undefined' || !SIZE58.kit) return;
  const { tube, onQ } = BOSS57.kit, { houndTuft, houndLimb, houndTail, zoomed } = BOSS57.kit2, { tf, quad, leg, poseOf } = SIZE58.kit;
  // 格號 4、5 是打倒以後留在台上的樣子（art-08 的 Act159.downSprite）：照第 0、1 格畫，多傳一個 dn，手上的東西斷了沒有看它
  const posed = (fn) => BOSS57.kit.posed((P, f, pose, d) => fn(P, f >= 4 ? f - 4 : f, pose, d, f >= 4));
  const TW = Math.PI * 2, rnd = (i, k) => { const q = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return q - Math.floor(q); };
  const wv = (o, f) => (MonArt.LP == null ? (f ? 1 : -1) * Math.cos(o * TW) : MonArt.wv(o));
  const qz = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
  // 一撮一撮的毛：沿著橢圓的邊往外長
  const tuft = (P, cx, cy, rx, ry, a0, a1, n, len, L, down = 0.4) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, l = len * (0.75 + rnd(i, n) * 0.5); P.t(x - Math.sin(a) * 0.8, y + Math.cos(a) * 0.8, x + Math.sin(a) * 0.8, y - Math.cos(a) * 0.8, x + Math.cos(a) * l, y + Math.sin(a) * l + down * l, L); } };
  // 一排長毛：沿著二次曲線 Q 長出 n 撮，角度（0 往右、90 往下）從 a0 慢慢轉到 a1，每一撮長短、方向有一點不一樣
  const furRow = (P, Q, n, a0, a1, len, w, Ls, bend = 18, seed = 1, lite = true) => { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; houndTuft(P, qz(Q[0], Q[2], Q[4], t), qz(Q[1], Q[3], Q[5], t), a0 + (a1 - a0) * t + (rnd(i, seed) - 0.5) * 14, len * (0.84 + rnd(i, seed + 3) * 0.32), w, Ls[i % Ls.length], bend, lite); } };
  // 蓋在身體前面的手腳：先墊一圈暗的，才跟後面同一個顏色的身體分得開
  const limbOn = (P, pts, L, D, m = 0.42) => { houndLimb(P, pts.map(([x, y, r]) => [x, y, r + m]), D); houndLimb(P, pts, L); };
  // —— 白眉老猿：蹲坐在地上，兩道白眉垂到胸口，手裡拄著一根茶樹枝，背後插著一排空劍鞘 ——
  // 一把空劍鞘：x,y 是插在背後的那一頭，鞘口朝外，口是空的
  const sheath = (P, x, y, ang, len, L) => {
    const dx = Math.cos(ang), dy = Math.sin(ang), at = (t, s = 0) => [x + dx * t - dy * s, y + dy * t + dx * s];
    P.l(...at(0), ...at(len), L, 1.35); P.l(...at(1, -0.3), ...at(len - 1.2, -0.3), L + '+', 0.25, true);
    for (const t of [len * 0.52, len * 0.72]) P.l(...at(t, -0.8), ...at(t, 0.8), 'Y', 0.4, true);
    P.l(...at(len - 0.9), ...at(len), 'Y', 1.5); P.l(...at(len + 0.05, -0.35), ...at(len + 0.05, 0.35), 'o', 0.45, true);
  };
  // 一根茶樹枝：x,y 是手握的地方，往 ang 長 hi、往後長 lo；節疤、一根岔枝、幾片葉子和一朵茶花
  const teaBranch = (P, x, y, ang, lo, hi, s) => {
    const dx = Math.cos(ang), dy = Math.sin(ang), at = (t, n = 0) => [x + dx * t - dy * n, y + dy * t + dx * n], Z = [0, 0.3, -0.22, 0.26, -0.1, 0.2, 0], N = Z.length - 1;
    for (let i = 0; i < N; i++) P.l(...at(-lo + (lo + hi) * i / N, Z[i]), ...at(-lo + (lo + hi) * (i + 1) / N, Z[i + 1]), 'k', 1.2 - i * 0.1);
    for (const u of [0.2, 0.52, 0.8]) P.e(...at(-lo + (lo + hi) * u, 0.16), 0.75, 0.7, 'k');
    P.l(...at(hi * 0.5, 0.2), ...at(hi * 0.78, -1.7), 'k', 0.6);
    const leaf = (t, n, a, l, L) => { const [u, w] = at(t, n), c = Math.cos(a + s), d = Math.sin(a + s); P.e(u + c * l * 0.45, w + d * l * 0.45, l * 0.5, l * 0.34, L); P.l(u, w, u + c * l, w + d * l, L, 0.5); };
    leaf(hi * 0.78, -1.7, ang - 1.1, 1.8, 'l'); leaf(hi * 0.74, -1.5, ang + 2.6, 1.5, 'g'); leaf(hi - 0.1, 0, ang + 0.9, 1.9, 'g'); leaf(hi, 0, ang - 0.5, 2.1, 'l');
    const [u, w] = at(hi * 0.84, -0.1); P.e(u, w, 0.95, 0.9, 'w'); P.d(u - 0.2, w - 0.2, 'Y', 0.45, 0.45);
  };
  // 打斷的樹枝：手上剩下半截，斷口毛毛的；有葉子和花的那半截掉在腳前面
  const brokenBranch = (P, x, y) => {
    const Z = [0, 0.3, -0.22, 0.2, 0]; for (let i = 0; i < 4; i++) P.l(x + Z[i], y + 9.2 - i * 2.7, x + Z[i + 1], y + 6.5 - i * 2.7, 'k', 1.2 - i * 0.06);
    for (const d of [6.4, 1.8]) P.e(x + 0.16, y + d, 0.75, 0.7, 'k');
    P.t(x - 0.95, y - 1.2, x - 0.1, y - 1.2, x - 0.8, y - 3.0, 'k'); P.t(x - 0.2, y - 1.2, x + 0.9, y - 1.2, x + 0.5, y - 2.3, 'k'); P.l(x - 0.3, y - 1.5, x + 0.3, y - 1.4, 'h+', 0.45, true);
  };
  MON_DRAW.ape245 = posed(function (P0, f, pose, d, dn) {
    const { W, A, H, br: b } = poseOf(pose, f), P = A ? tf(P0, 16, 23, 1, -1.2, 0, -0.1) : H ? tf(P0, 16, 23, 1, 0.9, 0, 0.07) : P0, v = (k) => wv(k, f), sw = v(0.2) * 0.3;
    [[15.0, 13.0, -2.0, 13.8, 'K'], [16.2, 13.0, -1.62, 15.4, 'g'], [17.2, 13.2, -1.26, 14.6, 'r'], [18.2, 14.0, -0.9, 12.6, 'k']].forEach(([x, y, a, l, L], i) => sheath(P, x, y + b, a + v(i * 0.13) * 0.012, l, L));
    // 遠側的腿
    houndLimb(P, [[13.0, 19.2, 2.2], [7.6, 17.2, 1.7], [7.0, 21.4, 1.2]], 'b'); P.e(5.8, 22.2, 1.9, 0.85, 'h-');
    // 身體：駝著背，肩膀一圈長毛披下來
    P.e(16.4, 17.8 + b * 0.5, 5.2, 4.9, 'a').e(14.6, 12.2 + b, 4.9, 4.6, 'a').e(12.6, 16.6 + b * 0.5, 4.0, 4.6, 'a');
    furRow(P, [17.0, 8.4 + b, 22.8, 11.0 + b, 21.0, 19.8], 8, 50, 98, 2.8, 0.9, ['b'], 14, 1, false);
    P.e(10.6, 15.6 + b * 0.5, 2.6, 4.2, 'c'); furRow(P, [8.8, 17.0, 10.6, 18.2, 12.6, 17.0], 4, 98, 82, 2.0, 0.75, ['c'], 4, 5);
    for (const [x0, y0, cx, cy, x1, y1] of [[18.6, 13.4, 19.6, 15.6, 18.8, 18.2], [16.4, 14.6, 17.4, 17.0, 16.6, 19.4], [20.2, 17.0, 20.2, 18.6, 19.2, 20.4]]) P.fold(x0, y0 + b * 0.6, cx, cy + b * 0.5, x1, y1, 'a', 0.3);
    furRow(P, [20.6, 20.8, 17.6, 21.8, 13.6, 21.6], 5, 80, 106, 1.7, 0.8, ['b'], 4, 6, false);
    // 近側的腿：膝蓋彎起來，腳掌踩在地上
    limbOn(P, [[16.6, 19.6, 2.8], [11.6, 17.4, 2.0], [11.4, 21.4, 1.3]], 'a', 'b-'); P.e(9.8, 22.2, 2.5, 0.95, 'h'); for (const d of [0, 0.9, 1.8]) P.d(7.6 + d, 22.3, 'h-', 0.4, 0.6); furRow(P, [18.4, 20.6, 15.4, 20.8, 13.2, 19.8], 4, 96, 116, 1.9, 0.75, ['a'], 6, 7);
    const head = () => apeHead(P, A ? 8.0 : 9.0, (W ? 7.6 : A ? 7.4 : 7.0) + b, { A, H, W, sw, v });
    if (!W) head();
    // 近側的長手：握著茶樹枝；前搖時從背後舉過頭，出手時連人帶枝往前掃
    const g = W ? [11.4, 0.2] : A ? [1.8, 14.8] : [2.2, 13.6 + b * 0.5], e0 = W ? [17.0, 5.0] : A ? [6.4, 16.8] : [8.2, 17.6 + b * 0.5];
    if (W) teaBranch(P, g[0], g[1], -2.75, 3.0, 9.0, 0); else if (A) teaBranch(P, g[0], g[1], 2.98, 3.4, 7.2, 0.2); else if (dn) brokenBranch(P, g[0], g[1]); else teaBranch(P, g[0], g[1], -1.62 + (H ? 0.14 : 0), 9.2, 6.6, v(0.1) * 0.12);
    limbOn(P, [[13.6, 11.8 + b, 2.5], [...e0, 1.6], [g[0] + (W ? 0.6 : 0.9), g[1] + (W ? 0.9 : 0.2), 1.1]], 'a', 'b-');
    if (!W) furRow(P, [e0[0] + 0.6, e0[1] + 0.9, (e0[0] + g[0]) / 2, (e0[1] + g[1]) / 2 + 1.1, g[0] + 2.0, g[1] + 0.8], 5, 96, 76, 2.1, 0.66, ['a', 'b'], 6, 9);
    furRow(P, [12.0, 9.8 + b, 14.6, 8.8 + b, 17.6, 10.4 + b], 4, 106, 64, 3.6, 1.0, ['a'], 8, 8); if (W) head();
    P.e(g[0], g[1], 1.55, 1.4, 'h'); for (const d of [-0.5, 0.45]) P.l(g[0] - 1.4, g[1] + d, g[0] - 0.1, g[1] + d, 'h-', 0.28, true);
    if (dn) {   // 打倒以後坐在地上：另一隻手攤在腿上，斷掉的那半截樹枝躺在前面的草地上
      limbOn(P, [[12.0, 15.8, 1.9], [10.6, 18.0, 1.6], [9.0, 18.5, 1.2]], 'a', 'b-'); P.e(7.6, 18.6, 1.7, 1.15, 'h'); for (const u of [-0.9, 0, 0.9]) P.l(6.0, 18.5 + u * 0.55, 7.2, 18.5 + u * 0.6, 'h-', 0.28, true);
      const Q = f ? { l: (a, c, e, g1, ...r) => P.l(24 - a, c, 24 - e, g1, ...r), e: (x, ...r) => P.e(24 - x, ...r), d: (x, y, L, w = 1, h = 1) => P.d(24 - x - w, y, L, w, h), t: (a, c, e, g1, i, j, ...r) => P.t(24 - a, c, 24 - e, g1, 24 - i, j, ...r) } : P;   // f 是 1：牠轉過身，整張圖左右翻過來，地上的樹枝先畫在另一邊，翻過來以後還在原地
      teaBranch(Q, -0.6, 19.2, 3.24, 0.6, 6.4, 0); Q.t(-0.4, 18.3, -0.4, 19.9, 1.4, 18.6, 'k'); Q.l(-0.2, 19.0, 0.5, 18.9, 'h+', 0.45, true);
    }
    if (A) { P.curve(1.6, 3.6, -6.6, 11.6, -1.4, 22.0, 0.6, 'w', true, 20); P.curve(3.0, 6.0, -3.6, 12.0, 0.6, 20.6, 0.35, 'c', true, 18); for (const [x, y, L] of [[-3.0, 6.0, 'l'], [-4.6, 17.6, 'g'], [0.8, 20.4, 'l']]) P.e(x, y, 0.8, 0.5, L); }
  });
  // 老猿的頭：x,y 是頭的中心，朝左
  const apeHead = (P, x, y, { A, H, W, sw }) => {
    P.e(x + 0.8, y - 0.6, 4.4, 4.0, 'b-'); P.e(x + 0.6, y - 0.6, 4.0, 3.6, 'a');
    furRow(P, [x - 2.4, y - 3.0, x + 0.8, y - 5.0, x + 4.2, y - 1.8], 7, -34, 44, 2.1, 0.7, ['a'], 26, 11);
    P.e(x + 3.9, y + 0.1, 1.2, 1.5, 'h'); P.e(x + 4.0, y + 0.2, 0.6, 0.9, 'h-', true);
    furRow(P, [x + 2.6, y + 1.4, x + 2.4, y + 2.8, x + 0.6, y + 3.4], 3, 70, 98, 2.6, 0.8, ['c'], 8, 12);   // 腮邊的毛
    P.e(x - 1.0, y + 0.2, 3.1, 1.9, 'h'); P.e(x - 2.2, y + 1.9, 2.9, 2.0, 'h'); P.l(x - 1.5, y - 0.6, x - 2.9, y + 0.7, 'h+', 0.5, true);
    P.d(x - 4.1, y + 1.0, 'o', 0.5, 0.4).d(x - 2.7, y + 1.0, 'o', 0.5, 0.4); P.curve(x - 1.0, y + 0.5, x + 0.6, y + 1.6, x - 0.1, y + 3.0, 0.25, 'h-', true, 9);
    if (A) { P.e(x - 2.5, y + 2.9, 1.9, 1.3, 'K', true); for (const d of [-1.3, 0.5]) P.t(x - 2.6 + d, y + 1.8, x - 1.8 + d, y + 1.8, x - 2.2 + d, y + 3.2, 'w', true); P.l(x - 3.6, y + 4.0, x - 1.4, y + 4.0, 'h', 0.5); } else P.curve(x - 4.6, y + 2.5, x - 2.4, y + 3.2, x - 0.1, y + 2.1, 0.35, 'o', true, 9);
    for (const [u, w] of [[x - 3.3, 0.85], [x - 0.4, 1.0]]) { P.e(u, y - 0.4, w, 0.7, 'h-', true); if (H) P.l(u - w, y - 0.3, u + w, y - 0.2, 'o', 0.4, true); else { P.l(u - w, y - 0.7, u + w, y - 0.7, 'o', 0.35, true); P.d(u - 0.5, y - 0.5, 'e', 0.8, 0.5); P.d(u - 0.5, y - 0.5, 'o', 0.4, 0.45); } }
    furRow(P, [x - 4.0, y + 3.5, x - 2.2, y + 4.2, x - 0.2, y + 3.2], 5, 98, 84, 4.4, 0.6, ['w'], 4, 13);   // 鬍子
    // 兩道長眉：從眉心往外挑起來，再垂到胸口
    const up = W || A ? -0.5 : 0;
    for (const [d, k] of [[0, 0], [0.55, 1]]) { tube(P, x - 2.6, y - 1.6, x - 4.6, y - 3.0 + up - d, x - 5.9 + d * 0.6, y - 0.4, 0.55, 0.55, 'w', 10); tube(P, x - 5.9 + d * 0.6, y - 0.4, x - 6.9 + d, y + 3.6, x - 6.0 + d * 1.3 + sw, y + 7.4 - k * 1.4, 0.55, 0.14, 'w', 14); tube(P, x - 1.3, y - 1.6, x + 1.4, y - 3.8 + up - d, x + 3.5 - d * 0.5, y - 0.4, 0.6, 0.65, 'w', 12); tube(P, x + 3.5 - d * 0.5, y - 0.4, x + 5.0 - d, y + 4.0, x + 3.3 - d * 1.2 + sw, y + 9.0 - k * 1.6, 0.65, 0.14, 'w', 16); }
    P.curve(x - 1.2, y - 1.5, x + 1.3, y - 3.5 + up, x + 3.2, y - 0.4, 0.22, 'w-', true, 12); P.curve(x + 3.3, y - 0.2, x + 4.6, y + 4.0, x + 3.1 + sw, y + 7.6, 0.22, 'w-', true, 12);
  };

  // —— 萬言紙鳶：幾百張沒有人回的狀子黏成的大鳥風箏，竹骨撐著翅膀，拖著一串一串寫滿字的紙，線早就斷了 ——
  // 一張狀子：x,y 是上緣的中點，往 ang 垂下去 len 長、wd 寬；上面幾行字，有的蓋了紅印，下緣是撕破的，右邊一道折痕
  const PAPER = { w: ['t', 'c', 'i'], d: ['w', 'c', 'i'], c: ['d', 'a', 'a'], a: ['c', 'b', 'c'] };   // 受光的邊、背光的邊、字
  const petition = (P, x, y, ang, len, wd, L, seal, seed, rows = 2, gap = [0, 0]) => {
    const dx = Math.cos(ang), dy = Math.sin(ang), at = (t, s) => [x + dx * t - dy * s, y + dy * t + dx * s], h = wd / 2, [lite, edge, ink] = PAPER[L], e0 = len - 0.2, e1 = len - 1.0 * rnd(seed, 2);
    if (gap[0]) P.l(...at(0, gap[0] * (h + 0.16)), ...at(len - 0.3, gap[0] * (h + 0.1)), 'o', 0.34, true); if (gap[1]) P.l(...at(e1 + 0.2, -h), ...at(len + 0.3, h), 'o', 0.5, true);   // 疊在別張紙上面的那一邊，留一道暗縫
    quad(P, at(0, -h), at(0, h), at(e0, h * 0.96), at(e1, -h * 0.96), L, true); P.t(...at(len - 0.9, -h * 0.3), ...at(len - 0.3, h * 0.96), ...at(len + 0.5, h * 0.2), L, true);
    P.l(...at(0.1, h - 0.12), ...at(e0 - 0.2, h - 0.16), lite, 0.24, true); P.l(...at(0.1, -h + 0.14), ...at(e1 - 0.2, -h + 0.16), edge, 0.3, true);
    for (let i = 0; i < rows; i++) { const q = rows === 1 ? 0 : -h * 0.34 + i * (h * 1.1 / (rows - 1)) * (rows > 2 ? 0.86 : 0.8); for (let t = 1.0 + rnd(seed, i) * 0.4; t < len - 1.2; t += 1.02) if (rnd(seed + t * 7, 5) < 0.88) P.l(...at(t, q), ...at(t + 0.5, q), ink, 0.24, true); }
    if (seal) { const q = at(len * 0.66, 0); P.d(q[0] - 0.5, q[1] - 0.5, 'r', 1.0, 1.0); P.d(q[0] - 0.2, q[1] - 0.2, 'r+', 0.34, 0.34); }
  };
  // 一扇翅膀：Q 是前緣的竹骨（肩膀、彎的地方、翅尖），底下兩層紙當羽毛，越靠翅尖越長
  const kiteWing = (P, Q, a0, a1, l0, l1, seed, v) => {
    for (let i = 5; i >= 0; i--) { const t = i * 0.196 + 0.01, q = onQ(...Q, t); petition(P, q.x, q.y, a0 + (a1 - a0) * t + v(t * 0.5 + seed) * 0.05, l0 + (l1 - l0) * t + rnd(i, seed) * 1.0, 2.1, i % 2 ? 'c' : 'a', i === 3, i + seed * 20, 2, [i < 5 ? (seed > 1 ? 1 : -1) : 0, 0]); }
    for (let i = 4; i >= 0; i--) { const t = 0.1 + i * 0.2, q = onQ(...Q, t); petition(P, q.x, q.y, a0 + (a1 - a0) * t + v(t * 0.5 + seed + 0.1) * 0.04, (l0 + (l1 - l0) * t) * 0.56 + rnd(i, seed + 4) * 0.5, 2.2, i % 2 ? 'd' : 'w', i === 1, i + seed * 31, 2, [i < 4 ? (seed > 1 ? 1 : -1) : 0, 1]); }
    tube(P, ...Q, 0.72, 0.5, 'k', 22); for (const t of [0.22, 0.45, 0.68, 0.9]) { const q = onQ(...Q, t); P.l(q.x - q.nx * 0.55, q.y - q.ny * 0.55, q.x + q.nx * 0.55, q.y + q.ny * 0.55, t === 0.45 ? 'r' : 'k-', 0.5, true); }
  };
  // 一條尾巴：一張接一張用線串起來的紙，順著 Q 飄
  const kiteTail = (P, Q, n, seed, v) => {
    P.curve(Q[0], Q[1], Q[2], Q[3], Q[4], Q[5], 0.25, 'w', true, 18);
    for (let i = 0; i < n; i++) { const t = (i + 0.25) / n, q = onQ(...Q, t), len = Math.hypot(Q[4] - Q[0], Q[5] - Q[1]) / n * 0.8; petition(P, q.x, q.y, Math.atan2(q.ty, q.tx) + v(seed * 0.2 - t) * 0.16, len, 1.7 - t * 0.4, ['w', 'c', 'd', 'a'][(i + seed) % 4], false, seed * 10 + i, 1); }
    const e = onQ(...Q, 1); P.t(e.x - 0.5, e.y - 0.5, e.x + 0.5, e.y + 0.5, e.x + e.tx * 1.8, e.y + e.ty * 1.8, 'r');
  };
  MON_DRAW.gloomkite245 = posed(function (P0, f, pose) {
    const { W, A, H } = poseOf(pose, f), v = (k) => wv(k, f), P = tf(P0, 11, 11, 1, A ? -1.2 : 0, A ? 1.6 : v(0) * 0.35, A ? -0.24 : H ? 0.14 : W ? 0.1 : -0.02), up = W ? -3.2 : A ? 2.2 : H ? 0.8 : v(0.1) * 0.9, s = (k) => v(k) * 0.9;
    for (const [i, x1, y1, cx, cy] of [[0, 23.6, 10.6, 19.0, 15.0], [1, 23.2, 15.0, 18.6, 17.4], [2, 21.0, 19.4, 17.0, 19.0], [3, 16.8, 22.4, 15.6, 18.0], [4, 11.8, 22.8, 13.0, 18.6]]) kiteTail(P, [13.6, 12.6, cx, cy + s(i * 0.17), x1 + (A ? 0.6 : 0), y1 + s(i * 0.17 - 0.2)], 3 + (i % 2), i, v);
    kiteWing(P, [14.0, 8.2, 18.0, 0.6 + up * 0.7, 23.0, 2.6 + up], 1.56, 1.22, 7.0, 9.0, 1, v);
    kiteWing(P, [10.2, 8.8, 5.6, 2.4 + up * 0.7, -0.6, 6.0 + up], 1.6, 1.98, 7.0, 9.4, 2, v);
    // 身體：一張疊一張的紙糊成的，中間一根竹脊骨
    P.e(12.4, 10.6, 3.0, 4.2, 'a'); petition(P, 10.6, 8.2, 1.95, 4.6, 2.2, 'd', false, 3, 2, [1, 1]); petition(P, 14.2, 8.0, 1.2, 4.6, 2.2, 'd', false, 5, 2, [-1, 1]); petition(P, 12.3, 7.4, 1.5, 7.4, 2.8, 'w', false, 8, 3, [1, 1]); P.l(13.8, 7.6, 14.2, 13.8, 'o', 0.3, true);
    P.r(11.5, 11.4, 1.9, 1.9, 'r'); P.d(11.9, 11.8, 'r+', 0.34, 1.1).d(12.6, 11.8, 'r+', 0.34, 1.1); P.l(9.6, 7.8, 15.0, 7.6, 'k', 0.6); P.l(12.0, 6.0, 12.3, 8.0, 'k', 0.6);   // 正中間那一張蓋了大印
    kiteHead(P, 7.8, 6.6, { W, A, H, v });
    // 提線：三條線收在一起，底下那一條早就斷了，線頭在風裡飄
    const kx = 7.4, ky = 15.0; for (const [x, y] of [[8.6, 7.8], [14.4, 8.6], [12.8, 14.4]]) P.l(x, y, kx, ky, 'w', 0.2, true); P.e(kx, ky, 0.5, 0.5, 'r', true);
    P.curve(kx, ky, kx - 2.4 + s(0.1), ky + 2.0, kx - 2.2, ky + 4.2, 0.24, 'w', true, 12); P.curve(kx - 2.2, ky + 4.2, kx - 2.0, ky + 6.0, kx - 4.4 + s(0.3), ky + 6.6, 0.24, 'w', true, 10); for (const d of [-0.7, 0.2, 0.9]) P.l(kx - 4.4 + s(0.3), ky + 6.6, kx - 5.8 + s(0.3), ky + 6.9 + d, 'w', 0.2, true);
    if (A) for (const [y, l] of [[2.0, 6], [7.4, 7.4], [13.4, 6.8], [18.6, 5.4]]) P.curve(2.0, y, 2.0 - l * 0.5, y + 1.4, 1.4 - l, y + 0.2, 0.4, 'w', true, 10);
  });
  // 紙鳶的頭：摺紙一樣的鷹頭，朝左，眼睛是畫上去的
  const kiteHead = (P, x, y, { W, A, H, v }) => {
    for (const [dx, dy, a, l, L] of [[1.6, -1.6, -0.9, 4.2, 'r'], [2.4, -0.8, -0.5, 4.6, 'w'], [2.8, 0.4, -0.1, 4.0, 'r']]) { const c = Math.cos(a + v(dx * 0.1) * 0.08), d = Math.sin(a + v(dx * 0.1) * 0.08); P.t(x + dx + d * 0.9, y + dy - c * 0.9, x + dx - d * 0.9, y + dy + c * 0.9, x + dx + c * l, y + dy + d * l, L); P.l(x + dx, y + dy, x + dx + c * l * 0.8, y + dy + d * l * 0.8, L + '-', 0.25, true); }
    P.e(x + 0.9, y, 3.1, 2.8, 'a'); P.t(x - 2.4, y - 1.2, x + 1.4, y - 2.8, x + 1.0, y + 1.0, 'a');
    quad(P, [x - 2.3, y - 1.0], [x + 1.6, y - 2.2], [x + 3.0, y + 0.8], [x - 1.0, y + 2.2], 'w'); P.l(x - 1.0, y + 2.1, x + 2.9, y + 0.8, 'c', 0.5, true); P.l(x - 2.1, y - 0.8, x + 2.6, y + 0.4, 'd', 0.25, true);   // 摺起來的紙臉
    const o = A || W ? 1.3 : 0; P.t(x - 1.4, y + 1.0, x + 0.4, y + 2.0, x - 4.0, y + 2.3 + o, 'y-'); if (o) P.t(x - 1.5, y + 0.9, x + 0.2, y + 1.7, x - 3.8, y + 2.2, 'o', true);
    P.t(x - 2.4, y - 1.2, x - 0.9, y + 1.5, x - 5.0, y + 0.9, 'y').t(x - 5.0, y + 0.3, x - 3.6, y + 0.9, x - 5.1, y + 2.6, 'y'); P.l(x - 2.4, y - 0.9, x - 4.6, y + 0.4, 'y+', 0.3, true); P.d(x - 3.2, y + 0.2, 'o', 0.5, 0.35);
    if (H) P.l(x - 1.0, y - 0.1, x + 1.3, y - 0.3, 'o', 0.5, true);
    else { P.t(x - 1.5, y + 0.3, x + 1.6, y - 1.0, x + 0.6, y + 0.8, 'o', true); P.d(x - 0.5, y - 0.2, 'e', 0.68, 0.68); P.d(x - 0.5, y - 0.2, 'o', 0.34, 0.34); P.l(x + 1.2, y - 0.6, x + 2.9, y - 1.4, 'r', 0.45, true); }
    P.l(x - 1.9, y - 0.9, x + 1.6, y - 1.9, 'o', 0.55, true);
  };

  // —— 千面班主：高瘦的老班主，穿著蟒袍、踩著厚底靴，水袖一抹就換一張臉，另一隻手像拿牌一樣拿著一疊臉，身邊還飄著兩張 ——
  // 一張臉譜：k 是哪一張（紅、白、綠、金），live 是戴在臉上的那一張，眼睛才會亮；飄著的是空的，只有兩個洞
  const MASK = [['r', 'w', 'k'], ['w', 'r', 'o'], ['g', 'Y', 'o'], ['y', 'k', 'r']];
  const operaFace = (P, x, y, s, k, live, shut) => {
    const [a, c, m] = MASK[k % 4];
    P.e(x, y, 2.5 * s, 3.1 * s, a); P.e(x, y + 1.5 * s, 1.8 * s, 1.7 * s, a);
    P.t(x - 1.0 * s, y - 2.8 * s, x + 1.0 * s, y - 2.8 * s, x, y + 0.5 * s, c, true); P.l(x, y - 0.4 * s, x, y + 0.9 * s, a + '+', 0.5 * s, true);
    for (const d of [-1, 1]) {
      P.t(x + d * 0.3 * s, y - 0.1 * s, x + d * 2.3 * s, y - 1.3 * s, x + d * 1.9 * s, y + 0.5 * s, c, true);
      if (shut) P.l(x + d * 1.9 * s, y - 0.5 * s, x + d * 0.6 * s, y - 0.1 * s, 'o', 0.4, true); else { P.e(x + d * 1.2 * s, y - 0.3 * s, 0.75 * s, 0.5 * s, 'o', true); if (live) P.d(x + d * 1.2 * s - 0.36, y - 0.3 * s - 0.2, 'e', 0.72, 0.36); }
      P.curve(x + d * 0.5 * s, y - 1.1 * s, x + d * 1.5 * s, y - 1.3 * s, x + d * 2.2 * s, y - 2.4 * s, 0.5 * s, m, true, 8); P.curve(x + d * 0.5 * s, y + 0.9 * s, x + d * 1.6 * s, y + 0.9 * s, x + d * 1.9 * s, y + 2.0 * s, 0.35 * s, c, true, 7);
    }
    P.l(x - 0.9 * s, y + 2.0 * s, x + 0.9 * s, y + 2.0 * s, k === 1 ? 'r' : 'o', 0.55 * s, true);
  };
  // 水袖：從手腕垂下來的一段白綢，尾巴會飄
  const waterSleeve = (P, x, y, cx, cy, x1, y1, w) => {
    tube(P, x, y, cx, cy, x1, y1, w * 0.62, w, 'w', 14); const q = onQ(x, y, cx, cy, x1, y1, 1);
    for (const d of [-0.5, 0.15]) P.fold(x + q.nx * d * w * 0.5, y + q.ny * d * w * 0.5 + 0.4, cx + q.nx * d * w, cy + q.ny * d * w, x1 + q.nx * d * w, y1 + q.ny * d * w, 'w', 0.26); P.l(x1 - q.nx * w * 0.8, y1 - q.ny * w * 0.8, x1 + q.nx * w * 0.8, y1 + q.ny * w * 0.8, 'w+', 0.4, true);
  };
  MON_DRAW.facemaster245 = posed(function (P0, f, pose) {
    const { W, A, H, br: b } = poseOf(pose, f), P = A ? tf(P0, 13, 23, 1, -1.5, 0, -0.1) : H ? tf(P0, 13, 23, 1, 0.9, 0, 0.1) : P0, v = (k) => wv(k, f), sw = v(0.2) * 0.35;
    for (const [x, y, k, q] of [[1.8, 3.4, 0, 0.7], [0.2, 10.0, 2, 0.58]]) if (!A) operaFace(P0, x + (W ? 1.0 : 0), y + v(y * 0.07) * 0.5, q, k, false);
    // 後面的手：舉著一疊臉，像拿著一把牌
    const wh = W ? [19.4, 7.6] : A ? [20.0, 11.4] : [19.6, 10.0 + b], fan = (W ? 0.16 : 0) + v(0.35) * 0.04;
    for (const [a, k] of [[-0.62, 3], [-1.32, 1], [-2.02, 0]]) { const c = a + fan * (a + 1.3) * 2; P.l(wh[0], wh[1], wh[0] + Math.cos(c) * 2.4, wh[1] + Math.sin(c) * 2.4, 'k', 0.4); P.e(wh[0] + 0.2 + Math.cos(c) * 4.3, wh[1] - 0.2 + Math.sin(c) * 4.5, 1.8, 2.2, 'o', true); operaFace(P, wh[0] + 0.2 + Math.cos(c) * 4.3, wh[1] - 0.2 + Math.sin(c) * 4.5, 0.64, k, false); }
    houndLimb(P, [[15.0, 11.0 + b, 1.7], [18.8, 14.0 + b, 1.6], [wh[0], wh[1] + 1.6, 1.5]], 'b'); waterSleeve(P, wh[0] + 0.3, wh[1] + 1.2, wh[0] + 2.0, wh[1] + 3.6, wh[0] + 1.6 + sw, wh[1] + 7.6, 1.15); P.e(wh[0], wh[1] + 0.2, 1.0, 0.9, 'h'); P.d(wh[0] - 0.6, wh[1] - 0.2, 'h-', 0.36, 0.7);
    // 厚底靴
    for (const [x, y, L] of [[15.6, 22.2, 'b'], [A ? 7.8 : 9.4, 22.5, 'k']]) { P.r(x - 1.4, y - 2.4, 2.8, 2.2, L); P.e(x - 0.6, y - 0.5, 2.1, 0.9, L); P.r(x - 2.6, y - 0.1, 4.2, 0.85, 'w'); }
    // 蟒袍：腰身收緊、下襬張開，一道一道的衣褶，底下一圈海水江崖
    quad(P, [8.9, 9.2 + b], [15.2, 9.2 + b], [14.8, 14.8 + b], [9.2, 14.8 + b], 'a'); P.e(9.5, 10.4 + b, 1.7, 1.5, 'a').e(14.6, 10.4 + b, 1.7, 1.5, 'a');
    quad(P, [9.2, 14.6 + b], [14.8, 14.6 + b], [18.6 + sw, 21.0], [6.6 + sw, 21.4], 'a'); quad(P, [13.3, 14.6 + b], [14.8, 14.6 + b], [18.6 + sw, 21.0], [15.2 + sw, 21.3], 'b');
    for (const [x0, x1] of [[9.9, 8.0], [10.9, 10.0], [12.0, 12.2], [13.0, 14.2], [14.2, 16.8]]) P.fold(x0, 16.0 + b, (x0 + x1) / 2 - 0.3, 18.0, x1 + sw, 20.2, 'a', 0.3);
    for (let i = 0; i < 17; i++) { const u = i / 16, x = 7.0 + u * 11.2 + sw; P.l(x, 21.0, x + 0.75, 19.5 + Math.abs((i % 4) - 1.5) * 0.3, ['g', 'w', 'r', 'Y'][i % 4], 0.5, true); } P.l(6.6 + sw, 21.3, 18.6 + sw, 21.0, 'Y', 0.6);   // 下襬的海水江崖
    P.curve(9.8, 9.0 + b, 11.8, 10.8 + b, 14.0, 9.0 + b, 0.8, 'c', false, 10);
    P.e(11.8, 12.2 + b, 2.0, 1.85, 'Y').e(11.8, 12.2 + b, 1.45, 1.3, 'r', true); P.curve(10.9, 12.8 + b, 11.9, 10.6 + b, 12.8, 12.4 + b, 0.35, 'Y', true, 9); P.d(11.4, 12.3 + b, 'Y', 0.7, 0.4);   // 胸前一團龍
    for (let i = 0; i < 8; i++) { const u = i / 7, x = 8.0 + u * 7.8, y = 15.0 + b + Math.sin(u * Math.PI) * 0.9; P.r(x - 0.45, y - 0.5, 0.95, 1.05, i % 2 ? 'Y' : 'w'); } P.l(13.2, 16.0 + b, 13.6 + sw, 19.0, 'r', 0.7); P.e(13.6 + sw, 19.1, 0.6, 0.7, 'Y');   // 玉帶和垂下來的絛
    opHead(P, 11.4, 5.5 + b, A ? 0 : W ? 2 : H ? 1 : MonArt.LP == null ? (f ? 3 : 1) : Math.floor(((MonArt.LP % 1) + 1) % 1 * 2) ? 3 : 1, { H, v, sw });
    // 前面的手：水袖往臉上一抹，手放下來就是另一張臉
    const nh = W ? [7.4, 5.4] : A ? [1.2, 11.6] : [4.2, 12.6 + b], el = W ? [5.0, 10.6] : [(9.0 + nh[0]) / 2, (11.2 + nh[1]) / 2 + 1.5];
    limbOn(P, [[9.3, 10.6 + b, 1.5], [...el, 1.55], [nh[0] + 1.0, nh[1] + 0.2, 1.6]], 'a', 'b-'); P.fold(8.6, 11.2 + b, el[0] + 1.0, el[1] - 0.4, nh[0] + 2.0, nh[1] + 0.9, 'a', 0.28); P.l(nh[0] + 0.9, nh[1] - 1.5, nh[0] + 0.7, nh[1] + 1.8, 'Y', 0.6);
    if (A) waterSleeve(P, nh[0] + 0.4, nh[1] + 0.4, nh[0] - 1.8, nh[1] + 3.8, nh[0] - 6.0, nh[1] + 2.4, 1.3); else waterSleeve(P, nh[0] + 0.4, nh[1] + 0.8, nh[0] + (W ? -1.6 : 0.2), nh[1] + 4.0, nh[0] - 1.0 + sw, nh[1] + 7.0, 1.25);
    P.e(nh[0] - 0.4, nh[1] - 0.2, 1.05, 0.9, 'h'); for (const [a, l] of [[-2.5, 1.9], [3.0, 1.9], [2.5, 1.5]]) P.l(nh[0] - 0.6, nh[1] - 0.2, nh[0] - 0.6 + Math.cos(a) * l, nh[1] - 0.2 + Math.sin(a) * l, 'h', 0.42);
    if (A) { operaFace(P0, -2.6, 5.4, 0.8, 2, true); operaFace(P0, -5.6, 10.8, 0.74, 3, true); }
  });
  // 班主的頭：紗帽、帽翅、兩邊的紅穗子，臉上永遠是一張面具
  const opHead = (P, x, y, k, { H, v, sw }) => {
    P.e(x + 0.2, y + 2.8, 1.5, 1.4, 'h-');
    for (const d of [-1, 1]) { P.l(x + d * 2.6, y - 3.2, x + d * 4.2, y - 3.5 + v(0.3) * 0.25 * d, 'Y', 0.3); P.e(x + d * 5.2, y - 3.6 + v(0.3) * 0.4 * d, 2.0, 0.95, 'k'); P.e(x + d * 5.2, y - 3.6 + v(0.3) * 0.4 * d, 1.2, 0.4, 'Y', true); }
    P.e(x + 0.9, y - 4.9, 2.4, 2.0, 'k'); quad(P, [x - 2.9, y - 2.3], [x + 3.1, y - 2.3], [x + 2.6, y - 4.8], [x - 2.2, y - 4.6], 'k'); P.l(x - 2.2, y - 4.5, x + 2.6, y - 4.7, 'Y', 0.35, true);
    operaFace(P, x, y, 1.02, k, true, H); P.r(x - 3.1, y - 3.0, 6.3, 0.9, 'Y'); P.e(x - 0.1, y - 3.6, 0.95, 0.9, 'r'); P.d(x - 0.4, y - 4.0, 'w', 0.4, 0.36);
    for (const d of [-1, 1]) { P.e(x + d * 3.0, y - 2.2, 0.6, 0.6, 'Y'); P.curve(x + d * 3.0, y - 1.8, x + d * 3.4, y + 1.0, x + d * 3.1 + sw, y + 4.4, 0.6, 'r', false, 12); P.e(x + d * 3.1 + sw, y + 4.8, 0.5, 0.8, 'y'); }
    if (H) { P.l(x - 0.8, y - 2.6, x + 0.2, y - 0.4, 'o', 0.35, true).l(x + 0.2, y - 0.4, x - 0.3, y + 1.0, 'o', 0.35, true).l(x - 0.3, y + 1.0, x + 0.7, y + 3.0, 'o', 0.35, true); }   // 打中了，臉上裂一道
  };
  // —— 望海老蜃：比船還大的老蛤蜊，殼上長滿藤壺和海草，殼一開，裡面亮著一顆大珠子，呼出來的霧會變成一座城 ——
  const CLAM = { x: 12.1, y: 15.4, n: 8 };   // 殼口的中心、一片殼有幾道殼肋
  const clamAt = (u, rx, h) => [CLAM.x - Math.cos(Math.PI * u) * rx, CLAM.y - Math.sin(Math.PI * u) * h];
  // 上殼掀開，看得到裡面的珍珠光：外圈是一道一道的殼緣，裡面越靠近珠子越亮
  const clamLid = (P, h) => {
    const n = CLAM.n, C = CLAM;
    for (let i = 0; i <= n; i++) { const [x, y] = clamAt(i / n, 9.6, h - 0.4); P.l(C.x + (x - C.x) * 0.4, C.y + (y - C.y) * 0.4, x, y, i % 2 ? 'a' : 'a', 3.1); }
    P.e(C.x, C.y, 9.9, h - 0.2, 'a'); for (let i = 0; i < n; i++) { const [x, y] = clamAt((i + 0.5) / n, 10.2, h + 0.1), [x1, y1] = clamAt((i + 0.5) / n, 8.4, h - 1.8); P.l(x, y, x1, y1, 'b', 0.5, true); }
    for (let i = 0; i <= n; i++) { const [x, y] = clamAt(i / n, 10.5, h + 0.6), [x1, y1] = clamAt(i / n, 9.0, h - 0.9); P.l(x - 0.3, y, x1 - 0.3, y1, 'h', 0.34, true); }
    for (const [k, L] of [[0.84, 'b'], [0.8, 'h'], [0.62, 'R'], [0.42, 'p']]) P.e(C.x, C.y, 10.2 * k, h * k, L, true);
    for (let i = 0; i < n; i++) { const [x, y] = clamAt((i + 0.5) / n, 8.0, h * 0.78), q = 0.44; P.l(C.x + (x - C.x) * q, C.y + (y - C.y) * q, x, y, 'h-', 0.3, true); }
    for (let i = 1; i < n; i++) { const [x, y] = clamAt(i / n, 7.6, h * 0.74), q = 0.6; P.l(C.x + (x - C.x) * q, C.y + (y - C.y) * q, x, y, 'p', 0.34, true); }
    P.r(-4, C.y + 0.6, 36, 14, '.');
  };
  // 一片殼的外面：殼肋從 (x0,y0) 那一頭散開，披到殼緣；下殼和合起來的上殼都用這個
  const clamRibs = (P, y0, yc, sag, lift) => {
    const n = CLAM.n; for (const i of [0, 8, 1, 7, 2, 6, 3, 5, 4]) {
      const u = i / n, c = -Math.cos(Math.PI * u), x = CLAM.x + c * 9.8, y = CLAM.y + lift + Math.sin(Math.PI * u) * sag, x0 = CLAM.x + c * 4.2, mx = CLAM.x + c * 9.4;
      tube(P, x0, y0, mx, yc, x, y, 0.75, 1.5, 'b', 16); tube(P, x0, y0, mx, yc, x, y, 0.45, 1.16, 'a', 16); P.curve(x0 - 0.2, y0, mx - 0.4, yc, x - 0.5, y, 0.34, 'h', true, 14);
      for (const t of [0.5, 0.74]) { const q = onQ(x0, y0, mx, yc, x, y, t), r = 0.5 + t * 0.6; P.l(q.x - q.nx * r, q.y - q.ny * r, q.x + q.nx * r, q.y + q.ny * r, 'b', 0.3, true); }
    }
  };
  MON_DRAW.oldclam245 = posed(function (P, f, pose) {
    const { W, A, H } = poseOf(pose, f), v = (k) => wv(k, f), op = A ? 1 : W ? 0.84 : H ? 0 : 0.6 + v(0) * 0.04, X = CLAM.x, Y = CLAM.y;
    if (H) P.e(X, Y - 0.6, 10.3, 6.4, 'b'); else clamLid(P, 3.4 + op * 8.6);
    // 下殼
    for (let i = 0; i <= 20; i++) { const c = -Math.cos(Math.PI * i / 20); P.l(X + c * 10.0, Y + 0.8, X + c * 7.0, 22.5, 'b', 1.6); } P.e(X, 20.4, 8.8, 2.8, 'b'); clamRibs(P, 22.8, 21.4, 2.0, 0.9);
    if (H) { clamRibs(P, Y - 6.4, Y - 5.6, 1.6, 0.3); P.curve(X - 9.9, Y + 1.0, X, Y + 4.4, X + 9.9, Y + 1.0, 0.5, 'K', true, 24); for (let i = 1; i < 12; i++) { const u = i / 12; P.d(X - Math.cos(Math.PI * u) * 9.4, Y + 1.0 + Math.sin(Math.PI * u) * 1.6, 'r', 0.5, 0.4); } }
    else {
      // 殼裡：一圈波浪一樣的肉、大珠子、呼吸管、兩隻柄上的老眼睛
      P.e(X, Y + 0.6, 9.2, 2.2, 'K', true); P.e(X, Y + 1.3, 8.8, 1.7, 'r');
      for (const [x, q] of [[X - 5.6, 0], [X + 5.4, 0.2]]) clamEye(P, x, Y - 4.0 - op * 2.4 + v(q) * 0.25, Y, x < X ? 1 : -1, A || W);
      P.e(X + 0.2, Y - 0.7, 2.7, 2.5, 'R', true); P.e(X + 0.2, Y - 0.7, 2.25, 2.1, 'p'); P.e(X - 0.5, Y - 1.4, 0.75, 0.6, 't', true); P.l(X + 0.9, Y + 0.7, X + 1.7, Y - 0.2, 'R', 0.34, true);
      for (let i = 0; i <= 16; i++) { const u = i / 16, x = X - Math.cos(Math.PI * u) * 9.3, y = Y + 1.0 + Math.sin(Math.PI * u) * 1.5 + (i % 2 ? -0.35 : 0.25) + v(i * 0.13) * 0.16; P.e(x, y, 0.95, 0.9, i % 2 ? 'R' : 'r'); P.d(x - 0.2, y - 0.1, i % 2 ? 'r-' : 'p', 0.34, 0.34); }
      const br = A ? 0.5 : W ? -0.6 : v(0.3) * 0.2; tube(P, X - 7.4, Y + 1.0, X - 10.2, Y + 0.6, X - 10.6 - br, Y - 2.2, 1.0, 1.15, 'r', 12); for (const t of [0.4, 0.7]) { const q = onQ(X - 7.4, Y + 1.0, X - 10.2, Y + 0.6, X - 10.6 - br, Y - 2.2, t); P.l(q.x - q.nx, q.y - q.ny, q.x + q.nx, q.y + q.ny, 'r-', 0.3, true); } P.e(X - 10.7 - br, Y - 2.6, 1.35, 0.8, 'R'); P.e(X - 10.7 - br, Y - 2.7, 0.8, 0.42, 'K', true);   // 呼吸管
    }
    // 藤壺和海草：海走了那麼久，還黏在殼上
    for (const [x, y, x1, L, k, w] of [[2.6, 16.8, 0.8, 'g', 0, 0.75], [4.0, 17.6, 3.0, 'G', 0.2, 0.6], [21.8, 16.6, 23.0, 'g', 0.5, 0.75], [20.6, 17.4, 21.2, 'G', 0.65, 0.6]]) {
      const e = x1 + v(k) * 0.6, Q = [x, y, x + (x1 - x) * 0.1 + 0.8, y + 2.4, e, 22.4]; tube(P, ...Q, w * 0.8, w * 0.4, L, 14, -0.5); P.curve(...Q, 0.28, L + '-', true, 12); for (const [t, d] of [[0.28, 1], [0.46, -1], [0.64, 1], [0.82, -1]]) { const q = onQ(...Q, t); P.l(q.x, q.y, q.x + d * 1.2, q.y + 0.8, L, 0.42); }
    }
    for (const [x, y, s] of [[6.0, 20.6, 1.15], [8.0, 21.7, 0.95], [17.6, 21.4, 1.1]]) { P.e(x, y + 0.5 * s, 1.75 * s, 0.9 * s, 'b-', true); P.t(x - 1.45 * s, y + 1.0 * s, x + 1.45 * s, y + 1.0 * s, x, y - 1.8 * s, 'h'); P.e(x, y + 0.2 * s, 1.15 * s, 0.8 * s, 'h'); P.e(x, y - 0.6 * s, 0.66 * s, 0.42 * s, 'o', true); P.l(x - 0.5 * s, y + 0.2 * s, x - 0.9 * s, y + 0.9 * s, 'h-', 0.28, true).l(x + 0.5 * s, y + 0.2 * s, x + 0.9 * s, y + 0.9 * s, 'h-', 0.28, true); }
    if (A) clamBreath(P, X - 11.4, Y - 3.0);
  });
  // 老蜃的眼睛：x,y 眼球，從殼裡的肉長出一根柄；眼皮重重地垂著，出力的時候才睜開
  const clamEye = (P, x, y, by, d, wide) => {
    tube(P, x + d * 1.6, by + 0.9, x + d * 1.4, by - 1.6, x, y + 0.8, 1.05, 0.75, 'r', 12); P.curve(x + d * 1.2, by, x + d * 1.0, by - 1.6, x - 0.3, y + 1.4, 0.26, 'R', true, 9);
    P.e(x, y, 1.75, 1.6, 'w'); P.e(x - 0.5, y + 0.35, 0.9, 0.85, 'e-', true); P.d(x - 0.8, y, 'o', 0.64, 0.95); P.d(x - 0.48, y, 'w', 0.32, 0.32);
    const lid = wide ? 0.1 : 0.95; P.e(x, y - 1.35 + lid * 0.5, 1.95, 0.85 + lid * 0.3, 'r'); P.l(x - 1.75, y - 0.9 + lid * 0.8, x + 1.65, y - 0.9 + lid * 0.8, 'K', 0.34, true); P.curve(x - 1.3, y + 1.6, x, y + 2.3, x + 1.3, y + 1.5, 0.3, 'r-', true, 7);
  };
  // 吐樓：一口霧往前滾，霧裡站起一段城牆
  const clamBreath = (P, x0, y0) => {
    for (let i = 0; i < 8; i++) { const u = i / 7, x = x0 - u * 5.8, y = y0 + Math.sin(u * 4.2) * 1.0; P.e(x, y, 1.2 + u * 2.0, 0.9 + u * 1.6, i % 2 ? 'w' : 'B', true); }
    for (const [dx, w, h, L] of [[-6.6, 2.6, 5.2, 'A'], [-3.2, 2.2, 3.8, 'A'], [-5.0, 1.4, 3.0, 'B']]) { const x = x0 + dx, b = y0 - 0.6; P.r(x - w / 2, b - h, w, h, L, true); P.r(x - w / 2, b - h, 0.5, h, 'w', true); P.t(x - w * 0.62, b - h, x + w * 0.62, b - h, x, b - h - 2.2, 'Y', true); P.d(x - 0.2, b - h + 1.2, 'K', 0.7, 1.0); }
    for (const [dx, r] of [[-6.8, 2.4], [-3.0, 1.9]]) P.e(x0 + dx, y0 + 0.2, r, 1.2, 'w', true);
  };

  // —— 稱骨掌櫃：戴小帽的骷髏，兩片圓鏡，手裡一支比人還長的大秤，秤盤上永遠放著一顆骷髏頭 ——
  MON_DRAW.bonekeeper245 = posed(function (P0, f, pose, d0, dn) {
    const { W, A, H, br: b } = poseOf(pose, f), P = A ? tf(P0, 13, 23, 1, -1.4, 0, -0.08) : H ? tf(P0, 13, 23, 1, 0.9, 0, 0.1) : P0, v = (k) => wv(k, f), sw = v(0.2) * 0.35;
    // 後面的袖子先畫，不會壓到馬褂
    const a = W ? 0.5 : A ? 0.06 : H ? 0.5 : -0.1 + v(0) * 0.05, cx = A ? 5.0 : W ? 5.6 : 7.0, cy = (W ? 9.6 : A ? 12.6 : 14.2) + b, c = Math.cos(a), sn = Math.sin(a), E = (q, dy = 0) => [cx - c * q, cy - sn * q + dy], h2 = E(-4.6, 0.3);
    // 長衫：一道一道的衣褶、下襬翻邊
    quad(P, [9.0, 10.4 + b], [17.6, 10.4 + b], [20.0 + sw, 22.6], [6.4 + sw, 22.6], 'a'); quad(P, [14.8, 10.6 + b], [17.6, 10.4 + b], [20.0 + sw, 22.6], [17.0 + sw, 22.6], 'b');
    for (const [x0, x1] of [[15.4, 16.8], [16.6, 18.8]]) P.fold(x0, 13.0 + b, (x0 + x1) / 2 - 0.3, 17.6, x1 + sw, 21.8, 'b', 0.32); for (const [x0, x1] of [[9.0, 7.8], [10.4, 9.8], [12.0, 12.0], [13.4, 14.4]]) P.fold(x0, 18.6, (x0 + x1) / 2 - 0.2, 20.2, x1 + sw, 21.9, 'a', 0.32); P.fold(9.2, 12.2 + b, 8.0, 15.6, 7.4 + sw, 19.6, 'a', 0.3);
    P.l(6.6 + sw, 22.1, 19.8 + sw, 22.1, 'Y', 0.8); P.l(6.4 + sw, 22.7, 20.0 + sw, 22.7, 'Y-', 0.4, true); for (let i = 0; i < 9; i++) P.d(7.4 + i * 1.5 + sw, 21.9, 'o', 0.36, 0.36);
    // 馬褂：織著銅錢的暗紋，斜襟三個盤扣
    quad(P, [9.4, 10.8 + b], [14.6, 10.8 + b], [15.0, 18.4], [8.4, 18.4], 'c'); P.l(8.4, 18.5, 15.0, 18.5, 'Y', 0.45, true); P.l(13.2, 11.0 + b, 13.6, 18.2, 'Y', 0.4, true);
    for (const y of [12.8, 15.0, 17.2]) { P.l(12.4, y + b * 0.6, 14.4, y + b * 0.6, 'Y', 0.4, true); P.e(13.4, y + b * 0.6, 0.55, 0.5, 'Y'); }
    for (const [x, y] of [[10.4, 13.2], [11.0, 16.0]]) { P.e(x, y + b * 0.6, 1.15, 1.1, 'Y-', true).e(x, y + b * 0.6, 0.8, 0.75, 'c', true); P.r(x - 0.4, y - 0.4 + b * 0.6, 0.8, 0.8, 'Y-', true); P.d(x - 0.2, y - 0.2 + b * 0.6, 'o', 0.36, 0.36); }
    // 腰上掛的算盤
    P.r(15.2, 16.0, 4.6, 3.6, 'k'); P.r(15.7, 16.5, 3.6, 2.6, 'o', true); P.l(15.7, 17.3, 19.3, 17.3, 'k', 0.3, true); for (const x of [16.2, 17.2, 18.2]) { P.l(x, 16.5, x, 19.0, 'Y-', 0.2, true); P.d(x - 0.3, 16.6, 'r', 0.7, 0.4); for (const y of [17.8, 18.5]) P.d(x - 0.3, y + (x === 17.2 ? 0.1 : -0.1), 'r', 0.7, 0.4); } P.l(17.4, 14.6, 17.4, 16.0, 'Y', 0.3, true);
    // 立領：一圈頸骨
    for (let i = -2; i <= 2; i++) { P.e(12.6 + i * 1.3, 10.4 + b, 0.95, 0.9, 'h'); P.d(12.4 + i * 1.3, 10.9 + b, 'h-', 0.4, 0.36); }
    const hx = 11.8, hy = 6.4 + b; P.e(hx + 0.4, hy - 0.6, 3.7, 3.3, 'h'); quad(P, [hx - 2.6, hy + 1.0], [hx + 2.2, hy + 1.0], [hx + 1.4, hy + 3.4], [hx - 2.2, hy + 3.4], 'h'); P.curve(hx + 1.6, hy + 0.9, hx + 2.9, hy + 1.2, hx + 3.0, hy - 0.4, 0.35, 'h-', true, 7); P.e(hx + 2.5, hy + 1.3, 0.8, 0.6, 'h-', true);
    P.r(hx - 2.2, hy + 2.0, 3.8, 1.1 + (A ? 0.5 : 0), 'o', true); for (let i = 0; i < 4; i++) { const x = hx - 2.1 + i * 0.96; P.r(x, hy + 1.8, 0.7, 0.6, 'w', true); P.r(x, hy + 2.7 + (A ? 0.6 : 0), 0.7, 0.5, 'h', true); } P.t(hx - 1.0, hy + 1.3, hx + 0.1, hy + 1.3, hx - 0.5, hy + 0.1, 'o', true);
    for (const x of [hx - 2.0, hx + 1.3]) { P.e(x, hy - 0.7, 1.75, 1.65, 'Y', true); P.e(x, hy - 0.7, 1.35, 1.25, 'o', true); if (!H) { P.e(x - 0.1, hy - 0.6, 0.62, 0.62, 'e-', true); P.d(x - 0.3, hy - 0.8, 'e', 0.36, 0.36); } else P.l(x - 0.7, hy - 1.2, x + 0.6, hy, 'w', 0.3, true); P.l(x - 0.95, hy - 1.3, x - 0.5, hy - 1.7, 'w', 0.3, true); } P.l(hx - 0.5, hy - 0.8, hx, hy - 0.8, 'Y', 0.4, true); P.l(hx + 3.0, hy - 0.9, hx + 3.9, hy - 1.3, 'Y', 0.3, true);
    // 瓜皮帽：六片布、帽正、紅結子，後面一條辮子
    tube(P, hx + 3.6, hy - 1.6, hx + 6.6, hy + 2.0, hx + 5.8 + v(0.3) * 0.5, hy + 7.0, 0.7, 0.45, 'K', 12); for (const t of [0.25, 0.45, 0.65, 0.85]) { const q = onQ(hx + 3.6, hy - 1.6, hx + 6.6, hy + 2.0, hx + 5.8 + v(0.3) * 0.5, hy + 7.0, t); P.l(q.x - 0.6, q.y - 0.3, q.x + 0.6, q.y + 0.3, 'K+', 0.28, true); } P.e(hx + 5.8 + v(0.3) * 0.5, hy + 7.3, 0.6, 1.0, 'r'); P.l(hx + 5.2 + v(0.3) * 0.5, hy + 6.7, hx + 6.4 + v(0.3) * 0.5, hy + 6.7, 'Y', 0.35, true);
    P.e(hx + 0.4, hy - 4.5, 3.3, 2.3, 'K'); P.r(hx - 3.4, hy - 3.9, 7.6, 1.5, 'c'); P.l(hx - 3.4, hy - 2.6, hx + 4.2, hy - 2.6, 'Y', 0.34, true); for (const d of [-1.9, 0, 1.9]) P.curve(hx + 0.4, hy - 6.6, hx + 0.4 + d * 0.9, hy - 5.6, hx + 0.4 + d * 1.15, hy - 4.0, 0.26, 'K-', true, 7); P.e(hx + 0.4, hy - 7.0, 0.85, 0.75, 'r'); P.e(hx - 1.2, hy - 3.2, 0.95, 0.85, 'Y', true).e(hx - 1.2, hy - 3.2, 0.55, 0.5, 'G', true);
    // 大秤：桿、秤星、盤子和砣，兩隻骨頭手握著
    limbOn(P, [[16.2, 12.2 + b, 1.7], [18.2, 14.6 + b, 1.7], [h2[0] + 1.6, h2[1] + 1.0, 1.9]], 'b', 'b-'); P.fold(16.4, 12.4 + b, 18.4, 14.6 + b, h2[0] + 2.0, h2[1] + 2.0, 'b', 0.3);
    const e0 = E(-9.6), e1 = E(dn ? 1.4 : 8.2); P.l(e0[0], e0[1], e1[0], e1[1], 'k', 0.95); for (const q of dn ? [-9.2] : [-9.2, 7.9]) { const o = E(q); P.e(o[0], o[1], 0.75, 0.75, 'Y'); } for (let i = -8; i <= (dn ? 0 : 7); i++) { const q = E(i); P.d(q[0] - 0.15, q[1] - 0.25, 'Y', 0.36, 0.36); }
    limbOn(P, [[9.8, 12.4 + b, 1.7], [(9.8 + cx) / 2 + 0.3, (12.4 + cy) / 2 + 1.3, 1.8], [cx + 1.8, cy + 0.6, 1.9]], 'a', 'b'); P.l(cx + 1.0, cy - 0.9, cx + 1.3, cy + 2.2, 'Y', 0.5, true);
    for (const [x, y] of [[cx, cy], h2]) { P.e(x, y + 0.2, 1.1, 0.9, 'h'); for (const d of [-0.8, 0, 0.8]) P.l(x + d, y - 0.5, x + d - 0.1, y + 1.2, 'h', 0.4, true); P.l(x - 0.4, y - 0.2, x - 0.4, y + 1.1, 'h-', 0.25, true); }
    if (dn) {   // 打倒以後：手上只剩半截秤桿，一邊的鏡片裂了。掉在地上的那一截畫在最前面（art-11 的 Act159.SHOW.scale），不會跟跑進來的人疊在一起
      P.t(e1[0] + 0.3, e1[1] - 0.7, e1[0] + 0.3, e1[1] + 0.5, e1[0] - 1.7, e1[1] - 0.4, 'k'); P.l(e1[0] - 0.3, e1[1] - 0.1, e1[0] + 0.3, e1[1] - 0.1, 'h', 0.4, true);
      P.l(hx + 0.6, hy - 1.7, hx + 1.4, hy - 0.8, 'w', 0.3, true).l(hx + 1.4, hy - 0.8, hx + 1.0, hy + 0.3, 'w', 0.3, true).l(hx + 1.4, hy - 0.8, hx + 2.4, hy - 1.0, 'w', 0.3, true);
    }
    const px = e1[0], py = e1[1]; if (!dn) for (const d of [-2.5, 0.4, 2.5]) P.l(px, py, px + d, py + 5.4, 'Y', 0.25, true); if (!dn) P.e(px, py + 5.9, 2.9, 1.1, 'Y').e(px, py + 5.4, 2.4, 0.5, 'k', true);
    if (!dn && !A) { P.e(px - 0.2, py + 3.9, 1.35, 1.2, 'h'); P.r(px - 0.9, py + 4.6, 1.5, 0.9, 'h'); P.d(px - 0.9, py + 3.7, 'o', 0.6, 0.6).d(px + 0.1, py + 3.7, 'o', 0.6, 0.6).d(px - 0.3, py + 4.5, 'o', 0.36, 0.36); } else if (A) for (const [x, y, r] of [[-0.4, -2.2, 0.8], [-1.8, 1.6, 0.9], [-2.0, 7.0, 0.8], [1.4, 8.6, 0.8]]) { P.e(px + x * 0.7, py + y, r + 0.2, r + 0.2, 'h', true); P.r(px + x * 0.7 - 0.4, py + y - 0.4, 0.8, 0.8, 'o', true); }   // 出手時撒出去的鬼錢
    const w0 = E(-6.6); P.l(w0[0], w0[1], w0[0], w0[1] + 2.6, 'Y', 0.25, true); P.e(w0[0], w0[1] + 3.0, 0.5, 0.45, 'Y'); P.e(w0[0], w0[1] + 4.6, 1.5, 1.6, 'K'); P.l(w0[0] - 1.3, w0[1] + 4.6, w0[0] + 1.3, w0[1] + 4.6, 'Y', 0.3, true); P.d(w0[0] - 0.7, w0[1] + 3.6, 'w', 0.5, 0.4);
    if (A) for (const r of [3.0, 4.2]) P.curve(px + 1.6, py - r * 1.3, px - r * 0.8, py - 0.4, px + 1.6, py + r, 0.3, 'e', true, 10);
  });
  // —— 吞月金蟾：三條腿的大蟾蜍，金色的皮上一顆一顆銅錢疙瘩，肚子裡亮著半個月亮 ——
  // 一顆銅錢疙瘩：外圈亮、中間凹下去、一個方孔
  const coinWart = (P, x, y, r, q = 0.9) => { P.e(x + 0.3, y + 0.4, r + 0.15, r * q + 0.1, 'b-', true); P.e(x, y, r, r * q, 'y'); P.e(x, y, r * 0.66, r * 0.62 * q, 'b', true); P.r(x - r * 0.28, y - r * 0.26, Math.max(0.4, r * 0.56), Math.max(0.4, r * 0.5), 'K', true); };
  // 金蟾的眼睛：鼓起來的眼窩、金色的眼珠、一條橫的瞳孔，眼皮垂著一點
  const toadEye = (P, x, y, r, st) => {
    P.e(x, y, r + 0.6, r + 0.5, 'a'); if (st === 'shut') { P.curve(x - r, y, x, y + 1.3, x + r, y - 0.1, 0.5, 'K', true, 9); P.curve(x - r * 0.8, y - 0.9, x, y - 0.1, x + r * 0.8, y - 1.0, 0.34, 'b', true, 8); return; }
    P.e(x + 0.1, y + 0.2, r, r * 0.86, 'K', true);
    P.e(x, y + 0.2, r * 0.82, r * 0.7, 'y', true); P.e(x - 0.1, y + 0.5, r * 0.62, r * 0.34, 'm', true); P.r(x - r * 0.6, y - 0.02, r * 1.15, 0.66, 'o', true); P.d(x - r * 0.7, y - r * 0.42, 'w', 0.6, 0.4); P.d(x + r * 0.3, y + 0.75, 'e', 0.4, 0.36);
    const lid = st === 'wide' ? 0.2 : 0.62; P.e(x, y - r * 0.9 + lid * 0.3, r + 0.35, r * 0.5 + lid * 0.25, 'a'); P.l(x - r, y - r * 0.52 + lid * 0.5, x + r, y - r * 0.56 + lid * 0.5, 'k', 0.36, true); P.curve(x - r - 0.3, y - 0.3, x, y - r * 1.9, x + r + 0.3, y - 0.3, 0.4, 'y', true, 10);
  };
  const toadFoot = (P, x, y, L, n = 4, s = 1) => { for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * 1.25 * s; P.l(x, y - 0.6, x + d - 0.5, y + 0.5, L, 0.9 * s); P.e(x + d - 0.6, y + 0.6, 0.62 * s, 0.45 * s, L); } };
  MON_DRAW.moontoad245 = posed(function (P0, f, pose, d0, dn) {   // dn 而且 f 是 1：已經把月亮吐出來了，肚子空空的
    const { W, A, H, br: b0 } = poseOf(pose, f), P = A ? tf(P0, 14, 23, 1, -1.2, 0, -0.06) : H ? tf(P0, 14, 23, 1, 0.8, 0, 0.07) : P0, v = (k) => wv(k, f), b = b0 * 0.6, pf = W ? 1.2 : 0.25 * v(0);
    // 身體、背上的疙瘩
    P.e(15.4, 14.4 + b, 8.0, 7.4, 'a').e(17.8, 16.6 + b, 6.0, 5.6, 'a');
    for (const [x, y, r] of [[13.4, 8.6, 1.1], [16.6, 8.6, 1.55], [20.0, 10.8, 1.6], [17.4, 12.4, 1.15], [22.3, 14.2, 1.25]]) coinWart(P, x, y + b, r);
    for (let i = 0; i < 26; i++) { const a = -1.5 + rnd(i, 1) * 2.1, r = 3.4 + rnd(i, 2) * 3.8, x = 15.8 + Math.cos(a) * r, y = 14.4 + Math.sin(a) * r * 0.92 + b; P.d(x, y, 'y', 0.4, 0.36).d(x + 0.3, y + 0.35, 'b-', 0.4, 0.36); }
    // 後面只有一條腿：大腿摺起來，腳掌往前伸
    P.e(20.0, 18.4, 4.5, 4.3, 'b-', true).e(20.1, 18.3, 4.1, 3.9, 'a'); P.curve(17.2, 16.2, 16.6, 19.6, 19.0, 21.4, 0.4, 'b', true, 10); tube(P, 20.6, 20.8, 19.0, 22.4, 15.8, 22.0, 1.3, 1.0, 'a', 10); toadFoot(P, 15.6, 21.9, 'a', 4, 0.95); coinWart(P, 21.0, 17.0, 1.2); for (const [x, y] of [[18.6, 16.4], [19.2, 19.2], [22.6, 19.0], [21.4, 20.4]]) P.d(x, y, 'y', 0.5, 0.4).d(x + 0.3, y + 0.4, 'b-', 0.4, 0.36);
    // 肚子：薄薄的一層皮，裡面亮著吞下去的半個月亮
    P.e(9.8, 17.6 + b * 0.5, 7.0 + pf * 0.3, 5.0, 'h'); const mx = 9.6, my = 18.0 + b * 0.5;
    if (dn && f) for (const [y, w] of [[-1.4, 3.6], [0.4, 4.2], [2.0, 3.0]]) P.curve(mx - w, my + y, mx, my + y + 1.3, mx + w, my + y, 0.3, 'h-', true, 14);
    else { P.e(mx, my, 4.3 + pf * 0.4, 3.9 + pf * 0.3, 'y', true).e(mx, my, 3.5 + pf * 0.3, 3.2 + pf * 0.2, 'm', true); P.e(mx - 0.5, my, 2.8, 2.7, 'w', true); P.e(mx + 2.0, my - 0.5, 2.5, 2.7, 'm', true); for (const [x, y] of [[-2.0, -0.6], [-1.5, 1.0], [-2.4, 0.5]]) P.d(mx + x, my + y, 'y', 0.5, 0.4); }
    for (const [y, w] of [[14.8, 6.0], [21.6, 5.0]]) P.curve(mx - w, y + b * 0.5, mx, y + 1.0 + b * 0.5, mx + w, y + b * 0.5, 0.3, 'h-', true, 16); 
    // 兩條前腿撐著
    limbOn(P, [[4.6, 15.4 + b, 1.9], [2.4, 18.8, 1.55], [2.4, 21.6, 1.2]], 'a', 'b-'); toadFoot(P, 2.2, 21.9, 'a', 4, 0.95); limbOn(P, [[14.6, 15.8 + b, 2.1], [15.2, 19.0, 1.7], [13.6, 21.6, 1.3]], 'a', 'b-'); toadFoot(P, 13.2, 22.0, 'a', 4, 1); for (const [x, y] of [[3.0, 17.0], [1.8, 19.6], [15.4, 17.0], [14.6, 20.0]]) P.d(x, y, 'y', 0.5, 0.4).d(x + 0.3, y + 0.4, 'b-', 0.4, 0.36);
    // 頭
    const hy = (W ? 9.4 : A ? 10.0 : 10.4) + b;
    if (W) { P.e(7.4, hy + 5.2, 5.6, 3.6, 'h'); P.curve(3.4, hy + 7.4, 7.4, hy + 8.8, 11.4, hy + 7.2, 0.3, 'h-', true, 10); P.e(5.6, hy + 4.2, 1.2, 0.9, 'w', true); }   // 鳴叫以前，喉嚨整個鼓起來
    P.e(8.4, hy + 3.1, 6.9, 2.3, 'h'); for (const [x, q] of [[4.6, 0.2], [8.0, 0.5], [11.4, 0.2]]) P.d(x, hy + 4.2 + q, 'h-', 0.9, 0.36);
    if (A) { P.e(6.6, hy + 2.6, 5.8, 2.7, 'K', true); P.e(6.6, hy + 3.9, 4.0, 1.3, 'r', true); }
    if (W) { P.e(5.2, hy + 2.6, 4.4, 2.2, 'K', true); P.e(5.4, hy + 3.7, 2.9, 1.0, 'r', true); }   // 蓄力的時候嘴巴已經張開一道縫
    P.e(8.6, hy, 7.3, 3.4, 'a'); P.e(13.6, hy - 0.2, 2.6, 1.9, 'a'); for (const [x, y, r] of [[13.8, hy - 0.7, 1.05], [8.0, hy - 2.1, 0.85]]) coinWart(P, x, y, r); for (const [x, y] of [[3.0, 0.2], [5.4, 0.9], [7.0, -0.4], [9.6, 0.7], [11.6, 0.9], [10.6, -0.8], [15.2, 0.9]]) P.d(x, hy + y, 'y', 0.5, 0.4).d(x + 0.3, hy + y + 0.4, 'b', 0.4, 0.36);
    P.d(2.0, hy - 0.5, 'K', 0.7, 0.5).d(3.9, hy - 0.8, 'K', 0.7, 0.5);
    if (!A) { if (W) P.curve(1.0, hy + 1.0, 7.0, hy + 2.6, 15.4, hy + 0.1, 0.5, 'K', true, 26); else P.curve(1.0, hy + 0.9, 7.6, hy + 4.4, 15.4, hy + 0.1, 0.6, 'K', true, 26); if (!H && !W && !(dn && f)) { P.curve(3.4, hy + 2.1, 6.4, hy + 3.0, 9.4, hy + 2.7, 0.5, 'm', true, 12); P.d(5.2, hy + 2.5, 'w', 1.6, 0.4); } P.curve(14.8, hy + 0.5, 16.2, hy - 0.4, 15.8, hy - 1.2, 0.5, 'b-', true, 6); }   // 嘴縫裡漏出一線月光
    else P.curve(1.2, hy + 1.2, 7.4, hy + 2.2, 14.6, hy + 0.6, 0.5, 'K', true, 22);
    toadEye(P, 4.6, hy - 2.9, 1.9, H ? 'shut' : A || W ? 'wide' : ''); toadEye(P, 11.2, hy - 3.1, 2.1, H ? 'shut' : A || W ? 'wide' : '');
    P.curve(7.6, hy - 2.6, 8.0, hy - 6.4, 10.8, hy - 6.8, 0.45, 'k', true, 9); for (const [x, y, L] of [[8.0, -5.2, 'G'], [9.4, -7.3, 'g'], [11.6, -6.2, 'G'], [6.8, -4.6, 'g']]) P.e(x + v(0.3) * 0.15, hy + y, 1.15, 0.6, L); for (const [x, y] of [[7.6, -6.3], [10.3, -7.6], [9.9, -5.9], [8.9, -6.2]]) { P.d(x, hy + y, 'y', 0.7, 0.7); P.d(x + 0.1, hy + y + 0.1, 'w', 0.36, 0.36); }   // 頭上黏著一枝桂花
    if (A) { tube(P, 6.0, hy + 3.4, 0.4, hy - 2.2, -4.8, hy + 2.6, 1.35, 0.85, 'r', 20); P.curve(5.4, hy + 3.0, 0.4, hy - 2.5, -4.4, hy + 2.0, 0.3, 'r+', true, 16); P.e(-5.1, hy + 3.6, 1.9, 1.8, 'm', true).e(-5.4, hy + 3.4, 1.3, 1.25, 'w', true); P.curve(-4.8, hy + 2.2, -7.4, hy + 3.4, -5.6, hy + 5.2, 0.8, 'r', false, 9); }   // 舌頭捲住一塊月亮
  });

  // —— 眠山老熊：睡得太久，背上長出了青苔、香菇和一棵小松樹 ——
  // 熊掌：三根腳趾各有一根彎彎的爪子；up 是舉起來往前拍的樣子，爪子朝左
  const bearPaw = (P, x, y, L, s = 1, up) => {
    P.e(x, y, (up ? 2.2 : 2.5) * s, (up ? 2.0 : 1.4) * s, L);
    for (const d of [-1.55, -0.1, 1.35]) {
      if (up) { P.e(x - 1.2 * s, y + d * s, 1.1 * s, 0.85 * s, L); P.l(x - 2.0 * s, y + (d + 0.72) * s, x - 0.6 * s, y + (d + 0.66) * s, L + '-', 0.3, true); P.t(x - 2.0 * s, y + (d - 0.5) * s, x - 2.0 * s, y + (d + 0.4) * s, x - 3.9 * s, y + (d + 0.6) * s, 'w', true); }
      else { P.e(x + d * s, y + 0.5 * s, 0.95 * s, 0.8 * s, L); P.l(x + (d + 0.74) * s, y, x + (d + 0.62) * s, y + 1.2 * s, L + '-', 0.3, true); P.r(x + (d - 0.62) * s, y + 0.75 * s, 0.95 * s, 0.4, L + '-', true); P.t(x + (d - 0.6) * s, y + 0.95 * s, x + (d + 0.3) * s, y + 0.95 * s, x + (d - 0.7) * s, y + 2.0 * s, 'w', true); }
    }
  };
  MON_DRAW.oldbear245 = posed(function (P0, f, pose) {
    const { W, A, H, br: b0 } = poseOf(pose, f), P = A ? tf(P0, 15, 23, 1, -1.4, 0, -0.06) : H ? tf(P0, 15, 23, 1, 0.8, 0, 0.06) : P0, v = (k) => wv(k, f), b = b0 + v(0) * 0.12;
    // 遠的那兩條腿
    houndLimb(P, [[19.2, 17.0 + b, 2.9], [17.4, 20.0, 2.0], [17.0, 21.6, 1.6]], 'b'); bearPaw(P, 16.4, 21.8, 'b', 0.82); if (!W) { houndLimb(P, [[7.2, 16.6 + b, 2.5], [5.0, 19.4, 1.9], [4.4, 21.2, 1.6]], 'b'); bearPaw(P, 3.8, 21.8, 'b', 0.85); }
    // 身體：肩膀高高隆起，往後慢慢斜下去
    houndLimb(P, [[10.6, 13.6 + b, 5.2], [14.0, 12.8 + b, 5.9], [20.0, 15.6 + b, 4.9]], 'a'); P.e(12.6, 16.8 + b, 6.0, 4.0, 'a');
    furRow(P, [8.0, 19.4 + b, 13.4, 21.6 + b, 19.4, 19.6 + b], 9, 104, 62, 1.9, 0.8, ['b', 'a'], 16, 3, false); furRow(P, [23.6, 11.4 + b, 25.4, 15.0 + b, 24.0, 19.0 + b], 5, 28, 74, 1.8, 0.85, ['a', 'b'], 20, 5); P.e(24.2, 14.4 + b, 1.2, 1.1, 'b');
    for (const [x, y, an] of [[14.2, 15.6, 74], [16.0, 14.0, 66], [13.4, 18.0, 84], [16.4, 17.6, 76]]) houndTuft(P, x, y + b, an, 1.9, 0.6, 'a', 16);
    // 背上的青苔：一整片披著，邊緣一條一條垂下來
    const ridge = (u) => { const q = onQ(8.4, 10.6, 13.6, 3.6, 24.2, 13.2, u); return [q.x, q.y + b]; };
    for (let i = 0; i < 17; i++) { const [x, y] = ridge(i / 16); P.e(x, y + 1.0, 1.7, 1.6, 'g'); if (i % 2 === 0) { const l = 1.8 + rnd(i, 5) * 2.2; P.t(x - 0.9, y + 1.8, x + 0.9, y + 1.8, x + 0.3, y + 2.2 + l, 'g'); P.d(x + 0.1, y + 2.6 + l + v(i * 0.1) * 0.2, 'G', 0.36, 0.5); } }
    for (let i = 0; i < 15; i++) { const [x, y] = ridge(0.03 + i / 15.6); P.e(x - 0.2, y + 0.3 + rnd(i, 7) * 0.7, 1.0, 0.7, 'G'); if (i % 3 === 1) P.d(x + 0.3, y + 1.5, 'G', 0.7, 0.4); if (i % 5 === 2) { P.d(x - 0.3, y + 0.2, 'w', 0.4, 0.4); P.d(x + 0.1, y - 0.1, 'e-', 0.36, 0.36); } }
    bearPine(P, 18.6, 9.4 + b, v); for (const [x, y, s] of [[13.0, 7.6, 1.0], [14.9, 8.2, 0.68], [22.4, 12.2, 0.92]]) bearShroom(P, x, y + b, s);
    // 近的後腿
    P.e(20.4, 17.8 + b * 0.5, 4.2, 4.4, 'b-', true); P.e(20.5, 17.8 + b * 0.5, 3.8, 4.0, 'a'); houndLimb(P, [[20.4, 19.4, 2.6], [20.8, 21.4, 1.8]], 'a'); furRow(P, [17.2, 19.0, 17.6, 20.6, 19.0, 21.0], 3, 110, 80, 1.5, 0.6, ['a'], 14, 6); bearPaw(P, 20.0, 21.9, 'a', 1.0);
    if (W) { limbOn(P, [[12.0, 13.2 + b, 2.8], [8.0, 7.2, 2.6], [4.0, 2.6, 2.1]], 'a', 'b-'); furRow(P, [11.0, 14.6 + b, 10.2, 10.2, 7.0, 5.8], 4, 60, 40, 1.7, 0.7, ['b', 'a'], 14, 8); bearPaw(P, 3.2, 1.8, 'a', 1.15, true); }
    // 頭，比肩膀低，往前垂著
    const hx = A ? 5.0 : W ? 7.0 : 5.8, hy = (W ? 10.4 : A ? 12.6 : 12.8) + b + (W || A || H ? 0 : v(0.2) * 0.3);
    bearHead(P, hx, hy, W || A ? 'roar' : H ? 'shut' : '', v);
    // 近的前腿
    if (W) P.curve(9.4, 15.4 + b, 11.4, 17.0 + b, 13.4, 15.4 + b, 0.4, 'b', true, 8);
    else if (A) { limbOn(P, [[11.0, 16.0 + b, 2.8], [5.0, 18.4, 2.3], [1.0, 18.8, 1.9]], 'a', 'b-'); furRow(P, [10.4, 18.2, 6.6, 20.4, 3.0, 20.4], 4, 104, 76, 1.5, 0.7, ['b', 'a'], 14, 8); bearPaw(P, 0.2, 18.8, 'a', 1.15, true); for (const d of [0, 1, 2]) { const x = -0.4 - d * 1.75, y = 9.4 + d * 1.3; tube(P, x, y, x - 1.9, y + 1.2, x - 2.6, y + 4.2, 0.12, 0.5, d === 1 ? 'h' : 'w', 12); tube(P, x - 2.6, y + 4.2, x - 3.0, y + 7.0, x - 1.6, y + 9.6, 0.5, 0.12, d === 1 ? 'h' : 'w', 12); } for (const [x, y, r] of [[-2.8, 21.8, 0.9], [-4.8, 21.0, 0.7], [-1.0, 22.2, 0.7], [-5.4, 22.4, 0.9]]) P.e(x, y, r, r * 0.8, 'k'); }
    else { limbOn(P, [[11.2, 15.8 + b, 2.9], [10.2, 19.2, 2.2], [9.8, 21.2, 1.8]], 'a', 'b-'); furRow(P, [12.4, 17.6, 12.6, 19.4, 11.6, 20.8], 3, 70, 96, 1.5, 0.65, ['b', 'a'], 14, 8); bearPaw(P, 9.2, 21.9, 'a', 1.1); }
  });
  // 背上的小松樹：四層枝葉，左邊受光
  const bearPine = (P, x, y, v) => { P.l(x, y + 1.4, x + 0.1, y - 3.0, 'k', 1.0); P.l(x - 0.3, y + 1.0, x - 0.2, y - 2.0, 'k+', 0.3, true); for (let i = 0; i < 4; i++) { const w = 3.2 - i * 0.62, t = y - 0.9 - i * 1.75, q = v(0.1 + i * 0.05) * 0.1 * i; P.t(x - w, t, x + w, t, x + q, t - 3.0, 'g'); for (let k = 0; k < 4; k++) { const d = -w + (k + 0.5) * w / 2; P.t(x + d - w * 0.22, t - 0.2, x + d + w * 0.22, t - 0.2, x + d - 0.1, t + 0.8, 'g'); } P.l(x - w * 0.84, t - 0.3, x - w * 0.1 + q, t - 2.3, 'G', 0.5, true); P.l(x - w * 0.5, t - 0.2, x + q, t - 1.2, 'G', 0.34, true); } };
  const bearShroom = (P, x, y, s) => { P.l(x, y + 0.3, x + 0.1, y - 1.4 * s, 'h', 0.95 * s); P.e(x, y - 1.3 * s, 1.5 * s, 0.5 * s, 'h-', true); P.e(x, y - 2.0 * s, 1.85 * s, 1.15 * s, 'r'); P.r(x - 2.0 * s, y - 1.5 * s, 4.0 * s, 0.01, 'r'); P.d(x - 0.9 * s, y - 2.4 * s, 'w', 0.55 * s, 0.45 * s).d(x + 0.3 * s, y - 2.9 * s, 'w', 0.55 * s, 0.4 * s).d(x + 0.9 * s, y - 2.0 * s, 'w', 0.45 * s, 0.4 * s); };
  // 老熊的頭：好久沒睡，眼睛是紅的，眼皮很重，底下兩圈黑眼圈
  const bearHead = (P, x, y, st, v) => {
    for (const [dx, dy, L] of [[-2.8, -3.9, 'b'], [3.7, -3.5, 'a']]) { P.e(x + dx, y + dy, 1.75, 1.7, 'b-', true).e(x + dx, y + dy, 1.5, 1.45, L); P.e(x + dx - 0.15, y + dy + 0.25, 0.8, 0.8, 'K', true); }
    furRow(P, [x + 4.0, y - 2.0, x + 5.2, y + 1.4, x + 2.6, y + 4.0], 6, 12, 96, 2.2, 0.9, ['a', 'b'], 20, 4); P.e(x + 0.6, y, 4.9, 4.2, 'a'); furRow(P, [x - 1.8, y + 3.2, x + 0.6, y + 4.4, x + 2.8, y + 3.4], 4, 112, 78, 1.7, 0.7, ['b', 'a'], 12, 9);
    P.e(x + 0.2, y - 3.5, 2.2, 1.0, 'a'); for (const d of [-0.8, 0.2, 1.2]) P.l(x + d, y - 3.9, x + d + 0.2, y - 2.7, 'b', 0.3, true);
    const op = st === 'roar' ? 1.9 : 0; if (op) { P.e(x - 2.2, y + 3.0 + op * 0.3, 2.6, 1.3 + op * 0.4, 'K', true); P.e(x - 2.0, y + 3.9 + op * 0.2, 1.7, 0.7, 'r', true); P.e(x - 1.9, y + 3.4 + op, 2.5, 0.95, 'h'); for (const d of [-1.7, 1.2]) P.t(x - 2.1 + d - 0.4, y + 3.1 + op, x - 2.1 + d + 0.4, y + 3.1 + op, x - 2.1 + d, y + 1.9 + op, 'w', true); }
    P.e(x - 1.8, y + 0.6, 1.9, 1.7, 'h'); P.e(x - 2.4, y + 1.7, 3.1, 1.75, 'h'); P.e(x - 4.3, y + 0.6, 1.35, 1.0, 'K'); P.d(x - 4.8, y + 0.1, 'w', 0.6, 0.36); P.d(x - 4.9, y + 0.9, 'o', 0.5, 0.4).d(x - 3.9, y + 0.9, 'o', 0.5, 0.4);
    if (op) for (const d of [-2.1, 1.3]) P.t(x - 2.4 + d - 0.45, y + 2.7, x - 2.4 + d + 0.45, y + 2.7, x - 2.4 + d, y + 4.2, 'w', true); else { P.l(x - 4.2, y + 1.5, x - 4.0, y + 2.4, 'K', 0.36, true); P.curve(x - 4.6, y + 2.2, x - 2.6, y + 3.4, x + 0.2, y + 2.2, 0.42, 'K', true, 10); } for (const [dx, dy] of [[-1.6, 1.5], [-0.8, 2.0], [-1.0, 1.0]]) P.d(x + dx, y + dy, 'h-', 0.36, 0.36);
    for (const [dx, d] of [[-2.3, -1], [2.0, 1]]) {
      const ex = x + dx, ey = y - 1.1; P.e(ex, ey + 0.3, 1.55, 1.25, 'K', true); P.curve(ex - 1.3, ey + 1.5, ex, ey + 2.2, ex + 1.3, ey + 1.5, 0.34, 'K', true, 7);
      if (st === 'shut') { P.curve(ex - 1.1, ey, ex, ey + 0.9, ex + 1.1, ey, 0.4, 'h', true, 7); continue; }
      P.r(ex - 1.0, ey - 0.1, 2.0, 1.05, 'h', true); P.d(ex - d * -0.7 - 0.2, ey + 0.1, 'r', 0.4, 0.7); P.d(ex + (d < 0 ? -1.0 : 0.66), ey + 0.5, 'r', 0.36, 0.4); P.r(ex - 0.7, ey - 0.1, 0.8, 1.0, 'o', true); P.d(ex - 0.7, ey - 0.1, 'e', 0.34, 0.34);
      if (st) P.l(ex - 1.5, ey - (d > 0 ? 0.3 : 1.2), ex + 1.5, ey - (d > 0 ? 1.2 : 0.3), 'b-', 0.75, true); else { P.r(ex - 1.2, ey - 0.5, 2.4, 0.6, 'b', true); P.l(ex - 1.3, ey - 1.0 + (d > 0 ? 0 : 0.4), ex + 1.3, ey - 1.0 + (d > 0 ? 0.4 : 0), 'b-', 0.5, true); }
    }
  };

  // —— 年獸：獅頭獨角，一身火紅的鬃毛，脖子上掛著別人家的銅鈴 ——
  const nianPaw = (P, x, y, L, s = 1) => { P.e(x, y, 2.1 * s, 1.25 * s, L); for (const d of [-1.4, -0.1, 1.2]) { P.e(x + d * s, y + 0.45 * s, 0.85 * s, 0.7 * s, L); P.l(x + (d + 0.66) * s, y, x + (d + 0.56) * s, y + 1.0 * s, L + '-', 0.3, true); P.r(x + (d - 0.55) * s, y + 0.65 * s, 0.85 * s, 0.4, 'K', true); P.t(x + (d - 0.55) * s, y + 0.85 * s, x + (d + 0.3) * s, y + 0.85 * s, x + (d - 0.65) * s, y + 1.75 * s, 'h', true); } };
  MON_DRAW.nian245 = posed(function (P0, f, pose) {
    const { W, A, H, br: b0 } = poseOf(pose, f), P = A ? tf(P0, 16, 23, 1, -2.0, -0.4, -0.1) : H ? tf(P0, 16, 23, 1, 0.9, 0, 0.08) : W ? tf(P0, 16, 23, 1, 1.0, 0.3, 0.07) : P0, v = (k) => wv(k, f), b = b0 * 0.8;
    // 火一樣的尾巴
    tube(P, 20.6, 14.6 + b, 24.4, 14.0, 22.6 + v(0.1) * 0.5, 9.4, 1.5, 1.0, 'a', 12); for (const [x, y, an, l, w, L] of [[23.0, 11.4, -28, 2.6, 1.0, 'R'], [22.4, 9.8, -66, 4.4, 1.25, 'r'], [21.8, 9.8, -104, 3.8, 1.15, 'a'], [22.6, 10.4, -48, 3.4, 1.0, 'y'], [21.8, 10.6, -126, 2.6, 0.9, 'r'], [22.2, 9.4, -84, 2.8, 0.75, 'y']]) houndTuft(P, x + v(0.1) * 0.4, y, an + v(l * 0.1) * 9, l, w, L, 20);
    // 遠的那兩條腿
    houndLimb(P, [[18.6, 16.2 + b, 2.6], [17.4, 19.2, 1.6], [18.6, 20.6, 1.15], [17.8, 21.8, 1.1]], 'b'); nianPaw(P, 17.2, 21.8, 'b', 0.85); houndLimb(P, [[10.0, 16.4 + b, 2.2], [A ? 5.4 : 7.0, 19.0, 1.6], [A ? 3.0 : 6.2, A ? 20.0 : 21.4, 1.3]], 'b'); nianPaw(P, A ? 2.2 : 5.6, A ? 20.2 : 21.8, 'b', 0.88);
    // 身體：胸口厚、腰收進去，背上一排火，側邊一片一片金邊的鱗
    for (const [x, y, an, l, L] of [[13.6, 9.6, -52, 3.4, 'r'], [15.6, 10.2, -48, 3.2, 'y'], [17.4, 10.8, -42, 3.0, 'r'], [19.2, 11.6, -36, 2.6, 'y']]) houndTuft(P, x, y + b, an + v(x * 0.06) * 8, l, 1.0, L, 26);
    houndBody2(P, [12.4, 14.0 + b, 4.5], [17.0, 13.9 + b, 3.3], [19.8, 14.6 + b, 3.8], 'a'); P.e(12.2, 17.2 + b, 3.9, 1.6, 'h'); for (const x of [10.4, 12.2, 14.0]) P.l(x, 16.0 + b, x + 0.3, 18.6 + b, 'h-', 0.34, true);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) { const x = 13.6 + i * 1.8 + (r % 2) * 0.9, y = 11.2 + r * 1.3 + b; P.e(x, y, 0.95, 0.85, 'R', true); P.e(x - 0.15, y - 0.25, 0.72, 0.6, 'a', true); P.d(x - 0.4, y - 0.6, 'r', 0.5, 0.36); }   // 鱗片
    // 近的後腿
    P.e(20.0, 16.6 + b * 0.5, 3.8, 3.9, 'b', true); P.e(20.1, 16.6 + b * 0.5, 3.4, 3.5, 'a'); houndLimb(P, [[19.8, 18.2, 2.3], [21.4, 20.0, 1.35], [20.6, 21.6, 1.2]], 'a'); for (const [x, y, an, L] of [[22.6, 18.6, 20, 'r'], [22.4, 19.8, 34, 'y']]) houndTuft(P, x, y, an, 2.1, 0.75, L, -30); nianPaw(P, 19.8, 21.8, 'a'); P.curve(18.0, 18.4, 17.4, 14.8, 20.2, 14.6, 0.5, 'y', true, 11); P.curve(20.2, 14.6, 22.0, 15.0, 21.2, 16.8, 0.5, 'y', true, 8); P.e(20.6, 17.0, 0.6, 0.55, 'y', true); P.curve(18.9, 18.8, 18.8, 17.0, 20.0, 16.2, 0.4, 'r', true, 7);   // 大腿上一個火焰捲
    // 近的前腿
    const fx = A ? 5.0 : W ? 11.8 : 10.4, fy = A ? 20.4 : W ? 20.8 : 21.8; limbOn(P, [[12.8, 15.8 + b, 2.9], [A ? 9.0 : 12.0, 18.9, 1.95], [fx + 0.6, fy - 0.8, 1.5]], 'a', 'b'); for (const [x, y, an, L] of [[A ? 11.0 : 13.6, 18.2, 30, 'r'], [A ? 10.4 : 13.4, 19.3, 46, 'y']]) houndTuft(P, x, y, an, 2.1, 0.75, L, -30); nianPaw(P, fx, fy, 'a', 1.1);
    nianHead(P, A ? 6.6 : W ? 8.2 : 7.4, (A ? 10.8 : W ? 9.6 : 9.8) + b, A ? 1 : W ? 0.75 : 0.28, H, v);
    if (A) { for (const [an, l, L] of [[150, 3.8, 'y'], [186, 4.2, 'w'], [222, 3.6, 'y'], [118, 3.6, 'r'], [250, 3.2, 'r']]) { const a = an * Math.PI / 180, x = 0.5, y = 7.0; P.t(x - Math.sin(a) * 0.9, y + Math.cos(a) * 0.9, x + Math.sin(a) * 0.9, y - Math.cos(a) * 0.9, x + Math.cos(a) * l, y + Math.sin(a) * l, L, true); } for (const [x, y, a] of [[-3.2, 4.2, 0.5], [-3.4, 11.8, -0.5], [0.4, -0.6, 0.2], [-2.2, 15.2, 0.9]]) P.l(x, y, x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9, 'k', 0.8); }   // 撞破的門板
  });
  const houndBody2 = (P, c, m, h, L) => { P.e(c[0], c[1], c[2], c[2] * 1.06, L); tube(P, c[0], c[1] - 0.4, (c[0] + m[0]) / 2, c[1] - 0.7, m[0], m[1], c[2] * 0.95, m[2], L, 12); tube(P, m[0], m[1], (m[0] + h[0]) / 2, m[1] - 0.2, h[0], h[1], m[2], h[2], L, 12); P.e(h[0], h[1], h[2], h[2] * 1.02, L); };
  // 年獸的頭：x,y 臉的中心，jaw 嘴張多大（0～1）
  const nianHead = (P, x, y, jaw, shut, v) => {
    // 三圈鬃毛，像一把往後倒的火
    for (const [r, n, l, w, Ls, k] of [[4.8, 12, 4.6, 1.35, ['R', 'a'], 0], [4.2, 11, 4.0, 1.25, ['r', 'a'], 1], [3.4, 9, 3.2, 1.05, ['y', 'r'], 2]]) for (let i = 0; i < n; i++) { const t = i / (n - 1), a = -128 + 226 * t, q = a * Math.PI / 180; houndTuft(P, x + 1.6 + Math.cos(q) * r, y + 0.2 + Math.sin(q) * r, a + 16 - 26 * t + v(i * 0.08 + k * 0.2) * 7, l * (1.04 - 0.26 * t) * (0.86 + rnd(i, k) * 0.3), w, Ls[i % Ls.length], 20 - 26 * t); }
    for (const [dx, dy, d] of [[3.0, -3.4, 1]]) { P.t(x + dx - 1.2, y + dy + 1.2, x + dx + 1.4, y + dy + 1.4, x + dx + 1.9, y + dy - 2.0, 'a'); P.t(x + dx - 0.4, y + dy + 0.9, x + dx + 0.8, y + dy + 1.0, x + dx + 1.3, y + dy - 0.9, 'R', true); }
    // 下巴和一把短鬍子
    const jy = y + 2.5 + jaw * 2.2; for (const [dx, an, l, L] of [[1.2, 70, 2.8, 'r'], [0.1, 80, 3.0, 'y'], [-1.2, 94, 2.9, 'r'], [-2.5, 108, 2.4, 'y']]) houndTuft(P, x + dx, jy + 0.5, an, l, 0.75, L, 12);
    quad(P, [x - 4.0, y + 0.8], [x + 2.0, y + 0.6], [x + 1.8, jy + 0.2], [x - 3.8, jy + 0.2], 'K', true); if (jaw > 0.5) { P.e(x - 1.6, jy - 0.4, 2.3, 0.9, 'R', true); P.e(x - 1.9, jy - 0.7, 1.7, 0.6, 'r', true); }
    P.e(x - 1.2, jy + 0.5, 3.6, 1.15, 'a'); P.e(x - 1.8, jy + 0.35, 3.0, 0.8, 'h'); for (const [dx, h] of [[-3.9, 1.5], [-2.6, 0.7], [-1.5, 0.7], [-0.4, 0.8], [0.9, 1.3]]) P.t(x + dx - 0.42, jy + 0.1, x + dx + 0.42, jy + 0.1, x + dx, jy + 0.1 - h, 'w', true);
    // 臉
    P.e(x + 0.9, y - 1.2, 4.1, 3.5, 'a'); P.e(x + 2.6, y + 1.0, 2.4, 2.2, 'a'); P.curve(x + 1.4, y + 2.6, x + 3.9, y + 2.4, x + 3.8, y + 0.2, 0.5, 'y', true, 9); P.e(x + 2.5, y + 1.1, 0.65, 0.6, 'y', true);
    P.e(x - 1.8, y + 0.0, 2.7, 1.7, 'a'); for (const [dx, dy, rx] of [[-3.1, 1.1, 1.75], [-0.3, 1.25, 1.85]]) { P.e(x + dx, y + dy, rx, 1.2, 'h'); for (const [a, c] of [[-0.6, 0], [0.3, 0.35], [0.8, -0.15]]) P.d(x + dx + a, y + dy + c, 'h-', 0.36, 0.36); } P.l(x - 1.7, y + 0.4, x - 1.7, y + 1.7, 'K', 0.34, true);
    for (const [dx, h] of [[-4.0, 1.7], [-2.7, 0.7], [-1.5, 0.7], [-0.4, 0.7], [0.8, 1.6]]) P.t(x + dx - 0.46, y + 1.95, x + dx + 0.46, y + 1.95, x + dx, y + 1.95 + h, 'w', true);
    P.e(x - 3.0, y - 0.15, 1.65, 0.85, 'K'); P.d(x - 4.0, y + 0.0, 'o', 0.6, 0.5).d(x - 2.6, y + 0.0, 'o', 0.6, 0.5); P.d(x - 3.6, y - 0.7, 'R+', 0.9, 0.36);
    // 眼睛、一對往上竄的火眉毛
    for (const [dx, d] of [[-2.6, -1], [1.4, 1]]) { const ex = x + dx, ey = y - 1.95; if (shut) P.curve(ex - 1.2, ey, ex, ey + 0.8, ex + 1.2, ey - 0.1, 0.45, 'K', true, 7); else { P.e(ex, ey, 1.6, 1.2, 'K', true); P.e(ex - 0.05, ey + 0.1, 1.25, 0.9, 'c', true); P.r(ex - 0.45, ey - 0.6, 0.55, 1.5, 'o', true); P.d(ex - 0.95, ey - 0.45, 'e', 0.4, 0.4); P.l(ex - 1.5, ey - (d > 0 ? 0.35 : 1.25), ex + 1.5, ey - (d > 0 ? 1.25 : 0.35), 'K', 0.5, true); }
      houndTuft(P, ex - d * 0.8, ey - 1.35, d > 0 ? -38 : -142, 3.0 + v(0.15 + d * 0.1) * 0.25, 0.85, 'y', d > 0 ? -24 : 24); }
    // 獨角：一節一節往後彎
    const Q = [x - 0.7, y - 3.6, x - 2.6, y - 7.4, x + 0.6, y - 10.4]; tube(P, ...Q, 1.35, 0.35, 'Y', 18); for (const t of [0.14, 0.3, 0.46, 0.62, 0.78]) { const q = onQ(...Q, t), r = 1.35 - t * 1.0; P.l(q.x - q.nx * r, q.y - q.ny * r, q.x + q.nx * r, q.y + q.ny * r, 'k', 0.34, true); } P.e(x - 0.5, y - 3.3, 1.7, 0.75, 'y');
    // 別人家的銅鈴，用一條舊麻繩掛著
    const bx = x + 2.6, by = y + 7.0 + v(0.25) * 0.15; P.curve(x - 0.6, y + 5.2, x + 2.0, y + 6.6, x + 6.0, y + 4.4, 0.75, 'k', false, 14); for (let i = 0; i < 5; i++) P.d(x - 0.1 + i * 1.2, y + 5.3 + Math.sin(i / 4 * 3.1) * 0.5, 'h', 0.36, 0.5); P.e(bx, by, 1.75, 1.7, 'Y'); P.r(bx - 1.7, by + 0.15, 3.4, 0.5, 'k', true); P.e(bx, by + 1.0, 0.5, 0.45, 'o', true); P.l(bx, by + 1.0, bx, by + 1.7, 'o', 0.34, true); P.d(bx - 0.9, by - 0.9, 'w', 0.6, 0.5);
  };

  Object.assign(SIZE58, { ape245: 60, gloomkite245: 72, facemaster245: 66, oldclam245: 76, bonekeeper245: 66, moontoad245: 68, oldbear245: 74, nian245: 72 });
  if (MonArt.MAT43) Object.assign(MonArt.MAT43.fur || {}, { ape245: 1, oldbear245: 1, nian245: 1 });
  if (typeof MonFx43 !== 'undefined') { MonFx43.noHalo = MonFx43.noHalo || {}; for (const k of ['ape', 'gloomkite', 'facemaster', 'oldclam', 'bonekeeper', 'moontoad', 'oldbear', 'nian']) MonFx43.noHalo[k + '245'] = 1; }   // 跟別的首領一樣，背後不畫那一圈通用的光輪
  Object.assign(BOSS57.T, {
    whiteape: { s: 60, form: 'ape245', mouth: [208, 96], lunge: 0.6 }, gloomkite: { s: 72, form: 'gloomkite245', x: 240, foot: 150, top: 30, noShadow: true, mouth: [186, 58], lunge: 0.8 }, facemaster: { s: 66, form: 'facemaster245', x: 233, mouth: [228, 71], lunge: 0.6 }, oldclam: { s: 76, form: 'oldclam245', x: 246, foot: 176, noShadow: true, mouth: [174, 102], lunge: 0.2 },
    bonekeeper: { s: 66, form: 'bonekeeper245', mouth: [240, 85], lunge: 0.5 }, moontoad: { s: 70, form: 'moontoad245', mouth: [187, 94], lunge: 0.6 }, oldbear: { s: 74, form: 'oldbear245', x: 250, mouth: [186, 112], lunge: 0.6 }, nianbeast: { s: 72, form: 'nian245', x: 241, mouth: [189, 98], lunge: 0.7 },
  });
  BOSS57.ROOT.oldclam = 1; BOSS57.ROOT.oldbear = 1; BOSS57.AIR.gloomkite = 1;
})();
;
// ===== [v246fin] 沙漏最深處的四位：砂衛・昨日、砂衛・此刻、砂衛・來日、司歲 =====
// 用途：原本在 art-04 的造型照同樣的意境重畫（前三位是一身砂、一碰就散的虛影，司歲是崩裂的大沙漏），四個姿勢都自己畫
(function () {
  if (typeof MON_DRAW === 'undefined' || typeof SIZE58 === 'undefined' || !SIZE58.kit) return;
  const { posed, tube, onQ } = BOSS57.kit, { houndTuft, houndLimb } = BOSS57.kit2, { tf, quad, poseOf } = SIZE58.kit;
  const TW = Math.PI * 2, RD = Math.PI / 180, wv = (o, f) => (MonArt.LP == null ? (f ? 1 : -1) * Math.cos(o * TW) : MonArt.wv(o)), lp = (f) => (MonArt.LP == null ? f * 0.5 : MonArt.LP);
  const limbOn = (P, pts, L, D, m = 0.42) => { houndLimb(P, pts.map(([x, y, r]) => [x, y, r + m]), D); houndLimb(P, pts, L); };
  // 手：掌心加四根細長的手指，an 是手指朝哪邊（度）
  const hand = (P, x, y, an, L, len = 2.2, gap = 17) => { P.e(x, y, 1.0, 0.95, L); for (let i = 0; i < 4; i++) { const a = (an + (i - 1.5) * gap) * RD, l = len * (i === 0 || i === 3 ? 0.8 : 1); P.l(x + Math.cos(a) * 0.6, y + Math.sin(a) * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l, L, 0.46); } };
  // 垂下來的大袖子：布、兩道褶、袖口一道鑲邊
  const drape = (P, x0, y0, cx, cy, x1, y1, r0, r1, L, trim) => { tube(P, x0, y0, cx, cy, x1, y1, r0, r1, L, 14); for (const d of (P.k || 3) < 2 ? [-0.1] : [-0.45, 0.35]) P.fold(x0 + d * r0, y0 + 0.4, cx + d * (r0 + r1) / 2, cy, x1 + d * r1, y1 + r1 * 0.6, L, 0.28); if (trim) P.curve(x1 - r1 * 0.86, y1 + r1 * 0.45, x1, y1 + r1 * 1.25, x1 + r1 * 0.86, y1 + r1 * 0.45, 0.5, trim, true, 9); };
  // 一縷砂：從 (x0,y0) 散到 (x1,y1)，越遠越小，隨著時間一直走
  const grains = (P, x0, y0, x1, y1, n, amp, t, s = 0.9) => { for (let i = 0; i < n; i++) { const u = ((i / n + t) % 1 + 1) % 1, z = s * (1 - u) + 0.34, k = Math.sin(u * 5 + i * 1.9) * amp * u; P.d(x0 + (x1 - x0) * u + k, y0 + (y1 - y0) * u, i % 3 ? 'a' : 'y', z, z); } };
  const zig = (P, pts, L, w) => { for (let i = 0; i + 1 < pts.length; i++) P.l(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], L, w, true); };
  // 一段扁平的環（日晷、時輪），a0 到 a1 度；E 邊線、L 本體、T 受光的那一條
  const band = (P, cx, cy, R, w, a0, a1, E, L, T) => {
    const at = (a, r) => [cx + Math.cos(a * RD) * r, cy + Math.sin(a * RD) * r];
    for (const [q, c] of [[w + 0.4, E], [w, L]]) for (let a = a0; a <= a1; a += 2) P.e(...at(a, R), q, q, c, true);
    for (let a = a0; a <= a1; a += 2) { const u = Math.cos((a - 232) * RD); if (u > -0.1) P.e(...at(a, R + w * 0.62), 0.28, 0.28, T, true); else P.e(...at(a, R - w * 0.7), 0.28, 0.28, T, true); }
    for (const [a, s] of [[a0, -1], [a1, 1]]) { P.t(...at(a, R + w * 0.9), ...at(a, R - w * 0.2), ...at(a + s * (s > 0 ? 7 : 4), R + w * 0.9), L, true); }   // 斷口
  };

  // ---- 砂衛・昨日：褪了色的影子，背後一圈缺角的古日晷，胸口那面日晷的長針一直倒著走，袖口和下襬化成砂往上飄 ----
  const fist = (P, x, y, s) => { P.e(x, y, 2.7 * s, 2.55 * s, 'd', true); P.e(x + 0.3 * s, y, 2.4 * s, 2.35 * s, 'a'); for (const d of [-1.65, -0.55, 0.55, 1.6]) P.e(x - 1.9 * s, y + d * s, 1.15 * s, 0.66 * s, 'a'); for (const d of [-1.1, 0, 1.08]) P.l(x - 3.0 * s, y + d * s, x - 0.9 * s, y + d * s, 'd', 0.36, true); tube(P, x + 0.6 * s, y + 1.6 * s, x - 0.6 * s, y + 2.5 * s, x - 1.7 * s, y + 1.5 * s, 0.85 * s, 0.62 * s, 'a', 8); P.curve(x + 0.4 * s, y + 0.8 * s, x - 0.6 * s, y + 1.5 * s, x - 1.5 * s, y + 0.8 * s, 0.34, 'd', true, 7); P.curve(x - 2.0 * s, y - 2.1 * s, x - 0.2 * s, y - 2.8 * s, x + 1.5 * s, y - 1.8 * s, 0.4, 'y', true, 9); };
  MON_DRAW.fin_past = posed(function (P0, f, pose) {
    const { W, A, H, br: b0 } = poseOf(pose, f), P = A ? tf(P0, 13, 23, 1, -1.0, 0, -0.05) : H ? tf(P0, 13, 23, 1, 0.9, 0, 0.08) : P0, v = (k) => wv(k, f), t = lp(f), b = b0 * 0.7, s = v(0.2) * 0.5, op = H ? 0.8 : 0;
    const LO = (P0.k || 3) < 2, cx = 13.8, cy = 8.0 + b * 0.4; for (const [a0, a1, ox, oy] of [[168, 206, -0.5, 0.3], [214, 262, -0.1, 0], [300, 346, 0.3, -0.2], [355, 402, 0.6, 0.3]]) band(P, cx + ox * (1 + op * 2), cy + oy * (1 + op * 2), 8.9, 1.05, a0, a1, 'd', 'n', 'j');
    for (let i = 0; i < 24; i++) { const a = i * 15; if (((a > 166 && a < 264) || a > 300 || a < 42) && a !== 210) { const c = Math.cos(a * RD), q = Math.sin(a * RD), m = i % 6 === 0; P.l(cx + c * (m ? 7.9 : 8.3), cy + q * (m ? 7.9 : 8.3), cx + c * 9.3, cy + q * 9.3, m ? 'y' : 'd', m ? 0.7 : 0.36, true); } }
    for (const [x, y, q, z] of [[15.6, -2.2, 0.1, 1.1], [18.2, -1.0, 0.4, 0.8], [2.6, 12.0, 0.6, 0.9]]) { const u = y + v(q) * 0.5 - op; quad(P, [x - z, u - z * 0.5], [x + z * 0.5, u - z], [x + z, u + z * 0.4], [x - z * 0.3, u + z], 'd', true); quad(P, [x - z * 0.7, u - z * 0.3], [x + z * 0.4, u - z * 0.7], [x + z * 0.6, u + z * 0.2], [x - z * 0.2, u + z * 0.6], 'n', true); P.l(x - z * 0.6, u - z * 0.3, x + z * 0.3, u - z * 0.7, 'j', 0.34, true); }   // 掉下來的碎塊
    grains(P, 18.4, 21.0, 24.4, 9.0, 11, 1.1, t, 1.0); grains(P, 20.6, 17.0, 22.6, 4.8, 8, 0.9, t + 0.4, 0.8);
    // 背後垂下來的長紗
    const hx = 11.0 + (A ? -0.6 : 0), hy = (A ? 6.8 : W ? 5.8 : 6.3) + b; tube(P, hx + 2.8, hy + 1.2, 18.6, 10.6, 17.8 + s, 19.6, 2.0, 2.7, 'm', 16); for (const d of LO ? [0.3] : [-1.1, 0.1, 1.3]) P.fold(hx + 3.2 + d * 0.5, hy + 1.6, 18.2 + d * 0.9, 11.0, 17.6 + d * 1.2 + s, 20.6, 'm', 0.3);
    // 破成一條一條的下襬
    for (let i = 0; i < 8; i++) { const x = 6.4 + i * 1.75; P.t(x - 1.25, 20.2, x + 1.25, 20.2, x + 0.3 + v(i * 0.13) * 0.5, 22.9 + (i * 5 % 3) * 0.55, i > 5 ? 'm' : i % 3 === 1 ? 'm' : 'k'); }
    quad(P, [9.0, 10.4 + b], [15.4, 10.4 + b], [17.0 + s * 0.6, 21.0], [6.0 + s * 0.4, 21.0], 'k'); quad(P, [14.0, 10.8 + b], [15.4, 10.4 + b], [17.0 + s * 0.6, 21.0], [14.8 + s * 0.6, 21.0], 'm'); P.e(9.6, 11.6 + b, 1.9, 1.7, 'k').e(14.6, 11.6 + b, 1.9, 1.7, 'm');
    for (const [x0, x1] of LO ? [[9.2, 7.9], [14.6, 15.6]] : [[8.8, 7.2], [9.6, 8.7], [14.0, 14.8], [14.8, 16.2]]) P.fold(x0, 13.0 + b, (x0 + x1) / 2 - 0.2, 17.0, x1 + s * 0.5, 21.6, x0 > 14.4 ? 'm' : 'k', 0.3); quad(P, [10.6, 11.0 + b], [13.0, 11.0 + b], [13.6 + s * 0.5, 21.8], [9.9 + s * 0.5, 21.8], 'w'); for (const x of [10.5, 13.1]) P.l(x, 11.0 + b, x + (x < 12 ? -0.6 : 0.6) + s * 0.5, 21.8, 'b', 0.5, true); for (const d of LO ? [] : [-0.5, 0.5]) P.fold(11.8 + d, 18.0, 11.8 + d * 1.2, 19.6, 11.8 + d * 1.5 + s * 0.5, 21.8, 'w', 0.26);
    for (let i = 0; i < 15; i++) { const x = 6.8 + (i * 37 % 100) / 9.6, y = 22.4 - (i * 53 % 100) / 100 * (1.2 + (x - 6.8) * 0.36); P.d(x + s * 0.5, y, i % 3 ? 'a' : 'y', 0.5, 0.5); }   // 布裡頭已經散成砂的地方
    // 後面那隻袖子
    limbOn(P, [[14.8, 11.8 + b, 1.7], [18.0, 14.2 + b, 1.7], [19.6, 15.6 + b, 1.5]], 'm', 'd'); drape(P, 18.8, 15.2 + b, 20.4, 17.0, 20.2 + s, 19.0, 1.4, 1.9, 'm', 'y');
    // 胸口的日晷：石盤、一圈刻度、倒著走的長針
    const dx = 11.6, dy = 14.7 + b; for (const d of [-1, 1]) P.curve(dx + d * 2.5, 10.8 + b, dx + d * 3.3, 12.2 + b, dx + d * 2.5, dy - 1.6, 0.4, 'y', true, 8); P.e(dx, dy, 3.75, 3.65, 'd', true).e(dx, dy, 3.4, 3.3, 'a').e(dx, dy, 2.75, 2.65, 'd', true).e(dx, dy, 2.5, 2.4, 'h', true); P.curve(dx - 1.9, dy + 1.4, dx, dy + 2.8, dx + 2.0, dy + 0.9, 0.42, 'k', true, 9);
    for (let i = 0; i < 12; i++) { const a = i * 30 * RD, r = i % 3 ? 2.0 : 1.6; P.l(dx + Math.cos(a) * r, dy + Math.sin(a) * r * 0.97, dx + Math.cos(a) * 2.35, dy + Math.sin(a) * 2.25, i % 3 ? 'b' : 'e', 0.34, true); } const h1 = MonArt.LP == null ? Math.PI * 1.15 + f * 0.5 : Math.PI - TW * MonArt.LP, h2 = -1.9 + v(0) * 0.25 + (H ? 1.4 : 0); P.l(dx, dy, dx + Math.cos(h2) * 1.2, dy + Math.sin(h2) * 1.2, 'e', 0.5, true).l(dx, dy, dx + Math.cos(h1) * 2.0, dy + Math.sin(h1) * 2.0, 'r', 0.6, true); P.d(dx - 0.3, dy - 0.3, 'y', 0.6, 0.6); if (H) zig(P, [[dx + 1.8, dy - 2.2], [dx + 0.7, dy - 1.2], [dx + 1.1, dy - 0.2], [dx + 0.2, dy + 1.2]], 'e', 0.4);
    if (W) for (let i = 0; i < 8; i++) { const a = i * TW / 8 + 0.2; P.l(dx + Math.cos(a) * 4.1, dy + Math.sin(a) * 4.0, dx + Math.cos(a) * 5.1, dy + Math.sin(a) * 5.0, 'y', 0.4, true); }
    // 頭垂著，披著紗，臉是一張白的面具，眼睛底下一直流著砂
    tube(P, hx + 1.2, hy - 2.6, hx + 4.8, hy - 4.2, hx + 6.0, hy - 0.6, 1.9, 0.5, 'k', 12); P.fold(hx + 1.6, hy - 3.2, hx + 4.4, hy - 3.8, hx + 5.6, hy - 1.4, 'k', 0.28); P.e(hx + 0.9, hy + 0.3, 3.75, 4.0, 'k'); P.fold(hx + 3.0, hy - 2.4, hx + 3.6, hy + 0.4, hx + 3.4, hy + 3.4, 'k', 0.3); P.fold(hx + 2.0, hy - 3.0, hx + 2.5, hy - 1.6, hx + 2.6, hy - 0.2, 'k', 0.28);
    P.e(hx - 0.7, hy + 1.1, 2.85, 3.35, 'e', true); P.e(hx - 0.9, hy + 1.2, 2.4, 2.8, 'h'); P.t(hx - 2.4, hy + 3.0, hx + 0.6, hy + 3.0, hx - 1.1, hy + 4.6, 'h'); P.curve(hx - 3.2, hy + 2.6, hx - 2.2, hy - 4.2, hx + 2.3, hy + 1.2, 0.5, 'y', true, 18); P.l(hx - 1.0, hy - 1.2, hx - 1.0, hy - 0.3, 'r', 0.5, true);
    for (const d of [-1.15, 1.05]) { const ex = hx - 1.0 + d; if (H) P.e(ex, hy + 1.2, 0.72, 0.8, 'e', true); else P.curve(ex - 0.85, hy + 0.8, ex, hy + 1.95, ex + 0.85, hy + 0.8, 0.55, 'e', true, 8); P.l(ex, hy + 1.9, ex, hy + 2.9 + v(d * 0.2) * 0.2, 'a', 0.38, true); } P.l(hx - 1.4, hy + 3.3, hx - 0.7, hy + 3.3, 'd', 0.34, true); grains(P, hx - 1.9, hy + 3.9, hx - 2.1, hy + 7.0, 4, 0.2, t, 0.4);
    // 前面那隻手
    if (A) {
      limbOn(P, [[9.4, 11.8 + b, 1.9], [5.8, 12.4, 2.0], [2.6, 12.4, 2.2]], 'k', 'd'); P.fold(9.2, 11.4 + b, 5.8, 11.6, 2.4, 11.4, 'k', 0.28); P.fold(9.4, 12.6 + b, 5.8, 13.2, 2.4, 13.4, 'k', 0.28); P.e(1.2, 12.4, 1.0, 1.9, 'e', true); P.l(1.9, 10.6, 1.9, 14.2, 'y', 0.5, true); tube(P, 1.6, 12.4, 0.6, 12.5, -0.4, 12.4, 1.2, 1.6, 'a', 6); fist(P, -1.6, 12.4, 1.0);
      for (const [y0, c, y1, x] of [[9.0, 8.4, 8.8, 7.0], [16.0, 16.8, 16.6, 6.2]]) P.curve(-3.0, y0, 1.0, c, x, y1, 0.4, 'y', true, 12); for (const [x, y, z] of [[1.4, 8.6, 0.8], [3.8, 16.6, 0.8], [-0.6, 7.8, 0.6], [-1.4, 17.2, 0.7], [5.4, 9.0, 0.5], [0.8, 18.2, 0.5]]) P.d(x, y, 'a', z, z);
    } else if (W) { limbOn(P, [[9.4, 11.8 + b, 1.9], [4.8, 12.0, 1.9], [2.2, 9.2, 1.7]], 'k', 'd'); P.fold(9.2, 11.4 + b, 5.0, 11.6, 2.4, 9.4, 'k', 0.28); drape(P, 4.2, 12.2, 3.2, 14.8, 3.4 + s, 17.2, 1.5, 2.1, 'k', 'y'); P.e(1.7, 7.9, 1.6, 0.9, 'e', true); tube(P, 1.6, 7.8, 1.5, 7.0, 1.5, 6.4, 1.1, 1.3, 'a', 5); fist(P, 1.5, 4.4, 1.08); grains(P, 6.6, 8.8, 4.0, 2.6, 6, 0.8, t, 0.5); grains(P, -3.0, 11.0, -1.4, 3.6, 8, 1.0, t + 0.3, 0.6); }
    else { drape(P, 4.8, 15.0 + b, 3.6, 17.2, 3.8 + s, 19.6, 1.5, 2.1, 'k', 'y'); limbOn(P, [[9.4, 11.8 + b, 1.9], [6.0, 14.4 + b, 1.9], [3.4, 14.2 + b, 1.5]], 'k', 'd'); P.fold(9.0, 11.6 + b, 6.2, 13.8 + b, 3.4, 13.8 + b, 'k', 0.28); P.fold(9.2, 13.0 + b, 6.4, 15.2 + b, 3.6, 15.0 + b, 'k', 0.28); P.e(2.2, 14.1 + b, 0.7, 1.2, 'e', true); hand(P, 1.5, 13.8 + b, 200, 'h', 2.3); P.e(1.1, 12.9 + b, 1.3, 0.7, 'a', true); grains(P, 0.8, 12.4 + b, 3.2, 2.0, 9, 1.1, t, 0.8); }
  });

  // ---- 砂衛・此刻：灰藍色的影子低著頭，兩隻手死死捧著一圈裂開的時刻環，環裡那支鐘擺不准動，光還是從指縫漏下來 ----
  // 時刻環：一圈金，裡面是暗的，裂縫透著光
  const nowRing = (P, x, y, r, glow) => {
    P.e(x, y, r + 0.45, r + 0.45, 'g', true).e(x, y, r, r, 'y'); P.e(x, y, r - 0.95, r - 0.95, 'g', true).e(x, y, r - 1.2, r - 1.2, 'd', true); for (let i = 0; i < 12; i++) { const a = i * TW / 12; P.l(x + Math.cos(a) * (r - 0.75), y + Math.sin(a) * (r - 0.75), x + Math.cos(a) * (r - 0.1), y + Math.sin(a) * (r - 0.1), i % 3 ? 'g' : 'e', 0.36, true); } for (const [a, l] of [[0.9, 1.3], [2.5, 1.0], [4.4, 1.2]]) P.d(x + Math.cos(a) * l, y + Math.sin(a) * l, 'c', 0.36, 0.36);
    for (const a of [-0.7, 2.2, 3.7]) { const c = Math.cos(a), q = Math.sin(a); P.l(x + c * (r - 1.2), y + q * (r - 1.2), x + c * (r - 0.4) - q * 0.3, y + q * (r - 0.4) + c * 0.3, 'h', 0.4, true).l(x + c * (r - 0.4) - q * 0.3, y + q * (r - 0.4) + c * 0.3, x + c * (r + 0.5), y + q * (r + 0.5), 'e', 0.36, true); if (glow) P.l(x + c * (r + 0.9), y + q * (r + 0.9), x + c * (r + 2.0), y + q * (r + 2.0), 'y', 0.4, true); }
  };
  const bob = (P, x, y, r) => { P.e(x, y, r + 0.35, r + 0.35, 'g', true).e(x, y, r, r, 'y'); P.e(x, y, r * 0.5, r * 0.5, 'g', true); P.e(x - r * 0.35, y - r * 0.4, r * 0.3, r * 0.26, 'h', true); };
  MON_DRAW.fin_now = posed(function (P0, f, pose) {
    const { W, A, H, br: b0 } = poseOf(pose, f), P = A ? tf(P0, 13, 23, 1, -0.6, 0, -0.05) : H ? tf(P0, 13, 23, 1, 0.9, 0, 0.08) : P0, v = (k) => wv(k, f), b = b0 * 0.7, s = v(0.2) * 0.5;
    for (const [x, y, n] of [[3.0, 2.6, 2.0], [6.0, 5.0, 1.5], [20.0, 2.4, 1.8], [22.6, 8.0, 2.0], [17.6, -1.4, 1.5], [0.8, 8.6, 1.6], [23.0, 15.4, 1.5], [9.0, -2.2, 1.6]]) { P0.l(x, y - n, x, y, 'c', 0.34, true); P0.e(x, y + 0.2, 0.5, 0.56, 'w', true); }   // 停在半空的雨
    // 背後披著的長紗、往下散成霧的袍角
    for (let i = 0; i < 8; i++) { const x = 6.6 + i * 1.7; P.t(x - 1.25, 20.0, x + 1.25, 20.0, x + 0.2 + v(i * 0.13) * 0.5, 22.9 + (i * 5 % 3) * 0.5, i % 3 === 1 ? 'b' : 'a'); }
    tube(P, 14.4, 7.0 + b, 19.8, 9.6, 19.4 + s, 18.4, 2.0, 2.7, 'b', 18); for (const d of [-1.0, 0.2, 1.3]) P.fold(15.0 + d * 0.5, 7.6 + b, 19.6 + d * 0.8, 10.4, 19.2 + d + s, 19.6, 'b', 0.3); P.t(17.4 + s, 19.6, 21.8 + s, 19.6, 20.6 + s, 22.6, 'b').t(16.6 + s, 20.0, 19.2 + s, 20.0, 17.6 + s, 22.8, 'b');
    quad(P, [9.0, 10.2 + b], [15.8, 10.2 + b], [17.8 + s, 20.8], [6.2 + s, 20.8], 'a'); P.e(9.6, 11.4 + b, 2.0, 1.8, 'a').e(15.0, 11.4 + b, 2.0, 1.8, 'a'); quad(P, [14.2, 10.6 + b], [15.8, 10.2 + b], [17.8 + s, 20.8], [15.4 + s, 20.8], 'b');
    for (const [x0, x1] of [[9.0, 7.4], [10.0, 9.2], [11.2, 11.0], [12.6, 13.0], [14.0, 14.8]]) P.fold(x0, 15.4 + b, (x0 + x1) / 2 - 0.1, 18.2, x1 + s, 21.4, 'a', 0.3); P.curve(9.6, 10.4 + b, 11.6, 12.8 + b, 14.8, 10.2 + b, 0.9, 'c', false, 12); for (let i = 0; i < 6; i++) P.curve(6.8 + i * 1.8 + s, 20.0, 7.7 + i * 1.8 + s, 19.1, 8.6 + i * 1.8 + s, 20.0, 0.34, 'c', true, 6);
    const rx = A ? 5.6 : W ? 4.4 : 8.6, ry = A ? 11.6 : W ? 7.0 : 14.4 + b * 1.2 + v(0.05) * 0.2, R = 3.4;
    // 後面那隻手從右邊繞過來
    limbOn(P, [[15.0, 11.4 + b, 1.9], [A || W ? 13.0 : 16.4, (A ? 13.4 : W ? 11.4 : 15.0) + b, 1.9], [rx + 4.4, ry + 1.6, 1.8]], 'a', 'd'); P.fold(15.2, 11.6 + b, (A || W ? 13.2 : 16.8), (A ? 13.6 : W ? 11.6 : 15.4) + b, rx + 4.8, ry + 2.2, 'a', 0.28); P.e(rx + 3.9, ry + 1.7, 1.0, 1.5, 'd', true);
    // 低著的頭：兜帽、閉著的眼睛、一滴不肯掉下來的淚
    const hx = 11.0 + (A ? -0.2 : 0), hy = (A ? 6.4 : W ? 7.2 : 6.4) + b; P.e(hx + 0.9, hy - 0.2, 3.9, 4.0, 'b'); P.t(hx - 0.8, hy - 3.1, hx + 3.8, hy - 2.4, hx + 4.2, hy - 5.6, 'b'); P.fold(hx + 3.6, hy - 4.4, hx + 3.0, hy - 1.8, hx + 3.8, hy + 2.2, 'b', 0.3); P.fold(hx + 2.2, hy - 3.6, hx + 1.8, hy - 2.4, hx + 2.6, hy - 1.0, 'b', 0.28);
    P.e(hx - 0.6, hy + 0.8, 2.95, 3.35, 'd', true); P.e(hx - 0.8, hy + 1.1, 2.45, 2.85, 'w'); P.t(hx - 2.2, hy + 3.0, hx + 0.6, hy + 3.0, hx - 0.9, hy + 4.3, 'w'); P.curve(hx - 3.1, hy + 2.2, hx - 2.5, hy - 3.8, hx + 2.3, hy + 1.0, 0.8, 'a', false, 16); P.curve(hx + 1.8, hy + 0.2, hx + 2.4, hy + 2.6, hx + 1.6, hy + 4.6, 0.6, 'c', false, 10);
    for (const d of [-1.15, 1.05]) { const ex = hx - 0.9 + d; if (H) P.e(ex, hy + 1.3, 0.72, 0.7, 'd', true); else P.curve(ex - 0.85, hy + 0.9, ex, hy + 2.0, ex + 0.85, hy + 0.9, 0.55, 'd', true, 8); } P.l(hx - 1.3, hy + 3.2, hx - 0.5, hy + 3.2, 'b', 0.34, true); P.l(hx - 2.05, hy + 2.1, hx - 2.05, hy + 2.9, 'h', 0.5, true); P.d(hx - 1.1, hy - 0.5, 'y', 0.5, 0.5);
    // 前面那隻手、大袖子垂下來
    const ex = A ? 6.8 : W ? 5.4 : 5.0, ey = (A ? 14.4 : W ? 12.6 : 13.2) + b; drape(P, ex - 0.2, ey + 1.0, ex - 1.6, ey + 3.4, ex - 1.9 + s, ey + 5.6, 1.5, 2.1, 'a', 'c'); limbOn(P, [[9.6, 11.4 + b, 1.9], [ex, ey, 1.9], [rx - 2.4, ry + 2.2, 1.6]], 'a', 'd'); P.fold(9.2, 11.2 + b, ex + 0.4, ey - 0.8, rx - 2.2, ry + 1.6, 'a', 0.28);
    nowRing(P, rx, ry, R, W || A);
    const sw = H ? 1.5 : v(0) * 0.25; if (A) {   // 鐘擺甩出去
      for (let i = 0; i < 9; i++) { const q = onQ(rx - 1.0, ry + 1.6, 0.6, ry + 5.2, -2.4, ry + 2.6, i / 8); P.e(q.x, q.y, 0.5, 0.5, i % 2 ? 'g' : 'y', true); } bob(P, -3.0, ry + 1.8, 2.0); P.curve(3.4, ry - 8.0, -3.4, ry - 7.4, -5.0, ry - 1.6, 0.44, 'y', true, 16); P.curve(3.6, ry - 6.6, -2.2, ry - 6.2, -3.8, ry - 1.4, 0.34, 'h', true, 14); for (const [x, y] of [[-5.0, ry + 4.8], [-3.4, ry + 5.6], [-1.0, ry - 8.2]]) P.d(x, y, 'h', 0.6, 0.6);
    } else { P.l(rx, ry - R + 0.8, rx + sw, ry + R + 0.6, 'g', 0.7, true).l(rx - 0.1, ry - R + 0.8, rx - 0.1 + sw, ry + R + 0.6, 'y', 0.36, true); P.e(rx, ry - R + 0.6, 0.66, 0.6, 'h', true); bob(P, rx + sw, ry + R + 1.5, 1.5); }
    hand(P, rx + 3.0, ry + 2.0, 196, 'w', 2.0, 20); hand(P, rx - 2.7, ry + 2.4, -6, 'w', 2.0, 20);
    if (!A) for (const [dx, dy, L] of [[-1.9, 5.0, 'y'], [-2.2, 6.6, 'h'], [2.0, 5.6, 'y'], [1.7, 7.4, 'y']]) P.d(rx + dx, ry + dy + v(dy * 0.1) * 0.4, L, 0.5, 0.7);   // 從指縫漏下去的光
  });

  // ---- 砂衛・來日：砂丘一層一層越堆越高，丘頂升起一個兜帽裡只有半張臉的影子，兩隻手伸向頭上那顆永遠差一點的星 ----
  // 一根砂做的荊棘
  const thorn = (P, x0, y0, cx, cy, x1, y1, w) => { tube(P, x0, y0, cx, cy, x1, y1, w + 0.35, 0.3, 'd', 16); tube(P, x0, y0, cx, cy, x1, y1, w, 0.12, 'a', 16); P.curve(x0 - 0.2, y0 - 0.3, cx - 0.2, cy - 0.3, x1, y1, 0.34, 'y', true, 14); for (const t of [0.35, 0.58, 0.78]) { const q = onQ(x0, y0, cx, cy, x1, y1, t), d = t === 0.58 ? 1 : -1; P.t(q.x - q.tx * 0.6, q.y - q.ty * 0.6, q.x + q.tx * 0.6, q.y + q.ty * 0.6, q.x + q.nx * d * (1.9 - t) + q.tx * 0.8, q.y + q.ny * d * (1.9 - t) + q.ty * 0.8, 'b'); } };
  const star4 = (P, x, y, r, big) => { for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const l = dx ? r * 0.8 : r; P.t(x - dy * 0.75 - dx * 0.2, y + dx * 0.75 - dy * 0.2, x + dy * 0.75 - dx * 0.2, y - dx * 0.75 - dy * 0.2, x + dx * l, y + dy * l, 'y', true); } P.e(x, y, 0.95, 0.95, 'w', true); if (big) for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.l(x + dx * 1.1, y + dy * 1.1, x + dx * 1.9, y + dy * 1.9, 'y', 0.4, true); };
  MON_DRAW.fin_next = posed(function (P0, f, pose) {
    const { W, A, H, br: b0 } = poseOf(pose, f), P = P0, v = (k) => wv(k, f), t = lp(f), b = b0 * 0.6, s = v(0.2) * 0.5, lean = A ? -1.4 : H ? 1.1 : 0, up = W ? -0.8 : A ? 0.8 : 0;
    const X = (x, y) => x + lean * (20 - y) / 12, hy = 8.2 + b + up, hx = X(12, 8.2);
    if (A) for (const q of [[7.4, 19.6, 4.0, 14.6, 2.6, 8.8, 1.3], [5.0, 21.0, -0.4, 17.8, -3.8, 10.8, 1.5]]) thorn(P, ...q);
    // 砂丘：左邊受光、右邊背光，中間一道彎彎的稜線，一圈一圈的砂紋一直往上爬
    const TOP = 13.2, hw = (y) => 2.2 + 9.0 * Math.pow(Math.max(0, (y - TOP) / 9.4), 1.2), rim = (y) => 12.4 + 1.6 * Math.sin((y - TOP) * 0.62) + (y - TOP) * 0.34;
    for (const [dx, L, k] of [[0.5, 'd', 0.5], [0, 'a', 0]]) for (let y = TOP; y < 22.8; y += 0.3) P.l(12 - hw(y) - k, y + dx, 12 + hw(y) * 1.02 + k, y + dx, L, 0.5, true);
    for (let y = TOP; y < 22.8; y += 0.3) { const x0 = 12 - hw(y), xr = rim(y), x1 = 12 + hw(y) * 1.02; P.l(x0, y, xr, y, 'a', 0.5); P.l(xr, y, x1, y, 'b', 0.5); P.l(xr - 0.9, y, xr - 0.1, y, 'c', 0.5, true); }
    for (let i = 0; i < 6; i++) { const u = 1 - (i / 6 + t) % 1, y = TOP + 0.6 + u * 8.6, w = hw(y), xr = rim(y), n = 0.5 + u * 0.7; P.curve(12 - w * 0.86, y - 0.3, (12 - w * 0.86 + xr) / 2, y + n + 0.5, xr - 0.9, y - 0.2, 0.36, 'b', true, 14); P.curve(12 - w * 0.8, y - 0.7, (12 - w * 0.8 + xr) / 2, y + n, xr - 1.1, y - 0.6, 0.32, 'c', true, 14); P.curve(xr + 0.6, y + 0.1, (xr + 12 + w * 0.8) / 2, y + n + 0.5, 12 + w * 0.86, y - 0.3, 0.34, 'd', true, 12); }
    for (const [x, y, rx, ry, L, d] of [[18.6, 22.0, 5.0, 1.7, 'b', 1], [4.6, 22.2, 4.8, 1.6, 'a', -1]]) { P.e(x, y + 0.3, rx + 0.2, ry, 'd', true); P.e(x, y, rx, ry, L); P.curve(x - rx * 0.8, y + 0.2, x - rx * 0.1, y - ry * 1.3, x + rx * 0.85, y + 0.1, 0.4, L + '+', true, 12); houndTuft(P, x + d * rx * 0.7, y + 0.1, d > 0 ? 4 + v(0.2) * 4 : 176 - v(0.4) * 4, 2.6, 0.9, L, d > 0 ? -16 : 16); }
    grains(P, 16.6, 16.6, 24.8, 9.8, 12, 1.0, t, 0.9); grains(P, 14.6, 14.6, 21.4, 8.6, 6, 0.6, t + 0.5, 0.6);
    // 舉起來的兩隻手：斜斜往上伸，袖子滑到手肘，袖角在風裡飄
    for (const d of [1, -1]) {
      const L = d < 0 ? 'a' : 'b', fr = A && d < 0, sx = X(12 + d * 1.9, 11.4), sy = 11.9 + b, ex = X(12 + d * 6.0, 10), ey = (fr ? 11.0 : 9.8) + b + up, wx = fr ? 3.4 : X(12 + d * 7.0, 5), wy = (fr ? 7.8 : 5.0) + b + up + v(d * 0.15) * 0.3, tx = ex + d * 2.6 + s, ty = ey + 5.4;
      P.t(wx + d * 0.6, wy + 0.8, ex - d * 2.6, ey + 1.0, tx, ty, 'd', true); P.t(wx + d * 0.4, wy + 1.0, ex - d * 2.2, ey + 0.8, tx - d * 0.3, ty - 0.5, L); P.t(ex - d * 2.8, ey + 0.8, ex + d * 1.2, ey + 1.2, ex - d * 0.6 + s, ey + 4.4, L); for (const q of [0.2, 0.55]) P.fold(wx + d * 0.2, wy + 2.2, ex + d * (1.4 - q * 2), ey + 1.2, ex + d * (2.0 - q * 3.4) + s, ey + 4.4 - q, L, 0.28); zig(P, [[tx, ty - 0.2], [ex + d * 0.8 + s, ey + 2.9], [ex - d * 0.6 + s, ey + 4.3], [ex - d * 1.9, ey + 2.2]], 'y', 0.46);
      limbOn(P, [[sx, sy, 1.7], [ex, ey, 1.6], [(ex * 0.4 + wx * 0.6), (ey * 0.4 + wy * 0.6), 1.35]], L, 'd'); const mx = ex * 0.25 + wx * 0.75, my = ey * 0.25 + wy * 0.75; P.e(mx, my, 1.15, 0.75, 'e', true); tube(P, mx, my, (mx + wx) / 2, (my + wy) / 2, wx, wy, 0.72, 0.6, 'w', 6); hand(P, wx - d * 0.3, wy - 0.7, fr ? 196 : -90 - d * 26, 'w', 2.5, 20);
    }
    // 身子從丘頂拉起來：領口、前襟
    tube(P, 12, 15.2, X(12, 13), 13.6, X(12, 11), 11.4 + b, 2.8, 2.3, 'a', 10); quad(P, [X(10.6, 11), 11.2 + b], [X(13.0, 11), 11.2 + b], [13.1, 15.6], [10.5, 15.6], 'w'); for (const d of [-1, 1]) P.l(X(12 + d * 1.5, 11), 11.4 + b, 11.9 + d * 1.6, 15.5, 'b', 0.5, true); P.fold(X(11.8, 12), 12.4 + b, 11.9, 14, 11.8, 15.6, 'w', 0.26);
    // 兜帽裡只有左半張臉，右半張還沒有到，只有幾粒砂先到
    P.e(hx + 0.4, hy, 3.7, 3.9, 'a'); tube(P, hx + 0.8, hy - 2.9, hx + 3.8, hy - 4.7, hx + 5.4, hy - 2.4, 1.6, 0.4, 'a', 12); P.fold(hx + 2.6, hy - 2.6, hx + 3.4, hy, hx + 3.0, hy + 2.8, 'a', 0.3); P.fold(hx + 1.4, hy - 3.4, hx + 3.4, hy - 4.0, hx + 4.8, hy - 2.6, 'a', 0.28); P.e(hx - 0.3, hy + 0.7, 3.0, 3.4, 'y', true).e(hx - 0.2, hy + 0.8, 2.6, 3.05, 'd', true).e(hx + 0.4, hy + 0.9, 2.0, 2.7, 'e', true);
    for (let i = 0; i < 16; i++) { const y = -2.7 + i * 0.36, w = 2.3 * Math.sqrt(Math.max(0, 1 - y * y / 7.6)), cut = [0.5, 0.9, 0.4, 0.1, 0.7, 1.1, 0.5, 0.0, 0.3, 0.8, 0.2, -0.2, 0.4, 0.1, -0.3, 0.0][i]; P.l(hx - 0.4 - w, hy + 0.9 + y, hx + cut - 0.1, hy + 0.9 + y, 'w', 0.46, true); if (i > 7) P.l(hx - 0.4 - w, hy + 0.9 + y, hx - 0.4 - w + 0.6, hy + 0.9 + y, 'k', 0.46, true); }
    for (let i = 0; i < 15; i++) { const q = (i * 37 % 100) / 100, r = (i * 61 % 100) / 100, y = -2.2 + r * 4.6, x = 0.7 + q * 1.5 * Math.sqrt(Math.max(0, 1 - y * y / 7)); P.d(hx + x + v(q) * 0.15, hy + 0.9 + y, i % 3 ? 'w' : 'y', q < 0.5 ? 0.5 : 0.36, 0.36); }
    if (H) P.curve(hx - 2.2, hy + 0.5, hx - 1.3, hy + 1.3, hx - 0.4, hy + 0.5, 0.5, 'e', true, 7); else { P.e(hx - 1.2, hy + 0.7, 0.95, 0.62, 'e', true); P.d(hx - 1.5, hy + 0.5, 'y', 0.5, 0.42); P.curve(hx - 2.3, hy - 0.5, hx - 1.2, hy - 1.0, hx - 0.2, hy - 0.4, 0.34, 'b', true, 7); } P.l(hx - 1.5, hy + 2.5, hx - 0.5, hy + 2.5, 'b', 0.36, true);
    // 頭上那顆星，底下的光絲斷在半空
    const sy = -0.4 - v(0.3) * 0.3; star4(P, 12, sy, W ? 3.6 : 2.9, W || A); for (const [y, n] of [[sy + 3.5, 0.5]]) if (y < hy - 4.4) P.l(12, y, 12, y + n, 'y', 0.36, true);
    if (A) for (const q of [[2.8, 21.8, -4.6, 21.2, -7.4, 15.6, 1.4], [1.6, 22.8, -6.0, 24.0, -8.6, 20.6, 1.1]]) thorn(P, ...q); else if (W) for (const q of [[3.6, 21.6, 0.6, 19.6, 0.2, 16.4, 1.0], [6.0, 20.4, 3.8, 17.4, 4.2, 14.6, 0.9]]) thorn(P, ...q);
  });

  // ---- 司歲：沙漏的守護靈，崩裂的大沙漏就是牠的身體；半張破掉的白面具，斷了一角的冠，撕裂的斗篷裡看得到星星，手上拿著一支拆下來的時針 ----
  // 一片飛散的琉璃
  const glass = (P, x, y, r, a) => { const p = (q, k) => [x + Math.cos(a + q) * r * k, y + Math.sin(a + q) * r * k]; P.t(...p(0, 1.2), ...p(2.2, 0.9), ...p(4.0, 0.8), 'c'); P.l(...p(0, 1.0), ...p(2.2, 0.7), 'w', 0.34, true); };
  // 時針：(x0,y0) 是尾端，(x1,y1) 是針尖
  const needle = (P, x0, y0, x1, y1, lit) => {
    const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l, at = (d, n) => [x0 + ux * d - uy * n, y0 + uy * d + ux * n], e = l - 7.4;
    P.l(x0, y0, ...at(e + 0.5, 0), 'e', 1.5, true).l(x0, y0, ...at(e + 0.5, 0), 'm', 0.86); P.e(...at(0.6, 0), 1.25, 1.25, 'e', true).e(...at(0.6, 0), 0.9, 0.9, 'm').e(...at(0.6, 0), 0.4, 0.4, 'r', true);
    P.e(...at(e + 0.6, 0), 1.9, 1.9, 'e', true).e(...at(e + 0.6, 0), 1.5, 1.5, 'm').e(...at(e + 0.6, 0), 0.75, 0.75, lit ? 'w' : 'e', true); P.t(...at(e + 1.6, 1.7), ...at(e + 1.6, -1.7), ...at(l + 0.5, 0), 'e', true).t(...at(e + 2.0, 1.25), ...at(e + 2.0, -1.25), ...at(l - 0.3, 0), 'm'); for (const d of [-1, 1]) P.t(...at(e + 2.2, d * 0.9), ...at(e + 3.8, d * 0.5), ...at(e + 1.3, d * 2.5), 'm'); P.l(...at(e + 2.4, 0), ...at(l - 1.0, 0), lit ? 'w' : 'y', 0.5, true);
  };
  MON_DRAW.fin_keeper = posed(function (P0, f, pose) {
    const { W, A, H, br: b0 } = poseOf(pose, f), P = A ? tf(P0, 12.5, 23, 1, -0.8, 0, -0.04) : H ? tf(P0, 12.5, 23, 1, 0.9, 0, 0.07) : P0, v = (k) => wv(k, f), t = lp(f), b = b0 * 0.7, sp = v(0.1) * 0.7 + (W ? 1.0 : A ? 1.4 : 0), o = H ? 0.7 : 0.25 + v(0.5) * 0.15;
    // 背後那圈時輪，正上方斷開，接不回去
    const rx = 13.0, ry = 9.4 + b * 0.4; for (const [a0, a1, dx, dy] of [[170, 222, 0, 0], [314, 346, 0.1, -0.5], [354, 388, 0.5, 0.2]]) { band(P, rx + dx * (1 + o), ry + dy, 9.9, 0.8, a0, a1, 'e', 'g', 'm'); for (let a = a0 + 3; a < a1; a += 12) { const c = Math.cos(a * RD), q = Math.sin(a * RD); P.l(rx + dx + c * 8.4, ry + q * 8.4, rx + dx + c * ((a - a0) % 36 === 3 ? 7.0 : 7.7), ry + q * ((a - a0) % 36 === 3 ? 7.0 : 7.7), 'm', (a - a0) % 36 === 3 ? 0.7 : 0.4, true); } }
    // 撕裂的斗篷，一張一合；布裡頭是夜空
    for (const d of [-1, 1]) {
      const x = (u) => 12 + d * u, L = d < 0 ? 'h' : 'k', e = sp;
      quad(P, [x(2.6), 8.9 + b], [x(9.0 + e), 9.8 + b], [x(11.4 + e), 16.8], [x(4.0), 21.6], L); P.t(x(8.0 + e), 10.6 + b, x(10.8 + e), 7.8 + b, x(10.4 + e), 13.4, L);
      for (const [u0, v0, u1, v1, u2, v2] of [[11.6 + e, 16.2, 9.0, 17.8, 12.2 + e, 21.4], [10.2 + e * 0.8, 17.4, 7.0, 18.8, 9.2 + e * 0.8, 23.4], [8.0, 18.8, 4.6, 20.0, 6.2 + e * 0.4, 23.6], [6.0, 19.6, 3.0, 20.6, 4.2, 23.0]]) P.t(x(u0), v0, x(u1), v1, x(u2), v2, L);
      for (const [u1, v1] of [[11.2 + e, 20.0], [8.8 + e * 0.8, 22.4], [6.0 + e * 0.4, 22.6]]) P.fold(x(4.4), 10.6 + b, x((4.4 + u1) / 2 + 0.8), 14.4, x(u1), v1, L, 0.34); zig(P, [[x(8.8 + e), 10.0 + b], [x(10.7 + e), 8.0 + b], [x(10.4 + e), 12.8], [x(11.5 + e), 16.6], [x(12.1 + e), 21.0]], 's', 0.5);
      for (const [u, q, L2] of [[9.4, 12.0, 'y'], [8.2, 14.8, 'c'], [10.4, 15.6, 'w'], [7.2, 17.6, 'y'], [9.6, 18.8, 'c'], [6.6, 20.6, 'w'], [8.4, 20.8, 'y']]) P.d(x(u + e * 0.8), q, L2, 0.36, 0.36);
    }
    const claw = (x, y, an, g) => { P.e(x, y, 1.5, 1.35, 'e', true); for (const [q, l] of g ? [[-20, 1.9], [12, 1.9], [44, 1.8]] : [[-34, 2.9], [-6, 3.3], [22, 3.1], [62, 2.3]]) { const a = (an + q) * RD, a2 = a + 0.42, x1 = x + Math.cos(a) * l * 0.56, y1 = y + Math.sin(a) * l * 0.56; P.l(x, y, x1, y1, 'e', 1.3, true).l(x, y, x1, y1, 'm', 0.72); P.t(x1 - Math.sin(a) * 0.42, y1 + Math.cos(a) * 0.42, x1 + Math.sin(a) * 0.42, y1 - Math.cos(a) * 0.42, x1 + Math.cos(a2) * l * 0.5, y1 + Math.sin(a2) * l * 0.5, 'm'); } P.e(x, y, 1.15, 1.0, 'm'); P.d(x - 0.3, y - 0.3, 'r', 0.6, 0.6); };
    const sleeve = (pts, L) => { limbOn(P, pts, L, 'e'); const q = pts[pts.length - 1]; P.fold(pts[0][0], pts[0][1], pts[1][0], pts[1][1] - 0.4, q[0], q[1] - 0.6, L, 0.3); for (const d of [-0.9, 0.3, 1.3]) P.t(q[0] + d - 0.7, q[1] + q[2] * 0.7, q[0] + d + 0.7, q[1] + q[2] * 0.7, q[0] + d - 0.1, q[1] + q[2] + 1.9, L); P.l(q[0] - q[2] * 0.5, q[1] + q[2] * 0.9, q[0] + q[2] * 0.7, q[1] + q[2] * 0.95, 's', 0.5, true); };
    sleeve([[16.6, 11.4 + b, 1.7], [20.2, 12.6 + b, 1.8], [21.6, 14.0 + b, 1.9]], 'k'); claw(22.2, 16.4 + b + v(0.4) * 0.3, 78);
    sleeve(A ? [[7.6, 11.4 + b, 1.8], [4.4, 12.4, 1.9], [3.0, 12.4, 1.9]] : W ? [[7.6, 11.4 + b, 1.8], [4.2, 10.8, 1.9], [3.2, 8.6, 1.8]] : [[7.6, 11.4 + b, 1.8], [3.6, 12.6 + b, 1.9], [2.0, 13.4 + b, 1.9]], 'h');
    // 沙漏：兩根銅柱，左邊那根斷成兩截
    if (A) needle(P, 13.0, 14.6, -4.6, 12.2, true);   // 橫掃出去的時針從身體後面穿過
    const post = (x, y0, x1, y1) => { P.l(x, y0, x1, y1, 'e', 2.3, true).l(x, y0, x1, y1, 'b', 1.7); const n = Math.round(Math.abs(y1 - y0) / 1.3); for (let i = 1; i < n; i++) { const t = i / n, q = x + (x1 - x) * t, r = y0 + (y1 - y0) * t; P.l(q - 0.8, r + 0.35, q + 0.8, r - 0.35, 'b-', 0.34, true); } };
    post(5.9 - o, 11.8 + b, 5.4 - o, 14.6 + b); P.t(4.6 - o, 14.4 + b, 6.3 - o, 14.4 + b, 5.7 - o, 16.1 + b, 'b'); post(5.9 - o * 0.4, 18.0, 5.8, 21.4); P.t(5.0 - o * 0.4, 18.2, 6.8 - o * 0.4, 18.2, 5.5 - o * 0.4, 16.7, 'b'); post(18.2 + o * 0.5, 11.6 + b, 18.3, 21.4); zig(P, [[17.4, 14.4], [18.6, 15.2], [17.8, 16.2], [19.0, 17.0]], 'e', 0.4);
    // 上下兩個琉璃球，破了洞，砂從裂縫漏出去
    const bulb = (y, top) => { const r = 3.3; P.e(12, y, 5.5, r + 0.4, 'e', true).e(12, y, 5.15, r, 'c', true).e(12.2, y + 0.2, 4.55, r - 0.55, 'p', true); if (top) { for (let i = 0; i <= 9; i++) { const u = i / 9, yy = y + 0.2 + u * (r - 0.9), h = 4.1 * Math.sqrt(Math.max(0, 1 - Math.pow(u * 0.86 + 0.06, 2))); P.l(12 - h, yy, 12.2 + h, yy, 'a', 0.5, true); } P.curve(8.2, y + 0.1, 12, y + 1.1, 16.2, y + 0.1, 0.4, 'a+', true, 12); P.curve(14.4, y + 0.9, 14.6, y + 1.8, 13.0, y + 2.6, 0.5, 'a-', true, 8); } else { P.t(8.0, y + r - 0.7, 16.2, y + r - 0.7, 12.1, y - 0.9, 'a', true); P.l(8.8, y + r - 1.1, 12.0, y - 0.6, 'a+', 0.4, true); P.l(12.6, y - 0.2, 15.4, y + r - 1.0, 'a-', 0.6, true); } P.curve(7.5, y + r * 0.4, 7.2, y - r * 0.4, 9.0, y - r * 0.82, 0.55, 'w', true, 9); P.d(8.0, y + r * 0.62, 'w', 0.5, 0.5); P.curve(16.6, y - r * 0.3, 16.9, y + r * 0.3, 15.4, y + r * 0.8, 0.4, 'w', true, 8); };
    bulb(13.5 + b * 0.6, true); bulb(19.3, false); P.t(15.4, 11.0 + b, 18.0, 13.6 + b, 15.0, 14.1 + b, 'e', true); zig(P, [[15.0, 13.9 + b], [13.8, 14.2 + b], [13.4, 15.3]], 'e', 0.36); P.t(6.6, 18.0, 8.8, 19.5, 7.0, 21.2, 'e', true); zig(P, [[8.8, 19.5], [9.8, 18.7], [10.8, 17.7]], 'e', 0.36);
    // 腰心那道裂隙，一亮一暗
    const g = 1 + v(0) * 0.16 + (W ? 0.45 : A ? 0.25 : 0), my = 16.4; P.e(12, my, 2.3, 1.5, 'e', true); for (const [a, l] of [[-2.55, 3.2], [-0.6, 3.5], [2.45, 3.3], [0.66, 3.0]]) { const c = Math.cos(a), q = Math.sin(a), L = l * g; zig(P, [[12 + c * 0.8, my + q * 0.8], [12 + c * L * 0.45 - q * 0.45, my + q * L * 0.45 + c * 0.45], [12 + c * L * 0.7 + q * 0.3, my + q * L * 0.7 - c * 0.3], [12 + c * L, my + q * L]], 'y', 0.4); } P.e(12, my, 1.7 * g, 1.1 * g, 'y', true).e(12, my, 0.95 * g, 0.62 * g, 'w', true); for (let i = 0; i < 4; i++) P.d(11.8 + Math.sin(i * 2.1) * 0.3, my + 1.4 + ((i / 4 + t * 2) % 1) * 3, 'y', 0.4, 0.6);
    P.r(10.4, 9.0, 3.2, 2.6, 'e', true).r(10.4, 21.6, 3.2, 1.6, 'e', true);
    // 上下的銅框，中間震斷，兩邊高低不一樣
    const plate = (x0, y0, x1, y1, h) => { quad(P, [x0, y0 - 0.3], [x1, y1 - 0.3], [x1 + 0.1, y1 + h + 0.3], [x0 - 0.1, y0 + h + 0.3], 'e', true); quad(P, [x0, y0], [x1, y1], [x1, y1 + h], [x0, y0 + h], 'b'); P.l(x0, y0 + 0.2, x1, y1 + 0.2, 'm', 0.5, true).l(x0, y0 + h - 0.1, x1, y1 + h - 0.1, 'g', 0.4, true); const n = Math.round((x1 - x0) / 1.7); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t + h * 0.52; P.r(x - 0.5, y - 0.3, 1.0, 0.7, i % 2 ? 'm' : 'r', true); } };
    plate(4.0 - o, 9.9 + b - o * 0.5, 11.3 - o * 0.4, 10.5 + b, 1.9); plate(12.7 + o * 0.4, 10.1 + b, 20.0 + o, 9.6 + b + o * 0.6, 1.9); P.t(11.2 - o * 0.4, 10.5 + b, 11.2 - o * 0.4, 12.4 + b, 12.2 - o, 11.3 + b, 'b'); plate(3.6 - o * 0.6, 21.5, 10.9, 21.0, 2.0); plate(12.9, 21.6, 20.2 + o * 0.6, 21.0 + o * 0.4, 2.0); P.t(12.9, 21.7, 12.9, 23.4, 11.9, 22.4, 'b');
    // 頭：破了一半的面具、冠
    const hx = 11.6 + (A ? -0.5 : 0), hy = (A ? 5.6 : W ? 4.8 : 5.3) + b; for (const [dx, an, l] of [[2.6, 34, 5.0], [3.1, 10, 4.6], [2.2, 58, 4.4]]) houndTuft(P, hx + dx, hy + 1.0, an + v(dx * 0.1) * 7, l, 1.0, 'k', 26); P.e(hx + 0.3, hy + 4.3, 3.9, 1.4, 'k'); P.curve(hx - 3.3, hy + 4.1, hx, hy + 5.9, hx + 3.9, hy + 4.0, 0.7, 'm', false, 14);
    P.e(hx + 0.6, hy + 0.2, 3.8, 4.0, 'k'); P.e(hx - 0.2, hy + 0.5, 3.35, 3.8, 'e', true); P.e(hx - 0.3, hy + 0.5, 3.0, 3.45, 'w'); P.t(hx - 1.8, hy + 3.3, hx + 1.0, hy + 3.3, hx - 0.4, hy + 4.8, 'w');
    quad(P, [hx + 0.7, hy - 3.4], [hx + 3.4, hy - 2.6], [hx + 3.4, hy + 1.6], [hx + 0.3, hy + 0.9], 'e', true); P.t(hx + 3.4, hy + 1.0, hx + 0.3, hy + 0.8, hx + 2.2, hy + 2.3, 'e', true); zig(P, [[hx + 0.9, hy + 1.2], [hx + 0.5, hy + 2.2], [hx + 1.1, hy + 3.0], [hx + 0.6, hy + 3.9]], 'e', 0.42); P.t(hx + 1.1, hy - 2.3, hx + 2.1, hy - 2.0, hx + 1.3, hy - 1.2, 'w', true);
    if (H) P.l(hx - 2.5, hy + 0.1, hx - 0.5, hy + 0.5, 'e', 0.55, true); else { P.t(hx - 2.9, hy - 0.7, hx - 0.2, hy + 0.4, hx - 2.2, hy + 1.2, 'e', true); P.r(hx - 1.9, hy + 0.05, 1.0, 0.8, 'y', true); } P.e(hx + 1.75, hy + 0.2, 1.0, 0.85, 'y', true); P.d(hx + 1.55, hy, 'w', 0.4, 0.4); P.l(hx - 1.9, hy + 1.4, hx - 2.1, hy + 2.5, 'g', 0.4, true); P.curve(hx - 1.7, hy + 2.7, hx - 0.9, hy + 2.5, hx - 0.1, hy + 2.8, 0.4, 'e', true, 6);
    P.curve(hx - 3.3, hy - 1.9, hx - 0.1, hy - 4.1, hx + 3.7, hy - 2.1, 1.1, 'm', false, 16); P.curve(hx - 3.2, hy - 1.4, hx - 0.1, hy - 3.5, hx + 3.6, hy - 1.6, 0.38, 'g', true, 14); for (const [d, l, k] of [[-2.9, 3.6, -0.7], [-1.5, 2.6, -0.2], [1.6, 2.5, 0.2], [3.1, 1.5, 0.3]]) P.t(hx + d - 0.8, hy - 2.7 + Math.abs(d) * 0.16, hx + d + 0.8, hy - 2.7 + Math.abs(d) * 0.16, hx + d + k, hy - 2.9 - l, 'm'); P.t(hx - 0.9, hy - 3.1, hx + 1.0, hy - 3.1, hx + 0.1, hy - 6.9, 'm'); P.e(hx + 0.1, hy - 3.5, 0.8, 0.95, 'r', true); P.d(hx - 0.3, hy - 4.0, 'y', 0.5, 0.5); P.l(hx + 2.7, hy - 3.9, hx + 3.7, hy - 3.5, 'e', 0.36, true);
    // 手上那支時針
    if (A) { for (let i = 0; i < 26; i++) { const q = onQ(5.0, -3.0, -4.0, -1.4, -3.8, 10.4, i / 25), z = 0.2 + i * 0.045; P.e(q.x, q.y, z, z, 'y', true); if (i > 6) P.e(q.x + 0.5, q.y + 0.2, z * 0.42, z * 0.42, 'w', true); } claw(2.2, 13.1, 168, true); for (const [x, y] of [[-4.4, 15.8], [-2.4, 17.2], [0.4, 17.6]]) P.d(x, y, 'w', 0.6, 0.6); }
    else if (W) { needle(P, 5.2, 19.0, 0.8, -3.4, true); claw(3.0, 8.6, 200, true); for (let i = 0; i < 8; i++) { const a = i * TW / 8; P.d(1.2 + Math.cos(a) * 3.2, -0.2 + Math.sin(a) * 3.2, 'y', 0.5, 0.5); } }
    else { const k = H ? 1.2 : 0; needle(P, 1.2 + k, 22.8, 0.2 - k * 1.6, -2.2 + b * 0.5, false); claw(0.9 - k * 0.2, 13.9 + b, 176, true); }
    for (const [x, y, r, a] of [[24.0, 7.2, 1.4, 2.2], [22.8, 2.2, 1.1, 3.4], [24.4, 11.4, 1.0, 0.9], [-2.0, 9.0, 1.0, 0.4]]) if (!(A || W) || x > 12) glass(P, x, y + v(a * 0.16) * 0.6, r, a + v(a * 0.1) * 0.16);
  });
  MonFx43.noHalo = MonFx43.noHalo || {}; for (const k of ['past', 'now', 'next', 'keeper']) MonFx43.noHalo['fin_' + k] = 1;
})();
// ===== [v245hideicon] 隱藏祕境的圖示：八樣食材、八件古玩、八件飾品 =====
// 用途：食材放進 Icon51.ING，飾品放進 Icon51.TRINK，古玩放進 ICON38（跟 art-05 同一套畫法：24×24 的座標，或用 P.dots 直接排 16×16 的點陣）
(function () {
  const { PI, poly, arc, leaf, fxGlint, ING, TRINK } = Icon51;
  Object.assign(ING, {
    // 藏鋒茶芽：細長帶銀毫的芽，像一把小劍
    fengcha: [(P) => {
      leaf(P, 12, 19.6, 4.4, 13, 2.8, 'b'); leaf(P, 12, 19.6, 19.6, 13, 2.8, 'b');
      poly(P, [[12, 2], [14.8, 9], [13.6, 20], [10.4, 20], [9.2, 9]], 'a');
      P.l(12, 4, 12, 18, 'w', 1, true).l(9, 20.4, 15, 20.4, 'n', 1.6).l(12, 20, 12, 22.6, 'n', 1.6);
    }, { a: '#8cc46c', b: '#4c9048' }, fxGlint([[11, 1]], '#f0ffe0')],
    // 雲茸：一朵雲樣子的白菇
    yunrong: [(P) => {
      P.e(12, 17.4, 3.4, 4.6, 'b'); P.e(6.6, 11.4, 4.6, 3.8, 'a').e(17.4, 11.4, 4.6, 3.8, 'a').e(12, 8.6, 6.4, 5, 'a').r(4, 11.6, 16, 3, 'a');
      P.l(7.6, 7.4, 11, 5.6, 'w', 1.4, true).l(5, 14, 19, 14, 'c', 1, true).l(10.6, 15.4, 10.6, 20, 'c', 0.8, true).l(13.4, 15.4, 13.4, 20, 'c', 0.8, true);
    }, { a: '#eef4fc', b: '#d8dce8', c: '#a8b4cc' }],
    // 戲園蓮藕：切面的洞像一張臉
    xiyuanou: [(P) => P.dots(['...........hh...', '.........hhaaA..', '........haaaaA..', '.......haaaaAA..', '.......qaaaAA...', '....hhhrqqAn....', '...hwwwrwwaA....', '..hwwwwrwwwaA...', '.hwqqqwwwqqqaA..', '.hwwqqwrwqqwaA..', '.hwrrwwrwwrraA..', '.Awwrwwwwwrwa...', '..Awwwrrrwww....', '...AAwwwwAA.....'], 0, 1), { h: '#ffe6dc', a: '#f0bcb0', A: '#b06a68', q: '#4c2430', r: '#e04848', n: '#96643c', w: '#fff6f0' }],
    // 月牙甜瓜：一彎切開的瓜
    yueyagua: [(P) => P.dots(['.a............a.', '.ya..........ay.', '.cya........ayc.', '.gcyan.nn.nayag.', '.gcaaannaannacg.', '.GgcaaaNaaNacgG.', '..ggcAaaaaaAcg..', '..GggcAAAAAcgG..', '...GggccccggG...', '....GGggggGG....', '......GGGG......'], 0, 3), { a: '#ffac54', y: '#ffd890', c: '#e4f0b0', g: '#74b050', n: '#fff0c8', G: '#3c7838', N: '#b8783c', A: '#e88430' }, fxGlint([[13, 1]], '#fff0c0')],
    // 鬼燈椒：像一盞小燈籠，裡面有青光
    guidengjiao: [(P) => P.dots(['.......gg.......', '......gG........', '....ggggggG.....', '...aGggGGgGA....', '..haaaGGaaaaA...', '..haadddddaaA...', '..hadEeeEEdaA...', '..hadEeeEEdaA...', '..aadEeeEEdaA...', '..aaadEeEdaAA...', '...aaaddddaA....', '....aaaaaAA.....', '.....aaaAA......', '......AAA.......'], 0, 1), { g: '#4c9c68', G: '#286048', a: '#e03c50', A: '#98183c', h: '#ff9c94', d: '#5c1030', E: '#58e8b4', e: '#d8ffe8' }, fxGlint([[13, 4], [14, 9], [1, 7]], '#a0ffd8')],
    // 月宮金桂：一枝金桂，後面一彎月
    yuegonggui: [(P) => P.dots(['.....cccccc.....', '...cceeeeeeee...', '..ceeeeeeeyyeC..', '..ceeeggeyYYyC..', '.ceeyygGgnyyeCC.', '.ceyYYygGneeeeC.', '.ceeyyeennggeeC.', '.ceeeeennygGgeC.', '.ceggenyyYygGCC.', '..egGnyYYyyeeC..', '..eenyeyyeeeCC..', '...nCCeeeeCC....', '..n..CCCCCC.....', '.n..............'], 0, 1), { c: '#fffbe4', e: '#f8ecbc', y: '#ffb420', C: '#d8c48c', g: '#58a050', Y: '#d47c10', G: '#2c6434', n: '#7c5030' }, fxGlint([[13, 1], [1, 2]], '#fff4c0')],
    // 冬藏蜜：一小罐結了霜的蜜，旁邊一塊蜂巢
    dongcangmi: [(P) => P.dots(['.....hhhhh......', '...hhhhhhhhhh...', '..hhhhhhhhhhhb..', '..bhhbhhhhbhbb..', '..Bbb.bhhb.bB...', '....nnBbBnnn....', '...yYYYYYYYYD...', '..yyYccYYccYYD..', '..yYcYYccYYcYD..', '..yYcYYccYYcYD..', '..yYYccYYccYDD..', '..YYYYYYYYYYDD..', '...DYYYYYYDDD...', '....DDDDDDDD....'], 0, 1), { h: '#ffffff', b: '#c8dcf4', B: '#8cacd8', n: '#8c5428', y: '#ffe08c', Y: '#f4a828', D: '#b86c14', c: '#ffc850' }, fxGlint([[13, 1]], '#ffffff')],
    // 陳年臘肉：紅繩吊著的一條，油亮亮
    chennianrou: [(P) => P.dots(['.......rr.......', '......r..R......', '.......rR.......', '....hhhrRhhh....', '...haaaaaaaaA...', '...cccaaaaccC...', '...accccccccA...', '...aaaccccaaA...', '...haaaaaaaaA...', '...cccaaaaccC...', '...accccccccA...', '...aaaccccaaA...', '...AaaaaaaaAA...', '....AAAAAAAA....'], 0, 1), { r: '#e84838', R: '#9c241c', h: '#e88c68', a: '#b44c34', A: '#802c1c', c: '#f8dcb0', C: '#d8a470' }],
  });
  const CUR = {
    'c38:h245_qiao': [(P) => P.dots(['..........g..g..', '.........ggG.gg.', '..........yyGG..', '.........yykkyG.', '........yhkkyY..', '.......hahkyY...', '......haaayY....', '.....yyaaaA.....', '....yhyyaA......', '...hahyyY.......', '..haaayY........', '.yyaaaA.........', '.yyyaA..........', '.YyyY...........'], 0, 1), { g: '#a0d868', G: '#3c8c3c', y: '#ffcc50', k: '#24141c', h: '#dc8078', Y: '#b87c1c', a: '#a84440', A: '#682024' }],   // 空劍鞘：沒有劍的舊劍鞘，鞘口塞著茶葉
    'c38:h245_yuan': [(P) => {   // 寫了字的風箏：燕子形，中間一行字
      poly(P, [[12, 2.4], [21, 8.6], [15.4, 11.4], [14, 17], [10, 17], [8.6, 11.4], [3, 8.6]], 'a'); P.r(10.6, 5.6, 2.8, 9.6, 'w', true);
      for (const y of [6.4, 9, 11.6]) P.d(11.4, y, 'k', 1.4, 1.4); P.l(10.6, 17, 9, 22.4, 'r', 1.2).l(13.4, 17, 15, 22.4, 'r', 1.2);
    }, { a: '#4878b8' }],
    'c38:h245_piao': [(P) => P.dots(['.hhhhhhhhhhhp...', '.hrrrrrpppppPp..', '.hrwwwrpkkkkkP..', '.hrwrwrpppppp...', '.hrwwwrpkkkkPp..', '.hrrrrrppppppP..', '.hpppppppppppp..', '.hpkkpkkpkkkP...', '.hpppppppppppp..', '.hpkkkpkkpkkkP..', '.ppppppppppppP..', '..PPPPPPPPPPP...'], 0, 2), { h: '#fff2cc', p: '#f4dca0', r: '#dc4434', P: '#b89458', w: '#fff2cc', k: '#5c4028' }],   // 三十年的票根：撕掉一角的戲票，蓋著紅印
    'c38:h245_ling': [(P) => {   // 啞駝鈴：沒有鈴舌的銅鈴
      arc(P, 12, 5, 3, -PI, 0, 'n', 1.6); poly(P, [[9, 5.4], [15, 5.4], [18.4, 17.4], [5.6, 17.4]], 'a'); P.r(4.6, 17, 14.8, 2.6, 'b').e(12, 20, 3.4, 1.4, 'k', true);
      P.l(9.4, 8, 7.8, 15.4, 'w', 1.2, true).l(8, 12.4, 16, 12.4, 'b', 1.1, true);
    }, { a: '#d0a048', b: '#94682c' }],
    'c38:h245_dang': [(P) => {   // 當票：藍底白字，蓋了一個秤砣樣的印
      poly(P, [[5, 3], [19.4, 4.4], [18.4, 21.4], [4.4, 20]], 'a'); P.l(8, 6.6, 15.4, 7.2, 'w', 1.3, true); for (const y of [10, 12.8, 15.6]) P.l(7.6, y, 13, y + 0.5, 'w', 0.9, true);
      P.e(15, 16.6, 2.6, 2.6, 'r', true).d(14.4, 13.2, 'r', 1.4, 1.4);
    }, { a: '#4c6c98' }],
    'c38:h245_jiu': [(P) => {   // 搗藥小臼：白玉臼，裡面一點金粉
      P.l(18.6, 2.4, 12.8, 10, 'n', 2.4); P.e(12, 10.6, 8, 2.8, 'b').e(12, 10.4, 6.2, 1.8, 'y', true); poly(P, [[4.2, 11], [19.8, 11], [16.4, 18.6], [7.6, 18.6]], 'a'); P.r(8, 18.4, 8, 3, 'b').l(7, 12.6, 9, 17, 'w', 1.3, true);
    }, { a: '#e4f0ec', b: '#b0ccc8', y: '#f8d060' }, fxGlint([[1, 2]], '#fff4c0')],
    'c38:h245_tao': [(P) => {   // 冬眠谷的封條：撕掉一角的黃紙，蓋著紅印，旁邊兩個炭寫的字
      poly(P, [[6.4, 2.4], [17.6, 3], [18, 17], [15, 18.4], [13, 16.8], [10.4, 20.6], [6, 19]], 'a'); P.l(7.2, 3.6, 7, 18, 'c', 1, true); for (const y of [5, 8, 11]) P.l(10.4, y, 13.8, y + 0.2, 'k', 1.4, true).l(12, y - 0.8, 12, y + 1.6, 'k', 0.9, true);
      P.r(9.4, 13, 5, 4, 'r').r(10.6, 14.2, 2.6, 1.6, 'a', true); P.l(16, 7, 16, 9, 'b', 0.9, true).l(16, 10.4, 16, 12.4, 'b', 0.9, true);
    }, { a: '#e8c458', b: '#54483c', c: '#f8e498', r: '#c03c34', k: '#54301c' }],
    'c38:h245_qian': [(P) => P.dots(['.......rr.......', '......r..R......', '.......rR.......', '.....hhhhhh.....', '...hhyyYYyyyY...', '..hyyyyYYyyyyY..', '..hyykkkkkkyyY..', '..hYYk.rr.kYYY..', '..hYYk.rR.kYYY..', '..yyykkkkkkyyY..', '..yyyyyYYyyyYY..', '...yyyyYYyyYY...', '.....YrYYrY.....', '.....rR..rR.....'], 0, 1), { r: '#e84838', R: '#a0241c', h: '#f4d48c', y: '#d0a050', Y: '#8c6428', k: '#3c2410' }],   // 舊年號的壓歲錢：紅繩穿著的方孔銅錢
  };
  for (const k in CUR) ICON38[k] = { canvas: () => Icon51.renderSpec(CUR[k], 16) };
  Object.assign(TRINK, {
    chasui: [(P) => P.dots(['.......nn.......', '......n..N......', '.......nN.......', '.....gggggG.....', '....ggG..ggG....', '....gG....GG....', '....ggG..gGG....', '.....gGGGGG.....', '......nnnN......', '.....baaaaA.....', '....bababaaA....', '....bababaaA....', '...babababaaA...', '...b.ba.ba.AA...'], 0, 1), { n: '#b87c44', N: '#7c4c24', g: '#8cd468', G: '#3c8c48', b: '#dcb478', a: '#a87848', A: '#6c4424' }],   // 茶染劍穗：青玉環下面一把茶褐色的穗子
    fengxian: [(P) => P.dots(['..hhhhhhhhh..r..', '..hnnnnnnnN.rrr.', '...NNNNNNN...R..', '...wwwwwwwwwc...', '...wcwwcwwW.....', '...wwcwwcwW.....', '...cwwcwwcW.....', '...wcwwcwwW.....', '...wwcwwcwW.....', '...cwwcwwcW.....', '...WWWWWWWW.....', '..hhhhhhhhhn....', '..hnnnnnnnnN....', '...NNNNNNNN.....'], 0, 1), { h: '#e0a868', r: '#e84c3c', n: '#b4783c', N: '#744420', R: '#a82c24', w: '#fffaf0', c: '#b8a888', W: '#d8ccb0' }],   // 九股風箏線：纏滿白線的線軸，旁邊一支紅色的搖把
    banzhui: [(P) => P.dots(['.......yy.......', '.......rr.......', '.....wwwwww.....', '....wrrrrrrW....', '...wrrwrrwrrW...', '...wkkkwwkkkW...', '...wwkkwwkkwW...', '...wrwwrrwwrW...', '....wwwwwwwW....', '....wwrRRrwW....', '.....wwwwWW.....', '......yyyy......', '.....rrRrrR.....', '.....r.rR.R.....'], 0, 1), { y: '#f8cc50', r: '#e0382c', w: '#fffaf0', W: '#dccfc0', k: '#2c1c24', R: '#9c2018' }],   // 班主扇墜：紅白臉譜的小墜子
    shenzhu: [(P) => {   // 蜃珠：珠子裡有一座小樓
      P.e(12, 17, 9, 4, 'b').e(12, 16.4, 7, 2.6, 'R', true); P.e(12, 10.4, 7, 7, 'a').r(9.4, 9.6, 5.2, 4.4, 'c', true).t(8, 9.8, 12, 5.8, 16, 9.8, 'c', true).d(11.4, 11.4, 'y', 1.4, 2.4).d(7.6, 6.4, 'w', 2, 2);
    }, { a: '#e4ecff', b: '#8c7ca0', R: '#f0b0b8', c: '#a890d0' }, fxGlint([[13, 1], [2, 4]], '#ffffff')],
    yinchengtuo: [(P) => {   // 銀秤砣
      P.l(3, 6, 21, 3.4, 'n', 1.6); for (const x of [7, 11, 15]) P.d(x, 4.6 - (x - 11) * 0.14, 'y', 1, 1); P.l(9, 5.4, 9, 9.4, 'r', 1.2); arc(P, 9, 10.4, 1.8, -PI, 0, 'a', 1.4); poly(P, [[5.4, 12], [12.6, 12], [14.4, 19.6], [3.6, 19.6]], 'a'); P.r(3, 19, 12, 2.4, 'b').l(6.4, 13.4, 5.4, 18, 'w', 1.1, true).d(8.2, 15, 'k', 1.8, 1.8);
    }, { a: '#c4d0dc', b: '#8c98a8' }],
    yutuchu: [(P) => {   // 玉兔杵墜
      P.l(12, 1.2, 12, 4.6, 'y', 1.4); P.e(9.4, 7, 1.7, 4, 'a').e(14.6, 7, 1.7, 4, 'a').e(12, 12.8, 5.4, 4.8, 'a').d(9.6, 12, 'r', 1.4, 1.6).d(13.2, 12, 'r', 1.4, 1.6).d(11.5, 14.4, 'p', 1.1, 1); P.l(5, 21.6, 19, 18.6, 'n', 2.4).r(4, 19.6, 3, 3.4, 'n').r(17.4, 16.8, 3, 3.4, 'n');
    }, { a: '#f4f8ff', p: '#f0a0b0' }, fxGlint([[13, 1]], '#fff4c0')],
    xiongnuan: [(P) => P.dots(['....rrrrrr......', '...r......r.....', '..hnhhnhhcccc...', '.hnnnnhnccCCcc..', '.nhpnpnccKKKCcc.', '.npnpnpcCKKKKCc.', '.nnpppncCKKKKCc.', '.hnpppncCKKKKCc.', '.nnnpnnccKKKCcc.', '.NnhnnnnccCCcc..', '..NNnNnnNcccC...', '....NN.NN.......'], 0, 2), { r: '#e04c3c', h: '#bc9070', n: '#946a4c', c: '#f4dcb8', C: '#c8a27c', p: '#f0cca8', K: '#3c2418', N: '#5c3c28' }],   // 熊絨暖手筒：看得到筒口的絨筒，上面一條紅帶子
    niantongling: [(P) => P.dots(['.....rr..rr.....', '....rr.rr.rR....', '.....RrrrrR.....', '......hyyY......', '....hhyyyyYY....', '...hhyyyyyyYY...', '..hhyyyyyyyyYY..', '..hyyyyyyyyyYY..', '..rrrrrrrrrrRR..', '..yDDDDDDDDDDY..', '..yyyyykkyyyYY..', '...yyyykkyyYY...', '....YYykkyYY....', '......YYYY......'], 0, 1), { r: '#e84c3c', R: '#9c241c', h: '#fff0a8', y: '#ffc848', Y: '#c8841c', D: '#8c5410', k: '#2c1810' }],   // 年獸銅鈴：圓圓的銅鈴，綁著紅布結
  });
})();


;
// ===== [v245dishart] 二十二道新菜的圖示 =====
// 用途：菜的資料在 inn-06 的 v245dish；器皿沿用 DishIcon 的畫法（art-05），這裡只寫顏色和上面擺的東西
(function () {
  if (typeof DishIcon === 'undefined' || !DishIcon.SPECS) return;
  const glint = (pts, col) => (g) => { g.fillStyle = col; for (const [x, y] of pts) { g.fillRect(x, y, 1, 1); } };
  const steam = (col, xs = [5, 10]) => (g) => { g.fillStyle = col || 'rgba(255,255,255,0.78)'; for (const x of xs) { g.fillRect(x, 1, 1, 1); g.fillRect(x + 1, 2, 1, 1); g.fillRect(x, 3, 1, 1); } };
  const both = (...f) => (g, S) => f.forEach((x) => x(g, S));
  Object.assign(DishIcon.SPECS, {
    // —— 販賣用 ——
    // 清燉羊肉鍋：深藍砂鍋、奶白的湯，羊肉片、白蘿蔔和蔥花
    lambpot: ['clayPot', { v: '#4c6480', u: '#a8bccc', a: '#b87860', b: '#f4f0e2' }, (P) => {
      P.e(8.4, 11, 2.8, 1.7, 'a').e(14.8, 11.6, 2.8, 1.7, 'a').d(8.2, 10.4, 'W', 1.8, 0.7).d(14.6, 11, 'W', 1.8, 0.7);
      P.r(10.4, 9.2, 2.8, 2.2, 'w').r(11.6, 12, 2.4, 1.6, 'w').d(6.8, 12.4, 'g', 1.4, 1).d(16.8, 9.8, 'g', 1.4, 1).d(13.6, 10, 'g', 1.2, 1);
    }, steam()],
    // 蘿蔔燉牛腩：紅褐陶鍋、濃醬汁，方塊牛腩和燉透的蘿蔔
    beefradish: ['clayPot', { v: '#7a4630', u: '#c88c58', a: '#6c2c18', b: '#a8501c' }, (P) => {
      P.r(6.6, 9, 3.8, 3.2, 'a').r(13.6, 9.2, 3.8, 3.2, 'a').r(7, 9.6, 3, 0.8, 'n', true).r(14, 9.8, 3, 0.8, 'n', true);
      P.r(10.2, 10.6, 3.6, 3, 'y').r(10.2, 8, 3, 2.2, 'y').d(11, 11.4, 'e', 1.6, 1).d(16.2, 12.6, 'g', 1.6, 1);
    }, steam()],
    // 麻辣河蝦：黑盤、一隻隻炒紅的蝦，花椒和乾辣椒
    malashrimp: ['shrimpPlate', { v: '#2e2a32', u: '#d84030', a: '#e84820', c: '#8c1c10' }, (P) => {
      P.l(5.8, 14.8, 8.2, 14, 'R', 1.3).l(16.2, 14.8, 18.4, 13.8, 'R', 1.3).d(11.8, 9.8, 'R', 1.4, 1.4).d(10, 10.4, 'k', 1, 1).d(13.6, 12.4, 'k', 1, 1).d(18, 11.4, 'g', 1.4, 1);
    }, steam('rgba(255,210,180,0.75)')],
    // 糟溜魚片：白盤、淡金色的糟汁，雪白魚片和幾朵木耳
    zaofish: ['stirPlate', { v: '#f2ead8', u: '#d0a040', a: '#f0d078' }, (P) => {
      P.e(8.6, 11.4, 3.2, 2, 'w').e(14.8, 11.2, 3.2, 2, 'w').e(11.8, 14, 3.2, 1.9, 'w').d(7.6, 11, 'W', 2, 0.7).d(14, 10.8, 'W', 2, 0.7).d(11, 13.6, 'W', 2, 0.7);
      P.e(11.8, 9.8, 1.8, 1.3, 'N').e(17, 13.6, 1.6, 1.2, 'N').d(7, 14, 'g', 1.6, 1);
    }, steam()],
    // 芙蓉蟹斗：紅蟹殼裡堆著雪白的蛋泡，頂上一點蟹黃
    crabdou: ['stirPlate', { v: '#a8ccd8', u: '#f0f8fc', a: '#d4e8ec' }, (P) => {
      for (const s of [-1, 1]) P.l(12 + s * 6, 13.4, 12 + s * 9, 10.6, 'r', 1.5).l(12 + s * 6, 15, 12 + s * 9.2, 14.4, 'r', 1.3).l(12 + s * 5.4, 16.2, 12 + s * 8.2, 17.4, 'r', 1.3);
      P.e(12, 13.6, 6.4, 4.2, 'r').e(12, 10.6, 5.4, 3.6, 'w').e(9.4, 9.4, 2.4, 1.9, 'w').e(14.4, 9.2, 2.4, 1.9, 'w').d(11, 7.8, 'Y', 2.2, 1.7).d(8.6, 15, 'e', 1.3, 1).d(14.4, 15, 'e', 1.3, 1);
    }],
    // 酒釀千層糕：一層白一層金的方糕
    layercake: ['cake', { v: '#8cb0a0', u: '#e4f4ea', a: '#fdf2d4', b: '#e09a3c' }, (P) => {
      P.l(5.4, 14.4, 12.2, 14.4, 'b', 0.9, true).l(11.6, 12.4, 18.4, 12.4, 'b', 0.9, true).d(7.6, 10, 'r', 1.4, 1).d(14, 7.6, 'r', 1.4, 1);
    }, null, { layer: true }],
    // 八寶葫蘆鴨：整隻鴨子綁成葫蘆，肚子裡露出糯米
    babaoduck: ['stirPlate', { v: '#f2e8d4', u: '#c86830', a: '#4c8c3c' }, (P) => {
      P.e(8.4, 11.8, 4, 3.5, 'n').e(15, 12.2, 5, 4.4, 'n').e(8.2, 11.4, 3.2, 2.6, 'Y', true).e(14.8, 11.6, 4, 3.2, 'Y', true);
      P.l(11, 9, 11.4, 15, 'r', 1.5).d(9.8, 8, 'r', 2.6, 1.3).e(15.8, 12.8, 2.3, 1.7, 'w').d(15, 12.4, 'r', 1, 1).d(16.6, 13, 'G', 1, 1).d(7.2, 9.8, 'e', 1.7, 1).d(13.2, 9.6, 'e', 1.9, 1);
    }, steam()],
    // 開水白菜：清可見底的湯，菜心攤開像一朵蓮花
    kaishui: ['soupBowl', { v: '#f0ece2', u: '#8cb47c', a: '#e8f0b4', b: '#f2e6a8' }, (P) => {
      P.t(12, 12.8, 5.6, 11, 8, 7.8, 'a').t(12, 12.8, 18.4, 11, 16, 7.8, 'a').t(12, 12.8, 8.2, 7.4, 12, 5.6, 'a').t(12, 12.8, 15.8, 7.4, 12, 5.6, 'a');
      P.l(12, 12, 7.8, 9.4, 'w', 0.9, true).l(12, 12, 16.2, 9.4, 'w', 0.9, true).l(12, 12, 12, 7, 'w', 0.9, true).d(11.2, 11.4, 'y', 1.7, 1.3);
    }, both(steam('rgba(255,255,255,0.7)'), glint([[13, 3]], '#fffbe0'))],
    // 燈影牛肉：薄得透光的紅肉片，一片一片立著
    dengying: ['stirPlate', { v: '#3a3038', u: '#e0a840', a: '#5c1810' }, (P) => {
      for (const [x, y] of [[6.6, 12.4], [10, 11], [13.4, 11.2], [16.8, 12.6]]) P.e(x, y, 2, 4.2, 'r').e(x - 0.4, y - 0.8, 1, 2.6, 'Y', true);
      P.d(8, 15.6, 'w', 1, 0.9).d(12, 15.2, 'w', 1, 0.9).d(15.4, 15.8, 'w', 1, 0.9).d(10.4, 16, 'k', 0.9, 0.9);
    }, glint([[3, 4], [12, 3]], '#ffd070')],
    // 龍鬚酥：三團雪白的糖絲
    longxusu: ['stirPlate', { v: '#8c3c34', u: '#e8b450', a: '#b85c48' }, (P) => {
      for (const [x, y] of [[8, 13], [16, 13], [12, 9.6]]) { P.e(x, y, 3.8, 2.9, 'w'); for (const d of [-1.3, 0, 1.3]) P.l(x - 2.6, y + d, x + 2.6, y + d * 0.6, 'W', 0.6, true); P.d(x - 0.4, y - 0.4, 'y', 1.1, 0.9); }
    }, glint([[2, 3], [13, 2]], '#ffffff')],
    // —— 一星、二星的比賽用 ——
    // 薄荷豆腐湯：白瓷碗、淡綠的清湯，豆腐塊和薄荷葉
    minttofu: ['soupBowl', { v: '#f4f4ee', u: '#68b48c', a: '#fbf8ee', b: '#d0ecd4' }, (P) => {
      P.r(7.4, 9.8, 3.4, 2.8, 'a').r(12.8, 10.6, 3.4, 2.8, 'a').r(10.4, 8.4, 2.8, 2, 'a').e(11.8, 12.6, 2, 1.1, 'g').e(15.4, 9.4, 2, 1.1, 'G').e(7, 13, 1.5, 0.9, 'g');
    }, steam()],
    // 蜂蜜薄餅：摺成扇形的薄餅，淋著蜜
    honeycrepe: ['stirPlate', { v: '#5c88a0', u: '#d8ecf4', a: '#c4dce4' }, (P) => {
      P.t(12, 15.8, 4.8, 9.6, 12, 6.6, 'y').t(12, 15.8, 12, 6.6, 19.2, 9.6, 'y').l(12, 15.4, 8, 8.2, 'n', 0.7, true).l(12, 15.4, 16, 8.2, 'n', 0.7, true);
      P.l(7.4, 10.4, 16.8, 10.6, 'Y', 1.5, true).d(9.2, 11.6, 'Y', 1.1, 2).d(14.6, 11.4, 'Y', 1.1, 2.6).d(10.4, 8.4, 'e', 2, 0.9);
    }, glint([[11, 3]], '#fff4b0')],
    // 薄荷炒蝦：青瓷盤、粉紅蝦子，撒滿薄荷葉
    mintshrimp: ['shrimpPlate', { v: '#9cc8b4', u: '#eaf8f0', a: '#f89478', c: '#e05c48' }, (P) => {
      P.e(12, 10.2, 2.2, 1.2, 'g').e(5.8, 14.6, 2, 1.1, 'G').e(17.8, 14.6, 2, 1.1, 'g').e(18.4, 10, 1.6, 0.9, 'G');
    }],
    // 黃耆牛肉湯：土黃碗，牛肉片和一條條黃耆
    huangqibeef: ['soupBowl', { v: '#b88c54', u: '#f0dca8', a: '#8c4028', b: '#c07c34' }, (P) => {
      P.e(8.8, 10.8, 2.8, 1.8, 'a').e(14.6, 11.8, 2.8, 1.8, 'a').d(8.2, 10, 'W', 1.6, 0.6).d(14, 11, 'W', 1.6, 0.6).l(11, 8.8, 16.4, 9.8, 'e', 1.1).l(8.2, 13.2, 12, 12, 'e', 1.1);
    }, steam()],
    // —— 隱藏祕境的食材 ——
    // 藏鋒龍井蝦：玉盤、透亮的蝦仁，尖尖的茶芽像一把把小劍
    fengchashrimp: ['shrimpPlate', { v: '#78b098', u: '#e8fff0', a: '#ffc8b0', c: '#f08c78' }, (P) => {
      for (const [x, y, d] of [[6, 15.4, 1], [12, 11.4, -1], [18, 15, -1], [17.6, 8.8, 1]]) P.l(x, y, x + d * 1.4, y - 3.6, 'G', 1.2).d(x + d * 1.2, y - 4, 'e', 0.8, 1);
    }, glint([[1, 2], [14, 1], [13, 12]], '#e0ffd8')],
    // 雲茸釀豆腐：白豆腐上堆著雲一樣的茸
    yunrongtofu: ['tofuPlate', { v: '#5078b0', u: '#d8ecff', a: '#fff8e8' }, (P) => {
      P.r(5.8, 11, 5.6, 4.4, 'a').r(12.6, 11, 5.6, 4.4, 'a').e(8.6, 10, 2.9, 1.9, 'w').e(7.2, 9, 1.7, 1.5, 'w').e(10, 8.8, 1.7, 1.5, 'w').e(15.4, 10, 2.9, 1.9, 'w').e(14, 9, 1.7, 1.5, 'w').e(16.8, 8.8, 1.7, 1.5, 'w');
      P.d(8, 10.6, 's', 1.5, 0.8).d(14.8, 10.6, 's', 1.5, 0.8).d(11.2, 14.6, 'g', 1.5, 1);
    }, glint([[2, 2], [13, 2], [8, 3]], '#ffffff'), { sq: true }],
    // 七孔糯米藕：胭脂色的藕片，孔裡填滿糯米
    qikonglotus: ['lotusSlices', { v: '#7c3450', u: '#f0c070', a: '#f4a0b0' }, (P) => {
      P.l(6, 15.4, 11, 15.8, 'Y', 1, true).d(17.6, 10, 'e', 1.3, 1).d(6.2, 9.8, 'e', 1.3, 1);
    }, glint([[1, 3], [14, 2]], '#ffe0e8')],
    // 沙海蜜瓜盅：挖空的瓜，鋸齒的邊，裡面是湯和羊肉
    shahaimelon: ['stirPlate', { v: '#c89450', u: '#fce4a0', a: '#e0b468' }, (P) => {
      P.e(12, 12.6, 7, 5.4, 'g').l(7.4, 11, 8.6, 16.6, 'G', 0.9, true).l(12, 11.4, 12, 17.6, 'G', 0.9, true).l(16.6, 11, 15.4, 16.6, 'G', 0.9, true);
      for (let i = 0; i < 5; i++) P.t(5 + i * 2.8, 10, 7.8 + i * 2.8, 10, 6.4 + i * 2.8, 6.8, 'e');
      P.e(12, 10.2, 6.2, 2.3, 'Y').e(9.8, 10, 1.8, 1.1, 'n').e(14.2, 10.3, 1.8, 1.1, 'n').d(12, 9.4, 'w', 1.3, 0.9);
    }, glint([[2, 2], [13, 2]], '#fff6c0')],
    // 鬼燈辣子雞：黑鐵盤、紫藍色的椒像一盞盞小燈
    guidengchicken: ['ironSkillet', { v: '#28243a', u: '#8868d0', a: '#c87838', b: '#70d8f0' }, (P) => {
      P.r(6.8, 10.8, 3.4, 2.8, 'a').r(12.6, 11.2, 3.4, 2.8, 'a').r(10, 8.4, 3.2, 2.6, 'a');
      for (const [x, y] of [[9.8, 12.6], [15.6, 9.2], [6.8, 8.6], [17, 13]]) P.e(x, y, 1.3, 1.8, 'u').d(x - 0.4, y - 0.4, 'b', 0.9, 1.1);
    }, both(steam('rgba(190,220,255,0.8)'), glint([[2, 5], [13, 4]], '#a0f0ff'))],
    // 月桂酒釀圓子：銀白碗、一顆顆圓子，浮著金桂
    yueguiyuanzi: ['soupBowl', { v: '#4c5c94', u: '#f0e0a0', a: '#ffffff', b: '#fcf0c4' }, (P) => {
      for (const [x, y] of [[8, 11], [11.4, 9.8], [15, 10.8], [9.8, 12.8], [13.4, 12.8]]) P.e(x, y, 1.9, 1.7, 'a').d(x - 0.8, y - 0.8, 'w', 0.9, 0.8);
      for (const [x, y] of [[6.6, 12.6], [13, 11.2], [16.8, 12.2], [9.8, 9.2]]) P.d(x, y, 'Y', 1.1, 1);
    }, glint([[2, 2], [14, 3], [8, 1]], '#fff4a0')],
    // 冬藏蜜釀鴨：整隻烤鴨刷滿琥珀色的蜜，底下墊著冬葉
    dongcangduck: ['wholeBird', { v: '#486858', u: '#d0e4d0', a: '#c86818' }, (P) => {
      P.e(10.6, 10.8, 4.4, 1.9, 'y', true).l(7.6, 13.6, 7.8, 15.8, 'y', 1.1, true).l(13.4, 13.6, 13.6, 16.4, 'y', 1.1, true).e(4.8, 16.6, 2, 1.1, 'g').e(18.8, 17, 2, 1.1, 'g').d(9.2, 10, 'w', 2, 0.9);
    }, glint([[1, 3], [14, 2]], '#ffe090')],
    // 歲除臘味飯：紅陶煲、白飯上排著臘肉片，貼一小張紅紙
    suichurice: ['clayPot', { v: '#a83828', u: '#f4c050', a: '#a83830', b: '#fffaf0' }, (P) => {
      for (const x of [6.8, 9.8, 12.8]) P.r(x, 9.4, 2.6, 3.4, 'a').r(x + 0.3, 10.6, 2, 0.9, 'W', true);
      P.e(16.6, 11, 1.6, 1.3, 'N').d(8.4, 13, 'g', 1.4, 0.9).d(13.6, 13.2, 'g', 1.4, 0.9).r(10.8, 15.2, 2.8, 2.8, 'y', true);
    }, both(steam(), glint([[14, 3]], '#ffe878'))],
  });
  // 踢館排場、點心的樣子（ui-08 的 Duel239，比這裡晚載入）
  Boot.onLoad(() => {
    if (typeof Duel239 === 'undefined') return;
    const W = Duel239.WAY, add = (k, s) => { W[k].ids += ' ' + s; };
    add('燉', 'beefradish babaoduck'); add('甜湯', 'yueguiyuanzi'); add('飯', 'suichurice'); add('煎餅', 'honeycrepe');
    Object.assign(Duel239.MEAT, { dongcangduck: 'bird', dengying: 'strip' });
    Object.assign(Duel239.DIM, { honeycrepe: 'naan', longxusu: 'pearl', layercake: 'cake' });
  });
})();

// ===== [v245mateart] 專屬支線新步驟用的場景和道具 =====
// 用途：只有三、四步的專屬支線補到五步（作者 2027-01-01）。台詞在 story-01.js，走位在 ui-06.js 各人原本那一段的後面
//  ・g2_hole 荒山的老樹下：荒山古墓第二層左邊那棵老樹，樹根上多一個塞得下小孩的洞，洞口上面兩道刀痕、旁邊低處一道（Village141.mark245 = 1 時多一道新的）
//  ・g3_wade 桃溪的淺灘（人可以站在水裡）；手上的動作 g4hands、g4scrub、g4wade
//  ・道具：鋪在地上的棉被、窗紙上的兩個影子、根部用草繩捆好的小樹、木盆、琴盒、從河裡摸上來的一排東西
(function () {
  if (typeof Village141 === 'undefined' || typeof Stage140 === 'undefined' || !Village141.kit196 || typeof Explore === 'undefined') return;
  const { rr, ell } = Village141.kit196, R0 = Math.round, line = (g, a, b, c, d, col, w) => BGX.line(g, a, b, c, d, col, w || 1);
  const shade = (g, x, y, w) => rr(g, x - w / 2, y, w, 2, 'rgba(0,0,0,0.28)');

  Village141.paint('g2_hole', '荒山的老樹下', (g) => {
    g.drawImage(Explore.bgFor('g2', true).c, 0, 0);
    const bark = (x, y) => ['#0b1414', '#101c1b', '#15241f', '#0d1716', '#1c2e28', '#12201d'][(((x * 92821) ^ ((y >> 2) * 68917 + x * 31)) >>> 3) % 6];
    for (let y = 86; y < 108; y++) for (let x = 24; x < 42; x++) if (Math.hypot((x - 33) / 8, (y - 97) / 10.5) < 1) rr(g, x, y, 1, 1, bark(x, y));   // 上面那個有眼睛的洞和原本的刻痕都蓋掉，樹上只留底下一個洞
    for (let y = 114; y < 132; y++) for (let x = 20; x < 37; x++) rr(g, x, y, 1, 1, bark(x, y));
    // 樹根中間的洞：上窄下寬，左邊的樹皮照到一點月光，洞底積著落葉
    const wid = (y) => { const k = (y - 130) / 19; return 8.4 * Math.sqrt(Math.min(1, k * 1.7)) + Math.sin(y * 1.9) * 0.5 + (k > 0.8 ? 1 : 0); };
    for (let y = 130; y < 150; y++) {
      const w = wid(y), l = R0(27 - w), r = R0(27 + w * 0.94);
      rr(g, l - 2, y, r - l + 4, 1, '#1e3029'); rr(g, l - 2, y, 1, 1, y % 5 === 3 ? '#4f7465' : '#86b09e'); rr(g, r + 1, y, 1, 1, '#35504a');
      rr(g, l, y, r - l, 1, '#091010'); if (r - l > 5) rr(g, l + 2, y, r - l - 3, 1, '#030606');
    }
    rr(g, 25, 129, 4, 1, '#86b09e'); for (const [a, b, c] of [[20, 149, 0], [23, 148, 1], [25, 149, 2], [28, 149, 1], [30, 148, 0], [32, 149, 2], [22, 149, 1], [34, 149, 1]]) rr(g, a, b, 2, 1, ['#6e5836', '#42341f', '#5c4a30'][c]);
  });
  Stage140.MAP.g2_hole = 1; Stage140.SPOT.g2_hole = Object.assign({}, Stage140.SPOT.glade, { door: { x: 336, y: 160 } });
  if (typeof Amb180 !== 'undefined' && Amb180.STAGE) Amb180.STAGE.g2_hole = 'g2';
  // 刀痕：人在這裡（一個圈）、往山下走（往下的箭頭）、別跟來（叉，刻在三尺高的地方，最後一刀拖得很長）；墨羽補的那一道是短短的一橫
  Village141.mark245 = 0;
  Village141.live.g2_hole = { back(g, t) {
    const cut = (L, c, d) => { for (const [x0, y0, x1, y1] of L) { line(g, x0, y0 + 1, x1, y1 + 1, '#0c100e'); line(g, x0, y0, x1, y1, c); } };
    cut([[21, 119, 23, 117], [23, 117, 25, 119], [25, 119, 23, 121], [23, 121, 21, 119]], '#a8a480'); cut([[31, 116, 31, 122], [29, 120, 31, 122], [33, 120, 31, 122]], '#a8a480'); cut([[38, 137, 42, 141], [37, 142, 45, 134]], '#c0ba90');
    if (Village141.mark245) cut([[38, 146, 42, 145]], '#f4ecc8');
    for (let i = 0; i < 9; i++) { const u = (t * 0.03 + i / 9) % 1; g.globalAlpha = 0.1 * Math.sin(u * Math.PI); rr(g, R0(-40 + u * 380), 118 + (i * 11) % 40, 46, 2, '#9ad0b8'); } g.globalAlpha = 1;
  } };

  Village141.props198 = Object.assign(Village141.props198 || {}, {
    // 兩床鋪在地上的花棉被，旁邊捲起來一點
    g4quilt(g, x, y) {
      shade(g, x, y, 60);
      for (const [dy, c, hi, lo, fl] of [[-5, '#4a6a9a', '#7a9ac8', '#2e4468', '#e8ecf4'], [-9, '#b84a5a', '#e07a88', '#7a2c3a', '#f8e0c0']]) {
        for (let k = 0; k < 7; k++) { const w = 27 - (k === 0 || k === 6 ? 2 : 0) - (dy === -9 ? 2 : 0); rr(g, x - w, y + dy + k, w * 2, 1, k === 0 ? hi : k > 4 ? lo : c); }
        for (let i = 0; i < 9; i++) { const fx = x - 22 + i * 5.4, fy = y + dy + 2 + (i % 2) * 2; rr(g, fx, fy, 2, 1, fl); }
      }
      for (let k = 0; k < 9; k++) rr(g, x + 21, y - 12 + k, 6, 1, k % 3 === 0 ? '#e07a88' : '#9c3c4c');
    },
    // 秋水家的窗紙（窗在畫面 19–48、100–118，換成比較疏的窗格才看得清楚）：dad245 = 1 有兩個影子，坐著的爹和站著的秋水；0 屋裡沒有人
    g4shadow(g, x, y, t) {
      for (let b = 100; b < 119; b++) for (let a = 19; a < 49; a++) { const d = Math.hypot((a - 33.5) / 17, (b - 110) / 12) + ((a + b) & 1 ? 0.08 : 0); rr(g, a, b, 1, 1, d < 0.5 ? '#fff0c0' : d < 0.85 ? '#ffd88c' : '#eda850'); }
      for (const a of [26, 34, 41]) rr(g, a, 100, 1, 19, '#c8863c'); for (const b of [106, 113]) rr(g, 19, b, 30, 1, '#c8863c');
      if (Village141.dad245) {
        const c = '#54290f', s = R0(Math.sin(t * 0.9) * 0.6), up = Math.sin(t * 1.7) > 0.4;
        const sil = (L, x0, y0) => L.forEach((q, j) => { for (let i = 0; i < q.length; i++) if (q[i] === '#') rr(g, x0 + i, y0 + j, 1, 1, c); });
        sil(['...###', '..#####', '..#####', '..######', '..#####', '...###', '..#####', '.#######', '########', '#########', '###########', '############', '############'], 20, 106);   // 坐著的，臉朝右
        sil(['...###', '..#####', '.#######', '.#####.#', '..####.#', '...##..#', '..####', '.######', up ? '#######' : '.######', up ? '#.####' : '.######', '..####', '..####', '..####', '..####', '.######', '.######', '.######'], 38 + s, 102);   // 站著的，綁著頭髮，說話時抬一下手
      }
    },
    // 根部包著土、用草繩捆好的小樹
    g4balled(g, x, y) {
      shade(g, x, y, 16); for (let k = 0; k < 9; k++) { const w = 4 + Math.sin((k + 1) / 10 * Math.PI) * 3.4; rr(g, x - w, y - 9 + k, w * 2, 1, k % 3 === 1 ? '#d8b868' : '#8a6a3c'); rr(g, x - w, y - 9 + k, 1, 1, '#b8945a'); }
      rr(g, x - 1, y - 11, 3, 2, '#e8cc80'); line(g, x, y - 11, x, y - 31, '#7a5030', 2); line(g, x, y - 20, x - 7, y - 28, '#7a5030'); line(g, x + 1, y - 23, x + 7, y - 31, '#7a5030');
      for (const [a, b, c] of [[-9, -29, '#a0903c'], [-6, -31, '#7c8a3c'], [-4, -26, '#a0903c'], [-1, -35, '#7c8a3c'], [2, -33, '#a0903c'], [6, -33, '#7c8a3c'], [8, -29, '#a0903c'], [4, -27, '#8a7434']]) { rr(g, x + a, y + b, 2, 3, c); rr(g, x + a + 1, y + b + 2, 1, 2, '#5a5226'); }
    },
    // 洗東西的木盆
    g4basin(g, x, y, t) { shade(g, x, y, 22); for (let k = 0; k < 6; k++) { const w = 10 - (k > 3 ? k - 3 : 0); rr(g, x - w, y - 6 + k, w * 2, 1, k === 3 ? '#4a3a2c' : '#a87848'); rr(g, x - w, y - 6 + k, 1, 1, '#c89868'); } ell(g, x, y - 6, 9, 2, '#5a94b0'); rr(g, x - 5 + R0(Math.sin(t * 2) * 1.4), y - 7, 5, 1, '#c8e8f0'); },
    // 小七從河底摸上來的一排東西：半個破碗、一隻草鞋、一把沒有齒的梳子
    g4finds(g, x, y) {
      shade(g, x, y, 40);
      for (let k = 0; k < 5; k++) { const a = k < 2 ? -5 + k * 2 : -5 + (k > 3 ? 2 : k > 2 ? 1 : 0), b = 5 - (k > 3 ? 2 : k > 2 ? 1 : 0); rr(g, x - 15 + a, y - 5 + k, b - a, 1, k === 0 ? '#e8ecf0' : k > 3 ? '#8a98a8' : '#c0ccd8'); } rr(g, x - 13, y - 3, 4, 1, '#5a80b0');
      rr(g, x - 4, y - 2, 11, 2, '#b8944c'); rr(g, x - 4, y - 2, 11, 1, '#dcbc70'); for (let k = 0; k < 4; k++) rr(g, x - 3 + k * 3, y - 1, 1, 1, '#7a5c28'); line(g, x - 1, y - 3, x + 2, y - 6, '#dcbc70'); line(g, x + 5, y - 3, x + 2, y - 6, '#a07c3c');
      rr(g, x + 12, y - 3, 9, 2, '#7a4a2c'); rr(g, x + 12, y - 3, 9, 1, '#a87048'); rr(g, x + 12, y - 1, 1, 1, '#7a4a2c'); rr(g, x + 20, y - 1, 1, 1, '#7a4a2c');
    },
    // 老徐的琴盒
    g4qin(g, x, y) { shade(g, x, y, 32); rr(g, x - 16, y - 6, 32, 6, '#4a2c20'); rr(g, x - 16, y - 7, 32, 2, '#7a4c34'); rr(g, x - 16, y - 7, 32, 1, '#a87250'); for (const d of [-10, 9]) rr(g, x + d, y - 6, 2, 5, '#c8a050'); rr(g, x - 1, y - 5, 3, 2, '#e8c870'); },
  });
  // 夜裡的淺灘：跟 g3_creek 同一張圖，站在水裡的人大腿以下蓋在水底下
  Village141.paint('g3_wade', '桃溪的淺灘', (g, ...a) => Village141.own('g3_creek')(g, ...a));
  Stage140.MAP.g3_wade = 1; Stage140.SPOT.g3_wade = Object.assign({}, Stage140.SPOT.glade, { door: { x: -16, y: 160 } });
  if (typeof Amb180 !== 'undefined' && Amb180.STAGE) Amb180.STAGE.g3_wade = 'river';
  Village141.live.g3_wade = { front(g, t) {
    const B = Village141.bg('g3_wade@night');
    for (const e of Stage140.S.ents) {
      if (e.gone || e.alpha === 0 || e.y > 142 || e.y < 112 || /^p:/.test(e.id || '')) continue;
      const x = R0(e.x), y = R0(e.y) - 3, k = (t * 0.55) % 1, s = R0(Math.sin(t * 3));
      g.drawImage(B, x - 10, y, 20, 7, x - 10, y, 20, 7);   // 大腿以下用河面蓋住
      rr(g, x - 7, y, 14, 1, '#a8cce8'); rr(g, x - 9 + s, y + 1, 4, 1, '#6a94c0'); rr(g, x + 5 + s, y + 1, 4, 1, '#6a94c0');
      g.globalAlpha = 0.75 * (1 - k); const w = 8 + k * 9; rr(g, x - w, y + 1 + R0(k * 2), 5, 1, '#8ab4d8'); rr(g, x + w - 5, y + 1 + R0(k * 2), 5, 1, '#8ab4d8'); rr(g, x - w * 0.5, y + 3 + R0(k * 2), w, 1, '#5a84b4'); g.globalAlpha = 1;
    }
  } };
  // 手上的動作：湊近了用指尖一點一點地弄（解繩結、抹蜜）、在盆裡搓洗、彎腰在水底摸
  if (typeof Life32 !== 'undefined' && Life32.ACTS) Object.assign(Life32.ACTS, {
    g4hands: { P: 1.3, body(k) { return { hide: 'LR', hy: 1, lx: 1 }; }, front(d) { const a = R0(Math.sin(d.k * Math.PI * 2)), b = R0(Math.sin(d.k * Math.PI * 4)); d.arm('L', 5, -8 + a); d.arm('R', 6 + (b > 0 ? 1 : 0), -6 - a); } },
    g4scrub: { P: 0.9, body(k) { return { hide: 'LR', hy: 1, y: k < 0.5 ? 1 : 0 }; }, front(d) { const a = R0(2 * Math.sin(d.k * Math.PI * 2)); d.arm('L', 2 + a, -4); d.f('#8a949e', 4 + a, -4, 4, 2); d.f('#b8c0c8', 4 + a, -4, 4, 1); d.arm('R', 7 + a, -4); } },
    g4wade: { P: 2.4, body(k) { return { hide: 'LR', hy: 2, lx: 1, y: 1 }; }, front(d) { const a = R0(2 * Math.sin(d.k * Math.PI * 2)), b = R0(2 * Math.cos(d.k * Math.PI * 2)); d.arm('L', 3 + a, -5); d.arm('R', 7 + b, -5); d.f('#a8cce8', 2 + a, -5, 4, 1); d.f('#a8cce8', 7 + b, -5, 4, 1); } },
  });
  for (const k of ['g4quilt', 'g4shadow', 'g4balled', 'g4basin', 'g4qin', 'g4finds']) Stage140.look('p:' + k, { prop197: k, skin: '#000', hair: '#000', style: [], cloth: '#000', clothS: '#000' });
})();
;
// ===== [v246placelive] 劇情地點也會動：溪水閃光、炊煙、燭火、遠處的鳥 =====
// 用途：同一條河在夜探裡會流，演到劇情卻停住不動；二十幾處原本完全靜止的地方一起補上
//  ・水面照正在畫的那一張圖認（refs 是幾個確定在水上的點），換季、下雨、夜裡都對得上，船、石頭、蘆葦不會被閃光蓋到
//  ・跟夜探同一張圖的（村口、夜市、劍心崖）直接用那一層會動的東西（Village141.deco）；雨、雪、花瓣、落葉由 Stage140.drawMap 畫
//  ・小工具在 art-08 的 Live174.kit；要調位置就改 L 那一列的座標（320×180），n 是晚上
if (typeof document !== 'undefined' && typeof Live174 !== 'undefined') (() => {
  const { rr, hash, alpha, birds, meteor, smoke, fall, flare, waterOn, wGlints, wFlow } = Live174.kit, V = Village141, R0 = Math.round;
  const glint = (g, t, id, refs, box, n, c) => wGlints(g, t, waterOn(V.now, 'pl:' + id, refs), ...box, n, c || (V.night ? '#b8d0f0' : '#f4fcff'), 3);
  const fly = (g, t, y0, y1, o) => { if (!V.night) birds(g, t, Object.assign({ period: 13, dur: 10, y0, y1, c: '#3c485c', snd: null }, o)); };
  const puff = (g, t, L, h = 22) => L.forEach(([x, y], k) => smoke(g, t + k * 1.7, x, y, 6, V.night ? '#8c98b4' : '#f2f2ee', h, 7, 0.16));
  const glow = (g, t, L, r, c, a) => L.forEach(([x, y], k) => window.BG43.ditherGlow(g, x, y, r, c, a + a * 0.4 * Math.sin(t * 3.1 + k * 2) * Math.sin(t * 1.7 + k)));
  // 一點燭火：往上、往左、往右輪流跳
  const wick = (g, t, x, y, k = 0) => { const f = Math.floor(t * 7 + k * 2.7) % 4; rr(g, x, y - 3 - (f === 1 ? 1 : 0), 1, 3 + (f === 1 ? 1 : 0), '#ffc850'); rr(g, x + (f === 2 ? -1 : f === 3 ? 1 : 0), y - 1, 1, 1, '#ff9a30'); rr(g, x, y - 1, 1, 1, '#fff8d8'); };
  const dock = (g, t) => glint(g, t, 'dock', [[120, 100], [200, 112], [280, 104], [60, 110], [160, 122]], [46, 93, 274, 35], 46);
  const bridge = (g, t) => { const refs = [[30, 170], [100, 172], [160, 168], [230, 170], [300, 172], [160, 150], [70, 152], [262, 152]]; glint(g, t, 'bridge', refs, [0, 157, 320, 22], 40); glint(g, t, 'bridge', refs, [118, 142, 84, 13], 9); fly(g, t, 18, 38); };
  const stele = (g, t) => { const ok = waterOn(V.now, 'pl:stele', [[30, 132], [60, 128], [90, 122], [200, 108], [260, 106], [140, 110]], V.night ? 30 : 54), c = V.night ? '#b8d0f0' : '#f4fcff'; wGlints(g, t, ok, 0, 112, 98, 27, 20, c, 3); wGlints(g, t, ok, 98, 104, 222, 11, 16, c, 9); fly(g, t, 12, 28); };   // 左邊近的一片、蘆葦後面遠的一條
  const ye = (g, t) => { glint(g, t, 'ye', [[24, 112], [40, 113], [52, 112]], [14, 104, 66, 14], 9); fly(g, t, 14, 40); };
  let seep = null;   // 地宮大門右邊牆縫滲出來的水：一列一列記下水在哪一格
  const L = {
    mk_gate(g, t, n) { if (n) V.deco(g, t, 'mk_gate'); else fly(g, t, 14, 32); },
    market(g, t, n) { if (n) V.deco(g, t, 'market'); else fly(g, t, 10, 24); },
    mk_dock: dock, dock_snow: dock, arch_bridge: bridge, sg_bridge: bridge, stele, stele_snow: stele, ye_home: ye, ye_fall: ye,
    sword_cliff(g, t) { V.deco(g, t, 'j3'); },
    creek_snow(g, t) { V.live.creek_boat.back(g, t); },
    creek_lamp(g, t) { V.live.creek_boat.back(g, t); },
    g3_wade(g, t) { V.live.g3_creek.back(g, t); },
    sh_home(g, t) { puff(g, t, [[252, 78]], 26); for (let i = 0; i < 4; i++) { const h = 2 + R0(2 * hash(i * 3 + Math.floor(t * 9))); rr(g, 235 + i * 2, 139 - h, 1, h, i % 2 ? '#ffe08a' : '#ff9a3a'); } fly(g, t, 10, 24); },
    knoll(g, t, n) { puff(g, t, [[44, 119], [98, 112], [24, 130]], 15); if (n) meteor(g, t, { period: 9, y0: 6, y1: 60 }); else { glint(g, t, 'knoll', [[190, 129], [204, 122], [176, 131]], [160, 112, 50, 24], 5); fly(g, t, 22, 34); } },
    shanmen(g, t, n) { if (n) glow(g, t, [[100, 135], [221, 135]], 9, '#ffc060', 0.28); else fly(g, t, 6, 15); },
    cottage(g, t, n) { if (n) glow(g, t, [[138, 106], [182, 106]], 15, '#ffb850', 0.26); else fly(g, t, 12, 36); },
    moyu_hut(g, t) { fly(g, t, 8, 24); },
    xuan_grave(g, t) { birds(g, t, { period: 17, dur: 12, y0: 18, y1: 40, c: V.night ? '#05070e' : '#22262e', snd: null }); },
    rock_road(g, t) { const ok = waterOn(V.now, 'pl:road', [[213, 158], [200, 172], [262, 149], [222, 159]], V.night ? 34 : 54), c = V.night ? '#b8d0f0' : '#f4fcff'; for (const [x, y, w, h, n] of [[196, 155, 40, 7, 5], [184, 169, 28, 6, 4], [250, 146, 26, 6, 3]]) wGlints(g, t, ok, x, y, w, h, n, c, x); },   // 路上三個水坑
    rift_slope(g, t) { puff(g, t, [[96, 116], [130, 114], [18, 118]], 18); },
    yamen(g, t) { wick(g, t, 92, 83); wick(g, t, 228, 83, 1); glow(g, t, [[92, 81], [228, 81]], 12, '#ffc868', 0.13); },
    pawnshop(g, t, n) { if (!n) for (let i = 0; i < 16; i++) { const u = (t * 0.05 + hash(i * 3.3)) % 1, y = 104 + u * 68; alpha(g, 0.6 * Math.sin(u * Math.PI), () => rr(g, 14 + hash(i * 1.7) * 26 + (y - 104) * 0.5 + Math.sin(t * 0.8 + i) * 2, y, 1, 1, '#fff4d8')); } },
    xian_well(g, t) { glint(g, t, 'well', [[150, 139], [164, 140], [158, 137]], [136, 135, 42, 8], 14, '#eafffa'); for (let i = 0; i < 16; i++) { const u = (t * 0.11 + hash(i * 2.3)) % 1, x = 158 + (hash(i * 5.1) - 0.5) * (30 + u * 34) + Math.sin(t + i) * 2, y = 134 - u * 76; alpha(g, 0.8 * Math.sin(u * Math.PI), () => rr(g, x, y, 1, 1, i % 3 ? '#9ff4e4' : '#f0fff8')); } wick(g, t, 200, 78); glow(g, t, [[200, 76]], 16, '#ffb050', 0.1); },
    mech_gate(g, t) {
      if (!seep || seep.src !== V.now) { const ok = waterOn(V.now, 'pl:seep', [[290, 100], [291, 118], [289, 92]]); seep = { src: V.now, at: [] }; for (let y = 84; y < 141; y++) for (let x = 284; x < 297; x++) if (ok(x, y)) { seep.at.push([x, y]); break; } }
      for (const [x, y] of seep.at) if ((((y - t * 30) % 19) + 19) % 19 < 4) rr(g, x, y, 1, 1, '#eafcff');
      wFlow(g, t, waterOn(V.now, 'pl:pool', [[200, 138], [240, 141], [170, 137], [270, 143]]), 146, 134, 146, 11, 16, '#c8f4ff', -7, 5);
    },
    mech_gate2(g, t) { glow(g, t, [[88, 121], [232, 121]], 14, '#70f0ff', 0.28); },
    hourglass_heart(g, t) { fall(g, t, 16, '#ffe8a0', { y0: 160, y1: 40, sp: 0.07, w: 1, a: 0.8, seed: 52 }); },
  };
  for (const id in L) { const q = V.live[id] || {}, b0 = q.back; V.live[id] = Object.assign({}, q, { back(g, t) { L[id](g, t, V.night); if (b0) b0.apply(this, arguments); } }); }   // 本來就有的（點亮的船燈、門口的東西）畫在上面
})();
;
